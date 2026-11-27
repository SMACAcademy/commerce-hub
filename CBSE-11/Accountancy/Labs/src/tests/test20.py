"""Incomplete records lab (Ch 20): illustrations recomputed; builders and drills driven."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
P = lambda close, drw, add, open_: close + drw - add - open_
assert P(520000, 96000, 50000, 400000) == 166000 and P(240000, 45000, 20000, 300000) == -35000
k0 = 15000 + 45000 + 80000 + 110000 + 50000 - 70000 - 20000; k1 = 22000 + 68000 + 115000 + 140000 + 50000 + 60000 - 85000 - 40000 - 5000; assert (k0, k1, P(k1, 48000, 30000, k0)) == (210000, 325000, 133000)
r0 = 12000 + 48000 + 120000 + 135000 + 40000 + 150000 - 95000 - 6000; r1 = 18000 + 160000 + 202000 + 40000 + 210000 + 3000 - 25000 - 110000 - 8000; pb = P(r1, 66000, 50000, r0)
dep = 150000 * 0.10 + 60000 * 0.10 * 6 / 12; ic = 404000 * 0.06 + 50000 * 0.06 * 6 / 12; idw = 60000 * 0.06 * 5.5 / 12; pdd = 0.05 * (160000 - 4000); np_ = pb - (dep + 4000 + 4000 + pdd + ic) + idw; rc = 404000 + 50000 + ic + np_ - 66000 - idw
assert (r0, r1, pb, dep, ic, idw, pdd, np_, rc) == (404000, 490000, 102000, 18000, 25740, 1650, 7800, 44110, 456200), (r0, r1, pb, dep, ic, idw, pdd, np_, rc)
assert P(456200, 66000, 50000, 404000) == 68200 and 68200 - 25740 + 1650 == 44110
s1 = 8000 + 62000 + 95000 + 120000 - 48000 - 40000; assert s1 == 197000 and P(s1, 42000, 0, 150000) == 89000
exp = {'a1': 166000, 'a2': -35000, 'k1': 210000, 'k2': 325000, 'k3': 133000, 'r1': 404000, 'r2': 490000, 'r3': 102000, 'r4': 18000, 'r5': 25740, 'r6': 7800, 'r7': 1650, 'r8': 44110, 'r9': 456200, 'r10': 68200, 's1': 197000, 's2': 42000, 's3': 89000,
       'm1': 320000, 'm2': 60000, 'm3': 234000, 'm4': 180000, 'q1': 25000, 'q2': 108000, 'q3': 250000, 'q4': 45000, 'c1': 120000, 'c2': 54000, 'c3': 50000}
typed = {'t1': 'single entry', 't2': 'additional capital', 't3': 'no', 't4': 'no', 't5': 'added', 't6': 'liabilities side', 't7': 'deficiency'}
wrong = {'a1': '66000', 'a2': '35000', 'k3': '193000', 'r3': '36000', 'r8': '42460', 's1': '2697000', 'm1': '500000', 'q3': '150000', 't1': 'double entry', 't2': 'drawings', 't3': 'yes', 't5': 'deducted'}
URL = 'file://' + _LABS + '/chapter-labs/Incomplete_Records_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots20/{t}.png', full_page=True)
    js = pg.evaluate('({soa:Object.fromEntries(Object.keys(SOA).map(k => [k, soa(SOA[k].title, SOA[k].L, SOA[k].A).cap])), pl:Object.fromEntries(Object.keys(PL).map(k => [k, [spl(PL[k]).pb, spl(PL[k]).np]]))})')
    print('SoA capitals:', js['soa']); print('profit statements:', js['pl'])
    assert js['soa'] == {'kiran0': 210000, 'kiran1': 325000, 'ramesh0': 404000, 'ramesh1': 490000, 'sohan': 197000, 'meera': -50000, 'raghav': 120000}
    assert js['pl'] == {'arjun': [166000, 166000], 'nisha': [-35000, -35000], 'kiran': [133000, 133000], 'ramesh': [102000, 44110], 'rameshB': [68200, 44110], 'sohan': [89000, 89000], 'raghav': [54000, 54000]}
    # SoA builder: sohan, type capital; meera deficiency
    pg.click('#tabs [data-tab="soa"]'); pg.wait_for_timeout(150); pg.click('[data-sk="sohan"]'); pg.wait_for_timeout(120); pg.fill('#sCap', '197000'); pg.click('#sChk'); t = pg.inner_text('#sOut'); print('soa sohan ✓ & flat note:', t.startswith('✓') and 'excluded' in t)
    pg.click('[data-sk="meera"]'); pg.wait_for_timeout(120); pg.fill('#sCap', '-50000'); pg.click('#sChk'); t = pg.inner_text('#sOut'); print('soa meera deficiency:', t.startswith('✓') and 'Deficiency' in t)
    pg.screenshot(path='shots20/soa_meera.png', full_page=True)
    # profit machine ramesh
    pg.click('#tabs [data-tab="profit"]'); pg.wait_for_timeout(150); pg.click('[data-pk="ramesh"]'); pg.wait_for_timeout(150); t = pg.inner_html('#pOut'); print('profit ramesh 1,02,000 / 44,110 / revised SoA 5,99,200:', all(x in t for x in ['1,02,000', '44,110', '5,99,200']))
    pg.screenshot(path='shots20/profit_ramesh.png', full_page=True)
    pg.click('[data-pk="own"]'); pg.wait_for_timeout(120); pg.fill('#pO', '100000'); pg.fill('#pC', '130000'); pg.fill('#pD', '25000'); pg.fill('#pA', '10000'); pg.click('#pGo'); print('own figures → 45,000:', '₹45,000' in pg.inner_text('#pOut'))
    # missing drill 12 rounds
    pg.click('#tabs [data-tab="missing"]'); pg.wait_for_timeout(150); badm = 0
    for i in range(12):
        pg.click('#mNew'); pg.wait_for_timeout(30); v = pg.evaluate('MQ.vars[MQ.hide][1]'); pg.fill('#mA', str(v)); pg.click('#mChk')
        if '✓' not in pg.inner_text('#mFb'): badm += 1
    print('missing drill failures:', badm)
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
    for t in ['pl', 'soa', 'miss', 'adj']:
        for _ in range(15): pg.click(f'[data-gen="{t}"]')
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
    for box, var in [('spD', 'SP_ITEMS'), ('dsD', 'DS_ITEMS'), ('sbD', 'SB_ITEMS')]:
        for i in range(pg.evaluate(f'{var}.length')): pg.click(f'#{box} .po >> nth=0'); pg.click(f'#{box}Next')
    print('drills:', pg.inner_text('#sbD')[:16].replace('\n', ' '), '| quiz:', qz, '| progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="profit"]'); m.screenshot(path='shots20/m_profit.png', full_page=True)
    print('ERRORS', errs)
