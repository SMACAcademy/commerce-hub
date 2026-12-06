"""Foundation lab F3 (Coordinate Plane, Lines & Inequalities): every worked example, exam question and generated drill is
re-solved here in Python from its data d (exact fractions; lines are checked against their conditions, not re-derived the
same way; linear programmes by a big-box vertex search), and the printed answer is parsed and compared.
Prints: example problems [] · mismatches {} · check fails [] · wrong accepted [] · generator problems [] · ui problems [] · overflow · ERRORS."""
import json, math, pathlib, re, sys
from fractions import Fraction as Fr
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE.parent.parent / 'foundation-labs' / 'Coordinate_Lines_Inequalities_Lab.html'
SHOTS = HERE / 'shotsF03'; SHOTS.mkdir(exist_ok=True)
URL = FILE.as_uri()

def F(x): return None if x is None else Fr(x).limit_denominator(10 ** 6)
def P2(p): return (F(p[0]), F(p[1]))
def close(a, b, tol=1e-6): return a is not None and b is not None and abs(float(a) - float(b)) <= tol * max(1, abs(float(b)))
def text(h): return re.sub(r'<[^>]+>', '', h).replace('−', '-').replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
def bold(step): m = re.search(r'<b>(.*?)</b>', step); return text(m.group(1)) if m else ''

# ---------- line helpers (independent of the lab) ----------
def on(L, p): return L[0] * p[0] + L[1] * p[1] + L[2] == 0
def par(L, M): return L[0] * M[1] == L[1] * M[0]
def perp(L, M): return L[0] * M[0] + L[1] * M[1] == 0
def prop(L, M): return par(L, M) and L[0] * M[2] == L[2] * M[0] and L[1] * M[2] == L[2] * M[1] and any(L) and any(M)
def thru(A, B): return (B[1] - A[1], A[0] - B[0], (B[0] - A[0]) * A[1] - (B[1] - A[1]) * A[0])
def meet(L, M):
    D = L[0] * M[1] - M[0] * L[1]
    return None if D == 0 else ((L[1] * M[2] - M[1] * L[2]) / D, (M[0] * L[2] - L[0] * M[2]) / D)
def parse_eq(s, vars_):
    """'2x + 3y + 9 = 0', 'y = (3/2)x + 5/2', 'q = −6p + 3600' → (a, b, c) with a·v1 + b·v2 + c = 0"""
    s = s.replace('−', '-').replace(',', '').replace('₹', '').strip()
    if '=' not in s: return None
    l, r = s.split('=', 1)
    def val(side, x, y):
        e = side
        for v, n in ((vars_[0], x), (vars_[1], y)):
            e = re.sub(r'(?<![A-Za-z])' + re.escape(v) + r'(?![A-Za-z])', f'({n})', e)
        e = re.sub(r'(\d|\))\s*\(', r'\1*(', e)
        if re.search(r'[A-Za-z]', e): raise ValueError(e)
        e = re.sub(r'(\d+(?:\.\d+)?)', r'Fr("\1")', e)
        return eval(e, {'__builtins__': {}}, {'Fr': Fr})
    try:
        f = lambda x, y: Fr(val(l, str(x), str(y))) - Fr(val(r, str(x), str(y)))
        c = f(0, 0); return (f(1, 0) - c, f(0, 1) - c, c)
    except Exception: return None

TANS = {'0': 0, '1/√3': 1 / math.sqrt(3), '1': 1, '√3': math.sqrt(3), '−√3': -math.sqrt(3), '−1': -1, '−1/√3': -1 / math.sqrt(3)}
def where(p):
    x, y = p
    return 'origin' if x == 0 and y == 0 else 'x-axis' if y == 0 else 'y-axis' if x == 0 else ('I' if y > 0 else 'IV') if x > 0 else ('II' if y > 0 else 'III')
OPS = {'<': lambda a, b: a < b, '>': lambda a, b: a > b, '≤': lambda a, b: a <= b, '≥': lambda a, b: a >= b}
FLIP = {'<': '>', '>': '<', '≤': '≥', '≥': '≤'}
def sat(c, p): return OPS[c[2]](F(c[0]) * p[0] + F(c[1]) * p[1], F(c[3]))

