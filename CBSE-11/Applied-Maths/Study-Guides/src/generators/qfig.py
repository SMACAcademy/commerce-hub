"""Put an original figure under a Book-answers question line (or anywhere in a fragment), re-runnably.

put(frag, block_id, svg, cap=None)  inserts <div class="fig qfig">svg + caption</div> right after the question line (.q) of
<div class="ex bq" id="block_id">, between <!--qfig:block_id--> … <!--/qfig--> markers, so running a generator again
replaces the old drawing. The figure sits outside .sol, so it stays visible when "Hide answers" is on.
put_after(frag, key, anchor, html) does the same after any exact anchor text (e.g. for Notes examples).
set_q(frag, block_id, text) replaces the question text (the 2nd <span> of the .q line)."""
import re

def _rw(frag, fn):
    s = open(frag, encoding='utf-8').read(); t = fn(s)
    if t != s: open(frag, 'w', encoding='utf-8', newline='\n').write(t)
    return t != s

def _wrap(key, html):
    return f'<!--qfig:{key}-->{html}<!--/qfig-->'

def _fig(svg, cap):
    return f'<div class="fig qfig">{svg}' + (f'<div class="cap">{cap}</div>' if cap else '') + '</div>'

def _end_of_div(s, i):
    """i = index of '<div' ; return index just after its matching </div>."""
    depth, j = 0, i
    for m in re.finditer(r'<div\b|</div>', s[i:]):
        depth += 1 if m.group(0) != '</div>' else -1
        if depth == 0: return i + m.end()
    raise ValueError('unbalanced div')

def put(frag, bid, svg, cap=None):
    html = _wrap(bid, _fig(svg, cap))
    def fn(s):
        old = re.search(re.escape(f'<!--qfig:{bid}-->') + r'.*?<!--/qfig-->', s, re.S)
        if old: return s[:old.start()] + html + s[old.end():]
        b = s.index(f'<div class="ex bq" id="{bid}">')
        q = s.index('<div class="q">', b)
        e = _end_of_div(s, q)
        return s[:e] + '\n  ' + html + s[e:]
    return _rw(frag, fn)

def put_after(frag, key, anchor, html):
    html = _wrap(key, html)
    def fn(s):
        old = re.search(re.escape(f'<!--qfig:{key}-->') + r'.*?<!--/qfig-->', s, re.S)
        if old: return s[:old.start()] + html + s[old.end():]
        assert s.count(anchor) == 1, f'anchor not unique/found: {anchor[:60]}'
        i = s.index(anchor) + len(anchor)
        return s[:i] + html + s[i:]
    return _rw(frag, fn)

def set_q(frag, bid, text):
    def fn(s):
        b = s.index(f'<div class="ex bq" id="{bid}">'); q = s.index('<div class="q">', b); e = _end_of_div(s, q)
        line = s[q:e]
        m = re.match(r'(<div class="q"><span class="qn">.*?</span><span>)(.*)(</span></div>)$', line, re.S)
        assert m, line[:120]
        return s[:q] + m.group(1) + text + m.group(3) + s[e:]
    return _rw(frag, fn)
