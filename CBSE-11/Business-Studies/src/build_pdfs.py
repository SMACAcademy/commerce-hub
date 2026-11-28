#!/usr/bin/env python3
"""Rebuild the Business Studies XI PDF pack from the HTML fragments in frag/.
  python build_pdfs.py all            # the 3 combined PDFs (in ..)
  python build_pdfs.py chapter 4      # ch04 detail/cheat/quick PDFs (in ../chapter-pdfs)
  python build_pdfs.py chapters       # every chapter PDF (+ prac_detail/prac_quick)
Add --png to also write page previews to ../../../_preview/ (git-ignored).
On this Windows machine run it with the Anaconda `python` (has playwright + PyMuPDF)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = lambda n: os.path.join(HERE, 'frag', n)
CH = [f'{i:02d}' for i in range(1, 12)]
BOOKS = {
 'detail': ('BusinessStudies_XI_Complete_Study_Guide.pdf', 'Business Studies XI · Complete Study Guide', ['cover_detail', 'toc_detail'] + [f'ch{c}_detail' for c in CH] + ['prac_detail']),
 'cheat':  ('BusinessStudies_XI_Chapter_Cheat_Sheets.pdf', 'Business Studies XI · Chapter Cheat Sheets', ['cover_cheat'] + [f'ch{c}_cheat' for c in CH]),
 'quick':  ('BusinessStudies_XI_One_Glance_Revision.pdf', 'Business Studies XI · One-Glance Revision', ['cover_quick'] + [f'ch{c}_quick' for c in CH] + ['prac_quick']),
}
PNG = '--png' in sys.argv; args = [a for a in sys.argv[1:] if a != '--png']
def render(mode, out, frags, title, tag):
    frags = [f for f in frags if os.path.exists(F(f + '.html'))]
    cmd = [sys.executable, os.path.join(HERE, 'render.py'), mode, out] + [F(f + '.html') for f in frags] + ['--title', title]
    if PNG: cmd += ['--png', os.path.join(HERE, '..', '..', '..', '_preview', tag)]
    subprocess.run(cmd, check=True)
TOC = [  # (chapter, title, units, theme, what is inside)
 (1, 'Business, Trade and Commerce', 'Units 1–2', 't1', 'Trade history of India, business, B/P/E, industry &amp; commerce, objectives, risk'),
 (2, 'Forms of Business Organisation', 'Units 1–2', 't1', 'Sole proprietorship, partnership, HUF, cooperative, company, choice of form'),
 (3, 'Private, Public and Global Enterprises', 'Units 3–4', 't2', 'Forms of public enterprises, global enterprises, joint ventures, PPP'),
 (4, 'Business Services', 'Units 3–4', 't2', 'Banking, e-banking, insurance principles &amp; types, postal and telecom'),
 (5, 'Emerging Modes of Business', 'Units 5–6', 't3', 'E-business: scope, benefits, vs traditional business'),
 (6, 'Social Responsibilities of Business and Business Ethics', 'Units 5–6', 't3', 'Responsibility to interest groups, environment, ethics'),
 (7, 'Formation of a Company', 'Units 1–2', 't1', 'Promotion, incorporation, capital subscription, commencement, documents'),
 (8, 'Sources of Business Finance', 'Units 7–8', 't4', "Owners' funds and borrowed funds"),
 (9, 'MSME and Business Entrepreneurship', 'Units 7–8', 't4', 'Entrepreneurship, Start-up India, IPR, MSME limits, NSIC &amp; DIC'),
 (10, 'Internal Trade', 'Units 9–10', 't5', 'Wholesalers, retailers, departmental &amp; chain stores, GST'),
 (11, 'International Business', 'Units 9–10', 't5', 'Export &amp; import procedure, documents, WTO'),
]
def write_toc(pdf):
    """Find each chapter's first page in the built guide and write frag/toc_detail.html."""
    import fitz
    doc = fitz.open(pdf); start = {}; prac = None
    for i, p in enumerate(doc, 1):
        t = p.get_text().upper()
        for c, *_ in TOC:
            if c not in start and f'CHAPTER {c} ·' in t and ' CHEAT SHEET' not in t: start[c] = i
        if prac is None and 'UNIT 11 · PROJECT WORK' in t: prac = i
    pill = '<span class="pill" style="background:var(--ac);color:#fff;border-color:var(--ac)">{}</span>'
    rows = ''.join(f'<tr class="{th}"><td>{pill.format("Ch " + str(c))}</td><td><b>{t}</b><br><span style="color:var(--mute);font-size:.9em">{w}</span></td><td>{u}</td><td style="text-align:right"><b>{start.get(c, "")}</b></td></tr>' for c, t, u, th, w in TOC)
    rows += f'<tr class="t7"><td>{pill.format("Project")}</td><td><b>Project Work</b><br><span style="color:var(--mute);font-size:.9em">5 options, marks, worksheets linked to chapters, file format, viva</span></td><td>Unit 11</td><td style="text-align:right"><b>{prac or ""}</b></td></tr>'
    html = f'''<section class="chap t1"><div class="chead"><div><div class="cnum">Contents</div><h2>What's inside</h2><div class="sub">Each chapter: concepts → lists &amp; differences → diagrams → MCQ / A–R / case practice → memory tricks → common traps → self-check</div></div><div class="cmeta">{len(doc)} pages</div></div>
<table style="font-size:.92em"><tr><th style="width:60px">Chapter</th><th>Title</th><th style="width:70px">Units</th><th style="width:44px;text-align:right">Page</th></tr>{rows}</table>
<div class="two" style="margin-top:8px">
<div class="card t5"><h3>📅 Suggested study plan (8 weeks)</h3><ul>
<li><b>Week 1:</b> Ch 1 and Ch 2 (forms of organisation — learn the big comparison table)</li><li><b>Week 2:</b> Ch 7 Formation of a Company, then Ch 3</li><li><b>Week 3:</b> Ch 4 Business Services (insurance principles!)</li>
<li><b>Week 4:</b> Ch 5 and Ch 6</li><li><b>Week 5:</b> Ch 8 Sources of Business Finance</li><li><b>Week 6:</b> Ch 9 MSME &amp; entrepreneurship</li>
<li><b>Week 7:</b> Ch 10 and Ch 11 (export/import steps in order)</li><li><b>Week 8:</b> project file, then two full mock papers under time</li></ul></div>
<div class="card t2"><h3>🔁 Revision ladder</h3><div class="flow"><span class="step">This guide (learn)</span><span class="arr">→</span><span class="step">Self-check</span><span class="arr">→</span><span class="step">Cheat sheet (weekly)</span><span class="arr">→</span><span class="step">One-glance (exam eve)</span></div>
Business Studies is a "lists and reasons" subject. Say each list aloud with its mnemonic, then write two case answers per chapter by hand. Read each chapter's 🪤 boxes the night before the exam.</div></div>
</section>
'''
    open(F('toc_detail.html'), 'w', encoding='utf-8').write(html)
what = args[0] if args else 'all'
if what == 'all':
    out, title, frags = BOOKS['detail']; pdf = os.path.join(HERE, '..', out)
    if not os.path.exists(F('toc_detail.html')): write_toc_stub = open(F('toc_detail.html'), 'w', encoding='utf-8').write('<section class="chap t1"><h2>Contents</h2></section>')
    render('detail', pdf, frags, title, 'bst_detail'); write_toc(pdf)   # pass 1 finds the pages, pass 2 prints them
    for mode, (out, title, frags) in BOOKS.items(): render(mode, os.path.join(HERE, '..', out), frags, title, 'bst_' + mode)
else:
    chs = CH if what == 'chapters' else [f'{int(args[1]):02d}']
    for c in chs:
        if not os.path.exists(F(f'ch{c}_detail.html')): continue   # a chapter not written yet
        for mode in ('detail', 'cheat', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'ch{c}_{mode}.pdf'), [f'ch{c}_{mode}'], 'Business Studies XI', f'bst_ch{c}_{mode}')
    if what == 'chapters':
        for mode in ('detail', 'quick'): render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'prac_{mode}.pdf'), [f'prac_{mode}'], 'Business Studies XI', f'bst_prac_{mode}')
