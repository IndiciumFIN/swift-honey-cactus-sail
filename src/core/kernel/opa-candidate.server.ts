/** Candidate PDP adapter: independent HTTPS transport and pinned bundle claim.
 * The OPA server must independently verify its deployed signed bundle. This
 * module does not infer signature verification from a response hash.
 * No production or execution grant.
 */
import {scopedPolicySha256,type ScopedPolicyContext} from "./crypto.server.ts";
export type OpaCandidateConfig={endpoint:string;bearerToken:string;expectedBundleSha256:string;timeoutMs?:number};
export type OpaCandidateDecision={allowed:true;opaDecisionId:string;contextSha256:string}|{allowed:false;reason:string};
export type OpaCandidateEvaluator=(context:ScopedPolicyContext)=>Promise<OpaCandidateDecision>;
export function createOpaCandidateEvaluator(config:OpaCandidateConfig,post:typeof fetch=fetch):OpaCandidateEvaluator {
  const url=new URL(config.endpoint);
  if(url.protocol!=="https:"||url.username||url.password||url.search||url.hash||
    url.pathname!=="/v1/data/cko/kernel_candidate_v2")throw Error("OPA_CANDIDATE_ENDPOINT_INVALID");
  const pin=config.expectedBundleSha256,token=config.bearerToken;
  if(!/^[a-f0-9]{64}$/.test(pin)||!token?.trim())throw Error("OPA_CANDIDATE_CONFIG_INVALID");
  const timeoutMs=Number.isFinite(config.timeoutMs)?Math.min(5000,Math.max(500,config.timeoutMs!)):2500;
  return async expected=>{
    const deny={allowed:false,reason:"opa-candidate-denied-or-unverified"} as const;
    try{
      const c=structuredClone(expected),digest=scopedPolicySha256(c);
      if(c.policyBundleSha256!==pin)return deny;
      const response=await post(url.toString(),{
        method:"POST",redirect:"error",signal:AbortSignal.timeout(timeoutMs),
        headers:{"content-type":"application/json","accept":"application/json","authorization":"Bearer "+token},
        body:JSON.stringify({input:{action:"kernel.candidate.evaluate",execution_requested:false,context:c,context_sha256:digest}}),
      });
      if(!response.ok)return deny;
      const payload=await response.json() as {decision_id?:unknown;result?:{allow?:unknown;bundle_sha256?:unknown;context?:Record<string,unknown>}};
      const result=payload?.result,x=result?.context;
      if(result?.allow!==true||result.bundle_sha256!==pin||typeof payload.decision_id!=="string"||
        !payload.decision_id.trim()||payload.decision_id.length>256||
        x?.context_sha256!==digest||x.nonce!==c.nonce||x.decision_id!==c.decisionId||
        x.work_order_id!==c.workOrderId||x.actor_id!==c.actorId||x.key_id!==c.keyId||x.environment!==c.environment)return deny;
      return {allowed:true,opaDecisionId:payload.decision_id,contextSha256:digest};
    }catch{return deny;}
  };
}
