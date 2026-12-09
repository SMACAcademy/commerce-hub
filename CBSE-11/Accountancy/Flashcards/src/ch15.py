"""Ch 15 Depreciation — revision cards. Every depreciation amount, rate, book value, accumulated depreciation and profit / loss
on sale below is COMPUTED here (slm / wdv schedules month by month) and tied with h.near to the figure the verified Notes print
(Accountancy/src/frag/ch15_detail.html); facts, lists and MCQ / A–R keys are tied to the Notes with cite(...). Journal entries
are drawn with h.je, which checks that debits equal credits."""

CH = 15
TITLE = 'Depreciation'
UNIT = '2'
TOPICS = [
    ('Meaning and features', '15-1-meaning-of-depreciation'),
    ('Causes, need and factors', '15-3-causes-of-depreciation'),
    ('Depletion and amortisation', '15-6-depreciation-depletion-and-amortisation'),
    ('Straight Line Method', 'a-straight-line-method-slm'),
    ('Written Down Value Method', 'b-written-down-value-method-wdv'),
    ('SLM vs WDV', 'c-difference-between-slm-and-wdv'),
    ('Part of a year', '15-8-depreciation-for-part-of-a-year'),
    ('Recording depreciation', '15-9-methods-of-recording-depreciation'),
    ('Disposal of an asset', '15-10-disposal-sale-of-an-asset'),
    ('Multi-year illustrations', '15-11-multi-year-worked-illustrations'),
]

