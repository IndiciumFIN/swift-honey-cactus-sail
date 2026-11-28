-- Inventário incremental, não canônico. Candidate.7.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path, kind, alvo, canonico, anterior_ds) values
  ('docs/versionamento/0.1.0-candidate.7.md', 'arquivo', 'docs', false, false),
  ('migrations/0110_amarracao_candidate_7.sql', 'arquivo', 'migrations', false, false)
on conflict (path) do nothing;
