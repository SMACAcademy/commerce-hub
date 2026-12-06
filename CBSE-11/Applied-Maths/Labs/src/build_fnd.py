"""Build one foundation lab: kit.css + fnd.css + xb.css + kit.js + fnd.js + xb.js + fndNN.js -> one offline HTML file.
Usage: python build_fnd.py fnd01.js "Title" "Subtitle" ../foundation-labs/Out.html
The lab file calls setupFoundation({...}) itself (its sections, groups and readiness questions live there)."""
import os, sys
lab, title, sub, out = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
css, kit, fnd, body = rd('kit.css') + rd('fnd.css') + rd('xb.css'), rd('kit.js'), rd('fnd.js') + chr(10) + rd('xb.js'), open(lab, encoding='utf-8').read()
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))  # repo root (Study Hub index.html)
hubnav = '<script src="' + os.path.relpath(os.path.join(ROOT, 'site', 'labnav.js'), os.path.dirname(os.path.abspath(out))).replace(os.sep, '/') + '"></script>'
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<header class="top"><div><div class="sub">{sub}</div><h1>{title}</h1></div><div class="prog" id="prog"></div></header>
<div class="fapp"><aside class="fside"><nav id="tabs" role="tablist" aria-label="Sections"></nav></aside>
<div class="fmain"><div class="wrap"><main id="main" style="display:flex;flex-direction:column;gap:16px;min-width:0"></main>
<p class="note" style="text-align:center">Foundation lab for CBSE Applied Mathematics (241), Classes 11 and 12. Original explanations and questions; every answer recomputed. Works offline; progress is saved in this browser.</p></div></div></div>
<script>{kit}
{fnd}
{body}
</script>{hubnav}</body></html>'''
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, 'w', encoding='utf-8', newline='\n').write(html); print(out, len(html))
