"""Class XII Ch 10 lab (xii10): expected answers computed here in Python (exact fractions), independently of the lab's JavaScript."""
import os as _os, random, re
from fractions import Fraction as Fr
from itertools import combinations
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii10'; _os.makedirs(SH, exist_ok=True)

# ---------- an independent LP solver: corners by brute force, unboundedness by a big box ----------
def F(v): return Fr(v).limit_denominator(10**6) if isinstance(v, float) else Fr(v)
def C(a, b, op, c): return (F(a), F(b), op, F(c))
def ok(cons, x, y):
    if x < 0 or y < 0: return False
    for a, b, op, c in cons:
        v = a * x + b * y
        if (op == '<=' and v > c) or (op == '>=' and v < c): return False
    return True
def corners(cons):
    lines = [(a, b, c) for a, b, _, c in cons] + [(Fr(1), Fr(0), Fr(0)), (Fr(0), Fr(1), Fr(0))]
    pts = set()
    for (a1, b1, c1), (a2, b2, c2) in combinations(lines, 2):
        D = a1 * b2 - a2 * b1
        if D == 0: continue
        x, y = (c1 * b2 - c2 * b1) / D, (a1 * c2 - a2 * c1) / D
        if ok(cons, x, y): pts.add((x, y))
    return sorted(pts)
def solve(cons, obj, sense):
    """-> ('empty'|'none'|'opt', value, optimal corners)"""
    cons = [C(*c) for c in cons]; a, b, k = (F(v) for v in obj)
    P = corners(cons)
    if not P: return 'empty', None, []
    Z = lambda p: a * p[0] + b * p[1] + k; s = 1 if sense == 'max' else -1
    best = max(s * Z(p) for p in P) * s
    M = 10**5   # the same LP inside a huge box: if it can do better, the original has no optimum
    PB = corners(cons + [C(1, 0, '<=', M), C(0, 1, '<=', M)])
    if max(s * Z(p) for p in PB) * s != best: return 'none', None, []
    return 'opt', best, [p for p in P if Z(p) == best]

E6 = [(3, 5, '<=', 15), (5, 2, '<=', 10)]; E7 = [(1, 2, '<=', 5), (1, 1, '<=', 4)]; E8 = [(2, 1, '>=', 3), (1, 2, '>=', 6)]; E9 = [(2, 1, '>=', 3), (-1, 1, '>=', 0)]
E10 = [(1, -1, '<=', -1), (1, -1, '>=', 0)]; E11 = [(1, 3, '>=', 3), (1, 1, '>=', 2)]; E12 = [(4, 6, '<=', 360), (3, 0, '<=', 180), (0, 5, '<=', 200)]; E13 = [(4, 1, '>=', 20), (2, 3, '>=', 30)]
Q6 = [[(-2, 1, '<=', 1), (1, 0, '<=', 2), (1, 1, '<=', 3)], [(2, 3, '>=', 1)], [(-1, 3, '<=', 10), (1, 1, '<=', 6), (1, -1, '<=', 2)], [(-0.5, 1, '<=', 2), (1, -1, '<=', -1)], [(1, -2, '<=', 1), (1, 2, '<=', 6), (1, -1, '>=', 3)]]
Q7 = [(1, 1, '<=', 14), (2, 1, '<=', 24), (3, 2, '>=', 14)]; Q8 = [(1, 4, '<=', 8), (1, 2, '<=', 4)]
# formulations built here from the story data (not from the lab)
def cost_lin(f):  # a linear function of x, y -> (a, b, k)
    k = f(0, 0); return f(1, 0) - k, f(0, 1) - k, k
def transport(S, D, Cm):
    s1, s2 = S; d1, d2, d3 = D
    f = lambda x, y: Cm[0][0] * x + Cm[0][1] * y + Cm[0][2] * (s1 - x - y) + Cm[1][0] * (d1 - x) + Cm[1][1] * (d2 - y) + Cm[1][2] * (s2 - (d1 - x) - (d2 - y))
    return [(1, 1, '<=', s1), (1, 0, '<=', d1), (0, 1, '<=', d2), (1, 1, '>=', d1 + d2 - s2)], cost_lin(f)
