"""Ledger & Trial Balance lab (Ch 9, 14): every ledger balance and trial-balance total is recomputed here by an
independent Python posting of the same transactions; the fragments' printed figures are asserted too."""
import os as _os, random, re
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright

def post(opening, entries):
    bal = {}
    for name, amt, side in opening: bal[name] = bal.get(name, 0) + (amt if side == 'DR' else -amt)
    for dr, cr in entries:
        for n, v in dr: bal[n] = bal.get(n, 0) + v
        for n, v in cr: bal[n] = bal.get(n, 0) - v
        assert abs(sum(v for _, v in dr) - sum(v for _, v in cr)) < 1e-6, (dr, cr)
    return bal   # +ve = debit balance, -ve = credit balance
ISHA = [([('Cash', 200000)], [('Capital', 200000)]), ([('Bank', 120000)], [('Cash', 120000)]), ([('Purchases', 50000)], [('Gaurav', 50000)]), ([('Pooja', 36000)], [('Sales', 36000)]), ([('Cash', 18000)], [('Sales', 18000)]), ([('Furniture', 25000)], [('Bank', 25000)]),
        ([('Gaurav', 30000)], [('Bank', 29500), ('Discount Received', 500)]), ([('Cash', 20000)], [('Pooja', 20000)]), ([('Rent', 8000)], [('Cash', 8000)]), ([('Drawings', 5000)], [('Cash', 5000)]), ([('Gaurav', 2000)], [('Purchases Return', 2000)]), ([('Salaries', 10000)], [('Bank', 10000)])]
HAR_O = [('Cash', 25000, 'DR'), ('Bank', 150000, 'DR'), ('Stock', 80000, 'DR'), ('Anil', 30000, 'DR'), ('Bina', 20000, 'DR'), ('Furniture', 40000, 'DR'), ('Machinery', 120000, 'DR'), ('Charu', 35000, 'CR'), ('Bank Loan', 60000, 'CR'), ('Capital', 370000, 'CR')]
HARISH = [([('Anil', 40000)], [('Sales', 40000)]), ([('Cash', 29400), ('Discount Allowed', 600)], [('Anil', 30000)]), ([('Purchases', 25000)], [('Charu', 25000)]), ([('Charu', 35000)], [('Bank', 35000)]), ([('Bank', 20000)], [('Bina', 20000)]), ([('Bank Loan', 20000), ('Interest on Loan', 1500)], [('Bank', 21500)]),
          ([('Cash', 30000)], [('Sales', 30000)]), ([('Wages', 6000)], [('Cash', 6000)]), ([('Bank', 40000)], [('Cash', 40000)]), ([('Electricity Expenses', 3000)], [('Bank', 3000)])]
NEEL = [([('Bank', 300000)], [('Capital', 300000)]), ([('Purchases', 100000), ('Input CGST', 9000), ('Input SGST', 9000)], [('Sharma Bros', 118000)]), ([('Verma & Co.', 94400)], [('Sales', 80000), ('Output CGST', 7200), ('Output SGST', 7200)]), ([('Bank', 70800)], [('Sales', 60000), ('Output IGST', 10800)]),
        ([('Sharma Bros', 118000)], [('Bank', 118000)]), ([('Bank', 94400)], [('Verma & Co.', 94400)]), ([('Computer', 50000), ('Input CGST', 4500), ('Input SGST', 4500)], [('Bank', 59000)])]
ARJUN = [([('Cash', 150000)], [('Capital', 150000)]), ([('Bank', 80000)], [('Cash', 80000)]), ([('Purchases', 40000)], [('Bharat', 40000)]), ([('Chetan', 30000)], [('Sales', 30000)]), ([('Purchases', 15000)], [('Cash', 15000)]), ([('Cash', 22000)], [('Sales', 22000)]),
         ([('Bharat', 40000)], [('Bank', 39000), ('Discount Received', 1000)]), ([('Cash', 29500), ('Discount Allowed', 500)], [('Chetan', 30000)]), ([('Furniture', 12000)], [('Bank', 12000)]), ([('Rent', 6000)], [('Cash', 6000)]), ([('Drawings', 3000)], [('Cash', 3000)])]
RAM_O = [('Cash', 15000, 'DR'), ('Ramesh', 12000, 'CR')]
RAMESH = [([('Purchases', 18000)], [('Ramesh', 18000)]), ([('Ramesh', 12000)], [('Cash', 11800), ('Discount Received', 200)]), ([('Purchases', 5000)], [('Cash', 5000)]), ([('Ramesh', 1000)], [('Purchases Return', 1000)]), ([('Ramesh', 10000)], [('Cash', 10000)]), ([('Cash', 22000)], [('Sales', 22000)]), ([('Wages', 3000)], [('Cash', 3000)])]
B = {'isha': post([], ISHA), 'harish': post(HAR_O, HARISH), 'neel': post([], NEEL), 'arjun': post([], ARJUN), 'ramesh': post(RAM_O, RAMESH)}
tot = {k: sum(v for v in b.values() if v > 0) for k, b in B.items()}
for k, b in B.items():
    if k != 'ramesh': assert abs(sum(b.values())) < 1e-6, (k, b)     # every complete ledger balances (ramesh = selected accounts only)
