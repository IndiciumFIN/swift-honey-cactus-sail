import type { MaquinaEstadoContrato } from "./contracts.ts";
import clinicalResult from "../../data/contracts/cko-schemas/clinical_result.schema.json";

export const toolResultStates = clinicalResult.properties.state.enum;

export type ToolResultState = (typeof toolResultStates)[number];

const labels: Record<ToolResultState, string> = {
  NOT_EVALUATED: "Ainda não avaliado",
  INCOMPLETE: "Preenchimento incompleto",
  READY: "Pronto para calcular",
  CALCULATING: "Calculando",
  CALCULATED: "Calculado",
  INVALID: "Entrada inválida",
  BLOCKED: "Bloqueado",
  ERROR: "Erro de execução",
};

export function toolStateLabel(state: string) {
  return labels[state as ToolResultState] ?? state;
}

export const toolStateMachine: MaquinaEstadoContrato = {
  schema_version: "0.1.0",
  canonical_id: "cko.tool.result_state",
  version: "1.0.0",
  status: "CANDIDATE",
  updated_at: "2026-11-27",
  provenance_refs: ["contracts/cko-schemas/state_machine.schema.json"],
  states: toolResultStates,
  initial_state: "NOT_EVALUATED",
  transitions: [
    ["NOT_EVALUATED", "INCOMPLETE"],
    ["INCOMPLETE", "READY"],
    ["READY", "CALCULATING"],
    ["CALCULATING", "CALCULATED"],
    ["CALCULATING", "INVALID"],
    ["CALCULATING", "ERROR"],
    ["NOT_EVALUATED", "BLOCKED"],
  ],
  side_effect_policy: "NONE",
};

function readStateMachine(machine: MaquinaEstadoContrato) {
  if (!machine.schema_version || !machine.canonical_id || !machine.version || !machine.status || !machine.updated_at) {
    throw new Error("máquina sem identidade");
  }
  if (!machine.provenance_refs.length) throw new Error("máquina sem proveniência");
  if (!machine.states.includes(machine.initial_state)) throw new Error("estado inicial fora da máquina");
  if (machine.side_effect_policy !== "NONE" && machine.side_effect_policy !== "AUDIT_ONLY") {
    throw new Error("efeito colateral não contratado");
  }
  if (!machine.transitions.length) throw new Error("máquina sem transição");
  return machine;
}

export function deriveToolState(input: {
  result: { ok: true } | { ok: false; message?: string } | null;
  filled: number;
  required: number;
  holds?: readonly string[];
  calculating?: boolean;
}): ToolResultState {
  const machine = readStateMachine(toolStateMachine);
  if (!clinicalResult.required.includes("state")) throw new Error("clinical_result sem estado");
  let state: ToolResultState;
  if (input.holds && input.holds.length > 0) state = "BLOCKED";
  else if (input.calculating) state = "CALCULATING";
  else if (input.result?.ok) state = "CALCULATED";
  else if (input.result && !input.result.ok) {
    state = /execu|interno|inespera/i.test(input.result.message ?? "") ? "ERROR" : "INVALID";
  } else if (input.required > 0 && input.filled <= 0) state = "NOT_EVALUATED";
  else if (input.required > 0 && input.filled < input.required) state = "INCOMPLETE";
  else if (input.required > 0 && input.filled >= input.required) state = "READY";
  else state = machine.initial_state as ToolResultState;
  if (!machine.states.includes(state)) throw new Error("estado fora da máquina");
  return state;
}
