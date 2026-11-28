-- Candidate only. No operational trust, grants, backfill or admission.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table kernel_validator_attestation_candidate (
 attestation_id text primary key check (length(attestation_id) between 1 and 200 and attestation_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/@-]*$'),
 run_id text not null unique references kernel_validator_run_evidence(run_id),
 evidence_sha256 text not null check (evidence_sha256 ~ '^[a-f0-9]{64}$'),
 executor_ref text not null check (length(executor_ref) between 1 and 256 and executor_ref=btrim(executor_ref) and lower(executor_ref) not in ('kernel','dev-user')),
 executor_build_sha256 text not null check (executor_build_sha256 ~ '^[a-f0-9]{64}$'),
 executor_key_sha256 text not null check (executor_key_sha256 ~ '^[a-f0-9]{64}$'),
 executor_signature bytea not null check (octet_length(executor_signature)=64),
 executor_signature_sha256 text generated always as (encode(sha256(executor_signature),'hex')) stored,
 auditor_id text not null references "user"(id),
 auditor_key_sha256 text not null check (auditor_key_sha256 ~ '^[a-f0-9]{64}$'),
 outcome text not null check (outcome in ('CONSISTENT','HOLD','REJECT')),
 review_envelope bytea not null check (octet_length(review_envelope) between 1 and 16384),
 review_sha256 text generated always as (encode(sha256(review_envelope),'hex')) stored,
 auditor_signature bytea not null check (octet_length(auditor_signature)=64),
 recorded_at timestamptz not null default statement_timestamp(),
 check (lower(btrim(auditor_id)) not in ('kernel','dev-user') and lower(btrim(auditor_id))<>lower(executor_ref) and auditor_key_sha256<>executor_key_sha256)
);
create function kernel_validator_attestation_candidate_guard() returns trigger language plpgsql as $$
declare run_envelope json; review json;
begin
 select convert_from(e.envelope,'UTF8')::json into run_envelope
 from kernel_validator_run_evidence e join kernel_order o on o.id=e.order_id
 join member a on a.user_id=new.auditor_id and a.role='admin'
 where e.run_id=new.run_id and e.evidence_sha256=new.evidence_sha256 and e.executor_ref=new.executor_ref
 and lower(btrim(new.auditor_id))<>lower(btrim(e.executor_ref))
 and o.owner_id is distinct from new.auditor_id and o.approver_id is distinct from new.auditor_id
 and (new.outcome<>'CONSISTENT' or e.outcome='PASS');
 if not found then raise exception 'ATTESTATION_CONTEXT_OR_INDEPENDENCE_MISMATCH' using errcode='23514'; end if;
 review:=convert_from(new.review_envelope,'UTF8')::json;
 -- Both contracts are flat objects. Reject duplicate top-level keys before JSONB conversion.
 if json_typeof(run_envelope) is distinct from 'object' or json_typeof(review) is distinct from 'object' then
  raise exception 'ATTESTATION_ENVELOPE_SHAPE' using errcode='23514';
 end if;
 if exists(select 1 from json_each(run_envelope) group by key having count(*)>1)
 or exists(select 1 from json_each(review) group by key having count(*)>1) then
  raise exception 'ATTESTATION_DUPLICATE_KEY' using errcode='23514';
 end if;
 if review::jsonb is distinct from jsonb_build_object(
  'schemaVersion',1,'purpose','validator-attestation-candidate','attestationId',new.attestation_id,
  'runId',new.run_id,'evidenceSha256',new.evidence_sha256,'executorRef',new.executor_ref,
  'executorBuildSha256',new.executor_build_sha256,'executorKeySha256',new.executor_key_sha256,
  'executorSignatureSha256',encode(sha256(new.executor_signature),'hex'),
  'auditorId',new.auditor_id,'auditorKeySha256',new.auditor_key_sha256,'outcome',new.outcome,'authority','NOT_VERIFIED')
 then raise exception 'ATTESTATION_ENVELOPE_MISMATCH' using errcode='23514'; end if;
 return new;
