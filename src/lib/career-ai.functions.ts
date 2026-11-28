import { createServerFn } from "@tanstack/react-start";

const tasks = ["curriculo", "entrevista", "estudo", "trabalhista", "carreira"] as const;
type CareerAiTask = (typeof tasks)[number];
const personal = /(?:\b[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}\b)|(?:\b\d{3}\.\d{3}\.\d{3}-\d{2}\b)|(?:\b(?:\+?55\s*)?(?:\(?\d{2}\)?\s*)?9?\d{4}[-\s]?\d{4}\b)/i;
const hits: number[] = [];

const briefs: Record<CareerAiTask, string> = {
  curriculo: "Reescreva o trecho em linguagem de currículo, pronto para colar no editor. Não invente cargo, data, instituição, autoria, periódico nem competência. Se houver colchetes, não preencha o que a pessoa não substituiu: devolva o colchete ou peça o dado que falta.",
  entrevista: "Trate como ensaio de entrevista de enfermagem. Uma pergunta e uma resposta de treino. Diga que não é avaliação de banca.",
  estudo: "Explique para estudo. Não crave gabarito de edital nem diga que uma banca cobra isso.",
  trabalhista: "Explique o conceito em linguagem simples. Não calcule valor, percentual ou verba. Não substitua a CLT, acordo coletivo, advogado ou sindicato.",
  carreira: "Sugira um próximo passo de carreira. Não invente vaga, salário, edital ou demanda de mercado.",
};

function allow() {
  const now = Date.now();
  while (hits.length && now - hits[0] > 60_000) hits.shift();
  if (hits.length >= 6) return false;
  hits.push(now);
  return true;
}

function promptOf(value: unknown) {
  const text = typeof value === "string" ? value.trim() : "";
  if (text.length < 8 || text.length > 800) throw new Error("Escreva entre 8 e 800 caracteres.");
  if (personal.test(text)) throw new Error("Não inclua e-mail, CPF ou telefone.");
  return text;
}

export const askCareerAssistant = createServerFn({ method: "POST" })
  .validator((input: { task?: string; prompt?: string }) => {
    const task = tasks.includes(input.task as CareerAiTask) ? (input.task as CareerAiTask) : "carreira";
    return { task, prompt: promptOf(input.prompt) };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "O assistente não está disponível neste ambiente." };
    if (!allow()) return { ok: false as const, error: "Muitos pedidos seguidos. Espere um minuto." };

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 380,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: [
              "Você apoia estudantes e profissionais de enfermagem no Brasil em tarefas de carreira.",
              "Responda em português, em até 180 palavras.",
              "Você não é fonte clínica: não dê conduta, dose, diagnóstico nem interpretação de exame.",
              "Você não é advogado nem sindicato: não calcule salário, adicional, férias ou rescisão e não invente artigo ou percentual.",
              "Não afirme vaga, edital vigente, salário ou homologação do site, do conselho ou de um certificado.",
              "Se o texto trouxer dado de paciente ou documento pessoal, peça para remover e pare.",
              "Não peça CPF, telefone, e-mail ou endereço.",
              briefs[data.task],
            ].join(" "),
          },
          { role: "user", content: data.prompt },
        ],
      }),
    });
    if (!res.ok) return { ok: false as const, error: res.status === 429 ? "O assistente está ocupado. Tente de novo em instantes." : "Não foi possível consultar o assistente." };
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) return { ok: false as const, error: "O assistente não devolveu texto." };
    return { ok: true as const, text };
  });
