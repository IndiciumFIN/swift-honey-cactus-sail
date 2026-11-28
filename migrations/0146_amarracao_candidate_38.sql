-- Candidate.38 audit/test file bindings only. No operational changes.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('scripts/lib/kernel-history-fixture.mjs','arquivo','scripts',false,false),
 ('scripts/admin-m03-e2e.mjs','arquivo','scripts',false,false),
 ('docs/versionamento/0.1.0-candidate.38.md','arquivo','docs',false,false),
 ('migrations/0146_amarracao_candidate_38.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
