"""Class XII Ch 1 lab (xii01): expected answers computed here in Python, independently of the lab's JavaScript."""
import os as _os, math, random
from fractions import Fraction as Fr
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii01'; _os.makedirs(SH, exist_ok=True)

def prod_mod(xs, m):
    p = 1
    for x in xs: p *= x
    return p % m
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def phi(n): return sum(1 for k in range(1, n + 1) if math.gcd(k, n) == 1)
def mu(n):
    f, k, p = [], n, 2
    while p * p <= k:
        e = 0
        while k % p == 0: k //= p; e += 1
        if e: f.append(e)
        p += 1
    if k > 1: f.append(1)
    return 0 if any(e > 1 for e in f) else (-1) ** len(f)
def fcfs_sjf(P, alg):
    t, left, out = 0, list(enumerate(P)), {}
    while left:
        ready = [x for x in left if x[1][0] <= t]
        if not ready: t = min(x[1][0] for x in left); continue
        ready.sort(key=(lambda x: (x[1][1], x[1][0], x[0])) if alg == 'SJF' else (lambda x: (x[1][0], x[0])))
        i, (at, bt) = ready[0]; left.remove(ready[0]); t += bt; out[i] = (t, t - at, t - at - bt)
    n = len(P); return t, sum(v[2] for v in out.values()) / n, sum(v[1] for v in out.values()) / n

exp = {'m1':21 % 8, 'm2':-31 % 7, 'm3':0, 'm4':7, 'm5':(7 + 6 * 3) % 3, 'm6':(18 + 8 * 5) % 5, 'm7':22 % 5, 'm8':121 % 9, 'm9':74 % 3, 'm10':112 % 5, 'm11':(39 * 34) % 17,
 'm12':prod_mod([127, 137, 23, 50, 235, 15], 7), 'm13':14 % 8, 'm14':21, 'm15':0, 'm16':0, 'm17':9, 'm18':1, 'm19':(11 - 43) % 7, 'm20':33 % 8, 'm21':15, 'm23':3,
 'e1':253 % 23, 'e2':pow(7, 6, 3), 'e4':prod_mod([226, 369, 122, 461, 1025], 8), 'e5':(16 * 29) % 7, 'e9':81 * 21 % 5, 'e10':pow(3, 128, 7),
 'k4':pow(5, 6, 4), 'k5':pow(5, 5, 3), 'k6':pow(18, 4, 7), 'k7':pow(17, 3, 5),
 'a1':phi(3), 'a2':phi(12), 'a3':phi(15), 'a4':phi(19), 'a5':len(divs(12)), 'a6':sum(divs(12)), 'a8':phi(35), 'a9':mu(75) + mu(85), 'a10':phi(90) + len(divs(42)) + sum(divs(72)) + mu(70),
 'x1':250 * 3 / 15, 'x2':40 * 0.9 ** 3, 'x4':57000 / 750, 'x5':70 * 0.9 ** 3, 'x6':(55 * 2 + 90 * 3) / 5, 'x8':120, 'x10':50 * 0.9 ** 5,
 'b1':(25 / 5 - 15 / 5) / 2, 'b2':2.5, 'b3':13, 'b4':14 - 10, 'b5':4, 'b6':7 / (1 / 12 + 1 / 2), 'b8':(5 / 6) / (1 / 9 + 1 / 6), 'b9':float(Fr(31, 6) * Fr(41, 31)),
 'p1':1 / (Fr(5, 24) - Fr(1, 5)), 'p2':5 + float((1 - 5 * (Fr(1, 12) + Fr(1, 15))) / (Fr(1, 12) + Fr(1, 15) - Fr(1, 20))), 'p3':30 * 45 / 75, 'p4':54 / 3, 'p5':float(1 / (Fr(1, 4) + Fr(1, 6) - Fr(1, 8))), 'p6':80 / 2,
 'p7':10 + float((1 - 10 * (Fr(1, 20) - Fr(1, 25))) / Fr(1, 20)), 'p8':float((1 - Fr(18, 24)) * 32), 'p9':float(1 / ((Fr(2, 3) - Fr(1, 2)) + (Fr(2, 3) - Fr(13, 30)))),
 'r1':1000 - 900 * 0.9, 'r2':1000 / 200 * 10, 'r3':100 / 48 * 12, 'r4':1000 - 700 * 0.8, 'r5':1000 - 1000 * 720 / 900, 'r6':(500 - 60) / (60 / 12), 'r7':750 / 250, 'r8':60, 'r9':24 / 40 * 100, 'r10':(200 - 35) / (35 / 7),
 's5':3000 * 6 * 5000 / (4000 * 12), 's6':220000 * 400000 / 880000, 's8':(8500 - 6000) * 3 / 2, 's9':19.5 * 8.25 / 35.75 / 2, 's11':22000 * (456000 - 385000) / 841000,
 'c1':fcfs_sjf([(0, 25), (0, 4), (0, 7), (0, 3)], 'FCFS')[1], 'c3':fcfs_sjf([(0, 25), (0, 4), (0, 7), (0, 3)], 'SJF')[1], 'c7':fcfs_sjf([(0, 20), (0, 5), (0, 8), (0, 44)], 'FCFS')[1], 'c8':fcfs_sjf([(0, 20), (0, 5), (0, 9), (0, 4)], 'SJF')[1]}
