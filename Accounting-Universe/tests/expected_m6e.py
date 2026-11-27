"""Milestone 6e — GST (Chapter 12), recomputed independently in plain Python (no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m6e.py
1. The notes' illustrations as printed: Illustration 1 (CGST and SGST ₹2,900 each, journal ₹8,38,200), Illustration 2 (SGST ₹11,700
   paid, CGST credit ₹6,300 carried forward, journal ₹13,61,600), Illustration 3 (IGST ₹720 paid, journal ₹4,64,540), Illustration 4
   (₹18,000 + ₹5,400 + ₹3,600 = ₹27,000), Illustration 5 (₹59,000; UTGST ₹4,500; cheque ₹58,000).
2. 120 generated months: each tax worked from the rules alone (taxable value = list − trade discount; half the rate as CGST and
   SGST/UTGST within a State, the full rate as IGST across States; returns and drawings/samples reduce credit; sales returns
   reduce output) and set off in the textbook order; compared with the engine."""
import json, os, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_gst.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
P = lambda r: int(round(r * 100)) if r is not None else None
pct = lambda v, r: int((Decimal(v) * Decimal(str(r)) / 100).quantize(Decimal(1), rounding=ROUND_HALF_UP))

def taxes(taxable, rate, inter):
    return {'C': 0, 'S': 0, 'I': pct(taxable, rate)} if inter else {'C': pct(taxable, rate / 2), 'S': pct(taxable, rate / 2), 'I': 0}

def setoff(cr, due):
    cr, due = dict(cr), dict(due)
    for k, order in (('I', 'ICS'), ('C', 'CI'), ('S', 'SI')):
        for o in order:
            a = min(cr[k], due[o]); cr[k] -= a; due[o] -= a
    return due, cr

def month(c):
    inp = {'C': 0, 'S': 0, 'I': 0}; out = dict(inp); totals = []; journal = 0
    for r in c['rows']:
        k = r['kind']
        if k in ('plain', 'receipt'):
            amt = P(r['amount']) + (P(r.get('discount')) or 0); totals.append(amt); journal += amt; continue
        if 'list' in r: base = P(r['list']); taxable = base - pct(base, r.get('td', 0))
        else: taxable = P(r['amount'])
        t = taxes(taxable, r['rate'], r.get('inter'))
        g = sum(t.values()); totals.append(taxable + g); journal += taxable + g
        book, sign = {'purchase': (inp, 1), 'expense': (inp, 1), 'asset': (inp, 1), 'sale': (out, 1), 'purchaseReturn': (inp, -1),
                      'salesReturn': (out, -1), 'drawings': (inp, -1), 'samples': (inp, -1), 'loss': (inp, -1)}[k]
        for x in 'CSI': book[x] += sign * t[x]
    pay, carry = setoff(inp, out)
    # set-off entries debit outputs by what the credit covers (output − cash), the payment entry by the cash: together the whole output tax
    if not c.get('noSetoff'): journal += (sum(out.values()) - sum(pay.values())) + sum(pay.values())
    return {'input': inp, 'output': out, 'pay': pay, 'carry': carry, 'rows': totals, 'journal': journal}

def chain(c):
    credit = {'C': 0, 'S': 0, 'I': 0}; paid = []
    for s in c['stages']:
        t = taxes(P(s['value']), c['rate'], s['from'] != s['to']); pay, _ = setoff(credit, t); paid.append(sum(pay.values())); credit = t
    return {'paid': paid, 'total': sum(paid), 'consumer': sum(credit.values())}

NOTES = {'g1': {'pay': {'C': P(2900), 'S': P(2900), 'I': 0}, 'journal': P(838200)},
         'g2': {'pay': {'C': 0, 'S': P(11700), 'I': 0}, 'carry': {'C': P(6300), 'S': 0, 'I': 0}, 'journal': P(1361600)},
         'g3': {'pay': {'C': 0, 'S': 0, 'I': P(720)}, 'journal': P(464540), 'input': {'C': P(8640), 'S': P(8640), 'I': P(10800)}},
         'g4': {'rows': [P(59000), P(59000)], 'output': {'C': P(4500), 'S': P(4500), 'I': 0}},
         'g5': {'paid': [P(18000), P(5400), P(3600)], 'total': P(27000)}}
problems = []
for d in data:
    c, e = d['problem'], d['engine']
    mine = chain(c) if c['kind'] == 'chain' else month(c)
    got = {k: e[k] for k in mine}
    if got != mine: problems.append(f"{d['id']}: engine {got} python {mine}")
    if c['kind'] != 'chain' and not e['balanced']: problems.append(f"{d['id']}: an entry does not balance")
    if d['id'] in NOTES and any(mine[k] != v for k, v in NOTES[d['id']].items()): problems.append(f"{d['id']}: not as printed in the notes {mine}")
    if c.get('level') and any(v % 100 for v in [*mine['rows'], *mine['input'].values(), *mine['output'].values()]): problems.append(f"{d['id']}: not in whole rupees")

gen = [d for d in data if d['problem'].get('level')]
print(f"{len(data)} GST problems recomputed independently (5 from the notes + {len(gen)} generated: "
      f"{sum(1 for d in gen if any(d['engine']['carry'].values()))} with credit carried forward, {sum(1 for d in gen if d['problem'].get('utgst'))} with UTGST)")
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:4]}')
sys.exit(1 if problems else 0)
