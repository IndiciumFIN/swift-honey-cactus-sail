-- Inventário incremental, não canônico. Candidate.12.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path, kind, alvo, canonico, anterior_ds) values
  ('migrations/0115_kernel_challenge.sql', 'arquivo', 'migrations', false, false),
  ('migrations/0116_amarracao_candidate_12.sql', 'arquivo', 'migrations', false, false),
  ('docs/versionamento/0.1.0-candidate.12.md', 'arquivo', 'docs', false, false),
  ('src/core/kernel/challenge.server.ts', 'arquivo', 'src', false, false),
  ('src/core/kernel/challenge.server.test.ts', 'arquivo', 'src', false, false)
on conflict (path) do nothing;
