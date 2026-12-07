"""Ch 1 Book answers: put the book's data tables back into the question blocks (the book prints them as tables).
Run: py -3.10 bookfigs_ch01.py   (re-runnable; updates ../frag/ch01_answers.html)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
from qfig import put, set_q
F = os.path.join(HERE, '..', 'frag', 'ch01_answers.html')
SRC = open(F, encoding='utf-8').read()


def tab(rows, head=1, side=False):
    """rows of cells -> HTML table; the first `head` rows are headers; side=True makes the first column a header too."""
    out = []
    for i, r in enumerate(rows):
        cells = ''.join(f'<th>{c}</th>' if i < head or (side and j == 0) else f'<td>{c}</td>' for j, c in enumerate(r))
        out.append(f'<tr>{cells}</tr>')
    return '<table style="margin:2px auto">' + ''.join(out) + '</table>'


def fa_has(bid, *vals):
    """the existing answer of block bid must contain every value (a check that the table and the answer agree)."""
    i = SRC.index(f'id="{bid}"'); j = SRC.index('<div class="fa">', i); k = SRC.index('</div>', j)
    for v in vals: assert v in SRC[j:k], (bid, v, SRC[j:k])


# Ex 2 Q5 — the book's table to complete (prime p in the first column)
PR = [2, 3, 5, 7, 11]
put(F, 'ex-2-q5', tab([['p', 'φ(p)', 'τ(p)', 'σ(p)', 'φ(p) + τ(p) = σ(p)']] + [[p, '', '', '', ''] for p in PR]))
set_q(F, 'ex-2-q5', 'If p is a prime, then φ(p) + τ(p) = σ(p). Using this, complete the table below.')
for p in PR: assert (p - 1) + 2 == p + 1  # φ(p) = p − 1, τ(p) = 2, σ(p) = p + 1


# Ex 8 Q3–Q6 — CPU scheduling tables
def fcfs(at, bt):
    t, ct = 0, []
    for a, b in sorted(zip(at, bt), key=lambda z: z[0]):
        t = max(t, a) + b; ct.append(t)
    return ct


Q3 = [20, 5, 8, 44]
put(F, 'ex-8-q3', tab([['Process', 'P1', 'P2', 'P3', 'P4'], ['Burst time'] + Q3], side=True))
set_q(F, 'ex-8-q3', 'The processes P1, P2, P3, P4 in the table arrive in this order, all at arrival time 0. Find the average waiting time by FCFS scheduling.')
w3 = [sum(Q3[:i]) for i in range(4)]; fa_has('ex-8-q3', '%g' % (sum(w3) / 4))
Q4 = [20, 5, 9, 4]
put(F, 'ex-8-q4', tab([['Process', 'P1', 'P2', 'P3', 'P4'], ['Burst time'] + Q4], side=True))
set_q(F, 'ex-8-q4', 'All four processes in the table arrive at time 0. Find the average waiting time by SJF scheduling.')
s4 = sorted(Q4); fa_has('ex-8-q4', '%g' % (sum(sum(s4[:i]) for i in range(4)) / 4))
AT5, BT5 = [1, 2, 3, 4], [3, 4, 2, 4]
put(F, 'ex-8-q5', tab([['Process', 'P1', 'P2', 'P3', 'P4'], ['Arrival time'] + AT5, ['Burst time'] + BT5], side=True))
set_q(F, 'ex-8-q5', 'The processes in the table wait in the ready queue. By non-pre-emptive FCFS scheduling: (a) at what time are all the processes executed? (b) find the average turnaround time.')
ct5 = fcfs(AT5, BT5); fa_has('ex-8-q5', '%g units' % ct5[-1], '%g' % (sum(c - a for c, a in zip(ct5, sorted(AT5))) / 4))
AT6, BT6 = [0, 1, 5, 6], [2, 3, 3, 4]
put(F, 'ex-8-q6', tab([['Process', 'P1', 'P2', 'P3', 'P4'], ['Arrival time'] + AT6, ['Burst time'] + BT6], side=True))
set_q(F, 'ex-8-q6', 'The processes in the table wait in the ready queue. By non-pre-emptive SJF scheduling: (a) at what time are all the processes executed? (b) find the average waiting time and the average turnaround time.')

# Ex 9 Q2 — dice scores
A, B = [2, 5, 1], [1, 4, 6]
put(F, 'ex-9-q2', tab([['Roll', '1', '2', '3'], ['Player A'] + A, ['Player B'] + B], side=True))
set_q(F, 'ex-9-q2', 'Players A and B each roll a die three times; the higher total wins. Their scores are in the table. (a) Who wins the game? (b) Write this as a numerical inequality.')
assert sum(A) == 8 and sum(B) == 11
fa_has('ex-9-q2', '11')
print('ch01 tables written')
