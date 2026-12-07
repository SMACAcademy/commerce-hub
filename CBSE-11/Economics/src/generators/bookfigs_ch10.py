"""Ch 10 (Microeconomics Ch 2, Theory of Consumer Behaviour) — the book's demand schedules in the Book-answers questions.
Run: py -3.10 bookfigs_ch10.py   (re-runnable; updates ../frag/ch10_answers.html)"""
from qtab import frag, put_html, setq, vtab, block

F = frag('ch10_answers.html')

# Q16 — two consumers' demand schedules
P = [1, 2, 3, 4, 5, 6]; D1 = [9, 8, 7, 6, 5, 4]; D2 = [24, 20, 18, 16, 14, 12]
assert [a + b for a, b in zip(D1, D2)] == [33, 28, 25, 22, 19, 16]          # the existing answer
put_html(F, 'exercises-q16', block(vtab(['p (₹)', 'd<sub>1</sub>', 'd<sub>2</sub>'], list(zip(P, D1, D2)))))
setq(F, 'exercises-q16', 'A market has just two consumers whose demands for the good are given below. Calculate the market demand for the good.')
print('ch10 data written')
