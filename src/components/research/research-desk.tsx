import { useState } from "react";
import { QuoteIcon, DatabaseIcon, FlaskConicalIcon } from "lucide-react";
import { SourcesPanel } from "@/components/research/sources-panel";
import { ReferencesPanel } from "@/components/research/references-panel";
import { PicoPanel } from "@/components/research/pico-panel";
import { exportAll, importAll, type ResearchBackup } from "@/lib/research/store";

type Tab = "references" | "sources" | "pico";

const TABS: { id: Tab; label: string; icon: typeof QuoteIcon }[] = [
  { id: "references", label: "Citações ABNT", icon: QuoteIcon },
  { id: "sources", label: "Biblioteca de fontes", icon: DatabaseIcon },
  { id: "pico", label: "Caderno PICO", icon: FlaskConicalIcon },
];

export function ResearchDesk() {
  const [tab, setTab] = useState<Tab>("references");

  function handleExport() {
    const backup = exportAll();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pesquisa-enfermagem-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(String(reader.result)) as ResearchBackup;
        const counts = importAll(backup);
        alert(`Importação concluída: ${counts.sources} fontes, ${counts.references} citações, ${counts.methods} projetos.`);
      } catch (e) {
        alert(`Falha ao importar: ${e instanceof Error ? e.message : String(e)}`);
      }
    };
    reader.readAsText(file);
    ev.target.value = "";
  }

  return (
    <div>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <button type="button" onClick={handleExport} className="ce-career-btn is-ghost">Exportar</button>
        <label className="ce-career-btn is-ghost" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
          Importar
          <input type="file" accept="application/json" onChange={handleImport} hidden />
        </label>
      </div>
      <nav role="tablist" aria-label="Ferramentas de pesquisa" style={{ display: "flex", gap: "0.25rem", marginTop: "1rem", flexWrap: "wrap" }}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={active} onClick={() => setTab(t.id)} className="ce-career-btn is-ghost" aria-current={active ? "page" : undefined}>
              <Icon size={16} aria-hidden="true" /> {t.label}
            </button>
          );
        })}
      </nav>
      <section style={{ marginTop: "1rem" }}>
        {tab === "references" && <ReferencesPanel />}
        {tab === "sources" && <SourcesPanel />}
        {tab === "pico" && <PicoPanel />}
      </section>
    </div>
  );
}
