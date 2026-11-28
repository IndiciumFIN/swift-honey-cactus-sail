-- Candidate .38.6a.1: exact documentary cardinality correction from .38.5 CI.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
do $$
declare corrected integer;
begin
 update public.schema_relation set cardinality='1:1'
 where cardinality='1:N' and (from_entity,name) in (
 ('editorial_line','fk-content_atom_template_id_line_position_fkey'),
 ('schema_column','fk-metadata_element_entity_name_fkey'),
 ('tool_reference','fk-content_atom_reference_tool_reference_position_fkey')
 );
 get diagnostics corrected = row_count;
 if corrected<>3 then raise exception 'RELATION_CARDINALITY_POPULATION_DRIFT'; end if;
end $$;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0154_relation_cardinality_correction.sql','arquivo','migrations',false,false),
 ('registers/governance/pmokernel-relation-evidence.candidate.38.5.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.6a.1.md','arquivo','docs',false,false)
on conflict(path) do nothing;
