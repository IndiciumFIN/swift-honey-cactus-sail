-- Documentary bindings only. No widening or admission.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('src/core/kernel/version-decimal.ts','arquivo','src',false,false),
 ('registers/governance/pmokernel-bigint-runtime.candidate.38.6b.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.6b.md','arquivo','docs',false,false),
 ('migrations/0155_amarracao_candidate_38_6b.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
