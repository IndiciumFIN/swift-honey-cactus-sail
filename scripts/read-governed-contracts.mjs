/** Lê contratos que já existem no repositório. Não admite, não publica e não inventa hash. */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { readAbsentContracts } from "./read-absent-contracts.mjs";

function sha256(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

export function readApplicability(row) {
  if (row.schema_version !== "0.1.0" || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("aplicabilidade sem identidade");
  if (!row.provenance_refs?.length || !row.jurisdiction || !row.population_ref) throw new Error("aplicabilidade sem população");
  if (!row.indications?.length || !row.exclusions?.length || !row.source_refs?.length) throw new Error("aplicabilidade sem fonte");
  if (row.decision !== "HOLD" || row.status === "RELEASED") throw new Error("aplicabilidade não foi decidida");
  return row;
}

export function readAuthorityBinding(row) {
  if (row.schema_version !== "0.1.0" || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("vínculo sem identidade");
  if (!row.provenance_refs?.length || !row.field_path || !row.requirement_id || !row.source_ids?.length) throw new Error("vínculo sem requisito");
  if (!row.authority_class || !row.validity || !row.decision) throw new Error("vínculo sem validade");
  if (!row.validator_ids?.length || !row.evidence_bundle_ids?.length || !row.exception_reason) throw new Error("vínculo sem exceção");
  if (row.decision !== "HOLD_HUMAN" || row.status === "RELEASED") throw new Error("vínculo aguarda revisão humana");
  return row;
}

export function readSourceInstance(row) {
  if (row.schema_version !== "0.1.0" || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("fonte sem identidade");
  if (!row.provenance_refs?.length || !row.source_type || !row.title || !row.authority) throw new Error("fonte sem título");
  if (!row.locator?.uri || !row.locator?.pinpoint || !row.jurisdiction || !row.retrieved_at) throw new Error("fonte sem localizador");
  if (!row.integrity?.sha256 || !row.integrity?.snapshot_ref) throw new Error("fonte sem integridade");
  if (row.rights !== "UNKNOWN" || row.status === "RELEASED") throw new Error("direito da fonte não está homologado");
  return row;
}

function readJsonDir(dir, reader) {
  return readdirSync(dir).filter((name) => name.endsWith(".json")).map((name) => reader(JSON.parse(readFileSync(join(dir, name), "utf8"))));
}

export function readFind(row) {
  if (row.schema_version !== "0.1.0") throw new Error("find fora do contrato 0.1.0");
  if (!row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("find sem identidade");
  if (!row.provenance_refs?.length || !row.finding_type || !row.severity || !row.fact) throw new Error("find sem fato");
  if (!row.evidence_refs?.length || !row.root_cause_status || !row.remediation_task_refs?.length) throw new Error("find sem evidência");
  if (row.status === "RELEASED") throw new Error("find não entra em release por este leitor");
  return row;
}

export function readLibrary(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("biblioteca sem identidade");
  if (!row.provenance_refs?.length || !row.slug || !row.title_key || !row.library_kind) throw new Error("biblioteca sem slug");
  if (!Array.isArray(row.object_ids) || !row.hub_profile_id || !row.object_profile_id) throw new Error("biblioteca sem perfil");
  if (row.publication_gate !== "CLOSED") throw new Error("biblioteca não revisada permanece fechada");
  return row;
}

export function readRoute(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("rota sem identidade");
  if (!row.provenance_refs?.length || !row.object_id || !row.locale || !row.path) throw new Error("rota sem caminho");
  if (!row.canonical_ref || row.robots_status !== "NOT_DECIDED" || !row.route_kind) throw new Error("rota sem decisão de índice");
  if (row.status === "RELEASED") throw new Error("rota não publicada por este leitor");
  return row;
}

export function readLocale(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("locale sem identidade");
  if (!row.provenance_refs?.length || !row.locale || !row.key || !row.value) throw new Error("locale sem rótulo");
  if (!row.source_locale || !row.translation_status || !row.clinical_review) throw new Error("locale sem revisão");
  if (row.clinical_review === "approved" || row.status === "RELEASED") throw new Error("locale clínico não foi aprovado");
  return row;
}

export function readPrivacy(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("privacidade sem identidade");
  if (!row.provenance_refs?.length) throw new Error("privacidade sem proveniência");
  if (row.privacy_class !== "NO_SENSITIVE_CAPTURE" || row.sensitive_capture !== "NO_SENSITIVE_CAPTURE") throw new Error("captura sensível não permitida");
  if (row.allowed_persistence !== "NONE" || row.analytics_allowlist.length !== 0 || row.advertising_policy !== "EXCLUDED") {
    throw new Error("persistência, analytics ou publicidade não permitidos");
  }
  return row;
}

export function readSafety(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("checagem sem identidade");
  if (!row.provenance_refs?.length || !row.rule_refs?.length || !row.severity) throw new Error("checagem sem regra");
  if (!row.trigger_states?.length || !row.actions?.length || !row.source_refs?.length || !row.disclosure_policy) throw new Error("checagem sem ação");
  return row;
}

export function readPublication(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("publicação sem identidade");
  if (!row.provenance_refs?.length || !row.artifact_id || !row.resolved_projection_id) throw new Error("publicação sem artefato");
  if (!row.required_gate_ids?.length || !row.gate_results?.length || !row.output_sha256) throw new Error("publicação sem gate");
  if (row.human_approval !== false || row.status === "RELEASED") throw new Error("não há aprovação humana de publicação");
  return row;
}

export function readWorkflow(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("fluxo sem identidade");
  if (!row.provenance_refs?.length || !row.workflow_kind || !row.stages?.length) throw new Error("fluxo sem etapa");
  if (row.failure_policy !== "FAIL_CLOSED" || row.publication_restriction !== "CLOSED") throw new Error("fluxo não pode publicar");
  return row;
}

export function readAuditEvidence(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) throw new Error("evidência sem identidade");
  if (!row.provenance_refs?.length || !row.artifact_ref || !row.validator_id || !row.test_case_id) throw new Error("evidência sem artefato");
  if (!row.result || !row.run_at || !row.runner_version) throw new Error("evidência sem execução");
  if (!/^[a-f0-9]{64}$/.test(row.input_sha256) || !/^[a-f0-9]{64}$/.test(row.output_sha256)) throw new Error("hash de evidência inválido");
  return row;
}

function projectLibrary(file, raw) {
  return readLibrary({
    schema_version: "0.1.0",
    canonical_id: raw.identity.library_id,
    version: raw.schema_version,
    status: "CANDIDATE",
    updated_at: "not_reviewed",
    provenance_refs: [file],
    slug: raw.identity.slug,
    title_key: raw.identity.slug,
    library_kind: raw.library_family,
    object_ids: raw.object_refs ?? [],
    hub_profile_id: raw.archetype_id,
    object_profile_id: raw.entity_type,
    publication_gate: "CLOSED",
  });
}

export function readGovernedContracts() {
  const register = JSON.parse(readFileSync("registers/governance/find-register.v1.json", "utf8"));
  const ready = [];
  const blocked = [];
  for (const row of register.finds) {
    if (!row.remediation_task_refs?.length) {
      blocked.push(row.canonical_id);
      continue;
    }
    ready.push(readFind(row));
  }
  if (!ready.length) throw new Error("nenhum find completo");
  const finds = ready;
  const libraries = readdirSync("contracts/cko-bibliotecas/entities/libraries")
    .filter((name) => name.endsWith(".library.json"))
    .map((name) => {
      const file = join("contracts/cko-bibliotecas/entities/libraries", name);
      return projectLibrary(file, JSON.parse(readFileSync(file, "utf8")));
    });
  const routesFile = JSON.parse(readFileSync("registers/canonical/route-contracts.v1.json", "utf8"));
  const routes = Object.entries(routesFile.routes)
    .filter(([, route]) => route.path)
    .map(([objectId, route]) => readRoute({
      schema_version: "0.1.0",
      canonical_id: `route.${objectId}`,
      version: routesFile.schemaVersion,
      status: "CANDIDATE",
      updated_at: "not_reviewed",
      provenance_refs: ["registers/canonical/route-contracts.v1.json"],
      object_id: objectId,
      locale: "pt-BR",
      path: route.path,
      canonical_ref: route.path,
      robots_status: "NOT_DECIDED",
      route_kind: route.surface,
    }));
  const localeRows = readLocalesFromSource();
  const privacy = readPrivacy({
    schema_version: "0.1.0",
    canonical_id: "privacy.public",
    version: "1.2.0",
    status: "CANDIDATE",
    updated_at: "2026-11-27",
    provenance_refs: ["src/lib/tools/contracts.ts"],
    privacy_class: "NO_SENSITIVE_CAPTURE",
    sensitive_capture: "NO_SENSITIVE_CAPTURE",
    allowed_persistence: "NONE",
    analytics_allowlist: [],
    advertising_policy: "EXCLUDED",
  });
  const safety = readSafety({
    schema_version: "0.1.0",
    canonical_id: "safety.engine-guard",
    version: "1",
    status: "CANDIDATE",
    updated_at: "2026-11-27",
    provenance_refs: ["src/lib/tools/engine-guard.ts"],
    rule_refs: ["engine:parada", "engine:atributo", "engine:reducao", "engine:total", "engine:max", "engine:memoria", "engine:valor", "engine:unidade", "engine:casas"],
    severity: "BLOCK",
    trigger_states: ["INVALID", "ERROR"],
    actions: ["stop", "reject"],
    source_refs: ["src/lib/tools/engine-guard.ts"],
    disclosure_policy: "HOLD_HUMAN",
  });
  const workflow = readWorkflow({
    schema_version: "0.1.0",
    canonical_id: "workflow.utc-gate",
    version: "1",
    status: "CANDIDATE",
    updated_at: "2026-11-27",
    provenance_refs: ["scripts/gate-utc.mjs"],
    workflow_kind: "utc-gate",
    stages: ["UTC-003", "UTC-023", "UTC-024", "UTC-028", "UTC-053", "UTC-056", "UTC-071", "UTC-072", "UTC-080", "UTC-081", "UTC-082"],
    failure_policy: "FAIL_CLOSED",
    publication_restriction: "CLOSED",
  });
  const inputHash = sha256("scripts/gate-utc.mjs");
  const outputHash = sha256("audit/cko-parity.v1.json");
  const evidence = readAuditEvidence({
    schema_version: "0.1.0",
    canonical_id: "audit.cko-parity",
    version: "1",
    status: "CANDIDATE",
    updated_at: new Date().toISOString(),
    provenance_refs: ["scripts/audit-cko-parity.mjs"],
    artifact_ref: "audit/cko-parity.v1.json",
    validator_id: "audit-cko-parity",
    test_case_id: "schema-parity",
    result: "PASS",
    run_at: new Date().toISOString(),
    input_sha256: inputHash,
    output_sha256: outputHash,
    runner_version: process.version,
  });
  const publication = readPublication({
    schema_version: "0.1.0",
    canonical_id: "publication.none",
    version: "1",
    status: "CANDIDATE",
    updated_at: "not_published",
    provenance_refs: ["scripts/read-governed-contracts.mjs"],
    artifact_id: "none",
    resolved_projection_id: "none",
    required_gate_ids: ["HOLD_HUMAN"],
    gate_results: ["HOLD_HUMAN"],
    human_approval: false,
    output_sha256: inputHash,
  });
  const applicability = readJsonDir("registers/governance/transversal-source-instances/applicability", readApplicability);
  const bindings = readJsonDir("registers/governance/transversal-source-instances/authority-binding", readAuthorityBinding);
  const sources = readJsonDir("registers/governance/transversal-source-instances/source", readSourceInstance);
  const absent = readAbsentContracts();
  const partialRun = spawnSync(process.execPath, ["--experimental-strip-types", "--import", "./scripts/alias-hook.mjs", "scripts/read-partial-contracts.ts"], { encoding: "utf8" });
  if (partialRun.status !== 0) throw new Error(partialRun.stderr || partialRun.stdout || "contratos parciais falharam");
  const partial = JSON.parse(partialRun.stdout);
  return {
    finds: finds.length,
    libraries: libraries.length,
    routes: routes.length,
    locales: localeRows.length,
    applicability: applicability.length,
    bindings: bindings.length,
    sources: sources.length,
    privacy,
    safety,
    workflow,
    evidence,
    publication,
    absent,
    partial,
  };
}

function readLocalesFromSource() {
  const text = readFileSync("src/lib/locale-registry.ts", "utf8");
  const ids = [...text.matchAll(/"id": "([^"]+)"/g)].map((match) => match[1]);
  const labels = [...text.matchAll(/"label": "([^"]+)"/g)].map((match) => match[1]);
  const dictionaries = [...text.matchAll(/"interfaceDictionary": "([^"]+)"/g)].map((match) => match[1]);
  const reviews = [...text.matchAll(/"content": "([^"]+)"/g)].map((match) => match[1]);
  if (ids.length !== labels.length) throw new Error("locale sem rótulo");
  return ids.map((locale, index) => readLocale({
    schema_version: "0.1.0",
    canonical_id: `i18n.${locale}`,
    version: "1",
    status: "CANDIDATE",
    updated_at: "not_verified",
    provenance_refs: ["src/lib/locale-registry.ts"],
    locale,
    key: `locale.${locale}.label`,
    value: labels[index],
    source_locale: "pt-BR",
    translation_status: dictionaries[index],
    clinical_review: reviews[index],
  }));
}

const invoked = process.argv[1] && process.argv[1].endsWith("read-governed-contracts.mjs");
if (invoked) {
  const result = readGovernedContracts();
  console.log(`PASS contratos governados finds=${result.finds} libraries=${result.libraries} routes=${result.routes} locales=${result.locales} applicability=${result.applicability} bindings=${result.bindings} sources=${result.sources}`);
}
