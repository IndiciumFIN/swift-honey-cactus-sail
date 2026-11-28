import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {openMigrated} from "./lib/migrated-pglite.mjs";
import {alignedOrdinals,resolveDocumentaryRelation,uniquenessEvidence} from "./lib/metamodel-relations.mjs";
const q=async(db,sql)=>(await db.query(sql)).rows;
const baseline=JSON.parse(await readFile("registers/governance/pmokernel-metamodel-gaps.candidate.38.1.json","utf8"));
test("ordered FK pairs, cardinality evidence and documentary aliases",async()=>{
 const {db}=await openMigrated();
 try{
  const fks=await q(db,`select child.relname as entity,c.conname as name,parent.relname as parent,c.convalidated as validated,c.confmatchtype::text as match_type,c.confupdtype::text as on_update,c.confdeltype::text as on_delete,c.condeferrable as deferrable,c.condeferred as initially_deferred,pg_get_constraintdef(c.oid) as definition,
    (select jsonb_agg(a.attname order by k.ord) from unnest(c.conkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=c.conrelid and a.attnum=k.attnum) as columns,
    (select jsonb_agg(a.attname order by k.ord) from unnest(c.confkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=c.confrelid and a.attnum=k.attnum) as parent_columns,
    (select jsonb_agg(not a.attnotnull order by k.ord) from unnest(c.conkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=c.conrelid and a.attnum=k.attnum) as nullable
    from pg_constraint c join pg_class child on child.oid=c.conrelid join pg_class parent on parent.oid=c.confrelid join pg_namespace n on n.oid=child.relnamespace join pg_namespace pn on pn.oid=parent.relnamespace where c.contype='f' and n.nspname='public' and pn.nspname='public' order by child.relname collate "C",c.conname collate "C"`);
  const indexes=await q(db,`select child.relname as entity,idx.relname as name,i.indisunique as unique,i.indisvalid as valid,i.indisready as ready,pg_get_expr(i.indpred,i.indrelid) as predicate,
    (select jsonb_agg(a.attname order by k.ord) from unnest(i.indkey::smallint[]) with ordinality k(attnum,ord) left join pg_attribute a on a.attrelid=i.indrelid and a.attnum=k.attnum where k.ord<=i.indnkeyatts) as keys
    from pg_index i join pg_class child on child.oid=i.indrelid join pg_class idx on idx.oid=i.indexrelid join pg_namespace n on n.oid=child.relnamespace where n.nspname='public' and i.indisunique order by child.relname collate "C",idx.relname collate "C"`);
  const relations=await q(db,'select from_entity,name,to_entity,from_column,to_column,cardinality,definition from schema_relation order by from_entity collate "C",name collate "C"');
  assert.equal(fks.length,187);assert.equal(relations.length,192);
  assert.equal(new Set(fks.map(f=>f.entity+"."+f.name)).size,187);
  const physical=fks.map(f=>{assert.equal(f.columns.length,f.parent_columns.length);assert.equal(f.columns.length,f.nullable.length);assert.ok(f.columns.length>0);return {...f,...uniquenessEvidence(f,indexes)};});
  const byId=new Map(physical.map(f=>[f.entity+"."+f.name,f]));
  const documentary=relations.map(r=>{const resolution=resolveDocumentaryRelation(fks,r);const fk=resolution.selected?byId.get(resolution.selected.fk):null;return {...r,...resolution,cardinalityReview:!fk?"UNRESOLVED":fk.maximum==="REVIEW_CONDITIONAL"?"REVIEW_CONDITIONAL":r.cardinality===fk.maximum?"MATCH":"REVIEW_MISMATCH"};});
  const covered=new Set(documentary.flatMap(r=>r.selected?[r.selected.fk]:[]));
  const missing=physical.filter(f=>!covered.has(f.entity+"."+f.name)).map(f=>f.entity+"."+f.name);
  const unresolved=documentary.filter(r=>!r.selected).map(r=>({from:r.from_entity,name:r.name,candidates:r.candidates}));
  const legacy=baseline.documentaryRelationReview;
  assert.equal(legacy.length,6);
  for(const old of legacy){
    const r=documentary.find(r=>r.from_entity===old.from_entity&&r.name===old.name);
    assert.ok(r?.selected,"legacy alternate pair "+old.from_entity+"."+old.name);
    assert.ok(r.selected.ordinals.some(i=>i>1),"legacy non-first ordinal");
  }
  const review=documentary.filter(r=>r.cardinalityReview!=="MATCH").map(r=>({from:r.from_entity,name:r.name,documented:r.cardinality,physical:r.selected?byId.get(r.selected.fk).maximum:null,selected:r.selected,review:r.cardinalityReview}));
  const aliases=physical.map(f=>({fk:f.entity+"."+f.name,relations:documentary.filter(r=>r.selected?.fk===f.entity+"."+f.name).map(r=>r.from_entity+"."+r.name)})).filter(f=>f.relations.length>1);
  const counts={physical:physical.length,documentary:documentary.length,composite:physical.filter(f=>f.columns.length>1).length,covered:covered.size,missing,unresolved,notValidated:physical.filter(f=>!f.validated).map(f=>f.entity+"."+f.name),cardinalityReview:review,aliases,status:"CANDIDATE_HOLD"};
  const payload=Buffer.from(JSON.stringify({physical,documentary,counts}),"utf8"),chunks=payload.toString("base64").match(/.{1,3000}/g);
  // CI persists exact bytes as a separately verifiable artifact instead of truncated logs.
  const evidenceDir=process.env.METAMODEL_FK_EVIDENCE_DIR;
  if(evidenceDir){
   await mkdir(evidenceDir,{recursive:true});
   await writeFile(join(evidenceDir,"relation-population.json"),payload);
   await writeFile(join(evidenceDir,"relation-population.json.sha256"),createHash("sha256").update(payload).digest("hex")+"  relation-population.json\n");
   assert.deepEqual(await readFile(join(evidenceDir,"relation-population.json")),payload);
  }
  console.log("METAMODEL_FK_MANIFEST "+JSON.stringify({sha256:createHash("sha256").update(payload).digest("hex"),bytes:payload.length,chunks:chunks.length,...counts}));
  assert.deepEqual(missing,[],"all FK identities have documentary mapping");
  assert.deepEqual(unresolved,[],"all documentary aliases resolve without guessing");
  assert.deepEqual(review,[],"all documentary cardinalities match supported maximum");
  assert.deepEqual(counts.notValidated,[],"all 187 physical FKs must be validated in the migrated candidate");
  assert.equal(physical.filter(f=>f.validated).length,187);
  console.log("METAMODEL_FK_PHYSICAL_VALIDATION "+JSON.stringify({physical:187,validated:187,unvalidated:0,status:"CANDIDATE_HOLD",remoteVerified:false}));
 }finally{await db.close();}
});
test("ordered pairing rejects cross-pair matches and conditional uniqueness is explicit",()=>{
 const f={entity:"child",name:"fk",parent:"parent",columns:["a","b"],parent_columns:["x","y"]};
 const r={from_entity:"parent",to_entity:"child",from_column:"y",to_column:"b",name:"rel"};
 assert.deepEqual(alignedOrdinals(f,r),[2]);
 assert.deepEqual(alignedOrdinals(f,{...r,to_column:"a"}),[]);
 assert.equal(resolveDocumentaryRelation([f,{...f,name:"other"}],r).selected,null);
 assert.equal(resolveDocumentaryRelation([f,{...f,name:"other"}],{...r,name:"fk-child-fk"}).selected.fk,"child.fk");
 const i={entity:"child",name:"u",valid:true,ready:true,unique:true,keys:["a","b"],predicate:"(a IS NOT NULL)"};
 assert.equal(uniquenessEvidence(f,[i]).maximum,"1:1");
 assert.equal(uniquenessEvidence(f,[{...i,predicate:"(active = true)"}]).maximum,"REVIEW_CONDITIONAL");
 assert.equal(uniquenessEvidence(f,[{...i,keys:["a",null]}]).maximum,"1:N");
});
