"""Class XII Ch 4 lab (xii04): expected answers computed here in Python, independently of the lab's JavaScript.
Indefinite integrals: the answer F written below is differentiated numerically in Python and must equal the integrand f.
Definite integrals: closed forms below are checked against a tanh-sinh quadrature of the integrand; surpluses with Fractions."""
import os as _os, math, random, cmath
from fractions import Fraction as Fr
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii04'; _os.makedirs(SH, exist_ok=True)
nan = float('nan'); E = math.e; L = math.log; R = math.sqrt

def _sqrt(v):
    if isinstance(v, complex) or v < 0: raise ValueError
    return math.sqrt(v)
def _log(v):
    if isinstance(v, complex) or v <= 0: raise ValueError
    return math.log(v)
ENV = {'log':_log, 'sqrt':_sqrt, 'abs':abs, 'exp':math.exp, 'floor':math.floor, 'e':math.e}
def pyf(s, v='x', par=None):
    """lab ASCII (x^2, log(abs(x)), sqrt, e^x) -> python function of one variable (nan where undefined)"""
    code = compile(s.replace('^', '**'), 'f', 'eval')
    def f(t):
        try:
            r = eval(code, dict(ENV, **(par or {}), **{v:t}))
            return nan if isinstance(r, complex) else float(r)
        except (ValueError, ZeroDivisionError, OverflowError): return nan
    return f
PTS = [-3.7, -2.45, -1.6, -0.55, 0.3, 0.72, 1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]
def is_anti(f, F, pts=PTS):
    """numerical F'(x) = f(x) at every sample point where both are defined (at least 3)"""
    n = 0
    for x in pts:
        h = 1e-5 * max(1, abs(x)); a, b, t = F(x + h), F(x - h), f(x)
        if not all(map(math.isfinite, (a, b, t))) or abs(t) > 1e9: continue
        d = (a - b) / (2 * h); n += 1
        if abs(d - t) > 2e-5 * (1 + abs(t)) + 1e-9 * (abs(a) + 1) / h: return False
    return n >= 3
def quad(f, a, b, brk=()):
    """tanh-sinh quadrature (copes with end-point singularities); split at the break points"""
    cuts = [a] + [c for c in brk if a < c < b] + [b]; tot = 0
    for lo, hi in zip(cuts, cuts[1:]):
        h, s = 1 / 64, 0.0
        for k in range(-260, 261):
            t = k * h; u = math.pi / 2 * math.sinh(t)
            if abs(u) > 350: continue
            xx = math.tanh(u); w = math.pi / 2 * math.cosh(t) / math.cosh(u) ** 2
            x = (lo + hi) / 2 + (hi - lo) / 2 * xx
            if w < 1e-300 or x <= lo or x >= hi: continue
            y = f(x)
            if math.isfinite(y): s += w * y
        tot += s * h * (hi - lo) / 2
    return tot
def simpson(f, a, b, n=20000):
    hh = (b - a) / n; s = f(a) + f(b)
    for i in range(1, n): s += (4 if i % 2 else 2) * f(a + i * hh)
    return s * hh / 3

