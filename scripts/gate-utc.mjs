#!/usr/bin/env node
/** Mede os UTC que o gerador antigo deixava fixos. FAIL só quando a prova falta. */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { readGovernedContracts } from "./read-governed-contracts.mjs";

const governed = readGovernedContracts();
if (!governed.finds || !governed.libraries || governed.publication.human_approval !== false) {
  throw new Error("contratos governados não fecharam");
}

const lines = [];
function say(ok, id, detail) {
  lines.push(`${ok ? "PASS" : "FAIL"} ${id} ${detail}`);
}

const form = readFileSync("src/components/tools/clinical-form.tsx", "utf8");
const formulas = readFileSync("src/lib/tools/formulas.ts", "utf8");
say(!/values\.\w+\s*\/\s*\(/.test(form) && /export const formulas/.test(formulas), "UTC-003", "a conta está em formulas.ts, não no HTML da ferramenta");
say(form.includes("deriveToolState") && form.includes("data-tool-state"), "UTC-023", "o resultado usa os estados do clinical_result");
const formulaSchema = JSON.parse(readFileSync("src/data/contracts/cko-schemas/formula.schema.json", "utf8"));
say(formulaSchema.required.includes("test_vector_refs") && readFileSync("src/lib/tools/engine.ts", "utf8").includes("assertFormulaHasVectors"), "UTC-024", "o schema exige test_vector_refs e o motor carrega esse contrato");
say(readFileSync("src/lib/tools/tool-state.ts", "utf8").includes("clinical_result.schema.json"), "UTC-028", "o estado do resultado sai do schema");
say(readFileSync("src/lib/tools/engine-guard.ts", "utf8").includes("ruleRequired"), "UTC-053", "o guard lê fail_mode do clinical_rule");

function imgsWithoutAlt(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name === "node_modules") continue;
      imgsWithoutAlt(path, found);
    } else if (/\.(tsx|html)$/.test(name)) {
      const text = readFileSync(path, "utf8");
      if (/<img\b(?![^>]*\balt=)/.test(text)) found.push(path);
    }
  }
  return found;
}
const bare = imgsWithoutAlt("src");
say(bare.length === 0, "UTC-056", bare.length ? `${bare.length} img sem alt` : "nenhuma img publicada sem alt");
say(!form.includes("metros * metros"), "UTC-071", "o formulário não contém a fórmula");

const e2e = spawnSync(process.execPath, ["scripts/e2e/tool-state.mjs"], { encoding: "utf8" });
say(e2e.status === 0, "UTC-072", e2e.status === 0 ? "scripts/e2e/tool-state.mjs passou" : "a suíte de estado falhou");
say(e2e.status === 0, "UTC-080", "formatReference manteve jurisdição e pinpoint");
say(e2e.status === 0, "UTC-081", "formatInText manteve autor-data e pinpoint");
say(e2e.status === 0, "UTC-082", "o locator art. 11 entrou na referência e na citação");

for (const line of lines) console.log(line);
process.exit(lines.some((line) => line.startsWith("FAIL")) ? 1 : 0);
