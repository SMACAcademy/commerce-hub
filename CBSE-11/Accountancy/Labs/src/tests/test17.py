"""Rectification lab (Ch 17): entries, Suspense totals and profit statements recomputed in Python; trainers driven."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
NOM = ('purchases', 'sales', 'wages', 'salary', 'rent', 'repairs', 'discount', 'commission', 'office expenses', 'purchases return', 'returns outwards')
def nom(a): a = a.lower(); return not a.startswith(('suspense', 'drawings', 'capital')) and any(a.startswith(n) for n in NOM)
S = 'Suspense'
# set -> list of (dr lines, cr lines)
RAGHAV = [([('Sales', 2000)], [(S, 2000)]), ([('Furniture', 8000)], [('Purchases', 8000)]), ([(S, 900)], [('Mohan', 900)]), ([(S, 1200)], [('Kiran', 1200)]), ([('Salary', 2700)], [(S, 2700)]), ([('Discount Allowed', 250), ('Discount Received', 250)], [(S, 500)]), ([('Drawings', 1500)], [('Purchases', 1500)]), ([('Usha', 600)], [('Asha', 600)])]
POOJA = [([(S, 700)], [('Purchases Return', 700)]), ([('Sales', 12000)], [('Machinery', 12000)]), ([('Rent', 4000)], [('Gupta', 4000)]), ([('Purchases', 3600), ('Sales', 3600)], [('Gopal', 7200)]), ([('Wages', 1800)], [(S, 1800)]), ([(S, 2500)], [('Nisha', 2500)]), ([(S, 10000)], [('Varun', 10000)])]
NEEL = [([(S, 1500)], [('Sales', 1500)]), ([('Repairs', 5000)], [('Building', 5000)]), ([('Purchases', 2000)], [('Ravi', 2000)]), ([(S, 1800)], [('Commission Paid', 900), ('Commission Received', 900)])]
SNEHA = [([(S, 3600)], [('Kunal', 3600)]), ([(S, 900)], [('Returns Outwards', 900)])]
def sus(entries): dr = sum(v for d, c in entries for a, v in d if a == S); cr = sum(v for d, c in entries for a, v in c if a == S); return dr, cr
def profit(entries): return sum(v for d, c in entries for a, v in c if nom(a)) - sum(v for d, c in entries for a, v in d if nom(a))
rd, rc = sus(RAGHAV); assert rc - rd == 3100 and 62500 + profit(RAGHAV) == 66800
pd, pc = sus(POOJA); assert pd == 13200 and pc + 11400 == 13200 and 85000 + profit(POOJA) == 60700
nd, nc = sus(NEEL); assert nd == 3300 and profit(NEEL) == -3700
sd, sc = sus(SNEHA); assert sd - 2700 == 1800 and profit(SNEHA) == 900
exp = {'d1': 3100, 'd2': 66800, 'd3': 13200, 'd4': 60700, 'd5': 3700, 'd6': 3300, 'd7': 1800, 'd8': 900, 'd9': 900, 'd10': 900, 'd11': 1500}
typed = {'ek1': 'Purchases A/c Dr 6000; To Rohan 6000', 'ek2': 'Sunita Dr 8000; To Purchases A/c 4000; To Sales A/c 4000', 'ek3': 'Machinery A/c Dr 25000; To Purchases A/c 25000', 'ek4': 'Machinery A/c Dr 2000; To Wages A/c 2000', 'ek5': 'Vimal Dr 3000; To Vinod 3000', 'ek6': 'Sales A/c Dr 270; To Hari 270', 'ek7': 'Drawings A/c Dr 5000; To Office Expenses A/c 5000', 'ek8': 'Repairs A/c Dr 3500; To Building A/c 3500',
         'er2': 'Furniture A/c Dr 8000; To Purchases A/c 8000', 'er7': 'Drawings A/c Dr 1500; To Purchases A/c 1500', 'er8': 'Usha Dr 600; To Asha 600', 'ep2': 'Sales A/c Dr 12000; To Machinery A/c 12000', 'ep3': 'Rent A/c Dr 4000; To Mr. Gupta 4000', 'ep4': 'Purchases A/c Dr 3600; Sales A/c Dr 3600; To Gopal 7200', 'eq1': 'Shyam Dr 500; To Ram 500', 'eq5': 'Drawings A/c Dr 2000; To Purchases A/c 2000',
         'er1': 'Sales A/c Dr 2000; To Suspense A/c 2000', 'er3': 'Suspense A/c Dr 900; To Mohan 900', 'er4': 'Suspense A/c Dr 1200; To Kiran 1200', 'er5': 'Salary A/c Dr 2700; To Suspense A/c 2700', 'er6': 'Discount Allowed A/c Dr 250; Discount Received A/c Dr 250; To Suspense A/c 500', 'ep1': 'Suspense A/c Dr 700; To Purchases Return A/c 700', 'ep5': 'Wages A/c Dr 1800; To Suspense A/c 1800', 'ep6': 'Suspense A/c Dr 2500; To Nisha 2500', 'ep7': 'Suspense A/c Dr 10000; To Varun 10000', 'es1': 'Suspense A/c Dr 3600; To Kunal 3600', 'es2': 'Suspense A/c Dr 900; To Returns Outwards A/c 900', 'eq2': 'Sales A/c Dr 1000; To Suspense A/c 1000', 'eq3': 'Suspense A/c Dr 6000; To X 6000', 'eq4': 'Purchases A/c Dr 600; To Suspense A/c 600', 'el6': 'Wages A/c Dr 1500; To Suspense A/c 1500',
         'en1n': 'Suspense A/c Dr 1500; To Profit & Loss Adjustment A/c 1500', 'en2n': 'P&L Adjustment A/c Dr 5000; To Building A/c 5000', 'en3n': 'Profit and Loss Adjustment A/c Dr 2000; To Ravi 2000', 'en4n': 'Suspense A/c Dr 1800; To Profit & Loss Adjustment A/c 1800', 'd12': 'debit', 'd13': 'credit'}
wrong = {'ek2': 'Sunita Dr 4000; To Sales A/c 4000', 'ek5': 'Vinod Dr 3000; To Vimal 3000', 'er1': 'Suspense A/c Dr 2000; To Sales A/c 2000', 'ep7': 'Suspense A/c Dr 5000; To Varun 5000', 'eq3': 'Suspense A/c Dr 3000; To X 3000', 'ep4': 'Purchases A/c Dr 3600; To Gopal 3600', 'en2n': 'Repairs A/c Dr 5000; To Building A/c 5000', 'en1n': 'Suspense A/c Dr 1500; To Sales A/c 1500', 'd1': '5200', 'd2': '62500', 'd4': '85700', 'd7': '4500', 'd12': 'credit', 'd13': 'debit'}
URL = 'file://' + _LABS + '/chapter-labs/Rectification_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots17/{t}.png', full_page=True)
    js = pg.evaluate('''({r:[suspenseAcc("raghav").diff, profitStmt("raghav").profit], p:[suspenseAcc("pooja").rem, profitStmt("pooja").profit], n:[suspenseAcc("neel").rem, ofSet("neel").reduce((s, e) => s + profitEffect(e), 0)], s:[suspenseAcc("sneha").rem, ofSet("sneha").reduce((s, e) => s + profitEffect(e), 0)], nx:ofSet("neel").map(e => entryText(nextYear(e).dr, nextYear(e).cr))})''')
    print('JS suspense/profit:', js['r'], js['p'], js['n'], js['s']); assert js['r'] == [3100, 66800] and js['p'] == [0, 60700] and js['n'] == [0, -3700] and js['s'] == [1800, 900]
    print('next-year transform:', js['nx'])
    # suspense builder: fill correct → all right, account shown
    pg.click('#tabs [data-tab="suspense"]'); pg.wait_for_timeout(150)
    for k, want in [('raghav', '3,100'), ('pooja', 'closes'), ('sneha', 'Does not close'), ('neel', 'closes')]:
        pg.click(f'[data-sk="{k}"]'); pg.wait_for_timeout(120); pg.click('#sbFill'); pg.click('#sbGo'); pg.wait_for_timeout(80); t = pg.inner_text('#sbOut'); print(f'  suspense {k}: all right & "{want}":', t.startswith(f'{len(pg.query_selector_all(".sb-side"))}/') and want in t)
    pg.screenshot(path='shots17/suspense_neel.png', full_page=True)
    # profit tab: fill via profitEffect
    pg.click('#tabs [data-tab="profit"]'); pg.wait_for_timeout(150)
    for k, want in [('raghav', '66,800'), ('pooja', '60,700')]:
        pg.click(f'[data-pk="{k}"]'); pg.wait_for_timeout(120)
        pg.evaluate('''() => ofSet(PK).forEach(e => { const p = profitEffect(e); document.querySelector(`.pf-eff[data-id="${e.id}"]`).value = p === 0 ? '0' : p > 0 ? '+' : '-'; document.querySelector(`.pf-amt[data-id="${e.id}"]`).value = Math.abs(p); })''')
        pg.click('#pfGo'); pg.wait_for_timeout(80); t = pg.inner_text('#pfOut'); print(f'  profit {k}: all right & {want}:', t.startswith(f'{len(pg.query_selector_all(".pf-eff"))}/') and want in t)
    pg.screenshot(path='shots17/profit_pooja.png', full_page=True)
    # trainer: after-TB stage, answer 6 with the expected text; before stage note mode; next stage
    pg.click('#tabs [data-tab="fix"]'); pg.wait_for_timeout(150); pg.click('[data-st="after"]'); pg.wait_for_timeout(100)
    tr = 0
    for i in range(6):
        pg.fill('#fxEnt', pg.evaluate('(() => { const e = BYID[FX.order[FX.i]], en = entryFor(e, FX.stage); return entryText(en.dr, en.cr); })()')); pg.click('#fxChk'); pg.wait_for_timeout(40)
        if '✓' in pg.inner_text('#fxFb'): tr += 1
        pg.click('#fxNext'); pg.wait_for_timeout(40)
    pg.click('[data-st="before"]'); pg.wait_for_timeout(100); bn = 0
    for i in range(45):
        mode = pg.evaluate('!!document.querySelector("#fxAcc")')
        if mode:
            n = pg.evaluate('noteFor(BYID[FX.order[FX.i]])[0]'); pg.fill('#fxAcc', n['acc']); pg.select_option('#fxSide', n['side']); pg.fill('#fxAmt', str(n['amt'])); pg.click('#fxChk'); pg.wait_for_timeout(30)
            if '✓' in pg.inner_text('#fxFb'): bn += 1
            pg.click('#fxNext'); pg.wait_for_timeout(30)
        else: pg.click('#fxSkip'); pg.wait_for_timeout(20)
        if pg.locator('#fxAgain').count(): break
    pg.click('[data-st="next"]'); pg.wait_for_timeout(100); pg.click('#fxAgain') if pg.locator('#fxAgain').count() else None; pg.wait_for_timeout(50)
    pg.fill('#fxEnt', pg.evaluate('(() => { const e = BYID[FX.order[FX.i]], en = entryFor(e, "next"); return entryText(en.dr, en.cr); })()')); pg.click('#fxChk'); pg.wait_for_timeout(40); nx = '✓' in pg.inner_text('#fxFb')
    print('trainer: after 6/6:', tr == 6, '| before-TB note answers right:', bn, '| next-year check:', nx)
    pg.screenshot(path='shots17/fix.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(500)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6}
    print('examples', len(ans), 'mismatches', bad)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for k in ans:
        val = typed.get(k) or (str(ans[k]) if ans[k] is not None else pg.evaluate(f'EXS["{k}"].ansText'))
        fb = chk(k, val)
        if not fb.startswith('✓'): fails.append((k, val[:50], fb[:40]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    for t in ['entry', 'sus', 'profit']:
        for _ in range(20): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText, isNaN(e.ans) ? "text" : e.ans])')
    print('generated', len(gen), 'bad:', [g for g in gen if 'undefined' in str(g) or 'NaN' in str(g) or 'null' in str(g[2]) or 'Infinity' in str(g)])
    for g in random.sample(gen, 3): print('  ', g[0], '|', g[1][:100], '=>', str(g[2])[:60])
    gfails = []
    for e in pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.id, e.topic, isNaN(e.ans) ? e.ansText : String(e.ans)])'):
        if not chk(e[0], e[2]).startswith('✓'): gfails.append(e)
    print('generated check fails', gfails)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    qz = pg.inner_text('#quiz')[:16].replace('\n', ' ')
    pg.click('#tabs [data-tab="types"]'); pg.wait_for_timeout(150)
    nt = pg.evaluate('TITEMS.length'); ns = pg.evaluate('SITEMS.length')
    for i in range(nt): pg.click('#tD .po >> nth=0'); pg.click('#tDNext')
    for i in range(ns): pg.click('#sD .po >> nth=0'); pg.click('#sDNext')
    print('drills:', pg.inner_text('#sD')[:16].replace('\n', ' '), '| quiz:', qz, '| progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="suspense"]'); m.screenshot(path='shots17/m_suspense.png', full_page=True)
    print('ERRORS', errs)
