import glob
import os

from pptx import Presentation
from pptx.util import Inches

DIR = os.path.dirname(os.path.abspath(__file__))
PREVIEW = os.path.join(DIR, "preview")
OUT = os.path.join(DIR, "Sistem-Tiket-Kunjungan-Parangtritis.pptx")

NOTES = [
    "Perkenalkan judul, model prototype, dan stack: Laravel 13, MySQL 8, Next.js 16, Tailwind CSS 4.",
    "Latar belakang: Parangtritis ramai dan fluktuatif, pengelolaan manual berisiko antrean, human error, dan rekap tidak real-time.",
    "Enam rumusan masalah. Tekankan bahwa backend menjadi sumber kebenaran tunggal untuk harga, status, tiket, dan otorisasi.",
    "Tujuan sistem dan teknis, serta manfaat untuk pengelola, wisatawan, dan petugas.",
    "Batasan: prototype akademik, pembayaran simulasi, tarif konfigurasi awal, satu lokasi.",
    "Model prototype lima tahap. Jelaskan siklus demo, evaluasi, revisi yang terjadi pada proyek ini.",
    "Empat peran: visitor, cashier, gate staff, admin. Sebutkan tanggung jawab utama masing-masing.",
    "Arsitektur: browser ke BFF Next.js, lalu Laravel API, lalu MySQL. Token di cookie HttpOnly, bukan localStorage.",
    "Sepuluh fase pengerjaan. Tekankan bahwa setiap fase didemokan sebelum lanjut.",
    "Iterasi lanjutan: promo, indikator keramaian, fasilitas per tiket, penukaran tiket online, dan perbaikan teknis.",
    "Matriks fitur per peran. Lapisan pembatasan: route role, policy, dan service.",
    "ERD: transactions adalah pusat. visitors 1-N, tickets 1-1 per visitor, payments dan checkins 1-1, kendaraan lewat transaction_vehicles.",
    "Flow booking: transaksi pending dulu, tiket baru terbit setelah pembayaran sukses. Jika gagal, visitor dapat mencoba lagi.",
    "Flow loket: tarif dihitung backend, pembayaran tunai dikonfirmasi petugas, tiket langsung terbit dan dicetak.",
    "Flow gerbang: empat validasi berurutan. Row lock, unique constraint, dan DB transaction mencegah check-in ganda.",
    "Kendala nyata: prefix API, cache autoload, MySQL tidak aktif, filter tanggal SQLite/MySQL, konkurensi, dan data sensitif.",
    "Pengujian: 17 file test PHPUnit, 4 peran, 3 jalur transaksi, 15 skenario promo, plus lint/build/E2E.",
    "Kesimpulan: prototype end-to-end berhasil, backend sebagai sumber kebenaran, model prototype mempercepat revisi. Sebutkan keterbatasan.",
    "Saran menuju produksi: payment gateway, QR dinamis, monitoring, uji keamanan/beban, deployment, dan audit retensi. Tutup dengan tanya jawab.",
]

pngs = sorted(glob.glob(os.path.join(PREVIEW, "slide-*.png")))
if len(pngs) != len(NOTES):
    raise SystemExit(f"Jumlah PNG ({len(pngs)}) tidak sama dengan jumlah catatan ({len(NOTES)}).")

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]

for png, note in zip(pngs, NOTES):
    slide = prs.slides.add_slide(blank)
    slide.shapes.add_picture(png, 0, 0, width=prs.slide_width, height=prs.slide_height)
    slide.notes_slide.notes_text_frame.text = note

prs.core_properties.title = "Sistem Tiket & Kunjungan Pantai Parangtritis"
prs.core_properties.subject = "Presentasi model prototype - Program RPL"
prs.core_properties.author = "Program RPL"
prs.core_properties.comments = "Dibuat dari source HTML di docs/presentation."

prs.save(OUT)
print("PPTX written:", OUT)
print("Slides:", len(pngs))
print("Size:", round(os.path.getsize(OUT) / (1024 * 1024), 2), "MB")
