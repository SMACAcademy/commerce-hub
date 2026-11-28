#!/usr/bin/env python3
"""Rebuild the Business Studies XII PDF pack (Part A: Principles and Functions of Management; Part B to follow) from the HTML fragments in frag/.
  python build_pdfs.py all            # the 3 combined PDFs (in ..)
  python build_pdfs.py chapter 4      # ch04 detail/cheat/quick PDFs (in ../chapter-pdfs)
  python build_pdfs.py chapters       # every chapter PDF (+ prac_detail/prac_quick)
Add --png to also write page previews to ../../../_preview/ (git-ignored).
On this Windows machine run it with the Anaconda `python` (has playwright + PyMuPDF)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = lambda n: os.path.join(HERE, 'frag', n)
CH = [f'{i:02d}' for i in range(1, 13)]   # 1–8 Part A (NCERT Part I); 9–12 Part B (NCERT Part II, when the book arrives) — missing fragments are skipped
BOOKS = {
 'detail': ('BusinessStudies_XII_Complete_Study_Guide.pdf', 'Business Studies XII · Complete Study Guide', ['cover_detail', 'toc_detail'] + [f'ch{c}_detail' for c in CH] + ['prac_detail']),
 'cheat':  ('BusinessStudies_XII_Chapter_Cheat_Sheets.pdf', 'Business Studies XII · Chapter Cheat Sheets', ['cover_cheat'] + [f'ch{c}_cheat' for c in CH]),
 'quick':  ('BusinessStudies_XII_One_Glance_Revision.pdf', 'Business Studies XII · One-Glance Revision', ['cover_quick'] + [f'ch{c}_quick' for c in CH] + ['prac_quick']),
}
PNG = '--png' in sys.argv; args = [a for a in sys.argv[1:] if a != '--png']
def render(mode, out, frags, title, tag):
    frags = [f for f in frags if os.path.exists(F(f + '.html'))]
    cmd = [sys.executable, os.path.join(HERE, 'render.py'), mode, out] + [F(f + '.html') for f in frags] + ['--title', title]
    if PNG: cmd += ['--png', os.path.join(HERE, '..', '..', '..', '_preview', tag)]
    subprocess.run(cmd, check=True)
TOC = [  # (chapter, title, units, theme, what is inside)
 (1, 'Nature and Significance of Management', 'Units 1–2', 't1', 'Concept, objectives, importance, science/art/profession, levels, functions, coordination'),
 (2, 'Principles of Management', 'Units 1–2', 't1', "Fayol's 14 principles, Taylor's scientific management — principles and techniques"),
 (3, 'Business Environment', 'Units 3–4', 't2', 'Importance, dimensions (economic, social, technological, political, legal), demonetisation'),
 (4, 'Planning', 'Units 3–4', 't2', 'Importance, limitations, process, single-use and standing plans, types of plans'),
 (5, 'Organising', 'Units 5–8', 't3', 'Process, functional and divisional structures, formal and informal, delegation, decentralisation'),
 (6, 'Staffing', 'Units 5–8', 't3', 'Process, recruitment, selection, training and development'),
 (7, 'Directing', 'Units 5–8', 't4', "Elements, motivation (Maslow, incentives), leadership styles, communication and its barriers"),
 (8, 'Controlling', 'Units 5–8', 't4', 'Importance, relationship with planning, steps in the control process'),
 (9, 'Financial Management', 'Units 9–10', 't5', 'Coming with NCERT Part II'),
 (10, 'Financial Markets', 'Units 9–10', 't5', 'Coming with NCERT Part II'),
 (11, 'Marketing Management', 'Units 11–12', 't6', 'Coming with NCERT Part II'),
 (12, 'Consumer Protection', 'Units 11–12', 't6', 'Coming with NCERT Part II'),
]
def write_toc(pdf):
    """Find each chapter's first page in the built guide and write frag/toc_detail.html."""
    import fitz
    doc = fitz.open(pdf); start = {}; prac = None
    for i, p in enumerate(doc, 1):
        t = p.get_text().upper()
        for c, *_ in TOC:
            if c not in start and f'CHAPTER {c} ·' in t and ' CHEAT SHEET' not in t: start[c] = i
        if prac is None and 'UNIT 13 · PROJECT WORK' in t: prac = i
    pill = '<span class="pill" style="background:var(--ac);color:#fff;border-color:var(--ac)">{}</span>'
    rows = ''.join(f'<tr class="{th}"><td>{pill.format("Ch " + str(c))}</td><td><b>{t}</b><br><span style="color:var(--mute);font-size:.9em">{w}</span></td><td>{u}</td><td style="text-align:right"><b>{start.get(c, "")}</b></td></tr>' for c, t, u, th, w in TOC if c in start)
    rows += f'<tr class="t7"><td>{pill.format("Project")}</td><td><b>Project Work</b><br><span style="color:var(--mute);font-size:.9em">4 options (one per unit group), marks, plans, file format, viva</span></td><td>Unit 13</td><td style="text-align:right"><b>{prac or ""}</b></td></tr>'
    html = f'''<section class="chap t1"><div class="chead"><div><div class="cnum">Contents</div><h2>What's inside</h2><div class="sub">Each chapter: concepts → lists &amp; differences → diagrams → MCQ / A–R / case practice → memory tricks → common traps → self-check</div></div><div class="cmeta">{len(doc)} pages</div></div>
<table style="font-size:.92em"><tr><th style="width:60px">Chapter</th><th>Title</th><th style="width:70px">Units</th><th style="width:44px;text-align:right">Page</th></tr>{rows}</table>
<div class="two" style="margin-top:8px">
<div class="card t5"><h3>📅 Suggested study plan (8 weeks)</h3><ul>
<li><b>Week 1:</b> Ch 1 Nature and Significance of Management + Ch 2 Principles (Fayol vs Taylor table)</li><li><b>Week 2:</b> Ch 3 Business Environment + Ch 4 Planning</li><li><b>Week 3:</b> Ch 5 Organising (delegation vs decentralisation!)</li>
<li><b>Week 4:</b> Ch 6 Staffing</li><li><b>Week 5:</b> Ch 7 Directing + Ch 8 Controlling</li><li><b>Week 6–7:</b> Part B (Financial Management, Markets, Marketing, Consumer Protection)</li>
<li><b>Week 8:</b> project file, then two full mock papers under time</li></ul></div>
<div class="card t2"><h3>🔁 Revision ladder</h3><div class="flow"><span class="step">This guide (learn)</span><span class="arr">→</span><span class="step">Self-check</span><span class="arr">→</span><span class="step">Cheat sheet (weekly)</span><span class="arr">→</span><span class="step">One-glance (exam eve)</span></div>
Class 12 Business Studies is case-study heavy: name the concept, quote the line, explain. Say each list aloud with its mnemonic, then write two case answers per chapter by hand. Read each chapter's 🪤 boxes the night before the exam.</div></div>
</section>
'''
    open(F('toc_detail.html'), 'w', encoding='utf-8').write(html)
what = args[0] if args else 'all'
if what == 'all':
    out, title, frags = BOOKS['detail']; pdf = os.path.join(HERE, '..', out)
    if not os.path.exists(F('toc_detail.html')): write_toc_stub = open(F('toc_detail.html'), 'w', encoding='utf-8').write('<section class="chap t1"><h2>Contents</h2></section>')
    render('detail', pdf, frags, title, 'bst12_detail'); write_toc(pdf)   # pass 1 finds the pages, pass 2 prints them
    for mode, (out, title, frags) in BOOKS.items(): render(mode, os.path.join(HERE, '..', out), frags, title, 'bst12_' + mode)
else:
    chs = CH if what == 'chapters' else [f'{int(args[1]):02d}']
    for c in chs:
        if not os.path.exists(F(f'ch{c}_detail.html')): continue   # a chapter not written yet (Part B waits for its book)
        for mode in ('detail', 'cheat', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'ch{c}_{mode}.pdf'), [f'ch{c}_{mode}'], 'Business Studies XII', f'bst12_ch{c}_{mode}')
    if what == 'chapters':
        for mode in ('detail', 'quick'): render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'prac_{mode}.pdf'), [f'prac_{mode}'], 'Business Studies XII', f'bst12_prac_{mode}')