EX4c, EX4o = transport([8, 6], [5, 5, 4], [[16, 10, 15], [10, 12, 10]]); Q3c, Q3o = transport([30, 20], [15, 20, 15], [[40, 20, 30], [20, 60, 40]])
inspA, inspB = 40 + 20 * Fr(2, 100) * 25, 30 + 20 * Fr(5, 100) * 15                  # Ex 5: ₹50, ₹45 an hour
g1c, g2c = 8 * (5 + 3 * Fr(4, 100) * 20), 8 * (4 + 3 * Fr(8, 100) * 14)              # Q5: ₹59.20, ₹58.88 a day
PROB = {  # id -> (cons, obj (a, b, k), sense)
 'e6':(E6, (5, 3, 0), 'max'), 'e11':(E11, (3, 5, 0), 'min'), 'e12':(E12, (15, 10, 0), 'max'), 'e13':(E13, (18, 10, 0), 'min'), 'q6i':(Q6[0], (3, 2, 0), 'max'), 'q6iii':(Q6[2], (-1, 2, 0), 'min'),
 'q7':(Q7, (4, -2, 0), 'min'), 'q8':(Q8, (3, 9, 0), 'max'), 'q9':([Q6[0][0], Q6[0][2], Q6[0][1]], (3, 2, 0), 'max'),
 'f1s':([(1, 1, '<=', 20), (360, 240, '<=', 57600)], (22, 18, 0), 'max'), 'f1t':([(1, 1, '<=', 20), (360, 240, '<=', 5760)], (22, 18, 0), 'max'), 'f2s':([(2, 5, '<=', 16), (6, 0, '<=', 30)], (2, 10, 0), 'max'),
 'f3s':([(10, 6, '<=', 1000), (5, 4, '<=', 600)], (30, 20, 0), 'max'), 'f4s':([(36, 6, '>=', 108), (3, 12, '>=', 36), (20, 10, '>=', 100)], (20, 40, 0), 'min'), 'f5s':(EX4c, EX4o, 'min'),
 'f6s':([(8 * 25, 10 * 15, '>=', 1800), (1, 0, '<=', 8), (0, 1, '<=', 8)], (8 * inspA, 10 * inspB, 0), 'min'),
 'q1s':([(10, 4, '>=', 20), (5, 5, '>=', 20), (2, 6, '>=', 13)], (Fr(6, 10), 1, 0), 'min'), 'q2s':([(2, 4, '>=', 40), (3, 2, '>=', 50)], (5, Fr(5, 2), 0), 'min'), 'q3s':(Q3c, Q3o, 'min'),
 'q4s':([(1, 1, '<=', 50), (20, 10, '<=', 800)], (10500, 9000, 0), 'max'), 'q5s':([(160, 112, '>=', 1500), (1, 0, '<=', 10), (0, 1, '<=', 15)], (g1c, g2c, 0), 'min'),
 'k4':([(2, 1, '>=', 8), (1, 1, '>=', 6)], (3, 2, 0), 'min'), 'k5':([(1, 2, '<=', 8), (3, 1, '<=', 9)], (1, 1, 0), 'max'), 'k6':([(1, 1, '<=', 4)], (3, 4, 0), 'max'), 'k7':([(1, 1, '>=', 4), (1, 3, '>=', 6)], (2, 1, 0), 'min'),
 'k8':([(200, 100, '<=', 5000), (25, 50, '<=', 1000)], (40, 30, 0), 'max'), 'k11':([(200, 100, '<=', 5000), (25, 50, '<=', 1000)], (40, 80, 0), 'max'),
 'e7':(E7, (2, 4, 0), 'max'), 'e8':(E8, (1, 2, 0), 'min'), 'e9':(E9, (6, 1, 0), 'max'), 'e10':(E10, (1, 1, 0), 'max'), 'q6ii':(Q6[1], (5, -2, 0), 'min'), 'q6iv':(Q6[3], (-1, 2, 0), 'max'),
 'q6v':(Q6[4], (5, 4, 0), 'max'), 'k9':([(1, 1, '>=', 3), (1, 0, '<=', 4)], (1, 2, 0), 'max'), 'k10':([(1, 1, '<=', 2), (1, 1, '>=', 5)], (1, 1, 0), 'max')}
