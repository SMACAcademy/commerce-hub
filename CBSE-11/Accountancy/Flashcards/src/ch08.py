"""Ch 8 Journal: revision cards. Rules and answers are tied to the verified Notes (Accountancy/src/frag/ch08_detail.html,
ch08_cheat.html) with h.cite(...). Every amount (opening capital, discounts, insolvency, insurance claims, GST on purchases, sales,
returns, freight, inclusive prices, set-off) is computed here and tied to the figure the Notes print with h.near(...); every journal
entry is drawn with h.je(...), which checks that debits equal credits."""

CH = 8
TITLE = 'Journal'
UNIT = '2'
TOPICS = [
    ('Journal and journalising', '1-books-of-original-entry-and-the-journal'),
    ('Format of the journal', '2-format-of-the-journal'),
    ('Simple, compound and opening entries', '4-simple-compound-and-opening-entries'),
    ('Capital, drawings, goods and returns', 'a-capital-drawings-and-personal-expenses'),
    ('Trade and cash discount', 'c-trade-discount-vs-cash-discount'),
    ('Expenses, debtors and bank', 'd-freight-cartage-carriage-and-other-expenses'),
    ('Goods lost or given away', 'f-goods-lost-or-used-for-purposes-other-than-sal'),
    ('Assets, loans and year-end entries', 'g-assets-and-loans'),
    ('GST entries', '6-journal-entries-with-gst-basics'),
]

GAPS = {
    'c08-journal': '<b>chronological</b>',
    'c08-format': 'filled <b>at the time of posting</b>',
    'c08-opening': 'Capital = <b>Assets − Liabilities</b>',
    'c08-tdcd': '<b>Not recorded</b>',
    'c08-purch': 'credit <b>Purchases A/c</b> at cost',
    'c08-gst-basics': '<b>Input</b> CGST / SGST / IGST',
    'c08-incl': '100 ÷ (100 + rate)',
    'c08-insolvent': 'Bad Debts <b>Recovered</b>',
}

