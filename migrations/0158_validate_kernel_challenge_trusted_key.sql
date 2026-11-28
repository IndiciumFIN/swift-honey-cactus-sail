-- Forward-only candidate correction. Referential integrity is not key provenance.
-- No remote release, no invented keys, no business row mutation, no historic rewrite.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
do $$
declare fk_count integer; orphan_count bigint;
begin
 select count(*) into fk_count from pg_constraint c
 where c.conrelid='public.kernel_policy_challenge'::regclass
   and c.confrelid='public.kernel_trusted_key'::regclass
   and c.conname='kernel_challenge_trusted_key_fkey' and c.contype='f'
   and c.conkey=array[(select attnum from pg_attribute where attrelid=c.conrelid and attname='key_id' and not attisdropped)]::smallint[]
   and c.confkey=array[(select attnum from pg_attribute where attrelid=c.confrelid and attname='key_id' and not attisdropped)]::smallint[];
 if fk_count<>1 then raise exception 'TRUSTED_KEY_FK_SHAPE_DRIFT'; end if;
 select count(*) into orphan_count from public.kernel_policy_challenge c
 left join public.kernel_trusted_key k on k.key_id=c.key_id where k.key_id is null;
 if orphan_count<>0 then raise exception 'TRUSTED_KEY_FK_ORPHANS_HOLD: %',orphan_count using errcode='23503'; end if;
end $$;
-- PostgreSQL validates existing rows; concurrent new references remain enforced.
alter table public.kernel_policy_challenge validate constraint kernel_challenge_trusted_key_fkey;
do $$
declare updated integer; physical integer; validated integer;
begin
 select count(*),count(*) filter(where c.convalidated) into physical,validated
 from pg_constraint c join pg_class t on t.oid=c.conrelid join pg_namespace n on n.oid=t.relnamespace
 where c.contype='f' and n.nspname='public' and t.relkind in ('r','p');
 if physical<>187 or validated<>187 then raise exception 'FK_CENSUS_HOLD: physical %, validated %',physical,validated; end if;
 update public.schema_entity set links='order_id → kernel_order.id; key_id → kernel_trusted_key.key_id (FK validada no catálogo candidato; proveniência histórica não verificada)'
 where name='kernel_policy_challenge' and links='order_id → kernel_order.id; key_id → kernel_trusted_key.key_id (FK NOT VALID)';
 get diagnostics updated=row_count;
 if updated<>1 then raise exception 'TRUSTED_KEY_FK_DICTIONARY_DRIFT'; end if;
end $$;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0158_validate_kernel_challenge_trusted_key.sql','arquivo','migrations',false,false),
 ('registers/governance/pmokernel-fk-closure.candidate.38.6e.json','arquivo','registers',false,false),
 ('docs/versionamento/0.1.0-candidate.38.6e.md','arquivo','docs',false,false)
on conflict(path) do nothing;
