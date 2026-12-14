// Flowchart alur sistem. Semua diagram memakai kanvas 1200x680 agar
// skala cetak konsisten dengan ERD dan LRS.

import { Canvas, INK, LINE, MUTED, FILL, FILL2, textWidth, wrapText, port } from "./svg.mjs";
import { route, pointAlong, pointsToPath, routePoints } from "./route.mjs";

const FS = 12;
const LH = 15;

function node(c, kind, x, y, w, h, label, o = {}) {
  const cx = x + w / 2;
  const cy = y + h / 2;

  if (kind === "term") {
    c.rect(x, y, w, h, { rx: h / 2, fill: FILL, stroke: INK, sw: 1.3 });
  } else if (kind === "dec") {
    c.diamond(cx, cy, w, h, { fill: "#ffffff", stroke: INK, sw: 1.3 });
  } else if (kind === "data") {
    c.polygon(
      [
        [x + 20, y],
        [x + w, y],
        [x + w - 20, y + h],
        [x, y + h],
      ],
      { fill: "#ffffff", stroke: INK, sw: 1.2 }
    );
  } else {
    c.rect(x, y, w, h, { rx: 3, fill: "#ffffff", stroke: INK, sw: 1.2 });
  }

  const maxW = kind === "dec" ? w * 0.62 : w - 26;
  const lines = label.split("\n").flatMap((l) => wrapText(l, maxW, FS));
  c.block(cx, cy, lines, { size: FS, lh: LH, color: INK, weight: o.weight ?? 400 });

  const id = c.addNode({ kind, x, y, w, h, tag: o.tag ?? label.split("\n")[0] });
  return { id, kind, x, y, w, h, cx, cy };
}

function edge(c, a, b, o = {}) {
  const sa = o.sa ?? (b.cy > a.cy ? "bottom" : "top");
  const sb = o.sb ?? (b.cy > a.cy ? "top" : "bottom");
  const pts = o.via ? [port(a, sa), ...o.via, port(b, sb)] : routePoints(a, sa, b, sb, o.pad ?? 20);
  c.path(pointsToPath(pts), { stroke: LINE, sw: 1.2, arrow: true, dash: o.dash ? "5 4" : "" });
  c.addEdge(pts, a.id, b.id);

  if (o.label) {
    const p = pointAlong(pts, o.at ?? 0.5);
    c.text(p.x + (o.lx ?? 12), p.y + (o.ly ?? -6), o.label, {
      size: 11,
      weight: 700,
      halo: true,
      anchor: o.anchor ?? "middle",
    });
  }
  return pts;
}

// ------------------------------ Gambar 12 ------------------------------

export function flowOverview() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 22, 280, 42, "Mulai");
  const ask = node(c, "dec", 460, 100, 280, 76, "Sumber transaksi?");
  const online = node(c, "proc", 60, 224, 300, 58, "Booking online\n(Gambar 14)");
  const loket = node(c, "proc", 840, 224, 300, 58, "Transaksi loket\n(Gambar 15)");
  const bayar = node(c, "proc", 460, 336, 280, 54, "Pembayaran dan penerbitan tiket");
  const gate = node(c, "proc", 460, 416, 280, 54, "Check-in di gerbang\n(Gambar 17)");
  const fas = node(c, "proc", 460, 496, 280, 54, "Klaim fasilitas tiket\n(Gambar 18)");
  const end = node(c, "term", 460, 590, 280, 42, "Selesai");

  edge(c, start, ask);
  edge(c, ask, online, { sa: "left", sb: "top", label: "online", at: 0.42 });
  edge(c, ask, loket, { sa: "right", sb: "top", label: "loket", at: 0.42 });
  edge(c, online, bayar, { sa: "bottom", sb: "top" });
  edge(c, loket, bayar, { sa: "bottom", sb: "top" });
  edge(c, bayar, gate);
  edge(c, gate, fas);
  edge(c, fas, end);

  return c;
}

// ------------------------------ Gambar 13 ------------------------------

