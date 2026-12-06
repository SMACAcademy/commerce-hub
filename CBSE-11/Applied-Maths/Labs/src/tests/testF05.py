"""Foundation lab F5 (Sets, Venn & Logic Language): every claim recomputed here in Python, independently of the lab.
Each dropdown example, drill item and exam question carries d (the problem in machine form) and res (the lab's answer).
This test has its own set-expression parser, its own linear solver for Venn counting, its own rule evaluator for relations,
its own truth tables and its own "worlds" enumeration for all / some / no and syllogisms, so a wrong claim, a wrong answer
key or a checker that rejects a right answer all show up.
Prints: claim problems [] · text problems [] · mismatches {} · check fails [] · wrong accepted [] · generator problems [] ·
ui problems [] · overflow 390 [] · ERRORS []."""
import itertools, json, random, re, pathlib
from fractions import Fraction
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE.parent.parent / 'foundation-labs' / 'Sets_Venn_Logic_Lab.html'
SHOTS = HERE / 'shotsF05'; SHOTS.mkdir(exist_ok=True)
URL = FILE.as_uri()
random.seed(5)

# ---------- 1. set expressions (own parser): ′ binds tightest, then ∩, then ∪ and − (left to right) ----------
def sx_tokens(s):
    s = str(s).replace("'", '′').replace('’', '′').replace('−', '-').replace(' ', '')
    return list(s)
def sx_parse(s):
    t, i = sx_tokens(s), [0]
    def peek(): return t[i[0]] if i[0] < len(t) else None
    def eat(): i[0] += 1; return t[i[0] - 1]
    def expr():
        node = term()
        while peek() in ('∪', '-'): op = eat(); node = (op, node, term())
        return node
    def term():
        node = post()
        while peek() == '∩': eat(); node = ('∩', node, post())
        return node
    def post():
        node = atom()
        while peek() == '′': eat(); node = ('′', node)
        return node
    def atom():
        c = eat()
        if c == '(':
            node = expr(); assert eat() == ')', s; return node
        assert c in 'ABCU∅', (s, c); return c
    node = expr(); assert i[0] == len(t), s; return node
def sx_member(node, inside):
    """inside = dict name → bool for one element (or one Venn region)"""
    if isinstance(node, str): return True if node == 'U' else False if node == '∅' else inside[node]
    if node[0] == '′': return not sx_member(node[1], inside)
    a, b = sx_member(node[1], inside), sx_member(node[2], inside)
    return {'∪': a or b, '∩': a and b, '-': a and not b}[node[0]]
def regions_of(e, k):
    """the set of Venn regions (bit 1 = A, 2 = B, 4 = C) inside expression e; '#n' = exactly n sets"""
    out = set()
    for r in range(2 ** k):
        ins = {c: bool(r >> j & 1) for j, c in enumerate('ABC'[:k])}
        if str(e).startswith('#'):
            if sum(ins.values()) == int(e[1]): out.add(r)
        elif sx_member(sx_parse(e), ins): out.add(r)
    return out
def ops_eval(d):
    S = d['S']; node = sx_parse(d['e'])
    return [x for x in d['U'] if sx_member(node, {c: x in S.get(c, []) for c in 'ABC'[:d['k']]})]

# ---------- 2. rules written in the lab's small JavaScript subset → Python ----------
def is_prime(n): return isinstance(n, int) and n > 1 and all(n % f for f in range(2, int(n ** 0.5) + 1))
def dsum(n): return sum(int(c) for c in str(abs(n)))
def dprod(n):
    p = 1
    for c in str(abs(n)): p *= int(c)
    return p
def is_sq(n): return n >= 0 and int(round(n ** 0.5)) ** 2 == n
def js2py(rule):
    s = rule.replace('===', '==').replace('!==', '!=').replace('&&', ' and ').replace('||', ' or ')
    s = re.sub(r'!(?!=)', ' not ', s)
    return s
ENV = {'prime': is_prime, 'dsum': dsum, 'dprod': dprod, 'isSq': is_sq, 'abs': abs}
def rule1(rule, x): return bool(eval(js2py(rule), dict(ENV), {'x': x}))
def rule2(rule, x, y): return bool(eval(js2py(rule), dict(ENV), {'x': x, 'y': y}))
def first_seen(seq):
    out = []
    for x in seq:
        if x not in out: out.append(x)
    return out

