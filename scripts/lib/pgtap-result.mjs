/** Uma linha `not ok` reprova. O pgTAP não publica e não admite. */
export function tapFailures(lines) {
  return lines.filter((line) => /^not ok\b/.test(line.trim()));
}

/** Strict per-file pgTAP result accounting. pgTAP emits an explicit plan and
 * numbered assertions; unknown/no plan, duplicate or absent assertions and
 * skip/todo are not a clean pass. Diagnostic comments are allowed.
 * This is a deliberately limited pgTAP dialect, not a generic TAP parser.
 */
export function tapFileFailures(lines) {
  const errors = tapFailures(lines);
  const plans = [];
  const assertions = [];
  for (const raw of lines) {
    for (const line of raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean)) {
      const plan = /^1\.\.(\d+)$/.exec(line);
      if (plan) { plans.push(Number(plan[1])); continue; }
      const result = /^(?:not ok|ok)\s+(\d+)(?:\s|$)/.exec(line);
      if (result) {
        assertions.push(Number(result[1]));
        if (/^not ok\b/.test(line) && !errors.includes(line)) errors.push(line);
        if (/#\s*(?:SKIP|TODO)\b/i.test(line)) errors.push("UNRESOLVED_TAP_DIRECTIVE: "+line);
        continue;
      }
      if (/^(?:Bail out!|not ok\b|ok\b|\d+\.\.)/i.test(line) || !/^#/.test(line))
        errors.push("UNRECOGNIZED_TAP_LINE: "+line);
      else if (/^#\s*(?:Looks like you failed|Failed test|No tests run|Looks like you planned)/i.test(line))
        errors.push("TAP_FAILURE_DIAGNOSTIC: "+line);
    }
  }
  if (plans.length !== 1 || !Number.isSafeInteger(plans[0]) || plans[0] <= 0) errors.push("INVALID_TAP_PLAN");
  else {
    if (assertions.length !== plans[0]) errors.push("TAP_PLAN_COUNT_MISMATCH");
    if (assertions.some((n,i)=>n!==i+1)) errors.push("TAP_ASSERTION_SEQUENCE_MISMATCH");
  }
  return errors;
}
