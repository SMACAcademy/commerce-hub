"""Class XII Ch 6 lab (xii06): expected answers computed here in Python, independently of the lab's JavaScript."""
import os as _os, math, random, re
from fractions import Fraction as Fr
from math import comb, exp, factorial, sqrt, erf
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii06'; _os.makedirs(SH, exist_ok=True)

def zr(z): return math.copysign(math.floor(abs(z) * 100 + 0.5 + 1e-9) / 100, z) if z else 0.0
def phi4(z):
    """the book's table: Φ(z) to 4 decimals, z rounded to 2 decimals"""
    z = zr(z); v = round(0.5 * (1 + erf(abs(z) / sqrt(2))), 4)
    return v if z >= 0 else round(1 - v, 4)
def nearest_z(area):
    best = None
    for k in range(-349, 350):
        d = abs(phi4(k / 100) - area)
        if best is None or d < best[0] - 1e-12: best = (d, k / 100)
    return best[1]
def binp(n, p, ks): p = Fr(p).limit_denominator(1000); return float(sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in ks))
def pois(l, ks): return sum(exp(-l) * l ** k / factorial(k) for k in ks)
def bset(n, kind, r): return {'eq': [r], 'ge': range(r, n + 1), 'le': range(0, r + 1), 'gt': range(r + 1, n + 1), 'lt': range(0, r), 'one': range(1, n + 1)}[kind]
def evs(xs, ps):
    E = sum(x * p for x, p in zip(xs, ps)); E2 = sum(x * x * p for x, p in zip(xs, ps)); return E, E2 - E * E, math.sqrt(E2 - E * E)
L = lambda *a: ', '.join(f'{x:.4f}' for x in a)
L2 = lambda a: ', '.join(f'{x:.2f}' for x in a)

marks = [3, 5, 2, 3, 3, 2, 2]; mx = [14, 17, 18, 19, 21, 25, 26]
tv = [Fr(1, 5), Fr(4, 25), Fr(8, 25), Fr(8, 25)]
exp_ = {
 'r6a': Fr(4, 25), 'r6b': Fr(8, 25), 'r6c': Fr(16, 25), 'r6d': Fr(1, 5) + Fr(12, 25), 'q6a': Fr(3, 20), 'q6b': 5 * Fr(3, 20), 'q6c': 2 * Fr(3, 20), 'q6d': Fr(1, 10) + 3 * Fr(3, 20), 's2': 1 / (1 + Fr(1, 2) + Fr(1, 3)),
 'v3': 1, 'v4': Fr(228, 380), 'v6e': sum(x * p for x, p in zip(range(4), tv)), 'q3': Fr(12, 6), 'q8': Fr(sum(s * min(s - 1, 13 - s) for s in range(2, 13)), 36), 'q9': 0.6 * 0.4, 'q11': 0.5, 's5': 1.5, 's6': 28 / 6 - 8 * 5 / 6, 's8': 1,
 'b8a': binp(9, 0.5, [5]), 'b8b': binp(9, 0.5, range(5, 10)), 'b8c': binp(9, 0.5, range(0, 6)), 'b10': 5, 'b12': comb(6, 2) * Fr(1, 6) ** 3 * Fr(5, 6) ** 4,
 'q4a': binp(10, 0.5, [6]), 'q4b': binp(10, 0.5, range(6, 11)), 'q4c': binp(10, 0.5, range(0, 7)), 'q5': binp(7, Fr(1, 6), [2]), 'q7': 4, 'q10': binp(4, Fr(1, 3), [1]), 's9': binp(9, Fr(2, 3), [8]),
 's10': binp(5, Fr(1, 10), [0, 1]), 's11': 1 - 0.9 ** 5, 's12': binp(5, Fr(1, 4), [4, 5]), 's13': binp(6, Fr(4, 5), [5]), 's14': binp(6, Fr(4, 5), [5, 6]),
 'p13a': Fr(122, 200), 'p14a': pois(3.2, range(3)), 'p14b': 1 - pois(3.2, range(3)), 'p15': pois(2, range(4)), 'p16a': 5, 'p16b': pois(5, [4]), 'p16c': pois(5, range(5)), 'p16d': 1 - pois(25, [0, 1]),
 'q12': next(k for k in range(20) if 1 - pois(4.5, range(k + 1)) <= 0.10), 'q13': 1 - pois(1.6, range(3)), 'q14': 100 * pois(0.2, range(3)), 'q15': 2, 'q16': 0.05, 'q17': pois(400 * 0.007, [2]), 'q18': pois(16, [16]),
 's17': pois(4, range(3)), 's18': exp(-2), 's19': pois(2, [0, 1]), 's20': pois(6, [4]), 's21': 3,
 'n18a': 2, 'n18b': 32, 'n18c': 4, 'n19c': 700 + nearest_z(0.4483) * 180, 'n20': phi4(1) - phi4(-1), 'q19a': phi4(1.2), 'q19b': phi4(1.2), 'q19c': phi4(1) - phi4(-0.5), 'q19d': phi4(1) - phi4(-1),
 'q20b': phi4(12 / 11) * 50, 'q21': phi4(65 / 50), 'q23a': 2000 * round(phi4(1.6) - phi4(-1.6), 4), 'q23b': 2000 * phi4(-5 / 6.25), 's22': 2000 * round(phi4(2) - phi4(-1), 4), 's24': phi4(-1.5), 's25': round(phi4(1.5) - phi4(-2), 4),
 's26': 500 + 1.645 * 4, 't1': 30, 't2': (497 - 500) / (12 / 6)}
