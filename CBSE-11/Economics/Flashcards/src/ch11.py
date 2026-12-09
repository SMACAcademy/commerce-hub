"""Ch 11 Production and Costs: revision cards. Every number (TP/AP/MP schedules, the Ponni Notebooks cost table generated from
TVC = 300q − 70q² + 10q³ with TFC ₹400, the missing-value tables, cases, returns to scale) is computed here and tied to what the
verified Notes (Economics/src/frag/ch11_detail.html) print with h.near(...); facts and MCQ/A–R answers are tied with h.cite(...).
Trap cards come from the Notes' 🪤 boxes."""

CH = 11
TITLE = 'Production and Costs'
UNIT = '6'
TOPICS = [
    ('Production function, short and long run', '11-1-production-and-the-production-function'),
    ('TP, AP and MP', '11-3-total-average-and-marginal-product'),
    ('TP–AP–MP relationships', '11-4-relationships-among-tp-mp-and-ap'),
    ('Law of variable proportions', '11-5-returns-to-a-factor-the-law-of-variable-pro'),
    ('Missing values: product tables', '11-6-finding-missing-values-in-a-tp-ap-mp-table'),
    ('Short-run cost concepts', '11-8-costs-meaning-and-short-run-cost-concepts'),
    ('Shapes of cost curves', '11-10-shapes-of-the-short-run-cost-curves'),
    ('MC and average costs', '11-11-relationship-between-marginal-cost-and-ave'),
    ('Missing values: cost tables', '11-12-finding-missing-values-in-cost-tables-work'),
    ('Returns to scale and long-run costs', '11-7-returns-to-scale-not-in-2026-27-syllabus-re'),
]

