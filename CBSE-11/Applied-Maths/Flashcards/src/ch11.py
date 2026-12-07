"""Ch 11 Correlation Analysis: formula flashcards. Every r and r_s below is computed here from the data (totals, ranks,
squared differences); `near` ties it to the figure the verified Notes (Study-Guides/src/frag/ch11_detail.html) print.
Figures are the Notes' own figures (h.fig)."""
CH = 11
TITLE = 'Correlation Analysis'
UNIT = 'V'
TOPICS = [
    ('Correlation and its types', '1-correlation-meaning-types'),
    ('Scatter diagram', '2-scatter-diagram'),
    ('Karl Pearson’s r', '3-karl-pearson-s-coefficient-of-correlation-prod'),
    ('Properties of r', 'properties-of-r'),
    ('Spearman’s rank correlation', '4-spearman-s-rank-correlation-coefficient-rs'),
    ('Pearson vs Spearman', '4-spearman-s-rank-correlation-coefficient-rs'),
]


def ranks(v, desc=True):
    """rank 1 = largest (desc) or smallest; tied values share the average of the ranks they occupy"""
    s = sorted(v, reverse=desc)
    return [sum(i + 1 for i, w in enumerate(s) if w == x) / s.count(x) for x in v]


def pearson(X, Y):
    n = len(X)
    sx, sy = sum(X), sum(Y)
    sxy = sum(a * b for a, b in zip(X, Y))
    sxx, syy = sum(a * a for a in X), sum(b * b for b in Y)
    return (n * sxy - sx * sy) / ((n * sxx - sx ** 2) ** 0.5 * (n * syy - sy ** 2) ** 0.5)


def cf(v):
    """Spearman's tie correction: sum of m(m^2 - 1)/12 over every group of m equal values"""
    return sum(m * (m * m - 1) / 12 for m in (v.count(x) for x in set(v)) if m > 1)


GAPS = {
    'c11-range': '−1 ≤ r ≤ 1',
    'c11-cov': 'N σ<sub>x</sub> σ<sub>y</sub>',
    'c11-direct': '√(∑x<sup>2</sup> · ∑y<sup>2</sup>)',
    'c11-actual': 'n∑XY − ∑X ∑Y',
    'c11-assumed': '√(n∑d<sub>x</sub><sup>2</sup> − (∑d<sub>x</sub>)<sup>2</sup>)',
    'c11-origin': 'the same sign',
    'c11-sign': '<b>sign</b>',
    'c11-rs': 'n(n<sup>2</sup> − 1)',
    'c11-tie': '<b>average</b>',
    'c11-cf': '<span class="fr"><span>m(m<sup>2</sup> − 1)</span><span>12</span></span>',
    'c11-findn': '<span class="fr"><span>6∑d<sup>2</sup></span><span>1 − r<sub>s</sub></span></span>',
}


