# Presentasi — Sistem Tiket & Kunjungan Pantai Parangtritis

Deck presentasi 19 slide, rasio 16:9 (1280 × 720 px), model **prototype**.

> **Output final sudah dipindahkan ke `D:\Presentasi-Parangtritis`** (PDF, PPTX, dan preview). Folder ini hanya menyimpan sumber HTML dan skrip build.

## File build

| File | Keterangan |
|---|---|
| `slides.html` | Sumber slide (hasil gabungan `part-*.html`) |
| `part-*.html` | Potongan slide yang bisa diedit |
| `render.js` | Penggambar ERD dan flowchart |
| `export.cjs` | Ekspor PDF + PNG, sekaligus cek overflow |
| `build_pptx.py` | Membuat PPTX dari PNG + speaker notes |
| `layout-report.json` | Hasil pemeriksaan overflow layout |

Jika `export.cjs` dijalankan ulang, PDF dan folder `preview` akan dibuat kembali di folder ini. Pindahkan lagi ke `D:\Presentasi-Parangtritis` bila perlu.

## Struktur isi

1. Cover
2. Latar belakang
3. Permasalahan
4. Tujuan & manfaat
5. Batasan masalah
6. Model prototype
7. Aktor & kebutuhan
8. Arsitektur sistem
9. Tahapan pengerjaan
10. Iterasi & feedback
11. Fitur per peran
12. ERD
13. Flowchart booking online
14. Flowchart transaksi loket
15. Flowchart check-in gerbang
16. Kendala & solusi
17. Pengujian
18. Kesimpulan
19. Saran & penutup

## Cara mengubah isi

Edit salah satu file `part-*.html`, lalu gabungkan ulang:

```powershell
$dir = "D:\laragon\www\web-parangtritis\docs\presentation"
$parts = @("part-head.html","part-01.html","part-02.html","part-03.html","part-04.html","part-05.html")
$text = -join ($parts | ForEach-Object { [IO.File]::ReadAllText((Join-Path $dir $_)) })
[IO.File]::WriteAllText((Join-Path $dir "slides.html"), $text, (New-Object System.Text.UTF8Encoding($false)))
```

Lalu ekspor ulang:

```powershell
cd "D:\laragon\www\web-parangtritis\docs\presentation"
node export.cjs          # PDF + PNG preview + cek layout
python build_pptx.py     # PPTX dari PNG + speaker notes
```

## Catatan

- Diagram ERD dan flowchart digambar dengan SVG/HTML di `render.js`, bukan gambar statis.
- PPTX memakai gambar full-slide agar tampilan identik dengan PDF. Untuk mengubah teks, edit HTML lalu ekspor ulang.
- Foto cover memakai `frontend/public/places/parangtritis.jpg` dari proyek.
- Isi teknis diambil dari `README.md`, `docs/DATABASE.md`, `routes/api.php`, migrasi, dan laporan verifikasi proyek.

## Yang perlu dilengkapi sebelum presentasi

- Nama kampus, program studi, mata kuliah, dosen, dan penyusun.
- Data jumlah pengunjung/tarif resmi terbaru (opsional, untuk memperkuat latar belakang).
- Screenshot aplikasi asli (opsional) jika ingin menambah slide demo.
