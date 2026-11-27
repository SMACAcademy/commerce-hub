#!/usr/bin/env python3
"""Render HTML fragments into an A4 PDF using the shared stylesheet.

Usage:
  python3 render.py MODE OUT.pdf FRAG1.html [FRAG2.html ...] [--png DIR] [--title "Footer title"]
  MODE = detail | cheat | quick   (sets <body class=MODE>)
  --png DIR  also writes page previews DIR/p-01.png ... at 60 dpi (for visual checking)
"""
import sys, os, subprocess, glob
from playwright.sync_api import sync_playwright

args = sys.argv[1:]
png_dir = None; title = "Applied Mathematics XI"
if "--png" in args:
    i = args.index("--png"); png_dir = args[i+1]; del args[i:i+2]
if "--title" in args:
    i = args.index("--title"); title = args[i+1]; del args[i:i+2]
mode, out, frags = args[0], args[1], args[2:]
here = os.path.dirname(os.path.abspath(__file__))
css = open(os.path.join(here, "style.css")).read()
body = "\n".join(open(f, encoding="utf-8").read() for f in frags)
html = f'<!doctype html><html><head><meta charset="utf-8"><title>{title}</title><style>{css}</style></head><body class="{mode}">{body}</body></html>'
tmp = os.path.abspath(out) + ".html"
open(tmp, "w", encoding="utf-8").write(html)
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page()
    pg.goto("file://" + tmp); pg.wait_for_timeout(400)
    pg.pdf(path=out, format="A4", print_background=True, prefer_css_page_size=True,
           display_header_footer=True, header_template="<div></div>",
           footer_template=f'<div style="font-size:7px;width:100%;text-align:center;color:#888;font-family:Inter">{title} · <span class="pageNumber"></span>/<span class="totalPages"></span></div>')
    b.close()
n = subprocess.run(["pdfinfo", out], capture_output=True, text=True).stdout
print([l for l in n.splitlines() if l.startswith("Pages")][0])
if png_dir:
    os.makedirs(png_dir, exist_ok=True)
    for f in glob.glob(os.path.join(png_dir, "p-*.png")): os.remove(f)
    subprocess.run(["pdftoppm", "-r", "60", "-png", out, os.path.join(png_dir, "p")])
    print("previews in", png_dir)
