set search_path to tap, public;
begin;
select plan(22);
insert into kernel_order(id,title) values ('tap-order-24','Candidate test');
insert into kernel_validator(order_id,id,passed) values ('tap-order-24','v',false);
insert into kernel_manifest(order_id) values ('tap-order-24');
insert into kernel_manifest_version(order_id,version,payload) values ('tap-order-24',1,decode('616263','hex'));
insert into policy_package(id,title,status) values ('tap-package-24','Candidate test','rascunho');
insert into policy_rule(package_id,id,subject_role,action,effect,reason) values ('tap-package-24','r','test','test','deny','fixture');
insert into policy_rule_version(package_id,rule_id,version,payload) values ('tap-package-24','r',1,decode('616263','hex'));
insert into policy_bundle_version(package_id,version,composition) values ('tap-package-24',1,convert_to('[["r","1","ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"]]','UTF8'));
insert into kernel_manifest_bundle_binding(order_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256)
select m.order_id,m.version,m.sha256_hex,b.package_id,b.version,b.composition_sha256 from kernel_manifest_version m cross join policy_bundle_version b
where m.order_id='tap-order-24' and b.package_id='tap-package-24';
create temporary view tap_validator_fixture_24 as
select r.*,convert_to(jsonb_build_object(
 'schemaVersion',1,'runId',run_id,'orderId',order_id,'validatorId',validator_id,'validatorVersion',validator_version::text,
 'validatorSha256',validator_sha256,'manifestVersion',manifest_version::text,'manifestSha256',manifest_sha256,
 'packageId',package_id,'bundleVersion',bundle_version::text,'compositionSha256',composition_sha256,
 'environment',environment,'executorRef',executor_ref,'startedAt','2026-01-01T00:00:00.000000Z',
 'finishedAt','2026-01-01T00:00:01.000000Z','outcome',outcome,'parametersSha256',encode(sha256(parameters),'hex'),
 'resultSha256',encode(sha256(result_payload),'hex'))::text,'UTF8') as envelope
from (select 'tap-run-24'::text as run_id,b.order_id,'v'::text as validator_id,1::bigint as validator_version,
 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'::text as validator_sha256,b.manifest_version,b.manifest_sha256,b.package_id,b.bundle_version,b.composition_sha256,
 'test'::text as environment,'fixture-not-authenticated'::text as executor_ref,
 timestamptz '2026-01-01 00:00:00+00' as started_at,timestamptz '2026-01-01 00:00:01+00' as finished_at,
 'PASS'::text as outcome,decode('616263','hex') as parameters,decode('646566','hex') as result_payload
 from kernel_manifest_bundle_binding b where b.order_id='tap-order-24') r;

select lives_ok($q$insert into kernel_validator_version(order_id,validator_id,version,definition) values ('tap-order-24','v',1,decode('616263','hex'))$q$,'version of existing validator');
select is((select sha256_hex from kernel_validator_version where order_id='tap-order-24' and validator_id='v' and version=1),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'::text,'definition hash');
select lives_ok($q$insert into kernel_validator_version(order_id,validator_id,version,definition,previous_version,previous_sha256) values ('tap-order-24','v',2,decode('646566','hex'),1,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')$q$,'validator successor');
select throws_ok($q$insert into kernel_validator_version(order_id,validator_id,version,definition,previous_version,previous_sha256) values ('tap-order-24','v',3,decode('61','hex'),2,repeat('0',64))$q$,'23503',null,'wrong validator predecessor');
select throws_ok($q$insert into kernel_validator_version(order_id,validator_id,version,definition) values ('tap-order-24','missing',1,decode('61','hex'))$q$,'23503',null,'legacy validator required');
select lives_ok($q$insert into kernel_validator_run_evidence(run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope) select run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope from tap_validator_fixture_24$q$,'candidate run with exact context and envelope');
select is((select evidence_sha256 from kernel_validator_run_evidence where run_id='tap-run-24'),(select encode(sha256(envelope),'hex') from tap_validator_fixture_24),'exact envelope hash');
select is((select parameters_sha256 from kernel_validator_run_evidence where run_id='tap-run-24'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'::text,'parameters hash');
select throws_ok($q$insert into kernel_validator_run_evidence(run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope) select 'tampered-result',order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,decode('00','hex'),envelope from tap_validator_fixture_24$q$,'23514','VALIDATOR_EVIDENCE_ENVELOPE_MISMATCH','tampered envelope or result denied');
select throws_ok($q$insert into kernel_validator_run_evidence(run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope) select 'tampered-context',order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,repeat('0',64),environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope from tap_validator_fixture_24$q$,'23514','VALIDATOR_CONTEXT_BINDING_MISMATCH','wrong composition denied');
select throws_ok($q$insert into kernel_validator_run_evidence(run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope) select 'other-order','absent',validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope from tap_validator_fixture_24$q$,'23514','VALIDATOR_CONTEXT_BINDING_MISMATCH','missing order binding denied');
select throws_ok($q$insert into kernel_validator_run_evidence(run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope) select 'tampered-outcome',order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,'FAIL',parameters,result_payload,envelope from tap_validator_fixture_24$q$,'23514','VALIDATOR_EVIDENCE_ENVELOPE_MISMATCH','outcome bound by envelope');
select throws_ok($q$insert into kernel_validator_run_evidence(run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope) select run_id,order_id,validator_id,validator_version,validator_sha256,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,environment,executor_ref,started_at,finished_at,outcome,parameters,result_payload,envelope from tap_validator_fixture_24$q$,'23505',null,'run id cannot be reused');
select throws_ok($q$update kernel_validator_version set order_id=order_id where order_id='tap-order-24'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','kernel_validator_version update blocked');
select throws_ok($q$delete from kernel_validator_version where order_id='tap-order-24'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','kernel_validator_version delete blocked');
select throws_ok($q$update kernel_validator_run_evidence set order_id=order_id where order_id='tap-order-24'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','kernel_validator_run_evidence update blocked');
select throws_ok($q$delete from kernel_validator_run_evidence where order_id='tap-order-24'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','kernel_validator_run_evidence delete blocked');
select throws_ok($q$truncate kernel_validator_run_evidence, kernel_validator_attestation_candidate$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','run truncate blocked');
select ok(not has_table_privilege('ce_kernel_verifier','kernel_validator_run_evidence','INSERT'),'no verifier write grant');
select is((select passed from kernel_validator where order_id='tap-order-24' and id='v'),false,'legacy validator boolean unchanged');
select is((select status from kernel_manifest where order_id='tap-order-24'),'rascunho'::text,'run cannot approve manifest');
select is((select count(*) from kernel_validator_run_evidence where order_id='tap-order-24'),1::bigint,'failed evidence inserts atomic');
select * from finish();
rollback;
