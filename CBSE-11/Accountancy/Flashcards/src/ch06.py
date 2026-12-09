"""Ch 6 Accounting Procedures: Rules of Debit and Credit: revision cards. Every rule, class and answer on a card is tied to the
verified Notes (Accountancy/src/frag/ch06_detail.html, ch06_cheat.html) with h.cite(...); every amount (the Cash Account of
Harsh, Usha Ltd.'s balance, the discount received) is computed here and tied to the figure the Notes print with h.near(...).
Journal entries are drawn with h.je(...), which checks that debits equal credits."""

CH = 6
TITLE = 'Accounting Procedures: Rules of Debit and Credit'
UNIT = '2'
TOPICS = [
    ('Account, debit and credit', '1-account-debit-and-credit'),
    ('Modern approach: DEAD CLIC', '3-accounting-equation-modern-approach'),
    ('Special accounts (modern)', 'special-accounts-under-the-modern-approach'),
    ('Traditional approach: golden rules', '4-traditional-approach-personal-real-nominal'),
    ('Classifying accounts', '5-classification-exercise-both-approaches'),
    ('Applying both approaches', '6-worked-analysis-applying-both-approaches'),
    ('Modern vs traditional', '7-modern-vs-traditional-approach'),
]

GAPS = {
    'c06-dead': '<b>Drawings</b>',
    'c06-golden': 'Dr the <b>receiver</b>',
    'c06-personal': '<b>Representative</b>',
    'c06-real': '<b>Intangible</b>',
    'c06-special': '<b>Sales Return</b> → Dr',
    'c06-bank': '<b>Personal (artificial)</b>',
}

AR = '(A) both true, R explains A · (B) both true, R does not explain A · (C) A true, R false · (D) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows):
    """a short comparison table (fits a 390 px phone)"""
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def tacc(h, name, dr, cr, bd='Balance b/d'):
    """a two-sided account as a 4-column table; the balance c/d is COMPUTED; returns (html, balance, side)"""
    a = lambda x: f'<td style="text-align:right">{h.num(x, 0)}</td>'
    td, tc = sum(x for _, x in dr), sum(x for _, x in cr)
    bal = abs(td - tc)
    side = 'Dr' if td > tc else 'Cr'
    dr, cr = list(dr), list(cr)
    if td > tc: cr.append(('By Balance c/d', bal))
    elif tc > td: dr.append(('To Balance c/d', bal))
    tot = max(td, tc)
    n = max(len(dr), len(cr))
    dr += [('', None)] * (n - len(dr)); cr += [('', None)] * (n - len(cr))
    cell = lambda p, x: f'<td>{p}</td>' + (a(x) if x is not None else '<td></td>')
    rows = ''.join('<tr>' + cell(*d) + cell(*c) + '</tr>' for d, c in zip(dr, cr))
    rows += f'<tr><td></td>{a(tot)}<td></td>{a(tot)}</tr>'
    rows += (f'<tr><td>To {bd}</td>{a(bal)}<td></td><td></td></tr>' if side == 'Dr' else f'<tr><td></td><td></td><td>By {bd}</td>{a(bal)}</tr>')
    html = (f'<table class="cmp"><tr><th colspan="4" style="text-align:center">Dr. &nbsp; {name} &nbsp; Cr.</th></tr>'
            f'<tr><th>Particulars</th><th>₹</th><th>Particulars</th><th>₹</th></tr>{rows}</table>')
    return html, bal, side


