"""Business Studies XI Ch 1 — complete the Book-answers question whose book version depends on a table or passage.
Projects/Assignments 2 — the report format (Sector | Investment in Year I | II | III) the book asks for.
Original wording; the book's text is not copied. Run: py -3.10 bookfigs_ch01.py   (re-runnable; updates ../frag/ch01_answers.html)
Uses qtab.py of the Economics generators (put_html / setq / vtab / block), which uses qfig.py of the Class 11 Applied Maths generators."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HERE, '..', '..', '..', 'Economics', 'src', 'generators')))
from qtab import put_html, setq, vtab, block  # noqa: E402

frag = lambda n: os.path.join(HERE, '..', 'frag', n)

# ---- Ch 1, Projects/Assignments 2: Make in India report format -------------------------------------------------
F1 = frag('ch01_answers.html')
put_html(F1, 'project-q2', block(vtab(['Sector', 'Investment in Year I', 'Investment in Year II', 'Investment in Year III'],
                                      [[f'{i}. …', '', '', ''] for i in range(1, 6)], cap='Report format given in the book')))
setq(F1, 'project-q2', '"Make in India", launched by the Government of India on 25 September 2014, encourages Indian and '
     'multinational companies to manufacture in India; its aims include job creation and skill development in 25 sectors. Collect '
     'information on any five of these sectors: find the investment in them in the past two years and the likely reasons for '
     'investors\' interest. Present your report in the format below.')
print('ch01 data written')
