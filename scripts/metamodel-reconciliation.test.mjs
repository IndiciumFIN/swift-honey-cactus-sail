import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {openMigrated} from "./lib/migrated-pglite.mjs";
import {metamodel} from "../src/lib/metamodel.ts";
import {alignedOrdinals} from "./lib/metamodel-relations.mjs";
const manifest=JSON.parse(await readFile("registers/governance/metamodel-reconciliation.candidate.v1.json","utf8"));
const scope=manifest.scope.strictCandidateEntities;
const rows=Object.entries(metamodel).filter(([k])=>k!=="notStored").flatMap(([,v])=>v);
const q=async(db,sql)=>(await db.query(sql)).rows;
const id=(e,c)=>e+"."+c;
const diff=(a,b)=>[...a].filter(x=>!b.has(x)).sort();
const set=xs=>new Set(xs);
const typeAlias=(p,d)=>({text:["texto","text"],integer:["inteiro","integer"],smallint:["inteiro","smallint"],date:["data","date"],numeric:["numérico","numeric"],bigint:["bigint"],boolean:["booleano","boolean"],"timestamp with time zone":["timestamptz","instante","timestamp with time zone"]}[p]??[p]).includes(d);
test("physical census and strict candidate metamodel reconciliation",async()=>{
 const {db}=await openMigrated();
 try{
  const phys=await q(db,`select c.table_name as entity,c.column_name as name,c.data_type,c.is_nullable,c.is_generated
    from information_schema.columns c join information_schema.tables t on t.table_schema=c.table_schema and t.table_name=c.table_name
    where c.table_schema='public' and t.table_type='BASE TABLE' order by 1,2`);
  const ent=await q(db,"select name,primary_key from schema_entity order by name");
  const dict=await q(db,"select entity,name,data_type,required,key_part from schema_column order by entity,name");
  const specs=await q(db,"select entity,characteristic as name from data_specification");
  const meta=await q(db,"select entity,name from metadata_element");
  const constraints=await q(db,`select child.relname as entity,c.conname as name,c.contype::text as kind,c.convalidated as validated,parent.relname as parent,
   pg_get_constraintdef(c.oid) as definition,
   coalesce((select jsonb_agg(a.attname order by k.ord) from unnest(c.conkey) with ordinality k(attnum,ord)
   join pg_attribute a on a.attrelid=c.conrelid and a.attnum=k.attnum),'[]'::jsonb) as columns,
   coalesce((select jsonb_agg(a.attname order by k.ord) from unnest(c.confkey) with ordinality k(attnum,ord)
   join pg_attribute a on a.attrelid=c.confrelid and a.attnum=k.attnum),'[]'::jsonb) as parent_columns
   from pg_constraint c join pg_class child on child.oid=c.conrelid join pg_namespace n on n.oid=child.relnamespace
   left join pg_class parent on parent.oid=c.confrelid where n.nspname='public' and child.relkind in ('r','p') order by 1,2`);
  const rel=await q(db,"select from_entity,name,to_entity,from_column,to_column,cardinality,definition from schema_relation");
  const idx=await q(db,"select tablename,indexname,indexdef from pg_indexes where schemaname='public'");
  const triggers=await q(db,`select c.relname as entity,t.tgname as name,t.tgenabled::text as enabled from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and not t.tgisinternal`);
  const tables=await q(db,`select c.relname as entity,c.relrowsecurity as rls from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p')`);
  const policies=await q(db,"select tablename,policyname,cmd,roles::text from pg_policies where schemaname='public'");
  const grants=await q(db,"select table_name,grantee,privilege_type from information_schema.table_privileges where table_schema='public'");
  const colGrants=await q(db,"select table_name,column_name,privilege_type from information_schema.column_privileges where table_schema='public' and grantee='ce_kernel_diagnostic_reader'");
  const pn=set(tables.map(x=>x.entity)),dn=set(ent.map(x=>x.name)),sn=set(rows.map(x=>x.entity));
  const pc=set(phys.map(x=>id(x.entity,x.name))),dc=set(dict.map(x=>id(x.entity,x.name))),sc=set(specs.map(x=>id(x.entity,x.name))),mc=set(meta.map(x=>id(x.entity,x.name)));
  const dm=new Map(dict.map(x=>[id(x.entity,x.name),x]));
  const pk=new Map(constraints.filter(x=>x.kind==="p").map(x=>[x.entity,x.columns]));
  const fk=constraints.filter(x=>x.kind==="f");
  const firstPairMatches=(f,r)=>(r.from_entity===f.parent&&r.to_entity===f.entity&&r.from_column===f.parent_columns[0]&&r.to_column===f.columns[0])||(r.from_entity===f.entity&&r.to_entity===f.parent&&r.from_column===f.columns[0]&&r.to_column===f.parent_columns[0]);
  const matches=(f,r)=>alignedOrdinals(f,r).length>0;
  const types=phys.filter(c=>dm.has(id(c.entity,c.name))&&!typeAlias(c.data_type,dm.get(id(c.entity,c.name)).data_type)).map(c=>id(c.entity,c.name));
  const required=phys.filter(c=>dm.has(id(c.entity,c.name))&&dm.get(id(c.entity,c.name)).required!==(c.is_nullable==="NO"||c.is_generated==="ALWAYS")).map(c=>id(c.entity,c.name));
  const keys=phys.filter(c=>dm.has(id(c.entity,c.name))&&dm.get(id(c.entity,c.name)).key_part!==(pk.get(c.entity)??[]).includes(c.name)).map(c=>id(c.entity,c.name));
  const issues={missingEntities:diff(pn,dn),orphanEntities:diff(dn,pn),missingStatic:diff(pn,sn),orphanStatic:diff(sn,pn),missingColumns:diff(pc,dc),orphanColumns:diff(dc,pc),missingSpecifications:diff(pc,sc),orphanSpecifications:diff(sc,pc),missingMetadata:diff(pc,mc),orphanMetadata:diff(mc,pc),types,required,keys,missingRelations:fk.filter(f=>!rel.some(r=>matches(f,r))).map(f=>id(f.entity,f.name)),orphanRelations:rel.filter(r=>!fk.some(f=>matches(f,r))).map(r=>id(r.from_entity,r.name))};
  // Nominal remediation population: physical metadata only, no business rows.
  const sortedIssues=Object.fromEntries(Object.entries(issues).map(([k,v])=>[k,[...v].sort()]));
  const typeDetails=phys.filter(c=>types.includes(id(c.entity,c.name))).map(c=>({entity:c.entity,column:c.name,physical:c.data_type,documented:dm.get(id(c.entity,c.name)).data_type}));
  const requiredDetails=phys.filter(c=>required.includes(id(c.entity,c.name))).map(c=>({entity:c.entity,column:c.name,physicalRequired:c.is_nullable==="NO"||c.is_generated==="ALWAYS",documentedRequired:dm.get(id(c.entity,c.name)).required}));
  const physicalRelations=fk.map(f=>({entity:f.entity,constraint:f.name,parent:f.parent,columns:f.columns,parentColumns:f.parent_columns,definition:f.definition,validated:f.validated,firstPairMatches:rel.filter(r=>firstPairMatches(f,r)).map(r=>({from:r.from_entity,name:r.name,to:r.to_entity})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))}));
  const documentaryGaps=rel.filter(r=>!fk.some(f=>matches(f,r))).sort((a,b)=>id(a.from_entity,a.name).localeCompare(id(b.from_entity,b.name)));
  for(const [kind,items] of Object.entries(sortedIssues)){
   assert.equal(new Set(items).size,items.length,"unique issue identity: "+kind);
   // A separate line per issue class keeps logs machine-readable and bounded.
   console.log("METAMODEL_ISSUES "+JSON.stringify({kind,count:items.length,items,status:"CANDIDATE_HOLD"}));
  }
  console.log("METAMODEL_TYPE_DETAILS "+JSON.stringify(typeDetails));
  console.log("METAMODEL_REQUIRED_DETAILS "+JSON.stringify(requiredDetails));
  for(const item of physicalRelations.filter(r=>r.firstPairMatches.length!==1))console.log("METAMODEL_RELATION_REVIEW "+JSON.stringify(item));
  for(const item of documentaryGaps)console.log("METAMODEL_DOCUMENTARY_RELATION_REVIEW "+JSON.stringify(item));
  // First-pair comparison remains a historical diagnostic; aligned ordinal discovery is not full tuple proof.
  // Verify full ordered tuples for strict candidate relations using the exact SQL formatter.
  const candidateFK=fk.filter(f=>scope.includes(f.entity));
  const candidateColumns=phys.filter(c=>scope.includes(c.entity));
  const missingExact=candidateFK.filter(f=>!rel.some(r=>r.name==="fk-"+f.entity+"-"+f.name&&firstPairMatches(f,r))).map(f=>id(f.entity,f.name));
  console.log("METAMODEL_CENSUS "+JSON.stringify({status:"CANDIDATE_HOLD",tables:tables.length,columns:phys.length,dictionaryEntities:ent.length,dictionaryColumns:dict.length,staticEntities:sn.size,foreignKeys:fk.length,relations:rel.length,constraints:constraints.length,indexes:idx.length,triggers:triggers.length,rlsTables:tables.filter(t=>t.rls).length,policies:policies.length,tableGrants:grants.length,diagnosticColumnGrants:colGrants.length,candidateTables:scope.length,candidateColumns:candidateColumns.length,candidateForeignKeys:candidateFK.length,issues:Object.fromEntries(Object.entries(issues).map(([k,v])=>[k,v.length])),candidateMissingExact:missingExact}));
  const nominal=JSON.parse(await readFile("registers/governance/pmokernel-metamodel-gaps.candidate.38.1.json","utf8"));
  for(const kind of ["missingMetadata","types","required"])assert.deepEqual(issues[kind],[],"candidate.38.2 "+kind);
  assert.deepEqual(issues.missingRelations,[],"ordinal-aligned FK discovery");
  assert.deepEqual(issues.orphanRelations,[],"alternate pairs are not orphans");
  assert.equal(nominal.populations.find(p=>p.kind==="missingMetadata").count,55);
  for(const item of nominal.populations.find(p=>p.kind==="missingMetadata").items)assert.ok(mc.has(item),item);
  console.log("METAMODEL_PHYSICAL_ALIAS_DETAILS "+JSON.stringify(phys.filter(c=>["smallint","date","numeric"].includes(c.data_type)&&dm.has(id(c.entity,c.name))&&c.data_type!==dm.get(id(c.entity,c.name)).data_type).map(c=>({entity:c.entity,column:c.name,physical:c.data_type,documented:dm.get(id(c.entity,c.name)).data_type}))));
  assert.deepEqual(issues.missingSpecifications,[],"all known physical columns have a specification record");
  const newSpecs=await q(db,`select s.id,s.entity,s.characteristic,s.definition,s.syntax,s.unit,s.required,s.owner_role,s.source,s.status,s.approved_by,s.approved_at,
   c.definition as dictionary_definition,c.syntax as dictionary_syntax,c.unit as dictionary_unit,c.required as dictionary_required,m.specification_id
   from data_specification s join schema_column c on c.entity=s.entity and c.name=s.characteristic
   join metadata_element m on m.entity=s.entity and m.name=s.characteristic
   where s.source like 'candidate-dictionary:%' or s.source like 'candidate-dictionary-unresolved:%' order by s.entity,s.characteristic`);
  const expected=nominal.populations.find(p=>p.kind==="missingSpecifications").items;
  assert.equal(newSpecs.length,952);
  assert.deepEqual(newSpecs.map(s=>id(s.entity,s.characteristic)).sort(),expected);
  const unresolved=[];
  for(const s of newSpecs){
   const identity=id(s.entity,s.characteristic);
   assert.match(s.id,/^[a-z0-9-]{1,80}$/);
   assert.deepEqual([s.definition,s.syntax,s.unit,s.required],[s.dictionary_definition,s.dictionary_syntax,s.dictionary_unit,s.dictionary_required],identity);
   assert.deepEqual([s.status,s.approved_by,s.approved_at,s.owner_role],["rascunho",null,null,"administrador"],identity);
   assert.equal(s.specification_id,s.id,identity);
   const incomplete=!s.definition.trim()||s.definition==="Coluna física sem definição humana."||!s.syntax.trim();
   assert.equal(s.source,(incomplete?"candidate-dictionary-unresolved:":"candidate-dictionary:")+identity);
   if(incomplete)unresolved.push(identity);
  }
  console.log("SPECIFICATION_CENSUS "+JSON.stringify({physical:pc.size,existing:sc.size-newSpecs.length,newDrafts:newSpecs.length,dictionaryDerived:newSpecs.length-unresolved.length,explicitlyUnresolved:unresolved.length,semanticApproval:"NOT_VERIFIED",unresolved}));
  assert.equal(rows.length,sn.size,"no duplicate static identities");
  assert.deepEqual(issues.missingStatic,[]);
  assert.deepEqual(issues.orphanStatic,[]);
  assert.equal(sn.size,187);
  for(const r of rows)assert.equal(r.key,pk.get(r.entity).join(" + "),r.entity);
  assert.equal(candidateColumns.length,143);
  assert.equal(colGrants.length,49);
  for(const e of scope){
   assert.ok(pn.has(e)&&dn.has(e)&&sn.has(e),e);
   assert.equal(ent.find(x=>x.name===e).primary_key,pk.get(e).join(" + "),e);
   assert.equal(rows.find(x=>x.entity===e).key,pk.get(e).join(" + "),e);
   assert.ok(tables.find(t=>t.entity===e).rls,e);
   for(const s of ["_no_mutation","_no_truncate"])assert.ok(triggers.some(t=>t.entity===e&&t.name===e+s&&t.enabled==="O"),e+s);
  }
  for(const name of ["missingColumns","orphanColumns","missingSpecifications","orphanSpecifications","missingMetadata","orphanMetadata","types","required","keys"])assert.deepEqual(issues[name].filter(k=>scope.includes(k.split(".")[0])),[],name);
  assert.deepEqual(missingExact,[]);
  const exactTuples=await q(db,`select child.relname as entity,c.conname as name,parent.relname as parent,
    (select string_agg(quote_ident(a.attname),', ' order by k.ord) from unnest(c.conkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=c.conrelid and a.attnum=k.attnum) as child_tuple,
    (select string_agg(quote_ident(a.attname),', ' order by k.ord) from unnest(c.confkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=c.confrelid and a.attnum=k.attnum) as parent_tuple
    from pg_constraint c join pg_class child on child.oid=c.conrelid join pg_class parent on parent.oid=c.confrelid join pg_namespace n on n.oid=child.relnamespace where n.nspname='public' and c.contype='f'`);
  for(const f of exactTuples.filter(t=>scope.includes(t.entity))){
   const expected="FK física "+f.name+": "+f.entity+" ("+f.child_tuple+") -> "+f.parent+" ("+f.parent_tuple+"). Cardinalidade máxima; nulabilidade no catálogo.";
   const matchesExact=rel.filter(r=>r.name==="fk-"+f.entity+"-"+f.name&&r.from_entity===f.parent&&r.to_entity===f.entity&&r.definition===expected);
   assert.equal(matchesExact.length,1,"exact ordered FK tuples: "+f.entity+"."+f.name);
  }
  assert.ok(candidateFK.length>0);
 }finally{await db.close();}
});
