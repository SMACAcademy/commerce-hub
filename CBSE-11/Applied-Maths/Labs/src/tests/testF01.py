"""Foundation lab F1 (Algebra & Exponents Toolkit): every answer recomputed here in Python, independently of the lab.
Prints: mismatches {} · check fails [] · wrong accepted [] · generator problems [] · ui problems [] · overflow · ERRORS."""
import json, math, os, re, pathlib, shutil, subprocess, sys
from fractions import Fraction as Fr
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE.parent.parent / 'foundation-labs' / 'Algebra_Exponents_Toolkit_Lab.html'
ROOT = HERE.parents[4]  # repo root
SHOTS = HERE / 'shotsF01'; SHOTS.mkdir(exist_ok=True)
URL = FILE.as_uri()
s2, s3, s5 = math.sqrt(2), math.sqrt(3), math.sqrt(5)

# ---------- 1. expected answers of the 40 exam questions (computed here, not read from the lab) ----------
def smallest(cond, start=0):
    n = start
    while not cond(n): n += 1
    return n
a3b3 = next(a ** 3 + b ** 3 for a in range(-20, 21) for b in range(-20, 21) if a + b == 7 and a * b == 10)
cramer = lambda a1, b1, c1, a2, b2, c2: (Fr(c1 * b2 - c2 * b1, a1 * b2 - a2 * b1), Fr(a1 * c2 - a2 * c1, a1 * b2 - a2 * b1))
exp = {
 'e1': 2 ** (3 + 5 - 6), 'e2': float(1 / (Fr(1, 3) + Fr(1, 6))), 'e3': smallest(lambda x: 2 ** x == 16) + next(y for y in range(-10, 0) if Fr(3) ** y == Fr(1, 27)),
 'e5': 1 / round(125 ** (1 / 3)) ** 2, 'e6': math.sqrt(50) + math.sqrt(18) - math.sqrt(8), 'e7': 6 / (s5 - s3),
 'e9': next(x for x in range(-20, 21) if 4 ** (x + 1) == 8 ** (x - 1)) if True else None,
 'e11': smallest(lambda n: 50000 * 1.1 ** n > 100000), 'e12': round(math.log(64, 2) - math.log(81, 3) + math.log(1 / 25, 5)),
 'e14': 5 ** 2 - 2, 'e15': 103 * 97, 'e16': a3b3,
 'e19': round(((2 + 1e-7) ** 2 - 5 * (2 + 1e-7) + 6) / 1e-7, 4),
 'e21': 100 * (920 / 800 - 1), 'e22': (87 - 7) // 4 + 1, 'e23': 5 * (98.6 - 32) / 9, 'e25': float(Fr(60 + 4 - 6, 7)),
 'e26': (470 - 50) / 14, 'e28': float(cramer(3, 2, 110, 2, 5, 220)[1]), 'e30': 6 * 3 / 9,
 'e32': (4 + math.sqrt(16 + 4)) / 2, 'e36': math.sqrt(3 ** 2 + 4 ** 2 - 0), 'e38': 50 - 6 ** 2, 'e39': smallest(lambda n: 5 * 3 ** (n - 1) == 1215, 1)}
