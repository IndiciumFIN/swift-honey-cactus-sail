import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { canonicalEvidence, sealEvidence, verifySealedEvidence, type EvidenceEnvelope, type ScopedPolicyContext, scopedPolicySha256, sealScopedPolicyEvidence, verifyScopedPolicyEvidence } from './crypto.server.ts';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const privatePem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const publicPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();
const envelope: EvidenceEnvelope = {
  schemaVersion: 1, workOrderId: 'WO-DEMO', policyBundleId: 'PB-001',
  policyVersion: '1.0.0', actorId: 'reviewer-01', evidenceRef: 'ev://001',
  evidenceSha256: 'a'.repeat(64), issuedAt: '2026-11-01T00:00:00Z',
  expiresAt: '2026-11-02T00:00:00Z', decision: 'HOLD',
};

describe('Ed25519 evidence integrity, not authorization', () => {
  it('binds and verifies all fields', () => {
    const signed = sealEvidence(envelope, privatePem, 'key-test');
    assert.equal(verifySealedEvidence(signed, publicPem, 'key-test', new Date('2026-11-01T12:00:00Z')), true);
    assert.equal(verifySealedEvidence(signed, publicPem, 'key-another', new Date('2026-11-01T12:00:00Z')), false);
    assert.equal(verifySealedEvidence(signed, publicPem, 'key-test', new Date('2026-11-02T00:00:00Z')), false);
    const mutated = { ...signed, envelope: { ...signed.envelope, workOrderId: 'WO-ATTACK' } };
    assert.equal(verifySealedEvidence(mutated, publicPem, 'key-test', new Date('2026-11-01T12:00:00Z')), false);
  });
  it('rejects non-Ed25519 and malformed hashes', () => {
    assert.throws(() => canonicalEvidence({ ...envelope, evidenceSha256: 'fake' }));
    const altered = { ...envelope, policyVersion: '' };
    assert.throws(() => sealEvidence(altered, privatePem, 'key-test'));
  });
});


const context: ScopedPolicyContext = {
  schemaVersion: 2, purpose: "admission-candidate", workOrderId: "WO-DEMO",
  workOrderSha256: "a".repeat(64), manifestId: "manifest-1", manifestVersion: "1.0.0",
  manifestSha256: "b".repeat(64), policyBundleId: "PB-001", policyVersion: "1.0.0",
  policyBundleSha256: "c".repeat(64),
  policies: [{code:"source",version:"1",sha256:"d".repeat(64)}, {code:"rights",version:"2",sha256:"e".repeat(64)}],
  validators: [{id:"schema",evidenceSha256:"f".repeat(64)}, {id:"rights",evidenceSha256:"1".repeat(64)}],
  ownerId:"maker", approverId:"reviewer", approvalId:"approval-1", actorId:"policy-service",
  environment:"test", decisionId:"decision-1", nonce:"2".repeat(64), keyId:"key-test",
};
const start = "2026-11-01T00:00:00.000Z";
const end = "2026-11-01T00:05:00.000Z";
const current = new Date("2026-11-01T00:02:00.000Z");

describe("context-bound policy evidence V2 — candidate only", () => {
  it("canonicalizes unordered policy and validator sets without changing the digest", () => {
    const reordered = {...context, policies:[...context.policies].reverse(), validators:[...context.validators].reverse()};
    assert.equal(scopedPolicySha256(reordered),scopedPolicySha256(context));
    const signed = sealScopedPolicyEvidence(context,privatePem,start,end);
    assert.equal(verifyScopedPolicyEvidence(signed,reordered,publicPem,current),true);
  });
  it("rejects cross-WO, manifest, bundle, policy, validator, approval, identity, nonce and key substitutions", () => {
    const signed = sealScopedPolicyEvidence(context,privatePem,start,end);
    const mutations: Partial<ScopedPolicyContext>[] = [
      {workOrderId:"other"}, {workOrderSha256:"3".repeat(64)}, {manifestId:"other"},
      {manifestVersion:"2"}, {manifestSha256:"3".repeat(64)}, {policyBundleId:"other"},
      {policyVersion:"2"}, {policyBundleSha256:"3".repeat(64)},
      {policies:[{...context.policies[0],version:"9"},context.policies[1]]},
      {validators:[{...context.validators[0],evidenceSha256:"3".repeat(64)},context.validators[1]]},
      {ownerId:"other"}, {approverId:"other"}, {approvalId:"other"}, {actorId:"other"},
      {environment:"dev"}, {decisionId:"other"}, {nonce:"3".repeat(64)}, {keyId:"other"},
    ];
    for (const mutation of mutations) assert.equal(verifyScopedPolicyEvidence(signed,{...context,...mutation},publicPem,current),false,JSON.stringify(mutation));
  });
  it("rejects expired, premature, oversized lifetime and noncanonical time", () => {
    const signed = sealScopedPolicyEvidence(context,privatePem,start,end);
    assert.equal(verifyScopedPolicyEvidence(signed,context,publicPem,new Date(end)),false);
    assert.equal(verifyScopedPolicyEvidence(signed,context,publicPem,new Date("2026-10-31T23:59:59.999Z")),false);
    assert.throws(()=>sealScopedPolicyEvidence(context,privatePem,start,"2026-11-01T00:05:00.001Z"),/INVALID_SCOPED_TIME_RANGE/);
    assert.throws(()=>sealScopedPolicyEvidence(context,privatePem,"2026-11-01T00:00:00Z",end),/INVALID_SCOPED_TIME_RANGE/);
  });
  it("rejects empty or duplicate populations, invalid digests and forbidden scope", () => {
    for (const invalid of [
      {...context,policies:[]}, {...context,validators:[]},
      {...context,policies:[context.policies[0],context.policies[0]]},
      {...context,validators:[context.validators[0],context.validators[0]]},
      {...context,manifestSha256:"invalid"}, {...context,ownerId:context.approverId},
      {...context,nonce:"short"}, {...context,environment:"prod" as ScopedPolicyContext["environment"]},
      {...context,unexpected:true},
    ]) assert.throws(()=>scopedPolicySha256(invalid));
  });
  it("legacy evidence and a different signing key cannot satisfy the scoped verifier", () => {
    assert.equal(verifyScopedPolicyEvidence(sealEvidence(envelope,privatePem,"key-test"),context,publicPem,current),false);
    const other = generateKeyPairSync("ed25519").publicKey.export({type:"spki",format:"pem"}).toString();
    const signed = sealScopedPolicyEvidence(context,privatePem,start,end);
    assert.equal(verifyScopedPolicyEvidence(signed,context,other,current),false);
  });
});
