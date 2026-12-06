import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json, re
from math import log, ceil
_os.chdir(_os.path.dirname(_os.path.abspath(__file__))); _os.makedirs('shots', exist_ok=True)
exp = {'s1':13000,'s2':4800,'s3':30000,'s4':12.5,'s5':2000,'s6':12.5,'s7':900,'s8':10,'c1':276.28,'c2':18937.15,'c3':10000,'c4':460.20,'c5':39317.80,'c6':50000,'c7':3.47,'c8':102.50,'c9':500,'c10':11581.61,
 'e1':8.16,'e2':10,'e3':8.08,'e4':10.47,'e5':10.25,'e6':19.56,'e7':12.55,'e8':1415908.14,'a1':5525.63,'a2':5801.91,'a3':182974.21,'a4':12,'a5':3721.57,'a6':36410,'a7':33100,'a8':10608,'a9':15500,'a10':87298.10,
 'p1':38656.45,'p2':34000.71,'p3':16339.49,'p4':24057.11,'p5':97619.05,'p6':29785.98,'p7':8884.88,'p8':10276.25}

# ---------- independent Python recomputation of every dropdown item: (template k, params p) -> (primary answer, values that must appear in bold in the last step) ----------
afv = lambda i, n: ((1 + i) ** n - 1) / i
apv = lambda i, n: (1 - (1 + i) ** -n) / i
def py13(k, p):
    g = p.get
    if k == 'si':
        I = p['P'] * p['R'] * p['T'] / 100; v = I if g('ask') == 'SI' else p['P'] + I; return v, [v]
    if k == 'siRate': v = (p['A'] - p['P']) * 100 / (p['P'] * p['T']); return v, [v]
    if k == 'siMultiple': v = (p['k'] - 1) * 100 / p['T']; return v, [v]
    if k == 'siSplit': x = p['S'] * p['r2'] * p['t2'] / (p['r1'] * p['t1'] + p['r2'] * p['t2']); return x, [x, p['S'] - x]
    if k == 'siTwoAmounts':
        per = (p['A2'] - p['A1']) / (p['t2'] - p['t1']); P = p['A1'] - per * p['t1']; return P, [P, per * 100 / P]
    if k == 'siTime': v = 100 * p['SI'] / (p['P'] * p['R']); return v, [v]
    if k == 'siP': v = 100 * p['SI'] / (p['R'] * p['T']); return v, [v]
    if k == 'ci':
        m = g('m') or 1; A = p['P'] * (1 + p['r'] / 100 / m) ** (m * p['t']); v = A - p['P'] if g('ask') == 'CI' else A; return v, [v]
    if k == 'ciFindP': v = p['C'] / ((1 + p['r'] / 100) ** p['t'] - 1); return v, [v]
    if k == 'siVsCi':
        S = p['P'] * p['rs'] * p['t'] / 100; C = p['P'] * ((1 + p['rc'] / 100) ** p['t'] - 1); d = S - C
        return abs(d), [p['who'][0] if d > 0 else p['who'][1], abs(d)]
    if k == 'twoPhase':
        v = p['P'] * (1 + p['r1'] / 100 / p['m1']) ** (p['m1'] * p['t1']) * (1 + p['r2'] / 100 / p['m2']) ** (p['m2'] * p['t2']); return v, [v]
    if k == 'diffFindP': v = p['D'] / (p['r'] / 100) ** 2; return v, [v]
    if k == 'ciDiff': v = p['P'] * (p['r'] / 100) ** 2; return v, [v]
    if k == 'twoCI':
        A, B = p['A'], p['B']; VA = p['P'] * (1 + A['r'] / 100 / A['m']) ** (A['m'] * p['t']); VB = p['P'] * (1 + B['r'] / 100 / B['m']) ** (B['m'] * p['t'])
        return abs(VA - VB), [p['names'][0] if VA > VB else p['names'][1], abs(VA - VB)]
    if k == 'ciTime': v = log(p['A'] / p['P']) / log(1 + p['r'] / 100 / p['m']) / p['m']; return v, [v]
    if k == 'eff': v = ((1 + p['r'] / 100 / p['m']) ** p['m'] - 1) * 100; return v, [v]
    if k == 'nominal': v = p['m'] * ((1 + p['e'] / 100) ** (1 / p['m']) - 1) * 100; return v, [v]
    if k == 'compare':
        A, B = p['A'], p['B']; ea = (1 + A['r'] / 100 / A['m']) ** A['m'] - 1; eb = (1 + B['r'] / 100 / B['m']) ** B['m'] - 1
        names = p.get('names') or ['A', 'B']
        if abs(ea - eb) < 1e-9: return ea * 100, ['no difference']
        pickA = ea >= eb if p['purpose'] == 'invest' else ea <= eb
        return (ea if pickA else eb) * 100, [names[0] if pickA else names[1]]
    if k == 'fv':
        m = g('m') or 1; i = p['r'] / 100 / m; V = p['R'] * afv(i, p['n']) * ((1 + i) if g('due') else 1)
        v = V - p['R'] * p['n'] if g('ask') == 'interest' else V; return v, [v]
    if k == 'pv':
        m = g('m') or 1; i = p['r'] / 100 / m; v = p['R'] * apv(i, p['n']) * ((1 + i) if g('due') else 1); return v, [v]
    if k == 'sinking': i = p['r'] / 100 / p['m']; v = p['FV'] / afv(i, p['m'] * p['t']); return v, [v]
    if k == 'annuityR': v = p['FV'] / afv(p['r'] / 100, p['n']); return v, [v]
    if k == 'leastN': i = p['r'] / 100; v = ceil(log(1 + p['FV'] * i / p['R']) / log(1 + i)); return v, [v]
    if k == 'emi': i = p['r'] / 1200; v = p['L'] / apv(i, p['months']); return v, [v]
    if k == 'emiInt': i = p['r'] / 1200; E = p['L'] / apv(i, p['months']); v = E * p['months'] - p['L']; return v, [v]
    if k == 'emiBal': i = p['r'] / 1200; E = p['L'] / apv(i, p['months']); v = E * apv(i, p['months'] - p['k']); return v, [v]
    if k == 'emiFirst': i = p['r'] / 1200; E = p['L'] / apv(i, p['months']); return p['L'] * i, [p['L'] * i, E - p['L'] * i]
    if k == 'deferred': i = p['r'] / 100; v = p['R'] * apv(i, p['n']) * (1 + i) ** -p['d']; return v, [v]
    if k == 'cashVsInst': i = p['r'] / 100; V = p['R'] * apv(i, p['n']); return V, [abs(p['cash'] - V)]
    raise KeyError(k)

