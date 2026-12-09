"""Ch 20 Accounts from Incomplete Records (Single Entry System): revision cards. Facts are tied to the verified Notes
(Accountancy/src/frag/ch20_detail.html, ch20_cheat.html) with h.cite(...). Every figure is recomputed here and tied to the Notes with
h.near(...): the capital comparison (profit = closing capital + drawings − additional capital − opening capital), the opening and
closing Statements of Affairs (capital as the balancing figure), the adjustments of Illustration 4 (depreciation on an addition,
bad debts, provision, interest on capital and on drawings, both routes and the revised Statement of Affairs), the personal-items
illustration and the missing-figure questions. Sample questions are the Notes' illustrations, MCQs, Assertion–Reason items, case and
self-test; trap cards come from the Traps / Classic mistakes boxes."""

CH = 20
TITLE = 'Accounts from Incomplete Records: Single Entry System'
UNIT = '3'
TOPICS = [
    ('Meaning and features', '1-meaning-of-incomplete-records'),
    ('Reasons and limitations', '2-features'),
    ('Double entry vs single entry', '3-double-entry-system-vs-single-entry-system'),
    ('Statement of Affairs and profit', '4-ascertaining-profit-or-loss-statement-of-affai'),
    ('Profit with adjustments', 'format-statement-of-profit-or-loss'),
    ('Statement of Affairs vs Balance Sheet', '5-statement-of-affairs-vs-balance-sheet'),
    ('Worked illustrations', '6-fully-worked-illustrations'),
    ('Missing figures', 'find-the-missing-figure-questions'),
]

