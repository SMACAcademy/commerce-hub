"""Class XII Ch 5 lab (xii05): expected answers computed here in Python, independently of the lab's JavaScript.
Order/degree: written down by hand. Derivatives: compared with numerical derivatives of the curve. Formed equations: must hold on
random members of the family (numerical y′, y″) and have the right order. General/particular solutions: the typed relation must hold
along solution curves traced here with an independent Runge–Kutta integrator. Modelling numbers: closed forms."""
import os as _os, math, random, re
from fractions import Fraction as Fr
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii05'; _os.makedirs(SH, exist_ok=True)
nan = float('nan'); E = math.e; L = math.log; R = math.sqrt; ex = math.exp
random.seed(5)

def _sqrt(v):
    if isinstance(v, complex) or v < 0: raise ValueError
    return math.sqrt(v)
def _log(v):
    if isinstance(v, complex) or v <= 0: raise ValueError
    return math.log(v)
ENV = {'log':_log, 'sqrt':_sqrt, 'abs':abs, 'exp':math.exp, 'e':math.e}
def to_py(s):
    """our ASCII (explicit *, ^, y' y'' y1 y2, constants c k A K C) -> python source in x, y, P, Q, C, t"""
    s = s.replace("y''", 'Q').replace("y'", 'P').replace('^', '**')
    s = re.sub(r'\by2\b', 'Q', s); s = re.sub(r'\by1\b', 'P', s); s = re.sub(r'\b[ckAK]\b', 'C', s)
    return s
def rel(s):
    """relation 'L = R' (or expression) -> g(env) = L - R, nan where undefined"""
    parts = to_py(s).split('=') if '=' in s else [to_py(s), '0']
    cl, cr = (compile(p.strip(), 'r', 'eval') for p in parts)
    def g(**env):
        try:
            v = eval(cl, dict(ENV, **env)) - eval(cr, dict(ENV, **env))
            return nan if isinstance(v, complex) else float(v)
        except (ValueError, ZeroDivisionError, OverflowError): return nan
    return g
def expr(s):
    code = compile(to_py(s).strip(), 'e', 'eval')
    def f(**env):
        try:
            v = eval(code, dict(ENV, **env)); return nan if isinstance(v, complex) else float(v)
        except (ValueError, ZeroDivisionError, OverflowError): return nan
    return f
def d12(f, x):
    """y, y′, y″ by central differences with Richardson extrapolation"""
    h = 1e-3 * max(1, abs(x))
    D1 = lambda k: (f(x + k) - f(x - k)) / (2 * k); D2 = lambda k: (f(x + k) - 2 * f(x) + f(x - k)) / (k * k)
    return f(x), (4 * D1(h / 2) - D1(h)) / 3, (4 * D2(h / 2) - D2(h)) / 3
def rk4(F, x0, y0, x1, n=400):
    x, y, h, pts = x0, y0, (x1 - x0) / n, [(x0, y0)]
    for _ in range(n):
        k1 = F(x, y); k2 = F(x + h / 2, y + h * k1 / 2); k3 = F(x + h / 2, y + h * k2 / 2); k4 = F(x + h, y + h * k3)
        y += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; x += h; pts.append((x, y))
    return pts
def traj(F, x0, y0, span):
    a, b = rk4(F, x0, y0, x0 + span), rk4(F, x0, y0, x0 - span)
    return [a[i] for i in (100, 200, 300, 400)] + [b[i] for i in (100, 200, 300, 400)]
def sc(*v): return 1 + sum(abs(t) for t in v if math.isfinite(t))
def is_par(F, x0, y0, span, s):
    """relation without a constant holds at (x0, y0) and along the traced curve"""
    g = rel(s)
    return all(abs(g(x=x, y=y)) < 1e-6 * sc(x, y) for x, y in [(x0, y0)] + traj(F, x0, y0, span))
def solve_C(g, x, y):
    for c0 in (1, 0.5, 2, -1, 5, -5, 0.1, 20, -20):
        c = c0
        for _ in range(100):
            v = g(x=x, y=y, C=c); hh = 1e-6 * max(1, abs(c)); d = (g(x=x, y=y, C=c + hh) - g(x=x, y=y, C=c - hh)) / (2 * hh)
            if not (math.isfinite(v) and math.isfinite(d)) or d == 0: break
            c -= v / d
        if math.isfinite(g(x=x, y=y, C=c)) and abs(g(x=x, y=y, C=c)) < 1e-10 * sc(c): return c
    return nan
def is_gen(F, starts, span, s):
    """relation with one constant: each traced curve lies on it for one C, and the C differ between curves"""
    g = rel(s); Cs = []
    for x0, y0 in starts:
        C = solve_C(g, x0, y0)
        if not math.isfinite(C): return False
        if not all(abs(g(x=x, y=y, C=C)) < 1e-6 * sc(x, y, C) for x, y in traj(F, x0, y0, span)): return False
        Cs.append(C)
    return max(Cs) - min(Cs) > 1e-6 * sc(Cs[0])
def holds_on(fam, s, order, xr, nk=2, tries=12):
    """formed equation: holds on random members y(x; K) (numerical y′, y″), fails off the family, order = presence of y″"""
    g = rel(s); ok = 0
    for _ in range(tries):
        K = [random.uniform(0.6, 2.5) * random.choice((-1, 1)) for _ in range(nk)]
        x = random.uniform(*xr); y, P, Q = d12(lambda t: fam(t, K), x)
        if not all(map(math.isfinite, (y, P, Q))): continue
        v = g(x=x, y=y, P=P, Q=Q)
        if not math.isfinite(v) or abs(v) > 1e-5 * sc(x, y, P, Q, y * P, y * Q, P * P): return False
        if abs(g(x=x, y=y, P=P + 0.4, Q=Q - 0.3)) < 1e-4: return False
        ok += 1
    return ok >= 6 and (('Q' in to_py(s)) == (order == 2))
def deriv_ok(sample, s, k, n=10):
    """typed derivative expression (in x, y, P, params) equals the numerical k-th derivative of the sampled curve"""
    f = expr(s); good = 0
    for _ in range(60):
        smp = sample()
        if smp is None: continue
        fy, x, env = smp
        y, P, Q = d12(fy, x); want = (P, Q)[k - 1]
        if not all(map(math.isfinite, (y, P, Q))) or abs(want) > 1e6: continue
        got = f(x=x, y=y, P=P, **env)
        if not math.isfinite(got) or abs(got - want) > 1e-5 * sc(want): return False
        good += 1
        if good >= 8: break
    return good >= 5
U = random.uniform; sg = lambda: random.choice((-1, 1))
def implicit(G, x, y0, lo, hi):
    """y on the curve G(x, y) = G(x, y0) near y0 (bisection), as a function of x"""
    c = G(x, y0)
    def fy(t):
        a, b = lo, hi; fa = G(t, a) - c
        for _ in range(200):
            m = (a + b) / 2; fm = G(t, m) - c
            if (fm > 0) == (fa > 0): a, fa = m, fm
            else: b = m
        return (a + b) / 2
    return fy

