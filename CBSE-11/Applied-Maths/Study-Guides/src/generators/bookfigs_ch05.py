"""Original figures for Ch 5 Book-answers questions whose book version is a picture.
Run: py -3.10 bookfigs_ch05.py   (re-runnable; updates ../frag/ch05_answers.html)

CYP 5.1 Q4 - "The diagram shows a relationship between sets A and B": arrow diagram A = {7, 8, 9} -> B = {4, 5, 6, 7}.
The arrows are read as 7 -> 4, 8 -> 5, 9 -> 6 (the book's key y = x - 3; the Book note in the answer explains the book's
slightly low third arrow). The drawing used to sit inside the hidden solution; it now sits under the question line."""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import FONT
from qfig import put, set_q, _rw
F = os.path.join(os.path.dirname(__file__), '..', 'frag', 'ch05_answers.html')
RED, BLUE = '#e11d48', '#2563eb'

A, B = [7, 8, 9], [4, 5, 6, 7]
R = [(7, 4), (8, 5), (9, 6)]
assert all(a in A and b in B for a, b in R)

W, H, ROW = 250, 150, 24
CA, CB, CY = 62, 188, 80                                      # ellipse centres
def ys(items):                                                # text baselines, centred on CY
    n = len(items); return {v: CY + (k - (n - 1) / 2) * ROW + 4 for k, v in enumerate(items)}
yA, yB = ys(A), ys(B)
els = ['<defs><marker id="bq5-ar4" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">'
       f'<path d="M0,0 L6,3 L0,6 z" fill="{RED}"/></marker></defs>',
       f'<ellipse cx="{CA}" cy="{CY}" rx="30" ry="58" fill="#fff0f3" stroke="{RED}" stroke-width="1.4"/>',
       f'<ellipse cx="{CB}" cy="{CY}" rx="30" ry="58" fill="#ebf2ff" stroke="{BLUE}" stroke-width="1.4"/>',
       f'<text x="{CA}" y="15" font-size="11" font-weight="700" text-anchor="middle" fill="{RED}" {FONT}>A</text>',
       f'<text x="{CB}" y="15" font-size="11" font-weight="700" text-anchor="middle" fill="{BLUE}" {FONT}>B</text>']
for v, y in yA.items():
    els.append(f'<text x="{CA}" y="{y:.1f}" font-size="11" text-anchor="middle" fill="#111" {FONT}>{v}</text>')
for v, y in yB.items():
    els.append(f'<text x="{CB}" y="{y:.1f}" font-size="11" text-anchor="middle" fill="#111" {FONT}>{v}</text>')
for a, b in R:
    els.append(f'<line x1="{CA + 10}" y1="{yA[a] - 4:.1f}" x2="{CB - 12}" y2="{yB[b] - 4:.1f}" stroke="{RED}" '
               f'stroke-width="1.2" marker-end="url(#bq5-ar4)"/>')
arrows = ', '.join(f'{a} to {b}' for a, b in R)
svg = (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" '
       f'aria-label="Arrow diagram: set A with 7, 8, 9; set B with 4, 5, 6, 7; arrows {arrows}">' + ''.join(els) + '</svg>')

# remove the old copy of the drawing from inside the solution (first run only)
def drop_old(s):
    b = s.index('<div class="ex bq" id="cyp-5-1-q4">')
    m = re.compile(r'<svg viewBox="0 0 260 142"[^>]*>.*?</svg>', re.S).search(s, b)
    if m and 'ch5ans-ar4' in m.group(0) and m.start() < s.index('<div class="ex bq"', b + 10):
        return s[:m.start()] + s[m.end():]
    return s
_rw(F, drop_old)
put(F, 'cyp-5-1-q4', svg)
set_q(F, 'cyp-5-1-q4', 'The arrow diagram below shows a relation from A = {7, 8, 9} to B = {4, 5, 6, 7}. Write the relation '
      'in (i) set-builder form (ii) roster form. What are its domain and range?')
print('ch05 figures written')
