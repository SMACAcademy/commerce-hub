"""Foundation lab F7 (Functions, Domain & Range): the SymPy half of the test.
testF07.py dumps every claim the lab makes (dropdown examples, generated drills, exam questions) to shotsF07/claims.json;
this script re-derives each one from the printed text with its own parser and SymPy, independently of the lab's code:
domains (denominators, even roots, logs), ranges (function_range per interval, piece by piece), inequality solution sets,
relations, evaluations, transformations, sums/products/quotients/composites and their domains, inverses, even/odd.
Needs SymPy (Anaconda's python on this machine). Prints: checked N · problems [...]."""
import json, re, sys, math
import sympy as sp
from sympy import S, Interval, FiniteSet, Union, oo
from sympy.calculus.util import function_range

class _Syms(dict):
    def __missing__(self, c): self[c] = sp.Symbol(c, real=True); return self[c]
X = _Syms({c: sp.Symbol(c, real=True) for c in 'xyqpti'})      # any letter the lab uses (r, h, w, I, s, c …)
SUPS = dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣ', '0123456789-x'))
FUNCS = {'sqrt': 'sqrt', 'abs': 'Abs', 'floor': 'floor', 'log': 'log', 'sin': 'sin', 'cos': 'cos', 'sgn': 'sign', 'cbrt': 'cbrt_'}

def clean(s):
    s = re.sub(r'<[a-zA-Z/][^>]*>', '', str(s)).replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
    return s.replace('−', '-').replace('–', '-').replace('×', '*').replace('·', '*').replace('÷', '/').replace(' ', '')

# ---------- 1. printed formula → SymPy (own grammar) ----------
def to_sym(src, v='x', ev=True):
    s = clean(src)
    s = re.sub(r'(sqrt|abs|floor|log|sin|cos|sgn|cbrt)(?!\()([a-z0-9.]+)', r'\1(\2)', s)
    s = re.sub('[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣ]+', lambda m: '^(' + ''.join(SUPS[c] for c in m.group()) + ')', s)
    while re.search(r'\|[^|]+\|', s): s = re.sub(r'\|([^|]+)\|', r'abs(\1)', s, count=1)
    s = re.sub(r'\[([^\]]+)\]', r'floor(\1)', s).replace('∛(', 'cbrt(').replace('√(', 'sqrt(')
    s = re.sub(r'√([a-zA-Z0-9.]+)', r'sqrt(\1)', s)
    out, prev = [], None
    for t in re.findall(r'\d*\.\d+|\d+|[A-Za-z]+|[-+*/^(),]', s):
        parts = [t] if (t in FUNCS or not t[0].isalpha()) else list(t)
        for u in parts:
            if u in FUNCS: kind, py = 'f', FUNCS[u]
            elif u[0].isdigit() or u[0] == '.': kind, py = 'n', u
            elif u == v: kind, py = 'n', 'V'
            elif u == 'e': kind, py = 'n', 'E'
            elif u.isalpha(): raise ValueError(f'unknown name {u} in {src}')
            elif u in '()': kind, py = u, u
            else: kind, py = 'o', '**' if u == '^' else u
            if prev in ('n', ')') and kind in ('n', 'f', '('): out.append('*')
            out.append(py); prev = kind
    code = ''.join(out)
    ns = {'V': X[v], 'sqrt': sp.sqrt, 'Abs': sp.Abs, 'floor': sp.floor, 'log': sp.log, 'sin': sp.sin, 'cos': sp.cos, 'sign': sp.sign,
          'cbrt_': lambda e: sp.real_root(e, 3), 'E': sp.E}
    code = re.sub(r'(\d*\.\d+)', lambda m: f'Rational("{m.group(1)}")', code)
    ns['Rational'] = sp.Rational
    if ev: return sp.sympify(eval(code, {'__builtins__': {}}, ns))
    with sp.evaluate(False):          # unevaluated: (4 − x)/(x − 4) keeps its denominator for the domain
        return sp.sympify(eval(code, {'__builtins__': {}}, ns))

