// Membangun laporan ERD: preview.html, PDF, PNG, SVG, dan report-data.json.
// Jalankan: node build-erd.mjs
// DOCX dibuat oleh make-erd-docx.py dari report-data.json.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

import { erdIntegrated, REL_LABEL } from "./src/erd.mjs";
import { TABLES, RELATIONS, ERD_ATTRS } from "./src/model.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(path.resolve(__dirname, "../../frontend/node_modules/playwright"));

const OUT = path.join(__dirname, "out");
const IMG = path.join(OUT, "gambar");
fs.mkdirSync(IMG, { recursive: true });

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

// ------------------------------------------------------------------ data
const SYMBOLS = [
  ["Persegi panjang, garis penuh", "Entitas", "Satu tabel atau himpunan objek", "USERS, TRANSACTIONS, TICKETS"],
  ["Persegi panjang, garis ganda", "Entitas lemah", "Entitas yang bergantung pada entitas lain", "Tidak dipakai, semua entitas berdiri sendiri"],
  ["Elips, garis penuh", "Atribut", "Satu kolom biasa", "visitors.full_name, payments.amount"],
  ["Elips, nama digarisbawahi dan tebal", "Atribut kunci primer", "Kolom id pada setiap tabel", "users.id, tickets.id"],
  ["Elips, garis putus-putus", "Atribut kunci asing", "Kolom yang menyimpan kunci tabel lain", "transactions.user_id, visitors.transaction_id"],
  ["Elips, garis ganda", "Atribut multinilai", "Satu sel memuat banyak nilai", "Tidak dipakai, seluruh kolom sudah 1NF"],
  ["Elips putus-putus, nama bergaris bawah", "Atribut turunan", "Nilai hasil perhitungan", "Tidak dipakai, nilai dihitung aplikasi"],
  ["Belah ketupat, garis penuh", "Relasi", "Penghubung dua entitas", "memuat, menerbitkan, dibayar melalui"],
  ["Belah ketupat, garis ganda", "Relasi lemah", "Relasi milik entitas lemah", "Tidak dipakai"],
  ["Garis penuh, angka 1 dan N di ujung", "Relasi satu ke banyak", "Satu baris kiri memiliki banyak baris kanan", "transactions 1 : N visitors"],
  ["Garis penuh, angka 1 dan 1 di ujung", "Relasi satu ke satu", "Satu baris berpasangan tepat satu baris", "transactions 1 : 1 payments"],
  ["Garis putus-putus", "Relasi logis", "Hubungan tanpa foreign key di database", "promos - - - transactions lewat promo_id"],
];

const RELS = RELATIONS.map((r, i) => ({
  no: i + 1,
  name: REL_LABEL[i],
  from: r.from,
  to: r.to,
  card: r.card,
  fk: r.fk,
  line: r.fk.includes("logis") ? "putus-putus" : "penuh",
  note: r.note,
}));

const keyOf = (col) => {
  const parts = [];
  if (col.pk) parts.push("PK");
  if (col.fk) parts.push("FK -> " + col.fk);
  if (col.uq) parts.push("U");
  return parts.length ? parts.join(", ") : "-";
};

const symbolOf = (col) => {
  if (col.pk) return "Elips garis penuh, nama digarisbawahi tebal";
  if (col.fk && col.uq) return "Elips putus-putus (FK unik, relasi 1:1)";
  if (col.fk) return "Elips putus-putus (FK)";
  if (col.uq) return "Elips garis penuh, catatan U";
  return "Elips garis penuh";
};

const ENTITIES = TABLES.map((t) => {
  const drawn = new Set(ERD_ATTRS[t.name]);
  return {
    name: t.name,
    label: t.label,
    desc: t.desc,
    note: t.note ?? "",
    attrs: t.columns.map((col) => ({
      name: col.name,
      type: col.type,
      key: keyOf(col),
      nul: col.nul ? "ya" : "tidak",
      symbol: symbolOf(col),
      drawn: drawn.has(col.name) ? "ya" : "-",
      note: col.note ?? "",
    })),
  };
});

const totalCols = TABLES.reduce((a, t) => a + t.columns.length, 0);
const keysDrawn = ENTITIES.reduce((a, e) => a + e.attrs.filter((x) => x.drawn === "ya" && (x.key.includes("PK") || x.key.includes("FK"))).length, 0);

