"""Class XII Ch 8 lab (xii08): expected answers computed here in Python, independently of the lab's JavaScript."""
import os as _os, math, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii08'; _os.makedirs(SH, exist_ok=True)

# ---------- independent reference calculations ----------
def ma(y, k):
    tot = [sum(y[i:i + k]) for i in range(len(y) - k + 1)]
    av = [t / k for t in tot]
    if k % 2: return av
    return [(av[j] + av[j + 1]) / 2 for j in range(len(av) - 1)]
def ls(y, y0):
    n = len(y); yrs = [y0 + i for i in range(n)]
    A = yrs[(n - 1) // 2] if n % 2 else (yrs[n // 2 - 1] + yrs[n // 2]) / 2
    h = 1 if n % 2 else 0.5
    X = [(t - A) / h for t in yrs]
    a = sum(y) / n; b = sum(x * v for x, v in zip(X, y)) / sum(x * x for x in X)
    return a, b, [a + b * x for x in X], (lambda t: a + b * (t - A) / h)
def idx(it, m):
    S = lambda f: sum(f(r) for r in it)
    S00, S10, S01, S11 = S(lambda r: r[1] * r[3]), S(lambda r: r[2] * r[3]), S(lambda r: r[1] * r[4]), S(lambda r: r[2] * r[4])
    if m == 'sagg': return S(lambda r: r[2]) / S(lambda r: r[1]) * 100
    if m == 'arel': return S(lambda r: r[2] / r[1] * 100) / len(it)
    if m in ('wagg', 'las', 'wrel'): return S10 / S00 * 100
    if m == 'paa': return S11 / S01 * 100
    if m == 'fis': return math.sqrt(S10 / S00 * S11 / S01) * 100
    if m == 'me': return S(lambda r: r[2] * (r[3] + r[4])) / S(lambda r: r[1] * (r[3] + r[4])) * 100
EX9 = [41.85, 40.2, 38.12, 26.5, 55.5, 23.6, 28.36, 33.31, 41.1]; EX10 = [400, 470, 450, 410, 432, 475, 461, 500, 480, 430]
EX11 = [145, 140, 150, 190, 200, 220, 230]; EX12 = [6.5, 5.3, 4.3, 6.1, 5.6, 7.8]; Q10 = [1.2, 1.9, 2, 1.4, 2.1, 1.3, 1.8, 1.1, 1.3]
Q11 = [2450, 1470, 2150, 1800, 1210, 1950, 2300, 2500, 2480, 2680]; Q12 = [160, 185, 220, 300, 510]; Q13 = [210, 225, 275, 220, 240, 235]
S5 = [52, 58, 61, 57, 63, 70, 66, 72, 79, 75, 82]; SHOP = [42, 46, 45, 51, 55, 54, 60]; PROF = [30, 34, 37, 43]
RAW = [('A', 3.2, 3.8, 100, 0), ('B', 1.7, 2.1, 20, 0), ('C', 148.1, 149.5, 15, 0), ('D', 34, 45, 50, 0)]
EN = [('c', 1.97, 10.92, 5416, 6015), ('r', 2.32, 6.16, 15293, 20262), ('i', 0.79, 5.13, 21287, 17832), ('a', 2.25, 8.1, 9473, 8804)]
HOS = [('r', 90, 120, 14, 0), ('w', 30, 46, 20, 0), ('p', 22, 34, 35, 0), ('m', 50, 90, 15, 0)]
E8 = [('r', 10, 13, 4, 6), ('w', 15, 18, 7, 8), ('n', 25, 29, 5, 9), ('f', 11, 14, 8, 10)]
P2 = [('P', 2, 4, 8, 5), ('Q', 5, 6, 12, 10), ('R', 4, 5, 15, 12), ('S', 2, 4, 18, 20)]
P = lambda *p: [('x', a, b, 0, 0) for a, b in p]

a12, b12, _, f12 = ls(Q12, 2001); a13, b13, _, f13 = ls(Q13, 1992); ash, bsh, _, fsh = ls(SHOP, 2019)
exp = {'c10':5, 'm5':15 - 4, 'm6':(45 + 51 + 55) / 3, 'n3':(200 + 220) / 8, 'n4':12 - 4, 'n5':ma(EX10, 4)[1985 - 1982],
 'l3':ls(EX11, 2014)[3](2021), 'l6':f12(2006), 'l9':120 + 8 * 6, 'l13':fsh(2027), 'l14':2022 + math.ceil((70 - 50.43) / 2.857), 'e3':ls(EX12, 1996)[3](2002),
 'e6':f13(1998), 'e7':ls(PROF, 2022)[3](2026), 'e8':2 * 2.1, 'e11':2 * 1.5, 'e12':2 * b13,
 'x1':idx(RAW, 'sagg'), 'x2':idx(RAW, 'arel'), 'x3':idx(RAW, 'wagg'), 'x4':idx(EN, 'las'), 'x5':idx(EN, 'paa'), 'x6':idx(HOS, 'wrel'), 'x7':idx(E8, 'fis'), 'x8':1,
 'x9':idx(P((80, 95), (50, 60), (90, 100), (30, 45)), 'sagg'), 'x11':idx([('X', 4, 5, 60, 0), ('Y', 2, 3, 50, 0), ('Z', 1, 2, 30, 0)], 'wagg'),
 'x12':idx(P((60, 140), (40, 60), (100, 205), (60, 70), (90, 100)), 'sagg'), 'x13':idx(P((1400, 1500), (200, 250), (400, 750), (200, 300), (250, 425)), 'sagg'),
 'x14':idx([('P', 90, 120, 14, 0), ('Q', 10, 17, 20, 0), ('R', 40, 60, 35, 0), ('S', 50, 93, 15, 0)], 'wagg')}
L = lambda xs, d=2: ', '.join(f'{x:.{d}f}' for x in xs)
AB = lambda y, y0: L(ls(y, y0)[:2], 4)
TV = lambda y, y0: L(ls(y, y0)[2])
typed = {'c1':'(c)', 'c2':'pooled', 'c3':'cross-sectional', 'c4':'b', 'c5':'c', 'c6':'seasonal', 'c7':'irregular', 'c8':'cyclical', 'c9':'trend', 'c11':'least squares',
 'm1':L(ma(EX9, 3)), 'm2':L(ma(Q10, 3)), 'm3':L(ma(S5, 5)), 'm4':L(ma([12, 15, 18, 21], 3)), 'n1':L(ma(EX10, 4)), 'n2':L(ma(Q11, 4)),
 'l1':AB(EX11, 2014), 'l2':TV(EX11, 2014), 'l4':TV(Q12, 2001), 'l5':AB(Q12, 2001), 'l7':'30.5, 81.5', 'l8':L([a12 - 2 * b12, b12]), 'l10':L([350 / 7, 84 / 28]),
 'l11':L([sum(range(-3, 4)), sum(x * x for x in range(-3, 4))]), 'l12':AB(SHOP, 2019),
 'e1':TV(EX12, 1996), 'e2':AB(EX12, 1996), 'e4':AB(Q13, 1992), 'e5':TV(Q13, 1992), 'e9':L([50 + 3 * (2023 - 2019.5) / 0.5, 2 * 3]), 'e10':L([(1990 - 1992.5) / 0.5, (1997 - 1992.5) / 0.5]), 'e13':AB(EX10, 1980),
 'r1':L([x / 2.5 * 100 for x in (2.5, 3.5, 2.8, 2.9)]), 'r2':L([2.9 / 1.3 * 100, 3 / 1.8 * 100]), 'r3':L([x / 12 * 100 for x in (12, 14, 13, 20, 25, 21)]), 'r4':L([105 / 101 * 100, 108 / 113 * 100, 124 / 106 * 100]),
 'x10':L([idx(P2, 'las'), idx(P2, 'paa'), idx(P2, 'fis')]), 'x15':'no, yes', 't1':'T, T, F, T',
 't2':'iii', 't3':'(iv)', 't4':'i', 't5':'iii', 't6':'iv', 't7':'i', 't8':'(i)', 't9':'iii', 't10':'i', 't11':'ii', 't12':'ii', 't13':'iii', 't14':'iii', 't15':'ii'}
alt = {'m1':'₹40.06; ₹34.94; ₹40.04; ₹35.20; ₹35.82; ₹28.42; ₹34.26', 'n1':'436.5 441.125 443.125 455.75 473 473.375', 'l5':'Yt = 275 + 81.5X', 'l8':'Yt = 112 + 81.5X',
 'c2':'Pooled data', 'c3':'cross sectional data', 't5':'option (iii)', 'x15':'(i) No (ii) Yes', 'c11':'the method of least squares', 'r1':'100 140 112 116', 'x10':'146, 149, 147',
 'e10':'−5, 9', 'x9':'120', 'x2':'119', 'x3':'115', 'l1':'a = 182.14, b = 16.61', 'e2':'5.93, 0.131', 't1':'true true false true', 'c8':'cyclical variation', 'l14':'2029', 'n2':'1812.5, 1717.5, 1796.25, 1902.5, 2148.75, 2398.75'}
wrong = {'m2':'2.55, 2.65, 2.75, 2.4, 2.6, 2.1, 2.25', 'm1':'40.6, 34.94, 40.4, 35.2, 35.82, 28.4, 34.26', 'n1':'437.75, 442.38, 443.13, 455.75, 473, 473.38',
 'n2':'1812.5, 1712.5, 1791.25, 1897.5, 2138.75, 2393.75', 'l1':'152.14, 16.6', 'l4':'112, 193.5, 275, 381.5, 438', 'e5':'226, 229.2, 232.4, 235.6, 238.8, 242', 'e6':'245.2',
 'e3':'6.81', 't5':'(i)', 'x11':'137', 'c6':'cyclical', 'c8':'seasonal', 'c2':'cross-sectional', 'x15':'no, no', 'e9':'71, 3', 'e10':'-5, 3.5', 'l14':'2028', 'l9':'167', 'c11':'moving averages',
 'e1':'5.25, 5.51, 5.77, 6.03, 6.29, 6.55', 'm4':'45, 54', 'x7':'121.5', 't1':'T, T, T, T'}

def py_gen(g):
    """Recompute a generated problem in Python: ('num', value) or ('list', [values]); None = text answer."""
    t, p = g['tpl'], g['p']
    if t == 'maOdd' or t == 'maEven':
        r = ma(p['y'], p['k'])
        h = (p['k'] - 1) // 2 if p['k'] % 2 else p['k'] // 2          # years lost at the start
        if p.get('at') is not None: return ('num', r[p['at'] - p['y0'] - h])
        return ('list', r)
    if t == 'ls':
        a, b, yt, f = ls(p['y'], p['y0'])
        return ('num', f(p['est'])) if p['ask'] == 'est' else ('list', yt) if p['ask'] == 'tv' else ('list', [a, b])
    if t == 'idx':
        it = [(r['n'], r['p0'], r['p1'], r['q0'], r['q1']) for r in p['it']]
        return ('num', idx(it, p['m']))
    if t == 'rel': return ('list', [x / p['p'][0] * 100 for x in p['p']])
    return None

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Time_Series_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    print('examples', len(ans), '| book questions', pg.evaluate("Object.values(EXS).filter(e => /^(Book|Practice|6\\.10)/.test(e.src)).length"), '| mismatches', bad)
    print('not covered by exp/typed:', [k for k in ans if k not in exp and k not in typed])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        v = typed.get(k) or (str(round(ans[k], 4)) if ans[k] is not None else None)
        if v is None: fails.append((k, 'NO TYPED')); continue
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append((k, v, fb[:60]))
    for k, v in alt.items():
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append(('alt', k, v, fb[:50]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    print('steps without Answer line', pg.evaluate('Object.values(EXS).filter(e => !/^Answer:/.test(e.steps[e.steps.length - 1])).map(e => e.id)'))
    gens = pg.eval_on_selector_all('[data-gen]', 'b => b.map(x => x.dataset.gen)')
    for t in gens:
        for _ in range(25): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, tpl:e.tpl.name, p:e.p, ans:isNaN(e.ans) ? null : e.ans, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity')) or '—' in str(g['txt']) or (g['ans'] is None and not g['chk'])]
    print('generated', len(gen), 'from', len(gens), 'generators | bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm, gl, unchecked = [], [], 0
    for g in gen:
        r = py_gen(g)
        if r is None: unchecked += 1; continue
        if r[0] == 'num':
            if g['ans'] is None or abs(g['ans'] - r[1]) > 1e-6 * max(1, abs(r[1])): gm.append((g['tpl'], g['p'], g['ans'], r[1]))
        else:
            fb = chk(g['id'], L(r[1]))       # the Python list, typed to 2 decimals, must be accepted
            if not fb.startswith('✓'): gm.append((g['tpl'], g['q'][:60], L(r[1]), fb[:30]))
            gl.append(g['id'])
    print('generator answers vs Python: mismatches', gm[:5], '| lists typed from Python', len(gl), '| text answers', unchecked)
    gf = []
    for g in random.sample(gen, min(80, len(gen))):
        v = g['txt'] if g['ans'] is None else str(round(g['ans'], 4))
        fb = chk(g['id'], v.replace('₹', ''))
        if not fb.startswith('✓'): gf.append((g['tpl'], v, fb[:40]))
    print('generated check fails', gf)
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:90], '=>', g['txt'])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'), '|', pg.inner_text('#quiz')[:30].replace('\n', ' '))
    pg.click('#tabs [data-tab="which"]')
    for mode, n in pg.evaluate('Object.entries(WSETS).map(([k, s]) => [k, s.items.length])'):
        pg.click(f'[data-wm="{mode}"]')
        for i in range(n): pg.click('.wo >> nth=0'); pg.click('#wNext')
        print('trainer', mode, n, ':', pg.inner_text('#wq')[:30].replace('\n', ' '))
    # interactive widgets
    pg.click('#tabs [data-tab="ma"]'); pg.click('[data-ma="q11"]'); print('  MA Q11 (k = 4):', pg.inner_text('#maOut').split('\n')[-1])
    pg.select_option('#maK', '3'); pg.click('[data-ma="q10"]'); print('  MA Q10:', pg.inner_text('#maOut').split('\n')[-1])
    pg.click('#tabs [data-tab="ls"]'); pg.click('[data-ls="q13"]'); print('  LS Q13:', pg.inner_text('#lsOut').split('\n')[-1]); print('  normal eqns:', pg.inner_text('#lsNorm').split('\n')[-1])
    pg.select_option('#lsU', 'year'); print('  LS Q13, X in years:', pg.inner_text('#lsOut').split('\n')[-1])
    pg.click('#tabs [data-tab="compare"]'); pg.click('#bzSnap'); print('  beat-it snap:', pg.inner_text('#bzOut').split('\n')[-1][:60])
    pg.click('#tabs [data-tab="extra"]'); pg.click('[data-ix="ex8"]'); print('  index Ex 8:', ' | '.join(l for l in pg.inner_text('#ixOut').split('\n') if 'Fisher' in l)[:160])
    pg.click('#tabs [data-tab="comp"]'); pg.check('#bM'); pg.dispatch_event('#bM', 'input'); print('  comp:', pg.inner_text('#bOut').split('\n')[-1])
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    pg.click('#tabs [data-tab="ma"]'); pg.click('[data-ma="ex10"]'); pg.screenshot(path=f'{SH}/ma_ex10.png', full_page=True)
    pg.click('#tabs [data-tab="ls"]'); pg.click('[data-ls="ex12"]'); pg.screenshot(path=f'{SH}/ls_ex12.png', full_page=True)
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        if t in ('start', 'comp', 'ma', 'ls', 'compare', 'extra', 'ex', 'which'): m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
    print('ERRORS', errs)