SOL = {k: solve(*v) for k, v in PROB.items()}
exp = {k: float(s[1]) for k, s in SOL.items() if s[0] == 'opt'}
cz = lambda pts, a, b, f: f(a * x + b * y for x, y in pts)
exp.update({'k1':cz([(2, 3), (1, 7), (4, 9)], 1, 2, max), 'k2':cz([(2, 3), (1, 7), (4, 9)], 1, 2, min), 'k3':cz([(0, 0), (5, 0), (3, 4), (0, 5)], 4, 3, max)})
print('Python: Rajat 57,600 ->', SOL['f1s'][1], '| 5,760 ->', SOL['f1t'][1], SOL['f1t'][2], '| Ex 5 ->', SOL['f6s'][1], SOL['f6s'][2], '| Q7 ->', SOL['q7'][1], SOL['q7'][2], '| Ex4 obj', EX4o, '| Q3 obj', Q3o)
def fs(v): v = Fr(v); return str(v.numerator) if v.denominator == 1 else f'{v.numerator}/{v.denominator}'
def P(p): return f'({fs(p[0])}, {fs(p[1])})'
def plist(cons): return ', '.join(P(p) for p in corners([C(*c) for c in cons]))
outcome = {k: ('no feasible region' if s[0] == 'empty' else 'no maximum' if PROB[k][2] == 'max' else 'no minimum') for k, s in SOL.items() if s[0] != 'opt'}
print('Python outcomes:', outcome)
LP = lambda sense, o, cons: f"{'Max' if sense == 'max' else 'Min'} Z = {o[0]}x + {o[1]}y" + (f' + {o[2]}' if o[2] else '') + '; ' + '; '.join(f'{a}x + {b}y {op} {c}' for a, b, op, c in cons)
typed = dict(outcome)
typed.update({'t1':'c', 't2':'(c)', 't3':'proportionality', 't4':'divisibility', 't5':'diet problem', 't6':'no', 't7':'yes', 't8':'yes',
 'f1':LP('max', (22, 18, 0), [(1, 1, '<=', 20), (360, 240, '<=', 57600)]), 'f2':LP('max', (2, 10, 0), [(2, 5, '<=', 16), (6, 0, '<=', 30)]), 'f3':LP('max', (30, 20, 0), [(10, 6, '<=', 1000), (5, 4, '<=', 600)]),
 'f4':LP('min', (20, 40, 0), [(36, 6, '>=', 108), (3, 12, '>=', 36), (20, 10, '>=', 100)]), 'f5':LP('min', EX4o, EX4c).replace('+ -', '- '), 'f6':LP('min', (8 * inspA, 10 * inspB, 0), PROB['f6s'][0]),
 'q1':LP('min', (0.6, 1, 0), PROB['q1s'][0]), 'q2':LP('min', (5, 2.5, 0), PROB['q2s'][0]), 'q3':LP('min', Q3o, Q3c).replace('+ -', '- '), 'q4':LP('max', (10500, 9000, 0), PROB['q4s'][0]),
 'q5':LP('min', (float(g1c), float(g2c), 0), PROB['q5s'][0]),
 'g1':'towards O', 'g2':'away from O', 'g3':'(5, 0), (0, 3)', 'g4':'(15, 0), (0, 10)', 'g9':'c', 'g10':'yes', 'k12':'no', 'k13':'c'})
for gid, (l1, l2) in {'g5':((3, 5, 15), (5, 2, 10)), 'g6':((4, 1, 20), (2, 3, 30)), 'g7':((1, 3, 3), (1, 1, 2)), 'g8':((1, 2, 8), (3, 1, 9))}.items():
    D = Fr(l1[0] * l2[1] - l2[0] * l1[1]); typed[gid] = P(((l1[2] * l2[1] - l2[2] * l1[1]) / D, (l1[0] * l2[2] - l2[0] * l1[2]) / D))
for cid, k in {'c6':'e6', 'c7':'e7', 'c11':'e11', 'c12':'e12', 'c13':'e13', 'cq6i':'q6i', 'cq6iii':'q6iii', 'cq6iv':'q6iv', 'cq7':'q7', 'cex4':'f5s'}.items(): typed[cid] = plist(PROB[k][0])
for pid, k in {'pq6iii':'q6iii', 'i12':'e12', 'i13':'e13', 'i8':'q8', 'i9':'q9', 'i7':'q7'}.items(): typed[pid] = P(SOL[k][2][0])
print('Python corner sets:', {k: typed[k] for k in ('c6', 'c12', 'cq6iv', 'cq7', 'cex4')})
alt = {'e6':'Max Z = 235/19 at x = 20/19, y = 45/19', 'e12':'1100 at (60, 20)', 'q4s':'₹4,95,000', 'q7':'Min Z = −28 at (0, 14)', 'e7':'10 at (1, 2)', 'e8':'6 at (2, 2)', 'f6s':'3800 at (8, 4/3)',
 'e9':'Z has no maximum (unbounded)', 'q6v':'No feasible solution: the region is empty', 'k10':'infeasible', 'q6ii':'minimum does not exist',
 'f1':'Maximise Z = 22x+18y subject to x+y≤20, 3x+2y≤480, x, y ≥ 0', 'f4':'min z = 20x + 40y; 6x + y >= 18; x + 4y >= 12; 2x + y >= 10; x >= 0; y >= 0', 'f2':'Max Z = 2x + 10y, 2x + 5y <= 16, x <= 5',
 'q4':'Max Z = 10,500x + 9,000y; x + y <= 50; 2x + y <= 80', 'f5':'Min Z = 190 + x - 7y; x + y <= 8; x <= 5; y <= 5; 4 <= x + y', 'g3':'(0, 3) and (5, 0)', 'c6':'(2, 0), (0, 0), (20/19, 45/19), (0, 3)',
 'g1':'towards the origin', 'i13':'x = 3, y = 8', 't1':'option c', 'g10':'Yes', 'k12':'No'}
