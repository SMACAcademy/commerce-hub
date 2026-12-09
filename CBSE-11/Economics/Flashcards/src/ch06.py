"""Ch 6 Correlation: revision cards. Every r and r_s on a card is COMPUTED here from the data of the verified Notes
(Economics/src/frag/ch06_detail.html) and tied to the figure they print with h.near(...); facts, MCQ and Assertion–Reason
answers are tied to the Notes with h.cite(...). Trap cards come from the Notes' 🪤 boxes and the cheat sheet's "Classic traps"."""
import math
from decimal import Decimal, ROUND_HALF_UP

CH = 6
TITLE = 'Correlation'
UNIT = '3'
TOPICS = [
    ('Meaning of correlation', '6-1-what-correlation-studies'),
    ('Types and degrees', '6-2-types-and-degrees-of-correlation'),
    ('Scatter diagram', '6-3-scatter-diagram'),
    ("Karl Pearson's r", '6-4-karl-pearson-s-coefficient-of-correlation-r'),
    ('Properties of r', '6-5-properties-of-r'),
    ("Spearman's rank correlation", '6-6-spearman-s-rank-correlation'),
    ('Pearson or Spearman', '6-7-pearson-or-spearman-which-one'),
    ('Interpreting r', '6-8-interpreting-r-and-why-correlation-is-not-ca'),
]

