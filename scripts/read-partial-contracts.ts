/** Lê o catálogo e o motor já existentes. Não calcula paciente, não cria AST e não publica. */
import { existsSync } from "node:fs";
import { candidateTools, tools } from "@/lib/tools/catalog";
import { formulas } from "@/lib/tools/formulas";
import { disclaimer, type ClinicalTool } from "@/lib/tools/types";

const all = [...tools, ...candidateTools];

function identity(canonical_id: string, provenance: string) {
  return {
    schema_version: "0.1.0",
    canonical_id,
    version: "catalog",
    status: "CANDIDATE" as const,
    updated_at: "not_reviewed",
    provenance_refs: [provenance],
  };
}

function inputs(tool: ClinicalTool) {
  const ids = [
    ...(tool.criteria ?? []).map((item) => item.id),
    ...(tool.fields ?? []).map((item) => item.id),
    ...(tool.selects ?? []).map((item) => item.id),
    ...(tool.metaFields ?? []).map((item) => item.id),
  ];
  return ids.length ? ids : ["NONE"];
}

function expressionRef(tool: ClinicalTool) {
  if (formulas[tool.slug]) return `src/lib/tools/formulas.ts#${tool.slug}`;
  if (tool.kind === "escala") return "src/lib/tools/engine.ts#evaluateScale";
  return "NOT_AN_AST";
}

function readFormula(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  expression_ast_ref: string; input_field_refs: string[]; output_quantity_ref: string; rounding_mode: string;
  rounding_stage: string; calculation_precision: number; display_precision: number; test_vector_refs: string[];
  source_binding_refs: string[]; override_justification_ref: string;
}) {
  if (row.status === "RELEASED" || row.rounding_mode !== "HALF_EVEN") throw new Error("fórmula fora do arredondamento do motor");
  if (!row.schema_version || !row.canonical_id || !row.version || !row.updated_at || !row.provenance_refs.length) throw new Error("fórmula sem identidade");
  if (!row.input_field_refs.length || !row.output_quantity_ref || !row.rounding_stage) throw new Error("fórmula sem entrada");
  if (row.calculation_precision !== 15 || !Number.isInteger(row.display_precision)) throw new Error("precisão não é a do motor");
  if (!row.test_vector_refs.length || !row.source_binding_refs.length || !row.override_justification_ref) throw new Error("fórmula sem fonte");
  if (row.expression_ast_ref === "NOT_AN_AST") return row;
  const file = row.expression_ast_ref.split("#")[0];
  if (!existsSync(file)) throw new Error("referência de fórmula não existe");
  if (row.expression_ast_ref.includes("parsed-ast")) throw new Error("não há AST analisada");
  return row;
}

function readRule(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  rule_kind: string; antecedents: string[]; consequences: string[]; authority_binding_refs: string[];
  applicability_ref: string; fail_mode: string; test_vector_refs: string[];
}) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs.length) throw new Error("regra sem identidade");
  if (!row.rule_kind || !row.antecedents.length || !row.consequences.length || !row.authority_binding_refs.length) throw new Error("regra sem consequência");
  if (row.applicability_ref !== "HOLD" || row.fail_mode !== "HOLD" || row.status === "RELEASED") throw new Error("regra clínica não está homologada");
  if (!row.test_vector_refs.includes("NOT_PROVIDED")) throw new Error("vetor de teste não foi fornecido");
  return row;
}

function readResult(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  tool_ref: string; raw_value_ref: string; normalized_value_ref: string; precision_policy_ref: string;
  interpretation_ref: string; state: string; replay_hash_ref: string; unit_ref: string;
}) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs.length) throw new Error("resultado sem identidade");
  if (!row.tool_ref || !row.raw_value_ref || !row.normalized_value_ref || !row.precision_policy_ref || !row.interpretation_ref || !row.unit_ref) throw new Error("resultado sem valor");
  if (row.state !== "NOT_EVALUATED" || row.replay_hash_ref !== "NOT_COMPUTED") throw new Error("resultado de paciente não foi calculado");
  return row;
}

function readInterpretation(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  result_ref: string; rule_refs: string[]; population_ref: string; jurisdiction: string; limitations: string[];
  evidence_refs: string[]; review_state: string; display_message_key: string;
}) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs.length) throw new Error("interpretação sem identidade");
  if (!row.result_ref || !row.rule_refs.length || !row.population_ref || !row.jurisdiction || !row.limitations.length || !row.evidence_refs.length) throw new Error("interpretação sem limite");
  if (!row.review_state || !row.display_message_key) throw new Error("interpretação sem revisão");
  if (row.review_state !== "not_reviewed" || row.population_ref !== "not_reviewed") throw new Error("interpretação não foi revisada");
  return row;
}

