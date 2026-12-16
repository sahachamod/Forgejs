// Orthogonal edge routing for the ERD: finds paths that go around table cards
// (A* over a sparse grid built from the card edges), with few bends, and keeps
// unrelated lines out of each other's lanes.

export type Box = { x: number; y: number; w: number; h: number };
export type Point = [number, number];
export type EdgeRequest = {
  src: Box; sy: number;
  tgt: Box; ty: number;
  /** Edges with the same key (same referenced column) are allowed to share a trunk. */
  key: string;
};

const LANES = [14, 28];
const BEND_COST = 40;
const SHARED_LANE_COST = 3;
const STUB = LANES[0];

function simpleRoute(e: EdgeRequest): Point[] {
  const sR = e.src.x + e.src.w, tR = e.tgt.x + e.tgt.w;
  let sx: number, tx: number, mid: number;
  if (sR + 30 <= e.tgt.x) { sx = sR; tx = e.tgt.x; mid = (sx + tx) / 2; }
  else if (tR + 30 <= e.src.x) { sx = e.src.x; tx = tR; mid = (sx + tx) / 2; }
  else { sx = sR; tx = tR; mid = Math.max(sR, tR) + 30; }
  return tidy([[sx, e.sy], [mid, e.sy], [mid, e.ty], [tx, e.ty]]);
}

function tidy(pts: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of pts) {
    const b = out[out.length - 1], a = out[out.length - 2];
    if (b && b[0] === p[0] && b[1] === p[1]) continue;
    if (a && b && ((a[0] === b[0] && b[0] === p[0]) || (a[1] === b[1] && b[1] === p[1]))) out.pop();
    out.push(p);
  }
  return out;
}

function axis(values: number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

class Heap {
  private ids: number[] = [];
  private pri: number[] = [];
  get size() { return this.ids.length; }
  push(id: number, p: number) {
    let i = this.ids.length;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.pri[up] <= p) break;
      this.ids[i] = this.ids[up]; this.pri[i] = this.pri[up]; i = up;
    }
    this.ids[i] = id; this.pri[i] = p;
  }
  pop(): number {
    const top = this.ids[0];
    const id = this.ids.pop()!, p = this.pri.pop()!;
    const n = this.ids.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && this.pri[c + 1] < this.pri[c]) c++;
        if (this.pri[c] >= p) break;
        this.ids[i] = this.ids[c]; this.pri[i] = this.pri[c]; i = c;
      }
      this.ids[i] = id; this.pri[i] = p;
    }
    return top;
  }
}