def rel(c, v='x'):
    s = clean(c).replace('≤', '<=').replace('≥', '>=').replace('≠', '!=')
    parts = re.split(r'(<=|>=|!=|<|>|=)', s)
    ex = [to_sym(p, v) for p in parts[0::2]]; ops = parts[1::2]
    mk = {'<': sp.Lt, '<=': sp.Le, '>': sp.Gt, '>=': sp.Ge, '=': sp.Eq, '!=': sp.Ne}
    return sp.And(*[mk[o](ex[i], ex[i + 1]) for i, o in enumerate(ops)])

def solve_rel(r, v='x'):
    x = X[v]
    if isinstance(r, sp.And): return sp.Intersection(*[solve_rel(a, v) for a in r.args])
    if isinstance(r, sp.Or): return sp.Union(*[solve_rel(a, v) for a in r.args])
    if r is sp.true or r == True: return S.Reals
    if isinstance(r, sp.Ne): return sp.Complement(S.Reals, sp.solveset(sp.Eq(r.lhs, r.rhs), x, S.Reals))
    return sp.solveset(r, x, S.Reals)

def ineq_set(txt, v='x'):
    t = clean(txt)
    return sp.Union(*[sp.Intersection(*[solve_rel(rel(b, v), v) for b in a.split('and')]) for a in t.split('or')])

# ---------- 2. printed set → SymPy set ----------
def num(t):
    t = t.strip().replace(',', '') if re.fullmatch(r'-?\d{1,3}(,\d{3})+(\.\d+)?', t.strip()) else t.strip()
    if t in ('∞', 'inf', '+∞'): return oo
    if t in ('-∞', '-inf'): return -oo
    return sp.nsimplify(to_sym(t)) if re.search(r'[a-z√]', t) else sp.Rational(t)

def split_top(s, sep=','):
    out, d, cur = [], 0, ''
    for ch in s:
        if ch in '([{': d += 1
        elif ch in ')]}': d -= 1
        if ch == sep and d == 0: out.append(cur); cur = ''
        else: cur += ch
    return out + [cur]

def parse_set(txt):
    s = re.sub(r'<[a-zA-Z/][^>]*>', '', str(txt)).replace('−', '-').replace(' ', '').replace('U', '∪')
    if s in ('ℝ', 'R'): return S.Reals
    if s == 'ℤ': return S.Integers
    if s in ('∅', '{}'): return S.EmptySet
    m = re.fullmatch(r'(?:ℝ|R)-\{(.*)\}', s)
    if m: return sp.Complement(S.Reals, FiniteSet(*[num(a) for a in split_top(m.group(1))]))
    parts = split_top(s, '∪')
    if len(parts) > 1: return sp.Union(*[parse_set(p) for p in parts])
    if s.startswith('{'): return FiniteSet(*[num(a) for a in split_top(s[1:-1])])
    m = re.fullmatch(r'([\[(])(.*)([\])])', s)
    a, b = split_top(m.group(2))
    return Interval(num(a), num(b), m.group(1) == '(', m.group(3) == ')')

def same(A, B):
    try:
        d = sp.Union(sp.Complement(A, B), sp.Complement(B, A))
        if d == S.EmptySet or d.is_empty is True: return True
    except Exception:
        pass
    try:                              # endpoints SymPy left unsimplified (e.g. the range of sin(x − 2)): compare numerically
        A, B = sp.simplify(A), sp.simplify(B)
        if isinstance(A, Interval) and isinstance(B, Interval):
            return all(abs(float(a) - float(b)) < 1e-9 if a.is_finite else a == b for a, b in ((A.start, B.start), (A.end, B.end))) and (A.left_open, A.right_open) == (B.left_open, B.right_open)
    except Exception:
        pass
    return False