# ---------- order and degree (by hand) ----------
OD = {'o1':(1, 1), 'o2':(2, 1), 'o3':(2, 2), 'o4':(1, 1), 'o5':(1, 1), 'o6':(1, 1), 'o7':(2, 1), 'o8':(2, 1), 'o9':(3, 2), 'o10':(1, 1), 'o11':(3, 1), 'o12':(2, 1),
      'o13':(2, None), 'o14':(3, 2), 'o15':(2, 2), 'o16':(1, 2), 'o17':(2, 2), 'o18':(3, None), 'o19':(2, 1), 'o23':(2, 3), 'o24':(3, None), 'o25':(2, 2)}
# ---------- derivative answers: curve sampler (function of x, x, params) and order of derivative ----------
def s_v1():
    a, b = U(0.5, 3), U(-1.5, 1.5); return (lambda t: a * ex(b * t), U(-1, 1), {'a':a, 'b':b})
def s_v7():
    x, y = U(-1, 1), U(0.3, 2.5)
    if abs(1 - x * y) < 0.15: return None
    G = lambda u, v: u * v - L(v)
    lo, hi = (y * 0.7, y * 1.3)
    if (1 - x * y) * (1 - x * y * 0.7) < 0 or (1 - x * y) * (1 - x * y * 1.3) < 0: return None   # stay on one monotone branch of G in y
    return (implicit(G, x, y, lo, hi), x, {})
def s_v10():
    x, y = U(-2, 2), U(1.1, 3); G = lambda u, v: u * u / (2 * v * v) - L(v)
    return (implicit(G, x, y, y * 0.8, y * 1.2), x, {})
def s_v8():
    a, b, x = U(0.2, 1), U(0.2, 1), U(-0.9, 0.9); s = sg()
    return (lambda t: s * R((1 - a * t * t) / b), x, {'a':a, 'b':b})
def s_f2():
    x = U(-1.5, 5.5); s = sg(); return (lambda t: 3 + s * R(25 - (t - 2) ** 2), x, {})
DER = {
 'v1': (s_v1, "a*b^2*e^(b*x)", 2),
 'v3': (lambda: (lambda t: 1 / t - L(t), U(0.4, 3), {}), "2/x^3 + 1/x^2", 2),
 'v4': (lambda: (lambda a, s: (lambda t: s * R(4 * a * t), U(0.3, 3), {'a':a}))(U(0.5, 2), sg()), "2*a/y", 1),
 'v5': (lambda: (lambda a: (lambda t: a * ex(-t), U(-1, 1), {'a':a}))(U(-3, 3)), "-a*e^(-x)", 1),
 'v6': (lambda: (lambda t: R(1 + t * t), U(-2, 2), {}), "x/sqrt(1 + x^2)", 1),
 'v7': (s_v7, "y^2/(1 - x*y)", 1),
 'v8': (s_v8, "-a*x/(b*y)", 1),
 'v9': (lambda: (lambda a, b: (lambda t: (a + b * t) * ex(2 * t), U(-1, 1), {}))(U(-3, 3), U(-3, 3)), "4*y1 - 4*y", 2),
 'v10': (s_v10, "x*y/(x^2 + y^2)", 1),
 'v12': (lambda: (lambda A, B: (lambda t: A * t + B / t, U(0.4, 3), {'A':A, 'B':B}))(U(-3, 3), U(-3, 3)), "2*B/x^3", 2),
 'v13': (lambda: (lambda c: (lambda t: c / t, sg() * U(0.3, 3), {}))(sg() * U(0.3, 3)), "-y/x", 1),
 'f2': (s_f2, "(2 - x)/(y - 3)", 1),
}
# ---------- forming: family y(x; K), order, x range, typed equation ----------
FORM = {
 'f1': (lambda x, K: K[0] * x + K[1], 2, (-2, 2), "y'' = 0"),
 'f3': (lambda x, K: x * x / (4 * K[0]), 1, (0.3, 3), "x*y' = 2*y"),
 'f4': (lambda x, K: K[0] * ex(K[1] * x / 2), 2, (-1, 1), "y*y'' = (y')^2"),
 'f5': (lambda x, K: abs(K[1]) / abs(K[0]) * R(x * x - K[0] ** 2) * (1 if K[1] > 0 else -1), 2, (2.6, 4), "x*y*y'' + x*(y')^2 - y*y' = 0"),
 'f6': (lambda x, K: (1 if K[1] > 0 else -1) * R(x * x - K[0] ** 2), 1, (2.6, 4), "y*y' = x"),
 'f7': (lambda x, K: (1 if K[1] > 0 else -1) * R((abs(K[0]) + 1.5) ** 2 - x * x), 1, (-1, 1), "x + y*y' = 0"),
 'f8': (lambda x, K: K[0] * 2 + (1 if K[1] > 0 else -1) * R(4 * K[0] ** 2 - x * x), 1, (-1, 1), "(x^2 - y^2)*y' - 2*x*y = 0"),
 'f9': (lambda x, K: ex(2 * x) * (K[0] + K[1] * x), 2, (-1, 1), "y'' - 4*y' + 4*y = 0"),
 'f10': (lambda x, K: (1 if K[1] > 0 else -1) * R(4 * abs(K[0]) * x), 1, (0.3, 3), "2*x*y*y' - y^2 = 0"),
 'f11': (lambda x, K: (1 if K[1] > 0 else -1) * abs(K[1]) / 3 * R(9 - x * x), 2, (-1.5, 1.5), "x*(y*y2 + y1^2) = y*y1"),
 'f12': (lambda x, K: K[0] * x * x + K[1] * x, 2, (0.3, 2), "x^2*y'' - 2*x*y' + 2*y = 0"),
 'f13': (lambda x, K: K[0] * ex(3 * x) + K[1] * ex(-3 * x), 2, (-0.8, 0.8), "y'' = 9*y"),
 'f14': (lambda x, K: K[0] * ex(2 * x) + K[1] * ex(3 * x), 2, (-0.8, 0.8), "y'' - 5*y' + 6*y = 0"),
 'f15': (lambda x, K: K[0] * x, 1, (0.3, 3), "x*y' - y = 0"),
 'f16': (lambda x, K: K[0] * ex(2 * x) + K[1] * ex(-x), 2, (-1, 1), "y'' - y' - 2*y = 0"),
 'f19': (lambda x, K: K[0] * ex(-2 * x), 1, (-1, 1), "y' + 2*y = 0"),
 'f20': (lambda x, K: K[0] * x + K[0] ** 2, 1, (-2, 2), "y = x*y' + (y')^2"),
 'f21': (lambda x, K: (1 if K[1] > 0 else -1) * R(4 * abs(K[0]) * (x + 3)), 2, (0.5, 3), "y*y'' + (y')^2 = 0"),
}
# f11 above uses a fixed semi-axis 3 with b = |K1|: a, b both arbitrary is covered by the 2 random choices of b and sign; check a too:
FORM_EXTRA = [('f11', lambda x, K: abs(K[1]) / (abs(K[0]) + 2) * R((abs(K[0]) + 2) ** 2 - x * x), 2, (-1.5, 1.5), "x*(y*y2 + y1^2) = y*y1"),
              ('f5', lambda x, K: abs(K[1]) / abs(K[0]) * R(x * x - K[0] ** 2), 2, (2.6, 4), "x*y*y'' + x*(y')^2 - y*y' = 0"),
              ('f21', lambda x, K: R(4 * abs(K[0]) * (x - K[1])), 2, (2.6, 4), "y*y'' + (y')^2 = 0")]
