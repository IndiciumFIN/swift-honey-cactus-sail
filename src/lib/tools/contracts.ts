/**
 * Contrato universal de ferramenta — espelho do sistema CKO.
 *
 * Este arquivo é a PONTE entre o site e o `CKO_Sistema_Universal_Contratos_Canonicos`.
 * Os nomes de campo e as listas de obrigatórios aqui espelham, um a um, os `required`
 * dos schemas do pacote:
 *
 *   CKO                                    aqui
 *   ────────────────────────────────────   ──────────────────────────────────────────
 *   source.schema.json                     FonteNormativa
 *   authority_binding.schema.json          AuthorityBinding
 *   field_definition.schema.json           CampoDefinido
 *   formula.schema.json                    FormulaContrato
 *   clinical_rule.schema.json              RegraClinica
 *   clinical_result.schema.json            ResultadoContrato
 *   interpretation.schema.json             InterpretacaoContrato
 *   inference.schema.json                  InferenciaContrato
 *   tool.schema.json                       ToolContrato
 *   component.schema.json                  ComponenteContrato
 *
 * A REGRA que os dois lados obedecem: `UTC-003` — nenhum dado clínico, limite, unidade,
 * formula, interpretacao, texto clinico, populacao ou regra pode ser fonte de verdade
 * INLINE em HTML/JS/template. E `UTC-001` — a fonte autoritativa e o requisito precedem a
 * implementacao; nenhuma ferramenta define primeiro uma regra clinica para depois procurar
 * uma referencia.
 *
 * Nao e uma reinterpretacao: e a mesma forma, com a mesma exigencia de campo por campo.
 * O que o gate cobrar e o que o CKO cobra.
 */

/* ── identidade compartilhada (CONTRACT_CATALOG.md: "Shared identity and fields") ── */
export type EstadoContrato =
  | "CANDIDATE"
  | "DRAFT"
  | "SOURCE_QUALIFIED"
  | "EVIDENCE_BOUND"
  | "REVIEW_REQUIRED"
  | "ASSURED"
  | "ELIGIBLE_FOR_RELEASE"
  | "RELEASED"
  | "RETIRED"
  | "HOLD_HUMAN";

export type IdentidadeContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
};

/* ── source.schema.json ─────────────────────────────────────────────────── */
export type TipoFonte =
  | "OFFICIAL_LAW"
  | "REGULATOR"
  | "STANDARD"
  | "TERMINOLOGY"
  | "PRIMARY_STUDY"
  | "GUIDELINE"
  | "TEXTBOOK"
  | "DATASET_API"
  | "SOFTWARE"
  | "IMAGE"
  | "INTERNAL_GOVERNED";

export type FonteNormativa = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  source_type: TipoFonte;
  title: string;
  /** Quem assina: "Conselho Federal de Medicina (CFM)", "CAPES/MEC", "OMS/WHO". */
  authority: string;
  locator: { uri: string; pinpoint: string };
  /** "PUBLIC_DOMAIN" | "LICENSED" | "UNKNOWN" | "PERMISSION_GRANTED". */
  rights: string;
  /** "BR" para a autoridade brasileira. E o eixo do produto. */
  jurisdiction: string;
  retrieved_at: string;
  integrity: { sha256: string; snapshot_ref: string };
  effective_from?: string;
  effective_until?: string;
  license_ref?: string;
  language?: string;
  /** Citacao ABNT NBR 6023:2018 para exibicao. */
  citacao?: string;
};

/* ── authority_binding.schema.json ──────────────────────────────────────── */
export type AuthorityBinding = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  /** Caminho do campo dentro da ferramenta. Um binding POR CAMPO (UTC-002). */
  field_path: string;
  requirement_id: string;
  /** `source_ids` referencia `FonteNormativa.canonical_id`. */
  source_ids: string[];
  /** Valores de authority_binding.schema.json. CLINICAL nao e um deles e nao vira CLINICAL_EVIDENCE. */
  authority_class: string;
  validity: { from?: string; until?: string; jurisdiction?: string };
  /** "ALLOW" | "HOLD_HUMAN" | "REJECT" | "NOT_APPLICABLE_JUSTIFIED". */
  decision: string;
  validator_ids?: string[];
  evidence_bundle_ids?: string[];
  exception_reason?: string;
};

/* ── field_definition.schema.json ───────────────────────────────────────── */
export type CampoDefinido = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  field_path: string;
  semantic_concept_ref: string;
  value_type: string;
  authority_binding_ref: string;
  /** "NEVER_PERSIST" | "SESSION_ONLY" | "LOCAL_NON_SENSITIVE" | "LOCAL_WITH_CONSENT". */
  privacy_policy: string;
  applicability_ref: string;
  unit_ref?: string;
  validation_rule_ids?: string[];
  message_key?: string;
  allowed_values_ref?: string;
};

