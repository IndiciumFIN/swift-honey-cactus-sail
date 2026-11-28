-- Candidate-only immutable extension of kernel_manifest. No historical backfill.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table kernel_manifest_version (
  order_id text not null references kernel_manifest(order_id),
  manifest_id text generated always as ('urn:ce:kernel:manifest:' || order_id) stored,
  version integer not null check (version >= 1),
  payload bytea not null check (octet_length(payload) between 1 and 1048576),
  sha256_hex text generated always as (encode(sha256(payload), 'hex')) stored,
  previous_version integer,
  previous_sha256 text,
  recorded_at timestamptz not null default statement_timestamp(),
  primary key (order_id,version),
  unique (order_id,version,sha256_hex),
  constraint kernel_manifest_version_order_shape check (
    length(order_id) between 1 and 200 and order_id = btrim(order_id) and order_id !~ '[[:cntrl:]]'
  ),
  constraint kernel_manifest_version_lineage_shape check (
    (version = 1 and previous_version is null and previous_sha256 is null)
    or (version > 1 and previous_version is not null and previous_version = version - 1
      and previous_sha256 is not null and previous_sha256 ~ '^[a-f0-9]{64}$')
  ),
  constraint kernel_manifest_version_predecessor_fkey
    foreign key (order_id,previous_version,previous_sha256)
    references kernel_manifest_version(order_id,version,sha256_hex)
);
create trigger kernel_manifest_version_no_mutation before update or delete on kernel_manifest_version
  for each row execute function kernel_challenge_append_only();
create trigger kernel_manifest_version_no_truncate before truncate on kernel_manifest_version
  for each statement execute function kernel_challenge_append_only();
alter table kernel_manifest_version enable row level security;
revoke all on kernel_manifest_version from public;
-- No service grants, insert policy, approval transition or resolver integration.

insert into schema_entity (name,layer_id,primary_key,purpose,links) values
  ('kernel_manifest_version','processo','order_id + version','Versão imutável candidata do manifesto legado, sem admissão.','order_id → kernel_manifest.order_id; predecessor → kernel_manifest_version')
on conflict (name) do nothing;
insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
  ('kernel_manifest_version','order_id','texto',true,true,'kernel_manifest','Identidade do manifesto legado, não equivalência com PMO.','texto 1-200',null),
  ('kernel_manifest_version','manifest_id','texto',true,false,null,'Identidade derivada e estável por ordem Kernel.','urn:ce:kernel:manifest:<order_id>',null),
  ('kernel_manifest_version','version','inteiro',true,true,null,'Versão sequencial sem lacunas.','inteiro positivo',null),
  ('kernel_manifest_version','payload','bytea',true,false,null,'Bytes exatos do manifesto candidato, sem interpretação semântica.','1 a 1048576 bytes','byte'),
  ('kernel_manifest_version','sha256_hex','texto',true,false,null,'SHA-256 gerado dos bytes exatos, não uma assinatura.','64 hex minúsculos',null),
  ('kernel_manifest_version','previous_version','inteiro',false,false,'kernel_manifest_version','Versão imediatamente anterior da mesma ordem.','version - 1 ou nulo',null),
  ('kernel_manifest_version','previous_sha256','texto',false,false,'kernel_manifest_version','Digest fixado do predecessor da mesma ordem.','64 hex minúsculos ou nulo',null),
  ('kernel_manifest_version','recorded_at','timestamptz',true,false,null,'Instante de registro, não aprovação.','UTC',null)
on conflict (entity,name) do nothing;
insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-' || entity || '-' || name,entity,name,definition,syntax,unit,required,'administrador',entity || '.' || name
from schema_column where entity='kernel_manifest_version'
on conflict (entity,characteristic) do nothing;

insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
  ('migrations/0130_kernel_manifest_version.sql','arquivo','migrations',false,false),
  ('pgtap/kernel_manifest_version.sql','arquivo','pgtap',false,false),
  ('src/core/kernel/manifest-version.server.ts','arquivo','src',false,false),
  ('scripts/kernel-manifest-version.test.mjs','arquivo','scripts',false,false),
  ('docs/versionamento/0.1.0-candidate.22.md','arquivo','docs',false,false)
on conflict(path) do nothing;
