set search_path to tap, public;
begin;
select plan(9);
select is((select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relkind='r' and c.relname in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence')),7::bigint,'all seven candidate tables exist');
select is((select count(*) from information_schema.columns where table_schema='public' and table_name in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence')),65::bigint,'65 physical columns');
select is((select count(*) from schema_entity where name in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence')),7::bigint,'seven metamodel entities');
select is((select count(*) from schema_column where entity in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence')),65::bigint,'65 dictionary entries');
-- Dictionary required describes semantic presence; generated columns derive
-- from mandatory inputs but are not all declared NOT NULL physically.
select is((select count(*) from information_schema.columns c where c.table_schema='public' and c.table_name in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence')
 and not exists(select 1 from schema_column s where s.entity=c.table_name and s.name=c.column_name
 and s.required=(c.is_nullable='NO' or c.is_generated='ALWAYS'))),0::bigint,'physical columns and required input or generated value reconciliation');
select is((select count(*) from schema_column s where s.entity in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence') and not exists(
 select 1 from data_specification d where d.entity=s.entity and d.characteristic=s.name)),0::bigint,'every candidate column has a specification');
select is((select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence') and c.relrowsecurity),7::bigint,'RLS enabled for all seven candidate tables');
select is((select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence')
 and exists(select 1 from pg_trigger t where t.tgrelid=c.oid and not t.tgisinternal and t.tgenabled='O' and t.tgname=c.relname||'_no_mutation')
 and exists(select 1 from pg_trigger t where t.tgrelid=c.oid and not t.tgisinternal and t.tgenabled='O' and t.tgname=c.relname||'_no_truncate')),7::bigint,'append-only triggers enabled for all seven candidate tables');
select is((select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence') and (
 exists(select 1 from aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) a where a.grantee=0)
 or has_table_privilege('ce_kernel_verifier',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'))),0::bigint,'no PUBLIC or verifier table privileges');
select * from finish();
rollback;
