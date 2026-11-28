import {useState} from "react";
import {readKernelCandidateHistory} from "@/lib/source.functions";
type Page=NonNullable<Awaited<ReturnType<typeof readKernelCandidateHistory>>>;
export function KernelCandidateHistory({orderId}:{orderId:string}){
 const [page,setPage]=useState<Page|null>(null);
 const [previous,setPrevious]=useState<(string|null)[]>([]);
 const [pending,setPending]=useState(false);
 const [error,setError]=useState("");
 async function load(cursor:string|null,stack:(string|null)[]){
  if(pending)return;
  setPending(true);setPage(null);setError("");
  try{
   const next=await readKernelCandidateHistory({data:{orderId,beforeVersion:cursor}});
   if(!next||next.order.id!==orderId){setError("Histórico indisponível ou acesso não autorizado.");return;}
   setPage(next);setPrevious(stack);
  }catch{setError("Histórico indisponível. Nenhum dado foi alterado.");}
  finally{setPending(false);}
 }
 function exportPage(){
  if(!page)return;
  const blob=new Blob([JSON.stringify({exportSchemaVersion:1,exportedAt:new Date().toISOString(),coverage:"CURRENT_PAGE_ONLY",history:page},null,2)+"\n"],{type:"application/json;charset=utf-8"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="kernel-candidate-history.json";document.body.append(a);
  try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 }
 return <section aria-label="Histórico candidato do Kernel" data-testid="kernel-candidate-history">
  <h4>Histórico versionado</h4>
  <p className="tool-help">Versões de manifesto, composição, execuções e atestações declaradas. Cada página é uma consulta independente; não é trilha temporal completa, evidência assinada ou autorização.</p>
  <button type="button" className="btn-line btn-sm" disabled={pending} onClick={()=>void load(null,[])}>{pending?"Consultando…":"Consultar / atualizar histórico"}</button>
  {error&&<p role="alert" className="err">{error}</p>}
  <div role="status" aria-live="polite">{pending?"Carregando histórico candidato.":page?page.entries.length+" versão(ões) nesta página.":""}</div>
  {page&&<>
   <p>Ordem {page.order.id} · {page.order.status} · HOLD · {page.pageSize} versões por página.</p>
   <button type="button" className="btn-line btn-sm" disabled={pending||!previous.length} onClick={()=>void load(previous[previous.length-1],previous.slice(0,-1))}>Anterior</button>{" "}
   <button type="button" className="btn-line btn-sm" disabled={pending||page.nextBeforeVersion===null} onClick={()=>void load(page.nextBeforeVersion,[...previous,page.beforeVersion])}>Próxima</button>{" "}
   <button type="button" className="btn-line btn-sm" onClick={exportPage}>Exportar página JSON</button>
   {!page.entries.length&&<p>Não há versões nesta página.</p>}
   {page.entries.map(e=><details key={e.version}>
    <summary>Manifesto v{e.version} · {e.packageId?"composição vinculada":"sem composição"} · {e.runs.length} execução(ões)</summary>
    <p className="break-all">{e.manifestId} · SHA-256 {e.manifestSha256}</p>
    <p className="break-all">Composição: {e.packageId??"—"} · v{e.bundleVersion??"—"} · {e.compositionSha256??"—"}</p>
    <ul>{e.runs.map(r=><li key={r.runId} className="break-all">{r.runId} · {r.validatorId} v{r.validatorVersion} · {r.outcome} declarado · {r.environment} · {r.evidenceSha256} · {r.attestationId?"Atestação "+r.attestationId+" / "+r.attestationOutcome+" (não verificada) / "+r.attestationSha256:"sem atestação"}</li>)}</ul>
    {e.runsTruncated&&<p role="status">Exibidas somente as primeiras {page.runLimit} execuções por ID; há registros adicionais. Exportação também parcial.</p>}
   </details>)}
  </>}
 </section>;
}
