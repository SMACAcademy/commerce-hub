"""Original figures for Ch 7 Book-answers questions whose book version is a picture (redrawn from the maths, not copied).
Run: py -3.10 bookfigs_ch07.py   (re-runnable; updates ../frag/ch07_answers.html)"""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import Plot, FONT
from qfig import put, set_q
F = os.path.join(os.path.dirname(__file__), '..', 'frag', 'ch07_answers.html')
GREEN, PURPLE, RED, BLUE = '#2e9e44', '#9b4dde', '#e0443a', '#1f6fd1'

# CYP 7.2 Q1 — 10^x, e^x, 2^x in green, purple, red; labelled by colour only (the question asks which is which)
p = Plot(320, 220, (-4, 3.2), (0, 5.5), pad=(18, 18, 10, 16))
for f, c in ((lambda x: 10 ** x, GREEN), (lambda x: math.e ** x, PURPLE), (lambda x: 2 ** x, RED)):
    p.func(f, color=c, width=1.8)
for base, c, name in ((10, GREEN, 'green'), (math.e, PURPLE, 'purple'), (2, RED, 'red')):
    x_top = math.log(5.5) / math.log(base)          # where the curve leaves the top of the box
    p.text(x_top, 5.5, name, color=c, anchor='middle', size=9, bold=True, dy=-5)
p.dot(0, 1, color='#333', r=2.2)
put(F, 'cyp-7-2-q1', p.svg().replace('<svg ', '<svg role="img" aria-label="Three exponential curves through (0, 1): green rises steepest, then purple, then red" ', 1),
    'All three curves pass through (0, 1).')
set_q(F, 'cyp-7-2-q1', 'The graphs of h(x) = e<sup>x</sup>, g(x) = 10<sup>x</sup> and f(x) = 2<sup>x</sup> are drawn below (made in GeoGebra in the book). Which colour is which function?')

# CYP 7.3 Q1 — four graphs A–D; which are functions?
def panel(ox, oy, letter, draw):
    q = Plot(130, 112, (-1.6, 1.6), (-1.6, 1.6), pad=(6, 14, 8, 6), grid=False, ticks=False, axis_names=None)
    draw(q)
    q.raw(f'<text x="6" y="11" font-size="11" font-weight="700" fill="#333" {FONT}>{letter}</text>')
    return f'<g transform="translate({ox},{oy})">' + ''.join(q.els) + '</g>'
A = lambda q: q.poly([(-1.1, 1.0), (1.1, 1.45), (-0.9, -0.6), (1.25, -0.2)], color=BLUE)
B = lambda q: q.poly([(math.cos(t * math.pi / 60) * 1.0, math.sin(t * math.pi / 60) * 1.0) for t in range(121)], color=BLUE)
def C(q):
    q.poly([(-1.4, -1.2), (-0.8, (-0.8 - 0.1) ** 2 - 1.4)], color=BLUE)
    q.func(lambda x: (x - 0.1) ** 2 - 1.4, -0.8, 1.35, color=BLUE)
D = lambda q: q.seg(-1.35, -0.7, 1.35, -0.7, color=BLUE)
svg = ('<svg width="280" height="240" viewBox="0 0 280 240" xmlns="http://www.w3.org/2000/svg" role="img" '
       'aria-label="Four graphs: A a zig-zag whose middle stroke runs back to the left, B a circle round the origin, '
       'C a short rising line then a U-shaped curve, D a horizontal line below the x-axis">'
       '<rect x="0" y="0" width="280" height="240" rx="8" fill="#f3f8ee"/>'
       + panel(6, 6, 'A', A) + panel(144, 6, 'B', B) + panel(6, 122, 'C', C) + panel(144, 122, 'D', D) + '</svg>')
put(F, 'cyp-7-3-q1', svg)
set_q(F, 'cyp-7-3-q1', 'Which of the graphs A, B, C, D below represent functions?')
print('ch07 figures written')

# CYP 7.1 Q1 and Q4(b) — the book gives these relations as tables; show the tables (data, not a picture)
def mtab(xs, ys, cap, xh='x', yh='y'):
    rows = ''.join(f'<tr><td>{str(a).replace("-", "−")}</td><td>{str(b).replace("-", "−")}</td></tr>' for a, b in zip(xs, ys))
    return (f'<table class="c" style="width:auto;display:inline-table;margin:2px 10px;vertical-align:top">'
            f'<tr><th colspan="2">{cap}</th></tr><tr><th>{xh}</th><th>{yh}</th></tr>{rows}</table>')
T1 = ([-3, -2, 1, 1, 2], [-6, -1, 0, 5, 0]); T2 = ([-3, -2, -1, 2, 3], [4, 4, 4, 4, 4])
assert len(set(T1[0])) < len(T1[0]) and len(set(T2[0])) == len(T2[0])   # (i) repeats an input, (ii) does not
put(F, 'cyp-7-1-q1', mtab(*T1, '(i)') + mtab(*T2, '(ii)'))
set_q(F, 'cyp-7-1-q1', 'State whether y is a function of x in each of the two tables below. Justify your answer.')
X4, Y4 = [4, 5, 6, 7, 8, 9], [9, 26, 37, 50, 65, 82]
assert len(set(X4)) == len(X4)
row = lambda h, v: f'<tr><th>{h}</th>' + ''.join(f'<td>{a}</td>' for a in v) + '</tr>'
put(F, 'cyp-7-1-q4', '<table class="c" style="width:auto;margin:2px auto">'
    + row('x (input)', X4) + row('y (output)', Y4) + '</table>', 'Relation (b)')
set_q(F, 'cyp-7-1-q4', 'Which of the following relations are functions? (a) (1, 1), (2, 3), (2, 4), (3, 6) (b) the relation in the table below.')
print('ch07 tables written')
