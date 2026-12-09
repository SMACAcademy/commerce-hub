"""Ch 14 Trial Balance — revision cards. Every trial-balance total, balancing-figure capital, adjusted purchases and corrected
total below is COMPUTED here from the illustration's own balances (each item carries its side, Dr or Cr) and tied with h.near
to the figure the verified Notes print (Accountancy/src/frag/ch14_detail.html); facts, the Dr/Cr side of items and MCQ / A–R keys
are tied to the Notes with cite(...)."""

CH = 14
TITLE = 'Trial Balance'
UNIT = '2'
TOPICS = [
    ('Meaning and objectives', '14-1-meaning-of-trial-balance'),
    ('Features', '14-3-features-of-a-trial-balance'),
    ('Errors a TB does not disclose', '14-4-limitations-errors-a-trial-balance-does-not'),
    ('Balance method', '14-5-methods-of-preparing-a-trial-balance-only-t'),
    ('Which side? DEAD CLIC', '14-6-which-balance-goes-where-dead-clic'),
    ('Stock and special items', '14-7-special-items-rules-examiners-test'),
    ('Worked trial balances', '14-8-worked-illustrations'),
    ('Locating errors and Suspense', '14-9-locating-errors-when-the-tb-does-not-agree'),
]

GAPS = {
    'c14-meaning': '<b>arithmetical accuracy</b>',
    'c14-dead': '<b>D</b>rawings, <b>E</b>xpenses, <b>A</b>ssets',
    'c14-adjpur': 'Opening Stock + Purchases − Closing Stock',
    'c14-limits': '<b>Compensating</b> errors',
    'c14-suspense': '<b>shorter</b> side',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tb(items):
    """items = [(name, amount, 'Dr' | 'Cr')] → (Dr total, Cr total)"""
    return (sum(a for _, a, s in items if s == 'Dr'), sum(a for _, a, s in items if s == 'Cr'))


def cards(h):
    card, ex, trap, work, near = h.card, h.ex, h.trap, h.work, h.near
    N, CHT = 'ch14_detail', 'ch14_cheat'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite(CHT, *p)
    n0 = lambda x: h.num(x, 0)
    r0 = lambda x: h.rs(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ================= Meaning and objectives =================
    cite('A trial balance is a statement showing the balances, or total of debits and credits, of all the accounts in the ledger with a view to verify the arithmetical accuracy of posting into the ledger accounts',
         'Trial Balance of ____ as at 31st March, 2027', 'never "for the year ended"',
         'A: Trial balance is prepared for a period. R: Trial balance is a statement of ledger balances on a particular date. → (d)')
    C.append(card('c14-meaning', T[0],
        'Define a <b>trial balance</b>. How is it headed, and why?',
        '<div class="lt"><b>Trial balance</b> = a statement of the balances of all the accounts in the ledger, prepared to verify the <b>arithmetical accuracy</b> of posting.</div>' +
        ul('<b>Logic</b>: every debit has an equal credit, so total Dr balances = total Cr balances',
           '<b>Heading</b>: "Trial Balance of … as at 31st March, 2027" (as at / as on)',
           '<b>Never</b> "for the year ended": it shows balances on a date, not results for a period'),
        ex('A: Trial balance is prepared for a period. R: Trial balance is a statement of ledger balances on a particular date. ' + AR,
           ['A is false: it is prepared on a date', 'R is true'],
           '(d)'),
        fig=h.fig(N, 0, 'accounting cycle')))

    cite('To ascertain the arithmetical accuracy of the ledger accounts', 'To help in locating errors',
         'To help in the preparation of financial statements', 'To serve as a link between the ledger and final accounts',
         'Trial balance is prepared to check', '→ (b)')
    C.append(card('c14-objectives', T[0],
        'State the <b>objectives</b> of preparing a trial balance.',
        ul('<b>Arithmetical accuracy</b> of the ledger accounts is ascertained',
           '<b>Locating errors</b>: if totals disagree, the search starts here',
           '<b>Financial statements</b> are prepared from it (all balances in one place)',
           '<b>Also</b>: summary of the ledger; link between ledger and final accounts; base for adjusting and rectifying entries') +
        mn('NCERT three: <b>A</b>ccuracy · <b>L</b>ocate errors · <b>F</b>inancial statements'),
        ex('Trial balance is prepared to check (a) profit (b) arithmetical accuracy of ledger (c) financial position (d) cash balance.',
           ['Profit comes from the P&L A/c, financial position from the Balance Sheet', 'The TB only checks that Dr = Cr'],
           '(b) arithmetical accuracy of ledger')))

    # ================= Features =================
    cite('It is a statement', 'not an account — so it is not a part of the double entry books', 'It contains balances of all ledger accounts including cash and bank balances',
         'It is prepared on a loose sheet of paper', 'It may be prepared any number of times during a year',
         'Trial balance is a: (a) ledger account (b) statement (c) journal (d) subsidiary book. → (b)')
    C.append(card('c14-features', T[1],
        'State the <b>features</b> of a trial balance.',
        ul('<b>Statement</b>, not an account (not part of double entry; loose sheet)', '<b>On a date</b>, any number of times a year',
           '<b>All ledger balances</b>, including cash and bank', '<b>Dr total = Cr total</b>',
           '<b>Not conclusive proof</b>: checks arithmetical accuracy only', '<b>Basis</b> of the final accounts'),
        ex('Trial balance is a: (a) ledger account (b) statement (c) journal (d) subsidiary book.',
           ['It has no Dr / Cr sides of its own and is not posted', 'It just lists ledger balances'],
           '(b) statement')))

    # ================= Errors not disclosed =================
    errs = [('Complete omission', 'credit purchase from Ravi ₹5,000 not entered at all'),
            ('Errors of principle', 'machinery ₹40,000 debited to Purchases A/c'),
            ('Compensating errors', 'Sales over-credited ₹500 and Wages over-debited ₹500'),
            ('Wrong account, correct side', 'cash from Amit ₹3,000 credited to Sumit'),
            ('Wrong amount in book of original entry', 'sale of ₹7,200 entered as ₹2,700'),
            ('Recorded twice', 'a purchase invoice entered twice')]
    cite('Complete omission', 'Error of principle', 'Compensating errors', 'Posting to wrong account but correct side',
         'Wrong amount in book of original entry', 'Recording twice (both sides)', 'Purchase of machinery ₹40,000 debited to Purchases A/c',
         'A: Agreement of trial balance is not a conclusive proof of accuracy of books. R: Some errors such as errors of principle do not affect the agreement of trial balance. → (a)')
    C.append(card('c14-limits', T[2],
        'Which errors are <b>not disclosed</b> by a trial balance? Give an example of each.',
        ul('<b>Complete omission</b>: ' + errs[0][1], '<b>Errors of principle</b>: ' + errs[1][1], '<b>Compensating</b> errors: ' + errs[2][1],
           '<b>Wrong account, correct side</b>: ' + errs[3][1], '<b>Wrong amount in the book of original entry</b>: ' + errs[4][1],
           '<b>Recorded twice</b> (both sides): ' + errs[5][1]),
        ex('A: Agreement of trial balance is not a conclusive proof of accuracy of books. R: Some errors such as errors of principle do not affect the agreement of trial balance. ' + AR,
           ['A is true', 'R gives the reason: those errors leave Dr = Cr'],
           '(a)'),
        note='Main limitation: a tallied TB proves only arithmetical accuracy.'))

    cheat('Wrong totalling (casting) of subsidiary book or ledger', 'posting to wrong side', 'partial omission (one side posted)', 'wrong balancing')
    cite('Which error is disclosed by a trial balance?', '→ (c)')
    C.append(card('c14-disclosed', T[2],
        'Which errors <b>are disclosed</b> by a trial balance (make it disagree)?',
        ul('<b>Wrong totalling</b> (casting) of a subsidiary book or ledger account', '<b>Posting to the wrong side</b>',
           '<b>Wrong amount</b> posted in one account', '<b>Partial omission</b>: only one side posted',
           '<b>Wrong balancing</b> of an account', '<b>Balance omitted</b> from the TB or put in the wrong column'),
        ex('Which error is disclosed by a trial balance? (a) error of principle (b) compensating error (c) wrong totalling of Sales Book (d) complete omission.',
           ['(a), (b), (d) leave the totals equal', 'A wrong Sales Book total puts a wrong figure on one side only (Sales A/c)'],
           '(c) wrong totalling of Sales Book')))

    # ================= Balance method =================
    cite('Accounts with nil balance are not shown', 'This is the most widely used method in practice',
         'Under the balance method, an account with a nil balance is', '→ (c)', 'label it "balancing figure"',
         'Do not show individual debtors and their total together (double counting)')
    C.append(card('c14-method', T[3],
        'How is a trial balance prepared by the <b>balance method</b>? Give the columns.',
        ul('<b>Balance</b> every ledger account (cash book included)', '<b>Dr balances</b> → Dr column; <b>Cr balances</b> → Cr column',
           '<b>Total</b> both columns and agree; else locate errors / Suspense',
           '<b>Nil-balance</b> accounts are not shown; a missing capital = balancing figure') +
        '<div class="lt">Columns: S.No. · Name of Account · L.F. · Dr. Balance ₹ · Cr. Balance ₹</div>',
        ex('Under the balance method, an account with a nil balance is (a) shown on Dr side (b) shown on Cr side (c) not shown (d) shown in both.',
           ['Only closing balances are copied', 'A nil balance has nothing to copy (e.g. a fully settled creditor)'],
           '(c) not shown'),
        note='The balance method is the only one in the 2026-27 syllabus. Show "Sundry Debtors" as one total, not each debtor as well.'))

    # ================= DEAD CLIC =================
    cite('DEAD CLIC', 'A: Discount allowed has a debit balance. R: Discount allowed is a gain for the business. → (c)')
    C.append(card('c14-dead', T[4],
        'Which balances go on the debit side and which on the credit side? Give the mnemonic.',
        ul('<b>Debit</b>: <b>D</b>rawings, <b>E</b>xpenses, <b>A</b>ssets + losses, purchases, returns inwards',
           '<b>Credit</b>: <b>C</b>apital, <b>L</b>iabilities, <b>I</b>ncome + gains, sales, returns outwards, provisions, reserves') +
        mn('"DEAD CLIC": <b>D</b>ebit = <b>E</b>xpenses, <b>A</b>ssets, <b>D</b>rawings · <b>C</b>redit = <b>L</b>iabilities, <b>I</b>ncome, <b>C</b>apital'),
        ex('A: Discount allowed has a debit balance. R: Discount allowed is a gain for the business. ' + AR,
           ['A is true: it is on the debit side', 'R is false: discount allowed is a loss (expense)'],
           '(c)'),
        fig=h.fig(N, 1, 'weighing scale')))

    cite('Side for: Bad debts recovered, Carriage outwards, Accrued income, Output CGST. → Cr, Dr, Dr, Cr.')
    cheat('Opening stock · purchases · returns inwards · wages · carriage in & out', 'input GST · loss by fire',
          'Capital · sales · returns outwards · discount received', 'income received in advance · all provisions')
    C.append(card('c14-sides', T[4],
        'Classify into Dr and Cr: opening stock, carriage outwards, discount received, bad debts recovered, accrued income, outstanding expenses, input GST, output GST, loss by fire, provision for depreciation.',
        '<table class="cmp"><tr><th>Debit</th><th>Credit</th></tr>'
        '<tr><td>Opening stock</td><td>Discount received</td></tr><tr><td>Carriage outwards</td><td>Bad debts recovered</td></tr>'
        '<tr><td>Accrued income</td><td>Outstanding expenses</td></tr><tr><td>Input GST</td><td>Output GST</td></tr>'
        '<tr><td>Loss by fire</td><td>Provision for depreciation</td></tr></table>',
        ex('Self-test: Side for bad debts recovered, carriage outwards, accrued income, output CGST?',
           ['Bad debts recovered = gain → Cr; carriage outwards = selling expense → Dr',
            'Accrued income = asset → Dr; output CGST = liability to Government → Cr'],
           'Cr, Dr, Dr, Cr')))

    pairs = [('Provision for doubtful debts', 'Cr'), ('Bad debts', 'Dr'), ('Loan to X (given)', 'Dr'), ('Loan from X (taken)', 'Cr'),
             ('Bank overdraft', 'Cr'), ('Interest on overdraft', 'Dr'), ('Prepaid expenses', 'Dr'), ('Income received in advance', 'Cr')]
    cite('Provision for doubtful debts appears in the TB on the', '→ (b) Cr', 'Bank overdraft appears on the: (a) Dr side (b) Cr side. → (b)',
         'Interest on overdraft is an expense → Dr', 'loan given is an asset (Dr); loan taken is a liability (Cr)')
    C.append(card('c14-confused', T[4],
        'Give the side of these often-confused pairs: provision for doubtful debts / bad debts; loan to X / loan from X; bank overdraft / interest on overdraft; prepaid expenses / income received in advance.',
        '<table class="cmp"><tr><th>Item</th><th>Side</th></tr>' + ''.join(f'<tr><td>{a}</td><td><b>{b}</b></td></tr>' for a, b in pairs) + '</table>',
        ex('Bank overdraft appears on the: (a) Dr side (b) Cr side.',
           ['An overdraft is money owed to the bank', 'A liability → Cr (the interest on it is an expense → Dr)'],
           '(b) Cr side'),
        trap='Provisions and reserves are always Cr; bad debts and depreciation themselves are Dr.'))

    # ================= Stock and special items =================
    cite('Closing stock is valued by physical count after books are closed', 'Credit side of Trading A/c and Assets side of Balance Sheet',
         'Only when Adjusted Purchases (or "Cost of goods sold") is given', 'Closing stock appears in the trial balance when',
         'A: Closing stock is normally not shown in the trial balance. R: Closing stock is an asset. → (b)')
    C.append(card('c14-cstock', T[5],
        'When is <b>closing stock</b> shown inside the trial balance and when outside? Where does it go in the final accounts?',
        '<table class="cmp"><tr><th>Case</th><th>In the TB?</th><th>Final accounts</th></tr>'
        '<tr><td>Normal (purchases not adjusted)</td><td>Outside: given below as an adjustment</td><td>Trading Cr + Balance Sheet</td></tr>'
        '<tr><td>Adjusted purchases given</td><td>Inside, Dr; opening stock not shown</td><td>Balance Sheet only</td></tr></table>',
        ex('A: Closing stock is normally not shown in the trial balance. R: Closing stock is an asset. ' + AR,
           ['A is true', 'R is true, but the real reason is that it is valued after the books are closed'],
           '(b)'),
        note='Opening stock is always a debit balance (an asset brought forward) and goes to the debit of Trading A/c.'))

    adj = 20000 + 150000 - 25000
    cite('Adjusted Purchases = Opening Stock + Purchases − Closing Stock', 'Opening stock ₹20,000, purchases ₹1,50,000, closing stock ₹25,000. Adjusted purchases', '→ (a)')
    C.append(card('c14-adjpur', T[5],
        'What are <b>adjusted purchases</b>, and how do they change what appears in the trial balance?',
        '<div class="lt">Adjusted Purchases = Opening Stock + Purchases − Closing Stock</div>' +
        ul('<b>Show</b>: adjusted purchases (Dr) and closing stock (Dr)', '<b>Do not show</b>: opening stock (already inside adjusted purchases)'),
        ex('Opening stock ₹20,000, purchases ₹1,50,000, closing stock ₹25,000. Adjusted purchases = (a) ₹1,45,000 (b) ₹1,95,000 (c) ₹1,55,000 (d) ₹1,70,000',
           ['20,000 + 1,50,000 − 25,000'], f'(a) {r0(near(adj, 145000))}'),
        trap='Writing both opening stock and adjusted purchases counts the stock twice.'))

    cite('Prepaid exp. Dr, Accrued income Dr, Outstanding exp. Cr, Income received in advance Cr',
         'If given "below the TB" they are adjustments, not TB items', 'Goods taken for personal use are also drawings',
         'Returns inwards (sales return) Dr · Returns outwards (purchases return) Cr', 'Returns outwards is shown in the TB on the')
    C.append(card('c14-special', T[5],
        'How are drawings, returns, and outstanding / prepaid items treated in a trial balance?',
        ul('<b>Drawings</b>: Dr (reduce capital; goods taken for personal use too)',
           '<b>Returns inwards</b> (sales return) Dr · <b>returns outwards</b> (purchases return) Cr',
           '<b>In the list of balances</b>: prepaid exp. Dr, accrued income Dr, outstanding exp. Cr, income received in advance Cr',
           '<b>Given below the TB</b>: they are adjustments, not TB items'),
        ex('Returns outwards is shown in the TB on the: (a) Dr side (b) Cr side.',
           ['Returns outwards = goods sent back to suppliers', 'It reduces purchases (a Dr item), so it is Cr'],
           '(b) Cr side')))

    # ================= Worked trial balances =================
    k = [('Drawings', 24000, 'Dr'), ('Opening Stock', 45000, 'Dr'), ('Purchases', 320000, 'Dr'), ('Sales', 485000, 'Cr'),
         ('Returns Inwards', 6000, 'Dr'), ('Returns Outwards', 4000, 'Cr'), ('Wages', 18000, 'Dr'), ('Carriage Inwards', 5500, 'Dr'),
         ('Carriage Outwards', 2700, 'Dr'), ('Salaries', 36000, 'Dr'), ('Rent', 24000, 'Dr'), ('Advertisement', 8500, 'Dr'),
         ('Insurance', 4800, 'Dr'), ('General Expenses', 7500, 'Dr'), ('Discount Allowed', 2200, 'Dr'), ('Discount Received', 1800, 'Cr'),
         ('Bad Debts', 1800, 'Dr'), ('Provision for Doubtful Debts', 3000, 'Cr'), ('Commission Received', 3500, 'Cr'),
         ('Interest on Loan', 4800, 'Dr'), ('Loan from Mohan', 60000, 'Cr'), ('Sundry Debtors', 72000, 'Dr'), ('Sundry Creditors', 58500, 'Cr'),
         ('Bills Receivable', 15000, 'Dr'), ('Bills Payable', 12000, 'Cr'), ('Furniture', 40000, 'Dr'), ('Machinery', 120000, 'Dr'),
         ('Cash in Hand', 12400, 'Dr'), ('Cash at Bank', 46600, 'Dr')]
    dr1, cr1 = tb(k)
    cap1 = near(dr1 - cr1, 189000)
    crs = [f'{n} {n0(a)}' for n, a, s in k if s == 'Cr']
    cite('Capital = 8,16,800 − 6,27,800 = ₹1,89,000', 'total of Cr balances other than capital = ₹6,27,800')
    C.append(card('c14-capital', T[6],
        'Capital is not given in the list of balances. How do you complete the trial balance?',
        '<div class="lt">Put every other balance on its side, total both columns; <b>Capital = Dr total − Cr total (other than capital)</b>, shown on the Cr side as the "balancing figure".</div>',
        ex('Kavya Stores, 31 Mar 2027: 29 balances (Drawings 24,000 … Cash at Bank 46,600); capital not given. (Illustration 1)',
           [f'Dr balances (21 items) = {n0(near(dr1, 816800))}',
            'Cr balances: ' + ', '.join(crs) + f' = {n0(near(cr1, 627800))}',
            f'Capital = {n0(dr1)} − {n0(cr1)} = {n0(cap1)}'],
           f'Capital (balancing figure) {r0(cap1)}; totals {r0(dr1)} each')))

    cash = 150000 - 80000 + 22000 - 15000 + 29500 - 6000 - 3000
    bank = 80000 - 39000 - 12000
    a2 = [('Cash', cash, 'Dr'), ('Bank', bank, 'Dr'), ('Capital', 150000, 'Cr'), ('Purchases', 40000 + 15000, 'Dr'), ('Sales', 30000 + 22000, 'Cr'),
          ('Furniture', 12000, 'Dr'), ('Rent', 6000, 'Dr'), ('Drawings', 3000, 'Dr'), ('Discount Allowed', 30000 - 29500, 'Dr'),
          ('Discount Received', 40000 - 39000, 'Cr')]
    dr2, cr2 = tb(a2)
    assert dr2 == cr2
    cite('Bharat and Chetan have nil balances → not shown in the trial balance', 'Totals agree at ₹2,03,000')
    C.append(card('c14-ledger', T[6],
        'From transactions to trial balance: what are the stages, and which accounts are left out?',
        ul('<b>Journalise</b> → <b>post</b> to the ledger → <b>balance</b> each account → list the balances',
           '<b>Settled parties</b> (nil balance) are left out', '<b>Discount</b> on settlement shows up as Discount Allowed (Dr) / Received (Cr)'),
        ex('Arjun, April 2026: capital ₹1,50,000 cash; ₹80,000 to bank; credit purchase ₹40,000 (Bharat) settled by cheque ₹39,000; credit sale ₹30,000 (Chetan) settled for cash ₹29,500; cash purchases ₹15,000; cash sales ₹22,000; furniture by cheque ₹12,000; rent ₹6,000; drawings ₹3,000. (Illustration 2)',
           [f'Cash: 1,50,000 − 80,000 + 22,000 − 15,000 + 29,500 − 6,000 − 3,000 = {n0(near(cash, 97500))}',
            f'Bank: 80,000 − 39,000 − 12,000 = {n0(near(bank, 29000))}',
            f'Purchases {n0(55000)}, Sales {n0(52000)}; Discount Allowed {n0(500)}, Received {n0(1000)}; Bharat and Chetan nil',
            f'Dr total = Cr total = {n0(dr2)}'],
           f'Totals agree at {r0(near(dr2, 203000))}')))

    s3 = [('Adjusted Purchases', 264000, 'Dr'), ('Closing Stock', 52000, 'Dr'), ('Sales', 410000, 'Cr'), ('Wages', 22000, 'Dr'),
          ('Salaries', 30000, 'Dr'), ('Outstanding Salaries', 2500, 'Cr'), ('Rent', 18000, 'Dr'), ('Insurance', 4800, 'Dr'),
          ('Prepaid Insurance', 1200, 'Dr'), ('Machinery', 150000, 'Dr'), ('Depreciation on Machinery', 15000, 'Dr'), ('Sundry Debtors', 61000, 'Dr'),
          ('Sundry Creditors', 43000, 'Cr'), ('Bank Overdraft', 14000, 'Cr'), ('Interest on Overdraft', 1400, 'Dr'),
          ('Commission Received', 3900, 'Cr'), ('Cash in Hand', 9000, 'Dr'), ('Drawings', 12000, 'Dr')]
    dr3, cr3 = tb(s3)
    cap3 = near(dr3 - cr3, 167000)
    cite('Adjusted Purchases = 40,000 + 2,76,000 − 52,000 = ₹2,64,000', 'Capital (balancing figure) = ₹1,67,000')
    C.append(card('c14-adj-tb', T[6],
        'Adjusted purchases ₹2,64,000 and closing stock ₹52,000 are given (opening stock ₹40,000 and purchases ₹2,76,000 already adjusted). What goes into the TB?',
        ul('<b>Check</b>: 40,000 + 2,76,000 − 52,000 = ' + n0(near(40000 + 276000 - 52000, 264000)),
           '<b>Dr</b>: adjusted purchases and closing stock', '<b>Not shown</b>: opening stock, purchases'),
        ex('Sanjay Traders, 31 Mar 2027: Dr items incl. adjusted purchases 2,64,000 and closing stock 52,000; Cr items sales 4,10,000, outstanding salaries 2,500, creditors 43,000, bank overdraft 14,000, commission received 3,900; capital not given. (Illustration 3)',
           [f'Dr total = {n0(near(dr3, 640400))}', f'Cr other than capital = {n0(cr3)}', f'Capital = {n0(dr3)} − {n0(cr3)} = {n0(cap3)}'],
           f'Capital {r0(cap3)}; totals {r0(dr3)}')))

    wrong_cr = [('Drawings', 18000), ('Returns Inwards', 4000), ('Discount Allowed', 900)]
    wrong_dr = [('Returns Outwards', 3000), ('Discount Received', 1200), ('Commission Received', 2100), ('Provision for Doubtful Debts', 2400), ('Bills Payable', 9000)]
    D0, C0, cs = near(429500, 429500), 405900, 34000
    mv_in, mv_out = sum(a for _, a in wrong_cr), sum(a for _, a in wrong_dr)
    D1, C1 = D0 + mv_in - mv_out - cs, C0 - mv_in + mv_out
    assert D1 == C1
    cite('Original difference = 4,29,500 − 4,05,900 = ₹23,600', 'Corrected totals agree at ₹4,00,700',
         'Moving an item of ₹x from the wrong side to the right side changes the difference by 2x')
    C.append(card('c14-correct', T[6],
        'How do you <b>redraft an incorrect trial balance</b>? What happens to the difference when an item is moved?',
        ul('<b>Shift</b> every wrong-side item to its correct side: the difference changes by <b>2 ×</b> the item',
           '<b>Remove</b> closing stock if purchases are not adjusted (or opening stock if they are)',
           '<b>Find</b> capital as the balancing figure if needed'),
        ex('Meera\'s TB: Dr 4,29,500, Cr 4,05,900. On the Cr side wrongly: drawings 18,000, returns inwards 4,000, discount allowed 900. On the Dr side wrongly: returns outwards 3,000, discount received 1,200, commission received 2,100, provision for doubtful debts 2,400, bills payable 9,000; closing stock 34,000 included though purchases are unadjusted. (Illustration 4)',
           [f'Difference = {n0(D0 - C0)}', f'Cr → Dr: {n0(mv_in)} · Dr → Cr: {n0(mv_out)} · remove closing stock {n0(cs)}',
            f'Dr = 4,29,500 + {n0(mv_in)} − {n0(mv_out)} − {n0(cs)} = {n0(D1)}', f'Cr = 4,05,900 − {n0(mv_in)} + {n0(mv_out)} = {n0(C1)}'],
           f'Both totals {r0(near(D1, 400700))}')))

    pur = 210000 - 30000 + 35000
    cite('Purchases = Adj. purchases − Opening stock + Closing stock = 2,10,000 − 30,000 + 35,000 = ₹2,15,000',
         'Opening stock ₹30,000 (it is already included in adjusted purchases)')
    C.append(card('c14-case', T[5],
        'Case: Tanvi put opening stock ₹30,000, adjusted purchases ₹2,10,000 and closing stock ₹35,000 all on the Dr side, and "Loan to Kunal ₹15,000" on the Cr side. Correct her and find the original purchases.',
        ul('<b>Drop</b> opening stock ₹30,000: it is already inside adjusted purchases',
           '<b>Loan to Kunal</b> → Dr: a loan given is an asset (receivable)',
           f'<b>Purchases</b> = 2,10,000 − 30,000 + 35,000 = {r0(near(pur, 215000))}',
           '<b>Even if it agrees</b>, errors of principle, omission, compensating errors may remain'),
        ex('Find the original purchases from adjusted purchases ₹2,10,000, opening stock ₹30,000 and closing stock ₹35,000.',
           ['Adjusted purchases = opening stock + purchases − closing stock', 'So purchases = adjusted purchases − opening stock + closing stock'],
           r0(pur))))

    # ================= Locating errors =================
    tr = 5400 - 4500
    cite('If the difference is divisible by 9', 'suspect a transposition (e.g. 5,400 written as 4,500) or a slide (2,500 as 250)',
         'Halve the difference', 'Re-total the Dr and Cr columns of the TB')
    C.append(card('c14-locate', T[7],
        'The trial balance does not agree. In what order do you look for the error?',
        ul('<b>Re-total</b> both columns of the TB', '<b>Re-check</b> each balance copied: side, amount; cash and bank included',
           '<b>Halve</b> the difference: an item of that amount on the wrong side?', '<b>Exact difference</b>: an item omitted?',
           '<b>Divisible by 9</b>: transposition or slide', '<b>Re-check</b> casting and balancing of ledgers and subsidiary book totals',
           '<b>Still not found</b> → Suspense A/c'),
        ex('A balance of ₹5,400 was copied into the TB as ₹4,500. What clue does the difference give?',
           [f'Difference = 5,400 − 4,500 = {n0(tr)}', f'{n0(tr)} ÷ 9 = {n0(tr / 9)}: divisible by 9'],
           'A transposition of digits'),
        note='A slide (2,500 written as 250) also gives a difference divisible by 9.'))

    dD, dC = 426500, 425000
    cite('Cr side is short by ₹1,500', 'Open a Suspense Account and show ₹1,500 on the Cr side', 'the difference is put to', '(c) Suspense A/c (d) Drawings A/c. → (c)')
    C.append(card('c14-suspense', T[7],
        'The books must be closed but the trial balance does not agree. What do you do?',
        '<div class="lt">Put the difference in a <b>Suspense A/c</b> on the <b>shorter</b> side of the TB; close it when the errors are found and rectified (Ch 17).</div>',
        ex('Ravi\'s trial balance: Dr total ₹4,26,500, Cr total ₹4,25,000. How will you make it agree? (Illustration 5)',
           [f'Difference = {n0(dD - dC)}; the Cr side is shorter', f'Suspense A/c {n0(near(dD - dC, 1500))} on the Cr side'],
           f'Both totals {r0(dD)}'),
        trap='MCQ: the difference goes to Suspense A/c, not to Capital or P&L A/c.'))

    # ================= trap cards =================
    cheat('Provision for doubtful debts on Dr ✗', 'Loan to X on Cr ✗', '"for the year ended" heading ✗',
          'showing both opening stock and adjusted purchases ✗', 'carriage outwards on Cr ✗')
    C.append(trap('t14-twice', T[5],
        work('Tanvi\'s TB (adjusted purchases given): Dr side',
             ['Opening stock 30,000', 'Adjusted purchases 2,10,000', 'Closing stock 35,000', f'Stock-related Dr total = {n0(30000 + 210000 + 35000)}']),
        'Opening stock is already inside adjusted purchases: showing it again counts the stock twice.',
        f'Dr: adjusted purchases 2,10,000 + closing stock 35,000 = <b>{n0(210000 + 35000)}</b>; opening stock not shown.'))

    C.append(trap('t14-pdd', T[4],
        work('Kavya Stores: where does Provision for Doubtful Debts ₹3,000 go?',
             ['It is related to debtors', 'Debtors are on the Dr side', 'So Dr 3,000']),
        'A provision is a credit balance (set aside against debtors), whatever it is related to.',
        'Provision for Doubtful Debts ₹3,000 → <b>Cr</b> side (bad debts ₹1,800 → Dr).'))

    C.append(trap('t14-loan', T[4],
        work('Tanvi\'s TB: "Loan to Kunal ₹15,000".', ['A loan is a liability', 'Cr side 15,000']),
        'A loan GIVEN is an asset (an amount receivable); only a loan taken is a liability.',
        'Loan to Kunal ₹15,000 → <b>Dr</b> side. (Loan from Mohan ₹60,000 → Cr.)'))

    C.append(trap('t14-heading', T[0],
        work('Heading of Kavya Stores\' trial balance:', ['"Trial Balance of Kavya Stores for the year ended 31st March, 2027"']),
        'A TB shows balances on a date, not results for a period.',
        '"Trial Balance of Kavya Stores <b>as at</b> 31st March, 2027"'))

    C.append(trap('t14-proof', T[2],
        work('Machinery ₹40,000 was debited to Purchases A/c. The trial balance agrees.', ['Totals agree', 'So the books are correct']),
        'Agreement proves only arithmetical accuracy; this is an error of principle, which a TB does not disclose.',
        'Books are <b>not</b> correct: an error of principle (the debit is still on the debit side). Rectify: Machinery A/c Dr. ₹40,000 To Purchases A/c ₹40,000.'))

    C.append(trap('t14-halve', T[7],
        work('Ravi\'s TB: Dr 4,26,500, Cr 4,25,000. Searching for one item posted on the wrong side:',
             [f'Difference = {n0(dD - dC)}', f'Look for an item of {n0(dD - dC)} on the wrong side']),
        'An item on the wrong side changes the difference by twice its amount: halve the difference.',
        f'Look for an item of <b>{n0((dD - dC) / 2)}</b> on the wrong side; an item of {n0(dD - dC)} would point to an omission.'))

    return C
