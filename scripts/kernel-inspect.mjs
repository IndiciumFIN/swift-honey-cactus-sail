/** Offline inspection CLI. No database, HTTP, subprocesses, signing, execution
 * or admission. Explicit key file is an inspection input, not trusted registry.
 */
import {createHash} from "node:crypto";
import {readFileSync,statSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {scopedPolicySha256,verifyScopedPolicyEvidence} from "../src/core/kernel/crypto.server.ts";
import {canonicalPublicKey} from "../src/core/kernel/trusted-key.server.ts";
import {inspectSourceReconciliation} from "./lib/pmokernel-source-reconciliation.mjs";
import {inspectFindGraph} from "./lib/find-task-wo-reconciliation.mjs";
const MAX_BYTES=64*1024*1024;
function read(path){
  const s=statSync(path);
  if(!s.isFile()||s.size>MAX_BYTES)throw Error("INSPECT_FILE_INVALID");
  const bytes=readFileSync(path);
  if(bytes.length>MAX_BYTES)throw Error("INSPECT_FILE_TOO_LARGE");
  return bytes;
}
const json=path=>JSON.parse(read(path).toString("utf8"));
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const scope="OFFLINE_INSPECTION_ONLY";
const result=(status,body={})=>({status,scope,admission:false,execution:false,publication:false,...body});
export function inspect(args){
  const [cmd,...rest]=args;
  if(cmd==="help"&&rest.length===0)return result("INFO",{commands:["hash <file>","context <context.json>","evidence <signed.json> <context.json> <public.pem>","bundle <runtime-binary>","sources","finds"]});
  if(cmd==="finds"&&rest.length===0)return result("HOLD",inspectFindGraph());
  if(cmd==="sources"&&rest.length===0)return result("HOLD",inspectSourceReconciliation());
  if(cmd==="hash"&&rest.length===1){
    const bytes=read(rest[0]);return result("PASS",{sha256:hash(bytes),bytes:bytes.length});
  }
  if(cmd==="context"&&rest.length===1){
    return result("PASS",{contextSha256:scopedPolicySha256(json(rest[0]))});
  }
  if(cmd==="evidence"&&rest.length===3){
    const expected=json(rest[1]),signed=json(rest[0]),key=canonicalPublicKey(read(rest[2]).toString("utf8"));
    const digest=scopedPolicySha256(expected);
    const verified=verifyScopedPolicyEvidence(signed,expected,key.pem);
    return result(verified?"PASS":"HOLD",{contextSha256:digest,keyFingerprint:key.fingerprint,
      trust:"EXPLICIT_FILE_NOT_REGISTRY",signatureVerified:verified,nonceConsumed:false});
  }
  if(cmd==="bundle"&&rest.length===1){
    const registry=json(fileURLToPath(new URL("../registers/governance/opa-bundle-candidate.v1.json",import.meta.url)));
    const policyPath=fileURLToPath(new URL("../contracts/cko-governance/opa/kernel_candidate_v2.rego",import.meta.url));
    const runtimeSha256=hash(read(rest[0])),policySha256=hash(read(policyPath));
    const verified=registry.schemaVersion===1&&registry.status==="CANDIDATE_HOLD"&&registry.scope==="CI_FIXTURE_ONLY"&&
      registry.bundle?.productionGrants===false&&registry.bundle?.publication===false&&
      registry.runtime?.sha256===runtimeSha256;
    return result(verified?"PASS":"HOLD",{runtimeSha256,policySha256,runtimeVersion:registry.runtime?.version,
      registryStatus:registry.status,bundleSignatureVerified:false,runtimeExecuted:false});
  }
  throw Error("INSPECT_COMMAND_INVALID");
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const out=inspect(process.argv.slice(2));
    console.log(JSON.stringify(out));
    process.exitCode=out.status==="HOLD"?2:0;
  }catch{
    console.error(JSON.stringify(result("HOLD",{reason:"INVALID_COMMAND_OR_INPUT"})));
    process.exitCode=2;
  }
}