# ---------- 3. natural domain (own walk of the expression tree) ----------
def dom_of(e, v='x'):
    x = X[v]
    if not e.has(x): return S.Reals
    D = S.Reals
    if isinstance(e, sp.Pow):
        b, p = e.args
        D = sp.Intersection(dom_of(b, v), dom_of(p, v))
        if p.has(x): return D                                   # aˣ with a > 0
        if p.is_Rational and p.q % 2 == 0: D = sp.Intersection(D, solve_rel(sp.Ge(b.doit(), 0), v))
        if p.is_negative: D = sp.Intersection(D, solve_rel(sp.Ne(b.doit(), 0), v))
        return D
    if isinstance(e, sp.log): return sp.Intersection(dom_of(e.args[0], v), solve_rel(sp.Gt(e.args[0].doit(), 0), v))
    if isinstance(e, sp.Piecewise):
        out, used = S.EmptySet, S.EmptySet
        for ex, c in e.args:
            cs = sp.Complement(solve_rel(c, v), used); out = sp.Union(out, sp.Intersection(cs, dom_of(ex, v))); used = sp.Union(used, cs)
        return out
    for a in e.args: D = sp.Intersection(D, dom_of(a, v))
    return D

def quot_dom(f, g, v='x'):
    return sp.Intersection(dom_of(f, v), dom_of(g, v), solve_rel(sp.Ne(g, 0), v))

# ---------- 4. range on a set ----------
def intervals(D):
    if isinstance(D, sp.Union): return [p for a in D.args for p in intervals(a)]
    if isinstance(D, sp.Complement) or D == S.Reals or isinstance(D, Interval) or isinstance(D, FiniteSet): return [D]
    return [D]

def rng_of(e, D, v='x'):
    x = X[v]
    if e.is_rational_function(x): e = sp.cancel(sp.together(e))       # (4 − x)/(x − 4) → −1 (its domain was taken before)
    if e.has(sp.Abs) or e.has(sp.sign): e = sp.piecewise_fold(e.rewrite(sp.Piecewise))    # −|x| → pieces with the sign inside
    if isinstance(e, sp.Piecewise):
        out, used = S.EmptySet, S.EmptySet
        for ex, c in e.args:
            cs = sp.Complement(solve_rel(c, v), used); used = sp.Union(used, cs)
            part = sp.Intersection(cs, D)
            if part != S.EmptySet: out = sp.Union(out, rng_of(ex, part, v))
        return out
    if isinstance(D, FiniteSet): return FiniteSet(*[e.subs(x, a) for a in D])
    if not e.has(x): return FiniteSet(e)
    if e.has(sp.Piecewise):
        pf = sp.piecewise_fold(e)
        if isinstance(pf, sp.Piecewise): return rng_of(pf, D, v)
    if isinstance(D, sp.Union): return sp.Union(*[rng_of(e, a, v) for a in D.args])
    if isinstance(D, sp.Complement) and D.args[0] == S.Reals and isinstance(D.args[1], FiniteSet):
        pts = sorted(D.args[1]); pieces = [Interval.open(a, b) for a, b in zip([-oo] + pts, pts + [oo])]
        return sp.Union(*[rng_of(e, p, v) for p in pieces])
    return function_range(e, x, D)

def numeric_range_ok(e, D, C, v='x'):
    """fallback for floor/sign-type functions: every sampled output lies in C, and C's points in view are hit"""
    x = X[v]; f = sp.lambdify(x, e, 'math'); outs = []
    for i in range(-4000, 4001):
        t = i / 400 + 1e-7
        if D.contains(t) is sp.true:
            try: outs.append(f(t))
            except Exception: pass
        if D.contains(i / 400) is sp.true:
            try: outs.append(f(i / 400))
            except Exception: pass
    if not outs: return False
    if not all(C.contains(sp.nsimplify(round(y, 9))) is sp.true for y in outs): return False
    lo, hi = min(outs), max(outs)
    pts = [p for p in (C.intersect(Interval(lo, hi)) if C != S.Integers else range(math.ceil(lo), math.floor(hi) + 1))]
    if isinstance(pts, sp.Set): pts = list(pts) if isinstance(pts, FiniteSet) else []
    return all(any(abs(float(p) - y) < 1e-9 for y in outs) for p in pts)

