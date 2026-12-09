"""Ch 5 Accounting Equation: revision cards. Rules and lists are tied to the verified Notes (Accountancy/src/frag/ch05_detail.html,
cheat sheet ch05_cheat.html) with h.cite(...). Every figure is COMPUTED here: the two illustrations (Ravi Traders, 15 transactions;
Meena, 14 transactions) are replayed by a small equation engine (`run`) that applies each transaction's changes, asserts
Assets = Liabilities + Capital after every one, and the balances are tied to the rows the Notes print with h.near(...).
The sample questions show the equation step by step: the changes of each transaction, then A = L + C in figures."""

CH = 5
TITLE = 'Accounting Equation'
UNIT = '2'
TOPICS = [
    ('Meaning of the equation', '1-meaning-of-accounting-equation'),
    ('What moves capital', '2-key-terms-used-in-the-equation'),
    ('Effects of transactions', '3-effect-of-transactions-on-the-accounting-equat'),
    ('Special items', 'special-items-how-to-put-them-in-the-equation'),
    ('Illustration: Ravi Traders', '4-illustration-1-transaction-by-transaction-tabl'),
    ('Illustration: Meena (advanced items)', '5-illustration-2-advanced-items-profit-on-sale-d'),
    ('Missing values', '6-find-the-missing-value-questions'),
]

GAPS = {
    'c05-eq': 'C = A − L',
    'c05-capmove': '− <b>Drawings</b>',
    'c05-sale': 'Stock ↓ by <b>cost</b>',
    'c05-pct': '<b>125</b>/100',
    'c05-adj': '<b>L↑, C↓</b>',
    'c05-disc': 'Capital ↓ <b>discount allowed</b>',
    'c05-profit': '+ <b>Drawings</b>',
}

