"""Patch the page numbers in toc_detail.html from the chapter PDFs (cover 1 p + contents 1 p, then ch01-ch16, prac, errata).
Run after `build_pdfs.py chapters` (or after rebuilding the changed chapters), also fix the "NNN pages" total, then `build_pdfs.py all`."""
import fitz, re, sys, os
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
cnt = lambda n: len(fitz.open(os.path.join(D, 'chapter-pdfs', n + '.pdf')))
start, pages = 3, []
for c in range(1, 17):
    pages.append(start); start += cnt(f'ch{c:02d}_detail')
prac = start; err = prac + cnt('prac_detail')
p = os.path.join(D, 'src', 'frag', 'toc_detail.html'); s = open(p, encoding='utf-8').read()
# rows: last <td ...><b>NUM</b></td></tr>
rows = list(re.finditer(r'(<b>)(\d+)(</b></td></tr>)', s))
assert len(rows) == 18, len(rows)
new = pages + [prac, err]
out, last = [], 0
for m, v in zip(rows, new):
    out.append(s[last:m.start(2)]); out.append(str(v)); last = m.end(2)
out.append(s[last:]); s = ''.join(out)
print('old', [int(m.group(2)) for m in rows]); print('new', new)
open(p, 'w', encoding='utf-8', newline='\n').write(s)
