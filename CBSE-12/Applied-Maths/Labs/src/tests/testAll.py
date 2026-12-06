"""Class XII combined lab: every card opens, every tab renders, first example checks, no overflow at 390 px."""
import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'shotsAll'; _os.makedirs(SH, exist_ok=True)
URL = 'file:///' + _LABS.replace('\\', '/') + '/Applied_Maths_XII_Lab_Complete.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append('hub: ' + str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(600); pg.screenshot(path=f'{SH}/hub.png', full_page=True)
    ids = pg.evaluate('DATA.labs.map(l => l.id)'); std_ids = pg.evaluate('DATA.labs.filter(l => l.std).map(l => l.id)')
    for i in ids:
        pg.click(f'.card[data-open="{i}"]'); pg.wait_for_timeout(700)
        fr = pg.frame_locator('#frame')
        if i in std_ids:  # foundation / standalone lab: click every nav button, check it renders without overflow
            f = [x for x in pg.frames if x != pg.main_frame][0]; n = fr.locator('nav button').count()
            for k in range(n): fr.locator('nav button').nth(k).click(); pg.wait_for_timeout(150)
            sw = f.evaluate('document.documentElement.scrollWidth')
            print(i, 'STANDALONE nav buttons', n, '| h1:', fr.locator('h1').first.inner_text(), '| frame sw', sw, '| bar:', pg.inner_text('#vprog'), '| hub bar inside frame:', fr.locator('.hubnav').count())
            if sw > 1280: errs.append(f'{i}: horizontal overflow {sw}')
            pg.screenshot(path=f'{SH}/{i}.png'); pg.click('#back'); pg.wait_for_timeout(200); continue
        n = fr.locator('#tabs [data-tab]').count()
        names = [fr.locator('#tabs [data-tab]').nth(k).get_attribute('data-tab') for k in range(n)]
        for t in names: fr.locator(f'#tabs [data-tab="{t}"]').click(); pg.wait_for_timeout(120)
        f = [x for x in pg.frames if x != pg.main_frame][0]
        f.evaluate('go("ex")'); pg.wait_for_timeout(200)
        r = f.evaluate('''(() => { const e = LAB.examples[0], ex = EXS[e.id]; const inp = document.querySelector('#in-' + e.id); inp.value = isNaN(ex.ans) ? ex.ansText : String(ex.ans); document.querySelector('[data-ex="' + e.id + '"] [data-exact="check"]').click(); return document.querySelector('[data-ex="' + e.id + '"] .fb').textContent.slice(0, 30); })()''')
        print(i, 'tabs', n, 'first example:', r, '| bar:', pg.inner_text('#vprog'), '| hub bar inside frame:', fr.locator('.hubnav').count())
        pg.screenshot(path=f'{SH}/{i}.png'); pg.click('#back'); pg.wait_for_timeout(200)
    print('kpis', pg.inner_text('#kSol'), pg.inner_text('#kPct'), '| continue:', pg.inner_text('#cont'))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL); m.wait_for_timeout(500)
    sw = m.evaluate('document.documentElement.scrollWidth'); print('mobile hub sw', sw); m.screenshot(path=f'{SH}/m_hub.png', full_page=True)
    if sw > 392: errs.append(f'mobile overflow {sw}')
    for i in std_ids:
        m.click(f'.card[data-open="{i}"]'); m.wait_for_timeout(800)
        mf = [x for x in m.frames if x != m.main_frame][0]; fsw = mf.evaluate('document.documentElement.scrollWidth')
        print('mobile', i, 'frame sw', fsw); m.screenshot(path=f'{SH}/m_{i}.png')
        if fsw > 390: errs.append(f'mobile {i}: horizontal overflow {fsw}')
        m.click('#back'); m.wait_for_timeout(200)
    print('ERRORS', errs)
