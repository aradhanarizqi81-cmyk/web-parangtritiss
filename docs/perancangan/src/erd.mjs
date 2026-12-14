// ERD notasi Chen terintegrasi, digambar dari src/model.mjs.
// Dua mode:
//   "penuh"   -> 14 entitas dengan seluruh atribut ERD_ATTRS, untuk lembar A3
//   "ringkas" -> 14 entitas hanya kunci primer dan kunci asing, untuk lembar A4
// Garis relasi dirutekan dengan A* (route.mjs) agar tidak menembus kotak
// maupun elips. Belah ketupat diletakkan di titik garis yang paling lapang.

import { Canvas, INK, LINE, MUTED, FILL, FILL2, textWidth, wrapText, clipRayEllipse, clipRayRect } from "./svg.mjs";
import { route, pointAlong } from "./route.mjs";
import { byName, ERD_ATTRS, RELATIONS, columnsOf } from "./model.mjs";

const MODES = {
  penuh: {
    W: 2100,
    H: 1750,
    COLS: 2,
    ROWS: 7,
    BOX_W: 230,
    BOX_H: 50,
    ATTR_W: 240,
    ATTR_H: 32,
    PITCH: 36,
    ATTR_GAP: 12,
    DIA_W: 98,
    DIA_H: 42,
    FONT_BOX: 12,
    FONT_ATTR: 10.5,
    FONT_DIA: 8.8,
    FONT_CARD: 12,
    PORT_V: 98,
    PORT_H: 16,
    keysOnly: false,
    GRID: {
      users: [0, 0],
      promos: [1, 0],
      transactions: [0, 1],
      payments: [1, 1],
      visitors: [0, 2],
      transaction_checkins: [1, 2],
      tickets: [0, 3],
      ticket_facility_entitlements: [1, 3],
      facilities: [0, 4],
      transaction_vehicles: [1, 4],
      vehicle_types: [0, 5],
      audit_logs: [1, 5],
      tariffs: [0, 6],
      crowd_settings: [1, 6],
    },
  },
  ringkas: {
    W: 1520,
    H: 1660,
    COLS: 2,
    ROWS: 7,
    BOX_W: 250,
    BOX_H: 60,
    ATTR_W: 152,
    ATTR_H: 34,
    PITCH: 40,
    ATTR_GAP: 12,
    DIA_W: 124,
    DIA_H: 50,
    FONT_BOX: 20,
    FONT_ATTR: 16.5,
    FONT_DIA: 15,
    FONT_CARD: 17,
    PORT_V: 90,
    PORT_H: 18,
    keysOnly: true,
    GRID: {
      users: [0, 0],
      promos: [1, 0],
      transactions: [0, 1],
      payments: [1, 1],
      visitors: [0, 2],
      transaction_checkins: [1, 2],
      tickets: [0, 3],
      ticket_facility_entitlements: [1, 3],
      facilities: [0, 4],
      transaction_vehicles: [1, 4],
      vehicle_types: [0, 5],
      audit_logs: [1, 5],
      tariffs: [0, 6],
      crowd_settings: [1, 6],
    },
  },
};

// Nama belah ketupat, urut sesuai RELATIONS pada model.mjs.
export const REL_LABEL = [
  "membuat",
  "mencatat",
  "menukarkan",
  "menerima",
  "memvalidasi",
  "melakukan",
  "mengklaim",
  "memuat",
  "menerbitkan",
  "dibayar melalui",
  "melakukan check-in",
  "memiliki",
  "mendapat",
  "digunakan pada",
  "memperoleh",
  "diberikan pada",
  "memberi diskon",
];

function shrink(s, size, maxW, weight) {
  let fs = size;
  while (fs > 7 && textWidth(s, fs, weight >= 600) > maxW) fs -= 0.5;
  return fs;
}