export function routeEdges(boxes: Box[], edges: EdgeRequest[], fast = false): Point[][] {
  if (fast || edges.length === 0) return edges.map(simpleRoute);

  const xv: number[] = [], yv: number[] = [];
  for (const b of boxes) for (const l of LANES) {
    xv.push(Math.round(b.x - l), Math.round(b.x + b.w + l));
    yv.push(Math.round(b.y - l), Math.round(b.y + b.h + l));
  }
  for (const e of edges) yv.push(Math.round(e.sy), Math.round(e.ty));
  const xs = axis(xv), ys = axis(yv);
  const W = xs.length, H = ys.length;
  const xi = new Map(xs.map((v, i) => [v, i])), yi = new Map(ys.map((v, i) => [v, i]));

  // Grid segments that would cross a card (with a little clearance).
  const PAD = 6;
  const blockH = new Uint8Array(W * H), blockV = new Uint8Array(W * H);
  for (const b of boxes) {
    const l = b.x - PAD, r = b.x + b.w + PAD, t = b.y - PAD, d = b.y + b.h + PAD;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x + 1 < W && ys[y] > t && ys[y] < d && xs[x] < r && xs[x + 1] > l) blockH[y * W + x] = 1;
      if (y + 1 < H && xs[x] > l && xs[x] < r && ys[y] < d && ys[y + 1] > t) blockV[y * W + x] = 1;
    }
  }

  const usedH: (string | undefined)[] = new Array(W * H), usedV: (string | undefined)[] = new Array(W * H);
  const dist = new Float64Array(W * H * 2), prev = new Int32Array(W * H * 2);

  return edges.map(e => {
    const ports = (b: Box, y: number) => [
      { edge: b.x, node: yi.get(Math.round(y))! * W + xi.get(Math.round(b.x - STUB))! },
      { edge: b.x + b.w, node: yi.get(Math.round(y))! * W + xi.get(Math.round(b.x + b.w + STUB))! },
    ];
    const starts = ports(e.src, e.sy), goals = ports(e.tgt, e.ty);
    const goalAt = new Map(goals.map(g => [g.node, g.edge]));
    const gx = goals.map(g => xs[g.node % W]), gy = ys[Math.floor(goals[0].node / W)];
    const h = (n: number) => Math.min(Math.abs(xs[n % W] - gx[0]), Math.abs(xs[n % W] - gx[1])) + Math.abs(ys[Math.floor(n / W)] - gy);

    dist.fill(Infinity); prev.fill(-1);
    const heap = new Heap();
    for (const s of starts) { dist[s.node * 2] = 0; heap.push(s.node * 2, h(s.node)); }
    let end = -1;
    const done = new Uint8Array(W * H * 2);
    while (heap.size) {
      const s = heap.pop();
      if (done[s]) continue;
      done[s] = 1;
      const n = s >> 1, dir = s & 1;
      if (goalAt.has(n)) { end = s; break; }
      const x = n % W, y = (n - x) / W;
      const step = (ok: boolean, m: number, seg: number, nd: number) => {
        if (!ok) return;
        if ((nd ? blockV : blockH)[seg]) return;
        const owner = (nd ? usedV : usedH)[seg];
        const len = nd ? Math.abs(ys[Math.floor(m / W)] - ys[y]) : Math.abs(xs[m % W] - xs[x]);
        const mult = owner === undefined ? 1 : owner === e.key ? 0.8 : SHARED_LANE_COST;
        const cost = dist[s] + len * mult + (nd !== dir ? BEND_COST : 0);
        const k = m * 2 + nd;
        if (cost < dist[k]) { dist[k] = cost; prev[k] = s; heap.push(k, cost + h(m) * 0.8); }
      };
      step(x > 0, n - 1, n - 1, 0);
      step(x + 1 < W, n + 1, n, 0);
      step(y > 0, n - W, n - W, 1);
      step(y + 1 < H, n + W, n, 1);
    }
    if (end < 0) return simpleRoute(e);

    const nodes: number[] = [];
    for (let s = end; s >= 0; s = prev[s]) nodes.push(s >> 1);
    nodes.reverse();
    for (let i = 1; i < nodes.length; i++) {
      const a = Math.min(nodes[i - 1], nodes[i]), diff = Math.abs(nodes[i] - nodes[i - 1]);
      if (diff === 0) continue;
      (diff === 1 ? usedH : usedV)[a] ??= e.key;
    }
    const pts: Point[] = nodes.map(n => [xs[n % W], ys[Math.floor(n / W)]]);
    const start = starts.find(p => p.node === nodes[0])!;
    return tidy([[start.edge, e.sy], ...pts, [goalAt.get(end >> 1)!, e.ty]]);
  });
}

/** SVG path for an orthogonal polyline with rounded corners. */
export function toPath(pts: Point[], radius = 6): string {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
    const l1 = Math.abs(bx - ax) + Math.abs(by - ay), l2 = Math.abs(cx - bx) + Math.abs(cy - by);
    const r = Math.min(radius, l1 / 2, l2 / 2);
    d += ` L${bx - Math.sign(bx - ax) * r},${by - Math.sign(by - ay) * r} Q${bx},${by} ${bx + Math.sign(cx - bx) * r},${by + Math.sign(cy - by) * r}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${last[0]},${last[1]}`;
}

/** Point halfway along the longest segment — where the relation label goes. */
export function labelPoint(pts: Point[]): Point {
  let best: Point = pts[0], max = -1;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
    if (len > max) { max = len; best = [(pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2]; }
  }
  return best;
}
