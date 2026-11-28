import test from "node:test";
import assert from "node:assert/strict";
import {resolveCandidateContextV2} from "../src/core/kernel/context-resolver-v2.server.ts";
import {openMigrated} from "./lib/migrated-pglite.mjs";
const H="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
const row={orderId:"WO",orderStatus:"aberta",ownerId:"owner",approverId:"checker",executionRequested:false,
 legacyManifestStatus:"rascunho",manifestId:"urn:ce:kernel:manifest:WO",manifestVersion:"1",manifestSha256:H,
 packageId:"pkg",bundleVersion:"1",compositionSha256:H,
 requiredPolicies:[{packageId:"pkg",ruleId:"r"}],members:[{packageId:"pkg",ruleId:"r",version:"1",sha256:H}],
 requiredValidators:[{id:"v",latestVersion:"1"}],runs:[{id:"run",validatorId:"v",validatorVersion:"1",outcome:"PASS",environment:"test",evidenceSha256:H,attestationId:null,attestationOutcome:null,attestationSha256:null}]};
const read=(r=row)=>({query:async(q,p)=>{assert.match(q,/^\s*select/i);assert.deepEqual(p,["WO"]);return [structuredClone(r)]}});
test("structural pass never issues a full context or admits",async()=>{
 const o=await resolveCandidateContextV2(read(),"WO");
 assert.equal(o.integrity,"PASS");assert.equal(o.status,"HOLD");assert.equal(o.authority,"NOT_VERIFIED");
 assert.equal(o.scopedContextIssued,false);assert.equal(o.admission,false);assert.equal(o.execution,false);assert.equal(o.publication,false);
 assert.equal(o.validators[0].state,"DECLARED_PASS_NOT_ATTESTED");assert.equal(o.authorityGaps.length,5);
 assert.equal("policyBundleSha256" in o,false);
});
test("policy population, missing manifest and legacy order cannot pass",async()=>{
 for(const [patch,reason] of [[{members:[]},"POLICY_POPULATION_MISMATCH"],[{manifestId:null},"LATEST_CANDIDATE_MANIFEST_MISSING"],[{executionRequested:true},"LEGACY_ORDER_NOT_CANDIDATE"],[{ownerId:"checker"},"INDEPENDENT_ROLE_REFERENCES_MISSING"]]){
  const o=await resolveCandidateContextV2(read({...row,...patch}),"WO");assert.equal(o.integrity,"HOLD");assert.ok(o.blockers.includes(reason));
 }
});
test("validator ambiguity, stale version, failure and mixed environments hold",async()=>{
 for(const [runs,reason] of [[[],"RUN_MISSING"],[[{...row.runs[0],validatorVersion:"2"}],"RUN_VERSION_DIVERGENT"],[[{...row.runs[0],outcome:"FAIL"}],"RUN_NOT_PASS"],[[row.runs[0],{...row.runs[0],id:"run2",environment:"dev"}],"RUN_AMBIGUOUS"]]){
  const o=await resolveCandidateContextV2(read({...row,runs}),"WO");assert.equal(o.integrity,"HOLD");assert.ok(o.blockers.includes("VALIDATOR_"+reason+":v"));
 }
});
test("fails closed for input, read failures, duplicated or excessive populations",async()=>{
 let called=false;const sql={query:async()=>{called=true;throw Error("private");}};
 assert.equal((await resolveCandidateContextV2(sql," ")).blockers[0],"INVALID_ORDER_ID");assert.equal(called,false);
 assert.equal((await resolveCandidateContextV2(sql,"WO")).blockers[0],"SOURCE_READ_OR_VALIDATION_FAILED");
 assert.equal((await resolveCandidateContextV2(read({...row,members:[...row.members,...row.members]}),"WO")).blockers[0],"INVALID_OR_DUPLICATE_SOURCE_RECORDS");
 assert.equal((await resolveCandidateContextV2(read({...row,runs:Array(257).fill(row.runs[0])}),"WO")).blockers[0],"POPULATION_LIMIT_OR_INVALID_SHAPE");
});
test("PGlite migrated database: latest manifest is read, never fallback to older binding",async()=>{
 const {db}=await openMigrated();
 try{
  const sql={query:async(q,p)=>(await db.query(q,p)).rows};
  await db.exec(`insert into "user"(id,name,email,"emailVerified") values
    ('resolver25-owner','Fixture owner','resolver25-owner@example.invalid',false),
    ('resolver25-checker','Fixture reviewer','resolver25-checker@example.invalid',false);
   insert into kernel_order(id,title,owner_id,approver_id) values ('resolver25','fixture','resolver25-owner','resolver25-checker');
   insert into kernel_manifest(order_id) values ('resolver25');
   insert into kernel_manifest_version(order_id,version,payload) values ('resolver25',1,decode('616263','hex'));
   insert into policy_package(id,title,status) values ('resolver25','fixture','rascunho');
   insert into policy_rule(package_id,id,subject_role,action,effect,reason) values ('resolver25','r','test','test','deny','fixture');
   insert into kernel_order_policy(order_id,package_id,rule_id) values ('resolver25','resolver25','r');
   insert into policy_rule_version(package_id,rule_id,version,payload) values ('resolver25','r',1,decode('616263','hex'));
   insert into policy_bundle_version(package_id,version,composition) values ('resolver25',1,convert_to('[["r","1","${H}"]]','UTF8'));
   insert into kernel_manifest_bundle_binding(order_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256)
    select m.order_id,m.version,m.sha256_hex,b.package_id,b.version,b.composition_sha256 from kernel_manifest_version m cross join policy_bundle_version b
    where m.order_id='resolver25' and b.package_id='resolver25';
   insert into kernel_validator(order_id,id,passed) values ('resolver25','v',false);
   insert into kernel_validator_version(order_id,validator_id,version,definition) values ('resolver25','v',1,decode('616263','hex'));`);
  let o=await resolveCandidateContextV2(sql,"resolver25");
  assert.equal(o.manifest.version,"1");assert.equal(o.policyCoverage.required,1);assert.equal(o.policyCoverage.members,1);
  assert.deepEqual(o.blockers,["VALIDATOR_RUN_MISSING:v"]);assert.equal(o.admission,false);
  // Real persisted role boundary, independent of a client-provided role.
  await db.exec("insert into member(user_id,role) values ('resolver25-owner','admin'),('resolver25-checker','subscriber')");
  const admin=await resolveCandidateContextV2(sql,"resolver25","resolver25-owner");
  assert.equal(admin.order.id,"resolver25");assert.equal(admin.admission,false);
  const subscriber=await resolveCandidateContextV2(sql,"resolver25","resolver25-checker");
  assert.deepEqual(subscriber.blockers,["ORDER_NOT_UNIQUELY_LOCATED"]);assert.equal(subscriber.order,undefined);
  await db.exec("update member set role='subscriber' where user_id='resolver25-owner'");
  const revoked=await resolveCandidateContextV2(sql,"resolver25","resolver25-owner");
  assert.deepEqual(revoked.blockers,["ORDER_NOT_UNIQUELY_LOCATED"]);assert.equal(revoked.order,undefined);

  await db.exec("insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) select order_id,2,decode('646566','hex'),1,sha256_hex from kernel_manifest_version where order_id='resolver25' and version=1");
  o=await resolveCandidateContextV2(sql,"resolver25");
  assert.equal(o.manifest.version,"2");assert.ok(o.blockers.includes("MANIFEST_BUNDLE_BINDING_MISSING"));
  assert.equal(o.composition.version,null);assert.equal(o.scopedContextIssued,false);
 }finally{await db.close();}
});

