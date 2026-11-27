#!/usr/bin/env python3
"""Rebuild the Accountancy XI PDF pack from the HTML fragments in frag/.
  python3 build_pdfs.py all            # the 3 combined PDFs (in ..)
  python3 build_pdfs.py chapter 13     # ch13 detail/cheat/quick PDFs (in ../chapter-pdfs)
  python3 build_pdfs.py chapters       # every chapter PDF (+ prac_detail/prac_quick)
Add --png to also write page previews to ../../../_preview/ (git-ignored)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = lambda n: os.path.join(HERE, 'frag', n)
CH = [f'{i:02d}' for i in range(1, 21)]
BOOKS = {
 'detail': ('Accountancy_XI_Complete_Study_Guide.pdf', 'Accountancy XI · Complete Study Guide', ['cover_detail', 'toc_detail'] + [f'ch{c}_detail' for c in CH] + ['prac_detail']),
 'cheat':  ('Accountancy_XI_Chapter_Cheat_Sheets.pdf', 'Accountancy XI · Chapter Cheat Sheets', ['cover_cheat'] + [f'ch{c}_cheat' for c in CH]),
 'quick':  ('Accountancy_XI_One_Glance_Revision.pdf', 'Accountancy XI · One-Glance Revision', ['cover_quick'] + [f'ch{c}_quick' for c in CH] + ['prac_quick']),
}
PNG = '--png' in sys.argv; args = [a for a in sys.argv[1:] if a != '--png']
def render(mode, out, frags, title, tag):
    cmd = [sys.executable, os.path.join(HERE, 'render.py'), mode, out] + [F(f + '.html') for f in frags] + ['--title', title]
    if PNG: cmd += ['--png', os.path.join(HERE, '..', '..', '..', '_preview', tag)]
    subprocess.run(cmd, check=True)
what = args[0] if args else 'all'
if what == 'all':
    for mode, (out, title, frags) in BOOKS.items(): render(mode, os.path.join(HERE, '..', out), frags, title, 'acc_' + mode)
else:
    chs = CH if what == 'chapters' else [f'{int(args[1]):02d}']
    for c in chs:
        for mode in ('detail', 'cheat', 'quick'):
            render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'ch{c}_{mode}.pdf'), [f'ch{c}_{mode}'], 'Accountancy XI', f'acc_ch{c}_{mode}')
    if what == 'chapters':
        for mode in ('detail', 'quick'): render(mode, os.path.join(HERE, '..', 'chapter-pdfs', f'prac_{mode}.pdf'), [f'prac_{mode}'], 'Accountancy XI', f'acc_prac_{mode}')
