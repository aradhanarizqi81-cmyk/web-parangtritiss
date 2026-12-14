# Data Lengkap ERD (Notasi Chen)
# Platform Kunjungan Wisatawan Pantai Parangtritis

Sumber data: `docs/perancangan/src/model.mjs` (diturunkan dari `database/migrations`).
Dokumen ini memuat seluruh isi ERD: 14 entitas, seluruh atribut, dan 17 relasi, beserta bentuk simbol untuk setiap butir.

## 1. Aturan simbol

| No | Bentuk yang digambar | Nama | Dipakai untuk | Contoh di ERD ini |
| --- | --- | --- | --- | --- |
| 1 | Persegi panjang bergaris penuh | Entitas | Satu tabel atau himpunan objek | `USERS`, `TRANSACTIONS`, `TICKETS` (14 buah) |
| 2 | Persegi panjang bergaris ganda | Entitas lemah | Entitas yang hidupnya bergantung entitas lain | Tidak dipakai, semua entitas berdiri sendiri |
| 3 | Elips bergaris penuh | Atribut | Satu kolom biasa | `visitors.full_name`, `payments.amount` |
| 4 | Elips, nama digarisbawahi dan dicetak tebal | Atribut kunci primer (PK) | Kolom `id` pada setiap tabel | `users.id`, `tickets.id` |
| 5 | Elips bergaris putus-putus | Atribut kunci asing (FK) | Kolom yang menyimpan kunci tabel lain | `transactions.user_id`, `visitors.transaction_id` |
| 6 | Elips bergaris ganda | Atribut multinilai | Satu sel berisi banyak nilai | Tidak dipakai, semua kolom sudah 1NF |
| 7 | Elips bergaris putus-putus dengan nama bergaris bawah | Atribut turunan | Nilai hasil perhitungan | Tidak dipakai, nilai dihitung aplikasi |
| 8 | Belah ketupat bergaris penuh | Relasi | Penghubung dua entitas | `memiliki`, `menerbitkan`, `dibayar melalui` |
| 9 | Belah ketupat bergaris ganda | Relasi lemah | Relasi milik entitas lemah | Tidak dipakai |
| 10 | Garis penuh dengan angka `1` dan `N` di ujung | Relasi 1:N | Satu baris kiri memiliki banyak baris kanan | `transactions` 1 : N `visitors` |
| 11 | Garis penuh dengan angka `1` dan `1` di ujung | Relasi 1:1 | Satu baris berpasangan tepat satu baris | `transactions` 1 : 1 `payments` |
| 12 | Garis putus-putus | Relasi logis (tanpa FK di database) | Hubungan yang dijaga kode aplikasi, bukan constraint | `promos` - - - `transactions` lewat `promo_id` |

Aturan tambahan:

- Entitas digambar sebagai persegi panjang, atribut sebagai elips yang menempel pada entitasnya, relasi sebagai belah ketupat di antara dua entitas.
- Angka kardinalitas ditulis di ujung garis, bukan di dalam belah ketupat.
- Nama relasi ditulis di dalam belah ketupat memakai kata kerja, misalnya `membuat`, bukan nama tabel.
- `transactions.promo_id` tetap elips putus-putus dan garisnya putus-putus, lalu diberi catatan kecil `FK logis`.

## 2. Daftar 14 entitas (kotak persegi panjang)