# ---------- 3. counting: solve the region values exactly (Fractions); an asked total must be fixed by the facts ----------
def venn_solve(k, facts):
    n = 2 ** k
    rows = [[Fraction(1 if r in regions_of(e, k) else 0) for r in range(n)] + [Fraction(v)] for e, v in facts]
    piv, R = [], 0
    for c in range(n):
        p = next((i for i in range(R, len(rows)) if rows[i][c] != 0), None)
        if p is None: continue
        rows[R], rows[p] = rows[p], rows[R]; rows[R] = [x / rows[R][c] for x in rows[R]]
        for i in range(len(rows)):
            if i != R and rows[i][c] != 0: rows[i] = [a - rows[i][c] * b for a, b in zip(rows[i], rows[R])]
        piv.append(c); R += 1
    if any(all(x == 0 for x in row[:n]) and row[n] != 0 for row in rows): raise ValueError('facts contradict each other')
    def value(e):
        c = [Fraction(1 if r in regions_of(e, k) else 0) for r in range(n)]; tot = Fraction(0)
        for i, p in enumerate(piv):
            if c[p] != 0: f = c[p]; c = [a - f * b for a, b in zip(c, rows[i][:n])]; tot += f * rows[i][n]
        if any(x != 0 for x in c): raise ValueError(f'n({e}) is not fixed by the facts')
        return int(tot) if tot.denominator == 1 else float(tot)
    return value

# ---------- 4. power set, products, relations ----------
def pow_ans(d):
    S = d['S']; subs = [[x for j, x in enumerate(S) if m >> j & 1] for m in range(2 ** len(S))]
    keep = {'all': lambda s: True, 'list': lambda s: True, 'proper': lambda s: len(s) < len(S), 'ne': lambda s: len(s) > 0,
            'pne': lambda s: 0 < len(s) < len(S), 'with': lambda s: d.get('x') in s, 'size': lambda s: len(s) == d.get('r')}[d['ask']]
    subs = [s for s in subs if keep(s)]
    return ['{' + ', '.join(el(x) for x in s) + '}' if s else '∅' for s in subs] if d['ask'] == 'list' else len(subs)
def el(x): return ('−' + str(-x)) if isinstance(x, int) and x < 0 else str(x)
def cross(A, B): return [(a, b) for a in A for b in B]
def prod_ans(d):
    if d['kind'] == 'pairs':
        A, B = first_seen(p[0] for p in d['given']), first_seen(p[1] for p in d['given'])
        g = {tuple(p) for p in d['given']}
        return {'A': A, 'B': B, 'rest': [p for p in cross(A, B) if p not in g]}[d['ask']]
    A, B = d['A'], d['B']; AB = cross(A, B); BA = set(cross(B, A)); R = {tuple(p) for p in d.get('R', [])}
    return {'list': AB, 'rev': cross(B, A), 'n': len(AB), 'nrel': 2 ** len(AB), 'cap': [p for p in AB if p in BA], 'minus': [p for p in AB if p not in R]}[d['ask']]
def rel_ans(d):
    A, B = d['A'], d.get('B') or d['A']
    R = [tuple(p) for p in d['R']] if d.get('R') else [(x, y) for x in A for y in B if rule2(d['rule'], x, y)]
    def one(a):
        return {'roster': R, 'dom': [x for x in A if any(p[0] == x for p in R)], 'rng': [y for y in B if any(p[1] == y for p in R)], 'n': len(R),
                'unused': [y for y in B if not any(p[1] == y for p in R)], 'fn': all(sum(1 for p in R if p[0] == x) == 1 for x in A)}[a]
    return [one(a) for a in d['ask']] if isinstance(d['ask'], list) else one(d['ask'])

# ---------- 5. logic (own parser): ¬ before ∧ before ∨/⊕ before → (right to left) before ↔ ----------
def lg_parse(s):
    t, i = [c for c in str(s) if c != ' '], [0]
    def peek(): return t[i[0]] if i[0] < len(t) else None
    def eat(): i[0] += 1; return t[i[0] - 1]
    def bic():
        n = imp()
        while peek() == '↔': eat(); n = ('↔', n, imp())
        return n
    def imp():
        n = dis()
        if peek() == '→': eat(); return ('→', n, imp())
        return n
    def dis():
        n = con()
        while peek() in ('∨', '⊕'): op = eat(); n = (op, n, con())
        return n
    def con():
        n = neg()
        while peek() == '∧': eat(); n = ('∧', n, neg())
        return n
    def neg():
        if peek() == '¬': eat(); return ('¬', neg())
        c = eat()
        if c == '(':
            n = bic(); assert eat() == ')'; return n
        assert c in 'pqTF', (s, c); return c
    n = bic(); assert i[0] == len(t), s; return n
