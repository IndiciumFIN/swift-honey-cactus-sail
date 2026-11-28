set search_path to tap, public;
begin;
select plan(16);
insert into work_order(id,project,environment,title,status) values ('tap31-c','test','test','Fixture','bloqueada'),('tap31-c2','test','test','Fixture 2','bloqueada');
insert into kernel_order(id,title) values ('tap31-k','Fixture'),('tap31-k2','Fixture 2');
-- Explicit synthetic fixture, never a real PMO association.
create temporary table wo31_fixture as select 'tap31-pmo'::text as pmo_id,
 'tap31-c'::text as commander_id,'tap31-k'::text as kernel_id,
 repeat('a',40) as source_commit,repeat('b',40) as source_blob_sha1,1::bigint as source_revision,
 convert_to('fixture only','UTF8') as mapping_evidence,
 convert_to(jsonb_build_object('schemaVersion',1,'pmoId','tap31-pmo','commanderId','tap31-c','kernelId','tap31-k',
 'sourcePath','registers/pmo/queue.v1.json','sourceCommit',repeat('a',40),'sourceBlobSha1',repeat('b',40),
 'sourceRevision','1','mappingSha256',encode(sha256(convert_to('fixture only','UTF8')),'hex'),'authority','NOT_VERIFIED')::text,'UTF8') as identity_envelope;
select lives_ok($q$insert into work_order_identity_candidate(pmo_id,commander_id,kernel_id,source_commit,source_blob_sha1,source_revision,mapping_evidence,identity_envelope)
 select * from wo31_fixture$q$,'explicit candidate mapping');
select is((select identity_sha256 from work_order_identity_candidate where pmo_id='tap31-pmo'),(select encode(sha256(identity_envelope),'hex') from wo31_fixture),'exact mapping digest');
select throws_ok($q$insert into work_order_identity_candidate(pmo_id,commander_id,kernel_id,source_commit,source_blob_sha1,source_revision,mapping_evidence,identity_envelope)
 select pmo_id,commander_id,kernel_id,source_commit,source_blob_sha1,source_revision,convert_to('tampered','UTF8'),identity_envelope from wo31_fixture$q$,'23514','WO_IDENTITY_ENVELOPE_MISMATCH','mapping evidence tamper');
select throws_ok($q$insert into work_order_identity_candidate(pmo_id,commander_id,kernel_id,source_commit,source_blob_sha1,source_revision,mapping_evidence,identity_envelope)
 select 'tap31-pmo2',commander_id,kernel_id,source_commit,source_blob_sha1,source_revision,mapping_evidence,
 convert_to((convert_from(identity_envelope,'UTF8')::jsonb||'{"pmoId":"tap31-pmo2"}'::jsonb)::text,'UTF8') from wo31_fixture$q$,'23505',null,'no duplicate underlying mapping');
create temporary table wo31_payload as select jsonb_build_object('schema_version','0.1.0','canonical_id','tap31-pmo','version','1','status','HOLD_HUMAN','kernel_admission','NOT_SUBMITTED','execution_status','BLOCKED','updated_at','2026-11-28','provenance_refs',jsonb_build_array('fixture'),'find_id','fixture-find','policy_ref','fixture-policy','validator_ref','fixture-validator','task_ref','fixture-task','scope',jsonb_build_array('test')) as p;
select lives_ok($q$insert into work_order_candidate_version(pmo_id,version,identity_sha256,payload)
 select i.pmo_id,1,i.identity_sha256,convert_to(p.p::text,'UTF8') from work_order_identity_candidate i cross join wo31_payload p where i.pmo_id='tap31-pmo'$q$,'candidate contract version');
select throws_ok($q$insert into work_order_candidate_version(pmo_id,version,identity_sha256,payload)
 select i.pmo_id,2,i.identity_sha256,convert_to((p.p||'{"version":"2","kernel_admission":"ADMITTED"}')::text,'UTF8') from work_order_identity_candidate i cross join wo31_payload p where i.pmo_id='tap31-pmo'$q$,'23514','WO_CANDIDATE_CONTRACT_MISMATCH','admission denied');
select throws_ok($q$insert into work_order_candidate_version(pmo_id,version,identity_sha256,payload)
 select 'tap31-pmo',1,repeat('0',64),convert_to(p::text,'UTF8') from wo31_payload$q$,'23505',null,'version cannot be replaced');
select throws_ok($q$insert into work_order_candidate_version(pmo_id,version,identity_sha256,payload,previous_version,previous_sha256)
 select i.pmo_id,2,repeat('0',64),convert_to((p.p||'{"version":"2"}')::text,'UTF8'),1,v.sha256_hex from work_order_identity_candidate i cross join wo31_payload p join work_order_candidate_version v on v.pmo_id='tap31-pmo' and v.version=1 where i.pmo_id='tap31-pmo'$q$,'23503',null,'wrong identity digest');
select lives_ok($q$insert into work_order_candidate_version(pmo_id,version,identity_sha256,payload,previous_version,previous_sha256)
 select v.pmo_id,2,v.identity_sha256,convert_to((p.p||'{"version":"2"}')::text,'UTF8'),1,v.sha256_hex from work_order_candidate_version v cross join wo31_payload p where v.pmo_id='tap31-pmo' and v.version=1$q$,'append successor');
select throws_ok($q$insert into work_order_candidate_version(pmo_id,version,identity_sha256,payload,previous_version,previous_sha256)
 select v.pmo_id,3,v.identity_sha256,convert_to((p.p||'{"version":"3"}')::text,'UTF8'),2,repeat('0',64) from work_order_candidate_version v cross join wo31_payload p where v.pmo_id='tap31-pmo' and v.version=2$q$,'23503',null,'wrong predecessor digest');
select throws_ok($q$update work_order_identity_candidate set source_revision=2 where pmo_id='tap31-pmo'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','identity append-only');
select throws_ok($q$delete from work_order_candidate_version where pmo_id='tap31-pmo'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','version append-only');
select throws_ok($q$truncate work_order_identity_candidate,work_order_candidate_version,work_order_approval_candidate,work_order_approval_review$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','truncate refused');
select is((select count(*) from schema_column where entity in ('work_order_identity_candidate','work_order_candidate_version')),19::bigint,'19 dictionary fields');
select is((select count(*) from pg_class where oid in ('work_order_identity_candidate'::regclass,'work_order_candidate_version'::regclass) and relrowsecurity),2::bigint,'RLS on both');
select ok(not has_table_privilege('ce_kernel_verifier','work_order_identity_candidate','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') and not has_table_privilege('ce_kernel_verifier','work_order_candidate_version','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),'no verifier grant');
select * from finish();
rollback;
