import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {generateKeyPairSync} from "node:crypto";
import {PGlite} from "@electric-sql/pglite";
import {issuePolicyChallenge,consumePolicyChallenge,revokePolicyChallenge,evaluateAndRecordOpaCandidate} from "./challenge.server.ts";
import {sealScopedPolicyEvidence,scopedPolicySha256,type ScopedPolicyContext} from "./crypto.server.ts";
import {registerTrustedKey,revokeTrustedKey,resolveTrustedKey,canonicalPublicKey} from "./trusted-key.server.ts";

test("candidate challenge ledger: one terminal event, immutable history and no WO admission",async()=>{
  const db=new PGlite();
  try {
    const base=new URL("../../../migrations/",import.meta.url);
    for(const name of ["0006_governance.sql","0008_canonical.sql","0025_dictionary.sql","0026_control_plane.sql","0027_kernel_admission.sql","0028_order_policy_rules.sql","0056_kernel_independente.sql","0115_kernel_challenge.sql","0117_kernel_trusted_key.sql","0119_kernel_candidate_rbac.sql","0122_kernel_opa_correlation.sql"])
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
    await assert.rejects(issuePolicyChallenge(sql,input),/CHALLENGE_NOT_ISSUED/);
    const enrollment={keyId:input.keyId,actorId:input.actorId,policyBundleId:input.policyBundleId,
      policyBundleSha256:input.policyBundleSha256,environment:input.environment,publicPem,
      validFrom:new Date(Date.now()-60_000).toISOString(),validUntil:new Date(Date.now()+3_600_000).toISOString(),provisionedBy:"security-admin"};
    assert.throws(()=>canonicalPublicKey(privatePem),/KEY_PUBLIC_SPKI_REQUIRED/);
    const fingerprint=await registerTrustedKey(sql,enrollment);
    assert.equal(fingerprint,canonicalPublicKey(publicPem).fingerprint);
    await assert.rejects(registerTrustedKey(sql,{...enrollment,keyId:"duplicate-material"}),/KEY_NOT_REGISTERED/);
    assert.equal(await resolveTrustedKey(sql,{...input,actorId:"other"}),null);
    assert.equal(await resolveTrustedKey(sql,{...input,policyBundleSha256:"0".repeat(64)}),null);
    await assert.rejects(issuePolicyChallenge(sql,{...input,environment:"dev"}),/CHALLENGE_NOT_ISSUED/);
    const first=await issuePolicyChallenge(sql,input);
    assert.match(first.context.nonce,/^[a-f0-9]{64}$/);
    await assert.rejects(issuePolicyChallenge(sql,input),/CHALLENGE_NOT_ISSUED/);
    const signed=sealScopedPolicyEvidence(first.context,privatePem,first.issuedAt,first.expiresAt);
    assert.equal((await consumePolicyChallenge(sql,signed,{...first.context,nonce:"0".repeat(64)})).outcome,"hold");
    const results=await Promise.all([consumePolicyChallenge(sql,signed,first.context),consumePolicyChallenge(sql,signed,first.context)]);
    assert.equal(results.filter(x=>x.outcome==="recorded-candidate").length,1);
    assert.equal((await consumePolicyChallenge(sql,signed,first.context)).outcome,"hold");
    assert.equal(await revokePolicyChallenge(sql,first.context.nonce,"reviewer"),false);
    const second=await issuePolicyChallenge(sql,{...input,decisionId:"decision-2"});
    const signed2=sealScopedPolicyEvidence(second.context,privatePem,second.issuedAt,second.expiresAt);
    assert.equal(await revokePolicyChallenge(sql,second.context.nonce,"reviewer"),true);
    assert.equal((await consumePolicyChallenge(sql,signed2,second.context)).outcome,"hold");
    const third=await issuePolicyChallenge(sql,{...input,decisionId:"decision-3"});
    const signed3=sealScopedPolicyEvidence(third.context,privatePem,third.issuedAt,third.expiresAt);
    await db.exec("update kernel_order set owner_id='other' where id='wo-challenge'");
    assert.equal((await consumePolicyChallenge(sql,signed3,third.context)).outcome,"hold");
    await db.exec("update kernel_order set owner_id='maker' where id='wo-challenge'");
    const fourth=await issuePolicyChallenge(sql,{...input,decisionId:"decision-4"});
    const signed4=sealScopedPolicyEvidence(fourth.context,privatePem,fourth.issuedAt,fourth.expiresAt);
    const fake=generateKeyPairSync("ed25519").privateKey.export({type:"pkcs8",format:"pem"}).toString();
    assert.equal((await consumePolicyChallenge(sql,sealScopedPolicyEvidence(fourth.context,fake,fourth.issuedAt,fourth.expiresAt),fourth.context)).outcome,"hold");
    assert.equal(await revokeTrustedKey(sql,input.keyId,"security-admin","rotation"),true);
    assert.equal(await revokeTrustedKey(sql,input.keyId,"security-admin","again"),false);
    assert.equal((await consumePolicyChallenge(sql,signed4,fourth.context)).outcome,"hold");
    await assert.rejects(issuePolicyChallenge(sql,{...input,decisionId:"decision-5"}),/CHALLENGE_NOT_ISSUED/);
    await assert.rejects(db.query("update kernel_trusted_key set revoked_at=null,revoked_by=null,revocation_reason=null where key_id=$1",[input.keyId]),/KERNEL_KEY_REVOCATION_ONLY/);
    await assert.rejects(db.query("delete from kernel_trusted_key where key_id=$1",[input.keyId]),/KERNEL_CHALLENGE_APPEND_ONLY/);
    const rotated=generateKeyPairSync("ed25519");
    await registerTrustedKey(sql,{...enrollment,keyId:"rotated",publicPem:rotated.publicKey.export({type:"spki",format:"pem"}).toString()});
    const fresh=await issuePolicyChallenge(sql,{...input,keyId:"rotated",decisionId:"decision-6"});
    assert.equal(fresh.context.keyId,"rotated");
    // Exercise actual database roles using one transaction per operation.
    // Never grant these roles to a user or the general application login.
    type Role="ce_kernel_provisioner"|"ce_kernel_verifier"|"ce_kernel_revoker"|"ce_kernel_auditor";
    const asRole=async<T>(role:Role,run:(restricted:typeof sql)=>Promise<T>):Promise<T> =>
      db.transaction(async tx=>{
        await tx.exec("set local role "+role);
        const restricted={query:async<R=Record<string,unknown>>(text:string,params:unknown[]=[]) => (await tx.query<R>(text,params)).rows};
        return run(restricted);
      });
    const roleKeys=generateKeyPairSync("ed25519");
    const rolePem=roleKeys.publicKey.export({type:"spki",format:"pem"}).toString();
    const rolePrivate=roleKeys.privateKey.export({type:"pkcs8",format:"pem"}).toString();
    const roleEnrollment={...enrollment,keyId:"role-key",publicPem:rolePem};
    await asRole("ce_kernel_provisioner",s=>registerTrustedKey(s,roleEnrollment));
    await assert.rejects(asRole("ce_kernel_auditor",s=>registerTrustedKey(s,{...roleEnrollment,keyId:"audit-write"})),/permission denied|row-level security/);
    await assert.rejects(asRole("ce_kernel_provisioner",s=>revokeTrustedKey(s,"role-key","admin","bad")),/permission denied|row-level security/);
    const roleInput={...input,keyId:"role-key",decisionId:"role-decision"};
    const roleChallenge=await asRole("ce_kernel_verifier",s=>issuePolicyChallenge(s,roleInput));
    const roleSigned=sealScopedPolicyEvidence(roleChallenge.context,rolePrivate,roleChallenge.issuedAt,roleChallenge.expiresAt);
    await assert.rejects(asRole("ce_kernel_verifier",s=>s.query("update kernel_trusted_key set key_id='illegal' where key_id='role-key'")),/permission denied|row-level security|KERNEL_KEY_REVOCATION_ONLY/);
    await assert.rejects(asRole("ce_kernel_verifier",s=>revokePolicyChallenge(s,roleChallenge.context.nonce,"verifier")),/permission denied|row-level security/);
    await assert.rejects(asRole("ce_kernel_verifier",s=>revokeTrustedKey(s,"role-key","verifier","bad")),/permission denied|row-level security/);
    assert.equal((await asRole("ce_kernel_verifier",s=>evaluateAndRecordOpaCandidate(s,roleSigned,roleChallenge.context,async()=>({allowed:false,reason:"test-denial"})))).outcome,"hold");
    assert.equal((await asRole("ce_kernel_verifier",s=>evaluateAndRecordOpaCandidate(s,roleSigned,roleChallenge.context,async()=>({allowed:true,opaDecisionId:"test-native-id",contextSha256:"0".repeat(64)})))).outcome,"hold");
    assert.deepEqual(await asRole("ce_kernel_verifier",s=>evaluateAndRecordOpaCandidate(s,roleSigned,roleChallenge.context,async context=>({allowed:true,opaDecisionId:"test-native-id",contextSha256:scopedPolicySha256(context)}))),{outcome:"recorded-candidate",opaDecisionId:"test-native-id"});
    assert.equal((await asRole("ce_kernel_verifier",s=>consumePolicyChallenge(s,roleSigned,roleChallenge.context))).outcome,"hold");
    const pending=await asRole("ce_kernel_verifier",s=>issuePolicyChallenge(s,{...roleInput,decisionId:"role-pending"}));
    const pendingSigned=sealScopedPolicyEvidence(pending.context,rolePrivate,pending.issuedAt,pending.expiresAt);
    assert.equal(await asRole("ce_kernel_revoker",s=>revokePolicyChallenge(s,pending.context.nonce,"security-admin")),true);
    assert.equal((await asRole("ce_kernel_verifier",s=>consumePolicyChallenge(s,pendingSigned,pending.context))).outcome,"hold");
    assert.equal(await asRole("ce_kernel_revoker",s=>revokeTrustedKey(s,"role-key","security-admin","rotation")),true);
    assert.equal(await asRole("ce_kernel_verifier",s=>resolveTrustedKey(s,roleInput)),null);
    const auditRows=await asRole("ce_kernel_auditor",s=>s.query("select * from kernel_policy_challenge_event"));
    assert.equal(auditRows.length,4);
    const correlated=await db.query<{opa_decision_id:string;opa_context_sha256:string}>(
      "select opa_decision_id,opa_context_sha256 from kernel_policy_challenge_event where nonce=$1",[roleChallenge.context.nonce]);
    assert.deepEqual(correlated.rows,[{opa_decision_id:"test-native-id",opa_context_sha256:scopedPolicySha256(roleChallenge.context)}]);
    assert.equal((await db.query<{n:number}>("select count(*)::int as n from kernel_policy_challenge_event where opa_decision_id is null")).rows[0].n,3);
    await assert.rejects(db.query(`insert into kernel_policy_challenge_event
      (nonce,kind,actor_id,envelope_sha256,signature_base64,envelope,opa_decision_id,opa_context_sha256)
      values ($1,'consumed','service',$2,$3,$4::jsonb,'wrong-digest',$5)`,
      [fresh.context.nonce,signed.sha256,signed.signatureBase64,JSON.stringify(signed.envelope),"0".repeat(64)]),/KERNEL_OPA_CONTEXT_MISMATCH/);
    await assert.rejects(asRole("ce_kernel_auditor",s=>s.query("delete from kernel_policy_challenge_event")),/permission denied|row-level security/);
    await assert.rejects(asRole("ce_kernel_verifier",s=>s.query("update kernel_order set status='admitida' where id='wo-challenge'")),/permission denied|row-level security/);
    const roles=await db.query<{rolname:string;rolcanlogin:boolean;rolsuper:boolean;rolbypassrls:boolean}>("select rolname,rolcanlogin,rolsuper,rolbypassrls from pg_roles where rolname in ('ce_kernel_provisioner','ce_kernel_verifier','ce_kernel_revoker','ce_kernel_auditor')");
    assert.equal(roles.rows.length,4);
    assert.ok(roles.rows.every(x=>!x.rolcanlogin&&!x.rolsuper&&!x.rolbypassrls));

    await assert.rejects(db.query("delete from kernel_policy_challenge_event where nonce=$1",[first.context.nonce]),/KERNEL_CHALLENGE_APPEND_ONLY/);
    await assert.rejects(db.query("update kernel_policy_challenge set key_id='changed' where nonce=$1",[first.context.nonce]),/KERNEL_CHALLENGE_APPEND_ONLY/);
    assert.deepEqual((await db.query<{kind:string}>("select kind from kernel_policy_challenge_event order by kind")).rows.map(x=>x.kind),["consumed","consumed","revoked","revoked"]);
    assert.equal((await db.query<{status:string}>("select status from kernel_order where id='wo-challenge'")).rows[0].status,"aberta");
    assert.equal((await db.query("select * from kernel_manifest")).rows.length,0);
    assert.equal((await db.query<{n:number}>("select count(*)::int as n from schema_column where entity in ('kernel_policy_challenge','kernel_policy_challenge_event')")).rows[0].n,18);
    assert.equal((await db.query<{n:number}>("select count(*)::int as n from schema_column where entity='kernel_trusted_key'")).rows[0].n,14);
  } finally {await db.close();}
});
