"""Final accounts lab (Ch 18-19): the five problems recomputed in Python from their trial balances; builder, calculators and examples driven."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
# independent recomputation (plain arithmetic, not the lab's engine)
def kavya(): gp = (380000 - 6000) + 48000 - (36000 + 240000 - 5000 + 18000 + 4000 + 2500); np = gp + 2000 + 3000 - (32000 + 15000 + 3000 + 7000 + 2500 + 3500 + 1500 + 1800); cap = 170300 + np - 24000; bs = cap + 20000 + 41000 + 9000; return gp, np, cap, bs
def arjun(): gp = (452000 - 7000) + 61500 - (45000 + 285000 - 6000 + 26000 + 3000 + 5500); np = gp + (12000 - 2000) + (4500 + 1500) - ((42000 + 3500) + 18000 + (4800 - 1200) + 3000 + 3700 + 6300 + 12000 + 2000); cap = 183800 + np - 30000; bs = cap + 51000 + 54000 + 6500 + 2000; return gp, np, cap, bs
def neha(): gp = 480000 + 68000 - (52000 + 310000 + 22000 + 4000 + 10000); newp = 0.05 * 118000; disc = 0.02 * (118000 - newp); np = gp + 3200 - ((48000 + 4000) + 24000 + 2200 + 8800 + 7000 + (3000 + 2000 + newp - 4500) + disc + 5000 + 2500); cap = 355300 + np - 36000; bs = cap + 62000 + 15000 + 5000; return gp, np, cap, bs, 118000 - newp - disc
def vikram(): gp = (540000 - 8000) + 15000 + 72000 - (60000 + (360000 - 10000 - 4000 - 2500) + 30000 + 6000); npb = gp + 3000 + 1200 - (54000 + 21000 + 11500 + 6000 + 7200 + 6000 + 18000 + 18000); mg = npb * 5 / 105; np = npb - mg; cap = 300000 + 18000 + np - 28000 - 1200; bs = cap + 70000 + mg; return gp, npb, mg, np, cap, bs
def sunrise(): gp = (410000 - 5000) + 56000 - (48000 + (270000 - 3000 - 3000) + 20000 + 3000); newp = 0.04 * 69000; excess = 6000 - (800 + 1000 + newp); npb = gp + (6000 - 1500) + (2000 + 2000) + excess - (38000 + 18000 + 4000 + 2440 + 3000 + 9000 + 1500); mg = npb * 0.10; np = npb - mg; cap = 216240 + np - 27000; bs = cap + 45000 + 10000 + 1500 + 1500 + mg; return gp, mg, np, cap, bs
K, A, Nn, V, S = kavya(), arjun(), neha(), vikram(), sunrise()
assert K == (126500, 65200, 211500, 281500), K
assert A == (148000, 69900, 223700, 337200), A
assert tuple(round(x) for x in Nn) == (150000, 43058, 362358, 444358, 109858), Nn
assert tuple(round(x) for x in V) == (179500, 42000, 2000, 40000, 328800, 400800), V
assert tuple(round(x) for x in S) == (126000, 6000, 54000, 243240, 307240), S
exp = {'k1': K[0], 'k2': K[1], 'k3': K[2], 'k4': K[3], 'a1': A[0], 'a2': A[1], 'a3': A[2], 'a4': A[3], 'n1': Nn[0], 'n2': Nn[1], 'n3': Nn[4], 'n4': Nn[3], 'v1': V[0], 'v2': V[1], 'v3': V[2], 'v4': V[3], 'v5': V[4], 'v6': V[5], 's1': S[0], 's2': S[1], 's3': S[2], 's4': S[4],
       'j1': 1000, 'j2': 14000, 'j3': 5900, 'j4': 6400, 'j5': 2242, 'j6': 2000, 'j7': 343500, 'j8': 6000, 'j9': 18000, 'j10': 9000, 'j11': 1440, 'j12': 2000, 'j13': 1500, 'j14': 1500, 'j15': 3000, 'j16': 3950, 'j17': 1121, 'j18': 13500, 'j19': 720, 'j20': 10000, 'j21': 11000, 'j22': 12000, 'j23': 88000, 'j24': 76000, 'j25': 105500, 'j26': 3000,
       'm1': 35000, 'm2': 20000, 'm3': 100000, 'm4': 103000, 'm5': 100000, 'm6': 500000 * 100 / 120, 'm7': 80000, 'm8': 3000}
typed = {'m9': 'Trading A/c', 'm10': 'capital receipt', 'm11': 'marshalling', 'm12': 'balance sheet only', 'm13': 'real and personal'}
wrong = {'a2': '70900', 'n3': '112100', 'v3': '2100', 'v4': '42000', 's2': '5400', 'j3': '6000', 'j5': '2360', 'j11': '4560', 'j20': '11000', 'j23': '80000', 'm2': '35000', 'm6': '400000', 'm9': 'P&L', 'm10': 'revenue receipt', 'm12': 'trading'}
URL = 'file://' + _LABS + '/chapter-labs/Final_Accounts_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots1819/{t}.png', full_page=True)
    js = pg.evaluate('Object.fromEntries(Object.keys(PRE).map(k => { const F = finOf(k); return [k, [F.gp, F.np, F.capClose, F.bsTotal, F.bsA, F.tdr, F.tcr]]; }))')
    for k, v in js.items(): print(f'  {k}: GP {v[0]} NP {v[1]} cap {v[2]} BS {v[3]} / assets {v[4]} | trading sides {v[5]} = {v[6]}')
    bal = all(abs(v[3] - v[4]) < 0.5 and abs(v[5] + v[0] - v[6]) < 0.5 for v in js.values()); print('every Balance Sheet and Trading A/c balances:', bal)
    want = {'kavya': K, 'arjun': A, 'neha': (Nn[0], Nn[1], Nn[2], Nn[3]), 'vikram': (V[0], V[3], V[4], V[5]), 'sunrise': (S[0], S[2], S[3], S[4])}
    print('engine vs Python:', {k: [round(js[k][i] - want[k][i], 2) for i in range(4)] for k in want})
    assert all(abs(js[k][i] - want[k][i]) < 0.5 for k in want for i in range(4))
    # builder: Vikram, untick manager's commission → NP 42,000 ; reveal all ; predictions
    pg.click('#tabs [data-tab="build"]'); pg.wait_for_timeout(150); pg.click('[data-bk="vikram"]'); pg.wait_for_timeout(150); pg.click('#bAll'); pg.wait_for_timeout(150)
    t = pg.inner_text('#bOut'); print('vikram all revealed, totals shown & agree:', '4,00,800' in t and 'both sides agree' in t and "Manager's Commission" in t)
    pg.screenshot(path='shots1819/build_vikram.png', full_page=True)
    pg.uncheck('.adj[data-i="8"]'); pg.wait_for_timeout(100); t = pg.inner_text('#bOut'); print('without commission NP 42,000 & BS still agrees:', 'NP ₹42,000' in t and 'both sides agree' in t)
    pg.check('.adj[data-i="8"]'); pg.fill('#bGP', '179500'); pg.fill('#bNP', '40000'); pg.fill('#bCap', '328800'); pg.fill('#bBS', '400800'); pg.click('#bChk'); print('prediction check:', pg.inner_text('#bFb')[-14:])
    for k in ['kavya', 'arjun', 'neha', 'sunrise']:
        pg.click(f'[data-bk="{k}"]'); pg.wait_for_timeout(120); pg.click('#bAll'); pg.wait_for_timeout(120); t = pg.inner_text('#bOut'); assert 'both sides agree' in t, k
    pg.screenshot(path='shots1819/build_sunrise.png', full_page=True)
    # calculators
    pg.click('#tabs [data-tab="calc"]'); pg.wait_for_timeout(150); t = pg.inner_text('#lOut'); print('ladder (Neha defaults) 5,900 / 2,242 / 1,09,858 / 6,400:', all(x in t for x in ['5,900', '2,242', '1,09,858', '6,400']))
    print('mgr 11,000 / 10,000:', all(x in pg.inner_text('#mOut') for x in ['₹11,000', '₹10,000']), '| interest 4,500 / 1,500:', all(x in pg.inner_text('#iOut') for x in ['₹4,500', '₹1,500']), '| GP calc 35,000:', '₹35,000' in pg.inner_text('#gOut'))
    pg.select_option('#gB', 'cost'); pg.click('#gGo'); print('GP on cost → closing stock 20,000:', '₹20,000' in pg.inner_text('#gOut'))
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(800)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 0.5}
    print('examples', len(ans), 'mismatches', bad)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for k in ans:
        val = typed.get(k) or (str(ans[k]) if ans[k] is not None else pg.evaluate(f'EXS["{k}"].ansText'))
        fb = chk(k, val)
        if not fb.startswith('✓'): fails.append((k, val[:40], fb[:40]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    for t in ['gp', 'pdd', 'mgr', 'int', 'np']:
        for _ in range(12): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText, isNaN(e.ans) ? "text" : e.ans])')
    print('generated', len(gen), 'bad:', [g for g in gen if 'undefined' in str(g) or 'NaN' in str(g) or 'null' in str(g[2]) or 'Infinity' in str(g)])
    for g in random.sample(gen, 3): print('  ', g[0], '|', g[1][:110], '=>', str(g[2])[:40])
    gfails = []
    for e in pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.id, e.topic, isNaN(e.ans) ? e.ansText : String(e.ans)])'):
        if not chk(e[0], e[2]).startswith('✓'): gfails.append(e)
    print('generated check fails', gfails)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    qz = pg.inner_text('#quiz')[:16].replace('\n', ' ')
    pg.click('#tabs [data-tab="where"]'); pg.wait_for_timeout(150)
    for box, var in [('crD', 'CR_ITEMS'), ('whD', 'WH_ITEMS'), ('efD', 'EF_ITEMS')]:
        for i in range(pg.evaluate(f'{var}.length')): pg.click(f'#{box} .po >> nth=0'); pg.click(f'#{box}Next')
    print('drills:', pg.inner_text('#efD')[:16].replace('\n', ' '), '| quiz:', qz, '| progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="build"]'); m.click('#bAll'); m.wait_for_timeout(150); m.screenshot(path='shots1819/m_build.png', full_page=True)
    print('ERRORS', errs)
