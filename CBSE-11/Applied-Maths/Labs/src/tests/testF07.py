"""Foundation lab F7 (Functions, Domain & Range): browser half of the test.
Clicks through every section, every dropdown example and animation, the typed answers (right, alternative forms, wrong),
the drills, readiness check, try-its, quiz, bridge links and the phone width. Then it dumps every claim the lab makes
(d = the function as printed, res = its claimed domain/range/etc.) to shotsF07/claims.json and runs verifyF07.py, which
re-derives each claim with SymPy (run with a python that has SymPy: this one if it can import sympy, else Anaconda's).
Prints: examples · mismatches {} · check fails [] · wrong accepted [] · generator problems [] · ui problems [] ·
overflow 390 [] · ERRORS [] · then the SymPy result: claim problems []."""
import json, os, re, pathlib, shutil, subprocess, sys
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE.parent.parent / 'foundation-labs' / 'Functions_Domain_Range_Lab.html'
SHOTS = HERE / 'shotsF07'; SHOTS.mkdir(exist_ok=True)
URL = FILE.as_uri()
LISTS = {'IV': 'IV_ITEMS', 'REL': 'REL_ITEMS', 'MC': 'MC_ITEMS', 'DM': 'DM_ITEMS', 'BD': 'BD_ITEMS', 'HL': 'HL_ITEMS', 'TR': 'TR_ITEMS', 'SV': 'SV_ITEMS',
         'QD': 'QD_ITEMS', 'ST': 'ST_ITEMS', 'TF': 'TF_ITEMS', 'CB': 'CB_ITEMS', 'IN': 'IN_ITEMS', 'CL': 'CL_ITEMS'}

# ---------- exam questions: numeric keys are recomputed in verifyF07.py; here the typed forms ----------
alt = [('x14', 'R - {-4}'), ('x14', 'x ≠ −4'), ('x15', 'x ≥ 5'), ('x15', '[5, inf)'), ('x2', 'x ≤ 3'), ('x3', '-3 ≤ x ≤ 3'), ('x16', 'ℝ − {4, 3}'),
       ('x31', '(-∞, 2) U {5}'), ('x32', 'Domain: [−4, 4]; Range: [0, 4]'), ('x34', '(−∞, 2] ∪ [3, ∞) ; [0, ∞)'), ('x48', '(x-3)/2'), ('x48', 'x/2 - 3/2'),
       ('x49', '(2x+1)/(x-1)'), ('x26', '(0, 0.25]'), ('x50', '1200'), ('x7', 'x = 2, y = 3'), ('x10', 'No'), ('x43', 'Odd'), ('x51', 'd'), ('x8', '{2, −1, −2}'), ('x54', 'R-{-2,2}; (-inf,0) U [1/4, inf)'), ('x54', 'Domain: ℝ − {2, −2}; Range: (−∞, 0) ∪ [0.25, ∞)')]
