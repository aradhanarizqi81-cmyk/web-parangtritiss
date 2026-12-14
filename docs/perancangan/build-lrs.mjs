// Membangun gambar dan data laporan Logical Record Structure.
// Jalankan: node build-lrs.mjs
// DOCX dibuat oleh make-lrs-docx.py dari out/report-lrs-data.json.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

import { lrsIntegrated, LRS_W, LRS_H } from "./src/lrs.mjs";
import { TABLES, RELATIONS } from "./src/model.mjs";
import { REL_LABEL } from "./src/erd.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(path.resolve(__dirname, "../../frontend/node_modules/playwright"));

const OUT = path.join(__dirname, "out");
const IMG = path.join(OUT, "gambar");
fs.mkdirSync(IMG, { recursive: true });

const FK_RE = /^(\w+)\.(\w+)/;
const LOGICAL_FK = new Set(
  RELATIONS.filter((r) => /logis/i.test(r.fk ?? ""))
    .map((r) => FK_RE.exec(r.fk))
    .filter(Boolean)
    .map((m) => `${m[1]}.${m[2]}`)
);

const keyOf = (tableName, col) => {
  const parts = [];
  if (col.pk) parts.push("PK");
  if (col.fk) parts.push("FK");
  else if (LOGICAL_FK.has(`${tableName}.${col.name}`)) parts.push("FK*");
  if (col.uq) parts.push("U");
  return parts.length ? parts.join(", ") : "-";
};

const symbolOf = (label) => {
  if (label.includes("PK")) return "Nama tebal dan bergaris bawah";
  if (label.includes("FK*")) return "Badge FK*, garis putus-putus";
  if (label.includes("FK")) return "Badge FK, garis ke tabel induk";
  if (label.includes("U")) return "Badge U, nilai unik";
  return "Baris biasa";
};

const TABEL = TABLES.map((t) => ({
  name: t.name,
  label: t.label,
  desc: t.desc,
  note: t.note ?? "",
  columns: t.columns.map((col) => {
    const key = keyOf(t.name, col);
    return {
      name: col.name,
      type: col.type,
      key,
      nul: col.nul ? "ya" : "tidak",
      symbol: symbolOf(key),
      note: col.note ?? "",
    };
  }),
}));

const RELS = RELATIONS.map((r, i) => ({
  no: i + 1,
  name: REL_LABEL[i],
  from: r.from,
  to: r.to,
  card: r.card,
  fk: r.fk,
  line: /logis/i.test(r.fk) ? "putus-putus" : "penuh",
  note: r.note,
}));

const totalCols = TABEL.reduce((a, t) => a + t.columns.length, 0);
const countKey = (k) => TABEL.reduce((a, t) => a + t.columns.filter((c) => c.key.split(", ").includes(k)).length, 0);

const LEGEND = [
  ["Kotak", "Tabel", "Satu kotak mewakili satu tabel, nama tabel di kepala kotak"],
  ["Baris", "Kolom", "Satu baris memuat nama kolom dan tipe datanya"],
  ["PK", "Kunci primer", "Nama kolom tebal dan bergaris bawah"],
  ["FK", "Kunci asing", "Badge FK dan garis penghubung ke tabel induk"],
  ["FK*", "Kunci asing logis", "Badge FK*, garis putus-putus, tanpa constraint basis data"],
  ["U", "Kolom unik", "Nilai kolom tidak boleh ganda"],
  ["1 / N", "Kardinalitas", "Satu baris induk memiliki banyak baris anak"],
  ["1 / 1", "Kardinalitas", "Satu baris berpasangan tepat satu baris"],
];

const DATA = {
  title: "Logical Record Structure",
  subject: "Platform Pendaftaran dan Pengelolaan Data Kunjungan Wisatawan Pantai Parangtritis Berbasis Web",
  figure: {
    id: 3,
    file: "gambar-03-lrs.png",
    caption:
      "Logical Record Structure: 14 tabel dan 144 kolom dengan penanda kunci primer, kunci asing, kolom unik, serta garis relasi berkardinalitas 1:N dan 1:1. Ditempatkan pada lembar A3 agar seluruh nama kolom terbaca.",
  },
  legend: LEGEND,
  tables: TABEL,
  relations: RELS,
  summary: {
    tables: TABLES.length,
    columns: totalCols,
    pk: countKey("PK"),
    fk: countKey("FK"),
    logical: countKey("FK*"),
    unique: countKey("U"),
    oneToMany: RELATIONS.filter((r) => r.card === "1:N").length,
    oneToOne: RELATIONS.filter((r) => r.card === "1:1").length,
  },
};

