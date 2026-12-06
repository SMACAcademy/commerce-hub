"""Build one Class XII Applied Maths lab: Class 11 kit.css + kit.js + labNN.js -> one offline HTML file.
Usage: python build.py xiiNN.js "Title" "Subtitle" "[['tab','Label'],…]" ../chapter-labs/Out.html"""
import sys
lab, title, sub, tabs, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
import os
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Labs', 'src'))  # the Class 11 kit: one source, never copied
css = open(os.path.join(KIT, 'kit.css'), encoding='utf-8').read() + open(os.path.join(KIT, 'xb.css'), encoding='utf-8').read(); kit = open(os.path.join(KIT, 'kit.js'), encoding='utf-8').read() + chr(10) + open(os.path.join(KIT, 'xb.js'), encoding='utf-8').read(); body = open(lab, encoding='utf-8').read()
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))  # repo root (Study Hub index.html)
hubnav = '<script src="' + os.path.relpath(os.path.join(ROOT, 'site', 'labnav.js'), os.path.dirname(os.path.abspath(out))).replace(os.sep, '/') + '"></script>'  # Study Hub links (site/labnav.js)
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<header class="top"><div><div class="sub">{sub}</div><h1>{title}</h1></div><div class="prog" id="prog"></div></header>
<nav class="tabs" aria-label="Topics"><div class="in" id="tabs" role="tablist"></div></nav>
<div class="wrap"><main id="main" style="display:flex;flex-direction:column;gap:16px;min-width:0"></main>
<p class="note" style="text-align:center">CBSE Class XII Applied Mathematics (241), syllabus 2026-27; built from the CBSE Student Support Material (2021). Works offline; progress is saved in this browser.</p></div>
<script>{kit}
{body}
setupLab({{id:'{os.path.basename(lab).split(".")[0]}', tabs:{tabs}}});
</script>{hubnav}</body></html>'''
open(out, 'w', encoding='utf-8', newline='\n').write(html); print(out, len(html))  # LF on every OS: identical output on Windows and Linux
