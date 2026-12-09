"""Ch 7 Origin of Transactions: Source Documents and Preparation of Vouchers: revision cards. Facts are tied to the verified
Notes (Accountancy/src/frag/ch07_detail.html, ch07_cheat.html) with h.cite(...); every amount on a card (the GST tax invoice,
the debit and credit notes, voucher totals, the pay-in-slip, depreciation, loss on sale) is computed here and tied to the figure
the Notes print with h.near(...). Voucher entries are drawn with h.je(...), which checks that debits equal credits.
Left out on purpose: A–R item 2 of the Notes (credit voucher). Its key (D) needs R to be true, but R ("in a credit voucher, Cash A/c is
credited") is false: in a credit voucher Cash is debited, so both A and R are false (the known Ch 7 slip; the labs already correct it)."""

CH = 7
TITLE = 'Origin of Transactions: Source Documents and Preparation of Vouchers'
UNIT = '2'
TOPICS = [
    ('Source documents', '2-source-documents'),
    ('Cash memo and invoice', 'a-cash-memo'),
    ('GST tax invoice', 'b-invoice-or-bill-and-the-gst-tax-invoice'),
    ('Receipt, pay-in-slip and cheque', 'c-receipt'),
    ('Debit note and credit note', 'f-debit-note-and-credit-note'),
    ('Accounting vouchers', '3-accounting-vouchers'),
    ('Types of vouchers', 'types-of-accounting-vouchers'),
    ('Preparing vouchers', '5-illustration-preparing-vouchers-for-m-s-arora-'),
]

GAPS = {
    'c07-flow': '<b>Accounting voucher</b>',
    'c07-dncn': '<b>Buyer</b>',
    'c07-essentials': 'Date of <b>transaction</b>',
    'c07-which': 'No cash → <b>TRANSFER</b>',
    'c07-cheque': '<b>Drawee</b>',
    'c07-intra': '<b>IGST</b> at the full rate',
    'c07-gstinv': '<b>Place of supply</b>',
}

