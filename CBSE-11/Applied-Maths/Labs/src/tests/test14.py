import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import re
_os.chdir(_os.path.dirname(_os.path.abspath(__file__))); _os.makedirs('shots14', exist_ok=True)
exp = {'g1': 2250, 'g2': 29500, 'g3': 5760, 'g4': 53100, 'g5': 27000, 'g6': 2400, 'g7': 4500, 'g8': 14000, 'g9': 4500, 'g10': 72000, 'g11': 60000, 'n1': 2700, 'n2': 7200, 'n3': 500, 'n4': 9000, 'n5': 0, 'n6': 9000, 'n7': 24000, 'n8': 6000, 't1': 0, 't2': 109200, 't3': 10400, 't4': 0, 't5': 26000, 't6': 1075000, 't7': 20800, 't8': 1597596, 't9': 109980, 't10': 134160, 't15': 1535000, 't11': 1645000, 't12': 0, 't13': 4879680, 't14': 1275000, 'b1': 2042.5, 'b2': 6248.9, 'b3': 4849, 'b4': 16225.39, 'b5': 875, 'w1': 1453.82, 'w2': 6429, 'w3': 692.5, 'w4': 968.13, 'w5': 474, 'w6': 2588.83, 'p1': 2714.41, 'p2': 4222.07, 'p3': 2055.6}
typed = {'g2':'₹29,500','b1':'2042.50'}
wrong = {'g1':'4500','g8':'13965','t5':'63750','b1':'3150','n4':'22500','t2':'105000'}

# ---------- independent Python recomputation of every dropdown item: (template k, params p) -> (primary answer, values that must appear in bold in the last step) ----------
INF = float('inf')
def fin(x): return INF if x in (None, 'Inf') or x == INF else float(x)
def slab_tax(t):
    tax, lo = 0.0, 0
    for hi, r in [(400000, 0), (800000, 5), (1200000, 10), (1600000, 15), (2000000, 20), (2400000, 25), (INF, 30)]:
        if t <= lo: break
        tax += (min(t, hi) - lo) * r / 100; lo = hi
    return tax
def income_tax(sal, other):
    taxable = sal - (min(75000, sal) if sal > 0 else 0) + other
    s = slab_tax(taxable)
    if taxable <= 1200000: tax = 0.0
    else: tax = min(s, taxable - 1200000)
    sr = 25 if taxable > 2e7 else 15 if taxable > 1e7 else 10 if taxable > 5e6 else 0
    tax = tax * (1 + sr / 100)
    return taxable, tax * 1.04
def bill(b):
    u = b['units'] if b.get('units') is not None else b['cur'] - b['prev']
    E, lo, left = 0.0, 0, u
    for hi, rate in b['slabs']:
        hi = fin(hi)
        if left <= 0: break
        n = min(left, hi - lo); E += n * rate; left -= n; lo = hi
    fixed = sum(E * f['pctE'] / 100 if f.get('pctE') is not None else f['amt'] for f in b.get('fixed') or [])
    sub = E + fixed
    for e in b.get('extras') or []:
        base = {'E': E, 'FE': E + fixed, 'U': u}.get(e['base'], sub)
        sub += u * e['perUnit'] if e.get('perUnit') is not None else base * e['pct'] / 100
    arr = b.get('arrears') or 0
    return E, sub + arr + arr * (b.get('latePct') or 0) / 100
def itc_cash(cr, li):
    C, L = dict(cr), dict(li)
    for f, t in [('IGST', 'IGST'), ('IGST', 'CGST'), ('IGST', 'SGST'), ('CGST', 'CGST'), ('CGST', 'IGST'), ('SGST', 'SGST'), ('SGST', 'IGST')]:
        a = min(C[f], L[t]); C[f] -= a; L[t] -= a
    return L
def py14(k, p):
    if k == 'gst':
        g = p['v'] * p['r'] / 100; ask = p.get('ask', 'invoice')
        v = p['v'] + g if ask == 'invoice' else g / 2 if ask == 'half' else g; return v, [v]
    if k == 'incl':
        o = p['tot'] * 100 / (100 + p['r']); g = p['tot'] - o; ask = p.get('ask', 'orig')
        v = o if ask == 'orig' else g / 2 if ask == 'half' else g; return v, [v]
    if k == 'net': v = (p['sell'] - p['buy']) * p['r'] / 100; return v, [v]
    if k == 'itc': v = itc_cash(p['cr'], p['li'])[p['ask']]; return v, [v]
    if k == 'it':
        taxable, total = income_tax(p.get('sal') or 0, sum(o[1] for o in p.get('others') or []))
        v = taxable if p.get('ask') == 'taxable' else total; return v, [v]
    if k == 'bill': v = bill(p)[1]; return v, [v]
    if k == 'energy': v = bill(p)[0]; return v, [v]
    if k == 'custom': return p['ans'], [p['ans']]
    raise KeyError(k)

