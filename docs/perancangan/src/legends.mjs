// Gambar legenda: notasi ERD/LRS (Gambar 10) dan notasi flowchart (Gambar 11).

import { Canvas, INK, LINE, MUTED, FILL, FILL2, wrapText, textWidth } from "./svg.mjs";

function para(c, x, y, w, text, o = {}) {
  const size = o.size ?? 11.5;
  const lh = o.lh ?? 16;
  const lines = wrapText(text, w, size);
  lines.forEach((l, i) => c.text(x, y + i * lh, l, { size, color: o.color ?? "#374151", weight: o.weight ?? 400 }));
  return y + lines.length * lh;
}

function panel(c, x, y, w, h, title) {
  c.rect(x, y, w, h, { fill: "#ffffff", stroke: "#cbd5e1", sw: 1, rx: 4 });
  c.rect(x, y, w, 34, { fill: "#eef2f7", stroke: "none", rx: 4 });
  c.text(x + 14, y + 23, title, { size: 13, weight: 700 });
}

function miniTable(c, x, y, w) {
  const head = 32;
  const rows = [
    ["PK", "id", "bigint"],
    ["FK", "transaction_id", "bigint"],
    ["", "ticket_code", "varchar"],
    ["", "status", "varchar"],
  ];
  const rh = 26;
  c.rect(x, y, w, head + rows.length * rh, { fill: "#ffffff", stroke: INK, sw: 1.2, rx: 2 });
  c.rect(x, y, w, head, { fill: "#e8eef3", stroke: "none", rx: 2 });
  c.text(x + 10, y + 21, "TICKETS", { size: 12, weight: 700, ls: 0.4 });
  rows.forEach(([flag, name, type], i) => {
    const ry = y + head + i * rh;
    if (i % 2 === 1) c.rect(x + 1, ry, w - 2, rh, { fill: "#f8fafc", stroke: "none" });
    c.text(x + 10, ry + 18, flag, { size: 10, weight: 700 });
    c.text(x + 44, ry + 18, name, { size: 12, weight: flag === "PK" ? 700 : 400 });
    c.text(x + w - 10, ry + 18, type, { size: 11, color: MUTED, anchor: "end" });
  });
}

export function legendErdLrs() {
  const c = new Canvas(1200, 680);

  // ---------------- panel ERD ----------------
  panel(c, 24, 24, 552, 630, "Notasi Entity Relationship Diagram (Chen)");

  const x0 = 52;
  const sx = 96;
  let y = 104;
  const rowGap = 82;

  // entitas
  c.rect(x0, y - 23, 132, 46, { fill: FILL, stroke: INK, sw: 1.4, rx: 2 });
  c.text(x0 + 66, y + 4, "ENTITAS", { size: 12.5, weight: 700, anchor: "middle" });
  para(c, 224, y - 16, 320, "Entitas: himpunan objek yang datanya disimpan (direpresentasikan sebagai tabel).");

  y += rowGap;
  // atribut
  c.ellipse(sx, y, 58, 18, { fill: "#ffffff", stroke: "#9ca3af", sw: 1.1 });
  c.text(sx, y + 4, "atribut", { size: 12, anchor: "middle" });
  para(c, 224, y - 16, 320, "Atribut: properti entitas; ditampilkan sebagai elips.");

  y += rowGap;
  // PK
  c.ellipse(sx, y, 58, 18, { fill: "#ffffff", stroke: INK, sw: 1.2 });
  c.text(sx, y + 4, "id", { size: 12, anchor: "middle", weight: 700, underline: true });
  para(c, 224, y - 16, 320, "Atribut kunci (primary key): nama atribut diberi garis bawah dan dicetak tebal.");

  y += rowGap;
  // FK
  c.ellipse(sx, y, 58, 18, { fill: "#ffffff", stroke: "#374151", sw: 1.1, dash: "4 3" });
  c.text(sx, y + 4, "user_id", { size: 12, anchor: "middle" });
  para(c, 224, y - 16, 320, "Atribut foreign key: elips bergaris putus-putus.");

  y += rowGap;
  // relasi
  c.diamond(sx, y, 132, 48, { fill: FILL2 });
  c.text(sx, y + 4, "memiliki", { size: 10.5, anchor: "middle" });
  para(c, 224, y - 16, 320, "Relasi: belah ketupat yang menghubungkan dua entitas.");

  y += rowGap;
  // kardinalitas + garis logis
  c.line(sx - 60, y, sx + 60, y, { stroke: LINE, sw: 1.1 });
  c.text(sx - 50, y - 8, "1", { size: 11.5, weight: 700 });
  c.text(sx + 50, y - 8, "N", { size: 11.5, weight: 700 });
  para(c, 224, y - 10, 320, "Kardinalitas ditulis di kedua ujung garis relasi (1 dan N).");

  // ---------------- panel LRS ----------------
  panel(c, 600, 24, 576, 630, "Notasi Logical Record Structure (LRS)");

  miniTable(c, 626, 96, 320);

  let ry = 236;
  c.text(626, ry, "Keterangan isi tabel:", { size: 12, weight: 700 });
  ry += 20;
  ry = para(c, 626, ry + 6, 520, "PK = primary key, FK = foreign key, U = unique, null = boleh kosong. Nama kolom ditulis di dalam kotak tabel beserta tipe datanya.", { size: 11.5, lh: 17 });
  ry += 10;

  c.line(626, ry + 8, 746, ry + 8, { stroke: LINE, sw: 1.1 });
  c.text(760, ry + 12, "Garis penuh: relasi dengan foreign key", { size: 11.5, color: "#374151" });

  c.line(626, ry + 42, 746, ry + 42, { stroke: LINE, sw: 1.1, dash: "5 4" });
  c.text(760, ry + 46, "Garis putus-putus: relasi logis tanpa foreign key", { size: 11.5, color: "#374151" });

  ry += 82;
  c.text(626, ry, "Catatan tipe data:", { size: 12, weight: 700 });
  ry = para(c, 626, ry + 20, 520, "bigint = bilangan bulat 64 bit (kunci); int = bilangan bulat; smallint = bilangan bulat kecil; decimal(p,s) = bilangan desimal; varchar(n) = teks berbatas; text = teks panjang; date/datetime = tanggal dan waktu; boolean = benar/salah; json = objek JSON.", { size: 11, lh: 16 });
  ry += 8;
  para(c, 626, ry, 520, "Tanda U pada kolom berarti nilai kolom harus unik; tanda null berarti kolom boleh kosong.", { size: 11, lh: 16 });

  return c;
}

