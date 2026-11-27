"""Milestone 6g — Financial statements with adjustments (Chapter 19), recomputed independently in plain Python (no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m6g.py
1. The notes' Problems 1–4 as printed: GP / NP / Balance Sheet 1,48,000 / 69,900 / 3,37,200 · 1,50,000 / 43,058 / 4,44,358 ·
   1,79,500 / 40,000 / 4,00,800 · 1,26,000 / 54,000 / 3,07,240, with the account totals, the bad-debt charge (6,400; excess 1,440),
   the provision for discount (2,242) and the manager's commission (2,000 after charging; 6,000 before).
2. 180 generated problems: Trading, P&L and Balance Sheet worked from the master table of adjustments (notes 19.2) written out
   again here — each adjustment twice — and the Balance Sheet must tally."""
import json, os, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_adj.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
P = lambda r: int(round(r * 100)) if r is not None else None
q = lambda x: int(Decimal(x).quantize(Decimal(1), rounding=ROUND_HALF_UP))
pct = lambda v, p: q(Decimal(v) * Decimal(str(p)) / 100)

def solve(c):
    tb = [(x['name'], P(x['amt']), x['cls']) for x in c['tb']]
    one = lambda cls, nm=None: sum(a for n, a, k in tb if k == cls and (nm is None or n == nm))
    adj = c['adj']; of = lambda t: [a for a in adj if a['t'] == t]
    amt = lambda a, k='amt': P(a.get(k)) if a.get(k) is not None else 0
    exp_adj = lambda nm: sum(amt(a) for a in of('out') if a['item'] == nm) - sum(amt(a) for a in of('pre') if a['item'] == nm)
    inc_adj = lambda nm: sum(amt(a) for a in of('acc') if a['item'] == nm) - sum(amt(a) for a in of('adv') if a['item'] == nm)
    own = sum(amt(a) for a in of('own')); samples = sum(amt(a) for a in of('samples'))
    # Trading A/c: outside-TB closing stock credited; goods taken or given away out of purchases; fire at full cost on the credit side
    t_dr = one('os') + one('pur') - one('pret') - own - samples + sum(a + exp_adj(n) for n, a, k in tb if k == 'dexp')
    t_cr = one('sales') - one('sret') + sum(amt(a, 'cost') for a in of('fire')) + sum(amt(a) for a in of('cstock'))
    gp = t_cr - t_dr
    # bad debts + further bad debts + new provision − old provision; provision for discount on good debtors
    fbd = sum(amt(a) for a in of('fbd')); debt = one('debtors') - fbd
    newp = pct(debt, of('pdd')[0]['pct']) if of('pdd') else 0
    charge = one('bd') + fbd + newp - one('pdd'); debt -= newp
    pdisc = pct(debt, of('pdisc')[0]['pct']) if of('pdisc') else 0; debt -= pdisc
    loan_out = 0
    for a in of('intloan'):
        loan = next(x for n, x, k in tb if k == 'loan' and n == a['item'])
        loan_out += q(Decimal(loan) * Decimal(str(a['rate'])) * a['months'] / 1200) - one('iexp', 'Interest on Loan')
    dep = {}
    for a in of('dep'):
        cost = next(x for n, x, k in tb if k == 'fa' and n == a['item'])
        if a.get('add'): ad = P(a['add']['amt']); dep[a['item']] = pct(cost - ad, a['rate']) + q(Decimal(ad) * Decimal(str(a['rate'])) * a['add']['months'] / 1200)
        else: dep[a['item']] = pct(cost, a['rate'])
    cap = one('cap'); drw = one('drw')
    ic = sum(pct(cap, a['pct']) if a.get('amt') is None else amt(a) for a in of('intcap'))
    idw = sum(amt(a) if a.get('amt') is not None else q(Decimal(drw) * Decimal(str(a['pct'])) * a.get('months', 6) / 1200) for a in of('intdrw'))
    fire_loss = sum(amt(a, 'cost') - amt(a, 'claim') for a in of('fire'))
    p_dr = sum(a + exp_adj(n) for n, a, k in tb if k == 'iexp') + samples + loan_out + max(charge, 0) + pdisc + fire_loss + sum(dep.values()) + ic
    p_cr = max(gp, 0) + sum(a + inc_adj(n) for n, a, k in tb if k == 'inc') + idw + max(-charge, 0)
    p_dr += max(-gp, 0)
    np_before = p_cr - p_dr
    mgr = 0
    for a in of('mgr'):
        mgr = q(Decimal(np_before) * Decimal(str(a['pct'])) / (100 + Decimal(str(a['pct'])))) if a['basis'] == 'after' else pct(np_before, a['pct'])
    np = np_before - mgr
    cap_close = cap + ic + np - drw - own - idw
    liab = cap_close + one('loan') + loan_out + one('liab') + sum(amt(a) for a in of('out')) + sum(amt(a) for a in of('adv')) + mgr
    assets = (one('fa') - sum(dep.values()) + one('inv') + sum(amt(a) for a in of('cstock')) + one('cstock') + (debt if any(k == 'debtors' for _, _, k in tb) else 0)
              + sum(amt(a) for a in of('pre')) + sum(amt(a) for a in of('acc')) + sum(amt(a, 'claim') for a in of('fire')) + one('ca'))
    assert liab == assets, (c['id'], liab, assets)
    return {'gp': gp, 'np': np, 'bsTotal': liab, 'capClose': cap_close, 'mgr': mgr, 'pddCharge': charge, 'pdisc': pdisc, 'debtors': debt, 'loanOut': loan_out, 'icAmt': ic, 'idwAmt': idw,
            'tradingTotal': max(t_dr + max(gp, 0), t_cr), 'plTotal': max(p_dr + max(np, 0), p_cr + max(-np, 0))}