GAPS = {
    'c15-meaning': '<b>intrinsic value</b>',
    'c15-slm': '÷ Original cost × 100',
    'c15-wdv-rate': '<sup>n</sup>√(S ÷ C)',
    'c15-causes': '<b>L</b>egal rights expire',
    'c15-disposal-ac': '<b>original cost</b>',
    'c15-part': '× Months used ÷ 12',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work, near, je, fr = h.card, h.ex, h.trap, h.work, h.near, h.je, h.fr
    N, CHT = 'ch15_detail', 'ch15_cheat'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite(CHT, *p)
    n0 = lambda x: h.num(x, 0)
    r0 = lambda x: h.rs(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ================= Meaning and features =================
    cite('Depreciation is the diminution in the intrinsic value of an asset due to use and/or lapse of time',
         'systematic allocation of the depreciable amount of an asset over its useful life',
         'Depreciable amount = Cost of asset − Estimated residual (scrap) value', 'Land (freehold) is not depreciated because its life is unlimited',
         'A: Freehold land is not depreciated. R: Land generally has an unlimited useful life. [a]')
    C.append(card('c15-meaning', T[0],
        'Define <b>depreciation</b>. Which assets are depreciated?',
        '<div class="lt"><b>Depreciation</b> = the diminution in the <b>intrinsic value</b> of an asset due to use and / or lapse of time (NCERT). AS-10 (Revised): systematic allocation of the depreciable amount over the useful life.</div>' +
        ul('<b>Depreciable amount</b> = Cost − Residual (scrap) value',
           '<b>Depreciated</b>: tangible fixed assets with a limited life (machinery, building, furniture, vehicles, computers)',
           '<b>Not depreciated</b>: freehold land (unlimited life); current assets',
           '<b>Allocation of cost</b>, not valuation: book value need not equal market value'),
        ex('A: Freehold land is not depreciated. R: Land generally has an unlimited useful life. ' + AR,
           ['A is true', 'R is true and is the reason: there is no limited life to spread the cost over'],
           '(a)')))

    cite('Decline in book value of fixed assets', 'Continuing process', 'Expired cost', 'Non-cash expense', 'It is charged whether there is profit or loss',
         'Depreciation is a: (a) cash expense (b) non-cash expense (c) capital expenditure (d) appropriation of profit. [b]',
         'A: Depreciation is charged even when the business suffers a loss. R: Depreciation is a charge against profit and not an appropriation of profit. [a]')
    C.append(card('c15-features', T[0],
        'State the <b>features</b> of depreciation.',
        ul('<b>Decline</b> in the book value of fixed assets only', '<b>Due to</b> use, passage of time or obsolescence',
           '<b>Continuing</b> process: every year of the useful life', '<b>Expired cost</b>: a charge against profit (before tax)',
           '<b>Non-cash</b> expense: cash went out when the asset was bought', '<b>Charged</b> whether there is profit or loss'),
        ex('Depreciation is a: (a) cash expense (b) non-cash expense (c) capital expenditure (d) appropriation of profit.',
           ['No cash is paid when depreciation is charged', 'It is a charge against profit, not an appropriation'],
           '(b) non-cash expense'),
        trap='A–R: depreciation is charged even in a loss year because it is a charge against profit (answer (a)).'))

    # ================= Causes, need and factors =================
    cite('"WOLE-D"', 'ear & tear', 'bsolescence', 'egal rights expire', 'xtraordinary/abnormal factors', 'epletion',
         'Which cause of depreciation is indicated by "newer digital presses"? Obsolescence.', 'CRT monitors replaced by LED')
    C.append(card('c15-causes', T[1],
        'State the <b>causes</b> of depreciation.',
        ul('<b>W</b>ear and tear: use and passage of time (rust, rain, heat)',
           '<b>O</b>bsolescence: new technology, fashion or law (CRT monitors replaced by LED)',
           '<b>L</b>egal rights expire: leasehold, patents, copyrights',
           '<b>E</b>xtraordinary / abnormal factors: fire, accident, flood (written off as abnormal loss)',
           '<b>D</b>epletion: extraction of natural resources (mines, quarries, oil wells)') +
        mn('"WOLE-D"'),
        ex('Case: experts expect newer digital presses within 5 years, so Meena\'s offset press will lose value. Which cause of depreciation is this?',
           ['The press is physically fine', 'It will be out-of-date because of new technology'],
           'Obsolescence')))

    cite('Matching of costs and revenue', 'Consideration of tax', 'True and fair financial position', 'Compliance with law',
         'Matching and consistency concepts; profit and asset values are overstated')
    C.append(card('c15-need', T[1],
        'Why is it necessary to provide depreciation?',
        ul('<b>Matching</b> costs and revenue → true profit', '<b>Tax</b>: a deductible expense; correct taxable profit',
           '<b>True and fair</b> position: assets at book value in the Balance Sheet', '<b>Law</b>: Companies Act, 2013 and Income Tax Act require it',
           '<b>Also</b>: less profit withdrawn, so funds are retained for replacement'),
        ex('Competency: a firm says "we did not charge depreciation this year because profit was low." Which concepts are violated, and what is the effect?',
           ['Depreciation is a charge against profit, needed in every year of use', 'Skipping it overstates profit and the asset'],
           'Matching and consistency concepts; profit and asset values are overstated; no true and fair view')))

    meena = 800000 + 30000 + 20000
    cite('cost, estimated useful life and probable salvage value', 'Input GST (if ITC is available) is not part of cost',
         'Cost of the press to be capitalised? ₹8,50,000 (maintenance ₹14,000 is revenue)')
    C.append(card('c15-factors', T[1],
        'Name the <b>three factors</b> that decide the amount of depreciation. What is included in cost?',
        ul('<b>Cost</b>: price + freight, cartage, transit insurance, installation, erection, trial run, broker\'s commission, overhaul of a second-hand asset before use',
           '<b>Estimated useful life</b>: years / hours / units the business will use it',
           '<b>Residual (scrap) value</b>: net amount expected on disposal',
           '<b>Not cost</b>: annual repairs, later insurance, interest after the asset is ready, recoverable input GST'),
        ex('Case: Meena bought an offset press for ₹8,00,000, paid ₹30,000 transport, ₹20,000 installation and ₹14,000 annual maintenance. Cost to be capitalised?',
           ['Transport and installation bring the press into use → capital', 'Annual maintenance is a revenue expense',
            f'8,00,000 + 30,000 + 20,000 = {n0(meena)}'],
           r0(near(meena, 850000)))))

    # ================= Depletion and amortisation =================
    cite('Depletion = (Cost − Residual value) × Quantity extracted ÷ Total estimated quantity',
         'Writing off the cost of a patent is called', '(b) amortisation (c) depreciation (d) obsolescence. [b]')
    C.append(card('c15-terms', T[2],
        'Distinguish <b>depreciation</b>, <b>depletion</b> and <b>amortisation</b>.',
        '<table class="cmp"><tr><th>Term</th><th>Applies to</th><th>Basis</th></tr>'
        '<tr><td>Depreciation</td><td>Tangible fixed assets</td><td>Time / use (SLM, WDV)</td></tr>'
        '<tr><td>Depletion</td><td>Mines, quarries, oil wells</td><td>Quantity extracted</td></tr>'
        '<tr><td>Amortisation</td><td>Patents, copyright, software</td><td>Time (equal amounts)</td></tr></table>'
        '<div class="lt" style="margin-top:6px">Depletion = (Cost − Residual value) × Quantity extracted ÷ Total estimated quantity</div>',
        ex('Writing off the cost of a patent is called (a) depletion (b) amortisation (c) depreciation (d) obsolescence.',
           ['A patent is an intangible asset', 'Intangibles are amortised'],
           '(b) amortisation')))

    # ================= SLM =================
    cost1 = 460000 + 15000 + 25000
    dep1 = (cost1 - 50000) / 6
    rate1 = dep1 / cost1 * 100
    bv = [cost1 - dep1 * y for y in range(7)]
    cite('Cost = 4,60,000 + 15,000 + 25,000 = ₹5,00,000', 'Annual depreciation = 4,50,000 ÷ 6 = ₹75,000',
         'Rate = 75,000 ÷ 5,00,000 × 100 = 15% p.a. (on original cost)', 'Book value at the end of 6 years = ₹50,000 = scrap value')
    C.append(card('c15-slm', T[3],
        'Straight Line Method: give the formulas for annual depreciation and the rate.',
        '<div class="lt">Annual depreciation = (Cost − Residual value) ÷ Useful life<br>Rate % = Annual depreciation ÷ Original cost × 100<br>Part year: Cost × Rate ÷ 100 × months ÷ 12</div>' +
        ul('<b>Same amount</b> every year, on original cost', '<b>Book value</b> falls to scrap value (or zero) at the end of life'),
        ex('Kaveri Textiles bought a machine for ₹4,60,000 + freight ₹15,000 + installation ₹25,000; life 6 years; scrap ₹50,000. Find the annual depreciation and rate (SLM). (Illustration 1)',
           [f'Cost = {n0(near(cost1, 500000))}; depreciable amount = {n0(cost1 - 50000)}',
            f'Depreciation = {n0(cost1 - 50000)} ÷ 6 = {n0(near(dep1, 75000))}',
            f'Rate = {n0(dep1)} ÷ {n0(cost1)} × 100 = {h.g(near(rate1, 15))}%',
            f'Book value after 6 years = {n0(near(bv[6], 50000))} = scrap ✓'],
           f'{r0(dep1)} a year; {h.g(rate1)}% p.a.')))

    m3 = (120000 - 20000) / 5
    cite('Simple to understand and calculate', 'Total charge (depreciation + repairs) is low in early years and high in later years',
         'Not recognised by the Income Tax Act', 'Cost ₹1,20,000, scrap ₹20,000, life 5 years. Annual SLM depreciation', '(d) ₹16,000. [b]')
    C.append(card('c15-slm-merits', T[3],
        'State the <b>merits</b> and <b>demerits</b> of the Straight Line Method.',
        ul('<b>Merits</b>: simple; asset fully written off within its life; equal charge makes profits comparable; suits patents, copyrights, leasehold, furniture',
           '<b>Demerits</b>: total charge (depreciation + repairs) rises in later years; ignores higher utility in early years; tedious with many additions / sales; not recognised by the Income Tax Act'),
        ex('Cost ₹1,20,000, scrap ₹20,000, life 5 years. Annual SLM depreciation: (a) ₹24,000 (b) ₹20,000 (c) ₹28,000 (d) ₹16,000',
           ['(1,20,000 − 20,000) ÷ 5'], f'(b) {r0(near(m3, 20000))}')))

    # ================= WDV =================
    cite('Depreciation = Opening book value × Rate ÷ 100', 'Book value never becomes zero',
         'Under the WDV method depreciation is calculated on', '(c) opening book value (d) market value. [c]')
    C.append(card('c15-wdv', T[4],
        'Written Down Value Method: how is depreciation calculated, and what happens to the book value?',
        '<div class="lt">Depreciation = Opening WDV × Rate ÷ 100 · Closing WDV = Opening WDV − Depreciation<br>WDV after n years = C × (1 − r/100)<sup>n</sup></div>' +
        ul('<b>Fixed rate</b> on the reducing book value', '<b>Amount decreases</b> every year', '<b>Never zero</b>: also called reducing / diminishing balance method'),
        ex('Under the WDV method depreciation is calculated on (a) original cost (b) scrap value (c) opening book value (d) market value.',
           ['SLM uses original cost', 'WDV applies the rate to the book value at the start of each year'],
           '(c) opening book value')))

    r2 = (1 - (65536 / 200000) ** (1 / 5)) * 100
    w = 200000; sch = []
    for y in range(5):
        d = w * 0.2; sch.append((w, d)); w -= d
    cite('r = [1 − ⁵√(65,536 ÷ 2,00,000)] × 100', '(1 − 0.8) × 100 = 20% p.a.', 'Closing WDV after 5 years = ₹65,536 = residual value')
    C.append(card('c15-wdv-rate', T[4],
        'How is the <b>WDV rate</b> found from cost, residual value and life?',
        '<div class="lt">r = [1 − <sup>n</sup>√(S ÷ C)] × 100 &nbsp; (C = cost, S = residual value, n = life in years)</div>',
        ex('A vehicle costs ₹2,00,000; residual value after 5 years ₹65,536. Find the WDV rate and prove it. (Illustration 2)',
           [f'S ÷ C = {h.g(65536 / 200000, 5)}; its 5th root = {h.g((65536 / 200000) ** 0.2, 4)}',
            f'r = (1 − 0.8) × 100 = {h.g(near(r2, 20))}%',
            'Dep.: ' + ', '.join(n0(d) for _, d in sch),
            f'WDV after 5 years = {n0(near(w, 65536))} = residual value ✓'],
           f'{h.g(r2)}% p.a.'),
        note='In exams the rate is usually given; the formula is for understanding and competency questions.'))

    c8 = 162000 / 0.9 ** 2
    cite('Recognised by the Income Tax Act', 'Asset can never be reduced to zero', 'Calculating a suitable rate is difficult',
         'Book value after 2 years at 10% p.a. WDV is ₹1,62,000. Original cost', '[b] 1,62,000 ÷ 0.81')
    C.append(card('c15-wdv-merits', T[4],
        'State the <b>merits</b> and <b>demerits</b> of the WDV method.',
        ul('<b>Merits</b>: total charge (depreciation + repairs) nearly uniform; more depreciation early when the asset is most useful; recognised by the Income Tax Act; easy with additions',
           '<b>Demerits</b>: never reaches zero; rate hard to find; amount differs every year (profits less comparable); unsuitable for fixed-life assets (leasehold, patents)'),
        ex('Book value after 2 years at 10% p.a. WDV is ₹1,62,000. Original cost: (a) ₹1,80,000 (b) ₹2,00,000 (c) ₹1,98,000 (d) ₹2,02,500',
           ['WDV after 2 years = C × (0.9)<sup>2</sup> = 0.81 C', '1,62,000 ÷ 0.81'],
           f'(b) {r0(near(c8, 200000))}'),
        trap='Do not add back 10% twice (1,62,000 + 2 × 16,200 = 1,94,400 is wrong): divide by 0.81.'))

    # ================= SLM vs WDV =================
    cite('SLM = Same amount on Original cost · WDV = Waning amount on Diminishing book value',
         'A: SLM is most suitable for plant and machinery whose repairs increase with age. R: Under SLM the combined charge of depreciation and repairs increases in later years. [d]')
    rows = [('Charged on', 'Original cost', 'Book value'), ('Amount', 'Fixed', 'Decreasing'), ('Book value', 'Can be zero', 'Never zero'),
            ('Dep. + repairs', 'Rises later', 'Almost uniform'), ('Income Tax Act', 'Not recognised', 'Recognised'),
            ('Suitable for', 'Leasehold, patents', 'Plant, vehicles'), ('Calculation', 'Easy', 'Rate hard'), ('Graph', 'Horizontal line', 'Falling curve')]
    C.append(card('c15-vs', T[5],
        'Distinguish between the <b>Straight Line</b> and <b>Written Down Value</b> methods (8 points).',
        '<table class="cmp"><tr><th>Basis</th><th>SLM</th><th>WDV</th></tr>' +
        ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in rows) + '</table>' +
        mn('SLM = <b>S</b>ame amount on <b>O</b>riginal cost · WDV = <b>W</b>aning amount on <b>D</b>iminishing book value'),
        ex('A: SLM is most suitable for plant and machinery whose repairs increase with age. R: Under SLM the combined charge of depreciation and repairs increases in later years. ' + AR,
           ['R is true', 'Because of R, SLM is NOT suitable for such assets: A is false'],
           '(d)'),
        fig=h.fig(N, 0, 'Same machine')))

    rep = [2000, 5000, 8000, 11000, 14000]
    w = 100000; wd = []
    for _ in rep:
        wd.append(w * 0.2); w -= w * 0.2
    slm_tot = [20000 + r for r in rep]; wdv_tot = [d + r for d, r in zip(wd, rep)]
    cite('Conclusion: under SLM the total charge rises from ₹22,000 to ₹34,000', 'under WDV a book value of ₹32,768 remains')
    C.append(card('c15-repairs', T[5],
        'Why is WDV better for an asset whose <b>repairs rise</b> with age? Show with numbers.',
        '<div class="lt">Total charge to P&amp;L = depreciation + repairs. Under WDV, heavy depreciation + light repairs early and light depreciation + heavy repairs later → nearly <b>level</b> total.</div>',
        ex('Machine ₹1,00,000, 20% p.a.; repairs ₹2,000, 5,000, 8,000, 11,000, 14,000 in years 1–5. Compare the yearly total charge. (Illustration 3)',
           ['SLM total: ' + ', '.join(n0(x) for x in slm_tot),
            'WDV total: ' + ', '.join(n0(x) for x in wdv_tot),
            f'5-year totals: SLM {n0(near(sum(slm_tot), 140000))}; WDV {n0(near(sum(wdv_tot), 107232))}; WDV book value left {n0(near(w, 32768))}'],
           f'SLM rises {r0(slm_tot[0])} → {r0(slm_tot[-1])}; WDV stays {r0(near(min(wdv_tot), 20800))}–{r0(near(max(wdv_tot), 22192))}')))

    m_dep = (850000 - 50000) / 10
    cite('The method recognised by the Income Tax Act is', '(c) both (d) none. [b]', 'Which is better for a leasehold property of 10 years? SLM',
         '80,000 ÷ 8,50,000 × 100 = 9.41% p.a.', 'WDV — repairs rise and obsolescence risk is high')
    C.append(card('c15-choose', T[5],
        'Case: Meena\'s press costs ₹8,50,000, life 10 years, scrap ₹50,000; repairs will rise and newer presses are expected. Find the SLM depreciation and rate, and choose a method.',
        ul(f'<b>SLM</b>: (8,50,000 − 50,000) ÷ 10 = {r0(near(m_dep, 80000))}; rate = {n0(m_dep)} ÷ {n0(850000)} × 100 = {h.g(near(m_dep / 850000 * 100, 9.41), 2)}% p.a.',
           '<b>Choose WDV</b>: repairs rise and obsolescence risk is high; more depreciation early, nearly uniform total charge; recognised by the Income Tax Act',
           '<b>SLM</b> suits a fixed-life asset such as a 10-year leasehold'),
        ex('The method recognised by the Income Tax Act is (a) SLM (b) WDV (c) both (d) none.',
           ['The Act allows WDV for most assets', 'SLM is not recognised'],
           '(b) WDV')))

    # ================= Part of a year =================
    pm = 60000 * 10 / 100 * 8 / 12
    cite('A machine bought on 1 August 2025 for ₹60,000; 10% p.a. SLM; books closed 31 March', '(d) ₹3,500. [c] 8 months',
         'If the date of purchase is not given for an addition, assume depreciation for 6 months',
         'Sold on 30 Sept → 6 months; sold on 1 July → 3 months (Apr, May, Jun)')
    C.append(card('c15-part', T[6],
        'How is depreciation charged for <b>part of a year</b>?',
        '<div class="lt">Depreciation = Cost (or WDV) × Rate ÷ 100 × Months used ÷ 12 — only when the rate is "p.a."</div>' +
        ul('<b>Bought</b> 1 Oct → 6 months; 1 Jan → 3 months (year ending 31 March)',
           '<b>Sold</b> 1 July → 3 months; 30 Sept → 6 months', '<b>Date of addition not given</b> → assume 6 months and say so',
           '<b>"x%" without p.a.</b> or "full year\'s depreciation" → charge the full year'),
        ex('A machine bought on 1 August 2025 for ₹60,000; 10% p.a. SLM; books closed 31 March. Depreciation for 2025-26: (a) ₹6,000 (b) ₹5,000 (c) ₹4,000 (d) ₹3,500',
           ['Aug to Mar = 8 months', '60,000 × 10% × 8/12'], f'(c) {r0(near(pm, 4000))}')))

    s1 = 500000 * 0.15 * 3 / 12
    s2 = (500000 - s1) * 0.15
    cite('Machine ₹5,00,000 bought 1 Jan 2026; 15% p.a. WDV. Dep. for 2025-26 and 2026-27? ₹18,750 (3 m); 15% × 4,81,250 = ₹72,187.50.',
         'next year dep = 20% of ₹1,44,000 = ₹28,800')
    C.append(card('c15-part-wdv', T[6],
        'Under WDV, how does a part-year charge in the first year affect the next year?',
        '<div class="lt">The part-year depreciation reduces the book value, so next year\'s full-year charge is on the <b>reduced</b> WDV.</div>',
        ex('Self-test: machine ₹5,00,000 bought 1 Jan 2026; 15% p.a. WDV; year ends 31 March. Depreciation for 2025-26 and 2026-27?',
           [f'2025-26: 5,00,000 × 15% × 3/12 = {n0(near(s1, 18750))}', f'WDV 1 Apr 2026 = {n0(500000 - s1)}',
            f'2026-27: 15% × {n0(500000 - s1)} = {h.num(near(s2, 72187.50), 2)}'],
           f'{r0(s1)} and {h.rs(s2, 2)}')))

    # ================= Recording =================
    c4 = 240000 + 10000
    d4 = c4 * 0.10 * 6 / 12
    cite('Cost = 2,40,000 + 10,000 = ₹2,50,000', '2023-24 = 2,50,000 × 10% × 6/12 = ₹12,500', 'Asset account shows book value')
    C.append(card('c15-rec-asset', T[7],
        'Recording method (A): <b>charging depreciation to the asset account</b>. Give the entries and the Balance Sheet effect.',
        ul('<b>Charge</b>: Depreciation A/c Dr. · To Asset A/c', '<b>Close</b>: Profit and Loss A/c Dr. · To Depreciation A/c',
           '<b>Asset A/c</b> shows the book value; Balance Sheet: asset at WDV'),
        ex('Arjun Traders bought a machine on 1 Oct 2023 for ₹2,40,000 + installation ₹10,000; 10% p.a. SLM; books close 31 March. Entries on 31 Mar 2024? (Illustration 4)',
           [f'Cost = {n0(c4)}; 6 months: {n0(c4)} × 10% × 6/12 = {n0(near(d4, 12500))}',
            je([('Depreciation A/c', d4)], [('Machinery A/c', d4)], 'depreciation @ 10% p.a. for 6 months'),
            je([('Profit and Loss A/c', d4)], [('Depreciation A/c', d4)], 'depreciation transferred to P&L A/c'),
            f'Book values: {n0(near(c4 - d4, 237500))} → {n0(near(c4 - d4 - 25000, 212500))} → {n0(near(c4 - d4 - 50000, 187500))} (₹25,000 a year after)'],
           f'Machinery A/c balance {r0(c4 - d4)} on 31 Mar 2024')))

    cite('The provision account always has a credit balance equal to total depreciation charged to date',
         'Provision for Depreciation Account always shows a', '(d) debit or credit. [b]',
         'A: When Provision for Depreciation A/c is kept, the asset account shows original cost. R: Under this method depreciation is credited to the asset account. [c]',
         'Required by the Companies Act')
    C.append(card('c15-rec-prov', T[7],
        'Recording method (B): <b>Provision for Depreciation (Accumulated Depreciation) A/c</b>. Entries and Balance Sheet?',
        ul('<b>Charge</b>: Depreciation A/c Dr. · To Provision for Depreciation A/c', '<b>Close</b>: Profit and Loss A/c Dr. · To Depreciation A/c',
           '<b>Asset A/c</b> stays at original cost; the provision has a <b>credit</b> balance = depreciation to date',
           '<b>Balance Sheet</b>: asset at cost − provision', '<b>WDV here</b>: rate × (cost − accumulated depreciation)'),
        ex('A: When Provision for Depreciation A/c is kept, the asset account shows original cost. R: Under this method depreciation is credited to the asset account. ' + AR,
           ['A is true', 'R is false: depreciation is credited to Provision for Depreciation A/c'],
           '(c)'),
        note='Advantages: accumulated depreciation known at a glance; required by the Companies Act; easy profit / loss on selling one asset of many.'))

    cite('When provision for depreciation is maintained, the asset account shows the asset at', '(d) scrap value. [c]')
    C.append(card('c15-rec-vs', T[7],
        'Compare the two methods of <b>recording</b> depreciation.',
        '<table class="cmp"><tr><th>Basis</th><th>To asset A/c</th><th>Provision A/c</th></tr>'
        '<tr><td>Credited</td><td>Asset A/c</td><td>Provision for Dep. A/c</td></tr>'
        '<tr><td>Asset A/c shows</td><td>Book value</td><td>Original cost</td></tr>'
        '<tr><td>Accum. dep.</td><td>Not readily known</td><td>Known from provision</td></tr>'
        '<tr><td>Balance Sheet</td><td>Asset at WDV</td><td>Cost − provision</td></tr>'
        '<tr><td>Disposal</td><td>Balance of asset a/c</td><td>Disposal A/c used</td></tr></table>',
        ex('When provision for depreciation is maintained, the asset account shows the asset at (a) book value (b) market value (c) original cost (d) scrap value.',
           ['Depreciation is credited to the provision, not the asset', 'So the asset account is never reduced'],
           '(c) original cost')))

    # ================= Disposal =================
    # Illustration 8: find the cost
    bv8 = 60000 + 8000
    cost8 = bv8 * 100 / 85
    cite('Book value on sale = Cost − Depreciation up to the date of sale', 'Book value on date of sale = 60,000 + 8,000 = ₹68,000',
         'Cost = 68,000 × 100 ÷ 85 = ₹80,000')
    C.append(card('c15-pl', T[8],
        'How is <b>profit or loss on sale</b> of an asset found?',
        '<div class="lt">Book value on sale = Cost − Depreciation up to the date of sale<br>Profit / Loss = Sale proceeds − Book value</div>' +
        ul('<b>Step 1</b>: charge depreciation up to the date of sale', '<b>Step 2</b>: find the book value', '<b>Step 3</b>: record the proceeds',
           '<b>Step 4</b>: transfer the profit (Cr.) or loss (Dr.) to P&amp;L'),
        ex('A machine bought on 1 April 2024 was sold on 30 Sept 2025 for ₹60,000 at a loss of ₹8,000; 10% p.a. SLM. Find its cost. (Illustration 8)',
           [f'Book value = 60,000 + 8,000 = {n0(near(bv8, 68000))}', 'Used 1½ years → depreciation = 15% of cost → book value = 85% of cost',
            f'Cost = 68,000 × 100 ÷ 85 = {n0(cost8)}', f'Check: {n0(cost8)} − {n0(cost8 * 0.1)} − {n0(cost8 * 0.05)} = {n0(cost8 * 0.85)} ✓'],
           r0(near(cost8, 80000)))))

    # Illustration 5 machine A (WDV, direct method)
    A = 300000; a1 = A * 0.2; a2 = (A - a1) * 0.2; a3 = (A - a1 - a2) * 0.2 * 6 / 12
    bvA = A - a1 - a2 - a3
    lossA = bvA - 150000
    cite('Book value on sale 30.09.2025', '1,50,000 → Loss 22,800', 'Being depreciation on Machine A for 6 months up to the date of sale')
    C.append(card('c15-direct', T[8],
        'Sale of an asset by the <b>direct method</b> (depreciation charged to the asset account): give the entries.',
        ul('<b>Depreciation to date of sale</b>: Depreciation A/c Dr. · To Asset A/c', '<b>Proceeds</b>: Bank A/c Dr. · To Asset A/c',
           '<b>Loss</b>: Profit and Loss A/c Dr. · To Asset A/c', '<b>Profit</b>: Asset A/c Dr. · To Profit and Loss A/c'),
        ex('Nilgiri Industries: Machine A bought 1 Apr 2023 for ₹3,00,000; 20% p.a. WDV; sold 30 Sept 2025 for ₹1,50,000. (Illustration 5)',
           [f'Dep.: {n0(a1)} (2023-24), {n0(a2)} (2024-25), {n0(near(a3, 19200))} (6 months to sale)',
            f'Book value = {n0(near(bvA, 172800))}; loss = {n0(bvA)} − 1,50,000 = {n0(lossA)}',
            je([('Profit and Loss A/c', lossA)], [('Machinery A/c', lossA)], 'loss on sale of Machine A')],
           f'Loss on sale {r0(near(lossA, 22800))}')))

    # Illustration 6 machine Y (SLM, provision + disposal)
    Y = 120000; accY = Y * 0.1 * 2 + Y * 0.1 * 3 / 12
    bvY = Y - accY; lossY = bvY - 85000
    cite('Accumulated dep. on Y to 1.7.2025 = 12,000 + 12,000 + 3,000 (3 months) = ₹27,000', 'Book value of Y = 1,20,000 − 27,000 = ₹93,000',
         'Balance of Machinery Disposal Account represents', '(d) sale proceeds. [c]')
    cheat('Disposal A/c debit side = original cost, not book value.')
    C.append(card('c15-disposal-ac', T[8],
        'Sale using an <b>Asset Disposal A/c</b> (provision method): give the entries.',
        ul('<b>1</b> Asset Disposal A/c Dr. · To Asset A/c (<b>original cost</b>)',
           '<b>2</b> Depreciation A/c Dr. · To Provision for Dep. A/c (current year, to date of sale)',
           '<b>3</b> Provision for Dep. A/c Dr. · To Asset Disposal A/c (all accumulated dep. on the item)',
           '<b>4</b> Bank A/c Dr. · To Asset Disposal A/c (proceeds)',
           '<b>5</b> Loss: P&amp;L Dr. To Disposal · Profit: Disposal Dr. To P&amp;L (the account must close)'),
        ex('Godavari Packaging: machine Y cost ₹1,20,000 (1 Apr 2023), 10% p.a. SLM, provision kept; sold 1 July 2025 for ₹85,000. (Illustration 6)',
           [f'Accumulated dep. = 12,000 + 12,000 + 3,000 = {n0(near(accY, 27000))}; book value {n0(near(bvY, 93000))}',
            je([('Machinery Disposal A/c', Y)], [('Machinery A/c', Y)], 'original cost of Y transferred'),
            je([('Provision for Depreciation A/c', accY)], [('Machinery Disposal A/c', accY)], 'accumulated depreciation on Y'),
            je([('Bank A/c', 85000)], [('Machinery Disposal A/c', 85000)], 'Machine Y sold'),
            je([('Profit and Loss A/c', lossY)], [('Machinery Disposal A/c', lossY)], 'loss on sale of Machine Y transferred')],
           f'Loss {r0(near(lossY, 8000))}; the balance of the Disposal A/c is the profit or loss (MCQ (c))')))

    bvq = 90000 - 38000
    cite('Book value ₹52,000 → loss ₹3,000 debited to P&L', 'Write the entry to transfer accumulated depreciation on an asset sold. Provision for Depreciation A/c Dr. To Asset Disposal A/c.')
    C.append(card('c15-disp-quick', T[8],
        'Machine cost ₹90,000; accumulated depreciation ₹38,000 (incl. this year to date of sale); sold for ₹49,000. What does the Machinery Disposal A/c show?',
        '<table class="cmp"><tr><th>Dr. side</th><th>₹</th><th>Cr. side</th><th>₹</th></tr>'
        f'<tr><td>To Machinery A/c</td><td>{n0(90000)}</td><td>By Prov. for Dep.</td><td>{n0(38000)}</td></tr>'
        f'<tr><td></td><td></td><td>By Bank</td><td>{n0(49000)}</td></tr>'
        f'<tr><td></td><td></td><td>By P&amp;L (loss)</td><td>{n0(bvq - 49000)}</td></tr></table>',
        ex('Competency: show the Machinery Disposal A/c result.',
           [f'Book value = 90,000 − 38,000 = {n0(near(bvq, 52000))}', f'Proceeds 49,000 &lt; {n0(bvq)}'],
           f'Loss {r0(near(bvq - 49000, 3000))} debited to P&amp;L')))

    # ================= Multi-year illustrations =================
    B = 160000; b1 = B * 0.2 * 6 / 12; b2 = (B - b1) * 0.2; b3 = (B - b1 - b2) * 0.2
    Cm = 100000; c3 = Cm * 0.2 * 3 / 12
    y1, y2 = a1 + b1, a2 + b2
    wdv3 = (B - b1 - b2 - b3) + (Cm - c3)
    cite('Dep. 2025-26 | 19,200 (6 m, to 30.9.25) | 23,040 | 5,000 (3 m) | 47,240'.replace(' |', ''), 'By Depreciation A/c (B ₹23,040 + C ₹5,000)')
    C.append(card('c15-ill5', T[9],
        'Nilgiri Industries (20% p.a. WDV, asset-account method): A ₹3,00,000 (1 Apr 2023), B ₹1,60,000 (1 Oct 2023), A sold 30 Sept 2025, C ₹1,00,000 (1 Jan 2026). Give each year\'s depreciation and the closing balance.',
        '<table class="cmp"><tr><th>Year</th><th>Dep. ₹</th><th>Closing WDV ₹</th></tr>'
        f'<tr><td>2023-24</td><td>{n0(near(y1, 76000))}</td><td>{n0(near(A + B - y1, 384000))}</td></tr>'
        f'<tr><td>2024-25</td><td>{n0(near(y2, 76800))}</td><td>{n0(near(A + B - y1 - y2, 307200))}</td></tr>'
        f'<tr><td>2025-26</td><td>{n0(near(a3 + b3 + c3, 47240))}</td><td>{n0(near(wdv3, 187160))}</td></tr></table>',
        ex('How is the 2025-26 depreciation of ₹47,240 made up? (Illustration 5)',
           [f'A: 6 months to sale = {n0(a3)}', f'B: 20% of {n0(B - b1 - b2)} = {n0(near(b3, 23040))}', f'C: 1,00,000 × 20% × 3/12 = {n0(near(c3, 5000))}'],
           f'{n0(a3)} + {n0(b3)} + {n0(c3)} = {r0(a3 + b3 + c3)}'),
        note='Always draw a working-note schedule per machine, per year (with months for part years) first: it carries a mark.'))

    X = 200000; Z = 150000
    prov = 32000 + 32000 + 3000 - accY + 20000 + Z * 0.1 * 6 / 12
    bsv = X + Z - prov
    cite('Machinery at cost ₹3,50,000 − Provision for depreciation ₹67,500 = ₹2,82,500', 'Profit and Loss A/c Dr. | | 30,500'.replace(' | |', ''))
    C.append(card('c15-ill6', T[9],
        'Godavari Packaging (10% p.a. SLM, provision kept): X ₹2,00,000 and Y ₹1,20,000 (1 Apr 2023); Y sold 1 July 2025; Z ₹1,50,000 bought 1 Oct 2025. Find the 2025-26 charge to P&L and the Balance Sheet figure on 31 Mar 2026.',
        ul(f'<b>Provision</b> 1 Apr 2025 = 32,000 × 2 = {n0(64000)}',
           f'<b>2025-26 dep.</b>: Y 3,000 + X 20,000 + Z 1,50,000 × 10% × 6/12 = {n0(near(Z * 0.05, 7500))} → P&amp;L {n0(near(3000 + 20000 + Z * 0.05, 30500))}',
           f'<b>Provision</b> 31 Mar 2026 = 64,000 + 3,000 − 27,000 + 27,500 = {n0(near(prov, 67500))}',
           f'<b>Balance Sheet</b>: 3,50,000 − {n0(prov)} = {r0(near(bsv, 282500))}'),
        ex('Check the Balance Sheet figure machine by machine. (Illustration 6)',
           [f'X: 2,00,000 − 60,000 = {n0(X - 60000)}', f'Z: 1,50,000 − 7,500 = {n0(Z - 7500)}'],
           f'{n0(X - 60000)} + {n0(Z - 7500)} = {r0((X - 60000) + (Z - 7500))} ✓')))

    P, Q, R = 400000, 200000, 240000
    p1, q1 = P * 0.2, Q * 0.2
    p2, q2, rr2 = (P - p1) * 0.2, (Q - q1) * 0.2 * 9 / 12, R * 0.2 * 9 / 12
    p3, rr3 = (P - p1 - p2) * 0.2, (R - rr2) * 0.2
    profQ = 145000 - (Q - q1 - q2)
    prov7 = (p1 + q1) + (q2 + p2 + rr2) - (q1 + q2) + (p3 + rr3)
    cite('Q: accumulated dep. = 40,000 + 24,000 = ₹64,000; book value = ₹1,36,000; sold ₹1,45,000 → Profit ₹9,000',
         'Check 31.03.2027: 6,40,000 − 2,72,000 = ₹3,68,000 = WDV of P (2,04,800) + R (1,63,200)')
    C.append(card('c15-ill7', T[9],
        'Mahanadi Enterprises (20% p.a. WDV, provision kept): P ₹4,00,000 and Q ₹2,00,000 (1 Apr 2024); R ₹2,40,000 (1 July 2025); Q sold 31 Dec 2025 for ₹1,45,000. Find the profit on Q and the provision on 31 Mar 2027.',
        ul(f'<b>Q</b>: dep. {n0(q1)} + {n0(near(q2, 24000))} (9 months) = {n0(q1 + q2)}; book value {n0(near(Q - q1 - q2, 136000))}; profit {n0(near(profQ, 9000))}',
           f'<b>P</b>: {n0(p1)}, {n0(p2)}, {n0(near(p3, 51200))} · <b>R</b>: {n0(near(rr2, 36000))} (9 months), {n0(near(rr3, 40800))}',
           f'<b>Provision</b> 31 Mar 2027 = {n0(near(prov7, 272000))}; machinery at cost {n0(P + R)}'),
        ex('Check the net book value on 31 Mar 2027. (Illustration 7)',
           [f'{n0(P + R)} − {n0(prov7)} = {n0(P + R - prov7)}',
            f'P: {n0(near(P - p1 - p2 - p3, 204800))} + R: {n0(near(R - rr2 - rr3, 163200))}'],
           f'{r0(near(P + R - prov7, 368000))} ✓'),
        note='Under WDV with a provision, depreciation = rate × (cost − accumulated depreciation) of the machines still held.'))

    # ================= trap cards =================
    cite('Students wrongly divide by 4,50,000 and get 16.67%')
    C.append(trap('t15-rate', T[3],
        work('Kaveri Textiles: cost ₹5,00,000, scrap ₹50,000, life 6 years. Rate under SLM?',
             ['Depreciation = 4,50,000 ÷ 6 = 75,000', f'Rate = 75,000 ÷ 4,50,000 × 100 = {h.g(75000 / 450000 * 100, 2)}%']),
        'The SLM rate is on the ORIGINAL COST, not on (cost − scrap).',
        f'Rate = 75,000 ÷ 5,00,000 × 100 = <b>{h.g(rate1)}% p.a.</b>'))

    loss_wrong = (A - a1 - a2) - 150000
    cite('Forgetting depreciation of the current year up to the date of sale')
    C.append(trap('t15-todate', T[8],
        work('Machine A: WDV on 1 Apr 2025 ₹1,92,000 (20% p.a. WDV); sold 30 Sept 2025 for ₹1,50,000. Loss?',
             [f'Loss = 1,92,000 − 1,50,000 = {n0(loss_wrong)}']),
        'Depreciation for the current year up to the date of sale is forgotten.',
        f'Dep. 6 months = {n0(a3)}; book value {n0(bvA)}; loss = <b>{r0(lossA)}</b>'))

    prof_wrong = 27000 + 85000 - bvY
    cite('debit side takes original cost', 'the accumulated depreciation goes on the credit side')
    C.append(trap('t15-bv', T[8],
        work('Machine Y (cost 1,20,000; accumulated dep. 27,000) sold for ₹85,000. Machinery Disposal A/c:',
             [f'Dr.: To Machinery A/c {n0(bvY)} (book value)', 'Cr.: By Provision for Dep. 27,000; By Bank 85,000',
              f'Profit = {n0(prof_wrong)}']),
        'The Disposal A/c debit side takes the ORIGINAL COST; with book value the depreciation is deducted twice.',
        f'Dr. {n0(Y)} (cost); Cr. {n0(accY)} + {n0(85000)} → <b>Loss {r0(lossY)}</b>'))

    accY_wrong = Y * 0.1 * 2
    cite('Transferring only the previous years\' accumulated depreciation to the disposal account')
    C.append(trap('t15-prev', T[8],
        work('Machine Y sold 1 July 2025 for ₹85,000 (cost 1,20,000; 10% p.a. SLM since 1 Apr 2023). Transfer to Disposal A/c:',
             [f'Provision for Dep. A/c Dr. {n0(accY_wrong)} (2023-24 + 2024-25)', f'Loss = 1,20,000 − {n0(accY_wrong)} − 85,000 = {n0(Y - accY_wrong - 85000)}']),
        'The current year\'s depreciation (3 months) must be credited to the provision first, then transferred too.',
        f'Accumulated dep. = 24,000 + 3,000 = {n0(accY)}; loss = <b>{r0(lossY)}</b>'))

    cite('Under WDV, part-year depreciation in the first year reduces the opening WDV of the next year')
    C.append(trap('t15-wdvpart', T[6],
        work('Machine ₹1,60,000 bought 1 Oct, 20% p.a. WDV. Second-year depreciation?',
             [f'First year: {n0(160000 * 0.2 * 6 / 12)}', f'Second year: 20% × 1,60,000 = {n0(160000 * 0.2)}']),
        'Under WDV the second year\'s charge is on the book value AFTER the first year\'s (part-year) depreciation.',
        f'20% × {n0(160000 - 16000)} = <b>{r0(near((160000 - 16000) * 0.2, 28800))}</b>'))

    cite('Annual repairs, insurance after installation, interest on loan after the asset is ready for use')
    C.append(trap('t15-cost', T[1],
        work('Meena\'s press: price ₹8,00,000, transport ₹30,000, installation ₹20,000, annual maintenance ₹14,000. Cost?',
             [f'8,00,000 + 30,000 + 20,000 + 14,000 = {n0(864000)}']),
        'Annual maintenance is a revenue expense, not part of the asset\'s cost.',
        f'Cost = <b>{r0(meena)}</b>; the ₹14,000 goes to P&amp;L.'))

    return C
