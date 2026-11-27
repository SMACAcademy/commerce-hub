import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
URL = 'file://' + _LABS + '/Accountancy_Lab_Complete.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append('hub: ' + str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(600); pg.screenshot(path='shotsAll/hub.png', full_page=True)
    ids = pg.evaluate('DATA.labs.map(l => l.id)')
    for i in ids:
        pg.click(f'.card[data-open="{i}"]'); pg.wait_for_timeout(700)
        fr = pg.frame_locator('#frame')
        tabs = fr.locator('#tabs [data-tab]').count()
        names = [fr.locator('#tabs [data-tab]').nth(k).get_attribute('data-tab') for k in range(tabs)]
        for t in names:
            fr.locator(f'#tabs [data-tab="{t}"]').click(); pg.wait_for_timeout(120)
        f = [x for x in pg.frames if x != pg.main_frame][0]
        f.evaluate('go("ex")'); pg.wait_for_timeout(200)
        r = f.evaluate('''(() => { const e = LAB.examples.find(x => !isNaN(EXS[x.id].ans)), ex = EXS[e.id]; const inp = document.querySelector('#in-' + e.id); inp.value = String(ex.ans); document.querySelector('[data-ex="' + e.id + '"] [data-exact="check"]').click(); return document.querySelector('[data-ex="' + e.id + '"] .fb').textContent.slice(0, 30); })()''')
        print(i, 'tabs', tabs, 'first numeric example:', r, '| bar:', pg.inner_text('#vprog'))
        pg.screenshot(path=f'shotsAll/{i}.png')
        pg.click('#back'); pg.wait_for_timeout(200)
    pg.screenshot(path='shotsAll/hub_after.png', full_page=True)
    print('kpis', pg.inner_text('#kSol'), pg.inner_text('#kPct'), '| continue:', pg.inner_text('#cont'))
    pg.goto(URL + '#' + ids[0]); pg.wait_for_timeout(700); print('deeplink viewing:', pg.evaluate('document.body.classList.contains("viewing")'), pg.input_value('#pick'))
    pg.go_back(); pg.wait_for_timeout(500); print('back -> viewing:', pg.evaluate('document.body.classList.contains("viewing")'))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL); m.wait_for_timeout(500)
    print('mobile hub sw', m.evaluate('document.documentElement.scrollWidth')); m.screenshot(path='shotsAll/m_hub.png', full_page=True)
    m.click(f'.card[data-open="{ids[0]}"]'); m.wait_for_timeout(700); m.screenshot(path='shotsAll/m_lab.png')
    print('ERRORS', errs)
