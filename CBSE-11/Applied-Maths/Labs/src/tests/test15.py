import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
exp = {'a1': -1.5, 'a2': -1, 'a3': 9, 'a4': -1, 'a5': 10.5, 'a6': 0.6666666666666666, 'b11': 13, 'b12': 6, 'b17': 4, 'e2': 20, 'e3': 750, 'e4': 40, 'e5': 4, 'e7': 9, 'c5': 53, 'c6': 5, 'c7': 1.3333333333333333, 'c11': -8, 'c12': 5, 'c13': 6, 'c14': 17, 'p2': 2, 'p3': 2.6666666666666665, 'p9': 12, 'p10': 4, 'p11': 4}
typed = {'b1': 'x - 2y - 6 = 0', 'b2': 'y = -2x/3 - 3', 'b3': 'y = 5', 'b4': 'x/(-2) + y/3 = 1', 'b5': '4x - 3y = 12', 'b6': '2x + y = 0', 'b7': 'y = 2x - 7', 'b8': 'y = 3x', 'b9': '3x - 4y - 26 = 0', 'b10': '3x + 5y = 8', 'b13': '3x - y + 1 = 0', 'b14': '3x - 4y + 5 = 0', 'b15': 'x + y = 4', 'b16': '4x - 3y - 5 = 0', 'b18': 'y = 3', 'e1': 'q = -6p + 3600', 'e6': 'q = 200 - 10p', 'c1': '(x-3)^2 + (y+2)^2 = 25', 'c2': 'x^2 + y^2 - 4x - 4y - 5 = 0', 'c3': 'x^2+y^2+2x-4y-4=0', 'c4': '(4, -5)', 'c8': 'x^2 + y^2 - 4x + 2y - 5 = 0', 'c9': 'x^2 + y^2 + x - 4y - 25 = 0', 'c10': '(7, -8)', 'c15': 'x^2 + y^2 - 7x + 5y - 14 = 0', 'c16': 'x^2 + y^2 - 4x - 3y = 0', 'p1': '(3, 0)', 'p4': '(0, -7/4)', 'p5': 'x^2 = -12y', 'p6': 'y^2 = 24x', 'p7': 'y^2 = -8x', 'p8': 'x^2 = -2y', 'p12': '(2, 4)'}
wrong = {'b1': 'x + 2y - 6 = 0', 'c1': '(x+3)^2 + (y-2)^2 = 25', 'c4': '(-4, 5)', 'p5': 'x^2 = 12y', 'e1': 'q = 6p + 3600', 'b9': '3x - 4y - 23 = 0', 'a1': '1.5'}
URL = 'file://' + _LABS + '/chapter-labs/Lines_Circles_Parabola_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots15/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > max(1e-6, abs(v)*1e-4)}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('pr'): continue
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
    for t in ['slope','forms','econ','circle','para']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(8): pg.click('.qwo >> nth=0'); pg.click('#qwNext')
    print('which:', pg.inner_text('#qw')[:30])
    pg.click('#tabs [data-tab="line"]'); pg.wait_for_timeout(200)
    box = pg.locator('#lnS').bounding_box(); print('  line info:', pg.inner_text('#lnInfo')[:160].replace('\n',' | '))
    h = pg.locator('[data-h="B"] circle >> nth=1').bounding_box()
    pg.mouse.move(h['x']+h['width']/2, h['y']+h['height']/2); pg.mouse.down(); pg.mouse.move(box['x']+box['width']*0.85, box['y']+box['height']*0.2, steps=6); pg.mouse.up()
    print('  after drag:', pg.inner_text('#lnInfo')[:120].replace('\n',' | '))
    pg.click('#tabs [data-tab="circle"]')
    for i in range(6):
        pg.click(f'[data-cpz] >> nth={i}'); pg.wait_for_timeout(50); print('  circle', i, pg.inner_text('#cInfo').split('\n')[3][:80])
    pg.click('#tabs [data-tab="para"]'); print('  para:', pg.inner_text('#pInfo')[:150].replace('\n',' | '))
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="circle"]'); m.screenshot(path='shots15/m_circle.png', full_page=True)
    print('ERRORS', errs)
