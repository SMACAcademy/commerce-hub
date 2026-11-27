import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json
exp = {'q1':2000,'q2':3.5,'q3':141,'q4':3,'q5':18,'q6':4,'q7':14,'q8':179/321,'q9':1024,'q10':324,'q11':-1/9,'q12':11,'q13':9,'q14':9,'q15':1,'q16':248832,'q17':3,'q18':2.5,'q19':3069,'q20':-1640,'q21':8,'q22':364/243,'q23':3280/81,'q24':49380,'q25':8638,'q26':6,'q27':4,'q28':1/3,'q29':18,'q30':40,'q31':38,'q32':50/9,'q33':1.5,'q34':31/90,'q35':469/990,'q36':0.5,'q37':390625,'q38':28774.4,'q39':2048000,'q40':117000,'q41':3640,'q42':180,'q43':170,'q44':560,'q45':250,'q46':128,'q47':70000}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto('file://' + _LABS + '/chapter-labs/Sequences_Series_Lab.html'); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250)
        pg.screenshot(path=f'shots6/{t}.png', full_page=True)
    # examples answers
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(round(ans[k],2), v) for k, v in exp.items() if abs(ans[k]-v) > max(0.011, abs(v)*0.0002)}
    print('examples', len(ans), 'mismatches', bad)
    # type each correct answer and check feedback
    fails = []
    for k in exp:
        pg.fill(f'#in-{k}', str(round(ans[k], 6))); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, fb))
    print('check fails', fails)
    pg.click('[data-ex="q34"] [data-exact="all"]'); print('steps c1:', pg.inner_text('[data-ex="q34"] ol.steps')[:300])
    # generators
    for t in ['ap','gp','mean','inf','app']:
        for _ in range(6): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.steps.length, isFinite(e.ans)])')
    print('generated', len(gen), 'non-finite', [g for g in gen if not g[3]])
    # quiz + which
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10):
        pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz end:', pg.inner_text('#quiz')[:80])
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(18): pg.click('.sqo >> nth=0'); pg.click('#sqNext')
    print('which end:', pg.inner_text('#sq')[:60])
    print('progress:', pg.inner_text('#prog'))
    # mobile
    m = b.new_page(viewport={'width':390,'height':800}); m.goto('file://' + _LABS + '/chapter-labs/Sequences_Series_Lab.html')
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="means"]'); m.screenshot(path='shots6/m_means.png', full_page=True)
    print('ERRORS', errs)
