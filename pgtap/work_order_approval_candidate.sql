set search_path to tap, public;
begin;
select plan(13);
insert into "user"(id,name,email,"emailVerified") values
 ('tap32-maker','Maker','tap32-maker@example.invalid',false),('tap32-checker','Checker','tap32-checker@example.invalid',false),('tap32-auditor','Auditor','tap32-auditor@example.invalid',false);
insert into member(user_id,role) values ('tap32-maker','admin'),('tap32-checker','admin'),('tap32-auditor','admin');
insert into work_order(id,project,environment,title,status) values ('tap32-c','test','test','Fixture','bloqueada');
insert into kernel_order(id,title,owner_id,approver_id) values ('tap32-k','Fixture','tap32-maker','tap32-checker');
insert into kernel_manifest(order_id) values ('tap32-k');
insert into kernel_manifest_version(order_id,version,payload) values ('tap32-k',1,convert_to('abc','UTF8'));
insert into policy_package(id,title,status) values ('tap32-pkg','Fixture','rascunho');
insert into policy_rule(package_id,id,subject_role,action,effect,reason) values ('tap32-pkg','r','test','test','deny','fixture');
insert into policy_rule_version(package_id,rule_id,version,payload) values ('tap32-pkg','r',1,convert_to('abc','UTF8'));
insert into policy_bundle_version(package_id,version,composition)
 select package_id,1,convert_to(jsonb_build_array(jsonb_build_array(rule_id,version::text,sha256_hex))::text,'UTF8') from policy_rule_version where package_id='tap32-pkg';
insert into kernel_manifest_bundle_binding(order_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256)
 select m.order_id,m.version,m.sha256_hex,b.package_id,b.version,b.composition_sha256 from kernel_manifest_version m cross join policy_bundle_version b where m.order_id='tap32-k' and b.package_id='tap32-pkg';
insert into work_order_identity_candidate(pmo_id,commander_id,kernel_id,source_commit,source_blob_sha1,source_revision,mapping_evidence,identity_envelope)
 values ('tap32-pmo','tap32-c','tap32-k',repeat('a',40),repeat('b',40),1,convert_to('fixture','UTF8'),
 convert_to(jsonb_build_object('schemaVersion',1,'pmoId','tap32-pmo','commanderId','tap32-c','kernelId','tap32-k','sourcePath','registers/pmo/queue.v1.json','sourceCommit',repeat('a',40),'sourceBlobSha1',repeat('b',40),'sourceRevision','1','mappingSha256',encode(sha256(convert_to('fixture','UTF8')),'hex'),'authority','NOT_VERIFIED')::text,'UTF8'));
insert into work_order_candidate_version(pmo_id,version,identity_sha256,payload)
 select pmo_id,1,identity_sha256,convert_to('{"schema_version":"0.1.0","canonical_id":"tap32-pmo","version":"1","status":"HOLD_HUMAN","kernel_admission":"NOT_SUBMITTED","execution_status":"BLOCKED"}','UTF8') from work_order_identity_candidate where pmo_id='tap32-pmo';
-- Dummy signature bytes are intentionally NOT authenticated; test relational gates only.
create temp table a32 as select 'tap32-a'::text as approval_id,v.pmo_id,v.version as wo_version,v.sha256_hex as wo_sha256,b.order_id as kernel_id,b.manifest_version,b.manifest_sha256,b.package_id,b.bundle_version,b.composition_sha256,
 'tap32-maker'::text as maker_id,'tap32-checker'::text as checker_id,'RECOMMEND'::text as decision,repeat('c',64) as key_fingerprint,
 convert_to(jsonb_build_object('schemaVersion',1,'purpose','wo-approval-candidate','approvalId','tap32-a','pmoId',v.pmo_id,'woVersion',v.version::text,'woSha256',v.sha256_hex,'kernelId',b.order_id,'manifestVersion',b.manifest_version::text,'manifestSha256',b.manifest_sha256,'packageId',b.package_id,'bundleVersion',b.bundle_version::text,'compositionSha256',b.composition_sha256,'makerId','tap32-maker','checkerId','tap32-checker','decision','RECOMMEND','keyFingerprint',repeat('c',64),'authority','NOT_VERIFIED')::text,'UTF8') as envelope,
 decode(repeat('00',64),'hex') as signature
 from work_order_candidate_version v cross join kernel_manifest_bundle_binding b where v.pmo_id='tap32-pmo' and b.order_id='tap32-k';
