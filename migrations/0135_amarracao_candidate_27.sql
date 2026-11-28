-- Candidate.27 noncanonical inventory; include missing 26.1 doc.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('registers/governance/pmokernel-transversal-audit.candidate.v1.json','arquivo','registers',false,false),
 ('pgtap/pmokernel_transversal_audit.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.27.md','arquivo','docs',false,false),
 ('migrations/0135_amarracao_candidate_27.sql','arquivo','migrations',false,false),
 ('docs/versionamento/0.1.0-candidate.26.1.md','arquivo','docs',false,false)
on conflict(path) do nothing;
