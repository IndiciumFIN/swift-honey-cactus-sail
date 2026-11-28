/** Candidate history from the same restricted role as the diagnostic.
 * One statement, exact order + admin reference, no raw evidence or signatures.
 * Pagination is by manifest version (bigint decimal string); not event time.
 */
import {withRestrictedDiagnosticRead,type Transaction} from "./diagnostic-reader.server.ts";
const LIMIT=25, RUN_LIMIT=25;
export type HistoryInput={orderId:string;beforeVersion:string|null};
const name=(v:unknown):v is string=>typeof v==="string"&&v.length>0&&v.length<=200&&v.trim()===v&&!/[\u0000-\u001f\u007f]/.test(v);
const version=(v:unknown):v is string=>typeof v==="string"&&/^[1-9][0-9]{0,18}$/.test(v)&&BigInt(v)<=9223372036854775807n;
const hash=(v:unknown):v is string=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
export function validateHistoryInput(input:HistoryInput):HistoryInput{
 if(!input||typeof input!=="object"||Object.keys(input).sort().join(",")!=="beforeVersion,orderId"||!name(input.orderId)||
  !(input.beforeVersion===null||version(input.beforeVersion)))throw Error("KERNEL_HISTORY_INPUT_INVALID");
 return {orderId:input.orderId,beforeVersion:input.beforeVersion};
}
type Run={runId:string;validatorId:string;validatorVersion:string;outcome:string;environment:string;evidenceSha256:string;attestationId:string|null;attestationOutcome:string|null;attestationSha256:string|null};
type Entry={manifestId:string;version:string;manifestSha256:string;packageId:string|null;bundleVersion:string|null;compositionSha256:string|null;runs:Run[]};
type Row={orderId:string;orderStatus:string;entries:Entry[]};
const QUERY=`
 select o.id as "orderId",o.status as "orderStatus",
 coalesce((select jsonb_agg(to_jsonb(page) order by page.version::bigint desc) from (
 select v.manifest_id as "manifestId",v.version::text as version,v.sha256_hex as "manifestSha256",
 b.package_id as "packageId",b.bundle_version::text as "bundleVersion",b.composition_sha256 as "compositionSha256",
 coalesce((select jsonb_agg(to_jsonb(r) order by r."runId") from (
 select e.run_id as "runId",e.validator_id as "validatorId",e.validator_version::text as "validatorVersion",
 e.outcome,e.environment,e.evidence_sha256 as "evidenceSha256",a.attestation_id as "attestationId",
 a.outcome as "attestationOutcome",a.review_sha256 as "attestationSha256"
 from public.kernel_validator_run_evidence e
 left join public.kernel_validator_attestation_candidate a on a.run_id=e.run_id and a.evidence_sha256=e.evidence_sha256
 where e.order_id=o.id and e.manifest_version=v.version and e.manifest_sha256=v.sha256_hex
 and e.package_id=b.package_id and e.bundle_version=b.bundle_version and e.composition_sha256=b.composition_sha256
 order by e.run_id limit 26) r),'[]'::jsonb) as runs
 from public.kernel_manifest_version v
 left join public.kernel_manifest_bundle_binding b on b.order_id=v.order_id and b.manifest_version=v.version and b.manifest_sha256=v.sha256_hex
 where v.order_id=o.id and ($3::bigint is null or v.version<$3::bigint)
 order by v.version desc limit 26) page),'[]'::jsonb) as entries
 from public.kernel_order o where o.id=$1 and exists(select 1 from public.member m where m.user_id=$2 and m.role='admin')
`;
export type HistoryPage={schemaVersion:1;scope:"LOCAL_CANDIDATE_HISTORY";status:"HOLD";authority:"NOT_VERIFIED";admission:false;execution:false;publication:false;order:{id:string;status:string};beforeVersion:string|null;nextBeforeVersion:string|null;entries:(Omit<Entry,"runs">&{runs:Run[];runsTruncated:boolean})[];pageSize:number;runLimit:number};
export async function readRestrictedKernelHistory(transaction:Transaction,input:HistoryInput,verifiedUserId:string):Promise<HistoryPage|null>{
 const i=validateHistoryInput(input);
 return withRestrictedDiagnosticRead(transaction,verifiedUserId,async sql=>{
  const rows=await sql.query<Row>(QUERY,[i.orderId,verifiedUserId,i.beforeVersion]);
  if(rows.length===0)return null;
  if(rows.length!==1||rows[0].orderId!==i.orderId||!Array.isArray(rows[0].entries)||rows[0].entries.length>LIMIT+1)throw Error("KERNEL_HISTORY_INVALID_SOURCE");
  const r=rows[0];let prior=i.beforeVersion;
  const entries=r.entries.map(e=>{
   if(!version(e.version)||prior!==null&&BigInt(e.version)>=BigInt(prior)||e.manifestId!=="urn:ce:kernel:manifest:"+i.orderId||!hash(e.manifestSha256)||
    !((e.packageId===null&&e.bundleVersion===null&&e.compositionSha256===null)||(typeof e.packageId==="string"&&!!e.packageId&&version(e.bundleVersion)&&hash(e.compositionSha256)))||
    !Array.isArray(e.runs)||e.runs.length>RUN_LIMIT+1)throw Error("KERNEL_HISTORY_INVALID_SOURCE");
   prior=e.version;
   const ids=new Set<string>();
   const runs=e.runs.map(x=>{
    if(typeof x.runId!=="string"||!x.runId||ids.has(x.runId)||typeof x.validatorId!=="string"||!x.validatorId||!version(x.validatorVersion)||!hash(x.evidenceSha256)||
     !["PASS","FAIL","HOLD","ERROR"].includes(x.outcome)||!["planning","pilot","dev","test"].includes(x.environment)||
     !((x.attestationId===null&&x.attestationOutcome===null&&x.attestationSha256===null)||(typeof x.attestationId==="string"&&!!x.attestationId&&["CONSISTENT","HOLD","REJECT"].includes(x.attestationOutcome??"")&&hash(x.attestationSha256))))throw Error("KERNEL_HISTORY_INVALID_SOURCE");
    ids.add(x.runId);
    return {runId:x.runId,validatorId:x.validatorId,validatorVersion:x.validatorVersion,outcome:x.outcome,environment:x.environment,evidenceSha256:x.evidenceSha256,attestationId:x.attestationId,attestationOutcome:x.attestationOutcome,attestationSha256:x.attestationSha256};
   });
   return {manifestId:e.manifestId,version:e.version,manifestSha256:e.manifestSha256,packageId:e.packageId,bundleVersion:e.bundleVersion,compositionSha256:e.compositionSha256,runs:runs.slice(0,RUN_LIMIT),runsTruncated:runs.length>RUN_LIMIT};
  });
  const page=entries.slice(0,LIMIT);
  return {schemaVersion:1,scope:"LOCAL_CANDIDATE_HISTORY",status:"HOLD",authority:"NOT_VERIFIED",admission:false,execution:false,publication:false,order:{id:r.orderId,status:r.orderStatus},beforeVersion:i.beforeVersion,nextBeforeVersion:entries.length>LIMIT?page[page.length-1].version:null,entries:page,pageSize:LIMIT,runLimit:RUN_LIMIT};
 });
}
