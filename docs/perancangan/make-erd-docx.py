# Membuat laporan ERD dalam format .docx dari out/report-data.json.
# Jalankan dari folder docs/perancangan: python make-erd-docx.py

import json
import os

from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
DATA = json.load(open(os.path.join(OUT, "report-data.json"), encoding="utf-8"))

HEADER_BG = "E8EEF3"
BORDER = "374151"
SERIF = "Times New Roman"

doc = Document()

# ---------------------------------------------------------------- dasar
style = doc.styles["Normal"]
style.font.name = SERIF
style.font.size = Pt(12)
style.element.rPr.rFonts.set(qn("w:eastAsia"), SERIF)
style.paragraph_format.line_spacing = 1.5
style.paragraph_format.space_after = Pt(0)

sect = doc.sections[0]
sect.page_width = Mm(210)
sect.page_height = Mm(297)
sect.left_margin = Mm(25)
sect.right_margin = Mm(20)
sect.top_margin = Mm(22)
sect.bottom_margin = Mm(20)


def para(text="", size=12, bold=False, align=WD_ALIGN_PARAGRAPH.JUSTIFY, space_after=0,
         space_before=0, first_line=None, style_name=None):
    p = doc.add_paragraph(style=style_name)
    p.alignment = align
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(space_before)
    if first_line is not None:
        p.paragraph_format.first_line_indent = Mm(first_line)
    if text:
        r = p.add_run(text)
        r.font.size = Pt(size)
        r.bold = bold
        r.font.name = SERIF
    return p


def heading(text, size=14, before=0, after=4):
    p = para(text, size=size, bold=True, align=WD_ALIGN_PARAGRAPH.LEFT, space_before=before, space_after=after)
    p.paragraph_format.keep_with_next = True
    return p


def shade(cell, hex_fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_fill)
    tc_pr.append(shd)


def cell_margins(table, top=30, bottom=30, left=80, right=80):
    tbl_pr = table._tbl.tblPr
    mar = OxmlElement("w:tblCellMar")
    for tag, val in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        el = OxmlElement(f"w:{tag}")
        el.set(qn("w:w"), str(val))
        el.set(qn("w:type"), "dxa")
        mar.append(el)
    tbl_pr.append(mar)


def table(headers, rows, widths, font=9.0, center=()):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    cell_margins(t)
    for i, w in enumerate(widths):
        t.columns[i].width = Mm(w)

    hdr = t.rows[0]
    tr_pr = hdr._tr.get_or_add_trPr()
    repeat = OxmlElement("w:tblHeader")
    repeat.set(qn("w:val"), "true")
    tr_pr.append(repeat)

    for i, h in enumerate(headers):
        c = hdr.cells[i]
        c.width = Mm(widths[i])
        c.text = ""
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER if i in center else WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.line_spacing = 1.0
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        r.bold = True
        r.font.size = Pt(font)
        r.font.name = SERIF
        shade(c, HEADER_BG)

    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            c = cells[i]
            c.width = Mm(widths[i])
            c.text = ""
            p = c.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if i in center else WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.line_spacing = 1.0
            p.paragraph_format.space_after = Pt(0)
            r = p.add_run(str(val))
            r.font.size = Pt(font)
            r.font.name = SERIF
    return t


def caption(text, before=8, after=4):
    p = para(text, size=10.5, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER,
             space_before=before, space_after=after)
    p.paragraph_format.keep_with_next = True
    return p


def page_number_footer(section):
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    run._r.addnext(fld)
    for r in p.runs:
        r.font.size = Pt(10)
        r.font.name = SERIF


# ---------------------------------------------------------------- sampul
for _ in range(4):
    para("", size=12)

p = para("PERANCANGAN BASIS DATA", size=12, bold=False, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=10)
for r in p.runs:
    r.font.color.rgb = RGBColor(0x37, 0x41, 0x51)

para("DATA LENGKAP ENTITY RELATIONSHIP DIAGRAM", size=20, bold=True,
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=8)

rule = para("", align=WD_ALIGN_PARAGRAPH.CENTER, space_after=8)
pPr = rule._p.get_or_add_pPr()
bdr = OxmlElement("w:pBdr")
bottom = OxmlElement("w:bottom")
bottom.set(qn("w:val"), "single")
bottom.set(qn("w:sz"), "12")
bottom.set(qn("w:space"), "1")
bottom.set(qn("w:color"), "111111")
bdr.append(bottom)
pPr.append(bdr)

para(DATA["subject"], size=13, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=14)

for _ in range(8):
    para("", size=12)

ident = doc.add_table(rows=3, cols=2)
ident.alignment = WD_TABLE_ALIGNMENT.CENTER
ident.autofit = False
ident_rows = [("Disusun oleh", ".............................."), ("Program Studi", ".............................."), ("Tahun", "2026")]
for i, (k, v) in enumerate(ident_rows):
    for j, text in enumerate((k, ": " + v)):
        c = ident.rows[i].cells[j]
        c.width = Mm(62 if j == 0 else 78)
        c.text = ""
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(text)
        r.font.size = Pt(12)
        r.font.name = SERIF

