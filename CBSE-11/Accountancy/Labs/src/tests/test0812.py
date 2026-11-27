"""Journal & GST lab (Ch 7, 8, 12): every illustration entry must balance; journal totals, GST figures and set-offs are
recomputed here independently; typed entries in several formats must be accepted and wrong ones rejected."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright

def gst(list_, td=0, freight=0, rate=18, inter=False, inclusive=False):
    tv = list_ - list_ * td / 100 + freight
    if inclusive: tv = tv * 100 / (100 + rate)
    g = tv * rate / 100
    return tv, g, tv + g
def setoff(iI=0, iC=0, iS=0, oI=0, oC=0, oS=0):
    I = {'I': iI, 'C': iC, 'S': iS}; O = {'I': oI, 'C': oC, 'S': oS}
    for f, t in [('I', 'I'), ('I', 'C'), ('I', 'S'), ('C', 'C'), ('C', 'I'), ('S', 'S'), ('S', 'I')]:
        x = min(I[f], O[t]); I[f] -= x; O[t] -= x
    return {'cash': sum(O.values()), 'payI': O['I'], 'payC': O['C'], 'payS': O['S'], 'cfC': I['C'], 'cfI': I['I'], 'cfS': I['S']}
# independent checks of the textbook set-offs
assert setoff(72000, 10800, 10800, 54000, 22500, 22500) == {'cash': 11700, 'payI': 0, 'payC': 0, 'payS': 11700, 'cfC': 6300, 'cfI': 0, 'cfS': 0}
assert setoff(10800, 8640, 8640, 28800, 0, 0)['cash'] == 720 and setoff(0, 26100, 26100, 0, 29000, 29000)['cash'] == 5800
assert setoff(54000, 9000, 9000, 45000, 18000, 18000)['cash'] == 9000 and setoff(20000, 5000, 5000, 12000, 10000, 10000) == {'cash': 5000, 'payI': 0, 'payC': 0, 'payS': 5000, 'cfC': 3000, 'cfI': 0, 'cfS': 0}
assert setoff(23400, 0, 0, 0, 13500, 13500)['cash'] == 3600 and setoff(0, 19800, 19800, 0, 27000, 27000)['cash'] == 14400
exp = {'rT': 893200, 'kT': 1659240, 'sT': 313300, 'dT': 423600,
       'rtS': setoff(0, 26100, 26100, 0, 29000, 29000)['cash'], 'gS': 11700, 'gC': 6300, 'shS': 720, 'asha': 14400, 'kochi': 9000, 'st3': 5000, 'chain': 3600, 'chainT': 27000,
       'inv1': gst(82000, 10)[2], 'inv2': gst(5000)[2], 'inv3': gst(15000, 10)[2], 'inv4': gst(80000, 10, 2000)[2], 'inv5': gst(100000, 20, 4000)[2], 'inv6': gst(20000, 10)[1] / 2, 'inv7': gst(50000)[1], 'inv8': gst(50000, 20)[1],
       'inv9': gst(23600, inclusive=True)[0], 'inv10': gst(60000)[2], 'inv11': 640000 - 180000, 'dev2c': (40000 * 0.9 / 2) * 0.98}
assert exp['inv1'] == 87084 and exp['inv2'] == 5900 and exp['inv3'] == 15930 and exp['inv4'] == 87320 and exp['inv5'] == 99120 and exp['inv6'] == 1620 and abs(exp['inv9'] - 20000) < 1e-9 and exp['inv10'] == 70800 and exp['dev2c'] == 17640
# typed entries in various formats (hand-written, independent of the lab's ansText)
typed = {'r1': 'Cash A/c Dr 300000; Furniture A/c Dr 50000; To Capital A/c 350000', 'r3': 'Purchases A/c Dr. 54,000 / To Kapoor & Sons 54,000', 'r4': 'Machinery Dr 85000 / To Bank 80000 / To Cash 5000',
         'r8': 'Kapoor & Sons Dr 35000; To Bank A/c 34500; To Discount Received A/c 500', 'r9': 'Cash A/c Dr 35,500; Discount Allowed A/c Dr 500; To Neha Traders 36,000', 'r12': 'Drawings A/c Dr 3000; To Purchases A/c 3000',
         'r13': 'Rent A/c Dr 6000; Drawings A/c Dr 3000; To Cash A/c 9000', 'r17': 'Bank A/c Dr 50000; To Sunita Rao Loan 50000', 'r19': 'Cash A/c Dr 8500; Loss on sale of furniture A/c Dr 1500; To Furniture A/c 10000',
         'k2': 'Purchases A/c Dr 120000; Input CGST A/c Dr 10800; Input SGST A/c Dr 10800; To Raghav Traders 141600', 'k3': 'Purchases Dr 72000; Input IGST Dr 12960; To Bank 84960', 'k4': 'Arjun Stores Dr 177000; To Sales 150000; To Output CGST 13500; To Output SGST 13500',
         'k7': 'Raghav Dr 11800; To Purchases Return 10000; To Input CGST 900; To Input SGST 900', 'k9': 'Purchases A/c Dr 50000; Freight Inward A/c Dr 2000; Input CGST A/c Dr 1300; Input SGST A/c Dr 1300; To Sri Balaji Agencies 54600',
         'k11': 'Bank A/c Dr 152400; Discount Allowed A/c Dr 1000; To Arjun Stores 153400', 'k14': 'Drawings A/c Dr 5900; To Purchases A/c 5000; To Input CGST A/c 450; To Input SGST A/c 450',
         's1': 'Loss by Fire A/c Dr 3000; Insurance Claim A/c Dr 12000; To Purchases A/c 15000', 's5': 'Cash A/c Dr 10000; Bad Debts A/c Dr 15000; To Rohit 25000', 's6': 'Cash A/c Dr 6000; To Bad Debts Recovered A/c 6000',
         's12': 'Bank A/c Dr 34000; To Machinery A/c 30000; To Profit on Sale of Machinery A/c 4000', 's15': 'Capital A/c Dr 1800; To Interest on Drawings A/c 1800', 's17': 'Salaries A/c Dr 8000; To Outstanding Salaries A/c 8000',
         'd1': 'Purchases A/c Dr 36000; To Bank A/c 17640; To Discount Received A/c 360; To Vora Bros 18000', 'd2': 'Cash A/c Dr 37485; Discount Allowed A/c Dr 765; Ketan Dr 12750; To Sales A/c 51000',
         'd4': 'Bank A/c Dr 23600; To Sales A/c 20000; To Output CGST A/c 1800; To Output SGST A/c 1800', 'd7': 'Drawings A/c Dr 70800; To Bank A/c 70800', 'd17': 'Drawings A/c Dr 8000; Cash A/c Dr 5000; To Bank A/c 13000',
         'a5': 'Cash A/c Dr 27500; To Kiran 15000; To Raman 10000; To Commission Received A/c 2500', 'a6': 'Machinery A/c Dr 100000; Input CGST A/c Dr 9000; Input SGST A/c Dr 9000; To Bank A/c 50000; To Kirloskar Ltd. 68000',
         'g1': 'Purchases A/c Dr 400000; Input IGST A/c Dr 72000; To Rathore Traders 472000', 'sh1': 'Purchases A/c Dr 108000; Input CGST A/c Dr 9720; Input SGST A/c Dr 9720; To Patil Bros 127440',
         'm1': 'Arora & Co. Dr 59000; To Sales A/c 50000; To Output CGST A/c 4500; To Output UTGST A/c 4500',
         'm3': 'Cash A/c Dr 25000; Bank A/c Dr 150000; Stock A/c Dr 80000; Anil Dr 30000; Bina Dr 20000; Furniture A/c Dr 40000; Machinery A/c Dr 120000; To Charu 35000; To Bank Loan A/c 60000; To Capital A/c 370000'}
wrong = {'r3': 'Purchases A/c Dr 60000; To Kapoor & Sons 60000', 'r12': 'Drawings A/c Dr 3000; To Sales A/c 3000', 'r8': 'Kapoor & Sons Dr 34500; To Bank A/c 34500', 'k2': 'Purchases A/c Dr 141600; To Raghav Traders 141600',
         'k4': 'Arjun Stores Dr 177000; To Sales 150000; To Output IGST 27000', 'k14': 'Drawings A/c Dr 5000; To Purchases A/c 5000', 's6': 'Cash A/c Dr 6000; To Rohit 6000', 's15': 'Interest on Drawings A/c Dr 1800; To Capital A/c 1800',
         'd7': 'Computer A/c Dr 60000; Input CGST Dr 5400; Input SGST Dr 5400; To Bank 70800', 'a6': 'Machinery A/c Dr 118000; To Bank A/c 50000; To Kirloskar Ltd. 68000', 'r1': 'Capital A/c Dr 350000; To Cash A/c 300000; To Furniture A/c 50000',
         'inv1': '82000', 'gC': '11700', 'gS': '6300', 'inv9': '23600'}
URL = 'file://' + _LABS + '/chapter-labs/Journal_GST_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots0812/{t}.png', full_page=True)
    # every illustration entry balances; journal totals match the fragments
    bal = pg.evaluate('''Object.entries(ILL).map(([k, L]) => [k, L.every(e => Math.abs(e.dr.reduce((s, l) => s + l[1], 0) - e.cr.reduce((s, l) => s + l[1], 0)) < 1e-6), L.reduce((s, e) => s + e.dr.reduce((t, l) => t + l[1], 0), 0)])''')
    print('entries balance:', [(k, ok) for k, ok, _ in bal if not ok] or 'all')
    totals = {k: t for k, _, t in bal}; print('journal totals:', {k: totals[k] for k in ('rohan', 'kavya', 'simran', 'dev')}, 'ravit', totals['ravit'], 'gupta', totals['gupta'], 'sharma', totals['sharma'])
    assert totals['rohan'] == 893200 and totals['kavya'] == 1659240 and totals['simran'] == 313300 and totals['dev'] == 423600
    # Ravi Traders / Gupta / Sharma journal totals incl. set-off entries, as printed in Ch 12: 8,38,200 / 13,61,600 / 4,64,540
    so = pg.evaluate('''[["ravit"], ["gupta"], ["sharma"]].map(([k]) => { const r = setoff(SETOFFS[k]); return r.entries.reduce((s, e) => s + e.dr.reduce((t, l) => t + l[1], 0), 0); })''')
    print('ch12 journal totals incl. set-off:', totals['ravit'] + so[0], totals['gupta'] + so[1], totals['sharma'] + so[2], '(expected 838200 1361600 464540)')
    assert totals['ravit'] + so[0] == 838200 and totals['gupta'] + so[1] == 1361600 and totals['sharma'] + so[2] == 464540
    # GST calculator and set-off machine agree with Python
    pg.click('#tabs [data-tab="gst"]'); pg.wait_for_timeout(200)
    for k, want in [('arora', 87084), ('ch12', 87320), ('comp', 99120), ('incl', 23600), ('inter', 47200), ('five', 54600)]:
        pg.click(f'[data-gp="{k}"]'); pg.wait_for_timeout(100); txt = pg.inner_text('#gOut')
        if f'{want:,}'.replace(',', '') not in txt.replace(',', ''): print('GST preset mismatch', k, want)
    pg.click('#tabs [data-tab="setoff"]'); pg.wait_for_timeout(200)
    for k, want in [('gupta', 11700), ('sharma', 720), ('ravit', 5800), ('kochi', 9000), ('st3', 5000), ('retail', 3600), ('asha', 14400)]:
        pg.click(f'[data-so="{k}"]'); pg.wait_for_timeout(100); cash = pg.evaluate('setoff(SO).cash')
        if cash != want: print('set-off mismatch', k, cash, want)
    pg.screenshot(path='shots0812/setoff_gupta.png', full_page=True)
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
        if not fb.startswith('✓'): fails.append((k, val[:50], fb[:40]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    for t in ['entry', 'gst', 'setoff']:
        for _ in range(20): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText, isNaN(e.ans) ? "text" : e.ans])')
    print('generated', len(gen), 'bad:', [g for g in gen if 'undefined' in str(g) or 'NaN' in str(g) or 'null' in str(g[2]) or (g[3] != 'text' and g[3] != int(g[3]))])
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[1][:90], '=>', str(g[2])[:90])
    gfails = []
    for e in pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.id, e.topic, isNaN(e.ans) ? e.ansText : String(e.ans)])'):
        if not chk(e[0], e[2]).startswith('✓'): gfails.append(e)
    print('generated check fails', gfails)
    # generated entries balance
    gb = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g") && e.p && e.p.e).every(e => Math.abs(e.p.e.dr.reduce((s, l) => s + l[1], 0) - e.p.e.cr.reduce((s, l) => s + l[1], 0)) < 1e-6)')
    print('generated entries balance:', gb)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz done:', pg.inner_text('#quiz')[:30].replace('\n', ' '))
    pg.click('#tabs [data-tab="vouch"]'); pg.wait_for_timeout(150)
    for i in range(17): pg.click('#vD .po >> nth=0'); pg.click('#vDNext')
    for i in range(10): pg.click('#sD .po >> nth=0'); pg.click('#sDNext')
    print('voucher drills:', pg.inner_text('#vD')[:20].replace('\n', ' '), '|', pg.inner_text('#sD')[:20].replace('\n', ' '))
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(150)
    for i in range(16): pg.click('#wD .po >> nth=0'); pg.click('#wDNext')
    print('which drill:', pg.inner_text('#wD')[:20].replace('\n', ' '))
    # entry builder: fill the grid for Rohan Apr 3 correctly, then with a wrong side
    pg.click('#tabs [data-tab="build"]'); pg.wait_for_timeout(200)
    def fill_grid(lines):
        rows = pg.locator('#bGrid .jg-row')
        for i, (acc, side, amt) in enumerate(lines):
            rows.nth(i).locator('.jg-acc').fill(acc); rows.nth(i).locator('.jg-side').select_option(side); rows.nth(i).locator('.jg-amt').fill(str(amt))
        pg.click('#bChk'); pg.wait_for_timeout(100); return pg.inner_text('#bFb')
    print('builder correct:', fill_grid([('Purchases A/c', 'DR', 54000), ('Kapoor & Sons', 'CR', 54000)])[:30])
    pg.click('#bNext'); pg.wait_for_timeout(100)   # Apr 4 machinery
    print('builder wrong side:', fill_grid([('Machinery A/c', 'CR', 85000), ('Bank A/c', 'CR', 80000), ('Cash', 'CR', 5000)]).replace('\n', ' | ')[:120])
    pg.screenshot(path='shots0812/build_feedback.png', full_page=True)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="build"]'); m.screenshot(path='shots0812/m_build.png', full_page=True)
    m.click('#tabs [data-tab="gst"]'); m.screenshot(path='shots0812/m_gst.png', full_page=True)
    print('ERRORS', errs)
