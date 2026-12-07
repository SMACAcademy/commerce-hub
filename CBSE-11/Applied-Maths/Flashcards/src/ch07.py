"""Ch 7 Calculus: formula flashcards. Every limit is checked numerically (h.lim: f near the point) and every derivative
against a central difference (h.dif); counts and values are computed here. Sample questions are the verified Notes examples
(Study-Guides/src/frag/ch07_detail.html); figures are the Notes' own figures (h.fig)."""
CH = 7
TITLE = 'Calculus'
UNIT = 'III'
TOPICS = [
    ('Functions, domain and range', '7-1-2-domain-co-domain-and-range'),
    ('Types of functions and their graphs', '2-types-of-functions-their-graphs-7-1-3'),
    ('Operations and composition', '3-operations-on-functions-composite-functions-7-'),
    ('Limits: LHL, RHL and 0/0', '4-limit-of-a-function-7-2-1'),
    ('Standard limits', 'worked-examples-standard-formula-x-a-x-a'),
    ('Continuity', '5-continuity-of-a-function-7-2-2'),
    ('Derivative and first principle', '7-3-2-derivative-by-first-principle-definition'),
    ('Standard derivatives', '7-algebra-of-derivatives-7-4'),
    ('Rules: product, quotient, chain', '7-algebra-of-derivatives-7-4'),
    ('Applications', '8-applications-of-differentiation-business-real-'),
]


# Fill the gap: the piece of each formula that is hidden in the "Fill the gap" mode (the part students half-remember)
GAPS = {
    'c7-xn': 'n − 1',
    'c7-xmn': 'a<sup>m − n</sup>',
    'c7-first': 'f(x + h) − f(x)',
    'c7-droot': '2√x',
    'c7-dexp': 'a<sup>x</sup> log a',
    'c7-prod': 'u′v + uv′',
    'c7-quot': 'u′v − uv′',
    'c7-chain': 'g′(x)',
    'c7-count': '<sup>p</sup>',
}