function readField(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  field_path: string; semantic_concept_ref: string; value_type: string; authority_binding_ref: string;
  privacy_policy: string; applicability_ref: string; unit_ref: string; validation_rule_ids: string[];
  message_key: string; allowed_values_ref: string;
}) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs.length) throw new Error("campo sem identidade");
  if (!row.field_path || !row.semantic_concept_ref || !row.value_type || !row.authority_binding_ref) throw new Error("campo sem tipo");
  if (row.privacy_policy !== "NEVER_PERSIST" || row.applicability_ref !== "HOLD") throw new Error("campo não pode ser gravado nem aplicado");
  if (!row.unit_ref || !row.validation_rule_ids.length || !row.message_key || !row.allowed_values_ref) throw new Error("campo sem validação");
  return row;
}

function readComponent(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  component_key: string; owner_module: string; semantic_role: string; props_schema_ref: string; state_machine_ref: string;
  design_system_token_refs: string[]; a11y_profile_ref: string; reusability_scope: string; deprecated_aliases: string[]; exceptions: string[];
}) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs.length) throw new Error("componente sem identidade");
  if (!row.component_key || !row.owner_module || !row.semantic_role || !row.props_schema_ref || !row.state_machine_ref) throw new Error("componente sem dono");
  if (!row.design_system_token_refs.length || !row.a11y_profile_ref || !row.reusability_scope || !row.deprecated_aliases || !row.exceptions) throw new Error("componente sem perfil");
  if (row.a11y_profile_ref !== "NOT_MEASURED" || !existsSync(row.owner_module)) throw new Error("acessibilidade do componente não foi medida");
  return row;
}

function readTool(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  tool_kind: string; input_bindings: string[]; engine_ref: string; result_schema_ref: string; privacy_profile: string;
  safety_profile: string; test_vector_refs: string[]; release_gate: string; inference_policy_ref: string; ui_profile_ref: string;
  output_precision_policy_ref: string; source_ids: string[]; authority_binding_refs: string[]; field_definition_refs: string[];
  formula_ref: string; rule_refs: string[]; interpretation_ref: string; result_ref: string; component_refs: string[];
  about_tool: { objetivo: string; escopo: string; populacao: string; publico_alvo: string; contexto_assistencial: string; limitacoes: string[] };
  required_fields: string[]; conditional_fields: { field_path: string; when: string }[];
  visibility: { interno: string[]; sempre: string[]; sob_demanda: string[]; regulatorio: string[]; nunca_para_targeting: string[] };
  evidence_refs: string[]; patient_safety: { certs: string[]; goals: string[] }; seo_profile_ref: string; i18n_profile_ref: string; analytics_profile_ref: string;
}) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs.length) throw new Error("ferramenta sem identidade");
  if (!row.tool_kind || !row.input_bindings.length || !row.engine_ref || !row.result_schema_ref || !row.privacy_profile) throw new Error("ferramenta sem motor");
  if (!row.safety_profile || !row.test_vector_refs.length || !row.release_gate || !row.inference_policy_ref || !row.ui_profile_ref) throw new Error("ferramenta sem portão");
  if (!row.output_precision_policy_ref || !row.source_ids.length || !row.authority_binding_refs.length || !row.field_definition_refs.length) throw new Error("ferramenta sem campo");
  if (!row.formula_ref || !row.rule_refs.length || !row.interpretation_ref || !row.result_ref || !row.component_refs.length) throw new Error("ferramenta sem resultado");
  if (!row.about_tool.objetivo || !row.about_tool.escopo || !row.about_tool.populacao || !row.about_tool.publico_alvo || !row.about_tool.contexto_assistencial || !row.about_tool.limitacoes.length) throw new Error("ferramenta sem descrição");
  if (!row.required_fields.length || !row.conditional_fields || !row.visibility.nunca_para_targeting.length || !row.evidence_refs.length) throw new Error("ferramenta sem visibilidade");
  if (!row.patient_safety.certs.length || !row.patient_safety.goals.length || !row.seo_profile_ref || !row.i18n_profile_ref || !row.analytics_profile_ref) throw new Error("ferramenta sem perfil");
  if (row.release_gate !== "HOLD_HUMAN" || row.analytics_profile_ref !== "NONE" || row.patient_safety.certs.includes("CERTIFIED")) throw new Error("ferramenta não está liberada");
  if (row.about_tool.populacao !== "not_reviewed") throw new Error("população da ferramenta não foi revisada");
  return row;
}

