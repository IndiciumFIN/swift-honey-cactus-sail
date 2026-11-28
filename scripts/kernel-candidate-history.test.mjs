import test from "node:test";
import assert from "node:assert/strict";
import {openMigrated} from "./lib/migrated-pglite.mjs";
import {readRestrictedKernelHistory,validateHistoryInput} from "../src/core/kernel/candidate-history.server.ts";
import {readFile} from "node:fs/promises";
test("history cursor and authorization boundary fail closed",async()=>{
 for(const beforeVersion of ["0","01","1e3","9223372036854775808","1;drop",1,undefined])assert.throws(()=>validateHistoryInput({orderId:"WO",beforeVersion}),/INPUT_INVALID/);
 assert.throws(()=>validateHistoryInput({orderId:"WO",beforeVersion:null,extra:true}),/INPUT_INVALID/);
 assert.deepEqual(validateHistoryInput({orderId:"WO",beforeVersion:"9223372036854775807"}),{orderId:"WO",beforeVersion:"9223372036854775807"});
 await assert.rejects(readRestrictedKernelHistory(async()=>{throw Error("must not query")} ,{orderId:"WO",beforeVersion:null},"dev-user"),/AUTH_REQUIRED/);
 const src=await readFile("src/lib/source.functions.ts","utf8");
 const route=src.slice(src.indexOf("export const readKernelCandidateHistory"),src.indexOf("export const readGovernance"));
 assert.match(route,/dbSource !== "pglite"/);assert.doesNotMatch(route,/sqlClient\(|getSql\(/);
});
test("migrated database: historical pages are bounded and authorized, no raw data, revocation denies",async()=>{
 const {db}=await openMigrated();
 try{
  await db.exec(`insert into "user"(id,name,email,"emailVerified") values ('hist37-admin','Fixture','hist37-admin@example.invalid',false),('hist37-sub','Fixture','hist37-sub@example.invalid',false);
  insert into member(user_id,role) values ('hist37-admin','admin'),('hist37-sub','subscriber');
  insert into kernel_order(id,title) values ('hist37-order','fixture'),('hist37-other','fixture');
  insert into kernel_manifest(order_id) values ('hist37-order'),('hist37-other');
  insert into kernel_manifest_version(order_id,version,payload) values ('hist37-order',1,convert_to('private fixture payload','UTF8')),('hist37-other',1,convert_to('other','UTF8'));`);
  for(let v=2;v<=27;v++)await db.query("insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) select order_id,$1,convert_to('private fixture payload','UTF8'),version,sha256_hex from kernel_manifest_version where order_id='hist37-order' and version=$2",[v,v-1]);
  const tx=fn=>db.transaction(t=>fn({query:async(q,p)=>(await t.query(q,p)).rows}));
  const req={orderId:"hist37-order",beforeVersion:null};
  const first=await readRestrictedKernelHistory(tx,req,"hist37-admin");
  assert.equal(first.entries.length,25);assert.equal(first.entries[0].version,"27");assert.equal(first.nextBeforeVersion,"3");
  assert.equal(first.authority,"NOT_VERIFIED");assert.equal(first.admission,false);assert.equal(first.execution,false);assert.equal(first.publication,false);
  assert.doesNotMatch(JSON.stringify(first),/private fixture payload|hist37-other|ownerId|executorSignature|payload|version_number/);
  const next=await readRestrictedKernelHistory(tx,{...req,beforeVersion:first.nextBeforeVersion},"hist37-admin");
  assert.deepEqual(next.entries.map(x=>x.version),["2","1"]);assert.equal(next.nextBeforeVersion,null);
  assert.equal(await readRestrictedKernelHistory(tx,req,"hist37-sub"),null);
  await db.exec("update member set role='subscriber' where user_id='hist37-admin'");
  assert.equal(await readRestrictedKernelHistory(tx,req,"hist37-admin"),null);
 }finally{await db.close();}
});
