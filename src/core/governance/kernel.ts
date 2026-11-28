import type { KernelDecision, Manifest, PolicyRule, WorkOrder } from "./types";

export type NamedValidator = { id: string; run: () => Promise<boolean> };
export type PolicyAssessment = { allow: boolean; decisionId: string; bundleRef: string };
export type PolicyEvaluator = (request: {
  workOrder: WorkOrder;
  manifest: Manifest;
  activePolicies: PolicyRule[];
}) => Promise<PolicyAssessment>;

const nonempty = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const sha256 = (value: unknown): value is string =>
  typeof value === "string" && /^(?:sha256:)?[a-f0-9]{64}$/.test(value);
const uniqueNames = (values: unknown): values is string[] =>
  Array.isArray(values) &&
  values.length > 0 &&
  values.every(nonempty) &&
  new Set(values).size === values.length;
const sameSet = (left: string[], right: string[]) =>
  left.length === right.length && left.every(value => right.includes(value));

/** Local admission check only; it cannot authorize deployment or remote execution.
 * The supplied evaluator is not a substitute for authenticated server-side OPA.
 */
export async function evaluateWorkOrder(
  workOrder: WorkOrder,
  manifest: Manifest | null,
  policyRules: PolicyRule[],
  validators: NamedValidator[],
  evaluatePolicy?: PolicyEvaluator,
): Promise<KernelDecision> {
  if (!nonempty(workOrder?.id)) return { outcome: "reject", reason: "work-order-missing-id" };
  if (["rejected", "revoked", "closed"].includes(workOrder.status)) return { outcome: "reject", reason: "work-order-terminal-status" };
  if (!nonempty(workOrder.owner) || workOrder.owner.trim().toLowerCase() === "kernel") return { outcome: "hold", reason: "independent-approval-required" };
  if (!uniqueNames(workOrder.policySet)) return { outcome: "reject", reason: "policy-set-required" };
  if (!nonempty(workOrder.sourceRef) || !uniqueNames(workOrder.acceptanceCriteria)) {
    return { outcome: "hold", reason: "work-order-source-or-acceptance-missing" };
  }

  const activePolicies: PolicyRule[] = [];
  for (const code of workOrder.policySet) {
    const matches = policyRules.filter(rule => rule.code === code && rule.active === true);
    if (matches.length > 1) return { outcome: "reject", reason: `ambiguous-policy:${code}` };
    if (matches.length !== 1 || !nonempty(matches[0].version)) return { outcome: "reject", reason: `inactive-policy:${code}` };
    activePolicies.push(matches[0]);
  }
  if (!manifest) return { outcome: "hold", reason: "manifest-required" };
  if (manifest.serviceOrderId !== workOrder.id) {
    return { outcome: "reject", reason: "manifest-work-order-mismatch" };
  }
  if (!sha256(manifest.hash) || !sha256(workOrder.hash) || workOrder.hash !== manifest.hash) {
    return { outcome: "reject", reason: "manifest-integrity-mismatch" };
  }
  if (!uniqueNames(manifest.policySet) || !sameSet(manifest.policySet, workOrder.policySet)) {
    return { outcome: "reject", reason: "manifest-policy-set-mismatch" };
  }
  if (!uniqueNames(manifest.validators) || !Array.isArray(validators) ||
    validators.length !== manifest.validators.length ||
    validators.some(v => !v || !nonempty(v.id) || typeof v.run !== "function") ||
    !sameSet(manifest.validators, validators.map(v => v.id))) {
    return { outcome: "reject", reason: "validator-manifest-mismatch" };
  }
  if (!manifestHasIndependentApproval(manifest, workOrder)) {
    return { outcome: "hold", reason: "independent-approval-required" };
  }
  if (typeof evaluatePolicy !== "function") {
    return { outcome: "hold", reason: "policy-evaluation-unavailable" };
  }

  let assessment: PolicyAssessment;
  try {
    assessment = await evaluatePolicy({ workOrder, manifest, activePolicies });
  } catch {
    return { outcome: "hold", reason: "policy-evaluation-error" };
  }
  if (!assessment || !nonempty(assessment.decisionId) || !nonempty(assessment.bundleRef)) {
    return { outcome: "hold", reason: "policy-decision-evidence-missing" };
  }
  if (assessment.allow !== true) return { outcome: "reject", reason: "policy-denied" };

  for (const validator of validators) {
    try {
      if ((await validator.run()) !== true) {
        return { outcome: "reject", reason: `validator-failed:${validator.id}` };
      }
    } catch {
      return { outcome: "hold", reason: `validator-error:${validator.id}` };
    }
  }
  return {
    outcome: "admit",
    reason: "independent-approval-policy-and-validators-passed",
    evidenceHash: manifest.hash,
    policyDecisionRef: assessment.decisionId,
  };
}

function manifestHasIndependentApproval(manifest: Manifest, order: WorkOrder): boolean {
  if (manifest.status !== "approved" || !nonempty(manifest.approvedBy) ||
      manifest.approvedBy === "kernel" || manifest.approvedBy === order.owner ||
      manifest.approvedBy !== order.approver || !nonempty(manifest.approvedAt) ||
      Number.isNaN(Date.parse(manifest.approvedAt))) return false;
  if (!Array.isArray(order.approvals)) return false;
  const history = order.approvals.filter(approval => approval.approver === manifest.approvedBy);
  if (history.length === 0 || !uniqueNames(history.map(approval => approval.id)) ||
      history.some(approval => !Number.isFinite(Date.parse(approval.approvedAt)))) return false;
  const latestTime = Math.max(...history.map(approval => Date.parse(approval.approvedAt)));
  const latest = history.filter(approval => Date.parse(approval.approvedAt) === latestTime);
  return latest.length === 1 && latest[0].decision === "approved" &&
    latest[0].approvedAt === manifest.approvedAt;
}

/** Produces an unapproved candidate; a separate authenticated process must approve it. */
export function buildManifest(
  workOrderId: string,
  state: string,
  hash: string,
  validators: string[],
  policySet: string[],
): Manifest {
  return {
    id: `manifest-${workOrderId}`,
    serviceOrderId: workOrderId,
    version: "1.0.0",
    state,
    hash,
    validators,
    policySet,
    status: "draft",
  };
}

/** Presentation hint only, not authorization for remote execution. */
export function canPreview(manifest: Manifest | null): boolean {
  return manifest !== null && manifest.status === "approved" &&
    nonempty(manifest.approvedBy) && manifest.approvedBy !== "kernel" &&
    nonempty(manifest.approvedAt) && sha256(manifest.hash) &&
    uniqueNames(manifest.policySet) && uniqueNames(manifest.validators);
}

/** Historical name: only a preview candidate qualifies; production requires a separate gate. */
export function canDeploy(manifest: Manifest | null): boolean {
  return canPreview(manifest) && manifest?.state === "preview";
}
