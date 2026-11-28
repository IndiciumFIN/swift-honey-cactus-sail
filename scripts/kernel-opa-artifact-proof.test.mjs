import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {inspectOpaArtifactBytes} from "../src/core/kernel/opa-artifact-proof.server.ts";
const sha=x=>createHash("sha256").update(x).digest("hex");
const claims={bundle_id:"fixture",bundle_version:"1",grants:{}};
const input={composition:Buffer.from("composition"),archive:Buffer.from("synthetic archive bytes"),policy:Buffer.from("package fixture"),signingPublicKeyDer:Buffer.from("synthetic public key bytes"),claimsJson:Buffer.from(JSON.stringify(claims))};
const pins={compositionSha256:sha(input.composition),archiveSha256:sha(input.archive),policySha256:sha(input.policy),signingKeySha256:sha(input.signingPublicKeyDer),contextBundleSha256:sha("CE-OPA-BUNDLE-CANDIDATE-V1\n"+JSON.stringify([sha(input.policy),claims]))};
test("artifact byte pins and CI claim digest are distinct and confer no authority",()=>{
 const result=inspectOpaArtifactBytes(input,pins);
 assert.deepEqual(result,{integrity:"PASS",signature:"NOT_VERIFIED",authority:"NOT_VERIFIED",status:"HOLD",admission:false,execution:false,publication:false});
});
test("rejects substitutions across all byte sources and digest domains",()=>{
 for(const key of Object.keys(input))assert.equal(inspectOpaArtifactBytes({...input,[key]:Buffer.from("changed")},pins).integrity,"HOLD",key);
 assert.equal(inspectOpaArtifactBytes(input,{...pins,archiveSha256:pins.contextBundleSha256}).integrity,"HOLD");
 assert.equal(inspectOpaArtifactBytes({...input,claimsJson:Buffer.from('{"bundle_id":"other","bundle_id":"fixture","bundle_version":"1","grants":{}}')},pins).integrity,"HOLD");
});
