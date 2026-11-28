-- Candidate .38.5: bind documentary evidence files only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('scripts/lib/metamodel-relations.mjs','arquivo','scripts',false,false),
 ('scripts/metamodel-relations.test.mjs','arquivo','scripts',false,false),
 ('registers/governance/pmokernel-relation-reconciliation.candidate.v1.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.5.md','arquivo','docs',false,false),
 ('migrations/0152_amarracao_candidate_38_5.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
