"""Exam Practice — recomputed independently in plain Python (no app code).
Run: py -3.10 Accounting-Universe/tests/expected_exam.py
1. 20 kinds × 100 numerical questions: the answer and every diagnosed wrong answer (the figure a named slip produces) worked again
   from the question's own figures; the answer is in whole rupees and differs from every wrong value.
2. The objective banks: every question has 2–4 options and a valid key; every wrong option of a trap question explains itself and
   names a known mistake; no duplicate ids."""
import json, os, subprocess, sys
from fractions import Fraction as Fr

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_exam.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)

def calc(k, p):
    g = lambda *n: [Fr(p[x]) if not isinstance(p[x], bool) else p[x] for x in n]
    if k == 'equation':
        cash, stock, debt, furn, cred, loan = g('cash', 'stock', 'debt', 'furn', 'cred', 'loan'); A, L = cash + stock + debt + furn, cred + loan
        return A - L, {A + L: 'eq-add-liab'}
    if k == 'eqProfit':
        cost, sale = g('cost', 'sale'); return sale - cost, {sale: 'eq-sale-whole'}
    if k == 'depSLM':
        cost, inst, life, scrap, m = g('cost', 'inst', 'life', 'scrap', 'months'); base = cost + inst - scrap
        return base / life * m / 12, {(cost - scrap) / life * m / 12: 'dep-install', (cost + inst) / life * m / 12: 'dep-scrap', base / life: 'dep-fullyear'}
    if k == 'depWDV':
        cost, rate = g('cost', 'rate'); d1 = cost * rate / 100; return (cost - d1) * rate / 100, {d1: 'dep-wdv-cost'}
    if k == 'assetSale':
        cost, rate, n, sale = g('cost', 'rate', 'n', 'sale'); return sale - (cost - cost * rate / 100 * n), {sale - cost: 'sale-ignore-dep'}
    if k == 'pddCharge':
        D_, b, o, f, pc = g('D', 'b', 'o', 'f', 'p'); new = (D_ - f) * pc / 100
        return b + f + new - o, {b + f + D_ * pc / 100 - o: 'pdd-base', b + f + new: 'pdd-old', f + new - o: 'pdd-bd'}
    if k == 'provDisc':
        D_, f, pc, d = g('D', 'f', 'p', 'd'); good = (D_ - f) * (100 - pc) / 100
        return good * d / 100, {D_ * d / 100: 'disc-base', (D_ - f) * d / 100: 'disc-base'}
    if k == 'mgr':
        N, rate = g('N', 'rate'); after = p['after']
        a, b = N * rate / (100 + rate), N * rate / 100
        return (a, {b: 'mgr-after'}) if after else (b, {a: 'mgr-before'})
    if k == 'intDrawings':
        W, rate = g('W', 'rate'); return W * rate / 100 / 2, {W * rate / 100: 'int-drw-full'}
    if k == 'intLoan':
        L, rate, m, paid = g('L', 'rate', 'months', 'paid'); due = L * rate / 100 * m / 12
        return due - paid, {L * rate / 100 - paid: 'loan-period', due: 'loan-paid'}
    if k == 'brs':
        bal, up, uc, ch, i = g('bal', 'up', 'uc', 'ch', 'int'); w = {bal - up + uc - ch + i: 'brs-sign'}
        if bal < 0: w[-bal + up - uc - ch + i] = 'brs-od'
        return bal + up - uc - ch + i, w
    if k == 'gstInv':
        lst, td, rate = g('list', 'td', 'rate'); net = lst * (100 - td) / 100; w = {net + lst * rate / 100: 'gst-td'}
        if p['intra']: w[net * (100 + rate / 2) / 100] = 'gst-half'
        return net * (100 + rate) / 100, w
    if k == 'opProfit':
        gp, sal, rent, dep, il, fire, ir = g('gp', 'sal', 'rent', 'dep', 'intLoan', 'fire', 'intRec'); op = gp - sal - rent - dep
        return op, {op - il - fire + ir: 'op-np'}
    if k == 'soa':
        Co, Cc, W, A = g('Co', 'Cc', 'W', 'A'); return Cc - Co + W - A, {Cc - Co: 'soa-drawings', Cc - Co + W + A: 'soa-addcap', Cc - Co - A: 'soa-drawings'}
    if k == 'rectProfit':
        np_, a, b, c = g('np', 'a', 'b', 'c'); return np_ + a - b - c, {np_ - a + b + c: 'rect-sign', np_ - a - b - c: 'rect-sign'}
    if k == 'adjExp':
        E_, x = g('E', 'x'); out = p['out']; return (E_ + x, {E_ - x: 'adj-sign'}) if out else (E_ - x, {E_ + x: 'adj-sign'})
    if k == 'stock':
        it = p['items']; tc = sum(Fr(i['cost']) for i in it); tn = sum(Fr(i['nrv']) for i in it)
        return sum(min(Fr(i['cost']), Fr(i['nrv'])) for i in it), {min(tc, tn): 'stock-total', tc: 'stock-cost'}
    if k == 'cashDisc':
        L, t, c = g('L', 't', 'c'); net = L * (100 - t) / 100; return net * (100 - c) / 100, {L * (100 - t - c) / 100: 'cd-on-list', L * (100 - c) / 100: 'td-ignored'}
    if k == 'petty':
        return sum(Fr(v) for _, v in p['ex']), {Fr(p['I']): 'petty-imprest'}
    if k == 'grossProfit':
        os_, pur, pr, wg, ci, co, sl, sr, cs = g('os', 'pur', 'pr', 'wages', 'ci', 'co', 'sales', 'sr', 'cs'); gp = (sl - sr) + cs - (os_ + pur - pr + wg + ci)
        return gp, {gp - co: 'gp-carriage-out', sl + cs - (os_ + pur + wg + ci): 'gp-returns'}
    raise KeyError(k)

