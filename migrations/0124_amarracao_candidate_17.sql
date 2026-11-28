-- Inventário incremental não canônico. Candidate.17.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path,kind,alvo,canonico,anterior_ds) values
  ('registers/governance/opa-bundle-candidate.v1.json','arquivo','registers',false,false),
  ('scripts/test-opa-candidate-real-http.mjs','arquivo','scripts',false,false),
  ('docs/versionamento/0.1.0-candidate.17.md','arquivo','docs',false,false),
  ('migrations/0124_amarracao_candidate_17.sql','arquivo','migrations',false,false)
on conflict (path) do nothing;
