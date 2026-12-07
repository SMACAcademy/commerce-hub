"""Original figures / full question text for Ch 3 Book-answers questions whose book version is a picture.
Run: py -3.10 bookfigs_ch03.py   (re-runnable; updates ../frag/ch03_answers.html)

CYP 3.1 Q3 - four square figures (a)-(d), each split by vertical lines on the left and short horizontal lines on the right.
Counts read from the book figure (and used by the existing answer table): (a) 4 | 4, (b) 3 | 3, (c) 3 | 2, (d) 2 | 2.
Practice 1-6 - the book prints one shared instruction ("find the odd man out") above six option lists; it is put into each
question line so a question makes sense on its own."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import FONT
from qfig import put, set_q
F = os.path.join(os.path.dirname(__file__), '..', 'frag', 'ch03_answers.html')
BLUE = '#2b3fa8'

# ---- CYP 3.1 Q3 ------------------------------------------------------------------------------------------
FIGS = [('a', 4, 4), ('b', 3, 3), ('c', 3, 2), ('d', 2, 2)]   # (letter, vertical lines incl. divider, short lines)
S, LAB, GAP, TOP = 58, 13, 12, 8                                 # square side, label width, gap, top margin
DIV = 0.45                                                       # divider sits at 45 % of the width (as in the book)
W = len(FIGS) * (LAB + S) + (len(FIGS) - 1) * GAP + 4
H = S + 2 * TOP
els = [f'<rect x="0" y="0" width="{W}" height="{H}" rx="6" fill="#f6f7fc"/>']
for i, (letter, nv, nh) in enumerate(FIGS):
    x0 = 2 + i * (LAB + S + GAP) + LAB
    y0 = TOP
    els.append(f'<text x="{x0 - 4}" y="{y0 + 10}" font-size="11" fill="#333" text-anchor="end" {FONT}>{letter}</text>')
    els.append(f'<rect x="{x0}" y="{y0}" width="{S}" height="{S}" fill="#fff" stroke="{BLUE}" stroke-width="1.6"/>')
    for k in range(1, nv + 1):                                   # equally spaced, the last one is the divider
        x = x0 + S * DIV * k / nv
        els.append(f'<line x1="{x:.1f}" y1="{y0}" x2="{x:.1f}" y2="{y0 + S}" stroke="{BLUE}" stroke-width="1.6"/>')
    for k in range(1, nh + 1):                                   # short lines from the right edge, upper half
        y = y0 + S * DIV * k / nh
        els.append(f'<line x1="{x0 + S * 0.56:.1f}" y1="{y:.1f}" x2="{x0 + S}" y2="{y:.1f}" stroke="{BLUE}" stroke-width="1.6"/>')
desc = '; '.join(f'({l}) {nv} vertical lines on the left, {nh} short horizontal lines on the right' for l, nv, nh in FIGS)
svg = (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" '
       f'aria-label="Four squares: {desc}">' + ''.join(els) + '</svg>')
put(F, 'cyp-3-1-q3', svg)
set_q(F, 'cyp-3-1-q3', 'Find the odd man out from the four figures (a)–(d) below.')

# ---- Practice 1-6: shared instruction into each question line ---------------------------------------------
P = {1: '(a) 5720 (b) 6710 (c) 2640 (d) 4270', 2: '(a) PQXZ (b) CQBN (c) ABDF (d) PRMN',
     3: '(a) ABYZ (b) CDWX (c) EFUV (d) GHTV', 4: '(a) 16-18 (b) 56-63 (c) 96-108 (d) 86-99',
     5: '(a) Bird (b) Kite (c) Crow (d) Sparrow', 6: '(a) Bangalore (b) Nagpur (c) Bhopal (d) Ranchi'}
for n, opts in P.items():
    set_q(F, f'practice-q{n}', 'Find the odd man out: ' + opts)
print('ch03 figures written')
