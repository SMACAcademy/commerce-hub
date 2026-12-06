"""Class XII Ch 7 lab (xii07, Inferential Statistics): expected answers computed here in Python, independently of the lab's JavaScript."""
import os as _os, math, random, itertools
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii07'; _os.makedirs(SH, exist_ok=True)

# t critical values, computed with scipy.stats.t.ppf (rows and columns of the book's table; one-tail areas 0.005 0.01 0.025 0.05 0.10)
TABLE = {1: (63.657, 31.821, 12.706, 6.314, 3.078), 2: (9.925, 6.965, 4.303, 2.920, 1.886), 3: (5.841, 4.541, 3.182, 2.353, 1.638), 4: (4.604, 3.747, 2.776, 2.132, 1.533), 5: (4.032, 3.365, 2.571, 2.015, 1.476), 6: (3.707, 3.143, 2.447, 1.943, 1.440), 7: (3.499, 2.998, 2.365, 1.895, 1.415), 8: (3.355, 2.896, 2.306, 1.860, 1.397), 9: (3.250, 2.821, 2.262, 1.833, 1.383), 10: (3.169, 2.764, 2.228, 1.812, 1.372), 11: (3.106, 2.718, 2.201, 1.796, 1.363), 12: (3.055, 2.681, 2.179, 1.782, 1.356), 13: (3.012, 2.650, 2.160, 1.771, 1.350), 14: (2.977, 2.624, 2.145, 1.761, 1.345), 15: (2.947, 2.602, 2.131, 1.753, 1.341), 16: (2.921, 2.583, 2.120, 1.746, 1.337), 17: (2.898, 2.567, 2.110, 1.740, 1.333), 18: (2.878, 2.552, 2.101, 1.734, 1.330), 19: (2.861, 2.539, 2.093, 1.729, 1.328), 20: (2.845, 2.528, 2.086, 1.725, 1.325), 21: (2.831, 2.518, 2.080, 1.721, 1.323), 22: (2.819, 2.508, 2.074, 1.717, 1.321), 23: (2.807, 2.500, 2.069, 1.714, 1.319), 24: (2.797, 2.492, 2.064, 1.711, 1.318), 25: (2.787, 2.485, 2.060, 1.708, 1.316), 26: (2.779, 2.479, 2.056, 1.706, 1.315), 27: (2.771, 2.473, 2.052, 1.703, 1.314), 28: (2.763, 2.467, 2.048, 1.701, 1.313), 29: (2.756, 2.462, 2.045, 1.699, 1.311), 30: (2.750, 2.457, 2.042, 1.697, 1.310), 31: (2.744, 2.453, 2.040, 1.696, 1.309), 32: (2.738, 2.449, 2.037, 1.694, 1.309), 34: (2.728, 2.441, 2.032, 1.691, 1.307), 36: (2.719, 2.434, 2.028, 1.688, 1.306), 38: (2.712, 2.429, 2.024, 1.686, 1.304), 40: (2.704, 2.423, 2.021, 1.684, 1.303), 45: (2.690, 2.412, 2.014, 1.679, 1.301), 50: (2.678, 2.403, 2.009, 1.676, 1.299), 55: (2.668, 2.396, 2.004, 1.673, 1.297), 60: (2.660, 2.390, 2.000, 1.671, 1.296), 65: (2.654, 2.385, 1.997, 1.669, 1.295), 70: (2.648, 2.381, 1.994, 1.667, 1.294), 75: (2.643, 2.377, 1.992, 1.665, 1.293), 80: (2.639, 2.374, 1.990, 1.664, 1.292), 90: (2.632, 2.368, 1.987, 1.662, 1.291), 100: (2.626, 2.364, 1.984, 1.660, 1.290), 200: (2.601, 2.345, 1.972, 1.653, 1.286), 300: (2.592, 2.339, 1.968, 1.650, 1.284), 400: (2.588, 2.336, 1.966, 1.649, 1.284), 500: (2.586, 2.334, 1.965, 1.648, 1.283), 750: (2.582, 2.331, 1.963, 1.647, 1.283), 1000: (2.581, 2.330, 1.962, 1.646, 1.282), 2000: (2.578, 2.328, 1.961, 1.646, 1.282), 'inf': (2.576, 2.326, 1.960, 1.645, 1.282)}
ONE, TWO = (0.005, 0.01, 0.025, 0.05, 0.10), (0.01, 0.02, 0.05, 0.10, 0.20)
ROWS = sorted(k for k in TABLE if k != 'inf')
# values read off the book's printed table (page 5.13) and its worked answers, to check the table itself
BOOK = {(16, 'one', 0.05): 1.746, (22, 'one', 0.01): 2.508, (18, 'two', 0.10): 1.734, (4, 'two', 0.05): 2.776, (29, 'two', 0.05): 2.045, (55, 'two', 0.05): 2.004, (60, 'two', 0.01): 2.660,
        (24, 'one', 0.05): 1.711, (60, 'one', 0.01): 2.390, (7, 'two', 0.05): 2.365, (10, 'two', 0.05): 2.228, (11, 'two', 0.05): 2.201, (20, 'two', 0.01): 2.845, (15, 'two', 0.05): 2.131,
        (9, 'two', 0.05): 2.262, (8, 'two', 0.05): 2.306, (24, 'two', 0.05): 2.064, (24, 'two', 0.01): 2.797, (20, 'two', 0.10): 1.725, (29, 'one', 0.05): 1.699, (31, 'one', 0.005): 2.744,
        (45, 'one', 0.005): 2.690, (750, 'one', 0.005): 2.582, (18, 'one', 0.10): 1.330, (12, 'two', 0.05): 2.179, (100, 'one', 0.10): 1.290, (2000, 'two', 0.05): 1.961}
