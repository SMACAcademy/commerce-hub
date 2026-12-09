"""Ch 18 Financial Statements of Sole Proprietorship: revision cards. Facts are tied to the verified Notes
(Accountancy/src/frag/ch18_detail.html, ch18_cheat.html) with h.cite(...). The comprehensive illustration (Kavya Traders) is
recomputed here from its trial balance: TB totals, COGS, gross profit, net profit, closing capital, the Balance Sheet total and the
opening entry, each tied to the Notes with h.near(...); so are the missing-stock, GP-on-cost, deferred revenue and operating-profit
examples. Entries go through h.je(...). Sample questions are the Notes' MCQs, Assertion–Reason items, case and self-test."""

CH = 18
TITLE = 'Financial Statements of Sole Proprietorship'
UNIT = '3'
TOPICS = [
    ('Meaning, objectives and users', '1-meaning-of-financial-statements'),
    ('Capital and revenue', '3-capital-and-revenue-expenditure-and-receipts'),
    ('Trading Account', '5-trading-account'),
    ('Profit and Loss Account', '6-profit-and-loss-account'),
    ('Operating profit', 'gross-profit-operating-profit-and-net-profit'),
    ('Balance Sheet', '7-balance-sheet'),
    ('Grouping and marshalling', 'classification-of-assets-and-liabilities'),
    ('Opening and closing entries', '8-opening-entry-and-closing-entries'),
    ('Full illustration', '9-comprehensive-illustration-no-adjustments-exce'),
]

