"""Check Book answers fragments (src/frag/chNN_answers.html). See site/BOOK-ANSWERS.md.

Usage: python tools/check_answers.py FRAG [FRAG ...]     (prints a summary; exit 1 on problems)
Checks: tags balance, ids unique, every jump link resolves, every question block has an id, a question line
and a final answer (.fa), question numbers rise within a section, no Unicode superscript/subscript digits.
"""
import re, sys
from html.parser import HTMLParser

VOID = {'br', 'img', 'hr', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'source', 'path', 'line', 'circle', 'rect',
        'polyline', 'polygon', 'ellipse', 'use', 'stop'}


class P(HTMLParser):
    def __init__(self):
        super().__init__(); self.stack, self.err, self.ids, self.hrefs = [], [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'): self.ids.append(a['id'])
        if tag == 'a' and (a.get('href') or '').startswith('#'): self.hrefs.append(a['href'][1:])
        if tag not in VOID: self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'): self.ids.append(a['id'])

    def handle_endtag(self, tag):
        if tag in VOID: return
        if not self.stack: self.err.append(f'line {self.getpos()[0]}: stray </{tag}>'); return
        if self.stack[-1][0] == tag: self.stack.pop(); return
        names = [t for t, _ in self.stack]
        if tag in names:
            while self.stack and self.stack[-1][0] != tag:
                t, ln = self.stack.pop(); self.err.append(f'line {ln}: <{t}> not closed before </{tag}> (line {self.getpos()[0]})')
            self.stack.pop()
        else:
            self.err.append(f'line {self.getpos()[0]}: stray </{tag}>')


def check(path):
    src = open(path, encoding='utf-8').read()
    probs = []
    p = P(); p.feed(src); p.close()
    probs += p.err[:10]
    probs += [f'<{t}> opened on line {ln} never closed' for t, ln in p.stack[:5]]
    dup = sorted({i for i in p.ids if p.ids.count(i) > 1})
    if dup: probs.append(f'duplicate ids: {dup[:8]}')
    missing = sorted({h for h in p.hrefs if h not in p.ids})
    if missing: probs.append(f'jump links with no target: {missing[:8]}')
    if re.search('[²³¹⁰-₟]', src): probs.append('Unicode superscript/subscript digits: use <sup>/<sub>')
    for need in ('class="bqnav"', 'class="bqtool"', 'class="chead"'):
        if need not in src: probs.append(f'missing {need}')
    # question blocks
    blocks = list(re.finditer(r'<div class="ex bq"( id="([^"]*)")?', src))
    if not blocks: probs.append('no question blocks (<div class="ex bq" id=...>)')
    secs = [(m.start(), m.group(1)) for m in re.finditer(r'<h3 class="sh"[^>]*\bid="([^"]+)"', src)]
    count, last = {}, {}
    for i, m in enumerate(blocks):
        bid = m.group(2)
        if not bid: probs.append(f'question block #{i + 1} has no id'); continue
        end = blocks[i + 1].start() if i + 1 < len(blocks) else len(src)
        nxt = re.search(r'<h3 class="sh"', src[m.end():end])
        body = src[m.start():m.end() + nxt.start()] if nxt else src[m.start():end]
        if 'class="q"' not in body: probs.append(f'{bid}: no question line (.q)')
        if 'class="fa"' not in body: probs.append(f'{bid}: no final answer (.fa)')
        sec = [s for s in secs if s[0] < m.start()]
        sec = sec[-1][1] if sec else '(before any section)'
        count[sec] = count.get(sec, 0) + 1
        n = re.search(r'q(\d+)[a-z]?$', bid)
        if n:
            n = int(n.group(1))
            if sec in last and n <= last[sec]: probs.append(f'{bid}: number {n} does not rise after {last[sec]} in {sec}')
            last[sec] = n
    summary = ' · '.join(f'{s} {c}' for s, c in count.items())
    return probs, len(blocks), summary


def main(files):
    bad = 0
    for f in files:
        probs, n, summary = check(f)
        print(f'{"OK  " if not probs else "FAIL"} {f}: {n} questions — {summary}')
        for x in probs: print('     -', x)
        bad += bool(probs)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main(sys.argv[1:])
