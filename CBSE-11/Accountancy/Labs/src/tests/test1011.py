"""Cash Book & Subsidiary Books lab (Ch 10, 11): cash-book balances and totals, day-book invoices and totals, petty cash,
all recomputed here independently from the transaction lists in the fragments."""
import os as _os, random, re
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright

# cash books: (opening cash, opening bank (+) / overdraft (-), [(cash delta, bank delta)...])
def run(oc, ob, moves): c, b = oc, ob; tc = oc if oc > 0 else 0; tb = ob if ob > 0 else 0
    # tc/tb = debit-side totals
MEERA = [-15000, 22500, -1800, 9600, -12000, -7500, -6000, 2000, 14800, -3000, -650, -1950, -8000]
m_cash = 48000 + sum(MEERA); m_tot = 48000 + sum(x for x in MEERA if x > 0)
assert m_cash == 41000 and m_tot == 96900
FRESH = [-(12000 + 600), 18000 + 900, -(10000 + 1800), 8000 + 400, -1200, -(6000 + 1080)]
f_cash = 20000 + sum(FRESH); f_tot = 20000 + sum(x for x in FRESH if x > 0)
assert f_cash == 14620 and f_tot == 47300
# Arjun: (cash delta, bank delta)
ARJ = [(-15000, 15000), (0, -47200), (18900, 0), (0, 24500), (12000, 0), (-12000, 12000), (0, -30000), (10000, -10000), (0, -24600), (-4200, 0), (0, 16000), (0, -5000), (0, -6500), (0, 8000), (0, -150), (0, 900), (0, -18000)]
cash_before = 25000 + sum(c for c, _ in ARJ); dep = cash_before - 5000; ARJ.append((-dep, dep))
a_cash = 25000 + sum(c for c, _ in ARJ); a_bank = 140000 + sum(b for _, b in ARJ)
a_tlc = 25000 + sum(c for c, _ in ARJ if c > 0); a_tlb = 140000 + sum(b for _, b in ARJ if b > 0)
assert dep == 29700 and a_cash == 5000 and a_bank == 104650 and a_tlc == 65900 and a_tlb == 246100
HAR = [(30000, 0), (-25000, 25000), (0, -18500), (-6000, 0), (0, -30000), (0, 15000), (0, 3000), (4000, -4000), (-5500, 0), (0, -650), (0, -15000)]
h_cash = 8000 + sum(c for c, _ in HAR); h_bank = -22000 + sum(b for _, b in HAR)
assert h_cash == 5500 and h_bank == -47150
# petty cash
PAY = [(120, 0), (250, 0), (380, 2), (460, 1), (310, 3), (540, 2), (450, 4), (160, 2), (290, 1), (175, 0), (220, 3), (300, 4), (180, 4)]
p_tot = sum(a for a, _ in PAY); p_cols = [sum(a for a, k in PAY if k == c) for c in range(5)]
assert p_tot == 3835 and p_cols == [545, 750, 1080, 530, 930]
# day books
def inv(items, td=0, gst=None, inter=False):
    g = sum(q * r for q, r in items); n = g - g * td / 100; t = n * (gst or 0) / 100; return n, t, n + t
vP = [inv([(100, 450), (80, 380)], 10), inv([(60, 420)], 5), inv([(40, 250)], 10)]; vS = [inv([(50, 520), (30, 440)], 5), inv([(40, 480)]), inv([(20, 300)], 5)]
assert [x[2] for x in vP] == [67860, 23940, 9000] and sum(x[2] for x in vP) == 100800 and [x[2] for x in vS] == [37240, 19200, 5700] and sum(x[2] for x in vS) == 62140
bP = [inv([(40, 2500), (25, 1600)], 10, 18), inv([(30, 3200)], 5, 18, True), inv([(50, 400)], 0, 18)]
bS = [inv([(20, 3200)], 5, 18), inv([(15, 4000)], 10, 18, True), inv([(10, 2100), (30, 550)], 0, 18)]
bPR = [inv([(4, 2500)], 10, 18), inv([(10, 3200)], 5, 18, True)]; bSR = [inv([(5, 3200)], 5, 18), inv([(10, 550)], 0, 18)]
assert [x[2] for x in bP] == [148680, 107616, 23600] and sum(x[2] for x in bP) == 279896 and sum(x[0] for x in bP) == 237200
assert [x[2] for x in bS] == [71744, 63720, 44250] and sum(x[2] for x in bS) == 179714 and sum(x[0] for x in bS) == 152300
assert sum(x[2] for x in bPR) == 46492 and sum(x[0] for x in bPR) == 39400 and sum(x[2] for x in bSR) == 24426 and sum(x[0] for x in bSR) == 20700
bP_cgst = sum(x[1] / 2 for x in bP[::2]); bP_igst = bP[1][1]; bS_cgst = (bS[0][1] + bS[2][1]) / 2
assert bP_cgst == 13140 and bP_igst == 16416 and bS_cgst == 8847
exp = {'m1': m_cash, 'm2': m_tot, 'f1': f_cash, 'f2': f_tot, 'a1': a_cash, 'a2': a_bank, 'a3': dep, 'a4': a_tlb, 'a5': 24600, 'h1': -h_bank, 'h2': h_cash, 'k1': 52860, 'k2': 3500, 'd1': 25200,
       'p1': p_tot, 'p2': 5000 - p_tot, 'p3': p_cols[2], 'p4': p_cols[0], 'p5': 2580,
       'vidyaP_1': 67860, 'vidyaP_2': 23940, 'vidyaP_3': 9000, 'vidyaS_1': 37240, 'vidyaS_2': 19200, 'vidyaS_3': 5700, 'balajiP_1': 148680, 'balajiP_2': 107616, 'balajiP_3': 23600, 'balajiS_1': 71744, 'balajiS_2': 63720, 'balajiS_3': 44250, 'balajiPR_1': 10620, 'balajiPR_2': 35872, 'balajiSR_1': 17936, 'balajiSR_2': 6490,
       'vPt': 100800, 'vSt': 62140, 'bPt': 279896, 'bPn': 237200, 'bPc': 13140, 'bPi': 16416, 'bSt': 179714, 'bSn': 152300, 'bSc': 8847, 'bPRt': 46492, 'bPRn': 39400, 'bSRt': 24426, 'bSRn': 20700, 'bK': 161660, 'bL': 53808, 'bX': 233404, 'bI': 12330,
       'jp1': 425000, 'jp2': 9440, 'jp3': 14160, 'jp4': 592340, 'mf1': 56700, 'mf2': 9450, 'mf3': 100000, 'mf4': 42000, 'mf5': 21240}