PROBS, N = [], [0]
def bad(where, *what): PROBS.append((where,) + what)

def fun(d, key='fx'):
    v = d.get('v') or 'x'
    if d.get('pw') and key == 'fx': return sp.Piecewise(*[(to_sym(e, v), rel(c, v)) for e, c in d['pw']]), v
    return to_sym(d[key], v), v
def nat_dom(d):
    v = d.get('v') or 'x'
    if d.get('pw'): return dom_of(sp.Piecewise(*[(to_sym(e, v, False), rel(c, v)) for e, c in d['pw']]), v)
    return dom_of(to_sym(d['fx'], v, False), v)

def check_dom_rng(where, d, res, stated=None):
    e, v = fun(d)
    nat = nat_dom(d)
    D = sp.Intersection(nat, parse_set(stated)) if stated else nat
    if res.get('dom') and not same(parse_set(res['dom']), D): bad(where, 'domain', res['dom'], str(D))
    if res.get('rng'):
        C = parse_set(res['rng'])
        if e.has(sp.floor) or C == S.Integers: ok = numeric_range_ok(e, D, C, v)
        else:
            try: ok = same(C, rng_of(e, D, v))
            except Exception as ex: ok = numeric_range_ok(e, D, C, v); ok or bad(where, 'range (sympy failed: ' + str(ex)[:40] + ')')
        if not ok: bad(where, 'range', res['rng'], str(rng_of(e, D, v)) if not e.has(sp.floor) else 'numeric')
    N[0] += 1
    return e, v, D

def eq0(a, b): return sp.simplify(a - b) == 0

