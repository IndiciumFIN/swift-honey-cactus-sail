-- Candidate.29 file inventory only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('docs/versionamento/0.1.0-candidate.29.md','arquivo','docs',false,false),
 ('registers/governance/pmokernel-remediation.candidate.v1.json','arquivo','registers',false,false),
 ('migrations/0137_amarracao_candidate_29.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
