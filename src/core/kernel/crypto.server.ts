/**
 * Ed25519 detached verification for evidence integrity, NODE SERVER ONLY.
 * This is a cryptographic primitive, NOT a Kernel approval or tool grant.
 * The server must independently verify persisted WO, identity, policy, expiry,
 * independence of approver and tool scope BEFORE issuing any authorization.
 */
import { createHash, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";

type StringMap = Record<string, unknown>;
export type EvidenceEnvelope = {
  schemaVersion: 1;
  workOrderId: string;
  policyBundleId: string;
  policyVersion: string;
  actorId: string;
  evidenceRef: string;
  evidenceSha256: string;
  issuedAt: string;
  expiresAt: string;
  decision: "HOLD" | "REJECT" | "ADMIT_CANDIDATE";
};
export type DetachedEvidenceSignature = {
  algorithm: "Ed25519";
  keyId: string;
  sha256: string;
  signatureBase64: string;
  envelope: EvidenceEnvelope;
};
const shaPattern = /^[a-f0-9]{64}$/;

function requiredString(x: unknown, name: string): asserts x is string {
  if (typeof x !== "string" || !x.trim()) throw new Error("EVIDENCE_FIELD_REQUIRED:" + name);
}
function canonical(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const object = value as StringMap;
    return `{${Object.keys(object).sort().map(key => {
      if (object[key] === undefined) throw new Error("UNDEFINED_CANONICAL_VALUE");
      return `${JSON.stringify(key)}:${canonical(object[key])}`;
    }).join(",")}}`;
  }
  throw new Error("UNSUPPORTED_CANONICAL_VALUE");
}
export function canonicalEvidence(envelope: EvidenceEnvelope): Buffer {
  if (!envelope || envelope.schemaVersion !== 1 ||
      !["HOLD", "REJECT", "ADMIT_CANDIDATE"].includes(envelope.decision)) {
    throw new Error("INVALID_EVIDENCE_ENVELOPE");
  }
  for (const key of ["workOrderId", "policyBundleId", "policyVersion", "actorId", "evidenceRef", "issuedAt", "expiresAt"] as const) {
    requiredString(envelope[key], key);
  }
  if (!shaPattern.test(envelope.evidenceSha256)) throw new Error("INVALID_EVIDENCE_SHA256");
  const issued = Date.parse(envelope.issuedAt), expires = Date.parse(envelope.expiresAt);
  if (!Number.isFinite(issued) || !Number.isFinite(expires) || expires <= issued) {
    throw new Error("INVALID_EVIDENCE_TIME_RANGE");
  }
  if (Object.keys(envelope).sort().join(",") !==
      ["schemaVersion", "workOrderId", "policyBundleId", "policyVersion", "actorId", "evidenceRef", "evidenceSha256", "issuedAt", "expiresAt", "decision"].sort().join(",")) {
    throw new Error("UNRECOGNIZED_EVIDENCE_FIELD");
  }
  return Buffer.from(`CE-KERNEL-EVIDENCE-v1\n${canonical(envelope)}`, "utf8");
}

/** Only a trusted server with a provisioned private key may call this. */
export function sealEvidence(envelope: EvidenceEnvelope, privatePem: string, keyId: string): DetachedEvidenceSignature {
  requiredString(privatePem, "privatePem");
  requiredString(keyId, "keyId");
  const key = createPrivateKey(privatePem);
  if (key.asymmetricKeyType !== "ed25519") throw new Error("ED25519_REQUIRED");
  const bytes = canonicalEvidence(envelope);
  return {
    algorithm: "Ed25519", keyId, sha256: createHash("sha256").update(bytes).digest("hex"),
    signatureBase64: sign(null, bytes, key).toString("base64"), envelope,
  };
}

/** Verification includes signature, bound data and time, but NOT admission authority. */
export function verifySealedEvidence(
  signed: DetachedEvidenceSignature,
  publicPem: string,
  expectedKeyId: string,
  now: Date = new Date(),
): boolean {
  try {
    if (!signed || signed.algorithm !== "Ed25519" || signed.keyId !== expectedKeyId ||
        typeof signed.signatureBase64 !== "string" || !/^[A-Za-z0-9+/]{86}==$/.test(signed.signatureBase64)) return false;
    const bytes = canonicalEvidence(signed.envelope);
    if (createHash("sha256").update(bytes).digest("hex") !== signed.sha256) return false;
    if (!Number.isFinite(now.getTime()) || Date.parse(signed.envelope.issuedAt) > now.getTime() ||
        Date.parse(signed.envelope.expiresAt) <= now.getTime()) return false;
    const key = createPublicKey(publicPem);
    return key.asymmetricKeyType === "ed25519" &&
      verify(null, bytes, key, Buffer.from(signed.signatureBase64, "base64"));
  } catch { return false; }
}


/** V2: context-bound candidate evidence, not an authorization or a release.
 * Expected context must be resolved independently from trusted server records.
 * A nonce is a correlation challenge; consuming it exactly once is a separate
 * transactional responsibility of the eventual admission service.
 */
export type ScopedPolicyContext = {
  schemaVersion: 2;
  purpose: "admission-candidate";
  workOrderId: string;
  workOrderSha256: string;
  manifestId: string;
  manifestVersion: string;
  manifestSha256: string;
  policyBundleId: string;
  policyVersion: string;
  policyBundleSha256: string;
  policies: readonly { code: string; version: string; sha256: string }[];
  validators: readonly { id: string; evidenceSha256: string }[];
  ownerId: string;
  approverId: string;
  approvalId: string;
  actorId: string;
  environment: "planning" | "pilot" | "dev" | "test";
  decisionId: string;
  nonce: string;
  keyId: string;
};