exp_ = {k: float(v) for k, v in exp_.items()}
E5, V5, S5 = evs(mx, [f / 20 for f in marks]); E6, V6, S6 = evs(range(4), [float(p) for p in tv])
bf = [2, 2, 3, 2, 5, 1, 6]; sbf = sqrt(sum((x - 3) ** 2 for x in bf) / 7)
tt = [26, 33, 65, 28, 34, 55, 25, 44, 50, 36, 26, 37, 43, 62, 35, 38, 45, 32, 28, 34]; zt = [(x - 38.8) / 11.4 for x in tt]
typed = {'r0': '-2, 0, 2', 'r1': '5, -2', 'r2': '1/8, 3/8, 3/8, 1/8', 'r4': '182/380, 168/380, 30/380', 'q1': 'a, b', 'q2': '4/9, 4/9, 1/9', 's1': 'c', 's3': 'continuous', 's4': 'discrete',
 'v47': '17/7, 16/7', 'v5': L(E5, V5, S5), 'v6f': L(V6, S6), 's7': '0.1, 3, 1', 'b7': ', '.join(f'{comb(4, r) * 2 ** r}/81' for r in range(5)), 'b7m': L(4 * 2 / 3, 4 * 2 / 9, sqrt(8 / 9)),
 'b9': L(*(binp(2, 0.3, [k]) for k in range(3))), 'b9m': L(0.6, 0.42), 'b11': L(float(Fr(1, 6) / (1 - Fr(25, 36))), float(1 - Fr(1, 6) / (1 - Fr(25, 36)))), 's15': L(6 * 0.8, sqrt(6 * 0.8 * 0.2)), 's16': 'c',
 'p13b': '108.7, 66.3, 20.2, 4.1, 0.6', 'p14c': '3.2, 3.2', 'n17': L(3, sbf), 'n17z': L2([(x - 3) / sbf for x in bf]), 'n19a': f'{zr(100 / 180):.2f}, {phi4(100 / 180) * 100:.2f}', 'n19b': f'{zr(-280 / 180):.2f}, {phi4(-280 / 180) * 100:.2f}',
 'q20': f'{zr(12 / 11):.2f}, {phi4(12 / 11) * 100:.2f}', 'q22a': L2(zt[0:5]), 'q22b': L2(zt[5:10]), 'q22c': L2(zt[10:15]), 'q22d': L2(zt[15:20]), 'q24': '50, 10', 's23': 'Maths', 's27': '50, 10'}
alt = {'q24': '49.97, 9.95', 'b8a': '63/256', 'q20b': '43', 'n19c': '677', 'q23a': '1781', 'q23b': '424', 'v5': '19.25, 13.9, 3.73', 'r2': '0.125, 0.375, 0.375, 0.125', 's23': 'mathematics', 'r1': '{-2, 5}', 'q1': '(a) and (b)',
 'v6f': '1.22, 1.1', 'n17z': '-0.59, -0.59, 0, -0.59, 1.18, -1.18, 1.78', 's26': '506.6', 'p16d': '1', 's18': 'e^-2', 'q4c': '53/64', 'q5': '21875/93312', 'b12': '3125/93312', 'q10': '32/81', 'r6a': '4/25', 'b11': '6/11 5/11',
 'q22a': '-1.12 -0.51 2.30 -0.95 -0.42', 'b7': '1/81,8/81,24/81,32/81,16/81', 'q14': '99.89', 'p14a': '0.38', 'n17': 'μ = 3, σ = 1.69'}