# independent checks behind the typed (non-numeric) answers
assert (5 - 2, -2 - 3) == (3, -5)                                                       # e4
assert all(3 ** (2 * x) - 4 * 3 ** x + 3 == 0 for x in (0, 1))                          # e10
pe = lambda f, g: all(abs(f(x) - g(x)) < 1e-9 for x in (-2.3, 0.7, 1.9, 4.1))
assert pe(lambda x: (2 * x - 3) ** 2, lambda x: 4 * x * x - 12 * x + 9)                 # e13
assert pe(lambda x: (2 * x + 3) * (3 * x - 1), lambda x: 6 * x * x + 7 * x - 3)         # e17
assert pe(lambda x: x * (x - 4) * (x + 4), lambda x: x ** 3 - 16 * x)                   # e18
assert cramer(3, 2, 12, 5, -3, 1) == (2, 3)                                             # e27
assert 2 / 4 == 3 / 6 != 5 / 9                                                          # e29 (a)
assert all(abs(2 * x * x - 7 * x + 3) < 1e-12 for x in (0.5, 3))                        # e31
assert all(k * k - 36 == 0 for k in (6, -6))                                            # e33
assert all(-x * x + 40 * x - 300 == 0 for x in (10, 30))                                # e34
assert pe(lambda x: (x + 5) ** 2 - 7, lambda x: x * x + 10 * x + 18)                    # e35
assert (-4 / 2, 2 / 2, math.sqrt(4 + 1 + 4)) == (-2, 1, 3)                              # e37
assert pe(lambda x: (x * x + 1) / math.sqrt(abs(x)) if x > 0 else 0, lambda x: x ** 1.5 + x ** -0.5 if x > 0 else 0)  # e40
typed = {'e4': '3, -5', 'e8': 'a', 'e10': 'x = 0 or x = 1', 'e13': '4x^2 - 12x + 9', 'e17': '(2x+3)(3x-1)', 'e18': 'x(x-4)(x+4)', 'e20': '(d)', 'e24': 'n = 2s/(a+l)',
         'e27': '2, 3', 'e29': '(a)', 'e31': '1/2, 3', 'e33': '6, -6', 'e34': '10 and 30', 'e35': '5, -7', 'e37': '(-2, 1)', 'e40': '3/2, -1/2'}
alt = [('e33', '±6'), ('e13', '4x² − 12x + 9'), ('e17', '(3x - 1)(2x + 3)'), ('e24', '2s/(l+a)'), ('e6', '6√2'), ('e7', '3(√5+√3)'), ('e25', '58/7'), ('e31', '3, 0.5'), ('e37', 'x=-2, y=1')]
wrong = [('e1', '16'), ('e4', '3, 5'), ('e8', 'b'), ('e11', '7'), ('e13', '(2x-3)^2'), ('e13', '4x^2+9'), ('e17', '6x^2+7x-3'), ('e17', '(2x-3)(3x+1)'), ('e20', 'a'),
         ('e24', 'n = 2s/a + l'), ('e27', '3, 2'), ('e31', '1/2, -3'), ('e33', '6'), ('e35', '-5, -7'), ('e37', '(2, -1)'), ('e36', '25'), ('e38', '50'), ('e9', '-5')]

# ---------- 2. independent solver for generated drill questions ----------
SUPS = {'⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-'}
def text(h):
    h = re.sub(r'<sup>(.*?)</sup>', lambda m: '^(' + m.group(1) + ')', h)
    h = re.sub(r'<sub>(.*?)</sub>', lambda m: '_' + m.group(1), h)
    h = re.sub(r'<[^>]+>', '', h)
    h = re.sub(r'[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+', lambda m: '^(' + ''.join(SUPS[c] for c in m.group()) + ')', h)
    return h.replace('−', '-').replace('×', '*').replace('·', '*').replace('÷', '/').replace('&amp;', '&')
def topy(s):
    s = text(s).replace('√', 'sqrt').replace('^', '**'); toks, i = [], 0
    while i < len(s):
        c = s[i]
        if c.isspace(): i += 1; continue
        if s.startswith('sqrt', i): toks.append(('f', 'sqrt')); i += 4; continue
        if c.isdigit() or c == '.':
            m = re.match(r'\d*\.?\d+', s[i:]); toks.append(('n', m.group())); i += len(m.group()); continue
        if c.isalpha(): toks.append(('v', c)); i += 1; continue
        if s.startswith('**', i): toks.append(('o', '**')); i += 2; continue
        toks.append((c if c in '()' else 'o', c)); i += 1
    out, prev = [], None
    for t in toks:
        if prev and prev[0] in ('n', 'v', ')') and t[0] in ('n', 'v', 'f', '('): out.append('*')
        out.append(t[1]); prev = t
    return ''.join(out)
def ev(expr, **v): return eval(topy(expr), {'sqrt': math.sqrt, '__builtins__': {}}, v)
def nums(s): return [float(Fr(x)) for x in re.findall(r'-?\d+(?:/\d+)?(?:\.\d+)?', text(s).replace(' ', ''))]
def poly_coeffs(p):  # quadratic in x
    f = lambda x: ev(p, x=x); c = f(0); a = (f(1) + f(-1)) / 2 - c; b = (f(1) - f(-1)) / 2; return a, b, c
def lin_coeffs(e):  # a x + b
    f = lambda x: ev(e, x=x); return f(1) - f(0), f(0)
