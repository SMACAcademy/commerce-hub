"""Class XII Ch 3 lab (xii03): expected answers computed here in Python, independently of the lab's JavaScript.
Expression answers were checked symbolically with sympy (scratch verify script) before being written here."""
import os as _os, math, random
from fractions import Fraction as Fr
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii03'; _os.makedirs(SH, exist_ok=True)
PI, E = math.pi, math.e

def C(a, b, k, x): return a * x * x + b * x + k
exp = {'p5': -3 * 1 * (1 + 1) ** 2, 's8a': 0, 'r11': 8 * PI * 2, 'r12': 5 / 2, 'r13': (0.25 * PI) / (PI * 0.5 ** 2),
 'y1': 2 * PI, 'y2': 8 * 4, 'y4': 40 / (2 * 10000), 'y6': PI * (25 * 3 + 7 * (7 * 3 + 24 * -4) / 25),
 'm15b': 2 * 20 + 30, 'm16b': 30 - 4 * 5, 'y9b': C(1, 2, 5000, 21) - C(1, 2, 5000, 20), 'y9c': 2 * 50 + 2,
 'z9': -1, 'il2': 1, 'q1b': E, 'q1c': (50 / 2 / 0.5) ** 2, 'q1d': 3, 'q4': 0.5, 'x33': 1, 'w4': 2,
 'o39': 20 / 2, 'o40': (6000 + 75 * 50) / (2 * 75), 'w6': 176 / 0.8, 'w8': math.sqrt(300 / (48 / 256))}