| No | Entitas | Label di dalam kotak | Peran | Atribut digambar | Kolom total | Posisi disarankan |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `users` | USERS | Akun pengguna (visitor, admin, cashier, gate_staff) | 6 | 10 | Kiri atas, agak jauh dari pusat |
| 2 | `tariffs` | TARIFFS | Master tarif non-kendaraan | 5 | 7 | Tepi kiri luar, tanpa garis relasi |
| 3 | `vehicle_types` | VEHICLE_TYPES | Master jenis kendaraan dan tarifnya | 5 | 7 | Kanan atas |
| 4 | `transactions` | TRANSACTIONS | Kepala transaksi kunjungan, online maupun loket | 12 | 28 | Tengah kanvas (pusat hub-and-spoke) |
| 5 | `visitors` | VISITORS | Identitas setiap anggota rombongan | 4 | 6 | Kiri tengah, di bawah users |
| 6 | `tickets` | TICKETS | Tiket per wisatawan, terbit setelah pembayaran sukses | 6 | 8 | Kiri bawah, di bawah visitors |
| 7 | `payments` | PAYMENTS | Catatan pembayaran, satu baris per transaksi | 7 | 10 | Kanan atas, sejajar transactions |
| 8 | `transaction_vehicles` | TRANSACTION_VEHICLES | Rincian kendaraan per transaksi | 6 | 8 | Kanan tengah, di bawah vehicle_types |
| 9 | `transaction_checkins` | TRANSACTION_CHECKINS | Rekaman check-in gerbang, satu baris per transaksi | 5 | 7 | Kanan tengah, di bawah payments |
| 10 | `audit_logs` | AUDIT_LOGS | Jejak aktivitas sistem | 6 | 8 | Kanan bawah |
| 11 | `promos` | PROMOS | Master promo dan masa berlaku | 10 | 21 | Kiri bawah luar, di bawah visitors |
| 12 | `facilities` | FACILITIES | Katalog fasilitas yang melekat pada tiket | 5 | 7 | Bawah kiri |
| 13 | `ticket_facility_entitlements` | TICKET_FACILITY_ENTITLEMENTS | Hak fasilitas per tiket, tabel asosiatif | 7 | 11 | Bawah tengah, di bawah transactions |
| 14 | `crowd_settings` | CROWD_SETTINGS | Ambang kepadatan pengunjung | 4 | 6 | Tepi kiri bawah, tanpa garis relasi |

Atribut yang digambar sengaja dibatasi pada kunci dan kolom penting agar garis tidak bertumpuk. Kolom sisanya tetap tampil di LRS dan pada tabel bagian 3.

## 3. Atribut lengkap per entitas

Kolom **Simbol** adalah bentuk yang harus digambar dan ditempelkan pada persegi panjang entitasnya.
Kolom **Gambar** menandai atribut yang muncul di diagram Chen terintegrasi.

### 3.1 `users` (USERS)

> Akun pengguna: wisatawan, admin, kasir loket, dan petugas gerbang.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `name` | varchar | - | tidak | Elips garis penuh | ya |  |
| `email` | varchar | U | tidak | Elips garis penuh, beri catatan U | ya |  |
| `email_verified_at` | datetime | - | ya | Elips garis penuh | - |  |
| `password` | varchar | - | tidak | Elips garis penuh | ya |  |
| `role` | varchar | - | tidak | Elips garis penuh | ya | visitor/admin/cashier/gate_staff |
| `phone` | varchar(32) | - | ya | Elips garis penuh | ya |  |
| `remember_token` | varchar(100) | - | ya | Elips garis penuh | - |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `email`.

### 3.2 `tariffs` (TARIFFS)

> Master tarif non-kendaraan (tarif wisatawan) yang dipakai PricingService.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `code` | varchar | U | tidak | Elips garis penuh, beri catatan U | ya |  |
| `name` | varchar | - | tidak | Elips garis penuh | ya |  |
| `unit_tariff` | int | - | tidak | Elips garis penuh | ya |  |
| `active` | boolean | - | tidak | Elips garis penuh | ya | default true |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `code`.

### 3.3 `vehicle_types` (VEHICLE_TYPES)

> Master jenis kendaraan beserta tarif satuannya.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `code` | varchar | U | tidak | Elips garis penuh, beri catatan U | ya | motorcycle/car/bus_truck |
| `name` | varchar | - | tidak | Elips garis penuh | ya |  |
| `unit_tariff` | int | - | tidak | Elips garis penuh | ya |  |
| `active` | boolean | - | tidak | Elips garis penuh | ya |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `code`.

### 3.4 `transactions` (TRANSACTIONS)

