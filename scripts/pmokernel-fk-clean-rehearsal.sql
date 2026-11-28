\set ON_ERROR_STOP on
-- Full root schema in disposable PostgreSQL. Referential proof only, not trust provenance.
begin;
set local lock_timeout='3s';
set local statement_timeout='15s';
do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='public.kernel_policy_challenge'::regclass and conname='kernel_challenge_trusted_key_fkey' and not convalidated) then raise exception 'EXPECTED_NOT_VALID'; end if;
 if exists(select 1 from public.kernel_policy_challenge c left join public.kernel_trusted_key k on k.key_id=c.key_id where k.key_id is null) then raise exception 'UNEXPECTED_ORPHAN_IN_CLEAN_FIXTURE'; end if;
end $$;
insert into public.kernel_order(id,title) values ('fk-clean-fixture','Synthetic referential proof only');
insert into public.kernel_trusted_key(key_id,public_pem,fingerprint_sha256,actor_id,bundle_id,bundle_sha256,environment,valid_from,valid_until,provisioned_by)
values ('fk-clean-key','SYNTHETIC NON-CRYPTOGRAPHIC FIXTURE',repeat('c',64),'fixture-actor','fixture-bundle',repeat('d',64),'test','2026-01-01 00:00:00+00','2026-01-02 00:00:00+00','fixture-provisioner');
insert into public.kernel_policy_challenge(nonce,order_id,decision_id,context_sha256,key_id,owner_id,approver_id,issued_at,expires_at)
values (repeat('e',64),'fk-clean-fixture','fk-clean-decision',repeat('f',64),'fk-clean-key','fixture-owner','fixture-reviewer','2026-01-01 00:00:00+00','2026-01-01 00:01:00+00');
do $$
begin
 begin
  insert into public.kernel_policy_challenge(nonce,order_id,decision_id,context_sha256,key_id,owner_id,approver_id,issued_at,expires_at)
  values (repeat('1',64),'fk-clean-fixture','fk-clean-deny',repeat('f',64),'fk-nonexistent','fixture-owner','fixture-reviewer','2026-01-01 00:00:00+00','2026-01-01 00:01:00+00');
  raise exception 'NEW_ORPHAN_ACCEPTED';
 exception when foreign_key_violation then null;
 end;
end $$;
alter table public.kernel_policy_challenge validate constraint kernel_challenge_trusted_key_fkey;
do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='public.kernel_policy_challenge'::regclass and conname='kernel_challenge_trusted_key_fkey' and convalidated) then raise exception 'VALIDATION_FAILED'; end if;
 if not exists(select 1 from public.kernel_policy_challenge where nonce=repeat('e',64) and key_id='fk-clean-key') then raise exception 'FIXTURE_LOST'; end if;
end $$;
select 'PASS_FK_CLEAN_VALIDATION_SYNTHETIC_ONLY' as evidence;
rollback;
do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='public.kernel_policy_challenge'::regclass and conname='kernel_challenge_trusted_key_fkey' and not convalidated) then raise exception 'FK_ROLLBACK_FAILED'; end if;
 if exists(select 1 from public.kernel_trusted_key where key_id='fk-clean-key') then raise exception 'FIXTURE_ROLLBACK_FAILED'; end if;
end $$;
select 'PASS_FK_VALIDATION_ROLLBACK_HOLD' as evidence;
