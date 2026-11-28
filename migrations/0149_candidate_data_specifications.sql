-- Candidate .38.3: copy only existing dictionary descriptions, never certify semantics.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
-- Scope fixed by .38.2 isolated root migration census; fail on population drift.
do $$
begin
 if (select count(*) from public.data_specification)<>303
 or (select count(*) from public.schema_column c where not exists
 (select 1 from public.data_specification s where s.entity=c.entity and s.characteristic=c.name))<>952 then
 raise exception 'SPECIFICATION_CANDIDATE_POPULATION_DRIFT';
 end if;
end $$;
-- Preserve original ID convention when accepted by the existing approval API.
-- Otherwise use a full SHA-256 over the exact ordered identity, including case.
-- All new IDs fit the API pattern; no rewrite of legacy IDs or approved records.
with missing as (
 select c.*, 'spec-'||c.entity||'-'||c.name as legacy_id
 from public.schema_column c
 where not exists (select 1 from public.data_specification s where s.entity=c.entity and s.characteristic=c.name)
)
insert into public.data_specification(id,entity,characteristic,definition,syntax,unit,required,owner_role,source,status)
select case when legacy_id ~ '^[a-z0-9-]{1,80}$' then legacy_id
 else 'spec-sha256-'||encode(sha256(convert_to(jsonb_build_array(entity,name)::text,'UTF8')),'hex') end,
 entity,name,definition,syntax,unit,required,'administrador',
 case when btrim(definition)='' or definition='Coluna física sem definição humana.' or btrim(syntax)=''
 then 'candidate-dictionary-unresolved:' else 'candidate-dictionary:' end || entity||'.'||name,
 'rascunho'
from missing;
-- Link existing elements, only when the prior specification link is null.
update public.metadata_element m set specification_id=s.id
from public.data_specification s
where m.entity=s.entity and m.name=s.characteristic and m.specification_id is null
and (s.source like 'candidate-dictionary:%' or s.source like 'candidate-dictionary-unresolved:%');
do $$
begin
 if (select count(*) from public.data_specification)<>1255
 or (select count(*) from public.data_specification where
 (source like 'candidate-dictionary:%' or source like 'candidate-dictionary-unresolved:%')
 and status='rascunho' and approved_by is null and approved_at is null)<>952 then
 raise exception 'SPECIFICATION_CANDIDATE_POSTCONDITION';
 end if;
end $$;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0149_candidate_data_specifications.sql','arquivo','migrations',false,false),
 ('docs/versionamento/0.1.0-candidate.38.3.md','arquivo','docs',false,false),
 ('registers/governance/pmokernel-specification-remediation.candidate.v1.json','arquivo','registers',false,false)
on conflict(path) do nothing;
