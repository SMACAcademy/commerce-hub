"""Ch 8 Book answers: Practice exercise 6.11 Q1–13 — the book prints every data set as a table; put the tables back
into the question blocks and recompute the key result of each from the table (it must agree with the answer).
Run: py -3.10 bookfigs_ch08.py   (re-runnable; updates ../frag/ch08_answers.html)
(The book has no graphs in this exercise; the time-series answers already describe the trend.)"""
import math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from qfig import put, set_q
F = os.path.join(HERE, '..', 'frag', 'ch08_answers.html')
SRC = open(F, encoding='utf-8').read()
PILL = ' <span class="pill">Not in 2026-27 exam</span>'


def tab(rows, head=1, side=False, small=False):
    st = ' style="padding:4px 5px"' if small else ''
    out = []
    for i, r in enumerate(rows):
        cells = ''
        for j, c in enumerate(r):
            if c is None: continue                       # covered by a span
            span = ''
            if isinstance(c, tuple): c, span = c          # (text, ' colspan="2"')
            tag = 'th' if i < head or (side and j == 0) else 'td'
            cells += f'<{tag}{span}{st}>{c}</{tag}>'
        out.append(f'<tr>{cells}</tr>')
    return f'<table class="c" style="margin:2px auto{";font-size:.9em" if small else ""}">' + ''.join(out) + '</table>'


def fa_has(bid, *vals):
    i = SRC.index(f'id="{bid}"'); j = SRC.index('<div class="fa">', i); t = re.sub(r'<[^>]+>', '', SRC[j:SRC.index('</div>', j)])
    for v in vals: assert v in t, (bid, v, t)


def pairs(years, vals, hy='Year', hv='Value'):
    """a long year series as two side-by-side column pairs (fits a phone)."""
    h = (len(years) + 1) // 2
    rows = [[hy, hv, hy, hv]]
    for k in range(h):
        r = [years[k], vals[k]]
        r += [years[k + h], vals[k + h]] if k + h < len(years) else ['', '']
        rows.append(r)
    return tab(rows)


r2 = lambda v: f'{v:.2f}'

# Q1 simple aggregative, 2005 on base 1995
p0, p1 = [80, 50, 90, 30], [95, 60, 100, 45]
put(F, 'practice-q1', tab([['Commodity', 'A', 'B', 'C', 'D'], ['Price 1995 (₹/unit)'] + p0, ['Price 2005 (₹/unit)'] + p1], side=True, small=True))
set_q(F, 'practice-q1', 'Calculate the index number for 2005 from the data below by the simple aggregative method, taking 1995 as the base period.' + PILL)
fa_has('practice-q1', '%g' % (100 * sum(p1) / sum(p0)))

# Q2 Laspeyres, Paasche, Fisher (2010 on base 2008)
D2 = {'P': (2, 4, 8, 5), 'Q': (5, 6, 12, 10), 'R': (4, 5, 15, 12), 'S': (2, 4, 18, 20)}
put(F, 'practice-q2', tab([['Commodity', ('Price', ' colspan="2"'), None, ('Quantity', ' colspan="2"'), None],
                           ['', '2008', '2010', '2008', '2010']] + [[k] + list(v) for k, v in D2.items()], head=2, small=True))
set_q(F, 'practice-q2', 'Construct the price index number for 2010 (base 2008) from the data below by (i) Laspeyres\' method (ii) Paasche\'s method (iii) Fisher\'s ideal method.' + PILL)
L = 100 * sum(b * c for a, b, c, d in D2.values()) / sum(a * c for a, b, c, d in D2.values())
P = 100 * sum(b * d for a, b, c, d in D2.values()) / sum(a * d for a, b, c, d in D2.values())
fa_has('practice-q2', r2(L), r2(P), r2(math.sqrt(L * P)))

# Q3 price relatives, base 1995
Y3, V3 = [1995, 1997, 1999, 2001, 2003, 2005], [12, 14, 13, 20, 25, 21]
put(F, 'practice-q3', tab([['Year'] + Y3, ['Price (₹)'] + V3], side=True, small=True))
set_q(F, 'practice-q3', 'Taking 1995 as the base year, calculate the relative index numbers for the years 1997–2005 from the data below.' + PILL)
fa_has('practice-q3', *[f'{y} {round(100 * v / V3[0])}' for y, v in zip(Y3, V3)])

# Q4 weighted aggregative
D4 = {'X': (5, 4, 60), 'Y': (3, 2, 50), 'Z': (2, 1, 30)}
put(F, 'practice-q4', tab([['Variable', ('Price', ' colspan="2"'), None, 'Weight'], ['', 'Current year', 'Base year', '']]
                          + [[k] + list(v) for k, v in D4.items()], head=2, small=True))
set_q(F, 'practice-q4', 'Compute the weighted aggregative index number for the data below.' + PILL)
fa_has('practice-q4', r2(100 * sum(c * w for c, b, w in D4.values()) / sum(b * w for c, b, w in D4.values())))

# Q5 simple aggregative (the table's years: 1990 base, 2010 current; the book's question line says 1994 and 2004)
I5 = ['Rice', 'Wheat', 'Pulses', 'Millets', 'Oil']; b5, c5 = [60, 40, 100, 60, 90], [140, 60, 205, 70, 100]
put(F, 'practice-q5', tab([['Item'] + I5, ['Price 1990 (₹)'] + b5, ['Price 2010 (₹)'] + c5], side=True, small=True))
set_q(F, 'practice-q5', 'Calculate the price index number from the data below by the simple aggregative method (the book\'s question line says "for 2004 taking 1994 as the base year"; the table has 1990 and 2010 — see the Book note).' + PILL)
fa_has('practice-q5', r2(100 * sum(c5) / sum(b5)))