wrong = {'q17': '0.235', 'q19a': '0.11507', 'b7m': '2.67, 0.89, 0.95', 'b9m': '1.2, 0.84', 'b12': '3125/15552', 'v47': '17/7, 17/7', 'q1': 'a', 's1': 'a', 'q24': '45, 19', 'n17z': '-0.59, -0.59, 0, -0.59, 1.18, 1.18, 1.78',
 'q12': '6', 'b10': '4', 'q7': '3', 'q23a': '0.8904', 's23': 'accountancy', 's3': 'discrete', 's4': 'continuous', 'q14': '0.9989', 's16': 'a', 'r1': '5', 'q9': '0.6', 'v5': '19.25, 13.89, 13.89', 's8': '1.732', 'b8c': '381/512',
 'q18': '0.1954', 'p16a': '30', 'n19c': '723.4', 'q21': '0.0968', 'r6a': '0.2', 'q6a': '0.1', 'r2': '1/4, 1/4, 1/4, 1/4', 'b9': '0.49, 0.21, 0.09'}

def py_gen(g):
    """Recompute a generated problem's answer in Python from its parameters: True = agrees, False = differs, None = not checked."""
    t, p, a, txt = g['tpl'], g['p'], g['ans'], g['txt']
    close = lambda u, v: u is not None and abs(u - v) <= 1e-6 * max(1, abs(v))
    def nums(s): return [float(x.replace(',', '')) for x in re.findall(r'-?[\d,]*\.?\d+', str(s).replace('−', '-'))]
    if t == 'kfind':
        A = B = 0
        for c in p['cells']:
            if 'k' in c: A += float(c.replace('k', '') or 1)
            else: B += float(c)
        k = (1 - B) / A; ps = [(float(c.replace('k', '') or 1) * k if 'k' in c else float(c)) for c in p['cells']]
        ask = p['ask']
        if ask['t'] == 'k': return close(a, k)
        op = {'eq': lambda x: x == ask['v'], 'ge': lambda x: x >= ask['v'], 'le': lambda x: x <= ask['v']}[ask['t']]
        return close(a, sum(q for x, q in zip(p['xs'], ps) if op(x)))
    if t == 'valid':
        ok = all(0 <= q <= 1 for q in p['ps']) and abs(sum(p['ps']) - 1) < 1e-9; return txt == ('Yes' if ok else 'No')
    if t == 'bin': return close(a, binp(p['n'], p['p'], bset(p['n'], p['kind'], p['r'])))
    if t == 'ev':
        E, V, S = evs(p['xs'], p['ps']); want = {'E': [E], 'Var': [V], 'SD': [S], 'EVS': [E, V, S]}[p.get('ask', 'E')]
        return close(a, want[0]) if len(want) == 1 else all(abs(u - v) < 6e-5 for u, v in zip(nums(txt), want))
    if t == 'binMV':
        n, q = p['n'], p['p']; want = [n * q, n * q * (1 - q), sqrt(n * q * (1 - q))]; return all(abs(u - v) < 6e-5 for u, v in zip(nums(txt), want))
    if t == 'binInv':
        qq = p['v'] / p['m']; pp = 1 - qq; n = round(p['m'] / pp); return close(a, comb(n, p['r']) * pp ** p['r'] * qq ** (n - p['r']))
    if t == 'atLeast':
        n = 1; q = 1 - p['p']
        while not ((1 - q ** n > p['target']) if p['strict'] else (1 - q ** n >= p['target'] - 1e-12)): n += 1
        return close(a, n)
    if t == 'pois':
        l, x, kind = p['lam'], p['x'], p['kind']
        v = {'eq': pois(l, [x]), 'le': pois(l, range(x + 1)), 'ge': 1 - pois(l, range(x))}[kind]; return close(a, v * (100 if p.get('pct') else 1))
    if t == 'nP':
        mu, sd = p['mu'], p['sd']; z = lambda x: (x - mu) / sd
        area = {'lt': phi4(z(p['a'])), 'gt': round(1 - phi4(z(p['a'])), 4), 'btw': round(phi4(z(p.get('b', 0) or 0)) - phi4(z(p['a'])), 4)}[p['kind']]
        return close(a, area * (p['N'] if p.get('N') else 1))
    if t == 'zs': return close(a, (p['x'] - p['mu']) / p['sd'])
    if t == 'nInv':
        left = p['area'] if p['side'] == 'below' else round(1 - p['area'], 4); return close(a, p['mu'] + nearest_z(left) * p['sd'])
    if t == 'twoPct':
        z1, z2 = nearest_z(p['pb'] / 100), nearest_z(1 - p['pa'] / 100); s = (p['x2'] - p['x1']) / (z2 - z1); m = p['x1'] - z1 * s
        return all(abs(u - v) < 6e-5 for u, v in zip(nums(txt), [m, s]))
    if t == 'ztest': return close(a, (p['xbar'] - p['mu']) / (p['sd'] / sqrt(p['n'])))
    return None

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Probability_Distributions_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    info = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, {ans:isNaN(e.ans) ? null : e.ans, src:e.src}]))')
    ans = {k: v['ans'] for k, v in info.items()}
    bad = {k: (ans.get(k), v) for k, v in exp_.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    print('examples', len(ans), '(book', sum(1 for v in info.values() if not v['src'].startswith('Practice')), ') mismatches', bad)
    print('not covered by exp/typed:', [k for k in ans if k not in exp_ and k not in typed])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        v = typed.get(k) or (str(round(ans[k], 6)) if ans[k] is not None else None)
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
        for _ in range(40): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, tpl:e.tpl.name, p:e.p, ans:isNaN(e.ans) ? null : e.ans, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity', 'null')) or '—' in str(g['txt']) or (g['ans'] is None and not g['chk'])]
    print('generators', len(gens), 'generated', len(gen), 'bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm = [(g['tpl'], g['p'], g['ans'], g['txt']) for g in gen if py_gen(g) is False]
    print('generator answers vs Python: mismatches', gm[:5], '| unchecked', sum(1 for g in gen if py_gen(g) is None))
    gf = []
    for g in random.sample(gen, min(90, len(gen))):
        v = g['txt'] if g['ans'] is None else str(round(g['ans'], 6))
        fb = chk(g['id'], v)
        if not fb.startswith('✓'): gf.append((g['tpl'], v, fb[:40]))
    print('generated check fails', gf)
    for g in random.sample(gen, 8): print('  ', g['t'], '|', re.sub('<[^>]+>', '', g['q'])[:95], '=>', g['txt'][:60])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), 'types', pg.evaluate('[...new Set(QZ.bank.map(q => q.type || "MCQ"))]'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'))
    pg.click('#tabs [data-tab="which"]')
    nW = pg.evaluate('WITEMS.length')
    for i in range(nW): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer', nW, 'items:', pg.inner_text('#wq')[:40].replace('\n', ' '))
    # interactive widgets: compare their working with Python
    wf = []
    def want(sel, *bits, tag=''):
        t = pg.inner_text(sel); miss = [x for x in bits if x not in t]
        print('  ', tag or sel, ':', t.strip().split('\n')[-1][:100])
        if miss: wf.append((tag or sel, miss))
    pg.click('#tabs [data-tab="rv"]'); pg.select_option('#rvE', 'dice'); want('#rvOut', '6/36', '36 equally likely', tag='dice')
    pg.click('[data-dt^="0, 1, 2, 3|0.2, k"]'); want('#dtOut', '4/25', '44/25', f'{V6:.4f}', f'{S6:.4f}', tag='Ex 6 table')
    pg.click('[data-dt^="-1, 0, 1, 2|"]'); want('#dtOut', 'Not a probability distribution', '1101/1000', tag='CYP 1(a)')
    pg.click('[data-dt^="14, 17"]'); want('#dtOut', '77/4', '13.8875', tag='Ex 5 marks')
    pg.click('#tabs [data-tab="binom"]'); pg.click('[data-bn="9,1/2,le,5"]'); want('#bnOut', '191/256', tag='Ex 8(c)')
    pg.click('[data-bn="4,2/3,eq,2"]'); want('#bnOut', '8/27', '2.6667', '0.8889', tag='Ex 7 B(4,2/3)')
    pg.click('[data-al="2/3,0.99"]'); want('#alOut', 'Smallest n = 5', tag='Ex 10'); pg.click('[data-al="1/2,0.9"]'); want('#alOut', 'Smallest n = 4', tag='CYP 7')
    pg.click('[data-mi="4/3,8/9,1"]'); want('#miOut', '32/81', tag='CYP 10'); pg.click('[data-mi="4,5,1"]'); want('#miOut', 'Impossible', tag='mean 4 var 5')
    pg.fill('#wrN', '20'); pg.fill('#wrD', '6'); pg.fill('#wrK', '2'); pg.dispatch_event('#wrK', 'input'); want('#wrOut', f'{182 / 380:.4f}', '0.49', tag='with / without')
    pg.click('#tabs [data-tab="pois"]'); pg.click('[data-po="4.5,gt,7"]'); want('#poOut', f'{1 - pois(4.5, range(8)):.4f}', tag='CYP 12')
    pg.click('[data-po="3.2,le,2"]'); want('#poOut', f'{pois(3.2, range(3)):.4f}', tag='Ex 14(a)')
    pg.click('[data-ap="400,0.007"]'); want('#apOut', 'good approximation', tag='binomial → Poisson')
    want('#fitOut', '0.61', '108.7', tag='horse-kicks')
    pg.click('#tabs [data-tab="norm"]'); pg.click('[data-nm="30,6.25,btw,20,40,2000"]'); want('#nmOut', '0.8904', '1781', tag='CYP 23(i)')
    pg.click('[data-nm="0,1,lt,1.2,,"]'); want('#nmOut', '0.8849', tag='CYP 19(a)')
    pg.click('[data-iv="700,180,44.83,below"]'); want('#ivOut', '676.6', tag='Ex 19(c)')
    pg.click('[data-iv="500,4,5,above"]'); want('#ivOut', 'tie', tag='heaviest 5%')
    want('#tpOut', 'σ = 9.9476', 'μ = 49.9738', '1.40 (0.9192)', tag='CYP 24')
    pg.click('[data-zd^="26, 33"]'); want('#zdOut', '2.30', '−1.21', tag='CYP 22')
    pg.click('[data-zd^="2, 2, 3"]'); want('#zdOut', '−1.18', '1.6903', tag='Ex 17')
    pg.click('#tabs [data-tab="ztab"]'); pg.fill('#ztZ', '-1.56'); pg.dispatch_event('#ztZ', 'input'); want('#ztOut', '0.0594', tag='Φ(−1.56)')
    pg.fill('#zdIn', '0.5'); pg.click('#zdGo'); print('   drill:', pg.inner_text('#zdFb')[:70])
    pg.click('#tabs [data-tab="extra"]'); want('#ztOut2', '−1.5', 'not rejected', tag='Z-test')
    print('widget check fails', wf)
    # the lab's Z-table equals the Python table everywhere
    jt = pg.evaluate('Array.from({length:699}, (_, i) => PHI((i - 349) / 100))')
    print('Z-table cells differing from Python', [((i - 349) / 100, v) for i, v in enumerate(jt) if abs(v - phi4((i - 349) / 100)) > 1e-9][:5])
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    # ===== upgrade (2026-12): example dropdowns, animations and commerce cards on every concept tab =====
    def numtxt(s):
        s = re.sub(r'<[^>]+>', ' ', s).replace('−', '-').replace(',', '')
        out = []
        for m_ in re.finditer(r'-?\d+(?:\.\d+)?(?:/\d+)?', s):
            try: out.append(float(Fr(m_.group(0))))
            except Exception: pass
        return out
    def has_num(s, v, rel=1e-3): return any(abs(u - v) <= rel * max(1, abs(v)) for u in numtxt(s))
    XTABS = ['rv', 'binom', 'pois', 'norm', 'ztab', 'extra']
    exsAns = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ansText]))')
    zt_ = lambda mu, sd, n, xb: (xb - mu) / (sd / sqrt(n))
    # new items, recomputed here: binomial terms as exact fractions, Poisson by its formula, normal areas from the book's 4-decimal table
    NEWNUM = {'nrv1': -2000 * 0.2 + 1000 * 0.5 + 5000 * 0.3, 'nrv2': float(Fr(3 + 3 + 1, 10)), 'nrv3': 990 * 0.001 + 90 * 0.02 - 10 * 0.979,
              'nbinom1': float(Fr(9, 10) ** 6 + 6 * Fr(1, 10) * Fr(9, 10) ** 5), 'nbinom2': float(comb(6, 2) * Fr(3, 10) ** 2 * Fr(7, 10) ** 4), 'nbinom4': float(Fr(comb(4, 3) + comb(4, 4), 16)),
              'npois1': exp(-3), 'npois2': exp(-3) * (1 + 3 + 9 / 2), 'npois3': 1 - exp(-4) * (1 + 4), 'npois4': 1 - exp(-2) * (1 + 2), 'npois5': 0.5 * exp(-0.5),
              'nnorm1': 100 * round(1 - phi4(1.6), 4), 'nnorm2': 2000 * round(phi4(2) - phi4(-1), 4), 'nnorm3': (58 - 50) / 4, 'nnorm4': 60 - 1.5 * 8, 'nnorm5': phi4((32 - 40) / 5),
              'nztab1': phi4(1.23), 'nztab2': round(1 - phi4(-0.85), 4), 'nztab3': round(phi4(2.05) - phi4(-1.2), 4), 'nztab4': round(1 - phi4((37 - 30) / 5), 4), 'nztab5': 1200 + nearest_z(0.9) * 150,
              'nextra1': zt_(48, 6, 36, 50), 'nextra2': zt_(200, 5, 100, 199.2), 'nextra3': zt_(1500, 240, 64, 1560), 'nextra4': zt_(4, 1.2, 144, 4.15),
              'nextra5': zt_(100, 15, 225, 102.5), 'nextra6': zt_(50, 8, 64, 47), 'nextra7': zt_(80, 10, 49, 82), 'nextra8': zt_(250, 20, 400, 251.5)}
    # hand checks of the same numbers (so a slip in a formula above shows up)
    hand = {'nrv1': 1600, 'nrv2': 0.7, 'nrv3': -7, 'nbinom1': 0.885735, 'nbinom2': 0.324135, 'nbinom4': 0.3125, 'nnorm1': 5.48, 'nnorm2': 1637, 'nnorm3': 2, 'nnorm4': 48, 'nnorm5': 0.0548,
            'nztab1': 0.8907, 'nztab2': 0.8023, 'nztab3': 0.8647, 'nztab4': 0.0808, 'nztab5': 1392, 'nextra1': 2, 'nextra2': -1.6, 'nextra3': 2, 'nextra4': 1.5, 'nextra5': 2.5, 'nextra6': -3, 'nextra7': 1.4, 'nextra8': 1.5}
    hand_bad = [k_ for k_, v_ in hand.items() if abs(NEWNUM[k_] - v_) > 1e-9 * max(1, abs(v_))]
    NEWTXT = {'nrv4': [0.5, sqrt(0.5)], 'nbinom3': [6.4, 6.4 * 0.2, sqrt(1.28)], 'nbinom5': [10, 0.4]}   # nbinom5: q = 2.4/4 = 0.6, p = 0.4, n = 4/0.4
    NEWYN = {'nrv5': abs(0.3 + 0.2 + 0.4 + 0.2 - 1) < 1e-9}
    assert NEWYN == {'nrv5': False}
    def v6(it):
        """True/False = the dropdown item agrees with Python; second value = the number its last step must show (or None)"""
        i, last = it['id'], it['last']
        if i in NEWNUM: return it['ans'] is not None and abs(it['ans'] - NEWNUM[i]) <= 1e-6 * max(1, abs(NEWNUM[i])), NEWNUM[i]
        if i in NEWTXT: u = numtxt(it['txt']); return len(u) == len(NEWTXT[i]) and all(abs(a_ - b_) < 6e-5 for a_, b_ in zip(u, NEWTXT[i])), None
        if i in NEWYN: return it['txt'] == ('Yes' if NEWYN[i] else 'No'), None
        if i in exp_: return it['ans'] is not None and abs(it['ans'] - exp_[i]) <= 1e-6 * max(1, abs(exp_[i])), exp_[i]
        if i in typed: return it['txt'] == exsAns.get(i), None   # the same card as the verified Worked-examples card
        return None, None
    GETX = '''k => xbItems('u6' + k).map(x => ({id:x.id, tag:x.tag, tpl:x.tpl, title:x.t, p:JSON.parse(JSON.stringify(x.p || {}, (key, v) => typeof v === 'number' && !isFinite(v) ? String(v) : v)), ans:x.ans, txt:x.ansText, last:x.steps[x.steps.length - 1], biz:!!x.biz}))'''
    LOADX = '''k => { const id = 'u6' + k, el = document.querySelector(`[data-xb="${id}"]`), sel = el.querySelector('select'), n = xbItems(id).length, bad = [];
      for (let i = 0; i < n; i++){ sel.value = String(i); sel.dispatchEvent(new Event('change', {bubbles:true}));
        const G = document.getElementById('u6G-' + k), R = document.getElementById('u6R-' + k);
        try { for (const t of [0, 0.1, 0.25, 0.4, 0.5, 0.65, 0.8, 0.9, 1]){ PLAY[id].frame(t); if (/NaN|undefined|Infinity/.test(G.innerHTML + R.innerText)) bad.push([i, 'NaN at t = ' + t]); } } catch(e){ bad.push([i, String(e)]); continue; }
        if (!/Answer/.test(R.innerText)) bad.push([i, 'no answer at t = 1']);
        if (!/<svg/.test(G.innerHTML) || /No picture/.test(G.innerText)) bad.push([i, 'no picture']); }
      return {n, bad}; }'''
    # the Z-table scene must look up the right z: template items from their own numbers, the written ones by hand
    ZLOOK = {'n19a': [zr(100 / 180)], 'n19b': [zr(-280 / 180)], 'q20': [zr(12 / 11)], 'q20b': [zr(12 / 11)], 'q24': [nearest_z(0.31), 1.40], 's26': [1.64, 1.65]}
    def zlook(it):
        p = it['p']; t = it['tpl']
        if it['id'] in ZLOOK: return ZLOOK[it['id']]
        if t == 'nP':
            f = (lambda x: x) if p.get('std') else (lambda x: zr((x - p['mu']) / p['sd']))
            return [f(p['a']), f(p['b'])] if p['kind'] == 'btw' else [f(p['a'])]
        if t == 'nInv': return [nearest_z(p['area'] if p.get('side', 'below') == 'below' else round(1 - p['area'], 4))]
        if t == 'twoPct': return [nearest_z(p['pb'] / 100), nearest_z(1 - p['pa'] / 100)]
        return None
    xp = {'count':[], 'unverified':[], 'answer':[], 'laststep':[], 'gen':[], 'load':[], 'steps':[], 'play':[], 'biz':[], 'zlook':[], 'tags':{}, 'hand':hand_bad}
    for k in XTABS:
        pg.click(f'#tabs [data-tab="{k}"]'); pg.wait_for_timeout(200)
        nb = pg.evaluate('$$(".bizcard").length')
        if nb < 2: xp['biz'].append((k, nb))
        items = pg.evaluate(GETX, k); fixed = [x for x in items if x['tag'] != 'New']
        xp['tags'][k] = {t_: sum(1 for x in fixed if x['tag'] == t_) for t_ in ('Book', 'Commerce', 'Exam')}
        if len(fixed) < 10: xp['count'].append((k, len(fixed)))
        for it in fixed:
            ok, num = v6(it)
            if ok is None: xp['unverified'].append((k, it['id']))
            elif not ok: xp['answer'].append((k, it['id'], it['title']))
            if num is not None and not has_num(it["last"], num, 5e-3): xp['laststep'].append((k, it['id'], it['last'][:80]))
            if not it['last'].startswith('Answer: <b>') and not it['last'].startswith('Answer: <b'): xp['laststep'].append((k, it['id'], 'last step is not "Answer: <b>…"'))
            if it['tag'] == 'Commerce' and not it['biz']: xp['biz'].append((k, it['id'], 'no biz text'))
        if k == 'ztab':
            looks = pg.evaluate("() => xbItems('u6ztab').map(x => u6ZtData(x).looks.map(l => l.z))")
            for it, lz in zip(items, looks):
                want = zlook(it)
                if want is None or len(want) != len(lz) or any(abs(a_ - b_) > 1e-9 for a_, b_ in zip(lz, want)): xp['zlook'].append((it['id'], lz, want))
        r = pg.evaluate(LOADX, k)
        if r['bad']: xp['load'].append((k, r['bad'][:4]))
        sel = f'[data-xb="u6{k}"]'
        pg.evaluate(f'''() => {{ const s = document.querySelector('{sel} select'); s.value = '0'; s.dispatchEvent(new Event('change', {{bubbles:true}})); }}''')
        pg.click(f'{sel} [data-xb-step]'); n1 = pg.evaluate(f"$$('{sel} .xb-st li').filter(x => !x.hidden).length")
        pg.click(f'{sel} [data-xb-all]'); n2 = pg.evaluate(f"[$$('{sel} .xb-st li').filter(x => !x.hidden).length, $$('{sel} .xb-st li').length]")
        if n1 != 1 or n2[0] != n2[1]: xp['steps'].append((k, n1, n2))
        pg.click(f'[data-play="u6{k}"]')
        try: pg.wait_for_function(f'document.querySelector(\'[data-play="u6{k}"]\').textContent.includes("Replay")', timeout=12000)
        except Exception: xp['play'].append((k, 'did not reach t = 1'))
        for v_ in (0, 500, 1000):
            pg.evaluate(f'''() => {{ const s = document.querySelector('[data-scrub="u6{k}"]'); s.value = {v_}; s.dispatchEvent(new Event('input')); }}''')
            if abs(pg.evaluate(f'PLAY["u6{k}"].t') - v_ / 1000) > 1e-9: xp['play'].append((k, 'scrub', v_))
        pg.screenshot(path=f'{SH}/x_{k}.png', full_page=True)
        for _ in range(10): pg.click(f'{sel} [data-xb-gen]')
        gen_items = [x for x in pg.evaluate(GETX, k) if x['tag'] == 'New']   # (an expected number of items N·area is shown rounded to a whole number)
        for g in gen_items:
            if py_gen(g) is not True: xp['gen'].append((k, g['title'], 'Python disagrees or unchecked'))
            if any(s_ in (g['last'] + g['title']) for s_ in ('NaN', 'undefined', 'Infinity', 'null')): xp['gen'].append((k, g['title'], 'bad text'))
            if g['ans'] is not None and not has_num(g['last'], round(g['ans']) if g['p'].get('N') else g['ans'], 5e-3): xp['gen'].append((k, g['title'], 'last step', g['last'][:60]))
            if k == 'ztab' and g['tpl'] not in ('nP', 'nInv', 'twoPct'): xp['gen'].append((k, g['title'], 'not a table problem'))
        if len(gen_items) < 50: xp['gen'].append((k, 'only', len(gen_items)))
        if k == 'ztab':
            looks = pg.evaluate("() => xbItems('u6ztab').map(x => u6ZtData(x).looks.map(l => l.z))")
            for it, lz in zip(pg.evaluate(GETX, k), looks):
                if it['tag'] != 'New': continue
                want = zlook(it)
                if want is None or len(want) != len(lz) or any(abs(a_ - b_) > 1e-9 for a_, b_ in zip(lz, want)): xp['zlook'].append(('generated', it['title'][:40], lz, want))
        r = pg.evaluate(LOADX, k)
        if r['bad']: xp['load'].append((k, 'generated', r['bad'][:4]))
    print('xbox items by tag', xp.pop('tags'))
    for k_, v_ in xp.items(): print('xbox', k_, v_)
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
    # 390 px: the Z-table window scrolls itself (not the page) so the glowing cell is visible at t = 1, for look-ups in column .06 or later
    m.click('#tabs [data-tab="ztab"]'); m.wait_for_timeout(200)
    ZVIS = '''() => { const id = 'u6ztab', sel = document.querySelector('[data-xb="u6ztab"] select'), out = [], late = [];
      xbItems(id).forEach((x, i) => { const L = u6ZtData(x).looks, z = Math.abs(L[L.length - 1].z), c = Math.round((z - Math.floor(z * 10 + 1e-9) / 10) * 100); if (c >= 6) late.push(i); });
      for (const i of late){ sel.value = String(i); sel.dispatchEvent(new Event('change', {bubbles:true}));
        for (const t of [1, 0, 0.5, 1]){ PLAY[id].frame(t); }
        const wr = document.querySelector('#u6G-ztab .atw'), g = wr && wr.querySelector('[data-zglow]');
        if (!g){ out.push([i, 'no glowing cell']); continue; }
        const a = wr.getBoundingClientRect(), b = g.getBoundingClientRect();
        if (b.left < a.left - 0.5 || b.right > a.right + 0.5) out.push([i, xbItems(id)[i].id, Math.round(b.left - a.left), Math.round(b.right - a.right)]);
        if (window.scrollX !== 0) out.push([i, 'page scrolled sideways', window.scrollX]); }
      return {late:late.length, scrolled:Math.round(document.querySelector('#u6G-ztab .atw').scrollLeft), bad:out}; }'''
    zv = m.evaluate(ZVIS)
    print('ztab 390 px: look-ups in column >= .06', zv['late'], '| glowing cell hidden', zv['bad'])
    if zv['late'] < 1: print('ztab 390 px: no late-column look-up to test')
    m.screenshot(path=f'{SH}/m_ztab_glow.png', full_page=True)
    print('ERRORS', errs)