problems = []
r2 = lambda x: round(float(x), 2)
for q in D['num']:
    ans, wrong = calc(q['key'], q['p'])
    tag = f"{q['key']}#{q['seed']}"
    if r2(ans) != r2(q['ans']): problems.append(f'{tag}: answer engine {q["ans"]} python {float(ans)}')
    if ans.denominator != 1: problems.append(f'{tag}: answer not in whole rupees ({float(ans)})')
    mine = {r2(v): m for v, m in wrong.items() if r2(v) != r2(ans)}
    theirs = {r2(v): m for v, m in q['wrong']}
    if mine != theirs: problems.append(f'{tag}: wrong answers engine {theirs} python {mine}')
    if any(m not in D['mistakes'] for m in theirs.values()): problems.append(f'{tag}: unknown mistake id')

ids = set()
for t in D['traps']:
    if t['id'] in ids: problems.append(f"duplicate trap {t['id']}")
    ids.add(t['id'])
    if not (2 <= len(t['opts']) <= 4 and 0 <= t['a'] < len(t['opts'])): problems.append(f"{t['id']}: bad options or key")
    if t['m'] not in D['mistakes']: problems.append(f"{t['id']}: unknown mistake {t['m']}")
    for i, (o, note) in enumerate(t['opts']):
        if i != t['a'] and not note.strip(): problems.append(f"{t['id']}: option {i} does not say why it is wrong")
    if len({o for o, _ in t['opts']}) != len(t['opts']): problems.append(f"{t['id']}: repeated option")
for x in D['labq']:
    if not (2 <= len(x['opts']) <= 5 and 0 <= x['a'] < len(x['opts'])): problems.append(f"{x['id']}: bad options or key")

by_unit = {u: sum(1 for t in D['traps'] if t['unit'] == u) for u in (1, 2, 3)}
print(f"{len(D['num'])} numerical questions of {len({q['key'] for q in D['num']})} kinds recomputed, {sum(len(q['wrong']) for q in D['num'])} diagnosed wrong answers checked; "
      f"{len(D['traps'])} trap questions (Unit 1 {by_unit[1]}, Unit 2 {by_unit[2]}, Unit 3 {by_unit[3]}) and {len(D['labq'])} lab questions checked")
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:5]}')
sys.exit(1 if problems else 0)
