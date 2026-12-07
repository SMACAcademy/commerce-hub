"""Business Studies XI Ch 4 — complete the Book-answers question whose book version depends on a table or passage.
Projects/Assignments 3 — the Column A / Column B matching table (Column B in our own words, in the book's printed order).
Original wording; the book's text is not copied. Run: py -3.10 bookfigs_ch04.py   (re-runnable; updates ../frag/ch04_answers.html)
Uses qtab.py of the Economics generators (put_html / setq / vtab / block), which uses qfig.py of the Class 11 Applied Maths generators."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HERE, '..', '..', '..', 'Economics', 'src', 'generators')))
from qtab import put_html, setq, vtab, block  # noqa: E402

frag = lambda n: os.path.join(HERE, '..', 'frag', n)

# ---- Ch 4, Projects/Assignments 3: match Column A with Column B -------------------------------------------------
F4 = frag('ch04_answers.html')
A = ['Multiple option deposit', 'Savings account', 'Current account', 'Fixed deposit account', 'Demat account',
     'Escrow account', 'Recurring deposit account']
B = [  # the book's Column B, row by row as printed (jumbled on purpose), in short original wording
    'A temporary "pass-through" account held by a third party while a deal between two parties is being completed.',
    'Any surplus in the savings account moves automatically into a fixed deposit and earns more interest; if a cheque cannot be '
    'met, money comes back from the deposit — term-deposit interest with the freedom to withdraw part.',
    'Also called a cumulative deposit scheme: a fixed sum every month for 6 to 120 months; the number of instalments cannot be '
    'changed; interest is compounded quarterly and the total is paid on maturity.',
    'Open to any resident individual, association or club; a modest interest-earning option; two free cheque books a year, free '
    'internet banking, mobile services; students may open it with zero balance.',
    'Open to individuals, companies, institutions, clubs and others; any number of payments; funds can be remitted from anywhere '
    'in the country; overdraft and internet banking available.',
    'Has two forms — the short deposit receipt (7 to 179 days; at least ₹5 lakh for 7–14 days) and the fixed deposit receipt '
    '(7 days to 10 years; minimum ₹10,000 in metro/urban and ₹5,000 in rural/semi-urban branches and for senior citizens, who get '
    '0.50% extra on deposits of a year or more).',
    'Holds shares electronically for hassle-free dealing; open to individuals, NRIs, foreign institutional investors, companies, '
    'trusts, mutual funds, banks; apply with a form, photo and ID proof and get the account number after processing.',
]
assert len(A) == len(B) == 7
# the existing answer: 1–B2, 2–B4, 3–B5, 4–B6, 5–B7, 6–B1, 7–B3 (each B used once)
ANS = {1: 2, 2: 4, 3: 5, 4: 6, 5: 7, 6: 1, 7: 3}
assert sorted(ANS.values()) == list(range(1, 8))
rows = [[i + 1, a, f'<b>B{i + 1}</b> {b}'] for i, (a, b) in enumerate(zip(A, B))]
tab = vtab(['S. No.', 'Column A', 'Column B'], rows).replace('<td>B', '<td style="text-align:left">B')
tab = tab.replace('<td><b>B', '<td style="text-align:left"><b>B')
put_html(F4, 'project-q3', block(tab, 'Column B is printed in a jumbled order; the rows are numbered B1–B7 here for the answer.'))
setq(F4, 'project-q3', 'Visit a nearby bank branch and collect information about the types of account customers can open. Then '
     'match each account in Column A with its description in Column B.')
print('ch04 data written')
