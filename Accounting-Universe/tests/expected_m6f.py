"""Milestone 6f — Bank Reconciliation Statement (Chapter 13), recomputed independently in plain Python (no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m6f.py
1. The notes' illustrations as printed: Ill. 1 ₹46,050 · Ill. 2 Plus 75,030 / Minus 17,600 → ₹57,430 · Ill. 3 20,000 / 49,650 → overdraft
   ₹29,650 · Ill. 4 26,200 / 64,000 → overdraft ₹37,800 · Ill. 5 29,000 / 31,100 → overdraft ₹2,100 · Ill. 6 amended ₹24,000 → ₹19,200 ·
   Ill. 7 amended overdraft ₹15,000 → overdraft ₹12,500 · Ill. 8 ₹25,270 · case study ₹46,500 and amended ₹42,500.
2. 180 generated problems, 90 themed extracts and ABC Traders' own bank statement: each item placed by the notes' table
   (13.5) written out again here, Plus − Minus, the amended cash book, and ticking by cheque/reference and amount."""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_brs.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
P = lambda r: int(round(r * 100)) if r is not None else None

# the notes' table, starting from the cash book: Plus = the pass book shows MORE; and whether the firm records it (amended cash book)
FROM_CB_PLUS = {'unpresented', 'interestCr', 'dividend', 'billCollected', 'directDeposit', 'drUnder', 'crOver', 'cashCol', 'recOmit', 'bankWrongCr'}
FROM_CB_MINUS = {'uncollected', 'charges', 'interestOD', 'standing', 'dishonour', 'drOver', 'crUnder', 'payOmit', 'bankWrongDr', 'bankTwice'}
NOT_AMENDED = {'unpresented', 'uncollected', 'bankWrongCr', 'bankWrongDr', 'bankTwice'}

def item(i):
    k = i['kind']
    if k in ('payWrong', 'recWrong'):
        a, rec = P(i['actual']), P(i['recorded'])
        amt = abs(a - rec)
        # payment recorded too high → cash book too low → Plus; receipt recorded too high → cash book too high → Minus
        plus = (rec > a) if k == 'payWrong' else (rec < a)
    else:
        amt = P(i['of']) - P(i.get('done') or 0) if i.get('of') is not None else P(i['amt'])
        plus = k in FROM_CB_PLUS
        assert plus or k in FROM_CB_MINUS, k
    return k, amt, plus, k not in NOT_AMENDED

def brs(frm, bal, items):
    plus = max(bal, 0); minus = max(-bal, 0); sides = []
    for i in items:
        k, amt, p, _ = item(i)
        if frm == 'pb': p = not p
        sides.append([k, 'plus' if p else 'minus', amt])
        if p: plus += amt
        else: minus += amt
    return plus, minus, plus - minus, sides

def amended(bal, items):
    v = bal
    for i in items:
        k, amt, p, am = item(i)
        if am: v += amt if p else -amt
    return v

def solve(c):
    if c['kind'] == 'extract':
        cb, pb = c['cb'], c['pb']; used = set(); items = []
        for r in cb['rows']:
            j = next((j for j, x in enumerate(pb['rows']) if j not in used and x.get('ref') == r['ref'] and P(x.get('dep' if r['side'] == 'dr' else 'wd')) == P(r['amt'])), None)
            if j is None: items.append({'kind': 'unpresented' if r['side'] == 'cr' else 'uncollected', 'amt': r['amt']})
            else: used.add(j)
        for p in c.get('prior', []):
            j = next((j for j, x in enumerate(pb['rows']) if j not in used and x.get('ref') == p['ref']), None)
            if j is None: items.append({'kind': p['kind'], 'amt': p['amt']})
            else: used.add(j)
        for j, x in enumerate(pb['rows']):
            if j not in used: items.append({'kind': x['kind'], 'amt': x.get('dep') or x.get('wd')})
        cbClose = P(cb['open']) + sum(P(r['amt']) * (1 if r['side'] == 'dr' else -1) for r in cb['rows'])
        pbClose = P(pb['open']) + sum(P(x.get('dep') or 0) - P(x.get('wd') or 0) for x in pb['rows'])
        plus, minus, result, sides = brs('cb', cbClose, items)
        assert result == pbClose, (c.get('id'), result, pbClose)
        return {'result': result, 'plus': plus, 'minus': minus, 'cbClose': cbClose, 'pbClose': pbClose, 'n': len(items), 'sides': sides}
    bal = P(c['bal'])
    if c.get('amend'):
        am = amended(bal, c['items'])
        plus, minus, result, sides = brs('cb', am, [i for i in c['items'] if item(i)[0] in NOT_AMENDED])
        direct = brs('cb', bal, c['items'])[2]
        assert direct == result, c.get('id')
        return {'result': result, 'plus': plus, 'minus': minus, 'amendedClose': am, 'sides': sides}
    plus, minus, result, sides = brs(c['from'], bal, c['items'])
    out = {'result': result, 'plus': plus, 'minus': minus, 'sides': sides}
    if c['from'] == 'cb': out['amendedClose'] = amended(bal, c['items'])
    return out

NOTES = {'b1': {'result': P(46050)}, 'b2': {'plus': P(75030), 'minus': P(17600), 'result': P(57430)}, 'b3': {'plus': P(20000), 'minus': P(49650), 'result': -P(29650)},
         'b4': {'plus': P(26200), 'minus': P(64000), 'result': -P(37800)}, 'b5': {'plus': P(29000), 'minus': P(31100), 'result': -P(2100)},
         'b6': {'amendedClose': P(24000), 'result': P(19200)}, 'b7': {'amendedClose': -P(15000), 'result': -P(12500)}, 'b8': {'result': P(25270), 'cbClose': P(22400)},
         'b9': {'result': P(46500), 'amendedClose': P(42500)}}
problems = []
for d in data:
    c, e = d['problem'], d['engine']
    mine = solve(c)
    for k, v in mine.items():
        if k == 'n': continue
        if e.get(k) != v: problems.append(f"{d['id']}: {k} engine {e.get(k)} python {v}")
    if e['addLess'] != e['result']: problems.append(f"{d['id']}: the Add/Less format gives {e['addLess']}, Plus/Minus {e['result']}")
    if d['id'] in NOTES and any(mine.get(k) != v for k, v in NOTES[d['id']].items()): problems.append(f"{d['id']}: not as printed in the notes {mine}")

gen = [d for d in data if d['problem'].get('level')]
ext = [d for d in data if d['problem']['kind'] == 'extract']
print(f"{len(data)} BRS problems recomputed independently (9 from the notes + {len(gen)} generated + {len(ext) - sum(1 for d in ext if d['problem'].get('level')) - 2} themed extracts + ABC Traders' bank): "
      f"{sum(1 for d in data if d['problem'].get('bal', 0) < 0)} start from an overdraft, {sum(1 for d in data if d['engine']['result'] < 0)} end in one, "
      f"{sum(1 for d in data if d['problem'].get('amend'))} with an amended cash book, {len(ext)} from extracts")
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:4]}')
sys.exit(1 if problems else 0)
