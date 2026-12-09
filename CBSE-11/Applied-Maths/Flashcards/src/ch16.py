"""Ch 16 Circles and Parabola: formula flashcards. Every circle is built here from its data (centre and radius, diameter
ends, three conditions) with exact fractions and compared with the equation the verified Notes
(Study-Guides/src/frag/ch16_detail.html) print (`same`); parabola constants (a, focus, latus rectum) are computed from the
equation; `near` checks decimals. Figures are the Notes' own circles and parabolas."""
from fractions import Fraction as Q

CH = 16
TITLE = 'Circles and Parabola'
UNIT = 'VII'
TOPICS = [
    ('Circle: standard and central forms', '1-circle-16-1'),
    ('Diameter form', '16-1-3-diameter-form'),
    ('General form: centre and radius', '16-1-4-general-form'),
    ('Properties of circles', '2-properties-of-circles-16-2'),
    ('Circle problems', 'worked-examples-circle'),
    ('Parabola: definition', '3-parabola-16-3'),
    ('Standard parabolas and latus rectum', '16-3-2-latus-rectum'),
    ('Parabola problems', 'worked-examples-parabola'),
]
GAPS = {
    'c16-diam': '(y − y<sub>1</sub>)(y − y<sub>2</sub>)',
    'c16-icept': '− ax − by',
    'c16-gen': '√(g<sup>2</sup> + f<sup>2</sup> − c)',
    'c16-acoef': 'g<sup>2</sup> + f<sup>2</sup> − ac',
    'c16-gfc': '<b>c = h<sup>2</sup> + k<sup>2</sup> − r<sup>2</sup></b>',
    'c16-nature': 'point circle',
    'c16-cond': '<b>h = 0</b>',
    'c16-pos': '<b>inside</b>',
    'c16-end': '(2h − x<sub>1</sub>, 2k − y<sub>1</sub>)',
    'c16-yy': 'directrix x = −a',
    'c16-xx': 'F(0, −a)',
    'c16-lr': '<b>4a</b>',
    'c16-2a': '<b>2a</b>',
}

SQ = '<sup>2</sup>'


def fs(q):
    q = Q(q)
    s = str(abs(q.numerator)) if q.denominator == 1 else f'{abs(q.numerator)}/{q.denominator}'
    return ('−' if q < 0 else '') + s


def central(h, k, r2):
    """circle with centre (h, k), radius² r2 -> (2g, 2f, c) of x² + y² + 2gx + 2fy + c = 0"""
    h, k, r2 = Q(h), Q(k), Q(r2)
    return (-2 * h, -2 * k, h * h + k * k - r2)


def diam(A, B):
    """diameter form (x − x1)(x − x2) + (y − y1)(y − y2) = 0, expanded"""
    return (-Q(A[0] + B[0]), -Q(A[1] + B[1]), Q(A[0] * B[0] + A[1] * B[1]))


def ceq(c):
    """(2g, 2f, c) -> 'x² + y² − 6x + 4y − 12 = 0'"""
    out = f'x{SQ} + y{SQ}'
    for v, s in zip(c, ('x', 'y', '')):
        v = Q(v)
        if v == 0:
            continue
        mag = fs(abs(v))
        if s and abs(v) == 1:
            mag = ''
        out += (' − ' if v < 0 else ' + ') + mag + s
    return out + ' = 0'


def centre(c):
    return (-Q(c[0]) / 2, -Q(c[1]) / 2)


def r2(c):
    g, f = Q(c[0]) / 2, Q(c[1]) / 2
    return g * g + f * f - Q(c[2])


def S(c, p):
    x, y = Q(p[0]), Q(p[1])
    return x * x + y * y + c[0] * x + c[1] * y + c[2]


def same(c, printed):
    if tuple(Q(v) for v in c) != tuple(Q(v) for v in printed):
        raise AssertionError(f'circle {ceq(c)} but the Notes print {ceq(printed)}')
    return c


def pt(p):
    return f'({fs(p[0])}, {fs(p[1])})'