exp = {k: float(v) for k, v in exp.items()}
c2, c4, c9, c10 = fcfs_sjf([(0, 2), (1, 2), (5, 3), (6, 4)], 'FCFS'), fcfs_sjf([(1, 3), (2, 4), (1, 2), (4, 4)], 'SJF'), fcfs_sjf([(1, 3), (2, 4), (3, 2), (4, 4)], 'FCFS'), fcfs_sjf([(0, 2), (1, 3), (5, 3), (6, 4)], 'SJF')
L = lambda *a: ', '.join(f'{x:g}' for x in a)
typed = {'m22':'11:00 pm', 'e8':'1:00 pm', 'k1':'yes', 'k2':'yes', 'k3':'no', 'k8':L(*[x for x in range(1, 30) if x % 7 == 5]), 'e3':L(*[x for x in range(21, 31) if x % 7 == 23 % 7]),
 'e6':L(*[x for x in range(1, 47) if x % 9 == 2]), 'e7':L(*[x for x in range(1, 50) if x % 6 == 4]), 'a7':L(mu(12), mu(35)), 'a11':L(phi(24) + len(divs(24)), sum(divs(24))), 'a12':L(phi(11), len(divs(11)), sum(divs(11))),
 'a13':L(phi(26), len(divs(26)), sum(divs(26))), 'a14':L(len(divs(24)), sum(divs(24))), 'x3':'20:11', 'x7':L(100 * 4 / 10, 100 * 6 / 10), 'x9':'1:5', 'b7':'10, 2', 's1':'27:21:16',
 's2':L(*[21000 * c / 126000 for c in (36000, 42000, 48000)]), 's3':L(*[10200 * c / 153000 for c in (60000, 48000, 45000)]), 's4':'3:2:1', 's7':'9:7:6', 's10':L(4 * 1152 / 3 + 5 * 1152 / 2 + 3 * 1152, 4 * 1152 / 3 + 5 * 1152 / 2, 4 * 1152 / 3),
 'c2':L(*c2), 'c4':L(*c4), 'c5':'D', 'c6':'WT = CT - AT - BT', 'c9':L(c9[0], c9[2]), 'c10':L(*c10), 'i1':'d', 'i2':'(d)', 'i3':'no', 'i4':'1.93 > -0.22', 'i5':'B', 'i6':'8 < 11', 'i7':'x <= 2',
 'i8':L((16 + 4) / 2, math.sqrt(64)), 'i9':'z > -8', 'i10':'-6 <= a < -4', 'i11':'y < -50', 'i12':'>' if math.sqrt(5) + math.sqrt(3) > math.sqrt(6) + math.sqrt(2) else '<', 'i13':'b, c', 'i14':'<', 'i15':'ii', 'i16':'i'}
alt = {'b9':'6 5/6', 'p5':'3 h 25.714 min', 'p2':'7 min 30 s', 'i7':'{..., 1, 2}', 'i9':'(-8, inf)', 'i11':'(-inf, -50)', 'x3':'20 : 11', 's10':'₹7,872; ₹4,416; ₹1,536', 'i10':'[-6, -4)', 'm22':'11 pm', 'x9':'5:25', 'e3':'{30, 23}',
 'k3':'No', 'c5':'option (d)', 's3':'₹4,000 ₹3,200 ₹3,000', 'p9':'5/2'}
wrong = {'e3':'30', 'e6':'11, 20, 29, 38', 'x7':'400, 600', 'p5':'3 h 25 min', 's8':'2500', 'i13':'c', 'm2':'-3', 'x3':'11:20', 'i9':'z < -8', 'i10':'-6 < a < -4', 'r1':'200', 'k3':'yes', 'c5':'C', 'i12':'<', 'b9':'6', 'm22':'11:00 am', 'i7':'x < 2', 'a11':'16, 16'}

