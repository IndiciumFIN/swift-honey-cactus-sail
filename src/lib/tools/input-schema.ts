import { z } from "zod";
import { admitStep } from "../../core/runtime/admit.ts";
import { typeErrorMessage } from "./type-error.ts";
import type { ClinicalTool, NumericField, SelectField } from "./types.ts";

function decimals(value: number) {
  const text = String(value);
  const point = text.indexOf(".");
  return point < 0 ? 0 : text.length - point - 1;
}

export function decimalComma(value: number) {
  const text = String(value);
  if (!Number.isFinite(value) || text.includes("e")) return text;
  const [whole, fraction] = text.split(".");
  return fraction ? `${whole},${fraction}` : whole;
}

export function exampleOnStep(field: NumericField) {
  const scale = Math.max(decimals(field.min), decimals(field.step));
  const factor = 10 ** scale;
  const origin = Math.round(field.min * factor);
  const stride = Math.round(field.step * factor);
  const limit = Math.round(field.max * factor);
  const steps = stride > 0 ? Math.floor((limit - origin) / stride) : 0;
  return (origin + Math.floor(steps / 2) * stride) / factor;
}

function onStep(text: string, min: number, step: number) {
  const scale = Math.max(decimals(min), decimals(step), text.includes(".") ? text.length - text.indexOf(".") - 1 : 0);
  if (scale > 8) return false;
  const factor = 10 ** scale;
  const scaled = Math.round(Number(text) * factor);
  const origin = Math.round(min * factor);
  const stride = Math.round(step * factor);
  return stride > 0 && (scaled - origin) % stride === 0;
}

function numberField(field: NumericField) {
  return z.string({ error: "O campo precisa ser texto." }).transform((value, ctx) => {
    const text = value.trim().replace(",", ".");
    if (!/^-?\d+(?:\.\d+)?$/.test(text)) {
      ctx.addIssue({ code: "custom", message: "Informe um número." });
      return z.NEVER;
    }
    const parsed = Number(text);
    if (parsed < field.min || parsed > field.max) {
      ctx.addIssue({ code: "custom", message: `Use um valor entre ${field.min} e ${field.max}.` });
      return z.NEVER;
    }
    if (!onStep(text, field.min, field.step)) {
      ctx.addIssue({ code: "custom", message: `Use o passo de ${decimalComma(field.step)}.` });
      return z.NEVER;
    }
    return parsed;
  });
}

function choiceField(field: SelectField) {
  const allowed = new Set(field.options.map((option) => String(option.value)));
  return z.string({ error: "O campo precisa ser texto." }).transform((value, ctx) => {
    const text = value.trim();
    if (!allowed.has(text)) {
      ctx.addIssue({ code: "custom", message: "Escolha uma opção." });
      return z.NEVER;
    }
    return Number(text);
  });
}

function issues(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export function parseFormulaInput(tool: ClinicalTool, raw: Record<string, string>) {
  const shape: Record<string, z.ZodType<number, string>> = {};
  for (const field of tool.fields ?? []) shape[field.id] = numberField(field);
  for (const field of tool.selects ?? []) shape[field.id] = choiceField(field);
  const parsed = z.object(shape).safeParse(raw);
  const result = parsed.success
    ? { ok: true as const, values: parsed.data }
    : { ok: false as const, fieldErrors: issues(parsed.error), message: "Revise os campos marcados antes de calcular." };
  const step = admitStep("schema", result, (value) => (value.ok ? { outcome: "admit" } : { outcome: "stop", reason: "schema:campo" }));
  if (step.outcome === "stop") return step.value;
  if (step.outcome === "reject") return { ok: false as const, message: "O motor recusou o resultado." };
  return step.value;
}

export function parseScaleAnswers(tool: ClinicalTool, answers: Record<string, number>) {
  const shape: Record<string, z.ZodType<number>> = {};
  for (const criterion of tool.criteria ?? []) {
    const allowed = new Set(criterion.choices.map((choice) => choice.value));
    shape[criterion.id] = z.number({ error: "Escolha uma opção." }).refine((value) => allowed.has(value), "Escolha uma opção.");
  }
  const parsed = z.object(shape).safeParse(answers);
  if (parsed.success) {
    const step = admitStep("schema", { ok: true as const, values: parsed.data }, () => ({ outcome: "admit" as const }));
    return step.outcome === "admit" ? step.value : { ok: false as const, missing: [] as string[], message: "O motor recusou o resultado." };
  }
  const missing = Object.keys(issues(parsed.error));
  const result = {
    ok: false as const,
    missing,
    message: `Faltam ${missing.length} critério${missing.length === 1 ? "" : "s"}. O escore só aparece com a escala completa.`,
  };
  const step = admitStep("schema", result, () => ({ outcome: "stop" as const, reason: "schema:criterio" }));
  return step.outcome === "stop" ? step.value : result;
}

function calendarDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= days[month - 1];
}

