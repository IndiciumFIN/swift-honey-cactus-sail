import assert from "node:assert/strict";
import test from "node:test";
import { formatNumber, ieeeDecimal, roundDecimalText, roundFinite } from "./numeric-rule.ts";

/** O procedimento do documento interno, escrito à parte do motor. */
function procedure(text: string, digits: number) {
  const match = text.trim().match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!match) throw new Error("texto");
  const sign = match[1];
  let whole = match[2].replace(/^0+(?=\d)/, "");
  const fraction = match[3] ?? "";
  const kept = (digits === 0 ? whole : fraction.padEnd(digits, "0")).slice(digits === 0 ? whole.length - 1 : 0, digits === 0 ? undefined : digits);
  const discarded = digits === 0 ? fraction : fraction.slice(digits);
  const first = discarded[0] ?? "0";
  const rest = discarded.slice(1);
  const last = (digits === 0 ? whole.at(-1) : kept.at(-1)) ?? "0";
  const raise = first > "5" || (first === "5" && (/[1-9]/.test(rest) || Number(last) % 2 === 1));
  if (!raise) {
    if (digits === 0) return `${sign}${whole}`;
    return `${sign}${whole}.${fraction.slice(0, digits).padEnd(digits, "0")}`;
  }
  const added = addOne(digits === 0 ? whole : `${whole}${fraction.slice(0, digits).padEnd(digits, "0")}`);
  if (digits === 0) return `${sign}${added}`;
  return `${sign}${added.slice(0, added.length - digits)}.${added.slice(-digits)}`;
}

function addOne(digits: string) {
  const out = digits.split("");
  for (let index = out.length - 1; index >= 0; index -= 1) {
    if (out[index] !== "9") {
      out[index] = String(Number(out[index]) + 1);
      return out.join("");
    }
    out[index] = "0";
  }
  return `1${out.join("")}`;
}

const examples: [string, number, string][] = [
  ["1.3333", 1, "1.3"],
  ["1.6666", 1, "1.7"],
  ["4.8505", 1, "4.9"],
  ["4.5500", 1, "4.6"],
  ["4.8500", 1, "4.8"],
  ["0.342", 2, "0.34"],
  ["0.346", 2, "0.35"],
  ["0.3452", 2, "0.35"],
  ["0.3450", 2, "0.34"],
  ["1.25", 1, "1.2"],
  ["1.35", 1, "1.4"],
  ["1.251", 1, "1.3"],
  ["0.5", 0, "0"],
  ["2.5", 0, "2"],
  ["3.5", 0, "4"],
  ["9.5", 0, "10"],
  ["9.95", 1, "10.0"],
  ["-1.25", 1, "-1.2"],
  ["-1.35", 1, "-1.4"],
];

test("o motor segue o procedimento interno em cada exemplo", () => {
  for (const [text, digits, expected] of examples) {
    assert.equal(procedure(text, digits), expected, text);
    assert.equal(roundDecimalText(text, digits), expected, text);
  }
});

test("o conversor não esconde o 5 do empate", () => {
  assert.equal(ieeeDecimal(9.95), "9.95");
  assert.equal(roundDecimalText(ieeeDecimal(9.95), 1), "10.0");
  assert.equal(roundFinite(9.95, 1), 10);
  assert.equal(formatNumber(9.95, 1), "10,0");
  assert.equal(formatNumber(1.25, 1), "1,2");
  assert.equal(formatNumber(1.35, 1), "1,4");
  assert.equal(formatNumber(4.85, 1), "4,8");
  assert.equal(formatNumber(4.55, 1), "4,6");
});

test("texto sorteado não diverge do procedimento", () => {
  let state = 20261128;
  for (let trial = 0; trial < 300; trial += 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const whole = String(state % 1000);
    const fraction = String(state % 1000000).padStart(6, "0");
    const text = `${trial % 7 === 0 ? "-" : ""}${whole}.${fraction}`;
    const digits = trial % 5;
    assert.equal(roundDecimalText(text, digits), procedure(text, digits), text);
  }
});