# ---------- indefinite integrals: integrand f and an antiderivative F (typed into the lab as is) ----------
IND = {
 'e1a': dict(f='(x+3)*(x+2)', F='x^3/3 + 5*x^2/2 + 6*x'),
 'e1b': dict(f='(x^3+1)/x^2', F='x^2/2 - 1/x'),
 'e1c': dict(f='(sqrt(x)+1/sqrt(x))^2', F='x^2/2 + 2*x + log(abs(x))'),
 'e1d': dict(f='1/(sqrt(x+a)+sqrt(x+b))', F='2/(3*(a-b))*((x+a)^(3/2) - (x+b)^(3/2))', par={'a': 3, 'b': 1}),
 'q1i': dict(f='(x^2+1)*(x-2)', F='x^4/4 - 2*x^3/3 + x^2/2 - 2*x'),
 'q1ii': dict(f='(x+1/x)^2', F='x^3/3 + 2*x - 1/x'),
 'q1iii': dict(f='(x^3+x^2+x+1)/(x+1)', F='x^3/3 + x'),
 'q1iv': dict(f='sqrt(3*x+5)', F='2*(3*x+5)^(3/2)/9'),
 'q1v': dict(f='(x^2+1/x^2)*(x^2-1/x^2)', F='x^5/5 + 1/(3*x^3)'),
 'q1vi': dict(f='1/(sqrt(x+4)-sqrt(x-3))', F='2/21*((x+4)^(3/2) + (x-3)^(3/2))'),
 'm3': dict(f='(a^x+b^x)^2/(a^x*b^x)', F='((a/b)^x - (b/a)^x)/(log(a) - log(b)) + 2*x', par={'a': 3, 'b': 2}),
 's0': dict(f='2*x*sqrt(x^2+1)', F='2/3*(x^2+1)^(3/2)'),
 'e3a': dict(f='sqrt(2*x+3)', F='(2*x+3)^(3/2)/3'),
 'e3b': dict(f='e^(4-5*x)', F='-e^(4-5*x)/5'),
 'e3c': dict(f='(a*x+b)^2', F='(a*x+b)^3/(3*a)', par={'a': 2, 'b': 5}),
 'e3d': dict(f='(a^x+a^(-x))^2', F='a^(2*x)/(2*log(a)) - a^(-2*x)/(2*log(a)) + 2*x', par={'a': 3}),
 'e4a': dict(f='x*sqrt(x+2)', F='2*(x+2)^(5/2)/5 - 4*(x+2)^(3/2)/3'),
 'e4b': dict(f='x/sqrt(x-1)', F='2*(x-1)^(3/2)/3 + 2*sqrt(x-1)'),
 'e4c': dict(f='3^(3^x)*3^x', F='3^(3^x)/log(3)^2'),
 'e5a': dict(f='1/sqrt(9+4*x^2)', F='1/2*log(abs(2*x + sqrt(9+4*x^2)))'),
 'e5b': dict(f='1/sqrt(5+4*x+x^2)', F='log(abs(x+2 + sqrt(x^2+4*x+5)))'),
 'q2i': dict(f='(x+e^(2*x))/(x^2+e^(2*x))', F='1/2*log(x^2 + e^(2*x))'),
 'q2ii': dict(f='1/(sqrt(x)+x)', F='2*log(sqrt(x)+1)'),
 'q2iii': dict(f='e^x*(1+x)/(1+x*e^x)^2', F='-1/(1+x*e^x)'),
 'q2iv': dict(f='2*x/(x^2+1)^(1/3)', F='3/2*(x^2+1)^(2/3)'),
 'q2v': dict(f='(e^(2*x)+e^(-2*x))/(e^(2*x)-e^(-2*x))', F='1/2*log(abs(e^(2*x) - e^(-2*x)))'),
 'q2vi': dict(f='(3*e^x-5*e^(-x))/(4*e^x+5*e^(-x))', F='-x/8 + 7/8*log(4*e^x + 5*e^(-x))'),
 'q2vii': dict(f='(2*x-3)/(x^2-3*x-18)', F='log(abs(x^2-3*x-18))'),
 'q2viii': dict(f='1/(x*(1+log(x))^2)', F='-1/(1+log(x))'),
 'q2ix': dict(f='(a^(x-1)*log(a)+x^(a-1))/(a^x+x^a)', F='1/a*log(a^x + x^a)', par={'a': 3}),
 'q3i': dict(f='(1-2*x)/sqrt(1+x^2)', F='log(abs(x + sqrt(x^2+1))) - 2*sqrt(x^2+1)'),
 'q3ii': dict(f='1/sqrt(3*x^2+2*x-1)', F='1/sqrt(3)*log(abs(x + 1/3 + sqrt(x^2 + 2*x/3 - 1/3)))'),
 'm1i': dict(f='x^3*e^(x^2)', F='1/2*e^(x^2)*(x^2-1)'),
 'm1ii': dict(f='(x^4-x)^(1/4)/x^5', F='4/15*(1 - 1/x^3)^(5/4)', pts=[1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]),
 'm1iii': dict(f='(x^3+x)/(x^4-9)', F='1/4*log(abs(x^4-9)) + 1/12*log(abs((x^2-3)/(x^2+3)))'),
 'm1iv': dict(f='2^x/sqrt(4^x-1)', F='log(abs(2^x + sqrt(4^x-1)))/log(2)'),
 'e8a': dict(f='1/((x-1)*(x+3))', F='1/4*log(abs(x-1)) - 1/4*log(abs(x+3))'),
 'e8b': dict(f='(3*x-2)/((x+1)*(x-2)^2)', F='-5/9*log(abs(x+1)) + 5/9*log(abs(x-2)) - 4/(3*(x-2))'),
 'e8c': dict(f='(x-1)*(x-2)/((x-3)*(x-4))', F='x - 2*log(abs(x-3)) + 6*log(abs(x-4))'),
 'p1i': dict(f='(x+1)/((x+2)*(x+4))', F='-1/2*log(abs(x+2)) + 3/2*log(abs(x+4))'),
 'p1ii': dict(f='x/((x^2+1)*(x^2+2))', F='1/2*log(x^2+1) - 1/2*log(x^2+2)'),
 'p1iii': dict(f='1/(e^(2*x)-1)', F='-x + 1/2*log(abs(e^(2*x)-1))'),
 'p1iv': dict(f='1/(x*(log(x)^2-3*log(x)+2))', F='log(abs(log(x)-2)) - log(abs(log(x)-1))', pts=[0.3, 0.72, 1.15, 1.7, 3.15, 4.4, 5.6, 9.1, 12.5]),
 'p1v': dict(f='(3*x-2)/((x-2)^2*(x+2))', F='1/2*log(abs(x-2)) - 1/(x-2) - 1/2*log(abs(x+2))'),
 'p1vi': dict(f='1/(e^(2*x)+e^x)', F='-x - e^(-x) + log(e^x+1)'),
 'p1vii': dict(f='(5*x+4)/((x^2-1)*(x+2))', F='3/2*log(abs(x-1)) + 1/2*log(abs(x+1)) - 2*log(abs(x+2))'),
 'p1viii': dict(f='x/((x-1)^2*(x+2))', F='2/9*log(abs(x-1)) - 1/(3*(x-1)) - 2/9*log(abs(x+2))'),
 'p1ix': dict(f='1/(x*(x^4-1))', F='1/4*log(abs(1-1/x^4))'),
 'p1x': dict(f='1/(x*(x^n+1))', F='1/n*log(abs(x^n/(x^n+1)))', par={'n': 3}),
 'p1xi': dict(f='(1-x)/(x*(1-2*x))', F='log(abs(x)) - 1/2*log(abs(1-2*x))'),
 'm1v': dict(f='1/(e^x+1)^2', F='log(e^x/(e^x+1)) + 1/(e^x+1)'),
 'e9a': dict(f='x*e^(2*x)', F='x*e^(2*x)/2 - e^(2*x)/4'),
 'e9b': dict(f='log(x)', F='x*log(x) - x'),
 'e10a': dict(f='e^x*(x^2+2*x)', F='e^x*x^2'),
 'e10b': dict(f='e^x*(log(x)+1/x)', F='e^x*log(x)'),
 'e10c': dict(f='e^x*(x-1)/x^2', F='e^x/x'),
 'e10d': dict(f='1/log(x) - 1/log(x)^2', F='x/log(x)', pts=[0.3, 0.72, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]),
 'r1i': dict(f='x*e^(2*x+3)', F='x*e^(2*x+3)/2 - e^(2*x+3)/4'),
 'r1ii': dict(f='x*log(x^2+1)', F='(x^2+1)/2*(log(x^2+1) - 1)'),
 'r1iii': dict(f='x^2*e^x', F='x^2*e^x - 2*x*e^x + 2*e^x'),
 'r1iv': dict(f='x*log(x)', F='x^2/2*log(x) - x^2/4'),
 'r1v': dict(f='x*log(2*x)', F='x^2/2*log(2*x) - x^2/4'),
 'r1vi': dict(f='x^2*log(x)', F='x^3/3*log(x) - x^3/9'),
 'r1vii': dict(f='(x^2+1)*log(x)', F='(x^3/3 + x)*log(x) - x^3/9 - x'),
 'r1viii': dict(f='x*log(x)^2', F='x^2/2*log(x)^2 - x^2/2*log(x) + x^2/4'),
 'r2i': dict(f='e^x*(x^(-2)-2*x^(-3))', F='e^x/x^2'),
 'r2ii': dict(f='e^(3*x)*(log(3*x)+1/(3*x))', F='e^(3*x)*log(3*x)/3'),
 'r2iii': dict(f='e^(2*x)*(2*x-1)/(4*x^2)', F='e^(2*x)/(4*x)'),
 'r2iv': dict(f='log(log(x)) + 1/log(x)^2', F='x*log(log(x)) - x/log(x)', pts=[1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]),
 'm1vi': dict(f='(1+x)*log(x)', F='(x + x^2/2)*log(x) - x - x^2/4'),
}
# ---------- function answers: typed form + an independent Python condition ----------
def cond_marg(mf, x0, y0, par=None):
    return lambda F: is_anti(pyf(mf, par=par), F) and abs(F(x0) - y0) < 1e-6 * (1 + abs(y0))