# ---------- separable: F(x, y), then (x0, y0, span) for a particular solution or (starts, span) for a general one ----------
PAR = {
 'g1': (lambda x, y: 1 / x, 1, 0, 0.5, 'y = log(x)'),
 'g4': (lambda x, y: 2 * y, 0, 3, 0.4, 'y = 3*e^(2*x)'),
 'v2': (lambda x, y: -3 * x * x * y, 0, 5, 0.6, 'y = 5*e^(-x^3)'),
 's4': (lambda x, y: x * (2 * L(x) + 1), 2, 0, 0.5, 'y = x^2*log(x) - 4*log(2)'),
 's10': (lambda x, y: (x + 2) * (y + 2) / (x * y), 1, -1, 0.08, 'y - x + 2 = 2*log(abs(x*(y + 2)))'),
 's11': (lambda x, y: 2 * x * y / (x + 1), 2, 3, 0.5, 'y = 27*e^(2*x - 4)/(x + 1)^2'),
 's12': (lambda x, y: ex(3 * x + 4 * y), 0, 0, 0.1, 'e^(3*x)/3 + e^(-4*y)/4 = 7/12'),
 's13': (lambda x, y: x * ex(x), 0, 1, 0.5, 'y = x*e^x - e^x + 2'),
 's17': (lambda x, y: (2 * x + 1) / (3 * y * y), 0, 1, 0.4, 'y^3 = x^2 + x + 1'),
 's18': (lambda x, y: y * (1 + x) / x, 1, E, 0.4, 'y = x*e^x'),
 's19': (lambda x, y: y / (x * (x + 1)), 1, 1, 0.5, 'y = 2*x/(x + 1)'),
 's20': (lambda x, y: ex(2 * x - y), 0, 0, 0.4, '2*e^y = e^(2*x) + 1'),
 's26': (lambda x, y: -x / y, 3, 4, 0.5, 'x^2 + y^2 = 25'),
 's29': (lambda x, y: 2 * x + 1, 1, 3, 0.5, 'y = x^2 + x + 1'),
}
GEN = {
 's1': (lambda x, y: 1 - y, [(0, 2), (0.3, 4), (-0.5, 1.5)], 0.25, 'y = k*e^(-x) + 1'),
 's2': (lambda x, y: y * L(y) / x, [(1, E), (1, 2), (0.5, 3)], 0.25, 'y = e^(c*x)'),
 's3': (lambda x, y: ex(x + y) + x * x * ex(y), [(0, -1), (0, -2), (0.5, -1.5)], 0.2, 'e^x + e^(-y) + x^3/3 = C'),
 's5': (lambda x, y: (ex(x) + 1) * y, [(0, 1), (0, 2), (0.5, -0.5)], 0.25, 'log(abs(y)) = e^x + x + c'),
 's6': (lambda x, y: -y ** 5 / x ** 5, [(1, 0.8), (1.5, 1), (2, 2)], 0.2, 'x^4 + y^4 = C*x^4*y^4'),
 's7': (lambda x, y: (x + 1) / (2 - y), [(0, 0), (1, 0), (0, 4)], 0.25, 'x^2 + y^2 + 2*x - 4*y + C = 0'),
 's8': (lambda x, y: (1 / x - x) / (ex(y) - ex(-y)), [(2, 1), (0.5, 1), (2, -1)], 0.25, 'e^y + e^(-y) + x^2/2 - log(abs(x)) = c'),
 's9': (lambda x, y: -x * ex(x) * R(1 - y * y) / y, [(0.3, 0.6), (0.3, -0.7), (0.5, 0.9)], 0.15, 'x*e^x - e^x = sqrt(1 - y^2) + c'),
 's14': (lambda x, y: y * y, [(0, 1), (0, -1), (1, 0.5)], 0.25, 'y = -1/(x + c)'),
 's15': (lambda x, y: 2 * y + 3, [(0, 0), (0, 1), (0.5, -3)], 0.25, '2*y + 3 = A*e^(2*x)'),
 's16': (lambda x, y: ex(x - y), [(0, 0), (0, 1), (0.5, 2)], 0.25, 'e^y = e^x + c'),
 's21': (lambda x, y: y / x, [(1, 1), (1, -2), (2, 3)], 0.25, 'y = c*x'),
 's27': (lambda x, y: x / y, [(0, 1), (1, 2), (2, -3)], 0.25, 'y^2 - x^2 = C'),
 's28': (lambda x, y: ex(2 * x + 3 * y), [(0, -1), (0, -0.5), (0.3, -2)], 0.15, '3*e^(2*x) + 2*e^(-3*y) = C'),
 's30': (lambda x, y: y / (x + 1), [(0, 1), (1, -2), (0.5, 3)], 0.25, 'y = c*(x + 1)'),
 's31': (lambda x, y: (1 + y) / x, [(1, 1), (1, -3), (2, 0.5)], 0.25, '1 + y = c*x'),
}
# ---------- growth/decay targets y(t) (Exercise 5 Q1) ----------
FT = {'x8': (lambda t: 2 ** (t / 5), 'y = e^(0.138629*t)'), 'x9': (lambda t: 5 * ex(0.02 * t), 'y = 5*e^(0.02*t)'), 'x10': (lambda t: 100 ** ((t - 1) / 9), 'y = 100^((t - 1)/9)')}
ft_bad = [k for k, (f, s) in FT.items() if any(abs(expr(s.split('=')[1])(t=t) - f(t)) > 1e-5 * f(t) for t in range(0, 11))]
# ---------- numbers ----------
def cool(T0, A, t1, T1, Tt):                  # Newton's law: T − A = (T0 − A)e^(−kt), one reading fixes k
    k = L((T0 - A) / (T1 - A)) / t1; return L((T0 - A) / (Tt - A)) / k