def row(df): return max(r for r in ROWS if r <= df)
def crit(df, a, tails=2): return TABLE[row(df)][(TWO if tails == 2 else ONE).index(a)]
def tstat(xb, mu, S, n): return (xb - mu) / (S / math.sqrt(n))
def msd(xs):
    m = sum(xs) / len(xs); return m, math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))
def dec(t, df, a=0.05): return 'reject' if abs(t) > crit(df, a) else 'do not reject'
def L(*a): return ', '.join(f'{x:.8g}' for x in a)

RAIN = [8, 5, 7, 5, 6]; rm, rs = msd(RAIN)
STUDY = [4.5, 6, 5.5, 7, 6.5, 5, 6, 7.5]; COACH = [72, 68, 75, 80, 66, 74, 78, 71, 69, 77]
Q5n = 64; Q5xb = 127808 / Q5n; Q5S = math.sqrt(9694.6 / (Q5n - 1))
pop4 = [2, 4, 6, 8]; means2 = [sum(s) / 2 for s in itertools.product(pop4, repeat=2)]; mu4 = sum(pop4) / 4
sd_means2 = math.sqrt(sum((m - mu4) ** 2 for m in means2) / len(means2)); sig4 = math.sqrt(sum((x - mu4) ** 2 for x in pop4) / 4)
def srs_walk(N, n, seq):
    ch = []
    for x in seq:
        if len(ch) >= n: break
        if 1 <= x <= N and x not in ch: ch.append(x)
    return ch
def sys_s(N, n, r): k = N // n; return [r + k * i for i in range(n)]
GA, GB = [12, 15, 14, 10, 13, 14], [9, 11, 10, 12, 8, 10]
def pooled(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b); q = sum((x - ma) ** 2 for x in a) + sum((x - mb) ** 2 for x in b); sp = math.sqrt(q / (len(a) + len(b) - 2))
    return (ma - mb) / (sp * math.sqrt(1 / len(a) + 1 / len(b))), len(a) + len(b) - 2