# figures printed in the fragments
assert B['isha']['Cash'] == 105000 and B['isha']['Bank'] == 55500 and B['isha']['Gaurav'] == -18000 and B['isha']['Pooja'] == 16000 and tot['isha'] == 274500
assert B['harish']['Cash'] == 38400 and B['harish']['Bank'] == 150500 and B['harish']['Anil'] == 40000 and B['harish']['Charu'] == -25000 and B['harish']['Bina'] == 0 and tot['harish'] == 505000
assert B['neel']['Bank'] == 288200 and B['neel']['Input CGST'] == 13500 and tot['neel'] == 465200
assert B['arjun']['Cash'] == 97500 and B['arjun']['Bank'] == 29000 and B['arjun']['Bharat'] == 0 and tot['arjun'] == 203000
assert B['ramesh']['Cash'] == 7200 and B['ramesh']['Ramesh'] == -7000 and B['ramesh']['Purchases'] == 23000
# trial-balance sets
KAV_D = 24000 + 45000 + 320000 + 6000 + 18000 + 5500 + 2700 + 36000 + 24000 + 8500 + 4800 + 7500 + 2200 + 1800 + 4800 + 72000 + 15000 + 40000 + 120000 + 12400 + 46600
KAV_C = 485000 + 4000 + 1800 + 3000 + 3500 + 60000 + 58500 + 12000
assert KAV_D == 816800 and KAV_D - KAV_C == 189000
SAN_D = 264000 + 52000 + 22000 + 30000 + 18000 + 4800 + 1200 + 150000 + 15000 + 61000 + 1400 + 9000 + 12000; SAN_C = 410000 + 2500 + 43000 + 14000 + 3900
assert SAN_D == 640400 and SAN_D - SAN_C == 167000
MEE_D = 18000 + 30000 + 190000 + 4000 + 2500 + 12000 + 24000 + 9000 + 900 + 1600 + 48000 + 7000 + 20000 + 25000 + 8700; MEE_C = 55500 + 290000 + 3000 + 1200 + 2100 + 2400 + 36000 + 9000 + 1500
assert MEE_D == 400700 and MEE_C == 400700
exp = {'iT': tot['isha'], 'hT': tot['harish'], 'nT': tot['neel'], 'aT': tot['arjun'], 'kC': 189000, 'kT': 816800, 'sC': 167000, 'sT': 640400, 'mT': 400700, 'mD': 23600, 'aP': 145000, 'tP': 215000, 'rS': 1500,
       'dM': 40000 + 120000 - 6000 - 2000 - 3000 - 35000, 'sB': 7000, 'nC': 250, 'cB': 84000 - 61500, 'eq': 0}
