"""End-to-end test of the Study Hub served by tools/serve_site.py.

  py -3.10 tools/serve_site.py --port 8800            (in another terminal)
  py -3.10 tools/test_site.py NAME PASSWORD [--base http://localhost:8800] [--shots DIR]

Checks: login guard, every catalog link answers 200, home page, Accounting Universe links (Practise → the right screen, and back), search → topic, every reading page at phone width
(no sideways scrolling, no script errors), the topic drawer, the PDF reader (renders + resumes), offline copy, sign-out.
"""
import argparse, http.cookiejar, json, os, sys, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('name'); ap.add_argument('password')
ap.add_argument('--base', default='http://127.0.0.1:8800')
ap.add_argument('--shots', default=os.path.join(os.path.dirname(__file__), '..', '_preview', 'site'))
a = ap.parse_args()
B = a.base.rstrip('/'); os.makedirs(a.shots, exist_ok=True)
problems = []
def ok(cond, msg):
    print(('  ok   ' if cond else '  FAIL ') + msg)
    if not cond: problems.append(msg)

# ---------- HTTP level ----------
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *x): return None
plain = urllib.request.build_opener(NoRedirect)
def status(url, opener=plain, method='GET'):
    try: return opener.open(urllib.request.Request(url, method=method), timeout=20).status
    except urllib.error.HTTPError as e: return e.code
print('Login guard')
ok(status(B + '/') == 303, 'home redirects to sign-in when signed out')
ok(status(B + '/site/catalog.json') == 401, 'catalog is refused when signed out')
ok(status(B + '/CBSE-11/Accountancy/Accountancy_XI_One_Glance_Revision.pdf') == 401, 'PDFs are refused when signed out')
jar = http.cookiejar.CookieJar(); sess = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar), NoRedirect)
def login(pw):
    try: return sess.open(urllib.request.Request(B + '/login', data=urllib.parse.urlencode({'name': a.name, 'password': pw, 'next': '/'}).encode()), timeout=20).status
    except urllib.error.HTTPError as e: return e.code
ok(login('wrong-password') == 200 and not any(c.name == 'hub_session' for c in jar), 'wrong password is refused')
ok(login(a.password) == 303 and any(c.name == 'hub_session' for c in jar), 'right password signs in (cookie set)')
for p in ['/.git/config', '/site/users.local.json', '/tools/serve_site.py', '/CBSE-11/', '/../README.md']:
    ok(status(B + p, sess) in (400, 404), f'blocked: {p}')
cat = json.loads(sess.open(B + '/site/catalog.json').read())
links = set()
def walk(o):
    if isinstance(o, dict):
        for k in ('path', 'h'):
            if isinstance(o.get(k), str): links.add(o[k].split('#')[0])
        for v in o.get('read', {}).values() if isinstance(o.get('read'), dict) else []: links.add(v)
        for k in ('readIndex', 'readCss'):
            if isinstance(o.get(k), str): links.add(o[k])
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(cat)
bad = [l for l in sorted(links) if status(B + '/' + urllib.parse.quote(l), sess, 'HEAD') != 200]
ok(not bad, f'all {len(links)} catalog links answer 200' + (f' — broken: {bad[:5]}' if bad else ''))
reads = sorted(l for l in links if l.startswith('site/read/') and l.endswith('.html'))