typed = {'k3': 'i and iii', 'd2': 'impossible', 'wb1': 'Journal Proper', 'wb2': 'Cash Book', 'wb3': 'credit note'}
wrong = {'k3': 'i and ii', 'd2': 'possible', 'wb1': 'Purchases Book', 'wb3': 'debit note', 'a2': '140000', 'h1': '22000', 'balajiP_1': '126000', 'mf5': '23600', 'p1': '1165', 'a3': '34700'}
URL = 'file://' + _LABS + '/chapter-labs/Cash_Book_Subsidiary_Books_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots1011/{t}.png', full_page=True)
    print('JS cash books vs python:', pg.evaluate('Object.fromEntries(Object.keys(CBRUNS).map(k => [k, [cbBal(CBRUNS[k]).cash, cbBal(CBRUNS[k]).bank]]))'), '| expect meera 41000, fresh 14620, arjun 5000/104650, harsh 5500/-47150')
    # drive Arjun's run choosing the right key each time
    pg.click('#tabs [data-tab="cb"]'); pg.wait_for_timeout(200)
    for i in range(30):
        if pg.locator('#cbAgain').count(): break
        pg.evaluate('''() => { const t = CBRUNS[CBK].tx[CBS.i]; document.querySelector(`#cbQ .po[data-k="${t.k}"]`).click(); }'''); pg.click('#cbNext'); pg.wait_for_timeout(30)
    txt = pg.inner_text('#cbQ') + pg.inner_text('#cbBook'); print('cash book builder:', txt[:40].replace('\n', ' '), '| 1,04,650 shown:', '1,04,650' in txt, '| 2,46,100 shown:', '2,46,100' in txt)
    pg.screenshot(path='shots1011/cb_done.png', full_page=True)
    pg.click('[data-cbk="harsh"]'); pg.wait_for_timeout(200)
    for i in range(20):
        if pg.locator('#cbAgain').count(): break
        pg.evaluate('''() => { const t = CBRUNS[CBK].tx[CBS.i]; document.querySelector(`#cbQ .po[data-k="${t.k}"]`).click(); }'''); pg.click('#cbNext'); pg.wait_for_timeout(30)
    txt = pg.inner_text('#cbBook'); print('harsh overdraft 47,150 shown:', '47,150' in txt and 'overdraft' in txt)
    pg.click('#tabs [data-tab="petty"]'); pg.wait_for_timeout(200)
    for i in range(13):
        pg.evaluate('''() => { const p = PETTY.pay[PCS.order[PCS.i]]; document.querySelector(`#pcQ .po[data-k="${p[3]}"]`).click(); }'''); pg.click('#pcNext'); pg.wait_for_timeout(30)
    txt = pg.inner_text('#pcBook'); print('petty book: 3,835 and 1,165 shown:', '3,835' in txt and '1,165' in txt)
    pg.click('#tabs [data-tab="day"]'); pg.wait_for_timeout(200)
    for i in range(3):
        pg.evaluate('''() => { document.querySelector('#dbAmt').value = invCalc(DAYBOOKS[DBK].inv[DBI[DBK]]).total; }'''); pg.click('#dbChk'); pg.wait_for_timeout(50); pg.click('#dbNext'); pg.wait_for_timeout(50)
    txt = pg.inner_text('#dbBook'); print('purchases book total 2,79,896 and split 2,37,200 shown:', '2,79,896' in txt and '2,37,200' in txt and '16,416' in txt)
    pg.screenshot(path='shots1011/day_done.png', full_page=True)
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
    for t in ['inv', 'cb', 'petty']:
        for _ in range(15): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText, isNaN(e.ans) ? "text" : e.ans])')
    print('generated', len(gen), 'bad:', [g for g in gen if 'undefined' in str(g) or 'NaN' in str(g) or 'null' in str(g[2]) or (g[3] != 'text' and abs(g[3] - round(g[3], 2)) > 1e-9)])
    for g in random.sample(gen, 4): print('  ', g[0], '|', g[1][:90], '=>', str(g[2])[:40])
    gfails = []
    for e in pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.id, e.topic, isNaN(e.ans) ? e.ansText : String(e.ans)])'):
        if not chk(e[0], e[2]).startswith('✓'): gfails.append(e)
    print('generated check fails', gfails)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    qz = pg.inner_text('#quiz')[:16].replace('\n', ' ')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(150)
    for i in range(28): pg.click('#bD .po >> nth=0'); pg.click('#bDNext')
    for i in range(10): pg.click('#cD .po >> nth=0'); pg.click('#cDNext')
    print('drills:', pg.inner_text('#bD')[:18].replace('\n', ' '), '|', pg.inner_text('#cD')[:18].replace('\n', ' '), '| quiz:', qz)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="cb"]'); m.screenshot(path='shots1011/m_cb.png', full_page=True)
    print('ERRORS', errs)
