"""Ch 8 Sources of Business Finance: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch08_detail.html, and ch08_cheat.html for its summary lines) with h.cite(...): the build stops if a
name, list item, figure or answer is not in the Notes. The worked figures (dilution of control at Nilgiri Tea, cumulative
preference dividend at Deccan Spinners, retained share at Sundaram Foods, the zero interest debenture, the after-tax cost of
debentures at Orissa Alloys) are computed here and tied to what the Notes print with h.near.
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and practice questions; trap cards come from the
Notes' Trap boxes and "Classic traps"."""

CH = 8
TITLE = 'Sources of Business Finance'
UNIT = '7'
TOPICS = [
    ('Business finance and its need', '8-1-meaning-nature-and-significance-of-business-'),
    ('Classification of sources', '8-2-classification-of-sources-of-funds'),
    ('Equity shares', '8-3-owners-funds-1-equity-shares'),
    ('Preference shares', '8-4-owners-funds-2-preference-shares'),
    ('Retained earnings', '8-5-owners-funds-3-retained-earnings'),
    ('Debentures and bonds', '8-6-borrowed-funds-1-debentures-and-bonds'),
    ('Banks and financial institutions', '8-7-borrowed-funds-2-loans-from-commercial-banks'),
    ('Public deposits, trade credit, ICDs', '8-9-borrowed-funds-4-public-deposits'),
    ("Owners' vs borrowed funds", '8-12-owners-funds-vs-borrowed-funds'),
    ('Other sources (read once)', '8-13-other-sources-in-the-ncert-chapter-not-in-2'),
]

