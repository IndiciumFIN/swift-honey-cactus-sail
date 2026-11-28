import { useState, type FormEvent } from "react";
import { askCareerAssistant } from "@/lib/career-ai.functions";

const curriculumPrompts = [
  {
    id: "resumo",
    label: "Resumo",
    text: "Reescreva só como resumo de currículo, em até 6 linhas. Não acrescente área, título ou tempo que eu não escrevi. Se um colchete continuar vazio, devolva o colchete. Fatos: formação [formação]; tempo de atuação [tempo]; setor [setor]; o que faço hoje [atividade].",
  },
  {
    id: "experiencia",
    label: "Experiência",
    text: "Transforme em 3 a 5 tópicos de currículo, sem resultado numérico que eu não citei. Não preencha colchete vazio. Cargo: [cargo]. Setor: [setor]. Atividades que eu fiz: [liste aqui].",
  },
  {
    id: "formacao",
    label: "Formação",
    text: "Escreva uma linha de formação nesta ordem: grau, curso, instituição, situação. Não complete o que faltar. Grau: [técnico, graduação ou especialização]. Curso: [curso]. Instituição: [instituição]. Situação: [em curso ou concluído].",
  },
  {
    id: "competencias",
    label: "Competências",
    text: "Separe em competências de currículo. Não suba o nível e não inclua técnica que eu não citei. Lista: [escreva o que você faz].",
  },
  {
    id: "publicacao",
    label: "Publicação",
    text: "Monte uma linha de publicação só com estes dados. Não invente periódico, ano ou autoria. Título: [título]. Ano: [ano]. Onde saiu: [revista, evento ou em branco].",
  },
  {
    id: "apresentacao",
    label: "Frase curta",
    text: "Escreva uma frase de apresentação com no máximo 20 palavras, só com o cargo e o setor que eu declarar. Cargo: [cargo]. Setor: [setor].",
  },
] as const;

const tasks = [
  { id: "curriculo", label: "Currículo" },
  { id: "entrevista", label: "Entrevista" },
  { id: "estudo", label: "Estudo" },
  { id: "trabalhista", label: "Trabalhista" },
  { id: "carreira", label: "Próximo passo" },
] as const;

export function CareerAssistant() {
  const [task, setTask] = useState<(typeof tasks)[number]["id"]>("carreira");
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setAnswer("");
    try {
      const result = await askCareerAssistant({ data: { task, prompt } });
      if (!result.ok) setError(result.error);
      else setAnswer(result.text);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível consultar o assistente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ce-career-form" onSubmit={submit}>
      <p className="ce-career-status">Apoio de redação e treino. Não calcula, não publica vaga e não guarda o texto. Sem e-mail, CPF ou telefone.</p>
      <div className="ce-career-meta" role="group" aria-label="Tipo de pedido">
        {tasks.map((item) => (
          <button key={item.id} type="button" className="ce-career-chip" aria-pressed={task === item.id} onClick={() => setTask(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      {task === "curriculo" ? (
        <div>
          <p className="ce-career-status">Modelos do editor de currículo. Troque o que está entre colchetes antes de perguntar. O assistente não completa o que faltar.</p>
          <div className="ce-career-meta" role="group" aria-label="Modelos de pedido para currículo">
            {curriculumPrompts.map((item) => (
              <button key={item.id} type="button" className="ce-career-chip" aria-pressed={prompt === item.text} onClick={() => setPrompt(item.text)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <label className="ce-career-field">
        <span>O que você quer trabalhar</span>
        <textarea rows={5} maxLength={800} value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder={task === "curriculo" ? "Troque os colchetes pelos seus fatos, ou escreva o trecho que já existe." : "Ex.: reescreva esta experiência de estágio em clínica médica, sem acrescentar o que eu não fiz."} />
      </label>
      <button className="ce-career-btn" type="submit" disabled={busy || prompt.trim().length < 8}>
        {busy ? "Consultando…" : "Perguntar"}
      </button>
      {error ? <p className="ce-career-status" role="alert">{error}</p> : null}
      {answer ? <div className="ce-career-doc" aria-live="polite">{answer}</div> : null}
    </form>
  );
}
