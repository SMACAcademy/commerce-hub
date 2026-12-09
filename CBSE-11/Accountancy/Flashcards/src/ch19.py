"""Ch 19 Adjustments in Preparation of Financial Statements: revision cards. The highest-value cards here answer "where does this
adjustment go — Trading, P&L or Balance Sheet — and how?". Facts are tied to the verified Notes (Accountancy/src/frag/ch19_detail.html,
ch19_cheat.html) with h.cite(...). Every figure is recomputed here and tied to the Notes with h.near(...): each worked effect
(closing stock, outstanding / prepaid / accrued / advance, interest on loan, depreciation on an addition, further bad debts, PDD,
provision for discount, fire, interest on capital and drawings, manager's commission) and the four full problems, solved again from
their trial balances (GP, NP, Balance Sheet totals). Adjusting entries go through h.je(...)."""

CH = 19
TITLE = 'Adjustments in Preparation of Financial Statements'
UNIT = '3'
TOPICS = [
    ('Two-effect rule and exam method', '1-need-for-adjustments'),
    ('Closing stock', '1-closing-stock'),
    ('Expenses: outstanding and prepaid', '2-outstanding-expenses'),
    ('Incomes: accrued and in advance', '4-accrued-income'),
    ('Depreciation', '6-depreciation'),
    ('Bad debts and provisions', '7-bad-debts-and-further-bad-debts'),
    ('Loss by fire', '10-abnormal-loss-goods-lost-by-fire-theft-accide'),
    ('Goods withdrawn and samples', '11-goods-taken-by-the-proprietor-for-personal-us'),
    ('Interest on capital and drawings', '13-interest-on-capital'),
    ("Manager's commission", '15-manager-s-commission'),
]

