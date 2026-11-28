/** Candidate key provisioning. Not a public API or an authentication service.
 * Call only from a trusted administrative service after independent approval.
 * Private keys must stay outside this database and repository.
 */
import {createHash,createPublicKey} from "node:crypto";
import type {Sql} from "@/lib/db";
import type {ScopedPolicyContext} from "./crypto.server.ts";

type Query=Pick<Sql,"query">;
type Scope=Pick<ScopedPolicyContext,"keyId"|"actorId"|"policyBundleId"|"policyBundleSha256"|"environment">;
export type TrustedKeyInput=Scope & {publicPem:string;validFrom:string;validUntil:string;provisionedBy:string};

function identity(value:string):boolean {
  return typeof value==="string" && value.length>0 && value.length<=256 && value.trim()===value && !/[\u0000-\u001f\u007f]/.test(value);
}
function instant(value:string):boolean {
  try{return new Date(value).toISOString()===value;}catch{return false;}
}
export function canonicalPublicKey(publicPem:string):{pem:string;fingerprint:string} {
  if(typeof publicPem!=="string" || !/^-----BEGIN PUBLIC KEY-----\r?\n[A-Za-z0-9+/=\r\n]+-----END PUBLIC KEY-----\s*$/.test(publicPem) || publicPem.length>512)
    throw Error("KEY_PUBLIC_SPKI_REQUIRED");
  const key=createPublicKey(publicPem);
  if(key.asymmetricKeyType!=="ed25519")throw Error("KEY_ED25519_REQUIRED");
  return {pem:key.export({type:"spki",format:"pem"}).toString(),
    fingerprint:createHash("sha256").update(key.export({type:"spki",format:"der"})).digest("hex")};
}
export async function registerTrustedKey(sql:Query,input:TrustedKeyInput):Promise<string>{
  const x=structuredClone(input);
  if(![x.keyId,x.actorId,x.policyBundleId,x.provisionedBy].every(identity)||
     !/^[a-f0-9]{64}$/.test(x.policyBundleSha256)||
     !["planning","pilot","dev","test"].includes(x.environment)||
     !instant(x.validFrom)||!instant(x.validUntil)||Date.parse(x.validUntil)<=Date.parse(x.validFrom))
    throw Error("KEY_SCOPE_INVALID");
  const key=canonicalPublicKey(x.publicPem);
  const rows=await sql.query<{key_id:string}>(`
    insert into kernel_trusted_key(key_id,public_pem,fingerprint_sha256,actor_id,bundle_id,bundle_sha256,environment,valid_from,valid_until,provisioned_by)
    select $1,$2,$3,$4,$5,$6,$7,$8::timestamptz,$9::timestamptz,$10
    where $9::timestamptz>statement_timestamp()
    on conflict do nothing returning key_id`,
    [x.keyId,key.pem,key.fingerprint,x.actorId,x.policyBundleId,x.policyBundleSha256,x.environment,x.validFrom,x.validUntil,x.provisionedBy]);
  if(rows.length!==1)throw Error("KEY_NOT_REGISTERED");
  return key.fingerprint;
}
export async function resolveTrustedKey(sql:Query,scope:Scope):Promise<{pem:string;fingerprint:string}|null>{
  const rows=await sql.query<{public_pem:string;fingerprint_sha256:string}>(`
    select public_pem,fingerprint_sha256 from kernel_trusted_key
    where key_id=$1 and actor_id=$2 and bundle_id=$3 and bundle_sha256=$4 and environment=$5
      and revoked_at is null and valid_from<=statement_timestamp() and valid_until>statement_timestamp()`,
    [scope.keyId,scope.actorId,scope.policyBundleId,scope.policyBundleSha256,scope.environment]);
  if(rows.length!==1)return null;
  const key=canonicalPublicKey(rows[0].public_pem);
  return key.fingerprint===rows[0].fingerprint_sha256?key:null;
}
export async function revokeTrustedKey(sql:Query,keyId:string,actorId:string,reason:string):Promise<boolean>{
  if(!identity(keyId)||!identity(actorId)||!identity(reason))return false;
  const rows=await sql.query<{key_id:string}>(`
    update kernel_trusted_key set revoked_at=statement_timestamp(),revoked_by=$2,revocation_reason=$3
    where key_id=$1 and revoked_at is null returning key_id`,[keyId,actorId,reason]);
  return rows.length===1;
}
