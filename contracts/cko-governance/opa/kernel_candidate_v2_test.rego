package cko.kernel_candidate_v2

import rego.v1

a := "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
b := "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
fixture := {
  "action": "kernel.candidate.evaluate",
  "execution_requested": false,
  "context_sha256": a,
  "context": {
    "schemaVersion": 2, "purpose": "admission-candidate",
    "workOrderId": "WO-1", "workOrderSha256": a,
    "manifestId": "M-1", "manifestVersion": "1", "manifestSha256": a,
    "policyBundleId": "B-1", "policyVersion": "1", "policyBundleSha256": b,
    "policies": [{"code": "P-1", "version": "1", "sha256": a}],
    "validators": [{"id": "V-1", "evidenceSha256": a}],
    "ownerId": "maker", "approverId": "reviewer", "approvalId": "approval-1",
    "actorId": "service", "environment": "test", "decisionId": "D-1",
    "nonce": b, "keyId": "K-1",
  },
}
trusted := {
  "bundle_id": "B-1", "bundle_version": "1", "bundle_sha256": b,
  "grants": {"service": {"test": {"enabled": true, "key_id": "K-1",
    "policies": {"P-1": {"version": "1", "sha256": a}}, "validators": ["V-1"]}}},
}

test_default_deny if {
  not allow with input as {}
}

test_complete_candidate if {
  allow with input as fixture with data.cko_trusted.kernel_candidate as trusted
  result := context with input as fixture with data.cko_trusted.kernel_candidate as trusted
  result.nonce == fixture.context.nonce
  result.context_sha256 == fixture.context_sha256
}

test_missing_trusted_grants_denied if {
  not allow with input as fixture with data.cko_trusted.kernel_candidate as {}
}

test_execution_denied if {
  not allow with input as object.union(fixture, {"execution_requested": true}) with data.cko_trusted.kernel_candidate as trusted
}

test_context_substitutions_denied if {
  every mutation in [
    {"actorId": "other"}, {"environment": "prod"}, {"keyId": "other"},
    {"policyVersion": "2"}, {"policyBundleSha256": a}, {"ownerId": "reviewer"},
    {"nonce": "bad"}, {"manifestSha256": "bad"},
    {"policies": []}, {"validators": []},
    {"policies": [{"code": "P-1", "version": "2", "sha256": a}]},
    {"validators": [{"id": "V-2", "evidenceSha256": a}]},
  ] {
    not allow with input as object.union(fixture, {"context": object.union(fixture.context, mutation)}) with data.cko_trusted.kernel_candidate as trusted
  }
}
