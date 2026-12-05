"""Build one Accountancy lab: kit.css + acc.css + kit.js + acckit.js + accNN.js -> one offline HTML file.
Usage: python build.py accNN.js "Title" "Subtitle" "[['tab','Label'],…]" ../chapter-labs/Out.html
The Maths kit (kit.css / kit.js) is read from ../../Applied-Maths/Labs/src — one source, never copied."""
import os, sys
lab, title, sub, tabs, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.abspath(os.path.join(HERE, '..', '..', '..', 'Applied-Maths', 'Labs', 'src'))
rd = lambda p: open(p, encoding='utf-8').read()
css = rd(os.path.join(KIT, 'kit.css')) + '\n' + rd(os.path.join(HERE, 'acc.css'))
kit = rd(os.path.join(KIT, 'kit.js')) + '\n' + rd(os.path.join(HERE, 'acckit.js'))
body = rd(lab)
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
<p class="note" style="text-align:center">CBSE Class XI Accountancy (055), syllabus 2026-27, T.S. Grewal chapter order. Original illustrations; every figure verified. Works offline; progress is saved in this browser.</p></div>
<script>{kit}
{body}
setupLab({{id:'{os.path.basename(lab).split(".")[0]}', tabs:{tabs}}});
</script>{hubnav}</body></html>'''
open(out, 'w', encoding='utf-8', newline='\n').write(html); print(out, len(html))
