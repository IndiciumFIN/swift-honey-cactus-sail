import test from "node:test";
import assert from "node:assert/strict";
import {createHash,generateKeyPairSync,sign} from "node:crypto";
import {inspectValidatorAttestation} from "../src/core/kernel/validator-attestation-proof.server.ts";
const sha=b=>createHash("sha256").update(b).digest("hex");
const flat=p=>Buffer.from(JSON.stringify(Object.fromEntries(Object.keys(p).sort().map(k=>[k,p[k]]))));
const e=generateKeyPairSync("ed25519"),a=generateKeyPairSync("ed25519");
const key=x=>({pem:x.publicKey.export({type:"spki",format:"pem"}),fingerprint:sha(x.publicKey.export({type:"spki",format:"der"}))});
const executorKey=key(e),auditorKey=key(a),build=sha(Buffer.from("fixture-build"));
const run=flat({schemaVersion:1,runId:"run",executorRef:"executor",outcome:"PASS"});
const es=sign(null,Buffer.concat([Buffer.from("CE-VALIDATOR-RUN-PROOF-v1\n"+build+"\n"),run]),e.privateKey);
const review=flat({schemaVersion:1,purpose:"validator-attestation-candidate",authority:"NOT_VERIFIED",runId:"run",evidenceSha256:sha(run),executorRef:"executor",executorBuildSha256:build,executorKeySha256:executorKey.fingerprint,executorSignatureSha256:sha(es),auditorId:"auditor",auditorKeySha256:auditorKey.fingerprint,outcome:"CONSISTENT"});
const as=sign(null,Buffer.concat([Buffer.from("CE-VALIDATOR-ATTESTATION-v1\n"),review]),a.privateKey);
const expected={runEnvelope:run,reviewEnvelope:review,executorRef:"executor",auditorId:"auditor",executorBuildSha256:build,executorKey,auditorKey};
test("independent detached proofs never authenticate operational authority",()=>{
 assert.deepEqual(inspectValidatorAttestation(run,review,es,as,expected),{signatureIntegrity:"PASS",authority:"NOT_VERIFIED",status:"HOLD",admission:false,execution:false,publication:false});
});
test("substituted execution, signature, build or independent reviewer is rejected",()=>{
 for(const x of [{...expected,auditorId:"executor"},{...expected,executorBuildSha256:"0".repeat(64)},{...expected,auditorKey:executorKey}])assert.equal(inspectValidatorAttestation(run,review,es,as,x).signatureIntegrity,"HOLD");
 assert.equal(inspectValidatorAttestation(run,review,Buffer.alloc(64),as,expected).signatureIntegrity,"HOLD");
 assert.equal(inspectValidatorAttestation(run,review,es,Buffer.alloc(64),expected).signatureIntegrity,"HOLD");
 assert.equal(inspectValidatorAttestation(Buffer.from("{}"),review,es,as,expected).signatureIntegrity,"HOLD");
 const dup=Buffer.from(review.toString().replace('"outcome":"CONSISTENT"','"outcome":"REJECT","outcome":"CONSISTENT"'));
 assert.equal(inspectValidatorAttestation(run,dup,es,sign(null,Buffer.concat([Buffer.from("CE-VALIDATOR-ATTESTATION-v1\n"),dup]),a.privateKey),{...expected,reviewEnvelope:dup}).signatureIntegrity,"HOLD");
});
