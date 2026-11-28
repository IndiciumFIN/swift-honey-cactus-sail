/** Physical FK evidence; documentary relations are aliases, not FK authority. */
export function alignedOrdinals(f,r){
 const out=[];
 for(let i=0;i<f.columns.length;i++){
  const forward=r.from_entity===f.parent&&r.to_entity===f.entity&&r.from_column===f.parent_columns[i]&&r.to_column===f.columns[i];
  const reverse=r.from_entity===f.entity&&r.to_entity===f.parent&&r.from_column===f.columns[i]&&r.to_column===f.parent_columns[i];
  if(forward||reverse)out.push(i+1);
 }
 return out;
}
export function resolveDocumentaryRelation(fks,r){
 const candidates=fks.flatMap(f=>{
  const ordinals=alignedOrdinals(f,r);
  return ordinals.length?[{fk:f.entity+"."+f.name,ordinals,explicitName:r.name==="fk-"+f.entity+"-"+f.name||r.name==="fk-"+f.name}]:[];
 });
 const explicit=candidates.filter(c=>c.explicitName);
 return {candidates,selected:explicit.length===1?explicit[0]:candidates.length===1?candidates[0]:null};
}
export function uniquenessEvidence(f,indexes){
 const applicable=indexes.filter(i=>i.entity===f.entity&&i.valid&&i.ready&&i.unique&&i.keys.length>0&&i.keys.every(k=>k!==null&&f.columns.includes(k)));
 // A referenced tuple has all participating child FK values non-null.
 // Only the simple IS NOT NULL predicate on a participating FK column is proven here.
 const entails=p=>{if(p===null)return true;const m=p.match(/^\(?("?\w+"?) IS NOT NULL\)?$/i);return !!m&&f.columns.includes(m[1].replaceAll('"',''));};
 const proven=applicable.filter(i=>entails(i.predicate));
 return {maximum:proven.length?"1:1":applicable.length?"REVIEW_CONDITIONAL":"1:N",uniqueIndexes:applicable,provenIndexes:proven.map(i=>i.name)};
}
