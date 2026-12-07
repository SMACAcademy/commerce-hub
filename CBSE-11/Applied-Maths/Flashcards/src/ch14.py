"""Ch 14 Tax and Utility Bills: formula flashcards. Every tax, invoice and bill below is computed here (slab by slab,
rounded to paise at each step as the Notes do); `near` ties it to the figure the verified Notes
(Study-Guides/src/frag/ch14_detail.html) print. GST rates are the Notes' rates (0, 5, 18, 40% from 22 Sep 2025);
income tax is the new regime, FY 2025-26, as the Notes state it."""
CH = 14
TITLE = 'Tax and Utility Bills'
UNIT = 'VI'
TOPICS = [
    ('Tax basics', '1-basic-concept-of-tax-14-1'),
    ('GST: CGST, SGST and IGST', '2-goods-and-services-tax-gst-14-1-2'),
    ('GST calculations', 'gst-calculations-method'),
    ('Input tax credit', 'input-tax-credit-itc-the-heart-of-gst'),
    ('GST rates and terms', 'rates-council-registration-terms'),
    ('Income tax: slabs', '3-income-tax-14-1-3'),
    ('Rebate, relief, surcharge, cess', 'steps-to-calculate-income-tax-book'),
    ('Utility bills: terms', '4-utility-bills-14-2'),
    ('Electricity bills', '14-2-1-electricity-bill-unit-kwh-1-kwh-1-unit'),
    ('Water and PNG bills', '14-2-2-water-bill-unit-kilolitre-kl'),
]
GAPS = {
    'c14-intra': '<span class="fr"><span>r</span><span>2</span></span>',
    'c14-incl': '100 + r',
    'c14-itc': 'Output tax − Input tax credit',
    'c14-setoff': '<b>never SGST</b>',
    'c14-std': '<b>₹75,000</b>',
    'c14-87a': '<b>≤ ₹12 lakh</b>',
    'c14-mr': 'income − 12,00,000',
    'c14-cess': '4% of (tax + surcharge)',
    'c14-units': '<b>current reading − previous reading</b>',
    'c14-elec': '(₹ per kW × load)',
    'c14-water': 'a % of the consumption charge',
    'c14-png': '<b>60 days</b>',
}

L = 100000   # one lakh
BANDS = [(4 * L, 0), (8 * L, 5), (12 * L, 10), (16 * L, 15), (20 * L, 20), (24 * L, 25), (float('inf'), 30)]


def slab_tax(t):
    """new-regime slab tax (before rebate, relief, surcharge, cess) and the slab-by-slab pieces [(from, to, rate, tax)]"""
    lo, tax, parts = 0, 0, []
    for hi, r in BANDS:
        if t <= lo:
            break
        part = (min(t, hi) - lo) * r / 100
        parts.append((lo, min(t, hi), r, part))
        tax += part
        lo = hi
    return tax, parts


def r2(x):
    return round(x + 1e-9, 2)


def slabs(units, tariff):
    """telescopic slab charge: tariff = [(upper limit of the slab, rate)] -> (total, [(units in slab, rate, amount)])"""
    lo, tot, rows = 0, 0, []
    for hi, rate in tariff:
        if units <= lo:
            break
        u = min(units, hi) - lo
        rows.append((u, rate, r2(u * rate)))
        tot = r2(tot + r2(u * rate))
        lo = hi
    return tot, rows


