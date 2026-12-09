"""Ch 9 Probability: formula flashcards. Every probability below is computed here (by listing the sample space or with exact
fractions); `near` ties it to the figure the verified Notes (Study-Guides/src/frag/ch09_detail.html) print. Figures are the
Notes' own (h.fig)."""
from fractions import Fraction as Fr
from itertools import combinations, permutations, product

CH = 9
TITLE = 'Probability'
UNIT = 'IV'
TOPICS = [
    ('Experiment, sample space and events', '1-random-experiment-and-sample-space-9-1'),
    ('Dice, coins and cards', 'two-standard-sample-spaces-you-must-know'),
    ('Probability of an event', '2-event-and-its-probability-9-2'),
    ('Types of events', '3-types-of-events-9-2-1-9-2-2'),
    ('Addition and working rules', '4-working-rules-used-in-the-exercises'),
    ('Conditional probability', '5-conditional-probability-9-3'),
]
GAPS = {
    'c9-count': '6<sup>n</sup>',
    'c9-dice': '6 − |s − 7|',
    'c9-classical': '0 ≤ P(E) ≤ 1',
    'c9-complement': '1 − P(A)',
    'c9-indep': 'P(A) × P(B)',
    'c9-exh': '= 1',
    'c9-add': '− P(A ∩ B)',
    'c9-only': '2P(A ∩ B)',
    'c9-neither': '1 − P(A ∪ B)',
    'c9-atleast': '1 − P(none)',
    'c9-cond': 'P(F) ≠ 0',
    'c9-mult': 'P(F) · P(E|F)',
}


