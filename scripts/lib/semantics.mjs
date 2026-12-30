// Ageneco state + verification semantics (card 47 WP3, card 28 legend).
// Pure logic for the live Space UI to consume; this clone has no UI
// source, so nothing here is wired into the built bundle.
//
// Core rule: declared state (NOW/TBD/TBA) is a recorded claim, never
// verification. A component is only "verified" with a precise timestamp
// AND an identifiable evidence source; anything else is recorded, stale
// or unknown — missing evidence is never read as healthy.

export const STATE_LEGEND = [
  {
    state: 'NOW', label: 'Now — recorded as live',
    meaning: 'Recorded in the snapshot as existing/live. Not independently verified.',
    nonColourCue: 'solid fill, solid border, word NOW',
  },
  {
    state: 'TBD', label: 'TBD — planned',
    meaning: 'Planned or committed, not yet live.',
    nonColourCue: 'dashed border, ghost fill, word TBD',
  },
  {
    state: 'TBA', label: 'TBA — hypothetical',
    meaning: 'Hypothetical/proposed suggestion, not committed.',
    nonColourCue: 'dotted border, hollow fill, word TBA',
  },
];

export const VERIFICATION_STATES = [
  'recorded', 'deployed', 'reachable', 'operational',
  'degraded', 'unknown', 'verified',
];

const RANGE_RE = /^\d{4}-\d{2}-\d{2}\/\d{1,2}$/; // e.g. 2026-12-28/29
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/;

/** Classify a lastVerified value's precision. Ranges are ambiguous. */
export function verificationPrecision(value) {
  if (!value || !String(value).trim()) return 'missing';
  const v = String(value).trim();
  if (TIMESTAMP_RE.test(v)) return 'timestamp';
  if (DATE_RE.test(v)) return 'date';
  if (RANGE_RE.test(v)) return 'range'; // ambiguous: which day, what evidence?
  return 'unparseable';
}

/**
 * Verification verdict for one component.
 * opts: { now: Date, staleDays: number }
 * Returns { declared, verification, precision, reason } where
 * verification is one of VERIFICATION_STATES. Only a precise timestamp
 * plus a non-empty evidence source (`verificationSource` field, not yet
 * in the snapshot schema) can yield 'verified'.
 */
export function classifyVerification(component, { now = new Date(), staleDays = 30 } = {}) {
  const declared = component.state;
  const precision = verificationPrecision(component.lastVerified);
  const base = { declared, precision };
  if (declared !== 'NOW') {
    return { ...base, verification: 'recorded',
      reason: `${declared} is a pipeline claim, not a live-health claim` };
  }
  if (precision === 'missing' || precision === 'unparseable') {
    return { ...base, verification: 'unknown',
      reason: 'no usable lastVerified evidence; treat NOW as a claim' };
  }
  if (precision === 'range') {
    return { ...base, verification: 'recorded',
      reason: `lastVerified "${component.lastVerified}" is an ambiguous date range, not evidence` };
  }
  const when = new Date(component.lastVerified);
  if (Number.isNaN(when.getTime())) {
    return { ...base, verification: 'unknown', reason: 'lastVerified does not parse' };
  }
  const ageDays = (now - when) / 86_400_000;
  if (ageDays > staleDays) {
    return { ...base, verification: 'unknown',
      reason: `evidence is ${Math.floor(ageDays)}d old (stale after ${staleDays}d)` };
  }
  if (precision === 'timestamp' && component.verificationSource) {
    return { ...base, verification: 'verified',
      reason: `verified at ${component.lastVerified} via ${component.verificationSource}` };
  }
  return { ...base, verification: 'recorded',
    reason: 'recent recorded check, but no precise timestamp + evidence source' };
}

/** Snapshot-level summary: counts that must never be conflated. */
export function verificationSummary(components, opts) {
  const counts = Object.fromEntries(VERIFICATION_STATES.map(s => [s, 0]));
  for (const c of components) counts[classifyVerification(c, opts).verification]++;
  return counts;
}
