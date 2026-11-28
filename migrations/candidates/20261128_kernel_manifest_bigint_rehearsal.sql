-- CANDIDATE / HOLD. Not a root migration. Rehearsal only in isolated clone.
-- Caller MUST wrap in one transaction. Explicit LOCK prevents autocommit use.
-- Type widening may rewrite heap and indexes, and acquires ACCESS EXCLUSIVE.
-- No deletes, backfill, disable trigger, approval, grant or policy changes.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

lock table public.kernel_manifest_version, public.kernel_manifest_bundle_binding,
  public.kernel_validator_run_evidence in access exclusive mode;

-- Only the known input schema is eligible for this rehearsal. No silent drift.
do $$
begin
  if (select count(*) from information_schema.columns
      where table_schema='public' and table_name='kernel_manifest_version'
        and column_name in ('version','previous_version') and data_type='integer') <> 2 then
    raise exception 'MANIFEST_WIDEN_INPUT_SCHEMA_MISMATCH';
  end if;
  if (select count(*) from information_schema.columns
      where table_schema='public'
        and table_name in ('kernel_manifest_bundle_binding','kernel_validator_run_evidence')
        and column_name='manifest_version' and data_type='bigint') <> 2 then
    raise exception 'MANIFEST_WIDEN_DEPENDENT_SCHEMA_MISMATCH';
  end if;
end $$;

-- PostgreSQL rebuilds dependent indexes/constraints for compatible type changes.
-- No manual FK drop or constraint disable. Rehearsal must prove preservation.
alter table public.kernel_manifest_version
  alter column version type bigint,
  alter column previous_version type bigint;

update public.schema_column
set data_type='bigint', syntax=case name when 'version' then 'bigint positivo' else 'version - 1 ou nulo (bigint)' end
where entity='kernel_manifest_version' and name in ('version','previous_version');

update public.data_specification d
set syntax=s.syntax
from public.schema_column s
where d.entity=s.entity and d.characteristic=s.name
  and s.entity='kernel_manifest_version' and s.name in ('version','previous_version');

-- Postcondition; any failure rolls back entire transaction in rehearsal.
do $$
begin
  if (select count(*) from information_schema.columns
      where table_schema='public' and table_name='kernel_manifest_version'
        and column_name in ('version','previous_version') and data_type='bigint') <> 2
    or (select count(*) from public.schema_column
      where entity='kernel_manifest_version' and name in ('version','previous_version') and data_type='bigint') <> 2 then
    raise exception 'MANIFEST_WIDEN_POSTCONDITION_FAILED';
  end if;
end $$;
