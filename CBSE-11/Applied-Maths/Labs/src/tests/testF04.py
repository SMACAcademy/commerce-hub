"""Foundation lab F4 (Counting & Chance Basics): every number recomputed here in Python, independently of the lab.
- exam questions: expected answers worked out below (brute-force enumeration where it is cheap), typed/alternative answers
  accepted, common wrong answers rejected;
- dropdown examples: each carries chk = {e, v} (the problem as a Python expression and its answer); e is evaluated here, must
  equal v, and v must be what the last step prints; each example's scene state must load;
- drills: 150 per topic; every kind is solved here from p (the numbers printed in the question) by enumeration or formula;
- scene engines (permCount, wordCount, caseCount, spaceCount, urnP, treeP, condP, vennOf, evX) re-checked by brute force;
- UI: readiness, try-it, drill streak, quiz, sorting trainer, bridge links, pager; no overflow at 390 px; no page errors.
Prints: mismatches {} · check fails [] · wrong accepted [] · dropdown problems [] · engine problems [] · generator problems [] ·
ui problems [] · overflow 390 [] · ERRORS []."""
import math, re, random, pathlib, itertools
from fractions import Fraction as F
from collections import Counter
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE.parent.parent / 'foundation-labs' / 'Counting_Chance_Lab.html'
SHOTS = HERE / 'shotsF04'; SHOTS.mkdir(exist_ok=True)
URL = FILE.as_uri()
comb, perm, fact = math.comb, math.perm, math.factorial
NS = {'comb': comb, 'perm': perm, 'fact': fact, 'F': F, 'sum': sum, 'range': range, 'zip': zip}
VOW = set('AEIOU')

def clean(s):
    return re.sub(r'<[a-zA-Z/][^>]*>', '', str(s)).replace('&amp;', '&').replace('−', '-').replace('₹', '')

# ---------- independent counting helpers ----------
PERMS = {}
def arrangements(w):
    if w not in PERMS: PERMS[w] = set(itertools.permutations(w))
    return PERMS[w]
def word_count(w, mode, x=None):
    n = 0
    for a in arrangements(w):
        idx = [i for i, c in enumerate(a) if c in VOW]
        tog = not idx or idx[-1] - idx[0] == len(idx) - 1
        apart = all(idx[k] - idx[k - 1] > 1 for k in range(1, len(idx)))
        ok = {'all': True, 'begin': a[0] == x, 'together': tog, 'nottog': not tog, 'apart': apart}[mode]
        n += ok
    return n
def multiset(w):
    c = Counter(w); d = 1
    for v in c.values(): d *= fact(v)
    return fact(len(w)) // d
DECK = [(r, s) for s in 'SHDC' for r in range(1, 14)]
def card_pred(e):
    red = lambda c: c[1] in 'HD'; face = lambda c: c[0] >= 11
    return {'king': lambda c: c[0] == 13, 'heart': lambda c: c[1] == 'H', 'face': face, 'red': red, 'ace': lambda c: c[0] == 1,
            'number': lambda c: 2 <= c[0] <= 10, 'redface': lambda c: red(c) and face(c), 'blackface': lambda c: not red(c) and face(c),
            'kingheart': lambda c: c[0] == 13 or c[1] == 'H', 'neither': lambda c: c[0] != 13 and c[1] != 'H'}[e]
def space_count(x, e, v):
    if x in ('coin1', 'coins2', 'coins3'):
        m = int({'coin1': 1, 'coins2': 2, 'coins3': 3}[x]); S = list(itertools.product('HT', repeat=m))
        h = lambda o: o.count('H')
        f = {'heads': lambda o: h(o) == v, 'atleast': lambda o: h(o) >= v, 'atmost': lambda o: h(o) <= v, 'first': lambda o: o[0] == 'H'}[e]
    elif x == 'die':
        S = list(range(1, 7)); f = {'even': lambda o: o % 2 == 0, 'prime': lambda o: o in (2, 3, 5), 'gt': lambda o: o > v, 'eq': lambda o: o == v, 'mult': lambda o: o % v == 0}[e]
    elif x == 'dice2':
        S = list(itertools.product(range(1, 7), repeat=2))
        f = {'sum': lambda o: sum(o) == v, 'sumge': lambda o: sum(o) >= v, 'sumle': lambda o: sum(o) <= v, 'double': lambda o: o[0] == o[1],
             'prime': lambda o: sum(o) in (2, 3, 5, 7, 11), 'pm': lambda o: (o[0] * o[1]) % v == 0, 'first': lambda o: o[0] == v, 'diff': lambda o: abs(o[0] - o[1]) == v}[e]
    else:
        S = DECK; f = card_pred(e)
    return len(S), sum(1 for o in S if f(o))

# ---------- 1. exam questions: expected answers ----------
def dice(n): return list(itertools.product(range(1, 7), repeat=n))
def balls(**k): return [c for c, m in k.items() for _ in range(m)]
def p_draw(bag, k, ok):
    hands = list(itertools.combinations(range(len(bag)), k))
    return F(sum(1 for h in hands if ok([bag[i] for i in h])), len(hands))
def circ(n):
    seen = set()
    for p in itertools.permutations(range(n)):
        i = p.index(0); seen.add(p[i:] + p[:i])
    return len(seen)