test("admin read scopes the diagnostic SELECT and rejects shared dev identity",async()=>{
 let calls=0;
 const sql={query:async(q,p)=>{calls++;assert.match(q,/exists \(select 1 from public\.member/);assert.deepEqual(p,["WO","verified-user"]);return [];}};
 const denied=await resolveCandidateContextV2(sql,"WO","dev-user");
 assert.equal(denied.blockers[0],"ADMIN_SESSION_REQUIRED");assert.equal(calls,0);
 const absent=await resolveCandidateContextV2(sql,"WO","verified-user");
 assert.equal(absent.blockers[0],"ORDER_NOT_UNIQUELY_LOCATED");assert.equal(calls,1);assert.equal(absent.admission,false);
});

test("declared attestation is not authenticated, negative review holds and partial metadata fails closed",async()=>{
 const run={...row.runs[0],attestationId:"a",attestationOutcome:"CONSISTENT",attestationSha256:H};
 const o=await resolveCandidateContextV2(read({...row,runs:[run]}),"WO");
 assert.equal(o.validators[0].state,"DECLARED_ATTESTATION_NOT_VERIFIED");assert.equal(o.status,"HOLD");assert.equal(o.authority,"NOT_VERIFIED");assert.equal(o.admission,false);
 const no=await resolveCandidateContextV2(read({...row,runs:[{...run,attestationOutcome:"REJECT"}]}),"WO");
 assert.ok(no.blockers.includes("VALIDATOR_ATTESTATION_NOT_CONSISTENT:v"));
 const partial=await resolveCandidateContextV2(read({...row,runs:[{...run,attestationSha256:null}]}),"WO");
 assert.equal(partial.blockers[0],"INVALID_OR_DUPLICATE_SOURCE_RECORDS");
});
