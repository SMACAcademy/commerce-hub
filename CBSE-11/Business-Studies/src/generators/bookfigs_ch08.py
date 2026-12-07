"""Business Studies XI Ch 8 — complete the Book-answers question whose book version depends on a table or passage.
Projects/Assignments 3 — the chapter's opening case of Mr Anil Singh, which the question depends on.
Original wording; the book's text is not copied. Run: py -3.10 bookfigs_ch08.py   (re-runnable; updates ../frag/ch08_answers.html)
Uses qtab.py of the Economics generators (put_html / setq / vtab / block), which uses qfig.py of the Class 11 Applied Maths generators."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HERE, '..', '..', '..', 'Economics', 'src', 'generators')))
from qtab import put_html, setq, vtab, block  # noqa: E402

frag = lambda n: os.path.join(HERE, '..', 'frag', n)

# ---- Ch 8, Projects/Assignments 3: the opening case ------------------------------------------------------------
F8 = frag('ch08_answers.html')
setq(F8, 'project-q3', 'The chapter opens with Mr Anil Singh, who has run a restaurant for two years; its excellent food made it '
     'popular, and he now wants to open a <b>chain of similar restaurants</b> in different places. His own funds are not enough. '
     'His father suggests a <b>partnership</b> with another restaurant owner (more funds, but shared profits and control); he is also '
     'thinking of a <b>bank loan</b>; a friend tells him about <b>shares and debentures</b>, which only a company can issue, and warns '
     'that the choice should depend on the purpose and the period for which funds are needed. Using the sources discussed in the '
     'chapter, suggest suitable options to solve his financial problem.')
print('ch08 data written')
