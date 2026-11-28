/** CI/candidate byte-integrity diagnostic only. No OPA signature verification,
 * remote artifact resolution, trust, or policy evaluation. All expected pins
 * must come from an independent trusted source; this primitive never grants.
 */
import {createHash} from "node:crypto";
type Pins={compositionSha256:string;contextBundleSha256:string;archiveSha256:string;signingKeySha256:string;policySha256:string};
type Inputs={composition:Uint8Array;archive:Uint8Array;policy:Uint8Array;signingPublicKeyDer:Uint8Array;claimsJson:Uint8Array};
const sha=(b:Uint8Array)=>createHash("sha256").update(b).digest("hex");
export function inspectOpaArtifactBytes(input:Inputs,pins:Pins){
 const result=(pass:boolean)=>({integrity:pass?"PASS" as const:"HOLD" as const,signature:"NOT_VERIFIED" as const,authority:"NOT_VERIFIED" as const,status:"HOLD" as const,admission:false as const,execution:false as const,publication:false as const});
 try{
  const fields=[pins.compositionSha256,pins.contextBundleSha256,pins.archiveSha256,pins.signingKeySha256,pins.policySha256];
  if(fields.some(x=>typeof x!=="string"||!/^[a-f0-9]{64}$/.test(x))||new Set(fields.slice(0,3)).size!==3)return result(false);
  for(const b of [input.composition,input.archive,input.policy,input.signingPublicKeyDer,input.claimsJson])if(!(b instanceof Uint8Array)||b.length<1||b.length>16777216)return result(false);
  if(sha(input.composition)!==pins.compositionSha256||sha(input.archive)!==pins.archiveSha256||sha(input.policy)!==pins.policySha256||sha(input.signingPublicKeyDer)!==pins.signingKeySha256)return result(false);
  // Existing CI fixture digest protocol, not a generic OPA archive format.
  const raw=new TextDecoder("utf-8",{fatal:true}).decode(input.claimsJson),claims=JSON.parse(raw);
  if(!claims||typeof claims!=="object"||Array.isArray(claims)||JSON.stringify(claims)!==raw)return result(false);
  const context=sha(Buffer.from("CE-OPA-BUNDLE-CANDIDATE-V1\n"+JSON.stringify([pins.policySha256,claims]),"utf8"));
  return result(context===pins.contextBundleSha256);
 }catch{return result(false);}
}
