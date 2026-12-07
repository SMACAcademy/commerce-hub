"""Ch 6 Book answers: Check your progress 4.8 Q1 — the book's three distribution tables, written as tables in the question.
Run: py -3.10 bookfigs_ch06.py   (re-runnable; updates ../frag/ch06_answers.html)
(No other exercise of this unit has a figure: the normal-curve questions are worded and use the Z-table.)"""
import os, sys
from fractions import Fraction as Fr
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from qfig import put, set_q
F = os.path.join(HERE, '..', 'frag', 'ch06_answers.html')


def tab(rows, side=True):
    out = []
    for i, r in enumerate(rows):
        st = ' style="padding:4px 6px"'   # compact cells: the widest table (b) must fit a 390 px phone
        cells = ''.join(f'<th{st}>{c}</th>' if (side and j == 0) else f'<td{st}>{c}</td>' for j, c in enumerate(r))
        out.append(f'<tr>{cells}</tr>')
    return '<table class="c" style="margin:2px 0;width:auto">' + ''.join(out) + '</table>'


neg = lambda v: str(v).replace('-', '−')
T = {'a': ([-1, 0, 1, 2], ['0.1', '0.8', '0.001', '0.2']),
     'b': ([1, 2, 3, 4, 5], ['0.1', '0.4', '0.05', '-0.2', '0.2']),
     'c': ([-2, 2, 5], ['0.5', '0.2', '0.3'])}
# check against the answer: (a) ΣP = 1.101, (b) has a negative P, (c) is a distribution
assert sum(Fr(v) for v in T['a'][1]) == Fr('1.101') and min(Fr(v) for v in T['b'][1]) < 0 and sum(Fr(v) for v in T['c'][1]) == 1
html = '<div style="display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;align-items:center">' + ''.join(
    f'<div style="display:flex;gap:6px;align-items:center"><b>({k})</b>' + tab([['X'] + [neg(x) for x in xs], ['P(X)'] + [neg(p) for p in ps]]) + '</div>'
    for k, (xs, ps) in T.items()) + '</div>'
put(F, 'cyp-4-8-q1', html)
set_q(F, 'cyp-4-8-q1', 'State which of the following are <b>not</b> probability distributions of a random variable. Give reasons for your answer.')
print('ch06 tables written')
