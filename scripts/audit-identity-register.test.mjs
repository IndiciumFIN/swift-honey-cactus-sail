import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const load=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const reg=load('registers/governance/audit-identity-register.candidate.v1.json'), idx=load('registers/governance/pmokernel-audit-review-index.candidate.38.7.v1.json');
test('64 point identities, preserved source and unique mapping',()=>{
 const rows=reg.pointMappings, byLegacy=new Map(rows.map(r=>[r.legacyId,r]));
 assert.equal(rows.length,idx.entries.length);
 assert.equal(byLegacy.size,rows.length);
 assert.equal(new Set(rows.map(r=>r.pointId)).size,rows.length);
 for(const e of idx.entries){const r=byLegacy.get(e.id);assert.ok(r);assert.match(r.pointId,/^GOV-PT-[0-9]{6}$/);assert.equal(e.pointId,r.pointId);assert.equal(r.originalRecordType,e.recordType);assert.equal(r.sourcePath,e.authorityRef||reg.sourceIndexPath);assert.match(r.sourceCommit,/^[a-f0-9]{40}$/);}
 assert.ok(reg.nextSequence['GOV-PT']>Math.max(...rows.map(r=>Number(r.pointId.slice(-6)))));
});
test('source observation links preserve one-to-many mapping',()=>{
 const byLegacy=new Map(reg.pointMappings.map(r=>[r.legacyId,r.pointId]));
 assert.equal(reg.observationLinks.length,Object.keys(idx.deduplication.aliases).length);
 for(const r of reg.observationLinks){assert.deepEqual(r.legacyTargets,idx.deduplication.aliases[r.legacyObservationId]);assert.deepEqual(r.pointIds,r.legacyTargets.map(id=>byLegacy.get(id)));assert.ok(r.pointIds.every(Boolean));}
});
test('review is not formal audit or admission',()=>{
 assert.equal(reg.status,'CANDIDATE_HOLD');
 assert.equal(reg.objects.find(r=>r.kind==='CONSOLIDATED_REVIEW').id,idx.identityCrosswalk.reviewId);
 assert.equal(reg.objects.find(r=>r.kind==='FORMAL_AUDIT_PLAN_CANDIDATE_NOT_EXECUTED').id,idx.identityCrosswalk.planId);
 assert.equal(reg.pointMappings.filter(r=>r.originQualification==='OPERATIONAL_REVIEW_OBSERVATION').length,20);
 assert.ok(reg.pointMappings.every(r=>r.formalAuditFinding===false));
 for(const key of ['admission','execution','publication'])assert.equal(idx.closurePolicy[key],false);
});
