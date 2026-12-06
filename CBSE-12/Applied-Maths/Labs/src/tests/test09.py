"""Class XII Ch 9 lab (xii09): expected answers computed here in Python, independently of the lab's JavaScript.
Money is checked to the paisa; the book's real key errors are in `wrong` (they must be rejected), its pure table rounding in `alt`."""
import os as _os, math, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii09'; _os.makedirs(SH, exist_ok=True)

def s_(n, i): return ((1 + i) ** n - 1) / i
def a_(n, i): return (1 - (1 + i) ** -n) / i
def r2(x): return math.floor(x * 100 + 0.5) / 100
def bond(F, c, m, t, y, red=100): i = y / 100 / m; n = m * t; return F * c / 100 / m * a_(n, i) + F * red / 100 * (1 + i) ** -n
def ytm(F, c, m, t, P):
    lo, hi = 1e-7, 2.0
    for _ in range(200):
        md = (lo + hi) / 2
        if bond(F, c, m, t, md * 100 * m) > P: lo = md
        else: hi = md
    return (lo + hi) / 2 * m * 100
def emi(L, r, t): i = r / 1200; n = round(12 * t); return L * i / (1 - (1 + i) ** -n)
def sink(A, r, m, t, due=False): i = r / 100 / m; return A / (s_(m * t, i) * ((1 + i) if due else 1))
def cagr(SV, EV, n): return ((EV / SV) ** (1 / n) - 1) * 100
def slm(cost, S, n): return (cost - S) / n

exp = {'pe1':60 / 0.02, 'pe2':600 / 0.015, 'pe3':450 / 20000 * 2 * 100, 'pe4':2500 + 2500 / 0.03, 'pe5':40000 * 0.03, 'pe6':80 / 0.02, 'pe7':1800 / 0.0125, 'pe8':300 / 24000 * 4 * 100,
 'pe9':780 + 780 / 0.06, 'pe10':36000 * 0.03, 'pe11':12000 + 12000 / 0.06, 'pe12':4500 / 0.04,
 'sf1':sink(100000, 18, 1, 4), 'sf2':sink(52000 - 4000, 7, 1, 10), 'sf3':sink(100000, 12, 1, 10, True), 'sf4':sink(20000, 6, 4, 10), 'sf5':sink(100000, 4, 1, 25), 'sf6':sink(95000, 5, 1, 12), 'sf7':sink(45000, 8, 4, 10),
 'sf8':sink(1000000, 8, 2, 5), 'sf9':2000 * s_(8, 0.02),
 'bo1':bond(600, 8, 2, 5, 8), 'bo2':bond(2000, 8, 1, 10, 10, 105), 'bo3':bond(2000, 10, 1, 5, 11), 'bo4':bond(1000, 10, 1, 15, 8), 'bo5':bond(1000, 8, 1, 12, 10, 115), 'bo6':bond(100000, 12, 2, 5, 6.75),
 'bo7':ytm(1000, 5, 2, 10, 950), 'bo8':bond(1000, 11, 1, 10, 8), 'bo9':bond(1000, 10, 1, 5, 11), 'bo10':bond(5000, 6, 2, 4, 8), 'bo11':90 / 900 * 100, 'bo12':ytm(1000, 8, 1, 3, 950),
 'em1':(200000 + 200000 * 0.1 * 5) / 60, 'em2':emi(800000, 9, 25), 'em3':300 * r2(emi(800000, 9, 25)) - 800000,
 'em4':1000000 - 12668 * a_(108, 0.0075), 'em5':12 * 12668 - (1000000 - 12668 * a_(108, 0.0075)), 'em6':(500000 + 500000 * 0.08 * 6) / 72,
 'em7':emi(300000, 7, 4), 'em8':emi(600000, 9, 5), 'em9':emi(150000, 12, 10), 'em10':120 * r2(emi(150000, 12, 10)) - 150000, 'em11':emi(950000, 9, 20), 'em12':240 * r2(emi(950000, 9, 20)) - 950000,
 'em13':r2(emi(500000, 9, 10)) * a_(84, 0.0075), 'em14':0.01 * (30000 * 1.01 - emi(30000, 12, 0.5)),
 'cg1':cagr(10000, 60000, 4), 'cg2':cagr(53000, 105000, 4), 'cg3':round(math.log(25000 / 15000) / math.log(1.0888)), 'cg4':cagr(5000, 25000, 4), 'cg5':cagr(2000, 18000, 3), 'cg6':cagr(300000, 450000, 3),
 'cg7':20000 * 1.1184 ** 5, 'cg8':round(math.log(1.5) / math.log(1.2247)), 'cg9':cagr(10000, 10000 * 1.5 * 0.5, 2), 'cg10':4000000 * 1.12 ** 3,
 'dp1':slm(45000, 5000, 10), 'dp2':slm(30000, 4000, 4), 'dp3':30000 - 3 * slm(30000, 4000, 4), 'dp4':slm(30000, 4000, 13), 'dp5':slm(15000, 3000, 5), 'dp6':slm(800000, 40000, 5), 'dp7':slm(800000, 40000, 5) / 800000 * 100,
 'dp8':slm(21000, 1000, 10), 'dp9':slm(330000, 30000, 4), 'dp10':330000 - 4 * slm(330000, 30000, 4), 'dp11':slm(200000, 8000, 8) * 6 / 12, 'dp12':(60000 - 6000) / 4500,
 'ef1':((10 / 9) ** 2 - 1) * 100, 'ef2':(1.02 ** 4 - 1) * 100, 'ef4':(1.03 ** 2 - 1) * 100, 'ef5':(1.015 ** 4 - 1) * 100, 'ef6':(math.exp(0.06) - 1) * 100, 'ef7':(1.0125 ** 4 - 1) * 100, 'ef9':(1.02 ** 4 - 1) * 100,
 'ef10':12000 * 1.05 ** 12, 'st1':0.90 * 7200, 'st2':1.04 * 4500, 'st3':0.85 * 6400, 'st5':96 * (10 - 0.75 + 0.25), 'st7':1.075 * 3200, 'st8':0.9575 * 2440, 'st11':25 * 0.09 / 0.10,
 'dd2':50000 * 0.92 ** 7 - 50000 * 0.92 ** 8, 'dd3':50000 * 0.92 ** 10, 'dd5':40000 * 0.9 ** 15, 'dd6':5000 * 0.95 ** 4 - 5000 * 0.95 ** 5}