export function flowRegistrasi() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 22, 280, 40, "Mulai");
  const form = node(c, "proc", 460, 82, 280, 46, "Buka halaman registrasi");
  const isi = node(c, "proc", 460, 142, 280, 46, "Isi nama, email, password, no. HP");
  const cek = node(c, "dec", 460, 202, 280, 66, "Data valid dan email unik?");
  const simpan = node(c, "proc", 460, 318, 280, 46, "Simpan akun (role = visitor)");
  const login = node(c, "proc", 460, 378, 280, 46, "Login: email dan password");
  const kred = node(c, "dec", 460, 438, 280, 66, "Kredensial benar?");
  const sesi = node(c, "proc", 460, 552, 280, 46, "Buat sesi; arahkan sesuai role");
  const end = node(c, "term", 460, 610, 280, 40, "Selesai");

  const gagal1 = node(c, "proc", 50, 212, 300, 46, "Tampilkan pesan: data tidak valid");
  const gagal2 = node(c, "proc", 50, 448, 300, 46, "Tolak: email/password salah");

  edge(c, start, form);
  edge(c, form, isi);
  edge(c, isi, cek);
  edge(c, cek, simpan, { label: "ya", at: 0.2 });
  edge(c, cek, gagal1, { sa: "left", sb: "right", label: "tidak", at: 0.28 });
  edge(c, gagal1, isi, { sa: "left", sb: "left", pad: 24 });
  edge(c, simpan, login);
  edge(c, login, kred);
  edge(c, kred, sesi, { label: "ya", at: 0.2 });
  edge(c, kred, gagal2, { sa: "left", sb: "right", label: "tidak", at: 0.28 });
  edge(c, gagal2, login, { sa: "left", sb: "left", pad: 24 });
  edge(c, sesi, end);

  return c;
}

// ------------------------------ Gambar 14 ------------------------------

export function flowBooking() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 22, 280, 40, "Mulai");
  const isi = node(c, "proc", 460, 82, 280, 50, "Isi tanggal, jumlah wisatawan,\nnama dan NIK");
  const kend = node(c, "proc", 460, 148, 280, 50, "Pilih kendaraan dan promo\n(opsional)");
  const hitung = node(c, "proc", 460, 214, 280, 50, "Hitung total; simpan transaksi\n(status = pending)");
  const bayar = node(c, "proc", 460, 280, 280, 50, "Lakukan pembayaran simulasi");
  const cek = node(c, "dec", 460, 346, 280, 70, "Pembayaran sukses?");
  const paid = node(c, "proc", 460, 432, 280, 50, "Status = paid; terbit tiket +\nhak fasilitas");
  const tiket = node(c, "proc", 460, 498, 280, 50, "Tampilkan tiket, barcode, dan\ntoken penukaran");
  const end = node(c, "term", 460, 574, 280, 40, "Selesai");

  const batal = node(c, "proc", 60, 432, 300, 50, "Transaksi dibatalkan\n(status = cancelled)");
  const end2 = node(c, "term", 60, 526, 300, 40, "Selesai");

  const tarif = node(c, "data", 840, 206, 300, 62, "Tabel tariffs, vehicle_types,\ndan promos");

  edge(c, start, isi);
  edge(c, isi, kend);
  edge(c, kend, hitung);
  edge(c, hitung, bayar);
  edge(c, bayar, cek);
  edge(c, cek, paid, { label: "ya", at: 0.2 });
  edge(c, cek, batal, { sa: "left", sb: "right", label: "tidak", at: 0.3 });
  edge(c, paid, tiket);
  edge(c, tiket, end);
  edge(c, batal, end2);
  edge(c, tarif, hitung, { sa: "left", sb: "right", dash: true });

  return c;
}

// ------------------------------ Gambar 15 ------------------------------