# ---------- 5. per section ----------
def item(n, it):
    d, r, w = it['d'] or {}, it['res'] or {}, (n, it.get('t', ''))
    if n == 'IV':
        if not same(ineq_set(d['ineq']), parse_set(d['set'])): bad(w, 'inequality', d['ineq'], d['set'], str(ineq_set(d['ineq'])))
        if r.get('set') != d['set']: bad(w, 'res.set')
        N[0] += 1; return
    if n == 'REL':
        if not d.get('A'): return
        img = {}
        for a, b in d['pairs']: img.setdefault(str(a), []).append(b)
        fn = all(len(img.get(str(a), [])) == 1 for a in d['A'])
        if 'fn' in r and r['fn'] != fn: bad(w, 'function?', r['fn'], fn)
        if r.get('rng'):
            got = sorted({str(b) for a, b in d['pairs']}); want = sorted(x.strip() for x in r['rng'].replace('−', '-').strip('{}').split(','))
            if got != want: bad(w, 'range', r['rng'], got)
        N[0] += 1; return
    if n == 'MC':
        e, v = fun(d); D = nat_dom(d)
        for a, o in zip(d['ins'], r['outs']):
            t = sp.Integer(a) if float(a) == int(a) else sp.Float(a, 30)
            y = sp.simplify(e.subs(X[v], t)); real = bool(y.is_real and y.is_finite) and D.contains(t) is not sp.false
            if o == 'undef':
                if real: bad(w, 'says undefined', a, str(y))
            elif not real or abs(float(y) - o) > 1e-9 * max(1, abs(o)): bad(w, 'value', a, o, str(y))
        N[0] += 1; return
    if n in ('DM', 'BD', 'HL', 'TR', 'SV', 'QD', 'ST', 'TF'):
        stated = d.get('dom') if n != 'BD' else None
        if n == 'TR': stated = d['start'] if d['start'] != 'ℝ' else None
        if n == 'DM':
            e, v, D = check_dom_rng(w, d, r)
            br = [parse_set(b[3]) for b in d.get('br', [])]
            if br and not same(sp.Intersection(*br) if len(br) > 1 else br[0], D): bad(w, 'breaker sets', [b[3] for b in d['br']])
            return
        if n == 'BD':
            e, v = fun(d); nat = nat_dom(d)
            if not same(parse_set(r['mdom']), nat): bad(w, 'formula domain', r['mdom'], str(nat))
            B = sp.Intersection(nat, *[solve_rel(rel(c, v), v) for c in d['conds']])
            if not same(parse_set(r['dom']), B): bad(w, 'business domain', r['dom'], str(B))
            if r.get('rng') and not same(parse_set(r['rng']), rng_of(e, B, v)): bad(w, 'range', r['rng'], str(rng_of(e, B, v)))
            N[0] += 1; return
        if n == 'TF':
            base = {'x²': 'x²', '|x|': '|x|', '√x': '√x', 'x³': 'x³', '1/x': '1/x', 'sin x': 'sin(x)', '2ˣ': '2ˣ'}[d['base']]
            x = X['x']; B = to_sym(base); u = -(x - d['h']) if d.get('flip') else x - d['h']
            want = d['a'] * B.subs(x, u) + d['k']
            if not eq0(to_sym(r['fx']), want): bad(w, 'formula', r['fx'], str(want))
            check_dom_rng(w, {'fx': r['fx']}, r); return
        if n == 'SV':
            e, v, D = check_dom_rng(w, d, r, stated)
            if d.get('xy'):
                y = X['y']; xy = to_sym(d['xy'], 'y')
                if not eq0(e.subs(X[v], xy), y): bad(w, 'solved x', d['xy'])
            return
        if n == 'QD':
            e, v, D = check_dom_rng(w, d, r, stated)
            if not eq0(e, sum(c * X[v] ** (2 - i) for i, c in enumerate(d['q']))): bad(w, 'coefficients')
            return
        if n == 'ST':
            check_dom_rng(w, d, r); return
        check_dom_rng(w, d, r, stated); return
    if n == 'CB':
        v = d.get('v') or 'x'; x = X[v]; f, g = to_sym(d['f'], v), to_sym(d['g'], v); op = d['op']
        h = {'+': f + g, '−': f - g, '×': f * g, '÷': f / g, 'fog': f.subs(x, g), 'gof': g.subs(x, f)}[op]
        if not eq0(to_sym(r['fx'], v), h): bad(w, 'combined formula', r['fx'], str(h))
        D = quot_dom(f, g, v) if op == '÷' else dom_of(f.subs(x, g), v) if op == 'fog' else dom_of(g.subs(x, f), v) if op == 'gof' else sp.Intersection(dom_of(f, v), dom_of(g, v))
        if op == 'fog': D = sp.Intersection(D, dom_of(g, v))
        if op == 'gof': D = sp.Intersection(D, dom_of(f, v))
        if not same(parse_set(r['dom']), D): bad(w, 'domain', r['dom'], str(D))
        N[0] += 1; return
    if n == 'IN':
        v = d.get('v') or 'x'; x = X[v]; f, g = to_sym(d['fx'], v), to_sym(d['inv'], v)
        if not eq0(f.subs(x, g), x): bad(w, 'f(f⁻¹(x)) ≠ x', d['inv'])
        D = parse_set(d['dom']) if d.get('dom') else dom_of(f, v)
        for t in [0.5, 1, 2, 3.5, 7]:
            if D.contains(sp.nsimplify(t)) is sp.true:
                val = sp.N(g.subs(x, f.subs(x, sp.nsimplify(t))))
                if abs(complex(val) - t) > 1e-9: bad(w, 'f⁻¹(f(x)) ≠ x at', t)
        N[0] += 1; return
    if n == 'CL':
        if d['kind'] == 'circle':
            th = sp.rad(d['deg'])
            if abs(float(sp.sin(th)) - r['sin']) > 1e-12 or abs(float(sp.cos(th)) - r['cos']) > 1e-12: bad(w, 'sin/cos')
        elif d['kind'] == 'limit':
            e, v = fun(d)
            if sp.limit(e, X[v], d['a']) != r['lim']: bad(w, 'limit')
        else:
            e, v = fun(d); x = X[v]
            if 'der' in r and sp.diff(e, x).subs(x, d['a']) != r['der']: bad(w, 'derivative')
            if 'rate' in r and (e.subs(x, d['b']) - e.subs(x, d['a'])) / (d['b'] - d['a']) != r['rate']: bad(w, 'average rate')
        N[0] += 1; return
    bad(w, 'unknown kind')

