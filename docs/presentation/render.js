(function () {
  const NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function makeSvg(container, w, h) {
    const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h });
    container.appendChild(svg);
    return svg;
  }

  function addDefs(svg) {
    const defs = svgEl("defs");
    const marker = svgEl("marker", {
      id: "arrow", viewBox: "0 0 10 10", refX: "9", refY: "5",
      markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse"
    });
    marker.appendChild(svgEl("path", { d: "M0,0 L10,5 L0,10 z", fill: "#7fe0d8" }));
    defs.appendChild(marker);
    svg.appendChild(defs);
  }

  function text(svg, x, y, str, cls, anchor) {
    const t = svgEl("text", { x, y, class: cls || "erd-label" });
    if (anchor) t.setAttribute("text-anchor", anchor);
    t.textContent = str;
    svg.appendChild(t);
  }

  /* ----------------------------- ERD ----------------------------- */
  const ERD = [
    { id: "users", x: 0, y: 0, w: 200, h: 92, title: "users",
      fields: ["id · role · email", "phone"] },
    { id: "promos", x: 930, y: 0, w: 222, h: 92, title: "promos",
      fields: ["id · tipe · nilai", "periode · aktif"] },
    { id: "visitors", x: 0, y: 170, w: 200, h: 92, title: "visitors",
      fields: ["id · nama", "nik (terenkripsi)"] },
    { id: "transactions", x: 410, y: 150, w: 290, h: 120, title: "transactions", core: true,
      fields: ["id · kode · status · total", "tanggal · promo_id", "barcode_token"] },
    { id: "vehicle_types", x: 930, y: 170, w: 222, h: 92, title: "vehicle_types",
      fields: ["id · kode", "tarif"] },
    { id: "tickets", x: 0, y: 330, w: 200, h: 92, title: "tickets",
      fields: ["id · kode", "status · printed_at"] },
    { id: "payments", x: 250, y: 330, w: 200, h: 92, title: "payments",
      fields: ["id · metode", "status · paid_at"] },
    { id: "checkins", x: 500, y: 330, w: 200, h: 92, title: "transaction_checkins",
      fields: ["id · waktu", "jumlah hadir"] },
    { id: "tvehicles", x: 760, y: 330, w: 250, h: 92, title: "transaction_vehicles",
      fields: ["qty · tarif", "subtotal"] }
  ];

  function renderErd() {
    const root = document.getElementById("erd");
    if (!root) return;
    const W = 1152, H = 470;
    const svg = makeSvg(root, W, H);

    const line = (d) => svg.appendChild(svgEl("path", {
      d, fill: "none", stroke: "rgba(154,232,225,.45)", "stroke-width": 1.4
    }));

    // users -> transactions
    line("M200,46 H300 V190 H410");
    text(svg, 206, 38, "1");
    text(svg, 390, 180, "N", "erd-label", "end");

    // visitors -> transactions
    line("M200,216 H410");
    text(svg, 206, 208, "1");
    text(svg, 396, 208, "N", "erd-label", "end");

    // promos -> transactions
    line("M930,46 H860 V190 H700");
    text(svg, 914, 38, "1", "erd-label", "end");
    text(svg, 714, 180, "N");

    // visitors -> tickets
    line("M100,262 V330");
    text(svg, 108, 282, "1");
    text(svg, 108, 320, "1");

    // transactions -> fan-out bus
    line("M555,270 V308");
    line("M100,308 H885");
    line("M100,308 V330");
    line("M350,308 V330");
    line("M600,308 V330");
    line("M885,308 V330");
    text(svg, 565, 294, "1");
    text(svg, 108, 324, "N");
    text(svg, 358, 324, "1");
    text(svg, 608, 324, "1");
    text(svg, 893, 324, "N");

    // vehicle types -> transaction vehicles
    line("M1041,262 V376 H1010");
    text(svg, 1049, 282, "1");
    text(svg, 1018, 366, "N", "erd-label", "end");

    ERD.forEach((e) => {
      const d = document.createElement("div");
      d.className = "erd-node" + (e.core ? " core" : "");
      d.style.left = e.x + "px";
      d.style.top = e.y + "px";
      d.style.width = e.w + "px";
      d.style.height = e.h + "px";
      d.innerHTML = `<div class="h">${e.title}</div><div class="f">${e.fields.join("<br>")}</div>`;
      root.appendChild(d);
    });
  }

  /* --------------------------- Flowchart --------------------------- */
  function port(n, side) {
    if (side === "top") return { x: n.x + n.w / 2, y: n.y };
    if (side === "bottom") return { x: n.x + n.w / 2, y: n.y + n.h };
    if (side === "left") return { x: n.x, y: n.y + n.h / 2 };
    return { x: n.x + n.w, y: n.y + n.h / 2 };
  }

  function pathFor(a, b, sa, sb) {
    if ((sa === "bottom" && sb === "top") || (sa === "top" && sb === "bottom")) {
      if (Math.abs(a.x - b.x) < 1) return `M${a.x},${a.y} L${b.x},${b.y}`;
      const mid = (a.y + b.y) / 2;
      return `M${a.x},${a.y} L${a.x},${mid} L${b.x},${mid} L${b.x},${b.y}`;
    }
    if ((sa === "right" && sb === "left") || (sa === "left" && sb === "right")) {
      if (Math.abs(a.y - b.y) < 1) return `M${a.x},${a.y} L${b.x},${b.y}`;
      const mid = (a.x + b.x) / 2;
      return `M${a.x},${a.y} L${mid},${a.y} L${mid},${b.y} L${b.x},${b.y}`;
    }
    return `M${a.x},${a.y} L${b.x},${b.y}`;
  }

  function renderFlow(id, nodes, edges) {
    const root = document.getElementById(id);
    if (!root) return;
    const W = 1152, H = 520;
    const svg = makeSvg(root, W, H);
    addDefs(svg);
    const map = {};
    nodes.forEach((n) => (map[n.id] = n));

    edges.forEach((e) => {
      const a = port(map[e.from], e.a || "bottom");
      const b = port(map[e.to], e.b || "top");
      const p = svgEl("path", {
        d: pathFor(a, b, e.a || "bottom", e.b || "top"),
        class: "edge" + (e.dash ? " dash" : ""),
        "marker-end": "url(#arrow)"
      });
      svg.appendChild(p);
      if (e.label) {
        let lx, ly;
        if ((e.a === "right") || (!e.a && e.b === "left")) {
          lx = (a.x + b.x) / 2;
          ly = a.y - 6;
        } else {
          lx = a.x + 10;
          ly = (a.y + b.y) / 2 + 3;
        }
        const t = svgEl("text", { x: lx, y: ly, class: "edge-label", "text-anchor": "middle" });
        t.textContent = e.label;
        svg.appendChild(t);
      }
    });

    nodes.forEach((n) => {
      const d = document.createElement("div");
      d.className = "fnode " + n.type + (n.tone ? " " + n.tone : "");
      d.style.left = n.x + "px";
      d.style.top = n.y + "px";
      d.style.width = n.w + "px";
      d.style.height = n.h + "px";
      if (n.type === "io") d.innerHTML = `<div class="in">${n.label}</div>`;
      else d.innerHTML = n.label;
      root.appendChild(d);
    });
  }

  const BOOKING = [
    { id: "b1", x: 370, y: 0, w: 260, h: 32, type: "start", label: "Mulai" },
    { id: "b2", x: 370, y: 44, w: 260, h: 54, type: "process", label: "Visitor login / register<span>tanggal · jumlah wisatawan · kendaraan</span>" },
    { id: "b3", x: 370, y: 112, w: 260, h: 50, type: "process", label: "Backend hitung tarif + promo" },
    { id: "b4", x: 370, y: 176, w: 260, h: 54, type: "process", label: "Simpan transaksi <b>pending</b><span>tiket belum diterbitkan</span>" },
    { id: "b5", x: 350, y: 244, w: 300, h: 88, type: "decision", label: "Pembayaran simulasi sukses?" },
    { id: "b6", x: 370, y: 346, w: 260, h: 58, type: "process", label: "Status <b>paid</b><span>terbitkan tiket per visitor · hak fasilitas</span>" },
    { id: "b7", x: 370, y: 418, w: 260, h: 46, type: "io", label: "Tampilkan tiket + QR · cetak" },
    { id: "b8", x: 370, y: 478, w: 260, h: 32, type: "end", label: "Selesai" },
    { id: "e1", x: 760, y: 258, w: 330, h: 60, type: "error", label: "Pembayaran gagal<span>visitor dapat mencoba lagi</span>" }
  ];
  const BOOKING_E = [
    { from: "b1", to: "b2" }, { from: "b2", to: "b3" }, { from: "b3", to: "b4" },
    { from: "b4", to: "b5" }, { from: "b5", to: "b6" }, { from: "b6", to: "b7" },
    { from: "b7", to: "b8" },
    { from: "b5", to: "e1", a: "right", b: "left", label: "Tidak" }
  ];

  const COUNTER = [
    { id: "c1", x: 370, y: 0, w: 260, h: 32, type: "start", label: "Mulai" },
    { id: "c2", x: 370, y: 44, w: 260, h: 54, type: "process", label: "Cashier pilih tarif<span>wisatawan · jenis kendaraan</span>" },
    { id: "c3", x: 370, y: 112, w: 260, h: 50, type: "process", label: "Backend hitung tarif + promo" },
    { id: "c4", x: 370, y: 176, w: 260, h: 50, type: "process", label: "Simpan transaksi <b>pending</b>" },
    { id: "c5", x: 370, y: 240, w: 260, h: 48, type: "io", label: "Terima pembayaran tunai" },
    { id: "c6", x: 350, y: 302, w: 300, h: 88, type: "decision", label: "Konfirmasi pembayaran berhasil?" },
    { id: "c7", x: 370, y: 404, w: 260, h: 64, type: "process", label: "Status <b>paid</b> · terbitkan tiket<span>cetak tiket + hak fasilitas</span>" },
    { id: "c8", x: 370, y: 482, w: 260, h: 32, type: "end", label: "Selesai" },
    { id: "e1", x: 760, y: 316, w: 330, h: 60, type: "error", label: "Transaksi tetap pending<span>ulangi konfirmasi pembayaran</span>" }
  ];
  const COUNTER_E = [
    { from: "c1", to: "c2" }, { from: "c2", to: "c3" }, { from: "c3", to: "c4" },
    { from: "c4", to: "c5" }, { from: "c5", to: "c6" }, { from: "c6", to: "c7" },
    { from: "c7", to: "c8" },
    { from: "c6", to: "e1", a: "right", b: "left", label: "Tidak" }
  ];

  const GATE = [
    { id: "g1", x: 370, y: 0, w: 260, h: 30, type: "start", label: "Mulai" },
    { id: "g2", x: 370, y: 38, w: 260, h: 48, type: "process", label: "Scan barcode<span>lookup + lock baris transaksi</span>" },
    { id: "g3", x: 350, y: 94, w: 300, h: 78, type: "decision", label: "Token ditemukan?" },
    { id: "g4", x: 350, y: 180, w: 300, h: 78, type: "decision", label: "Pembayaran lunas (paid)?" },
    { id: "g5", x: 350, y: 266, w: 300, h: 78, type: "decision", label: "Tanggal kunjungan = hari ini?" },
    { id: "g6", x: 350, y: 352, w: 300, h: 78, type: "decision", label: "Sudah pernah check-in?" },
    { id: "g7", x: 370, y: 436, w: 260, h: 48, type: "process", label: "Buat check-in<span>tiket used · status checked_in</span>" },
    { id: "g8", x: 370, y: 492, w: 260, h: 28, type: "end", label: "Selesai" },
    { id: "e1", x: 760, y: 106, w: 340, h: 54, type: "error", label: "Tiket tidak ditemukan" },
    { id: "e2", x: 760, y: 192, w: 340, h: 54, type: "error", label: "Belum lunas / status bukan paid" },
    { id: "e3", x: 760, y: 278, w: 340, h: 54, type: "error", label: "Bukan tanggal kunjungan" },
    { id: "e4", x: 760, y: 364, w: 340, h: 54, type: "error", label: "Sudah check-in — tolak duplikat" }
  ];
  const GATE_E = [
    { from: "g1", to: "g2" }, { from: "g2", to: "g3" },
    { from: "g3", to: "g4" }, { from: "g4", to: "g5" }, { from: "g5", to: "g6" },
    { from: "g6", to: "g7" }, { from: "g7", to: "g8" },
    { from: "g3", to: "e1", a: "right", b: "left", label: "Tidak" },
    { from: "g4", to: "e2", a: "right", b: "left", label: "Tidak" },
    { from: "g5", to: "e3", a: "right", b: "left", label: "Tidak" },
    { from: "g6", to: "e4", a: "right", b: "left", label: "Ya" }
  ];

  renderErd();
  renderFlow("flow-booking", BOOKING, BOOKING_E);
  renderFlow("flow-counter", COUNTER, COUNTER_E);
  renderFlow("flow-gate", GATE, GATE_E);
})();