def lg(n, v):
    if isinstance(n, str): return {'T': True, 'F': False}.get(n, v.get(n))
    if n[0] == '¬': return not lg(n[1], v)
    a, b = lg(n[1], v), lg(n[2], v)
    return {'∧': a and b, '∨': a or b, '⊕': a != b, '→': (not a) or b, '↔': a == b}[n[0]]
ROWS = [(True, True), (True, False), (False, True), (False, False)]
def truth(e): n = lg_parse(e); return [lg(n, {'p': p, 'q': q}) for p, q in ROWS]

# ---------- 6. all / some / no: a "world" says which regions of the term circles have members; every term is non-empty ----------
def worlds(k):
    regs = list(range(1, 2 ** k))
    for bits in itertools.product([0, 1], repeat=len(regs)):
        full = {r for r, b in zip(regs, bits) if b}
        if all(any(r >> i & 1 for r in full) for i in range(k)): yield full
def holds(st, w):
    f, i, j = st[0], st[1], st[2]
    both = any(r >> i & 1 and r >> j & 1 for r in w); out = any(r >> i & 1 and not r >> j & 1 for r in w)
    return {'all': not out, 'no': not both, 'some': both, 'somenot': out}[f]
def concl(W, c):
    if len(c) > 3 and c[3] == 'can': return any(holds(c, w) for w in W)
    return all(holds(c, w) for w in W)
def syl_code(d):
    W = [w for w in worlds(3) if all(holds(p, w) for p in d['prem'])]
    a, b = concl(W, d['c1']), concl(W, d['c2'])
    if a and b: return 'E'
    if a: return 'A'
    if b: return 'B'
    plain = len(d['c1']) < 4 and len(d['c2']) < 4
    if plain and all(holds(d['c1'], w) or holds(d['c2'], w) for w in W): return 'C'
    return 'D'
def q2_ans(d):
    W = [w for w in worlds(2) if holds(d['a'], w)]; h = sum(holds(d['b'], w) for w in W)
    return 'must' if h == len(W) else 'can' if h else 'cannot'
def neg_ans(d):
    W = list(worlds(2)); st = d['st']
    return [f for f in ('all', 'no', 'some', 'somenot') if all(holds([f, st[1], st[2]], w) == (not holds(st, w)) for w in W)][0]

# ---------- 7. one function: the true answer of any item ----------
def norm(x):
    if isinstance(x, (list, tuple)):
        if x and all(isinstance(p, (list, tuple)) for p in x): return frozenset(tuple(p) for p in x)
        return frozenset(norm(y) if isinstance(y, (list, tuple)) else y for y in x)
    return x
def solve(d):
    k = d['kind']
    if k == 'roster':
        if d.get('w') is not None: s = first_seen(d['w'])
        elif d.get('pairs'): s = [p[0] for p in d['pairs'] if rule1(d['rule'], p[1])]
        else: s = [x for x in d['cand'] if rule1(d['rule'], x)]
        return len(s) if d.get('ask') == 'n' else s
    if k == 'pow': return pow_ans(d)
    if k == 'ops': return ops_eval(d)
    if k == 'law': return regions_of(d['l'], d['k']) == regions_of(d['r'], d['k'])
    if k == 'cnt':
        v = venn_solve(d['k'], d['facts']); return [v(e) for e in d['ask']]
    if k == 'least':
        ys = [y for y in range(0, min(d['a'], d['b']) + 1) if d['U'] - d['a'] - d['b'] + y >= 0]
        return [min(ys), max(ys)]
    if k in ('prod', 'pairs'): return prod_ans(d)
    if k == 'rel': return rel_ans(d)
    if k == 'word':
        n = lg_parse(d['e']); return sum(d['reg'][r] for r in range(4) if lg(n, {'p': bool(r & 1), 'q': bool(r & 2)}))
    if k == 'equiv': return truth(d['a']) == truth(d['b'])
    if k == 'tv': return lg(lg_parse(d['e']), d['vals'])
    if k == 'q2': return q2_ans(d)
    if k == 'neg': return neg_ans(d)
    if k == 'syl': return syl_code(d)
    if k == 'ar': return 'a' if d['a'] and d['r'] and d['x'] else 'b' if d['a'] and d['r'] else 'c' if d['a'] else 'd' if d['r'] else 'e'
    if k == 'py': return eval(d['py'], {'sorted': sorted, 'range': range, 'frozenset': frozenset, 'set': set, 'len': len})
    raise ValueError('unknown kind ' + k)
