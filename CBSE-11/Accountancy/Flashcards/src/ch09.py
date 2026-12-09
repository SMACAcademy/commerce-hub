"""Ch 9 Ledger: revision cards. Rules and answers are tied to the verified Notes (Accountancy/src/frag/ch09_detail.html,
ch09_cheat.html) with h.cite(...). Every ledger account on a card is built and balanced here (tacc: totals, Balance c/d, b/d
computed) and its balance tied to the figure the Notes print with h.near(...); so are the trial-balance totals and the
missing figures."""

CH = 9
TITLE = 'Ledger'
UNIT = '2'
TOPICS = [
    ('Ledger and its utility', '1-meaning-of-ledger-and-account'),
    ('Format: To, By, J.F.', '2-format-of-a-ledger-account'),
    ('Posting from the journal', '3-posting-from-the-journal-to-the-ledger'),
    ('Compound and opening entries', 'posting-compound-entries-and-the-opening-entry'),
    ('Balancing an account', '4-balancing-an-account'),
    ('Nature of balances', 'nature-of-balances'),
    ('Classification of accounts', '5-classification-of-ledger-accounts'),
    ('Journal vs ledger', '6-journal-vs-ledger'),
    ('Ledger accounts in practice', '7-solved-illustrations'),
]

GAPS = {
    'c09-ledger': '<b>principal book</b>',
    'c09-format': '<b>By</b>',
    'c09-posting': 'the <b>other</b> account',
    'c09-balancing': '<b>smaller</b> side',
    'c09-perm': '<b>Temporary</b>',
    'c09-jvl': 'Analytical',
}

AR = '(A) both true, R explains A · (B) both true, R does not explain A · (C) A true, R false · (D) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def tacc(h, name, dr, cr, cd='Apr 30', bd='May 1'):
    """a two-sided ledger account (4 columns, fits a phone): the balance c/d, the totals and the balance b/d are COMPUTED.
    dr / cr = [(particulars with date, amount)]; returns (html, balance, side 'Dr' | 'Cr' | 'nil')"""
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
            f'<tr><th>Particulars</th><th>₹</th><th>Particulars</th><th>₹</th></tr>{rows}</table>')
    return html, bal, side


