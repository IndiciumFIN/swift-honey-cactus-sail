-- Candidate.26 file inventory only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('src/components/admin/kernel-candidate-desk.tsx','arquivo','src',false,false),
 ('docs/versionamento/0.1.0-candidate.26.md','arquivo','docs',false,false),
 ('migrations/0134_amarracao_candidate_26.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