def cost(x): return Fr(x) ** 3 - 4 * Fr(x) ** 2 + 10 * Fr(x) + 500    # ∫(3x² − 8x + 10) dx + fixed cost 500
kb = L(40000 / 10000) / (5 - 3)               # Ex 13: e^(2k) = 4
k45 = L(110 / 75) / 30                        # Ex 15: cake 185 °F, room 75 °F, 150 °F after 30 min
exp = {
 'g5':2, 'g6':3 - L(E), 'v11':1 + 1, 'v15':4 + 1, 's24':cost(10), 's25':cost(10) - cost(5),
 'x1':10000 / ex(3 * kb), 'x2':10000 * ex(0.04 * 10), 'x3':L(2) / 0.04, 'x4':75 + 110 * ex(-45 * k45), 'x5':L(2) / (L(2) / 5700), 'x6':L(4) / (L(2) / 5700),
 'x7':45 * 50 / ex(-L(2) / 5 * 1), 'x11':5000 * ex(0.03 * 5), 'x12':L(2) / 0.03, 'x13':L(2) / (L(5) / 10), 'x14':L(4) / 0.1, 'x15':cool(95, 21, 1, 85, 51), 'x16':cool(250, 70, 30, 150, 100),
 'x17':100 * (1 - ex(-L(2) / 1600 * 100)), 'x18':L(1 / 0.75) / (L(2) / 5700), 'x19':600 * ex(-L(2) / 3 * 6), 'x20':50 * ex(-0.004 * 90), 'x21':L(2) / 0.004,
}
exp = {k: float(v) for k, v in exp.items()}
# yes/no answers: residual of the equation on the function, by numerical derivatives
def residual(fy, de, xs=(-0.8, -0.3, 0.2, 0.7, 1.3)):
    return max(abs(de(x, *d12(fy, x))) for x in xs)
YN = {'v16': residual(lambda x: ex(-3 * x), lambda x, y, P, Q: Q + 2 * P - 3 * y) < 1e-6, 'v17': residual(lambda x: x * x, lambda x, y, P, Q: x * P - 2 * y) < 1e-6,
      'v18': residual(lambda x: ex(3 * x), lambda x, y, P, Q: Q + 2 * P - 3 * y) < 1e-6}
OPT = {'o20':'c', 'o21':'a', 'o22':'d', 'g3':'b', 'v14':'b', 'f17':'b', 'f18':'d', 's22':'a', 's23':'a'}
assert residual(lambda x: ex(-2 * x), lambda x, y, P, Q: Q - 4 * y) < 1e-6 and residual(lambda x: ex(4 * x), lambda x, y, P, Q: Q - 4 * y) > 1      # v14 (b)
assert 3 + 4 == 7                                                                                                                                   # o20 (c)
der_bad = [k for k, (smp, s, n) in DER.items() if not deriv_ok(smp, s, n)]
form_bad = [k for k, (fam, o, xr, s) in FORM.items() if not holds_on(fam, s, o, xr)] + [k for k, fam, o, xr, s in FORM_EXTRA if not holds_on(fam, s, o, xr)]
par_bad = [k for k, (F, x0, y0, sp, s) in PAR.items() if not is_par(F, x0, y0, sp, s)]
gen_bad = [k for k, (F, st, sp, s) in GEN.items() if not is_gen(F, st, sp, s)]
print('Python self-checks: derivatives', der_bad, '| formed equations', form_bad, '| particular', par_bad, '| general', gen_bad, '| y(t)', ft_bad, '| yes/no', YN)

typed = {k: (f'{o}, {d}' if d is not None else f'{o}, not defined') for k, (o, d) in OD.items()}
typed.update({k: v for k, v in OPT.items()}); typed.update({k: ('yes' if v else 'no') for k, v in YN.items()})
typed.update({'g2':'particular', 'g7':'general'})
for k, v in DER.items(): typed[k] = v[1]
for k, v in FORM.items(): typed[k] = v[3]
for k, v in PAR.items(): typed[k] = v[4]
for k, v in GEN.items(): typed[k] = v[3]
for k, v in FT.items(): typed[k] = v[1]
alt = {
 'o1':'order 1, degree 1', 'o13':'order 2, degree not defined', 'o18':'3, undefined', 'o9':'order = 3, degree = 2', 'o20':'7', 'g2':'particular solution', 'v16':'Yes', 'v18':'No, it is not',
 'v1':"y'' = ab^2 e^(bx)", 'v1b':None, 'v9':"d2y/dx2 = 4dy/dx - 4y", 'v8':'y1 = -ax/(by)', 'v13':'dy/dx = -y/x', 'v4':'2a/y', 'v6':'x/√(1 + x²)', 'v10':'xy/(x² + y²)',
 'f3':"x dy/dx = 2y", 'f3b':None, 'f4':"y y'' - (y')^2 = 0", 'f5':"xyy'' + x(y')² - yy' = 0", 'f6':"y dy/dx = x", 'f7':"x + y y' = 0", 'f8':"(x² − y²)y′ = 2xy", 'f9':"y'' - 4y' + 4y = 0",
 'f10':"y' = y/(2x)", 'f11':"xyy″ + x(y′)² − yy′ = 0", 'f13':"d2y/dx2 - 9y = 0", 'f15':"y' = y/x", 'f20':"y = xy' + y'^2",
 's1':'y = 1 + Ce^(-x)', 's2':'log y = cx', 's3':'e^x + e^-y + x³/3 = c', 's5':'y = Ae^(e^x + x)', 's6':'1/x^4 + 1/y^4 = C', 's7':'(x + 1)^2 + (y - 2)^2 = C', 's8':'e^y + e^(-y) = log|x| - x^2/2 + c',
 's9':'sqrt(1 - y^2) = xe^x - e^x + c', 's14':'x + 1/y = c', 's15':'y = Ae^(2x) - 3/2', 's16':'e^y - e^x = c', 's21':'y/x = k', 's27':'x^2 - y^2 = c', 's30':'y = A(x + 1)', 's31':'y = cx - 1',
 'g1':'y = ln x', 'g4':'y = 3e^2x', 'v2':'y = 5e^(-x³)', 's4':'y = x²log x − 4log 2', 's11':'y(x + 1)^2 = 27e^(2x - 4)', 's12':'4e^(3x) + 3e^(-4y) = 7', 's13':'y = (x - 1)e^x + 2', 's17':'y³ = x² + x + 1',
 's18':'y = xe^x', 's19':'y(x + 1) = 2x', 's20':'e^y = (e^(2x) + 1)/2', 's26':'x² + y² = 25', 's29':'y = x² + x + 1',
 'x8':'y = 2^(t/5)', 'x9':'5e^(0.02t)', 'x10':'y = 0.5995e^(0.5117t)', 'x3':'17.33 years', 'x14':'13.86', 'x18':'2365.7', 'x4':'136.93 °F', 's24':'₹1200', 'x7':'2584.57 mg',
}
alt = {k: v for k, v in alt.items() if v}
wrong = {
 'o2':'2, 4', 'o3':'2, 3', 'o6':'1, not defined', 'o13':'2, 1', 'o16':'1, 1', 'o9':'3, 3', 'o18':'3, 1', 'o11':'1, 1', 'o20':'b', 'o21':'c', 'o22':'a', 'g2':'general', 'g7':'particular', 'g3':'a',
 'v16':'no', 'v18':'yes', 'v1':'a b e^(bx)', 'v5':'a e^(-x)', 'v9':'4y1 + 4y', 'v13':'y/x', 'v8':'ax/(by)', 'f2':'(x - 2)/(y - 3)',
 'f1':"y' = 0", 'f3':"x y' = y", 'f4':"y y'' = y'", 'f6':"y y' = -x", 'f9':"y'' - 4y' - 4y = 0", 'f12':"x^2 y'' + 2x y' + 2y = 0", 'f13':"y'' = 3y", 'f15':"0 = 0", 'f16':"y'' + y' - 2y = 0", 'f20':"y = x y'",
 'f14':"y' = 2y",
 's1':'y = k e^x + 1', 's2':'y = c e^x', 's5':'log|y| = e^x + c', 's14':'y = 1/(x + c)', 's16':'e^y = e^x', 's21':'y = x', 's27':'x^2 + y^2 = C', 's28':'3e^(2x) - 2e^(-3y) = C',
 's4':'y = x^2 log x', 's10':'y - x + 2 = 2 log|x(y + 2)| + 1', 's11':'y = 3e^(2x - 4)/(x + 1)^2', 's12':'e^(3x)/3 + e^(-4y)/4 = 1/12', 's13':'y = x e^x - e^x', 's29':'y = x^2 + x + c',
 's17':'y^3 = x^2 + x', 's19':'y = x/(x + 1)', 's20':'e^y = e^(2x) + 1', 's26':'x^2 + y^2 = 5',
 'x1':'1000', 'x2':'14000', 'x5':'11400', 'x6':'5700', 'x12':'17.33', 'x14':'6.93', 'x19':'75', 'x20':'50', 'x21':'250', 'x8':'y = e^(0.2t)', 'x9':'y = 5e^(2t)', 'g6':'3', 's24':'700', 's25':'1200',
}

