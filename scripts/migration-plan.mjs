// @ts-check
/**
 * Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
 * (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
 *
 * Applied files are keyed by BASENAME, so the same file applies once no matter
 * which directory it is globbed from. That is what makes the auth schema safe to
 * copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
 * a database that already has `0001_auth.sql` will not re-run it.
 *
 * Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
 * out of scope for both until it is copied up.
 */

/**
 * The `_migrations` key for a migration path (or bare filename).
 * @param {string} path
 * @returns {string}
 */
export function migrationName(path) {
  return path.split("/").pop() ?? path;
}

/**
 * @param {string} path
 * @returns {boolean}
 */
export function isMigrationFile(path) {
  return path.endsWith(".sql");
}

/**
 * Migrations in `paths` that are not yet in `applied`, in apply order.
 * Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
 * @param {Iterable<string>} paths
 * @param {Iterable<string>} applied
 * @returns {Array<{ name: string, path: string }>}
 */
export function pendingMigrations(paths, applied) {
  const done = new Set(applied);
  return [...paths]
    .filter(isMigrationFile)
    .map((path) => ({ name: migrationName(path), path }))
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter(({ name }) => !done.has(name));
}

/** Historical DDL and the candidate release boundary must never be newly applied remotely.
 * Already recorded filenames are not replayed; this does not certify their bytes or safety.
 * @param {Iterable<string>} paths
 * @param {Iterable<string>} applied
 * @returns {void}
 */
export function assertRemoteMigrationPlanSafe(paths, applied) {
  const hold = new Set(["0102_acervo_menu.sql", "0103_acervo_hubs.sql"]);
  // 0115 is the first candidate Kernel ledger migration; all subsequent root
  // migrations are unadmitted until a separately reviewed release mechanism exists.
  // No environment-variable override or implicit admission from Git branch/status.
  const blocked = pendingMigrations(paths, applied).filter(({ name }) => {
    const match = /^(\d{4})_[a-zA-Z0-9_-]+\.sql$/.exec(name);
    return hold.has(name) || !match || Number(match[1]) >= 115;
  });
  if (blocked.length) throw new Error("REMOTE_MIGRATION_HOLD: " + blocked.map(({ name }) => name).join(", ") + "; reconcile history, locking plan and explicit release admission before remote application");
}
