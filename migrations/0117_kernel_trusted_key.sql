-- Candidate trust registry. No production keys seeded, no grant to public.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table kernel_trusted_key (
  key_id text primary key check (length(trim(key_id)) between 1 and 256),
  public_pem text not null check (length(public_pem) between 1 and 512),
  fingerprint_sha256 text not null unique check (fingerprint_sha256 ~ '^[a-f0-9]{64}$'),
  actor_id text not null check (length(trim(actor_id)) > 0),
  bundle_id text not null check (length(trim(bundle_id)) > 0),
  bundle_sha256 text not null check (bundle_sha256 ~ '^[a-f0-9]{64}$'),
  environment text not null check (environment in ('planning','pilot','dev','test')),
  valid_from timestamptz not null,
  valid_until timestamptz not null,
  provisioned_by text not null check (length(trim(provisioned_by)) > 0),
  provisioned_at timestamptz not null default statement_timestamp(),
  revoked_at timestamptz,
  revoked_by text,
  revocation_reason text,
  check (valid_until > valid_from),
  check ((revoked_at is null and revoked_by is null and revocation_reason is null)
      or (revoked_at is not null and revoked_at >= provisioned_at and revoked_by is not null
          and length(trim(revoked_by)) > 0 and revocation_reason is not null and length(trim(revocation_reason)) > 0))
);

create function kernel_trusted_key_revoke_only() returns trigger language plpgsql as $$
begin
  if old.revoked_at is not null or new.revoked_at is null or
    (to_jsonb(new) - array['revoked_at','revoked_by','revocation_reason']) is distinct from
    (to_jsonb(old) - array['revoked_at','revoked_by','revocation_reason']) then
    raise exception 'KERNEL_KEY_REVOCATION_ONLY' using errcode = '55000';
  end if;
  return new;
end $$;
create trigger kernel_key_revoke_only before update on kernel_trusted_key
  for each row execute function kernel_trusted_key_revoke_only();
create trigger kernel_key_no_delete before delete on kernel_trusted_key
  for each row execute function kernel_challenge_append_only();
create trigger kernel_key_no_truncate before truncate on kernel_trusted_key
  for each statement execute function kernel_challenge_append_only();
revoke all on kernel_trusted_key from public;

-- Old candidate challenge rows have no independently established key provenance.
-- Do not invent legacy keys or validate this FK until existing rows are reconciled.
alter table kernel_policy_challenge add constraint kernel_challenge_trusted_key_fkey
  foreign key (key_id) references kernel_trusted_key(key_id) not valid;

insert into schema_entity (name,layer_id,primary_key,purpose,links) values
  ('kernel_trusted_key','processo','key_id','Registro de confiança candidato Ed25519. Sem chave privada.','')
on conflict (name) do nothing;
insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
  ('kernel_trusted_key', 'key_id', 'texto', true, true, null, 'Identificador imutável de chave', 'texto', null),
  ('kernel_trusted_key', 'public_pem', 'texto', true, false, null, 'Chave pública Ed25519 SPKI; nunca privada', 'PEM PUBLIC KEY', null),
  ('kernel_trusted_key', 'fingerprint_sha256', 'texto', true, false, null, 'Impressão digital do SPKI DER; única', '64 hex minúsculos', null),
  ('kernel_trusted_key', 'actor_id', 'texto', true, false, null, 'Autoridade que assina a decisão candidata', 'texto', null),
  ('kernel_trusted_key', 'bundle_id', 'texto', true, false, null, 'Identificador do bundle autorizado', 'texto', null),
  ('kernel_trusted_key', 'bundle_sha256', 'texto', true, false, null, 'Digest fixado do bundle autorizado', '64 hex minúsculos', null),
  ('kernel_trusted_key', 'environment', 'texto', true, false, null, 'Ambiente candidato permitido', 'planning, pilot, dev, test', null),
  ('kernel_trusted_key', 'valid_from', 'timestamptz', true, false, null, 'Início da validade', 'UTC', null),
  ('kernel_trusted_key', 'valid_until', 'timestamptz', true, false, null, 'Fim da validade exclusivo', 'UTC', null),
  ('kernel_trusted_key', 'provisioned_by', 'texto', true, false, null, 'Responsável pela provisão confiável', 'texto', null),
  ('kernel_trusted_key', 'provisioned_at', 'timestamptz', true, false, null, 'Instante de registro pelo banco', 'UTC', null),
  ('kernel_trusted_key', 'revoked_at', 'timestamptz', false, false, null, 'Instante de revogação definitiva', 'UTC', null),
  ('kernel_trusted_key', 'revoked_by', 'texto', false, false, null, 'Responsável pela revogação', 'texto', null),
  ('kernel_trusted_key', 'revocation_reason', 'texto', false, false, null, 'Justificativa de revogação', 'texto', null)
on conflict (entity,name) do nothing;
update schema_column set ref_entity='kernel_trusted_key', definition='Chave registrada; vínculos históricos pendentes de reconciliação'
where entity='kernel_policy_challenge' and name='key_id';
update schema_entity set links='order_id → kernel_order.id; key_id → kernel_trusted_key.key_id (FK NOT VALID)'
where name='kernel_policy_challenge';
insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-' || entity || '-' || name,entity,name,definition,syntax,unit,required,'administrador',entity || '.' || name
from schema_column where entity='kernel_trusted_key'
on conflict (entity,characteristic) do nothing;
