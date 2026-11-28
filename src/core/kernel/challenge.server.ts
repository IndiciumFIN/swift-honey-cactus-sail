/** Candidate-only server ledger. Trusted caller must derive context from
 * authoritative records and authenticate actors. Key resolved from registry.
 * No route exposure, no execution authorization, no mutation of WO or manifest.
 */
import { randomBytes } from "node:crypto";
import type { Sql } from "@/lib/db";
import { scopedPolicySha256, verifyScopedPolicyEvidence, SCOPED_POLICY_MAX_AGE_MS,
  type ScopedPolicyContext, type DetachedEvidenceSignature } from "./crypto.server.ts";

import { resolveTrustedKey } from "./trusted-key.server.ts";
import type { OpaCandidateEvaluator } from "./opa-candidate.server.ts";

type Query = Pick<Sql, "query">;
export type Challenge = { context: ScopedPolicyContext; issuedAt: string; expiresAt: string };
export type ChallengeResult = { outcome: "recorded-candidate" } | { outcome: "hold"; reason: string };

export async function issuePolicyChallenge(sql: Query, input: Omit<ScopedPolicyContext,"nonce">): Promise<Challenge> {
  const context: ScopedPolicyContext = {...structuredClone(input), nonce:randomBytes(32).toString("hex")};
  const digest = scopedPolicySha256(context);
  const issuedAt = new Date().toISOString();
  const expiresAt = new Date(Date.parse(issuedAt)+SCOPED_POLICY_MAX_AGE_MS).toISOString();
  const rows = await sql.query<{nonce:string}>(`
    with trusted_key as (
      select key_id from kernel_trusted_key
      where key_id=$5 and actor_id=$10 and bundle_id=$11 and bundle_sha256=$12 and environment=$13
        and revoked_at is null and valid_from<=$8::timestamptz and valid_until>=$9::timestamptz
      for share
    )
    insert into kernel_policy_challenge
      (nonce,order_id,decision_id,context_sha256,key_id,owner_id,approver_id,issued_at,expires_at)
    select $1,o.id,$3,$4,k.key_id,$6,$7,$8::timestamptz,$9::timestamptz
    from kernel_order o cross join trusted_key k
    where o.id=$2 and o.owner_id=$6 and o.approver_id=$7
      and o.execution_requested=false and o.status in ('aberta','em_espera')
      and $9::timestamptz > statement_timestamp()
    on conflict do nothing returning nonce`,
    [context.nonce,context.workOrderId,context.decisionId,digest,context.keyId,context.ownerId,context.approverId,issuedAt,expiresAt,context.actorId,context.policyBundleId,context.policyBundleSha256,context.environment]);
  if(rows.length!==1) throw Error("CHALLENGE_NOT_ISSUED");
  return {context,issuedAt,expiresAt};
}

type OpaCorrelation = {opaDecisionId:string;contextSha256:string};

export async function consumePolicyChallenge(sql: Query, signed: DetachedEvidenceSignature,
  expected: ScopedPolicyContext): Promise<ChallengeResult> {
  return recordChallenge(sql,signed,expected,null);
}

/** Only the candidate orchestrator may attach OPA correlation. */
async function recordChallenge(sql: Query, signed: DetachedEvidenceSignature,
  expected: ScopedPolicyContext, correlation: OpaCorrelation | null): Promise<ChallengeResult> {
  // Snapshot both objects before async persistence so mutable caller objects
  // cannot change after verification. This is not an authentication boundary.
  let context: ScopedPolicyContext, evidence: DetachedEvidenceSignature;
  try {
    context=structuredClone(expected); evidence=structuredClone(signed);
    const key=await resolveTrustedKey(sql,context);
    if(!key) return {outcome:"hold",reason:"challenge-key-unavailable"};
    if(!verifyScopedPolicyEvidence(evidence,context,key.pem))
      return {outcome:"hold",reason:"challenge-signature-invalid"};
    const digest=scopedPolicySha256(context);
    const opa=correlation===null?null:structuredClone(correlation);
    if(opa && (typeof opa.opaDecisionId!=="string" || !opa.opaDecisionId.trim() ||
        opa.opaDecisionId!==opa.opaDecisionId.trim() || opa.opaDecisionId.length>256 ||
        opa.contextSha256!==digest))return {outcome:"hold",reason:"opa-correlation-invalid"};
    const rows=await sql.query<{nonce:string}>(`
      with trusted_key as (
        select key_id from kernel_trusted_key
        where key_id=$9 and actor_id=$5 and bundle_id=$12 and bundle_sha256=$13 and environment=$14
          and fingerprint_sha256=$15 and revoked_at is null
          and valid_from<=$10::timestamptz and valid_until>=$11::timestamptz
          and valid_until>statement_timestamp()
        for share
      )
      insert into kernel_policy_challenge_event (nonce,kind,actor_id,envelope_sha256,signature_base64,envelope,opa_decision_id,opa_context_sha256)
      select c.nonce,'consumed',$5,$6,$7,$8::jsonb,$16::text,$17::text
      from kernel_policy_challenge c join kernel_order o on o.id=c.order_id join trusted_key k on k.key_id=c.key_id
      where c.nonce=$1 and c.order_id=$2 and c.decision_id=$3 and c.context_sha256=$4 and c.key_id=$9
        and o.owner_id=c.owner_id and o.approver_id=c.approver_id
        and o.execution_requested=false and o.status in ('aberta','em_espera')
        and c.issued_at <= statement_timestamp() and c.expires_at > statement_timestamp()
        and $10::timestamptz >= c.issued_at and $10::timestamptz <= statement_timestamp()
        and $11::timestamptz <= c.expires_at and $11::timestamptz > statement_timestamp()
      on conflict (nonce) do nothing returning nonce`,
      [context.nonce,context.workOrderId,context.decisionId,digest,context.actorId,
       evidence.sha256,evidence.signatureBase64,JSON.stringify(evidence.envelope),context.keyId,
       evidence.envelope.issuedAt,evidence.envelope.expiresAt,context.policyBundleId,context.policyBundleSha256,context.environment,key.fingerprint,opa?.opaDecisionId??null,opa?.contextSha256??null]);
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


/** Candidate orchestration only. A server-owned evaluator is required, not a
 * caller allow flag. Native OPA ID and digest are written atomically with
 * the event. consumePolicyChallenge remains a low-level uncorrelated primitive.
 */
export async function evaluateAndRecordOpaCandidate(sql: Query, signed: DetachedEvidenceSignature,
  expected: ScopedPolicyContext, evaluate: OpaCandidateEvaluator): Promise<ChallengeResult & {opaDecisionId?:string}> {
  try {
    const context=structuredClone(expected), evidence=structuredClone(signed);
    const digest=scopedPolicySha256(context);
    const decision=await evaluate(structuredClone(context));
    if(decision.allowed!==true||decision.contextSha256!==digest||!decision.opaDecisionId?.trim())
      return {outcome:"hold",reason:"opa-candidate-denied-or-unverified"};
    const result=await recordChallenge(sql,evidence,context,{opaDecisionId:decision.opaDecisionId,contextSha256:decision.contextSha256});
    return result.outcome==="recorded-candidate"?{...result,opaDecisionId:decision.opaDecisionId}:result;
  }catch{return {outcome:"hold",reason:"opa-candidate-evaluation-error"};}
}