def lp(d):
    """vertex search with a big box (x, y ≤ M): a box vertex in the region ⇒ unbounded; an optimum on the box ⇒ no optimum"""
    M = Fr(10 ** 7); cons = [(F(c[0]), F(c[1]), c[2], F(c[3])) for c in d['cons']] + [(1, 0, '≥', 0), (0, 1, '≥', 0)]
    box = cons + [(1, 0, '≤', M), (0, 1, '≤', M)]
    V = set()
    for i in range(len(box)):
        for j in range(i + 1, len(box)):
            X = meet((box[i][0], box[i][1], -box[i][3]), (box[j][0], box[j][1], -box[j][3]))
            if X and all(sat(c, X) for c in box): V.add(X)
    if not V: return {'status': 'empty'}
    real = [v for v in V if v[0] < M and v[1] < M]
    bounded = len(real) == len(V)
    Z = lambda p: F(d['Z'][0]) * p[0] + F(d['Z'][1]) * p[1]
    sg = 1 if d['goal'] == 'max' else -1
    best = max(V, key=lambda p: sg * Z(p))
    if best[0] >= M or best[1] >= M: return {'status': 'none', 'bounded': bounded}
    at = sorted(p for p in real if Z(p) == Z(best))
    return {'status': 'multiple' if len(at) > 1 else 'unique', 'best': Z(best), 'at': at, 'bounded': bounded, 'corners': sorted(real)}

def interval(op, v):
    return {'<': (None, v, False, False), '≤': (None, v, False, True), '>': (v, None, False, False), '≥': (v, None, True, False)}[op]

