import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json
exp = {'q1':2000,'q2':3.5,'q3':141,'q4':3,'q5':18,'q6':4,'q7':14,'q8':179/321,'q9':1024,'q10':324,'q11':-1/9,'q12':11,'q13':9,'q14':9,'q15':1,'q16':248832,'q17':3,'q18':2.5,'q19':3069,'q20':-1640,'q21':8,'q22':364/243,'q23':3280/81,'q24':49380,'q25':8638,'q26':6,'q27':4,'q28':1/3,'q29':18,'q30':40,'q31':38,'q32':50/9,'q33':1.5,'q34':31/90,'q35':469/990,'q36':0.5,'q37':390625,'q38':28774.4,'q39':2048000,'q40':117000,'q41':3640,'q42':180,'q43':170,'q44':560,'q45':250,'q46':128,'q47':70000}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto('file://' + _LABS + '/chapter-labs/Sequences_Series_Lab.html'); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250)
        pg.screenshot(path=f'shots6/{t}.png', full_page=True)
    # examples answers
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(round(ans[k],2), v) for k, v in exp.items() if abs(ans[k]-v) > max(0.011, abs(v)*0.0002)}
    print('examples', len(ans), 'mismatches', bad)
    # type each correct answer and check feedback
    fails = []
    for k in exp:
        pg.fill(f'#in-{k}', str(round(ans[k], 6))); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, fb))
    print('check fails', fails)
    pg.click('[data-ex="q34"] [data-exact="all"]'); print('steps c1:', pg.inner_text('[data-ex="q34"] ol.steps')[:300])
    # generators
    for t in ['ap','gp','mean','inf','app']:
        for _ in range(6): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.steps.length, isFinite(e.ans)])')
    print('generated', len(gen), 'non-finite', [g for g in gen if not g[3]])
    # quiz + which
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10):
        pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz end:', pg.inner_text('#quiz')[:80])
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(18): pg.click('.sqo >> nth=0'); pg.click('#sqNext')
    print('which end:', pg.inner_text('#sq')[:60])
    print('progress:', pg.inner_text('#prog'))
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
    # ----- independent Python solvers for the lab06 dropdown examples -----
    from fractions import Fraction as _Fr
    import math as _m
    def _F(x): return _Fr(x).limit_denominator(10 ** 6)
    def _nums(b):
        out = []
        for t in _re.findall(r'−?-?[\d,]*\d(?:\.\d+)?(?:/\d+)?', b):
            t = t.replace('−', '-').replace(',', '')
            out.append(_Fr(t) if '/' in t else _Fr(t))
        return out
    def solve6(xid, d, bold):
        tp = d['tp']; money = d.get('money') or tp == 'growth'
        if tp == 'detect':
            v = [_F(x) for x in d['seq']]; dif = [v[i + 1] - v[i] for i in range(len(v) - 1)]
            rat = [v[i + 1] / v[i] for i in range(len(v) - 1)] if all(x != 0 for x in v) else None
            isAP = len(set(dif)) == 1; isGP = rat is not None and len(set(rat)) == 1
            verdict = 'Both' if isAP and isGP else 'A.P.' if isAP else 'G.P.' if isGP else 'Neither'
            if d['ask'] == 'verdict': return True if bold == verdict else (verdict,)
            assert isAP or isGP, 'next/nth of a sequence that is neither'
            if d['ask'] == 'next': exp = [v[-1] + dif[0] if isAP else v[-1] * rat[0]]
            else: n = d['n']; exp = [v[0] + (n - 1) * dif[0] if isAP else v[0] * rat[0] ** (n - 1)]
        elif tp == 'apTerm': a, dd, n = _F(d['a']), _F(d['d']), d['n']; exp = [a + (n - 1) * dd]
        elif tp == 'apSum': a, dd, n = _F(d['a']), _F(d['d']), d['n']; exp = [_Fr(n, 2) * (2 * a + (n - 1) * dd)]
        elif tp == 'apInsert':
            a, b, k = _F(d['a']), _F(d['b']), d['k']; dd = (b - a) / (k + 1); means = [a + j * dd for j in range(1, k + 1)]
            exp = [means[d['ask'] - 1]] if d.get('ask') else [dd] + means
        elif tp == 'apThree':
            a = _Fr(d['S'], 3); dd = _m.sqrt((d['Q'] - 3 * a * a) / 2); exp = [a - dd, a, a + dd]
        elif tp == 'gpTerm': exp = [_F(d['a']) * _F(d['r']) ** (d['n'] - 1)]
        elif tp == 'gpPos':
            a, r, t = _F(d['a']), _F(d['r']), _F(d['t']); exp = [[n for n in range(1, 60) if a * r ** (n - 1) == t][0]]
        elif tp == 'gpSum':
            a, r, n = _F(d['a']), _F(d['r']), d['n']; exp = [sum(a * r ** j for j in range(n))]
        elif tp == 'gpSumN':
            a, r, S = _F(d['a']), _F(d['r']), _F(d['S']); exp = [[n for n in range(1, 60) if sum(a * r ** j for j in range(n)) == S][0]]
        elif tp == 'gm': exp = [_m.sqrt(d['a'] * d['b'])]
        elif tp == 'gpInsert':
            a, b, k = d['a'], d['b'], d['k']; r = (b / a) ** (1 / (k + 1)); exp = [r] + [a * r ** j for j in range(1, k + 1)]
        elif tp == 'amgm':
            A, G = d['A'], d['G']; s = _m.sqrt(A * A - G * G); exp = [A + s, A - s]; assert A - s > 0
        elif tp == 'threeGP':
            S, P = d['S'], d['P']; a = P ** (1 / 3); e = S / a - 1; q = (e + _m.sqrt(e * e - 4)) / 2; exp = [q, a / q, a, a * q]
        elif tp == 'sinf':
            a, r = _F(d['a']), _F(d['r'])
            if abs(r) >= 1: return True if bold == 'no finite sum' else ('no finite sum',)
            exp = [a / (1 - r)]
        elif tp == 'recur':
            L, K = len(d['lead']), len(d['rep']); exp = [_Fr(int(d['lead'] + d['rep']) - int(d['lead'] or '0'), 10 ** L * (10 ** K - 1))]
        elif tp == 'growth':
            f = 1 - _Fr(d['R'], 100) if d.get('dep') else 1 + _Fr(d['R'], 100); exp = [d['P'] * f ** d['n']]
        elif tp == 'bounce':
            h, f = _F(d['h']), _F(d['f']); exp = [h + 2 * h * f + 2 * h * f * f] if d.get('ask') == 'hit3' else [h * (1 + f) / (1 - f)]
        elif tp == 'repDigit': exp = [sum(d['dg'] * (10 ** k - 1) // 9 for k in range(1, d['n'] + 1))]
        else: return 'no solver'
        got = _nums(bold)
        if len(got) != len(exp): return ('count', [float(x) for x in exp])
        for g, e in zip(got, exp):
            tol = 0.0051 if money else 6e-5
            if abs(float(g) - float(e)) > tol + 1e-9 * abs(float(e)): return ([float(x) for x in exp],)
            if isinstance(e, _Fr) and not money and '/' in bold and abs(float(e) - float(g)) > 0: return ('not exact', [str(x) for x in exp])
        return True
    UP = {'detect':['l6dt'], 'ap':['l6ap'], 'gp':['l6gp'], 'means':['l6mn'], 'inf':['l6in']}
    upp = []
    for tab, ids in UP.items(): upp += xb_check(pg, tab, ids, solve6)
    for tab in UP: pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(200); pg.screenshot(path=f'shots6/up_{tab}.png', full_page=True)
    print('upgrade problems', upp)
    # mobile
    m = b.new_page(viewport={'width':390,'height':800}); m.goto('file://' + _LABS + '/chapter-labs/Sequences_Series_Lab.html')
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="means"]'); m.screenshot(path='shots6/m_means.png', full_page=True)
    mob = []
    for tab, ids in UP.items(): mob += xb_mobile(m, tab, ids)
    print('mobile example overflow', mob)
    for tab in UP: m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(150); m.screenshot(path=f'shots6/m_up_{tab}.png', full_page=True)
    print('ERRORS', errs)
