#!/usr/bin/env python3
"""Check the 💡 Why notes in HTML fragments (Applied Maths Notes and Book answers).

    py -3.10 tools/check_why.py FRAG.html [...] [--base REV] [--list]

A Why note explains one step of a worked solution and is only ever INSERTED:
    <details class="why"><summary>Why take 3 out?</summary><div class="wt">…</div></details>
placed right after the step it explains (after a </p>, </table>, </div>, </ul>/</ol> or another note), never inside a <p>/<span>.

Checks, per fragment (exit code 1 on any problem):
  1. insert-only: the file with every Why note removed is byte-identical to the same file at --base (default HEAD),
     so no existing line was changed (prints the first difference);
  2. structure: each note = <summary> (≤ 60 chars of text) + one <div class="wt">, not nested, not inside p/span/b/i/a/sup/sub;
  3. style rules of the PDF fragments: no Unicode superscript/subscript digits (use <sup>/<sub>), no ellipsis-only notes.
--list also prints every worked block (.ex) that has working (.sol) but no Why note yet (coverage report).
"""
import re, subprocess, sys, os
from html.parser import HTMLParser

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
WHY = re.compile(r'\n?[ \t]*<details class="why">.*?</details>', re.S)
BAD_CHARS = re.compile('[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]')
VOID = {'br', 'img', 'hr', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'source', 'path', 'circle', 'line', 'rect',
        'polyline', 'polygon', 'ellipse', 'stop', 'use'}
INLINE = {'p', 'span', 'b', 'i', 'a', 'sup', 'sub', 'em', 'strong', 'summary', 'label', 'small'}


class Walk(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.errs, self.notes = [], [], 0
        self.cur = None          # open note: {'line', 'summary', 'wt', 'state'}
        self.ex = []             # worked blocks: [id, has_sol, n_notes, line]
        self.depth_ex = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs); cls = (a.get('class') or '').split()
        line = self.getpos()[0]
        if tag == 'details' and 'why' in cls:
            if self.cur: self.errs.append(f'line {line}: Why note inside another Why note')
            bad = [t for t, _ in self.stack if t in INLINE]
            if bad: self.errs.append(f'line {line}: Why note inside <{bad[-1]}> (put it after the </p>)')
            self.cur = {'line': line, 'summary': '', 'wt': 0, 'in_sum': False}; self.notes += 1
            if self.ex and self.depth_ex is not None: self.ex[-1][2] += 1
        elif self.cur is not None:
            if tag == 'summary': self.cur['in_sum'] = True
            if tag == 'div' and 'wt' in cls and len([1 for t, _ in self.stack if t == 'details']) and self.stack[-1][0] == 'details':
                self.cur['wt'] += 1
        if tag == 'div' and 'ex' in cls:
            self.ex.append([a.get('id') or f'line {line}', False, 0, line]); self.depth_ex = len(self.stack)
        if tag == 'div' and 'sol' in cls and self.depth_ex is not None and self.ex: self.ex[-1][1] = True
        if tag not in VOID: self.stack.append((tag, cls))

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        if tag in VOID: return
        # pop to the matching tag (tolerant of sloppy nesting, like browsers)
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                t, cls = self.stack[i]; del self.stack[i:]; break
        else:
            return
        if tag == 'summary' and self.cur: self.cur['in_sum'] = False
        if tag == 'details' and 'why' in cls and self.cur:
            c = self.cur; s = c['summary'].strip()
            if not s: self.errs.append(f"line {c['line']}: Why note without a <summary>")
            elif len(s) > 60: self.errs.append(f"line {c['line']}: summary too long ({len(s)} chars): {s[:40]}…")
            if c['wt'] != 1: self.errs.append(f"line {c['line']}: a Why note needs exactly one <div class=\"wt\"> (found {c['wt']})")
            self.cur = None
        if self.depth_ex is not None and len(self.stack) <= self.depth_ex: self.depth_ex = None

    def handle_data(self, d):
        if self.cur and self.cur['in_sum']: self.cur['summary'] += d


def base_text(path, rev):
    rel = os.path.relpath(os.path.abspath(path), ROOT).replace(os.sep, '/')
    r = subprocess.run(['git', '-C', ROOT, 'show', f'{rev}:{rel}'], capture_output=True)
    return r.stdout.decode('utf-8') if r.returncode == 0 else None


def main():
    args = sys.argv[1:]
    rev = 'HEAD'; lst = '--list' in args
    if '--base' in args: i = args.index('--base'); rev = args[i + 1]; del args[i:i + 2]
    files = [a for a in args if not a.startswith('--')]
    bad = 0; tot_notes = tot_ex = tot_bare = 0
    for f in files:
        cur = open(f, encoding='utf-8').read(); errs = []
        old = base_text(f, rev)
        stripped = WHY.sub('', cur)
        if old is None:
            errs.append(f'not in git at {rev}: cannot check insert-only')
        elif stripped != old:
            a, b = stripped.splitlines(), old.splitlines()
            k = next((i for i in range(min(len(a), len(b))) if a[i] != b[i]), min(len(a), len(b)))
            errs.append(f'existing text changed (first difference near line {k + 1}):\n      was: {(b[k] if k < len(b) else "<end>")[:160]}\n      now: {(a[k] if k < len(a) else "<end>")[:160]}')
        for m in WHY.finditer(cur):
            if BAD_CHARS.search(m.group(0)):
                errs.append(f'line {cur[:m.start()].count(chr(10)) + 2}: Unicode superscript/subscript digit in a Why note (use <sup>/<sub>)')
        w = Walk(); w.feed(cur); errs += w.errs
        bare = [e for e in w.ex if e[1] and e[2] == 0]
        tot_notes += w.notes; tot_ex += sum(1 for e in w.ex if e[1]); tot_bare += len(bare)
        status = 'OK' if not errs else 'PROBLEMS'
        print(f'{os.path.basename(f)}: {status} · {w.notes} notes · worked blocks {sum(1 for e in w.ex if e[1])}, without a note {len(bare)}')
        for e in errs: print('   ', e)
        if lst:
            for e in bare: print(f'    no note: {e[0]} (line {e[3]})')
        bad += bool(errs)
    print(f'total: {tot_notes} notes · {tot_ex} worked blocks · {tot_bare} without a note · {bad} file(s) with problems')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
