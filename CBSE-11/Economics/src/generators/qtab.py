"""Shared helpers for the Economics book-figure generators (bookfigs_chNN.py).

Uses qfig/svgplot from the Class 11 Applied Maths generators folder (sys.path below).
put_html(frag, bid, html) puts any HTML (e.g. the book's data table) right after the question line of
<div class="ex bq" id="bid">, between <!--qfig:bid--> ... <!--/qfig--> markers (re-runnable, outside .sol).
htab(rows) builds a horizontal schedule table: each row = [header, v1, v2, ...] (header cell = <th>).
vtab(head, rows) builds an ordinary table with a header row."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
AM = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'Applied-Maths', 'Study-Guides', 'src', 'generators'))
sys.path.insert(0, AM)
import qfig  # noqa: E402
from qfig import set_q, put, put_after  # noqa: E402,F401


def frag(name):
    return os.path.join(HERE, '..', 'frag', name)


def put_html(frag_path, bid, html):
    key = bid
    wrapped = qfig._wrap(key, html)
    def fn(s):
        old = re.search(re.escape(f'<!--qfig:{key}-->') + r'.*?<!--/qfig-->', s, re.S)
        if old: return s[:old.start()] + wrapped + s[old.end():]
        b = s.index(f'<div class="ex bq" id="{bid}">')
        q = s.index('<div class="q">', b)
        e = qfig._end_of_div(s, q)
        return s[:e] + '\n  ' + wrapped + s[e:]
    return qfig._rw(frag_path, fn)


def q_text(frag_path, bid):
    s = open(frag_path, encoding='utf-8').read()
    b = s.index(f'<div class="ex bq" id="{bid}">'); q = s.index('<div class="q">', b); e = qfig._end_of_div(s, q)
    return s[q:e]


def setq(frag_path, bid, text):
    assert 'class="pill"' not in q_text(frag_path, bid), bid   # set_q would drop a syllabus pill
    set_q(frag_path, bid, text)


def _c(v):
    if isinstance(v, int) and not isinstance(v, bool) and abs(v) >= 1000:
        return ('−' if v < 0 else '') + f'{abs(v):,}'          # below 1,00,000 Indian and Western grouping agree
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        return str(v).replace('-', '−')
    return str(v)


def _td(v, first=False):
    t = _c(v)    # keep class limits / years such as 1995–96 or 10–20 (and row labels) on one line
    nw = first or re.match(r'^\d[\d.,]*–\d', t)
    return ('<td style="white-space:nowrap">' if nw else '<td>') + t + '</td>'


STY = ' style="width:auto;min-width:50%;margin:4px auto"'   # sized to its data, centred like a book table


def htab(rows, cap=None, cls='c'):
    out = [f'<table class="{cls}"{STY}>' + (f'<caption>{cap}</caption>' if cap else '')]
    for r in rows:
        out.append('<tr><th>' + str(r[0]) + '</th>' + ''.join(_td(v) for v in r[1:]) + '</tr>')
    return ''.join(out) + '</table>'


def vtab(head, rows, cap=None, cls='c', nowrap_first=True):
    out = [f'<table class="{cls}"{STY}>' + (f'<caption>{cap}</caption>' if cap else '')]
    out.append('<tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr>')
    for r in rows:
        out.append('<tr>' + ''.join(_td(v, nowrap_first and i == 0) for i, v in enumerate(r)) + '</tr>')
    return ''.join(out) + '</table>'


def block(table_html, note=None):
    """The question's data block: <div class="qdata">table + optional small note</div>."""
    return '<div class="qdata">' + table_html + (f'<p style="font-size:.88em;margin:2px 0">{note}</p>' if note else '') + '</div>'
