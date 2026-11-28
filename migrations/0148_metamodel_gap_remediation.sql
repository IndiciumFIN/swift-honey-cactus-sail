-- Candidate .38.2: documentary corrections only; no business data, grants or admission.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into metadata_element(entity,name,support_id)
select c.entity,c.name,'politica-metadado' from schema_column c
where (c.entity,c.name) in (
 ('access_grant','role'),
 ('access_grant','user_id'),
 ('activity_event','action'),
 ('activity_event','actor_id'),
 ('activity_event','at'),
 ('activity_event','decision_id'),
 ('activity_event','id'),
 ('activity_event','note'),
 ('activity_event','outcome'),
 ('activity_event','subject'),
 ('file_binding','alvo'),
 ('file_binding','anterior_ds'),
 ('file_binding','canonico'),
 ('file_binding','kind'),
 ('file_binding','path'),
 ('kernel_policy_challenge','approver_id'),
 ('kernel_policy_challenge','context_sha256'),
 ('kernel_policy_challenge','decision_id'),
 ('kernel_policy_challenge','expires_at'),
 ('kernel_policy_challenge','issued_at'),
 ('kernel_policy_challenge','key_id'),
 ('kernel_policy_challenge','nonce'),
 ('kernel_policy_challenge','order_id'),
 ('kernel_policy_challenge','owner_id'),
 ('kernel_policy_challenge_event','actor_id'),
 ('kernel_policy_challenge_event','envelope'),
 ('kernel_policy_challenge_event','envelope_sha256'),
 ('kernel_policy_challenge_event','kind'),
 ('kernel_policy_challenge_event','nonce'),
 ('kernel_policy_challenge_event','occurred_at'),
 ('kernel_policy_challenge_event','opa_context_sha256'),
 ('kernel_policy_challenge_event','opa_decision_id'),
 ('kernel_policy_challenge_event','signature_base64'),
 ('kernel_trusted_key','actor_id'),
 ('kernel_trusted_key','bundle_id'),
 ('kernel_trusted_key','bundle_sha256'),
 ('kernel_trusted_key','environment'),
 ('kernel_trusted_key','fingerprint_sha256'),
 ('kernel_trusted_key','key_id'),
 ('kernel_trusted_key','provisioned_at'),
 ('kernel_trusted_key','provisioned_by'),
 ('kernel_trusted_key','public_pem'),
 ('kernel_trusted_key','revocation_reason'),
 ('kernel_trusted_key','revoked_at'),
 ('kernel_trusted_key','revoked_by'),
 ('kernel_trusted_key','valid_from'),
 ('kernel_trusted_key','valid_until'),
 ('master_binding','fundamento_id'),
 ('master_binding','opa'),
 ('master_binding','order_id'),
 ('normative_revocation','id'),
 ('normative_revocation','note'),
 ('normative_revocation','reading'),
 ('normative_revocation','revoked_label'),
 ('normative_revocation','revoking_label')
)
on conflict(entity,name) do nothing;
-- Physical non-null does not mean the user must fill this default-empty field.
update schema_column set required=true where entity='ops_record' and name='detail' and required=false;
-- Four previously undocumented FK identities; preserve legacy policy_decision relation.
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
 where c.contype='f' and n.nspname='public' and pn.nspname='public' and (child.relname,c.conname) in (('access_grant','access_grant_user_id_fkey'),('kernel_policy_challenge','kernel_challenge_trusted_key_fkey'),('kernel_policy_challenge','kernel_policy_challenge_order_id_fkey'),('kernel_policy_challenge_event','kernel_policy_challenge_event_nonce_fkey'))
)
insert into schema_relation(from_entity,name,to_entity,cardinality,from_column,to_column,definition)
select f.parent_name,'fk-'||f.child_name||'-'||f.conname,f.child_name,
 case when exists(select 1 from pg_constraint u where u.conrelid=f.conrelid and u.contype in ('p','u') and u.conkey <@ f.conkey) then '1:1' else '1:N' end,
 f.parent_first,f.child_first,
 'FK física '||f.conname||': '||f.child_name||' ('||f.child_tuple||') -> '||f.parent_name||' ('||f.parent_tuple||'). Cardinalidade máxima; nulabilidade no catálogo.'
from fk f
on conflict(from_entity,name) do nothing;

insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('registers/governance/pmokernel-metamodel-gaps.candidate.38.1.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.2.md','arquivo','docs',false,false),
 ('migrations/0148_metamodel_gap_remediation.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