> Kepala transaksi kunjungan (booking online maupun loket) beserta snapshot tarif dan promo.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `transaction_code` | varchar | U | tidak | Elips garis penuh, beri catatan U | ya | TRX-YYYYMMDD-XXXXXX |
| `barcode_token` | varchar | U | tidak | Elips garis penuh, beri catatan U | ya | token check-in gerbang |
| `user_id` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | ya | pemilik booking online |
| `cashier_user_id` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | ya | kasir pencatat |
| `source` | varchar | - | tidak | Elips garis penuh | ya | online/counter |
| `visit_date` | date | - | tidak | Elips garis penuh | ya |  |
| `visitor_count` | smallint | - | tidak | Elips garis penuh | ya |  |
| `visitor_unit_tariff` | int | - | tidak | Elips garis penuh | - | snapshot |
| `visitor_total` | int | - | tidak | Elips garis penuh | - |  |
| `vehicle_total` | int | - | tidak | Elips garis penuh | - |  |
| `total_amount` | int | - | tidak | Elips garis penuh | ya |  |
| `status` | varchar | - | tidak | Elips garis penuh | ya | pending/paid/checked_in/cancelled |
| `redemption_token` | varchar(64) | U | ya | Elips garis penuh, beri catatan U | ya | penukaran tiket online |
| `redeemed_at` | datetime | - | ya | Elips garis penuh | - |  |
| `redeemed_by_user_id` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | - |  |
| `promo_id` | bigint | - | ya | Elips garis penuh | ya | FK logis ke promos.id |
| `promo_name` | varchar | - | ya | Elips garis penuh | - |  |
| `promo_discount_type` | varchar | - | ya | Elips garis penuh | - |  |
| `promo_discount_value` | decimal(8,2) | - | ya | Elips garis penuh | - |  |
| `promo_applies_to` | varchar(20) | - | ya | Elips garis penuh | - |  |
| `discount_amount` | decimal(10,2) | - | ya | Elips garis penuh | - |  |
| `discount_base` | int | - | ya | Elips garis penuh | - |  |
| `subtotal_before_discount` | decimal(10,2) | - | ya | Elips garis penuh | - |  |
| `discount_detail` | text | - | ya | Elips garis penuh | - |  |
| `promo_skip_reason` | varchar(100) | - | ya | Elips garis penuh | - |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `transaction_code`, `barcode_token`, `redemption_token`.

Catatan entitas: Snapshot tarif dan promo disimpan agar nilai transaksi historis tidak berubah ketika tarif/promo diperbarui.

### 3.5 `visitors` (VISITORS)

> Data setiap wisatawan anggota rombongan pada satu transaksi. NIK disimpan terenkripsi.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `transaction_id` | bigint | FK -> transactions.id | tidak | Elips putus-putus (FK) | ya |  |
| `full_name` | varchar | - | tidak | Elips garis penuh | ya |  |
| `nik` | text | - | tidak | Elips garis penuh | ya | terenkripsi (Laravel encrypted cast) |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

### 3.6 `tickets` (TICKETS)

> Tiket individual: satu tiket untuk satu wisatawan, diterbitkan setelah pembayaran sukses.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `transaction_id` | bigint | FK -> transactions.id | tidak | Elips putus-putus (FK) | ya |  |
| `visitor_id` | bigint | FK -> visitors.id, U | tidak | Elips putus-putus (FK unik, relasi 1:1) | ya |  |
| `ticket_code` | varchar | U | tidak | Elips garis penuh, beri catatan U | ya | TKT-YYYYMMDD-XXXXXXXX |
| `status` | varchar | - | tidak | Elips garis penuh | ya | issued/printed/used/void |
| `printed_at` | datetime | - | ya | Elips garis penuh | ya |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `visitor_id`, `ticket_code`.

### 3.7 `payments` (PAYMENTS)

> Catatan pembayaran; satu transaksi hanya memiliki satu baris pembayaran.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `transaction_id` | bigint | FK -> transactions.id, U | tidak | Elips putus-putus (FK unik, relasi 1:1) | ya |  |
| `method` | varchar | - | tidak | Elips garis penuh | ya | cash/simulation |
| `amount` | int | - | tidak | Elips garis penuh | ya |  |
| `status` | varchar | - | tidak | Elips garis penuh | ya | pending/success/failed |
| `received_by_user_id` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | ya | petugas penerima tunai |
| `reference` | varchar | - | ya | Elips garis penuh | - | referensi simulasi SIM-... |
| `paid_at` | datetime | - | ya | Elips garis penuh | ya |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `transaction_id`.

### 3.8 `transaction_vehicles` (TRANSACTION_VEHICLES)

> Rincian kendaraan per transaksi (unik per jenis kendaraan) dengan snapshot tarif.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `transaction_id` | bigint | FK -> transactions.id | tidak | Elips putus-putus (FK) | ya |  |
| `vehicle_type_id` | bigint | FK -> vehicle_types.id | tidak | Elips putus-putus (FK) | ya |  |
| `quantity` | smallint | - | tidak | Elips garis penuh | ya |  |
| `unit_tariff` | int | - | tidak | Elips garis penuh | ya | snapshot |
| `subtotal` | int | - | tidak | Elips garis penuh | ya |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

