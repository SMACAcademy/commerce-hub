"""Accounting Equation & Dr/Cr lab (Ch 5-6): expected answers recomputed here, independently of the JS."""
import os as _os, random
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright

# ---- independent recomputation of the two illustrations (column deltas per transaction) ----
def run(tx):
    bal = {}
    for eff in tx:
        for k, v in eff.items(): bal[k] = bal.get(k, 0) + v
    return bal
RAVI = [{'cash':300000, 'capital':300000}, {'cash':-150000, 'bank':150000}, {'cash':-40000, 'stock':100000, 'creditors':60000}, {'bank':-25000, 'furniture':25000},
        {'stock':-30000, 'debtors':42000, 'capital':12000}, {'cash':25000, 'stock':-20000, 'capital':5000}, {'cash':6500, 'stock':-8000, 'capital':-1500}, {'cash':-6000, 'capital':-6000},
        {'os':4000, 'capital':-4000}, {'bank':-3600, 'prepaid':1200, 'capital':-2400}, {'bank':30000, 'debtors':-30000}, {'bank':-40000, 'creditors':-40000}, {'cash':-5000, 'capital':-5000},
        {'stock':-2000, 'capital':-2000}, {'cash':1500, 'capital':1500}]
MEENA = [{'cash':200000, 'stock':80000, 'machinery':120000, 'capital':400000}, {'cash':100000, 'loan':100000}, {'stock':60000, 'creditors':60000}, {'stock':-50000, 'debtors':60000, 'capital':10000},
         {'cash':36000, 'stock':-28800, 'capital':7200}, {'cash':58800, 'debtors':-60000, 'capital':-1200}, {'cash':-59000, 'creditors':-60000, 'capital':1000}, {'cash':12000, 'adv':3000, 'capital':9000},
         {'os':1000, 'capital':-1000}, {'machinery':-2000, 'capital':-2000}, {'stock':-3000, 'capital':-3000}, {'cash':25000, 'capital':25000}, {'cash':-21000, 'loan':-20000, 'os':-1000}, {'cash':13000, 'machinery':-15000, 'capital':-2000}]
A = {'cash', 'bank', 'stock', 'debtors', 'furniture', 'machinery', 'prepaid'}
def tot(bal, keys): return sum(v for k, v in bal.items() if k in keys)
def ind(n):   # Indian digit grouping: 321600 -> 3,21,600
    s = str(int(n)); h, r = s[:-3], s[-3:]
    while len(h) > 2: r = h[-2:] + ',' + r; h = h[:-2]
    return (h + ',' + r) if h else r
rb, mb = run(RAVI), run(MEENA)
assert tot(rb, A) == tot(rb, {'creditors', 'loan', 'os', 'adv'}) + rb['capital'], rb
assert tot(mb, A) == tot(mb, {'creditors', 'loan', 'os', 'adv'}) + mb['capital'], mb
assert rb == {'cash':132000, 'capital':297600, 'bank':111400, 'stock':40000, 'creditors':20000, 'furniture':25000, 'debtors':12000, 'os':4000, 'prepaid':1200}, rb
assert mb['capital'] == 443000 and tot(mb, A) == 526000 and mb['debtors'] == 0 and mb['creditors'] == 0 and mb['os'] == 0, mb
exp = {'e1':rb['capital'], 'e2':tot(rb, A), 'e3':(12000 + 5000 + 1500) - (1500 + 6000 + 4000 + 2400), 'e4':mb['capital'], 'e5':(10000 + 7200 + 1000 + 9000) - (1200 + 1000 + 2000 + 3000 + 2000), 'e6':tot(mb, A),
       'm1':500000 - 120000, 'm2':75000 + 225000, 'm3':450000 + 80000 + 70000, 'm4':(300000 + 140000) - (100000 + 60000), 'm5':360000 - 240000,
       'm6':(410000 - 90000) - 200000 - 50000 + 30000, 'm7':110000 + ((400000 - 150000) + 15000 + 60000 - 25000), 'm8':(30000 + 45000 + 60000 + 25000) - (35000 + 15000 + 5000),
       'm9':140000 - 100000 + 20000, 'm10':15000 - 15000 * 25 / 100, 'm11':12000 - 10000, 'm12':20000 - 19500, 'm13':-(60000 - 58800), 'm14':9000 - 2000, 'm15':0,
       't1':(100000 + 2000) - (5000 + 10000 + 3000 + 29500), 't2':60000 - 25000, 't3':35000 + 3200 + 8000}
