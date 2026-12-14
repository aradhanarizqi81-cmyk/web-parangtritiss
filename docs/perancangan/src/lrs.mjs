// Logical Record Structure (LRS) terintegrasi.
// Seluruh tabel digambar sebagai kotak berisi semua kolom, lengkap dengan
// penanda PK, FK, FK logis, dan U. Garis penghubung masuk ke baris kunci
// asing sehingga arah hubungan terbaca tanpa daftar relasi terpisah.

import { Canvas, INK, MUTED, LINE, textWidth } from "./svg.mjs";
import { byName, RELATIONS } from "./model.mjs";

export const LRS_W = 1660;
export const LRS_H = 1060;

const MARGIN = 24;
const BOX_W = 358;
const GAP_X = 60;
const TOP = 26;
const HEAD_H = 30;
const ROW_H = 19;
const PAD_B = 7;
const GAP_Y = 24;

const COL_X = [
  MARGIN,
  MARGIN + BOX_W + GAP_X,
  MARGIN + 2 * (BOX_W + GAP_X),
  MARGIN + 3 * (BOX_W + GAP_X),
];

// Tabel yang berelasi diletakkan berdekatan. users dan payments berada di
// lajur yang sama supaya garis dari users tidak menyeberangi transactions.
const COLUMNS = [
  ["users", "audit_logs", "payments", "transaction_checkins"],
  ["transactions", "tariffs"],
  ["visitors", "tickets", "ticket_facility_entitlements", "facilities"],
  ["transaction_vehicles", "vehicle_types", "promos", "crowd_settings"],
];

const BADGE_FK = "#7c3f00";
const RULE = "#e2e8f0";
const LOGICAL = "#6b7280";

const FK_RE = /^(\w+)\.(\w+)/;

function fkOf(rel) {
  const m = FK_RE.exec(rel.fk ?? "");
  return m ? { table: m[1], column: m[2] } : null;
}

// Kunci asing logis: ada di RELATIONS tetapi tidak diikat constraint.
const LOGICAL_FK = new Set(
  RELATIONS.filter((r) => /logis/i.test(r.fk ?? ""))
    .map((r) => fkOf(r))
    .filter(Boolean)
    .map((f) => `${f.table}.${f.column}`)
);

function boxHeight(table) {
  return HEAD_H + table.columns.length * ROW_H + PAD_B;
}

function layout() {
  const boxes = {};
  COLUMNS.forEach((list, ci) => {
    let y = TOP;
    list.forEach((name, idx) => {
      const table = byName[name];
      const h = boxHeight(table);
      boxes[name] = { name, table, ci, idx, x: COL_X[ci], y, w: BOX_W, h };
      y += h + GAP_Y;
    });
  });
  return boxes;
}

function rowY(box, columnName) {
  const i = box.table.columns.findIndex((c) => c.name === columnName);
  if (i < 0) return null;
  return box.y + HEAD_H + i * ROW_H + ROW_H / 2;
}

function drawTable(c, box) {
  const { table, x, y, w, h } = box;

  c.rect(x, y, w, h, { fill: "#ffffff", stroke: INK, sw: 1.4 });
  c.rect(x, y, w, HEAD_H, { fill: "#e8eef3", stroke: INK, sw: 1.4 });
  c.line(x, y + HEAD_H, x + w, y + HEAD_H, { stroke: INK, sw: 1.4 });

  c.text(x + 10, y + 19, table.name, { size: 13.5, weight: 700, color: INK });
  c.text(x + w - 10, y + 19, table.columns.length + " kolom", {
    size: 9.5,
    anchor: "end",
    color: MUTED,
  });

  table.columns.forEach((col, i) => {
    const ry = y + HEAD_H + i * ROW_H;
    if (i > 0) c.line(x + 8, ry, x + w - 8, ry, { stroke: RULE, sw: 0.8 });

    const base = ry + ROW_H / 2 + 5;
    const logical = !col.fk && LOGICAL_FK.has(`${table.name}.${col.name}`);

    c.text(x + 11, base, col.name, {
      size: 12.5,
      weight: col.pk ? 700 : 400,
      underline: !!col.pk,
      color: col.fk || logical ? "#1f2937" : INK,
    });

    c.text(x + w - 58 - textWidth(col.type, 10.5), base, col.type, {
      size: 10.5,
      color: MUTED,
    });

    const badges = [];
    if (col.pk) badges.push("PK");
    if (col.fk) badges.push("FK");
    else if (logical) badges.push("FK*");
    if (col.uq) badges.push("U");

    if (badges.length) {
      const isKey = col.pk || col.fk || logical;
      c.text(x + w - 10, base, badges.join(" "), {
        size: 9.5,
        weight: isKey ? 700 : 400,
        anchor: "end",
        color: col.pk ? INK : col.fk ? BADGE_FK : logical ? LOGICAL : MUTED,
      });
    }
  });
}

