"""Ch 9 Book answers: put back the data the book gives with three questions — the annuity factors printed under
Ex 7.3 Q4 and Q5, and the revenue table of Ex 7.5 Q3. Run: py -3.10 bookfigs_ch09.py (re-runnable; updates ../frag/ch09_answers.html)
(No exercise of this unit has a figure.)"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from qfig import put, set_q, _rw
F = os.path.join(HERE, '..', 'frag', 'ch09_answers.html')
a = lambda n, i: (1 - (1 + i) ** -n) / i          # present-value annuity factor a(n, i)

# Ex 7.3 Q4 — the book prints [Given a(120, 0.01) = 69.6891]; the true factor is 69.7005, and 69.6891 gives the key's EMI
GIVEN4 = 69.6891
assert abs(a(120, 0.01) - 69.70052) < 1e-4 and abs(a(120, 0.01) - GIVEN4) > 0.01
emi_book, emi = 150000 / GIVEN4, 150000 / a(120, 0.01)
assert f'{emi_book:.2f}' == '2152.42' and f'{emi:.2f}' == '2152.06' and f'{120 * 2152.42 - 150000:.1f}' == '108290.4'
set_q(F, 'ex-7-3-q4', 'A person amortizes a loan of ₹1,50,000 for a new home by a 10-year mortgage at 12% compounded monthly. '
      'Find (i) the monthly payment (ii) the total interest paid. [Given a(120, 0.01) = 69.6891 — see the Book note.]')
OLD = ('The EMI 2,152.42 comes from a rounded table factor; with (1.01)<sup>120</sup> = 3.300387 the EMI is <b>₹2,152.06</b> '
       'and the total interest <b>₹1,08,247.20</b>.')
NEW = ('The EMI 2,152.42 comes from the factor printed in the question, a(120, 0.01) = 69.6891 (1,50,000 ÷ 69.6891 = 2,152.42), '
       'but that factor is wrong: a(120, 0.01) = [1 − (1.01)<sup>−120</sup>] ÷ 0.01 = <b>69.7005</b>. With it (or with '
       '(1.01)<sup>120</sup> = 3.300387) the EMI is <b>₹2,152.06</b> and the total interest <b>₹1,08,247.20</b>.')
_rw(F, lambda s: s.replace(OLD, NEW))
assert NEW in open(F, encoding='utf-8').read()

# Ex 7.3 Q5 — [Given a(240, 0.0075) = 111.1449] (correct)
assert abs(a(240, 0.0075) - 111.1449) < 1e-4
assert f'{950000 / 111.1449:.2f}' == '8547.40'
set_q(F, 'ex-7-3-q5', 'A couple buys a house for ₹12,00,000 with a down payment of ₹2,50,000 and amortizes the balance at 9% p.a. '
      'compounded monthly for 20 years. (i) What is the monthly payment? (ii) What is the total interest paid? [Given a(240, 0.0075) = 111.1449]')

# Ex 7.5 Q3 — revenue table
Y, R = [2015, 2016, 2017, 2018], ['3,00,000', '3,50,000', '4,00,000', '4,50,000']
st = ' style="padding:4px 5px"'   # compact, so it fits a 390 px phone
put(F, 'ex-7-5-q3', f'<table class="c" style="margin:2px auto;font-size:.9em"><tr><th{st}>Year</th>' + ''.join(f'<td{st}>{y}</td>' for y in Y)
    + f'</tr><tr><th{st}>Revenue (₹)</th>' + ''.join(f'<td{st}>{r}</td>' for r in R) + '</tr></table>')
set_q(F, 'ex-7-5-q3', 'Calculate the CAGR from the following data.')
v = [int(r.replace(',', '')) for r in R]
assert f'{((v[-1] / v[0]) ** (1 / (Y[-1] - Y[0])) - 1) * 100:.2f}' == '14.47'
print('ch09 data written')