assert exp['e3'] == rb['capital'] - 300000 + 7000 and exp['e5'] == mb['capital'] - 400000 - 25000   # profit cross-checks
typed = {'m16':'sold goods costing 5000 for 6500 on credit', 'm17':'rent due but not paid',
         'h1':'Cash Dr, Capital Cr', 'h2':'Purchases Dr, Ravi Cr', 'h3':'Neha Dr; Sales Cr', 'h4':'Dr Rent / Cr Cash', 'h5':'Cash A/c Dr. To Commission A/c', 'h6':'debit bank, credit cash', 'h7':'Drawings Dr, Cash Cr',
         'h8':'Ravi Dr; Cash Cr and Discount Received Cr', 'h9':'Salary Dr, Outstanding Salary Cr', 'h10':'Machinery Dr, Kapoor & Co. Cr', 'h11':'Bank Dr, Loan from HDFC Bank Cr', 'h12':'Loss by Fire Dr, Purchases Cr',
         'h13':'Machinery Dr, Usha Ltd. Cr', 'h14':'Electricity Dr, Outstanding Electricity Cr', 'h15':'Cash Dr, Advance from Customer Cr', 'h16':'Rent Dr, Bank Cr',
         'c1':'Asset; Personal (artificial)', 'c2':'liability, representative personal', 'c3':'asset - real (intangible)', 'c4':'capital; personal', 'c5':'Asset; Personal', 'c6':'Revenue; Nominal', 'c7':'Liability; Personal', 'c8':'liability; personal', 'c9':'expense; nominal', 'c10':'credit', 'c11':'debit', 'm15':'no change'}
