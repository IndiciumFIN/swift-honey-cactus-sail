-- Candidate-only challenge ledger. No publication, no mutation of kernel_order/manifest.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table kernel_policy_challenge (
  nonce text primary key check (nonce ~ '^[a-f0-9]{64}$'),
  order_id text not null references kernel_order(id),
  decision_id text not null unique check (length(trim(decision_id)) > 0),
  context_sha256 text not null check (context_sha256 ~ '^[a-f0-9]{64}$'),
  key_id text not null check (length(trim(key_id)) > 0),
  owner_id text not null,
  approver_id text not null,
  issued_at timestamptz not null,
  expires_at timestamptz not null,
  check (owner_id <> approver_id and lower(owner_id) <> 'kernel' and lower(approver_id) <> 'kernel'),
  check (expires_at > issued_at and expires_at <= issued_at + interval '5 minutes')
);
create index kernel_policy_challenge_order_idx on kernel_policy_challenge(order_id);

create table kernel_policy_challenge_event (
  nonce text primary key references kernel_policy_challenge(nonce),
  kind text not null check (kind in ('consumed','revoked')),
  occurred_at timestamptz not null default statement_timestamp(),
  actor_id text not null check (length(trim(actor_id)) > 0),
  envelope_sha256 text check (envelope_sha256 ~ '^[a-f0-9]{64}$'),
  signature_base64 text check (signature_base64 ~ '^[A-Za-z0-9+/]{86}==$'),
  envelope jsonb,
  check (
    (kind = 'consumed' and envelope_sha256 is not null and signature_base64 is not null and envelope is not null and jsonb_typeof(envelope) = 'object')
    or (kind = 'revoked' and envelope_sha256 is null and signature_base64 is null and envelope is null)
  )
);

create function kernel_challenge_append_only() returns trigger language plpgsql as $$
begin
  raise exception 'KERNEL_CHALLENGE_APPEND_ONLY' using errcode = '55000';
end $$;
create trigger kernel_challenge_no_mutation before update or delete on kernel_policy_challenge
  for each row execute function kernel_challenge_append_only();
create trigger kernel_challenge_no_truncate before truncate on kernel_policy_challenge
  for each statement execute function kernel_challenge_append_only();
create trigger kernel_challenge_event_no_mutation before update or delete on kernel_policy_challenge_event
  for each row execute function kernel_challenge_append_only();
create trigger kernel_challenge_event_no_truncate before truncate on kernel_policy_challenge_event
  for each statement execute function kernel_challenge_append_only();
revoke all on kernel_policy_challenge, kernel_policy_challenge_event from public;

insert into schema_entity (name,layer_id,primary_key,purpose,links) values
  ('kernel_policy_challenge','processo','nonce','Desafio candidato V2, sem autoridade de execução.','order_id → kernel_order.id'),
  ('kernel_policy_challenge_event','processo','nonce','Evento terminal único, consumo ou revogação.','nonce → kernel_policy_challenge.nonce')
on conflict (name) do nothing;

insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
  ('kernel_policy_challenge', 'nonce', 'texto', true, true, null, 'Desafio aleatório de uso único', '64 hex minúsculos', null),
  ('kernel_policy_challenge', 'order_id', 'texto', true, false, 'kernel_order', 'Ordem vinculada', 'id de kernel_order', null),
  ('kernel_policy_challenge', 'decision_id', 'texto', true, false, null, 'Identificador único da decisão candidata', 'texto', null),
  ('kernel_policy_challenge', 'context_sha256', 'texto', true, false, null, 'Digest do contexto V2', '64 hex minúsculos', null),
  ('kernel_policy_challenge', 'key_id', 'texto', true, false, null, 'Identificador da chave fixada', 'texto', null),
  ('kernel_policy_challenge', 'owner_id', 'texto', true, false, null, 'Autor no instante da emissão', 'texto', null),
  ('kernel_policy_challenge', 'approver_id', 'texto', true, false, null, 'Revisor no instante da emissão', 'texto', null),
  ('kernel_policy_challenge', 'issued_at', 'timestamptz', true, false, null, 'Emissão do desafio', 'UTC', null),
  ('kernel_policy_challenge', 'expires_at', 'timestamptz', true, false, null, 'Expiração máxima de cinco minutos', 'UTC', null),
  ('kernel_policy_challenge_event', 'nonce', 'texto', true, true, 'kernel_policy_challenge', 'Desafio; um único evento terminal', '64 hex minúsculos', null),
  ('kernel_policy_challenge_event', 'kind', 'texto', true, false, null, 'Consumo ou revogação', 'consumed, revoked', null),
  ('kernel_policy_challenge_event', 'occurred_at', 'timestamptz', true, false, null, 'Registro de evento pelo banco', 'UTC', null),
  ('kernel_policy_challenge_event', 'actor_id', 'texto', true, false, null, 'Ator verificado pelo serviço servidor', 'texto', null),
  ('kernel_policy_challenge_event', 'envelope_sha256', 'texto', false, false, null, 'Hash do envelope Ed25519 consumido', '64 hex minúsculos', null),
  ('kernel_policy_challenge_event', 'signature_base64', 'texto', false, false, null, 'Assinatura Ed25519 consumida', 'base64 de 64 bytes', null),
  ('kernel_policy_challenge_event', 'envelope', 'jsonb', false, false, null, 'Envelope assinado; ausente na revogação', 'objeto JSON', null)
on conflict (entity,name) do nothing;

insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-' || entity || '-' || name, entity,name,definition,syntax,unit,required,'administrador',entity || '.' || name
from schema_column where entity in ('kernel_policy_challenge','kernel_policy_challenge_event')
on conflict (entity,characteristic) do nothing;
