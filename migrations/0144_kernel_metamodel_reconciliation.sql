-- Candidate metadata only. No business data or authorization.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
-- Legacy schema_relation stores the first pair; preserve ordered tuple in definition.
with fk as (
 select c.conrelid,c.conname,c.conkey,child.relname as child_name,parent.relname as parent_name,
 (select string_agg(quote_ident(a.attname),', ' order by k.ord)
  from unnest(c.conkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=c.conrelid and a.attnum=k.attnum) as child_tuple,
 (select string_agg(quote_ident(a.attname),', ' order by k.ord)
  from unnest(c.confkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=c.confrelid and a.attnum=k.attnum) as parent_tuple,
 ca.attname as child_first,pa.attname as parent_first
 from pg_constraint c join pg_class child on child.oid=c.conrelid
 join pg_class parent on parent.oid=c.confrelid
 join pg_namespace n on n.oid=child.relnamespace join pg_namespace pn on pn.oid=parent.relnamespace
 join pg_attribute ca on ca.attrelid=c.conrelid and ca.attnum=c.conkey[1]
 join pg_attribute pa on pa.attrelid=c.confrelid and pa.attnum=c.confkey[1]
 where c.contype='f' and n.nspname='public' and pn.nspname='public' and child.relname in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence','work_order_identity_candidate','work_order_candidate_version','work_order_approval_candidate','work_order_approval_review','opa_artifact_binding_candidate','kernel_validator_attestation_candidate')
)
insert into schema_relation(from_entity,name,to_entity,cardinality,from_column,to_column,definition)
select f.parent_name,'fk-'||f.child_name||'-'||f.conname,f.child_name,
 case when exists(select 1 from pg_constraint u where u.conrelid=f.conrelid and u.contype in ('p','u') and u.conkey <@ f.conkey) then '1:1' else '1:N' end,
 f.parent_first,f.child_first,
 'FK física '||f.conname||': '||f.child_name||' ('||f.child_tuple||') -> '||f.parent_name||' ('||f.parent_tuple||'). Cardinalidade máxima; nulabilidade no catálogo.'
from fk f
on conflict(from_entity,name) do nothing;
insert into metadata_element(entity,name,support_id)
select entity,name,'politica-metadado' from schema_column where entity in ('kernel_manifest_version','policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding','kernel_validator_version','kernel_validator_run_evidence','work_order_identity_candidate','work_order_candidate_version','work_order_approval_candidate','work_order_approval_review','opa_artifact_binding_candidate','kernel_validator_attestation_candidate')
on conflict(entity,name) do nothing;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0144_kernel_metamodel_reconciliation.sql','arquivo','migrations',false,false),
 ('scripts/metamodel-reconciliation.test.mjs','arquivo','scripts',false,false),
 ('docs/versionamento/0.1.0-candidate.36.md','arquivo','docs',false,false),
 ('registers/governance/metamodel-reconciliation.candidate.v1.json','arquivo','registers',false,false)
on conflict(path) do nothing;
