import test from "node:test";
import assert from "node:assert/strict";
import {openMigrated} from "./lib/migrated-pglite.mjs";
import {readRestrictedKernelDiagnostic} from "../src/core/kernel/diagnostic-reader.server.ts";
import {readFile} from "node:fs/promises";
const role="ce_kernel_diagnostic_reader";
const bind=tx=>({query:async(q,p)=>(await tx.query(q,p)).rows});
test("restricted diagnostic refuses incorrect role, shared dev identity, and never falls back",async()=>{
 let calls=0;
 const bad=async fn=>fn({query:async q=>{calls++;return q.startsWith("select")?[{role:"postgres",readOnly:"on"}]:[]}});
 await assert.rejects(readRestrictedKernelDiagnostic(bad,"WO","admin"),/KERNEL_DIAGNOSTIC_ROLE_NOT_VERIFIED/);
 assert.equal(calls,3);
 await assert.rejects(readRestrictedKernelDiagnostic(bad,"WO","dev-user"),/KERNEL_DIAGNOSTIC_AUTH_REQUIRED/);
 assert.equal(calls,3);
 const source=await readFile("src/lib/source.functions.ts","utf8");
 const route=source.slice(source.indexOf("export const readKernelCandidateDiagnostic"),source.indexOf("export const readGovernance"));
 assert.match(route,/dbSource !== "pglite"/);
 assert.match(route,/readRestrictedKernelDiagnostic\(withSqlTransaction, data, context.userId\)/);
 assert.doesNotMatch(route,/sqlClient\(|requireAdmin\(|getSql\(/);
});
test("PGlite: actual role reads diagnostic, rejects subscriber, revocation, raw data and writes; restores transaction role",async()=>{
 const {db}=await openMigrated();
 try{
  await db.exec(`insert into "user"(id,name,email,"emailVerified") values ('diag35-admin','Admin fixture','diag35-admin@example.invalid',false),('diag35-subscriber','Subscriber fixture','diag35-subscriber@example.invalid',false);
   insert into member(user_id,role) values ('diag35-admin','admin'),('diag35-subscriber','subscriber');
   insert into kernel_order(id,title) values ('diag35-order','fixture');
   insert into kernel_manifest(order_id) values ('diag35-order');
   insert into kernel_manifest_version(order_id,version,payload) values ('diag35-order',1,convert_to('fixture','UTF8'));`);
  const root=(await db.query("select current_user::text as role")).rows[0].role;
  const transaction=fn=>db.transaction(tx=>fn(bind(tx)));
  const result=await readRestrictedKernelDiagnostic(transaction,"diag35-order","diag35-admin");
  assert.equal(result.order.id,"diag35-order");assert.equal(result.manifest.version,"1");
  assert.equal(result.authority,"NOT_VERIFIED");assert.equal(result.admission,false);
  const denied=await readRestrictedKernelDiagnostic(transaction,"diag35-order","diag35-subscriber");
  assert.equal(denied.order,undefined);assert.deepEqual(denied.blockers,["ORDER_NOT_UNIQUELY_LOCATED"]);
  await db.exec("update member set role='subscriber' where user_id='diag35-admin'");
  assert.equal((await readRestrictedKernelDiagnostic(transaction,"diag35-order","diag35-admin")).order,undefined);
  for(const query of ["select payload from kernel_manifest_version","select envelope from kernel_validator_run_evidence","select auditor_signature from kernel_validator_attestation_candidate","select public_pem from kernel_trusted_key","select email from \"user\"","update kernel_order set title='unauthorized' where id='diag35-order'","insert into kernel_order(id,title) values ('diag35-bad','bad')","delete from kernel_order where id='diag35-order'"]){
   await assert.rejects(db.transaction(async tx=>{await tx.exec("set local role "+role);await tx.query(query);}),/permission denied/i,query);
  }
  assert.equal((await db.query("select current_user::text as role")).rows[0].role,root);
  assert.equal((await db.query("select title from kernel_order where id='diag35-order'")).rows[0].title,"fixture");
 }finally{await db.close();}
});
