# Ageneco UX copy pack (card 28 — ready for the live Space source)

This clone contains only the built `docs/` bundle, so these strings
cannot be wired in here (bundle is never hand-edited). They are the
exact copy + placement for the live Space implementation; semantics
logic lives in `scripts/lib/semantics.mjs` (`STATE_LEGEND`,
`classifyVerification`) with tests.

## Snapshot provenance (near status summary, always visible)

> Recorded snapshot, not live-verified. NOW means "recorded as live in
> this snapshot" — it is not proof the component currently works.
> Snapshot: {snapshot date}. Treat stale or missing verification as a
> claim, not a fact.

## Legend (in-app, non-colour cues included)

- **NOW — recorded as live.** Solid fill/border. Planned pipeline end.
- **TBD — planned.** Dashed border, ghost fill. Committed, not live.
- **TBA — hypothetical.** Dotted border, hollow fill. Suggested, not
  committed. Pipeline: TBA → TBD → NOW.
- **Fringe** (grey dashed, map edge): external/peer, not core, not
  counted in core totals. **Graveyard** (tiny, dim): retired/deleted.
- Node colour = tier A Agents / B Organs-infra / C Spaces /
  D Repos-external / E Automation / F Protocols. Border = state.
  Size = dependencies + dependents. Glow = degree centrality.
  Thick edge = explicit dependency; thin = inferred tier-hub link.

## Disabled chat

> Chat is not implemented in Ageneco. This box is disabled on purpose —
> nothing typed here is sent or saved. Use List/Map/Data, search and
> filters instead.

The input and Send button stay `disabled`, with this explanation
visible (not tooltip-only) and referenced via `aria-describedby`.

## Orphans

> Orphan = no recorded dependencies and nothing recorded as depending
> on it. That usually means metadata is missing, not that the
> component is truly standalone. Unresolved dependency names (matching
> no component) are listed in Data, not silently dropped.

## Accessibility checklist for the live source

- Primary `<h1>` + landmarks (`header`/`nav`/`main`); tabs use
  `role=tablist/tab` with arrow-key operation.
- Every control has an accessible name; `:focus-visible` outline;
  44px minimum touch targets; search/filter/Add labelled.
- Viewport must allow zoom (remove `user-scalable=no` from the built
  shell by fixing the source `index.html` and rebuilding).
- `prefers-reduced-motion`: map pre-settles to a static layout, flow
  animation off, odometer pill swaps instantly.
- Canvas map: keyboard-focusable nodes or an equivalent list path,
  `aria-label` summarising node/edge counts and selected node.
- Action feedback: success only after confirmed response; failures
  show the typed error and preserve form input (WP1 shim already
  returns `unsupported_action` on the static preview).
- 390px: heading, status summary, tabs, search, filter, Add usable
  without horizontal scrolling (verify rendered + Moto g57).
