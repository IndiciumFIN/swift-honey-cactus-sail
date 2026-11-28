/** Read-only source inventory; pinned Git blob checks and reference census.
 * No database, remote lookups or admission; a matching ID is not identity proof.
 */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {resolve,relative,isAbsolute} from "node:path";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../../",import.meta.url));
const registryPath="registers/governance/pmokernel-source-reconciliation.v1.json";
const gitBlob=bytes=>createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
function unique(rows,key,label){
  if(!Array.isArray(rows)||!rows.length)throw Error("EMPTY_"+label);
  const ids=rows.map(x=>x?.[key]);
  if(ids.some(x=>typeof x!=="string"||!x.trim())||new Set(ids).size!==ids.length)throw Error("INVALID_OR_DUPLICATE_"+label);
  return new Set(ids);
}
export function reconcileReferences(queue,findRegister,plan,candidate){
  const wo=unique(queue.items,"id","WO"),finds=unique(findRegister.finds,"canonical_id","FIND"),tasks=unique(plan.tasks,"id","TASK");
  if(queue.readOnly!==true||candidate.amendsRevision18!==false||candidate.kernelAdmission!=="NOT_VERIFIED"||
     candidate.releaseGate!=="HOLD_HUMAN"||plan.releaseGate!=="HOLD_HUMAN"||
     typeof candidate.item?.id!=="string"||wo.has(candidate.item.id))throw Error("BASELINE_OR_CANDIDATE_BOUNDARY");
  const missingWorkOrders=[],missingDependencies=[],findTaskRefsOutsidePlan=[],findsWithoutTaskRefs=[],woWithoutTasks=[];
  const covered=new Set();
  for(const t of plan.tasks){
    if(!wo.has(t.wo))missingWorkOrders.push({taskId:t.id,workOrderId:t.wo??null});
    else covered.add(t.wo);
    if(!Array.isArray(t.deps))throw Error("INVALID_TASK_DEPENDENCIES");
    for(const dep of t.deps)if(!tasks.has(dep))missingDependencies.push({taskId:t.id,dependencyId:dep});
  }
  for(const id of wo)if(!covered.has(id))woWithoutTasks.push(id);
  for(const f of findRegister.finds){
    if(!Array.isArray(f.remediation_task_refs))throw Error("INVALID_FIND_TASK_REFERENCES");
    if(!f.remediation_task_refs.length)findsWithoutTaskRefs.push(f.canonical_id);
    for(const id of f.remediation_task_refs)if(!tasks.has(id))findTaskRefsOutsidePlan.push({findId:f.canonical_id,taskId:id});
  }
  return {counts:{workOrders:wo.size,events:queue.events.length,tasks:tasks.size,finds:finds.size,separateCandidateWorkOrders:1},
    missingWorkOrders,missingDependencies,woWithoutTasks,findTaskRefsOutsidePlan,findsWithoutTaskRefs,
    candidateWorkOrderId:candidate.item.id,sourceScope:queue.scope,
    crossReferenceMeaning:"MECHANICAL_WITHIN_SELECTED_SOURCES_NOT_AUTHORITY"};
}
export function inspectSourceReconciliation(base=root,read=readFileSync){
  const registry=JSON.parse(read(resolve(base,registryPath),"utf8"));
  if(registry.schemaVersion!==1||registry.status!=="CANDIDATE_HOLD"||registry.admission!==false||
    registry.execution!==false||registry.publication!==false||!Array.isArray(registry.sources)||
    registry.sources.length!==18||!Array.isArray(registry.bindings)||registry.bindings.length!==9||
    registry.bindings.some(b=>typeof b.state!=="string"||!b.state.startsWith("HOLD_")))throw Error("INVALID_SOURCE_REGISTRY");
  const ids=unique(registry.sources,"id","SOURCE"),paths=unique(registry.sources,"path","PATH"),loaded=new Map();
  for(const s of registry.sources){
    const path=resolve(base,s.path),rel=relative(base,path);
    if(!rel||rel.startsWith("..")||isAbsolute(rel)||!/^([a-f0-9]{40})$/.test(s.gitBlobSha1))throw Error("INVALID_SOURCE_PATH");
    const bytes=read(path);
    if(bytes.length!==s.bytes||gitBlob(bytes)!==s.gitBlobSha1)throw Error("SOURCE_DRIFT:"+s.id);
    loaded.set(s.id,bytes);
  }
  for(const b of registry.bindings)if(!ids.has(b.source))throw Error("UNKNOWN_BINDING_SOURCE");
  const parse=id=>JSON.parse(loaded.get(id).toString("utf8"));
  return {status:"HOLD",integrity:"PASS",baselineCommit:registry.baselineCommit,pinnedSources:paths.size,
    authorityBindingsPending:registry.bindings.length,admission:false,execution:false,publication:false,
    ...reconcileReferences(parse("pmo_queue"),parse("find_registry"),parse("task_plan"),parse("pmo_candidate"))};
}
