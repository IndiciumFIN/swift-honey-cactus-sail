set search_path to tap, public;
begin;
select plan(12);
insert into kernel_order(id,title) values ('tap-order-34','Candidate test');
insert into kernel_validator(order_id,id,passed) values ('tap-order-34','v',false);
insert into kernel_manifest(order_id) values ('tap-order-34');
insert into kernel_manifest_version(order_id,version,payload) values ('tap-order-34',1,decode('616263','hex'));
insert into policy_package(id,title,status) values ('tap-package-34','Candidate test','rascunho');
insert into policy_rule(package_id,id,subject_role,action,effect,reason) values ('tap-package-34','r','test','test','deny','fixture');
insert into policy_rule_version(package_id,rule_id,version,payload) values ('tap-package-34','r',1,decode('616263','hex'));
insert into policy_bundle_version(package_id,version,composition) values ('tap-package-34',1,convert_to('[["r","1","ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"]]','UTF8'));
insert into kernel_manifest_bundle_binding(order_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256)
select m.order_id,m.version,m.sha256_hex,b.package_id,b.version,b.composition_sha256 from kernel_manifest_version m cross join policy_bundle_version b
where m.order_id='tap-order-34' and b.package_id='tap-package-34';
create temporary view tap_validator_fixture_34 as
select r.*,convert_to(jsonb_build_object(
 'schemaVersion',1,'runId',run_id,'orderId',order_id,'validatorId',validator_id,'validatorVersion',validator_version::text,
 'validatorSha256',validator_sha256,'manifestVersion',manifest_version::text,'manifestSha256',manifest_sha256,
 'packageId',package_id,'bundleVersion',bundle_version::text,'compositionSha256',composition_sha256,
 'environment',environment,'executorRef',executor_ref,'startedAt','2026-01-01T00:00:00.000000Z',
 'finishedAt','2026-01-01T00:00:01.000000Z','outcome',outcome,'parametersSha256',encode(sha256(parameters),'hex'),
 'resultSha256',encode(sha256(result_payload),'hex'))::text,'UTF8') as envelope
from (select 'tap-run-34'::text as run_id,b.order_id,'v'::text as validator_id,1::bigint as validator_version,
 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'::text as validator_sha256,b.manifest_version,b.manifest_sha256,b.package_id,b.bundle_version,b.composition_sha256,
 'test'::text as environment,'tap34-executor'::text as executor_ref,
 timestamptz '2026-01-01 00:00:00+00' as started_at,timestamptz '2026-01-01 00:00:01+00' as finished_at,
 'PASS'::text as outcome,decode('616263','hex') as parameters,decode('646566','hex') as result_payload
 from kernel_manifest_bundle_binding b where b.order_id='tap-order-34') r;


insert into "user"(id,name,email,"emailVerified") values ('tap34-auditor','Audit fixture','tap34-auditor@example.invalid',false),('tap34-executor','Executor fixture','tap34-executor@example.invalid',false);
insert into member(user_id,role) values ('tap34-auditor','admin'),('tap34-executor','admin');
insert into kernel_validator_version(order_id,validator_id,version,definition) values ('tap-order-34','v',1,convert_to('abc','UTF8'));
insert into kernel_validator_run_evidence(run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope) select run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope from tap_validator_fixture_34;
create temp table a34 as select 'tap34-a'::text as attestation_id,run_id,evidence_sha256,executor_ref,repeat('a',64) as executor_build_sha256,repeat('b',64) as executor_key_sha256,decode(repeat('00',64),'hex') as executor_signature,
 'tap34-auditor'::text as auditor_id,repeat('c',64) as auditor_key_sha256,'CONSISTENT'::text as outcome,
 convert_to(jsonb_build_object('schemaVersion',1,'purpose','validator-attestation-candidate','attestationId','tap34-a','runId',run_id,'evidenceSha256',evidence_sha256,'executorRef',executor_ref,'executorBuildSha256',repeat('a',64),'executorKeySha256',repeat('b',64),'executorSignatureSha256',encode(sha256(decode(repeat('00',64),'hex')),'hex'),'auditorId','tap34-auditor','auditorKeySha256',repeat('c',64),'outcome','CONSISTENT','authority','NOT_VERIFIED')::text,'UTF8') as review_envelope,
 decode(repeat('11',64),'hex') as auditor_signature from kernel_validator_run_evidence where run_id='tap-run-34';
select throws_ok($q$insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select attestation_id,run_id,repeat('0',64),executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature from a34$q$,'23514','ATTESTATION_CONTEXT_OR_INDEPENDENCE_MISMATCH','wrong run digest');
select throws_ok($q$insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,executor_ref,auditor_key_sha256,outcome,review_envelope,auditor_signature from a34$q$,'23514','ATTESTATION_CONTEXT_OR_INDEPENDENCE_MISMATCH','executor cannot review itself');
select throws_ok($q$insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,decode(repeat('22',64),'hex'),auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature from a34$q$,'23514','ATTESTATION_ENVELOPE_MISMATCH','executor signature bytes bound to review');
select throws_ok($q$insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,convert_to('{"outcome":"REJECT",'||substring(convert_from(review_envelope,'UTF8') from 2),'UTF8'),auditor_signature from a34$q$,'23514','ATTESTATION_DUPLICATE_KEY','ambiguous review JSON rejected');
select lives_ok($q$insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select * from a34$q$,'candidate independent attestation, not authenticated');
select throws_ok($q$insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select * from a34$q$,'23505',null,'duplicate attestation rejected');
select is((select review_sha256 from kernel_validator_attestation_candidate where attestation_id='tap34-a'),(select encode(sha256(review_envelope),'hex') from a34),'review bytes digest');
select throws_ok($q$update kernel_validator_attestation_candidate set outcome='HOLD' where attestation_id='tap34-a'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','update blocked');
select throws_ok($q$truncate kernel_validator_attestation_candidate$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','truncate blocked');
select is((select count(*) from schema_column where entity='kernel_validator_attestation_candidate'),15::bigint,'15 dictionary fields');
select ok(not has_table_privilege('ce_kernel_verifier','kernel_validator_attestation_candidate','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),'no verifier grants');
select is((select status from kernel_manifest where order_id='tap-order-34'),'rascunho'::text,'no approval or admission');
select * from finish();
rollback;
