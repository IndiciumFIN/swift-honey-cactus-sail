-- Candidate-only policy snapshots and immutable bundle composition, not an OPA artifact or admission.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table policy_rule_version (
  package_id text not null,
  rule_id text not null,
  version bigint not null check (version >= 1),
  payload bytea not null check (octet_length(payload) between 1 and 1048576),
  sha256_hex text generated always as (encode(sha256(payload), 'hex')) stored,
  previous_version bigint,
  previous_sha256 text,
  recorded_at timestamptz not null default statement_timestamp(),
  primary key (package_id,rule_id,version),
  unique (package_id,rule_id,version,sha256_hex),
  foreign key (package_id,rule_id) references policy_rule(package_id,id),
  check ((version=1 and previous_version is null and previous_sha256 is null)
    or (version>1 and previous_version is not null and previous_version=version-1
      and previous_sha256 is not null and previous_sha256 ~ '^[a-f0-9]{64}$')),
  foreign key (package_id,rule_id,previous_version,previous_sha256)
    references policy_rule_version(package_id,rule_id,version,sha256_hex)
);

create table policy_bundle_version (
  package_id text not null references policy_package(id),
  version bigint not null check (version >= 1),
  -- exact UTF8 JSON bytes: array of [rule_id, decimal version as string, sha256].
  composition bytea not null check (octet_length(composition) between 1 and 1048576),
  composition_sha256 text generated always as (encode(sha256(composition), 'hex')) stored,
  previous_version bigint,
  previous_sha256 text,
  recorded_at timestamptz not null default statement_timestamp(),
  primary key (package_id,version),
  unique (package_id,version,composition_sha256),
  check ((version=1 and previous_version is null and previous_sha256 is null)
    or (version>1 and previous_version is not null and previous_version=version-1
      and previous_sha256 is not null and previous_sha256 ~ '^[a-f0-9]{64}$')),
  foreign key (package_id,previous_version,previous_sha256)
    references policy_bundle_version(package_id,version,composition_sha256)
);

create table policy_bundle_version_member (
  package_id text not null,
  bundle_version bigint not null,
  rule_id text not null,
  rule_version bigint not null,
  rule_sha256 text not null,
  primary key (package_id,bundle_version,rule_id),
  foreign key (package_id,bundle_version) references policy_bundle_version(package_id,version),
  foreign key (package_id,rule_id,rule_version,rule_sha256)
    references policy_rule_version(package_id,rule_id,version,sha256_hex)
);

-- Members are a relational projection of an immutable composition, never independently authored.
create function policy_bundle_member_guard() returns trigger language plpgsql as $$
begin
  if not exists (
    select 1 from public.policy_bundle_version b
    cross join lateral jsonb_array_elements(convert_from(b.composition,'UTF8')::jsonb) as m(item)
    where b.package_id=new.package_id and b.version=new.bundle_version
      and m.item=jsonb_build_array(new.rule_id,new.rule_version::text,new.rule_sha256)
  ) then
    raise exception 'POLICY_BUNDLE_MEMBER_NOT_IN_COMPOSITION' using errcode='23514';
  end if;
  return new;
end $$;
create trigger policy_bundle_member_guard before insert on policy_bundle_version_member
  for each row execute function policy_bundle_member_guard();

create function policy_bundle_materialize_members() returns trigger language plpgsql as $$
declare
  body jsonb;
  member jsonb;
begin
  body := convert_from(new.composition,'UTF8')::jsonb;
  if jsonb_typeof(body) is distinct from 'array' then
    raise exception 'POLICY_BUNDLE_INVALID_COMPOSITION' using errcode='23514';
  end if;
  if jsonb_array_length(body) not between 1 and 256 then
    raise exception 'POLICY_BUNDLE_INVALID_COMPOSITION' using errcode='23514';
  end if;
  for member in select value from jsonb_array_elements(body) loop
    if jsonb_typeof(member) is distinct from 'array' then
      raise exception 'POLICY_BUNDLE_INVALID_MEMBER' using errcode='23514';
    end if;
    if jsonb_array_length(member)<>3
      or jsonb_typeof(member->0) is distinct from 'string'
      or jsonb_typeof(member->1) is distinct from 'string'
      or jsonb_typeof(member->2) is distinct from 'string'
      or length(btrim(member->>0))=0
      or member->>1 !~ '^[1-9][0-9]{0,18}$'
      or member->>2 !~ '^[a-f0-9]{64}$' then
      raise exception 'POLICY_BUNDLE_INVALID_MEMBER' using errcode='23514';
    end if;
    insert into public.policy_bundle_version_member(package_id,bundle_version,rule_id,rule_version,rule_sha256)
    values (new.package_id,new.version,member->>0,(member->>1)::bigint,member->>2);
  end loop;
  return new;