def solve(k, d):
    """expected results from d alone; returns a dict of checks name → (expected, lab key path)"""
    if k == 'pt': return {'where': [where(P2(p)) for p in d['pts']]}
    if k == 'refl':
        x, y = P2(d['P']); return {'Q': {'x': (x, -y), 'y': (-x, y), 'o': (-x, -y)}[d['over']]}
    if k == 'axk':
        c0, c1 = F(d['c'][0]), F(d['c'][1]); k_ = -c1 / c0; return {'k': k_}
    if k == 'dist':
        A, B = P2(d['A']), P2(d['B']); return {'d2': (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2}
    if k == 'tri':
        A, B, C = P2(d['A']), P2(d['B']), P2(d['C']); s = sorted([(B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2, (C[0] - B[0]) ** 2 + (C[1] - B[1]) ** 2, (A[0] - C[0]) ** 2 + (A[1] - C[1]) ** 2])
        area = A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])
        if area == 0: t = 'collinear'
        else:
            right, iso = s[0] + s[1] == s[2], s[0] == s[1] or s[1] == s[2]
            t = 'equilateral' if s[0] == s[2] else 'right isosceles' if right and iso else 'right-angled' if right else 'isosceles' if iso else 'scalene'
        return {'type': t}
    if k == 'eqd':
        A, B = P2(d['A']), P2(d['B'])
        # P on the axis with PA² = PB²: (t − a)² + b² = (t − c)² + e² is linear in t
        if d['axis'] == 'x': f = lambda t: ((t - A[0]) ** 2 + A[1] ** 2) - ((t - B[0]) ** 2 + B[1] ** 2)
        else: f = lambda t: (A[0] ** 2 + (t - A[1]) ** 2) - (B[0] ** 2 + (t - B[1]) ** 2)
        t = -f(Fr(0)) / (f(Fr(1)) - f(Fr(0))); return {'P': (t, Fr(0)) if d['axis'] == 'x' else (Fr(0), t)}
    if k == 'dk':
        A, B = d['A'], P2(d['B']); i = 0 if A[0] is None else 1; known = F(A[1 - i]) - B[1 - i]
        r2 = F(d['dist']) ** 2 - known ** 2; r = Fr(math.isqrt(r2.numerator), math.isqrt(r2.denominator)); assert r * r == r2
        return {'vals': sorted([B[i] - r, B[i] + r])}
    if k == 'near':
        S = P2(d['S']); ds = [(F(p[0]) - S[0]) ** 2 + (F(p[1]) - S[1]) ** 2 for p in d['pts']]; return {'best': ds.index(min(ds))}
    if k == 'sect':
        A, B, m, n = P2(d['A']), P2(d['B']), F(d['m']), F(d['n'])
        # walk m/(m+n) of the way from A to B
        return {'P': (A[0] + (B[0] - A[0]) * m / (m + n), A[1] + (B[1] - A[1]) * m / (m + n))}
    if k == 'mid':
        A, B = P2(d['A']), P2(d['B']); return {'P': ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)}
    if k == 'cent':
        A, B, C = P2(d['A']), P2(d['B']), P2(d['C']); return {'G': ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)}
    if k == 'ratio':
        A, B = P2(d['A']), P2(d['B'])
        if d.get('axis'):
            i = 1 if d['axis'] == 'x' else 0; t = A[i] / (A[i] - B[i])          # fraction of the way where coordinate i is 0
        else:
            Pp = P2(d['P']); i = 0 if B[0] != A[0] else 1; t = (Pp[i] - A[i]) / (B[i] - A[i])
        r = t / (1 - t); return {'mn': (r.numerator, r.denominator)}
    if k == 'midrev':
        A, M_ = P2(d['A']), P2(d['M']); return {'B': (2 * M_[0] - A[0], 2 * M_[1] - A[1])}
    if k == 'fourth':
        A, B, C = P2(d['A']), P2(d['B']), P2(d['C']); return {'D': (A[0] + C[0] - B[0], A[1] + C[1] - B[1])}
    if k == 'area':
        p = [P2(q) for q in d['pts']]; s = sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))); return {'area': abs(s) / 2}
    if k == 'colk':
        def det(kk):
            p = [tuple(kk if v is None else F(v) for v in q) for q in d['pts']]
            return (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])
        return {'k': -det(Fr(0)) / (det(Fr(1)) - det(Fr(0)))}
    if k == 'slope':
        A, B = P2(d['A']), P2(d['B']); return {'m': None if A[0] == B[0] else (B[1] - A[1]) / (B[0] - A[0])}
    if k == 'incl': return {'mf': None if d['deg'] == 90 else math.tan(math.radians(d['deg']))}
    if k == 'incl2': return {'deg': {v: kk for kk, v in {0: '0', 30: '1/√3', 45: '1', 60: '√3', 120: '−√3', 135: '−1', 150: '−1/√3'}.items()}[d['mt']]}
    if k == 'sk':
        if d.get('m') is not None: m = F(d['m'])
        else:
            L0 = thru(P2(d['par'][0] if d.get('par') else d['perp'][0]), P2(d['par'][1] if d.get('par') else d['perp'][1])); m0 = -L0[0] / L0[1]; m = m0 if d.get('par') else -1 / m0
        def g(kk):
            A = tuple(kk if v is None else F(v) for v in d['A']); B = tuple(kk if v is None else F(v) for v in d['B']); return (B[1] - A[1]) - m * (B[0] - A[0])
        return {'k': -g(Fr(0)) / (g(Fr(1)) - g(Fr(0)))}
    if k == 'colS':
        A, B, C = [P2(q) for q in d['pts']]; return {'col': (B[1] - A[1]) * (C[0] - B[0]) == (C[1] - B[1]) * (B[0] - A[0])}
    if k == 'rel':
        L1 = tuple(map(F, d['L1'])) if d.get('L1') else thru(P2(d['P1'][0]), P2(d['P1'][1]))
        L2 = tuple(map(F, d['L2'])) if d.get('L2') else thru(P2(d['P2'][0]), P2(d['P2'][1]))
        return {'rel': 'same line' if prop(L1, L2) else 'parallel' if par(L1, L2) else 'perpendicular' if perp(L1, L2) else 'neither'}
    if k == 'angle':
        m1, m2 = d['m1'], d['m2']; a = abs(math.degrees(math.atan(m1) - math.atan(m2))) % 180; return {'deg': min(a, 180 - a)}
    if k == 'pgram':
        A, B, C, D = [P2(q) for q in d['pts']]; return {'pgram': (A[0] + C[0], A[1] + C[1]) == (B[0] + D[0], B[1] + D[1])}
    if k == 'gen':
        A, B, C = map(F, d['L']); return {'m': None if B == 0 else -A / B, 'xi': None if A == 0 else -C / A, 'yi': None if B == 0 else -C / B}
    if k == 'pdist':
        A, B, C = map(F, d['L']); x, y = P2(d['P']); return {'d': abs(A * x + B * y + C) / math.sqrt(A * A + B * B)}
    if k == 'pardist':
        L1, L2 = list(map(F, d['L1'])), list(map(F, d['L2'])); f = L2[0] / L1[0]
        Q = (-L1[2] / L1[0], Fr(0)) if L1[0] else (Fr(0), -L1[2] / L1[1])            # a point on line 1, distance to line 2
        return {'d': abs(L2[0] * Q[0] + L2[1] * Q[1] + L2[2]) / math.sqrt(L2[0] ** 2 + L2[1] ** 2)}
    if k == 'meet':
        L1, L2 = tuple(map(F, d['L1'])), tuple(map(F, d['L2'])); X = meet(L1, L2)
        return {'P': X} if X else ({'same': True} if prop(L1, L2) else {'none': True})
    if k == 'bev':
        q = F(d['F']) / (F(d['p']) - F(d['v'])); return {'q': q, 'R': F(d['p']) * q}
    if k == 'eqm':
        a, b = map(F, d['S']); c, e = map(F, d['D']); p = (e - b) / (a - c); return {'p': p, 'q': a * p + b}
    if k == 'in1':
        a, b, c, e = map(F, (d['a'], d['b'], d['c'], d['e'])); kk = a - c; op = FLIP[d['op']] if kk < 0 else d['op']; v = (e - b) / kk
        dom = d.get('dom', 'R')
        if dom == 'R': return {'int': interval(op, v)}
        lo = 1 if dom == 'N' else 0 if dom == 'W' else d['lo']; hi = d.get('hi', int(v) + 3)
        return {'set': [n for n in range(lo, hi + 1) if OPS[d['op']](a * n + b, c * n + e)]}
    if k == 'dbl':
        p, q, r, lo, hi = map(F, (d['p'], d['q'], d['r'], d['lo'], d['hi']))
        # lo op1 (px + q)/r  ⇔  px op1 (lo·r − q)   and   (px + q)/r op2 hi ⇔ px op2 (hi·r − q)
        def ray(op, rhs): o = FLIP[op] if p < 0 else op; return interval(o if o in ('<', '≤') else o, rhs / p) if True else None
        r1 = interval(FLIP[d['op1']] if p > 0 else d['op1'], (lo * r - q) / p)       # x > or ≥ …  (lower end when p > 0)
        r2 = interval(d['op2'] if p > 0 else FLIP[d['op2']], (hi * r - q) / p)
        ends = [r1, r2]; lo_ = [x for x in ends if x[0] is not None][0]; hi_ = [x for x in ends if x[1] is not None][0]
        return {'int': (lo_[0], hi_[1], lo_[2], hi_[3])}
    if k == 'triq': s = sorted(map(F, d['s'])); return {'ok': s[0] + s[1] > s[2]}
    if k == 'amgm': return {'A': (F(d['a']) + F(d['b'])) / 2, 'Gf': math.sqrt(d['a'] * d['b'])}
    if k == 'cmp': return {'rel': '<' if d['v1'] < d['v2'] else '>'}
    if k == 'hp':
        c = (d['L'][0], d['L'][1], d['op'], d['L'][2]); T = (Fr(0), Fr(0)) if d['L'][2] != 0 else ((Fr(1), Fr(0)) if d['L'][0] else (Fr(0), Fr(1)))
        return {'O': sat(c, T), 'inn': [sat(c, P2(p)) for p in d.get('pts', [])]}
    if k == 'feas':
        Pp = P2(d['P']); return {'ok': all(sat(c, Pp) for c in d['cons']) and Pp[0] >= 0 and Pp[1] >= 0}
    if k == 'lp': return lp(d)
    return None

