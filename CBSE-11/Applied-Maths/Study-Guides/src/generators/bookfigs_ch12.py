"""Ch 12 (Regression) Book-answers questions whose book version shows a figure or a data table: redrawn from the data.
Run: py -3.10 bookfigs_ch12.py   (re-runnable; updates ../frag/ch12_answers.html and the case study in ../frag/ch12_detail.html)
- Case study (American Express): scatter plot of 25 cardholders, miles vs dollars
- every question whose book version prints a data table gets that table as an HTML <table> under the question line."""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import Plot, FONT
from qfig import put, put_after, set_q
D = os.path.join(os.path.dirname(__file__), '..', 'frag')
F = os.path.join(D, 'ch12_answers.html')
N = os.path.join(D, 'ch12_detail.html')


def nums(s):
    return [float(x.replace(',', '')) for x in re.findall(r'(?<![\w.])\d[\d,]*(?:\.\d+)?', re.sub(r'<[^>]+>', ' ', s))]


def qtext(bid):
    s = open(F, encoding='utf-8').read(); b = s.index(f'<div class="ex bq" id="{bid}">')
    return s[b:s.index('<div class="sol">', b)]


def subseq(want, old, bid):
    """assert the numbers `want` appear, in this order, among the numbers of the old question text"""
    want = [float(str(v).replace(',', '')) for v in want]; it = iter(nums(old))
    assert all(any(abs(w - h) < 1e-9 for h in it) for w in want), (bid, want, nums(old))


def table(rows, head=None, total=False):
    """rows = [(label, [values…]), …]; book-style table with the labels in the first column.
    total=True: the last value of each row is the row total (shaded, as in the book) and is checked."""
    if total:
        for lab, vals in rows: assert sum(vals[:-1]) == vals[-1], (lab, vals)
    th = '<th style="white-space:nowrap">'
    h = ('<tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>') if head else ''
    body = ''.join(f'<tr>{th}{lab}</th>' + ''.join(
        (f'<td style="background:#fde8dc"><b>{v}</b></td>' if total and k == len(vals) - 1 else f'<td>{v}</td>')
        for k, v in enumerate(vals)) + '</tr>' for lab, vals in rows)
    return f'<table class="c">{h}{body}</table>'


def data_q(bid, text, rows, check=None, **kw):
    old = qtext(bid)
    if f'<!--qfig:{bid}-->' not in old:
        subseq(check if check is not None else [v for _, vals in rows for v in vals], old, bid)
    put(F, bid, table(rows, **kw))
    set_q(F, bid, text)


# ---------------- data tables (numbers as printed in the book) ----------------
AGE, GLU = [20, 25, 30, 35, 40, 45, 50], [60, 72, 75, 80, 85, 90, 93]
old = qtext('cyp-12-1-q1')
if '<!--qfig:cyp-12-1-q1-->' not in old: subseq(AGE + GLU, old, 'cyp-12-1-q1')
put(F, 'cyp-12-1-q1', '<table class="c"><tr><th>Age (X)</th><th>Glucose level (Y)</th></tr>'
    + ''.join(f'<tr><td>{a}</td><td>{g}</td></tr>' for a, g in zip(AGE, GLU)) + '</table>')
set_q(F, 'cyp-12-1-q1', 'Find the two regression coefficients b<sub>xy</sub> and b<sub>yx</sub> for the following data:')

data_q('cyp-12-1-q2', 'Capital employed (X) and profit earned (Y) by an automobile-parts company over the last two decades are summarised below; '
       'r<sub>xy</sub> = 0.9. (i) Find the two regression coefficients. (ii) What is the average increase in profit for a unit increase in '
       'capital employed? (iii) Which is more variable, capital employed (X) or profit earned (Y)?',
       [('Capital employed (₹ crore)', ['X̄ = 72', 'σ<sub>X</sub> = 5']), ('Profit earned (₹ crore)', ['Ȳ = 3', 'σ<sub>Y</sub> = 8'])],
       check=[72, 5, 3, 8], head=['', 'Mean', 'SD'])