GAPS = {
    'c18-cogs': '<b>+ Direct expenses</b>',
    'c18-oncost': f'<span class="fr"><span>r</span><span>100 + r</span></span>',
    'c18-op': '<b>Operating expenses</b>',
    'c18-stock': '<b>whichever is lower</b>',
    'c18-closing': '<b>CARRIED</b>',
    'c18-capex': '<b>More than one</b> year',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tb(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def tacc(num, dr, cr, tot=True, head=('Dr.', '₹', 'Cr.', '₹')):
    """a two-sided account / statement as a 4-column table; both sides must total the same"""
    n = max(len(dr), len(cr))
    dr, cr = dr + [('', None)] * (n - len(dr)), cr + [('', None)] * (n - len(cr))
    f = lambda a: '' if a is None else num(a, 0)
    rows = [[a, f(x), b, f(y)] for (a, x), (b, y) in zip(dr, cr)]
    if tot:
        sd, sc = sum(x for _, x in dr if x is not None), sum(y for _, y in cr if y is not None)
        assert sd == sc, (sd, sc)
        rows.append(['', f'<b>{num(sd, 0)}</b>', '', f'<b>{num(sc, 0)}</b>'])
    return tb(list(head), rows)


def cards(h):
    card, ex, trap, work, near, num, fr = h.card, h.ex, h.trap, h.work, h.near, h.num, h.fr
    N = 'ch18_detail'
    cite = lambda *p: h.cite(N, *p)
    cc = lambda *p: h.cite('ch18_cheat', *p)
    T = [t for t, _ in TOPICS]
    R = lambda x: '₹' + num(x, 0)
    C = []

    # ---------------- Meaning, objectives, users ----------------
    cite('present periodic reports on the progress of a business enterprise', 'for the year ended 31st March', 'as at 31st March',
         'Schedule III', 'Expressed in money only', 'historical in nature', 'personal judgements')
    C.append(card('c18-fs', T[0],
        'What are <b>financial statements</b>? Name the two of a sole proprietor and how each is headed.',
        '<div class="lt">Periodic reports, prepared at year-end from the <b>Trial Balance</b>, showing the <b>result</b> of operations and the <b>financial position</b>.</div>' +
        ul('<b>Trading and P&amp;L Account</b> (income statement): GP and NP "<b>for the year ended</b> 31st March"',
           '<b>Balance Sheet</b> (position statement): assets, liabilities, capital "<b>as at</b> 31st March"',
           'Features: definite period · recorded facts + personal judgements · <b>money</b> only · <b>historical</b>'),
        ex('Write the correct headings for Kavya Traders\' statements for 2025-26.',
           ['T&amp;PL A/c covers a PERIOD → "for the year ended"', 'Balance Sheet shows a POSITION on one date → "as at"'],
           'T&amp;PL A/c of Kavya Traders for the year ended 31st March, 2026 · Balance Sheet as at 31st March, 2026'),
        note='A sole proprietor uses the horizontal (T-form) format, not Schedule III.'))

    users = [('Owner', 'profit, return on capital, growth'), ('Management', 'efficiency, cost control, planning'),
             ('Creditors', '<b>short-term</b> solvency'), ('Banks, lenders', '<b>long-term</b> solvency, security'),
             ('Investors, buyers', 'profitability, safety, value'), ('Employees', 'stability, salaries, bonus'),
             ('Government', 'income tax, GST')]
    cite('Short-term solvency — will they be paid on time?', 'Long-term solvency, ability to pay interest and repay loan, security available',
         'To present a true and fair view of the financial performance', 'To present a true and fair view of the financial position',
         'information useful for decision-making', 'planning and control')
    C.append(card('c18-users', T[0],
        'Give the <b>objectives</b> of financial statements and say what each <b>user</b> looks for.',
        ul('True and fair view of <b>performance</b> (profit or loss)', 'True and fair view of <b>position</b>',
           'Information for <b>decisions</b>', 'Use of resources, <b>planning and control</b>') +
        tb(['User', 'Looks for'], [[a, b] for a, b in users]),
        ex('A supplier selling to Kavya Traders on 2 months\' credit and a bank giving a 5-year loan both read the Balance Sheet. What does each look for?',
           ['Supplier = creditor → will it be paid soon: short-term solvency', 'Bank = lender → interest, repayment, security: long-term solvency'],
           'Creditor: short-term solvency · Bank: long-term solvency'),
        note='Importance: profitability and solvency, comparison, tax, loans, valuation of the business.'))

    # ---------------- Capital and revenue ----------------
    cite('Acquire / improve fixed assets; increase earning capacity', 'Day-to-day running; maintain assets', 'More than one accounting year',
         'Non-recurring (occasional)', 'Recurring (regular)', 'Balance Sheet (asset side)', 'Trading / P&L A/c (debit side)',
         'Carriage paid on purchase of a new machine is debited to: (a) Carriage A/c (b) Trading A/c (c) Machinery A/c (d) P&L A/c — (c)')
    C.append(card('c18-capex', T[1],
        'Distinguish between <b>capital</b> and <b>revenue expenditure</b>.',
        tb(['Basis', 'Capital', 'Revenue'],
           [['Purpose', 'Acquire / improve fixed assets', 'Day-to-day running'],
            ['Benefit', '<b>More than one</b> year', 'Within the year'],
            ['Nature', 'Non-recurring', 'Recurring'],
            ['Shown in', 'Balance Sheet (assets)', 'Trading / P&amp;L (Dr.)'],
            ['Example', 'Machinery ₹2,00,000', 'Repairs ₹3,000']]),
        ex('Carriage paid on purchase of a new machine is debited to: (a) Carriage A/c (b) Trading A/c (c) Machinery A/c (d) P&amp;L A/c.',
           ['It brings the ASSET to working condition', 'So it is part of the machine\'s cost: capital'],
           '(c) Machinery A/c'),
        trap='Wages / freight on a fixed asset are capital; on goods they are revenue (direct expenses).'))

    cite('create an obligation to return the money', 'arise from the sale of fixed assets', 'do not create any obligation to return',
         'arise from the normal course of business',
         'Which of these is a revenue receipt? (a) Loan from bank (b) Sale of old furniture (c) Commission received (d) Capital introduced — (c)',
         'Sale proceeds of old machinery: capital or revenue receipt? Capital receipt; only profit/loss on sale is revenue.')
    C.append(card('c18-receipts', T[1],
        'Capital receipts vs revenue receipts: meaning, where shown, examples.',
        tb(['Basis', 'Capital receipt', 'Revenue receipt'],
           [['Source', 'Obligation to return, or sale of fixed asset', 'Normal course of business'],
            ['Nature', 'Non-recurring', 'Recurring'],
            ['Shown in', 'Balance Sheet', 'Trading / P&amp;L (Cr.)'],
            ['Example', 'Loan, capital, sale of old machine', 'Sales, commission, interest']]),
        ex('Which of these is a revenue receipt? (a) Loan from bank (b) Sale of old furniture (c) Commission received (d) Capital introduced.',
           ['(a), (d) must be returned; (b) is the sale of a fixed asset → capital', 'Commission comes from normal business → revenue'],
           '(c) Commission received'),
        note='Sale proceeds of an old asset are a capital receipt; only the profit or loss on sale goes to P&L.'))

    adv = 300000
    wo = near(adv / 3, 100000)
    cite('Heavy advertisement of ₹3,00,000 was incurred on 1 April 2025', 'benefit is expected for 3 years',
         'Written off this year = 3,00,000 ÷ 3 = ₹1,00,000', 'Balance ₹2,00,000 → asset side', 'Advertisement Suspense',
         'Heavy advertisement of a new product whose benefit lasts 4 years is: (a) capital expenditure (b) revenue expenditure (c) deferred revenue expenditure (d) capital loss — (c)')
    C.append(card('c18-dre', T[1],
        'What is <b>deferred revenue expenditure</b>? How is it shown?',
        '<div class="lt">Revenue expenditure of a <b>heavy amount</b> whose benefit lasts <b>more than one year</b>. Written off to P&amp;L over the period of benefit (3–5 years); '
        'the part not yet written off is shown on the <b>assets side</b> (Advertisement Suspense).</div>' +
        ul('Examples: heavy advertisement to launch a product · shifting to a better location · heavy preliminary research'),
        ex('Heavy advertisement of ₹3,00,000 on 1 April 2025 to launch a new product; benefit 3 years. Show the treatment for 2025-26.',
           [f'Written off = 3,00,000 ÷ 3 = {R(wo)} → P&amp;L Dr. "To Advertisement written off"',
            f'Balance = 3,00,000 − {num(wo, 0)} = {R(near(adv - wo, 200000))} → assets side'],
           f'P&amp;L {R(wo)} · Balance Sheet {R(adv - wo)}'),
        note='MCQ: a heavy ad for a new product with a 4-year benefit = deferred revenue expenditure. (AS-26 now writes most of it off at once.)'))

    tv = 240000
    tvw = near(tv / 3, 80000)
    loss_pc = near(15000 - 12000, 3000)
    cite('₹60,000 on repainting his shop', '₹1,50,000 on a new air-conditioning plant', '₹2,40,000 on a TV campaign for a new range expected to benefit 3 years',
         'sold an old computer for ₹12,000 (book value ₹15,000)', '₹80,000 to P&L, ₹1,60,000 asset side', 'only the loss ₹3,000 goes to P&L A/c')
    C.append(card('c18-classify', T[1],
        'Classify as CE, RE, DRE, capital receipt (CR) or revenue receipt (RR): wages for installing a new machine · freight on goods bought · overhauling a second-hand machine just bought · repairs to old machinery · legal charges on buying a building · loan from bank.',
        tb(['Item', 'Ans.', 'Why'],
           [['Installation wages', '<b>CE</b>', 'Part of machine\'s cost'],
            ['Freight on goods', '<b>RE</b>', 'Direct expense → Trading'],
            ['Overhauling 2nd-hand machine', '<b>CE</b>', 'Makes it usable'],
            ['Repairs to old machine', '<b>RE</b>', 'Only maintains it'],
            ['Legal charges on building', '<b>CE</b>', 'Added to its cost'],
            ['Loan from bank', '<b>CR</b>', 'Must be repaid']]),
        ex('Case: Ravi spent ₹60,000 repainting his shop, ₹1,50,000 on an AC plant, ₹2,40,000 on a TV campaign (3-year benefit), and sold an old computer (book value ₹15,000) for ₹12,000. He wants all of it in P&amp;L. Advise.',
           ['Repainting → RE → P&amp;L', 'AC plant → CE → Balance Sheet (only depreciation to P&amp;L)',
            f'TV campaign → DRE: {R(tvw)} to P&amp;L, {R(near(tv - tvw, 160000))} assets side',
            f'Computer ₹12,000 → CR; only the loss {R(loss_pc)} to P&amp;L'],
           'No: all in P&amp;L would understate profit and assets'),
        trap='Repairs that add capacity or life (a more powerful engine) are capital; ordinary repairs are revenue.'))

    # ---------------- Trading Account ----------------
    cite('Opening stock', 'Purchases less purchases return', 'Direct expenses', 'Sales less sales return', 'Closing stock',
         'wages, carriage/freight inwards, cartage, octroi, import duty, clearing charges, dock dues, power & fuel, factory lighting',
         'royalty based on production')
    C.append(card('c18-trading', T[2],
        'What goes on each side of the <b>Trading Account</b>, and what is its balance?',
        tb(['Dr. side', 'Cr. side'],
           [['Opening stock', 'Sales − sales return'],
            ['Purchases − purchases return', 'Closing stock'],
            ['<b>Direct expenses</b>: wages, carriage / freight inwards, octroi, import duty, dock dues, fuel &amp; power, factory lighting, royalty on production', 'Gross loss (if any)'],
            ['Gross profit c/d (if any)', '']]),
        ex('Which of these go to the Trading A/c: carriage inwards, carriage outwards, import duty, discount allowed, royalty on production?',
           ['Direct expenses bring goods to the shop or make them saleable', 'Carriage outwards and discount allowed are selling expenses → P&amp;L'],
           'Carriage inwards, import duty, royalty on production'),
        note='Balance: GP (Cr. side bigger) or gross loss, transferred to the P&L A/c.'))

    cc('“Wages &amp; Salaries” → Trading; “Salaries &amp; Wages” → P&amp;L'.replace('&amp;', '&'))
    cite('Carriage inwards / freight inwards → Trading; carriage outwards (on sales) → P&L A/c',
         'A: Carriage outwards is shown in the P&L A/c. R: Carriage outwards is incurred in bringing goods to the place of business. — (c)',
         'Where is “Wages and Salaries” shown? Trading A/c.')
    C.append(card('c18-direct', T[2],
        'Classic Trading-Account traps: "Wages and Salaries", "Salaries and Wages", carriage inwards and outwards, GST.',
        ul('"<b>Wages</b> and Salaries" → <b>Trading</b> (the first word decides); "Wages" alone → Trading',
           '"<b>Salaries</b> and Wages" → <b>P&amp;L</b>',
           'Carriage <b>inwards</b> → Trading; carriage <b>outwards</b> (on sales) → P&amp;L',
           'GST input / output balances never go to Trading: purchases and sales are net of GST'),
        ex('A: Carriage outwards is shown in the P&amp;L A/c. R: Carriage outwards is incurred in bringing goods to the place of business. ' + AR,
           ['A is true: it is a selling expense', 'R is false: it is spent on delivering goods to customers'],
           '(c)')))

    os_, pur, dexp, sales = 40000, 210000, 10000, 300000
    gpa = near(0.25 * sales, 75000)
    csa = near(os_ + pur + dexp - (sales - gpa), 35000)
    gpb = near(sales * 25 / 125, 60000)
    csb = near(os_ + pur + dexp - (sales - gpb), 20000)
    cite('Opening stock ₹40,000; Purchases ₹2,10,000; Direct expenses ₹10,000; Sales ₹3,00,000', 'Closing stock = 40,000 + 2,10,000 + 10,000 − 2,25,000 = ₹35,000',
         'Closing stock = 2,60,000 − 2,40,000 = ₹20,000', 'Give the formula for COGS. Opening stock + Net purchases + Direct expenses − Closing stock.')
    C.append(card('c18-cogs', T[2],
        'Cost of goods sold and gross profit: the two formulas.',
        '<div class="lt">COGS = Opening stock + Net purchases <b>+ Direct expenses</b> − Closing stock<br>Gross profit = Net sales − COGS</div>',
        ex('Opening stock ₹40,000; purchases ₹2,10,000; direct expenses ₹10,000; sales ₹3,00,000. Find the closing stock if GP is 25% on sales.',
           [f'GP = 25% × 3,00,000 = {num(gpa, 0)}', f'COGS = 3,00,000 − {num(gpa, 0)} = {num(sales - gpa, 0)}',
            f'Closing stock = 40,000 + 2,10,000 + 10,000 − {num(sales - gpa, 0)} = {R(csa)}'],
           R(csa)),
        note='Work backwards: GP → COGS → closing stock.'))

    cogs5 = 500000 * 100 / 120
    cite('Net sales ₹5,00,000; GP 20% on cost. COGS is: (a) ₹4,00,000 (b) ₹4,16,667 (c) ₹4,20,000 (d) ₹1,00,000 — (b) 5,00,000 × 100/120',
         '25% on cost = 20% on sales (25/125)')
    C.append(card('c18-oncost', T[2],
        'Gross profit is r% <b>on cost</b>. What % is it on sales, and how do you find COGS from sales?',
        f'<div class="lt">GP on sales = {fr("r", "100 + r")} × 100 &nbsp;·&nbsp; COGS = Sales × {fr("100", "100 + r")}</div>' +
        ul('25% on cost = 25/125 = <b>20% on sales</b>', '20% on cost = 20/120 = 16⅔% on sales'),
        ex('Net sales ₹5,00,000; GP 20% on cost. COGS is: (a) ₹4,00,000 (b) ₹4,16,667 (c) ₹4,20,000 (d) ₹1,00,000.',
           ['On cost: if cost = 100, sales = 120', f'COGS = 5,00,000 × 100/120 = {num(near(cogs5, 416666.67, 0.01), 2)}'],
           f'(b) ₹{num(round(cogs5), 0)}'),
        trap=f'25% on cost is NOT 25% of sales: in the missing-stock example it gives closing stock {R(csb)}, not {R(csa)}.'))

    cite('valued at cost or net realisable value, whichever is lower (prudence)', 'credited to Trading A/c and shown as an asset',
         'Closing stock is valued at: (a) cost (b) market price (c) cost or NRV, whichever is lower (d) selling price — (c)',
         'A: Closing stock does not normally appear in the Trial Balance. R: It is valued after the books are closed at year end. — (a)')
    C.append(card('c18-stock', T[2],
        'How is <b>closing stock</b> valued, and how is it shown when it is given outside the TB?',
        '<div class="lt">At cost or net realisable value, <b>whichever is lower</b> (prudence).</div>' +
        ul('Outside the TB → <b>two</b> places: Trading A/c <b>Cr.</b> side and Balance Sheet <b>assets</b>',
           'Inside the TB (adjusted purchases) → Balance Sheet only (Ch 19)'),
        ex('A: Closing stock does not normally appear in the Trial Balance. R: It is valued after the books are closed at year end. ' + AR,
           ['A is true: it is usually given as a note below the TB', 'R is true and is the reason'],
           '(a)')))

    # ---------------- Profit and Loss Account ----------------
    cite('Net Profit = Gross Profit + Other Incomes − Indirect Expenses (and losses)', 'Management / office expenses', 'Selling & distribution expenses',
         'Financial & other charges', 'By Profit on Sale of Fixed Asset', 'By Bad Debts Recovered')
    C.append(card('c18-pl', T[3],
        'What goes on each side of the <b>Profit and Loss Account</b>?',
        tb(['Dr. side (indirect)', 'Cr. side'],
           [['<b>Office</b>: salaries, rent, printing, audit, insurance, repairs', 'Gross profit b/d'],
            ['<b>Selling</b>: advertisement, carriage outwards, bad debts, discount allowed', 'Discount, commission, rent received'],
            ['<b>Financial</b>: interest on loan, bank charges, depreciation', 'Interest / dividend received'],
            ['<b>Losses</b>: loss on sale of asset, loss by fire', 'Profit on sale of asset, bad debts recovered']]) +
        '<div class="lt">Net profit = GP + Other incomes − Indirect expenses and losses → to Capital</div>',
        ex('Self-test: name two non-operating expenses shown in the P&amp;L A/c.',
           ['Operating = office and selling expenses', 'Non-operating = financing and unusual items'],
           'Interest on loan; loss on sale of fixed asset (also loss by fire)')))

    cite('Drawings (cash or goods) and income tax / life insurance premium of the proprietor → treated as drawings (deduct from capital)',
         'Income tax paid by a sole proprietor from business cash is: (a) debited to P&L A/c (b) treated as drawings (c) shown as an asset (d) a direct expense — (b)')
    C.append(card('c18-never', T[3],
        'Which items must <b>never</b> appear in the P&amp;L Account?',
        ul('<b>Drawings</b> (cash or goods)', 'Owner\'s <b>income tax</b> and <b>life insurance premium</b> → drawings',
           '<b>Capital expenditure</b> (purchase of an asset) and <b>capital receipts</b> (loan, sale proceeds)',
           'Owner\'s <b>personal expenses</b> paid from the business') +
        '<div class="lt">Capital in BS = Opening capital + Additional capital + Net profit − Drawings</div>',
        ex('Income tax paid by a sole proprietor from business cash is: (a) debited to P&amp;L A/c (b) treated as drawings (c) shown as an asset (d) a direct expense.',
           ['A sole proprietor\'s income tax is his personal liability', 'Paid from business cash → a withdrawal by the owner'],
           '(b) treated as drawings')))

    gp, oa, sd_, il, lf, dv, pi = 150000, 30000, 20000, 5000, 2000, 6000, 4000
    op = near(gp - (oa + sd_), 100000)
    np_ = near(op + dv + pi - il - lf, 103000)
    cite('Operating Profit = GP − Operating Expenses (office & administration + selling & distribution)',
         'Operating Profit = Net Profit + Non-operating Expenses − Non-operating Incomes',
         'GP ₹1,50,000; office & administrative expenses ₹30,000; selling & distribution expenses ₹20,000; interest on loan ₹5,000; loss on sale of furniture ₹2,000; dividend received ₹6,000; profit on sale of investments ₹4,000',
         'Net profit = 1,00,000 + 6,000 + 4,000 − 5,000 − 2,000 = ₹1,03,000')
    C.append(card('c18-op', T[4],
        'What is <b>operating profit</b>? Give its formulas.',
        '<div class="lt">Profit from <b>normal operations</b>, before non-operating items (interest on loan, profit/loss on sale of assets, loss by fire, dividend or interest on investments).</div>' +
        '<div class="lt">OP = GP − <b>Operating expenses</b> (office + selling)<br>OP = NP + Non-operating expenses − Non-operating incomes<br>NP = OP + Non-operating incomes − Non-operating expenses</div>',
        ex('GP ₹1,50,000; office expenses ₹30,000; selling expenses ₹20,000; interest on loan ₹5,000; loss on sale of furniture ₹2,000; dividend received ₹6,000; profit on sale of investments ₹4,000. Find OP and NP.',
           [f'OP = 1,50,000 − (30,000 + 20,000) = {R(op)}',
            f'NP = {num(op, 0)} + 6,000 + 4,000 − 5,000 − 2,000 = {R(np_)}'],
           f'OP {R(op)} · NP {R(np_)}'),
        note='Interest on loan is a financing cost, so it is non-operating.'))

    cite('Ascertains gross profit/loss', 'Ascertains net profit/loss', 'Transferred to P&L A/c', 'Transferred to Capital A/c', 'Prepared after Trading A/c')
    C.append(card('c18-tvp', T[3],
        'Distinguish between the <b>Trading Account</b> and the <b>P&amp;L Account</b>.',
        tb(['Basis', 'Trading A/c', 'P&amp;L A/c'],
           [['Purpose', 'Gross profit / loss', 'Net profit / loss'],
            ['Items', 'Stock, purchases, sales, returns, direct exp.', 'Indirect exp., losses, other incomes'],
            ['Balance to', 'P&amp;L A/c', 'Capital A/c'],
            ['Order', 'First', 'After Trading']]),
        ex('Self-test: where is "Wages and Salaries" shown?',
           ['The first word decides', '"Wages" first → a direct expense'],
           'Trading A/c')))

    # ---------------- Balance Sheet ----------------
    cite('a statement (not an account)', 'Assets = Liabilities + Capital', 'Left side: Liabilities (incl. capital); right side: Assets',
         'no “To/By”, no Dr./Cr.', 'A: The Balance Sheet is an account. R: The Balance Sheet shows the financial position on a particular date. — (d)')
    C.append(card('c18-bs', T[5],
        'What is a <b>Balance Sheet</b>? Give its main features.',
        '<div class="lt">A <b>statement</b> (not an account) of assets, liabilities and capital <b>as at</b> a date, based on <b>Assets = Liabilities + Capital</b>.</div>' +
        ul('Prepared <b>after</b> the T&amp;PL A/c', 'Left: <b>liabilities</b> and capital · right: <b>assets</b>',
           'No To/By, no Dr./Cr.', 'Both totals must be equal', 'Shows solvency; gives next year\'s opening balances'),
        ex('A: The Balance Sheet is an account. R: The Balance Sheet shows the financial position on a particular date. ' + AR,
           ['A is false: it is a statement, so no To/By', 'R is true'],
           '(d)')))

    cite('Goodwill, patents, trademarks, copyright, software', 'Stock, debtors, bills receivable, prepaid expenses, accrued income, cash at bank, cash in hand',
         'Long-term loans, mortgage loan', 'Creditors, bills payable, bank overdraft, outstanding expenses, income received in advance')
    C.append(card('c18-classes', T[5],
        'How are assets and liabilities <b>classified</b> in the Balance Sheet?',
        tb(['Group', 'Examples'],
           [['Fixed assets: tangible', 'Land, building, machinery, furniture'],
            ['Fixed assets: intangible', 'Goodwill, patents, trademarks'],
            ['Non-current investments', 'Shares, FDs held &gt; 1 year'],
            ['Current assets', 'Stock, debtors, B/R, prepaid, accrued income, bank, cash'],
            ['Non-current liabilities', 'Long-term loans, mortgage loan'],
            ['Current liabilities', 'Creditors, B/P, overdraft, outstanding exp., income in advance']]),
        ex('Classify: goodwill · prepaid insurance · bank overdraft · mortgage loan.',
           ['Goodwill has no physical form but has value', 'Prepaid = benefit still to come within a year', 'Overdraft payable on demand; mortgage loan long-term'],
           'Intangible asset · current asset · current liability · non-current liability')))

    cite('Putting together items of similar nature under a common heading', 'Arrangement of assets and liabilities in a particular order',
         'order of liquidity and order of permanence', 'Be consistent on both sides',
         'Arranging assets and liabilities in a particular order is called: (a) grouping (b) marshalling (c) balancing (d) posting — (b)')
    C.append(card('c18-group', T[6],
        'Distinguish <b>grouping</b> from <b>marshalling</b>; what are the two orders of marshalling?',
        ul('<b>Grouping</b> = putting similar items under one head (Sundry Debtors, Fixed Assets, Current Liabilities)',
           '<b>Marshalling</b> = arranging them in an order',
           '<b>Liquidity</b>: most liquid / earliest payable first (cash first)',
           '<b>Permanence</b>: most permanent first (goodwill, land first)'),
        ex('Arranging assets and liabilities in a particular order is called: (a) grouping (b) marshalling (c) balancing (d) posting.',
           ['Grouping only collects similar items', 'Putting them in an order is marshalling'],
           '(b) marshalling'),
        trap='Mixing the orders loses marks: use one order consistently on both sides.'))

    cite('Goodwill → Land → Building → Plant & machinery → Furniture → Investments → Closing stock → Debtors → Bills receivable → Prepaid expenses → Cash at bank → Cash in hand',
         'Capital → Long-term loans → Creditors → Bills payable → Outstanding expenses → Bank overdraft')
    C.append(card('c18-marshal', T[6],
        'Write the <b>order of permanence</b> for assets and liabilities (the order used in this book).',
        tb(['Side', 'Order of permanence'],
           [['Assets', 'Goodwill → Land → Building → Machinery → Furniture → Investments → Stock → Debtors → B/R → Prepaid → Bank → Cash'],
            ['Liabilities', 'Capital → Long-term loans → Creditors → B/P → Outstanding exp. → Overdraft']]) +
        '<div class="lt">Order of <b>liquidity</b> = the same lists <b>reversed</b> (cash first; overdraft first).</div>',
        ex('Arrange Kavya Traders\' assets in the order of permanence: Cash in hand, Debtors, Machinery, Closing stock, Bank, Furniture, Bills receivable.',
           ['Most permanent first: fixed assets, then current assets', 'Within current assets: stock → debtors → B/R → bank → cash'],
           'Machinery, Furniture, Closing stock, Debtors, Bills receivable, Cash at bank, Cash in hand')))

    # ---------------- Kavya Traders (Illustration) ----------------
    dr = {'Opening Stock': 36000, 'Purchases': 240000, 'Sales Return': 6000, 'Wages': 18000, 'Carriage Inwards': 4000, 'Freight on Purchases': 2500,
          'Salaries': 32000, 'Rent': 15000, 'Carriage Outwards': 3000, 'Advertisement': 7000, 'Printing & Stationery': 2500, 'Insurance': 3500,
          'Discount Allowed': 1500, 'Interest on Loan': 1800, 'Debtors': 64000, 'Bills Receivable': 12000, 'Cash in Hand': 9500,
          'Cash at Bank': 28000, 'Furniture': 30000, 'Machinery': 90000, 'Drawings': 24000}
    cr = {'Capital': 170300, 'Sales': 380000, 'Purchases Return': 5000, 'Creditors': 41000, 'Bills Payable': 9000, 'Loan from Bank': 20000,
          'Discount Received': 2000, 'Commission Received': 3000}
    near(sum(dr.values()), 630300); near(sum(cr.values()), 630300)
    CS = 48000
    netp = dr['Purchases'] - cr['Purchases Return']
    nets = cr['Sales'] - dr['Sales Return']
    direct = dr['Wages'] + dr['Carriage Inwards'] + dr['Freight on Purchases']
    cogs = near(dr['Opening Stock'] + netp + direct - CS, 247500)
    GP = near(nets - cogs, 126500)
    indirect = ['Salaries', 'Rent', 'Carriage Outwards', 'Advertisement', 'Printing & Stationery', 'Insurance', 'Discount Allowed', 'Interest on Loan']
    ind = near(sum(dr[k] for k in indirect), 66300)
    inc = cr['Discount Received'] + cr['Commission Received']
    NP = near(GP + inc - ind, 65200)
    capc = near(cr['Capital'] + NP - dr['Drawings'], 211500)
    assets = ['Machinery', 'Furniture', 'Debtors', 'Bills Receivable', 'Cash at Bank', 'Cash in Hand']
    bstot = near(sum(dr[k] for k in assets) + CS, 281500)
    liabs = cr['Loan from Bank'] + cr['Creditors'] + cr['Bills Payable']
    assert capc + liabs == bstot
    cite('Closing stock on 31st March, 2026 was valued at ₹48,000', 'Total 6,30,300 Total 6,30,300', 'GP = Net sales 3,74,000 − 2,47,500 = ₹1,26,500',
         'NP = 1,26,500 + 5,000 − 66,300 = ₹65,200', 'Closing capital = 1,70,300 + 65,200 − 24,000 = ₹2,11,500', '2,81,500 2,81,500')
    tr_dr = [('To Opening Stock', dr['Opening Stock']), ('To Purchases − returns', netp), ('To Wages', dr['Wages']),
             ('To Carriage Inwards', dr['Carriage Inwards']), ('To Freight on Purchases', dr['Freight on Purchases']), ('To Gross Profit c/d', GP)]
    tr_cr = [('By Sales − returns', nets), ('By Closing Stock', CS)]
    C.append(card('c18-kavya-gp', T[8],
        'Kavya Traders: opening stock 36,000 · purchases 2,40,000 (returns 5,000) · sales 3,80,000 (returns 6,000) · wages 18,000 · carriage inwards 4,000 · freight on purchases 2,500 · closing stock 48,000. Prepare the Trading A/c.',
        tacc(num, tr_dr, tr_cr),
        ex('Check the gross profit with the COGS formula.',
           [f'COGS = 36,000 + {num(netp, 0)} + 18,000 + 4,000 + 2,500 − 48,000 = {num(cogs, 0)}',
            f'GP = Net sales {num(nets, 0)} − {num(cogs, 0)} = {R(GP)}'],
           f'Gross profit {R(GP)}'),
        note='Show the returns in the inner column ("Less: Purchases Return") — marks are given for the working line.'))

    pl_dr = [('To ' + k, dr[k]) for k in indirect] + [('To Net Profit', NP)]
    pl_cr = [('By Gross Profit b/d', GP), ('By Discount Received', cr['Discount Received']), ('By Commission Received', cr['Commission Received'])]
    C.append(card('c18-kavya-np', T[8],
        f'Kavya Traders (GP {R(GP)}): salaries 32,000 · rent 15,000 · carriage outwards 3,000 · advertisement 7,000 · printing 2,500 · insurance 3,500 · discount allowed 1,500 · interest on loan 1,800 · discount received 2,000 · commission received 3,000. Prepare the P&amp;L A/c.',
        tacc(num, pl_dr, pl_cr),
        ex('Find the net profit in one line.',
           [f'Indirect expenses = {num(ind, 0)}; other incomes = 2,000 + 3,000 = {num(inc, 0)}',
            f'NP = {num(GP, 0)} + {num(inc, 0)} − {num(ind, 0)} = {R(NP)}'],
           f'Net profit {R(NP)} → Capital A/c')))

    bs_l = [('Capital 1,70,300 + NP 65,200 − Drawings 24,000', capc), ('Loan from Bank', cr['Loan from Bank']),
            ('Creditors', cr['Creditors']), ('Bills Payable', cr['Bills Payable'])]
    bs_a = [('Machinery', dr['Machinery']), ('Furniture', dr['Furniture']), ('Closing Stock', CS), ('Debtors', dr['Debtors']),
            ('Bills Receivable', dr['Bills Receivable']), ('Cash at Bank', dr['Cash at Bank']), ('Cash in Hand', dr['Cash in Hand'])]
    C.append(card('c18-kavya-bs', T[8],
        f'Kavya Traders: capital 1,70,300 · NP {num(NP, 0)} · drawings 24,000 · loan 20,000 · creditors 41,000 · B/P 9,000 · machinery 90,000 · furniture 30,000 · closing stock 48,000 · debtors 64,000 · B/R 12,000 · bank 28,000 · cash 9,500. Prepare the Balance Sheet.',
        tacc(num, bs_l, bs_a, head=('Liabilities', '₹', 'Assets', '₹')),
        ex('How do you get the closing capital, and why must the totals agree?',
           [f'Capital = 1,70,300 + {num(NP, 0)} − 24,000 = {R(capc)}',
            f'Liabilities {num(liabs, 0)} + capital {num(capc, 0)} = assets {num(bstot, 0)}'],
           f'Capital {R(capc)}; total {R(bstot)}'),
        note='Closing stock outside the TB appears twice: Trading Cr. and here as an asset.'))

    # ---------------- Opening and closing entries ----------------
    closing_rows = [('Trading debit items', 'Trading Dr. / Opening stock, Purchases, Sales return, Wages'),
                    ('Trading credit items', 'Sales, Purchases return Dr. / Trading'),
                    ('Closing stock', 'Closing Stock Dr. / Trading'), ('Gross profit', 'Trading Dr. / P&amp;L'),
                    ('Indirect expenses', 'P&amp;L Dr. / Salaries, Rent …'), ('Incomes', 'Commission Received … Dr. / P&amp;L'),
                    ('Net profit', 'P&amp;L Dr. / Capital'), ('Drawings', 'Capital Dr. / Drawings')]
    cite('Nominal → CLOSED · Real & Personal → CARRIED', 'Real and personal accounts are not closed',
         'Which account is NOT closed by closing entries? (a) Rent (b) Sales (c) Debtors (d) Wages — (c)')
    C.append(card('c18-closing', T[7],
        'What are <b>closing entries</b>? List them in order.',
        tb(['Step', 'Entry'], [[a, b] for a, b in closing_rows]) + mn('Nominal → CLOSED · Real &amp; Personal → <b>CARRIED</b>'),
        ex('Which account is NOT closed by closing entries? (a) Rent (b) Sales (c) Debtors (d) Wages.',
           ['Rent, sales, wages are nominal / trading items → closed to T&amp;PL', 'Debtors is a personal account → carried forward'],
           '(c) Debtors'),
        note=f'Kavya: Trading A/c Dr. {num(dr["Opening Stock"] + dr["Purchases"] + dr["Sales Return"] + direct, 0)} to the six trading debit items; P&L Dr. {num(ind, 0)} to the eight indirect expenses.'))
    near(dr['Opening Stock'] + dr['Purchases'] + dr['Sales Return'] + direct, 306500)
    cite('Trading A/c Dr. 3,06,500', 'Profit & Loss A/c Dr. 66,300')

    cite('all assets are debited, all liabilities are credited', 'excess of assets over liabilities is credited to Capital A/c',
         'Nominal accounts never appear in it', 'Capital credited = 2,81,500 − (20,000 + 41,000 + 9,000) = ₹2,11,500',
         'Which accounts appear in an opening entry? Assets (Dr.), liabilities and capital (Cr.) — real & personal accounts only.')
    C.append(card('c18-opening', T[7],
        'Pass the <b>opening entry</b> of Kavya Traders on 1 April 2026 from its Balance Sheet.',
        h.je([('Machinery A/c', dr['Machinery']), ('Furniture A/c', dr['Furniture']), ('Stock A/c', CS), ('Debtors A/c', dr['Debtors']),
              ('Bills Receivable A/c', dr['Bills Receivable']), ('Bank A/c', dr['Cash at Bank']), ('Cash A/c', dr['Cash in Hand'])],
             [('Loan from Bank A/c', cr['Loan from Bank']), ('Creditors A/c', cr['Creditors']), ('Bills Payable A/c', cr['Bills Payable']),
              ('Capital A/c', capc)], 'balances brought forward'),
        ex('Self-test: which accounts appear in an opening entry, and how is capital found?',
           ['Only real and personal accounts: nominal ones were closed', f'Capital = {num(bstot, 0)} − (20,000 + 41,000 + 9,000) = {R(capc)}'],
           'Assets Dr.; liabilities and capital Cr. (capital = balancing figure)')))

    # ---------------- Trap cards ----------------
    C.append(trap('t18-salwages', T[2],
        work('The TB shows "Salaries and Wages". Where does it go?',
             ['It contains wages', 'Wages are a direct expense', 'Answer: Trading A/c']),
        'The first word decides: "Salaries and Wages" goes to the P&L A/c.',
        '<b>P&amp;L A/c</b> (Dr.). Only "Wages and Salaries" (or "Wages" alone) goes to Trading.'))

    C.append(trap('t18-oncost', T[2],
        work('Opening stock 40,000; purchases 2,10,000; direct expenses 10,000; sales 3,00,000; GP 25% on cost. Find the closing stock.',
             [f'GP = 25% × 3,00,000 = {num(gpa, 0)}', f'COGS = {num(sales - gpa, 0)}', f'Closing stock = 2,60,000 − {num(sales - gpa, 0)} = {num(csa, 0)}']),
        'GP is on COST: 25% on cost = 20% on sales.',
        f'GP = 3,00,000 × 25/125 = {num(gpb, 0)}; COGS = {num(sales - gpb, 0)}; closing stock = 2,60,000 − {num(sales - gpb, 0)} = <b>{R(csb)}</b>.'))

    C.append(trap('t18-asset', T[1],
        work('An old computer (book value ₹15,000) is sold for ₹12,000. Show it in the P&amp;L A/c.',
             ['Sale of the computer is an income', 'P&amp;L Cr.: By Sale of computer ₹12,000']),
        'The sale proceeds are a capital receipt; only the profit or loss on sale goes to P&L.',
        f'P&amp;L Dr.: To Loss on sale of computer <b>{R(loss_pc)}</b> (15,000 − 12,000).'))

    C.append(trap('t18-tax', T[3],
        work('The proprietor\'s income tax was paid from business cash. Treatment?',
             ['Income tax is an expense of the year', 'Debit it to the P&amp;L A/c']),
        'The proprietor\'s income tax is personal: treat it as drawings, never a P&L item.',
        'Treat as <b>drawings</b>: deduct it from capital in the Balance Sheet.'))

    C.append(trap('t18-carriage', T[2],
        work('Carriage outwards ₹3,000 appears in Kavya Traders\' TB. Where does it go?',
             ['Carriage is a direct expense', 'Debit it to the Trading A/c']),
        'Carriage OUTWARDS is spent on delivering goods to customers: a selling expense.',
        'Debit to the <b>P&amp;L A/c</b> (selling and distribution). Only carriage inwards goes to Trading.'))

    return C
