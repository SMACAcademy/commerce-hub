"""Ch 10 Special Purpose Books I: Cash Book: revision cards. Rules and answers are tied to the verified Notes
(Accountancy/src/frag/ch10_detail.html, ch10_cheat.html) with h.cite(...). Every cash book on a card is built and balanced here
(totals, Balance c/d and b/d computed), and every closing balance, overdraft, deposit of surplus cash, GST line and petty-cash
column total is tied to the figure the Notes print with h.near(...). Journal entries are drawn with h.je(...)."""

CH = 10
TITLE = 'Special Purpose Books I: Cash Book'
UNIT = '2'
TOPICS = [
    ('Cash book: meaning and features', '2-cash-book-meaning-and-features'),
    ('Kinds of cash book', 'kinds-of-cash-book-cbse-syllabus'),
    ('Simple cash book', '3-simple-single-column-cash-book'),
    ('Posting the cash book', 'posting-the-cash-book-to-the-ledger'),
    ('Cash book with bank column', '4-cash-book-with-bank-column-double-column-cash-'),
    ('Contra entries', 'contra-entries-and-the-letter-c'),
    ('Bank overdraft', 'bank-overdraft-in-the-cash-book'),
    ('Petty cash book', '5-petty-cash-book'),
    ('Cash books compared', 'cash-book-vs-petty-cash-book-simple-vs-double-co'),
]

GAPS = {
    'c10-twohats': '<b>both a book of original entry and a ledger</b>',
    'c10-kinds': '<b>Journal Proper</b>',
    'c10-contra': "<b>'C'</b>",
    'c10-od': '<b>To Balance c/d</b>',
    'c10-imprest': 'Imprest − closing petty cash balance',
    'c10-posting': '<b>By Cash A/c</b>',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows, right=()):
    td = lambda i, x: f'<td style="text-align:right">{x}</td>' if i in right else f'<td>{x}</td>'
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(td(i, x) for i, x in enumerate(r)) + '</tr>' for r in rows) + '</table>')


def tacc(h, name, dr, cr, cd, bd, left='Receipts', rightl='Payments'):
    """a two-sided cash book / account (4 columns, fits a phone); totals, Balance c/d and b/d are COMPUTED.
    Returns (html, balance, side)."""
    a = lambda x: f'<td style="text-align:right">{h.num(x, 0)}</td>'
    td, tc = sum(x for _, x in dr), sum(x for _, x in cr)
    bal = abs(td - tc)
    side = 'Dr' if td > tc else 'Cr' if tc > td else 'nil'
    dr, cr = list(dr), list(cr)
    if side == 'Dr': cr.append((f'{cd} By Balance c/d', bal))
    if side == 'Cr': dr.append((f'{cd} To Balance c/d', bal))
    tot = max(td, tc)
    n = max(len(dr), len(cr))
    dr += [('', None)] * (n - len(dr)); cr += [('', None)] * (n - len(cr))
    cell = lambda p, x: f'<td>{p}</td>' + (a(x) if x is not None else '<td></td>')
    rows = ''.join('<tr>' + cell(*d) + cell(*c) + '</tr>' for d, c in zip(dr, cr))
    rows += f'<tr><td></td><td style="text-align:right"><b>{h.num(tot, 0)}</b></td><td></td><td style="text-align:right"><b>{h.num(tot, 0)}</b></td></tr>'
    if side == 'Dr': rows += f'<tr><td>{bd} To Balance b/d</td>{a(bal)}<td></td><td></td></tr>'
    if side == 'Cr': rows += f'<tr><td></td><td></td><td>{bd} By Balance b/d</td>{a(bal)}</tr>'
    html = (f'<table class="cmp"><tr><th colspan="4" style="text-align:center">Dr. &nbsp; {name} &nbsp; Cr.</th></tr>'
            f'<tr><th>{left}</th><th>₹</th><th>{rightl}</th><th>₹</th></tr>{rows}</table>')
    return html, bal, side