GAPS = {
    'c19-two': '<b>two effects</b>',
    'c19-accruals': '<b>Liability</b> (OWE)',
    'c19-pdd': '<b>+ New PDD − Old PDD</b>',
    'c19-disc': '<b>good debtors</b>',
    'c19-mc': '<span class="fr"><span>R</span><span>100 + R</span></span>',
    'c19-iod': '<b>6 months</b>',
    'c19-samples': '<b>No effect</b>',
    'c19-cs-tb': '<b>Balance Sheet only</b>',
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
    card, ex, trap, work, near, num, fr = h.card, h.ex, h.trap, h.work, h.near, h.num, h.fr
    N = 'ch19_detail'
    cite = lambda *p: h.cite(N, *p)
    cc = lambda *p: h.cite('ch19_cheat', *p)
    T = [t for t, _ in TOPICS]
    R = lambda x: '₹' + num(x, 0)
    C = []

    # ======================= the four full problems, solved again from their trial balances =======================
    # Problem 1 — Arjun Mehta
    p1 = dict(os=45000, pur=285000, sret=7000, pret=6000, wages=26000, carr=5500, sales=452000, sal=42000, rent_tax=18000, ins=4800,
              int_paid=2000, rep=3700, gen=6300, rent_rec=12000, comm=4500, debt=78000, cash=12400, bank=36600, mach=120000, furn=40000,
              drw=30000, cap=183800, cred=54000, loan=50000)
    near(sum(p1[k] for k in ('os', 'pur', 'sret', 'wages', 'carr', 'sal', 'rent_tax', 'ins', 'int_paid', 'rep', 'gen', 'debt', 'cash',
                             'bank', 'mach', 'furn', 'drw')), 762300)
    near(sum(p1[k] for k in ('cap', 'sales', 'pret', 'cred', 'loan', 'rent_rec', 'comm')), 762300)
    cs1, ow1, os1, pre1, acc1, adv1 = 61500, 3000, 3500, 1200, 1500, 2000
    int1 = near(p1['loan'] * 0.12 * 6 / 12, 3000)
    oi1 = int1 - p1['int_paid']
    dep1m, dep1f = p1['mach'] * 0.10, p1['furn'] * 0.05
    gp1 = near(p1['sales'] - p1['sret'] + cs1 - (p1['os'] + p1['pur'] - p1['pret'] + p1['wages'] + ow1 + p1['carr']), 148000)
    plcr1 = gp1 + (p1['rent_rec'] - adv1) + (p1['comm'] + acc1)
    pldr1 = (p1['sal'] + os1) + p1['rent_tax'] + (p1['ins'] - pre1) + int1 + p1['rep'] + p1['gen'] + dep1m + dep1f
    np1 = near(plcr1 - pldr1, 69900)
    cap1 = near(p1['cap'] + np1 - p1['drw'], 223700)
    liab1 = cap1 + p1['loan'] + oi1 + p1['cred'] + ow1 + os1 + adv1
    ass1 = (p1['mach'] - dep1m) + (p1['furn'] - dep1f) + cs1 + p1['debt'] + acc1 + pre1 + p1['bank'] + p1['cash']
    near(liab1, 337200); near(ass1, 337200)
    cite('GP ₹1,48,000; NP ₹69,900; BS total ₹3,37,200', 'Interest on loan = 50,000 × 12% × 6/12 = 3,000; paid 2,000 → outstanding 1,000')

    # Problem 2 — Neha Gupta
    p2 = dict(os=52000, pur=310000, wages=22000, frt=4000, pf=9000, sal=48000, rent=26000, bd=3000, da=2200, adv=8800, off=7000,
              debt=120000, bldg=200000, furn=25000, bank=41000, cash=6000, drw=36000, cap=355300, sales=480000, cred=62000, pdd=4500,
              dr=3200, bp=15000)
    near(sum(v for k, v in p2.items() if k not in ('cap', 'sales', 'cred', 'pdd', 'dr', 'bp')), 920000)
    near(sum(p2[k] for k in ('cap', 'sales', 'cred', 'pdd', 'dr', 'bp')), 920000)
    cs2, fbd2, osal2, opf2 = 68000, 2000, 4000, 1000
    d2a = p2['debt'] - fbd2
    pdd2 = near(d2a * 0.05, 5900)
    good2 = near(d2a - pdd2, 112100)
    disc2 = near(good2 * 0.02, 2242)
    net2 = near(good2 - disc2, 109858)
    chg2 = near(p2['bd'] + fbd2 + pdd2 - p2['pdd'], 6400)
    pre2 = near(p2['rent'] / 13, 2000)
    dep2 = p2['bldg'] * 0.025 + p2['furn'] * 0.10
    gp2 = near(p2['sales'] + cs2 - (p2['os'] + p2['pur'] + p2['wages'] + p2['frt'] + p2['pf'] + opf2), 150000)
    np2 = near(gp2 + p2['dr'] - ((p2['sal'] + osal2) + (p2['rent'] - pre2) + p2['da'] + p2['adv'] + p2['off'] + chg2 + disc2 + dep2), 43058)
    cap2 = p2['cap'] + np2 - p2['drw']
    bs2 = near(cap2 + p2['cred'] + p2['bp'] + osal2 + opf2, 444358)
    near((p2['bldg'] + p2['furn'] - dep2) + cs2 + net2 + pre2 + p2['bank'] + p2['cash'], bs2)
    cite('GP ₹1,50,000; NP ₹43,058; BS total ₹4,44,358', 'Rent per month = 26,000 ÷ 13 = 2,000 → prepaid 2,000',
         'Bad debts charge = 3,000 + 2,000 + 5,900 − 4,500 = 6,400')

    # Problem 3 — Vikram Rao
    p3 = dict(os=60000, pur=360000, sret=8000, wages=30000, carr=6000, sal=54000, rent=21000, adv=9000, ins=6000, gen=7200, debt=95000,
              cash=10800, bank=52000, pm=150000, furn=30000, drw=24000, cap=300000, sales=540000, pret=10000, cred=70000, dr=3000)
    near(sum(v for k, v in p3.items() if k not in ('cap', 'sales', 'pret', 'cred', 'dr')), 923000)
    cs3, fire3, claim3, own3, samp3, iod3 = 72000, 15000, 9000, 4000, 2500, 1200
    ioc3 = near(p3['cap'] * 0.06, 18000)
    dep3 = (p3['pm'] + p3['furn']) * 0.10
    gp3 = near(p3['sales'] - p3['sret'] + fire3 + cs3 - (p3['os'] + p3['pur'] - p3['pret'] - own3 - samp3 + p3['wages'] + p3['carr']), 179500)
    before3 = near(gp3 + p3['dr'] + iod3 - (p3['sal'] + p3['rent'] + p3['adv'] + samp3 + p3['ins'] + p3['gen'] + (fire3 - claim3) + dep3 + ioc3), 42000)
    mc3 = near(before3 * 5 / 105, 2000)
    np3 = near(before3 - mc3, 40000)
    cap3 = near(p3['cap'] + ioc3 + np3 - (p3['drw'] + own3) - iod3, 328800)
    bs3 = near(cap3 + p3['cred'] + mc3, 400800)
    near((p3['pm'] + p3['furn'] - dep3) + cs3 + p3['debt'] + claim3 + p3['bank'] + p3['cash'], bs3)
    cite('GP ₹1,79,500; NP ₹40,000; BS total ₹4,00,800', 'NP before manager\'s commission = 42,000; commission = 42,000 × 5/105 = 2,000',
         'Closing capital = 3,00,000 + 18,000 + 40,000 − 28,000 − 1,200 = 3,28,800')

    # Problem 4 — Sunrise Stores
    p4 = dict(os=48000, pur=270000, sret=5000, wages=20000, frt=3000, sal=38000, rent=16500, co=4000, rep=2440, bd=800, debt=70000,
              inv=40000, mach=100000, furn=15000, cash=8000, bank=30500, drw=27000, cap=216240, sales=410000, pret=3000, cred=45000,
              pdd=6000, comm=6000, intinv=2000, bp=10000)
    near(sum(v for k, v in p4.items() if k not in ('cap', 'sales', 'pret', 'cred', 'pdd', 'comm', 'intinv', 'bp')), 698240)
    cs4, fbd4, staff4, cadv4 = 56000, 1000, 3000, 1500
    d4 = p4['debt'] - fbd4
    pdd4 = near(d4 * 0.04, 2760)
    excess4 = near(p4['pdd'] - (p4['bd'] + fbd4 + pdd4), 1440)
    acc4 = near(p4['inv'] * 0.10 - p4['intinv'], 2000)
    dep4m = near(80000 * 0.10 + 20000 * 0.10 * 6 / 12, 9000)
    orent4 = near(p4['rent'] / 11, 1500)
    gp4 = near(p4['sales'] - p4['sret'] + cs4 - (p4['os'] + p4['pur'] - p4['pret'] - staff4 + p4['wages'] + p4['frt']), 126000)
    before4 = near(gp4 + (p4['comm'] - cadv4) + (p4['intinv'] + acc4) + excess4 -
                   (p4['sal'] + p4['rent'] + orent4 + p4['co'] + p4['rep'] + staff4 + dep4m + p4['furn'] * 0.10), 60000)
    mc4 = near(before4 * 10 / 100, 6000)
    np4 = near(before4 - mc4, 54000)
    bs4 = near(p4['cap'] + np4 - p4['drw'] + p4['cred'] + p4['bp'] + orent4 + cadv4 + mc4, 307240)
    near((p4['mach'] - dep4m) + (p4['furn'] * 0.9) + p4['inv'] + cs4 + (d4 - pdd4) + acc4 + p4['bank'] + p4['cash'], bs4)
    cite('GP ₹1,26,000; NP ₹54,000; BS total ₹3,07,240', 'required = 800 + 1,000 + 2,760 = 4,560 < old provision 6,000 → excess 1,440 credited to P&L')

    # ---------------- Two-effect rule and method ----------------
    cite('Matching concept', 'Accrual concept', 'Prudence', 'To record items omitted', 'true profit and true financial position',
         'Adjustment given outside the TB → two effects', 'Item given inside the TB → only one effect',
         'Bad debts in TB — how many effects? One (P&L only).')
    C.append(card('c19-two', T[0],
        'Why are adjustments made, and what is the <b>two-effect rule</b>?',
        '<div class="lt">Adjustments record items left out or recorded wrongly at year-end so that the statements show the <b>true profit</b> and <b>true position</b> (matching, accrual, prudence).</div>' +
        ul('Given <b>outside</b> the TB → <b>two effects</b> (T&amp;PL and BS; both in T&amp;PL for samples / staff welfare)',
           'Given <b>inside</b> the TB → <b>one</b> effect (its double entry is already complete)'),
        ex('Self-test: bad debts appear in the TB. How many effects?',
           ['Inside the TB → the entry Bad Debts Dr. To Debtors is already passed', 'Debtors in the TB are already net'],
           'One (P&amp;L only)'),
        fig=h.fig(N, 0, 'Outside the TB')))

    m_out, m_pre, m_acc, m_adv, m_dep, m_ff = 6000, 2000, 1500, 3000, 9000, 120000
    meera = near(m_ff - m_out + m_pre + m_acc - m_dep - m_adv, 105500)
    cite('showed a net profit of ₹1,20,000 but ignored these: salaries outstanding ₹6,000; rent prepaid ₹2,000; interest accrued on investments ₹1,500; depreciation on furniture ₹9,000; commission received ₹3,000 relating to next year',
         '1,20,000 − 6,000 + 2,000 + 1,500 − 9,000 − 3,000 = ₹1,05,500', 'Accrual / matching concept (and prudence for depreciation)')
    C.append(card('c19-np', T[0],
        'How does each adjustment change the <b>net profit</b>?',
        tb(['Adjustment', 'Net profit'],
           [['Outstanding expense', '<b>−</b>'], ['Prepaid expense', '<b>+</b>'], ['Accrued income', '<b>+</b>'],
            ['Income received in advance', '<b>−</b>'], ['Depreciation, provisions, IoC', '<b>−</b>'], ['Interest on drawings', '<b>+</b>']]),
        ex('Case: Meera Stores showed NP ₹1,20,000 but ignored: salaries outstanding ₹6,000; rent prepaid ₹2,000; interest accrued ₹1,500; depreciation ₹9,000; commission ₹3,000 received for next year. Correct NP? Concept violated?',
           ['Outstanding salaries and depreciation are more expense → subtract', 'Prepaid rent is less expense; accrued interest is more income → add',
            'Commission for next year is not this year\'s income → subtract',
            f'1,20,000 − 6,000 + 2,000 + 1,500 − 9,000 − 3,000 = {R(meera)}'],
           f'{R(meera)}; accrual / matching (prudence for depreciation)')))

    cite('Tick each TB item: Trading / P&L / BS', 'Mark each adjustment twice', 'manager\'s commission last', 'Working notes',
         'every adjustment used twice? closing stock both places? drawings deducted?')
    C.append(card('c19-method', T[0],
        'The exam method for a final-accounts question with adjustments, and what to check if the BS does not tally.',
        '<ol class="ls"><li><b>Tick</b> each TB item: T / P / B</li><li>Mark each adjustment <b>twice</b> ✔✔</li><li><b>Trading</b> → GP</li>'
        '<li><b>P&amp;L</b> → NP (manager\'s commission last)</li><li><b>Balance Sheet</b></li><li><b>Working notes</b> (depreciation, PDD, interest, commission)</li></ol>' +
        '<div class="lt">Not tallying? Every adjustment used twice · closing stock in both places · drawings deducted · NP added.</div>',
        ex('Problem 1 (Arjun Mehta): check the results the method must give.',
           [f'Trading → GP {R(gp1)}', f'P&amp;L → NP {R(np1)}', f'Capital = 1,83,800 + {num(np1, 0)} − 30,000 = {R(cap1)}',
            f'Both sides of the BS = {R(liab1)}'],
           f'GP {R(gp1)} · NP {R(np1)} · BS {R(liab1)}'),
        note='Show every adjustment in the inner column (Add / Less) next to the item it adjusts — each line earns marks.'))

    # ---------------- Closing stock ----------------
    cite('Closing stock ₹50,000 (given below the TB)', 'J.E.: Closing Stock A/c Dr. 50,000 To Trading A/c 50,000')
    C.append(card('c19-cs', T[1],
        'Closing stock ₹50,000 is given <b>below</b> the TB. Entry, and where does it go?',
        h.je([('Closing Stock A/c', 50000)], [('Trading A/c', 50000)], 'closing stock brought into the books') +
        ul('<b>Trading A/c</b> Cr.: By Closing Stock 50,000', '<b>Balance Sheet</b> assets: Closing Stock 50,000 (current asset)',
           'Valued at cost or NRV, whichever is lower'),
        ex('In Problem 1 closing stock is ₹61,500 (outside the TB). Show both effects.',
           ['Outside the TB → two effects', 'Trading Cr. "By Closing Stock 61,500"; BS assets "Closing Stock 61,500"'],
           'Trading Cr. ₹61,500 and BS asset ₹61,500')))

    cite('Closing stock given in TB', 'adjusted purchases', 'Do not credit Trading A/c again',
         'When closing stock appears in the Trial Balance it is shown: (a) in Trading A/c only (b) in BS only (c) in both (d) nowhere — (b)',
         'A: Closing stock given in the TB is credited to Trading A/c. R: In such a case, purchases have already been adjusted for closing stock. — (d)')
    C.append(card('c19-cs-tb', T[1],
        'Closing stock appears <b>inside</b> the TB (adjusted purchases ₹1,80,000; closing stock ₹40,000). How is it treated?',
        '<div class="lt">The entry Closing Stock Dr. To Purchases is already passed, so purchases are net ("adjusted purchases"). '
        'Closing stock goes to the <b>Balance Sheet only</b>.</div>' +
        ul('Trading Dr.: Adjusted Purchases 1,80,000', 'BS assets: Closing Stock 40,000', '<b>Never</b> credit Trading again'),
        ex('A: Closing stock given in the TB is credited to Trading A/c. R: In such a case, purchases have already been adjusted for closing stock. ' + AR,
           ['A is false: crediting it again would count it twice', 'R is true: that is why only the BS shows it'],
           '(d)')))

    # ---------------- Expenses: outstanding and prepaid ----------------
    cite('Salaries in TB ₹44,000; salaries for March ₹4,000 outstanding', 'Salaries 44,000 + 4,000 = 48,000', 'Outstanding Salaries 4,000',
         'Outstanding wages are shown: (a) as an asset (b) added to wages in Trading A/c and as a liability (c) deducted from wages (d) only in P&L A/c — (b)')
    C.append(card('c19-os', T[2],
        'Salaries in TB ₹44,000; March salary ₹4,000 is <b>outstanding</b>. Entry, P&amp;L and Balance Sheet?',
        h.je([('Salaries A/c', 4000)], [('Outstanding Salaries A/c', 4000)], 'salary for March due but unpaid') +
        ul(f'<b>P&amp;L</b> Dr.: Salaries 44,000 + 4,000 = {R(near(44000 + 4000, 48000))}', '<b>BS</b> liabilities: Outstanding Salaries 4,000 (current liability)'),
        ex('Outstanding wages are shown: (a) as an asset (b) added to wages in Trading A/c and as a liability (c) deducted from wages (d) only in P&amp;L A/c.',
           ['Wages are a direct expense → Trading', 'Unpaid → we owe it → liability'],
           '(b)'),
        note='Problem 1: wages + 3,000 in Trading, salaries + 3,500 in P&L; BS shows outstanding expenses 6,500.'))

    i_due = near(60000 * 0.10 * 9 / 12, 4500)
    i_os = near(i_due - 3000, 1500)
    cite('10% Loan ₹60,000 taken on 1st July, 2025 appears in TB; interest paid ₹3,000', 'Interest due = 60,000 × 10% × 9/12 = 4,500; paid 3,000 → outstanding 1,500',
         'Even if the question is silent, interest on a loan in TB must be provided for the full period')
    C.append(card('c19-intloan', T[2],
        '10% loan ₹60,000 taken on 1 July 2025 (in TB); interest paid ₹3,000. Year ends 31 March 2026. Treatment?',
        h.je([('Interest on Loan A/c', i_os)], [('Outstanding Interest A/c', i_os)], 'interest due but unpaid') +
        ul(f'<b>P&amp;L</b> Dr.: Interest 3,000 + {num(i_os, 0)} = {num(i_due, 0)}', f'<b>BS</b>: Loan 60,000 + interest {num(i_os, 0)} = {num(60000 + i_os, 0)} (or separately)'),
        ex('Find the interest due and the outstanding amount.',
           [f'Interest for July–March = 60,000 × 10% × 9/12 = {num(i_due, 0)}', f'Outstanding = {num(i_due, 0)} − 3,000 = {R(i_os)}'],
           f'Due {R(i_due)}; outstanding {R(i_os)}'),
        trap='Even if the question is silent, provide interest on a loan in the TB for the full period.'))

    pre_i = near(6000 * 6 / 12, 3000)
    cite('Insurance ₹6,000 paid on 1st October, 2025 for one year', 'Prepaid for Apr–Sep 2026 = 6,000 × 6/12 = 3,000',
         'A: Prepaid expenses are shown on the assets side. R: The business is entitled to receive services in the next year against them. — (a)')
    C.append(card('c19-prepaid', T[2],
        'Insurance ₹6,000 paid on 1 October 2025 for one year (in TB). Entry and both effects?',
        h.je([('Prepaid Insurance A/c', pre_i)], [('Insurance A/c', pre_i)], 'insurance for Apr–Sep 2026 paid in advance') +
        ul(f'<b>P&amp;L</b> Dr.: Insurance 6,000 − {num(pre_i, 0)} = {num(6000 - pre_i, 0)}', f'<b>BS</b> assets: Prepaid Insurance {num(pre_i, 0)}'),
        ex('A: Prepaid expenses are shown on the assets side. R: The business is entitled to receive services in the next year against them. ' + AR,
           ['A is true', 'R is true and explains it: the benefit is still to come'],
           '(a)'),
        note=f'Problem 2: rent ₹26,000 paid for 13 months → {R(pre2)} a month → prepaid {R(pre2)}.'))

    # ---------------- Incomes: accrued and in advance ----------------
    earned = near(50000 * 0.10, 5000)
    accr = near(earned - 3000, 2000)
    cite('10% Investments ₹50,000 (held all year); interest received ₹3,000', 'Interest earned = 5,000; accrued = 2,000',
         'J.E.: Accrued Interest A/c Dr. 2,000 To Interest A/c 2,000')
    C.append(card('c19-accrued', T[3],
        '10% investments ₹50,000 held all year; interest received ₹3,000 (in TB). Entry and both effects?',
        h.je([('Accrued Interest A/c', accr)], [('Interest A/c', accr)], 'interest earned but not received') +
        ul(f'<b>P&amp;L</b> Cr.: Interest 3,000 + {num(accr, 0)} = {num(earned, 0)}', f'<b>BS</b> assets: Accrued Interest {num(accr, 0)}'),
        ex('Problem 4: 10% investments ₹40,000 (from 1-4-2025); interest received ₹2,000; the second half-year\'s interest is due. Find the accrued interest.',
           [f'Earned = 40,000 × 10% = {num(p4["inv"] * 0.10, 0)}', f'Accrued = {num(p4["inv"] * 0.10, 0)} − 2,000 = {num(acc4, 0)}'],
           f'{R(acc4)}: add to interest (P&amp;L Cr.), asset in BS')))

    cite('Rent received ₹18,000 (in TB) includes ₹3,000 for April 2026', 'Rent 18,000 − 3,000 = 15,000',
         'Income received in advance is shown as: (a) asset (b) liability (c) income (d) deduction from capital — (b)')
    C.append(card('c19-advance', T[3],
        'Rent received ₹18,000 (in TB) includes ₹3,000 for April 2026. Entry and both effects?',
        h.je([('Rent Received A/c', 3000)], [('Rent Received in Advance A/c', 3000)], 'rent for next year received in advance') +
        ul(f'<b>P&amp;L</b> Cr.: Rent 18,000 − 3,000 = {num(near(18000 - 3000, 15000), 0)}', '<b>BS</b> liabilities: Rent Received in Advance 3,000'),
        ex('Income received in advance is shown as: (a) asset (b) liability (c) income (d) deduction from capital.',
           ['It is not yet earned', 'The business owes a service against it → liability'],
           '(b) liability')))

    cite('OUT-standing = OWE (liability)', 'PRE-paid = PROPERTY (asset)', 'Accrued income = receivable (asset)', 'Income in advance = we owe the service (liability)',
         'Give both effects of “income received in advance”. Deduct from income in P&L; liability in BS.')
    C.append(card('c19-accruals', T[3],
        'The four accrual adjustments: entry, P&amp;L effect, Balance Sheet effect.',
        tb(['Adjustment', 'P&amp;L', 'BS'],
           [['Outstanding exp.<br>Expense Dr. / O/s Exp.', '+ expense (Dr.)', '<b>Liability</b> (OWE)'],
            ['Prepaid exp.<br>Prepaid Dr. / Expense', '− expense (Dr.)', '<b>Asset</b> (PROPERTY)'],
            ['Accrued income<br>Accrued Dr. / Income', '+ income (Cr.)', 'Asset (receivable)'],
            ['Income in advance<br>Income Dr. / Advance', '− income (Cr.)', 'Liability (owe service)']]) +
        mn('OUT-standing = OWE · PRE-paid = PROPERTY'),
        ex('Self-test: give both effects of "income received in advance".',
           ['It is income of next year, already in this year\'s figure', 'We owe a service against it'],
           'Deduct from income in P&amp;L; liability in BS'),
        note='Expense adjustments sit on the P&L debit side; income adjustments on the credit side.'))

    # ---------------- Depreciation ----------------
    d_old = near(80000 * 0.10, 8000)
    d_new = near(20000 * 0.10 * 6 / 12, 1000)
    cite('Machinery ₹1,00,000 in TB includes ₹20,000 purchased on 1st October, 2025', 'On 80,000 for full year = 8,000; on 20,000 for 6 months = 1,000 → 9,000',
         'Machinery 1,00,000 − 9,000 = 91,000', 'Depreciation on land is not charged')
    C.append(card('c19-dep', T[4],
        'Machinery ₹1,00,000 in TB includes ₹20,000 bought on 1 October 2025. Depreciate @ 10% p.a. Treatment?',
        h.je([('Depreciation A/c', d_old + d_new)], [('Machinery A/c', d_old + d_new)], 'depreciation for 2025-26') +
        ul(f'<b>P&amp;L</b> Dr.: Depreciation {num(d_old + d_new, 0)}', f'<b>BS</b>: Machinery 1,00,000 − {num(d_old + d_new, 0)} = {num(near(100000 - d_old - d_new, 91000), 0)}'),
        ex('Find the depreciation for 2025-26.',
           [f'Old machinery 80,000 × 10% = {num(d_old, 0)}', f'Addition 20,000 × 10% × 6/12 = {num(d_new, 0)}', f'Total = {num(d_old + d_new, 0)}'],
           R(d_old + d_new)),
        trap='"@ 10% p.a." → charge additions only for the months used; never depreciate land.'))

    # ---------------- Bad debts and provisions ----------------
    cite('Debtors ₹60,000 and Bad debts ₹2,000 in TB; further bad debts ₹1,000', 'Bad debts 2,000 + 1,000 = 3,000', 'Debtors 60,000 − 1,000 = 59,000',
         'Bad debts in the TB are already deducted from debtors')
    C.append(card('c19-fbd', T[5],
        'Debtors ₹60,000 and bad debts ₹2,000 are in the TB; <b>further bad debts</b> ₹1,000. Treatment?',
        h.je([('Bad Debts A/c', 1000)], [('Debtors A/c', 1000)], 'further bad debts written off') +
        ul('Bad debts in TB → <b>one</b> effect (P&amp;L): already deducted from debtors',
           f'Further bad debts → <b>two</b>: P&amp;L 2,000 + 1,000 = {num(near(2000 + 1000, 3000), 0)}; debtors 60,000 − 1,000 = {num(near(60000 - 1000, 59000), 0)}'),
        ex('Problem 2: debtors ₹1,20,000; further bad debts ₹2,000. What debtors figure is the PDD worked on?',
           ['Write off the further bad debts first', f'1,20,000 − 2,000 = {num(d2a, 0)}'],
           R(d2a))))

    new_p = near((60000 - 1000) * 0.05, 2950)
    chg = near(2000 + 1000 + new_p - 2000, 3950)
    bsd = near(60000 - 1000 - new_p, 56050)
    cn = near((82000 - 2000) * 0.05, 4000)
    cch = near(1500 + 2000 + cn - 3000, 4500)
    cite('Charge to P&L = Bad Debts (TB) + Further Bad Debts + New Provision − Old Provision',
         'Debtors ₹82,000; bad debts ₹1,500 and old PDD ₹3,000 are in TB; further bad debts ₹2,000; PDD @5%',
         'charge = 1,500 + 2,000 + 4,000 − 3,000 = ₹4,500', 'BS debtors = 80,000 − 4,000 = ₹76,000')
    C.append(card('c19-pdd', T[5],
        'Provision for doubtful debts as an adjustment: the P&amp;L charge and the Balance Sheet figure.',
        '<div class="lt">New PDD = (Debtors − Further BD) × %<br>P&amp;L charge = BD (TB) + Further BD <b>+ New PDD − Old PDD</b><br>'
        'BS: Debtors − Further BD − New PDD</div>' +
        ul('Charge negative → the excess goes to the P&amp;L <b>credit</b> side'),
        ex('Debtors ₹82,000; bad debts ₹1,500 and old PDD ₹3,000 in TB; further bad debts ₹2,000; PDD @ 5%. Find the P&amp;L charge and debtors in the BS.',
           [f'New PDD = 5% × 80,000 = {num(cn, 0)}', f'Charge = 1,500 + 2,000 + {num(cn, 0)} − 3,000 = {R(cch)}',
            f'BS debtors = 80,000 − {num(cn, 0)} = {R(near(80000 - cn, 76000))}'],
           f'P&amp;L {R(cch)} · BS {R(80000 - cn)}')))

    cite('To Bad Debts A/c (2,000 + 1,000) 3,000', 'By Balance b/d (old) 2,000', 'To Balance c/d (new) 2,950', 'By P&L A/c (balancing) 3,950',
         '5,950 5,950', '3,000 + 2,950 − 7,000 = −1,050', 'By Provision for Doubtful Debts (excess) 1,050')
    over = 3000 + new_p - 7000
    near(over, -1050)
    C.append(card('c19-pdd-ac', T[5],
        'Debtors ₹60,000, bad debts ₹2,000, old PDD ₹2,000 (all in TB); further bad debts ₹1,000; PDD @ 5%. Prepare the PDD Account.',
        tb(['Dr.', '₹', 'Cr.', '₹'],
           [['To Bad Debts (2,000 + 1,000)', '3,000', 'By Balance b/d (old)', '2,000'],
            ['To Balance c/d (new)', num(new_p, 0), 'By P&amp;L A/c', f'<b>{num(chg, 0)}</b>'],
            ['', f'<b>{num(3000 + new_p, 0)}</b>', '', f'<b>{num(2000 + chg, 0)}</b>']]) +
        f'<div class="lt">BS: 60,000 − 1,000 − {num(new_p, 0)} = <b>{R(bsd)}</b></div>',
        ex('What if the old provision had been ₹7,000?',
           [f'Needed = 3,000 + {num(new_p, 0)} = {num(3000 + new_p, 0)}', f'{num(3000 + new_p, 0)} − 7,000 = {num(over, 0)} → negative'],
           f'P&amp;L Cr. "By Provision for Doubtful Debts (excess)" {R(-over)}'),
        note=f'Problem 4: 800 + 1,000 + 2,760 = 4,560 &lt; old 6,000 → {R(excess4)} credited to P&L.'))

    disc = near(bsd * 0.02, 1121)
    cite('Good debtors = 56,050; provision = 2% × 56,050 = 1,121', 'BS: 56,050 − 1,121 = 54,929',
         'Provision for discount on debtors is calculated on debtors after deducting: (a) nothing (b) further bad debts only (c) further bad debts and PDD (d) creditors — (c)')
    C.append(card('c19-disc', T[5],
        'Provision for <b>discount on debtors</b>: on what amount, and how is it shown? (Debtors ₹60,000, further BD ₹1,000, PDD 5%, discount 2%.)',
        h.je([('P&L A/c', disc)], [('Provision for Discount on Debtors A/c', disc)], 'discount likely to be allowed next year') +
        ul('Worked only on <b>good debtors</b> = Debtors − Further BD − New PDD (doubtful debtors will not pay early)',
           f'Good debtors {num(bsd, 0)} × 2% = {num(disc, 0)} → BS {num(bsd, 0)} − {num(disc, 0)} = <b>{num(near(bsd - disc, 54929), 0)}</b>') +
        mn('Debtors ladder: Further BD → PDD → Discount'),
        ex('Problem 2: debtors ₹1,20,000; further BD ₹2,000; PDD 5%; discount 2%. Climb the ladder.',
           [f'1,20,000 − 2,000 = {num(d2a, 0)}', f'− PDD 5% {num(pdd2, 0)} = {num(good2, 0)}', f'− discount 2% {num(disc2, 0)} = {num(net2, 0)}'],
           f'Debtors in BS {R(net2)}; P&amp;L Dr. {R(disc2)}'),
        fig=h.fig(N, 1, 'debtors ladder')))

    # ---------------- Loss by fire ----------------
    cite('Goods costing ₹20,000 destroyed by fire', 'Loss by Fire A/c Dr. 20,000 To Trading A/c (or To Purchases A/c) 20,000',
         'Insurance Claim A/c Dr. 12,000 P&L A/c Dr. 8,000 To Loss by Fire A/c 20,000',
         'A: Goods lost by fire are credited to Trading A/c. R: Gross profit should show the result of normal trading operations only. — (a)')
    C.append(card('c19-fire', T[6],
        'Goods costing ₹20,000 destroyed by fire; insurance admits a claim of ₹12,000 (not yet received). Entries and all effects?',
        jes(h, ([('Loss by Fire A/c', 20000)], [('Trading A/c', 20000)], 'full cost of goods lost'),
            ([('Insurance Claim A/c', 12000), ('P&L A/c', 8000)], [('Loss by Fire A/c', 20000)], 'claim admitted; rest is a loss')) +
        ul('<b>Trading</b> Cr.: full cost 20,000 (in every case)', f'<b>P&amp;L</b> Dr.: uninsured part {num(near(20000 - 12000, 8000), 0)}',
           '<b>BS</b> assets: Insurance claim receivable 12,000'),
        ex('A: Goods lost by fire are credited to Trading A/c. R: Gross profit should show the result of normal trading operations only. ' + AR,
           ['A is true: the goods were bought but never sold', 'R is the reason: abnormal loss must not pull down GP'],
           '(a)'),
        trap='Fire loss already in the TB → P&L only (net of claim); fixed assets destroyed → no Trading entry.'))

    cite('Goods costing ₹10,000 lost by fire; claim admitted ₹7,000. Amount debited to P&L A/c: (a) ₹10,000 (b) ₹7,000 (c) ₹3,000 (d) Nil — (c)',
         'Where does the claim admitted for goods lost by fire appear? Assets side (insurance claim receivable), if not received.')
    C.append(card('c19-fire-cases', T[6],
        'Goods costing ₹20,000 lost by fire: P&amp;L and BS when (a) not insured (b) fully insured (c) claim ₹12,000 admitted.',
        tb(['Case', 'Trading Cr.', 'P&amp;L Dr.', 'BS asset'],
           [['Not insured', '20,000', '20,000', '—'], ['Fully insured', '20,000', 'Nil', 'Claim 20,000'],
            ['Claim 12,000', '20,000', num(20000 - 12000, 0), 'Claim 12,000'], ['Claim received', '20,000', '—', 'Bank ↑, no claim']]),
        ex('Goods costing ₹10,000 lost by fire; claim admitted ₹7,000. Amount debited to P&amp;L: (a) ₹10,000 (b) ₹7,000 (c) ₹3,000 (d) Nil.',
           ['Only the part not covered by insurance is a loss', f'10,000 − 7,000 = {num(near(10000 - 7000, 3000), 0)}'],
           f'(c) {R(10000 - 7000)}'),
        note=f'Problem 3: fire {R(fire3)}, claim {R(claim3)} → Trading Cr. {num(fire3, 0)}, P&L {num(fire3 - claim3, 0)}, claim receivable {num(claim3, 0)}.'))

    # ---------------- Goods withdrawn and samples ----------------
    cite('Goods costing ₹5,000 taken by the proprietor for personal use', 'J.E.: Drawings A/c Dr. 5,000 To Purchases A/c 5,000', 'recorded at cost',
         'ITC on such goods is reversed', 'Goods withdrawn by the proprietor are credited to: (a) Sales A/c (b) Drawings A/c (c) Purchases A/c (d) Capital A/c — (c)')
    C.append(card('c19-own', T[7],
        'Goods costing ₹5,000 taken by the proprietor for personal use (not recorded). Entry and both effects?',
        h.je([('Drawings A/c', 5000)], [('Purchases A/c', 5000)], 'goods withdrawn for personal use, at cost') +
        ul('<b>Trading</b> Dr.: Purchases … Less: Drawings 5,000', '<b>BS</b>: added to drawings → deducted from capital',
           'With GST: Drawings Dr. (cost + GST) To Purchases, To Input CGST / SGST (ITC reversed)'),
        ex('Goods withdrawn by the proprietor are credited to: (a) Sales A/c (b) Drawings A/c (c) Purchases A/c (d) Capital A/c.',
           ['They were bought but not sold', 'So purchases are reduced: credit Purchases, at cost'],
           '(c) Purchases A/c')))

    cite('Goods ₹3,000 distributed as free samples; goods ₹2,000 given to employees as staff welfare', 'To Purchases A/c 5,000',
         'Both effects are in the T&PL; no BS effect', 'Free samples distributed are debited to: (a) Purchases A/c (b) Advertisement A/c (c) Sales A/c (d) Drawings A/c — (b)')
    C.append(card('c19-samples', T[7],
        'Goods ₹3,000 distributed as free samples and ₹2,000 given to staff. Entry and effects?',
        h.je([('Advertisement A/c', 3000), ('Staff Welfare Expenses A/c', 2000)], [('Purchases A/c', 5000)], 'goods used for the business') +
        ul('<b>Trading</b> Dr.: Purchases less 3,000 and 2,000', '<b>P&amp;L</b> Dr.: Advertisement + 3,000; Staff Welfare 2,000',
           '<b>BS</b>: <b>No effect</b> (both effects are in the T&amp;PL)', 'Charity: Charity A/c Dr. To Purchases'),
        ex('Free samples distributed are debited to: (a) Purchases A/c (b) Advertisement A/c (c) Sales A/c (d) Drawings A/c.',
           ['Samples promote sales', 'So they are an advertisement expense'],
           '(b) Advertisement A/c')))

    # ---------------- Interest on capital and drawings ----------------
    ioc = near(200000 * 0.06 + 50000 * 0.06 * 6 / 12, 13500)
    cite('Capital on 1-4-2025 ₹2,00,000; additional capital ₹50,000 introduced on 1-10-2025. Interest @6% p.a.',
         '2,00,000 × 6% = 12,000 + 50,000 × 6% × 6/12 = 1,500 → 13,500',
         'A: Interest on capital reduces net profit but does not change the closing capital. R: Interest on capital is debited to P&L A/c and credited to Capital A/c. — (a)')
    C.append(card('c19-ioc', T[8],
        'Capital ₹2,00,000 on 1-4-2025; ₹50,000 more on 1-10-2025. Interest on capital @ 6% p.a.: amount, entry, effects?',
        h.je([('Interest on Capital A/c', ioc)], [('Capital A/c', ioc)], 'interest on capital @ 6% p.a.') +
        ul(f'2,00,000 × 6% + 50,000 × 6% × 6/12 = 12,000 + 1,500 = <b>{num(ioc, 0)}</b>',
           f'<b>P&amp;L</b> Dr. {num(ioc, 0)}; <b>BS</b>: added to capital'),
        ex('A: Interest on capital reduces net profit but does not change the closing capital. R: Interest on capital is debited to P&amp;L A/c and credited to Capital A/c. ' + AR,
           [f'NP falls by {num(ioc, 0)}; capital rises by {num(ioc, 0)}', 'R shows exactly why the two cancel'],
           '(a)'),
        note='Opening capital for the full year; additional capital only for the months it was used.'))

    iod = near(24000 * 0.06 * 6 / 12, 720)
    cite('Drawings ₹24,000 made evenly during the year; interest @6% p.a.', '24,000 × 6% × 6/12 = 720', 'average of 6 months',
         'Interest on drawings is: (a) debited to P&L (b) credited to P&L and deducted from capital (c) added to capital (d) a liability — (b)')
    C.append(card('c19-iod', T[8],
        'Drawings ₹24,000 made evenly through the year; interest on drawings @ 6% p.a. Amount, entry, effects?',
        h.je([('Drawings A/c', iod)], [('Interest on Drawings A/c', iod)], 'interest charged on drawings') +
        ul(f'Even drawings → average of <b>6 months</b>: 24,000 × 6% × 6/12 = <b>{num(iod, 0)}</b>',
           '<b>P&amp;L</b> Cr. (an income); <b>BS</b>: deducted from capital with drawings'),
        ex('Interest on drawings is: (a) debited to P&amp;L (b) credited to P&amp;L and deducted from capital (c) added to capital (d) a liability.',
           ['The business earns it from the owner → income', 'The owner pays it → his capital falls'],
           '(b)'),
        note=f'Problem 3 capital: 3,00,000 + IoC 18,000 + NP 40,000 − drawings 28,000 − IoD 1,200 = {R(cap3)}.'))

    # ---------------- Manager's commission ----------------
    mb = near(110000 * 10 / 100, 11000)
    ma = near(110000 * 10 / 110, 10000)
    cite('Net profit before charging manager\'s commission ₹1,10,000. Commission 10%', '1,10,000 × 10/100 = 11,000', '1,10,000 × 10/110 = 10,000',
         'Formula for manager\'s commission after charging it? NP before commission × Rate/(100 + Rate).')
    C.append(card('c19-mc', T[9],
        'Manager\'s commission at R% of net profit: formula (a) <b>before</b> charging it (b) <b>after</b> charging it.',
        f'<div class="lt">(a) Before: NP before commission × {fr("R", "100")}<br>(b) After: NP before commission × {fr("R", "100 + R")}</div>' +
        ul('Work it out <b>last</b>, after every other adjustment (incl. interest on capital)', 'P&amp;L Dr.; BS liability (outstanding)'),
        ex('NP before manager\'s commission ₹1,10,000; commission 10%. Find it (a) before charging (b) after charging.',
           [f'(a) 1,10,000 × 10/100 = {num(mb, 0)}', f'(b) 1,10,000 × 10/110 = {num(ma, 0)}; check 10% of {num(110000 - ma, 0)} = {num(ma, 0)} ✔'],
           f'(a) {R(mb)} · (b) {R(ma)}'),
        trap='"After charging such commission" means R/(100 + R), never R/100.'))

    mcq = near(132000 * 10 / 110, 12000)
    after_c = near(8000 * 100 / 10, 80000)
    cite('NP before manager\'s commission ₹1,32,000; commission 10% of NP after charging it. Commission = (a) ₹13,200 (b) ₹12,000 (c) ₹11,880 (d) ₹14,520 — (b)',
         'NP after = 8,000 × 100/10 = ₹80,000', 'NP before = ₹88,000')
    C.append(card('c19-mc-mcq', T[9],
        'NP before manager\'s commission ₹1,32,000; commission 10% of NP <b>after</b> charging it. Commission = (a) ₹13,200 (b) ₹12,000 (c) ₹11,880 (d) ₹14,520',
        h.je([("Manager's Commission A/c", mcq)], [("Outstanding Manager's Commission A/c", mcq)], 'commission due to the manager') +
        f'<div class="lt">1,32,000 × 10/110 = <b>{R(mcq)}</b> → (b). NP after = {num(132000 - mcq, 0)}.</div>',
        ex('Competency: the manager gets 10% of NP after charging his commission, and it comes to ₹8,000. Find NP before and after.',
           [f'NP after × 10% = 8,000 → NP after = 8,000 × 100/10 = {num(after_c, 0)}', f'NP before = {num(after_c, 0)} + 8,000 = {num(after_c + 8000, 0)}',
            f'Check: {num(after_c + 8000, 0)} × 10/110 = {num(near((after_c + 8000) * 10 / 110, 8000), 0)} ✔'],
           f'After {R(after_c)} · before {R(after_c + 8000)}'),
        note=f'Problem 3: 42,000 × 5/105 = {R(mc3)}; Problem 4 (before): 10% × 60,000 = {R(mc4)}.'))

    # ---------------- Full problems: where every adjustment goes ----------------
    C.append(card('c19-p1', T[2],
        f'Problem 1 (Arjun Mehta): where does each adjustment go? Wages O/s 3,000 · salaries O/s 3,500 · insurance prepaid 1,200 · 12% loan 50,000 from 1-10-2025 (interest paid 2,000) · commission accrued 1,500 · rent received includes 2,000 for April.',
        tb(['Adjustment', 'Trading / P&amp;L', 'Balance Sheet'],
           [['Wages O/s 3,000', 'Trading: wages + 3,000', 'Liability'], ['Salaries O/s 3,500', 'P&amp;L: + 3,500', 'Liability'],
            ['Prepaid 1,200', 'P&amp;L: insurance − 1,200', 'Asset'], [f'Interest O/s {num(oi1, 0)}', f'P&amp;L: 2,000 + {num(oi1, 0)}', f'Loan + {num(oi1, 0)}'],
            ['Accrued 1,500', 'P&amp;L Cr.: + 1,500', 'Asset'], ['Advance 2,000', 'P&amp;L Cr.: rent − 2,000', 'Liability']]),
        ex('Using the Notes\' TB, what are GP, NP and the BS total?',
           [f'GP = {num(p1["sales"] - p1["sret"] + cs1, 0)} − {num(p1["os"] + p1["pur"] - p1["pret"] + p1["wages"] + ow1 + p1["carr"], 0)} = {num(gp1, 0)}',
            f'NP = {num(plcr1, 0)} − {num(pldr1, 0)} = {num(np1, 0)}',
            f'Capital {num(cap1, 0)}; BS total {num(liab1, 0)}'],
           f'GP {R(gp1)} · NP {R(np1)} · BS {R(liab1)}')))

    C.append(card('c19-p3', T[6],
        'Problem 3 (Vikram Rao): where does each adjustment go? Fire 15,000 (claim 9,000 admitted) · goods for own use 4,000 · free samples 2,500 · interest on capital 6% on 3,00,000 · interest on drawings 1,200 · manager 5% after charging.',
        tb(['Adjustment', 'Trading / P&amp;L', 'Balance Sheet'],
           [['Fire 15,000', f'Trading Cr. 15,000; P&amp;L Dr. {num(fire3 - claim3, 0)}', 'Claim 9,000 (asset)'],
            ['Own use 4,000', 'Purchases − 4,000', 'Drawings + 4,000'], ['Samples 2,500', 'Purchases −; Advt. + 2,500', 'No effect'],
            [f'IoC {num(ioc3, 0)}', 'P&amp;L Dr.', 'Capital +'], ['IoD 1,200', 'P&amp;L Cr.', 'Capital −'],
            [f'Manager {num(mc3, 0)}', 'P&amp;L Dr. (last)', 'Liability']]),
        ex('Find GP, NP before commission, the commission and NP.',
           [f'GP = {R(gp3)}', f'NP before commission = {num(before3, 0)}', f'Commission = {num(before3, 0)} × 5/105 = {num(mc3, 0)}',
            f'NP = {num(np3, 0)}; BS total {num(bs3, 0)}'],
           f'GP {R(gp3)} · NP {R(np3)} · BS {R(bs3)}')))

    C.append(card('c19-p4', T[5],
        'Problem 4 (Sunrise Stores): old PDD ₹6,000, bad debts ₹800 in TB; further BD ₹1,000; PDD 4% on debtors ₹70,000; staff welfare goods 3,000; commission received includes 1,500 in advance; rent paid for 11 months ₹16,500. Effects?',
        tb(['Adjustment', 'Trading / P&amp;L', 'Balance Sheet'],
           [[f'PDD: 800 + 1,000 + {num(pdd4, 0)} − 6,000', f'P&amp;L <b>Cr.</b> {num(excess4, 0)} (excess)', f'Debtors {num(d4, 0)} − {num(pdd4, 0)}'],
            ['Staff welfare 3,000', 'Purchases −; P&amp;L Dr. 3,000', 'No effect'],
            ['Commission in advance 1,500', 'P&amp;L Cr.: 6,000 − 1,500', 'Liability'],
            [f'Rent O/s {num(orent4, 0)}', f'P&amp;L: 16,500 + {num(orent4, 0)}', 'Liability']]),
        ex('Find NP before commission, the manager\'s commission (10% before charging) and NP.',
           [f'GP = {R(gp4)}', f'NP before commission = {num(before4, 0)}', f'Commission = 10% × {num(before4, 0)} = {num(mc4, 0)}',
            f'NP = {num(np4, 0)}; BS total {num(bs4, 0)}'],
           f'NP {R(np4)} · BS {R(bs4)}'),
        note=f'Rent for 11 months: {num(p4["rent"], 0)} ÷ 11 = {num(orent4, 0)} a month → March outstanding.'))

    # ---------------- Trap cards ----------------
    C.append(trap('t19-cs', T[1],
        work('Adjusted purchases ₹1,80,000 and closing stock ₹40,000 are both in the TB. Prepare the Trading A/c.',
             ['Dr.: To Adjusted Purchases 1,80,000', 'Cr.: By Closing Stock 40,000', 'BS: Closing Stock 40,000']),
        'Closing stock inside the TB is already deducted from purchases: crediting Trading again counts it twice.',
        'Trading Dr. Adjusted Purchases 1,80,000 only; closing stock ₹40,000 goes to the <b>Balance Sheet only</b>.'))

    wrongd = (60000 - 1000) * 0.02
    C.append(trap('t19-disc', T[5],
        work('Debtors ₹60,000; further BD ₹1,000; PDD 5%; provision for discount 2%. Find the provision for discount.',
             ['Debtors after bad debts = 59,000', f'Discount = 2% × 59,000 = {num(wrongd, 0)}']),
        'The discount is worked on GOOD debtors, after deducting the new PDD too.',
        f'Good debtors = 59,000 − {num(new_p, 0)} = {num(bsd, 0)}; discount = 2% × {num(bsd, 0)} = <b>{R(disc)}</b>.'))

    C.append(trap('t19-mc', T[9],
        work('NP before commission ₹1,10,000. The manager gets 10% of NP after charging such commission. Find it.',
             [f'Commission = 1,10,000 × 10/100 = {num(mb, 0)}']),
        '"After charging such commission" uses R/(100 + R).',
        f'1,10,000 × 10/110 = <b>{R(ma)}</b> (check: 10% of 1,00,000).'))

    C.append(trap('t19-once', T[0],
        work('Salaries ₹44,000 in TB; ₹4,000 outstanding. Show it.',
             ['P&amp;L Dr.: Salaries 44,000 + 4,000 = 48,000', 'Done — the BS does not change']),
        'An adjustment outside the TB has TWO effects; the outstanding salary is also a liability.',
        'P&amp;L 48,000 <b>and</b> BS liabilities: Outstanding Salaries 4,000. Missing the second effect makes the BS differ.'))

    C.append(trap('t19-samples', T[7],
        work('Goods ₹3,000 given as free samples and goods ₹5,000 taken by the owner. Show them.',
             ['Purchases less 3,000 and 5,000', 'P&amp;L: Advertisement + 3,000', 'BS assets: Free samples 3,000; capital unchanged']),
        'Free samples have no BS effect; goods taken by the owner must be added to drawings.',
        'Samples: Purchases − 3,000, Advertisement + 3,000, <b>no BS effect</b>. Owner\'s goods: Purchases − 5,000, <b>drawings + 5,000</b>.'))

    C.append(trap('t19-rent13', T[2],
        work('Rent ₹26,000 in the TB was paid for 13 months. Show it.',
             ['Rent is an expense of the year', 'P&amp;L Dr.: Rent 26,000']),
        'One of the 13 months belongs to next year: it is prepaid.',
        f'Rent a month = 26,000 ÷ 13 = {num(pre2, 0)} → P&amp;L Dr. {num(p2["rent"] - pre2, 0)}; BS assets: <b>Prepaid Rent {num(pre2, 0)}</b>.'))

    return C
