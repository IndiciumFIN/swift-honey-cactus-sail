import assert from "node:assert/strict";
import test from "node:test";
import { getTool } from "./catalog.ts";
import { catalogListIssues } from "./catalog-list.ts";
import { parseClinicalSubmission } from "./input-schema.ts";

const patient = { nome: "Ana", idade: "", setor: "", data: "", meta: {} };

test("catálogo recusa dado inválido aninhado", () => {
  const braden = getTool("braden");
  const imc = getTool("imc");
  assert.ok(braden?.criteria && braden.bands && imc?.fields);
  const help = structuredClone(braden);
  help.criteria![0].help = "   ";
  assert.equal(catalogListIssues(help)[0]?.path, "criteria.0.help");
  const choices = structuredClone(braden);
  const sample = choices.criteria![0].choices[0];
  choices.criteria![0].choices = Array.from({ length: 25 }, () => ({ ...sample }));
  assert.equal(catalogListIssues(choices)[0]?.path, "criteria.0.choices");
  const faixa = structuredClone(braden);
  faixa.bands![0].min = 9;
  faixa.bands![0].max = 1;
  assert.match(catalogListIssues(faixa)[0]?.message ?? "", /mínima/);
  const campo = structuredClone(imc);
  campo.fields![0].min = 200;
  campo.fields![0].max = 10;
  assert.match(catalogListIssues(campo)[0]?.message ?? "", /mínimo/);
  const extra = structuredClone(braden) as typeof braden & { solto?: string };
  extra.solto = "não declarado";
  assert.ok(catalogListIssues(extra).length > 0);
});

test("envio clínico recusa dado inválido aninhado", () => {
  const imc = getTool("imc");
  const braden = getTool("braden");
  assert.ok(imc?.fields && braden?.criteria);
  const idade = parseClinicalSubmission(imc, {
    patient: { ...patient, idade: "não" },
    raw: { peso: "70", altura: "170" },
    answers: {},
  });
  assert.equal(idade.ok, false);
  assert.ok(!idade.ok && idade.fieldErrors);
  assert.match(idade.fieldErrors["patient.idade"], /idade/);
  const data = parseClinicalSubmission(imc, {
    patient: { ...patient, data: "13/11/2026" },
    raw: { peso: "70", altura: "170" },
    answers: {},
  });
  assert.equal(data.ok, false);
  assert.ok(!data.ok && data.fieldErrors);
  assert.match(data.fieldErrors["patient.data"] ?? "", /data/);
  const meta = parseClinicalSubmission(imc, {
    patient: { ...patient, meta: { leito: 2 as unknown as string } },
    raw: { peso: "70", altura: "170" },
    answers: {},
  });
  assert.equal(meta.ok, false);
  assert.ok(!meta.ok && meta.fieldErrors);
  assert.equal(meta.fieldErrors["patient.meta.leito"], "O campo precisa ser texto.");
  const muitos = parseClinicalSubmission(imc, {
    patient: { ...patient, meta: Object.fromEntries(Array.from({ length: 13 }, (_, index) => [`k${index}`, ""])) },
    raw: { peso: "70", altura: "170" },
    answers: {},
  });
  assert.equal(muitos.ok, false);
  const fora = parseClinicalSubmission(imc, {
    patient: { ...patient, outro: "x" } as typeof patient,
    raw: { peso: "70", altura: "170" },
    answers: {},
  });
  assert.equal(fora.ok, false);
  const peso = imc.fields!.find((field) => field.id === "peso");
  assert.ok(peso);
  const acima = parseClinicalSubmission(imc, {
    patient,
    raw: { peso: String(peso.max + 1), altura: "170" },
    answers: {},
  });
  assert.equal(acima.ok, false);
  assert.ok(!acima.ok && acima.fieldErrors);
  assert.match(acima.fieldErrors.peso ?? "", /entre/);
  const campoExtra = parseClinicalSubmission(imc, {
    patient,
    raw: { peso: "70", altura: "170", leito: "2" },
    answers: {},
  });
  assert.equal(campoExtra.ok, false);
  const answers = Object.fromEntries(braden.criteria!.map((item) => [item.id, item.choices[0].value]));
  const criterioExtra = parseClinicalSubmission(braden, {
    patient,
    raw: {},
    answers: { ...answers, fora: 1 },
  });
  assert.equal(criterioExtra.ok, false);
  const valido = parseClinicalSubmission(imc, {
    patient,
    raw: { peso: "70,5", altura: "170" },
    answers: { fora: 1 },
  });
  assert.equal(valido.ok, true);
});
