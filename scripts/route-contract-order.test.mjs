import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("contrato de rotas segue ordem lexicográfica dos nomes completos", () => {
  const expected = readdirSync("src/routes")
    .filter(name => name.endsWith(".tsx") && !name.startsWith("__"))
    .sort()
    .map(name => ({ id: "CE-ROUTE-" + name.slice(0, -4), file: "src/routes/" + name }));
  const contract = JSON.parse(readFileSync("contracts/entities/routes.v1.json", "utf8"));
  assert.deepEqual(contract.items, expected);
  const index = readFileSync("src/lib/contract-index.generated.ts", "utf8");
  const match = index.match(/export const contractRoutes = (\[[\s\S]*?\]) as const;/);
  assert.ok(match, "índice gerado deve declarar contractRoutes");
  assert.deepEqual(JSON.parse(match[1]), expected);
  assert.equal(new Set(expected.map(item => item.id)).size, expected.length);
});