GAPS = {
    'c20-profit': '<b>− Additional capital</b>',
    'c20-soa': '<b>Capital = Assets − Liabilities</b>',
    'c20-features': '<b>No trial balance</b>',
    'c20-rearr': 'Closing + Drawings − Additional <b>− Profit</b>',
    'c20-special': '<b>add to drawings</b>',
    'c20-format': '<b>Add</b>: interest on drawings',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tb(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work, near, num = h.card, h.ex, h.trap, h.work, h.near, h.num
    N = 'ch20_detail'
    cite = lambda *p: h.cite(N, *p)
    cc = lambda *p: h.cite('ch20_cheat', *p)
    T = [t for t, _ in TOPICS]
    R = lambda x: ('(₹' + num(-x, 0) + ')') if x < 0 else '₹' + num(x, 0)
    profit = lambda close, drw, add, open_: close + drw - add - open_
    C = []

    def soa(liabs, assets, total=None):
        """a Statement of Affairs: capital is the balancing figure; returns (capital, total, table)"""
        ta = sum(a for _, a in assets)
        cap = ta - sum(a for _, a in liabs)
        rows_l = liabs + [('Capital (bal. fig.)', cap)]
        n = max(len(rows_l), len(assets))
        L = rows_l + [('', None)] * (n - len(rows_l))
        A = assets + [('', None)] * (n - len(assets))
        f = lambda a: '' if a is None else (f'<b>{num(a, 0)}</b>' if False else num(a, 0))
        rows = [[a, f(x), b, f(y)] for (a, x), (b, y) in zip(L, A)]
        rows.append(['', f'<b>{num(ta, 0)}</b>', '', f'<b>{num(ta, 0)}</b>'])
        return cap, ta, tb(['Liabilities', '₹', 'Assets', '₹'], rows)

    # ---------------- Meaning and features ----------------
    cite('Accounting records that are not kept strictly according to the double entry system are called incomplete records',
         'single entry system', 'only the cash book and the personal accounts of debtors and creditors are kept',
         'it is always incomplete double entry, varying with circumstances', 'Companies cannot', 'Companies Act, 2013',
         'Incomplete records are generally kept by: (a) companies (b) government departments (c) small sole traders and partnership firms (d) banks. Ans (c)')
    C.append(card('c20-meaning', T[0],
        'What are <b>incomplete records</b> (the "single entry system")? Who keeps them?',
        '<div class="lt">Records <b>not kept strictly on the double entry system</b>: some transactions in full, some in one aspect, some not at all. '
        'Usually only the <b>cash book</b> and <b>personal accounts</b> are kept.</div>' +
        ul('Kohler: "always <b>incomplete double entry</b>, varying with circumstances"',
           'Kept by <b>small sole traders</b> and some firms (grocery shop, tailor, tea stall)',
           '<b>Never companies</b>: the Companies Act, 2013 requires double entry and the accrual basis'),
        ex('Incomplete records are generally kept by: (a) companies (b) government departments (c) small sole traders and partnership firms (d) banks.',
           ['Companies must follow double entry by law', 'Small traders keep simple records for convenience'],
           '(c) small sole traders and partnership firms')))

    cite('Unsystematic way of recording', 'Only cash and personal accounts are usually kept', 'A trial balance cannot be prepared',
         'True profit or loss cannot be found', 'A real balance sheet cannot be prepared', 'No uniformity',
         'Depends on original vouchers', 'Suitable only for small sole traders and partnerships',
         'Under the single entry system, which accounts are usually kept? (a) real (b) nominal (c) cash and personal (d) all. Ans (c)')
    C.append(card('c20-features', T[0],
        'State the <b>features</b> of incomplete records.',
        ul('<b>Unsystematic</b> recording', 'Only <b>cash and personal</b> accounts; no real or nominal accounts',
           '<b>No trial balance</b>', 'Profit only <b>estimated</b> (change in capital)', '<b>Statement of Affairs</b>, not a Balance Sheet',
           '<b>No uniformity</b> between firms', 'Depends on <b>vouchers and memory</b>', 'Only for small traders and firms'),
        ex('Under the single entry system, which accounts are usually kept? (a) real (b) nominal (c) cash and personal (d) all.',
           ['No assets accounts (real) and no expense / income accounts (nominal)', 'Only the cash book and debtors / creditors'],
           '(c) cash and personal')))

    # ---------------- Reasons and limitations ----------------
    cite('It is easy', 'It is economical', 'The owner can find profit or loss quickly', 'The business is small, with few transactions',
         'keep business information secret', 'to hide income (tax avoidance). This is a misuse',
         '(i) Single entry system (incomplete records)')
    C.append(card('c20-reasons', T[1],
        'Why do small traders keep <b>incomplete records</b>?',
        ul('<b>Easy</b>: no accounting knowledge needed', '<b>Economical</b>: no trained accountant', '<b>Quick</b> profit by comparing capital',
           '<b>Few transactions</b> in a small business', '<b>Secrecy</b> of business information (misused to hide income)'),
        ex('Case: Raghav runs a tea stall and notes only cash and his credit customers in a diary. Which system does he follow, and why would he choose it?',
           ['Only cash and personal records → not full double entry', 'Tiny business, no accountant needed'],
           'Single entry system (incomplete records): easy and economical'),
        note='Several reasons are also why the system is unreliable.'))

    cite('arithmetical accuracy cannot be checked', 'Correct profit or loss cannot be known', 'The financial position cannot be judged properly',
         'Difficulties with tax authorities', 'No comparison of results', 'Not acceptable in law for companies',
         'No TB · No True Profit · No True Position · No Control · No Comparison · Tax trouble',
         'Which is NOT a limitation of incomplete records? (a) a trial balance cannot be prepared (b) the true profit is not known (c) it is economical (d) the position cannot be judged. Ans (c)')
    C.append(card('c20-limits', T[1],
        'State the <b>limitations</b> of incomplete records.',
        ul('<b>No trial balance</b>: accuracy not checked; errors and frauds hard to find', '<b>True profit</b> not known (no GP, NP, expense detail)',
           '<b>Position</b> unreliable: estimates and memory', 'Weak <b>control</b> over debtors, stock, expenses',
           'No <b>comparison</b> across years or firms', '<b>Tax</b>, bank-loan and sale problems; not legal for companies') +
        mn('"No TB · No True Profit · No True Position · No Control · No Comparison · Tax trouble"'),
        ex('Which is NOT a limitation of incomplete records? (a) a trial balance cannot be prepared (b) the true profit is not known (c) it is economical (d) the position cannot be judged.',
           ['(a), (b), (d) are weaknesses', 'Being economical is a REASON for using it'],
           '(c) it is economical')))

    # ---------------- Double vs single ----------------
    cite('Both aspects (Dr. and Cr.) of every transaction are recorded', 'Mostly the cash book and personal accounts only',
         'Exact profit, through the Trading and P&L A/c', 'Only estimated, through the Statement of Affairs (change in capital)',
         'All organisations; compulsory for companies', 'Costlier; needs trained staff',
         'A: A trial balance cannot be prepared from incomplete records. R: The double entry rules are not followed for all transactions. Ans (a)')
    C.append(card('c20-dvs', T[2],
        'Distinguish between the <b>double entry</b> and the <b>single entry</b> system.',
        tb(['Basis', 'Double entry', 'Single entry'],
           [['Recording', 'Both aspects always', 'Partial'], ['Accounts', 'Personal, real, nominal', 'Cash, personal'],
            ['Trial balance', 'Possible', 'Not possible'], ['Profit', 'Exact (T&amp;PL A/c)', 'Estimated (change in capital)'],
            ['Position', 'Balance Sheet', 'Statement of Affairs'], ['Suitable for', 'All; compulsory for companies', 'Small traders, firms'],
            ['Cost', 'Costlier', 'Cheap, simple']]),
        ex('A: A trial balance cannot be prepared from incomplete records. R: The double entry rules are not followed for all transactions. ' + AR,
           ['A is true', 'R is true and is the reason: unequal debits and credits'],
           '(a)')))

    # ---------------- Statement of Affairs and profit ----------------
    cite('A statement of all the assets and liabilities of a business on a particular date, prepared from incomplete records',
         'Capital = Total Assets − Outside Liabilities', 'deficiency', 'capital comparison method', 'net worth method',
         'The conversion method', 'is excluded from the CBSE 2026-27 syllabus',
         'A Statement of Affairs is a statement of: (a) incomes and expenses (b) assets and liabilities (c) receipts and payments (d) debtors only. Ans (b)')
    C.append(card('c20-soa', T[3],
        'What is a <b>Statement of Affairs</b>, and how does it give the capital?',
        '<div class="lt">A statement of all the <b>assets and liabilities</b> on a date, prepared from incomplete records. '
        '<b>Capital = Assets − Liabilities</b> (the balancing figure).</div>' +
        ul('Liabilities more than assets → <b>deficiency</b> (negative capital), shown on the assets side',
           'Profit by the <b>Statement of Affairs</b> (capital comparison / net worth) method',
           'Conversion method (Total Debtors / Creditors A/cs): <b>not in the 2026-27 syllabus</b>'),
        ex('A Statement of Affairs is a statement of: (a) incomes and expenses (b) assets and liabilities (c) receipts and payments (d) debtors only.',
           ['It lists what the business owns and owes on a date', 'The difference is the capital'],
           '(b) assets and liabilities')))

    defi = near(360000 - 410000, -50000)
    cite('Meera\'s Statement of Affairs shows assets of ₹3,60,000 and liabilities of ₹4,10,000', 'a deficiency of ₹50,000',
         'Deficiency (Capital)', 'so that both sides total ₹4,10,000')
    C.append(card('c20-deficiency', T[3],
        'Liabilities are <b>more</b> than assets in a Statement of Affairs. What does it mean, and how is it shown?',
        ul('Capital is <b>negative</b>: a <b>deficiency</b>', 'Shown on the <b>assets side</b> as "Deficiency (Capital)" so both sides agree',
           'Outsiders\' claims cannot be fully met from business assets', 'A loss then means the deficiency has grown'),
        ex('Competency: Meera\'s Statement of Affairs shows assets ₹3,60,000 and liabilities ₹4,10,000. What does it mean?',
           [f'Capital = 3,60,000 − 4,10,000 = {num(defi, 0)}', f'Deficiency {num(-defi, 0)} on the assets side; both sides total {num(410000, 0)}'],
           f'A deficiency of ₹{num(-defi, 0)}')))

    p1 = near(profit(520000, 8000 * 12, 50000, 400000), 166000)
    cite('Profit / (Loss) = Closing Capital + Drawings − Additional Capital − Opening Capital', 'Why add drawings?', 'Why deduct additional capital?',
         'Arjun\'s capital on 1 April 2026 was ₹4,00,000, and on 31 March 2027 ₹5,20,000. He withdrew ₹8,000 per month for personal use. On 1 October 2026 he introduced additional capital of ₹50,000',
         'Profit = ₹1,66,000', 'A: Additional capital is deducted from the closing capital when profit is found. R: Additional capital increases the closing capital but is not earned profit. Ans (a)')
    C.append(card('c20-profit', T[3],
        'Profit under the <b>Statement of Affairs method</b>: the formula, and why drawings are added and additional capital deducted.',
        '<div class="lt">Profit = Closing capital + Drawings <b>− Additional capital</b> − Opening capital</div>' +
        ul('<b>Add drawings</b>: they cut the closing capital but are not a loss', '<b>Deduct additional capital</b>: it raises the closing capital but is not profit',
           'Negative result = <b>loss</b>'),
        ex('Arjun: capital ₹4,00,000 on 1 April 2026 and ₹5,20,000 on 31 March 2027; drew ₹8,000 a month; added ₹50,000 on 1 October 2026. Find the profit.',
           [f'Drawings = 8,000 × 12 = {num(96000, 0)}', f'5,20,000 + 96,000 = {num(616000, 0)}; − 50,000 = {num(566000, 0)}',
            f'− opening 4,00,000 = {num(p1, 0)}'],
           R(p1)),
        fig=h.fig(N, 0, 'How capital moves')))

    l2 = near(profit(240000, 45000, 20000, 300000), -35000)
    mq = near(profit(90000, 10000, 15000, 60000), 25000)
    cite('Nisha\'s capital on 1 April 2026 was ₹3,00,000, and on 31 March 2027 ₹2,40,000. During the year she withdrew ₹45,000 and introduced fresh capital of ₹20,000',
         'Loss = ₹35,000', 'Opening capital ₹60,000; closing capital ₹90,000; drawings ₹10,000; additional capital ₹15,000. Profit = (a) ₹25,000 (b) ₹35,000 (c) ₹45,000 (d) ₹15,000. Ans (a)')
    C.append(card('c20-loss', T[3],
        'Nisha: capital ₹3,00,000 at the start, ₹2,40,000 at the end; drawings ₹45,000; fresh capital ₹20,000. Profit or loss?',
        tb(['Statement of Profit or Loss', '₹'],
           [['Capital at the end', '2,40,000'], ['Add: Drawings', '45,000'], ['Less: Additional capital', '(20,000)'],
            ['Less: Capital at the beginning', '(3,00,000)'], ['<b>Loss for the year</b>', f'<b>{R(l2)}</b>']]) +
        ul('A negative result is a <b>loss</b>: write it in brackets or label it "Loss"'),
        ex('Opening capital ₹60,000; closing capital ₹90,000; drawings ₹10,000; additional capital ₹15,000. Profit = (a) ₹25,000 (b) ₹35,000 (c) ₹45,000 (d) ₹15,000.',
           [f'90,000 + 10,000 − 15,000 − 60,000 = {num(mq, 0)}'], f'(a) {R(mq)}')))

    # ---------------- Statement of Affairs vs Balance Sheet ----------------
    cite('Prepared from incomplete records', 'Prepared under the double entry system', 'Partly from books, partly from estimates',
         'To find the capital (the balancing figure)', 'Capital is taken from the Capital A/c', 'Omission is unlikely',
         'A: The Statement of Affairs is as reliable as a Balance Sheet. R: In a Statement of Affairs, capital is the balancing figure. Ans (d)')
    C.append(card('c20-sovb', T[5],
        'Distinguish between a <b>Statement of Affairs</b> and a <b>Balance Sheet</b>.',
        tb(['Basis', 'Statement of Affairs', 'Balance Sheet'],
           [['Records', 'Incomplete records', 'Double entry'], ['Figures', 'Partly estimates, memory', 'Ledger balances'],
            ['Object', 'Find the capital', 'Show the position'], ['Capital', 'Balancing figure', 'From Capital A/c'],
            ['Omissions', 'Possible', 'Unlikely'], ['Reliability', 'Less', 'More']]),
        ex('A: The Statement of Affairs is as reliable as a Balance Sheet. R: In a Statement of Affairs, capital is the balancing figure. ' + AR,
           ['A is false: it rests partly on estimates', 'R is true'],
           '(d)'),
        trap='Never head it "Balance Sheet": write "Statement of Affairs as at …".'))

    # ---------------- Worked illustrations: Kiran (both Statements of Affairs) ----------------
    o_l = [('Creditors', 70000), ('Bills Payable', 20000)]
    o_a = [('Cash', 15000), ('Bank', 45000), ('Debtors', 80000), ('Stock', 110000), ('Furniture', 50000)]
    c_l = [('Creditors', 85000), ('Bank Loan', 40000), ('Outstanding Rent', 5000)]
    c_a = [('Cash', 22000), ('Bank', 68000), ('Debtors', 115000), ('Stock', 140000), ('Furniture', 50000), ('Machinery', 60000)]
    oc3, ot3, _ = soa(o_l, o_a)
    cc3, ct3, ctab3 = soa(c_l, c_a)
    near(oc3, 210000); near(ot3, 300000); near(cc3, 325000); near(ct3, 455000)
    p3 = near(profit(cc3, 4000 * 12, 30000, oc3), 133000)
    cite('Capital (balancing fig.) 2,10,000', '3,00,000 3,00,000', 'Capital (balancing fig.) 3,25,000', '4,55,000 4,55,000',
         'less opening capital 2,10,000 = Profit ₹1,33,000', 'He withdrew ₹4,000 per month and introduced ₹30,000 as additional capital')
    C.append(card('c20-kiran', T[6],
        'Kiran on 31 March 2027: cash 22,000 · bank 68,000 · debtors 1,15,000 · stock 1,40,000 · furniture 50,000 · machinery 60,000 · creditors 85,000 · bank loan 40,000 · outstanding rent 5,000. Prepare the closing Statement of Affairs.',
        ctab3 + ul('Capital is the <b>balancing figure</b>; head it with the date "as at 31st March, 2027"'),
        ex('Opening Statement of Affairs (1 April 2026): assets ₹3,00,000, creditors 70,000, B/P 20,000. Drawings ₹4,000 a month; additional capital ₹30,000. Find the profit.',
           [f'Opening capital = 3,00,000 − 90,000 = {num(oc3, 0)}', f'{num(cc3, 0)} + 48,000 − 30,000 − {num(oc3, 0)} = {num(p3, 0)}'],
           R(p3)),
        note='Typical 6 marks: opening SoA 1½ · closing SoA 1½ · Statement of Profit or Loss 2–3.'))

    # Illustration 4 — Ramesh
    ro_l = [('Creditors', 95000), ('Outstanding Salary', 6000)]
    ro_a = [('Cash in hand', 12000), ('Cash at bank', 48000), ('Debtors', 120000), ('Stock', 135000), ('Furniture', 40000), ('Machinery', 150000)]
    rc_l = [('Bank Overdraft', 25000), ('Creditors', 110000), ('Outstanding Salary', 8000)]
    rc_a = [('Cash in hand', 18000), ('Debtors', 160000), ('Stock', 202000), ('Furniture', 40000), ('Machinery', 210000), ('Prepaid Insurance', 3000)]
    oc4, ot4, otab4 = soa(ro_l, ro_a)
    cc4, ct4, ctab4 = soa(rc_l, rc_a)
    near(oc4, 404000); near(ot4, 505000); near(cc4, 490000); near(ct4, 633000)
    drw4 = 5000 * 12 + 6000
    add4 = 50000
    pb4 = near(profit(cc4, drw4, add4, oc4), 102000)
    depm = near(150000 * 0.10 + 60000 * 0.10 * 6 / 12, 18000)
    depf = near(40000 * 0.10, 4000)
    fbd = 4000
    pdd = near((160000 - fbd) * 0.05, 7800)
    ioc = near(oc4 * 0.06 + add4 * 0.06 * 6 / 12, 25740)
    iod = near(60000 * 0.06 * 5.5 / 12, 1650)
    less4 = near(depm + depf + fbd + pdd + ioc, 59540)
    np4 = near(pb4 - less4 + iod, 44110)
    rev_cap = near(oc4 + add4 + ioc + np4 - drw4 - iod, 456200)
    rev_ass = 18000 + (160000 - fbd - pdd) + 202000 + 3000 + (40000 - depf) + (210000 - depm)
    near(rev_ass, 599200)
    assert rev_cap + 25000 + 110000 + 8000 == rev_ass
    pbB = near(profit(rev_cap, drw4, add4, oc4), 68200)
    near(pbB - ioc + iod, np4)
    cite('Capital (bal. fig.) 4,04,000', 'Capital (bal. fig.) 4,90,000', '6,33,000 6,33,000', 'Profit before adjustments 1,02,000',
         'Machinery: 1,50,000 × 10% = 15,000, plus 60,000 × 10% × 6/12 = 3,000, so ₹18,000',
         'Interest on capital: 4,04,000 × 6% = 24,240, plus 50,000 × 6% × 6/12 = 1,500, so ₹25,740',
         '60,000 × 6% × 5.5/12 = ₹1,650', 'Provision for doubtful debts: 5% of (1,60,000 − 4,000) 7,800', '59,540 42,460', 'Net Profit for the year 44,110',
         'In the Statement of Profit or Loss, interest on drawings is: (a) added (b) deducted (c) ignored (d) added to capital. Ans (a)')
    C.append(card('c20-format', T[4],
        'Write the <b>Statement of Profit or Loss</b> with adjustments, for Ramesh (closing capital ₹4,90,000; opening ₹4,04,000; drawings ₹60,000 cash + ₹6,000 goods; additional capital ₹50,000).',
        tb(['Statement of Profit or Loss', '₹'],
           [['Capital at the end', num(cc4, 0)], ['Add: Drawings (60,000 + goods 6,000)', num(drw4, 0)], ['Less: Additional capital', f'({num(add4, 0)})'],
            ['Less: Capital at the beginning', f'({num(oc4, 0)})'], ['Profit before adjustments', f'<b>{num(pb4, 0)}</b>'],
            ['Less: Dep. machinery 18,000 + furniture 4,000', f'({num(depm + depf, 0)})'], ['Less: Bad debts 4,000 + PDD 7,800', f'({num(fbd + pdd, 0)})'],
            ['Less: Interest on capital', f'({num(ioc, 0)})'], ['Add: Interest on drawings', num(iod, 0)],
            ['<b>Net profit</b>', f'<b>{num(np4, 0)}</b>']]) +
        ul('<b>Deduct</b>: depreciation, bad debts, provision, interest on capital, proprietor\'s salary', '<b>Add</b>: interest on drawings'),
        ex('In the Statement of Profit or Loss, interest on drawings is: (a) added (b) deducted (c) ignored (d) added to capital.',
           ['It is an income for the business, charged to the owner', 'So it increases profit'],
           '(a) added')))

    cite('5,000 at the end of each month, so the average period is 5½ months')
    C.append(card('c20-interest', T[4],
        'Ramesh: interest on capital @ 6% p.a. (opening ₹4,04,000; ₹50,000 more on 1 October) and on drawings of ₹5,000 at the <b>end</b> of every month @ 6%; depreciation 10% p.a. on machinery ₹1,50,000 plus ₹60,000 bought on 1 October.',
        tb(['Item', 'Working', '₹'],
           [['Interest on capital', '4,04,000 × 6% + 50,000 × 6% × 6/12', num(ioc, 0)],
            ['Interest on drawings', '60,000 × 6% × 5.5/12', num(iod, 0)],
            ['Dep. on machinery', '1,50,000 × 10% + 60,000 × 10% × 6/12', num(depm, 0)]]),
        ex('Why 5½ months for the drawings?',
           ['Made at the END of each month: first one is out for 11 months, last for 0', '(11 + 0) ÷ 2 = 5½ months on average'],
           f'60,000 × 6% × 5.5/12 = {R(iod)}'),
        note='Mid-year capital and new assets count only for the months used.'))

    cite('Route A (used here)', 'Route B', 'The closing capital is then 4,56,200', 'profit before interest = 4,56,200 + 66,000 − 50,000 − 4,04,000 = 68,200',
         'Both routes give NP = ₹44,110', 'Never use both routes on the same item',
         '4,04,000 + 50,000 + 25,740 + 44,110 − 66,000 − 1,650 = 4,56,200')
    C.append(card('c20-routes', T[4],
        'Depreciation, bad debts and provisions: show them in the closing Statement of Affairs <b>or</b> in the Statement of Profit or Loss? (Ramesh)',
        ul('<b>Route A</b>: closing assets at book figures; deduct depreciation, bad debts, provision in the Statement of Profit or Loss',
           f'<b>Route B</b>: closing assets already net → closing capital {num(rev_cap, 0)}; profit before interest = {num(rev_cap, 0)} + 66,000 − 50,000 − 4,04,000 = {num(pbB, 0)}; then − IoC + IoD',
           f'Both give <b>NP {R(np4)}</b>; <b>never use both</b> on the same item'),
        ex('Check the revised closing capital.',
           [f'4,04,000 + 50,000 + {num(ioc, 0)} + {num(np4, 0)} − 66,000 − {num(iod, 0)}', f'= {num(rev_cap, 0)}; revised Statement of Affairs total {num(rev_ass, 0)}'],
           f'Capital {R(rev_cap)} ✓'),
        trap='Charging depreciation twice (in the closing SoA AND in the Statement of Profit or Loss).'))

    # Illustration 5 — personal items
    s_ass = 8000 + 62000 + 95000 + 120000
    s_cap = near(s_ass - (48000 + 40000), 197000)
    s_drw = near(3000 * 12 + 6000, 42000)
    s_p = near(profit(s_cap, s_drw, 0, 150000), 89000)
    cite('He also owns a residential flat worth ₹25,00,000', 'The flat is a personal asset and is excluded',
         'The wife\'s loan to the business is a business liability and is included', 'the LIC premium is the owner\'s private expense',
         'Profit = 1,97,000 + 42,000 − 0 − 1,50,000 = ₹89,000')
    C.append(card('c20-sohan', T[6],
        'Sohan (opening capital ₹1,50,000): cash 8,000 · debtors 62,000 · stock 95,000 · van 1,20,000 · creditors 48,000 · loan from his wife for the business 40,000 · his own flat ₹25,00,000. Drew ₹3,000 a month; the business paid his LIC premium ₹6,000. Profit?',
        tb(['Step', '₹'],
           [['Business assets (flat excluded)', num(s_ass, 0)], ['Less: creditors + wife\'s loan', f'({num(88000, 0)})'],
            ['Closing capital', num(s_cap, 0)], ['Drawings 36,000 + LIC 6,000', num(s_drw, 0)],
            ['Profit = 1,97,000 + 42,000 − 1,50,000', f'<b>{num(s_p, 0)}</b>']]),
        ex('Why is the flat left out but the wife\'s loan kept in?',
           ['The flat is the owner\'s personal asset', 'The loan was given TO THE BUSINESS, so the business owes it'],
           'Personal assets excluded; a business loan (even from a relative) is a liability')))

    cite('Goods or cash withdrawn, and private bills paid by the business → add to drawings',
         'Business expenses paid from the owner\'s pocket, or the owner\'s private asset brought into the business → additional capital',
         'Bank overdraft → liability', 'Prepaid expenses and accrued income → assets', 'Salary to the proprietor (if allowed) → deduct from profit',
         'The owner paid a business creditor ₹5,000 from his own savings. How is this treated? As additional capital. The creditor is reduced.')
    C.append(card('c20-special', T[4],
        'Where do these go in incomplete-records questions: goods taken, private bills, owner pays a business bill, overdraft, prepaid, accrued, proprietor\'s salary?',
        tb(['Item', 'Treatment'],
           [['Goods / cash taken; private bills paid by the business', '<b>add to drawings</b>'],
            ['Business bill paid from owner\'s pocket; private asset brought in', 'Additional capital'],
            ['Bank overdraft, O/s expenses, income in advance', 'Liabilities'],
            ['Prepaid expenses, accrued income', 'Assets'],
            ['Owner\'s house, car, private loans', 'Exclude'],
            ['Proprietor\'s salary, interest on capital', 'Deduct from profit']]),
        ex('Self-test: the owner paid a business creditor ₹5,000 from his own savings. How is this treated?',
           ['The business\'s debt fell, but no business cash was used', 'The owner put money in'],
           'Additional capital ₹5,000; creditors reduced')))

    # ---------------- Missing figures ----------------
    o6 = near(380000 + 70000 - 40000 - 90000, 320000)
    d7 = near(250000 + 15000 + 105000 - 310000, 60000)
    cite('Opening = Closing + Drawings − Additional − Profit = 3,80,000 + 70,000 − 40,000 − 90,000 = ₹3,20,000',
         'Drawings = Opening + Additional + Profit − Closing = 2,50,000 + 15,000 + 1,05,000 − 3,10,000 = ₹60,000',
         'Closing Capital = Opening Capital + Additional Capital + Profit − Drawings')
    C.append(card('c20-rearr', T[7],
        'Rearrange the capital formula to find a <b>missing</b> opening capital, closing capital or drawings.',
        '<div class="lt">Opening = Closing + Drawings − Additional <b>− Profit</b><br>Closing = Opening + Additional + Profit − Drawings<br>'
        'Drawings = Opening + Additional + Profit − Closing</div>',
        ex('Closing capital ₹3,80,000; profit ₹90,000; drawings ₹70,000 (including goods ₹10,000); additional capital ₹40,000. Find the opening capital.',
           [f'3,80,000 + 70,000 − 40,000 − 90,000 = {num(o6, 0)}'], R(o6)),
        note=f'Illustration 7: 2,50,000 + 15,000 + 1,05,000 − 3,10,000 = drawings {R(d7)}.'))

    m1 = near(120000 + 18000 - 30000, 108000)
    m2 = near(200000 + 30000 + 20000, 250000)
    cite('Closing capital ₹1,20,000; profit ₹30,000; drawings ₹18,000. Opening capital = (a) ₹1,32,000 (b) ₹1,08,000 (c) ₹72,000 (d) ₹1,68,000. Ans (b)',
         'Capital at the end ₹2,00,000; loss ₹20,000; drawings ₹30,000; no additional capital. Opening capital = (a) ₹2,50,000 (b) ₹1,50,000 (c) ₹2,10,000 (d) ₹1,90,000. Ans (a)')
    C.append(card('c20-mcq-open', T[7],
        'Capital at the end ₹2,00,000; <b>loss</b> ₹20,000; drawings ₹30,000; no additional capital. Opening capital = (a) ₹2,50,000 (b) ₹1,50,000 (c) ₹2,10,000 (d) ₹1,90,000',
        f'<div class="lt">Opening = Closing + Drawings − Additional − Profit = 2,00,000 + 30,000 − 0 − (−20,000) = <b>{R(m2)}</b> → (a)</div>' +
        ul('A <b>loss</b> is a negative profit: subtracting it <b>adds</b> it back'),
        ex('Closing capital ₹1,20,000; profit ₹30,000; drawings ₹18,000. Opening capital = (a) ₹1,32,000 (b) ₹1,08,000 (c) ₹72,000 (d) ₹1,68,000.',
           [f'1,20,000 + 18,000 − 30,000 = {num(m1, 0)}'], f'(b) {R(m1)}')))

    cap8 = near(200000 + 64000 - 30000, 234000)
    tot8 = near(cap8 + 75000, 309000)
    st8 = near(tot8 - (14000 + 90000 + 25000), 180000)
    cite('Opening capital ₹2,00,000; profit ₹64,000; drawings ₹30,000', 'Stock = 3,09,000 − (14,000 + 90,000 + 25,000) = ₹1,80,000',
)
    cc('Missing asset = (Closing capital + Liabilities) − other assets')
    C.append(card('c20-asset', T[7],
        'How do you find a <b>missing asset</b> (e.g. closing stock) from incomplete records?',
        '<div class="lt">① Closing capital = Opening + Additional + Profit − Drawings<br>② Total assets = Closing capital + Liabilities<br>③ Missing asset = Total assets − other assets</div>',
        ex('Opening capital ₹2,00,000; profit ₹64,000; drawings ₹30,000. Closing: cash ₹14,000, debtors ₹90,000, furniture ₹25,000, stock ?; creditors ₹75,000. Find the stock.',
           [f'Closing capital = 2,00,000 + 64,000 − 30,000 = {num(cap8, 0)}', f'Total assets = {num(cap8, 0)} + 75,000 = {num(tot8, 0)}',
            f'Stock = {num(tot8, 0)} − (14,000 + 90,000 + 25,000) = {num(st8, 0)}'],
           R(st8))))

    cite('Dr. side: drawings and balance c/d (closing capital)', 'profit as the balancing figure', 'so P = ₹1,66,000')
    C.append(card('c20-capac', T[7],
        'Find Arjun\'s profit with a <b>Capital Account</b> instead (opening ₹4,00,000; additional ₹50,000; drawings ₹96,000; closing ₹5,20,000).',
        tb(['Dr.', '₹', 'Cr.', '₹'],
           [['To Drawings', '96,000', 'By Balance b/d', '4,00,000'], ['To Balance c/d', '5,20,000', 'By Additional capital', '50,000'],
            ['', '', 'By Profit (bal. fig.)', f'<b>{num(p1, 0)}</b>'], ['', f'<b>{num(616000, 0)}</b>', '', f'<b>{num(400000 + 50000 + p1, 0)}</b>']]),
        ex('Why does the Capital A/c give the same answer as the formula?',
           ['Cr.: opening + additional + profit = Dr.: drawings + closing', 'Profit = closing + drawings − additional − opening'],
           f'Profit {R(p1)} either way'),
        note='Use the Statement of Profit or Loss unless the question asks for a Capital A/c.'))

    rc = near(145000 - 25000, 120000)
    rp = near(profit(rc, 2000 * 12, 10000, 80000), 54000)
    cite('On 1 April 2026 his capital was ₹80,000', 'assets of ₹1,45,000 and owed ₹25,000 to a milk vendor', 'He took ₹2,000 every month',
         'in July he put in ₹10,000 from his savings', '1,20,000 + 24,000 − 10,000 − 80,000 = ₹54,000')
    C.append(card('c20-raghav', T[6],
        'Case: Raghav\'s tea stall — capital ₹80,000 on 1 April 2026; on 31 March 2027 assets ₹1,45,000, owed ₹25,000 to a milk vendor; took ₹2,000 a month; put in ₹10,000 from savings in July. Find the closing capital and profit.',
        tb(['Step', '₹'],
           [['Closing capital = 1,45,000 − 25,000', num(rc, 0)], ['Add: drawings 2,000 × 12', '24,000'],
            ['Less: additional capital', '(10,000)'], ['Less: opening capital', '(80,000)'], ['<b>Profit</b>', f'<b>{num(rp, 0)}</b>']]),
        ex('State one limitation Raghav faces.',
           ['He keeps only cash and customer records', 'So there is no trial balance and no Trading A/c'],
           'He cannot check arithmetical accuracy (no trial balance) or know his gross profit')))

    # ---------------- Trap cards ----------------
    wrong_p = profit(cc4, 60000, add4, oc4)
    C.append(trap('t20-goods', T[4],
        work('Ramesh: closing capital 4,90,000; cash drawings 60,000; goods taken 6,000; additional capital 50,000; opening 4,04,000. Profit before adjustments?',
             [f'4,90,000 + 60,000 − 50,000 − 4,04,000 = {num(wrong_p, 0)}']),
        'Goods taken for personal use are drawings too.',
        f'Drawings = 60,000 + 6,000 = 66,000 → profit before adjustments = <b>{R(pb4)}</b>.'))

    C.append(trap('t20-ioc', T[4],
        work('Interest on capital @ 6%: opening ₹4,04,000, plus ₹50,000 brought in on 1 October.',
             ['4,04,000 × 6% = 24,240', '50,000 × 6% = 3,000', f'Total = {num(24240 + 3000, 0)}']),
        'Capital brought in mid-year earns interest only for the months it was used.',
        f'50,000 × 6% × 6/12 = 1,500 → total <b>{R(ioc)}</b>.'))

    C.append(trap('t20-iod', T[4],
        work('Profit after interest on capital is ₹42,460; interest on drawings ₹1,650. Net profit?',
             [f'42,460 − 1,650 = {num(42460 - 1650, 0)}']),
        'Interest on drawings is an income for the business: ADD it.',
        f'42,460 + 1,650 = <b>{R(near(42460 + 1650, np4))}</b>.'))

    C.append(trap('t20-flat', T[6],
        work('Sohan\'s closing Statement of Affairs: business assets ₹2,85,000 + his flat ₹25,00,000; liabilities ₹88,000. Closing capital?',
             [f'Capital = 2,85,000 + 25,00,000 − 88,000 = {num(285000 + 2500000 - 88000, 0)}']),
        'The owner\'s personal assets are not business assets.',
        f'Exclude the flat: 2,85,000 − 88,000 = <b>{R(s_cap)}</b>.'))

    C.append(trap('t20-heading', T[5],
        work('Heading for Kiran\'s closing statement from incomplete records.',
             ['It lists assets and liabilities on a date', 'Heading: "Balance Sheet of Kiran as at 31st March, 2027"']),
        'From incomplete records the statement is a Statement of Affairs, not a Balance Sheet.',
        '"<b>Statement of Affairs</b> of Kiran as at 31st March, 2027", with "Capital (balancing figure)".'))

    return C
