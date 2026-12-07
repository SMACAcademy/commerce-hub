"""Ch 4 Sets: rule flashcards. Every set in a sample question is built here with Python sets (roots and members are
searched for, unions/intersections/complements computed, intervals combined by a small helper) and every count is
computed and tied with `near` to the figure the verified Notes (Study-Guides/src/frag/ch04_detail.html) print.
Figures are the Notes' own Venn diagrams and number lines (h.fig)."""
from itertools import combinations

CH = 4
TITLE = 'Sets'
UNIT = 'II'
TOPICS = [
    ('Sets and representation', '4-1-what-is-a-set'),
    ('Types of sets', '4-3-types-of-sets'),
    ('Subsets and power set', '4-4-subsets-power-set-universal-set'),
    ('Intervals', '4-5-intervals-as-subsets-of-r'),
    ('Venn diagrams and operations', '4-7-operations-on-sets-table-4-2'),
    ('Laws and De Morgan', 'properties-laws-table-4-2'),
    ('Counting: two sets', '4-8-practical-problems-on-operations-on-sets-cou'),
    ('Counting: three sets', '4-8-practical-problems-on-operations-on-sets-cou'),
]


def _el(x):
    if isinstance(x, frozenset):
        return S(x)
    return str(x).replace('-', '−')


def S(xs, order=None):
    """a set as the Notes write it: {1, 2, 3} (numbers sorted, letters in the given order), ∅ when empty"""
    xs = list(xs)
    if not xs:
        return '∅'
    if order:
        xs = sorted(xs, key=order.index)
    elif all(isinstance(x, int) for x in xs):
        xs = sorted(xs)
    return '{' + ', '.join(_el(x) for x in xs) + '}'


def uniq(word):
    """the distinct letters of a word, in order of first appearance"""
    out = []
    for c in word:
        if c not in out:
            out.append(c)
    return out


def power(A):
    A = list(A)
    return {frozenset(c) for k in range(len(A) + 1) for c in combinations(A, k)}


# intervals: (a, a_included, b, b_included); None = ∞
def iv(t):
    a, ia, b, ib = t
    lo = ('[' if ia else '(') + ('−∞' if a is None else _el(a))
    hi = ('∞' if b is None else _el(b)) + (']' if ib else ')')
    return lo + ', ' + hi


def iv_cap(p, q):
    (a1, i1, b1, j1), (a2, i2, b2, j2) = p, q
    a, ia = (a1, i1) if a1 > a2 else (a2, i2) if a2 > a1 else (a1, i1 and i2)
    b, ib = (b1, j1) if b1 < b2 else (b2, j2) if b2 < b1 else (b1, j1 and j2)
    assert a < b
    return (a, ia, b, ib)


def iv_cup(p, q):
    (a1, i1, b1, j1), (a2, i2, b2, j2) = p, q
    assert max(a1, a2) <= min(b1, b2)            # they overlap
    a, ia = (a1, i1) if a1 < a2 else (a2, i2) if a2 < a1 else (a1, i1 or i2)
    b, ib = (b1, j1) if b1 > b2 else (b2, j2) if b2 > b1 else (b1, j1 or j2)
    return (a, ia, b, ib)


GAPS = {
    'c04-power': '2<sup>n</sup> − 1',
    'c04-diff': 'A ∩ B′',
    'c04-dm': 'A′ ∩ B′',
    'c04-dist': '(A ∩ B) ∪ (A ∩ C)',
    'c04-sublaw': 'A′ ⊂ B′',
    'c04-n2': '− n(A ∩ B)',
    'c04-only': '2n(A ∩ B)',
    'c04-neither': 'n(U) − n(A ∪ B)',
    'c04-least': 'n(A) + n(B) − n(U)',
    'c04-n3': '+ n(A ∩ B ∩ C)',
    'c04-two3': '3n(A ∩ B ∩ C)',
    'c04-only3': '+ n(A ∩ B ∩ C)',
}


