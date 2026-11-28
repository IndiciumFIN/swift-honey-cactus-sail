/** Reproducible, read-only projection of the canonical dictionary.
 * Only isolated root migrations; no remote connection, no business data.
 * The physical primary key is independently reconciled in catalog order.
 */
import assert from "node:assert/strict";
export async function deriveMetamodelProjection(db, existingNames) {
 const physical=(await db.query(`select c.relname as entity,
   coalesce((select jsonb_agg(a.attname order by k.ord)
    from pg_constraint p cross join lateral unnest(p.conkey) with ordinality k(attnum,ord)
    join pg_attribute a on a.attrelid=p.conrelid and a.attnum=k.attnum
    where p.conrelid=c.oid and p.contype='p'),'[]'::jsonb) as keys
   from pg_class c join pg_namespace n on n.oid=c.relnamespace
   where n.nspname='public' and c.relkind in ('r','p') order by c.relname collate "C"`)).rows;
 const dictionary=(await db.query(`select name as entity,layer_id,primary_key,purpose,links
   from schema_entity order by name collate "C"`)).rows;
 const layers=(await db.query("select id from schema_layer")).rows.map(r=>r.id);
 const byName=new Map(dictionary.map(r=>[r.entity,r]));
 assert.equal(byName.size,dictionary.length);
 assert.deepEqual(dictionary.map(r=>r.entity),physical.map(r=>r.entity),"dictionary and physical population");
 const seen=new Set(existingNames);
 assert.equal(seen.size,existingNames.length,"duplicate static identity");
 for(const name of seen)assert.ok(byName.has(name),"orphan static "+name);
 const rows=physical.map(p=>{
   const d=byName.get(p.entity);
   assert.ok(layers.includes(d.layer_id),"unknown layer: "+p.entity);
   assert.ok(Array.isArray(p.keys)&&p.keys.length>0,"no physical PK: "+p.entity);
   const key=p.keys.join(" + ");
   assert.equal(d.primary_key,key,"dictionary key mismatch: "+p.entity);
   assert.equal(typeof d.purpose,"string");
   assert.equal(typeof d.links,"string");
   return {entity:p.entity,key,layerId:d.layer_id,stores:d.purpose,links:d.links};
 });
 const additions=rows.filter(r=>!seen.has(r.entity));
 return {rows,additions};
}