export function erdIntegrated(mode = "penuh") {
  const cfg = MODES[mode];
  if (!cfg) throw new Error("Mode ERD tidak dikenal: " + mode);

  const { W, H, COLS, ROWS, BOX_W, BOX_H, ATTR_W, ATTR_H, PITCH, ATTR_GAP } = cfg;
  const { DIA_W, DIA_H, FONT_BOX, FONT_ATTR, FONT_DIA, FONT_CARD, PORT_V, PORT_H } = cfg;
  const CELL_W = W / COLS;
  const CELL_H = H / ROWS;

  const c = new Canvas(W, H);
  const boxes = {};
  const ellipses = [];

  // ------------------------------------------------ entitas
  for (const [name, [col, row]] of Object.entries(cfg.GRID)) {
    const cx = CELL_W * (col + 0.5);
    const cy = CELL_H * (row + 0.5);
    const t = byName[name];
    const box = { x: cx - BOX_W / 2, y: cy - BOX_H / 2, w: BOX_W, h: BOX_H, cx, cy };
    boxes[name] = box;

    c.rect(box.x, box.y, BOX_W, BOX_H, { rx: 3, fill: FILL, stroke: INK, sw: 1.6 });
    const fs = shrink(t.label, FONT_BOX, BOX_W - 18, 700);
    c.text(cx, cy + FONT_BOX * 0.36, t.label, { size: fs, weight: 700, anchor: "middle", color: INK, ls: 0.3 });

    // atribut: dua sisi pada mode penuh, satu sisi pada mode ringkas
    let attrs = columnsOf(name, ERD_ATTRS[name]);
    if (cfg.keysOnly) attrs = attrs.filter((a) => a.pk || a.fk);
    const half = Math.ceil(attrs.length / 2);
    const groups =
      cfg.attrSide === "right"
        ? [["right", attrs]]
        : [["left", attrs.slice(0, half)], ["right", attrs.slice(half)]];
    for (const [side, list] of groups) {
      list.forEach((a, i) => {
        const ax = side === "left" ? cx - BOX_W / 2 - ATTR_GAP - ATTR_W / 2 : cx + BOX_W / 2 + ATTR_GAP + ATTR_W / 2;
        const ay = cy + (i - (list.length - 1) / 2) * PITCH;
        ellipses.push({ cx: ax, cy: ay, rx: ATTR_W / 2, ry: ATTR_H / 2 });

        c.ellipse(ax, ay, ATTR_W / 2, ATTR_H / 2, {
          fill: "#ffffff",
          stroke: a.fk ? MUTED : a.pk ? INK : "#9ca3af",
          sw: a.pk ? 1.5 : 1.1,
          dash: a.fk ? "5 3" : "",
        });
        const fsA = shrink(a.name, FONT_ATTR, ATTR_W - 20, a.pk ? 700 : 400);
        c.text(ax, ay + fsA * 0.36, a.name, {
          size: fsA,
          anchor: "middle",
          weight: a.pk ? 700 : 400,
          underline: a.pk,
        });

        const dx = cx - ax;
        const dy = cy - ay;
        const len = Math.hypot(dx, dy) || 1;
        const p1 = clipRayEllipse(ax, ay, dx / len, dy / len, ATTR_W / 2, ATTR_H / 2);
        const p2 = clipRayRect(cx, cy, -dx / len, -dy / len, BOX_W, BOX_H);
        c.line(p1.x, p1.y, p2.x, p2.y, { stroke: "#b6bec7", sw: 0.9 });
      });
    }
  }

  // ------------------------------------------------ relasi
  const obstacles = [
    ...Object.values(boxes).map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h })),
    ...ellipses.map((e) => ({ x: e.cx - e.rx, y: e.cy - e.ry, w: e.rx * 2, h: e.ry * 2 })),
  ];

  const list = RELATIONS.map((rel, i) => ({ ...rel, label: REL_LABEL[i] }));

  const groupCount = {};
  for (const rel of list) {
    const key = rel.from + "->" + rel.to;
    groupCount[key] = (groupCount[key] ?? 0) + 1;
  }

  // Sisi keluar/masuk tiap relasi, lalu sebar titiknya agar garis tidak menumpuk.
  const ports = list.map((rel) => sidesOf(boxes[rel.from], boxes[rel.to]));
  const portCount = {};
  for (const p of ports) {
    portCount[p.sa] = (portCount[p.sa] ?? 0) + 1;
    portCount[p.sb] = (portCount[p.sb] ?? 0) + 1;
  }
  const portSeen = {};

  const seen = {};
  const drawn = list.map((rel, i) => {
    const key = rel.from + "->" + rel.to;
    const idx = (seen[key] = (seen[key] ?? -1) + 1);
    const { sa, sb } = ports[i];
    const pa = portOffset(sa, portSeen, portCount, PORT_V, PORT_H);
    const pb = portOffset(sb, portSeen, portCount, PORT_V, PORT_H);

    const n = groupCount[key];
    // Relasi dengan pasangan entitas sama diberi posisi belah ketupat
    // berurutan supaya tidak saling menimpa.
    const pref = n > 1 ? 0.5 + (idx - (n - 1) / 2) * 0.34 : 0.5;

    const pts = drawRelation(c, boxes[rel.from], boxes[rel.to], obstacles, rel.fk.includes("logis"), sa, sb, pa, pb);
    return { label: rel.label, pts, card: rel.card, dashed: rel.fk.includes("logis"), pref, pa, pb };
  });

  placeDiamonds(c, drawn, obstacles, { W, H, DIA_W, DIA_H, FONT_DIA });
  for (const rel of drawn) drawCardinals(c, rel, FONT_CARD);
  c.layout = { boxes, ellipses, relations: drawn, W, H };
  return c;
}

