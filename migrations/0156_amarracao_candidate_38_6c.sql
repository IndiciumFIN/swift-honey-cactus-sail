-- Documentary bindings only; preserve NOT VALID and remote HOLD.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('scripts/pmokernel-fk-legacy-seed.sql','arquivo','scripts',false,false),
 ('scripts/pmokernel-fk-clean-rehearsal.sql','arquivo','scripts',false,false),
 ('scripts/pmokernel-fk-legacy-rehearsal.sql','arquivo','scripts',false,false),
 ('registers/governance/pmokernel-fk-rehearsal.candidate.38.6c.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.6c.md','arquivo','docs',false,false),
 ('migrations/0156_amarracao_candidate_38_6c.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
