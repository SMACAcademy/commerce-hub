"""Original figures for Ch 6 questions whose book version has a picture (redrawn from the maths, not copied).
Run: py -3.10 bookfigs_ch06.py   (re-runnable; updates ../frag/ch06_answers.html and ../frag/ch06_detail.html)"""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import Plot, FONT
from qfig import put, put_after
D = os.path.join(os.path.dirname(__file__), '..', 'frag')
ANS, NOTES = os.path.join(D, 'ch06_answers.html'), os.path.join(D, 'ch06_detail.html')
RED = '#e0443a'

# Case study 34 — superball dropped from 80 m, every rebound reaches 3/4 of the previous height (height–time picture).
# Physics only fixes the shape: a fall from height h takes sqrt(2h/g) s, so each arc is a parabola h - g(t - tp)^2 / 2.
g, H0, R, N = 9.8, 80.0, 0.75, 8
tf = lambda h: math.sqrt(2 * h / g)
arcs, t = [], 0.0
arcs.append((0.0, tf(H0), lambda x: H0 - g * x * x / 2))        # first drop: from the top (t = 0) to the ground
t = tf(H0); h = H0
for k in range(N):
    h *= R; T = tf(h); tp = t + T
    arcs.append((t, t + 2 * T, (lambda hh, tt: (lambda x: hh - g * (x - tt) ** 2 / 2))(h, tp)))
    t += 2 * T
tend = t
p = Plot(320, 170, (0, tend * 1.04), (0, 90), pad=(26, 14, 30, 18), grid=False, ticks=False, axis_names=('time', 'height'))
for a, b, f in arcs:
    p.func(lambda x: max(f(x), 0.0), a, b, color=RED, width=1.6, n=120)
p.dot(0, H0, color=RED, r=2.4)
p.text(0, H0, '80 m (dropped)', color='#333', size=9, dx=6, dy=4)
p.text(tend * 0.98, 62, 'each rebound = ¾ of the', color='#555', size=8.5, anchor='end')
p.text(tend * 0.98, 51, 'height it fell from', color='#555', size=8.5, anchor='end')
svg = p.svg().replace('<svg ', '<svg role="img" aria-label="Height against time for the superball: dropped from 80 m, '
                      'it bounces again and again, each arc lower than the one before, until it comes to rest" ', 1)
cap = 'Bounce heights shrink by the same ratio ¾ every time (heights not marked: parts (i)–(ii) ask for them).'
put(ANS, 'case-q34', svg, cap)
put_after(NOTES, 'ch06-case34',
          '(Q28) A ball dropped from 240 cm rebounds to 4/5 of its fall each time: total distance before it rests?</div>',
          f'<div class="fig qfig">{svg}<div class="cap">{cap}</div></div>')
print('ch06 figures written')