# book keys (from the book's answer key / errata) and hand-checked values for the new fixed items; title prefix -> value
book_new = {'Practice Q17 (A)': 70800, 'Practice Q17 (B)': 4500, 'Practice Q10': 875000, 'Practice Q18': 109200, 'Practice Q11': 2400, 'CYP 14.2 Q1': 0,
            'Restaurant bill at 5%': 2520, 'B2B sale of laptops': 10800, 'Aerated drinks': 10000, 'MRP that includes': 1000, 'GST inside a 5%': 100, 'Invoice value at 18%': 14750, 'IGST at 40%': 80000,
            'Weaver to retailer': 1500, 'Buy from Maharashtra': 18000, 'Credit larger': 0, 'Net GST at 18%': 8100, 'All three credits': 20000, 'CGST credit used': 6000,
            'Shop owner': 93600, 'Freelancer': 166400, 'Salary plus shop rent': 26000, 'Salary ₹20 lakh': 192400, 'Taxable income with FD': 775000, 'Taxable income ₹25 lakh': 343200,
            'Small shop': 5955, 'Restaurant PNG': 7946.40, 'Hostel water': 3172.50, 'Telescopic trap': 1650, 'From meter readings': 1722,
            'CYP 14.3 Q3': 2588.83, 'Case Q20 (iii):': 134160, 'Case Q20 (ii):': 1535000, 'Case Q20 (i):': 1645000, 'Book (corrected)': 4879680}

def bold_ok(last, want):
    bolds = [re.sub(r'<[^>]+>', '', b).strip() for b in re.findall(r'<b>(.*?)</b>', last)]
    for w in want:
        hit = False
        for b in bolds:
            m = re.search(r'[−-]?\d[\d,]*(\.\d+)?', b)
            if not m: continue
            s = m.group(0).replace(',', '').replace('−', '-'); dec = len(s.split('.')[1]) if '.' in s else 0
            if abs(float(s) - w) <= 0.5 * 10 ** -dec * 1.0001 + 1e-9: hit = True; break
        if not hit: return f'no bold equals {w} in {bolds}'
    return None

