-- Candidate cutover: no new legacy approvals before authoritative V2 admission.
-- Preserve historical positive rows without granting them current authority.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

alter table kernel_order add constraint kernel_order_candidate_only
  check (status <> 'admitida') not valid;
alter table kernel_manifest add constraint kernel_manifest_candidate_only
  check (status <> 'aprovado') not valid;

update schema_term set definition='Estado histórico legado; não prova admissão atual. Novas admissões bloqueadas até homologação V2.'
where domain='admission_status' and code='admitida';
update schema_term set definition='Estado histórico legado; não constitui aprovação atual. Novas promoções bloqueadas até homologação V2.'
where domain='manifest_status' and code='aprovado';
