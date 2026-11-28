import { test } from "node:test";
import assert from "node:assert/strict";
import { tapFailures, tapFileFailures } from "./lib/pgtap-result.mjs";

test("só a linha not ok reprova o pgTAP", () => {
  assert.deepEqual(tapFailures(["ok 1 - existe", "1..1"]), []);
  assert.equal(tapFailures(["not ok 1 - falta"]).length, 1);
});

test("pgTAP per-file gate requires one nonempty plan and exact numbered assertions", () => {
  assert.deepEqual(tapFileFailures(["1..2","ok 1 - first","ok 2 - second"]),[]);
  assert.deepEqual(tapFileFailures(["ok 1 - first","1..1","# diagnostic"]),[]);
  for (const lines of [[],["1..0"],["ok 1 - no plan"],["1..2","ok 1 - short"],
    ["1..2","ok 1","ok 1"],["1..1","ok 2"],["1..1","ok 1","1..1"],
    ["1..1","not ok 1"],["1..1","ok 1 # SKIP pending"],["1..1","ok 1 # TODO pending"],
    ["1..1","ok 1","Bail out!"],["1..1","ok 1","# Looks like you failed 1 test"]]) {
    assert.ok(tapFileFailures(lines).length>0,JSON.stringify(lines));
  }
});