L = lambda *a: ', '.join(f'{float(x):.10g}' for x in a)
typed = {
 'i0': '-3*x*(x+2)/(1+x)^2', 'e1a': "2*y*y'", 'e1b': "3*x^2*y^5 + 5*x^3*y^4*y'", 'e1c': "1/x + 2*y'/y",
 'e1d': "(2*x + e^(x*y)*(2*x - x^2*y - x^3*y'))/(1+e^(x*y))^2", 'e2': '(y-3*x^2)/(3*y^2-x)', 'e3': 'y/x',
 'x1a': '(a*y-x^2)/(y^2-a*x)', 'x1b': '-y/x', 'x1c': '(10*x*y-9*x^2-2*y^2)/(4*x*y-5*x^2+12*y^2)', 'x1d': '-(y/x)^(2/3)',
 'x1e': '(x-y)/(x*(1+log(x*y)))', 'x5': '-1/(1+x)^2', 'p4': '1/t', 'x2a': '-1/t^2', 'x2b': '(1-log(t))/(t^2*(1+log(t)))',
 'x2c': '-b*(1-t^2)/(2*a*t)', 's8b': '-1/x^2', 's8c': '-1/(x^2-1)^(3/2)', 's9': '-2*(1+t)^3/(t^3*(t+2)^3)', 'x4a': '1/x',
 'x4b': 'e^x*(x^2+4*x+2)', 'x4c': '-(1+log(x))/(x*log(x))^2', 'x4d': '12*e^(2*x)+18*e^(3*x)', 'x6': 'm^2*y^2/(x^2-1)',
 'x7': '-x/(a^2+x^2)^(3/2)', 'x8': 'p*y/sqrt(x^2+1)', 'l6a': 'x^x*(log(x)+1)', 'l6b': 'y^2/(x*(1-y*log(x)))',
 'l7': '-(y*x^(y-1)+y^x*log(y))/(x^y*log(x)+x*y^(x-1))', 'x3a': 'y*(x*log(y)-y)/(x*(y*log(x)-x))', 'x3b': 'log(x)/(1+log(x))^2',
 'x3c': '(2*y-x)/y', 'x3d': '2*x^(log(x)-1)*log(x)',
 'r14': L(1 / 5 * 0.5 / (1 - 1 / 5)), 'y3': L(1 / (2 * math.sqrt(PI)), 4 * PI / (4 * PI)), 'y5': '3, 1/3', 'y7': L(-6 / 8 * 2), 'y8': L(1 / (18 * PI)),
 'm10a': 'x^2-2x+15000', 'm10b': '5x-x^2', 'm15a': 'x(30+x)+1500', 'm16a': '30x-2x^2', 'y9a': 'x^2+2x+5000',
 'y10a': '11-x/200', 'y10b': '11x-x^2/200', 'y10c': '11-x/100',
 'c2a': '(iv)', 'c2b': 'iii', 'c2c': 'i', 'c2d': '(i)', 'c2e': 'iv',
 't17': L(3 * 4 - 1, -1 / 11), 't18': 'x+y-2=0; y-x=0', 't19': 'x-y+2=0; x+y-2=0', 't20': '4x-y+13=0', 't21': '3x+y-3=0; 7x-y-14=0',
 't22': '3x-y-4=0; 3x+y-4=0', 't22b': 'sqrt(33)*x+3*y-4=0; sqrt(33)*x-3*y+4=0', 't23': '-b/a', 't24': '(0,0), (1,2), (-1,-2)',
 'z1a': L(3 - 1, -1 / 2), 'z1b': L(6 * 2 - 6, -1 / 6), 'z1c': L(-1 / 64, 64), 'z1d': '-1, 1', 'z2a': '9x-y-11=0; x+9y-65=0',
 'z2b': 'x-2y+4a=0; 2x+y-12a=0', 'z3': 'y=7; y=6', 'z4': '14x-y-20=0; 14x-y+12=0', 'z5': 'x-20y-7=0; 20x+y-140=0', 'z6': 'x+y-3=0',
 'z7': '(2,14), (-2,2)', 'z8': '-b/a', 'z10': '(2,2), (-2,-2)',
 'il3': '-2, 3', 'i26a': '0, 1/8', 'i26b': '1, 2, 3', 'i27a': 'increasing', 'i27b': 'decreasing', 'i27c': 'neither', 'i27d': 'increasing',
 'i28a': '(1,2) U (3,inf)', 'i28b': '(-inf,1) U (2,3)', 'i29': '-8/(x+2)^3', 'q1a': '1, 3',
 'q2a': 'increasing (1,2) U (3,inf); decreasing (-inf,1) U (2,3)', 'q2b': 'increasing (1/2,inf); decreasing (-inf,1/2)',
 'q2c': 'increasing (-inf,-2) U (0,inf); decreasing (-2,0)', 'q3': 'x/(1+x)^2', 'q5': 'increasing (0,500); decreasing (500,inf)',
 'q6a': 'p^3/3-2p^2+3p', 'q6b': 'increasing (0,1) U (3,inf); decreasing (1,3)', 'q7': '-12/(x+3)^3', 'q8': 'increasing (0,9); decreasing (9,inf)',
 'x30a': 'none, 3', 'x30b': 'none, ' + L(9 * (-2 / 3) ** 2 + 12 * (-2 / 3) + 2), 'x30c': 'none, none',
 'x31': '2, -7, 1, -8, 3, -8', 'x32': L(-2, Fr(4, 3) * -8 + 24 - 16 + 7, -1, Fr(-4, 3) + 6 - 8 + 7), 'x34': L(216 - 54 - 108 + 1, 27 - 13.5 - 54 + 1),
 'w1a': '3, 7', 'w1b': 'e, 1/e', 'w1c': L(math.sqrt(2) - 1, (2 * math.sqrt(2) - 2) * math.exp(math.sqrt(2) - 1), -1 - math.sqrt(2), -(2 + 2 * math.sqrt(2)) * math.exp(-1 - math.sqrt(2))),
 'w1d': '4, 1, 16, 25', 'w1e': '-1/2, -2, 1/2, 2',
 'o35': '8, 8', 'o36': L(12 + 4, 180 / 12 + 5), 'o37': L(8000 ** (1 / 3), 4000 / 400), 'o38': L(160 / (PI + 4), 40 * PI / (PI + 4)),
 'o41': L(29, (600 - 8 * 29) * 29 - (29 ** 2 + 78 * 29 + 2500)), 'w2': '8, 8', 'w3': 'P/4', 'w5': L(200, 200 * 200 - 3500),
 'w7': L(14, 75 - 28, (75 - 28) * 14 - (350 + 12 * 14 + 14 * 14 / 4)), 'c1a': 'i', 'c1b': 'iii', 'c1c': 'ii', 'c1d': 'iii', 'c1e': 'ii'}
