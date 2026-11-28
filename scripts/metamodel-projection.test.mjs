import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {openMigrated} from "./lib/migrated-pglite.mjs";
import {deriveMetamodelProjection} from "./lib/metamodel-projection.mjs";
import {metamodel} from "../src/lib/metamodel.ts";
const baseline=JSON.parse(await readFile("registers/governance/pmokernel-metamodel-gaps.candidate.38.1.json","utf8"));
const current=Object.entries(metamodel).filter(([k])=>k!=="notStored").flatMap(([,v])=>v);
test("derive exact static metamodel additions from physical catalog and dictionary",async()=>{
 const {db}=await openMigrated();
 try{
  const names=current.map(r=>r.entity);
  const result=await deriveMetamodelProjection(db,names);
  const repeat=await deriveMetamodelProjection(db,names);
  assert.deepEqual(result,repeat,"deterministic projection");
  assert.equal(result.rows.length,187);
  const expected=baseline.populations.find(p=>p.kind==="missingStatic").items;
  assert.equal(result.additions.length,112);
  assert.deepEqual(result.additions.map(r=>r.entity).sort(),expected);
  assert.equal(new Set([...names,...result.additions.map(r=>r.entity)]).size,187);
  const keys=new Map(result.rows.map(r=>[r.entity,r.key]));
  const legacyKeyReview=current.filter(r=>r.key!==keys.get(r.entity)).map(r=>({entity:r.entity,legacy:r.key,physical:keys.get(r.entity)}));
  // Emit exact rows independently, as base64 JSON avoids log quote transformations.
  // No business data: schema_entity metadata and catalog primary keys only.
  const payload=Buffer.from(JSON.stringify(result),"utf8");
  const sha256=createHash("sha256").update(payload).digest("hex");
  const chunks=payload.toString("base64").match(/.{1,3000}/g);
  for(let i=0;i<chunks.length;i++)console.log("METAMODEL_PROJECTION_CHUNK "+JSON.stringify({part:i+1,total:chunks.length,base64:chunks[i]}));
  console.log("METAMODEL_PROJECTION_MANIFEST "+JSON.stringify({sha256,bytes:payload.length,rows:result.rows.length,additions:result.additions.length,legacyKeyReview,status:"CANDIDATE_HOLD"}));
  await assert.rejects(()=>deriveMetamodelProjection(db,[...names,names[0]]),/duplicate static identity/);
  await assert.rejects(()=>deriveMetamodelProjection(db,[...names,"not_a_real_table"]),/orphan static/);
 } finally {await db.close();}
});