// ------------------------------------------------------------------ rute
function makeRouter(boxes) {
  const used = new Map();
  let corridor = 0;

  const gapLane = (gap) => {
    const k = used.get("g" + gap) ?? 0;
    used.set("g" + gap, k + 1);
    return COL_X[gap] + BOX_W + 8 + (k % 8) * 6;
  };

  const nextCorridor = () => {
    const y = 6 + (corridor % 3) * 6;
    corridor += 1;
    return y;
  };

  function build(rel) {
    const a = boxes[rel.from];
    const b = boxes[rel.to];
    const fk = fkOf(rel);
    const ty = (fk && rowY(b, fk.column)) ?? b.y + b.h / 2;
    const sy = rowY(a, "id") ?? a.y + a.h / 2;

    const labels = [];
    const startLabel = "1";
    const endLabel = rel.card === "1:1" ? "1" : "N";

    if (a.ci === b.ci) {
      if (Math.abs(a.idx - b.idx) === 1) {
        const upper = a.idx < b.idx ? a : b;
        const lower = a.idx < b.idx ? b : a;
        const k = used.get("adj" + upper.name) ?? 0;
        used.set("adj" + upper.name, k + 1);
        const x = upper.x + 96 + (k % 4) * 46;
        const pts = [
          { x, y: upper.y + upper.h },
          { x, y: lower.y },
        ];
        const topValue = upper.name === rel.from ? startLabel : endLabel;
        const bottomValue = lower.name === rel.from ? startLabel : endLabel;
        labels.push({ p: pts[0], next: pts[1], text: topValue });
        labels.push({ p: pts[1], next: pts[0], text: bottomValue });
        return { pts, labels };
      }

      // Dua kotak di lajur yang sama tetapi tidak bersebelahan: jalur di
      // luar lajur, lalu masuk ke baris kunci asing.
      const k = used.get("side" + a.ci) ?? 0;
      used.set("side" + a.ci, k + 1);
      const left = a.ci === 0;
      const lane = left ? a.x - 9 - (k % 2) * 6 : a.x + a.w + 9 + (k % 2) * 6;
      const px = left ? a.x : a.x + a.w;
      const qx = left ? b.x : b.x + b.w;
      const pts = [
        { x: px, y: sy },
        { x: lane, y: sy },
        { x: lane, y: ty },
        { x: qx, y: ty },
      ];
      labels.push({ p: pts[0], next: pts[1], text: startLabel });
      labels.push({ p: pts[3], next: pts[2], text: endLabel });
      return { pts, labels, sourceKey: rel.from + ":" + (left ? "L" : "R") };
    }

    if (Math.abs(a.ci - b.ci) === 1) {
      const right = b.ci > a.ci;
      const gap = right ? a.ci : a.ci - 1;
      const lane = gapLane(gap);
      const pts = [
        { x: right ? a.x + a.w : a.x, y: sy },
        { x: lane, y: sy },
        { x: lane, y: ty },
        { x: right ? b.x : b.x + b.w, y: ty },
      ];
      labels.push({ p: pts[0], next: pts[1], text: startLabel });
      labels.push({ p: pts[3], next: pts[2], text: endLabel });
      return { pts, labels, sourceKey: rel.from + ":" + (right ? "R" : "L") };
    }

    // Lajur melompati satu kolom: naik ke koridor atas, menyusuri koridor,
    // lalu turun di celah sebelah tabel tujuan.
    const right = b.ci > a.ci;
    const srcGap = right ? a.ci : a.ci - 1;
    const tgtGap = right ? b.ci - 1 : b.ci;
    const srcLane = gapLane(srcGap);
    const tgtLane = gapLane(tgtGap);
    const cy = nextCorridor();

    const pts = [
      { x: right ? a.x + a.w : a.x, y: sy },
      { x: srcLane, y: sy },
      { x: srcLane, y: cy },
      { x: tgtLane, y: cy },
      { x: tgtLane, y: ty },
      { x: right ? b.x : b.x + b.w, y: ty },
    ];
    labels.push({ p: pts[0], next: pts[1], text: startLabel });
    labels.push({ p: pts[5], next: pts[4], text: endLabel });
    return { pts, labels, sourceKey: rel.from + ":" + (right ? "R" : "L") };
  }

  return { build };
}

