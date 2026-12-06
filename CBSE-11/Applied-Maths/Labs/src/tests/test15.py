import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import re, math
from fractions import Fraction as Fr
_os.chdir(_os.path.dirname(_os.path.abspath(__file__))); _os.makedirs('shots15', exist_ok=True)
exp = {'a1': -1.5, 'a2': -1, 'a3': 9, 'a4': -1, 'a5': 10.5, 'a6': 0.6666666666666666, 'b11': 13, 'b12': 6, 'b17': 4, 'e2': 20, 'e3': 750, 'e4': 40, 'e5': 4, 'e7': 9, 'c5': 53, 'c6': 5, 'c7': 1.3333333333333333, 'c11': -8, 'c12': 5, 'c13': 6, 'c14': 17, 'p2': 2, 'p3': 2.6666666666666665, 'p9': 12, 'p10': 4, 'p11': 4}
typed = {'b1': 'x - 2y - 6 = 0', 'b2': 'y = -2x/3 - 3', 'b3': 'y = 5', 'b4': 'x/(-2) + y/3 = 1', 'b5': '4x - 3y = 12', 'b6': '2x + y = 0', 'b7': 'y = 2x - 7', 'b8': 'y = 3x', 'b9': '3x - 4y - 26 = 0', 'b10': '3x + 5y = 8', 'b13': '3x - y + 1 = 0', 'b14': '3x - 4y + 5 = 0', 'b15': 'x + y = 4', 'b16': '4x - 3y - 5 = 0', 'b18': 'y = 3', 'e1': 'q = -6p + 3600', 'e6': 'q = 200 - 10p', 'c1': '(x-3)^2 + (y+2)^2 = 25', 'c2': 'x^2 + y^2 - 4x - 4y - 5 = 0', 'c3': 'x^2+y^2+2x-4y-4=0', 'c4': '(4, -5)', 'c8': 'x^2 + y^2 - 4x + 2y - 5 = 0', 'c9': 'x^2 + y^2 + x - 4y - 25 = 0', 'c10': '(7, -8)', 'c15': 'x^2 + y^2 - 7x + 5y - 14 = 0', 'c16': 'x^2 + y^2 - 4x - 3y = 0', 'p1': '(3, 0)', 'p4': '(0, -7/4)', 'p5': 'x^2 = -12y', 'p6': 'y^2 = 24x', 'p7': 'y^2 = -8x', 'p8': 'x^2 = -2y', 'p12': '(2, 4)'}
wrong = {'b1': 'x + 2y - 6 = 0', 'c1': '(x+3)^2 + (y-2)^2 = 25', 'c4': '(-4, 5)', 'p5': 'x^2 = 12y', 'e1': 'q = 6p + 3600', 'b9': '3x - 4y - 23 = 0', 'a1': '1.5'}