wrong = {'e6':'12', 'e12':'1100 at (30, 40)', 'q7':'20 at (8, 6)', 'q6ii':'-2/3', 'q6v':'unbounded', 'e9':'7', 'e10':'unbounded', 'k9':'6', 'e7':'10 at (2, 1)', 'e8':'no solution', 'k11':'1600 at (25, 0)',
 'f1':'Max Z = 22x + 18y; x + y >= 20; 360x + 240y <= 57600', 'f4':'Min Z = 20x + 40y; 36x + 6y <= 108; 3x + 12y >= 36; 20x + 10y >= 100', 'f2':'Max Z = 2x + 10y; 2x + 5y <= 16', 'q2':'Min Z = 5x + 2.5y; 2x + 4y >= 0; 3x + 2y >= 50',
 'f5':'Min Z = 21x - 7y + 90; x + y <= 8; x <= 5; y <= 5; x + y >= 4', 'f6':'Min Z = 400x + 450y; 4x + 3y >= 120; x <= 8; y <= 10', 'g1':'away from O', 'g2':'towards O', 'g5':'(1, 2)',
 'c6':'(0, 0), (2, 0), (0, 3)', 'c12':'(0, 0), (60, 0), (60, 20), (30, 40), (0, 40), (0, 60)', 'i12':'(30, 40)', 'pq6iii':'(0, 0)', 't6':'yes', 'k12':'yes', 'k13':'b', 't3':'certainty', 'q4s':'4,50,000'}