def welch_t(x1, s1, n1, x2, s2, n2): return (x1 - x2) / math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)
farm_t = welch_t(191, 38, 8, 199, 12, 10); grp_t, grp_df = pooled(GA, GB)
def one_dec(xb, mu, S, n, a, side):
    t = tstat(xb, mu, S, n); c = crit(n - 1, a, 1); return 'reject' if (t < -c if side == 'left' else t > c) else 'do not reject'

exp = {'p5': math.comb(4, 2), 'p6': 1 / 50, 'p7': 10 / 50, 'p8': math.comb(50, 10), 's4': 600 / 30, 's6': 120 / 8, 'b5': 75, 'r7': 47.5 - 50,
 'd2': sd_means2, 'd5': 20 / math.sqrt(25), 'd6': 2 ** 2, 'd10': 30, 'h6': 30 - 1, 'h7': 3 - 1, 'h8': 5 * 10 - (8 + 12 + 9 + 15), 'h9': 15 - 1, 'h10': 26 - 1,
 't2': tstat(rm, 8, rs, 5), 't4': tstat(17, 15, 5.5, 30), 't7': tstat(Q5xb, 2000, Q5S, Q5n), 't9': tstat(49.6, 50, 1, 60), 't11': tstat(69, 72, 6.5, 25), 't13': tstat(497, 500, 6, 16),
 't15': tstat(msd(STUDY)[0], 5, msd(STUDY)[1], 8), 't17': tstat(msd(COACH)[0], 70, msd(COACH)[1], 10), 't21': tstat(52, 50, 4, 16), 't23': tstat(46, 50, 6, 9), 't25': tstat(108, 100, 10, 25),
 'x6': crit(16, 0.05, 1), 'x7': -crit(22, 0.01, 1), 'w1': farm_t, 'w3': grp_t}
exp = {k: float(v) for k, v in exp.items()}
opt = {'p1': 'b', 'p2': 'c', 'p3': 'd', 's7': 'b', 's8': 'c', 's9': 'a', 'b7': 'a', 'b8': 'c', 'b9': 'c', 'b10': 'd', 'b11': 'd', 'b12': 'b', 'r4': 'c', 'r5': 'd', 'd7': 'd', 'd8': 'a', 'd9': 'c',
 'c2': 'c', 'c6': 'b', 'h1': 'c', 'h2': 'd', 'h3': 'a', 'h4': 'd', 'h5': 'c', 'k6': 'c', 't27': 'c', 'x1': 'b', 'x2': 'c', 'x3': 'd', 'x4': 'b', 'x5': 'a', 'w5': 'b'}
