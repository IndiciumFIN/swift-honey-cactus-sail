import { useState } from "react";
import { KernelCandidateHistory } from "./kernel-candidate-history";
import { Status } from "@/components/admin/admin-layout";
import { readKernelCandidateDiagnostic } from "@/lib/source.functions";
import queue from "../../../registers/pmo/queue.v1.json";
import finds from "../../../registers/governance/find-register.v1.json";
import plan from "../../../docs/PLAN-TASKS-PMOKERNEL-v0.1.0.json";
import reconciliation from "../../../registers/governance/pmokernel-source-reconciliation.v1.json";
import evidence from "../../../registers/governance/find-task-wo-reconciliation.v1.json";

type Diagnostic = Awaited<ReturnType<typeof readKernelCandidateDiagnostic>>;
const tasksById = new Map(plan.tasks.map(t => [t.id, t] as const));
const workIds = new Set(queue.items.map(w => w.id));

/** M03 / PMO: separate versioned planning snapshot from live Kernel diagnostics. */
export function KernelCandidateDesk() {
  const [orderId,setOrderId]=useState("");
  const [report,setReport]=useState<Diagnostic|null>(null);
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  const [filter,setFilter]=useState("");
  const visibleFinds=finds.finds.filter(f=>[f.canonical_id,f.fact,f.work_order,...f.remediation_task_refs].join(" ").toLocaleLowerCase("pt-BR").includes(filter.trim().toLocaleLowerCase("pt-BR")));
  async function inspect(){
    if(pending)return;
    setPending(true);setReport(null);setError("");
    try{setReport(await readKernelCandidateDiagnostic({data:orderId.trim()}));}
    catch{setError("Consulta indisponível ou não autorizada. Nenhuma alteração foi realizada.");}
    finally{setPending(false);}
  }
  return <section className="admin-module" aria-labelledby="kernel-candidate-title" data-testid="kernel-candidate-desk">
    <div className="paper">
      <h2 id="kernel-candidate-title">PMO × Kernel — diagnóstico candidato</h2>
      <p><Status value="HOLD" /> Somente leitura. PMO, Commander e Kernel têm identidades distintas; não há autorização por igualdade textual.</p>
      <p className="tool-help">Snapshot versionado: PMO revisão {queue.revision} · {queue.items.length} ordens · {plan.tasks.length} tarefas · {finds.finds.length} achados. Não é o estado atual do banco.</p>
      <details><summary>Fila PMO ({queue.items.length})</summary>
        <table className="admin-table"><thead><tr><th>Ordem</th><th>Estado registrado</th></tr></thead><tbody>
        {queue.items.map(w=><tr key={w.id}><td data-label="Ordem"><strong>{w.id}</strong> — {w.title}</td><td data-label="Estado"><Status value={w.status}/></td></tr>)}
        </tbody></table>
      </details>
      <details><summary>FIND → TASK → WO ({finds.finds.length})</summary>
        <label className="field">Buscar achado ou referência<input type="search" value={filter} maxLength={150} onChange={e=>setFilter(e.target.value)}/></label>
        <p role="status">{visibleFinds.length} achado(s)</p>
        {visibleFinds.map(f=><details key={f.canonical_id}>
          <summary>{f.canonical_id} · {f.severity} · {f.status}</summary>
          <p>{f.fact}</p>
          <p>Tarefas: {f.remediation_task_refs.length?f.remediation_task_refs.map(id=>{const task=tasksById.get(id);return task? id+" → "+task.wo+(workIds.has(task.wo)?" (WO localizada; autoridade não verificada)":" (WO não localizada)"):id+" (tarefa não localizada)";}).join("; "):"Sem vínculo declarado"}</p>
          <p>Estado de admissão declarado no FIND: {f.work_order??"não informado"}</p>
          <ul>{f.evidence_refs.map(ref=><li key={ref}><code className="break-all">{ref}</code> — {evidence.evidence.find(e=>e.reference===ref)?.state??"SEM CLASSIFICAÇÃO NO SNAPSHOT"}</li>)}</ul>
        </details>)}
      </details>
      <details><summary>Amarrações de autoridade ({reconciliation.bindings.length})</summary>
        <p className="tool-help">Referência do snapshot: <code className="break-all">{reconciliation.baselineCommit}</code></p>
        {reconciliation.bindings.map(b=><p key={b.object}><strong>{b.object}</strong> — {b.state}<br/>{b.reason}</p>)}
      </details>
    </div>
    <form className="cmd-band" onSubmit={e=>{e.preventDefault();void inspect();}}>
      <h3>Consultar ordem persistente do Kernel</h3>
      <p className="tool-help">Informe o ID do Kernel, não o ID presumido da fila. Exige sessão administrativa autenticada; o usuário compartilhado de desenvolvimento é recusado.</p>
      <label className="field">ID da ordem Kernel<input required maxLength={200} value={orderId} disabled={pending} onChange={e=>{setOrderId(e.target.value);setReport(null);setError("");}} /></label>
      <button className="btn-line btn-sm" type="submit" disabled={pending||!orderId.trim()}>{pending?"Consultando…":"Consultar contexto"}</button>
      <div role="status" aria-live="polite">{pending?"Consultando registros sem gravar dados.":report?"Resultado candidato: "+report.status:""}</div>
      {error&&<p role="alert" className="err">{error}</p>}
    </form>
    {report&&<div className="paper" data-testid="kernel-diagnostic-result">
      <h3>Integridade: {report.integrity} · Autoridade: HOLD</h3>
      <p>Admissão, execução e publicação bloqueadas.</p>
      {report.order&&<p>Ordem: {report.order.id} · {report.order.status}</p>}
      {report.manifest&&<p className="break-all">Manifesto: {report.manifest.id??"ausente"} · versão {report.manifest.version??"—"} · SHA-256 {report.manifest.sha256??"—"}</p>}
      {report.composition&&<p className="break-all">Composição: {report.composition.packageId??"ausente"} · versão {report.composition.version??"—"} · SHA-256 {report.composition.sha256??"—"}. Não é o digest OPA.</p>}
      {report.policyCoverage&&<details><summary>Políticas: {report.policyCoverage.members}/{report.policyCoverage.required}</summary>
        <p>Ausentes: {report.policyCoverage.missingPolicies.map(p=>p.packageId+"/"+p.ruleId).join(", ")||"nenhuma"} · Excedentes: {report.policyCoverage.extraPolicies.map(p=>p.packageId+"/"+p.ruleId).join(", ")||"nenhuma"}</p>
        <ul>{report.policyCoverage.membersDetail.map(p=><li className="break-all" key={p.packageId+"/"+p.ruleId}>{p.ruleId} · v{p.version} · {p.sha256}</li>)}</ul></details>}
      <details><summary>Validadores e evidências ({report.validators.length})</summary>
        {report.validators.map(v=><div key={v.id}><p>{v.id} · versão {v.latestVersion??"—"} · {v.state}</p>
        <ul>{v.runs.map(r=><li className="break-all" key={r.id}>{r.id} · {r.outcome} declarado · {r.environment} · v{r.validatorVersion} · {r.evidenceSha256}{r.attestationId&&<> · atestação {r.attestationId} · {r.attestationOutcome} declarada · {r.attestationSha256}</>}</li>)}</ul></div>)}
      </details>
      {report.order&&<KernelCandidateHistory key={report.order.id} orderId={report.order.id}/>}
      <h4>Bloqueios de integridade</h4><ul>{report.blockers.map(b=><li className="break-all" key={b}>{b}</li>)}</ul>
      {!report.blockers.length&&<p>Nenhuma divergência estrutural encontrada neste snapshot.</p>}
      <h4>Lacunas de autoridade</h4><ul>{report.authorityGaps.map(g=><li className="break-all" key={g}>{g}</li>)}</ul>
    </div>}
  </section>;
}
