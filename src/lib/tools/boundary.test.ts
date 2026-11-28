import assert from "node:assert/strict";
import test from "node:test";
import { getTool } from "./catalog.ts";
import { catalogListIssues } from "./catalog-list.ts";
import { decimalComma, exampleOnStep, parseClinicalSubmission } from "./input-schema.ts";

const patient = { nome: "", idade: "", setor: "", data: "", meta: {} };

function imc(raw: Record<string, string>, next = patient) {
  const tool = getTool("imc");
  assert.ok(tool);
  return parseClinicalSubmission(tool, { patient: next, raw, answers: {} });
}

test("fronteira do catálogo: tamanho, lista e faixa", () => {
  const braden = getTool("braden");
  assert.ok(braden?.criteria && braden.bands);
  const ajuda = structuredClone(braden);
  ajuda.criteria![0].help = "a".repeat(500);
  assert.deepEqual(catalogListIssues(ajuda), []);
  ajuda.criteria![0].help = "a".repeat(501);
  assert.equal(catalogListIssues(ajuda)[0]?.path, "criteria.0.help");
  const duas = structuredClone(braden);
  duas.criteria![0].choices = duas.criteria![0].choices.slice(0, 2);
  assert.deepEqual(catalogListIssues(duas), []);
  duas.criteria![0].choices = duas.criteria![0].choices.slice(0, 1);
  assert.equal(catalogListIssues(duas)[0]?.path, "criteria.0.choices");
  const igual = structuredClone(braden);
  igual.bands![0].min = 7;
  igual.bands![0].max = 7;
  assert.deepEqual(catalogListIssues(igual), []);
  igual.bands![0].max = 6;
  assert.ok(catalogListIssues(igual).length > 0);
  const nanda = structuredClone(braden);
  nanda.bands![0].nanda = Array.from({ length: 8 }, (_, index) => `n${index}`);
  assert.deepEqual(catalogListIssues(nanda), []);
  nanda.bands![0].nanda.push("n8");
  assert.equal(catalogListIssues(nanda)[0]?.path, "bands.0.nanda");
});

test("fronteira do envio: idade, data, texto e número", () => {
  assert.equal(imc({ peso: "1", altura: "50" }).ok, true);
  assert.equal(imc({ peso: "400", altura: "250" }).ok, true);
  assert.equal(imc({ peso: "400,0", altura: "50" }).ok, true);
  assert.equal(imc({ peso: "0.9", altura: "50" }).ok, false);
  assert.equal(imc({ peso: "400.1", altura: "50" }).ok, false);
  assert.equal(imc({ peso: "1", altura: "49" }).ok, false);
  assert.equal(imc({ peso: "1", altura: "251" }).ok, false);
  assert.equal(imc({ peso: "", altura: "170" }).ok, false);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, idade: "0" }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, idade: "130" }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, idade: "131" }).ok, false);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, idade: "" }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, nome: "a".repeat(120) }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, nome: "a".repeat(121) }).ok, false);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, setor: "a".repeat(80) }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, setor: "a".repeat(81) }).ok, false);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, data: "2026-11-28" }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, data: "2024-02-29" }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, data: "" }).ok, true);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, data: "2026-02-31" }).ok, false);
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, data: "2026-02-29" }).ok, false);
  const doze = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`k${index}`, ""]));
  assert.equal(imc({ peso: "70", altura: "170" }, { ...patient, meta: doze }).ok, false);
  assert.equal(imc({ peso: "1.0", altura: "50" }).ok, true);
  assert.equal(imc({ peso: "1.1", altura: "50" }).ok, true);
  const foraDoPasso = imc({ peso: "1.05", altura: "50" });
  assert.equal(foraDoPasso.ok, false);
  assert.ok(!foraDoPasso.ok && foraDoPasso.fieldErrors);
  assert.match(foraDoPasso.fieldErrors.peso ?? "", /0,1/);
  assert.equal(decimalComma(0.1), "0,1");
  const tool = getTool("imc");
  assert.ok(tool?.fields);
  const exemplo = Object.fromEntries(tool.fields.map((field) => [field.id, decimalComma(exampleOnStep(field))]));
  assert.equal(imc(exemplo).ok, true);
});

test("fronteira do gotejamento: zero, teto e opção", () => {
  const tool = getTool("gotejamento");
  assert.ok(tool);
  function run(raw: Record<string, string>) {
    return parseClinicalSubmission(tool!, { patient, raw, answers: {} }).ok;
  }
  assert.equal(run({ volume: "1", horas: "0", minutos: "0", fator: "20" }), true);
  assert.equal(run({ volume: "10000", horas: "168", minutos: "59", fator: "60" }), true);
  assert.equal(run({ volume: "1", horas: "169", minutos: "0", fator: "20" }), false);
  assert.equal(run({ volume: "1", horas: "0", minutos: "60", fator: "20" }), false);
  assert.equal(run({ volume: "1", horas: "1", minutos: "0", fator: "15" }), false);
});
