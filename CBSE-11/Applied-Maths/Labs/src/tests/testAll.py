import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
URL = 'file://' + _LABS + '/Applied_Maths_Lab_Complete.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append('hub: ' + str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(600); pg.screenshot(path='shotsAll/hub.png', full_page=True)
    ids = pg.evaluate('DATA.labs.map(l => l.id)'); std_ids = pg.evaluate('DATA.labs.filter(l => l.std).map(l => l.id)')
    for i in ids:
        pg.click(f'.card[data-open="{i}"]'); pg.wait_for_timeout(700)
        fr = pg.frame_locator('#frame')
        if i in std_ids:
            # standalone lab (other-labs/): click every nav button, check it renders and does not overflow
            f = [x for x in pg.frames if x != pg.main_frame][0]
            n = fr.locator('nav button').count()
            for k in range(n): fr.locator('nav button').nth(k).click(); pg.wait_for_timeout(150)
            sw = f.evaluate('document.documentElement.scrollWidth')
            print(i, 'STANDALONE nav buttons', n, '| h1:', fr.locator('h1').first.inner_text(), '| frame sw', sw, '| bar:', pg.inner_text('#vprog'))
            if sw > 1280: errs.append(f'{i}: horizontal overflow {sw}')
            pg.screenshot(path=f'shotsAll/{i}.png'); pg.click('#back'); pg.wait_for_timeout(200); continue
        tabs = fr.locator('#tabs [data-tab]').count()
        # walk all tabs inside
        names = [fr.locator('#tabs [data-tab]').nth(k).get_attribute('data-tab') for k in range(tabs)]
        for t in names:
            fr.locator(f'#tabs [data-tab="{t}"]').click(); pg.wait_for_timeout(120)
        f = [x for x in pg.frames if x != pg.main_frame][0]
        perr = f.evaluate('window.__e || null')
        # solve first example via its ansText / ans
        f.evaluate('go("ex")'); pg.wait_for_timeout(200)
        r = f.evaluate('''(() => { const e = LAB.examples[0], ex = EXS[e.id]; const inp = document.querySelector('#in-' + e.id); inp.value = isNaN(ex.ans) ? ex.ansText : String(ex.ans); document.querySelector('[data-ex="' + e.id + '"] [data-exact="check"]').click(); return document.querySelector('[data-ex="' + e.id + '"] .fb').textContent.slice(0, 30); })()''')
        print(i, 'tabs', tabs, 'first example:', r, '| bar:', pg.inner_text('#vprog'))
        if i == 'lab02': pg.screenshot(path='shotsAll/lab02.png')
        pg.click('#back'); pg.wait_for_timeout(200)
    pg.screenshot(path='shotsAll/hub_after.png', full_page=True)
    print('kpis', pg.inner_text('#kSol'), pg.inner_text('#kPct'), '| continue:', pg.inner_text('#cont'))
    pg.goto(URL + '#lab07'); pg.wait_for_timeout(700); print('deeplink viewing:', pg.evaluate('document.body.classList.contains("viewing")'), pg.input_value('#pick'))
    pg.select_option('#pick', 'lab13'); pg.wait_for_timeout(500); print('switch:', pg.frame_locator('#frame').locator('h1').inner_text())
    pg.go_back(); pg.wait_for_timeout(500); print('back ->', pg.input_value('#pick'))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL); m.wait_for_timeout(500)
    print('mobile hub sw', m.evaluate('document.documentElement.scrollWidth')); m.screenshot(path='shotsAll/m_hub.png', full_page=True)
    m.click('.card[data-open="lab03"]'); m.wait_for_timeout(700); m.screenshot(path='shotsAll/m_lab.png')
    for i in std_ids:
        m.click('#back'); m.wait_for_timeout(200); m.click(f'.card[data-open="{i}"]'); m.wait_for_timeout(800)
        mf = [x for x in m.frames if x != m.main_frame][0]; sw = mf.evaluate('document.documentElement.scrollWidth')
        print('mobile', i, 'frame sw', sw, '| page sw', m.evaluate('document.documentElement.scrollWidth')); m.screenshot(path=f'shotsAll/m_{i}.png')
        if sw > 390: errs.append(f'mobile {i}: horizontal overflow {sw}')
    print('ERRORS', errs)