# Q6 cost-of-living index 2003 on base 1990 (aggregate expenditure)
E6 = ['Food', 'Fuel', 'Clothing', 'Rent', 'Misc.']; e03, e90 = [1500, 250, 750, 300, 425], [1400, 200, 400, 200, 250]
put(F, 'practice-q6', tab([['Expenses (₹)'] + E6, ['2003'] + e03, ['1990'] + e90], side=True, small=True))
set_q(F, 'practice-q6', 'From the expenses of middle-class families in a city given below, calculate the cost-of-living index for 2003 compared with 1990.' + PILL)
fa_has('practice-q6', r2(100 * sum(e03) / sum(e90)))

# Q7 index of retail prices = value index / volume index × 100
Y7, vol, val = [1995, 1996, 1997], [101, 113, 106], [105, 108, 124]
put(F, 'practice-q7', tab([['Year', 'Index of sales volume', 'Index of sales value']] + [[y, a, b] for y, a, b in zip(Y7, vol, val)], small=True))
set_q(F, 'practice-q7', 'From the data below, obtain the index of retail prices for each year (the book\'s question line says 1982–1984 with base 1981 — see the Book note).' + PILL)
fa_has('practice-q7', *[f'{y} {round(100 * b / a)}' for y, a, b in zip(Y7, vol, val)])

# Q8 weighted aggregative price index
D8 = {'P': ('Quintal', 14, 90, 120), 'Q': ('Kg', 20, 10, 17), 'R': ('Dozen', 35, 40, 60), 'S': ('Litre', 15, 50, 93)}
put(F, 'practice-q8', tab([['Commodity', 'Unit', 'Weight', ('Price', ' colspan="2"'), None], ['', '', '', 'Base year', 'Current year']]
                          + [[k] + list(v) for k, v in D8.items()], head=2, small=True))
set_q(F, 'practice-q8', 'Calculate the price index number for the data below by the weighted aggregative method.' + PILL)
fa_has('practice-q8', r2(100 * sum(w * c for u, w, b, c in D8.values()) / sum(w * b for u, w, b, c in D8.values())))

# Q9 time-reversal test
D9 = {'P': (4, 10, 6, 15), 'Q': (6, 15, 4, 20), 'R': (8, 5, 10, 4)}
put(F, 'practice-q9', tab([['Commodity', ('Base year', ' colspan="2"'), None, ('Current year', ' colspan="2"'), None],
                           ['', 'Price', 'Quantity', 'Price', 'Quantity']] + [[k] + list(v) for k, v in D9.items()], head=2, small=True))
set_q(F, 'practice-q9', 'For the data below, check whether (i) Paasche\'s formula and (ii) Fisher\'s formula satisfy the time-reversal test.' + PILL)
s01 = sum(c * d for a, b, c, d in D9.values()); s0q1 = sum(a * d for a, b, c, d in D9.values())
fa_has('practice-q9', f'{s01}/{s0q1}')

# Q10 3-year moving averages
Y10 = list(range(2001, 2010)); R10 = [1.2, 1.9, 2, 1.4, 2.1, 1.3, 1.8, 1.1, 1.3]
put(F, 'practice-q10', pairs(Y10, R10, 'Year', 'Rainfall (cm)'))
set_q(F, 'practice-q10', 'The annual rainfall at Cherrapunji, Meghalaya was recorded as below (the book\'s line says mm, its table cm). Determine the trend of rainfall by 3-year moving averages.')
fa_has('practice-q10', ', '.join(r2(sum(R10[k - 1:k + 2]) / 3) for k in range(1, 8)))

# Q11 4-year centred moving averages
Y11 = list(range(1980, 1990)); V11 = [2450, 1470, 2150, 1800, 1210, 1950, 2300, 2500, 2480, 2680]
put(F, 'practice-q11', pairs(Y11, V11, 'Year', 'Production'))
set_q(F, 'practice-q11', 'Production of paper (thousand tons) is given below. Compute the trend by 4-year moving averages (the book says "seasonal indices"; see the Book note).')
m4 = [sum(V11[k:k + 4]) / 4 for k in range(7)]
fa_has('practice-q11', ', '.join('%g' % ((m4[k] + m4[k + 1]) / 2) for k in range(6)))

# Q12 least squares, odd n
Y12, V12 = [2001, 2002, 2003, 2004, 2005], [160, 185, 220, 300, 510]
put(F, 'practice-q12', tab([['Year'] + Y12, ['Welfare expenses (₹ lakh)'] + V12], side=True, small=True))
set_q(F, 'practice-q12', 'Workers\' welfare expenses in steel industries, 2001–2005, are given below. By the method of least squares: (i) tabulate the trend values (ii) find the best-fitting straight-line trend (iii) estimate the trend for 2006.')
X = [y - 2003 for y in Y12]; a = sum(V12) / 5; b = sum(x * v for x, v in zip(X, V12)) / sum(x * x for x in X)
fa_has('practice-q12', '%g + %gX' % (a, b), '%g' % (a + 3 * b))

# Q13 least squares, even n
Y13, V13 = [1992, 1993, 1994, 1995, 1996, 1997], [210, 225, 275, 220, 240, 235]
put(F, 'practice-q13', tab([['Year'] + Y13, ['Production (tons)'] + V13], side=True, small=True))
set_q(F, 'practice-q13', 'Fit a straight-line trend by the method of least squares to the data below and find the trend value for 1998.')
X = [(y - 1994.5) / 0.5 for y in Y13]; a = sum(V13) / 6; b = sum(x * v for x, v in zip(X, V13)) / sum(x * x for x in X)
fa_has('practice-q13', r2(a), '%.3f' % b, r2(a + b * (1998 - 1994.5) / 0.5))
print('ch08 tables written')
