/** Candidate proof of byte/signature consistency only; independently resolved
 * expected inputs and keys are mandatory. Does not authenticate live services,
 * verify an actual execution, or admit. Canonical flat JSON only.
 */
import {createHash,createPublicKey,verify} from "node:crypto";
type Key={pem:string;fingerprint:string};
type Expected={runEnvelope:Uint8Array;reviewEnvelope:Uint8Array;executorRef:string;auditorId:string;executorBuildSha256:string;executorKey:Key;auditorKey:Key};
const sha=(b:Uint8Array)=>createHash("sha256").update(b).digest("hex");
const hash=(s:string)=>/^[a-f0-9]{64}$/.test(s);
function flat(b:Uint8Array){
 const raw=new TextDecoder("utf-8",{fatal:true}).decode(b),p=JSON.parse(raw) as Record<string,unknown>;
 if(!p||typeof p!=="object"||Array.isArray(p)||Object.values(p).some(v=>typeof v!=="string"&&typeof v!=="number")||
  JSON.stringify(Object.fromEntries(Object.keys(p).sort().map(k=>[k,p[k]])))!==raw)throw Error("NONCANONICAL_FLAT_JSON");
 return p;
}
function key(k:Key){
 const p=createPublicKey(k.pem);
 if(p.asymmetricKeyType!=="ed25519"||!hash(k.fingerprint)||sha(p.export({type:"spki",format:"der"}))!==k.fingerprint)throw Error("KEY_PIN");
 return p;
}
export function inspectValidatorAttestation(run:Uint8Array,review:Uint8Array,executorSignature:Uint8Array,auditorSignature:Uint8Array,expected:Expected){
 const out=(ok:boolean)=>({signatureIntegrity:ok?"PASS" as const:"HOLD" as const,authority:"NOT_VERIFIED" as const,status:"HOLD" as const,admission:false as const,execution:false as const,publication:false as const});
 try{
  for(const b of [run,review,executorSignature,auditorSignature,expected.runEnvelope,expected.reviewEnvelope])if(!(b instanceof Uint8Array)||b.length<1||b.length>1048576)return out(false);
  if(review.length>16384||executorSignature.length!==64||auditorSignature.length!==64||!Buffer.from(run).equals(Buffer.from(expected.runEnvelope))||
   !Buffer.from(review).equals(Buffer.from(expected.reviewEnvelope))||!hash(expected.executorBuildSha256)||
   !expected.executorRef||!expected.auditorId||expected.executorRef.trim().toLowerCase()===expected.auditorId.trim().toLowerCase()||
   [expected.executorRef,expected.auditorId].some(x=>["kernel","dev-user"].includes(x.trim().toLowerCase()))||
   expected.executorKey.fingerprint===expected.auditorKey.fingerprint)return out(false);
  const r=flat(run),a=flat(review);
  if(r.schemaVersion!==1||r.executorRef!==expected.executorRef||typeof r.runId!=="string"||!r.runId||
   a.schemaVersion!==1||a.purpose!=="validator-attestation-candidate"||a.authority!=="NOT_VERIFIED"||a.runId!==r.runId||
   a.evidenceSha256!==sha(run)||a.executorRef!==expected.executorRef||a.executorBuildSha256!==expected.executorBuildSha256||
   a.executorKeySha256!==expected.executorKey.fingerprint||a.executorSignatureSha256!==sha(executorSignature)||
   a.auditorId!==expected.auditorId||a.auditorKeySha256!==expected.auditorKey.fingerprint||
   !["CONSISTENT","HOLD","REJECT"].includes(String(a.outcome))||(a.outcome==="CONSISTENT"&&r.outcome!=="PASS"))return out(false);
  const executorBytes=Buffer.concat([Buffer.from("CE-VALIDATOR-RUN-PROOF-v1\n"+expected.executorBuildSha256+"\n"),Buffer.from(run)]);
  const reviewBytes=Buffer.concat([Buffer.from("CE-VALIDATOR-ATTESTATION-v1\n"),Buffer.from(review)]);
  return out(verify(null,executorBytes,key(expected.executorKey),executorSignature)&&verify(null,reviewBytes,key(expected.auditorKey),auditorSignature));
 }catch{return out(false);}
}
