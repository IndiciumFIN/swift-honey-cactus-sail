import test from "node:test";
import assert from "node:assert/strict";
import {buildFindGraph,inspectFindGraph} from "./lib/find-task-wo-reconciliation.mjs";
test("candidate graph distinguishes textual chains, missing tasks and separate FIND",()=>{
 const o=inspectFindGraph();
 assert.deepEqual(o.counts,{mainFinds:11,completeTextualChains:3,unresolvedChains:4,noTaskReferences:4,separateCandidates:1});
 assert.equal(o.separateCandidate.edge.taskId,"TASK-PLAN-126");
 assert.equal(o.separateCandidate.proposalMatchesPlan,true);
 assert.equal(o.rows.flatMap(r=>r.evidence).filter(e=>e.state==="NOT_LOCATED_AS_EXACT_PATH").length,2);
 assert.equal(o.status,"HOLD");assert.equal(o.integrity,"PASS");
 for(const k of ["admission","execution","publication"])assert.equal(o[k],false);
 assert.ok(o.rows.every(r=>r.authority==="HOLD"));
});
test("candidate graph fails closed for duplicate IDs, unknown evidence and attempted promotion",()=>{
 const f={finds:[{canonical_id:"F",remediation_task_refs:["T"],evidence_refs:["E"]}]};
 const p={tasks:[{id:"T",wo:"W"}]},q={items:[{id:"W"}]};
 const s={id:"S",state:"OPEN_HOLD",approval:"NOT_APPROVED",disposition:{mutationsAuthorized:false,kernelAdmissionVerified:false,workOrderAdmission:"NOT_VERIFIED",releaseGate:"HOLD_HUMAN",relatedTaskId:"T",proposedWo:"W"}};
 const e=[{reference:"E",state:"EXTERNAL_NOT_VERIFIED"}];
 assert.equal(buildFindGraph(f,p,q,s,e).rows[0].referenceState,"TEXTUAL_CHAIN_PRESENT");
 assert.throws(()=>buildFindGraph(f,p,q,s,[]),/EVIDENCE_NOT_IN_INVENTORY/);
 assert.throws(()=>buildFindGraph(f,{tasks:[p.tasks[0],p.tasks[0]]},q,s,e),/INVALID_OR_DUPLICATE_ID/);
 assert.throws(()=>buildFindGraph(f,p,q,{...s,approval:"APPROVED"},e),/SEPARATE_FIND_BOUNDARY/);
 assert.equal(buildFindGraph(f,p,{items:[]},s,e).rows[0].referenceState,"UNRESOLVED_CHAIN");
});
