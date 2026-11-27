import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
exp = {'s7': 6, 'p1': 16, 'p2': 31, 'p3': 6, 'p4': 2, 'p5': 4, 'p6': 7, 'o2': 13, 'c1': 7, 'c2': 100, 'c3': 18, 'c4': 40000, 'c5': 550, 'c6': 700, 'c7': 170, 'c8': 30, 'c9': 52, 'c10': 5, 'c11': 21, 'c12': 15, 'c13': 110, 'c14': 420, 'c15': 100, 'c16': 8, 'c17': 28, 'r2': 2, 'r3': 16, 'r4': 512, 'r5': 64, 'r8': 15, 'r10': 14, 'r11': 8, 'r16': 3}
typed = {'s1':'{s, c, i, e, h, t, a, m}','s6':'{}','r7':'{(3,3),(2,2),(3,2),(2,3)}','p7':'[0,6)'}
wrong = {'s1':'{M, A, T, H}','s6':'{0}','p7':'[0, 6]','r7':'{(2,3)}','c11':'79','p4':'1','r9':'{1,2,3,4,5,6}','o1':'{M, T, E}'}
URL = 'file://' + _LABS + '/chapter-labs/Sets_Relations_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots4/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-6}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('pr'): continue
        val = typed.get(k, str(round(ans[k], 2)) if (ans[k] is not None and ans[k] == ans[k]) else pg.evaluate(f'EXS["{k}"].ansText'))
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['ops','sub','count','rel']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="venn"]'); pg.wait_for_timeout(150)
    for i in [6, 8]:
        pg.click(f'[data-vi="{i}"]'); print('  venn twin:', pg.inner_text('#vCmp')[:90].replace('\n',' '))
    pg.click('[data-vk="3"]'); pg.click('[data-vi="2"]'); print('  venn3 twin:', pg.inner_text('#vCmp')[:90].replace('\n',' '))
    pg.click('#sChk'); print('  shade empty ->', pg.inner_text('#sFb'))
    pg.click('#tabs [data-tab="count"]')
    for i in range(6):
        pg.click(f'[data-np] >> nth={i}'); pg.wait_for_timeout(50); t = pg.inner_text('#nT'); print('  count', i, t.replace('\n',' ')[:110])
    pg.click('#tabs [data-tab="calc"]')
    for i in range(4):
        pg.click(f'[data-cp] >> nth={i}'); print('  calc', i, pg.inner_text('#cT').split('\n')[1][:80])
    pg.click('#tabs [data-tab="rel"]')
    for i in [0, 2, 7, 8]:
        pg.select_option('#rR', str(i)); print('  rel', i, pg.inner_text('#rInfo').split('\n')[1][:40], '|', pg.inner_text('#rInfo').split('\n')[5][:40])
    pg.click('#tabs [data-tab="sub"]'); pg.fill('#i1', '[1, 4]'); pg.fill('#i2', '(3, 7)'); print('  intervals:', pg.inner_text('#iOut .stats-row').replace('\n',' '))
    for i in range(9): pg.click('.t4o >> nth=0'); pg.click('#t4Next')
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="venn"]'); m.screenshot(path='shots4/m_venn.png', full_page=True)
    print('ERRORS', errs)
