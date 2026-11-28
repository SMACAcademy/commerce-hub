#!/usr/bin/env python3
"""Render HTML fragments into an A4 PDF using the shared stylesheet (same look as the Accountancy pack).

Usage:
  python render.py MODE OUT.pdf FRAG1.html [FRAG2.html ...] [--png DIR] [--title "Footer title"] [--dpi 60]
  MODE = detail | cheat | quick   (sets <body class=MODE>)
  --png DIR  also writes page previews DIR/p-01.png ... (for visual checking)

Needs Python with playwright (Chromium) and PyMuPDF (fitz) - on this Windows machine the Anaconda `python` has both.
PyMuPDF replaces poppler (pdfinfo/pdftoppm), which is not installed here.
Fonts: Inter and Poppins are loaded from Google Fonts while printing (they are embedded in the PDF); without a network
the system fallback is used and line breaks change slightly.
"""
import sys, os, glob, pathlib
from playwright.sync_api import sync_playwright
import fitz

args = sys.argv[1:]
png_dir = None; title = "Business Studies XII"; dpi = 60
if "--png" in args:
    i = args.index("--png"); png_dir = args[i+1]; del args[i:i+2]
if "--title" in args:
    i = args.index("--title"); title = args[i+1]; del args[i:i+2]
if "--dpi" in args:
    i = args.index("--dpi"); dpi = int(args[i+1]); del args[i:i+2]
mode, out, frags = args[0], args[1], args[2:]
here = os.path.dirname(os.path.abspath(__file__))
css = open(os.path.join(here, "style.css"), encoding="utf-8").read()
body = "\n".join(open(f, encoding="utf-8").read() for f in frags)
fonts = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700'
         '&family=Poppins:wght@500;600;700&display=block">')
html = (f'<!doctype html><html><head><meta charset="utf-8"><title>{title}</title>{fonts}<style>{css}</style></head>'
        f'<body class="{mode}">{body}</body></html>')
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
tmp = os.path.abspath(out) + ".html"
open(tmp, "w", encoding="utf-8").write(html)
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page()
    try:
        pg.goto(pathlib.Path(tmp).as_uri(), wait_until="networkidle", timeout=20000)
    except Exception:
        pg.goto(pathlib.Path(tmp).as_uri())
    pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
    pg.pdf(path=out, format="A4", print_background=True, prefer_css_page_size=True,
           display_header_footer=True, header_template="<div></div>",
           footer_template=f'<div style="font-size:7px;width:100%;text-align:center;color:#888;font-family:Inter">{title} · <span class="pageNumber"></span>/<span class="totalPages"></span></div>')
    b.close()
os.remove(tmp)
doc = fitz.open(out)
print(f"Pages: {len(doc)}  {os.path.basename(out)}")
if png_dir:
    os.makedirs(png_dir, exist_ok=True)
    for f in glob.glob(os.path.join(png_dir, "p-*.png")): os.remove(f)
    for n, page in enumerate(doc, 1):
        page.get_pixmap(dpi=dpi).save(os.path.join(png_dir, f"p-{n:02d}.png"))
    print("previews in", png_dir)
