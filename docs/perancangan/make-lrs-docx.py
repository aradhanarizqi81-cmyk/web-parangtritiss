# Membuat laporan LRS dalam format .docx dari out/report-lrs-data.json.
# Jalankan dari folder docs/perancangan: python make-lrs-docx.py

import json
import os

from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
DATA = json.load(open(os.path.join(OUT, "report-lrs-data.json"), encoding="utf-8"))

HEADER_BG = "E8EEF3"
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
         space_before=0, first_line=None):
    p = doc.add_paragraph()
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


# Nama tabel dan kolom panjang diberi titik potong setelah garis bawah dan
# titik, supaya Word tidak memotong di tengah kata.
ZWSP = "\u200b"


def brk(value):
    return str(value).replace("_", "_" + ZWSP).replace(".", "." + ZWSP)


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

para("LOGICAL RECORD STRUCTURE", size=20, bold=True,
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=2)
para("(LRS) DATA LENGKAP", size=17, bold=True,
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
ident_rows = [("Disusun oleh", ".............................."),
              ("Program Studi", ".............................."),
              ("Tahun", "2026")]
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
heading("1. Notasi Logical Record Structure")
para(
    "Logical Record Structure menggambarkan susunan record setiap tabel, bukan hubungan konseptual seperti "
    "pada ERD. Satu tabel digambar sebagai satu kotak. Di dalam kotak, setiap baris mewakili satu kolom "
    "beserta tipe datanya. Kunci primer ditandai nama kolom yang tebal dan bergaris bawah, kunci asing "
    "diberi badge FK dan disambung garis ke tabel induk, sedangkan kolom unik diberi badge U. Angka 1 dan N "
    "atau 1 dan 1 ditulis di ujung garis untuk menunjukkan kardinalitas.",
    size=12, first_line=10, space_after=6,
)

caption("Tabel 1. Notasi yang dipakai pada gambar LRS")
table(
    ["No", "Bentuk", "Nama", "Arti"],
    [[i + 1, s[0], s[1], s[2]] for i, s in enumerate(DATA["legend"])],
    [9, 28, 38, 90],
    font=9.0,
    center=(0,),
)

s = DATA["summary"]
para(
    f"Gambar LRS memuat {s['tables']} tabel, {s['columns']} kolom, dan {s['oneToMany'] + s['oneToOne']} relasi. "
    f"Terdapat {s['pk']} kunci primer, {s['fk']} kolom kunci asing berconstraint, {s['logical']} kunci asing logis, "
    f"dan {s['unique']} kolom unik. Seluruh angka dihitung langsung dari skema basis data aplikasi pada berkas "
    "migrasi, sehingga tidak ada kolom yang hanya muncul di gambar tanpa tercatat pada laporan.",
    size=12, first_line=10, space_before=6, space_after=4,
)
para(
    "Gambar 3 melanjutkan penomoran gambar laporan ERD (Gambar 1 dan Gambar 2). Rincian setiap kolom juga "
    "dimuat pada Bab 4, jadi pembaca tidak perlu membaca gambar berukuran besar untuk memeriksa satu kolom.",
    size=12, first_line=10, space_after=0,
)

# ---------------------------------------------------------------- gambar A3
def png_size(path):
    with open(path, "rb") as fh:
        head = fh.read(24)
    return int.from_bytes(head[16:20], "big"), int.from_bytes(head[20:24], "big")


a3 = doc.add_section(WD_SECTION.NEW_PAGE)
a3.orientation = WD_ORIENT.LANDSCAPE
a3.page_width = Mm(420)
a3.page_height = Mm(297)
a3.left_margin = Mm(12)
a3.right_margin = Mm(12)
a3.top_margin = Mm(10)
a3.bottom_margin = Mm(8)

fig = DATA["figure"]
img = os.path.join(OUT, "gambar", fig["file"])
w_px, h_px = png_size(img)
max_w, max_h = 396, 250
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

# ---------------------------------------------------------------- bab 2 dan 3
port = doc.add_section(WD_SECTION.NEW_PAGE)
port.orientation = WD_ORIENT.PORTRAIT
port.page_width = Mm(210)
port.page_height = Mm(297)
port.left_margin = Mm(25)
port.right_margin = Mm(20)
port.top_margin = Mm(22)
port.bottom_margin = Mm(20)

heading("2. Daftar Tabel")
para(
    "Setiap tabel pada gambar LRS dihitung jumlah kolomnya. Kolom PK, FK, FK logis, dan U menunjukkan "
    "banyaknya kolom dengan peran tersebut di dalam tabel.",
    size=12, first_line=10, space_after=6,
)
caption("Tabel 2. Tabel dan jumlah kolomnya")
rows = []
for i, t in enumerate(DATA["tables"]):
    col = t["columns"]
    rows.append([
        i + 1,
        brk(t["name"]),
        t["desc"],
        len(col),
        sum(1 for c in col if "PK" in c["key"]),
        sum(1 for c in col if "FK" in c["key"] and "FK*" not in c["key"]),
        sum(1 for c in col if "FK*" in c["key"]),
        sum(1 for c in col if "U" in c["key"]),
    ])
table(
    ["No", "Tabel", "Peran", "Kolom", "PK", "FK", "FK*", "U"],
    rows,
    [8, 44, 57, 12, 11, 11, 11, 11],
    font=8.5,
    center=(0, 3, 4, 5, 6, 7),
)

doc.add_page_break()
heading("3. Daftar Relasi")
para(
    "Relasi pada LRS dibaca dari kunci asing. Arah garis berangkat dari kunci primer tabel induk menuju "
    "baris kunci asing pada tabel anak. Relasi 1:1 muncul saat kolom kunci asing diberi batasan unik. "
    "Relasi promos ke transactions hanya logis, sehingga digambar putus-putus.",
    size=12, first_line=10, space_after=6,
)
caption("Tabel 3. Relasi, foreign key, dan kardinalitas")
table(
    ["No", "Relasi", "Dari", "Ke", "Kard.", "Foreign key", "Garis", "Keterangan"],
    [[r["no"], r["name"], brk(r["from"]), brk(r["to"]), r["card"], brk(r["fk"]), r["line"], r["note"]]
     for r in DATA["relations"]],
    [7, 19, 25, 29, 10, 39, 14, 22],
    font=8.0,
    center=(0, 4, 6),
)

# ---------------------------------------------------------------- bab 4
doc.add_page_break()
heading("4. Rincian Kolom per Tabel")
para(
    "Tabel berikut memuat seluruh kolom setiap tabel. Kolom Kunci berisi PK untuk kunci primer, FK untuk "
    "kunci asing berconstraint, FK* untuk kunci asing logis, dan U untuk kolom unik. Kolom Null menunjukkan "
    "apakah kolom boleh bernilai kosong.",
    size=12, first_line=10, space_after=8,
)

widths = [47, 21, 19, 12, 66]
for i, t in enumerate(DATA["tables"]):
    p = para(f"4.{i + 1} {t['name']} ({t['label']})", size=12, bold=True,
             align=WD_ALIGN_PARAGRAPH.LEFT, space_before=10, space_after=2)
    p.paragraph_format.keep_with_next = True
    note = t["desc"] + (" " + t["note"] if t.get("note") else "")
    p = para(note, size=9.5, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=4)
    p.paragraph_format.keep_with_next = True
    p = para(f"Tabel {i + 4}. Kolom {t['name']}", size=9.5, bold=True,
             align=WD_ALIGN_PARAGRAPH.CENTER, space_after=3)
    p.paragraph_format.keep_with_next = True
    table(
        ["Kolom", "Tipe", "Kunci", "Null", "Catatan"],
        [[brk(c["name"]), c["type"], c["key"], c["nul"], c["note"]] for c in t["columns"]],
        widths,
        font=8.2,
        center=(3,),
    )

# ---------------------------------------------------------------- bab 5
doc.add_page_break()
heading("5. Catatan LRS")
notes = [
    ("Satu kotak satu tabel.",
     f"Gambar LRS memuat {s['tables']} kotak tabel dan {s['columns']} baris kolom. Seluruh kolom dari skema "
     "basis data ditampilkan, termasuk kolom teknis seperti created_at dan updated_at."),
    ("Kunci primer.",
     f"Setiap tabel memakai kunci primer id bertipe bigint auto increment, sehingga terdapat {s['pk']} kunci "
     "primer. Kunci ini tidak memuat data pribadi dan tidak pernah berubah."),
    ("Kunci asing.",
     f"Ada {s['fk']} kolom kunci asing berconstraint dan {s['logical']} kunci asing logis. Kunci asing logis "
     "adalah transactions.promo_id yang menunjuk promos.id tanpa constraint basis data, sehingga digambar "
     "putus-putus dan diberi badge FK*."),
    ("Relasi satu ke satu.",
     "Tiga kolom kunci asing diberi batasan unik sehingga pasangannya tepat satu baris, yaitu "
     "payments.transaction_id, transaction_checkins.transaction_id, dan tickets.visitor_id."),
    ("Tabel tanpa relasi.",
     "tariffs dan crowd_settings tidak memiliki kunci asing. tariffs dibaca oleh PricingService saat "
     "menghitung tarif, sedangkan crowd_settings menyimpan ambang kepadatan."),
    ("Hubungan dengan ERD.",
     "ERD memakai notasi Chen untuk menjelaskan konsep antarentitas, sedangkan LRS menunjukkan bentuk record "
     "yang dipakai aplikasi. Keduanya diturunkan dari skema yang sama sehingga jumlah tabel, kolom, dan relasi "
     "selalu konsisten."),
    ("Batas gambar.",
     "LRS tidak menggambar indeks, trigger, dan constraint lain di luar kunci. Hal itu dijelaskan pada berkas "
     "migrasi dan tidak memengaruhi struktur record."),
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

target = os.path.join(OUT, "LRS-Parangtritis.docx")
doc.save(target)
print("DOCX  :", target)
