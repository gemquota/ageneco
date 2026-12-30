// WP1 action-integrity tests for docs/pages-shim.js (card 47).
// Run: node --test scripts/test-pages-shim.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function loadShim() {
  const calls = [];
  const window = {
    location: { href: 'https://gemquota.github.io/ageneco/' },
    fetch: async (input) => { calls.push(input); return new Response('orig', { status: 200 }); },
  };
  const ctx = vm.createContext({ window, URL, Response, JSON, String, Error, Promise });
  vm.runInContext(readFileSync(new URL('../docs/pages-shim.js', import.meta.url), 'utf8'), ctx);
  return { fetch: window.fetch, calls };
}
const act = (fetch, action, url = 'https://gemquota.github.io/ageneco/actions') =>
  fetch(url, { method: 'POST', body: JSON.stringify({ action, args: {} }) })
    .then((r) => r.json());

test('read actions still return seeded data; counts match entries', async () => {
  const { fetch } = loadShim();
  const state = await act(fetch, 'getState');
  assert.equal(state.data.components.length, 136);
  assert.equal(state.data.historyCount, 0);
  assert.equal(state.data.archiveCount, 0);
  assert.deepEqual((await act(fetch, 'listHistory')).data.entries, []);
  assert.deepEqual((await act(fetch, 'listArchive')).data.entries, []);
});

test('unsupported/write actions fail loudly, never success-shaped', async () => {
  const { fetch } = loadShim();
  for (const a of ['moveComponent', 'addComponent', 'refreshSuggestions', 'exportArchive', 'nonsense']) {
    const r = await act(fetch, a);
    assert.equal(r.code, 'unsupported_action', a);
    assert.match(r.error, /not persisted/, a);
    assert.equal(r.data, undefined, a);
    assert.notEqual(r.ok, true, a);
  }
});

test('malformed body is a typed bad_request, not a default success', async () => {
  const { fetch } = loadShim();
  const r = await fetch('https://gemquota.github.io/ageneco/actions',
    { method: 'POST', body: 'not json' }).then((x) => x.json());
  assert.equal(r.code, 'bad_request');
});

test('interception is restricted to the /actions pathname', async () => {
  const { fetch, calls } = loadShim();
  const r = await fetch('https://example.com/other?next=/actions', { method: 'GET' });
  assert.equal(await r.text(), 'orig');
  assert.equal(calls.length, 1);
});
