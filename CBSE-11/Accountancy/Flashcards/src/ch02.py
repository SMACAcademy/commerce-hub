"""Ch 2 Basic Accounting Terms: revision cards. Definitions, lists and differences are tied to the verified Notes
(Accountancy/src/frag/ch02_detail.html, cheat sheet ch02_cheat.html) with h.cite(...). Every rupee figure in a sample question
(capital, closing capital, profit / gain / loss, cost of goods sold, gross and net profit, trade and cash discount) is computed
here and tied to the figure the Notes print with h.near(...). Trap cards come from the Notes' Trap boxes and "Classic traps"."""

CH = 2
TITLE = 'Basic Accounting Terms'
UNIT = '1'
TOPICS = [
    ('Entity and transaction', '2-1-entity-and-business-transaction'),
    ('Capital and drawings', '2-2-capital-and-drawings'),
    ('Liabilities', '2-3-liabilities'),
    ('Assets', '2-4-assets'),
    ('Expenditure, expense and income', '2-5-expenditure-expense-income'),
    ('Profit, gain and loss', '2-6-profit-gain-and-loss'),
    ('Goods, purchases, sales and stock', '2-7-goods-purchases-sales-and-stock'),
    ('Debtors, creditors and voucher', '2-8-debtors-and-creditors'),
    ('Trade and cash discount', '2-10-discount-trade-discount-and-cash-discount'),
    ('Classification practice', '2-13-classification-practice-asset-liability-cap'),
]

