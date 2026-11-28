import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {generateKeyPairSync} from "node:crypto";
import {PGlite} from "@electric-sql/pglite";
import {issuePolicyChallenge,consumePolicyChallenge,revokePolicyChallenge} from "./challenge.server.ts";
import {sealScopedPolicyEvidence,type ScopedPolicyContext} from "./crypto.server.ts";

test("candidate challenge ledger: one terminal event, immutable history and no WO admission",async()=>{
  const db=new PGlite();
  try {
    const base=new URL("../../../migrations/",import.meta.url);
    for(const name of ["0006_governance.sql","0008_canonical.sql","0025_dictionary.sql","0026_control_plane.sql","0027_kernel_admission.sql","0028_order_policy_rules.sql","0056_kernel_independente.sql","0115_kernel_challenge.sql"])
      await db.exec(await readFile(new URL(name,base),"utf8"));
    const sql={query:async<T=Record<string,unknown>>(text:string,params:unknown[]=[]) => (await db.query<T>(text,params)).rows};
    await db.exec("insert into kernel_order(id,title,owner_id,approver_id) values ('wo-challenge','candidate','maker','reviewer')");
    const keys=generateKeyPairSync("ed25519");
    const privatePem=keys.privateKey.export({type:"pkcs8",format:"pem"}).toString();
    const publicPem=keys.publicKey.export({type:"spki",format:"pem"}).toString();
    const input:Omit<ScopedPolicyContext,"nonce">={
      schemaVersion:2,purpose:"admission-candidate",workOrderId:"wo-challenge",
      workOrderSha256:"a".repeat(64),manifestId:"manifest",manifestVersion:"1",manifestSha256:"b".repeat(64),
      policyBundleId:"bundle",policyVersion:"1",policyBundleSha256:"c".repeat(64),
      policies:[{code:"source",version:"1",sha256:"d".repeat(64)}],
      validators:[{id:"schema",evidenceSha256:"e".repeat(64)}],
      ownerId:"maker",approverId:"reviewer",approvalId:"approval",actorId:"policy-service",
      environment:"test",decisionId:"decision-1",keyId:"test-key"
    };
    const first=await issuePolicyChallenge(sql,input);
    assert.match(first.context.nonce,/^[a-f0-9]{64}$/);
    await assert.rejects(issuePolicyChallenge(sql,input),/CHALLENGE_NOT_ISSUED/);
    const signed=sealScopedPolicyEvidence(first.context,privatePem,first.issuedAt,first.expiresAt);
    assert.equal((await consumePolicyChallenge(sql,signed,{...first.context,nonce:"0".repeat(64)},publicPem)).outcome,"hold");
    const results=await Promise.all([consumePolicyChallenge(sql,signed,first.context,publicPem),consumePolicyChallenge(sql,signed,first.context,publicPem)]);
    assert.equal(results.filter(x=>x.outcome==="recorded-candidate").length,1);
    assert.equal((await consumePolicyChallenge(sql,signed,first.context,publicPem)).outcome,"hold");
    assert.equal(await revokePolicyChallenge(sql,first.context.nonce,"reviewer"),false);
    const second=await issuePolicyChallenge(sql,{...input,decisionId:"decision-2"});
    const signed2=sealScopedPolicyEvidence(second.context,privatePem,second.issuedAt,second.expiresAt);
    assert.equal(await revokePolicyChallenge(sql,second.context.nonce,"reviewer"),true);
    assert.equal((await consumePolicyChallenge(sql,signed2,second.context,publicPem)).outcome,"hold");
    const third=await issuePolicyChallenge(sql,{...input,decisionId:"decision-3"});
    const signed3=sealScopedPolicyEvidence(third.context,privatePem,third.issuedAt,third.expiresAt);
    await db.exec("update kernel_order set owner_id='other' where id='wo-challenge'");
    assert.equal((await consumePolicyChallenge(sql,signed3,third.context,publicPem)).outcome,"hold");
    await assert.rejects(db.query("delete from kernel_policy_challenge_event where nonce=$1",[first.context.nonce]),/KERNEL_CHALLENGE_APPEND_ONLY/);
    await assert.rejects(db.query("update kernel_policy_challenge set key_id='changed' where nonce=$1",[first.context.nonce]),/KERNEL_CHALLENGE_APPEND_ONLY/);
    assert.deepEqual((await db.query<{kind:string}>("select kind from kernel_policy_challenge_event order by kind")).rows.map(x=>x.kind),["consumed","revoked"]);
    assert.equal((await db.query<{status:string}>("select status from kernel_order where id='wo-challenge'")).rows[0].status,"aberta");
    assert.equal((await db.query("select * from kernel_manifest")).rows.length,0);
    assert.equal((await db.query<{n:number}>("select count(*)::int as n from schema_column where entity in ('kernel_policy_challenge','kernel_policy_challenge_event')")).rows[0].n,16);
  } finally {await db.close();}
});
