-- Local candidate cross-reference only. No duplicate remote registry, activation, grants or authority.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table opa_artifact_binding_candidate (
 artifact_ref text primary key check (length(artifact_ref) between 1 and 256 and artifact_ref=btrim(artifact_ref)),
 package_id text not null,
 bundle_version bigint not null,
 composition_sha256 text not null,
 opa_bundle_id text not null check (length(opa_bundle_id) between 1 and 256 and opa_bundle_id=btrim(opa_bundle_id)),
 opa_bundle_version text not null check (length(opa_bundle_version) between 1 and 256 and opa_bundle_version=btrim(opa_bundle_version)),
 context_bundle_sha256 text not null check (context_bundle_sha256 ~ '^[a-f0-9]{64}$'),
 archive_sha256 text not null check (archive_sha256 ~ '^[a-f0-9]{64}$'),
 signing_key_sha256 text not null check (signing_key_sha256 ~ '^[a-f0-9]{64}$'),
 runtime_version text not null check (length(runtime_version) between 1 and 64),
 environment text not null check (environment in ('planning','pilot','dev','test')),
 verification_evidence bytea not null check (octet_length(verification_evidence) between 1 and 1048576),
 evidence_sha256 text generated always as (encode(sha256(verification_evidence),'hex')) stored,
 binding_envelope bytea not null check (octet_length(binding_envelope) between 1 and 16384),
 binding_sha256 text generated always as (encode(sha256(binding_envelope),'hex')) stored,
 recorded_at timestamptz not null default statement_timestamp(),
 foreign key(package_id,bundle_version,composition_sha256) references policy_bundle_version(package_id,version,composition_sha256),
 unique(opa_bundle_id,opa_bundle_version,environment),
 check (composition_sha256<>context_bundle_sha256 and composition_sha256<>archive_sha256 and context_bundle_sha256<>archive_sha256)
);
create function opa_artifact_binding_candidate_guard() returns trigger language plpgsql as $$
begin
 if convert_from(new.binding_envelope,'UTF8')::jsonb is distinct from jsonb_build_object(
  'schemaVersion',1,'purpose','opa-artifact-binding-candidate','artifactRef',new.artifact_ref,
  'packageId',new.package_id,'bundleVersion',new.bundle_version::text,'compositionSha256',new.composition_sha256,
  'opaBundleId',new.opa_bundle_id,'opaBundleVersion',new.opa_bundle_version,
  'contextBundleSha256',new.context_bundle_sha256,'archiveSha256',new.archive_sha256,
  'signingKeySha256',new.signing_key_sha256,'runtimeVersion',new.runtime_version,
  'environment',new.environment,'evidenceSha256',encode(sha256(new.verification_evidence),'hex'),'authority','NOT_VERIFIED')
 then raise exception 'OPA_ARTIFACT_ENVELOPE_MISMATCH' using errcode='23514'; end if;
 return new;
end $$;
create trigger opa_artifact_binding_candidate_guard before insert on opa_artifact_binding_candidate
 for each row execute function opa_artifact_binding_candidate_guard();
create trigger opa_artifact_binding_candidate_no_mutation before update or delete on opa_artifact_binding_candidate
 for each row execute function kernel_challenge_append_only();
create trigger opa_artifact_binding_candidate_no_truncate before truncate on opa_artifact_binding_candidate
 for each statement execute function kernel_challenge_append_only();
alter table opa_artifact_binding_candidate enable row level security;
revoke all on opa_artifact_binding_candidate from public;

insert into schema_entity(name,layer_id,primary_key,purpose,links) values
 ('opa_artifact_binding_candidate','processo','artifact_ref','Vínculo local candidato com artefato OPA externo; não ativa nem comprova assinatura.','package_id + bundle_version + composition_sha256 → policy_bundle_version')
on conflict(name) do nothing;
insert into schema_column(entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
 ('opa_artifact_binding_candidate','artifact_ref','texto',true,true,null,'Referência candidata do artefato externo, não registro remoto','texto',null),
 ('opa_artifact_binding_candidate','package_id','texto',true,false,'policy_bundle_version','Pacote de política','texto',null),
 ('opa_artifact_binding_candidate','bundle_version','bigint',true,false,'policy_bundle_version','Versão da composição','bigint',null),
 ('opa_artifact_binding_candidate','composition_sha256','texto',true,false,'policy_bundle_version','SHA256 dos bytes da composição','texto',null),
 ('opa_artifact_binding_candidate','opa_bundle_id','texto',true,false,null,'Identidade declarada do bundle OPA','texto',null),
 ('opa_artifact_binding_candidate','opa_bundle_version','texto',true,false,null,'Versão declarada do bundle OPA','texto',null),
 ('opa_artifact_binding_candidate','context_bundle_sha256','texto',true,false,null,'Digest contextual OPA, não hash de arquivo','texto',null),
 ('opa_artifact_binding_candidate','archive_sha256','texto',true,false,null,'Digest dos bytes do tar.gz assinado','texto',null),
 ('opa_artifact_binding_candidate','signing_key_sha256','texto',true,false,null,'Fingerprint SPKI da chave RS256 declarada','texto',null),
 ('opa_artifact_binding_candidate','runtime_version','texto',true,false,null,'Versão declarada do runtime OPA','texto',null),
 ('opa_artifact_binding_candidate','environment','texto',true,false,null,'Ambiente candidato','texto',null),
 ('opa_artifact_binding_candidate','verification_evidence','bytea',true,false,null,'Bytes de evidência declarada de verificação','bytea',null),
 ('opa_artifact_binding_candidate','evidence_sha256','texto',true,false,null,'Hash gerado da evidência','texto',null),
 ('opa_artifact_binding_candidate','binding_envelope','bytea',true,false,null,'Envelope JSON UTF8 do vínculo','bytea',null),
 ('opa_artifact_binding_candidate','binding_sha256','texto',true,false,null,'Hash gerado do vínculo','texto',null),
 ('opa_artifact_binding_candidate','recorded_at','timestamptz',true,false,null,'Registro, não ativação','timestamptz',null)
on conflict(entity,name) do nothing;
insert into data_specification(id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-'||entity||'-'||name,entity,name,definition,syntax,unit,required,'administrador',entity||'.'||name
from schema_column where entity='opa_artifact_binding_candidate'
on conflict(entity,characteristic) do nothing;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0141_opa_artifact_binding_candidate.sql','arquivo','migrations',false,false),
 ('pgtap/opa_artifact_binding_candidate.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.33.md','arquivo','docs',false,false),
 ('src/core/kernel/opa-artifact-proof.server.ts','arquivo','src',false,false),
 ('scripts/kernel-opa-artifact-proof.test.mjs','arquivo','scripts',false,false)
on conflict(path) do nothing;
