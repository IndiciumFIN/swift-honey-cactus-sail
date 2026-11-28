/** Encolhe um contraexemplo até a menor entrada que ainda falha. Sem biblioteca nova. */

function rank(value: unknown): number[] {
  if (value === null || value === undefined) return [0];
  if (typeof value === "boolean") return [1, value ? 1 : 0];
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return [2, 1];
    const text = Object.is(value, -0) ? "0" : String(value);
    const decimals = text.includes(".") ? text.length - text.indexOf(".") - 1 : 0;
    return [2, 0, decimals, Math.round(Math.abs(value) * 1000), value < 0 ? 1 : 0];
  }
  if (typeof value === "string") {
    const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (date) return [3, value.length, Number(date[1]), Number(date[2]), Number(date[3])];
    return [3, value.length, ...[...value].map((char) => char.codePointAt(0) ?? 0)];
  }
  if (Array.isArray(value)) return [4, value.length, ...value.flatMap((item) => rank(item))];
  if (typeof value === "object") {
    const entries = Object.entries(value).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
    return [5, entries.length, ...entries.flatMap(([key, item]) => [key.length, ...rank(key), ...rank(item)])];
  }
  return [6];
}

function simpler(left: unknown, right: unknown) {
  const a = rank(left);
  const b = rank(right);
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    const av = a[index] ?? 0;
    const bv = b[index] ?? 0;
    if (av !== bv) return av < bv;
  }
  return false;
}

function unique(values: unknown[]) {
  const seen = new Set<string>();
  const out: unknown[] = [];
  for (const value of values) {
    let key: string;
    try {
      key = JSON.stringify(value);
    } catch {
      continue;
    }
    if (key === undefined || seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

function iso(year: number, month: number, day: number) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function shrinkString(value: string) {
  const out: string[] = [];
  if (value !== "") out.push("");
  if (value.length > 1 && value.length <= 1000) {
    for (let length = 0; length < value.length; length += 1) out.push(value.slice(0, length));
  }
  if (/^\d+$/.test(value)) {
    const whole = Number(value);
    if (whole <= 500) {
      for (let item = 0; item < whole; item += 1) out.push(String(item));
    } else {
      out.push("0", "1", String(Math.floor(whole / 2)), String(whole - 1));
    }
  }
  if (/^\d+\.\d+$/.test(value)) {
    const [whole, frac] = value.split(".");
    const magnitude = Number(whole);
    if (magnitude > 1) out.push(`1.${frac}`, `${Math.floor(magnitude / 2)}.${frac}`);
    out.push(`${whole}.01`, "1.01", whole);
    for (let index = 0; index < frac.length; index += 1) {
      for (const digit of ["0", "1"]) {
        if (frac[index] === digit) continue;
        const chars = frac.split("");
        chars[index] = digit;
        out.push(`${whole}.${chars.join("")}`);
      }
    }
  }
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (date) {
    const year = Number(date[1]);
    const month = Number(date[2]);
    const day = Number(date[3]);
    if (year > 1) out.push(iso(Math.floor(year / 2), month, day), iso(year - 1, month, day), iso(1, month, day));
    if (month > 1) out.push(iso(year, month - 1, day), iso(year, 1, day));
    if (day > 1) out.push(iso(year, month, day - 1));
  }
  return out.filter((item) => item !== value);
}

function shrinkObject(value: Record<string, unknown>) {
  const out: unknown[] = [];
  for (const key of Object.keys(value)) {
    const rest = { ...value };
    delete rest[key];
    out.push(rest);
    for (const shrunk of shrink(value[key])) out.push({ ...value, [key]: shrunk });
    if (key.length > 1) {
      const short = key.slice(0, 1);
      if (!(short in value)) {
        const renamed = { ...value };
        delete renamed[key];
        renamed[short] = value[key];
        out.push(renamed);
      }
    }
  }
  return out;
}

export function shrink(value: unknown): unknown[] {
  if (typeof value === "number" && Number.isFinite(value)) {
    const candidates = [0, Math.trunc(value)];
    if (Math.abs(value) >= 2) candidates.push(value > 0 ? Math.floor(value / 2) : Math.ceil(value / 2));
    return unique(candidates.filter((item) => item !== value));
  }
  if (typeof value === "string") return unique(shrinkString(value));
  if (Array.isArray(value)) {
    const out: unknown[] = [[]];
    if (value.length > 1) out.push(value.slice(0, Math.ceil(value.length / 2)), value.slice(0, -1));
    value.forEach((item, index) => {
      out.push(value.filter((_, itemIndex) => itemIndex !== index));
      for (const shrunk of shrink(item)) {
        const next = value.slice();
        next[index] = shrunk;
        out.push(next);
      }
    });
    return unique(out);
  }
  if (value && typeof value === "object") return unique(shrinkObject(value as Record<string, unknown>));
  return [];
}

/** Devolve o menor valor que ainda falha. O inicial precisa falhar. */
export function minimize<T>(value: T, fails: (value: T) => boolean, limit = 48): T {
  if (!fails(value)) throw new Error("O valor inicial não é contraexemplo.");
  let current = value;
  for (let step = 0; step < limit; step += 1) {
    const next = shrink(current)
      .filter((item) => simpler(item, current))
      .sort((left, right) => (simpler(left, right) ? -1 : simpler(right, left) ? 1 : 0))
      .find((item) => fails(item as T)) as T | undefined;
    if (next === undefined) return current;
    current = next;
  }
  return current;
}
