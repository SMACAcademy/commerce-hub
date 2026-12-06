import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
"""Dropdown-example checks (2026-12-06 upgrade): re-solves every lab01 dropdown example (fixed + generated) in Python and checks the UI.
Expected answers are computed here independently (Fractions, Decimal, Python big ints, hand-split syllables)."""
import math, re
from fractions import Fraction
from decimal import Decimal

ARY_C = {'ḷ': 0, 'k': 1, 'kh': 2, 'g': 3, 'gh': 4, 'ṅ': 5, 'c': 6, 'ch': 7, 'j': 8, 'jh': 9, 'ñ': 10, 'ṭ': 11, 'ṭh': 12, 'ḍ': 13, 'ḍh': 14, 'ṇ': 15,
         't': 16, 'th': 17, 'd': 18, 'dh': 19, 'n': 20, 'p': 21, 'ph': 22, 'b': 23, 'bh': 24, 'm': 25, 'y': 30, 'r': 40, 'l': 50, 'v': 60, 'ś': 70, 'ṣ': 80, 's': 90, 'h': 100}
ARY_V = {'a': 1, 'ā': 1, 'i': 10**2, 'ī': 10**2, 'u': 10**4, 'ū': 10**4, 'ṛ': 10**6, 'e': 10**10, 'ai': 10**12}
KTP = {'k': 1, 'kh': 2, 'g': 3, 'gh': 4, 'ṅ': 5, 'c': 6, 'ch': 7, 'j': 8, 'jh': 9, 'ñ': 0, 'ṭ': 1, 'ṭh': 2, 'ḍ': 3, 'ḍh': 4, 'ṇ': 5, 't': 6, 'th': 7, 'd': 8,
       'dh': 9, 'n': 0, 'p': 1, 'ph': 2, 'b': 3, 'bh': 4, 'm': 5, 'y': 1, 'r': 2, 'l': 3, 'v': 4, 'ś': 5, 'ṣ': 6, 's': 7, 'h': 8}
TAM_V = {'a': 1, 'ā': 2, 'i': 3, 'ī': 4, 'u': 5, 'ū': 6, 'e': 8, 'ai': 9}
# hand-split syllables: (consonants, vowel); vowel None = a final consonant with no vowel (ignored)
SYL = {'vyakti': [('v y', 'a'), ('k t', 'i')], 'khyughṛ': [('kh y', 'u'), ('gh', 'ṛ')], 'guṇa': [('g', 'u'), ('ṇ', 'a')], 'kṛṣṇā': [('k', 'ṛ'), ('ṣ ṇ', 'ā')],
       'mukti': [('m', 'u'), ('k t', 'i')], 'jyeṣṭha': [('j y', 'e'), ('ṣ ṭh', 'a')], 'khi': [('kh', 'i')], 'gaṇita': [('g', 'a'), ('ṇ', 'i'), ('t', 'a')],
       'rāma': [('r', 'ā'), ('m', 'a')], 'parahitam': [('p', 'a'), ('r', 'a'), ('h', 'i'), ('t', 'a'), ('m', None)],
       'uḷḷamuḍaiyān': [('', 'u'), ('ḷ ḷ', 'a'), ('m', 'u'), ('ḍ', 'ai'), ('y', 'ā'), ('n', None)], 'gaja': [('g', 'a'), ('j', 'a')], 'ravi': [('r', 'a'), ('v', 'i')],
       'vidyā': [('v', 'i'), ('d y', 'ā')], 'sūrya': [('s', 'ū'), ('r y', 'a')], 'bhāratam': [('bh', 'ā'), ('r', 'a'), ('t', 'a'), ('m', None)], 'dhana': [('dh', 'a'), ('n', 'a')]}
def ary(w): return sum(sum(ARY_C[c] for c in cs.split()) * ARY_V[v] for cs, v in SYL[w] if v)
def ktp(w): return int(''.join(str(KTP[cs.split()[-1]] if cs else 0) for cs, v in SYL[w] if v)[::-1])
def tam(w): return int(''.join(str(TAM_V[v]) for cs, v in SYL[w] if v in TAM_V)[::-1])
assert ary('khyughṛ') == 4320000 and ary('jyeṣṭha') == 380000000092 and ktp('gaṇita') == 653 and tam('parahitam') == 1311 and tam('uḷḷamuḍaiyān') == 29515

