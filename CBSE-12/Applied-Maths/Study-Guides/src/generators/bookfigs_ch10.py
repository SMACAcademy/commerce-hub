"""Ch 10 Book answers: Check your progress 8.6 Q1 (nutrient table) and Q3 (transport-cost table) — the book prints both
as tables; put them back into the question blocks. Run: py -3.10 bookfigs_ch10.py (re-runnable; updates ../frag/ch10_answers.html)
(The "solve graphically" questions Q6–9 have no figure in the book's question; their answers already draw the feasible regions.)"""
import os, sys
from fractions import Fraction as Fr
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from qfig import put, set_q
F = os.path.join(HERE, '..', 'frag', 'ch10_answers.html')


def tab(rows, head=1, side=True):
    st = ' style="padding:4px 6px"'
    out = []
    for i, r in enumerate(rows):
        out.append('<tr>' + ''.join(f'<th{st}>{c}</th>' if i < head or (side and j == 0) else f'<td{st}>{c}</td>'
                                    for j, c in enumerate(r)) + '</tr>')
    return '<table class="c" style="margin:2px auto">' + ''.join(out) + '</table>'


# Q1 diet problem
N = [('Calcium', 10, 4, 20), ('Protein', 5, 5, 20), ('Calories', 2, 6, 13)]
PRICE = ('0.60', '1.00')
put(F, 'cyp-8-6-q1', tab([['Nutrient', 'Food I (per lb)', 'Food II (per lb)', 'Minimum daily requirement']]
                         + [list(r) for r in N] + [['Price (₹)', PRICE[0], PRICE[1], '']]))
set_q(F, 'cyp-8-6-q1', 'To stay healthy a person must get at least the minimum daily amounts of three nutrients — calcium, protein and '
      'calories — from only two foods, I and II, whose nutrient contents and prices are in the table. What combination of the two foods '
      'meets the daily requirement at the least cost? Formulate this as an LPP.')
x, y = Fr(11, 4), Fr(5, 4)                      # the answer's solution: 2.75 lb and 1.25 lb, cost ₹2.90
assert all(a * x + b * y >= m for _, a, b, m in N) and Fr(PRICE[0]) * x + Fr(PRICE[1]) * y == Fr('2.90')

# Q3 transport of bricks (₹ per 1,000 bricks)
C = {'A': (40, 20, 30), 'B': (20, 60, 40)}
put(F, 'cyp-8-6-q3', tab([['From \\ To', 'P', 'Q', 'R']] + [[k] + list(v) for k, v in C.items()]),
    'Cost (₹) of transporting 1,000 bricks')
set_q(F, 'cyp-8-6-q3', 'A brick maker has two depots, A and B, with stocks of 30,000 and 20,000 bricks. Builders P, Q and R order 15,000, '
      '20,000 and 15,000 bricks. The cost of transporting 1,000 bricks from each depot to each builder is in the table. How should the '
      'orders be met so that the transport cost is minimum? Formulate this as an LPP.')
ship = {'A': (0, 20, 10), 'B': (15, 0, 5)}       # the answer's plan (thousands of bricks)
assert [sum(v) for v in ship.values()] == [30, 20] and [ship['A'][j] + ship['B'][j] for j in range(3)] == [15, 20, 15]
assert sum(C[d][j] * ship[d][j] for d in C for j in range(3)) == 1200
print('ch10 tables written')
