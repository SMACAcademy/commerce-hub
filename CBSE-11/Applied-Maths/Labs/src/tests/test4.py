import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
exp = {'s7': 6, 'p1': 16, 'p2': 31, 'p3': 6, 'p4': 2, 'p5': 4, 'p6': 7, 'o2': 13, 'c1': 7, 'c2': 100, 'c3': 18, 'c4': 40000, 'c5': 550, 'c6': 700, 'c7': 170, 'c8': 30, 'c9': 52, 'c10': 5, 'c11': 21, 'c12': 15, 'c13': 110, 'c14': 420, 'c15': 100, 'c16': 8, 'c17': 28, 'r2': 2, 'r3': 16, 'r4': 512, 'r5': 64, 'r8': 15, 'r10': 14, 'r11': 8, 'r16': 3}
typed = {'s1':'{s, c, i, e, h, t, a, m}','s6':'{}','r7':'{(3,3),(2,2),(3,2),(2,3)}','p7':'[0,6)'}
wrong = {'s1':'{M, A, T, H}','s6':'{0}','p7':'[0, 6]','r7':'{(2,3)}','c11':'79','p4':'1','r9':'{1,2,3,4,5,6}','o1':'{M, T, E}'}
URL = 'file://' + _LABS + '/chapter-labs/Sets_Relations_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots4/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(ans[k], v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-6}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    ids = list(ans.keys())
    for k in ids:
        if k.startswith('pr'): continue
        val = typed.get(k, str(round(ans[k], 2)) if (ans[k] is not None and ans[k] == ans[k]) else pg.evaluate(f'EXS["{k}"].ansText'))
        pg.fill(f'#in-{k}', val); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, val, fb))
    print('check fails', fails)
    wf = []
    for k, v in wrong.items():
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        if pg.inner_text(f'[data-ex="{k}"] .fb').startswith('✓'): wf.append(k)
    print('wrong accepted', wf)
    for t in ['ops','sub','count','rel']:
        for _ in range(8): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'non-finite', [g for g in gen if g[1] is None and True])
    import random
    for g in random.sample(gen, 6): print('  ', g[0], '|', g[2][:90], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="venn"]'); pg.wait_for_timeout(150)
    for i in [6, 8]:
        pg.click(f'[data-vi="{i}"]'); print('  venn twin:', pg.inner_text('#vCmp')[:90].replace('\n',' '))
    pg.click('[data-vk="3"]'); pg.click('[data-vi="2"]'); print('  venn3 twin:', pg.inner_text('#vCmp')[:90].replace('\n',' '))
    pg.click('#sChk'); print('  shade empty ->', pg.inner_text('#sFb'))
    pg.click('#tabs [data-tab="count"]')
    for i in range(6):
        pg.click(f'[data-np] >> nth={i}'); pg.wait_for_timeout(50); t = pg.inner_text('#nT'); print('  count', i, t.replace('\n',' ')[:110])
    pg.click('#tabs [data-tab="calc"]')
    for i in range(4):
        pg.click(f'[data-cp] >> nth={i}'); print('  calc', i, pg.inner_text('#cT').split('\n')[1][:80])
    pg.click('#tabs [data-tab="rel"]')
    for i in [0, 2, 7, 8]:
        pg.select_option('#rR', str(i)); print('  rel', i, pg.inner_text('#rInfo').split('\n')[1][:40], '|', pg.inner_text('#rInfo').split('\n')[5][:40])
    pg.click('#tabs [data-tab="sub"]'); pg.fill('#i1', '[1, 4]'); pg.fill('#i2', '(3, 7)'); print('  intervals:', pg.inner_text('#iOut .stats-row').replace('\n',' '))
    for i in range(9): pg.click('.t4o >> nth=0'); pg.click('#t4Next')
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    # ===== upgrade checks (2026-12-06): example dropdowns, animations, commerce cards =====
    import re as _re
    def _bold(s):
        m = _re.search(r'Answer: <b>(.*?)</b>', s, _re.S); return _re.sub(r'<[a-zA-Z/][^>]*>', '', m.group(1)).strip() if m else None
    def xb_check(pg, tab, ids, solve, minfixed=10, gens=10):
        prob = []
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(250)
        nb = pg.eval_on_selector_all('#main .bizcard', 'x => x.length')
        if nb < 2: prob.append((tab, 'bizcards', nb))
        for xid in ids:
            n0 = len(errs)
            get = f'xbItems("{xid}").map(x => ({{t:x.t, tag:x.tag, d:x.d, q:x.q, last:x.steps[x.steps.length - 1], n:x.steps.length}}))'
            items = pg.evaluate(get)
            fixed = [x for x in items if x['tag'] != 'New']
            if len(fixed) < minfixed: prob.append((xid, 'fixed items', len(fixed)))
            for i, it in enumerate(items):
                pg.select_option(f'[data-xb="{xid}"] select', str(i))
                bold = _bold(it['last']); fin = pg.evaluate(f'(document.querySelector("#{xid}R [data-final]") || {{}}).textContent')
                try: ok = solve(xid, it['d'], bold)
                except Exception as e: ok = f'solver error {e!r}'
                if ok is not True: prob.append((xid, it['t'], bold, ok))
                if fin != bold: prob.append((xid, it['t'], 'final frame', fin, bold))
            pg.select_option(f'[data-xb="{xid}"] select', '0')
            pg.click(f'[data-xb="{xid}"] [data-xb-step]'); s1 = pg.inner_text(f'[data-xb="{xid}"] .xb-n')
            pg.click(f'[data-xb="{xid}"] [data-xb-all]'); s2 = pg.inner_text(f'[data-xb="{xid}"] .xb-n')
            if not s1.startswith('1 /') or s2.split(' / ')[0] != s2.split(' / ')[1].split()[0]: prob.append((xid, 'steps', s1, s2))
            for _ in range(gens): pg.click(f'[data-xb="{xid}"] [data-xb-gen]')
            items = pg.evaluate(get); new = [x for x in items if x['tag'] == 'New']
            if len(new) < 5 * gens: prob.append((xid, 'generated', len(new)))
            for it in new:
                bold = _bold(it['last'])
                if any(w in it['q'] + it['last'] for w in ('NaN', 'undefined', 'Infinity')): prob.append((xid, 'bad text', it['q']))
                try: ok = solve(xid, it['d'], bold)
                except Exception as e: ok = f'solver error {e!r}'
                if ok is not True: prob.append((xid, 'gen', it['q'][:80], bold, ok))
            for i in range(0, len(items), 7):
                pg.select_option(f'[data-xb="{xid}"] select', str(i))
                fin = pg.evaluate(f'(document.querySelector("#{xid}R [data-final]") || {{}}).textContent')
                if fin != _bold(items[i]['last']): prob.append((xid, 'gen final frame', items[i]['t']))
            secs = pg.evaluate(f'PLAY["{xid}"].secs')
            pg.click(f'[data-play="{xid}"]')
            try: pg.wait_for_function(f'PLAY["{xid}"].t >= 1 && !PLAY["{xid}"].on', timeout=int(secs * 1000 * 1.5 + 4000))
            except Exception: prob.append((xid, 'player did not reach t = 1'))
            for v in (0, 500, 1000):
                pg.evaluate(f'(() => {{ const s = document.querySelector("[data-scrub=\\"{xid}\\"]"); s.value = {v}; s.dispatchEvent(new Event("input")); }})()')
                has = pg.evaluate(f'!!document.querySelector("#{xid}R [data-final]")')
                if (v == 1000) != has: prob.append((xid, 'scrub', v, has))
            if [e for e in errs[n0:] if 'ERR_TUNNEL' not in e and 'fonts' not in e]: prob.append((xid, 'page errors', errs[n0:]))
            tg = ', '.join('%s %d' % (g, sum(1 for x in fixed if x['tag'] == g)) for g in ('Book', 'Commerce', 'Exam'))
            print(f'  {xid}: {len(fixed)} fixed ({tg}), {len(new)} generated checked')
        return prob
    def xb_mobile(m, tab, ids):
        bad = []
        m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(150)
        for xid in ids:
            n = m.evaluate(f'xbItems("{xid}").length')
            for i in range(n):
                m.select_option(f'[data-xb="{xid}"] select', str(i))
                sw = m.evaluate('document.documentElement.scrollWidth')
                if sw > 392: bad.append((xid, i, sw))
        return bad
    # ----- independent Python solvers for the lab0405 dropdown examples -----
    from fractions import Fraction as _Fr
    def _sx(src, env):
        s = src.replace(' ', '').replace("'", '′').replace('-', '−'); pos = [0]
        def atom():
            c = s[pos[0]]
            if c == '(':
                pos[0] += 1; v = expr(); assert s[pos[0]] == ')'; pos[0] += 1
            else:
                v = set() if c == '∅' else set(env[c]); pos[0] += 1
            while pos[0] < len(s) and s[pos[0]] == '′':
                pos[0] += 1; v = set(env['U']) - v
            return v
        def expr():
            v = atom()
            while pos[0] < len(s) and s[pos[0]] in '∪∩−':
                o = s[pos[0]]; pos[0] += 1; w = atom()
                v = v | w if o == '∪' else v & w if o == '∩' else v - w
            return v
        v = expr(); assert pos[0] == len(s); return v
    _RN = {2: {'10': 'only A', '01': 'only B', '11': 'A ∩ B', '00': 'outside both'},
           3: {'100': 'only A', '010': 'only B', '001': 'only C', '110': 'A ∩ B only', '101': 'A ∩ C only', '011': 'B ∩ C only', '111': 'A ∩ B ∩ C', '000': 'outside all'}}
    def _renv(k):
        K = list(_RN[k]); return {'U': set(K), 'A': {x for x in K if x[0] == '1'}, 'B': {x for x in K if x[1] == '1'}, 'C': {x for x in K if k == 3 and x[2] == '1'}}
    def _num(b): return float(b.replace(',', '').replace('−', '-'))
    def _pset(b):
        b = b.replace('−', '-')
        if b == '∅': return set()
        assert b[0] == '{' and b[-1] == '}', b
        return set(x.strip() for x in b[1:-1].split(', '))
    def _ppairs(b):
        b = b.replace('−', '-')
        if b == '∅': return set()
        return set((x.strip(), y.strip()) for x, y in _re.findall(r'\(([^,()]+), ([^,()]+)\)', b))
    def _ival(b):
        b = b.replace('−', '-')
        if b == '∅': return None
        m = _re.match(r'^([\[\(])(-?[\d.∞]+), (-?[\d.∞]+)([\]\)])$', b); assert m, b
        f = lambda t: float('-inf') if t == '-∞' else float('inf') if t == '∞' else float(t)
        return (f(m.group(2)), f(m.group(3)), m.group(1) == '[', m.group(4) == ']')
    def _I(a): return (float('-inf') if a[0] == '-∞' else a[0], float('inf') if a[1] == '∞' else a[1], a[2], a[3])
    def solve4(xid, d, bold):
        if xid == 'l4vn':
            k = d['k']; E = _renv(k); v1 = _sx(d['e'], E)
            if d.get('e2'): exp = 'Equal' if v1 == _sx(d['e2'], E) else 'Not equal'; return True if bold == exp else (exp,)
            names = {_RN[k][x] for x in v1}; got = set() if bold == 'no region (∅)' else set(bold.split(', '))
            return True if got == names else (sorted(names),)
        if xid == 'l4sc':
            E = {'U': set(d['U']), 'A': set(d['A']), 'B': set(d['B']), 'C': set(d.get('C') or [])}
            exp = {str(x) for x in _sx(d['e'], E)}; return True if _pset(bold) == exp else (sorted(exp),)
        if xid == 'l4ct':
            K = d['kind']; ask = d['ask']
            if K == 'three':
                a, b, c, ab, bc, ac, abc, N = (d[x] for x in ('a', 'b', 'c', 'ab', 'bc', 'ac', 'abc', 'N'))
                oAB, oBC, oAC = ab - abc, bc - abc, ac - abc; oA, oB, oC = a - oAB - oAC - abc, b - oAB - oBC - abc, c - oAC - oBC - abc
                un = a + b + c - ab - bc - ac + abc; assert un == oA + oB + oC + oAB + oBC + oAC + abc
                exp = {'union': un, 'none': N - un, 'onlyA': oA, 'onlyB': oB, 'onlyC': oC, 'exactly1': oA + oB + oC, 'exactly2': oAB + oBC + oAC, 'all': abc, 'aOrBnotC': oA + oB + oAB, 'notA': oB + oC + oBC}[ask]
            else:
                if K == 'two': N, a, b, ab = d.get('N'), d['a'], d['b'], d['ab']
                elif K == 'findBoth': N, a, b = d['N'], d['a'], d['b']; ab = a + b - (N - d['ne'])
                elif K == 'onlyGiven': N = d['N']; ab = d['ab']; a = d['oA'] + ab; b = N - d['oA']
                elif K == 'findN': a, b, ab = d['a'], d['b'], d['ab']; N = a + b - ab + d['ne']
                elif K == 'least': N, a, b = d['N'], d['a'], d['b']; ab = max(0, a + b - N)
                elif K == 'pct': N, a, b = 100, d['pa'], d['pb']; ab = a + b - (100 - d['pn'])
                elif K == 'fromUnion': N, a, b = None, d['a'], d['b']; ab = a + b - d['un']
                un = a + b - ab
                exp = {'both': ab, 'onlyA': a - ab, 'onlyB': b - ab, 'union': un, 'neither': (N - un) if N is not None else None, 'exactly': a + b - 2 * ab, 'N': N,
                       'total': (_Fr(d['both']) * 100 / ab) if K == 'pct' else None}[ask]
            return True if _num(bold) == exp else (exp,)
        if xid == 'l4ps':
            K = d['kind']
            if K == 'ppe': exp = 2
            elif K == 'pe': exp = 1
            elif K == 'inv': exp = [n for n in range(20) if 2 ** n == d['N']][0]
            elif K == 'invP': exp = [n for n in range(20) if 2 ** n - 1 == d['P']][0]
            elif K == 'diff': sols = [(m, n) for m in range(1, 20) for n in range(m) if 2 ** m - 2 ** n == d['D']]; assert len(sols) == 1; exp = sols[0][0]
            else:
                n = len(d['S']) if d.get('S') is not None else d['n']
                exp = {'sub': 2 ** n, 'proper': 2 ** n - 1, 'nonempty': 2 ** n - 1, 'withEl': 2 ** (n - 1)}[K]
                if K == 'withEl': assert d['x'] in d['S']
            return True if _num(bold) == exp else (exp,)
        if xid == 'l4iv':
            A = _I(d['I1'])
            if d['kind'] == 'len': return True if _num(bold) == A[1] - A[0] else (A[1] - A[0],)
            if d['kind'] == 'write': exp = A
            else:
                B = _I(d['I2'])
                if d['kind'] == 'inter':
                    lo = max(A[0], B[0]); hi = min(A[1], B[1])
                    lc = (A[2] and B[2]) if A[0] == B[0] else (A[2] if A[0] > B[0] else B[2]); hc = (A[3] and B[3]) if A[1] == B[1] else (A[3] if A[1] < B[1] else B[3])
                    exp = None if lo > hi or (lo == hi and not (lc and hc)) else (lo, hi, lc, hc)
                else:
                    assert max(A[0], B[0]) <= min(A[1], B[1]), 'union of disjoint intervals'
                    exp = (min(A[0], B[0]), max(A[1], B[1]), (A[2] or B[2]) if A[0] == B[0] else (A[2] if A[0] < B[0] else B[2]), (A[3] or B[3]) if A[1] == B[1] else (A[3] if A[1] > B[1] else B[3]))
            got = _ival(bold)
            if exp is not None: exp = (float(exp[0]), float(exp[1]), exp[2], exp[3])
            return True if got == exp else (exp,)
        if xid == 'l4rl':
            A, B, r = d['A'], d['B'], d['rule']
            F = {'gt': lambda x, y: x > y, 'lt': lambda x, y: x < y, 'div': lambda x, y: y % x == 0, 'even': lambda x, y: (x - y) % 2 == 0, 'odd': lambda x, y: (x - y) % 2 != 0,
                 'x4': lambda x, y: 4 * x == y, 'p7': lambda x, y: y == x + 7, 'm3': lambda x, y: y == x - 3, 'dbl': lambda x, y: y == 2 * x, 'sqeq': lambda x, y: x * x == y * y,
                 'univ': lambda x, y: True, 'empty': lambda x, y: x / y < 0, 'list': lambda x, y: [x, y] in d['pairs'], 'cap': lambda x, y: x in B and y in A}[r]
            R = [(x, y) for x in A for y in B if F(x, y)]; ask = d['ask']; p, q = len(A), len(B)
            if ask == 'R' or ask == 'cap': exp = {(str(x), str(y)) for x, y in R}; return True if _ppairs(bold) == exp else (sorted(exp),)
            if ask in ('dom', 'ran'): exp = {str(t[0 if ask == 'dom' else 1]) for t in R}; return True if _pset(bold) == exp else (sorted(exp),)
            exp = {'n': len(R), 'nrel': 2 ** (p * q), 'nAxB': p * q, 'missing': p * q - len(d.get('pairs') or [])}[ask]
            return True if _num(bold) == exp else (exp,)
        return 'no solver'
    UP = {'venn':['l4vn'], 'calc':['l4sc'], 'count':['l4ct'], 'sub':['l4ps', 'l4iv'], 'rel':['l4rl']}
    upp = []
    for tab, ids in UP.items(): upp += xb_check(pg, tab, ids, solve4)
    for tab in UP: pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(200); pg.screenshot(path=f'shots4/up_{tab}.png', full_page=True)
    print('upgrade problems', upp)
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="venn"]'); m.screenshot(path='shots4/m_venn.png', full_page=True)
    mob = []
    for tab, ids in UP.items(): mob += xb_mobile(m, tab, ids)
    print('mobile example overflow', mob)
    for tab in UP: m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(150); m.screenshot(path=f'shots4/m_up_{tab}.png', full_page=True)
    print('ERRORS', errs)
