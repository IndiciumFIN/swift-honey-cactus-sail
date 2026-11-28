import test from "node:test";
import assert from "node:assert/strict";
import {generateKeyPairSync,createHash,sign} from "node:crypto";
import {inspectApprovalProof} from "../src/core/kernel/approval-proof.server.ts";
const {publicKey,privateKey}=generateKeyPairSync("ed25519");
const fingerprint=createHash("sha256").update(publicKey.export({type:"spki",format:"der"})).digest("hex");
const purpose="wo-approval-candidate";
const p={authority:"NOT_VERIFIED",checkerId:"checker",decision:"RECOMMEND",keyFingerprint:fingerprint,purpose,schemaVersion:1};
const envelope=Buffer.from(JSON.stringify(p));
const sig=sign(null,Buffer.concat([Buffer.from("CE-WO-APPROVAL-PROOF-v1\n"+purpose+"\n"),envelope]),privateKey);
const expected={purpose,actorId:"checker",envelope,publicPem:publicKey.export({type:"spki",format:"pem"}),fingerprint};
test("signature integrity is not approval authority",()=>{
 const o=inspectApprovalProof(envelope,sig,expected);
 assert.equal(o.signatureIntegrity,"PASS");assert.equal(o.authority,"NOT_VERIFIED");assert.equal(o.status,"HOLD");assert.equal(o.admission,false);assert.equal(o.execution,false);assert.equal(o.publication,false);
});
test("rejects substitutions, different actor, different purpose, key and duplicate JSON",()=>{
 for(const e of [{...expected,actorId:"maker"},{...expected,purpose:"wo-approval-review-candidate"},{...expected,fingerprint:"0".repeat(64)},{...expected,publicPem:generateKeyPairSync("ed25519").publicKey.export({type:"spki",format:"pem"})}])assert.equal(inspectApprovalProof(envelope,sig,e).signatureIntegrity,"HOLD");
 assert.equal(inspectApprovalProof(Buffer.from("{}"),sig,expected).signatureIntegrity,"HOLD");
 assert.equal(inspectApprovalProof(envelope,Buffer.alloc(64),expected).signatureIntegrity,"HOLD");
 const dup=Buffer.from(envelope.toString().replace('"checkerId":"checker"','"checkerId":"other","checkerId":"checker"'));
 const signed=sign(null,Buffer.concat([Buffer.from("CE-WO-APPROVAL-PROOF-v1\n"+purpose+"\n"),dup]),privateKey);
 assert.equal(inspectApprovalProof(dup,signed,{...expected,envelope:dup}).signatureIntegrity,"HOLD");
});