function sidesOf(a, b) {
  const dx = Math.abs(a.cx - b.cx);
  const dy = Math.abs(a.cy - b.cy);
  if (dx > dy * 1.2) {
    return a.cx < b.cx ? { sa: "right", sb: "left" } : { sa: "left", sb: "right" };
  }
  return b.cy > a.cy ? { sa: "bottom", sb: "top" } : { sa: "top", sb: "bottom" };
}

function portOffset(side, seen, counts, portV, portH) {
  const n = counts[side] ?? 0;
  const i = (seen[side] = (seen[side] ?? -1) + 1);
  if (n < 2) return { off: 0, i, n };
  const horizontal = side === "left" || side === "right";
  const edge = horizontal ? 50 : 230;
  const spacing = Math.min(horizontal ? portH : portV, (edge - 30) / (n - 1));
  return { off: (i - (n - 1) / 2) * spacing, i, n };
}

function portPoint(box, side, off) {
  if (side === "bottom") return { x: box.cx + off, y: box.y + box.h };
  if (side === "top") return { x: box.cx + off, y: box.y };
  if (side === "right") return { x: box.x + box.w, y: box.cy + off };
  return { x: box.x, y: box.cy + off };
}

function outward(side, gap) {
  if (side === "bottom") return { x: 0, y: gap };
  if (side === "top") return { x: 0, y: -gap };
  if (side === "right") return { x: gap, y: 0 };
  return { x: -gap, y: 0 };
}

function drawRelation(c, a, b, obstacles, dashed, sa, sb, pa, pb) {
  const { W, H } = c;
  const sideA = portPoint(a, sa, pa.off);
  const sideB = portPoint(b, sb, pb.off);
  const gap = 20;
  const oa = outward(sa, gap);
  const ob = outward(sb, gap);
  const start = { x: sideA.x + oa.x, y: sideA.y + oa.y };
  const end = { x: sideB.x + ob.x, y: sideB.y + ob.y };

  let mid = route(start, end, obstacles, { w: W, h: H, step: 8, margin: 7, turn: 6 });
  if (!mid || mid.length < 2) {
    mid = [start, { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }, end];
  }
  const pts = [sideA, ...mid, sideB];

  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  c.path(d, { stroke: dashed ? "#6b7280" : LINE, sw: 1.15, dash: dashed ? "6 4" : "" });

  return pts;
}

function pathLen(pts) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return total;
}

const PAD = 7;

function boxOf(p, diaW, diaH) {
  return { x: p.x - diaW / 2, y: p.y - diaH / 2, w: diaW, h: diaH };
}

function overlaps(a, b, pad = 0) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + pad;
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + pad;
  return w > 0 && h > 0;
}

