#!/usr/bin/env python3
"""Rebuild the Applied Maths XI PDF pack from the HTML fragments in frag/.
  python3 build_pdfs.py all            # the 3 combined PDFs (in ..)
  python3 build_pdfs.py chapter 7      # ch07 detail/cheat/quick PDFs (in ../chapter-pdfs)
  python3 build_pdfs.py chapters       # every chapter PDF
Add --png to also write page previews to ../../../../_preview/ (git-ignored) for visual checking."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = lambda n: os.path.join(HERE, 'frag', n)
CH = [f'{i:02d}' for i in range(1, 17)]
BOOKS = {
 'detail': ('AppliedMaths_XI_Complete_Study_Guide.pdf', 'Applied Mathematics XI · Complete Study Guide', ['cover_detail', 'toc_detail'] + [f'ch{c}_detail' for c in CH] + ['prac_detail', 'errata']),
 'cheat':  ('AppliedMaths_XI_Topic_Cheat_Sheets.pdf', 'Applied Mathematics XI · Topic Cheat Sheets', ['cover_cheat'] + [f'ch{c}_cheat' for c in CH]),
 'quick':  ('AppliedMaths_XI_One_Glance_Formula_Summary.pdf', 'Applied Mathematics XI · One-Glance Formula Summary', ['cover_quick'] + [f'ch{c}_quick' for c in CH] + ['prac_quick']),
}
PNG = '--png' in sys.argv; args = [a for a in sys.argv[1:] if a != '--png']
def render(mode, out, frags, title, tag):
    cmd = [sys.executable, os.path.join(HERE, 'render.py'), mode, out] + [F(f + '.html') for f in frags] + ['--title', title]
    if PNG: cmd += ['--png', os.path.join(HERE, '..', '..', '..', '..', '_preview', tag)]
    subprocess.run(cmd, check=True)
what = args[0] if args else 'all'
if what == 'all':
    for mode, (out, title, frags) in BOOKS.items(): render(mode, os.path.join(HERE, '..', out), frags, title, 'am_' + mode)
else:
    chs = CH if what == 'chapters' else [f'{int(args[1]):02d}']
    for c in chs:
        for mode in ('detail', 'cheat', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'ch{c}_{mode}.pdf'), [f'ch{c}_{mode}'], 'Applied Mathematics XI', f'am_ch{c}_{mode}')
