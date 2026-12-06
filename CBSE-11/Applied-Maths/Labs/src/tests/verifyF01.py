"""F1 worked-example dropdowns: recompute every example with SymPy from its own `chk` (the problem written in Python),
independently of the lab's steps, and check that the answer printed in the last step matches.
Run by testF01.py with a Python that has SymPy (the Anaconda one on this machine):  python verifyF01.py shotsF01/xb.json
chk forms: {n, v} number · {e, s} same expression (f: factored form) · {nf} does not factorise · {r, v} real roots
· {sys, v} two linear equations in x, y (v = [x, y] | 'none' | 'many') · {circ: [D, E, F], v: [h, k, r]}."""
import json, re, sys
import sympy as sp
from sympy import Rational, sqrt, log, solve, Eq, limit, expand, Matrix, Max, ceiling

x, y, p, q = sp.symbols('x y p q', real=True)
NS = dict(x=x, y=y, p=p, q=q, Rational=Rational, sqrt=sqrt, log=log, solve=solve, Eq=Eq, limit=limit, expand=expand,
          Matrix=Matrix, Max=Max, ceiling=ceiling)
SUP = str.maketrans({'⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9'})

def text(h): return re.sub(r'<[a-zA-Z/][^>]*>', '', h).replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')

def lab_expr(s, evaluate=True):
    """lab notation → SymPy: '2(x − 2)(x + 2)', '(x − 5/2)² − 9/4', '3(√5 + √3)', 'xy²'"""
    t = s.replace('−', '-').replace('×', '*')
    t = re.sub(r'([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m: '**' + m.group(1).translate(SUP), t)
    t = re.sub(r'√(\d+)', r'S(\1)', t).replace('√(', 'S(')
    t = re.sub(r'(?<=[0-9a-zA-Z)])\s*(?=[a-zA-Z(])', '*', t).replace('S*(', 'S(')
    return sp.sympify(t, locals=dict(x=x, y=y, p=p, q=q, S=sqrt), evaluate=evaluate)

def nums(s):
    t = text(s).replace('±', ' ± ')
    t = re.sub(r'(?<=\d),(?=\d{2,3})', '', t).replace('−', '-')
    out = []
    for m in re.finditer(r'(±\s*)?(-?\d+(?:\.\d+)?)(?:/(\d+))?', t):
        a = float(m.group(2)); out.append(a)
        if m.group(3): out += [float(m.group(3)), a / float(m.group(3))]
        if m.group(1): out.append(-a)
    return out

def near(a, b, rel=1e-5, ab=1e-9): return abs(a - b) <= max(ab, rel * max(1, abs(b)))

def check(it):
    c, last = it['chk'], it['steps'][-1]
    if 'n' in c:
        val = float(sp.N(eval(c['n'], NS), 15))
        if not near(val, c['v']): return f"value {val} ≠ key {c['v']}"
        shown = nums(last)
        if not any(near(n, c['v'], 1e-3, 1e-3) or near(n, 100 * c['v'], 1e-3, 1e-3) for n in shown): return f'answer {c["v"]} not shown in "{text(last)}"'
    elif 'e' in c:
        want = eval(c['e'], NS); got = lab_expr(c['s'])
        if sp.simplify(sp.nsimplify(want) - got) != 0: return f"{c['s']} ≠ {sp.simplify(want)}"
        if c.get('f'):
            raw = lab_expr(c['s'], False)
            if isinstance(raw, sp.Add): return f"{c['s']} is not in factored form"
        if c['s'] not in text(last): return f'"{c["s"]}" not in the last step'
    elif 'nf' in c:
        _, fl = sp.factor_list(eval(c['nf'], NS))
        if len(fl) != 1 or fl[0][1] != 1: return 'it does factorise'
    elif 'r' in c:
        f = eval(c['r'], NS); roots = sorted(float(r) for r in sp.real_roots(sp.Poly(f, x)))
        roots = sorted(set(round(r, 12) for r in roots))
        if len(roots) != len(c['v']) or any(not near(a, b) for a, b in zip(roots, sorted(c['v']))): return f"roots {roots} ≠ {c['v']}"
        shown = nums(last)
        if any(not any(near(n, r, 1e-3, 2e-3) for n in shown) for r in roots): return f'roots {roots} not all shown in "{text(last)}"'
        if not roots and 'no real' not in text(last): return 'no-roots answer not stated'
    elif 'sys' in c:
        eqs = [eval(e, NS) for e in c['sys']]; sol = solve(eqs, [x, y], dict=True)
        if c['v'] == 'none':
            if sol: return f'has a solution {sol}'
            if 'no solution' not in text(last): return 'answer text'
        elif c['v'] == 'many':
            if not sol or len(sol[0]) == 2: return f'not infinitely many: {sol}'
            if 'infinitely many' not in text(last): return 'answer text'
        else:
            if len(sol) != 1 or len(sol[0]) != 2: return f'not a unique solution: {sol}'
            got = [float(sol[0][x]), float(sol[0][y])]
            if any(not near(a, b) for a, b in zip(got, c['v'])): return f"{got} ≠ {c['v']}"
            shown = nums(last)
            if any(not any(near(n, v, 1e-6, 1e-6) for n in shown) for v in c['v']): return f'{c["v"]} not shown in "{text(last)}"'
    elif 'circ' in c:
        D, E, F = c['circ']; X, Y = sp.symbols('X Y', real=True)
        h, k, r2 = sp.symbols('h k r2')
        eq = sp.expand(X**2 + Y**2 + D*X + E*Y + F - ((X - h)**2 + (Y - k)**2 - r2))
        s_ = solve([eq.coeff(X, 1), eq.coeff(Y, 1), eq.subs({X: 0, Y: 0})], [h, k, r2], dict=True)[0]
        got = [float(s_[h]), float(s_[k]), float(sp.sqrt(s_[r2]))]
        if any(not near(a, b) for a, b in zip(got, c['v'])): return f"{got} ≠ {c['v']}"
        shown = nums(last)
        if any(not any(near(n, v) for n in shown) for v in c['v']): return 'centre/radius not shown'
    else:
        return 'no recognised chk'
    return None

if __name__ == '__main__':
    items = json.load(open(sys.argv[1], encoding='utf-8'))
    probs = []
    for it in items:
        try: e = check(it)
        except Exception as ex: e = 'ERROR ' + repr(ex)[:120]
        if e: probs.append((it['sec'], it['t'], e))
    print('examples verified', len(items), '· problems', probs)