const FIGURES = [
  {
    id: 1,
    mode: "ringkas",
    file: "gambar-01-erd-kunci",
    caption:
      "ERD notasi Chen, versi kunci: 14 entitas dan 17 relasi dengan atribut kunci primer dan kunci asing saja. Digambar pada lembar A3 agar nama atribut tetap terbaca.",
  },
  {
    id: 2,
    mode: "penuh",
    file: "gambar-02-erd-lengkap",
    caption:
      "ERD notasi Chen, versi lengkap: seluruh atribut yang digambar pada diagram, termasuk atribut bukan kunci. Ditempatkan pada lembar A3 agar tetap terbaca.",
  },
];

const DATA = {
  title: "Data Lengkap Entity Relationship Diagram",
  subject: "Platform Pendaftaran dan Pengelolaan Data Kunjungan Wisatawan Pantai Parangtritis Berbasis Web",
  figures: FIGURES.map((f) => ({ id: f.id, file: f.file + ".png", caption: f.caption })),
  symbols: SYMBOLS,
  entities: ENTITIES,
  relations: RELS,
  summary: {
    entities: TABLES.length,
    relations: RELATIONS.length,
    oneToMany: RELATIONS.filter((r) => r.card === "1:N").length,
    oneToOne: RELATIONS.filter((r) => r.card === "1:1").length,
    logical: RELATIONS.filter((r) => r.fk.includes("logis")).length,
    columns: totalCols,
    keysDrawn,
  },
};

// ------------------------------------------------------------------ gambar
const rendered = [];
for (const f of FIGURES) {
  const canvas = erdIntegrated(f.mode);
  const svg = canvas.toString();
  fs.writeFileSync(path.join(IMG, f.file + ".svg"), svg, "utf8");
  rendered.push({ ...f, svg });
}

// ------------------------------------------------------------------ html
const CSS = `
@page { size: A4 portrait; margin: 22mm 20mm 20mm 25mm; }
@page a3land { size: A3 landscape; margin: 12mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; }
body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; color: #111; }
h1 { font-size: 14pt; margin: 0 0 4mm; break-after: avoid; }
h2 { font-size: 12pt; margin: 6mm 0 2.5mm; break-after: avoid; }
p { margin: 0 0 3.5mm; text-align: justify; }
p.noindent { text-indent: 0; }
.sheet { max-width: 210mm; margin: 0 auto; }
.sheet + .sheet { break-before: page; page-break-before: always; }
.sheet.a3land { page: a3land; max-width: none; }
.cover { min-height: 240mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.cover .kicker { font-size: 12pt; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 10mm; }
.cover h1 { font-size: 20pt; line-height: 1.4; max-width: 160mm; margin-bottom: 6mm; }
.cover .rule { width: 45mm; border-top: 1.5pt solid #111; margin: 6mm 0; }
.cover .sub { font-size: 13pt; font-weight: 700; max-width: 155mm; line-height: 1.5; }
.cover .meta { margin-top: 30mm; font-size: 12pt; line-height: 2; }
.cover .fill { display: inline-block; min-width: 65mm; border-bottom: 1pt dotted #111; }
table.tbl { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 9.5pt; line-height: 1.3; margin-bottom: 4mm; }
table.tbl th, table.tbl td { border: 0.6pt solid #374151; padding: 1.2mm 1.6mm; vertical-align: top; text-align: left; overflow-wrap: anywhere; }
table.tbl th { background: #e8eef3; font-weight: 700; }
td.c { text-align: center; }
td.mono, th.mono { font-family: Consolas, "Courier New", monospace; font-size: 8.6pt; }
.tbl-cap { font-size: 10.5pt; text-align: center; margin: 2mm 0 2.5mm; }
.tbl-cap b { font-weight: 700; }
.note { font-size: 10pt; color: #374151; }
figure { margin: 0; }
figure .canvas svg { width: 100%; height: auto; display: block; }
.sheet.a3land figure .canvas { height: 256mm; display: flex; align-items: center; justify-content: center; }
.sheet.a3land figure .canvas svg { width: auto; height: 100%; max-width: 100%; }
figcaption { font-size: 10.5pt; text-align: center; margin-top: 3mm; line-height: 1.35; }
figcaption b { font-weight: 700; }
@media screen {
  body { background: #e5e7eb; padding: 10mm 0; }
  .sheet { background: #fff; padding: 22mm 20mm 20mm 25mm; margin-bottom: 10mm; box-shadow: 0 2px 12px rgba(0,0,0,.25); }
  .sheet.a3land { width: 420mm; padding: 12mm; }
}
@media print {
  .sheet { padding: 0; }
}
`;

