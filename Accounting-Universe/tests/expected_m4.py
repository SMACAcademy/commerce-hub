"""Milestone 4 — independent recomputation (plain Python, no engine) of the Financial Statements Studio and CEO figures.
Run: py -3.10 Accounting-Universe/tests/expected_m4.py   (prints the values; engine.test.js and test_app.py use them)"""

def finals(entries, closing_stock, opening_stock=0):
    """entries: (debit account, credit account, amount). Returns the final-accounts figures, all in rupees."""
    b = {}
    for d, c, a in entries:
        b[d] = b.get(d, 0) + a; b[c] = b.get(c, 0) - a
    g = lambda k: b.get(k, 0)
    purchases, pret, sales, sret = g('purchases'), -g('purchasesReturn'), -g('sales'), g('salesReturn')
    direct = g('wages') + g('carriageInwards')
    net_sales = sales - sret
    gp = net_sales + closing_stock - (opening_stock + purchases - pret + direct)
    other_income = -g('commission')
    indirect = g('rent') + g('salary') + g('interestOnLoan')
    np_ = gp + other_income - indirect
    capital = -g('capital') + np_ - g('drawings')
    debtors = sum(v for k, v in b.items() if k.startswith('p:') and v > 0)
    creditors = -sum(v for k, v in b.items() if k.startswith('p:') and v < 0)
    loan = -g('bankLoan')
    nca = g('furniture') + g('machinery')
    ca = closing_stock + debtors + g('bank') + g('cash')
    out = dict(purchases_net=purchases - pret, direct=direct, net_sales=net_sales, closing=closing_stock, gp=gp,
               trading_total=net_sales + closing_stock, other_income=other_income, indirect=indirect, np=np_,
               pl_total=gp + other_income, capital=capital, ncl=loan, cl=creditors, nca=nca, ca=ca,
               bs_l=capital + loan + creditors, bs_a=nca + ca, cogs=opening_stock + purchases - pret + direct - closing_stock,
               gp_pct=round(gp * 100 / net_sales, 2), np_pct=round(np_ * 100 / net_sales, 2),
               cash=g('cash'), bank=g('bank'), debtors=debtors, creditors=creditors)
    assert out['bs_l'] == out['bs_a'], out
    return out

# ABC Traders demo (13 transactions) + closing stock 22,000
ABC = [('cash', 'capital', 100000), ('bank', 'cash', 40000), ('furniture', 'cash', 10000), ('purchases', 'cash', 20000),
       ('purchases', 'p:ravi', 15000), ('cash', 'sales', 12000), ('p:kumar', 'sales', 8000), ('cash', 'p:kumar', 5000),
       ('p:ravi', 'cash', 5000), ('rent', 'cash', 2000), ('salary', 'cash', 3000), ('cash', 'commission', 1000), ('drawings', 'cash', 2000)]
A = finals(ABC, 22000)
assert (A['gp'], A['np'], A['capital'], A['bs_a'], A['trading_total'], A['pl_total']) == (7000, 3000, 101000, 111000, 42000, 8000)
assert (A['cogs'], A['gp_pct'], A['np_pct'], A['nca'], A['ca'], A['cl']) == (13000, 35.0, 15.0, 10000, 101000, 10000)

# the Studio's fuller month (packs/class11.js STUDIO_DEMO)
FULL = [('cash', 'capital', 200000), ('bank', 'cash', 100000), ('bank', 'bankLoan', 50000), ('machinery', 'bank', 40000),
        ('purchases', 'p:ravi', 60000), ('p:ravi', 'purchasesReturn', 5000), ('purchases', 'cash', 20000), ('wages', 'cash', 3000),
        ('carriageInwards', 'cash', 1000), ('cash', 'sales', 50000), ('p:kumar', 'sales', 30000), ('salesReturn', 'p:kumar', 2000),
        ('rent', 'cash', 4000), ('salary', 'cash', 6000), ('interestOnLoan', 'bank', 500), ('cash', 'commission', 1500), ('drawings', 'cash', 3000)]
S = finals(FULL, 25000)
assert (S['purchases_net'], S['direct'], S['net_sales'], S['gp'], S['np'], S['capital']) == (75000, 4000, 78000, 24000, 15000, 212000)
assert (S['ncl'], S['cl'], S['nca'], S['ca'], S['bs_a'], S['cash'], S['bank'], S['debtors']) == (50000, 55000, 40000, 277000, 317000, 114500, 109500, 28000)
assert (S['trading_total'], S['pl_total'], S['cogs']) == (103000, 25500, 54000)
assert (S['gp_pct'], S['np_pct']) == (30.77, 19.23)

if __name__ == '__main__':
    print('ABC  ', A)
    print('FULL ', S)
