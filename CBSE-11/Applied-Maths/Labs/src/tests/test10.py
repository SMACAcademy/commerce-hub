import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json
exp = json.load(open(_os.path.join(_os.path.dirname(__file__), 'exp10.json')))
typed = {}
wrong = {'c1':'0.5','g9':'150','l5':'0.866','s12':'15'}
URL = 'file://' + _LABS + '/chapter-labs/Dispersion_Correlation_Regression_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots10/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans[k] is None or abs(ans[k]-v) > max(1e-6, abs(v)*1e-4)}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('p'): continue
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
    for t in ['disp','pr','corr','reg','lines']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(8): pg.click('.two >> nth=0'); pg.click('#twNext')
    print('which:', pg.inner_text('#tw')[:30])
    pg.click('#tabs [data-tab="table"]'); pg.wait_for_timeout(200)
    for mode in ['sd','sdg','pear','spear']:
        pg.click(f'[data-ttm="{mode}"]'); pg.wait_for_timeout(100)
        n = pg.eval_on_selector_all('[data-ttp]', 'b => b.length')
        for i in range(n):
            pg.click(f'[data-ttp] >> nth={i}'); pg.wait_for_timeout(50)
            pg.click('#ttAll'); pg.click('#ttCheck')
            fb = pg.inner_text('#ttFb')
            if not fb.startswith('✓'): print('  table FAIL', mode, i, fb)
        pg.fill('.ttc >> nth=0', '999'); pg.click('#ttCheck'); print('  wrong cell ->', pg.inner_text('#ttFb')[:40])
    print('  fin:', pg.inner_text('#ttFin')[:200].replace('\n',' '))
    pg.click('#tabs [data-tab="lines"]')
    for i in range(6):
        pg.click(f'[data-lp] >> nth={i}'); pg.wait_for_timeout(60)
        t = pg.inner_text('#lOut'); print('  lines', i, t.strip().split('\n')[-1][:90])
    pg.click('#tabs [data-tab="ls"]'); pg.click('#lsSnap'); print('  LS:', pg.inner_text('.stats-row').replace('\n',' ')[:140])
    pg.select_option('#lsS', 'r'); pg.click('#lsSnap'); pg.check('#lsBoth'); pg.screenshot(path='shots10/ls_r.png', full_page=True)
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="table"]'); m.screenshot(path='shots10/m_table.png', full_page=True)
    print('ERRORS', errs)
