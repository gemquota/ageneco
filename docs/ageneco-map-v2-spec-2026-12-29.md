# Ageneco Map v2 — physics ecosystem map (Dayne, 2026-12-29)

Problem: current map visually noisy, no colour key/categories/
relationships encoding. Rebuild Map tab only; List/Data/pill/pipeline/
history untouched.

## Physics
Force-directed simulation (canvas, ~136 nodes): spring edges (strength
= integration), node repulsion, collision by node radius, weak gravity
to per-tier cluster centres so categories form neighbourhoods, damping;
nodes visibly fall/settle into place on open and on state change
(NOW -> +TBD -> +TBA new nodes spawn at their strongest neighbour and
get pulled in). Drag node (springs stretch, neighbours follow), release
= spring back; double-tap pin/unpin; pan/zoom; Reheat + Pause physics
controls; prefers-reduced-motion = pre-settled static layout.

## Encodings (all in a collapsible colour/encoding KEY, always reachable)
- Node colour = tier category A Agents / B Organs-infra / C Spaces /
  D Repos-external / E Automation / F Protocols. Distinct hues, key
  with counts; tap key row isolates that tier (others dim).
- Node border/state: NOW solid filled; TBD dashed outline ghost fill;
  TBA dotted outline hollow; fringe grey dashed at map edge; graveyard
  tiny dim, collapsed cluster toggle (default hidden, key explains).
- Node size = complexity: dependencies + dependents + tier weight.
- Node glow = importance: degree centrality (hubs like Gang, Gang KB,
  Console visibly glow; leaves don't).
- Edge thickness + spring strength = integration strength: explicit
  dependency (parsed from dependencies field) thick/strong; inferred
  tier-hub link thin/weak and labelled inferred in detail.
- Edge direction: arrowheads. Energy flow animation: DC = steady
  one-way glowing pulses along directed edges; AC = pulses oscillating
  back-and-forth on mutual/bidirectional pairs. Pulse speed/brightness
  scales with edge strength. Flow toggle; off when reduced-motion.
- Group borders: soft convex-hull outlines around each tier cluster,
  labelled, tinted with tier colour at low alpha; hulls follow physics.
- Proximity = relationship: springs + cluster gravity do this; strong
  pairs sit close, unrelated drift apart.

## Interaction / legibility (anti-noise)
- Labels: only hubs + hovered/selected + zoom threshold; others appear
  on zoom-in. No label soup at fit view.
- Tap node: highlight node + neighbours + their edges, dim rest,
  detail sheet (name, tier, state, one-liner, degree, explicit vs
  inferred links list). Tap empty space clears.
- Search box highlights matches, camera pans to first.
- Toggles in key panel: Labels / Hulls / Flow / Physics / Graveyard.
- Legend must state every encoding above in plain words.
- 390px + 1440px; touch drag/pinch; no overflow; performance: single
  rAF loop, pause when tab hidden or settled (alpha threshold).
