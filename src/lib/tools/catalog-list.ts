import { z } from "zod";
import { typeErrorMessage } from "./type-error.ts";
import type { ClinicalTool } from "./types.ts";

const text = z.string().trim().min(1).max(500);
const id = z.string().trim().min(1).max(80);
const unit = z.string().max(40);
const choice = z.object({ value: z.number().finite(), label: text }).strict();
const stringChoice = z.object({ value: text, label: text }).strict();

const criterion = z.object({
  id,
  label: text,
  help: text,
  choices: z.array(choice).min(2).max(24),
}).strict();
const numericField = z.object({
  id,
  label: text,
  unit,
  min: z.number().finite(),
  max: z.number().finite(),
  step: z.number().finite().positive(),
}).strict().refine((field) => field.min < field.max, "O mínimo precisa ser menor que o máximo.");
const shared = {
  slug: id,
  category: text,
  title: text,
  lead: text,
  nandaMode: z.enum(["sugerir", "nao-fechar"]),
  selects: z.array(z.object({ id, label: text, options: z.array(choice).min(1).max(200) }).strict()).max(8).optional(),
  metaFields: z.array(z.object({ id, label: text, options: z.array(stringChoice).min(1).max(200) }).strict()).max(8).optional(),
  outputs: z.array(z.object({
    id,
    label: text,
    unit,
    digits: z.number().int().min(0).max(12),
  }).strict()).max(12).optional(),
  bands: z.array(z.object({
    min: z.number().finite(),
    max: z.number().finite(),
    label: text,
    tone: z.enum(["ok", "info", "warn", "danger"]),
    note: text,
    nanda: z.array(text).max(8),
  }).strict().refine((band) => band.min <= band.max, "A faixa mínima precisa ser menor ou igual à máxima.")).max(16).optional(),
  howTo: z.array(text).min(1).max(12),
  faqs: z.array(z.object({ q: text, a: text }).strict()).max(12),
  references: z.array(text).min(1).max(12),
  related: z.array(text).max(12),
  version: z.string().trim().min(1).max(40).optional(),
  evidence: text.optional(),
  specific: z.array(text).max(8).optional(),
  publicacao: z.enum(["candidata", "publicada"]).optional(),
  holds: z.array(text).max(16).optional(),
  sourceIds: z.array(id).max(8).optional(),
  status: id.optional(),
  bandFrom: id.optional(),
};

const catalogToolSchema = z.discriminatedUnion("kind", [
  z.object({ ...shared, kind: z.literal("escala"), criteria: z.array(criterion).min(1).max(40) }).strict(),
  z.object({ ...shared, kind: z.literal("calculadora"), fields: z.array(numericField).min(1).max(16) }).strict(),
]);

export function catalogListIssues(tool: unknown) {
  const parsed = catalogToolSchema.safeParse(tool);
  if (parsed.success) return [];
  return parsed.error.issues.map((issue) => ({ path: issue.path.join("."), message: typeErrorMessage(issue) }));
}

/** Objeto dentro da lista inválido: a ferramenta não entra. */
export function acceptedCatalogTool(tool: ClinicalTool): ClinicalTool | null {
  return catalogListIssues(tool).length === 0 ? tool : null;
}