# book keys for the new fixed items (from the book / errata; must equal the recomputation to 2 dp)
book_new = {'Practice Q13 (ii)': 285900.56, 'Case Q15: FD': 16926.33, 'Self-check: ₹12,000': 13230, 'Self-check: CI − SI on ₹50,000': 80, 'Self-check: 12% compounded quarterly': 12.55,
            'Case Q15 (iv)': 7.19, 'Self-check: ₹5,000 a year': 16550, 'Self-check: a sum doubles in 10 years': 10, 'CI − SI = ₹128': 20000, 'Time: ₹8,000': 3, 'Nominal rate from 12.36%': 12}

def bold_ok(last, want):
    bolds = [re.sub(r'<[^>]+>', '', b).strip() for b in re.findall(r'<b>(.*?)</b>', last)]
    for w in want:
        if isinstance(w, str):
            if w not in bolds: return f'missing bold {w!r} in {bolds}'
            continue
        hit = False
        for b in bolds:
            m = re.search(r'[−-]?\d[\d,]*(\.\d+)?', b)
            if not m: continue
            s = m.group(0).replace(',', '').replace('−', '-'); dec = len(s.split('.')[1]) if '.' in s else 0
            if abs(float(s) - w) <= 0.5 * 10 ** -dec * 1.0001 + 1e-9: hit = True; break
        if not hit: return f'no bold equals {w} in {bolds}'
    return None

