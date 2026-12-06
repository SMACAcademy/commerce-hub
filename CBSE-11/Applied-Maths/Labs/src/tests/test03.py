import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
"""Dropdown-example checks (2026-12-06 upgrade): every lab03 dropdown example (fixed + generated) is re-solved here in Python
(Venn models over 7 regions, a generation-count relation namer, the code rules, odd-man-out property tests, sentence elimination)
and compared with the bold answer of its last step; players and loads are exercised."""
import re
from itertools import product
from math import isqrt

# ---- syllogism: a model = set of inhabited regions; a region = (in term 0, in term 1, in term 2), not all False ----
REG = [r for r in product((0, 1), repeat=3) if any(r)]
MODS = []
for mask in range(1, 1 << 7):
    inh = [REG[i] for i in range(7) if mask >> i & 1]
    if all(any(r[t] for r in inh) for t in range(3)): MODS.append(inh)
def holds(inh, st):
    q, s, p = st['q'], st['s'], st['p']
    if q in ('all', 'canAll'): return not any(r[s] and not r[p] for r in inh)
    if q == 'no': return not any(r[s] and r[p] for r in inh)
    if q in ('some', 'canSome'): return any(r[s] and r[p] for r in inh)
    if q == 'somenot': return any(r[s] and not r[p] for r in inh)
    raise ValueError(q)
SYLT = ['only I follows', 'only II follows', 'either I or II follows', 'neither follows', 'both follow']
def syl_solve(prem, concl):
    ms = [m for m in MODS if all(holds(m, p) for p in prem)]
    assert ms, 'contradictory statements'
    fol = [any(holds(m, c) for m in ms) if c['q'].startswith('can') else all(holds(m, c) for m in ms) for c in concl]
    if len(concl) == 1: return 'Yes' if fol[0] else 'No'
    if fol[0] and fol[1]: k = 4
    elif fol[0]: k = 0
    elif fol[1]: k = 1
    elif not any(c['q'].startswith('can') for c in concl) and all(holds(m, concl[0]) != holds(m, concl[1]) for m in ms): k = 2
    else: k = 3
    return f'{"ABCDE"[k]}: {SYLT[k]}'

# ---- relations: count generations up (u) and down (d), marriage at the start / end ----
STEP = {'father': ('up', 'M'), 'mother': ('up', 'F'), 'son': ('down', 'M'), 'daughter': ('down', 'F'), 'brother': ('sib', 'M'), 'sister': ('sib', 'F'), 'husband': ('sp', 'M'), 'wife': ('sp', 'F')}
NAMES = {(1, 0, 0, 0): ('father', 'mother'), (2, 0, 0, 0): ('grandfather', 'grandmother'), (3, 0, 0, 0): ('great-grandfather', 'great-grandmother'), (0, 1, 0, 0): ('son', 'daughter'),
         (0, 2, 0, 0): ('grandson', 'granddaughter'), (0, 3, 0, 0): ('great-grandson', 'great-granddaughter'), (1, 1, 0, 0): ('brother', 'sister'), (2, 1, 0, 0): ('uncle', 'aunt'),
         (3, 1, 0, 0): ('grand-uncle', 'grand-aunt'), (2, 2, 0, 0): ('cousin', 'cousin'), (1, 2, 0, 0): ('nephew', 'niece'), (1, 3, 0, 0): ('grand-nephew', 'grand-niece'),
         (1, 1, 0, 1): ('brother-in-law', 'sister-in-law'), (0, 1, 0, 1): ('son-in-law', 'daughter-in-law'), (2, 1, 0, 1): ('uncle (by marriage)', 'aunt (by marriage)'),
         (0, 2, 0, 1): ('grandson-in-law', 'granddaughter-in-law'), (0, 0, 1, 0): ('husband', 'wife'), (1, 0, 1, 0): ('father-in-law', 'mother-in-law'), (1, 1, 1, 0): ('brother-in-law', 'sister-in-law'),
         (2, 0, 1, 0): ('grandfather-in-law', 'grandmother-in-law'), (0, 1, 1, 0): ('son', 'daughter'), (1, 2, 1, 0): ('nephew', 'niece')}