def cards(h):
    card, ex, trap, work, je, num, near = h.card, h.ex, h.trap, h.work, h.je, h.num, h.near
    N, S = 'ch10_detail', 'ch10_cheat'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    n0 = lambda x: num(x, 0)
    pct = lambda x, r: round(x * r / 100, 2)
    C = []

    # ---------------- Meaning and features ----------------
    cite('Cash book is a book in which all transactions relating to cash receipts and cash payments are recorded',
         'credit transactions never enter it', 'Cash column always shows a debit balance (or nil)', 'subsidiary books or special journals',
         'Cash book records: (a) only cash receipts (b) only cash payments (c) all cash receipts and payments', 'Ans (c)')
    C.append(card('c10-meaning', T[0],
        'What is a <b>cash book</b>? State its features.',
        '<div class="lt"><b>Cash book</b> = a book in which all cash receipts and cash payments are recorded in date order, starting with the opening cash balance.</div>' +
        ul('Only <b>cash (and bank)</b> transactions: credit transactions never enter it', 'Receipts → <b>Dr.</b> side "To …"; payments → <b>Cr.</b> side "By …"',
           'Balanced periodically like a ledger account', 'Cash column: always a <b>debit</b> balance (or nil)', 'Both a journal and a ledger: no separate Cash A/c'),
        ex('Cash book records: (a) only cash receipts (b) only cash payments (c) all cash receipts and payments (d) all credit transactions.',
           ['Both sides are used: receipts and payments', 'Credit transactions go to other books'],
           '(c) all cash receipts and payments'),
        note='It is one of the special purpose (subsidiary) books the journal is split into when transactions grow.',
        fig=h.fig(N, 0, 'Sub-division of the journal')))

    cite('JOURNAL + LEDGER = CASH BOOK', 'Cash book is a book of original entry', 'Cash book also serves as a principal book (ledger). Ans (b)',
         'Cash book is: (a) only a subsidiary book (b) only a ledger (c) both a book of original entry and a ledger', 'opening a Cash A/c again would duplicate it')
    C.append(card('c10-twohats', T[0],
        'Why is no Cash Account opened in the ledger when a cash book is kept?',
        '<div class="lt">The cash book is <b>both a book of original entry and a ledger</b>: its entries are the journal entries for cash, and its balance is the Cash A/c balance. '
        'Opening a Cash A/c again would duplicate it; only the <b>other</b> account of each entry is posted.</div>' +
        mn('"Cash Book wears two hats": JOURNAL + LEDGER = CASH BOOK'),
        ex('A: Cash book is a book of original entry. R: Cash book also serves as a principal book (ledger). ' + AR,
           ['A is true: cash transactions are first recorded here', 'R is true too, but being a ledger does not explain why it is a book of original entry'],
           '(b)')))

    cite('Cash/bank balance can be known at any time', 'Saves time: no journal entry + separate posting to Cash A/c', 'Errors and frauds are detected quickly',
         'helps preparing BRS', 'Division of labour', 'its balance is taken directly to the trial balance')
    C.append(card('c10-adv', T[0],
        'State the <b>advantages</b> of keeping a cash book.',
        ul('Cash / bank <b>balance known any time</b>: cash in hand checked daily', '<b>Saves time</b>: no journal entry and no separate posting to Cash A/c',
           '<b>Errors and frauds</b> caught quickly by counting cash', 'Bank column gives the bank balance → helps the <b>BRS</b>', '<b>Division of labour</b>: a cashier keeps it'),
        ex('Give two reasons why the cash book is called a principal book.',
           ['Its balance goes straight to the trial balance', 'The other account of every entry is posted from it, completing double entry'],
           'Its balance goes directly to the TB; postings from it complete the double entry')))

    # ---------------- Kinds ----------------
    q9 = near(10000 - 200, 9800)
    cite('Simple / Single column cash book', 'Cash book with bank column (Double column)', 'Petty cash book', 'Triple column (Cash, Bank, Discount)',
         'Not in syllabus', 'the cash discount (allowed or received) is passed through the Journal Proper',
         '₹9,800 received from a debtor in full settlement of ₹10,000. Cash book shows', 'Ans (b)')
    C.append(card('c10-kinds', T[1],
        'Name the <b>kinds of cash book</b> in the CBSE syllabus. How is cash discount recorded?',
        cmp(['Kind', 'Columns each side', 'Syllabus'],
            [('Simple (single column)', '1: cash', 'In'), ('With bank column (double)', '2: cash, bank', 'In'),
             ('Petty cash book', 'Total + analysis', 'In'), ('Triple column', '3: + discount', 'Not in')]) +
        '<div class="lt">Only the cash actually received or paid goes into the cash book; the discount goes through the <b>Journal Proper</b>.</div>',
        ex('₹9,800 received from a debtor in full settlement of ₹10,000. Cash book shows: (a) ₹10,000 (b) ₹9,800 (c) ₹200 (d) nothing.',
           [f'Cash actually received = ₹{n0(q9)}', f'Discount ₹{n0(10000 - q9)}: Journal Proper (Discount Allowed A/c Dr., To Debtor)'],
           f'(b) ₹{n0(q9)}'),
        trap='Entering the full ₹10,000 when only ₹9,800 came in.'))

    # ---------------- Simple cash book ----------------
    mdr = [('Apr 1 To Balance b/d', 48000), ('Apr 5 To Sales A/c', 22500), ('Apr 10 To Ravi', 9600), ('Apr 20 To Commission A/c', 2000), ('Apr 22 To Sales A/c', 14800)]
    mcr = [('Apr 3 By Purchases A/c', 15000), ('Apr 8 By Wages A/c', 1800), ('Apr 12 By Suresh', 12000), ('Apr 15 By Furniture A/c', 7500),
           ('Apr 18 By Rent A/c', 6000), ('Apr 24 By Drawings A/c', 3000), ('Apr 26 By Stationery A/c', 650), ('Apr 28 By Electricity A/c', 1950),
           ('Apr 30 By Salaries A/c', 8000)]
    m_tbl, m_bal, m_side = tacc(h, 'Cash Book (Meera Traders)', mdr, mcr, 'Apr 30', 'May 1')
    near(sum(x for _, x in mdr), 96900); near(sum(x for _, x in mcr), 55900); near(m_bal, 41000); assert m_side == 'Dr'
    cite('Meera Traders', 'Received ₹9,600 from Ravi in full settlement of ₹10,000', 'Purchased goods on credit from Hari ₹6,000',
         'Cash in hand on 30 April ₹41,000', 'not a cash transaction → Purchases Book')
    C.append(card('c10-simple', T[2],
        'Meera Traders, April: prepare a <b>single column cash book</b> and balance it (opening cash ₹48,000).',
        m_tbl + '<div class="lt">Left out: discount ₹400 on Ravi (Journal Proper) and the credit purchase from Hari ₹6,000 (Purchases Book).</div>',
        ex('How is the closing cash found, and why is the Apr 30 credit purchase from Hari ₹6,000 not entered?',
           [f'Receipts ₹{n0(sum(x for _, x in mdr))} − payments ₹{n0(sum(x for _, x in mcr))} = ₹{n0(m_bal)}',
            'A credit purchase moves no cash → Purchases Book, not cash book'],
           f'Cash in hand ₹{n0(m_bal)} (debit); Hari\'s purchase goes to the Purchases Book'),
        note='Receipts: opening balance, cash sales, from debtors, capital, incomes · Payments: purchases, creditors, expenses, drawings.'))

    o7 = pct(18000, 2.5); i3 = pct(12000, 2.5); pr = pct(10000, 9); ig = pct(8000, 5); rt = pct(6000, 9)
    near(o7, 450); near(i3, 300); near(pr, 900); near(ig, 400); near(rt, 540)
    fdr = [('May 1 To Balance b/d', 20000), ('May 7 To Sales A/c', 18000), ('To Output CGST A/c', o7), ('To Output SGST A/c', o7),
           ('May 18 To Sales A/c', 8000), ('To Output IGST A/c', ig)]
    fcr = [('May 3 By Purchases A/c', 12000), ('By Input CGST A/c', i3), ('By Input SGST A/c', i3), ('May 12 By Printer A/c', 10000),
           ('By Input CGST A/c', pr), ('By Input SGST A/c', pr), ('May 25 By Freight Inward A/c', 1200), ('May 31 By Rent A/c', 6000),
           ('By Input CGST A/c', rt), ('By Input SGST A/c', rt)]
    f_tbl, f_bal, f_side = tacc(h, 'Cash Book (Fresh Mart)', fdr, fcr, 'May 31', 'Jun 1')
    near(sum(x for _, x in fdr), 47300); near(f_bal, 14620); assert f_side == 'Dr'
    cite('Fresh Mart, Chennai', 'Cash sales ₹18,000 + GST 5% (intra-state)', 'place of supply Karnataka, IGST 5%', 'Cash balance on 31 May ₹14,620',
         'Each GST component on its own line')
    C.append(card('c10-gst', T[2],
        'Fresh Mart (Chennai), May: how are GST amounts shown in a simple cash book? Balance it.',
        f_tbl + '<div class="lt">Each tax on its <b>own line</b>, date written once: Output GST on the receipts side, Input GST on the payments side.</div>',
        ex('Work out the GST lines: cash sales ₹18,000 @ 5% intra-state; sale ₹8,000 to Karnataka @ 5%; printer ₹10,000 @ 18% intra-state.',
           [f'18,000 × 2.5% = ₹{n0(o7)} CGST and ₹{n0(o7)} SGST', f'Inter-state → IGST 8,000 × 5% = ₹{n0(ig)}', f'Printer: 10,000 × 9% = ₹{n0(pr)} each'],
           f'To Output CGST/SGST {n0(o7)} each · To Output IGST {n0(ig)} · By Input CGST/SGST {n0(pr)} each'),
        note=f'Closing cash ₹{n0(f_bal)}: receipts ₹{n0(sum(x for _, x in fdr))} − payments ₹{n0(sum(x for _, x in fcr))}.'))

    # ---------------- Posting ----------------
    s_tbl, s_bal, s_side = tacc(h, 'Suresh', [('Apr 12 To Cash A/c (CB)', 12000)], [('Apr 1 By Balance b/d', 18000)], 'Apr 30', 'May 1',
                                left='Particulars', rightl='Particulars')
    near(s_bal, 6000); assert s_side == 'Cr'
    near(9600 + 400, 10000)
    cite('all the account names appearing on the credit side of the cash book are debited', 'Opening and closing balances are not posted',
         'Suresh still to be paid ₹6,000', 'Wages A/c Dr. “To Cash A/c ₹4,200”')
    C.append(card('c10-posting', T[3],
        'How is a cash book <b>posted</b> to the ledger?',
        ul('Dr. side item "To X" → X A/c credit side "<b>By Cash A/c</b>" (or "By Bank A/c")', 'Cr. side item "By Y" → Y A/c debit side "To Cash A/c"',
           'The <b>column</b> decides Cash or Bank; write the cash-book folio (CB) in J.F.', 'Not posted: contra items (C), opening and closing balances'),
        ex('Suresh (creditor) was owed ₹18,000 on 1 April; the cash book shows "By Suresh 12,000" on Apr 12. Post it and balance his account.',
           ['Cr. side item → debit Suresh: "To Cash A/c 12,000"', f'18,000 − 12,000 = ₹{n0(s_bal)} credit balance'],
           f'Suresh: credit balance ₹{n0(s_bal)} (still to be paid)'),
        note='Ravi\'s account closes: By Cash A/c 9,600 (from CB) + By Discount Allowed A/c 400 (from Journal Proper) = 10,000.'))
    C[-1]['a'] += s_tbl

    # ---------------- Cash book with bank column ----------------
    cite('two columns of amount on each side — one for cash and one for bank', 'Cheque received and deposited the same day', 'Day 1: Dr. · Cash; deposit day: contra',
         'Customer deposits directly in our bank; UPI/card receipts', 'A cheque received on 5 May and deposited on 7 May is entered on 5 May in the', 'Ans (b)')
    C.append(card('c10-double', T[4],
        'Cash book with bank column: where do cheques received go?',
        cmp(['Transaction', 'Side · column'],
            [('Cheque received and deposited same day', 'Dr · Bank "To Customer"'), ('Cheque received, deposited later', 'Dr · Cash; contra on deposit day'),
             ('UPI / NEFT / direct deposit by customer', 'Dr · Bank'), ('Cheque / NEFT / UPI paid', 'Cr · Bank "By Party"'),
             ('Cheque (in cash col.) endorsed to creditor', 'Cr · Cash "By Creditor"')]) +
        mn('"Money IN = Dr · Money OUT = Cr · look at WHERE it lands": notes → cash column; cheques deposited, UPI, card → bank column'),
        ex('A cheque received on 5 May and deposited on 7 May is entered on 5 May in the: (a) bank column Dr. (b) cash column Dr. (c) journal proper (d) not recorded.',
           ['On 5 May the cheque is in hand, not in the bank', 'So it goes to the cash column; on 7 May a contra entry moves it to bank'],
           '(b) cash column Dr.')))

    nd = 24500 + 100; near(nd, 24600)
    n_tbl, n_bal, n_side = tacc(h, 'Neha', [('May 1 To Balance b/d', 24500), ('May 16 To Bank A/c', nd)], [('May 7 By Bank A/c', 24500)],
                                'May 31', 'Jun 1', left='Particulars', rightl='Particulars')
    near(n_bal, 24600); assert n_side == 'Dr'
    cite('Neha’s cheque returned dishonoured; bank charged ₹100 as dishonour charges', 'By Neha (24,500 + 100 charges)',
         'When a cheque deposited by us is dishonoured, the bank column is: (a) debited (b) credited', 'Cheque issued to Ramesh dishonoured — entry?',
         'Dr. side, bank column, “To Ramesh”', 'Bank charges are recorded on the')
    C.append(card('c10-bank', T[4],
        'Bank column: how are a <b>dishonoured cheque</b>, bank charges and interest credited recorded?',
        cmp(['Event', 'Entry'],
            [('Our deposited cheque dishonoured', 'Cr · Bank "By Customer" (+ charges)'), ('Cheque we issued dishonoured', 'Dr · Bank "To Supplier"'),
             ('Bank charges / OD interest', 'Cr · Bank "By Bank Charges / Interest"'), ('Interest / dividend credited', 'Dr · Bank "To Interest / Dividend"')]) +
        f'<div class="lt">Neha\'s ₹24,500 cheque is dishonoured and the bank charges ₹100: Cr. bank "By Neha {n0(nd)}" → Neha owes ₹{n0(n_bal)} again.</div>' + n_tbl,
        ex('When a cheque deposited by us is dishonoured, the bank column is: (a) debited (b) credited (c) not affected (d) contra-entered.',
           ['The bank takes the money back out of our account', 'Bank (asset) ↓ → credit side, bank column, "By Customer"'],
           '(b) credited'),
        trap='Dishonour goes on the opposite side to the receipt, and the charges are added to the customer.'))

    a_cd = 25000 + 18000 + o7 * 2 + 12000 + 10000
    a_cc = 15000 + 12000 + 4200
    dep = (a_cd - a_cc) - 5000
    near(a_cd, 65900); near(a_cc, 31200); near(dep, 29700)
    b_dr = 140000 + 15000 + 24500 + 12000 + 16000 + 8000 + 900 + dep
    b_cr = 40000 + pct(40000, 9) * 2 + 30000 + 10000 + nd + 5000 + 6500 + 150 + 18000
    near(b_dr, 246100); near(b_dr - b_cr, 104650)
    kd = 12000 + 38500 - 21300 - 4000; near(kd, 25200)
    cite('Arjun Enterprises', 'Deposited into bank all cash in excess of ₹5,000', 'amount deposited = ₹34,700 − ₹5,000 = ₹29,700 (contra)',
         'Cash at bank ₹1,04,650', 'Opening cash ₹12,000; cash receipts during the week ₹38,500; cash payments ₹21,300', 'deposit = 29,200 − 4,000 = ₹25,200')
    C.append(card('c10-arjun', T[4],
        'Arjun Enterprises, May: the cash column totals ₹65,900 on the Dr. side and ₹31,200 on the Cr. side before 31 May, when all cash above ₹5,000 is deposited. Find the deposit and the closing balances.',
        cmp(['Column', 'Dr ₹', 'Cr ₹', 'Balance'],
            [('Cash', n0(a_cd), n0(a_cc + dep), f'{n0(a_cd - a_cc - dep)} Dr'), ('Bank', n0(b_dr), n0(b_cr), f'{n0(b_dr - b_cr)} Dr')], right=(1, 2)) +
        f'<div class="lt">Deposit = (65,900 − 31,200) − 5,000 = <b>₹{n0(dep)}</b>: a contra entry (C) in both columns.</div>',
        ex('Opening cash ₹12,000; receipts ₹38,500; payments ₹21,300. All cash above ₹4,000 is deposited at the week end. How much, and how is it recorded?',
           [f'Cash available = 12,000 + 38,500 − 21,300 = ₹{n0(kd + 4000)}', f'Deposit = {n0(kd + 4000)} − 4,000 = ₹{n0(kd)}',
            'Dr. bank "To Cash A/c (C)" · Cr. cash "By Bank A/c (C)"'],
           f'₹{n0(kd)}, as a contra entry'),
        note='Show a working note for "deposit all cash above ₹X": examiners give marks for it.'))

    # ---------------- Contra ----------------
    cite('A transaction which affects both the cash and bank columns', 'Only two transactions are contra', 'cash deposited into bank',
         'cash withdrawn from bank for office use', 'Which is a contra entry?', '(b) cash withdrawn from bank for office use', 'Ans (b)',
         'Contra entries are not posted to the ledger', 'Both the debit and credit aspects are already recorded in the cash book')
    C.append(card('c10-contra', T[5],
        'What is a <b>contra entry</b>? Which transactions are contra, and why are they not posted?',
        '<div class="lt">A transaction that affects <b>both</b> the cash and bank columns of the same cash book (one on each side).</div>' +
        ul('<b>Cash deposited into bank</b>: Dr. bank "To Cash A/c" ‖ Cr. cash "By Bank A/c"', '<b>Cash withdrawn from bank for office use</b> (incl. ATM): Dr. cash "To Bank A/c" ‖ Cr. bank "By Cash A/c"',
           "Mark <b>'C'</b> in the L.F. column: both aspects are already inside the cash book, so nothing is posted"),
        ex('Which is a contra entry? (a) cheque received and deposited same day (b) cash withdrawn from bank for office use (c) cash withdrawn for personal use (d) bank charges.',
           ['(a) affects only the bank column (and a customer)', '(c) is drawings; (d) is an expense', '(b) moves money between our own cash and bank'],
           '(b)'),
        fig=h.fig(N, 1, 'never post')))

    kc = 6000 - 4000 + 1500; kb = 50000 + 4000 + 2360 - 1500 - 2000
    near(kc, 3500); near(kb, 52860)
    cite('Kavin runs a stationery shop', 'Cash withdrawn from bank for personal use is a contra entry', 'It affects the bank column only. Ans (d)',
         'Cash = 6,000 − 4,000 + 1,500 = ₹3,500', '= ₹52,860')
    C.append(card('c10-notcontra', T[5],
        'Contra or not? Personal withdrawal from bank · cheque received and deposited the same day · earlier cheque (cash column) now deposited · customer deposits directly in our bank.',
        cmp(['Transaction', 'Contra?', 'Entry'],
            [('Withdrawn for personal use', 'No', 'Cr bank "By Drawings"'), ('Cheque recd. + deposited same day', 'No', 'Dr bank "To Customer"'),
             ('Cheque in cash column now deposited', 'Yes', 'C'), ('Customer pays into our bank', 'No', 'Dr bank "To Customer"')]),
        ex('Kavin: cash ₹6,000, bank ₹50,000. (i) deposits ₹4,000 cash; (ii) customer pays ₹2,360 by UPI; (iii) ₹1,500 from ATM for shop expenses; (iv) ₹2,000 from bank for his child\'s fees. Which are contra? Closing balances?',
           ['Contra: (i) and (iii); (iv) is drawings: Cr. bank "By Drawings A/c"', f'Cash = 6,000 − 4,000 + 1,500 = ₹{n0(kc)}',
            f'Bank = 50,000 + 4,000 + 2,360 − 1,500 − 2,000 = ₹{n0(kb)}'],
           f'(i) and (iii); cash ₹{n0(kc)}, bank ₹{n0(kb)}')))

    # ---------------- Overdraft ----------------
    hb_dr = 25000 + 15000 + 3000; hb_cr = 22000 + 18500 + 30000 + 4000 + 650 + 15000
    od = hb_cr - hb_dr
    hc_dr = 8000 + 30000 + 4000; hc_cr = 25000 + 6000 + 5500
    near(hb_dr, 43000); near(hb_cr, 90150); near(od, 47150); near(hc_dr - hc_cr, 5500)
    cite('Harsh & Co.', 'Opening overdraft → “By Balance b/d” in the Cr. bank column', 'closing overdraft → “To Balance c/d” in the Dr. bank column',
         'Bank overdraft ₹47,150 (credit balance)', 'A credit balance in the bank column means: (a) cash at bank (b) overdraft', 'The bank column may show a credit balance',
         'Bank account is a nominal account', 'bank A/c is personal (artificial)')
    C.append(card('c10-od', T[6],
        'How is a <b>bank overdraft</b> shown in the cash book at the start and at the end of a period?',
        ul('Opening overdraft: <b>Cr.</b> side, bank column, "By Balance b/d"', 'Closing overdraft: <b>Dr.</b> side, bank column, "<b>To Balance c/d</b>"; next period "By Balance b/d"',
           'Only the bank column can do this: the cash column never has a credit balance'),
        ex('Harsh &amp; Co., June: bank column Dr. items 25,000 + 15,000 + 3,000; Cr. items (opening OD 22,000) 22,000 + 18,500 + 30,000 + 4,000 + 650 + 15,000. Result?',
           [f'Dr = ₹{n0(hb_dr)}; Cr = ₹{n0(hb_cr)}', f'Cr bigger by ₹{n0(od)} → overdraft (credit balance)', f'Write "To Balance c/d {n0(od)}" on the Dr. side'],
           f'Bank overdraft ₹{n0(od)}; cash in hand ₹{n0(hc_dr - hc_cr)}'),
        note='A–R: "Bank column may show a credit balance" is true; "Bank A/c is nominal" is false (personal, artificial) → (c).'))

    err = 66500 - 64000; near(err, 2500)
    cite('The cash column of the cash book can never show a credit balance', 'Cash payments can never exceed the cash available', 'Ans (a)',
         'total receipts ₹64,000 and total payments ₹66,500', 'A cash book cannot show a credit balance of ₹2,500')
    C.append(card('c10-cashdr', T[6],
        'Why can the cash column never have a credit balance? What does it mean if it does?',
        ul('Cash paid can never exceed the cash available (opening + receipts): closing cash = opening + receipts − payments ≥ 0',
           'A credit balance in the cash column = an <b>error</b>: a missed receipt, an over-recorded payment, or a bank/credit item in the cash column'),
        ex('A trainee\'s simple cash book shows total receipts ₹64,000 and total payments ₹66,500. What does it show?',
           [f'Payments exceed receipts by ₹{n0(err)}', 'Cash can never be negative'],
           f'An error of ₹{n0(err)} to be located and rectified'),
        note='A–R: "The cash column can never show a credit balance" + "payments can never exceed cash available" → (a).'))

    # ---------------- Petty cash ----------------
    imp = 3000 - 420; near(imp, 2580)
    cite('such a cash book maintained by the petty cashier is called petty cash book', 'Under this system a definite sum (the imprest amount',
         'Reimbursement = Amount spent = Imprest − Closing petty cash balance', 'Imprest ₹3,000; balance at month end ₹420 — reimbursement?', '₹2,580')
    C.append(card('c10-imprest', T[7],
        'What is a <b>petty cash book</b>? Explain the <b>imprest system</b>.',
        '<div class="lt">Small recurring payments (postage, courier, auto fare, cartage, stationery, tea) are made by a <b>petty cashier</b> and recorded in the petty cash book.</div>' +
        ul('<b>Imprest</b>: a fixed sum (e.g. ₹5,000) given to the petty cashier at the start of a period',
           'At the end the chief cashier <b>reimburses exactly the amount spent</b>, so the period starts with the full imprest again',
           'Reimbursement = amount spent = Imprest − closing petty cash balance'),
        ex('Imprest ₹3,000; balance at the month end ₹420. What is reimbursed?',
           ['Amount spent = 3,000 − 420', 'Reimbursement equals the amount spent'],
           f'₹{n0(imp)}'),
        fig=h.fig(N, 2, 'imprest cycle')))

    cite('Saves time and effort of the chief cashier', 'Effective control', 'Convenient posting', 'Petty cashier is accountable',
         'Under the imprest system the petty cashier is reimbursed', '(b) the amount spent', 'the petty cashier starts every period with the same amount')
    C.append(card('c10-pettyadv', T[7],
        'State the <b>advantages</b> of the petty cash book (imprest system).',
        ul('<b>Saves time</b> of the chief cashier', '<b>Control</b>: petty cash never exceeds the imprest; checked at every reimbursement',
           '<b>Easy posting</b>: only periodic column totals are posted', '<b>Accountability</b>: misuse is easily detected'),
        ex('A: Under the imprest system the petty cashier starts every period with the same amount. R: The chief cashier reimburses exactly the amount spent during the period. ' + AR,
           ['A is true', 'R is true and is the reason A happens'],
           '(a)')))

    items = {'Postage &amp; Courier': [120, 250, 175], 'Stationery': [460, 290], 'Conveyance &amp; Cartage': [380, 540, 160],
             'Refreshment': [310, 220], 'Misc.': [450, 300, 180]}
    col = {k: sum(v) for k, v in items.items()}
    tot = sum(col.values()); bal = 5000 - tot
    for k, p in zip(col, (545, 750, 1080, 530, 930)): near(col[k], p)
    near(tot, 3835); near(bal, 1165)
    cite('Sharma & Sons', 'receives an imprest of ₹5,000 on 1 April 2026', '545 + 750 + 1,080 + 530 + 930 = ₹3,835', 'balance ₹1,165')
    C.append(card('c10-analytical', T[7],
        'Sharma &amp; Sons: imprest ₹5,000. April petty payments are entered in a Total column and analysis columns. Show the column totals, the check and the reimbursement.',
        cmp(['Analysis column', '₹'], [(k, n0(v)) for k, v in col.items()] + [('<b>Total column</b>', f'<b>{n0(tot)}</b>'), ('Balance c/d', n0(bal))], right=(1,)) +
        f'<div class="lt">Check: Σ analysis columns = Total column = ₹{n0(tot)}. Reimbursed on 1 May: ₹{n0(tot)} → petty cash back to ₹5,000.</div>',
        ex('Which postings are made from the petty cash book?',
           ['Each analysis-column total is debited to its expense account ("To Petty Cash A/c")', f'Total payments ₹{n0(tot)} are credited to Petty Cash A/c'],
           f'Expense A/cs Dr. (column totals) · Petty Cash A/c Cr. ₹{n0(tot)}'),
        note='Columns: Amount recd. | C.B.F. | Date | Particulars | V. No. | Total | Postage | Stationery | Conveyance | Refreshment | Misc.'))

    cite('Payment to a creditor, purchase of goods/assets, salary, rent are not petty payments', '(Being imprest given to petty cashier)',
         '(Being petty cashier reimbursed the amount spent)')
    C.append(card('c10-pettyje', T[7],
        'Give the journal entries for petty cash (imprest, expenses, reimbursement).',
        je([('Petty Cash A/c', 5000)], [('Cash A/c', 5000)], 'Being imprest given to petty cashier') + '<div style="height:8px"></div>' +
        je([('Postage &amp; Courier A/c', col['Postage &amp; Courier']), ('Stationery A/c', col['Stationery']), ('Conveyance &amp; Cartage A/c', col['Conveyance &amp; Cartage']),
            ('Refreshment A/c', col['Refreshment']), ('Miscellaneous Expenses A/c', col['Misc.'])], [('Petty Cash A/c', tot)], 'Being petty expenses for April') +
        '<div style="height:8px"></div>' + je([('Petty Cash A/c', tot)], [('Cash A/c', tot)], 'Being petty cashier reimbursed the amount spent'),
        ex('Which of these may NOT go through the petty cash book: courier charges, salary, cartage, payment to a creditor?',
           ['Petty cash = small, recurring expenses only', 'Salary, rent, creditors, goods and assets go through the main cash book'],
           'Salary and payment to a creditor'),
        trap='Salary, rent or creditor payments put in the petty cash book lose marks.'))

    # ---------------- Comparisons ----------------
    cite('Chief (head) cashier', 'Only small, recurring payments', 'Only from the chief cashier (imprest & reimbursement)', 'Periodic column totals posted',
         'Usually a memorandum book')
    C.append(card('c10-cbvpcb', T[8],
        'Main cash book vs petty cash book: give five differences.',
        cmp(['Basis', 'Main cash book', 'Petty cash book'],
            [('Kept by', 'Chief cashier', 'Petty cashier'), ('Payments', 'All, large and small', 'Small, recurring only'),
             ('Receipts', 'Many sources', 'Only from chief cashier'), ('Columns', '1–2 each side', 'Total + analysis'),
             ('Posting', 'Each entry', 'Column totals'), ('Status', 'Original entry + ledger', 'Memorandum; Petty Cash A/c in ledger')]),
        ex('Where does the petty cashier get money from?',
           ['Only from the chief cashier', 'The imprest at the start and the reimbursement at the end'],
           'From the chief cashier only (imprest and reimbursement)')))

    cite('Recorded in bank column; no Bank A/c in ledger', 'Not possible', 'Possible (marked ‘C’)', 'Cash always Dr.; bank Dr. or Cr. (overdraft)',
         'it is not a contra entry because there is no bank column')
    C.append(card('c10-svd', T[8],
        'Simple cash book vs cash book with bank column: compare them.',
        cmp(['Basis', 'Simple', 'With bank column'],
            [('Columns each side', 'One (cash)', 'Two (cash, bank)'), ('Bank items', 'Journal + Bank A/c in ledger', 'Bank column; no Bank A/c'),
             ('Contra', 'Not possible', "Possible ('C')"), ('Balance', 'Always Dr (or nil)', 'Cash Dr; bank Dr or Cr (OD)')]),
        ex('Only a simple cash book is kept. Cash ₹10,000 is deposited into the bank. Is it a contra entry?',
           ['There is no bank column', 'Cash book: "By Bank A/c 10,000"; posted to Bank A/c Dr. in the ledger'],
           'No: it is posted to Bank A/c in the ledger')))

    # ---------------- 🪤 trap cards ----------------
    cite('Writing the closing overdraft on the Cr. side as “By Balance c/d” — wrong')
    C.append(trap('t10-od', T[6],
        work(f'Bank column: Dr. ₹{n0(hb_dr)}, Cr. ₹{n0(hb_cr)}. Close it.',
             [f'Overdraft = ₹{n0(od)}', f'Write "By Balance c/d {n0(od)}" on the Cr. side', 'Bring down "To Balance b/d" next month']),
        'A closing overdraft goes on the DEBIT side as "To Balance c/d" (the smaller side), and comes down on the credit side.',
        f'"<b>To Balance c/d</b> {n0(od)}" on the Dr. side (totals {n0(hb_cr)} each); next month "<b>By Balance b/d</b> {n0(od)}" on the Cr. side.'))

    h.cite(S, 'Personal withdrawal treated as contra')
    C.append(trap('t10-personal', T[5],
        work('Kavin withdraws ₹2,000 from the bank for his child\'s school fees. Record it.',
             ['Money moves from bank to cash', 'That is a contra entry', 'Dr. cash "To Bank A/c" ‖ Cr. bank "By Cash A/c", mark C']),
        'Money taken for personal use never reaches the business cash: it is drawings, not contra.',
        'Cr. side, bank column: "<b>By Drawings A/c</b> 2,000" (posted to Drawings A/c).'))

    h.cite(S, 'Full ₹10,000 entered when ₹9,800 received')
    C.append(trap('t10-discount', T[1],
        work('₹9,800 received from a debtor in full settlement of ₹10,000. Record it in the cash book.', ['The debt was ₹10,000', 'Dr. side: "To Debtor 10,000"']),
        'Only cash actually received goes into the cash book; the ₹200 discount goes through the Journal Proper.',
        f'Dr. side: "To Debtor <b>{n0(q9)}</b>"; Journal Proper: Discount Allowed A/c Dr. {n0(10000 - q9)}, To Debtor {n0(10000 - q9)}.'))

    h.cite(S, 'Dishonour entered on wrong side; charges ignored')
    C.append(trap('t10-dishonour', T[4],
        work('Neha\'s cheque for ₹24,500 (deposited on 7 May) is dishonoured; the bank charges ₹100. Record it.',
             ['The cheque comes back to us', 'Dr. side, bank column: "To Neha 24,500"']),
        'The bank takes the money OUT: credit the bank column, and add the charges to what Neha owes.',
        f'Cr. side, bank column: "<b>By Neha {n0(nd)}</b>" (24,500 + 100 charges).'))

    cite('Purchased goods on credit from Hari ₹6,000')
    C.append(trap('t10-credit', T[2],
        work('Meera buys goods on credit from Hari for ₹6,000. Record it in the cash book.', ['Goods were purchased', 'Cr. side: "By Purchases A/c 6,000"']),
        'No cash moved: credit transactions never enter the cash book.',
        'Not in the cash book: record it in the <b>Purchases Book</b> (Purchases A/c Dr., Hari Cr.).'))

    return C
