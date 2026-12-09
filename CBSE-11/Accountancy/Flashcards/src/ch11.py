"""Ch 11 Special Purpose Books II: Other Books — revision cards. Every invoice, book total, return and journal amount below is
COMPUTED here from the illustration's own data and tied with h.near to the figure the verified Notes print
(Accountancy/src/frag/ch11_detail.html); facts, list items and MCQ/A–R keys are tied to the Notes with cite(...).
Journal entries are drawn with h.je, which checks that debits equal credits."""

CH = 11
TITLE = 'Special Purpose Books II: Other Books'
UNIT = '2'
TOPICS = [
    ('Subsidiary books: which book?', '1-the-subsidiary-books-at-a-glance'),
    ('Purchases Book', '2-purchases-book-purchases-journal'),
    ('Sales Book', '3-sales-book-sales-journal'),
    ('GST in the day books', '4-subsidiary-books-with-gst'),
    ('Return books, debit and credit notes', '5-purchases-return-book-and-sales-return-book'),
    ('Journal Proper', '6-journal-proper-journal-residual'),
    ('Practice: which book?', '7-practice-theory-competency-questions'),
]

GAPS = {
    'c11-filter': '<b>CREDIT + GOODS</b>',
    'c11-td': '<b>never posted</b>',
    'c11-gst-type': '<b>IGST</b> at the full rate',
    'c11-dncn': '<tr><td>Book</td><td>Purchases Return</td><td>Sales Return</td></tr>',
    'c11-draw': 'Credit <b>Purchases A/c</b> at cost',
    'c11-post-gst': '“To Sundries as per Purchases Book”',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work, near, je = h.card, h.ex, h.trap, h.work, h.near, h.je
    N, CH_ = 'ch11_detail', 'ch11_cheat'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite(CH_, *p)
    n0 = lambda x: h.num(x, 0)
    r0 = lambda x: h.rs(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    def inv(items, td=0, gst=0, intra=True):
        """one invoice line of a day book: items [(qty, rate)], trade discount %, GST % → dict of every step"""
        gross = sum(q * r for q, r in items)
        disc = gross * td / 100
        net = gross - disc
        tax = net * gst / 100
        return {'gross': gross, 'td': disc, 'net': net, 'half': tax / 2 if intra else 0, 'igst': 0 if intra else tax,
                'tax': tax, 'total': net + tax}

    def tbl(rows):
        """a 2-column workings table (label | ₹)"""
        return ('<table class="cmp"><tr><th>Details</th><th>₹</th></tr>' +
                ''.join(f'<tr><td>{a}</td><td class="r">{b}</td></tr>' for a, b in rows) + '</table>')

    # ================= Subsidiary books: which book? =================
    books = [('Purchases Book', 'Purchases Journal, Invoice Book', 'credit purchases of goods', 'invoice received'),
             ('Sales Book', 'Sales Journal, Sales Day Book', 'credit sales of goods', 'copy of invoice issued'),
             ('Purchases Return Book', 'Return Outwards Book', 'goods returned to suppliers', 'debit note'),
             ('Sales Return Book', 'Return Inwards Book', 'goods returned by customers', 'credit note'),
             ('Journal Proper', 'Journal Residual', 'everything that fits no other book', 'vouchers, notes')]
    cite('Purchases Journal, Invoice Book', 'Sales Journal, Sales Day Book', 'Return Outwards Book', 'Return Inwards Book',
         'Journal Residual', 'Invoice / bill received', 'Copy of invoice issued', 'Debit Note sent', 'Credit Note sent',
         'Everything that fits no other book', 'Which document is the basis of the Sales Return Book? Credit note.')
    C.append(card('c11-books', T[0],
        'Name the <b>other subsidiary books</b> (besides the cash book), what each records, its other name and its source document.',
        ul(*[f'<b>{b}</b> ({o}): {r} · <i>{d}</i>' for b, o, r, d in books]),
        ex('Self-test: Which document is the basis of the Sales Return Book?',
           ['Goods come back FROM a customer, so the seller gives the customer credit',
            'The seller prepares a credit note and sends it to the customer'],
           'Credit note'),
        note='Only the periodic totals of the day books are posted to the ledger; that is why the journal is split up.',
        fig=h.fig(N, 0, 'From document')))

    p1 = [inv([(100, 450), (80, 380)], 10), inv([(60, 420)], 5), inv([(40, 250)], 10)]
    tot1 = near(sum(x['total'] for x in p1), 100800)
    cite('Division of labour', 'Specialisation & efficiency', 'Saving of time', 'Easy reference', 'Better internal check',
         'monthly credit purchases', 'To Sundries as per Purchases Book')
    C.append(card('c11-adv', T[0],
        'State the <b>advantages</b> of keeping special purpose (subsidiary) books.',
        ul('<b>Division of labour</b>: different clerks keep different books',
           '<b>Specialisation and efficiency</b>: each clerk masters one type of work',
           '<b>Saving of time</b>: only the periodic total is posted, not every entry',
           '<b>Easy reference</b>: all credit sales (say) are in one place',
           '<b>Internal check</b>: fewer errors; helps audit',
           '<b>Quick information</b> for management, e.g. monthly credit purchases'),
        ex('Vidya Book Depot entered three supplier invoices in its Purchases Book in April. How many postings reach Purchases A/c, and for how much? (Illustration 1)',
           [f'Invoices: {" + ".join(n0(x["total"]) for x in p1)}',
            f'Only the month\'s total is posted: To Sundries as per Purchases Book {r0(tot1)}'],
           f'One posting of {r0(tot1)} (the suppliers are posted one by one)')))

    cheat('Cash / bank / UPI / cheque? → Cash Book', 'Anything else → Journal Proper', 'Day book = CREDIT + GOODS')
    cite('Credit purchase of furniture by a cloth merchant is recorded in', 'Ans (c)',
         'but if the firm deals in computers it is goods → Purchases Book')
    C.append(card('c11-filter', T[0],
        'Which book? Give the <b>filter</b> that decides where a transaction is recorded.',
        ul('<b>Cash / bank / UPI / cheque</b> → Cash Book (even cash purchases or sales of goods)',
           '<b>Credit purchase</b> of goods → Purchases Book · <b>credit sale</b> of goods → Sales Book',
           '<b>Goods returned</b> to a supplier → Purchases Return Book · by a customer → Sales Return Book',
           '<b>Anything else</b> (credit assets, adjustments) → Journal Proper') +
        mn('Day book = <b>CREDIT + GOODS</b> (both needed)'),
        ex('Credit purchase of furniture by a cloth merchant is recorded in (a) Purchases Book (b) Cash Book (c) Journal Proper (d) Sales Book.',
           ['It is on credit, so not the Cash Book', 'Furniture is an asset, not the cloth he deals in → not a day book'],
           '(c) Journal Proper'),
        trap='A computer bought on credit is goods (Purchases Book) only for a firm that deals in computers.'))

    # ================= Purchases Book =================
    cite('All credit purchases of goods are recorded in the purchases journal', 'Cash purchases of goods → Cash Book',
         'Credit purchase of furniture, machinery, computer → Journal Proper',
         'Purchase of stationery/office supplies on credit (not trading goods) → Journal Proper',
         'Purchases Book records: (a) all purchases (b) cash purchases of goods (c) credit purchases of goods (d) credit purchases of assets. Ans (c)')
    C.append(card('c11-pb', T[1],
        'What is recorded in the <b>Purchases Book</b>, and what is kept out of it?',
        '<div class="lt"><b>Purchases Book</b> = the book of <b>credit purchases of goods</b> (goods dealt in or raw material), entered at the net value after trade discount; source document: the supplier\'s <b>invoice</b>.</div>' +
        ul('<b>Not here</b>: cash purchases of goods → Cash Book',
           '<b>Not here</b>: furniture, machinery, computer bought on credit → Journal Proper',
           '<b>Not here</b>: stationery / office supplies on credit → Journal Proper',
           '<b>Not here</b>: cash discount → Journal Proper / Cash Book'),
        ex('Purchases Book records: (a) all purchases (b) cash purchases of goods (c) credit purchases of goods (d) credit purchases of assets.',
           ['Cash purchases go to the Cash Book', 'Credit purchases of assets go to Journal Proper'],
           '(c) credit purchases of goods')))

    a = p1[0]
    cite('Date | Invoice No. | Name of Supplier (Account to be credited) | L.F. | Details ₹ | Amount ₹'.replace(' |', ''),
         '100 copies Accountancy XI @ ₹450', '80 copies Business Studies XI @ ₹380')
    C.append(card('c11-pb-format', T[1],
        'Draw the <b>columns</b> of a Purchases Book. What goes in the Details column?',
        '<div class="lt">Date · Invoice No. · Name of Supplier (<b>A/c to be credited</b>) · L.F. · Details ₹ · Amount ₹</div>' +
        ul('<b>Details</b>: items, qty × rate, less trade discount (and add GST, if any)',
           '<b>Amount</b>: the net invoice value of each invoice',
           '<b>Total</b> at the end of the period = debit to Purchases A/c'),
        ex('Orient Publishers, Inv. 4512: 100 copies @ ₹450 and 80 copies @ ₹380, trade discount 10%. Show the Details and the Amount. (Illustration 1)',
           [f'100 × 450 = {n0(near(100 * 450, 45000))} · 80 × 380 = {n0(near(80 * 380, 30400))} → {n0(near(a["gross"], 75400))}',
            f'Less T.D. 10% = {n0(near(a["td"], 7540))}',
            f'Net = {n0(near(a["net"], 67860))}'],
           f'Amount column: {r0(a["total"])}'),
        note='The Sales Book has the same columns with "Name of Customer (A/c to be debited)".'))

    orient = p1[0]['total'] + p1[2]['total']
    cite('Individual suppliers accounts may be posted daily', 'Orient Publishers Cr. ₹76,860', 'Kalyani Publishers Cr. ₹23,940',
         'In the purchases book, the account to be credited is', 'Ans (b)')
    C.append(card('c11-pb-post', T[1],
        'How is the <b>Purchases Book posted</b> to the ledger?',
        ul('<b>Each supplier</b> is credited with the invoice amount: "By Purchases A/c" (can be done daily)',
           '<b>Periodic total</b> (net of T.D., before GST) is debited to Purchases A/c: "To Sundries as per Purchases Book"',
           '<b>GST totals</b>, if any, are debited to Input CGST / SGST / IGST A/cs'),
        ex('Post Illustration 1: Orient Publishers invoices 67,860 and 9,000; Kalyani Publishers 23,940. Give the three ledger figures.',
           [f'Orient Publishers Cr.: 67,860 + 9,000 = {r0(near(orient, 76860))}',
            f'Kalyani Publishers Cr.: {r0(near(p1[1]["total"], 23940))}',
            f'Purchases A/c Dr.: {r0(tot1)} = {n0(orient)} + {n0(p1[1]["total"])} ✔'],
           f'Purchases Dr. {r0(tot1)}; Orient Cr. {r0(orient)}; Kalyani Cr. {r0(p1[1]["total"])}'),
        trap='The supplier is the account CREDITED from the Purchases Book, never Purchases A/c.'))

    # ================= Sales Book =================
    s1 = [inv([(50, 520), (30, 440)], 5), inv([(40, 480)]), inv([(20, 300)], 5)]
    tot2 = near(sum(x['total'] for x in s1), 62140)
    bright = near(s1[0]['total'] + s1[2]['total'], 42940)
    cite('All credit sales of merchandise are recorded in the sales journal', 'credit sale of old assets goes to the journal proper',
         'By Sundries as per Sales Book', 'Bright Public School Dr. ₹42,940', 'Gyan Coaching Centre Dr. ₹19,200',
         'Ravi Dr. To Computer A/c')
    C.append(card('c11-sb', T[2],
        'What does the <b>Sales Book</b> record, and how is it posted?',
        '<div class="lt"><b>Sales Book</b> = the book of <b>credit sales of goods</b> (merchandise); source document: the copy of the sales invoice issued.</div>' +
        ul('<b>Each customer</b> is debited with the invoice amount: "To Sales A/c"',
           '<b>Periodic total</b> (net of T.D.) is credited to Sales A/c: "By Sundries as per Sales Book"',
           '<b>GST totals</b> are credited to Output CGST / SGST / IGST A/cs',
           '<b>Not here</b>: cash sales (Cash Book); credit sale of an old asset (Journal Proper)'),
        ex('Vidya Book Depot\'s Sales Book: Inv. 51 to Bright Public School 50 @ ₹520 + 30 @ ₹440, T.D. 5%; Inv. 52 to Gyan Coaching 40 @ ₹480; Inv. 53 to Bright 20 @ ₹300, T.D. 5%. Find the book total and Bright\'s balance. (Illustration 2)',
           [f'Inv. 51: {n0(s1[0]["gross"])} − {n0(s1[0]["td"])} = {n0(near(s1[0]["total"], 37240))}',
            f'Inv. 52: {n0(near(s1[1]["total"], 19200))} · Inv. 53: {n0(s1[2]["gross"])} − {n0(s1[2]["td"])} = {n0(near(s1[2]["total"], 5700))}',
            f'Total = {r0(tot2)} → Sales A/c Cr. · Bright Dr. {n0(s1[0]["total"])} + {n0(s1[2]["total"])} = {r0(bright)}'],
           f'Sales A/c Cr. {r0(tot2)}; Bright Public School Dr. {r0(bright)}'),
        note='Apr 26 "old computer sold to Ravi on credit" is not a sale of goods → Journal Proper: Ravi Dr. To Computer A/c.'))

    cite('Trade discount is: (a) recorded in Journal Proper (b) recorded in Purchases Book as an expense (c) deducted in the details column and not posted to any account (d) credited to Discount A/c. Ans (c)',
         'A: Trade discount is shown in the Purchases Book. R: Trade discount is posted to Discount Received A/c. Ans (c)')
    cheat('Trade discount is never posted; cash discount → Journal Proper.')
    C.append(card('c11-td', T[1],
        'How are <b>trade discount</b> and <b>cash discount</b> treated in the subsidiary books?',
        ul('<b>Trade discount</b>: deducted in the Details column only; <b>never posted</b> to any account',
           '<b>Cash discount</b>: allowed / received on payment; recorded through the Cash Book (with the cash) or Journal Proper',
           '<b>GST</b> is charged on the value <b>after</b> trade discount'),
        ex('A: Trade discount is shown in the Purchases Book. R: Trade discount is posted to Discount Received A/c. ' + AR,
           ['A is true: it is shown as "Less: Trade Discount" in the Details column', 'R is false: it is never posted to any account'],
           '(c)')))

    # ================= GST in the day books =================
    cite('CGST + SGST are charged at half the rate each', 'for an inter-state supply IGST is charged at the full rate',
         'Input GST (recoverable — an asset)', 'Output GST (payable — a liability)',
         '(1) Which GST applies? IGST 5% (inter-state).')
    C.append(card('c11-gst-type', T[3],
        'When is <b>CGST + SGST</b> charged and when <b>IGST</b>? What is Input GST and Output GST?',
        ul('<b>Intra-state</b> (supplier and buyer in the same State): CGST + SGST, <b>half the rate each</b>',
           '<b>Inter-state</b> (different States): <b>IGST</b> at the full rate',
           '<b>Buyer\'s books</b>: Input GST, recoverable → an <b>asset</b>',
           '<b>Seller\'s books</b>: Output GST, payable → a <b>liability</b>'),
        ex('Case: Meena Fabrics, Jaipur (Rajasthan) receives an invoice for cloth from Surat Textiles, Gujarat; GST 5%. Which GST applies?',
           ['Jaipur is in Rajasthan, Surat is in Gujarat: two different States', 'Inter-state supply → IGST at the full rate'],
           'IGST 5%'),
        note='Madurai → Chennai is intra-state (CGST 9% + SGST 9%); Bengaluru → Chennai is inter-state (IGST 18%).'))

    m = inv([(1, 20000)], 10, 18)
    cite('Invoice value = (List price − Trade discount) + GST on the net amount',
         'Goods of list price ₹20,000, T.D. 10%, GST 18% intra-state, bought on credit', 'Ans (b) — 18,000 + 1,620 + 1,620')
    C.append(card('c11-gst-inv', T[3],
        'How is the <b>invoice value</b> worked out in the Details column of a GST day book?',
        '<div class="lt">Invoice value = (List price − <b>Trade discount</b>) + GST on the net amount</div>' +
        ul('<b>Qty × rate</b> = list price', '<b>Less</b> trade discount = net', '<b>Add</b> CGST + SGST (intra) or IGST (inter) on the net'),
        ex('Goods of list price ₹20,000, T.D. 10%, GST 18% intra-state, bought on credit. Amount credited to the supplier? (a) ₹23,600 (b) ₹21,240 (c) ₹18,000 (d) ₹21,600',
           [f'Net = 20,000 − 2,000 = {n0(near(m["net"], 18000))}',
            f'CGST 9% = {n0(near(m["half"], 1620))} · SGST 9% = {n0(m["half"])}',
            f'Invoice = {n0(m["net"])} + {n0(m["half"])} + {n0(m["half"])} = {n0(m["total"])}'],
           f'(b) {r0(near(m["total"], 21240))}'),
        trap='GST is on the value AFTER trade discount (₹23,600 is GST on the list price).'))

    q = inv([(1, 50000)], 20, 5, intra=False)
    cite('From 22 Sep 2025 GST slabs were rationalised mainly to 5% and 18% (40% for luxury/sin goods)',
         'Older books/papers use 12% and 28% — the method is identical',
         'Goods ₹50,000 less 20% T.D. + IGST 5% sold on credit — Sales Book amount? 40,000 + 2,000 = ₹42,000.',
         'Some books show GST in separate columns (Net | CGST | SGST | IGST | Total)')
    C.append(card('c11-gst-rates', T[3],
        'Which <b>GST rates</b> do current questions use, and what if an old paper uses 12% or 28%?',
        ul('<b>From 22 Sep 2025</b>: mainly <b>5%</b> and <b>18%</b> (40% for luxury / sin goods)',
           '<b>Old papers</b>: 12% and 28%; the method is identical',
           '<b>Layout</b>: GST in the Details column, or separate columns Net | CGST | SGST | IGST | Total; both earn full marks'),
        ex('Self-test: Goods ₹50,000 less 20% T.D. + IGST 5% are sold on credit. What amount goes in the Sales Book?',
           [f'Net = 50,000 − {n0(q["td"])} = {n0(near(q["net"], 40000))}',
            f'IGST 5% = {n0(near(q["igst"], 2000))}'],
           r0(near(q["total"], 42000)))))

    p3 = [inv([(40, 2500), (25, 1600)], 10, 18), inv([(30, 3200)], 5, 18, intra=False), inv([(50, 400)], 0, 18)]
    pur3 = near(sum(x['net'] for x in p3), 237200)
    cg3 = near(sum(x['half'] for x in p3), 13140)
    ig3 = near(sum(x['igst'] for x in p3), 16416)
    tot3 = near(sum(x['total'] for x in p3), 279896)
    assert pur3 + 2 * cg3 + ig3 == tot3
    cite('40 ceiling fans @ ₹2,500', '25 table fans @ ₹1,600', '30 mixer grinders @ ₹3,200', '50 packs of LED bulbs @ ₹400')
    C.append(card('c11-gst-pb', T[3],
        'Below the total of a <b>Purchases Book with GST</b>, how is the total split for posting?',
        ul('<b>Purchases A/c Dr.</b> with the net (pre-GST) total', '<b>Input CGST A/c Dr.</b> and <b>Input SGST A/c Dr.</b> with the intra-state tax',
           '<b>Input IGST A/c Dr.</b> with the inter-state tax', 'The parts must add up to the book total'),
        ex('Sri Balaji Electricals, Chennai (GST 18%): Kumar Electricals, Madurai 40 fans @ ₹2,500 + 25 @ ₹1,600, T.D. 10%; Deccan Appliances, Bengaluru 30 grinders @ ₹3,200, T.D. 5%; Kumar 50 LED packs @ ₹400. Split the book total. (Illustration 3)',
           [f'Inv. 211: {n0(p3[0]["net"])} + CGST {n0(near(p3[0]["half"], 11340))} + SGST {n0(p3[0]["half"])} = {n0(near(p3[0]["total"], 148680))}',
            f'Inv. K-78 (inter-state): {n0(p3[1]["net"])} + IGST {n0(p3[1]["igst"])} = {n0(near(p3[1]["total"], 107616))}',
            f'Inv. 305: {n0(p3[2]["net"])} + CGST {n0(p3[2]["half"])} + SGST {n0(p3[2]["half"])} = {n0(near(p3[2]["total"], 23600))}',
            f'Total {n0(tot3)} = Purchases {n0(pur3)} + CGST {n0(cg3)} + SGST {n0(cg3)} + IGST {n0(ig3)}'],
           f'Purchases A/c Dr. {r0(pur3)}; Input CGST Dr. {r0(cg3)}; Input SGST Dr. {r0(cg3)}; Input IGST Dr. {r0(ig3)}'),
        note='Bought for cash (Apr 17) → Cash Book; computer for office on credit (Apr 20) → Journal Proper.'))

    s4 = [inv([(20, 3200)], 5, 18), inv([(15, 4000)], 10, 18, intra=False), inv([(10, 2100), (30, 550)], 0, 18)]
    sal4 = near(sum(x['net'] for x in s4), 152300)
    cg4 = near(sum(x['half'] for x in s4), 8847)
    ig4 = near(sum(x['igst'] for x in s4), 9720)
    tot4 = near(sum(x['total'] for x in s4), 179714)
    cite('Sold to Kerala Home Needs, Kochi (Inv. S-02) 15 mixer grinders @ ₹4,000, T.D. 10%')
    C.append(card('c11-gst-sb', T[3],
        'Below the total of a <b>Sales Book with GST</b>, how is the total split for posting?',
        ul('<b>Sales A/c Cr.</b> with the net (pre-GST) total', '<b>Output CGST A/c Cr.</b> and <b>Output SGST A/c Cr.</b> (intra-state)',
           '<b>Output IGST A/c Cr.</b> (inter-state)', '<b>Each customer Dr.</b> with the full invoice value'),
        ex('Sri Balaji Electricals, Chennai (GST 18%): Lakshmi Stores, Chennai 20 fans @ ₹3,200, T.D. 5%; Kerala Home Needs, Kochi 15 grinders @ ₹4,000, T.D. 10%; Ram & Co., Coimbatore 10 fans @ ₹2,100 + 30 LED packs @ ₹550. Split the total. (Illustration 4)',
           [f'S-01: {n0(s4[0]["net"])} + {n0(s4[0]["half"])} + {n0(s4[0]["half"])} = {n0(near(s4[0]["total"], 71744))}',
            f'S-02 (Kerala): {n0(s4[1]["net"])} + IGST {n0(s4[1]["igst"])} = {n0(near(s4[1]["total"], 63720))}',
            f'S-03: {n0(s4[2]["net"])} + {n0(s4[2]["half"])} + {n0(s4[2]["half"])} = {n0(near(s4[2]["total"], 44250))}',
            f'Total {n0(tot4)} = Sales {n0(sal4)} + CGST {n0(cg4)} + SGST {n0(cg4)} + IGST {n0(ig4)}'],
           f'Sales A/c Cr. {r0(sal4)}; Output CGST Cr. {r0(cg4)}; Output SGST Cr. {r0(cg4)}; Output IGST Cr. {r0(ig4)}')))

    rows = [('Purchases', 'Purchases; Input GST', 'each supplier'), ('Sales', 'each customer', 'Sales; Output GST'),
            ('Purch. Return', 'each supplier', 'Purch. Return; Input GST'), ('Sales Return', 'Sales Return; Output GST', 'each customer')]
    cite('Purchases | Purchases; Input CGST, SGST, IGST | each supplier'.replace(' |', ''),
         'A: Each customer’s account is debited from the Sales Book. R: The periodic total of the Sales Book is credited to Sales A/c. Ans (b)')
    cheat('Totals: “To/By Sundries as per … Book”.')
    C.append(card('c11-post-gst', T[3],
        'Posting from each day book: which accounts are <b>debited</b> and which <b>credited</b>?',
        '<table class="cmp"><tr><th>Book</th><th>Dr.</th><th>Cr.</th></tr>' +
        ''.join(f'<tr><td>{b}</td><td>{d}</td><td>{c}</td></tr>' for b, d, c in rows) + '</table>'
        '<div class="lt" style="margin-top:6px">Totals: “To Sundries as per Purchases Book” / “By Sundries as per Sales Book”. Parties are posted one by one.</div>',
        ex('A: Each customer\'s account is debited from the Sales Book. R: The periodic total of the Sales Book is credited to Sales A/c. ' + AR,
           ['A is true (customer Dr. "To Sales A/c")', 'R is true too, but it describes the other side of the posting; it does not explain A'],
           '(b)')))

    gross = 118000
    net = gross * 100 / 118
    cite('A Purchases Book total is ₹1,18,000 (GST 18% intra-state included, trade discount already deducted)',
         'Net = 1,18,000 × 100/118 = ₹1,00,000', 'Input CGST = Input SGST = ₹9,000 each')
    C.append(card('c11-missing', T[3],
        'A GST-inclusive book total is given. How do you find the net amount and the tax?',
        f'<div class="lt">Net = Total × {h.fr("100", "100 + GST rate")} · Tax = Total − Net (halve it for CGST / SGST)</div>',
        ex('Competency: a Purchases Book total is ₹1,18,000 (GST 18% intra-state included, T.D. already deducted). Find the amounts posted to Purchases A/c, Input CGST and Input SGST.',
           [f'Net = 1,18,000 × 100/118 = {n0(near(net, 100000))}',
            f'GST = 1,18,000 − {n0(net)} = {n0(gross - net)}',
            f'CGST = SGST = {n0(near((gross - net) / 2, 9000))}'],
           f'Purchases A/c {r0(net)}; Input CGST {r0((gross - net) / 2)}; Input SGST {r0((gross - net) / 2)}'),
        trap='Do not take 18% of the inclusive total (that gives ₹21,240): divide by 118 first.'))

    # ================= Return books =================
    cite('A debit note is a document evidencing a debit to be raised against a party', 'It is prepared by the buyer and sent to the supplier',
         'It is prepared by the seller and sent to the customer', 'A debit note is sent when', 'Ans (a)',
         'A: A credit note is issued by the seller when goods are returned by a customer. R: The customer’s account is to be credited for reasons other than credit purchase. Ans (a)')
    C.append(card('c11-dncn', T[4],
        'Distinguish between a <b>debit note</b> and a <b>credit note</b>.',
        '<table class="cmp"><tr><th>Basis</th><th>Debit note</th><th>Credit note</th></tr>'
        '<tr><td>Prepared by</td><td>Buyer (returns goods)</td><td>Seller (gets goods back)</td></tr>'
        '<tr><td>Sent to</td><td>Supplier</td><td>Customer</td></tr>'
        '<tr><td>Effect</td><td>Supplier\'s A/c Dr.</td><td>Customer\'s A/c Cr.</td></tr>'
        '<tr><td>Book</td><td>Purchases Return</td><td>Sales Return</td></tr></table>',
        ex('A debit note is sent when: (a) goods are returned to a supplier (b) goods are returned by a customer (c) goods are sold on credit (d) cash is received.',
           ['The buyer returns goods and debits the supplier', 'The debit note tells the supplier about it'],
           '(a)'),
        note='Both notes are also used for an overcharge or an allowance for defective goods, not only for returns.'))

    d1, d2 = inv([(4, 2500)], 10, 18), inv([(10, 3200)], 5, 18, intra=False)
    prt = near(d1['net'] + d2['net'], 39400)
    cite('Posting: supplier A/c Dr.', 'By Sundries as per Purchases Return Book', 'Records goods returned to suppliers out of credit purchases',
         'Columns: Date | Debit Note No. | Name of Supplier (A/c to be debited) | L.F. | Details | Amount.')
    C.append(card('c11-prb', T[4],
        'Purchases Return Book: what does it record, what are its columns, and how is it posted?',
        ul('<b>Records</b>: goods returned to suppliers out of credit purchases (Return Outwards)',
           '<b>Columns</b>: Date · Debit Note No. · Name of Supplier (A/c to be debited) · L.F. · Details · Amount',
           '<b>Each supplier Dr.</b>: "To Purchases Return A/c"',
           '<b>Total</b>: Purchases Return A/c Cr. "By Sundries as per Purchases Return Book"; <b>Input GST A/cs Cr.</b>'),
        ex('Returned to Kumar Electricals (Madurai, intra-state) 4 fans out of Inv. 211 (@ ₹2,500, T.D. 10%) and to Deccan Appliances (Bengaluru) 10 grinders out of Inv. K-78 (@ ₹3,200, T.D. 5%). GST 18%. (Illustration 5)',
           [f'DN-01: {n0(d1["gross"])} − {n0(d1["td"])} = {n0(d1["net"])} + CGST {n0(near(d1["half"], 810))} + SGST {n0(d1["half"])} = {n0(near(d1["total"], 10620))}',
            f'DN-02: {n0(d2["gross"])} − {n0(d2["td"])} = {n0(d2["net"])} + IGST {n0(near(d2["igst"], 5472))} = {n0(near(d2["total"], 35872))}',
            f'Total {n0(near(d1["total"] + d2["total"], 46492))} = Purch. Return {n0(prt)} + CGST {n0(d1["half"])} + SGST {n0(d1["half"])} + IGST {n0(d2["igst"])}'],
           f'Purchases Return A/c Cr. {r0(prt)}; Input CGST Cr. {r0(d1["half"])}; Input SGST Cr. {r0(d1["half"])}; Input IGST Cr. {r0(d2["igst"])}')))

    c1, c2 = inv([(5, 3200)], 5, 18), inv([(10, 550)], 0, 18)
    srt = near(c1['net'] + c2['net'], 20700)
    cite('The total of the Sales Return Book is posted to', 'Columns: Date | Credit Note No. | Name of Customer (A/c to be credited) | L.F. | Details | Amount.',
         'customer A/c Cr.', 'To Sundries as per Sales Return Book')
    C.append(card('c11-srb', T[4],
        'Sales Return Book: what does it record, what are its columns, and how is it posted?',
        ul('<b>Records</b>: goods returned by customers out of credit sales (Return Inwards)',
           '<b>Columns</b>: Date · Credit Note No. · Name of Customer (A/c to be credited) · L.F. · Details · Amount',
           '<b>Each customer Cr.</b>: "By Sales Return A/c"',
           '<b>Total</b>: Sales Return A/c Dr. "To Sundries as per Sales Return Book"; <b>Output GST A/cs Dr.</b>'),
        ex('Lakshmi Stores returned 5 fans out of Inv. S-01 (@ ₹3,200, T.D. 5%); Ram & Co. returned 10 LED packs out of Inv. S-03 (@ ₹550). Both intra-state, GST 18%. Find the book total and its split. (Illustration 5)',
           [f'CN-01: {n0(c1["net"])} + {n0(c1["half"])} + {n0(c1["half"])} = {n0(near(c1["total"], 17936))}',
            f'CN-02: {n0(c2["net"])} + {n0(c2["half"])} + {n0(c2["half"])} = {n0(near(c2["total"], 6490))}',
            f'Total {n0(near(c1["total"] + c2["total"], 24426))} = Sales Return {n0(srt)} + CGST {n0(near(c1["half"] + c2["half"], 1863))} + SGST {n0(c1["half"] + c2["half"])}'],
           f'Sales Return A/c Dr. {r0(srt)}; Output CGST Dr. {r0(c1["half"] + c2["half"])}; Output SGST Dr. {r0(c1["half"] + c2["half"])}'),
        trap='The total of the Sales Return Book is DEBITED to Sales Return A/c (MCQ answer (a)).'))

    mf = inv([(1, 60000)], 10, 5, intra=False)
    back = inv([(1, 60000 / 6)], 10, 5, intra=False)
    cite('Return is valued at the same rate and trade discount as the original invoice, and GST is reversed at the same rate and type',
         'Goods returned against cash purchase/sale with cash refunded → Cash Book, not return books',
         '(2) Amount in Purchases Book: 54,000 + 2,700 = ₹56,700', '1/6 → ₹9,000 + IGST ₹450 = ₹9,450 in the Purchases Return Book (Debit Note)')
    C.append(card('c11-ret-rules', T[4],
        'At what value is a <b>return</b> recorded, and which returns stay out of the return books?',
        ul('<b>Same rate and same trade discount</b> as the original invoice',
           '<b>GST reversed</b> at the same rate and type (CGST + SGST, or IGST)',
           '<b>Cash returns</b> (goods bought / sold for cash, cash refunded) → Cash Book, not the return books'),
        ex('Case: Meena Fabrics bought cloth from Surat Textiles: list price ₹60,000, T.D. 10%, IGST 5%. Later 1/6 of the cloth was returned. Find the Purchases Book and Purchases Return Book amounts.',
           [f'Purchases Book: {n0(mf["net"])} + {n0(mf["igst"])} = {r0(near(mf["total"], 56700))}',
            f'Return 1/6: net {n0(near(back["net"], 9000))} + IGST {n0(near(back["igst"], 450))}',
            'Document: a debit note sent to Surat Textiles'],
           f'{r0(mf["total"])} in the Purchases Book; {r0(near(back["total"], 9450))} in the Purchases Return Book')))

    icg = near(cg3 - d1['half'], 12330)
    iig = near(ig3 - d2['igst'], 10944)
    ocg = near(cg4 - (c1['half'] + c2['half']), 6984)
    cred = near(tot3 - (d1['total'] + d2['total']), 233404)
    debt = near(tot4 - (c1['total'] + c2['total']), 155288)
    cite('Net balances: Input CGST Dr. ₹12,330 (SGST same), Input IGST Dr. ₹10,944; Output CGST Cr. ₹6,984 (SGST same), Output IGST Cr. ₹9,720.',
         'Cross-check: creditors ₹2,33,404 = purchases book ₹2,79,896 − purchases return ₹46,492')
    C.append(card('c11-gst-bal', T[4],
        'After posting all four GST day books, how do you find the <b>GST balances</b> and check the parties?',
        ul('<b>Input GST</b> = Purchases Book GST − Purchases Return GST (debit balance)',
           '<b>Output GST</b> = Sales Book GST − Sales Return GST (credit balance)',
           '<b>Creditors</b> = Purchases Book total − Purchases Return total',
           '<b>Debtors</b> = Sales Book total − Sales Return total'),
        ex('Sri Balaji Electricals: Input CGST 13,140 and IGST 16,416; returns 810 and 5,472. Output CGST 8,847; sales returns CGST 1,863. Book totals: purchases 2,79,896, P.R. 46,492, sales 1,79,714, S.R. 24,426. (Illustration 6)',
           [f'Input CGST Dr. {n0(icg)} (SGST same) · Input IGST Dr. {n0(iig)}',
            f'Output CGST Cr. {n0(ocg)} (SGST same) · Output IGST Cr. {n0(ig4)}',
            f'Creditors {n0(cred)} · debtors {n0(debt)}'],
           f'Input CGST {r0(icg)}, Input IGST {r0(iig)}; Output CGST {r0(ocg)}; creditors {r0(cred)}; debtors {r0(debt)}'),
        note='Setting input GST off against output GST is done in Ch 12.'))

    # ================= Journal Proper =================
    cite('A book maintained to record transactions which do not find place in the special journals is known as Journal Proper or Journal Residual',
         'Opening entry', 'Closing (transfer) entries', 'Adjustment entries', 'Rectification entries', 'Transfer entries',
         'A: Opening entry is recorded in the Cash Book. R: Opening entry records balances of assets, liabilities and capital. Ans (d)')
    C.append(card('c11-jp', T[5],
        'What is <b>Journal Proper</b>? List the entries recorded in it.',
        '<div class="lt"><b>Journal Proper</b> (Journal Residual) = the book for transactions that find <b>no place in any special journal</b>; ordinary journal format.</div>' +
        ul('<b>Opening</b> entry · <b>closing</b> (transfer to Trading and P&amp;L) · <b>adjustment</b> · <b>rectification</b> · <b>transfer</b> entries',
           '<b>Credit</b> purchase / sale of <b>assets</b>',
           '<b>Goods</b> withdrawn, free samples, charity',
           '<b>Losses</b> by fire / theft; bad debts; discount allowed / received; depreciation'),
        ex('A: Opening entry is recorded in the Cash Book. R: Opening entry records balances of assets, liabilities and capital. ' + AR,
           ['A is false: the opening entry goes to Journal Proper', 'R is true'],
           '(d)')))

    op = [('Cash A/c', 30000), ('Bank A/c', 120000), ('Stock A/c', 250000), ('Lakshmi Stores', 40000), ('Furniture A/c', 60000)]
    assets = near(sum(v for _, v in op), 500000)
    capital = near(assets - 75000, 425000)
    cite('Capital = Assets ₹5,00,000 − Liabilities ₹75,000 = ₹4,25,000', 'Being balances brought forward from last year — opening entry')
    C.append(card('c11-open', T[5],
        'How is the <b>opening entry</b> passed, and how is the capital found?',
        '<div class="lt">Assets A/cs Dr. · To Liabilities A/cs · To Capital A/c (balancing figure)<br>Capital = Assets − Liabilities</div>',
        ex('Apr 1: Cash ₹30,000, Bank ₹1,20,000, Stock ₹2,50,000, debtor Lakshmi Stores ₹40,000, Furniture ₹60,000; creditor Kumar Electricals ₹75,000. Pass the opening entry. (Illustration 7)',
           [f'Assets = {n0(assets)}', f'Capital = {n0(assets)} − 75,000 = {n0(capital)}',
            je(op, [('Kumar Electricals', 75000), ('Capital A/c', capital)], 'balances brought forward — opening entry')],
           f'Capital A/c Cr. {r0(capital)}')))

    comp = 50000; cg = comp * 9 / 100
    cite('Computer A/c Dr.', 'To Tech Point', 'Being computer purchased on credit from Tech Point, Chennai @ 18% GST')
    C.append(card('c11-asset', T[5],
        'Pass the entry for an <b>asset bought on credit with GST</b> (intra-state).',
        '<div class="lt">Asset A/c Dr. (net) · Input CGST A/c Dr. · Input SGST A/c Dr. · To Supplier (invoice value)</div>',
        ex('Apr 20: Sri Balaji Electricals bought a computer on credit from Tech Point, Chennai ₹50,000 + GST 18%. (Illustration 7)',
           [f'CGST 9% = SGST 9% = {n0(near(cg, 4500))}',
            je([('Computer A/c', comp), ('Input CGST A/c', cg), ('Input SGST A/c', cg)], [('Tech Point', near(comp + 2 * cg, 59000))],
               'computer bought on credit @ 18% GST')],
           f'Tech Point Cr. {r0(comp + 2 * cg)}'),
        note='Journal Proper, not the Purchases Book: an electricals dealer does not trade in computers.'))

    dc = 8000; dg = dc * 9 / 100
    cite('Goods withdrawn → credit Purchases (at cost), not Sales.', 'input tax credit reversed', 'Goods withdrawn for personal use are recorded in', 'Ans (c)')
    C.append(card('c11-draw', T[5],
        'Goods taken by the proprietor for <b>personal use</b>: pass the entry (GST registered firm).',
        ul('Debit <b>Drawings A/c</b> with cost + the tax credit reversed',
           'Credit <b>Purchases A/c</b> at cost (not Sales)',
           'Credit <b>Input CGST / SGST</b>: the input tax credit taken earlier is reversed'),
        ex('Apr 22: the proprietor took goods costing ₹8,000 for personal use; GST 18% intra-state. (Illustration 7)',
           [f'ITC reversed: CGST {n0(near(dg, 720))} + SGST {n0(dg)}',
            je([('Drawings A/c', near(dc + 2 * dg, 9440))], [('Purchases A/c', dc), ('Input CGST A/c', dg), ('Input SGST A/c', dg)],
               'goods withdrawn for personal use; ITC reversed')],
           f'Drawings A/c Dr. {r0(dc + 2 * dg)}'),
        trap='Book: Journal Proper (MCQ: not the Sales Book).'))

    fs = 3000; fg = fs * 9 / 100
    cite('Which account is debited for goods given as free samples? Advertisement A/c (Purchases and Input GST credited).', 'goods given as free samples or charity')
    C.append(card('c11-samples', T[5],
        'Goods distributed as <b>free samples</b>: which account is debited and which credited?',
        '<div class="lt"><b>Advertisement A/c Dr.</b> · To Purchases A/c (cost) · To Input CGST / SGST A/c (ITC reversed)</div>',
        ex('Apr 23: goods costing ₹3,000 were distributed as free samples; GST 18% intra-state. (Illustration 7)',
           [f'ITC reversed: {n0(near(fg, 270))} + {n0(fg)}',
            je([('Advertisement A/c', near(fs + 2 * fg, 3540))], [('Purchases A/c', fs), ('Input CGST A/c', fg), ('Input SGST A/c', fg)],
               'goods distributed as free samples; ITC reversed')],
           f'Advertisement A/c Dr. {r0(fs + 2 * fg)}'),
        note='Goods given as charity also go to Journal Proper (cost credited to Purchases A/c, ITC reversed).'))

    bv, sp = 15000, 12000; og = sp * 9 / 100
    loss = near(bv - sp, 3000)
    cite('Loss on Sale of Furniture A/c Dr.', 'Being old furniture (book value ₹15,000) sold on credit to Venkat for ₹12,000 + 18% GST')
    C.append(card('c11-sale-asset', T[5],
        'Old asset <b>sold on credit</b> below book value, with GST: pass the entry.',
        '<div class="lt">Buyer Dr. (price + GST) · Loss on Sale A/c Dr. (book value − price) · To Asset A/c (book value) · To Output CGST / SGST A/c</div>',
        ex('Apr 27: old furniture (book value ₹15,000) sold on credit to Venkat for ₹12,000 + 18% GST, intra-state. (Illustration 7)',
           [f'Output CGST = SGST = {n0(near(og, 1080))} · Venkat owes {n0(near(sp + 2 * og, 14160))}',
            f'Loss = 15,000 − 12,000 = {n0(loss)}',
            je([('Venkat', sp + 2 * og), ('Loss on Sale of Furniture A/c', loss)], [('Furniture A/c', bv), ('Output CGST A/c', og), ('Output SGST A/c', og)],
               'old furniture sold on credit to Venkat')],
           f'Venkat Dr. {r0(sp + 2 * og)}; loss {r0(loss)}')))

    disc = near(10000 - 9800, 200)
    cite('Received ₹9,800 from Ram & Co. in full settlement of ₹10,000', 'Cash part of a settlement goes to cash book; only discount to Journal Proper.',
         '₹2,500 due from Mohan written off as bad debt', 'Being depreciation charged on furniture for April')
    C.append(card('c11-misc', T[5],
        'Bad debts, discount allowed and depreciation: give the Journal Proper entries.',
        ul('<b>Bad debts</b>: Bad Debts A/c Dr. · To Debtor',
           '<b>Discount allowed</b>: Discount Allowed A/c Dr. · To Debtor (the cash itself goes to the Cash Book)',
           '<b>Depreciation</b>: Depreciation A/c Dr. · To Asset A/c'),
        ex('Apr 29: received ₹9,800 from Ram & Co. in full settlement of ₹10,000. What goes to Journal Proper? (Illustration 7)',
           ['Cash ₹9,800 → Cash Book', f'Discount = 10,000 − 9,800 = {n0(disc)}',
            je([('Discount Allowed A/c', disc)], [('Ram & Co.', disc)], 'discount allowed on receipt of ₹9,800')],
           f'Discount Allowed A/c Dr. {r0(disc)} To Ram & Co.')))

    # ================= Practice: which book? =================
    which = [('Sold goods and received payment by UPI', 'Cash Book (bank column)'),
             ('Goods returned by a cash customer; cash refunded', 'Cash Book'),
             ('Cheque received from Bina dishonoured', 'Cash Book'),
             ('Postage stamps bought by petty cashier', 'Petty Cash Book'),
             ('Bought stationery for office on credit', 'Journal Proper'),
             ('Goods lost by fire', 'Journal Proper')]
    cite(*[w for p in which for w in p], 'Credit sale of an old typewriter — which book? Journal Proper.')
    C.append(card('c11-which', T[6],
        'Which book? (i) goods sold, paid by UPI (ii) cash customer returns goods, cash refunded (iii) cheque from Bina dishonoured (iv) postage stamps by petty cashier (v) stationery bought on credit (vi) goods lost by fire.',
        ul(*[f'({r}) <b>{b}</b>' for r, (_, b) in zip(['i', 'ii', 'iii', 'iv', 'v', 'vi'], which)]),
        ex('Self-test: Credit sale of an old typewriter — which book?',
           ['It is on credit, so not the Cash Book', 'A typewriter is an old asset, not goods dealt in'],
           'Journal Proper'),
        note='A favourite 1–3 mark question: run every item through the filter "cash? → credit goods? → return? → else Journal Proper".'))

    rows = [('Nature', 'Book of original entry', 'Ledger account'),
            ('Records', 'Credit purchases of goods only', 'Cash + credit purchases'),
            ('Format', 'Date, Inv. No., Supplier, L.F., Details, Amount', 'Dr. / Cr. ledger form'),
            ('Balancing', 'Only totalled', 'Closed to Trading A/c')]
    cite('Distinguish between Purchases Book and Purchases Account', 'Subsidiary book of original entry', 'Only totalled',
         'Balanced / closed to Trading A/c')
    C.append(card('c11-pb-vs-acc', T[6],
        'Distinguish between the <b>Purchases Book</b> and the <b>Purchases Account</b> (3 marks).',
        '<table class="cmp"><tr><th>Basis</th><th>Purchases Book</th><th>Purchases A/c</th></tr>' +
        ''.join(f'<tr><td>{b}</td><td>{x}</td><td>{y}</td></tr>' for b, x, y in rows) + '</table>',
        ex('Vidya Book Depot bought goods on credit (Purchases Book total ₹1,00,800) and 50 atlases @ ₹300 for cash on Apr 8. What reaches Purchases A/c?',
           [f'From the Purchases Book: To Sundries {r0(tot1)}', f'From the Cash Book: cash purchase 50 × 300 = {r0(50 * 300)}',
            'Purchases A/c collects both; the Purchases Book has only the credit one'],
           f'{r0(tot1)} (credit) + {r0(50 * 300)} (cash)')))

    cheat('Show list price, T.D. and GST lines in details', 'double-ruled total', 'split of total below the book', 'note on transactions not recorded')
    C.append(card('c11-present', T[6],
        'Presentation: how do you score full marks on a day-book question?',
        ul('<b>Details column</b>: list price, less trade discount, add CGST / SGST or IGST',
           '<b>Numbers</b>: write the invoice / debit-note / credit-note number',
           '<b>Totals</b>: underline sub-totals; double-rule the book total',
           '<b>Split</b> the GST book total below it (Purchases A/c Dr., Input CGST Dr. …)',
           '<b>Note</b> the transactions not recorded and where they go',
           '<b>Ledger</b>: "To / By Sundries as per … Book" for totals'),
        ex('Illustration 1 also lists: Apr 8 atlases bought for cash; Apr 22 steel almirah bought on credit. What note goes under the Purchases Book?',
           ['Apr 8 is a cash purchase → Cash Book', 'Apr 22 is an asset on credit → Journal Proper'],
           'Left out: Apr 8 (Cash Book) and Apr 22 (Journal Proper)')))

    # ================= trap cards =================
    cheat('Purchases A/c gets the net (pre-GST) total; GST goes to separate accounts.')
    C.append(trap('t11-gst-total', T[3],
        work('Post the total of Sri Balaji Electricals\' Purchases Book (Illustration 3).',
             [f'Book total = {r0(tot3)}', f'Purchases A/c Dr. {r0(tot3)} "To Sundries as per Purchases Book"']),
        'Purchases A/c gets only the net (pre-GST) total; the GST goes to the Input GST accounts.',
        f'Purchases A/c Dr. <b>{r0(pur3)}</b>; Input CGST Dr. {r0(cg3)}; Input SGST Dr. {r0(cg3)}; Input IGST Dr. {r0(ig3)} (total {r0(tot3)})'))

    t = p1[0]
    C.append(trap('t11-td', T[1],
        work('Orient Publishers invoice: list price ₹75,400, trade discount 10%. Record it.',
             [f'Purchases A/c Dr. {n0(t["gross"])}', f'To Discount Received A/c {n0(t["td"])}', f'To Orient Publishers {n0(t["net"])}']),
        'Trade discount is never posted to any account; it is only deducted in the Details column.',
        f'Purchases Book: 75,400 less T.D. 7,540 = <b>{r0(t["net"])}</b>; Orient Publishers Cr. and Purchases A/c Dr. with {r0(t["net"])} only.'))

    cheat('Credit purchase of furniture → Journal Proper (unless you deal in furniture).')
    C.append(trap('t11-furn', T[0],
        work('A cloth merchant bought furniture on credit from Shree Furniture Mart for ₹12,000. Record it.',
             ['It is a credit purchase', 'Credit purchases go to the Purchases Book', 'Enter ₹12,000 in the Purchases Book']),
        'The Purchases Book is for credit purchases of GOODS dealt in; furniture is an asset for a cloth merchant.',
        'Journal Proper: <b>Furniture A/c Dr. ₹12,000 · To Shree Furniture Mart ₹12,000</b>.'))

    C.append(trap('t11-draw', T[5],
        work('The proprietor took goods costing ₹8,000 for personal use (no GST). Pass the entry.',
             ['Goods have gone out of the business', 'Drawings A/c Dr. 8,000', 'To Sales A/c 8,000']),
        'Goods withdrawn are not a sale: credit Purchases A/c at cost.',
        '<b>Drawings A/c Dr. ₹8,000 · To Purchases A/c ₹8,000</b> (with GST, reverse the input tax credit too).'))

    cheat('Debit note ↔ purchases return; credit note ↔ sales return.')
    C.append(trap('t11-notes', T[4],
        work('Debit Note DN-01: 4 fans returned to Kumar Electricals. Where is it entered?',
             ['A debit note means a debit to our customer', 'Enter it in the Sales Return Book']),
        'The buyer prepares a debit note when HE returns goods to his supplier: it belongs to the Purchases Return Book.',
        f'Purchases Return Book: Kumar Electricals Dr. <b>{r0(d1["total"])}</b> (To Purchases Return A/c).'))

    C.append(trap('t11-settle', T[5],
        work('Received ₹9,800 from Ram & Co. in full settlement of ₹10,000. Journal Proper entry:',
             ['Cash A/c Dr. 9,800', 'Discount Allowed A/c Dr. 200', 'To Ram & Co. 10,000']),
        'The cash part goes to the Cash Book; only the discount is entered in Journal Proper.',
        f'Journal Proper: <b>Discount Allowed A/c Dr. {r0(disc)} · To Ram & Co. {r0(disc)}</b>; the ₹9,800 is in the Cash Book.'))

    return C