def check_line(d, r):
    """True/[] when the lab's line(s) meet the question's conditions"""
    how = d['how']; Ls = [tuple(map(F, L)) for L in (r.get('Ls') or [r['L']])]; bad = []
    P = lambda key: P2(d[key])
    def ok(cond, why):
        if not cond: bad.append(why)
    if how in ('axes', 'bisAxes', 'sum'): pass
    else: L = Ls[0]; ok(len(Ls) == 1, 'one line expected')
    if how == 'pts': ok(on(L, P('A')) and on(L, P('B')), 'through A and B')
    elif how == 'pm': ok(on(L, P('A')) and L[1] != 0 and -L[0] / L[1] == F(d['m']), 'through A with slope m')
    elif how == 'mc': ok(L[1] != 0 and -L[0] / L[1] == F(d['m']) and on(L, (Fr(0), F(d['c']))), 'slope m, intercept c')
    elif how == 'ab': ok(on(L, (F(d['a']), Fr(0))) and on(L, (Fr(0), F(d['b']))), 'intercepts')
    elif how == 'par': ok(on(L, P('A')) and par(L, tuple(map(F, d['L0']))), 'parallel through A')
    elif how == 'perp': ok(on(L, P('A')) and perp(L, tuple(map(F, d['L0']))), 'perpendicular through A')
    elif how == 'bis':
        A, B = P('A'), P('B'); ok(on(L, ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)) and perp(L, thru(A, B)), 'perpendicular bisector')
    elif how == 'perpYi': ok(on(L, (Fr(0), F(d['c']))) and perp(L, tuple(map(F, d['L0']))), 'y-intercept c, perpendicular')
    elif how == 'midInt': M_ = P('M'); ok(on(L, (2 * M_[0], Fr(0))) and on(L, (Fr(0), 2 * M_[1])), 'bisected at M')
    elif how == 'ratioInt':
        Pp, m, n = P('P'), F(d['m']), F(d['n']); a, b = -L[2] / L[0], -L[2] / L[1]; ok((n * a / (m + n), m * b / (m + n)) == Pp, 'P divides the intercepts')
    elif how == 'median': B, C = P('B'), P('C'); ok(on(L, P('A')) and on(L, ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)), 'median')
    elif how == 'alt': ok(on(L, P('A')) and perp(L, thru(P('B'), P('C'))), 'altitude')
    elif how in ('meetPerp', 'meetPar'):
        X = meet(tuple(map(F, d['L1'])), tuple(map(F, d['L2']))); L0 = tuple(map(F, d['L0'])); ok(on(L, X) and (perp(L, L0) if how == 'meetPerp' else par(L, L0)), how)
    elif how == 'midHoriz': ok(L[0] == 0 and on(L, (Fr(0), (F(d['y1']) + F(d['y2'])) / 2)), 'half-way line')
    elif how == 'axes': A = P('A'); ok(len(Ls) == 2 and any(l[0] == 0 and on(l, A) for l in Ls) and any(l[1] == 0 and on(l, A) for l in Ls), 'lines parallel to the axes')
    elif how == 'bisAxes': ok(len(Ls) == 2 and any(prop(l, (1, -1, 0)) for l in Ls) and any(prop(l, (1, 1, 0)) for l in Ls), 'y = ±x')
    elif how == 'sum':
        Pp, s = P('P'), F(d['s']); ok(len(Ls) == 2 and len({(l[0] / l[2], l[1] / l[2]) for l in Ls}) == 2, 'two different lines')
        for l in Ls: ok(on(l, Pp) and -l[2] / l[0] + -l[2] / l[1] == s, 'intercepts add to s')
    else: bad.append('unknown how ' + how)
    return bad