/* ── formula.schema.json ────────────────────────────────────────────────── */
export type FormulaContrato = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  expression_ast_ref: string;
  input_field_refs: string[];
  output_quantity_ref: string;
  /** ABNT NBR 5891:2014 como baseline. */
  rounding_mode: "HALF_EVEN" | "HALF_UP" | "HALF_DOWN" | "TRUNCATE" | "CEILING" | "FLOOR";
  rounding_stage: string;
  calculation_precision: number;
  display_precision: number;
  test_vector_refs: string[];
  source_binding_refs: string[];
  override_justification_ref?: string;
};

/* ── clinical_rule.schema.json ──────────────────────────────────────────── */
export type RegraClinica = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  rule_kind: string;
  antecedents: string[];
  consequences: string[];
  authority_binding_refs: string[];
  applicability_ref: string;
  /** UTC-023: regra que falha e HOLD, nunca chute. */
  fail_mode: string;
  test_vector_refs?: string[];
};

/* ── clinical_result.schema.json ────────────────────────────────────────── */
export type ResultadoContrato = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  tool_ref: string;
  raw_value_ref: string;
  normalized_value_ref: string;
  precision_policy_ref: string;
  interpretation_ref: string;
  /** UTC-023: os sete estados. */
  state:
    | "NOT_EVALUATED"
    | "INCOMPLETE"
    | "READY"
    | "CALCULATING"
    | "CALCULATED"
    | "INVALID"
    | "BLOCKED"
    | "ERROR";
  replay_hash_ref: string;
  unit_ref?: string;
};

/* ── interpretation.schema.json ─────────────────────────────────────────── */
export type InterpretacaoContrato = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  result_ref: string;
  rule_refs: string[];
  population_ref: string;
  jurisdiction: string;
  limitations: string[];
  evidence_refs: string[];
  review_state: string;
  display_message_key?: string;
};

/* ── inference.schema.json ──────────────────────────────────────────────── */
export type InferenciaContrato = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  inference_class:
    | "DETERMINISTIC"
    | "RULE_BASED"
    | "ONTOLOGICAL"
    | "SEMANTIC"
    | "STATISTICAL"
    | "PROBABILISTIC"
    | "LLM_ASSISTED"
    | "HYBRID";
  allowed_use: string[];
  source_claim_refs: string[];
  model_or_rule_ref: string;
  human_review: string;
  /** UTC-027: inferencia nunca altera formula, threshold, dose, classificacao ou norma. */
  prohibited_authority_mutation: boolean;
};

/* ── component.schema.json ──────────────────────────────────────────────── */
export type ComponenteContrato = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  component_key: string;
  owner_module: string;
  semantic_role: string;
  props_schema_ref: string;
  state_machine_ref: string;
  design_system_token_refs: string[];
  a11y_profile_ref: string;
  reusability_scope: string;
  deprecated_aliases?: string[];
  exceptions?: string[];
};

/* ── tool.schema.json ───────────────────────────────────────────────────── */
export type ToolContrato = IdentidadeContrato & {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  tool_kind: "ESCALA" | "CALCULADORA";
  input_bindings: string[];
  engine_ref: string;
  result_schema_ref: string;
  privacy_profile: string;
  safety_profile: string;
  test_vector_refs: string[];
  release_gate: string;
  inference_policy_ref?: string;
  ui_profile_ref?: string;
  output_precision_policy_ref?: string;
  /* campos do CKO que o site usa, por serem exigidos pela politica */
  source_ids: string[];
  authority_binding_refs: string[];
  field_definition_refs: string[];
  formula_ref: string;
  rule_refs: string[];
  interpretation_ref: string;
  result_ref: string;
  component_refs: string[];
  about_tool: {
    objetivo: string;
    escopo: string;
    populacao: string;
    publico_alvo: string;
    contexto_assistencial: string;
    limitacoes: string[];
  };
  /** UTC-018/UTC-019: obrigatoriedade declarativa, nunca so asterisco. */
  required_fields: string[];
  conditional_fields: { field_path: string; when: string }[];
  /** §14: o que o usuario ve. */
  visibility: {
    interno: string[];
    sempre: string[];
    sob_demanda: string[];
    regulatorio: string[];
    nunca_para_targeting: string[];
  };
  evidence_refs: string[];
  patient_safety: { certs: string[]; goals: string[] };
  seo_profile_ref: string;
  i18n_profile_ref: string;
  analytics_profile_ref: string;
};

/* ── privacy_profile: a emenda v1.2.0 ───────────────────────────────────── */
export type PrivacyProfile = {
  /** "NO_SENSITIVE_CAPTURE" — principio da §10. */
  sensitive_capture: "NO_SENSITIVE_CAPTURE";
  /** "NO_LGPD_CAPTURE" — emenda v1.2.0 para contexto assistencial. */
  lgpd_capture: "NO_LGPD_CAPTURE";
  /** Campos opcionais, mascarados por padrao. */
  optional_context_fields: { field_path: string; masked: boolean; mask_strategy: "FULL" | "PARTIAL" | "NONE"; capture: "DISABLED" }[];
  forbidden_fields: string[];
  persistence: "NONE";
  transmission: "NONE";
  analytics: "EXCLUDED";
  advertising: "EXCLUDED";
  logs: "EXCLUDED";
};

