"""Milestone 5 — independent recomputation of generated demos (plain Python, its own debit/credit rules; no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m5.py
tests/dump_demos.js writes 162 demos (9 topics x 3 levels x 6 numbers): their transactions and the engine's figures.
This script journalises every transaction itself, then checks trial balance totals, cash, bank, gross profit, net profit and
the Balance Sheet total against the engine, and that cash and bank never go below zero. All money in paise."""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_demos.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)

slug = lambda s: 'p:' + re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.strip().lower()))
DIRECT = {'wages', 'carriageInwards'}
INDIRECT = {'rent', 'salary', 'electricity', 'carriageOutwards', 'advertisement', 'stationery', 'insurance', 'telephone', 'repairs', 'interestOnLoan', 'discountAllowed', 'generalExpenses'}
INCOME = {'commission', 'interestReceived', 'rentReceived', 'discountReceived'}

def entry(a, p):
    """the journal entry of one transaction as [(account, +debit / -credit)] — written from the Class 11 rules"""
    amt, mode = p.get('amount', 0), p.get('mode', 'cash')
    other = slug(p['party']) if mode == 'credit' else mode
    if a == 'capital': return [(mode, amt), ('capital', -amt)]
    if a == 'drawCash': return [('drawings', amt), (mode, -amt)]
    if a == 'drawGoods': return [('drawings', amt), ('purchases', -amt)]
    if a == 'buyGoods': return [('purchases', amt), (other, -amt)]
    if a == 'sellGoods': return [(other, amt), ('sales', -amt)]
    if a == 'purchaseReturn': return [(slug(p['party']), amt), ('purchasesReturn', -amt)]
    if a == 'salesReturn': return [('salesReturn', amt), (slug(p['party']), -amt)]
    if a == 'buyAsset': return [(p['asset'], amt), (other, -amt)]
    if a == 'payExpense': return [(p['expense'], amt), (mode, -amt)]
    if a == 'receiveIncome': return [(mode, amt), (p['income'], -amt)]
    if a == 'receiveFromDebtor': d = p.get('discount', 0); return [(mode, amt), ('discountAllowed', d), (slug(p['party']), -(amt + d))]
    if a == 'payCreditor': d = p.get('discount', 0); return [(slug(p['party']), amt + d), (mode, -amt), ('discountReceived', -d)]
    if a == 'takeLoan': return [(mode, amt), ('bankLoan', -amt)]
    if a == 'repayLoan': return [('bankLoan', amt), (mode, -amt)]
    if a == 'payInterest': return [('interestOnLoan', amt), (mode, -amt)]
    if a == 'deposit': return [('bank', amt), ('cash', -amt)]
    if a == 'withdraw': return [('cash', amt), ('bank', -amt)]
    raise ValueError(a)

problems = []
for d in data:
    bal, closing = {}, None
    # stock from the cost records: known only if every goods movement carries its cost (purchases always do)
    known, cost = True, 0
    for t in d['txns']:
        a, p = t['action'], t['params']
        if a == 'buyGoods': cost += p['amount']
        elif a == 'purchaseReturn' or a == 'drawGoods': cost -= p['amount']
        elif a == 'sellGoods': known, cost = (known, cost - p['cost']) if 'cost' in p else (False, cost)
        elif a == 'salesReturn': known, cost = (known, cost + p['cost']) if 'cost' in p else (False, cost)
    for t in d['txns']:
        if t['action'] == 'closingStock': closing = t['params']['amount']; continue
        lines = entry(t['action'], t['params'])
        assert sum(v for _, v in lines) == 0, (d['id'], t)
        for acc, v in lines: bal[acc] = bal.get(acc, 0) + v
        if bal.get('cash', 0) < 0 or bal.get('bank', 0) < 0: problems.append(f"{d['id']}: cash or bank below zero")
    if closing is None and known: closing = cost       # no count, but the cost records give the stock
    g = lambda k: bal.get(k, 0)
    dr = sum(v for v in bal.values() if v > 0); cr = -sum(v for v in bal.values() if v < 0)
    mine = {'dr': dr, 'cr': cr, 'cash': g('cash'), 'bank': g('bank'), 'gp': None, 'np': None, 'bs': None}
    if closing is not None:
        net_sales = -g('sales') - g('salesReturn')
        gp = net_sales + closing - (g('purchases') + g('purchasesReturn') + sum(g(k) for k in DIRECT))
        np_ = gp - sum(g(k) for k in INCOME) - sum(g(k) for k in INDIRECT)
        assets = sum(g(k) for k in ('furniture', 'machinery', 'computers', 'vehicles', 'land', 'building')) + closing + g('cash') + g('bank') + sum(v for k, v in bal.items() if k.startswith('p:') and v > 0)
        liabs = -g('capital') + np_ - g('drawings') - g('bankLoan') - sum(v for k, v in bal.items() if k.startswith('p:') and v < 0)
        assert assets == liabs, (d['id'], assets, liabs)
        mine.update(gp=gp, np=np_, bs=assets)
    if mine != d['engine']: problems.append(f"{d['id']}: python {mine} engine {d['engine']}")
    if dr != cr: problems.append(f"{d['id']}: trial balance {dr} vs {cr}")

print(f'{len(data)} generated demos recomputed independently; with statements: {sum(1 for d in data if d["engine"]["gp"] is not None)}')
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:5]}')
sys.exit(1 if problems else 0)
