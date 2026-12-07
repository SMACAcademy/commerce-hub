"""Ch 8 Combinatorics: formula flashcards. Every count below is computed here with math.perm/comb/factorial and, where it is
small enough, checked again by brute force (itertools: list the arrangements or selections and count them); `near` ties it
to the figure the verified Notes (Study-Guides/src/frag/ch08_detail.html) print. Figures are the Notes' own figures (h.fig)."""
from collections import Counter
from itertools import combinations, combinations_with_replacement, permutations, product

CH = 8
TITLE = 'Combinatorics'
UNIT = 'IV'
TOPICS = [
    ('Factorial', '8-1-factorial-notation'),
    ('Counting principles', '8-2-fundamental-principle-of-counting'),
    ('Permutations', '8-3-1-when-all-objects-are-different'),
    ('Restricted arrangements', 'restricted-permutations-the-standard-techniques'),
    ('Identical objects', '8-3-2-when-all-objects-are-not-different-identic'),
    ('Combinations', '8-4-1-properties-all-different-objects'),
    ('Selection problems', 'selection-problems'),
    ('Geometry counts', 'geometry-counting'),
    ('Combinations with repetition', '8-4-2-combinations-with-repetition'),
    ('Select, then arrange', 'mixed-problems-select-first-c-then-arrange-p'),
]

GAPS = {
    'c8-fact': '<b>0! = 1</b>',
    'c8-npr': '<span>(n − r)!</span>',
    'c8-circ': '<b>(n − 1)!/2</b>',
    'c8-places': '<sup>n − m</sup>P<sub>r − m</sub>',
    'c8-alike': '<span>p<sub>1</sub>! p<sub>2</sub>! … p<sub>k</sub>!</span>',
    'c8-grid': '<span>a! b!</span>',
    'c8-ncr': '<span>r! (n − r)!</span>',
    'c8-pascal': '<sup>n + 1</sup>',
    'c8-cratio': '<span>n − r + 1</span>',
    'c8-collinear': ' + 1',
    'c8-diag': '(n − 3)',
}


