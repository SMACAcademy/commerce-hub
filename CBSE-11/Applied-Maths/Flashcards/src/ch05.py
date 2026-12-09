"""Ch 5 Relations: rule flashcards. Every Cartesian product and relation in a sample question is built here
(itertools.product, set filters), every count is computed and tied with `near` to the figure the verified Notes
(Study-Guides/src/frag/ch05_detail.html) print. Figures are the Notes' own arrow diagrams (h.fig)."""
from fractions import Fraction
from itertools import product
import random

CH = 5
TITLE = 'Relations'
UNIT = 'II'
TOPICS = [
    ('Ordered pairs', '5-1-ordered-pair'),
    ('Cartesian product', '5-2-cartesian-product-of-two-sets'),
    ('Relations: domain, range, co-domain', '5-3-relations'),
    ('Number of relations', 'number-of-relations'),
    ('Types of relations', '5-4-types-of-relations'),
]


def _el(x):
    return str(x).replace('-', '−')


def S(xs):
    """a set of elements or pairs, sorted, written as the Notes write it"""
    xs = sorted(xs, key=lambda t: t if isinstance(t, tuple) else (t,))
    return '{' + ', '.join(('(' + ', '.join(_el(v) for v in x) + ')') if isinstance(x, tuple) else _el(x) for x in xs) + '}'


GAPS = {
    'c05-pair': 'unless a = b',
    'c05-n': 'A = ∅ or B = ∅',
    'c05-dom': 'Range ⊆ Co-domain',
    'c05-count': '<sup>pq</sup>',
    'c05-symtr': '(a, c) ∈ R',
}


