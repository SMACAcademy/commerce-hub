"""Foundation lab F6 (Limits & Continuity): every claim recomputed here in Python, independently of the lab.
Each example, drill and exam question carries d (the function exactly as printed) and res (its claimed limits, continuity,
k, breaks, derivative). This test has its own parser for the printed text and its own numerical limits, so a wrong claim,
a typo in a printed function or a wrong answer key all show up.
Prints: claim problems [] · text problems [] · mismatches {} · check fails [] · wrong accepted [] · generator problems [] ·
ui problems [] · overflow 390 [] · ERRORS []."""
import math, re, pathlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE.parent.parent / 'foundation-labs' / 'Limits_Continuity_Lab.html'
SHOTS = HERE / 'shotsF06'; SHOTS.mkdir(exist_ok=True)
URL = FILE.as_uri()
NAN, INF = float('nan'), float('inf')

# ---------- 1. the printed function → a Python function (own grammar, written separately from the lab's toJS) ----------
SUPS = dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣⁿ', '0123456789-xn'))
FUNCS = {'abs': 'abs', 'floor': 'math.floor', 'sqrt': 'math.sqrt', 'log': 'math.log'}
def clean(s):
    s = re.sub(r'<[a-zA-Z/][^>]*>', '', str(s)).replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
    return s.replace('−', '-').replace('–', '-').replace('×', '*').replace('·', '*').replace('÷', '/').replace(' ', '')
def to_py(src, v):
    s = clean(src)
    s = re.sub('[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣⁿ]+', lambda m: '^(' + ''.join(SUPS[c] for c in m.group()) + ')', s)
    while re.search(r'\|[^|]+\|', s): s = re.sub(r'\|([^|]+)\|', r'abs(\1)', s, count=1)
    s = re.sub(r'\[([^\]]+)\]', r'floor(\1)', s).replace('√(', 'sqrt(')
    s = re.sub(r'√([a-zA-Z0-9.]+)', r'sqrt(\1)', s)
    out, prev = [], None
    for t in re.findall(r'\d*\.\d+|\d+|[A-Za-z]+|[-+*/^(),]', s):
        if t[0].isalpha() and t not in FUNCS:
            parts = list(t)
        else:
            parts = [t]
        for u in parts:
            if u in FUNCS: kind, py = 'f', FUNCS[u]
            elif u[0].isdigit() or u[0] == '.': kind, py = 'n', u
            elif u == v: kind, py = 'n', 'X'
            elif u == 'e': kind, py = 'n', 'math.e'
            elif u == 'k': kind, py = 'n', 'K'
            elif u.isalpha(): raise ValueError(f'unknown name {u} in {src}')
            elif u == '(': kind, py = '(', '('
            elif u == ')': kind, py = ')', ')'
            else: kind, py = 'o', '**' if u == '^' else u
            if prev in ('n', ')') and kind in ('n', 'f', '('): out.append('*')
            out.append(py); prev = kind
    return ''.join(out)
def compile_expr(src, v):
    code = compile(to_py(src, v), src, 'eval')
    def f(x, k=0.0):
        try:
            y = eval(code, {'math': math, 'abs': abs}, {'X': x, 'K': k})
        except (ZeroDivisionError, ValueError, OverflowError):
            return NAN
        if isinstance(y, complex): return NAN
        return float(y)
    return f
def compile_cond(c, v):
    s = clean(c).replace('≤', '<=').replace('≥', '>=').replace('≠', '!=')
    parts = re.split(r'(<=|>=|!=|<|>|=)', s)
    ev = [compile_expr(p, v) for p in parts[0::2]]; ops = parts[1::2]
    def test(a, b, o):
        return {'<': a < b, '<=': a <= b, '>': a > b, '>=': a >= b, '=': abs(a - b) < 1e-12, '!=': abs(a - b) >= 1e-12}[o]
    return lambda x, k=0.0: all(test(ev[i](x, k), ev[i + 1](x, k), o) for i, o in enumerate(ops))
def fn_of(d):
    v = d.get('v') or 'x'
    if d.get('fx') and not d.get('pw'): return compile_expr(d['fx'], v)
    pcs = [(compile_expr(e, v), compile_cond(c, v)) for e, c in d['pw']]
    def f(x, k=0.0):
        for g, c in pcs:
            if c(x, k): return g(x, k)
        return NAN
    return f

