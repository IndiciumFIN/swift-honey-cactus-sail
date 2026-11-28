import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {generateKeyPairSync,createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {inspect} from "./kernel-inspect.mjs";
import {sealScopedPolicyEvidence,scopedPolicySha256} from "../src/core/kernel/crypto.server.ts";
test("offline CLI allowlist and hashes never authorize execution",()=>{
  const dir=mkdtempSync(join(tmpdir(),"ce-inspect-"));
  try{
    const f=join(dir,"bytes");writeFileSync(f,"candidate");
    const out=inspect(["hash",f]);
    assert.equal(out.sha256,createHash("sha256").update("candidate").digest("hex"));
    assert.equal(out.admission,false);assert.equal(out.execution,false);assert.equal(out.publication,false);
    for(const cmd of ["admit","deploy","publish","sign","revoke","migrate","exec"])
      assert.throws(()=>inspect([cmd,f]),/INSPECT_COMMAND_INVALID/);
    assert.equal(inspect(["bundle",f]).status,"HOLD");
    assert.throws(()=>inspect(["hash",dir]),/INSPECT_FILE_INVALID/);
    const child=spawnSync(process.execPath,["--experimental-strip-types","scripts/kernel-inspect.mjs","publish",f],{encoding:"utf8"});
    assert.equal(child.status,2);assert.equal(JSON.parse(child.stderr).status,"HOLD");
  }finally{rmSync(dir,{recursive:true,force:true});}
});
test("offline CLI verifies scoped evidence only against explicit key and context",()=>{
  const dir=mkdtempSync(join(tmpdir(),"ce-inspect-"));
  try{
    const a="a".repeat(64),b="b".repeat(64);
    const context={schemaVersion:2,purpose:"admission-candidate",workOrderId:"WO-1",workOrderSha256:a,manifestId:"M-1",
      manifestVersion:"1",manifestSha256:a,policyBundleId:"B-1",policyVersion:"1",policyBundleSha256:b,
      policies:[{code:"P-1",version:"1",sha256:a}],validators:[{id:"V-1",evidenceSha256:a}],ownerId:"maker",
      approverId:"reviewer",approvalId:"approval",actorId:"service",environment:"test",decisionId:"D-1",nonce:b,keyId:"K-1"};
    const keys=generateKeyPairSync("ed25519"),wrong=generateKeyPairSync("ed25519");
    const priv=keys.privateKey.export({type:"pkcs8",format:"pem"}).toString();
    const pem=keys.publicKey.export({type:"spki",format:"pem"}).toString();
    const f=join(dir,"context.json"),e=join(dir,"signed.json"),k=join(dir,"public.pem");
    const start=new Date(Date.now()-1000).toISOString(),end=new Date(Date.now()+60000).toISOString();
    const signed=sealScopedPolicyEvidence(context,priv,start,end);
    writeFileSync(f,JSON.stringify(context));writeFileSync(e,JSON.stringify(signed));writeFileSync(k,pem);
    assert.equal(inspect(["context",f]).contextSha256,scopedPolicySha256(context));
    const out=inspect(["evidence",e,f,k]);assert.equal(out.status,"PASS");assert.equal(out.signatureVerified,true);
    assert.equal(out.trust,"EXPLICIT_FILE_NOT_REGISTRY");assert.equal(out.nonceConsumed,false);assert.equal(out.admission,false);
    writeFileSync(k,wrong.publicKey.export({type:"spki",format:"pem"}));
    assert.equal(inspect(["evidence",e,f,k]).status,"HOLD");
    writeFileSync(k,pem);writeFileSync(f,JSON.stringify({...context,nonce:a}));
    assert.equal(inspect(["evidence",e,f,k]).status,"HOLD");
  }finally{rmSync(dir,{recursive:true,force:true});}
});
