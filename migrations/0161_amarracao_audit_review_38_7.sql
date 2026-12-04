-- Bind review documentation only; no admission or correction.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('registers/governance/pmokernel-audit-review-index.candidate.38.7.v1.json','arquivo','registers',false,false),
 ('docs/audits/AUD-0387-CONSOLIDATED-REVIEW.md','arquivo','docs',false,false),
 ('migrations/0161_amarracao_audit_review_38_7.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
