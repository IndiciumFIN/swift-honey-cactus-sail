package cko.kernel_candidate_v2

import rego.v1

# Candidate policy only. Trusted grant data must be deployed independently.
# No execution, publication or caller-supplied signature-verification flag.
default allow := false

nonempty(s) if {
  is_string(s)
  count(trim(s, " ")) > 0
}

sha(s) if {
  is_string(s)
  regex.match("^[a-f0-9]{64}$", s)
}

allow if {
  input.action == "kernel.candidate.evaluate"
  input.execution_requested == false
  sha(input.context_sha256)
  c := input.context
  c.schemaVersion == 2
  c.purpose == "admission-candidate"
  c.environment in {"planning", "pilot", "dev", "test"}
  every field in ["workOrderId", "manifestId", "manifestVersion", "ownerId", "approverId", "approvalId", "actorId", "keyId", "decisionId"] {
    nonempty(c[field])
  }
  c.ownerId != c.approverId
  lower(c.ownerId) != "kernel"
  lower(c.approverId) != "kernel"
  every field in ["workOrderSha256", "manifestSha256", "policyBundleSha256", "nonce"] {
    sha(c[field])
  }

  bundle := data.cko_trusted.kernel_candidate
  bundle.bundle_id == c.policyBundleId
  bundle.bundle_version == c.policyVersion
  bundle.bundle_sha256 == c.policyBundleSha256
  grant := bundle.grants[c.actorId][c.environment]
  grant.enabled == true
  grant.key_id == c.keyId

  is_array(c.policies)
  count(c.policies) > 0
  count(c.policies) == count(grant.policies)
  count({p.code | some p in c.policies}) == count(c.policies)
  every p in c.policies {
    nonempty(p.code)
    nonempty(p.version)
    sha(p.sha256)
    grant.policies[p.code] == {"version": p.version, "sha256": p.sha256}
  }
  is_array(c.validators)
  count(c.validators) > 0
  count({v.id | some v in c.validators}) == count(c.validators)
  {v.id | some v in c.validators} == {id | some id in grant.validators}
  every v in c.validators {
    nonempty(v.id)
    sha(v.evidenceSha256)
  }
}

bundle_sha256 := data.cko_trusted.kernel_candidate.bundle_sha256

context := {
  "context_sha256": input.context_sha256,
  "nonce": input.context.nonce,
  "decision_id": input.context.decisionId,
  "work_order_id": input.context.workOrderId,
  "actor_id": input.context.actorId,
  "key_id": input.context.keyId,
  "environment": input.context.environment,
} if allow