# ---------- independent Python recomputation of every dropdown item ----------
# py15(k, p) -> ('num', value) or ('chk', typed answer the item's checker must accept, a wrong answer it must reject)
q_ = lambda v: Fr(v).limit_denominator(10 ** 6)
def L_s(A, B, C, v=('x', 'y')): return f'({q_(A)})*{v[0]}+({q_(B)})*{v[1]}+({q_(C)})=0'
def L_wrong(A, B, C, v=('x', 'y')): return L_s(A, B, -C, v) if C else L_s(A, -B, C, v) if A and B else L_s(A, B, 1, v)   # a different line in every case
def py15(k, p):
    if k == 'slope': return 'num', (p['Q'][1] - p['P'][1]) / (p['Q'][0] - p['P'][0])
    if k in ('two', 'ps', 'rel', 'icpt', 'perpBis'):
        if k == 'two': P, Q = p['P'], p['Q']; A, B = Q[1] - P[1], P[0] - Q[0]; C = -(A * P[0] + B * P[1])
        if k == 'ps': A, B, C = p['m'], -1, p['P'][1] - p['m'] * p['P'][0]
        if k == 'rel':
            a, b = p['L'][0], p['L'][1]; A, B = (b, -a) if p.get('perp') else (a, b); C = -(A * p['P'][0] + B * p['P'][1])
        if k == 'icpt': A, B, C = p['b'], p['a'], -p['a'] * p['b']
        if k == 'perpBis':
            P, Q = p['P'], p['Q']; Mx, My = (P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2; A, B = Q[0] - P[0], Q[1] - P[1]; C = -(A * Mx + B * My)
        return 'chk', L_s(A, B, C), L_wrong(A, B, C)
    if k == 'gen':
        A, B, C = p['L']; return 'num', {'m': -A / B, 'x': -C / A, 'y': -C / B}[p['ask']]
    if k == 'demand':
        m = (p['q2'] - p['q1']) / (p['p2'] - p['p1']); b = p['q1'] - m * p['p1']
        return 'chk', f'q=({q_(m)})*p+({q_(b)})', f'q=({q_(-m)})*p+({q_(b)})'
    if k == 'equil': s, d = p['s'], p['d']; return 'num', (d[1] - s[1]) / (s[0] - d[0])
    if k == 'be': return 'num', p['F'] / (p['pr'] - p['v'])
    if k == 'cost': m = (p['c2'] - p['c1']) / (p['q2'] - p['q1']); return 'num', p['c1'] - m * p['q1']
    if k == 'pos': return 'num', (p['P'][0] - p['h']) ** 2 + (p['P'][1] - p['k']) ** 2 - p['r2']
    if k == 'circCR':
        h, k_, r2 = p['h'], p['k'], p['r2']
        return 'chk', f'(x-({q_(h)}))^2+(y-({q_(k_)}))^2=({q_(r2)})', (f'(x+({q_(h)}))^2+(y+({q_(k_)}))^2=({q_(r2)})' if h or k_ else f'x^2+y^2=({q_(r2 + 1)})')
    if k == 'circGen':
        a = p.get('a', 1); g, f, c = p['D'] / (2 * a), p['E'] / (2 * a), p['Fc'] / a; R2 = g * g + f * f - c
        if p['ask'] == 'c': return 'chk', f'({q_(-g)}, {q_(-f)})', (f'({q_(g)}, {q_(-f)})' if g else f'({q_(-g)}, {q_(f)})' if f else '(1, 0)')
        return 'num', R2 if p['ask'] == 'r2' else math.sqrt(R2)
    if k == 'circDia':
        P, Q = p['P'], p['Q']; g2, f2, c = -(P[0] + Q[0]), -(P[1] + Q[1]), P[0] * Q[0] + P[1] * Q[1]
        return 'chk', f'x^2+y^2+({g2})*x+({f2})*y+({c})=0', (f'x^2+y^2+({-g2})*x+({f2})*y+({c})=0' if g2 else f'x^2+y^2+({g2})*x+({-f2})*y+({c})=0' if f2 else f'x^2+y^2+({c + 1})=0')   # always a different circle
    if k == 'par':
        a, sg, ys = p['a'], (1 if p['type'][1] == '+' else -1), p['type'][0] == 'y'
        if p['ask'] == 'f': F = (sg * a, 0) if ys else (0, sg * a); W = (-F[0], F[1]) if ys else (F[0], -F[1]); return 'chk', f'({q_(F[0])}, {q_(F[1])})', f'({q_(W[0])}, {q_(W[1])})'
        return 'num', 4 * a if p['ask'] == 'lr' else -sg * a
    if k == 'parFind':
        fx, fy = p['focus']
        return ('chk', f'y^2=({q_(4 * fx)})*x', f'y^2=({q_(-4 * fx)})*x') if fy == 0 else ('chk', f'x^2=({q_(4 * fy)})*y', f'x^2=({q_(-4 * fy)})*y')
    if k == 'parThru':
        P = p['P']
        if p['axis'] == 'y': K = q_(P[0]) ** 2 / q_(P[1]); return 'chk', f'x^2=({K})*y', f'x^2=({-K})*y'
        K = q_(P[1]) ** 2 / q_(P[0]); return 'chk', f'y^2=({K})*x', f'y^2=({-K})*x'
    raise KeyError(k)
# the new fixed items, worked by hand (title prefix -> number, or an answer string the checker must accept)
hand = {'Taxi fare': '20x - y + 30 = 0', 'Mobile plan': 'y = 2x + 199', 'Straight-line depreciation': -5000, 'y-intercept from the general form': 4, 'Perpendicular through a point': '4x + 3y - 17 = 0', 'Line from its intercepts': '3x - 2y - 12 = 0',
        'Tea market': 30, 'Bakery break-even': 200, 'Concert ticket demand': 'q = -4p + 4000', 'Printing press': 1000, 'Equilibrium price and quantity': 15, 'Break-even quantity': 200, 'Demand line from two observations': 'q = -20p + 900',
        'Delivery zone': 'x^2 + y^2 - 4x - 6y - 12 = 0', 'Mobile tower coverage': 10, 'Is the customer inside': 36, 'Centre from the general form': '(-2, 3)', 'Circle on a diameter': 'x^2 + y^2 - 2x - 6y - 3 = 0', 'Centre at the origin': 'x^2 + y^2 = 36',
        'Satellite dish': '(4, 0)', 'Headlight reflector': 12, 'Parabolic arch': 'x^2 = -20y', 'Directrix of an upward': -2, 'Parabola from its focus': 'x^2 = 20y', 'Latus rectum of a leftward': 6}
def bold_ok(last, want):
    bolds = [re.sub(r'<[^>]+>', '', b).strip() for b in re.findall(r'<b>(.*?)</b>', last)]
    for b in bolds:
        m = re.search(r'[−-]?\d[\d,]*(\.\d+)?(/\d+)?', b)
        if not m: continue
        s = m.group(0).replace(',', '').replace('−', '-')
        if '/' in s: v = float(Fr(s)); dec = 9
        else: v = float(s); dec = len(s.split('.')[1]) if '.' in s else 0
        if abs(v - want) <= 0.5 * 10 ** -dec * 1.0001 + 1e-9: return None
    return f'no bold equals {want} in {bolds}'
XB = {'line':'line', 'econ':'econ', 'circle':'circle', 'para':'para'}
PL = {'line':['ln'], 'econ':['ec'], 'circle':['ci'], 'para':['pa']}
JS_CHK = """([id, rows]) => rows.map(([i, typed, wrong]) => { const x = xbItems(id)[i], last = x.steps[x.steps.length - 1];
  const bolds = [...last.matchAll(/<b>(.*?)<\\/b>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
  if (!x.check) return {t:'nocheck'};
  return {t:x.check(typed), w:wrong == null ? null : x.check(wrong), b:bolds.some(v => x.check(v.replace(/(\\d),(?=\\d)/g, '$1')) === 'ok')}; })"""
URL = 'file://' + _LABS + '/chapter-labs/Lines_Circles_Parabola_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots15/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > max(1e-6, abs(v)*1e-4)}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('pr'): continue
        val = typed.get(k, str(round(ans[k], 3)) if ans[k] is not None else 'x')
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['slope','forms','econ','circle','para']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])

    # ---------- upgrade checks: dropdowns, animations, commerce cards ----------
    xb_bad, xb_counts, play_bad, biz_bad, hand_bad = [], {}, [], [], []
    hand_hit = {k: 0 for k in hand}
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
        for pid in PL[tab]:
            pg.click(f'[data-play="{pid}"]')
            try: pg.wait_for_function(f'PLAY["{pid}"].t >= 1', timeout=15000)
            except Exception: play_bad.append((tab, pid, 'did not reach t=1'))
            for v in ['0', '500', '1000']:
                pg.eval_on_selector(f'[data-scrub="{pid}"]', f'(e) => {{ e.value = "{v}"; e.dispatchEvent(new Event("input")); }}')
        for _ in range(10): pg.click('[data-xb-gen]')
        if len(errs) > e0: xb_bad.append((tab, 'errors', errs[e0:]))
        items = pg.evaluate(f'xbItems("{xid}").map(x => ({{t:x.t, tag:x.tag, k:x.k, id:x.id || null, p:x.k === "custom" ? null : x.p, ans:x.ans, last:x.steps[x.steps.length - 1], hasChk:!!x.check}}))')
        tags, rows, kinds = {}, [], {}
        for i, it in enumerate(items):
            tags[it['tag']] = tags.get(it['tag'], 0) + 1
            if not it['last'].startswith('Answer:'): xb_bad.append((tab, it['t'], 'last step', it['last'][:60]))
            try:
                if it['k'] == 'custom':
                    if it['id'] in exp: r = ('num', exp[it['id']])
                    else: r = ('chk', typed[it['id']], wrong.get(it['id']))
                else: r = py15(it['k'], it['p'])
            except Exception as ex: xb_bad.append((tab, it['t'], 'py', repr(ex))); continue
            if it['tag'] != 'New':
                for key, v in hand.items():
                    if it['t'].startswith(key):
                        hand_hit[key] += 1
                        if isinstance(v, str): rows.append([i, v, None]); kinds[len(rows) - 1] = ('hand', it['t'])
                        elif r[0] != 'num' or abs(r[1] - v) > 1e-6 * max(1, abs(v)): hand_bad.append((it['t'], r, v))
            if r[0] == 'num':
                if it['ans'] is None or not math.isfinite(it['ans']) or abs(it['ans'] - r[1]) > 1e-6 * max(1, abs(r[1])): xb_bad.append((tab, it['t'], 'ans', it['ans'], r[1]))
                e = bold_ok(it['last'], r[1])
                if e: xb_bad.append((tab, it['t'], e))
            else:
                if not it['hasChk']: xb_bad.append((tab, it['t'], 'no checker')); continue
                rows.append([i, r[1], r[2]]); kinds[len(rows) - 1] = ('py', it['t'])
        res = pg.evaluate(JS_CHK, [xid, rows])
        for j, rr in enumerate(res):
            kind, t = kinds[j]
            if rr['t'] != 'ok': xb_bad.append((tab, t, kind, 'right answer rejected', rows[j][1], rr['t']))
            if kind == 'py' and not rr['b']: xb_bad.append((tab, t, 'bold answer rejected by its own checker'))
            if rr.get('w') == 'ok': xb_bad.append((tab, t, 'wrong answer accepted', rows[j][2]))
        fixed = sum(v for k, v in tags.items() if k != 'New')
        xb_counts[tab] = tags
        if fixed < 10: xb_bad.append((tab, 'only', fixed, 'fixed items'))
        if tags.get('New', 0) < 53: xb_bad.append((tab, 'generated', tags.get('New', 0)))
        pg.select_option('.xb select', '0'); pg.wait_for_timeout(200)
        pg.screenshot(path=f'shots15/x_{tab}.png', full_page=True)
    unused = [k for k, v in hand_hit.items() if not v]
    if unused: hand_bad.append(('hand keys matching no item', unused))
    print('dropdown items by tag', xb_counts)
    print('dropdown problems', xb_bad)
    print('player problems', play_bad)
    print('bizcard problems', biz_bad)
    print('hand-worked mismatches', hand_bad)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(8): pg.click('.qwo >> nth=0'); pg.click('#qwNext')
    print('which:', pg.inner_text('#qw')[:30])
    pg.click('#tabs [data-tab="line"]'); pg.wait_for_timeout(200)
    box = pg.locator('#lnS').bounding_box(); print('  line info:', pg.inner_text('#lnInfo')[:160].replace('\n',' | '))
    h = pg.locator('[data-h="B"] circle >> nth=1').bounding_box()
    pg.mouse.move(h['x']+h['width']/2, h['y']+h['height']/2); pg.mouse.down(); pg.mouse.move(box['x']+box['width']*0.85, box['y']+box['height']*0.2, steps=6); pg.mouse.up()
    print('  after drag:', pg.inner_text('#lnInfo')[:120].replace('\n',' | '))
    pg.click('#tabs [data-tab="circle"]')
    for i in range(6):
        pg.click(f'[data-cpz] >> nth={i}'); pg.wait_for_timeout(50); print('  circle', i, pg.inner_text('#cInfo').split('\n')[3][:80])
    pg.click('#tabs [data-tab="para"]'); print('  para:', pg.inner_text('#pInfo')[:150].replace('\n',' | '))
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(URL)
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
            for pid in PL[t]: m.eval_on_selector(f'[data-scrub="{pid}"]', '(e) => { e.value = "1000"; e.dispatchEvent(new Event("input")); }')
            sw = m.evaluate('document.documentElement.scrollWidth')
            if sw > 392: print('mobile overflow at t=1', t, sw)
            m.screenshot(path=f'shots15/m_{t}.png', full_page=True)
    print('ERRORS', errs)
