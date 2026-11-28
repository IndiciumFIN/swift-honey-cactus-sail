-- Inventário incremental não canônico. Candidate.18.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path,kind,alvo,canonico,anterior_ds) values
  ('scripts/kernel-inspect.mjs','arquivo','scripts',false,false),
  ('scripts/kernel-inspect.test.mjs','arquivo','scripts',false,false),
  ('docs/versionamento/0.1.0-candidate.18.md','arquivo','docs',false,false),
  ('migrations/0125_amarracao_candidate_18.sql','arquivo','migrations',false,false)
on conflict (path) do nothing;