alt = {'e2': '(3x^2-y)/(x-3y^2)', 'x1d': '-y^(2/3)/x^(2/3)', 'x4d': '6(2e^(2x)+3e^(3x))', 'e1a': '2y dy/dx', 'r11': '16π', 'y6': '54*pi',
 'y8': '-1/(18π)', 'y7': '1.5 m/min', 'r14': '-0.125', 'i28a': '[1,2] ∪ [3,∞)', 'q2a': 'inc (1,2)U(3,inf) ; dec (-inf,1)U(2,3)',
 't18': 'y = 2 - x; y = x', 'z3': 'y - 7 = 0 and y - 6 = 0', 'w5': '200, ₹36500', 'x1a': '(ay - x²)/(y² - ax)', 'e1c': '1/x + (2/y)y1',
 'o38': '160/(π+4), 40π/(π+4)', 'x4b': 'x^2e^x + 4xe^x + 2e^x', 'q1b': '2.71828', 'm15a': 'x² + 30x + 1500', 'w1b': '2.71828, 0.36788'}
wrong = {'x1d': '-(y/x)^(1/3)', 'q6a': 'p^3/3-2*p^2+3', 'w7': '14, 47, 83323', 'x5': '-1/(1+x^2)',
 't22': 'sqrt(33)*x+3*y-4=0; sqrt(33)*x-3*y+4=0', 'i28a': '(-inf,1) U (2,3)', 'e2': '(y-3x^2)/(3y^2+x)', 'e1a': '2y', 's9': '1/(2t+t^2)',
 'x4c': '1/(x*log(x))', 'y9b': '42', 'y5': '3', 'q2b': 'increasing (-inf,1/2); decreasing (1/2,inf)', 'x31': '2, -7, 1, -8',
 'i26a': '1/8', 'x30b': '-2, none', 'c1e': 'i', 'y8': '1/(9π)', 'z2a': '9x-y-11=0; 9x+y-65=0', 't24': '(1,2), (-1,-2)',
 'w1c': '-1, 4/e', 'y3': '1/(2*sqrt(pi)), 4', 'm15b': '71', 'x34': '55, -79', 'p5': '12', 'c2b': 'ii', 'i27c': 'increasing'}

def iv(a, b):
    f = lambda v: '-inf' if v == -math.inf else 'inf' if v == math.inf else f'{v:g}'
    return f'({f(a)},{f(b)})'