GAPS = {
    'c11-tpapmp': 'TP<sub>L−1</sub>',
    'c11-ap-mp': '<b>AP is maximum</b>',
    'c11-phases': '<b>Over-crowding</b>',
    'c11-costformula': 'AFC + AVC',
    'c11-afc': '<b>rectangular hyperbola</b>',
    'c11-mc-ac': '<b>from below</b>',
    'c11-gap': '<b>AFC</b>, which',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work, near, g, fr, rs, num = h.card, h.ex, h.trap, h.work, h.near, h.g, h.fr, h.rs, h.num
    N = 'ch11_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []
    r2 = lambda x: g(round(x + 1e-9, 2), 2)
    L = lambda s: ', '.join(s)

    # ---------------- Production function, SR/LR ----------------
    kiln = {(l, k): round(10 * (l * k) ** 0.5) for l in range(1, 5) for k in range(1, 5)}
    for (l, k), pr in {(1, 1): 10, (2, 2): 20, (3, 3): 30, (4, 4): 40, (1, 4): 20, (4, 1): 20, (3, 4): 35, (2, 3): 24}.items():
        near(kiln[(l, k)], pr)
    cite('the technical relationship between inputs and output', 'maximum output that can be produced with the given technology',
         'q = f(L, K)', 'Maximum output', 'Given technology', 'Physical relationship', '20 thousand bricks can be made by (1L, 4K), (2L, 2K) or (4L, 1K)',
         'The production function shows the relationship between', '(b) physical inputs and physical output')
    C.append(card('c11-prodfn', T[0],
        'Define the <b>production function</b>. What three things does the definition say?',
        '<div class="lt"><b>Production function</b> = the technical relationship between inputs and output: for every input combination, the <b>maximum</b> output with the <b>given technology</b>. q = f(L, K).</div>' +
        ul('<b>Maximum</b> output: inputs used efficiently, no waste', '<b>Given technology</b>: better technology → a new production function',
           '<b>Physical</b>: inputs and output in units, not rupees'),
        ex('The production function shows the relationship between (a) price and output (b) physical inputs and physical output (c) cost and output (d) revenue and output.',
           ['It is a technical, physical relation', 'Rupees (price, cost, revenue) are not part of it'],
           '(b)'),
        note=f'Brick kiln q = 10√(LK): {kiln[(1, 4)]} thousand bricks from (1L, 4K), (2L, 2K) or (4L, 1K).'))

    cite('Period in which at least one factor is fixed', 'Period in which all factors can be varied', 'there is no fixed factor',
         'Returns to a factor (law of variable proportions)', 'Returns to scale', 'not fixed calendar periods',
         'A: In the long run, there is no fixed cost. R: In the long run all factors of production can be varied. Ans (a)')
    C.append(card('c11-srlr', T[0],
        'Distinguish the <b>short run</b> and the <b>long run</b> in production.',
        '<table class="cmp"><tr><th>Basis</th><th>Short run</th><th>Long run</th></tr>'
        '<tr><td>Factors</td><td>At least one <b>fixed</b></td><td>All variable</td></tr>'
        '<tr><td>Costs</td><td>Fixed + variable</td><td>Only variable</td></tr>'
        '<tr><td>Law</td><td>Returns to a factor</td><td>Returns to scale</td></tr>'
        '<tr><td>Entry / exit</td><td>Not possible</td><td>Possible</td></tr></table>',
        ex('A: In the long run, there is no fixed cost. R: In the long run all factors of production can be varied. ' + AR,
           ['A is true', 'R is true and explains A: if every input can vary, no cost is fixed'],
           '(a)'),
        trap='Short and long run are not calendar periods: a juice stall\'s long run is a week, a steel plant\'s is years.'))

    # ---------------- TP, AP, MP ----------------
    TP = [0, 3, 12, 27, 40, 50, 57, 60, 60, 56]
    MP = [TP[i] - TP[i - 1] for i in range(1, 10)]
    AP = [TP[i] / i for i in range(1, 10)]
    for m, pr in zip(MP, (3, 9, 15, 13, 10, 7, 3, 0, -4)): near(m, pr)
    for a, pr in zip(AP, (3, 6, 9, 10, 10, 9.5, 8.57, 7.5, 6.22)): near(a, pr)
    near(sum(MP[:5]), 50)
    cite('Kaveri Farms has 2 hectares of paddy land', '0, 3, 12, 27, 40, 50, 57, 60, 60, 56', 'AP L = TP L ÷ L', 'MP L = ΔTP L ÷ ΔL = TP L − TP L−1',
         'AP and MP are undefined at L = 0')
    C.append(card('c11-tpapmp', T[1],
        'Define <b>TP</b>, <b>AP</b> and <b>MP</b> of a variable factor and give their formulae.',
        f'AP = {fr("TP", "L")} &nbsp;·&nbsp; MP = {fr("ΔTP", "ΔL")} = TP<sub>L</sub> − TP<sub>L−1</sub>'
        '<div class="lt" style="margin-top:6px"><b>TP</b> = output from different units of the variable input, others fixed. AP and MP cannot be found at L = 0 (nothing to divide by).</div>',
        ex('Kaveri Farms (2 ha fixed): TP with 0–9 workers = 0, 3, 12, 27, 40, 50, 57, 60, 60, 56. Find MP and AP.',
           [f'MP = {L(g(m) for m in MP)}', f'AP = {L(r2(a) for a in AP)}',
            f'e.g. MP<sub>3</sub> = 27 − 12 = {MP[2]}; AP<sub>7</sub> = 60 ÷ 7 = {r2(AP[6])}'],
           f'MP {L(g(m) for m in MP)} · AP {L(r2(a) for a in AP)}'),
        fig=h.fig(N, 0, 'Fig 11.1')))

    mp5, ap5 = 70 - 60, 70 / 5
    near(mp5, 10); near(ap5, 14)
    cite('TP = ΣMP', 'AP = average of all MPs up to that level', 'If TP of 4 workers is 60 and of 5 workers is 70', '(a) 10, 14 (b) 14, 10 (c) 70, 14 (d) 10, 70. Ans (a)')
    C.append(card('c11-tp-sum', T[1],
        'How are <b>TP</b> and <b>AP</b> found from the MPs?',
        f'TP = ΣMP &nbsp;·&nbsp; AP = average of the MPs = {fr("ΣMP", "L")}',
        ex('If TP of 4 workers is 60 and of 5 workers is 70, MP of the 5th worker and AP of 5 workers are (a) 10, 14 (b) 14, 10 (c) 70, 14 (d) 10, 70.',
           [f'MP<sub>5</sub> = 70 − 60 = {mp5}', f'AP<sub>5</sub> = 70 ÷ 5 = {g(ap5)}'],
           f'(a) {mp5}, {g(ap5)}'),
        note=f'Kaveri Farms check: ΣMP up to 5 workers = {" + ".join(str(m) for m in MP[:5])} = {sum(MP[:5])} = TP<sub>5</sub>.'))

    # ---------------- Relationships ----------------
    cite('rises at an increasing rate', 'rises at a diminishing rate', 'is at its maximum', 'When MP is zero, TP is', '(c) maximum',
         'A: TP increases at a diminishing rate when MP falls but remains positive. R: TP is the sum of marginal products. Ans (a)')
    C.append(card('c11-tp-mp', T[2],
        'State the relationship between <b>TP and MP</b>.',
        '<table class="cmp"><tr><th>When MP is …</th><th>TP …</th></tr>'
        '<tr><td>rising</td><td>rises at an increasing rate</td></tr>'
        '<tr><td>falling but positive</td><td>rises at a diminishing rate</td></tr>'
        '<tr><td>zero</td><td>is <b>maximum</b></td></tr>'
        '<tr><td>negative</td><td>falls</td></tr></table>',
        ex('A: TP increases at a diminishing rate when MP falls but remains positive. R: TP is the sum of marginal products. ' + AR,
           ['Each new MP is added to TP; a smaller positive MP still adds something', 'So TP rises, but by less each time: R explains A'],
           '(a)')))

    cite('MP cuts AP from above at AP\'s maximum', 'MP can be zero or negative; AP is always positive', 'MP leads, AP follows, TP sums',
         'AP rises as long as', '(b) MP is greater than AP')
    C.append(card('c11-ap-mp', T[2],
        'State the relationship between <b>AP and MP</b>.',
        ul('MP &gt; AP → AP <b>rises</b>', 'MP = AP → <b>AP is maximum</b>', 'MP &lt; AP → AP <b>falls</b>',
           'MP cuts AP <b>from above</b> at AP\'s maximum; MP can be negative, AP never',
           'Both inverted-U; MP peaks <b>first</b>') +
        mn('"MP leads, AP follows, TP sums"'),
        ex('AP rises as long as (a) MP is rising (b) MP is greater than AP (c) MP is positive (d) TP is rising.',
           [f'Farm: MP of the 4th worker {MP[3]} &gt; AP of 3 workers {g(AP[2])} → AP rises to {g(AP[3])}',
            f'MP of the 6th worker {MP[5]} &lt; AP {g(AP[4])} → AP falls to {g(AP[5])}'],
           '(b) MP is greater than AP'),
        note='Like marks: a test score above your average raises the average.'))

    # ---------------- Law of variable proportions ----------------
    tail = [30, 48, 60, 66, 66, 63]
    mpt = [tail[i] - tail[i - 1] for i in range(1, 6)]
    for m, pr in zip(mpt, (18, 12, 6, 0, -3)): near(m, pr)
    cite('When more and more units of a variable factor are combined with a fixed factor', 'the marginal product of the variable factor first rises',
         'Rise · Slow · Fall', 'Meenakshi runs a small tailoring unit in Madurai with 3 sewing machines', '"people kept waiting for machines"',
         '(i) MP: 3rd = 48 − 30 = 18', '4th = 12; 5th = 6; 6th = 0', '7th = 63 − 66 = −3')
    near(24 - 10, 14); near(40 - 24, 16)
    cite('Its own Table 3.2 gives TP = 10, 24, 40, so the increases are 14 and 16')
    C.append(card('c11-lvp', T[3],
        'State the <b>law of variable proportions</b> and its assumptions.',
        '<div class="lt">When more and more units of a <b>variable factor</b> are combined with a <b>fixed factor</b>, the MP of the variable factor <b>first rises</b> and, after a point, <b>falls</b> (and may become negative).</div>' +
        ul('Only <b>one factor</b> varies; others fixed', '<b>Technology</b> unchanged', 'Units of the variable factor <b>equally efficient</b>',
           'Called "variable proportions" because the <b>factor ratio</b> changes') + mn('"Rise · Slow · Fall"'),
        ex('Meenakshi has 3 sewing machines. Tailors 2–7 give 30, 48, 60, 66, 66, 63 blouses ("people kept waiting for machines"). Find MP of the 3rd–7th tailors and the phase of the 7th.',
           [f'MP = {L(g(m) for m in mpt)}', 'The 7th tailor\'s MP is negative and TP falls',
            'Reason: over-crowding of the fixed factor (3 machines, 7 tailors)'],
           f'MP {L(g(m) for m in mpt)}; the 7th is in Phase III (negative returns)'),
        note=f'Book slip: the NCERT text says TP rises by 10 and 12; its Table 3.2 (10, 24, 40) gives {24 - 10} and {40 - 24}. Use the table.',
        fig=h.fig('ch11_cheat', 1, 'three phases')))

    cite('Better use of the fixed factor', 'indivisibility of the fixed factor', 'division of labour', 'The fixed factor becomes scarce relative to the variable factor',
         'imperfect substitutability', 'Over-crowding', 'poor coordination', 'Negative returns to a factor occur mainly because of', '(c) over-crowding of the fixed factor')
    C.append(card('c11-phases', T[3],
        'Describe the <b>three phases</b> of the law of variable proportions with their reasons.',
        ul('<b>I Increasing returns</b>: TP rises at an increasing rate, MP rises to its max (better use of the fixed factor, indivisibility, division of labour)',
           '<b>II Diminishing returns</b>: TP rises at a diminishing rate to its max, MP falls to 0 (fixed factor scarce, imperfect substitutes)',
           '<b>III Negative returns</b>: TP falls, MP &lt; 0 (<b>Over-crowding</b>, poor coordination)'),
        ex('Negative returns to a factor occur mainly because of (a) division of labour (b) better use of the fixed factor (c) over-crowding of the fixed factor (d) improved technology.',
           ['(a) and (b) explain Phase I', 'Too many workers on fixed land or machines get in each other\'s way'],
           '(c)'),
        note='Kaveri Farms: Phase I = workers 1–3 · Phase II = 4–8 · Phase III = from the 9th.'))

    cite('Never in Phase III', 'A: A rational producer never operates in Phase III of the law of variable proportions. R: AP is negative in Phase III. Ans (c)',
         'In Phase II of the law of variable proportions, MP is', '(c) falling but positive')
    C.append(card('c11-rational', T[3],
        'In which phase does a <b>rational producer</b> operate, and why?',
        ul('<b>Phase II</b> (diminishing returns)', '<b>Not Phase III</b>: an extra worker reduces output', '<b>Not stop in Phase I</b>: each extra worker still adds more than the one before',
           'Within Phase II she stops where the extra worker\'s output just covers his wage (MR = MC, Ch 12)'),
        ex('A: A rational producer never operates in Phase III. R: AP is negative in Phase III. ' + AR,
           ['A is true: MP is negative there', 'R is false: MP is negative, but AP stays positive'],
           '(c)')))

    # ---------------- Missing values: product ----------------
    apg = [8, 10, 11, 10.5, 9.6, 8.5]
    tpg = [a * (i + 1) for i, a in enumerate(apg)]
    mpg = [tpg[0]] + [tpg[i] - tpg[i - 1] for i in range(1, 6)]
    for v, pr in zip(tpg, (8, 20, 33, 42, 48, 51)): near(v, pr)
    for v, pr in zip(mpg, (8, 12, 13, 9, 6, 3)): near(v, pr)
    cite('Given AP of labour: 8, 10, 11, 10.5, 9.6, 8.5 for L = 1 to 6', 'Rule: TP = AP × L', 'then MP = difference')
    C.append(card('c11-ap2tp', T[4],
        'Given AP for each L, how do you find TP and MP?',
        ul('<b>TP = AP × L</b> for each row', '<b>MP</b> = difference between successive TPs (MP<sub>1</sub> = TP<sub>1</sub>)'),
        ex('AP of labour for L = 1 to 6: 8, 10, 11, 10.5, 9.6, 8.5. Find TP and MP.',
           [f'TP = AP × L: {L(g(t) for t in tpg)}', f'MP = differences: {L(g(m) for m in mpg)}',
            f'MP of the 4th unit ({g(mpg[3])}) &lt; AP ({g(apg[2])}), so AP falls from there'],
           f'TP {L(g(t) for t in tpg)} · MP {L(g(m) for m in mpg)}')))

    mpm = [6, 10, 8, 6, 0, -2]
    tpm = [sum(mpm[:i + 1]) for i in range(6)]
    apm = [tpm[i] / (i + 1) for i in range(6)]
    for v, pr in zip(tpm, (6, 16, 24, 30, 30, 28)): near(v, pr)
    for v, pr in zip(apm, (6, 8, 8, 7.5, 6, 4.67)): near(v, pr)
    cite('Given MP of labour: 6, 10, 8, 6, 0, −2 for L = 1 to 6', 'Phase I: L = 1–2 · Phase II: L = 3–5 · Phase III: L = 6', 'MP (8) = AP (8) at L = 3, where AP is maximum')
    C.append(card('c11-mp2tp', T[4],
        'Given MP for each L, how do you find TP, AP and the phases?',
        ul('<b>TP</b> = running total of MP', '<b>AP</b> = TP ÷ L', '<b>Phases</b>: MP rising → I · MP falling, ≥ 0 → II · MP &lt; 0 → III'),
        ex('MP of labour for L = 1 to 6: 6, 10, 8, 6, 0, −2. Find TP and AP and name the phases.',
           [f'TP = {L(g(t) for t in tpm)}', f'AP = {L(r2(a) for a in apm)}', 'MP rises to L = 2, falls to 0 at L = 5, negative at L = 6'],
           f'TP {L(g(t) for t in tpm)} · AP {L(r2(a) for a in apm)} · Phase I L 1–2, II L 3–5, III L 6'),
        note=f'MP = AP = {g(apm[2])} at L = 3, where AP is maximum.'))

    # ---------------- Cost concepts ----------------
    TFC = 400
    tvc = lambda q: 300 * q - 70 * q ** 2 + 10 * q ** 3
    Q = range(0, 9)
    TVC = [tvc(q) for q in Q]
    for v, pr in zip(TVC, (0, 240, 400, 540, 720, 1000, 1440, 2100, 3040)): near(v, pr)
    TC = [TFC + v for v in TVC]
    AFC = {q: TFC / q for q in Q if q}; AVC = {q: TVC[q] / q for q in Q if q}; ACo = {q: TC[q] / q for q in Q if q}
    MC = {q: TC[q] - TC[q - 1] for q in Q if q}
    for q, (a, b, c, m) in {3: (133.33, 180, 313.33, 140), 5: (80, 200, 280, 280), 6: (66.67, 240, 306.67, 440), 8: (50, 380, 430, 940)}.items():
        near(AFC[q], a); near(AVC[q], b); near(ACo[q], c); near(MC[q], m)
    for q in AFC: near(AFC[q] + AVC[q], ACo[q])
    near(sum(MC[q] for q in range(1, 6)), TVC[5])

    rent, intr, per, out = 6000, 4000, 30, 500
    tfc_r = rent + intr; tvc_r = per * out; tc_r = tfc_r + tvc_r
    near(tfc_r, 10000); near(tvc_r, 15000); near(tc_r, 25000); near(tfc_r / out, 20); near(tc_r / out, 50)
    cite('does not change with output and is paid even at zero output', 'supplementary or overhead cost', 'prime or direct cost',
         'Rahul\'s bakery pays ₹6,000 a month as shop rent and ₹4,000 as interest on a loan', '₹30 per kg of cake',
         'TVC = 30 × 500 = ₹15,000; TC = ₹25,000', 'AFC = 10,000 ÷ 500 = ₹20', 'AC = ₹50 (= 20 + 30',
         'Which cost is incurred even when output is zero?', '(c) TFC')
    C.append(card('c11-fixvar', T[5],
        'Distinguish <b>total fixed cost</b> and <b>total variable cost</b>, with examples.',
        ul('<b>TFC</b>: cost of fixed inputs; does not change with output; paid even at zero output (rent, interest, permanent salaries, insurance). Also overhead / supplementary cost',
           '<b>TVC</b>: cost of variable inputs; changes with output; zero at zero output (raw material, daily wages, power, fuel). Also prime / direct cost'),
        ex('Rahul\'s bakery: rent ₹6,000 and loan interest ₹4,000 a month; flour, sugar, gas and daily wages ₹30 per kg. Find TC, AFC, AVC and AC for 500 kg.',
           [f'TFC = 6,000 + 4,000 = {rs(tfc_r, 0)} · TVC = 30 × 500 = {rs(tvc_r, 0)}', f'TC = {rs(tc_r, 0)}',
            f'AFC = {num(tfc_r, 0)} ÷ 500 = ₹{g(tfc_r / out)} · AVC = ₹{per} · AC = ₹{g(tc_r / out)} (= 20 + 30 ✓)'],
           f'TC {rs(tc_r, 0)}, AFC ₹{g(tfc_r / out)}, AVC ₹{per}, AC ₹{g(tc_r / out)}')))

    near(110 - 90, 20); near(200 / 8, 25); near(round(95 / 9, 2), 10.56)
    cite('TC = TFC + TVC', 'AC = TC ÷ q = AFC + AVC', 'MC = ΔTC ÷ Δq = ΔTVC ÷ Δq = TC n − TC n−1', 'TVC = ΣMC',
         'If TC of 3 units is ₹90 and of 4 units is ₹110, MC of the 4th unit is', '(a) ₹20 (b) ₹27.5 (c) ₹110 (d) ₹30. Ans (a)',
         'Table 3.3 prints SAC at 9 units as 10.55; 95 ÷ 9 = 10.555…, which rounds to 10.56')
    C.append(card('c11-costformula', T[5],
        'Write the <b>short-run cost formulae</b>: TC, AFC, AVC, AC, MC.',
        f'TC = TFC + TVC &nbsp;·&nbsp; AFC = {fr("TFC", "q")} &nbsp;·&nbsp; AVC = {fr("TVC", "q")} &nbsp;·&nbsp; AC = {fr("TC", "q")} = AFC + AVC'
        f'<br>MC = {fr("ΔTC", "Δq")} = {fr("ΔTVC", "Δq")} = TC<sub>n</sub> − TC<sub>n−1</sub> &nbsp;·&nbsp; TVC = ΣMC',
        ex('If TC of 3 units is ₹90 and of 4 units is ₹110, MC of the 4th unit is (a) ₹20 (b) ₹27.5 (c) ₹110 (d) ₹30.',
           ['MC<sub>4</sub> = TC<sub>4</sub> − TC<sub>3</sub>', f'= 110 − 90 = ₹{110 - 90}'],
           f'(a) ₹{110 - 90}'),
        note=f'MC from TC = MC from TVC, because TFC does not change. Book slip: NCERT Table 3.3 prints SAC at 9 units as 10.55; 95 ÷ 9 = {g(round(95 / 9, 2), 2)}.'))

    rows = ''.join(f'<tr><td>{q}</td><td>{num(TVC[q], 0)}</td><td>{num(TC[q], 0)}</td><td>{r2(AFC[q])}</td><td>{r2(AVC[q])}</td><td>{r2(ACo[q])}</td><td>{num(MC[q], 0)}</td></tr>' for q in range(1, 7))
    cite('Ponni Notebooks, Sivakasi, rents a shed and a ruling machine for ₹400 a day', '₹0, 240, 400, 540, 720, 1,000, 1,440, 2,100, 3,040',
         'MC is lowest at the 3rd carton (₹140); AVC is lowest (₹180) at 3–4 cartons; AC is lowest (₹280) at 4–5 cartons')
    C.append(card('c11-costtable', T[5],
        'Complete a short-run cost schedule (TFC ₹400): what are the four checks?',
        f'<table class="cmp"><tr><th>q</th><th>TVC</th><th>TC</th><th>AFC</th><th>AVC</th><th>AC</th><th>MC</th></tr>{rows}</table>' +
        ul('AC = AFC + AVC', 'MC from TC = MC from TVC', 'ΣMC = TVC', 'AFC × q = TFC'),
        ex('Ponni Notebooks: TFC ₹400; TVC for 0–5 cartons = ₹0, 240, 400, 540, 720, 1,000. Find TC, AFC, AVC, AC and MC at q = 3, and check.',
           [f'TC<sub>3</sub> = 400 + 540 = {num(TC[3], 0)}', f'AFC = 400/3 = {r2(AFC[3])} · AVC = 540/3 = {r2(AVC[3])} · AC = 940/3 = {r2(ACo[3])}',
            f'MC<sub>3</sub> = 940 − 800 = {MC[3]} · check {r2(AFC[3])} + {r2(AVC[3])} = {r2(ACo[3])} ✓'],
           f'TC {num(TC[3], 0)}, AFC {r2(AFC[3])}, AVC {r2(AVC[3])}, AC {r2(ACo[3])}, MC {MC[3]}'),
        note=f'Minimum MC ₹{min(MC.values())} (q 3) · min AVC ₹{g(min(AVC.values()))} (q 3–4) · min AC ₹{g(min(ACo.values()))} (q 4–5).'))

    # ---------------- Shapes ----------------
    cite('TFC — a horizontal straight line', 'an inverse-S shape', 'TC — starts from the TFC level (not from the origin)',
         'TC = ₹500 at q = 0. What is TFC at q = 50?', '₹500 — TFC does not change with output')
    C.append(card('c11-total-shapes', T[6],
        'Describe the shapes of <b>TFC</b>, <b>TVC</b> and <b>TC</b>.',
        ul('<b>TFC</b>: horizontal line from the cost axis (does not change with output)',
           '<b>TVC</b>: starts at the <b>origin</b>; rises at a diminishing then an increasing rate (inverse-S)',
           '<b>TC</b>: starts at the <b>TFC level</b>; same shape as TVC and <b>parallel</b> to it (gap = TFC)'),
        ex('TC = ₹500 at q = 0. What is TFC at q = 50?',
           ['At zero output TVC = 0, so TC = TFC = ₹500', 'TFC does not change with output'],
           '₹500'),
        fig=h.fig(N, 1, 'Fig 11.2')))

    cite('a rectangular hyperbola (AFC × q = TFC, a constant)', 'The AFC curve is', '(c) a rectangular hyperbola',
         'A: The AFC curve never touches the X-axis. R: TFC remains positive and constant at all levels of output. Ans (a)')
    C.append(card('c11-afc', T[6],
        'Why is the <b>AFC curve</b> a rectangular hyperbola?',
        ul('TFC is <b>constant</b>, so AFC × q = TFC at every output', 'AFC <b>falls continuously</b> as the same TFC is spread over more units',
           'It never touches either axis: a <b>rectangular hyperbola</b>', 'AFC is <b>not</b> U-shaped; MC never cuts it'),
        ex('A: The AFC curve never touches the X-axis. R: TFC remains positive and constant at all levels of output. ' + AR,
           [f'Ponni: AFC = 400, 200, {r2(AFC[3])}, 100 … ; AFC × q = 400 always', 'A positive constant divided by q never reaches 0: R explains A'],
           '(a)'),
        fig=h.fig(N, 2, 'Fig 11.3')))

    near(AVC[5] - AVC[4], 20); near(AFC[5] - AFC[4], -20); near(ACo[4], ACo[5])
    cite('MC = wage ÷ MP', 'AVC = wage ÷ AP', 'from q = 4 to 5 the rise in AVC, +20, just equals the fall in AFC, −20, so AC stays at its minimum of 280')
    C.append(card('c11-ushape', T[6],
        'Why are <b>MC</b>, <b>AVC</b> and <b>AC</b> U-shaped?',
        ul('<b>MC</b> (= wage ÷ MP) and <b>AVC</b> (= wage ÷ AP): the <b>law of variable proportions</b>: they fall while MP/AP rise and rise once MP/AP fall',
           '<b>AC = AFC + AVC</b>: (1) both fall → AC falls; (2) AVC rises but the fall in AFC is bigger → AC still falls; (3) the rise in AVC outweighs the fall in AFC → AC rises'),
        ex('Ponni Notebooks: from q = 4 to q = 5, what happens to AFC, AVC and AC?',
           [f'AFC {g(AFC[4])} → {g(AFC[5])} ({g(AFC[5] - AFC[4])})', f'AVC {g(AVC[4])} → {g(AVC[5])} (+{g(AVC[5] - AVC[4])})',
            f'Changes cancel: AC {g(ACo[4])} → {g(ACo[5])}'],
           f'AC stays at its minimum, ₹{g(ACo[5])}'),
        fig=h.fig(N, 3, 'Fig 11.4')))

    gap1, gap8 = ACo[1] - AVC[1], ACo[8] - AVC[8]
    near(gap1, 400); near(gap8, 50)
    cite('AC and AVC come closer but never meet', '640 − 240 = 400 at q = 1; 430 − 380 = 50 at q = 8',
         'The vertical distance between AC and AVC equals', '(b) AFC')
    C.append(card('c11-gap', T[6],
        'Why do <b>AC and AVC</b> never meet, and why is minimum AC to the <b>right</b> of minimum AVC?',
        ul('Gap AC − AVC = <b>AFC</b>, which falls but never becomes zero → the curves come closer but never meet',
           'After AVC starts rising, the falling AFC still pulls AC down for a while → min AC lies to the right of min AVC'),
        ex('The vertical distance between AC and AVC equals (a) MC (b) AFC (c) TFC (d) TVC.',
           [f'Ponni: q = 1: {num(ACo[1], 0)} − {num(AVC[1], 0)} = {g(gap1)} = AFC<sub>1</sub>', f'q = 8: {g(ACo[8])} − {g(AVC[8])} = {g(gap8)} = AFC<sub>8</sub>'],
           '(b) AFC'),
        note='TFC = (AC − AVC) × q at any output.'))

    # ---------------- MC and averages ----------------
    cite('Below pulls down, above pulls up, equal = bottom', 'q = 3: MC 140 < AC 400 → AC falls to 313.33', 'q = 5: MC 280 = AC 280',
         'q = 6: MC 440 > AC 280 → AC rises to 306.67', 'MC cuts AVC and AC from below at their minimum points',
         'MC cuts AC', '(c) from below at the minimum of AC')
    C.append(card('c11-mc-ac', T[7],
        'State the relationship between <b>MC and AC</b> (and AVC).',
        ul('MC &lt; AC → AC <b>falls</b>', 'MC = AC → AC is <b>minimum</b>', 'MC &gt; AC → AC <b>rises</b>',
           'MC cuts AVC and AC <b>from below</b> at their minimum points (same rules for AVC)') +
        mn('"Below pulls down, above pulls up, equal = bottom"'),
        ex('Ponni: MC and AC at q = 3, 5 and 6. What happens to AC each time?',
           [f'q = 3: MC {MC[3]} &lt; previous AC {g(ACo[2])} → AC falls to {r2(ACo[3])}', f'q = 5: MC {MC[5]} = AC {g(ACo[5])} → minimum',
            f'q = 6: MC {MC[6]} &gt; AC {g(ACo[5])} → AC rises to {r2(ACo[6])}'],
           'Falls · minimum · rises')))

    cite('MC = slope of TC (and of TVC) at each output', 'TVC = sum of MCs = area under the MC curve', 'MC and AVC are equal for the first unit (240 = 240)',
         'MC reaches its minimum first', 'then AVC, then AC', 'Which reaches its minimum first: MC, AVC or AC?', 'MC, then AVC, then AC.')
    C.append(card('c11-mc-more', T[7],
        'Name four more links between <b>MC</b> and the other costs.',
        ul('<b>MC = slope</b> of TC (and of TVC)', '<b>TVC = ΣMC</b> = area under the MC curve', '<b>MC = AVC</b> for the first unit',
           'Minimum order: <b>MC → AVC → AC</b>'),
        ex('Ponni: which reaches its minimum first, MC, AVC or AC? Give the outputs.',
           [f'MC lowest ₹{min(MC.values())} at q = 3', f'AVC lowest ₹{g(min(AVC.values()))} at q = 3–4', f'AC lowest ₹{g(min(ACo.values()))} at q = 4–5'],
           'MC, then AVC, then AC'),
        note=f'First unit: MC<sub>1</sub> = {MC[1]} = AVC<sub>1</sub>, so the two curves start from the same point.'))

    cite('As the Hosur two-wheeler plant increased output from 1,000 to 2,000 units a day', 'AC falls as long as MC is below AC, whether MC itself is falling or rising',
         'The range lies between the minimum of MC and the minimum of AC', 'A: AC can fall even when MC is rising. R: AC falls whenever MC is less than AC. Ans (a)')
    C.append(card('c11-mc-case', T[7],
        'Can <b>AC fall while MC is rising</b>? Where does this happen?',
        ul('<b>Yes</b>: AC falls whenever MC is <b>below</b> AC, whether MC is falling or rising',
           'Range: from the <b>minimum of MC</b> to the <b>minimum of AC</b>'),
        ex('A: AC can fall even when MC is rising. R: AC falls whenever MC is less than AC. ' + AR,
           [f'Ponni q = 3 → 4: MC {MC[3]} → {MC[4]} (rising), AC {r2(ACo[3])} → {g(ACo[4])} (falling)', 'Because MC is still below AC: R explains A'],
           '(a)'),
        note='Hosur plant case: average cost fell from 1,000 to 2,000 units though the cost of each extra vehicle was rising.'))

    # ---------------- Missing values: costs ----------------
    tca = [120, 180, 220, 250, 300, 380]
    tfa = tca[0]; tva = [t - tfa for t in tca]
    ava = [tva[q] / q for q in range(1, 6)]; aca = [tca[q] / q for q in range(1, 6)]; mca = [tca[q] - tca[q - 1] for q in range(1, 6)]
    for v, pr in zip(tva[1:], (60, 100, 130, 180, 260)): near(v, pr)
    for v, pr in zip(ava, (60, 50, 43.33, 45, 52)): near(v, pr)
    for v, pr in zip(aca, (180, 110, 83.33, 75, 76)): near(v, pr)
    for v, pr in zip(mca, (60, 40, 30, 50, 80)): near(v, pr)
    cite('Step 1 — find TFC first', 'q = 0, 1, 2, 3, 4, 5 → TC = ₹120, 180, 220, 250, 300, 380', 'AC is lowest (₹75) at 4 units')
    C.append(card('c11-miss-tc', T[8],
        'Missing values in a cost table: what is the <b>four-step method</b>?',
        ul('<b>Find TFC</b> first: TC at q = 0, or AFC × q, or (AC − AVC) × q',
           '<b>Fill TC or TVC</b> in every row: TVC = AVC × q, TC = AC × q, TC<sub>n</sub> = TC<sub>n−1</sub> + MC<sub>n</sub>',
           '<b>Divide</b> by q for averages; <b>subtract</b> successive TCs for MC', '<b>Check</b> AC = AFC + AVC'),
        ex('TC for q = 0–5: ₹120, 180, 220, 250, 300, 380. Find TVC, AVC, AC and MC.',
           [f'TFC = TC at 0 = ₹{tfa}; TVC = {L(g(v) for v in tva[1:])}', f'AVC = {L(r2(v) for v in ava)} · AC = {L(r2(v) for v in aca)}',
            f'MC = {L(g(v) for v in mca)}'],
           f'AC lowest ₹{g(min(aca))} at 4 units; MC<sub>5</sub> {mca[4]} &gt; AC → AC rises to {g(aca[4])}')))

    mcb = [30, 20, 25, 35, 50]; tfb = 50
    tvb = [sum(mcb[:i + 1]) for i in range(5)]; avb = [tvb[i] / (i + 1) for i in range(5)]; acb = [(tfb + tvb[i]) / (i + 1) for i in range(5)]
    for v, pr in zip(tvb, (30, 50, 75, 110, 160)): near(v, pr)
    for v, pr in zip(avb, (30, 25, 25, 27.5, 32)): near(v, pr)
    for v, pr in zip(acb, (80, 50, 41.67, 40, 42)): near(v, pr)
    cite('TFC = ₹50; MC of units 1 to 5 = ₹30, 20, 25, 35, 50', 'AVC is minimum (₹25) at 2–3 units, where MC = AVC = 25; AC is minimum (₹40) at 4 units')
    C.append(card('c11-miss-mc', T[8],
        'Given <b>MC and TFC</b>, how do you build TVC, TC, AVC and AC?',
        f'TVC = ΣMC (running total) &nbsp;·&nbsp; TC = TFC + TVC &nbsp;·&nbsp; AVC = {fr("TVC", "q")} &nbsp;·&nbsp; AC = {fr("TC", "q")}',
        ex('TFC = ₹50; MC of units 1–5 = ₹30, 20, 25, 35, 50. Find TVC, AVC and AC.',
           [f'TVC = {L(g(v) for v in tvb)}', f'AVC = {L(r2(v) for v in avb)}', f'AC = (50 + TVC) ÷ q = {L(r2(v) for v in acb)}'],
           f'Min AVC ₹{g(min(avb))} at 2–3 units (MC = AVC); min AC ₹{g(min(acb))} at 4 units')))

    tfc_c = 30 * 2
    tcc = [None, 100, 100 + 30, tfc_c + 30 * 3, 45 * 4, 45 * 4 + 50]
    for v, pr in zip(tcc[1:], (100, 130, 150, 180, 230)): near(v, pr)
    tvcc = [t - tfc_c for t in tcc[1:]]; acc_ = [tcc[q] / q for q in range(1, 6)]; mcc = [tcc[1] - tfc_c] + [tcc[q] - tcc[q - 1] for q in range(2, 6)]
    for v, pr in zip(tvcc, (40, 70, 90, 120, 170)): near(v, pr)
    for v, pr in zip(acc_, (100, 65, 50, 45, 46)): near(v, pr)
    for v, pr in zip(mcc, (40, 30, 20, 30, 50)): near(v, pr)
    cite('q = 1: TC ₹100 · q = 2: AFC ₹30, MC ₹30 · q = 3: AVC ₹30 · q = 4: AC ₹45 · q = 5: MC ₹50', 'TFC = AFC × q = 30 × 2 = ₹60')
    C.append(card('c11-miss-mixed', T[8],
        'A cost table gives a <b>different item in each row</b>. How do you get TC in each row?',
        ul('<b>TFC</b> from any AFC: TFC = AFC × q', 'Given <b>MC</b>: TC<sub>n</sub> = TC<sub>n−1</sub> + MC<sub>n</sub>',
           'Given <b>AVC</b>: TC = TFC + AVC × q', 'Given <b>AC</b>: TC = AC × q'),
        ex('q = 1: TC ₹100 · q = 2: AFC ₹30, MC ₹30 · q = 3: AVC ₹30 · q = 4: AC ₹45 · q = 5: MC ₹50. Find TC for every q.',
           [f'TFC = 30 × 2 = ₹{tfc_c}', f'TC: 100 · 100 + 30 = {tcc[2]} · 60 + 30 × 3 = {tcc[3]} · 45 × 4 = {tcc[4]} · 180 + 50 = {tcc[5]}',
            f'TVC {L(g(v) for v in tvcc)} · AC {L(g(v) for v in acc_)} · MC {L(g(v) for v in mcc)}'],
           f'TC {L(str(t) for t in tcc[1:])}'),
        note='Check: q = 4, AFC 15 + AVC 30 = 45 = AC ✓.'))

    q1 = (25 * 4, 25 * 4 / 10); q2 = ((45 - 38) * 10, 45 * 10); q3 = (500 - 380, (500 - 380) / 12)
    near(q1[0], 100); near(q1[1], 10); near(q2[0], 70); near(q2[1], 450); near(q3[1], 10)
    cite('(i) AFC at 4 units is ₹25. Find TFC and AFC at 10 units', '(i) TFC = 25 × 4 = ₹100', 'AFC 10 = 100 ÷ 10 = ₹10', '(ii) AFC = 45 − 38 = 7, so TFC = 7 × 10 = ₹70', 'TC = 45 × 10 = ₹450',
         '(iii) TFC = 500 − 380 = 120; AFC 12 = 120 ÷ 12 = ₹10')
    C.append(card('c11-miss-quick', T[8],
        'Quick ones: three ways to get <b>TFC</b>, then AFC at another output.',
        f'TFC = AFC × q &nbsp;·&nbsp; TFC = (AC − AVC) × q &nbsp;·&nbsp; TFC = TC − TVC &nbsp;→&nbsp; AFC<sub>new</sub> = {fr("TFC", "new q")}',
        ex('(i) AFC at 4 units is ₹25: TFC and AFC at 10 units? (ii) At 10 units AC = ₹45, AVC = ₹38: TFC and TC? (iii) TC of 6 units ₹500, TVC ₹380: AFC at 12 units?',
           [f'(i) TFC = 25 × 4 = ₹{g(q1[0])}; AFC<sub>10</sub> = ₹{g(q1[1])}', f'(ii) AFC = 45 − 38 = 7 → TFC = ₹{g(q2[0])}; TC = 45 × 10 = ₹{g(q2[1])}',
            f'(iii) TFC = 500 − 380 = {g(q3[0])}; AFC<sub>12</sub> = ₹{g(q3[1])}'],
           f'(i) ₹{g(q1[0])}, ₹{g(q1[1])} · (ii) ₹{g(q2[0])}, ₹{g(q2[1])} · (iii) ₹{g(q3[1])}')))

    # ---------------- Returns to scale, long run ----------------
    cite('Not in 2026-27 syllabus', 'more than doubles', 'exactly doubles', 'less than doubles', 'CRS if α + β = 1, IRS if > 1, DRS if < 1',
         '(1, 1) → 10, (2, 2) → 20, (4, 4) → 40 — CRS', 'Factor ratio', 'Changes', 'Stays the same')
    C.append(card('c11-rts', T[9],
        '<b>Returns to scale</b> (read once): IRS, CRS, DRS. How do they differ from returns to a factor?',
        ul('All inputs × t → output <b>&gt; t times</b> (IRS), <b>= t times</b> (CRS), <b>&lt; t times</b> (DRS)',
           'Cobb–Douglas q = L<sup>α</sup>K<sup>β</sup>: α + β = 1 CRS, &gt; 1 IRS, &lt; 1 DRS',
           'Returns to a factor: short run, one input varies, factor ratio <b>changes</b>; returns to scale: long run, all inputs together, ratio <b>stays the same</b>'),
        ex('Brick kiln q = 10√(LK) (α + β = 1). Find q at (1, 1), (2, 2) and (4, 4). Which returns to scale?',
           [f'(1, 1) → {kiln[(1, 1)]} · (2, 2) → {kiln[(2, 2)]} · (4, 4) → {kiln[(4, 4)]}', 'Inputs doubled → output exactly doubled'],
           'Constant returns to scale'),
        note='Not in the 2026-27 syllabus: read once.'))

    cite('all combinations of two inputs that give the same maximum output', 'In the long run every input is variable, so there is no fixed cost',
         'LRAC is U-shaped because of returns to scale', 'cuts LRAC from below at its minimum')
    C.append(card('c11-lrac', T[9],
        'Long-run costs and the isoquant (read once).',
        ul('<b>No fixed cost</b> in the long run: TC = TVC', '<b>LRAC U-shaped</b> because of returns to scale: IRS → falls · CRS → flat bottom · DRS → rises',
           '<b>LRMC</b> cuts LRAC from below at its minimum', '<b>Isoquant</b>: all input combinations giving the same output (like an IC for a producer)'),
        ex('In the brick-kiln table, name three input combinations on the isoquant q = 20.',
           [f'q(1, 4) = {kiln[(1, 4)]} · q(2, 2) = {kiln[(2, 2)]} · q(4, 1) = {kiln[(4, 1)]}', 'Same output → same isoquant'],
           '(1L, 4K), (2L, 2K), (4L, 1K)'),
        fig=h.fig(N, 4, 'Fig 11.5')))

    # ---------------- 🪤 trap cards ----------------
    cite('"TP falls when MP falls" — wrong', 'TP falls only when MP is negative')
    C.append(trap('t11-tpfall', T[2],
        work('Kaveri Farms: MP of workers 3, 4, 5 = 15, 13, 10. What happens to TP?',
             ['MP is falling', 'When MP falls, TP falls', 'Answer: TP falls from the 4th worker']),
        'TP falls only when MP is negative; a falling but positive MP still adds to TP.',
        f'TP rises at a diminishing rate: {TP[3]} → {TP[4]} → {TP[5]}. It falls only from the 9th worker (MP = {MP[8]}).'))

    cite('"MP cuts AP at the maximum of MP" — wrong; it cuts at the maximum of AP')
    C.append(trap('t11-mpcut', T[2],
        work('Kaveri Farms: where does MP cut AP?',
             [f'MP is highest ({max(MP)}) at the 3rd worker', 'MP cuts AP where MP is maximum', 'Answer: at the 3rd worker']),
        'MP cuts AP at the maximum of AP, not of MP.',
        f'At the 3rd worker MP {MP[2]} &gt; AP {g(AP[2])}, so AP is still rising. MP = AP = {g(AP[4])} at the 5th worker, the <b>maximum of AP</b> (MP cuts it from above).'))

    cite('"When MC falls, AC falls; when MC rises, AC rises" — wrong')
    C.append(trap('t11-mcac', T[7],
        work(f'Ponni: from q = 3 to q = 4, MC rises from ₹{MC[3]} to ₹{MC[4]}. What happens to AC?',
             ['MC is rising', 'Rising MC pulls AC up', 'Answer: AC rises']),
        'What matters is whether MC is below or above AC, not whether MC is rising.',
        f'MC {MC[4]} &lt; AC {r2(ACo[3])}, so AC <b>falls</b> to {g(ACo[4])}.'))

    wrong_avc = tca[3] / 3
    h.cite('ch11_cheat', 'TC does not start at origin')
    C.append(trap('t11-tfc', T[8],
        work('TC for q = 0–3: ₹120, 180, 220, 250. Find AVC at q = 3.',
             [f'AVC = TC ÷ q = 250 ÷ 3 = {r2(wrong_avc)}']),
        'TC includes TFC (₹120, the cost at zero output). AVC uses TVC = TC − TFC; TC ÷ q is AC.',
        f'TVC<sub>3</sub> = 250 − 120 = 130 → AVC = 130 ÷ 3 = <b>{r2(ava[2])}</b> (and AC = {r2(aca[2])}).'))

    cite('MC cuts AC at the minimum of AC', 'not at the minimum of MC')
    C.append(trap('t11-mcmin', T[7],
        work('Ponni: at which output does MC cut AC?',
             [f'MC is lowest (₹{min(MC.values())}) at q = 3', 'MC cuts AC at the minimum of MC', 'Answer: q = 3']),
        'MC cuts AC from below at the minimum of AC, not at the minimum of MC.',
        f'At q = 5, MC = AC = ₹{g(ACo[5])}, the <b>minimum of AC</b>. At q = 3 MC ({MC[3]}) is still far below AC ({r2(ACo[3])}).'))

    return C
