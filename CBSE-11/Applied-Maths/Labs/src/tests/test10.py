import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json

# ================= upgrade 2026-12-06: independent Python answers for the example dropdowns =================
import re, html as _html
from fractions import Fraction as Fr
from collections import Counter
from math import sqrt
XB_TABS = {'table':['ds', 'pk', 'rc'], 'ls':['rg'], 'lines':['ln']}
def close(a, b, rel): a, b = float(a), float(b); return abs(a - b) <= rel * max(1.0, abs(b)) or abs(a - b) <= 1e-12
Q = lambda x: Fr(str(x))
def mean_(a): return sum(Q(x) for x in a) / len(a)
def pvar(a): m = mean_(a); return sum((Q(x) - m) ** 2 for x in a) / len(a)
def med(a): s = sorted(Q(x) for x in a); n = len(s); return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2
def at_pos(s, p):  # value at position p (1-based) by straight-line interpolation between neighbours
    i = int(p); f = p - i; return s[i - 1] if f == 0 else s[i - 1] + f * (s[i] - s[i - 1])
def avg_ranks(a):  # rank 1 = largest; tied values share the mean of their places
    s = sorted(a, reverse=True); return [Fr(2 * s.index(v) + 1 + s.count(v), 2) for v in a]
def cov_parts(X, Y):
    mx, my = mean_(X), mean_(Y); Sxy = sum((Q(x) - mx) * (Q(y) - my) for x, y in zip(X, Y)); Sxx = sum((Q(x) - mx) ** 2 for x in X); Syy = sum((Q(y) - my) ** 2 for y in Y)
    return mx, my, Sxy, Sxx, Syy