XB = {'si':'si', 'ci':'ci', 'eff':'eff', 'ann':'ann', 'emi':'emi'}       # tab -> xbox id
PL = {'si':'si', 'ci':'ci', 'eff':'ef', 'ann':'an', 'emi':'emi'}         # tab -> player id
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto('file://' + _LABS + '/chapter-labs/Interest_Annuities_Lab.html'); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250)
        pg.screenshot(path=f'shots/{t}.png', full_page=True)
    # examples answers
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(round(ans[k],2), v) for k, v in exp.items() if abs(ans[k]-v) > max(0.011, abs(v)*0.0002)}
    print('examples', len(ans), 'mismatches', bad)
    # type each correct answer and check feedback
    fails = []
    for k in exp:
        pg.fill(f'#in-{k}', str(round(ans[k], 2))); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, fb))
    print('check fails', fails)
    pg.click('[data-ex="c1"] [data-exact="all"]'); print('steps c1:', pg.inner_text('[data-ex="c1"] ol.steps')[:300])
    # generators
    for t in ['si','ci','eff','fv','pv']:
        for _ in range(6): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.steps.length, isFinite(e.ans)])')
    print('generated', len(gen), 'non-finite', [g for g in gen if not g[3]])

    # ---------- upgrade checks: dropdowns, animations, commerce cards ----------
    xb_bad, xb_counts, play_bad, biz_bad, book_bad = [], {}, [], [], []
    for tab, xid in XB.items():
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(250)
        nb = pg.locator('.bizcard').count()
        if nb < 2: biz_bad.append((tab, nb))
        e0 = len(errs)
        nopt = pg.locator('.xb select option').count()
        for i in range(nopt):
            pg.select_option('.xb select', str(i))
        if len(errs) > e0: xb_bad.append((tab, 'load errors', errs[e0:]))
        pg.select_option('.xb select', '0')
        pg.click('[data-xb-step]'); n1 = pg.locator('.xb-st li:not([hidden])').count()
        pg.click('[data-xb-all]'); n2 = pg.locator('.xb-st li:not([hidden])').count(); ntot = pg.locator('.xb-st li').count()
        if n1 != 1 or n2 != ntot or ntot < 2: xb_bad.append((tab, 'reveal', n1, n2, ntot))
        pid = PL[tab]
        pg.click(f'[data-play="{pid}"]')
        try: pg.wait_for_function(f'PLAY["{pid}"].t >= 1', timeout=15000)
        except Exception: play_bad.append((tab, 'did not reach t=1'))
        for v in ['0', '500', '1000']:
            pg.eval_on_selector(f'[data-scrub="{pid}"]', f'(e) => {{ e.value = "{v}"; e.dispatchEvent(new Event("input")); }}')
        for _ in range(10): pg.click('[data-xb-gen]')
        if len(errs) > e0: xb_bad.append((tab, 'errors', errs[e0:]))
        items = pg.evaluate(f'xbItems("{xid}").map(x => ({{t:x.t, tag:x.tag, k:x.k, p:x.p, ans:x.ans, last:x.steps[x.steps.length - 1], n:x.steps.length}}))')
        tags = {}
        for it in items:
            tags[it['tag']] = tags.get(it['tag'], 0) + 1
            try: prim, want = py13(it['k'], it['p'])
            except Exception as ex: xb_bad.append((tab, it['t'], 'py', repr(ex))); continue
            if it['ans'] is None or abs(it['ans'] - prim) > 1e-6 * max(1, abs(prim)): xb_bad.append((tab, it['t'], 'ans', it['ans'], prim))
            if not it['last'].startswith('Answer:'): xb_bad.append((tab, it['t'], 'last step', it['last'][:60]))
            r = bold_ok(it['last'], want)
            if r: xb_bad.append((tab, it['t'], r))
            for key, v in book_new.items():
                if it['t'].startswith(key) and abs(round(prim, 2) - v) > 0.006: book_bad.append((it['t'], prim, v))
        fixed = sum(v for k, v in tags.items() if k != 'New')
        xb_counts[tab] = tags
        if fixed < 10: xb_bad.append((tab, 'only', fixed, 'fixed items'))
        if tags.get('New', 0) < 53: xb_bad.append((tab, 'generated', tags.get('New', 0)))
        pg.select_option('.xb select', '0'); pg.wait_for_timeout(200)
        pg.screenshot(path=f'shots/x_{tab}.png', full_page=True)
    print('dropdown items by tag', xb_counts)
    print('dropdown problems', xb_bad)
    print('player problems', play_bad)
    print('bizcard problems', biz_bad)
    print('book-key mismatches', book_bad)

    # quiz + which
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10):
        pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz end:', pg.inner_text('#quiz')[:80])
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(20): pg.click('.wfo >> nth=0'); pg.click('#wfNext')
    print('which end:', pg.inner_text('#wf')[:60])
    print('progress:', pg.inner_text('#prog'))
    # mobile
    m = b.new_page(viewport={'width':390,'height':800}); m.on('pageerror', lambda e: errs.append(str(e)))
    m.goto('file://' + _LABS + '/chapter-labs/Interest_Annuities_Lab.html')
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        if t in XB:
            for i in range(m.locator('.xb select option').count()):
                m.select_option('.xb select', str(i))
                sw = m.evaluate('document.documentElement.scrollWidth')
                if sw > 392: print('mobile overflow', t, 'item', i, sw); break
            m.select_option('.xb select', '0'); m.wait_for_timeout(100)
            m.screenshot(path=f'shots/m_{t}.png', full_page=True)
    print('ERRORS', errs)