doc.add_page_break()

# ---------------------------------------------------------------- bab 1
heading("1. Aturan Simbol")
para(
    "Entity Relationship Diagram pada laporan ini memakai notasi Chen. Entitas digambar sebagai persegi "
    "panjang, atribut sebagai elips yang menempel pada entitasnya, dan relasi sebagai belah ketupat di antara "
    "dua entitas. Atribut kunci primer ditandai garis bawah dan huruf tebal, sedangkan atribut kunci asing "
    "memakai elips bergaris putus-putus. Angka kardinalitas ditulis di ujung garis, bukan di dalam belah "
    "ketupat.", size=12, first_line=10, space_after=6,
)

caption(f"Tabel 1. Simbol dan penggunaannya")
table(
    ["No", "Bentuk", "Nama", "Dipakai untuk", "Contoh"],
    [[i + 1, s[0], s[1], s[2], s[3]] for i, s in enumerate(DATA["symbols"])],
    [8, 34, 24, 45, 54],
    font=9.0,
    center=(0,),
)

para(
    f"Seluruh isi diagram diturunkan dari skema basis data yang dipakai aplikasi, yaitu berkas migrasi pada "
    f"folder database/migrations. Jumlah entitas {DATA['summary']['entities']}, jumlah relasi "
    f"{DATA['summary']['relations']}, dan seluruh kolom berjumlah {DATA['summary']['columns']}.",
    size=12, first_line=10, space_before=6, space_after=4,
)
para(
    "Laporan ini memuat dua gambar ERD dengan data yang sama. Gambar 1 menampilkan versi kunci, yaitu hanya "
    "atribut kunci primer dan kunci asing. Gambar 2 menampilkan versi lengkap dengan seluruh atribut. Keduanya "
    "ditempatkan pada lembar A3 agar nama atribut tetap terbaca. Rincian tiap kolom juga dimuat pada Bab 4, "
    "sehingga tidak ada informasi yang hanya bergantung pada gambar.",
    size=12, first_line=10, space_after=0,
)

# ---------------------------------------------------------------- gambar (dua lembar A3)
def png_size(path):
    """Lebar dan tinggi piksel dari header PNG."""
    with open(path, "rb") as fh:
        head = fh.read(24)
    w = int.from_bytes(head[16:20], "big")
    h = int.from_bytes(head[20:24], "big")
    return w, h


def figure_page(fig, max_w, max_h):
    """Muat gambar beserta keterangannya tanpa melewati area cetak."""
    img = os.path.join(OUT, "gambar", fig["file"])
    w_px, h_px = png_size(img)
    width = min(max_w, max_h * w_px / h_px)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(img, width=Mm(width))
    p = para("", align=WD_ALIGN_PARAGRAPH.CENTER, space_after=0)
    r = p.add_run(f"Gambar {fig['id']}. ")
    r.bold = True
    r.font.size = Pt(10.5)
    r.font.name = SERIF
    r2 = p.add_run(fig["caption"])
    r2.font.size = Pt(10.5)
    r2.font.name = SERIF
    return width


a3 = doc.add_section(WD_SECTION.NEW_PAGE)
a3.orientation = WD_ORIENT.LANDSCAPE
a3.page_width = Mm(420)
a3.page_height = Mm(297)
a3.left_margin = Mm(12)
a3.right_margin = Mm(12)
a3.top_margin = Mm(10)
a3.bottom_margin = Mm(8)

figure_page(DATA["figures"][0], max_w=396, max_h=250)
doc.add_page_break()
figure_page(DATA["figures"][1], max_w=396, max_h=250)

# ---------------------------------------------------------------- bab 2 dan 3
port = doc.add_section(WD_SECTION.NEW_PAGE)
port.orientation = WD_ORIENT.PORTRAIT
port.page_width = Mm(210)
port.page_height = Mm(297)
port.left_margin = Mm(25)
port.right_margin = Mm(20)
port.top_margin = Mm(22)
port.bottom_margin = Mm(20)

heading("2. Daftar Entitas")
para(
    "Terdapat empat belas entitas. Kolom Digambar menunjukkan jumlah atribut yang tampil pada Gambar 2, "
    "sedangkan Kolom menunjukkan jumlah kolom sebenarnya pada tabel.",
    size=12, first_line=10, space_after=6,
)
caption("Tabel 2. Entitas dan perannya")
table(
    ["No", "Entitas", "Peran", "Digambar", "Kolom"],
    [
        [i + 1, e["name"], e["desc"], sum(1 for a in e["attrs"] if a["drawn"] == "ya"), len(e["attrs"])]
        for i, e in enumerate(DATA["entities"])
    ],
    [9, 42, 76, 19, 19],
    font=9.0,
    center=(0, 3, 4),
)