# ---------- generated problems, re-solved here ----------
PHI = [lambda x: x, lambda x: x * x, lambda x: 2 * x + 1, ex, lambda x: ex(2 * x), lambda x: 1 / x, lambda x: 3, lambda x: x * ex(x)]
PSI = [lambda y: y, lambda y: y * y, lambda y: 1 / y, ex, lambda y: ex(-y), lambda y: 1 / (y * y), lambda y: 1 + y]
def imul(s):
    s = to_py(s); s = re.sub(r"(\d)\s*([A-Za-z(])", r"\1*\2", s); return re.sub(r"([A-Za-z0-9)])\s+([A-Za-z(])", r"\1*\2", s)
def deA_ok(g):
    """the typed form of a generated formed equation holds on its family and has the right order"""
    p = g['p']; fy = expr(p['fy']); order = 2 if 'B' in p['fy'] else 1
    fam = lambda x, K: fy(x=x, C=K[0], B=K[1] if len(K) > 1 else 0)
    return holds_on(fam, imul(p['deA']), order, (0.4, 1.6) if p['kind'] in ('pow1', 'quad') else (-0.6, 0.6)) and holds_on(fam, re.sub(r'\bP\b', "y'", re.sub(r'\bQ\b', "y''", p['de'])), order, (0.4, 1.6) if p['kind'] in ('pow1', 'quad') else (-0.6, 0.6))
def py_gen(g):
    """re-solve a generated problem in Python from its parameters: True = agrees, None = not checked"""
    p, t = g['p'], g['t']
    if t == 'od':
        if p['kind'] == 'root':
            d = p['a'] * p['s'] if p['side'] == 'L' else p['b'] * p['r']
            return p['o'] == p['m'] and p['d'] == d and math.gcd(p['r'], p['s']) == 1 and p['n'] < p['m']
        m = max(k for k, n in p['terms']); top = [n for k, n in p['terms'] if k == m][0]
        return p['o'] == max(m, p['bad']) and p['d'] == (None if p['bad'] else top)
    if t == 'gp':
        k = p['kind']
        if k == 'count': return g['txt'] == f"{p['n']}, 0"
        if k == 'poly': want = p['y0'] - p['a'] * p['x0'] ** 2 - p['b'] * p['x0']
        elif k == 'pow': want = Fr(p['y0'], p['x0'] ** p['n'])
        elif k == 'log': want = p['y0'] - p['m']
        else: want = p['y0'] + p['b']
        return abs(float(want) - g['ans']) < 1e-9
    if t == 'ver':
        fy = expr(p['f']); de = expr(p['de'])
        res = residual(lambda x: fy(x=x), lambda x, y, P, Q: de(x=x, y=y, P=P, Q=Q), (0.3, 0.6, 0.9, 1.2) if p['kind'] in ('pow', 'euler') else (-0.6, -0.2, 0.2, 0.6))
        return (res < 1e-5) == p['yes'] and g['txt'] == ('yes' if p['yes'] else 'no')
    if t == 'form': return deA_ok(g)
    if t == 'sep':
        if p['kind'] == 'case1':
            Fx = lambda x: Fr(p['a']) * Fr(x) ** 3 / 3 + Fr(p['b']) * Fr(x) ** 2 / 2 + p['c'] * Fr(x)
            return abs(float(p['y0'] + Fx(p['x1']) - Fx(p['x0'])) - g['ans']) < 1e-9
        F = lambda x, y: PHI[p['i']](x) * PSI[p['j']](y)
        if p['kind'] == 'par': return is_par(F, p['x0'], p['y0'], 0.15, p['rel'])
        return is_gen(F, [tuple(s) for s in p['starts']], 0.15, p['rel'])
    if t == 'model':
        k = p['kind']
        if k == 'double': want = L(p['m']) / (L(2) / p['T2'])
        elif k == 'half': want = 100 * ex(-L(2) / p['H'] * p['t'])
        elif k == 'interest': want = p['P'] * ex(p['r'] / 100 * p['t'])
        else: want = cool(p['T0'], p['Am'], p['t1'], p['T1'], p['T2'])
        return abs(want - g['ans']) <= 1e-9 * max(1, abs(want))
    return None