# ---------- browser level ----------
with sync_playwright() as pw:
    br = pw.chromium.launch()
    # Google Fonts answered with an empty stylesheet: pages use system fonts, so the test does not depend on the internet
    no_fonts = lambda c: c.route(lambda u: 'fonts.googleapis.com' in u or 'fonts.gstatic.com' in u, lambda r: r.fulfill(status=200, body='', content_type='text/css'))
    ctx = br.new_context(viewport={'width': 1280, 'height': 900}); no_fonts(ctx)
    errs = []
    def watch(page):
        page.on('pageerror', lambda e: errs.append(f'{page.url}: {e}'))
        page.on('console', lambda m: m.type == 'error' and 'fonts.g' not in m.text and 'ERR_TUNNEL' not in m.text and 'ERR_NAME' not in m.text and 'ERR_INTERNET' not in m.text and errs.append(f'{page.url}: {m.text}'))
    pg = ctx.new_page(); watch(pg)
    print('Sign-in page')
    pg.goto(B + '/'); ok('/login' in pg.url, 'browser lands on the sign-in page')
    pg.fill('input[name=name]', a.name); pg.fill('input[name=password]', 'nope'); pg.click('button[type=submit]')
    ok(pg.locator('.err').count() == 1, 'wrong password shows a message'); pg.screenshot(path=os.path.join(a.shots, 'login.png'))
    pg.fill('input[name=name]', a.name); pg.fill('input[name=password]', a.password); pg.click('button[type=submit]'); pg.wait_for_load_state('networkidle')
    print('Home page')
    ok(pg.locator('.subject').count() == len(cat['sections']), f"{len(cat['sections'])} subjects shown")
    nch = sum(len(s['chapters']) + len(s['extras']) for s in cat['sections'])
    ok(pg.locator('.chap').count() == nch, f'{nch} chapter rows shown')
    ok(pg.locator('#hello').inner_text().startswith('Hi,'), 'greets the signed-in person')
    ok(pg.locator('text=Read online').count() >= 2, '“Read online” cards for Maths and Accountancy')
    pg.screenshot(path=os.path.join(a.shots, 'home.png'), full_page=True)
    pg.fill('#q', 'disposal'); pg.wait_for_timeout(400)
    n = pg.locator('#results a.row').count(); ok(n >= 2, f'search “disposal” finds topics ({n})'); pg.screenshot(path=os.path.join(a.shots, 'search.png'))
    first = pg.locator('#results a.row').first.get_attribute('href'); pg.locator('#results a.row').first.click(); pg.wait_for_load_state('load'); pg.wait_for_timeout(500)
    hid = first.split('#')[1]
    ok(pg.evaluate(f'Math.abs(document.getElementById("{hid}").getBoundingClientRect().top) < 160'), 'topic link opens at the topic')
    ok(pg.locator('.rtoc a.on').count() == 1, 'topic menu highlights the current topic'); pg.screenshot(path=os.path.join(a.shots, 'reader-desktop.png'))
    print('Chips filter')
    pg.goto(B + '/'); pg.wait_for_load_state('networkidle'); pg.click('[data-f="acc"]'); ok(pg.locator('.subject').count() == 1, 'subject chip shows one subject'); pg.click('[data-f="all"]')

    print('Accounting Universe inside the Hub')
    ok(pg.locator('#featured a.feat', has_text='Accounting Universe').count() == 1 and pg.locator('#featured').bounding_box()['y'] < 450, 'Accounting Universe is featured at the top of the home page')
    ok(pg.locator('a.big', has_text='Accounting Universe').count() == 1 and pg.locator('a.pill.app').count() >= 8, 'Accountancy has the Accounting Universe card and a Practise link on 8 chapters')
    href = pg.locator('a.pill.app[title^="Rectification Lab"]').first.get_attribute('href')
    pg.goto(B + '/' + href); pg.wait_for_load_state('load'); pg.wait_for_timeout(400)
    ok('Rectification Lab' in pg.locator('#view h1').inner_text(), 'Chapter 17 Practise opens the Rectification Lab (signed in)')
    pg.goto(B + '/site/read/acc/ch05-detail.html'); pg.wait_for_load_state('load'); pg.click('a.rbtn.app'); pg.wait_for_load_state('load'); pg.wait_for_timeout(400)
    ok('#/equation' in pg.url and 'Assets = Capital + Liabilities' in pg.locator('#view h1').inner_text(), 'Practise on the Chapter 5 notes opens the Equation Simulator')
    pg.click('a.hublink'); pg.wait_for_load_state('networkidle'); ok(pg.locator('#q').count() == 1, '← Study Hub in the app returns to the Hub')

    print('Every reading page at phone width (390 px)')
    m = br.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True); no_fonts(m)
    m.add_cookies([{'name': c.name, 'value': c.value, 'url': B} for c in jar])
    mp = m.new_page(); watch(mp)
    over = []
    for r in reads:
        mp.goto(B + '/' + r); mp.wait_for_load_state('load')
        sw = mp.evaluate('document.documentElement.scrollWidth')
        if sw > 392: over.append((r, sw))
    ok(not over, f'{len(reads)} reading pages fit the phone width' + (f' — overflow: {over[:6]}' if over else ''))
    mp.goto(B + '/site/read/acc/ch15-detail.html'); mp.wait_for_load_state('load')
    mp.screenshot(path=os.path.join(a.shots, 'reader-phone.png'))
    mp.click('#tocBtn'); mp.wait_for_timeout(350); ok(mp.evaluate('document.getElementById("toc").getBoundingClientRect().left < 390'), 'topic drawer opens on a phone')
    mp.screenshot(path=os.path.join(a.shots, 'reader-phone-topics.png'))
    mp.locator('.rtoc a').nth(8).click(); mp.wait_for_timeout(400)
    ok(mp.evaluate('document.getElementById("toc").getBoundingClientRect().left >= 389'), 'drawer closes after choosing a topic')
    tid = mp.evaluate('document.querySelector(".rtoc a.on") && document.querySelector(".rtoc a.on").getAttribute("href")')
    mp.goto(B + '/site/read/acc/ch15-detail.html'); mp.wait_for_load_state('load'); mp.wait_for_timeout(300)
    ok(mp.locator('#rtoast').is_visible() and mp.evaluate('scrollY') > 300, f'reopening resumes at the last topic ({tid})')
    mp.goto(B + '/site/read/acc/ch19-detail.html'); mp.wait_for_load_state('load'); mp.screenshot(path=os.path.join(a.shots, 'reader-phone-final-accounts.png'), full_page=False)
    mp.goto(B + '/site/read/maths/ch07-cheat.html'); mp.wait_for_load_state('load'); mp.screenshot(path=os.path.join(a.shots, 'reader-phone-cheat.png'))
    mp.goto(B + '/'); mp.wait_for_load_state('networkidle'); ok(mp.evaluate('document.documentElement.scrollWidth') <= 392, 'home page fits the phone width')
    ok(mp.locator('#recent a').count() >= 3, 'recently opened list is filled'); mp.screenshot(path=os.path.join(a.shots, 'home-phone.png'), full_page=True)

    print('PDF reader')
    v = B + '/site/view.html?f=' + urllib.parse.quote('CBSE-11/Applied-Maths/Study-Guides/chapter-pdfs/ch07_detail.pdf') + '&t=Calculus'
    mp.goto(v); mp.wait_for_selector('.page canvas', timeout=20000); mp.wait_for_timeout(600)
    ok(mp.locator('#pcount').inner_text() == '/ 16', 'PDF opens with 16 pages')
    ink = mp.evaluate('(() => { const c = document.querySelector(".page canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4000) if (d[i] < 200) n++; return n; })()')
    ok(ink > 20, 'first page is drawn (not blank)')
    mp.fill('#pno', '6'); mp.dispatch_event('#pno', 'change'); mp.wait_for_timeout(700); mp.screenshot(path=os.path.join(a.shots, 'pdf-phone.png'))
    mp.goto(v); mp.wait_for_selector('.page canvas', timeout=20000); mp.wait_for_timeout(800)
    ok(mp.locator('#toast').is_visible() and mp.input_value('#pno') in ('6', '7'), 'PDF reopens at the page where you stopped')

    print('Offline copy (service worker)')
    mp.goto(B + '/'); mp.wait_for_load_state('networkidle')
    ok(mp.evaluate('navigator.serviceWorker.ready.then(r => !!r.active)'), 'service worker is active')
    mp.goto(B + '/site/read/acc/ch13-detail.html'); mp.wait_for_load_state('networkidle'); mp.wait_for_timeout(400)
    m.set_offline(True)
    try:
        mp.goto(B + '/site/read/acc/ch13-detail.html'); ok(mp.locator('.chead h2').inner_text().strip().startswith('Bank'), 'a page opened before still works offline')
        mp.goto(B + '/'); ok(mp.locator('#offline').is_visible(), 'home shows the offline note')
    finally:
        m.set_offline(False)

    print('Sign out')
    pg.goto(B + '/'); pg.wait_for_load_state('networkidle'); pg.click('#logout'); pg.wait_for_url('**/login**', timeout=10000)
    ok('/login' in pg.url, 'sign out returns to the sign-in page')
    ok(not errs, 'no script errors' + (f': {errs[:4]}' if errs else ''))
    br.close()

print('\nRESULT:', 'all checks passed' if not problems else f'{len(problems)} problem(s)')
sys.exit(1 if problems else 0)
