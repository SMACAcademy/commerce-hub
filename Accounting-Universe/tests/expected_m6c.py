"""Milestone 6c — Provisions and Reserves, recomputed independently in plain Python (no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m6c.py
1. The Chapter 16 notes' figures as printed there (Illustrations 1-4, MCQ 6), and the lab's own three-year problem (worked by hand).
2. tests/dump_prov.js problems (6 classics + 270 generated) — each worked from the rules alone and compared with the engine:
   new provision = (debtors − further bad debts) × rate; charge = all bad debts + new − old (negative → written back);
   net debtors = debtors − further − new provision; secret reserve = (shown − proper) or (proper − shown) for stock;
   reserves = % of profit or a fixed amount, profit left = profit − reserves."""
import json, os, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_prov.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
P = lambda rupees: int(round(rupees * 100))
def pct(base, rate):  # paise, half-up
    return int((Decimal(base) * Decimal(str(rate)) / 100).quantize(Decimal(1), rounding=ROUND_HALF_UP))

def solve(c):
    if c['kind'] == 'pdd':
        old, ys = P(c.get('opening', 0)), []
        for y in c['years']:
            d, b, f = P(y['debtors']), P(y.get('bdDuring', 0)), P(y.get('further', 0))
            new = pct(d - f, y['rate']); ys.append([b + f, new, b + f + new - old, d - f - new]); old = new
        return {'years': ys, 'pddClose': old, 'bdClose': 0, 'balanced': True, 'plSide': ['dr' if y[2] >= 0 else 'cr' for y in ys]}
    if c['kind'] == 'secret':
        rows = []
        for x in c['items']:
            m = x['m']
            if m in ('dep', 'pdd'): sh, pr = pct(P(x['base']), x['used']), pct(P(x['base']), x['proper']); rows.append([sh, pr, sh - pr])
            elif m == 'stock': rows.append([P(x['shown']), P(x['proper']), P(x['proper']) - P(x['shown'])])
            elif m == 'liab': rows.append([P(x['shown']), P(x['proper']), P(x['shown']) - P(x['proper'])])
            else: rows.append([P(x['amt']), 0, P(x['amt'])])
        return {'hidden': rows, 'total': sum(r[2] for r in rows)}
    profit = P(c['profit']); amts = [pct(profit, t['pct']) if t.get('pct') is not None else P(t['amt']) for t in c['transfers']]
    return {'amts': amts, 'left': profit - sum(amts), 'balanced': True, 'n': len(amts) + (1 if c.get('invest') else 0)}

# 1. printed in the notes (₹) — and p4, worked by hand
R = lambda *v: [P(x) for x in v]
NOTES = {'p1': {'years': [R(5000, 10000, 9000, 190000)]},
         'p2': {'years': [R(5000, 10000, -3000, 190000)]},
         'p3': {'years': [R(10000, 7000, 13000, 133000)]},
         'p4': {'years': [R(5000, 9400, 6400, 178600), R(10500, 12000, 13100, 228000), R(2400, 8000, -1600, 152000)]},
         'p5': {'hidden': [R(100000, 60000, 40000), R(250000, 280000, 30000), R(30000, 15000, 15000)], 'total': P(85000)},
         'p6': {'amts': R(30000, 25000), 'left': P(245000)}}
problems = []
for d in data:
    mine, e = solve(d['problem']), d['engine']
    if e != mine: problems.append(f"{d['id']}: engine {e} python {mine}")
    if d['id'] in NOTES and any(mine[k] != v for k, v in NOTES[d['id']].items()): problems.append(f"{d['id']}: does not match the notes {NOTES[d['id']]} vs {mine}")
    if d['problem'].get('level'):
        vals = [v for y in mine.get('years', []) for v in y] + [v for r in mine.get('hidden', []) for v in r] + mine.get('amts', []) + [mine.get('left', 0)]
        if any(v % 100 for v in vals): problems.append(f"{d['id']}: not in whole rupees")
        if d['problem']['kind'] == 'pdd' and any(y[2] == 0 or y[3] <= 0 for y in mine['years']): problems.append(f"{d['id']}: a year with no charge or no debtors")
kinds = {k: sum(1 for d in data if d['problem']['kind'] == k) for k in ('pdd', 'secret', 'reserve')}
wb = sum(1 for d in data if d['problem']['kind'] == 'pdd' for y in solve(d['problem'])['years'] if y[2] < 0)
print(f"{len(data)} Chapter 16 problems recomputed independently (6 classics + {len(data) - 6} generated: {kinds}; {wb} years with an excess written back)")
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:4]}')
sys.exit(1 if problems else 0)
