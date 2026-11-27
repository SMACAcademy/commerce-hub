"""Depreciation / provisions lab (Ch 15-16): independent Python depreciation engine; every illustration recomputed; widgets driven."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
def mi(y, m): return y * 12 + m - 1
def run(assets, rate, method, fy, n):
    """assets: dict name -> (cost, (by,bm), sell=None|((sy,sm) last month used, price)). Returns per-year dicts."""
    acc = {k: 0.0 for k in assets}; cost_tot = 0; acc_tot = 0; out = []
    for k in range(n):
        y = fy + k; fs = mi(y, 4); fe = fs + 11; Y = {'dep': 0.0, 'depEnd': 0.0, 'sales': []}
        for nme, (cost, buy, sell) in assets.items():
            bm = mi(*buy)
            if bm > fe: continue
            se = mi(*sell[0]) if sell else 10**9
            if se < fs: continue
            if bm >= fs: cost_tot += cost
            start = max(bm, fs); end = min(se, fe); m = end - start + 1
            base = cost if method == 'SLM' else cost - acc[nme]
            dep = round(base * rate / 100 * m / 12, 2); acc[nme] = round(acc[nme] + dep, 2); acc_tot = round(acc_tot + dep, 2)
            Y['dep'] = round(Y['dep'] + dep, 2)
            if sell and se <= fe:
                bv = round(cost - acc[nme], 2); Y['sales'].append({'n': nme, 'acc': acc[nme], 'bv': bv, 'pl': round(sell[1] - bv, 2), 'dep': dep}); cost_tot -= cost; acc_tot = round(acc_tot - acc[nme], 2)
            else: Y['depEnd'] = round(Y['depEnd'] + dep, 2)
        Y['cost'] = cost_tot; Y['acc'] = acc_tot; Y['wdv'] = round(cost_tot - acc_tot, 2); out.append(Y)
    return out
ARJ = run({'M': (250000, (2023, 10), None)}, 10, 'SLM', 2023, 3); assert [y['dep'] for y in ARJ] == [12500, 25000, 25000] and ARJ[2]['wdv'] == 187500
NIL = run({'A': (300000, (2023, 4), ((2025, 9), 150000)), 'B': (160000, (2023, 10), None), 'C': (100000, (2026, 1), None)}, 20, 'WDV', 2023, 3)
assert [y['dep'] for y in NIL] == [76000, 76800, 47240] and NIL[2]['sales'][0]['bv'] == 172800 and NIL[2]['sales'][0]['pl'] == -22800 and NIL[2]['wdv'] == 187160
GOD = run({'X': (200000, (2023, 4), None), 'Y': (120000, (2023, 4), ((2025, 6), 85000)), 'Z': (150000, (2025, 10), None)}, 10, 'SLM', 2023, 3)
assert GOD[2]['sales'][0]['acc'] == 27000 and GOD[2]['sales'][0]['pl'] == -8000 and GOD[2]['depEnd'] == 27500 and GOD[2]['acc'] == 67500 and GOD[2]['wdv'] == 282500 and GOD[2]['cost'] == 350000
MAH = run({'P': (400000, (2024, 4), None), 'Q': (200000, (2024, 4), ((2025, 12), 145000)), 'R': (240000, (2025, 7), None)}, 20, 'WDV', 2024, 3)
assert MAH[1]['sales'][0]['acc'] == 64000 and MAH[1]['sales'][0]['pl'] == 9000 and MAH[1]['dep'] == 124000 and MAH[2]['acc'] == 272000 and MAH[2]['dep'] == 92000 and MAH[2]['wdv'] == 368000
exp = {'k1': 75000, 'k2': 15, 'k3': 200000, 'v1': 20, 'v2': 102400, 'v3': 21240, 'v4': 67232, 'v5': 32768, 'q3': 20000, 's1': 850000, 's2': 80000, 's3': 9.41,
       'p1': 12500, 'p2': 187500, 'p3': 18750, 'p4': 72187.5, 'p5': 4000, 'p6': 28800,
       'n1': 76000, 'n2': 76800, 'n3': 172800, 'n4': 22800, 'n5': 187160, 'g1': 27000, 'g2': 8000, 'g3': 27500, 'g4': 67500, 'g5': 282500, 'm1': 64000, 'm2': 9000, 'm3': 124000, 'm4': 272000, 'm5': 368000,
       'x1': 80000, 'x2': 200000, 'x3': 3000, 'h1': 10000, 'h2': 9000, 'h3': 190000, 'h4': 3000, 'h5': 13000, 'h6': 3000, 'h7': 85000, 'h8': 30000, 'h9': 245000}
assert abs(200000 * 0.9 ** 2 - 162000) < 1e-6 and round(68000 / 0.85) == 80000 and round(481250 * 0.15, 2) == 72187.5 and (1 - (65536 / 200000) ** 0.2) * 100 - 20 < 1e-9
typed = {'s4': 'WDV', 's5': 'obsolescence', 'h10': 'provision', 'h11': 'secret reserve', 'h12': 'capital reserve', 'h13': 'reserve fund'}
wrong = {'k2': '16.67', 'v3': '31000', 'p4': '75000', 'n3': '192000', 'n4': '42000', 'g1': '24000', 'm1': '40000', 'x1': '68000', 'h1': '10250', 'h2': '15000', 's4': 'SLM', 'h10': 'reserve', 'h12': 'revenue reserve', 'h11': 'general reserve'}
URL = 'file://' + _LABS + '/chapter-labs/Depreciation_Provisions_Reserves_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots1516/{t}.png', full_page=True)
    # JS engine vs Python engine on all presets, both recording methods and both calc methods
    js = pg.evaluate('''Object.fromEntries(Object.keys(PRE).map(k => [k, ['SLM','WDV'].map(m => engine(Object.assign({}, PRE[k], {method:m})).years.map(Y => [Y.depTotal, Y.depEnd, Y.close.cost, Y.close.acc, Y.close.wdv, Y.sales.map(s => [s.acc, s.bv, s.pl])]))]))''')
    spec = {'arjun': ({'M': (250000, (2023, 10), None)}, 10, 2023, 3), 'nilgiri': ({'A': (300000, (2023, 4), ((2025, 9), 150000)), 'B': (160000, (2023, 10), None), 'C': (100000, (2026, 1), None)}, 20, 2023, 3),
            'godavari': ({'X': (200000, (2023, 4), None), 'Y': (120000, (2023, 4), ((2025, 6), 85000)), 'Z': (150000, (2025, 10), None)}, 10, 2023, 3), 'mahanadi': ({'P': (400000, (2024, 4), None), 'Q': (200000, (2024, 4), ((2025, 12), 145000)), 'R': (240000, (2025, 7), None)}, 20, 2024, 3)}
    eng_bad = []
    for k, (A, r, fy, n) in spec.items():
        for mi_, m in enumerate(['SLM', 'WDV']):
            py = run(A, r, m, fy, n)
            for i, Y in enumerate(py):
                J = js[k][mi_][i]
                if [J[0], J[1], J[2], J[3], J[4]] != [Y['dep'], Y['depEnd'], Y['cost'], Y['acc'], Y['wdv']] or J[5] != [[s['acc'], s['bv'], s['pl']] for s in Y['sales']]: eng_bad.append((k, m, i, J, Y))
    print('engine JS vs Python (4 presets x 2 methods x 3 years):', 'OK' if not eng_bad else eng_bad)
    # ledger lab: Mahanadi with provision, reveal all; then flip to asset method; totals present
    pg.click('#tabs [data-tab="ledger"]'); pg.wait_for_timeout(150); pg.click('[data-lk="mahanadi"]'); pg.wait_for_timeout(150); pg.click('#lAll'); pg.wait_for_timeout(150)
    t = pg.inner_text('#lOut'); print('mahanadi provision: disposal profit 9,000 & prov 2,72,000 shown:', 'To Profit and Loss A/c (profit)' in t and '9,000' in t and '2,72,000' in t)
    pg.screenshot(path='shots1516/ledger_mahanadi.png', full_page=True)
    pg.click('[data-r="asset"]'); pg.wait_for_timeout(100); t = pg.inner_text('#lOut'); print('flipped to asset a/c: 3,68,000 WDV shown:', '3,68,000' in t and 'Disposal' not in t)
    pg.click('#lJr'); pg.wait_for_timeout(100); print('journal shown:', 'Journal — 2024-25' in pg.inner_text('#lOut'))
    pg.click('[data-lk="custom"]'); pg.wait_for_timeout(150); pg.click('#uGo'); pg.wait_for_timeout(150); t = pg.inner_text('#lOut'); print('custom builds:', 'Working note' in t and 'ERROR' not in t)
    # calc tab Kaveri: 75,000 & 15%; Illus 3 repairs
    pg.click('#tabs [data-tab="calc"]'); pg.wait_for_timeout(150); t = pg.inner_text('#cOut'); print('calc Kaveri 75,000 / 15% / scrap check:', '₹75,000' in t and '15%' in t and '50,000 = scrap' in t)
    pg.click('[data-ck="repairs"]'); pg.wait_for_timeout(150); t = pg.inner_text('#cOut'); print('calc repairs: 21,240 & 67,232 & 32,768:', all(x in t for x in ['21,240', '67,232', '32,768']))
    pg.click('[data-ck="vehicle"]'); pg.wait_for_timeout(150); print('vehicle WDV rate 20%:', '20%' in pg.inner_text('#cOut'))
    # disposal drill: fill from DQ and check
    pg.click('#tabs [data-tab="disposal"]'); pg.wait_for_timeout(150)
    bad_d = 0
    for i in range(15):
        pg.click('#dNew'); pg.wait_for_timeout(30)
        v = pg.evaluate('[DQ.d.dep, DQ.s.acc, DQ.s.bv, DQ.s.pl]')
        if any(x is None or x != x or (abs(x) == float("inf")) for x in v): bad_d += 1
        for j, x in enumerate(v): pg.fill(f'#d{j + 1}', str(x))
        pg.click('#dChk')
        if 'all correct' not in pg.inner_text('#dFb'): bad_d += 1
    pg.click('#dShow'); print('disposal drill 15 rounds, failures:', bad_d, '| accounts shown:', 'Depreciation Account' in pg.inner_text('#dFb'))
    pg.screenshot(path='shots1516/disposal.png', full_page=True)
    # PDD tab
    pg.click('#tabs [data-tab="pdd"]'); pg.wait_for_timeout(150); t = pg.inner_text('#pOut'); print('PDD Sagar: 10,000 & 9,000 & 1,90,000:', all(x in t for x in ['₹10,000', '₹9,000', '1,90,000']))
    pg.click('[data-pk="s2"]'); pg.wait_for_timeout(150); t = pg.inner_text('#pOut'); print('PDD excess 3,000 written back:', 'written back' in t and '3,000' in t)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(500)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6}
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
    for t in ['slm', 'wdv', 'part', 'disp', 'pdd']:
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
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(150)
    for box, n in [('wD', 16), ('cD', 8), ('mD', 8), ('kD', 8)]:
        for i in range(n): pg.click(f'#{box} .po >> nth=0'); pg.click(f'#{box}Next')
    print('drills:', pg.inner_text('#kD')[:16].replace('\n', ' '), '| quiz:', qz, '| progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="ledger"]'); m.screenshot(path='shots1516/m_ledger.png', full_page=True)
    print('ERRORS', errs)
