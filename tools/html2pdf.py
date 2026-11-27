#!/usr/bin/env python3
"""Print a self-contained HTML page (with its own @page CSS) to an A4 PDF using headless Chromium.
  python3 tools/html2pdf.py IN.html OUT.pdf [--png DIR]
Used for the CA Foundation cheat sheets and the stand-alone Pearson vs Spearman revision sheet."""
import os, subprocess, sys
from playwright.sync_api import sync_playwright
a = sys.argv[1:]; png = None
if '--png' in a: i = a.index('--png'); png = a[i + 1]; del a[i:i + 2]
src, out = a[0], a[1]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto('file://' + os.path.abspath(src)); pg.wait_for_timeout(500)
    pg.pdf(path=out, format='A4', print_background=True, prefer_css_page_size=True); b.close()
print(subprocess.run(['pdfinfo', out], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0], 'pages ->', out)
if png:
    os.makedirs(png, exist_ok=True); subprocess.run(['pdftoppm', '-r', '60', '-png', out, os.path.join(png, 'p')])