def rel_name(words):
    u = d = 0; sp_start = sp_end = False; side = None
    for w in words:
        t = STEP[w][0]
        if t == 'sp':
            if u == 0 and d == 0 and not sp_start: sp_start = True
            elif u and not d: pass                       # a parent's spouse is the other parent
            elif not sp_end: sp_end = True
            else: return None
        elif t == 'up':
            if sp_end: return None
            if d: d -= 1
            else: u += 1
            if u == 1 and d == 0 and side is None and not sp_start: side = 'maternal' if w == 'mother' else 'paternal'
        elif t == 'down': d += 1; sp_end = False
        else:
            if sp_end: return None
            if d == 0: u += 1; d = 1
    nm = NAMES.get((u, d, int(sp_start), int(sp_end)))
    if not nm: return None
    name = nm[0 if STEP[words[-1]][1] == 'M' else 1]
    if side and re.search('uncle|aunt|grandfather|grandmother', name) and not sp_start and not re.search('law|marriage', name): name = f'{side} {name}'
    return name

# ---- coding rules ----
P = lambda c: ord(c) - 64
sh = lambda w, k: ''.join(chr((P(c) - 1 + k) % 26 + 65) for c in w)
def half(s): return str(s // 2) if s % 2 == 0 else str(s / 2)
RULE = {**{f'shift{k}': (lambda k: lambda w: sh(w, k))(k) for k in (1, 2, 3, -1, -2, -3, 4, 5)},
        'opp': lambda w: ''.join(chr(91 - P(c)) for c in w), 'rev': lambda w: w[::-1], 'sort': lambda w: ''.join(sorted(w)), 'revshift1': lambda w: sh(w[::-1], 1),
        'alt': lambda w: ''.join(sh(c, 1 if i % 2 == 0 else -1) for i, c in enumerate(w)), 'posn': lambda w: ''.join(str(P(c)) for c in w), 'rposn': lambda w: ''.join(str(27 - P(c)) for c in w),
        'sum': lambda w: str(sum(map(P, w))), 'rsum': lambda w: str(sum(27 - P(c) for c in w)), 'half': lambda w: half(sum(map(P, w))), 'len': lambda w: str(sum(map(P, w)) * len(w))}

# ---- odd man out (numbers): a property isolates an item when ALL BUT ONE have it (parity and value properties either way) ----
def is_prime(n): return n > 1 and all(n % k for k in range(2, isqrt(n) + 1))
BOOL = {'even': lambda n: n % 2 == 0, 'prime': is_prime, 'square': lambda n: isqrt(n) ** 2 == n, 'cube': lambda n: round(n ** (1 / 3)) ** 3 == n,
        **{f'd{k}': (lambda k: lambda n: n % k == 0)(k) for k in (3, 4, 5, 7, 9, 11)}}
VAL = {'digit sum': lambda n: sum(map(int, str(n))), 'digits': lambda n: len(str(n))}
GENPROP = {'perfect squares': BOOL['square'], 'multiples of 7': BOOL['d7'], 'primes': BOOL['prime'], 'multiples of 11': BOOL['d11'], 'perfect cubes': BOOL['cube']}
def isolations(nums):
    out = set()
    for name, f in BOOL.items():
        v = [f(n) for n in nums]
        for lone in ((False, True) if name == 'even' else (False,)):
            if v.count(lone) == 1 and len(nums) > 2: out.add(v.index(lone))
    for f in VAL.values():
        v = [f(n) for n in nums]
        if len(set(v)) == 2 and len(nums) > 2:
            for x in set(v):
                if v.count(x) == 1: out.add(v.index(x))
    return out

def sent_code(lines, target):
    inn = [l for l in lines if target in l['words']]; out = [l for l in lines if target not in l['words']]
    common = set(inn[0]['codes']).intersection(*[set(l['codes']) for l in inn]) - {c for l in out for c in l['codes']}
    assert len(common) == 1, ('sentence code not fixed', target, common); return common.pop()

def solve(k, d):
    if k == 'syl': return syl_solve(d['prem'], d['concl'])
    if k == 'syl1': return syl_solve(d['prem'], d['concl'])
    if k == 'rel': return rel_name(d['words'])
    if k == 'rule': return RULE[d['rule']](d['w2'])
    if k == 'sent': return sent_code(d['lines'], d['target'])
    if k == 'map': M = dict(d['pairs']); assert all(c in M for c in d['word']), 'letter missing from key'; return ''.join(M[c] for c in d['word'])
    if k == 'odd':
        nums = [int(x) for x in d['items']]; f = GENPROP[d['prop']]; lack = [i for i, n in enumerate(nums) if not f(n)]
        assert len(lack) == 1 and all(f(n) for i, n in enumerate(nums) if i != lack[0]), ('property does not isolate one item', d['items'])
        assert isolations(nums) <= {lack[0]}, ('ambiguous odd one out', d['items'], isolations(nums))
        return nums[lack[0]]
    raise ValueError(k)

EXPB = {'o1': 'Potato', 'o2': 'Cow–Buffalo', 'o3': 14, 'o4': 'Salary', 'o5': 4270, 'o6': '86–99', 'o7': 'GHTV', 'o8': 'ABDF', 'o9': 'Bird', 'o10': 'Nagpur', 'o11': 63,
        'odc1': 'Machinery', 'odc2': 'Income tax', 'odc3': 2021, 'ode1': 100, 'ode2': 'TVY', 'ode3': '6–200',
        'r1': 'maternal uncle', 'r2': 'father', 'r3': 'mother', 'r4': 'granddaughter', 'r5': '(d)', 'r6': 'wife', 'r7': 'grandfather', 'r8': 'grandmother', 'r9': "E's daughter",
        'y11': 'No', 'c4': '(b) &?#', 'c13': 27 - P('R'), 'ccc1': int(''.join(str(('PROFITABLE'.index(c) + 1) % 10) for c in 'RFE')), 'c10': 'THuRsDay'}
assert EXPB['ccc1'] == 240 and EXPB['c13'] == 9 and 2021 % 11 and all(x % 11 == 0 for x in (1100, 1342, 1782, 2530)) and round(100 ** (1 / 3)) ** 3 != 100 and 6 ** 3 == 216
CHAIN = {'r1': 'niece', 'r2': 'father', 'r3': 'mother', 'r4': 'granddaughter', 'r5': 'maternal uncle', 'r6': 'wife', 'r7': 'grandson', 'r8': 'paternal grandmother', 'r9': 'daughter'}
BOOKSYL = {'y1': 4, 'y2': 4, 'y3': 0, 'y4': 1, 'y6': 1, 'y7': 0, 'y8': 3, 'y9': 0, 'y10': 2, 'y13': 0, 'y14': 0}   # the existing test's keys (y10 = the corrected book key)
ODDIDX = {'o1': 2, 'o2': 0, 'o3': 3, 'o4': 2, 'o5': 3, 'o6': 3, 'o7': 3, 'o8': 2, 'o9': 0, 'o10': 1, 'o11': 3, 'odc1': 3, 'odc2': 2, 'odc3': 3, 'ode1': 3, 'ode2': 3, 'ode3': 3}

def bold(s):
    m = re.search(r'<b>(.*?)</b>', s); return m.group(1) if m else None
def txt(h): return re.sub(r'<[^>]+>', '', h).replace('&amp;', '&').replace('−', '-').replace(',', '').replace('₹', '').strip()
norm = lambda s: re.sub(r'\s', '', str(s).replace('−', '-')).lower()
def agree(e, b, case=False):
    if b is None: return False
    if isinstance(e, str): return txt(b).replace(' ', '') == e.replace(' ', '') if case else norm(txt(b)) == norm(e)
    m = re.search(r'-?\d+(?:\.\d+)?', txt(b).replace(' ', ''))
    return m is not None and abs(float(m.group(0)) - float(e)) <= 1e-9

XB3 = {'od': 'odd', 'sg': 'syl', 'br': 'blood', 'cc': 'code'}
JS_ITEM = 'it => ({id: it.id || "", t: it.t, tag: it.tag, k: it.k, d: JSON.parse(JSON.stringify(it.d || {})), q: it.q, steps: it.steps, biz: it.biz || ""})'

def run(pg, errs, shots):
    probs, ui, counts = [], [], {}
    for pre, sec in XB3.items():
        pg.click(f'#tabs [data-tab="{sec}"]'); pg.wait_for_timeout(150); e0 = len(errs)
        for _ in range(10): pg.click(f'[data-xb="{pre}"] [data-xb-gen]'); pg.wait_for_timeout(10)
        its = pg.evaluate(f'xbItems("{pre}").map({JS_ITEM})'); tags = {}
        for i, it in enumerate(its):
            tags[it['tag']] = tags.get(it['tag'], 0) + 1; key = it['id'] or it['t']
            if not it['steps'] or 'Answer:' not in it['steps'][-1]: ui.append(('last step is not an Answer', pre, key))
            if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce example without biz', pre, key))
            if re.search(r'undefined|NaN|Infinity|null|\[object', (it['q'] or '') + ''.join(it['steps']) + (it['t'] or '')): ui.append(('bad text', pre, key))
            d, k = it['d'], it['k']
            try:
                if it['id'] in EXPB: exp = EXPB[it['id']]
                elif k == 'odd' and not d.get('prop'): probs.append((pre, key, 'odd item without an expected answer')); continue
                else: exp = solve(k, d)
                if it['id'] in BOOKSYL and exp != f'{"ABCDE"[BOOKSYL[it["id"]]]}: {SYLT[BOOKSYL[it["id"]]]}': probs.append((pre, key, 'Python Venn solver disagrees with the book key list', exp))
                if it['id'] in CHAIN and rel_name(d['words']) != CHAIN[it['id']]: probs.append((pre, key, 'scene chain names', rel_name(d['words'])))
                if k == 'rel' and it['id'] not in EXPB and d['ans'] != exp: probs.append((pre, key, 'scene answer', d['ans'], exp))
                if k == 'odd' and (it['id'] in ODDIDX and d['odd'] != ODDIDX[it['id']] or not agree(exp, d['items'][d['odd']])): probs.append((pre, key, 'scene odd index', d['odd']))
                if k == 'odd' and not any(r['odd'] == d['odd'] for r in d['rows']): probs.append((pre, key, 'no property row isolates the answer'))
                if k == 'rule' and (RULE[d['rule']](d['w1']) != d['c1'] or d['out'] != exp or len({RULE[r](d['w2']) for r in RULE if RULE[r](d['w1']) == d['c1']}) != 1): probs.append((pre, key, 'code rule', d['rule'], d['w1'], d['c1']))
                if k == 'map' and it['id'] not in ('c4',) and ''.join(dict(d['pairs'])[c] for c in d['word']) != d['out']: probs.append((pre, key, 'map out'))
                if k == 'sent' and d['code'] != sent_code(d['lines'], d['target']): probs.append((pre, key, 'sentence code'))
            except Exception as ex: probs.append((pre, key, 'solver', str(ex)[:120])); continue
            b = bold(it['steps'][-1])
            if not agree(exp, b, case=it['id'] == 'c10'): probs.append((pre, key, 'expected', str(exp), 'shown', b))
            if it['tag'] != 'New' or i % 4 == 0:
                pg.select_option(f'[data-xb="{pre}"] select', str(i))
                try: pg.evaluate(f'[0, 0.13, 0.5, 0.77, 1].forEach(t => PLAY["{pre}"].frame(t))')
                except Exception as ex: ui.append(('animation error', pre, key, str(ex)[:120]))
        counts[pre] = tags
        if len(errs) > e0: ui.append(('example errors', pre, errs[e0:e0 + 3]))
        fixed = sum(v for t, v in tags.items() if t != 'New')
        if fixed < 10 or tags.get('New', 0) < 50 or not tags.get('Commerce') or not tags.get('Exam'): ui.append(('example counts', pre, tags))
        if pg.evaluate('document.querySelectorAll(".bizcard").length') < 2: ui.append(('commerce cards', pre))
        pg.select_option(f'[data-xb="{pre}"] select', '0'); pg.wait_for_timeout(50)
        pg.click(f'[data-xb="{pre}"] [data-xb-step]'); a = pg.inner_text(f'[data-xb="{pre}"] .xb-n')
        if not a.startswith('1 /'): ui.append(('reveal next step', pre, a))
        pg.click(f'[data-xb="{pre}"] [data-xb-all]'); n = pg.inner_text(f'[data-xb="{pre}"] .xb-n'); x, rest = n.split(' / ')
        if x != rest.split(' ')[0]: ui.append(('show all steps', pre, n))
        pg.evaluate(f'PLAY["{pre}"].t = 0; PLAY["{pre}"].secs = 0.3'); pg.click(f'[data-play="{pre}"]'); pg.wait_for_timeout(900)
        if pg.evaluate(f'PLAY["{pre}"].t') < 1 or 'Replay' not in pg.inner_text(f'[data-play="{pre}"]'): ui.append(('play did not reach t = 1', pre))
        for v in ['0', '500', '1000']:
            pg.evaluate(f'(() => {{ const s = document.querySelector(\'[data-scrub="{pre}"]\'); s.value = "{v}"; s.dispatchEvent(new Event("input")); }})()')
        if len(errs) > e0: ui.append(('player errors', pre, errs[e0:e0 + 3]))
        pg.screenshot(path=f'{shots}/up_{sec}.png', full_page=True)
    return probs, ui, counts

exp = {'o3':14,'o5':4270,'o6':86,'o11':63,'c6':32987,'c8':4,'c12':4,'c13':9}
syl = {'y1':4,'y2':4,'y3':0,'y4':1,'y6':1,'y7':0,'y8':3,'y9':0,'y10':2,'y13':0,'y14':0}
typed = {'o1':'Potato','o2':'Cow-Buffalo','o4':'salary','o7':'GHTV','o8':'abdf','o9':'Bird','o10':'Nagpur','y5':'neither','y11':'no','y12':'middle term',
 'r1':'maternal uncle','r2':'father','r3':'Mother','r4':'granddaughter','r5':'(d)','r6':'wife','r7':'grandfather','r8':'grandmother','r9':"E's daughter",'r10':'cousin','r11':'brother-in-law','r12':'cousin',
 'c1':'USZ','c2':'GHIRT','c3':'46','c4':'&?#','c5':'SPPN','c7':'ci','c9':'56.5','c10':'THuRsDay','c11':'EPH'}
for k,v in syl.items(): typed[k] = 'ABCDE'[v]
alt = {'y1':'both','y10':'either','y8':'D','y3':'only I','r1':'uncle','c4':'b'}
wrong = {'y10':'D','y4':'A','r1':'father','r10':'nephew','c1':'USY','c10':'THURSDAY','o7':'ABYZ','r4':'grandson','y5':'E','r9':"E's son",'c3':'61'}
URL = 'file://' + _LABS + '/chapter-labs/Logical_Reasoning_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots3/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-9}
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
        if not fb.startswith('✓'): fails.append(('alt', k, v))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    print('code rules on book:', pg.evaluate("[['DPT','EQU'],['BLOWN','BLNOW'],['PAC','61'],['CAMEL','DBNFM'],['ENTHALPY','50.5']].map(([w,c]) => CRULES.filter(R => R.f(w) === c).map(R => R.id))"))
    print('sentences:', pg.evaluate("[sentenceSolve(parseSentences('hi mi si = Air is life\\nsi ni zi = Balloon of Air\\nci zi mi = Life of Pl')).cand.pl, sentenceSolve(parseSentences('3 2 1 = Glass of Tea\\n4 2 6 = Tea is Brown\\n7 9 6 = Trunks are Brown')).cand.is, sentenceSolve(parseSentences('5 6 4 = all the best\\n7 3 6 = best of luck\\n4 2 3 = all is luck')).cand.all]"))
    print('odd:', pg.evaluate("[['5720, 6710, 2640, 4270','num'],['3, 5, 11, 14, 17, 21','num'],['16-18, 56-63, 96-108, 86-99','pair'],['ABYZ, CDWX, EFUV, GHTV','let'],['PQXZ, CQBN, ABDF, PRMN','let'],['9, 25, 49, 63, 81','num']].map(([s,k]) => { const it = s.split(',').map(x=>x.trim()); return [...new Set(oddAnalyse(it,k).filter(r=>r.odd>=0).map(r=>it[r.odd]+':'+r.name))]; })"))
    print('rel:', pg.evaluate("[['father','sister','son'],['mother','brother'],['wife','father'],['brother','wife'],['son','wife'],['mother','mother'],['father','brother','daughter'],['sister','son'],['husband','sister']].map(w => w.join('-')+'='+(relCompose(w)||{}).name)"))
    for t in ['syl','blood','code','odd']:
        for _ in range(12): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText])')
    print('generated', len(gen), [g for g in gen if 'undefined' in str(g) or 'null' in str(g[2])])
    import random
    for g in random.sample(gen, 12): print('  ', g[0], '|', g[1][:110].replace('<br>',' / '), '=>', g[2])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="drill"]')
    for i in range(12): pg.click('.po >> nth=0'); pg.click('#pNext')
    pg.click('#tabs [data-tab="syl"]')
    for k in ['Doctors','Pens (either)','Birds']:
        pg.click(f'[data-sp="{k}"]'); print('  syl', k, pg.inner_text('#syOut .stat'))
    pg.screenshot(path='shots3/syl_birds.png', full_page=True)
    pg.click('#tabs [data-tab="blood"]')
    for x in ['L+M/N−O','L−M×O/P','N/M×L/O','M+L/O×N']: pg.click(f'[data-ce="{x}"]'); print('  cd', x, pg.inner_text('#cdOut').split('\n')[-1][:120])
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    probs, ui, counts = run(pg, errs, 'shots3')
    print('dropdown examples', counts)
    print('example problems', probs)
    print('ui problems', ui)
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    for t in ['odd', 'syl', 'blood', 'code']:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200); m.screenshot(path=f'shots3/m_{t}.png', full_page=True)
    print('ERRORS', errs)
