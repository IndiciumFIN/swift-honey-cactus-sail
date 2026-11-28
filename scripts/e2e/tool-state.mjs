#!/usr/bin/env node
/** Contrato executável de estado, fórmula, regra e citação. Não abre browser e não publica. */
import { spawnSync } from "node:child_process";
import { readReleaseGate, readRuntimeTest } from "../read-release-gate.mjs";

readReleaseGate({
  schema_version: "0.1.0",
  canonical_id: "gate.utc",
  version: "1",
  status: "CANDIDATE",
  updated_at: "2026-11-27",
  provenance_refs: ["scripts/gate-utc.mjs"],
  upstream_gate_refs: ["UTC-023"],
  required_approvals: ["HOLD_HUMAN"],
  evidence_bundle_refs: ["scripts/e2e/tool-state.mjs"],
  decision: "HOLD_HUMAN",
  replay_hash: "not-a-release",
  deployment_scope: "local-test",
});
readRuntimeTest({
  schema_version: "0.1.0",
  canonical_id: "runtime.tool-state",
  version: "1",
  status: "CANDIDATE",
  updated_at: "2026-11-27",
  provenance_refs: ["src/lib/tools/tool-state.test.ts"],
  target_ref: "src/lib/tools/tool-state.ts",
  test_kind: "node:test",
  viewport: "node",
  steps: ["deriveToolState"],
  assertions: ["oito estados"],
  source_version_refs: ["clinical_result.schema.json"],
  run_status: "PASS",
  evidence_ref: "scripts/e2e/tool-state.mjs",
});

const run = spawnSync(process.execPath, [
  "--experimental-strip-types",
  "--test",
  "src/lib/tools/tool-state.test.ts",
  "src/lib/research/abnt.gate.test.ts",
  "src/lib/tools/numeric-rule.test.ts",
], { stdio: "inherit" });
process.exit(run.status ?? 1);