def cards(h):
    fr, g, card, ex, fig, lim, dif = h.fr, h.g, h.card, h.ex, h.fig, h.lim, h.dif
    m = h.math
    F = lambda n, has: fig('ch07_detail', n, has)
    L = lambda a: f'lim<sub>x→{a}</sub>'
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8, T9, T10 = (t for t, _ in TOPICS)

    # ---------------- Functions, domain and range ----------------
    f4 = {x: x * x - 2 for x in (-1, -2, 0, 2)}
    C.append(card('c7-fn', T1,
        'What makes a relation a <b>function</b>? How can you test a graph?',
        'Every input has <b>exactly one</b> output (two inputs may share an output).<br><b>Vertical line test</b>: no vertical line cuts the graph more than once.',
        ex('f(x) = x<sup>2</sup> − 2 on the domain {−1, −2, 0, 2}. Write f as ordered pairs. Is it a function? (Book Ex 4)',
           [f'f(−1) = {f4[-1]}, f(−2) = {f4[-2]}, f(0) = {f4[0]}, f(2) = {f4[2]}'.replace('-', '−'),
            'f = {(−1, −1), (−2, 2), (0, −2), (2, 2)}',
            'Each input has one image; −2 and 2 share the image 2, which is allowed.'],
           'Yes, a function'),
        trap='A circle fails the vertical line test, so it is not the graph of a function.'))
    C.append(card('c7-count', T1,
        'Number of functions from A to B, where n(A) = p and n(B) = q?',
        'q<sup>p</sup> &nbsp;(each of the p inputs has q choices)',
        ex('n(A) = 3 and n(B) = 2. How many functions are there from A to B? (Book Ex 6)',
           ['Each of the 3 elements of A can go to any of the 2 elements of B',
            f'2 × 2 × 2 = 2<sup>3</sup> = {2 ** 3}'],
           f'{2 ** 3} functions'),
        trap='It is q<sup>p</sup> (outputs to the power of inputs), not p<sup>q</sup>.'))
    r = (25 - 0) ** 0.5
    C.append(card('c7-domain', T1,
        'Domain rules: which values of x must you leave out?',
        'Denominator ≠ 0 &nbsp;·&nbsp; inside √ ≥ 0 &nbsp;·&nbsp; inside log &gt; 0 &nbsp;·&nbsp; a polynomial has domain R',
        ex('Find the domain and range of f(x) = √(25 − x<sup>2</sup>). (Practice 12)',
           ['Need 25 − x<sup>2</sup> ≥ 0 ⇒ x<sup>2</sup> ≤ 25 ⇒ −5 ≤ x ≤ 5',
            f'Largest value at x = 0: √25 = {g(r)}; smallest at x = ±5: 0'],
           'Domain [−5, 5], range [0, 5]'),
        fig=F(0, 'domain x ≥ −4'),
        note='Range = all the outputs you actually get; it sits inside the co-domain.'))

    # ---------------- Types of functions and their graphs ----------------
    C.append(card('c7-sq', T2,
        'f(x) = x<sup>2</sup> and f(x) = x<sup>3</sup>: domain, range and shape?',
        'x<sup>2</sup>: domain R, range [0, ∞), U-shaped parabola, lowest point (0, 0).<br>x<sup>3</sup>: domain R, range R, S-shaped curve through O.',
        ex('Find the range of f(x) = x<sup>2</sup> + 1. Also find f(0) and f(−1). (Book Ex 2)',
           ['x<sup>2</sup> ≥ 0 for every x ⇒ x<sup>2</sup> + 1 ≥ 1',
            f'f(0) = 0 + 1 = {0 + 1}; f(−1) = (−1)<sup>2</sup> + 1 = {1 + 1}'],
           'Range [1, ∞); f(0) = 1, f(−1) = 2'),
        fig=F(5, 'parabola')))
    C.append(card('c7-recip', T2,
        'f(x) = 1/x and f(x) = √x: domain and range?',
        '1/x: domain R − {0}, range R − {0} (a hyperbola, never touches the axes).<br>√x: domain [0, ∞), range [0, ∞).',
        ex('Find the domain of f(x) = 1/(x − 3) and of g(x) = √(x − 3).',
           ['1/(x − 3): the denominator x − 3 ≠ 0 ⇒ x ≠ 3',
            '√(x − 3): need x − 3 ≥ 0 ⇒ x ≥ 3'],
           'f: R − {3}; g: [3, ∞)'),
        fig=F(7, 'hyperbola')))
    C.append(card('c7-explog', T2,
        'a<sup>x</sup> and log<sub>a</sub>x: domain, range and the point every graph passes through?',
        'a<sup>x</sup>: domain R, range (0, ∞), through (0, 1); increasing if a &gt; 1, decreasing if 0 &lt; a &lt; 1.<br>log<sub>a</sub>x: domain (0, ∞), range R, through (1, 0). They are inverses: y = log<sub>a</sub>x ⇔ x = a<sup>y</sup>.',
        ex('Find the domain of f(x) = log(x − 2). Does y = (1/2)<sup>x</sup> increase or decrease?',
           ['Inside the log must be positive: x − 2 &gt; 0 ⇒ x &gt; 2',
            'Base 1/2 lies between 0 and 1 ⇒ the graph falls'],
           'Domain (2, ∞); (1/2)<sup>x</sup> decreases'),
        fig=F(9, 'increasing'),
        note='Memory hook: EXP passes (0, 1), LOG passes (1, 0).'))
    fee = lambda w: 10 * abs(w - 5)
    C.append(card('c7-mod', T2,
        'Modulus function |x|: definition, domain, range and graph?',
        '|x| = x if x ≥ 0, −x if x &lt; 0. Domain R, range [0, ∞), V-shaped graph with its corner at O.',
        ex('A courier charges a fee f(w) = 10|w − 5| (₹) for a parcel of w kg. Find the fee for 5 kg, 7 kg and 3 kg. (Case study 23)',
           [f'f(5) = 10|0| = ₹{fee(5)}',
            f'f(7) = 10|2| = ₹{fee(7)}; f(3) = 10|−2| = ₹{fee(3)}',
            'The graph is a V with its corner at (5, 0).'],
           f'₹{fee(5)}, ₹{fee(7)}, ₹{fee(3)}'),
        fig=F(12, 'V-shape')))
    gi = {2.7: m.floor(2.7), -2.3: m.floor(-2.3), 5: m.floor(5)}
    C.append(card('c7-gif', T2,
        'Greatest integer function [x]: what is it, its range, and [−2.3]?',
        '[x] = the greatest integer ≤ x. Domain R, range Z (the integers); a staircase graph (● included, ○ left out).',
        ex('Find [2.7], [−2.3] and [5].',
           [f'[2.7]: the largest integer not above 2.7 is {gi[2.7]}',
            f'[−2.3]: integers not above −2.3 are −3, −4, …; the largest is {gi[-2.3]}'.replace('-3', '−3'),
            f'[5] = {gi[5]} (an integer stays as it is)'],
           '2, −3, 5'),
        fig=F(11, 'breaks at every integer'),
        trap='[−2.3] is −3, not −2: go DOWN to the next integer.'))
    C.append(card('c7-sgn', T2,
        'Signum function sgn x: its values, and what |x|/x equals?',
        'sgn x = −1 (x &lt; 0), 0 (x = 0), 1 (x &gt; 0). Domain R, range {−1, 0, 1}.<br>|x|/x = −1 for x &lt; 0 and 1 for x &gt; 0 (not defined at 0).',
        ex('Find sgn(−4), sgn(0), sgn(3) and the value of |x|/x at x = −5.',
           ['−4 &lt; 0 ⇒ −1; at 0 ⇒ 0; 3 &gt; 0 ⇒ 1',
            '|−5|/(−5) = 5/(−5) = −1'],
           '−1, 0, 1 and −1'),
        fig=F(13, 'sgn x')))

    # ---------------- Operations and composition ----------------
    C.append(card('c7-ops', T3,
        '(f ± g)(x), (fg)(x), (f/g)(x): formulas and domains?',
        '(f ± g)(x) = f(x) ± g(x) · (fg)(x) = f(x)·g(x) · (f/g)(x) = f(x)/g(x)<br>Domain = the common domain; for f/g also remove the x where g(x) = 0.',
        ex('f(x) = x + 1, g(x) = x − 2. Find f/g and its domain. (Book Ex 11)',
           [f'(f/g)(x) = {fr("x + 1", "x − 2")}',
            'The denominator is 0 at x = 2'],
           'Domain R − {2}')))
    fog = lambda x: (3 * x + 1) ** 2
    gof = lambda x: 3 * x * x + 1
    C.append(card('c7-comp', T3,
        'Composite functions: what are (fog)(x) and (gof)(x)? Are they equal?',
        '(fog)(x) = f(g(x)): put g inside f. (gof)(x) = g(f(x)). In general fog ≠ gof.',
        ex('f(x) = x<sup>2</sup>, g(x) = 3x + 1. Find fog and gof. Are they equal?',
           ['fog = f(3x + 1) = (3x + 1)<sup>2</sup>',
            'gof = g(x<sup>2</sup>) = 3x<sup>2</sup> + 1',
            f'At x = 1: fog = {fog(1)}, gof = {gof(1)}, so they differ'],
           'fog = (3x + 1)<sup>2</sup>, gof = 3x<sup>2</sup> + 1; not equal'),
        trap='Work from the inside out: in fog, g acts first.'))

    # ---------------- Limits: LHL, RHL and 0/0 ----------------
    pw17 = lambda x: x + 2 if x < 1 else 3 * x - 1
    C.append(card('c7-lim', T4,
        'When does lim<sub>x→a</sub> f(x) exist?',
        'When LHL = RHL (both finite): lim<sub>x→a<sup>−</sup></sub> f(x) = lim<sub>x→a<sup>+</sup></sub> f(x). The value f(a) itself does not matter.',
        ex('f(x) = x + 2 for x &lt; 1, and 3x − 1 for x ≥ 1. Does lim<sub>x→1</sub> f(x) exist? (Book Ex 17)',
           [f'LHL = lim<sub>x→1<sup>−</sup></sub> (x + 2) = {g(lim(pw17, 1, 3, -1))}',
            f'RHL = lim<sub>x→1<sup>+</sup></sub> (3x − 1) = {g(lim(pw17, 1, 2, 1))}',
            '3 ≠ 2'],
           'The limit does not exist'),
        fig=F(17, 'jump')))
    q00 = lambda x: (x * x - 1) / (x - 1)
    C.append(card('c7-00', T4,
        'You substitute and get 0/0. What next?',
        '0/0 is not an answer. <b>Factorise</b> and cancel (x − a), or <b>rationalise</b> (multiply by the conjugate), or use a <b>standard limit</b>.',
        ex(f'Evaluate {L(1)} {fr("x<sup>2</sup> − 1", "x − 1")}.',
           ['At x = 1: (1 − 1)/(1 − 1) = 0/0, so simplify',
            f'{fr("(x − 1)(x + 1)", "x − 1")} = x + 1 for x ≠ 1',
            f'{L(1)} (x + 1) = {g(lim(q00, 1, 2))}'],
           '2'),
        fig=F(16, 'hole at (1, 2)'),
        note='The graph is the line y = x + 1 with a hole at (1, 2): the limit is 2 even though f(1) is not defined.'))
    q15 = lambda x: ((3 + x) ** 0.5 - (5 - x) ** 0.5) / (x * x - 1)
    C.append(card('c7-rat', T4,
        'A limit with square roots gives 0/0. Which method?',
        '<b>Rationalise</b>: multiply top and bottom by the conjugate (√A + √B), so (√A − √B)(√A + √B) = A − B.',
        ex(f'Evaluate {L(1)} {fr("√(3 + x) − √(5 − x)", "x<sup>2</sup> − 1")}. (Practice 15)',
           ['Multiply by √(3 + x) + √(5 − x): the top becomes (3 + x) − (5 − x) = 2(x − 1)',
            f'= {L(1)} {fr("2(x − 1)", "(x − 1)(x + 1)(√(3 + x) + √(5 − x))")} = {fr("2", "2 × (2 + 2)")}',
            f'= {fr(1, 4)} = {g(lim(q15, 1, 0.25))}'],
           '1/4')))
    q16 = lambda x: (abs(x) / x)
    C.append(card('c7-modlim', T4,
        'Limits of |x|/x and [x]: how do you handle them?',
        'Split the function into its pieces and find <b>LHL and RHL separately</b>.<br>|x|/x at 0: LHL = −1, RHL = 1 ⇒ no limit. [x] at an integer n: LHL = n − 1, RHL = n ⇒ no limit.',
        ex(f'Find {L(0)} {fr("|x|", "x")}. (Book Ex 20)',
           ['For x &lt; 0, |x| = −x ⇒ |x|/x = −1 ⇒ LHL = ' + g(lim(q16, 0, -1, -1)).replace('-', '−'),
            'For x &gt; 0, |x| = x ⇒ |x|/x = 1 ⇒ RHL = ' + g(lim(q16, 0, 1, 1)),
            '−1 ≠ 1'],
           'Does not exist'),
        fig=F(18, '−1 on the left'),
        trap='lim<sub>x→2<sup>−</sup></sub> [x] = 1, not 2.'))

    # ---------------- Standard limits ----------------
    q15i = lambda x: (x ** 4 - 16) / (x - 2)
    C.append(card('c7-xn', T5,
        f'{L("a")} {fr("x<sup>n</sup> − a<sup>n</sup>", "x − a")} = ?',
        'n·a<sup>n − 1</sup>',
        ex(f'Evaluate {L(2)} {fr("x<sup>4</sup> − 16", "x − 2")}. (Book Ex 15)',
           [f'16 = 2<sup>4</sup>, so it is {fr("x<sup>4</sup> − 2<sup>4</sup>", "x − 2")}: n = 4, a = 2',
            f'= 4 × 2<sup>3</sup> = {g(lim(q15i, 2, 32))}'],
           '32'),
        trap='The power drops by one: x<sup>3</sup> − 8 at x = 2 gives 3 × 2<sup>2</sup> = 12.'))
    q3 = lambda x: (x ** 10 - 1024) / (x ** 5 - 32)
    C.append(card('c7-xmn', T5,
        f'{L("a")} {fr("x<sup>m</sup> − a<sup>m</sup>", "x<sup>n</sup> − a<sup>n</sup>")} = ?',
        f'Divide top and bottom by (x − a): {fr("m·a<sup>m − 1</sup>", "n·a<sup>n − 1</sup>")} = {fr("m", "n")} a<sup>m − n</sup>',
        ex(f'Evaluate {L(2)} {fr("x<sup>10</sup> − 1024", "x<sup>5</sup> − 32")}. (CYP 7.4 Q3)',
           ['1024 = 2<sup>10</sup>, 32 = 2<sup>5</sup>',
            f'= {fr("10 × 2<sup>9</sup>", "5 × 2<sup>4</sup>")} = {fr(10 * 2 ** 9, 5 * 2 ** 4)} = {g(lim(q3, 2, 64))}'],
           '64')))
    q27 = lambda x: (m.exp(5 * x) - 1) / x
    C.append(card('c7-ex', T5,
        f'{L(0)} {fr("e<sup>x</sup> − 1", "x")} = ? &nbsp;and&nbsp; {L(0)} {fr("e<sup>kx</sup> − 1", "x")} = ?',
        '1 &nbsp;and&nbsp; k',
        ex(f'Evaluate {L(0)} {fr("e<sup>5x</sup> − 1", "x")}. (Book Ex 27)',
           [f'= {L(0)} {fr("e<sup>5x</sup> − 1", "5x")} × 5',
            f'= 1 × 5 = {g(lim(q27, 0, 5))}'],
           '5'),
        note='Make the bottom match the power of e, then the standard limit gives 1.'))
    c, d = 3.0, 7.0
    q28 = lambda x: (c ** x - 1) / (d ** x - 1)
    C.append(card('c7-ax', T5,
        f'{L(0)} {fr("a<sup>x</sup> − 1", "x")} = ?',
        'log a &nbsp;(natural log)',
        ex(f'Evaluate {L(0)} {fr("c<sup>x</sup> − 1", "d<sup>x</sup> − 1")}. (Book Ex 28)',
           ['Divide the top and the bottom by x',
            f'= {fr(L(0) + " (c<sup>x</sup> − 1)/x", L(0) + " (d<sup>x</sup> − 1)/x")} = {fr("log c", "log d")}'],
           'log c / log d'),
        note=f'Check with c = 3, d = 7: the limit is log 3/log 7 = {g(lim(q28, 0, m.log(3) / m.log(7)), 4)}.'))
    q4 = lambda x: (m.log(3 + x) - m.log(3 - x)) / x
    C.append(card('c7-log', T5,
        f'{L(0)} {fr("log(1 + x)", "x")} = ? &nbsp;and&nbsp; {L(0)} (1 + x)<sup>1/x</sup> = ?',
        '1 &nbsp;and&nbsp; e',
        ex(f'Evaluate {L(0)} {fr("log(3 + x) − log(3 − x)", "x")}. (CYP 7.4 Q4)',
           ['log(3 + x) = log 3 + log(1 + x/3) and log(3 − x) = log 3 + log(1 − x/3)',
            f'Top = log(1 + x/3) − log(1 − x/3); each part divided by x tends to {fr(1, 3)}',
            f'= {fr(1, 3)} + {fr(1, 3)} = {fr(2, 3)} ≈ {g(lim(q4, 0, 2 / 3), 4)}'],
           '2/3')))

    # ---------------- Continuity ----------------
    pw32 = lambda x: x + 2 if x < 1 else (3 if x == 1 else 2 * x + 1)
    C.append(card('c7-cont', T6,
        'f is continuous at x = a when …?',
        'LHL = RHL = f(a): f(a) is defined, the limit exists, and the limit equals f(a).',
        ex('f(x) = x + 2 (x &lt; 1), 3 (x = 1), 2x + 1 (x &gt; 1). Is f continuous at x = 1? (Book Ex 32)',
           [f'LHL = 1 + 2 = {g(lim(pw32, 1, 3, -1))}; RHL = 2(1) + 1 = {g(lim(pw32, 1, 3, 1))}; f(1) = 3',
            'LHL = RHL = f(1)'],
           'Yes, continuous at x = 1'),
        note='Continuous everywhere: constants, polynomials, |x|, e<sup>x</sup>. [x] breaks at every integer.',
        trap='Write LHL, RHL and f(a) on separate lines: each one earns a mark.'))
    k35 = 3 - 1
    C.append(card('c7-k', T6,
        'Find k so that a piecewise function is continuous at the join: method?',
        'Set LHL = RHL (= f(a)) and solve for k. Use the piece with "=" for f(a).',
        ex('f(x) = x<sup>2</sup> + k (x ≤ 1), 2x + 1 (x &gt; 1) is continuous at x = 1. Find k. (Book Ex 35)',
           ['LHL = f(1) = 1 + k; RHL = 2(1) + 1 = 3',
            f'1 + k = 3 ⇒ k = {k35}'],
           f'k = {k35}')))
    q18 = lambda x: (x * x - x - 6) / (x - 3)
    C.append(card('c7-hole', T6,
        'A function is 0/0 at a point but is given a value there. How do you check continuity?',
        'Simplify to find the limit, then compare it with the given f(a): equal ⇒ continuous; different (or f(a) missing) ⇒ discontinuous.',
        ex('f(x) = (x<sup>2</sup> − x − 6)/(x − 3) for x ≠ 3, and f(3) = 5. Show that f is continuous at 3. (Practice 18)',
           ['x<sup>2</sup> − x − 6 = (x − 3)(x + 2)',
            f'{L(3)} (x + 2) = {g(lim(q18, 3, 5))} = f(3)'],
           'Continuous at x = 3'),
        note='(x<sup>2</sup> − 4)/(x − 2) at 2 has limit 4 but no f(2), so it is discontinuous until f(2) = 4 is defined.'))

    # ---------------- Derivative and first principle ----------------
    C.append(card('c7-first', T7,
        'Derivative by first principle: f′(x) = ?',
        f'f′(x) = {L("") .replace("x→", "h→0")} {fr("f(x + h) − f(x)", "h")}',
        ex('Differentiate y = 2x<sup>2</sup> + 3x by first principle. (Book Ex 40)',
           ['f(x + h) = 2x<sup>2</sup> + 4xh + 2h<sup>2</sup> + 3x + 3h',
            'f(x + h) − f(x) = 4xh + 2h<sup>2</sup> + 3h',
            f'f′(x) = lim<sub>h→0</sub> (4x + 2h + 3) = 4x + 3'],
           '4x + 3' if dif(lambda x: 2 * x * x + 3 * x, lambda x: 4 * x + 3) else ''),
        fig=F(21, 'secant becomes the tangent'),
        trap='Keep "lim<sub>h→0</sub>" in every line until h is put equal to 0.'))
    C.append(card('c7-rate', T7,
        'What does the derivative mean?',
        'The <b>instantaneous rate of change</b> of y with x = the <b>slope of the tangent</b>. For motion, velocity v = ds/dt.',
        ex('f(x) = x<sup>2</sup>. Find the slope of its tangent at x = 3.',
           ['f′(x) = lim<sub>h→0</sub> [(x + h)<sup>2</sup> − x<sup>2</sup>]/h = lim<sub>h→0</sub> (2x + h) = 2x',
            f'At x = 3: 2 × 3 = {2 * 3}'],
           '6' if dif(lambda x: x * x, lambda x: 2 * x) else ''),
        fig=F(20, 'constant slope 22'),
        note='The picture: s = 22t covers equal distances in equal times, so the velocity is 22 m/s at every instant.'))

    # ---------------- Standard derivatives ----------------
    dif(lambda x: x ** 7, lambda x: 7 * x ** 6); dif(lambda x: x ** -4, lambda x: -4 * x ** -5)
    C.append(card('c7-dxn', T8,
        'd/dx(x<sup>n</sup>), d/dx(c) and d/dx(k·x<sup>n</sup>) = ?',
        'n·x<sup>n − 1</sup> &nbsp;·&nbsp; 0 &nbsp;·&nbsp; k·n·x<sup>n − 1</sup>',
        ex('Differentiate (i) x<sup>7</sup> (ii) √x (iii) x<sup>−4</sup>. (Book Ex 41)',
           ['(i) 7x<sup>6</sup>',
            '(ii) √x = x<sup>1/2</sup> ⇒ ½x<sup>−1/2</sup> = 1/(2√x)',
            '(iii) −4x<sup>−5</sup> = −4/x<sup>5</sup>'],
           '7x<sup>6</sup>, 1/(2√x), −4/x<sup>5</sup>'),
        trap='Rewrite roots and fractions as powers first: 1/√x = x<sup>−1/2</sup>, 5/x<sup>2</sup> = 5x<sup>−2</sup>.'))
    f21 = lambda x: x ** 4 / 4 - 2 * x ** 0.5 + 5 / x ** 2
    dif(f21, lambda x: x ** 3 - 1 / x ** 0.5 - 10 / x ** 3)
    C.append(card('c7-droot', T8,
        'd/dx(√x) and d/dx(1/x) = ?',
        f'{fr(1, "2√x")} &nbsp;and&nbsp; −{fr(1, "x<sup>2</sup>")}',
        ex('Differentiate x<sup>4</sup>/4 − 2√x + 5/x<sup>2</sup>. (Practice 21)',
           ['x<sup>4</sup>/4 → x<sup>3</sup>',
            '−2√x → −2 × 1/(2√x) = −1/√x',
            '5x<sup>−2</sup> → −10x<sup>−3</sup> = −10/x<sup>3</sup>'],
           'x<sup>3</sup> − 1/√x − 10/x<sup>3</sup>')))
    dif(lambda x: 5 ** x + m.log(x), lambda x: 5 ** x * m.log(5) + 1 / x)
    C.append(card('c7-dexp', T8,
        'd/dx of e<sup>x</sup>, a<sup>x</sup>, log x and log<sub>a</sub>x?',
        'e<sup>x</sup> → e<sup>x</sup> &nbsp;·&nbsp; a<sup>x</sup> → a<sup>x</sup> log a &nbsp;·&nbsp; log x → 1/x &nbsp;·&nbsp; log<sub>a</sub>x → 1/(x log a)',
        ex('Differentiate 5<sup>x</sup> + log x. (Book Ex 47)',
           ['5<sup>x</sup> → 5<sup>x</sup> log 5', 'log x → 1/x'],
           '5<sup>x</sup> log 5 + 1/x'),
        trap='a<sup>x</sup> → a<sup>x</sup> log a, NOT x·a<sup>x − 1</sup>. And d/dx(log 5) = 0: it is a constant.'))

    # ---------------- Rules: product, quotient, chain ----------------
    f58 = lambda x: (x * x + 1) * (x ** 3 - 2 * x + 5)
    dif(f58, lambda x: 5 * x ** 4 - 3 * x * x + 10 * x - 2)
    C.append(card('c7-prod', T9,
        'Product rule: (uv)′ = ?',
        'u′v + uv′ &nbsp;("first × d(second) + second × d(first)")',
        ex('Differentiate (x<sup>2</sup> + 1)(x<sup>3</sup> − 2x + 5) by the product rule. (CYP 7.5 Q1)',
           ['u = x<sup>2</sup> + 1, u′ = 2x; v = x<sup>3</sup> − 2x + 5, v′ = 3x<sup>2</sup> − 2',
            'u′v + uv′ = 2x(x<sup>3</sup> − 2x + 5) + (x<sup>2</sup> + 1)(3x<sup>2</sup> − 2)',
            '= 2x<sup>4</sup> − 4x<sup>2</sup> + 10x + 3x<sup>4</sup> + x<sup>2</sup> − 2'],
           '5x<sup>4</sup> − 3x<sup>2</sup> + 10x − 2 (the book key drops the 5)'),
        trap='(uv)′ is NOT u′v′.'))
    f59 = lambda x: (x * x - x + 1) / (x * x + x + 1)
    dif(f59, lambda x: (2 * x * x - 2) / (x * x + x + 1) ** 2)
    C.append(card('c7-quot', T9,
        'Quotient rule: (u/v)′ = ?',
        f'{fr("u′v − uv′", "v<sup>2</sup>")} &nbsp;("low d-high minus high d-low, over low squared")',
        ex('Find dy/dx if y = (x<sup>2</sup> − x + 1)/(x<sup>2</sup> + x + 1). (CYP 7.5 Q2)',
           ['Top: (2x − 1)(x<sup>2</sup> + x + 1) − (x<sup>2</sup> − x + 1)(2x + 1)',
            '= (2x<sup>3</sup> + x<sup>2</sup> + x − 1) − (2x<sup>3</sup> − x<sup>2</sup> + x + 1) = 2x<sup>2</sup> − 2'],
           f'{fr("2x<sup>2</sup> − 2", "(x<sup>2</sup> + x + 1)<sup>2</sup>")}'),
        trap='The order matters: u′v comes first, then subtract uv′.'))
    f55 = lambda x: (3 * x * x - 5 * x + 1) ** 7
    dif(f55, lambda x: 7 * (3 * x * x - 5 * x + 1) ** 6 * (6 * x - 5), xs=(0.3, 1.1, 1.9))
    C.append(card('c7-chain', T9,
        'Chain rule: dy/dx for y = f(u), u = g(x)? And d/dx [g(x)]<sup>n</sup>?',
        'dy/dx = (dy/du)·(du/dx) &nbsp;("outer′(inner) × inner′")<br>[g(x)]<sup>n</sup> → n[g(x)]<sup>n − 1</sup>·g′(x)',
        ex('Differentiate (3x<sup>2</sup> − 5x + 1)<sup>7</sup>. (Book Ex 45)',
           ['Outer: u<sup>7</sup> → 7u<sup>6</sup>; inner: u = 3x<sup>2</sup> − 5x + 1, u′ = 6x − 5',
            'dy/dx = 7(3x<sup>2</sup> − 5x + 1)<sup>6</sup> × (6x − 5)'],
           '7(3x<sup>2</sup> − 5x + 1)<sup>6</sup>(6x − 5)'),
        trap='Do not forget the inner derivative.'))
    dif(lambda x: m.log(x * x + 5 * x + 6), lambda x: (2 * x + 5) / (x * x + 5 * x + 6))
    dif(lambda x: (2 * x - 3) ** 0.5, lambda x: 1 / (2 * x - 3) ** 0.5, xs=(1.6, 2.1, 3.6))
    C.append(card('c7-chain2', T9,
        'd/dx of e<sup>g(x)</sup>, log g(x) and √g(x)?',
        'e<sup>g</sup> → e<sup>g</sup>·g′ &nbsp;·&nbsp; log g → g′/g &nbsp;·&nbsp; √g → g′/(2√g)',
        ex('Differentiate (i) log(x<sup>2</sup> + 5x + 6) (ii) √(2x − 3). (CYP 7.5, Book Ex 45)',
           ['(i) g = x<sup>2</sup> + 5x + 6, g′ = 2x + 5 ⇒ (2x + 5)/(x<sup>2</sup> + 5x + 6)',
            '(ii) g = 2x − 3, g′ = 2 ⇒ 2/(2√(2x − 3)) = 1/√(2x − 3)'],
           '(2x + 5)/(x<sup>2</sup> + 5x + 6) and 1/√(2x − 3)')))

    # ---------------- Applications ----------------
    Cx = lambda x: 0.5 * x * x + 10 * x + 500
    Rx = lambda x: 200 * x - x * x
    dif(Cx, lambda x: x + 10); dif(Rx, lambda x: 200 - 2 * x)
    C.append(card('c7-mc', T10,
        'Marginal cost and marginal revenue = ?',
        'MC = dC/dx (the extra cost of one more unit) &nbsp;·&nbsp; MR = dR/dx (the extra revenue)',
        ex('C(x) = 0.5x<sup>2</sup> + 10x + 500 and R(x) = 200x − x<sup>2</sup> (₹). Find MC and MR when x = 50.',
           [f'MC = x + 10 ⇒ at x = 50: ₹{50 + 10}',
            f'MR = 200 − 2x ⇒ at x = 50: ₹{200 - 2 * 50}',
            'MR &gt; MC ⇒ one more unit still adds to profit'],
           f'MC ₹{50 + 10}, MR ₹{200 - 2 * 50}')))
    Cw = lambda x: (3 * x + 2) ** 2
    dif(Cw, lambda x: 18 * x + 12)
    C.append(card('c7-rateapp', T10,
        'Rate of change of a quantity at a point: method?',
        'Differentiate (chain rule if needed), then put in the given value: rate at x = a is f′(a).',
        ex('A warehouse costs C = A<sup>2</sup>, where A = 3x + 2. Find C′(x) and the rate of change of cost at x = 10. (Case study 24)',
           ['C(x) = (3x + 2)<sup>2</sup>',
            'C′(x) = 2(3x + 2) × 3 = 18x + 12',
            f'C′(10) = 180 + 12 = {18 * 10 + 12}'],
           f'C′(x) = 18x + 12; C′(10) = {18 * 10 + 12}')))

    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    C.append(trap('t7-range', T1,
        work('Find the range of f : R → R, f(x) = x<sup>2</sup>.', ['x can be any real number.', 'So f(x) can be any real number.', 'Range = R']),
        'A square is never negative, so the outputs cannot be every real number. The range is not always the co-domain.',
        'x<sup>2</sup> ≥ 0 for every x, and every value ≥ 0 is reached (√y squared gives y).<br>Range = <b>[0, ∞)</b>; the co-domain R is bigger than the range.'))
    gi = m.floor(-2.3)
    C.append(trap('t7-gif', T2,
        work('Find [−2.3], where [x] is the greatest integer function.', ['Drop the decimal part: −2.3 → −2', '[−2.3] = −2']),
        '[x] is the greatest integer ≤ x. For a negative number, "dropping the decimal" goes up, not down.',
        f'On the number line −2.3 lies between −3 and −2; the greatest integer not more than −2.3 is the one on its left.<br>[−2.3] = <b>{gi}</b>'.replace('-', '−')))
    f_, g_ = (lambda x: x * x), (lambda x: x + 3)
    C.append(trap('t7-fog', T3,
        work('f(x) = x<sup>2</sup>, g(x) = x + 3. Find (fog)(1).', ['f(1) = 1', 'g(1) = 1 + 3 = 4', '(fog)(1) = 4']),
        'The working applied f first. fog means g first, then f: read it from the right.',
        f'(fog)(1) = f(g(1)) = f(4) = 4<sup>2</sup> = <b>{f_(g_(1))}</b>'))
    lq = lim(lambda x: (x * x - 4) / (x - 2), 2, 4)
    C.append(trap('t7-00', T4,
        work(f'Find {L(2)} {fr("x<sup>2</sup> − 4", "x − 2")}.', ['Put x = 2: (4 − 4)/(2 − 2) = 0/0', 'So the limit does not exist.']),
        '0/0 is an indeterminate form, not an answer. Simplify first; the limit does not care about the value at 2.',
        f'{fr("x<sup>2</sup> − 4", "x − 2")} = {fr("(x − 2)(x + 2)", "x − 2")} = x + 2 for x ≠ 2<br>{L(2)} (x + 2) = <b>{lq}</b>'))
    lp = lim(lambda x: (x ** 3 - 8) / (x - 2), 2, 12)
    C.append(trap('t7-power', T5,
        work(f'Find {L(2)} {fr("x<sup>3</sup> − 8", "x − 2")}.', ['Use (xⁿ − aⁿ)/(x − a) → n aⁿ', 'n = 3, a = 2: 3 × 2<sup>3</sup> = 24'.replace('ⁿ', '<sup>n</sup>')]).replace('xⁿ', 'x<sup>n</sup>').replace('aⁿ', 'a<sup>n</sup>'),
        'The formula is n a<sup>n−1</sup>: the power drops by one.',
        f'{L("a")} {fr("x<sup>n</sup> − a<sup>n</sup>", "x − a")} = n a<sup>n−1</sup><br>n = 3, a = 2 (8 = 2<sup>3</sup>): 3 × 2<sup>2</sup> = <b>{lp}</b>'))
    C.append(trap('t7-left', T4,
        work(f'Find lim<sub>x→2<sup>−</sup></sub> [x].', ['x is close to 2, so [x] = [2] = 2', 'Left-hand limit = 2']),
        'Just left of 2 (x = 1.9, 1.99, …) the greatest integer is 1, not 2.',
        f'For 1 ≤ x &lt; 2, [x] = 1 ⇒ LHL = <b>1</b>. From the right [x] = 2, so lim<sub>x→2</sub> [x] does not exist.'))
    dif(lambda x: x * x * m.exp(x), lambda x: m.exp(x) * x * (x + 2))
    C.append(trap('t7-product', T9,
        work('Differentiate y = x<sup>2</sup>e<sup>x</sup>.', ['d/dx(x<sup>2</sup>) = 2x, d/dx(e<sup>x</sup>) = e<sup>x</sup>', 'dy/dx = 2x · e<sup>x</sup>']),
        '(uv)′ ≠ u′v′. The product rule has two terms: u′v + uv′.',
        'u = x<sup>2</sup>, v = e<sup>x</sup>: dy/dx = 2x · e<sup>x</sup> + x<sup>2</sup> · e<sup>x</sup> = <b>xe<sup>x</sup>(x + 2)</b>'))
    dif(lambda x: x / (x + 1), lambda x: 1 / (x + 1) ** 2)
    C.append(trap('t7-quot', T9,
        work(f'Differentiate y = {fr("x", "x + 1")}.', [f'dy/dx = {fr("x · 1 − 1 · (x + 1)", "(x + 1)<sup>2</sup>")}', f'= {fr("−1", "(x + 1)<sup>2</sup>")}']),
        'The quotient rule is (u′v − uv′)/v<sup>2</sup>: the derivative of the top comes first.',
        f'u = x, v = x + 1: dy/dx = {fr("1 · (x + 1) − x · 1", "(x + 1)<sup>2</sup>")} = <b>{fr("1", "(x + 1)<sup>2</sup>")}</b>'))
    dif(lambda x: (3 * x + 2) ** 2, lambda x: 18 * x + 12)
    C.append(trap('t7-chain', T9,
        work('Differentiate y = (3x + 2)<sup>2</sup>.', ['Power rule: dy/dx = 2(3x + 2)', '= 6x + 4']),
        'The chain rule was missed: multiply by the derivative of the inside, d/dx(3x + 2) = 3.',
        'dy/dx = 2(3x + 2) × <b>3</b> = <b>18x + 12</b>'))
    dif(lambda x: 2 ** x, lambda x: 2 ** x * m.log(2))
    C.append(trap('t7-ax', T8,
        work('Differentiate y = 2<sup>x</sup>.', ['Power rule: bring the power down and reduce it by 1', 'dy/dx = x · 2<sup>x−1</sup>']),
        'The power rule is for x<sup>n</sup> (variable base, fixed power). In a<sup>x</sup> the variable is in the power.',
        'd/dx a<sup>x</sup> = a<sup>x</sup> log a ⇒ dy/dx = <b>2<sup>x</sup> log 2</b>'))
    return C