typed = dict(opt)
typed.update({'p4': 'census, sample, sample', 's1': L(*sys_s(12, 4, 2)), 's2': L(*srs_walk(80, 5, [23, 87, 5, 61, 23, 94, 47, 80, 12, 66])), 's3': L(*sys_s(90, 15, 4)), 's5': L(*sys_s(600, 30, 13)),
 'b1': 'unbiased', 'b2': 'unbiased', 'b3': 'biased', 'b4': 'biased', 'b6': 'unbiased', 'r1': 'parameter, statistic', 'r2': 'parameter, statistic', 'r3': 'parameter, statistic, statistic',
 'r6': L(66.4 - 64, 61.8 - 64), 'r8': L(*[sum(s) / 2 - mu4 for s in [(2, 4), (6, 8), (4, 8)]]), 'd1': L(len(means2), sum(means2) / len(means2)), 'd3': L(4 ** 3, sig4 / math.sqrt(3)),
 'd4': L(*[12 / math.sqrt(n) for n in (9, 36, 144)]), 'c1': L(30 - 5, 30 + 5), 'c3': L((100 + 300) / 2, (300 - 100) / 2), 'c4': L(3.2 - 0.4, 3.2 + 0.4), 'c5': L(40 - 6, 40 + 6),
 'k1': f'±{crit(18, 0.10):.3f}', 'k2': f'±{crit(4, 0.05):.3f}', 'k3': f'±{crit(11, 0.05):.3f}', 'k4': f'±{crit(20, 0.01):.3f}', 'k5': f'±{crit(20, 0.05):.3f}', 'k7': f'±{crit(59, 0.05):.3f}', 'k8': f'±{crit(16, 0.05):.3f}',
 't1': L(rm, rs), 't6': L(Q5xb, Q5S), 't3': dec(exp['t2'], 4), 't5': dec(exp['t4'], 29), 't8': dec(exp['t7'], 63, 0.01), 't10': dec(exp['t9'], 59), 't12': dec(exp['t11'], 24), 't14': dec(exp['t13'], 15),
 't16': dec(exp['t15'], 7), 't18': dec(exp['t17'], 9), 't22': dec(exp['t21'], 15), 't24': dec(exp['t23'], 8), 't26': dec(exp['t25'], 24),
 't19': ', '.join(dec(tstat(247.5, 250, 5, 25), 24, a) for a in (0.05, 0.01)), 't20': ', '.join(dec(1.9, 20, a) for a in (0.05, 0.10)),
 'x8': one_dec(69, 72, 6.5, 25, 0.05, 'left'), 'x9': one_dec(Q5xb, 2000, Q5S, Q5n, 0.01, 'left'), 'x10': one_dec(17, 15, 5.5, 30, 0.05, 'right'),
 'w2': 'reject' if abs(farm_t) > crit(min(8, 10) - 1, 0.05) else 'do not reject', 'w4': dec(grp_t, grp_df)})
alt = {'t2': '-3.10', 'b4': 'unrepresentative', 'b6': 'Unbiased - random sampling', 't5': 'accept H0', 't3': 'H0 rejected', 't8': 'not rejected', 'k1': '+1.734 and -1.734', 'k2': '-2.776, 2.776',
 'c1': '25% to 35%', 'p4': 'census, sample survey, sample', 's2': '05, 23, 47, 61, 80', 'r1': 'P, S', 't19': 'reject at 5%, do not reject at 1%', 'p8': '10272278170', 't12': 'reject H₀',
 't14': 'fail to reject H0', 'x4': '(b)', 'k4': '+-2.845', 't1': 'x̄ = 6.2, S = 1.30', 't6': '1997, 12.40', 'w2': "don't reject"}
wrong = {'k1': '1.734', 'k2': '±2.132', 't5': 'reject', 't10': 'do not reject', 't2': '3.09', 't4': '0.36', 'b6': 'biased', 'b4': 'unbiased', 'h9': '15', 'x7': '2.508', 'p7': '0.02',
 'r1': 'statistic, parameter', 's1': '3, 6, 9, 12', 'c1': '30, 35', 'p4': 'census, census, sample', 't19': 'reject, reject', 't1': '6.2, 1.166', 'h2': 'a', 't9': '-0.4', 'd2': '2.236',
 'k3': '±2.179', 't3': 'accept', 'b3': 'unbiased', 's2': '23, 61, 47, 80, 12', 'k5': '±1.725', 't12': 'not rejected'}
BIAS_ANS = [False, True, False, True, True, False, True, True, False, True, False, True, False]   # the lab's BIAS bank, answered here

