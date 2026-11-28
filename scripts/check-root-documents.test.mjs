import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";

const repo = join(import.meta.dirname, "..");
const script = join(repo, "scripts/check-root-documents.mjs");
const registerRel = "registers/governance/root-document-register.v1.json";

function run(root) {
  try {
    const stdout = execFileSync(process.execPath, [script, "--root", root], { encoding: "utf8" });
    return { status: 0, stdout, stderr: "" };
  } catch (error) {
    return {
      status: error.status ?? 1,
      stdout: error.stdout?.toString() ?? "",
      stderr: error.stderr?.toString() ?? "",
    };
  }
}

test("a raiz atual bate com o registro versionado", () => {
  const result = run(repo);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /PASS 23 arquivos/);
});

test("arquivo novo na raiz reprova", () => {
  const dir = mkdtempSync(join(tmpdir(), "root-doc-"));
  mkdirSync(dirname(join(dir, registerRel)), { recursive: true });
  cpSync(join(repo, registerRel), join(dir, registerRel));
  writeFileSync(join(dir, "NOTA-NOVA.md"), "não registrado\n");
  const result = run(dir);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /NOTA-NOVA.md/);
});

test("nome histórico bloqueado reprova mesmo sem estar no registro", () => {
  const dir = mkdtempSync(join(tmpdir(), "root-doc-"));
  mkdirSync(dirname(join(dir, registerRel)), { recursive: true });
  cpSync(join(repo, registerRel), join(dir, registerRel));
  writeFileSync(join(dir, "PENDENCIAS.md"), "histórico\n");
  const result = run(dir);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /PENDENCIAS.md/);
});
