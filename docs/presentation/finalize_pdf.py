import os

import pymupdf

DIR = os.path.dirname(os.path.abspath(__file__))
PDF = os.path.join(DIR, "Sistem-Tiket-Kunjungan-Parangtritis.pdf")
TMP = os.path.join(DIR, "_final.pdf")

TITLES = [
    "Cover",
    "Latar Belakang",
    "Permasalahan",
    "Tujuan & Manfaat",
    "Batasan Masalah",
    "Model Prototype",
    "Aktor & Kebutuhan",
    "Arsitektur Sistem",
    "Tahapan Pengerjaan",
    "Iterasi & Feedback",
    "Fitur per Peran",
    "ERD",
    "Flowchart Booking Online",
    "Flowchart Transaksi Loket",
    "Flowchart Check-in Gerbang",
    "Kendala & Solusi",
    "Pengujian",
    "Kesimpulan",
    "Saran & Penutup",
]

doc = pymupdf.open(PDF)
if doc.page_count != len(TITLES):
    raise SystemExit(f"Page count {doc.page_count} != {len(TITLES)}")

doc.set_toc([[1, title, i + 1] for i, title in enumerate(TITLES)])
doc.set_metadata({
    "title": "Sistem Tiket & Kunjungan Pantai Parangtritis",
    "author": "Program RPL",
    "subject": "Presentasi model prototype",
    "keywords": "tiket, kunjungan, Parangtritis, prototype, Laravel, Next.js, RPL",
    "creator": "HTML slide deck",
    "producer": "Playwright + PyMuPDF",
})
doc.save(TMP, garbage=3, deflate=True)
doc.close()
os.replace(TMP, PDF)

doc = pymupdf.open(PDF)
print("PDF pages:", doc.page_count)
print("TOC entries:", len(doc.get_toc()))
print("Size MB:", round(os.path.getsize(PDF) / (1024 * 1024), 2))
