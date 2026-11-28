/** Lê um gate de release sem promovê-lo. */
export function readReleaseGate(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) {
    throw new Error("gate sem identidade");
  }
  if (!row.provenance_refs?.length || !row.upstream_gate_refs?.length || !row.required_approvals?.length) {
    throw new Error("gate sem dependência");
  }
  if (!row.evidence_bundle_refs?.length || !row.decision || !row.replay_hash || !row.deployment_scope) {
    throw new Error("gate sem decisão");
  }
  if (row.decision === "RELEASED" || row.status === "RELEASED") throw new Error("este leitor não promove release");
  return row;
}

export function readRuntimeTest(row) {
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) {
    throw new Error("teste sem identidade");
  }
  if (!row.provenance_refs?.length || !row.target_ref || !row.test_kind || !row.viewport) {
    throw new Error("teste sem alvo");
  }
  if (!row.steps?.length || !row.assertions?.length || !row.source_version_refs?.length) {
    throw new Error("teste sem passo");
  }
  if (!row.run_status || !row.evidence_ref) throw new Error("teste sem resultado");
  if (row.status === "RELEASED") throw new Error("teste não admite release");
  return row;
}
