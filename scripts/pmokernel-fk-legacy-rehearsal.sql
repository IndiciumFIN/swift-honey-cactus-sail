\set ON_ERROR_STOP on
-- Actual 0115 -> seeded legacy row -> 0117 transition in second disposable database.
begin;
set local lock_timeout='3s';
set local statement_timeout='15s';
do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='public.kernel_policy_challenge'::regclass and conname='kernel_challenge_trusted_key_fkey' and not convalidated) then raise exception 'EXPECTED_LEGACY_NOT_VALID'; end if;
 if (select count(*) from public.kernel_policy_challenge c left join public.kernel_trusted_key k on k.key_id=c.key_id where k.key_id is null)<>1 then raise exception 'LEGACY_POPULATION_DRIFT'; end if;
 begin
  alter table public.kernel_policy_challenge validate constraint kernel_challenge_trusted_key_fkey;
  raise exception 'LEGACY_ORPHAN_VALIDATED';
 exception when foreign_key_violation then null;
 end;
 begin
  insert into public.kernel_policy_challenge(nonce,order_id,decision_id,context_sha256,key_id,owner_id,approver_id,issued_at,expires_at)
  values (repeat('2',64),'fk-legacy-fixture','fk-legacy-deny',repeat('b',64),'fk-legacy-missing-key','fixture-owner','fixture-reviewer','2026-01-01 00:00:00+00','2026-01-01 00:01:00+00');
  raise exception 'NEW_ORPHAN_ACCEPTED';
 exception when foreign_key_violation then null;
 end;
 if not exists(select 1 from public.kernel_policy_challenge where nonce=repeat('a',64) and key_id='fk-legacy-missing-key') then raise exception 'LEGACY_ROW_CHANGED'; end if;
 if not exists(select 1 from pg_constraint where conrelid='public.kernel_policy_challenge'::regclass and conname='kernel_challenge_trusted_key_fkey' and not convalidated) then raise exception 'LEGACY_STATE_CHANGED'; end if;
end $$;
select 'PASS_FK_LEGACY_ORPHAN_DENIED_PRESERVED_HOLD' as evidence;
rollback;