def ex_q(e):
    d, r, w = e['d'] or {}, e['res'] or {}, ('EXF', e['id'])
    if d.get('ineq'):
        if not same(ineq_set(d['ineq']), parse_set(r['set'])): bad(w, 'inequality', r['set'])
    elif d.get('A'):
        f = to_sym(d['fx']); got = FiniteSet(*[f.subs(X['x'], a) for a in d['A']])
        if not same(got, parse_set(r['rng'])): bad(w, 'range of a finite domain', r['rng'], str(got))
    elif d.get('conds'):
        item('BD', {'d': d, 'res': {'mdom': str_dom(d), 'dom': r['dom']}, 't': e['id']})
    elif d.get('inv'):
        item('IN', {'d': d, 'res': {}, 't': e['id']})
    elif r.get('kind'):
        f = to_sym(d['fx']); x = X['x']; fm = f.subs(x, -x)
        k = 'even' if eq0(fm, f) else 'odd' if eq0(fm, -f) else 'neither'
        if k != r['kind']: bad(w, 'even/odd', r['kind'], k)
    elif d.get('fx') or d.get('pw'):
        if r.get('dom') or r.get('rng'): check_dom_rng(w, d, r, d.get('dom'))
    if e.get('ans') is not None and e['id'] in EXP and abs(e['ans'] - EXP[e['id']]) > 1e-9 * max(1, abs(EXP[e['id']])): bad(w, 'answer', e['ans'], EXP[e['id']])
    N[0] += 1

def str_dom(d):
    D = nat_dom(d)
    return 'ℝ − {0}' if same(D, sp.Complement(S.Reals, FiniteSet(0))) else 'ℝ'

# exam answers computed here
G = lambda p: p * 118 / 100
EXP = {'x5': 3 * 2, 'x6': 2 ** (2 * 3), 'x11': (3 ** 2 + 1) - ((-2) ** 2 + 1), 'x13': (2 * 4 + 1) / (4 - 3), 'x41': math.floor(-2.5) + math.floor(2.5),
       'x46': (G(1000) - 100) - G(1000 - 100), 'x47': (100 * 10 - 2 * 100) - (500 + 20 * 10), 'x50': 1416 / 1.18, 'x53': (9 - 1) / (3 - 1)}