wrong = [('x1', '[−3, 5]'), ('x2', '[3, ∞)'), ('x3', '(−∞, 3]'), ('x4', '[−1, 5]'), ('x8', '{−1, 2}'), ('x9', '{1, 2, 3}'), ('x14', 'ℝ − {4}'), ('x15', '(5, ∞)'),
         ('x16', 'ℝ − {−2}'), ('x17', '[1, 4]'), ('x18', '[−3, 3]'), ('x19', 'ℝ'), ('x20', 'ℝ'), ('x21', '[0, 120]'), ('x22', '[0, 500]'), ('x24', '[0, ∞)'),
         ('x26', '[0, 1/4]'), ('x27', 'ℝ − {−2}'), ('x28', '[1, 4]'), ('x29', '[11, ∞)'), ('x30', '[−1, 1]'), ('x31', '(−∞, 2] ∪ {5}'), ('x32', '[−4, 4]; [−4, 4]'),
         ('x33', '[3, ∞); (0, ∞)'), ('x35', 'ℝ − {3}; ℝ'), ('x36', '[0, 1]'), ('x37', '[1, ∞); [0, ∞)'), ('x38', '[1, 3]'), ('x39', '[0, 2500]'), ('x40', '[−3, 1/2]'),
         ('x42', 'ℝ − {−2}'), ('x45', 'ℝ − {1/3}'), ('x48', '(x + 3)/2'), ('x48', '1/(2x + 3)'), ('x49', '(x − 2)/(x + 1)'), ('x50', '1161.12'), ('x43', 'even'),
         ('x51', 'a'), ('x52', 'b'), ('x10', 'yes'), ('x7', '3, 2'), ('x12', '-1, 2'), ('x44', '13, 49'), ('x46', '0'), ('x5', '5'), ('x6', '6'), ('x41', '-2'), ('x53', '2'), ('x54', 'ℝ − {−2, 2}; ℝ − {0}'), ('x54', 'ℝ − {−2, 2}; [1/4, ∞)'), ('x54', 'ℝ − {−2, 2}; (−∞, 0) ∪ (1/4, ∞)'), ('x54', 'ℝ; (−∞, 0) ∪ [1/4, ∞)')]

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
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(200)
        pg.evaluate('Object.entries(PLAY).forEach(([id, P]) => document.getElementById("pl-" + id) && P.frame && P.frame(1))'); pg.screenshot(path=str(SHOTS / f'{t}.png'), full_page=True)
    ui = []
    # 1. every dropdown example
    items = pg.evaluate('(L) => Object.entries(L).flatMap(([n, f]) => window.eval(f)().map(it => ({n, t: it.t, tag: it.tag, d: it.d, res: it.res, q: it.q, steps: it.steps, biz: it.biz || ""})))', LISTS)
    tags = {}
    for it in items:
        tags[it['tag']] = tags.get(it['tag'], 0) + 1
        if not re.search(r'Answer:', it['steps'][-1]) and it['n'] not in ('ST',): ui.append(('last step is not an Answer', it['n'], it['t']))
        if it['tag'] == 'Commerce' and not it['biz']: ui.append(('commerce item without its meaning', it['t']))
    nvl = pg.evaluate('VL_ITEMS().length')
    vl = pg.evaluate('VL_ITEMS().map(it => [it.t, it.res.fn, (() => { const P = it.d.pts || []; if (P.some((p, i) => P.some((q, j) => j > i && Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) > 1e-9))) return false; if (!it.d.ys) return true; const [lo, hi] = it.d.dom || [-3, 3]; for (let x = -3; x <= 3; x += 0.01) { const ys = it.d.ys(x).filter(y => isFinite(y)); if (ys.length > 1 && Math.abs(ys[0] - ys[1]) > 1e-9) return false; if (!ys.length && x >= lo && x <= hi) return false; } return true; })()])')
    vl_bad = [v for v in vl if v[1] != v[2] and v[1] is not None]
    print('dropdown examples', len(items) + nvl, tags, '· vertical-line examples', nvl, 'wrong', vl_bad)
    # 2. exam questions
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    exf = pg.evaluate('EXF.map(e => { const t = e.tpl(); return {id: e.id, d: e.d, res: e.res, q: e.q, ans: isNaN(t.ans) ? null : t.ans, ansText: String(t.ansText).replace(/<[^>]+>/g, "")}; })')
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for e in exf:
        v = e['ansText'] if e['ans'] is None else str(e['ans'])
        fb = chk(e['id'], v)
        if not fb.startswith('✓'): fails.append((e['id'], v, fb[:60]))
        if e['ans'] is not None and e['ansText'] != str(e['ans']):
            fb = chk(e['id'], e['ansText'])
            if not fb.startswith('✓'): fails.append(('printed', e['id'], e['ansText']))
    for k, v in alt:
        if not chk(k, v).startswith('✓'): fails.append(('alt', k, v))
    print('exam questions', len(exf), '· check fails', fails)
    print('wrong accepted', [(k, v) for k, v in wrong if chk(k, v).startswith('✓')])
    for k in ['domain', 'range', 'inverse']: pg.click(f'[data-gen="{k}"]')
    if pg.eval_on_selector_all('#genBox .excard', 'e => e.length') != 3: ui.append('random problems not added')
    # 3. drills: 120 per drill; own answer accepted, a near-miss rejected; claims go to SymPy
    gen = pg.evaluate('''() => Object.keys(FND.drills).flatMap(k => Array.from({length: 120}, () => { const g = drillNext(k);
        const own = String(g.ansText || '').replace(/<[^>]+>/g, '');
        const ok = g.check ? g.check(own) : checkNum(String(g.ans), g.ans, g.tol);
        const pr = g.check ? 'n/a' : checkNum(own.replace(/^₹/, '').replace(/,/g, ''), g.ans, g.tol);
        let near = own.startsWith('[') ? '(' + own.slice(1) : own.startsWith('(') && !own.startsWith('(−∞') ? '[' + own.slice(1) : own.startsWith('ℝ − {') ? 'ℝ' : own.startsWith('{') ? '{' + own.slice(1).split(',').slice(1).join(',') : own === 'yes' ? 'no' : own === 'no' ? 'yes' : own === 'odd' ? 'even' : own === 'even' || own === 'neither' ? 'odd' : '999';
        if (own.startsWith('(−∞') && own.endsWith(']')) near = own.slice(0, -1) + ')';
        if (own.startsWith('{') && !own.includes(',')) near = '{999}';
        const bad = g.check ? g.check(near) : checkNum(String(g.ans + 1 + Math.abs(g.ans)), g.ans, g.tol);
        return {k, d: g.d, res: g.res, q: g.q, t: g.t, ans: isNaN(g.ans) ? null : g.ans, ansText: own, ok, pr, near, bad, steps: g.steps,
                bads: /undefined|NaN|Infinity|null|\\+ −|− −|\\+ -|(?<![\\d.])1x|−1x/.test(g.q + own + (g.steps || []).join(''))}; }))''')
    probs, counts = [], {}
    for g in gen:
        counts[g['k']] = counts.get(g['k'], 0) + 1
        if g['bads']: probs.append(('bad text', g['k'], g['q'][:90], g['ansText']))
        if g['ok'] not in ('ok', 'close'): probs.append(('own answer rejected', g['k'], g['q'][:70], g['ansText']))
        if g['pr'] not in ('n/a', 'ok', 'close'): probs.append(('printed answer rejected', g['k'], g['ansText']))
        if g['bad'] == 'ok': probs.append(('near-miss accepted', g['k'], g['ansText'], g['near']))
        if len(g['steps'] or []) < 2 or 'Answer:' not in g['steps'][-1]: probs.append(('steps', g['k']))
    print('generated', len(gen), counts)
    print('generator problems', probs[:12], len(probs))
    # 4. dropdown, animation and widget UI
    pg.click('#tabs [data-tab="domain"]'); pg.wait_for_timeout(200)
    n0 = pg.evaluate('xbItems("dm").length')
    pg.select_option('[data-xb="dm"] select', '2'); pg.wait_for_timeout(100)
    pg.click('[data-xb="dm"] [data-xb-step]')
    if pg.inner_text('[data-xb="dm"] .xb-n').split(' ')[0] != '1': ui.append('reveal next step')
    pg.click('[data-xb="dm"] [data-xb-all]'); nsh = pg.inner_text('[data-xb="dm"] .xb-n').split(' ')
    if nsh[0] != nsh[2]: ui.append('show full solution')
    pg.click('[data-xb="dm"] [data-xb-gen]')
    if pg.evaluate('xbItems("dm").length') != n0 + 5: ui.append('+5 new examples')
    pg.evaluate('PLAY.dm.t = 0'); pg.click('[data-play="dm"]'); pg.wait_for_timeout(900)
    if not (0 < pg.evaluate('PLAY.dm.t') <= 1): ui.append('play did not advance')
    pg.click('#tabs [data-tab="combine"]'); pg.wait_for_timeout(200); pg.evaluate('PLAY.gc.frame(1)')
    if '₹1,080' not in pg.inner_text('#gcR') or '₹1,062' not in pg.inner_text('#gcR') or '₹18' not in pg.inner_text('#gcR'): ui.append('GST machines ' + pg.inner_text('#gcR')[:120])
    pg.click('#tabs [data-tab="transform"]'); pg.wait_for_timeout(200)
    pg.evaluate('(() => { const s = document.querySelector("#eoS"); s.value = "1"; s.dispatchEvent(new Event("input")); })()')
    if 'ODD' not in pg.inner_text('#eoR'): ui.append('even/odd widget')
    pg.evaluate('(() => { for (const [i, v] of [["trH", 2], ["trK", -1]]) { const s = document.querySelector("#" + i); s.value = v; s.dispatchEvent(new Event("input")); } })()')
    if 'x − 2' not in pg.inner_text('#trpR') or '− 1' not in pg.inner_text('#trpR'): ui.append('transform playground ' + pg.inner_text('#trpR'))
    # 5. readiness, try-it, drill UI, quiz, ticks, bridge links
    pg.click('#tabs [data-tab="start"]'); pg.click('[data-rd="go"]')
    nready = pg.evaluate('FND.ready.length')
    if pg.evaluate('FND.ready.every(q => q.a === 0)'): ui.append('readiness answers all in first place')
    for i in range(nready):
        pg.click('[data-rk="0"]'); pg.click('[data-rn]')
    res = pg.evaluate('store.get("fnd07:ready", null)')
    if not res or sum(v[1] for v in res.values()) != nready: ui.append(f'readiness result {res}')
    pg.click('#tabs [data-tab="domain"]')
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
    if pg.evaluate('store.get("fnd07:drill:domain", 0)') < 5: ui.append('drill best not saved')
    if '★' not in pg.inner_text('#tabs [data-tab="domain"]'): ui.append('no star after streak 5')
    pg.click('#tabs [data-tab="quiz"]')
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    if pg.evaluate('store.get("fnd07:quizbest", null)') is None: ui.append('quiz best not saved')
    nq = pg.evaluate('QZ.bank.length'); badq = pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length) || new Set(q.opts).size !== q.opts.length).map(q => q.q)')
    if badq: ui.append(('quiz items', badq))
    badr = pg.evaluate('FND.ready.filter(q => !(q.a >= 0 && q.a < q.opts.length) || !FND.title[q.s] || new Set(q.opts).size !== q.opts.length).map(q => q.q)')
    if badr: ui.append(('ready items', badr))
    pg.click('#tabs [data-tab="bridge"]')
    links = pg.eval_on_selector_all('.bridge a.lnk, a.lnk', 'a => [...new Set(a.map(x => x.href))]')
    pg.click('#tabs [data-tab="calculus"]'); links += pg.eval_on_selector_all('a.lnk', 'a => a.map(x => x.href)')
    for href in set(links):
        path = pathlib.Path(re.sub(r'^file:///', '', href.split('#')[0]).replace('%20', ' '))
        if not path.is_file(): ui.append('broken link ' + href)
    pg.click('#tabs [data-tab="bridge"]'); pg.click('.fpager .nx'); pg.wait_for_timeout(100)
    if pg.evaluate('LAB.tab') != 'ex': ui.append('pager next')
    vis = pg.evaluate('store.get("fnd07:visited", []).length')
    if vis != len(tabs): ui.append(f'visited {vis}/{len(tabs)}')
    stdl = pg.evaluate('STDL')
    print('quiz bank', nq, '· readiness', nready, '· links', len(set(links)), '· progress:', pg.inner_text('#prog').replace('\n', ' '))
    print('ui problems', ui)
    # 6. phone width: every tab, every dropdown example played to the end
    m = b.new_page(viewport={'width': 390, 'height': 800}); m.goto(URL); m.wait_for_timeout(400); over = []
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        w = m.evaluate('''() => { let worst = document.documentElement.scrollWidth - innerWidth;
            for (const el of $$('[data-xb]')) { const id = el.dataset.xb, n = xbItems(id).length;
              for (let i = 0; i < n; i++) { XB[id]._i = i; xbShow(el); if (PLAY[id]) PLAY[id].frame(1); worst = Math.max(worst, document.documentElement.scrollWidth - innerWidth); }
              XB[id]._i = 0; xbShow(el); }
            return worst; }''')
        if w > 0: over.append((t, w))
        m.evaluate('Object.entries(PLAY).forEach(([id, P]) => document.getElementById("pl-" + id) && P.frame && P.frame(1))'); m.screenshot(path=str(SHOTS / f'm_{t}.png'), full_page=True)
    print('overflow 390', over)
    print('ERRORS', errs)
    b.close()

# 7. SymPy re-derivation of every claim
out = SHOTS / 'claims.json'
json.dump({'items': items, 'exf': exf, 'drills': gen, 'stdl': stdl}, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
py = sympy_python()
if not py: print('claim problems: SymPy NOT AVAILABLE (set SYMPY_PYTHON)')
else:
    r = subprocess.run([py, str(HERE / 'verifyF07.py'), str(out)], capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'PYTHONUTF8': '1'})
    print(r.stdout.strip()); r.returncode and print('VERIFY FAILED', r.stderr[-2000:])