def cards(h):
    card, ex, near = h.card, h.ex, h.near
    F = lambda n, has: h.fig('ch05_detail', n, has)
    C = []
    T1, T2, T3, T4, T5 = (t for t, _ in TOPICS)
    prod = lambda A, B: set(product(A, B))

    # ---------------- Ordered pairs ----------------
    xs = [x for x in range(-20, 21) if x * x - 4 * x == -4]
    ys = [y for y in range(-20, 21) if y * y - y == 6]
    assert xs == [2] and ys == [-2, 3]
    C.append(card('c05-pair', T1,
        'When are two ordered pairs (a, b) and (c, d) equal?',
        '(a, b) = (c, d) ⇔ <b>a = c and b = d</b>. Order matters: (a, b) ≠ (b, a) unless a = b.',
        ex('(x<sup>2</sup> − 4x, y<sup>2</sup> − y) = (−4, 6). Find x and y. (Ex 2)',
           ['Equate first entries: x<sup>2</sup> − 4x = −4 ⇒ x<sup>2</sup> − 4x + 4 = 0 ⇒ (x − 2)<sup>2</sup> = 0',
            f'x = {xs[0]}',
            'Equate second entries: y<sup>2</sup> − y − 6 = 0 ⇒ (y − 3)(y + 2) = 0',
            f'y = {ys[1]} or {_el(ys[0])}'],
           f'x = {xs[0]}; y = {ys[1]} or {_el(ys[0])}'),
        note='The ordered pair (a, b) is neither the interval (a, b) nor the set {a, b} (in a set {a, b} = {b, a}).',
        trap='Give every solution: y = 3 or −2.'))

    # ---------------- Cartesian product ----------------
    A4, B4 = [2, 3], [4, 5]
    AB4, BA4 = prod(A4, B4), prod(B4, A4)
    C.append(card('c05-cart', T2,
        'Cartesian product A × B: definition, and how do you list it without missing pairs?',
        'A × B = {(a, b) : a ∈ A, b ∈ B}: <b>every</b> element of A paired with every element of B.<br>'
        'Fix the first element and run through all of B, then move to the next element of A; check you get n(A) × n(B) pairs.',
        ex('A = {2, 3}, B = {4, 5}. Find A × B, B × A, n(A × B) and the number of subsets of A × B. (Ex 4)',
           [f'A × B = {S(AB4)}',
            f'B × A = {S(BA4)}',
            f'n(A × B) = 2 × 2 = {near(len(AB4), 4)}',
            f'Subsets of A × B = 2<sup>4</sup> = {near(2 ** len(AB4), 16)}'],
           f'n(A × B) = {len(AB4)}; {2 ** len(AB4)} subsets'),
        fig=F(1, 'as points')))

    A5, B5, C5 = 3, 4, 2
    C.append(card('c05-n', T2,
        'n(A × B), n(A × B × C), and when is A × B empty or infinite?',
        'n(A × B) = n(A) × n(B) = pq<br>n(A × B × C) = n(A) n(B) n(C) (ordered triplets (a, b, c))<br>'
        'A × B = ∅ ⇔ A = ∅ or B = ∅<br>A × B is infinite if A or B is infinite (both non-empty)',
        ex('n(A) = 3, n(B) = 4. Find n(A × B): (a) 7 (b) 10 (c) 12 (d) 14 (Book Q5)',
           [f'n(A × B) = n(A) × n(B) = 3 × 4 = {near(A5 * B5, 12)}'],
           f'(c) {A5 * B5}'),
        note=f'With a third set C of 2 elements, n(A × B × C) = 3 × 4 × 2 = {A5 * B5 * C5}.',
        fig=F(0, '6 arrows'),
        trap='Multiply, do not add: n(A × B) = pq, not p + q.'))

    BA = {('a', 1), ('a', 5), ('b', 1), ('b', 5)}
    firsts, seconds = {p for p, _ in BA}, {q for _, q in BA}
    assert prod(sorted(firsts), sorted(seconds)) == BA
    C.append(card('c05-order', T2,
        'Is A × B the same as B × A? Do they have the same number of elements?',
        'In general <b>A × B ≠ B × A</b> (equal only if A = B), but n(A × B) = n(B × A): they are <b>equivalent</b> sets.<br>'
        'Reading a product: in X × Y the first entries come from X, the second from Y.',
        ex('B × A = {(a, 1), (a, 5), (b, 1), (b, 5)}. Then (a) A = {1, 5}, B = {a, b} (b) A = {a, b}, B = {1, 5} (c) A = {a, b, 1, 5}, B = {a, b} (d) A = B = {a, b, 1, 5} (Book Q2)',
           ['The product is B × A, so the FIRST entries form B and the SECOND entries form A',
            f'First entries: {{{", ".join(sorted(firsts))}}} = B; second entries: {S(seconds)} = A'],
           '(a) A = {1, 5}, B = {a, b}'),
        trap='Read the order of the product: B × A, not A × B.'))

    given = {(-1, 1), (2, 3), (1, 0), (2, 1)}
    A6, B6 = {p for p, _ in given}, {q for _, q in given}
    rest = prod(A6, B6) - given
    C.append(card('c05-find', T2,
        'Some (or all) pairs of A × B are given. How do you find A, B and the missing pairs?',
        '<b>A = all first entries, B = all second entries</b> (each written once). Then n(A × B) = n(A) n(B); '
        'list A × B and remove the pairs already given.',
        ex('(−1, 1), (2, 3), (1, 0), (2, 1) are some elements of A × B. Find A, B and the remaining elements. (Ex 6)',
           [f'A = {S(A6)}, B = {S(B6)}',
            f'n(A × B) = 3 × 3 = {near(len(A6) * len(B6), 9)}; 4 are given, so {near(len(rest), 5)} remain'],
           S(rest))))

    A7, B7 = {1, 2, 3}, {2, 3, 4}
    both = prod(A7, B7) & prod(B7, A7)
    assert both == prod(A7 & B7, A7 & B7)
    C.append(card('c05-cap', T2,
        '(A × B) ∩ (B × A) = ?',
        '(A × B) ∩ (B × A) = (A ∩ B) × (A ∩ B)',
        ex('A = {1, 2, 3}, B = {2, 3, 4}. Find (A × B) ∩ (B × A). (Book Q4)',
           ['A pair lies in both products only if both its entries are in A and in B',
            f'A ∩ B = {S(A7 & B7)}',
            f'(A ∩ B) × (A ∩ B) = {S(both)}'],
           f'(d) {S(both)}')))

    # ---------------- Relations: domain, range, co-domain ----------------
    A9, B9 = {2, 5, 7}, {3, 8}
    Rs = {1: {(2, 3), (5, 8), (7, 3)}, 2: {(2, 3), (5, 3), (7, 8), (7, 7)},
          3: {(5, 8), (2, 8), (2, 3)}, 4: {(2, 3), (3, 8), (5, 8)}}
    ok = [k for k, R in Rs.items() if R <= prod(A9, B9)]
    assert ok == [1, 3]
    C.append(card('c05-rel', T3,
        'What is a relation from A to B? How do you test whether a set of pairs is one?',
        'A relation R from A to B is a <b>subset of A × B</b>; (a, b) ∈ R is written a R b (b is the image of a). '
        'A relation from A to A is a relation <b>on</b> A.<br>Test: every pair must have its first entry in A and its second in B.',
        ex('A = {2, 5, 7}, B = {3, 8}. Which are relations from A to B? R<sub>1</sub> = {(2, 3), (5, 8), (7, 3)}; '
           'R<sub>2</sub> = {(2, 3), (5, 3), (7, 8), (7, 7)}; R<sub>3</sub> = {(5, 8), (2, 8), (2, 3)}; R<sub>4</sub> = {(2, 3), (3, 8), (5, 8)} (Ex 9)',
           [f'A × B = {S(prod(A9, B9))}',
            'R<sub>1</sub>, R<sub>3</sub>: every pair is in A × B ✓',
            'R<sub>2</sub>: (7, 7) ∉ A × B since 7 ∉ B ✗',
            'R<sub>4</sub>: (3, 8) ∉ A × B since 3 ∉ A ✗ (the book\'s reason repeats "(7, 7)")'],
           'R<sub>1</sub> and R<sub>3</sub>'),
        note='∅ and A × B itself are also relations from A to B.'))

    A10 = range(1, 7)
    R10 = {(x, y) for x, y in product(A10, A10) if x > y}
    dom, rng = {x for x, _ in R10}, {y for _, y in R10}
    assert dom == {2, 3, 4, 5, 6} and rng == {1, 2, 3, 4, 5}
    C.append(card('c05-dom', T3,
        'Domain, range and co-domain of a relation R from A to B?',
        '<b>Domain</b> = set of first entries · <b>Range</b> = set of second entries (the images) · <b>Co-domain</b> = the whole of B<br>'
        'Range ⊆ Co-domain',
        ex('A = {1, 2, 3, 4, 5, 6}, R = {(x, y) : x &gt; y} on A. Find the number of pairs, the domain, range and co-domain. (Ex 7)',
           [f'Pairs with x &gt; y: {near(len(R10), 15)} (e.g. (2, 1), (3, 1), (3, 2), …, (6, 5))',
            f'Domain = {S(dom)} (1 is greater than nothing)',
            f'Range = {S(rng)} (6 is less than nothing, so it is never an image)',
            'Co-domain = A'],
           f'Domain {S(dom)}, range {S(rng)}, co-domain {S(A10)}'),
        fig=F(3, '15 arrows'),
        note='Memory: FIRSTS → Domain · SECONDS → Range · Co-domain = whole B.'))

    A11, B11 = {7, 8, 9}, {4, 5, 6, 7}
    R11 = {(x, y) for x, y in product(A11, B11) if y == x - 3}
    assert R11 == {(7, 4), (8, 5), (9, 6)}
    C.append(card('c05-forms', T3,
        'Three ways to represent a relation?',
        '<b>Roster</b>: list the ordered pairs · <b>Set-builder</b>: {(x, y) : rule} · <b>Arrow diagram</b>: two ovals, one arrow per pair.',
        ex('An arrow diagram from A = {7, 8, 9} to B = {4, 5, 6, 7} has arrows 7 → 4, 8 → 5, 9 → 6. Write R in set-builder and roster form; find its domain and range.',
           ['Each image is 3 less than its element',
            'Set-builder: {(x, y) : y = x − 3, x ∈ A, y ∈ B}',
            f'Roster: {S(R11)}',
            f'Domain = {S({x for x, _ in R11})}; range = {S({y for _, y in R11})}'],
           f'{S(R11)}; domain {S({x for x, _ in R11})}, range {S({y for _, y in R11})}'),
        fig=F(7, 'y = x − 3')))

    A12, B12 = {1, 2, 3, 6}, {2, 4, 8}
    R12 = {(x, y) for x, y in product(A12, B12) if (x - y) % 2}
    assert R12 == {(1, 2), (1, 4), (1, 8), (3, 2), (3, 4), (3, 8)}
    C.append(card('c05-rule', T3,
        'A relation is given by a rule. How do you write it in roster form?',
        'Go through A × B pair by pair (or element by element) and keep only the pairs that satisfy the rule. '
        'Count check: the result is a subset of A × B.',
        ex('A = {1, 2, 3, 6}, B = {2, 4, 8}. R = {(x, y) : x − y is odd, x ∈ A, y ∈ B}. Write R in roster form.',
           ['B has only even numbers, so x − y is odd only when x is odd',
            'x ∈ {1, 3}, and each pairs with all of B'],
           S(R12)),
        fig=F(6, '(1,2)'),
        trap='x<sup>2</sup> = y<sup>2</sup> on Z gives both (x, x) and (x, −x) (the book key lists only (x, −x)).'))

    A13 = range(1, 17)
    R13 = {(x, y) for x, y in product(A13, A13) if 4 * x - y == 0}
    assert R13 == {(1, 4), (2, 8), (3, 12), (4, 16)}
    C.append(card('c05-range', T3,
        'Range or co-domain: which is the whole second set, and which only the images actually used?',
        '<b>Co-domain</b> = the whole second set B. <b>Range</b> = only the images actually used. Range ⊆ co-domain; they are equal only when every element of B is used.',
        ex('A = {1, 2, …, 16}; R on A: R = {(x, y) : 4x − y = 0}. Find the domain, co-domain and range of R.',
           ['y = 4x must be at most 16 ⇒ x = 1, 2, 3, 4',
            f'R = {S(R13)}'],
           f'Domain {S({x for x, _ in R13})}; co-domain A; range {S({y for _, y in R13})}'),
        trap='R = {(1, 2), (2, 3)} on {1, 2, 3} has range {2, 3}, not {1, 2, 3}.'))

    # ---------------- Number of relations ----------------
    nA, nB = 2, 3
    C.append(card('c05-count', T4,
        'Number of relations from A to B, where n(A) = p and n(B) = q?',
        '<b>2<sup>pq</sup></b>: every subset of A × B (pq pairs) is a relation, including ∅ and A × B.',
        ex('A = {1, 2}, B = {3, 4, 5}. The number of relations from A to B is (a) 32 (b) 64 (c) 16 (d) 8 (Book Q1)',
           [f'n(A × B) = 2 × 3 = {nA * nB}',
            f'Relations = 2<sup>6</sup> = {near(2 ** (nA * nB), 64)}'],
           f'(b) {2 ** (nA * nB)}'),
        trap='It is 2<sup>pq</sup>, not pq (that is n(A × B)) and not 2<sup>p + q</sup>.'))
    C.append(card('c05-count-on', T4,
        'Number of relations on a set A with n elements (from A to itself)?',
        '2<sup>n × n</sup> = 2<sup>n<sup>2</sup></sup> &nbsp;(A × A has n<sup>2</sup> pairs)',
        ex('n(A) = 3. How many relations are there from A to itself? (Ex 8)',
           [f'n(A × A) = 3 × 3 = {3 * 3}',
            f'Relations = 2<sup>9</sup> = {near(2 ** 9, 512)}'],
           f'{2 ** 9}')))
    k = 4096
    nAB = k.bit_length() - 1
    assert 2 ** nAB == k
    C.append(card('c05-count-back', T4,
        'You know the number of relations from A to B. How do you get n(A × B)?',
        'Write the number as a power of 2: 2<sup>n(A × B)</sup> = number of relations.',
        ex('The number of relations from A to B is 4096 and n(A) = 3. Find n(A × B) and n(B). (Book Q5 check)',
           [f'4096 = 2<sup>{nAB}</sup> ⇒ n(A × B) = {near(nAB, 12)}',
            f'n(B) = {nAB} ÷ 3 = {nAB // 3}'],
           f'n(A × B) = {nAB}, n(B) = {nAB // 3}')))
    A14 = range(1, 5)
    R14 = {(a, b) for a, b in product(A14, A14) if (a - b) % 2 == 0}
    C.append(card('c05-pairs', T4,
        'How many pairs does a relation given by a rule contain: method?',
        'Split the set into groups that behave alike (odd / even, same remainder …), count the pairs inside each group, then add.',
        ex('R on A = {1, 2, 3, 4}: R = {(a, b) : a − b is even}. The number of elements in R is (a) 6 (b) 8 (c) 10 (d) 12 (Book Q3)',
           ['a − b is even ⇔ a and b have the same parity',
            'Odd {1, 3}: 2 × 2 = 4 pairs; even {2, 4}: 2 × 2 = 4 pairs',
            f'Total = {near(len(R14), 8)}'],
           f'(b) {len(R14)}')))

    # ---------------- Types of relations ----------------
    R15 = {(x, y) for x, y in product(range(1, 60), range(1, 60)) if Fraction(x, y) < 0}
    assert R15 == set()
    C.append(card('c05-empty', T5,
        'Empty (void) relation: definition and an example?',
        'No element of A is related to any element: <b>R = ∅</b> (∅ ⊂ A × A).',
        ex('A = N, R = {(x, y) : x/y &lt; 0}. What kind of relation is R?',
           ['x and y are natural numbers, so both are positive',
            'x/y is therefore always positive, never &lt; 0',
            'No pair satisfies the rule ⇒ R = ∅'],
           'R is the empty relation')))
    A16 = range(1, 7)
    R16 = {(a, b) for a, b in product(A16, A16) if float(a - b).is_integer()}
    assert R16 == prod(A16, A16)
    C.append(card('c05-univ', T5,
        'Universal relation: definition and an example?',
        'Every element of A is related to every element: <b>R = A × A</b>.',
        ex('R on A = {1, 2, 3, 4, 5, 6} is {(a, b) : a − b ∈ Z}. Is it universal? Find its domain and range.',
           ['a − b is always an integer',
            f'So every pair of A × A is in R: {near(len(R16), 36)} pairs ⇒ R = A × A'],
           f'Universal; domain = range = {S(A16)}'),
        note='Another: x + y ∈ N on {1, 2, 3, 4, 5} gives all 25 pairs.'))

    rnd = random.Random(5)
    Q = [Fraction(rnd.randint(-40, 40), rnd.randint(1, 6)) for _ in range(30)]
    inR = lambda a, b: (a - b).denominator == 1
    assert all(inR(b, a) for a in Q for b in Q if inR(a, b))
    assert all(inR(a, c) for a in Q for b in Q for c in Q if inR(a, b) and inR(b, c))
    C.append(card('c05-symtr', T5,
        'Reflexive, symmetric and transitive relations: definitions?',
        '<b>Reflexive</b>: (a, a) ∈ R for every a ∈ A · <b>Symmetric</b>: (a, b) ∈ R ⇒ (b, a) ∈ R · '
        '<b>Transitive</b>: (a, b), (b, c) ∈ R ⇒ (a, c) ∈ R',
        ex('Times a, b ∈ Q are "synchronized" if a − b ∈ Z: R = {(a, b) : a − b ∈ Z}. (i) Does (a, b) ∈ R ⇒ (b, a) ∈ R? (ii) Do (a, b), (b, c) ∈ R ⇒ (a, c) ∈ R? (Case study 9 — Indian Railways)',
           ['(i) a − b = k ∈ Z ⇒ b − a = −k ∈ Z ⇒ yes (symmetric)',
            '(ii) a − b = k, b − c = m ⇒ a − c = (a − b) + (b − c) = k + m ∈ Z ⇒ yes (transitive)'],
           'Yes and yes: symmetric and transitive'),
        note='Named in the chapter introduction; examined through case studies like this one.'))

    Route = {('R', 'A'), ('R', 'S'), ('A', 'H'), ('S', 'H'), ('S', 'U'), ('H', 'U'), ('U', 'R')}
    Bz, Cz = ['R', 'A', 'S'], ['H', 'U']
    BC = [(b, c) for b in Bz for c in Cz]
    have = [p for p in BC if p in Route]
    miss = [p for p in BC if p not in Route]
    pr = lambda ps: '{' + ', '.join(f'({a}, {b})' for a, b in ps) + '}'
    C.append(card('c05-case', T5,
        'A relation as a set of links: how do you find the links of B × C that are still missing?',
        'List B × C (n(B) × n(C) pairs), tick those already in the relation R; the missing links are <b>(B × C) − R</b>.',
        ex('Zones R, A, S, H, U; Route = {(R, A), (R, S), (A, H), (S, H), (S, U), (H, U), (U, R)}; B = {R, A, S}, C = {H, U}. '
           'Find n(B × C), how many of B × C are already routes, and the routes still to add. (Case study 10 — Smart city)',
           [f'n(B × C) = 3 × 2 = {near(len(BC), 6)}: {pr(BC)}',
            f'Already in Route: {pr(have)} ⇒ {near(len(have), 3)}',
            f'Missing: {pr(miss)}'],
           f'{len(BC)}; {len(have)} already; add {pr(miss)}'),
        note='Domain of Route = range of Route = {R, A, S, H, U} (every zone has a route out and a route in).'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    C.append(trap('t05-pair', T1,
        work('(x<sup>2</sup> − 4x, y<sup>2</sup> − y) = (−4, 6). Find x and y.',
             ['x<sup>2</sup> − 4x + 4 = 0 ⇒ (x − 2)<sup>2</sup> = 0 ⇒ x = 2',
              'y<sup>2</sup> − y − 6 = 0 ⇒ (y − 3)(y + 2) = 0',
              'y = 3']),
        'Both factors give a solution: y + 2 = 0 also works. Give every value.',
        f'x = {xs[0]}; y = <b>{ys[1]} or {_el(ys[0])}</b>'))
    C.append(trap('t05-order', T2,
        work('B × A = {(a, 1), (a, 5), (b, 1), (b, 5)}. Find A and B.',
             ['First entries: a, b', 'Second entries: 1, 5', 'A = {a, b}, B = {1, 5}']),
        'The product is B × A: its FIRST entries come from B and its SECOND entries from A.',
        f'B = {{{", ".join(sorted(firsts))}}}, A = {S(seconds)}: <b>A = {S(seconds)}, B = {{{", ".join(sorted(firsts))}}}</b>'))
    C.append(trap('t05-range', T3,
        work('A = {1, 2, 3, 4, 5, 6}, R = {(x, y) : x &gt; y} on A. Find the range of R.',
             ['R is a relation on A, so its images lie in A', f'Range = {S(A10)}']),
        'That is the co-domain. The range holds only the images actually used: 6 is never less than another element.',
        f'Second entries of R: <b>{S(rng)}</b> (co-domain {S(A10)})'))
    C.append(trap('t05-count', T4,
        work('A = {1, 2}, B = {3, 4, 5}. How many relations are there from A to B?',
             [f'n(A × B) = 2 × 3 = {nA * nB}', f'Number of relations = {nA * nB}']),
        f'{nA * nB} is n(A × B). Every SUBSET of A × B is a relation, so there are 2<sup>{nA * nB}</sup>.',
        f'Relations = 2<sup>{nA * nB}</sup> = <b>{near(2 ** (nA * nB), 64)}</b>'))
    return C
