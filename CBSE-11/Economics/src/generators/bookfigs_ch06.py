"""Ch 6 (Statistics Ch 6, Correlation) — the book's X–Y data as tables in the Book-answers questions.
Run: py -3.10 bookfigs_ch06.py   (re-runnable; updates ../frag/ch06_answers.html)"""
import math
from qtab import frag, put_html, setq, htab, block

F = frag('ch06_answers.html')


def r(X, Y):
    n = len(X); mx, my = sum(X) / n, sum(Y) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(X, Y))
    return sxy / math.sqrt(sum((x - mx) ** 2 for x in X) * sum((y - my) ** 2 for y in Y))


DATA = {
    'exercises-q18': ([65, 66, 57, 67, 68, 69, 70, 72], [67, 56, 65, 68, 72, 72, 69, 71], 0.44,   # book key 0.603 is a slip (Book note in the answer)
                      'Calculate the correlation coefficient between the heights of fathers in inches (X) and their sons (Y).',
                      'X', 'Y'),
    'exercises-q19': ([-3, -2, -1, 1, 2, 3], [9, 4, 1, 1, 4, 9], 0.0,
                      'Calculate the correlation coefficient between X and Y and comment on their relationship.', 'X', 'Y'),
    'exercises-q20': ([1, 3, 4, 5, 7, 8], [2, 6, 8, 10, 14, 16], 1.0,
                      'Calculate the correlation coefficient between X and Y and comment on their relationship.', 'X', 'Y'),
}
for bid, (X, Y, key, q, xl, yl) in DATA.items():
    assert abs(round(r(X, Y), 2) - key) < 1e-9, (bid, r(X, Y))     # the existing answer
    put_html(F, bid, block(htab([[xl] + X, [yl] + Y])))
    setq(F, bid, q)
print('ch06 data written')
