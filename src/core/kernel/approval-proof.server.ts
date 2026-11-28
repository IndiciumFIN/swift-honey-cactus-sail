/** Detached signature integrity only, not user authentication or admission.
 * The caller must independently obtain expected exact bytes, actor and key
 * from a trusted, purpose-specific registry. No such production registry is
 * provisioned here. Never use a key supplied by the candidate as trust.
 */
import {createHash,createPublicKey,verify} from "node:crypto";
type Purpose="wo-approval-candidate"|"wo-approval-review-candidate";
type Expected={purpose:Purpose;actorId:string;envelope:Uint8Array;publicPem:string;fingerprint:string};
export function inspectApprovalProof(envelope:Uint8Array,signature:Uint8Array,expected:Expected){
 const result=(valid:boolean)=>({signatureIntegrity:valid?"PASS" as const:"HOLD" as const,authority:"NOT_VERIFIED" as const,status:"HOLD" as const,admission:false as const,execution:false as const,publication:false as const});
 try{
  if(!(envelope instanceof Uint8Array)||!(signature instanceof Uint8Array)||!(expected.envelope instanceof Uint8Array)||envelope.length<1||envelope.length>16384||signature.length!==64||
   !/^[a-f0-9]{64}$/.test(expected.fingerprint)||!["wo-approval-candidate","wo-approval-review-candidate"].includes(expected.purpose)||
   !expected.actorId||["kernel","dev-user"].includes(expected.actorId.toLowerCase())||!Buffer.from(envelope).equals(Buffer.from(expected.envelope)))return result(false);
  const raw=new TextDecoder("utf-8",{fatal:true}).decode(envelope),p=JSON.parse(raw);
  // Exact server bytes required; also reject ambiguous duplicate/noncanonical JSON.
  const keys=Object.keys(p).sort();
  if(p.schemaVersion!==1||p.purpose!==expected.purpose||p.authority!=="NOT_VERIFIED"||
   p.keyFingerprint!==expected.fingerprint||p[expected.purpose==="wo-approval-candidate"?"checkerId":"auditorId"]!==expected.actorId||
   raw!==JSON.stringify(Object.fromEntries(keys.map(k=>[k,p[k]]))))return result(false);
  const key=createPublicKey(expected.publicPem);
  if(key.asymmetricKeyType!=="ed25519"||createHash("sha256").update(key.export({type:"spki",format:"der"})).digest("hex")!==expected.fingerprint)return result(false);
  const bytes=Buffer.concat([Buffer.from("CE-WO-APPROVAL-PROOF-v1\n"+expected.purpose+"\n"),Buffer.from(envelope)]);
  return result(verify(null,bytes,key,signature));
 }catch{return result(false);}
}
