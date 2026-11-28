#!/usr/bin/env node
/** Aplica as migrations da raiz e roda os testes pgTAP no PGLite. Sem banco remoto. */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { pgtap } from "@electric-sql/pglite-pgtap";
import { openMigrated } from "./lib/migrated-pglite.mjs";
import { tapFileFailures } from "./lib/pgtap-result.mjs";

const tests = (await readdir("pgtap")).filter((name) => name.endsWith(".sql")).sort();
if (tests.length === 0) throw new Error("NO_PGTAP");

const { db, cached } = await openMigrated({
  extensions: { pgtap },
  async beforeMigrations(database) {
    await database.exec("create schema if not exists tap; create extension if not exists pgtap schema tap cascade");
  },
});
console.log(`[pgtap] banco ${cached ? "reusado" : "gravado"}`);

const lines = [];
const failed = [];
for (const name of tests) {
  await db.exec(`
    do $$
    begin
      if to_regclass('pg_temp.__tcache__') is not null then
        delete from __tcache__ where label = 'plan';
        update __tcache__ set value = 0 where label in ('curr_test', 'failed');
        perform setval('__tresults___numb_seq', 1, false);
      end if;
    end $$;
  `);
  const results = await db.exec(await readFile(join("pgtap", name), "utf8"));
  const fileLines = [];
  for (const result of results) {
    for (const row of result.rows ?? []) {
      const text = Object.values(row).filter((value) => typeof value === "string").join(" ");
      if (text) fileLines.push(text);
    }
  }
  lines.push(...fileLines);
  failed.push(...tapFileFailures(fileLines).map(error => name + ": " + error));
}
for (const line of lines) console.log(line);
await db.close();
if (failed.length) {
  for (const error of failed) console.error(error);
  console.error(`[pgtap] ${failed.length} falha(s). Não é publicação.`);
  process.exit(1);
}
console.log(`[pgtap] ${tests.length} arquivo(s). Não é publicação.`);
