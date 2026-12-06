import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
exp = {'l1': -7, 'l2': 4, 'l3': 6, 'l4': -0.1, 'l5': 32, 'l6': 12, 'l7': 7, 'l8': 1.3333333333333333, 'l9': 0.15, 'l10': 64, 'l11': 5, 'l12': 5, 'l13': 3, 'l14': 0.5, 'l15': 0.25, 'e1': 5, 'e2': 4, 'e3': 1, 'e4': 1.3862943611198906, 'e5': 2, 'e6': 0.6666666666666666, 'e7': 2, 'e8': 266.96278614635065, 'h2': 5, 'h7': 2, 'k3': 2, 'k4': 1.8, 'k5': 2, 'k6': 5, 'k7': 2, 'k8': 4, 'k9': 3, 'd1': 7, 'd2': 6, 'd3': 1, 'd4': -0.25, 'd5': 0.25, 'd6': 14, 'd7': 0.25, 'd8': -7, 'd9': -3, 'd10': 10, 'd11': 0.12244897959183673, 'd12': 7, 'd13': 1.3333333333333333, 'd14': 216, 'd15': 9.047189562170502, 'd16': 1, 'd17': 6.666666666666667, 'a1': 192, 'a2': 27.18281828459045, 'a3': 60, 'a4': 100}
typed = {'e4': '2log2', 'e8': '243log3', 'd15': '5log5+1', 'a2': '10e', 'l4': '-1/10', 'd17': '20/3', 'h1': 'DNE', 'h3': 'does not exist', 'h4': 'DNE', 'h5': 'dne', 'h6': 'not exist', 'h8': 'DNE', 'k1': 'yes', 'k2': 'no', 'k10': 'Yes'}
wrong = {'h1': '3', 'k1': 'no', 'k2': 'yes', 'e4': '2', 'h2': 'DNE'}
URL = 'file://' + _LABS + '/chapter-labs/Calculus_Limits_Derivatives_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots7/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans[k] is None or abs(ans[k]-v) > max(1e-9, abs(v)*1e-6)}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('p'): continue
        val = typed.get(k, str(round(ans[k], 6)) if ans[k] is not None else 'x')
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['lim','std','exp','lr','cont','fp','rules','chain']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and g[0] != 'lr'])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(14): pg.click('.tro >> nth=0'); pg.click('#trNext')
    print('which:', pg.inner_text('#tr')[:30])
    pg.click('#tabs [data-tab="limit"]')
    for i in range(13):
        pg.select_option('#lmS', str(i)); pg.wait_for_timeout(60)
        print('  lim', i, pg.inner_text('.stats-row').replace('\n',' ')[:120])
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    # ===== upgrade checks (2026-12-06): example dropdowns, animations, commerce cards =====
    import re as _re
    def _bold(s):
        m = _re.search(r'Answer: <b>(.*?)</b>', s, _re.S); return _re.sub(r'<[a-zA-Z/][^>]*>', '', m.group(1)).strip() if m else None
    def xb_check(pg, tab, ids, solve, minfixed=10, gens=10):
        prob = []
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(250)
        nb = pg.eval_on_selector_all('#main .bizcard', 'x => x.length')
        if nb < 2: prob.append((tab, 'bizcards', nb))
        for xid in ids:
            n0 = len(errs)
            get = f'xbItems("{xid}").map(x => ({{t:x.t, tag:x.tag, d:x.d, q:x.q, last:x.steps[x.steps.length - 1], n:x.steps.length}}))'
            items = pg.evaluate(get)
            fixed = [x for x in items if x['tag'] != 'New']
            if len(fixed) < minfixed: prob.append((xid, 'fixed items', len(fixed)))
            for i, it in enumerate(items):
                pg.select_option(f'[data-xb="{xid}"] select', str(i))
                bold = _bold(it['last']); fin = pg.evaluate(f'(document.querySelector("#{xid}R [data-final]") || {{}}).textContent')
                try: ok = solve(xid, it['d'], bold)
                except Exception as e: ok = f'solver error {e!r}'
                if ok is not True: prob.append((xid, it['t'], bold, ok))
                if fin != bold: prob.append((xid, it['t'], 'final frame', fin, bold))
            pg.select_option(f'[data-xb="{xid}"] select', '0')
            pg.click(f'[data-xb="{xid}"] [data-xb-step]'); s1 = pg.inner_text(f'[data-xb="{xid}"] .xb-n')
            pg.click(f'[data-xb="{xid}"] [data-xb-all]'); s2 = pg.inner_text(f'[data-xb="{xid}"] .xb-n')
            if not s1.startswith('1 /') or s2.split(' / ')[0] != s2.split(' / ')[1].split()[0]: prob.append((xid, 'steps', s1, s2))
            for _ in range(gens): pg.click(f'[data-xb="{xid}"] [data-xb-gen]')
            items = pg.evaluate(get); new = [x for x in items if x['tag'] == 'New']
            if len(new) < 5 * gens: prob.append((xid, 'generated', len(new)))
            for it in new:
                bold = _bold(it['last'])
                if any(w in it['q'] + it['last'] for w in ('NaN', 'undefined', 'Infinity')): prob.append((xid, 'bad text', it['q']))
                try: ok = solve(xid, it['d'], bold)
                except Exception as e: ok = f'solver error {e!r}'
                if ok is not True: prob.append((xid, 'gen', it['q'][:80], bold, ok))
            for i in range(0, len(items), 7):
                pg.select_option(f'[data-xb="{xid}"] select', str(i))
                fin = pg.evaluate(f'(document.querySelector("#{xid}R [data-final]") || {{}}).textContent')
                if fin != _bold(items[i]['last']): prob.append((xid, 'gen final frame', items[i]['t']))
            secs = pg.evaluate(f'PLAY["{xid}"].secs')
            pg.click(f'[data-play="{xid}"]')
            try: pg.wait_for_function(f'PLAY["{xid}"].t >= 1 && !PLAY["{xid}"].on', timeout=int(secs * 1000 * 1.5 + 4000))
            except Exception: prob.append((xid, 'player did not reach t = 1'))
            for v in (0, 500, 1000):
                pg.evaluate(f'(() => {{ const s = document.querySelector("[data-scrub=\\"{xid}\\"]"); s.value = {v}; s.dispatchEvent(new Event("input")); }})()')
                has = pg.evaluate(f'!!document.querySelector("#{xid}R [data-final]")')
                if (v == 1000) != has: prob.append((xid, 'scrub', v, has))
            if [e for e in errs[n0:] if 'ERR_TUNNEL' not in e and 'fonts' not in e]: prob.append((xid, 'page errors', errs[n0:]))
            tg = ', '.join('%s %d' % (g, sum(1 for x in fixed if x['tag'] == g)) for g in ('Book', 'Commerce', 'Exam'))
            print(f'  {xid}: {len(fixed)} fixed ({tg}), {len(new)} generated checked')
        return prob
    def xb_mobile(m, tab, ids):
        bad = []
        m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(150)
        for xid in ids:
            n = m.evaluate(f'xbItems("{xid}").length')
            for i in range(n):
                m.select_option(f'[data-xb="{xid}"] select', str(i))
                sw = m.evaluate('document.documentElement.scrollWidth')
                if sw > 392: bad.append((xid, i, sw))
        return bad
    # ----- independent Python solvers for the lab07 dropdown examples -----
    import math as _m
    from fractions import Fraction as _Fr
    def _Q(x): return _Fr(str(x))
    def _pv(cs, x):
        s = 0
        for c in cs: s = s * x + c
        return s
    def _pd(cs): n = len(cs) - 1; return [c * (n - i) for i, c in enumerate(cs[:-1])]
    def _ev(p, x): return p[0] * x * x + p[1] * x + p[2] if len(p) == 3 else p[0] * x + p[1]
    def _num7(b):
        b = b.replace('−₹', '−').replace('₹', '').replace('−', '-').replace(',', '')
        t = _re.search(r'-?\d+(?:\.\d+)?(?:/\d+)?', b); assert t, b
        return float(_Fr(t.group(0)))
    def _lim(f, a):
        h = 1e-5; l, r = f(a - h), f(a + h)
        return (l + r) / 2 if abs(l - r) < 1e-3 * max(1, abs(l)) else None
    def _der(f, x): h = 1e-5; return (f(x + h) - f(x - h)) / (2 * h)
    def _sf(s):
        k = s[0]
        return {'sq': lambda x: x * x, 'cube': lambda x: x ** 3, 'abs': abs, 'floor': _m.floor, 'sgn': lambda x: (x > 0) - (x < 0), 'recip': lambda x: 1 / _Fr(x),
                'sqrt': lambda x: _m.sqrt(x), 'exp2': lambda x: _Fr(2) ** int(x), 'lin': lambda x: _Q(s[1]) * x + _Q(s[2]), 'const': lambda x: s[1],
                'floorlin': lambda x: s[1] * _m.floor(x) + s[2], 'absk': lambda x: s[1] * abs(x - s[2])}[k]
    _ENV = {'sqrt': _m.sqrt, 'log': _m.log, 'exp': _m.exp}
    def solve7(xid, d, bold):
        tp = d['tp']
        if tp == 'contQ':
            L, R, a = [_Q(v) for v in d['L']], [_Q(v) for v in d['R']], _Q(d['a']); lh, rh = _ev(L, a), _ev(R, a)
            fa = lh if d['fa'] == 'L' else rh if d['fa'] == 'R' else None if d['fa'] == 'U' else _Q(d['fa'])
            exp = 'Continuous' if (lh == rh and fa == lh) else 'Not continuous'; return True if bold == exp else (exp,)
        if tp == 'lr':
            L, R, a = [_Q(v) for v in d['L']], [_Q(v) for v in d['R']], _Q(d['a']); lh, rh = _ev(L, a), _ev(R, a)
            if lh != rh: return True if bold == 'does not exist' else ('does not exist',)
            exp = float(lh)
        elif tp == 'fk':
            L, R, a = d['L'], d['R'], d['a']
            g = lambda k: (_ev(L[:-1] + [L[-1] + k], a) if d['side'] == 'L' else _ev(L, a)) - (_ev(R[:-1] + [R[-1] + k], a) if d['side'] == 'R' else _ev(R, a))
            exp = -g(0) / (g(1) - g(0))
        elif tp == 'findK':
            def g(k):
                c = {x: (k if d['kIn'] == x else d[x]) for x in ('Lm', 'Lc', 'Rm', 'Rc')}
                return (c['Lm'] * d['a'] + c['Lc']) - (c['Rm'] * d['a'] + c['Rc'])
            exp = -g(0) / (g(1) - g(0))
        elif tp in ('val', 'fog', 'gof'):
            x0 = _Q(d['x0']); f = _sf(d['f'])
            if tp == 'val': exp = f(x0)
            else:
                g = _sf(d['g']); exp = f(g(x0)) if tp == 'fog' else g(f(x0))
            exp = float(exp)
        elif tp in ('limFact', 'limStd', 'limRatio', 'limExp', 'custom') and xid == 'l7lm':
            if tp == 'limFact': f, a = (lambda x: (x - d['p']) * (x - d['q']) / (x - d['p'])), d['p']
            elif tp == 'limStd': f, a = (lambda x: (x ** d['n'] - d['a'] ** d['n']) / (x - d['a'])), d['a']
            elif tp == 'limRatio': f, a = (lambda x: (x ** d['m'] - d['a'] ** d['m']) / (x ** d['n'] - d['a'] ** d['n'])), d['a']
            elif tp == 'limExp': B = d.get('base') or _m.e; f, a = (lambda x: (B ** (d['k'] * x) - 1) / x), 0
            else: f, a = (lambda x: eval(d['py'], _ENV, {'x': x})), d['at']
            exp = _lim(f, a)
            if exp is None: return True if bold == 'does not exist' else ('does not exist',)
            if tp == 'limExp' and d.get('base'):
                m = _re.match(r'^(\d+) log (\d+) ≈ ([\d.]+)$', bold)
                if not m or int(m.group(1)) != d['k'] or int(m.group(2)) != d['base'] or abs(float(m.group(3)) - exp) > 6e-5: return (f"{d['k']} log {d['base']} ≈ {exp:.4f}",)
                return True
        elif tp in ('fp', 'fpx', 'poly', 'quot', 'chainLin', 'prod', 'quotP', 'chainP'):
            f = {'fp': lambda x: d['a'] * x * x + d['b'] * x + d['c'], 'poly': lambda x: _pv(d['cs'], x), 'quot': lambda x: (d['p'] * x + d['q']) / (d['r'] * x + d['s']),
                 'chainLin': lambda x: (d['a'] * x + d['b']) ** d['n'], 'prod': lambda x: _pv(d['u'], x) * _pv(d['v'], x), 'quotP': lambda x: _pv(d['u'], x) / _pv(d['v'], x),
                 'chainP': lambda x: _pv(d['u'], x) ** d['n']}.get(tp) or {'x3': lambda x: x ** 3, 'recip': lambda x: 1 / x, 'sqrt': _m.sqrt}[d.get('fn')]
            exp = _der(f, d['x0'])
        elif tp in ('mc', 'mr', 'mp', 'ac', 'opt'):
            C = [_Q(v) for v in d.get('C') or []]; R = [_Q(v) for v in d.get('R') or []]; x0 = _Q(d['x0']) if d.get('x0') is not None else None
            if tp == 'mc': exp = _pv(_pd(C), x0)
            elif tp == 'mr': exp = _pv(_pd(R), x0)
            elif tp == 'mp': exp = _pv(_pd(R), x0) - _pv(_pd(C), x0)
            elif tp == 'ac': exp = _pv(C, x0) / x0
            else:
                R1, C1 = _pd(R), _pd(C); exp = (C1[1] - R1[1]) / (R1[0] - C1[0])
            exp = float(exp)
            if tp != 'opt' and not bold.endswith(' per unit'): return ('unit',)
        elif tp == 'expg':
            exp = d['P'] * d['r'] * _m.exp(d['r'] * d['t'])
            m = _re.search(r'≈ ([\d,.]+)$', bold); got = float(m.group(1).replace(',', '')) if m else None
            return True if got is not None and abs(got - exp) < 0.006 else (round(exp, 2),)
        else: return 'no solver'
        got = _num7(bold)
        return True if abs(got - exp) <= 1e-4 * max(1, abs(exp)) else (exp,)
    UP = {'graphs':['l7gr'], 'limit':['l7lm'], 'cont':['l7ct'], 'deriv':['l7df'], 'rules':['l7rl'], 'apps':['l7ap']}
    upp = []
    for tab, ids in UP.items(): upp += xb_check(pg, tab, ids, solve7)
    for tab in UP: pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(200); pg.screenshot(path=f'shots7/up_{tab}.png', full_page=True)
    print('upgrade problems', upp)
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="cont"]'); m.screenshot(path='shots7/m_cont.png', full_page=True)
    mob = []
    for tab, ids in UP.items(): mob += xb_mobile(m, tab, ids)
    print('mobile example overflow', mob)
    for tab in UP: m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(150); m.screenshot(path=f'shots7/m_up_{tab}.png', full_page=True)
    print('ERRORS', errs)