end $$;
create trigger policy_bundle_materialize_members after insert on policy_bundle_version
  for each row execute function policy_bundle_materialize_members();

create table kernel_manifest_bundle_binding (
  order_id text not null,
  manifest_version bigint not null,
  manifest_sha256 text not null,
  package_id text not null,
  bundle_version bigint not null,
  composition_sha256 text not null,
  recorded_at timestamptz not null default statement_timestamp(),
  primary key (order_id,manifest_version),
  foreign key (order_id,manifest_version,manifest_sha256)
    references kernel_manifest_version(order_id,version,sha256_hex),
  foreign key (package_id,bundle_version,composition_sha256)
    references policy_bundle_version(package_id,version,composition_sha256)
);
-- One package composition per manifest version in this candidate; multi-package context remains HOLD.
create trigger policy_rule_version_no_mutation before update or delete on policy_rule_version
  for each row execute function kernel_challenge_append_only();
create trigger policy_rule_version_no_truncate before truncate on policy_rule_version
  for each statement execute function kernel_challenge_append_only();
alter table policy_rule_version enable row level security;
revoke all on policy_rule_version from public;
create trigger policy_bundle_version_no_mutation before update or delete on policy_bundle_version
  for each row execute function kernel_challenge_append_only();
create trigger policy_bundle_version_no_truncate before truncate on policy_bundle_version
  for each statement execute function kernel_challenge_append_only();
alter table policy_bundle_version enable row level security;
revoke all on policy_bundle_version from public;
create trigger policy_bundle_version_member_no_mutation before update or delete on policy_bundle_version_member
  for each row execute function kernel_challenge_append_only();
create trigger policy_bundle_version_member_no_truncate before truncate on policy_bundle_version_member
  for each statement execute function kernel_challenge_append_only();
alter table policy_bundle_version_member enable row level security;
revoke all on policy_bundle_version_member from public;
create trigger kernel_manifest_bundle_binding_no_mutation before update or delete on kernel_manifest_bundle_binding
  for each row execute function kernel_challenge_append_only();
create trigger kernel_manifest_bundle_binding_no_truncate before truncate on kernel_manifest_bundle_binding
  for each statement execute function kernel_challenge_append_only();
alter table kernel_manifest_bundle_binding enable row level security;
revoke all on kernel_manifest_bundle_binding from public;
-- No operational grants, seeds, backfill, OPA runtime activation, or legacy rule changes.
revoke all on function policy_bundle_member_guard(), policy_bundle_materialize_members() from public;

insert into schema_entity (name,layer_id,primary_key,purpose,links) values
 ('policy_rule_version','processo','package_id + rule_id + version','Versão candidata de regra existente; bytes exatos.','package_id + rule_id → policy_rule; predecessor → policy_rule_version'),
 ('policy_bundle_version','processo','package_id + version','Composição imutável candidata; não é arquivo OPA nem digest contextual.','package_id → policy_package; predecessor → policy_bundle_version'),
 ('policy_bundle_version_member','processo','package_id + bundle_version + rule_id','Projeção relacional obrigatória da composição.','package_id + bundle_version → policy_bundle_version; rule + version + hash → policy_rule_version'),
 ('kernel_manifest_bundle_binding','processo','order_id + manifest_version','Vínculo candidato entre manifesto e composição; não admite.','manifest version + hash → kernel_manifest_version; bundle version + hash → policy_bundle_version')
