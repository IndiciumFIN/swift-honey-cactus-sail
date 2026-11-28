-- Candidate.25 noncanonical file inventory only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('src/core/kernel/context-resolver-v2.server.ts','arquivo','src',false,false),
 ('scripts/kernel-context-resolver-v2.test.mjs','arquivo','scripts',false,false),
 ('docs/versionamento/0.1.0-candidate.25.md','arquivo','docs',false,false),
 ('migrations/0133_amarracao_candidate_25.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
