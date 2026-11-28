-- Candidate.37 file bindings only. No data model, permissions or operational change.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('src/core/kernel/candidate-history.server.ts','arquivo','src',false,false),
 ('src/components/admin/kernel-candidate-history.tsx','arquivo','src',false,false),
 ('scripts/kernel-candidate-history.test.mjs','arquivo','scripts',false,false),
 ('migrations/0145_amarracao_candidate_37.sql','arquivo','migrations',false,false),
 ('docs/versionamento/0.1.0-candidate.37.md','arquivo','docs',false,false),
 ('registers/governance/pmokernel-metamodel-census.candidate.v1.json','arquivo','registers',false,false)
on conflict(path) do nothing;