select throws_ok($q$insert into work_order_approval_candidate(approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,maker_id,checker_id,decision,key_fingerprint,envelope,signature)
 select approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,maker_id,maker_id,decision,key_fingerprint,envelope,signature from a32$q$,'23514','APPROVAL_CONTEXT_MISMATCH','self approval rejected');
select throws_ok($q$insert into work_order_approval_candidate(approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,maker_id,checker_id,decision,key_fingerprint,envelope,signature)
 select approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,repeat('0',64),package_id,bundle_version,composition_sha256,maker_id,checker_id,decision,key_fingerprint,envelope,signature from a32$q$,'23514','APPROVAL_CONTEXT_MISMATCH','manifest substitution rejected');
select throws_ok($q$insert into work_order_approval_candidate(approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,maker_id,checker_id,decision,key_fingerprint,envelope,signature)
 select approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,maker_id,checker_id,'HOLD',key_fingerprint,envelope,signature from a32$q$,'23514','APPROVAL_ENVELOPE_MISMATCH','decision tamper rejected');
select lives_ok($q$insert into work_order_approval_candidate(approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,maker_id,checker_id,decision,key_fingerprint,envelope,signature) select * from a32$q$,'declared candidate approval only');
select throws_ok($q$insert into work_order_approval_candidate(approval_id,pmo_id,wo_version,wo_sha256,kernel_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,maker_id,checker_id,decision,key_fingerprint,envelope,signature) select * from a32$q$,'23505',null,'duplicate decision rejected');
create temp table r32 as select 'tap32-review'::text as review_id,approval_id,envelope_sha256 as approval_sha256,'tap32-auditor'::text as auditor_id,'CONSISTENT'::text as outcome,repeat('d',64) as key_fingerprint,
 convert_to(jsonb_build_object('schemaVersion',1,'purpose','wo-approval-review-candidate','reviewId','tap32-review','approvalId',approval_id,'approvalSha256',envelope_sha256,'auditorId','tap32-auditor','outcome','CONSISTENT','keyFingerprint',repeat('d',64),'authority','NOT_VERIFIED')::text,'UTF8') as envelope,decode(repeat('00',64),'hex') as signature from work_order_approval_candidate where approval_id='tap32-a';
select throws_ok($q$insert into work_order_approval_review(review_id,approval_id,approval_sha256,auditor_id,outcome,key_fingerprint,envelope,signature)
 select review_id,approval_id,approval_sha256,'tap32-checker',outcome,key_fingerprint,envelope,signature from r32$q$,'23514','APPROVAL_REVIEW_INDEPENDENCE_MISMATCH','checker cannot audit own decision');
select throws_ok($q$insert into work_order_approval_review(review_id,approval_id,approval_sha256,auditor_id,outcome,key_fingerprint,envelope,signature)
 select review_id,approval_id,approval_sha256,auditor_id,outcome,repeat('c',64),envelope,signature from r32$q$,'23514','APPROVAL_REVIEW_INDEPENDENCE_MISMATCH','same key fingerprint rejected');
select lives_ok($q$insert into work_order_approval_review(review_id,approval_id,approval_sha256,auditor_id,outcome,key_fingerprint,envelope,signature) select * from r32$q$,'independent declared review');
select throws_ok($q$delete from work_order_approval_candidate where approval_id='tap32-a'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','decision immutable');
select throws_ok($q$update work_order_approval_review set outcome='HOLD' where review_id='tap32-review'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','review immutable');
select is((select status from kernel_order where id='tap32-k'),'aberta'::text,'no kernel admission');
select is((select count(*) from schema_column where entity in ('work_order_approval_candidate','work_order_approval_review')),28::bigint,'28 dictionary fields');
select ok(not has_table_privilege('ce_kernel_verifier','work_order_approval_candidate','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') and not has_table_privilege('ce_kernel_verifier','work_order_approval_review','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),'no verifier grant');
select * from finish();
rollback;
