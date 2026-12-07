"""Ch 2 Book answers: put the book's tables back into the question blocks (Exercise B Q1, Exercise E Q1–4).
Run: py -3.10 bookfigs_ch02.py   (re-runnable; updates ../frag/ch02_answers.html)"""
import os, sys
from fractions import Fraction as Fr
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from qfig import put, set_q
F = os.path.join(HERE, '..', 'frag', 'ch02_answers.html')
SRC = open(F, encoding='utf-8').read()


def tab(rows, head=1, side=False):
    out = []
    for i, r in enumerate(rows):
        cells = ''.join(f'<th>{c}</th>' if i < head or (side and j == 0) else f'<td>{c}</td>' for j, c in enumerate(r))
        out.append(f'<tr>{cells}</tr>')
    return '<table style="margin:2px auto">' + ''.join(out) + '</table>'


def fa(bid):
    i = SRC.index(f'id="{bid}"'); j = SRC.index('<div class="fa">', i); return SRC[j:SRC.index('</div>', j)]


# Exercise B Q1 — the book's table of orders (blank cells are for the student; rows 5–7 also leave A or B blank)
o = lambda m, n: f'{m} × {n}'
ROWS = [(o(2, 2), o(2, 2), '', ''), (o(2, 3), o(3, 2), '', ''), (o(3, 4), o(4, 1), '', ''), (o(3, 3), o(3, 3), '', ''),
        (o(2, 3), '', o(2, 3), ''), ('', o(3, 2), '', o(1, 2)), (o(2, 3), '', o(2, 3), ''), (o(1, 3), o(3, 2), '', '')]
put(F, 'ex-b-q1', tab([['A', 'B', 'A ± B', 'AB']] + [list(r) for r in ROWS]), 'Order of the matrix (blank cells are to be filled in)')
set_q(F, 'ex-b-q1', 'Complete the following table of the orders of A, B, A ± B and AB.')
# the filled table in the answer must keep the given cells of every row
sol = SRC[SRC.index('id="ex-b-q1"'):SRC.index('id="ex-b-q2"')]
import re
srows = re.findall(r'<tr>(.*?)</tr>', sol.split('<table>')[1].split('</table>')[0])[1:]
for given, srow in zip(ROWS, srows):
    cells = [re.sub(r'<[^>]+>', '', c) for c in re.findall(r'<td>(.*?)</td>', srow)]
    for g, c in zip(given, cells):
        if g: assert g == c, (given, cells)

# Exercise E Q1–4 — two-sector input–output tables
E = {'ex-e-q1': (('Sector 1', 'Sector 2'), [[2, 5, 10], [3, 4, 20]], (8, 12)),
     'ex-e-q2': (('Food industry', 'Agricultural industry'), [[20, 10, 40], [30, 20, 60]], (80, 120)),
     'ex-e-q3': (('Sector 1', 'Sector 2'), [[12, 20, 40], [15, 20, 30]], (8, 8)),
     'ex-e-q4': (('Sector 1', 'Sector 2'), [[5, 7, 30], [6, 14, 21]], (8, 12))}
for bid, (names, T, D) in E.items():
    short = ('FI', 'AI') if names[0].startswith('Food') else ('Sector 1', 'Sector 2')
    put(F, bid, tab([['', short[0], short[1], 'Total output']] + [[names[i]] + T[i] for i in range(2)], side=True))
    set_q(F, bid, 'Solve by the Leontief input–output model, using the table below (each row shows what that sector supplies '
                  f'to {short[0]} and to {short[1]}, and its total output). If the system is viable, find the outputs for a new '
                  f'demand of {D[0]} from {short[0]} and {D[1]} from {short[1]}.')
    # recompute: A = column j divided by the total of sector j; Hawkins–Simon; X = (I − A)^-1 D
    t = [T[0][2], T[1][2]]
    a = [[Fr(T[i][j], t[j]) for j in range(2)] for i in range(2)]
    m = [[1 - a[0][0], -a[0][1]], [-a[1][0], 1 - a[1][1]]]
    det = m[0][0] * m[1][1] - m[0][1] * m[1][0]
    txt = re.sub(r'<[^>]+>', ' ', fa(bid))
    if det > 0 and m[0][0] > 0 and m[1][1] > 0:
        x1 = (m[1][1] * D[0] - m[0][1] * D[1]) / det; x2 = (-m[1][0] * D[0] + m[0][0] * D[1]) / det
        for v in (x1, x2):
            assert (str(v.numerator) in txt) and (v.denominator == 1 or str(v.denominator) in txt), (bid, v, txt)
    else:
        assert 'not viable' in txt, (bid, det)
print('ch02 tables written')