exp = {
 'e1': len(list(itertools.permutations([d for d in range(10) if d not in (6, 7)], 3))),
 'e2': len(list(itertools.product(range(1, 6), repeat=3))),
 'e3': 3 * 2 * 2 + 2 * 3,
 'e4': next(n for n in range(2, 30) if fact(n) // fact(n - 2) == 6),
 'e5': len(list(itertools.permutations(range(7), 2))),
 'e7': sum(1 for p in itertools.permutations('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 3) if p[0] in VOW),
 'e8': next(n for n in range(3, 40) if perm(n, 3) == 720),
 'e9': perm(26, 4),
 'e10': sum(1 for n in range(100, 1000) if n % 2 == 0 and len(set(str(n))) == 3),
 'e11': multiset('MISSISSIPPI'),
 'e12': sum(1 for p in itertools.permutations(range(7)) if all(p[i] >= 4 for i in (1, 3, 5))),   # people 4, 5, 6 are the girls
 'e13': word_count('EQUATION', 'together'),
 'e14': word_count('ORANGE', 'apart'),
 'e15': circ(5),
 'e16': comb(12, 5), 'e17': comb(20, 3), 'e18': next(n for n in range(2, 60) if comb(n, 2) == 45), 'e19': comb(14, 2), 'e20': comb(11, 5),
 'e21': len(list(itertools.product(range(3), repeat=4))),
 'e22': comb(5, 3) * comb(4, 2) * fact(5),
 'e24': comb(7, 4) * comb(5, 2),
 'e25': F(sum(1 for d in dice(2) if sum(d) == 9), 36),
 'e26': F(sum(1 for c in DECK if c[1] == 'S' or c[0] == 1), 52),
 'e27': F(sum(1 for o in itertools.product('HT', repeat=3) if o.count('H') == 2), 8),
 'e28': F(sum(1 for d in dice(3) if sum(d) != 6), 216),
 'e29': 450 * F(1, 6),
 'e30': p_draw(balls(D=3, G=7), 2, lambda h: h.count('D') == 2),
 'e31': p_draw(balls(D=4, G=11), 3, lambda h: h.count('D') == 0),
 'e32': p_draw(balls(G=5, D=2), 2, lambda h: h.count('D') >= 1),
 'e33': F('0.3') + F('0.2') - 2 * F('0.12'),
 'e34': F(4, 13),
 'e35': F('0.5') * F('0.8'),
 'e36': F(sum(1 for a in DECK for b in DECK if a[1] == 'H' and b[1] == 'H'), 52 * 52),
 'e37': F('0.6') * F('0.9'),
 'e38': F(sum(1 for c in DECK if c[1] == 'H'), sum(1 for c in DECK if c[1] in 'HD')),
 'e39': F('0.8') * F('0.8'),
 'e40': F(sum(1 for d in dice(2) if d[0] == 4 and sum(d) == 9), sum(1 for d in dice(2) if d[0] == 4)),
 'e42': F(sum(30 - 10 if f == 6 else -10 for f in range(1, 7)), 6),
 'e43': 1500 - 40000 * F('0.005'),
 'e44': 1 * F('0.2') + 2 * F('0.6') + 3 * F('0.2')}
letters = {'e6': 'a', 'e23': 'd', 'e41': 'a'}
assert exp['e12'] == 144 and exp['e13'] == 2880 and exp['e10'] == 328 and exp['e15'] == 24 and exp['e28'] == F(103, 108)
def ftxt(v):
    v = F(v); return str(v.numerator) if v.denominator == 1 else f'{v.numerator}/{v.denominator}'
typed = {k: ftxt(v) for k, v in exp.items()}
typed.update({'e9': '3,58,800', 'e43': '₹1,300', 'e42': '−5', 'e33': '0.26', 'e35': '0.4', 'e37': '0.54', 'e39': '0.64'})
typed.update({k: v for k, v in letters.items()})
alt = [('e8', 'n = 10'), ('e18', 'n=10'), ('e25', '0.1111'), ('e27', '0.375'), ('e34', '0.3077'), ('e38', '0.5'), ('e44', '2.0'), ('e42', '-5'), ('e6', '(a)'), ('e23', 'D'), ('e4', '3'), ('e33', '13/50')]
wrong = [('e1', '504'), ('e2', '60'), ('e3', '72'), ('e7', '3250'), ('e10', '360'), ('e11', '39916800'), ('e12', '5040'), ('e13', '720'),
         ('e14', '36'), ('e15', '120'), ('e16', '95040'), ('e19', '182'), ('e21', '64'), ('e22', '60'), ('e23', 'a'), ('e25', '1/6'),
         ('e26', '17/52'), ('e27', '1/2'), ('e28', '1/108'), ('e30', '9/100'), ('e31', '58/91'), ('e32', '10/21'), ('e33', '0.38'),
         ('e34', '4/9'), ('e36', '1/17'), ('e38', '1/4'), ('e40', '1/9'), ('e41', 'c'), ('e42', '5'), ('e43', '200'), ('e44', '1.5'), ('e6', 'b')]

# ---------- 2. drills: every kind solved from p ----------
WORDCACHE = {}
def solve(kind, p, sec):
    if sec == 'fcp':
        if kind == 'and': return math.prod(p['k'])
        if kind == 'or': return sum(p['k'])
        if kind == 'mcq': return len(list(itertools.product(range(p['o']), repeat=p['n'])))
        if kind == 'code': return 26 ** p['L'] * 10 ** p['D']
    if sec == 'fact':
        if kind == 'ratio': return fact(p['n']) // fact(p['m'])
        if kind == 'ncr': return fact(p['n']) // (fact(p['r']) * fact(p['n'] - p['r']))
        if kind == 'solve': return next(n for n in range(1, 50) if fact(n + 1) == p['k'] * fact(n - 1))
        if kind == 'sum': return fact(p['a']) + fact(p['b'])
    if sec == 'perm':
        if kind == 'npr': return len(list(itertools.permutations(range(p['n']), p['r'])))
        if kind == 'all': return len(arrangements(p['w']))
        if kind == 'digits': return sum(1 for t in itertools.permutations(p['d'], p['r']) if t[0] != 0)
        if kind == 'digitsR': return sum(1 for t in itertools.product(p['d'], repeat=p['r']) if t[0] != 0)
        if kind == 'pin': return 10 ** p['L']
        if kind == 'pinN': return perm(10, p['L'])
    if sec == 'restr':
        if kind in ('word', 'begin', 'tog', 'apart'):
            key = (p['w'], kind, p.get('x'))
            if key not in WORDCACHE: WORDCACHE[key] = word_count(p['w'], {'word': 'all', 'begin': 'begin', 'tog': 'together', 'apart': 'apart'}[kind], p.get('x'))
            return WORDCACHE[key]
        if kind == 'circle': return circ(p['n']) if p['n'] <= 7 else fact(p['n'] - 1)
        if kind == 'block':
            key = ('block', p['n'], p['k'])
            if key not in WORDCACHE:
                WORDCACHE[key] = sum(1 for t in itertools.permutations(range(p['n'])) if max(t.index(i) for i in range(p['k'])) - min(t.index(i) for i in range(p['k'])) == p['k'] - 1)
            return WORDCACHE[key]
    if sec == 'comb':
        if kind == 'ncr': return len(list(itertools.combinations(range(p['n']), p['r'])))
        if kind == 'hand': return len(list(itertools.combinations(range(p['n']), 2)))
        if kind == 'tri': return len(list(itertools.combinations(range(p['n']), 3)))
        if kind == 'diag': n = p['n']; return sum(1 for i, j in itertools.combinations(range(n), 2) if (j - i) % n not in (1, n - 1))
        if kind == 'two': return comb(p['a'], p['x']) * comb(p['b'], p['y'])
    if sec == 'porc':
        if kind == 'posts': return perm(p['n'], p['r'])
        if kind == 'team': return comb(p['n'], p['r'])
        if kind == 'atl': return sum(1 for h in itertools.combinations(range(p['a'] + p['b']), p['k']) if any(i >= p['a'] for i in h))
        if kind == 'selarr': return comb(p['c'], p['x']) * comb(p['v'], p['y']) * fact(p['x'] + p['y'])
    if sec == 'space':
        if kind in ('dsum', 'dge', 'dle'):
            op = {'dsum': lambda s: s == p['v'], 'dge': lambda s: s >= p['v'], 'dle': lambda s: s <= p['v']}[kind]
            return F(sum(1 for d in dice(2) if op(sum(d))), 36)
        if kind == 'card': return F(sum(1 for c in DECK if card_pred(p['e'])(c)), 52)
        if kind == 'coins': return F(sum(1 for o in itertools.product('HT', repeat=p['m']) if o.count('H') == p['h']), 2 ** p['m'])
        if kind == 'coinsA': return F(sum(1 for o in itertools.product('HT', repeat=p['m']) if o.count('H') >= p['h']), 2 ** p['m'])
        if kind == 'die': return F(sum(1 for f in range(1, 7) if f > p['v']), 6)
    if sec == 'freq':
        if kind == 'rel': return F(p['k'], p['n'])
        if kind == 'exp': return p['N'] * F(p['k'], p['n'])
        if kind == 'comp': return 1 - F(p['k'], p['n'])
    if sec == 'urn':
        if kind == 'exact': return p_draw(balls(R=p['R'], B=p['B']), p['k'], lambda h: h.count('R') == p['j'])
        if kind == 'qc': return p_draw(balls(D=p['D'], G=p['G']), p['k'], lambda h: h.count('D') == 0)
        if kind == 'atl': return p_draw(balls(D=p['D'], G=p['G']), p['k'], lambda h: h.count('D') >= 1)
    if sec == 'rules':
        d = lambda k: F(str(p[k]))
        if kind == 'union': return d('a') + d('b') - d('ab')
        if kind == 'inter': return d('a') + d('b') - d('u')
        if kind == 'neither': return 1 - (d('a') + d('b') - d('ab'))
        if kind == 'only': return d('a') - d('ab')
        if kind == 'odds': return F(p['m'], p['m'] + p['n']) if p['fav'] else F(p['n'], p['m'] + p['n'])
    if sec == 'tree':
        if kind in ('wor', 'wr'):
            bag = balls(R=p['R'], B=p['B']); idx = range(len(bag))
            pairs = list(itertools.permutations(idx, 2)) if kind == 'wor' else list(itertools.product(idx, repeat=2))
            return F(sum(1 for i, j in pairs if bag[i] == 'R' and bag[j] == 'R'), len(pairs))
        a, b = F(str(p['a'])), F(str(p['b']))
        return {'ind': a * b, 'atl': 1 - (1 - a) * (1 - b), 'one': a * (1 - b) + (1 - a) * b, 'none': (1 - a) * (1 - b)}[kind]
    if sec == 'cond':
        if kind == 'tab':
            n = p['n']; cells = {(0, 0): n[0], (0, 1): n[1], (1, 0): n[2], (1, 1): n[3]}
            inn = lambda key, i, j: (key[0] == 'r' and i == int(key[1])) or (key[0] == 'c' and j == int(key[1]))
            g = sum(v for (i, j), v in cells.items() if inn(p['giv'], i, j)); e = sum(v for (i, j), v in cells.items() if inn(p['giv'], i, j) and inn(p['ev'], i, j))
            return F(e, g)
        if kind == 'form': return F(str(p['pab'])) / F(str(p['pa']))
        if kind == 'mult': return F(str(p['pa'])) * F(str(p['pba']))
        if kind == 'dcond':
            G = [d for d in dice(2) if sum(d) == p['s']]; return F(sum(1 for d in G if d[0] == d[1]), len(G))
    if sec == 'ev':
        if kind == 'game': return F(sum(p['w'] - p['c'] if f > p['k'] else -p['c'] for f in range(1, 7)), 6)
        if kind == 'dist': return sum(x * F(str(f)) for x, f in zip(p['x'], p['f']))
        if kind == 'ins': return p['P'] - F(p['C'], p['q'])
        if kind == 'fair': return F(6 * p['c'], len(p['faces']))
    raise ValueError(f'unknown kind {sec}/{kind}')
def nums_in(text):
    return {F(x) for x in re.findall(r'\d+(?:\.\d+)?', clean(text).replace(',', ''))}
def p_values(p):
    out = []
    for k, v in p.items():
        if k in ('fav', 'giv', 'ev', 'e', 'w', 'x') and not isinstance(v, list): continue
        for u in (v if isinstance(v, list) else [v]):
            if isinstance(u, (int, float)): out.append(F(str(u)))
    return out

# ---------- 3. run the lab ----------
def as_frac(v):
    if isinstance(v, str): return F(v)
    return F(v)
def last_has(text, v):
    t = clean(text).replace(',', '').replace(' ', '')
    s = ftxt(as_frac(v)) if not (isinstance(v, str) and '.' in v) else v
    return re.search(r'(?<![\d/.])' + re.escape(s) + r'(?![\d/])', t) is not None

with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250)
        if t in pg.evaluate('Object.keys(PLAY)'): pg.evaluate(f'PLAY["{t}"].on = false; PLAY["{t}"].frame(1)')
        pg.screenshot(path=str(SHOTS / f'{t}.png'), full_page=True)
    ui, drop, eng = [], [], []
    # 3a. dropdown examples: e evaluated here = v; v printed in the last step; the scene state loads
    SECS = pg.evaluate('Object.keys(SC)')
    tags_all = {}
    for sec in SECS:
        pg.click(f'#tabs [data-tab="{sec}"]'); pg.wait_for_timeout(150)
        pg.click(f'[data-xb="{sec}"] [data-xb-gen]'); pg.wait_for_timeout(100)
        items = pg.evaluate(f'''() => {{ const el = document.querySelector('[data-xb="{sec}"]'), id = "{sec}", n = xbItems(id).length, out = [];
            for (let i = 0; i < n; i++) {{ XB[id]._i = i; xbShow(el); const it = xbItems(id)[i];
              out.push({{t: it.t, tag: it.tag || 'Book', chk: it.chk || null, s: it.s || null, st: JSON.parse(JSON.stringify(ST[id])), q: it.q, steps: it.steps, biz: it.biz || '',
                         shown: el.querySelector('.xb-q').textContent.length > 10}}); }}
            XB[id]._i = 0; xbShow(el); return out; }}''')
        tags = Counter(it['tag'] for it in items); tags_all[sec] = dict(tags)
        for need in ('Book', 'Commerce', 'Exam', 'New'):
            if not tags.get(need): drop.append((sec, 'no ' + need + ' examples'))
        for it in items:
            if not it['shown']: drop.append((sec, it['t'], 'question not shown'))
            if not it['steps'] or 'Answer:' not in it['steps'][-1]: drop.append((sec, it['t'], 'last step is not an Answer'))
            if re.search(r'undefined|NaN|Infinity|null|\[object', it['q'] + ''.join(it['steps'])): drop.append((sec, it['t'], 'bad text'))
            if it['tag'] == 'Commerce' and not it['biz']: drop.append((sec, it['t'], 'commerce item without its meaning'))
            if it['s']:
                for k, v in it['s'].items():
                    if it['st'].get(k) != v: drop.append((sec, it['t'], 'scene did not load', k, v, it['st'].get(k)))
            if it['tag'] == 'New': continue
            c = it['chk']
            if not c: drop.append((sec, it['t'], 'no chk')); continue
            es, vs = (c['e'], c['v']) if isinstance(c['e'], list) else ([c['e']], [c['v']])
            for e, v in zip(es, vs):
                try:
                    got = F(eval(e, NS))
                except Exception as ex:
                    drop.append((sec, it['t'], 'eval error', e, str(ex))); continue
                if got != as_frac(v): drop.append((sec, it['t'], 'VALUE', e, str(got), v))
                if not last_has(it['steps'][-1], v): drop.append((sec, it['t'], 'answer not printed', v, clean(it['steps'][-1])[:80]))
    nfixed = sum(v for t in tags_all.values() for k, v in t.items() if k != 'New')
    print('dropdown examples (fixed)', nfixed, 'by tag', dict(sum((Counter({k: v for k, v in t.items() if k != 'New'}) for t in tags_all.values()), Counter())))
    print('dropdown problems', drop)
    # 3b. scene engines against brute force
    rnd = random.Random(4)
    for _ in range(60):
        kind = rnd.choice(['letters', 'digits', 'custom']); rep = rnd.choice([0, 1]); noz = rnd.choice([0, 1])
        st = {'kind': kind, 'n': rnd.randint(2, 7), 'r': 1, 'rep': rep, 'noz': noz, 'set': ''.join(sorted(rnd.sample('0123456789', rnd.randint(2, 6))))}
        pool = 'ABCDEFGHIJ'[:st['n']] if kind == 'letters' else '0123456789'[:st['n']] if kind == 'digits' else st['set']
        st['r'] = rnd.randint(1, min(4, len(pool)) if not rep else 4)
        js = pg.evaluate('s => { SC.perm.fix(s); return [permCount(s), s.r, s.n]; }', st)
        r = js[1]; it = itertools.product(pool, repeat=r) if rep else itertools.permutations(pool, r)
        py = sum(1 for t in it if not (noz and t[0] == '0'))
        if js[0] != py: eng.append(('permCount', st, js, py))
    words = pg.evaluate('WORDS.filter(w => w.length <= 8)') + ['FRAGILE', 'LAUGHTER', 'SUNDAY', 'AGAIN', 'BAZAAR', 'SUCCESS', 'ORANGE', 'AUDIT']
    for w in words:
        for mode in ['all', 'together', 'nottog', 'apart'] + ['begin:' + x for x in sorted(set(w))]:
            m, x = (mode.split(':') + [None])[:2]
            js = pg.evaluate('s => [wordCount(s), wordBrute(s)]', {'w': w, 'mode': m, 'x': x or w[0]})
            py = word_count(w, m, x or w[0])
            if js[0] != py or js[1] != py: eng.append(('wordCount', w, mode, js, py))
    for _ in range(60):
        a, bb, k = rnd.randint(1, 8), rnd.randint(1, 8), 1; k = rnd.randint(1, min(6, a + bb)); cond = rnd.choice(['exactly', 'atleast', 'atmost', 'both', 'any']); j = rnd.randint(0, min(bb, k))
        if cond == 'both': j = rnd.randint(0, k // 2)
        js = pg.evaluate('s => caseCount(s)', {'a': a, 'b': bb, 'k': k, 'cond': cond, 'j': j})
        ok = {'exactly': lambda i: i == j, 'atleast': lambda i: i >= j, 'atmost': lambda i: i <= j, 'both': lambda i: i >= j and k - i >= j, 'any': lambda i: True}[cond]
        py = sum(1 for h in itertools.combinations(range(a + bb), k) if ok(sum(1 for q in h if q >= a)))
        if js != py: eng.append(('caseCount', a, bb, k, cond, j, js, py))
    SPE = pg.evaluate('SPE')
    for x in ['coin1', 'coins2', 'coins3', 'die', 'dice2', 'card']:
        kind = 'coin' if x.startswith('coin') else x
        for e, _, hasv in SPE[kind]:
            lo, hi = pg.evaluate('s => spRange(s)', {'x': x, 'e': e, 'v': 0}) if hasv else (0, 0)
            for v in range(lo, hi + 1):
                js = pg.evaluate('s => spaceCount(s)', {'x': x, 'e': e, 'v': v}); py = space_count(x, e, v)
                if (js['n'], js['m']) != py: eng.append(('spaceCount', x, e, v, js, py))
    for _ in range(50):
        R, B, k = rnd.randint(1, 8), rnd.randint(1, 8), 1; k = rnd.randint(1, min(4, R + B)); mode = rnd.choice(['exactly', 'atleast', 'atmost']); j = rnd.randint(max(0, k - B), min(R, k))
        js = pg.evaluate('s => urnP(s)', {'R': R, 'B': B, 'k': k, 'mode': mode, 'j': j})
        ok = {'exactly': lambda i: i == j, 'atleast': lambda i: i >= j, 'atmost': lambda i: i <= j}[mode]
        py = p_draw(balls(R=R, B=B), k, lambda h: ok(h.count('R')))
        if F(js['num'], js['den']) != py: eng.append(('urnP', R, B, k, mode, j, js, py))
    for _ in range(50):
        if rnd.random() < 0.5:
            R, B, rep, ev = rnd.randint(1, 7), rnd.randint(1, 7), rnd.choice([0, 1]), rnd.choice(['both', 'none', 'one', 'atl', 'sec'])
            if not rep and R + B < 2: continue
            js = pg.evaluate('s => treeP(s)', {'mode': 'bag', 'R': R, 'B': B, 'rep': rep, 'ev': ev})
            bag = balls(R=R, B=B); idx = range(len(bag)); pairs = list(itertools.product(idx, repeat=2)) if rep else list(itertools.permutations(idx, 2))
            f = {'both': lambda u, w: u == w == 'R', 'none': lambda u, w: u == w == 'B', 'one': lambda u, w: (u == 'R') != (w == 'R'), 'atl': lambda u, w: 'R' in (u, w), 'sec': lambda u, w: w == 'R'}[ev]
            py = F(sum(1 for i, jj in pairs if f(bag[i], bag[jj])), len(pairs))
        else:
            a, bq, ev = rnd.randint(0, 100), rnd.randint(0, 100), rnd.choice(['both', 'none', 'one', 'atl', 'sec'])
            js = pg.evaluate('s => treeP(s)', {'mode': 'ind', 'a': a, 'b': bq, 'ev': ev}); A_, B_ = F(a, 100), F(bq, 100)
            py = {'both': A_ * B_, 'none': (1 - A_) * (1 - B_), 'one': A_ * (1 - B_) + (1 - A_) * B_, 'atl': 1 - (1 - A_) * (1 - B_), 'sec': B_}[ev]
        if F(js['num'], js['den']) != py: eng.append(('treeP', js, py))
    for _ in range(40):
        n = [rnd.randint(0, 50) for _ in range(4)]; giv = rnd.choice(['r0', 'r1', 'c0', 'c1']); ev = rnd.choice(['c0', 'c1'] if giv[0] == 'r' else ['r0', 'r1'])
        js = pg.evaluate('s => condP(s)', {'lab': ['a', 'b', 'c', 'd'], 'n': n, 'giv': giv, 'ev': ev})
        py = solve('tab', {'n': n, 'giv': giv, 'ev': ev}, 'cond') if (n[0] + n[1] if giv == 'r0' else n[2] + n[3] if giv == 'r1' else n[0] + n[2] if giv == 'c0' else n[1] + n[3]) else None
        if py is not None and F(js['num'], js['den']) != py: eng.append(('condP', n, giv, ev, js, py))
    for _ in range(40):
        a, bq = rnd.randint(0, 100), rnd.randint(0, 100); ab = rnd.randint(max(0, a + bq - 100), min(a, bq))
        js = pg.evaluate('s => vennOf(s)', {'a': a, 'b': bq, 'ab': ab})
        want = {'u': F(a + bq - ab, 100), 'none': 1 - F(a + bq - ab, 100), 'one': F(a + bq - 2 * ab, 100), 'onlyA': F(a - ab, 100)}
        if any(abs(js[k] - float(v)) > 1e-12 for k, v in want.items()) or js['ind'] != (a * bq == 100 * ab) or js['me'] != (ab == 0): eng.append(('vennOf', a, bq, ab, js))
    for _ in range(30):
        x = [rnd.randint(-500, 500) for _ in range(rnd.randint(2, 6))]; f = [rnd.randint(1, 20) for _ in x]
        js = pg.evaluate('s => evX(s)', {'x': x, 'f': f})
        if F(js['num'], js['den']) != F(sum(a * c for a, c in zip(x, f)), sum(f)): eng.append(('evX', x, f, js))
    # simulations settle near the theory
    sim = pg.evaluate('''() => [['coinH', 0.5], ['die6', 1/6], ['sum7', 1/6], ['dbl', 1/6], ['custom', 0.04]].map(([x, p]) => { const h = frSim({x, p:4, N:5000, seed:3}); return [x, h[4999] / 5000, p]; })''')
    for x, f, p in sim:
        if abs(f - p) > 4 * math.sqrt(p * (1 - p) / 5000): eng.append(('simulation far from theory', x, f, p))
    evs = pg.evaluate('(() => { const s = {x:[-98000, 2000], f:[1, 79], N:5000, seed:2}; const a = evSim(s); return a[4999]; })()')
    if abs(evs - 750) > 4 * 98000 * math.sqrt(1 / 80 * 79 / 80 / 5000) + 100: eng.append(('insurance simulation', evs))
    print('engine problems', eng)
    # 3c. exam questions
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    exf = pg.evaluate('EXF.map(e => { const t = e.tpl(); return {id: e.id, e: e.e, q: e.q, ans: isNaN(t.ans) ? null : t.ans, txt: String(t.ansText), steps: t.steps}; })')
    mism = {}
    for e in exf:
        k = e['id']; got = eval(e['e'], NS)
        if k in letters:
            if 'abcd'.index(letters[k]) + 1 != got or e['txt'] != f'({letters[k]})': mism[k] = (e['txt'], got, letters[k])
            continue
        if k not in exp: mism[k] = ('no expected value', e['ans']); continue
        if F(got) != F(exp[k]) or e['ans'] is None or abs(e['ans'] - float(exp[k])) > 1e-9 * max(1, abs(float(exp[k]))): mism[k] = (e['ans'], str(got), str(exp[k]))
        if not last_has(e['steps'][-1], exp[k]) and not last_has(e['steps'][-1], e['txt'].replace('₹', '').replace('−', '-').replace(',', '')):
            mism[k + ' printed'] = clean(e['steps'][-1])[:60]
    print('exam questions', len(exf), 'mismatches', mism)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for e in exf:
        k = e['id']; fb = chk(k, typed[k])
        if not fb.startswith('✓'): fails.append((k, typed[k], fb[:60]))
    for k, v in alt:
        if not chk(k, v).startswith('✓'): fails.append(('alt', k, v))
    print('check fails', fails)
    print('wrong accepted', [(k, v) for k, v in wrong if chk(k, v).startswith('✓')])
    for k in ['perm', 'urn', 'ev']:
        pg.click(f'[data-gen="{k}"]')
    if pg.eval_on_selector_all('#genBox .excard', 'e => e.length') != 3: ui.append('random problems not added')
    # 3d. drills: 150 per topic, solved here from p
    gen = pg.evaluate('''() => Object.keys(FND.drills).flatMap(k => Array.from({length: 150}, () => { const g = drillNext(k);
        const own = String(g.ansText || '').replace(/<[^>]+>/g, '');
        const ok = g.check ? g.check(own) : checkNum(own.replace(/^₹/, ''), g.ans, g.tol);
        const raw = checkNum(String(g.ans), g.ans, g.tol);
        const bad = checkNum(String(g.ans + 1 + Math.abs(g.ans)), g.ans, g.tol);
        return {k, kind: g.kind, p: g.p, q: g.q, ans: g.ans, ansText: own, ok, raw, bad, s: g.s || null,
                nSteps: (g.steps || []).length, last: (g.steps || []).slice(-1)[0] || '', bads: /undefined|NaN|Infinity|null|\\[object|\\+ −|− −/.test(g.q + own + (g.steps || []).join(''))}; }))''')
    probs, counts = [], Counter()
    for g in gen:
        counts[g['k']] += 1
        if g['bads']: probs.append(('bad text', g['k'], clean(g['q'])[:90], g['ansText']))
        if g['ok'] not in ('ok', 'close') or g['raw'] != 'ok': probs.append(('own answer rejected', g['k'], clean(g['q'])[:70], g['ansText']))
        if g['bad'] in ('ok', 'close'): probs.append(('wrong accepted', g['k'], clean(g['q'])[:70]))
        if g['nSteps'] < 2 or 'Answer:' not in g['last']: probs.append(('steps', g['k'], g['nSteps']))
        try:
            want = F(solve(g['kind'], g['p'], g['k']))
        except Exception as ex:
            probs.append(('SOLVE ERROR', g['k'], g['kind'], g['p'], str(ex))); continue
        if abs(g['ans'] - float(want)) > 1e-9 * max(1, abs(float(want))): probs.append(('KEY', g['k'], g['kind'], g['p'], g['ans'], str(want)))
        if F(clean(g['ansText']).replace(',', '').split(' ≈')[0].replace('n = ', '')) != want: probs.append(('ansText', g['k'], g['kind'], g['ansText'], str(want)))
        nums = nums_in(g['q'])
        miss = [str(v) for v in p_values(g['p']) if v not in nums]
        if miss: probs.append(('p not in question', g['k'], g['kind'], miss, clean(g['q'])[:90]))
        if g['kind'] in ('word', 'begin', 'tog', 'apart', 'all') and g['p']['w'] not in g['q']: probs.append(('word not in question', g['p']['w']))
    print('generated', len(gen), dict(counts))
    print('generator problems', probs[:12], len(probs), dict(Counter((x[0], x[1]) for x in probs)))
    # generated examples load into their scenes
    newload = pg.evaluate('''() => { const bad = []; for (const sec of Object.keys(SC)) { const k = sec; if (!FND.drills[k]) continue;
        for (let i = 0; i < 40; i++) { const g = drillNext(k); if (!g.s) continue; const s = JSON.parse(JSON.stringify(g.s)); const st = Object.assign(SC[sec].def(), s); SC[sec].fix(st);
          for (const [key, v] of Object.entries(s)) if (JSON.stringify(st[key]) !== JSON.stringify(v)) bad.push([sec, g.kind, key, v, st[key]]); } } return bad; }''')
    if newload: ui.append(('generated scene states changed by fix', newload[:6]))
    # 3e. UI: dropdown buttons, play, sorting trainer, readiness, try-it, drill streak, quiz, bridge, pager
    pg.click('#tabs [data-tab="perm"]'); pg.wait_for_timeout(200)
    n0 = pg.evaluate('xbItems("perm").length')
    pg.select_option('[data-xb="perm"] select', '2'); pg.wait_for_timeout(100)
    if '0, 1, 3, 5, 8' not in pg.inner_text('[data-xb="perm"] .xb-q') or pg.evaluate('ST.perm.set') != '01358': ui.append('dropdown did not load example 3')
    if '48' not in pg.inner_text('#permR'): ui.append('perm scene does not show 48')
    pg.click('[data-xb="perm"] [data-xb-step]')
    if pg.inner_text('[data-xb="perm"] .xb-n').split(' ')[0] != '1': ui.append('reveal next step')
    pg.click('[data-xb="perm"] [data-xb-all]'); nsh = pg.inner_text('[data-xb="perm"] .xb-n').split(' ')
    if nsh[0] != nsh[2]: ui.append('show full solution')
    pg.click('[data-xb="perm"] [data-xb-gen]')
    if pg.evaluate('xbItems("perm").length') != n0 + 5: ui.append('+5 new examples')
    pg.evaluate('PLAY.perm.t = 0'); pg.click('[data-play="perm"]'); pg.wait_for_timeout(900)
    if not (0 < pg.evaluate('PLAY.perm.t') <= 1): ui.append('play did not advance')
    pg.click('#tabs [data-tab="restr"]'); pg.wait_for_timeout(200)
    pg.fill('#restrC input.inp', 'LEVEL'); pg.dispatch_event('#restrC input.inp', 'change'); pg.wait_for_timeout(150); pg.evaluate('PLAY.restr.on = false; PLAY.restr.frame(1)')
    if '30' not in pg.inner_text('#restrR') or '✓' not in pg.inner_text('#restrR'): ui.append('typed word LEVEL not counted: ' + pg.inner_text('#restrR')[:80])
    pg.click('#tabs [data-tab="porc"]'); pg.wait_for_timeout(200)
    for i in range(6):
        a = pg.evaluate('(() => { const q = document.querySelector("#porcSort .tq").textContent; return PORC_SORT.find(x => x[0] === q)[1]; })()')
        pg.click(f'#porcSort [data-so="{a}"]')
        if 'Yes!' not in pg.inner_text('#porcSort .sfb'): ui.append('sorting trainer feedback')
        pg.click('#porcSort [data-snext]')
    if pg.inner_text('#porcSort .stats-row').split('\n').count('6') < 1: ui.append('sorting trainer streak ' + pg.inner_text('#porcSort .stats-row').replace('\n', ' '))
    pg.click('#tabs [data-tab="cond"]'); pg.wait_for_timeout(200)
    pg.evaluate('''(() => { const el = document.querySelector('[data-xb="cond"]'); XB.cond._i = xbItems("cond").findIndex(x => x.t.startsWith("Coupon users")); xbShow(el); PLAY.cond.on = false; PLAY.cond.frame(1); })()''')
    if '240/300' not in pg.inner_text('#condR'): ui.append('conditional scene default')
    pg.click('#tabs [data-tab="start"]'); pg.click('[data-rd="go"]')
    nready = pg.evaluate('FND.ready.length')
    if pg.evaluate('FND.ready.every(q => q.a === 0)'): ui.append('readiness answers all in first place')
    for i in range(nready):
        pg.click('[data-rk="0"]'); pg.click('[data-rn]')
    res = pg.evaluate('store.get("fnd04:ready", null)')
    if not res or sum(v[1] for v in res.values()) != nready: ui.append(f'readiness result {res}')
    pg.click('#tabs [data-tab="fcp"]')
    a = pg.evaluate('FND.tries[document.querySelector("[data-try]").dataset.try].a')
    pg.click(f'[data-try] .tryo[data-k="{a}"] >> nth=0')
    if 'Yes!' not in pg.inner_text('[data-try] >> nth=0'): ui.append('try-it feedback')
    firsts = pg.evaluate('Object.values(FND.tries).map(t => t.a)')
    if firsts and all(x == 0 for x in firsts): ui.append('try-it answers all in first place')
    for i in range(6):
        g = pg.evaluate('(() => { const el = document.querySelector("[data-drill]"); return {t: String(el._it.ansText).replace(/<[^>]+>/g, "")}; })()')
        pg.fill('[data-drill] input', g['t']); pg.click('[data-dr="check"]')
        if not pg.inner_text('[data-drill] .fb').startswith('✓'): ui.append('drill own answer ' + g['t'])
        pg.click('[data-dr="next"]')
    if pg.evaluate('store.get("fnd04:drill:fcp", 0)') < 5: ui.append('drill best not saved')
    if '★' not in pg.inner_text('#tabs [data-tab="fcp"]'): ui.append('no star after streak 5')
    pg.click('#tabs [data-tab="quiz"]')
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    if pg.evaluate('store.get("fnd04:quizbest", null)') is None: ui.append('quiz best not saved')
    nq = pg.evaluate('QZ.bank.length'); badq = pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length) || new Set(q.opts).size !== q.opts.length).map(q => q.q)')
    if badq: ui.append(('quiz items', badq))
    badr = pg.evaluate('FND.ready.filter(q => !(q.a >= 0 && q.a < q.opts.length) || !FND.title[q.s] || new Set(q.opts).size !== q.opts.length).map(q => q.q)')
    if badr: ui.append(('ready items', badr))
    pg.click('#tabs [data-tab="bridge"]')
    links = pg.eval_on_selector_all('.bridge a.lnk', 'a => a.map(x => x.href)')
    for href in links:
        path = pathlib.Path(re.sub(r'^file:///', '', href.split('#')[0]).replace('%20', ' '))
        if not path.is_file(): ui.append('broken link ' + href)
    pg.click('.fpager .nx'); pg.wait_for_timeout(100)
    if pg.evaluate('LAB.tab') != 'ex': ui.append('pager next')
    vis = pg.evaluate('store.get("fnd04:visited", []).length')
    if vis != len(tabs): ui.append(f'visited {vis}/{len(tabs)}')
    print('sections', len(tabs), '· quiz bank', nq, '· readiness', nready, '· bridge links', len(links), '· progress:', pg.inner_text('#prog').replace('\n', ' '))
    print('ui problems', ui)
    # 3f. phone width: every tab, and every dropdown example played to the end
    m = b.new_page(viewport={'width': 390, 'height': 800}); m.on('pageerror', lambda e: errs.append('390: ' + str(e))); m.goto(URL); m.wait_for_timeout(400); over = []
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        w = m.evaluate('''() => { let worst = document.documentElement.scrollWidth - innerWidth;
            for (const el of $$('[data-xb]')) { const id = el.dataset.xb, n = xbItems(id).length;
              for (let i = 0; i < n; i++) { XB[id]._i = i; xbShow(el); if (PLAY[id]) { PLAY[id].on = false; PLAY[id].frame(1); } worst = Math.max(worst, document.documentElement.scrollWidth - innerWidth); }
              XB[id]._i = 0; xbShow(el); if (PLAY[id]) { PLAY[id].on = false; PLAY[id].frame(1); } }
            return worst; }''')
        if w > 0: over.append((t, w))
        m.screenshot(path=str(SHOTS / f'm_{t}.png'), full_page=True)
    print('overflow 390', over)
    print('ERRORS', errs)
    b.close()
