import { verifyAllowDecision } from "./policy-signature.ts";
import type { Sql } from "@/lib/db";

export type PolicyFact = {
  code: string;
  active: boolean;
  effect: "allow" | "deny";
};

export type AdmitInput = {
  workOrderId: string;
  policyCodes: string[];
  rules: PolicyFact[];
  validators: boolean[];
  approverId: string | null;
  /** HMAC-SHA256 hex of the canonical allow decision. Never a caller boolean. */
  policySignature?: string | null;
  /** Explicit HMAC key. Not read from the environment. */
  signatureKey?: string | null;
  /** Who asked. Must differ from the approver. */
  ownerId?: string | null;
  /** Admission does not execute. True rejects. */
  executionRequested?: boolean;
  /**
   * Ignored. A caller-supplied claim that a bundle signature was verified
   * is not a verification result and cannot admit.
   */
  bundle_signature_verified?: boolean;
};

export type AdmitDecision = {
  outcome: "reject" | "hold" | "admit";
  reason: string;
};

/** Legacy diagnostic only. HMAC is not the V2 admission authority. */
export function admit(input: AdmitInput): AdmitDecision {
  if (!input.workOrderId) return { outcome: "reject", reason: "work-order-missing-id" };
  if (!Array.isArray(input.policyCodes) || input.policyCodes.length === 0 || input.policyCodes.some(code => typeof code !== "string" || !code.trim() || code !== code.trim())) return { outcome: "reject", reason: "policy-set-required" };
  if (new Set(input.policyCodes).size !== input.policyCodes.length) return { outcome: "reject", reason: "policy-set-ambiguous" };

  const signatureOk = verifyAllowDecision(
    { workOrderId: input.workOrderId, policyCodes: input.policyCodes },
    input.policySignature,
    input.signatureKey,
  );
  if (!signatureOk) return { outcome: "reject", reason: "policy-signature-failed" };

  for (const code of input.policyCodes) {
    const matches = input.rules.filter((item) => item.code === code);
    if (matches.length > 1) return { outcome: "reject", reason: `ambiguous-policy:${code}` };
    const rule = matches[0];
    if (!rule || rule.active !== true) return { outcome: "reject", reason: `inactive-policy:${code}` };
    if (rule.effect !== "allow") return { outcome: "reject", reason: `policy-denied:${code}` };
  }

  if (input.validators.length === 0) return { outcome: "reject", reason: "validators-required" };
  if (input.validators.some((ok) => ok !== true)) return { outcome: "reject", reason: "validator-failed" };

  if (input.executionRequested) return { outcome: "reject", reason: "execution-not-authorized" };

  if (!input.ownerId) return { outcome: "reject", reason: "owner-required" };
  if (input.ownerId === input.approverId || input.ownerId === "kernel") {
    return { outcome: "reject", reason: "approver-must-differ-from-owner" };
  }

  if (!input.approverId || input.approverId === "kernel") {
    return { outcome: "hold", reason: "human-approval-required" };
  }

  return { outcome: "hold", reason: "legacy-positive-candidate-requires-v2" };
}

/** Compatibility helper: never promotes a legacy decision, including fabricated admit. */
export function manifestStatus(_decision: AdmitDecision, _approverId: string | null) {
  return { status: "draft" as const, approvedBy: null };
}

export async function admitOrder(
  sql: Sql,
  orderId: string,
  proof?: {
    /** Deprecated untrusted proof field: never used as verifier key. */
    signatureKey?: string | null;
    policySignature?: string | null;
    bundle_signature_verified?: boolean;
  } | null,
  /** Server-owned verifier key, provisioned independently of the proof. */
  trustedSignatureKey?: string | null,
) {
  const orders = await sql.query<{ approver_id: string | null; owner_id: string | null; execution_requested: boolean | string; status: string }>(
    "select approver_id, owner_id, execution_requested, status from kernel_order where id = $1",
    [orderId],
  );
  const order = orders[0];
  if (!order) return { outcome: "reject" as const, reason: "work-order-missing-id" };
  if (order.status !== "aberta" && order.status !== "em_espera")
    return { outcome: "hold" as const, reason: "legacy-terminal-order-preserved" };

  const rules = await sql.query<{ code: string; active: boolean | string; effect: "allow" | "deny" }>(
    `select rule.id as code, package.status = 'ativo' as active, rule.effect
     from kernel_order_policy link
     join policy_rule rule on rule.package_id = link.package_id and rule.id = link.rule_id
     join policy_package package on package.id = link.package_id
     where link.order_id = $1`,
    [orderId],
  );
  const validators = await sql.query<{ passed: boolean | string }>(
    "select passed from kernel_validator where order_id = $1",
    [orderId],
  );
  const on = (value: boolean | string) => value === true || value === "t" || value === "true";
  const decision = admit({
    workOrderId: orderId,
    policyCodes: rules.map((rule) => rule.code),
    rules: rules.map((rule) => ({ code: rule.code, active: on(rule.active), effect: rule.effect })),
    validators: validators.map((row) => on(row.passed)),
    approverId: order.approver_id,
    ownerId: order.owner_id,
    executionRequested: on(order.execution_requested),
    policySignature: proof?.policySignature ?? null,
    signatureKey: trustedSignatureKey ?? null,
  });
  // Never create a positive legacy state, even if a future evaluator regresses.
  const safeDecision: AdmitDecision = decision.outcome === "admit"
    ? { outcome: "hold", reason: "legacy-positive-candidate-requires-v2" } : decision;
  // Both writes succeed or neither does. Compare the order snapshot before
  // writing; a concurrently changed order requires reevaluation. This does
  // not yet lock or version the linked policy and validator rows.
  const persisted = await sql.query<{ order_id: string }>(
    `with changed as (
       update kernel_order set status = $2, reason = $3
       where id = $1
         and status = $6
         and owner_id is not distinct from $7::text
         and approver_id is not distinct from $8::text
         and execution_requested = $9::boolean
       returning id
     )
     insert into kernel_manifest (order_id, status, approved_by)
     select id, $4, $5 from changed
     on conflict (order_id) do update
     set status = excluded.status, approved_by = excluded.approved_by
     returning order_id`,
    [orderId, safeDecision.outcome === "reject" ? "rejeitada" : "em_espera", safeDecision.reason,
      "rascunho", null,
      order.status, order.owner_id, order.approver_id, on(order.execution_requested)],
  );
  if (persisted.length !== 1) return { outcome: "hold" as const, reason: "order-snapshot-changed" };
  return safeDecision;
}
