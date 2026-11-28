-- Candidate OPA correlation. Legacy events retain NULL, never backfill guessed IDs.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

alter table kernel_policy_challenge_event add column opa_decision_id text;
alter table kernel_policy_challenge_event add column opa_context_sha256 text;
alter table kernel_policy_challenge_event add constraint kernel_event_opa_correlation_shape check (
  (opa_decision_id is null and opa_context_sha256 is null)
  or (kind='consumed' and opa_decision_id is not null and opa_context_sha256 is not null
    and length(trim(opa_decision_id)) between 1 and 256
    and opa_decision_id=trim(opa_decision_id)
    and opa_context_sha256 ~ '^[a-f0-9]{64}$')
) not valid;

-- Global native ID uniqueness is a conservative candidate constraint.
-- Do not build an index over the existing history in this migration.
-- A separate reconciliation/concurrent index plan is required before release.

create function kernel_event_check_opa_context() returns trigger language plpgsql as $$
begin
  if new.opa_decision_id is not null and not exists (
    select 1 from public.kernel_policy_challenge c
    where c.nonce=new.nonce and c.context_sha256=new.opa_context_sha256
  ) then
    raise exception 'KERNEL_OPA_CONTEXT_MISMATCH' using errcode='23514';
  end if;
  return new;
end $$;
create trigger kernel_event_opa_context before insert on kernel_policy_challenge_event
  for each row execute function kernel_event_check_opa_context();
grant insert (opa_decision_id,opa_context_sha256) on kernel_policy_challenge_event to ce_kernel_verifier;

insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
  ('kernel_policy_challenge_event','opa_decision_id','texto',false,false,null,'ID nativo OPA; nulo para evidência legada ou revogação','texto até 256 caracteres',null),
  ('kernel_policy_challenge_event','opa_context_sha256','texto',false,false,null,'Digest contextual correlacionado pelo PEP com decisão OPA','64 hex minúsculos',null)
on conflict (entity,name) do nothing;
insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-' || entity || '-' || name,entity,name,definition,syntax,unit,required,'administrador',entity || '.' || name
from schema_column where entity='kernel_policy_challenge_event' and name in ('opa_decision_id','opa_context_sha256')
on conflict (entity,characteristic) do nothing;