# ---------- 2. numerical limits (Richardson on two small steps; ±inf when the values blow up) ----------
def side_lim(f, a, s, k=0.0):
    """Richardson estimates 2f(h/2) − f(h) for h = 1e-4 … 1e-7; return the one where two neighbouring estimates agree best
    (small h fights rounding in 0/0 forms, large h fights slow convergence such as √x at 0)."""
    hs = [1e-4, 1e-5, 1e-6, 1e-7]
    v = [(f(a + s * h, k), f(a + s * h / 2, k)) for h in hs]
    if not all(math.isfinite(x) for p in v for x in p): return NAN
    if abs(v[-1][1]) > 1e5 and abs(v[-1][1]) > abs(v[-2][1]): return INF if v[-1][1] > 0 else -INF
    R = [2 * B - A for A, B in v]
    i = min(range(len(R) - 1), key=lambda j: abs(R[j] - R[j + 1]))
    return R[i + 1]
def close(x, y, tol=2e-3): return math.isfinite(x) and math.isfinite(y) and abs(x - y) <= tol * max(1, abs(y))
def same(claim, got):
    if claim == 'inf': return got == INF or got == -INF
    return close(got, claim)
def at_inf(f):
    return f(1e7)
def verify(d, res, k=0.0):
    """list of claims in res that the function d does not satisfy"""
    bad, f, a = [], fn_of(d), d.get('a')
    if a is not None:
        L, R, va = side_lim(f, a, -1, k), side_lim(f, a, 1, k), f(a, k)
        if 'L' in res and not same(res['L'], L): bad.append(('L', res['L'], L))
        if 'R' in res and not same(res['R'], R): bad.append(('R', res['R'], R))
        if 'lim' in res:
            if res['lim'] == 'DNE':
                if close(L, R) and d.get('side') is None: bad.append(('lim says DNE', L, R))
            elif d.get('side') == '+':
                if not close(R, res['lim']): bad.append(('lim', res['lim'], R))
            elif not (close(L, res['lim']) and close(R, res['lim'])): bad.append(('lim', res['lim'], L, R))
        if 'val' in res:
            if res['val'] == 'undef':
                if math.isfinite(va): bad.append(('val says undefined', va))
            elif not close(va, res['val'], 1e-9): bad.append(('val', res['val'], va))
        if 'cont' in res:
            lim_ok = close(R, va) if d.get('side') == '+' else (close(L, R) and close(L, va))
            if bool(res['cont']) != bool(math.isfinite(va) and lim_ok): bad.append(('cont', res['cont'], L, R, va))
    if 'inf' in res and not close(at_inf(f), res['inf'], 1e-3): bad.append(('inf', res['inf'], at_inf(f)))
    if 'k' in res:
        K = res['k']; L, R, va = side_lim(f, a, -1, K), side_lim(f, a, 1, K), f(a, K)
        if d.get('mode') == 'val':
            if not (close(L, R, 1e-4) and close(va, L, 1e-4)): bad.append(('k (fill the hole)', K, L, R, va))
        elif not (close(L, R, 1e-4) and (close(va, L, 1e-4) or close(va, R, 1e-4))): bad.append(('k', K, L, R, va))
    if 'breaks' in res:
        w = d.get('win') or {'x0': -10, 'x1': 10}
        for c in res['breaks']:
            L, R, va = side_lim(f, c, -1), side_lim(f, c, 1), f(c)
            if math.isfinite(va) and close(L, R, 1e-4) and close(L, va, 1e-4): bad.append(('claimed break is continuous', c))
        x0, x1, N = w['x0'], w['x1'], 4000; step = (x1 - x0) / N
        xs = [x0 + i * step for i in range(1, N)]
        xs = [x for x in xs if all(abs(x - c) > 0.02 for c in res['breaks'])]
        ys = [f(x) for x in xs]; fin = [y for y in ys if math.isfinite(y)]
        span = (max(fin) - min(fin)) if fin else 1
        for i in range(len(xs) - 1):
            if any(xs[i] < c < xs[i + 1] for c in res['breaks']): continue
            if not math.isfinite(ys[i]): bad.append(('undefined but not listed', round(xs[i], 3))); break
            dy = abs(ys[i + 1] - ys[i]) if math.isfinite(ys[i + 1]) else 0
            nb = max([abs(ys[j + 1] - ys[j]) for j in (i - 1, i + 1) if 0 <= j < len(ys) - 1 and math.isfinite(ys[j]) and math.isfinite(ys[j + 1])] or [0])
            if dy > 0.02 * span + 1e-9 and dy > 10 * nb: bad.append(('jump not listed', round(xs[i], 3))); break   # a sudden step, not a steep climb
    if 'der' in res:
        g = compile_expr(d['g'], d.get('v') or 'x'); D = (g(a + 1e-5) - g(a - 1e-5)) / 2e-5
        if not close(D, res['der'], 1e-4): bad.append(('der', res['der'], D))
    return bad
