-- Candidate .38.6a: documentary binding only; no release admission.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('scripts/pmokernel-postgres16-rehearsal.sql','arquivo','scripts',false,false),
 ('scripts/pmokernel-history-pins.test.mjs','arquivo','scripts',false,false),
 ('.github/workflows/pmokernel-sql-rehearsal.yml','arquivo','ci',false,false),
 ('docs/versionamento/0.1.0-candidate.38.6a.md','arquivo','docs',false,false),
 ('registers/governance/pmokernel-sql-rehearsal.candidate.38.6.json','arquivo','registers',false,false),
 ('migrations/0153_amarracao_candidate_38_6a.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