data_q('practice-q2', 'The coefficient of correlation between price and quantity supplied below is: (a) −0.54 (b) 0 (c) 0.84 (d) 1',
       [('Price (p)', [2, 4, 6, 8, 12]), ('Quantity supplied (x)', [12, 15, 18, 21, 27])])
data_q('practice-q16', 'Marks in Statistics and Mathematics are tabulated below (shaded column = totals). Find (a) the coefficient of correlation '
       'between the marks in Statistics and Mathematics (b) the most likely marks in Statistics when the marks in Mathematics are 48.',
       [('Marks in Statistics', [25, 35, 32, 31, 36, 34, 42, 45, 280]), ('Marks in Mathematics', [43, 44, 49, 41, 35, 30, 32, 46, 320])], total=True)
data_q('practice-q17', 'The heights (in cm) of mothers and daughters are given below (shaded column = totals). (a) Find the line of regression of '
       'height of mothers on height of daughters. (b) Estimate the height of the mother when the daughter is 145 cm tall.',
       [('Height of mothers', [148, 149, 150, 152, 153, 155, 157, 160, 1224]), ('Height of daughters', [120, 125, 122, 128, 130, 140, 133, 150, 1048])],
       total=True)
data_q('practice-q18', 'The height in inches (X) and weight in lb (Y) of a random sample of 10 students are given below. '
       'Estimate the weight of a student whose height is 70 inches.',
       [('X', [61, 62, 58, 63, 64, 65, 64, 67, 69, 72]), ('Y', [112, 115, 108, 118, 120, 125, 119, 125, 130, 140])])
data_q('practice-q20', 'Rainfall (in inches) and yield of rice (quintals per acre) are summarised below; r = 0.9. '
       'What is the likely yield when the rainfall is 36 inches?',
       [('Mean', [25, 40]), ('Standard deviation', [4, 6])], check=[25, 4, 40, 6], head=['', 'Rainfall (inches)', 'Production (per acre)'])

# ---------------- Case study: American Express scatter plot ----------------
# 25 points (thousands of miles, thousands of $) with the same look as the book's plot: a steady rise from about
# (1.0, 1.3) to (5.6, 7.0).  They are fitted (below) so that their totals are exactly the printed ones.
RAW = [(1.01, 1.38), (1.24, 1.63), (1.15, 2.08), (1.46, 2.29), (1.64, 2.04), (1.84, 2.04), (1.95, 2.71), (2.14, 3.25),
       (2.29, 2.71), (2.36, 3.58), (2.61, 3.21), (2.70, 3.96), (2.92, 3.46), (3.10, 4.33), (3.35, 3.96), (3.60, 5.04),
       (3.80, 4.58), (3.98, 5.04), (4.25, 5.50), (4.43, 6.25), (4.49, 5.83), (4.72, 6.13), (4.97, 6.00), (5.14, 7.00), (5.33, 6.83)]
n = len(RAW); assert n == 25
# Fit the picture to the printed totals.  Read on one scale (thousands, as the answer does): ∑X = 79, ∑Y = 107,
# ∑X² = 293.427, ∑Y² = 521.441, ∑XY = 390.185.  Keep the shape of RAW, then rescale the spread of X, the slope and
# the scatter of Y so that all five totals are matched exactly.
SX, SY, SXX, SYY, SXY = 79, 107, 293.427, 521.441, 390.185
mx, my = SX / n, SY / n
tXX, tYY, tXY = SXX - SX * SX / n, SYY - SY * SY / n, SXY - SX * SY / n
x0 = [x for x, _ in RAW]; ax = sum(x0) / n; cxx = sum((x - ax) ** 2 for x in x0)
xs = [mx + (x - ax) * (tXX / cxx) ** 0.5 for x in x0]
y0 = [y for _, y in RAW]; ay = sum(y0) / n
b0 = sum((x - mx) * (y - ay) for x, y in zip(xs, y0)) / tXX
res = [(y - ay) - b0 * (x - mx) for x, y in zip(xs, y0)]            # mean 0, uncorrelated with x
c = tXY / tXX; k = ((tYY - c * c * tXX) / sum(e * e for e in res)) ** 0.5
PTS = [(x, my + c * (x - mx) + k * e) for x, e in zip(xs, res)]
for got, want in ((sum(x for x, _ in PTS), SX), (sum(y for _, y in PTS), SY), (sum(x * x for x, _ in PTS), SXX),
                  (sum(y * y for _, y in PTS), SYY), (sum(x * y for x, y in PTS), SXY)):
    assert abs(got - want) < 1e-6, (got, want)