AR = '(A) both true, R explains A · (B) both true, R does not explain A · (C) A true, R false · (D) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows, right=()):
    """a short comparison table (fits a 390 px phone); columns in `right` are amounts (right-aligned)"""
    td = lambda i, x: f'<td style="text-align:right">{x}</td>' if i in right else f'<td>{x}</td>'
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(td(i, x) for i, x in enumerate(r)) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work, je, num, near = h.card, h.ex, h.trap, h.work, h.je, h.num, h.near
    N, S = 'ch07_detail', 'ch07_cheat'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    n0 = lambda x: num(x, 0)
    C = []

    # ---------------- Source documents ----------------
    cite('Business transaction', 'Source document (evidence)', 'Accounting voucher', 'Journal / special books', 'Trial Balance', 'Financial Statements',
         'A document that provides evidence of a transaction is a: (a) ledger (b) source document', 'Ans: (b)')
    C.append(card('c07-flow', T[0],
        'Where does accounting <b>begin</b>? Give the flow from a transaction to the financial statements.',
        '<div class="lt">Transaction → Source document (evidence) → <b>Accounting voucher</b> → Journal / special books → Ledger → Trial Balance → Financial Statements</div>' +
        ul('Every entry must be supported by <b>documentary evidence</b>', 'This makes the accounts <b>verifiable</b> and <b>objective</b>'),
        ex('A document that provides evidence of a transaction is a: (a) ledger (b) source document (c) trial balance (d) journal.',
           ['Ledger, trial balance and journal are records made later', 'The evidence itself is the source document'],
           '(b) source document')))

    cite('A document which provides evidence of a business transaction is called a Source Document (also called a supporting voucher',
         'Prepared at the time the transaction takes place', 'Shows date, parties, nature of transaction and amount',
         'The basis for preparing accounting vouchers', 'auto fare, tea for staff', 'approved by an authorised person of the firm')
    C.append(card('c07-srcdoc', T[0],
        'Define a <b>source document</b> and state its four features.',
        '<div class="lt"><b>Source document</b> (supporting voucher) = a document that gives evidence of a business transaction.</div>' +
        ul('<b>Written</b>, printed or electronic evidence', 'Prepared <b>at the time</b> of the transaction',
           'Shows <b>date, parties, nature</b> and <b>amount</b>', 'The <b>basis</b> for vouchers and entries in the books'),
        ex('No bill is received for a petty expense such as auto fare or tea for staff. What is the evidence?',
           ['There is no outside document', 'The firm prepares a voucher with the details', 'An authorised person approves it'],
           'A voucher approved by an authorised person; it becomes the evidence')))

    cite('Proof that the transaction actually took place', 'Basis of audit and tax assessment', 'Legal evidence in case of dispute',
         'Helps detect and prevent errors and frauds', 'salary/wages slip, purchase order, delivery challan, bank statement/passbook, e-way bill')
    C.append(card('c07-importance', T[0],
        'Why are source documents <b>important</b>? Give four reasons.',
        ul('<b>Proof</b> that the transaction actually took place', 'Basis of <b>audit</b> and <b>tax</b> assessment (income tax, GST)',
           '<b>Legal evidence</b> in case of a dispute', 'Help detect and prevent <b>errors and frauds</b>'),
        ex('Besides cash memos, invoices and receipts, name four other source documents.',
           ['Think of papers a business receives or prepares at the time of a transaction'],
           'Salary slip, purchase order, delivery challan, bank statement / passbook (also e-way bill, UPI advice, rent receipt)')))

    # ---------------- Cash memo and invoice ----------------
    memo = 10 * 60 + 20 * 15 + 2 * 150
    near(memo, 1200)
    cite('Issued by the seller to the buyer when goods are sold for cash', 'Notebooks (200 pages)', 'Ball pens', 'Geometry box',
         'Cash sales', 'Credit sales (also cash sales under GST)', 'Received immediately', 'Received later (as per terms)',
         'Which document is the buyer\'s evidence of a cash purchase?')
    C.append(card('c07-memo', T[1],
        'Cash memo vs invoice (bill): compare them on <b>issued for, payment, evidence of</b> and <b>recorded in</b>.',
        cmp(['Basis', 'Cash memo', 'Invoice / bill'],
            [('Issued for', 'Cash sales', 'Credit sales'), ('Payment', 'At once', 'Later (terms)'),
             ('Evidence of', 'Cash purchase / sale', 'Credit purchase / sale'), ('Recorded in', 'Cash Book', 'Purchases / Sales Book')]) +
        '<div class="lt">Both are issued by the <b>seller</b>: the original goes to the buyer, the copy stays with the seller.</div>',
        ex('Sri Lakshmi Stationers sells 10 notebooks @ ₹60, 20 pens @ ₹15 and 2 geometry boxes @ ₹150 for cash. Which document, and what total?',
           ['Cash sale → cash memo', f'10 × 60 + 20 × 15 + 2 × 150 = 600 + 300 + 300 = ₹{n0(memo)}',
            'Buyer\'s copy = evidence of a cash purchase'],
           f'Cash memo for ₹{n0(memo)}'),
        note='Under GST an invoice is issued for cash sales too.'))

    # ---------------- GST tax invoice ----------------
    cite('Name, address and GSTIN of the supplier', 'Serial invoice number (unique for the financial year) and date', 'HSN code of goods / SAC of services',
         'Place of supply (state name and code)', 'Invoice total in figures and words', 'Signature of the supplier / authorised signatory')
    C.append(card('c07-gstinv', T[2],
        'List the contents of a <b>GST tax invoice</b>.',
        ul('Supplier\'s name, address and <b>GSTIN</b>', 'Serial <b>invoice number</b> (unique for the year) and date',
           'Recipient\'s name, address and GSTIN', '<b>HSN</b> code (goods) / <b>SAC</b> (services); description, qty, rate',
           'Total value, trade discount, <b>taxable value</b>', 'CGST + SGST (intra-state) or IGST (inter-state): rate and amount',
           '<b>Place of supply</b> (state and code)', 'Total in figures and words; authorised signature'),
        ex('Who must issue a tax invoice, and for what kind of sale is an invoice normally prepared?',
           ['An invoice is prepared by the seller for a credit sale', 'A GST-registered supplier must issue a tax invoice'],
           'A GST-registered supplier; an invoice is normally for a credit sale')))

    tv, sg = 4 * 15000, 10 * 2200
    tot = tv + sg; td = tot * 10 / 100; taxable = tot - td; cg = taxable * 9 / 100; inv = taxable + 2 * cg
    near(tot, 82000); near(td, 8200); near(taxable, 73800); near(cg, 6642); near(inv, 87084)
    q5 = 20000 * 0.9 * 9 / 100
    near(q5, 1620)
    cite('LED Television 32-inch', 'Ceiling Fan 1200 mm', 'Less: Trade discount @ 10%', 'Taxable value', '87,084',
         'Goods sold for ₹20,000 (trade discount 10%) intra-state @ 18% GST. SGST = (a) ₹1,800 (b) ₹1,620', 'Ans: (b)',
         'GST is charged on the value after trade discount', 'cash discount is not deducted on the invoice')
    C.append(card('c07-invcalc', T[2],
        'Arora Electronics sells 4 TVs @ ₹15,000 and 10 fans @ ₹2,200 within Tamil Nadu, trade discount 10%, GST 18%. Work out the invoice.',
        cmp(['Item', '₹'], [('Total (60,000 + 22,000)', n0(tot)), ('Less: trade discount 10%', n0(td)), ('<b>Taxable value</b>', n0(taxable)),
                            ('Add: CGST 9%', n0(cg)), ('Add: SGST 9%', n0(cg)), ('<b>Invoice total</b>', n0(inv))], right=(1,)) +
        '<div class="lt">GST is charged on the value <b>after trade discount</b>; cash discount is not deducted on the invoice.</div>',
        ex('Goods sold for ₹20,000 (trade discount 10%) intra-state @ 18% GST. SGST = (a) ₹1,800 (b) ₹1,620 (c) ₹3,240 (d) ₹3,600.',
           ['Taxable value = 20,000 − 10% = ₹18,000', f'Intra-state → SGST = 9% × 18,000 = ₹{n0(q5)}'],
           f'(b) ₹{n0(q5)}'),
        trap='Take off the trade discount first; charge GST on the taxable value.'))

    ig = 40000 * 18 / 100; near(ig, 7200); near(40000 + ig, 47200)
    ig6 = 60000 * 18 / 100; near(ig6, 10800)
    cite('Intra-state (seller and place of supply in the same State', 'each half of the rate (18% = 9% + 9%)',
         'Inter-state (Chennai → Bengaluru): IGST at the full rate (18%)', 'From 22 September 2025', '5% and 18% slabs', '40% for luxury/sin goods',
         'Older books and papers use 12% and 28%', 'Inter-state sale ₹60,000 @ 18% — GST?', 'IGST ₹10,800; invoice ₹70,800', 'Mehta & Sons, Bengaluru')
    C.append(card('c07-intra', T[2],
        'Intra-state vs inter-state supply: which GST is charged, and at what rate?',
        ul('<b>Intra-state</b> (same State, e.g. Chennai → Madurai): <b>CGST + SGST</b>, each half the rate (18% = 9% + 9%)',
           '<b>Inter-state</b> (Chennai → Bengaluru): <b>IGST</b> at the full rate (18%)',
           '<b>Rates</b>: from 22 Sep 2025 mainly <b>5% and 18%</b> (40% luxury/sin); older papers use 12%/28%, same method') +
        je([('Mehta &amp; Sons', 40000 + ig)], [('Sales A/c', 40000), ('Output IGST A/c', ig)], 'Being goods sold on credit to Mehta &amp; Sons, Bengaluru @ 18% IGST'),
        ex('Inter-state sale ₹60,000 @ 18%: what GST is charged, and what is the invoice total?',
           ['Different States → IGST at the full 18%', f'IGST = 60,000 × 18% = ₹{n0(ig6)}', f'Invoice = 60,000 + {n0(ig6)} = ₹{n0(60000 + ig6)}'],
           f'IGST ₹{n0(ig6)}; invoice ₹{n0(60000 + ig6)}'),
        note='The entry shows Arora\'s inter-state credit sale to Mehta & Sons, Bengaluru: ₹40,000 + IGST.'))

    # ---------------- Receipt, pay-in-slip, cheque ----------------
    cite('Issued by the person receiving cash/cheque to the person making the payment', 'evidence of payment for the payer',
         'counterfoil is evidence of receipt for the receiver', 'Received with thanks from Shri Kiran', 'Kiran')
    C.append(card('c07-receipt', T[3],
        'What is a <b>receipt</b>? Who issues it, and whose evidence is it?',
        ul('Issued by the person <b>receiving</b> cash/cheque to the person <b>paying</b>',
           'Evidence of <b>payment</b> for the payer; its <b>counterfoil</b> is evidence of receipt for the receiver',
           'Shows date, number, payer, amount in figures and words, mode (cash/cheque/UPI), purpose, signature'),
        ex('Arora Electronics issues receipt R-118 for ₹15,000 cash received from Kiran. What entry does Arora make?',
           ['Cash comes in → Cash A/c Dr', 'Kiran (debtor) pays → Kiran Cr'],
           'Cash A/c Dr ₹15,000; To Kiran ₹15,000 (through a credit voucher)')))

    slip = 80 * 500 + 40 * 200 + 20 * 100
    near(slip, 50000)
    cite('A printed form supplied by the bank to deposit cash, cheques or drafts', 'the counterfoil (returned to the depositor, stamped and signed by the bank',
         'Who keeps the counterfoil of a pay-in-slip?', 'Depositor')
    C.append(card('c07-payin', T[3],
        'What is a <b>pay-in-slip</b>? Which part does the depositor keep?',
        ul('A printed form supplied by the <b>bank</b> to deposit cash, cheques or drafts',
           'Two parts: the <b>counterfoil</b>, stamped and signed by the bank and returned to the <b>depositor</b> (evidence of deposit), and the main slip kept by the bank'),
        ex('Arora deposits 80 notes of ₹500, 40 of ₹200 and 20 of ₹100. Find the total. Who keeps the counterfoil?',
           [f'80 × 500 + 40 × 200 + 20 × 100 = 40,000 + 8,000 + 2,000 = ₹{n0(slip)}', 'The bank stamps the counterfoil and returns it'],
           f'₹{n0(slip)}; the depositor keeps the counterfoil'),
        trap='The counterfoil (not the slip) stays with the depositor.'))

    cite('A cheque is a bill of exchange drawn on a specified banker and payable on demand', 'Drawer (account holder who writes it)',
         'Drawee (the bank)', 'Payee (the person to whom payment is made)', 'Name the parties to a cheque')
    C.append(card('c07-cheque', T[3],
        'Define a <b>cheque</b>. Who are its three parties?',
        '<div class="lt">A <b>cheque</b> = a bill of exchange drawn on a specified banker and payable on demand: an unconditional written order by the account holder to the bank to pay a sum to the person named (or bearer).</div>' +
        ul('<b>Drawer</b>: the account holder who writes it', '<b>Drawee</b>: the bank', '<b>Payee</b>: the person to be paid'),
        ex('Arora pays Sharma Traders by cheque. Name the drawer, drawee and payee. What entry does Arora make?',
           ['Arora writes the cheque → drawer', 'Arora\'s bank pays → drawee', 'Sharma Traders receives → payee',
            'Payer\'s books: Party A/c Dr, To Bank A/c'],
           'Drawer Arora · drawee the bank · payee Sharma Traders; Sharma Traders Dr, To Bank A/c'),
        fig=h.fig(N, 0, 'account-payee crossed cheque')))

    cite('Payable to the person who presents it at the counter', '"Bearer" cancelled', 'Two parallel lines on the top-left corner',
         'General crossing', 'Special crossing (bank\'s name written)', 'Account Payee crossing', 'Post-dated: bears a future date',
         'Stale: presented after 3 months from its date', 'A cheque presented after three months from its date is: (a) post-dated (b) stale', 'Ans: (b)')
    C.append(card('c07-chqtypes', T[3],
        'Name the <b>types of cheque</b>, including the three crossings.',
        ul('<b>Bearer</b>: paid to whoever presents it; passes by delivery', '<b>Order</b>: "bearer" cancelled; paid to the named payee after identification',
           '<b>Crossed</b>: two parallel lines top-left; money only into a bank account: <i>general</i> (two lines) · <i>special</i> (bank named) · <i>A/c payee</i> (only the payee\'s account)',
           '<b>Post-dated</b>: bears a future date · <b>Stale</b>: presented after 3 months'),
        ex('A cheque presented after three months from its date is: (a) post-dated (b) stale (c) crossed (d) bearer.',
           ['Post-dated = a future date', 'After 3 months the bank will not pay it'],
           '(b) stale')))

    # ---------------- Debit note and credit note ----------------
    cite('Buyer (purchaser) — for purchase returns', 'Seller (supplier) — for sales returns accepted', 'Sender has debited the receiver\'s account',
         'Purchases Return (Return Outward) Book', 'Sales Return (Return Inward) Book', 'Usually blue', 'Usually red',
         'A debit note is sent by: (a) seller to buyer (b) buyer to seller', 'Ans: (b)')
    C.append(card('c07-dncn', T[4],
        'Debit note vs credit note: compare them on <b>prepared by, meaning, book</b> and <b>ink</b>.',
        cmp(['Basis', 'Debit note', 'Credit note'],
            [('Prepared by', '<b>Buyer</b> (purchase return)', 'Seller (return accepted)'),
             ('Meaning', 'We have debited your a/c', 'We have credited your a/c'),
             ('Book', 'Purchases Return', 'Sales Return'), ('Ink', 'Blue', 'Red')]),
        ex('A debit note is sent by: (a) seller to buyer (b) buyer to seller (c) bank to customer (d) debtor to bank.',
           ['The buyer returns goods and reduces what it owes', 'It tells the supplier "we have debited your account"'],
           '(b) buyer to seller'),
        trap='Debit note = buyer; credit note = seller. Not the other way round.'))

    dn = 5000; dg = dn * 9 / 100
    near(dg, 450); near(dn + 2 * dg, 5900)
    cn = 15000 * 0.9; cg2 = cn * 9 / 100
    near(cn, 13500); near(cg2, 1215); near(cn + 2 * cg2, 15930)
    cite('Goods returned (value)', 'Total debited', 'Sharma Traders', '1 LED TV @ ₹15,000 less 10% trade discount', 'Total credited',
         'input GST reversed')
    C.append(card('c07-dn-calc', T[4],
        'Arora returns goods ₹5,000 + GST 18% (intra-state) to Sharma Traders with debit note DN/07. Give the amount and the entry in Arora\'s books.',
        je([('Sharma Traders', dn + 2 * dg)], [('Purchases Return A/c', dn), ('Input CGST A/c', dg), ('Input SGST A/c', dg)],
           'Being goods returned vide Debit Note DN/07; input GST reversed') +
        f'<div class="lt">Debit note total = 5,000 + CGST {n0(dg)} + SGST {n0(dg)} = <b>₹{n0(dn + 2 * dg)}</b></div>',
        ex('Venkat Stores returns 1 LED TV (₹15,000 less 10% trade discount) + GST 18%. Arora sends credit note CN/03. Find its total.',
           [f'Value = 15,000 − 10% = ₹{n0(cn)}', f'CGST = SGST = 9% × {n0(cn)} = ₹{n0(cg2)}', f'Total = {n0(cn)} + {n0(cg2)} + {n0(cg2)} = ₹{n0(cn + 2 * cg2)}'],
           f'Credit note for ₹{n0(cn + 2 * cg2)}'),
        note='The input GST on returned goods is reversed (credited), so only the net credit is claimed.'))

    # ---------------- Accounting vouchers ----------------
    cite('A voucher is a written document prepared on the basis of a source document', 'authorised by a responsible person',
         'preserved until audit and tax assessments are complete',
         'Vouchers should be preserved until audit and tax assessments are complete', 'Vouchers are documentary evidence of transactions. Ans: (A)')
    C.append(card('c07-voucher', T[5],
        'What is an <b>accounting voucher</b>?',
        '<div class="lt">A written document prepared from a source document (supporting voucher) that shows the <b>accounts debited and credited</b>, '
        'the amount and the narration, and is <b>authorised</b> by a responsible person. Entries in the books are made from it.</div>' +
        ul('Serially <b>numbered</b> and arranged date-wise', 'Kept until <b>audit</b> and <b>tax</b> assessments are complete'),
        ex('A: Vouchers should be preserved until audit and tax assessments are complete. R: Vouchers are documentary evidence of transactions. ' + AR,
           ['A is true', 'R is true, and it is why they must be kept: auditors and tax officers check them'],
           '(A)')))

    cite('Prepared on good quality paper; name of the firm printed at the top', 'Date of transaction (not the date of recording)',
         'Serial voucher number', 'Signature of the person who prepared it and of the authorised person',
         'A voucher shows the date on which the transaction is recorded', 'the voucher bears the date of the transaction')
    C.append(card('c07-essentials', T[5],
        'State the six <b>essentials of a voucher</b> (NCERT).',
        '<ol class="ls"><li>Good paper; <b>firm\'s name</b> printed at the top</li><li>Date of <b>transaction</b> (not of recording)</li>'
        '<li>Serial voucher <b>number</b></li><li>Accounts <b>debited and credited</b>, amount in figures</li>'
        '<li><b>Narration</b>, account-wise</li><li>Signatures: <b>prepared by</b> and <b>authorised by</b></li></ol>',
        ex('A: A voucher shows the date on which the transaction is recorded. R: Vouchers are prepared after source documents. ' + AR,
           ['A is false: a voucher bears the date of the transaction', 'R is true: vouchers are prepared from source documents'],
           '(D)')))

    cite('Evidence of a transaction', 'Prepared from source documents', 'Prepared internally by the accountant', 'Does not show Dr/Cr accounts',
         'Shows accounts debited & credited')
    C.append(card('c07-svsa', T[5],
        'Supporting (source) voucher vs accounting voucher: give three differences.',
        cmp(['Basis', 'Source doc.', 'Accounting voucher'],
            [('Nature', 'Evidence of a transaction', 'Prepared from source docs'),
             ('Prepared by', 'The party, at the time (often outside)', 'The accountant (inside)'),
             ('Dr / Cr', 'Not shown', 'Shown'), ('Examples', 'Cash memo, invoice, receipt', 'Debit, credit, transfer, journal')]),
        ex('Sort these: cash memo, transfer voucher, receipt, debit voucher.',
           ['Evidence from the time of the transaction → source documents', 'Prepared by the accountant showing Dr/Cr → accounting vouchers'],
           'Source documents: cash memo, receipt · Accounting vouchers: transfer voucher, debit voucher')))

    # ---------------- Types of vouchers ----------------
    cite('Cash A/c is the fixed credit', 'Cash A/c is the fixed debit',
         'credit purchases/sales, returns, depreciation, bad debts',
         'Voucher prepared for payment of rent in cash: (a) credit voucher (b) transfer voucher (c) debit voucher', 'Ans: (c)')
    C.append(card('c07-types', T[6],
        'Debit, credit and transfer vouchers: when is each prepared?',
        cmp(['Voucher', 'Used for', 'Fixed side'],
            [('<b>Debit</b>', 'Cash / bank <b>paid</b>', 'Cash Cr'), ('<b>Credit</b>', 'Cash / bank <b>received</b>', 'Cash Dr'),
             ('<b>Transfer</b>', 'No cash: credit buying / selling, returns, depreciation, bad debts', 'Nil')]),
        ex('Voucher prepared for payment of rent in cash: (a) credit voucher (b) transfer voucher (c) debit voucher (d) journal voucher.',
           ['Cash is paid → Cash A/c is credited', 'The voucher lists the account debited (Rent) → debit voucher'],
           '(c) debit voucher')))

    cite('One debit and one credit', 'Multiple debits with one credit, or multiple credits with one debit', 'Multiple debits and multiple credits',
         'A voucher with multiple debits and multiple credits is a: (a) transaction voucher (b) compound voucher (c) complex/journal voucher', 'Ans: (c)')
    C.append(card('c07-txcomp', T[6],
        'Transaction, compound and complex (journal) voucher: how many debits and credits does each have?',
        cmp(['Voucher', 'Debits', 'Credits'],
            [('Transaction', '1', '1'), ('Compound', 'Many', '1'), ('Compound', '1', 'Many'), ('Complex / journal', 'Many', 'Many')]),
        ex('A voucher with multiple debits and multiple credits is a: (a) transaction voucher (b) compound voucher (c) complex/journal voucher (d) credit voucher.',
           ['Compound = many on ONE side only', 'Many on BOTH sides = complex'],
           '(c) complex/journal voucher'),
        note='A compound voucher takes the form of a debit voucher or a credit voucher.'))

    dep = 600000 * 10 / 100 / 12
    near(dep, 5000)
    cite('Cash paid → DEBIT voucher', 'Cash received → CREDIT voucher', 'No cash → TRANSFER voucher', 'Many Dr + many Cr → JOURNAL (complex) voucher',
         'a debit voucher is named after the account(s) debited', 'Depreciation charged on machinery is recorded through a: (a) debit voucher (b) credit voucher (c) transfer voucher',
         'Depreciation charged on furniture @ 10% p.a. on ₹6,00,000 for one month')
    C.append(card('c07-which', T[6],
        'Which voucher? Give the <b>one-line test</b>.',
        ul('Cash paid → <b>DEBIT</b> voucher', 'Cash received → <b>CREDIT</b> voucher', 'No cash → <b>TRANSFER</b> voucher',
           'Many Dr + many Cr → <b>JOURNAL</b> (complex) voucher') +
        mn('A debit voucher is named after the account(s) debited (cash is credited), and vice versa'),
        ex('Arora charges depreciation on furniture @ 10% p.a. on ₹6,00,000 for one month. Which voucher, and what amount?',
           ['No cash moves → transfer voucher', f'6,00,000 × 10% × 1/12 = ₹{n0(dep)}', 'Depreciation A/c Dr, To Furniture A/c'],
           f'Transfer voucher T-07: Depreciation A/c Dr ₹{n0(dep)}, To Furniture A/c ₹{n0(dep)}')))

    # ---------------- Preparing vouchers ----------------
    cite('Collect & check source document', 'Decide type', 'Identify accounts Dr & Cr', 'Fill firm name, voucher no., date, accounts, codes, amounts, narration',
         'Sign (prepared by) & get authorised', 'File serially with source document', 'Paid insurance premium ₹6,000 by cheque', 'Debit (bank payment)')
    C.append(card('c07-steps', T[7],
        'What are the six <b>steps</b> in preparing a voucher?',
        '<ol class="ls"><li><b>Collect</b> and check the source document</li><li>Decide the <b>type</b> (payment / receipt / non-cash; simple / compound / complex)</li>'
        '<li>Identify the accounts <b>Dr and Cr</b> (Ch 6 rules)</li><li><b>Fill</b> firm name, voucher no., date, accounts, codes, amounts, narration</li>'
        '<li><b>Sign</b> (prepared by) and get it authorised</li><li><b>File</b> serially with the source document</li></ol>',
        ex('Paid insurance premium ₹6,000 by cheque. Name the voucher and the entry.',
           ['Money paid from the bank → a payment', 'Insurance (expense) Dr; Bank Cr'],
           'Debit (bank payment) voucher: Insurance A/c Dr, To Bank A/c ₹6,000'),
        note='Marks: correct title (½), firm name, number and date (½), Dr/Cr accounts and amounts (1), narration (½), signatures.'))

    dv = [('402', 'Salaries A/c', 30000), ('403', 'Rent A/c', 12000), ('404', 'Electricity A/c', 4800)]
    dvt = sum(x for *_, x in dv); near(dvt, 46800)
    cite('Voucher No. D-22', 'Credit Account: Cash A/c', 'Salaries for April paid', '46,800', 'Paid salaries ₹30,000, rent ₹12,000 and electricity ₹4,800 in cash')
    C.append(card('c07-dv', T[7],
        'Apr 30: Arora paid salaries ₹30,000, rent ₹12,000 and electricity ₹4,800 in cash. Prepare the voucher.',
        '<div class="lt"><b>DEBIT VOUCHER</b> (compound) · No. D-22 · April 30, 2026 · Credit Account: <b>Cash A/c</b> ₹' + n0(dvt) + '</div>' +
        cmp(['Code', 'Debit account', '₹'], [(c, a, n0(x)) for c, a, x in dv] + [('', '<b>Total</b>', f'<b>{n0(dvt)}</b>')], right=(2,)) +
        '<div class="lt">Authorised by ____ · Prepared by ____</div>',
        ex('Why is this one voucher, and why a debit voucher?',
           ['Cash is paid → debit voucher (Cash A/c is the fixed credit)', 'Three debits with one credit → compound',
            f'Total = 30,000 + 12,000 + 4,800 = ₹{n0(dvt)}'],
           f'A compound debit voucher; Cash A/c Cr ₹{n0(dvt)}')))

    cv = [('Kiran', 15000), ('Raman', 10000), ('Commission Received A/c', 2500)]
    cvt = sum(x for _, x in cv); near(cvt, 27500)
    cite('Voucher No. C-15', 'Debit Account: Cash A/c', 'Received cash ₹15,000 from Kiran, ₹10,000 from Raman and commission ₹2,500')
    C.append(card('c07-cv', T[7],
        'Apr 18: Arora received cash ₹15,000 from Kiran, ₹10,000 from Raman and commission ₹2,500. Prepare the voucher.',
        '<div class="lt"><b>CREDIT VOUCHER</b> (compound) · No. C-15 · April 18, 2026 · Debit Account: <b>Cash A/c</b> ₹' + n0(cvt) + '</div>' +
        cmp(['Code', 'Credit account', '₹'], [('201', 'Kiran', n0(15000)), ('202', 'Raman', n0(10000)), ('305', 'Commission Recd. A/c', n0(2500)),
                                             ('', '<b>Total</b>', f'<b>{n0(cvt)}</b>')], right=(2,)),
        ex('Which account is fixed in a credit voucher, and what is its amount here?',
           ['Cash is received → Cash A/c is the fixed debit', 'The voucher lists the accounts credited',
            f'15,000 + 10,000 + 2,500 = ₹{n0(cvt)}'],
           f'Cash A/c Dr ₹{n0(cvt)}')))

    pg = 50000 * 9 / 100; near(pg, 4500); near(50000 + 2 * pg, 59000)
    cite('Neel, a trainee, files a supplier\'s GST tax invoice for ₹59,000', 'A transfer (non-cash) compound voucher',
         'A debit voucher is prepared when the supplier is actually paid', 'Voucher No. J-09')
    C.append(card('c07-tv', T[7],
        'Apr 8: Arora bought goods from Sharma Traders, Chennai on credit ₹50,000 + GST 18%. Which voucher, and what does it record?',
        '<div class="lt"><b>TRANSFER VOUCHER</b> (compound, credit purchase) · No. J-09</div>' +
        je([('Purchases A/c', 50000), ('Input CGST A/c', pg), ('Input SGST A/c', pg)], [('Sharma Traders', 50000 + 2 * pg)],
           'Being goods purchased on credit @ 18% GST (CGST 9% + SGST 9%)'),
        ex('Neel files this ₹59,000 invoice under "cash vouchers" and prepares a debit voucher, though nothing has been paid. Is he right? When will a debit voucher be prepared?',
           ['The invoice is evidence of a CREDIT purchase: no cash moved', 'So a transfer (non-cash) compound voucher is needed',
            'A debit voucher comes later, when the supplier is actually paid (Supplier Dr, Cash/Bank Cr)'],
           'No: prepare a transfer voucher now; a debit voucher only when Sharma Traders is paid'),
        trap='A credit invoice received → transfer voucher, not debit voucher.'))

    mg = 100000 * 9 / 100; mt = 100000 + 2 * mg; due = mt - 50000
    near(mg, 9000); near(mt, 118000); near(due, 68000)
    cite('Voucher No. J-11', 'Bought machinery from Kirloskar Ltd., Chennai ₹1,00,000 + GST; paid ₹50,000 by cheque, balance later',
         'total ₹1,18,000 − ₹50,000 paid = ₹68,000 payable')
    C.append(card('c07-jv', T[7],
        'Apr 20: machinery from Kirloskar Ltd., Chennai ₹1,00,000 + GST 18%; ₹50,000 paid by cheque, balance later. Which voucher? Give its entry.',
        '<div class="lt"><b>JOURNAL VOUCHER</b> (complex: many Dr, many Cr) · No. J-11</div>' +
        je([('Machinery A/c', 100000), ('Input CGST A/c', mg), ('Input SGST A/c', mg)], [('Bank A/c', 50000), ('Kirloskar Ltd.', due)],
           'Being machinery purchased; ₹50,000 paid by cheque, balance payable'),
        ex('How much is still payable to Kirloskar Ltd.?',
           [f'GST = 1,00,000 × 9% = ₹{n0(mg)} each (CGST, SGST)', f'Total = 1,00,000 + {n0(mg)} + {n0(mg)} = ₹{n0(mt)}',
            f'Payable = {n0(mt)} − 50,000 = ₹{n0(due)}'],
           f'₹{n0(due)}')))

    bv, sold = 8000, 6500
    loss = bv - sold; near(loss, 1500)
    cite('Rohan, a debtor, declared insolvent', 'Goods ₹2,000 taken by proprietor for personal use', 'Salary ₹9,000 outstanding at year-end',
         'Withdrew ₹10,000 cash from bank for office use', 'Contra (bank → cash)', 'Sold old furniture (book value ₹8,000) for ₹6,500 cash',
         'Journal voucher (compound: 2 Dr, 1 Cr)', 'Loss on Sale ₹1,500')
    C.append(card('c07-drill', T[7],
        'Name the voucher and the Dr/Cr: bad debt ₹3,000 (Rohan) · goods ₹2,000 taken for personal use · salary ₹9,000 outstanding · cash ₹10,000 drawn from bank.',
        cmp(['Transaction', 'Voucher', 'Dr', 'Cr'],
            [('Rohan insolvent', 'Transfer', 'Bad Debts', 'Rohan'), ('Goods for own use', 'Transfer', 'Drawings', 'Purchases'),
             ('Salary O/s', 'Transfer', 'Salary', 'O/s Salary'), ('Cash from bank', 'Contra', 'Cash', 'Bank')]),
        ex('Old furniture (book value ₹8,000) is sold for ₹6,500 cash. Which voucher and entry?',
           [f'Loss = 8,000 − 6,500 = ₹{n0(loss)}', f'Cash ₹{n0(sold)} Dr and Loss on Sale ₹{n0(loss)} Dr; Furniture ₹{n0(bv)} Cr',
            'Two debits, one credit → a journal (compound) voucher'],
           f'Journal voucher: Cash A/c Dr {n0(sold)}, Loss on Sale A/c Dr {n0(loss)}, To Furniture A/c {n0(bv)}'),
        note='The contra entry (cash from bank) goes through a debit or credit voucher as the firm\'s practice is.'))

    # ---------------- 🪤 trap cards ----------------
    h.cite(S, 'Debit note = buyer; credit note = seller')
    C.append(trap('t07-dn', T[4],
        work('Venkat Stores (the buyer) returns a damaged TV to Arora. Which note does Venkat Stores send?',
             ['Venkat\'s account with Arora will be reduced', 'Reducing an account means crediting it', 'Answer: Venkat Stores sends a credit note']),
        'The buyer sends a DEBIT note ("we have debited your account"); the seller replies with a credit note.',
        'Venkat Stores sends a <b>debit note</b>; Arora, accepting the return, sends a <b>credit note</b> (CN/03).'))

    h.cite(S, 'Voucher carries', 'transaction date', 'not recording date')
    C.append(trap('t07-date', T[5],
        work('Wages were paid on 3 April; the accountant writes the voucher on 6 April. What date goes on the voucher?',
             ['The voucher is written on 6 April', 'A document carries the date it is written', 'Answer: 6 April']),
        'A voucher carries the date of the TRANSACTION, not the date it is recorded.',
        'Date the voucher <b>3 April</b>, the date of the transaction.'))

    wrong = tot * 9 / 100
    h.cite(S, 'GST on value', 'after trade discount')
    C.append(trap('t07-gst', T[2],
        work('Goods ₹82,000, trade discount 10%, intra-state GST 18%. Find the CGST.',
             [f'CGST = 9% × 82,000 = ₹{n0(wrong)}', f'SGST = ₹{n0(wrong)}', 'Then deduct the trade discount from the total']),
        'GST is charged on the taxable value, i.e. AFTER trade discount.',
        f'Taxable value = 82,000 − 8,200 = ₹{n0(taxable)} → CGST = SGST = 9% × {n0(taxable)} = <b>₹{n0(cg)}</b>; invoice ₹{n0(inv)}.'))

    h.cite(S, 'Credit invoice received → transfer voucher, not debit voucher')
    C.append(trap('t07-credit', T[6],
        work('A supplier\'s invoice for ₹59,000 (credit purchase) is received. Which voucher?',
             ['The firm will have to pay ₹59,000', 'Payments go through a debit voucher', 'Answer: debit voucher']),
        'Nothing has been paid yet: a credit purchase is a non-cash transaction.',
        '<b>Transfer voucher</b> now (Purchases + Input GST Dr, Supplier Cr); a debit voucher only when the supplier is paid.'))

    h.cite(S, 'Pay-in-slip counterfoil stays with depositor')
    C.append(trap('t07-payin', T[3],
        work('After depositing ₹50,000, what evidence does Arora keep?',
             ['The bank keeps the counterfoil for its records', 'Arora keeps a copy of the main slip', 'Answer: the main slip']),
        'It is the other way round: the bank keeps the main slip and returns the stamped counterfoil.',
        'Arora keeps the <b>counterfoil</b>, stamped and signed by the bank: it is the evidence of deposit.'))

    return C