TWO = {'cstock': 2, 'out': 2, 'pre': 2, 'acc': 2, 'adv': 2, 'dep': 2, 'intloan': 2, 'fbd': 2, 'pdd': 2, 'pdisc': 2, 'own': 2, 'samples': 2, 'intcap': 2, 'intdrw': 2, 'mgr': 2}
NOTES = {'f1': {'gp': P(148000), 'np': P(69900), 'bsTotal': P(337200), 'tradingTotal': P(506500), 'plTotal': P(164000), 'capClose': P(223700), 'loanOut': P(1000)},
         'f2': {'gp': P(150000), 'np': P(43058), 'bsTotal': P(444358), 'tradingTotal': P(548000), 'plTotal': P(153200), 'pddCharge': P(6400), 'pdisc': P(2242), 'debtors': P(109858)},
         'f3': {'gp': P(179500), 'np': P(40000), 'bsTotal': P(400800), 'tradingTotal': P(619000), 'plTotal': P(183700), 'mgr': P(2000), 'capClose': P(328800), 'icAmt': P(18000)},
         'f4': {'gp': P(126000), 'np': P(54000), 'bsTotal': P(307240), 'tradingTotal': P(461000), 'plTotal': P(135940), 'mgr': P(6000), 'pddCharge': -P(1440), 'debtors': P(66240)}}
problems = []
for d in data:
    c, e = d['problem'], d['engine']
    mine = solve(c)
    for k, v in mine.items():
        if e[k] != v: problems.append(f"{d['id']}: {k} engine {e[k]} python {v}")
    if not e['entriesBalance']: problems.append(f"{d['id']}: an adjusting entry does not balance")
    for t, n in e['effects']:
        want = 3 if t == 'fire' and any(a['t'] == 'fire' and a.get('claim') for a in c['adj']) else TWO.get(t, 2)
        if t == 'pdd' or t == 'fbd': want = n if n >= 2 else 2   # bad debts and provision share the P&L line and the debtors ladder
        if n < want: problems.append(f"{d['id']}: {t} shows in {n} place(s), not {want}")
    if d['id'] in NOTES and any(mine[k] != v for k, v in NOTES[d['id']].items()): problems.append(f"{d['id']}: not as printed in the notes {mine}")

gen = [d for d in data if d['problem'].get('level')]
kinds = {}
for d in gen:
    for a in d['problem']['adj']: kinds[a['t']] = kinds.get(a['t'], 0) + 1
print(f"{len(data)} final-accounts problems recomputed independently (4 from the notes + {len(gen)} generated; {sum(kinds.values())} adjustments of {len(kinds)} kinds)")
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:4]}')
sys.exit(1 if problems else 0)
