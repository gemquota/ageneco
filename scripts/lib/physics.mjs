// Ageneco map physics core (card 47 WP5, preparatory).
// Fixed-timestep force simulation: frame rate only decides how many
// fixed steps run per frame, never the step size, so seeded runs at
// 30/60/120 Hz settle identically. Pairwise repulsion is O(n^2);
// benchmark() records whether that matters at registry scale before
// any spatial optimisation is introduced. Pure: no canvas/DOM.

export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export const FIXED_DT = 1 / 120;

export function createSim(nodeCount, edges = [], { seed = 42, width = 800, height = 600 } = {}) {
  const rand = seededRng(seed);
  const nodes = Array.from({ length: nodeCount }, (_, i) => ({
    id: i,
    x: width / 2 + (rand() - 0.5) * width * 0.8,
    y: height / 2 + (rand() - 0.5) * height * 0.8,
    vx: 0, vy: 0,
    // per-tier cluster centre (6 tiers in a ring)
    cx: width / 2 + Math.cos(i % 6 / 6 * Math.PI * 2) * width * 0.28,
    cy: height / 2 + Math.sin(i % 6 / 6 * Math.PI * 2) * height * 0.28,
  }));
  return { nodes, edges, width, height, accumulator: 0, steps: 0 };
}

function stepFixed(sim, dt) {
  const { nodes, edges } = sim;
  const REPULSION = 900, SPRING = 0.02, REST = 90, GRAVITY = 0.004, DAMPING = 0.86;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    let fx = (a.cx - a.x) * GRAVITY, fy = (a.cy - a.y) * GRAVITY;
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const b = nodes[j];
      let dx = a.x - b.x, dy = a.y - b.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1) { dx = (i - j) || 1; dy = 1; d2 = dx * dx + dy * dy; }
      const f = REPULSION / d2;
      const d = Math.sqrt(d2);
      fx += dx / d * f; fy += dy / d * f;
    }
    a.vx = (a.vx + fx * dt * 60) * DAMPING;
    a.vy = (a.vy + fy * dt * 60) * DAMPING;
  }
  for (const [i, j] of edges) {
    const a = nodes[i], b = nodes[j];
    if (!a || !b) continue;
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;
    const f = (d - REST) * SPRING;
    a.vx += dx / d * f; a.vy += dy / d * f;
    b.vx -= dx / d * f; b.vy -= dy / d * f;
  }
  for (const n of nodes) { n.x += n.vx * dt * 60; n.y += n.vy * dt * 60; }
  sim.steps++;
}

/** Advance by a display-frame duration; internally fixed steps only. */
export function advance(sim, frameDt) {
  sim.accumulator += Math.min(frameDt, 0.25); // tab-switch clamp
  while (sim.accumulator >= FIXED_DT) {
    stepFixed(sim, FIXED_DT);
    sim.accumulator -= FIXED_DT;
  }
  return sim;
}

/** Run `seconds` of simulation presented at `frameHz`. */
export function runAtHz(nodeCount, edges, seconds, frameHz, opts) {
  const sim = createSim(nodeCount, edges, opts);
  const frames = Math.round(seconds * frameHz);
  for (let f = 0; f < frames; f++) advance(sim, 1 / frameHz);
  return sim;
}

export function positions(sim) {
  return sim.nodes.map(n => [Math.round(n.x * 1000) / 1000, Math.round(n.y * 1000) / 1000]);
}

/** Mean pairwise-step cost at a node count (edges ~2n ring+chords). */
export function benchmark(nodeCount, steps = 30) {
  const edges = [];
  for (let i = 0; i < nodeCount; i++) {
    edges.push([i, (i + 1) % nodeCount]);
    if (i % 3 === 0) edges.push([i, (i + 7) % nodeCount]);
  }
  const sim = createSim(nodeCount, edges);
  const t0 = performance.now();
  for (let s = 0; s < steps; s++) stepFixed(sim, FIXED_DT);
  const ms = performance.now() - t0;
  return { nodeCount, steps, totalMs: Math.round(ms * 100) / 100,
    msPerStep: Math.round(ms / steps * 1000) / 1000 };
}
