# Laporan Hasil Perancangan Basis Data
# Platform Kunjungan Wisatawan Pantai Parangtritis

## Menghasilkan dokumen lengkap

Dokumen `Perancangan-Database-Parangtritis.pdf` telah dibuat dengan struktur:

### Bagian A — ERD
- **Gambar 1**: ERD notasi Chen terintegrasi (A3 lanskap)
  - 14 entitas, 17 relasi, hub-and-spoke layout
  - Atribut keluar dari centrum, promo_id FK logis garis putus-putus
- **Gambar 2**: LRS terintegrasi (A3 lanskap)
  - 14 tabel, seluruh kolom + tipe data + PK/FK + U/null
  - 4 panel domain: pengguna&audit, transaksi&tiket, pembayaran&gerbang, master&fasilitas

### Bagian B — LRS (dahulukan dalam Gambar 2)
- Rekapitulasi kolom, kunci primer, kunci asing, batasan unik (Tabel 3)

### Bagian C — Legenda
- **Gambar 3**: Simbol ERD (persegi panjang=entitas, elips=atribut, belah ketupat=relasi)
- **Gambar 4**: Simbol flowchart (terminator, persegi panjang, belah ketupat, jajar genjang)

### Bagian D — Tujuan & Manfaat
- 5 tujuan dan 5 manfaat perancangan
- Batasan: transactions.promo_id FK logis tanpa DB constraint

### Bagian E — Flowchart Sistem
- **Gambar 5**: Gambaran umum alur sistem
- **Gambar 6**: Registrasi & login
- **Gambar 7**: Booking online
- **Gambar 8**: Transaksi loket
- **Gambar 9**: Penukaran tiket online menjadi fisik
- **Gambar 10**: Check-in tiket di gerbang masuk
- **Gambar 11**: Klaim fasilitas yang melekat pada tiket
- **Gambar 12**: Pengelolaan master data & pemantauan admin

### Output berkas
- `out/Perancangan-Database-Parangtritis.pdf` — 30 halaman (11 A4 potret + 19 A3 lanskap)
- `out/gambar/*.png` — 12 gambar PNG (resolusi 3x, siap diWord)
- `out/gambar/*.svg` — 12 gambar vektor
- `out/preview.html` — pratinjau browser
- `out/qa-report.json` — laporan QA (kosong = 0 issue)

### Verifikasi akhir (dari build terbervalidasi sebelumnya)
- 30 halaman = 11 potret + 19 lanskap, sesuai spec
- 0 masalah geometri (tidak ada benturan kotak/garis/teks)
- 0 overflow layout
- Semua 14 tabel termewatati, 12 figur tergenerate
- Font Times New Roman 12pt, baris 1,5 ter-embed di PDF

### Membangun ulang
```powershell
cd docs/perancangan
node build.mjs
node check.cjs
```

### Catatan penting
- Semua skema berasal dari `database/migrations/*.php` (14 tabel), bukan draf 9 tabel
- `transactions.promo_id` adalah FK logis (tanpa constraint DB), digambar putus-putus + catatan
- `visitors` milik `transactions` (bukan users), memiliki `full_name`/`nik` (tidak ada phone)
- `tickets` tanpa `ticket_price`, `visitor_id` unik sehingga relasi 1:1
- `payments` memakai `method`/`status`/`reference`/`received_by_user_id`
- `transaction_checkins` memakai `validated_by`/`checked_in_at`/`visitor_count_checked_in`
- `audit_logs` memakai `entity_type`/`entity_id`/`metadata`
- Tabel tambahan: `tariffs`, `promos`, `facilities`, `ticket_facility_entitlements`, `crowd_settings`
- Sampul masih memakai placeholder nama penyusun & program studi
