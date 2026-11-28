/** Contratos dos schemas antes ausentes. A evidência é arquivo local. Nada é publicado. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const id = (canonical_id, provenance_refs) => ({
  schema_version: "0.1.0",
  canonical_id,
  version: "1",
  status: "CANDIDATE",
  updated_at: "not_reviewed",
  provenance_refs,
});

function must(path) {
  readFileSync(path);
  return path;
}

export function readAccessibility(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("acessibilidade sem identidade");
  if (!row.target_standard || !row.keyboard_contract_ref || !row.focus_ref || !row.contrast_test_ref || !row.alt_text_ref) throw new Error("acessibilidade sem critério");
  if (!row.responsive_breakpoints?.length || !row.test_evidence_refs?.length) throw new Error("acessibilidade sem evidência");
  if (row.contrast_test_ref === "PASS" || row.status === "RELEASED") throw new Error("contraste não foi medido");
  return row;
}
export function readAdvertising(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("publicidade sem identidade");
  if (!row.placement_ref || !row.eligibility_ref || !row.consent_ref || !row.brand_safety_ref) throw new Error("publicidade sem regra");
  if (row.audience_context_only !== true || row.sensitive_targeting !== false || row.clinical_zone_exclusion !== true) throw new Error("publicidade em zona clínica é proibida");
  return row;
}
export function readAgent(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("agente sem identidade");
  if (!row.agent_type || !row.reads?.length || !row.writes?.length || !row.depends_on?.length) throw new Error("agente sem escopo");
  if (!row.control_scope || !row.failure_policy || !row.maker_checker_auditor_role) throw new Error("agente sem separação de papel");
  if (row.control_scope !== "NOT_ADMITTED" || row.status === "RELEASED") throw new Error("agente não está admitido");
  return row;
}
export function readAnalytics(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("analytics sem identidade");
  if (!row.event_kind || !row.sensitive_exclusion?.length || !row.consent_ref || !row.retention_policy_ref) throw new Error("analytics sem exclusão");
  if (row.property_allowlist.length !== 0 || row.event_kind !== "NONE") throw new Error("evento clínico não entra em analytics");
  return row;
}
export function readAssessment(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("avaliação sem identidade");
  if (!row.learning_objective_ref || !row.prompt_key || !row.answer_key_ref || !row.scoring_rule_ref || !row.difficulty_source_ref) throw new Error("avaliação sem chave");
  if (!row.rationale_claim_refs?.length || !row.evidence_refs?.length) throw new Error("avaliação sem evidência");
  if (row.answer_key_ref !== "HOLD" || row.status === "RELEASED") throw new Error("gabarito não está homologado");
  return row;
}
export function readCanonical(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("objeto sem identidade");
  if (!row.object_type || !row.localized_title_keys?.length || !Array.isArray(row.field_binding_ids) || !Array.isArray(row.relationship_ids)) throw new Error("objeto sem tipo");
  if (!row.clinical_claim_ids?.length || !row.visibility) throw new Error("objeto sem visibilidade");
  if (row.visibility === "RELEASED" || row.status === "RELEASED") throw new Error("objeto canônico não foi publicado");
  return row;
}
export function readClaim(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("afirmação sem identidade");
  if (!row.object_id || !row.assertion_key || !row.source_ids?.length || !row.binding_ids?.length) throw new Error("afirmação sem objeto");
  if (!row.jurisdiction || !row.applicability || !row.review) throw new Error("afirmação sem revisão");
  if (row.review !== "not_reviewed" || row.status === "RELEASED") throw new Error("afirmação não foi revisada");
  return row;
}
export function readDesign(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("design sem identidade");
  if (!row.site_ds_registry_ref || !row.token_mappings?.length || !row.component_mappings?.length || !row.collision_policy) throw new Error("design sem paleta");
  if (row.collision_policy !== "KEEP_FROZEN_PALETTE") throw new Error("a paleta congelada não pode ser sobrescrita");
  return row;
}
export function readDevice(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("dispositivo sem identidade");
  if (!row.device_class_ref || !row.material_refs?.length || !row.dimension_refs?.length || !row.sterility_ref) throw new Error("dispositivo sem classe");
  if (!row.regulatory_ref || !row.indications_refs?.length || !row.risk_refs?.length) throw new Error("dispositivo sem registro");
  if (row.regulatory_ref !== "HOLD" || row.status === "RELEASED") throw new Error("registro sanitário não está homologado");
  return row;
}
export function readExport(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("exportação sem identidade");
  if (!row.channel || !row.field_policy_refs?.length || !row.redaction_policy_ref || !row.citation_format_ref) throw new Error("exportação sem política");
  if (!row.copyright_policy_ref || !row.output_format || !row.page_profile_ref) throw new Error("exportação sem formato");
  if (row.output_format !== "NOT_GENERATED") throw new Error("nenhum arquivo de exportação foi gerado");
  return row;
}
export function readLaboratory(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("exame sem identidade");
  if (!row.analyte_ref || !row.specimen_ref || !row.method_ref || !row.unit_ref || !row.population_ref) throw new Error("exame sem analito");
  if (!row.reference_range_rule_refs?.length || !row.source_refs?.length) throw new Error("exame sem fonte");
  if (row.reference_range_rule_refs.includes("RELEASED") || row.specimen_ref !== "HOLD") throw new Error("faixa de referência não foi criada");
  return row;
}
export function readLearning(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("recurso sem identidade");
  if (!row.canonical_topic_ids?.length || !row.resource_type || !row.projection_profile_ref) throw new Error("recurso sem tema");
  if (!row.learning_objective_refs?.length || !row.assessment_refs?.length || !row.source_claim_ids?.length || !row.privacy_profile) throw new Error("recurso sem objetivo");
  if (row.resource_type !== "micro_lesson_candidate" || row.status === "RELEASED") throw new Error("lição não está admitida");
  return row;
}
export function readMeasurement(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("medição sem identidade");
  if (!row.quantity_kind || !row.dimension_ref || !row.canonical_unit_ref || !row.precision_policy_ref || !row.conversion_refs?.length) throw new Error("medição sem unidade");
  if (row.precision_policy_ref !== "roundTiesToEven") throw new Error("o arredondamento do motor é roundTiesToEven");
  return row;
}
export function readMedication(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("medicamento sem identidade");
  if (!row.substance_ref || !row.presentation_refs?.length || !row.form_refs?.length || !row.route_refs?.length) throw new Error("medicamento sem apresentação");
  if (!row.regulatory_registration_ref || !row.concentration_refs?.length || !row.license_ref || !row.safety_rule_refs?.length) throw new Error("medicamento sem licença");
  if (row.license_ref !== "UNKNOWN" || row.regulatory_registration_ref !== "HOLD") throw new Error("registro do medicamento não está homologado");
  return row;
}
export function readSeo(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("seo sem identidade");
  if (!row.route_registry_ref || !row.object_ref || !row.locale || !row.title_key || !row.description_key) throw new Error("seo sem rota");
  if (!row.og_media_ref || !row.structured_data_type_ref) throw new Error("seo sem mídia");
  if (row.canonical_derived !== false || row.title_key !== "not_reviewed") throw new Error("metadado de busca não foi revisado");
  return row;
}
export function readMonitoring(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("monitor sem identidade");
  if (!row.monitor_kind || !row.source_ref || !row.check_schedule_ref || !row.trigger_conditions?.length) throw new Error("monitor sem gatilho");
  if (!row.alert_owner_ref || !row.remediation_workflow_ref || !row.fail_state) throw new Error("monitor sem dono");
  if (row.fail_state !== "HOLD") throw new Error("monitor não promove vigência");
  return row;
}
export function readPerformance(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("orçamento sem identidade");
  if (!row.metric || !row.target || !row.unit || !row.scenario || !row.measurement_tool_ref || !row.evidence_ref || !row.enforcement) throw new Error("orçamento sem medida");
  if (row.enforcement !== "NOT_ENFORCED" || row.metric !== "NOT_MEASURED") throw new Error("não há medida de performance");
  return row;
}
export function readProcedure(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("procedimento sem identidade");
  if (!row.professional_scope_ref || !row.indication_claim_refs?.length || !row.contraindication_claim_refs?.length) throw new Error("procedimento sem escopo");
  if (!row.step_claim_refs?.length || !row.resource_refs?.length || !row.safety_rules?.length || !row.source_refs?.length) throw new Error("procedimento sem passo");
  if (row.professional_scope_ref !== "HOLD") throw new Error("escopo profissional não foi concedido");
  return row;
}
export function readProjection(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("projeção sem identidade");
  if (!row.source_object_ids?.length || !row.template_profile_id || !row.block_bindings?.length) throw new Error("projeção sem bloco");
  if (!row.output || !row.renderer_ref || !row.gate_results?.length) throw new Error("projeção sem renderer");
  if (row.output !== "NOT_RELEASED") throw new Error("projeção não está publicada");
  return row;
}
export function readProtocol(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("protocolo sem identidade");
  if (!row.issuing_authority_ref || !row.jurisdiction || !row.effective_from || !row.population_ref) throw new Error("protocolo sem autoridade");
  if (!row.decision_rule_refs?.length || !row.source_refs?.length || !row.version_change_policy) throw new Error("protocolo sem política");
  if (row.version_change_policy !== "NO_LEGAL_FORCE_PROMOTED") throw new Error("metadado normativo não vira vigência");
  return row;
}
export function readRelation(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("relação sem identidade");
  if (!row.subject_id || !row.predicate || !row.object_id || !row.semantic_mapping || !row.source_ids?.length) throw new Error("relação sem pontas");
  if (row.status === "RELEASED") throw new Error("relação não entra em release");
  return row;
}
export function readResearch(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("pesquisa sem identidade");
  if (!row.research_type || !row.question_ref || !row.study_design_ref || !row.ethics_review_policy) throw new Error("pesquisa sem desenho");
  if (!row.instrument_refs?.length || !row.population_sampling_ref || !row.analysis_plan_ref || !row.reproducibility_refs?.length) throw new Error("pesquisa sem instrumento");
  if (row.ethics_review_policy !== "HOLD_HUMAN" || row.study_design_ref !== "NOT_A_STUDY") throw new Error("não há estudo clínico");
  return row;
}
export function readRisk(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("risco sem identidade");
  if (!row.risk_id || !row.assertion_ref || !row.control_objective || !row.control_kind || !row.test_procedure_ref) throw new Error("risco sem controle");
  if (!row.evidence_population_ref || !row.owner_ref || !row.frequency) throw new Error("risco sem dono");
  if (row.evidence_population_ref !== "NOT_ASSESSED") throw new Error("população de evidência não foi avaliada");
  return row;
}
export function readSearch(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("índice sem identidade");
  if (!row.object_id || !row.locale || !row.indexability || !row.term_keys?.length || !row.source_claim_ids?.length) throw new Error("índice sem termo");
  if (row.indexability !== "NOT_DECIDED") throw new Error("indexação não foi decidida");
  return row;
}
export function readTask(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("tarefa sem identidade");
  if (!row.task_kind || !row.find_ref || !row.policy_ref || !row.validator_ref || !row.depends_on?.length) throw new Error("tarefa sem dependência");
  if (!row.acceptance_tests?.length || !row.executor_role || !row.work_order_ref) throw new Error("tarefa sem aceite");
  if (row.validator_ref !== "NOT_APPROVED") throw new Error("tarefa não foi aprovada");
  return row;
}
export function readTerminology(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("terminologia sem identidade");
  if (!row.code_system || !row.code_system_version || !row.concept_code || !row.canonical_label_key) throw new Error("terminologia sem código");
  if (!row.jurisdiction || !row.rights || !row.mapping_refs?.length) throw new Error("terminologia sem direito");
  if (row.rights !== "UNKNOWN" || row.concept_code !== "NOT_LOADED") throw new Error("código terminológico não foi carregado");
  return row;
}
export function readUi(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("interação sem identidade");
  if (!row.component_ref || !row.action || !row.enabled_when || !row.disabled_when) throw new Error("interação sem ação");
  if (!row.aria_message_key || !row.state_transition_ref || !row.failure_recovery) throw new Error("interação sem recuperação");
  return row;
}
export function readUserState(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("estado de usuário sem identidade");
  if (!row.user_state_kind || !row.target_object_id || !row.payload_class || !row.persistence_policy) throw new Error("estado de usuário sem persistência");
  if (row.persistence_policy !== "NONE" || row.payload_class !== "NO_PATIENT_RECORD") throw new Error("o produto não grava prontuário");
  return row;
}
export function readVaccine(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("vacina sem identidade");
  if (!row.antigen_ref || !row.schedule_ref || !row.target_population_ref || !row.jurisdiction || !row.effective_version_ref) throw new Error("vacina sem calendário");
  if (!row.regulatory_source_refs?.length || !row.contraindication_refs?.length) throw new Error("vacina sem contraindicação");
  if (row.effective_version_ref !== "not_reviewed" || row.regulatory_source_refs.includes("RELEASED")) throw new Error("calendário vacinal não está homologado");
  return row;
}
export function readVisualization(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("visualização sem identidade");
  if (!row.chart_type || !row.data_source_refs?.length || !row.unit_refs?.length || !row.accessible_table_ref) throw new Error("visualização sem tabela");
  if (!row.alt_summary_key || !row.responsive_profile_ref || !row.visual_precision_policy_ref) throw new Error("visualização sem precisão");
  return row;
}
export function readWorkOrder(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at || !row.provenance_refs?.length) throw new Error("ordem sem identidade");
  if (!row.find_id || !row.policy_ref || !row.validator_ref || !row.task_ref || !row.scope || !row.execution_status) throw new Error("ordem sem tarefa");
  if (row.kernel_admission !== false || row.execution_status !== "NOT_APPROVED") throw new Error("ordem não foi admitida no kernel");
  return row;
}

export function readAbsentContracts() {
  const lgpd = must("registers/governance/transversal-source-instances/public/audit/evidence/lei-13-709-2018.json");
  const lbi = must("registers/governance/transversal-source-instances/public/audit/evidence/lei-13-146-2015.json");
  const emag = must("audit/evidence/transversal-acquisition/snapshots/20261024-extended/emag/evidence.json");
  const styles = must("src/styles.css");
  const renderer = must("contracts/cko-editorial/renderer/web/universal_renderer.js");
  const lineagePath = "registers/governance/ncos-regulatory-provision-lineage-20261114.v1.json";
  const lineage = JSON.parse(readFileSync(lineagePath, "utf8"));
  const instrument = lineage.records.instruments[0];
  const amendment = lineage.records.amendments[0];
  const indexPath = "governance/cko/reconciliation/2026-11-14/w7/curriculum/educational/MASTER_CONTENT_INDEX_v0.4.4.json";
  const index = JSON.parse(readFileSync(indexPath, "utf8"));
  const tasks = JSON.parse(readFileSync("registers/governance/r79-domain-wo-mapping-20261031.v1.json", "utf8"));
  const libraries = readdirSync("contracts/cko-bibliotecas/entities/libraries").filter((name) => name.endsWith(".library.json"));
  const sitemap = readFileSync("public/sitemap.xml", "utf8");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (!locs.length) throw new Error("sitemap sem endereço");
  const parsers = readdirSync("packages/cli/parsers").filter((name) => name.endsWith(".py") && name !== "__init__.py" && name !== "test_cinco.py");
  must("contracts/cko-bibliotecas/bindings/content/vancomicina.content.json");
  must("contracts/cko-bibliotecas/entities/libraries/vacinas.library.json");
  must("contracts/cko-bibliotecas/entities/libraries/exames-laboratoriais.library.json");
  must("packages/cli/parsers/coso.py");
  must("packages/cli/parsers/pni.py");
  must("src/lib/tools/numeric-rule.ts");
  must("src/lib/research/abnt.ts");
  must("src/components/tools/clinical-form.tsx");

  const accessibility = readAccessibility({
    ...id("accessibility.emag", [emag, lbi]),
    target_standard: "eMAG 3.1; WCAG 2.2; Lei 13.146/2015",
    keyboard_contract_ref: "docs/ICON_COUNTRY_DECISIONS.md",
    focus_ref: styles,
    contrast_test_ref: "NOT_MEASURED",
    alt_text_ref: "NOT_IMPLEMENTED",
    responsive_breakpoints: ["1440", "390"],
    test_evidence_refs: [emag],
  });
  const advertising = readAdvertising({
    ...id("advertising.excluded", [lgpd]),
    placement_ref: "NONE",
    eligibility_ref: "Lei 13.709/2018",
    audience_context_only: true,
    sensitive_targeting: false,
    consent_ref: "NOT_APPLICABLE_EXCLUDED",
    brand_safety_ref: "clinical_zone",
    clinical_zone_exclusion: true,
  });
  const agent = readAgent({
    ...id("agent.absent", ["docs/CKO-POL-UT-001.md"]),
    agent_type: "ABSENT",
    reads: ["none"],
    writes: ["none"],
    depends_on: ["HOLD_HUMAN"],
    control_scope: "NOT_ADMITTED",
    failure_policy: "FAIL_CLOSED",
    maker_checker_auditor_role: "UNASSIGNED",
  });
  const analytics = readAnalytics({
    ...id("analytics.none", [lgpd]),
    event_kind: "NONE",
    property_allowlist: [],
    sensitive_exclusion: ["clinical_value", "patient_identifier"],
    consent_ref: "Lei 13.709/2018",
    retention_policy_ref: "NONE",
  });
  const assessment = readAssessment({
    ...id("assessment.candidate", [indexPath]),
    learning_objective_ref: "not_admitted",
    prompt_key: "candidate",
    answer_key_ref: "HOLD",
    rationale_claim_refs: ["not_independently_approved"],
    evidence_refs: [indexPath],
    scoring_rule_ref: "HOLD",
    difficulty_source_ref: "not_verified",
  });
  const canonical = libraries.map((name) => {
    const file = join("contracts/cko-bibliotecas/entities/libraries", name);
    const raw = JSON.parse(readFileSync(file, "utf8"));
    return readCanonical({
      ...id(raw.identity.library_id, [file]),
      object_type: raw.entity_type,
      localized_title_keys: [raw.identity.slug],
      field_binding_ids: Object.values(raw.page_bindings ?? {}),
      relationship_ids: raw.object_refs ?? [],
      clinical_claim_ids: ["not_reviewed"],
      visibility: raw.governance.review_status,
    });
  });
  const claims = libraries.map((name) => readClaim({
    ...id(`claim.${name}`, [join("contracts/cko-bibliotecas/entities/libraries", name)]),
    object_id: name.replace(".library.json", ""),
    assertion_key: "review_status.not_reviewed",
    source_ids: [join("contracts/cko-bibliotecas/entities/libraries", name)],
    binding_ids: ["not_reviewed"],
    jurisdiction: "decision_required",
    applicability: "HOLD",
    review: "not_reviewed",
  }));
  const design = readDesign({
    ...id("design.frozen-palette", [styles]),
    site_ds_registry_ref: styles,
    token_mappings: ["navy", "navy-mid", "navy-deep", "sky", "ink", "slate", "muted", "canvas", "foco"],
    component_mappings: ["src/components/tools/clinical-form.tsx"],
    collision_policy: "KEEP_FROZEN_PALETTE",
  });
  const deviceNames = ["cateteres", "sondas", "seringa-referencia", "materiais-cirurgicos", "ventilacao-mecanica"];
  const devices = deviceNames.map((slug) => readDevice({
    ...id(`device.${slug}`, [`contracts/cko-bibliotecas/entities/libraries/${slug}.library.json`]),
    device_class_ref: slug,
    material_refs: [slug],
    dimension_refs: ["not_reviewed"],
    sterility_ref: "not_reviewed",
    regulatory_ref: "HOLD",
    indications_refs: ["not_reviewed"],
    risk_refs: ["HOLD"],
  }));
  const exportProfile = readExport({
    ...id("export.not-generated", ["registers/governance/transversal-source-instances/public/audit/evidence/lei-9-610-1998.json"]),
    channel: "print",
    field_policy_refs: ["patient_identity_excluded"],
    redaction_policy_ref: "UTC-073",
    citation_format_ref: "ABNT NBR 6023:2018",
    copyright_policy_ref: "Lei 9.610/1998",
    output_format: "NOT_GENERATED",
    page_profile_ref: "HOLD",
  });
  const laboratory = readLaboratory({
    ...id("laboratory.exames", ["contracts/cko-bibliotecas/entities/libraries/exames-laboratoriais.library.json"]),
    analyte_ref: "exames-laboratoriais",
    specimen_ref: "HOLD",
    method_ref: "HOLD",
    unit_ref: "HOLD",
    population_ref: "not_reviewed",
    reference_range_rule_refs: ["HOLD"],
    source_refs: ["contracts/cko-bibliotecas/entities/libraries/exames-laboratoriais.library.json"],
  });
  const learning = readLearning({
    ...id("learning.w7", [indexPath]),
    canonical_topic_ids: index.new_microtopic_ids,
    resource_type: "micro_lesson_candidate",
    projection_profile_ref: index.release,
    learning_objective_refs: ["not_admitted"],
    assessment_refs: ["not_admitted"],
    source_claim_ids: index.all_source_ids,
    privacy_profile: "NO_SENSITIVE_CAPTURE",
  });
  const measurement = readMeasurement({
    ...id("measurement.rounding", ["src/lib/tools/numeric-rule.ts", "docs/CKO-POL-UT-001.md"]),
    quantity_kind: "decimal-rounding",
    dimension_ref: "ABNT NBR 5891:2014",
    canonical_unit_ref: "src/lib/tools/numeric-rule.ts",
    precision_policy_ref: "roundTiesToEven",
    conversion_refs: ["HOLD"],
  });
  const medication = readMedication({
    ...id("medication.vancomicina", ["contracts/cko-bibliotecas/bindings/content/vancomicina.content.json"]),
    substance_ref: "vancomicina",
    presentation_refs: ["not_reviewed"],
    form_refs: ["not_reviewed"],
    route_refs: ["not_reviewed"],
    regulatory_registration_ref: "HOLD",
    concentration_refs: ["not_reviewed"],
    license_ref: "UNKNOWN",
    safety_rule_refs: ["HOLD_HUMAN"],
  });
  const seo = readSeo({
    ...id("seo.routes", ["registers/canonical/route-contracts.v1.json"]),
    route_registry_ref: "registers/canonical/route-contracts.v1.json",
    object_ref: "route-registry",
    locale: "pt-BR",
    title_key: "not_reviewed",
    description_key: "not_reviewed",
    canonical_derived: false,
    og_media_ref: "ABSENT",
    structured_data_type_ref: "NOT_EMITTED",
  });
  const monitoring = readMonitoring({
    ...id("monitoring.lineage-holds", [lineagePath]),
    monitor_kind: "lineage-hold",
    source_ref: lineagePath,
    check_schedule_ref: "manual",
    trigger_conditions: lineage.holds,
    alert_owner_ref: "HOLD_HUMAN",
    remediation_workflow_ref: "CLOSED",
    fail_state: "HOLD",
  });
  const performance = readPerformance({
    ...id("performance.not-measured", ["scripts/audit-cko-parity.mjs"]),
    metric: "NOT_MEASURED",
    target: "NOT_SET",
    unit: "none",
    scenario: "no-local-budget",
    measurement_tool_ref: "ABSENT",
    evidence_ref: "scripts/audit-cko-parity.mjs",
    enforcement: "NOT_ENFORCED",
  });
  const procedure = readProcedure({
    ...id("procedure.sbar", ["contracts/cko-bibliotecas/bindings/content/seguranca-do-paciente.content.json"]),
    professional_scope_ref: "HOLD",
    indication_claim_refs: ["not_reviewed"],
    contraindication_claim_refs: ["not_reviewed"],
    step_claim_refs: ["SBAR"],
    resource_refs: ["contracts/cko-bibliotecas/bindings/content/seguranca-do-paciente.content.json"],
    safety_rules: ["HOLD"],
    source_refs: ["contracts/cko-bibliotecas/bindings/content/seguranca-do-paciente.content.json"],
  });
  const projection = readProjection({
    ...id("projection.renderer", [renderer]),
    source_object_ids: ["src/components/tools/clinical-form.tsx"],
    template_profile_id: "universal-renderer-partial",
    block_bindings: ["action_bar", "claim", "figure", "lead", "references", "title"],
    output: "NOT_RELEASED",
    renderer_ref: renderer,
    gate_results: ["PARTIAL"],
  });
  const protocol = readProtocol({
    ...id(instrument.canonical_id, [lineagePath]),
    issuing_authority_ref: instrument.canonical_id,
    jurisdiction: instrument.jurisdiction,
    effective_from: String(instrument.year),
    population_ref: "not_promoted",
    decision_rule_refs: ["HOLD"],
    source_refs: [lineagePath],
    version_change_policy: "NO_LEGAL_FORCE_PROMOTED",
  });
  const relations = lineage.records.amendments.map((edge) => readRelation({
    ...id(edge.relationship_id, [edge.provenance_ref]),
    subject_id: edge.source_id,
    predicate: edge.relation_type,
    object_id: edge.target_id,
    semantic_mapping: edge.status,
    source_ids: [lineagePath],
  }));
  const research = readResearch({
    ...id("research.citation", ["src/lib/research/abnt.ts"]),
    research_type: "citation",
    question_ref: "ABNT NBR 6023:2018",
    study_design_ref: "NOT_A_STUDY",
    ethics_review_policy: "HOLD_HUMAN",
    instrument_refs: ["src/lib/research/abnt.ts"],
    population_sampling_ref: "NONE",
    analysis_plan_ref: "NONE",
    reproducibility_refs: ["src/lib/research/abnt.gate.test.ts"],
  });
  const risk = readRisk({
    ...id("risk.coso", ["packages/cli/parsers/coso.py"]),
    risk_id: "COSO-CANDIDATE",
    assertion_ref: "packages/cli/parsers/coso.py",
    control_objective: "fail_closed",
    control_kind: "PREVENTIVE",
    test_procedure_ref: "scripts/gate-utc.mjs",
    evidence_population_ref: "NOT_ASSESSED",
    owner_ref: "HOLD_HUMAN",
    frequency: "on_gate",
  });
  const search = locs.map((loc) => readSearch({
    ...id(`search.${loc}`, ["public/sitemap.xml"]),
    object_id: loc,
    locale: "pt-BR",
    indexability: "NOT_DECIDED",
    term_keys: [loc],
    source_claim_ids: ["not_reviewed"],
  }));
  const taskRows = tasks.candidates.map((candidate) => readTask({
    ...id(candidate.proposedTask, ["registers/governance/r79-domain-wo-mapping-20261031.v1.json"]),
    task_kind: "CANDIDATE",
    find_ref: candidate.sourceId,
    policy_ref: "HOLD",
    validator_ref: candidate.authorization,
    depends_on: candidate.dependsOn.length ? candidate.dependsOn : ["none"],
    acceptance_tests: [candidate.authorization],
    executor_role: "UNASSIGNED",
    work_order_ref: candidate.proposedWo,
  }));
  const terminology = parsers.map((name) => readTerminology({
    ...id(`terminology.${name}`, [`packages/cli/parsers/${name}`]),
    code_system: name.replace(".py", ""),
    code_system_version: "CANDIDATE",
    concept_code: "NOT_LOADED",
    canonical_label_key: name,
    jurisdiction: "not_verified",
    rights: "UNKNOWN",
    mapping_refs: [`packages/cli/parsers/${name}`],
  }));
  const ui = readUi({
    ...id("ui.clinical-form", ["src/components/tools/clinical-form.tsx", "src/lib/tools/tool-state.ts"]),
    component_ref: "src/components/tools/clinical-form.tsx",
    action: "calculate",
    enabled_when: "READY",
    disabled_when: "BLOCKED",
    aria_message_key: "resultado",
    state_transition_ref: "src/lib/tools/tool-state.ts",
    failure_recovery: "INVALID",
  });
  const userState = readUserState({
    ...id("user-state.none", [lgpd]),
    user_state_kind: "NONE",
    target_object_id: "src/components/tools/clinical-form.tsx",
    payload_class: "NO_PATIENT_RECORD",
    persistence_policy: "NONE",
  });
  const vaccine = readVaccine({
    ...id("vaccine.vacinas", ["contracts/cko-bibliotecas/entities/libraries/vacinas.library.json", "packages/cli/parsers/pni.py"]),
    antigen_ref: "vacinas",
    schedule_ref: "packages/cli/parsers/pni.py",
    target_population_ref: "not_reviewed",
    jurisdiction: "BR",
    effective_version_ref: "not_reviewed",
    regulatory_source_refs: ["HOLD"],
    contraindication_refs: ["HOLD"],
  });
  const visualization = readVisualization({
    ...id("visualization.meter", ["src/components/tools/clinical-form.tsx"]),
    chart_type: "meter",
    data_source_refs: ["src/components/tools/clinical-form.tsx"],
    unit_refs: ["tool-output"],
    accessible_table_ref: "MemoryTable",
    alt_summary_key: "not_an_image",
    responsive_profile_ref: "tool-layout",
    visual_precision_policy_ref: "roundTiesToEven",
  });
  const byOrder = new Map();
  for (const candidate of tasks.candidates) {
    if (!byOrder.has(candidate.proposedWo)) byOrder.set(candidate.proposedWo, candidate);
  }
  const workOrders = [...byOrder.values()].map((candidate) => readWorkOrder({
    ...id(candidate.proposedWo, ["registers/governance/r79-domain-wo-mapping-20261031.v1.json"]),
    find_id: candidate.sourceId,
    policy_ref: "NOT_APPROVED",
    validator_ref: "NOT_APPROVED",
    task_ref: candidate.proposedTask,
    kernel_admission: false,
    scope: "CANDIDATE",
    execution_status: candidate.authorization,
  }));
  return {
    accessibility: 1, advertising: 1, agent: 1, analytics: 1, assessment: 1, canonical: canonical.length,
    claims: claims.length, design: 1, devices: devices.length, exportProfile: 1, laboratory: 1, learning: 1,
    measurement: 1, medication: 1, seo: 1, monitoring: 1, performance: 1, procedure: 1, projection: 1,
    protocol: 1, relations: relations.length, research: 1, risk: 1, search: search.length, tasks: taskRows.length,
    terminology: terminology.length, ui: 1, userState: 1, vaccine: 1, visualization: 1, workOrders: workOrders.length,
  };
}

if (process.argv[1] && process.argv[1].endsWith("read-absent-contracts.mjs")) {
  console.log(JSON.stringify(readAbsentContracts()));
}
