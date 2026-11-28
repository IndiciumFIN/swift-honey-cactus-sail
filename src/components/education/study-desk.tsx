import { useState } from "react";
import { BookOpenIcon, LayersIcon, FileTextIcon, DownloadIcon, UploadIcon, HistoryIcon, TrashIcon } from "lucide-react";
import { QuizzesPanel } from "@/components/education/quizzes-panel";
import { FlashcardsPanel } from "@/components/education/flashcards-panel";
import { SimuladosPanel } from "@/components/education/simulados-panel";
import { exportAll, importAll, useSessionHistory } from "@/lib/education/store";

type Tab = "quizzes" | "flashcards" | "simulados" | "historico";

const TABS: { id: Tab; label: string; icon: typeof BookOpenIcon }[] = [
  { id: "quizzes", label: "Quizzes", icon: BookOpenIcon },
  { id: "flashcards", label: "Flashcards", icon: LayersIcon },
  { id: "simulados", label: "Simulados", icon: FileTextIcon },
  { id: "historico", label: "Histórico", icon: HistoryIcon },
];

export function StudyDesk() {
  const [tab, setTab] = useState<Tab>("quizzes");
  const { history, clearHistory } = useSessionHistory();

  function handleExport() {
    const backup = exportAll();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `estudo-enfermagem-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(String(reader.result));
        const counts = importAll(backup);
        alert(`Importação concluída: ${counts.items} questões, ${counts.flashcards} flashcards, ${counts.decks} quizzes, ${counts.simulados} simulados, ${counts.history} registros de histórico.`);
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
      <nav className="ce-tabs" role="tablist" aria-label="Ferramentas de estudo" style={{ display: "flex", gap: "0.25rem", marginTop: "1rem", flexWrap: "wrap" }}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={active} onClick={() => setTab(t.id)} className="ce-career-btn is-ghost" aria-current={active ? "page" : undefined}>
              <Icon size={16} aria-hidden="true" /> {t.label}
              {t.id === "historico" && history.length > 0 ? ` (${history.length})` : ""}
            </button>
          );
        })}
      </nav>
      <section style={{ marginTop: "1rem" }}>
        {tab === "quizzes" && <QuizzesPanel />}
        {tab === "flashcards" && <FlashcardsPanel />}
        {tab === "simulados" && <SimuladosPanel />}
        {tab === "historico" && <HistoricoPanel onClear={clearHistory} />}
      </section>
    </div>
  );
}

function HistoricoPanel({ onClear }: { onClear: () => void }) {
  const { history } = useSessionHistory();
  if (history.length === 0) return <div className="ce-career-empty">Nenhuma tentativa registrada. Faça um quiz ou simulado para ver o histórico aqui.</div>;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", gap: "0.5rem" }}>
        <h3 style={{ margin: 0 }}>Histórico — {history.length} tentativa(s)</h3>
        <button type="button" onClick={() => { if (confirm("Limpar todo o histórico?")) onClear(); }} className="ce-career-btn is-ghost">
          <TrashIcon size={14} aria-hidden="true" /> Limpar
        </button>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.5rem" }}>
        {history.map((h) => (
          <li key={h.sessionId} className="ce-career-row">
            <div>
              <h3>{h.deckTitle}</h3>
              <p>{new Date(h.date).toLocaleString("pt-BR")} · {h.correct}/{h.total} acertos · {Math.floor(h.timeSpentSeconds / 60)}min</p>
            </div>
            <span className="ce-career-badge">{h.passed ? "Aprovado neste treino" : "Abaixo da nota deste treino"} · {h.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
