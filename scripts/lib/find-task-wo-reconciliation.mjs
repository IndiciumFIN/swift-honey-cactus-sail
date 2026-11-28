/** Candidate.21: mechanical, read-only graph. Never confers authority. */
import {createHash} from "node:crypto";
import {readFileSync,realpathSync} from "node:fs";
import {resolve,relative,isAbsolute} from "node:path";
import {fileURLToPath} from "node:url";
import {inspectSourceReconciliation} from "./pmokernel-source-reconciliation.mjs";
const root=fileURLToPath(new URL("../../",import.meta.url));
const registryPath="registers/governance/find-task-wo-reconciliation.v1.json";
const blob=b=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
function index(rows,key){
  if(!Array.isArray(rows))throw Error("INVALID_ROWS");
  const m=new Map();
  for(const r of rows){const id=r?.[key];if(typeof id!=="string"||!id.trim()||m.has(id))throw Error("INVALID_OR_DUPLICATE_ID");m.set(id,r);}
  return m;
}
export function buildFindGraph(findRegister,plan,queue,separate,evidence){
  const finds=index(findRegister.finds,"canonical_id"),tasks=index(plan.tasks,"id"),wos=index(queue.items,"id"),ev=index(evidence,"reference");
  if(finds.has(separate.id)||separate.state!=="OPEN_HOLD"||separate.disposition?.mutationsAuthorized!==false||separate.disposition?.kernelAdmissionVerified!==false||separate.disposition?.workOrderAdmission!=="NOT_VERIFIED"||separate.disposition?.releaseGate!=="HOLD_HUMAN"||separate.approval!=="NOT_APPROVED")throw Error("SEPARATE_FIND_BOUNDARY");
  const taskEdge=id=>{const t=tasks.get(id);return {taskId:id,taskPresent:!!t,workOrderId:t?.wo??null,workOrderPresent:!!t&&wos.has(t.wo),authority:"NOT_VERIFIED"};};
  const rows=[...finds.values()].map(f=>{
    if(!Array.isArray(f.remediation_task_refs)||!Array.isArray(f.evidence_refs)||new Set(f.remediation_task_refs).size!==f.remediation_task_refs.length)throw Error("INVALID_FIND_REFS");
    const edges=f.remediation_task_refs.map(taskEdge);
    const refs=f.evidence_refs.map(id=>{if(!ev.has(id))throw Error("EVIDENCE_NOT_IN_INVENTORY");return ev.get(id);});
    return {findId:f.canonical_id,sourceStatus:f.status,declaredWorkOrder:f.work_order??null,policyRef:f.policy_ref??null,validatorRef:f.validator_ref??null,edges,evidence:refs,referenceState:!edges.length?"NO_TASK_REFERENCES":edges.every(e=>e.taskPresent&&e.workOrderPresent)?"TEXTUAL_CHAIN_PRESENT":"UNRESOLVED_CHAIN",authority:"HOLD"};
  });
  const edge=taskEdge(separate.disposition.relatedTaskId);
  return {rows,separateCandidate:{findId:separate.id,edge,proposedWorkOrder:separate.disposition.proposedWo,proposalMatchesPlan:edge.workOrderId===separate.disposition.proposedWo,authority:"HOLD"},counts:{mainFinds:rows.length,completeTextualChains:rows.filter(r=>r.referenceState==="TEXTUAL_CHAIN_PRESENT").length,unresolvedChains:rows.filter(r=>r.referenceState==="UNRESOLVED_CHAIN").length,noTaskReferences:rows.filter(r=>r.referenceState==="NO_TASK_REFERENCES").length,separateCandidates:1},admission:false,execution:false,publication:false,status:"HOLD"};
}
export function inspectFindGraph(base=root){
  const census=inspectSourceReconciliation(base);
  const rr=JSON.parse(readFileSync(resolve(base,registryPath),"utf8"));
  if(rr.schemaVersion!==1||rr.status!=="CANDIDATE_HOLD"||rr.admission!==false||rr.execution!==false||rr.publication!==false||rr.pinned.length!==4)throw Error("INVALID_GRAPH_REGISTRY");
  const readPin=p=>{
    const full=realpathSync(resolve(base,p.path)),rel=relative(realpathSync(base),full);
    if(!rel||rel===".."||rel.startsWith("../")||rel.startsWith("..\\")||isAbsolute(rel))throw Error("PATH_ESCAPE");
    const b=readFileSync(full);if(b.length!==p.bytes||blob(b)!==p.gitBlobSha1)throw Error("GRAPH_SOURCE_DRIFT:"+p.path);return b;
  };
  const pins=index(rr.pinned,"path");
  const get=p=>JSON.parse(readPin(pins.get(p)).toString("utf8"));
  for(const e of rr.evidence){
    if(e.state==="LOCAL_BLOB_PINNED_NOT_SEMANTICALLY_VERIFIED"){
      if(e.path!==e.reference.split("#")[0])throw Error("EVIDENCE_PATH_MISMATCH");readPin(e);
    }else if(!["EXTERNAL_NOT_VERIFIED","NOT_LOCATED_AS_EXACT_PATH"].includes(e.state)||e.path!==null||e.gitBlobSha1!==null||e.bytes!==null)throw Error("INVALID_EVIDENCE_STATE");
  }
  const out=buildFindGraph(get("registers/governance/find-register.v1.json"),get("docs/PLAN-TASKS-PMOKERNEL-v0.1.0.json"),get("registers/pmo/queue.v1.json"),get("registers/governance/r89-capability-reference-find.candidate.v1.json"),rr.evidence);
  if(out.counts.mainFinds!==census.counts.finds||out.separateCandidate.findId!==rr.separateFind)throw Error("GRAPH_POPULATION_DRIFT");
  return {...out,integrity:"PASS",baselineCommit:rr.baselineCommit,evidenceScope:rr.scope};
}
