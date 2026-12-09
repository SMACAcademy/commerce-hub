"""Build a subject's flashcards (shared by every subject; each subject's Flashcards folder has a flashcards.json).

    py -3.10 tools/flashcards/build_cards.py --deck CBSE-11/Accountancy/Flashcards            # every src/chNN.py -> deck/chNN.js + the deck list in index.html
    py -3.10 tools/flashcards/build_cards.py --deck CBSE-11/Accountancy/Flashcards --only 3,4 # just these chapters (index.html untouched)

flashcards.json: {"id": "acc11", "section": "acc" (Study Hub section: site/read/<section>/, catalog, library), "frag": the Notes
fragments folder from the repo root, "title": "Accountancy XI" (print footer)}. Applied Maths keeps a wrapper in its src/.

Each src/chNN.py is the deck of one chapter, written in Python so that every number in a sample question is
COMPUTED here (never typed by hand) and checked against the figure the verified Notes print (`near`); theory decks tie
every fact to the Notes with `cite(frag, phrase, …)`.
A chapter module defines CH, TITLE, UNIT, TOPICS = [(topic, anchor in site/read/<section>/chNN-detail.html)] and
cards(h) -> list of h.card(...). Figures are taken from the Notes/cheat-sheet fragments with h.fig(frag, n)
(the n-th <div class="fig"> of that fragment), so a card shows the same diagram as the PDF.

Card fields (what site/flash/flash.js reads): id (stable: progress is stored under it), t (topic), q (front),
a (answer: the formula), note (one line: when to use it), ex = {q, s: [steps], ans}, fig (HTML), trap (one line).
Trap cards (h.trap, kind 'trap'): q = a student's working with one slip in it (taken from the Notes' 🪤 boxes), slip = what went
wrong in one line, a = the correct working and answer; every number in both is computed here like any other card.
Fill-the-gap: a chapter module may define GAPS = {card id: piece of that card's `a`}; the piece (exact text, found exactly once,
whole tags only) becomes the card's `gap`, hidden behind a box in the "Fill the gap" mode (the half-remembered part of a formula).
"""
import glob, html, importlib.util, json, math, os, re, sys


ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))


def deck_arg():
    """--deck DIR = a subject's Flashcards folder (from the repo root); its flashcards.json says where its Notes are"""
    if '--deck' not in sys.argv:
        sys.exit('usage: --deck CBSE-11/<Subject>/Flashcards  (a folder with flashcards.json, index.html, src/chNN.py)')
    d = sys.argv[sys.argv.index('--deck') + 1]
    d = d if os.path.isabs(d) else os.path.join(ROOT, d)
    return os.path.abspath(d), json.load(open(os.path.join(d, 'flashcards.json'), encoding='utf-8'))

CATALOG = os.path.join(ROOT, 'site', 'catalog.json')
LIBRARY = os.path.join(ROOT, 'site', 'library.json')
HERE = DECKS = INDEX = FRAG = READ = SECTION = DECKREL = None   # set by setup() from --deck


def setup():
    global HERE, DECKS, INDEX, FRAG, READ, SECTION, DECKREL
    d, cfg = deck_arg()
    HERE, DECKS, INDEX = os.path.join(d, 'src'), os.path.join(d, 'deck'), os.path.join(d, 'index.html')
    FRAG, SECTION = os.path.join(ROOT, cfg['frag']), cfg['section']
    READ = os.path.join(ROOT, 'site', 'read', SECTION)
    DECKREL = os.path.relpath(d, ROOT).replace(os.sep, '/')


# ---------- helpers for the chapter files ----------
def fr(a, b):
    """a stacked fraction, the same markup as the PDF fragments"""
    return f'<span class="fr"><span>{a}</span><span>{b}</span></span>'


def grp(ip):
    """Indian digit grouping: 1234567 -> 12,34,567"""
    if len(ip) <= 3:
        return ip
    head, tail, parts = ip[:-3], ip[-3:], []
    while len(head) > 2:
        parts.insert(0, head[-2:]); head = head[:-2]
    if head:
        parts.insert(0, head)
    return ','.join(parts + [tail])


def num(x, d=2):
    """a number with Indian grouping and d decimals (d=0: whole)"""
    s = f'{abs(x):.{d}f}'
    ip, _, dp = s.partition('.')
    return ('−' if x < 0 else '') + grp(ip) + ('.' + dp if dp else '')


def rs(x, d=2):
    return '₹' + num(x, d)


