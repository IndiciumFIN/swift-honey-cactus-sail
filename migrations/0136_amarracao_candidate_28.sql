-- Candidate.28 inventory only, no authority.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('registers/governance/pmokernel-cycle-closure.candidate.v1.json','arquivo','registers',false,false),
 ('docs/governance/PMOKERNEL-TECHNICAL-CONSOLIDATION-v0.1.0-candidate.28.md','arquivo','docs',false,false),
 ('docs/versionamento/0.1.0-candidate.28.md','arquivo','docs',false,false),
 ('scripts/pmokernel-cycle-closure.test.mjs','arquivo','scripts',false,false),
 ('migrations/0136_amarracao_candidate_28.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
