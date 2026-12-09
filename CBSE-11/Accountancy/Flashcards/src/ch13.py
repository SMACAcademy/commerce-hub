"""Ch 13 Bank Reconciliation Statement — revision cards. Every BRS below is COMPUTED here by brs(): each item carries its
effect on (pass book − cash book) — e.g. an unpresented cheque makes the pass book higher (+1), an uncollected cheque lower
(−1) — so starting from the cash book the item is added when the effect is +1, and starting from the pass book every
treatment is reversed. A favourable balance is +, an overdraft −. Each result is tied with h.near to the figure the verified
Notes print (Accountancy/src/frag/ch13_detail.html); facts and MCQ / A–R keys are tied to the Notes with cite(...)."""

CH = 13
TITLE = 'Bank Reconciliation Statement'
UNIT = '2'
TOPICS = [
    ('Cash book and pass book', '13-1-cash-book-bank-column-and-pass-book-mirror-'),
    ('Meaning and need of BRS', '13-2-meaning-of-bank-reconciliation-statement'),
    ('Causes of difference', '13-4-causes-of-difference'),
    ('Plus / minus rules', '13-5-preparing-a-brs-the-logic-and-the-rules'),
    ('Worked BRS and overdraft', '13-6-fully-worked-illustrations'),
    ('Amended cash book', 'brs-after-preparing-the-amended-corrected-cash-b'),
    ('Matching cash book and pass book', 'brs-from-extracts-of-the-cash-book-and-the-pass-'),
]

GAPS = {
    'c13-meaning': '<b>statement, not an account</b>',
    'c13-mirror': '<tr><td>Overdraft</td><td>Cr.</td><td>Dr.</td></tr>',
    'c13-rules': '<tr><td>Unpresented cheques</td><td>+</td><td>−</td></tr>',
    'c13-od': '<b>Minus</b> column',
    'c13-amend-what': '<b>Errors made by the bank</b>',
}

AR = '(A) both true, R explains A · (B) both true, R does not explain A · (C) A true, R false · (D) A false, R true'

# effect of each kind of item on (pass book balance − cash book balance)
D = {'unpres': +1, 'uncoll': -1, 'charges': -1, 'directpay': -1, 'dishonour': -1, 'credit': +1,
     'cb_low': +1, 'cb_high': -1, 'bank_high': +1, 'bank_low': -1}


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def brs(start, frm, items):
    """start = balance given (+ favourable, − overdraft); frm = 'CB' or 'PB'; items = [(label, amount, kind)].
    Returns (result, plus [(label, amt)], minus [(label, amt)], plus total, minus total) in the Plus/Minus format."""
    s = 1 if frm == 'CB' else -1
    plus, minus = [], []
    (plus if start >= 0 else minus).append(('Balance' if start >= 0 else 'Overdraft', abs(start)))
    for lab, amt, kind in items:
        (plus if s * D[kind] > 0 else minus).append((lab, amt))
    P, M = sum(a for _, a in plus), sum(a for _, a in minus)
    return P - M, plus, minus, P, M