def compare(k, d, res, ansText):
    """problems list for one item: lab res vs independent solution, and the printed answer"""
    if k in ('ar',): return []
    if k == 'line':
        bad = check_line(d, res); vars_ = d.get('vars') or ['x', 'y']
        parts = [s for s in re.split(r';', ansText) if s.strip()]
        Ls = [tuple(map(F, L)) for L in (res.get('Ls') or [res['L']])]
        if len(parts) != len(Ls): bad.append(('printed lines', ansText))
        for s, L in zip(parts, Ls):
            q = parse_eq(s, vars_)
            if not q or not prop(q, L): bad.append(('printed equation differs', s, L))
        return bad
    e = solve(k, d)
    if e is None: return [('no solver', k)]
    bad = []
    def eq(a, b): return (a is None and b is None) or (a is not None and b is not None and close(a, b, 1e-9))
    if k == 'lp':
        if e['status'] != res['status']: return [('LP status', e['status'], res['status'])]
        if e['status'] in ('unique', 'multiple'):
            if not eq(res['best'], e['best']): bad.append(('LP best', res['best'], e['best']))
            if sorted(tuple(map(F, p)) for p in res['at']) != e['at']: bad.append(('LP at', res['at'], e['at']))
            if bool(res['bounded']) != e['bounded']: bad.append(('LP bounded', res['bounded'], e['bounded']))
        return bad
    for key, v in e.items():
        if key == 'mf': got = res.get('m')
        elif key == 'Gf': got = res.get('G')
        elif key == 'mn': got = (res.get('m'), res.get('n'))
        elif key == 'int': got = tuple(res['int'])
        else: got = res.get(key)
        if key == 'int':
            g = (None if got[0] in (None, -math.inf) or (isinstance(got[0], float) and math.isinf(got[0])) else got[0], None if got[1] in (None, math.inf) or (isinstance(got[1], float) and math.isinf(got[1])) else got[1], bool(got[2]), bool(got[3]))
            ok = eq(g[0], v[0]) and eq(g[1], v[1]) and g[2] == v[2] and g[3] == v[3]
        elif isinstance(v, (list, tuple)): ok = got is not None and len(got) == len(v) and all((eq(a, b) if not isinstance(b, (str, bool)) else a == b) for a, b in zip(got, v))
        elif isinstance(v, (bool, str)): ok = got == v
        else: ok = eq(got, v)
        if not ok: bad.append((key, got, v))
    return bad

# ---------- exam questions: expected answers worked out here ----------
exp = {'x2': 3, 'x4': 10, 'x12': 24, 'x13': 1, 'x14': 28, 'x15': 15, 'x16': 30, 'x17': 3, 'x19': 2, 'x20': 45, 'x27': 1, 'x28': 65 / 17,
       'x30': 300, 'x31': 15, 'x36': 4, 'x39': 21, 'x40': 124 / 5}
assert math.hypot(6, 8) == 10 and (5 - (-1)) == 6                                                     # x4
assert abs(1 * (6 + 5) + -4 * (-5 + 1) + -3 * (-1 - 6)) / 2 == 24                                    # x12
assert 45000 / (270 - 120) == 300 and (80 - 50) / (12 - 10) == 15                                    # x30, x31
assert max(3 * x + 2 * y for x, y in [(0, 0), (6, 0), (5, 3), (0, 8)]) == 21                          # x39
assert min(5 * x + 7 * y for x, y in [(8, 0), (8 / 5, 12 / 5), (0, 4)]) == 5 * 8 / 5 + 7 * 12 / 5    # x40
typed = {'x1': '(6, -4)', 'x3': 'x-axis', 'x5': 'right isosceles', 'x6': '(0, 5)', 'x7': '-14, 10', 'x8': '(1, 3)', 'x9': '1:2', 'x10': '(2, -1)', 'x11': '(0, 8)',
         'x18': 'a', 'x21': 'x + y - 2 = 0', 'x22': '2x + y = 5', 'x23': 'y = -3x + 9', 'x24': '4x + 3y = 24; x + y = 7', 'x25': 'C = 12w + 36', 'x26': '2/3, -3, 2',
         'x29': '20, 60', 'x32': '(2, -1)', 'x33': '{1, 2}', 'x34': '[-34/3, 22/3]', 'x35': 'd', 'x37': '(2, 1)', 'x38': 'yes', 'x41': '(a)'}
