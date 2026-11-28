import test from "node:test";
import assert from "node:assert/strict";
import {inspectManifestVersion} from "../src/core/kernel/manifest-version.server.ts";
const row={orderId:"WO-KERNEL-TEST",manifestId:"urn:ce:kernel:manifest:WO-KERNEL-TEST",version:1,
 payload:Buffer.from("abc"),sha256Hex:"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"};
test("manifest projection binds exact bytes and remains non-authoritative",()=>{
 assert.deepEqual(inspectManifestVersion(row,row.orderId),{manifestId:row.manifestId,manifestVersion:"1",
 manifestSha256:row.sha256Hex,status:"HOLD",authority:"NOT_VERIFIED",admission:false,execution:false,publication:false});
});
test("manifest projection refuses tamper, cross-order substitution, invalid version and empty payload",()=>{
 assert.throws(()=>inspectManifestVersion({...row,payload:Buffer.from("abd")},row.orderId),/DIGEST_MISMATCH/);
 assert.throws(()=>inspectManifestVersion(row,"OTHER"),/INVALID_MANIFEST_VERSION/);
 assert.throws(()=>inspectManifestVersion({...row,manifestId:"other"},row.orderId),/INVALID_MANIFEST_VERSION/);
 for(const version of [0,1.5,2147483648])assert.throws(()=>inspectManifestVersion({...row,version},row.orderId),/INVALID_MANIFEST_VERSION/);
 assert.throws(()=>inspectManifestVersion({...row,payload:Buffer.alloc(0)},row.orderId),/INVALID_MANIFEST_VERSION/);
});

test("manifest BIGINT exact decimal transport accepts all positive int64 boundaries without rounding",()=>{
 for(const version of ["1","2147483647","2147483648","9007199254740992","9007199254740993","9223372036854775807"]){
  const projected=inspectManifestVersion({...row,version},row.orderId);
  assert.equal(projected.manifestVersion,version);
  assert.deepEqual([projected.status,projected.authority,projected.admission,projected.execution,projected.publication],["HOLD","NOT_VERIFIED",false,false,false]);
 }
 for(const version of ["0","01","+1","-1","1.0","1e3","1\n","1\r"," 1","1 ","9223372036854775808","10000000000000000000",9007199254740992,9007199254740993,Infinity,NaN,1n,null,{},undefined]){
  assert.throws(()=>inspectManifestVersion({...row,version},row.orderId),/INVALID_MANIFEST_VERSION/);
 }
});
