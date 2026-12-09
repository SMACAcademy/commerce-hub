"""Ch 17 Rectification of Errors: revision cards. Facts are tied to the verified Notes (Accountancy/src/frag/ch17_detail.html)
with h.cite(...). Every rectifying entry goes through h.je(...) (it must balance); the Suspense A/c totals, the original TB
difference and the corrected net profits of Illustrations 3–5 are recomputed here from the errors and tied to the Notes with h.near(...).
Sample questions are the Notes' illustrations, MCQs, Assertion–Reason items, case and self-test; trap cards come from the Trap /
Deductions boxes."""

CH = 17
TITLE = 'Rectification of Errors'
UNIT = '2'
TOPICS = [
    ('Types of errors', '17-2-types-of-errors-ncert-classification'),
    ('Errors and the trial balance', '17-3-errors-affecting-and-not-affecting-the-tria'),
    ('Locating errors', '17-4-detection-location-of-errors'),
    ('Stages and the 3-step method', '17-5-stages-of-rectification'),
    ('Before the trial balance', '17-6-stage-1-rectification-before-preparation-of'),
    ('Suspense account', '17-7-suspense-account'),
    ('After the trial balance', '17-8-stage-2-rectification-after-trial-balance-b'),
    ('Effect on profit', '17-9-effect-of-rectification-on-profit'),
    ('Next year: P&L Adjustment A/c', '17-10-stage-3-errors-found-in-the-next-accountin'),
]

