/** Actual signed OPA snapshot + loopback REST; no remote DB, no live grants.
 * Temporary test keys are never committed or printed. The bundle claim digest
 * is intentionally different from the archive SHA256 to avoid self-reference.
 */
import assert from "node:assert/strict";
import {createHash,generateKeyPairSync} from "node:crypto";
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,copyFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {spawn,spawnSync} from "node:child_process";
import {createServer} from "node:net";
import {createOpaCandidateEvaluator} from "../src/core/kernel/opa-candidate.server.ts";
import {scopedPolicySha256} from "../src/core/kernel/crypto.server.ts";

const root=resolve(new URL("..",import.meta.url).pathname);
const registry=JSON.parse(readFileSync(join(root,"registers/governance/opa-bundle-candidate.v1.json"),"utf8"));
const binary=resolve(process.argv[2]??"");
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
assert.equal(hash(readFileSync(binary)),registry.runtime.sha256,"runtime pin mismatch");
const work=mkdtempSync(join(tmpdir(),"ce-opa-candidate-"));
const run=(args,expectedSuccess=true)=>{
  const result=spawnSync(binary,args,{encoding:"utf8",timeout:30000,maxBuffer:4*1024*1024});
  assert.ifError(result.error);
  assert.equal(result.status===0,expectedSuccess,result.stderr||result.stdout);
  if(!expectedSuccess){
    assert.equal(typeof result.status,"number","negative case must exit normally");
    const diagnostic=(result.stderr??"")+"\n"+(result.stdout??"");
    assert.doesNotMatch(diagnostic,/unknown flag|unknown command|Usage:/i);
    assert.match(diagnostic,/signatur|verif|key/i,"negative case must identify signature verification failure");
  }
  return result.stdout;
};
let child;
try {
  const bundleDir=join(work,"snapshot");
  mkdirSync(bundleDir);
  const b=registry.bundle,policySource=join(root,b.policy.source);
  const policyHash=hash(readFileSync(policySource)),fixtureEvidenceHash=hash("CI fixture validator evidence");
  const grants={ "ci-policy-service":{test:{enabled:true,key_id:"ci-ed25519-context-key",
    policies:{[b.policy.code]:{version:b.policy.version,sha256:policyHash}},validators:["ci-validator"]}}};
  const claims={bundle_id:b.id,bundle_version:b.version,grants};
  const claimHash=hash("CE-OPA-BUNDLE-CANDIDATE-V1\n"+JSON.stringify([policyHash,claims]));
  writeFileSync(join(bundleDir,".manifest"),JSON.stringify({revision:b.version,roots:["cko","cko_trusted"],rego_version:1}));
  copyFileSync(policySource,join(bundleDir,"kernel_candidate_v2.rego"));
  writeFileSync(join(bundleDir,"data.json"),JSON.stringify({cko_trusted:{kernel_candidate:{...claims,bundle_sha256:claimHash}}}));
  const keyPair=generateKeyPairSync("rsa",{modulusLength:2048});
  const other=generateKeyPairSync("rsa",{modulusLength:2048});
  const privatePath=join(work,"signing.pem"),publicPath=join(work,"verification.pem"),wrongPath=join(work,"wrong.pem");
  writeFileSync(privatePath,keyPair.privateKey.export({type:"pkcs8",format:"pem"}),{mode:0o600});
  writeFileSync(publicPath,keyPair.publicKey.export({type:"spki",format:"pem"}));
  writeFileSync(wrongPath,other.publicKey.export({type:"spki",format:"pem"}));
  const signed=join(work,"signed.tar.gz"),unsigned=join(work,"unsigned.tar.gz");
  run(["build","--bundle",bundleDir,"--signing-key",privatePath,"--signing-alg","RS256","--output",signed]);
  run(["build","--bundle",bundleDir,"--output",unsigned]);
  const verifyArgs=key=>["--verification-key",key,"--verification-key-id","default","--signing-alg","RS256"];
  // eval/test do not verify bundle signatures. Verify with build, then load
  // the ORIGINAL signed bytes into run --server with the same independent key.
  run(["build","--bundle",signed,...verifyArgs(publicPath),"--output",join(work,"verified-rebuild.tar.gz")]);
  run(["build","--bundle",signed,...verifyArgs(wrongPath),"--output",join(work,"wrong-rebuild.tar.gz")],false);
  run(["build","--bundle",unsigned,...verifyArgs(publicPath),"--output",join(work,"unsigned-rebuild.tar.gz")],false);
  const evidence={status:"CI_FIXTURE_ONLY",runtime:registry.runtime.version,bundleId:b.id,bundleVersion:b.version,
    policySha256:policyHash,contextBundleSha256:claimHash,archiveSha256:hash(readFileSync(signed)),
    signingPublicKeySha256:hash(keyPair.publicKey.export({type:"spki",format:"der"})),
    checks:{signedSnapshot:true,wrongKeyDenied:true,unsignedDenied:true}};
  // Allocate a loopback-only port. No binding on public network interfaces.
  const listener=createServer();
  await new Promise((resolve,reject)=>{listener.once("error",reject);listener.listen(0,"127.0.0.1",resolve);});
  const port=listener.address().port;
  await new Promise((resolve,reject)=>listener.close(error=>error?reject(error):resolve()));
  const url="http://127.0.0.1:"+port;
  let logs="";
  child=spawn(binary,["run","--server","--addr","127.0.0.1:"+port,"--set","decision_logs.console=true",
    "--bundle",signed,...verifyArgs(publicPath)],{stdio:["ignore","pipe","pipe"]});
  for(const stream of [child.stdout,child.stderr])stream.on("data",part=>{logs=(logs+String(part)).slice(-5000);});
  let ready=false;
  for(let i=0;i<60;i++){
    if(child.exitCode!==null)throw Error("OPA startup failed: "+logs);
    try{if((await fetch(url+"/health",{signal:AbortSignal.timeout(500)})).ok){ready=true;break;}}catch{}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.ok(ready,"OPA loopback not ready: "+logs);
  const c={schemaVersion:2,purpose:"admission-candidate",workOrderId:"ci-wo",workOrderSha256:hash("wo"),
    manifestId:"ci-manifest",manifestVersion:"1",manifestSha256:hash("manifest"),policyBundleId:b.id,
    policyVersion:b.version,policyBundleSha256:claimHash,policies:[{code:b.policy.code,version:b.policy.version,sha256:policyHash}],
    validators:[{id:"ci-validator",evidenceSha256:fixtureEvidenceHash}],ownerId:"ci-maker",approverId:"ci-reviewer",approvalId:"ci-approval",
    actorId:"ci-policy-service",environment:"test",decisionId:"ci-candidate",nonce:hash("ci-nonce"),keyId:"ci-ed25519-context-key"};
  const cfg={endpoint:"https://opa-ci-only.invalid/v1/data/cko/kernel_candidate_v2",bearerToken:"not-a-credential",expectedBundleSha256:claimHash};
  let captured;
  const evaluator=createOpaCandidateEvaluator(cfg,async(_url,options)=>{
    const response=await fetch(url+"/v1/data/cko/kernel_candidate_v2",options);
    captured=await response.clone().json();
    return response;
  });
  const allow=await evaluator(c);
  assert.equal(allow.allowed,true,logs);
  assert.equal(allow.contextSha256,scopedPolicySha256(c));
  assert.equal(typeof allow.opaDecisionId,"string");
  const original=captured;
  for(const mutation of [{actorId:"unknown"},{keyId:"unregistered"},{environment:"prod"},{policyVersion:"wrong"},
      {policies:[{...c.policies[0],sha256:hash("wrong")}]},{validators:[{id:"other",evidenceSha256:fixtureEvidenceHash}]}])
    assert.equal((await evaluator({...c,...mutation})).allowed,false);
  const replay=createOpaCandidateEvaluator(cfg,async()=>Response.json(original));
  assert.equal((await replay({...c,nonce:hash("new nonce")})).allowed,false);
  const denied=await fetch(url+"/v1/data/cko/kernel_candidate_v2",{method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({input:{action:"kernel.candidate.evaluate",execution_requested:true,context:c,context_sha256:scopedPolicySha256(c)}})});
  assert.equal((await denied.json()).result.allow,false);
  evidence.checks={...evidence.checks,realRest:true,scopeDenials:true,replayDenied:true,executionDenied:true};
  evidence.nativeDecisionId=allow.opaDecisionId;
  console.log("PASS OPA SIGNED SNAPSHOT + REAL REST V2",JSON.stringify(evidence));
}finally{
  if(child){
    child.kill("SIGTERM");
    await new Promise(resolve=>{
      if(child.exitCode!==null)return resolve();
      const timer=setTimeout(()=>{child.kill("SIGKILL");resolve();},1500);
      child.once("exit",()=>{clearTimeout(timer);resolve();});
    });
  }
  rmSync(work,{recursive:true,force:true});
}
