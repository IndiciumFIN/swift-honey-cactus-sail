-- Documentary bindings only; no authority or remote release.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('scripts/pmokernel-lock-rehearsal.sh','arquivo','scripts',false,false),
 ('scripts/pmokernel-volume-rehearsal.sql','arquivo','scripts',false,false),
 ('registers/governance/pmokernel-operational-rehearsal.candidate.38.6d.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.6d.md','arquivo','docs',false,false),
 ('migrations/0157_amarracao_candidate_38_6d.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
