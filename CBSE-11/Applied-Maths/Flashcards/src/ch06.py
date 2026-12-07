"""Ch 6 Sequences and Series: formula flashcards. Every number below is computed here (exact fractions where the Notes
print fractions); `near` ties it to the figure the verified Notes (Study-Guides/src/frag/ch06_detail.html) print.
Figures are the Notes' own figures (h.fig)."""
from fractions import Fraction as Fr

CH = 6
TITLE = 'Sequences and Series'
UNIT = 'II'
TOPICS = [
    ('Sequence, series and A.P.', '1-sequence-series-and-progression-6-1'),
    ('Arithmetic mean', '3-arithmetic-mean-6-2'),
    ('G.P. and its general term', '4-geometric-progression-definition-general-term-'),
    ('Selection of terms', '5-selection-of-terms-of-a-g-p-6-3-3'),
    ('Sum of n terms of a G.P.', '6-sum-of-n-terms-of-a-g-p-6-3-4'),
    ('Geometric mean', '7-geometric-mean-6-3-5'),
    ('A.M. and G.M.', '8-relationship-between-a-m-and-g-m-6-4'),
    ('Infinite G.P. and recurring decimals', '9-infinite-geometric-progression-6-5'),
    ('Applications', '10-applications-growth-depreciation-finance-phys'),
]

GAPS = {
    'c6-ap-n': '(n − 1)d',
    'c6-ap-sum': '[2a + (n − 1)d]',
    'c6-ratio': '2m − 1',
    'c6-gp': 'ar<sup>n − 1</sup>',
    'c6-gpsum': '<span>r − 1</span>',
    'c6-ngm': '(√<span style="text-decoration:overline">ab</span>)<sup>n</sup>',
    'c6-amgm': '<span>3</span>',
    'c6-ab': '√<span style="text-decoration:overline">A<sup>2</sup> − G<sup>2</sup></span>',
    'c6-sinf': '<span>1 − r</span>',
    'c6-ball': '<span class="fr"><span>1 + r</span><span>1 − r</span></span>',
    'c6-mult': '<span>1 − p</span>',
}


