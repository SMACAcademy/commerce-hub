"""Original figures for Ch 8 (Combinatorics) questions whose book version is a picture (redrawn from the data, not copied).
Run: py -3.10 bookfigs_ch08.py   (re-runnable; updates ../frag/ch08_answers.html and ../frag/ch08_detail.html)"""
import os, sys
from math import comb
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import Plot, FONT
from qfig import put, set_q, put_after
D = os.path.join(os.path.dirname(__file__), '..', 'frag')
ANS, NOTES = os.path.join(D, 'ch08_answers.html'), os.path.join(D, 'ch08_detail.html')
BLUE, INK = '#1f6fd1', '#333'

# Practice Q18 — a rectangle cut into 3 columns x 4 rows (4 vertical and 5 horizontal lines); count the parallelograms
COLS, ROWS = 3, 4
assert comb(COLS + 1, 2) * comb(ROWS + 1, 2) == 60          # the answer already in the fragment
def grid_svg(cw=30, ch=22, ox=10, oy=10):
    W, H = ox * 2 + COLS * cw, oy * 2 + ROWS * ch
    el = [f'<rect x="0" y="0" width="{W}" height="{H}" rx="6" fill="#f5f8fd"/>']
    for i in range(COLS + 1):
        x = ox + i * cw; el.append(f'<line x1="{x}" y1="{oy}" x2="{x}" y2="{oy + ROWS * ch}" stroke="{BLUE}" stroke-width="1.4"/>')
    for j in range(ROWS + 1):
        y = oy + j * ch; el.append(f'<line x1="{ox}" y1="{y}" x2="{ox + COLS * cw}" y2="{y}" stroke="{BLUE}" stroke-width="1.4"/>')
    return (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" '
            f'aria-label="A rectangle divided by lines into {COLS} columns and {ROWS} rows of equal small rectangles">' + ''.join(el) + '</svg>')
put(ANS, 'practice-q18', grid_svg(), f'{COLS} columns × {ROWS} rows of small rectangles.')
set_q(ANS, 'practice-q18', 'Find the number of parallelograms in the figure below.')
s = open(NOTES, encoding='utf-8').read()
if "parallelograms are there in the book's figure, a grid" in s:      # the figure is now drawn, so point at it
    s = s.replace("parallelograms are there in the book's figure, a grid", 'parallelograms are there in the figure below, a grid')
    open(NOTES, 'w', encoding='utf-8', newline='\n').write(s)
put_after(NOTES, 'notes-ch08-parallelograms',
          'grid of 3 columns × 4 rows of rectangles (4 vertical and 5 horizontal lines)?</div>',
          '<div class="fig qfig">' + grid_svg(26, 18, 8, 8) + '</div>')

# Practice Q40 — lattice grid with the start (1, 2) and the end (7, 5) marked
A, B = (1, 2), (7, 5)
assert comb((B[0] - A[0]) + (B[1] - A[1]), B[1] - A[1]) == 84
p = Plot(300, 200, (0, 7.6), (0, 5.6), pad=(18, 12, 14, 16))
for x in range(A[0], B[0] + 1):
    p.seg(x, A[1], x, B[1], color='#9db8e0', width=1)
for y in range(A[1], B[1] + 1):
    p.seg(A[0], y, B[0], y, color='#9db8e0', width=1)
p.dot(*A, color=INK, r=3); p.dot(*B, color=INK, r=3)
p.text(*A, '(1, 2)', color=INK, anchor='end', size=9, bold=True, dx=-4, dy=13)
p.text(*B, '(7, 5)', color=INK, anchor='start', size=9, bold=True, dx=2, dy=-6)
svg = p.svg().replace('<svg ', '<svg role="img" aria-label="Square grid on the xy-plane with the points (1, 2) and (7, 5) marked; '
                      'a path moves one unit right or one unit up at each step" ', 1)
put(ANS, 'practice-q40', svg, 'Each step: one unit Right (R) or one unit Up (U).')
set_q(ANS, 'practice-q40', 'Determine the number of paths in the xy-plane from (1, 2) to (7, 5) (figure below), where each path is made of '
      'unit steps going one unit to the Right (R) or one unit Up (U).')
print('ch08 figures written')
