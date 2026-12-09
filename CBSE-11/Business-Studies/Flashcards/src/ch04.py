"""Ch 4 Business Services: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch04_detail.html) with h.cite(...): the build stops if a name, list item, figure or answer is not in the
Notes. The numbers (MOD sweep, overdraft, indemnity, contribution, RTGS / IMPS / draft limits) are computed here and tied to the
figures the Notes print with h.near. Sample questions are the Notes' own MCQs, Assertion–Reason items and cases; trap cards come
from the Notes' Trap boxes."""

CH = 4
TITLE = 'Business Services'
UNIT = '4'
TOPICS = [
    ('Services and the five I\'s', '4-2-nature-characteristics-of-services-the-five-'),
    ('Goods vs services; types', '4-2-1-difference-between-services-and-goods'),
    ('Bank accounts', '4-4-1-types-of-bank-accounts'),
    ('Draft, overdraft, cash credit', '4-4-2-banking-services-bank-draft-bank-overdraft'),
    ('E-banking and digital payments', '4-5-e-banking-and-digital-payments'),
    ('Principles of insurance', '4-6-1-principles-of-insurance'),
    ('Types of insurance', '4-6-2-types-of-insurance'),
    ('Postal and telecom services', '4-7-communication-services'),
    ('Read once: banks, warehouses, schemes', '4-8-transportation-and-warehousing-not-in-2026-2'),
]