export function flowLoket() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 22, 280, 40, "Mulai");
  const buka = node(c, "proc", 460, 82, 280, 48, "Petugas membuka menu transaksi");
  const tanggal = node(c, "proc", 460, 142, 280, 48, "Pilih tanggal kunjungan (hari ini)");
  const tamu = node(c, "proc", 460, 202, 280, 48, "Input jumlah wisatawan,\nnama dan NIK");
  const kend = node(c, "proc", 460, 262, 280, 48, "Input kendaraan; sistem\nmenghitung tarif");
  const promo = node(c, "proc", 460, 322, 280, 48, "Terapkan promo (opsional)");
  const simpan = node(c, "proc", 460, 382, 280, 56, "Simpan transaksi (status = paid)\ndan catat pembayaran tunai");
  const cetak = node(c, "proc", 460, 450, 280, 56, "Cetak tiket (status = printed)\ndan hak fasilitas");
  const serah = node(c, "proc", 460, 518, 280, 48, "Serahkan tiket kepada pengunjung");
  const end = node(c, "term", 460, 586, 280, 40, "Selesai");

  const tarif = node(c, "data", 840, 254, 300, 64, "Tabel tariffs dan\nvehicle_types");

  edge(c, start, buka);
  edge(c, buka, tanggal);
  edge(c, tanggal, tamu);
  edge(c, tamu, kend);
  edge(c, kend, promo);
  edge(c, promo, simpan);
  edge(c, simpan, cetak);
  edge(c, cetak, serah);
  edge(c, serah, end);
  edge(c, tarif, kend, { sa: "left", sb: "right", dash: true });

  return c;
}

// ------------------------------ Gambar 16 ------------------------------

export function flowPenukaran() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 30, 280, 42, "Mulai");
  const scan = node(c, "proc", 460, 100, 280, 48, "Petugas memindai atau memasukkan\ntoken penukaran");
  const cek = node(c, "dec", 460, 172, 280, 70, "Token valid dan belum ditukar?");
  const tanda = node(c, "proc", 460, 268, 280, 54, "Tandai redeemed_at dan\nredeemed_by_user_id");
  const cetak = node(c, "proc", 460, 340, 280, 48, "Cetak tiket fisik (status = printed)");
  const serah = node(c, "proc", 460, 412, 280, 48, "Serahkan tiket dan hak fasilitas");
  const end = node(c, "term", 460, 486, 280, 40, "Selesai");

  const tolak = node(c, "proc", 60, 182, 300, 50, "Tolak: token tidak valid atau\nsudah ditukar");
  const end2 = node(c, "term", 60, 486, 300, 40, "Selesai (tiket tidak diberikan)");

  edge(c, start, scan);
  edge(c, scan, cek);
  edge(c, cek, tanda, { label: "ya", at: 0.2 });
  edge(c, cek, tolak, { sa: "left", sb: "right", label: "tidak", at: 0.3 });
  edge(c, tolak, end2, { sa: "bottom", sb: "top" });
  edge(c, tanda, cetak);
  edge(c, cetak, serah);
  edge(c, serah, end);

  return c;
}

// ------------------------------ Gambar 17 ------------------------------

export function flowGate() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 22, 280, 40, "Mulai");
  const scan = node(c, "proc", 460, 80, 280, 48, "Pindai barcode atau masukkan token");
  const found = node(c, "dec", 460, 142, 280, 66, "Token ditemukan?");
  const sah = node(c, "dec", 460, 218, 280, 66, "Status = paid dan tanggal\nkunjungan hari ini?");
  const belum = node(c, "dec", 460, 294, 280, 66, "Belum pernah check-in?");
  const catat = node(c, "proc", 460, 382, 280, 52, "Kunci baris; simpan datanya ke\ntransaction_checkins");
  const ubah = node(c, "proc", 460, 448, 280, 56, "Semua tiket menjadi used;\ntransaksi menjadi checked_in");
  const end = node(c, "term", 460, 520, 280, 40, "Persilakan masuk");

  const t1 = node(c, "proc", 40, 150, 270, 48, "Tolak: tiket tidak dikenal");
  const t2 = node(c, "proc", 40, 226, 270, 48, "Tolak: belum lunas atau\ntanggal tidak sesuai");
  const t3 = node(c, "proc", 40, 302, 270, 48, "Tolak: sudah pernah check-in");
  const end2 = node(c, "term", 40, 520, 270, 40, "Pengunjung ditolak");

  edge(c, start, scan);
  edge(c, scan, found);
  edge(c, found, sah, { label: "ya", at: 0.16 });
  edge(c, found, t1, { sa: "left", sb: "right", label: "tidak", at: 0.3 });
  edge(c, sah, belum, { label: "ya", at: 0.16 });
  edge(c, sah, t2, { sa: "left", sb: "right", label: "tidak", at: 0.3 });
  edge(c, belum, catat, { label: "ya", at: 0.16 });
  edge(c, belum, t3, { sa: "left", sb: "right", label: "tidak", at: 0.3 });

  for (const t of [t1, t2, t3]) {
    edge(c, t, end2, { sa: "right", sb: "right", via: [{ x: 350, y: t.cy }, { x: 350, y: end2.cy }] });
  }

  edge(c, catat, ubah);
  edge(c, ubah, end);

  return c;
}