r = tXY / (tXX * tYY) ** 0.5
assert r > 0.95, r                                   # "very high positive" as the answer says

p = Plot(320, 214, (0, 6.4), (0, 8.4), pad=(40, 12, 14, 34), grid=True, ticks=False, axis_names=None)
for k in range(1, 7):
    p.raw(f'<text x="{p.X(k):.1f}" y="{p.Y(0) + 11:.1f}" font-size="8" fill="#555" text-anchor="middle" {FONT}>{k},000</text>')
for k in range(1, 9):
    p.raw(f'<text x="{p.X(0) - 4:.1f}" y="{p.Y(k) + 3:.1f}" font-size="8" fill="#555" text-anchor="end" {FONT}>{k},000</text>')
p.raw(f'<text x="{p.X(0) - 4:.1f}" y="{p.Y(0) + 11:.1f}" font-size="8" fill="#555" text-anchor="end" {FONT}>0</text>')
for x, y in PTS:
    p.raw(f'<rect x="{p.X(x) - 2.6:.1f}" y="{p.Y(y) - 2.6:.1f}" width="5.2" height="5.2" fill="#fff" stroke="#1f6fd1" stroke-width="1.3"/>')
p.raw(f'<text x="{p.X(3.2):.1f}" y="{p.Y(0) + 26:.1f}" font-size="9" fill="#333" text-anchor="middle" {FONT}>Miles (X)</text>'
      f'<text x="10" y="{p.Y(4.2):.1f}" font-size="9" fill="#333" text-anchor="middle" transform="rotate(-90 10 {p.Y(4.2):.1f})" {FONT}>Dollars (Y)</text>')
svg = p.svg().replace('<svg ', '<svg role="img" aria-label="Scatter plot of 25 cardholders: distance travelled from about 1,000 to 5,600 miles '
                      'on the x-axis and card charges from about 1,300 to 7,000 dollars on the y-axis; the points rise steadily from lower left '
                      'to upper right in a narrow band" ', 1)
CAP = 'Scatter diagram of the 25 cardholders (redrawn: the same rising pattern as the book’s plot, points placed to match the printed totals; the book gives no individual values).'
put(F, 'case-q1', svg, CAP)
set_q(F, 'case-q1', 'American Express believes its cardholders travel more than others. A market-research firm took a random sample of 25 '
      'cardholders and recorded the distance travelled X (miles) and the card charges Y ($) over a period. The scatter plot is below; '
      'also ∑X = 79, ∑Y = 107, ∑X<sup>2</sup> = 293427, ∑Y<sup>2</sup> = 521441, ∑XY = 390185 (all in ’000, rounded to the nearest thousand). '
      '(i) Comment on the direction and degree of correlation from the scatter diagram. (ii) Find the regression equation of card charges (Y) '
      'on distance travelled (X). (iii) Predict the card charge when the distance travelled is 6000 miles.')
# the same picture in the Notes case study, right after its question line (narrow box: 320 px)
put_after(N, 'notes-ch12-amex', 'predict Y for X = 6000 miles.</div>\n', f'<div class="fig qfig">{svg}<div class="cap">{CAP}</div></div>\n')
print('ch12 figures and tables written; r of the drawn points =', round(r, 3))
