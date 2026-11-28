-- Inventário incremental, não canônico. Candidate.16.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path,kind,alvo,canonico,anterior_ds) values
  ('migrations/0122_kernel_opa_correlation.sql','arquivo','migrations',false,false),
  ('migrations/0123_amarracao_candidate_16.sql','arquivo','migrations',false,false),
  ('docs/versionamento/0.1.0-candidate.16.md','arquivo','docs',false,false),
  ('scripts/check-opa-test-results.py','arquivo','scripts',false,false)
on conflict (path) do nothing;