def cards(h):
    fr, g, num, rs, near, card, ex = h.fr, h.g, h.num, h.rs, h.near, h.card, h.ex
    m = h.math
    F = lambda n, has: h.fig('ch06_detail', n, has)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8, T9 = (t for t, _ in TOPICS)
    sq = lambda x: f'√<span style="text-decoration:overline">{x}</span>'
    ol = lambda x: f'<span style="text-decoration:overline">{x}</span>'
    fq = lambda q: fr(q.numerator, q.denominator) if q.denominator != 1 else str(q.numerator)   # an exact fraction, stacked
    neg = lambda s: str(s).replace('-', '−')

    # ---------------- Sequence, series and A.P. ----------------
    anc = [2 * 2 ** k for k in range(4)]
    C.append(card('c6-seq', T1,
        'Sequence, series and progression: what is the difference? How do you tell an A.P. from a G.P.?',
        '<b>Sequence</b> = an ordered list a<sub>1</sub>, a<sub>2</sub>, a<sub>3</sub>, … (a<sub>n</sub> is the general term).<br>'
        '<b>Series</b> = their sum a<sub>1</sub> + a<sub>2</sub> + a<sub>3</sub> + ….<br>'
        '<b>Progression</b> = a sequence with a fixed pattern: <b>A.P.</b> adds the same d; <b>G.P.</b> multiplies by the same r.',
        ex('A child has 2 parents, 4 grandparents, 8 great-grandparents, … What kind of sequence is this? (Book)',
           [f'Differences: 4 − 2 = {anc[1] - anc[0]}, 8 − 4 = {anc[2] - anc[1]}: not constant, so not an A.P.',
            f'Ratios: 4/2 = {anc[1] // anc[0]}, 8/4 = {anc[2] // anc[1]}: constant',
            f'So a G.P. with a = 2, r = 2; the next term is {anc[3]}'],
           'A G.P. with a = 2, r = 2'),
        fig=F(0, 'straight line'),
        note='Sequence = list; series = sum.'))
    a, d = 20, -1.5
    t12 = a + 11 * d
    C.append(card('c6-ap-n', T1,
        'A.P.: the n<sup>th</sup> term, and how to find d?',
        'a<sub>n</sub> = a + (n − 1)d &nbsp;·&nbsp; d = a<sub>2</sub> − a<sub>1</sub> (may be +, − or 0)<br>Also a<sub>n</sub> = S<sub>n</sub> − S<sub>n − 1</sub>.',
        ex('A stepped garden has 12 terraces. The lowest is 20 m long; each one above is 1.5 m shorter. Find d and the length of the topmost terrace. (Case study 32)',
           [f'Lengths 20, 18.5, 17, … ⇒ a = 20, d = 18.5 − 20 = {neg(g(d))}',
            f'a<sub>12</sub> = 20 + 11({neg(g(d))}) = 20 − {g(-11 * d)} = {g(near(t12, 3.5))} m'],
           f'd = {neg(g(d))}; topmost terrace {g(t12)} m')))
    S12 = 12 / 2 * (2 * a + 11 * d)
    disc = 83 ** 2 - 4 * 3 * 472
    n_ok = (83 - m.sqrt(disc)) / 6
    C.append(card('c6-ap-sum', T1,
        'Sum of the first n terms of an A.P.?',
        f'S<sub>n</sub> = {fr("n", 2)}[2a + (n − 1)d] = {fr("n", 2)}(a + l) &nbsp;(l = last term)',
        ex('The 12 terraces above (a = 20 m, d = −1.5 m) have their edges panelled at ₹500 per metre. Find the total length and the cost. (Case study 32)',
           [f'S<sub>12</sub> = {fr(12, 2)}[2(20) + 11(−1.5)] = 6 × {g(2 * a + 11 * d)} = {g(near(S12, 141))} m',
            f'Cost = {g(S12)} × 500 = {rs(near(S12 * 500, 70500), 0)}'],
           f'{g(S12)} m; {rs(S12 * 500, 0)}'),
        trap=f'In part (iv) the quadratic 3n<sup>2</sup> − 83n + 472 = 0 gives n = {g(n_ok)} or 59/3: reject 59/3 (n must be natural).'))
    d3 = m.sqrt((293 - 243) / 2)
    C.append(card('c6-ap3', T1,
        'How do you choose three terms in an A.P. when their sum is given? How do you test that a, b, c are in A.P.?',
        'Take <b>a − d, a, a + d</b> (the d’s cancel in the sum).<br>a, b, c are in A.P. ⇔ <b>2b = a + c</b>.',
        ex('Three numbers in A.P. have sum 27 and sum of squares 293. Find them. (CYP 6.1 Q3)',
           [f'(a − d) + a + (a + d) = 3a = 27 ⇒ a = {27 // 3}',
            f'(9 − d)<sup>2</sup> + 81 + (9 + d)<sup>2</sup> = 243 + 2d<sup>2</sup> = 293 ⇒ d<sup>2</sup> = {g(d3 ** 2)} ⇒ d = ±{g(near(d3, 5))}',
            f'Numbers: {g(9 - d3)}, 9, {g(9 + d3)}'],
           '4, 9, 14'),
        trap='"2b = a + c" is the A.P. test; "b<sup>2</sup> = ac" is the G.P. test.'))
    mm = 18
    nn = 2 * mm - 1
    C.append(card('c6-ratio', T1,
        'The ratio of the sums of n terms of two A.P.s is given. How do you get the ratio of their m<sup>th</sup> terms?',
        f'Replace <b>n by 2m − 1</b> in the ratio of the sums.<br>(S<sub>n</sub> is proportional to a + {fr("n − 1", 2)}d, and the m<sup>th</sup> term is a + (m − 1)d.)',
        ex('The sums of n terms of two A.P.s are in the ratio (5n + 4) : (9n + 6). Find the ratio of their 18<sup>th</sup> terms. (Book Q16)',
           [f'm = 18 ⇒ n = 2(18) − 1 = {nn}',
            f'5({nn}) + 4 = {5 * nn + 4}; 9({nn}) + 6 = {9 * nn + 6}'],
           f'{5 * nn + 4} : {9 * nn + 6}')))

    # ---------------- Arithmetic mean ----------------
    other = 2 * 17 - 12
    C.append(card('c6-am', T2,
        'The arithmetic mean (A.M.) of two numbers a and b?',
        f'A = {fr("a + b", 2)} &nbsp;(a, A, b are in A.P.)',
        ex('The A.M. of two numbers is 17 and one of them is 12. Find the other. (MCQ 1)',
           [f'{fr("12 + b", 2)} = 17 ⇒ 12 + b = {2 * 17}',
            f'b = {2 * 17} − 12 = {near(other, 22)}'],
           str(other))))
    d1 = (24 - 3) / (6 + 1)
    ams = [3 + k * d1 for k in range(1, 7)]
    C.append(card('c6-nam', T2,
        'How do you insert n arithmetic means between a and b?',
        f'The A.P. has n + 2 terms, so b = a + (n + 1)d:<br>d = {fr("b − a", "n + 1")} &nbsp;·&nbsp; A<sub>k</sub> = a + kd (k = 1, 2, …, n)',
        ex('Insert 6 numbers between 3 and 24 so that the sequence is an A.P. (Book Ex 1)',
           ['6 means ⇒ 8 terms; a<sub>8</sub> = 24 ⇒ 3 + 7d = 24',
            f'd = {fr("24 − 3", 7)} = {g(near(d1, 3))}',
            'A<sub>1</sub> = 3 + 3, A<sub>2</sub> = 3 + 6, …, A<sub>6</sub> = 3 + 18'],
           ', '.join(g(x) for x in ams)),
        fig=F(1, 'equal steps'),
        trap='n means give n + 2 terms: divide by n + 1, not n.'))
    d2 = (34 - 2) / (7 + 1)
    a4 = 2 + 4 * d2
    C.append(card('c6-amk', T2,
        'The sum of the n A.M.s between a and b? And the middle mean when n is odd?',
        f'Sum of the n A.M.s = n × {fr("a + b", 2)} &nbsp;·&nbsp; for odd n, the middle mean = {fr("a + b", 2)}',
        ex('7 A.M.s are inserted between 2 and 34. Find the 4<sup>th</sup> A.M. (MCQ 2)',
           [f'd = {fr("34 − 2", "7 + 1")} = {g(d2)}',
            f'A<sub>4</sub> = 2 + 4 × {g(d2)} = {g(near(a4, 18))}',
            f'Check: the 4<sup>th</sup> of 7 means is the middle one = {fr("2 + 34", 2)} = {g((2 + 34) / 2)}'],
           f'{g(a4)} (option c)'),
        note=f'Here the sum of the 7 means = 7 × 18 = {g(7 * (2 + 34) / 2)}.'))

    # ---------------- G.P. and its general term ----------------
    a10 = 2 * 2 ** 9
    C.append(card('c6-gp', T3,
        'G.P.: the common ratio and the n<sup>th</sup> term?',
        f'r = {fr("a<sub>2</sub>", "a<sub>1</sub>")} (constant, ≠ 0; no term is 0) &nbsp;·&nbsp; a<sub>n</sub> = ar<sup>n − 1</sup>',
        ex('Find the 10<sup>th</sup> and the n<sup>th</sup> terms of 2, 4, 8, 16, … (Book Ex 3)',
           ['a = 2, r = 4/2 = 2',
            f'a<sub>10</sub> = 2 × 2<sup>9</sup> = 2<sup>10</sup> = {near(a10, 1024)}',
            'a<sub>n</sub> = 2 × 2<sup>n − 1</sup> = 2<sup>n</sup>'],
           f'a<sub>10</sub> = {a10}; a<sub>n</sub> = 2<sup>n</sup>'),
        trap='r = a<sub>2</sub>/a<sub>1</sub>, not a<sub>1</sub>/a<sub>2</sub>; keep its sign (10, −8, … has r = −4/5).'))
    q = 5120 // 5
    npos = round(m.log2(q)) + 1
    C.append(card('c6-gp-pos', T3,
        'Which term of a G.P. is a given number? Method?',
        'Put ar<sup>n − 1</sup> = the number, divide by a, write both sides as powers of r, and compare the powers.',
        ex('Which term of 5, 10, 20, … is 5120? (CYP 6.2 Q2)',
           ['a = 5, r = 2: 5 × 2<sup>n − 1</sup> = 5120',
            f'2<sup>n − 1</sup> = {q} = 2<sup>{npos - 1}</sup>',
            f'n − 1 = {npos - 1} ⇒ n = {near(npos, 11)}'],
           f'The {npos}<sup>th</sup> term')))
    x14 = Fr(49 - 45, 18 - 14)
    C.append(card('c6-gp-test', T3,
        'Test for three numbers a, b, c to be in G.P.? What if they are in both A.P. and G.P.?',
        'a, b, c in G.P. ⇔ <b>b<sup>2</sup> = ac</b> (b is the G.M. of a and c).<br>'
        'Then a<sup>k</sup>, b<sup>k</sup>, c<sup>k</sup> are in G.P. and log a, log b, log c are in A.P.<br>'
        'In both A.P. and G.P. ⇒ a = b = c (a constant sequence).',
        ex('Which number added to 3, 7 and 15 makes them a G.P.? (Book Q14)',
           ['(7 + x)<sup>2</sup> = (3 + x)(15 + x)',
            f'49 + 14x + x<sup>2</sup> = 45 + 18x + x<sup>2</sup> ⇒ 4x = 4 ⇒ x = {g(near(float(x14), 1))}',
            f'Check: {3 + x14}, {7 + x14}, {15 + x14}: 8<sup>2</sup> = {(7 + x14) ** 2} = 4 × 16'],
           f'{x14} (option a)')))

    # ---------------- Selection of terms ----------------
    aa = round(216 ** (1 / 3))
    r1, r2 = (10 + m.sqrt(100 - 36)) / 6, (10 - m.sqrt(100 - 36)) / 6
    C.append(card('c6-sel', T4,
        'G.P.: how do you choose 3, 4 or 5 terms when their product is given?',
        '3 terms: a/r, a, ar &nbsp;·&nbsp; 5 terms: a/r<sup>2</sup>, a/r, a, ar, ar<sup>2</sup> (ratio r)<br>'
        '4 terms: a/r<sup>3</sup>, a/r, ar, ar<sup>3</sup> (ratio r<sup>2</sup>)<br>The product is then a<sup>(number of terms)</sup>, so find a first.',
        ex('Three consecutive terms of a G.P. have sum 26 and product 216. Find r and the terms. (Book Ex 8)',
           [f'Terms a/r, a, ar: product a<sup>3</sup> = 216 ⇒ a = {near(aa, 6)}',
            '6/r + 6 + 6r = 26 ⇒ 3r<sup>2</sup> − 10r + 3 = 0 ⇒ (3r − 1)(r − 3) = 0',
            f'r = {g(r1)} or {fr(1, 3)}: terms {g(aa / r1)}, {aa}, {g(aa * r1)}'],
           'r = 3: 2, 6, 18 (or r = 1/3: 18, 6, 2)'),
        note='For a sum, use a − d, a, a + d (A.P.); for a product, use a/r, a, ar (G.P.).'))
    prod5 = 12 ** 5
    C.append(card('c6-sel5', T4,
        'The 3<sup>rd</sup> term of a G.P. is known. What is the product of its first 5 terms?',
        'a · ar · ar<sup>2</sup> · ar<sup>3</sup> · ar<sup>4</sup> = a<sup>5</sup>r<sup>10</sup> = (ar<sup>2</sup>)<sup>5</sup> = (3<sup>rd</sup> term)<sup>5</sup><br>(For an odd number of terms: product = (middle term)<sup>number of terms</sup>.)',
        ex('The 3<sup>rd</sup> term of a G.P. is 12. Find the product of its first five terms. (Book Ex 4)',
           ['t<sub>3</sub> = ar<sup>2</sup> = 12',
            'Product = a<sup>5</sup>r<sup>10</sup> = (ar<sup>2</sup>)<sup>5</sup>',
            f'= 12<sup>5</sup> = {num(near(prod5, 248832), 0)}'],
           f'12<sup>5</sup> = {num(prod5, 0)}'),
        note='MCQ 5: if the 3<sup>rd</sup> term is 6, the product of the first five terms is 6<sup>5</sup>.'))

    # ---------------- Sum of n terms of a G.P. ----------------
    S10 = 3 * (2 ** 10 - 1) // (2 - 1)
    S8 = (1 - (-3) ** 8) // 4
    C.append(card('c6-gpsum', T5,
        'Sum of the first n terms of a G.P.? What if r = 1?',
        f'S<sub>n</sub> = {fr("a(r<sup>n</sup> − 1)", "r − 1")} (r &gt; 1) &nbsp;or&nbsp; {fr("a(1 − r<sup>n</sup>)", "1 − r")} (r &lt; 1) &nbsp;·&nbsp; r = 1: S<sub>n</sub> = na',
        ex('Find the sum of (i) 3, 6, 12, … to 10 terms (ii) 1, −3, 9, −27, … to 8 terms. (Book Ex 6)',
           [f'(i) a = 3, r = 2: S<sub>10</sub> = {fr("3(2<sup>10</sup> − 1)", "2 − 1")} = 3 × {2 ** 10 - 1} = {near(S10, 3069)}',
            f'(ii) a = 1, r = −3: S<sub>8</sub> = {fr("1 − (−3)<sup>8</sup>", "1 − (−3)")} = {fr(f"1 − {3 ** 8}", 4)} = {neg(near(S8, -1640))}'],
           f'(i) {S10} (ii) {neg(S8)}'),
        note='Derive it: write S<sub>n</sub>, multiply by r, subtract. (The book prints "3, 6, 9, …" in (i) but solves with r = 2.)'))
    rhs = 1 - Fr(255, 4) / 64
    n7 = round(m.log2(1 / rhs))
    C.append(card('c6-gp-n', T5,
        'The sum of a G.P. is given. How do you find the number of terms n?',
        'Put the sum equal to the S<sub>n</sub> formula, make r<sup>n</sup> the subject, write the number as a power of r, compare powers.',
        ex('How many terms of 32, 16, 8, … give the sum 63¾? (Book Ex 7)',
           [f'a = 32, r = {fr(1, 2)}: {fr("32[1 − (1/2)<sup>n</sup>]", "1/2")} = {fr(255, 4)}',
            f'1 − (1/2)<sup>n</sup> = {fr(255, 256)} ⇒ (1/2)<sup>n</sup> = {fq(rhs)} = (1/2)<sup>{n7}</sup>',
            f'n = {near(n7, 8)}'],
           f'{n7} terms')))
    S4 = lambda n: Fr(40, 81) * (10 ** n - 1) - Fr(4 * n, 9)
    assert all(S4(n) == sum(int('4' * k) for k in range(1, n + 1)) for n in range(1, 8))
    C.append(card('c6-444', T5,
        'Sum to n terms of 4 + 44 + 444 + …?',
        f'S<sub>n</sub> = {fr(4, 9)}[{fr("10(10<sup>n</sup> − 1)", 9)} − n] = {fr(40, 81)}(10<sup>n</sup> − 1) − {fr("4n", 9)}<br>'
        f'(7 + 77 + …: {fr(70, 81)}(10<sup>n</sup> − 1) − {fr("7n", 9)})',
        ex('Find the sum to n terms of 4, 44, 444, … (Book Ex 9)',
           [f'S<sub>n</sub> = {fr(4, 9)}[9 + 99 + 999 + …] = {fr(4, 9)}[(10 − 1) + (10<sup>2</sup> − 1) + …]',
            f'= {fr(4, 9)}[(10 + 10<sup>2</sup> + … n terms) − n] = {fr(4, 9)}[{fr("10(10<sup>n</sup> − 1)", 9)} − n]',
            f'Check n = 3: 4 + 44 + 444 = {g(near(float(S4(3)), 492))}'],
           f'{fr(40, 81)}(10<sup>n</sup> − 1) − {fr("4n", 9)}'),
        trap='4 + 44 + 444 + … is NOT a G.P.: divide by the digit, use 9, 99, 999 = 10<sup>k</sup> − 1, then split.'))

    # ---------------- Geometric mean ----------------
    G = m.sqrt(3 * 12)
    C.append(card('c6-gm', T6,
        'The geometric mean (G.M.) of two positive numbers a and b?',
        f'G = {sq("ab")} &nbsp;·&nbsp; G<sup>2</sup> = ab &nbsp;(a, G, b are in G.P.)',
        ex('Find the G.M. between 3 and 12. (MCQ 15)',
           [f'G = {sq("3 × 12")} = {sq(36)}',
            f'= {g(near(G, 6))} (3, 6, 12 is a G.P. with r = 2)'],
           f'{g(G)} (option b)')))
    r4 = 256 ** (1 / 4)
    gms = [r4 ** k for k in (1, 2, 3)]
    C.append(card('c6-ngm', T6,
        'How do you insert n geometric means between a and b?',
        f'The G.P. has n + 2 terms, so b = ar<sup>n + 1</sup>: &nbsp;r = ({fr("b", "a")})<sup>1/(n + 1)</sup> &nbsp;·&nbsp; G<sub>k</sub> = ar<sup>k</sup><br>'
        f'Product of the n G.M.s = ({sq("ab")})<sup>n</sup>',
        ex('Insert 3 numbers between 1 and 256 so that the sequence is a G.P. (Book Ex 14)',
           ['5 terms: 256 is the 5<sup>th</sup> term ⇒ 1 × r<sup>4</sup> = 256',
            f'r = ±{g(near(r4, 4))}',
            f'r = 4: {", ".join(g(x) for x in gms)}; r = −4: −4, 16, −64'],
           '4, 16, 64 (or −4, 16, −64)'),
        note=f'Check: 4 × 16 × 64 = {g(gms[0] * gms[1] * gms[2])} = ({sq(256)})<sup>3</sup> = 16<sup>3</sup>.',
        trap='3 means ⇒ 5 terms ⇒ r<sup>4</sup>, not r<sup>3</sup>.'))

    # ---------------- A.M. and G.M. ----------------
    for x, y in ((4, 9), (2, 50), (7, 7)):
        A_, G_ = (x + y) / 2, m.sqrt(x * y)
        assert abs((A_ - G_) - (m.sqrt(x) - m.sqrt(y)) ** 2 / 2) < 1e-12 and A_ >= G_ - 1e-12
    C.append(card('c6-amgm', T7,
        'How are the A.M. (A) and the G.M. (G) of two positive numbers related? When are they equal?',
        f'A − G = {fr("(√a − √b)<sup>2</sup>", 2)} ≥ 0 ⇒ <b>A ≥ G</b>; A = G only when a = b.<br>'
        f'Three numbers: {fr("a + b + c", 3)} ≥ (abc)<sup>1/3</sup>.',
        ex('For positive a and b, prove that a/b + b/a ≥ 2. (Book Ex 16)',
           ['Let x = a/b and y = b/a (both positive)',
            f'A.M. ≥ G.M.: {fr("x + y", 2)} ≥ {sq("xy")} = {sq("(a/b)(b/a)")} = 1',
            'So a/b + b/a ≥ 2 ∎'],
           'a/b + b/a ≥ 2'),
        note='The book prints (a + b + c)/2 for three numbers: a misprint, the A.M. divides by 3.'))
    A, Gm = 13, 12
    root = m.sqrt(A * A - Gm * Gm)
    C.append(card('c6-ab', T7,
        'The A.M. A and the G.M. G of two numbers are known. Find the numbers.',
        f'a + b = 2A, ab = G<sup>2</sup> ⇒ a, b are the roots of x<sup>2</sup> − 2Ax + G<sup>2</sup> = 0<br>a, b = A ± {sq("A<sup>2</sup> − G<sup>2</sup>")}',
        ex('The A.M. and G.M. of x and y are 13 and 12. Find x and y. (Book Ex 15)',
           [f'x + y = 26, xy = 144',
            f'{sq("13<sup>2</sup> − 12<sup>2</sup>")} = {sq(A * A - Gm * Gm)} = {g(root)}',
            f'x, y = 13 ± {g(root)} = {g(near(A + root, 18))} and {g(near(A - root, 8))}'],
           '18 and 8'),
        note='Case study 35: A = 25, G = 20 ⇒ 25 ± 15 = 40 and 10.'))

    # ---------------- Infinite G.P. and recurring decimals ----------------
    rr = Fr(-8, 10)
    Sinf = Fr(10) / (1 - rr)
    C.append(card('c6-sinf', T8,
        'Sum to infinity of a G.P., and when does it exist?',
        f'S<sub>∞</sub> = {fr("a", "1 − r")} &nbsp;only when <b>|r| &lt; 1</b> (−1 &lt; r &lt; 1); if |r| ≥ 1 there is no sum.',
        ex('Find the sum to infinity of 10, −8, 6.4, … (Book Ex 17)',
           [f'r = −8/10 = {neg(rr)}; |r| &lt; 1, so the sum exists',
            f'S<sub>∞</sub> = {fr(10, "1 + 4/5")} = {fr(10, "9/5")} = {fq(Sinf)} ≈ {g(near(float(Sinf), 50 / 9), 3)}'],
           fq(Sinf)),
        note='The book’s summary prints |r| ≤ 1: a misprint, it must be strictly |r| &lt; 1.',
        trap='1 + 3/2 + 9/4 + … has r = 3/2 &gt; 1: no sum (the formula’s "−2" is wrong).'))
    av, bv, rv = 2.0, 3.0, 0.4
    tail = sum((av if k % 2 == 0 else bv) * rv ** k for k in range(200))
    assert abs(tail - (av + bv * rv) / (1 - rv * rv)) < 1e-12
    C.append(card('c6-sinf-ab', T8,
        'Sum to infinity of a + br + ar<sup>2</sup> + br<sup>3</sup> + ar<sup>4</sup> + … (|r| &lt; 1)?',
        f'{fr("a + br", "1 − r<sup>2</sup>")} &nbsp;(split into two G.P.s, each with ratio r<sup>2</sup>)',
        ex('Find the sum to infinity of a, br, ar<sup>2</sup>, br<sup>3</sup>, ar<sup>4</sup>, br<sup>5</sup>, …, where |r| &lt; 1. (Book Ex 17)',
           ['Split: a(1 + r<sup>2</sup> + r<sup>4</sup> + …) + br(1 + r<sup>2</sup> + r<sup>4</sup> + …)',
            f'Each bracket is a G.P. with ratio r<sup>2</sup>: sum {fr(1, "1 − r<sup>2</sup>")}',
            f'= {fr("a", "1 − r<sup>2</sup>")} + {fr("br", "1 − r<sup>2</sup>")}'],
           f'{fr("a + br", "1 − r<sup>2</sup>")}'),
        note=f'Check with a = 2, b = 3, r = 0.4: (2 + 1.2)/(1 − 0.16) = {g((av + bv * rv) / (1 - rv * rv), 4)}.'))
    v34 = Fr(3, 10) + Fr(4, 100) / (1 - Fr(1, 10))
    v473 = Fr(4, 10) + Fr(73, 1000) / (1 - Fr(1, 100))
    assert abs(float(v34) - 0.344444444444) < 1e-9 and abs(float(v473) - 0.4737373737) < 1e-9
    C.append(card('c6-rec', T8,
        'How do you write a recurring decimal such as 0.3' + ol(4) + ' as a fraction using a G.P.?',
        'Keep the non-repeating part outside. The repeating block is an infinite G.P. with r = 10<sup>−(length of the block)</sup>; add its S<sub>∞</sub>.',
        ex('Express 0.3' + ol(4) + ' (= 0.3444…) as a rational number. (Book Ex 18)',
           [f'0.3444… = {fr(3, 10)} + {fr(4, 100)} + {fr(4, 1000)} + …',
            f'= {fr(3, 10)} + {fr("4/100", "1 − 1/10")} = {fr(3, 10)} + {fq(v34 - Fr(3, 10))}',
            f'= {fq(v34)}'],
           fq(v34)),
        note=f'CYP 6.2 Q6: 0.4{ol(73)} = 4/10 + (73/1000)/(1 − 1/100) = {v473.numerator}/{v473.denominator}.',
        trap='Do not put the non-repeating digit 3 into the G.P.'))
    assert v34 == Fr(31, 90) and v473 == Fr(469, 990)

    # ---------------- Applications ----------------
    val = 56200 * 0.8 ** 3
    C.append(card('c6-growth', T9,
        'Value after n years: growth at R% a year, and depreciation at R% a year (diminishing value)?',
        f'Growth: P(1 + {fr("R", 100)})<sup>n</sup> &nbsp;·&nbsp; Depreciation: P(1 − {fr("R", 100)})<sup>n</sup> &nbsp;(a G.P. with r = 1 ± R/100)',
        ex('A machine costs ₹56,200 and depreciates at 20% a year. Find its value at the end of 3 years. (Book Ex 12)',
           ['r = 1 − 0.20 = 0.8',
            f'Value = 56,200 × (0.8)<sup>3</sup> = 56,200 × {g(0.8 ** 3)}',
            f'= {rs(near(val, 28774.40))}'],
           rs(val)),
        note='"After n years" or "at the end of n years" means n multiplications: P·r<sup>n</sup>.'))
    ins = 10000 * 2.5 ** 4
    p4, p5 = 114 * 1.1 ** 4, 114 * 1.1 ** 5
    C.append(card('c6-nth', T9,
        'A G.P. word problem asks for the n<sup>th</sup> generation (or day n). Which power of r?',
        'The first generation is a, so the n<sup>th</sup> is a<sub>n</sub> = ar<sup>n − 1</sup>. ("After n years" from a start value P is P·r<sup>n</sup>.)',
        ex('Each generation of an insect is 2.5 times the previous one. Generation 1 has 10,000. How many are in generation 5? (Book Ex 10)',
           ['a = 10,000, r = 2.5, n = 5',
            f't<sub>5</sub> = 10,000 × (2.5)<sup>4</sup> = 10,000 × {g(2.5 ** 4)}',
            f'= {num(near(ins, 390625), 0)}'],
           num(ins, 0)),
        trap=f'Book Ex 11 reads "population in 5 years" as 114 × (1.1)<sup>4</sup> = {num(near(p4, 166.91))} million; strictly, after 5 years it is 114 × (1.1)<sup>5</sup> ≈ {num(near(p5, 183.60))} million. State your reading.'))
    hv = 5000 * 1.03 ** 10
    C.append(card('c6-half', T9,
        'Compound growth at R% a year, compounded half-yearly for n years?',
        f'P(1 + {fr("R", 200)})<sup>2n</sup> &nbsp;(half the rate, twice the periods)',
        ex('₹5,000 is invested at 6% a year compounded half-yearly. Which expression gives its value after 5 years? (MCQ 12)',
           ['Rate per half-year = 6/2 = 3%; number of half-years = 2 × 5 = 10',
            f'Value = 5000(1.03)<sup>10</sup> ≈ {rs(hv)}'],
           '5000(1.03)<sup>10</sup> (option d)'),
        trap='Change BOTH the rate and the number of periods.'))
    bac = 2 ** (180 // 20)
    C.append(card('c6-double', T9,
        'A quantity doubles every t minutes. How much is there after a given time?',
        f'P × 2<sup>(time ÷ t)</sup> &nbsp;(a G.P. with r = 2; the number of doublings = time ÷ t)',
        ex('Bacteria double every 20 minutes and none die. There is 1 million now. How many after 3 hours? (Book Q25)',
           [f'3 hours = 180 minutes ⇒ 180 ÷ 20 = {180 // 20} doublings',
            f'1 × 2<sup>{180 // 20}</sup> = {near(bac, 512)} million'],
           f'{bac} million')))
    tot = 21000 / (1 - 0.7)
    C.append(card('c6-mult', T9,
        'Multiplier effect: each receiver re-spends a fraction p of what they get, for ever. Total spending?',
        f'Total = {fr("first spend", "1 − p")} &nbsp;(an infinite G.P. with r = p)',
        ex('An extra ₹30,000 of income: 70% is spent on consumer goods, the producers spend 70% of what they receive, and so on. Total spent on consumer goods? (Book Q30)',
           [f'First spend = 70% of 30,000 = {rs(30000 * 0.7, 0)}; r = 0.7',
            f'Total = {fr("21000", "1 − 0.7")} = {rs(near(tot, 70000), 0)}'],
           rs(tot, 0)),
        trap='The first term is the first SPEND (₹21,000), not the income ₹30,000.'))
    g6 = 500 * (2 ** 6 - 1)
    m6 = 500 * 2 ** 5
    ap6 = 6 / 2 * (2 * (m6 - 500) + 5 * (-500))
    C.append(card('c6-mix', T9,
        'A real-life change: when is it an A.P. and when a G.P.?',
        '<b>Fixed amount</b> added or taken away each time ⇒ A.P.<br><b>Fixed percentage</b> or "doubles / triples" each time ⇒ G.P.<br>Goes on "for ever" ⇒ infinite G.P.',
        ex('A man saves ₹500 in month 1 and doubles his saving each month for 6 months; from month 7 he saves ₹500 less than the month before. Find his savings for the year. (Book Ex 13)',
           [f'Months 1–6 (G.P., r = 2): S<sub>6</sub> = 500(2<sup>6</sup> − 1) = {rs(near(g6, 31500), 0)}; month 6 = 500 × 2<sup>5</sup> = {rs(m6, 0)}',
            f'Months 7–12 (A.P., a = {num(m6 - 500, 0)}, d = −500): S = {fr(6, 2)}[2({num(m6 - 500, 0)}) − 5(500)] = {rs(near(ap6, 85500), 0)}',
            f'Total = {num(g6, 0)} + {num(ap6, 0)} = {rs(near(g6 + ap6, 117000), 0)}'],
           rs(g6 + ap6, 0))))
    h0, rb = 90, Fr(1, 3)
    hit3 = h0 + 2 * h0 * rb + 2 * h0 * rb ** 2
    totb = h0 * (1 + rb) / (1 - rb)
    sup = 80 * (1 + Fr(3, 4)) / (1 - Fr(3, 4))
    C.append(card('c6-ball', T9,
        'A ball is dropped from height h and rebounds to a fraction r of each fall. Total distance before it rests?',
        f'Total = h + 2 × {fr("hr", "1 − r")} = h × {fr("1 + r", "1 − r")} &nbsp;(every rebound is travelled up and down)',
        ex('A ball dropped from 90 ft rebounds 1/3 of its height each time. Find the distance when it hits the ground the 3<sup>rd</sup> time, and the total distance. (Book Ex 22)',
           [f'3<sup>rd</sup> hit: 90 + 2(30) + 2(10) = {g(near(float(hit3), 170))} ft',
            f'Total: 90 + 2 × {fr(30, "1 − 1/3")} = 90 + {g(float(2 * 30 / (1 - rb)))} = {g(near(float(totb), 180))} ft'],
           f'{hit3} ft; {totb} ft'),
        fig=F(2, 'travelled twice'),
        note=f'Case study 34: 80 m with r = 3/4 ⇒ 80 × {fr("7/4", "1/4")} = {g(near(float(sup), 560))} m.',
        trap='The first drop is travelled once; every rebound twice.'))
    sq_tot = 64 / (1 - 0.5)
    arc6, arcT = 25 * 0.9 ** 5, 25 / (1 - 0.9)
    C.append(card('c6-figs', T9,
        'Nested figures (mid-points joined again and again) or a pendulum: how do you add up "all" of them?',
        f'List the first two or three values, find r, then S<sub>∞</sub> = {fr("a", "1 − r")}.',
        ex('Squares are formed by joining mid-points again and again, starting with side 8 cm. Find the sum of the areas of all the squares. (Book Ex 21)',
           ['Sides 8, 4√2, 4, … ⇒ areas 64, 32, 16, … (r = 1/2)',
            f'S<sub>∞</sub> = {fr(64, "1 − 1/2")} = {g(near(sq_tot, 128))} cm<sup>2</sup>'],
           f'{g(sq_tot)} cm<sup>2</sup>'),
        fig=F(4, 'half the area'),
        note=f'Pendulum 25 cm, each swing 90% of the last (Book Ex 20): 6<sup>th</sup> arc = 25(0.9)<sup>5</sup> = {g(near(arc6, 14.76), 2)} cm; total = 25/(1 − 0.9) = {g(near(arcT, 250))} cm.'))

    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" and "Traps" boxes ----------------
    trap, work = h.trap, h.work
    rw = Fr(3, 6)
    C.append(trap('t06-ratio', T3,
        work('Find the 5<sup>th</sup> term of 3, 6, 12, 24, …', [f'r = {fr("a<sub>1</sub>", "a<sub>2</sub>")} = 3/6 = {rw}',
                                                          f'a<sub>5</sub> = 3 × ({rw})<sup>4</sup> = {fq(3 * rw ** 4)}']),
        'The ratio is a<sub>2</sub>/a<sub>1</sub> (a term divided by the one BEFORE it), not a<sub>1</sub>/a<sub>2</sub>.',
        f'r = 6/3 = 2 ⇒ a<sub>5</sub> = 3 × 2<sup>4</sup> = <b>{near(3 * 2 ** 4, 48)}</b> (MCQ 3)'))
    dw = Fr(24 - 3, 6)
    C.append(trap('t06-means', T2,
        work('Insert 6 arithmetic means between 3 and 24.', [f'd = {fr("24 − 3", 6)} = {g(float(dw))}',
                                                          'Means: ' + ', '.join(g(float(3 + k * dw)) for k in range(1, 7))]),
        '6 means between 3 and 24 make 8 terms, so there are 7 equal steps: d = (b − a)/(n + 1). (The last "mean" came out as 24 itself.)',
        f'd = {fr("24 − 3", "6 + 1")} = {g(d1)} ⇒ <b>{", ".join(g(x) for x in ams)}</b> (Book Ex 1)'))
    rw3 = 256 ** (1 / 3)
    C.append(trap('t06-gms', T6,
        work('Insert 3 geometric means between 1 and 256.', ['1 × r<sup>3</sup> = 256',
                                                          f'r = ∛256 ≈ {g(rw3, 2)}',
                                                          f'Means ≈ {g(rw3, 2)}, {g(rw3 ** 2, 2)}, {g(rw3 ** 3, 2)}']),
        '3 means between 1 and 256 give 5 terms, so 256 is the 5<sup>th</sup> term: r<sup>4</sup> = 256. (The last "mean" came out as 256 itself.)',
        f'r<sup>4</sup> = 256 ⇒ r = ±{g(r4)} ⇒ <b>4, 16, 64</b> (or −4, 16, −64) (Book Ex 14)'))
    S3w = 4 * (11 ** 3 - 1) // (11 - 1)
    C.append(trap('t06-444', T5,
        work('Find the sum of the first 3 terms of 4 + 44 + 444 + …, using a formula.', ['r = 44/4 = 11',
                                                          f'S<sub>3</sub> = {fr("4(11<sup>3</sup> − 1)", "11 − 1")} = {S3w}']),
        f'4, 44, 444 is not a G.P.: 44/4 = 11 but 444/44 ≈ {g(444 / 44, 2)}. Convert it first (divide by 4, write 9, 99, 999 as 10<sup>k</sup> − 1).',
        f'S<sub>n</sub> = {fr(40, 81)}(10<sup>n</sup> − 1) − {fr("4n", 9)} ⇒ S<sub>3</sub> = {fr(40, 81)} × 999 − {fr(12, 9)} = <b>{g(near(float(S4(3)), 492))}</b> (= 4 + 44 + 444)'))
    rbad = Fr(3, 2)
    C.append(trap('t06-sinf', T8,
        work('Find the sum to infinity of 1 + 3/2 + 9/4 + 27/8 + …', [f'a = 1, r = {rbad}',
                                                          f'S<sub>∞</sub> = {fr(1, "1 − 3/2")} = {fr(1, "−1/2")} = {neg(1 / (1 - rbad))}']),
        'S<sub>∞</sub> = a/(1 − r) works only when |r| &lt; 1. Here r = 3/2 &gt; 1: the terms grow, so a sum of positive terms cannot be negative.',
        f'r = 3/2, |r| ≥ 1 ⇒ the terms keep growing ⇒ <b>the sum to infinity does not exist</b> (Assertion–Reason Q38)'))
    wr = Fr(34, 99)
    C.append(trap('t06-rec', T8,
        work('Express 0.3' + ol(4) + ' (= 0.3444…) as a fraction.', ['The repeating part is 34, so 0.3444… = 0.34 + 0.0034 + …',
                                                          f'= {fr("34/100", "1 − 1/100")} = {fq(wr)}']),
        f'Only the 4 repeats; the 3 is the non-repeating part and must stay outside the G.P. ({fq(wr)} = 0.3434…, a different number.)',
        f'0.3444… = {fr(3, 10)} + {fr("4/100", "1 − 1/10")} = {fr(3, 10)} + {fq(v34 - Fr(3, 10))} = <b>{fq(v34)}</b> (Book Ex 18)'))
    vw = 56200 * 0.8 ** 2
    C.append(trap('t06-after', T9,
        work('A machine costs ₹56,200 and depreciates at 20% a year. Find its value at the end of 3 years.', ['r = 0.8; the value after n years is ar<sup>n − 1</sup>',
                                                          f'= 56,200 × (0.8)<sup>2</sup> = {rs(vw)}']),
        '"At the end of 3 years" means 3 depreciations: P·r<sup>3</sup>. ar<sup>n − 1</sup> is for the n<sup>th</sup> term when P itself is the 1<sup>st</sup> term.',
        f'Value = 56,200 × (0.8)<sup>3</sup> = 56,200 × {g(0.8 ** 3)} = <b>{rs(near(val, 28774.40))}</b> (Book Ex 12)'))
    return C
