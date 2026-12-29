# Ageneco build spec — 2026-12-29 (Gang decisions + Dayne corrections)

Scope: agentic only A–F, no sims/admin. Seed data:
`~/workspace/your_files/ageneco-scope-af-2026-12-29.md` and
`~/workspace/your_files/ageneco-inventory-draft-2026-12-28.md`
(tiers G/H excluded). Snapshot date labelled honestly; staleness shown.

## Corrections (Dayne, 2026-12-29)
- Riss is NOT part of the agentic ecosystem: just another human; her Muse
  occasionally interacts, so Riss + Riss's Muse are FRINGE/external nodes
  only (dashed, not counted in core totals, no owner role).
- Gem Quota + Nyx is Dayne's Muse alt account. Owner = Dayne (incl. Gem
  Quota alt). Nyx is core.
- Simulationation + Refugia: early insignificant sim builds, deleted by
  Dayne in an unused-spaces cleanup. Gap resolved; excluded (sims anyway),
  one graveyard line noting deletion.

## Order decision (Gang, at Dayne's request)
Display order NOW | TBD | TBA (usefulness first, NOW default on open).
Pipeline flow is the reverse: TBA → TBD → NOW (steps 1,2,3). Show the
pipeline direction in Data/History and on move buttons, not by reordering
the toggle.

## The toggle — ONE implementation, chosen: three-drum odometer pill
Ultra-minimalist: a single pill border containing exactly 3 characters.
Nothing else — no labels, no icons, no track text.
- Tap pill cycles NOW → TBD → TBA → NOW. Drag/swipe left/right moves one
  state. Keyboard arrows + focus ring. Long-press = tooltip explaining
  the three states (spaces UI convention).
- On change, each character is an independent drum that rolls through the
  alphabet to its target letter (e.g. N→T, O→B, W→D), staggered ~60ms
  apart, ~450ms total, cubic-bezier with slight overshoot ("clicky"
  settle), plus a tiny pill squash (scaleY 0.96 → 1) on landing.
- Shade only black/grey/white: NOW = white chars on black pill,
  TBD = black chars on mid-grey pill, TBA = grey chars on white pill
  with grey border. Smooth colour transition synced to drum roll.
- Respect prefers-reduced-motion: instant swap, no roll.
- aria-label announces current state; role=radiogroup semantics.

## Structure per state: List | Map | Data tabs
- NOW List: existing/live components only, grouped A–F, search + filter
  by tier/status. Card: name, one-liner, tier, status, owner, links,
  version, last-verified, dependencies. Tap expands detail/related;
  long-press multi-section tooltip (spaces UI convention).
- TBD List: planned / in-development / mentioned-but-not-properly-defined
  only (seed below).
- TBA List: hypothetical suggested additional components only (seed +
  generated, below), each with rationale, gap filled, effort guess,
  falsifier.
- NOW Map: node graph of live ecosystem only.
- TBD Map: live + planned (planned = dashed/ghost nodes).
- TBA Map: live + planned + hypothetical (hypothetical = dotted nodes).
  Maps: pan/zoom, tap node highlights neighbours + opens detail,
  fringe nodes (Riss side) dashed at edge, legend minimal.
- Data (per state, deliberately light — Dayne: "data is TBD atm"):
  counts by tier/state, pipeline TBA→TBD→NOW counts + recent moves,
  snapshot date/staleness, known gaps, History + Archive entry points.
  No fake metrics.

## Pipeline moves
- Every TBA card: "Plan it → TBD". Every TBD card: "Mark live → NOW".
  Also move-back (NOW→TBD, TBD→TBA) with confirm. Optional reason note.
- Every move logged (component, from, to, when, reason) in History.
- Add-component form (name, tier, state, one-liner, dependencies).

## TBA generation, refresh, history, archive (core requirement)
- Suggestions are generated, not just seeded: rule-based generator over
  a coverage matrix (tiers A–F × functions observe/govern/remember/act/
  verify/archive) plus per-component gap checks (no owner, no health
  check, no link, no dependencies recorded, stale verification).
  Empty cells / gaps → candidate suggestions, deduped against NOW+TBD
  names, ranked by gap severity, capped list with rationale each.
- Refresh triggers: manual Refresh button; scheduled regular refresh
  (daily); automatically when a component is added or moved (suggestions
  update dynamically as the ecosystem changes).
- BEFORE every repopulation: the outgoing TBA list is appended verbatim
  to the Historical Log (timestamp, trigger, full list snapshot).
  Only then is the new list generated. First generation also logged.
- Archive: every Historical Log append also writes an archive backup
  snapshot (separate archive store, append-only, never edited);
  Data tab offers archive list + export (JSON + Markdown download).
- History view (global, reachable from Data and a small header control):
  chronological log — generations, refreshes (with before/after counts),
  pipeline moves, additions. Tap an entry expands its full snapshot.
- Idempotency: a refresh that would produce an identical list still logs
  "refresh, no change" rather than duplicating snapshots silently;
  double-tap/double-run must not double-append the same outgoing list
  (dedupe by snapshot hash + trigger window).

## TBD seed (planned / in development / mentioned-undefined)
- RRE Phase 2 visualisation depth; Phase 3 wraps (human-wrapped states);
  RRE config panel Phase 1.5 (in development); 185 parked RRE ops
- Wake receiver (built, undeployed); external bridge live external client
  + PAT (tokenless mailbox is current state); Central deploy; WW/RAB
  (mentioned, no plain definition — flagged undefined); Gemini live
  integration (target only); Trio bus ChatGPT reply path
- Weather-avatar mask pick + keep-vs-freeze; Mwa chat post-as-Dayne sync;
  Harness² applied to own harness; ADS/evaluator (concept);
  Resonance evidence scoring maturity; Nyx-side spaces census;
  88-repo census enumeration; consolidation falsifier outcome;
  heartbeat usefulness verdict; Ageneco itself until this build lands
  (then NOW).

## TBA seed (hypothetical suggestions; generator extends/replaces)
Each: name, rationale, gap, effort, falsifier.
1. Drift detector — diff live catalog/crons/hooks vs Ageneco NOW,
   flag unregistered components. Gap: registry rots silently.
2. Health probe runner — per-component live check + last-verified stamp.
   Gap: snapshot staleness.
3. Dependency linter — orphan/circular dependency detection across map.
4. Suggestion scorekeeper — track TBA→TBD→NOW conversion + falsifiers,
   kill suggestion classes that never convert.
5. Archive mirror — periodic export of history/archive to GitHub repo.
6. Capability registry — what each agent can actually do, verified.
7. Permission audit surface — who/what can act where, one view.
8. Cost ledger per component — breath/action cost attributed per organ.
9. Dead-component reaper — propose retirement for unused components.
10. Failure-cascade simulator — what breaks if organ X dies.
11. Unified handoff inbox — one queue for cross-agent asks.
12. Ecosystem tour — generated onboarding map for a new agent/human.

## Sharing / placement
Sidebar. Gem Quota/Nyx edit (Dayne's alt; full sharing already directed).
Sits above Mwa Spaces + Console Registry conceptually; link both.
