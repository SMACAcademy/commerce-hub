import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json
exp = {'f1': 4920, 'f2': 78, 'f3': 121, 'f4': 4, 'f5': 5040, 'f6': 7, 'f7': 3, 'f8': 24, 'f9': 11, 'b1': 6759324, 'b2': 48, 'b3': 100, 'b4': 240, 'b5': 42, 'b6': 90, 'b7': 31, 'b8': 96, 'p1': 3024, 'p2': 40320, 'p3': 96, 'p4': 720, 'p5': 4320, 'p6': 144, 'p7': 604800, 'p8': 14400, 'p9': 4989600, 'p10': 10810800, 'p11': 151200, 'p12': 462, 'p13': 300, 'p14': 27, 'p15': 87178291200, 'p16': 5040, 'k1': 4410, 'k2': 455, 'k3': 36686, 'k4': 2860, 'k5': 265, 'k6': 27, 'k7': 74, 'k8': 9, 'k9': 7, 'k10': 60, 'k11': 21, 'k12': 20, 'k13': 3600, 'k14': 56, 'k15': 1422, 'k16': 56, 'k17': 64, 'k18': 2612282842880, 'k19': 9520, 'r1': 0.6, 'r2': 0.6666666666666666, 'r3': 0.9537037037037037, 'r4': 0.3333333333333333, 'r5': 0.6923076923076923, 'r6': 0.248868778280543, 'r7': 0.5238095238095238, 'r8': 0.3076923076923077, 'r9': 0.875, 'v1': 0.85, 'v2': 0.08, 'v3': 0.45, 'v4': 0.3, 'v5': 0.625, 'v6': 0.45, 'v7': 0.5, 'c1': 0.3333333333333333, 'c2': 0.25, 'c3': 0.5, 'c4': 0.4767441860465116, 'c5': 0.12, 'c6': 0.2777777777777778, 'c7': 0.09090909090909091, 'c8': 0.004524886877828055, 'c9': 0.4411764705882353, 'i1': 0.985, 'i2': 0.4225, 'i3': 0.16666666666666666, 'i4': 0.6}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto('file://' + _LABS + '/chapter-labs/Counting_Probability_Lab.html'); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250)
        pg.screenshot(path=f'shots8/{t}.png', full_page=True)
    # examples answers
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(round(ans[k],2), v) for k, v in exp.items() if abs(ans[k]-v) > max(1e-9, abs(v)*0.0002)}
    print('examples', len(ans), 'mismatches', bad)
    # type each correct answer and check feedback
    fails = []
    for k in exp:
        pg.fill(f'#in-{k}', str(round(ans[k], 6))); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, fb))
    print('check fails', fails)
    pg.click('[data-ex="p14"] [data-exact="all"]'); print('steps c1:', pg.inner_text('[data-ex="p14"] ol.steps')[:300])
    # generators
    for t in ['fpc','perm','comb','prob','venn','cond','indep']:
        for _ in range(6): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.steps.length, isFinite(e.ans)])')
    print('generated', len(gen), 'non-finite', [g for g in gen if not g[3]])
    # quiz + which
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10):
        pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz end:', pg.inner_text('#quiz')[:80])
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(18): pg.click('.wto >> nth=0'); pg.click('#wtNext')
    print('which end:', pg.inner_text('#wt')[:60])
    print('progress:', pg.inner_text('#prog'))
    # mobile
    m = b.new_page(viewport={'width':390,'height':800}); m.goto('file://' + _LABS + '/chapter-labs/Counting_Probability_Lab.html')
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="space"]'); m.screenshot(path='shots8/m_space.png', full_page=True)
    print('ERRORS', errs)