function gapTo(a, b) {
  const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), 0);
  const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h), 0);
  return Math.hypot(dx, dy);
}

function candidates(rel, obstacles, { W, H, DIA_W, DIA_H }) {
  const total = pathLen(rel.pts);
  const out = [];
  for (let s = 0; s <= total; s += 4) {
    const t = total ? s / total : 0.5;
    if (t < 0.04 || t > 0.96) continue;
    const p = pointAlong(rel.pts, t);
    const r = boxOf(p, DIA_W, DIA_H);
    if (r.x < 8 || r.y < 8 || r.x + r.w > W - 8 || r.y + r.h > H - 8) continue;
    if (obstacles.some((o) => overlaps(r, o, PAD))) continue;
    out.push({ p, r, t });
  }
  return out;
}

function placeDiamonds(c, relations, obstacles, cfg) {
  const { DIA_W, DIA_H, FONT_DIA } = cfg;
  const plans = relations.map((rel, i) => ({ rel, i, list: candidates(rel, obstacles, cfg) }));
  // relasi dengan pilihan tempat paling sedikit didahulukan
  const order = [...plans].sort((a, b) => a.list.length - b.list.length || a.i - b.i);
  const placed = [];

  for (const plan of order) {
    const rel = plan.rel;
    let best = null;
    for (const cand of plan.list) {
      const near = placed.length ? Math.min(...placed.map((o) => gapTo(cand.r, o))) : 400;
      if (near < 6) continue;
      const score = Math.min(near, 60) * 3 - Math.abs(cand.t - rel.pref) * 400;
      if (!best || score > best.score) best = { ...cand, score };
    }
    if (!best) {
      for (const cand of plan.list) {
        const near = placed.length ? Math.min(...placed.map((o) => gapTo(cand.r, o))) : 400;
        const score = Math.min(near, 60) * 3 - Math.abs(cand.t - rel.pref) * 400;
        if (!best || score > best.score) best = { ...cand, score };
      }
    }
    if (!best) {
      const p = pointAlong(rel.pts, 0.5);
      best = { p, r: boxOf(p, DIA_W, DIA_H), t: 0.5 };
      rel.fallback = true;
    }

    const { p, r } = best;
    placed.push(r);
    rel.diamond = r;
    rel.diamondCenter = p;
    rel.diamondAt = best.t ?? null;

    c.diamond(p.x, p.y, DIA_W, DIA_H, { fill: FILL2, stroke: INK, sw: 1.3 });
    const lines = wrapText(rel.label, DIA_W * 0.7, FONT_DIA);
    c.block(p.x, p.y, lines, { size: FONT_DIA, lh: FONT_DIA * 1.14, weight: 400, color: INK });
  }
}

// Angka kardinalitas digambar setelah semua bentuk selesai, lalu digeser
// sepanjang garis sampai tidak menimpa teks lain.
function drawCardinals(c, rel, size) {
  const total = Math.max(1, pathLen(rel.pts));
  const first = rel.card === "1:1" ? ["1", "1"] : ["1", "N"];

  for (const [end, val] of [["start", first[0]], ["end", first[1]]]) {
    const port = end === "start" ? rel.pa : rel.pb;
    const base = (26 + port.i * 20) / total;
    let placed = null;
    for (const extra of [0, 10, -10, 20, -20, 32, -32, 46, -46, 60, -60, 76, -76, 94, -94]) {
      const along = end === "start" ? base + extra / total : 1 - base - extra / total;
      if (along < 0.03 || along > 0.97) continue;
      const p = pointAlong(rel.pts, along);
      const tw = textWidth(val, size, true);
      const box = { x: p.x - tw / 2 - 2, y: p.y - size, w: tw + 4, h: size * 1.4 };
      if (c.texts.some((t) => overlaps(box, t, 1))) continue;
      placed = p;
      break;
    }
    if (!placed) placed = pointAlong(rel.pts, end === "start" ? base : 1 - base);
    c.text(placed.x, placed.y + size * 0.36, val, { size, weight: 700, halo: true, anchor: "middle" });
  }
}
