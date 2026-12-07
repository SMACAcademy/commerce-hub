"""Ch 4 (Statistics Ch 4, Presentation of Data) — full data in the Book-answers questions.
Run: py -3.10 bookfigs_ch04.py   (re-runnable; updates ../frag/ch04_answers.html)"""
from qtab import frag, put_html, setq, vtab, block

F = frag('ch04_answers.html')

# Q12 — the question points to the textual "Case 2" (Census 2001); state its figures (crore) in the question.
pop, fem, male, rural, urban, nonw, work, u_nonw, u_work, r_work = 102, 49, 53, 74, 28, 62, 40, 19, 9, 31
assert fem + male == pop and rural + urban == pop and nonw + work == pop and u_nonw + u_work == urban
assert r_work + u_work == work and (rural - r_work) + u_nonw == nonw          # rural non-workers = 43
# figures used by the existing answer
assert round(100 * u_nonw / urban, 1) == 67.9 and round(100 * (rural - r_work) / rural, 1) == 58.1
assert round(100 * urban / pop, 1) == 27.5
setq(F, 'exercises-q12', 'The book\'s textual "Case 2" (Census of India 2001) says: India\'s population was <b>102 crore</b> '
     '(49 crore females, 53 crore males); <b>74 crore</b> lived in rural India and only <b>28 crore</b> in towns and cities; there were '
     '<b>62 crore non-workers</b> against <b>40 crore workers</b>; urban areas had 19 crore non-workers against 9 crore workers, while '
     'rural areas had 31 crore workers out of 74 crore people. How would you present this in a table to emphasise the larger share of '
     'non-workers in urban areas and the low level of urbanisation? (The book calls it "Example 4.2".)')

# Q15 — sectoral real growth rates of GDP at factor cost (%)
YEARS = ['1994–95', '1995–96', '1996–97', '1997–98', '1998–99', '1999–2000']
AGR = [5.0, -0.9, 9.6, -1.9, 7.2, 0.8]
IND = [9.2, 11.8, 6.0, 5.9, 4.0, 6.9]
SER = [7.0, 10.3, 7.1, 9.0, 8.3, 8.2]
rows = [[y, a, i, s] for y, a, i, s in zip(YEARS, AGR, IND, SER)]
put_html(F, 'exercises-q15', block(vtab(['Year', 'Agriculture and allied sectors', 'Industry', 'Services'], rows,
                                        cap='Sectoral real growth rates of GDP at factor cost (% change over the previous year)')))
setq(F, 'exercises-q15', 'The table below gives the estimated sectoral real growth rates (percentage change over the previous year) '
     'in GDP at factor cost. Represent the data as multiple time-series graphs.')
print('ch04 data written')