/* ── a politica de referencia, versionada ───────────────────────────────── */
export const POLITICA_FERRAMENTAS = {
  id: "CKO-POL-UT-001",
  versao: "1.2.0",
  base: "CKO-POL-UT-001@1.1.0",
  emenda: "CKO-POL-UT-001-EMENDA-v1.2.0",
  fonte_normativa: "CKO-POL-UT-001",
  fonte_contratos: "CKO_Sistema_Universal_Contratos_Canonicos_v0.1.0",
  /** §16: o gate de MD esta fechado; Clinical Calculators/Scales herdam HOLD. */
  md_gate: "CLOSED" as "OPEN" | "CLOSED",
  camada_herdada: "Clinical Calculators; Scales & Scores",
  release_gate: "HOLD_HUMAN",
} as const;

/**
 * O gate herdado. Enquanto o gate de MD estiver fechado, uma ferramenta nao pode
 * entrar em `RELEASED` — ela fica em `EVIDENCE_BOUND` e a pagina declara o HOLD.
 * Nao e excecao minha: e a nota de controle da politica v1.1.0 e a §16.
 */
export function estadoPublicavel(estado: EstadoContrato): boolean {
  if (POLITICA_FERRAMENTAS.md_gate === "CLOSED" && estado === "RELEASED") return false;
  return estado !== "HOLD_HUMAN";
}

export type MaquinaEstadoContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  states: string[];
  initial_state: string;
  transitions: string[][];
  side_effect_policy: "NONE" | "AUDIT_ONLY";
};

export type ReferenciaContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  source_id: string;
  citation_style: string;
  direct_uri: string;
  citation_type: string;
  locator: string;
  accessed_at: string;
  rights_status: string;
};

export type ReleaseGateContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  upstream_gate_refs: string[];
  required_approvals: string[];
  evidence_bundle_refs: string[];
  decision: "HOLD_HUMAN" | "REJECTED";
  replay_hash: string;
  deployment_scope: string;
};

export type RuntimeTestContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: EstadoContrato;
  updated_at: string;
  provenance_refs: string[];
  target_ref: string;
  test_kind: string;
  viewport: string;
  steps: string[];
  assertions: string[];
  source_version_refs: string[];
  run_status: "PASS" | "FAIL";
  evidence_ref: string;
};

export type FindContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  finding_type: string;
  severity: string;
  fact: string;
  evidence_refs: string[];
  root_cause_status: string;
  remediation_task_refs: string[];
};

export type BibliotecaContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  slug: string;
  title_key: string;
  library_kind: string;
  object_ids: string[];
  hub_profile_id: string;
  object_profile_id: string;
  publication_gate: "CLOSED";
};

export type RotaContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  object_id: string;
  locale: string;
  path: string;
  canonical_ref: string;
  robots_status: "NOT_DECIDED";
  route_kind: string;
};

export type I18nContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  locale: string;
  key: string;
  value: string;
  source_locale: string;
  translation_status: string;
  clinical_review: string;
};

export type PrivacidadeContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  privacy_class: "NO_SENSITIVE_CAPTURE";
  sensitive_capture: "NO_SENSITIVE_CAPTURE";
  allowed_persistence: "NONE";
  analytics_allowlist: string[];
  advertising_policy: "EXCLUDED";
};

export type EvidenciaAuditoriaContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  artifact_ref: string;
  validator_id: string;
  test_case_id: string;
  result: "PASS" | "FAIL";
  run_at: string;
  input_sha256: string;
  output_sha256: string;
  runner_version: string;
};

export type ChecagemSegurancaContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  rule_refs: string[];
  severity: string;
  trigger_states: string[];
  actions: string[];
  source_refs: string[];
  disclosure_policy: string;
};

export type PublicacaoContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  artifact_id: string;
  resolved_projection_id: string;
  required_gate_ids: string[];
  gate_results: string[];
  human_approval: false;
  output_sha256: string;
};

export type FluxoContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  workflow_kind: string;
  stages: string[];
  failure_policy: "FAIL_CLOSED";
  publication_restriction: "CLOSED";
};

export type AplicabilidadeContrato = {
  schema_version: string;
  canonical_id: string;
  version: string;
  status: string;
  updated_at: string;
  provenance_refs: string[];
  jurisdiction: string;
  population_ref: string;
  indications: string[];
  exclusions: string[];
  decision: "HOLD";
  source_refs: string[];
};



