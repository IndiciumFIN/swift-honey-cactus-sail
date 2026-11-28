-- Candidate-only validator versions and evidence. No execution or authority grants.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table kernel_validator_version (
  order_id text not null,
  validator_id text not null,
  version bigint not null check (version >= 1),
  definition bytea not null check (octet_length(definition) between 1 and 1048576),
  sha256_hex text generated always as (encode(sha256(definition),'hex')) stored,
  previous_version bigint,
  previous_sha256 text,
  recorded_at timestamptz not null default statement_timestamp(),
  primary key (order_id,validator_id,version),
  unique (order_id,validator_id,version,sha256_hex),
  foreign key (order_id,validator_id) references kernel_validator(order_id,id),
  check ((version=1 and previous_version is null and previous_sha256 is null)
    or (version>1 and previous_version is not null and previous_version=version-1
      and previous_sha256 is not null and previous_sha256 ~ '^[a-f0-9]{64}$')),
  foreign key (order_id,validator_id,previous_version,previous_sha256)
    references kernel_validator_version(order_id,validator_id,version,sha256_hex)
);

create table kernel_validator_run_evidence (
  run_id text primary key check (length(btrim(run_id)) between 1 and 256 and run_id=btrim(run_id)),
  order_id text not null,
  validator_id text not null,
  validator_version bigint not null,
  validator_sha256 text not null,
  manifest_version bigint not null,
  manifest_sha256 text not null,
  package_id text not null,
  bundle_version bigint not null,
  composition_sha256 text not null,
  environment text not null check (environment in ('planning','pilot','dev','test')),
  executor_ref text not null check (length(btrim(executor_ref)) between 1 and 256),
  started_at timestamptz not null,
  finished_at timestamptz not null,
  outcome text not null check (outcome in ('PASS','FAIL','HOLD','ERROR')),
  parameters bytea not null check (octet_length(parameters) <= 1048576),
  parameters_sha256 text generated always as (encode(sha256(parameters),'hex')) stored,
  result_payload bytea not null check (octet_length(result_payload) between 1 and 1048576),
  result_sha256 text generated always as (encode(sha256(result_payload),'hex')) stored,
  envelope bytea not null check (octet_length(envelope) between 1 and 1048576),
  evidence_sha256 text generated always as (encode(sha256(envelope),'hex')) stored,
  recorded_at timestamptz not null default statement_timestamp(),
  check (isfinite(started_at) and isfinite(finished_at) and finished_at >= started_at),
  foreign key (order_id,validator_id,validator_version,validator_sha256)
    references kernel_validator_version(order_id,validator_id,version,sha256_hex),
  foreign key (order_id,manifest_version) references kernel_manifest_bundle_binding(order_id,manifest_version)
);

-- Verify the exact immutable binding and the entire envelope's semantic projection.
-- Byte digest is computed by PostgreSQL; this does not authenticate the executor or outcome.
create function kernel_validator_evidence_guard() returns trigger language plpgsql as $$
declare
  expected jsonb;