const table = (caption, headers, rows, widths = [], cls = []) => {
  const colgroup = widths.length ? "<colgroup>" + widths.map((w) => `<col style="width:${w}">`).join("") + "</colgroup>" : "";
  const head = headers.map((h, i) => `<th class="${cls[i] ?? ""}">${h}</th>`).join("");
  return (
    `<div class="tbl-cap"><b>${caption}</b></div>` +
    `<table class="tbl">${colgroup}<thead><tr>${head}</tr></thead><tbody>` +
    rows.map((r) => "<tr>" + r.map((cell, i) => `<td class="${cls[i] ?? ""}">${cell}</td>`).join("") + "</tr>").join("") +
    "</tbody></table>"
  );
};

const symbolRows = SYMBOLS.map((s, i) => [String(i + 1), esc(s[0]), esc(s[1]), esc(s[2]), s[3]]);

const entityRows = ENTITIES.map((e, i) => [
  String(i + 1),
  e.name,
  esc(e.desc),
  String(e.attrs.filter((a) => a.drawn === "ya").length),
  String(e.attrs.length),
]);

const relRows = RELS.map((r) => [String(r.no), esc(r.name), r.from, r.to, r.card, esc(r.fk), r.line, esc(r.note)]);

const attrSections = ENTITIES.map((e, i) => {
  const rows = e.attrs.map((a) => [a.name, esc(a.type), esc(a.key), a.nul, a.symbol, a.drawn, esc(a.note)]);
  return (
    `<h2>5.${i + 1} ${esc(e.name)} (${esc(e.label)})</h2>` +
    `<p class="note noindent">${esc(e.desc)}${e.note ? " " + esc(e.note) : ""}</p>` +
    table(
      `Tabel ${i + 4}. Atribut ${e.name}`,
      ["Kolom", "Tipe", "Kunci", "Boleh null", "Simbol di ERD", "Digambar", "Catatan"],
      rows,
      ["24%", "12%", "20%", "8%", "20%", "7%", "9%"],
      ["mono", "mono", "mono", "c"]
    )
  );
}).join("");

const figureSections = rendered
  .map(
    (f) => `
<section class="sheet a3land">
  <figure id="fig-${f.id}">
    <div class="canvas">${f.svg}</div>
    <figcaption><b>Gambar ${f.id}.</b> ${esc(f.caption)}</figcaption>
  </figure>
</section>`
  )
  .join("");