heading("3. Daftar Relasi", before=12)
para(
    "Hubungan antarentitas diturunkan dari foreign key pada berkas migrasi. Relasi 1:1 muncul saat kolom "
    "foreign key diberi batasan unik. Relasi promos ke transactions hanya logis, tanpa constraint pada "
    "database, sehingga digambar putus-putus.",
    size=12, first_line=10, space_after=6,
)
caption("Tabel 3. Relasi dan kardinalitas")
table(
    ["No", "Relasi", "Dari", "Ke", "Kard.", "Foreign key", "Garis", "Keterangan"],
    [[r["no"], r["name"], r["from"], r["to"], r["card"], r["fk"], r["line"], r["note"]] for r in DATA["relations"]],
    [8, 22, 25, 25, 11, 32, 16, 26],
    font=8.5,
    center=(0, 4, 6),
)

# ---------------------------------------------------------------- bab 4
doc.add_page_break()
heading("4. Atribut Lengkap per Entitas")
para(
    "Tabel berikut memuat seluruh kolom setiap tabel beserta tipe data, kunci, kebolehan kosong, dan simbol "
    "yang dipakai bila atribut tersebut digambar pada ERD. Kolom Digambar bertanda ya berarti atribut muncul "
    "pada Gambar 2.",
    size=12, first_line=10, space_after=8,
)

widths = [39, 18, 35, 11, 31, 12, 19]
for i, e in enumerate(DATA["entities"]):
    p = para(f"4.{i + 1} {e['name']} ({e['label']})", size=12, bold=True,
             align=WD_ALIGN_PARAGRAPH.LEFT, space_before=10, space_after=2)
    p.paragraph_format.keep_with_next = True
    note = e["desc"] + (" " + e["note"] if e.get("note") else "")
    p = para(note, size=9.5, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=4)
    p.paragraph_format.keep_with_next = True
    p = para(f"Tabel {i + 4}. Atribut {e['name']}", size=9.5, bold=True,
             align=WD_ALIGN_PARAGRAPH.CENTER, space_after=3)
    p.paragraph_format.keep_with_next = True
    table(
        ["Kolom", "Tipe", "Kunci", "Boleh null", "Simbol di ERD", "Digambar", "Catatan"],
        [[a["name"], a["type"], a["key"], a["nul"], a["symbol"], a["drawn"], a["note"]] for a in e["attrs"]],
        widths,
        font=8.0,
        center=(3, 5),
    )

# ---------------------------------------------------------------- bab 5
doc.add_page_break()
heading("5. Catatan Perancangan")
notes = [
    ("Kunci primer.", "Setiap tabel memakai kunci primer id bertipe bigint auto increment. Kunci ini tidak pernah berubah dan tidak memuat data pribadi."),
    ("Relasi satu ke satu.", "Tiga hubungan berkardinalitas 1:1 dijaga oleh indeks unik, yaitu payments.transaction_id, transaction_checkins.transaction_id, dan tickets.visitor_id. Batasan ini mencegah satu transaksi memiliki dua catatan pembayaran atau dua catatan check-in."),
    ("Snapshot tarif dan promo.", "Nilai tarif dan promo disalin ke transactions dan transaction_vehicles agar nominal transaksi historis tidak berubah ketika master tarif atau promo diperbarui."),
    ("Relasi logis.", "Kolom transactions.promo_id tidak diikat foreign key. Konsistensinya dijaga kode aplikasi dan oleh salinan nilai promo pada baris transaksi, sehingga pada diagram digambar putus-putus dengan catatan FK logis."),
    ("Tabel tanpa relasi.", "tariffs dibaca oleh PricingService saat menghitung tarif, sedangkan crowd_settings hanya menyimpan ambang kepadatan. Keduanya tidak memiliki foreign key sehingga tidak terhubung garis relasi."),
    ("Kardinalitas.", f"Sebanyak {DATA['summary']['oneToMany']} relasi berkardinalitas 1:N dan {DATA['summary']['oneToOne']} relasi berkardinalitas 1:1. Tiga relasi dari users ke transactions memakai kolom berbeda (user_id, cashier_user_id, redeemed_by_user_id), sehingga digambar sebagai tiga belah ketupat terpisah."),
]
for lead, body in notes:
    p = para("", size=12, first_line=10, space_after=4)
    r = p.add_run(lead + " ")
    r.bold = True
    r.font.size = Pt(12)
    r.font.name = SERIF
    r2 = p.add_run(body)
    r2.font.size = Pt(12)
    r2.font.name = SERIF

page_number_footer(doc.sections[0])

target = os.path.join(OUT, "ERD-Parangtritis.docx")
doc.save(target)
print("DOCX  :", target)