def cards(h):
    card, ex, near = h.card, h.ex, h.near
    F = lambda n, has: h.fig('ch04_detail', n, has)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8 = (t for t, _ in TOPICS)
    R = lambda a, b: set(range(a, b + 1))

    def grid(figs, cols):
        return (f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:6px;align-items:end">'
                + ''.join(f'<div>{x}</div>' for x in figs) + '</div>')

    # ---------------- Sets and representation ----------------
    sol6 = {x for x in range(-20, 21) if x * x - 6 * x + 8 == 0}
    assert sol6 == {2, 4}
    C.append(card('c04-set', T1,
        'What is a set? What makes a collection "well-defined"?',
        'A set is a <b>well-defined</b> collection of <b>distinct</b> objects.<br>'
        'Well-defined: a definite rule decides whether any object belongs or not. Distinct: no object is repeated.',
        ex('Which is not a set? (i) boys of your class (ii) monuments in Delhi built by Akbar (iii) rivers in Delhi and U.P. '
           '(iv) most talented singers of India (v) measures of central tendency of a data (vi) solutions of x<sup>2</sup> − 6x + 8 = 0 (Ex 1)',
           ['(i), (ii), (iii), (v): a clear rule decides membership',
            f'(vi) can be listed: x<sup>2</sup> − 6x + 8 = (x − 2)(x − 4) = 0 ⇒ {S(sol6)}',
            '(iv) "most talented" is a matter of opinion ⇒ not well-defined'],
           '(iv) is not a set'),
        trap='Words like best, talented, good, intelligent make a collection not well-defined.'))

    L1, L2 = uniq('MATHEMATICS'), uniq('STATISTICS')
    prod12 = {n for n in range(10, 100) if (n // 10) * (n % 10) == 12}
    sq4 = {x for x in range(-20, 21) if x * x - 4 == 0}
    assert ''.join(L1) == 'MATHEICS' and ''.join(L2) == 'STAIC' and prod12 == {26, 34, 43, 62} and sq4 == {-2, 2}
    C.append(card('c04-roster', T1,
        'Roster (tabular) form: how is a set written, and what are the two rules?',
        'List the elements, separated by commas, inside { }.<br>'
        'Rules: elements are <b>not repeated</b>; <b>order does not matter</b> ({A, B, L, E} = {B, E, A, L}).',
        ex('Write in roster form: (i) letters of MATHEMATICS (ii) letters of STATISTICS (iii) two-digit numbers whose digits have product 12 '
           '(iv) solutions of x<sup>2</sup> − 4 = 0 (Ex 2)',
           [f'(i) each letter once: {S(L1, L1)}',
            f'(ii) {S(L2, L2)}',
            f'(iii) 12 = 2 × 6 = 3 × 4 = 4 × 3 = 6 × 2 ⇒ {S(prod12)}',
            f'(iv) x<sup>2</sup> = 4 ⇒ {S(sq4)}'],
           f'{S(L1, L1)}; {S(L2, L2)}; {S(prod12)}; {S(sq4)}'),
        trap='Letters of FOLLOW = {F, O, L, W}: write each letter once.'))

    sqs = {n * n for n in range(1, 5)}
    primes12 = {p for p in range(2, 12) if all(p % d for d in range(2, p))}
    cub = {x for x in range(-20, 21) if x ** 3 - 4 * x == 0}
    assert sqs == {1, 4, 9, 16} and primes12 == {2, 3, 5, 7, 11} and cub == {-2, 0, 2}
    C.append(card('c04-builder', T1,
        'Set-builder form: how is it written and read? Name the standard sets of numbers.',
        '{x : property of x}, read "the set of all x <b>such that</b> …" (":" or "|" = such that).<br>'
        'N natural · W whole · Z integers · Q rationals · R reals; N ⊂ W ⊂ Z ⊂ Q ⊂ R',
        ex('Write in set-builder form: (i) {1, 4, 9, 16} (ii) {2, 3, 5, 7, 11} (iii) {−2, 0, 2} (Ex 3)',
           [f'(i) 1, 4, 9, 16 are 1<sup>2</sup>, 2<sup>2</sup>, 3<sup>2</sup>, 4<sup>2</sup> ⇒ {{x : x = n<sup>2</sup>, n = 1, 2, 3, 4}}',
            '(ii) the primes up to 11 ⇒ {x : x is a prime number less than 12}',
            '(iii) x<sup>3</sup> − 4x = x(x − 2)(x + 2) has roots −2, 0, 2 ⇒ {x : x is a solution of x<sup>3</sup> − 4x = 0}'],
           '{x : x = n<sup>2</sup>, n = 1, …, 4}; {x : x is a prime &lt; 12}; {x : x<sup>3</sup> − 4x = 0}'),
        note='Matching roster to set-builder: test the smallest and the largest element.'))

    # ---------------- Types of sets ----------------
    t1 = {p for p in range(2, 200, 2) if all(p % d for d in range(2, p))}
    t2 = {x for x in range(1, 50) if -1 < x < 1}
    t3 = {x for x in range(-50, 50) if -1 < x < 1}
    t4 = set(c for c in 'EYE' if c in 'AEIOU')
    t5 = {x for x in range(1, 50) if x + 10 == 0}
    assert (t1, t2, t3, t4, t5) == ({2}, set(), {0}, {'E'}, set())
    C.append(card('c04-types', T2,
        'Empty set and singleton set: what are they? Is the empty set finite?',
        '<b>Empty</b> (null, void) set ∅ = { }: no element, n(∅) = 0 — and it <b>is finite</b>.<br>'
        '<b>Singleton</b>: exactly one element, e.g. {2}, {0}, {∅}.',
        ex('Empty or singleton? (i) even primes (ii) {x ∈ N : −1 &lt; x &lt; 1} (iii) {x ∈ Z : −1 &lt; x &lt; 1} (iv) vowels in EYE (v) {x ∈ N : x + 10 = 0}',
           [f'(i) {S(t1)} singleton · (ii) 0 ∉ N ⇒ {S(t2)}',
            f'(iii) {S(t3)} singleton · (iv) {S(t4)} singleton',
            f'(v) x = −10 ∉ N ⇒ {S(t5)}'],
           'Singleton: (i), (iii), (iv); empty: (ii), (v)'),
        trap='{0} is NOT empty (it has the element 0); never write {∅} for the empty set.'))

    f1 = {x for x in range(-50, 50) if (x + 1) * (x + 2) == 0}
    f2 = {x for x in range(1, 50) if x * x - 1 == 3}
    f4 = {x for x in range(-50, 50) if -1 < x < 0}
    assert f1 == {-1, -2} and f2 == {2} and f4 == set()
    C.append(card('c04-finite', T2,
        'Finite and infinite sets, and the cardinal number n(A)?',
        '<b>Finite</b>: empty, or its elements can be counted 1 to n; n(A) = number of distinct elements (cardinal number).<br>'
        '<b>Infinite</b>: cannot be counted out (N, R, odd numbers, {x : 0 &lt; x &lt; 1, x ∈ R}).',
        ex('Finite or infinite? (i) {x ∈ Z : (x + 1)(x + 2) = 0} (ii) {x ∈ N : x<sup>2</sup> − 1 = 3} (iii) odd natural numbers '
           '(iv) {x ∈ Z : −1 &lt; x &lt; 0} (v) integers less than 0 (Ex 6)',
           [f'(i) {S(f1)} finite · (ii) x = −2 ∉ N ⇒ {S(f2)} finite',
            f'(iii) 1, 3, 5, … infinite · (iv) no integer lies between −1 and 0 ⇒ {S(f4)}, finite',
            '(v) {…, −3, −2, −1} infinite'],
           'Finite: (i), (ii), (iv); infinite: (iii), (v)'),
        note=f'Y = {{x ∈ Z : −1 ≤ x ≤ 4}} = {S(R(-1, 4))} ⇒ n(Y) = {near(len(R(-1, 4)), 6)}.'))

    roots = {x for x in range(-50, 50) if x * x - x - 6 == 0}
    assert set('FOLLOW') == set('WOLF') and roots == {-2, 3}
    C.append(card('c04-equal', T2,
        'Equal sets, equivalent sets and disjoint sets: how do they differ?',
        '<b>Equal</b> A = B: exactly the same elements. <b>Equivalent</b>: same number of elements, n(A) = n(B). '
        '<b>Disjoint</b>: no common element, A ∩ B = ∅.',
        ex('Classify each pair: (i) letters of FOLLOW and letters of WOLF (ii) {−2, 3} and the solutions of x<sup>2</sup> − x − 6 = 0 '
           '(iii) {1, 2, 3} and {a, b, c} (iv) {2, 4, 6, 8} and {1, 3, 5, 7}',
           [f'(i) both are {S(uniq("WOLF"), uniq("WOLF"))} ⇒ equal',
            f'(ii) (x − 3)(x + 2) = 0 ⇒ {S(roots)} ⇒ equal',
            '(iii) 3 elements each but different elements ⇒ equivalent, not equal',
            f'(iv) {S({2, 4, 6, 8} & {1, 3, 5, 7})} in common ⇒ disjoint'],
           'Equal · equal · equivalent · disjoint'),
        note='Equal sets are always equivalent; equivalent sets need not be equal.'))

    # ---------------- Subsets and power set ----------------
    A7, B7, C7, D7 = {1, 2, 3}, {1, 4, 5}, R(1, 5), {x for x in range(1, 50) if x < 4}
    assert set() <= B7 and not A7 <= B7 and B7 <= C7 and A7 == D7
    C.append(card('c04-subset', T3,
        'When is A a subset of B? When are two sets equal in terms of subsets?',
        'A ⊂ B if every element of A is in B (a ∈ A ⇒ a ∈ B). ∅ ⊂ every set; every set ⊂ itself.<br>'
        '<b>A = B ⇔ A ⊆ B and B ⊆ A</b>',
        ex('A = {1, 2, 3}, B = {1, 4, 5}, C = {1, 2, 3, 4, 5}, D = {x ∈ N : x &lt; 4}. Insert ⊆, ⊄ or =: ∅ _ B; A _ B; B _ C; A _ D. (Ex 7)',
           ['∅ ⊆ B (∅ is a subset of every set)',
            f'2 ∈ A but 2 ∉ B ⇒ A ⊄ B',
            f'1, 4, 5 are all in C ⇒ B ⊆ C',
            f'D = {S(D7)} = A'],
           '∅ ⊆ B; A ⊄ B; B ⊆ C; A = D'),
        note='N ⊂ W ⊂ Z ⊂ Q ⊂ R, so "Z ⊂ N" is false (−1 ∉ N).'))

    f4s = frozenset({4})
    A8 = {1, 2, 3, f4s, 5}
    tests = [1 in A8, {1, 2} <= A8, {1, 2, 4} <= A8, f4s in A8, set() <= A8, {4} <= A8]
    assert tests == [True, True, False, True, True, False]
    C.append(card('c04-in', T3,
        '∈ or ⊂: how do you choose between them?',
        '<b>∈</b> links an element to a set; <b>⊂</b> links a set to a set.<br>'
        'Remove the outer braces of the left side: if what is left is listed <i>as it is</i> in A, use ∈; if each item inside is an element of A, use ⊂.',
        ex('A = {1, 2, 3, {4}, 5}. Which are incorrect? 1 ∈ A; {1, 2} ⊆ A; {1, 2, 4} ⊆ A; {4} ∈ A; ∅ ⊆ A; {4} ⊆ A (Ex 8)',
           ['The elements of A are 1, 2, 3, {4}, 5 — the number 4 itself is not an element',
            '{1, 2, 4} ⊆ A needs 4 ∈ A ✗; {4} ⊆ A also needs 4 ∈ A ✗ (correct: {{4}} ⊆ A)',
            'The others hold: 1 ∈ A, {1, 2} ⊆ A, {4} ∈ A, ∅ ⊆ A'],
           'The {} and {} are incorrect'.format(*[['1st', '2nd', '3rd', '4th', '5th', '6th'][i] for i, t in enumerate(tests) if not t])),
        trap='A = {1, 2, {3, 4}}: {3, 4} ∈ A but {3, 4} ⊄ A (3 ∉ A).'))

    P3 = power({1, 2, 3})
    C.append(card('c04-power', T3,
        'Power set P(A): what is it, and how many subsets and proper subsets has a set of n elements?',
        'P(A) = the set of <b>all subsets</b> of A.<br><b>n(P(A)) = 2<sup>n</sup></b> · proper subsets = 2<sup>n</sup> − 1',
        ex('How many subsets has {a, b, c, d}? A set has 5 elements: how many subsets and proper subsets?',
           [f'{{a, b, c, d}}: n = 4 ⇒ 2<sup>4</sup> = {near(len(power("abcd")), 16)}',
            f'n = 5 ⇒ 2<sup>5</sup> = {near(2 ** 5, 32)} subsets',
            f'Proper subsets leave out A itself: 32 − 1 = {near(2 ** 5 - 1, 31)}'],
           f'{2 ** 4}; {2 ** 5} and {2 ** 5 - 1}'),
        note=f'A = {{1, 2, 3}}: P(A) = {{∅, {{1}}, {{2}}, {{3}}, {{1, 2}}, {{2, 3}}, {{1, 3}}, {{1, 2, 3}}}}, {near(len(P3), 8)} subsets.'))

    PE = power(set())
    PPE = power(PE)
    C.append(card('c04-pempty', T3,
        'Power set of the empty set: P(∅) = ? How many elements?',
        'P(∅) = {∅}: <b>one</b> element (2<sup>0</sup> = 1). Then P(P(∅)) = {∅, {∅}} has 2 elements.',
        ex('A = ∅. Then n(P(A)) = ? (a) 1 (b) 0 (c) 2 (d) 3 (MCQ, book)',
           ['n(A) = 0 ⇒ n(P(A)) = 2<sup>0</sup>',
            f'= {near(len(PE), 1)}: the only subset of ∅ is ∅ itself'],
           f'(a) {len(PE)} (the book key prints (b) 0)'),
        note=f'P(P(∅)) = {{∅, {{∅}}}} has {near(len(PPE), 2)} elements.',
        trap='∅ has no elements, but P(∅) is not empty: it contains ∅.'))

    mn = [(m, n) for m in range(1, 20) for n in range(0, m) if 2 ** m - 2 ** n == 56]
    assert mn == [(6, 3)]
    C.append(card('c04-mn', T3,
        'Two sets have m and n elements, and the first has k more subsets than the second. How do you find m and n?',
        '2<sup>m</sup> − 2<sup>n</sup> = k ⇒ write k as the difference of two powers of 2 (or as 2<sup>n</sup>(2<sup>m − n</sup> − 1)).',
        ex('Two sets have m and n elements; the first has 56 more subsets than the second. Find m and n.',
           ['2<sup>m</sup> − 2<sup>n</sup> = 56',
            f'56 = 64 − 8 = 2<sup>{mn[0][0]}</sup> − 2<sup>{mn[0][1]}</sup> (or 56 = 8 × 7 = 2<sup>3</sup>(2<sup>3</sup> − 1))'],
           f'm = {mn[0][0]}, n = {mn[0][1]}')))

    # ---------------- Intervals ----------------
    l1, l2 = 7 - 2, 4 - (-3)
    C.append(card('c04-int', T4,
        'Closed, open and semi-open intervals: what do [a, b], (a, b), [a, b), (a, b] mean? Length?',
        '[a, b]: a ≤ x ≤ b · (a, b): a &lt; x &lt; b · [a, b): a ≤ x &lt; b · (a, b]: a &lt; x ≤ b<br>'
        '[ ] or ● = end point included · ( ) or ○ = excluded · length of each = <b>b − a</b>',
        ex('Find the lengths of the intervals (2, 7) and [−3, 4).',
           [f'(2, 7): 7 − 2 = {near(l1, 5)}',
            f'[−3, 4): 4 − (−3) = {near(l2, 7)} (brackets do not change the length)'],
           f'{l1} and {l2}'),
        fig=grid([F(2, 'closed'), F(4, '(−3, 2]')], 1),
        note='Set-builder: [−1, 3] = {x ∈ R : −1 ≤ x ≤ 3}; (−4, 0] = {x ∈ R : −4 &lt; x ≤ 0}.'))
    C.append(card('c04-int-ray', T4,
        'Infinite intervals: what do (a, ∞), [a, ∞), (−∞, b), (−∞, b] and (−∞, ∞) mean?',
        '(a, ∞): x &gt; a · [a, ∞): x ≥ a · (−∞, b): x &lt; b · (−∞, b]: x ≤ b · (−∞, ∞) = R<br>'
        '∞ is never included: always a round bracket.',
        ex('Write in set-builder form: (1, 3); [−1, 1); [0, ∞). Then write {x ∈ R : −3 &lt; x ≤ 4} as an interval.',
           ['(1, 3) = {x ∈ R : 1 &lt; x &lt; 3}',
            '[−1, 1) = {x ∈ R : −1 ≤ x &lt; 1}',
            '[0, ∞) = {x ∈ R : x ≥ 0}',
            '−3 excluded, 4 included ⇒ (−3, 4]'],
           '{x : 1 &lt; x &lt; 3}; {x : −1 ≤ x &lt; 1}; {x : x ≥ 0}; (−3, 4]'),
        fig=h.fig('ch04_cheat', 9, '[−1, ∞)'),
        trap='Write [a, ∞), never [a, ∞].'))

    IA, IB = (0, True, 3, True), (2, True, 6, False)
    u, c = iv_cup(IA, IB), iv_cap(IA, IB)
    sc = iv_cap((1, True, 4, True), (3, False, 7, False))
    assert (iv(u), iv(c), iv(sc)) == ('[0, 6)', '[2, 3]', '(3, 4]')
    C.append(card('c04-int-ops', T4,
        'Union and intersection of two overlapping intervals: how do you find them?',
        'Mark both on one number line.<br><b>Union</b>: from the smaller left end to the larger right end. '
        '<b>Intersection</b>: from the larger left end to the smaller right end. Each end keeps its own bracket.',
        ex('On the real axis A = [0, 3] and B = [2, 6). Find A ∪ B and A ∩ B.',
           ['Union: starts at 0 (included, from A) and ends at 6 (excluded, from B)',
            'Overlap: starts at 2 (included, from B) and ends at 3 (included, from A)'],
           f'A ∪ B = {iv(u)}, A ∩ B = {iv(c)}'),
        note=f'Self-check: [1, 4] ∩ (3, 7) = {iv(sc)}.',
        trap='sin θ and cos θ for 0° ≤ θ ≤ 90° give the interval [0, 1], not the set {0, 1}.'))

    # ---------------- Venn diagrams and operations ----------------
    C.append(card('c04-venn', T5,
        'Universal set U and Venn diagrams: how are U, a set and a subset drawn?',
        'U = the set of all objects in the context (a superset of every set in the question), drawn as a <b>rectangle</b>. '
        'Sets are <b>circles</b> inside it; a subset is drawn inside its superset.',
        ex('A = even natural numbers, B = odd natural numbers. Suggest a universal set for A and B.',
           ['U must contain every element of A and of B',
            'A ∪ B = N, and every natural number is a whole number, an integer and a real number'],
           'U = N (or W, Z, R)'),
        fig=F(6, 'Fig 1.1'),
        note='Fig 1.1: U = {1, 2, 3, 4, 5}, A = {2, 4} ⊂ U.'))

    MA, TR = uniq('MATHEMATICS'), uniq('TRIGONOMETRY')
    cap_ = [x for x in MA if x in TR]
    cup_ = MA + [x for x in TR if x not in MA]
    C.append(card('c04-union', T5,
        'Union A ∪ B and intersection A ∩ B: definitions?',
        'A ∪ B = {x : x ∈ A <b>or</b> x ∈ B} (in A or B or both, taken once)<br>A ∩ B = {x : x ∈ A <b>and</b> x ∈ B} (common elements)',
        ex('Find A ∪ B and A ∩ B: A = letters of MATHEMATICS, B = letters of TRIGONOMETRY.',
           [f'A = {S(MA, MA)}, B = {S(TR, TR)}',
            f'Common letters: {S(cap_, cap_)}',
            f'All letters once: {S(cup_, cup_)} ({near(len(cup_), 13)} elements)'],
           f'A ∩ B = {S(cap_, cap_)}; A ∪ B has {len(cup_)} letters'),
        fig=grid([F(10, 'A ∪ B'), F(11, 'A ∩ B')], 2),
        note='Memory: ∪ cup = "or" (holds more); ∩ cap = "and" (common part).'))

    Ad = {x for x in range(-20, 21) if x * x - 5 * x + 6 == 0}
    Bd = {x for x in range(-20, 21) if x * x - 3 * x + 2 == 0}
    assert Ad == {2, 3} and Bd == {1, 2}
    C.append(card('c04-diff', T5,
        'Difference A − B: definition? Is A − B the same as B − A?',
        'A − B = {x : x ∈ A and x ∉ B} = A ∩ B′ (keep only A\'s own elements). In general <b>A − B ≠ B − A</b>.',
        ex('A = {x : x<sup>2</sup> − 5x + 6 = 0}, B = {x : x<sup>2</sup> − 3x + 2 = 0}. Find A ∪ B, A ∩ B, A − B and B − A.',
           [f'A = {S(Ad)}, B = {S(Bd)}',
            f'A ∪ B = {S(Ad | Bd)}, A ∩ B = {S(Ad & Bd)}',
            f'A − B = {S(Ad - Bd)}, B − A = {S(Bd - Ad)}'],
           f'A − B = {S(Ad - Bd)} ≠ B − A = {S(Bd - Ad)}'),
        fig=grid([F(12, 'A − B'), F(13, 'B − A')], 2)))

    U = R(1, 8); A, B, Cc = {1, 2, 3, 4}, {3, 4, 6}, {5, 6, 7, 8}
    comp = lambda X: U - X
    r = [A - (B | Cc), A & comp(Cc), comp(B) & comp(Cc), comp(B) | comp(A), A - comp(B | Cc)]
    assert r == [{1, 2}, {1, 2, 3, 4}, {1, 2}, {1, 2, 5, 6, 7, 8}, {3, 4}]
    C.append(card('c04-comp', T5,
        'Complement A′: definition and its basic laws?',
        'A′ = {x : x ∈ U and x ∉ A} = U − A<br>A ∪ A′ = U · A ∩ A′ = ∅ · (A′)′ = A · ∅′ = U · U′ = ∅',
        ex('U = {1, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find A − (B ∪ C), A ∩ C′, B′ ∩ C′, B′ ∪ A′, A − (B ∪ C)′.',
           [f'B ∪ C = {S(B | Cc)} ⇒ A − (B ∪ C) = {S(r[0])}',
            f'C′ = {S(comp(Cc))} ⇒ A ∩ C′ = {S(r[1])}',
            f'B′ = {S(comp(B))} ⇒ B′ ∩ C′ = {S(r[2])}',
            f'A′ = {S(comp(A))} ⇒ B′ ∪ A′ = {S(r[3])}',
            f'(B ∪ C)′ = {S(comp(B | Cc))} ⇒ A − {S(comp(B | Cc))} = {S(r[4])}'],
           f'{S(r[0])}; {S(r[1])}; {S(r[2])}; {S(r[3])}; {S(r[4])}'),
        fig=F(14, 'complement of A')))

    odd = {x for x in range(1, 100) if x % 2}
    even = {x for x in range(1, 100) if x % 2 == 0}
    assert not odd & even and odd | even == R(1, 99)
    C.append(card('c04-disj', T5,
        'Disjoint sets: definition, and how are they drawn?',
        'A and B are disjoint if <b>A ∩ B = ∅</b> (no common element): two separate circles inside U. '
        'Then n(A ∪ B) = n(A) + n(B).',
        ex('A = {x : x = 2n − 1, n ∈ N}, B = {x : x = 2n, n ∈ N}. Find A ∩ B and A ∪ B.',
           ['A = {1, 3, 5, …} (odd naturals), B = {2, 4, 6, …} (even naturals)',
            'No number is both odd and even ⇒ A ∩ B = ∅ (disjoint)',
            'Every natural number is odd or even ⇒ A ∪ B = N'],
           'A ∩ B = ∅, A ∪ B = N'),
        fig=F(7, 'disjoint'),
        note='Fig 1.2: A = {1, 2}, B = {3, 5} have no common element.'))

    A6, B6 = R(1, 6), {2, 4, 6, 8}
    parts = [A6 - B6, A6 & B6, B6 - A6]
    assert parts[0] | parts[1] | parts[2] == A6 | B6 and all(not (p & q) for p, q in combinations(parts, 2))
    C.append(card('c04-parts', T5,
        'A ∪ B as three non-overlapping parts: what are they?',
        'A ∪ B = (A − B) ∪ (A ∩ B) ∪ (B − A), and these three parts are <b>mutually disjoint</b> (only A, both, only B).',
        ex('A = {1, 2, 3, 4, 5, 6}, B = {2, 4, 6, 8}. Find A − B, A ∩ B and B − A, and check that together they make A ∪ B. (Table 4.2)',
           [f'A − B = {S(parts[0])}, A ∩ B = {S(parts[1])}, B − A = {S(parts[2])}',
            'No element is in two of these parts',
            f'Together: {S(A6 | B6)} = A ∪ B ✓'],
           f'{S(parts[0])}, {S(parts[1])}, {S(parts[2])}; union {S(A6 | B6)}'),
        fig=F(18, '4 regions'),
        note='This is why n(A ∪ B) = n(A) + n(B) − n(A ∩ B).'))

    # ---------------- Laws and De Morgan ----------------
    U10, Ad, Bd2 = R(1, 10), R(1, 5), {2, 4, 6, 8}
    c10 = lambda X: U10 - X
    assert c10(Ad | Bd2) == c10(Ad) & c10(Bd2) and c10(Ad & Bd2) == c10(Ad) | c10(Bd2)
    C.append(card('c04-dm', T6,
        'De Morgan\'s laws?',
        '<b>(A ∪ B)′ = A′ ∩ B′</b> &nbsp;·&nbsp; <b>(A ∩ B)′ = A′ ∪ B′</b><br>"Break the bar, change the sign": complement each set and flip ∪ ↔ ∩.',
        ex('Verify De Morgan\'s laws: U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8}.',
           [f'A ∪ B = {S(Ad | Bd2)} ⇒ (A ∪ B)′ = {S(c10(Ad | Bd2))}',
            f'A′ = {S(c10(Ad))}, B′ = {S(c10(Bd2))} ⇒ A′ ∩ B′ = {S(c10(Ad) & c10(Bd2))} ✓',
            f'A ∩ B = {S(Ad & Bd2)} ⇒ (A ∩ B)′ = {S(c10(Ad & Bd2))}',
            f'A′ ∪ B′ = {S(c10(Ad) | c10(Bd2))} ✓'],
           'Both laws verified'),
        fig=grid([F(15, '(A ∪ B)′ = A′ ∩ B′'), F(16, '(A ∩ B)′ = A′ ∪ B′')], 2),
        trap='(A ∪ B)′ is NOT A′ ∪ B′: the sign must flip.'))

    lhs_bad, rhs = A & (B & Cc), (A & B) | (A & Cc)
    lhs_ok = A & (B | Cc)
    assert lhs_bad != rhs and lhs_ok == rhs and A | (B & Cc) == (A | B) & (A | Cc)
    C.append(card('c04-dist', T6,
        'Distributive laws for sets?',
        'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C) &nbsp;("∩ distributes over ∪")<br>A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C) &nbsp;("∪ distributes over ∩")',
        ex('Table 4.2 of the book prints "A ∩ (B ∩ C) = (A ∩ B) ∪ (A ∩ C)". Test it with A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}, and test the correct law.',
           [f'B ∩ C = {S(B & Cc)} ⇒ A ∩ (B ∩ C) = {S(lhs_bad)}',
            f'(A ∩ B) ∪ (A ∩ C) = {S(A & B)} ∪ {S(A & Cc)} = {S(rhs)} — not equal, so the printed law is a misprint',
            f'B ∪ C = {S(B | Cc)} ⇒ A ∩ (B ∪ C) = {S(lhs_ok)} = (A ∩ B) ∪ (A ∩ C) ✓'],
           'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C) (the book\'s Table 4.2 misprints B ∩ C)')))

    E = set()
    laws = [Ad | E, Ad & U10, Ad | U10, Ad & E, Ad | c10(Ad), Ad & c10(Ad), Ad | Ad]
    assert laws == [Ad, Ad, U10, E, U10, E, Ad]
    C.append(card('c04-laws', T6,
        'Commutative, associative, identity, idempotent and U/∅ laws?',
        'A ∪ B = B ∪ A, A ∩ B = B ∩ A · (A ∪ B) ∪ C = A ∪ (B ∪ C), same for ∩ · '
        'A ∪ ∅ = A, A ∩ U = A · A ∪ U = U, A ∩ ∅ = ∅ · A ∪ A = A ∩ A = A',
        ex('U = {1, …, 10}, A = {1, 2, 3, 4, 5} (the De Morgan sets). Find A ∪ ∅, A ∩ U, A ∪ U, A ∩ ∅, A ∪ A′, A ∩ A′.',
           [f'A ∪ ∅ = {S(laws[0])} = A; A ∩ U = {S(laws[1])} = A (identity laws)',
            f'A ∪ U = U; A ∩ ∅ = {S(laws[3])}',
            f'A ∪ A′ = {S(laws[4])} = U; A ∩ A′ = {S(laws[5])} (complement laws)'],
           'A, A, U, ∅, U, ∅'),
        note='Identity element: ∅ for ∪, U for ∩.'))

    A13, B13 = {1, 2, 3}, {1, 2}
    assert B13 <= A13 and A13 | B13 == A13 and A13 & B13 == B13
    C.append(card('c04-sublaw', T6,
        'If B ⊂ A, what are A ∪ B, A ∩ B, and how are A′ and B′ related?',
        'A ∪ B = A · A ∩ B = B · A′ ⊂ B′',
        ex('Fig 1.3: A = {1, 2, 3}, B = {1, 2}. Show B ⊂ A and find A ∪ B and A ∩ B.',
           ['1 and 2 are both in A ⇒ B ⊂ A',
            f'A ∪ B = {S(A13 | B13)} = A',
            f'A ∩ B = {S(A13 & B13)} = B'],
           'A ∪ B = A, A ∩ B = B'),
        fig=F(8, 'Fig 1.3'),
        trap='A ⊆ B gives A ∪ B = B (not A): the union is the bigger set.'))

    # ---------------- Counting: two sets ----------------
    nHE = 70 - 10
    both17 = 45 + 33 - nHE
    C.append(card('c04-n2', T7,
        'n(A ∪ B) for two finite sets?',
        'n(A ∪ B) = n(A) + n(B) − n(A ∩ B) &nbsp;·&nbsp; if A ∩ B = ∅: n(A ∪ B) = n(A) + n(B)',
        ex('70 people: 45 speak Hindi, 33 English, 10 neither. How many speak both? Only English? (Ex 17)',
           [f'n(H ∪ E) = 70 − 10 = {nHE}',
            f'Both = 45 + 33 − {nHE} = {near(both17, 18)}',
            f'Only English = 33 − {both17} = {near(33 - both17, 15)}'],
           f'Both {both17}; only English {33 - both17}'),
        note='Why: A ∪ B = (A − B) ∪ (A ∩ B) ∪ (B − A); adding n(A) and n(B) counts the overlap twice.'))

    b15 = 12 + 15 - 20; a15, c15 = 12 - b15, 15 - b15
    C.append(card('c04-region', T7,
        'The region (a, b, c …) method for Venn problems: steps?',
        'Draw the Venn diagram, name each region a, b, c …, write one equation per fact, solve from the <b>innermost</b> region outwards. '
        'All regions + "none" = n(U).',
        ex('20 family members; 12 like tea, 15 like coffee; each likes at least one. How many like (i) both (ii) only tea (iii) only coffee? (Ex 15)',
           ['a = only tea, b = both, c = only coffee: a + b + c = 20, a + b = 12, b + c = 15',
            f'Add the last two: a + 2b + c = 27 ⇒ b = 27 − 20 = {near(b15, 7)}',
            f'a = 12 − {b15} = {near(a15, 5)}, c = 15 − {b15} = {near(c15, 8)}'],
           f'Both {b15}, only tea {a15}, only coffee {c15}'),
        fig=F(20, 'Tea/coffee'),
        note='The region method earns full method marks even if you forget the formula.'))

    ex1 = (85 - 35) + (70 - 35)
    C.append(card('c04-only', T7,
        '"Only A" and "exactly one of A, B": formulas?',
        'Only A = n(A − B) = n(A) − n(A ∩ B) &nbsp;·&nbsp; exactly one = n(A) + n(B) − 2n(A ∩ B)',
        ex('150 students: 85 take Programming (A), 70 take Data Science (B), 35 take both. How many take exactly one course? (Case study)',
           [f'Only A = 85 − 35 = {85 - 35}; only B = 70 − 35 = {70 - 35}',
            f'Exactly one = {85 - 35} + {70 - 35} = {near(ex1, 85)} (or 85 + 70 − 2 × 35)'],
           f'{ex1} students'),
        trap='"Only A" is not n(A): subtract the overlap.'))

    oM, oS, atl = 72 - 58, 65 - 58, 72 + 65 - 58
    C.append(card('c04-neither', T7,
        '"Neither A nor B" and "not both": formulas?',
        'Neither = n(A′ ∩ B′) = n(U) − n(A ∪ B) &nbsp;·&nbsp; not both = n((A ∩ B)′) = n(U) − n(A ∩ B)',
        ex('100 students: 72 like Maths, 65 Science, 58 both. How many like only Maths? Only Science? Neither?',
           [f'Only Maths = 72 − 58 = {near(oM, 14)}; only Science = 65 − 58 = {near(oS, 7)}',
            f'n(M ∪ S) = 72 + 65 − 58 = {atl}',
            f'Neither = 100 − {atl} = {near(100 - atl, 21)}'],
           f'{oM}, {oS}, {100 - atl} (the book key prints {atl} for "neither", which is "at least one")'),
        note='n(U) = n(A ∪ B) + n(A′ ∩ B′): with n(A ∪ B) = 400 and 300 in neither, n(U) = 700 (Ex 20).'))

    least = 720 + 450 - 1000
    C.append(card('c04-least', T7,
        'Least possible number in both A and B: formula?',
        'Least n(A ∩ B) = n(A) + n(B) − n(U) &nbsp;(because n(A ∪ B) ≤ n(U))',
        ex('A survey of 1000 consumers: 720 like product A, 450 like product B. What is the least number that like both? (Ex 21)',
           ['n(A ∪ B) = 720 + 450 − n(A ∩ B) ≤ 1000',
            f'n(A ∩ B) ≥ 720 + 450 − 1000 = {near(least, 170)}'],
           f'{least}'),
        trap='The condition is "≥": the least value is reached, so 170 itself is possible.'))

    a19, c19 = 400 - 50, 200 - 50
    u19 = a19 + 50 + c19
    C.append(card('c04-check', T7,
        'How do you check whether survey data are consistent?',
        'Compute n(A ∪ B) (or every region). If n(A ∪ B) &gt; n(U), or any region comes out negative, the data are <b>incorrect</b>.',
        ex('500 car owners: 400 own car A, 200 own car B, 50 own both. Is the data correct? (Ex 19)',
           [f'Only A = 400 − 50 = {a19}, only B = 200 − 50 = {c19}',
            f'n(A ∪ B) = {a19} + 50 + {c19} = {near(u19, 550)}',
            f'{u19} &gt; 500 = n(U): impossible'],
           'The data are incorrect')))

    b18 = 25 + 15 - (100 - 65)
    fam = 2000 * 100 // b18
    C.append(card('c04-pct', T7,
        'Venn problems given in percentages: how do you handle them?',
        'Take n(U) = 100, so each percentage is a count; solve the regions, then scale to the real total with one known count.',
        ex('In a town 25% of families own a phone, 15% a car, 65% neither; 2000 families own both. What % own a car or a phone? How many families are there? (Ex 18)',
           [f'Car or phone = 100 − 65 = {100 - 65}%',
            f'Both = 25 + 15 − 35 = {near(b18, 5)}%',
            f'5% of the families = 2000 ⇒ total = 2000 × 100 ÷ 5 = {h.num(near(fam, 40000), 0)}'],
           f'{100 - 65}%; {h.num(fam, 0)} families')))

    # ---------------- Counting: three sets ----------------
    H, T, I, HI, HT, TI, HTI = 25, 26, 26, 9, 11, 8, 3
    atl3 = H + T + I - HT - TI - HI + HTI
    C.append(card('c04-n3', T8,
        'n(A ∪ B ∪ C) for three finite sets?',
        'n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(B ∩ C) − n(A ∩ C) + n(A ∩ B ∩ C)',
        ex('60 people: 25 read newspaper H, 26 read T, 26 read I; 9 read H and I, 11 read H and T, 8 read T and I, 3 read all three. How many read at least one? (Ex 22)',
           ['At least one = n(H ∪ T ∪ I)',
            f'= 25 + 26 + 26 − 11 − 8 − 9 + 3 = {near(atl3, 52)}'],
           f'{atl3}'),
        fig=F(19, '7 regions'),
        note=f'"none" = n(U) − at least one = 60 − {atl3} = {60 - atl3}.'))

    s = HTI; pHT, pHI, pTI = HT - s, HI - s, TI - s
    oH, oT, oI = H - pHT - pHI - s, T - pHT - pTI - s, I - pHI - pTI - s
    one3 = oH + oT + oI
    assert one3 == H + T + I - 2 * (HT + TI + HI) + 3 * HTI
    C.append(card('c04-one3', T8,
        'Exactly one of three sets: formula (and the region way)?',
        'Exactly one = n(A) + n(B) + n(C) − 2[n(A ∩ B) + n(B ∩ C) + n(A ∩ C)] + 3n(A ∩ B ∩ C)<br>'
        'Region way: only A = n(A) − n(A ∩ B) − n(A ∩ C) + n(A ∩ B ∩ C); add only A, only B, only C.',
        ex('Same 60 readers (H 25, T 26, I 26; H∩I 9, H∩T 11, T∩I 8, all three 3). How many read exactly one newspaper? (Ex 22)',
           [f'Centre = {s}; H∩T only = {pHT}, H∩I only = {pHI}, T∩I only = {pTI}',
            f'Only H = 25 − {pHT} − {pHI} − {s} = {oH}; only T = 26 − {pHT} − {pTI} − {s} = {oT}; only I = 26 − {pHI} − {pTI} − {s} = {oI}',
            f'Exactly one = {oH} + {oT} + {oI} = {near(one3, 30)}'],
           f'{one3}'),
        fig=F(22, 'region values'),
        trap='"Both H and T" in the data includes those who read all three: subtract the centre first.'))

    Cr, Fo, Ba, CF, FB, CB, all3 = 30, 25, 20, 10, 12, 8, 5
    two3 = (CF - all3) + (FB - all3) + (CB - all3)
    atl50 = Cr + Fo + Ba - CF - FB - CB + all3
    assert two3 == CF + FB + CB - 3 * all3
    C.append(card('c04-two3', T8,
        'Exactly two of three sets: formula?',
        'Exactly two = n(A ∩ B) + n(B ∩ C) + n(A ∩ C) − 3n(A ∩ B ∩ C)',
        ex('50 students: Cricket 30, Football 25, Basketball 20; C&amp;F 10, F&amp;B 12, C&amp;B 8, all three 5. How many play at least one game? Exactly two? How many play no game?',
           [f'At least one = 30 + 25 + 20 − 10 − 12 − 8 + 5 = {near(atl50, 50)}',
            f'Exactly two = (10 − 5) + (12 − 5) + (8 − 5) = {near(two3, 15)}',
            f'Playing no game = 50 − {atl50} = {50 - atl50}'],
           f'{atl50}; {two3}; {50 - atl50}'),
        trap='Subtract the centre 3 times, once from each pair.'))

    A_, B_, C_, AB, AC, BC, ABC = 280, 240, 200, 110, 90, 70, 40
    onlyB = B_ - AB - BC + ABC
    C.append(card('c04-only3', T8,
        '"Only A" when there are three sets: formula?',
        'Only A = n(A) − n(A ∩ B) − n(A ∩ C) + n(A ∩ B ∩ C) &nbsp;(the centre was taken away twice, so add it back once)',
        ex('600 students: AI 280, Financial Literacy (FL) 240, Env. Science 200; AI∩FL 110, AI∩ES 90, FL∩ES 70, all three 40. How many take only FL? (Case study — NEP electives)',
           [f'Only FL = n(FL) − n(AI ∩ FL) − n(FL ∩ ES) + n(all three)',
            f'= 240 − 110 − 70 + 40 = {near(onlyB, 100)}'],
           f'{onlyB}')))

    U_, W_, Cd, UW, UC, WC, UWC = 650, 520, 480, 350, 280, 240, 150
    ab = U_ + W_ - UW
    abc = UC + WC - UWC
    union3 = U_ + W_ + Cd - UW - UC - WC + UWC
    C.append(card('c04-butnot', T8,
        '"In A or B but not in C": how do you count it?',
        'n((A ∪ B) − C) = n(A ∪ B) − n((A ∪ B) ∩ C), where n((A ∪ B) ∩ C) = n(A ∩ C) + n(B ∩ C) − n(A ∩ B ∩ C).',
        ex('1000 young adults: UPI 650, Wallets 520, Cards 480; UPI∩W 350, UPI∩C 280, W∩C 240, all three 150. How many use UPI or Wallets but not Cards? (Case study — RBI digital payments)',
           [f'n(UPI ∪ W) = 650 + 520 − 350 = {ab}',
            f'Of these, using Cards: 280 + 240 − 150 = {abc}',
            f'UPI or Wallets but not Cards = {ab} − {abc} = {near(ab - abc, 450)}'],
           f'{ab - abc}'),
        note=f'These data give n(A ∪ B ∪ C) = {near(union3, 930)}, so "none" = {1000 - union3}; the book\'s "80 use none" does not fit (it is not needed here).'))

    e = 3; a = 4; b = 4 - e; d = 9 - e; f = 5 - e; g = 15 - d - e - f
    c = 25 - (a + b + d + e + f + g)
    assert (c, b, g) == (5, 1, 4) and min(a, b, c, d, e, f, g) >= 0
    C.append(card('c04-region3', T8,
        'Three-set Venn problem given region by region: in which order do you fill the regions?',
        'Centre first (all three), then the "two only" regions, then the "one only" regions; '
        'the total of all regions (+ none) = n(U).',
        ex('25 people: masks (M) 15, social distancing (S) 14, M &amp; W (washing hands) 5, S &amp; M 9, all three 3, S &amp; W 4, only S 4. '
           'Everyone took at least one measure. Find (i) only W (ii) S and W but not M (iii) only M. (Ex 24, case study)',
           [f'Centre = {e}; only S = {a}',
            f'S∩W only = 4 − 3 = {b}; S∩M only = 9 − 3 = {d}; M∩W only = 5 − 3 = {f}',
            f'Only M = 15 − {d} − {e} − {f} = {g}',
            f'Only W = 25 − ({a} + {b} + {d} + {e} + {f} + {g}) = {c}'],
           f'(i) {c} (ii) {b} (iii) {g}'),
        fig=F(23, 'social distancing')))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    z = {x for x in range(-50, 50) if -1 < x < 1}
    assert z == {0} and len(z) == 1
    C.append(trap('t04-zero', T2,
        work('Is {x ∈ Z : −1 &lt; x &lt; 1} empty or a singleton?',
             ['The only integer between −1 and 1 is 0',
              'So the set is {0}',
              '0 means nothing, so {0} = ∅: the set is empty']),
        '{0} is not empty: it has one element, the number 0. Only { } (no element at all) is ∅.',
        f'The set is {S(z)}, n = {len(z)} ⇒ a <b>singleton</b>'))
    C.append(trap('t04-pempty', T3,
        work('A = ∅. Find n(P(A)).',
             ['∅ has no elements', 'So it has no subsets', 'n(P(A)) = 0']),
        '∅ is a subset of every set, including itself: P(∅) = {∅}.',
        f'n(P(∅)) = 2<sup>0</sup> = <b>{near(len(PE), 1)}</b> (the book key also prints 0)'))
    C.append(trap('t04-bracket', T4,
        work('Write {x ∈ R : x ≥ −1} as an interval.',
             ['x can be −1, so use [ at −1', 'x has no upper limit, so the right end is ∞', 'Interval: [−1, ∞]']),
        '∞ is not a number and is never included: always a round bracket at ∞.',
        f'x ≥ −1 ⇒ <b>{iv((-1, True, None, False))}</b>'))
    wrong_dm = c10(Ad) | c10(Bd2)
    right_dm = c10(Ad | Bd2)
    assert wrong_dm != right_dm
    C.append(trap('t04-dm', T6,
        work('U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8}. Find (A ∪ B)′.',
             [f'A′ = {S(c10(Ad))}, B′ = {S(c10(Bd2))}',
              '(A ∪ B)′ = A′ ∪ B′',
              f'= {S(wrong_dm)}']),
        'De Morgan: break the bar AND change the sign. (A ∪ B)′ = A′ ∩ B′, not A′ ∪ B′.',
        f'A′ ∩ B′ = {S(c10(Ad) & c10(Bd2))}; check: A ∪ B = {S(Ad | Bd2)} ⇒ (A ∪ B)′ = <b>{S(right_dm)}</b>'))
    C.append(trap('t04-neither', T7,
        work('100 students: 72 like Maths, 65 Science, 58 both. How many like neither?',
             [f'n(M ∪ S) = 72 + 65 − 58 = {atl}', f'Neither = {atl}']),
        f'{atl} is n(M ∪ S), the number who like AT LEAST ONE. Neither = n(U) − n(M ∪ S).',
        f'Neither = 100 − {atl} = <b>{near(100 - atl, 21)}</b> (the book key also prints {atl})'))
    oH_w, oT_w, oI_w = H - HT - HI, T - HT - TI, I - HI - TI
    C.append(trap('t04-centre', T8,
        work('60 people: H 25, T 26, I 26; H∩I 9, H∩T 11, T∩I 8, all three 3. How many read exactly one newspaper?',
             [f'Only H = 25 − 11 − 9 = {oH_w}', f'Only T = 26 − 11 − 8 = {oT_w}', f'Only I = 26 − 9 − 8 = {oI_w}',
              f'Exactly one = {oH_w + oT_w + oI_w}']),
        'The 3 who read all three are inside both pair counts, so they were taken away twice: add n(H ∩ T ∩ I) back once.',
        f'Only H = 25 − 11 − 9 + 3 = {oH}, only T = 26 − 11 − 8 + 3 = {oT}, only I = 26 − 9 − 8 + 3 = {oI}<br>Exactly one = <b>{near(one3, 30)}</b>'))
    return C