def rx(x): return (x * x + 3 * x + 2) - (x * x + 7 * x + 12)
FNT = {
 'e7d': ('-4x - 10', '-4*x - 10', lambda F: all(abs(F(x) - rx(x)) < 1e-9 for x in PTS)),
 'f9': ('1/((n+1)(n+2))', '1/((n+1)*(n+2))', lambda F: all(abs(F(n) - quad(lambda x: x * (1 - x) ** n, 0, 1)) < 1e-9 for n in range(1, 7))),
 'e2': ('80x + 10x^2 + x^3 + 32', '80*x + 10*x^2 + x^3 + 32', cond_marg('80+20*x+3*x**2', 2, 240)),
 'e6': ('17x + 200log|x+1| + 2000', '17*x + 200*log(abs(x+1)) + 2000', cond_marg('17+200/(x+1)', 0, 2000)),
 'q4': ('40x - 10x^3/3 + 90', '40*x - 10*x^3/3 + 90', cond_marg('40-10*x**2', 3, 120)),
 'q5': ('sqrt(x^2+2500) + 950', 'sqrt(x^2+2500) + 950', cond_marg('x/sqrt(2500+x**2)', 0, 1000)),
 'q5b': ('(sqrt(x^2+2500)+950)/x', '(sqrt(x^2+2500)+950)/x', lambda F: all(abs(x * F(x) - (R(x * x + 2500) + 950)) < 1e-8 for x in (0.5, 1, 3, 7))),
 'q6': ('2/5(x+1)^(5/2) - 2/3(x+1)^(3/2) + 116888/15', '2/5*(x+1)^(5/2) - 2/3*(x+1)^(3/2) + 116888/15', cond_marg('x*sqrt(x+1)', 3, 7800)),
 'p2': ('2x/(x+3) + 5x', '2*x/(x+3) + 5*x', cond_marg('(5*x**2+30*x+51)/(x+3)**2', 0, 0)),
 'p3': ('ax/(x+b) - cx', 'a*x/(x+b) - c*x', cond_marg('a*b/(x+b)**2 - c', 0, 0, {'a':5, 'b':2, 'c':1})),
 'p3b': ('a/(x+b) - c', 'a/(x+b) - c', lambda F: all(abs(x * F(x) - (5 * x / (x + 2) - x)) < 1e-9 for x in (0.5, 1, 3, 7))),
 'm4a': ('12 - 2x/15', '12 - 2*x/15', lambda F: abs(F(30) - 8) < 1e-9 and abs(F(0) - 12) < 1e-9 and abs(F(15) - 10) < 1e-9),
 'm4b': ('x/10 + 5', 'x/10 + 5', lambda F: abs(F(30) - 8) < 1e-9 and abs(F(0) - 5) < 1e-9 and abs(F(15) - 6.5) < 1e-9),
 'f5': ('a/2', 'a/2', lambda F: all(abs(F(a) - quad(lambda x: 1 / (1 + ((a - x) / x) ** 2020) if x > a / 2 else (x / (a - x)) ** 2020 / (1 + (x / (a - x)) ** 2020), 0, a)) < 1e-6 for a in (1, 2, 5))),
}
FNV = {'f9':'n', 'f5':'a'}
FNP = {'p3':{'a':5, 'b':2, 'c':1}, 'p3b':{'a':5, 'b':2, 'c':1}}
# ---------- definite integrals: integrand (Python), limits, break points, exact value worked out by hand ----------
ab = abs
DEF = {
 'e11a': (lambda x: x ** 3, 0, 3, (), 81 / 4),
 'e11b': (lambda x: 1 / R(1 + x * x), 0, 1, (), L(1 + R(2))),
 'e11c': (lambda x: x / ((x + 1) * (x + 4)), 1, 4, (), -L(5 / 2) / 3 + 4 * L(8 / 5) / 3),
 'e11d': (lambda x: R(x * x + 4), 0, 2, (), 2 * R(2) + 2 * L(1 + R(2))),
 'e11e': (lambda x: x * math.exp(x), 0, 1, (), 1),
 'e11f': (lambda x: x * x / ((x - 1) * (x - 2)), 3, 5, (), 2 - L(2) + 4 * L(3)),
 'e12a': (lambda x: x * x * R(x ** 3 + 1), -1, 1, (), 4 * R(2) / 9),
 'e12b': (lambda x: x * R(x + 4), -3, 0, (), -94 / 15),
 'd1': (lambda x: 1 / (x * L(x)), E, E * E, (), L(2)),
 'd2': (lambda x: math.exp(-L(x)), 1, 2, (), L(2)),
 'd3': (lambda x: 2 ** x, L(2), L(4), (), (2 ** L(4) - 2 ** L(2)) / L(2)),
 'd4': (lambda x: x / (16 - x ** 4), 0, R(3), (), L(7) / 16),
 'd5': (lambda x: 1 / (R(x + 1) - R(x)), 0, 1, (), 4 * R(2) / 3),
 'd6': (lambda x: math.exp(x) * R(1 + math.exp(x)), 0, 1, (), 2 / 3 * ((1 + E) ** 1.5 - 2 * R(2))),
 'd7': (lambda x: 1 / R(x * x - 16), 4, 5, (), L(2)),
 'd8': (lambda x: L(1 + 2 * x), 0, 1, (), 1.5 * L(3) - 1),
 'd9': (lambda x: R(x * x + 9), 0, 4, (), 10 + 4.5 * L(3)),
 'd10': (lambda t: 3 * t * t / ((1 + t ** 3) * (2 + t ** 3)), 0, 1, (), L(4 / 3)),
 'f2': (lambda x: x * R(1 - x), 0, 1, (), 4 / 15),
 'm2i': (lambda x: (x ** 3 + 1) / (x * (x - 1)), 2, 3, (), 3.5 + 3 * L(2) - L(3)),
 'm2ii': (lambda x: (x - x ** 3) ** (1 / 3) / x ** 4, 1 / 3, 1, (), 6),
 'm2iv': (lambda x: x * x * R(2 - x), 0, 2, (), 128 * R(2) / 105),
 'a1': (lambda x: x * x, 1, 3, (), 26 / 3),
 'a2': (lambda x: 4 * x - x * x, 0, 4, (), 32 / 3),
 'e13a': (lambda x: ab(x - 2), 0, 4, (2,), 4),
 'e13b': (lambda x: ab(x ** 3 - x), -1, 2, (0, 1), 11 / 4),
 'e14': (lambda x: math.exp(x) / (math.exp(x) + math.exp(-x)), -1, 1, (), 1),
 'e15': (lambda x: L(x) / (L(x) + L(1 - x)), 0, 1, (0.5,), 0.5),
 'e16': (lambda x: x ** (1 / 3) / (x ** (1 / 3) + (4 - x) ** (1 / 3)), 1, 3, (), 1),
 'f1': (lambda x: x + 1 if x < 1 else 2 * x, 0, 3, (1,), 19 / 2),
 'f3': (lambda x: ab(x - 2), 0, 4, (2,), 4),
 'f4': (lambda x: R(x) / (R(x) + R(6 - x)), 1, 5, (), 2),
 'f6': (lambda x: ab(x) + ab(x - 2) + ab(x - 4), 0, 4, (2,), 20),
 'f7': (lambda x: 1 / (1 + R(math.exp(x))), -2, 2, (), 2),
 'f8': (lambda x: (x ** 3 + ab(x) + 1) / (x * x + 2 * ab(x) + 1), -1, 1, (0,), 2 * L(2)),
 'f10': (lambda x: (x ** 3 + 0.5) * R(4 + x * x), -2, 2, (), 2 * R(2) + 2 * L(1 + R(2))),
 'f11': (lambda x: L((1 - x) / (1 + x)), -1, 1, (0,), 0),
 'f12': (lambda x: x * x / (1 + math.exp(x)), -0.25, 0.25, (), 1 / 192),
 'f13': (lambda x: math.floor(x), 0, 2, (1,), 1),
 'm2iii': (lambda x: L(1 / x - 1), 0, 1, (0.5,), 0),
 'm2v': (lambda x: 1 / (1 + math.exp(x ** 3)), -1, 1, (), 1),
 'm2vi': (lambda x: R(ab(x) - x), -1, 1, (0,), 2 * R(2) / 3),
}
# ---------- consumers' / producers' surplus with exact fractions ----------
def poly_int(c, x0):            # ∫_0^x0 Σ c[k] x^k dx
    return sum(Fr(ck) * Fr(x0) ** (k + 1) / (k + 1) for k, ck in enumerate(c))