// ------------------------------------------------------------------ gambar
const canvas = lrsIntegrated();
const svg = canvas.toString();
fs.writeFileSync(path.join(IMG, "gambar-03-lrs.svg"), svg, "utf8");

// Pemeriksaan geometri memakai data kanvas, bukan perkiraan.
const geometry = [];
const boxes = Object.values(canvas.layout.boxes);
for (const t of canvas.texts) {
  if (t.x < -0.5 || t.y < -0.5 || t.x + t.w > LRS_W + 0.5 || t.y + t.h > LRS_H + 0.5) {
    geometry.push({ kind: "teks-keluar", text: t.s, x: Math.round(t.x), y: Math.round(t.y) });
  }
}
for (let i = 0; i < canvas.texts.length; i++) {
  for (let j = i + 1; j < canvas.texts.length; j++) {
    const a = canvas.texts[i];
    const b = canvas.texts[j];
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (w > 1.2 && h > 1.2) geometry.push({ kind: "teks-tumpang", a: a.s, b: b.s, w: +w.toFixed(1), h: +h.toFixed(1) });
  }
}
for (const rel of canvas.layout.relations) {
  const pts = rel.pts;
  for (let s = 0; s < pts.length - 1; s++) {
    const p = pts[s];
    const q = pts[s + 1];
    const steps = Math.max(2, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 4));
    for (let k = 1; k < steps; k++) {
      const x = p.x + ((q.x - p.x) * k) / steps;
      const y = p.y + ((q.y - p.y) * k) / steps;
      for (const b of boxes) {
        if (x > b.x + 1.5 && x < b.x + b.w - 1.5 && y > b.y + 1.5 && y < b.y + b.h - 1.5) {
          geometry.push({ kind: "garis-tembus", rel: rel.from + "->" + rel.to, box: b.name });
        }
      }
    }
  }
}

// ------------------------------------------------------------------ png
const browser = await chromium.launch({ args: ["--force-color-profile=srgb"] });
const shot = await browser.newPage({ viewport: { width: LRS_W, height: LRS_H }, deviceScaleFactor: 3 });
await shot.setContent(
  `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}svg{display:block;width:${LRS_W}px;height:${LRS_H}px}</style></head><body>${svg}</body></html>`,
  { waitUntil: "load" }
);
await shot.evaluate(() => document.fonts.ready);
await shot.locator("svg").screenshot({ path: path.join(IMG, "gambar-03-lrs.png") });

const browserCheck = await shot.evaluate(() => {
  const svg = document.querySelector("svg");
  const vb = svg.viewBox.baseVal;
  const bad = [];
  svg.querySelectorAll("text").forEach((t) => {
    const b = t.getBBox();
    if (b.x < -1 || b.y < -1 || b.x + b.width > vb.width + 1 || b.y + b.height > vb.height + 1) {
      bad.push({ text: t.textContent, x: Math.round(b.x), y: Math.round(b.y) });
    }
  });
  return bad;
});
await browser.close();

fs.writeFileSync(path.join(OUT, "report-lrs-data.json"), JSON.stringify(DATA, null, 2), "utf8");

console.log("PNG   :", path.join(IMG, "gambar-03-lrs.png"));
console.log("Ukuran:", LRS_W + "x" + LRS_H, "rasio", (LRS_W / LRS_H).toFixed(3));
console.log("Tabel :", TABEL.length, "Kolom:", totalCols, "Relasi:", RELS.length);
console.log("Kunci :", JSON.stringify({ pk: DATA.summary.pk, fk: DATA.summary.fk, logis: DATA.summary.logical, unik: DATA.summary.unique }));
console.log("Geometri:", geometry.length, JSON.stringify(geometry.slice(0, 10)));
console.log("Teks keluar (browser):", browserCheck.length, browserCheck.slice(0, 5));