assert exp['dM'] == 114000
typed = {'sS': 'credit balance, creditor', 'pD': 'Drawings A/c debit side To Purchases A/c 2000; Purchases A/c credit side By Drawings A/c 2000', 'bD': 'Capital', 'eq': 'nil'}
wrong = {'sS': 'debit balance, debtor', 'bD': 'Machinery', 'pD': 'Drawings: By Purchases; Purchases: To Drawings', 'kC': '816800', 'aP': '195000', 'nC': '500', 'rS': '1000', 'mT': '429500'}
URL = 'file://' + _LABS + '/chapter-labs/Ledger_Trial_Balance_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots0914/{t}.png', full_page=True)
    # JS ledger engine vs Python posting, every account of every run
    js = pg.evaluate('Object.fromEntries(Object.entries(LEDS).map(([k, L]) => [k, Object.fromEntries(L.order.map(n => { const b = L.bal(n); return [n, b.side === "DR" ? b.bal : b.side === "CR" ? -b.bal : 0]; }))]))')
    mism = [(k, n, js[k].get(n), v) for k, bb in B.items() for n, v in bb.items() if abs(js[k].get(n, None) - v) > 1e-6]
    print('ledger engine vs python:', mism or 'all accounts agree', '| TB totals', pg.evaluate('Object.fromEntries(Object.entries(LEDS).map(([k, L]) => [k, L.tb().reduce((s, r) => s + r.dr, 0)]))'))
    # posting lab: drive Isha fully, always choosing the correct option, then balance and TB
    pg.click('#tabs [data-tab="post"]'); pg.wait_for_timeout(200)
    for i in range(60):
        if pg.locator('#plBal').count(): break
        pg.evaluate('''() => { const btns = [...document.querySelectorAll('#plQ .po')]; const e = RUNS[PL.key].e[PL.ei], lines = [...e.dr.map(l => [l, "DR"]), ...e.cr.map(l => [l, "CR"])], [[acc, amt], side] = lines[PL.li]; const o = plOptions(e, acc, amt, side); btns.find(b => b.textContent === o.opts[0]).click(); }''')
        pg.click('#plNext'); pg.wait_for_timeout(30)
    print('posting lab:', pg.inner_text('#plQ')[:60].replace('\n', ' '))
    pg.click('#plBal'); pg.wait_for_timeout(100); pg.click('#plTBb'); pg.wait_for_timeout(200); tbtxt = pg.inner_text('#plTB')
    print('posting-lab TB total 2,74,500 shown:', '2,74,500' in tbtxt, '| agree:', 'agree' in tbtxt); pg.screenshot(path='shots0914/post_done.png', full_page=True)
    # posting-lab wrong answer feedback
    pg.click('[data-run="arjun"]'); pg.wait_for_timeout(200); pg.click('#plQ .po >> nth=0'); pg.wait_for_timeout(50)
    print('posting feedback shown:', pg.locator('#plWhy .tip, #plWhy .trap').count() == 1)
    # TB builder: Kavya all correct -> capital 1,89,000; Meera as given -> 8 wrong
    pg.click('#tabs [data-tab="tb"]'); pg.wait_for_timeout(200)
    pg.evaluate('''() => { TBSETS.kavya.items.forEach((it, i) => document.querySelector(`.tbb-row[data-i="${i}"] [data-c="${it[2]}"]`).click()); }'''); pg.click('#tbChk'); pg.wait_for_timeout(100)
    out = pg.inner_text('#tbOut'); print('TB builder kavya:', '29 of 29' in out, '| capital 1,89,000:', '1,89,000' in out, '| total 8,16,800:', '8,16,800' in out)
    pg.click('[data-tbk="meera"]'); pg.wait_for_timeout(200); pg.click('#tbChk'); pg.wait_for_timeout(100); out = pg.inner_text('#tbOut'); m = re.search(r'(\d+) of (\d+) placed', out)
    print('TB builder meera as given:', m.group(0) if m else out[:60], '(expect 16 of 25)'); pg.screenshot(path='shots0914/tb_meera.png', full_page=True)
    # balancing trainer: first item correct
    pg.click('#tabs [data-tab="balance"]'); pg.wait_for_timeout(200)
    r = pg.evaluate('''() => { const q = BQ.items[BQ.i], dr = q.L.reduce((s, x) => s + x[1], 0), cr = q.R.reduce((s, x) => s + x[1], 0); document.querySelector('#bqAmt').value = Math.abs(dr - cr); document.querySelector(`.po[data-s="${dr > cr ? 'DR' : cr > dr ? 'CR' : 'NIL'}"]`).click(); return document.querySelector('#bqFb').textContent.slice(0, 20); }''')
    print('balancing trainer:', r); pg.click('#bqRand'); pg.wait_for_timeout(100); print('random balancing account rendered:', pg.locator('#bqQ .tacc').count() == 1)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(400)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    # account examples: compare with python balances by run prefix
    pre = {'i': 'isha', 'h': 'harish', 'n': 'neel', 'a': 'arjun', 'r': 'ramesh'}
    for k, v in list(ans.items()):
        m = re.match(r'^([ihnar])(\d+)$', k)
        if m: exp[k] = abs(pg.evaluate(f'(() => {{ const L = LEDS["{pre[m.group(1)]}"]; return L.bal(L.order[{int(m.group(2)) - 1}]).bal; }})()'))
    # cross-check those against python
    for k in [k for k in ans if re.match(r'^([ihnar])\d+$', k)]:
        m = re.match(r'^([ihnar])(\d+)$', k); name = pg.evaluate(f'LEDS["{pre[m.group(1)]}"].order[{int(m.group(2)) - 1}]')
        assert abs(exp[k] - abs(B[pre[m.group(1)]][name])) < 1e-6, (k, name)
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
    for t in ['bal', 'tb', 'miss', 'adj']:
        for _ in range(15): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText, isNaN(e.ans) ? "text" : e.ans])')
    print('generated', len(gen), 'bad:', [g for g in gen if 'undefined' in str(g) or 'NaN' in str(g) or 'null' in str(g[2]) or (g[3] != 'text' and g[3] != int(g[3]))])
    for g in random.sample(gen, 5): print('  ', g[0], '|', g[1][:90], '=>', str(g[2])[:40])
    gfails = []
    for e in pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.id, e.topic, isNaN(e.ans) ? e.ansText : String(e.ans)])'):
        if not chk(e[0], e[2]).startswith('✓'): gfails.append(e)
    print('generated check fails', gfails)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz done:', pg.inner_text('#quiz')[:30].replace('\n', ' '))
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(150)
    for i in range(42): pg.click('#wD .po >> nth=0'); pg.click('#wDNext')
    pg.click('#tabs [data-tab="errors"]'); pg.wait_for_timeout(150)
    for i in range(16): pg.click('#eD .po >> nth=0'); pg.click('#eDNext')
    print('drills:', pg.inner_text('#eD')[:20].replace('\n', ' '), '| locator:', pg.inner_text('#dlOut')[:40].replace('\n', ' '))
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="post"]'); m.screenshot(path='shots0914/m_post.png', full_page=True)
    m.click('#tabs [data-tab="tb"]'); m.screenshot(path='shots0914/m_tb.png', full_page=True)
    print('ERRORS', errs)