def CS(dem, x0): p0 = sum(Fr(c) * Fr(x0) ** k for k, c in enumerate(dem)); return poly_int(dem, x0) - p0 * x0
def PS(sup, x0): p0 = sum(Fr(c) * Fr(x0) ** k for k, c in enumerate(sup)); return p0 * x0 - poly_int(sup, x0)
assert 25 - 2 - 4 == 19 and 1 + 4 + 5 == 10 and 80 - 15 - 25 == 40 and 4 - 35 + 49 == 18
exp = {'e17':CS([25, -1, -1], 2), 'e18':10 * L(2) - 5, 'e19':PS([5, 4, 1], 1), 's1':CS([35, -2, -1], 3), 's2':CS([25, 0, -1], 4), 's3a':CS([10, -2], 4), 's3b':CS([10, -2], 2),
 's4':CS([80, -3, -1], 5), 's5':PS([10, 0, 3], 4), 's6':PS([4, -5, 1], 7), 's7':100 - 6 * Fr(100 - 28, 9), 'm4c':CS([12, Fr(-2, 15)], 30), 'm4d':PS([5, Fr(1, 10)], 30)}
for k, (f, a, b, brk, v) in DEF.items(): exp[k] = v
exp = {k: float(v) for k, v in exp.items()}
quad_bad = [(k, v[4], quad(v[0], v[1], v[2], v[3])) for k, v in DEF.items() if abs(quad(v[0], v[1], v[2], v[3]) - v[4]) > 1e-6 * max(1, abs(v[4]))]
ind_bad = [k for k, d in IND.items() if not is_anti(pyf(d['f'], par=d.get('par')), pyf(d['F'], par=d.get('par')), d.get('pts', PTS))]
fn_bad = [k for k, (t, py, c) in FNT.items() if not c(pyf(py, FNV.get(k, 'x'), FNP.get(k)))]
print('Python self-checks: closed forms vs quadrature', quad_bad, '| antiderivatives', ind_bad, '| function answers', fn_bad)