def g(x, d=4):
    """a plain decimal without trailing zeros (0.3310 -> 0.331), minus sign as −"""
    s = f'{x:.{d}f}'.rstrip('0').rstrip('.')
    return s.replace('-', '−')


def near(value, printed, tol=0.006):
    """the computed value must match what the verified Notes print (to the printed precision)"""
    if not abs(value - printed) <= tol:
        raise AssertionError(f'computed {value!r} but the Notes print {printed!r}')
    return value


def je(dr, cr, narr=''):
    """an accounting entry on a card (Accountancy): dr / cr = [(account, amount), …] with names as the Notes write them
    ('Cash A/c', 'Ram'); amounts are whole rupees with Indian grouping; debits must equal credits; narr = narration"""
    assert round(sum(a for _, a in dr), 2) == round(sum(a for _, a in cr), 2), f'entry does not balance: {dr} / {cr}'
    d = lambda a: num(a, 0 if float(a).is_integer() else 2)
    rows = ''.join(f'<tr><td>{n} Dr.</td><td class="r">{d(a)}</td><td></td></tr>' for n, a in dr)
    rows += ''.join(f'<tr><td class="to">To {n}</td><td></td><td class="r">{d(a)}</td></tr>' for n, a in cr)
    if narr:
        rows += f'<tr class="nar"><td colspan="3">({narr})</td></tr>'
    return f'<table class="cmp je"><tr><th>Particulars</th><th>Dr. ₹</th><th>Cr. ₹</th></tr>{rows}</table>'


_frag_cache = {}


def inner(s, i):
    """the content of the <div> whose opening tag ends at i, up to its OWN closing </div> (nested divs counted)"""
    depth = 1
    for m in re.compile(r'<div\b|</div>').finditer(s, i):
        depth += 1 if m.group(0) != '</div>' else -1
        if depth == 0:
            return s[i:m.start()]
    raise ValueError('unclosed <div>')


def fig(frag, n, has=''):
    """the n-th figure (<div class="fig">…</div>, 0-based) of a Notes/cheat fragment, Why notes removed;
    `has` = words its caption must contain (so a figure added to the Notes later cannot shift a card onto the wrong picture)"""
    if frag not in _frag_cache:
        s = open(os.path.join(FRAG, frag + '.html'), encoding='utf-8').read()
        s = re.sub(r'\n?[ \t]*<details class="why">.*?</details>', '', s, flags=re.S)
        _frag_cache[frag] = [inner(s, m.end()) for m in re.finditer(r'<div class="fig[^"]*"[^>]*>', s)]
    figs = _frag_cache[frag]
    if n >= len(figs):
        raise IndexError(f'{frag} has only {len(figs)} figures')
    if has and has not in re.sub(r'<[^>]+>', '', re.sub(r'<svg.*?</svg>', '', figs[n], flags=re.S)):
        raise AssertionError(f'{frag} figure {n}: caption does not contain {has!r}')
    return figs[n].strip()


_notes_cache = {}


def notes(frag):
    """the plain text of a Notes fragment (tags and Why notes removed, entities decoded, spaces collapsed)"""
    if frag not in _notes_cache:
        s = open(os.path.join(FRAG, frag + '.html'), encoding='utf-8').read()
        s = re.sub(r'<details class="why">.*?</details>', ' ', s, flags=re.S)
        s = re.sub(r'<svg.*?</svg>', ' ', s, flags=re.S)
        s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
        _notes_cache[frag] = re.sub(r'\s+', ' ', s)
    return _notes_cache[frag]


def cite(frag, *phrases):
    """theory cards (Business Studies, Economics): assert that every phrase (a fact, name, date, figure, list item) occurs in the
    verified Notes fragment, case and spacing ignored, so a card can never state what the Notes do not. Returns the first phrase."""
    tight = lambda x: re.sub(r'\s+([,.;:!?)\]’”])', r'\1', re.sub(r'([(\[‘“])\s+', r'\1', re.sub(r'\s+', ' ', x))).strip().lower()
    t = tight(notes(frag))      # a removed tag leaves a space: "<b>individual</b>, who" → "individual , who"; tighten both sides
    for ph in phrases:
        if tight(ph) not in t:
            raise AssertionError(f'{frag}: {ph!r} is not in the Notes')
    return phrases[0] if phrases else ''