def cards(h):
    card, ex, trap, work, num, near = h.card, h.ex, h.trap, h.work, h.num, h.near
    N, S = 'ch09_detail', 'ch09_cheat'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    n0 = lambda x: num(x, 0)
    C = []

    # ---------------- Ledger and utility ----------------
    cite('The ledger is the principal book of the accounting system (book of final / secondary entry)', 'collection of all the accounts',
         'Posting is the process of transferring the entries from the books of original entry (journal) to the ledger',
         'king of all books', 'The ledger is a book of: (a) original entry (b) final entry', '[b]')
    C.append(card('c09-ledger', T[0],
        'What is a <b>ledger</b>? What is <b>posting</b>?',
        '<div class="lt"><b>Ledger</b> = the <b>principal book</b> of accounts (book of final / secondary entry): a collection of all the accounts, '
        'personal, real and nominal. It is an <b>analytical</b> record.</div>' +
        ul('<b>Posting</b> = transferring entries from the journal to the ledger accounts',
           'Only the ledger shows the <b>net balance</b> of each account ("How much does Pooja owe us?"), so it is the "king of all books"'),
        ex('The ledger is a book of: (a) original entry (b) final entry (c) chronological record (d) cash only.',
           ['The journal is the book of original entry', 'Entries reach the ledger last, account by account'],
           '(b) final entry')))

    cite('Gives the net position of each account', 'Basis for preparing the Trial Balance', 'Shows total sales, purchases, expenses, incomes',
         'Balances of assets, liabilities and capital → Balance Sheet', 'Helps management decisions and control', 'Why is the ledger called the principal book?',
         'the trial balance and financial statements are prepared from it')
    C.append(card('c09-utility', T[0],
        'State the <b>utility</b> (advantages) of the ledger.',
        ul('<b>Net position</b> of each account: debtors, creditors, cash, bank', 'Basis of the <b>Trial Balance</b> (arithmetical accuracy)',
           'Totals of sales, purchases, expenses, incomes → <b>Trading and P&amp;L A/c</b>', 'Balances of assets, liabilities, capital → <b>Balance Sheet</b>',
           '<b>Control</b> and decisions (follow up overdue debtors)', 'Complete information about an account at <b>one place</b>'),
        ex('Why is the ledger called the principal book?',
           ['The final position of every account is found only in the ledger', 'The trial balance and financial statements are prepared from it'],
           'Because it alone gives each account\'s final balance, and the TB and financial statements come from it')))

    # ---------------- Format ----------------
    cite('Debit side entries begin with “To”', 'credit side entries with “By”', 'Page number of the journal from which the entry is posted',
         'J.F. column of the ledger records: (a) page of the ledger (b) page of the journal', '[b]', 'running-balance (three-column) form')
    C.append(card('c09-format', T[1],
        'Draw the format of a ledger account. What do <b>To</b>, <b>By</b> and <b>J.F.</b> mean?',
        '<div class="lt" style="text-align:center"><b>Dr. — Name Account — Cr.</b></div>' +
        cmp(['Each side', 'What is written'],
            [('Date', 'Date of the transaction; year at the top'), ('Particulars', 'The OTHER account: Dr side "To …", Cr side "<b>By</b> …"'),
             ('J.F.', 'Journal Folio: journal page it came from'), ('Amount', 'Amount debited / credited')]),
        ex('J.F. column of the ledger records: (a) page of the ledger (b) page of the journal (c) voucher number (d) date.',
           ['J.F. = Journal Folio', 'It points back to the journal page the entry came from'],
           '(b) page of the journal'),
        note='Computerised books also use a running-balance (three-column) form; CBSE uses the two-sided T-form unless asked.'))

    cite('L.F. (in the journal) = page of the ledger where the account is posted', 'J.F. (in the ledger) = page of the journal from where it came',
         'Both are filled at the time of posting', 'L.F. column in the journal is filled up at the time of posting', 'L.F. records the page number of the journal')
    C.append(card('c09-lfjf', T[1],
        'L.F. and J.F.: what does each record, and when are they filled?',
        cmp(['Folio', 'Kept in', 'Records'],
            [('L.F.', 'Journal', 'Ledger page where posted'), ('J.F.', 'Ledger', 'Journal page it came from')]) +
        '<div class="lt">Both are filled <b>at the time of posting</b>; together they let you trace an entry both ways and show posting is complete.</div>',
        ex('A: L.F. column in the journal is filled up at the time of posting. R: L.F. records the page number of the journal. ' + AR,
           ['A is true', 'R is false: L.F. records the LEDGER page (J.F. records the journal page)'],
           '(C)')))

    # ---------------- Posting ----------------
    cite('Each account names the other account; the amount goes on the same side as in the journal',
         'Entry “Rent A/c Dr. To Cash A/c ₹5,000” — in Cash A/c it appears as', '(d) To Cash A/c. [b]')
    h.cite(S, 'Always write the', 'account; amount on the same side as in the journal')
    C.append(card('c09-posting', T[2],
        'What is the <b>posting rule</b>? Journal: X A/c Dr. To Y A/c. What goes in X A/c and in Y A/c?',
        ul('In <b>X A/c</b> (debit side): "<b>To Y A/c</b>"', 'In <b>Y A/c</b> (credit side): "<b>By X A/c</b>"',
           'Always write the <b>other</b> account; the amount goes on the same side as in the journal'),
        ex('Entry "Rent A/c Dr. To Cash A/c ₹5,000": in Cash A/c it appears as (a) To Rent A/c (b) By Rent A/c (c) By Cash A/c (d) To Cash A/c.',
           ['Cash is credited → credit side of Cash A/c → "By"', 'Name the other account: Rent'],
           '(b) By Rent A/c'),
        fig=h.fig(N, 0, 'One journal entry')))

    cite('Locate in the ledger the account to be debited', 'Enter the date of transaction', 'prefixed by “To”', 'Enter the page number of the journal in the J.F. column',
         'credit side, prefix “By” + name of the debited account', 'Drawings A/c Dr. To Purchases A/c ₹2,000',
         'Drawings A/c Dr. side: To Purchases A/c 2,000; Purchases A/c Cr. side: By Drawings A/c 2,000')
    C.append(card('c09-steps', T[2],
        'What are the NCERT <b>steps of posting</b> a journal entry?',
        '<ol class="ls"><li><b>Locate</b> the account debited in the journal</li><li>Enter the <b>date</b> on its debit side</li>'
        '<li>Particulars: the <b>credited</b> account, prefixed "To"</li><li>Journal page in <b>J.F.</b> (ledger page in the journal\'s L.F.)</li>'
        '<li>Enter the <b>amount</b> on the debit side</li><li><b>Repeat</b> for the account credited: credit side, "By" + the debited account</li></ol>',
        ex('Post: "Drawings A/c Dr. To Purchases A/c ₹2,000".',
           ['Drawings is debited → its debit side: "To Purchases A/c 2,000"', 'Purchases is credited → its credit side: "By Drawings A/c 2,000"'],
           'Drawings A/c Dr side: To Purchases A/c 2,000 · Purchases A/c Cr side: By Drawings A/c 2,000')))

    # ---------------- Compound and opening ----------------
    g_tbl, g_bal, g_side = tacc(h, 'Gaurav\'s Account',
                                [('Apr 15 To Bank A/c', 29500), ('Apr 15 To Discount Recd. A/c', 500), ('Apr 26 To Purchases Return A/c', 2000)],
                                [('Apr 5 By Purchases A/c', 50000)])
    near(g_bal, 18000); assert g_side == 'Cr'
    cite('Gaurav Dr. 30,000 To Bank 29,500, To Discount Received 500', 'some books allow one line “By Sundries”',
         'Sohan Dr. ₹10,000 To Bank A/c ₹9,800, To Discount Received A/c ₹200', 'Bank A/c credit side “By Sohan ₹9,800”')
    C.append(card('c09-compound', T[3],
        'How is a <b>compound entry</b> posted? Show Gaurav\'s account (Isha Traders): bought ₹50,000; paid ₹29,500 in full settlement of ₹30,000; returned ₹2,000.',
        '<div class="lt">One line <b>per other account</b>, each with its own amount (never the compound total).</div>' + g_tbl,
        ex('Journal: "Sohan Dr. 10,000 To Bank A/c 9,800, To Discount Received A/c 200". The accountant wrote "By Sohan 10,000" in Bank A/c. Correct it.',
           ['Bank was credited with 9,800 only → Bank A/c: "By Sohan 9,800"', 'Discount Received A/c: "By Sohan 200"',
            'Sohan\'s A/c debit side: "To Bank A/c 9,800" and "To Discount Received A/c 200"'],
           'Post each amount separately: 9,800 in Bank A/c, 200 in Discount Received A/c'),
        note=f'Gaurav\'s balance: credits 50,000 − debits {n0(50000 - g_bal)} = ₹{n0(g_bal)} Cr (we still owe him).'))

    cite('assets are posted on the debit side as “To Balance b/d” and liabilities/capital on the credit side as “By Balance b/d”',
         'Opening debit balance of a debtor is entered as: (a) By Balance b/d (b) To Balance b/d', '[b]')
    C.append(card('c09-opening', T[3],
        'How are the balances of the <b>opening entry</b> posted?',
        ul('<b>Assets</b> (and debtors): debit side, "<b>To Balance b/d</b>"', '<b>Liabilities and capital</b>: credit side, "<b>By Balance b/d</b>"',
           'Not "To Capital A/c": opening balances are not transactions of the year'),
        ex('Opening debit balance of a debtor is entered as: (a) By Balance b/d (b) To Balance b/d (c) To Capital A/c (d) By Capital A/c.',
           ['A debtor is an asset → debit side → "To"', 'Opening figures are written as Balance b/d'],
           '(b) To Balance b/d'),
        trap='Posting opening balances as "To Capital A/c" loses marks.'))

    # ---------------- Balancing ----------------
    sdr, scr = 84000, 61500
    sb = near(sdr - scr, 22500)
    cite('Balancing means finding the difference between the totals of the two sides', 'Write it on the smaller side as “Balance c/d” (last date)',
         'Bring it down on the opposite side as “Balance b/d” (first date of next period)', 'Cash A/c: Dr. total ₹84,000; Cr. total ₹61,500. Balance?',
         'Debit balance ₹22,500 — By Balance c/d on credit side')
    C.append(card('c09-balancing', T[4],
        'What are the five steps of <b>balancing</b> an account?',
        '<ol class="ls"><li><b>Total</b> both sides (rough)</li><li>Difference = larger − smaller</li>'
        '<li>Write it on the <b>smaller</b> side as "Balance <b>c/d</b>" (last date)</li><li>Total both sides: equal, on the <b>same line</b>, double-ruled</li>'
        '<li>Bring it down on the <b>opposite</b> side as "Balance <b>b/d</b>" (first date of next period)</li></ol>',
        ex('Cash A/c: Dr. total ₹84,000; Cr. total ₹61,500. Find the balance and say where c/d is written.',
           [f'Difference = 84,000 − 61,500 = ₹{n0(sb)}', 'Debit side is bigger → debit balance', 'c/d goes on the smaller (credit) side'],
           f'Debit balance ₹{n0(sb)}: "By Balance c/d" on the credit side, then "To Balance b/d"')))

    sohan = near(32000 - 25000, 7000)
    cite('Both totals equal', 'Nil balance (account closed)', 'Just total both sides; no c/d or b/d', 'Bina’s A/c has equal sides',
         'Sohan’s account had debit ₹25,000 and credit ₹32,000', 'Credit balance ₹7,000')
    C.append(card('c09-sides', T[4],
        'Debit total &gt; credit total, credit total &gt; debit total, or equal: what is the balance and where is it written?',
        cmp(['Situation', 'Balance', 'Written'],
            [('Dr &gt; Cr', 'Debit', '"By Balance c/d" (Cr side) → "To Balance b/d"'), ('Cr &gt; Dr', 'Credit', '"To Balance c/d" (Dr side) → "By Balance b/d"'),
             ('Equal', 'Nil (closed)', 'Only totals; no c/d, no b/d')]),
        ex('At the month end Sohan\'s account has debit ₹25,000 and credit ₹32,000. What is the balance and how is it shown?',
           [f'32,000 − 25,000 = ₹{n0(sohan)}; credit side bigger → credit balance', '"To Balance c/d" on the debit side; next month "By Balance b/d"'],
           f'Credit balance ₹{n0(sohan)}: Sohan is a creditor'),
        trap='The account has the balance of the BIGGER side, though "Balance c/d" is written on the smaller side.'))

    cite('c/d = carried down', 'b/d = brought down', '(carried/brought forward) are used when totals are carried to the next page',
         'If the credit side of an account exceeds the debit side, the account has a', '(d) b/d balance. [b]')
    C.append(card('c09-cdbd', T[4],
        'What do <b>c/d, b/d, c/f</b> and <b>b/f</b> mean?',
        ul('<b>c/d</b> = carried down · <b>b/d</b> = brought down: an account\'s balance into the next period',
           '<b>c/f</b> = carried forward · <b>b/f</b> = brought forward: page totals carried to the next page',
           'Dates: c/d on the <b>last</b> day; b/d on the <b>first</b> day of the next period'),
        ex('If the credit side of an account exceeds the debit side, the account has a: (a) debit balance (b) credit balance (c) nil balance (d) b/d balance.',
           ['The balance is named after the bigger side', 'Credit side is bigger'],
           '(b) credit balance')))

    # ---------------- Nature of balances ----------------
    cite('Assets & Expenses sit LEFT, Liabilities & Incomes sit RIGHT', 'Debit (if overdraft: Credit)',
         'Which account normally shows a credit balance? (a) Drawings (b) Purchases (c) Discount received', '[c]',
         'A bank overdraft gives Bank A/c a: (a) debit balance (b) credit balance', 'A creditor’s account normally shows a credit balance',
         'Liabilities increase on the credit side')
    C.append(card('c09-nature', T[5],
        'Which accounts normally have a <b>debit</b> balance and which a <b>credit</b> balance? Where do they go?',
        cmp(['Account', 'Balance', 'Goes to'],
            [('Assets, debtors, drawings', 'Debit', 'Balance Sheet'), ('Expenses, losses, purchases, sales return, disc. allowed', 'Debit', 'Trading / P&amp;L'),
             ('Liabilities, creditors, capital', 'Credit', 'Balance Sheet'), ('Incomes, gains, sales, purchases return, disc. received', 'Credit', 'Trading / P&amp;L'),
             ('Bank', 'Debit (overdraft: Credit)', 'Balance Sheet')]) +
        mn('"Assets &amp; Expenses sit LEFT, Liabilities &amp; Incomes sit RIGHT"'),
        ex('Which account normally shows a credit balance? (a) Drawings (b) Purchases (c) Discount received (d) Wages.',
           ['Drawings, purchases, wages: debit balances', 'Discount received is a gain → credit'],
           '(c) Discount received'),
        note='Cash can only ever have a debit balance; a bank overdraft gives Bank A/c a credit balance.'))

    # Isha Traders: every balance comes from the Notes' accounts; totals must agree
    isha = {'Cash A/c': ((200000 + 18000 + 20000) - (120000 + 8000 + 5000), 'Dr'), 'Bank A/c': (120000 - (25000 + 29500 + 10000), 'Dr'), 'Capital A/c': (200000, 'Cr'), 'Purchases A/c': (50000, 'Dr'),
            'Gaurav': (g_bal, 'Cr'), 'Pooja': (36000 - 20000, 'Dr'), 'Sales A/c': (36000 + 18000, 'Cr'), 'Furniture A/c': (25000, 'Dr'),
            'Discount Received A/c': (500, 'Cr'), 'Rent A/c': (8000, 'Dr'), 'Drawings A/c': (5000, 'Dr'), 'Purchases Return A/c': (2000, 'Cr'),
            'Salaries A/c': (10000, 'Dr')}
    tdr = sum(v for v, s in isha.values() if s == 'Dr'); tcr = sum(v for v, s in isha.values() if s == 'Cr')
    near(tdr, 274500); near(tcr, 274500); assert 7200 - 6700 == 2 * 250
    I = lambda k: isha[k][0]
    near(isha['Cash A/c'][0], 105000); near(isha['Bank A/c'][0], 55500)
    cite('Check — balances agree (preview of Trial Balance, Ch 14)', '2,74,500', '5,05,000')
    C.append(card('c09-check', T[5],
        'After posting and balancing, how do you check the ledger? Show it for Isha Traders.',
        '<div class="lt">List every balance: debit balances in one column, credit balances in the other. The totals must agree (the Trial Balance, Ch 14).</div>' +
        cmp(['Debit balances', '₹', 'Credit balances', '₹'],
            [('Cash, Bank', n0(isha['Cash A/c'][0] + isha['Bank A/c'][0]), 'Capital', n0(200000)),
             ('Purchases, Furniture', n0(I('Purchases A/c') + I('Furniture A/c')), 'Sales', n0(isha['Sales A/c'][0])),
             ('Pooja (debtor)', n0(isha['Pooja'][0]), 'Gaurav (creditor)', n0(g_bal)),
             ('Rent, Salaries, Drawings', n0(I('Rent A/c') + I('Salaries A/c') + I('Drawings A/c')), 'Disc. recd., Purch. return', n0(I('Discount Received A/c') + I('Purchases Return A/c'))),
             ('<b>Total</b>', f'<b>{n0(tdr)}</b>', '<b>Total</b>', f'<b>{n0(tcr)}</b>')]),
        ex('Neha\'s cash account shows a debit balance of ₹7,200 but the cashier counts only ₹6,700. What could explain it?',
           [f'Difference = 7,200 − 6,700 = ₹{n0(7200 - 6700)}', f'A ₹250 payment posted on the debit side instead of the credit side changes the balance by 2 × 250 = ₹{n0(2 * 250)}',
            'Re-total both sides; check every cash entry is posted (J.F./L.F. filled)'],
           'Re-total, check postings, and look for a ₹250 item posted on the wrong side')))

    # ---------------- Classification ----------------
    cite('Permanent accounts — assets, liabilities and capital', 'Temporary accounts — revenue and expense accounts',
         'Permanent accounts are: (a) closed to P&L (b) balanced and carried forward', '[b]', 'By Trading A/c (transfer)')
    C.append(card('c09-perm', T[6],
        'Permanent vs temporary accounts: what are they, and what happens to each at the year end?',
        cmp(['Type', 'Accounts', 'Year end'],
            [('Permanent', 'Assets, liabilities, capital', 'Balanced, carried forward → Balance Sheet'),
             ('<b>Temporary</b>', 'Revenues and expenses', 'Closed to Trading / P&amp;L A/c')]) +
        '<div class="lt">Closing Wages A/c: Mar 31 "By Trading A/c (transfer) 6,000": no b/d.</div>',
        ex('Permanent accounts are: (a) closed to P&amp;L (b) balanced and carried forward (c) ignored (d) shown in Trading A/c.',
           ['Assets, liabilities and capital continue into the next year', 'So they are balanced and their balances carried forward'],
           '(b) balanced and carried forward')))

    cite('natural (Ramesh), artificial (SBI, Infosys Ltd), representative', 'Debtors’ (Sales) Ledger', 'Creditors’ (Purchases/Bought) Ledger', 'General Ledger',
         'Nominal accounts are carried forward to the next year', 'Nominal accounts are temporary accounts closed by transfer to Trading/P&L A/c')
    C.append(card('c09-class', T[6],
        'Classify ledger accounts by nature. How is the ledger divided in a large firm?',
        ul('<b>Personal</b>: natural (Ramesh), artificial (SBI), representative (outstanding salaries, prepaid rent, capital, drawings)',
           '<b>Real</b>: tangible (cash, furniture, stock), intangible (goodwill, patents)', '<b>Nominal</b>: expenses, losses, incomes, gains',
           '<b>Sub-ledgers</b>: Debtors\' (sales) · Creditors\' (bought) · General ledger'),
        ex('A: Nominal accounts are carried forward to the next year. R: Nominal accounts are temporary accounts closed by transfer to Trading/P&amp;L A/c. ' + AR,
           ['A is false: they are closed, not carried forward', 'R is true'],
           '(D)')))

    # ---------------- Journal vs ledger ----------------
    cite('Book of first (original) entry', 'Book of second (final) entry', 'Chronological — date-wise', 'Analytical — account-wise',
         'Greater value as evidence (original record)', 'The journal has greater value as legal evidence than the ledger', 'The journal is the book of original entry')
    C.append(card('c09-jvl', T[7],
        'Journal vs ledger: give six differences.',
        cmp(['Basis', 'Journal', 'Ledger'],
            [('Entry', 'First (original)', 'Second (final)'), ('Record', 'Chronological', 'Analytical'), ('Process', 'Journalising', 'Posting'),
             ('Balances', 'Not shown', 'Shown'), ('Evidence', 'Greater', 'Less'), ('Folio', 'L.F.', 'J.F.')]),
        ex('A: The journal has greater value as legal evidence than the ledger. R: The journal is the book of original entry. ' + AR,
           ['A is true', 'R is true and explains A: the original record is the better evidence'],
           '(A)')))

    # ---------------- Ledger accounts in practice ----------------
    c_tbl, c_bal, c_side = tacc(h, 'Cash Account',
                                [('Apr 1 To Capital A/c', 200000), ('Apr 10 To Sales A/c', 18000), ('Apr 18 To Pooja', 20000)],
                                [('Apr 3 By Bank A/c', 120000), ('Apr 20 By Rent A/c', 8000), ('Apr 24 By Drawings A/c', 5000)])
    near(c_bal, 105000); assert c_side == 'Dr'
    bk = 120000 - (25000 + 29500 + 10000); near(bk, 55500)
    cite('Isha Traders', 'Isha started business with cash ₹2,00,000', 'Received ₹20,000 cash from Pooja on account', '2,38,000', '1,05,000')
    C.append(card('c09-cash', T[8],
        'Isha Traders, April: capital ₹2,00,000 cash; ₹1,20,000 deposited in bank; cash sales ₹18,000; ₹20,000 from Pooja; rent ₹8,000; drawings ₹5,000. Prepare and balance the Cash Account.',
        c_tbl,
        ex('Bank A/c: ₹1,20,000 deposited; paid furniture ₹25,000, Gaurav ₹29,500 and salaries ₹10,000 by cheque. Balance?',
           ['Dr side = ₹1,20,000', f'Cr side = 25,000 + 29,500 + 10,000 = ₹{n0(64500)}', f'Balance = ₹{n0(bk)} (Dr)'],
           f'Debit balance ₹{n0(bk)}: "By Balance c/d" Apr 30, "To Balance b/d" May 1'),
        note='Cash receipts go on the debit side, payments on the credit side.'))

    a_tbl, a_bal, a_side = tacc(h, 'Anil\'s Account', [('Apr 1 To Balance b/d', 30000), ('Apr 3 To Sales A/c', 40000)],
                                [('Apr 6 By Cash A/c', 29400), ('Apr 6 By Discount Allowed A/c', 600)])
    near(a_bal, 40000); assert a_side == 'Dr'
    hc = (25000 + 29400 + 30000) - (6000 + 40000); near(hc, 38400)
    cite('Received cash ₹29,400 from Anil in full settlement of his opening balance', 'the new credit sale of ₹40,000 is the closing balance', '38,400')
    C.append(card('c09-anil', T[8],
        'Harish Stores: Anil owed ₹30,000 on 1 April; goods sold to him ₹40,000 on 3 April; he paid ₹29,400 cash in full settlement of the opening balance. Prepare his account.',
        a_tbl,
        ex('Harish Stores\' Cash A/c: opening ₹25,000, from Anil ₹29,400, cash sales ₹30,000; wages ₹6,000, deposited ₹40,000. Balance?',
           [f'Dr = 25,000 + 29,400 + 30,000 = ₹{n0(84400)}', f'Cr = 6,000 + 40,000 = ₹{n0(46000)}', f'Balance = ₹{n0(hc)} (Dr)'],
           f'Debit balance ₹{n0(hc)}'),
        note='The opening balance is posted as "To Balance b/d"; discount allowed ₹600 clears the rest of the ₹30,000.'))

    r_tbl, r_bal, r_side = tacc(h, 'Ramesh\'s Account',
                                [('May 6 To Cash A/c', 11800), ('May 6 To Discount Recd. A/c', 12000 - 11800), ('May 15 To Purchases Return A/c', 1000), ('May 20 To Cash A/c', 10000)],
                                [('May 1 By Balance b/d', 12000), ('May 3 By Purchases A/c', 18000)], cd='May 31', bd='June 1')
    near(r_bal, 7000); assert r_side == 'Cr'
    rc = (15000 + 22000) - (11800 + 5000 + 10000 + 3000); near(rc, 7200)
    cite('Paid Ramesh ₹11,800 in cash in full settlement of the opening balance', 'credit balance ₹7,000 (we still owe him)', 'debit balance ₹7,200')
    C.append(card('c09-ramesh', T[8],
        'May: owed Ramesh ₹12,000; bought ₹18,000 from him; paid ₹11,800 in full settlement of the opening balance; returned ₹1,000; paid ₹10,000 on account. Prepare Ramesh\'s account.',
        r_tbl,
        ex('Cash A/c for May: opening ₹15,000, cash sales ₹22,000; paid Ramesh ₹11,800 and ₹10,000, cash purchases ₹5,000, wages ₹3,000. Balance?',
           [f'Receipts = 15,000 + 22,000 = ₹{n0(37000)}', f'Payments = 11,800 + 5,000 + 10,000 + 3,000 = ₹{n0(29800)}', f'Balance = ₹{n0(rc)} (Dr)'],
           f'Debit balance ₹{n0(rc)}'),
        note=f'Discount received = 12,000 − 11,800 = ₹{n0(12000 - 11800)}; credit balance ₹{n0(r_bal)}: Ramesh is still a creditor.'))

    s_tbl, s_bal, s_side = tacc(h, 'Sharma Bros\' Account', [('Apr 14 To Bank A/c', 118000)],
                                [('Apr 4 By Purchases A/c', 100000), ('Apr 4 By Input CGST A/c', 9000), ('Apr 4 By Input SGST A/c', 9000)])
    assert s_side == 'nil'
    icg = 9000 + 4500; near(icg, 13500)
    cite('Neel Traders', 'Purchased goods from Sharma Bros, Jaipur ₹1,00,000 + GST @ 18% on credit', 'Paid Sharma Bros the full amount by cheque',
         'Input CGST and Input SGST have debit balances (₹13,500 each — tax credit available)')
    C.append(card('c09-gst', T[8],
        'Neel Traders bought goods from Sharma Bros ₹1,00,000 + GST 18% (intra-state) on credit and later paid in full. Post Sharma Bros\' account.',
        s_tbl + '<div class="lt">Many debits, one credit: one line per debited account. Equal sides → only totals (nil balance).</div>',
        ex('Input CGST A/c: ₹9,000 on the purchase and ₹4,500 on a computer. What is its balance and what does it mean?',
           [f'9,000 + 4,500 = ₹{n0(icg)} on the debit side', 'Input tax = an asset (credit available against output tax)'],
           f'Debit balance ₹{n0(icg)}: tax credit available (set off in Ch 12)')))

    side = 40000 + 120000; cash = side - (6000 + 2000 + 3000 + 35000)
    near(side, 160000); near(cash, 114000)
    h.cite(S, 'Both sides of a balanced account total the same')
    cite('opening balance ₹40,000; credit sales ₹1,20,000; sales return ₹6,000; discount allowed ₹2,000; bad debts ₹3,000; closing balance ₹35,000', 'Cash received = ₹1,14,000')
    C.append(card('c09-missing', T[8],
        'Missing figure: how do you find <b>cash received from debtors</b> from a Debtors Account?',
        '<div class="lt">Both sides of a balanced account total the same: <b>Opening + Credit sales = Returns + Discount + Bad debts + Cash received + Closing</b>. Solve for the unknown.</div>',
        ex('Debtors: opening ₹40,000; credit sales ₹1,20,000; sales return ₹6,000; discount allowed ₹2,000; bad debts ₹3,000; closing ₹35,000. Find cash received.',
           [f'Debit side = 40,000 + 1,20,000 = ₹{n0(side)}', 'Credit side must also total the same',
            f'Cash = {n0(side)} − (6,000 + 2,000 + 3,000 + 35,000) = ₹{n0(cash)}'],
           f'₹{n0(cash)}')))

    # ---------------- 🪤 trap cards ----------------
    cite('Writing the account’s own name in its particulars')
    C.append(trap('t09-own', T[2],
        work('Post "Cash A/c Dr. To Sales A/c ₹18,000" in the Cash Account.', ['Cash is debited → debit side', 'Particulars: To Cash A/c', 'Amount 18,000']),
        'An account never names itself: write the OTHER account.',
        'Cash A/c, debit side: "<b>To Sales A/c</b> 18,000" · Sales A/c, credit side: "By Cash A/c 18,000".'))

    cite('In a compound entry, posting the total instead of the individual amount of the other account')
    C.append(trap('t09-total', T[3],
        work('Post "Gaurav Dr. 30,000 To Bank A/c 29,500, To Discount Received A/c 500" in Bank A/c.', ['Bank is credited → credit side', 'By Gaurav 30,000']),
        'Bank was credited with ₹29,500 only; the ₹500 belongs to Discount Received A/c.',
        'Bank A/c: "By Gaurav <b>29,500</b>" · Discount Received A/c: "By Gaurav <b>500</b>".'))

    h.cite(S, 'c/d on bigger side, b/d on same side')
    C.append(trap('t09-cd', T[4],
        work(f'Cash A/c: Dr ₹84,000, Cr ₹61,500. Balance it.',
             [f'Debit balance ₹{n0(sb)}', f'Write "To Balance c/d {n0(sb)}" on the debit side', f'Write "To Balance b/d {n0(sb)}" below it']),
        'c/d goes on the SMALLER side, and b/d comes down on the OPPOSITE side.',
        f'"By Balance c/d {n0(sb)}" on the <b>credit</b> side (totals {n0(sdr)} each); next period "To Balance b/d {n0(sb)}" on the <b>debit</b> side.'))

    cite('Posting opening balances as “To Capital A/c”')
    C.append(trap('t09-opening', T[3],
        work('Opening entry: Cash A/c Dr. 25,000 … To Capital A/c. Post it in Cash A/c.', ['Cash is debited against Capital', 'Debit side: To Capital A/c 25,000']),
        'Opening balances are brought forward, not transactions with Capital.',
        'Cash A/c, debit side: "<b>To Balance b/d</b> 25,000"; Capital A/c, credit side: "By Balance b/d".'))

    cite('Using “By” on the debit side / “To” on the credit side')
    C.append(trap('t09-toby', T[1],
        work('Post "Rent A/c Dr. To Cash A/c ₹8,000" in Rent A/c.', ['Rent is debited → debit side', 'By Cash A/c 8,000']),
        '"To" belongs on the debit side and "By" on the credit side.',
        'Rent A/c, debit side: "<b>To</b> Cash A/c 8,000".'))

    return C
