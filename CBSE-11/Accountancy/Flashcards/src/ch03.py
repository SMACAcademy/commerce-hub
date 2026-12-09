"""Ch 3 Theory Base of Accounting, Accounting Standards and Ind AS (with GST characteristics): revision cards. A theory chapter:
every concept, list item, date, rule and MCQ / A–R answer is tied to the verified Notes (Accountancy/src/frag/ch03_detail.html,
cheat sheet ch03_cheat.html) with h.cite(...). The few figures (land at cost, stock at the lower of cost or NRV, the ITC chain
and Priya's GST set-off) are computed here and tied to what the Notes print with h.near(...). Trap cards come from the Notes'
false A–R statements and their applications."""

CH = 3
TITLE = 'Theory Base of Accounting, Accounting Standards and Ind AS'
UNIT = '1'
TOPICS = [
    ('GAAP', '3-1-theory-base-and-gaap'),
    ('Concepts: entity to period', '3-2-the-basic-accounting-concepts'),
    ('Concepts: cost to matching', '5-cost-concept-historical-cost'),
    ('Concepts: disclosure to objectivity', '9-full-disclosure-concept'),
    ('Identify the concept', '3-3-identify-the-concept-the-most-asked-question'),
    ('Systems of accounting', '3-4-systems-of-accounting'),
    ('Accounting Standards', '3-6-accounting-standards-as'),
    ('IFRS and Ind AS', '3-7-ifrs-and-indian-accounting-standards-ind-as'),
    ('GST: meaning and types', 'types-components-of-gst-dual-gst-model'),
    ('GST: features, advantages and ITC', 'characteristics-features-of-gst'),
]