def py_gen(name, p):
    """(number) = expected ans; (str) = a typed answer the lab must accept; None = not checked here."""
    if name == 'implPt':
        Fx = p['A'] * p['m'] * p['x0'] ** (p['m'] - 1) + p['c'] * p['y0']; Fy = p['B'] * p['n'] * p['y0'] ** (p['n'] - 1) + p['c'] * p['x0']; return -Fx / Fy
    if name == 'implEx':
        return f"-({p['A'] * p['m']}*x^{p['m'] - 1}+({p['c']})*y)/({p['B'] * p['n']}*y^{p['n'] - 1}+({p['c']})*x)"
    if name == 'parRec': t = p['t0']; return (t * t + 1) / (t * t - 1)
    if name == 'parPow':
        a, m, b, n, t = p['a'], p['m'], p['b'], p['n'], p['t0']; k = b * n / (a * m)
        return k * (n - m) * t ** (n - m - 1) / (a * m * t ** (m - 1)) if p['d2'] else k * t ** (n - m)
    if name == 'sec':
        a, b, c, x0 = p['a'], p['b'], p['c'], p['x0']
        if p['k'] == 'poly': return 6 * a * x0 + 2 * b
        if p['k'] == 'exp': return a * c * c * math.exp(c * x0) + 2 * b
        return -a / x0 ** 2 + 2 * b
    if name == 'secEx': return f"{6 * p['a']}*x+({2 * p['b']})"
    if name == 'rate':
        k = p['k']
        if k == 'circle': return 2 * PI * p['r'] * p['d']
        if k == 'sphereV': return 4 * PI * p['r'] ** 2 * p['d']
        if k == 'sphereR': return p['d'] / (4 * PI * p['r'] ** 2)
        if k == 'cube': return 3 * p['x'] ** 2 * p['d']
        if k == 'ladder': assert p['x'] ** 2 + p['y'] ** 2 == p['L'] ** 2; return p['x'] * p['d'] / p['y']
        if k == 'shadow': return p['h'] * p['v'] / (p['H'] - p['h'])
        return (2 * p['a'] * p['x0'] + p['b']) * p['d']
    if name == 'marg':
        k, x0 = p['k'], p['x0']
        if k == 'mc': return 2 * p['a'] * x0 + p['b']
        if k == 'mc3': return 3 * p['a'] * x0 ** 2 + 2 * p['b'] * x0 + p['c0']
        if k == 'nth': return C(p['a'], p['b'], p['c0'], x0) - C(p['a'], p['b'], p['c0'], x0 - 1)
        return p['al'] - 2 * p['be'] * x0
    if name in ('mono', 'mono4'):
        if name == 'mono':
            r1, r2 = p['r1'], p['r2']; up = [(-math.inf, r1), (r2, math.inf)]; down = [(r1, r2)]
            inc, dec = (up, down) if p['k'] > 0 else (down, up)
        else:
            a, b, c = p['a'], p['b'], p['c']; inc, dec = [(a, b), (c, math.inf)], [(-math.inf, a), (b, c)]
        return ' U '.join(iv(*s) for s in (inc if p['ask'] == 'inc' else dec))
    if name in ('ext', 'absx'):
        k, r1, r2, d = p['k'], p['r1'], p['r2'], p['d']; f = lambda x: 2 * k * x ** 3 - 3 * k * (r1 + r2) * x ** 2 + 6 * k * r1 * r2 * x + d
        if name == 'ext': xM, xm = (r1, r2) if k > 0 else (r2, r1); return L(xM, f(xM), xm, f(xm))
        pts = [p['a']] + [x for x in (r1, r2) if p['a'] < x < p['b']] + [p['b']]; v = [f(x) for x in pts]; return L(max(v), min(v))
    if name == 'opt':
        k = p['k']
        if k == 'profit': x = (p['al'] - p['c0']) / (2 * p['be']); return L(x, (p['al'] - p['be'] * x) * x - p['k0'] - p['c0'] * x)
        if k == 'sumsq': return L(2 * p['S'] / 3, p['S'] / 3)
        if k == 'tank': V = p['s'] ** 3 / 2; side = (2 * V) ** (1 / 3); return L(round(side, 9), V / round(side, 9) ** 2)
        return (p['P0'] + p['dd'] * p['N']) / (2 * p['dd'])
    if name == 'logd':
        a, x = p['a'], p['x0']
        if p['k'] == 'xkx': return a * x ** (a * x) * (math.log(x) + 1)
        if p['k'] == 'x1x': return x ** (1 / x) * (1 - math.log(x)) / x ** 2
        return (x + a) ** x * (math.log(x + a) + x / (x + a))
    if name == 'tang':
        a, b, c, x0 = p['a'], p['b'], p['c'], p['x0']; y0 = a * x0 * x0 + b * x0 + c; m = 2 * a * x0 + b
        return f'y - ({y0}) = ({m})*(x - ({x0}))' if p['ask'] == 't' else f'({m})*(y - ({y0})) + (x - ({x0})) = 0'
    return None


# ---------- upgrade checks (2026-12-06): example dropdowns, animations, commerce cards ----------
import re, json
def bold_of(step):
    m = re.findall(r'<b>(.*?)</b>', step, re.S); t = ' '.join(m) if m else step
    t = re.sub(r'<[a-zA-Z/][^>]*>', ' ', t).replace('−', '-').replace('&lt;', '<').replace('&gt;', '>')
    return re.sub(r'(?<=\d),(?=\d)', '', t)
