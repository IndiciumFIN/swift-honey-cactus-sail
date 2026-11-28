/** Candidate-only server ledger. Trusted caller must derive context from
 * authoritative records, authenticate actors and select a pinned non-revoked key.
 * No route exposure, no execution authorization, no mutation of WO or manifest.
 */
import { randomBytes } from "node:crypto";
import type { Sql } from "@/lib/db";
import { scopedPolicySha256, verifyScopedPolicyEvidence, SCOPED_POLICY_MAX_AGE_MS,
  type ScopedPolicyContext, type DetachedEvidenceSignature } from "./crypto.server.ts";

type Query = Pick<Sql, "query">;
export type Challenge = { context: ScopedPolicyContext; issuedAt: string; expiresAt: string };
export type ChallengeResult = { outcome: "recorded-candidate" } | { outcome: "hold"; reason: string };

export async function issuePolicyChallenge(sql: Query, input: Omit<ScopedPolicyContext,"nonce">): Promise<Challenge> {
  const context: ScopedPolicyContext = {...input, nonce:randomBytes(32).toString("hex")};
  const digest = scopedPolicySha256(context);
  const issuedAt = new Date().toISOString();
  const expiresAt = new Date(Date.parse(issuedAt)+SCOPED_POLICY_MAX_AGE_MS).toISOString();
  const rows = await sql.query<{nonce:string}>(`
    insert into kernel_policy_challenge
      (nonce,order_id,decision_id,context_sha256,key_id,owner_id,approver_id,issued_at,expires_at)
    select $1,o.id,$3,$4,$5,$6,$7,$8::timestamptz,$9::timestamptz
    from kernel_order o
    where o.id=$2 and o.owner_id=$6 and o.approver_id=$7
      and o.execution_requested=false and o.status in ('aberta','em_espera')
      and $9::timestamptz > statement_timestamp()
    on conflict do nothing returning nonce`,
    [context.nonce,context.workOrderId,context.decisionId,digest,context.keyId,context.ownerId,context.approverId,issuedAt,expiresAt]);
  if(rows.length!==1) throw Error("CHALLENGE_NOT_ISSUED");
  return {context,issuedAt,expiresAt};
}

export async function consumePolicyChallenge(sql: Query, signed: DetachedEvidenceSignature,
  expected: ScopedPolicyContext, trustedPublicPem: string): Promise<ChallengeResult> {
  // Snapshot both objects before async persistence so mutable caller objects
  // cannot change after verification. This is not an authentication boundary.
  let context: ScopedPolicyContext, evidence: DetachedEvidenceSignature;
  try {
    context=structuredClone(expected); evidence=structuredClone(signed);
    if(!verifyScopedPolicyEvidence(evidence,context,trustedPublicPem))
      return {outcome:"hold",reason:"challenge-signature-invalid"};
    const digest=scopedPolicySha256(context);
    const rows=await sql.query<{nonce:string}>(`
      insert into kernel_policy_challenge_event (nonce,kind,actor_id,envelope_sha256,signature_base64,envelope)
      select c.nonce,'consumed',$5,$6,$7,$8::jsonb
      from kernel_policy_challenge c join kernel_order o on o.id=c.order_id
      where c.nonce=$1 and c.order_id=$2 and c.decision_id=$3 and c.context_sha256=$4 and c.key_id=$9
        and o.owner_id=c.owner_id and o.approver_id=c.approver_id
        and o.execution_requested=false and o.status in ('aberta','em_espera')
        and c.issued_at <= statement_timestamp() and c.expires_at > statement_timestamp()
        and $10::timestamptz >= c.issued_at and $10::timestamptz <= statement_timestamp()
        and $11::timestamptz <= c.expires_at and $11::timestamptz > statement_timestamp()
      on conflict (nonce) do nothing returning nonce`,
      [context.nonce,context.workOrderId,context.decisionId,digest,context.actorId,
       evidence.sha256,evidence.signatureBase64,JSON.stringify(evidence.envelope),context.keyId,
       evidence.envelope.issuedAt,evidence.envelope.expiresAt]);
    return rows.length===1 ? {outcome:"recorded-candidate"} : {outcome:"hold",reason:"challenge-unavailable"};
  } catch {return {outcome:"hold",reason:"challenge-verification-or-storage-error"};}
}

/** Trusted administrative service only. A terminal event cannot be replaced. */
export async function revokePolicyChallenge(sql: Query, nonce: string, actorId: string): Promise<boolean> {
  if(!/^[a-f0-9]{64}$/.test(nonce)||typeof actorId!=="string"||!actorId.trim())return false;
  const rows=await sql.query<{nonce:string}>(`
    insert into kernel_policy_challenge_event (nonce,kind,actor_id)
    select nonce,'revoked',$2 from kernel_policy_challenge where nonce=$1
    on conflict (nonce) do nothing returning nonce`,[nonce,actorId]);
  return rows.length===1;
}