def same(claim, got):
    if isinstance(got, bool) or isinstance(claim, bool): return claim is got or claim == got
    if isinstance(got, (list, tuple, set, frozenset)):
        if isinstance(claim, list) and isinstance(got, list) and len(claim) == len(got) and claim and isinstance(claim[0], list) and not isinstance(got[0], tuple):
            return all(same(c, g) for c, g in zip(claim, got))          # a list of separate answers
        return norm(list(got)) == norm(claim)
    return claim == got
def extra_checks(d):
    return [(py, want) for py, want in d.get('chk', []) if not same(want, eval(py, {'sorted': sorted, 'set': set, 'frozenset': frozenset}))]
def verify(d, res):
    bad = []
    try:
        got = solve(d)
        if isinstance(res, list) and isinstance(got, list) and d['kind'] in ('cnt', 'least') :
            if res != got: bad.append(('res', res, got))
        elif d['kind'] == 'rel' and isinstance(d['ask'], list):
            if not all(same(r, g) for r, g in zip(res, got)): bad.append(('res', res, got))
        elif not same(res, got): bad.append(('res', res, got))
        bad += [('chk', c) for c in extra_checks(d)]
    except Exception as e:
        bad.append(('ERROR', repr(e)))
    return bad
def clean(s): return re.sub(r'<[a-zA-Z/][^>]*>', '', str(s)).replace('&amp;', '&')
def indian(n):
    s = str(abs(n)); r = s[-3:]; h = s[:-3]
    while len(h) > 2: r = h[-2:] + ',' + r; h = h[:-2]
    return ('−' if n < 0 else '') + (h + ',' + r if h else r)
def text_bad(d, q):
    """the numbers in the machine form must be the numbers printed in the question"""
    Q = clean(q)
    if d['kind'] == 'cnt':
        U = dict(d['facts']).get('U')
        pc = lambda v: U and f'{round(v * 100 / U)}%' in Q and abs(v * 100 / U - round(v * 100 / U)) < 1e-9
        miss = [v for e, v in d['facts'] if indian(v) not in Q and str(v) not in Q and f'{v}%' not in Q and not (e == 'U' and v == 100 and '%' in Q) and not pc(v)]
        if d['k'] == 3 and any(e == 'A∪B∪C' for e, v in d['facts']) and 'at least one' not in Q.lower() and 'everyone' not in Q.lower(): miss.append('at least one?')
        return miss or None
    if d['kind'] == 'roster' and d.get('pairs'): return [p for p in d['pairs'] if f'{p[0]} {p[1]}' not in Q] or None
    if d['kind'] == 'word':
        if '{' in Q: return None
        miss = [v for v in d['reg'] if str(v) not in Q and indian(v) not in Q]
        if len(miss) == 1 and (str(sum(d['reg'])) in Q or indian(sum(d['reg'])) in Q): return None
        return miss or None
    if d['kind'] == 'ops':
        return [c for c in 'ABC'[:d['k']] if d['S'][c] and not all(el(x) in Q for x in d['S'][c]) and not d.get('nm')] or None
    return None

# ---------- 8. typed answers: built here from the Python answer, in a shuffled order ----------
SYLW = {'A': 'only I', 'B': 'only II', 'C': 'either I or II', 'D': 'neither', 'E': 'both'}
def typed_of(d, got, part=None):
    k = d['kind']
    if part is not None: got = got[part]
    if k in ('ar',) or (k == 'py' and isinstance(got, str)) or (k == 'neg'): return None
    if k == 'syl': return random.choice([SYLW[got], got.lower(), '(' + got.lower() + ')'])
    if k == 'q2': return {'must': 'must be true', 'can': 'can be true', 'cannot': 'cannot be true'}[got]
    if isinstance(got, bool): return ('true' if got else 'false') if k == 'tv' else ('yes' if got else 'no')
    if isinstance(got, int): return str(got)
    if isinstance(got, list):
        L = list(got); random.shuffle(L)
        if L and isinstance(L[0], tuple): return '{' + ', '.join(f'({el(a)}, {el(b)})' for a, b in L) + '}'
        return '{' + ', '.join(el(x) if not isinstance(x, str) else x for x in L) + '}' if L else '∅'
    return None
