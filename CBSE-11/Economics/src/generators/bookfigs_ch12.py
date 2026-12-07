"""Ch 12 (Microeconomics Ch 4, Theory of the Firm under Perfect Competition) — the book's schedules as tables in the
Book-answers questions.  Run: py -3.10 bookfigs_ch12.py   (re-runnable; updates ../frag/ch12_answers.html)"""
from qtab import frag, put_html, setq, vtab, block

F = frag('ch12_answers.html')

# Q19 — price Rs 10; columns to fill
q19 = list(range(7))
assert [10 * q for q in q19] == [0, 10, 20, 30, 40, 50, 60]
put_html(F, 'exercises-q19', block(vtab(['Quantity sold', 'TR', 'MR', 'AR'], [[q, '?', '?', '?'] for q in q19])))
setq(F, 'exercises-q19', 'Compute the total revenue, marginal revenue and average revenue schedules in the table below. The market price '
     'of each unit of the good is ₹10.')

# Q20 — TR and TC
q20 = list(range(8)); TR = [0, 5, 10, 15, 20, 25, 30, 35]; TC = [5, 7, 10, 12, 15, 23, 33, 40]
assert [a - b for a, b in zip(TR, TC)] == [-5, -2, 0, 3, 5, 2, -3, -5] and {t // q for t, q in zip(TR[1:], q20[1:])} == {5}
put_html(F, 'exercises-q20', block(vtab(['Quantity sold', 'TR (₹)', 'TC (₹)', 'Profit'], [[q, a, b, '?'] for q, a, b in zip(q20, TR, TC)])))
setq(F, 'exercises-q20', 'The table shows the total revenue and total cost schedules of a competitive firm. Calculate the profit at each '
     'output level. Determine also the market price of the good.')

# Q21 — TC, price Rs 10
q21 = list(range(11)); TC21 = [5, 15, 22, 27, 31, 38, 49, 63, 81, 101, 123]
prof = [10 * q - c for q, c in zip(q21, TC21)]
assert prof == [-5, -5, -2, 3, 9, 12, 11, 7, -1, -11, -23] and prof.index(max(prof)) == 5
put_html(F, 'exercises-q21', block(vtab(['Output', 'TC (₹)'], list(zip(q21, TC21)))))
setq(F, 'exercises-q21', 'The table shows the total cost schedule of a competitive firm. The price of the good is ₹10. Calculate the '
     'profit at each output level and find the profit-maximising level of output.')

# Q22 — two firms
p = list(range(7)); S1 = [0, 0, 0, 1, 2, 3, 4]; S2 = [0, 0, 0, 1, 2, 3, 4]
assert [a + b for a, b in zip(S1, S2)] == [0, 0, 0, 2, 4, 6, 8]
put_html(F, 'exercises-q22', block(vtab(['Price (₹)', 'SS<sub>1</sub> (units)', 'SS<sub>2</sub> (units)'], list(zip(p, S1, S2)))))
setq(F, 'exercises-q22', 'A market has two firms. In the table, the SS<sub>1</sub> column gives the supply schedule of firm 1 and the '
     'SS<sub>2</sub> column that of firm 2. Compute the market supply schedule.')

# Q23 — two firms (kg)
p8 = list(range(9)); T1 = [0, 0, 0, 1, 2, 3, 4, 5, 6]; T2 = [0, 0, 0, 0, 0.5, 1, 1.5, 2, 2.5]
assert [a + b for a, b in zip(T1, T2)] == [0, 0, 0, 1, 2.5, 4, 5.5, 7, 8.5]
put_html(F, 'exercises-q23', block(vtab(['Price (₹)', 'SS<sub>1</sub> (kg)', 'SS<sub>2</sub> (kg)'], list(zip(p8, T1, T2)))))
setq(F, 'exercises-q23', 'A market has two firms. In the table, columns SS<sub>1</sub> and SS<sub>2</sub> give the supply schedules of '
     'firm 1 and firm 2. Compute the market supply schedule.')

# Q24 — three identical firms
U1 = [0, 0, 2, 4, 6, 8, 10, 12, 14]
assert [3 * s for s in U1] == [0, 0, 6, 12, 18, 24, 30, 36, 42]
put_html(F, 'exercises-q24', block(vtab(['Price (₹)', 'SS<sub>1</sub> (units)'], list(zip(p8, U1)))))
setq(F, 'exercises-q24', 'There are three identical firms in a market. The table shows the supply schedule of firm 1. Compute the market '
     'supply schedule.')
print('ch12 data written')