begin
  if not exists (select 1 from public.kernel_manifest_bundle_binding b
    where b.order_id=new.order_id and b.manifest_version=new.manifest_version
      and b.manifest_sha256=new.manifest_sha256 and b.package_id=new.package_id
      and b.bundle_version=new.bundle_version and b.composition_sha256=new.composition_sha256) then
    raise exception 'VALIDATOR_CONTEXT_BINDING_MISMATCH' using errcode='23514';
  end if;
  expected := jsonb_build_object(
    'schemaVersion',1,'runId',new.run_id,'orderId',new.order_id,
    'validatorId',new.validator_id,'validatorVersion',new.validator_version::text,'validatorSha256',new.validator_sha256,
    'manifestVersion',new.manifest_version::text,'manifestSha256',new.manifest_sha256,
    'packageId',new.package_id,'bundleVersion',new.bundle_version::text,'compositionSha256',new.composition_sha256,
    'environment',new.environment,'executorRef',new.executor_ref,
    'startedAt',to_char(new.started_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'finishedAt',to_char(new.finished_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'outcome',new.outcome,'parametersSha256',encode(sha256(new.parameters),'hex'),
    'resultSha256',encode(sha256(new.result_payload),'hex'));
  if convert_from(new.envelope,'UTF8')::jsonb is distinct from expected then
    raise exception 'VALIDATOR_EVIDENCE_ENVELOPE_MISMATCH' using errcode='23514';
  end if;
  return new;
end $$;
create trigger kernel_validator_evidence_guard before insert on kernel_validator_run_evidence
  for each row execute function kernel_validator_evidence_guard();
revoke all on function kernel_validator_evidence_guard() from public;

create trigger kernel_validator_version_no_mutation before update or delete on kernel_validator_version
  for each row execute function kernel_challenge_append_only();
create trigger kernel_validator_version_no_truncate before truncate on kernel_validator_version
  for each statement execute function kernel_challenge_append_only();
alter table kernel_validator_version enable row level security;
revoke all on kernel_validator_version from public;
create trigger kernel_validator_run_evidence_no_mutation before update or delete on kernel_validator_run_evidence
  for each row execute function kernel_challenge_append_only();
create trigger kernel_validator_run_evidence_no_truncate before truncate on kernel_validator_run_evidence
  for each statement execute function kernel_challenge_append_only();
alter table kernel_validator_run_evidence enable row level security;
revoke all on kernel_validator_run_evidence from public;
-- No backfill from legacy boolean passed; no operational grants or admission.
insert into schema_entity (name,layer_id,primary_key,purpose,links) values
 ('kernel_validator_version','processo','order_id + validator_id + version','Definição imutável candidata do validador existente.','order_id + validator_id → kernel_validator; predecessor → kernel_validator_version'),
 ('kernel_validator_run_evidence','processo','run_id','Evidência candidata de execução vinculada ao contexto; sem autenticação.','validator version + hash → kernel_validator_version; manifest binding → kernel_manifest_bundle_binding')
on conflict(name) do nothing;
insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
 ('kernel_validator_version','order_id','texto',true,true,'kernel_validator','Ordem do validador','texto',null),
 ('kernel_validator_version','validator_id','texto',true,true,'kernel_validator','Identidade legada','texto',null),
 ('kernel_validator_version','version','bigint',true,true,null,'Versão sequencial','bigint',null),
 ('kernel_validator_version','definition','bytea',true,false,null,'Bytes da definição candidata','bytea',null),
 ('kernel_validator_version','sha256_hex','texto',true,false,null,'Digest gerado da definição','64 hex minúsculos',null),
 ('kernel_validator_version','previous_version','bigint',false,false,'kernel_validator_version','Versão anterior','bigint',null),
 ('kernel_validator_version','previous_sha256','texto',false,false,'kernel_validator_version','Hash anterior','64 hex minúsculos',null),
 ('kernel_validator_version','recorded_at','timestamptz',true,false,null,'Instante de registro','timestamptz',null),
 ('kernel_validator_run_evidence','run_id','texto',true,true,null,'Identidade única da execução declarada','texto',null),
 ('kernel_validator_run_evidence','order_id','texto',true,false,'kernel_validator_version','Ordem','texto',null),
 ('kernel_validator_run_evidence','validator_id','texto',true,false,'kernel_validator_version','Validador','texto',null),
 ('kernel_validator_run_evidence','validator_version','bigint',true,false,'kernel_validator_version','Versão exata','bigint',null),
 ('kernel_validator_run_evidence','validator_sha256','texto',true,false,'kernel_validator_version','Hash exato','64 hex minúsculos',null),
 ('kernel_validator_run_evidence','manifest_version','bigint',true,false,'kernel_manifest_bundle_binding','Versão do manifesto','bigint',null),
 ('kernel_validator_run_evidence','manifest_sha256','texto',true,false,'kernel_manifest_bundle_binding','Hash do manifesto','64 hex minúsculos',null),
 ('kernel_validator_run_evidence','package_id','texto',true,false,'kernel_manifest_bundle_binding','Pacote','texto',null),
 ('kernel_validator_run_evidence','bundle_version','bigint',true,false,'kernel_manifest_bundle_binding','Versão da composição','bigint',null),
 ('kernel_validator_run_evidence','composition_sha256','texto',true,false,'kernel_manifest_bundle_binding','Hash da composição','64 hex minúsculos',null),
 ('kernel_validator_run_evidence','environment','texto',true,false,null,'Ambiente candidato','texto',null),
 ('kernel_validator_run_evidence','executor_ref','texto',true,false,null,'Executor declarado, não autenticado','texto',null),
 ('kernel_validator_run_evidence','started_at','timestamptz',true,false,null,'Início declarado','timestamptz',null),
 ('kernel_validator_run_evidence','finished_at','timestamptz',true,false,null,'Fim declarado','timestamptz',null),
 ('kernel_validator_run_evidence','outcome','texto',true,false,null,'Resultado declarado','texto',null),
 ('kernel_validator_run_evidence','parameters','bytea',true,false,null,'Parâmetros exatos','bytea',null),
 ('kernel_validator_run_evidence','parameters_sha256','texto',true,false,null,'Digest de parâmetros','64 hex minúsculos',null),
 ('kernel_validator_run_evidence','result_payload','bytea',true,false,null,'Resultado bruto','bytea',null),
 ('kernel_validator_run_evidence','result_sha256','texto',true,false,null,'Digest de resultado','64 hex minúsculos',null),
 ('kernel_validator_run_evidence','envelope','bytea',true,false,null,'Envelope JSON UTF8 vinculado aos campos','bytea',null),
 ('kernel_validator_run_evidence','evidence_sha256','texto',true,false,null,'Digest de bytes exatos do envelope','64 hex minúsculos',null),
 ('kernel_validator_run_evidence','recorded_at','timestamptz',true,false,null,'Instante de registro','timestamptz',null)
on conflict(entity,name) do nothing;
insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-' || entity || '-' || name,entity,name,definition,syntax,unit,required,'administrador',entity || '.' || name
from schema_column where entity in ('kernel_validator_version','kernel_validator_run_evidence')
on conflict(entity,characteristic) do nothing;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0132_kernel_validator_evidence.sql','arquivo','migrations',false,false),
 ('pgtap/kernel_validator_evidence.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.24.md','arquivo','docs',false,false)
on conflict(path) do nothing;
