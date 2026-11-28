-- Inventário incremental, não canônico. Candidate.11.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path, kind, alvo, canonico, anterior_ds) values
  ('docs/versionamento/0.1.0-candidate.11.md', 'arquivo', 'docs', false, false),
  ('migrations/0114_amarracao_candidate_11.sql', 'arquivo', 'migrations', false, false)
on conflict (path) do nothing;