# book examples reused from EX1 (already verified in the Examples tab): id -> answer printed in bold
EXPB = {'i1': 94, 'i2': 1.5, 'i3': -5 / 3, 'i4': 9, 'i5': 64, 'i6': -2, 'i7': 1296, 'i8': 22.5, 'i9': 3.75, 'i10': 16, 'i11': 4.5, 'i12': 3125, 'i13': 1 / 27, 'i14': 93,
        'l1': 6, 'l2': 0.75, 'l3': 2 / 3, 'l4': 24, 'l5': '±3', 'l6': 8, 'l7': 3, 'l8': 0, 'l9': 2, 'l10': '1-m+3n', 'l11': 2 * 0.3010 + 3 * 0.6990,
        'a1': 3.31, 'a2': 26.4, 'a3': 6.85, 'a4': 2055, 't6': 3.113, 't7': -1.2518, 't8': 0.009423, 't9': 200, 't10': 17.88}
assert abs(math.log10(2020) - 3.31) < 0.005 and abs(20 * math.log(2.5) / math.log(2) - 26.4) < 0.05 and abs(4.7 * 1.02 ** 19 - 6.85) < 0.005
assert abs(math.sqrt(320) - 17.88) < 0.01 and abs(10 ** -2.0258 - 0.009423) < 1e-6 and abs(math.log(2) / math.log(1.02) - 35) < 0.01

