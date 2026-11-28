/** Server-only, read-only diagnostic resolver. Not a ScopedPolicyContext factory.
 * A single SQL statement observes a consistent MVCC snapshot, not a durable
 * authorization. Do not pass this projection to challenge issue/consume.
 */
import type {Sql} from "@/lib/db";

type Query=Pick<Sql,"query">;
type Policy={packageId:string;ruleId:string};
type Member=Policy&{version:string;sha256:string};
type Validator={id:string;latestVersion:string|null};
type Run={id:string;validatorId:string;validatorVersion:string;outcome:string;environment:string;evidenceSha256:string;attestationId:string|null;attestationOutcome:string|null;attestationSha256:string|null};
type Snapshot={
 orderId:string;orderStatus:string;ownerId:string|null;approverId:string|null;executionRequested:boolean;
 legacyManifestStatus:string|null;manifestId:string|null;manifestVersion:string|null;manifestSha256:string|null;
 packageId:string|null;bundleVersion:string|null;compositionSha256:string|null;
 requiredPolicies:Policy[];members:Member[];requiredValidators:Validator[];runs:Run[];
};

const QUERY=`
 select o.id as "orderId",o.status as "orderStatus",o.owner_id as "ownerId",
 o.approver_id as "approverId",o.execution_requested as "executionRequested",
 lm.status as "legacyManifestStatus",m.manifest_id as "manifestId",m.version::text as "manifestVersion",
 m.sha256_hex as "manifestSha256",b.package_id as "packageId",b.bundle_version::text as "bundleVersion",
 b.composition_sha256 as "compositionSha256",
 coalesce((select jsonb_agg(to_jsonb(p) order by p."packageId",p."ruleId") from
 (select op.package_id as "packageId",op.rule_id as "ruleId"
 from public.kernel_order_policy op where op.order_id=o.id order by op.package_id,op.rule_id limit 257) p),'[]'::jsonb) as "requiredPolicies",
 coalesce((select jsonb_agg(to_jsonb(p) order by p."packageId",p."ruleId") from
 (select pm.package_id as "packageId",pm.rule_id as "ruleId",pm.rule_version::text as version,pm.rule_sha256 as sha256
 from public.policy_bundle_version_member pm where pm.package_id=b.package_id and pm.bundle_version=b.bundle_version
 order by pm.rule_id limit 257) p),'[]'::jsonb) as members,
 coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from
 (select kv.id,(select max(kvv.version)::text from public.kernel_validator_version kvv
 where kvv.order_id=kv.order_id and kvv.validator_id=kv.id) as "latestVersion"
 from public.kernel_validator kv where kv.order_id=o.id order by kv.id limit 257) v),'[]'::jsonb) as "requiredValidators",
 coalesce((select jsonb_agg(to_jsonb(r) order by r.id) from
 (select e.run_id as id,e.validator_id as "validatorId",e.validator_version::text as "validatorVersion",
 e.outcome,e.environment,e.evidence_sha256 as "evidenceSha256",
 a.attestation_id as "attestationId",a.outcome as "attestationOutcome",a.review_sha256 as "attestationSha256"
 from public.kernel_validator_run_evidence e
 left join public.kernel_validator_attestation_candidate a on a.run_id=e.run_id and a.evidence_sha256=e.evidence_sha256
 where e.order_id=o.id and e.manifest_version=m.version and e.manifest_sha256=m.sha256_hex
 and e.package_id=b.package_id and e.bundle_version=b.bundle_version and e.composition_sha256=b.composition_sha256
 order by e.run_id limit 257) r),'[]'::jsonb) as runs
 from public.kernel_order o
 left join public.kernel_manifest lm on lm.order_id=o.id
 left join lateral (select v.manifest_id,v.version,v.sha256_hex from public.kernel_manifest_version v
 where v.order_id=o.id order by v.version desc limit 1) m on true
 left join public.kernel_manifest_bundle_binding b on b.order_id=o.id and b.manifest_version=m.version
 and b.manifest_sha256=m.sha256_hex
 where o.id=$1
`;

