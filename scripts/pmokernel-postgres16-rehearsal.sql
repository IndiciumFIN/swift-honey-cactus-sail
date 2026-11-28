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
rollback;
do $$
begin
 if (select count(*) from information_schema.columns where table_schema='public' and table_name='kernel_manifest_version' and column_name in ('version','previous_version') and data_type='integer')<>2 then raise exception 'ROLLBACK_TYPE_FAILED'; end if;
 if exists(select 1 from public.kernel_manifest_version where order_id='rehearsal30') then raise exception 'ROLLBACK_FIXTURE_FAILED'; end if;
end $$;
select 'PASS_SYNTHETIC_POSTGRES16_ROLLBACK_REMOTE_HOLD' as evidence;