def text_bad(d, q):
    if d.get('hide'): return None
    Q = clean(q)
    exprs = [d['fx']] if d.get('fx') and not d.get('pw') else [e for e, c in d.get('pw', [])]
    miss = [e for e in exprs if clean(e) not in Q]
    return miss or None

# ---------- 3. exam questions: expected answers computed here ----------
def slab_tax_new(I):          # new regime FY 2025-26 slab tax, before rebate and cess
    t, lo = 0, 0
    for hi, r in [(4e5, 0), (8e5, .05), (12e5, .10), (16e5, .15), (20e5, .20), (24e5, .25), (1e18, .30)]:
        if I > lo: t += (min(I, hi) - lo) * r
        lo = hi
    return t
C = lambda q: q * q + 40 * q + 500
exp = {'x1': 6, 'x2': 2, 'x3': 3 * 4 - 8 + 1, 'x4': 5, 'x6': 1 + 2, 'x7': 50 - 30, 'x8': 5 * 4, 'x9': 6 / 2, 'x10': 1 / 4, 'x11': 1 / 2,
       'x12': 8 * 4, 'x13': 7 * 2 ** 6, 'x14': next(n for n in range(1, 20) if n * 3 ** (n - 1) == 108), 'x15': 15 / 10, 'x16': 4,
       'x17': math.log(5), 'x18': 3, 'x19': math.e ** 2, 'x20': 50000 * math.exp(0.06 * 2), 'x21': 4 / 2, 'x22': 30, 'x23': 3,
       'x28': 8, 'x29': (1 - 4) / 3, 'x30': 5 - 2 * 1, 'x31': (3 * 2 + 1 - 3) / 3, 'x32': 5 * 200 - 7 * 200, 'x35': 2 * 2 + 3, 'x36': -2 / 1 ** 2,
       'x37': 4 * 15 + 10, 'x38': (120 - 20) / 4, 'x40': min(slab_tax_new(1240000), 1240000 - 1200000), 'x41': (C(10.1) - C(10)) / 0.1,
       'x42': 6000 / 0.08}
assert slab_tax_new(1240000) == 66000 and slab_tax_new(1200000) == 60000 and round(slab_tax_new(1200100)) == 60015
assert abs((12 + 0.6 / 0.85) - 12.706) < 1e-3                       # relief line meets the slab tax at about ₹12.71 lakh
assert abs(C(11) - C(10) - 61) < 1e-9 and abs((C(10.1) - C(10)) - 6.01) < 1e-9
assert round(10000 * math.exp(0.08), 2) == 10832.87 and round(10000 * (1 + 0.08 / 12) ** 12, 2) == 10830.00 and round(10000 * (1 + 0.08 / 365) ** 365, 2) == 10832.78
assert abs(3.63 - 3 * 1.1 ** 2) < 1e-12 and round(100000 * 0.01 * 3.63) == 3630 and round(100000 * (1.11 ** 3 - 1.1 ** 3)) == 3663   # Section 5 rate card
assert round(6000 / 0.08) == 75000 and round(math.exp(0.08), 5) == 1.08329 and round(math.exp(0.1), 5) == 1.10517 and round((1 + 0.1 / 12) ** 12, 5) == 1.10471
typed = {'x5': 'does not exist', 'x24': 'yes', 'x25': 'no', 'x26': 'a', 'x27': '(d)', 'x33': '−2, 3', 'x34': '3', 'x39': 'a'}
alt = [('x5', 'DNE'), ('x17', 'log 5'), ('x17', 'ln 5'), ('x19', 'e^2'), ('x10', '1/4'), ('x31', '4/3'), ('x40', '₹40,000'), ('x33', '3, -2'), ('x24', 'Yes, continuous')]
wrong = [('x1', '3'), ('x5', '1'), ('x6', '2'), ('x10', '0'), ('x11', '2'), ('x12', '8'), ('x13', '64'), ('x16', '0.25'), ('x17', '5'), ('x19', 'e'),
         ('x21', '0'), ('x24', 'no'), ('x25', 'yes'), ('x26', 'b'), ('x27', 'a'), ('x28', '4'), ('x29', '1'), ('x33', '2, -3'),
         ('x34', '1'), ('x35', '4'), ('x36', '2'), ('x37', '60'), ('x38', '50'), ('x40', '66000'), ('x41', '60'), ('x42', '6000'), ('x7', '0')]

