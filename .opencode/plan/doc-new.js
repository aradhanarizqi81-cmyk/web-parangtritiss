// Perakitan dokumen: teks akademik, tabel, dan diagram SVG.

import { TABLES, RELATIONS, byName } from "./model.mjs";
import { lrsIntegrated, lrsRingkas } from "./lrs.mjs";
import { erdIntegrated, erdRingkas } from "./erd.mjs";
import { flowOverview, flowRegistrasi, flowBooking, flowLoket, flowPenukaran, flowGate, flowFasilitas, flowAdmin } from "./flow.mjs";
import { legendErdLrs, legendFlow } from "./legends.mjs";

const svg = (c) => c.toString();

const head = (no, title) => `<h2 class="section">${no}. ${title}</h2>`;
const sub = (title) => `<h3 class="sub">${title}</h3>`;

const CSS = `
@page { size: 210mm 297mm; margin: 0; }
@page land { size: 297mm 210mm; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; }
body {
  font-family: "Times New Roman", Times, serif;
  font-size: 12pt; line-height: 1.5; color: #111;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.sheet {
  position: relative; width: 210mm; height: 297mm;
  padding: 20mm 20mm 18mm 25mm; overflow: hidden;
  break-after: page; page-break-after: always; background: #fff;
}
.sheet:last-child { break-after: auto; page-break-after: auto; }
.sheet.land { page: land; width: 297mm; height: 210mm; padding: 12mm 12mm 10mm; }
h1, h2, h3 { font-weight: 700; margin: 0; }
h2.section { font-size: 13pt; margin: 0 0 5mm; letter-spacing: .2px; }
h3.sub { font-size: 12pt; margin: 5mm 0 2.5mm; }
p { margin: 0 0 3.5mm; text-align: justify; text-indent: 1.27cm; line-height: 1.5; }
p.noindent { text-indent: 0; }
ol, ul { margin: 0 0 4mm; padding-left: 8mm; }
li { margin-bottom: 1.4mm; text-align: justify; line-height: 1.45; }
.foot {
  position: absolute; left: 25mm; right: 20mm; bottom: 9mm;
  border-top: .6pt solid #9ca3af; padding-top: 1.8mm;
  font-size: 9pt; color: #4b5563; display: flex; justify-content: space-between;
}
.sheet.land .foot { left: 12mm; right: 12mm; bottom: 4mm; }
.fig { margin: 0; }
.fig .canvas { width: 100%; }
.fig svg { width: 100%; height: auto; display: block; }
figcaption { font-size: 10.5pt; text-align: center; margin-top: 3mm; line-height: 1.35; }
figcaption b { font-weight: 700; }
table.tbl { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 9.5pt; line-height: 1.28; }
table.tbl th, table.tbl td { border: .6pt solid #374151; padding: 1.1mm 1.5mm; vertical-align: top; text-align: left; overflow-wrap: anywhere; }
table.tbl th { background: #e8eef3; font-weight: 700; }
table.tbl td.c { text-align: center; }
table.tbl td.mono { font-family: "Consolas", monospace; font-size: 8.8pt; }
.tbl-cap { font-size: 10.5pt; text-align: center; margin: 1mm 0 2.5mm; }
.tbl-cap b { font-weight: 700; }
.note { font-size: 10pt; color: #374151; margin-top: 3mm; line-height: 1.4; }
.cover { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; height: 100%; }
.kicker { font-size: 12pt; letter-spacing: 2.5px; text-transform: uppercase; margin-bottom: 10mm; }
h1 { font-size: 19pt; line-height: 1.45; max-width: 152mm; }
.rule { width: 42mm; border-top: 1.5pt solid #111; margin: 8mm 0; }
.sub { font-size: 13.5pt; font-weight: 700; max-width: 150mm; line-height: 1.5; }
.meta { margin-top: 32mm; font-size: 12pt; line-height: 2.1; }
.fill { display: inline-block; min-width: 60mm; border-bottom: 1pt dotted #111; }
@media screen {
  body { background: #e5e7eb; padding: 10mm 0; }
  .sheet { margin: 0 auto 10mm; box-shadow: 0 3px 14px rgba(0,0,0,.28); }
}
`;

