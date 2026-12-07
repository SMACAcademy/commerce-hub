"""Ch 4 Notes: the CS/PS figure that the Misc Q4 solution refers to ("the two triangles in the figure") was missing.
Drawn from the demand and supply lines found in that solution. Run: py -3.10 bookfigs_ch04.py (re-runnable; updates ../frag/ch04_detail.html)
(The Book answers questions of Ch 4 have no book figures: the exercise pages are formulas, and the case study pictures are photos of the fish.)"""
import os, sys
from fractions import Fraction as Fr
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from svgplot import Plot
from qfig import put_after
F = os.path.join(HERE, '..', 'frag', 'ch04_detail.html')
GREEN, GREEN_T, DEM = '#059669', '#065f46', '#0f766e'
ORANGE, ORANGE_T, SUP = '#d97706', '#7c2d12', '#b45309'

# Misc Q4: at ₹8 demand = supply = 30; demand 0 at ₹12, supply 0 at ₹5 (both linear)
D = lambda x: 12 - Fr(2, 15) * x          # through (0, 12) and (30, 8)
S = lambda x: 5 + Fr(1, 10) * x           # through (0, 5) and (30, 8)
x0, p0 = 30, 8
assert D(x0) == p0 and S(x0) == p0 and D(0) == 12 and S(0) == 5
CS = Fr(1, 2) * x0 * (D(0) - p0); PS = Fr(1, 2) * x0 * (p0 - S(0))
assert (CS, PS) == (60, 45)              # the values printed in the Notes solution

p = Plot(260, 180, (0, 62), (0, 14), pad=(22, 12, 14, 16), xstep=10, ystep=2, axis_names=('x', 'p'))
poly = lambda pts, col, op: p.raw('<polygon points="' + ' '.join(f'{p.X(a):.1f},{p.Y(b):.1f}' for a, b in pts)
                                  + f'" fill="{col}" fill-opacity="{op}" stroke="none"/>')
poly([(0, 12), (x0, p0), (0, p0)], GREEN, 0.45)
poly([(0, p0), (x0, p0), (0, 5)], ORANGE, 0.5)
p.func(lambda x: float(D(x)), 0, 62, color=DEM, width=1.8)
p.func(lambda x: float(S(x)), 0, 62, color=SUP, width=1.8)
p.seg(x0, 0, x0, p0, color='#94a3b8', width=1, dash='3,2')
p.dot(x0, p0, color='#334155', r=2.4)
p.text(40, 7.4, 'E(30, 8)', color='#334155', size=8.5, bold=True)   # in the open wedge right of E, clear of both lines
p.text(3, 9.05, f'CS = {CS}', color=GREEN_T, size=9, bold=True)
p.text(3, 6.75, f'PS = {PS}', color=ORANGE_T, size=9, bold=True)
p.text(50, float(D(50)), 'demand', color=DEM, size=8.5, bold=True, anchor='end', dy=13)
p.text(60, float(S(60)), 'supply', color=SUP, size=8.5, bold=True, anchor='end', dy=-8)
svg = p.svg().replace('<svg ', '<svg role="img" aria-label="Demand line falling from (0, 12) and supply line rising from (0, 5) '
                      'meet at E(30, 8); the green triangle above p = 8 is the consumers\' surplus 60, the orange triangle below it '
                      'is the producers\' surplus 45" ', 1)
fig = ('<div class="fig">' + svg + '<div class="cap">Demand p = 12 − 2x/15 and supply p = 5 + x/10 meet at E(30, 8): '
       'green = CS = 60, orange = PS = 45.</div></div>')
put_after(F, 'ch04-misc-q4', '(the two triangles in the figure).</div></div>', '\n' + fig)
print('ch04 Notes figure written')