GAPS = {
    'c02-capital': '<b>Assets − Outside Liabilities</b>',
    'c02-closecap': '− <b>Drawings</b>',
    'c02-liab': '<b>12 months</b>',
    'c02-capex': '<b>Non-recurring</b>',
    'c02-stock': '<b>lower</b>',
    'c02-cogs': '+ <b>Direct expenses</b>',
    'c02-disc': '<b>Not recorded</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tbl(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work, near = h.card, h.ex, h.trap, h.work, h.near
    N, K = 'ch02_detail', 'ch02_cheat'
    cite = lambda *p: h.cite(N, *p)
    r0 = lambda x: h.rs(x, 0)
    n0 = lambda x: h.num(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Entity and transaction ----------------
    cite('a reality that has a definite individual existence', 'the business is separate from its owner',
         'A: Capital is treated as a liability of the business. R: Business is treated as separate from its owner. Ans (a)')
    C.append(card('c02-entity', T[0],
        'What is an <b>entity</b>? Why does it matter in accounting?',
        '<div class="lt"><b>Entity</b> = a reality with a definite individual existence. A <b>business entity</b> is an identifiable enterprise (Super Bazar, ITC Ltd.).</div>' +
        ul('Accounts are kept for a <b>specific</b> business entity', 'The business is <b>separate from its owner</b>',
           'So the owner\'s capital is a <b>liability</b> of the business to the owner'),
        ex('A: Capital is treated as a liability of the business. R: Business is treated as separate from its owner. ' + AR,
           ['A is true: the business owes the capital back to the owner', 'R is true and is the reason (business entity)'],
           '(a)')))

    cite('An economic activity (event) involving some value between two or more entities', 'can be measured in money',
         'Payment is made or received immediately', 'Payment is deferred to a future date',
         'every transaction is an event, but every event is not a transaction',
         'Is placing an order for goods a transaction? No — it is an event; it becomes a transaction on delivery.')
    C.append(card('c02-txn', T[0],
        'Define a <b>business transaction</b>. Distinguish cash and credit transactions.',
        '<div class="lt"><b>Transaction</b> = an event involving <b>value</b> between two or more entities that changes the financial position and can be <b>measured in money</b>.</div>' +
        ul('<b>Cash</b>: paid or received immediately (cash, cheque, UPI, card)', '<b>Credit</b>: payment deferred to a future date (the supplier becomes a creditor)',
           'Every transaction is an <b>event</b>, but every event is not a transaction'),
        ex('Self-test: Is placing an order for goods a transaction?',
           ['An order changes nothing in money terms yet', 'It becomes a transaction when the goods are delivered'],
           'No: it is an event; it becomes a transaction on delivery'),
        note='Appointing a manager is an event; paying his salary is a transaction.'))

    # ---------------- Capital and drawings ----------------
    cash1, mach1, loan1 = 500000, 200000, 150000
    cap1 = near(cash1 + mach1, 700000)
    ast1 = near(cash1 + loan1 + mach1, 850000)
    assert ast1 == loan1 + cap1
    cite('Ramesh started a business with cash ₹5,00,000 and machinery worth ₹2,00,000', 'bank loan of ₹1,50,000',
         'Capital = Assets − Outside Liabilities', 'owner\'s equity or net worth', 'Amount invested by the owner in the business is', 'Ans (b)')
    C.append(card('c02-capital', T[1],
        'What is <b>capital</b>? How is it measured from the books?',
        '<div class="lt"><b>Capital</b> = the amount the owner invests in the business, in cash or in kind; a liability of the business to the owner (owner\'s equity, net worth).</div>'
        '<div class="lt" style="margin-top:6px">Capital = <b>Assets − Outside Liabilities</b></div>',
        ex(f'Ramesh started a business with cash {r0(cash1)} and machinery worth {r0(mach1)}. He also took a bank loan of {r0(loan1)}. Find his capital and the total assets.',
           [f'Capital = owner\'s contribution = {n0(cash1)} + {n0(mach1)} = {r0(cap1)}; the loan is an outside liability',
            f'Assets = cash ({n0(cash1)} + {n0(loan1)}) + machinery {n0(mach1)} = {r0(ast1)}',
            f'Check: {n0(ast1)} = liabilities {n0(loan1)} + capital {n0(cap1)} ✔'],
           f'Capital {r0(cap1)} · total assets {r0(ast1)}'),
        trap='A bank loan is never capital: it is an outside liability.'))

    oc, ad, pr, dr = 300000, 50000, 80000, 36000
    cc = near(oc + ad + pr - dr, 394000)
    cite('Closing Capital = Opening Capital + Additional Capital + Profit − Drawings (− Loss)',
         'Opening capital ₹3,00,000; additional capital introduced ₹50,000; net profit ₹80,000; drawings ₹36,000')
    C.append(card('c02-closecap', T[1],
        'How do you find <b>closing capital</b>?',
        'Closing capital = Opening capital + Additional capital + Profit − <b>Drawings</b> (− Loss)',
        ex(f'Opening capital {r0(oc)}; additional capital {r0(ad)}; net profit {r0(pr)}; drawings {r0(dr)}. Find closing capital.',
           [f'{n0(oc)} + {n0(ad)} + {n0(pr)} − {n0(dr)}', f'= {r0(cc)}'],
           r0(cc)),
        note='Capital goes up with additional capital and profit; down with drawings and losses.'))

    cite('Withdrawal of money and/or goods by the owner from the business for personal use', 'It reduces the capital',
         'payment of owner\'s life insurance premium or income tax from business cash', 'fees of owner\'s child paid by the business',
         'Goods taken by the proprietor for personal use is', 'Ans (c)', 'recorded at cost')
    C.append(card('c02-drawings', T[1],
        'What are <b>drawings</b>? Give examples.',
        '<div class="lt"><b>Drawings</b> = money and/or goods withdrawn by the owner for <b>personal use</b>. They reduce capital and are <b>never an expense</b>.</div>' +
        ul('Cash taken for household expenses', 'Goods taken for personal use (at <b>cost</b>)',
           'Owner\'s life insurance premium or income tax paid from business cash', 'Fees of the owner\'s child paid by the business'),
        ex('Goods taken by the proprietor for personal use is (a) sales (b) expense (c) drawings (d) loss.',
           ['Goods leave the business for the owner\'s private use', 'That is a withdrawal, not a sale or a cost of business'],
           '(c) drawings')))

    # ---------------- Liabilities ----------------
    cite('Obligations or debts that an enterprise has to pay at some time in the future', 'Payable after 12 months',
         'long-term loan from bank, debentures', 'Payable within 12 months',
         'trade creditors (trade payables), bills payable, outstanding expenses, bank overdraft, short-term loans, income received in advance',
         'Contingent liability', 'shown as a note', 'Bank overdraft is a', 'Ans (c)')
    C.append(card('c02-liab', T[2],
        'What are <b>liabilities</b>? Classify them with examples.',
        '<div class="lt"><b>Liabilities</b> = obligations or debts payable in future to <b>outsiders</b>.</div>' +
        ul('<b>Non-current</b>: payable after <b>12 months</b>: long-term bank loan, debentures, public deposits',
           '<b>Current</b>: payable within 12 months: creditors, bills payable, outstanding expenses, bank overdraft, short-term loans, income received in advance'),
        ex('Bank overdraft is a (a) current asset (b) non-current liability (c) current liability (d) capital.',
           ['It is owed to the bank', 'It is repayable on demand, within 12 months'],
           '(c) current liability'),
        note='Contingent liability (pending court case, guarantee): may or may not arise; shown as a note only.'))

    cite('A: Bills payable is a current liability. R: Debentures are a non-current liability. Ans (b)')
    C.append(card('c02-liab-ar', T[2],
        'Current or non-current? Bills payable · debentures · income received in advance · outstanding salary · bank loan for 5 years.',
        tbl(['Item', 'Class'], [('Bills payable', 'Current'), ('Debentures', 'Non-current'), ('Income received in advance', 'Current'),
                                ('Outstanding salary', 'Current'), ('Bank loan, 5 years', 'Non-current')]),
        ex('A: Bills payable is a current liability. R: Debentures are a non-current liability. ' + AR,
           ['A is true; R is true', 'But R is about a different item, so it does not explain A'],
           '(b)')))

    # ---------------- Assets ----------------
    cite('Economic resources of an enterprise that can be usefully expressed in monetary terms', 'Which is an intangible asset?',
         '(c) Patent', 'Ans (c)')
    h.cite(K, 'tangible (land, building, plant, furniture, vehicles)', 'intangible (goodwill, patent, trademark, copyright, software)',
           'cash, bank, stock, debtors, B/R, prepaid exp., accrued income, short-term investments')
    C.append(card('c02-assets', T[3],
        'What are <b>assets</b>? Classify them with examples.',
        '<div class="lt"><b>Assets</b> = economic resources of an enterprise that can be usefully expressed in money.</div>' +
        ul('<b>Non-current, tangible</b>: land, building, plant, furniture, vehicles',
           '<b>Non-current, intangible</b>: goodwill, patent, trademark, copyright, software',
           '<b>Current</b>: cash, bank, stock, debtors, B/R, prepaid expenses, accrued income, short-term investments'),
        ex('Which is an intangible asset? (a) Furniture (b) Stock (c) Patent (d) Debtors.',
           ['Furniture can be touched; stock and debtors are current', 'A patent is a right with no physical form'],
           '(c) Patent'),
        fig=h.fig(N, 0, 'Classification of assets')))

    cite('Held for use in business for a long period, not for resale', 'Held for resale or conversion into cash', 'Charged (except land)',
         'Not charged', 'A: Goodwill is a non-current intangible asset. R: Goodwill cannot be seen or touched but gives benefit for many years. Ans (a)')
    C.append(card('c02-nca', T[3],
        'Distinguish between <b>non-current</b> and <b>current</b> assets.',
        tbl(['Basis', 'Non-current', 'Current'],
            [('Purpose', 'Use, not resale', 'Resale / turn into cash'), ('Period', 'Benefit &gt; 1 year', 'Cash within 12 months'),
             ('Depreciation', 'Charged (not on land)', 'Not charged'), ('Examples', 'Building, goodwill', 'Stock, debtors, cash')]),
        ex('A: Goodwill is a non-current intangible asset. R: Goodwill cannot be seen or touched but gives benefit for many years. ' + AR,
           ['A is true', 'R gives both reasons: no physical form (intangible) and benefit for years (non-current)'],
           '(a)')))

    cite('A car is a non-current asset for a doctor, but stock (current asset) for a car dealer', 'For a furniture dealer, furniture is',
         '(c) goods (stock-in-trade)', 'wasting assets (mines, oil wells)', 'fictitious assets (e.g. preliminary expenses, debit balance of P&L)')
    C.append(card('c02-nature', T[3],
        'Same item, different class: how do you classify a car, furniture or a computer?',
        ul('Classify by the <b>nature of the business</b>', 'Car: <b>non-current asset</b> for a doctor, <b>stock</b> for a car dealer',
           'Furniture: stock for a furniture dealer; a fixed asset for an office',
           '<b>Wasting</b> assets (mines, oil wells) get exhausted; <b>fictitious</b> assets (preliminary expenses) are not real assets'),
        ex('For a furniture dealer, furniture is (a) fixed asset (b) intangible asset (c) goods (stock-in-trade) (d) liability.',
           ['The dealer buys furniture in order to sell it', 'Things bought for resale are goods'],
           '(c) goods (stock-in-trade)')))

    # ---------------- Expenditure, expense, income ----------------
    cite('Benefit extends to more than one accounting year', 'Non-recurring', 'Recurring', 'Shown in Balance Sheet (asset side)',
         'Debited to Trading / P&L Account', 'Mohit, a car dealer, bought 5 cars for resale and 1 car for his own office use',
         'Annual servicing → revenue expenditure', 'CNG kit (improves the asset, benefit for years) → capital expenditure',
         'Deferred revenue expenditure')
    C.append(card('c02-capex', T[4],
        'Distinguish between <b>capital</b> and <b>revenue expenditure</b>.',
        tbl(['Basis', 'Capital exp.', 'Revenue exp.'],
            [('Benefit', 'More than 1 year', 'Within the year'), ('Nature', '<b>Non-recurring</b>', 'Recurring'),
             ('Effect', 'Earning capacity up', 'Keeps it running'), ('Shown in', 'Balance Sheet', 'Trading / P&amp;L'),
             ('Examples', 'Machinery + installation', 'Salaries, rent, repairs')]),
        ex('Case: Mohit, a car dealer, buys 5 cars for resale and 1 car for office use, pays ₹15,000 for annual servicing of the office car and ₹40,000 for fitting a CNG kit in it. Classify each.',
           ['5 cars for resale → purchases (goods)', 'Office car → non-current asset (capital expenditure)',
            'Servicing every year → revenue expenditure', 'CNG kit improves the car for years → capital expenditure'],
           'Purchases · capital exp. · revenue exp. · capital exp.'),
        note='Deferred revenue expenditure: a heavy revenue spend with benefit over a few years (launch advertising), written off over 3–5 years.'))

    cite('Spending money or incurring a liability for acquiring some benefit', 'Costs incurred by a business in the process of earning revenue',
         'Every expense is an expenditure but every expenditure is not an expense',
         'Revenue is the amount earned by the business by selling its products or providing services', 'Revenue − Expenses',
         'capital receipts (loan taken, capital introduced, sale of asset) are not income',
         'A: Every expenditure is an expense. R: Expense is the cost incurred in earning revenue during the period. Ans (d)')
    C.append(card('c02-expense', T[4],
        'Define <b>expenditure, expense, revenue</b> and <b>income</b>.',
        ul('<b>Expenditure</b>: spending money or incurring a liability for a benefit (capital or revenue)',
           '<b>Expense</b>: cost incurred in earning revenue; the part of expenditure used up in the period',
           '<b>Revenue</b>: amount earned by selling goods or services (also commission, interest, rent received)',
           '<b>Income</b> = Revenue − Expenses (profit plus gains); capital receipts such as a loan are <b>not</b> income'),
        ex('A: Every expenditure is an expense. R: Expense is the cost incurred in earning revenue during the period. ' + AR,
           ['A is false: buying machinery is expenditure but not this year\'s expense', 'R is true'],
           '(d)'),
        trap='Every expense is an expenditure, but every expenditure is not an expense.'))

    cite('Expense = benefit consumed in current period (P&L); expenditure = total spending, may be capital (Balance Sheet)',
         'Expense or expenditure: ₹2 lakh spent on new machinery? Expenditure (capital) — not an expense of the year.')
    C.append(card('c02-pairs', T[4],
        'One line each: expense vs expenditure · revenue vs income · capital vs drawings · purchases vs purchase of an asset.',
        tbl(['Pair', 'Difference'],
            [('Expense / expenditure', 'Benefit used up this period (P&amp;L) / total spending, may be capital (BS)'),
             ('Revenue / income', 'Gross inflow from sales / revenue − expenses (net)'),
             ('Capital / drawings', 'Brought in by owner / taken out by owner'),
             ('Purchases / asset bought', 'Goods for resale / for use: capital expenditure')]),
        ex('Self-test: ₹2 lakh spent on new machinery: expense or expenditure?',
           ['The machine will give benefit for many years', 'So it is capital expenditure, shown in the Balance Sheet'],
           'Expenditure (capital), not an expense of the year')))

    # ---------------- Profit, gain, loss ----------------
    p3 = near(52000 - 40000, 12000); g3 = near(18000 - 15000, 3000); l3 = near(6000 - 4000, 2000)
    cite('The excess of revenues of a period over its related expenses', 'incidental to business (non-recurring, irregular)',
         'money or money\'s worth lost without any benefit', 'Goods costing ₹40,000 sold for ₹52,000',
         'Old furniture of book value ₹15,000 sold for ₹18,000', 'Goods worth ₹6,000 destroyed by fire; insurer admitted a claim of ₹4,000',
         'Profit on sale of an old machine is a', 'Ans (b)')
    C.append(card('c02-pgl', T[5],
        'Distinguish <b>profit</b>, <b>gain</b> and <b>loss</b>.',
        ul('<b>Profit</b>: excess of revenue over related expenses, from <b>normal</b> operations; increases capital',
           '<b>Gain</b>: profit from <b>incidental</b>, non-recurring events (asset sold above book value, court case won)',
           '<b>Loss</b>: excess of expenses over revenue; or money lost <b>without benefit</b> (fire, theft, bad debts)'),
        ex(f'Profit, gain or loss? (a) Goods costing {r0(40000)} sold for {r0(52000)}. (b) Old furniture of book value {r0(15000)} sold for {r0(18000)}. '
           f'(c) Goods worth {r0(6000)} destroyed by fire; insurer admitted {r0(4000)}.',
           [f'(a) normal trading: 52,000 − 40,000 = {r0(p3)}', f'(b) incidental sale of a fixed asset: 18,000 − 15,000 = {r0(g3)}',
            f'(c) no benefit: 6,000 − 4,000 = {r0(l3)}'],
           f'(a) profit {r0(p3)} · (b) gain {r0(g3)} · (c) loss {r0(l3)}'),
        trap='Profit on sale of an old machine is a gain, not operating profit.'))

    ns3, cogs3, rent3, sal3, com3 = 600000, 420000, 36000, 54000, 10000
    gp3 = near(ns3 - cogs3, 180000); np3 = near(gp3 + com3 - rent3 - sal3, 100000)
    cite('Gross Profit = Net Sales − Cost of Goods Sold', 'Net Profit = Gross Profit + Other Incomes − Indirect Expenses',
         'Net sales ₹6,00,000; cost of goods sold ₹4,20,000; office rent ₹36,000; salaries ₹54,000; commission received ₹10,000')
    C.append(card('c02-gpnp', T[5],
        'Write the formulas for <b>gross profit</b> and <b>net profit</b>.',
        'Gross profit = Net sales − Cost of goods sold <i>(Trading A/c)</i><br>Net profit = Gross profit + Other incomes − Indirect expenses <i>(P&amp;L A/c)</i>',
        ex(f'Net sales {r0(ns3)}; cost of goods sold {r0(cogs3)}; office rent {r0(rent3)}; salaries {r0(sal3)}; commission received {r0(com3)}. Find GP and NP.',
           [f'GP = {n0(ns3)} − {n0(cogs3)} = {r0(gp3)}', f'NP = {n0(gp3)} + {n0(com3)} − {n0(rent3)} − {n0(sal3)} = {r0(np3)}'],
           f'GP {r0(gp3)} · NP {r0(np3)}')))

    # ---------------- Goods, purchases, sales, stock ----------------
    cite('The products in which the business deals', 'Purchase of an asset (e.g. furniture for office use) is not "purchases"',
         'Sale of an old asset is not sales', 'purchases return / return outward', 'sales return / return inward',
         'A: Sale of old furniture is not included in "Sales". R: Sales include only goods in which the business deals. Ans (a)')
    C.append(card('c02-goods', T[6],
        'Define <b>goods, purchases</b> and <b>sales</b>. What is left out of each?',
        ul('<b>Goods</b>: products the business deals in (bought for resale or made for sale)',
           '<b>Purchases</b>: goods bought on cash and credit; buying an <b>asset</b> (office furniture) is not purchases',
           '<b>Sales</b>: goods sold or services rendered on cash and credit; selling an <b>old asset</b> is not sales',
           'Returns: to suppliers = <b>return outward</b>; from customers = <b>return inward</b>'),
        ex('A: Sale of old furniture is not included in "Sales". R: Sales include only goods in which the business deals. ' + AR,
           ['A is true', 'R is true and is the reason: old furniture is not the firm\'s goods'],
           '(a)')))

    cite('A measure of something on hand', 'valued at cost or net realisable value, whichever is lower (prudence)',
         'raw materials, work-in-progress and finished goods', 'Define stock.')
    C.append(card('c02-stock', T[6],
        'What is <b>stock</b>? At what value is closing stock shown?',
        '<div class="lt"><b>Stock</b> (inventory) = a measure of something on hand: goods, spares and other items.</div>' +
        ul('<b>Opening stock</b>: at the start of the period · <b>closing stock</b>: unsold goods at the end',
           'Closing stock at cost or net realisable value, whichever is <b>lower</b> (prudence)',
           'A manufacturer has raw materials, work-in-progress and finished goods'),
        ex('Self-test: Define stock.', ['Think "on hand"', 'Goods, spares and other items'],
           'A measure of something on hand: goods, spares and other items in a business')))

    os4, pu4, pr4, de4, sa4, sr4, cs4 = 40000, 300000, 8000, 12000, 450000, 10000, 55000
    npur = near(pu4 - pr4, 292000); nsal = near(sa4 - sr4, 440000)
    cogs4 = near(os4 + npur + de4 - cs4, 289000); gp4 = near(nsal - cogs4, 151000)
    cite('Opening stock ₹40,000; purchases ₹3,00,000; purchases return ₹8,000; direct expenses (wages, carriage inward) ₹12,000; sales ₹4,50,000; sales return ₹10,000; closing stock ₹55,000',
         'COGS = Opening Stock + Net Purchases + Direct Exp. − Closing Stock')
    C.append(card('c02-cogs', T[6],
        'How do you find the <b>cost of goods sold</b> and gross profit?',
        'COGS = Opening stock + Net purchases + <b>Direct expenses</b> − Closing stock<br>Gross profit = Net sales − COGS',
        ex(f'Opening stock {r0(os4)}; purchases {r0(pu4)}; purchases return {r0(pr4)}; direct expenses {r0(de4)}; sales {r0(sa4)}; sales return {r0(sr4)}; closing stock {r0(cs4)}. Find COGS and GP.',
           [f'Net purchases = {n0(pu4)} − {n0(pr4)} = {n0(npur)} · net sales = {n0(sa4)} − {n0(sr4)} = {n0(nsal)}',
            f'COGS = {n0(os4)} + {n0(npur)} + {n0(de4)} − {n0(cs4)} = {r0(cogs4)}',
            f'GP = {n0(nsal)} − {n0(cogs4)} = {r0(gp4)}'],
           f'COGS {r0(cogs4)} · GP {r0(gp4)}'),
        note='Direct expenses = wages, carriage inward. Take returns off purchases and sales first.'))

    # ---------------- Debtors, creditors, voucher ----------------
    cite('who owe an amount to the enterprise for having received goods or services on credit', 'Shown as current asset',
         'Shown as current liability', 'Bills receivable', 'Bills payable', 'Bad debts', 'Solvent', 'insolvent',
         'A person who owes money to the firm is a', 'Ans (b)')
    C.append(card('c02-drcr', T[7],
        'Who are <b>debtors</b> and <b>creditors</b>? Where are they shown?',
        tbl(['Basis', 'Debtors', 'Creditors'],
            [('Meaning', 'Owe <b>us</b> (got goods on credit)', '<b>We</b> owe them'), ('Also called', 'Trade receivables', 'Trade payables'),
             ('Shown as', 'Current asset', 'Current liability'), ('With bills', 'Bills receivable', 'Bills payable')]),
        ex('A person who owes money to the firm is a (a) creditor (b) debtor (c) proprietor (d) lender.',
           ['Owes TO the firm → the firm will receive', 'A receivable is a debtor'],
           '(b) debtor'),
        note='Bad debts = the part of debtors that cannot be recovered (a loss). Solvent = can pay all debts.'))

    cite('The documentary evidence in support of a transaction', 'cash memo for cash purchases, invoice (bill) for credit sale',
         'Vouchers make records verifiable and help in audit', 'Documentary evidence of a transaction is called', 'Ans (b)')
    C.append(card('c02-voucher', T[7],
        'What is a <b>voucher</b>? Give examples.',
        '<div class="lt"><b>Voucher</b> = the documentary evidence in support of a transaction.</div>' +
        ul('Cash memo (cash purchase) · invoice / bill (credit sale) · receipt · pay-in-slip · salary sheet',
           'Makes records <b>verifiable</b> and helps in audit'),
        ex('Documentary evidence of a transaction is called (a) ledger (b) voucher (c) account (d) journal.',
           ['Ledger, account and journal are books', 'The evidence behind an entry is the voucher'],
           '(b) voucher')))

    # ---------------- Discount ----------------
    lp5, td5, cd5 = 60000, 0.10, 0.02
    inv5 = near(lp5 * (1 - td5), 54000); cdi = near(inv5 * cd5, 1080); cash_i = near(inv5 - cdi, 52920)
    cite('Allowed to promote sales', 'Allowed to encourage prompt payment of dues', 'At the time of payment',
         'Not recorded in books; goods recorded at net price (list − TD)', 'Discount Allowed (expense/loss) / Discount Received (income/gain)',
         'Goods with list price ₹60,000 sold to Kavya at 10% trade discount and 2% cash discount')
    C.append(card('c02-disc', T[8],
        'Distinguish between <b>trade discount</b> and <b>cash discount</b>.',
        tbl(['Basis', 'Trade discount', 'Cash discount'],
            [('Purpose', 'Promote sales', 'Prompt payment'), ('When', 'At sale / purchase', 'At payment'),
             ('In books', '<b>Not recorded</b>', 'Recorded'), ('In invoice', 'Yes, deducted', 'No'), ('On', 'List price', 'Amount paid')]),
        ex(f'Goods of list price {r0(lp5)} are sold to Kavya at 10% trade discount and 2% cash discount. She pays the full amount immediately. Find the invoice value, the cash discount and the cash received.',
           [f'Invoice = {n0(lp5)} − 10% = {r0(inv5)} (sales recorded at this; TD {r0(lp5 - inv5)} not recorded)',
            f'Cash discount = 2% × {n0(inv5)} = {r0(cdi)}', f'Cash received = {n0(inv5)} − {n0(cdi)} = {r0(cash_i)}'],
           f'Invoice {r0(inv5)} · CD {r0(cdi)} · cash {r0(cash_i)}'),
        note='Cash discount is recorded: Discount Allowed (expense) by the seller, Discount Received (income) by the buyer.'))

    paid = near(inv5 * 0.60, 32400); cdp = near(paid * cd5, 648); cashp = near(paid - cdp, 31752); due = near(inv5 - paid, 21600)
    cite('she pays 60% of the amount due immediately and the rest after two months',
         'Cash discount is allowed only on the part paid promptly')
    C.append(card('c02-cdpart', T[8],
        'The customer pays only <b>part</b> of the bill promptly. On what amount is cash discount allowed?',
        '<div class="lt">Cash discount only on the <b>part paid promptly</b>; the unpaid balance stays as a debtor, with no discount.</div>',
        ex(f'Same sale (invoice {r0(inv5)}, CD 2%), but Kavya pays 60% of the amount due immediately and the rest after two months. Find the cash received now and what she still owes.',
           [f'Paid now = 60% × {n0(inv5)} = {n0(paid)}', f'CD = 2% × {n0(paid)} = {r0(cdp)}',
            f'Cash received = {n0(paid)} − {n0(cdp)} = {r0(cashp)}', f'Still owed = {n0(inv5)} − {n0(paid)} = {r0(due)}'],
           f'Cash {r0(cashp)} · Kavya is a debtor for {r0(due)}')))

    # ---------------- Classification practice ----------------
    rows = [('Bank overdraft', 'Current liability'), ('Income received in advance', 'Current liability'), ('Accrued interest', 'Current asset'),
            ('Prepaid insurance', 'Current asset'), ('Wages to install new machine', 'Capital exp.'), ('Repairs to machinery', 'Revenue exp.'),
            ('Owner\'s LIC premium paid', 'Drawings'), ('Profit on sale of old car', 'Gain'), ('Computer for a CA firm', 'Non-current asset')]
    cite('Prepaid insurance', 'Accrued interest', 'Wages for installing new machine', 'Repairs to machinery', 'Owner\'s life insurance premium paid by business',
         'Profit on sale of old car', 'Computer for a CA firm', 'Neha started "Neha Bakers" on 1 April 2026 with ₹4,00,000 cash',
         'Gupta Traders — creditor', 'Hotel — debtor', 'Cakes ₹1,000 taken for daughter — drawings')
    C.append(card('c02-classify', T[9],
        'Classify: bank overdraft · income received in advance · accrued interest · prepaid insurance · wages to install a new machine · repairs · owner\'s LIC premium paid by the business · profit on sale of old car · computer for a CA firm.',
        tbl(['Item', 'Class'], rows),
        ex('Case: Neha starts "Neha Bakers" with ₹4,00,000 cash, buys an oven by UPI, buys flour and sugar on credit from Gupta Traders, sells cakes on credit to a hotel and takes cakes costing ₹1,000 for her daughter. '
           'Identify capital, a non-current asset, a creditor, a debtor, drawings and goods.',
           ['Cash brought in → capital; oven → non-current asset', 'Gupta Traders (we owe) → creditor; hotel (owes us) → debtor',
            'Cakes for the daughter → drawings; flour, sugar, cakes → goods'],
           '₹4,00,000 capital · oven · Gupta Traders · hotel · cakes ₹1,000 · flour, sugar, cakes')))

    # ---------------- 🪤 trap cards ----------------
    cite('Owner\'s personal income tax, life insurance premium or house rent paid out of business cash = drawings')
    C.append(trap('t02-lic', T[1],
        work('The business paid the owner\'s life insurance premium ₹12,000 out of business cash. How is it treated?',
             ['Insurance is a business expense', 'Debit Insurance Premium A/c (P&amp;L)', 'Answer: an expense']),
        'The policy is on the owner\'s own life: a personal payment, so it is drawings, never an expense.',
        'Debit <b>Drawings A/c</b> ₹12,000. Drawings are never debited to the P&amp;L Account.'))

    cite('Goods taken by the owner are recorded at cost (credit Purchases A/c), not at selling price')
    C.append(trap('t02-goodsat', T[1],
        work('The owner took goods costing ₹1,000 (selling price ₹1,300) for personal use. At what value are drawings recorded?',
             ['The goods would sell for ₹1,300', 'Record at selling price', 'Answer: drawings ₹1,300, credit Sales']),
        'Goods taken by the owner are recorded at COST, and the credit is to Purchases A/c, not Sales.',
        'Drawings <b>₹1,000</b> (at cost); credit <b>Purchases A/c</b>.'))

    cite('Wages paid for erection of new machinery are', '(b) capital expenditure')
    C.append(trap('t02-erect', T[4],
        work('Wages paid for erecting a new machine: capital or revenue expenditure?',
             ['Wages are paid every month', 'Wages are a recurring expense', 'Answer: revenue expenditure']),
        'These wages are part of the cost of getting the new machine ready for use, so they are added to the machine.',
        '<b>Capital expenditure</b> (debit Machinery A/c), like freight and installation of the machine.'))

    lp6 = 20000
    inv6 = near(lp6 * 0.9, 18000); cd6 = near(inv6 * 0.05, 900); cash6 = near(inv6 - cd6, 17100)
    wrong6 = lp6 - lp6 * 0.10 - lp6 * 0.05
    cite('List price ₹20,000, trade discount 10%, cash discount 5% for immediate full payment', 'Ans (b) — 18,000 − 900')
    C.append(trap('t02-cd', T[8],
        work(f'List price {r0(lp6)}, trade discount 10%, cash discount 5% for immediate full payment. Find the cash received.',
             [f'TD = 10% × {n0(lp6)} = 2,000', f'CD = 5% × {n0(lp6)} = 1,000', f'Cash = {n0(lp6)} − 2,000 − 1,000 = {r0(wrong6)}']),
        'Cash discount is worked on the amount payable AFTER trade discount, not on the list price.',
        f'Invoice = {n0(lp6)} − 10% = {n0(inv6)}; CD = 5% × {n0(inv6)} = {n0(cd6)}; cash = <b>{r0(cash6)}</b> (option b).'))

    cite('Never record trade discount in the books')
    C.append(trap('t02-td', T[8],
        work(f'Goods of list price {r0(lp5)} sold on credit at 10% trade discount. Record the sale.',
             [f'Sales A/c credited with {r0(lp5)}', f'Discount Allowed A/c debited with {r0(lp5 - inv5)}', 'Debtor debited with the rest']),
        'Trade discount is never recorded: the sale is entered at the net invoice price.',
        f'Debit the debtor and credit Sales with <b>{r0(inv5)}</b> only. No Discount Allowed entry for trade discount.'))

    h.cite(K, 'income received in advance → current liability')
    C.append(trap('t02-adv', T[2],
        work('Rent received in advance ₹6,000 for next year. Where is it shown in this year\'s accounts?',
             ['Rent received is an income', 'Add it to this year\'s income', 'Answer: income in the P&amp;L']),
        'Income received in advance is not yet earned: the business owes the service, so it is a liability.',
        'Show it as a <b>current liability</b> (income received in advance), not as this year\'s income.'))

    return C