def solve(k, d):
    if k == 'd2b': return ('bin', bin(d['n'])[2:])
    if k == 'b2d': return int(d['b'], 2)
    if k == 'tz':
        assert d['n'] % 2 ** d['k'] == 0 and (d['n'] >> d['k']) % 2 == 1; return d['k']
    if k == 'cap': return 2 ** d['n']
    if k == 'pow': return d['a'] * d['b'] ** d['n']
    if k == 'quot': return Fraction(d['b']) ** (d['m'] - d['n'])
    if k == 'frac':
        assert d['a'] * d['m'] % d['n'] == 0; return Fraction(d['p']) ** (d['a'] * d['m'] // d['n'])
    if k == 'lawx': return Fraction(d['b']) ** (d['m'] + d['n'] - d['k'])
    if k == 'eqn': return d['n']
    if k == 'lb': return Fraction(d['k']).limit_denominator(100)
    if k == 'pw': return Fraction(d['b']) ** d['n']
    if k == 'dbl': return math.log(2) / math.log(1 + d['r'] / 100)
    if k == 'grow': return math.log(d['f']) / math.log(1 + d['r'] / 100)
    if k == 'db': return 10 * math.log10(d['ratio'])
    if k == 'cm': return Decimal(d['s']).adjusted()
    if k == 'dig':
        n = len(str(d['a'] ** d['n'])); assert math.floor(d['n'] * round(math.log10(d['a']), 4)) + 1 == n; return n
    if k == 'anti':
        L = Decimal(str(d['L'])); c = math.floor(L)
        if d.get('digs'): return int(d['digs']) * 10.0 ** (c - 3)
        return float('%.4g' % (10 ** float(L)))
    if k == 'bar':
        L = Decimal(str(d['L'])); c = math.floor(L); return '%d.%04d' % (-c, int((L - c) * 10000))
    if k == 'ary': return ary(d['w'])
    if k == 'ktp': return ktp(d['w'])
    if k == 'tam': return tam(d['w'])
    raise ValueError(k)

def bold(s):
    m = re.search(r'<b>(.*?)</b>', s); return m.group(1) if m else None
def txt(h): return re.sub(r'<[^>]+>', '', h).replace('−', '-').replace(',', '').replace('₹', '').strip()
def num(h):
    t = txt(h)
    if '=' in t: t = t.split('=')[-1]
    m = re.search(r'-?\d+(?:\.\d+)?(?:/\d+)?', t.replace(' ', ''))
    if not m: return None
    s = m.group(0); return float(Fraction(s)) if '/' in s else float(s)
def agree(e, b):
    if b is None: return False
    if isinstance(e, tuple): return re.sub(r'[^01]', '', txt(b).split('₂')[0]) == e[1]
    if isinstance(e, str):
        n = lambda s: re.sub(r'\s', '', s.replace('−', '-')); return n(e) in n(txt(b))
    v = num(b)
    if v is None: return False
    e = float(e); return abs(v - e) <= (0.006 if abs(e) >= 1 else max(1e-9, 0.002 * abs(e)))

XB1 = {'bn': 'bin', 'ix': 'ind', 'lg': 'log', 'tb': 'tab', 'bw': 'bh'}
JS_ITEM = 'it => ({id: it.id || "", t: it.t, tag: it.tag, k: it.k, d: it.d && JSON.parse(JSON.stringify(Object.assign({}, it.d, {rows: undefined}))), q: it.q, steps: it.steps, biz: it.biz || ""})'

def run(pg, errs, shots):
    probs, ui, counts = [], [], {}
    for pre, sec in XB1.items():
        pg.click(f'#tabs [data-tab="{sec}"]'); pg.wait_for_timeout(150); e0 = len(errs)
        for _ in range(10): pg.click(f'[data-xb="{pre}"] [data-xb-gen]'); pg.wait_for_timeout(10)
        its = pg.evaluate(f'xbItems("{pre}").map({JS_ITEM})'); tags = {}
        for i, it in enumerate(its):
            tags[it['tag']] = tags.get(it['tag'], 0) + 1
            if not it['steps'] or 'Answer:' not in it['steps'][-1]: ui.append(('last step is not an Answer', pre, it['t']))
            if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce example without biz', pre, it['t']))
            if re.search(r'undefined|NaN|Infinity|null|\[object', (it['q'] or '') + ''.join(it['steps']) + (it['t'] or '')): ui.append(('bad text', pre, it['t']))
            exp = EXPB[it['id']] if it['id'] in EXPB else solve(it['k'], it['d'])
            b = bold(it['steps'][-1])
            if not agree(exp, b): probs.append((pre, it['id'] or it['t'], 'expected', exp, 'shown', b))
            if it['tag'] != 'New' or i % 4 == 0:   # every fixed item + a sample of generated ones is loaded and animated
                pg.select_option(f'[data-xb="{pre}"] select', str(i))
                try: pg.evaluate(f'[0, 0.13, 0.5, 0.77, 1].forEach(t => PLAY["{pre}"].frame(t))')
                except Exception as ex: ui.append(('animation error', pre, it['t'], str(ex)[:120]))
        counts[pre] = tags
        if len(errs) > e0: ui.append(('example errors', pre, errs[e0:e0 + 3]))
        fixed = sum(v for k, v in tags.items() if k != 'New')
        if fixed < 10 or tags.get('New', 0) < 50 or not tags.get('Commerce') or not tags.get('Exam'): ui.append(('example counts', pre, tags))
        if pg.evaluate('document.querySelectorAll(".bizcard").length') < 2: ui.append(('commerce cards', pre))
        pg.select_option(f'[data-xb="{pre}"] select', '0'); pg.wait_for_timeout(50)
        pg.click(f'[data-xb="{pre}"] [data-xb-step]'); a = pg.inner_text(f'[data-xb="{pre}"] .xb-n')
        if not a.startswith('1 /'): ui.append(('reveal next step', pre, a))
        pg.click(f'[data-xb="{pre}"] [data-xb-all]'); n = pg.inner_text(f'[data-xb="{pre}"] .xb-n'); x, rest = n.split(' / ')
        if x != rest.split(' ')[0]: ui.append(('show all steps', pre, n))
        # play to the end, then scrub to 0, 0.5, 1
        pg.evaluate(f'PLAY["{pre}"].t = 0; PLAY["{pre}"].secs = 0.3'); pg.click(f'[data-play="{pre}"]'); pg.wait_for_timeout(900)
        if pg.evaluate(f'PLAY["{pre}"].t') < 1 or 'Replay' not in pg.inner_text(f'[data-play="{pre}"]'): ui.append(('play did not reach t = 1', pre))
        for v in ['0', '500', '1000']:
            pg.evaluate(f'(() => {{ const s = document.querySelector(\'[data-scrub="{pre}"]\'); s.value = "{v}"; s.dispatchEvent(new Event("input")); }})()')
        if len(errs) > e0: ui.append(('player errors', pre, errs[e0:e0 + 3]))
        pg.screenshot(path=f'{shots}/up_{sec}.png', full_page=True)
    return probs, ui, counts

import math
exp = {'b6':682,'b7':153,'b8':63,'b9':5,'i1':94,'i2':1.5,'i3':-5/3,'i4':9,'i5':64,'i6':-2,'i7':1296,'i8':22.5,'i9':3.75,'i10':16,'i11':4.5,'i12':3125,'i13':1/27,'i14':93,
 'l1':6,'l2':0.75,'l3':2/3,'l4':24,'l5':3,'l6':8,'l7':3,'l8':0,'l9':2,'t1':-4,'t2':2,'t3':10,'t4':10,'t9':200,'t10':17.88,'a4':2055,
 'n1':1790,'n2':4320000,'n3':30015,'n4':1000095,'n5':251700,'n6':380000000092,'n7':200,'n8':653,'n9':52,'n10':1311,'n11':29515}
typed = {'b1':'11101111','b2':'1111000011','b3':'100001011','b4':'1000000000111','b5':'1100100','b10':'1101','l10':'1 − m + 3n','i3':'-5/3','i13':'1/27','l3':'2/3','n6':'380000000092','n4':'1000095','n2':'4320000','a2':'26.4','a3':'6.85','a1':'3.31','t8':'0.009423','t7':'-1.2518','t5':'0.7428','t6':'3.113'}
wrong = {'b1':'11110111','l10':'1 + m - 3n','i5':'16','l7':'4','t1':'-3','n2':'4320','n8':'356','b6':'680','l10b':''}
URL = 'file://' + _LABS + '/chapter-labs/Numbers_Binary_Logs_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'fonts' not in m.text.lower() and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots1/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-6*max(1,abs(v))}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    for k in ans:
        val = typed.get(k) or (str(round(ans[k], 4)) if ans[k] is not None else pg.evaluate(f'EXS["{k}"].ansText'))
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb[:60]))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        if k not in ans: continue
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['bin','ind','log','tab','bh']:
        for _ in range(10): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'bad', [g for g in gen if g[1] is None and g[0] != 'bin'])
    import random
    for g in random.sample(gen, 10): print('  ', g[0], '|', g[2][:80], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="bin"]'); pg.click('.bit >> nth=1'); print('  flip ->', pg.input_value('#bD'), pg.input_value('#bB'))
    pg.click('#tabs [data-tab="tab"]')
    for v in ['0.00035','384.76','2']: pg.fill('#tN', v); print('  tab', v, pg.inner_text('#tOut').split('\n')[-1])
    for v in ['-1.2572','2.301','-2.0258']: pg.fill('#tL', v); print('  anti', v, pg.inner_text('#tAnti').replace('\n',' | ')[:160])
    pg.click('#tabs [data-tab="bh"]')
    for w in ['uḷḷamuḍaiyān','gḷ','jyeṣṭha']:
        pg.fill('#wW', w); print('  bh', w, pg.inner_text('#wA').split('Sum')[-1].strip(), '| T', pg.inner_text('#wT').split('\n')[2])
    pg.click('#tabs [data-tab="log"]')
    for i in range(12): pg.click('.q1o >> nth=0'); pg.click('#q1Next')
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    probs, ui, counts = run(pg, errs, 'shots1')
    print('dropdown examples', {k: dict(v) for k, v in counts.items()})
    print('example problems', probs)
    print('ui problems', ui)
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    for t in ['bin', 'ind', 'log', 'tab', 'bh']:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200); m.screenshot(path=f'shots1/m_{t}.png', full_page=True)
    print('ERRORS', errs)
