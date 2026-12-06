"""Set the page numbers in frag/toc_detail.html from the built Complete Study Guide: each chapter starts on the page whose
first lines hold its <h2> title followed by the 'Unit … marks' badge (Part C = prac_detail). Run after `build_pdfs.py all`; if anything changed, run
`build_pdfs.py all` again (the second run must print "unchanged")."""
import fitz, re, os, html
HERE = os.path.dirname(os.path.abspath(__file__))
F = lambda n: os.path.join(HERE, 'frag', n + '.html')
names = [f'ch{c:02d}_detail' for c in range(1, 21)] + ['prac_detail']
flat = lambda s: ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', s)).split())
titles = [flat(re.search(r'<h2[^>]*>(.*?)</h2>', open(F(n), encoding='utf-8').read(), re.S).group(1)) for n in names]
d = fitz.open(os.path.join(HERE, '..', 'Accountancy_XI_Complete_Study_Guide.pdf'))
text = [' '.join(p.get_text().split()) for p in d]
pages, at = [], 2
for t in titles:
    at = next(i for i in range(at, len(text)) if re.search(re.escape(t[:40]) + r'.{0,40}?(Unit|marks)', text[i][:200]))
    pages.append(at + 1)
p = F('toc_detail'); s = open(p, encoding='utf-8').read()
rows = list(re.finditer(r'(<b>)(\d+)(</b></td></tr>)', s)); assert len(rows) == len(pages), (len(rows), len(pages))
old = [int(m.group(2)) for m in rows]
for m, v in reversed(list(zip(rows, pages))): s = s[:m.start(2)] + str(v) + s[m.end(2):]
s = re.sub(r'>\d+ pages<', f'>{len(d)} pages<', s, count=1)
open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('unchanged' if old == pages else f'old {old}\nnew {pages}', '| total', len(d))
