"""Ch 15 Straight Lines: formula flashcards. Slopes are exact fractions and every line is built here from its data
(point-slope / two-point / intercepts) and reduced to integer general form; `same` checks it against the equation the
verified Notes (Study-Guides/src/frag/ch15_detail.html) print, `near` checks lengths and areas. Figures are the Notes' own."""
from fractions import Fraction as Q
from math import gcd

CH = 15
TITLE = 'Straight Lines'
UNIT = 'VII'
TOPICS = [
    ('Inclination and slope', '2-slope-gradient-of-a-line-15-2'),
    ('Slope from two points', '2-1-slope-of-a-line-through-two-points-15-2-3'),
    ('Parallel, perpendicular, collinear', '2-2-parallel-and-perpendicular-lines-15-2-1-15-2'),
    ('Lines parallel to the axes', '3-various-forms-of-the-equation-of-a-line-15-3'),
    ('Point-slope and two-point forms', '5-point-slope-form'),
    ('Slope-intercept and intercept forms', '7-slope-intercept-form'),
    ('General form Ax + By + C = 0', '9-general-form-theorem'),
    ('Toolkit: distance, mid-point, centroid, area', '0-toolkit-from-coordinate-geometry-used-in-the-c'),
    ('Demand, supply, cost, break-even', '4-applications-economics-business'),
]
GAPS = {
    'c15-two': '<span class="fr"><span>y<sub>2</sub> − y<sub>1</sub></span><span>x<sub>2</sub> − x<sub>1</sub></span></span>',
    'c15-pbis': '<b>−1/m<sub>AB</sub></b>',
    'c15-coef': 'a<sub>1</sub>a<sub>2</sub> + b<sub>1</sub>b<sub>2</sub> = 0',
    'c15-ps': 'm(x − x<sub>1</sub>)',
    'c15-icept': '= 1',
    'c15-midpt': '<b>2</b>',
    'c15-gen': 'm = −<span class="fr"><span>A</span><span>B</span></span>',
    'c15-shortcut': '<b>Bx − Ay + k = 0</b>',
    'c15-section': 'mx<sub>2</sub> + nx<sub>1</sub>',
    'c15-area': '<span class="fr"><span>1</span><span>2</span></span>',
    'c15-extra': '1 + m<sub>1</sub>m<sub>2</sub>',
    'c15-be': '<b>Revenue = Cost (R = C)</b>',
}


def fs(q):
    """a Fraction as text: 3/2, −1/3, 4"""
    q = Q(q)
    s = str(abs(q.numerator)) if q.denominator == 1 else f'{abs(q.numerator)}/{q.denominator}'
    return ('−' if q < 0 else '') + s


def norm(A, B, C):
    """integer coefficients, no common factor, first non-zero coefficient positive"""
    A, B, C = Q(A), Q(B), Q(C)
    d = 1
    for v in (A, B, C):
        d = d * v.denominator // gcd(d, v.denominator)
    A, B, C = (int(v * d) for v in (A, B, C))
    g = gcd(gcd(abs(A), abs(B)), abs(C)) or 1
    A, B, C = A // g, B // g, C // g
    if A < 0 or (A == 0 and B < 0):
        A, B, C = -A, -B, -C
    return A, B, C


def eq(L):
    """(A, B, C) -> 'x − 2y − 6 = 0'"""
    out = ''
    for c, v in zip(L, ('x', 'y', '')):
        if c == 0:
            continue
        mag = str(abs(c)) if (abs(c) != 1 or not v) else ''
        if not out:
            out = ('−' if c < 0 else '') + mag + v
        else:
            out += (' − ' if c < 0 else ' + ') + mag + v
    return out + ' = 0'


def ps(p, m):
    """point-slope: y − y1 = m(x − x1)"""
    return norm(m, -1, Q(p[1]) - Q(m) * p[0])


def tp(p, q):
    """two-point form (also vertical lines)"""
    if p[0] == q[0]:
        return norm(1, 0, -p[0])
    return ps(p, slope(p, q))


def slope(p, q):
    return (Q(q[1]) - Q(p[1])) / (Q(q[0]) - Q(p[0]))


def same(L, printed):
    if norm(*L) != norm(*printed):
        raise AssertionError(f'line {eq(norm(*L))} but the Notes print {eq(norm(*printed))}')
    return norm(*L)


def on(L, p):
    return L[0] * Q(p[0]) + L[1] * Q(p[1]) + L[2] == 0