# Ex 25: 8s/90 + 9(7800 − s)/108 = 600 + 70, solved here
s25 = (670 - 7800 * 9 / 108) / (8 / 90 - 9 / 108)
L = lambda *a: ', '.join(f'{x:g}' for x in a)
syd4 = [10000 * k / 10 for k in (4, 3, 2, 1)]
typed = {'ef3':'a', 'ef8':'(b)', 'ef11':'option a', 'st4':'a', 'st6':L(s25, 7800 - s25), 'st9':'b', 'st10':L(88 * 25 * 0.075, round(88 * 25 * 0.075 / (88 * 30.25) * 100, 2)), 'dd1':L(*syd4), 'dd4':L(*syd4)}
alt = {'pe7':'₹1,44,000', 'pe4':'Rs. 85,833.33', 'pe3':'4.5%', 'pe8':'0.05', 'sf1':'19173.25', 'sf6':'5968.8', 'sf7':'745', 'sf4':'Rs 368.54/-', 'bo2':'1792', 'bo6':'₹1,21,969.29', 'bo8':'1201.20', 'bo9':'963',
 'bo7':'5.66%', 'em1':'5,000', 'em4':'64605', 'em5':'87,411', 'em6':'10278', 'em8':'12455', 'em9':'2152.42', 'em10':'108247.71', 'em12':'1101376.17', 'cg1':'56.50', 'cg2':'18.63%', 'cg5':'108',
 'cg7':'35000', 'cg3':'6 years', 'cg9':'-13.4%', 'dp7':'19%', 'dp10':'₹30,000', 'dd6':'203.50', 'dd1':'₹4,000; ₹3,000; ₹2,000; ₹1,000', 'st10':'₹165 and 6.2%', 'cg10':'₹56,19,712', 'st6':'3600 and 4200'}