def lim(f, a, expected, side=0, tol=1e-4):
    """numerical check of a limit: f near a (from the left, right or both) must approach `expected`"""
    for h in (1e-5, 1e-6):
        for sgn in ((-1, 1) if side == 0 else (side,)):
            v = f(a + sgn * h)
            if abs(v - expected) > tol * max(1, abs(expected)):
                raise AssertionError(f'limit check failed at x = {a}{"+" if sgn > 0 else "-"}{h}: {v} vs {expected}')
    return expected


def dif(f, fp, xs=(0.7, 1.3, 2.1, 3.6)):
    """numerical check of a derivative: fp(x) must equal the central difference of f at several points"""
    for x in xs:
        h = 1e-5
        num_d = (f(x + h) - f(x - h)) / (2 * h)
        if abs(num_d - fp(x)) > 1e-4 * max(1, abs(num_d)):
            raise AssertionError(f'derivative check failed at x = {x}: {fp(x)} vs {num_d}')
    return True


def card(id, t, q, a, ex, note='', fig='', trap=''):
    c = {'id': id, 't': t, 'q': q, 'a': a, 'ex': ex}
    if note: c['note'] = note
    if fig: c['fig'] = fig
    if trap: c['trap'] = trap
    return c


def trap(id, t, q, slip, a, fig=''):
    """a "spot the mistake" card: q = working with one slip, slip = the mistake in one line, a = the correct working"""
    c = {'id': id, 't': t, 'kind': 'trap', 'q': q, 'a': a, 'note': slip}
    if fig: c['fig'] = fig
    return c


def work(question, lines):
    """the front of a trap card: the question, then a student's working line by line"""
    return f'<p class="fc-tq">{question}</p><ol class="fc-tw">' + ''.join(f'<li>{x}</li>' for x in lines) + '</ol>'


def ex(q, steps, ans):
    return {'q': q, 's': steps, 'ans': ans}


class H:   # what a chapter module receives
    fr, num, rs, g, near, fig, card, trap, work, ex, lim, dif, notes, cite, je, grp = (staticmethod(f) for f in (fr, num, rs, g, near, fig, card, trap, work, ex, lim, dif, notes, cite, je, grp))
    math = math


# ---------- checks ----------
SUPDIG = re.compile('[²³¹⁰-₟]')


def check(mod, cards):
    errs, ids = [], set()
    topics = [t for t, _ in mod.TOPICS]
    anchors = set()
    rp = os.path.join(READ, f'ch{mod.CH:02d}-detail.html')
    if os.path.isfile(rp):
        anchors = set(re.findall(r'\sid="([^"]+)"', open(rp, encoding='utf-8').read()))
    for t, a in mod.TOPICS:
        if a and anchors and a not in anchors:
            errs.append(f'topic {t!r}: no anchor #{a} in {os.path.basename(rp)}')
    for c in cards:
        where = f"card {c['id']}"
        if c['id'] in ids: errs.append(f'{where}: duplicate id')
        ids.add(c['id'])
        if c['t'] not in topics: errs.append(f"{where}: topic {c['t']!r} is not in TOPICS")
        for k in ('q', 'a'):
            if not c[k].strip(): errs.append(f'{where}: empty {k}')
        if c.get('kind') == 'trap':
            if not (c.get('note') or '').strip(): errs.append(f'{where}: a trap card needs the slip')
        else:
            e = c['ex']
            if not (e['q'] and e['s'] and e['ans']): errs.append(f'{where}: sample question needs q, steps and ans')
        text = json.dumps(c, ensure_ascii=False)
        for bad in ('nan', 'inf', 'undefined', 'None'):
            if re.search(r'(?<![A-Za-z])' + bad + r'(?![A-Za-z])', re.sub(r'<svg.*?</svg>', '', text, flags=re.S)):
                errs.append(f'{where}: contains {bad!r}')
        if SUPDIG.search(re.sub(r'<svg.*?</svg>', '', text, flags=re.S)): errs.append(f'{where}: Unicode superscript digit (use <sup>)')
        if text.count('<') - text.count('>') != 0 and '<svg' not in text:
            errs.append(f'{where}: unbalanced < >')
        for tag in ('div', 'span', 'b', 'sup', 'sub'):
            if len(re.findall(rf'<{tag}\b', text)) != len(re.findall(rf'</{tag}>', text)):
                errs.append(f'{where}: unbalanced <{tag}>')
    byid = {c['id']: c for c in cards}
    for cid, piece in getattr(mod, 'GAPS', {}).items():
        c = byid.get(cid)
        if not c or c.get('kind') == 'trap':
            errs.append(f'GAPS: no formula card {cid!r}'); continue
        if c['a'].count(piece) != 1:
            errs.append(f'GAPS {cid}: {piece!r} must occur exactly once in the answer (found {c["a"].count(piece)})'); continue
        if piece.count('<') != piece.count('>') or any(len(re.findall(rf'<{t}\b', piece)) != len(re.findall(rf'</{t}>', piece)) for t in ('span', 'sup', 'sub', 'b')):
            errs.append(f'GAPS {cid}: {piece!r} cuts through a tag'); continue
        c['gap'] = piece
    used = {c['t'] for c in cards if c.get('kind') != 'trap'}
    for t in topics:
        if t not in used: errs.append(f'topic {t!r} has no cards')
    return errs


