import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
"""Dropdown-example checks (2026-12-06 upgrade): every lab02 dropdown example (fixed + generated) is re-solved here in Python
(Fractions, datetime, brute-force seating) and compared with the bold answer of its last step; players and loads are exercised."""
import re, datetime
from fractions import Fraction
from itertools import permutations
from math import gcd
DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

def mix(num, den):
    g = gcd(num, den); num //= g; den //= g
    if den == 1: return str(num)
    w, r = divmod(num, den); return f'{w} {r}/{den}' if w else f'{r}/{den}'
def tclock(m):
    m %= 1440; h, mi = divmod(m, 60); return f'{(h + 11) % 12 + 1}:{mi:02d} {"am" if h < 12 else "pm"}'
def seat_ok(c, P, n, circ):
    t = c[0]; cw = lambda a, b: (a - b) % n
    adj = lambda a, b: (cw(P[a], P[b]) in (1, n - 1)) if circ else abs(P[a] - P[b]) == 1
    if t == 'pos': return P[c[1]] == c[2]
    if t == 'end': return P[c[1]] in (0, n - 1)
    if t == 'adj': return adj(c[1], c[2])
    if t == 'nadj': return not adj(c[1], c[2])
    if t == 'right': return P[c[1]] - P[c[2]] == c[3]
    if t == 'rightany': return P[c[1]] > P[c[2]]
    if t == 'between': return min(P[c[2]], P[c[3]]) < P[c[1]] < max(P[c[2]], P[c[3]])
    if t == 'cw': return cw(P[c[1]], P[c[2]]) == c[3]
    if t == 'opp': return cw(P[c[1]], P[c[2]]) * 2 == n
    raise ValueError(t)
