import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
const root=resolve(import.meta.dirname,'..');
const reg=JSON.parse(readFileSync(resolve(root,'registers/canonical/surface-contracts.v2.json'),'utf8'));
const routeReg=JSON.parse(readFileSync(resolve(root,'registers/canonical/route-contracts.v1.json'),'utf8'));
const directory=resolve(root,'src/routes');
function filesAt(dir, prefix='') {
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?filesAt(resolve(dir,e.name),prefix+e.name+'/'):/\.(tsx|ts)$/.test(e.name)?[prefix+e.name]:[]);
}
const actual=filesAt(directory).sort(); const expected=Object.keys(reg.entries).sort();
const findings=[]; const records=[];
const importedModules = body => [...body.matchAll(/from\s+['"]([^'"]+)['"]|^\s*import\s+['"]([^'"]+)['"]/gm)].map(m=>m[1]??m[2]);
for(const file of Object.keys(routeReg.routes)) if(!reg.entries[file]) findings.push({id:'ROUTE_CONTRACT_WITHOUT_SURFACE',route:file});
for(const x of actual) if(!reg.entries[x]) findings.push({id:'UNKNOWN_ROUTE',route:x});
for(const x of expected) if(!actual.includes(x)) findings.push({id:'MISSING_ROUTE',route:x});
for(const file of expected.filter(x=>actual.includes(x))){
 const spec=reg.entries[file], body=readFileSync(resolve(directory,file),'utf8');
 const imports=importedModules(body);
 const missing=spec.requiredImports.filter(x=>!imports.includes(x));
 if(spec.redirectTarget){
   const {to,hash}=spec.redirectTarget;
   const actualTargets=[...body.matchAll(/redirect\(\{\s*to:\s*["']([^"']+)["'],\s*hash:\s*["']([^"']+)["']\s*\}\)/g)].map(m=>({to:m[1],hash:m[2]}));
   if(actualTargets.length!==1||actualTargets[0].to!==to||actualTargets[0].hash!==hash||JSON.stringify(spec.redirectTarget)!==JSON.stringify(routeReg.routes[file]?.redirectTarget)||!Object.values(routeReg.routes).some(r=>r.path===to)) findings.push({id:'REDIRECT_TARGET_MISMATCH',route:file});
 }
 if(spec.redirectTargets){
   const targets=[...new Set([...body.matchAll(/redirect\(\{\s*to:\s*["']([^"']+)["']/g)].map(m=>m[1]))].sort();
   const declared=[...spec.redirectTargets].sort();
   if(JSON.stringify(targets)!==JSON.stringify(declared)||JSON.stringify(declared)!==JSON.stringify([...(routeReg.routes[file]?.redirectTargets??[])].sort())||declared.some(to=>!Object.values(routeReg.routes).some(r=>r.path===to||r.path===to+'/'))) findings.push({id:'REDIRECT_TARGET_MISMATCH',route:file});
 }
 for(const [dependency,required] of Object.entries(spec.dependencyImports??{})){
   if(!/^src\/[A-Za-z0-9_./-]+\.(ts|tsx)$/.test(dependency)||dependency.split('/').includes('..')) {findings.push({id:'INVALID_DEPENDENCY_PATH',route:file});continue;}
   let deps;
   try {deps=importedModules(readFileSync(resolve(root,dependency),'utf8'));} catch {findings.push({id:'MISSING_DEPENDENCY',route:file,dependency});continue;}
   for(const imp of required) if(!deps.includes(imp)) findings.push({id:'MISSING_DEPENDENCY_IMPORT',route:file,dependency,import:imp});
 }
 for(const x of missing) findings.push({id:'MISSING_REQUIRED_IMPORT',route:file,import:x});
 if(spec.kind==='endpoint'&&spec.templateKind!==null)findings.push({id:'ENDPOINT_VISUAL_TEMPLATE',route:file});
 if(spec.role!==routeReg.routes[file]?.role || spec.templateKind!==routeReg.routes[file]?.templateKind)findings.push({id:'CONTRACT_DISAGREEMENT',route:file});
 if(spec.kind==='layout'&&!/<Outlet\b|component\s*:\s*Outlet\b/.test(body))findings.push({id:'LAYOUT_WITHOUT_OUTLET',route:file});
 if(spec.kind==='redirect'&&!/redirect\(|<Navigate/.test(body))findings.push({id:'REDIRECT_NOT_FOUND',route:file});
 if(spec.role==='administrator-local'&&/@\/lib\/(db|admin-data)/.test(body))findings.push({id:'ADMIN_REMOTE_ACCESS',route:file});
 records.push({file,kind:spec.kind,role:spec.role,templateKind:spec.templateKind,sourceSha256:createHash('sha256').update(body).digest('hex'),requiredImports:spec.requiredImports,missingImports:missing,status:missing.length?'FAIL':'STATIC_PASS'});
}
const report={schemaVersion:'2.0.0',scope:reg.scope,generatedAt:new Date().toISOString(),status:findings.length?'FAIL':'STATIC_PASS_NOT_VISUAL',summary:{total:actual.length,withExplicitContracts:records.length,findings:findings.length,visualHomologations:0},records,findings};
writeFileSync(resolve(root,'registers/canonical/surface-binding-register.v2.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.summary));
if(findings.length){console.error(JSON.stringify(findings,null,2));process.exitCode=1;}