def lab_of(ch):
    """the chapter's own lab (not a foundation lab), as the Study Hub catalog lists it: a path from the repo root"""
    cat = json.load(open(CATALOG, encoding='utf-8'))
    for sec in cat['sections']:
        if sec['id'] == SECTION:
            for e in sec['chapters']:
                if e.get('num') == ch:
                    return next((L['path'] for L in e.get('labs', []) if not L.get('foundation')), '')
    return ''


def main():
    setup()
    os.makedirs(DECKS, exist_ok=True)
    built, problems = [], []
    only = None
    if '--only' in sys.argv:
        only = {int(x) for x in sys.argv[sys.argv.index('--only') + 1].split(',')}
    for path in sorted(glob.glob(os.path.join(HERE, 'ch[0-9][0-9].py'))):
        if only is not None and int(os.path.basename(path)[2:4]) not in only:
            continue
        spec = importlib.util.spec_from_file_location(os.path.basename(path)[:-3], path)
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        cards = mod.cards(H)
        errs = check(mod, cards)
        if errs:
            problems += [f'ch{mod.CH:02d}: {e}' for e in errs]
            continue
        deck = {'ch': mod.CH, 'title': mod.TITLE, 'unit': mod.UNIT, 'read': f'ch{mod.CH:02d}-detail.html', 'lab': lab_of(mod.CH),
                'topics': [{'t': t, 'read': a} for t, a in mod.TOPICS], 'cards': cards}
        name = f'ch{mod.CH:02d}.js'
        js = ('/* GENERATED by src/build_cards.py from src/' + os.path.basename(path) + ' — edit that file, not this one. */\n'
              'FC.add(' + json.dumps(deck, ensure_ascii=False, indent=1) + ');\n')
        open(os.path.join(DECKS, name), 'w', encoding='utf-8', newline='\n').write(js)
        built.append((name, mod.CH, len(cards), len(mod.TOPICS)))
    if problems:
        print('\n'.join(problems)); sys.exit(1)
    if only is not None:
        for n, ch, k, t in built:
            print(f'{n}: Ch {ch} · {k} cards · {t} topics (index.html not touched: run without --only to list it)')
        return
    # the deck list in index.html (between the two markers)
    s = open(INDEX, encoding='utf-8').read()
    tags = '\n'.join(f'<script src="deck/{n}"></script>' for n, *_ in built)
    s2 = re.sub(r'(<!-- decks -->\n).*?(<!-- /decks -->)', lambda m: m.group(1) + tags + '\n' + m.group(2), s, flags=re.S)
    if s2 != s:
        open(INDEX, 'w', encoding='utf-8', newline='\n').write(s2)
    for n, ch, k, t in built:
        print(f'{n}: Ch {ch} · {k} cards · {t} topics')
    # the Study Hub's 🃏 pills come from site/library.json (section → chapters → apps → routes): it must list exactly these chapters
    lib = json.load(open(LIBRARY, encoding='utf-8'))
    app = next((a for s in lib['sections'] if s['id'] == SECTION for a in (s.get('chapters') or {}).get('apps', []) if a['path'] == DECKREL + '/index.html'), None)
    have, want = set((app or {}).get('routes', {})), {str(ch) for _, ch, _, _ in built}
    if have != want:
        print(f'NOTE: site/library.json lists flashcard routes for chapters {sorted(have, key=int)}; decks exist for {sorted(want, key=int)}.'
              ' Add/remove "N": "#ch=N" (and its "what" line), then run py -3.10 tools/build_site.py')
    print(f'total {sum(b[2] for b in built)} cards in {len(built)} chapters')


if __name__ == '__main__':
    main()