function limitedText(max: number) {
  return z.string().trim().max(max, `Use até ${max} caracteres.`);
}

function patientSchema(tool: ClinicalTool) {
  const known = new Map((tool.metaFields ?? []).map((field) => [field.id, new Set(field.options.map((option) => option.value))]));
  return z.object({
    nome: limitedText(120),
    idade: z.string().trim().refine((value) => value === "" || (/^\d{1,3}$/.test(value) && Number(value) <= 130), "Informe a idade em anos ou deixe em branco."),
    setor: limitedText(80),
    data: z.string().trim().refine((value) => value === "" || calendarDate(value), "Use a data do calendário."),
    meta: z.record(z.string(), z.string()).superRefine((meta, ctx) => {
      const keys = Object.keys(meta);
      if (keys.length > 12) ctx.addIssue({ code: "custom", message: "Há campos demais." });
      for (const key of keys) {
        const options = known.get(key);
        if (!options) ctx.addIssue({ code: "custom", path: [key], message: "Campo não faz parte desta ferramenta." });
        else if (meta[key] !== "" && !options.has(meta[key])) ctx.addIssue({ code: "custom", path: [key], message: "Escolha uma opção." });
      }
    }),
  }).strict();
}

function nestedIssues(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  const missing: string[] = [];
  for (const issue of error.issues) {
    const path = issue.path.map(String);
    const key = path[0] === "raw" || path[0] === "answers" ? (path[1] ?? path[0]) : path.join(".");
    const message = typeErrorMessage(issue);
    if (key) fieldErrors[key] = fieldErrors[key] ? `${fieldErrors[key]} ${message}` : message;
    if (path[0] === "answers" && path[1]) missing.push(path[1]);
  }
  return { fieldErrors, missing };
}

export type ClinicalSubmission = {
  patient: { nome: string; idade: string; setor: string; data: string; meta: Record<string, string> };
  raw: Record<string, string>;
  answers: Record<string, number>;
};

export function clinicalSchema(tool: ClinicalTool) {
  const scaleAnswers = z.object(Object.fromEntries((tool.criteria ?? []).map((criterion) => {
    const allowed = new Set(criterion.choices.map((choice) => choice.value));
    return [criterion.id, z.number({ error: "Escolha uma opção." }).refine((value) => allowed.has(value), "Escolha uma opção.")];
  }))).strict();
  const formulaRaw = z.object({
    ...Object.fromEntries((tool.fields ?? []).map((field) => [field.id, numberField(field)])),
    ...Object.fromEntries((tool.selects ?? []).map((field) => [field.id, choiceField(field)])),
  }).strict();
  return z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("escala"), patient: patientSchema(tool), answers: scaleAnswers }).strict(),
    z.object({ kind: z.literal("calculadora"), patient: patientSchema(tool), raw: formulaRaw }).strict(),
  ]);
}

/** Paciente, campos e critérios entram juntos. Dado inválido para o cálculo. */
export type ClinicalSubmissionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string>; missing?: string[] };

export function parseClinicalSubmission(tool: ClinicalTool, submission: ClinicalSubmission): ClinicalSubmissionResult {
  if (!submission || typeof submission !== "object") {
    const result = { ok: false as const, message: "O envio não é um objeto." };
    const step = admitStep("schema", result, () => ({ outcome: "stop" as const, reason: "schema:conjunto" }));
    return step.outcome === "stop" ? step.value : { ok: false as const, message: "O motor recusou o resultado." };
  }
  const parsed = clinicalSchema(tool).safeParse(
    tool.kind === "escala"
      ? { kind: "escala", patient: submission.patient, answers: submission.answers }
      : { kind: "calculadora", patient: submission.patient, raw: submission.raw },
  );
  if (parsed.success) {
    const step = admitStep("schema", { ok: true as const }, () => ({ outcome: "admit" as const }));
    return step.outcome === "admit" ? { ok: true as const } : { ok: false as const, message: "O motor recusou o resultado." };
  }
  const { fieldErrors, missing } = nestedIssues(parsed.error);
  const instrumentFailed = missing.length > 0 || Object.keys(fieldErrors).some((key) => !key.startsWith("patient."));
  const result = instrumentFailed && tool.kind === "escala"
    ? { ok: false as const, missing, fieldErrors, message: `Faltam ${missing.length} critério${missing.length === 1 ? "" : "s"}. O escore só aparece com a escala completa.` }
    : { ok: false as const, fieldErrors, missing, message: instrumentFailed ? "Revise os campos marcados antes de calcular." : "Revise os dados do paciente antes de calcular." };
  const step = admitStep("schema", result, () => ({ outcome: "stop" as const, reason: "schema:conjunto" }));
  return step.outcome === "stop" ? step.value : { ok: false as const, message: "O motor recusou o resultado." };
}
