"""Ch 12 Regression Analysis: formula flashcards. Every coefficient, mean and estimate below is computed here from the
data or the given totals; `near` ties it to the figure the verified Notes (Study-Guides/src/frag/ch12_detail.html) print.
Figures are the Notes' own figures (h.fig)."""
from fractions import Fraction as Fr

CH = 12
TITLE = 'Regression Analysis'
UNIT = 'V'
TOPICS = [
    ('Dependent and independent variables', '1-regression-analysis-dependent-independent-vari'),
    ('Least squares', '2-line-of-best-fit-least-squares-12-1-2'),
    ('Regression coefficients', '3-regression-coefficients-12-2'),
    ('Regression equations and estimates', '4-regression-equations-12-3'),
    ('Properties of regression', '5-properties-of-regression-coefficients-regressi'),
    ('Which line is which', 'given-two-regression-lines-find-means-identify-l'),
]


def tot(X, Y):
    """n, ∑X, ∑Y, ∑XY, ∑X², ∑Y²"""
    return (len(X), sum(X), sum(Y), sum(a * b for a, b in zip(X, Y)), sum(a * a for a in X), sum(b * b for b in Y))


def solve2(a1, b1, c1, a2, b2, c2):
    """a1 x + b1 y = c1, a2 x + b2 y = c2 (exact fractions)"""
    d = Fr(a1 * b2 - a2 * b1)
    return (c1 * b2 - c2 * b1) / d, (a1 * c2 - a2 * c1) / d


GAPS = {
    'c12-normal': 'b∑x<sup>2</sup>',
    'c12-ab': '<span class="fr"><span>cov(x, y)</span><span>S<sub>x</sub><sup>2</sup></span></span>',
    'c12-bsig': '<span class="fr"><span>σ<sub>y</sub></span><span>σ<sub>x</sub></span></span>',
    'c12-bdev': '∑x<sup>2</sup>',
    'c12-bact': 'n∑Y<sup>2</sup> − (∑Y)<sup>2</sup>',
    'c12-xony': 'b<sub>xy</sub>(Y − Ȳ)',
    'c12-amean': '<span class="fr"><span>∑d<sub>x</sub></span><span>n</span></span>',
    'c12-gm': '<b>common sign</b>',
    'c12-gt1': 'r<sup>2</sup> ≤ 1',
    'c12-scale': '<span class="fr"><span>a</span><span>b</span></span>',
    'c12-coincide': 'r = 0',
    'c12-angle': '<span class="fr"><span>1 − r<sup>2</sup></span><span>|r|</span></span>',
}


