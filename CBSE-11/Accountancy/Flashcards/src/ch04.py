"""Ch 4 Bases of Accounting: revision cards. Definitions, merits, demerits and differences are tied to the verified Notes
(Accountancy/src/frag/ch04_detail.html, cheat sheet ch04_cheat.html) with h.cite(...). Every profit under the cash and the accrual
basis (Swati Traders, Dr Meera, the consultant, the tuition centre, the MCQ figures) is computed here from the given items and tied
to the figure the Notes print with h.near(...); the cash → accrual conversion is checked against both profits."""

CH = 4
TITLE = 'Bases of Accounting'
UNIT = '1'
TOPICS = [
    ('Meaning of basis', '4-1-meaning-of-basis-of-accounting'),
    ('Cash basis', '4-2-cash-basis-of-accounting'),
    ('Accrual basis', '4-3-accrual-mercantile-basis-of-accounting'),
    ('Cash vs accrual', '4-4-difference-between-cash-basis-and-accrual-ba'),
    ('Profit under each basis', '4-5-worked-illustrations-profit-under-each-basis'),
    ('Cash profit to accrual profit', '4-8-case-based-questions'),
]

GAPS = {
    'c04-cash': 'Cash revenues <b>received</b>',
    'c04-accrual': 'Revenue <b>earned</b>',
    'c04-opai': '<b>Accrued income</b>',
    'c04-convert': '− <b>outstanding expenses</b>',
    'c04-diff': '<b>Compulsory</b>',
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
    N, K = 'ch04_detail', 'ch04_cheat'
    cite = lambda *p: h.cite(N, *p)
    r0 = lambda x: h.rs(x, 0)
    n0 = lambda x: h.num(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Meaning ----------------
    cite('decides the point of time at which revenues and expenses are recorded', 'which year\'s profit they affect',
         'the cash basis and the accrual (mercantile) basis', 'hybrid basis', 'not in the CBSE syllabus',
         'Which fundamental accounting assumption of AS 1 relates to this chapter?', '(c) accrual')
    C.append(card('c04-meaning', T[0],
        'What does the <b>basis of accounting</b> decide? Name the bases.',
        '<div class="lt">The basis decides <b>when</b> revenues and expenses are recorded, and so <b>which year\'s profit</b> they affect.</div>' +
        ul('<b>Cash basis</b>: when money moves', '<b>Accrual (mercantile) basis</b>: when the right to receive or the obligation to pay arises',
           'A hybrid (mixed) basis exists in some books; it is not in the CBSE syllabus'),
        ex('Which fundamental accounting assumption of AS 1 relates to this chapter? (a) going concern (b) consistency (c) accrual (d) prudence.',
           ['AS 1 assumptions: going concern, consistency, accrual', 'This chapter is about the accrual basis'],
           '(c) accrual'),
        fig=h.fig(N, 0, 'Same sale, different year')))

    # ---------------- Cash basis ----------------
    cite('entries are made only when cash is received or paid', 'irrespective of the period to which they relate',
         'Cash revenues received − Cash expenses paid', 'doctors, lawyers, chartered accountants', 'non-profit organisations',
         'The cash basis is commonly used by', '(b) doctors and lawyers')
    C.append(card('c04-cash', T[1],
        'What is the <b>cash basis</b>? Who uses it?',
        '<div class="lt">Entries are made <b>only when cash is received or paid</b>, whatever period the item relates to. Credit items wait until cash moves.</div>'
        '<div class="lt" style="margin-top:6px">Profit = Cash revenues <b>received</b> − Cash expenses paid</div>' +
        ul('Used by professionals (doctors, lawyers, CAs), small traders and non-profit organisations (Receipts &amp; Payments A/c)'),
        ex('The cash basis is commonly used by (a) companies (b) doctors and lawyers (c) banks (d) insurance companies.',
           ['Companies must use the accrual basis', 'Professionals with mostly cash dealings may use the cash basis'],
           '(b) doctors and lawyers')))

    cite('Simple', 'Objective', 'Profit is backed by actual cash', 'Does not show the true profit or loss',
         'Violates the matching and revenue recognition concepts', 'Not accepted under the Companies Act 2013',
         'profit can be manipulated by delaying/advancing payments', 'Under the cash basis, outstanding expenses are', 'Ans (b)')
    C.append(card('c04-cash-md', T[1],
        'State the <b>merits</b> and <b>demerits</b> of the cash basis.',
        ul('<b>Merits</b>: simple (no adjustments) · objective (no estimates) · suits small firms · profit backed by cash',
           '<b>Demerits</b>: no true profit · violates matching and revenue recognition · Balance Sheet incomplete (no debtors, creditors, outstanding items) · not accepted for companies · profit can be manipulated by timing payments'),
        ex('Under the cash basis, outstanding expenses are (a) recorded (b) not recorded (c) shown as liability (d) added to expenses.',
           ['Outstanding = not yet paid', 'Cash basis records only what is paid'],
           '(b) not recorded')))

    # ---------------- Accrual basis ----------------
    cite('revenues and costs are recognised as they are earned or incurred', 'when the right to receive or the obligation to pay arises',
         'Revenue earned during the year − Expenses incurred during the year', 'records both cash and credit transactions',
         'The Companies Act 2013 requires companies to follow', 'Ans (b)', 'Sec. 128, Companies Act 2013')
    C.append(card('c04-accrual', T[2],
        'What is the <b>accrual (mercantile) basis</b>?',
        '<div class="lt">Revenues and costs are recorded when <b>earned or incurred</b> (the right to receive or the obligation to pay arises), not when money moves. Cash and credit items both.</div>'
        '<div class="lt" style="margin-top:6px">Profit = Revenue <b>earned</b> − Expenses incurred (during the year)</div>',
        ex('The Companies Act 2013 requires companies to follow (a) cash basis (b) accrual basis (c) hybrid basis (d) any basis.',
           ['Sec. 128: accrual basis and double entry'], '(b) accrual basis'),
        note='Accrual is also a fundamental accounting assumption under AS 1.'))

    cite('Shows the true and fair profit/loss of the period', 'Follows matching and revenue recognition concepts', 'Helps comparison between periods',
         'More complex', 'Involves estimates and judgement', 'a profitable firm can still be short of cash',
         'A: A business may earn a profit under the accrual basis yet be short of cash. R: Accrual profit includes credit sales not yet collected. Ans (a)')
    C.append(card('c04-acc-md', T[2],
        'State the <b>merits</b> and <b>demerits</b> of the accrual basis.',
        ul('<b>Merits</b>: true and fair profit · follows matching and revenue recognition · true Balance Sheet · legally required (Sec. 128; AS 1) · helps comparison',
           '<b>Demerits</b>: complex · needs estimates and judgement · profit may not be in cash yet · estimates can be manipulated'),
        ex('A: A business may earn a profit under the accrual basis yet be short of cash. R: Accrual profit includes credit sales not yet collected. ' + AR,
           ['A is true', 'R is true and explains A: profit counts sales whose cash has not come in'],
           '(a)')))

    cite('Accrual adds the four adjustments', 'repaid expense', 'ccrued income', ' OPAI ',
         'Which of these is not an accrual adjustment?', '(c) cash sales',
         'Name the four items ignored under cash basis. Outstanding expenses, prepaid expenses, accrued income, income received in advance.')
    C.append(card('c04-opai', T[2],
        'Name the <b>four accrual items</b> that the cash basis ignores.',
        ul('<b>Outstanding</b> expenses (incurred, not paid)', '<b>Prepaid</b> expenses (paid for next year)', '<b>Accrued income</b> (earned, not received)',
           'Income received in <b>advance</b> (received, not earned)') + mn('"OPAI"'),
        ex('Which of these is not an accrual adjustment? (a) prepaid rent (b) accrued interest (c) cash sales (d) outstanding wages.',
           ['(a), (b), (d) are O-P-A items', 'Cash sales are recorded the same way under both bases'],
           '(c) cash sales'),
        note='CASH = "when money moves" · ACCRUAL = "when the right or obligation arises".'))

    cite('Accrual basis follows which concept?', '(b) matching',
         'A: Accrual basis gives a true picture of profit. R: It records revenue when earned and expenses when incurred. Ans (a)')
    C.append(card('c04-true', T[2],
        'Why does the accrual basis show the <b>true profit</b>? Which concepts does it follow?',
        ul('It records revenue when <b>earned</b> and expenses when <b>incurred</b>, in the same period',
           'So it follows the <b>matching</b> and <b>revenue recognition</b> concepts', 'The cash basis ignores both'),
        ex('A: Accrual basis gives a true picture of profit. R: It records revenue when earned and expenses when incurred. ' + AR,
           ['A is true', 'R is true and is exactly why the profit is true (matching)'],
           '(a)'),
        note='MCQ: the accrual basis follows the matching concept.'))

    # ---------------- Cash vs accrual ----------------
    cite('Only when cash is received or paid', 'Recorded (cash and credit both)', 'Not recorded — no adjustments',
         'Compulsory for companies; recognised by AS 1', 'Professionals, small traders, NPOs', 'Which statement is true?',
         '(c) Accrual basis records both cash and credit transactions', 'Ans (c)')
    C.append(card('c04-diff', T[3],
        'Distinguish between the <b>cash basis</b> and the <b>accrual basis</b>.',
        tbl(['Basis', 'Cash', 'Accrual'],
            [('Recorded when', 'Cash moves', 'Earned / incurred'), ('Credit items', 'Not recorded', 'Recorded'),
             ('Adjustments', 'Not made', 'OPAI'), ('Profit', 'Not true profit', 'True profit'),
             ('Concepts', 'Ignores matching', 'Follows matching'), ('Law', 'Not for companies', '<b>Compulsory</b> for companies'),
             ('Suits', 'Professionals, NPOs', 'All businesses')]),
        ex('Which statement is true? (a) Cash basis shows true profit (b) Accrual basis records only cash transactions (c) Accrual basis records both cash and credit transactions (d) Cash basis requires adjustments.',
           ['(a) false: cash basis ignores OPAI items', '(b) false and (d) false: the other way round'],
           '(c)'),
        trap='Cash sales and cash purchases are the same under both bases.'))

    cite('rent of March 2027 paid in April 2027', 'cash sales on 10 Jan 2027', 'commission for 2026-27 received in advance in 2025-26',
         'insurance paid in March 2027 for 2027-28', 'interest for 2026-27 due but not received',
         '(i) A only (outstanding expense). (ii) B — both.', '(iv) C only', '(v) A only (accrued income)')
    C.append(card('c04-which', T[3],
        'Recorded in 2026-27 under the cash basis, the accrual basis, or both? How do you decide?',
        ul('Ask two questions: did <b>cash move</b> in 2026-27? Was it <b>earned / incurred</b> in 2026-27?',
           'Cash only → <b>C</b> · earned only → <b>A</b> · both → <b>B</b>'),
        ex('(i) rent of March 2027 paid in April 2027 (ii) cash sales on 10 Jan 2027 (iii) commission for 2026-27 received in advance in 2025-26 '
           '(iv) insurance paid in March 2027 for 2027-28 (v) interest for 2026-27 due but not received.',
           ['(i) incurred now, paid later → A (outstanding)', '(ii) cash and earned now → B', '(iii) earned now, cash last year → A',
            '(iv) paid now for next year → C (prepaid under accrual)', '(v) earned, not received → A (accrued)'],
           '(i) A (ii) B (iii) A (iv) C (v) A')))

    cite('Arun, a lawyer, records fees only when clients pay', 'software subscription', 'Arun — cash basis; Bina — accrual basis',
         'Shown as prepaid expense (current asset)', 'expensed in 2027-28',
         'Sec. 128 of the Companies Act 2013 requires companies to follow the accrual basis and double-entry system')
    C.append(card('c04-case', T[3],
        'Case drill: how do you spot the basis a person follows?',
        ul('"Records fees only when clients pay" → <b>cash basis</b>', '"Records sales when invoices are raised" → <b>accrual basis</b>',
           'A company can never use the cash basis (Sec. 128)'),
        ex('Arun, a lawyer, records fees only when clients pay; in March 2027 he finished a ₹60,000 case, to be paid in May. Bina\'s private company records sales when invoiced and paid ₹24,000 in March for the next 12 months\' software. '
           'Name each basis; treat the ₹60,000 and the ₹24,000; can Bina switch to Arun\'s basis?',
           ['Arun: cash basis → ₹60,000 recorded in 2027-28 when received', 'Bina: accrual basis → ₹24,000 is a prepaid expense (current asset), an expense of 2027-28',
            'No switch: Sec. 128 requires companies to use the accrual basis'],
           'Arun cash, Bina accrual · ₹60,000 in 2027-28 · ₹24,000 prepaid · no')))

    # ---------------- Profit under each basis: Swati Traders ----------------
    sales, unpaid, old_dr, pur = 500000, 80000, 30000, 240000
    sal, sal_os, rent, rent_pre, com, com_adv, intr = 120000, 10000, 66000, 6000, 15000, 3000, 4000
    rec = near((sales - unpaid) + old_dr + com, 465000)
    pay = near(pur + (sal - sal_os) + rent, 416000)
    cash_p = near(rec - pay, 49000)
    rev = near(sales + (com - com_adv) + intr, 516000)
    exp = near(pur + sal + (rent - rent_pre), 420000)
    acc_p = near(rev - exp, 96000)
    cite('Total sales ₹5,00,000, of which ₹80,000 was still to be received on 31 March 2027', '₹30,000 was collected from debtors of the previous year',
         'Purchases ₹2,40,000 (all paid in cash; no stock left)', 'Salary for the year ₹1,20,000, of which ₹10,000 is outstanding',
         'Rent paid ₹66,000, which includes ₹6,000 for April 2027', 'Commission received ₹15,000, of which ₹3,000 relates to 2027-28',
         'Interest of ₹4,000 earned for 2026-27 has not been received')
    q1 = ('Swati Traders, 2026-27: sales ₹5,00,000 (₹80,000 still to be received); ₹30,000 collected from last year\'s debtors; purchases ₹2,40,000 paid; '
          'salary ₹1,20,000 (₹10,000 outstanding); rent paid ₹66,000 (₹6,000 for April 2027); commission received ₹15,000 (₹3,000 for 2027-28); interest ₹4,000 earned, not received.')
    C.append(card('c04-cashprofit', T[4],
        'How do you work out profit under the <b>cash basis</b>? What goes in, what stays out?',
        ul('<b>In</b>: every rupee actually received or paid this year, whatever year it relates to (old debtors collected, advances, old dues paid)',
           '<b>Out</b>: anything not yet received or paid (credit sales unpaid, outstanding expenses, accrued income)',
           'Profit = total cash receipts − total cash payments'),
        ex(q1 + ' Find the cash-basis profit.',
           [f'Receipts = ({n0(sales)} − {n0(unpaid)}) + {n0(old_dr)} + {n0(com)} = {r0(rec)}',
            f'Payments = {n0(pur)} + ({n0(sal)} − {n0(sal_os)}) + {n0(rent)} = {r0(pay)}',
            f'Profit = {n0(rec)} − {n0(pay)} = {r0(cash_p)}'],
           r0(cash_p))))

    C.append(card('c04-accprofit', T[4],
        'How do you work out profit under the <b>accrual basis</b>? What goes in, what stays out?',
        ul('<b>In</b>: all revenue earned and all expenses incurred this year, cash or credit',
           '<b>Out</b>: receipts and payments that belong to <b>other years</b> (old debtors, advances, prepaid parts)',
           'Profit = revenue earned − expenses incurred'),
        ex(q1 + ' Find the accrual-basis profit.',
           [f'Revenue = {n0(sales)} + ({n0(com)} − {n0(com_adv)}) + {n0(intr)} = {r0(rev)}',
            f'Expenses = {n0(pur)} + {n0(sal)} + ({n0(rent)} − {n0(rent_pre)}) = {r0(exp)}',
            f'Profit = {n0(rev)} − {n0(exp)} = {r0(acc_p)}; the {r0(old_dr)} from old debtors is last year\'s revenue'],
           r0(acc_p))))

    tot, cs, coll = 400000, 150000, 210000
    acc_rev = near(tot, 400000); cash_rev = near(cs + coll, 360000)
    cite('Total sales ₹4,00,000, cash sales ₹1,50,000; collections from debtors during the year ₹2,10,000 (all current year)',
         'Revenue under accrual basis =', 'Ans (b) — 1,50,000 + 2,10,000')
    C.append(card('c04-revenue', T[4],
        'Sales revenue under each basis: which figure do you take?',
        ul('<b>Accrual</b>: total sales of the year (cash + credit), collected or not', '<b>Cash</b>: cash sales + money actually collected from debtors'),
        ex(f'Total sales {r0(tot)}, cash sales {r0(cs)}; collections from debtors {r0(coll)} (all current year). Find revenue under the accrual and the cash basis.',
           [f'Accrual: total sales = {r0(acc_rev)} (MCQ answer b)', f'Cash: {n0(cs)} + {n0(coll)} = {r0(cash_rev)} (MCQ answer b)'],
           f'Accrual {r0(acc_rev)} · cash {r0(cash_rev)}')))

    fe, fr_, fold, ex_, ex_os, ex_old = 360000, 310000, 25000, 140000, 20000, 12000
    m_rec = near(fr_ + fold, 335000); m_pay = near((ex_ - ex_os) + ex_old, 132000)
    m_cash = near(m_rec - m_pay, 203000); m_acc = near(fe - ex_, 220000)
    cite('Dr. Meera\'s fees earned in 2026-27 were ₹3,60,000, of which she received ₹3,10,000', 'She also received ₹25,000 for fees of 2025-26',
         'Her expenses for 2026-27 were ₹1,40,000, of which ₹20,000 remained unpaid', 'she also paid ₹12,000 of 2025-26\'s outstanding expenses',
         'income = ₹2,03,000', '₹2,20,000 (previous-year receipts and payments ignored)')
    C.append(card('c04-meera', T[4],
        'A professional\'s income: how do last year\'s fees and last year\'s expenses paid now affect each basis?',
        ul('<b>Cash basis</b>: include them (cash moved this year)', '<b>Accrual basis</b>: ignore them (they belong to last year)'),
        ex(f'Dr Meera: fees earned in 2026-27 {r0(fe)}, received {r0(fr_)}; also received {r0(fold)} of 2025-26 fees. Expenses of 2026-27 {r0(ex_)}, {r0(ex_os)} unpaid; '
           f'also paid {r0(ex_old)} of 2025-26 expenses. Find income under both bases.',
           [f'Cash receipts = {n0(fr_)} + {n0(fold)} = {n0(m_rec)}; payments = ({n0(ex_)} − {n0(ex_os)}) + {n0(ex_old)} = {n0(m_pay)}',
            f'Cash income = {n0(m_rec)} − {n0(m_pay)} = {r0(m_cash)}', f'Accrual income = {n0(fe)} − {n0(ex_)} = {r0(m_acc)}'],
           f'Cash {r0(m_cash)} · accrual {r0(m_acc)}')))

    f_rec, f_old, f_adv, f_due = 240000, 20000, 15000, 30000
    e_pd, e_old, e_pre, e_os = 110000, 8000, 5000, 12000
    c_cash = near(f_rec - e_pd, 130000)
    c_fee = near(f_rec - f_old - f_adv + f_due, 235000); c_exp = near(e_pd - e_old + e_os - e_pre, 109000)
    c_acc = near(c_fee - c_exp, 126000)
    cite('received fees of ₹2,40,000, which included ₹20,000 relating to 2025-26 and ₹15,000 received in advance for 2027-28',
         'Fees of ₹30,000 for 2026-27 were still to be received', 'Expenses paid ₹1,10,000 included ₹8,000 for 2025-26 and ₹5,000 prepaid for 2027-28',
         'expenses of ₹12,000 for 2026-27 are outstanding', 'Cash basis = 2,40,000 − 1,10,000 = ₹1,30,000', 'income = ₹1,26,000')
    C.append(card('c04-consult', T[4],
        'Adjusting receipts and payments to the accrual basis: what do you add and take off?',
        ul('<b>Fees earned</b> = received − last year\'s − next year\'s (advance) + this year\'s still due',
           '<b>Expenses incurred</b> = paid − last year\'s − next year\'s (prepaid) + this year\'s outstanding'),
        ex(f'A consultant received fees {r0(f_rec)} (incl. {r0(f_old)} for 2025-26 and {r0(f_adv)} advance for 2027-28); {r0(f_due)} of 2026-27 fees still due. '
           f'Expenses paid {r0(e_pd)} (incl. {r0(e_old)} for 2025-26 and {r0(e_pre)} prepaid); {r0(e_os)} outstanding. Find income under both bases.',
           [f'Cash = {n0(f_rec)} − {n0(e_pd)} = {r0(c_cash)}',
            f'Fees earned = {n0(f_rec)} − {n0(f_old)} − {n0(f_adv)} + {n0(f_due)} = {n0(c_fee)}',
            f'Expenses = {n0(e_pd)} − {n0(e_old)} + {n0(e_os)} − {n0(e_pre)} = {n0(c_exp)}', f'Accrual = {n0(c_fee)} − {n0(c_exp)} = {r0(c_acc)}'],
           f'Cash {r0(c_cash)} · accrual {r0(c_acc)}')))

    # ---------------- Cash profit → accrual profit ----------------
    conv = cash_p + unpaid - old_dr - com_adv + intr - sal_os + rent_pre
    near(conv, 96000)
    assert conv == acc_p
    # the same conversion also reproduces Dr Meera's and the consultant's accrual income from their cash income
    assert m_cash + (fe - fr_) - fold - ex_os + ex_old == m_acc
    assert c_cash + f_due - f_old - f_adv - e_os + e_pre + e_old == c_acc
    h.cite(K, '+ accrued income / current-year credit sales unpaid', '− income received in advance / old dues collected',
           '− outstanding expenses (current year)', '+ prepaid expenses', '+ old expenses paid this year')
    cite('Profit as per cash basis', 'Add: credit sales of this year not yet received (debtors)', 'Less: cash received from last year\'s debtors',
         'Less: commission received in advance', 'Add: accrued interest', 'Less: outstanding salary', 'Add: prepaid rent')
    C.append(card('c04-convert', T[5],
        'How do you convert <b>cash profit</b> into <b>accrual profit</b>?',
        '<div class="lt">Accrual profit = Cash profit<br>+ accrued income / this year\'s credit sales unpaid<br>− income received in advance / old dues collected<br>'
        '− <b>outstanding expenses</b> (this year)<br>+ prepaid expenses<br>+ old expenses paid this year</div>',
        ex(f'Swati Traders: cash profit {r0(cash_p)}. Unpaid credit sales {r0(unpaid)}; old debtors collected {r0(old_dr)}; commission in advance {r0(com_adv)}; '
           f'accrued interest {r0(intr)}; outstanding salary {r0(sal_os)}; prepaid rent {r0(rent_pre)}. Find accrual profit.',
           [f'{n0(cash_p)} + {n0(unpaid)} − {n0(old_dr)} − {n0(com_adv)}', f'+ {n0(intr)} − {n0(sal_os)} + {n0(rent_pre)}',
            f'= {r0(conv)}, the same as the accrual profit worked directly'],
           r0(conv)),
        note='Earned but not received → add; received but not earned → take off. Incurred but not paid → take off; paid but not incurred → add.'))

    cp2, fo2, fa2, ro2, pi2 = 180000, 22000, 14000, 9000, 3000
    ap2 = near(cp2 + fo2 - fa2 - ro2 + pi2, 182000)
    cite('A tuition centre\'s cash profit for 2026-27 was ₹1,80,000', 'Fees outstanding for the year ₹22,000; fees received in advance ₹14,000; rent outstanding ₹9,000; prepaid insurance ₹3,000',
         '1,80,000 + 22,000 − 14,000 − 9,000 + 3,000 = ₹1,82,000')
    C.append(card('c04-tuition', T[5],
        'Signs in the conversion: which items are <b>added</b> to cash profit and which are <b>taken off</b>?',
        tbl(['Item', 'Sign'],
            [('Income due, not received', '+'), ('Income received in advance', '−'), ('Expense outstanding', '−'), ('Expense prepaid', '+')]),
        ex(f'A tuition centre\'s cash profit {r0(cp2)}. Fees outstanding {r0(fo2)}; fees received in advance {r0(fa2)}; rent outstanding {r0(ro2)}; prepaid insurance {r0(pi2)}. Find accrual profit.',
           [f'{n0(cp2)} + {n0(fo2)} − {n0(fa2)} − {n0(ro2)} + {n0(pi2)}', f'= {r0(ap2)}'],
           r0(ap2))))

    # ---------------- 🪤 trap cards ----------------
    wrong_rev = sales + old_dr + (com - com_adv) + intr
    cite('Under accrual, ignore receipts/payments relating to other years')
    C.append(trap('t04-olddebtors', T[4],
        work(f'Swati Traders: sales {r0(sales)}; {r0(old_dr)} collected from last year\'s debtors; commission earned {r0(com - com_adv)}; accrued interest {r0(intr)}. Total revenue on the accrual basis?',
             [f'Sales {n0(sales)} + old debtors {n0(old_dr)}', f'+ commission {n0(com - com_adv)} + interest {n0(intr)}', f'Revenue = {r0(wrong_rev)}']),
        'Money from last year\'s debtors is last year\'s revenue: the accrual basis ignores it.',
        f'Revenue = {n0(sales)} + {n0(com - com_adv)} + {n0(intr)} = <b>{r0(rev)}</b>.'))

    sp, s_old, s_os = 90000, 6000, 9000
    s_acc = near(sp - s_old + s_os, 93000)
    cite('Salary paid ₹90,000 includes ₹6,000 for last year; ₹9,000 outstanding for the current year', 'Ans (b) — 90,000 − 6,000 + 9,000')
    C.append(trap('t04-salary', T[4],
        work(f'Salary paid {r0(sp)} includes {r0(s_old)} for last year; {r0(s_os)} is outstanding for this year. Salary expense on the accrual basis?',
             [f'Salary paid = {n0(sp)}', 'Accrual adds the outstanding amount', f'Expense = {n0(sp)} + {n0(s_os)} = {r0(sp + s_os)}']),
        'Last year\'s salary paid now must also be taken OFF: it is not this year\'s expense.',
        f'{n0(sp)} − {n0(s_old)} + {n0(s_os)} = <b>{r0(s_acc)}</b> (option b).'))

    cite('Under cash, include them — cash received is income whatever year it relates to',
         'A: Under cash basis, income received in advance is treated as income of the year of receipt. R: Cash basis records income when cash is received. Ans (a)')
    C.append(trap('t04-advance', T[1],
        work(f'Cash basis: commission received {r0(com)}, of which {r0(com_adv)} relates to next year. Commission income this year?',
             ['The advance belongs to next year', f'Income = {n0(com)} − {n0(com_adv)} = {r0(com - com_adv)}']),
        'That is the accrual treatment. Under the cash basis all cash received is this year\'s income, advance or not.',
        f'Cash basis: <b>{r0(com)}</b>. (Accrual basis: {r0(com - com_adv)}.)'))

    cite('Capital introduced, loans and drawings are not revenue/expense under either basis')
    C.append(trap('t04-capital', T[1],
        work('Cash basis: the owner brought in additional capital ₹50,000 and took a bank loan ₹1,00,000. Add them to cash receipts for profit?',
             ['Cash basis counts all cash received', 'Both amounts came in as cash', 'Answer: yes, add ₹1,50,000 to receipts']),
        'Capital, loans and drawings are never revenue or expense, under either basis.',
        'Leave them out: profit counts only <b>revenue</b> receipts and <b>expense</b> payments.'))

    cite('A: Accrual basis requires estimates. R: Cash basis follows the matching concept. Ans (c)')
    C.append(trap('t04-ar', T[3],
        work('A: Accrual basis requires estimates. R: Cash basis follows the matching concept. ' + AR,
             ['A is true: provisions are estimates', 'R sounds like a merit of a basis', 'Answer: (b)']),
        'R is false: the cash basis IGNORES matching; only the accrual basis follows it.',
        '<b>(c)</b>: A true, R false.'))

    return C
