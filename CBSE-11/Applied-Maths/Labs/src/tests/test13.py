import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json
exp = {'s1':13000,'s2':4800,'s3':30000,'s4':12.5,'s5':2000,'s6':12.5,'s7':900,'s8':10,'c1':276.28,'c2':18937.15,'c3':10000,'c4':460.20,'c5':39317.80,'c6':50000,'c7':3.47,'c8':102.50,'c9':500,'c10':11581.61,
 'e1':8.16,'e2':10,'e3':8.08,'e4':10.47,'e5':10.25,'e6':19.56,'e7':12.55,'e8':1415908.14,'a1':5525.63,'a2':5801.91,'a3':182974.21,'a4':12,'a5':3721.57,'a6':36410,'a7':33100,'a8':10608,'a9':15500,'a10':87298.10,
 'p1':38656.45,'p2':34000.71,'p3':16339.49,'p4':24057.11,'p5':97619.05,'p6':29785.98,'p7':8884.88,'p8':10276.25}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto('file://' + _LABS + '/chapter-labs/Interest_Annuities_Lab.html'); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250)
        pg.screenshot(path=f'shots/{t}.png', full_page=True)
    # examples answers
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(round(ans[k],2), v) for k, v in exp.items() if abs(ans[k]-v) > max(0.011, abs(v)*0.0002)}
    print('examples', len(ans), 'mismatches', bad)
    # type each correct answer and check feedback
    fails = []
    for k in exp:
        pg.fill(f'#in-{k}', str(round(ans[k], 2))); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, fb))
    print('check fails', fails)
    pg.click('[data-ex="c1"] [data-exact="all"]'); print('steps c1:', pg.inner_text('[data-ex="c1"] ol.steps')[:300])
    # generators
    for t in ['si','ci','eff','fv','pv']:
        for _ in range(6): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.steps.length, isFinite(e.ans)])')
    print('generated', len(gen), 'non-finite', [g for g in gen if not g[3]])
    # quiz + which
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10):
        pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz end:', pg.inner_text('#quiz')[:80])
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(20): pg.click('.wfo >> nth=0'); pg.click('#wfNext')
    print('which end:', pg.inner_text('#wf')[:60])
    print('progress:', pg.inner_text('#prog'))
    # mobile
    m = b.new_page(viewport={'width':390,'height':800}); m.goto('file://' + _LABS + '/chapter-labs/Interest_Annuities_Lab.html')
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="ann"]'); m.screenshot(path='shots/m_ann.png', full_page=True)
    print('ERRORS', errs)