alt = {'h2':'Purchase A/c Dr. To Ravi', 'h5':'Cash Dr, Commission Received Cr', 'h8':'Dr Ravi 30000; Cr Cash 29500, Cr Discount received 500', 'h9':'Salaries Dr, Salary Outstanding Cr', 'h11':'Bank Dr, HDFC Loan Cr', 'h12':'Loss of goods by fire Dr, Goods Cr', 'h13':'Machinery A/c Dr To Usha Ltd', 'c6':'gain; nominal', 'c3':'Asset, Real', 'm15':'0', 'c4':'drawings reduce capital; personal'}
wrong = {'h1':'Capital Dr, Cash Cr', 'h4':'Cash Dr, Rent Cr', 'h6':'Cash Dr, Bank Cr', 'h8':'Ravi Dr, Cash Cr', 'h12':'Purchases Dr, Loss by Fire Cr', 'c1':'Asset; Real', 'c2':'Expense; Nominal', 'c5':'Liability; Personal', 'c10':'debit', 'c11':'credit', 'm12':'-500', 'm13':'1200', 'e1':'300000', 'm8':'175000', 'm17':'paid rent'}
URL = 'file://' + _LABS + '/chapter-labs/Accounting_Equation_DrCr_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots0506/{t}.png', full_page=True)
    # equation playground: run both presets to the end and read the check line
    pg.click('#tabs [data-tab="eq"]'); pg.wait_for_timeout(200)
    for pre, cap in [('ravi', rb['capital']), ('meena', mb['capital'])]:
        pg.click(f'[data-pre="{pre}"]'); pg.click('#eqAll'); pg.wait_for_timeout(150)
        txt = pg.inner_text('#eqOut'); print('eq', pre, 'balanced' if '✔ balanced' in txt else 'NOT BALANCED', '| capital in table:', ind(cap) in txt)
        pg.click('#eqBS'); pg.wait_for_timeout(100); bs = pg.inner_text('#eqBSout'); print('   BS total shown:', ind(tot(rb if pre == "ravi" else mb, A)) in bs)
    pg.screenshot(path='shots0506/eq_ravi_full.png', full_page=True)
    # custom transaction
    pg.click('[data-pre="custom"]'); pg.select_option('#eqOp', 'sell'); pg.click('#eqAdd'); pg.wait_for_timeout(100); print('custom:', pg.inner_text('#eqOut').count('balanced'))
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-9}
    print('examples', len(ans), 'mismatches', bad)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for k in ans:
        val = typed.get(k) or (str(ans[k]) if ans[k] is not None else None)
        if val is None: fails.append((k, 'NO TYPED', pg.evaluate(f'EXS["{k}"].ansText'))); continue
        fb = chk(k, val)
        if not fb.startswith('✓'): fails.append((k, val, fb[:70]))
    for k, v in alt.items():
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append(('alt', k, v, fb[:60]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    for t in ['miss', 'sale', 'drcr', 'cls']:
        for _ in range(15): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText, isNaN(e.ans) ? "text" : e.ans])')
    print('generated', len(gen), 'bad:', [g for g in gen if 'undefined' in str(g) or 'NaN' in str(g) or 'null' in str(g[2]) or g[3] != 'text' and (not isinstance(g[3], (int, float)) or g[3] != int(g[3]))])
    for g in random.sample(gen, 8): print('  ', g[0], '|', g[1][:100], '=>', g[2])
    # generated answers self-check: typing ansText-derived answer must pass
    gfails = []
    for e in pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.id, e.topic, isNaN(e.ans) ? e.ansText : String(e.ans)])'):
        v = e[2] if e[1] not in ('drcr',) else e[2].replace(' & ', ' and ')
        if not chk(e[0], v).startswith('✓'): gfails.append(e)
    print('generated check fails', gfails)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz done:', pg.inner_text('#quiz')[:40].replace('\n', ' '))
    pg.click('#tabs [data-tab="effect"]'); pg.wait_for_timeout(150)
    for i in range(24): pg.click('.po >> nth=0'); pg.click('#effDNext')
    print('effect drill:', pg.inner_text('#effD')[:60].replace('\n', ' '))
    pg.click('#tabs [data-tab="rules"]'); pg.wait_for_timeout(150)
    for i in range(20): pg.click('#dcD .po >> nth=0'); pg.click('#dcDNext')
    print('drcr drill:', pg.inner_text('#dcD')[:60].replace('\n', ' '))
    pg.select_option('#txSel', '7'); pg.click('[data-reveal="all"]'); pg.wait_for_timeout(100); pg.screenshot(path='shots0506/rules_revealed.png', full_page=True)
    pg.click('#tabs [data-tab="classify"]'); pg.wait_for_timeout(150)
    # answer every classifier card correctly via the dictionary
    n_ok = pg.evaluate('''() => { CLS.forEach((_, i) => { const a = accFind(CLS[i][0]); document.querySelector(`.ccard[data-i="${i}"] [data-m="${mainType(a.m)}"]`).click(); document.querySelector(`.ccard[data-i="${i}"] [data-t="${a.t}"]`).click(); }); return document.querySelectorAll('.ccard.good').length; }''')
    print('classifier all-correct:', n_ok, '/', pg.evaluate('CLS.length'), '|', pg.inner_text('#clsScore'))
    pg.screenshot(path='shots0506/classify_done.png', full_page=True)
    pg.click('#tabs [data-tab="tacc"]'); pg.wait_for_timeout(150)
    for i in range(12):
        s = pg.evaluate(f'TPOST.cash.items[{i}][1]'); pg.click(f'[data-s="{s}"]'); pg.click('#tpNext')
    pg.click('#tpBal'); pg.wait_for_timeout(100); tp = pg.inner_text('#tpOut'); print('tacc cash:', '54,500' in tp and '1,02,000' in tp, '| right:', pg.inner_text('#tpQ')[:30].replace('\n', ' '))
    pg.screenshot(path='shots0506/tacc_balanced.png', full_page=True)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="eq"]'); m.click('#eqAll'); m.wait_for_timeout(150); print('mobile eq sw', m.evaluate('document.documentElement.scrollWidth')); m.screenshot(path='shots0506/m_eq.png', full_page=True)
    m.click('#tabs [data-tab="classify"]'); m.screenshot(path='shots0506/m_classify.png', full_page=True)
    print('ERRORS', errs)
