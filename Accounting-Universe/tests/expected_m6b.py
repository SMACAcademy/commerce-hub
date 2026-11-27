"""Milestone 6b — Depreciation, recomputed independently in plain Python (no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m6b.py
1. The four multi-year illustrations of the Chapter 15 notes, figure by figure as printed there.
2. tests/dump_depreciation problems (the 4 classics + 90 generated) — this script works each one from the rules alone
   (months from purchase to 31 March / up to the date of sale; SLM on cost, WDV on book value; depreciation to the date of
   sale; profit or loss = price − book value; provision method keeps the asset at cost) and compares with the engine."""
import json, os, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_dep.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)

def mstart(d):            # first month counted for a purchase (bought on the 1st → that month)
    y, m, dd = map(int, d.split('-')); return y * 12 + m - 1 + (0 if dd <= 15 else 1)
def mend(d):              # month boundary after a sale (sold on the last day → that month counts; on the 1st → not)
    import calendar
    y, m, dd = map(int, d.split('-')); last = calendar.monthrange(y, m)[1]
    return y * 12 + m - 1 + (1 if dd == last or dd > 15 else 0)
fy_of = lambda d: int(d[:4]) if int(d[5:7]) >= 4 else int(d[:4]) - 1
def dep(base, rate, months):  # paise, half-up
    return int((Decimal(base) * Decimal(rate) * months / Decimal(1200)).quantize(Decimal(1), rounding=ROUND_HALF_UP))

def solve(p):
    items = {i['id']: {'cost': (i['cost'] + i.get('extra', 0)) * 100, 'date': i['date'], 'wdv': (i['cost'] + i.get('extra', 0)) * 100, 'acc': 0, 'sold': False} for i in p['items']}
    sales = {s['id']: s for s in p.get('sales') or []}
    deps, sale_out = [], []
    for k in range(p['years']):
        y = p['start'] + k; F, T = y * 12 + 3, (y + 1) * 12 + 3; total = 0
        for iid, s in sorted(sales.items(), key=lambda kv: kv[1]['date']):
            if fy_of(s['date']) != y: continue
            it = items[iid]; m = max(0, mend(s['date']) - max(F, mstart(it['date'])))
            d = dep(it['cost'] if p['method'] == 'SLM' else it['wdv'], p['rate'], m)
            it['acc'] += d; it['wdv'] -= d; total += d; it['sold'] = True
            sale_out.append([iid, it['wdv'], s['price'] * 100 - it['wdv']])
        for iid, it in items.items():
            if it['sold'] or fy_of(it['date']) > y: continue
            m = max(0, T - max(F, mstart(it['date'])))
            d = min(it['wdv'], dep(it['cost'] if p['method'] == 'SLM' else it['wdv'], p['rate'], m))
            it['acc'] += d; it['wdv'] -= d; total += d
        deps.append(total)
    held = [it for it in items.values() if not it['sold']]
    asset = sum(it['wdv'] for it in held) if p['recording'] == 'asset' else sum(it['cost'] for it in held)
    prov = sum(it['acc'] for it in held) if p['recording'] == 'provision' else None
    return {'dep': deps, 'sales': sale_out, 'asset': asset, 'prov': prov, 'bookValue': sum(it['wdv'] for it in held)}

# 1. the notes, as printed (₹)
NOTES = {'d4': ([12500, 25000, 25000], [], 187500, None),
         'd5': ([76000, 76800, 47240], [['A', 172800, -22800]], 187160, None),
         'd6': ([32000, 32000, 30500], [['Y', 93000, -8000]], 350000, 67500),
         'd7': ([120000, 124000, 92000], [['Q', 136000, 9000]], 640000, 272000)}
problems = []
for d in data:
    mine = solve(d['problem']); e = d['engine']
    got = {'dep': e['dep'], 'sales': e['sales'], 'asset': e['asset'], 'prov': e['prov'], 'bookValue': e['bookValue']}
    if got != mine: problems.append(f"{d['id']}: engine {got} python {mine}")
    if d['id'] in NOTES:
        dp, sl, a, pv = NOTES[d['id']]
        printed = {'dep': [x * 100 for x in dp], 'sales': [[i, b * 100, r * 100] for i, b, r in sl], 'asset': a * 100, 'prov': pv * 100 if pv is not None else None}
        if {k: mine[k] for k in printed} != printed: problems.append(f"{d['id']}: does not match the notes {printed} vs {mine}")
    if e['disposalClosed'] is False: problems.append(f"{d['id']}: disposal account not closed")
    if d['problem'].get('level') and any(v % 100 for v in e['dep'] + [r for _, b, r in e['sales']]): problems.append(f"{d['id']}: not in whole rupees")

print(f"{len(data)} depreciation problems recomputed independently (4 from the notes + {len(data) - 4} generated)")
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:4]}')
sys.exit(1 if problems else 0)
