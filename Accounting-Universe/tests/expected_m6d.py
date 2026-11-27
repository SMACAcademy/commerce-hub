"""Milestone 6d — Cash Book and subsidiary books (Chapters 10–11), recomputed independently in plain Python (no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m6d.py
1. The notes' illustrations, figure by figure as printed: Ch 10 Illustration 1 (single column, ₹41,000, totals ₹96,900),
   Illustration 4 (double column, cash ₹5,500, overdraft ₹47,150, totals ₹42,000 / ₹90,150), Illustration 5 (petty cash);
   Ch 11 Illustration 1 (Purchases Book ₹1,00,800) and Illustration 2 (Sales Book ₹62,140).
2. 90 generated months: each transaction routed by the rules alone (cash/bank → Cash Book, credit goods → day books,
   discounts / credit assets / drawings in goods → Journal Proper); cash and bank balances and book totals compared with the
   engine, and with the ledger (cash book balance = Cash A/c; Purchases A/c = Purchases Book + cash purchases)."""
import json, os, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_books.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
P = lambda r: int(round(r * 100))
pct = lambda v, r: int((Decimal(v) * Decimal(str(r)) / 100).quantize(Decimal(1), rounding=ROUND_HALF_UP))

def classic(c):
    if c['kind'] == 'petty':
        tot = {k: 0 for k in c['cols']}
        for _, _, col, amt in c['rows']: tot[c['cols'][col]] += P(amt)
        spent = sum(tot.values()); return {'tot': tot, 'spent': spent, 'balance': P(c['imprest']) - spent}
    o = c.get('opening') or {}; col = {'cash': P(o.get('cash', 0)), 'bank': P(o.get('bank', 0))}
    dr = {'cash': max(col['cash'], 0), 'bank': max(col['bank'], 0)}; cr = {'cash': 0, 'bank': max(-col['bank'], 0)}
    day = {'P': 0, 'S': 0, 'PR': 0, 'SR': 0}; parties = {}; jp = 0
    for r in c['rows']:
        for side, cl, _, amt, *rest in r.get('cb', []):
            (dr if side == 'dr' else cr)[cl] += P(amt)
        if 'day' in r:
            d = r['day']; amt = P(d['amt']) if 'amt' in d else sum(q * P(rt) for _, q, rt in d['items'])
            if 'items' in d and d.get('td'): amt -= pct(amt, d['td'])
            day[d['book']] += amt; s = 1 if d['book'] in ('S', 'PR') else -1; parties[d['party']] = parties.get(d['party'], 0) + s * amt
        if 'jp' in r: jp += 1
    close = {k: dr[k] - cr[k] for k in dr}
    tot = {k: max(dr[k] + max(-close[k], 0), cr[k] + max(close[k], 0)) for k in dr}
    return {'cash': close['cash'], 'bank': close['bank'], 'totCash': tot['cash'], 'totBank': tot['bank'], 'day': day, 'jp': jp, 'parties': parties}

def month(txns):
    col = {'cash': 0, 'bank': 0}; day = {'P': 0, 'S': 0, 'PR': 0, 'SR': 0}; jp = 0; cashPurch = 0
    for t in txns:
        a, p = t['action'], t['params']; m = p.get('mode'); amt = p.get('amount', 0)
        if a in ('buyGoods', 'sellGoods') and m == 'credit': day['P' if a == 'buyGoods' else 'S'] += amt; continue
        if a == 'purchaseReturn': day['PR'] += amt; continue
        if a == 'salesReturn': day['SR'] += amt; continue
        if a in ('drawGoods',) or (a == 'buyAsset' and m == 'credit'): jp += 1; continue
        if a == 'closingStock': continue
        if a == 'deposit': col['cash'] -= amt; col['bank'] += amt; continue
        if a == 'withdraw': col['cash'] += amt; col['bank'] -= amt; continue
        sign = +1 if a in ('capital', 'sellGoods', 'receiveIncome', 'receiveFromDebtor', 'takeLoan') else -1
        col[m] += sign * amt
        if a == 'buyGoods': cashPurch += amt
        if p.get('discount'): jp += 1
    return col, day, jp, cashPurch

problems = []
NOTES = {'b1': {'cash': P(41000), 'totCash': P(96900)}, 'b2': {'cash': P(5500), 'bank': -P(47150), 'totCash': P(42000), 'totBank': P(90150)},
         'b3': {'day': {'P': P(100800), 'S': 0, 'PR': 0, 'SR': 0}, 'parties': {'Orient Publishers': -P(76860), 'Kalyani Publishers': -P(23940)}},
         'b4': {'day': {'P': 0, 'S': P(62140), 'PR': 0, 'SR': 0}, 'parties': {'Bright Public School': P(42940), 'Gyan Coaching Centre': P(19200)}},
         'b5': {'spent': P(3835), 'balance': P(1165), 'tot': {'Postage & Courier': P(545), 'Stationery': P(750), 'Conveyance & Cartage': P(1080), 'Refreshment': P(530), 'Misc.': P(930)}}}
n_gen = 0
for d in data:
    e = d['engine']
    if d['problem']['kind'] != 'biz':
        mine = classic(d['problem'])
        if mine != e: problems.append(f"{d['id']}: engine {e} python {mine}")
        if any(mine[k] != v for k, v in NOTES[d['id']].items()): problems.append(f"{d['id']}: not as printed in the notes: {mine}")
        continue
    n_gen += 1
    col, day, jp, cashPurch = month(d['txns'])
    got = {'cash': e['cash'], 'bank': e['bank'], 'day': e['day'], 'jp': e['jp']}
    if got != {'cash': col['cash'], 'bank': col['bank'], 'day': day, 'jp': jp}: problems.append(f"{d['id']}: engine {got} python {col, day, jp}")
    L = d['ledger']
    if (L['cash'], L['bank']) != (col['cash'], col['bank']): problems.append(f"{d['id']}: cash book is not the Cash/Bank A/c {L}")
    if L['purchases'] != day['P'] + cashPurch - sum(t['params']['amount'] for t in d['txns'] if t['action'] == 'drawGoods'): problems.append(f"{d['id']}: Purchases A/c ≠ Purchases Book + cash purchases")
    if any(v % 100 for v in [col['cash'], col['bank'], *day.values()]): problems.append(f"{d['id']}: not in whole rupees")

print(f"{len(data)} subsidiary-book problems recomputed independently ({len(data) - n_gen} from the notes + {n_gen} generated months)")
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:4]}')
sys.exit(1 if problems else 0)
