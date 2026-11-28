import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { assertRemoteMigrationPlanSafe, isMigrationFile, migrationName, pendingMigrations } from "./migration-plan.mjs";
import { projectRoot } from "./with-app-env.mjs";

const AUTH_MIGRATION = "0001_auth.sql";

/**
 * The auth-on copy of the Better Auth schema and its source, or null when the
 * app has not turned sign-in on (the shipped state).
 */
function authSchemaCopy(root) {
  const copy = join(root, "migrations", AUTH_MIGRATION);
  const source = join(root, "migrations/auth", AUTH_MIGRATION);
  if (!existsSync(copy) || !existsSync(source)) return null;
  return { copy: readFileSync(copy, "utf8"), source: readFileSync(source, "utf8") };
}

test("_migrations keys on basename, not path", () => {
  assert.equal(migrationName("/migrations/0002_todos.sql"), "0002_todos.sql");
  assert.equal(migrationName("migrations/auth/0001_auth.sql"), "0001_auth.sql");
  assert.equal(migrationName("0001_auth.sql"), "0001_auth.sql");
});

test("a file already applied from another directory does not re-apply", () => {
  // The auth-on path copies migrations/auth/0001_auth.sql into the globbed
  // directory; a database that already has it must not run it twice.
  assert.deepEqual(pendingMigrations(["/migrations/0001_auth.sql"], ["0001_auth.sql"]), []);
});

test("pending migrations are returned in name order", () => {
  assert.deepEqual(
    pendingMigrations(
      ["/migrations/0003_c.sql", "/migrations/0001_a.sql", "/migrations/0002_b.sql"],
      ["0001_a.sql"],
    ),
    [
      { name: "0002_b.sql", path: "/migrations/0002_b.sql" },
      { name: "0003_c.sql", path: "/migrations/0003_c.sql" },
    ],
  );
});

test("non-.sql entries are dropped (readdir also yields the auth/ directory)", () => {
  assert.equal(isMigrationFile("auth"), false);
  assert.deepEqual(pendingMigrations(["auth", "README.md"], []), []);
});

test("the repository migration plan includes real root SQL files and preserves the auth source", () => {
  const migrationsDir = join(projectRoot(), "migrations");
  const rootEntries = readdirSync(migrationsDir);
  const rootSql = rootEntries.filter(isMigrationFile);
  const pending = pendingMigrations(rootEntries, []);
  assert.ok(rootSql.length > 0, "tracked SQL migrations must not disappear");
  assert.deepEqual(
    pending.map(({ name }) => name),
    [...rootSql].sort((a, b) => a.localeCompare(b)),
    "the migration planner must include every root SQL file exactly once",
  );
  assert.equal(new Set(pending.map(({ name }) => name)).size, rootSql.length);
  assert.ok(readdirSync(join(migrationsDir, "auth")).includes("0001_auth.sql"));
  assert.equal(rootSql.includes("0086_publicacao_teste.sql"), false, "preview publication must not be a root migration");
  assert.ok(existsSync(join(migrationsDir, "preview", "0086_publicacao_teste.sql")));
  const migrator = readFileSync(join(projectRoot(), "scripts/migrate.mjs"), "utf8");
  assert.match(migrator, /readdir\(migrationsDir\)/);
  assert.match(migrator, /migrations\/preview\/ stay/);
  assert.equal(/readdir\([^)]*preview/.test(migrator), false);
  // If a copy was promoted into root, its source must remain and bytes must agree.
  if (rootSql.includes(AUTH_MIGRATION)) {
    const pair = authSchemaCopy(projectRoot());
    assert.ok(pair, "auth migration promoted without preserved source");
    assert.equal(pair.copy, pair.source, "promoted auth schema must match its source");
  }
});

test("this workspace's auth schema copy is byte-identical to its source", () => {
  // An edited copy diverges silently: basename keying skips it on a database
  // that already ran the original, and applies it on a fresh PGLite preview.
  const pair = authSchemaCopy(projectRoot());
  if (pair === null) return; // sign-in off — nothing has been copied up
  assert.equal(
    pair.copy,
    pair.source,
    "migrations/0001_auth.sql has been edited — it must stay a verbatim copy of migrations/auth/0001_auth.sql",
  );
});

test("the copy check reads both files and catches an edit", () => {
  const root = mkdtempSync(join(tmpdir(), "auth-schema-"));
  mkdirSync(join(root, "migrations/auth"), { recursive: true });
  writeFileSync(join(root, "migrations/auth", AUTH_MIGRATION), "create table t ();\n");
  assert.equal(authSchemaCopy(root), null);

  writeFileSync(join(root, "migrations", AUTH_MIGRATION), "create table t ();\n");
  const same = authSchemaCopy(root);
  assert.equal(same.copy, same.source);

  writeFileSync(join(root, "migrations", AUTH_MIGRATION), "create table t (x int);\n");
  const drifted = authSchemaCopy(root);
  assert.notEqual(drifted.copy, drifted.source);
});


test("remote plan blocks both unresolved historical migrations before writes", () => {
  const paths = ["0102_acervo_menu.sql", "0103_acervo_hubs.sql", "0111_validate_screen_dest.sql"];
  assert.throws(() => assertRemoteMigrationPlanSafe(paths, []), /REMOTE_MIGRATION_HOLD.*0102.*0103/);
  assert.throws(() => assertRemoteMigrationPlanSafe(paths, [paths[0]]), /REMOTE_MIGRATION_HOLD.*0103/);
  assert.throws(() => assertRemoteMigrationPlanSafe(paths, [paths[1]]), /REMOTE_MIGRATION_HOLD.*0102/);
  assert.doesNotThrow(() => assertRemoteMigrationPlanSafe(paths, paths.slice(0, 2)));
  assert.deepEqual(pendingMigrations(paths, paths.slice(0, 2)).map(item => item.name), [paths[2]]);
});

test("remote migration preflight runs before ledger creation and transaction writes", () => {
  const code = readFileSync(join(projectRoot(), "scripts/migrate.mjs"), "utf8");
  const check = code.indexOf("assertRemoteMigrationPlanSafe(entries, applied)");
  assert.ok(check >= 0 && check < code.indexOf("CREATE TABLE IF NOT EXISTS _migrations") && check < code.indexOf('client.query("BEGIN")'));
});

test("unadmitted candidate and future migrations block remote plan even with historical files recorded", () => {
  const paths = ["0102_acervo_menu.sql", "0103_acervo_hubs.sql", "0111_validate_screen_dest.sql",
    "0115_kernel_challenge.sql", "0130_kernel_manifest_version.sql", "0137_amarracao_candidate_29.sql", "9999_future.sql"];
  assert.throws(() => assertRemoteMigrationPlanSafe(paths, paths.slice(0,3)), /REMOTE_MIGRATION_HOLD.*0115.*0130.*0137.*9999/);
  assert.throws(() => assertRemoteMigrationPlanSafe(["unclassified.sql"], []), /REMOTE_MIGRATION_HOLD.*unclassified/);
  assert.doesNotThrow(() => assertRemoteMigrationPlanSafe(paths, paths));
  assert.equal(pendingMigrations(paths, paths.slice(0,3)).length,4, "local preview remains unaffected");
});
