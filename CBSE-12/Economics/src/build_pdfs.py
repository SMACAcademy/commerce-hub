#!/usr/bin/env python3
"""Rebuild the Economics XII PDF pack (Introductory Macroeconomics + Indian Economic Development) from the HTML fragments in frag/.
  python build_pdfs.py all            # the 3 combined PDFs (in ..)
  python build_pdfs.py chapter 4      # ch04 detail/cheat/quick PDFs (in ../chapter-pdfs)
  python build_pdfs.py chapters       # every chapter PDF (+ prac_detail/prac_quick)
Add --png to also write page previews to ../../../_preview/ (git-ignored).
On this Windows machine run it with the Anaconda `python` (has playwright + PyMuPDF)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = lambda n: os.path.join(HERE, 'frag', n)
CH = [f'{i:02d}' for i in range(1, 15)]   # 1–6 Introductory Macroeconomics, 7–14 Indian Economic Development (its Ch 1–8)
BOOKS = {
 'detail': ('Economics_XII_Complete_Study_Guide.pdf', 'Economics XII · Complete Study Guide', ['cover_detail', 'toc_detail'] + [f'ch{c}_detail' for c in CH] + ['prac_detail']),
 'cheat':  ('Economics_XII_Chapter_Cheat_Sheets.pdf', 'Economics XII · Chapter Cheat Sheets', ['cover_cheat'] + [f'ch{c}_cheat' for c in CH]),
 'quick':  ('Economics_XII_One_Glance_Revision.pdf', 'Economics XII · One-Glance Revision', ['cover_quick'] + [f'ch{c}_quick' for c in CH] + ['prac_quick']),
}
PNG = '--png' in sys.argv; args = [a for a in sys.argv[1:] if a != '--png']
def render(mode, out, frags, title, tag):
    frags = [f for f in frags if os.path.exists(F(f + '.html'))]
    cmd = [sys.executable, os.path.join(HERE, 'render.py'), mode, out] + [F(f + '.html') for f in frags] + ['--title', title]
    if PNG: cmd += ['--png', os.path.join(HERE, '..', '..', '..', '_preview', tag)]
    subprocess.run(cmd, check=True)
TOC = [  # (chapter, title, units, theme, what is inside)
 (1, 'Introduction (Macroeconomics)', 'Unit 1', 't1', 'What macroeconomics is; emergence; context of the present book'),
 (2, 'National Income Accounting', 'Unit 1', 't1', 'Circular flow, three methods, GDP/GNP/NNP/NDP at MP and FC, real vs nominal, GDP deflator, GDP and welfare'),
 (3, 'Money and Banking', 'Unit 2', 't2', 'Functions of money, money supply, money creation, RBI and its instruments'),
 (4, 'Determination of Income and Employment', 'Unit 3', 't3', 'Aggregate demand, APC/MPC/APS/MPS, equilibrium output, multiplier, excess and deficient demand'),
 (5, 'Government Budget and the Economy', 'Unit 4', 't4', 'Objectives, components, receipts and expenditure, deficits'),
 (6, 'Open Economy Macroeconomics', 'Unit 5', 't5', 'Balance of payments, exchange rates — fixed, flexible, managed floating'),
 (7, 'Indian Economy on the Eve of Independence', 'Unit 6', 't6', 'Agriculture, industry, foreign trade, demography, infrastructure under colonial rule'),
 (8, 'Indian Economy 1950–1990', 'Unit 6', 't6', 'Goals of the Five Year Plans, agriculture, industry (IPR 1956, SSI), trade policy'),
 (9, 'Liberalisation, Privatisation and Globalisation: An Appraisal', 'Unit 6', 't6', 'Reforms since 1991, appraisal, demonetisation, GST'),
 (10, 'Human Capital Formation in India', 'Unit 7', 't3', 'Sources, role in growth, education sector'),
 (11, 'Rural Development', 'Unit 7', 't3', 'Credit, marketing, cooperatives, diversification, organic farming'),
 (12, 'Employment: Growth, Informalisation and Other Issues', 'Unit 7', 't3', 'Workforce participation, formal and informal sectors, problems and policies'),
 (13, 'Environment and Sustainable Development', 'Unit 7', 't3', 'Environment, degradation, global warming, sustainable development'),
 (14, 'Comparative Development Experiences of India and its Neighbours', 'Unit 8', 't4', 'India, Pakistan and China: growth, population, sectors, HDI'),
]
def write_toc(pdf):
    """Find each chapter's first page in the built guide and write frag/toc_detail.html."""
    import fitz
    doc = fitz.open(pdf); start = {}; prac = None
    for i, p in enumerate(doc, 1):
        t = p.get_text().upper()
        for c, *_ in TOC:
            if c not in start and f'CHAPTER {c} ·' in t and ' CHEAT SHEET' not in t: start[c] = i
        if prac is None and 'PART C · PROJECT WORK' in t: prac = i
    pill = '<span class="pill" style="background:var(--ac);color:#fff;border-color:var(--ac)">{}</span>'
    rows = ''.join(f'<tr class="{th}"><td>{pill.format("Ch " + str(c))}</td><td><b>{t}</b><br><span style="color:var(--mute);font-size:.9em">{w}</span></td><td>{u}</td><td style="text-align:right"><b>{start.get(c, "")}</b></td></tr>' for c, t, u, th, w in TOC)
    rows += f'<tr class="t7"><td>{pill.format("Project")}</td><td><b>Project Work</b><br><span style="color:var(--mute);font-size:.9em">topics, steps, marking, data sources, file format, viva</span></td><td>Part C</td><td style="text-align:right"><b>{prac or ""}</b></td></tr>'
    html = f'''<section class="chap t1"><div class="chead"><div><div class="cnum">Contents</div><h2>What's inside</h2><div class="sub">Each chapter: concepts → formulas and diagrams → fully worked, checked numericals → MCQ / A–R / case practice → memory tricks → common traps → self-check</div></div><div class="cmeta">{len(doc)} pages</div></div>
<table style="font-size:.92em"><tr><th style="width:60px">Chapter</th><th>Title</th><th style="width:70px">Units</th><th style="width:44px;text-align:right">Page</th></tr>{rows}</table>
<div class="two" style="margin-top:8px">
<div class="card t5"><h3>📅 Suggested study plan (8 weeks)</h3><ul>
<li><b>Week 1:</b> Ch 1–2 national income (every numerical by hand)</li><li><b>Week 2:</b> Ch 3 money and banking + Ch 5 budget</li><li><b>Week 3:</b> Ch 4 income determination and the multiplier</li>
<li><b>Week 4:</b> Ch 6 balance of payments and exchange rates</li><li><b>Week 5:</b> Ch 7–9 development experience and reforms</li><li><b>Week 6:</b> Ch 10–13 current challenges (20 marks!)</li>
<li><b>Week 7:</b> Ch 14 India and its neighbours</li><li><b>Week 8:</b> project file, then two full mock papers under time</li></ul></div>
<div class="card t2"><h3>🔁 Revision ladder</h3><div class="flow"><span class="step">This guide (learn)</span><span class="arr">→</span><span class="step">Self-check</span><span class="arr">→</span><span class="step">Cheat sheet (weekly)</span><span class="arr">→</span><span class="step">One-glance (exam eve)</span></div>
Part A is numericals and diagrams (national income, multiplier, deficits); Part B is facts, data and reasoning about India. Re-work every numerical, redraw every diagram, and learn the key data tables. Read each chapter's 🪤 boxes the night before the exam.</div></div>
</section>
'''
    open(F('toc_detail.html'), 'w', encoding='utf-8').write(html)
what = args[0] if args else 'all'
if what == 'all':
    out, title, frags = BOOKS['detail']; pdf = os.path.join(HERE, '..', out)
    if not os.path.exists(F('toc_detail.html')): write_toc_stub = open(F('toc_detail.html'), 'w', encoding='utf-8').write('<section class="chap t1"><h2>Contents</h2></section>')
    render('detail', pdf, frags, title, 'eco12_detail'); write_toc(pdf)   # pass 1 finds the pages, pass 2 prints them
    for mode, (out, title, frags) in BOOKS.items(): render(mode, os.path.join(HERE, '..', out), frags, title, 'eco12_' + mode)
else:
    chs = CH if what == 'chapters' else [f'{int(args[1]):02d}']
    for c in chs:
        if not os.path.exists(F(f'ch{c}_detail.html')): continue   # a chapter not written yet
        for mode in ('detail', 'cheat', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'ch{c}_{mode}.pdf'), [f'ch{c}_{mode}'], 'Economics XII', f'eco12_ch{c}_{mode}')
    if what == 'chapters':
        for mode in ('detail', 'quick'): render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'prac_{mode}.pdf'), [f'prac_{mode}'], 'Economics XII', f'eco12_prac_{mode}')