def cards(h):
    fr, g, near, card, ex, fig = h.fr, h.g, h.near, h.card, h.ex, h.fig
    F = lambda n, has: fig('ch09_detail', n, has)
    C = []
    T1, T2, T3, T4, T5, T6 = (t for t, _ in TOPICS)
    q = lambda x: f'{x.numerator}/{x.denominator}' if x.denominator != 1 else str(x.numerator)   # a Fraction as a/b

    # the standard sample spaces, built once
    DICE = list(product(range(1, 7), repeat=2))
    RANKS = ['A'] + [str(i) for i in range(2, 11)] + ['J', 'Q', 'K']
    DECK = [(r, s) for s in 'HDSC' for r in RANKS]          # H, D red; S, C black
    red = lambda c: c[1] in 'HD'
    P = lambda good, space: Fr(sum(1 for o in space if good(o)), len(space))

    # ---------------- Experiment, sample space and events ----------------
    s1 = [a + b for a, b in permutations('QHR', 2)]
    C.append(card('c9-terms', T1,
        'Random experiment, outcome, trial and sample space: what does each word mean?',
        '<b>Random experiment</b>: more than one possible outcome, and the result cannot be predicted in advance.<br>'
        '<b>Outcome</b>: one result. <b>Trial</b>: one performance of an experiment that is repeated.<br>'
        '<b>Sample space S</b>: the set of ALL possible outcomes (the universal set of the experiment).',
        ex('A girl has a ₹1, a ₹2 and a ₹5 coin. She takes out two coins one after the other. Write the sample space. (Book Ex 1)',
           ['Call the coins Q = ₹1, H = ₹2, R = ₹5',
            '"One after the other" ⇒ order matters, so QH and HQ are different outcomes',
            f'S = {{{", ".join(s1)}}}'],
           f'S has {near(len(s1), 6)} outcomes'),
        note='S can be infinite: the number of accidents on a road in a year is {0, 1, 2, …}.'))
    S3 = [''.join(t) for t in product('HT', repeat=3)]
    E3 = [o for o in S3 if o.count('H') >= 2]
    C.append(card('c9-event', T1,
        'What is an event? Which events are called impossible and sure?',
        'An <b>event</b> is a subset of the sample space (one or more outcomes).<br>∅ = the <b>impossible</b> event · S itself = the <b>sure</b> event.<br>An event E occurs when the outcome of the experiment is an element of E.',
        ex('A coin is tossed 3 times. Write the event E = "at least two heads" as a set.',
           [f'S has 2<sup>3</sup> = {len(S3)} outcomes: {", ".join(S3)}',
            'Keep the outcomes with 2 or 3 heads'],
           f'E = {{{", ".join(sorted(E3, key=lambda o: -o.count("H")))}}} ⊆ S ({len(E3)} outcomes)'),
        note='S depends on what you record: 3 tosses give 8 sequences, but only {0, 1, 2, 3} if you record the number of heads.'))
    n_tree = 7 + 6
    C.append(card('c9-tree', T1,
        'A two-stage experiment where the second step depends on the first: how do you list and count S?',
        'Draw a <b>tree diagram</b>: one branch for each first result, then the outcomes that can follow it.<br>n(S) = the number of end points (add the branches).',
        ex('A bag has 3 blue and 4 white balls. Toss a coin: on Head draw a ball, on Tail throw a die. Describe S. (Book Ex 2)',
           ['Head → one of B<sub>1</sub>, B<sub>2</sub>, B<sub>3</sub>, W<sub>1</sub> … W<sub>4</sub>: 7 outcomes HB<sub>1</sub> … HW<sub>4</sub>',
            'Tail → one of 1 … 6 on the die: 6 outcomes T1 … T6',
            f'Total = 7 + 6 = {near(n_tree, 13)}'],
           f'S = {{HB<sub>1</sub>, HB<sub>2</sub>, HB<sub>3</sub>, HW<sub>1</sub>, …, HW<sub>4</sub>, T1, …, T6}}: {n_tree} outcomes'),
        fig=F(0, 'Tree diagram')))

    # ---------------- Dice, coins and cards ----------------
    bulbs = [''.join(t) for t in product('DN', repeat=3)]
    C.append(card('c9-count', T2,
        'How many outcomes for n coins (or n tosses), for n dice, and for drawing 1 or 2 cards?',
        f'n coins / n tosses: 2<sup>n</sup> · n dice: 6<sup>n</sup> (1, 2, 3 dice: {6}, {6 ** 2}, {6 ** 3})<br>1 card: 52 · 2 cards together: <sup>52</sup>C<sub>2</sub> = {len(list(combinations(range(52), 2)))}',
        ex('3 bulbs are tested; each is defective (D) or non-defective (N). Write S. (CYP 9.1)',
           ['Each bulb has 2 results, so there are 2 × 2 × 2 = 2<sup>3</sup> outcomes',
            f'S = {{{", ".join(bulbs)}}}'],
           f'{near(len(bulbs), 8)} outcomes')))
    s7 = P(lambda o: sum(o) == 7, DICE); dbl = P(lambda o: o[0] == o[1], DICE); s10 = P(lambda o: sum(o) >= 10, DICE)
    ways = [sum(1 for o in DICE if sum(o) == s) for s in range(2, 13)]
    assert ways == [6 - abs(s - 7) for s in range(2, 13)]
    C.append(card('c9-dice', T2,
        'Two dice: how many ways give each sum from 2 to 12? How many doublets?',
        f'Sums 2 … 12: {", ".join(map(str, ways))} ways (= 6 − |s − 7|; sum 7 is the most likely). Total 36.<br>Doublets (1,1) … (6,6): 6.',
        ex('Two dice are thrown. Find P(sum 7), P(doublet) and P(sum ≥ 10).',
           [f'Sum 7: {ways[5]} cells ⇒ {ways[5]}/36 = {q(s7)}',
            f'Doublets: 6 cells ⇒ 6/36 = {q(dbl)}',
            f'Sum ≥ 10: {ways[8]} + {ways[9]} + {ways[10]} = {sum(ways[8:])} cells ⇒ {sum(ways[8:])}/36 = {q(s10)}'],
           f'{q(s7)}, {q(dbl)}, {q(s10)}'),
        fig=F(1, 'Two dice')))
    kh = [c for c in DECK if c[0] == 'K' or c[1] == 'H']
    pn = P(lambda c: not (c[0] == 'K' or c[1] == 'H'), DECK)
    C.append(card('c9-deck', T2,
        'A pack of 52 cards: suits, colours, face cards and number cards?',
        '4 suits × 13: ♥ hearts, ♦ diamonds (red, 26) · ♠ spades, ♣ clubs (black, 26).<br>Each suit: A, 2–10, J, Q, K · 4 aces · <b>12 face cards</b> (J, Q, K) · 36 number cards (2–10).',
        ex('A card is drawn from a well-shuffled pack. Find P(neither a king nor a heart). (Book MCQ Q1)',
           [f'Kings or hearts = 4 + 13 − 1 (king of hearts) = {len(kh)}',
            f'Neither = 52 − {len(kh)} = {52 - len(kh)}',
            f'P = {52 - len(kh)}/52 = {q(pn)}'],
           f'{q(near(pn, 9 / 13))} (b)'),
        note='Face cards are J, Q, K only (12 of them); the ace is not a face card.'))

    # ---------------- Probability of an event ----------------
    primes = [n for n in range(2, 31) if all(n % d for d in range(2, int(n ** 0.5) + 1))]
    pp = Fr(len(primes), 30)
    C.append(card('c9-classical', T3,
        'Classical probability of an event E, and the limits of any probability?',
        f'P(E) = {fr("n(E)", "n(S)")} = {fr("favourable outcomes", "total outcomes")} &nbsp;(equally likely outcomes)<br>'
        '0 ≤ P(E) ≤ 1 · P(∅) = 0 · P(S) = 1 · P(E) = the sum of the probabilities of its outcomes',
        ex('A number is chosen from 1, 2, …, 30. Find P(it is a prime). (Book Q17)',
           [f'Primes: {", ".join(map(str, primes))} ⇒ n(E) = {len(primes)}',
            f'P = {len(primes)}/30'],
           q(near(pp, 1 / 3)))))
    le5 = sum(1 for o in product(range(1, 7), repeat=3) if sum(o) <= 5)
    p16 = 1 - Fr(le5, 216)
    C.append(card('c9-complement', T3,
        'Complement of A ("not A"): what is it, and what is P(A′)?',
        'A′ = every outcome of S that is NOT in A. &nbsp;<b>P(A′) = 1 − P(A)</b><br>A and A′ are mutually exclusive and exhaustive.',
        ex('Three dice are thrown. Find P(total ≥ 6). (Book Q16)',
           ['n(S) = 6<sup>3</sup> = 216. Count the complement "total ≤ 5" instead',
            f'Total 3: 1 way, total 4: 3 ways, total 5: 6 ways ⇒ {le5} outcomes',
            f'P = 1 − {le5}/216 = {216 - le5}/216'],
           q(near(p16, 103 / 108))),
        note='Use the complement when the event has many cases and its opposite has few ("at least", "total ≥").'))

    # ---------------- Types of events ----------------
    pe, pf = 0.9, 0.85
    C.append(card('c9-indep', T4,
        'When are two events independent? Give the test.',
        'The chance of one is not affected by whether the other happens.<br><b>A, B independent ⇔ P(A ∩ B) = P(A) × P(B)</b> &nbsp;(⇔ P(A|B) = P(A))',
        ex('Two radar screens detect a missile with probabilities 0.9 and 0.85, independently. Find P(both detect) and P(at least one detects). (Book)',
           [f'P(both) = 0.9 × 0.85 = {g(near(pe * pf, 0.765))}',
            f'P(neither) = (1 − 0.9)(1 − 0.85) = 0.1 × 0.15 = {g((1 - pe) * (1 - pf))}',
            f'P(at least one) = 1 − {g((1 - pe) * (1 - pf))} = {g(near(1 - (1 - pe) * (1 - pf), 0.985))}'],
           f'{g(pe * pf)} and {g(1 - (1 - pe) * (1 - pf))}'),
        note='Coin and die, or two tosses of a coin, are independent: separate experiments.'))
    Q2 = Fr(3, 51); sp2 = Fr(13, 52) * Fr(12, 51); q2 = Fr(4, 52)
    two = list(permutations(range(52), 2))                    # ordered draws without replacement: check by listing
    isQ = lambda i: DECK[i][0] == 'Q'
    assert Fr(sum(1 for a, b in two if isQ(a) and isQ(b)), sum(1 for a, b in two if isQ(a))) == Q2
    assert Fr(sum(1 for a, b in two if isQ(b)), len(two)) == q2
    C.append(card('c9-dep', T4,
        'Drawing two items WITHOUT replacement: independent or dependent? How do you find P(both)?',
        'Dependent: the first draw changes what is left.<br>P(A ∩ B) = P(A) × P(B|A): for the 2nd draw reduce BOTH the favourable count and the total.',
        ex('Two cards are drawn one after another without replacement. Find (a) P(2nd is a queen | 1st is a queen) (b) P(both spades). (c) Are the draws independent? (Book Case 4)',
           [f'(a) 3 queens are left among 51 cards ⇒ 3/51 = {q(near(Q2, 1 / 17, 1e-6))}',
            f'(b) 13/52 × 12/51 = {sp2.numerator * 13}/{sp2.denominator * 13} = {q(near(sp2, 13 / 221, 1e-6))}',
            f'(c) P(2nd Q | 1st Q) = {q(Q2)} but P(2nd Q) = 4/52 = {q(q2)}: they differ'],
           f'(a) {q(Q2)} (b) 13/221 = {q(sp2)} (c) dependent'),
        trap='Without replacement: reduce both the favourable count and the total for the second draw.'))
    le12 = sum(1 for o in DICE if sum(o) <= 12); lt12 = sum(1 for o in DICE if sum(o) < 12)
    C.append(card('c9-impsure', T4,
        'Impossible event and sure event: their probabilities and how to spot them?',
        '<b>Impossible</b>: can never happen, event = ∅, P = 0 (7 on a die).<br><b>Sure</b>: always happens, event = S, P = 1 (a number ≤ 6 on a die).',
        ex('Two dice are rolled. Is "sum ≤ 12" a sure event? Is "sum &lt; 12" a sure event? (CYP 9.2)',
           [f'Sum ≤ 12: {le12} of the 36 outcomes ⇒ P = {q(Fr(le12, 36))} ⇒ sure',
            f'Sum &lt; 12: {lt12} of 36 (the outcome (6, 6) gives 12) ⇒ P = {q(Fr(lt12, 36))}, not sure'],
           '"Sum ≤ 12" is sure; "sum &lt; 12" is not (the book key for CYP 9.2 wrongly calls "sum &lt; 12" sure)'),
        note='Book cases: a 92% student and cut-offs of 95%+ ⇒ admission is impossible; at most 2 defects with rejection at 3 ⇒ acceptance is sure.'))
    kids = ['b1', 'b2', 'g1', 'g2', 'g3', 'g4', 'g5']
    pairs = list(combinations(kids, 2))
    A = {p for p in pairs if all(k[0] == 'g' for k in p)}
    B = {p for p in pairs if sorted(k[0] for k in p) == ['b', 'g']}
    Cc = {p for p in pairs if any(k[0] == 'b' for k in p)}
    pA, pB, pC = (Fr(len(x), len(pairs)) for x in (A, B, Cc))
    C.append(card('c9-me', T4,
        'Mutually exclusive events: definition and the addition rule for them?',
        'They cannot happen together: <b>A ∩ B = ∅</b>, so <b>P(A ∪ B) = P(A) + P(B)</b>.<br>ME events need not be complements of each other.',
        ex('From 2 boys and 5 girls two children are chosen. A = both girls, B = one boy and one girl, C = at least one boy. Find P(A), P(B), P(C) and the ME pairs. (Book Q18)',
           [f'n(S) = <sup>7</sup>C<sub>2</sub> = {len(pairs)}',
            f'P(A) = <sup>5</sup>C<sub>2</sub>/21 = {q(near(pA, 10 / 21, 1e-6))} · P(B) = (2 × 5)/21 = {q(pB)} · P(C) = 1 − P(A) = {q(near(pC, 11 / 21, 1e-6))}',
            f'A ∩ B = ∅, A ∩ C = ∅, but B ∩ C = B (B lies inside C)'],
           f'{q(pA)}, {q(pB)}, {q(pC)}; ME pairs (A, B) and (A, C)'),
        trap='If P(A) + P(B) &gt; 1, A and B cannot be mutually exclusive.'))
    pa19 = 1 / (1 + Fr(3, 2) + Fr(3, 4))
    C.append(card('c9-exh', T4,
        'Exhaustive events: definition? What is special when events are mutually exclusive AND exhaustive?',
        'Exhaustive: together they fill the sample space, <b>A ∪ B ∪ … = S</b> (they may overlap).<br>ME + exhaustive: exactly one of them happens, so <b>P(A) + P(B) + … = 1</b>.',
        ex('A, B, C are mutually exclusive and exhaustive, P(B) = (3/2)P(A) and P(C) = ½P(B). Find P(A). (Book Q19)',
           ['P(C) = ½ × (3/2)P(A) = (3/4)P(A)',
            'P(A) + (3/2)P(A) + (3/4)P(A) = 1 ⇒ (13/4)P(A) = 1'],
           f'P(A) = {q(near(pa19, 4 / 13, 1e-6))}'),
        note='Success and failure are ME and exhaustive: P(failure) = 1 − p, P(neither) = 0.',
        trap='ME events need not be complements; exhaustive events may overlap.'))
    die = range(1, 7)
    Ae, Bp = {2, 4, 6}, {2, 3, 5}
    pab, pa_pb = Fr(len(Ae & Bp), 6), Fr(len(Ae), 6) * Fr(len(Bp), 6)
    C.append(card('c9-me-ind', T4,
        'Mutually exclusive vs independent: what is the difference? Can ME events be independent?',
        'ME is about <b>sets</b>: no common outcome (A ∩ B = ∅).<br>Independent is about <b>probabilities</b>: P(A ∩ B) = P(A)P(B).<br>ME events with non-zero probabilities are always <b>dependent</b> (P(A ∩ B) = 0 ≠ P(A)P(B)).',
        ex('A die is thrown once. A = even number, B = prime number. Are A and B (a) independent (b) mutually exclusive? (Book Practice Q7)',
           [f'A = {{2, 4, 6}}, B = {{2, 3, 5}}, A ∩ B = {{{", ".join(map(str, sorted(Ae & Bp)))}}}',
            f'(a) P(A ∩ B) = {q(pab)} but P(A)P(B) = ½ × ½ = {q(pa_pb)} ⇒ not independent',
            '(b) A ∩ B is not empty (the outcome 2) ⇒ not ME'],
           'Neither independent nor mutually exclusive'),
        note='Memory hook: ME = "can\'t meet" (no overlap) · independent = "don\'t care" (multiply).'))

    # ---------------- Addition and working rules ----------------
    n9 = 28 + 16 - 10; p9 = Fr(n9, 40)
    C.append(card('c9-add', T5,
        'Addition rule: P(A ∪ B) = ?',
        '<b>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</b> &nbsp;(subtract the overlap, counted twice)<br>For ME events P(A ∩ B) = 0, so P(A ∪ B) = P(A) + P(B).',
        ex('40 students: 28 play cricket, 16 football, 10 both. Find P(a student chosen at random plays at least one game). (Book MCQ Q9)',
           [f'n(C ∪ F) = 28 + 16 − 10 = {n9}',
            f'P = {n9}/40'],
           f'{q(near(p9, 17 / 20, 1e-6))} (a)'),
        note='"Or", "at least one of the two" ⇒ union ⇒ the addition rule.'))
    both21 = 0.44 + 0.24 - 0.60
    C.append(card('c9-add-both', T5,
        'Given P(A), P(B) and P(A ∪ B), how do you find P(A ∩ B)?',
        'Turn the addition rule round: <b>P(A ∩ B) = P(A) + P(B) − P(A ∪ B)</b>',
        ex('At a dentist, P(cleaning) = 0.44, P(filling) = 0.24, P(cleaning or filling) = 0.60. Find P(both). (Book Q21)',
           [f'P(C ∩ F) = 0.44 + 0.24 − 0.60'],
           f'{g(near(both21, 0.08))} (8% have both)')))
    only14, ex14 = 70 - 25, 70 + 40 - 2 * 25
    C.append(card('c9-only', T5,
        'P(only A) and P(exactly one of A, B) = ?',
        'Only A = <b>P(A) − P(A ∩ B)</b><br>Exactly one = P(A) + P(B) − 2P(A ∩ B) = P(A ∪ B) − P(A ∩ B)',
        ex('70% like Maths, 40% like Science, 25% like both. P(likes only Maths)? (a) 25% (b) 45% (c) 30% (d) 15% (Book MCQ Q14)',
           [f'Only Maths = 70% − 25% = {near(only14, 45)}%',
            f'(For interest: exactly one subject = 70 + 40 − 2 × 25 = {ex14}%)'],
           f'{only14}% (b) (the book key prints (c) 30%)'),
        fig=F(3, 'Four regions')))
    nDB = 80 + 65 - 35; pn26 = Fr(200 - nDB, 200)
    C.append(card('c9-neither', T5,
        'P(neither A nor B) = ?',
        '<b>Neither = 1 − P(A ∪ B)</b> = 1 − [P(A) + P(B) − P(A ∩ B)] &nbsp;(the region outside both circles)',
        ex('200 patients: diabetes 80, high BP 65, both 35. Find P(a patient has neither). (Book Case 2)',
           [f'n(D ∪ B) = 80 + 65 − 35 = {nDB}',
            f'Neither = 200 − {nDB} = {200 - nDB} ⇒ {200 - nDB}/200'],
           f'{q(pn26)} = {g(near(float(pn26), 0.45))}')))
    p8 = 1 - Fr(1, 8); p15 = (1 - 0.35) ** 2
    C.append(card('c9-atleast', T5,
        'P(at least one) = ?',
        '<b>At least one = 1 − P(none)</b>. For independent trials, P(none) = (1 − p<sub>1</sub>)(1 − p<sub>2</sub>)…',
        ex('A coin is tossed 3 times. Find P(at least one head). (a) 1/8 (b) 3/8 (c) 7/8 (d) 1/2 (Book MCQ Q8)',
           ['P(none) = P(no head at all) = P(TTT) = 1/8',
            'P = 1 − 1/8'],
           f'{q(near(p8, 7 / 8, 1e-6))} (c)'),
        note=f'P(success) = 0.35 per trial: P(no success in 2 independent trials) = 0.65<sup>2</sup> = {g(near(p15, 0.4225))} (MCQ Q15).'))
    pairs52 = list(combinations(range(52), 2))
    blk = lambda i: not red(DECK[i]); kg = lambda i: DECK[i][0] == 'K'
    nb = sum(1 for a, b in pairs52 if blk(a) and blk(b)); nk = sum(1 for a, b in pairs52 if kg(a) and kg(b))
    nbk = sum(1 for a, b in pairs52 if blk(a) and blk(b) and kg(a) and kg(b))
    p20 = Fr(sum(1 for a, b in pairs52 if (blk(a) and blk(b)) or (kg(a) and kg(b))), len(pairs52))
    assert p20 == Fr(nb + nk - nbk, len(pairs52))
    C.append(card('c9-2cards', T5,
        'Two cards drawn together: how do you count n(S) and the favourable cases for "this or that"?',
        f'n(S) = <sup>52</sup>C<sub>2</sub>; favourable = choose from each group with <sup>n</sup>C<sub>r</sub>, then use the addition rule and <b>subtract the overlap</b>.',
        ex('Two cards are drawn together from a pack of 52. Find P(both black or both kings). (Book Q20)',
           [f'n(S) = <sup>52</sup>C<sub>2</sub> = {len(pairs52)}',
            f'Both black: <sup>26</sup>C<sub>2</sub> = {nb}; both kings: <sup>4</sup>C<sub>2</sub> = {nk}; both black kings (♠K, ♣K): {nbk}',
            f'P = ({nb} + {nk} − {nbk})/{len(pairs52)} = {nb + nk - nbk}/{len(pairs52)}'],
           f'{q(near(p20, 55 / 221, 1e-6))} (the book prints 331/1326: it adds the overlap instead of subtracting it)')))

    # ---------------- Conditional probability ----------------
    Fset = [o for o in S3 if o[0] == 'T']; Eset = [o for o in S3 if o.count('H') >= 2]
    pEF = Fr(len([o for o in Fset if o in Eset]), len(Fset))
    C.append(card('c9-cond', T6,
        'Conditional probability of E given F: formula?',
        f'P(E|F) = {fr("P(E ∩ F)", "P(F)")} = {fr("n(E ∩ F)", "n(F)")}, &nbsp;P(F) ≠ 0<br>F has happened, so F becomes the new sample space.',
        ex('Three coins are tossed. E = at least two heads, F = the first coin shows a tail. Find P(E) and P(E|F). (Book)',
           [f'E = {{{", ".join(Eset)}}} ⇒ P(E) = {len(Eset)}/8 = {q(Fr(len(Eset), 8))}',
            f'F = {{{", ".join(Fset)}}}; E ∩ F = {{{", ".join(o for o in Fset if o in Eset)}}}',
            f'P(E|F) = n(E ∩ F)/n(F) = 1/{len(Fset)}'],
           f'P(E) = {q(near(Fr(len(Eset), 8), 0.5))}, P(E|F) = {q(near(pEF, 0.25))}'),
        fig=F(5, 'dashed box'),
        note='Knowing F changed the chance of E from 1/2 to 1/4, so E and F are not independent.'))
    fam = ['bb', 'bg', 'gb', 'gg']
    Fb = [o for o in fam if 'b' in o]; pbb = Fr(1, len(Fb))
    C.append(card('c9-reduced', T6,
        'How can you find P(E|F) without the formula, by counting?',
        'Cut the sample space down to F. Then P(E|F) = (outcomes of F that are also in E) ÷ (outcomes in F).',
        ex('A family has two children. Given that at least one is a boy, find P(both are boys). (Book)',
           [f'S = {{{", ".join(fam)}}}; F = at least one boy = {{{", ".join(Fb)}}}',
            'E ∩ F = {bb}',
            f'P(E|F) = 1/{len(Fb)} (check: (1/4) ÷ (3/4))'],
           q(near(pbb, 1 / 3, 1e-6))),
        note='The answer is not 1/2: the condition leaves 3 equally likely families, not 2.'))
    p_sa = Fr(20, 40)
    C.append(card('c9-given', T6,
        'In P(B|A), which number goes in the denominator?',
        'The event <b>after the bar</b> (the "given") goes DOWN: P(B|A) = n(A ∩ B) ÷ n(A).',
        ex('Of 100 car buyers, 40 bought alarms, 30 bucket seats, 20 both. A buyer bought an alarm. Find P(he also bought bucket seats). (CYP 9.3 Q1)',
           ['Given = alarm ⇒ divide by n(alarm) = 40',
            'P(seats | alarm) = 20/40'],
           g(near(float(p_sa), 0.5))),
        note='Memory hook: "given goes down". Dividing by 30 (the seats) would answer P(alarm | seats).'))
    pm = 0.41 / 0.86
    C.append(card('c9-table', T6,
        'Conditional probability from a two-way table: what do you divide by?',
        'P(row | column) = (the cell) ÷ (the <b>total of the given column</b>); likewise for a given row.',
        ex('Joint probabilities: male with pets 0.41, male without 0.08, female with pets 0.45, female without 0.06. A person owns a pet: find P(male). (CYP 9.3 Q2)',
           [f'Pet column total = 0.41 + 0.45 = {g(0.41 + 0.45)}',
            f'P(male | pet) = 0.41 ÷ 0.86 = {g(near(pm, 0.477, 0.0006), 3)}'],
           f'≈ {g(pm, 3)} ({g(pm * 100, 1)}%)'),
        trap='In a two-way table divide by the total of the GIVEN row or column, not by the grand total.'))
    p8y = 0.3 * 0.4; p22 = Fr(5, 100) * Fr(9, 10)
    C.append(card('c9-mult', T6,
        'Multiplication rule: P(E ∩ F) = ?',
        '<b>P(E ∩ F) = P(F) · P(E|F) = P(E) · P(F|E)</b><br>For independent events it becomes P(E) · P(F).',
        ex('30% of drivers are young; P(accident | young) = 0.4. Find P(a driver is young and has an accident). (Book Practice Q8)',
           [f'P(Y ∩ A) = P(Y) × P(A|Y) = 0.3 × 0.4'],
           g(near(p8y, 0.12))),
        note=f'Same idea (Book Q22): 5% of bulbs defective, P(fails test | defective) = 0.9 ⇒ 0.05 × 0.9 = {g(float(p22), 3)} = {q(near(p22, 9 / 200, 1e-6))}.'))
    pMD, pM, pMxD = Fr(25, 40), 0.55, 0.55 * 0.40
    cs3 = (0.3 / 0.5, 0.6 * 0.5)
    C.append(card('c9-cond-ind', T6,
        'How does conditional probability show whether two events are independent?',
        'Independent ⇔ <b>P(E|F) = P(E)</b> (knowing F changes nothing) ⇔ P(E ∩ F) = P(E)P(F).',
        ex('100 students: Music 55, Dance 40, both 25. Find P(M|D). Are M and D independent? (Book Case 1)',
           [f'P(M|D) = 25/40 = {q(pMD)} = {g(near(float(pMD), 0.625), 3)}',
            f'P(M) = 0.55 ≠ {g(float(pMD), 3)}; also P(M)P(D) = 0.55 × 0.40 = {g(pMxD)} ≠ P(M ∩ D) = 0.25'],
           f'P(M|D) = {q(pMD)}; not independent'),
        note=f'Case 3: P(C) = 0.6, P(F) = 0.5, P(C ∩ F) = 0.3 ⇒ P(C|F) = {g(cs3[0])} = P(C) and 0.6 × 0.5 = {g(cs3[1])} ⇒ independent.'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' 🪤 boxes and the book slips they flag ----------------
    trap, work = h.trap, h.work
    lt = sum(1 for o in DICE if sum(o) < 12)
    C.append(trap('t9-sure', T3,
        work('Two dice are rolled. Is "the sum is less than 12" a sure event?',
             ['The largest sum of two dice is 12', 'So every sum is less than 12', 'P(sum &lt; 12) = 36/36 = 1 ⇒ a sure event']),
        'Less than 12 leaves out 12 itself, and (6, 6) gives exactly 12. "Sum ≤ 12" is the sure event (the book key makes the same slip).',
        f'Sum &lt; 12 in {lt} of the 36 outcomes ⇒ P = {q(Fr(lt, 36))} &lt; 1 ⇒ <b>not a sure event</b>'))
    w4 = 0.3 + 0.4 - 0.3 * 0.4
    C.append(trap('t9-meind', T4,
        work('A and B are mutually exclusive, P(A) = 0.3 and P(B) = 0.4. Find P(A ∪ B). (Book MCQ Q4)',
             ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', 'P(A ∩ B) = P(A) × P(B) = 0.3 × 0.4 = 0.12', f'P(A ∪ B) = 0.3 + 0.4 − 0.12 = {g(w4)}']),
        'Mutually exclusive is not independent: ME events cannot happen together, so P(A ∩ B) = 0, not P(A) × P(B).',
        f'P(A ∩ B) = 0 ⇒ P(A ∪ B) = 0.3 + 0.4 = <b>{g(near(0.3 + 0.4, 0.7))}</b> (b)'))
    w6, r6 = Fr(4, 52) * Fr(4, 52), Fr(4, 52) * Fr(3, 51)
    C.append(trap('t9-norepl', T4,
        work('Two cards are drawn one after another without replacement. Find P(both are aces). (Book MCQ Q6)',
             ['P(1st ace) = 4/52', 'P(2nd ace) = 4/52', f'P(both) = 4/52 × 4/52 = {q(w6)}']),
        'Without replacement the second draw is from 51 cards with only 3 aces left: reduce both the favourable count and the total.',
        f'P(both) = 4/52 × 3/51 = 12/2652 = <b>{q(near(r6, 1 / 221, 1e-6))}</b> (a)'))
    w14 = 70 - 40
    C.append(trap('t9-only', T5,
        work('70% like Maths, 40% like Science, 25% like both. Find P(likes only Maths). (Book MCQ Q14)',
             ['Only Maths = Maths − Science', f'= 70% − 40% = {w14}%']),
        'Only Maths = Maths minus the overlap (both), not minus all of Science. (The book key, (c) 30%, makes this slip.)',
        f'Only Maths = P(M) − P(M ∩ S) = 70% − 25% = <b>{near(70 - 25, 45)}%</b> (b)'))
    w20 = nb + nk
    C.append(trap('t9-overlap', T5,
        work('Two cards are drawn together from a pack of 52. Find P(both black or both kings). (Book Q20)',
             [f'n(S) = <sup>52</sup>C<sub>2</sub> = {len(pairs52)}', f'Both black: <sup>26</sup>C<sub>2</sub> = {nb}; both kings: <sup>4</sup>C<sub>2</sub> = {nk}',
              f'P = ({nb} + {nk})/{len(pairs52)} = {w20}/{len(pairs52)}']),
        f'The {nbk} pair of black kings (♠K, ♣K) is counted in both groups: subtract the overlap. (The book prints {w20}/1326.)',
        f'P = ({nb} + {nk} − {nbk})/{len(pairs52)} = {nb + nk - nbk}/{len(pairs52)} = <b>{q(p20)}</b>'))
    w_tab = 0.41 / 0.49
    C.append(trap('t9-table', T6,
        work('Joint probabilities: male with pets 0.41, male without 0.08, female with pets 0.45, female without 0.06. A person owns a pet: find P(male). (CYP 9.3 Q2)',
             [f'Male total = 0.41 + 0.08 = {g(0.41 + 0.08)}', f'P(male | pet) = 0.41 ÷ 0.49 = {g(w_tab, 3)}']),
        'The given condition is "owns a pet", so divide by the pet column total (0.86), not the male row total. 0.41 ÷ 0.49 is P(pet | male).',
        f'P(male | pet) = 0.41 ÷ (0.41 + 0.45) = 0.41 ÷ 0.86 = <b>{g(near(pm, 0.477, 0.0006), 3)}</b>'))
    w_h, r_h = Fr(35, 65), Fr(35, 80)
    C.append(trap('t9-given', T6,
        work('200 patients: diabetes D = 80, high BP B = 65, both = 35. Find P(B | D). (Book Case 2)',
             ['P(B | D) = n(B ∩ D) ÷ n(B)', f'= 35 ÷ 65 = {q(w_h)}']),
        '"Given goes down": the condition D is the denominator. 35 ÷ 65 is P(D | B).',
        f'P(B | D) = n(B ∩ D) ÷ n(D) = 35 ÷ 80 = <b>{q(near(r_h, 0.4375, 1e-6))}</b> = {g(float(r_h))}'))
    return C