def cards(h):
    fr, g, near, card, ex, fig = h.fr, h.g, h.near, h.card, h.ex, h.fig
    F = lambda n, has: fig('ch12_detail', n, has)
    byx, bxy = 'b<sub>yx</sub>', 'b<sub>xy</sub>'
    sx_, sy_ = 'σ<sub>x</sub>', 'σ<sub>y</sub>'
    C = []
    T1, T2, T3, T4, T5, T6 = (t for t, _ in TOPICS)

    # ---------------- Dependent and independent variables ----------------
    b12 = 0.9 * 1.5 / 10
    y12 = 6 + b12 * (64 - 40)
    C.append(card('c12-dep', T1,
        'Dependent vs independent variable: which is which, and what does "regression of Y on X" mean?',
        '<b>Dependent</b> = the variable to be <b>estimated</b> (explained). <b>Independent</b> = the one whose value is given (explanatory).<br>'
        '<b>Y on X</b>: Y depends on X; the line is used to estimate Y from a known X.',
        ex('Sales X (₹ cr): mean 40, σ 10; advertisement Y (₹ cr): mean 6, σ 1.5; r = 0.9. How much advertisement is needed for sales of ₹64 crore? (Book Ex 12)',
           ['Advertisement is to be estimated ⇒ Y is dependent ⇒ use Y on X.',
            f'{byx} = 0.9 × 1.5/10 = {g(near(b12, 0.135, 1e-9))}',
            f'Y − 6 = 0.135(X − 40) ⇒ Y = 0.135X + {g(6 - b12 * 40)}; X = 64 ⇒ Y = {g(near(y12, 9.24, 1e-9))}'],
           f'₹{g(y12)} crore'),
        note='Galton’s word: children of very tall or short parents "regress" (step back) towards the average height.'))

    # ---------------- Least squares ----------------
    X1 = [2, 3, 1, 5, 6, 4]
    Y1 = [4, 5, 3, 4, 6, 2]
    n, sx, sy, sxy, sxx, syy = tot(X1, Y1)
    a1, b1 = solve2(n, sx, sy, sx, sxx, sxy)        # na + b∑x = ∑y; a∑x + b∑x² = ∑xy
    res = [y - (a1 + b1 * x) for x, y in zip(X1, Y1)]
    sse = sum(float(e) ** 2 for e in res)
    C.append(card('c12-ls', T2,
        'Method of least squares: what is the error (residual) and what is minimised?',
        'Fit Ŷ = a + bX. Error e<sub>i</sub> = Y<sub>i</sub> − Ŷ<sub>i</sub> (actual − estimated).<br>'
        'Choose a, b so that <b>SSE = ∑e<sub>i</sub><sup>2</sup></b> is the least possible. Then ∑e = 0.',
        ex(f'For x: 2, 3, 1, 5, 6, 4; y: 4, 5, 3, 4, 6, 2 the least-squares line is Ŷ = 2.8 + {g(float(b1), 3)}x. Find the residuals and check their sum.',
           ['e = y − Ŷ for each point: ' + ', '.join(g(near(float(e), p, 0.006), 2) for e, p in zip(res, (0.51, 1.17, -0.14, -0.51, 1.14, -2.17))),
            f'∑e = {g(float(sum(res)) + 0.0, 6) or "0"}',
            f'SSE = ∑e<sup>2</sup> = {g(near(sse, 7.94), 2)}, the least possible for any straight line'],
           f'∑e = 0, SSE = {g(sse, 2)}'),
        fig=F(0, 'Least-squares line'),
        note='Points above the line have e &gt; 0, points below have e &lt; 0; squaring stops them cancelling.'))
    C.append(card('c12-normal', T2,
        'Normal equations for fitting y = a + bx by least squares?',
        '∑y = na + b∑x &nbsp;·&nbsp; ∑xy = a∑x + b∑x<sup>2</sup>',
        ex('Fit y = a + bx by least squares for x: 2, 3, 1, 5, 6, 4; y: 4, 5, 3, 4, 6, 2.',
           [f'n = {n}, ∑x = {sx}, ∑y = {sy}, ∑x<sup>2</sup> = {sxx}, ∑xy = {sxy}',
            f'{sy} = {n}a + {sx}b … (1) &nbsp; {sxy} = {sx}a + {sxx}b … (2)',
            f'(1) × 3.5: 84 = 21a + 73.5b; (2) − that: 6 = 17.5b ⇒ b = {fr(b1.numerator, b1.denominator)} = {g(near(float(b1), 0.343, 0.0005), 3)}',
            f'6a = 24 − 21b ⇒ a = {g(near(float(a1), 2.8, 1e-9))}'],
           f'Ŷ = {g(float(a1))} + {g(float(b1), 3)}x'),
        note='Trick: 1st = sum up y = a + bx; 2nd = multiply y = a + bx by x, then sum up.'))
    C.append(card('c12-ab', T2,
        'Least-squares intercept a and slope b of y = a + bx = ? What does each mean?',
        f'a = ȳ − bx̄ &nbsp;·&nbsp; b = {fr("cov(x, y)", "S<sub>x</sub><sup>2</sup>")} = r{fr("S<sub>y</sub>", "S<sub>x</sub>")}<br>'
        'a = the value of y at x = 0; b = the average change in y per unit change in x. The line passes through (x̄, ȳ).',
        ex('A: An elephant’s age x (yr) vs shoulder height y (ft) has line of best fit y = 3 + 0.175x, so its height at birth is 3 ft. R: The y-intercept gives the height of a one-year-old elephant. (Book Ex 17 · A–R)',
           [f'At birth x = 0 ⇒ y = 3 + 0.175 × 0 = {g(3 + 0.175 * 0)} ft ⇒ A is true.',
            f'One-year-old: x = 1 ⇒ y = 3 + 0.175 = {g(near(3 + 0.175 * 1, 3.175, 1e-9))} ft, not the intercept ⇒ R is false.'],
           '(c) A true, R false'),
        trap='Slope ≠ intercept: in y = 3 + 0.175x, 3 is the value at x = 0 and 0.175 is the change per year.'))

    # ---------------- Regression coefficients ----------------
    slope16 = (30000 - 15000) / (150000 - 100000)
    C.append(card('c12-bmean', T3,
        'What does a regression coefficient tell you? What do its sign and size mean?',
        'b = the <b>average change in the dependent variable for a unit change in the independent</b> variable.<br>'
        'Sign = direction (+ rises together, − opposite). |b| large ⇒ big impact; |b| &lt; 1 ⇒ Y changes by less than a unit.',
        ex('A fitted line of rent y on income x (₹’000) passes through (100, 15) and (150, 30). A: Each ₹1 increase in average monthly income goes with a ₹0.3 increase in average rent. R: The slope of the fitted line is 0.3. (Book Ex 16 · A–R)',
           [f'Slope = Δy/Δx = (30,000 − 15,000)/(1,50,000 − 1,00,000) = 15,000/50,000 = {g(near(slope16, 0.3, 1e-9))}',
            'The slope is the change in rent per ₹1 of income ⇒ A and R are both true, and R explains A.'],
           '(a)'),
        note=f'{byx} = 1.2 means: for every 1-unit rise in x, y rises by 1.2 units on average.'))
    r4, vx4, vy4 = 0.8, 9, 36
    s4x, s4y = vx4 ** 0.5, vy4 ** 0.5
    byx4, bxy4 = r4 * s4y / s4x, r4 * s4x / s4y
    C.append(card('c12-bsig', T3,
        f'{byx} and {bxy} from r and the standard deviations = ?',
        f'{byx} = r {fr(sy_, sx_)} &nbsp;·&nbsp; {bxy} = r {fr(sx_, sy_)} &nbsp;— the <b>first subscript is on top</b>',
        ex('Variances: share A (x) 9, share B (y) 36; r = 0.8. Find both regression coefficients and check that r is their G.M. (Book Ex 4)',
           [f'{sx_} = √9 = {g(s4x)}, {sy_} = √36 = {g(s4y)}',
            f'{byx} = 0.8 × 6/3 = {g(near(byx4, 1.6, 1e-9))}; {bxy} = 0.8 × 3/6 = {g(near(bxy4, 0.4, 1e-9))}',
            f'{byx} × {bxy} = {g(byx4 * bxy4)} ⇒ r = √{g(byx4 * bxy4)} = {g(near((byx4 * bxy4) ** 0.5, 0.8, 1e-9))} ✓'],
           f'{byx} = {g(byx4)}, {bxy} = {g(bxy4)}'),
        trap='Given variances? Take the square root first to get σ.'))
    s5xy, s5xx, s5yy = 24, 36, 44
    C.append(card('c12-bdev', T3,
        f'{byx} and {bxy} from deviations taken from the actual means = ?',
        f'{byx} = {fr("∑xy", "∑x<sup>2</sup>")} &nbsp;·&nbsp; {bxy} = {fr("∑xy", "∑y<sup>2</sup>")} &nbsp;(x = X − X̄, y = Y − Ȳ)',
        ex('∑(X − 60)<sup>2</sup> = 36, ∑(Y − 79)<sup>2</sup> = 44, ∑(X − 60)(Y − 79) = 24, ∑(X − 60) = 0 = ∑(Y − 79). Find both regression coefficients. Which variable changes more for a unit change in the other? (CYP 12.1 Q5)',
           ['The deviations add up to 0 ⇒ 60 and 79 are the actual means.',
            f'{byx} = 24/36 = {g(near(s5xy / s5xx, 0.67), 2)}; {bxy} = 24/44 = {g(near(s5xy / s5yy, 0.55), 2)}',
            f'{byx} &gt; {bxy} ⇒ Y changes more per unit change in X.'],
           f'{byx} = {g(s5xy / s5xx, 2)}, {bxy} = {g(s5xy / s5yy, 2)}; Y changes more'),
        note='The denominator uses the second subscript (the independent variable).'))
    n1, sx1, sy1, sxy1, sxx1, syy1 = tot(X1, Y1)
    num1, den1 = n1 * sxy1 - sx1 * sy1, n1 * sxx1 - sx1 ** 2
    C.append(card('c12-bact', T3,
        f'{byx} and {bxy} from the actual values (totals) = ?',
        f'{byx} = {fr("n∑XY − ∑X∑Y", "n∑X<sup>2</sup> − (∑X)<sup>2</sup>")}<br>{bxy} = {fr("n∑XY − ∑X∑Y", "n∑Y<sup>2</sup> − (∑Y)<sup>2</sup>")}',
        ex('Find b<sub>yx</sub>: X: 2, 3, 1, 5, 6, 4; Y: 4, 5, 3, 4, 6, 2. (Book Ex 1)',
           [f'∑X = {sx1}, ∑Y = {sy1}, ∑X<sup>2</sup> = {sxx1}, ∑Y<sup>2</sup> = {syy1}, ∑XY = {sxy1}, n = {n1}',
            f'Top: 6(90) − 21(24) = 540 − 504 = {num1}',
            f'Bottom: 6(91) − 21<sup>2</sup> = 546 − 441 = {den1}',
            f'{byx} = {fr(num1, den1)} = {g(near(num1 / den1, 0.34), 2)}'],
           f'{byx} = {g(num1 / den1, 2)}'),
        note='Same top for both coefficients; no square roots (unlike r).'))
    H = [25, 28, 32, 36, 38, 40, 42, 50]
    Wf = [22, 25, 30, 32, 35, 40, 37, 48]
    dx2, dy2 = [x - 36 for x in H], [y - 35 for y in Wf]
    n2, sdx, sdy, sdxy, sdxx, sdyy = tot(dx2, dy2)
    top2, bot2 = n2 * sdxy - sdx * sdy, n2 * sdyy - sdy ** 2
    C.append(card('c12-bass', T3,
        f'{byx} and {bxy} by the assumed-mean method = ?',
        f'{byx} = {fr("n∑d<sub>x</sub>d<sub>y</sub> − ∑d<sub>x</sub>∑d<sub>y</sub>", "n∑d<sub>x</sub><sup>2</sup> − (∑d<sub>x</sub>)<sup>2</sup>")}<br><br>'
        f'{bxy} = {fr("n∑d<sub>x</sub>d<sub>y</sub> − ∑d<sub>x</sub>∑d<sub>y</sub>", "n∑d<sub>y</sub><sup>2</sup> − (∑d<sub>y</sub>)<sup>2</sup>")}'
        '<br><br>d<sub>x</sub> = X − a<sub>x</sub>, d<sub>y</sub> = Y − a<sub>y</sub>',
        ex(f'Ages of husband X: 25, 28, 32, 36, 38, 40, 42, 50 and wife Y: 22, 25, 30, 32, 35, 40, 37, 48. Find {bxy} and interpret it. (Book Ex 2)',
           [f'a<sub>x</sub> = 36, a<sub>y</sub> = 35: ∑d<sub>x</sub> = {sdx}, ∑d<sub>y</sub> = {sdy}, ∑d<sub>y</sub><sup>2</sup> = {sdyy}, ∑d<sub>x</sub>d<sub>y</sub> = {sdxy}, n = 8'.replace('-', '−'),
            f'{bxy} = {fr("8(457) − (3)(−11)", "8(501) − (−11)<sup>2</sup>")} = {fr("3656 + 33", "4008 − 121")} = {fr(top2, bot2)} = {g(near(top2 / bot2, 0.95), 2)}',
            f'For every 1-year rise in the wife’s age, the husband’s age rises by {g(top2 / bot2, 2)} year on average.'],
           f'{bxy} = {g(top2 / bot2, 2)}'),
        trap='Minus × minus: −(3)(−11) = +33.'))
    n3 = 30
    wr, co = [(10, 9), (8, 10)], [(12, 11), (6, 8)]
    fix = lambda t, f: t - sum(f(*p) for p in wr) + sum(f(*p) for p in co)
    sxy3, sx3, sy3, sxx3 = fix(414, lambda x, y: x * y), fix(120, lambda x, y: x), fix(90, lambda x, y: y), fix(600, lambda x, y: x * x)
    top3, bot3 = n3 * sxy3 - sx3 * sy3, n3 * sxx3 - sx3 ** 2
    C.append(card('c12-wrong', T3,
        'Some pairs were taken wrongly. How do you correct the totals before finding a regression coefficient?',
        'Correct total = wrong total − (wrong values) + (correct values) — for every total the formula uses (∑X, ∑Y, ∑X<sup>2</sup>, ∑XY …).',
        ex(f'∑XY = 414, ∑X = 120, ∑Y = 90, ∑X<sup>2</sup> = 600, ∑Y<sup>2</sup> = 300, n = 30. Pairs (12, 11), (6, 8) were wrongly taken as (10, 9), (8, 10). Find the correct {byx}. Direct or indirect relation? (Book Ex 3)',
           [f'∑XY = 414 − (90 + 80) + (132 + 48) = {near(sxy3, 424)}; ∑X = 120 − 18 + 18 = {sx3}; ∑Y = 90 − 19 + 19 = {sy3}',
            f'∑X<sup>2</sup> = 600 − (100 + 64) + (144 + 36) = {near(sxx3, 616)}',
            f'{byx} = {fr("30(424) − 120(90)", "30(616) − 120<sup>2</sup>")} = {fr(top3, bot3)} = {g(near(top3 / bot3, 0.47), 2)}'],
           f'{byx} = {g(top3 / bot3, 2)} &gt; 0 ⇒ direct; Y changes by less than 1 unit per unit of X')))

    # ---------------- Regression equations and estimates ----------------
    sx14, sy14 = 25 ** 0.5, 16 ** 0.5
    b14 = 0.81 * sy14 / sx14
    y14 = 12 + b14 * (64 - 54)
    C.append(card('c12-yonx', T4,
        'Regression line of Y on X = ? When do you use it?',
        f'Y − Ȳ = {byx}(X − X̄) &nbsp;— to estimate <b>Y</b> for a given X',
        ex('Capital X (₹’00 cr): mean 54, variance 25; profit Y (₹’00 cr): mean 12, variance 16; r = 0.81. What is the profit if the capital is ₹6400 crore? (Book Ex 14)',
           [f'{sx_} = √25 = {g(sx14)}, {sy_} = √16 = {g(sy14)}; {byx} = 0.81 × 4/5 = {g(near(b14, 0.648, 1e-9))}',
            '₹6400 crore = 64 (in ₹’00 crore)',
            f'Y − 12 = 0.648(64 − 54) ⇒ Y = {g(near(y14, 18.48, 1e-9))} (₹’00 crore)'],
           f'₹{h.num(y14 * 100, 0)} crore'),
        trap='Answers carry units: convert ’00 crore, ’000 or lakh back at the end.'))
    bxy9 = 0.48 * 3 / 4
    x9 = 100 + bxy9 * (150 - 120)
    C.append(card('c12-xony', T4,
        'Regression line of X on Y = ? When do you use it?',
        f'X − X̄ = {bxy}(Y − Ȳ) &nbsp;— to estimate <b>X</b> for a given Y',
        ex('Share A (x): mean ₹100, variance 9; share B (y): mean ₹120, variance 16; r = 0.48. Most likely price of A when B is ₹150? (Book Ex 9)',
           ['Estimate x ⇒ use x on y.',
            f'{bxy} = 0.48 × 3/4 = {g(near(bxy9, 0.36, 1e-9))}',
            f'x − 100 = 0.36(150 − 120) = {g(bxy9 * 30)} ⇒ x = {g(near(x9, 110.80, 1e-9), 2)}'],
           f'₹{x9:.2f}'),
        trap='Never use the Y on X line to estimate X.'))
    X6 = [18, 20, 20, 24, 30]
    Y6 = [24, 50, 48, 64, 99]
    d6x, d6y = [x - 20 for x in X6], [y - 50 for y in Y6]
    n6, s6x, s6y, s6xy, s6xx, _ = tot(d6x, d6y)
    b6 = (n6 * s6xy - s6x * s6y) / (n6 * s6xx - s6x ** 2)
    mx6, my6 = 20 + s6x / n6, 50 + s6y / n6
    y6r = my6 + round(b6, 1) * (40 - mx6)
    y6 = my6 + b6 * (40 - mx6)
    C.append(card('c12-steps', T4,
        'Steps to find a regression line and use it to estimate?',
        '1. Decide which variable is to be estimated (dependent) → 2. find X̄, Ȳ → 3. find the right b → 4. write Y − Ȳ = b(X − X̄) → '
        '5. simplify to Y = a + bX → 6. substitute the given value (with units)',
        ex('Advertisement x (₹’000): 18, 20, 20, 24, 30; sales y (₹ lakh): 24, 50, 48, 64, 99. Estimate sales when ₹40,000 is spent. (Book Ex 6)',
           [f'Estimate y ⇒ y on x. a<sub>x</sub> = 20, a<sub>y</sub> = 50: ∑d<sub>x</sub> = {s6x}, ∑d<sub>y</sub> = {s6y}, ∑d<sub>x</sub><sup>2</sup> = {s6xx}, ∑d<sub>x</sub>d<sub>y</sub> = {near(s6xy, 598)}',
            f'{byx} = {fr("5(598) − 12(35)", "5(120) − 12<sup>2</sup>")} = {fr(n6 * s6xy - s6x * s6y, n6 * s6xx - s6x ** 2)} ≈ {g(b6, 1)}; x̄ = {g(mx6)}, ȳ = {g(my6)}',
            f'₹40,000 = 40 (₹’000): y = 57 + 5.6(40 − 22.4) = 57 + {g(round(b6, 1) * (40 - mx6), 2)} = {g(near(y6r, 155.56, 1e-6), 2)}'],
           f'≈ {g(y6r, 2)} lakh = ₹{h.num(y6r * 100000, 0)} (unrounded b = {g(b6, 3)} gives {g(near(y6, 156.19, 0.006), 2)} lakh)')))
    X5 = [10, 12, 15, 17, 12, 22, 18]
    Y5 = [15, 20, 30, 25, 30, 20, 40]
    d5x, d5y = [x - 15 for x in X5], [y - 30 for y in Y5]
    n5, s5x, s5y, s5xy, s5xx, _ = tot(d5x, d5y)
    b5 = (n5 * s5xy - s5x * s5y) / (n5 * s5xx - s5x ** 2)
    mx5, my5 = 15 + s5x / n5, 30 + s5y / n5
    a5 = my5 - b5 * mx5
    # the book's slip: d_y = -10 for y = 40
    d5yb = d5y[:6] + [-10]
    bb = (n5 * sum(a * b for a, b in zip(d5x, d5yb)) - s5x * sum(d5yb)) / (n5 * s5xx - s5x ** 2)
    near(bb, 15 / 734, 1e-9)
    C.append(card('c12-amean', T4,
        'Assumed-mean method: how do you get the actual means X̄ and Ȳ?',
        f'X̄ = a<sub>x</sub> + {fr("∑d<sub>x</sub>", "n")} &nbsp;·&nbsp; Ȳ = a<sub>y</sub> + {fr("∑d<sub>y</sub>", "n")}',
        ex('P/E ratio x: 10, 12, 15, 17, 12, 22, 18; growth % y: 15, 20, 30, 25, 30, 20, 40. Find b<sub>yx</sub> and the regression line of y on x. (Book Ex 5)',
           [f'a<sub>x</sub> = 15, a<sub>y</sub> = 30: d<sub>y</sub> for y = 40 is <b>+10</b>. ∑d<sub>x</sub> = {s5x}, ∑d<sub>y</sub> = {s5y}, ∑d<sub>x</sub><sup>2</sup> = {s5xx}, ∑d<sub>x</sub>d<sub>y</sub> = {near(s5xy, 55)}'.replace('-', '−'),
            f'{byx} = {fr("7(55) − (1)(−30)", "7(105) − 1<sup>2</sup>")} = {fr(n5 * s5xy - s5x * s5y, n5 * s5xx - s5x ** 2)} = {g(near(b5, 0.565, 0.0005), 3)}',
            f'x̄ = 15 + 1/7 = {g(mx5, 2)}, ȳ = 30 − 30/7 = {g(my5, 2)}',
            f'y − 25.71 = 0.565(x − 15.14) ⇒ y = 0.565x + {g(near(a5, 17.15), 2)}'],
           f'y = {g(b5, 3)}x + {g(a5, 2)} (the book key prints y = 0.02x + 25.407: it took d<sub>y</sub> = −10 for y = 40)'),
        trap='The mean is a<sub>x</sub> + ∑d<sub>x</sub>/n, not a<sub>x</sub>. Check every d by mental subtraction.'))
    n7, SX, SY, SX2, SXY = 25, 79, 107, 293.427, 390.185      # one scale: thousands (sums of squares/products in millions → /1000)
    b7 = (n7 * SXY - SX * SY) / (n7 * SX2 - SX ** 2)
    mx7, my7 = SX / n7, SY / n7
    a7 = my7 - b7 * mx7
    y7 = a7 + b7 * 6
    bk = (n7 * 390185 - SX * SY) / (n7 * 293427 - SX ** 2)
    ak = round(my7 - round(bk, 2) * mx7, 2)
    yk = ak + round(bk, 2) * 6
    near(bk, 1.33); near(ak, 0.08, 1e-9); near(yk, 8.06, 1e-9)
    C.append(card('c12-totals', T4,
        'Only the totals are given (n, ∑X, ∑Y, ∑X<sup>2</sup>, ∑XY). How do you get the line of Y on X and a prediction?',
        f'X̄ = ∑X/n, Ȳ = ∑Y/n → {byx} = {fr("n∑XY − ∑X∑Y", "n∑X<sup>2</sup> − (∑X)<sup>2</sup>")} → Y − Ȳ = {byx}(X − X̄) → substitute X.',
        ex('25 cardholders: X = distance travelled, Y = card charges. ∑X = 79, ∑Y = 107, ∑X<sup>2</sup> = 293427, ∑XY = 390185 (values in ’000). Find the line of Y on X and predict Y for 6000 miles. (Case study, American Express)',
           [f'Work in thousands: X̄ = 79/25 = {g(mx7)}, Ȳ = 107/25 = {g(my7)}; on that scale ∑X<sup>2</sup> = 293.427, ∑XY = 390.185',
            f'{byx} = {fr("25(390.185) − 79(107)", "25(293.427) − 79<sup>2</sup>")} = {fr(g(n7 * SXY - SX * SY, 3), g(n7 * SX2 - SX ** 2, 3))} = {g(near(b7, 1.19), 3)}',
            f'Y − 4.28 = {g(b7, 3)}(X − 3.16) ⇒ Y = {g(b7, 2)}X + {g(near(a7, 0.52), 2)}',
            f'X = 6 ⇒ Y = {g(y7, 3)} thousand'],
           f'about ${h.num(round(y7 * 100) * 10, 0)} (the book key prints Y = 1.33X + 0.08 and ${h.num(round(yk * 1000), 0)}: it mixes the scales)'),
        fig=F(2, 'cardholders'),
        trap='Put every total on ONE scale before it goes into the formula.'))

    # ---------------- Properties of regression ----------------
    xbar1 = Fr(240 - 5 * 32, 8)
    C.append(card('c12-meet', T5,
        'Where do the two regression lines meet?',
        'At the means <b>(X̄, Ȳ)</b>: solve the two equations together to get the means; the point (X̄, Ȳ) satisfies both lines.',
        ex('8x + 5y = 240 is the line of x on y and ȳ = 32. x̄ = ? (a) 10 (b) 20 (c) 40 (d) 32 (Practice MCQ Q1)',
           ['(x̄, ȳ) lies on every regression line.',
            f'8x̄ + 5(32) = 240 ⇒ 8x̄ = 80 ⇒ x̄ = {near(float(xbar1), 10, 1e-9):g}'],
           '(a) 10'),
        fig=F(1, 'always pass through'),
        note='They coincide when r = ±1 and are perpendicular when r = 0.'))
    q5 = -((-2) * Fr(-1, 8)) ** 0.5
    C.append(card('c12-gm', T5,
        'How is r related to the two regression coefficients?',
        f'r = ±√({byx} × {bxy}) &nbsp;— r is their geometric mean and takes their <b>common sign</b> ({byx}, {bxy}, r are all + or all −)',
        ex(f'{byx} = −2, {bxy} = −1/8. r = ? (a) 0.5 (b) 0.25 (c) −0.5 (d) −0.25 (Practice MCQ Q5)',
           [f'{byx} × {bxy} = (−2)(−1/8) = {g(float((-2) * Fr(-1, 8)))}',
            f'√0.25 = 0.5; both coefficients are negative ⇒ r = {g(near(q5, -0.5, 1e-9))}'],
           '(c) −0.5'),
        note=f'Any one of r, {byx}, {bxy} follows from the other two: {byx} × {bxy} = r<sup>2</sup>.',
        trap='r takes the sign of the b’s; it is not always +.'))
    C.append(card('c12-gt1', T5,
        'Can both regression coefficients be greater than 1?',
        f'No. {byx} × {bxy} = r<sup>2</sup> ≤ 1, so if one coefficient is &gt; 1 (in size) the other must be &lt; 1. Both may be &lt; 1.',
        ex(f'A: If {byx} &gt; 1, then {bxy} must also be &gt; 1. R: r is the geometric mean of the two regression coefficients. (Practice Q14 · A–R)',
           [f'If both were &gt; 1, the product r<sup>2</sup> would be &gt; 1: impossible ⇒ A is false.',
            'R is a true property.'],
           '(d) A false, R true'),
        trap=f'{byx} = 1.6 and {bxy} = 0.9? Product 1.44 &gt; 1: not possible.'))
    bvu = Fr(-2, 2) * Fr(3, 2)
    C.append(card('c12-scale', T5,
        'Are regression coefficients affected by a change of origin? By a change of scale?',
        f'Origin: <b>no</b> (adding or subtracting constants changes nothing). Scale: <b>yes</b>. If U = aX + c, V = bY + d then '
        f'b<sub>UV</sub> = {fr("a", "b")} {bxy} and b<sub>VU</sub> = {fr("b", "a")} {byx}.',
        ex(f'u = 2x + 5, v = −2y − 3 and {byx} = 1.5. b<sub>vu</sub> = ? (a) −1/3 (b) −5/2 (c) −3/2 (d) 1/5 (Practice MCQ Q4)',
           ['Here a = 2 (for x) and b = −2 (for y); the +5 and −3 do not matter.',
            f'b<sub>vu</sub> = {fr("b", "a")} {byx} = {fr("−2", "2")} × 1.5 = {g(near(float(bvu), -1.5, 1e-9))}'],
           '(c) −3/2'),
        note='The book writes ±a/b "according as ab &gt; 0 or &lt; 0"; the plain a/b, which keeps the sign, is correct (MCQ Q4 confirms it).'))
    n10, SX10, SY10, SXX10, SYY10, SXY10 = 5, 15, 25, 55, 135, 85
    num10 = n10 * SXY10 - SX10 * SY10
    byx10, bxy10 = num10 / (n10 * SXX10 - SX10 ** 2), num10 / (n10 * SYY10 - SY10 ** 2)
    Y10 = SY10 / n10 + byx10 * (23 - SX10 / n10)
    C.append(card('c12-coincide', T5,
        'When do the two regression lines coincide, and when are they perpendicular?',
        'r = ±1 (perfect correlation) ⇒ the lines <b>coincide</b>. r = 0 ⇒ they are <b>perpendicular</b> (X = X̄ and Y = Ȳ).',
        ex('n = 5, ∑X = 15, ∑Y = 25, ∑X<sup>2</sup> = 55, ∑Y<sup>2</sup> = 135, ∑XY = 85. Find the regression lines; estimate Y when X = 23. (Book Ex 10)',
           [f'X̄ = {g(SX10 / n10)}, Ȳ = {g(SY10 / n10)}; common top = 5(85) − 15(25) = {num10}',
            f'{byx} = {fr(num10, n10 * SXX10 - SX10 ** 2)} = {g(byx10)}; {bxy} = {fr(num10, n10 * SYY10 - SY10 ** 2)} = {g(bxy10)} ⇒ r = {g((byx10 * bxy10) ** 0.5)}',
            'Y − 5 = X − 3 and X − 3 = Y − 5: the same line.',
            f'X = 23 ⇒ Y = {g(near(Y10, 25, 1e-9))}'],
           f'Y = {g(Y10)}')))
    C.append(card('c12-angle', T5,
        'Angle θ between the two regression lines: tan θ = ?',
        f'tan θ = {fr("1 − r<sup>2</sup>", "|r|")} · {fr("σ<sub>x</sub>σ<sub>y</sub>", "σ<sub>x</sub><sup>2</sup> + σ<sub>y</sub><sup>2</sup>")}'
        '<br>Smaller angle ⇒ stronger correlation.',
        ex('A: If the angle between the two regression lines is 90°, then r = 0. R: tan θ = [(1 − r<sup>2</sup>)/|r|] · σ<sub>x</sub>σ<sub>y</sub>/(σ<sub>x</sub><sup>2</sup> + σ<sub>y</sub><sup>2</sup>). (Practice Q13 · A–R)',
           ['r = 0 ⇒ the top (1 − r<sup>2</sup>) = 1 while |r| → 0, so tan θ → ∞ ⇒ θ = 90°.',
            'r = ±1 ⇒ 1 − r<sup>2</sup> = 0 ⇒ tan θ = 0 ⇒ θ = 0 (the lines coincide).',
            'Both true, and the formula explains A.'],
           '(a)')))
    C.append(card('c12-cvr', T5,
        'Correlation vs regression: four differences?',
        '<b>Purpose</b>: degree and direction vs predicting values · <b>Symmetry</b>: r<sub>xy</sub> = r<sub>yx</sub> vs '
        f'{byx} ≠ {bxy} · <b>Size</b>: |r| ≤ 1, no units vs b can exceed 1, has units · '
        '<b>Changes</b>: r ignores origin and scale vs b ignores origin only.',
        ex(f'A: {byx} cannot be found from the regression equation of X on Y. R: The dependent and independent variables interchange in the two equations. (Practice Q12 · A–R)',
           [f'X on Y gives only {bxy}; for {byx} you need the Y on X line (A true).',
            'In Y on X, Y is dependent; in X on Y, X is dependent (R true).',
            'R is not the full reason (book key).'],
           '(b)')))

    # ---------------- Which line is which ----------------
    X8, Y8 = solve2(20, -9, 107, 4, -5, -33)
    bxy8, byx8 = Fr(9, 20), Fr(4, 5)
    C.append(card('c12-identify', T6,
        'Two regression equations are given. How do you find the means and decide which line is Y on X?',
        f'1. Solve them together → (X̄, Ȳ). 2. Assume one is Y on X: write it as Y = … + {byx}X, the other as X = … + {bxy}Y. '
        f'3. Check {byx} × {bxy} ≤ 1 (same signs). 4. r = ±√({byx}{bxy}).',
        ex(f'Regression lines 20X − 9Y = 107 and 4X − 5Y + 33 = 0. Find X̄, Ȳ, {bxy}, {byx} and r. (Book Ex 8)',
           [f'Eq(1) − 5 × Eq(2): 16Y = 272 ⇒ Ȳ = {near(float(Y8), 17, 1e-9):g}; 20X = 107 + 153 ⇒ X̄ = {near(float(X8), 13, 1e-9):g}',
            f'Assume 20X − 9Y = 107 is X on Y: X = (9/20)Y + 107/20 ⇒ {bxy} = 9/20',
            f'4X − 5Y = −33 ⇒ Y = (4/5)X + 33/5 ⇒ {byx} = 4/5',
            f'Product = {g(float(bxy8 * byx8))} ≤ 1 ✓ ⇒ r = √{g(float(bxy8 * byx8))} = {g(near(float(bxy8 * byx8) ** 0.5, 0.6, 1e-9))}'],
           f'X̄ = {X8}, Ȳ = {Y8}, {bxy} = 9/20, {byx} = 4/5, r = {g(float(bxy8 * byx8) ** 0.5)}'),
        note='Write the check "b<sub>yx</sub> × b<sub>xy</sub> = … ≤ 1, so the assumption is right" — it carries a mark.'))
    p_ok, p_bad = Fr(1, 4) * Fr(2, 3), Fr(3, 2) * 4
    C.append(card('c12-swap', T6,
        'You assumed which line is Y on X, and the product of the b’s came out greater than 1. What now?',
        'The assumption is wrong: <b>swap</b> the lines (the other one is Y on X) and work out the b’s again. The product must be ≤ 1.',
        ex(f'Lines 3X − 2Y = 5 and X − 4Y = 7. Find the regression coefficients and r. (Book Ex 13)',
           [f'Try 3X − 2Y = 5 as Y on X: {byx} = 3/2; X − 4Y = 7 as X on Y: {bxy} = 4 ⇒ product {g(float(p_bad))} &gt; 1 ✗',
            f'Swap: X − 4Y = 7 as Y on X: Y = ¼X − 7/4 ⇒ {byx} = ¼; 3X − 2Y = 5 as X on Y: X = ⅔Y + 5/3 ⇒ {bxy} = ⅔',
            f'Product = 1/6 ≤ 1 ✓ ⇒ r = √(1/6) = {g(near(float(p_ok) ** 0.5, 0.41), 2)}'],
           f'{byx} = 1/4, {bxy} = 2/3, r = 1/√6 ≈ {g(float(p_ok) ** 0.5, 2)}'),
        trap='Product of the b’s &gt; 1 ⇒ wrong identification.'))
    X15, Y15 = solve2(-1, 2, 50, -2, 3, 10)
    r15 = (Fr(1, 2) * Fr(3, 2)) ** 0.5
    sy15 = r15 * 3 / 1.5
    C.append(card('c12-sigma', T6,
        'Given the two regression lines and one standard deviation, how do you find the other σ?',
        f'Find {byx}, {bxy} and r from the lines, then use {byx} = r{fr(sy_, sx_)} (or {bxy} = r{fr(sx_, sy_)}) and solve for the unknown σ.',
        ex(f'Regression lines 2y − x = 50 and 3y − 2x = 10. Find (i) the means (ii) which line is y on x (iii) r (iv) {sy_} if the variance of x is 9. (Book Ex 7/15)',
           [f'(i) Solving: x̄ = {near(float(X15), 130, 1e-9):g}, ȳ = {near(float(Y15), 90, 1e-9):g}',
            f'(ii) 2y − x = 50 as y on x: y = ½x + 25 ⇒ {byx} = ½; 3y − 2x = 10 ⇒ x = (3/2)y − 5 ⇒ {bxy} = 3/2; product ¾ ≤ 1 ✓',
            f'(iii) r = √¾ = √3/2 ≈ {g(near(r15, 0.87), 2)}',
            f'(iv) {sx_} = 3: 3/2 = (√3/2)(3)/{sy_} ⇒ {sy_} = √3 ≈ {g(near(sy15, 3 ** 0.5, 1e-9), 3)}'],
           f'(130, 90); 2y − x = 50 is y on x; r = √3/2; {sy_} = √3'),
        trap='Given a variance, take its square root first.'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" and "Traps" boxes ----------------
    trap, work = h.trap, h.work
    C.append(trap('t12-intercept', T2,
        work('An elephant’s shoulder height y (ft) on age x (yr): y = 3 + 0.175x. How tall is a one-year-old elephant? (Book Ex 17)',
             ['The intercept is 3.', 'So a one-year-old elephant is 3 ft tall.']),
        'The intercept is the height at x = 0 (at birth). For one year, put x = 1.',
        f'x = 1: y = 3 + 0.175 × 1 = <b>{g(3 + 0.175)} ft</b> (3 ft is the height at birth)'))
    bw12 = 0.9 * 10 / 1.5
    yw12 = 6 + bw12 * (64 - 40)
    C.append(trap('t12-swap', T3,
        work('Sales X: mean 40, σ 10; advertisement Y: mean 6, σ 1.5 (₹ crore); r = 0.9. Advertisement needed for sales of ₹64 crore? (Book Ex 12)',
             [f'{byx} = 0.9 × {fr("10", "1.5")} = {g(bw12)}',
              f'Y − 6 = {g(bw12)}(64 − 40) ⇒ Y = ₹{g(yw12)} crore']),
        f'The σ’s are swapped: {byx} = r × σ<sub>y</sub>/σ<sub>x</sub> (the first subscript goes on top).',
        f'{byx} = 0.9 × {fr("1.5", "10")} = {g(b12)}; Y = 6 + {g(b12)}(24) = <b>₹{g(y12)} crore</b>'))
    bw14 = 0.81 * 16 / 25
    yw14 = 12 + bw14 * (64 - 54)
    C.append(trap('t12-variance', T3,
        work('Capital X: mean 54, variance 25; profit Y: mean 12, variance 16 (₹’00 cr); r = 0.81. Profit when capital is ₹6400 crore? (Book Ex 14)',
             [f'{byx} = 0.81 × {fr("16", "25")} = {g(bw14)}',
              f'Y = 12 + {g(bw14)}(64 − 54) = {g(yw14)} ⇒ ₹{h.num(yw14 * 100, 1)} crore']),
        'Variances were put in place of standard deviations. Take the square roots first: σ<sub>x</sub> = 5, σ<sub>y</sub> = 4.',
        f'{byx} = 0.81 × {fr("4", "5")} = {g(b14)}; Y = 12 + {g(b14)}(10) = {g(y14)} ⇒ <b>₹{h.num(y14 * 100, 0)} crore</b>'))
    bw9 = 0.48 * 4 / 3
    xw9 = 100 + bw9 * (150 - 120)
    C.append(trap('t12-xony', T4,
        work('Share A (x): mean ₹100, variance 9; share B (y): mean ₹120, variance 16; r = 0.48. Most likely price of A when B is ₹150? (Book Ex 9)',
             [f'Use y on x: {byx} = 0.48 × 4/3 = {g(bw9)}',
              f'x − 100 = {g(bw9)}(150 − 120) ⇒ x = ₹{xw9:.2f}']),
        'x is to be estimated, so use the line of x on y with b<sub>xy</sub> = r σ<sub>x</sub>/σ<sub>y</sub>.',
        f'{bxy} = 0.48 × 3/4 = {g(bxy9)}; x = 100 + {g(bxy9)}(30) = <b>₹{x9:.2f}</b>'))
    d5yw = d5y[:6] + [-10]
    s5yw, s5xyw = sum(d5yw), sum(a * b for a, b in zip(d5x, d5yw))
    b5w = (n5 * s5xyw - s5x * s5yw) / (n5 * s5xx - s5x ** 2)
    near(s5yw, -50, 1e-9); near(s5xyw, -5, 1e-9); near(b5w, 0.02, 0.001)
    C.append(trap('t12-dy', T4,
        work('P/E x: 10, 12, 15, 17, 12, 22, 18; growth y: 15, 20, 30, 25, 30, 20, 40; a<sub>x</sub> = 15, a<sub>y</sub> = 30. Find {byx}. (Book Ex 5)'.format(byx=byx),
             ['d<sub>y</sub> = −15, −10, 0, −5, 0, −10, −10',
              f'∑d<sub>x</sub> = {s5x}, ∑d<sub>y</sub> = {s5yw}, ∑d<sub>x</sub><sup>2</sup> = {s5xx}, ∑d<sub>x</sub>d<sub>y</sub> = {s5xyw}'.replace('-', '−'),
              f'{byx} = {fr(f"7({s5xyw}) − (1)({s5yw})".replace("-", "−"), "7(105) − 1<sup>2</sup>")} = {fr(g(n5 * s5xyw - s5x * s5yw), "734")} = {g(b5w, 2)}']),
        'Sign slip in the d<sub>y</sub> column: y = 40 gives d<sub>y</sub> = 40 − 30 = +10, not −10 (the book’s own key makes this slip).',
        f'd<sub>y</sub> for 40 = +10 ⇒ ∑d<sub>y</sub> = {s5y}, ∑d<sub>x</sub>d<sub>y</sub> = {s5xy}'.replace('-', '−') +
        f'<br>{byx} = {fr("415", "734")} = <b>{g(b5, 3)}</b>; y = {g(b5, 3)}x + {g(a5, 2)}'))
    C.append(trap('t12-sign', T5,
        work(f'{byx} = −2 and {bxy} = −1/8. Find r. (Practice MCQ Q5)',
             [f'r<sup>2</sup> = (−2)(−1/8) = {g(2 / 8)}', f'r = √{g(2 / 8)} = {g((2 / 8) ** 0.5)}']),
        'r takes the common sign of the regression coefficients; both are negative here.',
        f'r = −√{g(2 / 8)} = <b>{g(q5)}</b>'))
    C.append(trap('t12-identify', T6,
        work('Regression lines 3X − 2Y = 5 and X − 4Y = 7. Find r. (Book Ex 13)',
             [f'3X − 2Y = 5 as Y on X: Y = 1.5X − 2.5 ⇒ {byx} = 3/2',
              f'X − 4Y = 7 as X on Y: X = 4Y + 7 ⇒ {bxy} = 4',
              f'r = √(3/2 × 4) = √6 = {g(6 ** 0.5, 2)}']),
        f'The product of the b’s is 6 &gt; 1 (r would be &gt; 1): the guess is wrong, so swap the lines.',
        f'X − 4Y = 7 is Y on X ({byx} = 1/4); 3X − 2Y = 5 is X on Y ({bxy} = 2/3). Product 1/6 ≤ 1 ✓ ⇒ <b>r = 1/√6 ≈ {g(float(p_ok) ** 0.5, 2)}</b>'))
    return C
