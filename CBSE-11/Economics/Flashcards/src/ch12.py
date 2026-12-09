"""Ch 12 The Theory of the Firm under Perfect Competition: revision cards. Every number (revenue schedules, the Diya Craft
equilibrium table, the TR–TC practice, Ponni Notebooks' output and profit at four prices from the Ch 11 cost function, market
supply, elasticity of supply) is computed here and tied to what the verified Notes (Economics/src/frag/ch12_detail.html) print
with h.near(...); facts and MCQ/A–R answers are tied with h.cite(...). Trap cards come from the Notes' 🪤 boxes."""

CH = 12
TITLE = 'The Theory of the Firm under Perfect Competition'
UNIT = '6'
TOPICS = [
    ('Perfect competition', '12-1-perfect-competition-defining-features'),
    ('Revenue: TR, AR and MR', '12-2-revenue-tr-ar-and-mr'),
    ('Revenue when price falls', '12-3-revenue-when-price-falls-as-more-is-sold-be'),
    ('Profit and producer\'s equilibrium', '12-5-producer-s-equilibrium-the-mr-mc-approach'),
    ('Shut-down and break-even points', '12-6-condition-3-shut-down-point-and-break-even-'),
    ('Supply curve of a firm', '12-7-the-supply-curve-of-a-firm'),
    ('Supply: law, determinants, market supply', '12-8-supply-schedule-law-determinants-and-market'),
    ('Movement vs shift of supply', '12-9-movement-along-vs-shift-of-the-supply-curve'),
    ('Price elasticity of supply', '12-10-price-elasticity-of-supply-percentage-meth'),
]

