\set ON_ERROR_STOP on
\timing on
-- CI-only PostgreSQL 16 disposable database. No production connection.
begin;
insert into kernel_order(id,title) values ('rehearsal30','candidate fixture');
   insert into kernel_manifest(order_id) values ('rehearsal30');
   insert into kernel_manifest_version(order_id,version,payload) values ('rehearsal30',1,decode('616263','hex'));
   insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256)
    select order_id,2,decode('646566','hex'),1,sha256_hex from kernel_manifest_version where order_id='rehearsal30' and version=1;
   insert into policy_package(id,title,status) values ('rehearsal30','candidate fixture','rascunho');
   insert into policy_rule(package_id,id,subject_role,action,effect,reason) values ('rehearsal30','r','test','test','deny','fixture');
   insert into policy_rule_version(package_id,rule_id,version,payload) values ('rehearsal30','r',1,decode('616263','hex'));
   insert into policy_bundle_version(package_id,version,composition) values ('rehearsal30',1,convert_to('[["r","1","ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"]]','UTF8'));
   insert into kernel_manifest_bundle_binding(order_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256)
    select m.order_id,m.version,m.sha256_hex,b.package_id,b.version,b.composition_sha256 from kernel_manifest_version m cross join policy_bundle_version b
    where m.order_id='rehearsal30' and m.version=2 and b.package_id='rehearsal30';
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

insert into kernel_validator_attestation_candidate(attestation_id,run_id,evidence_sha256,executor_ref,executor_build_sha256,executor_key_sha256,executor_signature,auditor_id,auditor_key_sha256,outcome,review_envelope,auditor_signature) select * from a34;
create temp table before_attestation as select to_jsonb(a) as row from public.kernel_validator_attestation_candidate a;
create temp table before_manifest as select to_jsonb(m) as row from public.kernel_manifest_version m;
create temp table before_binding as select to_jsonb(m) as row from public.kernel_manifest_bundle_binding m;
create temp table before_runs as select to_jsonb(m) as row from public.kernel_validator_run_evidence m;
create temp table before_constraints as select conrelid::regclass::text as entity,conname,contype,convalidated,pg_get_constraintdef(oid) as definition from pg_constraint
where conrelid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass);
create temp table before_controls as select relname,relrowsecurity,relforcerowsecurity,relacl::text from pg_class where oid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass);
create temp table before_triggers as select tgrelid::regclass::text as entity,tgname,tgenabled,pg_get_triggerdef(oid) as definition from pg_trigger where not tgisinternal and tgrelid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass);
\ir ../migrations/candidates/20261128_kernel_manifest_bigint_rehearsal.sql
do $$
begin
 if exists ((select * from before_manifest except all select to_jsonb(m) from public.kernel_manifest_version m) union all (select to_jsonb(m) from public.kernel_manifest_version m except all select * from before_manifest)) then raise exception 'MANIFEST_BYTES_CHANGED'; end if;
 if exists ((select * from before_binding except all select to_jsonb(m) from public.kernel_manifest_bundle_binding m) union all (select to_jsonb(m) from public.kernel_manifest_bundle_binding m except all select * from before_binding)) then raise exception 'BINDING_CHANGED'; end if;
 if (select count(*) from before_runs)=0 or (select count(*) from before_attestation)=0 then raise exception 'POPULATED_FIXTURE_REQUIRED'; end if;
 if exists ((select * from before_attestation except all select to_jsonb(a) from public.kernel_validator_attestation_candidate a) union all (select to_jsonb(a) from public.kernel_validator_attestation_candidate a except all select * from before_attestation)) then raise exception 'ATTESTATION_CHANGED'; end if;
 if exists ((select * from before_runs except all select to_jsonb(m) from public.kernel_validator_run_evidence m) union all (select to_jsonb(m) from public.kernel_validator_run_evidence m except all select * from before_runs)) then raise exception 'RUN_EVIDENCE_CHANGED'; end if;
 if exists ((select * from before_constraints except all select conrelid::regclass::text,conname,contype,convalidated,pg_get_constraintdef(oid) from pg_constraint where conrelid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass)) union all (select conrelid::regclass::text,conname,contype,convalidated,pg_get_constraintdef(oid) from pg_constraint where conrelid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass) except all select * from before_constraints)) then raise exception 'CONSTRAINT_CHANGED'; end if;
 if exists ((select * from before_controls except all select relname,relrowsecurity,relforcerowsecurity,relacl::text from pg_class where oid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass)) union all (select relname,relrowsecurity,relforcerowsecurity,relacl::text from pg_class where oid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass) except all select * from before_controls)) then raise exception 'CONTROL_CHANGED'; end if;
 if exists ((select * from before_triggers except all select tgrelid::regclass::text,tgname,tgenabled,pg_get_triggerdef(oid) from pg_trigger where not tgisinternal and tgrelid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass)) union all (select tgrelid::regclass::text,tgname,tgenabled,pg_get_triggerdef(oid) from pg_trigger where not tgisinternal and tgrelid in ('public.kernel_manifest_version'::regclass,'public.kernel_manifest_bundle_binding'::regclass,'public.kernel_validator_run_evidence'::regclass) except all select * from before_triggers)) then raise exception 'TRIGGER_CHANGED'; end if;
 if (select count(*) from information_schema.columns where table_schema='public' and table_name='kernel_manifest_version' and column_name in ('version','previous_version') and data_type='bigint')<>2 then raise exception 'WIDEN_FAILED'; end if;
 begin
  update public.kernel_manifest_version set payload=decode('00','hex') where order_id='rehearsal30';
  raise exception 'APPEND_ONLY_NOT_ENFORCED';
 exception when others then
  if sqlerrm not like '%KERNEL_CHALLENGE_APPEND_ONLY%' then raise; end if;
 end;
 begin
  insert into public.kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) values ('rehearsal30',3,decode('61','hex'),2,repeat('0',64));
  raise exception 'WRONG_PREDECESSOR_ACCEPTED';
 exception when foreign_key_violation then null;
 end;
 insert into public.kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256)
 select order_id,3,decode('6162','hex'),2,sha256_hex from public.kernel_manifest_version where order_id='rehearsal30' and version=2;
 if (select max(version) from public.kernel_manifest_version where order_id='rehearsal30')<>3 then raise exception 'VALID_SUCCESSOR_FAILED'; end if;
end $$;
select 'PASS_SYNTHETIC_POSTGRES16_WIDEN' as evidence,version() as postgres_version;
select 'PASS_POPULATED_VALIDATOR_AND_ATTESTATION_PRESERVATION' as evidence,(select count(*) from before_runs) as runs,(select count(*) from before_attestation) as attestations;
rollback;
do $$
begin
 if (select count(*) from information_schema.columns where table_schema='public' and table_name='kernel_manifest_version' and column_name in ('version','previous_version') and data_type='integer')<>2 then raise exception 'ROLLBACK_TYPE_FAILED'; end if;
 if exists(select 1 from public.kernel_validator_attestation_candidate where attestation_id='tap34-a') or exists(select 1 from public.kernel_validator_run_evidence where run_id='tap-run-34') then raise exception 'ROLLBACK_EVIDENCE_FIXTURE_FAILED'; end if;
 if exists(select 1 from public.kernel_manifest_version where order_id='rehearsal30') then raise exception 'ROLLBACK_FIXTURE_FAILED'; end if;
end $$;
select 'PASS_SYNTHETIC_POSTGRES16_ROLLBACK_REMOTE_HOLD' as evidence;