def cards(h):
    fr, num, near, card, ex = h.fr, h.num, h.near, h.card, h.ex
    m = h.math
    f, P, C_ = m.factorial, m.perm, m.comb
    F = lambda n, has: h.fig('ch08_detail', n, has)
    sP = lambda n, r: f'<sup>{n}</sup>P<sub>{r}</sub>'
    sC = lambda n, r: f'<sup>{n}</sup>C<sub>{r}</sub>'
    N = lambda x: num(x, 0)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8, T9, T10 = (t for t, _ in TOPICS)

    def arr(word):
        """number of different arrangements of all the letters: n!/(p1! p2! ...)"""
        k = f(len(word))
        for c in Counter(word).values():
            k //= f(c)
        return k

    # ---------------- Factorial ----------------
    e1, e2, e3 = f(7) - f(5), f(13) // (f(2) * f(11)), f(11) // f(9)
    C.append(card('c8-fact', T1,
        'What is n!, what is 0!, and how is n! linked to (n − 1)!?',
        'n! = 1 × 2 × 3 × … × n &nbsp;·&nbsp; n! = n(n − 1)! = n(n − 1)(n − 2)! &nbsp;·&nbsp; <b>0! = 1</b><br>'
        'Factorials of negative numbers and fractions are not defined.',
        ex('Evaluate 7! − 5!, 13!/(2! 11!) and 11!/9!.',
           [f'7! − 5! = 7 × 6 × 5! − 5! = (42 − 1) × 5! = 41 × 120 = {N(near(e1, 4920))}',
            f'{fr("13!", "2! 11!")} = {fr("13 × 12 × 11!", "2 × 11!")} = {fr(156, 2)} = {near(e2, 78)}',
            f'{fr("11!", "9!")} = 11 × 10 = {near(e3, 110)}'],
           f'{N(e1)}, {e2}, {e3}'),
        note='0! … 7! = 1, 1, 2, 6, 24, 120, 720, 5040; 8! = 40,320.',
        trap=f'4! + 5! ≠ 9! ({f(4) + f(5)} against {N(f(9))}); cancel factorials before you multiply.'))
    n1 = next(n for n in range(1, 20) if f(n + 1) == 20 * f(n - 1))
    x9 = f(11) // f(9) + f(11) // f(10)
    assert x9 * f(9) * f(10) == f(11) * (f(10) + f(9))      # 1/9! + 1/10! = x/11!, cross-multiplied
    C.append(card('c8-fact-eq', T1,
        'An equation has factorials in it, like (n + 1)! = 20(n − 1)!. How do you solve it?',
        'Write the bigger factorial down to the smaller one, e.g. (n + 1)! = (n + 1)n(n − 1)!, and cancel. '
        'With fractions such as 1/9! + 1/10! = x/11!, multiply through by the largest factorial.',
        ex('Find n if (n + 1)! = 20(n − 1)!.',
           ['(n + 1)n(n − 1)! = 20(n − 1)!',
            '(n + 1)n = 20 = 5 × 4',
            f'n = {near(n1, 4)}'],
           f'n = {n1}'),
        note=f'1/9! + 1/10! = x/11!: multiply by 11! ⇒ x = 11 × 10 + 11 = {near(x9, 121)}.',
        trap='Write the number as a product of consecutive integers (20 = 5 × 4) and read n off.'))
    for n in range(1, 8):
        ev = m.prod(range(2, 2 * n + 1, 2)); od = m.prod(range(1, 2 * n, 2))
        assert ev == 2 ** n * f(n) and od == f(2 * n) // (2 ** n * f(n))
    C.append(card('c8-fact-even', T1,
        'Write 2 · 4 · 6 … (2n) and 1 · 3 · 5 … (2n − 1) using factorials.',
        f'2 · 4 · 6 … (2n) = 2<sup>n</sup> · n! &nbsp;·&nbsp; 1 · 3 · 5 … (2n − 1) = {fr("(2n)!", "2<sup>n</sup> n!")}<br>A run of consecutive numbers: 6 × 7 × 8 × 9 = {fr("9!", "5!")}.',
        ex('Express 1 · 3 · 5 … (2n − 1) in factorials.',
           ['Multiply and divide by the missing even numbers 2 · 4 · … · 2n',
            f'= {fr("(2n)!", "2 · 4 · … · 2n")} and 2 · 4 · … · 2n = (2 × 1)(2 × 2)…(2 × n) = 2<sup>n</sup> n!',
            f'Check n = 3: 1 · 3 · 5 = {1 * 3 * 5} = {fr(f(6), 2 ** 3 * f(3))}'],
           f'{fr("(2n)!", "2<sup>n</sup> n!")}')))

    # ---------------- Counting principles ----------------
    one, each = 3 + 5 + 2, 3 * 5 * 2
    two = 3 * 5 + 5 * 2 + 3 * 2
    C.append(card('c8-sum', T2,
        'Rule of sum and rule of product: when do you add and when do you multiply?',
        '<b>OR → add</b>: task A in m ways or task B in n ways (not both) ⇒ m + n.<br>'
        '<b>AND (then) → multiply</b>: stage 1 in m ways, then stage 2 in n ways ⇒ m × n.',
        ex('There are 3 private companies, 5 mutual fund schemes and 2 banks. In how many ways can one invest in (a) only one entity (b) one entity of each type?',
           [f'(a) one company OR one scheme OR one bank: 3 + 5 + 2 = {near(one, 10)}',
            f'(b) a company AND a scheme AND a bank: 3 × 5 × 2 = {near(each, 30)}'],
           f'(a) {one} (b) {each}'),
        fig=F(0, 'Tree diagram'),
        note=f'(c) two entities of different types: 3 × 5 + 5 × 2 + 3 × 2 = {near(two, 31)} (each pair is AND, the pairs are OR).'))
    d = '01358'
    bf1 = sum(1 for t in permutations(d, 3) if t[0] != '0')
    bf2 = sum(1 for t in product(d, repeat=3) if t[0] != '0')
    C.append(card('c8-box', T2,
        'The box (slot) method for numbers: how does it work?',
        'Draw one box per place. Fill the <b>most restricted</b> box first (the first digit cannot be 0), write the number of choices in each box, then multiply.',
        ex('How many 3-digit numbers can be formed from 0, 1, 3, 5, 8 if (i) no digit is repeated (ii) repetition is allowed?',
           [f'(i) Hundreds: 4 (not 0); tens: 4 (0 is allowed now); units: 3 ⇒ 4 × 4 × 3 = {near(bf1, 48)}',
            f'(ii) Hundreds: 4; tens: 5; units: 5 ⇒ 4 × 5 × 5 = {near(bf2, 100)}'],
           f'(i) {bf1} (ii) {bf2}'),
        trap='The leading digit cannot be 0: fill that box first.'))
    d5 = '02345'
    nums5 = [t for t in permutations(d5) if t[0] != '0']
    end0 = sum(1 for t in nums5 if t[-1] == '0'); end5 = sum(1 for t in nums5 if t[-1] == '5')
    C.append(card('c8-cases', T2,
        'A condition such as "divisible by 5" or "even" decides the last digit. How do you count?',
        'Split into <b>cases</b> by the last digit (fix the restricted places first), count each case with the box method, then <b>add</b> the cases.',
        ex('5-digit numbers are formed from 0, 2, 3, 4, 5 with no repetition. How many are divisible by 5?',
           [f'Ending in 0: the other 4 digits in 4! = {near(end0, 24)} ways',
            f'Ending in 5: first digit not 0 ⇒ 3 × 3! = {near(end5, 18)}',
            f'Total = 24 + 18 = {near(end0 + end5, 42)}'],
           str(end0 + end5)),
        note=f'All such 5-digit numbers: 4 × 4! = {near(len(nums5), 96)}.'))
    rep = [t for t in product('015679', repeat=4) if t[0] == '6' and t[-1] in '05' and 6000 < int(''.join(t)) < 7000]
    norep = [t for t in permutations('015679', 4) if t[0] == '6' and t[-1] in '05']
    C.append(card('c8-range', T2,
        'Numbers "between" two values: what must you check after the box method?',
        'Fix the digits the range forces (e.g. the first digit), count with boxes, then <b>remove the end points</b> if they were counted: "between" leaves them out.',
        ex('How many numbers between 6000 and 7000 can be made from 0, 1, 5, 6, 7, 9 that are divisible by 5, if (i) repetition is allowed (ii) it is not?',
           ['First digit 6; last digit 0 or 5',
            f'(i) 1 × 6 × 6 × 2 = {1 * 6 * 6 * 2}, but this includes 6000 itself ⇒ {near(len(rep), 71)}',
            f'(ii) 1 × 4 × 3 × 2 = {near(len(norep), 24)}'],
           f'(i) {len(rep)} (the book’s key prints 72) (ii) {len(norep)}'),
        trap='6000 is not between 6000 and 7000: take it out.'))

    # ---------------- Permutations ----------------
    p94, eq = P(9, 4), f(8)
    C.append(card('c8-npr', T3,
        'Number of arrangements (permutations) of n different things taken r at a time, no repetition?',
        f'{sP("n", "r")} = n(n − 1)(n − 2)…(n − r + 1) = {fr("n!", "(n − r)!")}<br>{sP("n", 0)} = 1, {sP("n", 1)} = n, {sP("n", "n")} = n!',
        ex('How many 4-digit numbers can be made from the digits 1 to 9 with no repetition? How many words use all the letters of EQUATION?',
           [f'{sP(9, 4)} = 9 × 8 × 7 × 6 = {N(near(p94, 3024))}',
            f'EQUATION has 8 different letters: 8! = {N(near(eq, 40320))}'],
           f'{N(p94)}; {N(eq)}'),
        trap=f'One-way tickets between 21 towns: {sP(21, 2)} = {near(P(21, 2), 420)} (A→B ≠ B→A; the book’s key prints {C_(21, 2)}).'))
    ev = '02468'
    r1 = sum(1 for t in permutations(ev, 4) if t[0] != '0')
    r2 = sum(1 for t in product(ev, repeat=4) if t[0] != '0')
    C.append(card('c8-rep', T3,
        'Arrangements of n different things taken r at a time when repetition IS allowed?',
        'n × n × … × n = <b>n<sup>r</sup></b> (each of the r places can be filled in n ways)',
        ex('How many 4-digit numbers have every digit even if (i) no digit is repeated (ii) repetition is allowed?',
           ['Even digits 0, 2, 4, 6, 8; the thousands place cannot be 0 ⇒ 4 ways',
            f'(i) 4 × {sP(4, 3)} = 4 × {P(4, 3)} = {near(r1, 96)}',
            f'(ii) 4 × 5 × 5 × 5 = {near(r2, 500)}'],
           f'(i) {r1} (ii) {r2}'),
        note=f'5 true/false questions: 2<sup>5</sup> = {2 ** 5} answer sequences; if nobody gets all right, at most {near(2 ** 5 - 1, 31)} students. 6 MCQs with 4 choices: 4<sup>6</sup> = {N(near(4 ** 6, 4096))}.'))
    n4 = next(n for n in range(4, 30) if P(n, 4) == 20 * P(n, 2))
    rr = [r for r in range(1, 6) if P(5, r) == 2 * P(6, r - 1)]
    C.append(card('c8-npr-eq', T3,
        f'How do you solve an equation such as {sP("n", 4)} = 20 · {sP("n", 2)}? Which rules help?',
        f'Write each P as n!/(n − r)!, cancel, and solve.<br>Useful: {sP("n", "r")} = n · {sP("n − 1", "r − 1")} &nbsp;·&nbsp; {sP("n", "n")} = 2 · {sP("n", "n − 2")} &nbsp;·&nbsp; {sP("n − 1", "r")} + r · {sP("n − 1", "r − 1")} = {sP("n", "r")}',
        ex(f'Find n if {sP("n", 4)} = 20 · {sP("n", 2)} (n &gt; 4).',
           [f'{fr("n!", "(n − 4)!")} = 20 × {fr("n!", "(n − 2)!")} ⇒ (n − 2)(n − 3) = 20',
            '20 = 5 × 4 ⇒ n − 2 = 5',
            f'n = {near(n4, 7)}'],
           f'n = {n4}'),
        trap=f'Reject roots that break r ≤ n: {sP(5, "r")} = 2 · {sP(6, "r − 1")} gives r = 10 or 3; r ≤ 5 ⇒ r = {rr[0]}.'))
    k14 = f(14)
    C.append(card('c8-circ', T3,
        'Arrangements of n different things in a circle? And for a necklace or garland?',
        'Circle: <b>(n − 1)!</b> (fix one, arrange the rest; only relative order matters).<br>Necklace / garland (clockwise = anticlockwise): <b>(n − 1)!/2</b>',
        ex('In how many ways can 15 children sit on a merry-go-round, relative to one another? (Book MCQ)',
           ['Circle of 15 ⇒ (15 − 1)!',
            f'14! = {N(k14)}'],
           '14!'),
        note=f'Necklace of 6 different beads: 5!/2 = {f(5) // 2}.'))

    # ---------------- Restricted arrangements ----------------
    sun = list(permutations('SUNDAY'))
    sS = sum(1 for t in sun if t[0] == 'S'); sSY = sum(1 for t in sun if t[0] == 'S' and t[-1] != 'Y')
    C.append(card('c8-fix', T4,
        'Arrangements of n different letters that begin with a given letter? That begin with S but do not end with Y?',
        'Begin with a given letter: fix it ⇒ <b>(n − 1)!</b><br>Begin with S, not end with Y: (begin with S) − (begin with S and end with Y) = <b>(n − 1)! − (n − 2)!</b>',
        ex('How many arrangements of SUNDAY are there (a) in all (b) beginning with S (c) beginning with S but not ending with Y?',
           [f'(a) 6 different letters: 6! = {near(len(sun), 720)}',
            f'(b) fix S: 5! = {near(sS, 120)}',
            f'(c) 5! − 4! = 120 − 24 = {near(sSY, 96)}'],
           f'{len(sun)}, {sS}, {sSY}')))
    V = set('AIE')
    fr7 = list(permutations('FRAGILE'))
    def together(t):
        pos = [i for i, c in enumerate(t) if c in V]
        return pos[-1] - pos[0] == 2
    tog = sum(1 for t in fr7 if together(t))
    C.append(card('c8-glue', T4,
        'k particular things must be together. And if they must NOT all be together?',
        'Glue the k into one block: (n − k + 1) units ⇒ <b>(n − k + 1)! × k!</b> (k! = arrangements inside the block).<br>Not all together = <b>n! − (n − k + 1)! k!</b>',
        ex('FRAGILE has 7 different letters with vowels A, I, E. In how many arrangements are (i) all the vowels together (ii) the vowels never all together?',
           [f'(i) (AIE) + F, R, G, L = 5 units: 5! × 3! = 120 × 6 = {near(tog, 720)}',
            f'(ii) 7! − 5! × 3! = 5040 − 720 = {N(near(len(fr7) - tog, 4320))}'],
           f'(i) {tog} (ii) {N(len(fr7) - tog)}'),
        trap='Do not forget the × k! for the order inside the block.'))
    gaps = sum(1 for pos in combinations(range(10), 4) if all(b - a > 1 for a, b in zip(pos, pos[1:]))) * f(4) * f(6)
    togs = f(7) * f(4)
    C.append(card('c8-gap', T4,
        'No two of k particular things may sit together. Method and formula?',
        f'<b>Gap method</b>: arrange the other (n − k) first; they leave (n − k + 1) gaps; put the k into gaps ⇒ <b>(n − k)! × {sP("n − k + 1", "k")}</b>',
        ex('6 brothers and 4 sisters sit in a row for a photo. In how many ways if (i) all the sisters sit together (ii) no two sisters sit together?',
           [f'(i) block of 4 sisters + 6 brothers = 7 units: 7! × 4! = {N(near(togs, 120960))}',
            f'(ii) brothers in 6! ways ⇒ 7 gaps; sisters into gaps: {sP(7, 4)} = {P(7, 4)}',
            f'6! × {P(7, 4)} = {N(near(gaps, 604800))}'],
           f'(i) {N(togs)} (ii) {N(gaps)}'),
        trap='"Not all together" (total − together) is NOT "no two together" (gap method).'))
    even = sum(1 for t in fr7 if all(t[i] in V for i in (1, 3, 5)))
    odd = sum(1 for t in fr7 if all(c not in V for i, c in enumerate(t) if i % 2 == 1))
    C.append(card('c8-places', T4,
        'Vowels only in the even (or odd) places, or m things in m given places: how do you count?',
        f'Fill the allowed places first (choose and arrange the restricted things in them), then arrange the rest in the remaining places.<br>m things fixed in m given places: {sP("n − m", "r − m")}',
        ex('FRAGILE (vowels A, I, E; consonants F, R, G, L): in how many arrangements are the vowels (i) only in even places (ii) only in odd places?',
           [f'(i) Even places 2, 4, 6 = exactly 3: vowels 3!, consonants 4! ⇒ 6 × 24 = {near(even, 144)}',
            f'(ii) Odd places 1, 3, 5, 7: vowels {sP(4, 3)} = 24, consonants 4! = 24 ⇒ {near(odd, 576)}'],
           f'(i) {even} (ii) {odd}')))

    # ---------------- Identical objects ----------------
    mt = arr('MATHEMATICS')
    C.append(card('c8-alike', T5,
        'Arrangements of n things when p<sub>1</sub> are alike of one kind, p<sub>2</sub> alike of another, …?',
        f'{fr("n!", "p<sub>1</sub>! p<sub>2</sub>! … p<sub>k</sub>!")} &nbsp;(dividing removes the swaps of identical letters)',
        ex('How many arrangements are there of the letters of MATHEMATICS?',
           ['11 letters: M × 2, A × 2, T × 2, the rest different',
            f'{fr("11!", "2! 2! 2!")} = {fr(N(f(11)), 8)} = {N(near(mt, 4989600))}'],
           N(mt)),
        note=f'COMMERCE: 8!/(2! 2! 2!) = {N(arr("COMMERCE"))} · AGAIN: 5!/2! = {arr("AGAIN")}.'))
    asn = arr('ASSASSINATION')
    tg = arr('ASSASSINATION'.replace('S', '') + 'X')   # SSSS glued into one block X: 10 units
    C.append(card('c8-alike-tog', T5,
        'Identical letters must stay together (or must not all be together). How do you count?',
        'Treat the group as ONE letter, then use n!/(p<sub>1</sub>! …) on the new list. Not all together = all arrangements − together.',
        ex('ASSASSINATION has 13 letters (A × 3, S × 4, I × 2, N × 2). In how many arrangements are the four S’s (i) together (ii) not together?',
           [f'All: {fr("13!", "3! 4! 2! 2!")} = {N(near(asn, 10810800))}',
            f'(i) SSSS as one letter ⇒ 10 units, A × 3, I × 2, N × 2: {fr("10!", "3! 2! 2!")} = {N(near(tg, 151200))}',
            f'(ii) {N(asn)} − {N(tg)} = {N(near(asn - tg, 10659600))}'],
           f'(i) {N(tg)} (ii) {N(asn - tg)}'),
        trap='Inside the block the four S’s are identical: there is no × 4! here.'))
    def paths(a, b):
        W = [[1] * (b + 1) for _ in range(a + 1)]
        for i in range(1, a + 1):
            for j in range(1, b + 1):
                W[i][j] = W[i - 1][j] + W[i][j - 1]
        return W[a][b]
    pq, p2 = paths(6, 5), paths(6, 3)
    C.append(card('c8-grid', T5,
        'Number of shortest grid paths using a steps right and b steps up?',
        f'{fr("(a + b)!", "a! b!")} &nbsp;(a path is an arrangement of a → and b ↑, alike among themselves)',
        ex('A boy walks from P to Q using only right or upward steps: 6 right and 5 up. How many paths are there?',
           ['11 steps: 6 alike (→) and 5 alike (↑)',
            f'{fr("11!", "6! 5!")} = {near(pq, 462)}'],
           str(pq)),
        fig=F(1, 'arrangement of'),
        note=f'From (1, 2) to (7, 5): 6 right + 3 up ⇒ 9!/(6! 3!) = {near(p2, 84)}.'))
    rank = sorted(set(permutations('GANIT'))).index(tuple('GANIT')) + 1
    ag = sorted(set(permutations('AGAIN')))
    w49, w50 = ''.join(ag[48]), ''.join(ag[49])
    gt = sum(1 for t in set(permutations('1303232')) if int(''.join(t)) > 2000000)
    C.append(card('c8-rank', T5,
        'Rank of a word in dictionary order: method?',
        'Write the letters in alphabetical order. Count the words that start with each <b>smaller</b> letter (blocks of (n − 1)!), then fix that letter and repeat for the next place. Rank = words before it + 1.',
        ex('Find the rank of GANIT among all the arrangements of its letters in dictionary order.',
           [f'Alphabetical: A, G, I, N, T. Words starting with A: 4! = {f(4)}',
            'Starting GA: GAI _ _ gives 2 words; then GAN _ _ starts with GANIT',
            f'Rank = 24 + 2 + 1 = {near(rank, 27)}'],
           str(rank)),
        note=f'AGAIN (A repeated): A … 4! = 24, G … 12, I … 12 ⇒ 48 words; the 49<sup>th</sup> and 50<sup>th</sup> are {w49} and {w50}. Numbers &gt; 20,00,000 from 1, 3, 0, 3, 2, 3, 2: 120 + 180 = {near(gt, 300)}.'))
    assert (w49, w50) == ('NAAGI', 'NAAIG')

    # ---------------- Combinations ----------------
    hs = C_(25, 2)
    C.append(card('c8-ncr', T6,
        f'Number of selections (combinations) of r things from n different things? How is it linked to {sP("n", "r")}?',
        f'{sC("n", "r")} = {fr("n!", "r! (n − r)!")} = {fr("n(n − 1)…(n − r + 1)", "r!")} &nbsp;·&nbsp; {sP("n", "r")} = {sC("n", "r")} × r!',
        ex('25 students each shake hands once with every other student. How many handshakes are there?',
           ['A handshake X–Y is the same as Y–X: order does not matter ⇒ C',
            f'{sC(25, 2)} = {fr("25 × 24", 2)} = {near(hs, 300)}'],
           str(hs)),
        note=f'If n × {sC(19, 4)} = {sP(19, 4)}, then n = 4! = {P(19, 4) // C_(19, 4)}.'))
    C.append(card('c8-pvc', T6,
        'Permutation or combination? How do you decide?',
        'Ask: <b>does order matter?</b> Yes (posts, digits, words, seats, signals) ⇒ <b>P</b>. No (teams, committees, handshakes, chords, cards) ⇒ <b>C</b>.',
        ex('A committee has 8 members. In how many ways can it choose (i) a sub-committee of 3 (ii) a chairperson, a secretary and a treasurer?',
           [f'(i) a sub-committee is a selection: {sC(8, 3)} = {near(C_(8, 3), 56)}',
            f'(ii) 3 different posts, so order matters: {sP(8, 3)} = 8 × 7 × 6 = {near(P(8, 3), 336)}'],
           f'(i) {C_(8, 3)} (ii) {P(8, 3)}'),
        fig=F(4, 'order important'),
        trap='Committees, teams, cards ⇒ C; posts, digits, seats ⇒ P.'))
    r3 = (18 - 2) // 2
    assert C_(18, r3) == C_(18, r3 + 2) and [r for r in range(17) if C_(18, r) == C_(18, r + 2)] == [r3]
    C.append(card('c8-ncr-prop', T6,
        f'Properties: {sC("n", 0)}, {sC("n", "n")}, {sC("n", "n − r")}, and what {sC("n", "a")} = {sC("n", "b")} tells you?',
        f'{sC("n", 0)} = {sC("n", "n")} = 1 &nbsp;·&nbsp; {sC("n", "r")} = {sC("n", "n − r")} (choosing r = leaving n − r)<br>{sC("n", "a")} = {sC("n", "b")} ⇒ a = b or <b>a + b = n</b>',
        ex(f'If {sC(18, "r")} = {sC(18, "r + 2")}, find {sC("r", 5)}.',
           ['r ≠ r + 2, so r + (r + 2) = 18',
            f'2r = 16 ⇒ r = {near(r3, 8)}',
            f'{sC(8, 5)} = {sC(8, 3)} = {fr("8 × 7 × 6", 6)} = {near(C_(8, 5), 56)}'],
           str(C_(8, 5))),
        note=f'{sC("n", 4)} = {sC("n", 7)} ⇒ n = 4 + 7 = 11.'))
    val = C_(15, 8) + C_(15, 9) - C_(15, 6) - C_(15, 7)
    assert all(C_(n, r) + C_(n, r - 1) == C_(n + 1, r) for n in range(1, 20) for r in range(1, n + 1))
    C.append(card('c8-pascal', T6,
        'Pascal’s rule: what is {a} + {b}?'.format(a=sC('n', 'r'), b=sC('n', 'r − 1')),
        f'{sC("n", "r")} + {sC("n", "r − 1")} = <b>{sC("n + 1", "r")}</b>',
        ex(f'Evaluate {sC(15, 8)} + {sC(15, 9)} − {sC(15, 6)} − {sC(15, 7)}.',
           [f'Pascal: {sC(15, 8)} + {sC(15, 9)} = {sC(16, 9)} and {sC(15, 6)} + {sC(15, 7)} = {sC(16, 7)}',
            f'{sC(16, 9)} = {sC(16, 7)} (9 + 7 = 16)',
            f'So the value is {near(val, 0)}'],
           str(val)),
        note=f'Check: {sC(10, 5)} + {sC(10, 6)} = {C_(10, 5)} + {C_(10, 6)} = {near(C_(11, 6), 462)} = {sC(11, 6)}.'))
    nr = [(n, r) for n in range(1, 40) for r in range(0, n - 1) if 2 * C_(n, r) == C_(n, r + 1) and 3 * C_(n, r + 1) == 2 * C_(n, r + 2)]
    (n14, r4), = nr
    C.append(card('c8-cratio', T6,
        f'The ratio of consecutive combinations {sC("n", "r")} / {sC("n", "r − 1")}?',
        f'{fr(sC("n", "r"), sC("n", "r − 1"))} = {fr("n − r + 1", "r")} &nbsp;(so {fr(sC("n", "r + 1"), sC("n", "r"))} = {fr("n − r", "r + 1")})',
        ex(f'If {sC("n", "r")} : {sC("n", "r + 1")} = 1 : 2 and {sC("n", "r + 1")} : {sC("n", "r + 2")} = 2 : 3, find n and r.',
           [f'{fr("n − r", "r + 1")} = 2 ⇒ n = 3r + 2',
            f'{fr("n − r − 1", "r + 2")} = {fr(3, 2)} ⇒ 2n = 5r + 8',
            f'6r + 4 = 5r + 8 ⇒ r = {near(r4, 4)}, n = {near(n14, 14)}'],
           f'n = {n14}, r = {r4}')))
    c52 = C_(52, 4)
    perf = C_(16, 4) * f(4) * 4
    C.append(card('c8-heritage', T6,
        'Charaka’s 6 tastes and Varāhamihira’s perfumes: which counts did they find?',
        f'Charaka: 6 tastes taken 1, 2, …, 6 at a time = 6 + 15 + 20 + 15 + 6 + 1 = 2<sup>6</sup> − 1 = {2 ** 6 - 1}.<br>'
        f'Varāhamihira: 4 scents from 16 = {sC(16, 4)} = {N(C_(16, 4))}; × 4! orders × 4 proportions = {N(perf)} perfumes.',
        ex('Varāhamihira chose 4 scents out of 16, arranged each group in every order, and used 4 kinds of proportion. How many perfumes is that?',
           [f'Choose 4 of 16: {sC(16, 4)} = {N(near(C_(16, 4), 1820))}',
            f'Arrange each group: × 4! = {N(near(C_(16, 4) * f(4), 43680))}',
            f'4 proportions: × 4 = {N(near(perf, 174720))}'],
           N(perf)),
        note='His column-addition table builds the same numbers: the entry in column k, row m is ' + sC('m + k − 1', 'k') + '.'))
    assert sum(C_(6, k) for k in range(1, 7)) == 63

    # ---------------- Selection problems ----------------
    ex5 = C_(7, 5) * C_(10, 6)
    C.append(card('c8-exact', T7,
        'Selection with "exactly k of one type": method?',
        f'Choose the k from that type AND the rest from the others: <b>{sC("A", "k")} × {sC("B", "r − k")}</b>',
        ex('A team of 11 is chosen from 17 players, of whom only 7 can bowl. How many teams have exactly 5 bowlers?',
           [f'5 of the 7 bowlers: {sC(7, 5)} = {C_(7, 5)}',
            f'6 of the other 10: {sC(10, 6)} = {C_(10, 6)}',
            f'{C_(7, 5)} × {C_(10, 6)} = {N(near(ex5, 4410))}'],
           N(ex5)),
        note=f'With no condition: {sC(17, 11)} = {sC(17, 6)} = {N(near(C_(17, 11), 12376))}.'))
    ppl = list(range(11))   # 0–5 gentlemen, 6–10 ladies
    atl = sum(1 for c in combinations(ppl, 5) if any(x < 6 for x in c) and any(x >= 6 for x in c))
    C.append(card('c8-least', T7,
        '"At least one" in a selection: the quickest method?',
        '<b>At least one = total − none</b> (the complement). For "at least one of each kind", subtract every all-one-kind case.',
        ex('A committee of 5 is chosen from 6 gentlemen and 5 ladies. In how many ways can it have at least 1 gentleman and 1 lady?',
           [f'Total: {sC(11, 5)} = {C_(11, 5)}',
            f'All gentlemen: {sC(6, 5)} = {C_(6, 5)}; all ladies: {sC(5, 5)} = {C_(5, 5)}',
            f'{C_(11, 5)} − 6 − 1 = {near(atl, 455)}'],
           str(atl)),
        note=f'8-character passwords of capitals or digits with at least one digit: 36<sup>8</sup> − 26<sup>8</sup> = {N(near(36 ** 8 - 26 ** 8, 2612282842880))}.',
        trap='Adding many "at least" cases one by one invites double counting: use total − none.'))
    an = C_(17, 9) + C_(17, 6)
    C.append(card('c8-allnone', T7,
        'Some people must go "all together or not at all". How do you count?',
        'Two separate cases, then <b>add</b>: none of them (choose all from the others) + all of them (choose the rest from the others).',
        ex('9 of 20 students are chosen for a tour; 3 particular friends go all together or none of them goes. In how many ways?',
           [f'Case 1, none of the 3: 9 from the other 17 = {sC(17, 9)} = {N(near(C_(17, 9), 24310))}',
            f'Case 2, all 3: 6 more from the other 17 = {sC(17, 6)} = {N(near(C_(17, 6), 12376))}',
            f'Total = {N(C_(17, 9))} + {N(C_(17, 6))} = {N(near(an, 36686))}'],
           N(an))))
    suit = 4 * C_(13, 4)
    diff = 13 ** 4
    rb = C_(26, 2) ** 2
    C.append(card('c8-cards', T7,
        'Choosing cards from a pack of 52: what are the usual counts?',
        f'52 cards = 4 suits × 13 = 26 red + 26 black; 12 face cards. Any 4: {sC(52, 4)}. Same suit: 4 × {sC(13, 4)}. One from each suit: 13<sup>4</sup>.',
        ex('4 cards are drawn from a pack of 52. In how many ways (a) in all (b) all of the same suit (c) 2 red and 2 black?',
           [f'(a) {sC(52, 4)} = {N(near(c52, 270725))}',
            f'(b) choose the suit, then 4 of its 13: 4 × {sC(13, 4)} = 4 × {C_(13, 4)} = {N(near(suit, 2860))}',
            f'(c) {sC(26, 2)} × {sC(26, 2)} = {C_(26, 2)} × {C_(26, 2)} = {N(near(rb, 105625))}'],
           f'{N(c52)}; {N(suit)}; {N(rb)}'),
        note=f'Four different suits: 13<sup>4</sup> = {N(near(diff, 28561))}; all face cards: {sC(12, 4)} = {C_(12, 4)}.'))

    # ---------------- Geometry counts ----------------
    C.append(card('c8-lines', T8,
        'n points, no three in a line: how many lines (chords) and triangles?',
        f'Lines / chords: <b>{sC("n", 2)}</b> &nbsp;·&nbsp; triangles: <b>{sC("n", 3)}</b> &nbsp;·&nbsp; quadrilaterals: {sC("n", 4)}<br>In space (no 4 in a plane): planes {sC("n", 3)}, tetrahedra {sC("n", 4)}',
        ex('7 points lie on a circle. How many chords, triangles and quadrilaterals can be formed?',
           [f'Chords: {sC(7, 2)} = {near(C_(7, 2), 21)}',
            f'Triangles: {sC(7, 3)} = {near(C_(7, 3), 35)}',
            f'Quadrilaterals: {sC(7, 4)} = {near(C_(7, 4), 35)}'],
           f'{C_(7, 2)}, {C_(7, 3)}, {C_(7, 4)}'),
        fig=F(2, 'chord'),
        note=f'20 points in space: triangles {N(C_(20, 3))}, planes {N(C_(20, 3))}, tetrahedra {N(near(C_(20, 4), 4845))}.'))
    L9 = C_(9, 2) - C_(5, 2) + 1
    T9_ = C_(9, 3) - C_(5, 3)
    C.append(card('c8-collinear', T8,
        'n points of which m are in one straight line: how many lines and triangles?',
        f'Lines: <b>{sC("n", 2)} − {sC("m", 2)} + 1</b> &nbsp;·&nbsp; Triangles: <b>{sC("n", 3)} − {sC("m", 3)}</b>',
        ex('9 points in a plane, exactly 5 of them collinear. How many lines and how many triangles do they give?',
           [f'Lines: {sC(9, 2)} − {sC(5, 2)} + 1 = {C_(9, 2)} − {C_(5, 2)} + 1 = {near(L9, 27)}',
            f'Triangles: {sC(9, 3)} − {sC(5, 3)} = {C_(9, 3)} − {C_(5, 3)} = {near(T9_, 74)}'],
           f'{L9} lines, {T9_} triangles'),
        trap='Lines need "+ 1" (the collinear points still make one line); triangles do not.'))
    hexd = 6 * (6 - 3) // 2
    nd = next(n for n in range(4, 50) if n * (n - 3) // 2 == 2 * n)
    C.append(card('c8-diag', T8,
        'Number of diagonals of a polygon with n sides?',
        f'{sC("n", 2)} − n = <b>{fr("n(n − 3)", 2)}</b> &nbsp;(all the lines through two vertices, minus the n sides)',
        ex('Find the number of diagonals of a hexagon. A polygon has twice as many diagonals as sides: how many sides has it?',
           [f'Hexagon: {fr("6 × 3", 2)} = {near(hexd, 9)}',
            f'{fr("n(n − 3)", 2)} = 2n ⇒ n − 3 = 4 ⇒ n = {near(nd, 7)}'],
           f'{hexd}; {nd} sides')))
    par = C_(4, 2) * C_(5, 2)
    C.append(card('c8-para', T8,
        'Parallelograms formed by m parallel lines crossing n other parallel lines?',
        f'<b>{sC("m", 2)} × {sC("n", 2)}</b> (any 2 of one set AND any 2 of the other)',
        ex('A grid has 4 vertical lines and 5 horizontal lines (3 columns × 4 rows of rectangles). How many parallelograms (rectangles) are there?',
           [f'{sC(4, 2)} = {C_(4, 2)} pairs of vertical lines; {sC(5, 2)} = {C_(5, 2)} pairs of horizontal lines',
            f'{C_(4, 2)} × {C_(5, 2)} = {near(par, 60)}'],
           str(par)),
        fig=F(3, '')))

    # ---------------- Combinations with repetition ----------------
    buy = sum(1 for _ in combinations_with_replacement(range(3), 5))
    vou = sum(1 for _ in combinations_with_replacement(range(4), 3))
    ck = sum(1 for _ in combinations_with_replacement(range(5), 6))
    C.append(card('c8-crep', T9,
        'Selections of r things from n types when repetition is allowed (only how many of each type matters)?',
        f'<b>{sC("n + r − 1", "r")}</b> = {fr("(n + r − 1)!", "r! (n − 1)!")} &nbsp;(r may be bigger than n)',
        ex('5 friends each buy one of: burger, cold coffee, noodles. How many different purchases are possible?',
           ['n = 3 types, r = 5 items',
            f'{sC("3 + 5 − 1", 5)} = {sC(7, 5)} = {sC(7, 2)} = {near(buy, 21)}'],
           str(buy)),
        note=f'3 vouchers from 4 kinds: {sC(6, 3)} = {near(vou, 20)} · 6 cookies from 5 kinds: {sC(10, 6)} = {near(ck, 210)} · 12 donuts from 20 kinds: {sC(31, 12)} = {N(C_(31, 12))}.',
        trap=f'It is {sC("n + r − 1", "r")}, not {sC("n", "r")} (that would forbid repeats).'))
    b1, b2, b3 = P(9, 5), C_(9, 5), 2 * C_(7, 4)
    C.append(card('c8-four', T9,
        'The four basic formulas: arrangements or selections, with or without repetition?',
        f'Arrange, no repetition: {sP("n", "r")} = {fr("n!", "(n − r)!")} &nbsp;·&nbsp; Arrange, repetition: n<sup>r</sup><br>'
        f'Select, no repetition: {sC("n", "r")} &nbsp;·&nbsp; Select, repetition: {sC("n + r − 1", "r")} &nbsp;·&nbsp; Alike things: {fr("n!", "p! q! …")}',
        ex('5 of 9 basketball players are to play. How many ways if (a) the 5 positions are distinct (b) they are not (c) they are not and exactly one of Krish or Rohit plays?',
           [f'(a) order matters: {sP(9, 5)} = {N(near(b1, 15120))}',
            f'(b) order does not matter: {sC(9, 5)} = {near(b2, 126)}',
            f'(c) pick Krish or Rohit (2 ways), then 4 of the other 7: 2 × {sC(7, 4)} = {near(b3, 70)}'],
           f'{N(b1)}, {b2}, {b3}')))

    # ---------------- Select, then arrange ----------------
    dau = C_(3, 2) * C_(5, 3) * f(5)
    vow = set('AUE')
    bf = len({w for w in permutations('DAUGHTER', 5) if sum(c in vow for c in w) == 2})
    C.append(card('c8-selarr', T10,
        'Words or numbers with a given number of each kind: in what order do you work?',
        '<b>Select first (C), then arrange (P)</b>: choose the letters of each kind, multiply, then × (number of letters)! for the order.',
        ex('How many words with 2 vowels and 3 consonants can be made from the letters of DAUGHTER?',
           ['Vowels A, U, E (3); consonants D, G, H, T, R (5)',
            f'Select: {sC(3, 2)} × {sC(5, 3)} = {C_(3, 2)} × {C_(5, 3)} = {C_(3, 2) * C_(5, 3)}',
            f'Arrange each choice: × 5! ⇒ 30 × 120 = {N(near(dau, 3600))}'],
           N(dau)),
        note=f'3 letters of ALGORITHM and 2 of DUES: {sC(9, 3)} × {sC(4, 2)} × 5! = {N(near(C_(9, 3) * C_(4, 2) * f(5), 60480))}.'))
    assert bf == dau
    wd = 'ACCOUNTANCY'
    sel4 = {tuple(sorted(c)) for c in combinations(wd, 4)}
    perm4 = set(permutations(wd, 4))
    cases = [(1 * 6, f(4) // f(3)), (C_(3, 2), f(4) // (f(2) * f(2))), (C_(3, 1) * C_(6, 2), f(4) // f(2)), (C_(7, 4), f(4))]
    assert sum(s for s, _ in cases) == len(sel4) and sum(s * a for s, a in cases) == len(perm4)
    C.append(card('c8-accy', T10,
        'Selections or arrangements of r letters from a word with repeated letters: method?',
        'List the <b>cases</b> by pattern (3 alike + 1, 2 alike + 2 alike, 2 alike + 2 different, all different). '
        'For each case: number of selections × arrangements of that pattern (4!/3!, 4!/(2! 2!), …). Add the cases.',
        ex('ACCOUNTANCY (C × 3, A × 2, N × 2, O, U, T, Y: 7 kinds). Find the number of selections and of arrangements of 4 letters.',
           [f'3 alike + 1: {sC(1, 1)} × {sC(6, 1)} = {cases[0][0]} selections, × 4!/3! = {cases[0][0] * cases[0][1]}',
            f'2 alike + 2 alike: {sC(3, 2)} = {cases[1][0]}, × 4!/(2! 2!) = {cases[1][0] * cases[1][1]}',
            f'2 alike + 2 different: {sC(3, 1)} × {sC(6, 2)} = {cases[2][0]}, × 4!/2! = {cases[2][0] * cases[2][1]}',
            f'All different: {sC(7, 4)} = {cases[3][0]}, × 4! = {cases[3][0] * cases[3][1]}',
            f'Totals: {near(len(sel4), 89)} selections; {N(near(len(perm4), 1422))} arrangements'],
           f'{len(sel4)} selections, {N(len(perm4))} arrangements'),
        note='Show the cases in a small table: each line earns marks.'))
    seat = 2 * f(5) * f(5)
    C.append(card('c8-seat', T10,
        'Two groups must sit on two sides (or in two blocks). How do you count?',
        'Decide which group goes where (2! ways), then arrange inside each group, and <b>multiply</b>: 2! × (arrangements of group 1) × (arrangements of group 2).',
        ex('Two countries send 5 delegates each to a table with 5 chairs on each long side; each country sits on one side. In how many ways can they be seated?',
           ['Which country takes which side: 2 ways',
            'Arrange each team on its side: 5! × 5!',
            f'2 × 120 × 120 = {N(near(seat, 28800))}'],
           N(seat)),
        note=f'FRAGILE with the vowels together AND the consonants together: 2! × 3! × 4! = {near(2 * f(3) * f(4), 288)}.'))

    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" and "Traps" boxes ----------------
    trap, work = h.trap, h.work
    C.append(trap('t08-fact', T1,
        work('Evaluate 4! + 5!.', ['4! + 5! = (4 + 5)!', f'= 9! = {N(f(9))}']),
        'Factorials do not add like that: (a + b)! ≠ a! + b!. Work each factorial out (or take out the common factor 4!).',
        f'4! + 5! = 24 + 120 = <b>{near(f(4) + f(5), 144)}</b> (or 4!(1 + 5) = 24 × 6)'))
    C.append(trap('t08-zero', T2,
        work('How many 3-digit numbers can be formed from 0, 1, 3, 5, 8 with no digit repeated?', ['5 choices for the first digit, 4 for the second, 3 for the third',
                                                          f'5 × 4 × 3 = {5 * 4 * 3}']),
        'A 3-digit number cannot start with 0, so the hundreds box has only 4 choices (fill the restricted box first).',
        f'Hundreds 4 (not 0) × tens 4 (0 allowed now) × units 3 = <b>{near(bf1, 48)}</b>'))
    C.append(trap('t08-ticket', T3,
        work('A bus company serves 21 towns. How many different one-way tickets are needed so that one can travel between any two towns?', ['Choose 2 towns out of 21',
                                                          f'{sC(21, 2)} = {fr("21 × 20", 2)} = {C_(21, 2)}']),
        'A ticket from A to B is not a ticket from B to A: order matters, so use P. (The book’s key makes the same slip and prints 210.)',
        f'{sP(21, 2)} = 21 × 20 = <b>{near(P(21, 2), 420)}</b>'))
    notall = f(10) - togs
    C.append(trap('t08-gap', T4,
        work('6 brothers and 4 sisters sit in a row. In how many ways can they sit so that no two sisters are together?', ['Sisters together (one block): 7! × 4! = ' + N(togs),
                                                          f'No two together = 10! − 7! × 4! = {N(f(10))} − {N(togs)} = {N(notall)}']),
        '10! − (all together) counts "not ALL four together": it still allows two or three sisters side by side. "No two together" needs the gap method.',
        f'Brothers 6! ways ⇒ 7 gaps ⇒ sisters {sP(7, 4)} = {P(7, 4)} ⇒ 6! × {P(7, 4)} = <b>{N(near(gaps, 604800))}</b>'))
    C.append(trap('t08-pc', T6,
        work('A committee has 8 members. In how many ways can it choose a sub-committee of 3?', [f'{sP(8, 3)} = 8 × 7 × 6 = {P(8, 3)}']),
        'A sub-committee is a selection: {A, B, C} is the same group in any order. Use C, not P.',
        f'{sC(8, 3)} = {fr("8 × 7 × 6", "3 × 2 × 1")} = <b>{near(C_(8, 3), 56)}</b> ({sP(8, 3)} = {P(8, 3)} would be for 3 different posts)'))
    dbl = 6 * 5 * C_(9, 3)
    C.append(trap('t08-least', T7,
        work('A committee of 5 is chosen from 6 gentlemen and 5 ladies. In how many ways can it have at least 1 gentleman and 1 lady?', ['Pick 1 gentleman: 6 ways; pick 1 lady: 5 ways',
                                                          f'Pick the other 3 from the remaining 9: {sC(9, 3)} = {C_(9, 3)}',
                                                          f'6 × 5 × {C_(9, 3)} = {N(dbl)}']),
        'This counts the same committee many times (the "first" gentleman could be any of its gentlemen). Use total − none.',
        f'{sC(11, 5)} − {sC(6, 5)} − {sC(5, 5)} = {C_(11, 5)} − 6 − 1 = <b>{near(atl, 455)}</b>'))
    C.append(trap('t08-collin', T8,
        work('9 points lie in a plane; exactly 5 of them are collinear. How many straight lines do they give?', [f'All pairs: {sC(9, 2)} = {C_(9, 2)}',
                                                          f'Remove the pairs among the 5 collinear points: {sC(5, 2)} = {C_(5, 2)}',
                                                          f'Lines = {C_(9, 2)} − {C_(5, 2)} = {C_(9, 2) - C_(5, 2)}']),
        'The 5 collinear points still make ONE line: after subtracting their pairs, add 1 back.',
        f'{sC(9, 2)} − {sC(5, 2)} + 1 = {C_(9, 2)} − {C_(5, 2)} + 1 = <b>{near(L9, 27)}</b>'))
    assert dbl != atl and C_(9, 2) - C_(5, 2) != L9 and notall != gaps
    return C