wrong = [('x1', '(6, 4)'), ('x2', '-3'), ('x3', 'y-axis'), ('x4', '14'), ('x5', 'equilateral'), ('x6', '(5, 0)'), ('x7', '14, -10'), ('x8', '(2, 1)'), ('x9', '2:1'),
         ('x12', '48'), ('x13', '-1'), ('x14', '56'), ('x16', '60'), ('x17', '9'), ('x18', 'b'), ('x19', '-2'), ('x21', 'x - y - 2 = 0'), ('x22', 'x - 2y + 5 = 0'),
         ('x23', '3x - y - 3 = 0'), ('x24', '4x + 3y = 24'), ('x25', 'C = 12w + 60'), ('x26', '-2/3, -3, 2'), ('x29', '60, 20'), ('x30', '375'), ('x32', '(-1, 2)'),
         ('x33', '{1, 2, 3}'), ('x34', '(-34/3, 22/3)'), ('x35', 'a'), ('x36', '3'), ('x37', '(1, 2)'), ('x38', 'no'), ('x39', '18'), ('x40', '28'), ('x41', 'b')]

XB = {'pl': 'plot', 'ds': 'dist', 'sc': 'sect', 'ar': 'area', 'sl': 'slope', 'pp': 'parperp', 'fm': 'forms', 'gn': 'general', 'mt': 'meet', 'iq': 'ineq1', 'hp': 'ineq2', 'lp': 'region'}
JS_ITEM = '''it => ({t: it.t, tag: it.tag, k: it.k, d: it.d, res: it.res, q: it.q, steps: it.steps, biz: it.biz || ""})'''