def py_gen(name, p, ans):
    """Recompute a generated problem's answer in Python from its parameters (None = not checked here)."""
    if name == 'mod': return p['a'] % p['m']
    if name == 'modOp': return {'+': p['a'] + p['b'], '−': p['a'] - p['b'], '×': p['a'] * p['b']}[p['op']] % p['m']
    if name == 'modProd': return prod_mod(p['xs'], p['m'])
    if name == 'modPow': return pow(p['a'], p['k'], p['m'])
    if name == 'replace': return p['x'] * (1 - p['y'] / p['x']) ** p['n']
    if name == 'meanP': return (p['c'] * p['r1'] + p['d'] * p['r2']) / (p['r1'] + p['r2'])
    if name == 'leak': return p['a'] * p['b'] / (p['b'] - p['a'])
    if name == 'pipes': return float(1 / sum(Fr(w['s'], w['d']) for w in p['w']))
    if name == 'raceChain': return p['L'] - (p['L'] - p['ab']) * (p['L'] - p['bc']) / p['L']
    if name == 'raceTime': return p['L'] / p['tb'] * (p['tb'] - p['ta'])
    if name == 'raceBy': return (p['L'] - p['x']) / (p['x'] / p['t'])
    if name == 'boatRound': x, y = p['x'], p['y']; return p['T'] / (1 / (x + y) + 1 / (x - y))
    if name == 'fn': n = p['n']; return {'phi': phi(n), 'tau': len(divs(n)), 'sigma': sum(divs(n)), 'mu': mu(n)}[p['f']]
    if name == 'sched' and len(p.get('ask', ['awt'])) == 1: return fcfs_sjf([(q['at'], q['bt']) for q in p['P']], p['alg'])[1]
    return None

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Numbers_Numerical_Applications_Lab.html'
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
    print('examples', len(ans), 'mismatches', bad)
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
    # every step list ends with "Answer:"
    print('steps without Answer line', pg.evaluate('Object.values(EXS).filter(e => !/^Answer:/.test(e.steps[e.steps.length - 1])).map(e => e.id)'))
    gens = pg.eval_on_selector_all('[data-gen]', 'b => b.map(x => x.dataset.gen)')
    for t in gens:
        for _ in range(25): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, tpl:e.tpl.name, p:e.p, ans:isNaN(e.ans) ? null : e.ans, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity')) or '—' in str(g['txt']) or (g['ans'] is None and not g['chk'])]
    print('generated', len(gen), 'bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm = []
    for g in gen:
        want = py_gen(g['tpl'], g['p'], g['ans'])
        if want is not None and (g['ans'] is None or abs(g['ans'] - want) > 1e-6 * max(1, abs(want))): gm.append((g['tpl'], g['p'], g['ans'], want))
    print('generator answers vs Python: mismatches', gm[:5])
    gf = []
    for g in random.sample(gen, min(60, len(gen))):
        v = g['txt'] if g['ans'] is None else str(round(g['ans'], 4))
        fb = chk(g['id'], v.replace('₹', ''))
        if not fb.startswith('✓'): gf.append((g['tpl'], v, fb[:40]))
    print('generated check fails', gf)
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:80], '=>', g['txt'])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'))
    pg.click('#tabs [data-tab="which"]')
    for i in range(16): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer:', pg.inner_text('#wq')[:40].replace('\n', ' '))
    # interactive widgets
    pg.click('#tabs [data-tab="mod"]'); pg.click('[data-md="-31,7"]'); print('  mod:', pg.inner_text('#mdOut').split('\n')[-1])
    pg.fill('#pwA', '3'); pg.fill('#pwK', '128'); pg.fill('#pwM', '7'); pg.dispatch_event('#pwM', 'input'); print('  pow:', pg.inner_text('#pwOut').split('\n')[-1])
    pg.click('#tabs [data-tab="mix"]'); pg.click('[data-al="-5,10,7,250"]'); print('  allig:', pg.inner_text('#alOut').split('\n')[-1])
    pg.click('#tabs [data-tab="tank"]'); pg.click('[data-tk="4,6,8"]'); print('  tank:', pg.inner_text('#tkOut').split('\n')[-1])
    pg.click('#tabs [data-tab="race"]'); print('  race chain:', pg.inner_text('#chOut').split('\n')[-1])
    pg.click('#tabs [data-tab="extra"]'); pg.select_option('#scR', 'SJF'); print('  sched:', pg.inner_text('#scOut').split('\n')[-1])
    pg.click('#tabs [data-tab="ineq"]'); print('  ineq:', pg.inner_text('#lnOut').split('\n')[-1])
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        if t in ('start', 'mod', 'mix', 'extra', 'ex'): m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
    print('ERRORS', errs)
