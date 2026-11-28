import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, realpathSync } from "node:fs";
import { resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const root=realpathSync(fileURLToPath(new URL("../",import.meta.url)));
const c=JSON.parse(readFileSync(resolve(root,"registers/governance/pmokernel-cycle-closure.candidate.v1.json"),"utf8"));
const audit=JSON.parse(readFileSync(resolve(root,"registers/governance/pmokernel-transversal-audit.candidate.v1.json"),"utf8"));
test("closure pins exact historical Git source bytes and path containment",()=>{
 assert.match(c.baselineCommit,/^[a-f0-9]{40}$/);
 assert.equal(execFileSync("git",["-C",root,"rev-parse",c.baselineCommit+"^{tree}"],{encoding:"utf8"}).trim(),c.baselineTree);
 assert.equal(c.baselinePins.length,46);
 const seen=new Set();
 for(const p of c.baselinePins){
  assert.ok(!seen.has(p.path));seen.add(p.path);
  const full=realpathSync(resolve(root,p.path)),rel=relative(root,full);
  assert.ok(rel&&rel!==".."&&!rel.startsWith("../")&&!rel.startsWith("..\\")&&!isAbsolute(rel));
  const b=execFileSync("git",["-C",root,"show",c.baselineCommit+":"+p.path],{maxBuffer:32*1024*1024});
  assert.equal(b.length,p.bytes,p.path);
  assert.equal(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),p.gitBlobSha1,p.path);
 }
});
test("cycle implementation and CI evidence never imply release",()=>{
 assert.deepEqual(c.stages.map(s=>s.version),[19,20,21,22,23,24,25,26,27,28]);
 for(const s of c.stages){assert.equal(s.release,"HOLD");assert.ok(readFileSync(resolve(root,s.document)).length);}
 for(const k of ["admission","execution","publication","remoteMigrationAuthorized"])assert.equal(c[k],false);
 assert.equal(c.status,"CANDIDATE_HOLD");
 assert.equal(c.gateEvidence.main.passed+c.gateEvidence.main.skipped+c.gateEvidence.main.failed,c.gateEvidence.main.tests);
 assert.equal(c.gateEvidence.squawk.result,"FAIL");
 assert.equal(c.gateEvidence.catalog.result,"PASS_WITH_TIMEOUT_WARNING");
});
test("all prior findings accounted for without canonical ID fabrication",()=>{
 const verified=c.verifiedFindings.map(x=>x.id),open=c.openFindings.map(x=>x.id);
 assert.equal(new Set([...verified,...open]).size,verified.length+open.length);
 assert.deepEqual(verified,["A27-01","A27-02","A27-03"]);
 assert.deepEqual(open.filter(x=>x.startsWith("A27-")).sort(),audit.findings.filter(x=>x.state==="OPEN_HOLD").map(x=>x.id).sort());
 assert.ok(c.openFindings.every(x=>x.state==="OPEN_HOLD"&&x.acceptance));
 assert.equal(c.openFindings.length,12);
});