GAPS = {
    'c03-gaap': '<b>feasible</b>',
    'c03-as1': '<b>Accrual</b>',
    'c03-prudence': '<b>lower</b>',
    'c03-dual': 'A = L + C',
    'c03-asb': '<b>21 April 1977</b>',
    'c03-roadmap': '<b>₹500 crore</b>',
    'c03-setoff': 'never <b>CGST ↔ SGST</b>',
    'c03-types': '<b>IGST</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tbl(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work, near = h.card, h.ex, h.trap, h.work, h.near
    N, K = 'ch03_detail', 'ch03_cheat'
    cite = lambda *p: h.cite(N, *p)
    r0 = lambda x: h.rs(x, 0)
    n0 = lambda x: h.num(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- GAAP ----------------
    cite('rules or guidelines adopted for recording and reporting of business transactions', 'in order to bring uniformity',
         'Man-made', 'Flexible', 'Generally accepted', 'relevant (useful), objective (free from personal bias, verifiable) and feasible (practicable without undue cost)',
         'What are the three qualities for a principle to be "generally accepted"? Relevance, objectivity, feasibility.',
         'Need for GAAP: uniformity in recording; comparability between firms and years; reliability of statements; reduces scope for manipulation; helps auditors and regulators')
    C.append(card('c03-gaap', T[0],
        'What is <b>GAAP</b>? State its features and when a principle becomes "generally accepted".',
        '<div class="lt"><b>GAAP</b> = rules or guidelines for recording and reporting business transactions, to bring <b>uniformity</b> to financial statements.</div>' +
        ul('<b>Man-made</b>: developed from experience, so they change with time', '<b>Flexible</b>: modified when conditions, laws or needs change',
           '<b>Generally accepted</b>: because they are relevant, objective and <b>feasible</b>'),
        ex('Self-test: What are the three qualities for a principle to be "generally accepted"?',
           ['Useful to users → relevance', 'Free from bias, verifiable → objectivity', 'Practicable without undue cost → feasibility'],
           'Relevance, objectivity, feasibility'),
        note='Need: uniformity, comparability, reliability, less manipulation, help to auditors and regulators.'))

    # ---------------- Concepts: list + entity, money, going concern, period ----------------
    concepts = ['Entity', 'Money measurement', 'Going concern', 'Accounting period', 'Cost', 'Dual aspect', 'Revenue recognition',
                'Matching', 'Full disclosure', 'Consistency', 'Prudence', 'Materiality', 'Verifiability &amp; objectivity']
    cite('Every Merchant Goes Around Counting Double Rupees, Matching Full Cash Profits, Mostly Verified',
         'Who (entity) · What (money) · When (period, going concern)')
    C.append(card('c03-list', T[1],
        'Name the <b>13 basic accounting concepts</b> in the CBSE order.',
        ' · '.join(f'<b>{c}</b>' for c in concepts) +
        mn('"Every Merchant Goes Around Counting Double Rupees, Matching Full Cash Profits, Mostly Verified"'),
        ex('In an "explain any three concepts" question, how do you earn full marks?',
           ['Quote the concept\'s exact name (e.g. "Prudence (Conservatism) Concept")', 'One line of meaning', 'One example of its effect'],
           'Exact name + meaning + example for each'),
        note='Group them: who (entity) · what (money) · when (period, going concern) · how much (cost, materiality, prudence) · how (the rest).'))

    cite('capital brought in by the owner is treated as a liability of the business', 'interest on capital is an expense of the business',
         'personal use of business cash/goods is recorded as drawings', 'Mr. Ravi, owner, pays his home electricity bill of ₹4,000 out of business cash',
         'Recorded as Drawings (not electricity expense) — business entity concept', 'Capital is treated as a liability because of', 'Ans (b)')
    C.append(card('c03-entity', T[1],
        'State the <b>business entity concept</b> and its effects.',
        '<div class="lt">The business is a <b>separate entity</b> from its owner; accounts are kept from the business\'s point of view.</div>' +
        ul('Owner\'s capital = a <b>liability</b> of the business', 'Interest on capital = an expense of the business',
           'Owner\'s personal transactions are not recorded', 'Personal use of business cash or goods = <b>drawings</b>'),
        ex('Mr Ravi, the owner, pays his home electricity bill of ₹4,000 out of business cash. How is it recorded, and which concept applies?',
           ['The bill is for his home, not the business', 'Business cash used for a personal purpose'],
           'Drawings (not electricity expense): business entity concept'),
        trap='Capital is a liability because of the business entity concept, not dual aspect.'))

    cite('Only those transactions and events that can be measured in terms of money are recorded', 'one common unit',
         'it assumes the value of money is stable and ignores inflation', 'A business records 50 chairs, 2 trucks and 500 kg rice as one rupee total')
    C.append(card('c03-money', T[1],
        'State the <b>money measurement concept</b>. What is its limitation?',
        ul('Only events <b>measurable in money</b> are recorded: staff quality, a strike, the MD\'s health are not',
           'All items are recorded in <b>one common unit</b> (₹)',
           '<b>Limitation</b>: assumes the value of money is stable; ignores inflation'),
        ex('A business records 50 chairs, 2 trucks and 500 kg rice as one rupee total. Which concept?',
           ['Different things in different units', 'Expressed as one rupee figure'],
           'Money measurement concept')))

    cite('will continue to operate for a long (indefinite/foreseeable) period', 'fixed assets are shown at cost less depreciation', 'not at their realisable (sale) value',
         'prepaid expenses are shown as assets', 'liabilities are classified as current and non-current',
         'A: Fixed assets are shown at cost less depreciation and not at realisable value. R: The business is assumed to continue for a long time. Ans (a)')
    C.append(card('c03-going', T[1],
        'State the <b>going concern concept</b> and its effects.',
        '<div class="lt">The business is assumed to <b>continue</b> for a long (foreseeable) period, with no need to close down.</div>' +
        ul('Fixed assets at <b>cost less depreciation</b>, not realisable value', 'Cost of fixed assets spread over their life (depreciation)',
           'Prepaid expenses shown as assets', 'Liabilities split into current and non-current'),
        ex('A: Fixed assets are shown at cost less depreciation and not at realisable value. R: The business is assumed to continue for a long time. ' + AR,
           ['A is true', 'R is the going concern assumption and explains A: the assets will be used, not sold'],
           '(a)'),
        note='If the business is going to close, assets are shown at realisable values.'))

    cite('usually 12 months', '1 April to 31 March', 'Profit or loss is calculated every 12 months (1 April – 31 March)', 'Accounting Period',
         'quarterly results')
    C.append(card('c03-period', T[1],
        'State the <b>accounting period concept</b>. Why is it needed?',
        '<div class="lt">The life of the business is divided into smaller periods, usually <b>12 months</b> (in India 1 April – 31 March), to measure profit and position regularly.</div>' +
        ul('Timely information', 'Comparison between periods', 'Payment of taxes and dividends', 'Listed companies also publish quarterly results'),
        ex('Profit or loss is calculated every 12 months (1 April – 31 March). Which concept?',
           ['Life of the business cut into equal periods', 'Results measured at the end of each'],
           'Accounting period concept')))

    # ---------------- Concepts: cost, dual aspect, revenue recognition, matching ----------------
    land, reg, mv = 5000000, 300000, 8000000
    cost = near(land + reg, 5300000); rise = near(mv - cost, 2700000)
    cite('at the price paid to acquire it (including all costs to bring it to working condition — freight, installation, registration)',
         'Market value changes are ignored', 'Land bought for ₹50,00,000 plus registration ₹3,00,000; its market value today is ₹80,00,000',
         'Shown in books at ₹53,00,000 (cost)', 'The ₹27 lakh rise is ignored', 'Cost concept is closely linked with going concern')
    C.append(card('c03-cost', T[2],
        'State the <b>cost concept</b>. Give its merit and limitation.',
        '<div class="lt">An asset is recorded at the <b>price paid</b> to acquire it, including freight, installation, registration; later as cost less depreciation. Market value changes are ignored.</div>' +
        ul('<b>Merit</b>: objective and verifiable (backed by vouchers)', '<b>Limitation</b>: Balance Sheet does not show current market value'),
        ex(f'Land bought for {r0(land)} plus registration {r0(reg)}; its market value today is {r0(mv)}. At what value is it shown, and which concept?',
           [f'Cost = {n0(land)} + {n0(reg)} = {r0(cost)} (registration is part of cost)', f'The rise of {r0(rise)} to market value is ignored'],
           f'{r0(cost)}: cost concept'),
        note='Cost concept is closely linked with going concern.'))

    cite('Every transaction has two aspects — a debit and a credit of equal amount', 'basis of the double-entry system',
         'Assets = Liabilities + Capital', 'The concept that ensures the accounting equation always balances', 'Ans (b)')
    C.append(card('c03-dual', T[2],
        'State the <b>dual aspect concept</b>.',
        '<div class="lt">Every transaction has <b>two aspects</b>, a debit and a credit of equal amount. It is the basis of double entry and of the accounting equation.</div>'
        '<div class="lt" style="margin-top:6px">Assets = Liabilities + Capital &nbsp;(A = L + C)</div>',
        ex('The concept that ensures the accounting equation always balances is (a) matching (b) dual aspect (c) cost (d) realisation.',
           ['Each transaction changes two items by equal amounts', 'So both sides of A = L + C move together'],
           '(b) dual aspect'),
        note='Machinery bought for cash: machinery up, cash down, by the same amount.'))

    cite('Revenue is recognised (recorded) in the period in which it is earned', 'not when cash is received',
         'Mere receipt of an order is not revenue', 'Mehta & Co. received an order on 25 March 2027 for goods worth ₹5,00,000 to be delivered on 10 April 2027',
         'sale occurs on delivery (2027-28)', 'an advance from customer — a current liability on 31 March 2027')
    C.append(card('c03-revrec', T[2],
        'State the <b>revenue recognition (realisation) concept</b>.',
        '<div class="lt">Revenue is recorded in the period in which it is <b>earned</b> (goods transferred, service rendered), <b>not</b> when cash is received.</div>' +
        ul('Credit sales = revenue of the year of sale', 'Commission earned but not received = this year\'s income',
           'Rent received in advance = not this year\'s income', 'A mere order is not revenue'),
        ex('Case: Mehta &amp; Co. received an order on 25 March 2027 for goods of ₹5,00,000 to be delivered on 10 April 2027, with an advance of ₹1,00,000. The accountant booked ₹5,00,000 as sales of 2026-27. Is he right? How is the advance treated?',
           ['No sale until delivery: 10 April 2027 falls in 2027-28', 'Concept: revenue recognition',
            'The advance is owed back as goods: a current liability on 31 March 2027'],
           'No: sale of 2027-28; the ₹1,00,000 advance is a current liability')))

    cite('Expenses incurred in an accounting period should be matched with the revenues recognised in that period',
         'outstanding expenses are added, prepaid expenses deducted, closing stock carried forward, depreciation charged',
         'Salary for March 2027 ₹30,000 will be paid on 5 April 2027', 'Shown as an expense of 2026-27 (outstanding salary) — matching concept')
    C.append(card('c03-matching', T[2],
        'State the <b>matching concept</b> and its effects.',
        '<div class="lt">Expenses of a period are <b>matched</b> with the revenues of that period: first revenue is recognised, then all costs of earning it are charged, paid or not.</div>' +
        ul('Outstanding expenses <b>added</b>', 'Prepaid expenses <b>deducted</b>', 'Closing stock carried forward', 'Depreciation charged'),
        ex('Salary for March 2027 ₹30,000 will be paid on 5 April 2027. In which year is it an expense, and which concept?',
           ['March salary helped earn March revenue', 'Paid later, but incurred in 2026-27'],
           'Expense of 2026-27 (outstanding salary): matching concept (and accrual)')))

    # ---------------- Concepts: disclosure, consistency, prudence, materiality, objectivity ----------------
    cite('fully, fairly and adequately disclosed in the financial statements and notes to accounts', 'contingent liabilities, market value of investments',
         'Schedule III of the Companies Act 2013', 'Market value of investments and contingent liabilities are given as notes to accounts', 'Full Disclosure')
    C.append(card('c03-disclosure', T[3],
        'State the <b>full disclosure concept</b>.',
        '<div class="lt">All <b>material</b> and relevant facts must be fully, fairly and adequately disclosed in the statements and <b>notes to accounts</b>.</div>' +
        ul('Contingent liabilities', 'Market value of investments', 'Methods of depreciation and stock valuation', 'Events after the balance-sheet date'),
        ex('Market value of investments and contingent liabilities are given as notes to accounts. Which concept?',
           ['Facts not in the totals but important to users', 'Given in notes'],
           'Full disclosure concept'),
        note='Companies follow Schedule III of the Companies Act 2013, SEBI rules and AS / Ind AS for disclosure.'))

    cite('The same accounting policies and methods should be followed year after year', 'its effect must be disclosed',
         'Consistency does not mean the policy can never change',
         'A: The consistency concept prohibits any change in accounting policy. R: Consistency helps in comparing results of different years. Ans (d)')
    C.append(card('c03-consistency', T[3],
        'State the <b>consistency concept</b>. Can a method ever be changed?',
        '<div class="lt">The <b>same</b> accounting policies and methods are followed year after year, so results are comparable (intra-firm).</div>' +
        ul('E.g. keep using SLM depreciation or FIFO stock', 'A change is allowed if <b>law or an AS</b> requires it, or it gives a more appropriate presentation',
           'The effect of the change must be <b>disclosed</b>'),
        ex('A: The consistency concept prohibits any change in accounting policy. R: Consistency helps in comparing results of different years. ' + AR,
           ['A is false: change is allowed, with disclosure', 'R is true'],
           '(d)')))

    sc, snrv, snrv2 = 120000, 105000, 140000
    s1 = near(min(sc, snrv), 105000); s2 = near(min(sc, snrv2), 120000)
    cite('Anticipate no profit, but provide for all possible losses', 'provision for doubtful debts', 'provision for discount on debtors',
         'excessive conservatism creates secret reserves and understates profit',
         'Closing stock cost ₹1,20,000; market (net realisable) value ₹1,05,000', 'What if the NRV were ₹1,40,000?',
         'Stock shown at ₹1,05,000 (lower)', 'it would still be shown at cost ₹1,20,000',
         '"Anticipate no profit but provide for all possible losses" is', 'Ans (c)')
    C.append(card('c03-prudence', T[3],
        'State the <b>prudence (conservatism) concept</b>. Give examples.',
        '<div class="lt">"Anticipate no profit, but provide for all possible losses."</div>' +
        ul('Closing stock at cost or NRV, whichever is <b>lower</b>', 'Provision for doubtful debts', 'Provision for discount on debtors',
           'Expected profit on a pending order not recorded'),
        ex(f'Closing stock cost {r0(sc)}; net realisable value {r0(snrv)}. At what value is it shown? What if NRV were {r0(snrv2)}?',
           [f'Lower of {n0(sc)} and {n0(snrv)} = {r0(s1)} (the loss is provided for)', f'Lower of {n0(sc)} and {n0(snrv2)} = {r0(s2)} (the gain is not anticipated)'],
           f'{r0(s1)}; with NRV {r0(snrv2)} still {r0(s2)} at cost: prudence'),
        trap='Excessive conservatism creates secret reserves and understates profit: not acceptable.'))

    cite('An item is material if its knowledge would influence the decision of an informed user', 'a stapler (₹150)',
         'rounded off to lakhs/crores', 'A theft by an employee may be material by nature even if small in amount',
         'A: A stapler is treated as an expense though it lasts for years. R: Its amount is immaterial. Ans (a)')
    C.append(card('c03-materiality', T[3],
        'State the <b>materiality concept</b>.',
        '<div class="lt">Focus on <b>material</b> (significant) facts: an item is material if knowing it would influence an informed user\'s decision.</div>' +
        ul('Depends on the <b>amount</b>, the <b>nature</b> of the item and the size of the business', 'A stapler (₹150) is charged as an expense',
           'Big companies round figures to lakhs or crores', 'A small theft by an employee can be material by nature'),
        ex('A: A stapler is treated as an expense though it lasts for years. R: Its amount is immaterial. ' + AR,
           ['A is true', 'R is true and explains A: too small to treat as a fixed asset'],
           '(a)')))

    cite('free from the personal bias of the accountant', 'verifiable with documentary evidence',
         'Machinery bought for ₹2,00,000 is recorded at that invoice price, not at the owner\'s estimate of ₹2,50,000', 'Objectivity / Cost')
    C.append(card('c03-objectivity', T[3],
        'State the <b>objectivity (verifiability) concept</b>.',
        '<div class="lt">Transactions are recorded <b>free from personal bias</b> and must be <b>verifiable</b> with documentary evidence (invoices, cash memos, receipts, contracts).</div>' +
        ul('Makes information reliable and auditable'),
        ex('Machinery bought for ₹2,00,000 is recorded at that invoice price, not at the owner\'s estimate of ₹2,50,000. Which concept?',
           ['The invoice can be checked by anyone', 'The owner\'s estimate is personal opinion'],
           'Objectivity (verifiability), along with cost')))

    cite('Three assumptions are taken as followed unless stated otherwise', '(1) Going concern, (2) Consistency, (3) Accrual',
         '"G-C-A" — Good Clean Accounts', 'Fundamental accounting assumptions as per AS 1 are', 'Ans (a)')
    C.append(card('c03-as1', T[3],
        'What are the <b>fundamental accounting assumptions</b> under AS 1?',
        '<b>Going concern</b> · <b>Consistency</b> · <b>Accrual</b>'
        '<div class="lt" style="margin-top:6px">Taken as followed unless stated; if one is not followed, the fact must be <b>disclosed</b>.</div>' +
        mn('G-C-A: "Good Clean Accounts"'),
        ex('Fundamental accounting assumptions as per AS 1 are (a) going concern, consistency, accrual (b) cost, matching, prudence (c) entity, money, period (d) materiality, disclosure, prudence.',
           ['AS 1 = Disclosure of Accounting Policies', 'Its three assumptions: G-C-A'],
           '(a)')))

    # ---------------- Identify the concept ----------------
    h.cite(K, 'Capital = liability; drawings; owner\'s personal items not recorded', 'Strike/staff quality not recorded; one unit ₹',
           'Assets at cost − dep.; prepaid as asset', '12 months, 1 Apr–31 Mar', 'Asset at purchase price, not market value', 'Dr = Cr; A = L + C',
           'Revenue when earned (sale/service), not on receipt')
    C.append(card('c03-cues1', T[4],
        'Identify the concept from the cue (1): capital as liability · strike not recorded · assets at cost − depreciation · 1 April–31 March · asset at purchase price · Dr = Cr · revenue when earned.',
        tbl(['Cue', 'Concept'],
            [('Capital = liability; drawings', 'Business entity'), ('Strike, staff quality not recorded', 'Money measurement'),
             ('Assets at cost − dep.; prepaid as asset', 'Going concern'), ('12 months, 1 Apr – 31 Mar', 'Accounting period'),
             ('Purchase price, not market value', 'Cost'), ('Dr = Cr; A = L + C', 'Dual aspect'), ('Revenue when earned, not received', 'Revenue recognition')]),
        ex('Resignation of the sales manager is not recorded in the books. Which concept?',
           ['A resignation has no money value', 'Only money-measurable events are recorded'],
           'Money measurement'),
        note='Always write the concept\'s full name.'))
    cite('Resignation of the sales manager is not recorded in the books')

    h.cite(K, 'Outstanding/prepaid exp., depreciation, closing stock', 'Notes to accounts, contingent liabilities', 'Same method yearly; change only with disclosure',
           'Stock at lower of cost/NRV; provision for doubtful debts', 'Stapler as expense; rounding off', 'Supported by vouchers; free from bias')
    cite('A calculator costing ₹400 is treated as an expense, not a fixed asset', 'Materiality')
    C.append(card('c03-cues2', T[4],
        'Identify the concept from the cue (2): outstanding wages charged · notes to accounts · same method yearly · stock at lower of cost/NRV · stapler as expense · vouchers.',
        tbl(['Cue', 'Concept'],
            [('Outstanding / prepaid, depreciation', 'Matching'), ('Notes, contingent liabilities', 'Full disclosure'),
             ('Same method every year', 'Consistency'), ('Lower of cost / NRV; provisions', 'Prudence'),
             ('Stapler as expense; rounding off', 'Materiality'), ('Backed by vouchers, no bias', 'Verifiability &amp; objectivity')]),
        ex('A calculator costing ₹400 is treated as an expense, not a fixed asset. Which concept?',
           ['It lasts for years, so in theory it is a fixed asset', 'But the amount is too small to matter'],
           'Materiality')))

    stk_c, stk_m = 240000, 210000
    stk = near(min(stk_c, stk_m), 210000)
    cite('Sanjay owns "Sanjay Hardware" in Pune', 'son\'s school fees', 'Stock costing ₹2,40,000 had a market value of ₹2,10,000',
         'changed his depreciation method every year', 'A ₹250 punching machine was debited to P&L A/c',
         'Prudence/conservatism — stock at ₹2,10,000', 'Consistency violated')
    C.append(card('c03-case', T[4],
        'Case drill: how do you answer a 4-mark "identify the concept followed / violated" case?',
        ul('Read each line; find the <b>cue</b> (personal use, lower value, method change, small amount …)', 'Write the concept\'s <b>full name</b>',
           'Say <b>followed</b> or <b>violated</b>, and the correct treatment'),
        ex(f'Sanjay Hardware: (i) business cash ₹12,000 paid for his son\'s school fees; (ii) stock costing {r0(stk_c)} has market value {r0(stk_m)}; '
           '(iii) depreciation method changed every year to show higher profit; (iv) a ₹250 punching machine debited to P&amp;L A/c. Identify the concepts.',
           ['(i) personal use → business entity: drawings', f'(ii) lower of cost and market → prudence: stock at {r0(stk)}',
            '(iii) changing methods for profit → consistency violated', '(iv) small item expensed → materiality'],
           f'(i) entity (ii) prudence, {r0(stk)} (iii) consistency violated (iv) materiality')))

    # ---------------- Systems of accounting ----------------
    cite('Both aspects of every transaction', 'Usually one aspect; some transactions not recorded at all', 'Personal, real and nominal',
         'Mostly personal accounts and cash book', 'Can be prepared', 'Cannot be prepared', 'Estimated by statement of affairs',
         'Small sole traders', 'Under which system can a trial balance NOT be prepared?', 'Ans (b)', 'Companies Act 2013 (Sec. 128)')
    C.append(card('c03-systems', T[5],
        'Distinguish between the <b>double entry</b> and <b>single entry</b> systems.',
        tbl(['Basis', 'Double entry', 'Single entry'],
            [('Recording', 'Both aspects', 'Usually one aspect'), ('Accounts', 'Personal, real, nominal', 'Personal + cash book'),
             ('Trial balance', 'Can be prepared', 'Cannot'), ('Profit', 'Accurate (P&amp;L A/c)', 'Estimated (statement of affairs)'),
             ('Legal', 'Accepted', 'Not for companies'), ('Suits', 'All', 'Small sole traders')]),
        ex('Under which system can a trial balance NOT be prepared? (a) double entry (b) single entry (c) accrual basis (d) mercantile.',
           ['A trial balance needs both aspects in all accounts', 'Single entry keeps mostly personal accounts and cash'],
           '(b) single entry'),
        note='Companies must keep books on the accrual basis and double entry system (Companies Act 2013, Sec. 128).'))

    cite('Cash basis — only when cash is received/paid', 'Accrual basis — when earned/incurred, whether cash is received/paid or not',
         'errors of principle/compensating errors not revealed by TB')
    C.append(card('c03-double', T[5],
        'State the features, advantages and one limitation of the <b>double entry system</b>.',
        ul('<b>Features</b>: two aspects; equal debit and credit; accuracy checked by trial balance; personal, real and nominal accounts',
           '<b>Advantages</b>: complete record; profit and financial position known; detects fraud; accepted by tax authorities and courts',
           '<b>Limitation</b>: costly; errors of principle and compensating errors are not revealed by the trial balance',
           'Companies must use double entry on the <b>accrual basis</b> (Sec 128)'),
        ex('Basis of accounting: when are revenue and expenses recorded under the cash basis and the accrual basis?',
           ['Cash basis: only when cash is received or paid', 'Accrual basis: when earned or incurred, paid or not'],
           'Cash: on receipt / payment · Accrual: when earned / incurred')))

    # ---------------- Accounting Standards ----------------
    cite('written policy documents', 'recognition, measurement, treatment, presentation and disclosure', 'constituted on 21 April 1977',
         'Uniformity', 'Comparability', 'Reliability and credibility', 'Additional disclosures', 'Help auditors', 'Ease of preparation',
         'The Accounting Standards Board of ICAI was set up in', 'Ans (b)')
    C.append(card('c03-asb', T[6],
        'What are <b>Accounting Standards</b>? Who makes them in India, and why are they needed?',
        '<div class="lt"><b>AS</b> = written policy documents on the <b>recognition, measurement, treatment, presentation and disclosure</b> of transactions; made by the ASB of ICAI, set up on <b>21 April 1977</b>.</div>' +
        ul('<b>Uniformity</b> of policies', '<b>Comparability</b> (inter- and intra-firm)', '<b>Reliability</b>: less window dressing',
           'Additional <b>disclosures</b>', 'Help <b>auditors</b>', '<b>Ease</b> of preparation'),
        ex('The Accounting Standards Board of ICAI was set up in (a) 1949 (b) 1977 (c) 2015 (d) 2017.',
           ['ASB of ICAI: 21 April 1977'], '(b) 1977'),
        note='Limitations: choice between alternatives is hard; rigid; cannot override the law; costly for small entities.'))

    cite('Section 133 of the Companies Act 2013', 'National Financial Reporting Authority (NFRA)', 'Companies (Accounting Standards) Rules, 2021',
         'small and medium entities (MSMEs) get exemptions/relaxations', 'If a law conflicts with an AS, the law prevails',
         'A: Accounting Standards bring uniformity in accounting practices. R: Accounting Standards override the provisions of law. Ans (c)',
         'Exposure draft for public comments')
    C.append(card('c03-as-apply', T[6],
        'How do Accounting Standards apply in India (companies and others)?',
        ul('<b>Companies</b>: Sec 133, Companies Act 2013; Central Govt prescribes on ICAI\'s recommendation, with <b>NFRA</b>; Companies (AS) Rules, 2021',
           '<b>Non-corporates</b>: follow ICAI\'s AS; MSMEs get relaxations', 'Mandatory once applicable; auditors report non-compliance',
           'If a law conflicts with an AS, the <b>law prevails</b>'),
        ex('A: Accounting Standards bring uniformity in accounting practices. R: Accounting Standards override the provisions of law. ' + AR,
           ['A is true', 'R is false: the law prevails over an AS'],
           '(c)'),
        note='Making an AS: identify area → study group → preliminary draft → exposure draft (public comments) → ICAI Council → issued / notified.'))

    cite('Disclosure of Accounting Policies', 'Valuation of Inventories', 'Revenue Recognition', 'Property, Plant and Equipment',
         'Provisions, Contingent Liabilities and Contingent Assets', 'Valuation of stock at lower of cost or NRV is prescribed by', 'Ans (b)',
         'AS 6 (Depreciation) merged into AS 10')
    C.append(card('c03-as-list', T[6],
        'Which Accounting Standards link to your syllabus? Give number and title.',
        ul('<b>AS 1</b>: Disclosure of Accounting Policies (going concern, consistency, accrual)', '<b>AS 2</b>: Valuation of Inventories (lower of cost or NRV)',
           '<b>AS 9</b>: Revenue Recognition', '<b>AS 10</b>: Property, Plant and Equipment (cost, depreciation)', '<b>AS 29</b>: Provisions, Contingent Liabilities and Contingent Assets'),
        ex('Valuation of stock at lower of cost or NRV is prescribed by (a) AS 1 (b) AS 2 (c) AS 9 (d) AS 10.',
           ['Stock = inventories', 'AS 2 = Valuation of Inventories'], '(b) AS 2'),
        note='AS 6 (depreciation) is merged into AS 10; AS 8 into AS 26.'))

    # ---------------- IFRS and Ind AS ----------------
    cite('International Accounting Standards Board (IASB)', 'converged with IFRS', 'carve-outs', 'Ministry of Corporate Affairs (MCA)',
         'Companies (Indian Accounting Standards) Rules, 2015', 'Ind AS are converged with', 'Ans (b)',
         'Who notifies Ind AS? Under which rules? MCA, Central Government — Companies (Ind AS) Rules, 2015.')
    C.append(card('c03-indas', T[7],
        'What are <b>IFRS</b> and <b>Ind AS</b>? Why did India converge?',
        ul('<b>IFRS</b>: principle-based global standards issued by the IASB, London', '<b>Ind AS</b>: Indian standards <b>converged with IFRS</b> (with a few carve-outs); notified by MCA under the Companies (Ind AS) Rules, 2015',
           '<b>Why converge</b>: globalisation, raising funds abroad, foreign investors, comparability with global peers, one set of statements, transparency'),
        ex('Ind AS are converged with (a) US GAAP (b) IFRS (c) ICDS (d) AS.',
           ['Ind AS = IFRS adapted to Indian conditions'], '(b) IFRS')))

    cite('Phase I — 1 April 2016', 'net worth ≥ ₹500 crore', 'Phase II — 1 April 2017', 'unlisted companies with net worth ≥ ₹250 crore',
         'cannot switch back to AS', 'implementation deferred', 'Ind AS became mandatory in Phase I for companies with net worth of', 'Ans (b)')
    C.append(card('c03-roadmap', T[7],
        'Give the <b>Ind AS roadmap</b>: who follows it from when?',
        tbl(['Phase', 'Companies covered'],
            [('Voluntary', 'Any company; no switching back'), ('Phase I, 1-4-2016', 'Net worth ≥ <b>₹500 crore</b>'),
             ('Phase II, 1-4-2017', 'All listed; unlisted ≥ ₹250 crore'), ('NBFCs', '2018-19 / 2019-20'),
             ('Banks, insurers', 'Deferred'), ('Others', 'Continue with AS')]),
        ex('Ind AS became mandatory in Phase I for companies with net worth of (a) ₹250 crore or more (b) ₹500 crore or more (c) ₹100 crore or more (d) all listed companies.',
           ['Phase I (1 April 2016): ₹500 crore and above', 'Phase II added listed + unlisted ≥ ₹250 crore'],
           '(b) ₹500 crore or more')))

    cite('Indian practices; partly rule-based', 'Converged with IFRS; principle-based', 'Mainly historical cost', 'Wider use of fair value',
         'Listed company A Ltd. (net worth ₹180 crore)', 'B Pvt Ltd. (net worth ₹90 crore)', 'must follow Ind AS (Phase II)')
    C.append(card('c03-as-indas', T[7],
        'Distinguish <b>AS</b> (Indian GAAP) from <b>Ind AS</b>.',
        tbl(['Basis', 'AS', 'Ind AS'],
            [('Base', 'Indian; partly rule-based', 'IFRS; principle-based'), ('Applies to', 'Smaller, non-corporate', 'Listed, large'),
             ('Valuation', 'Mainly historical cost', 'More fair value'), ('Rules', 'Companies (AS) 2021', 'Companies (Ind AS) 2015')]),
        ex('Case: listed A Ltd. (net worth ₹180 crore) and unlisted B Pvt Ltd. (net worth ₹90 crore). Which standards must each follow? A Ltd. wants to compare with a German rival.',
           ['A Ltd. is listed → Ind AS (Phase II), whatever its net worth', 'Ind AS is IFRS-converged → easy comparison with the German company',
            'B Pvt Ltd.: unlisted, below ₹250 crore → AS (unless it adopts Ind AS voluntarily)'],
           'A Ltd.: Ind AS · B Pvt Ltd.: AS (Companies (AS) Rules 2021)')))

    # ---------------- GST: meaning and types ----------------
    cite('comprehensive, multi-stage, destination-based indirect tax', 'from 1 July 2017', '101st Constitutional Amendment Act, 2016',
         '"One Nation, One Tax"', 'chaired by the Union Finance Minister', 'central excise duty, service tax', 'state VAT',
         'GST was introduced in India on', 'Ans (b)')
    C.append(card('c03-gst', T[8],
        'What is <b>GST</b>? When and how was it introduced?',
        '<div class="lt"><b>GST</b> = a comprehensive, multi-stage, destination-based indirect tax on every value addition on the supply of goods and services.</div>' +
        ul('From <b>1 July 2017</b>, by the 101st Constitutional Amendment Act, 2016: "One Nation, One Tax"',
           'Replaced central excise, service tax, VAT, CST, entry tax, octroi and more',
           '<b>GST Council</b> (chaired by the Union Finance Minister) recommends rates and rules'),
        ex('GST was introduced in India on (a) 1 April 2017 (b) 1 July 2017 (c) 1 July 2016 (d) 22 September 2025.',
           ['GST started mid-year, on 1 July 2017', '22 Sep 2025 is when the rates were rationalised'],
           '(b) 1 July 2017')))

    cite('Intra-state supply (seller and buyer in the same state) — CGST + SGST in equal halves', 'Intra-UT supply — CGST + UTGST',
         'Inter-state supply (different states), imports and exports — full rate as IGST', 'On a sale from Delhi to Mumbai, the tax charged is', 'Ans (b)',
         'Name the taxes levied on an intra-UT supply in Chandigarh. CGST + UTGST.')
    C.append(card('c03-types', T[8],
        'Which GST is charged on an intra-state, an intra-UT and an inter-state supply?',
        tbl(['Supply', 'Tax'],
            [('Intra-state (same state)', 'CGST + SGST, equal halves'), ('Intra-UT (e.g. Chandigarh)', 'CGST + UTGST'),
             ('Inter-state, imports', 'Full rate as <b>IGST</b>')]),
        ex('On a sale from Delhi to Mumbai, the tax charged is (a) CGST + SGST (b) IGST (c) UTGST (d) CGST only.',
           ['Delhi and Mumbai (Maharashtra) are different states', 'Inter-state supply → IGST'],
           '(b) IGST'),
        fig=h.fig(N, 0, 'Intra-state vs inter-state')))

    # ---------------- GST: features, advantages, ITC ----------------
    cite('Comprehensive indirect tax', 'Destination-based consumption tax', 'Levied on supply', 'Multi-stage tax on value addition', 'Dual GST',
         'Input Tax Credit (ITC)', 'mainly 5% and 18% (from 22 Sep 2025), 40% on luxury/sin goods', '15-digit PAN-based', 'Composition scheme',
         'GST is a', '(c) destination-based consumption tax')
    C.append(card('c03-gst-feat', T[9],
        'State the <b>characteristics</b> of GST.',
        ul('<b>Comprehensive</b>: one tax for many', '<b>Destination-based</b> consumption tax', 'Levied on <b>supply</b>', '<b>Multi-stage</b>, on value addition',
           '<b>Dual</b>: Centre + State together', '<b>Input tax credit</b>', '<b>Uniform rates</b>: mainly 5% and 18% (40% luxury / sin)',
           '<b>GSTIN</b>: 15-digit, PAN-based', '<b>Online</b> (GSTN, e-way bill); threshold exemption; composition scheme'),
        ex('GST is a (a) direct tax (b) origin-based tax (c) destination-based consumption tax (d) single-stage tax.',
           ['Tax goes to the state where goods are consumed', 'It is indirect and multi-stage'],
           '(c) destination-based consumption tax'),
        note='Rates from 22 Sep 2025: mainly 5% and 18%; old papers use 12% and 28% with the same method.'))

    cite('Removes the cascading effect ("tax on tax")', 'common national market', 'Simpler tax structure', 'Lower prices for consumers',
         'Improved logistics', 'Transparency and less evasion', 'exports are zero-rated',
         'A: GST removes the cascading effect of taxes. R: Input tax credit is available at every stage of the supply chain. Ans (a)')
    C.append(card('c03-gst-adv', T[9],
        'State the <b>advantages</b> of GST.',
        ul('Removes <b>cascading</b> (tax on tax)', '<b>Common national market</b>', '<b>Simpler</b> tax structure', '<b>Lower prices</b>',
           'Better <b>logistics</b> (no check-posts)', '<b>Transparency</b>, less evasion', 'Boosts <b>exports</b> (zero-rated)', 'Online <b>compliance</b>; more revenue; relief to small firms'),
        ex('A: GST removes the cascading effect of taxes. R: Input tax credit is available at every stage of the supply chain. ' + AR,
           ['A is true', 'R is true and is the reason: ITC means tax is paid only on value added'],
           '(a)')))

    rate = 0.18
    vals = [100000, 120000, 150000]
    out = [near(v * rate, p) for v, p in zip(vals, (18000, 21600, 27000))]
    itc = [0] + out[:-1]
    net = [near(o - i, p) for o, i, p in zip(out, itc, (18000, 3600, 5400))]
    tot = near(sum(net), 27000)
    assert tot == near(vals[-1] * rate, 27000)
    cite('A manufacturer sells goods to a wholesaler for ₹1,00,000; the wholesaler sells them to a retailer for ₹1,20,000; the retailer sells to a consumer for ₹1,50,000',
         'Total tax collected = ₹27,000 = 18% of the final price ₹1,50,000')
    names = ['Manufacturer', 'Wholesaler', 'Retailer']
    C.append(card('c03-itc', T[9],
        'How does <b>input tax credit</b> remove the cascading effect?',
        '<div class="lt">Each dealer pays <b>output GST − ITC</b> (tax already paid on purchases), i.e. tax only on his <b>value addition</b>. Total tax = rate × final price.</div>',
        ex('GST 18%, intra-state: manufacturer → wholesaler ₹1,00,000 → retailer ₹1,20,000 → consumer ₹1,50,000. Find GST paid at each stage.',
           [f'{nm}: {n0(o)} − {n0(i)} = {r0(nt)}' for nm, o, i, nt in zip(names, out, itc, net)] +
           [f'Total = {r0(tot)} = 18% × {n0(vals[-1])}'],
           f'{r0(net[0])} + {r0(net[1])} + {r0(net[2])} = {r0(tot)}'),
        note='Each stage\'s net tax is shared equally as CGST and SGST.'))

    pur, sal = 200000, 250000
    igst_in = near(pur * rate, 36000); cg = near(sal * 0.09, 22500); sg = near(sal * 0.09, 22500)
    cg_pay = max(cg - igst_in, 0); left = near(igst_in - min(igst_in, cg), 13500)
    sg_pay = near(sg - left, 9000)
    assert cg_pay == 0 and near(cg_pay + sg_pay, (sal - pur) * rate) == 9000
    cite('ITC set-off order: IGST credit → first IGST, then CGST/SGST; CGST credit → CGST, then IGST; SGST credit → SGST, then IGST',
         'CGST can never be set off against SGST', 'Priya, a trader in Coimbatore (TN), buys goods from Kochi (Kerala) for ₹2,00,000 and sells them in Salem (TN) for ₹2,50,000',
         'IGST 18% = ₹36,000', 'SGST payable ₹9,000', 'CGST credit can be used for payment of', '(b) CGST and IGST')
    C.append(card('c03-setoff', T[9],
        'State the <b>ITC set-off order</b> for IGST, CGST and SGST credit.',
        ul('<b>IGST</b> credit → IGST first, then CGST / SGST', '<b>CGST</b> credit → CGST, then IGST', '<b>SGST</b> credit → SGST, then IGST',
           'never <b>CGST ↔ SGST</b>'),
        ex(f'Priya (Tamil Nadu) buys from Kerala for {r0(pur)} and sells in Tamil Nadu for {r0(sal)}; GST 18%. Find the net GST she pays.',
           [f'Purchase inter-state: IGST 18% = {r0(igst_in)} (ITC)', f'Sale intra-state: CGST {r0(cg)} + SGST {r0(sg)}',
            f'IGST credit against CGST {n0(cg)} → nil; balance {n0(left)} against SGST',
            f'SGST payable = {n0(sg)} − {n0(left)} = {r0(sg_pay)} = 18% × value added {n0(sal - pur)}'],
           f'Net GST {r0(sg_pay)}'),
        note='CGST credit can pay CGST and IGST only (MCQ answer b).'))

    # ---------------- 🪤 trap cards ----------------
    C.append(trap('t03-nrv', T[3],
        work(f'Closing stock cost {r0(sc)}; net realisable value {r0(snrv2)}. At what value is it shown?',
             ['Prudence: take the market value', f'NRV = {n0(snrv2)}', f'Answer: {r0(snrv2)}']),
        'Prudence takes the LOWER of cost and NRV: an expected gain is never anticipated.',
        f'Lower of {n0(sc)} and {n0(snrv2)} = <b>{r0(s2)}</b> (cost).'))

    cite('A: Closing stock is valued at cost or market price, whichever is lower. R: Accountants should anticipate all profits. Ans (c)')
    C.append(trap('t03-anticipate', T[3],
        work('A: Closing stock is valued at cost or market price, whichever is lower. R: Accountants should anticipate all profits. ' + AR,
             ['A is true', 'R is about profits, and stock gives profit', 'Answer: (a)']),
        'R is false: prudence says anticipate NO profit, but provide for all possible losses.',
        '<b>(c)</b>: A true, R false.'))

    C.append(trap('t03-order', T[2],
        work('An order for goods worth ₹5,00,000 was received on 25 March 2027; delivery on 10 April 2027. Record it in 2026-27?',
             ['The order is confirmed and an advance is received', 'So the sale is certain', 'Answer: sales of 2026-27 ₹5,00,000']),
        'An order is not revenue: revenue is recognised on delivery (when earned), so the sale belongs to 2027-28.',
        'No sale in 2026-27 (<b>revenue recognition</b>); the ₹1,00,000 advance is a <b>current liability</b>.'))

    C.append(trap('t03-consist', T[3],
        work('A firm changes its stock valuation method because the new AS requires it, and discloses the effect on profit. Is consistency violated?',
             ['Consistency means the same method every year', 'The method was changed', 'Answer: yes, violated']),
        'A change required by law or an AS, with its effect disclosed, is allowed: consistency does not mean "never change".',
        'Not violated: <b>consistency + full disclosure</b> are both followed.'))
    cite('A business has changed its stock valuation method and disclosed its effect on profit', 'Consistency + Full Disclosure')

    C.append(trap('t03-cgst', T[9],
        work('A dealer has CGST credit ₹5,000 left and SGST payable ₹5,000. How much SGST is paid in cash?',
             ['Credit ₹5,000 is available', 'Set it off against SGST', 'Answer: nil']),
        'CGST credit can never be used against SGST: it pays CGST, then IGST only.',
        'SGST payable in cash = <b>₹5,000</b>; the CGST credit is carried forward (or used for CGST / IGST).'))

    C.append(trap('t03-capital', T[1],
        work('Capital is treated as a liability of the business. Which concept?',
             ['Every transaction has two sides', 'Capital balances the assets', 'Answer: dual aspect']),
        'Capital is a liability because the business is separate from its owner: business entity concept.',
        '<b>Business entity concept</b> (MCQ answer b).'))

    return C
