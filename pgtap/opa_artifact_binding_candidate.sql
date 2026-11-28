set search_path to tap, public;
begin;
select plan(11);
insert into policy_package(id,title,status) values ('tap33-pkg','Fixture','rascunho');
insert into policy_rule(package_id,id,subject_role,action,effect,reason) values ('tap33-pkg','r','test','test','deny','fixture');
insert into policy_rule_version(package_id,rule_id,version,payload) values ('tap33-pkg','r',1,convert_to('abc','UTF8'));
insert into policy_bundle_version(package_id,version,composition)
 select package_id,1,convert_to(jsonb_build_array(jsonb_build_array(rule_id,version::text,sha256_hex))::text,'UTF8') from policy_rule_version where package_id='tap33-pkg';
create temp table opa33 as select 'tap33-ref'::text as artifact_ref,package_id,version as bundle_version,composition_sha256,
 'tap33-opa'::text as opa_bundle_id,'v1'::text as opa_bundle_version,repeat('a',64) as context_bundle_sha256,repeat('b',64) as archive_sha256,repeat('c',64) as signing_key_sha256,'fixture'::text as runtime_version,'test'::text as environment,convert_to('declared fixture only','UTF8') as verification_evidence,
 convert_to(jsonb_build_object('schemaVersion',1,'purpose','opa-artifact-binding-candidate','artifactRef','tap33-ref','packageId',package_id,'bundleVersion',version::text,'compositionSha256',composition_sha256,'opaBundleId','tap33-opa','opaBundleVersion','v1','contextBundleSha256',repeat('a',64),'archiveSha256',repeat('b',64),'signingKeySha256',repeat('c',64),'runtimeVersion','fixture','environment','test','evidenceSha256',encode(sha256(convert_to('declared fixture only','UTF8')),'hex'),'authority','NOT_VERIFIED')::text,'UTF8') as binding_envelope from policy_bundle_version where package_id='tap33-pkg';
select lives_ok($q$insert into opa_artifact_binding_candidate(artifact_ref,package_id,bundle_version,composition_sha256,opa_bundle_id,opa_bundle_version,context_bundle_sha256,archive_sha256,signing_key_sha256,runtime_version,environment,verification_evidence,binding_envelope) select * from opa33$q$,'candidate external binding');
select is((select binding_sha256 from opa_artifact_binding_candidate where artifact_ref='tap33-ref'),(select encode(sha256(binding_envelope),'hex') from opa33),'exact envelope bytes');
select throws_ok($q$insert into opa_artifact_binding_candidate(artifact_ref,package_id,bundle_version,composition_sha256,opa_bundle_id,opa_bundle_version,context_bundle_sha256,archive_sha256,signing_key_sha256,runtime_version,environment,verification_evidence,binding_envelope)
 select artifact_ref,package_id,bundle_version,composition_sha256,opa_bundle_id,opa_bundle_version,context_bundle_sha256,repeat('d',64),signing_key_sha256,runtime_version,environment,verification_evidence,binding_envelope from opa33$q$,'23514','OPA_ARTIFACT_ENVELOPE_MISMATCH','archive substitution');
select throws_ok($q$insert into opa_artifact_binding_candidate(artifact_ref,package_id,bundle_version,composition_sha256,opa_bundle_id,opa_bundle_version,context_bundle_sha256,archive_sha256,signing_key_sha256,runtime_version,environment,verification_evidence,binding_envelope)
 select 'tap33-ref2',package_id,bundle_version,composition_sha256,opa_bundle_id,opa_bundle_version,context_bundle_sha256,archive_sha256,signing_key_sha256,runtime_version,environment,verification_evidence,convert_to((convert_from(binding_envelope,'UTF8')::jsonb||'{"artifactRef":"tap33-ref2"}')::text,'UTF8') from opa33$q$,'23505',null,'duplicate bundle identity rejected');
select throws_ok($q$insert into opa_artifact_binding_candidate(artifact_ref,package_id,bundle_version,composition_sha256,opa_bundle_id,opa_bundle_version,context_bundle_sha256,archive_sha256,signing_key_sha256,runtime_version,environment,verification_evidence,binding_envelope)
 select 'tap33-other',package_id,bundle_version,composition_sha256,'tap33-other',opa_bundle_version,context_bundle_sha256,context_bundle_sha256,signing_key_sha256,runtime_version,environment,verification_evidence,convert_to((convert_from(binding_envelope,'UTF8')::jsonb||jsonb_build_object('artifactRef','tap33-other','opaBundleId','tap33-other','archiveSha256',context_bundle_sha256))::text,'UTF8') from opa33$q$,'23514',null,'digest domains not interchangeable');
select throws_ok($q$update opa_artifact_binding_candidate set runtime_version='other' where artifact_ref='tap33-ref'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','update blocked');
select throws_ok($q$delete from opa_artifact_binding_candidate where artifact_ref='tap33-ref'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','delete blocked');
select throws_ok($q$truncate opa_artifact_binding_candidate$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','truncate blocked');
select is((select count(*) from schema_column where entity='opa_artifact_binding_candidate'),16::bigint,'16 dictionary fields');
select ok((select relrowsecurity from pg_class where oid='opa_artifact_binding_candidate'::regclass),'RLS');
select ok(not has_table_privilege('ce_kernel_verifier','opa_artifact_binding_candidate','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),'no verifier grant');
select * from finish();
rollback;