AR = '(A) both true, R explains A · (B) both true, R does not explain A · (C) A true, R false · (D) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows, right=()):
    td = lambda i, x: f'<td style="text-align:right">{x}</td>' if i in right else f'<td>{x}</td>'
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(td(i, x) for i, x in enumerate(r)) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work, je, num, near = h.card, h.ex, h.trap, h.work, h.je, h.num, h.near
    N, S = 'ch08_detail', 'ch08_cheat'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    n0 = lambda x: num(x, 0)
    pct = lambda x, r: round(x * r / 100, 2)
    C = []

    # ---------------- Journal and journalising ----------------
    cite('basic book of original entry (also called book of prime entry or day book', 'chronological order (order of dates)',
         'The process of recording transactions in the journal is called journalising', 'jour', 'narration',
         'Journal is a book of: (a) final entry (b) original entry', '[b]')
    C.append(card('c08-journal', T[0],
        'What is a <b>journal</b>? Define journalising and narration.',
        '<div class="lt"><b>Journal</b> = the basic book of <b>original</b> (prime) entry, also called a day book: transactions are recorded in '
        '<b>chronological</b> order (order of dates) as they happen, showing the accounts debited and credited.</div>' +
        ul('<b>Journalising</b> = recording transactions in the journal; each record is a journal entry',
           '<b>Narration</b> = the brief explanation below an entry, "(Being …)"', 'From French <i>jour</i> = day'),
        ex('Journal is a book of: (a) final entry (b) original entry (c) secondary entry (d) balances.',
           ['Each transaction is written here FIRST, from the voucher', 'It is then posted to the ledger'],
           '(b) original entry'),
        note='Flow: source document → voucher → journal → ledger → trial balance → final accounts.'))

    cite('Chronological record', 'Dual aspect shown at one place', 'Narration explains each transaction', 'Reduces errors',
         'Basis for ledger posting', 'Evidence', 'Journal is a book of chronological record', 'Transactions are recorded in it in the order of dates on which they occur')
    C.append(card('c08-adv', T[0],
        'State the <b>advantages</b> (utility) of the journal.',
        ul('<b>Chronological</b> record: a date-wise history', '<b>Dual aspect</b> at one place: Dr and Cr together',
           '<b>Narration</b> explains each entry', '<b>Fewer errors</b>: Dr = Cr checked entry by entry',
           '<b>Basis for posting</b> (L.F. cross-reference)', '<b>Evidence</b> in disputes and audit'),
        ex('A: Journal is a book of chronological record. R: Transactions are recorded in it in the order of dates on which they occur. ' + AR,
           ['A is true', 'R is true and is exactly what "chronological" means'],
           '(A)')))

    sal = 12000
    cite('Identify the 2 (or more) accounts involved', 'Classify each', 'Apply the rule', 'Decide Dr. and Cr.', 'Write entry + narration',
         'Paid ₹12,000 salaries by cheque')
    C.append(card('c08-steps', T[0],
        'What are the five <b>steps in journalising</b>?',
        '<ol class="ls"><li><b>Identify</b> the two (or more) accounts</li><li><b>Classify</b> each (A, L, C, E, R or personal / real / nominal)</li>'
        '<li>Apply the <b>rule</b>: which increases, which decreases?</li><li>Decide <b>Dr. and Cr.</b></li><li>Write the entry + <b>narration</b></li></ol>' +
        mn('DEAD CLIC: Debit ↑ Expenses, Assets, Drawings · Credit ↑ Liabilities, Income, Capital'),
        ex('Paid ₹12,000 salaries by cheque. Pass the journal entry.',
           ['Salaries: expense ↑ → Dr (nominal, expense)', 'Bank: asset ↓ → Cr (personal, the giver)'],
           'Salaries A/c Dr. 12,000 — To Bank A/c 12,000 (Being salaries paid by cheque)')))
    C[-1]['a'] += je([('Salaries A/c', sal)], [('Bank A/c', sal)], 'Being salaries paid by cheque')

    # ---------------- Format ----------------
    cite('Page number of the ledger on which the account is posted', 'It is filled up at the time of posting and not at the time of making the journal entry',
         'Year written once at the top of the column', 'L.F. column in the journal is filled at the time of: (a) journalising (b) posting', '[b]')
    C.append(card('c08-format', T[1],
        'Name the five columns of the journal and what goes in each.',
        cmp(['Column', 'What is written'],
            [('Date', 'Year once at the top, then month and day'),
             ('Particulars', 'Debit a/c + "Dr." · next line "To" credit a/c · then "(Being …)"'),
             ('L.F.', 'Ledger page, filled <b>at the time of posting</b>'),
             ('Dr. ₹', 'Amount debited'), ('Cr. ₹', 'Amount credited (totals agree)')]),
        ex('L.F. column in the journal is filled at the time of: (a) journalising (b) posting (c) balancing (d) preparing TB.',
           ['L.F. = the ledger page where the account is posted', 'It can only be known when the posting is done'],
           '(b) posting'),
        note='A filled L.F. column shows the entry has been posted.'))

    cite('Always write “A/c” after impersonal accounts', 'Write “Dr.” with every debit line, and “To” only with credit lines',
         '“Total c/f” (carried forward)', '“Total b/f” (brought forward)', 'Missing narration usually costs ½ mark per entry',
         'What is narration? Why is it necessary?', 'It explains the transaction for future reference and checking')
    C.append(card('c08-present', T[1],
        'Presentation tips that earn the <b>format mark</b> in a journal answer.',
        ul('Write <b>"A/c"</b> after impersonal accounts (Cash A/c); persons may be written by name (Ramesh)',
           '<b>"Dr."</b> with every debit line; <b>"To"</b> only with credit lines', 'Narration "(Being …)" says why; draw a line after it',
           'Page ends → <b>Total c/f</b>; next page starts <b>Total b/f</b>'),
        ex('What is narration? Why is it necessary?',
           ['It is a brief explanation written below each entry, beginning "Being …"', 'It explains the entry for later reference and checking'],
           'A "(Being …)" explanation below the entry; missing it usually costs ½ mark per entry')))

    # ---------------- Simple, compound, opening ----------------
    cite('When only two accounts are involved', 'the entry is a compound journal entry', 'same date and same nature (one common account)',
         'paid ₹30,000 to Ravi and ₹20,000 to Gopi (both creditors) by cheque')
    C.append(card('c08-compound', T[2],
        'Simple vs compound entry: what is the difference, and when may transactions be combined?',
        ul('<b>Simple</b>: only two accounts, one Dr and one Cr', '<b>Compound</b>: more than one account debited or credited',
           'Combine only transactions of the <b>same date</b> and same nature (one <b>common account</b>)') +
        je([('Ravi', 30000), ('Gopi', 20000)], [('Bank A/c', 30000 + 20000)], 'Being payment made to creditors by cheque'),
        ex('On 10 April, paid ₹30,000 to Ravi and ₹20,000 to Gopi (both creditors) by cheque. Pass one entry.',
           ['Same date, common account: Bank', 'Ravi and Gopi (liabilities ↓) Dr', f'Bank Cr with the total ₹{n0(50000)}'],
           f'Ravi Dr. 30,000; Gopi Dr. 20,000; To Bank A/c {n0(50000)}')))

    assets = [('Cash A/c', 25000), ('Bank A/c', 150000), ('Stock A/c', 80000), ('Anil', 30000), ('Bina', 20000),
              ('Furniture A/c', 40000), ('Machinery A/c', 120000)]
    liabs = [('Charu', 35000), ('Bank Loan A/c', 60000)]
    ta, tl = sum(x for _, x in assets), sum(x for _, x in liabs)
    capital = ta - tl
    near(ta, 465000); near(tl, 95000); near(capital, 370000)
    a2 = 640000 - 80000 - 100000; near(a2, 460000)
    cite('Harish Stores', 'Capital = Total Assets − Outside Liabilities', 'Find capital: Assets ₹6,40,000; creditors ₹80,000; loan ₹1,00,000', '₹4,60,000')
    C.append(card('c08-opening', T[2],
        'What is an <b>opening entry</b>? How do you find the capital in it?',
        '<div class="lt">The first entry of a new year: it brings forward last year\'s balances. <b>Assets Dr.</b>; liabilities and capital Cr. '
        'Capital = <b>Assets − Liabilities</b> (the balancing figure).</div>' +
        je(assets, liabs + [('Capital A/c', capital)], 'Being balances brought forward from the previous year'),
        ex('Harish Stores, 1 April: the assets above total how much? Liabilities: creditor Charu ₹35,000 and bank loan ₹60,000. Find the capital.',
           [f'Assets = 25,000 + 1,50,000 + 80,000 + 30,000 + 20,000 + 40,000 + 1,20,000 = ₹{n0(ta)}',
            f'Liabilities = 35,000 + 60,000 = ₹{n0(tl)}', f'Capital = {n0(ta)} − {n0(tl)} = ₹{n0(capital)}'],
           f'Capital ₹{n0(capital)} (credited in the opening entry)'),
        note=f'Self-test: assets ₹6,40,000, creditors ₹80,000, loan ₹1,00,000 → capital ₹{n0(a2)}.'))

    # ---------------- Capital, drawings, goods, returns ----------------
    cite('Rohan Mehta started business with cash ₹3,00,000 and furniture ₹50,000', 'Vehicle A/c Dr. To Capital A/c', 'Capital introduced in kind',
         'Never debit Capital directly in the journal')
    C.append(card('c08-capital', T[3],
        'Rohan Mehta started business with cash ₹3,00,000 and furniture ₹50,000. Pass the entry. How is the owner\'s own scooter brought in recorded?',
        je([('Cash A/c', 300000), ('Furniture A/c', 50000)], [('Capital A/c', 350000)], 'Being business started with cash and furniture') +
        ul('Assets ↑ Dr; owner\'s claim (capital) ↑ Cr', 'Own scooter used in business: <b>Vehicle A/c Dr. To Capital A/c</b> (capital in kind)',
           'Withdrawals: <b>Drawings A/c</b> Dr., never Capital directly'),
        ex('Additional capital of ₹50,000 is introduced by cheque. Pass the entry.',
           ['Bank (asset) ↑ → Dr', 'Capital ↑ → Cr'],
           'Bank A/c Dr. 50,000 — To Capital A/c 50,000')))

    cite('Personal expenses paid from business (income tax, LIC premium of owner, household bills, son’s school fees)',
         'Income tax of a sole proprietor is always drawings', 'Income tax of a sole proprietor paid from business cash is debited to', '[c]',
         'Paid life insurance premium of Rohan ₹4,000 by cheque')
    C.append(card('c08-drawings', T[3],
        'Which payments are <b>drawings</b>? Give the entries.',
        ul('Cash / bank for personal use → <b>Drawings A/c Dr. To Cash / Bank A/c</b>',
           'Goods for personal use → Drawings A/c Dr. To <b>Purchases A/c</b> (at cost)',
           'Owner\'s income tax, LIC premium, household bills, son\'s fees, house repairs → Drawings A/c Dr. To Cash / Bank'),
        ex('Income tax of a sole proprietor paid from business cash is debited to: (a) Income Tax A/c (b) Expenses A/c (c) Drawings A/c (d) P&amp;L A/c.',
           ['Business entity concept: the owner\'s tax is not a business expense', 'So it is a withdrawal by the owner'],
           '(c) Drawings A/c'),
        trap='Personal expenses are drawings even when they look like business expenses (electricity, rent, insurance).'))

    rent = 9000; dr_part = rent / 3; biz = rent - dr_part
    near(biz, 6000); near(dr_part, 3000)
    cite('Paid rent ₹9,000; one-third of the building is used as owner’s residence', 'I paid my house electricity bill of ₹3,000 from the shop’s cash',
         'Drawings A/c Dr. 3,000 To Cash A/c 3,000')
    C.append(card('c08-rent', T[3],
        'Rent ₹9,000 paid; one-third of the building is the owner\'s residence. Pass the entry.',
        je([('Rent A/c', biz), ('Drawings A/c', dr_part)], [('Cash A/c', rent)], 'Being rent paid; one-third relates to owner’s residence') +
        f'<div class="lt">Private share = 9,000 × ⅓ = ₹{n0(dr_part)} → Drawings · business share ₹{n0(biz)} → Rent</div>',
        ex('Arun paid his house electricity bill of ₹3,000 from the shop\'s cash and debited Electricity A/c. Is he right?',
           ['It is the owner\'s personal expense (business entity concept)', 'Debiting Electricity A/c would understate profit'],
           'No: Drawings A/c Dr. 3,000 To Cash A/c 3,000')))

    cite('“Purchases A/c” is used only for goods dealt in', 'A furniture dealer buying furniture for resale → Purchases A/c',
         'Purchase of a computer by a computer dealer for resale is debited to', '(c) Purchases A/c')
    C.append(card('c08-asset', T[3],
        'Goods vs asset: when is <b>Purchases A/c</b> debited, and when the <b>asset</b> account?',
        ul('<b>Purchases A/c</b> = only goods the firm deals in (bought for resale)', 'An <b>asset</b> bought for use → Furniture / Computer / Machinery A/c Dr.',
           'Same item can be either: a furniture dealer buying furniture for resale → Purchases'),
        ex('Purchase of a computer by a computer dealer for resale is debited to: (a) Computer A/c (b) Furniture A/c (c) Purchases A/c (d) Assets A/c.',
           ['The dealer sells computers: they are his goods', 'Bought for resale → Purchases'],
           '(c) Purchases A/c')))

    sold = 50000 * 0.8; ret = 5000 * 0.8
    near(sold, 40000); near(ret, 4000)
    cite('Sold goods to Neha Traders, list price ₹50,000, at 20% trade discount', 'Neha Traders returned goods of list price ₹5,000',
         'the return is recorded at the price actually charged', 'Also called Return Outward A/c', 'Also called Return Inward A/c')
    C.append(card('c08-returns', T[3],
        'Give the entries for <b>return outward</b> and <b>return inward</b>.',
        ul('<b>Return outward</b> (to supplier): Supplier Dr. To <b>Purchases Return A/c</b>',
           '<b>Return inward</b> (by customer): <b>Sales Return A/c</b> Dr. To Customer',
           'Record the return at the price <b>actually charged</b> (after trade discount)') +
        je([('Sales Return A/c', ret)], [('Neha Traders', ret)], 'Being goods returned by Neha Traders, ₹5,000 less 20% trade discount'),
        ex('Goods sold to Neha Traders at list price ₹50,000 less 20% TD; she returns goods of list price ₹5,000. At what amount is the return recorded?',
           [f'Sale recorded at 50,000 − 20% = ₹{n0(sold)}', f'Return at the price charged: 5,000 − 20% = ₹{n0(ret)}'],
           f'₹{n0(ret)}: Sales Return A/c Dr. To Neha Traders')))

    # ---------------- Trade and cash discount ----------------
    cite('Allowed to promote sales / to traders buying in bulk', 'Allowed to encourage prompt payment', 'No — goods recorded at net price (list price − TD)',
         'GST is charged on the price after trade discount', 'Trade discount is not recorded in the books of account',
         'Goods are recorded at the net price after deducting trade discount')
    C.append(card('c08-tdcd', T[4],
        'Trade discount vs cash discount: compare on <b>purpose, when, recorded?</b> and <b>GST</b>.',
        cmp(['Basis', 'Trade discount', 'Cash discount'],
            [('Purpose', 'Promote sales / bulk buyers', 'Prompt payment'), ('When', 'At sale, on list price', 'At payment'),
             ('In books?', '<b>Not recorded</b>: goods at net price', 'Recorded: Disc. Allowed (Dr) / Received (Cr)'),
             ('On invoice?', 'Yes, deducted', 'No (a payment term)'), ('GST', 'On price after TD', 'Ignored (Class XI)')]),
        ex('A: Trade discount is not recorded in the books of account. R: Goods are recorded at the net price after deducting trade discount. ' + AR,
           ['A is true', 'R is true and explains A: the net price is all that is recorded'],
           '(A)')))

    lp, half = 40000, 0.5
    net = lp * 0.9; paid = net * half; cd = pct(paid, 2); chq = paid - cd
    near(net, 36000); near(paid, 18000); near(cd, 360); near(chq, 17640)
    kn = 60000 * 0.85; k3 = kn * 0.75; kcd = pct(k3, 2); kc = k3 - kcd; kr = kn - k3
    near(kn, 51000); near(k3, 38250); near(kcd, 765); near(kc, 37485); near(kr, 12750)
    cite('Vora Bros', 'list price ₹40,000, trade discount 10%, cash discount 2%; paid half the amount immediately by cheque',
         'Sold goods to Ketan, list price ₹60,000, trade discount 15%, cash discount 2%; three-fourths of the amount received immediately in cash',
         'First deduct trade discount from list price; then cash discount on the part paid immediately')
    C.append(card('c08-disc', T[4],
        'Goods bought from Vora Bros: list ₹40,000, TD 10%, CD 2%, half paid at once by cheque. Pass the entry.',
        je([('Purchases A/c', net)], [('Bank A/c', chq), ('Discount Received A/c', cd), ('Vora Bros', paid)],
           'Being goods purchased; half paid by cheque less 2% cash discount') +
        f'<div class="lt">Net = 40,000 − 10% = {n0(net)} · half paid = {n0(paid)} · CD 2% = {n0(cd)} · cheque = {n0(chq)} · Vora Bros (unpaid half) = {n0(paid)}</div>',
        ex('Sold goods to Ketan: list ₹60,000, TD 15%, CD 2%; three-fourths received at once in cash. Find the cash, discount and Ketan\'s balance.',
           [f'Net = 60,000 − 15% = ₹{n0(kn)}', f'¾ = ₹{n0(k3)}; CD 2% = ₹{n0(kcd)} → cash ₹{n0(kc)}', f'Ketan owes ¼ = ₹{n0(kr)} (no discount)'],
           f'Cash A/c Dr. {n0(kc)}; Discount Allowed A/c Dr. {n0(kcd)}; Ketan Dr. {n0(kr)}; To Sales A/c {n0(kn)}'),
        note='Order: list price − TD, then CD only on the part paid now.'))

    nd = 40000 - 4000; near(nd, 36000); dneha = nd - 35500; near(dneha, 500)
    sur = 10000 - 9750; near(sur, 250)
    cite('Received cash ₹35,500 from Neha Traders in full settlement of their account', 'Paid ₹9,750 to Suresh in full settlement of ₹10,000',
         'Debtor credited with the full amount settled', 'Creditor debited with the full amount')
    C.append(card('c08-settle', T[4],
        'Full settlement: Neha Traders owes ₹36,000 (₹40,000 sale − ₹4,000 return) and pays ₹35,500 cash. Pass the entry.',
        je([('Cash A/c', 35500), ('Discount Allowed A/c', dneha)], [('Neha Traders', nd)], 'Being cash received in full settlement; discount allowed') +
        ul('Debtor is credited with the <b>full</b> amount settled', 'Creditor paid in full settlement: Creditor Dr. (full) To Cash, To Discount Received'),
        ex('Paid ₹9,750 to Suresh in full settlement of ₹10,000. Pass the entry.',
           [f'Discount received = 10,000 − 9,750 = ₹{n0(sur)}', 'Suresh (creditor) Dr with the full ₹10,000'],
           f'Suresh Dr. 10,000; To Cash 9,750; To Discount Received {n0(sur)}')))

    # ---------------- Expenses, debtors and bank ----------------
    cite('Freight Inward (Carriage Inward) A/c Dr. To Cash A/c', 'Direct expense → goes to Trading A/c', 'Indirect (selling) expense → P&L A/c',
         'Paid freight on goods purchased ₹1,200 and carriage on goods sold ₹800', 'Not Ravi’s A/c — the expense is salary',
         'Write the specific name (Salaries A/c), never “Expenses A/c”')
    C.append(card('c08-freight', T[5],
        'Freight on purchases, carriage on sales, salary to an employee: which account is debited?',
        ul('Freight / cartage on goods <b>bought</b> → <b>Freight Inward</b> A/c (direct → Trading A/c)',
           'Carriage on goods <b>sold</b> → <b>Carriage Outward</b> A/c (indirect → P&amp;L A/c)',
           'Salary to employee Ravi → <b>Salaries A/c</b>, not Ravi; always the specific expense name'),
        ex('Rohan paid freight on goods purchased ₹1,200 and carriage on goods sold ₹800 in cash. Pass one entry.',
           ['Same date, common account Cash → compound', 'Freight Inward ₹1,200 Dr; Carriage Outward ₹800 Dr', 'Cash Cr ₹2,000'],
           'Freight Inward A/c Dr. 1,200; Carriage Outward A/c Dr. 800; To Cash A/c 2,000')))
    C[-1]['a'] += je([('Freight Inward A/c', 1200), ('Carriage Outward A/c', 800)], [('Cash A/c', 2000)], 'Being freight on purchases and carriage on sales paid')

    mach = 80000 + 2000 + 3000; near(mach, 85000)
    cite('Bought machinery for ₹80,000 by cheque; paid cartage ₹2,000 and installation charges ₹3,000 on it in cash',
         'Capitalised — part of cost of asset (cost concept)', 'Wages paid for installation of new machinery are debited to', '[b]',
         'Expenditure to bring an asset to working condition is part of its cost')
    C.append(card('c08-capitalise', T[5],
        'Machinery bought for ₹80,000 by cheque; cartage ₹2,000 and installation ₹3,000 paid in cash. Pass the entry.',
        je([('Machinery A/c', mach)], [('Bank A/c', 80000), ('Cash A/c', 5000)], 'Being machinery bought; cartage and installation charges capitalised') +
        f'<div class="lt">Cost of a <b>new</b> asset = 80,000 + 2,000 + 3,000 = ₹{n0(mach)} (cost concept). Wages or repairs on <b>old</b> machinery = revenue expense.</div>',
        ex('Wages paid for installation of new machinery are debited to: (a) Wages A/c (b) Machinery A/c (c) Installation A/c (d) Capital A/c.',
           ['Spending to bring a new asset to working condition', 'It is part of the asset\'s cost (capitalised)'],
           '(b) Machinery A/c')))

    due = 25000; rec = due * 40 / 100; bd = due - rec
    near(rec, 10000); near(bd, 15000)
    cite('Rohit, a debtor for ₹25,000, became insolvent; received 40 paise in a rupee', 'credited to Bad Debts Recovered A/c (gain), not to the debtor',
         'Bad debts recovered are credited to', '(b) Bad Debts Recovered A/c')
    C.append(card('c08-insolvent', T[5],
        'Rohit, a debtor for ₹25,000, is insolvent; 40 paise in a rupee is received in cash. Pass the entry. How is a later recovery recorded?',
        je([('Cash A/c', rec), ('Bad Debts A/c', bd)], [('Rohit', due)], '40 paise in a rupee received; balance written off') +
        f'<div class="lt">40 paise in ₹1 = 40%: 25,000 × 40% = ₹{n0(rec)} received; ₹{n0(bd)} bad debt. Recovery later: Cash A/c Dr. To Bad Debts <b>Recovered</b> A/c.</div>',
        ex('Bad debts recovered are credited to: (a) Debtor\'s A/c (b) Bad Debts Recovered A/c (c) Bad Debts A/c (d) Capital A/c.',
           ['The debtor\'s account was closed when the debt was written off', 'The recovery is a gain'],
           '(b) Bad Debts Recovered A/c')))

    cite('Cheque of ₹18,000 received from Mohan and deposited earlier was dishonoured', 'Reverses the receipt; customer is debtor again',
         'Contra entry (both in Cash Book)', 'Cash withdrawn from bank for office use is a: (a) compound entry (b) contra entry', '[b]',
         'credit card = liability to card company')
    C.append(card('c08-bank', T[5],
        'Bank transactions: give the entries for a dishonoured cheque, cash deposited, cash withdrawn for office, bank charges and interest credited.',
        cmp(['Transaction', 'Dr', 'Cr'],
            [('Cheque dishonoured', 'Customer', 'Bank'), ('Cash deposited', 'Bank', 'Cash'), ('Drawn for office', 'Cash', 'Bank'),
             ('Drawn for self', 'Drawings', 'Bank'), ('Bank charges', 'Bank Charges', 'Bank'), ('Interest credited', 'Bank', 'Interest Recd.')]),
        ex('Cash withdrawn from bank for office use is a: (a) compound entry (b) contra entry (c) opening entry (d) closing entry.',
           ['Both accounts (cash and bank) are in the cash book', 'An entry with both sides in the cash book = contra'],
           '(b) contra entry'),
        note='Debit card, UPI, NEFT = Bank A/c; a credit card is a liability to the card company. Withdrawal for personal use is not contra.'))

    # ---------------- Goods lost or given away ----------------
    cite('Whenever goods go out of the business without being sold', 'credit Purchases A/c at cost', 'Crediting Sales A/c is wrong: no sale took place',
         'Goods distributed as free samples are credited to', '(c) Purchases A/c', 'Staff Welfare Expenses A/c Dr. To Purchases A/c')
    C.append(card('c08-purch', T[6],
        'Goods go out <b>without being sold</b>: which account is credited, and which debited in each case?',
        '<div class="lt">Always credit <b>Purchases A/c</b> at cost (never Sales: no sale took place).</div>' +
        cmp(['Goods used for', 'Debit'],
            [('Owner\'s use', 'Drawings'), ('Fire / theft (no insurance)', 'Loss by Fire / Theft'), ('Free samples', 'Advertisement'),
             ('Charity', 'Charity'), ('Staff gifts', 'Staff Welfare Expenses'), ('Building / repairs', 'Building / Repairs')]) +
        mn('"Goods out, not sold → credit Purchases A/c at cost"'),
        ex('Goods distributed as free samples are credited to: (a) Sales A/c (b) Advertisement A/c (c) Purchases A/c (d) Drawings A/c.',
           ['Samples promote the business → Advertisement A/c is DEBITED', 'Goods leave without a sale → Purchases A/c is CREDITED'],
           '(c) Purchases A/c')))

    cost, claim = 15000, 12000
    loss = cost - claim; near(loss, 3000)
    q4 = 10000 - 7000; near(q4, 3000)
    cite('Goods costing ₹15,000 destroyed by fire; insurance company admitted a claim of ₹12,000', 'only ₹3,000 is the loss',
         'Goods costing ₹10,000 destroyed by fire; claim admitted ₹7,000', '(c) ₹3,000', 'Claim admitted = asset (receivable)')
    C.append(card('c08-fire', T[6],
        'Goods costing ₹15,000 destroyed by fire; insurance company admits a claim of ₹12,000. Pass the entries (claim later received by cheque).',
        je([('Loss by Fire A/c', loss), ('Insurance Claim A/c', claim)], [('Purchases A/c', cost)], 'Being goods destroyed by fire; claim admitted') + '<div style="height:8px"></div>' +
        je([('Bank A/c', claim)], [('Insurance Claim A/c', claim)], 'Being insurance claim received by cheque') +
        f'<div class="lt">Purchases credited at full cost; the claim is an asset; loss = 15,000 − 12,000 = ₹{n0(loss)}</div>',
        ex('Goods costing ₹10,000 destroyed by fire; claim admitted ₹7,000. Loss by Fire A/c is debited with: (a) ₹10,000 (b) ₹7,000 (c) ₹3,000 (d) nil.',
           ['The insurer will pay ₹7,000 → Insurance Claim A/c Dr', f'Unrecovered = 10,000 − 7,000 = ₹{n0(q4)}'],
           f'(c) ₹{n0(q4)}')))

    # ---------------- Assets, loans, year-end ----------------
    bv, sp = 10000, 8500; ls = bv - sp; near(ls, 1500)
    mbv, msp = 30000, 34000; pr = msp - mbv; near(pr, 4000)
    cite('Sold old furniture (book value ₹10,000) for ₹8,500 cash', 'Sold an old machine (book value ₹30,000) for ₹34,000; received cheque',
         'Loss = book value − sale price', 'Profit = sale price − book value')
    C.append(card('c08-sale', T[7],
        'Old machine (book value ₹30,000) sold for ₹34,000 by cheque. Pass the entry. What changes if an asset is sold at a loss?',
        je([('Bank A/c', msp)], [('Machinery A/c', mbv), ('Profit on Sale of Machinery A/c', pr)], 'Being old machine sold at a profit') +
        ul('<b>Profit</b> = sale price − book value → credit Profit on Sale', '<b>Loss</b> = book value − sale price → debit Loss on Sale',
           'The asset is always credited with its <b>book value</b>'),
        ex('Old furniture (book value ₹10,000) sold for ₹8,500 cash. Pass the entry.',
           [f'Loss = 10,000 − 8,500 = ₹{n0(ls)}', 'Cash and Loss on Sale Dr; Furniture Cr at book value'],
           f'Cash A/c Dr. 8,500; Loss on Sale of Furniture A/c Dr. {n0(ls)}; To Furniture A/c 10,000')))

    cite('Repaid ₹25,000 of the bank loan along with interest ₹9,000 by cheque', 'Took a loan of ₹50,000 from Sunita Rao', 'Interest is an expense')
    C.append(card('c08-loan', T[7],
        'Loan taken and loan repaid with interest: give the entries.',
        ul('<b>Loan taken</b>: Bank / Cash A/c Dr. To Loan from … A/c (liability ↑)',
           '<b>Repaid with interest</b>: Loan A/c Dr. + Interest on Loan A/c Dr. To Bank A/c (interest = expense)') +
        je([('Bank Loan A/c', 25000), ('Interest on Loan A/c', 9000)], [('Bank A/c', 34000)], 'Being part loan repaid with interest'),
        ex('Took a loan of ₹50,000 from Sunita Rao; amount received by cheque and deposited. Pass the entry.',
           ['Bank (asset) ↑ → Dr', 'Loan from Sunita Rao (liability) ↑ → Cr'],
           'Bank A/c Dr. 50,000 — To Loan from Sunita Rao A/c 50,000')))

    ioc = 400000 * 10 / 100; dep = 200000 * 10 / 100
    near(ioc, 40000); near(dep, 20000)
    cite('Interest on Capital A/c Dr. To Capital A/c', 'Capital (or Drawings) A/c Dr. To Interest on Drawings A/c', 'Depreciation A/c Dr. To Asset A/c',
         'Expense A/c Dr. To Outstanding Expense A/c', 'Prepaid Expense A/c Dr. To Expense A/c', 'Accrued Income A/c Dr. To Income A/c',
         'Income A/c Dr. To Income Received in Advance A/c', 'Interest on capital is debited to Capital A/c', 'Interest on capital is an expense for the business')
    C.append(card('c08-yearend', T[7],
        'Give the seven <b>year-end adjustment entries</b>.',
        cmp(['Adjustment', 'Dr', 'Cr'],
            [('Interest on capital', 'Int. on Capital', 'Capital'), ('Interest on drawings', 'Capital / Drawings', 'Int. on Drawings'),
             ('Depreciation', 'Depreciation', 'Asset'), ('Outstanding exp.', 'Expense', 'Outstanding Exp.'),
             ('Prepaid exp.', 'Prepaid Exp.', 'Expense'), ('Accrued income', 'Accrued Income', 'Income'),
             ('Income in advance', 'Income', 'Income Recd. in Adv.')]),
        ex('A: Interest on capital is debited to Capital A/c. R: Interest on capital is an expense for the business. ' + AR,
           ['A is false: Interest on Capital A/c is debited and Capital A/c is CREDITED (the owner gets more)',
            f'R is true (e.g. 4,00,000 × 10% = ₹{n0(ioc)} is an expense)'],
           '(D)'),
        note=f'Simran Garments: depreciation 2,00,000 × 10% = ₹{n0(dep)}: Depreciation A/c Dr. To Machinery A/c.'))

    # ---------------- GST ----------------
    q8 = 50000 * 18 / 100; near(q8, 9000)
    cite('Input CGST A/c, Input SGST A/c, Input IGST A/c — debited', 'Output CGST A/c, Output SGST A/c, Output IGST A/c — credited',
         'UTGST replaces SGST', 'Imports are treated as inter-state', 'A Chennai trader sells goods worth ₹50,000 to a buyer in Kochi @ 18%', '(b) IGST 9,000')
    C.append(card('c08-gst-basics', T[8],
        'GST in the journal: which accounts are used on purchases and on sales, and when is it CGST + SGST or IGST?',
        ul('On purchases: <b>Input</b> CGST / SGST / IGST A/c, <b>debited</b> (asset: tax credit, ITC)',
           'On sales: <b>Output</b> CGST / SGST / IGST A/c, <b>credited</b> (liability: tax payable)',
           '<b>Intra-state</b>: CGST + SGST, half the rate each (UTGST in a UT without legislature) · <b>Inter-state</b>: IGST at full rate'),
        ex('A Chennai trader sells goods worth ₹50,000 to a buyer in Kochi @ 18%. Tax credited: (a) CGST 4,500 + SGST 4,500 (b) IGST 9,000 (c) IGST 4,500 (d) SGST 9,000.',
           ['Tamil Nadu → Kerala: two States → inter-state', f'IGST = 50,000 × 18% = ₹{n0(q8)}'],
           f'(b) IGST {n0(q8)}'),
        fig=h.fig(N, 0, 'Same State')))

    p2 = 120000; c2 = pct(p2, 9); near(c2, 10800); near(p2 + 2 * c2, 141600)
    p4 = 80000 * 0.9; i4 = pct(p4, 18); near(p4, 72000); near(i4, 12960); near(p4 + i4, 84960)
    cite('Purchased goods from Raghav Traders, Madurai (Tamil Nadu) ₹1,20,000 on credit, GST @ 18%',
         'Purchased goods from Mehra Bros, Delhi, list price ₹80,000, trade discount 10%, IGST @ 18%; paid by cheque',
         'Purchases is debited only with the value of goods')
    C.append(card('c08-gst-purch', T[8],
        'Kavya Enterprises (Chennai) buys goods from Raghav Traders, Madurai ₹1,20,000 on credit, GST 18%. Pass the entry.',
        je([('Purchases A/c', p2), ('Input CGST A/c', c2), ('Input SGST A/c', c2)], [('Raghav Traders', p2 + 2 * c2)],
           'Being goods purchased intra-state on credit, CGST 9% and SGST 9%'),
        ex('From Mehra Bros, Delhi: list price ₹80,000, TD 10%, IGST 18%, paid by cheque. Pass the entry.',
           ['Delhi → Tamil Nadu: inter-state → IGST', f'Value = 80,000 − 10% = ₹{n0(p4)}', f'IGST = 18% × {n0(p4)} = ₹{n0(i4)}; total ₹{n0(p4 + i4)}'],
           f'Purchases A/c Dr. {n0(p4)}; Input IGST A/c Dr. {n0(i4)}; To Bank A/c {n0(p4 + i4)}'),
        trap='Debit Purchases with the value of goods only, never with the invoice total.'))

    s5 = 150000; o5 = pct(s5, 9); near(o5, 13500); near(s5 + 2 * o5, 177000)
    s7 = 100000 * 0.9; o7 = pct(s7, 18); near(s7, 90000); near(o7, 16200); near(s7 + o7, 106200)
    cite('Sold goods to Arjun Stores, Coimbatore (Tamil Nadu) ₹1,50,000 on credit, GST @ 18%',
         'Sold goods to Deccan Mart, Bengaluru (Karnataka), list price ₹1,00,000, trade discount 10%, IGST @ 18%, on credit', 'Customer debited with invoice total')
    C.append(card('c08-gst-sale', T[8],
        'Kavya sells goods to Arjun Stores, Coimbatore ₹1,50,000 on credit, GST 18%. Pass the entry.',
        je([('Arjun Stores', s5 + 2 * o5)], [('Sales A/c', s5), ('Output CGST A/c', o5), ('Output SGST A/c', o5)],
           'Being goods sold intra-state on credit, CGST 9% and SGST 9%'),
        ex('To Deccan Mart, Bengaluru: list ₹1,00,000, TD 10%, IGST 18%, on credit. Pass the entry.',
           ['Karnataka: inter-state → IGST', f'Value = ₹{n0(s7)}; IGST = ₹{n0(o7)}', f'Deccan Mart Dr with the total ₹{n0(s7 + o7)}'],
           f'Deccan Mart Dr. {n0(s7 + o7)}; To Sales A/c {n0(s7)}; To Output IGST A/c {n0(o7)}')))

    r10 = 10000; rc = pct(r10, 9); r12 = 20000; sc = pct(r12, 9)
    near(r10 + 2 * rc, 11800); near(r12 + 2 * sc, 23600)
    arj = s5 + 2 * o5 - (r12 + 2 * sc); dsc = arj - 152400
    near(arj, 153400); near(dsc, 1000)
    cite('Returned goods to Raghav Traders ₹10,000 (plus GST @ 18%)', 'Arjun Stores returned goods ₹20,000 (plus GST @ 18%)',
         'Received a cheque from Arjun Stores ₹1,52,400 in full settlement of the amount due', 'ITC reversed on the returned goods', 'Output tax reduced')
    C.append(card('c08-gst-ret', T[8],
        'Arjun Stores returns goods ₹20,000 + GST 18% (intra-state). Pass the entry. How does a purchases return differ?',
        je([('Sales Return A/c', r12), ('Output CGST A/c', sc), ('Output SGST A/c', sc)], [('Arjun Stores', r12 + 2 * sc)],
           'Being goods returned by customer with GST reversed') +
        f'<div class="lt">Purchases return (₹10,000 to Raghav Traders): Raghav Traders Dr. {n0(r10 + 2 * rc)} To Purchases Return 10,000, To Input CGST {n0(rc)}, To Input SGST {n0(rc)} (ITC reversed).</div>',
        ex('Arjun Stores then pays ₹1,52,400 by cheque in full settlement. Find the discount allowed.',
           [f'Due = 1,77,000 − {n0(r12 + 2 * sc)} = ₹{n0(arj)}', f'Discount = {n0(arj)} − 1,52,400 = ₹{n0(dsc)}'],
           f'Bank A/c Dr. 1,52,400; Discount Allowed A/c Dr. {n0(dsc)}; To Arjun Stores {n0(arj)}')))

    g22 = 5000; gi = pct(g22, 9); near(g22 + 2 * gi, 5900)
    q12 = 10000 * 1.18; near(q12, 11800)
    lap = 60000 * 1.18; near(lap, 70800)
    cite('Kavya took goods costing ₹5,000 (bought @ 18% GST) for personal use', 'ITC is not allowed on goods not used for taxable supply',
         'Goods of ₹10,000 (GST 18% claimed as ITC) taken by owner. Drawings A/c is debited with', '(b) 11,800',
         'Bought a laptop for the proprietor’s son ₹60,000 + GST @ 18%', 'whole amount is drawings (no ITC on personal purchases)')
    C.append(card('c08-gst-drawn', T[8],
        'Kavya takes goods costing ₹5,000 (bought @ 18% GST, ITC claimed) for personal use. Pass the entry.',
        je([('Drawings A/c', g22 + 2 * gi)], [('Purchases A/c', g22), ('Input CGST A/c', gi), ('Input SGST A/c', gi)],
           'Being goods withdrawn for personal use; input tax credit reversed') +
        ul('Goods drawn, given as samples or charity, lost by fire → <b>ITC reversed</b>: debit = cost + GST',
           f'Bought for the owner\'s personal use (laptop ₹60,000 + 18%) → Drawings A/c Dr. <b>{n0(lap)}</b> To Bank: no ITC at all'),
        ex('Goods of ₹10,000 (GST 18% claimed as ITC) taken by owner. Drawings A/c is debited with: (a) 10,000 (b) 11,800 (c) 8,200 (d) 1,800.',
           ['ITC already claimed must be reversed', f'Drawings = 10,000 + 18% = ₹{n0(q12)}'],
           f'(b) {n0(q12)}')))

    fv = 50000 + 2000; fg = pct(fv, 2.5); near(fg, 1300); near(fv + 2 * fg, 54600)
    cv = 100000 * 0.8; ctax = cv + 4000; cg = pct(ctax, 9); ctot = ctax + 2 * cg
    near(cv, 80000); near(ctax, 84000); near(cg, 7560); near(ctot, 99120)
    cite('Sri Balaji Agencies', 'freight ₹2,000 charged in the same invoice; GST @ 5% on the invoice value', 'Freight/packing charged by the seller in the invoice is part of the taxable value',
         'list price ₹1,00,000; trade discount 20%; freight charged ₹4,000; GST 18% (intra-state)', 'invoice = ₹99,120')
    C.append(card('c08-gst-freight', T[8],
        'Goods ₹50,000 from Sri Balaji Agencies, Trichy, with freight ₹2,000 in the same invoice, GST 5% (intra-state). Pass the entry.',
        je([('Purchases A/c', 50000), ('Freight Inward A/c', 2000), ('Input CGST A/c', fg), ('Input SGST A/c', fg)], [('Sri Balaji Agencies', fv + 2 * fg)],
           'Being goods purchased; freight in invoice is part of taxable value, GST 5%') +
        f'<div class="lt">Freight in the invoice is <b>taxable</b>: (50,000 + 2,000) × 2.5% = ₹{n0(fg)} each. Freight paid separately to a local carrier: no GST.</div>',
        ex('Invoice: list price ₹1,00,000, TD 20%, freight ₹4,000, GST 18% intra-state, on credit. Find the invoice total.',
           [f'Net price = 1,00,000 − 20% = ₹{n0(cv)}', f'Taxable = {n0(cv)} + 4,000 = ₹{n0(ctax)}', f'CGST = SGST = 9% = ₹{n0(cg)}',
            f'Invoice = {n0(ctax)} + {n0(cg)} + {n0(cg)} = ₹{n0(ctot)}'],
           f'₹{n0(ctot)}: Purchases 80,000, Freight Inward 4,000, Input CGST {n0(cg)}, Input SGST {n0(cg)} Dr; To Supplier {n0(ctot)}')))

    inc = 23600; v = inc * 100 / 118; tx = inc - v
    near(v, 20000); near(tx, 3600)
    sm = 20000 * 1.25; sg = pct(sm, 2.5); near(sm, 25000); near(sg, 625); near(sm + 2 * sg, 26250)
    cite('Value = Amount × 100 ÷ (100 + rate)', 'Sold goods to Joshi & Co. for ₹23,600 inclusive of GST @ 18% (intra-state); received cheque',
         'Sold goods costing ₹20,000 to Sameer at 25% profit on cost, GST @ 5% (intra-state), on credit')
    C.append(card('c08-incl', T[8],
        'An amount <b>includes</b> GST. How do you find the value and the tax? Pass the entry for a sale to Joshi &amp; Co. for ₹23,600 incl. 18% (intra-state), by cheque.',
        '<div class="lt">Value = Amount × 100 ÷ (100 + rate) → 23,600 × 100 ÷ 118 = <b>₹' + n0(v) + f'</b>; GST ₹{n0(tx)} = {n0(tx / 2)} + {n0(tx / 2)}</div>' +
        je([('Bank A/c', inc)], [('Sales A/c', v), ('Output CGST A/c', tx / 2), ('Output SGST A/c', tx / 2)], 'Being goods sold for ₹23,600 inclusive of GST 18%'),
        ex('Goods costing ₹20,000 sold to Sameer at 25% profit on cost, GST 5% intra-state, on credit. Pass the entry.',
           [f'Sale = 20,000 + 25% = ₹{n0(sm)}', f'CGST = SGST = 2.5% = ₹{n0(sg)}', f'Sameer = ₹{n0(sm + 2 * sg)}'],
           f'Sameer Dr. {n0(sm + 2 * sg)}; To Sales A/c {n0(sm)}; To Output CGST A/c {n0(sg)}; To Output SGST A/c {n0(sg)}'),
        trap='Do not take 18% of ₹23,600: the ₹23,600 already contains the tax.'))

    out = pct(300000, 9); inp = pct(220000, 9); pay = out - inp
    near(out, 27000); near(inp, 19800); near(pay, 7200); near(2 * pay, 14400)
    cite('Asha Traders', 'intra-state sales of ₹3,00,000 and purchases of ₹2,20,000, both @ 18% GST',
         'CGST and SGST cannot be set off against each other', 'Total GST paid in cash = ₹14,400')
    C.append(card('c08-setoff', T[8],
        'Asha Traders: April sales ₹3,00,000 and purchases ₹2,20,000, both intra-state @ 18%. Pass the set-off and payment entries.',
        je([('Output CGST A/c', inp)], [('Input CGST A/c', inp)], 'Being input CGST set off against output CGST') + '<div style="height:8px"></div>' +
        je([('Output SGST A/c', inp)], [('Input SGST A/c', inp)], 'Being input SGST set off against output SGST') + '<div style="height:8px"></div>' +
        je([('Output CGST A/c', pay), ('Output SGST A/c', pay)], [('Bank A/c', 2 * pay)], 'Being balance GST paid to Government'),
        ex('Work out the GST payable in cash.',
           [f'Output CGST = SGST = 3,00,000 × 9% = ₹{n0(out)}', f'Input CGST = SGST = 2,20,000 × 9% = ₹{n0(inp)}',
            f'Payable = {n0(out)} − {n0(inp)} = ₹{n0(pay)} each'],
           f'₹{n0(2 * pay)} (CGST {n0(pay)} + SGST {n0(pay)})'),
        note='CGST credit only against CGST, SGST only against SGST; IGST credit first against IGST. Full order: Ch 12.'))

    m_net = 40000 * 0.9; m_g = pct(m_net, 2.5); m_tot = m_net + 2 * m_g
    near(m_net, 36000); near(m_g, 900); near(m_tot, 37800)
    m_ig = pct(20000, 5); near(m_ig, 1000)
    m_d = 1000 + 2 * pct(1000, 2.5); near(m_d, 1050)
    m_disc = m_tot - 37000; near(m_disc, 800)
    cite('Meena Stationers', 'Salem Paper Mart', '36,000 + 900 + 900 = ₹37,800', 'School / Cash A/c Dr. 21,000', 'Drawings A/c Dr. 1,050',
         '37,800 − 37,000 = ₹800 Discount Received')
    C.append(card('c08-meena', T[8],
        'Case: Meena (Coimbatore) buys notebooks list ₹40,000 from Salem Paper Mart (TN), TD 10%, GST 5%, on credit; later pays ₹37,000 in full settlement. Give both entries.',
        je([('Purchases A/c', m_net), ('Input CGST A/c', m_g), ('Input SGST A/c', m_g)], [('Salem Paper Mart', m_tot)], 'Being goods purchased on credit, GST 5%') + '<div style="height:8px"></div>' +
        je([('Salem Paper Mart', m_tot)], [('Bank A/c', 37000), ('Discount Received A/c', m_disc)], 'Being payment in full settlement'),
        ex('She also sells ₹20,000 + IGST 5% to a school in Puducherry and takes stationery costing ₹1,000 (5% GST claimed) for her son. Give the amounts.',
           [f'Puducherry is outside TN → IGST 5% = ₹{n0(m_ig)}; school Dr ₹{n0(20000 + m_ig)}',
            f'Stationery for son: ITC reversed → Drawings = 1,000 + 25 + 25 = ₹{n0(m_d)}'],
           f'School Dr. {n0(20000 + m_ig)} To Sales 20,000, To Output IGST {n0(m_ig)} · Drawings Dr. {n0(m_d)} To Purchases 1,000, To Input CGST 25, To Input SGST 25')))

    # ---------------- 🪤 trap cards ----------------
    cite('Goods withdrawn by the proprietor are credited to Sales A/c', 'Goods withdrawn reduce the goods available for sale')
    C.append(trap('t08-sales', T[3],
        work('Rohan took goods costing ₹3,000 for household use. Pass the entry.',
             ['Goods have gone out of the business', 'Goods going out are credited to Sales', 'Drawings A/c Dr. 3,000 — To Sales A/c 3,000']),
        'No sale took place: goods taken by the owner are credited to Purchases A/c at cost.',
        'Drawings A/c Dr. 3,000 — To <b>Purchases A/c</b> 3,000 (Being goods taken for personal use).'))

    tdv = 60000 * 0.1; near(60000 - tdv, 54000)
    cite('Purchased goods from Kapoor & Sons, list price ₹60,000, trade discount 10%', 'Recording trade discount')
    C.append(trap('t08-td', T[4],
        work('Purchased goods from Kapoor &amp; Sons, list price ₹60,000, trade discount 10%. Pass the entry.',
             ['Purchases A/c Dr. 60,000', f'To Discount Received A/c {n0(tdv)}', f'To Kapoor &amp; Sons {n0(60000 - tdv)}']),
        'Trade discount is never recorded: record the goods at the net price.',
        f'Purchases A/c Dr. <b>{n0(60000 - tdv)}</b> — To Kapoor &amp; Sons {n0(60000 - tdv)} (list ₹60,000 less 10% trade discount).'))

    cite('Bad debts written off two years ago ₹6,000 recovered in cash', 'Crediting the debtor for bad debts recovered')
    C.append(trap('t08-recovered', T[5],
        work('Bad debts of Rohit written off two years ago, ₹6,000, are recovered in cash. Pass the entry.',
             ['The money comes from Rohit', 'So Rohit is the giver', 'Cash A/c Dr. 6,000 — To Rohit 6,000']),
        'Rohit\'s account was closed when the debt was written off; the recovery is a gain.',
        'Cash A/c Dr. 6,000 — To <b>Bad Debts Recovered A/c</b> 6,000.'))

    cite('Debiting Purchases for an asset bought for use')
    C.append(trap('t08-asset', T[3],
        work('A stationery shop buys a computer for its office for ₹40,000 by cheque. Pass the entry.',
             ['A computer has been purchased', 'Purchases A/c Dr. 40,000', 'To Bank A/c 40,000']),
        'Purchases A/c is only for goods dealt in; a computer for office use is an asset.',
        '<b>Computer A/c</b> Dr. 40,000 — To Bank A/c 40,000.'))

    cite('Salary paid to an employee named Ravi', 'Debiting the employee’s name for salary paid')
    C.append(trap('t08-ravi', T[5],
        work('Paid salary ₹15,000 to Ravi, an employee, in cash. Pass the entry.',
             ['Ravi receives the money', 'Personal account: debit the receiver', 'Ravi Dr. 15,000 — To Cash A/c 15,000']),
        'The expense is salary; the employee\'s name is not debited.',
        '<b>Salaries A/c</b> Dr. 15,000 — To Cash A/c 15,000.'))

    cite('Opening stock is debited to Stock A/c / Opening Stock A/c', 'never to Purchases A/c', 'Do not write “To Balance b/d” in the journal')
    oc = 80000 + 25000
    C.append(trap('t08-opening', T[2],
        work(f'Opening entry: stock ₹80,000 and cash ₹25,000; no liabilities.',
             ['Purchases A/c Dr. 80,000', 'Cash A/c Dr. 25,000', f'To Balance b/d {n0(oc)}']),
        'Two slips: opening stock goes to Stock A/c (not Purchases), and "Balance b/d" is ledger wording, not journal wording.',
        f'<b>Stock A/c</b> Dr. 80,000; Cash A/c Dr. 25,000 — To <b>Capital A/c</b> {n0(oc)} (capital = assets − liabilities).'))

    return C
