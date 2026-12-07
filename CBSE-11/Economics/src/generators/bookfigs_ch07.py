"""Ch 7 (Statistics Ch 7, Index Numbers) — the book's data tables in the Book-answers questions.
Run: py -3.10 bookfigs_ch07.py   (re-runnable; updates ../frag/ch07_answers.html)"""
from qtab import frag, put_html, setq, vtab, block

F = frag('ch07_answers.html')
r1 = lambda x: round(x + 1e-12, 1)

# Q14 — weighted cost-of-living index (weighted average of price relatives)
I14 = ['Food', 'Clothing', 'Fuel &amp; lighting', 'House rent', 'Misc']
P80 = [100, 20, 15, 30, 35]; P05 = [200, 25, 20, 40, 65]; W14 = [75, 10, 5, 6, 4]
assert r1(sum(w * p1 / p0 * 100 for w, p0, p1 in zip(W14, P80, P05)) / sum(W14)) == 184.6
put_html(F, 'exercises-q14', block(vtab(['Items', 'Weight', 'Price in 1980 (₹)', 'Price in 2005 (₹)'],
                                        list(zip(I14, W14, P80, P05)))))
setq(F, 'exercises-q14', 'The monthly per capita expenditure of workers of an industrial centre in 1980 and 2005 on the items below is '
     'given (weights 75, 10, 5, 6 and 4). Prepare a weighted index number for the cost of living for 2005 with 1980 as the base.')

# Q15 — Index of Industrial Production, base 1993-94
rows15 = [['General index', 100, 130.8, 189.0], ['Mining and quarrying', 10.73, 118.2, 146.9],
          ['Manufacturing', 79.58, 133.6, 196.6], ['Electricity', 10.69, 122.0, 172.6]]
# the printed weights add to 101 (Book note in the answer); the official 1993-94 weights reproduce the general index
assert round(sum(r[1] for r in rows15[1:]), 2) == 101.0
OFF = [10.47, 79.36, 10.17]
assert [round(sum(w * r[k] for w, r in zip(OFF, rows15[1:])) / 100, 1) for k in (2, 3)] == [130.8, 189.0]
put_html(F, 'exercises-q15', block(vtab(['Industry', 'Weight in %', '1996–97', '2003–04'], rows15,
                                        cap='Index of Industrial Production (base 1993–94)')))
setq(F, 'exercises-q15', 'Read the table below carefully and give your comments.')

# Q19 — cost-of-living index 2004 (base 1995), weights in %
I19 = ['Food', 'Fuel', 'Clothing', 'Rent', 'Misc.']; W19 = [35, 10, 20, 15, 20]
P04 = [1500, 250, 750, 300, 400]; P95 = [1400, 200, 500, 200, 250]
assert r1(sum(w * a / b * 100 for w, a, b in zip(W19, P04, P95)) / 100) == 134.5
put_html(F, 'exercises-q19', block(vtab(['Expenses on items', 'Weight (%)', 'Price in 2004 (₹)', 'Price in 1995 (₹)'],
                                        list(zip(I19, W19, P04, P95)))))
setq(F, 'exercises-q19', 'An enquiry into the budgets of middle-class families in a city gave the information below. What is the '
     'cost-of-living index for 2004 compared with 1995?')

# Q21 — CPI-IW, CPI-AL and WPI
YRS = ['1995–96', '1996–97', '1997–98', '1998–99', '1999–00', '2000–01', '2001–02', '2002–03', '2003–04']
IW = [313, 342, 366, 414, 428, 444, 463, 482, 500]; AL = [234, 256, 264, 293, 306, 306, 309, 319, 331]
WPI = [121.6, 127.2, 132.8, 140.7, 145.3, 155.7, 161.3, 166.8, 175.9]
assert [r1(100 * (s[-1] / s[0] - 1)) for s in (IW, AL, WPI)] == [59.7, 41.5, 44.7]
put_html(F, 'exercises-q21', block(vtab(['Year', 'CPI of industrial workers<br>(1982 = 100)', 'CPI of agricultural labourers<br>(1986–87 = 100)',
                                         'WPI<br>(1993–94 = 100)'], list(zip(YRS, IW, AL, WPI))),
                                   'Source: Economic Survey 2004–05, Government of India (as given in the book).'))
setq(F, 'exercises-q21', 'Given the data below: (i) comment on the relative values of the index numbers; (ii) are they comparable?')

# Q22 — average GST rate (weighted mean of rates, weights = spending)
I22 = [('Cereals', 1500, 0), ('Eggs', 250, 0), ('Fish, meat', 250, 0), ('Medicines', 50, 5), ('Biogas', 50, 5),
       ('Transport', 100, 5), ('Butter', 50, 12), ('Babool', 10, 12), ('Tomato ketchup', 40, 12), ('Biscuits', 75, 18),
       ('Cakes, pastries', 25, 18), ('Branded garments', 100, 18), ('Vacuum cleaner, car', 1000, 28)]
tot = sum(e for _, e, _ in I22); tax = sum(e * g / 100 for _, e, g in I22)
assert (tot, round(tax, 6), round(100 * tax / tot, 2)) == (3500, 338, 9.66)
put_html(F, 'exercises-q22', block(vtab(['Item', 'Monthly expense (₹)', 'GST rate (%)'], I22)))
setq(F, 'exercises-q22', 'The monthly expenditure of a family on some important items and the GST rates on them are given below. '
     'Calculate the average tax rate for this family.')
print('ch07 data written')
