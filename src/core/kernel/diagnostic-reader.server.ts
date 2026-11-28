/** Fixed diagnostic operation under an explicitly restricted local DB role.
 * No arbitrary SQL from the caller, no fallback to owner and no remote activation.
 * Session identity must be authenticated upstream. SET LOCAL ROLE is scoped to
 * the transaction; it is not isolation of the privileged session credential.
 */
import type {Sql} from "@/lib/db";
import {resolveCandidateContextV2} from "./context-resolver-v2.server.ts";
export type Transaction=<T>(fn:(sql:Sql)=>Promise<T>)=>Promise<T>;
export async function withRestrictedDiagnosticRead<T>(transaction:Transaction,verifiedUserId:string,read:(sql:Sql)=>Promise<T>):Promise<T>{
 if(typeof verifiedUserId!=="string"||!verifiedUserId.trim()||verifiedUserId!==verifiedUserId.trim()||
  ["kernel","dev-user"].includes(verifiedUserId.toLowerCase()))throw Error("KERNEL_DIAGNOSTIC_AUTH_REQUIRED");
 return transaction(async sql=>{
  await sql.query("set transaction read only");
  await sql.query("set local role ce_kernel_diagnostic_reader");
  const rows=await sql.query<{role:string;readOnly:string}>("select current_user::text as role, current_setting('transaction_read_only') as \"readOnly\"");
  if(rows.length!==1||rows[0].role!=="ce_kernel_diagnostic_reader"||rows[0].readOnly!=="on")throw Error("KERNEL_DIAGNOSTIC_ROLE_NOT_VERIFIED");
  return read(sql);
 });
}

export async function readRestrictedKernelDiagnostic(transaction:Transaction,orderId:string,verifiedUserId:string){
 return withRestrictedDiagnosticRead(transaction,verifiedUserId,sql=>resolveCandidateContextV2(sql,orderId,verifiedUserId));
}
