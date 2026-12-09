"""Ch 1 Introduction to Accounting: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Accountancy/src/frag/ch01_detail.html, and the cheat sheet ch01_cheat.html) with h.cite(...): the build stops if a name, list
item, date or answer is not in the Notes. Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and self-test;
trap cards come from the Notes' Trap box and the false statements in its A–R items."""

CH = 1
TITLE = 'Introduction to Accounting'
UNIT = '1'
TOPICS = [
    ('Meaning and process', '1-2-meaning-and-definitions-of-accounting'),
    ('Book-keeping and accounting', '1-3-book-keeping-accounting-and-accountancy'),
    ('Objectives and branches', '1-5-objectives-of-accounting'),
    ('Users of accounting information', '1-7-users-of-accounting-information'),
    ('Role of accounting', '1-8-role-of-accounting'),
    ('Qualitative characteristics', '1-9-qualitative-characteristics-of-accounting-in'),
    ('Advantages and limitations', '1-11-limitations-of-accounting'),
]

GAPS = {
    'c01-def': '<b>1966</b>',
    'c01-process': '<b>Classifying</b> (ledger)',
    'c01-bk': '<b>Primary</b>',
    'c01-needs': '<b>short-term solvency</b>',
    'c01-qual': '<b>Relevance</b>',
    'c01-reli': '<b>verifiable</b>',
    'c01-lim': '<b>Historical</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work = h.card, h.ex, h.trap, h.work
    N, K = 'ch01_detail', 'ch01_cheat'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Meaning and process ----------------
    cite('AICPA definition (1941)', 'the art of recording, classifying and summarising in a significant manner and in terms of money',
         'American Accounting Association (1966)', 'The process of identifying, measuring and communicating economic information',
         'identifying, measuring, recording and communicating', 'The AICPA definition of accounting was given in', 'Ans (a)',
         'Art as well as science', 'a social (not exact) science because rules are man-made')
    C.append(card('c01-def', T[0],
        'Define <b>accounting</b>. Who gave the two classic definitions, and when?',
        ul('<b>AICPA (1941)</b>: the art of <b>recording, classifying and summarising</b>, in money, transactions of a financial character, and <b>interpreting</b> the results',
           '<b>AAA</b> (<b>1966</b>): the process of <b>identifying, measuring and communicating</b> economic information so that users can make informed decisions',
           '<b>NCERT</b>: identifying, measuring, recording and communicating economic information to interested users'),
        ex('The AICPA definition of accounting was given in (a) 1941 (b) 1966 (c) 1977 (d) 2013.',
           ['AICPA (American Institute of Certified Public Accountants) → 1941', 'AAA (American Accounting Association) → 1966'],
           '(a) 1941'),
        note='Accounting is an art (skill and judgement) and a social science (principles, but man-made rules).'))

    steps = ['Identifying', 'Measuring', 'Recording', 'Classifying', 'Summarising', 'Analysing', 'Interpreting', 'Communicating']
    cite(*steps, 'I Must Record, Classify, Summarise, Analyse, Interpret, Communicate', 'The last step of the accounting process is', 'Ans (c)')
    h.cite(K, 'Record (Journal)', 'Classify (Ledger)', 'Summarise (TB, FS)')
    where = {'Recording': ' (journal)', 'Classifying': ' (ledger)', 'Summarising': ' (TB, financial statements)'}
    C.append(card('c01-process', T[0],
        'Name the <b>eight steps</b> of the accounting process, in order.',
        ' → '.join(f'<b>{s}</b>{where.get(s, "")}' for s in steps) + mn('"I Must Record, Classify, Summarise, Analyse, Interpret, Communicate"'),
        ex('The last step of the accounting process is (a) summarising (b) recording (c) communicating (d) classifying.',
           ['Summarising (TB, statements) comes before analysing and interpreting', 'The results are then supplied to users'],
           '(c) communicating'),
        fig=h.fig(N, 0, 'The accounting process')))

    cite('Economic events / financial transactions only', 'A strike by workers, death of the manager or quality of management is not recorded',
         'Accounting records only those transactions which are', 'Ans (b)',
         'A: A strike by workers is not recorded in the books of account. R: Accounting records only transactions that can be measured in terms of money. Ans (a)')
    C.append(card('c01-money', T[0],
        'Which events does accounting record, and which does it leave out?',
        ul('<b>Recorded</b>: economic events / financial transactions that can be <b>measured in money</b> (purchase of machinery, payment of wages)',
           '<b>Not recorded</b>: a strike by workers, death of the manager, quality of management, skill of staff'),
        ex('A: A strike by workers is not recorded in the books of account. R: Accounting records only transactions that can be measured in terms of money. ' + AR,
           ['A is true: a strike has no money figure to record', 'R is true and is exactly why the strike is left out'],
           '(a)'),
        note='In A–R, "strike / death of manager not recorded" always points to money measurement.'))

    cite('INPUT: business transactions (source documents)', 'PROCESS: journal, ledger, trial balance', 'OUTPUT: P&L, Balance Sheet, reports',
         'Transaction + source document', 'Classifying of transactions is done in the', '(b) Ledger')
    C.append(card('c01-cycle', T[0],
        'Show accounting as an <b>information system</b>, and give the accounting cycle.',
        ul('<b>Input</b>: business transactions (source documents)',
           '<b>Process</b>: journal → ledger → trial balance',
           '<b>Output</b>: Trading &amp; P&amp;L A/c, Balance Sheet, reports → users take decisions') +
        '<div class="lt"><b>Cycle</b>: Transaction + source document → Journal → Ledger → Trial Balance → Trading &amp; P&amp;L A/c → Balance Sheet → next period</div>',
        ex('Classifying of transactions is done in the (a) Journal (b) Ledger (c) Trial Balance (d) Balance Sheet.',
           ['Journal = recording (chronological)', 'Ledger = grouping similar transactions in one account = classifying'],
           '(b) Ledger')))

    cite('Human memory cannot keep track of all of them', 'how much profit was earned or loss suffered', 'what the business owns and owes on a given date',
         'Why is accounting called "a means to an end"?', 'it provides information that helps users make decisions')
    C.append(card('c01-need', T[0],
        'Why does every business need <b>accounting</b>?',
        ul('It has too many transactions: <b>human memory</b> cannot keep track of them',
           'A written record can be summarised to find the <b>profit earned or loss suffered</b>',
           '… and what the business <b>owns and owes</b> on a given date',
           'It communicates results to all interested persons: the <b>language of business</b>'),
        ex('Self-test: Why is accounting called "a means to an end"?',
           ['Accounting is not an end in itself', 'Its output is information that users act on'],
           'Because it provides information that helps users make decisions')))

    attrs = [('Identifying', 'which events are business transactions'), ('Measuring', 'in money (₹)'),
             ('Recording', 'in date order, in the journal'), ('Classifying', 'similar items together: ledger'),
             ('Summarising', 'trial balance, then financial statements'), ('Analysing, interpreting', 'judge profitability, soundness'),
             ('Communicating', 'reports to users, in time')]
    cite('deciding which events are business transactions', 'quantifying the transaction in money', 'writing in chronological order',
         'grouping transactions of similar nature in one place', 'preparing the Trial Balance and then Financial Statements',
         'supplying the information to the users in time', 'Define accounting. State its features. (3)')
    C.append(card('c01-attr', T[0],
        'State the <b>attributes (features)</b> of accounting that come from its definitions.',
        ul('Deals with <b>economic events</b> (money-measurable) only', *[f'<b>{k}</b>: {v}' for k, v in attrs], 'An <b>art</b> as well as a (social) <b>science</b>'),
        ex('Define accounting. State its features. (3 marks)',
           ['Write the AAA or AICPA definition', 'Add any four attributes, each with a bold head word and one line'],
           'Definition + e.g. monetary transactions, recording, classifying, communicating')))

    # ---------------- Book-keeping and accounting ----------------
    rows = [('Scope', 'Narrow: up to classifying', 'Wide: also summarise, analyse, communicate'),
            ('Stage', '<b>Primary</b>', 'Secondary'),
            ('Objective', 'Systematic records', 'Results, position, inform users'),
            ('Work', 'Routine, clerical', 'Analytical, judgement'),
            ('Done by', 'Book-keeper', 'Accountant'),
            ('Fin. statements', 'Not prepared', 'Prepared')]
    cite('Narrow — identifying, measuring, recording, classifying', 'Primary (first) stage', 'Secondary stage; starts where book-keeping ends',
         'Routine and clerical', 'Book-keeper (junior staff)', 'Accountant (senior, qualified)', 'Not prepared',
         'Book-keeping is concerned with', 'Ans (b)')
    C.append(card('c01-bk', T[1],
        'Distinguish between <b>book-keeping</b> and <b>accounting</b> (scope, stage, objective, nature, done by, statements).',
        '<table class="cmp"><tr><th>Basis</th><th>Book-keeping</th><th>Accounting</th></tr>' +
        ''.join(f'<tr><td>{b}</td><td>{x}</td><td>{y}</td></tr>' for b, x, y in rows) + '</table>',
        ex('Book-keeping is concerned with (a) interpreting (b) recording (c) analysing (d) communicating.',
           ['Interpreting, analysing and communicating are accounting work', 'Book-keeping is the recording part'],
           '(b) recording'),
        trap='Accounting begins where book-keeping ends.'))

    cite('Accountancy is the whole body of knowledge', 'tells why and how',
         'A: Book-keeping and accounting are the same. R: Book-keeping is concerned with recording of transactions. Ans (d)')
    C.append(card('c01-acy', T[1],
        'Book-keeping, accounting, accountancy: what is the difference in one line each?',
        ul('<b>Book-keeping</b>: the art of recording transactions systematically (journalising, posting, balancing): the first, clerical stage',
           '<b>Accounting</b>: begins where book-keeping ends: summarising, analysing, interpreting, communicating',
           '<b>Accountancy</b>: the whole body of knowledge (theory, principles, practice): it tells <b>why and how</b>'),
        ex('A: Book-keeping and accounting are the same. R: Book-keeping is concerned with recording of transactions. ' + AR,
           ['A is false: book-keeping is only a part of accounting', 'R is true'],
           '(d)')))

    # ---------------- Objectives and branches ----------------
    objs = ['<b>Systematic records</b> of all transactions', 'Ascertain <b>profit or loss</b> (Trading and P&amp;L A/c)',
            'Ascertain <b>financial position</b> (Balance Sheet)', 'Provide <b>information to users</b>',
            '<b>Protect</b> and control business assets (detect fraud)', 'Help rational <b>decisions</b>',
            'Meet <b>legal</b> requirements (Companies Act 2013, Income Tax, GST)']
    cite('Maintaining systematic records', 'Ascertaining the results of operations (profit or loss)', 'Ascertaining the financial position',
         'Providing information to users', 'Protecting and controlling business assets', 'Facilitating rational decision-making',
         'Meeting legal requirements', 'Companies Act 2013',
         'Mr Arjun\'s accountant records every transaction in the journal and posts it to the ledger every day',
         'Ascertainment of profit or loss (P&L A/c) and ascertainment of financial position (Balance Sheet) are not achieved')
    C.append(card('c01-obj', T[2],
        'State the <b>objectives</b> of accounting.',
        ul(*objs),
        ex('Case: Mr Arjun\'s accountant records every transaction in the journal and posts it to the ledger every day, but never prepares any statement at the year end. '
           'Identify (i) the work done (ii) the work omitted (iii) the objectives not achieved.',
           ['(i) Recording and classifying = book-keeping', '(ii) Summarising, analysing, interpreting, communicating = accounting work',
            '(iii) No P&amp;L A/c and no Balance Sheet'],
           '(i) book-keeping (ii) accounting work (iii) profit or loss and financial position not ascertained')))

    br = [('Financial', 'P&amp;L A/c and Balance Sheet; external users'), ('Cost', 'cost of a product; control cost; fix price'),
          ('Management', 'planning, decisions, control (budgets)'), ('Tax', 'income tax and GST returns'),
          ('Social responsibility', 'social costs and benefits (pollution, CSR)'), ('Human resource', 'value of employees')]
    cite('Financial Accounting', 'Cost Accounting', 'Management Accounting', 'Tax Accounting', 'Social Responsibility Accounting',
         'Human Resource Accounting', 'The branch of accounting that ascertains the cost of a product is', 'Ans (c)',
         'Which branch reports the value of employees? Human Resource Accounting.')
    C.append(card('c01-branch', T[2],
        'Name the <b>six branches</b> of accounting and the purpose of each.',
        ul(*[f'<b>{k}</b>: {v}' for k, v in br]),
        ex('The branch of accounting that ascertains the cost of a product is (a) financial (b) management (c) cost (d) tax accounting.',
           ['Financial → results and position', 'Cost → cost per product, cost control, selling price'],
           '(c) cost accounting'),
        note='Class XI studies financial accounting. The value of employees → human resource accounting.'))

    # ---------------- Users ----------------
    cite('Which of the following is an internal user?', '(c) Management', 'Ans (c)')
    h.cite(K, 'Internal: owners (profit, safety of capital), management (planning, control), employees (bonus, job security)')
    C.append(card('c01-users', T[3],
        'Classify the users of accounting information into <b>internal</b> and <b>external</b>.',
        ul('<b>Internal</b>: owners, management, employees',
           '<b>External</b>: investors, creditors, lenders / banks, government and tax authorities, regulators (SEBI, RBI, ROC), customers, researchers and public'),
        ex('Which of the following is an internal user? (a) Bank (b) Creditors (c) Management (d) Tax authorities.',
           ['Bank, creditors and tax authorities are outside the business', 'Management runs the business from inside'],
           '(c) Management'),
        fig=h.fig(N, 1, 'Internal and external users')))

    needs = [('Owners', 'profit, safety of capital'), ('Management', 'planning, control, pricing'),
             ('Employees', 'bonus, job security'), ('Investors', 'profitability, safety'),
             ('Creditors', '<b>short-term solvency</b> (liquidity)'), ('Lenders / banks', 'repaying capacity (long-term)'),
             ('Govt, tax', 'income tax, GST, statistics'), ('Regulators', 'compliance with laws'), ('Customers', 'continuity of supply')]
    cite('Short-term solvency (liquidity)', 'Repaying capacity', 'Assessing income tax and GST', 'Continuity of supply',
         'Creditors are mainly interested in', 'Ans (b)')
    C.append(card('c01-needs', T[3],
        'What does each <b>user</b> want to know from the accounts?',
        '<table class="cmp"><tr><th>User</th><th>Wants to know</th></tr>' +
        ''.join(f'<tr><td>{u}</td><td>{n}</td></tr>' for u, n in needs) + '</table>',
        ex('Creditors are mainly interested in (a) long-term solvency (b) short-term solvency / liquidity (c) future plans (d) employee welfare.',
           ['Trade creditors give short credit for goods', 'They ask: will we be paid on time?'],
           '(b) short-term solvency / liquidity'),
        trap='Creditors (trade) → liquidity; lenders (long-term loans) → long-term solvency. Do not mix them up.'))

    cite('Ritika runs "Ritika Electricals" in Coimbatore', 'Volt India', 'Bank — external user; interested in long-term solvency / repaying capacity',
         'Volt India (creditor) — external user; interested in short-term solvency / liquidity',
         'Late receipt of accounts violates Relevance', 'Absence of headings/notes violates Understandability')
    C.append(card('c01-users-case', T[3],
        'Case drill: how do you name the <b>user</b> and the <b>quality</b> in a case question?',
        ul('Who is asking? Inside the business → <b>internal</b>; outside → <b>external</b>',
           'Give the need: bank → repaying capacity; supplier → liquidity',
           'Late → <b>relevance</b> lost · unclear, no headings → <b>understandability</b> lost'),
        ex('Case: Ritika\'s bank wants her accounts before a ₹10 lakh loan; her supplier Volt India wants to decide her credit limit. The accounts reached the bank 8 months late, '
           'with no headings or notes. Name each user and need, and the qualities violated.',
           ['Bank: external; long-term solvency / repaying capacity', 'Volt India (creditor): external; short-term solvency / liquidity',
            'Late → relevance · no headings or notes → understandability'],
           'Bank and Volt India are external users · relevance and understandability are violated')))

    # ---------------- Role ----------------
    roles = ['<b>Language of business</b>: communicates financial information to all parties', '<b>Historical record</b> of transactions, in date order',
             '<b>Current economic reality</b>: tries to show the real worth today', '<b>Information system</b>: collects, processes, communicates',
             '<b>Service activity</b> (commodity): users "buy" accountants\' services']
    cite('Language of business', 'Historical record', 'Current economic reality', 'Information system', 'Service activity (commodity)',
         'it is a means to an end',
         'A: Accounting is called the language of business. R: Accounting communicates the financial results of a business to its users. Ans (a)')
    C.append(card('c01-role', T[4],
        'Accounting is "a means to an end". Explain its <b>role</b> (five points).',
        ul(*roles),
        ex('A: Accounting is called the language of business. R: Accounting communicates the financial results of a business to its users. ' + AR,
           ['A is true', 'R is true and explains A: a language is how information is communicated'],
           '(a)'),
        note='"Means to an end": accounting is not an end in itself; it gives information that helps users decide.'))

    # ---------------- Qualitative characteristics ----------------
    q4 = ['<b>Reliability</b>: dependable, free from error and bias, verifiable', '<b>Relevance</b>: timely; helps prediction and feedback',
          '<b>Understandability</b>: read in the same sense as it was prepared', '<b>Comparability</b>: intra-firm and inter-firm']
    cite('Real Reports Use Clarity', 'Information must be available in time and must help in prediction and feedback', '(b) relevance', 'Ans (b)',
         'Late information is irrelevant')
    C.append(card('c01-qual', T[5],
        'Name the four <b>qualitative characteristics</b> of accounting information.',
        ul(*q4) + mn('R R U C: "Real Reports Use Clarity"'),
        ex('"Information must be available in time and must help in prediction and feedback." This is (a) reliability (b) relevance (c) comparability (d) understandability.',
           ['Timeliness, prediction and feedback are the marks of relevance', 'Late information is irrelevant'],
           '(b) relevance')))

    cite('free from error and bias', 'verifiable', 'Neutrality and faithful representation are its components',
         'Accounting information that can be checked by an independent person is said to be', '(b) verifiable',
         'Name two components of reliability. Verifiability, neutrality/faithful representation.')
    C.append(card('c01-reli', T[5],
        'What makes accounting information <b>reliable</b>?',
        ul('Free from <b>error and bias</b>', '<b>Faithful representation</b> of what it claims to show',
           '<b>verifiable</b>: an independent person (an auditor) can check it with source documents', 'Components: verifiability, <b>neutrality</b>, faithful representation'),
        ex('Accounting information that can be checked by an independent person is said to be (a) relevant (b) verifiable (c) understandable (d) comparable.',
           ['Checking by an outsider (auditor) with vouchers', 'That is verifiability, a part of reliability'],
           '(b) verifiable')))

    cite('intra-firm', 'inter-firm', 'common period, common unit (₹) and consistent methods',
         'Comparison of a firm\'s results with another firm in the same industry is called', '(b) inter-firm',
         'A: Accounting information should be comparable. R: Comparability is possible only when the information is prepared for different periods using different methods. Ans (c)')
    C.append(card('c01-comp', T[5],
        'What is <b>comparability</b>? What does it need?',
        ul('<b>Intra-firm</b>: the same business over different periods', '<b>Inter-firm</b>: with other businesses',
           'Needs a common <b>period</b>, a common <b>unit</b> (₹) and <b>consistent methods</b>'),
        ex('A: Accounting information should be comparable. R: Comparability is possible only when the information is prepared for different periods using different methods. ' + AR,
           ['A is true', 'R is false: comparability needs the SAME (consistent) methods'],
           '(c)'),
        note='Understandability = users read it in the same sense in which it was prepared (clear headings and notes).'))

    cite('Figures of a firm for 2025-26 are prepared using FIFO and for 2026-27 using weighted average',
         'The auditor traced every entry to vouchers and found them correct', 'The report reached the investors the day after their meeting',
         '(a) Comparability (lacking). (b) Reliability (verifiability). (c) Relevance (lacking — not timely).')
    C.append(card('c01-qual-case', T[5],
        'Case drill: which clue points to which <b>quality</b>?',
        ul('Method changed between years → <b>comparability</b> lost', 'Checked with vouchers by an auditor → <b>reliability</b> (verifiability)',
           'Reached users too late → <b>relevance</b> lost', 'No headings or notes, cannot be read → <b>understandability</b> lost'),
        ex('Choose the quality: (a) 2025-26 figures use FIFO and 2026-27 weighted average. (b) The auditor traced every entry to vouchers and found them correct. '
           '(c) The report reached the investors the day after their meeting.',
           ['(a) different methods → cannot compare', '(b) checked against vouchers → verifiable', '(c) late → not timely'],
           '(a) comparability lacking · (b) reliability · (c) relevance lacking')))

    # ---------------- Advantages and limitations ----------------
    adv = ['Replaces <b>memory</b>', 'Ascertains <b>profit or loss</b>', 'Shows <b>financial position</b>', 'Facilitates <b>comparison</b>',
           'Helps <b>decision-making</b>', '<b>Legal evidence</b> in courts', 'Helps in <b>taxation</b>', 'Helps in <b>sale of business</b>',
           'Helps in <b>raising loans</b>', '<b>Control</b> over assets, detects fraud']
    cite('Replaces memory', 'Evidence in legal matters', 'Helps in taxation', 'Helps in sale of business', 'Helps in raising loans',
         'Control over assets and detection of fraud', 'Which is not a limitation of accounting?', '(c) gives a systematic record', 'Ans (c)')
    C.append(card('c01-adv', T[6],
        'State the <b>advantages</b> of accounting.',
        ul(*adv),
        ex('Which is not a limitation of accounting? (a) ignores price changes (b) records only monetary facts (c) gives a systematic record (d) historical in nature.',
           ['(a), (b), (d) are limitations', 'A systematic record is an advantage (it replaces memory)'],
           '(c)')))

    lim = ['Records only <b>monetary</b> facts (staff skill, a strike are ignored)', '<b>Historical</b> in nature: past, not future',
           'Ignores <b>price-level changes</b> (historical cost)', 'Affected by <b>personal judgement</b> (depreciation, stock)',
           'Can be <b>window-dressed</b>', 'Balance Sheet does not show <b>realisable value</b>']
    cite('Records only monetary transactions', 'Historical in nature', 'Ignores price-level changes', 'Affected by personal judgement',
         'Can be window-dressed', 'Balance Sheet does not show the true (realisable) value of assets',
         'Our company has the best R&D team in the country',
         'qualitative factors (quality of staff, reputation of CEO) are ignored')
    C.append(card('c01-lim', T[6],
        'State the <b>limitations</b> of accounting.',
        ul(*lim),
        ex('Case: "Our company has the best R&amp;D team in the country and its CEO is highly respected, yet none of this appears in our balance sheet," says a shareholder. '
           'Which limitation is highlighted? Name one more.',
           ['Staff quality and the CEO\'s reputation cannot be measured in money', 'So accounting leaves them out'],
           'Records only monetary transactions · another: historical in nature / ignores price-level changes'),
        trap='The Balance Sheet does not show market value: assets are at cost less depreciation.'))

    # ---------------- 🪤 trap cards (spot the mistake) ----------------
    cite('"Creditors" means trade creditors — they look at short-term solvency (liquidity); "lenders" (long-term loan givers) look at long-term solvency')
    C.append(trap('t01-lender', T[3],
        work('A bank has given a 5-year loan to the business. What does the bank want to know from the accounts?',
             ['A bank is a creditor of the business', 'Creditors look at liquidity', 'Answer: short-term solvency (liquidity)']),
        'A long-term lender looks at long-term solvency; only trade creditors look at liquidity.',
        'Bank (lender) → <b>repaying capacity</b> / long-term solvency. Trade creditors (suppliers) → short-term solvency / liquidity.'))

    cite('A: Balance Sheet shows the true market value of assets. R: Assets are shown at cost less depreciation. Ans (d)')
    C.append(trap('t01-bsvalue', T[6],
        work('A: Balance Sheet shows the true market value of assets. R: Assets are shown at cost less depreciation. ' + AR,
             ['Both statements sound right', 'R tells how assets are shown, so it explains A', 'Answer: (a)']),
        'A is false: cost less depreciation is NOT market value, so the Balance Sheet cannot show market value.',
        '<b>(d)</b>: A is false, R is true. The Balance Sheet does not show realisable value (going-concern and cost concepts).'))

    cite('A: Management is an internal user of accounting information. R: Government uses accounting information to assess taxes. Ans (b)')
    C.append(trap('t01-unrelated', T[3],
        work('A: Management is an internal user of accounting information. R: Government uses accounting information to assess taxes. ' + AR,
             ['A is true', 'R is true', 'Answer: (a)']),
        'Both are true, but R talks about a different user; it does not explain A.',
        '<b>(b)</b>: both true, but R is not the explanation of A.'))

    cite('Book-keeping is the art of recording business transactions')
    C.append(trap('t01-bk', T[1],
        work('An accountant journalises and posts every transaction daily. Has accounting been done?',
             ['Transactions are recorded and classified', 'Recording is accounting', 'Answer: yes, full accounting is done']),
        'Recording and classifying is only book-keeping; accounting also summarises, analyses, interprets and communicates.',
        'Only <b>book-keeping</b> is done. Without the P&amp;L A/c and Balance Sheet, profit and financial position are unknown.'))

    cite('The report reached the investors the day after their meeting', 'Relevance (lacking — not timely)')
    C.append(trap('t01-late', T[5],
        work('The annual report reached the investors the day after their meeting. Which quality is lacking?',
             ['The figures are correct and verified', 'But the investors could not depend on them for the meeting', 'Answer: reliability']),
        'Information that arrives too late fails on timeliness: that is relevance, not reliability.',
        '<b>Relevance</b> is lacking: information must be available in time. Reliability is about being free from error and bias.'))

    return C
