import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
exp = {'g1': 2250, 'g2': 29500, 'g3': 5760, 'g4': 53100, 'g5': 27000, 'g6': 2400, 'g7': 4500, 'g8': 14000, 'g9': 4500, 'g10': 72000, 'g11': 60000, 'n1': 2700, 'n2': 7200, 'n3': 500, 'n4': 9000, 'n5': 0, 'n6': 9000, 'n7': 24000, 'n8': 6000, 't1': 0, 't2': 109200, 't3': 10400, 't4': 0, 't5': 26000, 't6': 1075000, 't7': 20800, 't8': 1597596, 't9': 109980, 't10': 134160, 't15': 1535000, 't11': 1645000, 't12': 0, 't13': 4879680, 't14': 1275000, 'b1': 2042.5, 'b2': 6248.9, 'b3': 4849, 'b4': 16225.39, 'b5': 875, 'w1': 1453.82, 'w2': 6429, 'w3': 692.5, 'w4': 968.13, 'w5': 474, 'w6': 2588.83, 'p1': 2714.41, 'p2': 4222.07, 'p3': 2055.6}
typed = {'g2':'₹29,500','b1':'2042.50'}
wrong = {'g1':'4500','g8':'13965','t5':'63750','b1':'3150','n4':'22500','t2':'105000'}
URL = 'file://' + _LABS + '/chapter-labs/Tax_Utility_Bills_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots14/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 0.006}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('pr'): continue
        val = typed.get(k, str(round(ans[k], 2)) if ans[k] is not None else 'x')
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['gst','itc','it','elec','water','png']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.tko >> nth=0'); pg.click('#tkNext')
    print('which:', pg.inner_text('#tk')[:30])
    pg.click('#tabs [data-tab="bill"]'); pg.wait_for_timeout(200)
    n = pg.eval_on_selector_all('[data-bp]', 'b => b.length')
    for i in range(n):
        pg.click(f'[data-bp] >> nth={i}'); pg.wait_for_timeout(80)
        print('  bill', i, pg.inner_text('#bOut ol.steps li.final')[-40:])
    pg.click('#bAddS'); pg.fill('#bU', '1000'); pg.wait_for_timeout(80); print('  edited ->', pg.inner_text('#bOut ol.steps li.final')[-30:])
    pg.click('#tabs [data-tab="itc"]')
    for i in range(4):
        pg.click(f'[data-ip] >> nth={i}'); print('  itc', i, pg.inner_text('#iOut .stats-row').replace('\n',' ')[:120])
    pg.click('#tabs [data-tab="it"]')
    for i in range(6):
        pg.click(f'[data-itp] >> nth={i}'); print('  it', i, pg.inner_text('#itSteps li.final'))
    pg.click('#tabs [data-tab="gst"]'); pg.select_option('#gB', 'Delhi'); pg.check('#gI'); print('  gst:', pg.inner_text('#gOut')[:150].replace('\n',' '))
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="bill"]'); m.screenshot(path='shots14/m_bill.png', full_page=True)
    print('ERRORS', errs)
