"""Ch 10 Book-answers: the book's data tables, shown under the question line (outside the answer, so they stay visible
when answers are hidden). Run: py -3.10 bookfigs_ch10.py   (re-runnable; updates ../frag/ch10_answers.html)"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from qfig import put, set_q, put_after
F = os.path.join(os.path.dirname(__file__), '..', 'frag', 'ch10_answers.html')

def table(rows, label, per=6):
    """rows = [(header, [cells…]), …] -> horizontal table(s) as printed in the book; long rows are split into stacked
    tables of `per` columns so they fit a phone screen without sideways scrolling."""
    n = len(rows[0][1]); out = []
    for i in range(0, n, per):
        body = ''.join('<tr><th>' + h + '</th>' + ''.join(f'<td style="white-space:nowrap">{c}</td>' for c in cells[i:i + per]) + '</tr>' for h, cells in rows)
        out.append(f'<table class="c" style="width:auto;margin:4px auto" aria-label="{label}">{body}</table>')
    return ''.join(out)

# Q13 — marks 10, 15, …, 65 and number of students
marks = list(range(10, 66, 5)); st = [2, 1, 3, 2, 4, 1, 2, 3, 5, 6, 4, 2]
assert len(marks) == len(st) == 12 and sum(st) == 35
put(F, 'practice-q13', table([('Marks', marks), ('Students', st)], 'Marks and number of students'))

# Q14 — MCQ test scores
sc = [10, 12, 15, 18, 20, 22, 25, 28]; st = [5, 3, 4, 2, 6, 7, 3, 2]
assert sum(st) == 32
put(F, 'practice-q14', table([('Score', sc), ('Students', st)], 'Score and number of students', per=4))

# Q15 — roll numbers and marks
put(F, 'practice-q15', table([('Roll No.', list(range(1, 8))), ('Marks', [20, 28, 40, 12, 30, 15, 50])], 'Roll number and marks', per=7))

# Q16 — marks classes and "number of students" exactly as the book prints them (they are cumulative, see the answer)
cls = [f'{a}–{a + 10}' for a in range(0, 80, 10)]
put(F, 'practice-q16', table([('Marks', cls), ('Number of students', [12, 30, 65, 107, 157, 202, 222, 230])],
                             'Marks classes and number of students as printed', per=4))
set_q(F, 'practice-q13', 'For the frequency distribution below, find the percentile rank of 55 marks.')
set_q(F, 'practice-q14', 'The MCQ test scores of a school are given below. Find the percentile ranks of 20, 22 and 25.')
set_q(F, 'practice-q15', 'Find the quartile deviation and its coefficient from the data below.')
set_q(F, 'practice-q16', 'Find the S.D. and variance from the data below (the book heads the second row "Number of students").')
# Notes, Book Ex 12: the book's question table misprints the classes; its own solution uses 0–10 … 40–50
NOTES = os.path.join(os.path.dirname(F), 'ch10_detail.html')
put_after(NOTES, 'ch10-ex12', 'Marks of 50 students: 0–10, 10–20, 20–30, 30–40, 40–50 with f = 5, 8, 15, 16, 6. Find SD.',
          ' <span style="font-size:.9em;color:#a14d00">(📕 Book Ex 12: the question table prints the classes as 10–20, 20–30, '
          '30–40, 30–40, 40–50; the book’s own solution uses 0–10 … 40–50, which is meant.)</span>')
print('ch10 tables written')