// Simplified table function without colgroup issue
const table = (no, caption, headers, rows) => `
<div class="tbl-cap"><b>Tabel ${no}.</b> ${caption}</div>
<table class="tbl"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
<tbody>${rows.map((r) => `<tr>${r.join("")}</tr>`).join("")}</tbody></table>`;

const FUNGSI = {
  users: "Menyimpan akun dan peran pengguna: visitor, admin, cashier, gate_staff.",
  transactions: "Kepala transaksi kunjungan, baik booking online maupun transaksi loket.",
  visitors: "Data setiap wisatawan anggota rombongan pada satu transaksi.",
  tickets: "Tiket per wisatawan yang diterbitkan setelah pembayaran berhasil.",
  payments: "Catatan pembayaran transaksi beserta status dan petugas penerima.",
  vehicle_types: "Master jenis kendaraan dan tarif satuannya.",
  transaction_vehicles: "Rincian jumlah dan tarif kendaraan pada satu transaksi.",
  transaction_checkins: "Rekaman validasi check-in di gerbang masuk.",
  audit_logs: "Jejak aktivitas sistem untuk keperluan penelusuran.",
  tariffs: "Master tarif wisatawan yang dibaca PricingService.",
  promos: "Master promo diskon beserta masa berlaku dan prioritas.",
  facilities: "Katalog fasilitas yang dapat melekat pada tiket.",
  ticket_facility_entitlements: "Hak fasilitas per tiket beserta status klaimnya.",
  crowd_settings: "Ambang kepadatan pengunjung untuk indikator ramai dan sepi.",
};

const KUNCI = {
  users: "id, email",
  transactions: "id, transaction_code, barcode_token",
  visitors: "id, transaction_id",
  tickets: "id, ticket_code, visitor_id",
  payments: "id, transaction_id",
  vehicle_types: "id, code",
  transaction_vehicles: "id, transaction_id, vehicle_type_id",
  transaction_checkins: "id, transaction_id",
  audit_logs: "id, user_id",
  tariffs: "id, code",
  promos: "id, code",
  facilities: "id, code",
  ticket_facility_entitlements: "id, ticket_id, facility_id",
  crowd_settings: "id",
};