def py_gen(name, p):
    """Recompute a generated problem's answer in Python from its parameters (a number, or the text to type)."""
    if name == 'comb': return math.comb(p['N'], p['n'])
    if name == 'chance': return 1 / p['N'] if p.get('one') else p['n'] / p['N']
    if name == 'sys': return L(*[p['r'] + p['N'] // p['n'] * i for i in range(p['n'])])
    if name == 'rnt': return L(*srs_walk(p['N'], p['n'], p['seq']))
    if name == 'bias': return ('biased' if BIAS_ANS[p['i']] else 'unbiased') if 'i' in p else None
    if name == 'serr': return sum(p['smp']) / len(p['smp']) - sum(p['pop']) / len(p['pop'])
    if name == 'se': return p['sigma'] / math.sqrt(p['n'])
    if name == 'seN': return (p['sigma'] / p['e']) ** 2
    if name == 'ci': return L(p['est'] - p['m'], p['est'] + p['m'])
    if name == 'ciBack': return L((p['lo'] + p['hi']) / 2, (p['hi'] - p['lo']) / 2)
    if name == 'df': return p['n'] - 1
    if name == 'dfLast': return (len(p['xs']) + 1) * p['m'] - sum(p['xs'])
    if name == 'tcrit': df = p['n'] - 1 if p.get('n') else p['df']; return f'±{crit(df, p["a"]):.3f}'
    if name == 'tone': c = crit(p['df'], p['a'], 1); return -c if p['side'] == 'left' else c
    if name == 'two':
        t = welch_t(p['x1'], p['s1'], p['n1'], p['x2'], p['s2'], p['n2']); return t if p.get('ask', 't') == 't' else ('reject' if abs(t) > crit(min(p['n1'], p['n2']) - 1, p.get('a', 0.05)) else 'do not reject')
    if name == 'twoP':
        t, df = pooled(p['xs1'], p['xs2']); return t if p.get('ask', 't') == 't' else dec(t, df, p.get('a', 0.05))
    if name == 'tdir': return one_dec(p['xb'], p['mu'], p['S'], p['n'], p.get('a', 0.05), p['side'])
    if name in ('ttest', 'traw'):
        if name == 'traw': xb, S = msd(p['xs']); n = len(p['xs'])
        else: xb, S, n = p['xb'], p['S'], p['n']
        t = tstat(xb, p['mu'], S, n); return t if p.get('ask', 't') == 't' else dec(t, n - 1, p.get('a', 0.05))
    return None

# ---------- upgrade (2026-12-06): example dropdowns (xbox) + animations on every concept tab ----------
import re
XBT = {'xsp': 'sample', 'xds': 'dist', 'xci': 'ci', 'xhy': 'hyp', 'xtt': 'ttest', 'xtb': 'ttable', 'xex': 'extra'}
# answers of the dropdown items that are not built from a template (option letters, classifications), worked out here
XEXP = {'Insurance claims and the CLT': 'b', '99% vs 95% interval': 'b', 'A larger sample': 'b', 'Courier: delivery-time claim': 'a', 'Bank: waiting-time promise': 'b',
        'df = 24: the sample size': 'c', 'Feedback cards at a restaurant': 'biased'}
# a few commerce answers written out by hand as a cross-check of py_gen
assert srs_walk(60, 5, [47, 8, 75, 33, 8, 61, 19, 52, 26]) == [47, 8, 33, 19, 52] and math.comb(12, 3) == 220 and 7 * 54 - (52 + 47 + 60 + 55 + 49 + 58) == 57
assert abs(tstat(0.985, 1, 0.02, 20) + 3.354) < 1e-3 and dec(tstat(2380, 2500, 300, 25), 24) == 'do not reject' and abs(pooled([48, 52, 50, 47, 53], [44, 46, 45, 47, 43])[0] - 3.727) < 1e-3
def strip(h): return re.sub(r'<[a-zA-Z/][^>]*>', '', h).replace('&lt;', '<').replace('&gt;', '>').strip()
def bold(step):
    m = re.search(r'<b>(.*?)</b>', step); return strip(m.group(1)) if m else ''
def nums_in(s):
    out = []
    for x in re.findall(r'-?\d*\.?\d+(?:/\d+)?', s.replace('−', '-').replace(',', '')):
        a, _, d = x.partition('/'); out.append(float(a) / float(d) if d else float(a))
    return out
def close(x, e): return abs(x - e) <= max(0.006, 6e-4 * abs(e))
def same(e, b):
    """Does the bold answer b show the expected answer e (number, decisions, option letter, ±c, number list or words)?"""
    bl = b.lower()
    if isinstance(e, (int, float)): ns = nums_in(b); return bool(ns) and close(ns[-1], e)
    e = str(e)
    if re.fullmatch('[a-d]', e): return bl.startswith(f'({e})')
    parts = [x.strip() for x in e.split(',')]
    if all(p in ('reject', 'do not reject') for p in parts):
        segs = [x.strip() for x in re.split(r',| and ', bl) if x.strip()]; return len(segs) == len(parts) and all(g.startswith(p) for g, p in zip(segs, parts))
    if e.startswith('±'): ns = nums_in(b); return '±' in b and bool(ns) and close(abs(ns[-1]), float(e[1:]))
    if re.fullmatch(r'[-\d.,\s]+', e): ne, nb = nums_in(e), nums_in(b); return len(ne) == len(nb) and all(close(x, y) for x, y in zip(nb, ne))
    w = lambda z: re.findall(r'[a-z]+', z.lower()); return w(e) == w(b)
JS_ITEM = 'it => ({t:it.t, tag:it.tag, id:it.id || null, tp:it.tp || null, p:it.p || null, key:it.key || null, steps:it.steps, biz:it.biz || "", q:it.q})'

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Inferential_Statistics_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    # the embedded t-table equals the Python table, and both match the values printed in the book
    jt = pg.evaluate('Object.fromEntries(Object.entries(TT))'); bad_t = [k for k in TABLE if any(abs(a - c) > 5e-4 for a, c in zip(jt[str(k)], TABLE[k]))]
    bad_b = [(k, v) for k, v in BOOK.items() if abs(crit(k[0], k[2], 2 if k[1] == 'two' else 1) - v) > 5e-4]
    print('t-table rows', len(jt), '| differs from Python', bad_t, '| differs from the book', bad_b)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k: (ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k] - v) > 1e-6 * max(1, abs(v))}
    book = [k for k in ans if pg.evaluate(f'/^(Book|Exercise)/.test(EXS["{k}"].src)')]
    print('examples', len(ans), '| from the book', len(book), '| mismatches', bad)
    print('not covered by exp/typed:', [k for k in ans if k not in exp and k not in typed])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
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
    # generated t-tests never sit on the edge of the table value (no ambiguous decisions)
    def margin(g):
        p = g['p']; xb, S, n = (*msd(p['xs']), len(p['xs'])) if g['tpl'] == 'traw' else (p['xb'], p['S'], p['n'])
        return abs(abs(tstat(xb, p['mu'], S, n)) - crit(n - 1, p.get('a', 0.05)))
    edge = [g['p'] for g in gen if g['tpl'] in ('ttest', 'traw') and margin(g) < 0.05]
    print('templates seen', sorted(seen), '| t-tests near the critical value', edge[:3])
    print('generator answers vs Python: mismatches', gm[:5])
    print('generated check fails', gf[:8])
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:90], '=>', g['txt'])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'), '| A-R/case', pg.evaluate('QZ.bank.filter(q => q.type).length'), '|', pg.inner_text('#quiz')[:50].replace('\n', ' '))
    pg.click('#tabs [data-tab="which"]'); n = pg.evaluate('WITEMS.length')
    for i in range(n): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer items', n, '|', pg.inner_text('#wq')[:40].replace('\n', ' '))
    last = lambda s: pg.inner_text(s).strip().split('\n')[-1]
    setv = lambda sel, v: pg.evaluate(f'(() => {{ const e = document.querySelector("{sel}"); e.value = "{v}"; e.dispatchEvent(new Event("input")); }})()')
    # interactive widgets
    pg.click('#tabs [data-tab="sample"]'); setv('#spN', 60); setv('#spn', 6); setv('#spM', 'sys'); pg.fill('#spR', '3'); pg.click('#spGo'); print('  systematic:', pg.inner_text('#spOut').split('\n')[2])
    for m in ('srs', 'rnt', 'conv', 'end2', 'srs', 'srs'): setv('#spM', m); pg.click('#spGo')
    print('  samples strip:', last('#spHist'))
    pg.click('#tabs [data-tab="dist"]'); pg.click('#ds1000'); print('  sampling dist (skewed, n = 5):', pg.inner_text('#dsStats').replace('\n', ' ')[:200])
    setv('#dsN', 36); pg.click('#ds1000'); print('  n = 36:', last('#dsStats')[:160]); print('  exact {2,4,6,8}:', last('#dsEx'))
    pg.click('#tabs [data-tab="ci"]'); print('  CI:', last('#ciOut'), '|', last('#ciBk')); pg.click('#cs100'); pg.click('#cs100'); print('  CI sim:', pg.inner_text('#csStat').replace('\n', ' ')[:120])
    pg.click('#tabs [data-tab="hyp"]'); print('  H0/H1:', pg.inner_text('#hyOut').split('\n')[1]); pg.click('[data-hd="2,2"]'); pg.click('[data-hd="0,1"]'); print('  drill:', pg.inner_text('#hdBox').split('\n')[0]); print('  df:', last('#dfOut'))
    pg.click('#tabs [data-tab="ttest"]')
    for i in (0, 1, 3, 4, 7):
        pg.click(f'[data-tp="{i}"]'); pg.click('#ttAll'); print('  t-test', i, ':', pg.inner_text('#ttSteps').strip().split('\n')[-2][:110])
    pg.click('#tabs [data-tab="ttable"]')
    for d in ('18,0.1,two', '59,0.05,two', '22,0.01,left', '16,0.05,right'): pg.click(f'[data-tb="{d}"]'); print('  table', d, ':', last('#tbOut'))
    pg.click('#tabs [data-tab="extra"]'); pg.click('[data-d1="69,6.5,25,72,left,0.05"]'); print('  one-tailed Q7:', last('#d1Out')); pg.click('[data-tg="191,38,8,199,12,10,u"]'); print('  two-group farm:', pg.inner_text('#tgOut').strip().split('\n')[-1])
    pg.click('[data-tg="13,1.78885,6,10,1.41421,6,e"]'); print('  two-group pooled:', pg.inner_text('#tgOut').strip().split('\n')[-1])
    pg.click('#tabs [data-tab="ttest"]'); pg.click('[data-tp="0"]'); pg.click('#ttNext'); pg.click('#ttNext'); pg.click('#ttNext'); pg.screenshot(path=f'{SH}/ttest_steps.png', full_page=True)
    pg.click('#tabs [data-tab="dist"]'); pg.click('#ds1000'); pg.screenshot(path=f'{SH}/dist_run.png', full_page=True)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    # ---------- example dropdowns + animations ----------
    xprob, xui, xtags, ngen = [], [], {}, {}
    for pre, tab in XBT.items():
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(150); e0 = len(errs)
        if pg.evaluate('document.querySelectorAll("#main .bizcard").length') < 2: xui.append(('commerce cards', tab))
        while pg.evaluate(f'xbItems("{pre}").filter(x => x.tag === "New").length') < 53: pg.click(f'[data-xb="{pre}"] [data-xb-gen]')
        its = pg.evaluate(f'xbItems("{pre}").map({JS_ITEM})'); tg = {}
        for i, it in enumerate(its):
            tg[it['tag']] = tg.get(it['tag'], 0) + 1
            if not it['steps'] or not it['steps'][-1].startswith('Answer:'): xui.append(('no Answer line', pre, it['t']))
            if it['tag'] == 'Commerce' and not it['biz']: xui.append(('commerce item without biz', pre, it['t']))
            if re.search(r'undefined|NaN|Infinity|\bnull\b(?! hyp|\))|\[object', it['t'] + it['q'] + ''.join(it['steps'])): xui.append(('bad text', pre, it['t']))
            if it['t'] in XEXP: e = XEXP[it['t']]
            elif it['id']: e = exp[it['id']] if it['id'] in exp else typed.get(it['id'])
            elif it['tp']: e = py_gen(it['tp'], it['p'])
            else: e = None
            if e is None: xprob.append(('NO EXPECTED ANSWER', pre, it['t'])); continue
            if it['key'] and it['key'] != e: xprob.append(('key', pre, it['t'], it['key'], e))
            b0 = bold(it['steps'][-1])
            if not same(e, b0): xprob.append((pre, it['t'], b0[:60], e))
            pg.select_option(f'[data-xb="{pre}"] select', str(i))
            try: pg.evaluate(f'[0, 0.25, 0.5, 0.75, 1].forEach(t => PLAY["{pre}"].frame(t))')
            except Exception as ex: xui.append(('animation', pre, it['t'], str(ex)[:100]))
        xtags[pre] = tg; ngen[pre] = tg.get('New', 0)
        if len(its) - tg.get('New', 0) < 10 or not tg.get('Commerce'): xui.append(('too few fixed items', pre, tg))
        pg.click(f'[data-xb="{pre}"] [data-xb-step]'); n1 = pg.inner_text(f'[data-xb="{pre}"] .xb-n'); pg.click(f'[data-xb="{pre}"] [data-xb-all]'); n2 = pg.inner_text(f'[data-xb="{pre}"] .xb-n')
        if not n1.startswith('1 /') or n2.split(' / ')[0] != n2.split(' / ')[1].split(' ')[0]: xui.append(('step reveal', pre, n1, n2))
        for v in (0, 500, 1000):
            pg.evaluate(f'(() => {{ const e = document.querySelector("[data-scrub=\\"{pre}\\"]"); e.value = {v}; e.dispatchEvent(new Event("input")); }})()')
            if abs(pg.evaluate(f'PLAY["{pre}"].t') - v / 1000) > 1e-9: xui.append(('scrub', pre, v))
        pg.select_option(f'[data-xb="{pre}"] select', '0'); pg.click(f'[data-play="{pre}"]')
        try: pg.wait_for_function(f'PLAY["{pre}"].t >= 1', timeout=15000)
        except Exception: xui.append(('play did not reach t = 1', pre))
        if len(errs) > e0: xui.append(('errors', pre, errs[e0:e0 + 2]))
        pg.screenshot(path=f'{SH}/x_{tab}.png', full_page=True)
    print('dropdown tags', xtags)
    print('generated per dropdown', ngen)
    print('dropdown answer problems', xprob[:8], len(xprob))
    print('dropdown/animation UI problems', xui[:8])
    m = b.new_page(viewport={'width':390, 'height':800}); m.on('pageerror', lambda e: errs.append('mobile ' + str(e))); m.goto(URL)
    ACT = {'sample': ['#spGo', '#spGo'], 'dist': ['#ds1000'], 'ci': ['#cs100'], 'ttest': ['#ttAll'], 'extra': []}
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(200)
        for s in ACT.get(t, []): m.click(s); m.wait_for_timeout(100)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
        m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
    for pre, tab in XBT.items():
        m.click(f'#tabs [data-tab="{tab}"]'); m.wait_for_timeout(120); n = m.evaluate(f'xbItems("{pre}").length'); wide = []
        for i in range(n):
            m.select_option(f'[data-xb="{pre}"] select', str(i))
            if m.evaluate('document.documentElement.scrollWidth') > 392: wide.append(i)
        if wide: print('mobile overflow in dropdown', pre, wide[:6])
        m.screenshot(path=f'{SH}/m_x_{tab}.png', full_page=True)
    print('ERRORS', errs)