GAPS = {
    'c04-5i': '<b>Inseparability</b>',
    'c04-acc': '<b>Current</b>: businesses',
    'c04-dd': '<b>3 months</b>',
    'c04-neft': '₹2,00,000',
    'c04-ins': '<b>Subrogation</b>',
    'c04-lfm': 'At loss only',
    'c04-tel': '<b>VSAT</b>',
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
    card, ex, trap, work = h.card, h.ex, h.trap, h.work
    N = 'ch04_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    R = lambda x: h.rs(x, 0)
    C = []

    # ---------------- Services, 5 I's ----------------
    cite('separately identifiable, essentially intangible activities that satisfy wants',
         'not necessarily linked to the sale of a product or another service', 'you can consult a doctor, you cannot buy the doctor',
         'involves transfer of ownership from seller to customer', 'Business services', 'Social services', 'Personal services',
         'an NGO\'s free eye camp in Salem', 'tourism, recreation, restaurants, beauty parlours',
         'Health camps run by an NGO for slum dwellers are', 'Ans (b)')
    C.append(card('c04-def', T[0],
        'Define <b>services</b> and <b>goods</b>. Name the three <b>types of services</b>.',
        '<div class="lt"><b>Services</b> = separately identifiable, essentially <b>intangible</b> activities that satisfy wants, not necessarily linked to the sale of a product. '
        '<b>Goods</b> = physical products whose <b>ownership is transferred</b> to the buyer.</div>' +
        ul('<b>Business</b> services: banking, insurance, transport, warehousing, communication',
           '<b>Social</b> services: voluntary, for social goals, at cost (NGO eye camp, health centre)',
           '<b>Personal</b> services: differ with provider and customer (tourism, restaurants, beauty parlours)'),
        ex('Health camps run by an NGO for slum dwellers are (a) business (b) social (c) personal (d) e-services.',
           ['Run voluntarily for better living of weaker sections', 'That is a social service'],
           '(b) social'),
        note='You can consult a doctor; you cannot buy the doctor: a service gives no ownership.'))

    cite('Intangibility', 'Inconsistency', 'Inseparability', 'Inventory (less)', 'Involvement', 'Glow Studio',
         'result depends on which stylist attends to them', 'must sit in the chair while the spa is done',
         'she can ask for a lighter or stronger treatment as it goes on', 'chairs stay empty, and those hours are simply lost',
         'cannot see or test the treatment', 'A: Services cannot be stored for future use. R: Services are perishable. Ans (a)')
    C.append(card('c04-5i', T[0],
        'State the <b>five characteristics</b> (5 I\'s) of services, with an example each.',
        ul('<b>Intangibility</b>: cannot be touched or seen; only experienced (dentist\'s treatment)',
           '<b>Inconsistency</b>: no standard product; each customer\'s demand differs (mobile plans)',
           '<b>Inseparability</b>: produced and consumed together (haircut)',
           '<b>Inventory (less)</b>: perishable, cannot be stored (empty seat on today\'s flight)',
           '<b>Involvement</b>: customer takes part in delivery (pizza toppings, self-service)') +
        mn('Touch? No. Same? No. Separate? No. Store? No. Join in? Yes.'),
        ex('"Glow Studio" salon: results depend on the stylist; the customer sits in the chair during the spa; she can ask for a lighter treatment; empty Monday chairs are simply lost; '
           'customers cannot see or test the treatment first. Identify the characteristics.',
           ['"depends on which stylist" → inconsistency; "sit in the chair" → inseparability', '"ask for a lighter treatment" → involvement',
            '"chairs … simply lost" → inventory (less); "cannot see or test" → intangibility'],
           'Inconsistency, inseparability, involvement, inventory (less), intangibility (any four)'),
        note='A–R: services cannot be stored because they are perishable: (a).'))

    # ---------------- Goods vs services ----------------
    cite('An activity or process', 'A physical object', 'Heterogeneous — differ each time', 'Homogeneous — standardised',
         'Produced and consumed together', 'Cannot be stored (the train journey)', 'Can be stored (the train ticket)',
         'Customer takes part in delivery', 'No transfer of ownership', 'Ownership is transferred to the buyer',
         'services are performed',
         'Production and consumption of a service taking place together is', 'Ans (a)')
    C.append(card('c04-gs', T[1],
        'Distinguish between <b>goods</b> and <b>services</b>.',
        tbl(['Basis', 'Services', 'Goods'],
            [('Nature', 'Activity / process', 'Physical object'), ('Type', 'Heterogeneous', 'Homogeneous'),
             ('Tangibility', 'Intangible', 'Tangible'), ('Consistency', 'Differs per customer', 'Standardised'),
             ('Production', 'With consumption', 'Separate'), ('Inventory', 'Cannot be stored', 'Can be stored'),
             ('Involvement', 'Customer takes part', 'No part at delivery'), ('Ownership', 'Not transferred', 'Transferred')]),
        ex('Production and consumption of a service taking place together is (a) inseparability (b) intangibility (c) involvement (d) inconsistency.',
           ['A haircut is "produced" while you sit in the chair', 'Production and consumption cannot be separated'],
           '(a) inseparability'),
        note='"Goods are produced, services are performed." Key differences: no transfer of ownership; provider and customer both present.'))

    # ---------------- Bank accounts ----------------
    cite('Banking Regulation Act 1949', 'for the purpose of lending or investment', 'deposits of money from the public',
         'Save, Circulate, Repeat, Freeze, Mix', 'Savings account', 'Current account', 'Recurring deposit (RD) account', 'Fixed deposit (FD) account',
         'Multiple option deposit (MOD) account', 'No interest is paid', 'usually 6 months to 10 years', '7 days to 10 years',
         'No interest is paid on a', '(b) current account')
    C.append(card('c04-acc', T[2],
        'What is <b>banking</b>? Name the <b>five types of bank accounts</b> and who each suits.',
        '<div class="lt"><b>Banking</b> (Banking Regulation Act 1949) = accepting deposits from the public for lending or investment, repayable on demand or otherwise and withdrawable by cheque, draft or order.</div>' +
        ul('<b>Savings</b>: individuals; modest interest; some withdrawal limits', '<b>Current</b>: businesses with many daily transactions; <b>no interest</b>; overdraft',
           '<b>Recurring deposit</b>: fixed sum every month (6 months – 10 years)', '<b>Fixed deposit</b>: lump sum for a term (7 days – 10 years); highest interest',
           '<b>Multiple option deposit</b>: savings linked to FD; surplus swept into FD') +
        mn('"Save, Circulate, Repeat, Freeze, Mix"'),
        ex('No interest is paid on a (a) savings account (b) current account (c) recurring deposit (d) fixed deposit.',
           ['A current account is for frequent business transactions', 'Banks are not allowed to pay interest on it'],
           '(b) current account'),
        note='Book note: RBI freed the savings rate on 25 Oct 2011; each bank now fixes its own.'))

    cite('Any time, any amount', 'Fixed sum every month', 'Once, lump sum', 'Highest of these', 'High (like FD)', 'FD rate on swept amount',
         'On maturity (premature with penalty)', 'A: A current account is suitable for businessmen. R: A current account pays a high rate of interest. Ans (c)')
    C.append(card('c04-acc-tbl', T[2],
        'Compare the five accounts on <b>deposit, withdrawal and interest</b>.',
        tbl(['Account', 'Deposit', 'Withdrawal', 'Interest'],
            [('Savings', 'Any time', 'Any time, some limits', 'Low'), ('Current', 'Any time', 'Any time, no limit', 'Nil'),
             ('Recurring', 'Fixed sum monthly', 'On maturity*', 'High (like FD)'), ('Fixed', 'Once, lump sum', 'On maturity*', 'Highest'),
             ('MOD', 'Any time; surplus → FD', 'Any time; FD units broken', 'FD rate on swept part')]) +
        '<div class="lt" style="margin-top:6px">* premature withdrawal allowed with a penalty (part of the interest lost)</div>',
        ex('A: A current account is suitable for businessmen. R: A current account pays a high rate of interest. ' + AR,
           ['A is true: unlimited daily transactions and overdraft', 'R is false: no interest is paid on a current account'],
           '(c)')))

    lim_, bal, chq, unit = 25000, 62000, 45000, 1000
    sweep = h.near(bal - lim_, 37000)
    need = h.near(chq - lim_, 20000)
    left = h.near(sweep // unit - need // unit, 17)
    cite('Kiran\'s MOD limit is ₹25,000', 'Her balance rises to ₹62,000', 'she issues a cheque for ₹45,000',
         'Sweep: ₹62,000 − ₹25,000 = ₹37,000', '37 units of ₹1,000', '₹45,000 − ₹25,000 = ₹20,000', '20 units are broken',
         'The other 17 units keep earning FD interest', 'reverse sweep',
         'An account in which surplus over a limit is automatically moved to fixed deposit is a', '(c) multiple option deposit')
    C.append(card('c04-mod', T[2],
        'How does a <b>multiple option deposit (MOD)</b> account work?',
        ul('A savings (or current) account <b>linked</b> to a term deposit',
           'Money above a set limit is <b>swept</b> into FD in units (e.g. ₹1,000) to earn FD interest',
           'When a cheque needs more than the savings balance, units are <b>broken</b> back ("reverse sweep")',
           'Result: <b>FD interest + savings-account liquidity</b>'),
        ex(f'Kiran\'s MOD limit is {R(lim_)}. Her balance rises to {R(bal)}. Later she issues a cheque for {R(chq)}. How much is swept, and how is the cheque paid?',
           [f'Sweep: {R(bal)} − {R(lim_)} = {R(sweep)} = {sweep // unit} units of {R(unit)}',
            f'Cheque short by {R(chq)} − {R(lim_)} = {R(need)} → {need // unit} units broken',
            f'{sweep // unit} − {need // unit} = {left} units keep earning FD interest'],
           f'{sweep // unit} units swept; {need // unit} broken to pay the cheque; {left} remain in FD')))

    # ---------------- Draft, overdraft, cash credit ----------------
    cite('a bank orders its own branch (or another bank) to pay a specified sum to the named payee', 'amount plus a small commission',
         'a draft cannot bounce', 'pay order / banker\'s cheque', 'A DD is valid for 3 months from its date',
         'Drafts of ₹50,000 and above are issued only by debit to the customer\'s account or against a cheque, not against cash',
         'A: A demand draft is a safe way to send money. R: A demand draft cannot be dishonoured for want of funds, as the bank itself undertakes to pay. Ans (a)')
    C.append(card('c04-dd', T[3],
        'What is a <b>bank draft</b>? State the rules for it today.',
        '<div class="lt"><b>Bank (demand) draft</b> = an instrument by which a bank orders its own branch (or another bank) to pay a sum to a named payee; the buyer pays the amount + a small commission.</div>' +
        ul('<b>Cannot bounce</b>: the bank itself promises to pay', 'Used for fees, tender deposits, property deals',
           'Valid for <b>3 months</b> from its date', '₹50,000 and above: only by debit to the account or against a cheque, <b>not cash</b>',
           'Payable in the same city = <b>pay order</b> / banker\'s cheque'),
        ex('A: A demand draft is a safe way to send money. R: A demand draft cannot be dishonoured for want of funds, as the bank itself undertakes to pay. ' + AR,
           ['A is true', 'R is true and is the reason it is safe'],
           '(a)'),
        trap='A draft is a remittance service, not a loan.'))

    od_bal, od_lim, od_chq = 30000, 100000, 90000
    od = h.near(od_chq - od_bal, 60000)
    assert od <= od_lim
    cc_lim, cc_draw = 1000000, 400000
    neha, cash_cap = 65000, 50000
    raja_bal, raja_pay = 40000, 70000
    raja = h.near(raja_pay - raja_bal, 30000)
    cite('withdraw more than the balance in the account, up to an agreed limit', 'Interest is charged only on the amount overdrawn',
         'Ganesh Electricals has ₹30,000', 'overdraft limit of ₹1,00,000', 'cheque for ₹90,000', 'overdrawn by ₹60,000',
         'against the security of current assets (stock, debtors) that are pledged or hypothecated', 'working capital',
         'Kaveri Rice Mills gets a cash credit limit of ₹10,00,000', 'draws ₹4,00,000 in May',
         'hostel fee of ₹65,000', 'Kaveri Traders', 'Raja Tyres', 'interest only on the ₹30,000 overdrawn', 'not against cash')
    C.append(card('c04-od', T[3],
        'What are a <b>bank overdraft</b> and <b>cash credit</b>?',
        ul(f'<b>Overdraft</b>: a current account holder withdraws <b>more than the balance</b>, up to a limit, for a short period; interest only on the amount overdrawn '
           f'(balance {R(od_bal)}, cheque {R(od_chq)} → overdrawn {R(od)})',
           f'<b>Cash credit</b>: a limit against <b>pledge or hypothecation</b> of stock and debtors; draw, repay, draw again; for working capital '
           f'(limit {R(cc_lim)}, drawn {R(cc_draw)} → interest on {R(cc_draw)})'),
        ex(f'(a) Neha must pay a hostel fee of {R(neha)} by an instrument that cannot bounce. (b) "Kaveri Traders" gets a ₹15 lakh limit against hypothecation of stock and book debts. '
           f'(c) "Raja Tyres" has {R(raja_bal)} in its current account but must pay {R(raja_pay)} today. Name the service for each. Can Neha pay cash?',
           [f'(a) cannot bounce → demand draft; {R(neha)} ≥ {R(cash_cap)}, so not against cash',
            '(b) limit against hypothecation of current assets → cash credit',
            f'(c) beyond the current-account balance → overdraft of {R(raja_pay)} − {R(raja_bal)} = {R(raja)}'],
           f'(a) draft, by debit to her account, not cash · (b) cash credit · (c) overdraft (interest on {R(raja)})')))

    cite('Allowed in an existing current account', 'A separate cash credit account is opened', 'Pledge or hypothecation of stock, debtors and other current assets',
         'Very short term, temporary', 'Short term (usually up to a year), renewable', 'Meet temporary shortage of funds', 'Regular working-capital needs',
         'Cash credit is given against', '(b) hypothecation / pledge of current assets')
    C.append(card('c04-odcc', T[3],
        'Distinguish a <b>bank overdraft</b> from <b>cash credit</b>.',
        tbl(['Basis', 'Overdraft', 'Cash credit'],
            [('Account', 'Existing current a/c', 'Separate CC account'), ('Security', 'Personal / FD / fixed assets', 'Stock, debtors (current assets)'),
             ('Amount', 'Smaller', 'Larger (drawing power)'), ('Period', 'Very short, temporary', 'Up to a year, renewable'),
             ('Purpose', 'Temporary shortage', 'Working capital'), ('Interest', 'On amount used', 'On amount used')]),
        ex('Cash credit is given against (a) personal guarantee only (b) hypothecation / pledge of current assets (c) a demand draft (d) a life policy only.',
           ['The limit depends on the value of stock and debtors', 'They are pledged or hypothecated to the bank'],
           '(b)'),
        trap='"Against hypothecation of stock" → cash credit; "more than the balance in the current account" → overdraft.'))

    # ---------------- E-banking ----------------
    cite('without visiting the branch', 'Digital payments and transparency', '24 × 7, 365 days service', 'Anywhere banking', 'Financial discipline',
         'Greater satisfaction and safety', 'Competitive advantage', 'Unlimited network', 'Less load on branches',
         'A: E-banking reduces the load on bank branches. R: RTGS needs a minimum of ₹2 lakh. Ans (b)')
    C.append(card('c04-eb', T[4],
        'What is <b>e-banking</b>? State its benefits to <b>customers</b> and to <b>banks</b>.',
        '<div class="lt"><b>E-banking</b> = doing banking transactions electronically (internet, mobile) without visiting the branch.</div>' +
        '<b>To customers</b>' + ul('<b>Digital and transparent</b>: every transaction recorded', '<b>24 × 7</b>, 365 days', '<b>Anywhere</b> banking',
                                   '<b>Financial discipline</b>', '<b>Safety</b>: no need to carry cash') +
        '<b>To banks</b>' + ul('<b>Competitive</b> advantage', '<b>Unlimited network</b>: not tied to branches', '<b>Less load</b> on branches, lower cost'),
        ex('A: E-banking reduces the load on bank branches. R: RTGS needs a minimum of ₹2 lakh. ' + AR,
           ['A is true: the central database takes over routine work', 'R is true but has nothing to do with A'],
           '(b)')))

    cite('Cards Use USSD And Wallets; Prepaid PoS In Mobile Micro-ATMs', 'Banking cards', 'UPI (Unified Payments Interface)', 'USSD (*99#)',
         'AePS (Aadhaar Enabled Payment System)', 'Mobile wallets', 'Bank prepaid cards', 'Point of sale (PoS)', 'Internet banking', 'Mobile banking',
         'Micro ATMs', 'no internet or smartphone needed', 'Aadhaar number + fingerprint',
         'A villager withdraws cash using his Aadhaar number and fingerprint at a micro-ATM. The mode is', '(b) AePS')
    C.append(card('c04-dig', T[4],
        'Name the <b>ten modes of digital payment</b>. Which suits a villager with only a basic phone, or no phone at all?',
        ul('<b>Cards</b> (debit, credit, prepaid) · <b>UPI</b> (UPI ID / mobile no. / QR code)',
           '<b>USSD *99#</b>: any basic phone, no internet', '<b>AePS</b>: Aadhaar number + fingerprint at a micro-ATM',
           '<b>Wallets</b> · bank <b>prepaid cards</b> · <b>PoS</b> machines', '<b>Internet banking</b> · <b>mobile banking</b> · <b>micro ATMs</b>') +
        mn('"Cards Use USSD And Wallets; Prepaid PoS In Mobile Micro-ATMs"'),
        ex('A villager withdraws cash using his Aadhaar number and fingerprint at a micro-ATM. The mode is (a) USSD (b) AePS (c) UPI (d) PoS.',
           ['Aadhaar + fingerprint = Aadhaar Enabled Payment System', 'USSD needs a phone; UPI a smartphone app'],
           '(b) AePS')))

    rtgs_min, imps_max, firm = 200000, 500000, 800000
    cite('National Electronic Funds Transfer', 'Real Time Gross Settlement', 'Immediate Payment Service', 'In half-hourly batches',
         '24 × 7 (since 16 Dec 2019)', '24 × 7 (since 14 Dec 2020)', 'Minimum ₹2,00,000', 'Up to ₹5,00,000 per transaction',
         'Usually up to ₹1,00,000 a day person-to-person', 'Ramaiah', 'send ₹8,00,000 to a machine supplier immediately',
         'IMPS is not possible as it is above ₹5 lakh', 'Son: UPI (QR code payment)')
    C.append(card('c04-neft', T[4],
        'Compare <b>NEFT, RTGS and IMPS</b>.',
        tbl(['Basis', 'NEFT', 'RTGS', 'IMPS'],
            [('Settlement', 'Half-hourly batches', 'Real time, one by one', 'Instant'), ('24 × 7 since', '16 Dec 2019', '14 Dec 2020', 'Always'),
             ('Amount', 'No min / max', f'Min {R(rtgs_min)}', f'Up to {R(imps_max)}'), ('Best for', 'Any regular transfer', 'Large, urgent', 'Instant, any hour')]) +
        '<div class="lt" style="margin-top:6px"><b>UPI</b>: instant, via UPI ID / mobile no. / QR; usually up to ₹1,00,000 a day person-to-person.</div>',
        ex(f'Ramaiah (basic phone, no card) wants to withdraw PM-KISAN money at the bank correspondent; his son pays a bill by scanning a QR code; their cousin\'s firm must send {R(firm)} to a supplier immediately. Suggest modes.',
           ['Ramaiah: Aadhaar + fingerprint → AePS (USSD *99# for balance)', 'Son: QR code → UPI',
            f'Firm: {R(firm)} ≥ {R(rtgs_min)} and &gt; {R(imps_max)} → RTGS, not IMPS'],
           'AePS (and USSD) · UPI · RTGS'),
        note='RTGS = Rich (min ₹2 lakh), Real-time.'))

    # ---------------- Insurance principles ----------------
    cite('the loss likely to be caused by an uncertain event is spread over a number of persons', 'the insurer', 'the premium', 'the insured',
         'The written contract is the policy', 'Use Insurance In Pune, Save Crores, Mitigate', 'Utmost good faith', 'Insurable interest', 'Indemnity',
         'Proximate cause', 'Subrogation', 'Contribution', 'Mitigation of loss',
         'After paying a claim, the insurer takes over the insured\'s right to recover from a third party. This is', '(b) subrogation')
    C.append(card('c04-ins', T[5],
        'What is <b>insurance</b>? Name its <b>seven principles</b>.',
        '<div class="lt"><b>Insurance</b> = a device that spreads the loss from an uncertain event over many persons exposed to it. The <b>insurer</b>, for a <b>premium</b>, agrees to make good the <b>insured</b>\'s loss; the written contract is the <b>policy</b>.</div>' +
        ul('<b>Utmost good faith</b>: disclose all material facts', '<b>Insurable interest</b>: a money stake in the subject',
           '<b>Indemnity</b>: restore the loss, never a profit', '<b>Proximate cause</b>: the nearest cause decides',
           '<b>Subrogation</b>: insurer takes over the insured\'s rights', '<b>Contribution</b>: insurers share the loss',
           '<b>Mitigation</b>: insured must minimise the loss') +
        mn('"Use Insurance In Pune, Save Crores, Mitigate"'),
        ex('After paying a claim, the insurer takes over the insured\'s right to recover from a third party. This is (a) contribution (b) subrogation (c) mitigation (d) indemnity.',
           ['The insurer "steps into the shoes" of the insured', 'That is subrogation'],
           '(b) subrogation'),
        note='Fundamental principle: pay a small, definite premium instead of risking a large, uncertain loss.'))

    cite('uberrimae fidei', 'disclose all material facts', 'voidable at the insurer\'s option', 'financial (pecuniary) interest',
         'Ownership is not essential', 'Rahul, a smoker, writes "non-smoker"', 'the insurer can refuse the claim',
         'she cannot insure her neighbour\'s bungalow')
    C.append(card('c04-faith', T[5],
        'Explain <b>utmost good faith</b> and <b>insurable interest</b>.',
        ul('<b>Utmost good faith</b> (<i>uberrimae fidei</i>): the insured must disclose <b>all material facts</b>; the insurer must explain all terms; a hidden fact makes the contract <b>voidable</b>',
           '<b>Insurable interest</b>: the insured must suffer a <b>money loss</b> if the subject matter is damaged; ownership is not essential (trustee, mortgagee)'),
        ex('Rahul, a smoker, writes "non-smoker" in his life insurance proposal. Leela wants to insure her neighbour\'s bungalow. Which principles are involved?',
           ['Rahul hid a material fact → utmost good faith broken; the insurer can refuse the claim',
            'Leela loses nothing if the bungalow burns → no insurable interest'],
           'Rahul: utmost good faith · Leela: insurable interest (she cannot insure it)')))

    ins_sum, dmg = 2000000, 450000
    pay = h.near(min(ins_sum, dmg), 450000)
    cite('same financial position he was in just before the loss', 'Applies to fire and marine, not to life insurance',
         'A godown insured for ₹20,00,000 suffers fire damage of ₹4,50,000', 'The insurer pays ₹4,50,000, not ₹20,00,000',
         'nearest, most dominant and effective cause', 'water from the fire brigade\'s hoses spoils the bags',
         'The principle that does NOT apply to life insurance is', '(c) indemnity')
    C.append(card('c04-indem', T[5],
        'Explain <b>indemnity</b> and <b>proximate cause</b>.',
        ul('<b>Indemnity</b>: the insurer restores the insured to the <b>same financial position</b> as just before the loss, never more; applies to fire and marine, <b>not life</b>',
           '<b>Proximate cause</b> (<i>causa proxima</i>): with two or more causes, the <b>nearest, dominant</b> cause decides; the loss is paid only if that cause is covered'),
        ex(f'A godown insured for {R(ins_sum)} suffers fire damage of {R(dmg)}. How much does the insurer pay? If water from the fire brigade spoils more bags, is that paid?',
           [f'Indemnity: pay the actual loss, never more → smaller of {R(ins_sum)} and {R(dmg)}', 'The water damage was caused by the fire: proximate cause = fire, a covered risk'],
           f'{R(pay)}; yes, the water damage is also paid'),
        note='MCQ: the principle that does NOT apply to life insurance = indemnity (c).'))

    stock, a_sum, b_sum, loss = 1000000, 600000, 400000, 500000
    pa = h.near(loss * a_sum / (a_sum + b_sum), 300000)
    pb = h.near(loss * b_sum / (a_sum + b_sum), 200000)
    cite('steps into the shoes of the insured', 'salvage', 'share the loss in proportion to the sums insured',
         'take all reasonable steps to minimise the loss', 'Harish insured his textile stock worth ₹10,00,000', 'Bharat Insurance for ₹6,00,000',
         'Deccan Insurance for ₹4,00,000', 'Loss: ₹5,00,000', 'Bharat pays ₹5,00,000 × 6/10 = ₹3,00,000', 'Deccan pays ₹5,00,000 × 4/10 = ₹2,00,000',
         'immediately switched off the mains and moved bales out', 'wired the shop wrongly')
    C.append(card('c04-subcon', T[5],
        'Explain <b>subrogation</b>, <b>contribution</b> and <b>mitigation of loss</b>.',
        ul('<b>Subrogation</b>: after paying, the insurer <b>steps into the shoes</b> of the insured: gets his rights against third parties and the salvage',
           '<b>Contribution</b>: several insurers of the same property share the loss in the <b>ratio of sums insured</b>; total ≤ actual loss',
           '<b>Mitigation</b>: the insured must take reasonable steps to <b>minimise</b> the loss'),
        ex(f'Harish insured stock worth {R(stock)} with Bharat for {R(a_sum)} and Deccan for {R(b_sum)}. A fire (from a contractor\'s faulty wiring) causes a loss of {R(loss)}; '
           'Harish switched off the mains and moved bales out. How much does each insurer pay? Name the other principles.',
           [f'Contribution, ratio {a_sum // 100000} : {b_sum // 100000}: Bharat {R(loss)} × 6/10 = {R(pa)}', f'Deccan {R(loss)} × 4/10 = {R(pb)}; total = {R(pa + pb)}',
            '"switched off the mains" → mitigation · insurers may sue the contractor → subrogation'],
           f'Bharat {R(pa)} · Deccan {R(pb)}; mitigation and subrogation'),
        trap='Subrogation = insurer vs a third party; contribution = among insurers of the same property.'))

    # ---------------- Types of insurance ----------------
    cite('pay the assured sum on the death of the insured or on the expiry of a fixed period', 'both protection and investment',
         'not a contract of indemnity', 'pay or reimburse medical expenses', 'cashless at network hospitals',
         'A: Life insurance is a contract of indemnity. R: In life insurance the loss cannot be measured in money. Ans (d)')
    C.append(card('c04-life', T[6],
        'What are <b>life insurance</b> and <b>health insurance</b>?',
        ul('<b>Life insurance</b>: for a premium the insurer pays the assured sum on the <b>death</b> of the insured or on <b>maturity</b>; protection + investment; encourages saving',
           'Elements: valid contract · utmost good faith · insurable interest at the time of the policy · <b>not</b> a contract of indemnity',
           '<b>Health insurance</b>: pays or reimburses medical expenses for illness and injury; cashless at network hospitals or by reimbursement ("mediclaim")'),
        ex('A: Life insurance is a contract of indemnity. R: In life insurance the loss cannot be measured in money. ' + AR,
           ['R is true: a life cannot be valued', 'So a fixed sum is paid, and A is false'],
           '(d)')))

    cite('normally one year', 'a fire that was accidental, not intentional', 'overheating without flame is not "fire"', 'Contract of strict indemnity',
         'perils of the sea', 'hull (the ship)', 'cargo (goods on board', 'freight (freight lost if cargo does not arrive)', 'insurable interest needed at the time of loss',
         'Kalpana Exports', 'Shipping company — freight insurance', 'Kalpana — cargo insurance', 'hull (ship) insurance')
    C.append(card('c04-fm', T[6],
        'What are <b>fire insurance</b> and <b>marine insurance</b>? Name the three kinds of marine insurance.',
        ul('<b>Fire</b>: makes good loss by fire during a period (one year, renewable); needs an <b>actual loss</b> and an <b>accidental</b> fire; strict indemnity',
           '<b>Marine</b>: indemnifies against perils of the sea (rocks, storms, pirates)',
           '<b>Hull</b> = the ship · <b>Cargo</b> = goods on board · <b>Freight</b> = charges lost if cargo does not arrive'),
        ex('"Kalpana Exports" ships handicrafts to Dubai. The shipping company fears losing its charges; Kalpana fears losing the goods; the ship\'s owner fears damage to the vessel. Name the insurance each needs.',
           ['Charges for carrying goods → freight', 'The goods → cargo', 'The vessel → hull', 'All marine; insurable interest at the time of loss'],
           'Shipping company: freight · Kalpana: cargo · owner: hull'),
        note='Overheating without a flame is not "fire": fire must be the proximate cause.'))

    cite('Sonu Eats Ice-cream During Indian Live Sports Programme Coverage', 'Protection and investment both', 'Protection only',
         'Long term — 5 to 30 years or whole life', 'Usually one year', 'One year, one voyage, or mixed', 'Has surrender and paid-up value',
         'In marine insurance, insurable interest must exist', '(b) at the time of loss',
         'In which insurance must insurable interest exist both at the start and at the time of loss? Fire insurance.')
    C.append(card('c04-lfm', T[6],
        'Distinguish <b>life, fire and marine</b> insurance.',
        tbl(['Basis', 'Life', 'Fire', 'Marine'],
            [('Subject', 'Human life', 'Property', 'Ship, cargo, freight'), ('Element', 'Protection + investment', 'Protection', 'Protection'),
             ('Insurable interest', 'At start', 'Start and loss', 'At loss only'), ('Duration', '5–30 yrs / whole life', '1 year', 'Voyage / 1 yr'),
             ('Indemnity', 'No', 'Strict', 'Yes'), ('Surrender value', 'Yes', 'No', 'No'), ('Claim', 'Certain', 'Uncertain', 'Uncertain')]) +
        mn('Nine bases: "Sonu Eats Ice-cream During Indian Live Sports Programme Coverage"'),
        ex('In marine insurance, insurable interest must exist (a) at the time of the policy only (b) at the time of loss (c) at both times (d) never.',
           ['Life: at the start · fire: at the start and at the loss', 'Marine: only when the loss happens'],
           '(b) at the time of loss')))

    # ---------------- Read once ----------------
    cite('Not in 2026-27 syllabus', 'Commercial banks', 'Cooperative banks', 'Specialised banks', 'Central bank', 'Bonded',
         'licensed to keep imported goods before customs duty is paid', 'Consolidation', 'Break the bulk', 'Stock piling', 'Price stabilisation',
         'NCERT box still prints the 2015 premiums: PMSBY ₹12 and PMJJBY ₹330', 'raised from 1 June 2022 to ₹20 and ₹436')
    C.append(card('c04-once', T[8],
        'Read once (not in the 2026-27 syllabus): types of <b>banks</b>, of <b>warehouses</b>, and the insurance <b>schemes</b>.',
        ul('<b>Banks</b>: commercial (public / private), cooperative, specialised (EXIM), central (RBI)',
           '<b>Warehouses</b>: private, public, <b>bonded</b> (imports before duty), government, cooperative',
           '<b>Warehousing functions</b>: consolidation, break the bulk, stock piling, value-added services, price stabilisation, financing',
           '<b>Schemes</b>: PMSBY ₹20 a year (₹2 lakh accident) · PMJJBY ₹436 a year (₹2 lakh life, join 18–50) · APY · PMJDY'),
        ex('NCERT prints the PMSBY premium as ₹12 and PMJJBY as ₹330. What are they now?',
           ['Both premiums were raised from 1 June 2022', 'PMSBY ₹12 → ₹20; PMJJBY ₹330 → ₹436'],
           'PMSBY ₹20 · PMJJBY ₹436 a year'),
        note='Read once for background; not examined in 2026-27.'))

    # ---------------- Postal, telecom ----------------
    cite('Department of Posts', '23 postal circles', 'My Red Parcel Speeds Courier-ward', 'Mail', 'Registered post', 'Parcel', 'Speed Post', 'Courier',
         'delivered only against the addressee\'s signature', 'time-bound express service (since 1986)', 'Private firms (Blue Dart, DTDC and others)',
         'From 1 September 2025 India Post merged domestic Registered Post into Speed Post', 'India Post Payments Bank')
    C.append(card('c04-post', T[7],
        'Name the <b>postal services</b> that help business and say what each is used for.',
        ul('<b>Mail</b>: letters, postcards, printed matter at low cost', '<b>Registered post</b>: receipt + number; delivered only to the addressee; proof of delivery',
           '<b>Parcel</b>: goods sent by post (samples)', '<b>Speed Post</b>: time-bound express, tracked (since 1986)',
           '<b>Courier</b>: private firms, door to door, fast, tracked (Blue Dart, DTDC)') +
        mn('"My Red Parcel Speeds Courier-ward"'),
        ex('Explain the postal services that help business. (4)',
           ['Routine letters → mail; legal notices → registered post', 'Samples → parcel; urgent documents → Speed Post', 'E-commerce orders → courier'],
           'Mail, registered post, parcel, Speed Post, courier: one line + use each'),
        note='India Post: Department of Posts, 23 circles; from 1 Sep 2025 registration is an option inside Speed Post.'))

    cite('Cool Families Can View DTH', 'Cellular mobile services', 'Fixed line services', 'Cable services', 'VSAT services (Very Small Aperture Terminal)',
         'DTH services (Direct to Home)', 'reliable even in remote areas', 'tele-medicine',
         'A satellite-based service useful for ATMs in remote hill areas is', '(b) VSAT')
    C.append(card('c04-tel', T[7],
        'Name the five <b>telecom services</b> and their use to business.',
        ul('<b>Cellular</b> mobile: voice, SMS, data; staff reachable anywhere; UPI runs on it', '<b>Fixed line</b>: wired / fibre; office phones, broadband, leased lines',
           '<b>Cable</b>: one-way media and broadband in a licensed area', '<b>VSAT</b> (Very Small Aperture Terminal): satellite; ATMs and tele-medicine in remote areas',
           '<b>DTH</b> (Direct to Home): TV from satellite via a small dish; ads reach remote homes') +
        mn('"Cool Families Can View DTH"'),
        ex('A satellite-based service useful for ATMs in remote hill areas is (a) DTH (b) VSAT (c) cable (d) fixed line.',
           ['Satellite + remote areas + two-way data for ATMs', 'DTH is one-way TV'],
           '(b) VSAT')))

    # ---------------- 🪤 trap cards ----------------
    cite('A demand draft is not a loan — it is a remittance service')
    C.append(trap('t04-dd', T[3],
        work('Name the lending services a bank offers a business.', ['Overdraft', 'Cash credit', 'Demand draft']),
        'A demand draft is a remittance service (sending money safely), not a loan.',
        'Lending: <b>overdraft</b> and <b>cash credit</b> (also discounting of bills, term loans). A draft only <b>remits</b> money.'))

    cite('Banks are still not allowed to pay interest on current accounts')
    C.append(trap('t04-current', T[2],
        work('Which account earns interest: savings or current?', ['Both are deposits with a bank', 'Banks pay interest on deposits', 'Answer: both earn interest']),
        'Banks are not allowed to pay interest on current accounts.',
        'Only the <b>savings</b> account earns (modest) interest; a <b>current</b> account earns <b>nil</b>.'))

    send = 150000
    assert send < rtgs_min and send <= imps_max
    C.append(trap('t04-rtgs', T[4],
        work(f'A shop must send {R(send)} to a supplier at once. Which mode?', ['It is a business payment', 'Business payments go by RTGS', 'Answer: RTGS']),
        f'RTGS needs a minimum of {R(rtgs_min)}; {R(send)} is below it.',
        f'<b>IMPS</b> (instant, up to {R(imps_max)}) or NEFT: {R(send)} &lt; {R(rtgs_min)}, the RTGS minimum.'))

    cite('Indemnity does not apply to life insurance — a life cannot be valued, so a fixed sum is paid')
    C.append(trap('t04-life', T[6],
        work('A life policy of ₹10 lakh: the insured dies. How much is paid?',
             ['Insurance pays only the actual loss (indemnity)', 'The loss must be measured first', 'Answer: whatever the loss is worked out to be']),
        'Indemnity does not apply to life insurance: a life cannot be valued, so the fixed sum assured is paid.',
        'The <b>sum assured</b>, ₹10 lakh, is paid. Life insurance is <b>not</b> a contract of indemnity.'))

    C.append(trap('t04-subro', T[5],
        work('Stock is insured with two insurers; after a loss they share it in the ratio of the sums insured. Name the principle.',
             ['One insurer takes over from the other', 'Taking over rights is subrogation', 'Answer: subrogation']),
        'Sharing among insurers of the same property is contribution; subrogation is the insurer vs a third party.',
        '<b>Contribution</b>: insurers share the loss in proportion to the sums insured.'))

    h.cite('ch04_cheat', 'marine: interest at time of loss; fire: at both times')
    C.append(trap('t04-marine', T[6],
        work('When must insurable interest exist in marine insurance?',
             ['Insurable interest is checked when the policy is taken', 'Like fire insurance', 'Answer: at the start and at the time of loss']),
        'Marine needs it only at the time of loss; fire needs it at both times; life only at the start.',
        'Marine: <b>at the time of loss</b>. Fire: at both times. Life: when the policy is taken.'))

    return C
