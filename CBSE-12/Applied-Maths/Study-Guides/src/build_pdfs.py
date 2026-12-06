#!/usr/bin/env python3
"""Rebuild the Applied Maths XII PDF pack from the HTML fragments in frag/ (same look as Class XI: the Class XI render.py
and style.css are used directly, never copied).
  python build_pdfs.py all            # the 3 combined PDFs (in ..), from every chapter that has fragments
  python build_pdfs.py chapter 1      # ch01 detail/cheat/quick PDFs (in ../chapter-pdfs)
  python build_pdfs.py chapters       # every chapter PDF (and the practical section)
  python build_pdfs.py prac           # practical & project section: prac_detail/prac_quick PDFs (in ../chapter-pdfs)
Add --png to also write page previews to ../../../../_preview/ (git-ignored). Run with the Anaconda python (needs
playwright + PyMuPDF + matplotlib's DejaVu fonts, see the Class XI render.py)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = lambda n: os.path.join(HERE, 'frag', n)
RENDER = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', 'CBSE-11', 'Applied-Maths', 'Study-Guides', 'src', 'render.py'))
CH = [f'{i:02d}' for i in range(1, 11) if os.path.isfile(F(f'ch{i:02d}_detail.html'))]
have = lambda names: [n for n in names if os.path.isfile(F(n + '.html'))]
BOOKS = {
 'detail': ('AppliedMaths_XII_Complete_Study_Guide.pdf', 'Applied Mathematics XII · Complete Study Guide', have(['cover_detail', 'toc_detail'] + [f'ch{c}_detail' for c in CH] + ['prac_detail', 'errata'])),
 'cheat':  ('AppliedMaths_XII_Topic_Cheat_Sheets.pdf', 'Applied Mathematics XII · Topic Cheat Sheets', have(['cover_cheat'] + [f'ch{c}_cheat' for c in CH])),
 'quick':  ('AppliedMaths_XII_One_Glance_Formula_Summary.pdf', 'Applied Mathematics XII · One-Glance Formula Summary', have(['cover_quick'] + [f'ch{c}_quick' for c in CH] + ['prac_quick'])),
}
PNG = '--png' in sys.argv; args = [a for a in sys.argv[1:] if a != '--png']
def render(mode, out, frags, title, tag):
    cmd = [sys.executable, RENDER, mode, out] + [F(f + '.html') for f in frags] + ['--title', title]
    if PNG: cmd += ['--png', os.path.join(HERE, '..', '..', '..', '..', '_preview', tag)]
    subprocess.run(cmd, check=True)
what = args[0] if args else 'all'
if what == 'all':
    for mode, (out, title, frags) in BOOKS.items(): render(mode, os.path.join(HERE, '..', out), frags, title, 'am12_' + mode)
else:
    if what in ('prac', 'chapters'):
        for mode in ('detail', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'prac_{mode}.pdf'), [f'prac_{mode}'], 'Applied Mathematics XII', f'am12_prac_{mode}')
        if what == 'prac': sys.exit(0)
    chs = CH if what == 'chapters' else [f'{int(args[1]):02d}']
    for c in chs:
        for mode in ('detail', 'cheat', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'ch{c}_{mode}.pdf'), [f'ch{c}_{mode}'], 'Applied Mathematics XII', f'am12_ch{c}_{mode}')