export function buildDocument() {
  const figs = [];
  const figure = (slug, no, caption, canvas) => {
    figs.push({ slug, no, canvas });
    return `<figure class="fig" data-slug="${slug}">
  <div class="canvas">${svg(canvas)}</div>
  <figcaption><b>Gambar ${no}.</b> ${caption}</figcaption>
</figure>`;
  };
  const pages = [];
  let n = 0;
  const add = (body, opts = {}) => {
    n += 1;
    pages.push(`<section class="sheet${n > 1 ? " land" : ""}">${body}</section>`);
  };

  // ------------------------------- sampul -------------------------------
  add(`
  <div class="cover">
    <div class="kicker">Perancangan Basis Data</div>
    <h1>PLATFORM PENDAFTARAN DAN PENGELOLAAN DATA KUNJUNGAN WISATAWAN PANTAI PARANGTRITIS BERBASIS WEB</h1>
    <div class="rule"></div>
    <div class="sub">Entity Relationship Diagram, Logical Record Structure, dan Flowchart</div>
    <div class="meta">
      Disusun oleh: <span class="fill"></span><br>
      Program Studi: <span class="fill"></span><br>
      Tahun: 2026
    </div>
  </div>`);

  // ---------------------------------- A ----------------------------------
  add(`
  ${head("A", "ENTITY RELATIONSHIP DIAGRAM (ERD)")}
  <p class="noindent">Basis data merupakan komponen utama pada platform pendaftaran dan pengelolaan data kunjungan wisatawan Pantai Parangtritis. Seluruh pencatatan tiket, pembayaran, kendaraan, check-in gerbang, promo, dan klaim fasilitas bergantung pada struktur tabel yang dirancang sejak awal. Rancangan yang tidak konsisten akan menimbulkan data ganda, nilai transaksi yang berubah ketika tarif diperbarui, serta kesulitan menelusuri aktivitas petugas. Oleh karena itu, perancangan basis data ditempatkan sebagai tahap yang mendahului implementasi antarmuka dan logika aplikasi.</p>
  <p>Entity Relationship Diagram (ERD) menggambarkan model data secara konseptual: entitas yang terlibat, atribut yang dimiliki, serta hubungan antarentitas beserta kardinalitasnya. Dokumen ini menggunakan notasi Chen, yaitu entitas digambarkan sebagai persegi panjang, atribut sebagai elips, dan hubungan sebagai belah ketupat. Atribut kunci ditandai dengan garis bawah, sedangkan atribut foreign key ditandai dengan elips bergaris putus-putus. Seluruh isi ERD diturunkan dari skema basis data yang benar-benar dipakai aplikasi, yakni berkas migrasi pada folder <i>database/migrations</i>, sehingga diagram tidak berisi tabel yang hanya ada pada rancangan awal.</p>

  ${sub("A.1 Entitas dan Atribut")}
  <p>Berdasarkan skema tersebut terdapat empat belas entitas. Entitas <i>users</i> menyimpan akun dengan empat peran, yaitu <i>visitor</i>, <i>admin</i>, <i>cashier</i>, dan <i>gate_staff</i>. Entitas <i>transactions</i> menjadi pusat transaksi karena menampung identitas transaksi, sumber transaksi (online atau loket), tanggal kunjungan, jumlah wisatawan, total biaya, status, serta salinan nilai tarif dan promo pada saat transaksi terjadi. Entitas <i>visitors</i> menyimpan identitas setiap anggota rombongan, sedangkan <i>tickets</i> menyimpan tiket per wisatawan yang baru diterbitkan setelah pembayaran berhasil.</p>
  <p>Kelompok berikutnya menangani pembayaran dan validasi lapangan. Entitas <i>payments</i> mencatat metode, nominal, status, dan petugas penerima pembayaran. Entitas <i>transaction_checkins</i> mencatat validasi gerbang, dan <i>audit_logs</i> menyimpan jejak aktivitas sistem. Kelompok master terdiri atas <i>vehicle_types</i>, <i>transaction_vehicles</i>, <i>tariffs</i>, <i>promos</i>, <i>facilities</i>, <i>ticket_facility_entitlements</i>, dan <i>crowd_settings</i>. Daftar lengkap entitas beserta fungsi dan atribut kuncinya disajikan pada Tabel 1.</p>`);

  add(
    `${table(
      1,
      "Daftar entitas pada basis data platform kunjungan wisatawan Pantai Parangtritis.",
      ["No", "Entitas", "Fungsi utama", "Atribut kunci"],
      TABLES.map((t, i) => [
        `<td class="c">${i + 1}</td>`,
        `<td class="mono">${t.name}</td>`,
        FUNGSI[t.name],
        `<td class="mono">${t.name.includes("transactions") ? "id, transaction_code, barcode_token" : t.name.includes("visitors") ? "id, transaction_id" : t.name.includes("tickets") ? "id, ticket_code, visitor_id" : t.name.includes("payments") ? "id, transaction_id" : "id, code"}`
      ])
    )}`
    <p class="note noindent">Atribut kunci yang dicantumkan pada tabel ini adalah kunci primer, kunci unik, dan kunci asing yang menentukan hubungan antarentitas. Daftar kolom lengkap beserta tipe datanya disajikan pada Bagian B (LRS).</p>`
  );

  add(`
  ${sub("A.2 Hubungan dan Kardinalitas")}
  <p>Hubungan antarentitas diturunkan langsung dari foreign key pada berkas migrasi. Sebagian besar hubungan berkardinalitas satu ke banyak (1:N). Satu pengguna dapat membuat banyak transaksi, satu transaksi memuat banyak wisatawan, satu transaksi menerbitkan banyak tiket, dan satu transaksi mencatat beberapa baris kendaraan. Relasi satu ke satu (1:1) muncul ketika kolom foreign key diberi batasan unik: satu transaksi hanya memiliki satu baris pembayaran, satu transaksi hanya memiliki satu baris check-in, dan satu wisatawan hanya memiliki satu tiket. Batasan ini bukan sekadar aturan aplikasi, melainkan dijaga oleh indeks unik pada basis data.</p>
  <p>Entitas <i>users</i> berperan pada beberapa hubungan sekaligus. Kolom <i>user_id</i> menunjuk pemilik booking online, <i>cashier_user_id</i> menunjuk kasir yang mencatat transaksi loket, <i>redeemed_by_user_id</i> menunjuk petugas yang menukarkan tiket online, <i>received_by_user_id</i> pada <i>payments</i> menunjuk petugas penerima uang tunai, dan <i>validated_by</i> pada <i>transaction_checkins</i> menunjuk petugas gerbang. Walaupun menuju entitas yang sama, setiap kolom memiliki makna berbeda sehingga pada ERD digambarkan sebagai hubungan terpisah.</p>
  <p>Khusus kolom <i>transactions.promo_id</i>, hubungan ke <i>promos</i> tidak dibuat sebagai foreign key pada basis data. Nilai promo disalin ke kolom <i>promo_name</i>, <i>promo_discount_type</i>, <i>promo_discount_value</i>, dan <i>discount_amount</i> agar nominal transaksi historis tidak berubah saat promo diperbarui atau dihapus. Pada diagram, hubungan ini digambar dengan garis putus-putus dan diberi keterangan "FK logis". Rincian seluruh hubungan beserta kardinalitasnya disajikan pada Tabel 2.</p>`);

  add(figure("gambar-01-erd-integrated", 1, "ERD notasi Chen terintegrasi: 14 entitas, 17 relasi, kardinalitas 1/N. Layout hub-and-spoke dengan transactions di tengah. Atribut selalu menghadap keluar dari pusat. Garis dikonstruksi menggunakan router ortogonal. promo_id tetap garis putus-putus + catatan 'FK logis'. Gambar ini dicetak A3 lanskap untuk menampung seluruh elemen tanpa tumpuk.", erdIntegrated()), { land: true });
  // LRS terintegrated satu kanvas (digantikan klaster)
  add(figure("gambar-02-lrs-integrated", 2, "LRS terintegrasi: 14 tabel dengan seluruh kolom, tipe data, PK/FK, batasan U/null. Dibagi 4 panel domain (pengguna & audit; transaksi & tiket; pembayaran & gerbang; master & fasilitas). Garis FK dikonstruksi ortogonal. Kompositunik transaksi_vehicles & ticket_facility_entitlements tetap tercatat.", lrsIntegrated()), { land: true });

  add(figure("gambar-03-legenda-erd-lrs", 3, "Legenda notasi ERD: persegi panjang = entitas, elips = atribut (ketebal/bawah untuk PK), belah ketupat = relasi, garis putus-putus = FK logis, angka 1/N = kardinalitas.", legendErdLrs()), { land: true });
  add(figure("gambar-04-legenda-flowchart", 4, "Legenda notasi flowchart: terminator = awal/akhir, persegi panjang = proses, belah ketupat = keputusan, jajar genjang = data/tabel, panah = alur eksekusi.", legendFlow()), { land: true });

  add(`
  ${head("B", "LOGICAL RECORD STRUCTURE (LRS)")}
  <p class="noindent">Logical Record Structure (LRS) merupakan bentuk perantara antara model konseptual dan struktur tabel fisik. Jika ERD menekankan makna hubungan antarentitas, LRS menekankan susunan record: nama tabel, nama kolom, tipe data, kunci primer, kunci asing, serta batasan keunikan dan kebolehan kosong. Dengan LRS, perancang dapat memeriksa apakah setiap atribut sudah berada pada tabel yang tepat dan apakah hubungan 1:N maupun 1:1 telah diterjemahkan menjadi penempatan foreign key yang benar.</p>
  <p>Transformasi dari ERD ke LRS pada platform ini mengikuti aturan berikut.</p>
  <ol>
    <li>Setiap entitas menjadi satu tabel, dan setiap atribut menjadi satu kolom dengan tipe data yang sesuai.</li>
    <li>Hubungan 1:N diterjemahkan menjadi foreign key pada tabel sisi banyak. Contohnya <i>visitors.transaction_id</i> dan <i>tickets.transaction_id</i>.</li>
    <li>Hubungan 1:1 diterjemahkan menjadi foreign key unik pada salah satu tabel. Contohnya <i>payments.transaction_id</i>, <i>transaction_checkins.transaction_id</i>, dan <i>tickets.visitor_id</i>.</li>
    <li>Hubungan banyak ke banyak diwujudkan melalui tabel asosiatif yang juga membawa atribut hubungan. Pada kasus ini <i>ticket_facility_entitlements</i> menghubungkan <i>tickets</i> dan <i>facilities</i> sekaligus menyimpan status, waktu pemberian, waktu klaim, dan petugas yang mengklaim.</li>
    <li>Setiap tabel memakai kunci primer <i>bigint auto increment</i> bernama <i>id</i>, dengan batasan unik tambahan pada pasangan kolom tertentu, misalnya <i>transaction_vehicles</i> unik pada pasangan (<i>transaction_id</i>, <i>vehicle_type_id</i>) dan <i>ticket_facility_entitlements</i> unik pada pasangan (<i>ticket_id</i>, <i>facility_id</i>).</li>
    <li>Nilai tarif dan promo yang berlaku saat transaksi disalin ke tabel <i>transactions</i> dan <i>transaction_vehicles</i> agar laporan historis tetap sahih.</li>
  </ol>
  <p>Beberapa keputusan implementasi perlu dicatat. Nilai enumerasi seperti peran pengguna, status transaksi, metode pembayaran, status tiket, dan status hak fasilitas disimpan sebagai <i>varchar</i> dan divalidasi oleh enum pada kode aplikasi. Kolom <i>visitors.nik</i> bertipe <i>text</i> karena disimpan dalam bentuk terenkripsi. Kolom <i>audit_logs.metadata</i> bertipe <i>json</i> dan tidak boleh memuat data sensitif. Tabel <i>promos</i> masih menyimpan kolom lama (<i>discount_percent</i>, <i>start_date</i>) di samping kolom baru (<i>discount_type</i>, <i>start_at</i>) untuk menjaga kompatibilitas data. Rekapitulasi jumlah kolom setiap tabel disajikan pada Tabel 3, sedangkan struktur rinci setiap tabel tampak pada Gambar 2.</p>`);

  add(figure("gambar-02-lrs-integrated", 2, "LRS terintegrasi: 14 tabel dengan seluruh kolom, tipe data, PK/FK, batasan U/null. Dibagi 4 panel domain (pengguna & audit; transaksi & tiket; pembayaran & gerbang; master & fasilitas). Garis FK dikonstruksi ortogonal. Kompositunikunik transaksi_vehicles & ticket_facility_entitlements tetap tercatat.", lrsIntegrated()), { land: true });

  add(`
  ${head("C", "LEGENDA SIMBOL")}
  <p class="noindent">Agar diagram dapat dibaca tanpa harus menghafal notasi, bagian ini merangkum simbol yang dipakai. Gambar 3 menjelaskan notasi ERD dan LRS, sedangkan Gambar 4 menjelaskan notasi flowchart. Simbol pada kedua gambar tersebut konsisten dengan seluruh diagram pada dokumen ini.</p>
  <p>Pada notasi ERD, persegi panjang menyatakan entitas, elips menyatakan atribut, dan belah ketupat menyatakan relasi. Nama atribut kunci dicetak tebal dan diberi garis bawah, sedangkan atribut foreign key memakai elips bergaris putus-putus. Angka 1 dan N pada ujung garis menunjukkan kardinalitas. Garis penuh berarti hubungan dijaga oleh foreign key pada basis data, sedangkan garis putus-putus berarti hubungan logis yang dijaga oleh kode aplikasi, seperti <i>transactions.promo_id</i>.</p>
  <p>Pada notasi LRS, setiap kotak mewakili satu tabel. Baris judul berisi nama tabel, sedangkan baris berikutnya berisi tanda PK atau FK, nama kolom, tipe data, serta penanda U untuk kolom unik dan <i>null</i> untuk kolom yang boleh kosong. Notasi flowchart memakai terminator untuk awal dan akhir, persegi panjang untuk proses, belah ketupat untuk keputusan, dan jajar genjang untuk data atau tabel yang dibaca sistem.</p>`);

  add(figure("gambar-03-legenda-erd-lrs", 3, "Legenda notasi Entity Relationship Diagram dan Logical Record Structure.", legendErdLrs()), { land: true });
  add(figure("gambar-04-legenda-flowchart", 4, "Legenda notasi flowchart yang dipakai pada Gambar 5 sampai Gambar 12.", legendFlow()), { land: true });

  add(`
  ${head("D", "TUJUAN DAN MANFAAT PERANCANGAN")}
  <p class="noindent">Perancangan basis data ini bertujuan menyediakan struktur penyimpanan yang mampu menampung seluruh kegiatan kunjungan wisatawan Pantai Parangtritis secara utuh, mulai dari pemesanan tiket secara online, transaksi di loket, pembayaran, penukaran tiket, check-in gerbang, sampai klaim fasilitas yang melekat pada tiket. Rancangan disusun agar sesuai dengan implementasi aplikasi, sehingga dokumen dapat dipakai sebagai acuan pengembangan, bahan pengujian, maupun lampiran laporan.</p>
  <p>Secara lebih rinci, tujuan perancangan adalah:</p>
  <ol>
    <li>menyediakan satu sumber data yang konsisten untuk transaksi online dan transaksi loket;</li>
    <li>menjaga integritas hubungan antardata melalui kunci primer, kunci asing, dan batasan unik;</li>
    <li>menyimpan nilai tarif dan promo pada saat transaksi agar laporan historis tetap sahih;</li>
    <li>mendukung validasi tiket di gerbang dan pencatatan klaim fasilitas secara terpisah;</li>
    <li>menyediakan jejak aktivitas pengguna melalui tabel audit.</li>
  </ol>
  <p>Manfaat yang diharapkan dari rancangan ini antara lain: mempercepat pelayanan loket karena data wisatawan dan kendaraan telah terstruktur; mencegah tiket ganda melalui batasan unik pada <i>tickets.visitor_id</i>; mencegah check-in berulang melalui batasan unik pada <i>transaction_checkins.transaction_id</i>; memudahkan penyusunan laporan kunjungan, pendapatan, dan penggunaan promo; serta memudahkan penelusuran kesalahan karena setiap perubahan penting tercatat pada <i>audit_logs</i>.</p>
  <p>Ruang lingkup dokumen ini dibatasi pada perancangan struktur data dan alur proses. Aspek di luar itu, seperti pengukuran performa kueri, strategi pencadangan, dan pengujian keamanan aplikasi, tidak dibahas secara mendalam. Keterbatasan lain adalah hubungan <i>transactions.promo_id</i> yang tidak diikat oleh foreign key pada basis data; konsistensinya dijaga oleh kode aplikasi dan oleh salinan nilai promo pada baris transaksi.</p>`);

  add(`
  ${head("E", "FLOWCHART SISTEM")}
  <p class="noindent">Flowchart menggambarkan urutan langkah dan keputusan pada setiap proses utama. Berbeda dengan ERD yang menekankan struktur data, flowchart menekankan siapa atau apa yang mengerjakan suatu langkah, data apa yang dibaca atau ditulis, serta pada kondisi apa suatu proses dilanjutkan atau ditolak. Delapan alur dipilih karena mewakili seluruh kegiatan platform: gambaran umum, registrasi dan login, booking online, transaksi loket, penukaran tiket online, check-in gerbang, klaim fasilitas, dan pengelolaan oleh admin.</p>
  <p>Gambar 5 menempatkan kedelapan alur dalam satu gambaran besar. Pengunjung dapat memulai kunjungan melalui dua jalur, yaitu booking online dan transaksi loket. Keduanya bertemu pada pembayaran dan penerbitan tiket, lalu berlanjut ke check-in gerbang dan klaim fasilitas. Alur registrasi dan login berlaku bagi pengunjung yang memakai jalur online, sedangkan alur penukaran tiket berlaku ketika tiket online harus dicetak menjadi tiket fisik di loket. Alur admin berjalan di sisi belakang untuk mengelola master data dan memantau kunjungan. Daftar alur beserta aktor dan tabel yang terlibat disajikan pada Tabel 4.</p>`);

  add(`
  ${table(
    4,
    "Daftar flowchart dan tabel utama yang terlibat.",
    ["Gambar", "Alur", "Aktor utama", "Tabel utama"],
    [
      ["5", "Gambaran umum sistem", "Pengunjung, petugas", "transactions, tickets"],
      ["6", "Registrasi dan login", "Pengunjung", "users"],
      ["7", "Booking online", "Pengunjung", "transactions, visitors, payments, tickets"],
      ["8", "Transaksi loket", "Kasir", "transactions, transaction_vehicles, payments, tickets"],
      ["9", "Penukaran tiket online", "Kasir", "transactions, tickets"],
      ["10", "Check-in gerbang", "Petugas gerbang", "transaction_checkins, tickets, transactions"],
      ["11", "Klaim fasilitas", "Petugas fasilitas", "ticket_facility_entitlements"],
      ["12", "Pengelolaan admin", "Admin", "tariffs, promos, facilities, audit_logs"],
    ].map((r) => [`<td class="c">${r[0]}</td>`, `<td>${r[1]}</td>`, `<td>${r[2]}</td>`, `<td class="mono">${r[3]}</td>`])
  )}`);

  add(figure("gambar-05-flow-overview", 5, "Flowchart gambaran umum alur sistem.", flowOverview()), { land: true });
  add(figure("gambar-06-flow-registrasi", 6, "Flowchart registrasi dan login pengunjung.", flowRegistrasi()), { land: true });
  add(figure("gambar-07-flow-booking", 7, "Flowchart booking tiket secara online.", flowBooking()), { land: true });
  add(figure("gambar-08-flow-loket", 8, "Flowchart transaksi di loket.", flowLoket()), { land: true });
  add(figure("gambar-09-flow-penukaran", 9, "Flowchart penukaran tiket online menjadi tiket fisik.", flowPenukaran()), { land: true });
  add(figure("gambar-10-flow-gate", 10, "Flowchart check-in tiket di gerbang masuk.", flowGate()), { land: true });
  add(figure("gambar-11-flow-fasilitas", 11, "Flowchart klaim fasilitas yang melekat pada tiket.", flowFasilitas()), { land: true });
  add(figure("gambar-12-flow-admin", 12, "Flowchart pengelolaan master data dan pemantauan oleh admin.", flowAdmin()), { land: true });

  return {
    pages: pages,
    figures: figs,
    html: `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Perancangan Database — Pantai Parangtritis</title><style>${CSS}</style></head><body>${pages.join("\n")}</body></html>`,
  };
}