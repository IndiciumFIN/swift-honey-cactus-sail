import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {openMigrated} from "./lib/migrated-pglite.mjs";
import {deriveMetamodelProjection} from "./lib/metamodel-projection.mjs";
import {metamodel} from "../src/lib/metamodel.ts";
import {catalogProjection} from "../src/lib/metamodel-catalog.generated.ts";
const baseline=JSON.parse(await readFile("registers/governance/pmokernel-metamodel-gaps.candidate.38.1.json","utf8"));
const evidence=JSON.parse(await readFile("registers/governance/pmokernel-metamodel-projection.candidate.38.4.json","utf8"));
const legacy=Object.entries(metamodel).filter(([k])=>k!=="notStored"&&k!=="catalogProjection").flatMap(([,v])=>v);
test("generated static metamodel matches full physical population and pinned source",async()=>{
 const {db}=await openMigrated();
 try{
  const names=legacy.map(r=>r.entity);
  const result=await deriveMetamodelProjection(db,names);
  assert.deepEqual(result,await deriveMetamodelProjection(db,names),"deterministic");
  assert.equal(result.rows.length,187);
  assert.equal(result.additions.length,112);
  assert.deepEqual(result.additions.map(r=>r.entity).sort(),baseline.populations.find(p=>p.kind==="missingStatic").items);
  assert.deepEqual(catalogProjection,result.additions,"generated TS must match canonical projection byte values");
  // Preserve the exact historical .38.4a pin: one explicit forward dictionary change only.
  for(const rows of [result.rows,result.additions]){
   const current=rows.filter(r=>r.entity==="kernel_policy_challenge");
   assert.equal(current.length,1);
   assert.equal(current[0].links,"order_id → kernel_order.id; key_id → kernel_trusted_key.key_id (FK validada no catálogo candidato; proveniência histórica não verificada)");
  }
  const restore=rows=>rows.map(r=>r.entity==="kernel_policy_challenge"?{...r,links:"order_id → kernel_order.id; key_id → kernel_trusted_key.key_id (FK NOT VALID)"}:r);
  const historical={rows:restore(result.rows),additions:restore(result.additions)};
  const bytes=Buffer.from(JSON.stringify(historical),"utf8");
  const currentBytes=Buffer.from(JSON.stringify(result),"utf8");
  console.log("METAMODEL_PROJECTION_FORWARD_SHA256 "+JSON.stringify({sha256:createHash("sha256").update(currentBytes).digest("hex"),bytes:currentBytes.length,changed:["kernel_policy_challenge.links"],status:"CANDIDATE_HOLD"}));
  assert.equal(bytes.length,evidence.bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),evidence.sha256);
  const current=[...legacy,...catalogProjection];
  assert.equal(current.length,187);
  assert.equal(new Set(current.map(r=>r.entity)).size,187);
  const keys=new Map(result.rows.map(r=>[r.entity,r.key]));
  for(const r of current)assert.equal(r.key,keys.get(r.entity),r.entity);
  assert.deepEqual((await deriveMetamodelProjection(db,current.map(r=>r.entity))).additions,[]);
  await assert.rejects(()=>deriveMetamodelProjection(db,[...names,names[0]]),/duplicate static identity/);
  await assert.rejects(()=>deriveMetamodelProjection(db,[...names,"not_a_real_table"]),/orphan static/);
  console.log("METAMODEL_STATIC_COVERAGE "+JSON.stringify({physical:187,static:187,generated:112,missing:0,keyMismatches:0,status:"CANDIDATE_HOLD"}));
 }finally{await db.close();}
});
