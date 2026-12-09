"""Draw the link-preview picture site/icons/og.png (1200 x 630): shown by WhatsApp, search engines and GitHub
(upload the same file as the repository's social preview: Settings → General → Social preview).
Edit the lines below when the subjects change, then run:  py -3.10 tools/make_og.py   (needs playwright + Chromium)."""
import os, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
LINE1 = 'CBSE commerce · Class 11 and 12'
LINE2 = 'Accountancy · Business Studies · Economics · Applied Maths'
PILLS = ['Notes & cheat sheets', 'Interactive labs', 'Flashcards', 'Practice tests']
FOOT = 'Free · No sign-in · Works on any phone · Saves for offline'
URL = 'smacacademy.github.io/commerce-hub'
icon = (ROOT / 'site/icons/icon.svg').read_text(encoding='utf-8')
pills = ''.join(f'<span>{p}</span>' for p in PILLS)
HTML = f'''<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=IBM+Plex+Sans:wght@500;600;700&display=swap" rel="stylesheet">
<style>
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;font-family:'IBM Plex Sans','Segoe UI',sans-serif;color:#fff;
  background:radial-gradient(circle at 92% 8%,rgba(255,214,102,.22),transparent 34%),linear-gradient(135deg,#2747A6,#1B2C6E);padding:64px 80px;position:relative}}
.brand{{display:flex;align-items:center;gap:28px}} .brand .ic{{width:104px;height:104px;border-radius:26px;background:#fff;display:grid;place-items:center}}
.brand .ic svg{{width:84px;height:84px}}
h1{{font-family:'Bricolage Grotesque',sans-serif;font-size:96px;letter-spacing:-2px;line-height:1}}
.l1{{margin-top:40px;font-size:38px;font-weight:700}} .l2{{margin-top:8px;font-size:33px;font-weight:700;color:#FFD666}}
.pills{{margin-top:30px;display:flex;gap:14px;flex-wrap:wrap}} .pills span{{border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);border-radius:999px;padding:9px 20px;font-size:23px;font-weight:600}}
.foot{{position:absolute;left:80px;right:80px;bottom:52px;display:flex;justify-content:space-between;font-size:23px;font-weight:500;opacity:.92}}
.foot b{{color:#FFD666;font-weight:600}}
</style></head><body>
<div class="brand"><div class="ic">{icon}</div><h1>Study Hub</h1></div>
<div class="l1">{LINE1}</div><div class="l2">{LINE2}</div>
<div class="pills">{pills}</div>
<div class="foot"><span>{FOOT}</span><b>{URL}</b></div>
</body></html>'''
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.set_content(HTML, wait_until='networkidle'); pg.wait_for_timeout(300)
    out = ROOT / 'site/icons/og.png'; pg.screenshot(path=str(out)); b.close()
print('wrote', out)
