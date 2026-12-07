"""Ch 3 (Statistics Ch 3, Organisation of Data) — put the book's data into the Book-answers questions.
Run: py -3.10 bookfigs_ch03.py   (re-runnable; updates ../frag/ch03_answers.html)"""
from qtab import frag, put_html, setq, vtab, block

F = frag('ch03_answers.html')

# Q5 — Table 3.2: monthly food expenditure (Rs) of 50 households, laid out as in the book (10 rows x 5 columns;
# the book's columns read top to bottom).
COLS = [
    [1904, 2041, 5090, 1211, 1218, 4248, 1007, 2025, 1397, 1293],
    [1559, 1612, 1085, 1360, 1315, 1812, 1180, 1583, 1832, 1365],
    [3473, 1753, 1823, 1110, 1105, 1264, 1953, 1324, 1962, 1146],
    [1735, 1855, 2346, 2152, 2628, 1183, 1137, 2621, 2177, 3222],
    [2760, 4439, 1523, 1183, 2712, 1171, 2048, 3676, 2575, 1396],
]
vals = [v for c in COLS for v in c]
assert len(vals) == 50
# the existing answer: range 4,083; classes of 500 from 1,000: 20 13 6 5 2 1 2 0 1; (a) 33 (b) 6 (c) 19
assert (min(vals), max(vals), max(vals) - min(vals)) == (1007, 5090, 4083)
freq = [sum(1000 + 500 * k <= v < 1500 + 500 * k for v in vals) for k in range(9)]
assert freq == [20, 13, 6, 5, 2, 1, 2, 0, 1], freq
assert sum(v < 2000 for v in vals) == 33 and sum(v > 3000 for v in vals) == 6
assert sum(1500 <= v <= 2500 for v in vals) == 19
assert not any(v in (1500, 2000, 2500, 3000) for v in vals)

fmt = lambda v: f'{v // 1000},{v % 1000:03d}'
rows = [[fmt(COLS[c][r]) for c in range(5)] for r in range(10)]
tab = vtab(['', '', '', '', ''], rows, cap='Table 3.2 Monthly household expenditure (₹) on food of 50 households')
tab = tab.replace('<tr><th></th><th></th><th></th><th></th><th></th></tr>', '')
put_html(F, 'exercises-q5', block(tab))
setq(F, 'exercises-q5', 'Use the data of Table 3.2 below (monthly food expenditure, ₹, of 50 households): (i) find the range; '
     '(ii) divide the range into suitable class intervals and form a frequency distribution; (iii) count the households spending '
     '(a) less than ₹2,000 (b) more than ₹3,000 (c) between ₹1,500 and ₹2,500.')
print('ch03 data written')