### 3.9 `transaction_checkins` (TRANSACTION_CHECKINS)

> Rekaman check-in gerbang; satu transaksi hanya boleh check-in satu kali.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `transaction_id` | bigint | FK -> transactions.id, U | tidak | Elips putus-putus (FK unik, relasi 1:1) | ya |  |
| `validated_by` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | ya | petugas gerbang |
| `checked_in_at` | datetime | - | tidak | Elips garis penuh | ya |  |
| `visitor_count_checked_in` | smallint | - | tidak | Elips garis penuh | ya |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `transaction_id`.

### 3.10 `audit_logs` (AUDIT_LOGS)

> Jejak aktivitas sistem: perubahan tarif, tindakan admin, pencetakan ulang tiket.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `user_id` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | ya |  |
| `action` | varchar | - | tidak | Elips garis penuh | ya |  |
| `entity_type` | varchar | - | ya | Elips garis penuh | ya |  |
| `entity_id` | bigint | - | ya | Elips garis penuh | ya |  |
| `metadata` | json | - | ya | Elips garis penuh | ya | tanpa data sensitif |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

### 3.11 `promos` (PROMOS)

> Master promo: diskon persentase atau nominal dengan masa berlaku dan prioritas.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `code` | varchar | U | tidak | Elips garis penuh, beri catatan U | ya |  |
| `name` | varchar | - | tidak | Elips garis penuh | ya |  |
| `description` | text | - | ya | Elips garis penuh | - |  |
| `discount_percent` | decimal(8,2) | - | ya | Elips garis penuh | - | legacy |
| `discount_amount` | decimal(10,2) | - | ya | Elips garis penuh | - | legacy |
| `start_date` | date | - | tidak | Elips garis penuh | - | legacy |
| `end_date` | date | - | tidak | Elips garis penuh | - | legacy |
| `status` | varchar | - | tidak | Elips garis penuh | - | legacy |
| `discount_type` | varchar | - | tidak | Elips garis penuh | ya | percent/fixed |
| `discount_value` | decimal(8,2) | - | tidak | Elips garis penuh | ya |  |
| `start_at` | date | - | tidak | Elips garis penuh | ya |  |
| `end_at` | date | - | tidak | Elips garis penuh | ya |  |
| `is_active` | boolean | - | tidak | Elips garis penuh | ya |  |
| `priority` | int | - | tidak | Elips garis penuh | ya |  |
| `applies_to` | varchar | - | tidak | Elips garis penuh | ya | all/ticket/vehicle |
| `min_purchase` | decimal(10,2) | - | ya | Elips garis penuh | - |  |
| `max_discount` | decimal(10,2) | - | ya | Elips garis penuh | - |  |
| `deleted_at` | datetime | - | ya | Elips garis penuh | - |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `code`.

### 3.12 `facilities` (FACILITIES)

> Katalog fasilitas yang dapat melekat pada tiket (contoh: minuman gratis).

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `code` | varchar(32) | U | tidak | Elips garis penuh, beri catatan U | ya |  |
| `name` | varchar | - | tidak | Elips garis penuh | ya |  |
| `is_auto_granted` | boolean | - | tidak | Elips garis penuh | ya | diberikan otomatis setelah lunas |
| `active` | boolean | - | tidak | Elips garis penuh | ya |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

Unik: `code`.

### 3.13 `ticket_facility_entitlements` (TICKET_FACILITY_ENTITLEMENTS)

> Hak fasilitas per tiket; unik per pasangan tiket dan fasilitas.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `ticket_id` | bigint | FK -> tickets.id | tidak | Elips putus-putus (FK) | ya |  |
| `facility_id` | bigint | FK -> facilities.id | tidak | Elips putus-putus (FK) | ya |  |
| `status` | varchar(32) | - | tidak | Elips garis penuh | ya | granted/redeemed/void |
| `granted_at` | datetime | - | tidak | Elips garis penuh | ya |  |
| `redeemed_at` | datetime | - | ya | Elips garis penuh | ya |  |
| `redeemed_by_user_id` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | ya |  |
| `voided_at` | datetime | - | ya | Elips garis penuh | - |  |
| `voided_by_user_id` | bigint | FK -> users.id | ya | Elips putus-putus (FK) | - |  |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