def drill(g):
    k, d, r, w = g['k'], g['d'] or {}, g['res'] or {}, ('drill ' + g['k'], clean(g['q'])[:60])
    a, txt, q = g['ans'], g['ansText'], clean(g['q'])
    def key_set(want):
        if not same(parse_set(txt), parse_set(want)): bad(w, 'key', txt, want)
    if k == 'interval': item('IV', g); key_set(d['set'])
    elif k == 'relation':
        if d.get('A'):
            item('REL', g)
            if 'rng' in r: key_set(r['rng'])
            elif (txt == 'yes') != r['fn']: bad(w, 'key yes/no')
        else:
            m, n = map(int, re.findall(r'n\([AB]\)=(\d+)', q)); want = 2 ** (m * n) if 'relations' in q else m * n
            if a != want: bad(w, 'key', a, want)
    elif k == 'evaluate':
        item('MC', g); e, v = fun(d)
        if a is not None:
            if abs(float(e.subs(X[v], d['ins'][0])) - a) > 1e-9: bad(w, 'key', a)
        else: key_set(str(FiniteSet(*[e.subs(X[v], t) for t in d['ins']])).replace('{', '{').replace('-', '−'))
    elif k == 'domain': item('DM', g); key_set(r['dom'])
    elif k == 'bizdom': item('BD', g); key_set(r['dom'])
    elif k in ('range', 'track', 'solve', 'quad'): item({'range': 'HL', 'track': 'TR', 'solve': 'SV', 'quad': 'QD'}[k], g); key_set(r['rng'])
    elif k == 'standard':
        m = re.search(r'Find\[([-−]?[\d.]+)(?:/(\d+))?\]', q)
        if m:
            num = float(m.group(1).replace('−', '-')) / (int(m.group(2)) if m.group(2) else 1)
            if a != math.floor(num): bad(w, 'floor key', a, math.floor(num))
        elif q.startswith('Findsgn'):
            if a != sum(int(math.copysign(1, int(t))) if int(t) else 0 for t in re.findall(r'sgn\((-?\d+)\)', q)): bad(w, 'sgn key', a)
        else:
            name = re.search(r'f\(x\)=(.*)\.$', q).group(1)
            fx = {'logx': 'log(x)', 'sgnx': 'sgn(x)', 'sinx': 'sin(x)', 'cosx': 'cos(x)'}.get(name, name)
            check_dom_rng(w, {'fx': fx}, r)
            key_set(r['rng'] if 'range' in q else r['dom'])
    elif k == 'transform':
        if d.get('base'):
            item('TF', g); key_set(r['dom'] if 'domain' in q.split('find')[-1] else r['rng'])
        else:
            f = to_sym(d['fx']); x = X['x']; fm = f.subs(x, -x); kd = 'even' if eq0(fm, f) else 'odd' if eq0(fm, -f) else 'neither'
            if kd != r['kind'] or txt != kd: bad(w, 'even/odd', r['kind'], kd)
    elif k == 'combine':
        item('CB', g)
        v = 'x'; x = X[v]; f, gg = to_sym(d['f']), to_sym(d['g'])
        m = re.search(r'\((fog|gof|f\+g)\)\((-?\d+)\)', q)
        if m:
            t = int(m.group(2)); want = {'fog': f.subs(x, gg.subs(x, t)), 'gof': gg.subs(x, f.subs(x, t)), 'f+g': f.subs(x, t) + gg.subs(x, t)}[m.group(1)]
            if a != want: bad(w, 'key', a, want)
        else: key_set(r['dom'])
    elif k == 'inverse':
        item('IN', g); x = X['x']; f = to_sym(d['fx'])
        m = re.search(r'f⁻¹\((-?\d+)\)', q)
        if m:
            if f.subs(x, a) != int(m.group(1)): bad(w, 'key', a)
        elif 'bill' in q:
            bill = float(re.search(r'₹([\d,.]+)', q).group(1).replace(',', ''))
            if abs(float(f.subs(x, a)) - bill) > 0.005: bad(w, 'GST key', a, bill)
        elif not eq0(to_sym(txt), to_sym(d['inv'])): bad(w, 'key', txt, d['inv'])
    else: bad(w, 'unknown drill')

if __name__ == '__main__':
    data = json.load(open(sys.argv[1], encoding='utf-8'))
    # the standard-function table on the sheet is checked too
    for n, dm, rg in data.get('stdl', []):
        fx = {'log x': 'log(x)', 'sgn x': 'sgn(x)', 'sin x': 'sin(x)', 'cos x': 'cos(x)'}.get(n, n)
        check_dom_rng(('STDL', n), {'fx': fx}, {'dom': dm, 'rng': rg})
    for it in data['items']:
        try: item(it['n'], it)
        except Exception as ex: bad((it['n'], it.get('t')), 'ERROR', repr(ex)[:120])
    for e in data['exf']:
        try: ex_q(e)
        except Exception as ex: bad(('EXF', e['id']), 'ERROR', repr(ex)[:120])
    for g in data['drills']:
        try: drill(g)
        except Exception as ex: bad(('drill ' + g['k'], clean(g['q'])[:50]), 'ERROR', repr(ex)[:120])
    missing = [e['id'] for e in data['exf'] if e.get('ans') is not None and e['id'] not in EXP]
    print('sympy checked', N[0], '· exam keys not recomputed', missing)
    print('claim problems', PROBS[:25], len(PROBS))
