-- Inventário incremental não canônico. Candidate.20.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
  ('registers/governance/pmokernel-source-reconciliation.v1.json','arquivo','registers',false,false),
  ('scripts/lib/pmokernel-source-reconciliation.mjs','arquivo','scripts',false,false),
  ('scripts/pmokernel-source-reconciliation.test.mjs','arquivo','scripts',false,false),
  ('docs/versionamento/0.1.0-candidate.20.md','arquivo','docs',false,false),
  ('migrations/0128_amarracao_candidate_20.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
