/** Read-only projection of a candidate manifest version. Not an authority resolver.
 * Exact bytes use SHA-256 (not JSON normalization). Caller provenance is NOT verified.
 */
import {createHash} from "node:crypto";
import {normalizeManifestVersion} from "./version-decimal.ts";
import type {ScopedPolicyContext} from "./crypto.server.ts";

export type CandidateManifestVersionRow = {
  orderId:string;
  manifestId:string;
  version:number|string;
  payload:Uint8Array;
  sha256Hex:string;
};
export function inspectManifestVersion(row:CandidateManifestVersionRow, expectedOrderId:string):
  Pick<ScopedPolicyContext,"manifestId"|"manifestVersion"|"manifestSha256"> & {
    status:"HOLD"; authority:"NOT_VERIFIED"; admission:false; execution:false; publication:false;
  } {
  const manifestVersion=normalizeManifestVersion(row?.version);
  if(!row||typeof expectedOrderId!=="string"||!expectedOrderId||Array.from(expectedOrderId).length>200||
     expectedOrderId!==expectedOrderId.trim()||/[\u0000-\u001f\u007f-\u009f]/.test(expectedOrderId)||
     row.orderId!==expectedOrderId||row.manifestId!=="urn:ce:kernel:manifest:"+expectedOrderId||
     manifestVersion===null||
     !(row.payload instanceof Uint8Array)||row.payload.byteLength<1||row.payload.byteLength>1048576||
     typeof row.sha256Hex!=="string"||!/^[a-f0-9]{64}$/.test(row.sha256Hex))
    throw Error("INVALID_MANIFEST_VERSION");
  const digest=createHash("sha256").update(row.payload).digest("hex");
  if(digest!==row.sha256Hex)throw Error("MANIFEST_PAYLOAD_DIGEST_MISMATCH");
  return {manifestId:row.manifestId,manifestVersion,manifestSha256:digest,
    status:"HOLD",authority:"NOT_VERIFIED",admission:false,execution:false,publication:false};
}