def toks(t):
    out = []
    for m in re.finditer(r'(-?\d+)\s+(\d+)/(\d+)|-?\d*\.?\d+(?:/\d+)?', t):
        if m.group(1): out.append(int(m.group(1)) + int(m.group(2)) / int(m.group(3)))
        else:
            x = m.group(0); a, _, b = x.partition('/'); out.append(float(a) / float(b) if b else float(a))
    return out
def close(u, v): return abs(u - v) <= max(0.006, 0.002 * abs(v)) + 1e-9
SCENE_JS = '''(() => { const p = PLAY["%s"]; if (!p) return "no player"; p.frame(0); p.frame(0.5); p.frame(1); const it = xbItems("%s")[%d], key = it.sc && it.sc.key;
  const res = JSON.parse(document.getElementById("sc-%s").dataset.res || "{}"); return key ? [key, res[key], it.sc.want != null ? it.sc.want : (it.tgt != null && typeof it.tgt !== "string") ? it.tgt : (isNaN(it.ans) ? null : it.ans)] : null; })()'''
GEN_JS = '''Array.from({length:60}, () => { const i = XB["%s"].gen(); return {tpl:i.tpl, p:i.p, ans:isNaN(i.ans) ? null : i.ans, tgt:i.tgt === undefined ? null : i.tgt, last:i.steps[i.steps.length - 1], all:i.q + i.steps.join(" ")}; })'''
SHOWN_JS = '''(() => { const l = [...document.querySelectorAll('[data-xb="%s"] .xb-st li')]; return [l.filter(x => !x.hidden).length, l.length]; })()'''
def vclose(u, v):
    if isinstance(v, list): return isinstance(u, list) and len(u) == len(v) and all(vclose(a, b) for a, b in zip(u, v))
    if isinstance(u, str) or isinstance(v, str): return u == v
    return u is not None and v is not None and close(float(u), float(v))
def py_check(tpl, p, ans, last, tgt=None):
    """Recompute a template item in Python; numeric answers are compared with ans and the bold answer,
    text answers (intervals, lists, lines, expressions) are typed into the lab's own checker. None = fine."""
    if not last.startswith('Answer:'): return 'no Answer line'
    want = py_gen(tpl, p)
    if want is None: return f'no Python check for {tpl}'
    if isinstance(want, str):
        r = pg.evaluate('([n, p, w]) => { const b = buildEx({tpl:T[n], p}); return b.check ? b.check(w) : "no check"; }', [tpl, p, want])
        return None if r == 'ok' else f'{tpl} typed {want!r} -> {r}'
    if ans is None or not close(ans, want): return f'ans {ans} vs python {want}'
    tk = toks(bold_of(last))
    return None if any(close(u, want) for u in tk[:1] + tk[-1:]) else f'bold {bold_of(last)!r} vs {want}'
def item_check(i):
    if i['proof']: return None
    if i['id'] in exp:
        w = float(exp[i['id']]); b = bold_of(i['last']); tk = toks(b)
        ok = any(close(u, w) for u in tk) or (re.search(r'(?<![a-z])e(?![a-z])', b) and close(w, math.e))
        return None if i['ans'] is not None and close(i['ans'], w) and ok else ('book', w, b[:60])
    if i['id'] in typed: return None   # non-numeric book answer: typed in and accepted in the Examples tab above
    return py_check(i['tpl'], i['p'], i['ans'], i['last']) if i['tpl'] != 'custom' else 'unchecked custom item'
