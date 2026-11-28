#!/usr/bin/env python3
"""Rebuild the Economics XI PDF pack (Statistics for Economics + Introductory Microeconomics) from the HTML fragments in frag/.
  python build_pdfs.py all            # the 3 combined PDFs (in ..)
  python build_pdfs.py chapter 4      # ch04 detail/cheat/quick PDFs (in ../chapter-pdfs)
  python build_pdfs.py chapters       # every chapter PDF (+ prac_detail/prac_quick)
Add --png to also write page previews to ../../../_preview/ (git-ignored).
On this Windows machine run it with the Anaconda `python` (has playwright + PyMuPDF)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = lambda n: os.path.join(HERE, 'frag', n)
CH = [f'{i:02d}' for i in range(1, 14)]   # 1–8 Statistics for Economics, 9–13 Introductory Microeconomics (its Ch 1–5)
BOOKS = {
 'detail': ('Economics_XI_Complete_Study_Guide.pdf', 'Economics XI · Complete Study Guide', ['cover_detail', 'toc_detail'] + [f'ch{c}_detail' for c in CH] + ['prac_detail']),
 'cheat':  ('Economics_XI_Chapter_Cheat_Sheets.pdf', 'Economics XI · Chapter Cheat Sheets', ['cover_cheat'] + [f'ch{c}_cheat' for c in CH]),
 'quick':  ('Economics_XI_One_Glance_Revision.pdf', 'Economics XI · One-Glance Revision', ['cover_quick'] + [f'ch{c}_quick' for c in CH] + ['prac_quick']),
}
PNG = '--png' in sys.argv; args = [a for a in sys.argv[1:] if a != '--png']
def render(mode, out, frags, title, tag):
    frags = [f for f in frags if os.path.exists(F(f + '.html'))]
    cmd = [sys.executable, os.path.join(HERE, 'render.py'), mode, out] + [F(f + '.html') for f in frags] + ['--title', title]
    if PNG: cmd += ['--png', os.path.join(HERE, '..', '..', '..', '_preview', tag)]
    subprocess.run(cmd, check=True)
TOC = [  # (chapter, title, units, theme, what is inside)
 (1, 'Introduction (Statistics)', 'Units 1–2', 't1', 'What economics and statistics are; functions, scope and limits of statistics'),
 (2, 'Collection of Data', 'Units 1–2', 't1', 'Primary and secondary data, questionnaires, census and sampling, NSO and Census of India'),
 (3, 'Organisation of Data', 'Units 1–2', 't1', 'Variables, classification, frequency distributions, class intervals'),
 (4, 'Presentation of Data', 'Units 1–2', 't1', 'Tables, bar and pie diagrams, histogram, polygon, ogive, time-series graphs'),
 (5, 'Measures of Central Tendency', 'Unit 3', 't2', 'Arithmetic mean, median, mode — all methods, with interpretation'),
 (6, 'Correlation', 'Unit 3', 't2', "Scatter diagram, Karl Pearson's r, Spearman's rank correlation"),
 (7, 'Index Numbers', 'Unit 3', 't2', 'WPI, CPI, IIP, simple aggregative method, inflation'),
 (8, 'Use of Statistical Tools', 'Project', 't7', 'Planning a statistical project, step by step'),
 (9, 'Introduction (Microeconomics)', 'Unit 4', 't3', 'Central problems, PPC, opportunity cost, micro vs macro, positive vs normative'),
 (10, 'Theory of Consumer Behaviour', 'Unit 5', 't4', 'Utility, budget line, indifference curves, demand, elasticity'),
 (11, 'Production and Costs', 'Unit 6', 't5', 'Production function, TP/AP/MP, returns to a factor, short-run costs'),
 (12, 'The Theory of the Firm under Perfect Competition', 'Unit 6', 't5', 'Revenue, profit maximisation, supply, elasticity of supply'),
 (13, 'Market Equilibrium', 'Unit 7', 't6', 'Equilibrium, shifts in demand and supply, price ceiling and floor'),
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
<li><b>Week 1:</b> Ch 1–2 introduction and collecting data</li><li><b>Week 2:</b> Ch 3–4 organising and presenting data (draw every graph once)</li><li><b>Week 3:</b> Ch 5 central tendency — every method by hand</li>
<li><b>Week 4:</b> Ch 6–7 correlation and index numbers</li><li><b>Week 5:</b> Ch 9–10 PPC, consumer equilibrium, demand and elasticity</li><li><b>Week 6:</b> Ch 11–12 production, costs, revenue, supply</li>
<li><b>Week 7:</b> Ch 13 market equilibrium and its applications</li><li><b>Week 8:</b> project file, then two full mock papers under time</li></ul></div>
<div class="card t2"><h3>🔁 Revision ladder</h3><div class="flow"><span class="step">This guide (learn)</span><span class="arr">→</span><span class="step">Self-check</span><span class="arr">→</span><span class="step">Cheat sheet (weekly)</span><span class="arr">→</span><span class="step">One-glance (exam eve)</span></div>
Economics is half numbers, half diagrams. Re-work every numerical by hand and draw every diagram with labelled axes until you can do it without looking. Read each chapter's 🪤 boxes the night before the exam.</div></div>
</section>
'''
    open(F('toc_detail.html'), 'w', encoding='utf-8').write(html)
what = args[0] if args else 'all'
if what == 'all':
    out, title, frags = BOOKS['detail']; pdf = os.path.join(HERE, '..', out)
    if not os.path.exists(F('toc_detail.html')): write_toc_stub = open(F('toc_detail.html'), 'w', encoding='utf-8').write('<section class="chap t1"><h2>Contents</h2></section>')
    render('detail', pdf, frags, title, 'eco_detail'); write_toc(pdf)   # pass 1 finds the pages, pass 2 prints them
    for mode, (out, title, frags) in BOOKS.items(): render(mode, os.path.join(HERE, '..', out), frags, title, 'eco_' + mode)
else:
    chs = CH if what == 'chapters' else [f'{int(args[1]):02d}']
    for c in chs:
        if not os.path.exists(F(f'ch{c}_detail.html')): continue   # a chapter not written yet
        for mode in ('detail', 'cheat', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'ch{c}_{mode}.pdf'), [f'ch{c}_{mode}'], 'Economics XI', f'eco_ch{c}_{mode}')
    if what == 'chapters':
        for mode in ('detail', 'quick'): render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'prac_{mode}.pdf'), [f'prac_{mode}'], 'Economics XI', f'eco_prac_{mode}')