// ------------------------------ Gambar 11 ------------------------------

function legendRow(c, cx, cy, draw, title, desc) {
  draw(cx, cy);
  const w = cx < 300 ? 300 : 360;
  c.text(cx + 120, cy - 6, title, { size: 12, weight: 700 });
  para(c, cx + 120, cy + 12, w, desc, { size: 11, lh: 15 });
}

export function legendFlow() {
  const c = new Canvas(1200, 680);

  panel(c, 24, 24, 1152, 630, "Notasi Flowchart (Diagram Alur)");

  const leftX = 130;
  const rightX = 690;
  const rows = [110, 222, 334, 446, 558];

  legendRow(
    c,
    leftX,
    rows[0],
    (x, y) => {
      c.rect(x - 58, y - 20, 116, 40, { rx: 20, fill: FILL, stroke: INK, sw: 1.3 });
      c.text(x, y + 4, "Mulai", { size: 12, anchor: "middle" });
    },
    "Terminator",
    "Titik awal atau akhir dari suatu alur."
  );

  legendRow(
    c,
    leftX,
    rows[1],
    (x, y) => {
      c.rect(x - 58, y - 20, 116, 40, { fill: "#ffffff", stroke: INK, sw: 1.2 });
      c.text(x, y + 4, "proses", { size: 12, anchor: "middle" });
    },
    "Proses",
    "Aksi atau pengolahan data yang dilakukan sistem."
  );

  legendRow(
    c,
    leftX,
    rows[2],
    (x, y) => {
      c.diamond(x, y, 124, 52, { fill: "#ffffff" });
      c.text(x, y + 4, "keputusan?", { size: 10, anchor: "middle" });
    },
    "Keputusan",
    "Percabangan dengan jawaban ya atau tidak."
  );

  legendRow(
    c,
    leftX,
    rows[3],
    (x, y) => {
      c.polygon(
        [
          [x - 40, y - 18],
          [x + 58, y - 18],
          [x + 40, y + 18],
          [x - 58, y + 18],
        ],
        { fill: "#ffffff" }
      );
      c.text(x, y + 4, "data", { size: 11, anchor: "middle" });
    },
    "Data",
    "Masukan atau keluaran data, termasuk tabel basis data."
  );

  legendRow(
    c,
    leftX,
    rows[4],
    (x, y) => {
      c.line(x - 56, y, x + 34, y, { stroke: LINE, sw: 1.3, arrow: true });
    },
    "Garis alur",
    "Arah perpindahan dari satu langkah ke langkah berikutnya."
  );

  legendRow(
    c,
    rightX,
    rows[0],
    (x, y) => {
      c.rect(x - 58, y - 20, 116, 40, { fill: "#ffffff", stroke: INK, sw: 1.2, dash: "5 4" });
      c.text(x, y + 4, "catatan", { size: 11, anchor: "middle" });
    },
    "Anotasi",
    "Keterangan tambahan, umumnya dihubungkan dengan garis putus-putus."
  );

  legendRow(
    c,
    rightX,
    rows[1],
    (x, y) => {
      c.text(x - 50, y + 4, "ya", { size: 11, weight: 700 });
      c.text(x + 44, y + 4, "tidak", { size: 11, weight: 700 });
      c.line(x - 22, y, x + 12, y, { stroke: LINE, sw: 1.2, arrow: true });
    },
    "Label percabangan",
    "Menandai jawaban pada setiap jalur keluaran keputusan."
  );

  legendRow(
    c,
    rightX,
    rows[2],
    (x, y) => {
      c.rect(x - 58, y - 18, 116, 36, { fill: "#ffffff", stroke: INK, sw: 1.2 });
    },
    "Subproses",
    "Kotak proses dapat memuat rujukan ke diagram lain, misalnya “(Gambar 14)”."
  );

  return c;
}