close = lambda u, t, tol=1e-6: abs(u - t) <= tol * max(1, abs(t))
def solve(k, g):
    """returns the expected answer: a number, a list (ordered), a set-like sorted list ('set', [...]) or None if no rule"""
    q = text(g['q']).strip()
    if k == 'idx':
        m = re.match(r'Simplify (\S+)\^\((-?\d+)\) \* \1\^\((-?\d+)\) / \1\^\((-?\d+)\)', q)
        if m: return int(m[2]) + int(m[3]) - int(m[4])
        m = re.match(r'Simplify \((\S+)\^\((-?\d+)\)\)\^\((-?\d+)\) / \1\^\((-?\d+)\)', q)
        if m: return int(m[2]) * int(m[3]) - int(m[4])
        m = re.match(r'Evaluate \((\d+)\^\(-1\) \+ (\d+)\^\(-1\)\)\^\(-1\)', q)
        if m: return float(1 / (Fr(1, int(m[1])) + Fr(1, int(m[2]))))
        m = re.match(r'Write \(x\^\((-?\d+)\)y\^\((-?\d+)\)\)\^\((\d+)\) / \(x\^\((-?\d+)\)y\^\((-?\d+)\)\)', q)
        if m: a, b, c, d, f = map(int, m.groups()); return [a * c - d, b * c - f]
    if k == 'root':
        m = re.match(r'Evaluate (\d+)\^\((-?\d+)/(\d+)\)', q)
        if m: B, mm, n = int(m[1]), int(m[2]), int(m[3]); r = round(B ** (1 / n)); assert r ** n == B; return float(Fr(r) ** mm)
        m = re.match(r'Write sqrt?√?(\d+)|Write √(\d+)', q)
        if 'simplest form' in q:
            N = int(re.search(r'√(\d+)', q)[1]); k_ = max(f for f in range(1, N + 1) if N % (f * f) == 0); return ('surd', k_, N // (k_ * k_))
        m = re.match(r'Simplify √(\d+) \+ √(\d+) - √(\d+)', q)
        if m: return math.sqrt(int(m[1])) + math.sqrt(int(m[2])) - math.sqrt(int(m[3]))
        m = re.match(r'Rationalise (\d+)/\(√(\d+) - √(\d+)\)', q)
        if m: return int(m[1]) / (math.sqrt(int(m[2])) - math.sqrt(int(m[3])))
    if k == 'expeq':
        m = re.match(r'Solve (\d+)\^\((.+?)\) = (\d+)(?:\^\((.+?)\))?\.$', q)
        if m:
            L, R = int(m[1]), int(m[3]); a, b = lin_coeffs(m[2]); c, d = lin_coeffs(m[4]) if m[4] else (0, 1)
            return (d * math.log(R) - b * math.log(L)) / (a * math.log(L) - c * math.log(R))
        m = re.match(r'Evaluate log_(\d+) (-?[\d/,]+)\.', q)
        if m: return math.log(float(Fr(m[2].replace(',', '')))) / math.log(int(m[1]))
        m = re.match(r'At (\d+)% p\.a\. compound interest.*become (double|three times)', q)
        if m: return math.log(2 if m[2] == 'double' else 3) / math.log(1 + int(m[1]) / 100)
        m = re.match(r'Solve (\d)\^\(2x\) - (\d+)\*\1\^\(x\) \+ (\d+) = 0', q)
        if m:
            p, S, P = map(int, m.groups()); D = math.sqrt(S * S - 4 * P); return ('set', sorted(math.log((S + s) / 2, p) for s in (D, -D)))
    if k == 'expand':
        m = re.match(r'Expand and simplify (.+)\. Type', q) or re.match(r'Expand (.+)\. Type', q)
        if m: return ('poly', m[1])
        m = re.match(r'If x \+ 1/x = (\d+)', q)
        if m: return int(m[1]) ** 2 - 2
        m = re.match(r'If x - 1/x = (\d+)', q)
        if m: return int(m[1]) ** 2 + 2
        m = re.match(r'If a \+ b = (\d+) and ab = (\d+)', q)
        if m: return int(m[1]) ** 2 - 2 * int(m[2])
        m = re.match(r'Use an identity: (\d+) \* (\d+)', q)
        if m: return int(m[1]) * int(m[2])
        m = re.match(r'Use an identity: (\d+)\^\(2\)', q)
        if m: return int(m[1]) ** 2
    if k == 'factor':
        m = re.match(r'Factorise (?:completely: )?(.+?)\. Type', q) or re.match(r'Factorise completely: (.+)\.$', q)
        if m: return ('poly', m[1])
        m = re.match(r'Evaluate lim_x→(-?\d+) \((.+)\)/\((.+)\)\.', q)
        if m: a = int(m[1]); h = 1e-7; return round(ev(m[2], x=a + h) / ev(m[3], x=a + h), 4)
    if k == 'lin':
        m = re.match(r'Solve (.+) = (.+)\.$', q)
        if m and 'x/' not in q: a1, b1 = lin_coeffs(m[1]); a2, b2 = lin_coeffs(m[2]); return (b2 - b1) / (a1 - a2)
        m = re.match(r'Solve x/(\d+) \+ x/(\d+) = (\d+)\.', q)
        if m: return int(m[3]) / (1 / int(m[1]) + 1 / int(m[2]))
        m = re.match(r'A plan charges a fixed ₹(\d+) plus ₹(\d+) per unit\. A bill is ₹(\d+)', q)
        if m: return (int(m[3]) - int(m[1])) / int(m[2])
    if k == 'sim':
        m = re.match(r'Solve (.+?) = (-?\d+) and (.+?) = (-?\d+)\. Enter', q)
        if m:
            def ab(e): f = lambda x, y: ev(e, x=x, y=y); return f(1, 0) - f(0, 0), f(0, 1) - f(0, 0)
            (a1, b1), (a2, b2) = ab(m[1]), ab(m[3]); c1, c2 = int(m[2]), int(m[4]); D = a1 * b2 - a2 * b1
            return [(c1 * b2 - c2 * b1) / D, (a1 * c2 - a2 * c1) / D]
        m = re.match(r'(\d+) pens? and (\d+) notebooks? cost ₹(\d+); (\d+) pens? and (\d+) notebooks? cost ₹(\d+)\. Find the price of one (\w+)', q)
        if m:
            a1, b1, c1, a2, b2, c2 = map(int, m.groups()[:6]); x, y = cramer(a1, b1, c1, a2, b2, c2); return float(y if m[7] == 'notebook' else x)
        m = re.match(r'For what value of k do kx \+ (\d+)y = (\d+) and (\d+)x \+ (\d+)y = (\d+) have no solution', q)
        if m: b1, c1, a2, b2, c2 = map(int, m.groups()); kk = a2 * b1 / b2; assert c1 / c2 != b1 / b2; return kk
    if k == 'quad':
        m = re.match(r'Solve (.+) = 0\. Enter both roots', q)
        if m: a, b, c = poly_coeffs(m[1]); D = b * b - 4 * a * c; return ('set', sorted([(-b - math.sqrt(D)) / (2 * a), (-b + math.sqrt(D)) / (2 * a)]))
        m = re.match(r'Find the discriminant of (.+) = 0', q)
        if m: a, b, c = poly_coeffs(m[1]); return b * b - 4 * a * c
        m = re.match(r'For what values of k does x\^\(2\) \+ kx \+ (\d+) = 0 have equal roots', q)
        if m: r = 2 * math.sqrt(int(m[1])); return ('set', [-r, r])
        m = re.match(r'For (.+) = 0, find the sum and the product', q)
        if m: a, b, c = poly_coeffs(m[1]); return [-b / a, c / a]
    if k == 'csq':
        m = re.match(r'Write (.+) as \(x \+ p\)', q)
        if m: a, b, c = poly_coeffs(m[1]); return [b / 2, c - b * b / 4]
        m = re.match(r'Find the (centre|radius) of the circle (.+) = 0\.', q)
        if m:
            f = lambda x, y: ev(m[2], x=x, y=y); F0 = f(0, 0); D = f(1, 0) - 1 - F0; E = f(0, 1) - 1 - F0
            return [-D / 2, -E / 2] if m[1] == 'centre' else math.sqrt(D * D / 4 + E * E / 4 - F0)
        m = re.match(r'Find the minimum value of (.+)\.$', q)
        if m: a, b, c = poly_coeffs(m[1]); return c - b * b / 4
    if k == 'rearr':
        m = re.match(r'Make (\w) the subject of (.+) = (.+)\. Type', q)
        if m: return ('rearr', m[1], m[2], m[3])
    return None

def verify(k, g, exp_):
    """does the lab's answer (ans or ansText) match the independent expectation?"""
    if exp_ is None: return 'no rule'
    at = re.sub(r'\s*≈.*$', '', text(g['ansText'] or ''))
    if isinstance(exp_, tuple):
        kind = exp_[0]
        if kind == 'set':
            got = sorted(nums(at)) if '±' not in at else sorted([float(Fr(nums(at)[0])), -float(Fr(nums(at)[0]))])
            return len(got) == len(exp_[1]) and all(close(a, b, 1e-6) for a, b in zip(got, exp_[1]))
        if kind == 'surd':
            m = re.match(r'(\d*)√(\d+)$', at) if exp_[2] != 1 else None
            return (m and int(m[1] or 1) == exp_[1] and int(m[2]) == exp_[2]) if exp_[2] != 1 else at == str(exp_[1])
        if kind == 'poly':
            return all(close(ev(at, x=x), ev(exp_[1], x=x), 1e-9) for x in (-2.3, 0.7, 1.9, 4.1))
        if kind == 'rearr':
            t, lhs, rhs = exp_[1:]; expr = at.split('=', 1)[1]
            for trial in range(3):
                vals = {c: 1.3 + 0.37 * i + 0.11 * trial for i, c in enumerate('abcdfghiklmnpqrstuvwxyz')}
                if t in vals: del vals[t]
                vals[t] = ev(expr, **vals)
                if not close(ev(lhs, **vals), ev(rhs, **vals), 1e-9): return False
            return True
    if isinstance(exp_, list):
        got = nums(at); return len(got) == len(exp_) and all(close(a, b, 1e-6) for a, b in zip(got, exp_))
    return close(g['ans'], exp_, 1e-6) if g['ans'] is not None else close(nums(at)[0], exp_, 1e-6)

# ---------- 3. run the lab ----------
def sympy_python():
    try:
        import sympy  # noqa: F401
        return sys.executable
    except ImportError:
        for c in [os.environ.get('SYMPY_PYTHON'), r'C:\ProgramData\Anaconda3\python.exe', shutil.which('python'), shutil.which('python3')]:
            if c and pathlib.Path(c).exists() and subprocess.run([c, '-c', 'import sympy'], capture_output=True).returncode == 0: return c
    return None

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(150); pg.screenshot(path=str(SHOTS / f'{t}.png'), full_page=True)
    ui = []
    # exam questions
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    mism = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or not close(ans[k], v, 1e-9)}
    missing = [k for k in ans if k not in exp and k not in typed]
    print('examples', len(ans), 'mismatches', mism, 'unverified', missing)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for k in ans:
        v = typed.get(k) or (str(round(exp[k], 6)) if k in exp else None)
        if v is None: fails.append((k, 'NO TYPED')); continue
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append((k, v, fb[:60]))
    for k, v in alt:
        if not chk(k, v).startswith('✓'): fails.append(('alt', k, v))
    print('check fails', fails)
    print('wrong accepted', [(k, v) for k, v in wrong if chk(k, v).startswith('✓')])
    sol = pg.evaluate('store.get("fnd01:solved", []).length')
    if sol != len(ans): ui.append(f'solved count {sol} != {len(ans)}')
    for k in ['idx', 'quad', 'rearr']:
        pg.click(f'[data-gen="{k}"]')
    if pg.eval_on_selector_all('#genBox .excard', 'e => e.length') != 3: ui.append('random problems not added')
    # drills: generate many, verify each independently, and check that the lab accepts its own answer and rejects a wrong one
    gen = pg.evaluate('''() => Object.keys(FND.drills).flatMap(k => Array.from({length: 120}, () => { const g = drillNext(k);
        const own = String(g.ansText || '').replace(/<[^>]+>/g, '').replace(/\\s*≈.*$/, '');
        const ok = g.check ? g.check(own) : checkNum(String(g.ans), g.ans, g.tol);
        const bad = g.check ? g.check('999') : checkNum(String(g.ans + 1 + Math.abs(g.ans)), g.ans, g.tol);
        return {k, q: g.q, ans: isNaN(g.ans) ? null : g.ans, ansText: String(g.ansText || ''), hasCheck: !!g.check, ok, bad, nSteps: (g.steps || []).length,
                bads: /undefined|NaN|Infinity|null/.test(g.q + g.ansText + (g.steps || []).join(''))}; }))''')
    probs, unruled, counts = [], {}, {}
    for g in gen:
        counts[g['k']] = counts.get(g['k'], 0) + 1
        if g['bads']: probs.append(('bad text', g['k'], g['q'][:80]))
        if g['ans'] is None and not g['hasCheck']: probs.append(('no answer', g['k'], g['q'][:80]))
        if g['ok'] not in ('ok', 'close'): probs.append(('own answer rejected', g['k'], g['q'][:70], g['ansText']))
        if g['bad'] == 'ok': probs.append(('wrong accepted', g['k'], g['q'][:70]))
        if g['nSteps'] < 2: probs.append(('few steps', g['k']))
        e = solve(g['k'], g)
        r = verify(g['k'], g, e)
        if r == 'no rule': unruled[g['k']] = unruled.get(g['k'], 0) + 1; unruled.setdefault('_q', text(g['q'])[:90])
        elif not r: probs.append(('WRONG ANSWER', g['k'], text(g['q'])[:90], g['ansText'], e))
    print('generated', len(gen), counts, 'not independently checked', unruled)
    print('generator problems', probs[:12], len(probs))
    # readiness check, try-it, drill UI, quiz, nav ticks, bridge links
    pg.click('#tabs [data-tab="start"]'); pg.click('[data-rd="go"]')
    nready = pg.evaluate('FND.ready.length')
    for i in range(nready):
        pg.click('[data-rk="0"]'); pg.click('[data-rn]')
    res = pg.evaluate('store.get("fnd01:ready", null)')
    if not res or sum(v[1] for v in res.values()) != nready: ui.append(f'readiness result {res}')
    if 'Revise' not in pg.inner_text('[data-ready]'): ui.append('no Revise verdicts shown')
    pg.screenshot(path=str(SHOTS / 'ready_result.png'), full_page=True)
    pg.click('#tabs [data-tab="idx"]'); pg.click('[data-try] .tryo >> nth=1')
    if 'Yes!' not in pg.inner_text('[data-try] >> nth=0'): ui.append('try-it feedback')
    for i in range(6):
        g = pg.evaluate('(() => { const el = document.querySelector("[data-drill]"); return {a: el._it.ans, t: String(el._it.ansText).replace(/<[^>]+>/g, ""), c: !!el._it.check}; })()')
        pg.fill('[data-drill] input', re.sub(r'\s*≈.*$', '', g['t']) if g['c'] else str(g['a'])); pg.click('[data-dr="check"]')
        if not pg.inner_text('[data-drill] .fb').startswith('✓'): ui.append('drill own answer ' + g['t'])
        pg.click('[data-dr="next"]')
    if pg.evaluate('store.get("fnd01:drill:idx", 0)') < 5: ui.append('drill best not saved')
    if '★' not in pg.inner_text('#tabs [data-tab="idx"]'): ui.append('no star after streak 5')
    pg.click('#tabs [data-tab="quiz"]')
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    if pg.evaluate('store.get("fnd01:quizbest", null)') is None: ui.append('quiz best not saved')
    nq = pg.evaluate('QZ.bank.length'); badq = pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length) || new Set(q.opts).size !== q.opts.length).map(q => q.q)')
    if badq: ui.append(('quiz items', badq))
    badr = pg.evaluate('FND.ready.filter(q => !(q.a >= 0 && q.a < q.opts.length) || !FND.title[q.s]).map(q => q.q)')
    if badr: ui.append(('ready items', badr))
    pg.click('#tabs [data-tab="bridge"]')
    for href in pg.eval_on_selector_all('.bridge a.lnk', 'a => a.map(x => x.href)'):
        path = pathlib.Path(re.sub(r'^file:///', '', href).replace('%20', ' '))
        if not path.is_file(): ui.append('broken link ' + href)
    pg.click('.fpager .nx'); pg.wait_for_timeout(100)
    if pg.evaluate('LAB.tab') != 'ex': ui.append('pager next')
    vis = pg.evaluate('store.get("fnd01:visited", []).length')
    if vis != len(tabs): ui.append(f'visited {vis}/{len(tabs)}')
    # worked-example dropdowns (2026-12-06): every example loads into its playground without errors, sets its controls exactly,
    # Commerce examples carry their meaning, and every fixed example is recomputed by verifyF01.py (SymPy)
    xb_all, XBS = [], ['idx', 'root', 'expeq', 'expand', 'factor', 'rearr', 'lin', 'sim', 'quad', 'csq']
    for k in XBS:
        pg.click(f'#tabs [data-tab="{k}"]'); pg.wait_for_timeout(150); e0 = len(errs)
        n = pg.evaluate(f'xbItems("f1{k}").length')
        for i in range(n):
            pg.select_option(f'[data-xb="f1{k}"] select', str(i))
            bad = pg.evaluate(f"""(() => {{ const it = xbItems("f1{k}")[{i}];
              const off = Object.entries(it.set || {{}}).filter(([id, v]) => {{ const e = document.getElementById(id); if (!e) return true;
                return e.type === 'checkbox' ? e.checked !== !!v : !(e.value === String(v) || Math.abs(+e.value - +v) < 1e-9); }}).map(x => x[0]);
              if (it.bl && (BL.A !== it.bl[0] || BL.x0 !== it.bl[4])) off.push('balance');
              return off; }})()""")
            if bad: ui.append(('example did not load', k, i, bad))
        pg.click(f'[data-xb="f1{k}"] [data-xb-step]'); pg.click(f'[data-xb="f1{k}"] [data-xb-all]')
        if pg.inner_text(f'[data-xb="f1{k}"] .xb-n').split(' / ')[0] != pg.inner_text(f'[data-xb="f1{k}"] .xb-n').split(' / ')[1].split(' ')[0]: ui.append(('show all steps', k))
        pg.click(f'[data-xb="f1{k}"] [data-xb-gen]'); pg.wait_for_timeout(50)
        its = pg.evaluate(f'xbItems("f1{k}").map(it => ({{t: it.t, tag: it.tag, q: it.q, steps: it.steps, biz: it.biz || "", chk: it.chk || null}}))')
        if len(errs) > e0: ui.append(('example errors', k, errs[e0:e0 + 2]))
        cards = pg.evaluate('document.querySelectorAll(".bizcard").length')
        if cards < 3: ui.append(('commerce cards', k, cards))
        tags = {}
        for it in its:
            tags[it['tag']] = tags.get(it['tag'], 0) + 1
            if not it['steps']: ui.append(('example without steps', k, it['t']))
            if it['tag'] != 'New':
                if 'Answer:' not in it['steps'][-1]: ui.append(('last step is not an Answer', k, it['t']))
                if not it['chk']: ui.append(('example without chk', k, it['t']))
                else: xb_all.append(dict(it, sec=k))
            if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce example without its meaning', k, it['t']))
            if re.search(r'undefined|NaN|Infinity|null', it['q'] + ''.join(it['steps'])): ui.append(('bad text', k, it['t']))
        if not all(tags.get(t) for t in ('Core', 'Commerce', 'Exam', 'New')): ui.append(('example tags', k, tags))
    out = SHOTS / 'xb.json'; out.write_text(json.dumps(xb_all, ensure_ascii=False), encoding='utf-8')
    py = sympy_python()
    if not py: ui.append('no SymPy python: examples not verified')
    else:
        r = subprocess.run([py, str(HERE / 'verifyF01.py'), str(out)], capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'PYTHONUTF8': '1'})
        print((r.stdout + r.stderr).strip())
    print('dropdown examples', sum(1 for _ in xb_all), 'fixed + new', {k: pg.evaluate(f'xbItems("f1{k}").length') for k in XBS})
    print('quiz bank', nq, '· readiness', nready, '· progress:', pg.inner_text('#prog').replace('\n', ' '))
    print('ui problems', ui)
    # phone width
    m = b.new_page(viewport={'width': 390, 'height': 800}); m.goto(URL); m.wait_for_timeout(400); over = []
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(120)
        w = m.evaluate('document.documentElement.scrollWidth - innerWidth')
        if w > 0: over.append((t, w))
        m.screenshot(path=str(SHOTS / f'm_{t}.png'), full_page=True)
    print('overflow 390', over)
    print('ERRORS', errs)
    b.close()
