\set ON_ERROR_STOP on
\timing on
-- 1,000 synthetic orders, 2,000 manifest versions; never production workload.
begin;
set local lock_timeout='3s';
set local statement_timeout='30s';
insert into public.kernel_order(id,title)
select 'volume-ci-'||n,'Synthetic volume fixture' from generate_series(1,1000) n;
insert into public.kernel_manifest(order_id)
select id from public.kernel_order where id like 'volume-ci-%';
insert into public.kernel_manifest_version(order_id,version,payload)
select id,1,convert_to(repeat('a',1024)||id,'UTF8') from public.kernel_order where id like 'volume-ci-%';
insert into public.kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256)
select order_id,2,convert_to(repeat('b',1024)||order_id,'UTF8'),1,sha256_hex from public.kernel_manifest_version where order_id like 'volume-ci-%' and version=1;
create temp table volume_before as select to_jsonb(v) as row from public.kernel_manifest_version v where order_id like 'volume-ci-%';
create temp table volume_metrics as select clock_timestamp() as started,pg_total_relation_size('public.kernel_manifest_version') as bytes_before;
\ir ../migrations/candidates/20261128_kernel_manifest_bigint_rehearsal.sql
select 'METAMODEL_WIDEN_SYNTHETIC_METRICS' as evidence,
 round(extract(epoch from (clock_timestamp()-started))*1000)::bigint as elapsed_ms,
 bytes_before,pg_total_relation_size('public.kernel_manifest_version') as bytes_after,
 (select count(*) from volume_before) as versions from volume_metrics;
do $$
begin
 if (select count(*) from volume_before)<>2000 then raise exception 'VOLUME_POPULATION_DRIFT'; end if;
 if exists ((select * from volume_before except all select to_jsonb(v) from public.kernel_manifest_version v where order_id like 'volume-ci-%') union all (select to_jsonb(v) from public.kernel_manifest_version v where order_id like 'volume-ci-%' except all select * from volume_before)) then raise exception 'VOLUME_DATA_CHANGED'; end if;
 if (select count(*) from information_schema.columns where table_schema='public' and table_name='kernel_manifest_version' and column_name in ('version','previous_version') and data_type='bigint')<>2 then raise exception 'VOLUME_WIDEN_FAILED'; end if;
end $$;
rollback;
do $$
begin
 if exists(select 1 from public.kernel_order where id like 'volume-ci-%') then raise exception 'VOLUME_ROLLBACK_FAILED'; end if;
 if (select count(*) from information_schema.columns where table_schema='public' and table_name='kernel_manifest_version' and column_name in ('version','previous_version') and data_type='integer')<>2 then raise exception 'VOLUME_TYPE_ROLLBACK_FAILED'; end if;
end $$;
select 'PASS_SYNTHETIC_VOLUME_ROLLBACK_REMOTE_HOLD' as evidence;
