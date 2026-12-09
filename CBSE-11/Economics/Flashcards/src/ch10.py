"""Ch 10 Theory of Consumer Behaviour: revision cards. Every number (TU/MU schedules, MU equilibria, budget lines, MRS,
the IC equilibrium, market demand, elasticities by the percentage, total-expenditure and point methods) is computed here and
tied to what the verified Notes (Economics/src/frag/ch10_detail.html) print with h.near(...); facts and MCQ/A–R answers are tied
with h.cite(...). Sample questions are the Notes' own examples, MCQs, A–R items, cases and practice; trap cards come from the
Notes' 🪤 boxes."""

CH = 10
TITLE = 'Theory of Consumer Behaviour'
UNIT = '5'
TOPICS = [
    ('Utility, TU and MU', '10-2-utility-total-utility-and-marginal-utility'),
    ('Equilibrium: MU analysis', '10-3-consumer-s-equilibrium-marginal-utility-ana'),
    ('Budget set and budget line', '10-4-ordinal-approach-1-the-consumer-s-budget'),
    ('Preferences, ICs and MRS', '10-5-ordinal-approach-2-preferences-and-indiffer'),
    ('Equilibrium: IC analysis', '10-6-consumer-s-equilibrium-indifference-curve-a'),
    ('Demand and the law of demand', '10-7-demand-demand-function-and-the-law-of-deman'),
    ('Market demand and related goods', '10-8-market-demand'),
    ('Movement vs shift of demand', '10-10-movement-along-vs-shift-of-the-demand-curv'),
    ('Elasticity: percentage method', 'a-percentage-proportionate-method'),
    ('Degrees, TE method and factors', 'b-degrees-of-price-elasticity'),
]