GAPS = {
    'c06-actual': '√(Σx<sup>2</sup>) × √(Σy<sup>2</sup>)',
    'c06-cov': 'σ<sub>x</sub> σ<sub>y</sub>',
    'c06-rs': '6ΣD<sup>2</sup>',
    'c06-ties': '<b>m = 3 → 2</b>',
    'c06-props': '<b>−1 ≤ r ≤ +1</b>',
    'c06-origin': '<b>same sign</b>',
    'c06-types': '<b>opposite</b>',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def hu(x, d=2):
    return float(Decimal(repr(x)).quantize(Decimal(1).scaleb(-d), ROUND_HALF_UP))


def pearson(X, Y):
    n = len(X); mx, my = sum(X) / n, sum(Y) / n
    sxy = sum((a - mx) * (b - my) for a, b in zip(X, Y))
    sxx = sum((a - mx) ** 2 for a in X); syy = sum((b - my) ** 2 for b in Y)
    return sxy / math.sqrt(sxx * syy)


def ranks(v):
    """rank 1 = highest value; tied values get the average of the places they share"""
    order = sorted(v, reverse=True)
    return [sum(i + 1 for i, o in enumerate(order) if o == x) / order.count(x) for x in v]


def spearman(R1, R2, corr=0.0):
    n = len(R1); d2 = sum((a - b) ** 2 for a, b in zip(R1, R2))
    return 1 - 6 * (d2 + corr) / (n ** 3 - n), d2


def tiecorr(v):
    return sum((m ** 3 - m) / 12 for m in (v.count(x) for x in set(v)) if m > 1)


def cards(h):
    card, ex, trap, work, fr, near, num = h.card, h.ex, h.trap, h.work, h.fr, h.near, h.num
    N = 'ch06_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    r2 = lambda x: num(hu(x), 2)
    r3 = lambda x: num(hu(x, 3), 3)
    w = lambda x: num(x, 0)
    sg = lambda x: ('+' if x > 0 else '') + num(x, 0 if float(x).is_integer() else 2)
    g = h.g
    C = []

    # the Madurai sweet shop, used by every Pearson method
    X = [20, 30, 40, 50, 60, 70, 80]; Y = [300, 500, 400, 700, 600, 900, 800]; n = 7
    mx, my = sum(X) / n, sum(Y) / n
    sxy = sum((a - mx) * (b - my) for a, b in zip(X, Y)); sxx = sum((a - mx) ** 2 for a in X); syy = sum((b - my) ** 2 for b in Y)
    near(mx, 50); near(my, 600); near(sxy, 25000); near(sxx, 2800); near(syy, 280000)
    r_sw = near(sxy / math.sqrt(sxx * syy), 0.893, 0.0006)
    near(math.sqrt(sxx * syy), 28000)

    # ---------------- Meaning ----------------
    cite('Correlation studies and measures the direction and intensity (degree) of the relationship between two variables',
         'It measures covariation, not causation', 'the relationship (if any) is linear')
    cite('Pure coincidence: arrival of migratory birds at Vedanthangal and the birth rate in nearby villages')
    C.append(card('c06-meaning', T[0],
        'What does <b>correlation</b> study? Does it prove cause and effect?',
        '<div class="lt">Correlation measures the <b>direction</b> and the <b>degree</b> (intensity) of the relationship between <b>two variables</b>.</div>' +
        ul('It measures <b>covariation</b>, not causation', 'The book assumes the relation is <b>linear</b> (a straight line on a graph)',
           'Cause and effect, if any, comes from <b>economic theory</b> (price and demand, rainfall and output)'),
        ex('Villages near Vedanthangal show a rise in births when the migratory birds arrive. Is this cause and effect?',
           ['The two series move together', 'Nothing links birds to births: no theory explains it'],
           'No: pure coincidence — correlation is not causation'),
        note='Four questions: any relation? → does one change with the other? → same or opposite direction? → how strong?'))

    # ---------------- Types and degrees ----------------
    cite('Both variables move in the same direction', 'They move in opposite directions', 'price of coffee & demand for tea',
         'A: The correlation between the price of a normal good and its quantity demanded is usually negative. R: By the law of demand, quantity demanded falls when price rises. Ans (a)')
    C.append(card('c06-types', T[1],
        '<b>Positive</b> and <b>negative</b> correlation: meaning and two economic examples of each.',
        ul('<b>Positive</b> (direct): both move in the <b>same</b> direction, r is + — income &amp; consumption, temperature &amp; ice-cream, price of coffee &amp; demand for tea',
           '<b>Negative</b> (inverse): they move in <b>opposite</b> directions, r is − — price &amp; quantity demanded, mandi arrivals &amp; price, interest rate &amp; loan demand'),
        ex('A: The correlation between the price of a normal good and its quantity demanded is usually negative. R: By the law of demand, quantity demanded falls when price rises. ' + AR,
           ['A is true: price ↑ → quantity ↓', 'R is the law of demand and explains A'], '(a)'),
        note='Coffee and tea are substitutes: dearer coffee raises the demand for tea (positive).'))

    cite('monthly salary & PF deduction (fixed %)', 'fertiliser dose & yield (rises, then falls)')
    C.append(card('c06-linear', T[1],
        '<b>Linear</b> and <b>non-linear</b> (curvilinear) correlation: what is the difference?',
        ul('<b>Linear</b>: points lie on or near a <b>straight line</b>; Y changes by a roughly constant amount per unit of X',
           '<b>Non-linear</b>: points follow a <b>curve</b>; the rate of change of Y keeps changing'),
        ex('Classify: (i) monthly salary and PF deduction at a fixed % (ii) fertiliser dose and yield.',
           ['(i) PF is a fixed share of salary: equal steps ⇒ straight line', '(ii) yield rises, then falls with more fertiliser ⇒ a curve'],
           '(i) linear (ii) non-linear'),
        note='Karl Pearson\'s r measures only the linear part of a relation.'))

    cite('The range of Karl Pearson\'s r is (a) 0 to 1 (b) −1 to +1 (c) 0 to ∞ (d) −∞ to +∞. Ans (b)',
         'Which value of r is impossible? (a) 0.99 (b) −1 (c) 1.02 (d) 0. Ans (c)')
    C.append(card('c06-degree', T[1],
        'Read the <b>degree</b> of correlation from the value of r.',
        ul('<b>±1</b>: perfect', 'Close to ±1 (0.75 to 1): <b>high</b>', 'About ±0.25 to ±0.75: <b>moderate</b>',
           'Close to 0: <b>low</b> / no linear relation', 'Outside −1 to +1: a <b>calculation error</b>'),
        ex('Which value of r is impossible? (a) 0.99 (b) −1 (c) 1.02 (d) 0.',
           ['r always lies between −1 and +1', '1.02 is above +1'], '(c) 1.02'),
        fig=h.fig(N, 0, 'Fig 6.1'),
        note='Size gives the degree; the sign gives the direction. NCERT says only "close to ±1 = high, close to 0 = low".'))

    # ---------------- Scatter diagram ----------------
    cite('Points on a scatter diagram lie exactly on a line falling from left to right. r is (a) 0 (b) +1 (c) −1 (d) between 0 and −1. Ans (c)',
         'correlation in unity', 'do not join the dots')
    C.append(card('c06-scatter', T[2],
        'How is a <b>scatter diagram</b> drawn, and how do you read the type and degree from it?',
        ul('Plot each pair (X, Y) as a <b>dot</b>; do not join the dots',
           '<b>Upward</b> cloud → positive · <b>downward</b> → negative · no trend → no correlation',
           'All on a line → <b>perfect</b> ("correlation in unity") · close to a line → high · widely spread → low',
           'Points along a <b>curve</b> → non-linear'),
        ex('Points on a scatter diagram lie exactly on a line falling from left to right. r is (a) 0 (b) +1 (c) −1 (d) between 0 and −1.',
           ['Exactly on a line ⇒ perfect', 'Falling line ⇒ negative'], '(c) −1'),
        fig=h.fig(N, 1, 'Fig 6.2'),
        note='Draw the scatter diagram before computing r.'))

    cite('Which tool can show any type of relationship, linear or not?', '(c) scatter diagram (d) covariance. Ans (c)',
         'gives no exact numerical measure of the degree', 'not affected by extreme values')
    C.append(card('c06-scatter-mer', T[2],
        'Merits and limitation of the <b>scatter diagram</b>.',
        ul('<b>Merits</b>: simple and visual; shows <b>any shape</b> (also non-linear); not affected by extreme values',
           '<b>Limitation</b>: gives <b>no numerical value</b> of the degree'),
        ex('Which tool can show any type of relationship, linear or not? (a) Karl Pearson\'s r (b) Spearman\'s r<sub>s</sub> (c) scatter diagram (d) covariance.',
           ['r and covariance measure only a linear relation', 'A picture shows curves too'], '(c) scatter diagram'),
        trap='A curve can give r = +0.98, and Y fully dependent on X can give r = 0: look before you calculate.'))

    # ---------------- Karl Pearson's r ----------------
    sx, sy, cov = math.sqrt(sxx / n), math.sqrt(syy / n), sxy / n
    near(sx, 20); near(sy, 200); near(cov, 3571.43)
    near(12 / (3 * 5), 0.8)
    cite('The sign of the covariance decides the sign of r', 'product moment')
    C.append(card('c06-cov', T[3],
        "Karl Pearson's r in the <b>covariance form</b> = ? Define Cov and σ.",
        f'r = {fr("Cov(X, Y)", "σ<sub>x</sub> σ<sub>y</sub>")} &nbsp;·&nbsp; Cov = {fr("Σxy", "N")} &nbsp;·&nbsp; σ<sub>x</sub> = √({fr("Σx<sup>2</sup>", "N")}) &nbsp;(x = X − X̄, y = Y − Ȳ)',
        ex('Sweet shop: Σxy = 25,000, Σx<sup>2</sup> = 2,800, Σy<sup>2</sup> = 2,80,000, N = 7. Find r by the covariance form.',
           [f'σ<sub>x</sub> = √(2,800/7) = {w(sx)}, σ<sub>y</sub> = √(2,80,000/7) = {w(sy)}',
            f'Cov = 25,000/7 = {r2(cov)}',
            f'r = {fr(r2(cov), f"{w(sx)} × {w(sy)}")} = {r3(cov / (sx * sy))}'],
           f'r = {r3(r_sw)}'),
        note='σ is always positive, so the sign of the covariance is the sign of r. (Cov 12, σ 3 and 5 ⇒ r = 12/15 = 0.8.)'))

    n1x, n1y = [2, 4, 6, 8, 10], [5, 9, 8, 13, 15]
    n1 = near(pearson(n1x, n1y), 0.95)
    e18 = near(73 / math.sqrt(143.5 * 194), 0.44)
    cite('Exercise 18 (heights of fathers and sons): the answer key prints r = 0.603')
    C.append(card('c06-actual', T[3],
        "Karl Pearson's r by the <b>actual-mean method</b> = ?",
        f'r = {fr("Σxy", "√(Σx<sup>2</sup>) × √(Σy<sup>2</sup>)")} &nbsp;·&nbsp; x = X − X̄, y = Y − Ȳ &nbsp;(use when the means are whole numbers)',
        ex('Ad spend X (₹ \'000): ' + ', '.join(map(str, X)) + '; sales Y: ' + ', '.join(w(v) for v in Y) + '. Find r.',
           [f'X̄ = {w(sum(X))}/7 = {w(mx)}, Ȳ = {w(sum(Y))}/7 = {w(my)}',
            f'Σxy = {w(sxy)}, Σx<sup>2</sup> = {w(sxx)}, Σy<sup>2</sup> = {w(syy)}',
            f'r = {fr(w(sxy), f"√{w(sxx)} × √{w(syy)}")} = {fr(w(sxy), w(math.sqrt(sxx * syy)))} = {r3(r_sw)}'],
           f'r = {r3(r_sw)} (= 25/28): high positive — bigger ad budgets went with higher sales'),
        fig=h.fig(N, 2, 'Fig 6.3'),
        note=f'Book slip: Ex 18 key prints 0.603; its Σxy = 73, Σx<sup>2</sup> = 143.5, Σy<sup>2</sup> = 194 give r = {r2(e18)}.'))

    tX, tY, tXY, tX2, tY2, tn = 50, 80, 448, 290, 720, 10
    num_ = tXY - tX * tY / tn; vx = tX2 - tX ** 2 / tn; vy = tY2 - tY ** 2 / tn
    near(num_, 48); near(vx, 40); near(vy, 80)
    r_t = near(num_ / math.sqrt(vx * vy), 0.849, 0.0006)
    Nn = n * sum(a * b for a, b in zip(X, Y)) - sum(X) * sum(Y)
    Nd = math.sqrt(n * sum(a * a for a in X) - sum(X) ** 2) * math.sqrt(n * sum(b * b for b in Y) - sum(Y) ** 2)
    near(Nn, 175000); near(Nd, 196000); near(Nn / Nd, r_sw)
    C.append(card('c06-direct', T[3],
        "Karl Pearson's r by the <b>direct method</b> (actual values) = ?",
        'r = ' + fr('ΣXY − (ΣX)(ΣY)/N', '√(ΣX<sup>2</sup> − (ΣX)<sup>2</sup>/N) × √(ΣY<sup>2</sup> − (ΣY)<sup>2</sup>/N)') +
        '<div class="lt" style="margin-top:6px">or r = ' + fr('NΣXY − ΣXΣY', '√(NΣX<sup>2</sup> − (ΣX)<sup>2</sup>) √(NΣY<sup>2</sup> − (ΣY)<sup>2</sup>)') + '</div>',
        ex('For 10 pairs: ΣX = 50, ΣY = 80, ΣX<sup>2</sup> = 290, ΣY<sup>2</sup> = 720, ΣXY = 448. Find r.',
           [f'Numerator = 448 − (50 × 80)/10 = {w(num_)}',
            f'ΣX<sup>2</sup> − (ΣX)<sup>2</sup>/N = 290 − 250 = {w(vx)}; ΣY<sup>2</sup> − (ΣY)<sup>2</sup>/N = 720 − 640 = {w(vy)}',
            f'r = {fr(w(num_), f"√{w(vx)} × √{w(vy)}")} = {fr(w(num_), r2(math.sqrt(vx * vy)))} = {r2(r_t)}'],
           f'r = {r2(r_t)} ({r3(r_t)}): high positive'),
        note=f'Also: σ<sub>x</sub> = √(40/10) = 2, σ<sub>y</sub> = √(80/10) = {r2(math.sqrt(8))}, Cov = 48/10 = 4.8.'))

    U = [(x - 40) // 10 for x in X]; V = [(y - 500) // 100 for y in Y]
    sU, sV, sUV, sU2, sV2 = sum(U), sum(V), sum(a * b for a, b in zip(U, V)), sum(a * a for a in U), sum(b * b for b in V)
    near(sU, 7); near(sV, 7); near(sUV, 32); near(sU2, 35); near(sV2, 35)
    nu = sUV - sU * sV / n; du = sU2 - sU ** 2 / n
    near(nu, 25); near(du, 28); near(nu / du, r_sw)
    cite('take B = D = 1 for plain assumed-mean deviations')
    C.append(card('c06-step', T[3],
        "Karl Pearson's r by the <b>step-deviation method</b>: what are U and V, and why does it work?",
        f'U = {fr("X − A", "B")}, V = {fr("Y − C", "D")} &nbsp;(A, C assumed means; B, D common factors of the <b>same sign</b>)<br>r<sub>XY</sub> = r<sub>UV</sub> = ' +
        fr('ΣUV − (ΣU)(ΣV)/N', '√(ΣU<sup>2</sup> − (ΣU)<sup>2</sup>/N) × √(ΣV<sup>2</sup> − (ΣV)<sup>2</sup>/N)'),
        ex('Sweet shop with A = 40, B = 10, C = 500, D = 100. Find r.',
           ['U = ' + ', '.join(sg(u) if u else '0' for u in U) + '; V = ' + ', '.join(sg(v) if v else '0' for v in V),
            f'ΣU = ΣV = {sU}, ΣU<sup>2</sup> = ΣV<sup>2</sup> = {sU2}, ΣUV = {sUV}',
            f'r = {fr(f"{sUV} − 7 × 7/7", f"√({sU2} − 49/7) × √({sV2} − 49/7)")} = {fr(w(nu), w(du))} = {r3(nu / du)}'],
           f'r = {r3(r_sw)}: the same as the actual-mean method, with tiny numbers'),
        note='It works because r is unaffected by change of origin and scale. B = D = 1 gives the plain assumed-mean method.'))

    oX = [11, 14, 17, 20, 22, 25]; oY = [2900, 2600, 2500, 2100, 1900, 1700]
    dx = [x - 20 for x in oX]; dy = [(y - 2100) // 100 for y in oY]; on = 6
    near(sum(oX) / 6, 18.17); near(sum(oY) / 6, 2283.33)
    sdx, sdy, sdxdy = sum(dx), sum(dy), sum(a * b for a, b in zip(dx, dy))
    sdx2, sdy2 = sum(a * a for a in dx), sum(b * b for b in dy)
    near(sdx, -11); near(sdy, 11); near(sdxdy, -138); near(sdx2, 155); near(sdy2, 125)
    onum = on * sdxdy - sdx * sdy; oden = math.sqrt(on * sdx2 - sdx ** 2) * math.sqrt(on * sdy2 - sdy ** 2)
    near(onum, -707); near(oden, 713.35)
    r_on = near(onum / oden, -0.991, 0.0006); near(pearson(oX, oY), r_on)
    cite('Co-move on top, own-spread below', 'means whole numbers → actual-mean')
    C.append(card('c06-which', T[3],
        'Which Pearson method should you use in the exam?',
        ul('The question <b>names</b> a method → use it',
           'Means are <b>whole numbers</b> → actual-mean method',
           'Small values → <b>direct</b> method',
           'Large values or <b>fractional means</b> → assumed-mean / step-deviation',
           'Show ΣX, ΣY first; every method gives the <b>same r</b>') +
        mn('"Co-move on top, own-spread below": every form = joint movement ÷ √(spread of X × spread of Y)'),
        ex('Onion arrivals X (\'000 q): ' + ', '.join(map(str, oX)) + '; price Y (₹/q): ' + ', '.join(w(v) for v in oY) + '. Find r.',
           [f'X̄ = {r2(sum(oX) / 6)}, Ȳ = {r2(sum(oY) / 6)}: fractions ⇒ assumed means A = 20, C = 2,100 (D = 100)',
            f'Σdx = {sg(sdx)}, Σdy = {sg(sdy)}, Σdxdy = {sg(sdxdy)}, Σdx<sup>2</sup> = {sdx2}, Σdy<sup>2</sup> = {sdy2}',
            f'r = {fr(f"6({sg(sdxdy)}) − ({sg(sdx)})({sg(sdy)})", f"√(6 × {sdx2} − 121) √(6 × {sdy2} − 121)")} = {fr(sg(onum), r2(oden))} = {r3(r_on)}'],
           f'r = {r3(r_on)}: very high negative — heavy arrivals go with low prices'),
        trap='If |r| comes out above 1, there is a calculation mistake.'))

    # ---------------- Properties of r ----------------
    cite('r has no unit — it is a pure number', 'Range: −1 ≤ r ≤ +1', 'Symmetric:',
         'The unit of r between height (cm) and weight (kg) is (a) cm/kg (b) kg/cm (c) per cent (d) r has no unit. Ans (d)')
    C.append(card('c06-props', T[4],
        'State the <b>properties</b> of Karl Pearson\'s r.',
        ul('<b>No unit</b>: a pure number', '<b>−1 ≤ r ≤ +1</b>; outside = error', 'Sign = sign of the <b>covariance</b>: − inverse, + direct',
           '<b>r = 0</b>: no linear relation (not independence) · <b>±1</b>: perfect linear',
           'Unaffected by change of <b>origin and scale</b> (same-sign factors)', '<b>Symmetric</b>: r<sub>XY</sub> = r<sub>YX</sub>'),
        ex('The unit of r between height (cm) and weight (kg) is (a) cm/kg (b) kg/cm (c) per cent (d) r has no unit.',
           ['The units cancel between Cov and σ<sub>x</sub>σ<sub>y</sub>', 'r is a pure number'], '(d) r has no unit'),
        note='Why r and not covariance: Cov depends on units and size; r is unit-free and comparable.'))

    Xs = [x * 1000 for x in X]; Ys = [y / 100 for y in Y]
    near(pearson(Xs, Ys), r_sw); near(pearson([x + 5 for x in X], Y), r_sw)
    Vn = [-v for v in V]; r_flip = (sum(a * b for a, b in zip(U, Vn)) - sU * sum(Vn) / n) / du
    near(r_flip, -0.893, 0.0006)
    cite('(a) 0.6 (b) −0.6 (c) 0.12 (d) 0. Ans (b)',
         'A: r is not affected by a change of origin and scale. R: r is a pure number without units. Ans (b)')
    C.append(card('c06-origin', T[4],
        'What does "r is unaffected by <b>change of origin and scale</b>" mean? When does the sign flip?',
        ul('<b>Origin</b>: adding or subtracting a constant (X − A) leaves r unchanged',
           '<b>Scale</b>: dividing or multiplying (÷ B) leaves r unchanged',
           'B and D must have the <b>same sign</b>; opposite signs flip the sign of r'),
        ex('Sweet shop (r = 0.893): find r if (a) X is in rupees (×1,000) and Y in ₹ lakh (÷100); (b) U = (X − 40)/10 but V = (Y − 500)/(−100).',
           [f'(a) change of scale only ⇒ r = {r3(pearson(Xs, Ys))}',
            f'(b) every V changes sign: ΣUV = −32, ΣV = −7 ⇒ {fr("−32 + 7", "28")} = {r3(r_flip)}'],
           f'(a) {r3(r_sw)} (b) {r3(r_flip)}: same size, sign flipped'),
        note='A–R: "r is unaffected by origin and scale" and "r has no unit" are both true, but the second does not explain the first: (b).'))

    zx = [-3, -2, -1, 0, 1, 2, 3]; zy = [x * x for x in zx]
    rz = pearson(zx, zy); assert abs(rz) < 1e-12
    cite('A: If r = 0, the two variables are independent. R: Karl Pearson\'s r measures only linear relationship. Ans (d)')
    C.append(card('c06-zero', T[4],
        'r = 0. Does that mean the two variables are <b>independent</b>?',
        '<div class="lt"><b>No.</b> r = 0 means <b>no linear</b> relation; a non-linear relation may still exist. '
        'Example: Y = X<sup>2</sup> for X = −3 … 3 gives r = 0 although Y depends fully on X.</div>',
        ex('A: If r = 0, the two variables are independent. R: Karl Pearson\'s r measures only linear relationship. ' + AR,
           [f'Y = X<sup>2</sup> on −3 … 3: Σxy = {g(sum(a * b for a, b in zip(zx, zy)) - sum(zx) * sum(zy) / 7)} ⇒ r = 0, yet Y is fixed by X',
            'So A is false; R is true'], '(d)'),
        note='MCQ: if r<sub>XY</sub> = 0, X and Y are "not linearly related".'))

    # ---------------- Spearman ----------------
    eco = [78, 65, 88, 54, 92, 70, 60]; acc = [68, 70, 85, 58, 80, 75, 52]
    R1, R2 = ranks(eco), ranks(acc)
    rs7, d27 = spearman(R1, R2)
    near(d27, 10); near(rs7, 0.82)
    cite('Developed by the British psychologist C.E. Spearman')
    C.append(card('c06-rs', T[5],
        "<b>Spearman's rank correlation</b> (no tied ranks) = ? What is D?",
        f'r<sub>s</sub> = 1 − {fr("6ΣD<sup>2</sup>", "n<sup>3</sup> − n")} &nbsp;·&nbsp; D = R<sub>X</sub> − R<sub>Y</sub> (difference of the two ranks of the same item); n<sup>3</sup> − n = n(n<sup>2</sup> − 1)',
        ex('Marks of 7 students — Economics: ' + ', '.join(map(str, eco)) + '; Accountancy: ' + ', '.join(map(str, acc)) + '. Find r<sub>s</sub>.',
           ['R<sub>1</sub> = ' + ', '.join(g(r) for r in R1) + '; R<sub>2</sub> = ' + ', '.join(g(r) for r in R2),
            'D = ' + ', '.join(sg(a - b) for a, b in zip(R1, R2)) + f' ⇒ ΣD<sup>2</sup> = {w(d27)}',
            f'r<sub>s</sub> = 1 − {fr(f"6 × {w(d27)}", "7<sup>3</sup> − 7")} = 1 − {fr(w(6 * d27), 336)} = {r2(rs7)}'],
           f'r<sub>s</sub> = {r2(rs7)}: high positive'),
        note='Ranks need not be given: rank each series yourself (highest = 1), the same way for both.'))

    cite('Measuring tools are not available', 'Qualitative attributes — honesty, beauty, intelligence, taste',
         'Rank correlation is the right tool to relate (a) income and saving (b) honesty and popularity of class monitors (c) price and quantity of rice (d) rainfall and yield in mm and kg. Ans (b)')
    bi1, bi2 = [1, 2, 3, 4, 5, 6], [3, 1, 2, 6, 4, 5]
    rsb, d2b = spearman(bi1, bi2)
    near(d2b, 12); near(rsb, 0.66, 0.0045)
    C.append(card('c06-when', T[5],
        'When is <b>rank correlation</b> used instead of Karl Pearson\'s r?',
        ul('<b>No measuring tool</b> (rank students by weight without a scale)',
           '<b>Qualitative</b> attributes: honesty, beauty, intelligence, taste',
           '<b>Non-linear</b> but steady (always rising or falling) relation',
           '<b>Extreme values</b>: a rank is not pulled by an outlier'),
        ex('Two critics ranked six biryani outlets — Critic 1: 1, 2, 3, 4, 5, 6; Critic 2: 3, 1, 2, 6, 4, 5. Which measure suits, and what is its value?',
           ['Taste can be ranked, not measured ⇒ Spearman',
            'D = ' + ', '.join(sg(a - b) for a, b in zip(bi1, bi2)) + f'; ΣD<sup>2</sup> = {d2b}',
            f'r<sub>s</sub> = 1 − {fr(f"6 × {d2b}", 210)} = 1 − {fr(6 * d2b, 210)} = {r2(rsb)}'],
           f'r<sub>s</sub> = {r2(rsb)} (the Notes print 0.66): moderate agreement'),
        note='MCQ: honesty and popularity of class monitors ⇒ rank correlation.'))

    J1, J2, J3 = [1, 2, 3, 4, 5, 6], [2, 1, 4, 3, 6, 5], [6, 4, 5, 1, 2, 3]
    a12, d12 = spearman(J1, J2); a13, d13 = spearman(J1, J3); a23, d23 = spearman(J2, J3)
    near(d12, 6); near(d13, 60); near(d23, 50)
    near(a12, 0.83); near(a13, -0.71); near(a23, -0.43)
    cite('Example 3 (three judges): the book says the rank correlation between judges B and C is 0.9')
    C.append(card('c06-judges', T[5],
        'Ranks are given by <b>three judges</b>. How do you find which pair has the most similar taste?',
        ul('Work out r<sub>s</sub> for <b>each pair</b> (1–2, 1–3, 2–3): three columns of D and D<sup>2</sup>',
           'The <b>highest</b> r<sub>s</sub> = the most similar taste; a negative r<sub>s</sub> = opposite tastes'),
        ex('Kolam contest, six entries. Judge 1: ' + ', '.join(map(str, J1)) + '; Judge 2: ' + ', '.join(map(str, J2)) + '; Judge 3: ' + ', '.join(map(str, J3)) + '.',
           [f'n<sup>3</sup> − n = 210; ΣD<sup>2</sup>: (1, 2) = {d12}, (1, 3) = {d13}, (2, 3) = {d23}',
            f'r<sub>s</sub>(1, 2) = 1 − {fr(6 * d12, 210)} = {r2(a12)}; r<sub>s</sub>(1, 3) = 1 − {fr(6 * d13, 210)} = {r2(a13)}; r<sub>s</sub>(2, 3) = 1 − {fr(6 * d23, 210)} = {r2(a23)}'],
           f'Judges 1 and 2 ({r2(a12)}); 1 and 3 have nearly opposite tastes'),
        note='Book slip: Ex 3 prints r<sub>s</sub>(B, C) = 0.9; from its own ranks ΣD<sup>2</sup> = 28 gives 1 − 168/120 = ' + r2(near(1 - 6 * 28 / 120, -0.4)) + '.'))

    bx = [48, 35, 40, 35, 55, 30, 42, 60, 38, 45]; by = [32, 45, 40, 50, 25, 45, 40, 22, 45, 30]
    RX, RY = ranks(bx), ranks(by)
    corr = tiecorr(bx) + tiecorr(by); near(corr, 3)
    rsx, d2x = spearman(RX, RY, corr); near(d2x, 314); near(rsx, -0.92)
    rs_noc = spearman(RX, RY)[0]; near(rs_noc, -0.90)
    assert sum(a - b for a, b in zip(RX, RY)) == 0
    cite('Correction values to memorise', 'm = 2 → 0.5', 'm = 3 → 2', 'm = 4 → 5', 'm = 5 → 10',
         'The correction factor for a value repeated 4 times is (a) 4 (b) 5 (c) 60 (d) 2. Ans (b)')
    assert [(m ** 3 - m) / 12 for m in (2, 3, 4, 5)] == [0.5, 2, 5, 10]
    C.append(card('c06-ties', T[5],
        "Spearman's r<sub>s</sub> with <b>tied (repeated) ranks</b> = ?",
        f'r<sub>s</sub> = 1 − {fr("6[ΣD<sup>2</sup> + Σ(m<sup>3</sup> − m)/12]", "n(n<sup>2</sup> − 1)")} &nbsp;— one correction for <b>every</b> tie group, in X and in Y' +
        ul('m = number of items sharing a rank', '<b>m = 2 → 0.5</b> · <b>m = 3 → 2</b> · <b>m = 4 → 5</b> · <b>m = 5 → 10</b>'),
        ex('Ten biscuit brands — price X: ' + ', '.join(map(str, bx)) + '; packs sold Y: ' + ', '.join(map(str, by)) + '. Find r<sub>s</sub>.',
           ['Ties: X 35 twice (8.5 each); Y 45 thrice (3 each), 40 twice (5.5 each)',
            f'ΣD<sup>2</sup> = {w(d2x)}; correction = 0.5 + 2 + 0.5 = {w(corr)}',
            f'r<sub>s</sub> = 1 − {fr(f"6({w(d2x)} + {w(corr)})", "10(10<sup>2</sup> − 1)")} = 1 − {fr(num(6 * (d2x + corr), 0), 990)} = {r2(rsx)}'],
           f'r<sub>s</sub> = {r2(rsx)}: the dearer the brand, the fewer packs sold'),
        trap=f'Forgetting the correction gives {r2(rs_noc)}.'))

    tx = [30, 45, 45, 50, 25, 60, 55]; ty = [12, 15, 20, 20, 10, 22, 25]
    TX, TY = ranks(tx), ranks(ty)
    c6 = tiecorr(tx) + tiecorr(ty); r6, d6 = spearman(TX, TY, c6)
    near(d6, 3.5); near(c6, 1); near(r6, 0.92)
    cite('Three values share the 4th, 5th and 6th places. Each gets rank (a) 4 (b) 5 (c) 6 (d) 4.5. Ans (b)',
         'A: In rank correlation ΣD is always zero. R: Each set of n ranks adds up to n(n + 1)/2. Ans (a)')
    C.append(card('c06-avgrank', T[5],
        'How are <b>tied values</b> ranked? What check do you make on D?',
        ul('Tied values get the <b>average</b> of the places they share: places 8, 9 → 8.5 each; 2, 3, 4 → 3 each',
           'The next value takes the <b>next unused</b> place (after 2, 3, 4 comes 5)',
           'Rank both series the <b>same way</b> (highest = 1 for both)',
           'Check <b>ΣD = 0</b>: each set of n ranks adds up to n(n + 1)/2'),
        ex('X: ' + ', '.join(map(str, tx)) + '; Y: ' + ', '.join(map(str, ty)) + '. Find r<sub>s</sub>.',
           ['R<sub>X</sub> = ' + ', '.join(g(r) for r in TX) + '; R<sub>Y</sub> = ' + ', '.join(g(r) for r in TY),
            f'ΣD = 0 ✓, ΣD<sup>2</sup> = {g(d6)}; correction 0.5 + 0.5 = {w(c6)}',
            f'r<sub>s</sub> = 1 − {fr(f"6({g(d6)} + 1)", 336)} = 1 − {fr(w(6 * (d6 + c6)), 336)} = {r2(r6)}'],
           f'r<sub>s</sub> = {r2(r6)}'),
        note='MCQ: three values on the 4th, 5th and 6th places each get rank 5.'))

    n_back = next(k for k in range(2, 50) if k ** 3 - k == round(6 * 66 / (1 - 0.6)))
    near(n_back, 10)
    wd2 = (1 - 0.75) * 504 / 6; near(wd2, 21); cd2 = wd2 - 2 ** 2 + 5 ** 2; rsc = near(1 - 6 * cd2 / 504, 0.5)
    C.append(card('c06-back', T[5],
        '<b>Working backwards</b>: find n from r<sub>s</sub> and ΣD<sup>2</sup>, or correct r<sub>s</sub> after a wrong difference.',
        ul(f'n<sup>3</sup> − n = {fr("6ΣD<sup>2</sup>", "1 − r<sub>s</sub>")}, then try n = 5, 6, 7 …',
           'Wrong ΣD<sup>2</sup> from the wrong r<sub>s</sub>; correct ΣD<sup>2</sup> = wrong − (wrong d)<sup>2</sup> + (right d)<sup>2</sup>'),
        ex('(a) r<sub>s</sub> = 0.6 and ΣD<sup>2</sup> = 66: find n. (b) For 8 pairs r<sub>s</sub> = 0.75, but one difference was taken as 2 instead of 5: correct r<sub>s</sub>?',
           [f'(a) n<sup>3</sup> − n = 396/0.4 = {w(6 * 66 / 0.4)} = 10 × 99 ⇒ n = {n_back}',
            f'(b) n<sup>3</sup> − n = 504; wrong ΣD<sup>2</sup> = 0.25 × 504/6 = {w(wd2)}; correct = {w(wd2)} − 4 + 25 = {w(cd2)}',
            f'r<sub>s</sub> = 1 − {fr(w(6 * cd2), 504)} = {g(rsc)}'],
           f'(a) n = {n_back} (b) r<sub>s</sub> = {g(rsc)}')))

    # ---------------- Pearson or Spearman ----------------
    cx = [1, 2, 3, 4, 5, 6]; cy = [x ** 3 for x in cx]
    rc = near(pearson(cx, cy), 0.94); rsc3 = spearman(ranks(cx), ranks(cy))[0]; near(rsc3, 1)
    ox_, oy_ = [10, 12, 14, 16, 18, 20], [21, 25, 27, 30, 34, 120]
    ro = near(pearson(ox_, oy_), 0.74); near(spearman(ranks(ox_), ranks(oy_))[0], 1)
    cite('If precisely measured data are available, Karl Pearson\'s r is (a) more accurate than rank correlation (b) less accurate (c) equally accurate. Ans (a)',
         'first differences')
    C.append(card('c06-rvsrs', T[6],
        "Distinguish <b>Karl Pearson's r</b> and <b>Spearman's r<sub>s</sub></b>.",
        '<table class="cmp"><tr><th>Point</th><th>r</th><th>r<sub>s</sub></th></tr>'
        '<tr><td>Data</td><td>Exact values</td><td>Ranks only</td></tr>'
        '<tr><td>Measures</td><td>Linear relation of values</td><td>Linear relation of ranks</td></tr>'
        '<tr><td>Outliers</td><td>Strongly affected</td><td>Not affected</td></tr>'
        '<tr><td>Accuracy</td><td>Higher</td><td>Lower (gaps lost)</td></tr>'
        '<tr><td>Work</td><td>More</td><td>Quick</td></tr></table>'
        '<div class="lt" style="margin-top:6px">Both lie in −1 to +1; equal only if the first differences are constant in both series.</div>',
        ex('(a) X = 1 … 6 and Y = X<sup>3</sup>. (b) X: ' + ', '.join(map(str, ox_)) + '; Y: ' + ', '.join(map(str, oy_)) + '. Compare r and r<sub>s</sub>.',
           [f'(a) r = {r2(rc)}, r<sub>s</sub> = 1: ranks agree perfectly along a curve',
            f'(b) r = {r2(ro)}, r<sub>s</sub> = 1: the outlier 120 pulls r down; ranks ignore it'],
           'Use r<sub>s</sub> for curved-but-steady data and outliers; r for precise, roughly linear data'),
        note='Book slip: "r<sub>s</sub> ≤ r in general" is not a rule — here r<sub>s</sub> = 1 &gt; r.'))

    # ---------------- Interpreting ----------------
    rf = near(180 / (math.sqrt(225) * math.sqrt(196)), 0.86, 0.0045)
    cite('Third variable: ice-cream sales and drowning deaths (temperature)', 'Reverse direction', 'Time lag and other causes',
         'A: A high positive r between ice-cream sales and drowning deaths proves that ice-cream causes drowning. R: Correlation measures covariation, not causation. Ans (d)')
    C.append(card('c06-cause', T[7],
        'Correlation is not causation: name the <b>four ways</b> a high r can fool you.',
        ul('<b>Third variable</b>: ice-cream sales and drownings both rise with temperature',
           '<b>Pure chance</b>: migratory birds and births',
           '<b>Reverse direction</b>: more police stations, more reported crime (crime brings police)',
           '<b>Time lag / other causes</b>: more doctors, more deaths in an epidemic'),
        ex('A: A high positive r between ice-cream sales and drowning deaths proves that ice-cream causes drowning. R: Correlation measures covariation, not causation. ' + AR,
           ['A is false: summer heat drives both', 'R is true'], '(d)'),
        note='Statistics is no substitute for common sense: understand the data before you interpret r.'))

    cite('students high in one are almost always high in the other', 'no fall at all')
    C.append(card('c06-interpret', T[7],
        'Interpret <b>r = 0.9, 0.1, −0.9 and 0</b> in words.',
        ul('<b>0.9</b> (English–Statistics marks): high in one → almost always high in the other',
           '<b>0.1</b>: positive but weak — high in English may be low in Statistics',
           '<b>−0.9</b> (vegetable arrivals–price): big arrivals, big fall in price',
           '<b>0</b>: no fall at all (roads and cold chains carry the supply away)'),
        ex('8 farms: Σxy = 180, Σx<sup>2</sup> = 225, Σy<sup>2</sup> = 196. Find r. The leader says this proves fertiliser alone raises yield, so double the dose. Comment.',
           [f'r = {fr(180, "√225 × √196")} = {fr(180, "15 × 14")} = {r2(rf)}: high positive',
            'But better irrigation or seeds may lie behind both (third variable)',
            'The relation may be non-linear: beyond some dose, yield falls'],
           f'r = {r2(rf)}; the claim is not justified — correlation ≠ causation'),
        note=f'Read once: r<sup>2</sup> — r = {r3(r_sw)} gives r<sup>2</sup> ≈ {r2(r_sw ** 2)}, about 80% of the variation moves together.'))

    # ---------------- 🪤 trap cards ----------------
    C.append(trap('t06-zero', T[4],
        work('X: −3, −2, −1, 0, 1, 2, 3 and Y = X<sup>2</sup>. Comment on the relation.', ['Σxy = 0 ⇒ r = 0', 'So X and Y are independent']),
        'r = 0 means no LINEAR relation, not independence.',
        'r = 0, but Y = X<sup>2</sup> depends <b>fully</b> on X: the relation is <b>non-linear</b> (a curve). Draw the scatter diagram first.'))
    C.append(trap('t06-sign', T[4],
        work('Sweet shop: U = (X − 40)/10, V = (Y − 500)/(−100); this gives r<sub>UV</sub> = ' + r3(r_flip) + '. Find r<sub>XY</sub>.',
             ['r is unaffected by change of origin and scale', f'So r<sub>XY</sub> = r<sub>UV</sub> = {r3(r_flip)}']),
        'B and D have opposite signs (10 and −100): that flips the sign of r.',
        f'r<sub>XY</sub> = −r<sub>UV</sub> = <b>{r3(r_sw)}</b> (high positive)'))
    C.append(trap('t06-tie', T[5],
        work('Biscuit brands: ΣD<sup>2</sup> = 314, n = 10; X has one pair tied, Y has a triple and a pair.',
             ['Correction for X: 0.5; for Y: (3<sup>3</sup> − 3)/12 = 2', f'r<sub>s</sub> = 1 − 6(314 + 2.5)/990 = {r2(spearman(RX, RY, 2.5)[0])}']),
        'One correction is needed for EVERY tie group: Y has two (a triple and a pair).',
        f'Correction = 0.5 + 2 + 0.5 = 3 ⇒ r<sub>s</sub> = 1 − {fr("6 × 317", 990)} = <b>{r2(rsx)}</b>'))
    R2low = [len(acc) + 1 - r for r in R2]          # Accountancy ranked lowest = 1
    rs_bad = spearman(R1, R2low)[0]
    C.append(trap('t06-order', T[5],
        work('Marks of 7 students: rank Economics highest = 1 and Accountancy lowest = 1.',
             ['R<sub>1</sub> = ' + ', '.join(g(r) for r in R1), 'R<sub>2</sub> = ' + ', '.join(g(r) for r in R2low),
              f'ΣD<sup>2</sup> = {w(spearman(R1, R2low)[1])} ⇒ r<sub>s</sub> = {r2(rs_bad)}']),
        'Both series must be ranked the same way (highest = 1 for both); mixing orders flips the sign.',
        f'R<sub>2</sub> = ' + ', '.join(g(r) for r in R2) + f' ⇒ ΣD<sup>2</sup> = {w(d27)}, r<sub>s</sub> = <b>{r2(rs7)}</b>'))
    C.append(trap('t06-cause', T[7],
        work('Fertiliser and paddy yield on 8 farms: r = ' + r2(rf) + '.', ['High positive correlation', 'So fertiliser alone raises yield', 'Double the dose']),
        'High r does not prove cause; third variables (irrigation, seeds) and a non-linear dose–yield curve are ignored.',
        f'r = {r2(rf)} shows <b>covariation only</b>. Better irrigation or seeds may drive both, and beyond some dose yield falls.'))
    return C