def cards(h):
    fr, g, near, card, ex, fig = h.fr, h.g, h.near, h.card, h.ex, h.fig
    F = lambda n, has: fig('ch11_detail', n, has)
    sq = lambda t: f'√({t})'
    C = []
    T1, T2, T3, T4, T5, T6 = (t for t, _ in TOPICS)

    # ---------------- Correlation and its types ----------------
    C.append(card('c11-range', T1,
        'What does the correlation coefficient r measure, what values can it take, and what does each value mean?',
        'The <b>direction</b> and <b>strength</b> of the <b>linear</b> relation between two variables.<br>'
        '<b>−1 ≤ r ≤ 1</b>: r = +1 perfect positive · r &gt; 0 positive (direct) · r = 0 no linear correlation · r &lt; 0 negative (inverse) · r = −1 perfect negative.',
        ex('r can never be: (a) less than −1 (b) between −1 and 0 (c) 0 (d) between 0 and 1. (Ex 10)',
           ['r always lies in [−1, 1].',
            'Values between −1 and 0, the value 0 and values between 0 and 1 are all possible.',
            'Only "less than −1" falls outside the range.'],
           '(a) less than −1'),
        fig=F(0, 'Scale of r'),
        note='r is a pure number (no units) and r<sub>xy</sub> = r<sub>yx</sub>.',
        trap='Got |r| &gt; 1? There is an arithmetic error: re-check the totals.'))
    C.append(card('c11-types', T1,
        'Positive, negative and zero correlation: what does each mean? Give an example of each.',
        '<b>Positive (direct)</b>: both rise or fall together — height and weight of children.<br>'
        '<b>Negative (inverse)</b>: one rises, the other falls — price and quantity demanded.<br>'
        '<b>Zero</b>: no linear trend — shoe size and marks.',
        ex('The correlation between sales of air conditioners and temperature is (a) spurious (b) zero (c) negative (d) positive. (Practice MCQ Q4)',
           ['When the temperature rises, more air conditioners are sold.',
            'Both variables move in the same direction ⇒ positive correlation.'],
           '(d) positive'),
        note='Perfect correlation (r = ±1): every point lies exactly on one straight line.'))
    C.append(card('c11-cause', T1,
        'Does a high r prove that one variable causes the other? What does r = 0 really tell you?',
        'No: <b>correlation ≠ causation</b>. Variables that move together with no cause-and-effect link show <b>spurious (non-sense)</b> correlation '
        '(ice-cream sales and drowning cases).<br>r = 0 means no <b>linear</b> relation; a curved (U-shaped) relation is still possible.',
        ex('A: For points lying on a horizontal line, r = 0. R: The line neither rises nor falls, so a change in x makes no change in y. (Ex 14 · A–R)',
           ['A horizontal line: y stays the same whatever x is, so there is no linear trend ⇒ the book takes r = 0 (A true).',
            'R says exactly why: a change in x brings no change in y (R true).',
            'R explains A.'],
           '(a) both true, R explains A (strictly, σ<sub>y</sub> = 0 and r cannot be worked out)'),
        trap='r = 0 means "uncorrelated", not "independent".'))

    # ---------------- Scatter diagram ----------------
    C.append(card('c11-scatter', T2,
        'How do you read the direction and the degree of correlation from a scatter diagram?',
        'Upward trend (left → right) ⇒ <b>positive</b>; downward ⇒ <b>negative</b>.<br>'
        'Points close to a line ⇒ <b>high</b> degree; widely scattered ⇒ low; no trend ⇒ zero; all on a line ⇒ perfect (r = ±1).',
        ex('Points on a scatter diagram are almost on a straight line with an upward trend. It is a case of: (a) perfect +ve (b) perfect −ve (c) zero (d) high degree of +ve. (Ex 9)',
           ['Upward trend ⇒ positive.',
            '"Almost" on the line, not exactly ⇒ not perfect, but a high degree.'],
           '(d) high degree of positive correlation'),
        fig=F(1, 'Particular cases'),
        trap='A scatter diagram shows direction and degree but gives NO exact value of r.'))
    X1 = [10, 20, 30, 40, 50, 60, 70]
    Y1 = [8 * x for x in X1]
    r1 = pearson(X1, Y1)
    C.append(card('c11-perfect', T2,
        'All the points of a scatter diagram lie on one straight line. What is r?',
        'r = <b>+1</b> if the line rises (positive slope) &nbsp;·&nbsp; r = <b>−1</b> if it falls (negative slope)',
        ex('Draw a scatter diagram and comment: X: 10, 20, 30, 40, 50, 60, 70; Y: 80, 160, 240, 320, 400, 480, 560. (Book Ex 1)',
           ['Plot (10, 80), (20, 160), …, (70, 560).',
            'Every Y = 8X, so all the points lie on one straight line with a positive slope.',
            f'Check with the formula: r = {g(near(r1, 1))}.'],
           f'Perfect positive correlation, r = +{g(r1)}'),
        fig=F(2, 'Example 1'),
        note='In the exam: label both axes, write the scale, plot dots (don\'t join them), then comment on direction + degree.'))

    # ---------------- Karl Pearson's r ----------------
    C.append(card('c11-cov', T3,
        'Karl Pearson’s r in terms of covariance and standard deviations = ?',
        f'r = {fr("Cov(x, y)", "σ<sub>x</sub> σ<sub>y</sub>")} = {fr("∑xy", "N σ<sub>x</sub> σ<sub>y</sub>")} &nbsp;where Cov(x, y) = {fr("∑(X − X̄)(Y − Ȳ)", "N")}',
        ex(f'Which is NOT a correct formula for r? (a) {fr("∑xy", sq("∑x<sup>2</sup>∑y<sup>2</sup>"))} (b) {fr("∑xy", "Nσ<sub>x</sub>σ<sub>y</sub>")} '
           f'(c) {fr("cov(x, y)", "σ<sub>x</sub>σ<sub>y</sub>")} (d) {fr("1 − 6∑D<sup>2</sup>", "N(N<sup>2</sup> − 1)")} (Ex 12)',
           ['(a), (b) and (c) are the same Pearson r written three ways.',
            '(d) looks like Spearman, but Spearman is 1 − [6∑D<sup>2</sup> ÷ N(N<sup>2</sup> − 1)]: only the fraction is over N(N<sup>2</sup> − 1).'],
           '(d)'),
        note='Product-moment r: the mean product of deviations, divided by both standard deviations.'))
    X2 = [1, 3, 4, 6, 8, 9, 11, 14]
    Y2 = [1, 2, 4, 4, 5, 7, 8, 9]
    mx2, my2 = sum(X2) / 8, sum(Y2) / 8
    sxx2 = sum((a - mx2) ** 2 for a in X2)
    syy2 = sum((b - my2) ** 2 for b in Y2)
    sxy2 = sum((a - mx2) * (b - my2) for a, b in zip(X2, Y2))
    den2 = (sxx2 * syy2) ** 0.5
    r2 = sxy2 / den2
    C.append(card('c11-direct', T3,
        'Pearson’s r by the direct method (deviations from the actual means) = ?',
        f'r = {fr("∑xy", sq("∑x<sup>2</sup> · ∑y<sup>2</sup>"))} &nbsp;where x = X − X̄, y = Y − Ȳ',
        ex('Scores of 8 students in two tests. Test 1 (X): 1, 3, 4, 6, 8, 9, 11, 14; Test 2 (Y): 1, 2, 4, 4, 5, 7, 8, 9. Find Karl Pearson’s r. (Book Ex 2)',
           [f'X̄ = 56/8 = {g(mx2)}, Ȳ = 40/8 = {g(my2)} (whole numbers ⇒ direct method)',
            f'Columns x = X − 7, y = Y − 5: ∑x<sup>2</sup> = {g(near(sxx2, 132))}, ∑y<sup>2</sup> = {g(near(syy2, 56))}, ∑xy = {g(near(sxy2, 84))}',
            f'r = {fr("84", sq("132 × 56"))} = {fr("84", g(near(den2, 85.98), 2))} = {g(near(r2, 0.977, 0.0005), 3)}'],
           f'r = {g(r2, 3)} → very high positive correlation'),
        note='Use it when X̄ and Ȳ are whole numbers. Check: ∑x = ∑y = 0.',
        trap='Always end with an interpretation: direction + degree (usually ½ mark).'))
    X3 = [2, 3, 5, 5, 8, 6]
    Y3 = [9, 8, 8, 6, 5, 3]
    n3 = 6
    sx3, sy3 = sum(X3), sum(Y3)
    sxy3 = sum(a * b for a, b in zip(X3, Y3))
    sxx3, syy3 = sum(a * a for a in X3), sum(b * b for b in Y3)
    num3 = n3 * sxy3 - sx3 * sy3
    r3 = pearson(X3, Y3)
    C.append(card('c11-actual', T3,
        'Pearson’s r from the actual values (only the totals) = ?',
        f'r = {fr("n∑XY − ∑X ∑Y", sq("n∑X<sup>2</sup> − (∑X)<sup>2</sup>") + " · " + sq("n∑Y<sup>2</sup> − (∑Y)<sup>2</sup>"))}'
        '<br>Excel: =CORREL(range 1, range 2) = =PEARSON(range 1, range 2)',
        ex('X: 2, 3, 5, 5, 8, 6; Y: 9, 8, 8, 6, 5, 3. Find r. (Book Ex 3)',
           [f'n = 6, ∑X = {sx3}, ∑Y = {sy3}, ∑XY = {sxy3}, ∑X<sup>2</sup> = {sxx3}, ∑Y<sup>2</sup> = {syy3}',
            f'Top: 6(170) − 29(39) = {num3}'.replace('-', '−'),
            f'Bottom: √(978 − 841) √(1674 − 1521) = √{n3 * sxx3 - sx3 ** 2} × √{n3 * syy3 - sy3 ** 2}',
            f'r = {fr(g(num3), "√137 √153")} = {g(near(r3, -0.767, 0.0005), 3)}'],
           f'r = {g(r3, 3)}, fairly high negative (the book prints −0.766)'),
        note='Memory: "n times the product-sum minus sum times sum"; the bottom repeats the pattern with X·X and Y·Y.',
        trap='∑X<sup>2</sup> and (∑X)<sup>2</sup> are different numbers.'))
    X4 = [60, 55, 62, 62, 64, 56, 54, 70]
    Y4 = [31, 28, 26, 30, 35, 24, 24, 28]
    dx4, dy4 = [x - 60 for x in X4], [y - 30 for y in Y4]
    s4 = (sum(dx4), sum(dy4), sum(a * b for a, b in zip(dx4, dy4)), sum(a * a for a in dx4), sum(b * b for b in dy4))
    top4 = 8 * s4[2] - s4[0] * s4[1]
    r4 = pearson(dx4, dy4)
    C.append(card('c11-assumed', T3,
        'Pearson’s r by the assumed-mean (short-cut) method = ?',
        f'r = {fr("n∑d<sub>x</sub>d<sub>y</sub> − ∑d<sub>x</sub> ∑d<sub>y</sub>", sq("n∑d<sub>x</sub><sup>2</sup> − (∑d<sub>x</sub>)<sup>2</sup>") + " · " + sq("n∑d<sub>y</sub><sup>2</sup> − (∑d<sub>y</sub>)<sup>2</sup>"))}'
        '<br>d<sub>x</sub> = X − a<sub>x</sub>, d<sub>y</sub> = Y − a<sub>y</sub> (the actual-value formula with X → d<sub>x</sub>, Y → d<sub>y</sub>)',
        ex('Salary X (₹’000): 60, 55, 62, 62, 64, 56, 54, 70; daily sales Y (₹’000): 31, 28, 26, 30, 35, 24, 24, 28. Find r by the assumed-mean method (a<sub>x</sub> = 60, a<sub>y</sub> = 30) and interpret it. (Book Ex 4)',
           [f'∑d<sub>x</sub> = {s4[0]}, ∑d<sub>y</sub> = {s4[1]}, ∑d<sub>x</sub>d<sub>y</sub> = {s4[2]}, ∑d<sub>x</sub><sup>2</sup> = {s4[3]}, ∑d<sub>y</sub><sup>2</sup> = {s4[4]}'.replace('-', '−'),
            f'Top: 8(62) − (3)(−14) = 496 + 42 = {top4}',
            f'Bottom: √(1608 − 9) √(976 − 196) = √{8 * s4[3] - s4[0] ** 2} √{8 * s4[4] - s4[1] ** 2} = {g(((8 * s4[3] - s4[0] ** 2) * (8 * s4[4] - s4[1] ** 2)) ** 0.5, 1)}',
            f'r = {fr("538", "1116.8")} = {g(near(r4, 0.48), 2)}'],
           f'r = {g(r4, 2)}: moderate (low) positive correlation'),
        note='Use it when the means are fractions or the values are large. It works because r ignores a change of origin.',
        trap='Minus × minus: −(3)(−14) = +42, so the top is 496 + 42.'))
    X5 = [62, 68, 72, 70, 80, 90, 100, 110]
    Y5 = [45, 75, 40, 45, 64, 70, 82, 84]
    dx5, dy5 = [x - 80 for x in X5], [y - 70 for y in Y5]
    s5 = (sum(dx5), sum(dy5), sum(a * b for a, b in zip(dx5, dy5)), sum(a * a for a in dx5), sum(b * b for b in dy5))
    top5 = 8 * s5[2] - s5[0] * s5[1]
    b5x, b5y = 8 * s5[3] - s5[0] ** 2, 8 * s5[4] - s5[1] ** 2
    r5 = top5 / (b5x ** 0.5 * b5y ** 0.5)
    C.append(card('c11-steps', T3,
        'Steps of the assumed-mean method for Pearson’s r (the most used in exams)?',
        '1. Choose a<sub>x</sub>, a<sub>y</sub> (middle values) → 2. d<sub>x</sub> = X − a<sub>x</sub>, d<sub>y</sub> = Y − a<sub>y</sub> → '
        '3. columns d<sub>x</sub>d<sub>y</sub>, d<sub>x</sub><sup>2</sup>, d<sub>y</sub><sup>2</sup> → 4. five totals → 5. substitute and simplify → 6. interpret',
        ex('Weights (kg) of fathers X: 62, 68, 72, 70, 80, 90, 100, 110 and sons Y: 45, 75, 40, 45, 64, 70, 82, 84. Find r (a<sub>x</sub> = 80, a<sub>y</sub> = 70). (Book Ex 5)',
           [f'Totals: ∑d<sub>x</sub> = {near(s5[0], 12)}, ∑d<sub>y</sub> = {s5[1]}, ∑d<sub>x</sub>d<sub>y</sub> = {near(s5[2], 1540)}, ∑d<sub>x</sub><sup>2</sup> = {near(s5[3], 2032)}, ∑d<sub>y</sub><sup>2</sup> = {near(s5[4], 2551)}'.replace('-', '−'),
            f'Top: 8(1540) − 12(−55) = {near(top5, 12980)}',
            f'Bottom: √{b5x} × √{b5y} = {g(b5x ** 0.5 * b5y ** 0.5, 1)}',
            f'r = {g(r5, 4)} ≈ {g(near(r5, 0.776, 0.0005), 3)}'],
           f'r = {g(r5, 3)}, high positive (the book rounds to 0.775)'),
        note='Write the formula before substituting: method marks come even if the arithmetic slips.'))
    n6 = 25
    w = [(8, 6), (6, 14)]
    c = [(6, 8), (8, 12)]
    fix = lambda tot, f: tot - sum(f(*p) for p in w) + sum(f(*p) for p in c)
    sx6, sy6 = fix(125, lambda x, y: x), fix(100, lambda x, y: y)
    sxx6, syy6, sxy6 = fix(650, lambda x, y: x * x), fix(460, lambda x, y: y * y), fix(508, lambda x, y: x * y)
    r6 = (n6 * sxy6 - sx6 * sy6) / ((n6 * sxx6 - sx6 ** 2) ** 0.5 * (n6 * syy6 - sy6 ** 2) ** 0.5)
    C.append(card('c11-wrong', T3,
        'Some pairs were copied wrongly. How do you correct the totals before finding r?',
        'Correct total = wrong total − (wrong values) + (correct values)<br>— for <b>every</b> total: ∑x, ∑y, ∑x<sup>2</sup>, ∑y<sup>2</sup>, ∑xy',
        ex('n = 25, ∑x = 125, ∑y = 100, ∑x<sup>2</sup> = 650, ∑y<sup>2</sup> = 460, ∑xy = 508. Pairs (8, 6), (6, 14) were copied instead of (6, 8), (8, 12). Find the correct r. (CYP 11.1 Q5)',
           [f'∑x = {sx6}, ∑y = {sy6}, ∑x<sup>2</sup> = {sxx6} (unchanged)',
            f'∑y<sup>2</sup> = 460 − (36 + 196) + (64 + 144) = {near(syy6, 436)}',
            f'∑xy = 508 − (48 + 84) + (48 + 96) = {near(sxy6, 520)}',
            f'r = {fr("25(520) − 125(100)", "√625 √900")} = {fr(g(n6 * sxy6 - sx6 * sy6), g((n6 * sxx6 - sx6 ** 2) ** 0.5 * (n6 * syy6 - sy6 ** 2) ** 0.5))} = {g(near(r6, 0.67), 2)}'],
           f'r = {g(r6, 2)}'),
        trap='Forgetting to correct one of the five totals (often ∑xy).'))

    # ---------------- Properties of r ----------------
    C.append(card('c11-origin', T4,
        'What happens to r under a change of origin and scale, U = (X − a)/h, V = (Y − b)/k?',
        'Nothing: r<sub>UV</sub> = r<sub>XY</sub> when h and k have the same sign. r is <b>independent of change of origin and scale</b> '
        '(that is why the assumed-mean method works).',
        ex('A: If r between x and y is +1, then r between x/2 and y/2 is ½. R: r is independent of change of origin and scale. (Ex 13 · A–R)',
           ['Dividing both by 2 is only a change of scale, so r stays +1 ⇒ A is false.',
            'R is a true property.'],
           '(d) A false, R true'),
        note='Same idea: r(x, y) = 0.87 ⇒ r(2x, y − 2) = 0.87 (Practice Q9).'))
    C.append(card('c11-sign', T4,
        'One variable is multiplied by a negative number. What happens to r?',
        'Only the <b>sign</b> of r changes; |r| stays the same (h and k of opposite signs ⇒ r<sub>UV</sub> = −r<sub>XY</sub>).',
        ex('r between X and Y is 0.5. Find r between −X and Y. (Self-check 3)',
           ['−X is X with scale factor −1: the size of r is unchanged.',
            'One negative factor flips the sign.'],
           'r = −0.5'),
        trap='Two negative factors (−X and −Y) flip the sign twice: r is unchanged.'))
    rcs = 0.96
    C.append(card('c11-r2', T4,
        'What do r<sup>2</sup> and 1 − r<sup>2</sup> measure?',
        'r<sup>2</sup> (coefficient of determination) = the share of the variation <b>explained</b> by the linear relation; 1 − r<sup>2</sup> = unexplained.<br>'
        'r<sup>2</sup> &gt; 1 − r<sup>2</sup> ⇒ the correlation is strong (significant).',
        ex('For AQI vs PM2.5 in Delhi (11 days, Jan 2026), r is about 0.96. What do r<sup>2</sup> and 1 − r<sup>2</sup> tell us? (Case Study 2)',
           [f'r<sup>2</sup> = (0.96)<sup>2</sup> = {g(rcs ** 2)} ≈ {g(near(rcs ** 2, 0.92), 2)} → about {round(rcs ** 2 * 100)}% of the variation is explained',
            f'1 − r<sup>2</sup> ≈ {g(near(1 - rcs ** 2, 0.08), 2)} is unexplained',
            'r<sup>2</sup> is far bigger than 1 − r<sup>2</sup>.'],
           'Very strong, highly significant correlation'),
        note='Quick: r = 0.8 ⇒ r<sup>2</sup> = 0.64 ⇒ 64% explained.'))

    # ---------------- Spearman's rank correlation ----------------
    X7 = [52, 60, 68, 75, 80, 88, 90]
    Y7 = [28, 25, 26, 27, 24, 29, 30]
    R7x, R7y = ranks(X7), ranks(Y7)
    d7 = [a - b for a, b in zip(R7x, R7y)]
    D7 = sum(d * d for d in d7)
    rs7 = 1 - 6 * D7 / (7 * (49 - 1))
    C.append(card('c11-rs', T5,
        'Spearman’s rank correlation coefficient (no tied ranks) = ?',
        f'r<sub>s</sub> = 1 − {fr("6∑d<sup>2</sup>", "n(n<sup>2</sup> − 1)")} &nbsp;where d = R<sub>x</sub> − R<sub>y</sub>, n = number of pairs',
        ex('Theory: 52, 60, 68, 75, 80, 88, 90; Practical: 28, 25, 26, 27, 24, 29, 30. Find Spearman’s rank correlation and interpret it. (Book Ex 7)',
           ['Descending ranks: R<sub>x</sub> = ' + ', '.join(g(v) for v in R7x) + '; R<sub>y</sub> = ' + ', '.join(g(v) for v in R7y),
            'd = ' + ', '.join(g(v) for v in d7) + f' → ∑d = {g(sum(d7))}, ∑d<sup>2</sup> = {g(near(D7, 32))}',
            f'r<sub>s</sub> = 1 − {fr("6 × 32", "7(49 − 1)")} = 1 − {fr("192", "336")} = {fr("144", "336")} = {g(near(rs7, 0.43), 2)}'],
           f'r<sub>s</sub> = {g(rs7, 2)}, moderate positive'),
        note='Memory: "1 − 6∑d<sup>2</sup> over n into n-squared-minus-one".',
        trap='"1 − 6∑D<sup>2</sup>" all over N(N<sup>2</sup> − 1) is a WRONG formula: only the fraction sits over n(n<sup>2</sup> − 1).'))
    IQ = [99, 120, 98, 102, 123, 105, 85, 110, 117, 90]
    EQ = [3, 0, 30, 45, 16, 25, 17, 24, 26, 5]
    R6x, R6y = ranks(IQ, False), ranks(EQ, False)
    # the book's EQ ranks: 3 → 2, 0 → 1 ... (ascending); check it equals the book table
    D6 = sum((a - b) ** 2 for a, b in zip(R6x, R6y))
    rs6 = 1 - 6 * D6 / (10 * 99)
    C.append(card('c11-rank', T5,
        'How do you rank the data for Spearman’s r<sub>s</sub>, and what check catches a ranking error?',
        '1. Rank x and y in the <b>same order</b> (book: descending, largest = 1; ascending is fine if used for both). '
        '2. d = R<sub>x</sub> − R<sub>y</sub>. 3. Check <b>∑d = 0</b>, then square: ∑d<sup>2</sup>. 4. Use the formula.',
        ex('IQ: 99, 120, 98, 102, 123, 105, 85, 110, 117, 90; EQ: 3, 0, 30, 45, 16, 25, 17, 24, 26, 5. Find Spearman’s r<sub>s</sub> and interpret it. (Book Ex 6)',
           ['Ascending ranks (both): R(IQ) = ' + ', '.join(g(v) for v in R6x),
            'R(EQ) = ' + ', '.join(g(v) for v in R6y),
            f'∑d = {g(sum(a - b for a, b in zip(R6x, R6y)))}, ∑d<sup>2</sup> = {g(near(D6, 184))}, n = 10',
            f'r<sub>s</sub> = 1 − {fr("6 × 184", "10(100 − 1)")} = 1 − {fr("1104", "990")} = {g(near(rs6, -0.115, 0.0005), 3)}'],
           f'r<sub>s</sub> = {g(rs6, 3)}: very low negative correlation'),
        trap='One variable descending, the other ascending ⇒ the sign of r<sub>s</sub> flips.'))
    v7 = [50, 60, 60, 70, 80]
    rk7 = ranks(v7)
    C.append(card('c11-tie', T5,
        'Two or more values are equal. What rank does each get?',
        'Each gets the <b>average</b> of the ranks they would occupy; the next value takes the next <b>unused</b> rank.',
        ex('Ranks of 50, 60, 60, 70, 80 in descending order? (Self-check 7)',
           ['80 → 1, 70 → 2',
            f'60, 60 would take ranks 3 and 4 → each (3 + 4)/2 = {g(rk7[1])}',
            '50 → the next unused rank, 5'],
           ', '.join(g(v) for v in rk7)),
        trap='After two values at 7.5, the next rank is 9, not 8.'))
    fa = [65, 63, 67, 68, 70, 69, 71, 65, 71]
    so = [72, 69, 65, 67, 70, 69, 69, 68, 64]
    R8x, R8y = ranks(fa), ranks(so)
    D8 = sum((a - b) ** 2 for a, b in zip(R8x, R8y))
    cf8 = cf(fa) + cf(so)
    rs8 = 1 - 6 * (D8 + cf8) / (9 * 80)
    C.append(card('c11-cf', T5,
        'Spearman’s r<sub>s</sub> with repeated (tied) ranks = ?',
        f'r<sub>s</sub> = 1 − {fr("6[∑d<sup>2</sup> + ∑" + fr("m(m<sup>2</sup> − 1)", "12") + "]", "n(n<sup>2</sup> − 1)")}'
        '<br>m = how often a value repeats; one correction per tie group, in x <b>and</b> y. m = 2 → 0.5 · m = 3 → 2 · m = 4 → 5',
        ex('Height of father: 65, 63, 67, 68, 70, 69, 71, 65, 71; son: 72, 69, 65, 67, 70, 69, 69, 68, 64. Find r<sub>s</sub> with the correction for ties. (Book Ex 8)',
           ['Father: 71 twice → 1.5 each; 65 twice → 7.5 each. Son: 69 three times (ranks 3, 4, 5) → 4 each.',
            'R<sub>x</sub> = ' + ', '.join(g(v) for v in R8x) + '; R<sub>y</sub> = ' + ', '.join(g(v) for v in R8y),
            f'∑d<sup>2</sup> = {g(near(D8, 141))}; corrections 0.5 + 0.5 + 2 = {g(near(cf8, 3))}',
            f'r<sub>s</sub> = 1 − {fr("6(141 + 3)", "9(81 − 1)")} = 1 − {fr("864", "720")} = {g(near(rs8, -0.2))}'],
           f'r<sub>s</sub> = {g(rs8)}, low negative'),
        trap='Add the correction for the ties in Y as well as in X.'))
    D9, rs9 = 33, 0.8
    target = 6 * D9 / (1 - rs9)
    n9 = next(n for n in range(2, 50) if abs(n * (n * n - 1) - target) < 1e-6)
    C.append(card('c11-findn', T5,
        'Given r<sub>s</sub> and ∑d<sup>2</sup>, how do you find the number of pairs n?',
        f'Solve n(n<sup>2</sup> − 1) = {fr("6∑d<sup>2</sup>", "1 − r<sub>s</sub>")} by trying values: 10·99 = 990, 9·80 = 720, 8·63 = 504, 7·48 = 336.',
        ex('r<sub>s</sub> = 0.8 and ∑d<sup>2</sup> = 33. Find the number of students. (CYP 11.2 Q1)',
           [f'0.8 = 1 − {fr("6 × 33", "n(n<sup>2</sup> − 1)")} ⇒ {fr("198", "n(n<sup>2</sup> − 1)")} = 0.2',
            f'n(n<sup>2</sup> − 1) = 198 ÷ 0.2 = {g(near(target, 990))} = 10 × 99'],
           f'n = {near(n9, 10)}')))
    J = [[9, 1, 10, 4, 3, 8, 5, 2, 7, 6], [9, 3, 7, 5, 1, 6, 2, 4, 10, 8], [6, 3, 8, 7, 2, 4, 1, 5, 9, 10]]
    pr = {}
    for a, b in ((0, 1), (0, 2), (1, 2)):
        Dj = sum((p - q) ** 2 for p, q in zip(J[a], J[b]))
        pr[(a, b)] = (Dj, 1 - 6 * Dj / 990)
    best = max(pr, key=lambda k: pr[k][1]); worst = min(pr, key=lambda k: pr[k][1])
    C.append(card('c11-judges', T5,
        'Three judges rank the same entries. How do you find which pair agrees most and which disagrees most?',
        'Find r<sub>s</sub> for every pair of judges. Highest r<sub>s</sub> ⇒ agree most; lowest r<sub>s</sub> ⇒ disagree most.',
        ex('Three judges rank 10 singers. J1: 9, 1, 10, 4, 3, 8, 5, 2, 7, 6; J2: 9, 3, 7, 5, 1, 6, 2, 4, 10, 8; J3: 6, 3, 8, 7, 2, 4, 1, 5, 9, 10. Which pair agrees most, which disagrees most? (CYP 11.2 Q3)',
           ['n(n<sup>2</sup> − 1) = 10 × 99 = 990 for every pair'] +
           [f'J{a + 1} &amp; J{b + 1}: ∑d<sup>2</sup> = {near(pr[(a, b)][0], P)} → r<sub>s</sub> = {g(near(pr[(a, b)][1], R, 0.0005), 3)}'
            for (a, b), P, R in (((0, 1), 48, 0.709), ((0, 2), 88, 0.467), ((1, 2), 26, 0.842))],
           f'J{best[0] + 1} &amp; J{best[1] + 1} agree most ({g(pr[best][1], 3)}); J{worst[0] + 1} &amp; J{worst[1] + 1} disagree most ({g(pr[worst][1], 2)})')))

    # ---------------- Pearson vs Spearman ----------------
    rp7 = pearson(R7x, R7y)
    C.append(card('c11-pvs', T6,
        'Karl Pearson’s r vs Spearman’s r<sub>s</sub>: four differences?',
        '<b>Uses</b>: actual values vs ranks only · <b>Outliers</b>: sensitive vs not sensitive · <b>Result</b>: exact vs an estimate · '
        '<b>Data</b>: quantitative (roughly normal) vs qualitative too. Both lie in [−1, 1].',
        ex('Spearman’s rank method gives: (a) an absolute value (b) an exact value (c) an estimated value (d) a value equal to Karl Pearson’s. (Ex 11)',
           ['Spearman uses only the ranks, not the actual data.',
            'So it gives an estimate of the correlation.'],
           '(c) an estimated value'),
        note=f'With no ties, r<sub>s</sub> = Pearson’s r worked out on the ranks (Book Ex 7: both give {g(near(rp7, rs7, 1e-9), 2)}).'))
    C.append(card('c11-which', T6,
        'When should you use Spearman’s rank method instead of Pearson’s r?',
        'For <b>qualitative</b> variables (honesty, beauty, singing), data given as <b>ranks</b>, data with <b>outliers</b>, or data that is not normally distributed.',
        ex('Which method suits ranking the "honesty" of candidates? (Self-check 9)',
           ['Honesty cannot be measured as a number, only put in order.',
            'Ranks ⇒ Spearman.'],
           'Spearman’s rank method'),
        note='Excel: rank with =RANK.AVG(value, range), then =CORREL(rank range 1, rank range 2).',
        trap='When the actual values are known, Pearson’s r is the more accurate one.'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" and "Traps" boxes ----------------
    trap, work = h.trap, h.work
    rt = lambda t: f'√({t})'
    C.append(trap('t11-cause', T1,
        work('Over one summer, ice-cream sales and drowning cases in a city have r = 0.9. Comment.',
             ['r = 0.9 is a very high positive correlation.', 'So eating ice-cream causes drowning.']),
        'Correlation is not causation: both rise in hot weather, so this is a spurious (non-sense) correlation.',
        'r = 0.9 only says the two move together (both go up in summer). There is no cause-and-effect link: '
        '<b>very high positive but spurious correlation</b>.'))
    wsxx3 = sx3 ** 2
    wrong3 = num3 / ((n3 * wsxx3 - wsxx3) ** 0.5 * (n3 * syy3 - sy3 ** 2) ** 0.5)
    C.append(trap('t11-sq', T3,
        work('X: 2, 3, 5, 5, 8, 6; Y: 9, 8, 8, 6, 5, 3. Find r. (Book Ex 3)',
             [f'n = 6, ∑X = {sx3}, ∑Y = {sy3}, ∑XY = {sxy3}, ∑Y<sup>2</sup> = {syy3}',
              f'∑X<sup>2</sup> = (∑X)<sup>2</sup> = 29<sup>2</sup> = {wsxx3}',
              f'r = {fr(g(num3), rt(f"6({wsxx3}) − {wsxx3}") + " " + rt("6(279) − 39<sup>2</sup>"))} = {fr(g(num3), "√" + str(n3 * wsxx3 - wsxx3) + " √153")} = {g(wrong3, 3)}']),
        '∑X<sup>2</sup> means square each X, then add (163). (∑X)<sup>2</sup> = 841 is a different number.',
        f'∑X<sup>2</sup> = 4 + 9 + 25 + 25 + 64 + 36 = {sxx3}<br>r = {fr(g(num3), rt("978 − 841") + " " + rt("1674 − 1521"))} = {fr(g(num3), "√137 √153")} = <b>{g(r3, 3)}</b>'))
    wtop4 = 8 * s4[2] + s4[0] * s4[1]
    den4 = ((8 * s4[3] - s4[0] ** 2) * (8 * s4[4] - s4[1] ** 2)) ** 0.5
    C.append(trap('t11-sign', T3,
        work('Assumed-mean method (Book Ex 4): n = 8, ∑d<sub>x</sub> = 3, ∑d<sub>y</sub> = −14, ∑d<sub>x</sub>d<sub>y</sub> = 62, ∑d<sub>x</sub><sup>2</sup> = 201, ∑d<sub>y</sub><sup>2</sup> = 122. Find r.',
             [f'Top: 8(62) − (3)(−14) = 496 − 42 = {wtop4}',
              f'Bottom: √1599 √780 = {g(den4, 1)}',
              f'r = {fr(wtop4, g(den4, 1))} = {g(wtop4 / den4, 2)}']),
        'Minus × minus: −(3)(−14) = +42, so the top is 496 + 42.',
        f'Top = 496 + 42 = {top4}; r = {fr(top4, g(den4, 1))} = <b>{g(r4, 2)}</b>'))
    wr6 = (n6 * 508 - sx6 * sy6) / ((n6 * sxx6 - sx6 ** 2) ** 0.5 * (n6 * syy6 - sy6 ** 2) ** 0.5)
    C.append(trap('t11-pairs', T3,
        work('n = 25, ∑x = 125, ∑y = 100, ∑x<sup>2</sup> = 650, ∑y<sup>2</sup> = 460, ∑xy = 508. Pairs (8, 6), (6, 14) were copied instead of (6, 8), (8, 12). Find the correct r. (CYP 11.1 Q5)',
             [f'∑x = {sx6}, ∑y = {sy6}, ∑x<sup>2</sup> = {sxx6}, ∑y<sup>2</sup> = 460 − 232 + 208 = {syy6}',
              f'r = {fr("25(508) − 125(100)", "√625 √900")} = {fr(g(n6 * 508 - sx6 * sy6), "750")} = {g(wr6, 2)}']),
        'Every total must be corrected, ∑xy too: 508 − (48 + 84) + (48 + 96) = 520.',
        f'∑xy = {sxy6}; r = {fr("25(520) − 125(100)", "750")} = {fr(g(n6 * sxy6 - sx6 * sy6), "750")} = <b>{g(r6, 2)}</b>'))
    C.append(trap('t11-scale', T4,
        work('r between x and y is +1. Find r between x/2 and y/2. (Ex 13)',
             ['Both variables are halved.', 'So r is halved: r = ½ × 1 = 0.5']),
        'r does not change with a change of scale (dividing by a positive number).',
        'x/2 and y/2 are only a change of scale, so r stays the same: <b>r = +1</b>'))
    R7a = ranks(X7, False)
    d7w = [a - b for a, b in zip(R7a, R7y)]
    D7w = sum(d * d for d in d7w)
    rs7w = 1 - 6 * D7w / 336
    near(rs7w, -rs7, 1e-9)
    C.append(trap('t11-order', T5,
        work('Theory: 52, 60, 68, 75, 80, 88, 90; Practical: 28, 25, 26, 27, 24, 29, 30. Find Spearman’s r<sub>s</sub>. (Book Ex 7)',
             ['R<sub>x</sub> (smallest = 1): ' + ', '.join(g(v) for v in R7a),
              'R<sub>y</sub> (largest = 1): ' + ', '.join(g(v) for v in R7y),
              f'∑d<sup>2</sup> = {g(D7w)} ⇒ r<sub>s</sub> = 1 − {fr(f"6 × {g(D7w)}", "336")} = {g(rs7w, 2)}']),
        'Theory was ranked ascending and Practical descending. Use the same order for both, or the sign of r<sub>s</sub> flips.',
        f'Both descending: R<sub>x</sub> = {", ".join(g(v) for v in R7x)}; ∑d<sup>2</sup> = {g(D7)}<br>r<sub>s</sub> = 1 − {fr("6 × 32", "336")} = <b>{g(rs7, 2)}</b>'))
    cfx = cf(fa)
    rs8w = 1 - 6 * (D8 + cfx) / 720
    C.append(trap('t11-cf', T5,
        work('Fathers’ heights have two tie groups (71 twice, 65 twice); sons’ heights have one (69 three times). n = 9, ∑d<sup>2</sup> = 141. Find r<sub>s</sub>. (Book Ex 8)',
             [f'Correction = 0.5 + 0.5 = {g(cfx)}',
              f'r<sub>s</sub> = 1 − {fr(f"6(141 + {g(cfx)})", "9(81 − 1)")} = 1 − {fr(g(6 * (D8 + cfx)), "720")} = {g(rs8w, 3)}']),
        'The ties in Y need a correction too: 69 three times adds 3(9 − 1)/12 = 2.',
        f'Correction = 0.5 + 0.5 + 2 = {g(cf8)}; r<sub>s</sub> = 1 − {fr("6(141 + 3)", "720")} = 1 − {fr("864", "720")} = <b>{g(rs8)}</b>'))
    return C