end $$;
create trigger kernel_validator_attestation_candidate_guard before insert on kernel_validator_attestation_candidate
 for each row execute function kernel_validator_attestation_candidate_guard();
create trigger kernel_validator_attestation_candidate_no_mutation before update or delete on kernel_validator_attestation_candidate
 for each row execute function kernel_challenge_append_only();
create trigger kernel_validator_attestation_candidate_no_truncate before truncate on kernel_validator_attestation_candidate
 for each statement execute function kernel_challenge_append_only();
alter table kernel_validator_attestation_candidate enable row level security;
revoke all on kernel_validator_attestation_candidate from public;

insert into schema_entity(name,layer_id,primary_key,purpose,links) values
 ('kernel_validator_attestation_candidate','processo','attestation_id','Atestação candidata de execução, sem verificação de autoridade.','run_id → kernel_validator_run_evidence; auditor_id → user')
on conflict(name) do nothing;
insert into schema_column(entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
 ('kernel_validator_attestation_candidate','attestation_id','texto',true,true,null,'Identidade da atestação candidata','texto',null),
 ('kernel_validator_attestation_candidate','run_id','texto',true,false,'kernel_validator_run_evidence','Execução exata; única','texto',null),
 ('kernel_validator_attestation_candidate','evidence_sha256','texto',true,false,'kernel_validator_run_evidence','Digest do envelope da execução','texto',null),
 ('kernel_validator_attestation_candidate','executor_ref','texto',true,false,null,'Executor declarado da execução','texto',null),
 ('kernel_validator_attestation_candidate','executor_build_sha256','texto',true,false,null,'Digest declarado do build do executor','texto',null),
 ('kernel_validator_attestation_candidate','executor_key_sha256','texto',true,false,null,'Fingerprint declarado da chave executor','texto',null),
 ('kernel_validator_attestation_candidate','executor_signature','bytea',true,false,null,'Assinatura declarada do executor','bytea',null),
 ('kernel_validator_attestation_candidate','executor_signature_sha256','texto',true,false,null,'Digest gerado da assinatura do executor','texto',null),
 ('kernel_validator_attestation_candidate','auditor_id','texto',true,false,'user','Revisor distinto, referência de usuário','texto',null),
 ('kernel_validator_attestation_candidate','auditor_key_sha256','texto',true,false,null,'Fingerprint declarado da chave auditor','texto',null),
 ('kernel_validator_attestation_candidate','outcome','texto',true,false,null,'CONSISTENT, HOLD ou REJECT','texto',null),
 ('kernel_validator_attestation_candidate','review_envelope','bytea',true,false,null,'Envelope de revisão vinculado à execução e assinatura','bytea',null),
 ('kernel_validator_attestation_candidate','review_sha256','texto',true,false,null,'Hash gerado do envelope da revisão','texto',null),
 ('kernel_validator_attestation_candidate','auditor_signature','bytea',true,false,null,'Assinatura declarada da revisão','bytea',null),
 ('kernel_validator_attestation_candidate','recorded_at','timestamptz',true,false,null,'Registro, não autenticação','timestamptz',null)
on conflict(entity,name) do nothing;
insert into data_specification(id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-'||entity||'-'||name,entity,name,definition,syntax,unit,required,'administrador',entity||'.'||name
from schema_column where entity='kernel_validator_attestation_candidate'
on conflict(entity,characteristic) do nothing;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0142_validator_attestation_candidate.sql','arquivo','migrations',false,false),
 ('pgtap/validator_attestation_candidate.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.34.md','arquivo','docs',false,false),
 ('src/core/kernel/validator-attestation-proof.server.ts','arquivo','src',false,false),
 ('scripts/kernel-validator-attestation-proof.test.mjs','arquivo','scripts',false,false)
on conflict(path) do nothing;
