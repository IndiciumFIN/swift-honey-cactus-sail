#!/usr/bin/env node
/**
 * Bloqueia arquivo novo na raiz e divergência de byte do registro versionado.
 *
 *   node scripts/check-root-documents.mjs [--root <dir>]
 *
 * Não admite Kernel e não cobre diretórios. A raiz só muda junto com
 * registers/governance/root-document-register.v1.json.
 */

import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const REGISTER = "registers/governance/root-document-register.v1.json";

const args = process.argv.slice(2);
let rootArg = ".";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--root") rootArg = args[++i] ?? "";
  else {
    console.error(`[check-root-documents] argumento desconhecido: ${args[i]}`);
    process.exit(2);
  }
}

const root = resolve(process.cwd(), rootArg || ".");
const registerPath = join(root, REGISTER);
const doc = JSON.parse(readFileSync(registerPath, "utf8"));
const failures = [];

if (typeof doc.version !== "string" || !/^\d+\.\d+\.\d+$/.test(doc.version)) {
  failures.push(`versão do registro ausente ou inválida: ${doc.version}`);
}
if (!Array.isArray(doc.files) || doc.files.length === 0) {
  failures.push("registro sem arquivos");
}
if (!Array.isArray(doc.denied)) {
  failures.push("registro sem lista denied");
}

const registered = new Map();
for (const item of doc.files ?? []) {
  if (registered.has(item.path)) failures.push(`caminho repetido: ${item.path}`);
  registered.set(item.path, item);
}

const present = readdirSync(root)
  .filter((name) => statSync(join(root, name)).isFile())
  .sort((a, b) => a.localeCompare(b));

for (const name of doc.denied ?? []) {
  if (present.includes(name)) failures.push(`nome histórico bloqueado: ${name}`);
}

for (const name of present) {
  if (!registered.has(name)) failures.push(`arquivo novo na raiz, fora do registro: ${name}`);
}

for (const [name, item] of registered) {
  if (!present.includes(name)) {
    failures.push(`arquivo registrado ausente: ${name}`);
    continue;
  }
  const bytes = readFileSync(join(root, name));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (sha256 !== item.sha256) {
    failures.push(`byte diferente de ${doc.version}: ${name}`);
  }
}

if (failures.length) {
  console.error(`[check-root-documents] FAIL ${failures.length}`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  `[check-root-documents] PASS ${present.length} arquivos, registro ${doc.id}@${doc.version}, admissão ${doc.kernelAdmission}`,
);
