-- Candidate-only, no backfill, grants, admission or operational mapping.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table work_order_identity_candidate (
 pmo_id text primary key check (length(pmo_id) between 1 and 200 and pmo_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/@-]*$'),
 commander_id text not null unique references work_order(id),
 kernel_id text not null unique references kernel_order(id),
 source_commit text not null check (source_commit ~ '^[a-f0-9]{40}$'),
 source_blob_sha1 text not null check (source_blob_sha1 ~ '^[a-f0-9]{40}$'),
 source_revision bigint not null check (source_revision >= 1),
 mapping_evidence bytea not null check (octet_length(mapping_evidence) between 1 and 1048576),
 mapping_sha256 text generated always as (encode(sha256(mapping_evidence),'hex')) stored,
 identity_envelope bytea not null check (octet_length(identity_envelope) between 1 and 16384),
 identity_sha256 text generated always as (encode(sha256(identity_envelope),'hex')) stored,
 recorded_at timestamptz not null default statement_timestamp(),
 unique(pmo_id,identity_sha256)
);

create function work_order_identity_candidate_guard() returns trigger language plpgsql as $$
begin
 if convert_from(new.identity_envelope,'UTF8')::jsonb is distinct from jsonb_build_object(
   'schemaVersion',1,'pmoId',new.pmo_id,'commanderId',new.commander_id,'kernelId',new.kernel_id,
   'sourcePath','registers/pmo/queue.v1.json','sourceCommit',new.source_commit,
   'sourceBlobSha1',new.source_blob_sha1,'sourceRevision',new.source_revision::text,
   'mappingSha256',encode(sha256(new.mapping_evidence),'hex'),'authority','NOT_VERIFIED')
 then raise exception 'WO_IDENTITY_ENVELOPE_MISMATCH' using errcode='23514'; end if;
 return new;
end $$;
create trigger work_order_identity_candidate_guard before insert on work_order_identity_candidate
 for each row execute function work_order_identity_candidate_guard();

create table work_order_candidate_version (
 pmo_id text not null,
 version bigint not null check (version>=1),
 identity_sha256 text not null,
 payload bytea not null check (octet_length(payload) between 1 and 1048576),
 sha256_hex text generated always as (encode(sha256(payload),'hex')) stored,
 previous_version bigint,
 previous_sha256 text,
 recorded_at timestamptz not null default statement_timestamp(),
 primary key(pmo_id,version),
 unique(pmo_id,version,sha256_hex),
 foreign key(pmo_id,identity_sha256) references work_order_identity_candidate(pmo_id,identity_sha256),
 foreign key(pmo_id,previous_version,previous_sha256) references work_order_candidate_version(pmo_id,version,sha256_hex),
 check ((version=1 and previous_version is null and previous_sha256 is null)
 or (version>1 and previous_version is not null and previous_version=version-1
 and previous_sha256 is not null and previous_sha256 ~ '^[a-f0-9]{64}$'))
);

-- Only the non-authority subset of the existing work_order.schema.json is accepted.
-- This is not complete JSON Schema validation or independent Git verification.
create function work_order_candidate_version_guard() returns trigger language plpgsql as $$
declare p jsonb;
begin
 p:=convert_from(new.payload,'UTF8')::jsonb;
 if jsonb_typeof(p) is distinct from 'object'
 or p->'schema_version' is distinct from to_jsonb('0.1.0'::text)
 or p->'canonical_id' is distinct from to_jsonb(new.pmo_id)
 or p->'version' is distinct from to_jsonb(new.version::text)
 or p->'status' is distinct from to_jsonb('HOLD_HUMAN'::text)
 or p->'kernel_admission' is distinct from to_jsonb('NOT_SUBMITTED'::text)
 or p->'execution_status' is distinct from to_jsonb('BLOCKED'::text)
 or p ? 'admission_evidence_ref'
 then raise exception 'WO_CANDIDATE_CONTRACT_MISMATCH' using errcode='23514'; end if;
 return new;
end $$;
create trigger work_order_candidate_version_guard before insert on work_order_candidate_version
 for each row execute function work_order_candidate_version_guard();