### 3.14 `crowd_settings` (CROWD_SETTINGS)

> Pengaturan ambang kepadatan pengunjung untuk indikator ramai/sepi.

| Kolom | Tipe | Kunci | Boleh null | Simbol | Gambar | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| `id` | bigint | PK | tidak | Elips garis penuh, nama digarisbawahi tebal | ya |  |
| `kapasitas_harian` | int | - | tidak | Elips garis penuh | ya |  |
| `batas_sepi` | int | - | tidak | Elips garis penuh | ya | persen |
| `batas_ramai` | int | - | tidak | Elips garis penuh | ya | persen |
| `created_at` | datetime | - | ya | Elips garis penuh | - |  |
| `updated_at` | datetime | - | ya | Elips garis penuh | - |  |

## 4. Daftar 17 relasi (belah ketupat)

| No | Tulis di belah ketupat | Entitas 1 | Entitas N / 1 | Kardinalitas | Foreign key | Jenis garis | Keterangan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `membuat` | `users` (1) | `transactions` (N) | 1:N | transactions.user_id | penuh | Pemilik booking online |
| 2 | `mencatat` | `users` (1) | `transactions` (N) | 1:N | transactions.cashier_user_id | penuh | Kasir pencatat transaksi |
| 3 | `menukarkan` | `users` (1) | `transactions` (N) | 1:N | transactions.redeemed_by_user_id | penuh | Petugas penukaran tiket |
| 4 | `menerima` | `users` (1) | `payments` (N) | 1:N | payments.received_by_user_id | penuh | Penerima pembayaran tunai |
| 5 | `memvalidasi` | `users` (1) | `transaction_checkins` (N) | 1:N | transaction_checkins.validated_by | penuh | Petugas validasi gerbang |
| 6 | `melakukan` | `users` (1) | `audit_logs` (N) | 1:N | audit_logs.user_id | penuh | Pelaku aktivitas |
| 7 | `mengklaim` | `users` (1) | `ticket_facility_entitlements` (N) | 1:N | ticket_facility_entitlements.redeemed_by_user_id | penuh | Petugas klaim fasilitas |
| 8 | `memuat` | `transactions` (1) | `visitors` (N) | 1:N | visitors.transaction_id | penuh | Isi rombongan transaksi |
| 9 | `menerbitkan` | `transactions` (1) | `tickets` (N) | 1:N | tickets.transaction_id | penuh | Tiket yang diterbitkan |
| 10 | `dibayar melalui` | `transactions` (1) | `payments` (1) | 1:1 | payments.transaction_id (unik) | penuh | Satu pembayaran per transaksi |
| 11 | `melakukan check-in` | `transactions` (1) | `transaction_checkins` (1) | 1:1 | transaction_checkins.transaction_id (unik) | penuh | Satu check-in per transaksi |
| 12 | `memiliki` | `transactions` (1) | `transaction_vehicles` (N) | 1:N | transaction_vehicles.transaction_id | penuh | Rincian kendaraan |
| 13 | `mendapat` | `visitors` (1) | `tickets` (1) | 1:1 | tickets.visitor_id (unik) | penuh | Satu tiket per wisatawan |
| 14 | `digunakan pada` | `vehicle_types` (1) | `transaction_vehicles` (N) | 1:N | transaction_vehicles.vehicle_type_id | penuh | Jenis kendaraan |
| 15 | `memperoleh` | `tickets` (1) | `ticket_facility_entitlements` (N) | 1:N | ticket_facility_entitlements.ticket_id | penuh | Hak fasilitas tiket |
| 16 | `diberikan pada` | `facilities` (1) | `ticket_facility_entitlements` (N) | 1:N | ticket_facility_entitlements.facility_id | penuh | Fasilitas yang diberikan |
| 17 | `memberi diskon` | `promos` (1) | `transactions` (N) | 1:N | transactions.promo_id (FK logis) | putus-putus | FK logis, tanpa constraint |

Catatan relasi:

- Tiga relasi `users` ke `transactions` memakai tiga FK berbeda (`user_id`, `cashier_user_id`, `redeemed_by_user_id`), jadi digambar sebagai tiga belah ketupat terpisah, bukan satu.
- `visitors` ke `tickets` berkardinalitas 1:1 karena `tickets.visitor_id` diberi batasan unik.
- `transactions` ke `payments` dan `transactions` ke `transaction_checkins` juga 1:1 karena kolom `transaction_id` di kedua tabel unik.
- `promos` ke `transactions` hanya relasi logis: `transactions.promo_id` tidak punya constraint, sehingga garisnya putus-putus.

