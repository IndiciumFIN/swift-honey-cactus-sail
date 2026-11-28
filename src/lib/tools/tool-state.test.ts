import assert from "node:assert/strict";
import test from "node:test";
import { assertFormulaHasVectors, assertRuleFailsClosed } from "./formula-contract.ts";
import { deriveToolState, toolResultStates } from "./tool-state.ts";

test("os oito estados do contrato clínico são alcançáveis", () => {
  assert.deepEqual(toolResultStates, [
    "NOT_EVALUATED", "INCOMPLETE", "READY", "CALCULATING", "CALCULATED", "INVALID", "BLOCKED", "ERROR",
  ]);
  assert.equal(deriveToolState({ result: null, filled: 0, required: 3 }), "NOT_EVALUATED");
  assert.equal(deriveToolState({ result: null, filled: 1, required: 3 }), "INCOMPLETE");
  assert.equal(deriveToolState({ result: null, filled: 3, required: 3 }), "READY");
  assert.equal(deriveToolState({ result: null, filled: 0, required: 0, calculating: true }), "CALCULATING");
  assert.equal(deriveToolState({ result: { ok: true }, filled: 3, required: 3 }), "CALCULATED");
  assert.equal(deriveToolState({ result: { ok: false, message: "fora da faixa" }, filled: 3, required: 3 }), "INVALID");
  assert.equal(deriveToolState({ result: { ok: true }, filled: 3, required: 3, holds: ["HOLD"] }), "BLOCKED");
  assert.equal(deriveToolState({ result: { ok: false, message: "erro interno" }, filled: 1, required: 1 }), "ERROR");
});

test("fórmula exige vetor e regra sem modo de falha não passa", () => {
  assertFormulaHasVectors();
  assert.throws(() => assertRuleFailsClosed({}), /fail_mode/);
  assert.doesNotThrow(() => assertRuleFailsClosed({ fail_mode: "HOLD" }));
});