# ---------- 4. run the lab ----------
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(200); pg.screenshot(path=str(SHOTS / f'{t}.png'), full_page=True)
    ui, claim_probs, text_probs = [], [], []
    # 4a. every dropdown example (the book, commerce and exam-style lists)
    items = pg.evaluate('''() => Object.entries({AP_ITEMS, SD_ITEMS, AL_ITEMS, ZR_ITEMS, PW_ITEMS, EX_ITEMS, LR_ITEMS, CT_ITEMS, FK_ITEMS, BK_ITEMS, DV_ITEMS})
        .flatMap(([n, f]) => f().map(it => ({n, t: it.t, tag: it.tag, d: it.d, res: it.res, q: it.q, steps: it.steps, biz: it.biz || ''})))''')
    for it in items:
        try:
            bad = verify(it['d'], it['res'])
        except Exception as e:
            bad = [('ERROR', str(e))]
        if bad: claim_probs.append((it['n'], it['t'], bad))
        tb = text_bad(it['d'], it['q'])
        if tb: text_probs.append((it['n'], it['t'], tb))
        if not re.search(r'Answer:', it['steps'][-1]): ui.append(('last step is not an Answer', it['t']))
        if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce item without its meaning', it['t']))
    tags = {}
    for it in items: tags[it['tag']] = tags.get(it['tag'], 0) + 1
    print('dropdown examples', len(items), tags)
    # 4b. exam questions
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    exf = pg.evaluate('EXF.map(e => { const t = e.tpl(); return {id: e.id, d: e.d, res: e.res, q: e.q, ans: isNaN(t.ans) ? null : t.ans}; })')
    for e in exf:
        try:
            bad = verify(e['d'], e['res'])
        except Exception as ex:
            bad = [('ERROR', str(ex))]
        if bad: claim_probs.append(('EXF', e['id'], bad))
        tb = text_bad(e['d'], e['q'])
        if tb: text_probs.append(('EXF', e['id'], tb))
    ans = {e['id']: e['ans'] for e in exf}
    mism = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-9 * max(1, abs(v))}
    missing = [k for k in ans if k not in exp and k not in typed]
    print('exam questions', len(exf), 'mismatches', mism, 'unverified', missing)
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
    for k in ['approach', 'cont', 'deriv']:
        pg.click(f'[data-gen="{k}"]')
    if pg.eval_on_selector_all('#genBox .excard', 'e => e.length') != 3: ui.append('random problems not added')
    # 4c. drills: 150 per topic; each claim re-checked, the answer key matched to the claim, own answer accepted, wrong rejected
    gen = pg.evaluate('''() => Object.keys(FND.drills).flatMap(k => Array.from({length: 150}, () => { const g = drillNext(k);
        const own = String(g.ansText || '').replace(/<[^>]+>/g, '');
        const ok = g.check ? g.check(own) : checkNum(String(g.ans), g.ans, g.tol);
        const printed = g.check ? 'n/a' : checkNum(own.replace(/^₹/, '').replace(/^log \\d+ ≈ |^e\\S* ≈ /, ''), g.ans, g.tol);
        const bad = g.check ? (g.ask === 'cont' ? g.check(own === 'yes' ? 'no' : 'yes') : g.check('999')) : checkNum(String(g.ans + 1 + Math.abs(g.ans)), g.ans, g.tol);
        return {k, ask: g.ask, d: g.d, res: g.res, q: g.q, t: g.t, ans: isNaN(g.ans) ? null : g.ans, ansText: own, ok, printed, bad,
                nSteps: (g.steps || []).length, last: (g.steps || []).slice(-1)[0] || '', bads: /undefined|NaN|Infinity|null|\\+ −|− −|\\+ -/.test(g.q + g.ansText + (g.steps || []).join(''))}; }))''')
    probs, counts = [], {}
    def num_list(t): return sorted(float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', t.replace('−', '-')))
    for g in gen:
        counts[g['k']] = counts.get(g['k'], 0) + 1
        if g['bads']: probs.append(('bad text', g['k'], g['q'][:90], g['ansText']))
        if g['ok'] not in ('ok', 'close'): probs.append(('own answer rejected', g['k'], clean(g['q'])[:70], g['ansText']))
        if g['printed'] not in ('n/a', 'ok', 'close'): probs.append(('printed answer rejected', g['k'], g['ansText']))
        if g['bad'] == 'ok': probs.append(('wrong accepted', g['k'], clean(g['q'])[:70]))
        if g['nSteps'] < 2 or 'Answer:' not in g['last']: probs.append(('steps', g['k'], g['nSteps']))
        try:
            bad = verify(g['d'], g['res'])
        except Exception as e:
            bad = [('ERROR', str(e))]
        if bad: probs.append(('CLAIM', g['k'], clean(g['q'])[:90], bad))
        tb = text_bad(g['d'], g['q'])
        if tb: probs.append(('TEXT', g['k'], clean(g['q'])[:90], tb))
        r, a, ask = g['res'], g['ans'], g['ask']
        key = {'lim': r.get('lim'), 'L': r.get('L'), 'R': r.get('R'), 'k': r.get('k'), 'inf': r.get('inf'), 'der': r.get('der'),
               'jump': (r['R'] - r['L']) if ask == 'jump' else None}.get(ask)
        if ask in ('lim', 'L', 'R', 'k', 'inf', 'der', 'jump'):
            if key == 'DNE':
                if a is not None: probs.append(('DNE but numeric key', g['k'], a))
            elif a is None or abs(a - key) > 1e-9 * max(1, abs(key)): probs.append(('KEY', g['k'], ask, a, key))
        elif ask == 'n':
            n = int(''.join(SUPS[c] for c in re.search('[⁰¹²³⁴⁵⁶⁷⁸⁹]+', g['d']['fx']).group()))
            if a != n or f"= {r['lim']}" not in clean(g['q']).replace('=', '= ').replace('=  ', '= '): probs.append(('KEY n', a, n, r['lim']))
        elif ask == 'cont':
            if (g['ansText'] == 'yes') != bool(r['cont']): probs.append(('KEY cont', g['ansText'], r['cont']))
        elif ask == 'breaks':
            want = sorted(float(x) for x in r['breaks'])
            got = [] if g['ansText'] == 'none' else num_list(g['ansText'])
            if got != want: probs.append(('KEY breaks', g['ansText'], want))
        else: probs.append(('unknown ask', ask))
    print('generated', len(gen), counts)
    print('claim problems', claim_probs)
    print('text problems', text_probs)
    print('generator problems', probs[:12], len(probs))
    # 4d. example browser + animation UI
    pg.click('#tabs [data-tab="approach"]'); pg.wait_for_timeout(200)
    n0 = pg.evaluate('xbItems("ap").length')
    pg.select_option('[data-xb="ap"] select', '2'); pg.wait_for_timeout(100)
    if 'does not exist' not in pg.inner_text('[data-xb="ap"] .xb-b') and '|x − 2|' not in pg.inner_text('[data-xb="ap"] .xb-q'): ui.append('dropdown did not load example 3')
    pg.click('[data-xb="ap"] [data-xb-step]')
    if pg.inner_text('[data-xb="ap"] .xb-n').split(' ')[0] != '1': ui.append('reveal next step')
    pg.click('[data-xb="ap"] [data-xb-all]')
    nsh = pg.inner_text('[data-xb="ap"] .xb-n').split(' ')
    if nsh[0] != nsh[2]: ui.append('show full solution')
    pg.click('[data-xb="ap"] [data-xb-gen]')
    if pg.evaluate('xbItems("ap").length') != n0 + 5: ui.append('+5 new examples')
    pg.select_option('[data-xb="ap"] select', '0'); pg.wait_for_timeout(100)
    pg.evaluate('PLAY.ap.t = 0'); pg.click('[data-play="ap"]'); pg.wait_for_timeout(900)
    if not (0 < pg.evaluate('PLAY.ap.t') <= 1): ui.append('play did not advance')
    pg.click('#tabs [data-tab="findk"]'); pg.wait_for_timeout(200)
    pg.evaluate('PLAY.fk.on = false'); pg.evaluate('(() => { const s = document.querySelector("#fkK"); s.value = 0; s.dispatchEvent(new Event("input")); })()')
    if 'Joined' in pg.inner_text('#fkR'): ui.append('find-k joined at the wrong k')
    pg.evaluate('PLAY.fk.frame(1)')
    if 'Joined' not in pg.inner_text('#fkR'): ui.append('find-k not joined at the right k')
    pg.click('#tabs [data-tab="expo"]'); pg.wait_for_timeout(200); pg.evaluate('PLAY.cp.frame(1)')
    if '₹10,832.87' not in pg.inner_text('#cpT'): ui.append('compounding table')
    pg.click('#tabs [data-tab="cont"]'); pg.wait_for_timeout(200); pg.evaluate('PLAY.ct.frame(1)')
    if pg.eval_on_selector_all('#ctR .lights i.on', 'e => e.length') != 3: ui.append('continuity lights for book Ex 29')
    # 4e. readiness check, try-it, drill UI, quiz, nav ticks, bridge links
    pg.click('#tabs [data-tab="start"]'); pg.click('[data-rd="go"]')
    nready = pg.evaluate('FND.ready.length')
    if pg.evaluate('FND.ready.every(q => q.a === 0)'): ui.append('readiness answers all in first place')
    for i in range(nready):
        pg.click('[data-rk="0"]'); pg.click('[data-rn]')
    res = pg.evaluate('store.get("fnd06:ready", null)')
    if not res or sum(v[1] for v in res.values()) != nready: ui.append(f'readiness result {res}')
    pg.click('#tabs [data-tab="approach"]')
    a = pg.evaluate('FND.tries[document.querySelector("[data-try]").dataset.try].a')
    pg.click(f'[data-try] .tryo[data-k="{a}"] >> nth=0')
    if 'Yes!' not in pg.inner_text('[data-try] >> nth=0'): ui.append('try-it feedback')
    firsts = pg.evaluate('Object.values(FND.tries).map(t => t.a)')
    if firsts and all(x == 0 for x in firsts): ui.append('try-it answers all in first place')
    for i in range(6):
        g = pg.evaluate('(() => { const el = document.querySelector("[data-drill]"); return {a: el._it.ans, t: String(el._it.ansText).replace(/<[^>]+>/g, ""), c: !!el._it.check}; })()')
        pg.fill('[data-drill] input', g['t'] if g['c'] else str(g['a'])); pg.click('[data-dr="check"]')
        if not pg.inner_text('[data-drill] .fb').startswith('✓'): ui.append('drill own answer ' + g['t'])
        pg.click('[data-dr="next"]')
    if pg.evaluate('store.get("fnd06:drill:approach", 0)') < 5: ui.append('drill best not saved')
    if '★' not in pg.inner_text('#tabs [data-tab="approach"]'): ui.append('no star after streak 5')
    pg.click('#tabs [data-tab="quiz"]')
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    if pg.evaluate('store.get("fnd06:quizbest", null)') is None: ui.append('quiz best not saved')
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
    vis = pg.evaluate('store.get("fnd06:visited", []).length')
    if vis != len(tabs): ui.append(f'visited {vis}/{len(tabs)}')
    print('quiz bank', nq, '· readiness', nready, '· bridge links', len(links), '· progress:', pg.inner_text('#prog').replace('\n', ' '))
    print('ui problems', ui)
    # 4f. phone width: every tab, and every dropdown example played to the end
    m = b.new_page(viewport={'width': 390, 'height': 800}); m.goto(URL); m.wait_for_timeout(400); over = []
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        w = m.evaluate('''() => { let worst = document.documentElement.scrollWidth - innerWidth;
            for (const el of $$('[data-xb]')) { const id = el.dataset.xb, n = xbItems(id).length;
              for (let i = 0; i < n; i++) { XB[id]._i = i; xbShow(el); if (PLAY[id]) PLAY[id].frame(1); worst = Math.max(worst, document.documentElement.scrollWidth - innerWidth); }
              XB[id]._i = 0; xbShow(el); }
            return worst; }''')
        if w > 0: over.append((t, w))
        m.screenshot(path=str(SHOTS / f'm_{t}.png'), full_page=True)
    print('overflow 390', over)
    print('ERRORS', errs)
    b.close()