const HTML = `<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<title>${esc(DATA.title)} - Pantai Parangtritis</title>
<style>${CSS}</style></head>
<body>

<section class="sheet">
  <div class="cover">
    <div class="kicker">Perancangan Basis Data</div>
    <h1>DATA LENGKAP ENTITY RELATIONSHIP DIAGRAM</h1>
    <div class="rule"></div>
    <div class="sub">${esc(DATA.subject)}</div>
    <div class="meta">
      Disusun oleh: <span class="fill"></span><br>
      Program Studi: <span class="fill"></span><br>
      Tahun: 2026
    </div>
  </div>
</section>

<section class="sheet">
  <h1>1. Aturan Simbol</h1>
  <p class="noindent">Entity Relationship Diagram pada laporan ini memakai notasi Chen. Entitas digambar sebagai persegi panjang, atribut sebagai elips yang menempel pada entitasnya, dan relasi sebagai belah ketupat di antara dua entitas. Atribut kunci primer ditandai garis bawah dan huruf tebal, sedangkan atribut kunci asing memakai elips bergaris putus-putus. Angka kardinalitas ditulis di ujung garis, bukan di dalam belah ketupat.</p>
  ${table("Tabel 1. Simbol dan penggunaannya", ["No", "Bentuk", "Nama", "Dipakai untuk", "Contoh"], symbolRows, ["5%", "24%", "15%", "26%", "30%"], ["c"])}
  <p class="noindent">Seluruh isi diagram diturunkan dari skema basis data yang dipakai aplikasi, yaitu berkas migrasi pada folder <i>database/migrations</i>. Jumlah entitas ${DATA.summary.entities}, jumlah relasi ${DATA.summary.relations}, dan seluruh kolom berjumlah ${totalCols}.</p>
  <p class="noindent">Laporan ini memuat dua gambar ERD dengan data yang sama. Gambar 1 menampilkan versi kunci, yaitu hanya atribut kunci primer dan kunci asing. Gambar 2 menampilkan versi lengkap dengan seluruh atribut. Keduanya ditempatkan pada lembar A3 agar nama atribut tetap terbaca. Rincian tiap kolom juga dimuat pada Bab 5, sehingga tidak ada informasi yang hanya bergantung pada gambar.</p>
</section>
${figureSections}

<section class="sheet">
  <h1>2. Daftar Entitas</h1>
  <p class="noindent">Terdapat empat belas entitas. Kolom "Digambar" menunjukkan jumlah atribut yang tampil pada diagram, sedangkan "Kolom" menunjukkan jumlah kolom sebenarnya pada tabel.</p>
  ${table("Tabel 2. Entitas dan perannya", ["No", "Entitas", "Peran", "Digambar", "Kolom"], entityRows, ["5%", "20%", "60%", "7%", "8%"], ["c", "mono", "", "c", "c"])}

  <h1>3. Daftar Relasi</h1>
  <p class="noindent">Hubungan antarentitas diturunkan dari foreign key pada berkas migrasi. Relasi 1:1 muncul saat kolom foreign key diberi batasan unik. Relasi <i>promos</i> ke <i>transactions</i> hanya logis, tanpa constraint pada database, sehingga digambar putus-putus.</p>
  ${table("Tabel 3. Relasi dan kardinalitas", ["No", "Relasi", "Dari", "Ke", "Kard.", "Foreign key", "Garis", "Keterangan"], relRows, ["5%", "12%", "14%", "14%", "7%", "25%", "8%", "15%"], ["c"])}
</section>

<section class="sheet">
  <h1>4. Ringkasan Angka</h1>
  <p class="noindent">Rekapitulasi isi diagram dan tabel: ${DATA.summary.entities} entitas, ${DATA.summary.relations} relasi (${DATA.summary.oneToMany} berkardinalitas 1:N dan ${DATA.summary.oneToOne} berkardinalitas 1:1), ${DATA.summary.logical} relasi logis, ${totalCols} kolom, dan ${DATA.summary.keysDrawn} atribut kunci yang tampil pada Gambar 1.</p>

  <h1>5. Atribut Lengkap per Entitas</h1>
  <p class="noindent">Tabel berikut memuat seluruh kolom setiap tabel beserta tipe data, kunci, kebolehan kosong, dan simbol yang dipakai bila atribut tersebut digambar pada ERD. Kolom "Digambar" bertanda "ya" berarti atribut muncul pada Gambar 2.</p>
  ${attrSections}
</section>

<section class="sheet">
  <h1>6. Catatan Perancangan</h1>
  <p class="noindent"><b>Kunci primer.</b> Setiap tabel memakai kunci primer <i>id</i> bertipe <i>bigint auto increment</i>. Kunci ini tidak pernah berubah dan tidak memuat data pribadi.</p>
  <p class="noindent"><b>Relasi satu ke satu.</b> Tiga hubungan berkardinalitas 1:1 dijaga oleh indeks unik, yaitu <i>payments.transaction_id</i>, <i>transaction_checkins.transaction_id</i>, dan <i>tickets.visitor_id</i>. Batasan ini mencegah satu transaksi memiliki dua catatan pembayaran atau dua catatan check-in.</p>
  <p class="noindent"><b>Snapshot tarif dan promo.</b> Nilai tarif dan promo disalin ke <i>transactions</i> dan <i>transaction_vehicles</i> agar nominal transaksi historis tidak berubah ketika master tarif atau promo diperbarui.</p>
  <p class="noindent"><b>Relasi logis.</b> Kolom <i>transactions.promo_id</i> tidak diikat foreign key. Konsistensinya dijaga kode aplikasi dan oleh salinan nilai promo pada baris transaksi, sehingga pada diagram digambar putus-putus dengan catatan "FK logis".</p>
  <p class="noindent"><b>Tabel tanpa relasi.</b> <i>tariffs</i> dibaca oleh <i>PricingService</i> saat menghitung tarif, sedangkan <i>crowd_settings</i> hanya menyimpan ambang kepadatan. Keduanya tidak memiliki foreign key sehingga tidak terhubung garis relasi.</p>
  <p class="noindent"><b>Kardinalitas.</b> Sebanyak ${DATA.summary.oneToMany} relasi berkardinalitas 1:N dan ${DATA.summary.oneToOne} relasi berkardinalitas 1:1. Tiga relasi dari <i>users</i> ke <i>transactions</i> memakai kolom berbeda (<i>user_id</i>, <i>cashier_user_id</i>, <i>redeemed_by_user_id</i>), sehingga digambar sebagai tiga belah ketupat terpisah.</p>
</section>

</body></html>`;

