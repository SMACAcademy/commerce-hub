"""Ch 11 (Microeconomics Ch 3, Production and Costs) — the book's product and cost schedules as tables in the Book-answers questions.
Run: py -3.10 bookfigs_ch11.py   (re-runnable; updates ../frag/ch11_answers.html)
Each schedule is checked against the existing worked answer before it is written."""
from qtab import frag, put_html, setq, vtab, block

F = frag('ch11_answers.html')
r2 = lambda x: round(x + 1e-12, 2)
diff = lambda s: [b - a for a, b in zip(s, s[1:])]
cum = lambda s: [sum(s[:i + 1]) for i in range(len(s))]

# Q22 — TP schedule
L = [0, 1, 2, 3, 4, 5]; TP = [0, 15, 35, 50, 40, 48]
assert [r2(t / l) for t, l in zip(TP[1:], L[1:])] == [15, 17.5, 16.67, 10, 9.6] and diff(TP) == [15, 20, 15, -10, 8]
put_html(F, 'exercises-q22', block(vtab(['L', 'TP<sub>L</sub>'], list(zip(L, TP)))))
setq(F, 'exercises-q22', 'The table gives the total product schedule of labour. Find the corresponding average product and marginal '
     'product schedules of labour.')

# Q23 — AP schedule (TP = 0 at L = 0)
L6 = [1, 2, 3, 4, 5, 6]; AP = [2, 3, 4, 4.25, 4, 3.5]
TP23 = [a * l for a, l in zip(AP, L6)]
assert TP23 == [2, 6, 12, 17, 20, 21] and diff([0] + TP23) == [2, 4, 6, 5, 3, 1]
put_html(F, 'exercises-q23', block(vtab(['L', 'AP<sub>L</sub>'], list(zip(L6, AP)))))
setq(F, 'exercises-q23', 'The table gives the average product schedule of labour. Find the total product and marginal product '
     'schedules. Total product is zero at zero level of labour employment.')

# Q24 — MP schedule (TP = 0 at L = 0)
MP = [3, 5, 7, 5, 3, 1]
assert cum(MP) == [3, 8, 15, 20, 23, 24] and [r2(t / l) for t, l in zip(cum(MP), L6)] == [3, 4, 5, 5, 4.6, 4]
put_html(F, 'exercises-q24', block(vtab(['L', 'MP<sub>L</sub>'], list(zip(L6, MP)))))
setq(F, 'exercises-q24', 'The table gives the marginal product schedule of labour; total product is zero at zero level of employment. '
     'Calculate the total and average product schedules of labour.')

# Q25 — TC schedule from Q = 0
Q = [0, 1, 2, 3, 4, 5, 6]; TC = [10, 30, 45, 55, 70, 90, 120]
TVC = [t - TC[0] for t in TC]
assert TVC == [0, 20, 35, 45, 60, 80, 110] and diff(TC) == [20, 15, 10, 15, 20, 30]
assert [r2(v / q) for v, q in zip(TVC[1:], Q[1:])] == [20, 17.5, 15, 15, 16, 18.33]
put_html(F, 'exercises-q25', block(vtab(['Q', 'TC (₹)'], list(zip(Q, TC)))))
setq(F, 'exercises-q25', 'The table shows the total cost schedule of a firm. What is its total fixed cost schedule? Calculate the TVC, '
     'AFC, AVC, SAC and SMC schedules of the firm.')

# Q26 — TC from Q = 1; AFC at Q = 4 is Rs 5 -> TFC = 20
Q6 = [1, 2, 3, 4, 5, 6]; TC26 = [50, 65, 75, 95, 130, 185]; TFC = 5 * 4
TVC26 = [t - TFC for t in TC26]
assert TFC == 20 and TVC26 == [30, 45, 55, 75, 110, 165] and diff([TFC] + TC26) == [30, 15, 10, 20, 35, 55]
assert [r2(t / q) for t, q in zip(TC26, Q6)] == [50, 32.5, 25, 23.75, 26, 30.83]
put_html(F, 'exercises-q26', block(vtab(['Q', 'TC (₹)'], list(zip(Q6, TC26)))))
setq(F, 'exercises-q26', 'The table gives the total cost schedule of a firm. The average fixed cost at 4 units of output is ₹5. Find the '
     'TVC, TFC, AVC, AFC, SAC and SMC schedules for the corresponding values of output.')

# Q27 — SMC schedule, TFC = 100 (the book's table heading misprints "TC"; Book note in the answer)
SMC = [500, 300, 200, 300, 500, 800]
assert cum(SMC) == [500, 800, 1000, 1300, 1800, 2600] and [100 + v for v in cum(SMC)] == [600, 900, 1100, 1400, 1900, 2700]
assert [r2(v / q) for v, q in zip(cum(SMC), Q6)] == [500, 400, 333.33, 325, 360, 433.33]
put_html(F, 'exercises-q27', block(vtab(['Q', 'SMC (₹)'], [[0, '–']] + list(zip(Q6, SMC))),
                                   'The book prints the second column heading as "TC"; the question says it is the SMC schedule.'))
setq(F, 'exercises-q27', 'A firm\'s SMC schedule is shown in the table below. The total fixed cost of the firm is ₹100. Find the TVC, TC, '
     'AVC and SAC schedules of the firm.')
print('ch11 data written')
