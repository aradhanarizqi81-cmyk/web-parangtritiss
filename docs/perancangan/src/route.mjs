// Perutean garis ortogonal di atas grid, menghindari kotak penghalob.
// Dipakai ERD/LRS agar tidak ada garis yang menembus kotak/elips.

class Heap {
  constructor() {
    this.a = [];
  }
  push(item) {
    const a = this.a;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].f <= a[i].f) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].f < a[m].f) m = l;
        if (r < a.length && a[r].f < a[m].f) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
  get size() {
    return this.a.length;
  }
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function inside(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function route(start, end, obstacles, opts = {}) {
  const W = opts.w ?? 1900;
  const H = opts.h ?? 1325;
  const step = opts.step ?? 10;
  const margin = opts.margin ?? 9;
  const turn = opts.turn ?? 7;

  const inflated = obstacles.map((o) => ({
    x: o.x - margin,
    y: o.y - margin,
    w: o.w + margin * 2,
    h: o.h + margin * 2,
  }));

  const gw = Math.floor(W / step) + 1;
  const gh = Math.floor(H / step) + 1;
  const gx = (v) => Math.max(0, Math.min(gw - 1, Math.round(v / step)));
  const gy = (v) => Math.max(0, Math.min(gh - 1, Math.round(v / step)));

  const blocked = new Uint8Array(gw * gh);
  for (const o of inflated) {
    const x0 = Math.max(0, Math.floor((o.x) / step));
    const x1 = Math.min(gw - 1, Math.ceil((o.x + o.w) / step));
    const y0 = Math.max(0, Math.floor((o.y) / step));
    const y1 = Math.min(gh - 1, Math.ceil((o.y + o.h) / step));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inside(x * step, y * step, o)) blocked[y * gw + x] = 1;
      }
    }
  }

  const sx = gx(start.x);
  const sy = gy(start.y);
  const ex = gx(end.x);
  const ey = gy(end.y);
  if (blocked[sy * gw + sx]) blocked[sy * gw + sx] = 0;
  if (blocked[ey * gw + ex]) blocked[ey * gw + ex] = 0;

  const key = (x, y, d) => ((y * gw + x) * 5) + d;
  const best = new Map();
  const prev = new Map();
  const open = new Heap();
  const h = (x, y) => Math.abs(x - ex) + Math.abs(y - ey);

  const startState = key(sx, sy, 4);
  best.set(startState, 0);
  open.push({ f: h(sx, sy), g: 0, x: sx, y: sy, d: 4, k: startState });

  let goal = null;
  let guard = 0;
  while (open.size && guard < 900000) {
    guard++;
    const cur = open.pop();
    if (cur.g > (best.get(cur.k) ?? Infinity)) continue;
    if (cur.x === ex && cur.y === ey) {
      goal = cur;
      break;
    }
    for (let d = 0; d < 4; d++) {
      const nx = cur.x + DIRS[d][0];
      const ny = cur.y + DIRS[d][1];
      if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
      if (blocked[ny * gw + nx]) continue;
      const ng = cur.g + 1 + (cur.d === 4 || cur.d === d ? 0 : turn);
      const k = key(nx, ny, d);
      if (ng >= (best.get(k) ?? Infinity)) continue;
      best.set(k, ng);
      prev.set(k, cur.k);
      open.push({ f: ng + h(nx, ny), g: ng, x: nx, y: ny, d, k });
    }
  }

  if (!goal) return null;

  const cells = [];
  let k = goal.k;
  while (k !== startState) {
    const d = k % 5;
    const cell = (k - d) / 5;
    const x = cell % gw;
    const y = Math.floor(cell / gw);
    cells.push({ x, y });
    k = prev.get(k);
  }
  cells.push({ x: sx, y: sy });
  cells.reverse();

  const pts = cells.map((c) => ({ x: c.x * step, y: c.y * step }));
  pts[0] = { x: start.x, y: start.y };
  pts[pts.length - 1] = { x: end.x, y: end.y };
  return simplify(pts);
}

export function simplify(pts) {
  const out = [];
  for (const p of pts) {
    const a = out[out.length - 1];
    if (a && Math.abs(a.x - p.x) < 0.01 && Math.abs(a.y - p.y) < 0.01) continue;
    out.push({ x: p.x, y: p.y });
    while (out.length >= 3) {
      const c = out[out.length - 1];
      const b = out[out.length - 2];
      const a2 = out[out.length - 3];
      const cross = (b.x - a2.x) * (c.y - b.y) - (b.y - a2.y) * (c.x - b.x);
      if (Math.abs(cross) < 0.01) out.splice(out.length - 2, 1);
      else break;
    }
  }
  return out;
}

export function segmentLength(pts) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return total;
}

export function longestSegment(pts) {
  let best = { i: 0, len: 0 };
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (len > best.len) best = { i, len };
  }
  return best;
}

export function pointAlong(pts, t) {
  const lens = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lens.push(len);
    total += len;
  }
  let want = total * t;
  for (let i = 0; i < lens.length; i++) {
    if (want <= lens[i]) {
      const r = lens[i] === 0 ? 0 : want / lens[i];
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * r,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * r,
        seg: i,
      };
    }
    want -= lens[i];
  }
  return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y, seg: lens.length - 1 };
}

export function pointsToPath(pts) {
  return pts.map(function(p) { return "M" + p.x + "," + p.y; }).join("L");
}

export function routePoints(a, sa, b, sb, pad = 0) {
  const ax = a.x; const ay = a.y;
  const bx = b.x; const by = b.y;
  const sx = (sa ?? "right") === "left" ? -1 : 1;
  const sy = (sb ?? "left") === "left" ? -1 : 1;
  const dx = bx - ax; const dy = by - ay;
  const len = Math.hypot(dx, dy);
  const nx = dx / len; const ny = dy / len;
  const d = pad || 0;
  return [
    { x: ax + nx * d * sx, y: ay + ny * d * sy },
    { x: bx - nx * d * sx, y: by - ny * d * sy }
  ];
}

export function rectOverlap(a, b, pad = 0) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + pad;
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + pad;
  return w > 0 && h > 0;
}