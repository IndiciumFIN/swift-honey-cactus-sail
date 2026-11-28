import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inspectSourceReconciliation,reconcileReferences} from "./lib/pmokernel-source-reconciliation.mjs";
import {inspect} from "./kernel-inspect.mjs";

test("pinned PMO Kernel source census retains unresolved authority and actual gaps",()=>{
  const out=inspectSourceReconciliation();
  assert.equal(out.integrity,"PASS");assert.equal(out.status,"HOLD");
  assert.deepEqual(out.counts,{workOrders:10,events:20,tasks:112,finds:11,separateCandidateWorkOrders:1});
  assert.equal(out.pinnedSources,18);assert.equal(out.authorityBindingsPending,9);
  assert.deepEqual(out.missingWorkOrders,[]);assert.deepEqual(out.missingDependencies,[]);assert.deepEqual(out.woWithoutTasks,[]);
  assert.equal(out.findTaskRefsOutsidePlan.length,4);assert.equal(out.findsWithoutTaskRefs.length,4);
  assert.equal(out.candidateWorkOrderId,"WO-CE-DB-SKELETON-001");
  assert.equal(out.admission,false);assert.equal(out.execution,false);assert.equal(out.publication,false);
  assert.deepEqual(inspect(["sources"]).counts,out.counts);
});
test("source reconciliation rejects drift, duplicate IDs and baseline promotion",()=>{
  assert.throws(()=>inspectSourceReconciliation(process.cwd(),(p,...args)=>{
    const bytes=readFileSync(p,...args);
    return p.endsWith("queue.v1.json")?Buffer.concat([bytes,Buffer.from(" ")]):bytes;
  }),/SOURCE_DRIFT:pmo_queue/);
  const queue={readOnly:true,items:[{id:"WO-1"}],events:[]};
  const finds={finds:[{canonical_id:"FIND-1",remediation_task_refs:["TASK-1"]}]};
  const plan={releaseGate:"HOLD_HUMAN",tasks:[{id:"TASK-1",wo:"WO-X",deps:["TASK-X"]}]};
  const candidate={amendsRevision18:false,kernelAdmission:"NOT_VERIFIED",releaseGate:"HOLD_HUMAN",item:{id:"WO-C"}};
  const out=reconcileReferences(queue,finds,plan,candidate);
  assert.equal(out.missingWorkOrders.length,1);assert.equal(out.missingDependencies.length,1);assert.equal(out.woWithoutTasks.length,1);
  assert.throws(()=>reconcileReferences(queue,finds,{...plan,tasks:[plan.tasks[0],plan.tasks[0]]},candidate),/INVALID_OR_DUPLICATE_TASK/);
  assert.throws(()=>reconcileReferences(queue,finds,plan,{...candidate,amendsRevision18:true}),/BASELINE_OR_CANDIDATE_BOUNDARY/);
});
