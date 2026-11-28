/** Isolated synthetic history fixture. Reuse the positive pgTAP .34 setup, never production data. */
import {readFile} from "node:fs/promises";
export async function seedCandidateHistory(db){
 const sql=await readFile("pgtap/validator_attestation_candidate.sql","utf8");
 const start=sql.indexOf("insert into kernel_order(id,title)");
 const end=sql.indexOf("select throws_ok(",start);
 if(start<0||end<=start||!sql.slice(start,end).includes("create temp table a34 as select"))throw Error("HISTORY_FIXTURE_SOURCE_CHANGED");
 await db.exec(sql.slice(start,end));
 await db.exec("insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select * from a34");
 for(let v=2;v<=27;v++)await db.query("insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) select order_id,$1,convert_to('synthetic history fixture','UTF8'),version,sha256_hex from kernel_manifest_version where order_id='tap-order-34' and version=$2",[v,v-1]);
 return {orderId:"tap-order-34",adminId:"tap34-auditor",runId:"tap-run-34",attestationId:"tap34-a",packageId:"tap-package-34"};
}
