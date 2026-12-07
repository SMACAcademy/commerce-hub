"""Ch 3 Book answers: put the book's cost table back into Case Study II (the book prints it as a table).
Run: py -3.10 bookfigs_ch03.py   (re-runnable; updates ../frag/ch03_answers.html)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from qfig import put, set_q
F = os.path.join(HERE, '..', 'frag', 'ch03_answers.html')


def tab(rows, head=1, side=False, small=False):
    """small=True: smaller type and padding, so a wide table still fits a 390 px phone."""
    st = ' style="padding:4px 4px"' if small else ''
    out = []
    for i, r in enumerate(rows):
        cells = ''.join(f'<th{st}>{c}</th>' if i < head or (side and j == 0) else f'<td{st}>{c}</td>' for j, c in enumerate(r))
        out.append(f'<tr>{cells}</tr>')
    return f'<table class="c" style="margin:2px auto{";font-size:.84em" if small else ""}">' + ''.join(out) + '</table>'


inr = str  # plain figures, as printed in the book
# Case Study II — costs at five production levels: raw material 8x, production supply 20x, freight 10x, fixed 5000 + 20000
X = [100, 150, 200, 250, 300]
rows = [[x, inr(8 * x), inr(20 * x), inr(10 * x), inr(5000), inr(20000)] for x in X]
assert [r[1] for r in rows] == ['800', '1200', '1600', '2000', '2400'] and rows[-1][2] == '6000' and rows[-1][3] == '3000'
# the variable cost per toy is 8 + 20 + 10 = 38 and the fixed cost 25,000 => C(x) = 38x + 25000 (option (iii) in the answer)
assert 8 + 20 + 10 == 38 and 5000 + 20000 == 25000
put(F, 'case-q2', tab([['Toys made', 'Raw material', 'Production supply', 'Freight', 'Property tax', 'Salaries']] + rows, small=True), 'Costs in ₹')
set_q(F, 'case-q2', 'A toy company observed the costs in the table below at different production levels. '
      '(1) Which is the fixed cost? (i) number of toys made (ii) cost of raw material (iii) cost of production supply (iv) salaries. '
      '(2) The total cost C(x) of x toys is (i) 8x<sup>2</sup> + 30x + 25000 (ii) 8x<sup>2</sup> + 30x + 20000 (iii) 38x + 25000 (iv) 28x + 25000. '
      '(3) If the price per toy sold is p = 5000 − 10x (x = number sold), the revenue function is (i) R(x) = 5000x − 10x<sup>2</sup> '
      '(ii) R(p) = 5000p − 10p<sup>2</sup> (iii) R(x) = 5000 − 10x<sup>2</sup> (iv) R(p) = 5000 − 10p<sup>2</sup>. '
      '(4) The marginal revenue MR is (i) 5000 − 20x (ii) 5000 − 20p (iii) −20x (iv) −20p. '
      '(5) If P(x) = R(x) − C(x), then P(x) = (i) −18x<sup>2</sup> + 4970x − 25000 (ii) −10x<sup>2</sup> + 4962x − 20000 '
      '(iii) 10x<sup>2</sup> + 4962x − 25000 (iv) −10x<sup>2</sup> + 4962x − 25000.')
print('ch03 table written')
