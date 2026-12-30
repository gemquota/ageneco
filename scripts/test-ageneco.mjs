// Ageneco WP2-WP5 + card-28 semantics tests against the real snapshot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STATE_LEGEND, classifyVerification, verificationPrecision, verificationSummary }
  from './lib/semantics.mjs';
import { metadataReport, dependencyReport, generateSuggestions } from './lib/registry.mjs';
import { emptyState, applyMutation, counts, validateArchive } from './lib/store.mjs';
import { runAtHz, positions, benchmark } from './lib/physics.mjs';

const data = JSON.parse(readFileSync(new URL('../data/ageneco-state.json', import.meta.url), 'utf8'));
const components = data.components;
const NOW = new Date('2026-12-30T00:00:00Z');

test('WP3/28: legend covers tri-state with non-colour cues', () => {
  assert.deepEqual(STATE_LEGEND.map(s => s.state), ['NOW', 'TBD', 'TBA']);
  for (const s of STATE_LEGEND) assert.ok(s.meaning && s.nonColourCue.includes(s.state));
});

test('WP3: recorded status never becomes verified without timestamp+source', () => {
  assert.equal(verificationPrecision('2026-12-28/29'), 'range');
  assert.equal(verificationPrecision(''), 'missing');
  const range = classifyVerification({ state: 'NOW', lastVerified: '2026-12-28/29' }, { now: NOW });
  assert.equal(range.verification, 'recorded');
  const missing = classifyVerification({ state: 'NOW', lastVerified: '' }, { now: NOW });
  assert.equal(missing.verification, 'unknown');
  const stale = classifyVerification({ state: 'NOW', lastVerified: '2026-01-01' }, { now: NOW });
  assert.equal(stale.verification, 'unknown');
  const verified = classifyVerification(
    { state: 'NOW', lastVerified: '2026-12-30T01:00:00Z', verificationSource: 'health probe' },
    { now: NOW });
  assert.equal(verified.verification, 'verified');
  const summary = verificationSummary(components, { now: NOW });
  assert.equal(Object.values(summary).reduce((a, b) => a + b, 0), 136);
  assert.equal(summary.verified, 0); // snapshot has no timestamp+source evidence
});

test('WP4: metadata completeness distinguishes missing from intentional', () => {
  const report = metadataReport(components);
  assert.equal(report.total, 136);
  assert.equal(report.perField.owner.intentional, 3); // Riss fringe, no owner role
  assert.equal(report.perField.owner.missing, 0);
  assert.equal(report.perField.links.missing, 136);
  assert.equal(report.perField.dependencies.missing, 127);
  assert.equal(report.perField.lastVerified.missing, 12);
});

test('WP4: dependency orphans/unresolved surfaced', () => {
  const { unresolved, orphans } = dependencyReport(components);
  assert.deepEqual(unresolved, [{ component: 'Nyx', dependency: 'Agentacles' }]);
  assert.ok(orphans.length > 0);
  assert.ok(!orphans.includes('Gang')); // has recorded dependencies
});

test('WP4: suggestions deterministic, deduped, ranked, capped', () => {
  const a = generateSuggestions(components);
  const b = generateSuggestions(components);
  assert.deepEqual(a, b);
  assert.ok(a.length > 0 && a.length <= 12);
  const names = new Set(components.map(c => c.name.toLowerCase()));
  for (const s of a) assert.ok(!names.has(s.name.toLowerCase()));
  for (let i = 1; i < a.length; i++) assert.ok(a[i - 1].severity >= a[i].severity);
});

test('WP2: mutations append history, counts derived, failures preserve state', () => {
  let state = emptyState(components.slice(0, 3));
  const id = state.components[0].id;
  let r = applyMutation(state, { type: 'move', id, to: 'TBD', reason: 'test', at: '2026-12-30T00:00:00Z' });
  assert.ok(r.ok); state = r.state;
  assert.equal(state.components[0].state, 'TBD');
  assert.deepEqual(counts(state), { historyCount: 1, archiveCount: 0 });
  const before = state;
  r = applyMutation(state, { type: 'move', id: 99999, to: 'NOW', at: '2026-12-30T00:00:00Z' });
  assert.equal(r.ok, false);
  assert.equal(r.state, before); // original reference untouched
  r = applyMutation(state, { type: 'add', component: { id, name: 'Dup', state: 'TBA' }, at: '2026-12-30T00:00:00Z' });
  assert.equal(r.ok, false);
  r = applyMutation(state, { type: 'archive', trigger: 'manual', at: '2026-12-30T01:00:00Z' });
  assert.ok(r.ok); state = r.state;
  assert.deepEqual(counts(state), { historyCount: 2, archiveCount: 1 });
  r = applyMutation(state, { type: 'archive', trigger: 'manual', at: '2026-12-30T02:00:00Z' });
  assert.equal(r.ok, false); // identical snapshot deduped
  assert.deepEqual(validateArchive({ archive: state.archive }), []);
  const tampered = structuredClone(state.archive);
  tampered[0].components[0].name = 'Tampered';
  assert.ok(validateArchive({ archive: tampered }).length > 0);
});

test('WP5: fixed timestep settles identically at 30/60/120 Hz', () => {
  const edges = Array.from({ length: 40 }, (_, i) => [i, (i + 1) % 40]);
  const p30 = positions(runAtHz(40, edges, 2, 30));
  const p60 = positions(runAtHz(40, edges, 2, 60));
  const p120 = positions(runAtHz(40, edges, 2, 120));
  assert.deepEqual(p30, p60);
  assert.deepEqual(p60, p120);
  for (const [x, y] of p60) assert.ok(Number.isFinite(x) && Number.isFinite(y));
});

test('WP5: benchmarks run at 136/250/500/1000 nodes', () => {
  for (const n of [136, 250, 500, 1000]) {
    const b = benchmark(n, 10);
    assert.equal(b.nodeCount, n);
    assert.ok(b.msPerStep > 0);
  }
});
