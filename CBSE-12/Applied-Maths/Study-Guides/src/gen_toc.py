"""Write the Class XII toc_detail.html. Page numbers come from the built Complete Study Guide PDF
(found by searching each chapter's cnum line); run after `build_pdfs.py all`, then run `build_pdfs.py all` again (Anaconda python: needs PyMuPDF)."""
import sys, os, re, fitz
REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FRAG = os.path.join(REPO, 'src', 'frag', 'toc_detail.html'); PDF = os.path.join(REPO, 'AppliedMaths_XII_Complete_Study_Guide.pdf')
CH = [(1,'Numbers, Quantification and Numerical Applications','I','t1'),(2,'Matrices and Determinants','II','t2'),
      (3,'Differentiation and its Applications','III','t3'),(4,'Integration and its Applications','III','t3'),
      (5,'Differential Equations and Modeling','III','t3'),(6,'Probability Distributions','IV','t4'),
      (7,'Inferential Statistics','V','t5'),(8,'Time-based Data','VI','t8'),(9,'Financial Mathematics','VII','t6'),
      (10,'Linear Programming','VIII','t7')]
pages = {}; total = '—'
if os.path.isfile(PDF) and '--placeholder' not in sys.argv:
    d = fitz.open(PDF); total = len(d)
    for i in range(len(d)):
        t = d[i].get_text()
        flat = ' '.join(t.split())
        for n, title, *_ in CH:
            if n not in pages and i > 1 and flat.startswith(title): pages[n] = i + 1
        if 'prac' not in pages and 'Practical (Spreadsheet)' in t and i > 5: pages['prac'] = i + 1
        if 'err' not in pages and 'Corrections to the Textbook' in t and i > 5: pages['err'] = i + 1
pg = lambda k: pages.get(k, '?')
pill = 'class="pill" style="background:var(--ac);color:#fff;border-color:var(--ac)"'
rows = ''.join(f'<tr class="{th}"><td><span {pill}>Ch {n}</span></td><td><b>{t}</b></td><td>Unit {u}</td><td style="text-align:right"><b>{pg(n)}</b></td></tr>' for n, t, u, th in CH)
html = f'''<section class="chap t1"><div class="chead"><div><div class="cnum">Contents</div><h2>What's inside</h2><div class="sub">Each chapter: concepts → formulas → methods → worked examples (every question type) → memory tricks → common mistakes → self-check → recap → book slips → beyond the 2026-27 syllabus</div></div><div class="cmeta">{total} pages</div></div>
<table><tr><th style="width:60px">Chapter</th><th>Title</th><th style="width:70px">Unit</th><th style="width:50px;text-align:right">Page</th></tr>{rows}
<tr><td><span class="pill">IA</span></td><td><b>Practical &amp; Project Work</b> (spreadsheet practicals, project report, viva)</td><td>Internal (20)</td><td style="text-align:right"><b>{pg('prac')}</b></td></tr>
<tr><td><span class="pill">★</span></td><td><b>Appendix: Corrections to the textbook's misprints and answer keys</b></td><td>—</td><td style="text-align:right"><b>{pg('err')}</b></td></tr></table>
<div class="two" style="margin-top:8px">
<div class="card t5"><h3>📅 Suggested study plan (6 weeks)</h3><ul>
<li><b>Week 1:</b> Ch 1 Numbers (Unit I) + Ch 2 Matrices</li><li><b>Week 2:</b> Ch 3 Differentiation + Ch 4 Integration</li><li><b>Week 3:</b> Ch 5 Differential equations, then Ch 6 Probability distributions</li>
<li><b>Week 4:</b> Ch 7 Inference + Ch 8 Time-based data</li><li><b>Week 5:</b> Ch 9 Financial Maths (15 marks!) + Ch 10 LPP</li><li><b>Week 6:</b> the practical file, the project, and two full mock papers</li></ul></div>
<div class="card t2"><h3>🔁 Revision ladder</h3><div class="flow"><span class="step">This guide (learn)</span><span class="arr">→</span><span class="step">Lab + self-check</span><span class="arr">→</span><span class="step">Cheat sheet (weekly)</span><span class="arr">→</span><span class="step">One-glance summary (exam eve)</span></div>
Revisit each chapter's 🪤 boxes the night before. Most lost marks come from those exact slips. Sections marked <span class="pill">Not in 2026-27 exam</span> are for understanding only.</div></div>
</section>
'''
open(FRAG, 'w', encoding='utf-8', newline='\n').write(html); print('toc written', pages, 'total', total)
