import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import math
exp = {'b6':682,'b7':153,'b8':63,'b9':5,'i1':94,'i2':1.5,'i3':-5/3,'i4':9,'i5':64,'i6':-2,'i7':1296,'i8':22.5,'i9':3.75,'i10':16,'i11':4.5,'i12':3125,'i13':1/27,'i14':93,
 'l1':6,'l2':0.75,'l3':2/3,'l4':24,'l5':3,'l6':8,'l7':3,'l8':0,'l9':2,'t1':-4,'t2':2,'t3':10,'t4':10,'t9':200,'t10':17.88,'a4':2055,
 'n1':1790,'n2':4320000,'n3':30015,'n4':1000095,'n5':251700,'n6':380000000092,'n7':200,'n8':653,'n9':52,'n10':1311,'n11':29515}
typed = {'b1':'11101111','b2':'1111000011','b3':'100001011','b4':'1000000000111','b5':'1100100','b10':'1101','l10':'1 − m + 3n','i3':'-5/3','i13':'1/27','l3':'2/3','n6':'380000000092','n4':'1000095','n2':'4320000','a2':'26.4','a3':'6.85','a1':'3.31','t8':'0.009423','t7':'-1.2518','t5':'0.7428','t6':'3.113'}
wrong = {'b1':'11110111','l10':'1 + m - 3n','i5':'16','l7':'4','t1':'-3','n2':'4320','n8':'356','b6':'680','l10b':''}
URL = 'file://' + _LABS + '/chapter-labs/Numbers_Binary_Logs_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'fonts' not in m.text.lower() and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots1/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-6*max(1,abs(v))}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    for k in ans:
        val = typed.get(k) or (str(round(ans[k], 4)) if ans[k] is not None else pg.evaluate(f'EXS["{k}"].ansText'))
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb[:60]))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        if k not in ans: continue
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['bin','ind','log','tab','bh']:
        for _ in range(10): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'bad', [g for g in gen if g[1] is None and g[0] != 'bin'])
    import random
    for g in random.sample(gen, 10): print('  ', g[0], '|', g[2][:80], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="bin"]'); pg.click('.bit >> nth=1'); print('  flip ->', pg.input_value('#bD'), pg.input_value('#bB'))
    pg.click('#tabs [data-tab="tab"]')
    for v in ['0.00035','384.76','2']: pg.fill('#tN', v); print('  tab', v, pg.inner_text('#tOut').split('\n')[-1])
    for v in ['-1.2572','2.301','-2.0258']: pg.fill('#tL', v); print('  anti', v, pg.inner_text('#tAnti').replace('\n',' | ')[:160])
    pg.click('#tabs [data-tab="bh"]')
    for w in ['uḷḷamuḍaiyān','gḷ','jyeṣṭha']:
        pg.fill('#wW', w); print('  bh', w, pg.inner_text('#wA').split('Sum')[-1].strip(), '| T', pg.inner_text('#wT').split('\n')[2])
    pg.click('#tabs [data-tab="log"]')
    for i in range(12): pg.click('.q1o >> nth=0'); pg.click('#q1Next')
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="bin"]'); m.screenshot(path='shots1/m_bin.png', full_page=True)
    print('ERRORS', errs)