export const SCOPED_POLICY_MAX_AGE_MS = 5 * 60 * 1000;
const scopedKeys = [
  "schemaVersion", "purpose", "workOrderId", "workOrderSha256", "manifestId",
  "manifestVersion", "manifestSha256", "policyBundleId", "policyVersion", "policyBundleSha256",
  "policies", "validators", "ownerId", "approverId", "approvalId", "actorId",
  "environment", "decisionId", "nonce", "keyId",
];
function exactFields(value: unknown, fields: readonly string[]): boolean {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).sort().join("\u0000") === [...fields].sort().join("\u0000");
}
function scopedName(value: unknown): asserts value is string {
  if (typeof value !== "string" || value.length > 256 || !value.trim() ||
      value !== value.trim() || /[\u0000-\u001f\u007f]/.test(value)) throw Error("INVALID_SCOPED_NAME");
}
function scopedHash(value: unknown): asserts value is string {
  if (typeof value !== "string" || !shaPattern.test(value)) throw Error("INVALID_SCOPED_SHA256");
}
function checkedPopulation<T>(rows: readonly T[], identity: (row: T) => string): T[] {
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 256) throw Error("INVALID_SCOPED_POPULATION");
  const ids = rows.map(identity);
  if (new Set(ids).size !== ids.length) throw Error("DUPLICATE_SCOPED_ID");
  return [...rows].sort((a, b) => identity(a) < identity(b) ? -1 : identity(a) > identity(b) ? 1 : 0);
}

export function scopedPolicySha256(context: ScopedPolicyContext): string {
  if (!exactFields(context, scopedKeys) || context.schemaVersion !== 2 ||
      context.purpose !== "admission-candidate" ||
      !["planning", "pilot", "dev", "test"].includes(context.environment)) throw Error("INVALID_SCOPED_CONTEXT");
  for (const key of ["workOrderId", "manifestId", "manifestVersion", "policyBundleId", "policyVersion",
    "ownerId", "approverId", "approvalId", "actorId", "decisionId", "nonce", "keyId"] as const) scopedName(context[key]);
  for (const key of ["workOrderSha256", "manifestSha256", "policyBundleSha256"] as const) scopedHash(context[key]);
  if (context.ownerId === context.approverId || [context.ownerId, context.approverId].some(id => id.toLowerCase() === "kernel"))
    throw Error("INVALID_SCOPED_APPROVAL");
  if (!/^[a-f0-9]{64}$/.test(context.nonce)) throw Error("INVALID_SCOPED_NONCE");
  const policies = checkedPopulation(context.policies, row => {
    if (!exactFields(row, ["code", "version", "sha256"])) throw Error("INVALID_SCOPED_POLICY");
    scopedName(row.code); scopedName(row.version); scopedHash(row.sha256); return row.code;
  });
  const validators = checkedPopulation(context.validators, row => {
    if (!exactFields(row, ["id", "evidenceSha256"])) throw Error("INVALID_SCOPED_VALIDATOR");
    scopedName(row.id); scopedHash(row.evidenceSha256); return row.id;
  });
  return createHash("sha256").update("CE-KERNEL-SCOPED-POLICY-v2\n" +
    canonical({ ...context, policies, validators }), "utf8").digest("hex");
}

function scopedTimeRange(issuedAt: string, expiresAt: string): boolean {
  try {
    const issued = new Date(issuedAt), expires = new Date(expiresAt);
    return issued.toISOString() === issuedAt && expires.toISOString() === expiresAt &&
      expires.getTime() > issued.getTime() && expires.getTime() - issued.getTime() <= SCOPED_POLICY_MAX_AGE_MS;
  } catch { return false; }
}

export function sealScopedPolicyEvidence(
  context: ScopedPolicyContext, privatePem: string, issuedAt: string, expiresAt: string,
): DetachedEvidenceSignature {
  if (!scopedTimeRange(issuedAt, expiresAt)) throw Error("INVALID_SCOPED_TIME_RANGE");
  return sealEvidence({
    schemaVersion: 1, workOrderId: context.workOrderId, policyBundleId: context.policyBundleId,
    policyVersion: context.policyVersion, actorId: context.actorId,
    evidenceRef: "urn:ce:kernel:scoped-policy:v2:" + context.decisionId,
    evidenceSha256: scopedPolicySha256(context), issuedAt, expiresAt, decision: "ADMIT_CANDIDATE",
  }, privatePem, context.keyId);
}

/** No caller-provided key discovery or automatic admission. The server supplies
 * its own expected context/challenge and pinned key. Repeated verification of
 * the same challenge remains possible until a persistent consumer consumes it.
 */
export function verifyScopedPolicyEvidence(
  signed: DetachedEvidenceSignature, expected: ScopedPolicyContext, publicPem: string,
  now: Date = new Date(),
): boolean {
  try {
    if (!verifySealedEvidence(signed, publicPem, expected.keyId, now)) return false;
    const e = signed.envelope;
    return scopedTimeRange(e.issuedAt, e.expiresAt) && e.decision === "ADMIT_CANDIDATE" &&
      e.workOrderId === expected.workOrderId && e.policyBundleId === expected.policyBundleId &&
      e.policyVersion === expected.policyVersion && e.actorId === expected.actorId &&
      e.evidenceRef === "urn:ce:kernel:scoped-policy:v2:" + expected.decisionId &&
      e.evidenceSha256 === scopedPolicySha256(expected);
  } catch { return false; }
}