def seat_solve(d):
    names, clues, circ = d['names'], d['clues'], d['circ']; n = len(names); out = []
    for perm in permutations(names):
        if circ and perm[0] != names[0]: continue
        P = {x: i for i, x in enumerate(perm)}
        if all(seat_ok(c, P, n, circ) for c in clues): out.append(list(perm))
    assert len(out) == 1, ('seating not unique', d['names'], len(out))
    s = out[0]; ask = d['ask']
    if ask[0] == 'at': return s[ask[1]], s
    i = s.index(ask[1])
    if ask[0] == 'opp': return s[(i + n // 2) % n], s
    nb = [s[(i + 1) % n], s[(i - 1) % n]] if circ else [x for x in (s[i - 1] if i else None, s[i + 1] if i + 1 < n else None) if x]
    return ' and '.join(sorted(nb, key=s.index)), s

F = lambda x: Fraction(str(x))
def solve(k, d):
    p = d.get('p') or {}
    if k == 'angle':
        raw = abs(Fraction(30 * (p['H'] % 12)) - Fraction(11, 2) * p['m']); return min(raw, 360 - raw)
    if k == 'timeAt':
        h30, A, nums = 30 * (p['H'] % 12), p['A'], []
        for kk in (A, -A, 360 - A, -(360 - A)):
            num = 2 * (h30 - kk)
            if 0 <= num < 660 and num not in nums: nums.append(num)
        return ('all', [mix(x, 11) for x in sorted(nums)])
    if k == 'shift': return Fraction(p['e'] - p['s'] - p['brk'], 60) * p['rate']
    if k == 'add': return tclock(p['s'] + p['add'])
    if k == 'dow': return DAYS[(datetime.date(p['Y'], p['M'], p['d']).weekday() + 1) % 7]
    if k == 'after': return DAYS[(p['day'] + p['n']) % 7]
    if k == 'tog': return 1 / sum(Fraction(x['s'], x['d']) for x in p['w'])
    if k == 'share': return p['pay'] * Fraction(1, p['a']) / (Fraction(1, p['a']) + Fraction(1, p['b']))
    if k == 'mdh': return Fraction(p['m1'] * p['h1'] * p['d1'], p['m2'] * p['h2'])
    if k == 'meet': return F(p['D']) / (F(p['a']) + F(p['b']))
    if k == 'avg': return 2 * F(p['a']) * F(p['b']) / (F(p['a']) + F(p['b']))
    if k == 'train':
        rel = p['v1'] + p['v2'] if p['dir'] == 'opp' else abs(p['v1'] - p['v2']); return (F(p['L1']) + F(p['L2'])) / (F(rel) * Fraction(5, 18))
    if k == 'seat': return seat_solve(d)[0]
    raise ValueError(k)

EXPB = {'k7': 160, 'k17': 22, 'k18': 44, 'k19': '65 5/11', 'k21': '56.55', 'k23': '9:45 am', 'k24': '3:55 pm',
        'c9': 110, 'c11': 40, 'c13': 'Saturday', 'c14': 1, 'c15': 'No', 'c16': 'Friday', 'c17': '20 October',
        'w2': 30, 'w3': 15, 'w5': 28, 'w6': 25, 'w7': Fraction(22, 3), 'w8': '45/4', 'w9': 17.5, 'w10': 56, 'w11': 285, 'w12': 15, 'w13': 6, 'w14': 10, 'w15': 40, 'w16': Fraction(30, 7), 'w17': 180,
        's1': 1.5, 's2': 1, 's3': 120, 's4': 28, 's5': 50, 's6': 12, 's7': 5, 's8': 480, 's9': 100, 's10': 81, 's11': '10 am', 's12': '4 : 3', 's15': 15,
        'p1': 'Kavya and Priya', 'p2': 'Rani', 'p3': 'Deccan', 'p4': 'Yellow', 'p5': 'R and U', 'p6': 'Director I', 'p7': 'Tuesday',
        'clc2': (datetime.date(2025, 10, 20) - datetime.date(2025, 8, 5)).days}
assert EXPB['clc2'] == 76 and DAYS[(datetime.date(2025, 3, 10).weekday() + 1) % 7] == 'Monday'

def bold(s):
    m = re.search(r'<b>(.*?)</b>', s); return m.group(1) if m else None
def txt(h): return re.sub(r'<[^>]+>', '', h).replace('−', '-').replace(',', '').replace('₹', '').strip()
def num(h):
    t = txt(h); m = re.search(r'(-?\d+)\s+(\d+)/(\d+)', t)
    if m: return int(m.group(1)) + Fraction(int(m.group(2)), int(m.group(3)))
    if '=' in t: t = t.split('=')[-1]
    m = re.search(r'-?\d+(?:\.\d+)?(?:/\d+)?', t.replace(' ', ''))
    return None if not m else Fraction(m.group(0)) if '/' in m.group(0) else float(m.group(0))
norm = lambda s: re.sub(r'\s', '', s.replace('−', '-')).lower()
def agree(e, b):
    if b is None: return False
    if isinstance(e, tuple): return all(norm(x) in norm(txt(b)) for x in e[1])
    if isinstance(e, str): return norm(e) in norm(txt(b))
    v = num(b)
    return v is not None and abs(float(v) - float(e)) <= (0.006 if abs(float(e)) >= 1 else 0.002 * max(abs(float(e)), 1e-6))

XB2 = {'ck': 'clock', 'cl': 'cal', 'wk': 'work', 'sd': 'sdt', 'st': 'seat'}
JS_ITEM = 'it => ({id: it.id || "", t: it.t, tag: it.tag, k: it.k, d: JSON.parse(JSON.stringify(it.d || {})), q: it.q, steps: it.steps, biz: it.biz || ""})'

def run(pg, errs, shots):
    probs, ui, counts = [], [], {}
    for pre, sec in XB2.items():
        pg.click(f'#tabs [data-tab="{sec}"]'); pg.wait_for_timeout(150); e0 = len(errs)
        for _ in range(10): pg.click(f'[data-xb="{pre}"] [data-xb-gen]'); pg.wait_for_timeout(10)
        its = pg.evaluate(f'xbItems("{pre}").map({JS_ITEM})'); tags = {}
        for i, it in enumerate(its):
            tags[it['tag']] = tags.get(it['tag'], 0) + 1
            if not it['steps'] or 'Answer:' not in it['steps'][-1]: ui.append(('last step is not an Answer', pre, it['t']))
            if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce example without biz', pre, it['t']))
            if re.search(r'undefined|NaN|Infinity|null|\[object', (it['q'] or '') + ''.join(it['steps']) + (it['t'] or '')): ui.append(('bad text', pre, it['t']))
            try:
                exp = EXPB[it['id']] if it['id'] in EXPB else solve(it['k'], it['d'])
                if it['k'] == 'seat' and seat_solve(it['d'])[1] != it['d']['sol']: probs.append((pre, it['t'], 'lab solution differs'))
            except Exception as ex: probs.append((pre, it['t'], 'solver', str(ex)[:100])); continue
            if 'ph' in it['d']:
                fill = sum(ph['t'] * sum(x[1] for x in ph['parts']) for ph in it['d']['ph'])
                if abs(fill - 1) > 1e-9: probs.append((pre, it['id'] or it['t'], 'work stages do not add up to one job', fill))
            b = bold(it['steps'][-1])
            if not agree(exp, b): probs.append((pre, it['id'] or it['t'], 'expected', str(exp), 'shown', b))
            if it['tag'] != 'New' or i % 4 == 0:
                pg.select_option(f'[data-xb="{pre}"] select', str(i))
                try: pg.evaluate(f'[0, 0.13, 0.5, 0.77, 1].forEach(t => PLAY["{pre}"].frame(t))')
                except Exception as ex: ui.append(('animation error', pre, it['t'], str(ex)[:120]))
        counts[pre] = tags
        if len(errs) > e0: ui.append(('example errors', pre, errs[e0:e0 + 3]))
        fixed = sum(v for k, v in tags.items() if k != 'New')
        if fixed < 10 or tags.get('New', 0) < 50 or not tags.get('Commerce') or not tags.get('Exam'): ui.append(('example counts', pre, tags))
        if pg.evaluate('document.querySelectorAll(".bizcard").length') < 2: ui.append(('commerce cards', pre))
        pg.select_option(f'[data-xb="{pre}"] select', '0'); pg.wait_for_timeout(50)
        pg.click(f'[data-xb="{pre}"] [data-xb-step]'); a = pg.inner_text(f'[data-xb="{pre}"] .xb-n')
        if not a.startswith('1 /'): ui.append(('reveal next step', pre, a))
        pg.click(f'[data-xb="{pre}"] [data-xb-all]'); n = pg.inner_text(f'[data-xb="{pre}"] .xb-n'); x, rest = n.split(' / ')
        if x != rest.split(' ')[0]: ui.append(('show all steps', pre, n))
        pg.evaluate(f'PLAY["{pre}"].t = 0; PLAY["{pre}"].secs = 0.3'); pg.click(f'[data-play="{pre}"]'); pg.wait_for_timeout(900)
        if pg.evaluate(f'PLAY["{pre}"].t') < 1 or 'Replay' not in pg.inner_text(f'[data-play="{pre}"]'): ui.append(('play did not reach t = 1', pre))
        for v in ['0', '500', '1000']:
            pg.evaluate(f'(() => {{ const s = document.querySelector(\'[data-scrub="{pre}"]\'); s.value = "{v}"; s.dispatchEvent(new Event("input")); }})()')
        if len(errs) > e0: ui.append(('player errors', pre, errs[e0:e0 + 3]))
        pg.screenshot(path=f'{shots}/up_{sec}.png', full_page=True)
    return probs, ui, counts

import math
exp = {'k1':127.5,'k2':10,'k3':37.5,'k4':45,'k5':15,'k6':130,'k7':160,'k17':22,'k18':44,'k19':720/11,'k20':52.5,'k21':18*math.pi,'c9':110,'c11':40,'c14':1,'c17':20,
 'w1':20/9,'w2':30,'w3':15,'w4':20/3,'w5':28,'w6':25,'w7':22/3,'w8':45/4,'w9':17.5,'w10':56,'w11':285,'w12':15,'w13':6,'w14':10,'w15':40,'w16':30/7,'w17':180,'w18':12,'w19':18,'w20':7.2,
 's1':1.5,'s2':1,'s3':120,'s4':28,'s5':50,'s6':12,'s7':5,'s8':480,'s9':100,'s10':81,'s12':4/3,'s13':70,'s14':2,'s15':15,'s16':48,'s17':30}
typed = {'k8':'25 5/11','k9':'16 4/11','k10':'32 8/11','k11':'10 10/11','k12':'15 9/11','k13':'43 7/11','k14':'43 7/11','k15':'26 2/11','k16':'24','k22':'5 5/11','k23':'9:45 am','k24':'3:55 pm',
 'c1':'Friday','c2':'Sat','c3':'Saturday','c4':'Monday','c5':'Saturday','c6':'Thursday','c7':'Saturday','c8':'Monday','c10':'Monday','c12':'Sunday','c13':'Saturday','c15':'no','c16':'Friday',
 's11':'10 am','p1':'Kavya, Priya','p2':'Rani','p3':'Deccan','p4':'Yellow','p5':'R and U','p6':'Director I','p7':'Tuesday','k19':'65 5/11'}
alt = {'k8':'18 2/11','k12':'16 10/11','k13':'10 10/11','k15':'17 5/11','k16':'30 6/11','k8b':'280/11'}
wrong = {'k8':'25','k1':'120','c1':'Thursday','c4':'Sunday','p1':'Priya, Diya','c15':'yes','k24':'4:55 pm','w1':'9','s16':'75','k13':'43','p6':'Director II'}
URL = 'file://' + _LABS + '/chapter-labs/Daily_Life_Maths_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots2/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-6*max(1,abs(v))}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        val = typed.get(k) or (str(round(ans[k], 4)) if ans[k] is not None else None)
        if val is None: fails.append((k, 'NO TYPED', pg.evaluate(f'EXS["{k}"].ansText'))); continue
        fb = chk(k, val)
        if not fb.startswith('✓'): fails.append((k, val, fb[:60]))
    for k, v in alt.items():
        kk = k.rstrip('b'); fb = chk(kk, v)
        if not fb.startswith('✓'): fails.append(('alt', kk, v, fb[:50]))
    print('check fails', fails)
    wf = [k for k, v in wrong.items() if chk(k, v).startswith('✓')]
    print('wrong accepted', wf)
    print('dow vs JS:', pg.evaluate('''(() => { let bad = 0; for (let i = 0; i < 3000; i++){ const Y = 1 + Math.floor(Math.random()*3000), M = 1 + Math.floor(Math.random()*12), d = 1 + Math.floor(Math.random()*mDays(Y)[M-1]); if (dowSteps(d,M,Y).code !== jsDow(d,M,Y)) bad++; } return bad; })()'''))
    print('angle solver self-check:', pg.evaluate('''(() => { let bad = 0; for (let H = 1; H <= 12; H++) for (let A = 0; A <= 180; A++) timesForAngle(H, A).forEach(s => { if (Math.abs(clockAngle(H, s.num/11) - A) > 1e-9) bad++; }); return bad; })()'''))
    print('puzzle solutions:', pg.evaluate('''(() => PZ.map(pz => { const n = pz.names.length; cwN = n; let cnt = 0; const perm = (arr, l) => { if (l === n){ const P = {}; arr.forEach((x, i) => P[x] = i); if (pz.kind === 'circle' && P[pz.names[0]] !== 0) return; if (pz.clues.every(c => c[2](P))) cnt++; return; } for (let i = l; i < n; i++){ [arr[l], arr[i]] = [arr[i], arr[l]]; perm(arr, l + 1); [arr[l], arr[i]] = [arr[i], arr[l]]; } }; perm(pz.names.slice(), 0); const P = {}; pz.sol.forEach((x, i) => P[x] = i); return [pz.id, cnt, pz.clues.every(c => c[2](P))]; }))()'''))
    for t in ['clock','cal','work','sdt']:
        for _ in range(10): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'bad', [g for g in gen if g[1] is None and g[0] not in ('clock','cal')], [g for g in gen if 'NaN' in str(g[3]) or 'undefined' in str(g[3]) or 'Infinity' in str(g[3])])
    import random
    for g in random.sample(gen, 10): print('  ', g[0], '|', g[2][:85], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]')
    for i in range(15): pg.click('.wo >> nth=0'); pg.click('#wNext')
    pg.click('#tabs [data-tab="seat"]'); pg.click('#pzSol'); print('  seat:', pg.inner_text('#pzBox .tip')[:80])
    pg.click('[data-pz="4"]'); pg.click('#pzSol'); print('  circle:', pg.inner_text('#pzBox .tip')[:80]); pg.screenshot(path='shots2/seat_circle.png', full_page=True)
    pg.click('[data-seat="0"]'); pg.click('[data-seat="1"]'); pg.click('[data-nm="T"]'); pg.click('[data-seat="1"]'); pg.click('[data-seat="0"]'); print('  swapped clues:', pg.inner_text('#pzBox ul').replace('\n',' | '))
    pg.click('#tabs [data-tab="clock"]'); pg.click('[data-a="90"]'); print('  rv:', pg.inner_text('#rvOut').replace('\n',' | ')[:200]); pg.click('[data-see] >> nth=1'); print('  ck:', pg.inner_text('#ckOut').split('\n')[-1])
    pg.click('#tabs [data-tab="work"]'); pg.click('[data-wp="Pipe + leak (6, 9)"]'); print('  work:', pg.inner_text('#wkSteps').split('\n')[-1])
    pg.click('#tabs [data-tab="sdt"]'); pg.select_option('#mvMode', 'chase'); pg.fill('#mvT', '1') if False else None; print('  sdt:', pg.inner_text('#mvOut').replace('\n',' ')[:160])
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    probs, ui, counts = run(pg, errs, 'shots2')
    print('dropdown examples', counts)
    print('example problems', probs)
    print('ui problems', ui)
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="seat"]'); m.click('[data-pz="4"]'); m.click('#pzSol'); m.screenshot(path='shots2/m_seat.png', full_page=True)
    for t in ['clock', 'cal', 'work', 'sdt', 'seat']:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200); m.screenshot(path=f'shots2/m_{t}.png', full_page=True)
    print('ERRORS', errs)
