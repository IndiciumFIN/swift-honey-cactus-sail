-- Candidate.21 noncanonical inventory only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
  ('registers/governance/find-task-wo-reconciliation.v1.json','arquivo','registers',false,false),
  ('scripts/lib/find-task-wo-reconciliation.mjs','arquivo','scripts',false,false),
  ('scripts/find-task-wo-reconciliation.test.mjs','arquivo','scripts',false,false),
  ('docs/versionamento/0.1.0-candidate.21.md','arquivo','docs',false,false),
  ('migrations/0129_amarracao_candidate_21.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
