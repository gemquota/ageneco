// Ageneco registry metadata + suggestion engine (card 47 WP4).
// Pure and deterministic: same input -> same output, ranked with stable
// tie-breaks. Implements the build spec's coverage matrix (tiers A-F x
// observe/govern/remember/act/verify/archive) plus per-component gap
// checks, deduped against existing NOW+TBD+TBA names.

export const TIERS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const FUNCTIONS = ['observe', 'govern', 'remember', 'act', 'verify', 'archive'];

const FUNCTION_KEYWORDS = {
  observe: ['observ', 'monitor', 'probe', 'health', 'watch', 'scan', 'detect', 'telemetry', 'pulse'],
  govern: ['govern', 'permission', 'policy', 'audit', 'decision', 'dissent', 'gate', 'approval'],
  remember: ['memory', 'kb', 'knowledge', 'record', 'registry', 'history', 'dream', 'lore'],
  act: ['worker', 'bridge', 'sync', 'dispatch', 'automation', 'hook', 'cron', 'agent'],
  verify: ['verif', 'test', 'check', 'validator', 'evidence', 'score', 'review'],
  archive: ['archive', 'backup', 'export', 'snapshot', 'log'],
};

export function componentFunctions(c) {
  const hay = `${c.name} ${c.oneLiner} ${c.status}`.toLowerCase();
  return FUNCTIONS.filter(f => FUNCTION_KEYWORDS[f].some(k => hay.includes(k)));
}

/**
 * Metadata completeness. Missing != intentionally absent:
 * - owner '' on fringe nodes is intentional (spec: Riss side has no
 *   owner role); owner '' elsewhere is missing.
 * - dependencies '' is missing/unknown, never "no dependencies".
 * - links/version '' are missing.
 */
export function metadataReport(components) {
  const fields = ['owner', 'version', 'links', 'dependencies', 'lastVerified'];
  const perField = Object.fromEntries(fields.map(f => [f, { present: 0, missing: 0, intentional: 0 }]));
  const perComponent = [];
  for (const c of components) {
    const missing = [];
    for (const f of fields) {
      const present = Boolean(String(c[f] ?? '').trim());
      if (present) perField[f].present++;
      else if (f === 'owner' && c.fringe) perField[f].intentional++;
      else { perField[f].missing++; missing.push(f); }
    }
    perComponent.push({ id: c.id, name: c.name, missing });
  }
  return { total: components.length, perField, perComponent };
}

/** Parse the free-text dependencies field into names. */
export function parseDependencies(c) {
  return String(c.dependencies ?? '').split(',').map(s => s.trim()).filter(Boolean);
}

/**
 * Orphan/unresolved dependency report: dependency names that match no
 * component name are unresolved references (alias or missing node) —
 * surfaced, never silently dropped. Components with no recorded
 * dependencies and no dependents are orphans in the map sense.
 */
export function dependencyReport(components) {
  const names = new Set(components.map(c => c.name));
  const unresolved = [];
  const dependedOn = new Set();
  for (const c of components) {
    for (const dep of parseDependencies(c)) {
      if (names.has(dep)) dependedOn.add(dep);
      else unresolved.push({ component: c.name, dependency: dep });
    }
  }
  const orphans = components
    .filter(c => !c.fringe && !c.graveyard)
    .filter(c => parseDependencies(c).length === 0 && !dependedOn.has(c.name))
    .map(c => c.name);
  return { unresolved, orphans };
}

/**
 * Deterministic suggestion generation. Candidates come from:
 * 1. empty coverage cells (tier x function with no NOW component),
 * 2. per-component gaps (no owner / no link / stale-or-missing
 *    verification on NOW components), aggregated by gap kind.
 * Deduped against all existing component names; ranked by severity
 * desc, then name asc; capped.
 */
export function generateSuggestions(components, { cap = 12 } = {}) {
  const existing = new Set(components.map(c => c.name.toLowerCase()));
  const candidates = [];
  const now = components.filter(c => c.state === 'NOW' && !c.graveyard);
  for (const tier of TIERS) {
    const inTier = now.filter(c => c.tier === tier);
    for (const fn of FUNCTIONS) {
      if (!inTier.some(c => componentFunctions(c).includes(fn))) {
        candidates.push({
          name: `Tier ${tier} ${fn} coverage`,
          gap: `no NOW component in tier ${tier} covers "${fn}"`,
          rationale: `Coverage matrix cell ${tier}x${fn} is empty`,
          severity: 2, source: 'coverage',
        });
      }
    }
  }
  const gapKinds = [
    ['owner', c => !c.fringe && !String(c.owner ?? '').trim(), 'no recorded owner'],
    ['links', c => !String(c.links ?? '').trim(), 'no recorded link'],
    ['verification', c => !String(c.lastVerified ?? '').trim(), 'no verification stamp'],
    ['dependencies', c => parseDependencies(c).length === 0, 'no dependencies recorded (unknown, not none)'],
  ];
  for (const [kind, pred, label] of gapKinds) {
    const affected = now.filter(pred);
    if (affected.length) {
      candidates.push({
        name: `Close ${kind} metadata gap`,
        gap: `${affected.length} NOW components have ${label}`,
        rationale: `Metadata completeness: ${kind} missing on ${affected.length}/${now.length} NOW components`,
        severity: kind === 'verification' ? 3 : 1, source: 'gap',
        affected: affected.map(c => c.name),
      });
    }
  }
  const seen = new Set();
  return candidates
    .filter(c => !existing.has(c.name.toLowerCase()) && !seen.has(c.name) && seen.add(c.name))
    .sort((a, b) => b.severity - a.severity || a.name.localeCompare(b.name))
    .slice(0, cap);
}
