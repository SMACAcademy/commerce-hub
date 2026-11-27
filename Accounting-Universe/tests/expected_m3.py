"""Milestone 3 — independent recomputation (plain Python, no engine) of the Trial Balance Lab cases and the ledger figures.
Run: py -3.10 Accounting-Universe/tests/expected_m3.py   (prints the values; engine.test.js and test_app.py use them)

The ABC Traders demo as (debit account, credit account, amount); transaction numbers are 1-based."""
DEMO = [
    ('cash', 'capital', 100000), ('bank', 'cash', 40000), ('furniture', 'cash', 10000), ('purchases', 'cash', 20000),
    ('purchases', 'p:ravi', 15000), ('cash', 'sales', 12000), ('p:kumar', 'sales', 8000), ('cash', 'p:kumar', 5000),
    ('p:ravi', 'cash', 5000), ('rent', 'cash', 2000), ('salary', 'cash', 3000), ('cash', 'commission', 1000), ('drawings', 'cash', 2000),
]

def postings(entries):
    """ledger postings: (txn number, account, side, amount)"""
    out = []
    for n, (d, c, a) in enumerate(entries, 1):
        if d is None: continue
        out += [(n, d, 'dr', a), (n, c, 'cr', a)]
    return out

def tb(posts, tb_override=None):
    bal = {}
    for _, acc, side, a in posts: bal[acc] = bal.get(acc, 0) + (a if side == 'dr' else -a)
    rows = {k: v for k, v in bal.items() if v}
    if tb_override: rows[tb_override[0]] = tb_override[1]          # a wrong figure copied into the trial balance (debit balance)
    dr = sum(v for v in rows.values() if v > 0); cr = -sum(v for v in rows.values() if v < 0)
    return dr, cr

def case(kind):
    e = list(DEMO); p = None; over = None; wrong = []
    if kind == 'none': pass
    elif kind == 'wrongSide':   # 10: rent 2,000 posted to the credit side of Rent A/c
        p = postings(e); p = [(n, a, ('cr' if (n, a) == (10, 'rent') else s), x) for n, a, s, x in p]; wrong = [10]
    elif kind == 'omitAll':     # 12: commission 1,000 never recorded
        e[11] = (None, None, 0); wrong = [12]
    elif kind == 'wrongAmt':    # 11: salary 3,000 posted as 300 in Salary A/c
        p = postings(e); p = [(n, a, s, (300 if (n, a) == (11, 'salary') else x)) for n, a, s, x in p]; wrong = [11]
    elif kind == 'wrongAcc':    # 9: payment to Ravi posted to Kumar's account
        p = postings(e); p = [(n, ('p:kumar' if (n, a) == (9, 'p:ravi') else a), s, x) for n, a, s, x in p]; wrong = [9]
    elif kind == 'omitPost':    # 8: receipt from Kumar not posted to Kumar's account
        p = [t for t in postings(e) if (t[0], t[1]) != (8, 'p:kumar')]; wrong = [8]
    elif kind == 'principle':   # 3: furniture debited to Purchases
        e[2] = ('purchases', 'cash', 10000); wrong = [3]
    elif kind == 'tbAmt':       # Cash balance 36,000 copied into the trial balance as 63,000
        over = ('cash', 63000)
    elif kind == 'reverse':     # 10: rent entered as Cash Dr, Rent Cr
        e[9] = ('cash', 'rent', 2000); wrong = [10]
    elif kind == 'compensating':  # 4: purchases posted as 21,000; 6: sales posted as 13,000
        p = postings(e); p = [(n, a, s, (21000 if (n, a) == (4, 'purchases') else 13000 if (n, a) == (6, 'sales') else x)) for n, a, s, x in p]; wrong = [4, 6]
    dr, cr = tb(p if p is not None else postings(e), over)
    return dr, cr, wrong

CASES = {  # case id → (error type, total Dr, total Cr, transactions in error)
    'c01': 'wrongSide', 'c02': 'omitAll', 'c03': 'none', 'c04': 'wrongAmt', 'c05': 'wrongAcc',
    'c06': 'omitPost', 'c07': 'principle', 'c08': 'tbAmt', 'c09': 'reverse', 'c10': 'compensating'}
EXPECT = {cid: (k,) + case(k) for cid, k in CASES.items()}
assert EXPECT['c01'][1:3] == (129000, 133000)        # difference 4,000 = twice 2,000
assert EXPECT['c04'][1:3] == (128300, 131000)        # difference 2,700 = 3,000 − 300 (divisible by 9)
assert EXPECT['c06'][1:3] == (136000, 131000)        # difference 5,000
assert EXPECT['c08'][1:3] == (158000, 131000)        # difference 27,000 = 63,000 − 36,000 (divisible by 9)
for k in ('c02', 'c03', 'c05', 'c07', 'c09', 'c10'): assert EXPECT[k][1] == EXPECT[k][2], k   # these agree
AGREES = sorted(cid for cid, v in EXPECT.items() if v[1] == v[2])

# Journal & Ledger simulator: Cash A/c of the demo, and Cash A/c viewed from after transaction 5 (opening balance b/d)
cash = [(n, s, a) for n, acc, s, a in postings(DEMO) if acc == 'cash']
CASH_DR = sum(a for _, s, a in cash if s == 'dr'); CASH_CR = sum(a for _, s, a in cash if s == 'cr')
assert (CASH_DR, CASH_CR, CASH_DR - CASH_CR) == (118000, 82000, 36000)
OPEN_AFTER_5 = sum(a if s == 'dr' else -a for n, s, a in cash if n <= 5)
MOVE_DR = sum(a for n, s, a in cash if n > 5 and s == 'dr'); MOVE_CR = sum(a for n, s, a in cash if n > 5 and s == 'cr')
assert (OPEN_AFTER_5, MOVE_DR, MOVE_CR, OPEN_AFTER_5 + MOVE_DR - MOVE_CR) == (30000, 18000, 12000, 36000)
# ledger folios in order of first use: 1 Cash, 2 Capital, 3 Bank, 4 Furniture, 5 Purchases, 6 Ravi, 7 Sales, 8 Kumar, ...
seen = []
for d, c, _ in DEMO:
    for acc in (d, c):
        if acc not in seen: seen.append(acc)
FOLIO = {acc: i + 1 for i, acc in enumerate(seen)}
assert FOLIO['p:ravi'] == 6 and FOLIO['drawings'] == 12 and len(FOLIO) == 12

if __name__ == '__main__':
    for cid, v in EXPECT.items(): print(cid, v, 'difference', v[1] - v[2])
    print('agree:', AGREES)
    print('cash Dr', CASH_DR, 'Cr', CASH_CR, '| from after 5: opening', OPEN_AFTER_5, 'Dr', MOVE_DR, 'Cr', MOVE_CR)
    print('folios', FOLIO)