def solve(kind, p):
    """answer of a dropdown item from its parameters (written independently of the lab's templates)"""
    if kind == 'sdU': v = pvar(p['xs']); return v if p.get('ask') == 'var' else sqrt(v)
    if kind == 'mdU': c = mean_(p['xs']) if p['about'] == 'mean' else med(p['xs']); return sum(abs(Q(x) - c) for x in p['xs']) / len(p['xs'])
    if kind == 'qdU': s = sorted(Q(x) for x in p['xs']); n = len(s); return (at_pos(s, Fr(3 * (n + 1), 4)) - at_pos(s, Fr(n + 1, 4))) / 2
    if kind == 'sdG':
        f = [Q(x) for x in p['f']]; m = [Q(x) for x in p['mids']]; N = sum(f); mu = sum(a * b for a, b in zip(f, m)) / N
        return sqrt(sum(a * (b - mu) ** 2 for a, b in zip(f, m)) / N)
    if kind == 'pear': _, _, Sxy, Sxx, Syy = cov_parts(p['X'], p['Y']); return float(Sxy) / sqrt(Sxx * Syy)
    if kind == 'spear':
        X, Y = p['X'], p['Y']; n = len(X); RX, RY = ([Q(v) for v in X], [Q(v) for v in Y]) if p.get('given') else (avg_ranks(X), avg_ranks(Y)); D2 = sum((a - b) ** 2 for a, b in zip(RX, RY))
        CF = sum(Fr(m ** 3 - m, 12) for c in (Counter(X), Counter(Y)) for m in c.values() if m > 1)
        return 1 - 6 * (D2 + CF) / (n * (n * n - 1))
    if kind == 'regData':
        mx, my, Sxy, Sxx, Syy = cov_parts(p['X'], p['Y']); byx, bxy = Sxy / Sxx, Sxy / Syy; e = p.get('est')
        if e and e.get('x') is not None: return my + byx * (Q(e['x']) - mx)
        if e and e.get('y') is not None: return mx + bxy * (Q(e['y']) - my)
        return bxy if p.get('ask') == 'bxy' else byx
    if kind == 'regSig':
        sx = Q(p['sx']) if p.get('sx') is not None else sqrt(Q(p['vx'])); sy = Q(p['sy']) if p.get('sy') is not None else sqrt(Q(p['vy'])); r = Q(p['r'])
        if p['given'] == 'x': return float(Q(p['my'])) + float(r) * float(sy) / float(sx) * float(Q(p['val']) - Q(p['mx']))
        return float(Q(p['mx'])) + float(r) * float(sx) / float(sy) * float(Q(p['val']) - Q(p['my']))
    if kind == 'lines':
        (a1, b1, c1), (a2, b2, c2) = [[Q(v) for v in L] for L in (p['L1'], p['L2'])]; det = a1 * b2 - a2 * b1
        mx, my = (c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det
        byx, bxy = -a1 / b1, -b2 / a2
        if byx * bxy > 1: byx, bxy = -a2 / b2, -b1 / a1
        assert byx * bxy <= 1 and byx * bxy > 0
        r = (1 if byx > 0 else -1) * sqrt(byx * bxy); ask = p.get('ask', 'r')
        if ask == 'mx': return mx
        if ask == 'my': return my
        if ask == 'sy': return float(byx) * sqrt(Q(p['varx'])) / r
        return r
    if kind == 'prRank': return Fr(p['N'] - p['R'], 1) * 100 / p['N'] + Fr(50, p['N'])
    if kind == 'prTie': xs = p['xs']; return (sum(1 for x in xs if x < p['v']) + Fr(sum(1 for x in xs if x == p['v']), 2)) / len(xs) * 100
    if kind == 'prGrp': return Fr(100) / p['N'] * (Q(p['cf']) + (Q(p['v']) - Q(p['l'])) / Q(p['h']) * Q(p['f']))
    return None  # 'custom': checked against exp10.json (book) or EXPX (by title)
# CYP 11.2 Q3: three judges rank 10 singers (ranks used as given). Book key: 2 & 3 agree most (0.842), 1 & 3 least (0.47)
JUDGES = {1:[9, 1, 10, 4, 3, 8, 5, 2, 7, 6], 2:[9, 3, 7, 5, 1, 6, 2, 4, 10, 8], 3:[6, 3, 8, 7, 2, 4, 1, 5, 9, 10]}
_js = {(a, b):1 - Fr(6 * sum((x - y) ** 2 for x, y in zip(JUDGES[a], JUDGES[b])), 990) for a, b in ((1, 2), (1, 3), (2, 3))}
assert max(_js, key=_js.get) == (2, 3) and min(_js, key=_js.get) == (1, 3) and round(float(_js[(2, 3)]), 3) == 0.842 and round(float(_js[(1, 3)]), 2) == 0.47
# values of the custom (non-template) dropdown items that are not EX10 examples, by title
EXPX = {
  'ds':{'Two shares: CV of share B':Fr(75, 10) / 15 * 100, 'Variance of the first 20 natural numbers':pvar(range(1, 21)), 'SD after "add 4, then double"':2 * 6},
  'pk':{},
  'rc':{**{f'CYP 11.2 Q3 · Judges {a} and {b} (ranks given)':1 - Fr(6 * sum((x - y) ** 2 for x, y in zip(JUDGES[a], JUDGES[b])), 10 * 99) for a, b in ((1, 2), (1, 3), (2, 3))},
        'r = 0.6: how much is explained?':Fr(6, 10) ** 2 * 100, 'rₛ from Σd² = 30, n = 10':1 - Fr(6 * 30, 10 * 99)},
  'rg':{'CYP 12.1 Q2 · capital and profit, b_yx':Fr(9, 10) * 8 / 5,
        'CYP 12.1 Q3 · impossible data (book slip)':Fr(10 * 82 - 0 * 48, 10 * 112 - 0 ** 2),
        'CYP 12.1 Q4 · correct b_xy after copying errors':(lambda SY2, SXY, SX, SY: Fr(25 * SXY - SX * SY, 25 * SY2 - SY ** 2))(460 - 14 ** 2 - 6 ** 2 + 12 ** 2 + 8 ** 2, 508 - 6 * 14 - 8 * 6 + 8 * 12 + 6 * 8, 125 - 6 - 8 + 8 + 6, 100 - 14 - 6 + 12 + 8),
        'CYP 12.1 Q5 · b_xy from deviation sums':Fr(24, 44), 'CYP 12.1 Q6 · b_xy from totals':Fr(10 * 350 - 50 * 60, 10 * 420 - 60 ** 2),
        'r from b_yx = 0.8 and b_xy = 0.45':sqrt(Fr(8, 10) * Fr(45, 100)), 'ȳ from the line y = 3 + 0.5x and x̄ = 10':3 + Fr(1, 2) * 10},
  'ln':{},
}
# CYP 12.1 Q3: the totals are impossible (n·Σdy² − (Σdy)² < 0), which is what the item says
assert 10 * 97 - 48 ** 2 < 0
def ints(q): return [int(x) for x in re.findall(r'\d+', _html.unescape(re.sub(r'<[^>]+>', ' ', q)))]
def inq(kind, p, q):
    nums = ints(q)
    need = {'sdU':p.get('xs'), 'mdU':p.get('xs'), 'qdU':p.get('xs'), 'sdG':p.get('f'), 'pear':(p.get('X') or []) + (p.get('Y') or []), 'spear':(p.get('X') or []) + (p.get('Y') or []),
            'regData':(p.get('X') or []) + (p.get('Y') or []), 'regSig':[p.get('mx'), p.get('my'), p.get('val'), p.get('sx'), p.get('sy')],
            'prRank':[p.get('N'), p.get('R')], 'prTie':(p.get('xs') or []) + [p.get('v')], 'prGrp':[p.get('N'), p.get('cf'), p.get('f'), p.get('l'), p.get('v')],
            'lines':[abs(v) for v in (p.get('L1') or []) + (p.get('L2') or []) if abs(v) != 1]}.get(kind, [])
    return all(x is None or abs(x) in nums for x in need)
def bold(h):
    b = re.findall(r'<b>(.*?)</b>', h)
    if not b: return None
    t = _html.unescape(re.sub(r'<[^>]+>', '', b[-1])).replace('−', '-').replace(',', '')
    if ';' in t: t = t.split(';')[-1]
    if '=' in t: t = t.split('=')[-1]
    m = re.search(r'-?\d*\.?\d+(?:/\d+)?', t)
    if not m: return None
    return Fr(m.group(0)) if '/' in m.group(0) else float(m.group(0))
def bold_ok(bv, e): return bv is not None and abs(float(bv) - float(e)) <= 0.00501 + 1e-9 * abs(float(e))
exp = json.load(open(_os.path.join(_os.path.dirname(__file__), 'exp10.json')))
typed = {}
wrong = {'c1':'0.5','g9':'150','l5':'0.866','s12':'15'}
URL = 'file://' + _LABS + '/chapter-labs/Dispersion_Correlation_Regression_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots10/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans[k] is None or abs(ans[k]-v) > max(1e-6, abs(v)*1e-4)}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('p'): continue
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
    for t in ['disp','pr','corr','reg','lines']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(8): pg.click('.two >> nth=0'); pg.click('#twNext')
    print('which:', pg.inner_text('#tw')[:30])
    pg.click('#tabs [data-tab="table"]'); pg.wait_for_timeout(200)
    for mode in ['sd','sdg','pear','spear']:
        pg.click(f'[data-ttm="{mode}"]'); pg.wait_for_timeout(100)
        n = pg.eval_on_selector_all('[data-ttp]', 'b => b.length')
        for i in range(n):
            pg.click(f'[data-ttp] >> nth={i}'); pg.wait_for_timeout(50)
            pg.click('#ttAll'); pg.click('#ttCheck')
            fb = pg.inner_text('#ttFb')
            if not fb.startswith('✓'): print('  table FAIL', mode, i, fb)
        pg.fill('.ttc >> nth=0', '999'); pg.click('#ttCheck'); print('  wrong cell ->', pg.inner_text('#ttFb')[:40])
    print('  fin:', pg.inner_text('#ttFin')[:200].replace('\n',' '))
    pg.click('#tabs [data-tab="lines"]')
    for i in range(6):
        pg.click(f'[data-lp] >> nth={i}'); pg.wait_for_timeout(60)
        t = pg.inner_text('#lOut'); print('  lines', i, t.strip().split('\n')[-1][:90])
    pg.click('#tabs [data-tab="ls"]'); pg.click('#lsSnap'); print('  LS:', pg.inner_text('#lsOut .stats-row').replace('\n',' ')[:140])
    pg.select_option('#lsS', 'r'); pg.click('#lsSnap'); pg.check('#lsBoth'); pg.screenshot(path='shots10/ls_r.png', full_page=True)
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="table"]'); m.screenshot(path='shots10/m_table.png', full_page=True)
    # ================= upgrade 2026-12-06: scenes + example dropdowns + commerce cards =================
    xb_bad, xb_gen_bad, scene_bad, ui_bad, biz_bad, play_bad = [], [], [], [], [], []
    tagcount = {}
    for tab, ids in XB_TABS.items():
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(200)
        nb = pg.evaluate("document.querySelectorAll('#main .bizcard').length")
        if nb < 2: biz_bad.append((tab, nb))
        for xid in ids:
            for _ in range(10): pg.click(f'[data-xb="{xid}"] [data-xb-gen]'); pg.wait_for_timeout(20)
            items = pg.evaluate(f'''() => {{ const el = document.querySelector('[data-xb="{xid}"]'), id = "{xid}", out = [];
                for (let i = 0; i < xbItems(id).length; i++) {{ XB[id]._i = i; xbShow(el); PLAY[id].on = false; PLAY[id].frame(1); const it = xbItems(id)[i];
                  out.push({{t:it.t, tag:it.tag, kind:it.kind, p:it.p, ex:it.ex || null, ans:it.ans, q:it.q, last:it.steps[it.steps.length - 1], nsteps:it.steps.length,
                            scene:SC10[id].val, hasS:!!it.s, shown:el.querySelector('.xb-q').textContent.length > 10}}); }}
                XB[id]._i = 0; xbShow(el); return out; }}''')
            fixed = [it for it in items if it['tag'] != 'New']; gen = [it for it in items if it['tag'] == 'New']
            for it in fixed: tagcount[(xid, it['tag'])] = tagcount.get((xid, it['tag']), 0) + 1
            if len(fixed) < 10: xb_bad.append((xid, 'only %d fixed items' % len(fixed)))
            if len(gen) < 50: xb_bad.append((xid, 'only %d generated' % len(gen)))
            titles = [it['t'] for it in fixed]
            for t in set(titles):
                if titles.count(t) > 1: xb_bad.append((xid, 'duplicate title', t))
            for it in fixed:
                s = solve(it['kind'], it['p'])
                e = exp[it['ex']] if it['ex'] else EXPX[xid].get(it['t'], s)
                if e is None: xb_bad.append((xid, 'no expected value for', it['t'])); continue
                if it['ans'] is None or not close(it['ans'], e, 1e-9): xb_bad.append((xid, it['t'], 'ans', it['ans'], float(e)))
                if s is not None and not close(s, e, 1e-9): xb_bad.append((xid, it['t'], 'solver', float(s), float(e)))
                if not bold_ok(bold(it['last']), e): xb_bad.append((xid, it['t'], 'bold', it['last'][-70:], float(e)))
            for it in gen:
                s = solve(it['kind'], it['p'])
                if s is None or it['ans'] is None or not close(it['ans'], s, 1e-9): xb_gen_bad.append((xid, it['kind'], it['q'][:80], it['ans'], s)); continue
                if not bold_ok(bold(it['last']), s): xb_gen_bad.append((xid, 'bold', it['last'][-60:], float(s)))
                if not inq(it['kind'], it['p'], it['q']): xb_gen_bad.append((xid, 'numbers not in question', it['kind'], it['p'], it['q'][:90]))
            for it in items:
                if not it['hasS'] or not it['shown'] or it['nsteps'] < 2: scene_bad.append((xid, it['t'], 'no scene/question/steps'))
                elif it['scene'] is None or not close(it['scene'], it['ans'], 1e-9): scene_bad.append((xid, it['t'], 'scene', it['scene'], it['ans']))
            # UI: choose via the select, reveal one step, show all, next arrow
            pg.select_option(f'[data-xb="{xid}"] select', '1'); pg.wait_for_timeout(60)
            pg.click(f'[data-xb="{xid}"] [data-xb-step]')
            if pg.inner_text(f'[data-xb="{xid}"] .xb-n').split(' ')[0] != '1': ui_bad.append((xid, 'reveal next step'))
            pg.click(f'[data-xb="{xid}"] [data-xb-all]'); n = pg.inner_text(f'[data-xb="{xid}"] .xb-n').split(' ')
            if n[0] != n[2]: ui_bad.append((xid, 'show full solution', n))
            pg.click(f'[data-xb="{xid}"] [data-xb-mv="1"]'); pg.wait_for_timeout(40)
            if pg.evaluate(f'XB["{xid}"]._i') != 2: ui_bad.append((xid, 'next arrow'))
            # player: play advances, scrub 0 / 0.5 / 1 without errors, full play reaches t = 1
            ne = len(errs)
            pg.evaluate(f'PLAY["{xid}"].t = 0'); pg.click(f'[data-play="{xid}"]'); pg.wait_for_timeout(700)
            t1 = pg.evaluate(f'PLAY["{xid}"].t')
            if not (0 < t1 <= 1): play_bad.append((xid, 'play did not advance', t1))
            for v in ['0', '500', '1000']:
                pg.evaluate(f'''(() => {{ const r = document.querySelector('[data-scrub="{xid}"]'); r.value = "{v}"; r.dispatchEvent(new Event('input')); }})()''')
                if abs(pg.evaluate(f'PLAY["{xid}"].t') - int(v) / 1000) > 1e-9: play_bad.append((xid, 'scrub', v))
            pg.evaluate(f'PLAY["{xid}"].on = false; PLAY["{xid}"].t = 0'); pg.click(f'[data-play="{xid}"]'); pg.wait_for_timeout(8000)
            if pg.evaluate(f'PLAY["{xid}"].t') < 1: play_bad.append((xid, 'did not reach t = 1'))
            if len(errs) > ne: play_bad.append((xid, 'errors while playing', errs[ne:]))
        pg.screenshot(path=f'shots10/{tab}_upgraded.png', full_page=True)
    print('xbox fixed items by tag', {f'{k[0]}:{k[1]}': v for k, v in sorted(tagcount.items())})
    print('xbox mismatches', xb_bad)
    print('generated mismatches', xb_gen_bad[:12], len(xb_gen_bad))
    print('scene mismatches', scene_bad)
    print('xbox ui fails', ui_bad)
    print('player fails', play_bad)
    print('bizcard fails', biz_bad)
    # 390 px: every tab, every example loaded
    m2 = b.new_page(viewport={'width':390,'height':800}); m2.on('pageerror', lambda e: errs.append(str(e))); m2.goto(URL)
    mob = []
    for tab in XB_TABS:
        m2.click(f'#tabs [data-tab="{tab}"]'); m2.wait_for_timeout(150)
        w = m2.evaluate('''() => { let worst = 0; for (const el of $$('[data-xb]')) { const id = el.dataset.xb, n = xbItems(id).length;
            for (let i = 0; i < n; i++) { XB[id]._i = i; xbShow(el); PLAY[id].on = false; PLAY[id].frame(1); worst = Math.max(worst, document.documentElement.scrollWidth - innerWidth); }
            XB[id]._i = 0; xbShow(el); } return worst; }''')
        if w > 2: mob.append((tab, w))
        m2.screenshot(path=f'shots10/m_{tab}_upgraded.png', full_page=True)
    print('mobile overflow (examples)', mob)
    print('ERRORS', errs)