fs.writeFileSync(path.join(OUT, "preview.html"), HTML, "utf8");
fs.writeFileSync(path.join(OUT, "report-data.json"), JSON.stringify(DATA, null, 2), "utf8");

// ------------------------------------------------------------------ pdf + png
const browser = await chromium.launch({ args: ["--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 3 });
await page.goto("file:///" + path.join(OUT, "preview.html").replace(/\\/g, "/"), { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);

for (const f of rendered) {
  // Render SVG tersendiri pada ukuran aslinya supaya berkas PNG tidak
  // menyisakan bidang kosong di kiri dan kanan seperti tangkapan elemen.
  const vb = f.svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const vw = Math.round(Number(vb[1]));
  const vh = Math.round(Number(vb[2]));
  const shot = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2.5 });
  await shot.setContent(
    `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}svg{display:block;width:${vw}px;height:${vh}px}</style></head><body>${f.svg}</body></html>`,
    { waitUntil: "load" }
  );
  await shot.evaluate(() => document.fonts.ready);
  await shot.locator("svg").screenshot({ path: path.join(IMG, f.file + ".png") });
  await shot.close();
}

const report = await page.evaluate(() => {
  const res = { overflowText: [], pageOverflow: [], figures: [] };
  document.querySelectorAll("figure").forEach((fig) => {
    const svg = fig.querySelector("svg");
    const vb = svg.viewBox.baseVal;
    let bad = 0;
    svg.querySelectorAll("text").forEach((t) => {
      const b = t.getBBox();
      if (b.x < -1 || b.y < -1 || b.x + b.width > vb.width + 1 || b.y + b.height > vb.height + 1) {
        bad++;
        if (res.overflowText.length < 5) res.overflowText.push({ text: t.textContent, box: [Math.round(b.x), Math.round(b.y)] });
      }
    });
    const box = fig.querySelector(".canvas").getBoundingClientRect();
    res.figures.push({ id: fig.id, w: Math.round(box.width), h: Math.round(box.height), textKeluar: bad, vb: [vb.width, vb.height] });
  });
  document.querySelectorAll(".sheet").forEach((sheet, i) => {
    if (sheet.scrollWidth > sheet.clientWidth + 2) {
      res.pageOverflow.push({ sheet: i + 1, scroll: sheet.scrollWidth, client: sheet.clientWidth });
    }
  });
  return res;
});

await page.emulateMedia({ media: "print" });
await page.pdf({ path: path.join(OUT, "preview.pdf"), printBackground: true, preferCSSPageSize: true });
await browser.close();

const pdf = fs.readFileSync(path.join(OUT, "preview.pdf")).toString("latin1");
const boxes = [...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/g)].map((m) => [Math.round(+m[1]), Math.round(+m[2])]);
const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;

console.log("PDF   :", path.join(OUT, "preview.pdf"));
console.log("Halaman:", pages, "MediaBox:", JSON.stringify(boxes));
for (const f of rendered) console.log("PNG   :", path.join(IMG, f.file + ".png"));
console.log("Gambar:", JSON.stringify(report.figures));
console.log("Teks keluar kanvas:", report.overflowText.length, report.overflowText);
console.log("Overflow horizontal:", report.pageOverflow.length, report.pageOverflow);
