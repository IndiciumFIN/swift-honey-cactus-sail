-- Inventário incremental, não canônico. Candidate.13.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path, kind, alvo, canonico, anterior_ds) values
  ('migrations/0117_kernel_trusted_key.sql', 'arquivo', 'migrations', false, false),
  ('migrations/0118_amarracao_candidate_13.sql', 'arquivo', 'migrations', false, false),
  ('docs/versionamento/0.1.0-candidate.13.md', 'arquivo', 'docs', false, false),
  ('src/core/kernel/trusted-key.server.ts', 'arquivo', 'src', false, false)
on conflict (path) do nothing;
