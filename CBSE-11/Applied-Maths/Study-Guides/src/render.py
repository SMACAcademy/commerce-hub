#!/usr/bin/env python3
"""Render HTML fragments into an A4 PDF using the shared stylesheet.

Usage:
  python3 render.py MODE OUT.pdf FRAG1.html [FRAG2.html ...] [--png DIR] [--title "Footer title"]
  MODE = detail | cheat | quick   (sets <body class=MODE>)
  --png DIR  also writes page previews DIR/p-01.png ... at 60 dpi (for visual checking)
"""
import sys, os, subprocess, glob, pathlib as _pl
from playwright.sync_api import sync_playwright

args = sys.argv[1:]
png_dir = None; title = "Applied Mathematics XI"
if "--png" in args:
    i = args.index("--png"); png_dir = args[i+1]; del args[i:i+2]
if "--title" in args:
    i = args.index("--title"); title = args[i+1]; del args[i:i+2]
mode, out, frags = args[0], args[1], args[2:]
here = os.path.dirname(os.path.abspath(__file__))
css = open(os.path.join(here, "style.css"), encoding="utf-8").read()
body = "\n".join(open(f, encoding="utf-8").read() for f in frags)
body = body.replace('<details class="why">', '<details class="why" open>')  # 💡 Why notes print open in the PDFs
# Fonts: Inter + Poppins from Google Fonts (embedded in the PDF); DejaVu Sans/Serif from a local copy when they are not
# installed system-wide (matplotlib ships them, e.g. with Anaconda). Without these Chromium falls back to Arial/Times.
fonts = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700'
         '&family=Poppins:wght@500;600;700&display=block">')
try:
    import matplotlib, pathlib as _pl
    _d = _pl.Path(matplotlib.__file__).parent / "mpl-data" / "fonts" / "ttf"
    faces = []
    for fam, base in (("DejaVu Sans", "DejaVuSans"), ("DejaVu Serif", "DejaVuSerif")):
        for suf, w, st in (("", 400, "normal"), ("-Bold", 700, "normal"), ("-Oblique" if fam.endswith("Sans") else "-Italic", 400, "italic"), ("-BoldOblique" if fam.endswith("Sans") else "-BoldItalic", 700, "italic")):
            f = _d / f"{base}{suf}.ttf"
            if f.is_file():
                faces.append(f'@font-face{{font-family:"{fam}";src:local("{fam}"),url("{f.as_uri()}");font-weight:{w};font-style:{st}}}')
    fonts += "<style>" + "".join(faces) + "</style>"
except Exception:
    pass
html = f'<!doctype html><html><head><meta charset="utf-8"><title>{title}</title>{fonts}<style>{css}</style></head><body class="{mode}">{body}</body></html>'
tmp = os.path.abspath(out) + ".html"
open(tmp, "w", encoding="utf-8").write(html)
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page()
    try:
        pg.goto(_pl.Path(tmp).as_uri(), wait_until="networkidle", timeout=20000)
    except Exception:
        pg.goto("file://" + tmp)
    pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
    pg.pdf(path=out, format="A4", print_background=True, prefer_css_page_size=True,
           display_header_footer=True, header_template="<div></div>",
           footer_template=f'<div style="font-size:7px;width:100%;text-align:center;color:#888;font-family:Inter">{title} · <span class="pageNumber"></span>/<span class="totalPages"></span></div>')
    b.close()
import fitz  # PyMuPDF (poppler's pdfinfo/pdftoppm are not installed on the Windows machine)
doc = fitz.open(out)
print(f"Pages: {len(doc)}")
if png_dir:
    os.makedirs(png_dir, exist_ok=True)
    for f in glob.glob(os.path.join(png_dir, "p-*.png")): os.remove(f)
    for i, p in enumerate(doc, 1):
        p.get_pixmap(dpi=60).save(os.path.join(png_dir, f"p-{i:03d}.png"))
    print("previews in", png_dir)