on conflict(name) do nothing;
insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
 ('policy_rule_version','package_id','texto',true,true,'policy_rule','Pacote de origem','texto',null),
 ('policy_rule_version','rule_id','texto',true,true,'policy_rule','Regra de origem','texto',null),
 ('policy_rule_version','version','bigint',true,true,null,'Versão sequencial','inteiro positivo',null),
 ('policy_rule_version','payload','bytea',true,false,null,'Bytes exatos da regra candidata','bytea',null),
 ('policy_rule_version','sha256_hex','texto',true,false,null,'SHA-256 gerado dos bytes','64 hex minúsculos',null),
 ('policy_rule_version','previous_version','bigint',false,false,'policy_rule_version','Versão anterior','inteiro positivo',null),
 ('policy_rule_version','previous_sha256','texto',false,false,'policy_rule_version','Digest do predecessor','64 hex minúsculos',null),
 ('policy_rule_version','recorded_at','timestamptz',true,false,null,'Instante de registro','timestamptz',null),
 ('policy_bundle_version','package_id','texto',true,true,'policy_package','Pacote de origem','texto',null),
 ('policy_bundle_version','version','bigint',true,true,null,'Versão sequencial','inteiro positivo',null),
 ('policy_bundle_version','composition','bytea',true,false,null,'JSON UTF8 de triplas regra versão hash','bytea',null),
 ('policy_bundle_version','composition_sha256','texto',true,false,null,'SHA-256 dos bytes da composição','64 hex minúsculos',null),
 ('policy_bundle_version','previous_version','bigint',false,false,'policy_bundle_version','Versão anterior','inteiro positivo',null),
 ('policy_bundle_version','previous_sha256','texto',false,false,'policy_bundle_version','Digest do predecessor','64 hex minúsculos',null),
 ('policy_bundle_version','recorded_at','timestamptz',true,false,null,'Instante de registro','timestamptz',null),
 ('policy_bundle_version_member','package_id','texto',true,true,'policy_bundle_version','Pacote da composição','texto',null),
 ('policy_bundle_version_member','bundle_version','bigint',true,true,'policy_bundle_version','Versão da composição','inteiro positivo',null),
 ('policy_bundle_version_member','rule_id','texto',true,true,'policy_rule_version','Identidade da regra','texto',null),
 ('policy_bundle_version_member','rule_version','bigint',true,false,'policy_rule_version','Versão da regra','inteiro positivo',null),
 ('policy_bundle_version_member','rule_sha256','texto',true,false,'policy_rule_version','Digest da regra','64 hex minúsculos',null),
 ('kernel_manifest_bundle_binding','order_id','texto',true,true,'kernel_manifest_version','Ordem do manifesto','texto',null),
 ('kernel_manifest_bundle_binding','manifest_version','bigint',true,true,'kernel_manifest_version','Versão do manifesto','inteiro positivo',null),
 ('kernel_manifest_bundle_binding','manifest_sha256','texto',true,false,'kernel_manifest_version','Digest do manifesto','64 hex minúsculos',null),
 ('kernel_manifest_bundle_binding','package_id','texto',true,false,'policy_bundle_version','Pacote candidato','texto',null),
 ('kernel_manifest_bundle_binding','bundle_version','bigint',true,false,'policy_bundle_version','Versão da composição','inteiro positivo',null),
 ('kernel_manifest_bundle_binding','composition_sha256','texto',true,false,'policy_bundle_version','Digest da composição','64 hex minúsculos',null),
 ('kernel_manifest_bundle_binding','recorded_at','timestamptz',true,false,null,'Instante de registro','timestamptz',null)
on conflict(entity,name) do nothing;
insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-' || entity || '-' || name,entity,name,definition,syntax,unit,required,'administrador',entity || '.' || name
from schema_column where entity in ('policy_rule_version','policy_bundle_version','policy_bundle_version_member','kernel_manifest_bundle_binding')
on conflict(entity,characteristic) do nothing;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0131_policy_bundle_version.sql','arquivo','migrations',false,false),
 ('pgtap/policy_bundle_version.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.23.md','arquivo','docs',false,false)
on conflict(path) do nothing;
