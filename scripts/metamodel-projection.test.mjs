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
  const bytes=Buffer.from(JSON.stringify(result),"utf8");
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