GAPS = {
    'c12-features': '<b>Homogeneous</b> product',
    'c12-rev': 'TR<sub>n−1</sub>',
    'c12-eq': '<b>MC rising</b>',
    'c12-shut': '<b>minimum AVC</b>',
    'c12-supplycurve': '<b>from and above the minimum AVC</b>',
    'c12-es': '(ΔQ/ΔP) × (P/Q)',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work, near, g, fr, rs, num = h.card, h.ex, h.trap, h.work, h.near, h.g, h.fr, h.rs, h.num
    N = 'ch12_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []
    L = lambda s: ', '.join(s)
    es = 'e<sub>s</sub>'

    def pct(new, old):
        return (new - old) / old * 100

    # ---------------- Perfect competition ----------------
    cite('Very large number of buyers and sellers', 'Homogeneous product', 'Free entry and exit', 'Perfect information', 'Many Homes, Free Info',
         'Which feature ensures that no firm can charge a higher price?', '(b) homogeneous product')
    C.append(card('c12-features', T[0],
        'State the four <b>features of perfect competition</b> and what each one causes.',
        ul('<b>Very many</b> buyers and sellers → no one can influence the price', '<b>Homogeneous</b> product → no firm can charge more',
           '<b>Free entry and exit</b> → only normal profit in the long run', '<b>Perfect information</b> → nobody pays more or sells for less') +
        mn('"Many Homes, Free Info" → every firm is a price-taker'),
        ex('Which feature ensures that no firm can charge a higher price? (a) free entry (b) homogeneous product (c) perfect mobility (d) few sellers.',
           ['Buyers cannot tell one seller\'s product from another\'s', 'So a firm charging more simply loses its buyers'],
           '(b) homogeneous product')))

    cite('every firm is a price-taker', 'If a firm charges above the market price it sells nothing', 'In Erode\'s turmeric market',
         'Selvam tried to sell at ₹2 above the board price and found no buyers', 'horizontal (perfectly elastic) line at the market price',
         'The industry demand curve slopes downward; only the demand curve facing one firm is horizontal')
    C.append(card('c12-pricetaker', T[0],
        'Why is a firm under perfect competition a <b>price-taker</b>? What does its demand curve look like?',
        ul('The <b>industry</b> (market demand and supply) sets the price; the firm accepts it',
           'Above the market price it sells <b>nothing</b>; at that price it can sell <b>any amount</b>, so it never charges less',
           'Demand facing the firm: <b>horizontal</b>, perfectly elastic, AR = MR = price; industry demand still slopes down'),
        ex('Erode turmeric: hundreds of farmers sell the same grade, follow the e-NAM price board, and anyone can start or stop growing. Selvam asked ₹2 above the board price and found no buyers. (i) Market form and two features? (ii) His demand curve?',
           ['(i) "hundreds of farmers" = many sellers · "same grade" = homogeneous · "price board" = perfect information',
            '(ii) above the market price he sells nothing'],
           'Perfect competition; a price-taker facing a horizontal (perfectly elastic) demand curve')))

    # ---------------- Revenue ----------------
    p = 20
    TR = [p * q for q in range(7)]
    MR = [TR[q] - TR[q - 1] for q in range(1, 7)]
    for v, pr in zip(TR, (0, 20, 40, 60, 80, 100, 120)): near(v, pr)
    for m in MR: near(m, 20)
    cite('TR = price × quantity = p × q', 'AR = TR ÷ q (= p, so AR is the price', 'in every market form', 'MR = ΔTR ÷ Δq = TR n − TR n−1 ; and TR = ΣMR',
         'Ravi sells tomatoes at the Koyambedu wholesale market', 'MR of the 4th kg = 80 − 60 = 20')
    C.append(card('c12-rev', T[1],
        'Define <b>TR</b>, <b>AR</b> and <b>MR</b> and give their formulae.',
        f'TR = p × q &nbsp;·&nbsp; AR = {fr("TR", "q")} = p &nbsp;·&nbsp; MR = {fr("ΔTR", "Δq")} = TR<sub>n</sub> − TR<sub>n−1</sub> &nbsp;·&nbsp; TR = ΣMR'
        '<div class="lt" style="margin-top:6px">AR = price in <b>every</b> market form; MR = AR = price only when the price is constant.</div>',
        ex('Ravi sells tomatoes at a fixed ₹20 per kg. Prepare TR, AR and MR for 0–6 kg.',
           [f'TR = 20q: {L(str(t) for t in TR)}', f'AR = TR ÷ q = {p} at every output', f'MR = ΔTR = {L(str(m) for m in MR)}'],
           f'AR = MR = price = ₹{p}; TR rises by ₹{p} per kg'),
        fig=h.fig(N, 0, 'Fig 12.1')))

    cite('If price is ₹15 and a firm sells 40 units, its AR and MR are', '(a) ₹15, ₹15', 'Passes through the origin', 'Upward-sloping straight line',
         'Slope = price', 'price line', 'A: The TR curve of a price-taking firm passes through the origin. R: The TR curve is a straight line because price is constant. Ans (b)')
    near(15 * 40 / 40, 15)
    C.append(card('c12-trline', T[1],
        'Describe the <b>TR</b> and <b>AR/MR</b> curves of a price-taking firm.',
        ul('<b>TR</b>: a straight line through the <b>origin</b> (no sale, no revenue), slope = <b>price</b>; a higher price gives a steeper line',
           '<b>AR = MR</b>: the same horizontal line at the price, the <b>price line</b> = the perfectly elastic demand facing the firm'),
        ex('A: The TR curve of a price-taking firm passes through the origin. R: The TR curve is a straight line because price is constant. ' + AR,
           ['Both statements are true', 'The origin is explained by "no sale, no revenue", not by the constant price'],
           '(b)'),
        note=f'MCQ: price ₹15, sales 40 units → AR = {15 * 40} ÷ 40 = ₹15 and MR = ₹15.',
        fig=h.fig(N, 1, 'Fig 12.2')))

    # ---------------- Revenue when price falls ----------------
    ar = [22 - 2 * q for q in range(1, 8)]
    tr = [ar[i] * (i + 1) for i in range(7)]
    mr = [tr[0]] + [tr[i] - tr[i - 1] for i in range(1, 7)]
    for v, pr in zip(tr, (20, 36, 48, 56, 60, 60, 56)): near(v, pr)
    for v, pr in zip(mr, (20, 16, 12, 8, 4, 0, -4)): near(v, pr)
    cite('price = 22 − 2q', 'TR is maximum (60) at 5–6 sarees, where MR = 0', 'MR falls faster than AR (by 4 per unit against 2)')
    C.append(card('c12-falling', T[2],
        'When price must fall to sell more, how do <b>TR, AR and MR</b> behave?',
        ul('<b>AR falls</b> → MR &lt; AR (MR falls twice as fast for a straight-line AR)', 'MR positive → TR rises at a <b>diminishing</b> rate',
           'MR = 0 → TR <b>maximum</b>', 'MR negative → TR falls; AR is never negative, MR can be'),
        ex('A saree seller\'s price = 22 − 2q (₹ hundred). Find AR, TR and MR for q = 1 to 7.',
           [f'AR = {L(str(a) for a in ar)}', f'TR = {L(str(t) for t in tr)}', f'MR = {L(g(m) for m in mr)}'],
           f'TR max = {max(tr)} at 5–6 sarees, where MR = 0'),
        fig=h.fig(N, 2, 'Fig 12.3')))

    cite('When MR is zero, TR is', '(b) maximum', 'MR constant → TR a straight line (perfect competition)')
    C.append(card('c12-trmr', T[2],
        'State the relationships <b>TR–MR</b> and <b>AR–MR</b>.',
        '<table class="cmp"><tr><th>When …</th><th>then …</th></tr>'
        '<tr><td>MR constant</td><td>TR a straight line</td></tr>'
        '<tr><td>MR falling, &gt; 0</td><td>TR rises at a diminishing rate</td></tr>'
        '<tr><td>MR = 0</td><td>TR <b>maximum</b></td></tr>'
        '<tr><td>MR &lt; 0</td><td>TR falls</td></tr>'
        '<tr><td>AR constant</td><td>MR = AR</td></tr>'
        '<tr><td>AR falling</td><td>MR &lt; AR</td></tr></table>',
        ex('When MR is zero, TR is (a) zero (b) maximum (c) minimum (d) falling.',
           ['TR stops rising when the next unit adds nothing', f'Saree seller: MR = 0 at the 6th, TR = {tr[5]} (the top)'],
           '(b) maximum'),
        fig=h.fig(N, 3, 'Fig 12.4')))

    # ---------------- Profit and equilibrium ----------------
    fd, oc = 50000, 50000 * 7 / 100
    near(oc, 3500)
    cite('Profit (π) = TR − TC', 'Normal profit is the minimum profit needed to keep the firm in its present business', 'super-normal (abnormal) profit',
         'If TR = TC, the firm earns exactly normal profit', 'Kavya puts ₹50,000 into her family\'s sweet shop instead of a fixed deposit at 7%',
         'Opportunity cost = ₹3,500 a year')
    C.append(card('c12-profit', T[3],
        'What are <b>normal</b> and <b>super-normal</b> profit? How is opportunity cost involved?',
        ul('<b>Profit</b> π = TR − TC', '<b>Normal profit</b>: the minimum needed to stay in the business = the entrepreneur\'s <b>opportunity cost</b>; it is counted in TC',
           'TR = TC → only normal profit · above it → <b>super-normal</b> (abnormal) profit',
           '<b>Opportunity cost</b>: the gain from the next best alternative forgone'),
        ex('Kavya puts ₹50,000 into her family\'s sweet shop instead of a fixed deposit at 7% (her best other option). What is her opportunity cost?',
           [f'Interest given up = 7% of {rs(fd, 0)}', f'= {rs(oc, 0)} a year'],
           f'{rs(oc, 0)} a year: the shop must return at least this')))

    mc = [30, 24, 14, 10, 8, 10, 14, 24, 36]; P, tfc = 24, 18
    tvc = [sum(mc[:q]) for q in range(10)]; tc = [tfc + v for v in tvc]; pf = [P * q - tc[q] for q in range(10)]
    for v, pr in zip(tc, (18, 48, 72, 86, 96, 104, 114, 128, 152, 188)): near(v, pr)
    for v, pr in zip(pf, (-18, -24, -24, -14, 0, 16, 30, 40, 40, 28)): near(v, pr)
    eq_pts = [q for q in range(1, 10) if mc[q - 1] == P]
    near(eq_pts[0], 2); near(eq_pts[1], 8)
    qe = [q for q in eq_pts if q < 9 and mc[q] > mc[q - 1]][0]
    near(qe, 8); near(tvc[8] / 8, 16.75); near(tc[8] / 8, 19); near((P - tc[8] / 8) * 8, 40)
    cite('Equal, Rising, Covered', '1. MR = MC', 'MC is rising (non-decreasing) at that output', 'p ≥ AVC', 'p ≥ AC',
         'Diya Craft, Kumbakonam, sells boxes of clay lamps in a competitive market at ₹24 a box', '₹30, 24, 14, 10, 8, 10, 14, 24, 36',
         'Equilibrium output = 8 boxes; profit = ₹40', 'Producer\'s equilibrium requires MR = MC and', '(b) MC rising')
    C.append(card('c12-eq', T[3],
        'State the three conditions of <b>producer\'s equilibrium</b> (MR = MC approach).',
        ul('<b>MR = MC</b> (under perfect competition p = MC)', '<b>MC rising</b> at that output: MC cuts MR from below',
           '<b>Price covers</b> AVC in the short run (p ≥ AVC) and AC in the long run (p ≥ AC)') +
        mn('"Equal, Rising, Covered"'),
        ex('Diya Craft sells at ₹24 a box; TFC ₹18; MC of boxes 1–9 = ₹30, 24, 14, 10, 8, 10, 14, 24, 36. Find the equilibrium output and profit.',
           [f'MR = MC = 24 at q = {eq_pts[0]} (MC falling ✗) and q = {eq_pts[1]} (MC rising ✓)',
            f'At q = 8: TC = 18 + {tvc[8]} = {tc[8]}; AVC = {g(tvc[8] / 8)} &lt; 24 ✓',
            f'Profit = TR − TC = {P * 8} − {tc[8]} = {pf[8]} = (24 − {g(tc[8] / 8)}) × 8'],
           f'{qe} boxes; profit ₹{pf[8]} (super-normal)'),
        note='Book note: NCERT first prints condition 3 as p &gt; AVC; the correct form is p ≥ AVC (as its summary says).',
        fig=h.fig(N, 4, 'Fig 12.5')))

    cite('the next unit adds more to revenue than to cost', 'A is a point of maximum loss', 'not maximum profit',
         'A: A firm is in equilibrium wherever MR = MC. R: Profit is maximum only where MC is rising at the output where MR = MC. Ans (d)')
    C.append(card('c12-eq-why', T[3],
        'Why are conditions 1 (MR = MC) and 2 (MC rising) both needed?',
        ul('<b>MR &gt; MC</b>: the next unit adds more to revenue than to cost → expand', '<b>MR &lt; MC</b>: the last unit lost money → cut output',
           'MR = MC can occur where MC is <b>falling</b>: just beyond it MC &lt; MR, so profit still rises → that point is <b>maximum loss</b>'),
        ex('A: A firm is in equilibrium wherever MR = MC. R: Profit is maximum only where MC is rising at the output where MR = MC. ' + AR,
           [f'Diya Craft: MR = MC at q = 2 too, where profit is at its lowest ({pf[2]})', 'So A is false; R is true'],
           '(d)')))

    trp = [0, 8, 16, 24, 32, 40, 48]; tcp = [10, 14, 17, 22, 30, 40, 54]
    prof = [a - b for a, b in zip(trp, tcp)]
    for v, pr in zip(prof, (-10, -6, -1, 2, 2, 0, -6)): near(v, pr)
    near(tcp[4] - tcp[3], 8)
    cite('Profit is maximum where the vertical gap TR − TC is largest', 'TR for 0–6 units: 0, 8, 16, 24, 32, 40, 48 and TC: 10, 14, 17, 22, 30, 40, 54',
         'output 4 (MC of 4th unit = 8 = MR, MC rising; profit ₹2)')
    C.append(card('c12-trtc', T[3],
        'Producer\'s equilibrium by the <b>TR–TC approach</b>.',
        ul('Profit = TR − TC at each output', 'Equilibrium where the <b>vertical gap TR − TC is largest</b> (TR above TC)',
           'There the slopes of TR and TC are equal: MR = MC', 'Same answer as the MR = MC approach'),
        ex('TR for 0–6 units: 0, 8, 16, 24, 32, 40, 48; TC: 10, 14, 17, 22, 30, 40, 54. Find profit, the price and the equilibrium output.',
           [f'Profit = {L(g(x) for x in prof)}', 'Price = TR ÷ q = ₹8', f'Profit ₹{max(prof)} at 3 and 4 units; MC of the 4th = {tcp[4]} − {tcp[3]} = {tcp[4] - tcp[3]} = MR, MC rising'],
           f'Output 4 units; profit ₹{max(prof)}'),
        fig=h.fig(N, 5, 'Fig 12.6')))

    tmc = [160, 150, 120, 130, 150, 190]; tp_ = 150
    hits = [i + 1 for i, m in enumerate(tmc) if m == tp_]
    near(hits[0], 2); near(hits[1], 5)
    cite('A Tiruppur T-shirt unit sells at ₹150 each', '160, 150, 120, 130, 150, 190', 'MR = MC = ₹150 at the 2nd and the 5th hundred',
         'price ₹150 < minimum AVC ₹170, so it should shut down in the short run')
    C.append(card('c12-eq-case', T[3],
        'Case drill: MR = MC at <b>two outputs</b> and a minimum AVC is given. How do you decide?',
        ul('Find every output where <b>MR = MC</b>', 'Keep the one where <b>MC is rising</b> (the next unit costs more than it earns)',
           'Then test <b>p ≥ min AVC</b>; if not, produce nothing in the short run'),
        ex('A T-shirt unit sells at ₹150. MC per shirt for the 1st–6th hundred: 160, 150, 120, 130, 150, 190. (i) Where is MR = MC? (ii) Equilibrium? (iii) Produce if min AVC is ₹170?',
           [f'(i) MC = 150 at the {hits[0]}nd and {hits[1]}th hundred',
            '(ii) at 500 MC is rising (130 → 150 → 190); at 200 it is falling', '(iii) ₹150 &lt; ₹170: price does not cover AVC'],
           '(i) 200 and 500 · (ii) 500 T-shirts · (iii) No: shut down')))

    # ---------------- Shut-down and break-even ----------------
    pTFC = 400
    ptvc = lambda q: 300 * q - 70 * q ** 2 + 10 * q ** 3
    ptc = [pTFC + ptvc(q) for q in range(9)]
    def choose(price):
        best = max(price * q - ptc[q] for q in range(9))
        q = max(q for q in range(9) if price * q - ptc[q] == best)
        return q, best
    res = {pr: choose(pr) for pr in (440, 280, 180, 140)}
    for pr, (qq, pp) in zip(res, ((6, 800), (5, 0), (4, -400), (0, -400))):
        near(res[pr][0], qq); near(res[pr][1], pp)
    loss3 = 140 * 3 - ptc[3]
    near(loss3, -520)
    cite('the point of minimum AVC', 'where MC cuts AVC', 'At this point the firm\'s loss equals TFC whether it produces or not',
         'p = minimum AC', 'where MC cuts AC', 'In the short run a firm shuts down if price is below the minimum of', '(c) AVC',
         'The break-even point is where price equals', '(b) min AC')
    C.append(card('c12-shut', T[4],
        'Define the <b>shut-down point</b> and the <b>break-even point</b>.',
        ul('<b>Shut-down point</b>: price = <b>minimum AVC</b> (where MC cuts AVC); below it the firm produces nothing; at it the loss = TFC either way (long run: min LRAC)',
           '<b>Break-even point</b>: price = <b>minimum AC</b> (where MC cuts AC); TR = TC, only <b>normal profit</b>'),
        ex('In the short run a firm shuts down if price is below the minimum of (a) AC (b) AFC (c) AVC (d) MC.',
           ['TFC must be paid even at zero output', 'Producing is worth it only if revenue at least covers variable cost'],
           '(c) AVC'),
        fig=h.fig('ch12_cheat', 1, 'shut-down')))

    rows = ''.join(f'<tr><td>₹{pr}</td><td>{q}</td><td>{num(pr * q, 0)}</td><td>{num(ptc[q], 0)}</td><td>{num(pp, 0)}</td></tr>' for pr, (q, pp) in res.items())
    cite('Ponni Notebooks (Chapter 11 cost table: TFC ₹400', 'producing 3 cartons would lose ₹520',
         'A: In the short run a firm may continue production even when it suffers a loss. R: In the short run fixed costs have to be paid even if output is zero. Ans (a)')
    C.append(card('c12-ponni', T[4],
        'Ponni Notebooks (TFC ₹400, min AVC ₹180, min AC ₹280): what does it produce, and earn, at ₹440, ₹280, ₹180 and ₹140?',
        f'<table class="cmp"><tr><th>Price</th><th>q</th><th>TR</th><th>TC</th><th>Profit</th></tr>{rows}</table>' +
        ul('₹440 &gt; AC: super-normal profit · ₹280 = min AC: <b>break-even</b>', '₹180 = min AVC: <b>shut-down point</b>, loss = TFC · ₹140 &lt; AVC: produce 0'),
        ex('A: In the short run a firm may continue production even when it suffers a loss. R: In the short run fixed costs have to be paid even if output is zero. ' + AR,
           [f'At ₹180 it produces 4 with loss {rs(-res[180][1], 0)} = TFC: no worse than shutting down', 'TFC is paid anyway, so any price ≥ AVC is worth taking: R explains A'],
           '(a)'),
        note=f'At ₹140, MC of the 3rd carton equals the price, but producing 3 would lose {rs(-loss3, 0)} &gt; TFC.'))

    # ---------------- Supply curve of a firm ----------------
    sched = {}
    for pr in (180, 280, 440, 660, 940):
        sched[pr] = choose(pr)[0]
    for pr, qq in zip(sched, (4, 5, 6, 7, 8)): near(sched[pr], qq)
    cite('the rising part of the SMC curve from and above the minimum AVC', 'together with zero output for all prices below minimum AVC',
         'the rising part of the LRMC curve from and above the minimum LRAC', 'The short-run supply curve of a firm is the rising part of', '(b) MC above min AVC')
    C.append(card('c12-supplycurve', T[5],
        'What is the <b>supply curve of a firm</b> in the short run and in the long run?',
        ul('<b>Short run</b>: the rising part of SMC <b>from and above the minimum AVC</b>, plus zero output at every price below min AVC',
           '<b>Long run</b>: the rising part of LRMC from and above min LRAC, plus zero output below',
           'Each price is matched with the output where p = MC on the rising MC'),
        ex('Ponni Notebooks: read its supply schedule from p = MC on the rising MC (min AVC ₹180).',
           ['Below ₹180: 0 cartons', ' · '.join(f'₹{pr} → {qq}' for pr, qq in sched.items())],
           'Upward-sloping: 4, 5, 6, 7, 8 cartons as price rises from ₹180 to ₹940'),
        trap='The supply curve is not the whole MC curve: the falling part and the part below min AVC are left out.',
        fig=h.fig(N, 6, 'Fig 12.7')))

    # ---------------- Supply: law, determinants, market ----------------
    cite('Supply is the quantity of a good that a firm is willing and able to offer for sale at a given price during a given period',
         'quantity supplied rises when price rises and falls when price falls', 'a higher price covers the higher MC of extra output',
         'Name the change: price of sugar rises and mills offer more sugar.', 'Expansion of supply (movement along the curve).')
    C.append(card('c12-law', T[6],
        'Define <b>supply</b> and state the <b>law of supply</b>. Why does the supply curve slope upward?',
        '<div class="lt"><b>Supply</b> = the quantity a firm is <b>willing and able</b> to offer for sale at a given price during a given period.</div>' +
        ul('<b>Law</b>: other things unchanged, quantity supplied rises with price and falls with price',
           '<b>Why</b>: a higher price is needed to cover the <b>rising MC</b> of extra output (supply = rising MC); higher profit draws new firms'),
        ex('Name the change: the price of sugar rises and mills offer more sugar.',
           ['Only the own price changed', 'More is offered along the same supply curve'],
           'Expansion of supply (movement along the curve)')))

    cite('Technological progress', 'Prices of inputs', 'Unit tax / subsidy', 'Number of firms', 'Prices of other goods', 'Goals of the firm; expectations',
         'A: A unit tax shifts the supply curve of a firm to the left. R: A unit tax raises the marginal cost of the firm at every level of output. Ans (a)',
         'An increase in the wage rate leads to', '(c) a leftward shift')
    C.append(card('c12-determinants', T[6],
        'What are the <b>determinants of supply</b> (other than own price), and which way does each shift it?',
        ul('<b>Technology</b> improves → MC falls → right', '<b>Input prices</b> rise → MC rises → left', '<b>Unit tax</b> → MC and AC up by t → left; <b>subsidy</b> → right',
           '<b>More firms</b> → market supply right', '<b>Price of other goods</b> (same land) rises → left', '<b>Goals</b>; <b>expected</b> price rise → less now'),
        ex('A: A unit tax shifts the supply curve of a firm to the left. R: A unit tax raises the marginal cost of the firm at every level of output. ' + AR,
           ['A tax of ₹t per unit adds t to MC at every output', 'Higher MC → less supplied at each price: R explains A'],
           '(a)'),
        note='NCERT 4.5 discusses only technology and input prices; CBSE also credits tax, number of firms, other goods, goals and expectations.'))

    SA = lambda p_: 2 * (p_ - 20) if p_ >= 20 else 0
    SB = lambda p_: 3 * (p_ - 30) if p_ >= 30 else 0
    ms = {p_: SA(p_) + SB(p_) for p_ in (15, 25, 35, 50)}
    for p_, pr in zip(ms, (0, 10, 45, 120)): near(ms[p_], pr)
    near(5 * 35 - 130, ms[35])
    three = [3 * x for x in (0, 0, 3, 6, 9)]
    for v, pr in zip(three, (0, 0, 9, 18, 27)): near(v, pr)
    cite('Firm A supplies nothing below ₹20 and 2(p − 20) units', 'firm B supplies nothing below ₹30 and 3(p − 30) units',
         '= 2(p − 20) + 3(p − 30) = 5p − 130 for p ≥ 30', 'kink at ₹30', 'Market supply is the', '(b) horizontal sum of individual supplies')
    C.append(card('c12-market', T[6],
        'How is <b>market supply</b> obtained from the supply of firms?',
        ul('<b>Add the quantities</b> all firms supply <b>at each price</b> (not the prices)', 'On a diagram: <b>horizontal summation</b>',
           'Kink where another firm starts supplying'),
        ex('Firm A supplies 2(p − 20) units at p ≥ ₹20; firm B 3(p − 30) at p ≥ ₹30. Find market supply at ₹15, 25, 35, 50 and the function.',
           [' · '.join(f'₹{p_}: {SA(p_)} + {SB(p_)} = {ms[p_]}' for p_ in ms),
            '20 ≤ p &lt; 30: S = 2p − 40 · p ≥ 30: S = 5p − 130'],
           ' · '.join(f'₹{p_} → {ms[p_]}' for p_ in ms)),
        note=f'Three identical firms each supplying 0, 0, 3, 6, 9 at ₹1–5 → market {L(str(x) for x in three)}.',
        fig=h.fig(N, 7, 'Fig 12.8')))

    # ---------------- Movement vs shift ----------------
    cite('Expansion (price ↑, quantity supplied ↑) / contraction (price ↓, quantity supplied ↓)', 'Increase in supply (shift right) / decrease in supply (shift left)',
         'Groundnut farmers in Gujarat sell more after the mandi price rises', 'The government gives a subsidy per kg of solar-dried fish',
         'Several cement plants close after a coal shortage raises fuel costs')
    C.append(card('c12-move-shift', T[7],
        'Distinguish a <b>movement along</b> the supply curve from a <b>shift</b> of it.',
        '<table class="cmp"><tr><th>Basis</th><th>Movement</th><th>Shift</th></tr>'
        '<tr><td>Cause</td><td>Own price</td><td>Other factors</td></tr>'
        '<tr><td>Names</td><td>Expansion / contraction</td><td>Increase (right) / decrease (left)</td></tr>'
        '<tr><td>Called</td><td>Change in quantity supplied</td><td>Change in supply</td></tr>'
        '<tr><td>Curve</td><td>Same curve</td><td>New curve</td></tr></table>',
        ex('Movement or shift? (a) Groundnut farmers sell more after the mandi price rises. (b) A subsidy per kg of solar-dried fish. (c) Cement plants close after a coal shortage raises fuel costs.',
           ['(a) own price rose → movement', '(b) subsidy lowers MC → shift right', '(c) higher input price, fewer firms → shift left'],
           '(a) expansion · (b) increase in supply · (c) decrease in supply'),
        fig=h.fig(N, 8, 'Fig 12.9')))

    # ---------------- Elasticity of supply ----------------
    e1 = pct(3000, 2000) / pct(500, 400); e2 = pct(400, 500) / pct(60, 80)
    near(e1, 2); near(e2, 0.8)
    near(25 / 10, 2.5)
    cite('e s = percentage change in quantity supplied ÷ percentage change in price', 'where P and Q are the original price and quantity',
         'e s is positive (price and quantity move together) and has no units', 'Price of a bag of cement rises from ₹400 to ₹500',
         'from 2,000 to 3,000 bags', 'e s = 50 ÷ 25 = 2 (more than unit elastic)', 'e s = (−20) ÷ (−25) = 0.8')
    C.append(card('c12-es', T[8],
        'Price elasticity of supply by the <b>percentage method</b>: formula.',
        f'{es} = {fr("% change in quantity supplied", "% change in price")} = (ΔQ/ΔP) × (P/Q)'
        '<div class="lt" style="margin-top:6px">P, Q = <b>original</b> values. Always <b>positive</b> (P and Q move together); no units. A negative answer means a sign slip.</div>',
        ex('Cement rises from ₹400 to ₹500 a bag; quantity supplied rises from 2,000 to 3,000 bags. Find e<sub>s</sub>.',
           [f'%ΔQ = 1,000 ÷ 2,000 × 100 = {g(pct(3000, 2000))}%', f'%ΔP = 100 ÷ 400 × 100 = {g(pct(500, 400))}%', f'{es} = {g(pct(3000, 2000))} ÷ {g(pct(500, 400))} = {g(e1)}'],
           f'{g(e1)}: more than unit elastic'),
        note=f'Bananas ₹80 → ₹60, 500 → 400 dozen: (−20) ÷ (−25) = {g(e2)}: both negative, e<sub>s</sub> positive.'))

    cite('Perfectly inelastic', 'Less than unit elastic', 'Unit elastic', 'More than unit elastic', 'Perfectly elastic',
         'A straight-line supply curve passing through the origin has e s', '(c) = 1', 'e s = Mq 0 ÷ Oq 0')
    C.append(card('c12-es-degrees', T[8],
        'Degrees of elasticity of supply, and the <b>geometric</b> rule for a straight-line supply curve.',
        f'<table class="cmp"><tr><th>{es}</th><th>Name</th><th>Line</th></tr>'
        '<tr><td>0</td><td>Perfectly inelastic</td><td>Vertical</td></tr>'
        '<tr><td>&lt; 1</td><td>Less than unit</td><td>Meets Q-axis</td></tr>'
        '<tr><td>= 1</td><td>Unit elastic</td><td>Through origin</td></tr>'
        '<tr><td>&gt; 1</td><td>More than unit</td><td>Meets P-axis</td></tr>'
        '<tr><td>∞</td><td>Perfectly elastic</td><td>Horizontal</td></tr></table>',
        ex('A straight-line supply curve passing through the origin has e<sub>s</sub> (a) = 0 (b) &lt; 1 (c) = 1 (d) &gt; 1.',
           [f'{es} = Mq<sub>0</sub> ÷ Oq<sub>0</sub>', 'Through the origin M = O, so Mq<sub>0</sub> = Oq<sub>0</sub>, whatever the slope'],
           '(c) = 1'),
        fig=h.fig(N, 9, 'Fig 12.10')))

    e3, q0 = 1.5, 600
    dq = e3 * pct(24, 20); q1 = q0 * (1 + dq / 100)
    near(dq, 30); near(q1, 780)
    e5 = 0.5; dp5 = pct(1100, 1000) / e5; p5 = 50 * (1 + dp5 / 100)
    near(dp5, 20); near(p5, 60)
    cite('e s = 1.5. A firm supplies 600 units at ₹20. How much will it supply at ₹24?', 'New quantity = 780 units',
         'New price = 50 + 20% of 50 = ₹60')
    C.append(card('c12-es-missing', T[8],
        'Elasticity of supply is given: how do you find a <b>missing quantity</b> or <b>price</b>?',
        f'%ΔQ = {es} × %ΔP &nbsp;·&nbsp; %ΔP = %ΔQ ÷ {es} &nbsp;·&nbsp; new value = original × (1 ± %/100)',
        ex(f'{es} = 1.5. A firm supplies 600 units at ₹20. How much at ₹24?',
           [f'%ΔP = 4 ÷ 20 × 100 = {g(pct(24, 20))}%', f'%ΔQ = 1.5 × {g(pct(24, 20))} = {g(dq)}% → ΔQ = {g(q0 * dq / 100)}', f'New Q = 600 + {g(q0 * dq / 100)} = {g(q1)}'],
           f'{g(q1)} units'),
        note=f'Missing price: {es} = 0.5, Q 1,000 → 1,100 at ₹50 → %ΔP = 10 ÷ 0.5 = {g(dp5)}% → ₹{g(p5)}.'))

    q1r, q2r = 2000 / 20, 3000 / 25
    e6 = pct(q2r, q1r) / pct(25, 20)
    near(q1r, 100); near(q2r, 120); near(e6, 0.8)
    cite('A firm earns ₹2,000 when the price is ₹20', 'its revenue becomes ₹3,000', 'Q 1 = 2,000 ÷ 20 = 100; Q 2 = 3,000 ÷ 25 = 120', 'e s = 0.8')
    C.append(card('c12-es-revenue', T[8],
        'Revenue figures are given instead of quantities. How do you find e<sub>s</sub>?',
        f'Q = {fr("TR", "P")} for each price, then {es} = %ΔQ ÷ %ΔP',
        ex('A firm earns ₹2,000 at a price of ₹20; at ₹25 its revenue is ₹3,000. Find e<sub>s</sub>.',
           [f'Q<sub>1</sub> = 2,000 ÷ 20 = {g(q1r)}; Q<sub>2</sub> = 3,000 ÷ 25 = {g(q2r)}', f'%ΔQ = {g(pct(q2r, q1r))}%; %ΔP = {g(pct(25, 20))}%',
            f'{es} = {g(pct(q2r, q1r))} ÷ {g(pct(25, 20))} = {g(e6)}'],
           f'{g(e6)}: less than unit elastic')))

    # ---------------- 🪤 trap cards ----------------
    cite('MR = MC on the falling part of MC is not equilibrium')
    C.append(trap('t12-mrmc', T[3],
        work('Diya Craft (p = ₹24; MC of boxes 1–9 = 30, 24, 14, 10, 8, 10, 14, 24, 36). Find the equilibrium output.',
             ['MR = MC = 24 first at the 2nd box', 'Equilibrium: MR = MC', 'Answer: 2 boxes']),
        'At the 2nd box MC is falling; producing more still adds more to revenue than to cost. That point is maximum loss.',
        f'MR = MC with MC <b>rising</b> at the 8th box: profit {rs(pf[8], 0)} (at 2 boxes profit is {rs(pf[2], 0)}). Equilibrium = <b>8 boxes</b>.'))

    cite('The supply curve is not the whole MC curve')
    C.append(trap('t12-wholemc', T[5],
        work('Ponni Notebooks: how many cartons will it supply at ₹140 a carton? (MC of the 3rd carton = ₹140, min AVC ₹180)',
             ['Supply curve = MC curve', 'MC = 140 at the 3rd carton', 'Answer: 3 cartons']),
        'Below minimum AVC the firm supplies nothing: the supply curve is only the rising MC from min AVC upward.',
        f'₹140 &lt; min AVC ₹180 → supply <b>0</b>. Producing 3 would lose {rs(-loss3, 0)}, more than the TFC of ₹400.'))

    cite('A: A fall in the price of a good causes a decrease in supply. R: Supply curve slopes upward. Ans (d)', '= movement (own price)')
    C.append(trap('t12-decrease', T[7],
        work('The price of groundnut falls. Name the change in supply.',
             ['Farmers offer less groundnut', 'Less supplied = decrease in supply', 'Answer: the supply curve shifts left']),
        'A change in the good\'s own price causes a movement along the curve, not a shift.',
        '<b>Contraction</b> of supply (a fall in quantity supplied along the same curve). A "decrease in supply" (shift left) needs another factor, e.g. a higher input price.'))

    e_wrong = (1000 / 3000 * 100) / (100 / 500 * 100)
    cite('Always divide by the original P and Q')
    C.append(trap('t12-base', T[8],
        work('Cement: ₹400 → ₹500, supply 2,000 → 3,000 bags. Find e<sub>s</sub>.',
             [f'%ΔQ = 1,000 ÷ 3,000 × 100 = {g(1000 / 3000 * 100, 2)}%', f'%ΔP = 100 ÷ 500 × 100 = {g(100 / 500 * 100)}%', f'{es} = {g(e_wrong, 2)}']),
        'The new values were used as the base. Divide by the ORIGINAL price and quantity.',
        f'%ΔQ = 1,000 ÷ 2,000 = 50%; %ΔP = 100 ÷ 400 = 25% → {es} = <b>{g(e1)}</b>'))

    C.append(trap('t12-industry', T[0],
        work('Draw the demand curve under perfect competition.',
             ['Firms are price-takers', 'So demand is perfectly elastic', 'Answer: the industry demand curve is horizontal']),
        'Only the demand curve facing ONE firm is horizontal; the industry demand curve slopes downward.',
        'Industry: <b>downward-sloping</b> demand (sets the price with supply). Firm: <b>horizontal</b> price line at that price (AR = MR = p).'))

    return C