def gen_typed(g):
    p, t = g['p'], g['t']
    if t == 'od': return f"{p['o']}, {p['d']}" if p['d'] is not None else f"{p['o']}, not defined"
    if g['ans'] is not None: return str(round(g['ans'], 6))
    return g['txt']

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Differential_Equations_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    info = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, {ans:isNaN(e.ans) ? null : e.ans, od:e.od || null, src:e.src, proof:!!e.proof}]))')
    ans = {k: v['ans'] for k, v in info.items()}; proof = [k for k, v in info.items() if v['proof']]
    bad = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    bad.update({k: (info[k]['od'], v) for k, v in OD.items() if info[k]['od'] != list(v)})
    print('examples', len(ans), '(book', sum(1 for v in info.values() if v['src'].startswith(('Book', 'Exercise'))), ') | proof cards', proof, '| mismatches', bad)
    print('not covered by exp/typed:', [k for k in ans if k not in exp and k not in typed and k not in proof])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        if k in proof: continue
        v = typed.get(k) or (str(round(ans[k], 6)) if ans[k] is not None else None)
        if v is None: fails.append((k, 'NO TYPED')); continue
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append((k, v, fb[:60]))
    for k, v in alt.items():
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append(('alt', k, v, fb[:50]))
    print('check fails', fails)
    print('wrong accepted', [(k, v) for k, v in wrong.items() if chk(k, v).startswith('✓')])
    print('steps without Answer line', pg.evaluate('Object.values(EXS).filter(e => !/^Answer:/.test(e.steps[e.steps.length - 1])).map(e => e.id)'))
    gens = pg.eval_on_selector_all('[data-gen]', 'b => b.map(x => x.dataset.gen)')
    for t in gens:
        for _ in range(40): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, p:Object.fromEntries(Object.entries(e.p || {}).filter(([k, v]) => typeof v !== "function" && k !== "fam")), ans:isNaN(e.ans) ? null : e.ans, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity', 'null', '[object')) or (g['ans'] is None and not g['chk'])]
    print('generators', len(gens), gens, 'generated', len(gen), 'bad', [(g['t'], g['q'][:70], g['txt']) for g in badg[:6]])
    for g in gen:
        try: py_gen(g)
        except Exception as er: print('PYGEN ERR', g['t'], g['p'], er); break
    gm = [(g['t'], g['p'], g['ans'], g['txt']) for g in gen if py_gen(g) is False]
    print('generator answers vs Python: mismatches', gm[:5], '| unchecked', sum(1 for g in gen if py_gen(g) is None))
    gf = []
    for g in gen:
        v = gen_typed(g); fb = chk(g['id'], v)
        if not fb.startswith('✓'): gf.append((g['t'], g['q'][:80], v, fb[:40]))
    print('generated check fails', gf[:8], len(gf))
    for g in random.sample(gen, 10): print('  ', g['t'], '|', re.sub('<[^>]+>', '', g['q'])[:100], '=>', g['txt'][:70])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), 'types', pg.evaluate('[...new Set(QZ.bank.map(q => q.type || "MCQ"))]'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'))
    pg.click('#tabs [data-tab="which"]')
    nW = pg.evaluate('WITEMS.length')
    for i in range(nW): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer', nW, 'items:', pg.inner_text('#wq')[:40].replace('\n', ' '))
    # ---------- interactive widgets ----------
    wf = []
    def last(sel): return pg.inner_text(sel).strip().split('\n')[-1]
    pg.click('#tabs [data-tab="od"]')
    for k in range(len(OD)):
        if not pg.query_selector(f'[data-odg="{k}"]'): break
        pg.click(f'[data-odg="{k}"]')
    for (n3, n2, n1, n0, xt, want) in [(0, 1, 4, 0, '', 'degree 1'), (0, 3, 5, 2, '', 'degree 3'), (2, 1, 1, 0, 'ey', 'degree 2'), (0, 2, 1, 0, 'e1', 'not defined'), (0, 0, 3, 0, 'log2', 'not defined'), (0, 0, 0, 0, 'root', 'degree 2')]:
        for i, v in zip((3, 2, 1, 0), (n3, n2, n1, n0)): pg.fill(f'#bd{i}', str(v))
        pg.select_option('#bdX', xt); pg.dispatch_event('#bdX', 'input'); t = pg.inner_text('#bdOut')
        if want.lower() not in t.lower(): wf.append(('builder', n3, n2, n1, xt, t[-60:]))
    print('  builder:', last('#bdOut'))
    right = 0
    for _ in range(12):
        q = pg.evaluate('ODQ'); pg.select_option('#drO', str(q['o'])); pg.select_option('#drD', 'nd' if q['d'] is None else str(q['d'])); pg.click('#drGo')
        if 'Right' in pg.inner_text('#drWhy'): right += 1
        pg.click('#drNext')
    print('  drill: right', right, 'of 12')
    if right != 12: wf.append(('drill', right))
    pg.click('#tabs [data-tab="gp"]')
    for k in range(4):
        pg.click(f'[data-gpk="{k}"]'); print('  gp', k, ':', last('#gpOut'))
        box = pg.eval_on_selector('#gpPlot svg', 'e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }')
        pg.mouse.click(box[0] + box[2] * 0.62, box[1] + box[3] * 0.3); t = pg.inner_text('#gpOut')
        if 'c =' not in t or 'NaN' in t: wf.append(('gp click', k, t[-80:]))
    t = pg.inner_text('#tcOut'); col = [r.split('\t')[-1] for r in t.split('\n') if r.count('\t') >= 4][1:]
    print('  two constants, last column:', col)
    if not col or any(abs(float(c.replace('−', '-'))) > 1e-9 for c in col): wf.append(('tc', col))
    pg.click('#tabs [data-tab="ver"]')
    n = pg.evaluate('VP.length')
    for k in range(n):
        pg.click(f'[data-vp="{k}"]'); t = pg.inner_text('#vpOut')
        if '✗' in t or t.count('≈ 0 ✓') < 5: wf.append(('verify preset', k, t[-80:]))
    print('  verify presets', n, 'all ≈ 0:', not any(w[0] == 'verify preset' for w in wf))
    pg.click('#myGo'); t1 = last('#myOut'); pg.fill('#myDE', "y'' - 4y' - 4y = 0"); pg.click('#myGo'); t2 = last('#myOut')
    print('  own pair:', t1[:40], '|', t2[:40])
    if not t1.startswith('✓') or not t2.startswith('✗'): wf.append(('own pair', t1, t2))
    pg.click('#tabs [data-tab="form"]')
    n = pg.evaluate('FP.length')
    for k in range(n):
        pg.click(f'[data-fp="{k}"]'); t = pg.inner_text('#fpOut')
        if t.count('≈ 0 ✓') < 4: wf.append(('form preset table', k, t[-80:]))
        pg.click('#fpGo'); t = pg.inner_text('#fpTest')
        if not t.startswith('✓'): wf.append(('form preset test', k, t[:80]))
    pg.click('[data-fp="1"]'); pg.fill('#fpIn', "x y' = y"); pg.click('#fpGo'); t = pg.inner_text('#fpTest'); print('  form wrong:', t[:90])
    if not t.startswith('✗'): wf.append(('form wrong accepted', t))
    pg.fill('#fpIn', "y'' = 0"); pg.click('#fpGo'); t = pg.inner_text('#fpTest'); print('  form wrong order:', t[:110])
    if not t.startswith('✗'): wf.append(('form order accepted', t))
    pg.click('#tabs [data-tab="sep"]')
    n = pg.evaluate('SP.length')
    for k in range(n):
        pg.click(f'[data-sp="{k}"]'); t = pg.inner_text('#spCheck')
        vals = [float(r.split('\t')[-1].replace('−', '-').replace(',', '')) for r in t.split('\n') if r.count('\t') == 2 and not r.startswith('x')]
        if len(vals) < 3 or max(vals) - min(vals) > 2e-3 * (1 + abs(vals[0])): wf.append(('slope-field invariant', k, vals))
    box = pg.eval_on_selector('#spPlot svg', 'e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }')
    pg.mouse.click(box[0] + box[2] * 0.4, box[1] + box[3] * 0.35); print('  sep click → point', pg.input_value('#spX'), pg.input_value('#spY'))
    pg.click('#tabs [data-tab="model"]')
    for k, (A, kk, want) in enumerate([(1250, L(2), 1), (10000, 0.04, L(2) / 0.04), (100, -L(2) / 5700, 5700), (2584.6, -L(2) / 5, 5)]):
        pg.click(f'[data-gr="{k}"]'); t = pg.inner_text('#grOut')
        if f'{want:.4f}'.rstrip('0').rstrip('.') not in t.replace(',', ''): wf.append(('growth', k, want, t[-150:]))
    for k, args in enumerate([(185, 75, 30, 150, 137), (95, 21, 1, 85, 51), (250, 70, 30, 150, 100)]):
        pg.click(f'[data-cl="{k}"]'); t = pg.inner_text('#clOut'); want = cool(*args)
        if f'{want:.4f}'.rstrip('0') not in t: wf.append(('cooling', k, want, t[-150:]))
        print('  cooling', k, ':', [l for l in t.split('\n') if 't = log' in l][-1][-40:], '| Python', round(want, 4))
    print('widget check fails', wf)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))

    # ===== upgrade (2026-12): example dropdowns, animations and commerce cards on every concept tab =====
    def numtxt(s):
        s = re.sub(r'<[^>]+>', ' ', s).replace('−', '-').replace(',', '')
        out = []
        for m_ in re.finditer(r'-?\d+(?:\.\d+)?(?:/\d+)?', s):
            try: out.append(float(Fr(m_.group(0))))
            except Exception: pass
        return out
    def has_num(s, v, rel=1e-3): return any(abs(u - v) <= rel * max(1, abs(v)) for u in numtxt(s))
    XTABS = ['od', 'gp', 'ver', 'form', 'sep', 'model']
    exsAns = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ansText]))')
    # new items: order/degree by hand; numbers by closed forms, each cross-checked with an independent Runge–Kutta solve of its differential equation
    NEWOD = {'nod1':(1, 1), 'nod2':(2, 2), 'nod3':(3, 2), 'nod4':(2, 2), 'nod5':(2, None)}
    def bis(g, a, b_):
        for _ in range(200):
            m_ = (a + b_) / 2
            if (g(m_) > 0) == (g(a) > 0): a = m_
            else: b_ = m_
        return (a + b_) / 2
    NEWNUM = {'ngp1':500 * E, 'ngp2':4 * 20 + 0.1 * 20 ** 2 + 300, 'ngp3':100 * 30 - 30 ** 2, 'ngp4':(4 - 1) + 2 ** 3, 'ngp5':6 / 2, 'nver1':1000 * ex(0.5),
              'nsep1':2000 * E, 'nsep2':20 - 10 * ex(-1), 'nsep3':1000 + 20 * 50 + 0.3 * 50 ** 2, 'nsep4':2 * E, 'nsep5':R(17),
              'nmodel1':50000 * ex(0.3), 'nmodel2':200000 * ex(-0.3), 'nmodel3':bis(lambda t: ex(0.05 * t) - 1.5, 0, 50), 'nmodel4':100 * bis(lambda r: ex(10 * r) - 2, 0, 1)}
    RKX = {'ngp1':(lambda x, y: 0.2 * y, 0, 500, 5), 'ngp2':(lambda x, y: 4 + 0.2 * x, 0, 300, 20), 'ngp3':(lambda x, y: 100 - 2 * x, 0, 0, 30), 'ngp4':(lambda x, y: 3 * x * x, 1, 4, 2),
           'nver1':(lambda x, y: 0.05 * y, 0, 1000, 10), 'nsep1':(lambda x, y: 0.1 * y, 0, 2000, 10), 'nsep2':(lambda x, y: 0.5 * (20 - y), 0, 10, 2), 'nsep3':(lambda x, y: 20 + 0.6 * x, 0, 1000, 50),
           'nsep4':(lambda x, y: 3 * x * x * y, 0, 2, 1), 'nsep5':(lambda x, y: 2 * x / y, 0, 3, 2), 'nmodel1':(lambda x, y: 0.06 * y, 0, 50000, 5), 'nmodel2':(lambda x, y: -0.1 * y, 0, 200000, 3)}
    rk_bad = [k_ for k_, (F_, x0_, y0_, x1_) in RKX.items() if abs(rk4(F_, x0_, y0_, x1_, 4000)[-1][1] - NEWNUM[k_]) > 1e-7 * max(1, abs(NEWNUM[k_]))]
    rk_bad += [] if abs(NEWNUM['ngp5'] * 2 - 6) < 1e-12 and abs(ex(0.05 * NEWNUM['nmodel3']) - 1.5) < 1e-9 and abs(ex(NEWNUM['nmodel4'] / 10) - 2) < 1e-9 else ['ngp5/nmodel3/nmodel4']
    NEWYN = {'nver2':residual(lambda x: 100 / x, lambda x, y, P, Q: x * P + y) < 1e-6, 'nver3':residual(lambda x: x * ex(x), lambda x, y, P, Q: Q - 2 * P + y) < 1e-6,
             'nver4':residual(lambda x: x * x + 2 * x, lambda x, y, P, Q: x * P - y - x * x) < 1e-6, 'nver5':residual(lambda x: ex(x) + 1, lambda x, y, P, Q: P - y) < 1e-6}
    assert NEWYN == {'nver2':True, 'nver3':True, 'nver4':True, 'nver5':False}
    NEWFORM = {'nform1':(lambda x, K: K[0] * ex(0.08 * x), 1, (0, 10), "y' = 0.08*y"), 'nform2':(lambda x, K: K[0] * ex(0.1 * x) + K[1], 2, (0, 20), "y'' = 0.1*y'"),
               'nform3':(lambda x, K: K[0] * x ** 3, 1, (0.4, 2), "x*y' = 3*y"), 'nform4':(lambda x, K: K[0] * ex(x) + K[1] * ex(-2 * x), 2, (-0.7, 0.7), "y'' + y' - 2*y = 0")}
    def v5(it):
        """True/False = the dropdown item agrees with Python; second value = the number its last step must show (or None)"""
        i, last = it['id'], it['last']
        if i in NEWNUM: return it['ans'] is not None and abs(it['ans'] - NEWNUM[i]) <= 1e-6 * max(1, abs(NEWNUM[i])), NEWNUM[i]
        if i in NEWOD: return it['od'] == list(NEWOD[i]), None
        if i in NEWYN: return f"<b>{'yes' if NEWYN[i] else 'no'}</b>" in last and it['txt'] == ('yes' if NEWYN[i] else 'no'), None
        if i in NEWFORM: fam_, o_, xr_, s_ = NEWFORM[i]; return holds_on(fam_, s_, o_, xr_) and holds_on(fam_, imul(it['txt']), o_, xr_), None
        if i in exp: return it['ans'] is not None and abs(it['ans'] - exp[i]) <= 1e-6 * max(1, abs(exp[i])), exp[i]
        if i in OD: return it['od'] == list(OD[i]), None
        if i in OPT: return f'({OPT[i]})' in last, None
        if i in YN: return f"<b>{'yes' if YN[i] else 'no'}</b>" in last, None
        if i in exsAns and (i in typed or i in proof): return it['txt'] == exsAns[i], None   # same card as the verified Worked-examples card
        return None, None
    GETX = '''k => xbItems('u5' + k).map(x => ({id:x.id, tag:x.tag, t:x.topic, title:x.t, p:JSON.parse(JSON.stringify(x.p || {}, (key, v) => key === 'fam' ? undefined : v)), ans:x.ans, txt:x.ansText, od:x.od, last:x.steps[x.steps.length - 1], biz:!!x.biz}))'''
    LOADX = '''k => { const id = 'u5' + k, el = document.querySelector(`[data-xb="${id}"]`), sel = el.querySelector('select'), n = xbItems(id).length, bad = [];
      for (let i = 0; i < n; i++){ sel.value = String(i); sel.dispatchEvent(new Event('change', {bubbles:true}));
        const G = document.getElementById('u5G-' + k), R = document.getElementById('u5R-' + k);
        try { for (const t of [0, 0.1, 0.25, 0.4, 0.5, 0.65, 0.8, 0.9, 1]){ PLAY[id].frame(t); if (/NaN|undefined|Infinity/.test(G.innerHTML + R.innerText)) bad.push([i, 'NaN at t = ' + t]); } } catch(e){ bad.push([i, String(e)]); continue; }
        if (!/Answer/.test(R.innerText)) bad.push([i, 'no answer at t = 1']);
        if (/No picture/.test(G.innerText)) bad.push([i, 'no picture']);
        if (k === 'ver' && /<b>(yes|no)<\\/b>/.test(xbItems(id)[i].steps.slice(-1)[0]) && /LHS (=|≠) RHS/.test(R.innerText) && (/<b>yes<\\/b>/.test(xbItems(id)[i].steps.slice(-1)[0]) !== /LHS = RHS/.test(R.innerText))) bad.push([i, 'verdict disagrees with the answer']); }
      return {n, bad}; }'''
    xp = {'count':[], 'unverified':[], 'answer':[], 'laststep':[], 'gen':[], 'load':[], 'steps':[], 'play':[], 'biz':[], 'tags':{}, 'rk4':rk_bad}
    for k in XTABS:
        pg.click(f'#tabs [data-tab="{k}"]'); pg.wait_for_timeout(200)
        nb = pg.evaluate('$$(".bizcard").length')
        if nb < 2: xp['biz'].append((k, nb))
        items = pg.evaluate(GETX, k); fixed = [x for x in items if x['tag'] != 'New']
        xp['tags'][k] = {t_: sum(1 for x in fixed if x['tag'] == t_) for t_ in ('Book', 'Commerce', 'Exam')}
        if len(fixed) < 10: xp['count'].append((k, len(fixed)))
        for it in fixed:
            ok, num = v5(it)
            if ok is None: xp['unverified'].append((k, it['id']))
            elif not ok: xp['answer'].append((k, it['id'], it['title']))
            if num is not None and not has_num(it['last'], num): xp['laststep'].append((k, it['id'], it['last'][:80]))
            if not it['last'].startswith('Answer: <b>'): xp['laststep'].append((k, it['id'], 'last step is not "Answer: <b>…"'))
            if it['tag'] == 'Commerce' and not it['biz']: xp['biz'].append((k, it['id'], 'no biz text'))
        r = pg.evaluate(LOADX, k)
        if r['bad']: xp['load'].append((k, r['bad'][:4]))
        sel = f'[data-xb="u5{k}"]'
        pg.evaluate(f'''() => {{ const s = document.querySelector('{sel} select'); s.value = '0'; s.dispatchEvent(new Event('change', {{bubbles:true}})); }}''')
        pg.click(f'{sel} [data-xb-step]'); n1 = pg.evaluate(f"$$('{sel} .xb-st li').filter(x => !x.hidden).length")
        pg.click(f'{sel} [data-xb-all]'); n2 = pg.evaluate(f"[$$('{sel} .xb-st li').filter(x => !x.hidden).length, $$('{sel} .xb-st li').length]")
        if n1 != 1 or n2[0] != n2[1]: xp['steps'].append((k, n1, n2))
        pg.click(f'[data-play="u5{k}"]')
        try: pg.wait_for_function(f'document.querySelector(\'[data-play="u5{k}"]\').textContent.includes("Replay")', timeout=9000)
        except Exception: xp['play'].append((k, 'did not reach t = 1'))
        for v_ in (0, 500, 1000):
            pg.evaluate(f'''() => {{ const s = document.querySelector('[data-scrub="u5{k}"]'); s.value = {v_}; s.dispatchEvent(new Event('input')); }}''')
            if abs(pg.evaluate(f'PLAY["u5{k}"].t') - v_ / 1000) > 1e-9: xp['play'].append((k, 'scrub', v_))
        pg.screenshot(path=f'{SH}/x_{k}.png', full_page=True)
        for _ in range(10): pg.click(f'{sel} [data-xb-gen]')
        gen_items = [x for x in pg.evaluate(GETX, k) if x['tag'] == 'New']
        for g in gen_items:
            if py_gen(g) is not True: xp['gen'].append((k, g['title'], 'Python disagrees or unchecked'))
            if any(s_ in (g['last'] + g['title']) for s_ in ('NaN', 'undefined', 'Infinity', 'null')): xp['gen'].append((k, g['title'], 'bad text'))
            if g['ans'] is not None and not has_num(g['last'], g['ans'], 5e-3): xp['gen'].append((k, g['title'], 'last step', g['last'][:60]))
        if len(gen_items) < 50: xp['gen'].append((k, 'only', len(gen_items)))
        r = pg.evaluate(LOADX, k)
        if r['bad']: xp['load'].append((k, 'generated', r['bad'][:4]))
    print('xbox items by tag', xp.pop('tags'))
    for k_, v_ in xp.items(): print('xbox', k_, v_)
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
    print('ERRORS', errs)