AR = ('(A) both true, R explains A · (B) both true, R does not explain A · (C) A true, R false · (D) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tbl(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def run(kinds, txns):
    """the equation engine: kinds = {account: 'A' | 'L' | 'C'}; txns = [{account: change}, …].
    Applies each transaction, checks A = L + C after it, returns [(changes, balances, A, L, C)]."""
    bal = {k: 0 for k in kinds}
    out = []
    for ch in txns:
        for k, v in ch.items():
            assert k in kinds, k
            bal[k] += v
        A = sum(v for k, v in bal.items() if kinds[k] == 'A')
        L = sum(v for k, v in bal.items() if kinds[k] == 'L')
        Cp = sum(v for k, v in bal.items() if kinds[k] == 'C')
        assert A == L + Cp, f'equation out of balance after {ch}: {A} vs {L} + {Cp}'
        out.append((ch, dict(bal), A, L, Cp))
    return out


def cards(h):
    card, ex, trap, work, near = h.card, h.ex, h.trap, h.work, h.near
    N, K = 'ch05_detail', 'ch05_cheat'
    cite = lambda *p: h.cite(N, *p)
    r0 = lambda x: h.rs(x, 0)
    n0 = lambda x: h.num(x, 0)
    sg = lambda v: ('+' if v >= 0 else '−') + h.num(abs(v), 0)
    T = [t for t, _ in TOPICS]
    C = []

    def line(no, kinds, ch, A, L, Cp):
        """one step of the equation: (no) asset changes = liability changes + capital change → A … = L … + C …"""
        side = lambda t: ', '.join(f'{k} {sg(v)}' for k, v in ch.items() if kinds[k] == t and v)
        left, right = side('A') or '0', ' + '.join(x for x in (side('L'), side('C')) if x)
        eq = f'{left} = {right}' if right else f'{left} (L and C unchanged)'
        return f'({no}) {eq} → A {n0(A)} = L {n0(L)} + C {n0(Cp)}'

    def steps_of(res, kinds, first, last):
        return [line(i + 1, kinds, *res[i][0:1], *res[i][2:5]) for i in range(first - 1, last)]

    # ---------------- Meaning ----------------
    cite('assets of a business are always equal to the total of its liabilities and capital', 'Dual Aspect Concept',
         'Balance Sheet Equation', 'Capital = Assets − Liabilities', 'Liabilities = Assets − Capital',
         'The accounting equation is based on the concept of:', '(b) dual aspect', 'Ans: (b)',
         'State the accounting equation in three forms. A = L + C; C = A − L; L = A − C')
    C.append(card('c05-eq', T[0],
        'State the <b>accounting equation</b> in its three forms. On which concept is it based?',
        '<div class="lt"><b>A = L + C</b> &nbsp;·&nbsp; C = A − L &nbsp;·&nbsp; L = A − C</div>' +
        ul('Based on the <b>dual aspect</b> concept: every transaction has two equal aspects', 'Also called the <b>Balance Sheet equation</b>',
           'Capital = <b>owner\'s claim</b> · liabilities = <b>outsiders\' claim</b>'),
        ex('The accounting equation is based on the concept of (a) going concern (b) dual aspect (c) matching (d) money measurement.',
           ['Each transaction changes two items by equal amounts', 'So the two sides always stay equal'],
           '(b) dual aspect')))

    cite('whatever the business owns (assets) has been financed either by the owner (capital) or by outsiders (liabilities)',
         'A = L + (Opening Capital + Additional Capital + Profit/Income − Loss/Expenses − Drawings)',
         'A: Accounting equation always balances. R: Every transaction has two aspects of equal amount. Ans: (A)')
    C.append(card('c05-expanded', T[0],
        'Why does the equation always balance? Write its <b>expanded form</b>.',
        '<div class="lt">Everything the business owns was financed either by the owner (capital) or by outsiders (liabilities): total resources = total claims.</div>'
        '<div class="lt" style="margin-top:6px">A = L + (Opening capital + Additional capital + Profit/Income − Loss/Expenses − Drawings)</div>',
        ex('A: Accounting equation always balances. R: Every transaction has two aspects of equal amount. ' + AR,
           ['A is true', 'R is true and is the reason (dual aspect)'], '(A)'),
        fig=h.fig(N, 0, 'scale level')))

    # ---------------- What moves capital ----------------
    h.cite(K, 'capital introduced · profit on sale · incomes (commission, rent, interest received) · discount received · accrued income',
           'drawings (cash/goods) · expenses paid or outstanding · losses · depreciation · discount allowed · free samples')
    oc, cc, dr = 100000, 140000, 20000
    p6 = near(cc - oc + dr, 60000)
    cite('Opening capital ₹1,00,000; closing ₹1,40,000; drawings ₹20,000; no additional capital. Profit? ₹60,000')
    C.append(card('c05-capmove', T[1],
        'Which items <b>increase</b> capital and which <b>decrease</b> it in the equation?',
        ul('<b>Capital ↑</b>: capital introduced · profit on sale · incomes (commission, rent, interest) · discount received · accrued income',
           '<b>Capital ↓</b>: drawings (cash / goods) · expenses paid or outstanding · losses · depreciation · discount allowed · free samples') +
        '<div class="lt">Closing capital = Opening + Additional + Profit − <b>Drawings</b></div>',
        ex(f'Opening capital {r0(oc)}; closing capital {r0(cc)}; drawings {r0(dr)}; no additional capital. Find the profit.',
           ['Profit = Closing − Opening − Additional + Drawings', f'= {n0(cc)} − {n0(oc)} − 0 + {n0(dr)} = {r0(p6)}'],
           r0(p6))))

    cite('Economic resources owned/controlled by the business', 'Obligations/debts payable by the business to outsiders',
         'Which item is an asset: outstanding salary or prepaid rent? Prepaid rent', 'Bank overdraft — asset or liability? Liability')
    C.append(card('c05-terms', T[1],
        'Asset or liability? Prepaid expenses · accrued income · outstanding expenses · income received in advance · bank overdraft · bills payable.',
        tbl(['Item', 'Side'],
            [('Prepaid expenses', 'Asset'), ('Accrued income', 'Asset'), ('Outstanding expenses', 'Liability'),
             ('Income received in advance', 'Liability'), ('Bank overdraft', 'Liability'), ('Bills payable', 'Liability')]),
        ex('Self-test: Which item is an asset: outstanding salary or prepaid rent?',
           ['Outstanding salary is owed (liability)', 'Prepaid rent is a service paid for, still to come (asset)'],
           'Prepaid rent'),
        note='Bank overdraft is money owed to the bank: a liability, never an asset.'))

    # ---------------- Effects of transactions ----------------
    eff = [('A↑ C↑', 'Started business with cash'), ('A↑ L↑', 'Goods bought on credit; loan'), ('A↑ A↓', 'Cash into bank; debtor pays'),
           ('A↓ L↓', 'Paid creditor; repaid loan'), ('A↓ C↓', 'Expense; drawings; loss'), ('L↑ C↓', 'Expense outstanding'),
           ('L↑ L↓', 'Bill payable to creditor'), ('L↓ C↑', 'Discount received'), ('A↑ A↓ C↑', 'Goods sold at a profit')]
    h.cite(K, 'Started business with cash', 'Goods bought on credit; loan taken', 'Cash deposited in bank; debtor pays', 'Paid creditor; repaid loan',
           'Expense paid; drawings; loss', 'Expense outstanding', 'Bill payable given to creditor', 'Discount received / liability waived', 'Goods sold at profit')
    cite('Which transaction does not change total assets?', '(b) Cash deposited into bank', 'Ans: (b)')
    C.append(card('c05-effects', T[2],
        'Give the <b>nine possible effects</b> of a transaction on the equation, with an example of each.',
        tbl(['Effect', 'Example'], eff),
        ex('Which transaction does not change total assets? (a) Purchased goods on credit (b) Cash deposited into bank (c) Paid salary (d) Capital introduced.',
           ['(a) stock ↑ · (c) cash ↓ · (d) cash ↑: totals change', '(b) cash ↓, bank ↑ by the same amount: one asset for another'],
           '(b)')))

    cite('A: Receipt of cash from a debtor increases total assets. R: Cash is an asset. Ans: (D)', 'Paying a creditor or receiving from a debtor does not change capital')
    C.append(card('c05-noncap', T[2],
        'Which transactions leave <b>capital unchanged</b>?',
        ul('Exchanging one asset for another: cash into bank, furniture for cash, <b>debtor pays</b>', 'Buying on credit or borrowing: asset ↑, liability ↑',
           'Paying a creditor or repaying a loan: asset ↓, liability ↓', 'Changing one liability for another (bill payable to a creditor)',
           'Capital moves only with capital in, profit / income, losses / expenses, drawings'),
        ex('A: Receipt of cash from a debtor increases total assets. R: Cash is an asset. ' + AR,
           ['Cash ↑ but debtors ↓ by the same amount: total assets unchanged, so A is false', 'R is true'],
           '(D)'),
        note='Exception: a settlement with discount changes capital by the discount.'))

    # ---------------- Special items ----------------
    gc, gsp = 10000, 12000
    inc = near(gsp - gc, 2000)
    cite('Stock ↓ by cost of goods sold', 'Cash/Debtors ↑ by sale price', 'Capital ↑ by profit (or ↓ by loss) = Sale price − Cost',
         'Goods costing ₹10,000 sold for ₹12,000 cash. Total assets will:', '(b) increase by ₹2,000')
    C.append(card('c05-sale', T[3],
        'Goods are sold at a profit (or loss). Which items move, and by how much?',
        ul('Stock ↓ by <b>cost</b>', 'Cash / Debtors ↑ by <b>sale price</b>', 'Capital ↑ by profit (↓ by loss) = sale price − cost'),
        ex(f'Goods costing {r0(gc)} sold for {r0(gsp)} cash. By how much do total assets change?',
           [f'Stock −{n0(gc)}, Cash +{n0(gsp)}', f'Net change in assets = {n0(gsp)} − {n0(gc)} = {r0(inc)}; Capital +{n0(inc)}'],
           f'(b) increase by {r0(inc)}')))

    sp15 = 15000
    pr15 = near(sp15 * 25 / 100, 3750); co15 = near(sp15 - pr15, 11250)
    cite('SP = Cost × 125/100', 'Profit = SP × 20/100, so Cost = SP × 80/100',
         'Goods sold for ₹15,000 at 25% profit on sale — cost? Profit 3,750; cost ₹11,250')
    C.append(card('c05-pct', T[3],
        'Profit is given as a % <b>on cost</b> or a % <b>on sale</b>. How do you get the sale price or the cost?',
        ul('25% <b>on cost</b>: SP = Cost × <b>125</b>/100', '20% <b>on sale</b>: Profit = SP × 20/100, so Cost = SP × 80/100'),
        ex(f'Goods sold for {r0(sp15)} at 25% profit on sale. Find the profit and the cost.',
           [f'Profit = {n0(sp15)} × 25/100 = {r0(pr15)}', f'Cost = {n0(sp15)} − {n0(pr15)} = {r0(co15)}'],
           f'Profit {r0(pr15)} · cost {r0(co15)}')))

    rr, ra = 9000, 2000
    earned = near(rr - ra, 7000)
    cite('Outstanding expense : Liability ↑, Capital ↓', 'Prepaid expense : Asset (Prepaid) ↑, Cash ↓', 'Accrued income : Asset ↑, Capital ↑',
         'Income received in advance : Cash ↑, Liability ↑', 'Rent received ₹9,000 of which ₹2,000 is in advance',
         'Cash +9,000 = Liab. (advance) +2,000 + Capital +7,000', 'Outstanding salary ₹3,000 recorded. Effect:', '(b) L ↑ C ↓')
    C.append(card('c05-adj', T[3],
        'How do outstanding, prepaid, accrued and advance items enter the equation?',
        tbl(['Item', 'Effect'],
            [('Outstanding expense', '<b>L↑, C↓</b>'), ('Prepaid expense', 'Prepaid ↑, Cash ↓; used part C↓'),
             ('Accrued income', 'A↑, C↑'), ('Income in advance', 'Cash ↑, L↑; earned part C↑'), ('Depreciation', 'Asset ↓, C↓')]),
        ex(f'Show the effect of "Rent received {r0(rr)}, of which {r0(ra)} is in advance".',
           [f'Cash +{n0(rr)}', f'Advance (liability) +{n0(ra)}; earned part {n0(rr)} − {n0(ra)} = {n0(earned)} → Capital +{n0(earned)}',
            f'{n0(rr)} = {n0(ra)} + {n0(earned)} ✔'],
           f'Cash +{n0(rr)} = Liability +{n0(ra)} + Capital +{n0(earned)}'),
        note='MCQ: outstanding salary recorded → L↑ C↓ (b).'))

    cr20, pd20 = 20000, 19500
    dsc = near(cr20 - pd20, 500)
    h.cite(K, 'Debtor ₹10,000 pays ₹9,800: Cash +9,800, Debtors −10,000, Capital −200', 'Creditor ₹10,000 paid ₹9,700: Cash −9,700, Creditors −10,000, Capital +300')
    cite('Debtor pays less in full settlement', 'Capital ↓ discount allowed', 'Creditor paid less in full settlement', 'Capital ↑ discount received',
         'Paid creditor ₹19,500 in full settlement of ₹20,000. Capital:', '(b) ↑ ₹500')
    C.append(card('c05-disc', T[3],
        'A debtor or a creditor is settled at less than the full amount. Show the effect.',
        ul('<b>Debtor</b> pays less: Cash ↑ amount received, Debtors ↓ full amount, Capital ↓ <b>discount allowed</b>',
           '<b>Creditor</b> paid less: Cash ↓ amount paid, Creditors ↓ full amount, Capital ↑ discount received'),
        ex(f'Paid a creditor {r0(pd20)} in full settlement of {r0(cr20)}. Effect on capital?',
           [f'Cash −{n0(pd20)} · Creditors −{n0(cr20)}', f'Discount received = {n0(cr20)} − {n0(pd20)} = {n0(dsc)} → Capital +{n0(dsc)}',
            f'Check: −{n0(pd20)} = −{n0(cr20)} + {n0(dsc)} ✔'],
           f'(b) Capital ↑ {r0(dsc)}')))

    cite('Cash drawn: Cash ↓, Capital ↓', 'Goods drawn: Stock ↓ (at cost', 'it is drawings, not an expense',
         'Depreciation / loss by fire / free samples: Asset ↓, Capital ↓',
         'A: Withdrawal of goods by the proprietor reduces both assets and capital. R: Drawings are recorded at cost and reduce the owner\'s claim. Ans: (A)')
    C.append(card('c05-drawings', T[3],
        'How do drawings, depreciation, losses and free samples enter the equation?',
        ul('<b>Cash drawn</b>: Cash ↓, Capital ↓', '<b>Goods drawn</b>: Stock ↓ at <b>cost</b>, Capital ↓',
           '<b>Private expense</b> paid by the business (son\'s school fee): Cash ↓, Capital ↓ as drawings',
           '<b>Depreciation, loss by fire, free samples</b>: Asset ↓, Capital ↓'),
        ex('A: Withdrawal of goods by the proprietor reduces both assets and capital. R: Drawings are recorded at cost and reduce the owner\'s claim. ' + AR,
           ['A is true: stock ↓ and capital ↓', 'R is true and explains A'], '(A)')))

    # ---------------- Illustration 1: Ravi Traders ----------------
    RK = {'Cash': 'A', 'Bank': 'A', 'Stock': 'A', 'Debtors': 'A', 'Furniture': 'A', 'Prepaid Ins.': 'A',
          'Creditors': 'L', 'O/s Salary': 'L', 'Capital': 'C'}
    sp6 = near(20000 * 125 / 100, 25000); loss7 = near(8000 - 6500, 1500); ins10 = near(3600 - 1200, 2400)
    RT = [{'Cash': 300000, 'Capital': 300000},
          {'Cash': -150000, 'Bank': 150000},
          {'Cash': -40000, 'Stock': 100000, 'Creditors': 60000},
          {'Bank': -25000, 'Furniture': 25000},
          {'Stock': -30000, 'Debtors': 42000, 'Capital': 42000 - 30000},
          {'Cash': sp6, 'Stock': -20000, 'Capital': sp6 - 20000},
          {'Cash': 6500, 'Stock': -8000, 'Capital': -loss7},
          {'Cash': -6000, 'Capital': -6000},
          {'O/s Salary': 4000, 'Capital': -4000},
          {'Bank': -3600, 'Prepaid Ins.': 1200, 'Capital': -ins10},
          {'Bank': 30000, 'Debtors': -30000},
          {'Bank': -40000, 'Creditors': -40000},
          {'Cash': -5000, 'Capital': -5000},
          {'Stock': -2000, 'Capital': -2000},
          {'Cash': 1500, 'Capital': 1500}]
    R = run(RK, RT)
    # the Capital column of every "Bal." row the Notes print, and the whole final row
    for (_, b, *_), p in zip(R, (300000, 300000, 300000, 300000, 312000, 317000, 315500, 309500, 305500, 303100, 303100, 303100, 298100, 296100, 297600)):
        near(b['Capital'], p)
    fin = R[-1][1]
    for k, p in {'Cash': 132000, 'Bank': 111400, 'Stock': 40000, 'Debtors': 12000, 'Furniture': 25000, 'Prepaid Ins.': 1200,
                 'Creditors': 20000, 'O/s Salary': 4000, 'Capital': 297600}.items():
        near(fin[k], p)
    RA, RL, RC = near(R[-1][2], 321600), near(R[-1][3], 24000), near(R[-1][4], 297600)
    cite('Commenced business with cash ₹3,00,000', 'Opened a bank account by depositing ₹1,50,000',
         'Purchased goods for ₹1,00,000: ₹40,000 paid in cash, balance on credit from Mohan', 'Bought furniture for ₹25,000 by cheque',
         'Sold goods costing ₹30,000 to Sita for ₹42,000 on credit', 'Sold goods costing ₹20,000 at a profit of 25% on cost for cash',
         'Sold goods costing ₹8,000 for ₹6,500 in cash', 'Paid rent ₹6,000 in cash', 'Salary for the month ₹4,000 is outstanding',
         'Paid insurance premium ₹3,600 by cheque, of which ₹1,200 relates to the next period',
         'Received a cheque of ₹30,000 from Sita and deposited it in bank', 'Paid ₹40,000 to Mohan by cheque',
         'Withdrew cash ₹5,000 for personal use', 'Took goods costing ₹2,000 for personal use', 'Received commission ₹1,500 in cash',
         'Check: Assets ₹3,21,600 = Liabilities ₹24,000 + Capital ₹2,97,600')
    bal_txt = lambda b, ks: ' · '.join(f'{k} {n0(b[k])}' for k in ks if b[k])

    C.append(card('c05-layout', T[4],
        'How do you lay out an accounting-equation answer to earn full marks?',
        ul('Three blocks: <b>Assets</b> (Cash, Bank, Stock, Debtors …) = <b>Liabilities</b> (Creditors, O/s …) + <b>Capital</b>',
           '+ / − for each transaction; a balance row after each one if the question asks for it',
           'Working notes for %, prepaid / advance splits', 'Finish with the <b>A = L + C</b> check in figures (and the Balance Sheet if asked)'),
        ex('Ravi Traders, transactions 1–4: (1) commenced business with cash ₹3,00,000 (2) deposited ₹1,50,000 in a new bank account '
           '(3) bought goods ₹1,00,000: ₹40,000 cash, the rest on credit from Mohan (4) bought furniture ₹25,000 by cheque. Show the equation after each.',
           steps_of(R, RK, 1, 4),
           f'{bal_txt(R[3][1], ("Cash", "Bank", "Stock", "Furniture"))} = Creditors {n0(R[3][1]["Creditors"])} + Capital {n0(R[3][1]["Capital"])}'),
        note='Marks are usually ½ per correct transaction effect.'))
    cite('Marks are usually ½ per correct transaction effect')

    C.append(card('c05-ravi-sales', T[4],
        'Three sales: at a profit on credit, at a % profit on cost for cash, and at a loss. How does each move the equation?',
        ul('Stock ↓ at cost; Debtors or Cash ↑ at sale price', 'Profit → Capital ↑; loss → Capital ↓', '% on cost: SP = cost × (100 + %)/100'),
        ex('Ravi Traders, after (4): (5) sold goods costing ₹30,000 to Sita for ₹42,000 on credit (6) sold goods costing ₹20,000 at 25% profit on cost for cash '
           '(7) sold goods costing ₹8,000 for ₹6,500 cash.',
           [f'(6) SP = 20,000 × 125/100 = {n0(sp6)}; (7) loss = 8,000 − 6,500 = {n0(loss7)}'] + steps_of(R, RK, 5, 7),
           f'Capital {r0(R[6][1]["Capital"])} after (7)')))

    C.append(card('c05-ravi-exp', T[4],
        'Rent paid, salary outstanding, and insurance paid partly for next period: show each in the equation.',
        ul('Expense paid: Cash / Bank ↓, Capital ↓', 'Expense outstanding: Liability ↑, Capital ↓',
           'Part prepaid: Bank ↓ full amount, Prepaid (asset) ↑, Capital ↓ only the part used'),
        ex('Ravi Traders: (8) paid rent ₹6,000 cash (9) salary ₹4,000 outstanding (10) paid insurance ₹3,600 by cheque, ₹1,200 for the next period.',
           [f'(10) expense of the period = 3,600 − 1,200 = {n0(ins10)}'] + steps_of(R, RK, 8, 10),
           f'Capital {r0(R[9][1]["Capital"])} after (10)')))

    C.append(card('c05-ravi-end', T[4],
        'Receipt from a debtor, payment to a creditor, cash and goods drawn, commission received: which change capital?',
        ul('Debtor pays, creditor paid: <b>no</b> change in capital', 'Cash or goods drawn: Capital ↓ (goods at cost)', 'Commission received: Cash ↑, Capital ↑'),
        ex('Ravi Traders: (11) cheque ₹30,000 from Sita banked (12) paid Mohan ₹40,000 by cheque (13) withdrew cash ₹5,000 (14) took goods costing ₹2,000 '
           '(15) received commission ₹1,500 cash.',
           steps_of(R, RK, 11, 15) + [f'Check: {n0(RA)} = {n0(RL)} + {n0(RC)} ✔'],
           f'A {r0(RA)} = L {r0(RL)} + C {r0(RC)}')))

    inc_r = [42000 - 30000, sp6 - 20000, 1500]; exp_r = [loss7, 6000, 4000, ins10]
    np_r = near(sum(inc_r) - sum(exp_r), 4600); draw_r = 5000 + 2000
    near(RC - 300000 + draw_r, 4600)
    cite('Net profit = Incomes (12,000 + 5,000 + 1,500) − Losses/Expenses (1,500 + 6,000 + 4,000 + 2,400) = 18,500 − 13,900 = ₹4,600',
         'Less: Drawings (5,000 + 2,000)')
    C.append(card('c05-ravi-bs', T[4],
        'From the final equation, how do you prepare the <b>Balance Sheet</b> and find the net profit?',
        ul('Assets side = the final asset balances; liabilities side = final liabilities + capital',
           'Capital shown as: opening + net profit − drawings', 'Net profit = incomes − losses / expenses; cross-check: closing − opening capital + drawings'),
        ex('Ravi Traders, 30 April 2026: prepare the Balance Sheet totals and find the net profit.',
           [f'Incomes {" + ".join(n0(x) for x in inc_r)} = {n0(sum(inc_r))}; losses / expenses {" + ".join(n0(x) for x in exp_r)} = {n0(sum(exp_r))}',
            f'Net profit = {n0(sum(inc_r))} − {n0(sum(exp_r))} = {r0(np_r)}',
            f'Capital = 3,00,000 + {n0(np_r)} − drawings {n0(draw_r)} = {n0(RC)}',
            f'Liabilities: creditors {n0(fin["Creditors"])} + O/s salary {n0(fin["O/s Salary"])} + capital {n0(RC)} = {r0(RA)} = assets'],
           f'Net profit {r0(np_r)} · Balance Sheet total {r0(RA)}')))

    # ---------------- Illustration 2: Meena ----------------
    MK = {'Cash': 'A', 'Stock': 'A', 'Debtors': 'A', 'Machinery': 'A', 'Bank Loan': 'L', 'Creditors': 'L', 'O/s Int.': 'L',
          'Rent Adv.': 'L', 'Capital': 'C'}
    sp4 = near(50000 * 120 / 100, 60000); pr5 = near(36000 * 20 / 100, 7200); co5 = near(36000 - pr5, 28800)
    da6 = near(sp4 - 58800, 1200); dr7 = near(60000 - 59000, 1000); re8 = near(12000 - 3000, 9000); lo14 = near(15000 - 13000, 2000)
    MT = [{'Cash': 200000, 'Stock': 80000, 'Machinery': 120000, 'Capital': 400000},
          {'Cash': 100000, 'Bank Loan': 100000},
          {'Stock': 60000, 'Creditors': 60000},
          {'Stock': -50000, 'Debtors': sp4, 'Capital': sp4 - 50000},
          {'Cash': 36000, 'Stock': -co5, 'Capital': pr5},
          {'Cash': 58800, 'Debtors': -sp4, 'Capital': -da6},
          {'Cash': -59000, 'Creditors': -60000, 'Capital': dr7},
          {'Cash': 12000, 'Rent Adv.': 3000, 'Capital': re8},
          {'O/s Int.': 1000, 'Capital': -1000},
          {'Machinery': -2000, 'Capital': -2000},
          {'Stock': -3000, 'Capital': -3000},
          {'Cash': 25000, 'Capital': 25000},
          {'Cash': -21000, 'Bank Loan': -20000, 'O/s Int.': -1000},
          {'Cash': 13000, 'Machinery': -15000, 'Capital': -lo14}]
    M = run(MK, MT)
    mf = M[-1][1]
    for k, p in {'Cash': 364800, 'Stock': 58200, 'Debtors': 0, 'Machinery': 103000, 'Bank Loan': 80000, 'Creditors': 0, 'O/s Int.': 0,
                 'Rent Adv.': 3000, 'Capital': 443000}.items():
        near(mf[k], p)
    MA, ML, MC = near(M[-1][2], 526000), near(M[-1][3], 83000), near(M[-1][4], 443000)
    cite('Started business with cash ₹2,00,000, goods ₹80,000 and machinery ₹1,20,000', 'Took a loan of ₹1,00,000 from the bank (received in cash)',
         'Purchased goods from Arun on credit ₹60,000', 'Sold goods costing ₹50,000 to Bharat at a profit of 20% on cost, on credit',
         'Sold goods for cash ₹36,000 at a profit of 20% on sale', 'Bharat paid ₹58,800 in full settlement of his account', 'Paid Arun ₹59,000 in full settlement',
         'Received rent ₹12,000, of which ₹3,000 is for the next month', 'Interest on loan ₹1,000 due but not paid', 'Charged depreciation ₹2,000 on machinery',
         'Distributed goods costing ₹3,000 as free samples', 'Introduced additional capital ₹25,000 in cash',
         'Paid loan instalment ₹20,000 along with outstanding interest ₹1,000', 'Sold machinery of book value ₹15,000 for ₹13,000 cash')

    C.append(card('c05-meena-start', T[5],
        'The owner starts with cash, goods and machinery; then % profit on cost and % profit on sale. How do you handle them?',
        ul('Capital = <b>everything</b> the owner brings in (cash + goods + machinery)', '% on cost → SP = cost × (100 + %)/100',
           '% on sale → profit = SP × %/100; cost = SP − profit'),
        ex('Meena: (1) started with cash ₹2,00,000, goods ₹80,000, machinery ₹1,20,000 (2) bank loan ₹1,00,000 in cash (3) goods from Arun on credit ₹60,000 '
           '(4) goods costing ₹50,000 sold to Bharat at 20% profit on cost, on credit (5) goods sold for cash ₹36,000 at 20% profit on sale.',
           [f'(4) SP = 50,000 × 120/100 = {n0(sp4)} · (5) profit = 36,000 × 20/100 = {n0(pr5)}, cost {n0(co5)}'] + steps_of(M, MK, 1, 5),
           f'A {r0(M[4][2])} = L {r0(M[4][3])} + C {r0(M[4][4])}')))

    C.append(card('c05-meena-mid', T[5],
        'Settlements with discount, rent partly in advance, interest due: show the effect on the equation.',
        ul('Debtor settles for less: Debtors ↓ full, Cash ↑ received, Capital ↓ discount allowed', 'Creditor settled for less: Capital ↑ discount received',
           'Rent with an advance part: Capital ↑ only the earned part; advance = liability', 'Interest due, unpaid: Liability ↑, Capital ↓'),
        ex('Meena: (6) Bharat paid ₹58,800 in full settlement of ₹60,000 (7) paid Arun ₹59,000 in full settlement of ₹60,000 '
           '(8) received rent ₹12,000, ₹3,000 for next month (9) interest on loan ₹1,000 due, not paid.',
           [f'Discount allowed {n0(da6)} · discount received {n0(dr7)} · rent earned {n0(re8)}'] + steps_of(M, MK, 6, 9),
           f'A {r0(M[8][2])} = L {r0(M[8][3])} + C {r0(M[8][4])}')))

    C.append(card('c05-meena-end', T[5],
        'Depreciation, free samples, additional capital, loan repaid with interest due, an asset sold at a loss: which change capital?',
        ul('Depreciation, free samples (at cost): Asset ↓, Capital ↓', 'Additional capital: Cash ↑, Capital ↑',
           'Paying the loan and the interest already due: Cash ↓, liabilities ↓, <b>no</b> capital change', 'Asset sold below book value: Capital ↓ by the loss'),
        ex('Meena: (10) depreciation ₹2,000 on machinery (11) goods costing ₹3,000 given as free samples (12) additional capital ₹25,000 cash '
           '(13) paid loan instalment ₹20,000 with outstanding interest ₹1,000 (14) sold machinery of book value ₹15,000 for ₹13,000.',
           [f'(14) loss = 15,000 − 13,000 = {n0(lo14)}'] + steps_of(M, MK, 10, 14) + [f'Check: {n0(MA)} = {n0(ML)} + {n0(MC)} ✔'],
           f'A {r0(MA)} = L {r0(ML)} + C {r0(MC)}')))

    inc_m = [sp4 - 50000, pr5, dr7, re8]; exp_m = [da6, 1000, 2000, 3000, lo14]
    np_m = near(sum(inc_m) - sum(exp_m), 18000)
    near(400000 + 25000 + np_m, MC)
    cite('Net profit = (10,000 + 7,200 + 1,000 + 9,000) − (1,200 + 1,000 + 2,000 + 3,000 + 2,000) = 27,200 − 9,200 = ₹18,000',
         'Debtors and creditors are fully settled (nil)')
    C.append(card('c05-meena-bs', T[5],
        'Meena\'s final equation: find the net profit and the Balance Sheet total.',
        ul('Net profit = gains (profits on sale, discount received, rent earned) − losses (discount allowed, interest, depreciation, samples, loss on sale)',
           'Capital = opening + additional + net profit', 'Settled debtors and creditors are nil'),
        ex('From Meena\'s 14 transactions, find the net profit and the Balance Sheet total at 31 May 2026.',
           [f'Gains {" + ".join(n0(x) for x in inc_m)} = {n0(sum(inc_m))}', f'Losses {" + ".join(n0(x) for x in exp_m)} = {n0(sum(exp_m))}',
            f'Net profit = {n0(sum(inc_m))} − {n0(sum(exp_m))} = {r0(np_m)}',
            f'Capital = 4,00,000 + 25,000 + {n0(np_m)} = {n0(MC)}; loan {n0(mf["Bank Loan"])} + rent advance {n0(mf["Rent Adv."])} + {n0(MC)} = {r0(MA)}'],
           f'Net profit {r0(np_m)} · total {r0(MA)}')))

    # ---------------- Missing values ----------------
    a_ = near(500000 - 120000, 380000); b_ = near(75000 + 225000, 300000); c_ = near(450000 + 80000 + 70000, 600000)
    d_ = near((300000 + 140000) - (100000 + 60000), 280000); e_ = near(360000 - 240000, 120000)
    cite('Assets ₹5,00,000; Liabilities ₹1,20,000', 'Liabilities ₹75,000; Capital ₹2,25,000', 'Capital ₹4,50,000; Creditors ₹80,000; Bank loan ₹70,000',
         'Non-current assets ₹3,00,000; current assets ₹1,40,000; non-current liabilities ₹1,00,000; current liabilities ₹60,000',
         'Total assets ₹3,60,000; Capital ₹2,40,000', 'Capital ₹2,80,000', 'Liabilities ₹1,20,000')
    C.append(card('c05-miss', T[6],
        'Find the missing value: which form of the equation do you use?',
        ul('Capital missing → <b>C = A − L</b>', 'Assets missing → <b>A = L + C</b>', 'Liabilities missing → <b>L = A − C</b>',
           'Add up all assets (non-current + current) and all liabilities first'),
        ex('(a) A ₹5,00,000, L ₹1,20,000 → C? (b) L ₹75,000, C ₹2,25,000 → A? (c) C ₹4,50,000, creditors ₹80,000, bank loan ₹70,000 → A? '
           '(d) non-current assets ₹3,00,000, current assets ₹1,40,000, non-current liabilities ₹1,00,000, current liabilities ₹60,000 → C? (e) A ₹3,60,000, C ₹2,40,000 → L?',
           [f'(a) 5,00,000 − 1,20,000 = {n0(a_)}', f'(b) 75,000 + 2,25,000 = {n0(b_)}', f'(c) 4,50,000 + 80,000 + 70,000 = {n0(c_)}',
            f'(d) 4,40,000 − 1,60,000 = {n0(d_)}', f'(e) 3,60,000 − 2,40,000 = {n0(e_)}'],
           f'(a) C {r0(a_)} (b) A {r0(b_)} (c) A {r0(c_)} (d) C {r0(d_)} (e) L {r0(e_)}')))

    ccA = near(410000 - 90000, 320000); pA = near(ccA - 200000 - 50000 + 30000, 100000)
    cite('Ajay started business on 1 April 2026 with capital ₹2,00,000', 'introduced further capital ₹50,000 and withdrew ₹30,000',
         'his assets were ₹4,10,000 and liabilities ₹90,000', 'Profit = Closing capital − Opening capital − Additional capital + Drawings')
    C.append(card('c05-profit', T[6],
        'How do you find the <b>profit</b> of a year from opening and closing capital?',
        '<div class="lt">Profit = Closing capital − Opening capital − Additional capital + <b>Drawings</b></div>',
        ex('Ajay started on 1 April 2026 with capital ₹2,00,000; during the year he added ₹50,000 and withdrew ₹30,000. On 31 March 2027 assets ₹4,10,000, liabilities ₹90,000. Find the profit.',
           [f'Closing capital = A − L = 4,10,000 − 90,000 = {n0(ccA)}', f'Profit = {n0(ccA)} − 2,00,000 − 50,000 + 30,000 = {r0(pA)}'],
           r0(pA)),
        note='Additional capital is taken off (it is not profit); drawings are added back (profit was taken out).'))

    h.cite(K, 'OC 2,00,000; Addl 50,000; Drawings 30,000; CC 3,20,000 → Profit 1,00,000')
    ocB = near(400000 - 150000, 250000); ccB = near(ocB + 15000 + 60000 - 25000, 300000); caB = near(110000 + ccB, 410000)
    cite('At the beginning of the year a firm had assets ₹4,00,000 and liabilities ₹1,50,000', 'earned profit ₹60,000; the owner withdrew ₹25,000 and brought in additional capital ₹15,000',
         'Liabilities at the end were ₹1,10,000', 'Closing assets = L + C = 1,10,000 + 3,00,000 = ₹4,10,000')
    C.append(card('c05-closeassets', T[6],
        'Find <b>closing assets</b> from opening assets and liabilities, profit, drawings and additional capital: in which order?',
        ul('1. Opening capital = opening A − opening L', '2. Closing capital = opening + additional + profit − drawings', '3. Closing assets = closing L + closing C'),
        ex('Opening assets ₹4,00,000, liabilities ₹1,50,000. Profit ₹60,000; drawings ₹25,000; additional capital ₹15,000. Closing liabilities ₹1,10,000. Find closing assets.',
           [f'Opening capital = 4,00,000 − 1,50,000 = {n0(ocB)}', f'Closing capital = {n0(ocB)} + 15,000 + 60,000 − 25,000 = {n0(ccB)}',
            f'Closing assets = 1,10,000 + {n0(ccB)} = {r0(caB)}'],
           r0(caB))))

    cite('Cash −10,000; Creditors −10,000', 'Paid ₹10,000 to a creditor in cash', 'Stock −5,000; Debtors +6,500; Capital +1,500',
         'Sold goods costing ₹5,000 for ₹6,500 on credit', 'Outstanding Rent +2,000; Capital −2,000', 'Rent ₹2,000 due but not paid',
         'Creditors −8,000; Bills Payable +8,000', 'Accepted a bill drawn by a creditor', 'Cash +4,000; Capital +4,000')
    C.append(card('c05-reverse', T[6],
        'Reverse question: the change in the equation is given. How do you name the transaction?',
        ul('Read which <b>sides</b> move (A, L, C) and in which direction', 'Match it to one of the nine effects',
           'Capital ↑ with cash ↑ → income received <i>or</i> additional capital; capital ↓ with cash ↓ → expense <i>or</i> drawings'),
        ex('State a possible transaction: (i) Cash −10,000; Creditors −10,000 (ii) Stock −5,000; Debtors +6,500; Capital +1,500 (iii) Outstanding Rent +2,000; Capital −2,000 (iv) Creditors −8,000; Bills Payable +8,000.',
           ['(i) A↓ L↓ → paid a creditor', '(ii) stock at cost out, debtor at sale price in, profit 1,500 → credit sale',
            '(iii) L↑ C↓ → rent due, not paid', '(iv) one liability for another → bill accepted'],
           '(i) paid creditor ₹10,000 (ii) goods costing ₹5,000 sold on credit for ₹6,500 (iii) rent ₹2,000 outstanding (iv) accepted a bill drawn by a creditor')))

    bal = {'Cash': 30000, 'Debtors': 45000, 'Stock': 60000, 'Furniture': 25000}
    lia = {'Creditors': 35000, 'Bank overdraft': 15000, 'Outstanding wages': 5000}
    tA = near(sum(bal.values()), 160000); tL = near(sum(lia.values()), 55000); cap = near(tA - tL, 105000)
    cite('Cash ₹30,000; Debtors ₹45,000; Stock ₹60,000; Furniture ₹25,000; Creditors ₹35,000; Bank overdraft ₹15,000; Outstanding wages ₹5,000',
         'Capital = 1,60,000 − 55,000 = ₹1,05,000', 'Bank overdraft is a liability, not an asset',
         'Assets ₹2,50,000; capital ₹1,80,000. Liabilities are:', '(b) ₹70,000')
    C.append(card('c05-balances', T[6],
        'Given a list of balances, how do you write the equation and find capital?',
        ul('Sort each balance into <b>assets</b> or <b>liabilities</b> (overdraft, outstanding items → liabilities)', 'Capital = total assets − total liabilities',
           'Write the check: A = L + C in figures'),
        ex('Cash ₹30,000; Debtors ₹45,000; Stock ₹60,000; Furniture ₹25,000; Creditors ₹35,000; Bank overdraft ₹15,000; Outstanding wages ₹5,000. Find capital.',
           [f'Assets = {" + ".join(n0(v) for v in bal.values())} = {n0(tA)}', f'Liabilities = {" + ".join(n0(v) for v in lia.values())} = {n0(tL)}',
            f'Capital = {n0(tA)} − {n0(tL)} = {n0(cap)} → {n0(tA)} = {n0(tL)} + {n0(cap)} ✔'],
           r0(cap)),
        note='MCQ: assets ₹2,50,000, capital ₹1,80,000 → liabilities ₹70,000 (L = A − C).'))
    near(250000 - 180000, 70000)

    # ---------------- 🪤 trap cards ----------------
    cite('Goods withdrawn, distributed as free samples or lost are recorded at cost', 'never at sale price')
    C.append(trap('t05-goods', T[3],
        work('Ravi took goods costing ₹2,000 (sale price ₹2,500) for personal use. Show the effect.',
             ['Goods leave at their sale value', 'Stock −2,500', 'Capital −2,500']),
        'Goods withdrawn, given as samples or lost are taken at COST, never at sale price.',
        'Stock <b>−2,000</b> = Capital <b>−2,000</b> (drawings at cost).'))

    cite('"Purchased goods for ₹50,000" increases Stock (asset) — purchases are not deducted from capital in equation questions')
    C.append(trap('t05-purchase', T[2],
        work('Purchased goods for ₹50,000 in cash. Show the effect.',
             ['Purchases are an expense', 'Cash −50,000', 'Capital −50,000']),
        'In the equation, goods bought are an asset (stock); purchases are not deducted from capital.',
        'Stock <b>+50,000</b>, Cash <b>−50,000</b>: one asset for another, capital unchanged.'))

    cite('Payment of an outstanding expense later does not reduce capital again')
    C.append(trap('t05-ospaid', T[3],
        work('Salary ₹4,000 outstanding last month is now paid in cash. Show the effect.',
             ['Salary is an expense', 'Cash −4,000', 'Capital −4,000']),
        'Capital was already reduced when the salary became outstanding; paying it only clears the liability.',
        'Cash <b>−4,000</b> = O/s Salary <b>−4,000</b> (A↓ L↓); capital unchanged.'))

    wA = tA + lia['Bank overdraft']; wL = tL - lia['Bank overdraft']; wC = wA - wL
    C.append(trap('t05-overdraft', T[6],
        work('Cash ₹30,000; Debtors ₹45,000; Stock ₹60,000; Furniture ₹25,000; Creditors ₹35,000; Bank overdraft ₹15,000; Outstanding wages ₹5,000. Find capital.',
             [f'Assets = 30,000 + 45,000 + 60,000 + 25,000 + 15,000 (bank) = {n0(wA)}', f'Liabilities = 35,000 + 5,000 = {n0(wL)}',
              f'Capital = {n0(wA)} − {n0(wL)} = {r0(wC)}']),
        'A bank overdraft is money owed to the bank: a liability, not an asset.',
        f'Assets {n0(tA)}; liabilities {n0(tL)}; capital = <b>{r0(cap)}</b>.'))

    cite('Kavya, a home-baker, says: "I bought an oven for ₹40,000 on credit, so my capital has gone down by ₹40,000."',
         'Oven (asset) ↑ ₹40,000 and Creditors (liability) ↑ ₹40,000; capital is unchanged')
    C.append(trap('t05-oven', T[2],
        work('Kavya, a home-baker: "I bought an oven for ₹40,000 on credit." Show the effect.',
             ['She now owes ₹40,000', 'Creditors +40,000', 'So her capital goes down by 40,000']),
        'The oven is a new asset worth the same amount: A↑ L↑, so capital does not change.',
        'Oven <b>+40,000</b> = Creditors <b>+40,000</b> + Capital 0. Capital falls only through expenses, losses or drawings.'))

    wc15 = sp15 * 100 / 125
    C.append(trap('t05-onsale', T[3],
        work(f'Goods sold for {r0(sp15)} at 25% profit on sale. Find the cost.',
             [f'Cost = {n0(sp15)} × 100/125', f'= {r0(wc15)}']),
        '"On sale" means the profit is 25% of the SALE price; × 100/125 is the rule for profit on cost.',
        f'Profit = {n0(sp15)} × 25/100 = {n0(pr15)}; cost = <b>{r0(co15)}</b>.'))

    return C
