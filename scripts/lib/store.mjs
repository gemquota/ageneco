// Ageneco canonical store reducer (card 47 WP2, preparatory).
//
// WP2's authoritative-storage decision (live Space DB vs repo file vs
// other) is Dayne's and still open, so this module is NOT wired into
// the shim or bundle. It is the tested pure core whichever store is
// chosen: immutable state transitions where every successful mutation
// appends a history entry, counts are derived from retrievable entries
// (never stored separately), archive snapshots are append-only and
// deduped by content hash, and a rejected mutation leaves the prior
// state object untouched.

export function emptyState(components = []) {
  return { components: [...components], history: [], archive: [] };
}

export function counts(state) {
  return { historyCount: state.history.length, archiveCount: state.archive.length };
}

function hash(text) {
  // FNV-1a: content identity for archive dedupe, not security.
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function snapshotHash(components) {
  return hash(JSON.stringify(components));
}

const STATES = ['NOW', 'TBD', 'TBA'];

/**
 * Apply one mutation. Returns { ok:true, state, entry } with a NEW state
 * object, or { ok:false, error, state } with the ORIGINAL state
 * reference unchanged. Mutations:
 *  {type:'add', component, at} {type:'move', id, to, reason, at}
 *  {type:'update', id, patch, at} {type:'archive', trigger, at}
 */
export function applyMutation(state, mutation) {
  const fail = error => ({ ok: false, error, state });
  if (!mutation || !mutation.type) return fail('mutation requires a type');
  const at = mutation.at || null;
  if (!at) return fail('mutation requires an explicit timestamp (at)');
  let components = state.components;
  let archive = state.archive;
  let summary;
  switch (mutation.type) {
    case 'add': {
      const c = mutation.component;
      if (!c || !c.name || !STATES.includes(c.state))
        return fail('add requires component with name and NOW/TBD/TBA state');
      if (components.some(x => x.id === c.id)) return fail(`duplicate id ${c.id}`);
      components = [...components, c];
      summary = `Added ${c.name} (${c.state})`;
      break;
    }
    case 'move': {
      const c = components.find(x => x.id === mutation.id);
      if (!c) return fail(`no component ${mutation.id}`);
      if (!STATES.includes(mutation.to)) return fail(`invalid state ${mutation.to}`);
      components = components.map(x => x.id === mutation.id ? { ...x, state: mutation.to } : x);
      summary = `Moved ${c.name} ${c.state} -> ${mutation.to}${mutation.reason ? `: ${mutation.reason}` : ''}`;
      break;
    }
    case 'update': {
      const c = components.find(x => x.id === mutation.id);
      if (!c) return fail(`no component ${mutation.id}`);
      if (mutation.patch?.state && !STATES.includes(mutation.patch.state))
        return fail(`invalid state ${mutation.patch.state}`);
      components = components.map(x => x.id === mutation.id ? { ...x, ...mutation.patch, id: x.id } : x);
      summary = `Updated ${c.name}`;
      break;
    }
    case 'archive': {
      const snap = { at, trigger: mutation.trigger || 'manual',
        hash: snapshotHash(components), components: structuredClone(components) };
      if (archive.some(a => a.hash === snap.hash))
        return fail('archive snapshot identical to existing entry (deduped)');
      archive = [...archive, snap];
      summary = `Archived ${components.length} components (${snap.hash})`;
      break;
    }
    default:
      return fail(`unsupported mutation ${mutation.type}`);
  }
  const entry = { at, type: mutation.type, summary };
  return { ok: true, entry, state: { components, history: [...state.history, entry], archive } };
}

/** Validate an exported archive payload before trusting/importing it. */
export function validateArchive(payload) {
  const errors = [];
  if (!payload || !Array.isArray(payload.archive)) return ['archive must be a list'];
  for (const [i, a] of payload.archive.entries()) {
    if (!a.at || !a.hash || !Array.isArray(a.components)) {
      errors.push(`archive[${i}] missing at/hash/components`);
      continue;
    }
    if (snapshotHash(a.components) !== a.hash)
      errors.push(`archive[${i}] hash mismatch (contents altered)`);
  }
  return errors;
}
