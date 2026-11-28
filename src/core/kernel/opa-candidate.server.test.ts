import test from "node:test";
import assert from "node:assert/strict";
import {createOpaCandidateEvaluator} from "./opa-candidate.server.ts";
import {scopedPolicySha256,type ScopedPolicyContext} from "./crypto.server.ts";
const a="a".repeat(64),b="b".repeat(64);
const c:ScopedPolicyContext={schemaVersion:2,purpose:"admission-candidate",workOrderId:"WO-1",workOrderSha256:a,
  manifestId:"M-1",manifestVersion:"1",manifestSha256:a,policyBundleId:"B-1",policyVersion:"1",policyBundleSha256:b,
  policies:[{code:"P-1",version:"1",sha256:a}],validators:[{id:"V-1",evidenceSha256:a}],ownerId:"maker",approverId:"reviewer",
  approvalId:"approval-1",actorId:"service",environment:"test",decisionId:"D-1",nonce:b,keyId:"K-1"};
const config={endpoint:"https://opa.example.invalid/v1/data/cko/kernel_candidate_v2",bearerToken:"test-only",expectedBundleSha256:b};
const reply={decision_id:"native-id",result:{allow:true,bundle_sha256:b,context:{context_sha256:scopedPolicySha256(c),
  nonce:c.nonce,decision_id:c.decisionId,work_order_id:c.workOrderId,actor_id:c.actorId,key_id:c.keyId,environment:c.environment}}};
test("OPA V2 adapter binds complete context and denies replayed or malformed responses",async()=>{
  const allow=createOpaCandidateEvaluator(config,async(_url,init)=>{
    const body=JSON.parse(String(init?.body));
    assert.equal(body.input.execution_requested,false);
    assert.equal(body.input.context_sha256,scopedPolicySha256(c));
    assert.equal(init?.redirect,"error");
    return Response.json(reply);
  });
  assert.deepEqual(await allow(c),{allowed:true,opaDecisionId:"native-id",contextSha256:scopedPolicySha256(c)});
  for(const field of Object.keys(reply.result.context)){
    const mutated=structuredClone(reply) as typeof reply;
    (mutated.result.context as Record<string,unknown>)[field]="wrong";
    assert.equal((await createOpaCandidateEvaluator(config,async()=>Response.json(mutated))(c)).allowed,false);
  }
  for(const payload of [{},{...reply,decision_id:""},{...reply,result:{...reply.result,allow:false}},{...reply,result:{...reply.result,bundle_sha256:a}}]){
    assert.equal((await createOpaCandidateEvaluator(config,async()=>Response.json(payload))(c)).allowed,false);
  }
  assert.equal((await createOpaCandidateEvaluator(config,async()=>{throw Error("offline");})(c)).allowed,false);
  assert.equal((await allow({...c,policyBundleSha256:a})).allowed,false);
  assert.throws(()=>createOpaCandidateEvaluator({...config,endpoint:"http://opa.invalid/v1/data/cko/kernel_candidate_v2"}));
  assert.throws(()=>createOpaCandidateEvaluator({...config,endpoint:"https://opa.invalid/v1/data/cko/import_read"}));
});