def cards(h):
    card, ex, trap, work, je, num = h.card, h.ex, h.trap, h.work, h.je, h.num
    N, S = 'ch06_detail', 'ch06_cheat'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Account, debit and credit ----------------
    cite('summarised record of all transactions relating to a particular item', 'T-account', 'left-hand side', 'right-hand side',
         'debere', 'credere', 'An increase in liability is recorded on the: (a) debit side (b) credit side', 'Ans: (b)')
    C.append(card('c06-account', T[0],
        'What is an <b>account</b>? What do <b>debit</b> and <b>credit</b> mean?',
        '<div class="lt"><b>Account</b> = a summarised record of all transactions of one item (person, asset, liability, capital, '
        'expense or revenue) over a period. It is kept in the <b>ledger</b>; simplest form = the <b>T-account</b>.</div>' +
        ul('<b>Debit (Dr.)</b> = the <b>left</b> side (Latin <i>debere</i>)', '<b>Credit (Cr.)</b> = the <b>right</b> side (Latin <i>credere</i>)',
           'Every transaction: total Dr = total Cr (<b>double entry</b>, dual aspect)'),
        ex('An increase in liability is recorded on the: (a) debit side (b) credit side (c) either side (d) not recorded.',
           ['Liabilities sit on the right of A = L + C', 'So a liability increases on the right = credit side'],
           '(b) credit side'),
        trap='Debit and credit do not mean "good/bad" or "increase/decrease" by themselves: the effect depends on the type of account.'))

    # Harsh's Cash Account: receipts on the left, payments on the right; balance computed and tied to the Notes (54,500)
    cash_dr = [('To Capital A/c', 100000), ('To Commission A/c', 2000)]
    cash_cr = [('By Rent A/c', 5000), ('By Bank A/c', 10000), ('By Drawings A/c', 3000), ('By Ravi', 29500)]
    tbl, bal, side = tacc(h, 'Cash Account', cash_dr, cash_cr)
    h.near(bal, 54500); h.near(sum(x for _, x in cash_dr), 102000)
    assert side == 'Dr'
    cite('Debit side bigger → debit balance', 'credit side bigger → credit balance', 'By Balance c/d', '54,500', '1,02,000')
    C.append(card('c06-balance', T[0],
        'What is the <b>balance</b> of an account? When is it a debit balance and when a credit balance?',
        '<div class="lt"><b>Balance</b> = the difference between the two sides.</div>' +
        ul('Debit side bigger → <b>debit balance</b> (written "By Balance c/d" on the credit side to make totals equal)',
           'Credit side bigger → <b>credit balance</b> ("To Balance c/d" on the debit side)',
           'Next period it comes back on its own side as <b>Balance b/d</b>'),
        ex('Harsh\'s cash: received ₹1,00,000 capital and ₹2,000 commission; paid rent ₹5,000, deposited ₹10,000 in bank, drew ₹3,000, paid Ravi ₹29,500. Balance the Cash Account.',
           [f'Dr side (receipts) = 1,00,000 + 2,000 = ₹{num(sum(x for _, x in cash_dr), 0)}',
            f'Cr side (payments) = 5,000 + 10,000 + 3,000 + 29,500 = ₹{num(sum(x for _, x in cash_cr), 0)}',
            f'Difference = ₹{num(bal, 0)}; the debit side is bigger'],
           f'Debit balance ₹{num(bal, 0)} (By Balance c/d, then To Balance b/d)'),
        note='Cash, an asset, can only have a debit balance: you cannot pay out more cash than you have.',
        fig=''))
    C[-1]['a'] += tbl

    # ---------------- Modern approach ----------------
    rows = [('Assets', 'Dr', 'Cr', 'Dr'), ('Expenses / Losses', 'Dr', 'Cr', 'Dr'), ('<b>Drawings</b>', 'Dr', 'Cr', 'Dr'),
            ('Liabilities', 'Cr', 'Dr', 'Cr'), ('Capital', 'Cr', 'Dr', 'Cr'), ('Revenues / Gains', 'Cr', 'Dr', 'Cr')]
    cite('DEAD CLIC', 'Debit ↑ Expenses, Assets, Drawings; Credit ↑ Liabilities, Income, Capital',
         'Which account normally has a credit balance? (a) Drawings (b) Discount allowed (c) Capital (d) Furniture. Ans: (c)')
    h.cite(S, 'Expenses/Losses', 'Revenues/Gains')
    C.append(card('c06-dead', T[1],
        'Modern (accounting-equation) approach: for each of the <b>five types</b> (and drawings), which side records an increase, a decrease, and the normal balance?',
        cmp(['Account', 'Increase', 'Decrease', 'Balance'], rows) +
        mn('"DEAD CLIC": <b>D</b>ebit ↑ <b>E</b>xpenses, <b>A</b>ssets, <b>D</b>rawings · <b>C</b>redit ↑ <b>L</b>iabilities, <b>I</b>ncome, <b>C</b>apital'),
        ex('Which account normally has a credit balance? (a) Drawings (b) Discount allowed (c) Capital (d) Furniture.',
           ['Drawings, discount allowed (expense) and furniture (asset) are DEAD: debit balances',
            'Capital is CLIC: it increases on the credit side'],
           '(c) Capital'),
        note='A decrease always goes to the opposite side of an increase.',
        fig=h.fig(N, 0, 'Decrease = opposite side')))

    cite('assets are on the left (debit side), liabilities and capital on the right (credit side)',
         'Revenues increase capital (so behave like capital — credit), expenses decrease capital (so behave opposite — debit)',
         'Drawings Account is debited when the owner withdraws cash', 'Drawings reduce capital and a decrease in capital is debited. Ans: (A)')
    C.append(card('c06-why', T[1],
        'Why do assets and expenses increase on the <b>debit</b> side, but capital and revenue on the <b>credit</b> side?',
        ul('From <b>A = L + C</b>: assets are on the left (debit), liabilities and capital on the right (credit)',
           '<b>Revenues</b> increase capital → behave like capital → <b>credit</b>',
           '<b>Expenses</b> decrease capital → behave the opposite way → <b>debit</b>',
           '<b>Drawings</b> reduce capital → <b>debit</b> (a contra-capital account)'),
        ex('A: Drawings Account is debited when the owner withdraws cash. R: Drawings reduce capital and a decrease in capital is debited. ' + AR,
           ['A is true: Drawings A/c Dr, Cash A/c Cr', 'R is true: capital is CLIC, so its decrease goes to the debit side',
            'R is exactly why drawings are debited'],
           '(A)')))

    rent = 5000
    cite('Identify the two (or more) accounts affected', 'Classify each into one of the five types (A, L, C, R, E)',
         'Decide increase or decrease', 'Paid rent ₹5,000')
    C.append(card('c06-3step', T[1],
        'What are the <b>three steps</b> to decide the debit and credit under the modern approach?',
        '<ol class="ls"><li><b>Identify</b> the two (or more) accounts affected</li>'
        '<li><b>Classify</b> each: Asset, Liability, Capital, Revenue or Expense</li>'
        '<li>Decide <b>increase or decrease</b>, then apply DEAD CLIC (A, E ↑ Dr; L, C, R ↑ Cr)</li></ol>' +
        je([('Rent A/c', rent)], [('Cash A/c', rent)], 'Being rent paid'),
        ex('Harsh paid rent ₹5,000 in cash. Which account is debited and which credited?',
           ['Accounts: Rent and Cash', 'Rent = expense, it increases → Dr', 'Cash = asset, it decreases → Cr'],
           f'Rent A/c Dr ₹{num(rent, 0)}; Cash A/c Cr ₹{num(rent, 0)}')))

    # ---------------- Special accounts (modern) ----------------
    cite('Purchases Return reduces purchases (expense ↓) → credited', 'Sales Return reduces sales (revenue ↓) → debited',
         'Discount allowed = expense (Dr); discount received = gain (Cr)',
         'Input GST (CGST/SGST/IGST paid on purchases) = asset (Dr)', 'Output GST collected on sales = liability (Cr)',
         'A decrease in expense is: (a) debited (b) credited', 'Ans: (b)', 'Debit or credit: Sales Return increases?', 'Debit (reduces revenue)')
    C.append(card('c06-special', T[2],
        'Modern approach: how are <b>Purchases, Sales, their Returns, Discounts and GST</b> treated?',
        ul('<b>Purchases</b> = expense → Dr · <b>Sales</b> = revenue → Cr',
           '<b>Purchases Return</b> (expense ↓) → Cr · <b>Sales Return</b> → Dr (revenue ↓)',
           '<b>Discount allowed</b> = expense (Dr) · <b>discount received</b> = gain (Cr)',
           '<b>Input GST</b> (paid on purchases) = asset (Dr) · <b>Output GST</b> (collected on sales) = liability (Cr)'),
        ex('A decrease in expense is: (a) debited (b) credited (c) ignored (d) added to capital directly.',
           ['An expense increases on the debit side', 'Its decrease goes to the opposite side'],
           '(b) credited'),
        trap='A purchases return is a decrease in an expense, so it is credited, not debited.'))

    cite('Outstanding expense / Income received in advance = liabilities (Cr when created)',
         'Prepaid expense / Accrued income = assets (Dr when created)', 'Normal balance of Discount Received A/c?')
    C.append(card('c06-adj', T[2],
        'Modern approach: what type is each of <b>outstanding expense, income received in advance, prepaid expense, accrued income</b>?',
        cmp(['Item', 'Type', 'When created'],
            [('Outstanding expense', 'Liability', 'Cr'), ('Income recd. in advance', 'Liability', 'Cr'),
             ('Prepaid expense', 'Asset', 'Dr'), ('Accrued income', 'Asset', 'Dr')]) +
        mn('"Owed by us = liability; owed to us or paid ahead = asset"'),
        ex('Salary of ₹4,000 is outstanding at the year end. Which account is debited and which credited?',
           ['Salary (expense) ↑ → Dr', 'Outstanding Salary (liability) ↑ → Cr'],
           'Salary A/c Dr ₹4,000; Outstanding Salary A/c Cr ₹4,000'),
        note='Self-test: the normal balance of Discount Received A/c is credit (a gain).'))
    C[-1]['a'] += je([('Salary A/c', 4000)], [('Outstanding Salary A/c', 4000)], 'Being salary outstanding')

    fire = 6000
    h.cite(S, 'Loss by Fire Dr, Purchases Cr'); cite('Goods costing ₹6,000 destroyed by fire', 'Loss ↑ → Dr', 'Expense ↓ → Cr', 'Nominal, loss → Dr',
         'Real (goods), goes out → Cr')
    C.append(card('c06-fire', T[2],
        'Goods costing ₹6,000 are destroyed by fire. Give the entry and the reason under <b>both</b> approaches.',
        je([('Loss by Fire A/c', fire)], [('Purchases A/c', fire)], 'Being goods destroyed by fire') +
        ul('<b>Modern</b>: loss ↑ → Dr · purchases (expense) ↓ → Cr',
           '<b>Traditional</b>: nominal, a loss → Dr · real (goods), goes out → Cr'),
        ex('Why is Purchases A/c (and not Sales A/c or Stock A/c) credited when goods are lost by fire?',
           ['The goods were bought, not sold, so no sale happened', 'Their cost must be taken out of purchases (expense ↓)'],
           'Purchases A/c is credited with the cost; Loss by Fire A/c is debited'),
        trap='Never credit Sales for goods lost: the goods were not sold.'))

    # ---------------- Traditional approach ----------------
    cite('Debit the Receiver, Credit the Giver', 'Debit what comes in, Credit what goes out', 'Debit all expenses & losses, Credit all incomes & gains',
         'Tanvi paid ₹12,000 to her landlord for shop rent through Google Pay', 'personal (artificial)')
    C.append(card('c06-golden', T[3],
        'State the three <b>golden rules</b> of the traditional approach.',
        cmp(['Type', 'Debit', 'Credit'],
            [('<b>Personal</b>', 'Dr the <b>receiver</b>', 'Cr the giver'),
             ('<b>Real</b>', 'Dr what comes in', 'Cr what goes out'),
             ('<b>Nominal</b>', 'Dr all expenses &amp; losses', 'Cr all incomes &amp; gains')]),
        ex('Tanvi paid ₹12,000 shop rent through Google Pay from the business bank account. Apply the golden rules.',
           ['Rent A/c: nominal, an expense → Dr', 'Bank A/c: personal (artificial); the bank gives the money → Cr the giver'],
           'Rent A/c Dr ₹12,000; Bank A/c Cr ₹12,000'),
        note='Exam tip: write the rule in words beside each account, e.g. "Rent A/c — Nominal — Debit all expenses and losses".'))

    cite('natural', 'artificial/legal', 'representative', 'Outstanding Salary A/c represents employees to be paid',
         'Outstanding Wages Account is a: (a) Nominal A/c (b) Real A/c (c) Representative Personal A/c', 'Ans: (c)')
    C.append(card('c06-personal', T[3],
        'What is a <b>personal account</b>? Name its three kinds with examples.',
        ul('<b>Natural</b>: human beings: Ram, Sita; also Capital, Drawings',
           '<b>Artificial</b> (legal): firms, companies, banks, clubs, government, schools',
           '<b>Representative</b>: stands for a person or group: outstanding / prepaid expense, accrued / advance income') +
        '<div class="lt"><b>Rule</b>: Debit the Receiver, Credit the Giver.</div>',
        ex('Outstanding Wages Account is a: (a) Nominal A/c (b) Real A/c (c) Representative Personal A/c (d) Natural Personal A/c.',
           ['It represents the workers who are still to be paid', 'Wages A/c is nominal, but Outstanding Wages A/c stands for persons'],
           '(c) Representative Personal A/c')))

    cite('tangible', 'intangible', 'goodwill, patents, copyrights, trademarks', 'Goodwill Account is a: (a) Personal (b) Intangible Real', 'Ans: (b)')
    C.append(card('c06-real', T[3],
        'What is a <b>real account</b>? Name its two kinds with examples.',
        ul('<b>Tangible</b>: can be touched: cash, stock/goods, furniture, machinery, building, land',
           '<b>Intangible</b>: cannot be touched: goodwill, patents, copyrights, trademarks') +
        '<div class="lt"><b>Rule</b>: Debit what comes in, Credit what goes out.</div>',
        ex('Goodwill Account is a: (a) Personal (b) Intangible Real (c) Nominal (d) Tangible Real.',
           ['Goodwill is an asset (a possession) → real', 'It cannot be touched → intangible'],
           '(b) Intangible Real')))

    cite('They exist only in name; closed to the Trading/P&L Account at year-end (temporary accounts)',
         'Nominal accounts are closed at the end of the year', 'They are transferred to the Trading and Profit & Loss Account. Ans: (A)')
    C.append(card('c06-nominal', T[3],
        'What is a <b>nominal account</b>? Give its rule and examples.',
        '<div class="lt"><b>Nominal</b> = accounts of expenses, losses, incomes and gains. They exist only in name and are closed to the '
        'Trading / P&amp;L Account at the year end (<b>temporary</b> accounts).</div>' +
        ul('<b>Examples</b>: salary, rent, wages, depreciation, bad debts, loss by fire, commission, interest, discount',
           '<b>Rule</b>: Debit all expenses &amp; losses, Credit all incomes &amp; gains'),
        ex('A: Nominal accounts are closed at the end of the year. R: They are transferred to the Trading and Profit &amp; Loss Account. ' + AR,
           ['A is true: they do not carry a balance forward', 'R is true and is the reason they close'],
           '(A)')))

    cite('Classify "Commission received in advance" both ways', 'Liability; representative personal')
    h.cite(S, 'Person / firm / bank or represents one?', 'Asset / property?')
    C.append(card('c06-decide', T[3],
        'Traditional approach: in what <b>order</b> do you test an account to find its type?',
        '<ol class="ls"><li>A person, firm, bank, or <b>represents</b> one (O/s, prepaid, capital)? → <b>Personal</b></li>'
        '<li>If not: an asset, property or possession? → <b>Real</b></li>'
        '<li>If not: an expense, loss, income or gain → <b>Nominal</b></li></ol>',
        ex('Classify "Commission received in advance" under both approaches.',
           ['It is income not yet earned: the business owes the service → a liability (modern)',
            'It stands for the persons who paid in advance → representative personal (traditional)'],
           'Modern: liability · Traditional: representative personal'),
        fig=h.fig(N, 2, 'one account must be debited')))

    # ---------------- Classifying accounts ----------------
    cite('Bank A/c is a Personal (artificial) account under the traditional approach — not Real',
         'Under the traditional approach, Bank Account is: (a) Real (b) Nominal (c) Personal (d) Asset. Ans: (c)', 'Bank Overdraft')
    C.append(card('c06-bank', T[4],
        'Classify <b>Bank A/c</b> and <b>Bank Overdraft</b> under both approaches.',
        cmp(['Account', 'Modern', 'Traditional'],
            [('Bank A/c', 'Asset', '<b>Personal (artificial)</b>'), ('Bank Overdraft', 'Liability', 'Personal (artificial)'),
             ('Loan from HDFC Bank', 'Liability', 'Personal (artificial)')]),
        ex('Under the traditional approach, Bank Account is: (a) Real (b) Nominal (c) Personal (d) Asset.',
           ['A bank is a company: an artificial person', '"Asset" is the modern type, not a traditional one'],
           '(c) Personal'),
        trap='Bank is Personal, not Real, under the traditional approach (cash is Real).'))

    rows = [('Cash, Stock, Furniture', 'Asset', 'Real (tangible)'), ('Goodwill, Patents', 'Asset', 'Real (intangible)'),
            ('Debtor Rohit', 'Asset', 'Personal (natural)'), ('Creditor Gupta &amp; Co.', 'Liability', 'Personal (artificial)'),
            ('Capital', 'Capital', 'Personal'), ('Drawings', 'Capital (reduction)', 'Personal'), ('Investments', 'Asset', 'Real')]
    cite('Debtor — Rohit', 'Personal (natural)', 'Creditor — Gupta & Co.', 'Personal (artificial)', 'Capital (reduction)', 'Investments')
    C.append(card('c06-class-a', T[4],
        'Classify under both approaches: cash, goodwill, debtor Rohit, creditor Gupta &amp; Co., capital, drawings, investments.',
        cmp(['Account', 'Modern', 'Traditional'], rows),
        ex('Classify Capital A/c and Drawings A/c under the traditional approach.',
           ['Both are accounts of the proprietor, a person', 'So they are personal, not nominal'],
           'Both Personal (of the proprietor)'),
        trap='Capital and Drawings are Personal, not nominal.'))

    rows = [('Salary, rent, wages', 'Expense', 'Nominal'), ('Bad debts, depreciation', 'Expense / loss', 'Nominal'),
            ('Commission / interest recd.', 'Revenue', 'Nominal'), ('Discount allowed', 'Expense / loss', 'Nominal'),
            ('Discount received', 'Revenue / gain', 'Nominal'), ('Purchases / Sales', 'Expense / Revenue', 'Real (goods)')]
    cite('Commission received', 'Interest received', 'Discount allowed', 'Discount received', 'Bad debts', 'Depreciation',
         'Real (goods)*', 'some texts classify Purchases/Sales as nominal — the debit/credit outcome is identical')
    C.append(card('c06-class-n', T[4],
        'Classify under both approaches: salary, bad debts, commission received, discount allowed, discount received, purchases, sales.',
        cmp(['Account', 'Modern', 'Traditional'], rows),
        ex('Why are Purchases and Sales called "real" under the traditional approach?',
           ['They are parts of the Goods account, which is a real (asset) account',
            'Goods A/c is split into Purchases, Sales, Purchases Return and Sales Return for convenience'],
           'They are the goods (real) account split up; some books call them nominal, but the Dr/Cr is the same'),
        note='Under the modern approach Purchases = expense and Sales = revenue.'))

    cite('Outstanding/Prepaid/Accrued/Advance items are Representative Personal accounts — not nominal',
         'Prepaid Rent Account is a nominal account', 'Rent is an expense', 'Ans: (D)')
    C.append(card('c06-rep', T[4],
        'Classify <b>Outstanding Salary, Prepaid Insurance, Accrued Interest, Rent Received in Advance</b> under both approaches.',
        cmp(['Account', 'Modern', 'Traditional'],
            [('Outstanding Salary', 'Liability', 'Rep. personal'), ('Prepaid Insurance', 'Asset', 'Rep. personal'),
             ('Accrued Interest', 'Asset', 'Rep. personal'), ('Rent Recd. in Advance', 'Liability', 'Rep. personal')]),
        ex('A: Prepaid Rent Account is a nominal account. R: Rent is an expense. ' + AR,
           ['A is false: Prepaid Rent is a representative personal account (an asset)', 'R is true: rent itself is an expense (nominal)'],
           '(D)'),
        trap='The expense (Rent A/c) is nominal; the prepaid or outstanding part is representative personal.'))

    # ---------------- Applying both approaches ----------------
    cap = 100000
    cite('Started business with cash ₹1,00,000', 'Real, comes in → Dr', 'Personal, giver → Cr')
    C.append(card('c06-capital', T[5],
        'Harsh started business with cash ₹1,00,000. Give the entry with the reason under <b>both</b> approaches.',
        je([('Cash A/c', cap)], [('Capital A/c', cap)], 'Being business started with cash') +
        ul('<b>Modern</b>: Cash = asset ↑ → Dr · Capital ↑ → Cr', '<b>Traditional</b>: Cash = real, comes in → Dr · Capital = personal, the giver → Cr'),
        ex('Bought goods on credit from Ravi ₹30,000. Give the debit and credit under both approaches.',
           ['Purchases: modern expense ↑ → Dr; traditional real (goods), comes in → Dr',
            'Ravi: modern liability ↑ → Cr; traditional personal, the giver → Cr'],
           'Purchases A/c Dr ₹30,000; Ravi Cr ₹30,000')))

    owed, paid = 30000, 29500
    disc = h.near(owed - paid, 500)
    cite('Paid Ravi ₹29,500 in full settlement of ₹30,000', 'Liability ↓ → Dr 30,000', 'Asset ↓ → Cr 29,500', 'Gain ↑ → Cr 500',
         'Nominal, gain → Cr')
    C.append(card('c06-settle', T[5],
        'Harsh paid Ravi ₹29,500 in <b>full settlement</b> of ₹30,000. Which accounts are debited and credited, and with what?',
        je([('Ravi', owed)], [('Cash A/c', paid), ('Discount Received A/c', disc)], 'Being Ravi paid in full settlement') +
        ul('<b>Ravi</b>: liability ↓ → Dr with the full ₹30,000 · personal, receiver',
           '<b>Cash</b>: asset ↓ → Cr ₹29,500 · real, goes out', '<b>Discount Received</b>: gain ↑ → Cr ₹500 · nominal, gain'),
        ex('How much discount did Harsh receive, and which side of Ravi\'s account is cleared?',
           [f'Discount = 30,000 − 29,500 = ₹{num(disc, 0)}', 'Ravi is debited with the whole ₹30,000, so his ₹30,000 credit is cleared'],
           f'Discount received ₹{num(disc, 0)}; Ravi\'s account is closed'),
        trap='Debit the creditor with the FULL amount owed, not just the cash paid.'))

    cite('Deposited cash into bank ₹10,000', 'Personal, receiver → Dr', 'Loan ₹50,000 from HDFC Bank credited to bank a/c',
         'Withdrew cash for personal use ₹3,000')
    C.append(card('c06-bankcash', T[5],
        'Cash ₹10,000 deposited into bank; owner withdrew ₹3,000 for personal use. Give both entries with the reasons.',
        je([('Bank A/c', 10000)], [('Cash A/c', 10000)], 'Being cash deposited into bank') + '<div style="height:8px"></div>' +
        je([('Drawings A/c', 3000)], [('Cash A/c', 3000)], 'Being cash withdrawn for personal use') +
        ul('<b>Bank</b>: modern asset ↑ · traditional personal, <b>receiver</b> → Dr',
           '<b>Drawings</b>: modern capital ↓ (drawings ↑) · traditional personal, receiver → Dr',
           '<b>Cash</b>: asset ↓ · real, goes out → Cr'),
        ex('A loan of ₹50,000 from HDFC Bank is credited to the business bank account. Classify both accounts traditionally.',
           ['Bank A/c receives the money → personal, receiver → Dr', 'HDFC Loan A/c gives it → personal, giver → Cr'],
           'Both personal: Bank Dr, HDFC Loan Cr ₹50,000')))

    # ---------------- Modern vs traditional ----------------
    cite('Increase or decrease in the account', 'Nature of account (golden rules)', 'Direct — follows A = L + C',
         'Identical under both approaches', 'the modern approach is used in NCERT')
    C.append(card('c06-mvt', T[6],
        'Modern vs traditional approach: compare them on <b>classification, basis of rule, bank, link to Balance Sheet and result</b>.',
        cmp(['Basis', 'Modern', 'Traditional'],
            [('Groups', 'Five: A, L, C, R, E', 'Three: personal, real, nominal'), ('Rule from', 'Increase / decrease', 'Nature (golden rules)'),
             ('Bank A/c', 'Asset', 'Personal (artificial)'), ('O/s · prepaid', 'Liability · asset', 'Rep. personal'),
             ('Balance Sheet link', 'Direct (A = L + C)', 'Indirect'), ('Dr / Cr result', '<b>Same</b>', '<b>Same</b>')]),
        ex('Riya bought sewing machines from Usha Ltd. on credit ₹60,000. Classify both accounts under both approaches.',
           ['Machinery: asset ↑ (modern) · real (traditional) → Dr', 'Usha Ltd.: liability ↑ (modern) · personal, artificial (traditional) → Cr'],
           'Machinery A/c Dr ₹60,000; Usha Ltd. Cr ₹60,000'),
        note='Unless the question names an approach, CBSE accepts either; NCERT uses the modern approach.'))

    # Riya's case: Usha Ltd.'s account, balance computed and tied to the Notes (35,000)
    tbl, ubal, uside = tacc(h, 'Usha Ltd.', [('To Bank A/c', 25000)], [('By Machinery A/c', 60000)])
    h.near(ubal, 35000); assert uside == 'Cr'
    cite('Credit balances: Usha Ltd. (₹35,000), Outstanding Electricity (₹3,200), Advance from Customer (₹8,000) — all liabilities')
    C.append(card('c06-riya', T[6],
        'Case: Riya bought machines from Usha Ltd. on credit ₹60,000 and paid ₹25,000 by cheque. Show Usha Ltd.\'s account. What is its balance?',
        tbl + f'<div class="lt">Credit balance ₹{num(ubal, 0)}: Usha Ltd. is a <b>creditor</b> (liability).</div>',
        ex('In the same case, electricity ₹3,200 is unpaid and a customer paid ₹8,000 in advance. Which accounts show credit balances?',
           [f'Usha Ltd.: 60,000 − 25,000 = ₹{num(ubal, 0)} (Cr)', 'Outstanding Electricity ₹3,200: liability → Cr',
            'Advance from Customer ₹8,000: liability → Cr'],
           f'Usha Ltd. ₹{num(ubal, 0)}, Outstanding Electricity ₹3,200, Advance from Customer ₹8,000: all liabilities'),
        note='Trademark registered for ₹15,000 by cheque: Trademark (real, intangible) Dr; Bank (personal) Cr.'))

    # ---------------- 🪤 trap cards ----------------
    h.cite(S, 'Bank =', 'not Real (traditional)')
    C.append(trap('t06-bank', T[3],
        work('Tanvi paid ₹12,000 shop rent from the business bank account. Give the traditional reasoning for the credit.',
             ['Bank is a real account', 'Real: credit what goes out', 'Answer: Bank A/c Cr ₹12,000 because money goes out']),
        'The entry is right but the reason is wrong: Bank is a personal (artificial) account, so it is credited as the giver.',
        'Rent A/c (nominal, expense) Dr ₹12,000 · Bank A/c (<b>personal, artificial</b>) Cr ₹12,000: <b>credit the giver</b>.'))

    h.cite(S, 'O/s & prepaid =', 'representative personal')
    C.append(trap('t06-prepaid', T[4],
        work('Classify Prepaid Rent A/c (traditional).', ['Rent is an expense', 'Expenses are nominal accounts', 'Answer: nominal']),
        'Prepaid Rent is not the expense; it stands for the landlord who owes us the service: representative personal.',
        'Prepaid Rent A/c = <b>representative personal</b> (modern: an <b>asset</b>). Only Rent A/c itself is nominal.'))

    h.cite(S, 'Capital & Drawings = Personal')
    C.append(trap('t06-drawings', T[4],
        work('Classify Drawings A/c (traditional).', ['Drawings are not an asset', 'They reduce profit like an expense', 'Answer: nominal']),
        'Drawings are the owner\'s withdrawals: an account of a person, not an expense of the business.',
        'Drawings A/c = <b>personal</b> (of the proprietor); modern: a reduction of <b>capital</b>, increase debited.'))

    h.cite(S, 'Debit ≠ increase always; it depends on type')
    C.append(trap('t06-debit', T[1],
        work('A loan of ₹50,000 is taken from HDFC Bank and credited to the bank account. Which side for HDFC Loan A/c?',
             ['The loan has increased', 'An increase is a debit', 'Answer: HDFC Loan A/c Dr ₹50,000']),
        'Debit is not always an increase: a liability increases on the CREDIT side.',
        'Bank A/c (asset ↑) Dr ₹50,000 · HDFC Loan A/c (<b>liability ↑ → Cr</b>) ₹50,000.'))

    return C