def wrong_of(d, got, part=None):
    k = d['kind']
    if part is not None: got = got[part]
    if k == 'syl': return SYLW[{'A': 'B', 'B': 'A', 'C': 'D', 'D': 'E', 'E': 'A'}[got]]
    if k == 'q2': return {'must': 'cannot', 'can': 'must', 'cannot': 'can'}[got]
    if isinstance(got, bool): return ('false' if got else 'true') if k == 'tv' else ('no' if got else 'yes')
    if isinstance(got, int): return str(got + 1)
    if isinstance(got, list):
        if len(got) > 1: L = got[:-1]
        else: L = got + ([('zz', 'zz')] if got and isinstance(got[0], tuple) else ['zz'])
        if L and isinstance(L[0], tuple): return '{' + ', '.join(f'({el(a)}, {el(b)})' for a, b in L) + '}'
        return '{' + ', '.join(el(x) if not isinstance(x, str) else x for x in L) + '}' if L else '{zz}'
    return None

ITEMS = ['LG_ITEMS', 'PW_ITEMS', 'OP_ITEMS', 'LW_ITEMS', 'C2_ITEMS', 'C3_ITEMS', 'PR_ITEMS', 'RL_ITEMS', 'WD_ITEMS', 'IF_ITEMS', 'QN_ITEMS', 'SY_ITEMS']
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(200)
        pg.evaluate('Object.entries(PLAY).forEach(([id, P]) => { if (!document.getElementById("pl-" + id)) return; P.on = false; P.t = 0.62; P.frame(0.62); })')
        pg.screenshot(path=str(SHOTS / f'{t}.png'), full_page=True)
    ui, claim_probs, text_probs = [], [], []
    # 8a. every dropdown example
    items = pg.evaluate('() => [' + ', '.join(f'["{n}", {n}]' for n in ITEMS) + '''].flatMap(([n, f]) => f().map(it => ({n, t: it.t, tag: it.tag, d: it.d, res: it.res, q: it.q, steps: it.steps, biz: it.biz || ''})))''')
    for it in items:
        bad = verify(it['d'], it['res'])
        if bad: claim_probs.append((it['n'], it['t'], bad))
        tb = text_bad(it['d'], it['q'])
        if tb: text_probs.append((it['n'], it['t'], tb))
        if not re.match(r'\s*Answer:', clean(it['steps'][-1])): ui.append(('last step is not an Answer', it['t']))
        if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce item without its meaning', it['t']))
        if re.search(r'undefined|NaN|Infinity|\[object', it['q'] + ''.join(it['steps'])): ui.append(('bad text', it['t']))
    tags = {}
    for it in items: tags[it['tag']] = tags.get(it['tag'], 0) + 1
    per = {}
    for it in items: per[it['n']] = per.get(it['n'], 0) + 1
    print('dropdown examples', len(items), tags, per)
    # 8b. exam questions: answer from d, typed answer built here, wrong answer built here
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    exf = pg.evaluate('EXF.map(e => { const t = e.tpl(); return {id: e.id, d: e.d, res: e.res, part: e.part ?? null, q: e.q, ans: isNaN(t.ans) ? null : t.ans, ansText: String(t.ansText), steps: t.steps}; })')
    typed_special = {'x6': 'd', 'x10': 'a', 'x13': 'b', 'x25': 'a', 'x26': 'c', 'x29': 'd', 'x33': 'a', 'x35': '(b)', 'x39': 'b', 'x23': 'x = 5, y = 3'}
    wrong_special = {'x6': 'a', 'x10': 'b', 'x13': 'a', 'x25': 'b', 'x26': 'd', 'x29': 'c', 'x33': 'b', 'x35': 'c', 'x39': 'a', 'x23': '3, 5'}
    mism, fails, wacc, typed = {}, [], [], {}
    for e in exf:
        bad = verify(e['d'], e['res'])
        if bad: claim_probs.append(('EXF', e['id'], bad))
        tb = text_bad(e['d'], e['q'])
        if tb: text_probs.append(('EXF', e['id'], tb))
        got = solve(e['d']); p = e['part']
        val = got[p] if p is not None else got
        if e['ans'] is not None and e['ans'] != val: mism[e['id']] = (e['ans'], val)
        if not re.match(r'\s*Answer:', clean(e['steps'][-1])): ui.append(('exam last step', e['id']))
        typed[e['id']] = (typed_special.get(e['id']) or typed_of(e['d'], got, p), wrong_special.get(e['id']) or wrong_of(e['d'], got, p))
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k, (v, w) in typed.items():
        if v is None: fails.append((k, 'NO TYPED')); continue
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append((k, v, fb[:60]))
        if w is not None and chk(k, w).startswith('✓'): wacc.append((k, w))
    alt = [('x1', '{29, 23, 19, 17, 13, 11}'), ('x1', '11,13,17,19,23,29'), ('x3', '{chitra, arun}'), ('x7', '{5, 3, 1}'), ('x24', '512'), ('x36', 'No'), ('x34', 'False'),
           ('x37', 'must'), ('x38', 'cannot'), ('x41', 'c'), ('x41', 'either'), ('x43', '(a) only I follows'), ('x43', 'only I'), ('x22', '{(3, b), (1, b), (2, a)}'), ('x22', '{(1,b),(2,a),(3,b)}')]
    for k, v in alt:
        if not chk(k, v).startswith('✓'): fails.append(('alt', k, v))
    for k, v in [('x1', '{11, 13, 17, 19, 23}'), ('x3', '{Arun, Chitra, Dinesh}'), ('x22', '{(1, b), (2, a)}'), ('x37', 'can'), ('x41', 'd'), ('x12', 'no'), ('x43', '(b) only II follows')]:
        if chk(k, v).startswith('✓'): wacc.append((k, v))
    print('exam questions', len(exf), 'mismatches', mism)
    print('check fails', fails)
    print('wrong accepted', wacc)
    for k in ['ops', 'count3', 'syll']: pg.click(f'[data-gen="{k}"]')
    if pg.eval_on_selector_all('#genBox .excard', 'e => e.length') != 3: ui.append('random problems not added')
    # 8c. drills: 150 per topic; claim re-checked, typed answer (built here) accepted, wrong answer rejected
    gen = pg.evaluate('''() => { window.__G = []; return Object.keys(FND.drills).flatMap(k => Array.from({length: 150}, () => { const g = drillNext(k); __G.push(g);
        return {i: __G.length - 1, k, d: g.d, res: g.res, part: g.part ?? null, q: g.q, ans: isNaN(g.ans) ? null : g.ans, ansText: String(g.ansText || '').replace(/<[^>]+>/g, ''),
                nSteps: (g.steps || []).length, last: String((g.steps || []).slice(-1)[0] || ''), bads: /undefined|NaN|Infinity|null|\\[object/.test(g.q + g.ansText + (g.steps || []).join(''))}; })); }''')
    probs, counts, tests = [], {}, []
    for g in gen:
        counts[g['k']] = counts.get(g['k'], 0) + 1
        if g['bads']: probs.append(('bad text', g['k'], clean(g['q'])[:90]))
        if g['nSteps'] < 2 or 'Answer:' not in clean(g['last']): probs.append(('steps', g['k'], g['nSteps']))
        bad = verify(g['d'], g['res'])
        if bad: probs.append(('CLAIM', g['k'], clean(g['q'])[:90], bad))
        tb = text_bad(g['d'], g['q'])
        if tb: probs.append(('TEXT', g['k'], clean(g['q'])[:90], tb))
        got = solve(g['d']); p = g['part']; val = got[p] if p is not None else got
        if g['ans'] is not None and g['ans'] != val: probs.append(('KEY', g['k'], g['ans'], val))
        if g['d']['kind'] == 'py' and isinstance(got, list): t, w = ', '.join(str(x) for x in got[0]), ', '.join(str(x + 1) for x in got[0])
        else: t, w = typed_of(g['d'], got, p), wrong_of(g['d'], got, p)
        tests.append((g['i'], t, w, g['ansText']))
    res = pg.evaluate('''T => T.map(([i, t, w, own]) => { const g = __G[i], c = v => g.check ? g.check(v) : checkNum(v, g.ans, g.tol);
        return [c(t), w == null ? 'no' : c(w), c(own)]; })''', [list(x) for x in tests])
    for (i, t, w, own), (rt, rw, ro), g in zip(tests, res, gen):
        if rt not in ('ok', 'close'): probs.append(('typed rejected', g['k'], clean(g['q'])[:70], t, rt))
        if rw in ('ok', 'close'): probs.append(('wrong accepted', g['k'], clean(g['q'])[:70], w))
        if ro not in ('ok', 'close'): probs.append(('printed answer rejected', g['k'], own))
    print('generated', len(gen), counts)
    print('claim problems', claim_probs)
    print('text problems', text_probs)
    print('generator problems', probs[:12], len(probs))
    # 8d. example browser, animations, the shade game and the law tester
    pg.click('#tabs [data-tab="ops"]'); pg.wait_for_timeout(200)
    n0 = pg.evaluate('xbItems("op").length')
    pg.select_option('[data-xb="op"] select', '5'); pg.wait_for_timeout(100)
    if 'TRIGONOMETRY' not in pg.inner_text('[data-xb="op"] .xb-q'): ui.append('dropdown did not load example 6')
    pg.click('[data-xb="op"] [data-xb-step]')
    if pg.inner_text('[data-xb="op"] .xb-n').split(' ')[0] != '1': ui.append('reveal next step')
    pg.click('[data-xb="op"] [data-xb-all]')
    nsh = pg.inner_text('[data-xb="op"] .xb-n').split(' ')
    if nsh[0] != nsh[2]: ui.append('show full solution')
    pg.click('[data-xb="op"] [data-xb-gen]')
    if pg.evaluate('xbItems("op").length') != n0 + 5: ui.append('+5 new examples')
    pg.select_option('[data-xb="op"] select', '0'); pg.wait_for_timeout(100)
    pg.evaluate('PLAY.op.t = 0'); pg.click('[data-play="op"]'); pg.wait_for_timeout(900)
    if not (0 < pg.evaluate('PLAY.op.t') <= 1): ui.append('play did not advance')
    pg.evaluate('PLAY.op.on = false; PLAY.op.frame(1)')
    if pg.eval_on_selector_all('#opG .vr.on', 'e => e.length') != 1 or '{1, 2}' not in pg.inner_text('#opR'): ui.append('ops scene final shading for A − (B ∪ C)')
    # shade game: shade the right regions → ✓; one wrong region → ✗
    for right in (True, False):
        pg.click('[data-sg="new"]'); k, e = pg.evaluate('[SG.k, SG.e]')
        want = sorted(regions_of(e, k)); clicks = want if right else (want[1:] if len(want) > 1 else [r for r in range(2 ** k) if r not in want][:1])
        for r in clicks: pg.evaluate('r => document.querySelector(`#sgBox .vr[data-r="${r}"]`).dispatchEvent(new MouseEvent("click", {bubbles: true}))', r)
        pg.click('[data-sg="check"]')
        fb = pg.inner_text('#sgBox .fb')
        if right != fb.startswith('✓'): ui.append(('shade game', e, clicks, fb[:40]))
    pg.click('#tabs [data-tab="laws"]'); pg.wait_for_timeout(200)
    for l, r, ok in [('(A∪B)′', "A'∩B'", True), ('(A∪B)′', 'A′∪B′', False), ('A n (B u C)', '(A n B) u (A n C)', True), ('A-(B∩C)', '(A-B)∩(A-C)', False)]:
        pg.fill('#ltL', l); pg.fill('#ltR', r); pg.click('#ltGo')
        if pg.inner_text('#ltO').startswith('✓') != ok: ui.append(('law tester', l, r))
    pg.evaluate('PLAY.lw.on = false; PLAY.lw.frame(1)')
    if 'law' not in pg.inner_text('#lwR'): ui.append('law scene verdict')
    pg.click('#tabs [data-tab="count3"]'); pg.wait_for_timeout(200); pg.evaluate('PLAY.c3.on = false; PLAY.c3.frame(1)')
    if '52' not in pg.inner_text('#c3R') or '30' not in pg.inner_text('#c3R'): ui.append('newspaper counts at the end')
    pg.click('#tabs [data-tab="syll"]'); pg.wait_for_timeout(200); pg.evaluate('PLAY.sy.on = false; PLAY.sy.frame(1)')
    if '(e)' not in pg.inner_text('#syR'): ui.append('goats verdict (e)')
    pg.select_option('[data-xb="sy"] select', '9'); pg.wait_for_timeout(100); pg.evaluate('PLAY.sy.on = false; PLAY.sy.frame(1)')
    if '(c)' not in pg.inner_text('#syR'): ui.append('pens verdict (c)')
    # 8e. readiness check, try-it, drill UI, quiz, nav ticks, bridge links
    pg.click('#tabs [data-tab="start"]'); pg.click('[data-rd="go"]')
    nready = pg.evaluate('FND.ready.length')
    if pg.evaluate('FND.ready.every(q => q.a === 0)'): ui.append('readiness answers all in first place')
    for i in range(nready):
        pg.click('[data-rk="0"]'); pg.click('[data-rn]')
    rres = pg.evaluate('store.get("fnd05:ready", null)')
    if not rres or sum(v[1] for v in rres.values()) != nready: ui.append(f'readiness result {rres}')
    pg.click('#tabs [data-tab="lang"]')
    a = pg.evaluate('FND.tries[document.querySelector("[data-try]").dataset.try].a')
    pg.click(f'[data-try] .tryo[data-k="{a}"] >> nth=0')
    if 'Yes!' not in pg.inner_text('[data-try] >> nth=0'): ui.append('try-it feedback')
    firsts = pg.evaluate('Object.values(FND.tries).map(t => t.a)')
    if firsts and all(x == 0 for x in firsts): ui.append('try-it answers all in first place')
    for i in range(6):
        g = pg.evaluate('(() => { const el = document.querySelector("[data-drill]"); return {d: el._it.d, res: el._it.res, part: el._it.part ?? null}; })()')
        t = typed_of(g['d'], solve(g['d']), g['part'])
        pg.fill('[data-drill] input', t); pg.click('[data-dr="check"]')
        if not pg.inner_text('[data-drill] .fb').startswith('✓'): ui.append(('drill typed answer', t))
        pg.click('[data-dr="next"]')
    if pg.evaluate('store.get("fnd05:drill:lang", 0)') < 5: ui.append('drill best not saved')
    if '★' not in pg.inner_text('#tabs [data-tab="lang"]'): ui.append('no star after streak 5')
    pg.click('#tabs [data-tab="quiz"]')
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    if pg.evaluate('store.get("fnd05:quizbest", null)') is None: ui.append('quiz best not saved')
    nq = pg.evaluate('QZ.bank.length'); badq = pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length) || new Set(q.opts).size !== q.opts.length).map(q => q.q)')
    if badq: ui.append(('quiz items', badq))
    badr = pg.evaluate('FND.ready.filter(q => !(q.a >= 0 && q.a < q.opts.length) || !FND.title[q.s] || new Set(q.opts).size !== q.opts.length).map(q => q.q)')
    if badr: ui.append(('ready items', badr))
    pg.click('#tabs [data-tab="bridge"]')
    links = pg.eval_on_selector_all('.bridge a.lnk', 'a => a.map(x => x.href)')
    for href in links:
        path = pathlib.Path(re.sub(r'^file:///', '', href.split('#')[0]).replace('%20', ' '))
        if not path.is_file(): ui.append('broken link ' + href)
    pg.click('.fpager .nx'); pg.wait_for_timeout(100)
    if pg.evaluate('LAB.tab') != 'ex': ui.append('pager next')
    vis = pg.evaluate('store.get("fnd05:visited", []).length')
    if vis != len(tabs): ui.append(f'visited {vis}/{len(tabs)}')
    print('quiz bank', nq, '· readiness', nready, '· bridge links', len(links), '· progress:', pg.inner_text('#prog').replace('\n', ' '))
    print('ui problems', ui)
    # 8f. phone width: every tab, every dropdown example drawn at the start, middle and end of its animation
    m = b.new_page(viewport={'width': 390, 'height': 800}); m.goto(URL); m.wait_for_timeout(400); over = []
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        w = m.evaluate('''() => { let worst = document.documentElement.scrollWidth - innerWidth;
            for (const el of $$('[data-xb]')) { const id = el.dataset.xb, n = xbItems(id).length;
              for (let i = 0; i < n; i++) { XB[id]._i = i; xbShow(el); if (PLAY[id]) { PLAY[id].on = false; for (const f of [0.3, 0.7, 1]) { PLAY[id].frame(f); worst = Math.max(worst, document.documentElement.scrollWidth - innerWidth); } } }
              XB[id]._i = 0; xbShow(el); if (PLAY[id]) { PLAY[id].on = false; PLAY[id].frame(0.62); } }
            return worst; }''')
        if w > 0: over.append((t, w))
        m.screenshot(path=str(SHOTS / f'm_{t}.png'), full_page=True)
    print('overflow 390', over)
    print('ERRORS', errs)
    b.close()