GAPS = {
    'c08-meaning': '<b>life blood</b>',
    'c08-pos': '<b>Ownership</b>',
    'c08-equity': '<b>residual owners</b>',
    'c08-pref': '<b>fixed rate of dividend</b>',
    'c08-re-ml': '<b>No explicit cost</b>',
    'c08-deb-ml': '<b>tax-deductible</b>',
    'c08-icd': '<b>7 days to 1 year</b>',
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
    N = 'ch08_detail'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite('ch08_cheat', *p)
    n0 = lambda x: h.num(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Business finance ----------------
    cite('The funds required by a business to start, run and grow its activities', 'life blood of business',
         'Needed by every business', 'Owner\'s capital is rarely enough', 'Needs are of different kinds and periods', 'Need keeps changing',
         'Finance is called the ______ of business', 'Ans (b)')
    C.append(card('c08-meaning', T[0],
        'What is <b>business finance</b>? State its <b>nature</b> in four points.',
        '<div class="lt"><b>Business finance</b> = the funds required by a business to start, run and grow its activities: the <b>life blood</b> of business.</div>' +
        ul('<b>Needed by every business</b>, big or small', '<b>Owner\'s capital is rarely enough</b>: other sources are needed',
           '<b>Different kinds and periods</b> of need → a mix of sources', 'The <b>need keeps changing</b> (growth, festive season, new place)'),
        ex('Finance is called the ______ of business. (a) brain (b) life blood (c) backbone (d) heart.',
           ['Money is to a business what blood is to the body', 'Nothing can be bought, made or sold without it'],
           '(b) life blood')))

    cite('Funds needed to buy stock of raw material and pay wages are', '(b) working capital', 'Buying fixed assets',
         'Current assets and day-to-day expenses', 'Credit sales, slow turnover, seasonal business', 'Manufacturing, large size, costly technology',
         'Trade credit, bank credit, public deposits, ICDs', 'Shares, debentures, retained earnings, long-term loans',
         'build higher stocks before festivals such as Diwali or Onam')
    C.append(card('c08-fixed-wc', T[0],
        'Why does a business need funds? Compare <b>fixed capital</b> and <b>working capital</b>.',
        tbl(['Basis', 'Fixed capital', 'Working capital'],
            [('Used for', 'Fixed assets', 'Current assets, daily expenses'),
             ('Period', 'Long term', 'Short term; circulates'),
             ('Higher when', 'Manufacturing, large size', 'Credit sales, slow turnover'),
             ('Usual source', 'Shares, debentures, long loans', 'Trade credit, bank credit, ICDs')]) +
        '<div class="lt" style="margin-top:6px">Third need: <b>growth, expansion and modernisation</b> (new technology, festive stock, new branch, new location).</div>',
        ex('Funds needed to buy stock of raw material and pay wages are (a) fixed capital (b) working capital (c) owned capital (d) venture capital.',
           ['Stock and wages are day-to-day needs', 'They keep circulating: cash → stock → debtors → cash'],
           '(b) working capital'),
        note='Working capital cycle: cash → raw materials → finished goods → debtors → cash again.'))

    # ---------------- Classification ----------------
    cite("What is meant by owners' funds? State its sources.", 'Funds of owners + ploughed-back profit; not refunded; control; equity, preference, retained earnings')
    cite('P-O-S — Period, Ownership, Source', 'more than 5 years', 'more than 1 year, up to 5 years', 'up to 1 year',
         'Name two internal sources of funds', 'faster collection of receivables / sale of surplus stock')
    C.append(card('c08-pos', T[1],
        'On what <b>three bases</b> are the sources of funds classified?',
        ul('<b>Period</b> (read once): long &gt; 5 years · medium 1–5 years · short ≤ 1 year',
           '<b>Ownership</b>: owners\' funds vs borrowed funds',
           '<b>Source of generation</b>: internal vs external') + mn('"P-O-S": think of a POS machine taking money'),
        ex("What is meant by owners' funds? State its sources. (3 marks)",
           ['Ownership basis: funds of the owners plus ploughed-back profit', 'Not refunded during the life of the business; they give control',
            'Sources: equity shares, preference shares, retained earnings'],
           "Owners' funds = owners' money + retained profit; equity, preference, retained earnings"),
        fig=h.fig(N, 0, 'Three ways to classify')))

    cite('Funds provided by the owners of the enterprise', 'plus profits reinvested in the business', 'not refunded during its life',
         'Funds raised through loans or borrowings for a specified period on agreed terms',
         'payable even when the firm earns little or makes a loss', 'usually given against the security of fixed assets',
         'Which of these is an owners\' fund?', '(c) retained earnings')
    C.append(card('c08-own-bor', T[1],
        'What are <b>owners\' funds</b> and <b>borrowed funds</b>? Name the sources of each.',
        ul('<b>Owners\' funds</b>: provided by the owners plus profits reinvested; not refunded during the life of the business; give control → equity shares, preference shares, retained earnings',
           '<b>Borrowed funds</b>: loans for a specified period; repaid; fixed interest even in a loss; usually secured → debentures &amp; bonds, bank and FI loans, public deposits, trade credit, ICDs'),
        ex('Which of these is an owners\' fund? (a) public deposits (b) debentures (c) retained earnings (d) trade credit.',
           ['Deposits, debentures and trade credit must be repaid → borrowed', 'Retained earnings = owners\' profit kept in the business'],
           '(c) retained earnings')))

    cite('Generated within the business', 'investors, lenders, suppliers', 'Limited; meet only small needs',
         'Large amounts can be raised', 'No explicit cost', 'Costlier (interest, dividend, issue expenses)', 'Assets may have to be mortgaged',
         'Retained earnings (ploughing back)')
    C.append(card('c08-int-ext', T[1],
        'Distinguish between <b>internal</b> and <b>external</b> sources of funds.',
        tbl(['Basis', 'Internal', 'External'],
            [('Meaning', 'Generated within', 'From investors, lenders, suppliers'),
             ('Examples', 'Ploughing back, faster debt collection, surplus stock sold', 'Shares, debentures, loans, deposits'),
             ('Amount', 'Limited', 'Large'),
             ('Cost', 'No explicit cost', 'Costlier'),
             ('Security', 'Not needed', 'May need mortgage')]),
        ex('Self-test: Name two internal sources of funds.',
           ['Look for money that comes from inside the firm', 'Profit kept back; debtors collected faster'],
           'Retained earnings (ploughing back), faster collection of receivables / sale of surplus stock')))

    # ---------------- Equity shares ----------------
    ks, kf = 500000, 10
    kcap = h.near(ks * kf, 5000000)
    cite('Kaveri Agro Ltd', 'issues 5,00,000 shares of ₹10 each, it raises ₹50,00,000', 'represent the ownership of a company',
         'residual owners', 'Their liability is limited', 'Equity capital is a prerequisite for forming a company',
         'Equity shareholders are called "residual owners" because they', '(b) are paid what is left after all other claims')
    C.append(card('c08-equity', T[2],
        'What are <b>equity shares</b>? State their features.',
        '<div class="lt"><b>Equity shares</b> represent the <b>ownership</b> of a company; the capital is ownership capital (owners\' funds).</div>' +
        ul('<b>No fixed dividend</b>: paid what is left after all other claims → <b>residual owners</b>',
           '<b>Limited liability</b>: up to the capital contributed', '<b>Voting rights</b>: take part in management',
           '<b>Prerequisite</b> for forming a company; its most important long-term source'),
        ex('Equity shareholders are called "residual owners" because they (a) get a fixed dividend (b) are paid what is left after all other claims (c) have no voting right (d) are creditors.',
           ['Creditors and preference holders are paid first', 'Equity gets the remainder (the residue)'],
           '(b) are paid what is left after all other claims'),
        note=f'Kaveri Agro Ltd: {n0(ks)} shares × ₹{kf} = {h.rs(kcap, 0)} of share capital.'))

    cite('Suits risk-takers', 'No burden of dividend', 'Permanent capital', 'cushion for creditors', 'Creditworthiness',
         'No charge on assets', 'Democratic control', 'Fluctuating returns', 'Costly', 'Dilution', 'Formalities and delays',
         'A: Equity share capital is a cushion for creditors. R: Equity capital is repaid last, only on winding up. Ans (a)')
    C.append(card('c08-eq-ml', T[2],
        'State the <b>merits</b> and <b>limitations</b> of equity shares.',
        ul('<b>Merits</b>: suits risk-takers · no burden of dividend · permanent capital (cushion for creditors) · creditworthiness · no charge on assets · democratic control',
           '<b>Limitations</b>: fluctuating returns · costly (dividend not tax-deductible, high issue cost) · dilution of control and earnings · formalities and delays'),
        ex('A: Equity share capital is a cushion for creditors. R: Equity capital is repaid last, only on winding up. ' + AR,
           ['A is true', 'R is true and explains A: creditors are paid before equity'],
           '(a)')))

    fam, old, new = 600000, 1000000, 500000
    before = h.near(fam / old * 100, 60)
    after = h.near(fam / (old + new) * 100, 40)
    cite('dilution of control', 'The Iyer family holds 6,00,000 of the 10,00,000 equity shares', 'Nilgiri Tea Ltd',
         'issues 5,00,000 new equity shares', '6,00,000 ÷ 10,00,000 = 60%', '6,00,000 ÷ 15,00,000 = 40%',
         'Which of these does NOT dilute control?', '(c) debentures')
    C.append(card('c08-dilution', T[2],
        'What is <b>dilution of control</b>? Which sources avoid it?',
        ul('A new equity issue spreads <b>votes and earnings</b> over more shares, so existing holders\' share falls',
           '<b>No dilution</b>: debentures, preference shares (no normal vote), public deposits, retained earnings'),
        ex(f'The Iyer family holds {n0(fam)} of the {n0(old)} equity shares of "Nilgiri Tea Ltd". The company issues {n0(new)} new equity shares. What happens to the family\'s control?',
           [f'Before: {n0(fam)} ÷ {n0(old)} = {h.g(before)}% (majority)', f'After: {n0(fam)} ÷ {n0(old + new)} = {h.g(after)}% (no majority)',
            'Debentures would have kept the 60%'],
           f'Control falls from {h.g(before)}% to {h.g(after)}%: dilution of voting power'),
        note='MCQ: which does NOT dilute control: a new equity issue or debentures? → debentures.'))

    # ---------------- Preference shares ----------------
    cite('two preferential rights over equity shares', 'a fixed rate of dividend out of net profit, paid before any dividend to equity shareholders',
         'after creditors but before equity shareholders', 'A hybrid', 'generally have no voting rights', 's. 47',
         'if their dividend has been unpaid for two years or more',
         'A: Preference shareholders are creditors of the company. R: Preference shares carry a fixed rate of dividend. Ans (d)')
    C.append(card('c08-pref', T[3],
        'What are <b>preference shares</b>? Why are they called a <b>hybrid</b>?',
        ul('<b>Preference 1</b>: a <b>fixed rate of dividend</b>, paid before any equity dividend',
           '<b>Preference 2</b>: capital repaid on winding up after creditors but before equity',
           '<b>Hybrid</b>: fixed return like debentures; paid only from profit, when declared, like equity',
           '<b>Voting</b>: normally none (s. 47: on their own rights, or on all if dividend unpaid 2 years)'),
        ex('A: Preference shareholders are creditors of the company. R: Preference shares carry a fixed rate of dividend. ' + AR,
           ['A is false: preference capital is share capital, so they are owners', 'R is true'],
           '(d)'),
        trap='Preference capital is an owners\' fund, even though its fixed return makes it look like a loan.'))

    cite('Cumulative / Non-cumulative', 'Participating / Non-participating', 'Convertible / Non-convertible', 'Redeemable (extra)',
         'normally within 20 years', 'Preference shares on which unpaid dividends of past years are carried forward are', '(b) cumulative')
    C.append(card('c08-pref-types', T[3],
        'Name the <b>types</b> of preference shares.',
        ul('<b>Cumulative</b>: unpaid dividend accumulates and is paid before equity · <b>non-cumulative</b>: a missed dividend is lost',
           '<b>Participating</b>: share the further surplus after equity gets a set rate · <b>non-participating</b>: fixed dividend only',
           '<b>Convertible</b>: may become equity within a set period · <b>non-convertible</b>: cannot',
           '<b>Redeemable</b>: repaid after a fixed period; in India only redeemable ones may be issued (s. 55, normally within 20 years)'),
        ex('Preference shares on which unpaid dividends of past years are carried forward are (a) participating (b) cumulative (c) convertible (d) redeemable.',
           ['Arrears "accumulate" and are carried forward', 'That is the cumulative type'],
           '(b) cumulative')))

    pcap, rate = 1000000, 8
    ann = h.near(pcap * rate / 100, 80000)
    cum = h.near(2 * ann, 160000)
    cite('Steady income and safety', 'Suits cautious investors', 'No dilution of control', 'Trading on equity', 'Preferential repayment on liquidation',
         'Not for risk-takers', 'Dilutes equity\'s claim', 'Costlier than debentures', 'No assured return', 'No tax saving',
         'Deccan Spinners Ltd', '₹10,00,000 of 8% preference shares', '8% × ₹10,00,000 = ₹80,000', '₹80,000 + current ₹80,000 = ₹1,60,000')
    C.append(card('c08-pref-ml', T[3],
        'State the <b>merits</b> and <b>limitations</b> of preference shares.',
        ul('<b>Merits</b>: steady income and safety · suits cautious investors · no dilution of control · trading on equity (higher equity dividend in good years) · preferential repayment · no charge on assets',
           '<b>Limitations</b>: not for risk-takers · dilutes equity\'s claim on assets · costlier than debentures · no assured return · no tax saving'),
        ex(f'"Deccan Spinners Ltd" has {h.rs(pcap, 0)} of {rate}% preference shares. No dividend is paid in Year 1 (loss). How much must preference holders get in Year 2 before equity gets anything?',
           [f'Annual dividend = {rate}% × {h.rs(pcap, 0)} = {h.rs(ann, 0)}', f'Cumulative: arrears {h.rs(ann, 0)} + current {h.rs(ann, 0)} = {h.rs(cum, 0)}',
            f'Non-cumulative: only the current {h.rs(ann, 0)}'],
           f'Cumulative {h.rs(cum, 0)} · non-cumulative {h.rs(ann, 0)}')))

    rows = [('Dividend', 'Varies', 'Fixed rate'), ('Priority', 'After preference', 'First'),
            ('Winding up', 'Last (residual)', 'Before equity'), ('Voting', 'Full', 'Normally none'),
            ('Risk', 'Highest', 'Lower'), ('Arrears', 'Never', 'If cumulative'), ('Compulsory?', 'Yes', 'Optional')]
    cite('Ms Farah Khan, a retired teacher', 'Farah — preference shares', 'Kabir — equity shares', 'Every company must have equity capital',
         'Lenders Lead, Preference Pass, Equity Ends')
    C.append(card('c08-eq-pref', T[3],
        'Distinguish between <b>equity shares</b> and <b>preference shares</b>.',
        tbl(['Basis', 'Equity', 'Preference'], rows) +
        mn('Winding up: "Lenders Lead, Preference Pass, Equity Ends"'),
        ex('Case: Ms Farah Khan, a retired teacher, wants a regular fixed income with little risk and priority if a company closes, but as an owner. '
           'Her nephew Kabir wants "big gains when the company does well" and a say in electing directors. Which share suits each?',
           ['Fixed income + priority + owner → preference', 'Big gains + voting → equity'],
           'Farah: preference shares · Kabir: equity shares')))

    # ---------------- Retained earnings ----------------
    npat, div = 50, 20
    kept = npat - div
    kpct = h.near(kept / npat * 100, 60)
    cite('does not distribute as dividend but keeps in the business', 'self-financing or ploughing back of profits',
         'dividend policy', 'age of the company', 'Sundaram Foods Ltd', 'net profit after tax of ₹50 lakh',
         'pays ₹20 lakh as dividend and keeps ₹30 lakh (60%)', 'Which source has no explicit cost of interest, dividend or floatation?', '(b) retained earnings')
    C.append(card('c08-re', T[4],
        'What are <b>retained earnings</b>? On what does the amount depend?',
        '<div class="lt"><b>Retained earnings</b> = the part of net profit not distributed as dividend but kept in the business: <b>self-financing</b> or <b>ploughing back</b> of profits (an internal owners\' fund).</div>' +
        ul('Depends on: <b>net profit</b> · <b>dividend policy</b> · <b>age</b> of the company',
           f'Sundaram Foods: profit ₹{npat} lakh − dividend ₹{div} lakh = ₹{kept} lakh kept ({h.g(kpct)}%)'),
        ex('Which source has no explicit cost of interest, dividend or floatation? (a) equity shares (b) retained earnings (c) public deposits (d) debentures.',
           ['Equity costs dividend; deposits and debentures cost interest', 'Ploughed-back profit has none of these'],
           '(b) retained earnings')))

    cite('Paise Never Fly; Always Multiply', 'Permanent source', 'No explicit cost', 'Operational freedom and flexibility', 'Absorbs unexpected losses',
         'May raise the market price of equity shares', 'Shareholders may be unhappy', 'Uncertain source', 'Opportunity cost ignored',
         'Annapurna Snacks Ltd', 'kept ₹1.2 crore in the business', 'they received a lower dividend', 'dissatisfaction of shareholders')
    C.append(card('c08-re-ml', T[4],
        'State the <b>merits</b> and <b>limitations</b> of retained earnings.',
        ul('<b>Permanent</b> source; never repaid', '<b>No explicit cost</b>: no interest, dividend or issue cost',
           '<b>Freedom</b> and flexibility: no lender\'s conditions', '<b>Absorbs</b> unexpected losses', '<b>Market price</b> of shares may rise') +
        mn('Merits: "Paise Never Fly; Always Multiply"') +
        '<div class="lt" style="margin-top:6px"><b>Limitations</b>: shareholders unhappy (lower dividend) · uncertain (profits fluctuate) · opportunity cost ignored → sub-optimal use.</div>',
        ex('Case: "Annapurna Snacks Ltd" earned ₹2 crore and kept ₹1.2 crore in the business for a new frying line. Some shareholders complained they received a lower dividend. Name the source and the limitation.',
           ['Profit kept, not distributed → retained earnings', '"complained … lower dividend" → dissatisfaction of shareholders'],
           'Retained earnings; limitation: shareholders unhappy with the lower dividend')))

    # ---------------- Debentures ----------------
    zb, zf = 800, 1000
    zr = h.near(zf - zb, 200)
    cite('an acknowledgement of a debt', 'Debenture holders are creditors of the company, not owners', 'CRISIL', 'ICRA, CARE',
         'Zero Interest Debentures (ZID)', 'bought at ₹800, repaid at ₹1,000 after three years → return ₹200',
         'Debenture holders are the company\'s', '(b) creditors')
    C.append(card('c08-deb', T[5],
        'What is a <b>debenture</b>? What are zero interest debentures and bonds?',
        '<div class="lt"><b>Debenture</b> = an acknowledgement of a debt: the company promises to repay on a future date and pays a <b>fixed rate of interest</b> at fixed intervals. Holders are <b>creditors</b>, not owners.</div>' +
        ul('Public issue must be <b>rated</b> (CRISIL, ICRA, CARE)',
           f'<b>ZID</b>: no stated interest; sold at a discount, repaid at face value (bought ₹{zb}, repaid ₹{n0(zf)} → return ₹{zr})',
           '<b>Bonds</b>: same idea, used by the government, PSUs and banks'),
        ex('Debenture holders are the company\'s (a) owners (b) creditors (c) directors (d) promoters.',
           ['They lent money to the company', 'Lenders are creditors'],
           '(b) creditors')))

    cite('Secured / Unsecured', 'Registered / Bearer', 'transferable by mere delivery', 'Non-convertible (NCDs)', 'First / Second',
         'Debentures that can be transferred by mere delivery are', '(c) bearer')
    C.append(card('c08-deb-types', T[5],
        'Name the <b>types</b> of debentures.',
        ul('<b>Secured</b>: a charge on assets · <b>unsecured</b>: no charge',
           '<b>Registered</b>: name in the company\'s register, transfer by deed · <b>bearer</b>: transfer by mere delivery',
           '<b>Convertible</b>: may become equity · <b>non-convertible</b> (NCDs): cannot',
           '<b>First</b>: repaid before others · <b>second</b>: after the first'),
        ex('Debentures that can be transferred by mere delivery are (a) registered (b) secured (c) bearer (d) first.',
           ['Registered ones need a transfer deed', 'Handing over is enough for bearer debentures'],
           '(c) bearer')))

    cite('Suits cautious investors', 'Fixed charge funds', 'Suitable when sales and earnings are stable', 'debenture holders have no voting rights',
         'Cheaper than preference or equity capital, because interest is tax-deductible', 'Permanent burden on earnings',
         'Repayment on a fixed date', 'Reduces borrowing capacity', 'Velan Textiles Ltd', 'I will not let anyone else take decisions',
         'profits have been steady for ten years', 'save tax on the cost of the money', '(i) Debentures (borrowed funds)')
    C.append(card('c08-deb-ml', T[5],
        'State the <b>merits</b> and <b>limitations</b> of debentures.',
        ul('<b>Merits</b>: suit cautious investors · fixed charge (no share in profit) · suit stable earnings · no dilution of control · cheaper: interest is <b>tax-deductible</b>',
           '<b>Limitations</b>: permanent burden (interest even in a loss) · repayment on a fixed date · reduces borrowing capacity'),
        ex('Case: "Velan Textiles Ltd" needs ₹40 crore. Its MD (55% of equity) says, "I will not let anyone else take decisions." Profits have been steady for ten years, and the company wants to save tax on the cost of the money. Identify the source.',
           ['"not let anyone else take decisions" → no voting rights, no dilution', '"steady for ten years" → stable earnings',
            '"save tax" → interest is tax-deductible'],
           'Debentures (borrowed funds)')))

    amt, r, tax = 10000000, 9, 25
    intr = h.near(amt * r / 100, 900000)
    saving = h.near(intr * tax / 100, 225000)
    real = h.near(intr - saving, 675000)
    rpct = h.near(real / amt * 100, 6.75)
    cite('Orissa Alloys Ltd', 'can raise ₹1 crore either by 9% debentures or by 9% preference shares', 'Its tax rate is 25%',
         '9% × ₹1,00,00,000 = ₹9,00,000', '25% × ₹9,00,000 = ₹2,25,000', 'Real cost = ₹9,00,000 − ₹2,25,000 = ₹6,75,000 (6.75%)',
         'Financing through debentures is cheaper than through shares mainly because', '(a) interest is tax-deductible')
    C.append(card('c08-deb-cost', T[5],
        'Why is debt <b>cheaper</b> than preference or equity capital?',
        '<div class="lt">Interest is a <b>deductible expense</b> (paid before tax), so tax falls; dividend is paid out of profit after tax with no tax saving.</div>',
        ex(f'"Orissa Alloys Ltd" can raise ₹1 crore by {r}% debentures or {r}% preference shares; tax rate {tax}%. Compare the real cost.',
           [f'Interest = {r}% × {h.rs(amt, 0)} = {h.rs(intr, 0)}', f'Tax saved = {tax}% × {h.rs(intr, 0)} = {h.rs(saving, 0)}',
            f'Real cost = {h.rs(intr, 0)} − {h.rs(saving, 0)} = {h.rs(real, 0)} ({h.g(rpct)}%)', f'Preference: {h.rs(intr, 0)} ({r}%), no saving'],
           f'Debentures {h.g(rpct)}% vs preference {r}%: debentures are cheaper'),
        note='MCQ: debentures are cheaper than shares mainly because interest is tax-deductible.'))

    rows = [('Holder', 'Owner', 'Creditor'), ('Capital', 'Owned', 'Borrowed'), ('Return', 'Dividend', 'Fixed interest'),
            ('Payment', 'From profit, if declared', 'Compulsory, even in loss'), ('Voting', 'Equity: yes', 'No vote'),
            ('Security', 'No charge', 'Usually secured'), ('Tax', 'Not deductible', 'Deductible')]
    cite('A: Debentures put a permanent burden on a company\'s earnings', 'R: Interest on debentures has to be paid even when the company incurs a loss. Ans (a)',
         'Compulsory, even in a loss year', 'Owner of the company', 'Creditor of the company')
    C.append(card('c08-sh-deb', T[5],
        'Distinguish between <b>shares</b> and <b>debentures</b>.',
        tbl(['Basis', 'Shares', 'Debentures'], rows),
        ex('A: Debentures put a permanent burden on a company\'s earnings. R: Interest on debentures has to be paid even when the company incurs a loss. ' + AR,
           ['A is true', 'R is true and is the reason for the burden'],
           '(a)')))

    # ---------------- Banks and FIs ----------------
    cite('cash credit, overdraft, term loans, purchase or discounting of bills and letters of credit', 'Timely help', 'Secrecy', 'Easier source',
         'Flexible', 'Short periods', 'Detailed investigation', 'Difficult terms', 'Explain trade credit and bank credit as sources of short-term finance',
         'overdraft, cash credit, confidential, quick')
    C.append(card('c08-bank', T[6],
        'Explain <b>loans from commercial banks</b>: forms, merits and limitations.',
        ul('<b>Forms</b>: cash credit, overdraft, term loans, discounting of bills, letters of credit; short/medium term; security needed',
           '<b>Merits</b>: timely help · secrecy · easier (no prospectus) · flexible',
           '<b>Limitations</b>: short periods, renewal uncertain · detailed investigation, sureties · difficult terms'),
        ex('Case clue: a firm gets an "overdraft" quickly, and its affairs stay "confidential". Identify the source.',
           ['Overdraft and cash credit are bank products', 'Quick + confidential = timely help + secrecy'],
           'Loan from a commercial bank'),
        note='Bank credit is not a permanent source: loans are mostly short and medium term.'))

    cite('development banks', 'IFCI (1948)', 'SIDBI (1990, for MSMEs)', 'NABARD (1982', 'EXIM Bank (1982', 'Long-term finance',
         'Advice and consultancy', 'Goodwill', 'Easy instalments', 'Available even in depression', 'Rigid criteria and many formalities',
         'Restrictions on the borrower', 'Nominee directors', 'Which source may put a nominee director on the borrower\'s Board?', '(c) financial institutions')
    C.append(card('c08-fi', T[6],
        'What are <b>financial institutions</b>? State their merits and limitations.',
        '<div class="lt"><b>Financial institutions</b> (development banks) = set up by the central and state governments to give long- and medium-term owned and loan capital, plus technical and managerial help. E.g. IFCI, SFCs, SIDBI, NABARD, EXIM Bank.</div>' +
        ul('<b>Merits</b>: long-term finance · advice · goodwill · easy instalments · available even in depression',
           '<b>Limitations</b>: rigid, slow formalities · restrictions (e.g. on dividend) · nominee directors on the Board'),
        ex('Which source may put a nominee director on the borrower\'s Board? (a) trade credit (b) public deposits (c) financial institutions (d) retained earnings.',
           ['FIs lend large sums for long periods', 'To protect them they may place nominees on the Board'],
           '(c) financial institutions')))

    # ---------------- Public deposits, trade credit, ICDs ----------------
    cite('Deposits raised by a company directly from the public', 'deposit receipt', 'up to three years', '6 to 36 months',
         'Simple procedure', 'Cheaper than borrowing from banks', 'Hard for new companies', 'Unreliable', 'Difficult to collect large amounts',
         'A: New companies find it easy to raise public deposits', 'R: Public deposits do not create a charge on the assets of the company. Ans (d)')
    C.append(card('c08-pd', T[7],
        'What are <b>public deposits</b>? State merits and limitations.',
        '<div class="lt"><b>Public deposits</b> = deposits raised by a company directly from the public against a deposit receipt; interest above bank deposits, yet cheaper than a bank loan; generally up to three years.</div>' +
        ul('<b>Merits</b>: simple · cheaper · no charge on assets · no dilution of control',
           '<b>Limitations</b>: hard for new companies · unreliable · difficult to collect large amounts'),
        ex('A: New companies find it easy to raise public deposits. R: Public deposits do not create a charge on the assets of the company. ' + AR,
           ['A is false: the public trusts only established names', 'R is true'],
           '(d)'),
        note='Book note: today eligible public companies only (Companies Act 2013, ss. 73–76), 6 to 36 months.'))

    cite('Credit given by one trader to another for the purchase of goods and services', 'sundry creditors', 'buyer\'s reputation',
         'Convenient and continuous', 'Readily available', 'Promotes sales', 'Finances extra stock', 'Over-trading', 'Limited amount only',
         'Costly compared with most other sources',
         'A: Trade credit is a costly source of funds. R: Trade credit creates a charge on the assets of the buyer. Ans (c)')
    C.append(card('c08-tc', T[7],
        'What is <b>trade credit</b>? State its merits and limitations.',
        '<div class="lt"><b>Trade credit</b> = credit given by one trader to another for goods and services; shown as sundry creditors; short term. It depends on the buyer\'s reputation, the seller\'s position, volume, payment record and competition.</div>' +
        ul('<b>Merits</b>: convenient and continuous · readily available · promotes sales · finances extra stock · no charge on assets',
           '<b>Limitations</b>: over-trading · limited amount · costly (cash discounts lost)'),
        ex('A: Trade credit is a costly source of funds. R: Trade credit creates a charge on the assets of the buyer. ' + AR,
           ['A is true: discounts are lost and prices may be higher', 'R is false: trade credit creates no charge'],
           '(c)')))

    cite('Unsecured, short-term deposits made by one company with another company', 'a minimum of 7 days and up to one year',
         'Three-month deposits', 'Six-month deposits', 'Call deposits', 'one day\'s notice', 'higher than bank rates',
         'Unsecured short-term deposits made by one company with another are', '(b) ICDs')
    C.append(card('c08-icd', T[7],
        'What are <b>inter-corporate deposits</b> (ICDs)? Name their types.',
        '<div class="lt"><b>ICDs</b> = unsecured, short-term deposits by one company with another; period <b>7 days to 1 year</b>; interest higher than bank rates.</div>' +
        ul('<b>Three-month</b>: the most popular (e.g. for a tax payment)', '<b>Six-month</b>: with first-class borrowers',
           '<b>Call</b>: withdrawn on one day\'s notice'),
        ex('Unsecured short-term deposits made by one company with another are (a) public deposits (b) ICDs (c) commercial paper (d) trade credit.',
           ['Company to company, no security', 'That is an inter-corporate deposit'],
           '(b) ICDs')))

    cite('Ruby Paints Ltd', 'Kolhapur jaggery trader', 'Saffron Hotels Ltd', 'Bharat Pumps Ltd', 'Inter-corporate deposit (three-month ICD',
         'Trade credit ("pays them after 60 days")', 'Loan from a financial institution')
    C.append(card('c08-clues', T[7],
        'Case drill: which <b>clue</b> points to which source of finance?',
        ul('"pays the supplier after 60 days" → <b>trade credit</b>', '"surplus cash with another company for 3 months" → <b>ICD</b>',
           '"invited the public to deposit savings" → <b>public deposits</b>', '"long-term loan + technical advice + nominee director" → <b>financial institution</b>',
           '"does not want to share control", "tax benefit" → <b>debentures</b>', '"did not distribute the whole profit" → <b>retained earnings</b>'),
        ex('Identify: (a) "Ruby Paints Ltd" keeps surplus cash with "Arora Steels Ltd" for three months. (b) A Kolhapur jaggery trader pays the mills after 60 days. '
           '(c) "Saffron Hotels Ltd" invites people to deposit savings for two years against a receipt. (d) "Bharat Pumps Ltd" gets a 10-year loan from a development bank, which also sends an engineer.',
           ['(a) company to company, 3 months', '(b) supplier waits for payment', '(c) money from the public, receipt', '(d) long loan + advice'],
           '(a) ICD · (b) trade credit · (c) public deposits · (d) financial institution')))

    # ---------------- Owners' vs borrowed ----------------
    rows = [('Provider', 'Owners', 'Creditors'), ('Period', 'Not refunded', 'Fixed; repaid'),
            ('Return', 'Dividend, optional', 'Interest, compulsory'), ('Control', 'Voting (equity)', 'No vote'),
            ('Security', 'No charge', 'Usually secured'), ('Risk to firm', 'Low', 'High'),
            ('Cost / tax', 'Costly; not deductible', 'Cheaper; deductible'), ('Winding up', 'Paid last', 'Paid first')]
    cite('My Son Plays Rugby; Smart Coaches Save Rupees, Collect Prizes', 'Distinguish between owners\' funds and borrowed funds (any six bases)')
    cheat('Not refunded in life', 'Fixed interest, compulsory', 'Costly; not deductible', 'Cheaper; deductible', 'Paid last', 'Paid first')
    C.append(card('c08-owb', T[8],
        'Distinguish between <b>owners\' funds</b> and <b>borrowed funds</b>.',
        tbl(['Basis', 'Owners\'', 'Borrowed'], rows) +
        mn('Ten bases: "My Son Plays Rugby; Smart Coaches Save Rupees, Collect Prizes"'),
        ex('Distinguish between owners\' funds and borrowed funds (any six bases). (6 marks)',
           ['Pick six bases: meaning, period, return, status, control, security', 'Write each as a pair: owners\' vs borrowed'],
           'e.g. owners / creditors · not refunded / repaid · dividend optional / interest compulsory · vote / no vote · no security / secured · costly / cheaper'),
        note='Owners\' funds: low risk but more cost; borrowed funds: fixed burden but lower cost and no loss of control.'))

    # ---------------- Other sources (read once) ----------------
    cite('Factoring', 'Lease financing', 'Commercial paper (CP)', 'GDR', 'ADR', 'IDR', 'FCCB', 'Standard Chartered PLC, 2010',
         'the NCERT summary says "90 to 364 days"', 'the body text and the current RBI rule say 7 days to 1 year',
         'cost · financial strength and stability')
    C.append(card('c08-other', T[9],
        'Read once (not in the 2026-27 syllabus): factoring, lease, commercial paper, international sources, and factors affecting the choice.',
        ul('<b>Factoring</b>: receivables sold to a factor at a discount; the factor collects them',
           '<b>Lease</b>: lessor lets the lessee use an asset for a lease rent',
           '<b>Commercial paper</b>: unsecured short-term promissory note of highly rated companies, 7 days to 1 year',
           '<b>International</b>: GDR, ADR (USA only), IDR (rupees in India; first Standard Chartered PLC, 2010), FCCB',
           '<b>Choice depends on</b>: cost, financial strength, legal form, purpose and period, risk, control, creditworthiness, flexibility, tax'),
        ex('What is the maturity of commercial paper?',
           ['The NCERT summary prints "90 to 364 days"', 'Its body text and the current RBI rule say 7 days to 1 year'],
           '7 days to 1 year'),
        note='Not in the 2026-27 syllabus: read once, do not learn by heart.'))

    # ---------------- 🪤 trap cards ----------------
    cheat('Preference capital is an owners\' fund')
    C.append(trap('t08-pref', T[3],
        work('Classify preference share capital: owners\' fund or borrowed fund?',
             ['It carries a fixed rate of return', 'Fixed return is what a loan carries', 'Answer: borrowed fund']),
        'A fixed return does not make it a loan: preference capital is share capital.',
        '<b>Owners\' fund</b>: preference shareholders are owners, not creditors; their dividend is paid only out of profit.'))

    cheat('retained earnings are internal and owners\' funds')
    C.append(trap('t08-re', T[4],
        work('Classify retained earnings by ownership and by source of generation.',
             ['The money is kept back from shareholders', 'It is owed to them, so it is borrowed', 'Answer: borrowed, external']),
        'Retained earnings are the owners\' own profit generated inside the business.',
        'Retained earnings are an <b>owners\' fund</b> and an <b>internal</b> source.'))

    cheat('debenture interest is paid even in a loss year')
    C.append(trap('t08-debint', T[5],
        work('A company made a loss this year. Must it pay interest on its debentures?',
             ['Like dividend, interest comes out of profit', 'No profit this year', 'Answer: no interest is payable']),
        'Interest is a charge, not a share of profit: it is compulsory even in a loss year.',
        '<b>Yes</b>: interest must be paid even in a loss. That is why debentures are a permanent burden on earnings.'))

    cite('Unsecured — no charge on assets')
    C.append(trap('t08-icd', T[7],
        work('Is an inter-corporate deposit secured by the borrower\'s assets?',
             ['One company lends to another', 'Lenders always want security', 'Answer: yes, it is secured']),
        'ICDs are unsecured: no charge on assets is created.',
        'ICDs are <b>unsecured</b>, short-term (7 days to 1 year), arranged directly between companies.'))

    cite('A: Retained earnings are an uncertain source of funds. R: Retained earnings do not involve any explicit cost. Ans (b)',
         'the reason for uncertainty is fluctuating profit')
    C.append(trap('t08-uncertain', T[4],
        work('A: Retained earnings are an uncertain source of funds. R: Retained earnings do not involve any explicit cost. ' + AR,
             ['A is true', 'R is true', 'So R explains A: answer (a)']),
        'Both are true, but "no explicit cost" does not explain uncertainty; fluctuating profit does.',
        '<b>(b)</b>: both true; retained earnings are uncertain because profits fluctuate.'))

    return C
