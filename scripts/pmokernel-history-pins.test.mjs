import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {assertRemoteMigrationPlanSafe} from "./migration-plan.mjs";
test("historical SQL remediation pins remain byte-identical and remote hold cannot be bypassed by pending candidate",async()=>{
 const register=JSON.parse(await readFile("registers/governance/pmokernel-sql-remediation.candidate.v1.json","utf8"));
 assert.equal(register.baselinePins.length,9);
 for(const pin of register.baselinePins){
  const bytes=await readFile(pin.path);
  assert.equal(bytes.length,pin.bytes,pin.path);
  const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  assert.equal(sha,pin.gitBlobSha1,pin.path);
 }
 for(const file of ["0102_acervo_menu.sql","0103_acervo_hubs.sql","0130_kernel_manifest_version.sql","0153_amarracao_candidate_38_6a.sql","0158_validate_kernel_challenge_trusted_key.sql"])
  assert.throws(()=>assertRemoteMigrationPlanSafe([file],[]),/REMOTE_MIGRATION_HOLD/);
});
