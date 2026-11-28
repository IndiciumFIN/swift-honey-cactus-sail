-- Inventário incremental não canônico. Candidate.15.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding (path,kind,alvo,canonico,anterior_ds) values
  ('contracts/cko-governance/opa/kernel_candidate_v2.rego','arquivo','suporte',false,false),
  ('contracts/cko-governance/opa/kernel_candidate_v2_test.rego','arquivo','suporte',false,false),
  ('src/core/kernel/opa-candidate.server.ts','arquivo','src',false,false),
  ('src/core/kernel/opa-candidate.server.test.ts','arquivo','src',false,false),
  ('docs/versionamento/0.1.0-candidate.15.md','arquivo','docs',false,false),
  ('migrations/0121_amarracao_candidate_15.sql','arquivo','migrations',false,false)
on conflict (path) do nothing;