CONCEPT = ['diff', 'rate', 'marg', 'mono', 'ext', 'opt', 'extra']

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Differentiation_Applications_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    proof = pg.evaluate('Object.values(EXS).filter(e => e.proof).map(e => e.id)')
    bad = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    print('examples', len(ans), '| book', len([k for k in ans if not k.startswith('g')]), '| proof cards', proof, '| mismatches', bad)
    print('not covered by exp/typed:', [k for k in ans if k not in exp and k not in typed and k not in proof])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        if k in proof: continue
        v = typed.get(k) or (f'{ans[k]:.8g}' if ans[k] is not None else None)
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
        for _ in range(25): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, tpl:e.tpl.name, p:e.p, ans:isNaN(e.ans) ? null : e.ans, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity', 'null')) or (g['ans'] is None and not g['chk'])]
    print('generators', len(gens), '| generated', len(gen), '| bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm, gf, seen = [], [], set()
    for g in gen:
        want = py_gen(g['tpl'], g['p']); seen.add(g['tpl'])
        if want is None: gm.append((g['tpl'], 'NOT CHECKED')); continue
        if isinstance(want, str):
            fb = chk(g['id'], want)
            if not fb.startswith('✓'): gf.append((g['tpl'], want, fb[:40]))
        elif g['ans'] is None or abs(g['ans'] - want) > 1e-6 * max(1, abs(want)): gm.append((g['tpl'], g['p'], g['ans'], want))
        else:
            fb = chk(g['id'], f'{want:.8g}')
            if not fb.startswith('✓'): gf.append((g['tpl'], want, fb[:40]))
    print('templates seen', sorted(seen))
    print('generator answers vs Python: mismatches', gm[:5])
    print('generated check fails', gf[:8])
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:90], '=>', g['txt'])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'), '|', pg.inner_text('#quiz')[:50].replace('\n', ' '))
    pg.click('#tabs [data-tab="which"]'); n = pg.evaluate('WITEMS.length')
    for i in range(n): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer items', n, '|', pg.inner_text('#wq')[:40].replace('\n', ' '))
    last = lambda s: pg.inner_text(s).strip().split('\n')[-1]
    # interactive widgets
    pg.click('#tabs [data-tab="diff"]')
    for i in range(5): pg.select_option('#imS', str(i)); pg.select_option('#prS', str(i)); pg.select_option('#scS', str(i))
    print('  implicit:', last('#imOut')); print('  param:', last('#prOut')); print('  second:', pg.inner_text('#scOut').split('\n')[-1])
    pg.click('#tabs [data-tab="rate"]'); pg.click('#cyEx'); print('  cylinder:', last('#cyOut')); print('  ladder:', last('#ldOut')); print('  shadow:', pg.inner_text('#shOut').strip().split('\n')[2])
    print('  balloon:', last('#bnOut'))
    pg.click('#tabs [data-tab="marg"]'); pg.click('[data-mg="0"]'); print('  marg Ex 41:', last('#mgOut'))
    pg.click('[data-mg="1"]'); print('  marg Q7:', last('#mgOut'))
    pg.click('#tabs [data-tab="mono"]'); nf = pg.evaluate('FPRE.length')
    for i in range(nf): pg.select_option('#moS', str(i)); print('  mono', i, last('#moOut'))
    pg.click('#tabs [data-tab="ext"]'); pg.select_option('#exS', '4'); print('  ext Ex 34:', last('#abOut')); print('  ext table:', pg.inner_text('#exT').split('\n')[-1])
    pg.select_option('#exS', '10'); print('  ext Q1(iii):', pg.inner_text('#exT').strip().split('\n')[-2:])
    pg.click('#tabs [data-tab="opt"]')
    for i in range(5): pg.select_option('#opS', str(i)); print('  opt', i, last('#opOut'))
    pg.click('#tabs [data-tab="extra"]'); print('  logd:', last('#lgOut')); print('  tangent:', last('#tnOut'))
    # ===== upgrade: every concept tab: animation, example dropdown, commerce cards =====
    xb_bad, xb_count, scene_bad, gen_bad, ui_bad, play_bad = [], {}, [], [], [], []
    for t in CONCEPT:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(150)
        nb = pg.evaluate('document.querySelectorAll("#main .bizcard").length')
        if nb < 2: ui_bad.append((t, 'bizcards', nb))
        for x in pg.eval_on_selector_all('#main [data-xb]', 'e => e.map(x => x.dataset.xb)'):
            its = pg.evaluate(f'xbItems("{x}").map(i => ({{t:i.t, tag:i.tag, id:i.id || null, tpl:i.tpl, p:i.p, ans:isNaN(i.ans) ? null : i.ans, tgt:i.tgt === undefined ? null : i.tgt, proof:!!i.proof, last:i.steps[i.steps.length - 1]}}))')
            fixed = [i for i in its if i['tag'] != 'New']; xb_count[x] = {g: sum(1 for i in fixed if i['tag'] == g) for g in ('Book', 'Commerce', 'Exam')}
            if len(fixed) < 10: xb_bad.append((x, 'only', len(fixed)))
            for n, i in enumerate(its):
                e = item_check(i)
                if e: xb_bad.append((x, i['t'], e))
                pg.select_option(f'[data-xb="{x}"] select', str(n))
                r = pg.evaluate(SCENE_JS % (t, x, n, t))
                if r == 'no player': scene_bad.append((t, i['t'], r))
                elif r and (r[1] is None or r[2] is None or not vclose(r[1], r[2])): scene_bad.append((t, i['t'], r))
            # generated examples: 60 per dropdown, each recomputed in Python
            for g in pg.evaluate(GEN_JS % x):
                e = py_check(g['tpl'], g['p'], g['ans'], g['last'], g['tgt'])
                if e or any(z in g['all'] for z in ('NaN', 'undefined', 'Infinity')): gen_bad.append((g['tpl'], g['p'], e))
            # UI: + 5 new, reveal one step, show all
            n0 = pg.evaluate(f'xbItems("{x}").length'); pg.click(f'[data-xb="{x}"] [data-xb-gen]'); n1 = pg.evaluate(f'xbItems("{x}").length')
            if n1 != n0 + 5: ui_bad.append((x, 'gen', n0, n1))
            pg.click(f'[data-xb="{x}"] [data-xb-step]'); a1 = pg.evaluate(SHOWN_JS % x)
            pg.click(f'[data-xb="{x}"] [data-xb-all]'); a2 = pg.evaluate(SHOWN_JS % x)
            if a1[0] != 1 or a2[0] != a2[1]: ui_bad.append((x, 'steps', a1, a2))
        # the player: play to the end, then scrub to 0, 0.5, 1
        pg.select_option('#main [data-xb] select', '0'); pg.evaluate(f'PLAY["{t}"].secs = 0.4'); pg.click(f'#pl-{t} [data-play]'); pg.wait_for_timeout(900)
        if pg.evaluate(f'PLAY["{t}"].t') < 1: play_bad.append((t, 'did not reach t = 1'))
        for v in ('0', '500', '1000'): pg.fill(f'#pl-{t} [data-scrub]', v); pg.dispatch_event(f'#pl-{t} [data-scrub]', 'input')
        pg.screenshot(path=f'{SH}/up_{t}.png', full_page=True)
    print('dropdown items (fixed, by tag)', xb_count)
    print('dropdown problems', xb_bad)
    print('scene vs answer mismatches', scene_bad)
    print('generated dropdown items checked', 60 * len(xb_count), 'problems', gen_bad[:5])
    print('dropdown/biz UI problems', ui_bad, '| player problems', play_bad)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.on('pageerror', lambda e: errs.append('mobile ' + str(e))); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
        if t in CONCEPT:
            x = m.eval_on_selector('#main [data-xb]', 'e => e.dataset.xb'); over = []
            for n in range(m.evaluate(f'xbItems("{x}").length')):
                m.select_option(f'[data-xb="{x}"] select', str(n)); m.evaluate(f'PLAY["{t}"].frame(0.5); PLAY["{t}"].frame(1)')
                if m.evaluate('document.documentElement.scrollWidth') > 392: over.append(n)
            if over: print('mobile overflow in examples', t, over[:10])
            m.screenshot(path=f'{SH}/m_up_{t}.png', full_page=True)
    print('ERRORS', errs)