// ------------------------------ Gambar 18 ------------------------------

export function flowFasilitas() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 30, 280, 42, "Mulai");
  const scan = node(c, "proc", 460, 100, 280, 48, "Petugas memindai tiket di meja\nfasilitas");
  const sah = node(c, "dec", 460, 172, 280, 70, "Tiket valid dan punya\nhak fasilitas?");
  const status = node(c, "dec", 460, 266, 280, 66, "Status hak = granted?");
  const klaim = node(c, "proc", 460, 354, 280, 58, "Status = redeemed; isi redeemed_at\ndan redeemed_by_user_id");
  const serah = node(c, "proc", 460, 428, 280, 48, "Serahkan fasilitas kepada pengunjung");
  const end = node(c, "term", 460, 500, 280, 40, "Selesai");

  const t1 = node(c, "proc", 40, 180, 280, 50, "Tolak: tiket tidak sah");
  const t2 = node(c, "proc", 40, 272, 280, 50, "Tolak: sudah diklaim atau void");
  const end2 = node(c, "term", 40, 500, 280, 40, "Klaim ditolak");

  edge(c, start, scan);
  edge(c, scan, sah);
  edge(c, sah, status, { label: "ya", at: 0.16 });
  edge(c, sah, t1, { sa: "left", sb: "right", label: "tidak", at: 0.3 });
  edge(c, status, klaim, { label: "ya", at: 0.16 });
  edge(c, status, t2, { sa: "left", sb: "right", label: "tidak", at: 0.3 });

  for (const t of [t1, t2]) {
    edge(c, t, end2, { sa: "right", sb: "right", via: [{ x: 350, y: t.cy }, { x: 350, y: end2.cy }] });
  }

  edge(c, klaim, serah);
  edge(c, serah, end);

  return c;
}

// ------------------------------ Gambar 19 ------------------------------

export function flowAdmin() {
  const c = new Canvas(1200, 680);
  const start = node(c, "term", 460, 24, 280, 40, "Mulai");
  const dash = node(c, "proc", 460, 88, 280, 46, "Buka dashboard admin");
  const tarif = node(c, "proc", 460, 152, 280, 54, "Kelola tarif dan jenis kendaraan\n(tariffs, vehicle_types)");
  const promo = node(c, "proc", 460, 216, 280, 46, "Kelola promo (promos)");
  const fas = node(c, "proc", 460, 272, 280, 46, "Kelola fasilitas (facilities)");
  const pantau = node(c, "proc", 460, 328, 280, 54, "Pantau transaksi, laporan, dan\nkepadatan (crowd_settings)");
  const log = node(c, "proc", 460, 392, 280, 46, "Perubahan tercatat di audit_logs");
  const tanya = node(c, "dec", 460, 454, 280, 64, "Keluar dari sistem?");
  const end = node(c, "term", 460, 546, 280, 40, "Selesai");

  edge(c, start, dash);
  edge(c, dash, tarif);
  edge(c, tarif, promo);
  edge(c, promo, fas);
  edge(c, fas, pantau);
  edge(c, pantau, log);
  edge(c, log, tanya);
  edge(c, tanya, end, { label: "ya", at: 0.2 });
  edge(c, tanya, dash, { sa: "right", sb: "right", pad: 22, label: "tidak", at: 0.1 });

  return c;
}