function readInference(row: {
  schema_version: string; canonical_id: string; version: string; status: string; updated_at: string; provenance_refs: string[];
  inference_class: string; allowed_use: string[]; source_claim_refs: string[]; model_or_rule_ref: string;
  human_review: string; prohibited_authority_mutation: boolean;
}) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs.length) throw new Error("inferência sem identidade");
  if (row.inference_class !== "DETERMINISTIC" || !row.allowed_use.length || !row.source_claim_refs.length) throw new Error("inferência fora do motor determinístico");
  if (!existsSync(row.model_or_rule_ref) || row.human_review !== "HOLD_HUMAN" || row.prohibited_authority_mutation !== true) throw new Error("inferência não pode alterar norma");
  return row;
}

const formulasRead = all.map((tool) => readFormula({
  ...identity(`formula.${tool.slug}`, `src/lib/tools/catalog.ts#${tool.slug}`),
  expression_ast_ref: expressionRef(tool),
  input_field_refs: inputs(tool),
  output_quantity_ref: tool.outputs?.[0]?.id ?? "escore",
  rounding_mode: "HALF_EVEN",
  rounding_stage: "output",
  calculation_precision: 15,
  display_precision: tool.outputs?.length ? Math.max(...tool.outputs.map((output) => output.digits)) : 0,
  test_vector_refs: ["NOT_PROVIDED"],
  source_binding_refs: tool.sourceIds?.length ? tool.sourceIds : ["HOLD"],
  override_justification_ref: "NONE",
}));

const rules = all.map((tool) => readRule({
  ...identity(`rule.${tool.slug}`, `src/lib/tools/engine.ts`),
  rule_kind: tool.kind === "escala" ? "SCORE_SUM" : "FORMULA",
  antecedents: inputs(tool),
  consequences: tool.bands?.length ? tool.bands.map((band) => band.label) : (tool.outputs ?? []).map((output) => output.id).concat(["escore"]).slice(0, 8),
  authority_binding_refs: ["HOLD"],
  applicability_ref: "HOLD",
  fail_mode: "HOLD",
  test_vector_refs: ["NOT_PROVIDED"],
}));

const results = all.map((tool) => readResult({
  ...identity(`result.${tool.slug}`, `src/lib/tools/engine.ts`),
  tool_ref: tool.slug,
  raw_value_ref: "input",
  normalized_value_ref: "engine.outputs",
  precision_policy_ref: "roundTiesToEven",
  interpretation_ref: `interpretation.${tool.slug}`,
  state: "NOT_EVALUATED",
  replay_hash_ref: "NOT_COMPUTED",
  unit_ref: tool.outputs?.[0]?.unit || "score",
}));

const interpretations = all.map((tool) => readInterpretation({
  ...identity(`interpretation.${tool.slug}`, `src/lib/tools/catalog.ts#${tool.slug}`),
  result_ref: tool.slug,
  rule_refs: [`rule.${tool.slug}`],
  population_ref: "not_reviewed",
  jurisdiction: "not_reviewed",
  limitations: [disclaimer, ...(tool.holds ?? [])],
  evidence_refs: tool.references?.length ? tool.references : ["not_reviewed"],
  review_state: "not_reviewed",
  display_message_key: tool.bands?.[0]?.label ?? tool.outputs?.[0]?.label ?? "not_reviewed",
}));

