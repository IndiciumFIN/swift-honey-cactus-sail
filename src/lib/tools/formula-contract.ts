import formula from "../../data/contracts/cko-schemas/formula.schema.json" with { type: "json" };
import rule from "../../data/contracts/cko-schemas/clinical_rule.schema.json" with { type: "json" };

export function formulaRequired() {
  return formula.required;
}

export function ruleRequired() {
  return rule.required;
}

export function assertFormulaHasVectors() {
  if (!formula.required.includes("test_vector_refs")) {
    throw new Error("formula.schema.json não exige test_vector_refs");
  }
}

export function assertRuleFailsClosed(ruleRecord: { fail_mode?: string }) {
  if (!rule.required.includes("fail_mode")) throw new Error("clinical_rule sem fail_mode");
  if (!ruleRecord.fail_mode || ruleRecord.fail_mode === "GUESS") {
    throw new Error("regra sem fail_mode fechado");
  }
}