def cards(h):
    fr, g, near, card, ex, fig = h.fr, h.g, h.near, h.card, h.ex, h.fig
    m_ = h.math
    F = lambda n, has='': fig('ch15_detail', n, has)
    sub = lambda a, b: f'{a}<sub>{b}</sub>'
    x1, y1, x2, y2 = sub('x', 1), sub('y', 1), sub('x', 2), sub('y', 2)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8, T9 = (t for t, _ in TOPICS)

    # ---------------- Inclination and slope ----------------
    t135 = m_.tan(m_.radians(135))
    C.append(card('c15-incl', T1,
        'What is the inclination θ of a line, and what range can it take?',
        'The angle the line makes with the <b>positive x-axis</b>, measured <b>anticlockwise</b>: 0° ≤ θ &lt; 180°.',
        ex('Find the slope of the line whose inclination is 135°. (Self-check 1)',
           ['m = tan 135° = tan(180° − 45°) = −tan 45°',
            f'= {g(near(t135, -1, 1e-9))}'],
           '−1'),
        fig=F(1, 'anticlockwise'),
        trap='Inclination is from the POSITIVE x-axis, anticlockwise (MCQ Q1 → (a)).'))
    C.append(card('c15-slope', T1,
        'Slope m of a line from its inclination θ: formula, and the sign of m for each kind of line?',
        'm = tan θ (non-vertical line)<br>θ = 0° ⇒ m = 0 (horizontal) · θ acute ⇒ m &gt; 0 (rises) · θ = 90° ⇒ m <b>not defined</b> (vertical) · θ obtuse ⇒ m &lt; 0 (falls)<br>'
        'tan 30°, 45°, 60° = 1/√3, 1, √3 · tan 120°, 135°, 150° = −√3, −1, −1/√3',
        ex('The slope of a line parallel to the y-axis is: (a) −1 (b) 0 (c) 1 (d) not defined. (MCQ Q2)',
           ['A line parallel to the y-axis is vertical ⇒ θ = 90°',
            'tan 90° is not defined'],
           '(d) not defined'),
        fig=F(3, 'four slope cases'),
        trap='Vertical: slope NOT defined (not 0). Horizontal: slope 0.'))

    # ---------------- Slope from two points ----------------
    s2 = slope((-2, 3), (4, -6))
    C.append(card('c15-two', T2,
        'Slope of the line through (x<sub>1</sub>, y<sub>1</sub>) and (x<sub>2</sub>, y<sub>2</sub>) = ?',
        f'm = {fr(f"{y2} − {y1}", f"{x2} − {x1}")} = {fr("rise", "run")}, &nbsp;{x1} ≠ {x2} (if {x1} = {x2} the line is vertical)',
        ex('Find the slope of the line joining (−2, 3) and (4, −6). (Self-check 2)',
           [f'm = {fr("−6 − 3", "4 − (−2)")} = {fr("−9", "6")}',
            f'= {fs(near(s2, -1.5, 1e-12))}'],
           fs(s2)),
        fig=F(4, 'tan θ = BN/AN'),
        trap='Keep the same order on top and bottom: (y<sub>2</sub> − y<sub>1</sub>)/(x<sub>1</sub> − x<sub>2</sub>) flips the sign.'))
    r11 = slope((2, 5), (8, 17))
    C.append(card('c15-rate', T2,
        'What does the slope mean in a real-life graph?',
        'Slope = <b>rate of change</b> = change in y per 1 unit of x (₹ per item, ₹ lakh per month, tickets per ₹).',
        ex('An e-commerce site\'s Electronics profit is ₹5 lakh in month 2 and ₹17 lakh in month 8 (points (month, profit)). Find the rate of change of the profit. (Case 11-i)',
           [f'm = {fr("17 − 5", "8 − 2")} = {fr(12, 6)}',
            f'= {fs(near(r11, 2, 0))}'],
           f'₹{fs(r11)} lakh per month'),
        note='Always state the units of a slope in a case study.'))

    # ---------------- Parallel, perpendicular, collinear ----------------
    m2 = slope((-1, 4), (0, 6))
    y9 = 7 - m2 * (2 - 3)   # (7 − y)/(2 − 3) = m2
    C.append(card('c15-par', T3,
        'Condition for two (non-vertical) lines to be parallel?',
        'L<sub>1</sub> ∥ L<sub>2</sub> ⇔ <b>m<sub>1</sub> = m<sub>2</sub></b> (equal inclinations)',
        ex('Find y if the line through (3, y) and (2, 7) is parallel to the line through (−1, 4) and (0, 6). (a) 7 (b) 8 (c) 9 (d) 10. (Practice Q3)',
           [f'Slope of the second line = {fr("6 − 4", "0 + 1")} = {fs(m2)}',
            f'Parallel ⇒ {fr("7 − y", "2 − 3")} = {fs(m2)} ⇒ 7 − y = −2',
            f'y = {fs(near(y9, 9, 0))}'],
           f'y = {fs(y9)} (option c)'),
        fig=F(5, 'Same slope'),
        note='Two lines with the same slope but different intercepts never meet (e.g. two stocks rising at the same rate).'))
    p1, p2 = slope((2, 3), (4, 7)), slope((0, 1), (4, -1))
    C.append(card('c15-perp', T3,
        'Condition for two (non-vertical) lines to be perpendicular?',
        f'L<sub>1</sub> ⊥ L<sub>2</sub> ⇔ <b>m<sub>1</sub>m<sub>2</sub> = −1</b>, i.e. m<sub>2</sub> = −{fr(1, "m<sub>1</sub>")} (negative reciprocal)<br>A horizontal line is ⊥ a vertical line (the rule cannot be used there).',
        ex('L<sub>1</sub> passes through (2, 3) and (4, 7); L<sub>2</sub> through (0, 1) and (4, −1). Are they perpendicular?',
           [f'm<sub>1</sub> = {fr("7 − 3", "4 − 2")} = {fs(p1)}',
            f'm<sub>2</sub> = {fr("−1 − 1", "4 − 0")} = {fs(p2)}',
            f'm<sub>1</sub>m<sub>2</sub> = {fs(p1)} × ({fs(p2)}) = {fs(near(p1 * p2, -1, 0))}'],
           'Yes, L<sub>1</sub> ⊥ L<sub>2</sub>'),
        note='Memory: parallel = SAME slope; perpendicular = FLIP &amp; FLOP (flip the fraction, flop the sign): 2 ↔ −1/2, −3/4 ↔ 4/3.',
        trap='Only flipping (2 → 1/2) without changing the sign.'))
    a, b = slope((1, 1), (2, 3)), slope((2, 3), (4, 7))
    C.append(card('c15-coll', T3,
        'How do you test whether three points A, B, C are collinear?',
        'A, B, C collinear ⇔ <b>slope AB = slope BC</b> (they share B, so they are the same line) — or area of ΔABC = 0.',
        ex('Are (1, 1), (2, 3) and (4, 7) collinear? (Self-check 6)',
           [f'm<sub>AB</sub> = {fr("3 − 1", "2 − 1")} = {fs(a)}',
            f'm<sub>BC</sub> = {fr("7 − 3", "4 − 2")} = {fs(b)}',
            'Equal slopes and the common point B ⇒ one line'],
           'Yes, collinear' if a == b else 'No')))
    r1, r2_, r3 = Q(3, 6), Q(4, 8), Q(-7, 5)
    C.append(card('c15-coef', T3,
        'From the coefficients of a<sub>1</sub>x + b<sub>1</sub>y + c<sub>1</sub> = 0 and a<sub>2</sub>x + b<sub>2</sub>y + c<sub>2</sub> = 0: when are the lines parallel, and when perpendicular?',
        f'Parallel: {fr("a<sub>1</sub>", "a<sub>2</sub>")} = {fr("b<sub>1</sub>", "b<sub>2</sub>")} ≠ {fr("c<sub>1</sub>", "c<sub>2</sub>")} &nbsp;·&nbsp; Perpendicular: a<sub>1</sub>a<sub>2</sub> + b<sub>1</sub>b<sub>2</sub> = 0',
        ex('A: 3x + 4y − 7 = 0 and 6x + 8y + 5 = 0 are parallel. R: two lines are parallel if a<sub>1</sub>/a<sub>2</sub> = b<sub>1</sub>/b<sub>2</sub> ≠ c<sub>1</sub>/c<sub>2</sub>. Choose (a)–(d). (A–R Q15)',
           [f'a<sub>1</sub>/a<sub>2</sub> = 3/6 = {fs(r1)}; b<sub>1</sub>/b<sub>2</sub> = 4/8 = {fs(r2_)}; c<sub>1</sub>/c<sub>2</sub> = {fs(r3)}',
            f'{fs(r1)} = {fs(r2_)} ≠ {fs(r3)} ⇒ parallel; A is true',
            'R is the rule that proves A'],
           '(a)' if r1 == r2_ != r3 else '?')))

    # ---------------- Lines parallel to the axes ----------------
    C.append(card('c15-axes', T4,
        'Equations of the axes, and of lines parallel to them?',
        'x-axis: <b>y = 0</b> · y-axis: <b>x = 0</b><br>∥ y-axis at distance a: <b>x = a</b> (right), <b>x = −a</b> (left) · ∥ x-axis at distance b: <b>y = b</b> (above), <b>y = −b</b> (below)<br>Through (h, k): ∥ x-axis ⇒ y = k; ∥ y-axis ⇒ x = h',
        ex('Find the equations of the lines parallel to the axes and passing through (−3, 5). (Book Ex 3)',
           ['Parallel to the x-axis: y stays fixed at the point\'s y ⇒ y = 5',
            'Parallel to the y-axis: x stays fixed at the point\'s x ⇒ x = −3'],
           'y = 5 and x = −3'),
        fig=F(6, 'parallel to the axes'),
        trap='Do not swap them: parallel to the x-axis ⇒ y = constant.'))
    C.append(card('c15-mid-axis', T4,
        'A line midway between two parallel lines y = p and y = q; the bisectors of the angles between the axes?',
        f'Midway: y = {fr("p + q", "2")} &nbsp;·&nbsp; Angle bisectors of the axes: <b>y = x</b> and <b>y = −x</b> (inclinations 45° and 135°)',
        ex('(a) Find the line equidistant from y = 8 and y = −2. (b) Find the bisectors of the angles between the coordinate axes. (CYP 1 &amp; 4)',
           [f'(a) y = {fr("8 + (−2)", "2")} = {fs(near(Q(8 - 2, 2), 3, 0))}',
            '(b) Lines through O at 45° and 135°: slopes 1 and −1'],
           f'(a) y = {fs(Q(8 - 2, 2))} (b) x − y = 0 and x + y = 0')))

    # ---------------- Point-slope and two-point forms ----------------
    L16 = ps((2, -5), Q(3, 4))
    C.append(card('c15-ps', T5,
        'Equation of the line with slope m through (x<sub>1</sub>, y<sub>1</sub>)?',
        f'<b>Point-slope form</b>: y − {y1} = m(x − {x1})',
        ex('A: The line through (2, −5) with slope 3/4 is 3x − 4y − 23 = 0. R: The point-slope form is y − y<sub>1</sub> = m(x − x<sub>1</sub>). Choose (a)–(d). (A–R Q16)',
           [f'y + 5 = {fr(3, 4)}(x − 2) ⇒ 4y + 20 = 3x − 6',
            f'⇒ {eq(same(L16, (3, -4, -26)))}, not 3x − 4y − 23 = 0 ⇒ A is false',
            'R is the correct formula ⇒ A false, R true'],
           '(d)'),
        note='Finish in general form Ax + By + C = 0 with integers, then check by putting the point in.'))
    L12 = tp((4, 6), (7, 3))
    C.append(card('c15-tp', T5,
        'Equation of the line through two points (x<sub>1</sub>, y<sub>1</sub>) and (x<sub>2</sub>, y<sub>2</sub>)?',
        f'<b>Two-point form</b>: y − {y1} = {fr(f"{y2} − {y1}", f"{x2} − {x1}")}(x − {x1})',
        ex('Traffic signals stand at B(4, 6) and C(7, 3) on a city map. Find the equation of road BC. (Case 12-ii)',
           [f'm<sub>BC</sub> = {fr("3 − 6", "7 − 4")} = {fs(slope((4, 6), (7, 3)))}',
            'y − 6 = −1(x − 4) ⇒ y − 6 = −x + 4',
            f'⇒ {eq(same(L12, (1, 1, -10)))}'],
           eq(L12)),
        note='Check: C(7, 3) gives 7 + 3 − 10 = 0 ✓' if on(L12, (7, 3)) else ''))
    A4, B4 = (2, 3), (6, -5)
    Mid4 = (Q(A4[0] + B4[0], 2), Q(A4[1] + B4[1], 2))
    mAB = slope(A4, B4)
    L4 = ps(Mid4, -1 / mAB)
    C.append(card('c15-pbis', T5,
        'Perpendicular bisector of the segment AB: method?',
        'Through the <b>mid-point</b> of AB, with slope <b>−1/m<sub>AB</sub></b> → use point-slope form.',
        ex('Find the equation of the perpendicular bisector of the segment joining A(2, 3) and B(6, −5). (Book Ex 4)',
           [f'Mid-point M = ({fr("2 + 6", "2")}, {fr("3 − 5", "2")}) = ({fs(Mid4[0])}, {fs(Mid4[1])})',
            f'm<sub>AB</sub> = {fr("−5 − 3", "6 − 2")} = {fs(mAB)} ⇒ required slope = {fs(-1 / mAB)}',
            f'y + 1 = {fr(1, 2)}(x − 4) ⇒ 2y + 2 = x − 4 ⇒ {eq(same(L4, (1, -2, -6)))}'],
           eq(L4)),
        fig=F(10, 'perpendicular bisector')))
    A5, B5, C5 = (1, 4), (2, -3), (-1, -2)
    D5 = (Q(B5[0] + C5[0], 2), Q(B5[1] + C5[1], 2))
    med = tp(A5, D5)
    mBC = slope(B5, C5)
    alt = ps(A5, -1 / mBC)
    C.append(card('c15-median', T5,
        'Median and altitude of a triangle through vertex A: how do you find them?',
        '<b>Median</b>: the line from A to the <b>mid-point</b> of BC (two-point form).<br><b>Altitude</b>: the line through A <b>perpendicular</b> to BC (slope −1/m<sub>BC</sub>).',
        ex('A(1, 4), B(2, −3), C(−1, −2) are the vertices of ΔABC. Find the median and the altitude through A. (CYP 5)',
           [f'Mid-point of BC: D({fs(D5[0])}, {fs(D5[1])}); m<sub>AD</sub> = {fr("4 + 5/2", "1 − 1/2")} = {fs(slope(A5, D5))}',
            f'Median: y − 4 = 13(x − 1) ⇒ {eq(same(med, (13, -1, -9)))}',
            f'm<sub>BC</sub> = {fr("−2 + 3", "−1 − 2")} = {fs(mBC)} ⇒ altitude slope {fs(-1 / mBC)}',
            f'Altitude: y − 4 = 3(x − 1) ⇒ {eq(same(alt, (3, -1, 1)))}'],
           f'Median {eq(med)}; altitude {eq(alt)}')))

    # ---------------- Slope-intercept and intercept forms ----------------
    m51 = Q(3, 2)
    L5 = norm(-1 / m51, -1, -3)
    C.append(card('c15-yint', T6,
        'Equation of the line with slope m and y-intercept c?',
        '<b>Slope-intercept form</b>: y = mx + c (the line cuts the y-axis at (0, c))',
        ex('Find the equation of the line with y-intercept −3 that is perpendicular to 3x − 2y + 5 = 0. (Book Ex 5)',
           [f'3x − 2y + 5 = 0 ⇒ y = {fr(3, 2)}x + {fr(5, 2)} ⇒ m<sub>1</sub> = {fs(m51)}',
            f'Perpendicular slope = −1/m<sub>1</sub> = {fs(-1 / m51)}',
            f'y = −{fr(2, 3)}x − 3 ⇒ 3y = −2x − 9 ⇒ {eq(same(L5, (2, 3, 9)))}'],
           f'{eq(L5)} (the book prints "y = (2/3)x − 3" in the working — a sign slip; its final answer is right)'),
        fig=F(7),
        note='c can be negative, zero (line through O) or positive.'))
    L9 = norm(Q(1, -2), Q(1, 3), -1)
    C.append(card('c15-icept', T6,
        'Equation of the line with x-intercept a and y-intercept b?',
        f'<b>Intercept form</b>: {fr("x", "a")} + {fr("y", "b")} = 1 &nbsp;(cuts the axes at A(a, 0) and B(0, b); a, b ≠ 0)',
        ex('Find the line with x-intercept −2 and y-intercept 3. (a) 3x − 2y = 6 (b) 3x − 2y + 6 = 0 (c) 3x + 2y = 6 (d) 3x + 2y = −6. (Practice Q4)',
           [f'{fr("x", "−2")} + {fr("y", "3")} = 1',
            'Multiply by 6: −3x + 2y = 6',
            f'⇒ {eq(same(L9, (3, -2, 6)))}'],
           f'{eq(L9)} (b)'),
        fig=F(8)))
    L10 = norm(Q(1, 2), Q(1, 2), -2)
    C.append(card('c15-midpt', T6,
        'M(a, b) is the mid-point of the part of a line between the axes. Equation of the line?',
        f'{fr("x", "a")} + {fr("y", "b")} = <b>2</b> &nbsp;(the intercepts are 2a and 2b)',
        ex('A line through (2, 2) has the part between the axes bisected at this point. Find it. (Practice Q10)',
           ['Mid-point (a, b) = (2, 2) ⇒ intercepts 4 and 4',
            f'{fr("x", "2")} + {fr("y", "2")} = 2 ⇒ x + y = 4',
            f'⇒ {eq(same(L10, (1, 1, -4)))}'],
           eq(L10)),
        note='Why: x/(2a) + y/(2b) = 1 (Book Ex 6); multiply by 2.'))
    roots = sorted(a for a in range(1, 9) if Q(2, a) + Q(2, 9 - a) == 1)
    lines = [norm(Q(1, a), Q(1, 9 - a), -1) for a in roots]
    C.append(card('c15-sum', T6,
        'A line through a given point cuts intercepts with a given sum s. Method?',
        f'Write {fr("x", "a")} + {fr("y", "s − a")} = 1, put in the point, solve the quadratic for a (usually two lines).',
        ex('Find the line through (2, 2) whose intercepts on the axes add up to 9. (CYP 2)',
           [f'{fr(2, "a")} + {fr(2, "9 − a")} = 1 ⇒ 2(9 − a) + 2a = a(9 − a)',
            f'⇒ a<sup>2</sup> − 9a + 18 = 0 ⇒ a = {roots[0]} or {roots[1]}',
            f'a = 3, b = 6: {eq(same(lines[0], (2, 1, -6)))}; a = 6, b = 3: {eq(same(lines[1], (1, 2, -6)))}'],
           '2x + y = 6 or x + 2y = 6')))

    # ---------------- General form ----------------
    L3 = (3, 4, -12)
    C.append(card('c15-gen', T7,
        'General form of a line: when does Ax + By + C = 0 give a line, and what are its slope and intercepts?',
        'Always a straight line if A<sup>2</sup> + B<sup>2</sup> ≠ 0 (A, B not both 0). A = 0 ⇒ y = −C/B (∥ x-axis); B = 0 ⇒ x = −C/A (∥ y-axis).<br>'
        f'<b>m = −{fr("A", "B")}</b> &nbsp;·&nbsp; y-intercept = −{fr("C", "B")} &nbsp;·&nbsp; x-intercept = −{fr("C", "A")}',
        ex('Find the slope and the intercepts of 3x + 4y − 12 = 0.',
           [f'm = −A/B = {fs(Q(-L3[0], L3[1]))}',
            f'y-intercept = −C/B = {fs(Q(-L3[2], L3[1]))}; x-intercept = −C/A = {fs(Q(-L3[2], L3[0]))}',
            'Check: x/4 + y/3 = 1'],
           f'm = {fs(Q(-L3[0], L3[1]))}, a = {fs(Q(-L3[2], L3[0]))}, b = {fs(Q(-L3[2], L3[1]))}'),
        trap='Slope is −A/B (watch the sign): for 3x − 2y + 5 = 0, m = +3/2. The book\'s proof prints C/B and C/A without the minus.'))
    a3, b3 = Q(60, 5), Q(60, -12)
    AB3 = m_.hypot(a3, b3)
    C.append(card('c15-red', T7,
        'How do you reduce Ax + By + C = 0 to intercept form?',
        f'Take the constant to the right and divide by it: {fr("x", "−C/A")} + {fr("y", "−C/B")} = 1 &nbsp;(the sign goes into the denominator)',
        ex('Reduce 5x − 12y = 60 to intercept form and find the length of the part of the line between the axes. (CYP 3)',
           [f'÷ 60: {fr("x", 12)} − {fr("y", 5)} = 1 ⇒ {fr("x", 12)} + {fr("y", "−5")} = 1',
            f'Intercepts: A({fs(a3)}, 0), B(0, {fs(b3)})',
            f'AB = √(12<sup>2</sup> + 5<sup>2</sup>) = √169 = {g(near(AB3, 13, 1e-9))}'],
           f'x/12 + y/(−5) = 1; length {g(AB3)} units'),
        trap='Intercept form needs "+" and "= 1": x/12 − y/5 = 1 means b = −5, not 5.'))
    # 2x + 3y = 5 and 3x − 2y = 1 (Cramer)
    det = 2 * (-2) - 3 * 3
    xi, yi = Q(5 * (-2) - 3 * 1, det), Q(2 * 1 - 5 * 3, det)
    Lp = norm(3, 5, -(3 * xi + 5 * yi))
    C.append(card('c15-shortcut', T7,
        'Shortcut: the line parallel to, or perpendicular to, Ax + By + C = 0?',
        'Parallel: <b>Ax + By + k = 0</b> &nbsp;·&nbsp; Perpendicular: <b>Bx − Ay + k = 0</b> &nbsp;(find k from the given point)',
        ex('The line through the intersection of 2x + 3y = 5 and 3x − 2y = 1, perpendicular to 5x − 3y = 7, is: (a) 3x + 5y − 8 = 0 (b) 3x + 5y + 8 = 0 (c) 5x + 3y − 8 = 0 (d) 5x − 3y − 8 = 0. (Practice Q5)',
           [f'Solve: x = {fs(xi)}, y = {fs(yi)}',
            'Perpendicular to 5x − 3y = 7 ⇒ 3x + 5y + k = 0',
            f'Through (1, 1): 3 + 5 + k = 0 ⇒ k = {fs(-(3 * xi + 5 * yi))} ⇒ {eq(same(Lp, (3, 5, -8)))}'],
           f'{eq(Lp)} (a)'),
        note='Swap A and B and change one sign for the perpendicular line.'))

    # ---------------- Toolkit ----------------
    AC = m_.hypot(12, 8)
    C.append(card('c15-dist', T8,
        'Distance between two points, and the mid-point of the segment joining them?',
        f'PQ = √[({x2} − {x1})<sup>2</sup> + ({y2} − {y1})<sup>2</sup>] &nbsp;·&nbsp; Mid-point = ({fr(f"{x1} + {x2}", 2)}, {fr(f"{y1} + {y2}", 2)})',
        ex('A rectangular field has opposite corners A(0, 0) and C(12, 8) (metres); the other corners are B(12, 0) and D(0, 8). Find the diagonal AC and the point where the diagonals meet. (Case 14)',
           [f'AC = √(12<sup>2</sup> + 8<sup>2</sup>) = √208 = 4√13 ≈ {g(near(AC, 14.42), 2)} m',
            f'Mid-point of AC = ({fr("0 + 12", 2)}, {fr("0 + 8", 2)}) = (6, 4); mid-point of BD = ({fr("12 + 0", 2)}, {fr("0 + 8", 2)}) = (6, 4)',
            'Same mid-point ⇒ the diagonals bisect each other'],
           f'AC = 4√13 ≈ {g(AC, 2)} m; they meet at (6, 4)')))
    G = (Q(1 + 4 + 7, 3), Q(2 + 6 + 3, 3))
    LG = ps(G, slope((1, 2), (4, 6)))
    C.append(card('c15-centroid', T8,
        'Centroid of the triangle with vertices (x<sub>1</sub>, y<sub>1</sub>), (x<sub>2</sub>, y<sub>2</sub>), (x<sub>3</sub>, y<sub>3</sub>)?',
        f'G = ({fr(f"{x1} + {x2} + x<sub>3</sub>", 3)}, {fr(f"{y1} + {y2} + y<sub>3</sub>", 3)})',
        ex('Signals stand at A(1, 2), B(4, 6), C(7, 3). A monitoring station is put at the centroid. Find it, and the line through it parallel to AB. (Case 12-iii)',
           [f'G = ({fr("1 + 4 + 7", 3)}, {fr("2 + 6 + 3", 3)}) = ({fs(G[0])}, {fs(G[1])})',
            f'Parallel to AB ⇒ slope {fs(slope((1, 2), (4, 6)))}: y − 11/3 = {fr(4, 3)}(x − 4) ⇒ 3y − 11 = 4x − 16',
            f'⇒ {eq(same(LG, (4, -3, -5)))}'],
           f'G(4, 11/3); {eq(LG)} (the book key prints 4x − 3y + 5 = 0 — wrong sign)'),
        fig=F(13, 'Centroid')))
    P = [(1, 2), (4, 6), (7, 3)]
    ar = abs(P[0][0] * (P[1][1] - P[2][1]) + P[1][0] * (P[2][1] - P[0][1]) + P[2][0] * (P[0][1] - P[1][1])) / 2
    C.append(card('c15-area', T8,
        'Area of a triangle from its three vertices?',
        f'Area = {fr(1, 2)}|{x1}({y2} − y<sub>3</sub>) + {x2}(y<sub>3</sub> − {y1}) + x<sub>3</sub>({y1} − {y2})| &nbsp;· area = 0 ⇔ the points are collinear',
        ex('Show that A(1, 2), B(4, 6), C(7, 3) are not collinear and find the area of ΔABC (units km). (Case 12-iv)',
           [f'm<sub>AB</sub> = {fs(slope(P[0], P[1]))}, m<sub>BC</sub> = {fs(slope(P[1], P[2]))} ⇒ different ⇒ not collinear',
            'Area = ½|1(6 − 3) + 4(3 − 2) + 7(2 − 6)| = ½|3 + 4 − 28|',
            f'= ½ × 21 = {g(near(ar, 10.5))}'],
           f'{g(ar)} sq km')))
    h7, k7 = 4, 3
    a7, b7 = Q(3 * h7, 2), 3 * k7
    L7 = norm(Q(1, 1) / a7, Q(1, b7), -1)
    C.append(card('c15-section', T8,
        'Section formula: the point dividing the join of (x<sub>1</sub>, y<sub>1</sub>) and (x<sub>2</sub>, y<sub>2</sub>) internally in the ratio m : n?',
        f'({fr(f"m{x2} + n{x1}", "m + n")}, {fr(f"m{y2} + n{y1}", "m + n")})',
        ex('The point (4, 3) divides the part of a line between the axes, from A(a, 0) to B(0, b), in the ratio 1 : 2. Find the line. (Practice Q7)',
           [f'(4, 3) = ({fr("1·0 + 2a", 3)}, {fr("1·b + 2·0", 3)}) ⇒ 2a/3 = 4, b/3 = 3',
            f'a = {fs(a7)}, b = {fs(b7)}',
            f'{fr("x", 6)} + {fr("y", 9)} = 1 ⇒ {eq(same(L7, (3, 2, -18)))}'],
           f'{eq(L7)} (in general 2kx + hy = 3hk for the point (h, k))')))
    d = abs(3 * 3 + 4 * 4 - 5) / m_.hypot(3, 4)
    C.append(card('c15-extra', T8,
        'Good to know: the angle between two lines, and the distance of a point from a line?',
        f'tan φ = |{fr("m<sub>2</sub> − m<sub>1</sub>", "1 + m<sub>1</sub>m<sub>2</sub>")}| &nbsp;·&nbsp; d = {fr(f"|A{x1} + B{y1} + C|", "√(A<sup>2</sup> + B<sup>2</sup>)")}',
        ex('Find the distance of (3, 4) from the line 3x + 4y − 5 = 0.',
           [f'|3(3) + 4(4) − 5| = |9 + 16 − 5| = {abs(3 * 3 + 4 * 4 - 5)}',
            f'√(3<sup>2</sup> + 4<sup>2</sup>) = {g(m_.hypot(3, 4))}',
            f'd = 20/5 = {g(near(d, 4))}'],
           f'{g(d)} units'),
        note='Not derived in the book — handy for checking answers.'))

    # ---------------- Demand, supply, cost, break-even ----------------
    md = slope((400, 1200), (450, 900))
    bd = 1200 - md * 400
    C.append(card('c15-demand', T9,
        'Linear demand curve q = mp + b: how do you find it from two (price, quantity) pairs?',
        'm = (change in q)/(change in p) — <b>negative</b> for demand (q falls as p rises); then b from one point.<br>Supply rises with price (m &gt; 0).',
        ex('1,200 tickets are demanded at ₹400 and 900 at ₹450. Find the demand equation q = mp + b. (Book Ex 1)',
           [f'm = {fr("900 − 1200", "450 − 400")} = {fr("−300", 50)} = {fs(near(md, -6, 0))}',
            f'1200 = −6(400) + b ⇒ b = {fs(near(bd, 3600, 0))}',
            'Each ₹1 rise in price loses 6 tickets'],
           f'q = {fs(md)}p + {fs(bd)}')))
    pe = Q(855 + 45, 30 + 15)
    qe = 30 * pe - 45
    C.append(card('c15-eq', T9,
        'Market equilibrium from a supply line and a demand line?',
        'Equilibrium = the <b>point where the two lines meet</b>: solve supply = demand for p, then find q.',
        ex('Supply q = 30p − 45 and demand q = −15p + 855. Find the equilibrium price and quantity. (Book Ex 2)',
           ['30p − 45 = −15p + 855 ⇒ 45p = 900',
            f'p = {fs(near(pe, 20, 0))}',
            f'q = 30(20) − 45 = {fs(near(qe, 555, 0))}'],
           f'Price ₹{fs(pe)}, quantity {fs(qe)}'),
        fig=F(12, 'equilibrium')))
    mc = slope((30, 1500), (50, 2000))
    fc = 1500 - mc * 30
    C.append(card('c15-cost', T9,
        'Linear cost function from two (quantity, cost) pairs?',
        'C = (cost per extra unit) × q + fixed cost &nbsp;— the slope is the variable cost per unit, the intercept is the fixed cost.',
        ex('30 shoes cost ₹1,500 and 50 shoes cost ₹2,000. Find the linear cost equation C in terms of q. (CYP 6)',
           [f'm = {fr("2000 − 1500", "50 − 30")} = {fs(mc)} (₹25 per extra shoe)',
            'C − 1500 = 25(q − 30) ⇒ C = 25q − 750 + 1500',
            f'C = 25q + {fs(near(fc, 750, 0))}'],
           f'C = {fs(mc)}q + {fs(fc)} (fixed cost ₹{fs(fc)})')))
    xb = Q(2000, 100 - 50)
    C.append(card('c15-be', T9,
        'Break-even point: what is the condition?',
        'Break-even: <b>Revenue = Cost (R = C)</b>, i.e. profit = 0 — not revenue = 0.',
        ex('A: With cost C = 50x + 2000 and revenue R = 100x, break-even is at 40 units. R: Break-even is where total revenue equals zero. Choose (a)–(d). (A–R Q18)',
           ['100x = 50x + 2000 ⇒ 50x = 2000',
            f'x = {fs(near(xb, 40, 0))} ⇒ A is true',
            'Break-even means R = C, not R = 0 ⇒ R is false'],
           '(c)'),
        trap='Break-even ≠ revenue zero.'))
    ye = lambda x: 2 * x + 1
    yf = lambda x: x + 5
    xm = Q(5 - 1, 2 - 1)
    C.append(card('c15-trend', T9,
        'Two straight-line trends (profit, price…): when are they equal?',
        'Write both lines, then <b>solve them together</b>. Same slope and different intercepts ⇒ parallel ⇒ <b>never equal</b>.',
        ex('Electronics profit (₹ lakh) is y = 2x + 1 and Fashion profit runs through (3, 8) and (9, 14), x = month. In which month are the profits equal, and what is the profit? (Case 11-iii)',
           [f'Fashion: m = {fr("14 − 8", "9 − 3")} = {fs(slope((3, 8), (9, 14)))} ⇒ y − 8 = x − 3 ⇒ y = x + 5',
            f'2x + 1 = x + 5 ⇒ x = {fs(near(xm, 4, 0))}',
            f'y = 2(4) + 1 = {near(ye(4), yf(4), 0)}'],
           f'Month {fs(xm)}, profit ₹{ye(4)} lakh'),
        trap='Two stocks rising at the same rate (same slope) never reach the same price (Case 13).'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    mw = Q(-6 - 3, -2 - 4)
    C.append(trap('t15-order', T2,
        work('Find the slope of the line joining (−2, 3) and (4, −6).',
             [f'm = {fr("−6 − 3", "−2 − 4")}', f'= {fr("−9", "−6")} = {fs(mw)}']),
        'The order was mixed: the top starts from the 2nd point (−6 − 3) but the bottom from the 1st (−2 − 4).',
        f'm = {fr("−6 − 3", "4 − (−2)")} = {fr("−9", 6)} = <b>{fs(near(slope((-2, 3), (4, -6)), -1.5, 0))}</b>'))
    C.append(trap('t15-axis', T4,
        work('Find the equation of the line through (−3, 5) parallel to the x-axis.',
             ['Parallel to the x-axis ⇒ use the x-coordinate', 'x = −3']),
        'A line parallel to the x-axis keeps y fixed: y = constant. (x = −3 is parallel to the y-axis.)',
        'Every point has y = 5 ⇒ <b>y = 5</b>'))
    gm = Q(1, 2)                      # slope of x − 2y + 3 = 0
    Lw, Lr = ps((1, -2), 1 / gm), ps((1, -2), -1 / gm)
    C.append(trap('t15-flip', T3,
        work('Find the line through (1, −2) perpendicular to x − 2y + 3 = 0.',
             [f'Slope of the given line = {fs(gm)}', f'Perpendicular slope = {fs(1 / gm)}',
              f'y + 2 = {fs(1 / gm)}(x − 1) ⇒ {eq(Lw)}']),
        'The perpendicular slope is the NEGATIVE reciprocal: flip the fraction AND change the sign.',
        f'Slope = −1/({fs(gm)}) = {fs(-1 / gm)}: y + 2 = −2(x − 1) ⇒ <b>{eq(same(Lr, (2, 1, 0)))}</b>'))
    m1 = Q(3, 2)
    Lw5 = norm(1 / m1, -1, -3)
    Lr5 = norm(-1 / m1, -1, -3)
    C.append(trap('t15-sign', T6,
        work('Find the line with y-intercept −3 perpendicular to 3x − 2y + 5 = 0.',
             [f'Slope of 3x − 2y + 5 = 0 is {fs(m1)}', f'Perpendicular slope = {fr(2, 3)}',
              f'y = {fr(2, 3)}x − 3 ⇒ {eq(Lw5)}']),
        'The perpendicular slope to 3/2 is −2/3: the sign was not changed (the book\'s working makes the same slip).',
        f'y = −{fr(2, 3)}x − 3 ⇒ 3y = −2x − 9 ⇒ <b>{eq(same(Lr5, (2, 3, 9)))}</b>'))
    C.append(trap('t15-icept', T7,
        work('Reduce 5x − 12y = 60 to intercept form and give the intercepts.',
             ['÷ 60: x/12 − y/5 = 1', 'x-intercept = 12, y-intercept = 5']),
        'Intercept form needs a "+" between the terms: x/12 + y/(−5) = 1, so b = −5.',
        f'{fr("x", 12)} + {fr("y", "−5")} = 1 ⇒ x-intercept {fs(Q(60, 5))}, y-intercept <b>{fs(Q(60, -12))}</b> (the line cuts the y-axis at (0, −5))'))
    mw1 = slope((1200, 400), (900, 450))           # p and q swapped
    bw1 = 1200 - mw1 * 400
    mr1 = slope((400, 1200), (450, 900))
    C.append(trap('t15-demand', T9,
        work('1,200 tickets are demanded at ₹400 and 900 at ₹450. Find the demand equation q = mp + b.',
             [f'm = {fr("450 − 400", "900 − 1200")} = {fs(mw1)}', f'1200 = {fs(mw1)}(400) + b ⇒ b = {g(float(bw1), 2)}',
              f'q = {fs(mw1)}p + {g(float(bw1), 2)}']),
        'In q = mp + b the slope is change in q ÷ change in p; the working used change in p ÷ change in q.',
        f'm = {fr("900 − 1200", "450 − 400")} = {fs(near(mr1, -6, 0))}; 1200 = −6(400) + b ⇒ b = 3600 ⇒ <b>q = −6p + {fs(near(1200 - mr1 * 400, 3600, 0))}</b>'))
    return C
