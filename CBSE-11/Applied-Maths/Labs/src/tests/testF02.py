"""Foundation lab F2 (Ratio, Proportion & Percentage): every answer recomputed here in Python, independently of the lab.
Prints: mismatches {} · check fails [] · wrong accepted [] · generator problems [] · ui problems [] · overflow · ERRORS."""
import json, math, os, re, pathlib, shutil, subprocess, sys
from fractions import Fraction as Fr
from functools import reduce
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE.parent.parent / 'foundation-labs' / 'Ratio_Proportion_Percentage_Lab.html'
SHOTS = HERE / 'shotsF02'; SHOTS.mkdir(exist_ok=True)
URL = FILE.as_uri()

# ---------- 1. expected answers of the 40 exam questions (computed here, not read from the lab) ----------
def simplest(*terms):
    fr = [Fr(str(t)) for t in terms]; den = reduce(lambda a, b: a * b // math.gcd(a, b), [f.denominator for f in fr])
    ints = [int(f * den) for f in fr]; g = reduce(math.gcd, ints); return [i // g for i in ints]
exp = {
 'e2': 7200 * 4 / 9, 'e5': 675 / 15 * 22, 'e6': 12 * 8 * 10 / (16 * 6), 'e7': 9 * 12 / 4,
 'e9': 0.375 * 2400, 'e10': 1920 / 2400 * 100, 'e11': 80 * 100 / 32,
 'e13': (102 - 96) / 96 * 100, 'e14': 50000 * 1.1 * 0.9, 'e15': 440 / 0.88, 'e16': 25 / 125 * 100,
 'e17': (1400 - 1250) / 1250 * 100, 'e18': 3600 * 0.9 * 0.95, 'e19': 24000 * 0.09, 'e20': 2360 / 1.18,
 'e21': (240 + 360) / (72 * 1000 / 3600), 'e23': (3 * 60 + 2 * 45) / 5, 'e24': 300 / (55 + 45),
 'e25': 1 / (1 / 12 + 1 / 18), 'e26': 1 / (1 / 20 + 1 / 30 - 1 / 15), 'e27': (1 - 4 * (1 / 15 + 1 / 10)) * 15, 'e28': 3000 * (1 / 6) / (1 / 6 + 1 / 9),
 'e29': (30 * 42 + 20 * 47) / 50, 'e31': 40 * (50 - 40) / (40 - 0), 'e32': 30 * 24 - 29 * 23.5,
 'e33': 8000 * 7.5 * 3 / 100, 'e34': 15000 * (1.08 ** 2 - 1), 'e35': 20000 * 0.06 ** 2 * 1, 'e36': (1.03 ** 4 - 1) * 100,
 'e37': ((58.564 / 40) ** (1 / 4) - 1) * 100, 'e38': (120000 - 12000) / 6, 'e39': 200000 * 0.8 ** 3, 'e40': 20000 * 0.95 ** 2}
assert abs(exp['e35'] - (20000 * (1.06 ** 2 - 1) - 20000 * 0.06 * 2)) < 1e-9
# independent checks behind the typed (non-numeric) answers
assert simplest(2.5, 0.75, 1) == [10, 3, 4]                                              # e1
A, B1 = Fr(3, 4), Fr(5, 6); assert simplest(*(x * 12 for x in (Fr(3, 4), 1, Fr(5, 6)))) == [9, 12, 10]   # e3: A=3/4 B, C=5/6 B
k = next(k for k in range(1, 100) if Fr(5 * k + 6, 7 * k + 6) == Fr(7, 9)); assert (5 * k, 7 * k) == (15, 21)   # e4
assert 6 * 20 / 4 == 30                                                                  # e8: A true, R true and explains → (a)
assert 0.05 * 80 == 0.8 * 5 == 4                                                         # e12: (a)
assert ((36 / 2 + 30 / 3) / 2, (36 / 2 - 30 / 3) / 2) == (14, 4)                         # e22
assert simplest(48 - 40, 40 - 36) == [2, 1]                                              # e30
typed = {'e1': '10:3:4', 'e3': '9 : 12 : 10', 'e4': '15, 21', 'e8': 'a', 'e12': '(a)', 'e22': '14, 4', 'e30': '2:1'}
alt = [('e1', '10 : 3 : 4'), ('e2', '₹3,200'), ('e4', '15 and 21'), ('e10', '80%'), ('e13', '6.25 %'), ('e36', '12.55%'), ('e39', '1,02,400'), ('e30', '2 : 1')]
wrong = [('e1', '20:6:8'), ('e1', '10:4:3'), ('e3', '3:4:5'), ('e4', '21, 15'), ('e8', 'c'), ('e12', 'b'), ('e22', '4, 14'), ('e30', '1:2'),
         ('e13', '5.88'), ('e14', '50000'), ('e15', '492.8'), ('e16', '25'), ('e17', '10.71'), ('e18', '3060'), ('e19', '4320'), ('e20', '1935.2'),
         ('e21', '12'), ('e23', '52.5'), ('e25', '15'), ('e26', '12'), ('e31', '8'), ('e36', '12'), ('e37', '11.64'), ('e38', '20000'), ('e39', '80000'), ('e40', '18000')]

# ---------- 2. independent solver for generated drill questions: from kind + p (+ words in the question) ----------
def text(h):
    h = re.sub(r'<[^>]+>', '', h); return h.replace('−', '-').replace('&amp;', '&')
def qnums(q): return [abs(float(x)) for x in re.findall(r'\d+(?:\.\d+)?', text(q).replace(',', ''))]
UNIT = {'minutes': 60, 'paise': 100, 'cm': 100, 'grams': 1000}
def solve(k, p, q):
    """expected answer: a number, or ('ratio', [..]) or None when there is no rule for this kind"""
    q = text(q)
    if k == 'simp': return ('ratio', simplest(p['x'], p['y']))
    if k == 'unit': f = next(v for u, v in UNIT.items() if f' {u} :' in q); return ('ratio', simplest(p['x'], p['y'] * f))
    if k == 'share':
        who = 'ABC'.index(re.search(r'Find (\w)’s share', q)[1]); return p['T'] * p['parts'][who] / sum(p['parts'])
    if k == 'comb': return ('ratio', simplest(p['a'] * p['c'], p['b'] * p['d']))
    if k == 'diff': return (p['a'] if q.rstrip('.').endswith('Find x') else p['b']) * p['D'] / (p['b'] - p['a'])
    if k == 'dir': return p['C1'] / p['n1'] * p['n2']
    if k == 'inv' and 'workers' in q: return p['w1'] * p['d1'] / p['w2']
    if k == 'fourth': return p['b'] * p['c'] / p['a']
    if k == 'third': return p['b'] ** 2 / p['a']
    if k == 'mean': return math.sqrt(p['a'] * p['b'])
    if k == 'mdh': return p['M1'] * p['H1'] * p['D1'] / (p['M2'] * p['H2'])
    if k == 'of': return p['x'] * p['y'] / 100
    if k == 'aspct': return p['a'] / p['b'] * 100
    if k == 'whole': return p['a'] * 100 / p['x']
    if k == 'conv': return 100 * p['n'] / p['d']
    if k == 'chg': return abs(p['nw'] - p['old']) / p['old'] * 100
    if k == 'succ': return ((1 + p['a'] / 100) * (1 + p['b'] / 100) - 1) * 100
    if k == 'rev': return p['F'] / (1 + p['r'] / 100)
    if k == 'undo': return p['r'] / (100 + p['r']) * 100
    if k == 'pl': return (p['SP'] - p['CP']) / p['CP'] * 100
    if k == 'discp': return (p['MP'] - p['SP']) / p['MP'] * 100
    if k == 'disc': return p['MP'] * (1 - p['d'] / 100)
    if k == 'inv': return p['B'] * (1 - p['d'] / 100) * (1 + p['r'] / 100)
    if k == 'incl': base = p['P'] * 100 / (100 + p['r']); return p['P'] - base if 'GST in it' in q else base
    if k in ('cp', 'sp'):
        g = abs(p['g']) * (1 if 'profit' in q else -1)
        return p['SP'] / (1 + g / 100) if k == 'cp' else p['CP'] * (1 + g / 100)
    if k == 'kmh': return p['v'] * 1000 / 3600
    if k == 'ms': return p['v'] * 3600 / 1000
    if k == 'train': return (p['L'] + p['P']) / (p['v'] * 1000 / 3600)
    if k == 'avg2': return 2 * p['a'] * p['b'] / (p['a'] + p['b'])
    if k == 'avgt': return (p['a'] * p['t1'] + p['b'] * p['t2']) / (p['t1'] + p['t2'])
    if k == 'meet': assert 'towards' in q; return p['D'] / (p['a'] + p['b'])
    if k == 'chase': assert 'follows' in q; return p['D'] / (p['a'] - p['b'])
    if k == 'boat': return (p['u'] + p['v']) / 2 if 'still water' in q else (p['u'] - p['v']) / 2
    if k == 'two': return 1 / (1 / p['a'] + 1 / p['b'])
    if k == 'alone': return 1 / (1 / p['x'] - 1 / p['a'])
    if k == 'leak': return 1 / (1 / p['a'] - 1 / p['c'])
    if k == 'leave': return (1 - p['k'] * (1 / p['a'] + 1 / p['b'])) * p['b']
    if k == 'wage': return p['W'] * (1 / p['a']) / (1 / p['a'] + 1 / p['b'])
    if k == 'wmean': return (p['q1'] * p['c'] + p['q2'] * p['d']) / (p['q1'] + p['q2'])
    if k == 'allig': return ('ratio', simplest(p['d'] - p['m'], p['m'] - p['c']))
    if k == 'qty': return p['Q'] * (p['d'] - p['m']) / (p['m'] - p['c'])
    if k == 'water': return ('ratio', simplest(p['P'] - p['m'], p['m']))
    if k == 'remove': return (p['n'] * p['A'] - p['x']) / (p['n'] - 1)
    if k == 'si': I = p['P'] * p['r'] * p['t'] / 100; return I if 'Find the simple interest' in q else p['P'] + I
    if k == 'ci':
        m = 2 if 'half-yearly' in q else 4 if 'quarterly' in q else 1; assert m > 1 or 'annually' in q
        A = p['P'] * (1 + p['r'] / 100 / m) ** (p['n'] * m); return A - p['P'] if 'compound interest' in q else A
    if k == 'cisi': return p['P'] * ((1 + p['r'] / 100) ** 2 - 1) - p['P'] * p['r'] * 2 / 100
    if k == 'eff':
        m = {'half-yearly': 2, 'quarterly': 4, 'monthly': 12}[re.search(r'compounded (\S+?),', q)[1]]; return ((1 + p['i'] / 100 / m) ** m - 1) * 100
    if k == 'cagr': return ((p['EV'] / p['SV']) ** (1 / p['n']) - 1) * 100
    if k == 'slm': d = (p['C'] - p['S']) / p['n']; return p['C'] - p['k'] * d if p['k'] else d
    if k == 'wdv': return p['C'] * (1 - p['d'] / 100) ** p['k']
    if k == 'pop': return p['P0'] * (1 + (p['r'] if 'grows' in q else -p['r']) / 100) ** p['n']
    if k == 'yrs': return math.log(p['EV'] / p['SV']) / math.log(1 + p['r'] / 100)
    return None
def flat(v): return [y for x in v for y in flat(x)] if isinstance(v, list) else [v]
def ratio_of(t): return [int(x) for x in re.findall(r'\d+', t)]

# ---------- 3. run the lab ----------
def sympy_python():
    try:
        import sympy  # noqa: F401
        return sys.executable
    except ImportError:
        for c in [os.environ.get('SYMPY_PYTHON'), r'C:\ProgramData\Anaconda3\python.exe', shutil.which('python'), shutil.which('python3')]:
            if c and pathlib.Path(c).exists() and subprocess.run([c, '-c', 'import sympy'], capture_output=True).returncode == 0: return c
    return None

with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(150); pg.screenshot(path=str(SHOTS / f'{t}.png'), full_page=True)
    ui = []
    # exam questions
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    mism = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-9 * max(1, abs(v))}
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
    sol = pg.evaluate('store.get("fnd02:solved", []).length')
    if sol != len(ans): ui.append(f'solved count {sol} != {len(ans)}')
    for k in ['ratio', 'money', 'cagr']:
        pg.click(f'[data-gen="{k}"]')
    if pg.eval_on_selector_all('#genBox .excard', 'e => e.length') != 3: ui.append('random problems not added')
    # drills: generate many, verify each independently, and check that the lab accepts its own answer (also as printed) and rejects a wrong one
    gen = pg.evaluate('''() => Object.keys(FND.drills).flatMap(k => Array.from({length: 150}, () => { const g = drillNext(k);
        const own = String(g.ansText || '').replace(/<[^>]+>/g, '');
        const ok = g.check ? g.check(own) : checkNum(String(g.ans), g.ans, g.tol);
        const printed = g.check ? 'n/a' : checkNum(own.replace(/\\s*[a-zA-Z\\/]+$/, ''), g.ans, g.tol);
        const bad = g.check ? g.check('999') : checkNum(String(g.ans + 1 + Math.abs(g.ans)), g.ans, g.tol);
        let notSimplest = 'n/a';
        if (g.check && /^\\d+ : \\d+$/.test(own)) notSimplest = g.check(own.split(' : ').map(x => 2 * x).join(' : '));
        return {k, kind: g.kind, p: g.p, q: g.q, ans: isNaN(g.ans) ? null : g.ans, ansText: own, hasCheck: !!g.check, ok, printed, bad, notSimplest,
                nSteps: (g.steps || []).length, bads: /undefined|NaN|Infinity|null/.test(g.q + g.ansText + (g.steps || []).join(''))}; }))''')
    probs, unruled, counts, kinds = [], {}, {}, {}
    for g in gen:
        counts[g['k']] = counts.get(g['k'], 0) + 1; kinds[g['kind']] = kinds.get(g['kind'], 0) + 1
        if g['bads']: probs.append(('bad text', g['k'], g['q'][:80]))
        if g['ans'] is None and not g['hasCheck']: probs.append(('no answer', g['k'], g['q'][:80]))
        if g['ok'] not in ('ok', 'close'): probs.append(('own answer rejected', g['k'], g['q'][:70], g['ansText']))
        if g['printed'] not in ('n/a', 'ok', 'close'): probs.append(('printed answer rejected', g['k'], g['ansText']))
        if g['bad'] == 'ok': probs.append(('wrong accepted', g['k'], g['q'][:70]))
        if g['notSimplest'] == 'ok': probs.append(('non-simplest ratio accepted', g['k'], g['ansText']))
        if g['nSteps'] < 2: probs.append(('few steps', g['k']))
        # every number the solver uses must be printed in the question
        shown = qnums(g['q'])
        for v in flat(list(g['p'].values())):
            if v and not any(abs(abs(v) - s) < 1e-9 for s in shown): probs.append(('p not in question', g['kind'], v, text(g['q'])[:80]))
        e = solve(g['kind'], g['p'], g['q'])
        if e is None: unruled[g['kind']] = unruled.get(g['kind'], 0) + 1; continue
        if not math.isfinite(g['ans'] if g['ans'] is not None else 0): probs.append(('not finite', g['kind']))
        if isinstance(e, tuple):
            if ratio_of(g['ansText']) != e[1]: probs.append(('WRONG RATIO', g['kind'], text(g['q'])[:90], g['ansText'], e[1]))
        elif abs(g['ans'] - e) > 1e-6 * max(1, abs(e)) * (100 if g['kind'] == 'cagr' else 1):
            probs.append(('WRONG ANSWER', g['kind'], text(g['q'])[:90], g['ansText'], e))
    print('generated', len(gen), counts)
    print('kinds', kinds, 'not independently checked', unruled)
    print('generator problems', probs[:12], len(probs))
    # readiness check, try-it, drill UI, quiz, nav ticks, bridge links
    pg.click('#tabs [data-tab="start"]'); pg.click('[data-rd="go"]')
    nready = pg.evaluate('FND.ready.length')
    if pg.evaluate('FND.ready.every(q => q.a === 0)'): ui.append('readiness answers all in first place')
    for i in range(nready):
        pg.click('[data-rk="0"]'); pg.click('[data-rn]')
    res = pg.evaluate('store.get("fnd02:ready", null)')
    if not res or sum(v[1] for v in res.values()) != nready: ui.append(f'readiness result {res}')
    if 'Revise' not in pg.inner_text('[data-ready]'): ui.append('no Revise verdicts shown')
    pg.screenshot(path=str(SHOTS / 'ready_result.png'), full_page=True)
    pg.click('#tabs [data-tab="ratio"]')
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
    if pg.evaluate('store.get("fnd02:drill:ratio", 0)') < 5: ui.append('drill best not saved')
    if '★' not in pg.inner_text('#tabs [data-tab="ratio"]'): ui.append('no star after streak 5')
    pg.click('#tabs [data-tab="quiz"]')
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    if pg.evaluate('store.get("fnd02:quizbest", null)') is None: ui.append('quiz best not saved')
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
    vis = pg.evaluate('store.get("fnd02:visited", []).length')
    if vis != len(tabs): ui.append(f'visited {vis}/{len(tabs)}')
    # worked-example dropdowns (2026-12-06): every example loads into its playground without errors, sets its controls exactly,
    # Commerce examples carry their meaning, and every fixed example is recomputed by verifyF02.py (SymPy)
    xb_all, XBS = [], ['ratio', 'prop', 'pct', 'pchg', 'money', 'rate', 'work', 'avg', 'growth', 'cagr']
    for k in XBS:
        pg.click(f'#tabs [data-tab="{k}"]'); pg.wait_for_timeout(150); e0 = len(errs)
        n = pg.evaluate(f'xbItems("f2{k}").length')
        for i in range(n):
            pg.select_option(f'[data-xb="f2{k}"] select', str(i))
            bad = pg.evaluate(f"""(() => {{ const it = xbItems("f2{k}")[{i}];
              const off = Object.entries(it.set || {{}}).filter(([id, v]) => {{ const e = document.getElementById(id); if (!e) return true;
                return e.type === 'checkbox' ? e.checked !== !!v : !(e.value === String(v) || Math.abs(+e.value - +v) < 1e-9); }}).map(x => x[0]);
              return off; }})()""")
            if bad: ui.append(('example did not load', k, i, bad))
        pg.click(f'[data-xb="f2{k}"] [data-xb-step]'); pg.click(f'[data-xb="f2{k}"] [data-xb-all]')
        if pg.inner_text(f'[data-xb="f2{k}"] .xb-n').split(' / ')[0] != pg.inner_text(f'[data-xb="f2{k}"] .xb-n').split(' / ')[1].split(' ')[0]: ui.append(('show all steps', k))
        pg.click(f'[data-xb="f2{k}"] [data-xb-gen]'); pg.wait_for_timeout(50)
        its = pg.evaluate(f'xbItems("f2{k}").map(it => ({{t: it.t, tag: it.tag, q: it.q, steps: it.steps, biz: it.biz || "", chk: it.chk || null}}))')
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
        r = subprocess.run([py, str(HERE / 'verifyF02.py'), str(out)], capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'PYTHONUTF8': '1'})
        print((r.stdout + r.stderr).strip())
    print('dropdown examples', sum(1 for _ in xb_all), 'fixed + new', {k: pg.evaluate(f'xbItems("f2{k}").length') for k in XBS})
    print('quiz bank', nq, '· readiness', nready, '· bridge links', len(links), '· progress:', pg.inner_text('#prog').replace('\n', ' '))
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