def py_gen(g):
    """Recompute a generated problem in Python from its parameters. Returns None when it agrees, else a description."""
    p, t = g['p'], g['tpl']
    if t == 'lp':
        cons = [(c['a'], c['b'], c['op'], c['c']) for c in p['cons']]
        if p['ask'] == 'corners':
            want = {(Fr(x).limit_denominator(1000), Fr(y).limit_denominator(1000)) for x, y in corners([C(*c) for c in cons])}
            got = {(Fr(a).limit_denominator(1000), Fr(b).limit_denominator(1000)) for a, b in re.findall(r'\(([-\d./]+), ([-\d./]+)\)', g['txt'].replace('−', '-'))}
            return None if want == got and all(x.denominator == 1 and y.denominator == 1 for x, y in want) else ('corners', want, got)
        o = p['obj']; kind, v, at = solve(cons, (o['a'], o['b'], o.get('k', 0)), p['sense'])
        if kind == 'empty': return None if 'No feasible' in g['txt'] else ('empty', g['txt'])
        if kind == 'none': return None if g['txt'].startswith('No m') else ('none', g['txt'])
        if p['ask'] == 'point':
            pts = [(Fr(a), Fr(b)) for a, b in re.findall(r'\(([-\d]+), ([-\d]+)\)', g['txt'].replace('−', '-'))]
            return None if pts and all(q in at for q in pts) and pts[0] in at else ('point', at, g['txt'])
        return None if g['ans'] is not None and abs(g['ans'] - float(v)) < 1e-9 * max(1, abs(v)) and all(x.denominator == 1 and y.denominator == 1 for x, y in at) else ('value', v, g['ans'])
    if t == 'feas':
        good = ok([C(c['a'], c['b'], c['op'], c['c']) for c in p['cons']], Fr(p['x']), Fr(p['y'])); return None if g['txt'] == ('Yes' if good else 'No') else ('feas', good)
    if t == 'side':
        tw = (p['op'] == '<=' and 0 <= p['c']) or (p['op'] == '>=' and 0 >= p['c']); return None if g['txt'] == ('towards O' if tw else 'away from O') else ('side', tw)
    if t == 'icpt': return None if g['txt'] == f"({fs(Fr(p['c'], p['a']))}, 0) and (0, {fs(Fr(p['c'], p['b']))})" else ('icpt', g['txt'])
    if t == 'meet':
        l1, l2 = p['l1'], p['l2']; D = Fr(l1['a'] * l2['b'] - l2['a'] * l1['b'])
        w = ((l1['c'] * l2['b'] - l2['c'] * l1['b']) / D, (l1['a'] * l2['c'] - l2['a'] * l1['c']) / D)
        return None if g['txt'] == P(w) and w[0].denominator == 1 and w[1].denominator == 1 else ('meet', w, g['txt'])
    if t == 'lpp':   # rebuild the LPP from the story data and type it back
        if 'tr' in p: cons, o = transport(p['tr']['S'], p['tr']['D'], p['tr']['C'])
        else: cons, o = [(r['u'][0], r['u'][1], '>=' if r['kind'] == 'need' else '<=', r['amt']) for r in p['rows']], (p['obj']['u'][0], p['obj']['u'][1], 0)
        g['mine'] = LP(p['goal'], o, cons).replace('+ -', '- '); return None
    return ('unknown tpl', t)

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Linear_Programming_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    print('examples', len(ans), '| book/self-check sources', pg.evaluate("Object.values(EXS).filter(e => !/Random/.test(e.src)).length"), '| mismatches', bad)
    print('not covered by exp/typed:', [k for k in ans if k not in exp and k not in typed])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        v = typed.get(k) or (str(round(ans[k], 4)) if ans[k] is not None else None)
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
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity', 'null')) or (g['ans'] is None and not g['chk'])]
    print('generators', gens, '| generated', len(gen), '| bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm = [(g['tpl'], g['q'][:90], r) for g in gen for r in [py_gen(g)] if r is not None]
    print('generator answers vs Python: mismatches', gm[:5])
    gf = []
    for g in gen:
        if g['tpl'] == 'lpp': v = g['mine']
        else: v = g['txt'] if g['ans'] is None else str(round(g['ans'], 4))
        fb = chk(g['id'], v.replace('₹', ''))
        if not fb.startswith('✓'): gf.append((g['tpl'], v, fb[:40]))
    print('generated check fails', gf[:6])
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:90], '=>', g['txt'][:80])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'))
    pg.click('#tabs [data-tab="which"]')
    n = pg.evaluate('WITEMS.length')
    for i in range(n): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer (', n, 'items):', pg.inner_text('#wq')[:40].replace('\n', ' '))
    # interactive widgets
    pg.click('#tabs [data-tab="form"]'); pg.select_option('#fmS', '2'); pg.select_option('#fmR0', 'need'); pg.select_option('#fmR1', 'need'); pg.select_option('#fmR2', 'need'); pg.select_option('#fmG', 'min'); pg.click('#fmChk')
    print('  form check:', pg.inner_text('#fmOut')[:120])
    pg.click('[data-tr="30,20,15,20,15,40,20,30,20,60,40"]'); print('  transport:', pg.inner_text('#trOut').split('\n')[-1])
    for i in range(12): pg.click('.fdo >> nth=0'); pg.click('#fdNext')
    print('  words drill:', pg.inner_text('#fdBox')[:30])
    pg.click('#trSolve'); pg.wait_for_timeout(200); print('  transport → optimise:', pg.inner_text('#opOut').split('\n')[-1])
    pg.click('#tabs [data-tab="graph"]'); pg.click('[data-gp="3"]'); print('  graph y − x ≥ 0:', pg.inner_text('#gOut').split('\n')[-1])
    for i in range(5): pg.click('.sdo >> nth=0'); pg.click('#sdNext')
    pg.click('#tabs [data-tab="region"]'); pg.click('[data-pre="12"]'); pg.wait_for_timeout(150); print('  region Q6(v):', pg.inner_text('#rgInfo')[:80])
    pg.click('[data-pre="6"]'); pg.wait_for_timeout(150); pg.fill('#ptX', '30'); pg.fill('#ptY', '40'); pg.dispatch_event('#ptY', 'input'); print('  region Ex 12 corners:', pg.inner_text('#rgCorners').replace('\n', ' ')[:160], '| point:', pg.inner_text('#ptOut').split('\n')[-1])
    pg.click('#tabs [data-tab="opt"]')
    for k, nm in [(3, 'Ex 9'), (2, 'Ex 8'), (7, 'Ex 13'), (13, 'Q7'), (4, 'Ex 10')]:
        pg.click(f'[data-pre="{k}"]'); pg.wait_for_timeout(150); print(f'  optimise {nm}:', pg.inner_text('#opOut').split('\n')[-1])
    pg.screenshot(path=f'{SH}/opt_ex10.png', full_page=True)
    pg.click('#tabs [data-tab="extra"]'); pg.click('[data-pre="7"]'); pg.wait_for_timeout(150); pg.click('#isoBest'); print('  iso Ex 13:', pg.inner_text('#isoOut').split('\n')[0][:120])
    pg.screenshot(path=f'{SH}/extra_best.png', full_page=True)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    # ---------- upgrade (2026-12-06): example dropdown + animation + commerce cards on every concept tab ----------
    ZT = {'form':'lzfm', 'graph':'lzgr', 'region':'lzrg', 'opt':'lzop', 'extra':'lzis'}
    strip = lambda h: re.sub(r'<[^>]*>', '', h).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
    def frs(s): s = s.replace('−', '-').replace(',', ''); return Fr(s) if '/' in s else F(float(s))
    def ptsof(s): return [(frs(a), frs(b)) for a, b in re.findall(r'\(([-−\d./,]+), ([-−\d./,]+)\)', s)]
    def py_bold(x, bold):
        """recompute the item in Python and compare with the bold answer text; None = agrees"""
        p, t = x['p'], x['tpl']
        if t == 'custom':
            if x['id'] == 'g9':
                pts = [(1, 2), (2, 1), (2, 3), (-3, 2)]; i = [k for k, (u, v) in enumerate(pts) if 2 * u + 3 * v - 12 > 0]; want = f'({"abcd"[i[0]]}) {P(pts[i[0]])}' if len(i) == 1 else None
            elif x['id'] == 'g10': want = 'Yes' if 1 - 0 >= 0 else 'No'
            elif x['id'] == 'k12': want = 'No'      # an unbounded region: the best corner value is only a candidate (Theorem 2 (ii))
            elif x['id'] == 'k13':
                # same Z at (3, 4) and (0, 5): 3p + 4q = 5q  =>  q = 3p (option c)
                opts = {'a':(1, 1), 'b':(3, 1), 'c':(1, 3), 'd':(1, 2)}; good = [k for k, (pp, qq) in opts.items() if 3 * pp + 4 * qq == 5 * qq]; want = f'({good[0]}) q = 3p' if good == ['c'] else None
            else: return ('custom not covered', x['id'])
            return None if bold == want else ('custom', x['id'], bold, want)
        if t == 'cz':
            Z = [F(p['obj']['a']) * F(u) + F(p['obj']['b']) * F(v) for u, v in p['pts']]; best = max(Z) if p['sense'] == 'max' else min(Z)
            at = [(F(u), F(v)) for (u, v), z in zip(p['pts'], Z) if z == best]
            mz = re.search(r'Z = ([-−\d,./]+)', bold); return None if mz and frs(mz.group(1)) == best and ptsof(strip(x['last'])) == at else ('cz', x['id'], bold, best)
        if t == 'feas':
            good = ok([C(c['a'], c['b'], c['op'], c['c']) for c in p['cons']], F(p['x']), F(p['y'])); return None if bold == ('Yes' if good else 'No') else ('feas', x['id'], bold, good)
        if t == 'side':
            tw = (p['op'] == '<=' and 0 <= p['c']) or (p['op'] == '>=' and 0 >= p['c']); return None if bold == ('shade towards O' if tw else 'shade away from O') else ('side', x['id'], bold)
        if t == 'icpt': return None if bold == f"({fs(F(p['c']) / F(p['a']))}, 0) and (0, {fs(F(p['c']) / F(p['b']))})" else ('icpt', x['id'], bold)
        if t == 'meet':
            l1, l2 = p['l1'], p['l2']; D = F(l1['a']) * F(l2['b']) - F(l2['a']) * F(l1['b'])
            w = ((F(l1['c']) * F(l2['b']) - F(l2['c']) * F(l1['b'])) / D, (F(l1['a']) * F(l2['c']) - F(l2['a']) * F(l1['c'])) / D); return None if ptsof(bold) == [w] else ('meet', x['id'], bold, P(w))
        if t == 'lp':
            cons = [(c['a'], c['b'], c['op'], c['c']) for c in p['cons']]
            if p['ask'] == 'corners':
                want = set(corners([C(*c) for c in cons])); return None if set(ptsof(bold)) == want and len(ptsof(bold)) == len(want) else ('corners', x['id'], bold, sorted(want))
            o = p['obj']; kind, v, at = solve(cons, (o['a'], o['b'], o.get('k', 0)), p['sense'])
            if kind == 'empty': return None if bold == 'No feasible solution' else ('empty', x['id'], bold)
            if kind == 'none': return None if bold == f"Z has no {'maximum' if p['sense'] == 'max' else 'minimum'}" else ('none', x['id'], bold)
            if p['ask'] == 'point': got = ptsof(bold); return None if got and all(q in at for q in got) else ('point', x['id'], bold, at)
            mz = re.search(r'Z = ([-−\d,./]+)', bold); got = ptsof(bold)
            return None if mz and frs(mz.group(1)) == v and got and all(q in at for q in got) and (x['ans'] is None or abs(x['ans'] - float(v)) < 1e-9 * max(1, abs(float(v)))) else ('value', x['id'], bold, v, at)
        if t == 'lpp':
            if x['id'] in typed: return ('lppT', typed[x['id']])
            if 'tr' in p: cons, o = transport(p['tr']['S'], p['tr']['D'], p['tr']['C'])
            elif 'rows' in p: cons, o = [(r['u'][0], r['u'][1], '>=' if r['kind'] == 'need' else '<=', r['amt']) for r in p['rows']], (p['obj']['u'][0], p['obj']['u'][1], 0)
            else: return ('lpp not covered', x['id'])
            return ('lppT', LP(p['goal'], o, cons).replace('+ -', '- '))
        return ('unknown tpl', t)
    JSI = 'k => xbItems(k).map(x => ({id:x.id, tag:x.tag, tpl:x.tpl, p:x.p, ans:isNaN(x.ans) ? null : x.ans, txt:x.ansText, last:x.steps[x.steps.length - 1], all:x.q + " " + x.steps.join(" ") + " " + x.t}))'
    def check_item(k, i, x, tag):
        last = x['last']; mb = re.search(r'<b>(.*?)</b>', last)
        if not last.startswith('Answer:') or not mb: return (tag, x['id'], 'no bold Answer line')
        r = py_bold(x, strip(mb.group(1)))
        if r and r[0] == 'lppT':   # a formulation: the LPP built here from the story data must be accepted by the item's own checker
            v = pg.evaluate('([k, i, v]) => xbItems(k)[i].chk(v)', [k, i, r[1]]); return None if v == 'ok' else (tag, x['id'], 'lpp typed', r[1], v)
        return r and (tag,) + r
    xb_cnt, xb_bad, load_bad, gen_bad, play_bad, biz_bad, ngen = {}, [], [], [], [], [], 0
    for tab, k in ZT.items():
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(150)
        nb = pg.evaluate('document.querySelectorAll("#main .bizcard").length')
        if nb < 2: biz_bad.append((tab, nb))
        items = pg.evaluate(JSI, k); fixed = [x for x in items if x['tag'] != 'New']
        xb_cnt[tab] = {g: sum(1 for x in fixed if x['tag'] == g) for g in ('Book', 'Commerce', 'Exam')}
        if len(fixed) < 10: xb_bad.append((tab, 'only', len(fixed)))
        for i, x in enumerate(items):
            if x['tag'] == 'New': continue
            r = check_item(k, i, x, tab)
            if r: xb_bad.append(r)
        pg.select_option(f'[data-xb="{k}"] select', '0')
        pg.click(f'[data-xb="{k}"] [data-xb-step]'); n1 = pg.evaluate(f'[...document.querySelectorAll(\'[data-xb="{k}"] .xb-st li\')].filter(x => !x.hidden).length')
        pg.click(f'[data-xb="{k}"] [data-xb-all]'); na = pg.evaluate(f'[...document.querySelectorAll(\'[data-xb="{k}"] .xb-st li\')].map(x => x.hidden)')
        if n1 != 1 or any(na): load_bad.append((tab, 'step reveal', n1, na))
        for _ in range(10): pg.click(f'[data-xb="{k}"] [data-xb-gen]')
        items = pg.evaluate(JSI, k); ngn = 0
        for i, x in enumerate(items):
            if x['tag'] != 'New': continue
            ngn += 1
            if any(w in x['all'] for w in ('NaN', 'undefined', 'Infinity')): gen_bad.append((tab, 'bad text', x['all'][:80]))
            g = {'p':x['p'], 'tpl':x['tpl'], 'txt':x['txt'], 'ans':x['ans']}; r0 = py_gen(g)
            if r0: gen_bad.append((tab, 'py_gen', r0))
            r = check_item(k, i, x, tab)
            if r: gen_bad.append(r)
        ngen += ngn
        if ngn < 53: gen_bad.append((tab, 'only', ngn, 'generated'))
        # choose every item: load() runs, the scene draws, and its final frame shows exactly the bold answer
        for i, x in enumerate(items):
            pg.select_option(f'[data-xb="{k}"] select', str(i))
            fin = pg.evaluate(f'(() => {{ const f = document.querySelector("#{k}R .zfin"), g = document.querySelector("#{k}G svg"), b = document.querySelector(\'[data-xb="{k}"] .xb-st li.final b\'); return [f ? f.textContent : null, !!g, PLAY["{k}"] ? PLAY["{k}"].t : -1, b ? b.textContent : null]; }})()')
            if not fin[1] or fin[0] is None or fin[2] != 1 or fin[0] != fin[3]: load_bad.append((tab, x['id'], fin))
            if i in (0, 1, len(items) // 2, len(items) - 1): pg.locator(f'section:has(#{k}G)').screenshot(path=f'{SH}/xb_{tab}_{i}.png')
        for v in ('0', '500', '1000'):
            pg.eval_on_selector(f'[data-scrub="{k}"]', '(e, v) => { e.value = v; e.dispatchEvent(new Event("input")); }', v)
            st = pg.evaluate(f'[PLAY["{k}"].t, !!document.querySelector("#{k}G svg"), (document.querySelector("#{k}R .zfin") || {{}}).textContent]')
            if abs(st[0] - int(v) / 1000) > 1e-9 or not st[1] or (v == '1000') == ('…' in (st[2] or '…')): play_bad.append((tab, v, st))
            if v == '500': pg.locator(f'section:has(#{k}G)').screenshot(path=f'{SH}/play_{tab}_mid.png')
        pg.eval_on_selector(f'[data-scrub="{k}"]', 'e => { e.value = 0; e.dispatchEvent(new Event("input")); }')
        pg.click(f'[data-play="{k}"]')
        try: pg.wait_for_function(f'PLAY["{k}"].t >= 1 && !PLAY["{k}"].on', timeout=20000)
        except Exception as ex: play_bad.append((tab, 'did not reach t = 1', str(ex)[:60]))
    # picking an example also loads it into the tab's own tool
    sync = []
    pg.click('#tabs [data-tab="opt"]'); pg.wait_for_timeout(120)
    i = pg.evaluate('xbItems("lzop").findIndex(x => x.id === "oc1")'); pg.select_option('[data-xb="lzop"] select', str(i)); pg.wait_for_timeout(120)
    if '1,000' not in pg.inner_text('#opOut') or pg.input_value('#opA') != '30': sync.append(('opt', pg.inner_text('#opOut')[-120:]))
    pg.click('#tabs [data-tab="graph"]'); pg.wait_for_timeout(120)
    i = pg.evaluate('xbItems("lzgr").findIndex(x => x.id === "gc2")'); pg.select_option('[data-xb="lzgr"] select', str(i)); pg.wait_for_timeout(120)
    if pg.input_value('#gC') != '60' or pg.input_value('#gOp') != '>=': sync.append(('graph', pg.input_value('#gC')))
    pg.click('#tabs [data-tab="region"]'); pg.wait_for_timeout(120); pg.click('[data-pre="6"]'); pg.wait_for_timeout(150)   # a book button re-renders the tab: the tool keeps the book problem
    want = pg.evaluate('String(PRE[6][1][0].c)'); got = pg.input_value('.lprow [data-k="c"][data-i="0"]')
    if got != want: sync.append(('region book button overridden', got, want))
    print('xbox fixed items by tag', xb_cnt)
    print('xbox answer mismatches', xb_bad[:8])
    print('xbox generated', ngen, 'mismatches', gen_bad[:6])
    print('xbox load / final-frame fails', load_bad[:8])
    print('player fails', play_bad)
    print('bizcard fails', biz_bad)
    print('tool sync fails', sync)
    m = b.new_page(viewport={'width':390, 'height':800}); m.on('pageerror', lambda e: errs.append('mobile: ' + str(e))); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
    m.click('#tabs [data-tab="ex"]'); m.click('[data-gen="solve"]'); m.click('#genBox [data-exact="all"] >> nth=0') if m.locator('#genBox [data-exact="all"]').count() else None
    m.wait_for_timeout(200); sw = m.evaluate('document.documentElement.scrollWidth'); print('mobile ex with solution open, scrollWidth', sw); m.screenshot(path=f'{SH}/m_ex_open.png', full_page=False)
    mo = []
    for tab, k in ZT.items():
        m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(120)
        n = m.evaluate(f'xbItems("{k}").length')
        for i in range(n):
            m.select_option(f'[data-xb="{k}"] select', str(i))
            sw = m.evaluate('document.documentElement.scrollWidth')
            if sw > 392: mo.append((tab, i, sw, m.evaluate('[...document.querySelectorAll("body *")].filter(e => !e.closest(\".hubnav\") && e.getBoundingClientRect().right > 392).slice(-4).map(e => e.tagName + "." + e.className + "#" + e.id)') if len(mo) < 2 else '')); m.screenshot(path=f'{SH}/m_overflow.png', full_page=True) if len(mo) == 1 else None
        m.select_option(f'[data-xb="{k}"] select', '0'); m.locator(f'section:has(#{k}G)').screenshot(path=f'{SH}/m_xb_{tab}.png')
    print('xbox mobile overflow', mo)
    print('ERRORS', errs)
