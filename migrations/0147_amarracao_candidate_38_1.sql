-- Candidate.38.1 documentary bindings only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('registers/governance/pmokernel-closure.candidate.38.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.1.md','arquivo','docs',false,false),
 ('migrations/0147_amarracao_candidate_38_1.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
