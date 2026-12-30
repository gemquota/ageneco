# Ageneco

Registry and physics map of Dayne's agentic ecosystem (agentic only,
tiers A–F: agents, organs/infra, spaces, repos/external, automation,
protocols). Live space slug `ageneco` in Muse; this repo is the
export/backup of its data and specs.

- `data/ageneco-state.json` — full component state (136 components:
  NOW live / TBD planned / TBA hypothetical, fringe + graveyard flagged),
  snapshot 2026-12-28/29, exported 2026-12-29.
- `docs/` — scope list, build spec, Map v2 physics spec.

Pipeline: TBA → TBD → NOW. Suggestion history/archive live in the space.

## Reading the snapshot: recorded, not verified

States are a tri-state model — pipeline **TBA → TBD → NOW**:

- **NOW** — recorded as live/existing in the snapshot. "Live (as recorded)"
  means the registry says so; it is not independent verification that the
  component currently works.
- **TBD** — planned/committed, not yet live.
- **TBA** — hypothetical/proposed, not yet committed.

Colour is never the only cue in the live space; the state word itself is
the meaning. `lastVerified` on each component says when it was last
checked — an empty or old value means treat NOW as a claim, not a fact.
Check the data itself with `python3 scripts/validate-state.py`
(unique ids, tri-state values only, name/status/tier present, state counts).

## Static preview action integrity (WP1, 2026-12-30)

The GitHub Pages preview (`docs/`) is read-only. `docs/pages-shim.js`
answers only `getState`, `listHistory`, and `listArchive` from the seeded
snapshot; every other action (`moveComponent`, `addComponent`,
`refreshSuggestions`, `exportArchive`, …) returns a typed
`unsupported_action` error stating it was not persisted — never a
success-shaped response — so the UI reports failure and preserves form
input instead of implying a saved mutation. History/archive counts in
`getState` match the retrievable entries (0/0 in this snapshot).
Interception is restricted to the `/actions` pathname. Tests:
`node --test scripts/test-pages-shim.mjs`. Canonical persistence (WP2)
remains unimplemented: the live Muse space is still the only writer.

## WP2–WP6 / UX status (2026-12-30 whole-card pass, local only)

Pure, tested cores live in `scripts/lib/` (tests:
`node --test scripts/test-ageneco.mjs scripts/test-pages-shim.mjs`):

- **WP2 persistence (preparatory, BLOCKED on Dayne's store decision):**
  `store.mjs` immutable mutation reducer — history entry per successful
  mutation, counts derived from retrievable entries, append-only
  hash-deduped archive, rejected mutations preserve prior state,
  archive tamper validation. Not wired: authoritative store (live Space
  DB vs repo) is still undecided, so the static preview stays read-only
  and the live Space remains the only writer.
- **WP3 semantics:** `semantics.mjs` — NOW/TBD/TBA legend with
  non-colour cues; recorded ≠ verified (only precise timestamp +
  evidence source verifies; the snapshot's `2026-12-28/29` ranges and
  12 missing stamps classify recorded/unknown, 0 verified).
- **WP4 metadata/suggestions:** `registry.mjs` — completeness report
  (links 0/136, dependencies 9/136, owner intentional-absent on 3 fringe
  nodes incl. Riss side per spec), orphan/unresolved dependency report
  (1 unresolved: Nyx → Agentacles), deterministic deduped ranked
  suggestion generator over the A–F × function coverage matrix.
- **WP5 map physics:** `physics.mjs` fixed-timestep (120 Hz) sim;
  seeded runs settle identically at 30/60/120 Hz (tested). Benchmark
  (Node, this VM, not Moto): 136 nodes 2.13 ms/step, 250 → 3.02,
  500 → 8.25, 1000 → 30.10. O(n²) is fine at registry scale;
  spatial optimisation is justified only beyond ~500 nodes.
- **WP6/28 UX (BLOCKED on live Space source):** exact in-app legend,
  provenance, disabled-chat and orphan copy plus a11y checklist in
  `docs/ux-copy.md`, ready to wire in the Space. This clone's bundle
  (`docs/assets/*`, `docs/index.html` incl. its `user-scalable=no`
  viewport) is never hand-edited; fixing zoom/keyboard/focus/390px
  requires rebuilding from Space source. No CI workflow added
  (excluded by task instruction).