with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(150); pg.screenshot(path=str(SHOTS / f'{t}.png'), full_page=True)
    ui, exprobs = [], []
    # ---- worked-example dropdowns: every item re-solved, loaded and animated ----
    nfixed, ntot = 0, 0
    for pre, sec in XB.items():
        pg.click(f'#tabs [data-tab="{sec}"]'); pg.wait_for_timeout(120); e0 = len(errs)
        pg.click(f'[data-xb="{pre}"] [data-xb-gen]'); pg.wait_for_timeout(40)
        its = pg.evaluate(f'xbItems("{pre}").map({JS_ITEM})')
        tags = {}
        for i, it in enumerate(its):
            tags[it['tag']] = tags.get(it['tag'], 0) + 1; ntot += 1; nfixed += it['tag'] != 'New'
            if not it['steps'] or 'Answer:' not in it['steps'][-1]: ui.append(('last step is not an Answer', pre, it['t']))
            if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce example without its meaning', pre, it['t']))
            if re.search(r'undefined|NaN|Infinity|null|\[object', it['q'] + ''.join(it['steps']) + it['t']): ui.append(('bad text', pre, it['t']))
            p = compare(it['k'], it['d'], it['res'], bold(it['steps'][-1]))
            if p: exprobs.append((pre, it['t'], p))
            if i % 1 == 0:
                pg.select_option(f'[data-xb="{pre}"] select', str(i))
                try: pg.evaluate(f'[0, 0.17, 0.43, 0.71, 0.93, 1].forEach(t => PLAY["{pre}"].frame(t))')
                except Exception as ex: ui.append(('animation error', pre, it['t'], str(ex)[:120]))
        if len(errs) > e0: ui.append(('example errors', pre, errs[e0:e0 + 2]))
        if not tags.get('Commerce') or not tags.get('New') or not (tags.get('Book') or tags.get('Exam')) or len(its) < 10: ui.append(('example tags', pre, tags))
        if pg.evaluate('document.querySelectorAll(".bizcard").length') < 3: ui.append(('commerce cards', pre))
        pg.click(f'[data-xb="{pre}"] [data-xb-step]'); pg.click(f'[data-xb="{pre}"] [data-xb-all]')
        n = pg.inner_text(f'[data-xb="{pre}"] .xb-n'); a, rest = n.split(' / ')
        if a != rest.split(' ')[0]: ui.append(('show all steps', pre))
        pg.click(f'[data-play="{pre}"]'); pg.wait_for_timeout(700)
        if not pg.evaluate(f'PLAY["{pre}"].t > 0'): ui.append(('play did not move', pre))
    print('dropdown examples', ntot, '(fixed', nfixed, ')')
    print('example problems', exprobs[:10], len(exprobs))
    # ---- section controls ----
    def ctl(sec, js):
        pg.click(f'#tabs [data-tab="{sec}"]'); pg.wait_for_timeout(100); e0 = len(errs)
        try: pg.evaluate(js); pg.wait_for_timeout(250)
        except Exception as ex: ui.append(('control', sec, str(ex)[:120]))
        if len(errs) > e0: ui.append(('control errors', sec, errs[e0:e0 + 2]))
    fire = lambda i, v: f'(() => {{ const e = document.getElementById("{i}"); e.value = {json.dumps(v)}; e.dispatchEvent(new Event("input")); }})();'
    ctl('plot', fire('plX', '-4') + fire('plY', '3') + 'document.getElementById("plMine").click(); document.getElementById("plNew").click();')
    pg.click('#plG svg', position={'x': 300, 'y': 120}); pg.wait_for_timeout(100)
    if 'Click where' in pg.inner_text('#plMsg'): ui.append('plot game did not respond')
    ctl('dist', 'document.getElementById("dsGo").click();')
    ctl('sect', fire('scM', '3') + fire('scN', '1'))
    ctl('slope', fire('slT', '135') + fire('slT', '90') + fire('slT', '35'))
    ctl('parperp', fire('ppM', '-1.5') + 'document.getElementById("ppTurn").click();')
    ctl('forms', 'document.getElementById("fmGo").click();')
    ctl('general', 'document.getElementById("gnGo").click();')
    ctl('meet', fire('mtP', '60') + fire('mtP', '20'))
    if 'no break-even' not in pg.inner_text('#mtR'): ui.append('price below cost not explained')
    ctl('ineq1', fire('iqK', '-2') + fire('iqK', '0'))
    ctl('ineq2', 'document.getElementById("hpOp").value = "≥"; document.getElementById("hpGo").click();')
    ctl('region', fire('lpP', '40') + fire('lpQ', '80'))
    pg.wait_for_timeout(300)
    if 'hot' not in pg.inner_html('#lpR') and pg.evaluate('PLAY.lp.t') >= 1: ui.append('LP table has no best row')
    # ---- exam questions ----
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    exs = pg.evaluate('EXF.map(e => { const b = EXS[e.id]; return {id: e.id, k: e.k, d: e.d, res: e.res, ans: isNaN(b.ans) ? null : b.ans, ansText: String(b.ansText), steps: b.steps, chk: !!b.check}; })')
    mism = {}
    for e in exs:
        p = compare(e['k'], e['d'], e['res'], bold(e['steps'][-1]))
        if p: mism[e['id']] = p
        if e['id'] in exp and (e['ans'] is None or not close(e['ans'], exp[e['id']], 1e-9)): mism[e['id'] + ' ans'] = (e['ans'], exp[e['id']])
        if e['id'] not in exp and e['id'] not in typed: mism[e['id'] + ' unverified'] = 1
    print('exam questions', len(exs), 'mismatches', mism)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for e in exs:
        v = typed.get(e['id']) or (str(round(exp[e['id']], 6)) if e['id'] in exp else None)
        if v is None: fails.append((e['id'], 'NO TYPED')); continue
        fb = chk(e['id'], v)
        if not fb.startswith('✓'): fails.append((e['id'], v, fb[:60]))
    print('check fails', fails)
    print('wrong accepted', [(k, v) for k, v in wrong if chk(k, v).startswith('✓')])
    if pg.evaluate('store.get("fnd03:solved", []).length') != len(exs): ui.append('solved count')
    for k in ['plot', 'forms', 'region']: pg.click(f'[data-gen="{k}"]')
    if pg.eval_on_selector_all('#genBox .excard', 'e => e.length') != 3: ui.append('random problems not added')
    # ---- drills: 150 per drill, each re-solved; own answer accepted, a wrong one rejected ----
    gen = pg.evaluate('''() => Object.keys(FND.drills).flatMap(k => Array.from({length: 150}, () => { const g = drillNext(k);
        const own = String(g.ansText || '').replace(/<[^>]+>/g, '');
        const ok = g.check ? g.check(own) : checkNum(String(g.ans), g.ans, g.tol);
        const bad = g.check ? g.check('999') : checkNum(String(g.ans + 1 + Math.abs(g.ans)), g.ans, g.tol);
        return {sec: k, k: g.k, d: g.d, res: g.res, q: g.q, ans: isNaN(g.ans) ? null : g.ans, own, hasCheck: !!g.check, ok, bad, steps: g.steps}; }))''')
    probs, counts = [], {}
    QTY = {'dist': 'd2', 'axk': 'k', 'area': 'area', 'colk': 'k', 'slope': 'm', 'sk': 'k', 'pdist': 'd', 'pardist': 'd', 'bev': 'q', 'lp': 'best'}
    for g in gen:
        counts[g['sec']] = counts.get(g['sec'], 0) + 1
        if re.search(r'undefined|NaN|Infinity|null|\[object', g['q'] + g['own'] + ''.join(g['steps'])): probs.append(('bad text', g['sec'], text(g['q'])[:80]))
        if g['ans'] is None and not g['hasCheck']: probs.append(('no answer', g['sec'], text(g['q'])[:80]))
        if g['ok'] not in ('ok', 'close'): probs.append(('own answer rejected', g['sec'], text(g['q'])[:70], g['own']))
        if g['bad'] == 'ok': probs.append(('wrong accepted', g['sec'], text(g['q'])[:70]))
        if len(g['steps']) < 2: probs.append(('few steps', g['sec']))
        p = compare(g['k'], g['d'], g['res'], bold(g['steps'][-1]))
        if p: probs.append(('WRONG', g['sec'], text(g['q'])[:90], p))
        if g['ans'] is not None and g['k'] in QTY:
            e = solve(g['k'], g['d']); want = e[QTY[g['k']]] if g['k'] != 'lp' else e.get('best')
            if g['k'] == 'dist': want = math.sqrt(want)
            if g['k'] == 'slope' and g['sec'] == 'parperp': want = None
            if want is not None and not close(g['ans'], want, 1e-6): probs.append(('ANS', g['sec'], text(g['q'])[:80], g['ans'], float(want)))
        if g['k'] == 'incl' and g['ans'] is not None and not close(g['ans'], TANS[g['own'].replace('−', '−')] if g['own'] in TANS else g['ans']): probs.append(('incl text', g['own']))
    print('generated', len(gen), counts)
    print('generator problems', probs[:12], len(probs)); import collections; print('  by drill', dict(collections.Counter((x[0], x[1]) for x in probs)))
    # ---- readiness, try-it, drill UI, quiz, bridge ----
    pg.click('#tabs [data-tab="start"]'); pg.click('[data-rd="go"]')
    nready = pg.evaluate('FND.ready.length')
    if pg.evaluate('FND.ready.every(q => q.a === 0)'): ui.append('readiness answers all in first place')
    for i in range(nready): pg.click('[data-rk="0"]'); pg.click('[data-rn]')
    res = pg.evaluate('store.get("fnd03:ready", null)')
    if not res or sum(v[1] for v in res.values()) != nready: ui.append(f'readiness result {res}')
    pg.screenshot(path=str(SHOTS / 'ready_result.png'), full_page=True)
    pg.click('#tabs [data-tab="dist"]')
    a = pg.evaluate('FND.tries[document.querySelector("[data-try]").dataset.try].a')
    pg.click(f'[data-try] .tryo[data-k="{a}"] >> nth=0')
    if 'Yes!' not in pg.inner_text('[data-try] >> nth=0'): ui.append('try-it feedback')
    if all(x == 0 for x in pg.evaluate('Object.values(FND.tries).map(t => t.a)')): ui.append('try-it answers all in first place')
    for i in range(6):
        g = pg.evaluate('(() => { const el = document.querySelector("[data-drill]"); return {a: el._it.ans, t: String(el._it.ansText).replace(/<[^>]+>/g, ""), c: !!el._it.check}; })()')
        pg.fill('[data-drill] input', g['t'] if g['c'] else str(g['a'])); pg.click('[data-dr="check"]')
        if not pg.inner_text('[data-drill] .fb').startswith('✓'): ui.append('drill own answer ' + g['t'])
        pg.click('[data-dr="next"]')
    if pg.evaluate('store.get("fnd03:drill:dist", 0)') < 5: ui.append('drill best not saved')
    pg.click('#tabs [data-tab="quiz"]')
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    if pg.evaluate('store.get("fnd03:quizbest", null)') is None: ui.append('quiz best not saved')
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
    vis = pg.evaluate('store.get("fnd03:visited", []).length')
    if vis != len(tabs): ui.append(f'visited {vis}/{len(tabs)}')
    print('quiz bank', nq, '· readiness', nready, '· bridge links', len(links), '· progress:', pg.inner_text('#prog').replace('\n', ' '))
    print('ui problems', ui)
    m = b.new_page(viewport={'width': 390, 'height': 800}); m.goto(URL); m.wait_for_timeout(400); over = []
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(120)
        w = m.evaluate('document.documentElement.scrollWidth - innerWidth')
        if w > 0: over.append((t, w))
        m.screenshot(path=str(SHOTS / f'm_{t}.png'), full_page=True)
    print('overflow 390', over)
    print('ERRORS', errs)
    b.close()