const authorityGaps=[
 "WORK_ORDER_IMMUTABLE_DIGEST_AND_PMO_IDENTITY_UNVERIFIED",
 "AUTHENTICATED_APPROVAL_AND_ACTOR_IDENTITY_UNVERIFIED",
 "OPERATIONAL_OPA_BUNDLE_DIGEST_MAPPING_UNVERIFIED",
 "VALIDATOR_EXECUTOR_AND_RESULT_ATTESTATION_UNVERIFIED",
 "SERVICE_ROLE_AND_TRANSACTIONAL_REVALIDATION_UNVERIFIED"
] as const;
const hash=(x:unknown):x is string=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const name=(x:unknown):x is string=>typeof x==="string"&&x.length>=1&&x.length<=256&&x.trim()===x&&!/[\u0000-\u001f\u007f]/.test(x);
const version=(x:unknown):x is string=>typeof x==="string"&&/^[1-9][0-9]{0,18}$/.test(x)&&BigInt(x)<=9223372036854775807n;
const baseResult=()=>({status:"HOLD" as const,scope:"SERVER_READ_ONLY_CANDIDATE_DIAGNOSTIC" as const,
 authority:"NOT_VERIFIED" as const,admission:false as const,execution:false as const,publication:false as const,
 scopedContextIssued:false as const,authorityGaps:[...authorityGaps]});
const key=(p:Policy)=>JSON.stringify([p.packageId,p.ruleId]);
function unique<T>(xs:T[],id:(x:T)=>string){return new Set(xs.map(id)).size===xs.length;}
function validPopulation<T>(xs:T[]):boolean{return Array.isArray(xs)&&xs.length<=256;}

/** Stable result contract: partial HOLD results intentionally omit diagnostic details. */
export type CandidateContextDiagnostic=ReturnType<typeof baseResult>&{
 integrity:"PASS"|"HOLD";
 blockers:string[];
 order?:{id:string;status:string;ownerRef:string|null;approverRef:string|null};
 manifest?:{id:string|null;version:string|null;sha256:string|null};
 composition?:{packageId:string|null;version:string|null;sha256:string|null;digestMeaning:"COMPOSITION_BYTES_NOT_OPA_CONTEXT_OR_ARCHIVE"};
 policyCoverage?:{required:number;members:number;missingPolicies:Policy[];extraPolicies:Member[];membersDetail:Member[]};
 validators?:{id:string;latestVersion:string|null;state:string;runs:Run[]}[];
 unexpectedRunIds?:string[];
};