const fields = all.flatMap((tool) => {
  const rows = [
    ...(tool.criteria ?? []).map((item) => ({ id: item.id, value_type: "integer", unit_ref: "score", message_key: item.help, allowed_values_ref: "choices", validation_rule_ids: ["choice"] })),
    ...(tool.fields ?? []).map((item) => ({ id: item.id, value_type: "decimal", unit_ref: item.unit, message_key: item.label, allowed_values_ref: "HOLD", validation_rule_ids: ["min-max"] })),
    ...(tool.selects ?? []).map((item) => ({ id: item.id, value_type: "integer", unit_ref: "none", message_key: item.label, allowed_values_ref: "options", validation_rule_ids: ["choice"] })),
    ...(tool.metaFields ?? []).map((item) => ({ id: item.id, value_type: "string", unit_ref: "none", message_key: item.label, allowed_values_ref: "options", validation_rule_ids: ["choice"] })),
  ];
  const usable = rows.length ? rows : [{ id: "NONE", value_type: "none", unit_ref: "none", message_key: "not_reviewed", allowed_values_ref: "HOLD", validation_rule_ids: ["HOLD"] }];
  return usable.map((item) => readField({
    ...identity(`field.${tool.slug}.${item.id}`, `src/lib/tools/catalog.ts#${tool.slug}`),
    field_path: `${tool.slug}.${item.id}`,
    semantic_concept_ref: item.id,
    value_type: item.value_type,
    authority_binding_ref: "HOLD",
    privacy_policy: "NEVER_PERSIST",
    applicability_ref: "HOLD",
    unit_ref: item.unit_ref || "none",
    validation_rule_ids: item.validation_rule_ids,
    message_key: item.message_key || "not_reviewed",
    allowed_values_ref: item.allowed_values_ref,
  }));
});

const component = readComponent({
  ...identity("component.clinical-form", "src/components/tools/clinical-form.tsx"),
  component_key: "clinical-form",
  owner_module: "src/components/tools/clinical-form.tsx",
  semantic_role: "form",
  props_schema_ref: "ClinicalTool",
  state_machine_ref: "src/lib/tools/tool-state.ts",
  design_system_token_refs: ["navy", "sky", "ink", "canvas", "foco"],
  a11y_profile_ref: "NOT_MEASURED",
  reusability_scope: "tool-page",
  deprecated_aliases: [],
  exceptions: [],
});

const toolRows = all.map((tool) => readTool({
  ...identity(`tool.${tool.slug}`, `src/lib/tools/catalog.ts#${tool.slug}`),
  tool_kind: tool.kind === "escala" ? "ESCALA" : "CALCULADORA",
  input_bindings: inputs(tool).map((id) => `${tool.slug}.${id}`),
  engine_ref: "src/lib/tools/engine.ts",
  result_schema_ref: `result.${tool.slug}`,
  privacy_profile: "NO_SENSITIVE_CAPTURE",
  safety_profile: "HOLD",
  test_vector_refs: ["NOT_PROVIDED"],
  release_gate: "HOLD_HUMAN",
  inference_policy_ref: "DETERMINISTIC",
  ui_profile_ref: "src/components/tools/clinical-form.tsx",
  output_precision_policy_ref: "roundTiesToEven",
  source_ids: tool.sourceIds?.length ? tool.sourceIds : ["HOLD"],
  authority_binding_refs: ["HOLD"],
  field_definition_refs: inputs(tool).map((id) => `field.${tool.slug}.${id}`),
  formula_ref: `formula.${tool.slug}`,
  rule_refs: [`rule.${tool.slug}`],
  interpretation_ref: `interpretation.${tool.slug}`,
  result_ref: `result.${tool.slug}`,
  component_refs: ["component.clinical-form"],
  about_tool: {
    objetivo: tool.lead,
    escopo: tool.category,
    populacao: "not_reviewed",
    publico_alvo: "not_reviewed",
    contexto_assistencial: tool.nandaMode,
    limitacoes: [disclaimer, ...(tool.holds ?? [])],
  },
  required_fields: inputs(tool),
  conditional_fields: [],
  visibility: {
    interno: ["engine"],
    sempre: ["resultado"],
    sob_demanda: ["howTo"],
    regulatorio: tool.sourceIds ?? [],
    nunca_para_targeting: ["nome", "idade", "setor", "data"],
  },
  evidence_refs: tool.references?.length ? tool.references : ["not_reviewed"],
  patient_safety: { certs: ["NONE"], goals: [tool.nandaMode] },
  seo_profile_ref: "not_reviewed",
  i18n_profile_ref: "pt-BR",
  analytics_profile_ref: "NONE",
}));

const inference = readInference({
  ...identity("inference.engine", "src/lib/tools/engine.ts"),
  inference_class: "DETERMINISTIC",
  allowed_use: ["compute"],
  source_claim_refs: ["not_reviewed"],
  model_or_rule_ref: "src/lib/tools/engine.ts",
  human_review: "HOLD_HUMAN",
  prohibited_authority_mutation: true,
});

console.log(JSON.stringify({
  tools: toolRows.length,
  formulas: formulasRead.length,
  rules: rules.length,
  results: results.length,
  interpretations: interpretations.length,
  fields: fields.length,
  components: component ? 1 : 0,
  inference: inference ? 1 : 0,
}));
