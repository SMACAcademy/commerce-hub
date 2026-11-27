"""BRS lab (Ch 13): every illustration recomputed in Python from both starting points; builders driven; checks."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
# items as (amount, effect on pass book vs cash book: +1 higher / -1 lower, amend?)
def pb_from_cb(start, items): return start + sum(a * e for a, e, _ in items)
def cb_from_pb(start, items): return start - sum(a * e for a, e, _ in items)
def amend(start, items): return start + sum(a * e for a, e, m in items if m)
ARUN = [(15600, 1, 0), (22400, -1, 1), (350, -1, 1), (1200, 1, 1), (8000, 1, 1), (4500, -1, 1)]; ARUN = [(a, e, m) for a, e, m in ARUN]
assert pb_from_cb(48500, ARUN) == 46050
NEHA = [(6500, -1, 0), (15200, 1, 0), (2400, 1, 1), (180, -1, 1), (3000, -1, 1), (2600, -1, 1)]; assert cb_from_pb(62750, NEHA) == 57430
PATEL = [(14000, 1, 0), (9500, -1, 0), (2100, -1, 1), (250, -1, 1), (6000, 1, 1), (1800, -1, 1)]; assert pb_from_cb(-36000, PATEL) == -29650
RAO = [(21000, -1, 0), (16500, 1, 0), (3200, -1, 1), (1500, 1, 1), (2000, -1, 0), (1000, 1, 1)]; assert cb_from_pb(-45000, RAO) == -37800
IYER = [(8500, 1, 0), (15000, -1, 0), (5600, 1, 1), (900, 1, 1), (2000, 1, 0), (600, -1, 1), (15000, -1, 1), (500, -1, 1)]; assert pb_from_cb(12000, IYER) == -2100
FERN = [(12000, 1, 0), (16800, -1, 0), (450, -1, 1), (1350, 1, 1), (3000, 1, 1), (6200, -1, 1), (4000, -1, 1), (200, -1, 1)]
assert amend(30500, FERN) == 24000 and pb_from_cb(30500, FERN) == 19200 and pb_from_cb(24000, [i for i in FERN if not i[2]]) == 19200
MEHTA = [(1800, -1, 1), (200, -1, 1), (5000, 1, 1), (9000, 1, 0), (6500, -1, 0)]; assert amend(-18000, MEHTA) == -15000 and pb_from_cb(-18000, MEHTA) == -12500
LAK = [(3800, 1, 0), (3000, 1, 1), (420, 1, 1), (4200, -1, 0), (150, -1, 1)]; assert pb_from_cb(22400, LAK) == 25270
SUN = [(9000, 1, 0), (5000, -1, 0), (500, -1, 1), (3000, 1, 1)]; assert pb_from_cb(40000, SUN) == 46500 and amend(40000, SUN) == 42500
plus = lambda start, items: max(start, 0) + sum(a for a, e, _ in items if e > 0); minus = lambda start, items: max(-start, 0) + sum(a for a, e, _ in items if e < 0)
exp = {'a1': 46050, 'a2': plus(48500, ARUN), 'n1': 57430, 'n2': plus(62750, [(a, -e, m) for a, e, m in NEHA]) and (sum(a for a, e, _ in NEHA if e > 0)), 'p1': 29650, 'r1': 37800, 'i1': 2100, 'i2': plus(12000, IYER), 'l1': 25270,
       'f1': 24000, 'f2': 19200, 'm1': 15000, 'm2': 12500, 's1': 46500, 's2': 42500, 't1': 22500, 't2': 11000, 't3': 4500, 'q5': 14000, 'q6': 4800}
# Neha minus column (from the pass book): items with eff '+' go to Minus
exp['n2'] = sum(a for a, e, _ in NEHA if e > 0); assert exp['n2'] == 17600 and exp['a2'] == 73300 and exp['i2'] == 29000
typed = {'f3': 'unpresented cheques and uncollected cheques', 't4': 'minus', 'q8': 'plus', 'w1': 'timing'}
wrong = {'f3': 'bank charges and dishonoured cheque', 't4': 'plus', 'q8': 'minus', 'w1': 'errors', 'a1': '73300', 'p1': '42350', 'r1': '52200', 'i1': '2100.9', 'f1': '19200', 'm1': '21000'}
URL = 'file://' + _LABS + '/chapter-labs/Bank_Reconciliation_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots13/{t}.png', full_page=True)
    js = pg.evaluate('Object.fromEntries(Object.keys(SETS).map(k => [k, [brs(SETS[k]).result, SETS[k].amend ? amended(SETS[k]).bal : null, brs(SETS[k], SETS[k].from === "CB" ? "PB" : "CB", brs(SETS[k]).result).result]]))')
    print('JS engine results:', js)
    for k, v in {'arun': 46050, 'neha': 57430, 'patel': -29650, 'rao': -37800, 'iyer': -2100, 'fern': 19200, 'mehta': -12500, 'lakshmi': 25270, 'sun': 46500}.items(): assert js[k][0] == v, (k, js[k])
    for k, v in {'fern': 24000, 'mehta': -15000, 'sun': 42500}.items(): assert js[k][1] == v, (k, js[k])
    print('reverse direction returns the starting balance:', all(abs(js[k][2] - S) < 1e-6 for k, S in {'arun': 48500, 'neha': 62750, 'patel': -36000, 'rao': -45000, 'iyer': 12000, 'lakshmi': 22400}.items()))
    # BRS builder: Rao (from pass book, overdraft) fully, choose correct each time, then flip
    pg.click('#tabs [data-tab="build"]'); pg.wait_for_timeout(150); pg.click('[data-bk="rao"]'); pg.wait_for_timeout(150)
    for i in range(10):
        if pg.locator('#bqFlip').count(): break
        pg.evaluate('''() => { const S = SETS[BK], it = S.items[BQ.i], correct = BQ.from === 'CB' ? it.eff === '+' : it.eff === '−'; document.querySelector(`#bqQ .po[data-p="${correct ? 1 : 0}"]`).click(); }'''); pg.click('#bqNext'); pg.wait_for_timeout(30)
    out = pg.inner_text('#bqOut'); print('builder rao: 37,800 overdraft shown:', '37,800' in out and 'Overdraft as per Cash Book' in out, '|', pg.inner_text('#bqQ')[:35].replace('\n', ' '))
    pg.click('#bqFlip'); pg.wait_for_timeout(100)
    for i in range(10):
        if pg.locator('#bqFlip').count(): break
        pg.evaluate('''() => { const S = SETS[BK], it = S.items[BQ.i], correct = BQ.from === 'CB' ? it.eff === '+' : it.eff === '−'; document.querySelector(`#bqQ .po[data-p="${correct ? 1 : 0}"]`).click(); }'''); pg.click('#bqNext'); pg.wait_for_timeout(30)
    out = pg.inner_text('#bqOut'); print('flipped builder returns 45,000 pass-book overdraft:', '45,000' in out and 'Overdraft as per Pass Book' in out); pg.screenshot(path='shots13/build_done.png', full_page=True)
    pg.click('#tabs [data-tab="amend"]'); pg.wait_for_timeout(150)
    for i in range(10):
        if pg.locator('#aqAgain').count(): break
        pg.evaluate('''() => { const it = SETS[AK].items[AQ.i]; document.querySelector(`#aqQ .po[data-k="${AMEND.has(it.cat) ? 0 : 1}"]`).click(); }'''); pg.click('#aqNext'); pg.wait_for_timeout(30)
    out = pg.inner_text('#aqOut'); print('amended cash book 24,000 and BRS 19,200 shown:', '24,000' in out and '19,200' in out); pg.screenshot(path='shots13/amend_done.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(400)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6}
    print('examples', len(ans), 'mismatches', bad)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for k in ans:
        val = typed.get(k) or (str(ans[k]) if ans[k] is not None else pg.evaluate(f'EXS["{k}"].ansText'))
        fb = chk(k, val)
        if not fb.startswith('✓'): fails.append((k, val[:40], fb[:40]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    for t in ['brs', 'amend']:
        for _ in range(20): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText, isNaN(e.ans) ? "text" : e.ans])')
    print('generated', len(gen), 'bad:', [g for g in gen if 'undefined' in str(g) or 'NaN' in str(g) or 'null' in str(g[2]) or (g[3] != 'text' and g[3] != int(g[3]))])
    for g in random.sample(gen, 3): print('  ', g[0], '|', g[1][:100], '=>', str(g[2])[:40])
    gfails = []
    for e in pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.id, e.topic, isNaN(e.ans) ? e.ansText : String(e.ans)])'):
        if not chk(e[0], e[2]).startswith('✓'): gfails.append(e)
    print('generated check fails', gfails)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    qz = pg.inner_text('#quiz')[:16].replace('\n', ' ')
    pg.click('#tabs [data-tab="effect"]'); pg.wait_for_timeout(150)
    for i in range(26): pg.click('#eD .po >> nth=0'); pg.click('#eDNext')
    pg.click('#tabs [data-tab="match"]'); pg.wait_for_timeout(150)
    for i in range(13): pg.click('#mD .po >> nth=0'); pg.click('#mDNext')
    print('drills:', pg.inner_text('#mD')[:18].replace('\n', ' '), '| quiz:', qz, '| progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="build"]'); m.screenshot(path='shots13/m_build.png', full_page=True)
    print('ERRORS', errs)