GAPS = {
    'c10-tumu': 'TU<sub>n−1</sub>',
    'c10-eq2': '= MU<sub>m</sub>',
    'c10-bline': '<b>−P<sub>x</sub>/P<sub>y</sub></b>',
    'c10-mrs': '|ΔY ÷ ΔX|',
    'c10-iceq': 'MRS<sub>xy</sub> = P<sub>x</sub>/P<sub>y</sub>',
    'c10-ed': '(ΔQ/ΔP) × (P/Q)',
    'c10-te': '<b>opposite</b>',
    'c10-factors': '<b>Postponement</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def sb(a, b):
    return f'{a}<sub>{b}</sub>'


def cards(h):
    card, ex, trap, work, near, g, fr, rs, num = h.card, h.ex, h.trap, h.work, h.near, h.g, h.fr, h.rs, h.num
    N = 'ch10_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []
    MUx, MUy, MUm, Px, Py = sb('MU', 'x'), sb('MU', 'y'), sb('MU', 'm'), sb('P', 'x'), sb('P', 'y')
    MRS = sb('MRS', 'xy')
    ed = sb('e', 'd')

    def pct(new, old):
        return (new - old) / old * 100

    # ---------------- Utility, TU and MU ----------------
    cite('Utility is the want-satisfying capacity of a commodity', 'it is subjective', 'it changes with place', 'it changes with time',
         'it is not the same as usefulness or morality', 'a woollen sweater gives more utility in Shimla than in Chennai',
         'Cardinal approach (Marshall)', 'Ordinal approach (Hicks and Allen)', 'Utility can only be ranked')
    C.append(card('c10-utility', T[0],
        'What is <b>utility</b>? State its features, and distinguish the <b>cardinal</b> and <b>ordinal</b> approaches.',
        '<div class="lt"><b>Utility</b> = the want-satisfying capacity of a commodity.</div>' +
        ul('<b>Subjective</b>: a cricket bat means much to a player, little to others',
           'Changes with <b>place</b> and <b>time</b> (a sweater in Shimla, an umbrella in the monsoon)',
           'Not the same as <b>usefulness</b> or morality',
           '<b>Cardinal</b> (Marshall): measured in utils; TU, MU · <b>Ordinal</b> (Hicks and Allen): only ranked; budget line and ICs'),
        ex('A woollen sweater gives more utility in Shimla than in Chennai. Which feature of utility does this show?',
           ['The good and the person are the same', 'Only the location differs'],
           'Utility changes with place')))

    TU = [20, 36, 48, 56, 60, 60, 56]
    MU = [TU[0]] + [TU[i] - TU[i - 1] for i in range(1, 7)]
    for m, pr in zip(MU, (20, 16, 12, 8, 4, 0, -4)): near(m, pr)
    near(sum(MU[:4]), 56); near(max(TU), 60)
    assert MU[5] == 0 and TU[5] == max(TU)
    cite('TU n = MU 1 + MU 2 + … + MU n = ΣMU', 'MU n = TU n − TU n−1', 'MU = ΔTU ÷ ΔQ', 'Kavin drinks glasses of sugarcane juice',
         'TU is maximum (60) at the 6th glass, where MU = 0')
    C.append(card('c10-tumu', T[0],
        'Formulae: <b>marginal utility</b> from total utility, and total utility from marginal utilities.',
        f'{sb("MU", "n")} = {sb("TU", "n")} − TU<sub>n−1</sub> &nbsp;(= ΔTU ÷ ΔQ) &nbsp;·&nbsp; {sb("TU", "n")} = {sb("MU", "1")} + {sb("MU", "2")} + … + {sb("MU", "n")} = ΣMU'
        '<div class="lt" style="margin-top:6px">MU falls → TU rises at a falling rate · MU = 0 → TU <b>maximum</b> · MU &lt; 0 → TU falls.</div>',
        ex('Kavin\'s TU from glasses of sugarcane juice: 20, 36, 48, 56, 60, 60, 56 utils. Find MU and say where TU is maximum.',
           [f'MU = {", ".join(g(m) for m in MU)}',
            f'Check: ΣMU for 4 glasses = {" + ".join(str(m) for m in MU[:4])} = {sum(MU[:4])} = {sb("TU", "4")}',
            f'MU = 0 at the 6th glass, where TU = {max(TU)} (the maximum); the 7th glass has MU = {g(MU[6])}'],
           f'MU {", ".join(g(m) for m in MU)} · TU max = {max(TU)} at the 6th glass'),
        note='MU is plotted against the unit number (1st, 2nd …), so MU₁ = TU₁ and TU starts from the origin.'.replace('₁', '<sub>1</sub>'),
        fig=h.fig(N, 0, 'Fig 10.1')))

    tu3, tu4 = 42, 48
    near(tu4 - tu3, 6)
    cite('As a consumer consumes more and more units of a commodity, the marginal utility from each additional unit goes on falling',
         'units are of standard size', 'consumption is continuous', 'tastes, income and the prices of other goods do not change',
         'MU falls, TU climbs; MU zero, TU tops; MU negative, TU drops',
         'TU of 3 units is 42 and of 4 units is 48. MU of the 4th unit is', '(a) 6 (b) 12 (c) 48 (d) 90. Ans (a)')
    C.append(card('c10-dmu', T[0],
        'State the <b>law of diminishing marginal utility</b> and its assumptions.',
        '<div class="lt">As a consumer consumes more and more units of a commodity, the <b>MU from each additional unit falls</b>, consumption of other commodities remaining constant.</div>' +
        ul('<b>Standard units</b> (full glasses, not sips)', '<b>Continuous</b> consumption (no long gap)',
           '<b>Tastes, income</b> and other prices unchanged', 'Consumer is <b>rational</b>; utility measurable in utils') +
        mn('"MU falls, TU climbs; MU zero, TU tops; MU negative, TU drops."'),
        ex(f'TU of 3 units is {tu3} and of 4 units is {tu4}. MU of the 4th unit is (a) 6 (b) 12 (c) 48 (d) 90.',
           [f'{sb("MU", "4")} = {sb("TU", "4")} − {sb("TU", "3")}', f'= {tu4} − {tu3} = {tu4 - tu3}'],
           f'(a) {tu4 - tu3}'),
        note='Why: each extra unit satisfies a weaker want (the first glass quenches a burning thirst, the fifth only a little).'))

    # ---------------- Equilibrium: MU analysis ----------------
    pmu = [60, 50, 40, 30, 20, 10, 0]
    def buys(price, mum=2):
        return max(i + 1 for i, m in enumerate(pmu) if m / mum >= price)
    q15, q10 = buys(15), buys(10)
    near(q15, 4); near(q10, 5)
    cite('MU in ₹ = MU x ÷ MU of ₹1', 'Priya\'s MU from glasses of rose milk: 60, 50, 40, 30, 20, 10, 0 utils', 'For her 1 rupee = 2 utils',
         'Equilibrium: 4 glasses, where MU in ₹ = price = ₹15', 'At ₹10 she buys 5 glasses', 'MU must be falling beyond this point',
         'utility is measurable in utils (cardinal); the MU of money is constant')
    C.append(card('c10-eq1', T[1],
        'Consumer\'s equilibrium with <b>one commodity</b> (MU analysis): state the conditions.',
        f'<div class="lt">(1) {fr(MUx, MUm)} = {Px} &nbsp;(MU of X in ₹ = price) &nbsp;(2) MU falls beyond this point.</div>' +
        ul(f'MU in ₹ &gt; {Px} → <b>buy more</b> (MU falls as she buys more)', f'MU in ₹ &lt; {Px} → <b>buy less</b>',
           f'Assumptions: cardinal utility, <b>{MUm} constant</b>, DMU, given income and prices'),
        ex('Priya\'s MU from glasses of rose milk: 60, 50, 40, 30, 20, 10, 0 utils; ₹1 = 2 utils; a glass costs ₹15. How many glasses? And at ₹10?',
           [f'MU in ₹ = MU ÷ 2: {", ".join(g(m / 2) for m in pmu)}',
            f'At ₹15: buy while MU in ₹ ≥ 15 → the {q15}th glass gives exactly {g(pmu[q15 - 1] / 2)} = price',
            f'At ₹10: the {q10}th glass gives {g(pmu[q10 - 1] / 2)} = price'],
           f'{q15} glasses at ₹15; {q10} glasses at ₹10 (lower price → more bought)'),
        note='This is how DMU explains the downward-sloping demand curve.',
        fig=h.fig(N, 1, 'Fig 10.2')))

    mux, mum, px = 40, 4, 12
    near(mux / mum, 10)
    cite('MU x = 40 utils, MU of ₹1 = 4 utils, P x = ₹12. Buy more or less X?', 'MU in ₹ = 10 < 12 → buy less',
         'DMU explains the downward-sloping demand curve')
    C.append(card('c10-dmu-demand', T[1],
        'How does the law of <b>DMU explain</b> the downward-sloping demand curve?',
        ul('Each extra unit gives <b>less MU</b>, so its MU in rupees is lower',
           f'The consumer buys an extra unit only if the <b>price falls</b> to that lower MU in ₹ (MU<sub>x</sub>/MU<sub>m</sub> = P<sub>x</sub>)',
           'Hence price ↓ → quantity demanded ↑: the demand curve slopes <b>downward</b>'),
        ex(f'{MUx} = {mux} utils, MU of ₹1 = {mum} utils, {Px} = ₹{px}. Should she buy more or less X?',
           [f'MU in ₹ = {mux} ÷ {mum} = ₹{g(mux / mum)}', f'₹{g(mux / mum)} &lt; ₹{px}: the unit is worth less than it costs',
            'Buying less raises MU until MU in ₹ = price'],
           'Buy less X'),
        trap='Do not compare utils with rupees directly: divide MU by the MU of money first.'))

    ax = [70, 60, 50, 40, 30]; ay = [40, 35, 30, 25, 20, 15, 10, 5, 3, 1]
    best = []
    for x in range(0, 6):
        y = (50 - 10 * x) / 5
        if y == int(y) and 0 <= y <= 10:
            best.append((sum(ax[:x]) + sum(ay[:int(y)]), x, int(y)))
    tu_best, xb, yb = max(best)
    near(tu_best, 310); near(xb, 3); near(yb, 4)
    near(ax[xb - 1] / 10, 5); near(ay[yb - 1] / 5, 5)
    others = sorted((t for t, x, y in best if (x, y) != (xb, yb)), reverse=True)
    cite('Ananya has ₹50 a week for idlis (X, ₹10 a plate) and filter coffee (Y, ₹5 a cup)', 'MU x : 70, 60, 50, 40, 30',
         'MU y : 40, 35, 30, 25, 20, 15, 10, 5, 3, 1', '3 plates of idli and 4 cups of coffee', 'TU = 310 utils, the highest possible',
         'Here the MU of money is 5 utils per rupee', 'law of equi-marginal utility', 'the whole income is spent')
    cite('If MU x /P x > MU y /P y , the consumer should', '(b) buy more X and less Y')
    C.append(card('c10-eq2', T[1],
        'Consumer\'s equilibrium with <b>two commodities</b> (MU analysis): state the conditions.',
        f'<div class="lt">(1) {MUx}/{Px} = {MUy}/{Py} = MU<sub>m</sub> &nbsp;(2) MU of each good falls &nbsp;(3) whole income spent: {Px}x + {Py}y = M</div>' +
        ul(f'{MUx}/{Px} &gt; {MUy}/{Py} → a rupee gives more on X → <b>buy more X, less Y</b> until the ratios are equal',
           'Also called the law of <b>equi-marginal utility</b>'),
        ex('Ananya has ₹50 for idlis (₹10 a plate) and coffee (₹5 a cup). MU of idlis 70, 60, 50, 40, 30; MU of coffee 40, 35, 30, 25, 20, 15, 10, 5, 3, 1. Find her equilibrium.',
           [f'MU per rupee: idli {", ".join(g(m / 10) for m in ax)} · coffee {", ".join(g(m / 5) for m in ay[:6])} …',
            f'Spend on the higher ratio until ₹50 is used: ({xb}, {yb}) with {ax[xb - 1]}/10 = {g(ax[xb - 1] / 10)} = {ay[yb - 1]}/5',
            f'Cost {xb} × 10 + {yb} × 5 = ₹{xb * 10 + yb * 5}; TU = {tu_best}; every other ₹50 bundle gives less ({", ".join(str(t) for t in others)})'],
           f'{xb} plates of idli and {yb} cups of coffee; TU {tu_best} utils; MU of money {g(ax[xb - 1] / 10)} utils per ₹'),
        trap='Equal ratios are not enough: the bundle must also use up the income.'))

    mx = [32, 28, 24, 20, 16]; my = [16, 14, 12, 10, 8, 6]
    mb = max((sum(mx[:x]) + sum(my[:(18 - 4 * x) // 2]), x, (18 - 4 * x) // 2) for x in range(0, 5) if (18 - 4 * x) % 2 == 0 and (18 - 4 * x) // 2 <= 6)
    _, mxb, myb = mb
    near(mxb, 3); near(myb, 3); near(mx[mxb - 1] / 4, 6); near(my[myb - 1] / 2, 6)
    cite('Meera has ₹18 for bananas (X, ₹4 each) and guavas (Y, ₹2 each)', 'MU x : 32, 28, 24, 20, 16', 'MU y : 16, 14, 12, 10, 8, 6',
         '(i) 3 bananas and 3 guavas', '(ii) MU of money = 6 utils per rupee')
    C.append(card('c10-eq2-case', T[1],
        'Two-good MU table: what is the method to find the equilibrium and the <b>MU of money</b>?',
        ul('<b>Divide</b> each MU by its price → MU per rupee', '<b>Spend</b> rupee by rupee on the higher ratio (both when equal)',
           '<b>Stop</b> when the income is used up and the ratios are equal', '<b>MU of money</b> = the common ratio at equilibrium'),
        ex('Meera has ₹18 for bananas (₹4 each) and guavas (₹2 each). MU of bananas 32, 28, 24, 20, 16; MU of guavas 16, 14, 12, 10, 8, 6. (i) Equilibrium? (ii) MU of money?',
           [f'Bananas ÷ 4: {", ".join(g(m / 4) for m in mx)} · guavas ÷ 2: {", ".join(g(m / 2) for m in my)}',
            f'Ratio 8 → (1, 1) ₹6 · ratio 7 → (2, 2) ₹12 · ratio 6 → ({mxb}, {myb}) ₹{mxb * 4 + myb * 2} = M',
            f'{mx[mxb - 1]}/4 = {g(mx[mxb - 1] / 4)} = {my[myb - 1]}/2'],
           f'(i) {mxb} bananas and {myb} guavas · (ii) {g(mx[mxb - 1] / 4)} utils per rupee')))

    # ---------------- Budget set and budget line ----------------
    bset = [(x, y) for x in range(0, 3) for y in range(0, 5) if 10 * x + 5 * y <= 20]
    exact = [b for b in bset if 10 * b[0] + 5 * b[1] == 20]
    near(len(bset), 9); near(len(exact), 3)
    cite('P x x + P y y ≤ M', 'P x x + P y y = M', 'Notebooks cost ₹10 and pens ₹5; Ravi has ₹20', '9 bundles',
         '(0, 4), (1, 2), (2, 0) cost exactly ₹20', '(2, 2) would cost ₹30')
    C.append(card('c10-bset', T[2],
        'Distinguish the <b>budget set</b> and the <b>budget line</b>.',
        ul(f'<b>Budget set</b>: all bundles she can buy: {Px}x + {Py}y <b>≤</b> M (on or below the line)',
           f'<b>Budget line</b>: bundles that cost <b>exactly</b> her income: {Px}x + {Py}y = M',
           'Below the line: money left over · above the line: not affordable'),
        ex('Notebooks cost ₹10 and pens ₹5; Ravi has ₹20; whole units only. List his budget set. Which bundles cost exactly ₹20?',
           ['10x + 5y ≤ 20 with x, y = 0, 1, 2 …', f'Bundles: {", ".join(f"({x}, {y})" for x, y in bset)}',
            f'On the line (cost ₹20): {", ".join(f"({x}, {y})" for x, y in exact)}'],
           f'{len(bset)} bundles; {", ".join(f"({x}, {y})" for x, y in exact)} cost exactly ₹20'),
        fig=h.fig(N, 2, 'Fig 10.3')))

    M, px_, py_ = 120, 20, 10
    xi, yi, sl = M / px_, M / py_, -px_ / py_
    near(xi, 6); near(yi, 12); near(sl, -2)
    near(300 / 15, 20)
    cite('Horizontal (x) intercept', 'M ÷ P x', 'M ÷ P y', 'Δy/Δx = −P x /P y (price ratio)', 'the market rate of exchange',
         'P x Δx + P y Δy = 0, so Δy/Δx = −P x /P y', '20x + 10y = 120', 'x-intercept = 120/20 = 6 notebooks', 'slope = −20/10 = −2',
         'The slope of the budget line is', '(a) −P y /P x (b) −P x /P y (c) −M/P x (d) MRS. Ans (b)')
    C.append(card('c10-bline', T[2],
        'Budget line: its <b>intercepts</b>, <b>slope</b> and slope form.',
        f'x-intercept = {fr("M", Px)} &nbsp;·&nbsp; y-intercept = {fr("M", Py)} &nbsp;·&nbsp; slope = <b>−P<sub>x</sub>/P<sub>y</sub></b>'
        f'<div class="lt" style="margin-top:6px">Slope form: y = M/{Py} − ({Px}/{Py})x. Proof: {Px}Δx + {Py}Δy = 0 ⇒ Δy/Δx = −{Px}/{Py} = the <b>market rate of exchange</b>. It slopes down because, with income fixed, more X means less Y.</div>',
        ex('Notebooks cost ₹20, pens ₹10 and M = ₹120. Write the budget line, its intercepts and slope.',
           [f'{px_}x + {py_}y = {M}', f'x-intercept = {M}/{px_} = {g(xi)} notebooks · y-intercept = {M}/{py_} = {g(yi)} pens',
            f'Slope = −{px_}/{py_} = {g(sl)}: one more notebook costs 2 pens; y = {g(yi)} − 2x'],
           f'Intercepts {g(xi)} and {g(yi)}, slope {g(sl)}'),
        trap='Slope is −Px/Py (price of the good on the x-axis on top), not −Py/Px.'))

    k = dict(M=600, px=150, py=100)
    b0 = (k['M'] / k['px'], k['M'] / k['py'], -k['px'] / k['py'])
    b1 = (900 / k['px'], 900 / k['py'], -k['px'] / k['py'])
    b2 = (k['M'] / k['px'], k['M'] / 75, -k['px'] / 75)
    for v, pr in zip(b0, (4, 6, -1.5)): near(v, pr)
    for v, pr in zip(b1, (6, 9, -1.5)): near(v, pr)
    for v, pr in zip(b2, (4, 8, -2)): near(v, pr)
    cite('Kabir gets ₹600 a month for movie tickets (X, ₹150) and pizzas (Y, ₹100)', 'Parallel outward shift', 'Rotates inward about the y-intercept',
         'Rotates outward about the x-intercept', 'No change', 'If income and both prices double, the budget line', 'Ans (d)')
    C.append(card('c10-bline-change', T[2],
        'How does the budget line change when <b>income</b>, <b>P<sub>x</sub></b> or <b>P<sub>y</sub></b> changes?',
        '<table class="cmp"><tr><th>Change</th><th>Effect</th></tr>'
        '<tr><td>M ↑ / M ↓</td><td>Parallel shift out / in (slope same)</td></tr>'
        f'<tr><td>{Px} ↑</td><td>Rotates in about the y-intercept, steeper</td></tr>'
        f'<tr><td>{Px} ↓</td><td>Rotates out about the y-intercept, flatter</td></tr>'
        f'<tr><td>{Py} ↓</td><td>Rotates out about the x-intercept, <b>steeper</b></td></tr>'
        f'<tr><td>M, {Px}, {Py} all × k</td><td>No change</td></tr></table>',
        ex('Kabir has ₹600 for movie tickets (X, ₹150) and pizzas (Y, ₹100). (i) Intercepts and slope? (ii) Allowance rises to ₹900? (iii) Instead the pizza price falls to ₹75?',
           [f'(i) 150x + 100y = 600: x = {g(b0[0])}, y = {g(b0[1])}, slope {g(b0[2])}',
            f'(ii) intercepts {g(b1[0])} and {g(b1[1])}, slope still {g(b1[2])} → parallel outward shift',
            f'(iii) y-intercept 600/75 = {g(b2[1])}, x stays {g(b2[0])}, slope −150/75 = {g(b2[2])} → rotates out about the x-intercept, steeper'],
           f'(i) {g(b0[0])}, {g(b0[1])}, {g(b0[2])} · (ii) parallel shift out · (iii) rotation, slope {g(b2[2])}'),
        fig=h.fig(N, 3, 'Fig 10.4')))

    # ---------------- Preferences, ICs, MRS ----------------
    cite('she prefers the bundle that has more of at least one good and no less of the other', '"more is better"',
         'cannot be indifferent: (9, 8) preferred', 'monotonicity alone cannot rank them', 'preferences are not monotonic')
    C.append(card('c10-mono', T[3],
        'What are <b>monotonic preferences</b>? What can they rank, and what can they not?',
        '<div class="lt"><b>Monotonic</b>: of two bundles, the consumer prefers the one with <b>more of at least one good and no less of the other</b> ("more is better").</div>' +
        ul('(6, 5) ≻ (6, 4): same X, more Y', '(9, 8) and (7, 6): cannot be indifferent; (9, 8) preferred',
           '(5, 2) and (3, 6): <b>cannot be ranked</b> by monotonicity (more X, less Y); the IC decides'),
        ex('A friend is indifferent between (4, 5) and (5, 5). Are her preferences monotonic?',
           ['(5, 5) has one more X and the same Y', 'Monotonic preferences would rank it higher, not equal'],
           'No: more X gave no extra satisfaction, so the preferences are not monotonic')))

    diya = [(1, 12), (2, 8), (3, 5), (4, 3), (5, 2)]
    mrs = [abs((diya[i][1] - diya[i - 1][1]) / (diya[i][0] - diya[i - 1][0])) for i in range(1, 5)]
    for m, pr in zip(mrs, (4, 3, 2, 1)): near(m, pr)
    cite('The locus of all bundles of two goods that give the consumer the same level of satisfaction',
         'MRS xy = |ΔY ÷ ΔX| = absolute slope of the IC', '(In cardinal terms MRS = MU x /MU y .)',
         'A (1, 12), B (2, 8), C (3, 5), D (4, 3), E (5, 2)', 'MRS falls 4 → 3 → 2 → 1: the law of diminishing MRS',
         'For perfect substitutes', 'MRS stays 1 and the IC is a straight line')
    C.append(card('c10-mrs', T[3],
        'Define an <b>indifference curve</b> and the <b>marginal rate of substitution</b>.',
        f'<div class="lt"><b>IC</b> = all bundles of two goods giving the <b>same satisfaction</b>. <b>Indifference map</b> = a family of ICs; a higher IC = more satisfaction.</div>'
        f'{MRS} = |ΔY ÷ ΔX| = Y willingly given up for one more X = slope of the IC (= {MUx}/{MUy})',
        ex('Diya is equally happy with A (1, 12), B (2, 8), C (3, 5), D (4, 3), E (5, 2) (samosas, tea). Find MRS.',
           [f'Tea given up for each extra samosa: {", ".join(g(abs(diya[i][1] - diya[i - 1][1])) for i in range(1, 5))}',
            f'MRS = {", ".join(g(m) + " : 1" for m in mrs)}: it diminishes',
            'Diminishing MRS → the IC is convex to the origin'],
           f'MRS {", ".join(g(m) for m in mrs)} (diminishing)'),
        note='Perfect substitutes (a ₹10 coin and a ₹10 note): MRS stays 1, the IC is a straight line.',
        fig=h.fig(N, 4, 'Fig 10.5')))

    cite('Down, Bowed, Higher-is-Happier, Never-Cross', 'An IC slopes downward from left to right', 'An IC is convex to the origin because MRS diminishes',
         'A higher IC gives a higher level of satisfaction', 'Two ICs never intersect',
         'A: Two indifference curves never intersect. R: An indifference curve is convex to the origin. Ans (b)',
         'B (6, 6) has more Y than C (6, 3)')
    C.append(card('c10-icprop', T[3],
        'State the four <b>properties of indifference curves</b>.',
        ul('<b>Slopes downward</b>: more X must be matched by less Y to stay equally happy',
           '<b>Convex</b> to the origin: MRS diminishes (straight line only for perfect substitutes)',
           '<b>Higher IC</b> = higher satisfaction (monotonic preferences)',
           '<b>Never intersect</b>: A ~ B and A ~ C ⇒ B ~ C, but B (6, 6) has more Y than C (6, 3): a contradiction') +
        mn('"Down, Bowed, Higher-is-Happier, Never-Cross"'),
        ex('A: Two indifference curves never intersect. R: An indifference curve is convex to the origin. ' + AR,
           ['Both statements are true', 'Non-intersection follows from monotonic preferences, not from convexity'],
           '(b)'),
        fig=h.fig(N, 5, 'Fig 10.6')))

    # ---------------- IC equilibrium ----------------
    kir = [(x, 12 - 2 * x) for x in range(1, 6)]
    sat = {b: b[0] * b[1] for b in kir}
    E = max(kir, key=lambda b: sat[b])
    near(E[0], 3); near(E[1], 6); near(sat[E], 18); near(E[1] / E[0], 2)
    cite('(1) MRS xy = P x /P y', 'MRS diminishes at the point', 'Kiran spends ₹120 on notebooks (P x = ₹20) and pens (P y = ₹10)',
         'IC 1 : xy = 10, IC 2 : xy = 18, IC 3 : xy = 32', 'her MRS = y ÷ x', 'Equilibrium E: 3 notebooks and 6 pens, where MRS = 6/3 = 2 = P x /P y')
    cite('At the consumer\'s equilibrium on an IC map', '(b) MRS = P x /P y')
    C.append(card('c10-iceq', T[4],
        'Consumer\'s equilibrium by <b>indifference-curve analysis</b>: state the two conditions.',
        f'<div class="lt">(1) MRS<sub>xy</sub> = P<sub>x</sub>/P<sub>y</sub>: the budget line is <b>tangent</b> to the highest IC it can reach &nbsp;(2) MRS <b>diminishes</b> at that point (IC convex).</div>' +
        ul(f'{MRS} &gt; {Px}/{Py} → buy <b>more X</b>, less Y', f'{MRS} &lt; {Px}/{Py} → buy <b>more Y</b>, less X'),
        ex('Kiran: 20x + 10y = 120; her MRS = y ÷ x; her ICs join bundles with equal xy. Find her equilibrium.',
           [f'Price ratio = 20/10 = 2; bundles on the line: {", ".join(f"({x}, {y})" for x, y in kir)}',
            f'MRS = y/x: {", ".join(g(y / x, 2) for x, y in kir)}; satisfaction xy: {", ".join(str(sat[b]) for b in kir)}',
            f'At ({E[0]}, {E[1]}): MRS = {E[1]}/{E[0]} = {g(E[1] / E[0])} = ratio, and xy = {sat[E]} is the highest (IC<sub>2</sub>)'],
           f'E ({E[0]}, {E[1]}): 3 notebooks and 6 pens'),
        fig=h.fig(N, 6, 'Fig 10.7')))

    cite('At a point MRS = 3 and P x /P y = 2. What will the consumer do?', 'Buy more X, less Y.',
         'She values one X at more Y than the market charges for it')
    C.append(card('c10-iceq-adj', T[4],
        f'At a bundle {MRS} ≠ {Px}/{Py}. How does the consumer reach equilibrium?',
        ul(f'<b>{MRS} &gt; {Px}/{Py}</b>: she values one X at more Y than the market charges → buy more X, less Y → MRS falls until equal',
           f'<b>{MRS} &lt; {Px}/{Py}</b>: she values X at less than its market cost → buy less X, more Y → MRS rises',
           f'<b>Equal</b>: the two rates match → stay'),
        ex('At a point MRS = 3 and P<sub>x</sub>/P<sub>y</sub> = 2. What will the consumer do?',
           ['She would give 3 Y for one X; the market asks only 2 Y', 'X is a bargain to her'],
           'Buy more X, less Y')))

    dq = {p: 120 / (2 * p) for p in (30, 20, 15)}
    for p, pr in zip(dq, (2, 3, 4)): near(dq[p], pr)
    spend = {p: p * q for p, q in dq.items()}
    for v in spend.values(): near(v, 60)
    cite('at ₹30 she buys 2 notebooks', 'at ₹20 she buys 3', 'at ₹15 she buys 4', 'She happens to spend ₹60 on notebooks at every price',
         'the substitution effect', 'the income effect')
    C.append(card('c10-dcurve', T[4],
        'How is the <b>demand curve</b> derived from IC equilibrium?',
        ul('Keep income and the other price fixed; <b>lower P<sub>x</sub></b>', 'The budget line rotates outward about the y-intercept',
           'Each new tangency gives a <b>higher IC</b> and more X', 'Plot each price with its equilibrium quantity → the demand curve',
           '<b>Substitution effect</b> (X relatively cheaper) + <b>income effect</b> (real income up, for a normal good)'),
        ex('Kiran (income ₹120, pens ₹10): the notebook price falls ₹30 → ₹20 → ₹15. Her equilibrium notebooks are 2, 3, 4. Read the demand curve.',
           [f'Pairs: {", ".join(f"(₹{p}, {g(q)})" for p, q in dq.items())}', f'Spending on notebooks: {", ".join(f"{p} × {g(q)} = ₹{g(spend[p])}" for p, q in dq.items())}',
            'Constant spending → a rectangular hyperbola (unit elastic)'],
           'Price ↓ → quantity ↑: a downward-sloping demand curve'),
        fig=h.fig(N, 7, 'Fig 10.8')))

    # ---------------- Demand ----------------
    q = lambda p: 100 - 4 * p
    near(q(0), 100); near(q(25), 0); near(q(10) - q(11), 4)
    cite('The quantity of a commodity that a consumer is willing and able to buy at a particular price during a given period of time',
         'D x = f(P x , P r , M, T, E)', 'q = 100 − 4p: at p = 0, q = 100; at p = 25, q = 0; every ₹1 rise in price cuts demand by 4 units',
         'A wish without the money to pay is not demand')
    C.append(card('c10-demand', T[5],
        'Define <b>demand</b>. Write the demand function and a linear demand curve.',
        '<div class="lt"><b>Demand</b> = the quantity a consumer is <b>willing and able</b> to buy at a particular price during a given period.</div>'
        f'{sb("D", "x")} = f({Px}, {sb("P", "r")}, M, T, E) &nbsp;·&nbsp; linear: q = a − bp (0 ≤ p ≤ a/b)',
        ex('For q = 100 − 4p find q at p = 0, the price at which q = 0, and the fall in q per ₹1 rise in price.',
           [f'p = 0 → q = {q(0)}', f'q = 0 → p = 100/4 = ₹{g(100 / 4)}', f'Each ₹1 rise cuts q by {q(10) - q(11)} units (b = 4)'],
           f'{q(0)} units · ₹{g(100 / 4)} · {q(10) - q(11)} units per ₹1'),
        note='A wish without the money to pay is not demand. Book note: in q = a − bp, a is the quantity (horizontal) intercept.'))

    cite('Other things being equal (ceteris paribus), the quantity demanded of a commodity varies inversely with its price',
         'Law of DMU', 'Substitution effect', 'Income effect', 'New buyers', 'Different uses', 'Giffen good',
         'Every Giffen good is inferior, but most inferior goods still obey the law of demand')
    C.append(card('c10-law', T[5],
        'State the <b>law of demand</b>. Why does the demand curve slope downward? What is the exception?',
        '<div class="lt"><b>Law of demand</b>: ceteris paribus, quantity demanded varies <b>inversely</b> with price.</div>' +
        ul('<b>DMU</b>: each extra unit is worth less, so more is bought only at a lower price',
           '<b>Substitution effect</b>: X is relatively cheaper', '<b>Income effect</b>: real income rises (normal good)',
           '<b>New buyers</b> at a lower price', '<b>Different uses</b> for a cheaper good (milk, electricity)',
           'Exception: <b>Giffen good</b>: inferior, income effect stronger than substitution effect → upward-sloping demand'),
        ex('Self-test: is every inferior good a Giffen good?',
           ['A Giffen good needs an income effect that outweighs the substitution effect', 'That is rare, even among inferior goods'],
           'No: every Giffen good is inferior, but most inferior goods still obey the law of demand')))

    cite('Syllabus gap', 'a is the quantity (horizontal) intercept', 'Table 2.3', 'its MRS stays 1 : 1', 'That holds for a normal good')
    C.append(card('c10-booknotes', T[5],
        'Book notes (NCERT Ch 2): what are the four points to write correctly in the exam?',
        ul('<b>MU equilibrium</b> (one and two goods) is in the syllabus though the reprint uses MU only to explain demand',
           'In d(p) = a − bp, <b>a is the quantity (horizontal) intercept</b>, not "vertical"; a/b is the price intercept',
           '<b>Table 2.3</b> (₹5 notes and coins) shows <b>constant</b> MRS (1 : 1), the perfect-substitutes exception',
           'The <b>income effect</b> raises demand only for a <b>normal</b> good'),
        ex('Book box: for d(p) = 20 − 4p, which intercept is 20 when price is on the vertical axis?',
           ['p = 0 → q = 20: a point on the quantity axis', 'q = 0 → p = 20/4 = 5: the price intercept'],
           'The quantity (horizontal) intercept; the price intercept is a/b = 5')))

    # ---------------- Market demand and related goods ----------------
    anu = lambda p: max(0, 12 - p / 10); bala = lambda p: max(0, 9 - p / 20)
    sched = [(p, anu(p), bala(p), anu(p) + bala(p)) for p in (20, 60, 100, 140)]
    for (p, a, b, m), pr in zip(sched, (18, 12, 6, 2)): near(m, pr)
    d1 = lambda p: max(0, 40 - 2 * p); d2 = lambda p: max(0, 30 - 3 * p)
    for p in (2, 5, 9): near(d1(p) + d2(p), 70 - 5 * p)
    for p in (12, 15): near(d1(p) + d2(p), 40 - 2 * p)
    near(50 * (8 - 2 * 2), 200)
    cite('by horizontal summation of the individual demand curves', 'q A = 12 − p/10', 'q B = 9 − p/20', 'the market curve has a kink at ₹120',
         '70 − 5p for p ≤ 10; 40 − 2p for 10 < p ≤ 20', '400 − 100p for p ≤ 4 (200 units at p = 2)',
         'Market demand is obtained by', '(b) horizontal summation')
    C.append(card('c10-market', T[6],
        'How is <b>market demand</b> obtained from individual demands?',
        ul('<b>Add</b> the quantities all consumers demand <b>at each price</b>', 'On a diagram: <b>horizontal summation</b> of the individual curves',
           'Kink where one buyer drops out; n identical buyers: n × d(p)'),
        ex('Anu: q = 12 − p/10 (zero above ₹120); Bala: q = 9 − p/20 (zero above ₹180). Find market demand at ₹20, ₹60, ₹100, ₹140.',
           [f'₹{p}: {g(a)} + {g(b)} = {g(m)}' for p, a, b, m in sched] + ['Up to ₹120: q = 21 − 3p/20; above ₹120 only Bala buys'],
           ' · '.join(f'₹{p}: {g(m)} kg' for p, a, b, m in sched)),
        note='Practice: d₁ = 40 − 2p, d₂ = 30 − 3p → 70 − 5p (p ≤ 10), 40 − 2p (10 &lt; p ≤ 20). 50 buyers with 8 − 2p → 400 − 100p.'.replace('₁', '<sub>1</sub>').replace('₂', '<sub>2</sub>'),
        fig=h.fig(N, 8, 'Fig 10.9')))

    cite('demand moves in the same direction as income', 'demand moves in the opposite direction to income',
         'coarse cereals', 'used in place of each other', 'used together', 'pen–ink',
         'A rise in the price of petrol will shift the demand curve for cars', 'Ans (b) — complements',
         '"Inferior" says nothing about quality as such')
    C.append(card('c10-related', T[6],
        'Normal vs inferior goods; substitutes vs complements: how does demand react?',
        '<table class="cmp"><tr><th>Type</th><th>Change</th><th>Demand</th></tr>'
        '<tr><td>Normal</td><td>Income ↑</td><td>↑ (same way)</td></tr>'
        '<tr><td>Inferior</td><td>Income ↑</td><td>↓ (opposite)</td></tr>'
        '<tr><td>Substitute (tea–coffee)</td><td>P other ↑</td><td>↑ (same way)</td></tr>'
        '<tr><td>Complement (car–petrol)</td><td>P other ↑</td><td>↓ (opposite)</td></tr></table>',
        ex('A rise in the price of petrol will shift the demand curve for cars (a) right (b) left (c) not at all (d) along itself.',
           ['Cars and petrol are used together: complements', 'Price of a complement ↑ → demand ↓ → shift left'],
           '(b) left'),
        trap='"Inferior" is about income, not quality; the same good can be normal for a poor family and inferior for a richer one.'))

    cite('E-scooters and petrol vehicles are substitutes', 'demand curve for e-scooters shifts right', 'demand curve for petrol cars shifts left')
    C.append(card('c10-determinants', T[6],
        'List the <b>determinants</b> of individual and market demand.',
        ul('<b>Own price</b> → movement along the curve', '<b>Income</b> (normal / inferior)', '<b>Prices of related goods</b> (substitutes / complements)',
           '<b>Tastes and preferences</b> (summer for ice cream, a health scare)', '<b>Expected future price</b> (expected rise → buy more now)',
           'Market only: <b>number of consumers</b>, distribution of income'),
        ex('News: "Petrol prices hit a new high; e-scooter bookings jump, while showrooms report fewer enquiries for petrol cars." Explain both effects.',
           ['E-scooters and petrol vehicles are substitutes → demand for e-scooters shifts right',
            'Petrol and petrol cars are complements → demand for petrol cars shifts left',
            'Shifts, not movements: their own prices did not change'],
           'E-scooter demand shifts right; petrol-car demand shifts left')))

    # ---------------- Movement vs shift ----------------
    cite('Change in the own price only', 'Extension (price ↓, more bought) and contraction (price ↑, less bought)', 'Increase (curve shifts right) and decrease (curve shifts left)',
         'A: A fall in the price of a good shifts its demand curve to the right. R: Price and quantity demanded are inversely related. Ans (d)')
    C.append(card('c10-move-shift', T[7],
        'Distinguish a <b>movement along</b> the demand curve from a <b>shift</b> of it.',
        '<table class="cmp"><tr><th>Basis</th><th>Movement along D</th><th>Shift of D</th></tr>'
        '<tr><td>Cause</td><td><b>Own price</b> only</td><td>Any other factor</td></tr>'
        '<tr><td>Names</td><td>Extension / contraction</td><td>Increase (right) / decrease (left)</td></tr>'
        '<tr><td>Called</td><td>Change in quantity demanded</td><td>Change in demand</td></tr>'
        '<tr><td>Curve</td><td>Same</td><td>New</td></tr></table>',
        ex('A: A fall in the price of a good shifts its demand curve to the right. R: Price and quantity demanded are inversely related. ' + AR,
           ['A is false: the own price causes a movement (extension), not a shift', 'R is true (law of demand)'],
           '(d)'),
        fig=h.fig(N, 9, 'Fig 10.10')))

    paneer = {200: (8, 10, 6), 300: (6, 8, 4), 400: (4, 6, 2), 500: (2, 4, 0)}
    for p, (d1_, d2_, d0_) in paneer.items(): near(d2_ - d1_, 2); near(d1_ - d0_, 2)
    h.cite('ch10_cheat', 'income ↑ (normal), income ↓ (inferior), P substitute ↑, P complement ↓', 'favourable taste, expected price ↑, more buyers')
    cite('Price of tea falls. What happens to the demand curve for coffee?',
         'Shifts left (substitute)')
    C.append(card('c10-increase', T[7],
        'What causes an <b>increase</b> (rightward shift) in demand?',
        ul('<b>Income ↑</b> (normal good) or <b>income ↓</b> (inferior good)', 'Price of a <b>substitute ↑</b>', 'Price of a <b>complement ↓</b>',
           '<b>Favourable</b> change in tastes', '<b>Expected</b> rise in price', 'More <b>buyers</b>') +
        '<div class="lt" style="margin-top:6px">The opposite of each causes a decrease (leftward shift).</div>',
        ex('The price of tea falls. What happens to the demand curve for coffee?',
           ['Tea and coffee are substitutes', 'Cheaper tea draws buyers away from coffee at every coffee price'],
           'The coffee demand curve shifts left (decrease in demand)'),
        note=f'Paneer: at ₹400 the family buys 4 kg; after an income rise it buys {paneer[400][1]} kg at the same price: a shift, not a movement.'))

    # ---------------- Elasticity: percentage method ----------------
    e1 = pct(18, 20) / pct(50, 40); e2 = pct(600, 500) / pct(180, 200)
    near(abs(e1), 0.4); near(abs(e2), 2)
    cite('e d = % change in quantity demanded % change in price', 'P, Q = original price and quantity', 'by convention we quote its absolute value',
         'The price of tomatoes rises from ₹40 to ₹50 per kg', 'from 20 kg to 18 kg', '|e d | = 0.4, demand is inelastic')
    C.append(card('c10-ed', T[8],
        'Price elasticity of demand by the <b>percentage method</b>: formula.',
        f'{ed} = {fr("% change in quantity demanded", "% change in price")} = {fr("ΔQ/Q", "ΔP/P")} = (ΔQ/ΔP) × (P/Q)'
        '<div class="lt" style="margin-top:6px">P, Q = <b>original</b> price and quantity. Quote the absolute value; a pure number. Then name the degree (&gt; 1 elastic).</div>',
        ex('Tomatoes rise from ₹40 to ₹50 per kg; a family\'s purchase falls from 20 kg to 18 kg. Find e<sub>d</sub>.',
           [f'%ΔQ = (18 − 20)/20 × 100 = {g(pct(18, 20))}%', f'%ΔP = (50 − 40)/40 × 100 = {g(pct(50, 40))}%',
            f'{ed} = {g(pct(18, 20))} ÷ {g(pct(50, 40))} = {g(e1)} → |{ed}| = {g(abs(e1))} &lt; 1'],
           f'{g(abs(e1))}: inelastic'),
        note=f'Cinema ₹200 → ₹180, tickets 500 → 600: {g(pct(600, 500))}% ÷ {g(abs(pct(180, 200)))}% = {g(abs(e2))} (elastic).'))

    e3, p0, p1, q0 = 1.5, 10, 12, 200
    dq3 = e3 * pct(p1, p0); q1 = q0 * (1 - dq3 / 100)
    near(dq3, 30); near(q1, 140)
    cite('e d = 1.5. Price rises from ₹10 to ₹12', 'New quantity = 200 − 30% of 200 = 200 − 60 = 140 units')
    C.append(card('c10-ed-missing', T[8],
        'Elasticity is given: how do you find a <b>missing quantity</b>?',
        f'%ΔQ = {ed} × %ΔP &nbsp;·&nbsp; new Q = old Q × (1 ± %ΔQ/100)',
        ex(f'{ed} = 1.5. Price rises from ₹10 to ₹12; a shop used to sell 200 units. How many now?',
           [f'%ΔP = (12 − 10)/10 × 100 = {g(pct(p1, p0))}%', f'%ΔQ = 1.5 × {g(pct(p1, p0))} = {g(dq3)}% (a fall: price rose)',
            f'New Q = 200 − {g(dq3)}% of 200 = 200 − {g(q0 * dq3 / 100)} = {g(q1)}'],
           f'{g(q1)} units'),
        note='The sign follows the law of demand: price up → quantity down.'))

    e4, qa, qb, pa = 0.5, 400, 440, 50
    dp4 = pct(qb, qa) / e4; pb = pa * (1 - dp4 / 100)
    near(dp4, 20); near(pb, 40)
    cite('e d = 0.5. When price falls, demand rises from 400 to 440 units. The original price was ₹50', 'New price = 50 − 20% of 50 = 50 − 10 = ₹40')
    C.append(card('c10-ed-price', T[8],
        'Elasticity is given: how do you find a <b>missing price</b>?',
        f'%ΔP = %ΔQ ÷ {ed} &nbsp;·&nbsp; new P = old P × (1 ± %ΔP/100)',
        ex(f'{ed} = 0.5. When price falls, demand rises from 400 to 440 units. The original price was ₹50. Find the new price.',
           [f'%ΔQ = (440 − 400)/400 × 100 = {g(pct(qb, qa))}%', f'%ΔP = {g(pct(qb, qa))} ÷ 0.5 = {g(dp4)}% (a fall)',
            f'New P = 50 − {g(dp4)}% of 50 = 50 − {g(pa * dp4 / 100)} = ₹{g(pb)}'],
           f'₹{g(pb)}')))

    pts = 100 - 4 * 10
    e_pt = 4 * 10 / pts
    near(pts, 60); near(e_pt, 0.67, 0.005); near(100 / 4 / 2, 12.5)
    e11 = 3 * (5 / 3) / (10 - 3 * 5 / 3)
    near(e11, 1)
    cite('Not in 2026-27 syllabus', 'lower segment ÷ upper segment', 'e d = bp ÷ (a − bp)', 'For q = 100 − 4p at p = ₹10: q = 60, e d = 40/60 = 0.67',
         'At the midpoint (p = ₹12.5, q = 50) e d = 1')
    C.append(card('c10-geo', T[8],
        'Point (geometric) elasticity on a straight-line demand curve (read once: not in the 2026-27 syllabus).',
        f'{ed} = {fr("lower segment", "upper segment")} &nbsp;·&nbsp; for q = a − bp: {ed} = {fr("bp", "a − bp")}'
        f'<div class="lt" style="margin-top:6px">∞ on the price axis · &gt; 1 above the midpoint · <b>1 at the midpoint</b> · &lt; 1 below · 0 on the quantity axis.</div>',
        ex('For q = 100 − 4p find e<sub>d</sub> at p = ₹10, and the price at which e<sub>d</sub> = 1.',
           [f'q = 100 − 40 = {pts}', f'{ed} = 4 × 10 ÷ {pts} = {g(e_pt, 2)}', f'Midpoint: p = 25/2 = ₹{g(100 / 4 / 2)}, q = 50 → {ed} = 1'],
           f'{g(e_pt, 2)} (inelastic); {ed} = 1 at ₹{g(100 / 4 / 2)}'),
        fig=h.fig(N, 11, 'Fig 10.12')))

    # ---------------- Degrees, TE, factors ----------------
    cite('Perfectly elastic', 'Horizontal line', 'Rectangular hyperbola', 'Vertical line', 'Salt, rice, medicines',
         'Price falls by 10% and quantity demanded rises by 10%. Demand is', '(c) unitary elastic')
    C.append(card('c10-degrees', T[9],
        'Name the <b>five degrees</b> of price elasticity of demand and the shape of each curve.',
        f'<table class="cmp"><tr><th>{ed}</th><th>Name</th><th>Curve</th></tr>'
        '<tr><td>∞</td><td>Perfectly elastic</td><td>Horizontal</td></tr>'
        '<tr><td>&gt; 1</td><td>Elastic</td><td>Flatter</td></tr>'
        '<tr><td>= 1</td><td>Unitary</td><td>Rectangular hyperbola</td></tr>'
        '<tr><td>&lt; 1</td><td>Inelastic</td><td>Steeper</td></tr>'
        '<tr><td>0</td><td>Perfectly inelastic</td><td>Vertical</td></tr></table>',
        ex('Price falls by 10% and quantity demanded rises by 10%. Demand is (a) elastic (b) inelastic (c) unitary elastic (d) perfectly elastic.',
           ['%ΔQ = %ΔP', f'{ed} = 10 ÷ 10 = 1'],
           '(c) unitary elastic'),
        trap='Slope is not elasticity: along one straight line the slope is fixed but e falls from ∞ to 0.',
        fig=h.fig(N, 10, 'Fig 10.11')))

    TEc = [(20, 25, 50, 30), (20, 25, 50, 45), (20, 25, 50, 40)]
    verdict = []
    for p_0, p_1, q_0, q_1 in TEc:
        t0, t1 = p_0 * q_0, p_1 * q_1
        verdict.append((t0, t1, 'elastic' if t1 < t0 else 'inelastic' if t1 > t0 else 'unitary'))
    for (t0, t1, v), pr in zip(verdict, (750, 1125, 1000)): near(t1, pr)
    sch = [(10, 20), (8, 30), (6, 40), (4, 50)]
    tes = [p * q for p, q in sch]
    for v, pr in zip(tes, (200, 240, 240, 200)): near(v, pr)
    cite('P and TE opposite → elastic; same → inelastic; TE constant → unitary', 'murukku', '1,000 → 750', '1,000 → 1,125', '1,000 → 1,000',
         'Price rises and total expenditure on the good falls. Demand is', '(a) elastic (b) inelastic (c) unitary (d) perfectly inelastic. Ans (a)')
    C.append(card('c10-te', T[9],
        'Total-expenditure (outlay) method: what is the rule?',
        '<div class="lt">TE = P × Q. Compare TE before and after the price change.</div>' +
        ul('P and TE move in <b>opposite</b> directions → elastic (&gt; 1)', 'P and TE move the <b>same</b> way → inelastic (&lt; 1)',
           'TE <b>unchanged</b> → unitary (= 1)', 'The method tells only &gt; 1, = 1 or &lt; 1'),
        ex('Murukku rises from ₹20 to ₹25 a pack. Classify demand if sales change from 50 packs to (i) 30 (ii) 45 (iii) 40.',
           [f'TE before = 20 × 50 = ₹{num(TEc[0][0] * TEc[0][2], 0)}'] +
           [f'({r}) 25 × {c[3]} = ₹{num(v[1], 0)} → {v[2]}' for r, c, v in zip(('i', 'ii', 'iii'), TEc, verdict)],
           f'(i) {verdict[0][2]} · (ii) {verdict[1][2]} · (iii) {verdict[2][2]}'),
        note=f'Schedule ₹10, 8, 6, 4 with 20, 30, 40, 50 units: TE {", ".join(str(t) for t in tes)} → elastic, unitary, inelastic down the line.'))

    t_before, t_after = 200000 / 20, 175000 / 25
    near(t_before, 10000); near(t_after, 7000)
    e_bus = pct(t_after, t_before) / pct(25, 20)
    near(pct(t_after, t_before), -30); near(abs(e_bus), 1.2)
    cite('After the city bus fare was raised from ₹20 to ₹25', 'its daily ticket revenue on a route fell from ₹2,00,000 to ₹1,75,000',
         'Before: 2,00,000 ÷ 20 = 10,000 tickets; after: 1,75,000 ÷ 25 = 7,000 tickets', 'e d = 1.2')
    C.append(card('c10-te-case', T[9],
        'Case: a fare rise and a fall in revenue. How do you judge elasticity, and find the quantities?',
        ul('Revenue of the seller = <b>TE</b> of the buyers', 'Fare ↑ and revenue ↓ → <b>opposite</b> → elastic',
           '<b>Quantity</b> = revenue ÷ price, before and after'),
        ex('A bus fare rises from ₹20 to ₹25; daily ticket revenue falls from ₹2,00,000 to ₹1,75,000. (i) Elasticity by the TE method? (ii) Tickets before and after?',
           ['(i) price ↑, TE ↓ → elastic',
            f'(ii) {rs(200000, 0)} ÷ 20 = {num(t_before, 0)}; {rs(175000, 0)} ÷ 25 = {num(t_after, 0)}',
            f'Check: %ΔQ = {g(pct(t_after, t_before))}%, %ΔP = {g(pct(25, 20))}% → {ed} = {g(abs(e_bus))}'],
           f'Elastic; {num(t_before, 0)} → {num(t_after, 0)} tickets ({ed} = {g(abs(e_bus))})')))

    cite('Naughty Students Spend Nights Playing Holi Past Time', 'Nature of the good', 'Close substitutes', 'Share of income', 'Number of uses',
         'Postponement', 'Habits', 'Price level', 'Time period', 'A: Demand for salt is price inelastic. R: Salt has many close substitutes. Ans (c)')
    C.append(card('c10-factors', T[9],
        'What <b>factors</b> affect the price elasticity of demand?',
        ul('<b>Nature</b>: necessities inelastic, luxuries elastic', '<b>Substitutes</b>: many → elastic', '<b>Share of income</b>: tiny (salt) inelastic',
           '<b>Number of uses</b>: many → elastic', '<b>Postponement</b>: urgent needs inelastic', '<b>Habits</b>: inelastic',
           '<b>Price level</b>: very cheap or very costly → inelastic', '<b>Time period</b>: longer → more elastic') +
        mn('"Naughty Students Spend Nights Playing Holi Past Time"'),
        ex('A: Demand for salt is price inelastic. R: Salt has many close substitutes. ' + AR,
           ['A is true: salt is a necessity with a tiny share of income', 'R is false: salt has no close substitute'],
           '(c)')))

    # ---------------- 🪤 trap cards ----------------
    cite('"TU is maximum when MU is zero" — not when MU is maximum')
    C.append(trap('t10-tumax', T[0],
        work('Kavin\'s TU: 20, 36, 48, 56, 60, 60, 56. At how many glasses is TU maximum?',
             [f'MU = {", ".join(g(m) for m in MU)}', f'MU is highest ({MU[0]}) at the 1st glass', 'Answer: TU is maximum at 1 glass']),
        'TU keeps rising as long as MU is positive; it is maximum where MU = 0, not where MU is largest.',
        f'MU = 0 at the 6th glass → TU is maximum = <b>{max(TU)} utils at 6 glasses</b>.'))

    cite('Compare MU ÷ price', 'not MU alone')
    C.append(trap('t10-ratio', T[1],
        work('Ananya at (3, 4): last idli MU = 50 (₹10), last coffee MU = 25 (₹5). Is she in equilibrium?',
             [f'{MUx} = 50 &gt; {MUy} = 25', 'Idli gives more utility', 'Answer: no, she should buy more idli']),
        'Compare MU per rupee, not MU: a costly good with a higher MU may give the same utility per rupee.',
        f'50/10 = <b>5</b> = 25/5 and she spends exactly ₹50 → <b>yes, equilibrium</b> (TU {tu_best}).'))

    cite('A fall in the price of the good on the vertical axis makes the line steeper', 'not flatter')
    C.append(trap('t10-py', T[2],
        work('150x + 100y = 600. The price of Y (vertical axis) falls to ₹75. What happens to the slope?',
             ['Y is cheaper', 'A cheaper good flattens the line', f'Answer: slope becomes flatter than {g(b0[2])}']),
        f'|slope| = {Px}/{Py} rises when {Py} falls: recompute −{Px}/{Py} instead of guessing.',
        f'Slope = −150/75 = <b>{g(b2[2])}</b> (was {g(b0[2])}): <b>steeper</b>; the line rotates out about the x-intercept.'))

    cite('"A fall in the price of tea increases the demand for tea" is wrong wording', 'The price of the good itself never shifts its own demand curve')
    C.append(trap('t10-own', T[7],
        work('The price of tea falls. Show the effect on the demand for tea.',
             ['Lower price → people buy more tea', 'More tea demanded = increase in demand', 'Answer: the tea demand curve shifts right']),
        'The own price never shifts its own demand curve; it causes a movement along it.',
        '<b>Extension</b> of demand (a movement down the same curve): an increase in <b>quantity demanded</b>. A cheaper complement (sugar) would shift it right.'))

    q_wrong = 140 * (1 - 0.4)
    qo = 140 / 1.4
    near(qo, 100)
    cite('Q 1 = Q × 1.40 → 140 = 1.4Q → Q = 140 ÷ 1.4 = 100 units')
    C.append(trap('t10-base', T[8],
        work(f'{ed} = 2. Price falls from ₹25 to ₹20 and quantity demanded becomes 140 units. Find the original quantity.',
             ['%ΔP = 20%, so %ΔQ = 2 × 20 = 40%', f'Original Q = 140 − 40% of 140 = {g(q_wrong)}']),
        'The 40% is measured on the ORIGINAL quantity, not on 140; and a price fall raises Q, so the original is smaller.',
        f'140 = Q × 1.40 ⇒ Q = 140 ÷ 1.4 = <b>{g(qo)} units</b>. Check: (140 − 100)/100 = 40%, 40 ÷ 20 = 2 ✓'))

    e_iii = abs(pct(40, 50) / pct(25, 20))
    near(e_iii, 0.8)
    cite('Use the method the question names', 'in case (iii) TE is unchanged, yet 20% ÷ 25% = 0.8')
    C.append(trap('t10-method', T[9],
        work('Using the total-expenditure method: murukku rises from ₹20 to ₹25 and sales fall from 50 to 40 packs. Classify demand.',
             ['%ΔQ = −20%, %ΔP = 25%', f'{ed} = 20 ÷ 25 = {g(e_iii)} &lt; 1', 'Answer: inelastic']),
        'The question names the TE method; the percentage method can differ near 1 for big price changes.',
        f'TE: 20 × 50 = ₹1,000 → 25 × 40 = ₹1,000: unchanged → <b>unitary elastic</b>.'))

    return C