export async function resolveCandidateContextV2(sql:Query,orderId:string,verifiedAdminId?:string):Promise<CandidateContextDiagnostic>{
 const out=baseResult();
 if(!name(orderId))return {...out,integrity:"HOLD" as const,blockers:["INVALID_ORDER_ID"]};
 try{
  // Optional administrative boundary: same statement snapshot as diagnostic rows.
  if(verifiedAdminId!==undefined&&(!name(verifiedAdminId)||verifiedAdminId==="dev-user"))
   return {...out,integrity:"HOLD" as const,blockers:["ADMIN_SESSION_REQUIRED"]};
  const rows=verifiedAdminId===undefined
   ?await sql.query<Snapshot>(QUERY,[orderId])
   :await sql.query<Snapshot>(QUERY+" and exists (select 1 from public.member me where me.user_id=$2 and me.role='admin')",[orderId,verifiedAdminId]);
  if(rows.length!==1||rows[0].orderId!==orderId)
   return {...out,integrity:"HOLD" as const,blockers:["ORDER_NOT_UNIQUELY_LOCATED"]};
  const s=rows[0],blockers:string[]=[];
  if(![s.requiredPolicies,s.members,s.requiredValidators,s.runs].every(x=>validPopulation(x as unknown[])))
   return {...out,integrity:"HOLD" as const,blockers:["POPULATION_LIMIT_OR_INVALID_SHAPE"]};
  if(!unique(s.requiredPolicies,key)||!unique(s.members,key)||!unique(s.requiredValidators,x=>x.id)||!unique(s.runs,x=>x.id)||
    !s.requiredPolicies.every(p=>name(p.packageId)&&name(p.ruleId))||
    !s.members.every(p=>name(p.packageId)&&name(p.ruleId)&&version(p.version)&&hash(p.sha256))||
    !s.requiredValidators.every(v=>name(v.id)&&(v.latestVersion===null||version(v.latestVersion)))||
    !s.runs.every(r=>name(r.id)&&name(r.validatorId)&&version(r.validatorVersion)&&hash(r.evidenceSha256)&&
      ["PASS","FAIL","HOLD","ERROR"].includes(r.outcome)&&["planning","pilot","dev","test"].includes(r.environment)&&
      ((r.attestationId===null&&r.attestationOutcome===null&&r.attestationSha256===null)||
       (name(r.attestationId)&&["CONSISTENT","HOLD","REJECT"].includes(r.attestationOutcome??"")&&hash(r.attestationSha256)))))
   return {...out,integrity:"HOLD" as const,blockers:["INVALID_OR_DUPLICATE_SOURCE_RECORDS"]};
  if(!["aberta","em_espera"].includes(s.orderStatus)||s.executionRequested!==false)blockers.push("LEGACY_ORDER_NOT_CANDIDATE");
  if(!name(s.ownerId)||!name(s.approverId)||s.ownerId===s.approverId||
     [s.ownerId,s.approverId].some(x=>x?.toLowerCase()==="kernel"))blockers.push("INDEPENDENT_ROLE_REFERENCES_MISSING");
  if(s.legacyManifestStatus!=="rascunho"||s.manifestId!=="urn:ce:kernel:manifest:"+orderId||
     !version(s.manifestVersion)||!hash(s.manifestSha256))blockers.push("LATEST_CANDIDATE_MANIFEST_MISSING");
  if(!name(s.packageId)||!version(s.bundleVersion)||!hash(s.compositionSha256))blockers.push("MANIFEST_BUNDLE_BINDING_MISSING");
  if(!s.requiredPolicies.length||!s.members.length)blockers.push("EMPTY_POLICY_POPULATION");
  const required=new Set(s.requiredPolicies.map(key)),actual=new Set(s.members.map(key));
  const missingPolicies=s.requiredPolicies.filter(p=>!actual.has(key(p))),extraPolicies=s.members.filter(p=>!required.has(key(p)));
  if(missingPolicies.length||extraPolicies.length||s.members.some(p=>p.packageId!==s.packageId))
    blockers.push("POLICY_POPULATION_MISMATCH");
  if(!s.requiredValidators.length)blockers.push("EMPTY_VALIDATOR_POPULATION");
  const validators=s.requiredValidators.map(v=>{
    const runs=s.runs.filter(r=>r.validatorId===v.id);
    const state=!v.latestVersion?"VERSION_MISSING":!runs.length?"RUN_MISSING":runs.length!==1?"RUN_AMBIGUOUS":
      runs[0].validatorVersion!==v.latestVersion?"RUN_VERSION_DIVERGENT":
      runs[0].outcome!=="PASS"?"RUN_NOT_PASS":
      runs[0].attestationOutcome==="HOLD"||runs[0].attestationOutcome==="REJECT"?"ATTESTATION_NOT_CONSISTENT":
      runs[0].attestationId?"DECLARED_ATTESTATION_NOT_VERIFIED":"DECLARED_PASS_NOT_ATTESTED";
    if(state!=="DECLARED_PASS_NOT_ATTESTED"&&state!=="DECLARED_ATTESTATION_NOT_VERIFIED")blockers.push("VALIDATOR_"+state+":"+v.id);
    return {id:v.id,latestVersion:v.latestVersion,state,runs};
  });
  const unknownRuns=s.runs.filter(r=>!s.requiredValidators.some(v=>v.id===r.validatorId));
  if(unknownRuns.length)blockers.push("UNEXPECTED_VALIDATOR_RUN");
  if(new Set(s.runs.map(r=>r.environment)).size>1)blockers.push("MIXED_RUN_ENVIRONMENTS");
  return {...out,integrity:blockers.length?"HOLD" as const:"PASS" as const,blockers,
    order:{id:s.orderId,status:s.orderStatus,ownerRef:s.ownerId,approverRef:s.approverId},
    manifest:{id:s.manifestId,version:s.manifestVersion,sha256:s.manifestSha256},
    composition:{packageId:s.packageId,version:s.bundleVersion,sha256:s.compositionSha256,
      digestMeaning:"COMPOSITION_BYTES_NOT_OPA_CONTEXT_OR_ARCHIVE"},
    policyCoverage:{required:s.requiredPolicies.length,members:s.members.length,missingPolicies,extraPolicies,membersDetail:s.members},
    validators,unexpectedRunIds:unknownRuns.map(r=>r.id)};
 }catch{return {...out,integrity:"HOLD" as const,blockers:["SOURCE_READ_OR_VALIDATION_FAILED"]};}
}
