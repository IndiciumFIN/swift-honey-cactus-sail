import assert from "node:assert/strict";
import test from "node:test";
import { getTool } from "./catalog.ts";
import type { ClinicalTool } from "./types.ts";
import { catalogListIssues } from "./catalog-list.ts";
import { parseClinicalSubmission, type ClinicalSubmission } from "./input-schema.ts";
import { minimize } from "./shrink.ts";

const seed = 20261128;
const trials = 200;

function rng(seedValue: number) {
  let state = seedValue >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function integer(next: () => number, min: number, max: number) {
  return min + Math.floor(next() * (max - min + 1));
}

function hold<T>(value: T, ok: (value: T) => boolean) {
  if (ok(value)) return;
  const minimal = minimize(value, (item) => !ok(item));
  assert.fail(`contraexemplo ${JSON.stringify(minimal)}`);
}

const patient = { nome: "", idade: "", setor: "", data: "", meta: {} };

function submit(tool: NonNullable<ReturnType<typeof getTool>>, raw: Record<string, string>, nextPatient = patient, answers: Record<string, number> = {}) {
  const submission: ClinicalSubmission = { patient: nextPatient, raw, answers };
  return parseClinicalSubmission(tool, submission);
}

test("propriedades que o validador sustenta", () => {
  const imc = getTool("imc");
  const braden = getTool("braden");
  assert.ok(imc && braden?.criteria);
  const next = rng(seed);
  for (let trial = 0; trial < trials; trial += 1) {
    const peso = integer(next, 1, 400);
    const altura = integer(next, 50, 250);
    const accepted = submit(imc, { peso: String(peso), altura: String(altura) });
    assert.equal(accepted.ok, true, `aceitou peso ${peso} altura ${altura}`);
    assert.equal(submit(imc, { peso: String(peso), altura: String(altura) }).ok, accepted.ok);
    hold({ peso: String(integer(next, 401, 5000)), altura: "170" }, (raw) => !submit(imc, raw).ok);
    hold({ peso: "70", altura: "170", extra: `k${trial}` }, (raw) => !submit(imc, raw).ok);
    const idade = integer(next, 0, 130);
    assert.equal(submit(imc, { peso: "70", altura: "170" }, { ...patient, idade: `  ${idade}  ` }).ok, true);
    assert.equal(submit(imc, { peso: "70", altura: "170" }, { ...patient, idade: "131" }).ok, false);
    const nome = `${" ".repeat(integer(next, 0, 4))}${"a".repeat(120)}`;
    assert.equal(submit(imc, { peso: "70", altura: "170" }, { ...patient, nome }).ok, true);
    assert.equal(submit(imc, { peso: "70", altura: "170" }, { ...patient, nome: "a".repeat(121) }).ok, false);
    const catalog: ClinicalTool = structuredClone(braden);
    const help = "a".repeat(integer(next, 1, 500));
    catalog.criteria![0].help = `  ${help}  `;
    assert.deepEqual(catalogListIssues(catalog), [], `ajuda ${help.length}`);
    catalog.criteria![0].help = "a".repeat(501);
    assert.ok(catalogListIssues(catalog).length > 0);
    const extra = structuredClone(braden) as typeof braden & Record<string, string>;
    extra[`solto${trial}`] = "x";
    assert.ok(catalogListIssues(extra).length > 0);
    const answers: Record<string, number> = Object.fromEntries(braden.criteria!.map((criterion) => [criterion.id, criterion.choices[0].value]));
    assert.equal(submit(braden, {}, patient, answers).ok, true);
    assert.equal(submit(braden, {}, patient, { ...answers, fora: trial }).ok, false);
    assert.doesNotThrow(() => catalogListIssues({ kind: trial, aninhado: { a: [null, trial] } }));
    assert.doesNotThrow(() => submit(imc, { peso: String(trial), altura: { cm: trial } as unknown as string }));
  }
});

test("encolhe o contraexemplo até a menor falha", () => {
  const imc = getTool("imc");
  const braden = getTool("braden");
  assert.ok(imc && braden?.criteria);
  assert.equal(submit(imc, { peso: "1.01", altura: "50" }).ok, false);
  assert.equal(submit(imc, { peso: "1.1", altura: "50" }).ok, true);
  assert.equal(submit(imc, { peso: "70", altura: "170" }, { ...patient, data: "0001-02-29" }).ok, false);
  assert.equal(submit(imc, { peso: "70", altura: "170" }, { ...patient, data: "2024-02-29" }).ok, true);
  const offStep = { peso: "100.2500", altura: "180" };
  assert.equal(submit(imc, offStep).ok, false);
  assert.throws(() => minimize(offStep, () => false), /não é contraexemplo/);
  const help = minimize("a".repeat(800), (value) => {
    if (value.length <= 500) return false;
    const catalog = structuredClone(braden);
    catalog.criteria![0].help = value;
    return catalogListIssues(catalog).some((issue) => issue.path === "criteria.0.help");
  });
  assert.equal(help, "a".repeat(501));
  const extra = minimize({ key: "solto999", text: "xxxxx" }, (value) => {
    if (typeof value.key !== "string" || typeof value.text !== "string") return false;
    if (!value.key || value.key in braden) return false;
    const catalog = structuredClone(braden) as typeof braden & Record<string, string>;
    catalog[value.key] = value.text;
    return catalogListIssues(catalog).length > 0;
  });
  assert.deepEqual(extra, { key: "s", text: "" });
  assert.equal(minimize(null, () => true), null);
  const missing = parseClinicalSubmission(imc, null as unknown as ClinicalSubmission);
  assert.equal(missing.ok, false);
});