def cards(h):
    fr, g, near, card, ex, fig = h.fr, h.g, h.near, h.card, h.ex, h.fig
    m_ = h.math
    F = lambda n, has='': fig('ch16_detail', n, has)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8 = (t for t, _ in TOPICS)

    # ---------------- Circle: standard and central forms ----------------
    c0 = central(0, 0, 9)
    C.append(card('c16-std', T1,
        'What is a circle? Its equation with centre at the origin and radius r?',
        'The set of all points at a <b>constant distance r</b> (the radius, r &gt; 0) from a <b>fixed point</b> (the centre).<br>'
        f'Centre O(0, 0): <b>x{SQ} + y{SQ} = r{SQ}</b>',
        ex('Find the equation of the circle with centre (0, 0) and radius 3. (CYP 1-ii)',
           [f'x{SQ} + y{SQ} = 3{SQ} = 9',
            f'⇒ {ceq(same(c0, (0, 0, -9)))}'],
           ceq(c0)),
        fig=F(1)))
    c1 = central(3, -2, 25)
    C.append(card('c16-central', T1,
        'Equation of the circle with centre (h, k) and radius r?',
        f'<b>Central form</b>: (x − h){SQ} + (y − k){SQ} = r{SQ}',
        ex('Find the equation of the circle with centre (3, −2) and radius 5. (Book Ex 1)',
           [f'(x − 3){SQ} + (y + 2){SQ} = 25',
            f'x{SQ} − 6x + 9 + y{SQ} + 4y + 4 − 25 = 0',
            f'⇒ {ceq(same(c1, (-6, 4, -12)))}'],
           ceq(c1)),
        trap=f'(x + a){SQ} expands to x{SQ} + 2ax + a{SQ}: in CYP 1(iii) the book key prints −2ax, but +2ax is correct.'))
    rr = (4 - 2) ** 2 + (5 - 2) ** 2
    c2 = central(2, 2, rr)
    C.append(card('c16-thru', T1,
        'Circle with a given centre that passes through a given point: how do you get r?',
        f'r = distance from the centre to the point = √[(x<sub>1</sub> − h){SQ} + (y<sub>1</sub> − k){SQ}], then use the central form.',
        ex('Find the equation of the circle with centre (2, 2) passing through (4, 5). (Book Ex 2)',
           [f'r = √[(4 − 2){SQ} + (5 − 2){SQ}] = √(4 + 9) = √{rr}',
            f'(x − 2){SQ} + (y − 2){SQ} = {rr}',
            f'⇒ {ceq(same(c2, (-4, -4, -5)))}'],
           ceq(c2)),
        fig=F(2, 'r = √13'),
        note='You need r<sup>2</sup> only, so you can leave the square root.'))

    # ---------------- Diameter form ----------------
    c3 = diam((4, 5), (-5, -1))
    C.append(card('c16-diam', T2,
        'Equation of the circle on the segment joining A(x<sub>1</sub>, y<sub>1</sub>) and B(x<sub>2</sub>, y<sub>2</sub>) as diameter?',
        '<b>Diameter form</b>: (x − x<sub>1</sub>)(x − x<sub>2</sub>) + (y − y<sub>1</sub>)(y − y<sub>2</sub>) = 0<br>Why: the angle in a semicircle is 90°, so AP ⊥ BP for every P on the circle.',
        ex('Find the circle drawn on a diagonal of the rectangle with sides x = 4, x = −5, y = 5, y = −1 as diameter. (CYP 2)',
           ['Opposite corners: (4, 5) and (−5, −1)',
            f'(x − 4)(x + 5) + (y − 5)(y + 1) = 0 ⇒ x{SQ} + x − 20 + y{SQ} − 4y − 5 = 0',
            f'⇒ {ceq(same(c3, (1, -4, -25)))}'],
           ceq(c3)),
        fig=F(3, 'right angle')))
    a4, b4 = 4, 3
    c4 = diam((a4, 0), (0, b4))
    C.append(card('c16-icept', T2,
        'Circle through the origin making intercepts a and b on the x- and y-axes?',
        f'x{SQ} + y{SQ} − ax − by = 0 &nbsp;(centre (a/2, b/2))',
        ex('Find the circle through the origin making intercepts a and b on the axes. (Book Ex 4)',
           ['It passes through A(a, 0) and B(0, b); the axes are ⊥ ⇒ ∠AOB = 90° ⇒ AB is a diameter',
            '(x − a)(x − 0) + (y − 0)(y − b) = 0',
            f'e.g. a = 4, b = 3: {ceq(same(c4, (-4, -3, 0)))}'],
           f'x{SQ} + y{SQ} − ax − by = 0'),
        fig=F(5, 'a = 4, b = 3')))

    # ---------------- General form ----------------
    c5 = (-8, 10, -12)
    C.append(card('c16-gen', T3,
        f'General form x{SQ} + y{SQ} + 2gx + 2fy + c = 0: centre and radius?',
        f'Centre <b>(−g, −f)</b> &nbsp;·&nbsp; r = √(g{SQ} + f{SQ} − c)<br>Memory: centre = (−½ coeff of x, −½ coeff of y).',
        ex(f'Find the centre and radius of x{SQ} + y{SQ} − 8x + 10y − 12 = 0. (Book Ex 5)',
           ['2g = −8 ⇒ g = −4; 2f = 10 ⇒ f = 5; c = −12',
            f'Centre (−g, −f) = {pt(near_pt(centre(c5), (4, -5)))}',
            f'r{SQ} = 16 + 25 − (−12) = {fs(near(r2(c5), 53, 0))} &gt; 0'],
           f'Centre {pt(centre(c5))}, radius √{fs(r2(c5))}'),
        trap=f'r{SQ} = g{SQ} + f{SQ} − c: with c = −12 you ADD 12. The centre signs flip.'))
    c6 = (Q(6, 3), Q(-4, 3), Q(-1, 3))
    C.append(card('c16-acoef', T3,
        f'ax{SQ} + ay{SQ} + 2gx + 2fy + c = 0 (a ≠ 1): centre and radius?',
        f'Divide by a first. Centre (−g/a, −f/a), r = {fr(f"√(g{SQ} + f{SQ} − ac)", "|a|")}',
        ex(f'Is 3x{SQ} + 3y{SQ} + 6x − 4y = 1 a circle? Find its centre and radius. (CYP 3-i)',
           [f'÷ 3: x{SQ} + y{SQ} + 2x − {fr(4, 3)}y − {fr(1, 3)} = 0 ⇒ g = 1, f = −2/3, c = −1/3',
            f'r{SQ} = 1 + {fr(4, 9)} + {fr(1, 3)} = {fs(near(r2(c6), Q(16, 9), 0))} ⇒ r = 4/3',
            f'Centre {pt(centre(c6))}'],
           f'A circle: centre {pt(centre(c6))}, r = 4/3 (the book key prints centre (−1, ½))'),
        trap=f'Read g, f, c only after making the coefficient of x{SQ} equal to 1.'))
    p = 16 + 25 - 49
    C.append(card('c16-gfc', T3,
        'Going from centre (h, k) and radius r to the general form: g, f and c = ?',
        f'g = −h, f = −k, <b>c = h{SQ} + k{SQ} − r{SQ}</b>',
        ex(f'Find p so that x{SQ} + y{SQ} + 8x + 10y + p = 0 is a circle of radius 7. (CYP 6)',
           ['g = 4, f = 5 ⇒ centre (−4, −5)',
            f'r{SQ} = g{SQ} + f{SQ} − c ⇒ 49 = 16 + 25 − p',
            f'p = {fs(near(p, -8, 0))}'],
           f'p = {fs(p)}')))
    cc = central(*centre((-6, 4, -3)), 50)
    C.append(card('c16-conc', T3,
        'Concentric circles: what do their equations have in common?',
        'Same centre ⇒ the <b>same g and f</b> (same x and y terms); only the constant c differs.',
        ex(f'The circle concentric with x{SQ} + y{SQ} − 6x + 4y − 3 = 0 and of radius √50 is: (a) x{SQ} + y{SQ} − 6x + 4y − 37 = 0 (b) x{SQ} + y{SQ} − 6x + 4y + 37 = 0 (c) x{SQ} + y{SQ} + 6x − 4y − 37 = 0 (d) x{SQ} + y{SQ} − 6x + 4y + 3 = 0. (Practice MCQ 4)',
           [f'Centre {pt(centre((-6, 4, -3)))} ⇒ keep −6x + 4y',
            f'c = h{SQ} + k{SQ} − r{SQ} = 9 + 4 − 50 = {fs(near(cc[2], -37, 0))}',
            f'⇒ {ceq(same(cc, (-6, 4, -37)))}'],
           f'{ceq(cc)} (a)')))

    # ---------------- Properties of circles ----------------
    cii = (0, Q(3, 2), 5)
    ciii = (-12, 6, 45)
    C.append(card('c16-nature', T4,
        f'x{SQ} + y{SQ} + 2gx + 2fy + c = 0: when is it a real circle, a point circle, or no circle?',
        f'g{SQ} + f{SQ} − c <b>&gt; 0</b> ⇒ real circle · <b>= 0</b> ⇒ point circle (only the point (−g, −f), radius 0) · <b>&lt; 0</b> ⇒ no real circle',
        ex(f'Which are circles? (ii) 2x{SQ} + 2y{SQ} + 3y + 10 = 0 (iii) x{SQ} + y{SQ} − 12x + 6y + 45 = 0. (CYP 3)',
           [f'(ii) ÷ 2: g = 0, f = 3/4, c = 5 ⇒ {fr(9, 16)} − 5 = {fs(r2(cii))} &lt; 0 ⇒ not a circle',
            f'(iii) g = −6, f = 3, c = 45 ⇒ 36 + 9 − 45 = {fs(near(r2(ciii), 0, 0))}',
            f'⇒ point circle at {pt(centre(ciii))}'],
           f'(ii) not a circle; (iii) point circle {pt(centre(ciii))}, radius 0'),
        note=f'Self-check: x{SQ} + y{SQ} − 2x + 4y + k = 0 is a point circle when 1 + 4 − k = 0 ⇒ k = 5.'))
    C.append(card('c16-cond', T4,
        'When does a second-degree equation in x and y represent a circle?',
        f'ax{SQ} + 2hxy + by{SQ} + 2gx + 2fy + c = 0 is a circle if ① <b>a = b ≠ 0</b> (coeff of x{SQ} = coeff of y{SQ}) ② <b>h = 0</b> (no xy term) ③ g{SQ} + f{SQ} − ac &gt; 0',
        ex(f'Does 2x{SQ} + 3y{SQ} − 4x = 0 represent a circle? (Self-check 5)',
           [f'Coefficient of x{SQ} = 2, coefficient of y{SQ} = 3',
            'They are not equal ⇒ condition ① fails'],
           'No, it is not a circle')))
    c8 = diam((-4, 3), (12, -1))
    s8 = S(c8, (8, 5))
    C.append(card('c16-pos', T4,
        'Is the point (x<sub>1</sub>, y<sub>1</sub>) inside, on or outside the circle S = 0?',
        f'Put the point in: S<sub>1</sub> = x<sub>1</sub>{SQ} + y<sub>1</sub>{SQ} + 2gx<sub>1</sub> + 2fy<sub>1</sub> + c<br>S<sub>1</sub> &gt; 0 ⇒ <b>outside</b> · S<sub>1</sub> = 0 ⇒ <b>on</b> · S<sub>1</sub> &lt; 0 ⇒ <b>inside</b>',
        ex('The ends of a diameter are (−4, 3) and (12, −1). Find the circle. Is (8, 5) inside, outside or on it? (Practice Q8)',
           ['(x + 4)(x − 12) + (y − 3)(y + 1) = 0',
            f'⇒ {ceq(same(c8, (-8, -2, -51)))}',
            f'S(8, 5) = 64 + 25 − 64 − 10 − 51 = {fs(near(s8, -36, 0))} &lt; 0'],
           'Inside' if s8 < 0 else 'Not inside'),
        note='Same as comparing the distance from the centre with r.'))

    # ---------------- Circle problems ----------------
    hs = sorted(hh for hh in range(-10, 11) if (2 - hh) ** 2 + 9 == 25)
    cs = [central(hh, 0, 25) for hh in hs]
    C.append(card('c16-xaxis', T5,
        'Circle of radius r with its centre on the x-axis (or y-axis), through a given point: method?',
        'Centre on the x-axis ⇒ (h, 0); on the y-axis ⇒ (0, k). Set (distance to the point)<sup>2</sup> = r<sup>2</sup> and solve — often two circles.',
        ex('Find the circle of radius 5 with its centre on the x-axis, passing through (2, 3). (Book Ex 3)',
           [f'Centre (h, 0): (2 − h){SQ} + 3{SQ} = 25 ⇒ (2 − h){SQ} = 16 ⇒ 2 − h = ±4',
            f'h = {fs(hs[0])} or {fs(hs[1])}',
            f'{ceq(same(cs[0], (4, 0, -21)))} or {ceq(same(cs[1], (-12, 0, 11)))}'],
           'Two circles: ' + ' or '.join(ceq(c) for c in cs)),
        fig=F(4, 'Both circles')))
    cq = (-6, 5, -7)
    O4 = centre(cq)
    other = (2 * O4[0] - (-1), 2 * O4[1] - 3)
    C.append(card('c16-end', T5,
        'One end of a diameter is known. How do you find the other end?',
        'The centre is the <b>mid-point</b> of every diameter ⇒ other end = (2h − x<sub>1</sub>, 2k − y<sub>1</sub>).',
        ex(f'One end of a diameter of x{SQ} + y{SQ} − 6x + 5y − 7 = 0 is (−1, 3). Find the other end. (CYP 4)',
           [f'Centre (−g, −f) = {pt(O4)}',
            f'Other end = (2·3 − (−1), 2·(−5/2) − 3)',
            f'= {pt(near_pt(other, (7, -8)))}'],
           pt(other))))
    # centre (h, k) equidistant from (2, 3) and (−1, 1), on x − 3y − 11 = 0
    # (h − 2)² + (k − 3)² = (h + 1)² + (k − 1)²  ⇔  6h + 4k = 11;  h = 3k + 11
    k5 = Q(11 - 6 * 11, 6 * 3 + 4)
    h5 = 3 * k5 + 11
    c9 = central(h5, k5, (h5 - 2) ** 2 + (k5 - 3) ** 2)
    C.append(card('c16-three', T5,
        'Circle through two given points with its centre on a given line: method?',
        'Let the centre be (h, k). Equal distances to the two points give one equation; the line gives another. Solve, then r<sup>2</sup> = (distance to either point)<sup>2</sup>.',
        ex('Find the circle through (2, 3) and (−1, 1) whose centre lies on x − 3y − 11 = 0. (CYP 5)',
           [f'(h − 2){SQ} + (k − 3){SQ} = (h + 1){SQ} + (k − 1){SQ} ⇒ 6h + 4k = 11; and h = 3k + 11',
            f'22k = −55 ⇒ k = {fs(k5)}, h = {fs(h5)}',
            f'r{SQ} = (3/2){SQ} + (11/2){SQ} = {fs((h5 - 2) ** 2 + (k5 - 3) ** 2)}',
            f'⇒ {ceq(same(c9, (-7, 5, -14)))}'],
           f'{ceq(c9)} (the book key prints +7x; check: (2, 3) gives 0 only with −7x)'),
        note='Check the answer by putting both points in.' if S(c9, (2, 3)) == 0 == S(c9, (-1, 1)) else ''))
    xc = Q(100 - 64 + 100, 20)
    yc = m_.sqrt(100 - xc * xc)
    C.append(card('c16-common', T5,
        'Where do two circles meet? Method?',
        f'<b>Subtract</b> one equation from the other: the x{SQ} and y{SQ} terms cancel and leave a line; solve it with either circle.',
        ex(f'A bank serves x{SQ} + y{SQ} = 100 (10 km round O); a branch at (10, 0) serves (x − 10){SQ} + y{SQ} = 64. Where do the two boundaries meet? (Case 11-iv)',
           [f'Subtract: x{SQ} − (x − 10){SQ} = 100 − 64 ⇒ 20x − 100 = 36',
            f'x = {g(float(near(xc, 6.8, 1e-12)))}',
            f'y{SQ} = 100 − {g(float(xc * xc))} = {g(float(100 - xc * xc))} ⇒ y = ±{g(near(yc, 7.33), 2)}'],
           f'({g(float(xc))}, ±{g(yc, 2)}) (the book key prints (6, ±8), which is not on the second circle)'),
        fig=F(9, 'Common points')))
    ext = m_.pi * (12 ** 2 - 10 ** 2)
    s6 = 6 ** 2 + 9 ** 2 - 100
    C.append(card('c16-cover', T5,
        'Coverage problems (service area, tower range): how do you use a circle?',
        f'Range r round (h, k) ⇒ boundary (x − h){SQ} + (y − k){SQ} = r{SQ}; a place is covered if (its distance){SQ} ≤ r{SQ}. Area = πr{SQ}.',
        ex(f'A head office at O serves every point within 10 km. (i) Is a partner office at (6, 9) inside? (ii) The radius is raised by 20%: find the new boundary and the extra area. (Case 11-ii, iii)',
           [f'(i) 6{SQ} + 9{SQ} = 117 &gt; 100 ⇒ outside (S<sub>1</sub> = {s6} &gt; 0)',
            f'(ii) r = 10 × 1.2 = 12 ⇒ x{SQ} + y{SQ} = 144',
            f'Extra area = π(144 − 100) = 44π ≈ {g(near(ext, 138.23), 2)} km{SQ}'],
           f'(i) No (ii) x{SQ} + y{SQ} = 144; 44π ≈ {g(ext, 2)} km{SQ}')))

    # ---------------- Parabola: definition ----------------
    PF = m_.hypot(2.25 - 1, 3)
    PM = 2.25 + 1
    C.append(card('c16-par', T6,
        'What is a parabola? What are its focus, directrix, axis, vertex and latus rectum?',
        'The set of points <b>equidistant from a fixed point (focus F) and a fixed line (directrix)</b>, F not on the line: <b>PF = PM</b>.<br>'
        '<b>Axis</b>: line through F ⊥ directrix · <b>Vertex</b>: where the curve meets its axis · <b>Latus rectum</b>: chord through F ⊥ axis.',
        ex(f'For y{SQ} = 4x (a = 1: focus (1, 0), directrix x = −1), check that P(2.25, 3) is on the parabola by finding PF and PM.',
           [f'3{SQ} = 9 and 4 × 2.25 = 9 ⇒ P is on y{SQ} = 4x',
            f'PF = √[(2.25 − 1){SQ} + 3{SQ}] = √{g(1.25 ** 2 + 9, 4)} = {g(near(PF, 3.25, 1e-12), 2)}',
            f'PM = distance to x = −1 = 2.25 + 1 = {g(PM, 2)}'],
           f'PF = PM = {g(PF, 2)}'),
        fig=F(10, 'PF = PM')))
    a2 = Q(6)
    C.append(card('c16-derive', T6,
        f'How is y{SQ} = 4ax derived from the definition?',
        f'Focus F(a, 0), directrix x = −a. PF = PM: √[(x − a){SQ} + y{SQ}] = |x + a|<br>⇒ x{SQ} − 2ax + a{SQ} + y{SQ} = x{SQ} + 2ax + a{SQ} ⇒ <b>y{SQ} = 4ax</b>',
        ex('Find the parabola with focus (6, 0) and directrix x = −6. (CYP 16.2 Q2)',
           [f'√[(x − 6){SQ} + y{SQ}] = |x + 6| ⇒ x{SQ} − 12x + 36 + y{SQ} = x{SQ} + 12x + 36',
            f'⇒ y{SQ} = {fs(4 * a2)}x &nbsp;(a = 6: half the focus–directrix distance 12)'],
           f'y{SQ} = {fs(4 * a2)}x'),
        trap='a is HALF the focus–directrix distance: focus (6, 0), directrix x = −6 ⇒ a = 6, not 12.'))

    # ---------------- Standard parabolas and latus rectum ----------------
    a6 = Q(12, 4)
    C.append(card('c16-yy', T7,
        f'y{SQ} = 4ax and y{SQ} = −4ax: opening, focus, directrix, axis, latus rectum?',
        f'<b>y{SQ} = 4ax</b>: opens right · F(a, 0) · directrix x = −a · axis y = 0 · LR x = a, ends (a, ±2a)<br>'
        f'<b>y{SQ} = −4ax</b>: opens left · F(−a, 0) · directrix x = a · axis y = 0 · LR x = −a<br>Vertex (0, 0); LR length 4a.',
        ex(f'Find the focus, axis, directrix and latus rectum of y{SQ} = 12x. (Book Ex 6)',
           [f'y{SQ} ⇒ axis is the x-axis; + sign ⇒ opens right',
            f'4a = 12 ⇒ a = {fs(near(a6, 3, 0))}',
            f'Focus ({fs(a6)}, 0); directrix x = −{fs(a6)}; LR length 4a = {fs(4 * a6)}, on x = {fs(a6)}'],
           f'F({fs(a6)}, 0), axis y = 0, directrix x = −{fs(a6)}, LR {fs(4 * a6)}'),
        fig=F(11, 'opens right')))
    a7 = Q(3)
    C.append(card('c16-xx', T7,
        f'x{SQ} = 4ay and x{SQ} = −4ay: opening, focus, directrix, axis, latus rectum?',
        f'<b>x{SQ} = 4ay</b>: opens up · F(0, a) · directrix y = −a · axis x = 0 · LR y = a, ends (±2a, a)<br>'
        f'<b>x{SQ} = −4ay</b>: opens down · F(0, −a) · directrix y = a · axis x = 0 · LR y = −a<br>Vertex (0, 0); LR length 4a.',
        ex('Find the equation of the parabola with vertex (0, 0) and focus (0, −3). (Book Ex 7)',
           ['Focus on the y-axis below the vertex ⇒ opens downward ⇒ x<sup>2</sup> = −4ay',
            f'a = distance vertex → focus = {fs(a7)}',
            f'x{SQ} = −4({fs(a7)})y = −{fs(4 * a7)}y'],
           f'x{SQ} = −{fs(4 * a7)}y'),
        fig=F(14, 'opens downward'),
        trap='The directrix has the OPPOSITE sign of the focus: focus (0, −3) ⇒ directrix y = 3.'))
    aq = Q(20, 5) / 4
    C.append(card('c16-lr', T7,
        f'Latus rectum of y{SQ} = 4ax: its length, ends and equation?',
        f'Length <b>4a</b> (= |coefficient of the first-degree term|) · ends L(a, 2a), L′(a, −2a) · equation x = a',
        ex(f'A: The latus rectum of 5y{SQ} + 20x = 0 is 4 units. R: The axis of y{SQ} = −4ax is y = 0. Choose (a)–(d). (A–R Q13)',
           [f'5y{SQ} = −20x ⇒ y{SQ} = −4x ⇒ 4a = {fs(4 * aq)} ⇒ A is true',
            'R is true (y = 0, the x-axis), but the axis does not explain the LR length'],
           '(b)'),
        note=f'Self-check: y{SQ} = 8x ⇒ a = 2 ⇒ ends (2, 4) and (2, −4).'))
    a3 = Q(8, 4)
    C.append(card('c16-2a', T7,
        'Distance from the focus to the directrix, and from the directrix to the latus rectum?',
        'Both = <b>2a</b> (the vertex is midway: a to the focus, a to the directrix).',
        ex(f'Distance between the directrix and the latus rectum of x{SQ} = −8y: (a) 2 (b) 4 (c) 6 (d) 8 units. (Practice 3)',
           [f'4a = 8 ⇒ a = {fs(a3)}; opens down ⇒ directrix y = {fs(a3)}, LR on y = −{fs(a3)}',
            f'Distance = {fs(a3)} − (−{fs(a3)}) = {fs(near(2 * a3, 4, 0))} = 2a'],
           f'{fs(2 * a3)} units (b)')))

    # ---------------- Parabola problems ----------------
    a_i, a_ii = Q(8, 3) / 4, Q(7, 4)
    C.append(card('c16-read', T8,
        'Reading a parabola quickly: which axis, which way, and what is a?',
        f'<b>Squared letter ⇒ the OTHER axis is the axis</b> (y{SQ} ⇒ x-axis, x{SQ} ⇒ y-axis) · <b>sign</b> of the linear term ⇒ direction (+ right/up, − left/down) · <b>4a = |linear coefficient|</b> = LR, after making the squared term\'s coefficient 1.',
        ex(f'Find a, the focus, the directrix and the LR of (iii) 3x{SQ} = 8y (iv) x{SQ} = −7y. (CYP 16.2 Q1)',
           [f'(iii) x{SQ} = {fr(8, 3)}y ⇒ 4a = 8/3 ⇒ a = {fs(near(a_i, Q(2, 3), 0))}: F(0, {fs(a_i)}), y = −{fs(a_i)}, LR {fs(4 * a_i)}',
            f'(iv) 4a = 7 ⇒ a = {fs(a_ii)}: opens down, F(0, −{fs(a_ii)}), y = {fs(a_ii)}, LR {fs(4 * a_ii)}'],
           f'(iii) a = {fs(a_i)} (iv) a = {fs(a_ii)}, LR {fs(4 * a_ii)}'),
        trap=f'x{SQ} = −7y gives a = 7/4, not 7 (the LR is 7).'))
    a5 = Q(4 ** 2, 4 * 8)   # x² = −4ay through (4, −8): 16 = 32a
    C.append(card('c16-thru-par', T8,
        'Parabola with vertex O and a given axis, through a given point: method?',
        'Pick the form from the axis and the side the point lies on, then put the point in to find a.',
        ex('Find the parabola with vertex O, axis along the y-axis, passing through (4, −8). (CYP 16.2 Q5)',
           ['Axis = y-axis and the point is below the x-axis ⇒ x<sup>2</sup> = −4ay',
            f'4{SQ} = −4a(−8) ⇒ 16 = 32a ⇒ a = {fs(near(a5, 0.5, 0))}',
            f'x{SQ} = −4({fs(a5)})y = −{fs(4 * a5)}y'],
           f'x{SQ} = −{fs(4 * a5)}y')))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    cw = central(3, 2, 25)
    C.append(trap('t16-sign', T1,
        work('Find the circle with centre (3, −2) and radius 5.',
             [f'(x − 3){SQ} + (y − 2){SQ} = 25', f'x{SQ} − 6x + 9 + y{SQ} − 4y + 4 − 25 = 0', f'⇒ {ceq(cw)}']),
        'With k = −2, (y − k) is (y + 2), not (y − 2).',
        f'(x − 3){SQ} + (y + 2){SQ} = 25 ⇒ <b>{ceq(same(central(3, -2, 25), (-6, 4, -12)))}</b>'))
    c5t = (-8, 10, -12)
    rw = 16 + 25 - 12
    C.append(trap('t16-radius', T3,
        work(f'Find the centre and radius of x{SQ} + y{SQ} − 8x + 10y − 12 = 0.',
             ['g = −4, f = 5, c = −12 ⇒ centre (4, −5)', f'r{SQ} = 16 + 25 − 12 = {rw}', f'r = √{rw}']),
        f'r{SQ} = g{SQ} + f{SQ} − c, and c = −12, so you ADD 12.',
        f'r{SQ} = 16 + 25 − (−12) = {fs(near(r2(c5t), 53, 0))} ⇒ centre (4, −5), <b>r = √{fs(r2(c5t))}</b>'))
    c6t = (Q(6, 3), Q(-4, 3), Q(-1, 3))
    cw6 = (6, -4, -1)                  # read without dividing by 3
    C.append(trap('t16-divide', T3,
        work(f'Find the centre and radius of 3x{SQ} + 3y{SQ} + 6x − 4y = 1.',
             ['2g = 6, 2f = −4, c = −1 ⇒ g = 3, f = −2', f'Centre {pt(centre(cw6))}',
              f'r{SQ} = 9 + 4 + 1 = {fs(r2(cw6))} ⇒ r = √{fs(r2(cw6))}']),
        f'Divide by 3 first: g, f and c are read only when the coefficient of x{SQ} is 1.',
        f'÷ 3: x{SQ} + y{SQ} + 2x − {fr(4, 3)}y − {fr(1, 3)} = 0 ⇒ centre <b>{pt(centre(c6t))}</b>, r{SQ} = {fs(r2(c6t))} ⇒ <b>r = 4/3</b>'))
    aw, ar = Q(12), Q(6)
    C.append(trap('t16-half', T6,
        work('Find the parabola with focus (6, 0) and directrix x = −6.',
             ['Distance from the focus to the directrix = 12 ⇒ a = 12', f'y{SQ} = 4ax = {fs(4 * aw)}x']),
        'a is the distance from the VERTEX to the focus: half the focus–directrix distance.',
        f'Vertex (0, 0), a = 12 ÷ 2 = {fs(ar)} ⇒ <b>y{SQ} = {fs(4 * ar)}x</b>'))
    a8 = Q(8, 4)
    C.append(trap('t16-dir', T7,
        work(f'Find the focus and the directrix of x{SQ} = 8y.',
             [f'4a = 8 ⇒ a = {fs(a8)}; opens upward', f'Focus (0, {fs(a8)}); directrix y = {fs(a8)}']),
        'The directrix is on the OTHER side of the vertex from the focus: opposite sign.',
        f'Focus (0, {fs(a8)}); directrix <b>y = −{fs(a8)}</b>'))
    a7w, a7r = Q(7), Q(7, 4)
    C.append(trap('t16-four', T8,
        work(f'Find a, the focus and the length of the latus rectum of x{SQ} = −7y.',
             [f'Compare with x{SQ} = −4ay ⇒ a = {fs(a7w)}', f'Focus (0, −{fs(a7w)}); LR = 4a = {fs(4 * a7w)}']),
        f'The coefficient 7 is 4a, not a: a = 7/4.',
        f'4a = 7 ⇒ a = {fs(a7r)}: focus <b>(0, −{fs(a7r)})</b>, LR = 4a = <b>{fs(4 * a7r)}</b>'))
    return C


def near_pt(p, printed):
    if tuple(Q(v) for v in p) != tuple(Q(v) for v in printed):
        raise AssertionError(f'point {p} but the Notes print {printed}')
    return p
