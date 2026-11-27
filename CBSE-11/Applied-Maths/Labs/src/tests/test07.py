import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
exp = {'l1': -7, 'l2': 4, 'l3': 6, 'l4': -0.1, 'l5': 32, 'l6': 12, 'l7': 7, 'l8': 1.3333333333333333, 'l9': 0.15, 'l10': 64, 'l11': 5, 'l12': 5, 'l13': 3, 'l14': 0.5, 'l15': 0.25, 'e1': 5, 'e2': 4, 'e3': 1, 'e4': 1.3862943611198906, 'e5': 2, 'e6': 0.6666666666666666, 'e7': 2, 'e8': 266.96278614635065, 'h2': 5, 'h7': 2, 'k3': 2, 'k4': 1.8, 'k5': 2, 'k6': 5, 'k7': 2, 'k8': 4, 'k9': 3, 'd1': 7, 'd2': 6, 'd3': 1, 'd4': -0.25, 'd5': 0.25, 'd6': 14, 'd7': 0.25, 'd8': -7, 'd9': -3, 'd10': 10, 'd11': 0.12244897959183673, 'd12': 7, 'd13': 1.3333333333333333, 'd14': 216, 'd15': 9.047189562170502, 'd16': 1, 'd17': 6.666666666666667, 'a1': 192, 'a2': 27.18281828459045, 'a3': 60, 'a4': 100}
typed = {'e4': '2log2', 'e8': '243log3', 'd15': '5log5+1', 'a2': '10e', 'l4': '-1/10', 'd17': '20/3', 'h1': 'DNE', 'h3': 'does not exist', 'h4': 'DNE', 'h5': 'dne', 'h6': 'not exist', 'h8': 'DNE', 'k1': 'yes', 'k2': 'no', 'k10': 'Yes'}
wrong = {'h1': '3', 'k1': 'no', 'k2': 'yes', 'e4': '2', 'h2': 'DNE'}
URL = 'file://' + _LABS + '/chapter-labs/Calculus_Limits_Derivatives_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots7/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans[k] is None or abs(ans[k]-v) > max(1e-9, abs(v)*1e-6)}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('p'): continue
        val = typed.get(k, str(round(ans[k], 6)) if ans[k] is not None else 'x')
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['lim','std','exp','lr','cont','fp','rules','chain']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and g[0] != 'lr'])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(14): pg.click('.tro >> nth=0'); pg.click('#trNext')
    print('which:', pg.inner_text('#tr')[:30])
    pg.click('#tabs [data-tab="limit"]')
    for i in range(13):
        pg.select_option('#lmS', str(i)); pg.wait_for_timeout(60)
        print('  lim', i, pg.inner_text('.stats-row').replace('\n',' ')[:120])
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="cont"]'); m.screenshot(path='shots7/m_cont.png', full_page=True)
    print('ERRORS', errs)
