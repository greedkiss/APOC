import type { GraphLayout, RiskGraphEdge, RiskGraphNode, Severity } from "@/types/analysis";

export interface XY {
  x: number;
  y: number;
}

const WIDTH = 760;
const HEIGHT = 560;

/**
 * Deterministic spring–electrical (Fruchterman–Reingold style) layout.
 * No randomness, so the graph is stable across reloads. Seed positions are
 * placed on a circle by index, then relaxed for a fixed number of iterations.
 */
function forceLayout(
  nodes: RiskGraphNode[],
  edges: RiskGraphEdge[],
): Record<string, XY> {
  const n = nodes.length;
  if (n === 0) return {};
  const cx = WIDTH / 2;
  const cy = HEIGHT / 2;
  const radius = Math.min(WIDTH, HEIGHT) * 0.36;

  const pos: Record<string, XY> = {};
  nodes.forEach((node, i) => {
    const a = (i / n) * Math.PI * 2;
    pos[node.id] = { x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) };
  });

  const adj = new Set(edges.map((e) => `${e.source}|${e.target}`));
  const connected = (a: string, b: string) =>
    adj.has(`${a}|${b}`) || adj.has(`${b}|${a}`);

  const k = Math.sqrt((WIDTH * HEIGHT) / n) * 0.9; // ideal distance
  const iterations = 220;

  for (let iter = 0; iter < iterations; iter++) {
    const disp: Record<string, XY> = {};
    nodes.forEach((node) => (disp[node.id] = { x: 0, y: 0 }));
    const temp = 1 - iter / iterations; // cooling

    // repulsion (all pairs)
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = pos[a.id].x - pos[b.id].x;
        let dy = pos[a.id].y - pos[b.id].y;
        let dist = Math.hypot(dx, dy) || 0.01;
        const rep = (k * k) / dist;
        dx /= dist;
        dy /= dist;
        disp[a.id].x += dx * rep;
        disp[a.id].y += dy * rep;
        disp[b.id].x -= dx * rep;
        disp[b.id].y -= dy * rep;
      }
    }

    // attraction (edges)
    for (const e of edges) {
      const s = pos[e.source];
      const t = pos[e.target];
      if (!s || !t) continue;
      let dx = s.x - t.x;
      let dy = s.y - t.y;
      let dist = Math.hypot(dx, dy) || 0.01;
      const att = (dist * dist) / k;
      dx /= dist;
      dy /= dist;
      disp[e.source].x -= dx * att;
      disp[e.source].y -= dy * att;
      disp[e.target].x += dx * att;
      disp[e.target].y += dy * att;
    }

    // apply with cooling + mild gravity toward center
    nodes.forEach((node) => {
      const d = disp[node.id];
      const len = Math.hypot(d.x, d.y) || 0.01;
      const limit = 30 * temp + 1;
      pos[node.id].x += (d.x / len) * Math.min(len, limit);
      pos[node.id].y += (d.y / len) * Math.min(len, limit);
      // gravity
      pos[node.id].x += (cx - pos[node.id].x) * 0.012;
      pos[node.id].y += (cy - pos[node.id].y) * 0.012;
    });
  }

  // suppress unused-var lint for `connected` (kept for clarity/extension)
  void connected;
  return pos;
}

/** Group nodes into vertical lanes by a key, lanes laid out left→right. */
function laneLayout(
  nodes: RiskGraphNode[],
  laneOf: (node: RiskGraphNode) => string,
  laneOrder: string[],
): Record<string, XY> {
  const lanes = new Map<string, RiskGraphNode[]>();
  for (const node of nodes) {
    const key = laneOf(node);
    if (!lanes.has(key)) lanes.set(key, []);
    lanes.get(key)!.push(node);
  }

  // order lanes: known order first, then any extras alphabetically
  const keys = [
    ...laneOrder.filter((k) => lanes.has(k)),
    ...[...lanes.keys()].filter((k) => !laneOrder.includes(k)).sort(),
  ];

  const colGap = keys.length > 1 ? WIDTH / keys.length : WIDTH;
  const pos: Record<string, XY> = {};

  keys.forEach((key, ci) => {
    const group = lanes.get(key)!;
    const x = colGap * ci + colGap / 2;
    const rowGap = HEIGHT / (group.length + 1);
    group.forEach((node, ri) => {
      pos[node.id] = { x, y: rowGap * (ri + 1) };
    });
  });

  return pos;
}

const SEVERITY_ORDER: Severity[] = ["Critical", "High", "Medium", "Low"];

export function computeLayout(
  nodes: RiskGraphNode[],
  edges: RiskGraphEdge[],
  layout: GraphLayout,
): Record<string, XY> {
  if (layout === "service") {
    return laneLayout(
      nodes,
      (node) => node.service,
      [...new Set(nodes.map((n) => n.service))],
    );
  }
  if (layout === "severity") {
    return laneLayout(nodes, (node) => node.severity, SEVERITY_ORDER);
  }
  return forceLayout(nodes, edges);
}
