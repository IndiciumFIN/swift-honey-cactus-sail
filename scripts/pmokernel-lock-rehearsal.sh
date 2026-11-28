#!/usr/bin/env bash
# Fixed disposable CI service only; never consume a deployment DSN.
set -euo pipefail
dsn='postgres://postgres@127.0.0.1:5432/rehearsal_ci?sslmode=disable'
p=(psql "$dsn" -X -v ON_ERROR_STOP=1)
candidate=migrations/candidates/20261128_kernel_manifest_bigint_rehearsal.sql
tmp=$(mktemp -d)
holder=''
cleanup() {
  if [ -n "$holder" ]; then
    "${p[@]}" -Atc "select pg_terminate_backend(pid) from pg_stat_activity where application_name='ce-ci-manifest-lock-holder' and datname=current_database() and pid<>pg_backend_pid()" >/dev/null || true
    wait "$holder" || true
  fi
  rm -rf "$tmp"
}
trap cleanup EXIT
PGAPPNAME=ce-ci-manifest-lock-holder "${p[@]}" -c "begin; lock table public.kernel_manifest_version in access share mode; select pg_sleep(40); rollback;" >"$tmp/holder.log" 2>&1 &
holder=$!
ready=0
for i in $(seq 1 100); do
  if [ "$("${p[@]}" -Atc "select count(*) from pg_locks l join pg_stat_activity a on a.pid=l.pid where a.application_name='ce-ci-manifest-lock-holder' and l.relation='public.kernel_manifest_version'::regclass and l.mode='AccessShareLock' and l.granted")" = 1 ]; then ready=1; break; fi
  sleep .1
done
test "$ready" = 1
start=$(date +%s%3N)
if "${p[@]}" -v VERBOSITY=verbose --single-transaction -f "$candidate" >"$tmp/contender.log" 2>&1; then
  cat "$tmp/contender.log"; echo "UNEXPECTED_WIDEN_UNDER_LOCK"; exit 1
fi
elapsed=$(( $(date +%s%3N) - start ))
cat "$tmp/contender.log"
grep -q '55P03' "$tmp/contender.log"
test "$elapsed" -ge 2500
test "$elapsed" -lt 15000
test "$("${p[@]}" -Atc "select count(*) from information_schema.columns where table_schema='public' and table_name='kernel_manifest_version' and column_name in ('version','previous_version') and data_type='integer'")" = 2
echo "PASS_SYNTHETIC_LOCK_TIMEOUT_ROLLBACK elapsed_ms=$elapsed"
"${p[@]}" -Atc "select pg_terminate_backend(pid) from pg_stat_activity where application_name='ce-ci-manifest-lock-holder' and datname=current_database() and pid<>pg_backend_pid()"
wait "$holder" || true
holder=''
"${p[@]}" -f scripts/pmokernel-volume-rehearsal.sql