typed = {'e7a':'proper', 'e7b':'not a rational function', 'e7c':'improper', 'e20':'P = 6, x = 200', 'cs1':'c', 'cs2':'(a)', 'cs3':'option b', 'cs4':'d', 'cs5':'d'}
for k, d in IND.items(): typed[k] = d['F']
for k, v in FNT.items(): typed[k] = v[0]
alt = {'e1a':'x^3/3 + 5x^2/2 + 6x + C', 'e1b':'x²/2 - 1/x + c', 'e1c':'x²/2 + 2x + log|x| + C', 'e3b':'-e^(4-5x)/5', 'e9a':'xe^2x/2 - e^2x/4', 'e9b':'x log x - x + C', 'e10a':'x^2e^x + C',
 'e10b':'e^x log x', 'e5b':'log|x + 2 + √(x^2+4x+5)|', 'r1vi':'x^3/3 log x - x^3/9', 'e8a':'1/4 ln|x-1| - 1/4 ln|x+3|', 'q2vii':'log|x^2 - 3x - 18| + C', 's0':'2/3 (x^2+1)^(3/2)',
 'e2':'R(x) = x^3 + 10x^2 + 80x + 32', 'e6':'C = 17x + 200log(x+1) + 2000', 'p2':'R = 5x + 2x/(x+3)', 'e11b':'log(1+√2)', 'd1':'ln2', 'e18':'10log2 - 5', 'f12':'1/192', 'm4a':'p = 12 - (2/15)x',
 'e3c':'(ax+b)^3/(3a)', 'r1iii':'e^x(x^2 - 2x + 2)', 'e4b':'2/3 (x-1)^(3/2) + 2√(x-1)', 'e17':'22/3', 'cs5':'(d) 4500', 'e7b':'not rational', 'q2viii':'-1/(1 + log x)', 'e12b':'-94/15'}
wrong = {'r1vi':'x^3/3*log(x) - x^3/6', 'r2iii':'e^(2x)/(2x)', 'f12':'1/96', 'e1b':'x - 1/x', 'e1a':'x^3/3 + 5x^2/2 + 2x', 'e3c':'(ax+b)^3/3',
 'q6':'4/5(x+1)^(5/2) - 4/5(x+1)^(3/2) + 116776/15', 'r1vii':'(x^3/3 + x)log x - x^2/9 - x', 'e9a':'x e^(2x)', 'e11a':'27/4', 'e17':'38', 's5':'104', 'e2':'80x + 10x^2 + x^3',
 'e6':'17x + 200log|x+1|', 'e8a':'1/4 log|x-1| + 1/4 log|x+3|', 'cs1':'a', 'e7c':'proper', 'e7b':'proper', 'p1viii':'1/2 log|x-2| - 1/(3(x-1)) - 2/9 log|x+2|',
 'e3d':'a^(2x)/2 - a^(-2x)/2 + 2x', 'p1x':'1/n log|1 - 1/x^n|', 'e3b':'e^(4-5x)/5', 'q1iii':'x^3/3 + x^2/2', 'e10a':'(x^2+2x)e^x', 'e12b':'94/15', 'e13b':'-2/3'}