function labelSpot(tip, next) {
  const dx = next.x - tip.x;
  const dy = next.y - tip.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return { x: tip.x + ux * 12 - uy * 8, y: tip.y + uy * 12 + ux * 8 };
}

function drawRelation(c, rel, route, placedSources) {
  const dashed = /logis/i.test(rel.fk ?? "");
  const d = route.pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  c.path(d, { stroke: dashed ? LOGICAL : LINE, sw: 1.3, dash: dashed ? "7 4" : "" });

  route.labels.forEach((lb, i) => {
    // Beberapa relasi berangkat dari baris id yang sama. Satu angka 1 cukup
    // untuk seluruh berkas garis yang berangkat dari titik itu.
    if (i === 0 && route.sourceKey) {
      if (placedSources.has(route.sourceKey)) return;
      placedSources.add(route.sourceKey);
    }
    const spot = labelSpot(lb.p, lb.next);
    c.text(spot.x, spot.y, lb.text, {
      size: 12,
      weight: 700,
      anchor: "middle",
      halo: true,
      color: dashed ? LOGICAL : INK,
    });
  });

  c.addEdge(route.pts, rel.from, rel.to);
}

function drawLegend(c, x, y) {
  c.text(x, y, "Keterangan", { size: 13, weight: 700 });
  const rows = [
    ["PK", INK, "kolom kunci primer, nama bergaris bawah"],
    ["FK", BADGE_FK, "kunci asing berconstraint basis data"],
    ["FK*", LOGICAL, "kunci asing logis tanpa constraint"],
    ["U", MUTED, "kolom bernilai unik"],
    ["1 / N", INK, "satu baris induk ke banyak baris anak"],
    ["1 / 1", INK, "satu baris berpasangan tepat satu baris"],
  ];

  rows.forEach(([tag, color, text], i) => {
    const ly = y + 24 + i * 18;
    c.text(x, ly, tag, { size: 10.5, weight: 700, color });
    c.text(x + 52, ly, text, { size: 10.5, color: INK });
  });

  const ly = y + 24 + rows.length * 18;
  c.line(x, ly - 3, x + 44, ly - 3, { stroke: LOGICAL, sw: 1.3, dash: "7 4" });
  c.text(x + 52, ly, "relasi logis (promos ke transactions)", { size: 10.5, color: INK });
}

export function lrsIntegrated() {
  const c = new Canvas(LRS_W, LRS_H, { bg: "#ffffff" });
  const boxes = layout();

  for (const name of Object.keys(boxes)) drawTable(c, boxes[name]);

  const router = makeRouter(boxes);
  const relations = [];
  const placedSources = new Set();
  for (const rel of RELATIONS) {
    const route = router.build(rel);
    drawRelation(c, rel, route, placedSources);
    relations.push({ ...rel, pts: route.pts });
  }

  drawLegend(c, COL_X[1], 808);

  c.layout = { boxes, relations, W: LRS_W, H: LRS_H };
  return c;
}
