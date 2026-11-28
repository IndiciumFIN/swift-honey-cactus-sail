-- Vinculação documental do plano candidato; não inicia auditoria nem concede autoridade.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('registers/governance/pmokernel-integral-audit-plan.candidate.38.7.v2.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.7-plano-mestre-auditoria.md','arquivo','docs',false,false),
 ('migrations/0160_amarracao_plano_auditoria_38_7.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
