"""Ch 16 Provisions and Reserves: revision cards. Facts are tied to the verified Notes (Accountancy/src/frag/ch16_detail.html)
with h.cite(...); every figure (provision for doubtful debts, P&L charge, write-back, secret reserve, reserves out of profit) is
computed here and tied to the figure the Notes print with h.near(...). Entries are built with h.je(...), which checks the balance.
Sample questions are the Notes' own illustrations, MCQs, Assertion–Reason items and cases; trap cards come from the Traps box."""

CH = 16
TITLE = 'Provisions and Reserves'
UNIT = '2'
TOPICS = [
    ('Provisions', '16-1-provisions-meaning'),
    ('Provision for doubtful debts', '16-2-provision-for-doubtful-debts-basics'),
    ('Reserves', '16-3-reserves-meaning'),
    ('Provision vs reserve', '16-4-difference-between-provision-and-reserve'),
    ('Kinds of reserves', '16-5-types-of-reserves'),
    ('Secret reserve', '16-8-secret-reserve'),
    ('Reserve fund and entries', '16-9-reserve-vs-reserve-fund'),
]

GAPS = {
    'c16-pdd': '<b>− Further bad debts</b>',
    'c16-pvr': '<b>Appropriation</b> of profit',
    'c16-capres': '<b>Premium</b> on issue of shares or debentures',
    'c16-res': '<b>only when there is profit</b>',
    'c16-fund': '<b>invested outside</b>',
    'c16-secret': '<b>does not appear</b>',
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
    N = 'ch16_detail'
    cite = lambda *p: h.cite(N, *p)
    cq = lambda *p: h.cite('ch16_quick', *p)
    cc = lambda *p: h.cite('ch16_cheat', *p)
    T = [t for t, _ in TOPICS]
    R = lambda x: '₹' + num(x, 0)

    def jl(dr, cr):
        """an entry written on one line inside a worked step (debits must equal credits)"""
        assert sum(a for _, a in dr) == sum(a for _, a in cr), (dr, cr)
        return ' · '.join(f'{n} Dr. {num(a, 0)}' for n, a in dr) + ' → ' + ' · '.join(f'To {n} {num(a, 0)}' for n, a in cr)
    C = []

    # ---------------- Provisions ----------------
    cite('written off or retained by way of providing for depreciation, renewals or diminution in the value of assets',
         'known liability of which the amount cannot be determined with substantial accuracy', 'charge against profit',
         'Provision for depreciation', 'Provision for bad and doubtful debts', 'Provision for discount on debtors',
         'Provision for taxation', 'Provision for repairs and renewals', 'Provision for warranty claims')
    cite('Provision is a: (a) charge against profit (b) appropriation of profit (c) liability (d) asset. [a]')
    C.append(card('c16-prov', T[0],
        'Define a <b>provision</b> and give four examples.',
        '<div class="lt">A <b>provision</b> is an amount <b>written off or retained</b> for depreciation, renewals or fall in the value of assets, '
        'or for a <b>known liability</b> whose amount <b>cannot be determined with substantial accuracy</b>. It is a <b>charge against profit</b>.</div>' +
        ul('Provision for <b>depreciation</b>', 'Provision for <b>doubtful debts</b>', 'Provision for <b>discount on debtors</b>',
           'Provision for <b>taxation</b>', 'Provision for <b>repairs and renewals</b>'),
        ex('Provision is a: (a) charge against profit (b) appropriation of profit (c) liability (d) asset.',
           ['It is made BEFORE profit is known, so it reduces the profit', 'Appropriation = what is done with profit after it is found (that is a reserve)'],
           '(a) charge against profit'),
        note='Key words for full marks: "known liability", "amount uncertain", "charge against profit".'))

    cite('Created by debiting the Profit and Loss Account', 'made whether there is profit or loss',
         'deducted from the asset concerned', 'shown on the liabilities side (e.g. provision for taxation)',
         'Provision for taxation is shown in the Balance Sheet: (a) as deduction from an asset (b) on liabilities side (c) not shown (d) under capital. [b]')
    C.append(card('c16-prov-bs', T[0],
        'How is a provision <b>created</b>, and where does it appear in the <b>Balance Sheet</b>?',
        h.je([('Profit and Loss A/c', 1)], [('Provision for … A/c', 1)]).replace('>1<', '>…<') +
        ul('Made <b>every year, profit or loss</b> (compulsory)',
           'BS: <b>deducted from the asset</b> (PDD from debtors, depreciation from the fixed asset)',
           'or on the <b>liabilities side</b> (provision for taxation: a current liability)'),
        ex('Provision for taxation is shown in the Balance Sheet: (a) as deduction from an asset (b) on liabilities side (c) not shown (d) under capital.',
           ['Tax is an amount the business will have to PAY: a liability', 'It is not linked to any asset, so it cannot be deducted from one'],
           '(b) on liabilities side'),
        trap='Showing provision for doubtful debts on the liabilities side: deduct it from debtors.'))

    cite('Matching', 'calculation of true profits', 'True financial position', 'Prudence', 'Legal requirement for companies')
    pct = 40000 / 800000 * 100
    cite('set aside ₹40,000 for doubtful debts on debtors of ₹8,00,000', '(i) Provision (5% PDD)')
    C.append(card('c16-prov-obj', T[0],
        'Why are provisions made? Give the <b>objectives</b> of creating provisions.',
        ul('<b>Matching</b>: revenue and its expenses meet in the same year → true profit',
           '<b>True position</b>: assets not overstated, liabilities not understated',
           '<b>Prudence</b>: anticipated losses recorded, so profit is not overstated',
           '<b>Legal</b>: companies must provide for depreciation and tax'),
        ex('Case: Ravi\'s accountant set aside ₹40,000 for doubtful debts on debtors of ₹8,00,000. What is this item, and at what rate?',
           ['It is for a known loss (some debtors may not pay) whose amount is uncertain → provision',
            f'Rate = 40,000 ÷ 8,00,000 × 100 = {h.g(near(pct, 5))}%'],
           f'A provision (PDD @ {h.g(pct)}%)')))

    # ---------------- Provision for doubtful debts ----------------
    cite('irrecoverable (insolvency, death, absconding)', 'actual loss', 'may or may not be recovered', 'usually a % of debtors')
    C.append(card('c16-bd-dd', T[1],
        'Bad debts vs doubtful debts: how is each treated?',
        tb(['Basis', 'Bad debts', 'Doubtful debts'],
           [['Meaning', 'Irrecoverable (insolvency, death, absconding)', 'May or may not be recovered'],
            ['Loss', 'Actual, known', 'Expected, amount unknown'],
            ['Treatment', '<b>Written off</b>', '<b>Provision</b> (a % of debtors)'],
            ['Entry', 'Bad Debts Dr. To Debtors', 'P&amp;L Dr. To PDD']]),
        ex('A debtor owing ₹5,000 is declared insolvent and nothing will be received. Pass the entry.',
           ['The loss is certain → bad debt, written off', jl([('Bad Debts A/c', 5000)], [('Debtors A/c', 5000)])],
           'Bad Debts A/c Dr. 5,000 To Debtors A/c 5,000'),
        note='Then the bad debts are transferred to the provision (or to P&L).'))

    # Illustration 1
    D1, BD1, r1, old1 = 205000, 5000, 0.05, 6000
    new1 = near((D1 - BD1) * r1, 10000)
    chg1 = near(BD1 + new1 - old1, 9000)
    net1 = near(D1 - BD1 - new1, 190000)
    cite('New PDD = (Debtors − Further bad debts) × %', 'Charge to P&L = Bad debts + New provision − Old provision')
    # MCQ: debtors 1,50,000, BD 10,000, 5%, old 4,000
    newm = near((150000 - 10000) * 0.05, 7000)
    chgm = near(10000 + newm - 4000, 13000)
    cite('Debtors ₹1,50,000; further bad debts ₹10,000; PDD 5%; old PDD ₹4,000. Amount debited to P&L for bad debts and PDD: (a) ₹13,000 (b) ₹13,500 (c) ₹17,000 (d) ₹6,000. [a]')
    C.append(card('c16-pdd', T[1],
        'Provision for doubtful debts: the two formulas (new PDD and the charge to P&amp;L).',
        '<div class="lt">New PDD = (Debtors <b>− Further bad debts</b>) × %<br>'
        'Charge to P&amp;L = Bad debts + New PDD − Old PDD</div>' +
        ul('Charge <b>negative</b> → old provision was too big: the excess is <b>written back</b> (credited) to P&amp;L'),
        ex('Debtors ₹1,50,000; further bad debts ₹10,000; PDD 5%; old PDD ₹4,000. Amount debited to P&amp;L for bad debts and PDD: (a) ₹13,000 (b) ₹13,500 (c) ₹17,000 (d) ₹6,000.',
           [f'New PDD = (1,50,000 − 10,000) × 5% = {R(newm)}',
            f'Charge = 10,000 + {num(newm, 0)} − 4,000 = {R(chgm)}'],
           f'(a) {R(chgm)}'),
        trap='PDD % on debtors BEFORE deducting further bad debts is the wrong base.'))

    cite('On 31 March 2026 the debtors of Sagar Stores were ₹2,05,000', 'Further bad debts ₹5,000', '@ 5%',
         'The opening Provision for Doubtful Debts was ₹6,000', '(Being bad debts written off)',
         '(Being bad debts transferred to Provision for Doubtful Debts A/c)')
    C.append(card('c16-pdd-je', T[1],
        'Pass the three year-end entries for bad debts and the provision (debtors ₹2,05,000, further bad debts ₹5,000, PDD @ 5%, old PDD ₹6,000).',
        jes(h, ([('Bad Debts A/c', BD1)], [('Debtors A/c', BD1)], 'bad debts written off'),
            ([('Provision for Doubtful Debts A/c', BD1)], [('Bad Debts A/c', BD1)], 'bad debts transferred to PDD'),
            ([('Profit and Loss A/c', chg1)], [('Provision for Doubtful Debts A/c', chg1)], f'new provision @ 5% of {num(D1 - BD1, 0)}')),
        ex('Illustration 1 (Sagar Stores): find the new provision, the P&amp;L charge and debtors in the Balance Sheet.',
           [f'Debtors after bad debts = 2,05,000 − 5,000 = {R(D1 - BD1)}',
            f'New PDD = 5% × {num(D1 - BD1, 0)} = {R(new1)}',
            f'Charge = 5,000 + {num(new1, 0)} − 6,000 = {R(chg1)}',
            f'BS: 2,05,000 − 5,000 − {num(new1, 0)} = {R(net1)}'],
           f'PDD {R(new1)} · P&amp;L {R(chg1)} · debtors {R(net1)}'),
        note='The bad debts are absorbed by the provision, so P&L is charged only the top-up.'))

    tot_dr = BD1 + new1
    tot_cr = old1 + chg1
    assert tot_dr == tot_cr
    cite('To Bad Debts A/c 5,000', 'By Balance b/d 6,000', 'To Balance c/d 10,000', 'By Profit and Loss A/c 9,000', '15,000 15,000')
    C.append(card('c16-pdd-ac', T[1],
        'Prepare the <b>Provision for Doubtful Debts Account</b> for Illustration 1 (old PDD ₹6,000, bad debts ₹5,000, new PDD ₹10,000).',
        tb(['Dr.', '₹', 'Cr.', '₹'],
           [['To Bad Debts', num(BD1, 0), 'By Balance b/d', num(old1, 0)],
            ['To Balance c/d', num(new1, 0), 'By P&amp;L A/c', f'<b>{num(chg1, 0)}</b>'],
            ['', f'<b>{num(tot_dr, 0)}</b>', '', f'<b>{num(tot_cr, 0)}</b>']]) +
        ul('<b>P&amp;L figure</b> is the balancing figure on the credit side',
           '<b>Extract</b>: P&amp;L Dr. Bad debts 5,000 + New 10,000 − Old 6,000 = 9,000; BS Debtors 2,05,000 − 5,000 − 10,000 = 1,90,000'),
        ex('Same account if the old PDD were ₹18,000 (Illustration 2). What goes on the debit side?',
           ['Credit: By Balance b/d 18,000',
            f'Debit: To Bad Debts 5,000 + To Balance c/d {num(new1, 0)} = {num(tot_dr, 0)}',
            f'Balancing figure on the debit side = 18,000 − {num(tot_dr, 0)} = {num(near(18000 - tot_dr, 3000), 0)}'],
           f'To Profit and Loss A/c (excess) {R(18000 - tot_dr)}')))

    exc2 = near(18000 - (BD1 + new1), 3000)
    cite('excess ₹3,000 credited to P&L', 'Old PDD ₹12,000; bad debts ₹2,000; new PDD required ₹7,000. Effect on P&L?',
         '12,000 − (2,000 + 7,000) = ₹3,000 credited (written back) to P&L')
    wb = near(12000 - (2000 + 7000), 3000)
    C.append(card('c16-pdd-excess', T[1],
        'The old provision is <b>more</b> than bad debts + new provision. What entry is passed, and what does the Balance Sheet show?',
        h.je([('Provision for Doubtful Debts A/c', exc2)], [('Profit and Loss A/c', exc2)], 'excess provision written back') +
        ul('Excess = Old PDD − (Bad debts + New PDD), <b>credited</b> to P&amp;L',
           f'BS still shows debtors less the <b>new</b> PDD (e.g. 2,00,000 − 10,000 = {R(net1)})'),
        ex('Old PDD ₹12,000; bad debts ₹2,000; new PDD required ₹7,000. Effect on P&amp;L?',
           ['Needed = 2,000 + 7,000 = ₹9,000', f'Excess = 12,000 − 9,000 = {R(wb)}'],
           f'{R(wb)} credited (written back) to P&amp;L'),
        note='Illustration 2: old PDD ₹18,000 → excess ₹3,000 written back.'))

    # ---------------- Reserves ----------------
    cite('A part of profit that is set aside', 'to strengthen its financial position', 'Can be created only when there is profit',
         'Reserves and Surplus', 'Reserve is created: (a) whether profit or loss (b) only when there is profit (c) only in a loss (d) only by companies. [b]')
    C.append(card('c16-res', T[2],
        'What is a <b>reserve</b>? How is it created and shown?',
        '<div class="lt">A part of <b>profit</b> set aside (retained) in the business to strengthen its financial position or meet future contingencies — '
        'an <b>appropriation of profit</b>, created <b>only when there is profit</b>.</div>' +
        h.je([('Profit and Loss A/c', 1)], [('General Reserve A/c', 1)]).replace('>1<', '>…<') +
        ul('BS: <b>liabilities side</b> (companies: Reserves and Surplus)',
           'Firm: P&amp;L Appropriation A/c Dr.; company: Surplus'),
        ex('Reserve is created: (a) whether profit or loss (b) only when there is profit (c) only in a loss (d) only by companies.',
           ['A reserve is a part of profit kept back', 'No profit → nothing to set aside'],
           '(b) only when there is profit')))

    cite('Meeting a future contingency', 'Strengthening the general financial position', 'Redeeming a long-term liability like debentures',
         'ploughing back of profit', 'equalising dividends', 'Increase working capital',
         'Not possible — a reserve is an appropriation of profit; with a loss there is nothing to appropriate. Provisions must still be made.')
    C.append(card('c16-res-why', T[2],
        'Give the <b>purposes</b> and <b>importance</b> of reserves.',
        ul('<b>Contingency</b>: meet an unknown future loss',
           '<b>Strength</b>: better financial position and credit-worthiness',
           '<b>Redeem</b> long-term liabilities like debentures',
           '<b>Expansion</b> from own funds (ploughing back of profit)',
           '<b>Equalise dividends</b> across good and bad years',
           '<b>Working capital</b> rises as profit is kept, not withdrawn'),
        ex('Competency: a business with a net loss wants to create a General Reserve "to look strong". Advise.',
           ['A reserve is an appropriation of profit', 'With a loss there is nothing to appropriate', 'Provisions, however, are still compulsory'],
           'Not possible; provisions must still be made'),
        trap='No reserve in a loss year; a provision is still compulsory.'))

    # ---------------- Provision vs reserve ----------------
    cite('Charge against profit', 'Appropriation of profit', 'Reduces net (taxable) profit', 'No effect', 'Compulsory', 'Generally voluntary',
         'Cannot be used for distribution of dividend', 'General (revenue) reserve can be used for dividend', 'Never invested outside',
         'Provision = CHARGE against profit · Reserve = APPROPRIATION of profit')
    cite('A: Provision reduces taxable profit. R: Provision is a charge against profit made before net profit is ascertained. [a]')
    cc('Strengthen position; unknown contingency', 'Liabilities side, Reserves &amp; Surplus'.replace('&amp;', '&'))
    C.append(card('c16-pvr', T[3],
        'Distinguish between a <b>provision</b> and a <b>reserve</b>.',
        tb(['Basis', 'Provision', 'Reserve'],
           [['Nature', '<b>Charge</b> against profit', '<b>Appropriation</b> of profit'],
            ['Purpose', 'Known liability / loss in value', 'Strength; unknown contingency'],
            ['Taxable profit', 'Reduces', 'No effect'],
            ['Compulsion', 'Compulsory, even in loss', 'Only if profit'],
            ['BS', 'Less from asset / current liability', 'Liabilities: Reserves &amp; Surplus'],
            ['Dividend', 'Never', 'General reserve: yes'],
            ['Invested outside', 'Never', 'Possible → reserve fund']]) +
        mn('Provision = CHARGE against profit · Reserve = APPROPRIATION of profit'),
        ex('A: Provision reduces taxable profit. R: Provision is a charge against profit made before net profit is ascertained. ' + AR,
           ['A is true: it is debited before profit is found', 'R is true and is the reason A happens'],
           '(a)'),
        trap='Calling provision for doubtful debts a "reserve": it is a provision (old papers say "Reserve for doubtful debts").'))

    # ---------------- Kinds of reserves ----------------
    cite('created from revenue profits which arise out of the normal operating activities', 'freely available for distribution as dividend',
         'When the purpose for which reserve is created is not specified, it is called General Reserve', 'free reserve',
         'Specific reserve is the reserve which is created for some specific purpose and can be utilised only for that purpose',
         'Dividend Equalisation Reserve', 'Workmen Compensation Reserve', 'Investment Fluctuation Reserve', 'Debenture Redemption Reserve',
         'To maintain a stable rate of dividend', 'To pay compensation to workers', 'To meet a fall in the market value of investments',
         'To redeem (repay) debentures out of profits')
    cite('Dividend Equalisation Reserve is a: (a) general reserve (b) specific reserve (c) capital reserve (d) secret reserve. [b]')
    C.append(card('c16-specific', T[4],
        'Name the four <b>specific reserves</b> and the purpose of each.',
        ul('<b>Dividend Equalisation</b>: keep the rate of dividend stable',
           '<b>Workmen Compensation</b>: pay workers\' claims (e.g. accidents)',
           '<b>Investment Fluctuation</b>: meet a fall in market value of investments',
           '<b>Debenture Redemption</b>: repay debentures out of profits') +
        '<div class="lt">Revenue reserves = <b>General</b> (purpose not stated, free) + <b>Specific</b> (one stated purpose only).</div>',
        ex('Dividend Equalisation Reserve is a: (a) general reserve (b) specific reserve (c) capital reserve (d) secret reserve.',
           ['It is created for one stated purpose (a stable dividend)', 'One stated purpose → specific'],
           '(b) specific reserve'),
        note='Revenue reserves come from normal operating profits and are available for dividend.',
        fig=h.fig(N, 0, 'Classification of reserves')))

    cite('Not specified — for any purpose', 'Created for a specific stated purpose', 'Earmarked reserve',
         'A: General reserve can be used for any purpose. R: It is created for a specific purpose. [c]')
    C.append(card('c16-gvs', T[4],
        'Distinguish between a <b>general reserve</b> and a <b>specific reserve</b>.',
        tb(['Basis', 'General', 'Specific'],
           [['Purpose', 'Not specified', 'One stated purpose'],
            ['Use', 'Any purpose, incl. dividend', 'Only that purpose'],
            ['Also called', 'Free reserve', 'Earmarked reserve'],
            ['Example', 'General Reserve', 'Dividend Equalisation, DRR']]),
        ex('A: General reserve can be used for any purpose. R: It is created for a specific purpose. ' + AR,
           ['A is true: its purpose is not fixed', 'R is false: that describes a specific reserve'],
           '(c)'),
        note='Case: "₹50,000 to a reserve for any future need" = general reserve.'))

    srcs = ['<b>Premium</b> on issue of shares or debentures', 'Profit on <b>sale</b> of fixed assets', 'Profit on <b>redemption</b> of debentures',
            'Profit on <b>revaluation</b> of fixed assets and liabilities', 'Profits <b>prior to incorporation</b>', 'Profit on <b>reissue</b> of forfeited shares']
    cite('Premium on issue of shares or debentures', 'Profit on sale of fixed assets', 'Profit on redemption of debentures',
         'Profit on revaluation of fixed assets & liabilities', 'Profits prior to incorporation', 'Profit on reissue of forfeited shares',
         'writing off capital losses', 'issuing fully paid bonus shares',
         'Premium on issue of shares is an example of: (a) revenue reserve (b) general reserve (c) capital reserve (d) secret reserve. [c]')
    C.append(card('c16-capres', T[4],
        'What is a <b>capital reserve</b>? Name its six sources and two uses.',
        '<div class="lt">Created out of <b>capital profits</b> (not from normal operations); generally <b>not</b> available for dividend.</div>' +
        ul(*srcs) + '<div class="lt"><b>Used for</b>: writing off capital losses · issuing fully paid bonus shares.</div>',
        ex('Premium on issue of shares is an example of: (a) revenue reserve (b) general reserve (c) capital reserve (d) secret reserve.',
           ['The premium does not come from normal trading', 'Capital profit → capital reserve'],
           '(c) capital reserve'),
        note='For a sole proprietor, profit on sale of a fixed asset is simply credited to P&L.'))

    cite('Out of revenue profits from normal operating activities', 'Out of capital profits not from normal operations',
         'Can be distributed as dividend', 'Generally cannot be distributed as dividend',
         'A: Capital reserve is freely available for dividend. R: Capital reserve is created out of capital profits. [d]')
    C.append(card('c16-rvc', T[4],
        'Distinguish between a <b>revenue reserve</b> and a <b>capital reserve</b>.',
        tb(['Basis', 'Revenue reserve', 'Capital reserve'],
           [['Source', 'Revenue profits (normal operations)', 'Capital profits'],
            ['Purpose', 'Strength, contingency, a need', 'Legal / accounting practice'],
            ['Dividend', 'Yes', 'Generally no'],
            ['Use', 'Any / stated purpose', 'Capital losses, bonus shares'],
            ['Example', 'General, Dividend Equalisation', 'Securities premium, revaluation']]),
        ex('A: Capital reserve is freely available for dividend. R: Capital reserve is created out of capital profits. ' + AR,
           ['A is false: capital reserve is generally NOT distributable', 'R is true'],
           '(d)'),
        trap='Saying capital reserve is distributable as dividend: generally it is not.'))

    # ---------------- Secret reserve ----------------
    cite('Secret reserve is a reserve which does not appear in the balance sheet', 'hidden reserve',
         'Charging excessive depreciation on fixed assets', 'Over-provision for doubtful debts', 'Undervaluation of closing stock',
         'Charging capital expenditure to revenue', 'Showing contingent liabilities as actual liabilities',
         'To reduce tax liability', 'hide true profit from competitors', 'dividend stability', 'Common in banking and insurance companies',
         'true and fair view', 'full disclosure principle',
         'Undervaluation of closing stock creates: (a) general reserve (b) reserve fund (c) secret reserve (d) capital reserve. [c]')
    C.append(card('c16-secret', T[5],
        'What is a <b>secret reserve</b>? How is it created, and why?',
        '<div class="lt">A reserve that <b>does not appear</b> in the Balance Sheet (hidden reserve): profit and assets are understated or liabilities overstated.</div>' +
        ul('<b>Methods</b>: excess depreciation · over-provision for doubtful debts · undervalued stock · capital expenditure charged to revenue · contingent liabilities shown as actual',
           '<b>Why</b>: reduce tax · hide profit from competitors · steady dividends (banks, insurers)',
           '<b>Demerit</b>: no true and fair view; against <b>full disclosure</b>'),
        ex('Undervaluation of closing stock creates: (a) general reserve (b) reserve fund (c) secret reserve (d) capital reserve.',
           ['Lower closing stock → lower profit and lower assets', 'The hidden difference is not shown anywhere'],
           '(c) secret reserve')))

    dep_b, dep_p = 400000 * 0.25, 400000 * 0.15
    st_b, st_p = 250000, 280000
    pd_b, pd_p = 300000 * 0.10, 300000 * 0.05
    s1, s2, s3 = near(dep_b - dep_p, 40000), near(st_p - st_b, 30000), near(pd_b - pd_p, 15000)
    tot_s = near(s1 + s2 + s3, 85000)
    cite('charged depreciation @ 25% on machinery of ₹4,00,000 when 15% was proper', 'valued closing stock at ₹2,50,000 though its correct value was ₹2,80,000',
         'provision for doubtful debts @ 10% on debtors of ₹3,00,000 when 5% was adequate', 'Total secret reserve (profit understated by) 85,000',
         'A: Secret reserve does not appear in the Balance Sheet. R: It is created by understating assets or overstating liabilities. [a]')
    C.append(card('c16-secret-calc', T[5],
        'How do you <b>measure</b> a secret reserve hidden in the accounts?',
        '<div class="lt">For each item: <b>secret reserve = how much profit was understated</b> = amount charged in books − proper amount (or proper value − value shown); then add.</div>' +
        tb(['Item', 'Books', 'Proper', 'Secret'],
           [['Dep. 25% vs 15% on 4,00,000', num(dep_b, 0), num(dep_p, 0), num(s1, 0)],
            ['Closing stock', num(st_b, 0), num(st_p, 0), num(s2, 0)],
            ['PDD 10% vs 5% on 3,00,000', num(pd_b, 0), num(pd_p, 0), num(s3, 0)],
            ['Total', '', '', f'<b>{num(tot_s, 0)}</b>']]),
        ex('Illustration 3: depreciation 25% (proper 15%) on ₹4,00,000; stock shown ₹2,50,000 (correct ₹2,80,000); PDD 10% (proper 5%) on ₹3,00,000. Find the secret reserve.',
           [f'Depreciation: {num(dep_b, 0)} − {num(dep_p, 0)} = {num(s1, 0)}',
            f'Stock: {num(st_p, 0)} − {num(st_b, 0)} = {num(s2, 0)}',
            f'PDD: {num(pd_b, 0)} − {num(pd_p, 0)} = {num(s3, 0)}'],
           f'{R(tot_s)} (profit and capital understated by this)'),
        note='A–R: "Secret reserve does not appear in the BS; it is made by understating assets" → (a).'))

    cite('charged a new computer of ₹60,000 to the Office Expenses account', 'Secret reserve of ₹60,000; violates full disclosure (true and fair view)')
    C.append(trap('t16-computer', T[5],
        work('Ravi charged a new computer of ₹60,000 to Office Expenses. What has this created?',
             ['Office expenses are a revenue expense', 'Charging it to P&L is a provision for the future', 'Answer: a provision of ₹60,000']),
        'A computer is capital expenditure; charging it to revenue understates profit and assets: that hides a reserve.',
        'A <b>secret reserve of ₹60,000</b>; it violates <b>full disclosure</b> (true and fair view).'))

    # ---------------- Reserve fund and entries ----------------
    cite('invested outside the business in specified securities', 'Reserve Fund', 'Securities can be sold to get cash quickly when required',
         'Earns interest/dividend on the investments', 'Liabilities side (reserve fund) and assets side (Reserve Fund Investments)',
         'When a reserve is invested outside the business it is called: (a) secret reserve (b) reserve fund (c) sinking fund (d) capital reserve. [b]')
    C.append(card('c16-fund', T[6],
        'Distinguish between a <b>reserve</b> and a <b>reserve fund</b>.',
        '<div class="lt">A reserve fund is a reserve whose amount is <b>invested outside</b> the business in specified securities.</div>' +
        tb(['Basis', 'Reserve', 'Reserve fund'],
           [['Investment', 'Stays in business assets', 'Outside, in securities'],
            ['Cash', 'May not be ready', 'Sell securities quickly'],
            ['Income', 'Through the business', 'Interest / dividend'],
            ['BS', 'Liabilities side', 'Both sides']]),
        ex('When a reserve is invested outside the business it is called: (a) secret reserve (b) reserve fund (c) sinking fund (d) capital reserve.',
           ['Invested outside → a fund that can be turned into cash', 'Entry: Reserve Fund Investment A/c Dr. To Bank A/c'],
           '(b) reserve fund')))

    np4 = 300000
    gr4 = near(np4 * 0.10, 30000)
    left4 = near(np4 - gr4 - 25000, 245000)
    cite('net profit of ₹3,00,000', 'transfer 10% of net profit to General Reserve', '₹25,000 to an Investment Fluctuation Reserve',
         'invested ₹50,000 of reserve in Government securities', '3,00,000 − 30,000 − 25,000 = ₹2,45,000', 'Total 1,05,000 1,05,000')
    C.append(card('c16-res-je', T[6],
        'Sagar Stores: net profit ₹3,00,000; 10% to General Reserve; ₹25,000 to Investment Fluctuation Reserve; ₹50,000 of reserve invested in Government securities. Pass the entries.',
        jes(h, ([('Profit and Loss A/c', gr4)], [('General Reserve A/c', gr4)], '10% of net profit'),
            ([('Profit and Loss A/c', 25000)], [('Investment Fluctuation Reserve A/c', 25000)], 'specific reserve'),
            ([('Reserve Fund Investment A/c', 50000)], [('Bank A/c', 50000)], 'reserve invested outside')),
        ex('In Illustration 4, how much profit is left in P&amp;L (added to capital), and where do the items appear?',
           [f'General Reserve = 10% × 3,00,000 = {R(gr4)}',
            f'Left = 3,00,000 − {num(gr4, 0)} − 25,000 = {R(left4)}',
            'Reserves → liabilities side; ₹50,000 investment → assets side'],
           f'{R(left4)}'),
        note='Other entries: PDD Dr. To Bad Debts (write off against provision) · General Reserve Dr. To P&L (meet a loss).'))

    # ---------------- Trap cards ----------------
    wrong = (D1) * r1
    C.append(trap('t16-base', T[1],
        work('Debtors ₹2,05,000; further bad debts ₹5,000; PDD @ 5%; old PDD ₹6,000. Find the charge to P&amp;L.',
             [f'New PDD = 5% × 2,05,000 = {num(wrong, 0)}',
              f'Charge = 5,000 + {num(wrong, 0)} − 6,000 = {num(BD1 + wrong - old1, 0)}']),
        'The % is applied on debtors AFTER deducting further bad debts.',
        f'New PDD = 5% × 2,00,000 = {R(new1)}; charge = 5,000 + 10,000 − 6,000 = <b>{R(chg1)}</b>.'))

    C.append(trap('t16-liab', T[1],
        work('Where is the new PDD of ₹10,000 shown in the Balance Sheet?',
             ['PDD has a credit balance', 'Credit balances go on the liabilities side', 'Answer: liabilities side, ₹10,000']),
        'PDD is deducted from debtors on the assets side, not shown as a liability.',
        f'Assets side: Debtors 2,00,000 <b>less</b> PDD 10,000 = <b>{R(net1)}</b>.'))

    C.append(trap('t16-loss', T[2],
        work('A trader made a loss this year. Which must he still make: a provision for depreciation, a general reserve, or both?',
             ['Both are set aside out of profit', 'There is a loss', 'Answer: neither']),
        'A provision is a charge against profit and is compulsory even in a loss; only the reserve needs a profit.',
        'The <b>provision</b> must still be made; the <b>reserve</b> cannot be created in a loss year.'))

    C.append(trap('t16-capdiv', T[4],
        work('A company has a capital reserve from securities premium. Can it use it to pay a cash dividend?',
             ['A reserve is an appropriation of profit', 'Reserves can be used for dividend', 'Answer: yes']),
        'Only revenue (general) reserves are distributable; capital reserve is generally not.',
        'Generally <b>no</b>: capital reserve is used to write off capital losses or issue fully paid bonus shares.'))

    return C
