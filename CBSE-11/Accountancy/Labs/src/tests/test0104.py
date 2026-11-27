"""Foundations lab (Ch 1-4): numericals recomputed; simulator, GST calculators, drills, examples, generators driven."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
assert 500000 + 200000 == 700000 and 650000 + 200000 == 850000 and 300000 + 50000 + 80000 - 36000 == 394000
assert 40000 + 292000 + 12000 - 55000 == 289000 and 440000 - 289000 == 151000
assert 54000 * 0.98 == 52920 and 54000 * 0.6 * 0.98 == 31752 and 18000 * 0.95 == 17100
cashP = (420000 + 30000 + 15000) - (240000 + 110000 + 66000); accP = (500000 + 12000 + 4000) - (240000 + 120000 + 60000); assert (cashP, accP) == (49000, 96000)
assert 49000 + 80000 - 30000 - 3000 + 4000 - 10000 + 6000 == 96000 and (310000 + 25000) - (120000 + 12000) == 203000 and 360000 - 140000 == 220000
assert 240000 - 110000 == 130000 and (240000 - 20000 - 15000 + 30000) - (110000 - 8000 + 12000 - 5000) == 126000 and 180000 + 22000 - 14000 - 9000 + 3000 == 182000
assert 0.18 * 120000 - 18000 == 3600 and 0.18 * 150000 == 27000 and 0.18 * 200000 == 36000 and 0.18 * 250000 == 45000 and 45000 - 36000 == 9000
exp = {'c1': 700000, 'c2': 850000, 'c3': 394000, 'c5': 2000, 'c6': 289000, 'c7': 151000, 'c8': 54000, 'c9': 52920, 'c10': 31752, 'c11': 17100, 'c12': 100000, 'b1': 49000, 'b2': 96000, 'b3': 96000, 'b4': 203000, 'b5': 220000, 'b6': 126000, 'b7': 360000, 'b8': 93000, 'b9': 182000, 'x1': 3600, 'x2': 27000, 'x3': 36000, 'x4': 45000, 'x5': 9000}
typed = {'c4': 'gain', 'c13': 'capital expenditure', 'c14': 'Drawings', 'b10': 'no', 'x6': 'IGST', 'x7': 'CGST and IGST', 'x8': 'CGST + UTGST', 'k1': 'prudence', 'k2': 'materiality', 'k3': 'revenue recognition', 'k4': 'going concern', 'k5': 'matching', 'k6': 'relevance', 'k7': 'creditor', 'k8': 'book-keeping', 'k9': 'monetary transactions only', 'k10': 'human resource accounting', 'k11': 'going concern, consistency, accrual', 'k12': 'Ind AS'}
wrong = {'c1': '850000', 'c9': '54000', 'c10': '52920', 'b1': '96000', 'b4': '220000', 'b6': '130000', 'x5': '45000', 'c4': 'profit', 'c13': 'revenue', 'x6': 'CGST + SGST', 'x7': 'SGST', 'k1': 'cost', 'k3': 'matching', 'k7': 'lender', 'b10': 'yes'}
URL = 'file://' + _LABS + '/chapter-labs/Foundations_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots0104/{t}.png', full_page=True)
    # term drill options sanity: each item's answer index points to its own term
    print('term items consistent:', pg.evaluate('TERM_ITEMS.every(it => it[3].length === 4 && it[2].includes(it[3][it[1]] + "</b>"))'))
    # basis simulator
    pg.click('#tabs [data-tab="basis"]'); pg.wait_for_timeout(150)
    for k, want in [('swati', ('49,000', '96,000')), ('meera', ('2,03,000', '2,20,000')), ('consult', ('1,30,000', '1,26,000'))]:
        pg.click(f'[data-bk="{k}"]'); pg.wait_for_timeout(120); pg.click('#bFill'); pg.click('#bChk'); t = pg.inner_text('#bOut'); n = pg.evaluate('BASES[BK].items.length'); print(f'  basis {k}: {n}/{n} & profits {want}:', t.startswith(f'{n}/{n}') and all(w in t for w in want))
    pg.screenshot(path='shots0104/basis_swati.png', full_page=True)
    pg.click('#tabs [data-tab="gst"]'); pg.wait_for_timeout(150); t = pg.inner_text('#gOut'); print('ITC chain 18,000 / 3,600 / 5,400 / 27,000:', all(x in t for x in ['18,000', '3,600', '5,400', '27,000']), '| Priya 9,000:', 'net GST paid ₹9,000' in pg.inner_text('#pOut'))
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(500)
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
    for t in ['capital', 'disc', 'basis', 'gst', 'concept']:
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
    for tab, boxes in [('terms', [('tD', 'TERM_ITEMS'), ('cD', 'CL_ITEMS')]), ('concepts', [('cnD', 'CN_ITEMS'), ('usD', 'USER_ITEMS'), ('qcD', 'QC_ITEMS'), ('brD', 'BR_ITEMS')]), ('basis', [('ybD', 'YB_ITEMS')]), ('gst', [('wtD', 'WT_ITEMS'), ('faD', 'FA_ITEMS')])]:
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(150)
        for box, var in boxes:
            for i in range(pg.evaluate(f'{var}.length')): pg.click(f'#{box} .po >> nth=0'); pg.click(f'#{box}Next')
    print('drills:', pg.inner_text('#faD')[:16].replace('\n', ' '), '| quiz:', qz, '| progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="concepts"]'); m.screenshot(path='shots0104/m_concepts.png', full_page=True)
    print('ERRORS', errs)