## 5. Peta penempatan (hub-and-spoke)

`TRANSACTIONS` diletakkan di tengah karena menerima 8 garis. Entitas lain diletakkan mengelilinginya supaya garis tidak saling menyilang.

| Klaster | Isi | Alasan |
| --- | --- | --- |
| Pusat | `transactions` | Menerima 8 FK, paling banyak garis |
| Kiri | `users`, `visitors`, `tickets` | Rantai transaksi online: pemilik, rombongan, tiket |
| Kanan | `payments`, `transaction_checkins`, `audit_logs` | Hasil sampingan transaksi: bayar, masuk gerbang, jejak |
| Kanan atas | `vehicle_types`, `transaction_vehicles` | Rantai kendaraan, terpisah dari rantai wisatawan |
| Bawah | `facilities`, `ticket_facility_entitlements` | Rantai fasilitas, panjang dan bercabang dari `tickets` |
| Tepi | `promos`, `tariffs`, `crowd_settings` | `promos` hanya relasi logis; dua lainnya tanpa relasi |

Pohon relasi dari pusat:

```
TRANSACTIONS
  1:N  USERS                 lewat user_id
  1:N  USERS                 lewat cashier_user_id
  1:N  USERS                 lewat redeemed_by_user_id
  1:N  VISITORS              lewat visitors.transaction_id
  1:N  TICKETS               lewat tickets.transaction_id
  1:N  TRANSACTION_VEHICLES  lewat transaction_vehicles.transaction_id
  1:1  PAYMENTS              lewat payments.transaction_id (unik)
  1:1  TRANSACTION_CHECKINS  lewat transaction_checkins.transaction_id (unik)
  N:1  PROMOS                lewat promo_id (arah balik, garis putus-putus)

VISITORS
  1:1  TICKETS               lewat tickets.visitor_id (unik)

TICKETS
  1:N  TICKET_FACILITY_ENTITLEMENTS  lewat ticket_id

FACILITIES
  1:N  TICKET_FACILITY_ENTITLEMENTS  lewat facility_id

VEHICLE_TYPES
  1:N  TRANSACTION_VEHICLES  lewat vehicle_type_id

USERS
  1:N  PAYMENTS                  lewat received_by_user_id
  1:N  TRANSACTION_CHECKINS      lewat validated_by
  1:N  AUDIT_LOGS                lewat audit_logs.user_id
  1:N  TICKET_FACILITY_ENTITLEMENTS  lewat redeemed_by_user_id
```

Entitas tanpa relasi, letakkan di tepi agar tidak menambah garis:

- `tariffs`: tarif dibaca `PricingService` saat menghitung, tidak disimpan sebagai FK.
- `crowd_settings`: hanya pengaturan ambang batas untuk indikator ramai dan sepi.
- `audit_logs`: terhubung ke `users` lewat `user_id`, tetapi tidak terhubung ke transaksi.

## 6. Urutan menggambar

1. Gambar 14 persegi panjang dengan label kapital sesuai tabel bagian 2.
2. Untuk setiap entitas, tempel elips sesuai kolom bertanda `ya` pada bagian 3. Atribut kunci digarisbawahi dan ditebalkan, atribut FK memakai elips putus-putus.
3. Sambungkan elips ke persegi panjang entitasnya dengan garis lurus pendek. Atribut disebar ke sisi luar menjauhi `TRANSACTIONS`.
4. Gambar 17 belah ketupat sesuai bagian 4, letakkan di tengah garis antara dua entitas.
5. Tulis angka `1` dan `N` (atau `1` dan `1`) di kedua ujung garis.
6. Beri garis putus-putus khusus pada relasi `promos` ke `transactions`, lalu tulis catatan `FK logis (promo_id)`.
7. Tambahkan kotak catatan berisi keterangan simbol dari bagian 1 di sudut kanvas.

## 7. Rekapitulasi

| Ukuran | Jumlah |
| --- | --- |
| Entitas | 14 |
| Relasi | 17 |
| Relasi 1:N | 14 |
| Relasi 1:1 | 3 |
| Relasi logis (garis putus-putus) | 1 |
| Total kolom semua tabel | 144 |