def py_gen(g):
    """re-solve a generated problem in Python from its parameters: True = agrees, None = not checked"""
    p, t = g['p'], g['tpl']
    if t == 'anti': return is_anti(pyf(p['f']), pyf(p['F']))
    if t == 'fn': return is_anti(pyf(p['mf']), pyf(p['F'])) and abs(pyf(p['F'])(p['x0']) - p['y0']) < 1e-9 * (1 + abs(p['y0']))
    if t == 'def':
        k = p.get('kind')
        if k == 'cs':
            d0, d1, d2 = p['dd']; x0 = p['x0']
            if d0 - d1 * x0 - d2 * x0 * x0 != p['p0']: return False
            want = CS([d0, -d1, -d2], x0)
        elif k == 'ps':
            s0, s1, s2 = p['ss']; x0 = p['x0']
            if s0 + s1 * x0 + s2 * x0 * x0 != p['p0']: return False
            want = PS([s0, s1, s2], x0)
        elif k == 'eq':
            a, b, c, d = (Fr(v).limit_denominator(1000) for v in (p['a'], p['b'], p['c'], p['d']))
            x0 = (a - c) / (b + d); p0 = a - b * x0
            want = x0 * (a - p0) / 2 if p['ask'] == 'CS' else x0 * (p0 - c) / 2
        elif p['f'] == 'floor(x)': want = sum(range(int(p['hi'])))
        else: want = simpson(pyf(p['f']), p['lo'], p['hi'])
        return abs(float(want) - g['ans']) <= 1e-6 * max(1, abs(float(want)))
    return None

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Integration_Applications_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    info = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, {ans:isNaN(e.ans) ? null : e.ans, tpl:e.tpl.name, src:e.src}]))')
    ans = {k: v['ans'] for k, v in info.items()}
    bad = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    print('examples', len(ans), '(book', sum(1 for v in info.values() if v['src'] != 'Self-check'), ') mismatches', bad)
    print('not covered by exp/typed:', [k for k in ans if k not in exp and k not in typed], '| lab items with a function answer not in the Python lists:', [k for k, v in info.items() if v['tpl'] in ('anti', 'fn') and k not in IND and k not in FNT])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        v = typed.get(k) or (str(round(ans[k], 6)) if ans[k] is not None else None)
        if v is None: fails.append((k, 'NO TYPED')); continue
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append((k, v, fb[:60]))
    for k, v in alt.items():
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append(('alt', k, v, fb[:50]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    print('steps without Answer line', pg.evaluate('Object.values(EXS).filter(e => !/^Answer:/.test(e.steps[e.steps.length - 1])).map(e => e.id)'))
    gens = pg.eval_on_selector_all('[data-gen]', 'b => b.map(x => x.dataset.gen)')
    for t in gens:
        for _ in range(30): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, tpl:e.tpl.name, p:e.p, ans:isNaN(e.ans) ? null : e.ans, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity', 'null')) or '—' in str(g['txt']) or (g['ans'] is None and not g['chk'])]
    print('generators', len(gens), 'generated', len(gen), 'bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm = [(g['t'], g['p'], g['ans']) for g in gen if py_gen(g) is False]
    print('generator answers vs Python: mismatches', gm[:5], '| unchecked', sum(1 for g in gen if py_gen(g) is None))
    gf = []
    for g in random.sample(gen, min(80, len(gen))):
        v = g['p']['F'] if g['tpl'] in ('anti', 'fn') else str(round(g['ans'], 6))
        fb = chk(g['id'], v)
        if not fb.startswith('✓'): gf.append((g['t'], v, fb[:40]))
    print('generated check fails', gf)
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:90], '=>', g['txt'][:80])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), 'types', pg.evaluate('[...new Set(QZ.bank.map(q => q.type || "MCQ"))]'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'))
    pg.click('#tabs [data-tab="which"]')
    nW = pg.evaluate('WITEMS.length')
    for i in range(nW): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer', nW, 'items:', pg.inner_text('#wq')[:40].replace('\n', ' '))
    # interactive widgets: read the final working line and compare with Python
    wf = []
    def last(sel): return pg.inner_text(sel).strip().split('\n')[-1]
    pg.click('#tabs [data-tab="anti"]'); pg.select_option('#faF', '1'); pg.fill('#faX', '2'); pg.fill('#faY', '3'); pg.click('#faFit')
    t = pg.inner_text('#faOut'); print('  family:', [l for l in t.split('\n') if 'C =' in l][-1][:90])
    if '−5' not in t: wf.append(('family C for x^3 through (2,3)', t[-80:]))
    pg.fill('#ckF', '(x+3)*(x+2)'); pg.fill('#ckG', 'x^3/3 + 5x^2/2 + 2x'); pg.click('#ckGo'); t = pg.inner_text('#ckOut'); print('  checker (book 1a):', t.strip().split('\n')[-1][:70])
    if '✗' not in t: wf.append('checker accepted the book slip')
    pg.click('#tabs [data-tab="sub"]'); print('  linear rule:', last('#lrOut')); print('  spot g′:', last('#spOut')); print('  square:', last('#csOut'))
    pg.click('#tabs [data-tab="pf"]')
    for k in ('two', 'rep', 'three', 'imp'):
        pg.select_option('#pfK', k); t = pg.inner_text('#pfOut'); print('  pf', k, ':', t.strip().split('\n')[-1])
        if '✓' not in t: wf.append(('pf split check', k))
    pg.click('#tabs [data-tab="parts"]'); print('  D-I:', last('#dkOut')); print('  x^n log x:', last('#lgOut')); print('  e^x[f+f′]:', last('#efOut'))
    pg.click('#tabs [data-tab="area"]')
    for k, (sgn, area) in enumerate([(Fr(81, 4), Fr(81, 4)), (Fr(26, 3), Fr(26, 3)), (Fr(32, 3), Fr(32, 3)), (Fr(-6), Fr(46, 3)), (Fr(136, 3), Fr(136, 3))]):
        pg.click(f'[data-ap="{k}"]'); t = pg.inner_text('#arOut')
        want = [f'{abs(sgn.numerator)}/{sgn.denominator}' if sgn.denominator > 1 else str(abs(sgn.numerator))] + ([f'{area.numerator}/{area.denominator}' if area.denominator > 1 else str(area.numerator)] if area else [])
        print('  area', k, ':', t.strip().split('\n')[-1][:110])
        if not all(w in t for w in want): wf.append(('area', k, want))
    pg.click('#tabs [data-tab="econ"]')
    for k, w in enumerate(['80x', '2000', '500']):
        pg.click(f'[data-mp="{k}"]'); t = pg.inner_text('#mgOut'); print('  marginal', k, ':', t.strip().split('\n')[-1])
    if 'K = 32' not in (pg.click('[data-mp="0"]') or pg.inner_text('#mgOut')): wf.append('Ex 2 K')
    for k, w in enumerate(['CS = 22/3', 'PS = 8/3', 'CS = 725/6', 'PS = 128', 'CS = 60, PS = 45']):
        pg.click(f'[data-dp="{k}"]'); t = pg.inner_text('#dsOut'); ln = [l for l in t.split('\n') if l.startswith('Answer')][0]; print('  surplus', k, ':', ln)
        if w not in ln: wf.append(('surplus', k, w, ln))
    pg.click('#tabs [data-tab="extra"]'); print('  king:', last('#kgOut')); print('  even/odd:', last('#eoOut')); print('  split:', last('#pcOut'))
    if 'I = 2' not in last('#kgOut') or '13/2' not in last('#pcOut') or '= 0' not in last('#eoOut'): wf.append('extras')
    print('widget check fails', wf)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))

    # ===== upgrade (2026-12): example dropdowns, animations and commerce cards on every concept tab =====
    import re
    def numtxt(s):
        s = re.sub(r'<[^>]+>', ' ', s).replace('−', '-').replace(',', '')
        out = []
        for m_ in re.finditer(r'-?\d+(?:\.\d+)?(?:/\d+)?', s):
            t_ = m_.group(0)
            try: out.append(float(Fr(t_)))
            except Exception: pass
        return out
    def has_num(s, v, rel=1e-3): return any(abs(u - v) <= rel * max(1, abs(v)) for u in numtxt(s))
    XTABS = ['anti', 'sub', 'pf', 'parts', 'area', 'econ', 'extra']
    BOLD = {'e7a':'proper', 'e7b':'not a rational', 'e7c':'improper', 'cs1':'(c)', 'cs2':'(a)', 'cs3':'(b)', 'cs4':'(d)', 'cs5':'(d)'}
    MULTI = {'e20':[6, 200], 'necon3':[float(CS([40, -1], 10)), float(PS([10, 2], 10))]}
    def pint(c, a, b): return poly_int(c, b) - poly_int(c, a)
    NUMX = {'narea1':pint([50, -2], 10, 20), 'narea2':pint([5, 2, 3], 2, 4), 'narea3':pint([100, 20], 0, 3), 'narea4':abs(pint([0, -4, 1], 0, 4)),
            'narea5':quad(lambda x: L(x) / x, 1, E), 'necon1':CS([50, -2], 10), 'necon2':PS([10, 0, 1], 4)}
    assert 50 - 2 * 10 == 30 and 10 + 4 ** 2 == 26 and 40 - 10 == 10 + 2 * 10 == 30
    NUMX = {k: float(v) for k, v in NUMX.items()}
    # new antiderivative items: the integrand written independently here; the lab's answer must differentiate back to it
    ANTX = {'nbasic1':('3*x**2-8*x+20', 'x'), 'nbasic2':('1200*sqrt(t)', 't'), 'nbasic3':('50*exp(0.1*t)', 't'), 'nbasic4':('(x-2/x)**2', 'x'),
            'nsub3':('x**2/(x**3+5)', 'x'), 'nsub4':('(2*x+1)/sqrt(x**2+x+3)', 'x'), 'nsub5':('x*exp(x**2)', 'x'),
            'npf3':('(x+5)/(x**2+x-6)', 'x'), 'npf4':('x**2/(x**2-1)', 'x'), 'nparts3':('x**3*log(x)', 'x'), 'nparts4':('exp(x)*(1/x-1/x**2)', 'x'), 'nparts5':('x*exp(-x)', 'x')}
    # new function answers: marginal (independent), the variable, and the condition point
    FNX = {'nbasic5':('4*x**3-6', 'x', 2, 1), 'nbasic6':('2*x+3', 'x', 1, 6), 'nsub1':('300/(2*x+1)', 'x', 0, 5000), 'nsub2':('40*t/(t**2+9)', 't', 0, 0),
           'npf1':('10/((x+1)*(x+2))', 'x', 0, 50), 'npf2':('12/((x+1)*(x+4))', 'x', 0, 0), 'nparts1':('100*t*exp(-0.5*t)', 't', 0, 0),
           'nparts2':('log(x+1)', 'x', 0, 100), 'necon4':('100-4*x', 'x', 0, 0)}
    def same_f(a, b_, v):
        fa, fb = pyf(a, v), pyf(b_, v); n_ = 0
        for x in PTS:
            u, w = fa(x), fb(x)
            if math.isfinite(u) and math.isfinite(w):
                n_ += 1
                if abs(u - w) > 1e-9 * (1 + abs(u)): return False
        return n_ >= 3
    def v4(it):
        """True/False = the lab item agrees with Python; second value = the number the last step must show (or None)"""
        i, p = it['id'], it['p'] or {}; par = p.get('par'); v = p.get('v', 'x')
        if i in ANTX: f_, vv = ANTX[i]; return is_anti(pyf(f_, vv), pyf(p['F'], vv, par)) and same_f(f_, p['f'], vv), None
        if i in FNX: mf, vv, x0, y0 = FNX[i]; F_ = pyf(p['F'], vv, par); return is_anti(pyf(mf, vv), F_) and abs(F_(x0) - y0) < 1e-6 * (1 + abs(y0)), None
        if i in NUMX: return it['ans'] is not None and abs(it['ans'] - NUMX[i]) <= 1e-6 * max(1, abs(NUMX[i])), NUMX[i]
        if i in MULTI: return all(has_num(it['last'], w) for w in MULTI[i]), None
        if i in BOLD: return BOLD[i] in it['last'], None
        if i in IND: return is_anti(pyf(IND[i]['f'], par=IND[i].get('par')), pyf(p['F'], v, par), IND[i].get('pts', PTS)), None
        if i in FNT: return FNT[i][2](pyf(p['F'], FNV.get(i, 'x'), FNP.get(i))), None
        if i in exp: return it['ans'] is not None and abs(it['ans'] - exp[i]) <= 1e-6 * max(1, abs(exp[i])), exp[i]
        return None, None
    GETX = '''k => xbItems('u4' + k).map(x => ({id:x.id, tag:x.tag, tpl:x.tpl, t:x.t, p:JSON.parse(JSON.stringify(x.p || {})), ans:x.ans, last:x.steps[x.steps.length - 1], biz:!!x.biz}))'''
    LOADX = '''k => { const id = 'u4' + k, el = document.querySelector(`[data-xb="${id}"]`), sel = el.querySelector('select'), n = xbItems(id).length, bad = [];
      for (let i = 0; i < n; i++){ sel.value = String(i); sel.dispatchEvent(new Event('change', {bubbles:true}));
        try { for (const t of [0, 0.1, 0.25, 0.4, 0.5, 0.65, 0.8, 0.9, 1]){ PLAY[id].frame(t); if (/NaN|undefined|Infinity/.test(document.getElementById('u4G-' + k).innerHTML + document.getElementById('u4R-' + k).innerText)) bad.push([i, 'NaN at t = ' + t]); } } catch(e){ bad.push([i, String(e)]); continue; }
        const R = document.getElementById('u4R-' + k), G = document.getElementById('u4G-' + k);
        if (!/Answer/.test(R.innerText)) bad.push([i, 'no answer at t = 1']);
        if (/NaN|undefined|Infinity/.test(R.innerText + G.innerHTML)) bad.push([i, 'NaN/undefined in the scene']); }
      return {n, bad}; }'''
    xp = {'count':[], 'unverified':[], 'answer':[], 'laststep':[], 'gen':[], 'load':[], 'steps':[], 'play':[], 'biz':[], 'tags':{}}
    for k in XTABS:
        pg.click(f'#tabs [data-tab="{k}"]'); pg.wait_for_timeout(200)
        nb = pg.evaluate('$$(".bizcard").length')
        if nb < 2: xp['biz'].append((k, nb))
        items = pg.evaluate(GETX, k); fixed = [x for x in items if x['tag'] != 'New']
        xp['tags'][k] = {t_: sum(1 for x in fixed if x['tag'] == t_) for t_ in ('Book', 'Commerce', 'Exam')}
        if len(fixed) < 10: xp['count'].append((k, len(fixed)))
        for it in fixed:
            ok, num = v4(it)
            if ok is None: xp['unverified'].append((k, it['id']))
            elif not ok: xp['answer'].append((k, it['id'], it['t']))
            if num is not None and not has_num(it['last'], num): xp['laststep'].append((k, it['id'], it['last'][:80]))
            if not it['last'].startswith('Answer: <b>'): xp['laststep'].append((k, it['id'], 'last step is not "Answer: <b>…"'))
        r = pg.evaluate(LOADX, k)
        if r['bad']: xp['load'].append((k, r['bad'][:4]))
        sel = f'[data-xb="u4{k}"]'
        pg.evaluate(f'''() => {{ const s = document.querySelector('{sel} select'); s.value = '0'; s.dispatchEvent(new Event('change', {{bubbles:true}})); }}''')
        pg.click(f'{sel} [data-xb-step]'); n1 = pg.evaluate(f"$$('{sel} .xb-st li').filter(x => !x.hidden).length")
        pg.click(f'{sel} [data-xb-all]'); n2 = pg.evaluate(f"[$$('{sel} .xb-st li').filter(x => !x.hidden).length, $$('{sel} .xb-st li').length]")
        if n1 != 1 or n2[0] != n2[1]: xp['steps'].append((k, n1, n2))
        pg.click(f'[data-play="u4{k}"]')
        try: pg.wait_for_function(f'document.querySelector(\'[data-play="u4{k}"]\').textContent.includes("Replay")', timeout=9000)
        except Exception: xp['play'].append((k, 'did not reach t = 1'))
        for v_ in (0, 500, 1000):
            pg.evaluate(f'''() => {{ const s = document.querySelector('[data-scrub="u4{k}"]'); s.value = {v_}; s.dispatchEvent(new Event('input')); }}''')
            if abs(pg.evaluate(f'PLAY["u4{k}"].t') - v_ / 1000) > 1e-9: xp['play'].append((k, 'scrub', v_))
        pg.screenshot(path=f'{SH}/x_{k}.png', full_page=True)
        for _ in range(10): pg.click(f'{sel} [data-xb-gen]')
        gen_items = [x for x in pg.evaluate(GETX, k) if x['tag'] == 'New']
        for g in gen_items:
            okg = py_gen(g)
            if okg is False: xp['gen'].append((k, g['t'], 'Python disagrees'))
            if any(s in (g['last'] + g['t']) for s in ('NaN', 'undefined', 'Infinity', 'null')): xp['gen'].append((k, g['t'], 'bad text'))
            if g['ans'] is not None and not has_num(g['last'], g['ans']): xp['gen'].append((k, g['t'], 'last step'))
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
