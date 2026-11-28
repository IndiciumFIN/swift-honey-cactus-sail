-- Candidate .38.4b: documentary bindings only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('src/lib/metamodel-catalog.generated.ts','arquivo','src',false,false),
 ('registers/governance/pmokernel-metamodel-projection.candidate.38.4.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.4b.md','arquivo','docs',false,false),
 ('migrations/0151_amarracao_candidate_38_4b.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