GAPS = {
    'c17-types': '<b>Principle</b>',
    'c17-suspense': '<b>shorter side</b>',
    'c17-wrongside': '<b>double</b>',
    'c17-nextyear': '<b>Profit &amp; Loss Adjustment A/c</b>',
    'c17-profit-rule': 'profit <b>decreases</b>',
    'c17-onesided': '<b>Suspense A/c</b> (after TB)',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tb(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def jes(h, *entries):
    """several entries in ONE journal table: each (dr, cr, narration) goes through h.je (which checks it balances)"""
    parts = [h.je(*e) for e in entries]
    head, rows = parts[0].split('</tr>', 1)[0] + '</tr>', ''
    for p in parts:
        rows += p.split('</tr>', 1)[1].rsplit('</table>', 1)[0]
    return head + rows + '</table>'


def cards(h):
    card, ex, trap, work, near, num = h.card, h.ex, h.trap, h.work, h.near, h.num
    N = 'ch17_detail'
    cite = lambda *p: h.cite(N, *p)
    cc = lambda *p: h.cite('ch17_cheat', *p)
    T = [t for t, _ in TOPICS]
    R = lambda x: '₹' + num(x, 0)

    def jl(dr, cr):
        """an entry written on one line inside a worked step (debits must equal credits)"""
        assert sum(a for _, a in dr) == sum(a for _, a in cr), (dr, cr)
        return ' + '.join(f'{n} Dr. {num(a, 0)}' for n, a in dr) + ' → ' + ' + '.join(f'To {n} {num(a, 0)}' for n, a in cr)

    def suspense(entries, diff_side=None):
        """the Suspense A/c built from rectifying entries [(dr, cr)]: returns (debits, credits) WITHOUT the opening difference"""
        d = sum(a for dr, cr in entries for n, a in dr if n == 'Suspense A/c')
        c = sum(a for dr, cr in entries for n, a in cr if n == 'Suspense A/c')
        return d, c

    def profit_effect(entries, nominal):
        """effect of rectifying entries on profit: a nominal account credited raises profit, debited lowers it"""
        up = sum(a for dr, cr in entries for n, a in cr if n in nominal)
        down = sum(a for dr, cr in entries for n, a in dr if n in nominal)
        return up, down
    C = []

    # ---------------- Types of errors ----------------
    cite('Errors are unintentional mistakes', 'never by erasing or overwriting', 'Only Careful People Check',
         'the trial balance is only a partial check of accuracy',
         'Errors that cancel each other are: (a) errors of principle (b) compensating errors. → (b)')
    C.append(card('c17-types', T[0],
        'What are <b>errors</b>, and what are the <b>four types</b> (NCERT)?',
        '<div class="lt">Errors = <b>unintentional</b> mistakes in recording, posting, casting, balancing or carrying forward. '
        'Rectification = correcting them by entries or notes, never by erasing.</div>' +
        ul('<b>Omission</b>: complete or partial', '<b>Commission</b>: wrong amount, account, side, casting, balancing',
           '<b>Principle</b>: capital ↔ revenue mix-up', '<b>Compensating</b>: errors cancel each other') +
        mn('"Only Careful People Check" — Omission, Commission, Principle, Compensating'),
        ex('Errors that cancel each other are: (a) errors of principle (b) compensating errors.',
           ['One error over-states a debit, another over-states a credit by the same amount', 'The net effect is nil → they compensate'],
           '(b) compensating errors'),
        note='The TB is only a partial check: many errors leave it in agreement.',
        fig=h.fig(N, 0, 'Classification of errors')))

    cite('Complete omission', 'not recorded at all in the book of original entry', 'Does not affect TB', 'Partial omission',
         'posting to one account is omitted', 'Affects TB',
         'Which error does NOT affect the TB? (a) Sales Book undercast (b) posting to wrong side (c) complete omission (d) wrong balancing. → (c)')
    C.append(card('c17-omission', T[0],
        'Complete omission vs partial omission: what is each, and does it affect the trial balance?',
        tb(['Basis', 'Complete', 'Partial'],
           [['Meaning', 'Not recorded at all', 'Recorded, but one posting omitted'],
            ['Example', 'Credit purchase from Ravi ₹5,000 not entered', 'Credit sale in Sales Book, not posted to Neha'],
            ['TB', '<b>Agrees</b>', '<b>Disagrees</b>']]),
        ex('Which error does NOT affect the TB? (a) Sales Book undercast (b) posting to wrong side (c) complete omission (d) wrong balancing.',
           ['(a), (b), (d) disturb only one side', 'A complete omission leaves out BOTH the debit and the credit'],
           '(c) complete omission')))

    cite('Wrong amount in original book (₹7,200 as ₹2,700) — TB agrees', 'Posting to wrong account, correct side (Amit\'s cash credited to Sumit) — TB agrees',
         'Posting to wrong side / wrong amount / casting / balancing / carry-forward error — TB disagrees',
         '₹500 received from Ram credited to Shyam. Rectifying entry: (a) Ram Dr / Shyam (b) Shyam Dr / Ram (c) Suspense Dr / Ram (d) Shyam Dr / Suspense. → (b)')
    C.append(card('c17-commission', T[0],
        'Errors of <b>commission</b>: give examples. Which of them leave the TB in agreement?',
        ul('<b>Wrong amount in the original book</b> (₹7,200 as ₹2,700): TB <b>agrees</b>',
           '<b>Wrong account, correct side</b> (Amit\'s cash credited to Sumit): TB <b>agrees</b>',
           '<b>Wrong side, wrong amount in one account, casting, balancing, carry-forward</b>: TB <b>disagrees</b>'),
        ex('₹500 received from Ram credited to Shyam. Rectifying entry: (a) Ram Dr / Shyam (b) Shyam Dr / Ram (c) Suspense Dr / Ram (d) Shyam Dr / Suspense.',
           ['Should: Cash Dr / Ram Cr · Did: Cash Dr / Shyam Cr', 'Cancel Shyam\'s wrong credit (debit him), give Ram his credit', 'Both sides are present → no Suspense'],
           '(b) Shyam Dr / Ram')))

    cite('wrong allocation between capital and revenue', 'Purchase of machinery debited to Purchases A/c', 'Repairs to building debited to Building A/c',
         'Sale of old furniture credited to Sales A/c', 'Do not affect TB (debit is still a debit)',
         'Purchase of furniture debited to Purchases A/c is an error of: (a) omission (b) commission (c) principle (d) compensating. → (c)',
         'A: Errors of principle are not disclosed by the trial balance. R: In errors of principle, the amount is posted to the correct side of a wrong account. → (a)')
    C.append(card('c17-principle', T[0],
        'What is an error of <b>principle</b>? Give three examples. Does the TB show it?',
        '<div class="lt">An accounting principle is ignored: mainly a <b>wrong allocation between capital and revenue</b>. The amount still goes to the correct side, so the <b>TB agrees</b>.</div>' +
        ul('Machinery bought → debited to <b>Purchases</b>', 'Repairs to building → debited to <b>Building</b>', 'Old furniture sold → credited to <b>Sales</b>'),
        ex('A: Errors of principle are not disclosed by the trial balance. R: In errors of principle, the amount is posted to the correct side of a wrong account. ' + AR,
           ['A is true: debit and credit totals are not disturbed', 'R is true and explains why the TB still agrees'],
           '(a)'),
        note='MCQ: furniture debited to Purchases A/c → error of principle.'))

    sales_over, rent_over = 400, 400
    assert sales_over - rent_over == 0
    cite('Sales A/c over-credited ₹400 and Rent A/c over-debited ₹400', 'Ravi\'s a/c debited ₹1,000 less and Sohan\'s a/c debited ₹1,000 more',
         'Sales: To excess credit · Rent: By excess debit')
    C.append(card('c17-compensating', T[0],
        'What are <b>compensating errors</b>? Give an example and say how they are corrected before the TB.',
        '<div class="lt">Two or more errors whose <b>net effect is nil</b>: one cancels the other, so the <b>TB agrees</b>.</div>' +
        ul('Sales A/c over-credited ₹400 <b>and</b> Rent A/c over-debited ₹400',
           'Ravi debited ₹1,000 less <b>and</b> Sohan debited ₹1,000 more'),
        ex('Before the TB: Sales A/c over-credited by ₹400 and Rent A/c over-debited by ₹400. Correct both accounts.',
           ['Sales has ₹400 too much on the credit side → write on its debit side "To excess credit" 400',
            'Rent has ₹400 too much on the debit side → write on its credit side "By excess debit" 400',
            f'Net effect on the totals: {sales_over} − {rent_over} = 0'],
           'Sales: To excess credit ₹400 · Rent: By excess debit ₹400')))

    # ---------------- Errors and the trial balance ----------------
    cite('Complete omission of a transaction', 'Error of principle', 'Compensating errors', 'Wrong amount in book of original entry',
         'Posting to a wrong account but on the correct side', 'Recording in a wrong subsidiary book',
         'Rectified by a journal entry between the concerned accounts — no suspense account',
         'A: Two-sided errors are rectified through Suspense A/c. R: Two-sided errors affect two or more accounts. → (d)')
    C.append(card('c17-twosided', T[1],
        'Which errors do <b>not</b> affect the trial balance (two-sided errors), and how are they rectified?',
        ul('<b>Complete omission</b>', 'Error of <b>principle</b>', '<b>Compensating</b> errors', '<b>Wrong amount</b> in the original book',
           '<b>Wrong account</b>, correct side', '<b>Wrong subsidiary book</b> (credit purchase in Sales Book)') +
        '<div class="lt">Rectify by a <b>journal entry between the accounts</b>: never Suspense.</div>',
        ex('A: Two-sided errors are rectified through Suspense A/c. R: Two-sided errors affect two or more accounts. ' + AR,
           ['A is false: both sides are present, so no Suspense is needed', 'R is true'],
           '(d)')))

    cite('Wrong casting (totalling) of a subsidiary book or account', 'Posting to the wrong side of an account', 'Posting a wrong amount in one account',
         'Omission of posting to one account (partial omission)', 'Wrong balancing / wrong carrying forward',
         'Omitting an account balance from the TB or writing it in the wrong column', 'Posting the same amount twice to one account',
         'Suspense A/c is used to rectify: (a) all errors (b) one-sided errors after TB (c) errors of principle (d) complete omission. → (b)')
    C.append(card('c17-onesided', T[1],
        'Which errors <b>affect</b> the trial balance (one-sided errors), and how are they rectified?',
        ul('<b>Casting</b> of a book or account', 'Posting to the <b>wrong side</b>', '<b>Wrong amount</b> in one account',
           'Posting <b>omitted</b> to one account', 'Wrong <b>balancing</b> / carry forward', 'Balance <b>omitted from TB</b> or wrong column',
           'Posted <b>twice</b>') +
        '<div class="lt">Rectify by an <b>explanatory note</b> (before TB) or with <b>Suspense A/c</b> (after TB).</div>',
        ex('Suspense A/c is used to rectify: (a) all errors (b) one-sided errors after TB (c) errors of principle (d) complete omission.',
           ['Only a one-sided error leaves a side missing', 'After the TB that missing side is Suspense'],
           '(b) one-sided errors after TB')))

    # ---------------- Locating errors ----------------
    diff = 1800
    half = near(diff / 2, 900)
    tr = 5400 - 4500
    assert tr % 9 == 0
    cite('Halve the difference', 'Difference ÷ 9 → transposition / slide', 'If the TB is out by ₹1,800, look for a ₹900 item posted on the wrong side',
         '5,400 written as 4,500 → difference 900 (divisible by 9)')
    C.append(card('c17-detect', T[2],
        'The trial balance does not agree. In what <b>order</b> do you look for the errors?',
        '<ol class="ls"><li><b>Re-total</b> the TB</li><li>Check each <b>balance copied</b> (side and amount); cash and bank included?</li>'
        '<li><b>Halve</b> the difference (a wrong-side posting)</li><li>Difference <b>÷ 9</b> → transposition or slide</li>'
        '<li><b>Re-cast</b> books and ledgers, check postings</li><li>Still not found → <b>Suspense A/c</b></li></ol>',
        ex('The TB is out by ₹1,800. What should you look for? And why does writing ₹5,400 as ₹4,500 show up in the ÷ 9 test?',
           [f'A wrong-side posting of x makes a difference of 2x → look for a {R(half)} item on the wrong side',
            f'5,400 − 4,500 = {num(tr, 0)}; {num(tr, 0)} ÷ 9 = {tr // 9} → divisible by 9, so suspect a transposition'],
           f'A {R(half)} item on the wrong side; transposition differences divide by 9')))

    # ---------------- Stages and the 3-step method ----------------
    cc('Before TB: one-sided → explanatory note in account', 'After TB, before F.A.: all by journal; missing side = Suspense A/c',
       'Next year: nominal a/c → P&L Adjustment A/c')
    cite('Where does an unclosed Dr balance of Suspense appear? → Assets side of Balance Sheet')
    C.append(card('c17-stages', T[3],
        'The <b>three stages</b> of rectification: how is an error corrected at each stage?',
        tb(['Stage', 'One-sided error', 'Two-sided error'],
           [['1. Before TB', 'Explanatory note in the account', 'Journal entry'],
            ['2. After TB, before final accounts', 'Journal with <b>Suspense A/c</b>', 'Journal entry'],
            ['3. Next year', 'Suspense + <b>P&amp;L Adjustment A/c</b>', 'Nominal a/c → P&amp;L Adjustment A/c']]),
        ex('Self-test: where does an unclosed Dr balance of Suspense A/c appear?',
           ['A Suspense balance left at year-end goes to the Balance Sheet', 'Dr balance → assets side; Cr balance → liabilities side'],
           'Assets side of the Balance Sheet')))

    sh = 3000; did = 300
    cite('① Correct entry', '② Wrong entry', '③ Rectify', 'Salary ₹3,000 posted as ₹300 (after TB)', 'Salary A/c Dr 2,700 To Suspense A/c 2,700',
         'Sale to Mohan ₹4,500 posted to his a/c as ₹5,400 (after TB)', 'Suspense A/c Dr 900 To Mohan 900')
    C.append(card('c17-3step', T[3],
        'The <b>3-step method</b> for every rectifying entry: what are the steps? Apply it to "salary ₹3,000 posted as ₹300" (after TB).',
        '<div class="lt">① <b>Should</b>: the correct entry · ② <b>Did</b>: what was recorded · ③ <b>Fix</b>: cancel the wrong effect, give the missing one; a missing side = Suspense (after TB only).</div>' +
        h.je([('Salary A/c', near(sh - did, 2700))], [('Suspense A/c', sh - did)], 'salary ₹3,000 posted as ₹300'),
        ex('After TB: a sale of ₹4,500 to Mohan was posted to his account as ₹5,400. Rectify.',
           ['Should: Mohan Dr 4,500 · Did: Mohan Dr 5,400', f'Mohan is over-debited by {num(5400 - 4500, 0)} → credit him',
            jl([('Suspense A/c', 900)], [('Mohan', 900)])],
           f'Suspense A/c Dr. {num(near(5400 - 4500, 900), 0)} To Mohan {num(5400 - 4500, 0)}'),
        note='Should → Did → Fix. Write the first two in rough; only step 3 goes in the journal.'))

    # ---------------- Before the trial balance ----------------
    cite('cross out the wrong amount by a single line, write the correct amount above and initial it', 'By undercasting of Sales Book',
         'Wages A/c Dr 1,500', '(₹750 to cancel wrong credit + ₹750 correct debit)', 'Arun Dr 900 To excess credit (wrong amount posted)',
         'Neha Dr 1,800 To Sales A/c (omission of posting)', 'Purchases A/c Cr 500 By overcasting of Purchases Book')
    w = 750
    C.append(card('c17-before', T[4],
        'One-sided errors found <b>before</b> the trial balance (Lata Stores): which account, which side, how much?',
        tb(['Error', 'Account', 'Side', '₹'],
           [['Sales Book undercast 1,000', 'Sales', 'Cr', '1,000'],
            ['Purchases Book overcast 500', 'Purchases', 'Cr', '500'],
            ['₹2,300 from Arun posted as 3,200', 'Arun', 'Dr', num(3200 - 2300, 0)],
            ['Sale ₹1,800 not posted to Neha', 'Neha', 'Dr', '1,800'],
            ['Wages ₹750 posted to Cr of Wages', 'Wages', 'Dr', num(2 * w, 0)]]) +
        ul('Write an <b>explanatory note</b> on the short side ("By undercasting of Sales Book"); <b>no journal, no Suspense</b>',
           'Error in the original book: <b>cross out</b> with one line, write the correct amount above, initial it'),
        ex('Show how "Sales Book undercast by ₹1,000" (total posted ₹64,000) appears in the Sales Account.',
           ['Credit side: By Sundries (as per Sales Book) 64,000', 'Add the note: By undercasting of Sales Book 1,000',
            f'Total {num(near(64000 + 1000, 65000), 0)} → To Balance c/d {num(64000 + 1000, 0)}'],
           f'Sales A/c balance {R(64000 + 1000)} (Cr)'),
        trap='Wages ₹750 on the wrong side needs ₹1,500: ₹750 to cancel + ₹750 to record.'))

    # ---------------- After the trial balance: two-sided entries (Illustration 2) ----------------
    cite('Machinery A/c Dr. 25,000', 'Machinery A/c Dr. 2,000', 'Drawings A/c Dr. 5,000', 'Repairs A/c Dr. 3,500',
         'Rectification of "repairs debited to Building A/c ₹2,000" will: (a) increase profit (b) decrease profit (c) no effect. → (b)')
    C.append(card('c17-je-principle', T[6],
        'Rectify (Kishore &amp; Sons): machinery ₹25,000 debited to Purchases · wages ₹2,000 for installing a new machine debited to Wages · repairs to building ₹3,500 debited to Building · ₹5,000 withdrawn for personal use debited to Office Expenses.',
        jes(h, ([('Machinery A/c', 25000)], [('Purchases A/c', 25000)], 'machinery debited to Purchases'),
            ([('Machinery A/c', 2000)], [('Wages A/c', 2000)], 'installation wages are part of the machine'),
            ([('Repairs A/c', 3500)], [('Building A/c', 3500)], 'repairs are revenue expenditure'),
            ([('Drawings A/c', 5000)], [('Office Expenses A/c', 5000)], 'personal withdrawal')),
        ex('Rectification of "repairs debited to Building A/c ₹2,000" will: (a) increase profit (b) decrease profit (c) no effect.',
           ['Entry: Repairs A/c Dr. 2,000 To Building A/c 2,000', 'Repairs (nominal, an expense) is debited → profit falls'],
           '(b) decrease profit'),
        note='Two-sided errors: both accounts named, never Suspense.'))

    su = 4000
    gop = 3600
    cite('Sunita Dr. 8,000', 'Sunita was wrongly credited ₹4,000 instead of debited ₹4,000 → debit her ₹8,000; reverse Purchases ₹4,000 and record Sales ₹4,000',
         'a credit purchase of ₹3,600 from Gopal was entered in the Sales Book', 'Gopal 7,200')
    C.append(card('c17-wrongbook', T[6],
        'A credit sale of ₹4,000 to Sunita was entered in the <b>Purchases Book</b>. Rectify.',
        h.je([('Sunita', 2 * su)], [('Purchases A/c', su), ('Sales A/c', su)], 'credit sale wrongly entered in Purchases Book') +
        ul('Sunita was <b>credited</b> 4,000 instead of <b>debited</b> 4,000 → debit her <b>2 ×</b> 4,000',
           'Reverse Purchases ₹4,000 and record Sales ₹4,000'),
        ex('A credit purchase of ₹3,600 from Gopal was entered in the Sales Book (Pooja Enterprises). Rectify.',
           ['Did: Gopal Dr 3,600 / Sales Cr 3,600 · Should: Purchases Dr 3,600 / Gopal Cr 3,600',
            'Cancel Sales (debit it), record Purchases, credit Gopal twice',
            jl([('Purchases A/c', gop), ('Sales A/c', gop)], [('Gopal', 2 * gop)])],
           f'Purchases + Sales Dr. {num(gop, 0)} each To Gopal {num(near(2 * gop, 7200), 0)}'),
        trap='A wrong subsidiary book is two-sided: no Suspense.'))

    cite('Purchases A/c Dr. 6,000 Rohan 6,000', 'Vimal Dr. 3,000 Vinod 3,000', 'Sales A/c Dr. 270 Hari 270', 'both Sales and Hari were over-recorded by ₹270 (1,520 − 1,250)')
    hari = near(1520 - 1250, 270)
    C.append(card('c17-je-twosided', T[6],
        'Rectify: credit purchase from Rohan ₹6,000 not recorded · ₹3,000 from Vinod credited to Vimal · credit sale ₹1,250 to Hari recorded in Sales Book as ₹1,520.',
        jes(h, ([('Purchases A/c', 6000)], [('Rohan', 6000)], 'complete omission, now recorded'),
            ([('Vimal', 3000)], [('Vinod', 3000)], 'wrong account, correct side'),
            ([('Sales A/c', hari)], [('Hari', hari)], 'wrong amount in the original book')),
        ex('Why is the Hari entry only ₹270?',
           ['The wrong amount was in the Sales Book itself, so BOTH Sales and Hari got 1,520',
            f'Both are over-stated by 1,520 − 1,250 = {num(hari, 0)}'],
           f'Reduce both by {R(hari)}: Sales Dr / Hari'),
        note='All three are two-sided: the TB agreed, so there is no Suspense.'))

    # ---------------- Suspense account ----------------
    cite('the difference is placed on the shorter side of the trial balance', 'temporary account', 'it is closed when all one-sided errors are rectified',
         'Dr balance on Assets side, Cr balance on Liabilities side',
         'If the debit total of TB exceeds the credit total, Suspense A/c will have a: (a) Dr balance (b) Cr balance. → (b)',
         'A: Suspense A/c is a permanent account. R: Suspense A/c is opened when the TB does not tally. → (d)')
    C.append(card('c17-suspense', T[5],
        'What is a <b>Suspense Account</b>? Which balance does it get, and when does it close?',
        '<div class="lt">A <b>temporary</b> account that takes the TB difference on the <b>shorter side</b> so the totals agree.</div>' +
        ul('Dr total &gt; Cr total → Suspense <b>Cr</b> balance ("By Difference in Trial Balance")',
           'Cr total &gt; Dr total → Suspense <b>Dr</b> balance ("To Difference in Trial Balance")',
           'Closes when all <b>one-sided</b> errors are rectified',
           'Unclosed at year-end: Dr → <b>assets</b>, Cr → <b>liabilities</b> side of the BS'),
        ex('A: Suspense A/c is a permanent account. R: Suspense A/c is opened when the TB does not tally. ' + AR,
           ['A is false: it is temporary and closes once the errors are found', 'R is true'],
           '(d)'),
        trap='Debit total higher → Suspense goes on the CREDIT side (the shorter one).'))

    rows = [('Sales Book undercast', 'Suspense Dr / Sales'), ('Sales Book overcast', 'Sales Dr / Suspense'),
            ('Purchases Book undercast', 'Purchases Dr / Suspense'), ('Returns Out. Book undercast', 'Suspense Dr / Returns Out.'),
            ('Returns In. Book undercast', 'Returns In. Dr / Suspense'), ('Credit sale not posted to X', 'X Dr / Suspense')]
    cc(*[a for a, b in rows], *[b for a, b in rows])
    cite('Sales Book overcast by ₹1,000 — after TB, entry is: (a) Sales Dr / Suspense (b) Suspense Dr / Sales. → (a)',
         'Rectify after TB: Purchases Book undercast ₹600. → Purchases A/c Dr 600 To Suspense A/c 600.')
    C.append(card('c17-susp-entries', T[6],
        'After the TB: the standard rectifying entries for <b>casting</b> and <b>posting</b> errors.',
        tb(['Error', 'Entry'], [[a, f'<b>{b}</b>'] for a, b in rows]),
        ex('Sales Book overcast by ₹1,000 — after TB, the entry is: (a) Sales Dr / Suspense (b) Suspense Dr / Sales.',
           ['Sales was credited ₹1,000 too much → debit Sales', 'The other side is missing → Suspense'],
           '(a) Sales Dr / Suspense'),
        note='Ask: which account is short, and on which side? Fix it; the missing side is Suspense.'))

    var = 5000
    cite('B/R ₹5,000 from Varun posted to debit of Varun (after TB)', 'Suspense A/c Dr 10,000 To Varun 10,000',
         'Credit purchase of ₹3,000 from X posted to the debit of X\'s account. Rectification: (a) Suspense Dr / X 3,000 (b) Suspense Dr / X 6,000 (c) X Dr / Suspense 6,000. → (b)')
    C.append(card('c17-wrongside', T[6],
        'After TB: a bill receivable of ₹5,000 from Varun was posted to the <b>debit</b> of his account. Rectify.',
        h.je([('Suspense A/c', 2 * var)], [('Varun', 2 * var)], 'B/R posted to the wrong side of Varun\'s account') +
        ul('Posted on the <b>wrong side</b> → the rectification is <b>double</b> the amount',
           '₹5,000 to cancel the wrong debit + ₹5,000 to give the correct credit'),
        ex('Credit purchase of ₹3,000 from X posted to the debit of X\'s account. Rectification: (a) Suspense Dr / X 3,000 (b) Suspense Dr / X 6,000 (c) X Dr / Suspense 6,000.',
           ['X should have been credited 3,000 but was debited 3,000', f'Credit X 2 × 3,000 = {num(2 * 3000, 0)}; the other side is Suspense'],
           f'(b) Suspense Dr / X {num(near(2 * 3000, 6000), 0)}')))

    # Illustration 3 — Raghav Traders
    E3 = [([('Sales A/c', 2000)], [('Suspense A/c', 2000)]),
          ([('Furniture A/c', 8000)], [('Purchases A/c', 8000)]),
          ([('Suspense A/c', 900)], [('Mohan', 900)]),
          ([('Suspense A/c', 1200)], [('Kiran', 1200)]),
          ([('Salary A/c', 2700)], [('Suspense A/c', 2700)]),
          ([('Discount Allowed A/c', 250), ('Discount Received A/c', 250)], [('Suspense A/c', 500)]),
          ([('Drawings A/c', 1500)], [('Purchases A/c', 1500)]),
          ([('Usha', 600)], [('Asha', 600)])]
    for dr, cr in E3:
        h.je(dr, cr)
    sd, sc = suspense(E3)
    diff3 = near(sc - sd, 3100)          # the Suspense A/c must close: the opening difference is the balancing figure
    tot3 = near(sd + diff3, 5200)
    cite('Sales Book overcast by ₹2,000', 'credit sale of ₹4,500 to Mohan was posted to his account as ₹5,400',
         'return inwards of ₹1,200 from Kiran were not posted to his account', 'salary ₹3,000 was posted to Salary A/c as ₹300',
         'discount allowed ₹250 to Rita was credited to Discount Received A/c',
         'original difference = ₹3,100 (Dr balance; Cr total of TB was higher)', '5,200 5,200')
    C.append(card('c17-susp-ac', T[5],
        'Raghav Traders: after TB, the one-sided errors are Sales Book overcast ₹2,000 · Mohan debited ₹5,400 for ₹4,500 · returns inwards ₹1,200 not posted to Kiran · salary ₹3,000 posted as ₹300 · discount allowed ₹250 credited to Discount Received. Draw the Suspense A/c and find the original difference.',
        tb(['Dr.', '₹', 'Cr.', '₹'],
           [['To Difference in TB', f'<b>{num(diff3, 0)}</b>', 'By Sales', '2,000'],
            ['To Mohan', '900', 'By Salary', '2,700'],
            ['To Kiran', '1,200', 'By Discount Allowed', '250'],
            ['', '', 'By Discount Received', '250'],
            ['', f'<b>{num(tot3, 0)}</b>', '', f'<b>{num(sc, 0)}</b>']]) +
        ul('The opening difference is the <b>balancing figure</b>: the account must close'),
        ex('Find the original TB difference and which side of the TB was short.',
           [f'Cr side = 2,000 + 2,700 + 250 + 250 = {num(sc, 0)}', f'Dr side without the difference = 900 + 1,200 = {num(sd, 0)}',
            f'Difference = {num(sc, 0)} − {num(sd, 0)} = {num(diff3, 0)} (Dr balance)'],
           f'{R(diff3)}; the Cr total of the TB was higher (Dr column short)'),
        note='Discount allowed credited to Discount Received: debit BOTH accounts ₹250 → Suspense ₹500.'))

    nominal3 = {'Sales A/c', 'Purchases A/c', 'Salary A/c', 'Discount Allowed A/c', 'Discount Received A/c'}
    up3, down3 = profit_effect(E3, nominal3)
    np3 = near(62500 + up3 - down3, 66800)
    cite('profit before rectification was ₹62,500', 'Totals 72,000 5,200', 'Correct (adjusted) net profit = 72,000 − 5,200 66,800',
         'Errors (iii), (iv), (viii) involve only personal / real accounts or drawings → no effect on profit')
    cite('A nominal (expense/income) account is debited Profit decreases', 'A nominal account is credited Profit increases',
         'A: Rectifying "Vimal Dr / Vinod" does not affect profit. R: Both are personal accounts. → (a)')
    C.append(card('c17-profit-rule', T[7],
        'How does a rectifying entry change the <b>net profit</b>? State the rules and the formula.',
        tb(['Rectifying entry', 'Effect'],
           [['Nominal a/c <b>debited</b> (Salary Dr / Suspense)', 'profit <b>decreases</b>'],
            ['Nominal a/c <b>credited</b> (Furniture Dr / Purchases)', 'profit increases'],
            ['Nominal Dr and nominal Cr, same amount', 'no net effect'],
            ['Only real / personal / Suspense / Drawings', 'no effect']]) +
        '<div class="lt">Correct profit = Profit as per books + increases − decreases</div>',
        ex('A: Rectifying "Vimal Dr / Vinod" does not affect profit. R: Both are personal accounts. ' + AR,
           ['Only nominal accounts reach the P&amp;L', 'Vimal and Vinod are personal → no effect, and R gives the reason'],
           '(a)'),
        trap='Drawings is not nominal: "Drawings Dr / Office Expenses" raises profit only because Office Expenses is credited.'))

    C.append(card('c17-profit', T[7],
        'Raghav Traders (profit as per books ₹62,500): find the <b>correct net profit</b> after rectifying all eight errors.',
        tb(['Item', 'Increase', 'Decrease'],
           [['Profit as per books', '62,500', ''],
            ['(i) Sales reduced', '', '2,000'],
            ['(ii) Purchases reduced (furniture)', '8,000', ''],
            ['(v) Salary increased', '', '2,700'],
            ['(vi) Disc. allowed ↑, received ↓', '', '500'],
            ['(vii) Purchases reduced (drawings)', '1,500', ''],
            ['Totals', f'<b>{num(62500 + up3, 0)}</b>', f'<b>{num(down3, 0)}</b>']]) +
        f'<div class="lt">Correct net profit = {num(62500 + up3, 0)} − {num(down3, 0)} = <b>{R(np3)}</b></div>',
        ex('Why do errors (iii) Mohan, (iv) Kiran and (viii) Asha/Usha not appear in the statement?',
           ['Their entries touch only Suspense and personal accounts', 'No nominal account → no effect on profit'],
           'They involve only personal accounts and Suspense'),
        note='Go entry by entry: look only at the nominal account in it.'))

    # Illustration 4 — Pooja Enterprises: the Suspense must close
    E4 = [([('Suspense A/c', 700)], [('Purchases Return A/c', 700)]),
          ([('Sales A/c', 12000)], [('Machinery A/c', 12000)]),
          ([('Rent A/c', 4000)], [('Mr. Gupta', 4000)]),
          ([('Purchases A/c', 3600), ('Sales A/c', 3600)], [('Gopal', 7200)]),
          ([('Wages A/c', 1800)], [('Suspense A/c', 1800)]),
          ([('Suspense A/c', 2500)], [('Nisha', 2500)]),
          ([('Suspense A/c', 10000)], [('Varun', 10000)])]
    for dr, cr in E4:
        h.je(dr, cr)
    sd4, sc4 = suspense(E4)
    assert sd4 == sc4 + 11400            # opening Cr difference 11,400 + Wages 1,800 = the debits
    near(sd4, 13200)
    up4, down4 = profit_effect(E4, {'Purchases Return A/c', 'Sales A/c', 'Rent A/c', 'Purchases A/c', 'Wages A/c'})
    np4 = near(85000 + up4 - down4, 60700)
    cite('difference of ₹11,400 (excess debit) which was credited to Suspense A/c', 'Purchases Return Book was undercast by ₹700',
         'the total of Wages A/c ₹18,600 was carried forward as ₹16,800', 'cash paid to Nisha ₹2,500 was debited twice to her account',
         '13,200 13,200', 'Totals 85,700 25,000', 'Correct (adjusted) net profit = 85,700 − 25,000 60,700')
    C.append(card('c17-close', T[5],
        'Pooja Enterprises: TB difference ₹11,400 (excess debit) credited to Suspense. One-sided errors: Purchases Return Book undercast ₹700 · Wages total ₹18,600 carried forward as ₹16,800 · ₹2,500 paid to Nisha debited twice · B/R ₹5,000 from Varun posted to his debit. Does Suspense close?',
        tb(['Dr.', '₹', 'Cr.', '₹'],
           [['To Purchases Return', '700', 'By Difference in TB', '11,400'],
            ['To Nisha', '2,500', 'By Wages', num(18600 - 16800, 0)],
            ['To Varun', num(10000, 0), '', ''],
            ['', f'<b>{num(sd4, 0)}</b>', '', f'<b>{num(sc4 + 11400, 0)}</b>']]) +
        ul('Equal totals → <b>yes, it closes</b>: every one-sided error has been rectified'),
        ex(f'Net profit before rectification ₹85,000. The rectifications also include sale of old machinery ₹12,000 credited to Sales, rent ₹4,000 debited to the landlord, and Gopal\'s purchase in the Sales Book. Find the correct net profit.',
           [f'Increase: Purchases Return 700 → {num(85000 + up4, 0)}',
            f'Decrease: Sales 12,000 + Rent 4,000 + Purchases and Sales 7,200 + Wages 1,800 = {num(down4, 0)}',
            f'{num(85000 + up4, 0)} − {num(down4, 0)} = {num(np4, 0)}'],
           R(np4))))

    # Riya Traders case: the Suspense does not close
    cr_short = 2700
    k = near(8400 - 4800, 3600)
    left = near(k + 900 - cr_short, 1800)
    cite('Cr column was short by ₹2,700', 'Suspense A/c Dr 3,600 To Kunal 3,600', 'Suspense A/c Dr 900 To Returns Outwards A/c 900',
         'still Dr ₹1,800 → does not close')
    C.append(card('c17-notclose', T[5],
        'After rectifying the errors found, the Suspense A/c still shows a balance. What does it mean, and what do you do at year-end?',
        ul('Some one-sided errors are <b>still undiscovered</b>: keep looking',
           'If still open at year-end: Dr balance → <b>assets</b>, Cr balance → <b>liabilities</b>; carried forward'),
        ex('Case (Riya Traders): the TB\'s Cr column was short by ₹2,700 (put to Suspense). Errors: a sale of ₹4,800 to Kunal posted as ₹8,400; Returns Outwards Book undercast by ₹900. Does Suspense close?',
           [f'Suspense on the Cr side: By Difference {num(cr_short, 0)}',
            f'Kunal over-debited 8,400 − 4,800 = {num(k, 0)} → Suspense Dr {num(k, 0)} To Kunal',
            'Returns Outwards short → Suspense Dr 900 To Returns Outwards',
            f'Dr {num(k + 900, 0)} − Cr {num(cr_short, 0)} = Dr {num(left, 0)} left'],
           f'No: a Dr balance of {R(left)} remains (more errors to find)')))

    # ---------------- Next year ----------------
    E5 = [([('Suspense A/c', 1500)], [('Profit & Loss Adjustment A/c', 1500)]),
          ([('Profit & Loss Adjustment A/c', 5000)], [('Building A/c', 5000)]),
          ([('Profit & Loss Adjustment A/c', 2000)], [('Ravi', 2000)]),
          ([('Suspense A/c', 1800)], [('Profit & Loss Adjustment A/c', 1800)])]
    pla_dr = sum(a for dr, cr in E5 for n, a in dr if n.startswith('Profit'))
    pla_cr = sum(a for dr, cr in E5 for n, a in cr if n.startswith('Profit'))
    loss5 = near(pla_dr - pla_cr, 3700)
    near(suspense(E5)[0], 3300)
    cite('every nominal account in the rectifying entry is replaced by Profit & Loss Adjustment Account', 'Its balance is transferred to Capital A/c',
         'Sales Book undercast by ₹1,500', 'repairs ₹5,000 debited to Building A/c', 'credit purchase of ₹2,000 from Ravi was not recorded',
         'commission received ₹900 was posted to the debit of Commission Paid A/c', 'Capital A/c Dr. 3,700',
         'In the next year, nominal accounts in rectifying entries are replaced by: (a) Suspense A/c (b) Capital A/c (c) P&L Adjustment A/c. → (c)')
    C.append(card('c17-nextyear', T[8],
        'Errors of last year found <b>after</b> the final accounts were prepared (Neel): Sales Book undercast ₹1,500 · repairs ₹5,000 debited to Building · purchase ₹2,000 from Ravi not recorded · commission received ₹900 debited to Commission Paid. Rectify.',
        '<div class="lt">Last year\'s nominal accounts are closed, so every nominal account is replaced by <b>Profit &amp; Loss Adjustment A/c</b>; its balance goes to Capital.</div>' +
        jes(h, *[(dr, cr, '') for dr, cr in E5], ([('Capital A/c', loss5)], [('Profit & Loss Adjustment A/c', loss5)], 'net loss to Capital')),
        ex('Find the balance of the P&amp;L Adjustment A/c and the Suspense balance b/d.',
           [f'P&amp;L Adj. Dr: Building 5,000 + Ravi 2,000 = {num(pla_dr, 0)}',
            f'P&amp;L Adj. Cr: 1,500 + 1,800 = {num(pla_cr, 0)} → net loss {num(loss5, 0)} → Capital Dr',
            f'Suspense b/d (Cr) = 1,500 + 1,800 = {num(suspense(E5)[0], 0)}'],
           f'Net loss {R(loss5)} transferred to Capital; Suspense b/d {R(suspense(E5)[0])}'),
        note='Commission ₹900 debited instead of credited → credit ₹1,800 (twice).'))

    # ---------------- Trap cards ----------------
    C.append(trap('t17-wrongbook', T[1],
        work('A credit purchase of ₹3,600 from Gopal was entered in the Sales Book. Rectify after the TB.',
             ['The TB did not agree, so use Suspense', 'Purchases A/c Dr. 3,600 To Suspense A/c 3,600']),
        'A wrong subsidiary book is a two-sided error: the TB agrees on it, so Suspense is never used.',
        f'Purchases A/c Dr. 3,600 + Sales A/c Dr. 3,600 To Gopal <b>{num(2 * gop, 0)}</b>.'))

    C.append(trap('t17-double', T[6],
        work('After TB: B/R ₹5,000 from Varun posted to the debit of his account. Rectify.',
             ['Varun should be credited ₹5,000', 'Suspense A/c Dr. 5,000 To Varun 5,000']),
        'A wrong-side posting needs double the amount: cancel the wrong debit and give the credit.',
        f'Suspense A/c Dr. <b>{num(2 * var, 0)}</b> To Varun {num(2 * var, 0)}.'))

    C.append(trap('t17-drawings', T[7],
        work('Effect on profit of rectifying "goods ₹1,500 taken for personal use not recorded".',
             ['Entry: Drawings A/c Dr. 1,500 To Purchases A/c 1,500', 'Drawings is an expense account and is debited', 'Profit falls by ₹1,500']),
        'Drawings is not nominal; the nominal account here is Purchases, and it is credited.',
        'Purchases falls → profit <b>increases by ₹1,500</b>.'))

    C.append(trap('t17-side', T[5],
        work('The TB\'s debit total is ₹11,400 more than its credit total. Open the Suspense A/c.',
             ['Debits are bigger', 'So Suspense is debited: To Difference in TB 11,400']),
        'The difference goes on the SHORTER side: here the credit side.',
        'Suspense shows a <b>Cr</b> balance: By Difference in Trial Balance ₹11,400.'))

    C.append(trap('t17-nextyr', T[8],
        work('On 10 April 2027, last year\'s Sales Book undercast of ₹1,500 is found. Rectify.',
             ['Sales was short by ₹1,500', 'Suspense A/c Dr. 1,500 To Sales A/c 1,500']),
        'Last year\'s Sales A/c is already closed: in the next year use P&L Adjustment A/c.',
        'Suspense A/c Dr. 1,500 To <b>Profit &amp; Loss Adjustment A/c</b> 1,500.'))

    return C