create trigger work_order_identity_candidate_no_mutation before update or delete on work_order_identity_candidate for each row execute function kernel_challenge_append_only();
create trigger work_order_identity_candidate_no_truncate before truncate on work_order_identity_candidate for each statement execute function kernel_challenge_append_only();
alter table work_order_identity_candidate enable row level security;
revoke all on work_order_identity_candidate from public;
create trigger work_order_candidate_version_no_mutation before update or delete on work_order_candidate_version for each row execute function kernel_challenge_append_only();
create trigger work_order_candidate_version_no_truncate before truncate on work_order_candidate_version for each statement execute function kernel_challenge_append_only();
alter table work_order_candidate_version enable row level security;
revoke all on work_order_candidate_version from public;

insert into schema_entity (name,layer_id,primary_key,purpose,links) values
 ('work_order_identity_candidate','processo','pmo_id','Vínculo candidato explícito PMO/Commander/Kernel, não autoridade.','commander_id → work_order.id; kernel_id → kernel_order.id'),
 ('work_order_candidate_version','processo','pmo_id + version','Versão imutável do contrato WO candidato, não admissão.','pmo_id + identity_sha256 → work_order_identity_candidate; predecessor → work_order_candidate_version')
on conflict(name) do nothing;
insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
 ('work_order_identity_candidate','pmo_id','texto',true,true,null,'Identidade existente no snapshot PMO','texto',null),
 ('work_order_identity_candidate','commander_id','texto',true,false,'work_order','Ordem Commander distinta','texto',null),
 ('work_order_identity_candidate','kernel_id','texto',true,false,'kernel_order','Pedido Kernel distinto','texto',null),
 ('work_order_identity_candidate','source_commit','texto',true,false,null,'Commit do snapshot PMO declarado','40 hex',null),
 ('work_order_identity_candidate','source_blob_sha1','texto',true,false,null,'Git blob do snapshot PMO declarado','40 hex',null),
 ('work_order_identity_candidate','source_revision','bigint',true,false,null,'Revisão declarada da fila','bigint',null),
 ('work_order_identity_candidate','mapping_evidence','bytea',true,false,null,'Bytes da justificativa candidata','bytea',null),
 ('work_order_identity_candidate','mapping_sha256','texto',true,false,null,'Digest gerado da justificativa','64 hex',null),
 ('work_order_identity_candidate','identity_envelope','bytea',true,false,null,'Envelope vincula IDs, fonte e digest','JSON UTF8',null),
 ('work_order_identity_candidate','identity_sha256','texto',true,false,null,'Digest gerado do envelope','64 hex',null),
 ('work_order_identity_candidate','recorded_at','timestamptz',true,false,null,'Instante de registro, não aprovação','UTC',null),
 ('work_order_candidate_version','pmo_id','texto',true,true,'work_order_identity_candidate','Identidade PMO referenciada','texto',null),
 ('work_order_candidate_version','version','bigint',true,true,null,'Versão sequencial','bigint',null),
 ('work_order_candidate_version','identity_sha256','texto',true,false,'work_order_identity_candidate','Digest exato do vínculo candidato','64 hex',null),
 ('work_order_candidate_version','payload','bytea',true,false,null,'Bytes do contrato candidato','JSON UTF8',null),
 ('work_order_candidate_version','sha256_hex','texto',true,false,null,'Digest gerado do contrato','64 hex',null),
 ('work_order_candidate_version','previous_version','bigint',false,false,'work_order_candidate_version','Versão anterior','bigint ou nulo',null),
 ('work_order_candidate_version','previous_sha256','texto',false,false,'work_order_candidate_version','Digest anterior','64 hex ou nulo',null),
 ('work_order_candidate_version','recorded_at','timestamptz',true,false,null,'Instante de registro','UTC',null)
on conflict(entity,name) do nothing;
insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-'||entity||'-'||name,entity,name,definition,syntax,unit,required,'administrador',entity||'.'||name
from schema_column where entity in ('work_order_identity_candidate','work_order_candidate_version')
on conflict(entity,characteristic) do nothing;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0139_work_order_candidate_registry.sql','arquivo','migrations',false,false),
 ('pgtap/work_order_candidate_registry.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.31.md','arquivo','docs',false,false)
on conflict(path) do nothing;