def cards(h):
    card, ex, trap, work, near = h.card, h.ex, h.trap, h.work, h.near
    N, CHT = 'ch13_detail', 'ch13_cheat'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite(CHT, *p)
    n0 = lambda x: h.num(x, 0)
    r0 = lambda x: h.rs(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    def lines(plus, minus, P, M):
        """the working of a BRS in two lines: Plus items and Minus items with totals"""
        return [f'Plus: {" + ".join(n0(a) for _, a in plus)} = {n0(P)}',
                f'Minus: {" + ".join(n0(a) for _, a in minus)} = {n0(M)}']

    def label(res, other):
        return f'{"Balance" if res >= 0 else "Overdraft"} as per {other} {r0(abs(res))}'

    # ================= Cash book and pass book =================
    cite('Debit balance | Credit balance'.replace(' |', ''), 'A debit balance in the pass book indicates', '2-(b)')
    C.append(card('c13-mirror', T[0],
        'Why are the cash book (bank column) and the pass book called <b>mirror images</b>?',
        '<table class="cmp"><tr><th>Item</th><th>Cash Book</th><th>Pass Book</th></tr>'
        '<tr><td>Deposit</td><td>Dr.</td><td>Cr.</td></tr><tr><td>Cheque issued</td><td>Cr.</td><td>Dr.</td></tr>'
        '<tr><td>Favourable balance</td><td>Dr.</td><td>Cr.</td></tr><tr><td>Overdraft</td><td>Cr.</td><td>Dr.</td></tr></table>'
        '<div class="lt" style="margin-top:6px">The bank keeps the customer\'s account in its own books: money in the bank is the bank\'s <b>liability</b>, so every entry is on the opposite side.</div>',
        ex('A debit balance in the pass book indicates (a) favourable balance (b) overdraft (c) cash in hand (d) error.',
           ['Pass book Cr. = money in the bank (favourable)', 'Pass book Dr. = the firm owes the bank'],
           '(b) overdraft'),
        fig=h.fig(N, 0, 'Debit in cash book')))

    # ================= Meaning and need =================
    cite('A Bank Reconciliation Statement is a statement prepared to reconcile the bank balance as per cash book with the balance as per pass book or bank statement',
         'it is not a part of the double-entry system and no posting is made from it', 'by the firm (not by the bank)',
         'A Bank Reconciliation Statement is prepared by', '1-(b)',
         'A: BRS is a part of the double-entry system. R: BRS is prepared to explain the difference between the cash book and pass book balances. — (D)')
    C.append(card('c13-meaning', T[1],
        'Define a <b>Bank Reconciliation Statement</b>. Who prepares it, and when?',
        '<div class="lt"><b>BRS</b> = a statement prepared to reconcile the bank balance as per <b>cash book</b> with the balance as per <b>pass book</b> (bank statement), showing the items that cause the difference, on a given date.</div>' +
        ul('A <b>statement, not an account</b>: no double entry, no posting',
           'Prepared by the <b>account holder</b> (the firm), not the bank',
           'On a <b>particular date</b>, usually the end of the month, when the pass book is received',
           'Start from <b>either</b> balance and arrive at the other'),
        ex('A Bank Reconciliation Statement is prepared by (a) the bank (b) the account holder (c) the auditor (d) the Government.',
           ['The firm compares its own cash book with the bank\'s statement', 'The bank does not prepare it'],
           '(b) the account holder'),
        trap='A: "BRS is a part of the double-entry system" is false (A–R answer (D)): it is only a statement.'))

    cite('Identifies the reasons for difference', 'Detects errors committed in the cash book or by the bank',
         'Ascertains the correct bank balance to be shown in the Balance Sheet', 'Reveals undue delay in clearance',
         'Prevents and detects fraud', "Checks the bank's accuracy", 'Confirms that there is no error/fraud and gives the correct bank balance')
    C.append(card('c13-need', T[1],
        'State the <b>need and importance</b> of preparing a BRS.',
        ul('<b>Reasons</b> for the difference are identified', '<b>Errors</b> in the cash book or by the bank are detected',
           '<b>Correct bank balance</b> for the Balance Sheet', '<b>Delay</b> in clearing / presenting cheques is revealed',
           '<b>Fraud</b> is prevented; a moral check on staff', '<b>Update</b> the cash book for direct debits / credits',
           '<b>Bank\'s accuracy</b> is checked'),
        ex('Case: Sun Traders\' accountant reconciled the cash book (₹40,000 Dr.) with the bank statement (₹46,500 Cr.). State one benefit Sun Traders gets from this.',
           ['Every difference was explained by an item', 'So the two records agree'],
           'It confirms there is no error / fraud and gives the correct bank balance')))

    # ================= Causes of difference =================
    timing = ['Cheques issued but <b>not yet presented</b>', 'Cheques deposited but <b>not yet collected</b>',
              '<b>Direct debits</b>: bank charges, interest on overdraft', '<b>Direct deposits</b> into the account',
              '<b>Interest / dividend collected</b> by the bank', '<b>Direct payments</b> (standing instructions)',
              'Cheques / bills <b>dishonoured</b>']
    cite('Cheques issued but not yet presented for payment', 'Cheques paid into the bank but not yet collected', 'Direct debits made by the bank',
         'Amounts directly deposited in the bank account', 'Interest and dividends collected by the bank', 'standing instructions',
         'Up-Un-DD-ID-DP-D',
         'A: Unpresented cheques are a cause of difference. R: A cheque is recorded in the cash book at the time it is issued. — (A)')
    C.append(card('c13-timing', T[2],
        'List the <b>timing differences</b> that cause the cash book and pass book balances to differ.',
        ul(*timing) + mn('"Up-Un-DD-ID-DP-D", then errors (firm or bank)'),
        ex('A: Unpresented cheques are a cause of difference. R: A cheque is recorded in the cash book at the time it is issued. ' + AR,
           ['The firm credits the cash book on issue', 'The bank debits only when the payee presents it: R explains A'],
           '(A)'),
        note='Firm-only items: unpresented, uncollected cheques. Bank-only items: everything else in the list.'))

    w = near(7200 - 2700, 4500)
    cite('Wrong totalling (casting) of the bank column', 'Recording a bank transaction in the cash column',
         "Crediting / debiting another customer's transaction to the firm's account", 'Receipt overstated by ₹4,500 → CB higher → Minus ₹4,500')
    C.append(card('c13-errors', T[2],
        'What <b>errors</b> by the firm and by the bank cause a difference?',
        ul('<b>Firm</b> (cash book): wrong casting of the bank column; wrong amount, twice, omitted; bank item in the cash column; wrong balance c/f',
           '<b>Bank</b> (pass book): another customer\'s item in our account; wrong amount or twice; wrong totalling or balance'),
        ex('Self-test: a cheque of ₹2,700 received was entered in the cash book as ₹7,200. Starting from the cash book, treatment?',
           [f'Receipt overstated by 7,200 − 2,700 = {n0(w)}', 'So the cash book balance is too HIGH', 'To reach the pass book: deduct'],
           f'Minus {r0(w)}')))

    # ================= Plus / minus rules =================
    r, *_ = brs(25000, 'CB', [('unpresented', 6000, 'unpres'), ('uncollected', 9000, 'uncoll'), ('interest', 500, 'credit')])
    cite('Because of this item, is the balance I am moving TO more or less than the balance I am starting FROM?',
         'Cash book balance ₹25,000 (Dr.)', '25,000 + 6,000 + 500 − 9,000 = ₹22,500')
    C.append(card('c13-logic', T[3],
        'What <b>one question</b> decides whether an item is added or deducted in a BRS? Give the steps.',
        '<div class="lt">"Because of this item, is the balance I am moving <b>to</b> more or less than the balance I am starting <b>from</b>?" More → Plus; less → Minus.</div>' +
        ul('<b>Heading</b> with firm name and date', '<b>Start</b>: favourable balance in Plus, overdraft in Minus',
           '<b>Place</b> each item in Plus or Minus', '<b>Total</b>: Plus − Minus = the other balance (Minus bigger → overdraft)'),
        ex('Self-test: cash book ₹25,000 (Dr.); cheques issued not presented ₹6,000; deposited not collected ₹9,000; interest credited ₹500. Pass book balance?',
           ['Unpresented: the bank has not deducted it yet → PB more → +6,000', 'Interest: only the bank added it → +500',
            'Uncollected: the bank has not added it yet → PB less → −9,000'],
           r0(near(r, 22500)))))

    rows = [('Unpresented cheques', '+', '−'), ('Uncollected cheques', '−', '+'), ('Charges, interest on O/D, direct payment, dishonour', '−', '+'),
            ('Interest / dividend credited, direct deposit, bill collected', '+', '−'), ('CB error: CB too low', '+', '−'),
            ('CB error: CB too high', '−', '+'), ('Bank error: PB too high', '+', '−'), ('Bank error: PB too low', '−', '+')]
    cite('Starting from the cash book balance, cheques deposited but not collected are', '3-(b)')
    cheat('does this item make the OTHER book bigger (+) or smaller (−)?')
    C.append(card('c13-rules', T[3],
        'Give the <b>Plus / Minus rules</b> for each item, starting from the cash book and from the pass book.',
        '<table class="cmp"><tr><th>Item</th><th>From CB</th><th>From PB</th></tr>' +
        ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in rows) + '</table>' +
        mn('"From Cash Book: what the bank hasn\'t seen yet, undo it"; from the pass book, reverse everything'),
        ex('Starting from the cash book balance, cheques deposited but not collected are (a) added (b) deducted (c) ignored (d) shown in amended cash book.',
           ['The firm has already added them in the cash book', 'The bank has not credited them yet: PB is lower'],
           '(b) deducted')))

    cite('When the payment side of the bank column is overcast, starting from cash book, the amount is', '8-(a)',
         'debit side undercast, credit side overcast, payment recorded in excess, receipt recorded short, cheque deposited entered in cash column')
    C.append(card('c13-err-rules', T[3],
        'Which <b>cash-book errors</b> make the cash book balance lower, and which make it higher?',
        ul('<b>CB too low</b> (from CB: Plus): debit side undercast · credit side overcast · payment recorded in excess · receipt recorded short · cheque deposited entered in the cash column',
           '<b>CB too high</b> (from CB: Minus): debit side overcast · credit side undercast · payment recorded short · receipt recorded in excess',
           '<b>Bank errors</b>: wrong credit / debit recorded short → PB too high (Plus); wrong debit / debited twice → PB too low (Minus)'),
        ex('When the payment side of the bank column is overcast, starting from the cash book, the amount is (a) added (b) deducted (c) ignored (d) doubled.',
           ['Payments overstated → cash book balance is too low', 'The pass book is higher → add'],
           '(a) added')))

    m5, *_ = brs(10000, 'CB', [('unpresented', 4000, 'unpres')])
    cite('A: Bank charges are deducted from the cash book balance to find the pass book balance. R: Bank charges reduce the balance in the pass book but are not yet recorded in the cash book. — (A)',
         'Bank balance as per cash book ₹10,000; cheques issued but not presented ₹4,000', '5-(b)')
    C.append(card('c13-direct', T[2],
        'Which items appear <b>only in the pass book</b>, and which <b>only in the cash book</b>, until the other side catches up?',
        ul('<b>Only in the cash book</b>: cheques issued not yet presented; cheques deposited not yet collected',
           '<b>Only in the pass book</b> (lower PB): bank charges, interest on overdraft, direct payments, dishonour',
           '<b>Only in the pass book</b> (higher PB): interest / dividend collected, bills collected, direct deposits'),
        ex('A: Bank charges are deducted from the cash book balance to find the pass book balance. R: Bank charges reduce the balance in the pass book but are not yet recorded in the cash book. ' + AR,
           ['A is true: the bank has already taken them, the firm has not', 'R gives exactly that reason'],
           '(A)'),
        note=f'MCQ: cash book ₹10,000, unpresented cheques ₹4,000 → pass book {r0(near(m5, 14000))} (answer (b)).'))

    m6, *_ = brs(-5000, 'PB', [('bank charges', 200, 'charges')])
    cite('Overdraft as per pass book ₹5,000; bank charges ₹200 not in cash book', '6-(b) [−5,000 + 200 = −4,800]')
    C.append(card('c13-od-quick', T[4],
        'Starting from an <b>overdraft as per pass book</b>, are bank charges added or deducted? Does the overdraft become bigger or smaller?',
        '<div class="lt">Write the overdraft as a minus figure. From the pass book, bank charges are <b>Plus</b> (the cash book has not charged them yet), so the overdraft as per cash book is <b>smaller</b>.</div>',
        ex('Overdraft as per pass book ₹5,000; bank charges ₹200 not in the cash book. Overdraft as per cash book — (a) ₹5,200 (b) ₹4,800 (c) ₹5,000 (d) ₹200.',
           ['Start: −5,000', 'From PB, bank charges: +200', f'−5,000 + 200 = −{n0(-m6)}'],
           f'(b) {r0(near(-m6, 4800))} overdraft')))

    # ================= Worked BRS and overdraft =================
    it1 = [('Cheques issued but not presented', 15600, 'unpres'), ('Cheques deposited but not collected', 22400, 'uncoll'),
           ('Bank charges', 350, 'charges'), ('Interest credited by bank', 1200, 'credit'), ('Direct deposit by customer', 8000, 'credit'),
           ('Insurance premium paid by bank', 4500, 'directpay')]
    r1, pl, mi, P, M = brs(48500, 'CB', it1)
    cite('Balance as per Pass Book = ₹46,050', 'Plus = 48,500 + 15,600 + 1,200 + 8,000 = 73,300; Minus = 22,400 + 350 + 4,500 = 27,250')
    C.append(card('c13-from-cb', T[4],
        'Prepare a BRS <b>starting from a favourable cash book balance</b>: which items are added and which deducted?',
        ul('<b>Add</b>: cheques issued not presented; interest / dividend credited; direct deposits',
           '<b>Deduct</b>: cheques deposited not collected; bank charges; direct payments; dishonour',
           '<b>End</b>: "Balance as per Pass Book (Cr.)"'),
        ex('Arun & Co., cash book ₹48,500 (Dr.) on 31 Mar 2026: unpresented ₹15,600; uncollected ₹22,400; bank charges ₹350; interest credited ₹1,200; direct deposit ₹8,000; insurance paid by bank ₹4,500. (Illustration 1)',
           lines(pl, mi, near(P, 73300), near(M, 27250)) + [f'{n0(P)} − {n0(M)} = {n0(r1)}'],
           label(near(r1, 46050), 'Pass Book (Cr.)'))))

    it2 = [('uncollected (18,000 − 11,500)', 18000 - 11500, 'uncoll'), ('unpresented (25,000 − 9,800)', 25000 - 9800, 'unpres'),
           ('dividend collected', 2400, 'credit'), ('bank charges', 180, 'charges'), ('cheque dishonoured', 3000, 'dishonour'),
           ('electricity bill paid by bank', 2600, 'directpay')]
    r2, pl, mi, P, M = brs(62750, 'PB', it2)
    cite('Balance as per Cash Book = ₹57,430 (Dr.)', 'Cheques deposited but not yet credited (18,000 − 11,500)')
    C.append(card('c13-from-pb', T[4],
        'Prepare a BRS <b>starting from the pass book</b>: how do the treatments change? What about part-presented cheques?',
        ul('<b>Reverse</b> every cash-book rule: unpresented cheques −, uncollected cheques +, bank debits +, bank credits −',
           '<b>Only the outstanding part</b> is a reconciling item: "issued 25,000, presented 9,800" → 15,200',
           '<b>End</b>: "Balance as per Cash Book (Dr.)"'),
        ex('Neha Traders, pass book ₹62,750 (Cr.): deposited ₹18,000, only ₹11,500 credited; issued ₹25,000, ₹9,800 presented; dividend ₹2,400, charges ₹180, cheque dishonoured ₹3,000, electricity ₹2,600 by bank — none in the cash book. (Illustration 2)',
           [f'Uncollected = {n0(near(18000 - 11500, 6500))} (+) · unpresented = {n0(near(25000 - 9800, 15200))} (−)'] +
           lines(pl, mi, near(P, 75030), near(M, 17600)),
           label(near(r2, 57430), 'Cash Book (Dr.)'))))

    it3 = [('unpresented', 14000, 'unpres'), ('uncollected', 9500, 'uncoll'), ('interest on O/D', 2100, 'charges'), ('bank charges', 250, 'charges'),
           ('B/R collected', 6000, 'credit'), ('payment ₹4,200 recorded as ₹2,400', 4200 - 2400, 'cb_high')]
    r3, pl, mi, P, M = brs(-36000, 'CB', it3)
    cite('Overdraft as per Pass Book = ₹29,650', 'the overdraft goes in the Minus column', 'A negative result is "Overdraft as per Pass Book/Cash Book"',
         'If instead you write the overdraft as a positive starting figure in the "Add/Less" format, every item\'s treatment is reversed')
    C.append(card('c13-od', T[4],
        'How is an <b>overdraft</b> handled in a BRS?',
        ul('Put the overdraft in the <b>Minus</b> column; every item then follows the usual rules',
           '<b>Minus &gt; Plus</b> → the answer is an overdraft: "Overdraft as per Pass Book / Cash Book"',
           '<b>Add / Less</b> format with the overdraft as a positive figure reverses every treatment: never mix the two'),
        ex('Patel Brothers, cash book overdraft ₹36,000: unpresented ₹14,000; uncollected ₹9,500; interest on O/D ₹2,100 and charges ₹250 in the pass book only; B/R ₹6,000 collected by bank; a cheque issued ₹4,200 entered as ₹2,400. (Illustration 3)',
           [f'Payment recorded short by {n0(4200 - 2400)} → CB overdraft too small → Minus'] + lines(pl, mi, near(P, 20000), near(M, 49650)) +
           [f'Minus − Plus = {n0(-r3)}'],
           label(near(r3, -29650), 'Pass Book (Dr.)')),
        trap='Read the side: cash book Cr. balance = overdraft; pass book Dr. balance = overdraft.'))

    it4 = [('uncollected', 21000, 'uncoll'), ('unpresented', 16500, 'unpres'), ('interest on O/D', 3200, 'charges'),
           ('interest on investments', 1500, 'credit'), ('cheque debited twice by bank', 2000, 'bank_low'), ('debit side cast short', 1000, 'cb_low')]
    r4, pl, mi, P, M = brs(-45000, 'PB', it4)
    cite('Overdraft as per Cash Book = ₹37,800', "the bank's extra debit makes the pass book overdraft ₹2,000 too large")
    C.append(card('c13-od-pb', T[4],
        'Overdraft <b>as per pass book</b>, with a bank error and a cash-book error: how is each item placed?',
        ul('<b>Overdraft</b> (PB Dr.) in the Minus column', '<b>Reverse</b> the cash-book rules for every item',
           '<b>Bank debited twice</b>: PB overdraft too large → add back', '<b>CB debit side cast short</b>: CB balance too low → Minus'),
        ex('Rao & Sons, pass book overdraft ₹45,000: uncollected ₹21,000; unpresented ₹16,500; interest on O/D ₹3,200 and interest on investments ₹1,500 in the pass book only; a cheque of ₹2,000 debited twice by the bank; debit side of the cash book cast short by ₹1,000. (Illustration 4)',
           lines(pl, mi, near(P, 26200), near(M, 64000)) + [f'Minus − Plus = {n0(-r4)}'],
           label(near(r4, -37800), 'Cash Book (Cr.)'))))

    it5 = [('unpresented (28,000 − 19,500)', 28000 - 19500, 'unpres'), ('uncollected (35,000 − 20,000)', 35000 - 20000, 'uncoll'),
           ('cheque in cash column', 5600, 'cb_low'), ('₹3,400 entered as ₹4,300', 4300 - 3400, 'cb_low'), ('wrong credit by bank', 2000, 'bank_high'),
           ('bank charges', 600, 'charges'), ('cheque dishonoured', 15000, 'dishonour'), ('debit side overcast', 500, 'cb_high')]
    r5, pl, mi, P, M = brs(12000, 'CB', it5)
    cite('Overdraft as per Pass Book = ₹2,100', 'always write the label, not a negative sign alone')
    C.append(card('c13-turn', T[4],
        'A favourable cash book balance can give an <b>overdraft</b> as per pass book. When, and how is it shown?',
        '<div class="lt">If the <b>Minus</b> total exceeds the Plus total, the other balance is an <b>overdraft</b>: write "Overdraft as per Pass Book (Dr.)", not just a minus sign.</div>',
        ex('Iyer Stores, cash book ₹12,000 (Dr.): issued ₹28,000, ₹19,500 presented; deposited ₹35,000, ₹20,000 collected; ₹5,600 cheque entered in the cash column; ₹3,400 cheque issued entered as ₹4,300; bank wrongly credited ₹2,000; charges ₹600; cheque ₹15,000 dishonoured; debit side overcast ₹500. (Illustration 5)',
           [f'Plus: 12,000 + {n0(28000 - 19500)} + 5,600 + {n0(4300 - 3400)} + 2,000 = {n0(near(P, 29000))}',
            f'Minus: {n0(35000 - 20000)} + 600 + 15,000 + 500 = {n0(near(M, 31100))}',
            f'Minus − Plus = {n0(-r5)}'],
           label(near(r5, -2100), 'Pass Book (Dr.)'))))

    # ================= Amended cash book =================
    cite('Items recorded only in the pass book', 'bank charges, interest debited/credited, dividends/bills collected, direct deposits, direct payments, dishonour of cheques/bills',
         'Errors in the cash book (wrong casting, wrong amount, omission, wrong column)', 'Errors committed by the bank',
         'Which item is NOT recorded in the amended cash book?', '4-(c)',
         'A: Errors committed by the bank are corrected in the amended cash book. R: The amended cash book shows the correct bank balance for the Balance Sheet. — (D)')
    C.append(card('c13-amend-what', T[5],
        'Which items go into the <b>amended cash book</b>, and which stay in the BRS?',
        ul('<b>Amended cash book</b>: bank-only items (charges, interest, dividend, bills collected, direct deposits / payments, dishonour) + <b>cash-book errors</b>',
           '<b>BRS</b> (starting from the amended balance): unpresented cheques · uncollected cheques · <b>Errors made by the bank</b>',
           'The <b>amended balance</b> is the bank figure for the Balance Sheet'),
        ex('Which item is NOT recorded in the amended cash book? (a) bank charges (b) interest credited by bank (c) cheques issued but not presented (d) dishonour of cheque.',
           ['(a), (b), (d) are known only from the pass book: the firm must record them', 'An unpresented cheque is already in the cash book'],
           '(c) cheques issued but not presented'),
        trap='The firm never corrects the bank\'s mistakes in its own cash book (A–R answer (D)).'))

    am6 = 30500 + 1350 + 3000 - 450 - 6200 - 4000 - 200
    r6, pl, mi, P, M = brs(near(am6, 24000), 'CB', [('unpresented', 12000, 'unpres'), ('uncollected', 16800, 'uncoll')])
    direct6, *_ = brs(30500, 'CB', [('unpresented', 12000, 'unpres'), ('uncollected', 16800, 'uncoll'), ('charges', 450, 'charges'),
                                    ('interest', 1350, 'credit'), ('dividend', 3000, 'credit'), ('insurance', 6200, 'directpay'),
                                    ('dishonour', 4000, 'dishonour'), ('credit side undercast', 200, 'cb_high')])
    assert direct6 == r6
    cite('Amended cash book balance ₹24,000 (shown in the Balance Sheet); balance as per pass book ₹19,200',
         'doing all seven items directly from ₹30,500 also gives ₹19,200')
    C.append(card('c13-amend', T[5],
        'Prepare the <b>amended cash book</b> and then the BRS: what figures result?',
        '<div class="lt">Amended balance = CB balance + bank credits − bank debits ± cash-book errors. Then BRS = amended balance ± unpresented / uncollected cheques (and bank errors).</div>',
        ex('Fernandes & Co., cash book ₹30,500 (Dr.): unpresented ₹12,000; uncollected ₹16,800; charges ₹450; interest ₹1,350 and dividend ₹3,000 credited; insurance ₹6,200 paid by bank; Rohan\'s cheque ₹4,000 dishonoured; credit side undercast ₹200. (Illustration 6)',
           [f'Amended CB: 30,500 + 1,350 + 3,000 − 450 − 6,200 − 4,000 − 200 = {n0(am6)}',
            f'BRS: {n0(am6)} + 12,000 − 16,800 = {n0(r6)}',
            f'Check: all seven items from 30,500 directly also give {n0(direct6)}'],
           f'Amended cash book {r0(am6)} (Balance Sheet); {label(near(r6, 19200), "Pass Book")}')))

    am7 = -18000 + 5000 - 1800 - 200
    r7, *_ = brs(near(am7, -15000), 'CB', [('unpresented', 9000, 'unpres'), ('uncollected', 6500, 'uncoll')])
    cite('Amended overdraft ₹15,000 (shown as a current liability "Bank overdraft"); overdraft as per pass book ₹12,500')
    C.append(card('c13-amend-od', T[5],
        'Amended cash book with an <b>overdraft</b>: where do the items go and what is shown in the Balance Sheet?',
        ul('<b>Overdraft b/d</b> on the credit side of the bank column', '<b>Interest on O/D, charges</b> → credit side (increase the overdraft)',
           '<b>Direct deposit</b> → debit side (reduces it)', '<b>Amended overdraft</b> = current liability "Bank overdraft"'),
        ex('Mehta Garments, cash book overdraft ₹18,000: interest on O/D ₹1,800 and charges ₹200 debited by bank; Kapil deposited ₹5,000 directly; unpresented ₹9,000; uncollected ₹6,500. (Illustration 7)',
           [f'Amended: −18,000 + 5,000 − 1,800 − 200 = {n0(am7)} → overdraft {n0(-am7)}',
            f'BRS: −{n0(-am7)} + 9,000 − 6,500 = −{n0(-r7)}'],
           f'Amended overdraft {r0(-am7)}; {label(near(r7, -12500), "Pass Book")}')))

    # ================= Matching =================
    cb_dr = [20000, 8000, 6500, 4200]; cb_cr = [5000, 7500, 3800]
    cb_bal = near(sum(cb_dr) - sum(cb_cr), 22400)
    pb = 20000 - 5000 + 8000 - 7500 + 6500 + 3000 - 150 + 420
    r8, pl, mi, P, M = brs(cb_bal, 'CB', [('chq 103 to E not presented', 3800, 'unpres'), ('direct deposit by F', 3000, 'credit'),
                                          ('interest', 420, 'credit'), ("C's cheque not collected", 4200, 'uncoll'), ('bank charges', 150, 'charges')])
    cite('Tick (✓) every item that appears in both books for the same amount', 'unticked in the cash book = not yet in pass book',
         'unticked in the pass book = not yet in cash book', 'agrees with the closing balance of the pass book extract')
    C.append(card('c13-match', T[6],
        'How do you prepare a BRS from <b>extracts</b> of the cash book and the pass book?',
        ul('<b>Tick</b> every item that appears in both books for the same amount',
           '<b>Unticked in the cash book</b> = not yet in the pass book (unpresented / uncollected cheques)',
           '<b>Unticked in the pass book</b> = not yet in the cash book (direct debits / credits)',
           '<b>Check</b>: the result must equal the closing balance of the other extract'),
        ex('Lakshmi Agencies, March 2026: cash book balance ₹22,400; unticked — cheque 103 to E ₹3,800, C\'s cheque ₹4,200 (cash book); direct deposit by F ₹3,000, bank charges ₹150, interest ₹420 (pass book). (Illustration 8)',
           lines(pl, mi, near(P, 29620), near(M, 4350)) + [f'{n0(P)} − {n0(M)} = {n0(r8)} = pass book closing balance {n0(pb)} ✓'],
           label(near(r8, 25270), 'Pass Book (Cr.)'))))

    rc, *_ = brs(40000, 'CB', [('Ravi', 9000, 'unpres'), ('direct', 3000, 'credit'), ('uncleared', 5000, 'uncoll'), ('charges', 500, 'charges')])
    amc = 40000 - 500 + 3000
    cite('40,000 + 9,000 + 3,000 − 5,000 − 500 = ₹46,500', 'Amended cash book: 40,000 − 500 + 3,000 = ₹42,500')
    C.append(card('c13-case', T[5],
        'Case: Sun Traders — cash book ₹40,000 (Dr.), bank statement ₹46,500 (Cr.). Cheque ₹9,000 to Ravi not presented; ₹5,000 deposited not cleared; charges ₹500; customer paid ₹3,000 directly. Reconcile and give the Balance Sheet figure.',
        ul(f'<b>BRS from CB</b>: 40,000 + 9,000 + 3,000 − 5,000 − 500 = {r0(near(rc, 46500))} ✓',
           f'<b>Amended cash book</b>: 40,000 − 500 + 3,000 = {r0(near(amc, 42500))}',
           '<b>Causes</b>: timing differences (firm-only and bank-only items)'),
        ex('What is the correct bank balance to be shown in Sun Traders\' Balance Sheet?',
           ['Only the bank-only items (charges, direct deposit) change the firm\'s own book', 'Unpresented / uncleared cheques stay in the BRS'],
           f'{r0(amc)} (amended cash book)')))

    rs2, *_ = brs(-12000, 'PB', [('uncollected', 4000, 'uncoll'), ('unpresented', 3000, 'unpres')])
    cite('Heading with firm name and date', 'not "for the year"', 'Show partial amounts as (25,000 − 9,800)',
         '−12,000 + 4,000 − 3,000 = −11,000 → overdraft ₹11,000 as per cash book')
    C.append(card('c13-format', T[3],
        'Presentation: what earns the marks in a BRS answer?',
        ul('<b>Heading</b>: "Bank Reconciliation Statement of … as on 31st March, 2026" (firm and date; not "for the year")',
           '<b>Items in words</b>, with partial amounts shown as (25,000 − 9,800)',
           '<b>Columns</b>: S.No. · Particulars · Plus Items · Minus Items',
           '<b>Final label</b>: "Balance / Overdraft as per Pass Book (Cash Book)", with Dr. / Cr.'),
        ex('Self-test: pass book overdraft ₹12,000; cheques deposited not credited ₹4,000; cheques issued not presented ₹3,000. Cash book balance?',
           ['Overdraft in Minus: −12,000', 'From PB: uncollected +4,000; unpresented −3,000'],
           label(near(rs2, -11000), 'Cash Book'))))

    # ================= trap cards =================
    wrong2 = 62750 + 18000 - 25000 + 180 + 3000 + 2600 - 2400
    C.append(trap('t13-partial', T[4],
        work('Neha Traders: pass book ₹62,750; cheques deposited ₹18,000 (₹11,500 credited); cheques issued ₹25,000 (₹9,800 presented); other items +180 +3,000 +2,600 −2,400.',
             ['Plus 18,000 (deposited); Minus 25,000 (issued)', f'Cash book = {n0(wrong2)}']),
        'Only the part not yet presented / collected is a reconciling item.',
        f'Uncollected 18,000 − 11,500 = 6,500; unpresented 25,000 − 9,800 = 15,200 → <b>{label(r2, "Cash Book (Dr.)")}</b>'))

    wrong3 = 36000 + 14000 + 6000 - 9500 - 2100 - 250 - 1800
    C.append(trap('t13-od-mix', T[4],
        work('Patel Brothers: overdraft as per cash book ₹36,000; unpresented 14,000; B/R collected 6,000; uncollected 9,500; interest 2,100; charges 250; payment short-recorded 1,800.',
             ['Start: 36,000', '+ 14,000 + 6,000 − 9,500 − 2,100 − 250 − 1,800', f'Balance as per pass book = {n0(wrong3)}']),
        'An overdraft is a minus starting figure: entered as +36,000 with the normal rules, every item goes the wrong way.',
        f'−36,000 + 14,000 + 6,000 − 9,500 − 2,100 − 250 − 1,800 = −{n0(-r3)} → <b>Overdraft as per Pass Book {r0(-r3)}</b>'))

    C.append(trap('t13-cashcol', T[3],
        work('Iyer Stores: a cheque of ₹5,600 from a customer was deposited in the bank but entered in the cash column. Starting from the cash book:',
             ['The cheque is a receipt', 'The pass book already has it', 'Minus 5,600']),
        'The bank column of the cash book is SHORT by ₹5,600, so the pass book is higher: Plus.',
        'Cheque deposited but entered in the cash column → from CB: <b>Plus ₹5,600</b> (from PB: Minus).'))

    am_ok = 12000 + 5600 + (4300 - 3400) - 600 - 15000 - 500
    am_wrong = am_ok + 2000
    r5b, *_ = brs(am_ok, 'CB', [('unpresented', 28000 - 19500, 'unpres'), ('uncollected', 35000 - 20000, 'uncoll'), ('wrong credit', 2000, 'bank_high')])
    assert r5b == r5
    C.append(trap('t13-bankerr', T[5],
        work('Iyer Stores (cash book ₹12,000 Dr.) prepares an amended cash book: cheque in cash column 5,600; ₹3,400 cheque entered as ₹4,300; charges 600; dishonour 15,000; debit side overcast 500; bank wrongly credited 2,000.',
             ['12,000 + 5,600 + 900 + 2,000 − 600 − 15,000 − 500', f'Amended balance = {n0(am_wrong)}']),
        'A bank error never goes into the amended cash book: the firm does not correct the bank\'s mistakes in its own books.',
        f'Amended balance = <b>{n0(am_ok)}</b>; the ₹2,000 stays in the BRS: {n0(am_ok)} + 8,500 − 15,000 + 2,000 = −{n0(-r5b)} → Overdraft as per Pass Book {r0(-r5b)} ✓'))

    C.append(trap('t13-label', T[4],
        work('Iyer Stores: Plus total 29,000, Minus total 31,100. Final line:',
             [f'29,000 − 31,100 = −{n0(-r5)}', f'Balance as per Pass Book = −{n0(-r5)}']),
        'A negative result is an overdraft: write the label, not a minus sign alone.',
        f'<b>Overdraft as per Pass Book (Dr.) {r0(-r5)}</b>'))

    return C
