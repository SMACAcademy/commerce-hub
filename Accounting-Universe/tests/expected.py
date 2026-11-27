"""Independent recomputation (plain Python, no engine) of the figures the Node tests expect.
Run: py -3.10 Accounting-Universe/tests/expected.py  — prints the values written into engine.test.js."""
# ABC Traders demo, all amounts in rupees; (debit account, credit account, amount)
demo = [
    ('cash', 'capital', 100000), ('bank', 'cash', 40000), ('furniture', 'cash', 10000), ('purchases', 'cash', 20000),
    ('purchases', 'ravi', 15000), ('cash', 'sales', 12000), ('kumar', 'sales', 8000), ('cash', 'kumar', 5000),
    ('ravi', 'cash', 5000), ('rent', 'cash', 2000), ('salary', 'cash', 3000), ('cash', 'commission', 1000), ('drawings', 'cash', 2000),
]
bal = {}
for d, c, a in demo:
    bal[d] = bal.get(d, 0) + a
    bal[c] = bal.get(c, 0) - a
dr = sum(v for v in bal.values() if v > 0); cr = -sum(v for v in bal.values() if v < 0)
print('balances', {k: v for k, v in sorted(bal.items())})
print('TB', dr, cr)
assert (bal['cash'], bal['bank'], bal['kumar'], -bal['ravi'], dr, cr) == (36000, 40000, 3000, 10000, 131000, 131000)
# books view of the equation: A = L + C + R - E - D
A = bal['cash'] + bal['bank'] + bal['furniture'] + bal['kumar']
L = -bal['ravi']; C = -bal['capital']; R = -bal['sales'] - bal['commission']; E = bal['purchases'] + bal['rent'] + bal['salary']; D = bal['drawings']
print('equation', A, '=', L, '+', C, '+', R, '-', E, '-', D, '=', L + C + R - E - D)
assert A == L + C + R - E - D == 89000
# with a closing-stock count of 22,000
cs = 22000
gp = (-bal['sales']) + cs - bal['purchases']; np = gp + (-bal['commission']) - bal['rent'] - bal['salary']
closing_cap = C + np - D; bs_l = closing_cap + L; bs_a = bal['furniture'] + cs + bal['kumar'] + bal['bank'] + bal['cash']
print('with stock 22000: GP', gp, 'NP', np, 'capital', closing_cap, 'BS', bs_l, bs_a)
assert (gp, np, closing_cap, bs_l, bs_a) == (7000, 3000, 101000, 111000, 111000)
# without a count the trading account would wrongly show a gross loss of purchases - sales
print('misleading gross loss if stock ignored', bal['purchases'] - (-bal['sales']))
# milestone 0 flow
print('M0: cash', 100000 - 20000, 'furniture', 20000, 'assets', 100000, 'capital', 100000)
# cost-records variant: sales with cost 9,000 and 6,000 -> stock = 35,000 - 15,000 = 20,000; GP = 20,000 + 20,000 - 35,000 = 5,000
print('cost-records stock', 35000 - 9000 - 6000, 'GP', 20000 + (35000 - 15000) - 35000)
