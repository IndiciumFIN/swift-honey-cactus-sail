import test from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {openMigrated} from "./lib/migrated-pglite.mjs";
const candidate="migrations/candidates/20261128_kernel_manifest_bigint_rehearsal.sql";
const H="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
const queryRows=async(db,sql,params=[]) => (await db.query(sql,params)).rows;

test("SQL rehearsal stays outside root and remote migration plan",async()=>{
 const names=await readdir("migrations");
 assert.ok(names.includes("candidates"));
 assert.ok(!names.includes(candidate.split("/").at(-1)));
 const {assertRemoteMigrationPlanSafe}=await import("./migration-plan.mjs");
 assert.throws(()=>assertRemoteMigrationPlanSafe(["0138_amarracao_candidate_30.sql"],[]),/REMOTE_MIGRATION_HOLD/);
 const sql=await readFile(candidate,"utf8");
 assert.match(sql,/lock table public\.kernel_manifest_version/i);
 assert.doesNotMatch(sql.replace(/^\s*--.*$/gm,""),/\b(?:drop\s+constraint|disable\s+trigger|truncate\s+table|grant\s+)\b/i);
});

test("isolated SQL rehearsal preserves manifest lineage, bindings, hashes and append-only controls",async()=>{
 const {db}=await openMigrated();
 try{
  await db.exec(`insert into kernel_order(id,title) values ('rehearsal30','candidate fixture');
   insert into kernel_manifest(order_id) values ('rehearsal30');
   insert into kernel_manifest_version(order_id,version,payload) values ('rehearsal30',1,decode('616263','hex'));
   insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256)
    select order_id,2,decode('646566','hex'),1,sha256_hex from kernel_manifest_version where order_id='rehearsal30' and version=1;
   insert into policy_package(id,title,status) values ('rehearsal30','candidate fixture','rascunho');
   insert into policy_rule(package_id,id,subject_role,action,effect,reason) values ('rehearsal30','r','test','test','deny','fixture');
   insert into policy_rule_version(package_id,rule_id,version,payload) values ('rehearsal30','r',1,decode('616263','hex'));
   insert into policy_bundle_version(package_id,version,composition) values ('rehearsal30',1,convert_to('[["r","1","${H}"]]','UTF8'));
   insert into kernel_manifest_bundle_binding(order_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256)
    select m.order_id,m.version,m.sha256_hex,b.package_id,b.version,b.composition_sha256 from kernel_manifest_version m cross join policy_bundle_version b
    where m.order_id='rehearsal30' and m.version=2 and b.package_id='rehearsal30';`);
  const snapshot="select order_id,manifest_id,version::text,encode(payload,'hex') as payload,sha256_hex,previous_version::text,previous_sha256,recorded_at::text from kernel_manifest_version order by order_id,version::bigint";
  const binding="select order_id,manifest_version::text,manifest_sha256,package_id,bundle_version::text,composition_sha256,recorded_at::text from kernel_manifest_bundle_binding order by order_id,manifest_version::bigint";
  const constraints="select conrelid::regclass::text as entity,conname,contype::text,convalidated,pg_get_constraintdef(oid) as definition from pg_constraint where conrelid in ('kernel_manifest_version'::regclass,'kernel_manifest_bundle_binding'::regclass,'kernel_validator_run_evidence'::regclass) order by 1,2";
  const before=await queryRows(db,snapshot), beforeBinding=await queryRows(db,binding), beforeConstraints=await queryRows(db,constraints);
  const draft=await readFile(candidate,"utf8");
  await db.transaction(async tx=>{await tx.exec(draft);});
  assert.deepEqual(await queryRows(db,snapshot),before);
  assert.deepEqual(await queryRows(db,binding),beforeBinding);
  assert.deepEqual(await queryRows(db,constraints),beforeConstraints);
  assert.deepEqual(await queryRows(db,"select column_name,data_type from information_schema.columns where table_schema='public' and table_name='kernel_manifest_version' and column_name in ('version','previous_version') order by column_name"),[{column_name:"previous_version",data_type:"bigint"},{column_name:"version",data_type:"bigint"}]);
  assert.deepEqual(await queryRows(db,"select name,data_type from schema_column where entity='kernel_manifest_version' and name in ('version','previous_version') order by name"),[{name:"previous_version",data_type:"bigint"},{name:"version",data_type:"bigint"}]);
  assert.equal((await queryRows(db,"select count(*)::int as n from pg_class where oid='kernel_manifest_version'::regclass and relrowsecurity"))[0].n,1);
  assert.equal((await queryRows(db,"select count(*)::int as n from pg_trigger where tgrelid='kernel_manifest_version'::regclass and not tgisinternal and tgenabled='O' and tgname in ('kernel_manifest_version_no_mutation','kernel_manifest_version_no_truncate')"))[0].n,2);
  await assert.rejects(db.exec("update kernel_manifest_version set payload=decode('00','hex') where order_id='rehearsal30'"),/KERNEL_CHALLENGE_APPEND_ONLY/);
  await assert.rejects(db.exec("insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) values ('rehearsal30',3,decode('61','hex'),2,repeat('0',64))"),/foreign key/);
  await db.exec("insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) select order_id,3,decode('6162','hex'),2,sha256_hex from kernel_manifest_version where order_id='rehearsal30' and version=2");
  assert.equal((await queryRows(db,"select max(version)::text as v from kernel_manifest_version where order_id='rehearsal30'"))[0].v,"3");
  await assert.rejects(db.transaction(async tx=>{await tx.exec(draft);}),/MANIFEST_WIDEN_INPUT_SCHEMA_MISMATCH/);
  assert.equal((await queryRows(db,"select max(version)::text as v from kernel_manifest_version where order_id='rehearsal30'"))[0].v,"3");
 }finally{await db.close();}
});

test("historical acervo remediation already validates current shape without rewriting history",async()=>{
 const {db}=await openMigrated();
 try{
  const rows=await queryRows(db,"select convalidated from pg_constraint where conrelid='public.screen_dest'::regclass and conname='screen_dest_shape_check' and contype='c'");
  assert.deepEqual(rows,[{convalidated:true}]);
  await assert.rejects(db.exec("insert into screen_dest (id,kind,place_id,tool_slug,hash,page_to,model_id) values ('candidate30-bad','page',null,null,'invalid-test-hash','/carreira','')"),/screen_dest_shape_check/);
 }finally{await db.close();}
});
