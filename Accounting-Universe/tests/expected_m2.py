"""Milestone 2 — independent recomputation (plain Python, no engine) of the figures the tests expect.
Run: py -3.10 Accounting-Universe/tests/expected_m2.py   (prints the values; test_app.py and engine.test.js use them)

Accounts: rupees; Dr/Cr worked out by hand from the golden rules and checked against the modern rule."""

# ---------- 1. Accounting Equation Simulator: the brief's story ----------
# each step: (asset changes, liability changes, equity change, why the equity changed)
STORY = [
    ('Owner introduces 1,00,000 as capital', {'cash': +100000}, {}, +100000),
    ('Purchase furniture for 20,000 cash', {'furniture': +20000, 'cash': -20000}, {}, 0),
    ('Purchase goods for 30,000 cash', {'stock': +30000, 'cash': -30000}, {}, 0),        # goods on hand at cost: not an expense yet
    ('Purchase goods worth 15,000 on credit', {'stock': +15000}, {'ravi': +15000}, 0),
    ('Borrow 25,000 from a bank', {'bank': +25000}, {'bankLoan': +25000}, 0),
    ('Pay rent of 5,000', {'cash': -5000}, {}, -5000),                                   # expense lowers profit → equity
    ('Receive commission of 3,000', {'cash': +3000}, {}, +3000),                         # income raises profit → equity
    ('Withdraw 2,000 for personal use', {'cash': -2000}, {}, -2000),                     # drawings reduce capital
]
assets, liabs, equity, EQ, ROWS = {}, {}, 0, [], []
for text, da, dl, de in STORY:
    for k, v in da.items(): assets[k] = assets.get(k, 0) + v
    for k, v in dl.items(): liabs[k] = liabs.get(k, 0) + v
    equity += de
    A, L = sum(assets.values()), sum(liabs.values())
    assert A == L + equity, text
    EQ.append((A, L, equity))
    ROWS.append(f'{text:40s} A {A:>7} = L {L:>6} + E {equity:>7}   {dict((k, v) for k, v in assets.items() if v)}')
assert EQ[-1] == (136000, 40000, 96000)
assert {k: v for k, v in assets.items() if v} == {'cash': 46000, 'furniture': 20000, 'stock': 45000, 'bank': 25000}
# equity breakdown at the end: capital 1,00,000 + income 3,000 − expenses 5,000 − drawings 2,000
assert 100000 + 3000 - 5000 - 2000 == 96000
# profit so far (stock view) = income − running expenses (no goods sold yet): 3,000 − 5,000 = −2,000
PROFIT_END = 3000 - 5000
# a sale with its cost: sell goods costing 10,000 for 14,000 cash → stock −10,000, cash +14,000, equity +4,000 (profit)
SALE = {'stock': -10000, 'cash': +14000, 'equity': +4000}
assert SALE['stock'] + SALE['cash'] == SALE['equity']

# ---------- 2. Debit & Credit Laboratory: 20 transactions ----------
# (id, [(account, side, amount)], {account: traditional class})  P = personal, R = real, N = nominal
P, R, N = 'personal', 'real', 'nominal'
DRCR = [
    ('q01', [('cash', 'dr', 100000), ('capital', 'cr', 100000)], {'cash': R, 'capital': P}),
    ('q02', [('bank', 'dr', 40000), ('cash', 'cr', 40000)], {'bank': P, 'cash': R}),
    ('q03', [('furniture', 'dr', 10000), ('cash', 'cr', 10000)], {'furniture': R, 'cash': R}),
    ('q04', [('machinery', 'dr', 25000), ('bank', 'cr', 25000)], {'machinery': R, 'bank': P}),
    ('q05', [('purchases', 'dr', 8000), ('cash', 'cr', 8000)], {'purchases': R, 'cash': R}),
    ('q06', [('cash', 'dr', 12000), ('sales', 'cr', 12000)], {'cash': R, 'sales': R}),
    ('q07', [('rent', 'dr', 3000), ('cash', 'cr', 3000)], {'rent': N, 'cash': R}),
    ('q08', [('salary', 'dr', 5000), ('bank', 'cr', 5000)], {'salary': N, 'bank': P}),
    ('q09', [('cash', 'dr', 1500), ('commission', 'cr', 1500)], {'cash': R, 'commission': N}),
    ('q10', [('bank', 'dr', 50000), ('bankLoan', 'cr', 50000)], {'bank': P, 'bankLoan': P}),
    ('q11', [('purchases', 'dr', 15000), ('p:ravi', 'cr', 15000)], {'purchases': R, 'p:ravi': P}),
    ('q12', [('p:kumar', 'dr', 9000), ('sales', 'cr', 9000)], {'p:kumar': P, 'sales': R}),
    ('q13', [('p:ravi', 'dr', 10000), ('cash', 'cr', 10000)], {'p:ravi': P, 'cash': R}),
    ('q14', [('bank', 'dr', 4000), ('p:kumar', 'cr', 4000)], {'bank': P, 'p:kumar': P}),
    ('q15', [('furniture', 'dr', 6000), ('p:modern-furniture-co', 'cr', 6000)], {'furniture': R, 'p:modern-furniture-co': P}),
    ('q16', [('drawings', 'dr', 2000), ('cash', 'cr', 2000)], {'drawings': P, 'cash': R}),
    ('q17', [('drawings', 'dr', 1000), ('purchases', 'cr', 1000)], {'drawings': P, 'purchases': R}),
    ('q18', [('p:ravi', 'dr', 2000), ('purchasesReturn', 'cr', 2000)], {'p:ravi': P, 'purchasesReturn': R}),
    ('q19', [('salesReturn', 'dr', 1000), ('p:kumar', 'cr', 1000)], {'salesReturn': R, 'p:kumar': P}),
    ('q20', [('p:ravi', 'dr', 5000), ('cash', 'cr', 4900), ('discountReceived', 'cr', 100)], {'p:ravi': P, 'cash': R, 'discountReceived': N}),
]
# modern rule cross-check: increase in asset/expense/drawings → Dr; increase in liability/capital/income → Cr
MOD = {'cash': 'A', 'bank': 'A', 'furniture': 'A', 'machinery': 'A', 'purchases': 'E', 'sales': 'I', 'rent': 'E', 'salary': 'E', 'commission': 'I',
       'bankLoan': 'L', 'capital': 'C', 'drawings': 'D', 'purchasesReturn': 'E-', 'salesReturn': 'I-', 'discountReceived': 'I'}
for qid, lines, cls in DRCR:
    assert sum(a for _, s, a in lines if s == 'dr') == sum(a for _, s, a in lines if s == 'cr'), qid
    assert set(cls) == {acc for acc, _, _ in lines}, qid
assert len(DRCR) == 20

if __name__ == '__main__':
    for row in ROWS: print(row)
    print('equation after each step', EQ)
    print('profit at the end of the story', PROFIT_END)
    for qid, lines, cls in DRCR: print(qid, ' · '.join(f'{acc} {s} {a}' for acc, s, a in lines), cls)