def cards(h):
    fr, rs, num, g, near, card, ex, fig = h.fr, h.rs, h.num, h.g, h.near, h.card, h.ex, h.fig
    F = lambda n, has: fig('ch14_detail', n, has)
    inf = float('inf')
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8, T9, T10 = (t for t, _ in TOPICS)
    rows_txt = lambda rows: ' + '.join(f'{g(u)} × {g(r, 2)} ({num(a, 2 if a % 1 else 0)})' for u, r, a in rows)

    # ---------------- Tax basics ----------------
    C.append(card('c14-tax', T1,
        'What is a tax? Give its four essential characteristics.',
        'A <b>compulsory</b> financial charge imposed by the <b>government</b> to fund public expenditure (Article 366(28)).<br>'
        '① compulsory payment · ② imposed by government (by law) · ③ no direct benefit in return · ④ used for public purposes.',
        ex('A student says: "A tax is like a fee: I pay it and get a particular service back." Is that right?',
           ['A fee buys a specific service; a tax gives <b>no direct benefit</b> to the payer.',
            'A tax is <b>compulsory</b> by law and is spent on public purposes (roads, schools, defence).'],
           'No: a tax brings no specific service in return'),
        note='Memory: Compulsory · by Government · No direct benefit · Public purpose.'))
    C.append(card('c14-direct', T1,
        'Direct tax vs indirect tax: what is the difference? Give examples of each.',
        '<b>Direct</b>: on income or wealth, paid by the person taxed; burden <b>cannot be shifted</b> — income tax, wealth tax, property tax.<br>'
        '<b>Indirect</b>: on the price of goods/services, collected by the seller; burden <b>shifted</b> to the consumer — GST, customs, excise.',
        ex('A: Income tax is an indirect tax. R: Indirect taxes are levied on goods and services, and their burden can be shifted to the consumer. Choose (a)–(d). (A–R Q25)',
           ['A is false: income tax is on income, and its burden cannot be shifted ⇒ direct.',
            'R is true: that is exactly what an indirect tax is.',
            'A false, R true ⇒ option (d).'],
           '(d)'),
        trap='Income tax is DIRECT; GST is INDIRECT.'))

    # ---------------- GST: CGST, SGST and IGST ----------------
    C.append(card('c14-gst', T2,
        'GST: what kind of tax is it, and what are its key features?',
        'An <b>indirect</b> tax on the supply of goods and services: <b>destination-based</b>, <b>multi-stage</b>, <b>value-added</b>, with <b>input tax credit</b>.<br>'
        'From <b>1 July 2017</b> (CGST Act 2017), "One Nation, One Tax" — customs duty on imports stays outside it.',
        ex('Along a supply chain (manufacturer → wholesaler → retailer) at 18%, each stage adds ₹100 of value and the customer pays ₹400 + GST. How much GST does the government collect in all, and who bears it?',
           [f'Each stage pays GST only on its value added: 18% × 100 = ₹{g(0.18 * 100)}',
            f'Input supplier + 3 stages: 4 × {g(0.18 * 100)} = ₹{g(near(4 * 0.18 * 100, 72))} = 18% of the final price ₹400',
            f'The customer pays 400 + 72 = ₹{g(400 + 0.18 * 400)} and gets no credit'],
           '₹72, borne fully by the final consumer'),
        fig=F(1, 'supply chain'),
        note='Destination-based: the tax goes to the state where the goods are consumed.'))
    gst1 = 0.18 * 25000
    C.append(card('c14-intra', T2,
        'Intra-state sale (same state) at GST rate r%: which taxes, and how much of each?',
        f'<b>CGST + SGST</b>, each at {fr("r", "2")}% &nbsp;·&nbsp; CGST = SGST = {fr("GST", "2")} &nbsp;·&nbsp; Invoice = value + GST<br>'
        'In a Union Territory, UTGST takes the place of SGST.',
        ex('A dealer in Mumbai sells a washing machine to a consumer in Pune for ₹25,000; GST 18%. Find CGST, SGST and the amount paid. (Book Ex 1)',
           ['Mumbai and Pune are both in Maharashtra ⇒ intra-state ⇒ CGST + SGST',
            f'GST = 18% × 25,000 = {rs(near(gst1, 4500), 0)} ⇒ CGST = SGST = {rs(near(gst1 / 2, 2250), 0)}',
            f'Amount = 25,000 + 4,500 = {rs(near(25000 + gst1, 29500), 0)}'],
           f'CGST {rs(gst1 / 2, 0)}, SGST {rs(gst1 / 2, 0)}; amount {rs(25000 + gst1, 0)}'),
        fig=F(0, 'Intra-state'),
        note='If the question does not say intra- or inter-state, assume intra-state.',
        trap='Forgetting to halve: CGST and SGST are EACH half the GST rate.'))
    gA, gB = 0.18 * 45000, 0.18 * 32000
    C.append(card('c14-igst', T2,
        'Inter-state sale (or import/export) at GST rate r%: which tax, and who gets it?',
        '<b>IGST</b> at the full rate r% (= CGST rate + SGST rate). The Centre collects it and shares it equally with the <b>destination</b> state.',
        ex('Rajesh Electronics, Delhi: A — a laptop for ₹45,000 to a Delhi customer; B — a tablet for ₹32,000 to a Mumbai customer; GST 18%. Find the type of GST, the tax and the invoice value for each. (Book Ex 2)',
           [f'A: Delhi → Delhi ⇒ intra: GST {rs(near(gA, 8100), 0)} ⇒ CGST = SGST = {rs(gA / 2, 0)}; invoice {rs(near(45000 + gA, 53100), 0)}',
            f'B: Delhi → Mumbai ⇒ inter: IGST = 18% × 32,000 = {rs(near(gB, 5760), 0)}',
            f'B invoice = 32,000 + 5,760 = {rs(near(32000 + gB, 37760), 0)}'],
           f'A: CGST + SGST {rs(gA / 2, 0)} each, {rs(45000 + gA, 0)} · B: IGST {rs(gB, 0)}, {rs(32000 + gB, 0)}'),
        fig=F(0, 'Inter-state'),
        trap='CGST + SGST on an inter-state sale (or IGST on an intra-state one).'))

    # ---------------- GST calculations ----------------
    x4 = 14700 * 100 / 105
    C.append(card('c14-incl', T3,
        'A price already includes GST at r%. How do you find the price before GST?',
        f'Price before GST = {fr("inclusive price × 100", "100 + r")} &nbsp;·&nbsp; GST = inclusive price − price before GST',
        ex('A saree bill including 5% GST is ₹14,700 (Chennai). Find the original price, the GST, and the CGST and SGST. (Book Ex 4)',
           ['Let the price be x: x + 0.05x = 14,700 ⇒ 1.05x = 14,700',
            f'x = {fr("14700 × 100", "105")} = {rs(near(x4, 14000), 0)}',
            f'GST = 14,700 − 14,000 = {rs(14700 - x4, 0)} ⇒ CGST = SGST = {rs(near((14700 - x4) / 2, 350), 0)}'],
           f'Price {rs(x4, 0)}; GST {rs(14700 - x4, 0)}; CGST = SGST = {rs((14700 - x4) / 2, 0)}'),
        trap='5% of the inclusive price is NOT the GST: divide by (100 + r) first.'))
    inp, out = 0.18 * 40000, 0.18 * 55000
    C.append(card('c14-value', T3,
        'In a supply chain, on what does each dealer really pay GST, and what is the total GST collected?',
        'Each stage pays GST only on its <b>value addition</b>: net GST = r% × (selling price − buying price).<br>Total GST collected along the chain = GST on the <b>final</b> price.',
        ex('A trader buys goods for ₹40,000 (GST 18%) and sells them for ₹55,000 in the same state. Find the net GST payable. (Book Ex 3)',
           [f'Input GST = 18% × 40,000 = {rs(near(inp, 7200), 0)}; output GST = 18% × 55,000 = {rs(near(out, 9900), 0)}',
            f'Net = 9,900 − 7,200 = {rs(near(out - inp, 2700), 0)}',
            f'Check: value added = 15,000 and 18% × 15,000 = {rs(near(0.18 * 15000, out - inp), 0)}'],
           rs(out - inp, 0))))

    # ---------------- Input tax credit ----------------
    o, i = 0.18 * 100000, 0.18 * 60000
    C.append(card('c14-itc', T4,
        'What is input tax credit (ITC), and how is the net GST payable found?',
        'ITC = the GST already paid on <b>purchases</b> (inputs), set off against the GST collected on <b>sales</b> (outputs). It stops tax-on-tax (the cascading effect).<br>'
        '<b>Net GST payable = Output tax − Input tax credit</b>',
        ex('A business sells goods for ₹1,00,000 (GST 18%) and had bought them for ₹60,000 (GST 18%). Find the GST payable.',
           [f'Output tax = 18% × 1,00,000 = {rs(near(o, 18000), 0)}',
            f'Input tax credit = 18% × 60,000 = {rs(near(i, 10800), 0)}',
            f'Net = 18,000 − 10,800 = {rs(near(o - i, 7200), 0)}'],
           rs(o - i, 0)),
        note='A composition dealer gets no ITC.'))
    igst_in = 0.18 * 200000
    cg = sg = 0.09 * 250000
    left = igst_in - cg
    C.append(card('c14-setoff', T4,
        'Order of using ITC: what can IGST, CGST and SGST credit each pay?',
        '<b>IGST</b> credit: IGST first, then CGST and SGST (use it before any CGST/SGST credit) — the "master key".<br>'
        '<b>CGST</b> credit: CGST, then IGST — <b>never SGST</b>.<br><b>SGST</b> credit: SGST, then IGST — <b>never CGST</b>.',
        ex('A Punjab dealer buys goods from Delhi for ₹2,00,000 and sells them in Punjab for ₹2,50,000; GST 18%. Find the CGST and SGST payable in cash after ITC. (Book Ex 5)',
           [f'Purchase is inter-state ⇒ input IGST = 18% × 2,00,000 = {rs(near(igst_in, 36000), 0)}',
            f'Sale is intra-state ⇒ output CGST = SGST = 9% × 2,50,000 = {rs(near(cg, 22500), 0)} each',
            f'IGST credit: no IGST due → pays CGST {rs(cg, 0)} ⇒ CGST cash nil; credit left {rs(near(left, 13500), 0)}',
            f'SGST cash = 22,500 − 13,500 = {rs(near(sg - left, 9000), 0)}'],
           f'CGST nil; SGST {rs(sg - left, 0)}'),
        trap='CGST credit cannot pay SGST (A–R Q24: A false, R true ⇒ (d); the book key prints (c)).'))

    # ---------------- GST rates and terms ----------------
    C.append(card('c14-rates', T5,
        'GST rate slabs (from 22 Sep 2025): what are they, and what falls in each?',
        '<b>0%</b> basic food, health/life insurance, education · <b>5%</b> daily essentials, medicines, footwear, EVs · <b>18%</b> standard rate, most goods and services · <b>40%</b> luxury and sin goods (tobacco, aerated drinks, high-end cars).<br>'
        'Special: gold <b>3%</b>; precious stones and rough diamonds <b>0.25%</b>. Rates are set on the advice of the <b>GST Council</b> (Union FM in the chair, MoS Revenue, State FMs).',
        ex('Give the GST rate for: (i) medicines (ii) aerated drinks (iii) gold (iv) most services.',
           ['(i) medicines are daily essentials ⇒ 5%',
            '(ii) aerated drinks are "sin" goods ⇒ 40%',
            '(iii) gold has a special rate ⇒ 3%; (iv) the standard rate ⇒ 18%'],
           '5%, 40%, 3%, 18%'),
        trap='Older book exercises still use 12% or 28%: always use the rate the question gives.'))
    C.append(card('c14-terms', T5,
        'GST terms: GSTIN, GSTR-1 / 3B / 9, HSN and SAC, e-way bill, RCM, composition scheme?',
        '<b>GSTIN</b> 15-digit number · <b>GSTR-1</b> sales, <b>GSTR-3B</b> monthly summary, <b>GSTR-9</b> annual · <b>HSN</b> code for goods (up to 8 digits), <b>SAC</b> for services · '
        '<b>E-way bill</b> to move goods worth &gt; ₹50,000 · <b>RCM</b> the buyer pays the GST · <b>Composition</b> turnover ≤ ₹1.5 crore, lower rate, no ITC.<br>'
        'Must register: goods turnover &gt; ₹40 lakh (₹20 lakh special states), services &gt; ₹20 lakh (₹10 lakh), any inter-state supplier, e-commerce sellers.',
        ex('HSN stands for: (a) Harmonized System of Nomenclature (b) Home State Number (c) Harmonized Service Number (d) Higher Statutory Nomenclature. (Practice Q7)',
           ['HSN is the world-wide code list used to classify <b>goods</b>',
            'Services use a different code, SAC'],
           '(a) Harmonized System of Nomenclature')))

    # ---------------- Income tax: slabs ----------------
    C.append(card('c14-it', T6,
        'Income tax: what kind of tax, which law, and what are PY, AY and the five heads of income?',
        'A <b>direct</b>, <b>progressive</b>, yearly tax under the <b>Income Tax Act, 1961</b>.<br>'
        '<b>PY</b> (previous year) = the year the income is earned; <b>AY</b> (assessment year) = the next year, when it is taxed.<br>'
        '5 heads: <b>S</b>alary · <b>H</b>ouse property · <b>B</b>usiness/profession · <b>C</b>apital gains · <b>O</b>ther sources.',
        ex('Mrs. Sharma has professional income ₹11,20,000, rental income ₹3,60,000 and FD interest ₹55,000. Name the head of each and find her gross total income. (Case study Q20)',
           ['Professional income ⇒ Business or profession; rent ⇒ House property; FD interest ⇒ Other sources',
            f'GTI = 11,20,000 + 3,60,000 + 55,000 = {rs(near(1120000 + 360000 + 55000, 1535000), 0)}',
            'She is not salaried ⇒ no standard deduction'],
           rs(1120000 + 360000 + 55000, 0)),
        note='Memory: S-H-B-C-O, "She Has Big Cash Offers". PY 2024-25 → AY 2025-26.'))
    C.append(card('c14-regime', T6,
        'Old tax regime vs new tax regime: what is the difference?',
        '<b>New</b> (default): lower slab rates, simple, <b>no deductions except the standard deduction</b> (₹75,000 on salary).<br>'
        '<b>Old</b>: many deductions — 80C (up to ₹1.5 lakh), 80D, HRA, LTA, home-loan interest; suits people with large eligible investments.',
        ex('Which is NOT a feature of the new tax regime? (a) lower tax rates (b) deductions like 80C and HRA (c) default option (d) simpler calculation. (Practice Q1)',
           ['(a), (c) and (d) all describe the new regime',
            '80C and HRA deductions belong to the old regime'],
           '(b)')))
    t15, p15 = slab_tax(15 * L)
    SLAB_ROWS = [(f'{lo // L}–{hi // L} L' if hi != inf else f'above {lo // L} L', 'Nil' if r == 0 else f'{r}%',
                  '—' if hi == inf else ('0' if r == 0 else num((hi - lo) * r / 100, 0)))
                 for (lo, hi, r) in [(0 if k == 0 else BANDS[k - 1][0], BANDS[k][0], BANDS[k][1]) for k in range(len(BANDS))]]
    C.append(card('c14-slabs', T6,
        'New-regime income-tax slabs for FY 2025-26?',
        '<table class="c"><tr><th>Taxable ₹</th><th>Rate</th><th>Tax on the full slab</th></tr>'
        + ''.join(f'<tr><td>{a}</td><td>{r}</td><td>{x}</td></tr>' for a, r, x in SLAB_ROWS) + '</table>'
        f'Tax up to 12 L = {rs(slab_tax(12 * L)[0], 0)} · up to 16 L = {rs(slab_tax(16 * L)[0], 0)} · up to 24 L = {rs(slab_tax(24 * L)[0], 0)}',
        ex('Find the total tax (including 4% cess) on a taxable income of ₹15,00,000 under the new regime. (Book)',
           [' + '.join(rs(x, 0) for *_, x in p15 if x) + f' (15% × 3,00,000) = {rs(near(t15, 105000), 0)}',
            f'More than 12 L ⇒ no rebate; marginal relief does not help (excess 3,00,000 &gt; tax)',
            f'Cess 4% = {rs(near(0.04 * t15, 4200), 0)} ⇒ total {rs(near(1.04 * t15, 109200), 0)}'],
           rs(1.04 * t15, 0)),
        note='Memory: every ₹4 lakh, the rate goes up by 5% — 0, 5, 10, 15, 20, 25, 30.',
        trap='Tax is slab by slab: never charge the whole income at the top rate.'))
    tx8 = 950000 - 75000 + 45000 + 120000 + 35000
    t8, p8 = slab_tax(tx8)
    C.append(card('c14-std', T6,
        'Taxable income of a salaried person under the new regime = ?',
        'Taxable income = (Salary − <b>₹75,000</b> standard deduction) + income from the other heads',
        ex('Mr. Gupta (salaried): salary ₹9,50,000; savings interest ₹45,000; FD interest ₹1,20,000; dividends ₹35,000. Find his tax under the new regime. (Book Ex 8)',
           [f'Net salary = 9,50,000 − 75,000 = {rs(950000 - 75000, 0)}',
            f'Other sources = 45,000 + 1,20,000 + 35,000 = {rs(45000 + 120000 + 35000, 0)} ⇒ taxable {rs(near(tx8, 1075000), 0)}',
            f'Slab tax = 20,000 + 10% × 2,75,000 = {rs(near(t8, 47500), 0)}',
            'Taxable ≤ ₹12 lakh ⇒ rebate 87A wipes it out'],
           '₹0'),
        trap='The ₹75,000 standard deduction is on SALARY only — not on interest, rent or professional income.'))

    # ---------------- Rebate, relief, surcharge, cess ----------------
    tx6 = 10 * L - 75000
    t6, _ = slab_tax(tx6)
    C.append(card('c14-87a', T7,
        'Rebate under section 87A (new regime): who gets it, and how much?',
        f'A resident with taxable income <b>≤ ₹12 lakh</b> gets a rebate up to <b>₹60,000</b> ⇒ tax = 0.<br>With the standard deduction, a salary up to <b>{rs(12 * L + 75000, 0)}</b> pays no tax.',
        ex('Mr. Sharma, salaried, has a gross salary of ₹10,00,000. Find his income tax under the new regime, FY 2025-26. (Book Ex 6)',
           [f'Taxable = 10,00,000 − 75,000 = {rs(near(tx6, 925000), 0)}',
            f'Slab tax = 20,000 + 10% × 1,25,000 = {rs(near(t6, 32500), 0)}',
            f'{rs(tx6, 0)} ≤ ₹12 lakh ⇒ rebate {rs(t6, 0)} ⇒ tax nil'],
           '₹0'),
        note=f'Why ₹60,000? It is exactly the slab tax on ₹12 lakh: 0 + 20,000 + 40,000 = {rs(slab_tax(12 * L)[0], 0)}.',
        trap='No 87A rebate once taxable income is above ₹12 lakh — use marginal relief instead.'))
    tx7 = 13 * L - 75000
    t7, _ = slab_tax(tx7)
    mr7 = min(t7, tx7 - 12 * L)
    C.append(card('c14-mr', T7,
        'Marginal relief: when does it apply, and what is the tax?',
        'For taxable income <b>just above ₹12 lakh</b>: Tax = the <b>lower</b> of (normal slab tax, income − 12,00,000). The extra tax can never exceed the extra income.',
        ex('Ms. Priya, salaried, earns ₹13,00,000 a year. Find her total income tax under the new regime, FY 2025-26. (Book Ex 7)',
           [f'Taxable = 13,00,000 − 75,000 = {rs(near(tx7, 1225000), 0)} ⇒ above 12 L, no rebate',
            f'Slab tax = 20,000 + 40,000 + 15% × 25,000 = {rs(near(t7, 63750), 0)}',
            f'Excess over 12 L = {rs(tx7 - 12 * L, 0)} ⇒ tax = lower of (63,750, 25,000) = {rs(near(mr7, 25000), 0)}',
            f'Cess 4% = {rs(0.04 * mr7, 0)} ⇒ total {rs(near(1.04 * mr7, 26000), 0)}'],
           rs(1.04 * mr7, 0)),
        note='It stops helping once the excess over 12 L is bigger than the slab tax.'))
    tx = 58 * L - 75000 + 250000 + 80000
    t, _ = slab_tax(tx)
    sc = 0.10 * t
    C.append(card('c14-cess', T7,
        'Surcharge and cess: the rates, and in what order are they added?',
        '<b>Surcharge</b> (% of income tax): 10% above ₹50 lakh · 15% above ₹1 crore · 25% above ₹2 crore.<br>'
        '<b>Health &amp; Education Cess</b> = 4% of (tax + surcharge) ⇒ Total = (tax + surcharge) × 1.04',
        ex('Mr. Malhotra: salary ₹58,00,000; FD interest ₹2,50,000; dividend ₹80,000. Find his total income tax with surcharge and cess (new regime). (CYP 14.2 Q4)',
           [f'Taxable = 58,00,000 − 75,000 + 2,50,000 + 80,000 = {rs(near(tx, 6055000), 0)}',
            f'Tax = 3,00,000 (up to 24 L) + 30% × 36,55,000 = {rs(near(t, 1396500), 0)}',
            f'Above ₹50 lakh ⇒ surcharge 10% = {rs(near(sc, 139650), 0)} ⇒ {rs(t + sc, 0)}',
            f'Cess 4% = {rs(near(0.04 * (t + sc), 61446), 0)} ⇒ total {rs(near(1.04 * (t + sc), 1597596), 0)}'],
           rs(1.04 * (t + sc), 0)),
        trap='Cess is 4% of (tax + surcharge), not of the tax alone.'))
    txs = 1680000 - 75000 + 40000
    ts, ps = slab_tax(txs)
    C.append(card('c14-steps', T7,
        'Steps to find the income tax payable under the new regime (in order)?',
        'Gross income → − ₹75,000 (salary) = taxable income → slab tax → rebate 87A (≤ 12 L) → marginal relief (just above 12 L) → + surcharge → + 4% cess on (tax + surcharge)',
        ex('Mr. Sharma: salary ₹16,80,000 and savings interest ₹40,000. Find his taxable income and his tax including cess (new regime). (Case study Q20)',
           [f'Taxable = 16,80,000 − 75,000 + 40,000 = {rs(near(txs, 1645000), 0)}',
            f'Tax = 1,20,000 (up to 16 L) + 20% × 45,000 = {rs(near(ts, 129000), 0)}; far above 12 L ⇒ no rebate, no relief; no surcharge',
            f'Cess 4% = {rs(near(0.04 * ts, 5160), 0)} ⇒ total {rs(near(1.04 * ts, 134160), 0)}'],
           f'{rs(txs, 0)}; tax {rs(1.04 * ts, 0)} (the book prints ₹1,59,900, which does not follow from its own slab table)')))

    # ---------------- Utility bills: terms ----------------
    C.append(card('c14-uterms', T8,
        'Utility bills: fixed charge, variable charge, slab system, surcharge, arrears, subsidy?',
        '<b>Fixed charge</b>: paid every cycle even at zero use (electricity: ₹ per kW of load) · <b>Variable/energy charge</b>: ∝ units used · '
        '<b>Slab system</b>: progressive (telescopic) — each rate applies only to the units inside its slab · <b>Surcharge</b>: extra % (late payment, peak load, fuel) · '
        '<b>Arrears</b>: unpaid past dues · <b>Subsidy</b>: part paid by the government.',
        ex('A: In an electricity bill, the fixed charge depends on the units consumed. R: Variable charges are directly proportional to units consumed. Choose (a)–(d). (A–R Q23)',
           ['A is false: the fixed charge is paid even if nothing is used.',
            'R is true: the energy (variable) charge grows with the units.'],
           '(d)')))
    u2 = 2565 - 1895
    e2, rw2 = slabs(u2, [(150, 4.5), (250, 5.25), (500, 6.30), (800, 7.10)])
    b2 = e2 + 4 * 75 + r2(0.10 * u2) + 500
    C.append(card('c14-units', T8,
        'Units consumed from meter readings, and the unit of each utility?',
        'Units consumed = <b>current reading − previous reading</b><br>Electricity: <b>kWh</b> (1 kWh = 1 unit) · Water: <b>kL</b> (or m<sup>3</sup>) · PNG: <b>SCM</b>, billed every 60 days',
        ex('Gurugram: current reading 2,565, previous 1,895; load 4 kW (above 2 kW: ₹75/kW); slabs 0–150 ₹4.50, 151–250 ₹5.25, 251–500 ₹6.30, 501–800 ₹7.10; duty ₹0.10 per unit; arrear ₹500. Find the bill. (CYP 14.3 Q2)',
           [f'Units = 2,565 − 1,895 = {near(u2, 670)}',
            f'Energy = {rows_txt(rw2)} = {rs(near(e2, 3982), 0)}',
            f'Fixed = 4 × 75 = ₹300; duty = 0.10 × 670 = {rs(0.10 * u2, 0)}',
            f'Bill = 3,982 + 300 + 67 + 500 = {rs(near(b2, 4849), 0)}'],
           rs(b2, 0)),
        trap='Using the meter reading itself instead of the DIFFERENCE of readings.'))

    # ---------------- Electricity bills ----------------
    e9, rw9 = slabs(450, [(200, 3), (400, 4.5), (inf, 7)])
    d9 = r2(0.05 * e9)
    C.append(card('c14-slab', T9,
        'Slab (telescopic) tariff: how do you find the energy charge?',
        'Fill the lowest slab first: (units in each slab × that slab\'s rate), then add. Show it as a table <b>Slab | Units | Rate | Amount</b>.',
        ex('Sanctioned load 2 kW, 450 units. Slabs: 0–200 @ ₹3, 201–400 @ ₹4.50, above 400 @ ₹7. Fixed charge ₹100; electricity duty 5% on the energy charge. Find the total bill. (Book Ex 9)',
           [f'Energy = {rows_txt(rw9)} = {rs(near(e9, 1850), 0)}',
            f'Duty = 5% × 1,850 = {rs(near(d9, 92.50))}',
            f'Bill = 100 + 1,850 + 92.50 = {rs(near(100 + e9 + d9, 2042.50))}'],
           rs(100 + e9 + d9)),
        fig=F(2, 'telescopic'),
        trap='Charging all 450 units at the top rate (₹7) — slab pricing is telescopic.'))
    fx = 8 * 100
    e10, rw10 = slabs(890, [(200, 3), (400, 4.5), (800, 6.5), (1200, 7), (inf, 8)])
    s10, t10 = r2(0.08 * (fx + e10)), r2(0.05 * (fx + e10))
    C.append(card('c14-elec', T9,
        'Total electricity bill = ?',
        'Fixed charge (₹ per kW × load) + Energy charge + Surcharge + Electricity duty + Arrears (if any)<br>Each % is taken on the base the question states.',
        ex('Delhi: 890 units; load 8 kW; fixed charge for 6–15 kW ₹100/kW; energy 0–200 ₹3, 201–400 ₹4.5, 401–800 ₹6.5, 801–1200 ₹7; surcharge 8% and energy tax 5%, each on (fixed + energy). Find the bill. (Book Ex 10)',
           [f'Fixed = 8 × 100 = {rs(fx, 0)}',
            f'Energy = {rows_txt(rw10)} = {rs(near(e10, 4730), 0)}',
            f'Surcharge = 8% × 5,530 = {rs(near(s10, 442.40))}; energy tax = 5% × 5,530 = {rs(near(t10, 276.50))}',
            f'Bill = 800 + 4,730 + 442.40 + 276.50 = {rs(near(fx + e10 + s10 + t10, 6248.90))}'],
           rs(fx + e10 + s10 + t10)),
        trap='Fixed charge per kW: multiply by the load and pick the right load band.'))

    # ---------------- Water and PNG bills ----------------
    c11, rw11 = slabs(205, [(8, 1.89), (15, 2.42), (40, 4.84), (inf, 6.05)])
    sw11 = r2(0.20 * c11)
    b11 = r2(30.25 + 42 + c11 + sw11)
    C.append(card('c14-water', T10,
        'Total water bill = ? How is the sewerage charge found?',
        'Fixed charge / meter rent + Consumption (volumetric, slab-wise per kL) + <b>Sewerage = a % of the consumption charge</b> + service charge + water cess (if any)',
        ex('Alwar: 205 kL. Up to 8 kL ₹1.89; 8–15 ₹2.42; 15–40 ₹4.84; above 40 ₹6.05 per kL. Meter rent ₹42; fixed ₹30.25; sewerage 20% of the consumption charge. Find the bill. (Book Ex 11)',
           [f'Consumption = {rows_txt(rw11)} = {rs(near(c11, 1151.31))}',
            f'Sewerage = 20% × 1,151.31 = {rs(near(sw11, 230.26))}',
            f'Bill = 30.25 + 42 + 1,151.31 + 230.26 = {rs(near(b11, 1453.82))}'],
           rs(b11)),
        trap='Sewerage is a % of the consumption (volumetric) charge, not of the whole bill.'))
    c12, rw12 = slabs(69, [(45, 29.50), (inf, 42.61)])
    f12 = r2(0.10 * c12)
    gst12 = r2(0.05 * (c12 + f12))
    b12 = r2(c12 + f12 + gst12)
    C.append(card('c14-png', T10,
        'Total PNG (piped natural gas) bill = ?',
        'Fixed charge + Gas consumption charge (slab-wise per SCM) + Taxes (GST) + Late payment charge + Connection fee (one-time, if any) — billed every <b>60 days</b>',
        ex('Mr. Ali, Lucknow: 69 SCM in 60 days. Up to 45 SCM @ ₹29.50; above 45 @ ₹42.61. Fixed charge 10% of the consumption charge; GST 5% on (consumption + fixed). Find the bill. (Book Ex 12)',
           [f'Consumption = {rows_txt(rw12)} = {rs(near(c12, 2350.14))}',
            f'Fixed = 10% = {rs(near(f12, 235.01))}',
            f'GST = 5% × ({num(c12)} + {num(f12)}) = {rs(near(gst12, 129.26))}',
            f'Bill = {num(c12)} + {num(f12)} + {num(gst12)} = {rs(near(b12, 2714.41))}'],
           rs(b12)),
        note='SCM = standard cubic metre.'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    gw = 0.18 * 25000
    C.append(trap('t14-halve', T2,
        work('A dealer in Mumbai sells a washing machine to a consumer in Pune for ₹25,000; GST 18%. Find CGST, SGST and the amount paid.',
             ['Same state ⇒ CGST + SGST', f'CGST = 18% × 25,000 = {rs(gw, 0)}; SGST = 18% × 25,000 = {rs(gw, 0)}',
              f'Amount = 25,000 + {num(gw, 0)} + {num(gw, 0)} = {rs(25000 + 2 * gw, 0)}']),
        'CGST and SGST are each HALF the GST rate (9% + 9%), not 18% each.',
        f'GST = 18% × 25,000 = {rs(gw, 0)} ⇒ CGST = SGST = 9% × 25,000 = {rs(near(gw / 2, 2250), 0)}<br>Amount = <b>{rs(near(25000 + gw, 29500), 0)}</b>'))
    gx = 0.05 * 14700
    C.append(trap('t14-incl', T3,
        work('A saree bill including 5% GST is ₹14,700. Find the price before GST and the GST.',
             [f'GST = 5% × 14,700 = {rs(gx, 0)}', f'Price before GST = 14,700 − {num(gx, 0)} = {rs(14700 - gx, 0)}']),
        'The 5% is on the price BEFORE GST, not on the inclusive price: divide by 105 first.',
        f'Price = {fr("14700 × 100", "105")} = {rs(near(14700 * 100 / 105, 14000), 0)}; GST = 14,700 − 14,000 = <b>{rs(near(14700 - 14700 * 100 / 105, 700), 0)}</b>'))
    lc, ls, cc, cs = 4000, 4500, 5000, 3000
    left_c = cc - lc
    C.append(trap('t14-cgst', T4,
        work('A trader owes output CGST ₹4,000 and SGST ₹4,500. His input credit is CGST ₹5,000 and SGST ₹3,000. Find the SGST to be paid in cash.',
             [f'CGST credit pays CGST ₹4,000; {rs(left_c, 0)} credit is left', f'Use that {rs(left_c, 0)} and the SGST credit ₹3,000 against SGST',
              f'SGST cash = 4,500 − {num(left_c, 0)} − 3,000 = {rs(ls - left_c - cs, 0)}']),
        'CGST credit can never pay SGST (only CGST, then IGST).',
        f'SGST is paid only from SGST credit (or IGST credit): SGST cash = 4,500 − 3,000 = <b>{rs(ls - cs, 0)}</b>; the CGST credit of {rs(left_c, 0)} is carried forward'))
    gti = 1120000 + 360000 + 55000
    wt = gti - 75000
    tw, _ = slab_tax(wt)
    tr, _ = slab_tax(gti)
    C.append(trap('t14-std', T6,
        work('Mrs. Sharma (not salaried) has professional income ₹11,20,000, rent ₹3,60,000 and FD interest ₹55,000. Find her taxable income and tax with cess (new regime).',
             [f'Gross = {rs(gti, 0)}', f'Less standard deduction ₹75,000 ⇒ taxable {rs(wt, 0)}',
              f'Tax = 60,000 + 15% × {num(wt - 12 * L, 0)} = {rs(tw, 0)}; with cess {rs(1.04 * tw, 0)}']),
        'The ₹75,000 standard deduction is for SALARY only; she has no salary.',
        f'Taxable = {rs(near(gti, 1535000), 0)}; tax = 60,000 + 15% × {num(gti - 12 * L, 0)} = {rs(tr, 0)}; with cess <b>{rs(1.04 * tr, 0)}</b>'))
    tx_ = 58 * L - 75000 + 250000 + 80000
    t_, _ = slab_tax(tx_)
    s_ = 0.10 * t_
    C.append(trap('t14-cess', T7,
        work('Mr. Malhotra\'s taxable income is ₹60,55,000; slab tax ₹13,96,500. Find the total tax with surcharge and 4% cess.',
             [f'Surcharge 10% = {rs(s_, 0)}', f'Cess = 4% × 13,96,500 = {rs(0.04 * t_, 0)}',
              f'Total = 13,96,500 + {num(s_, 0)} + {num(0.04 * t_, 0)} = {rs(t_ + s_ + 0.04 * t_, 0)}']),
        'Cess is 4% of (tax + surcharge), not of the tax alone.',
        f'Cess = 4% × {num(t_ + s_, 0)} = {rs(near(0.04 * (t_ + s_), 61446), 0)}; total = <b>{rs(near(1.04 * (t_ + s_), 1597596), 0)}</b>'))
    ew = 450 * 7
    dw = r2(0.05 * ew)
    e9t, _ = slabs(450, [(200, 3), (400, 4.5), (inf, 7)])
    C.append(trap('t14-slab', T9,
        work('450 units; slabs 0–200 @ ₹3, 201–400 @ ₹4.50, above 400 @ ₹7. Fixed charge ₹100; duty 5% of the energy charge. Find the bill.',
             ['450 units is above 400 ⇒ rate ₹7', f'Energy = 450 × 7 = {rs(ew, 0)}; duty = {rs(dw)}',
              f'Bill = 100 + {num(ew, 0)} + {num(dw)} = {rs(100 + ew + dw)}']),
        'Slab tariffs are telescopic: only the units INSIDE each slab get that slab\'s rate.',
        f'Energy = 200 × 3 + 200 × 4.5 + 50 × 7 = {rs(near(e9t, 1850), 0)}; duty = {rs(r2(0.05 * e9t))}<br>Bill = <b>{rs(near(100 + e9t + r2(0.05 * e9t), 2042.50))}</b>'))
    return C