wrong = {'sf4':'373.60', 'sf5':'2408.19', 'bo3':'1927', 'bo6':'94671', 'em7':'7179', 'em10':'108290.4', 'em11':'8547.20', 'cg6':'10.67', 'dp10':'330000', 'ef10':'21560', 'st8':'2298', 'dd5':'8224',
 'dd1':'4000, 3000, 3000, 1000', 'pe2':'10000', 'pe4':'83333.33', 'pe3':'2.25', 'bo5':'1011.53', 'dp1':'3500', 'em2':'5333.33', 'sf3':'5698.42', 'ef3':'b', 'st9':'a', 'cg4':'100', 'dp6':'140000'}

def py_gen(g):
    """Recompute a generated problem's answer in Python from its parameters (None = not checked here)."""
    t, p = g['tpl'], g['p']
    if t == 'perp':
        ask = p.get('ask', 'P')
        if ask == 'r': return p['R'] / p['P'] * p['m'] * 100
        i = p['r'] / 100 / p['m']
        return p['P'] * i if ask == 'R' else p['R'] / i + (p['R'] if p.get('due') else 0)
    if t == 'sink': A = p['A'] if p.get('A') is not None else p['newCost'] - p.get('scrap', 0); return sink(A, p['r'], p['m'], p['t'], p.get('due', False))
    if t == 'sinkA': i = p['r'] / 100 / p['m']; return p['R'] * s_(p['m'] * p['t'], i) * ((1 + i) if p.get('due') else 1)
    if t == 'bond': return bond(p['F'], p['c'], p['m'], p['t'], p['y'], p.get('red', 100))
    if t == 'ytm': return ytm(p['F'], p['c'], p['m'], p['t'], p['P'])
    if t == 'cy': return p['F'] * p['c'] / p['P']
    if t == 'flat': Lo = p['P'] - p.get('down', 0); return (Lo + Lo * p['r'] * p['t'] / 100) / (12 * p['t'])
    if t == 'emi':
        Lo = p['P'] - p.get('down', 0); R = emi(Lo, p['r'], p['t']); n = round(12 * p['t']); i = p['r'] / 1200; ask = p.get('ask', 'emi')
        if ask == 'int': return n * r2(R) - Lo
        if ask == 'bal': return r2(R) * a_(n - p['k'], i)
        if ask == 'intk': return i * R * a_(n - p['k'] + 1, i)
        return R
    if t == 'cagr': return cagr(p['SV'], p['EV'], p['n'] if p.get('n') is not None else p['y1'] - p['y0'])
    if t == 'cagrEV': return p['SV'] * (1 + p['g'] / 100) ** p['n']
    if t == 'cagrN': return round(math.log(p['EV'] / p['SV']) / math.log(1 + p['g'] / 100))
    if t == 'slm':
        cost = p['C'] + sum(x[1] for x in p.get('add', [])); D = (cost - p['S']) / p['n']; ask = p.get('ask', 'D')
        return {'D': D, 'rate': D / cost * 100, 'bv': cost - p.get('k', 0) * D, 'part': D * p.get('months', 12) / 12}[ask]
    if t == 'slmInv': return (p['cost'] - p['S']) / p['D'] if p['ask'] == 'n' else p['cost'] * (1 - p['n'] * p['rate'] / 100)
    if t == 'eff': return (math.exp(p['r'] / 100) - 1) * 100 if p.get('cont') else ((1 + p['r'] / 100 / p['m']) ** p['m'] - 1) * 100
    if t == 'stock': return (p['q'] + (-1 if p.get('sell') else 1) * p.get('brk', 0)) / 100 * p['F']
    if t == 'wdv': f = 1 - p['r'] / 100; b = p['C'] * f ** p['k']; return p['C'] * f ** (p['k'] - 1) - b if p.get('ask') == 'dep' else b
    return None

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Financial_Mathematics_Lab.html'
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
    bad = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    print('examples', len(ans), '(book', sum(1 for v in info.values() if v['src'] != 'Notes practice'), ') mismatches', bad)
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
        for _ in range(30): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, tpl:e.tpl.name, p:e.p, ans:isNaN(e.ans) ? null : e.ans, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity')) or '—' in str(g['txt']) or (g['ans'] is None and not g['chk'])]
    print('generators', len(gens), 'generated', len(gen), 'bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm = []
    for g in gen:
        want = py_gen(g)
        if want is not None and (g['ans'] is None or abs(g['ans'] - want) > 1e-6 * max(1, abs(want))): gm.append((g['tpl'], g['p'], g['ans'], want))
    for g in gen:
        if g['tpl'] == 'syd':
            p = g['p']; sm = p['n'] * (p['n'] + 1) / 2; want = [(p['C'] - p['S']) * (p['n'] - k) / sm for k in range(p['n'])]
            got = [float(x.replace(',', '')) for x in __import__('re').findall(r'[\d,]+(?:\.\d+)?', g['txt'].replace('₹', ''))]
            if len(got) != len(want) or any(abs(u - w) > 0.006 for u, w in zip(got, want)): gm.append(('syd', p, g['txt'], want))
    print('generator answers vs Python: mismatches', gm[:5], '| unchecked', sum(1 for g in gen if py_gen(g) is None and g['tpl'] != 'syd'))
    gf = []
    for g in random.sample(gen, min(80, len(gen))):
        v = g['txt'] if g['ans'] is None else str(round(g['ans'], 4))
        fb = chk(g['id'], v)
        if not fb.startswith('✓'): gf.append((g['tpl'], v, fb[:40]))
    print('generated check fails', gf)
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:100], '=>', g['txt'][:60])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), 'types', pg.evaluate('[...new Set(QZ.bank.map(q => q.type || "MCQ"))]'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'))
    pg.click('#tabs [data-tab="which"]')
    nW = pg.evaluate('WITEMS.length')
    for i in range(nW): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer', nW, 'items:', pg.inner_text('#wq')[:40].replace('\n', ' '))
    # interactive widgets: load book data and look for the verified figures
    wf = []
    def wid(tab, btn, out, want):
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.click(btn); t = pg.inner_text(out)
        ok = all(w in t for w in want); print('  ', tab, btn, '->', ' | '.join(w for w in want), 'OK' if ok else 'MISSING')
        if not ok: wf.append((tab, btn, [w for w in want if w not in t]))
    wid('perp', '[data-pp="2500,3,1,1"]', '#ppOut', ['85,833.33'])
    wid('sink', '[data-sf="20000,0,6,4,10,0"]', '#sfOut', ['368.54', '20,000.00'])
    wid('sink', '[data-sf="100000,0,12,1,10,1"]', '#sfOut', ['5,087.87'])
    wid('bond', '[data-bd="100000,12,2,5,100,6.75"]', '#bdOut', ['1,21,969.29', 'premium'])
    wid('bond', '[data-yt="1000,5,2,10,950"]', '#ytOut', ['5.66%', '0.0285'])
    wid('emi', '[data-em="1000000,200000,9,25"]', '#emOut', ['6,713.57', '12,14,071'])
    wid('emi', '[data-em="150000,0,12,10"]', '#emOut', ['1,08,247.2'])
    wid('cagr', '[data-cg^="2012"]', '#cgOut', ['18.64%'])
    wid('cagr', '[data-cg^="2021"]', '#cgOut', ['−13.4'])
    wid('cagr', '[data-cs^="EV"]', '#csOut', ['34,995.79'])
    wid('dep', '[data-dp="300000,24000,6000,30000,4,12"]', '#dpOut', ['75,000', '3,30,000', '30,000'])
    wid('dep', '[data-dp="180000,0,20000,8000,8,6"]', '#dpOut', ['12,000', '1,88,000'])
    pg.click('#tabs [data-tab="extra"]'); print('  extra:', pg.inner_text('#erOut').split('\n')[-1][:80], '|', pg.inner_text('#skOut').split('\n')[-1][:80])
    if '3,440' not in pg.inner_text('#skOut'): wf.append('stock 3,440')
    print('widget check fails', wf)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    # ---------- upgrade (2026-12-06): example dropdown + animation + commerce cards on every concept tab ----------
    import re
    ZT = {'perp':'zpp', 'sink':'zsf', 'bond':'zbd', 'emi':'zem', 'cagr':'zcg', 'dep':'zdp', 'extra':'zxt'}
    strip = lambda h: re.sub(r'<[^>]*>', '', h)
    def num1(x):
        mm = re.search(r'-?[\d,]*\.?\d+', str(x).replace('−', '-')); return float(mm.group().replace(',', '')) if mm else None
    def py_item(x):
        if x['tpl'] == 'custom': return exp.get(x['id'])
        if x['tpl'] == 'emiYear':
            p = x['p']; pr = p['L'] - p['R'] * a_(p['n'] - p['k'], p['r'] / 1200); return pr if p['ask'] == 'prin' else p['k'] * p['R'] - pr
        return py_gen(x)
    def bold_ok(x, tag):
        """last step = 'Answer: <b>…</b>'; its number equals the value recomputed here (2-decimal display, bond parts added as printed)."""
        last = x['last']; mb = re.search(r'<b>(.*?)</b>', last)
        if not last.startswith('Answer:') or not mb: return (tag, x['id'], 'no bold Answer line')
        if x['tpl'] == 'syd':
            p = x['p']; sm = p['n'] * (p['n'] + 1) / 2; want = [(p['C'] - p.get('S', 0)) * (p['n'] - k) / sm for k in range(p['n'])]
            got = [float(v.replace(',', '')) for v in re.findall(r'[\d,]+(?:\.\d+)?', strip(mb.group(1)))]
            return None if len(got) == len(want) and all(abs(u - w) < 0.006 for u, w in zip(got, want)) else (tag, x['id'], got, want)
        want = py_item(x)
        if want is None: return None if x['ans'] is None else (tag, x['id'], 'numeric answer not recomputed')
        got = num1(strip(mb.group(1)))
        if got is None or abs(got - want) > 0.0101 + 1e-6 * abs(want): return (tag, x['id'], got, want)
        if x['ans'] is not None and abs(x['ans'] - want) > 1e-6 * max(1, abs(want)) and x['tpl'] != 'custom': return (tag, x['id'], 'ans', x['ans'], want)
        return None
    JSI = 'k => xbItems(k).map(x => ({id:x.id, tag:x.tag, tpl:x.tpl, p:x.p, ans:isNaN(x.ans) ? null : x.ans, last:x.steps[x.steps.length - 1], txt:x.q + " " + x.steps.join(" ") + " " + x.t}))'
    xb_cnt, xb_bad, load_bad, gen_bad, play_bad, biz_bad, ngen = {}, [], [], [], [], [], 0
    for tab, k in ZT.items():
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(150)
        nb = pg.evaluate('document.querySelectorAll("#main .bizcard").length')
        if nb < 2: biz_bad.append((tab, nb))
        items = pg.evaluate(JSI, k); fixed = [x for x in items if x['tag'] != 'New']
        xb_cnt[tab] = {g: sum(1 for x in fixed if x['tag'] == g) for g in ('Book', 'Commerce', 'Exam')}
        if len(fixed) < 10: xb_bad.append((tab, 'only', len(fixed)))
        for x in fixed:
            r = bold_ok(x, tab)
            if r: xb_bad.append(r)
        # step reveal on the first item
        pg.select_option(f'[data-xb="{k}"] select', '0')
        pg.click(f'[data-xb="{k}"] [data-xb-step]'); n1 = pg.evaluate(f'[...document.querySelectorAll(\'[data-xb="{k}"] .xb-st li\')].filter(x => !x.hidden).length')
        pg.click(f'[data-xb="{k}"] [data-xb-all]'); na = pg.evaluate(f'[...document.querySelectorAll(\'[data-xb="{k}"] .xb-st li\')].map(x => x.hidden)')
        if n1 != 1 or any(na): load_bad.append((tab, 'step reveal', n1, na))
        # +5 new examples, ten times: 50 more generated items (plus the 3 made on opening)
        for _ in range(10): pg.click(f'[data-xb="{k}"] [data-xb-gen]')
        items = pg.evaluate(JSI, k); new = [x for x in items if x['tag'] == 'New']; ngen += len(new)
        if len(new) < 53: gen_bad.append((tab, 'only', len(new), 'generated'))
        for x in new:
            if any(w in x['txt'] for w in ('NaN', 'undefined', 'Infinity')): gen_bad.append((tab, 'bad text', x['txt'][:80]))
            r = bold_ok(x, tab)
            if r: gen_bad.append(r + (x['p'],))
        # choose every item: load() must run, the scene must draw, and its final frame must show the example's answer
        for i, x in enumerate(items):
            pg.select_option(f'[data-xb="{k}"] select', str(i))
            fin = pg.evaluate(f'(() => {{ const f = document.querySelector("#{k}R .zfin"), g = document.querySelector("#{k}G svg"); return [f ? f.textContent : null, !!g, PLAY["{k}"] ? PLAY["{k}"].t : -1]; }})()')
            if not fin[1] or fin[0] is None or fin[2] != 1: load_bad.append((tab, x['id'], fin)); continue
            mb = re.search(r'<b>(.*?)</b>', x['last'])
            if x['ans'] is not None and mb:
                a, z = num1(strip(mb.group(1))), num1(fin[0])
                if a is None or z is None or abs(a - z) > 0.0101 + 1e-6 * abs(a): load_bad.append((tab, x['id'], 'final frame', fin[0], strip(mb.group(1))))
            elif mb and x['tpl'] in ('custom', 'syd') and not all(v in fin[0] for v in re.findall(r'\(?[ab]\)|[\d,]+\.\d\d', strip(mb.group(1)))[:4]):
                load_bad.append((tab, x['id'], 'final frame', fin[0], strip(mb.group(1))))
            if i in (0, 1, len(items) // 2, len(items) - 1): pg.locator(f'section:has(#{k}G)').screenshot(path=f'{SH}/xb_{tab}_{i}.png')
        # player: scrub to 0, 0.5, 1, then play to the end
        for v in ('0', '500', '1000'):
            pg.eval_on_selector(f'[data-scrub="{k}"]', '(e, v) => { e.value = v; e.dispatchEvent(new Event("input")); }', v)
            st = pg.evaluate(f'[PLAY["{k}"].t, !!document.querySelector("#{k}G svg"), (document.querySelector("#{k}R .zfin") || {{}}).textContent]')
            if abs(st[0] - int(v) / 1000) > 1e-9 or not st[1] or (v == '1000') == ('…' in (st[2] or '…')): play_bad.append((tab, v, st))
            if v == '500': pg.locator(f'section:has(#{k}G)').screenshot(path=f'{SH}/play_{tab}_mid.png')
        pg.eval_on_selector(f'[data-scrub="{k}"]', 'e => { e.value = 0; e.dispatchEvent(new Event("input")); }')
        pg.click(f'[data-play="{k}"]')
        try: pg.wait_for_function(f'PLAY["{k}"].t >= 1 && !PLAY["{k}"].on', timeout=20000)
        except Exception as ex: play_bad.append((tab, 'did not reach t = 1', str(ex)[:60]))
    print('xbox fixed items by tag', xb_cnt)
    print('xbox answer mismatches', xb_bad)
    print('xbox generated', ngen, 'mismatches', gen_bad[:6])
    print('xbox load / final-frame fails', load_bad[:8])
    print('player fails', play_bad)
    print('bizcard fails', biz_bad)
    m = b.new_page(viewport={'width':390, 'height':800}); m.on('pageerror', lambda e: errs.append('m:' + str(e))); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
    mo = []
    for tab, k in ZT.items():
        m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(120)
        n = m.evaluate(f'xbItems("{k}").length')
        for i in range(n):
            m.select_option(f'[data-xb="{k}"] select', str(i))
            sw = m.evaluate('document.documentElement.scrollWidth')
            if sw > 392: mo.append((tab, i, sw))
        m.select_option(f'[data-xb="{k}"] select', '0'); m.locator(f'section:has(#{k}G)').screenshot(path=f'{SH}/m_xb_{tab}.png')
    print('xbox mobile overflow', mo)
    print('ERRORS', errs)
