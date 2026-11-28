-- Candidate.30 inventory only; no type changes or authority.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/candidates/20261128_kernel_manifest_bigint_rehearsal.sql','arquivo','migrations',false,false),
 ('scripts/pmokernel-sql-remediation.test.mjs','arquivo','scripts',false,false),
 ('registers/governance/pmokernel-sql-remediation.candidate.v1.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.30.md','arquivo','docs',false,false),
 ('migrations/0138_amarracao_candidate_30.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
