-- Technical closure evidence bindings only; no release admission.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('registers/governance/pmokernel-implementation-closure.candidate.38.json','arquivo','registers',false,false),
 ('scripts/check-pmokernel-implementation-closure.mjs','arquivo','scripts',false,false),
 ('docs/versionamento/0.1.0-candidate.38.6f.md','arquivo','docs',false,false),
 ('migrations/0159_amarracao_candidate_38_6f.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