XB = {'gst':'gst', 'itc':'itc', 'it':'it', 'bill':'bill'}                       # tab -> xbox id
PL = {'gst':['gs', 'ch'], 'itc':['ic'], 'it':['tx'], 'bill':['bl']}            # tab -> player ids
URL = 'file://' + _LABS + '/chapter-labs/Tax_Utility_Bills_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots14/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 0.006}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('pr'): continue
        val = typed.get(k, str(round(ans[k], 2)) if ans[k] is not None else 'x')
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['gst','itc','it','elec','water','png']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])

    # ---------- upgrade checks: dropdowns, animations, commerce cards ----------
    xb_bad, xb_counts, play_bad, biz_bad, book_bad = [], {}, [], [], []
    for tab, xid in XB.items():
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(250)
        nb = pg.locator('.bizcard').count()
        if nb < 2: biz_bad.append((tab, nb))
        e0 = len(errs)
        nopt = pg.locator('.xb select option').count()
        for i in range(nopt):
            pg.select_option('.xb select', str(i))
        if len(errs) > e0: xb_bad.append((tab, 'load errors', errs[e0:]))
        pg.select_option('.xb select', '0')
        pg.click('[data-xb-step]'); n1 = pg.locator('.xb-st li:not([hidden])').count()
        pg.click('[data-xb-all]'); n2 = pg.locator('.xb-st li:not([hidden])').count(); ntot = pg.locator('.xb-st li').count()
        if n1 != 1 or n2 != ntot or ntot < 2: xb_bad.append((tab, 'reveal', n1, n2, ntot))
        for pid in PL[tab]:
            pg.click(f'[data-play="{pid}"]')
            try: pg.wait_for_function(f'PLAY["{pid}"].t >= 1', timeout=15000)
            except Exception: play_bad.append((tab, pid, 'did not reach t=1'))
            for v in ['0', '500', '1000']:
                pg.eval_on_selector(f'[data-scrub="{pid}"]', f'(e) => {{ e.value = "{v}"; e.dispatchEvent(new Event("input")); }}')
        for _ in range(10): pg.click('[data-xb-gen]')
        if len(errs) > e0: xb_bad.append((tab, 'errors', errs[e0:]))
        items = pg.evaluate(f'xbItems("{xid}").map(x => ({{t:x.t, tag:x.tag, k:x.k, p:x.p, ans:x.ans, last:x.steps[x.steps.length - 1], n:x.steps.length}}))')
        tags = {}
        for it in items:
            tags[it['tag']] = tags.get(it['tag'], 0) + 1
            try: prim, want = py14(it['k'], it['p'])
            except Exception as ex: xb_bad.append((tab, it['t'], 'py', repr(ex))); continue
            if it['ans'] is None or abs(it['ans'] - prim) > 1e-6 * max(1, abs(prim)): xb_bad.append((tab, it['t'], 'ans', it['ans'], prim))
            if not it['last'].startswith('Answer:'): xb_bad.append((tab, it['t'], 'last step', it['last'][:60]))
            r = bold_ok(it['last'], want)
            if r: xb_bad.append((tab, it['t'], r))
            for key, v in book_new.items():
                if it['t'].startswith(key) and it['tag'] != 'New' and abs(round(prim, 2) - v) > 0.006: book_bad.append((it['t'], prim, v))
        fixed = sum(v for k, v in tags.items() if k != 'New')
        xb_counts[tab] = tags
        if fixed < 10: xb_bad.append((tab, 'only', fixed, 'fixed items'))
        if tags.get('New', 0) < 53: xb_bad.append((tab, 'generated', tags.get('New', 0)))
        pg.select_option('.xb select', '0'); pg.wait_for_timeout(200)
        pg.screenshot(path=f'shots14/x_{tab}.png', full_page=True)
    hits = {k: 0 for k in book_new}
    for tab, xid in XB.items():
        for t in pg.evaluate(f'xbItems("{xid}").filter(x => x.tag !== "New").map(x => x.t)'):
            for k in book_new:
                if t.startswith(k): hits[k] += 1
    unused = [k for k, v in hits.items() if not v]
    if unused: book_bad.append(('book_new keys that match no item', unused))
    print('dropdown items by tag', xb_counts)
    print('dropdown problems', xb_bad)
    print('player problems', play_bad)
    print('bizcard problems', biz_bad)
    print('book-key mismatches', book_bad)
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.tko >> nth=0'); pg.click('#tkNext')
    print('which:', pg.inner_text('#tk')[:30])
    pg.click('#tabs [data-tab="bill"]'); pg.wait_for_timeout(200)
    n = pg.eval_on_selector_all('[data-bp]', 'b => b.length')
    for i in range(n):
        pg.click(f'[data-bp] >> nth={i}'); pg.wait_for_timeout(80)
        print('  bill', i, pg.inner_text('#bOut ol.steps li.final')[-40:])
    pg.click('#bAddS'); pg.fill('#bU', '1000'); pg.wait_for_timeout(80); print('  edited ->', pg.inner_text('#bOut ol.steps li.final')[-30:])
    pg.click('#tabs [data-tab="itc"]')
    for i in range(4):
        pg.click(f'[data-ip] >> nth={i}'); print('  itc', i, pg.inner_text('#iOut .stats-row').replace('\n',' ')[:120])
    pg.click('#tabs [data-tab="it"]')
    for i in range(6):
        pg.click(f'[data-itp] >> nth={i}'); print('  it', i, pg.inner_text('#itSteps li.final'))
    pg.click('#tabs [data-tab="gst"]'); pg.select_option('#gB', 'Delhi'); pg.check('#gI'); print('  gst:', pg.inner_text('#gOut')[:150].replace('\n',' '))
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        if t in XB:
            for i in range(m.locator('.xb select option').count()):
                m.select_option('.xb select', str(i))
                sw = m.evaluate('document.documentElement.scrollWidth')
                if sw > 392: print('mobile overflow', t, 'item', i, sw); break
            m.select_option('.xb select', '0'); m.wait_for_timeout(100)
            for pid in PL[t]: m.eval_on_selector(f'[data-scrub="{pid}"]', '(e) => { e.value = "1000"; e.dispatchEvent(new Event("input")); }')
            sw = m.evaluate('document.documentElement.scrollWidth')
            if sw > 392: print('mobile overflow at t=1', t, sw)
            m.screenshot(path=f'shots14/m_{t}.png', full_page=True)
    m.click('#tabs [data-tab="bill"]'); m.screenshot(path='shots14/m_bill.png', full_page=True)
    print('ERRORS', errs)
