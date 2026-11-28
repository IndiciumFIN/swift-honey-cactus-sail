-- Inventário incremental não canônico. Candidate.19.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
  ('migrations/0126_kernel_legacy_hold.sql','arquivo','migrations',false,false),
  ('migrations/0127_amarracao_candidate_19.sql','arquivo','migrations',false,false),
  ('docs/versionamento/0.1.0-candidate.19.md','arquivo','docs',false,false)
on conflict(path) do nothing;
