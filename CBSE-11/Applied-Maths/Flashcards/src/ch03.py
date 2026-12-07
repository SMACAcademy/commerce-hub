"""Ch 3 Mathematical Logic (reasoning): rule flashcards. In this edition the chapter is logical reasoning (odd man out,
syllogism, blood relations, coding–decoding), not truth tables. Every answer below is worked out here: odd-man-out
properties are tested on every option, syllogism verdicts come from a small Venn-model checker (a conclusion follows
when it is true in EVERY diagram the premises allow), codes are recomputed from the alphabet. Sample questions are
the verified Notes examples (Study-Guides/src/frag/ch03_detail.html); figures are the Notes' own (h.fig)."""
from fractions import Fraction
from itertools import combinations, product

CH = 3
TITLE = 'Mathematical Logic'
UNIT = 'II'
TOPICS = [
    ('Odd man out', '3-1-odd-man-out-classification'),
    ('Syllogism: parts and terms', '3-2-syllogism-categorical-syllogism'),
    ('Syllogism: rules and answers', 'how-to-answer-book-s-format'),
    ('Blood relations', '3-3-blood-relations'),
    ('Alphabet positions', 'alphabet-positions-must-know'),
    ('Coding–decoding', '3-4-coding-decoding'),
]

POS = {chr(65 + i): i + 1 for i in range(26)}          # A = 1 … Z = 26
REV = {c: 27 - n for c, n in POS.items()}               # A = 26 … Z = 1


# ---------- a tiny Venn-model checker for categorical syllogisms ----------
def _models(terms):
    """every Venn diagram of the terms: a set of non-empty regions, each term non-empty"""
    regions = [frozenset(c) for k in range(1, len(terms) + 1) for c in combinations(terms, k)]
    for bits in product((0, 1), repeat=len(regions)):
        M = [r for r, b in zip(regions, bits) if b]
        if all(any(t in r for r in M) for t in terms):
            yield M


def _holds(M, s):
    kind, a, b = s
    if kind == 'all':
        return all(b in r for r in M if a in r)
    if kind == 'no':
        return not any(a in r and b in r for r in M)
    if kind == 'some':
        return any(a in r and b in r for r in M)
    if kind == 'somenot':
        return any(a in r and b not in r for r in M)
    raise ValueError(kind)


def verdict(premises, c1, c2, can=(False, False)):
    """book's answer code: A only I · B only II · C either · D neither · E both ('can be' = possible in some diagram)"""
    terms = sorted({t for s in premises + [c1, c2] for t in s[1:]})
    Ms = [M for M in _models(terms) if all(_holds(M, p) for p in premises)]
    assert Ms, 'premises contradict each other'
    f = [(any if cb else all)(_holds(M, c) for M in Ms) for c, cb in zip((c1, c2), can)]
    if f[0] and f[1]:
        return 'E'
    if f[0]:
        return 'A'
    if f[1]:
        return 'B'
    if all(_holds(M, c1) or _holds(M, c2) for M in Ms):
        return 'C'
    return 'D'


CODE = {'A': 'only I follows', 'B': 'only II follows', 'C': 'either I or II', 'D': 'neither follows', 'E': 'both follow'}

GAPS = {
    'c03-odd-let': '27',
    'c03-syl-terms': 'predicate',
    'c03-syl-rules': '<b>Some … not</b>',
    'c03-syl-conv': '<b>Some</b>',
    'c03-syl-either': '<b>complementary pair</b>',
    'c03-alpha': '27 − position',
}


def cards(h):
    card, ex, near = h.card, h.ex, h.near
    F = lambda n, has: h.fig('ch03_detail', n, has)
    C = []
    T1, T2, T3, T4, T5, T6 = (t for t, _ in TOPICS)

    def grid(figs, cols):
        return (f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:6px;align-items:end">'
                + ''.join(f'<div>{x}</div>' for x in figs) + '</div>')

    # ---------------- Odd man out ----------------
    nums = [3, 5, 11, 14, 17, 21]
    odd_out = [x for x in nums if x % 2 == 0]
    assert odd_out == [14]
    C.append(card('c03-odd', T1,
        'Odd man out (classification): what is the method?',
        'All items but <b>one</b> share a property; find it, and the one that does not have it is the answer.<br>'
        '1. Look at all options · 2. Guess a common property · 3. Check it holds for all but ONE · 4. If two fail, try another property.',
        ex('Which number is the odd one out among 3, 5, 11, 14, 17, 21? (a) 21 (b) 17 (c) 14 (d) 3',
           ['Try "odd / even" on every number',
            f'{", ".join(str(x) for x in nums if x % 2)} are odd; {odd_out[0]} is even',
            'Exactly one option fails, so the property is right'],
           f'(c) {odd_out[0]}'),
        note='Words: category (fruit / vegetable), capitals, gender, income vs investment.',
        trap='A property that splits the options 2–2 is the wrong property.'))

    opts = [5720, 6710, 2640, 4270]
    not11 = [x for x in opts if x % 11]
    assert not11 == [4270]
    C.append(card('c03-odd-num', T1,
        'Odd man out with numbers: which properties do you test?',
        'Even / odd · prime · perfect square or cube · divisibility (by 3, 9, 11 …) · digit sum · ratio or difference inside a pair.',
        ex('Find the odd one out: (a) 5720 (b) 6710 (c) 2640 (d) 4270',
           [f'All are even and the digit sums ({", ".join(str(sum(map(int, str(x)))) for x in opts)}) single out no one, so try divisibility',
            ' · '.join(f'{x} = 11 × {x // 11}' for x in opts if x % 11 == 0),
            f'4270 ÷ 11 = {4270 // 11} remainder {4270 % 11}: not a multiple of 11'],
           '(d) 4270'),
        trap='Check the property on EVERY option before you answer.'))

    pairs = [(16, 18), (56, 63), (96, 108), (86, 99)]
    ratios = [Fraction(a, b) for a, b in pairs]
    assert ratios[:3] == [Fraction(8, 9)] * 3 and ratios[3] != Fraction(8, 9)
    C.append(card('c03-odd-pair', T1,
        'Odd pair out: what must stay the same inside every pair?',
        'The <b>same relation</b> inside each pair: male–female, worker–tool, animal–young one, country–capital, or the same <b>ratio / difference</b> of numbers.',
        ex('Find the odd pair out: (a) 16–18 (b) 56–63 (c) 96–108 (d) 86–99',
           [f'16 : 18 = {ratios[0].numerator} : {ratios[0].denominator}; 56 : 63 = {ratios[1].numerator} : {ratios[1].denominator}; '
            f'96 : 108 = {ratios[2].numerator} : {ratios[2].denominator}',
            f'86 : 99 does not simplify to 8 : 9 (86 × 9/8 = {float(Fraction(86 * 9, 8))} ≠ 99)'],
           '(d) 86–99'),
        note='Book Type 2: Cow–Buffalo is odd among Cock–Hen, Horse–Mare, Dog–Bitch (2nd is not the feminine of the 1st).'))

    lets = ['ABYZ', 'CDWX', 'EFUV', 'GHTV']
    opp = lambda w: POS[w[0]] + POS[w[3]] == 27 and POS[w[1]] + POS[w[2]] == 27
    assert [opp(w) for w in lets] == [True, True, True, False]
    C.append(card('c03-odd-let', T1,
        'Odd man out with letter groups: which patterns do you test?',
        'Is a vowel present? · equal gaps (+1, +2 …) · order · <b>opposite letters</b> (positions add to 27: A–Z, B–Y, C–X …).',
        ex('Find the odd one out: (a) ABYZ (b) CDWX (c) EFUV (d) GHTV',
           [f'ABYZ: A + Z = {POS["A"]} + {POS["Z"]} = 27, B + Y = {POS["B"]} + {POS["Y"]} = 27 (opposite pairs)',
            'CDWX and EFUV work the same way',
            f'GHTV: G + V = {POS["G"]} + {POS["V"]} = {POS["G"] + POS["V"]} ≠ 27 (H pairs with S, so it should be GHST)'],
           '(d) GHTV'),
        trap='Write the A–Z numbers in the margin first; counting on fingers causes slips.'))

    # ---------------- Syllogism: parts and terms ----------------
    C.append(card('c03-syl-parts', T2,
        'What is a categorical syllogism, and what are its three parts?',
        'A <b>deductive</b> argument that draws a conclusion from premises assumed true.<br>'
        'Parts: <b>major premise</b> + <b>minor premise</b> ⇒ <b>conclusion</b>.',
        ex('Arrange as a syllogism: "All Indians are mortal", "All humans are mortal", "All Indians are humans". (Book Example 1)',
           ['The conclusion is the statement that follows from the other two: All Indians are mortal',
            'The premise containing the conclusion\'s predicate (mortal) is the major premise: All humans are mortal',
            'The other premise is the minor premise: All Indians are humans'],
           'Major: All humans are mortal · Minor: All Indians are humans · Conclusion: All Indians are mortal'),
        note='Syllogismos (Greek) = conclusion / inference.'))
    C.append(card('c03-syl-terms', T2,
        'Major term, minor term and middle term of a syllogism: where is each found?',
        '<b>Major term</b> = predicate of the conclusion (in the major premise).<br>'
        '<b>Minor term</b> = subject of the conclusion (in the minor premise).<br>'
        '<b>Middle term</b> = in both premises, <b>absent</b> from the conclusion.',
        ex('All mortals die. All men are mortal. Therefore all men die. Name the three terms. (Book Example 2)',
           ['Conclusion "All men die": subject = men, predicate = die',
            'Major term = die · minor term = men',
            'Common to both premises but not in the conclusion: mortals'],
           'Major: die · Minor: men · Middle: mortals'),
        trap='The middle term never appears in the conclusion.'))

    # ---------------- Syllogism: rules and answers ----------------
    q1 = verdict([('some', 'goats', 'veg'), ('all', 'veg', 'blessed')],
                 ('some', 'goats', 'blessed'), ('some', 'blessed', 'veg'))
    assert q1 == 'E'
    C.append(card('c03-syl-venn', T3,
        'The four kinds of categorical statement: how is each drawn as a Venn diagram?',
        '<b>All A are B</b>: circle A inside B · <b>No A is B</b>: separate circles · '
        '<b>Some A are B</b>: overlapping circles · <b>Some A are not B</b>: part of A outside B.<br>'
        'Draw the <b>minimum</b> diagram; a conclusion follows only if it is true in <b>every</b> possible diagram.',
        ex('Some goats are vegetarians. All vegetarians are blessed. I. Some goats are blessed. II. At least some blessed are vegetarians. (Book Q1)',
           ['Draw veg inside blessed; goats overlap veg',
            'The goats inside veg are inside blessed ⇒ I is true in every diagram ✓',
            'All veg are blessed ⇒ some blessed are veg (conversion) ⇒ II ✓'],
           f'{q1} ({CODE[q1]})'),
        fig=grid([F(0, 'All A are B'), F(1, 'No A is B'), F(2, 'Some A are B'), F(3, 'Some A are not B')], 2)))

    rule = {
        'All + All': verdict([('all', 'A', 'B'), ('all', 'B', 'C')], ('all', 'A', 'C'), ('all', 'C', 'A')),
        'Some + All': verdict([('some', 'A', 'B'), ('all', 'B', 'C')], ('some', 'A', 'C'), ('all', 'C', 'A')),
        'All + No': verdict([('all', 'A', 'B'), ('no', 'B', 'C')], ('no', 'A', 'C'), ('all', 'C', 'A')),
        'Some + No': verdict([('some', 'A', 'B'), ('no', 'B', 'C')], ('somenot', 'A', 'C'), ('all', 'C', 'A')),
        'All + Some': verdict([('all', 'A', 'B'), ('some', 'B', 'C')], ('some', 'A', 'C'), ('all', 'C', 'A')),
        'Some + Some': verdict([('some', 'A', 'B'), ('some', 'B', 'C')], ('some', 'A', 'C'), ('all', 'C', 'A')),
    }
    assert rule == {'All + All': 'A', 'Some + All': 'A', 'All + No': 'A', 'Some + No': 'A', 'All + Some': 'D', 'Some + Some': 'D'}
    act = verdict([('some', 'actors', 'singers'), ('all', 'singers', 'dancers')],
                  ('some', 'actors', 'dancers'), ('no', 'singers', 'actors'))
    assert act == 'A'
    C.append(card('c03-syl-rules', T3,
        'Two premises joined through the middle term: which conclusion does each combination give?',
        'All + All ⇒ <b>All</b> · Some + All ⇒ <b>Some</b> · All + No ⇒ <b>No</b> · Some + No ⇒ <b>Some … not</b> · '
        'All + Some, Some + Some ⇒ <b>no definite conclusion</b>',
        ex('Some actors are singers. All singers are dancers. I. Some actors are dancers. II. No singer is an actor.',
           ['Some + All ⇒ Some: some actors are dancers ⇒ I ✓',
            'II says no singer is an actor, but some actors ARE singers ⇒ II ✗'],
           f'({act}) {CODE[act]}'),
        note='Write the premises so the middle term links them: Some A are B + All B are C ⇒ Some A are C.'))

    harm = verdict([('all', 'harmoniums', 'instruments'), ('all', 'instruments', 'flutes')],
                   ('all', 'flutes', 'instruments'), ('all', 'harmoniums', 'flutes'))
    assert harm == 'B'
    C.append(card('c03-syl-conv', T3,
        'Conversion: what can you conclude from "All A are B", "Some A are B" and "No A is B" by turning them round?',
        'All A are B ⇒ <b>Some</b> B are A (never "All B are A") · Some A are B ⇒ Some B are A · No A is B ⇒ No B is A',
        ex('All harmoniums are instruments. All instruments are flutes. I. All flutes are instruments. II. All harmoniums are flutes.',
           ['All + All ⇒ All harmoniums are flutes ⇒ II ✓',
            'I reverses "All instruments are flutes"; only "Some flutes are instruments" follows ⇒ I ✗'],
           f'({harm}) {CODE[harm]}'),
        trap='All A are B does not give All B are A, only Some B are A.'))

    doc = verdict([('all', 'doctors', 'humans'), ('some', 'humans', 'teachers')],
                  ('some', 'doctors', 'teachers'), ('some', 'teachers', 'doctors'), can=(True, False))
    assert doc == 'A'
    C.append(card('c03-syl-can', T3,
        'A conclusion says "can be" or "is a possibility". When does it follow?',
        'When the situation is <b>possible</b> in at least one diagram that fits the premises (it need not be certain).',
        ex('All doctors are humans. Some humans are teachers. I. Some doctors can be teachers. II. Some teachers are doctors.',
           ['All + Some ⇒ no definite link between doctors and teachers ⇒ II ✗',
            'But a diagram where the doctors overlap the teachers is allowed ⇒ "can be" is possible ⇒ I ✓'],
           f'({doc.lower()}) {CODE[doc]}'),
        trap='"Some + Some" or "All + Some" gives no definite conclusion, but a "can be" may still follow.'))

    pen = verdict([('no', 'pens', 'markers'), ('some', 'markers', 'erasers')],
                  ('some', 'erasers', 'pens'), ('no', 'pens', 'erasers'))
    assert pen == 'C'
    C.append(card('c03-syl-either', T3,
        'Two conclusions neither of which follows: when is the answer "either I or II"?',
        'When they form a <b>complementary pair</b>: same subject and predicate, one "Some … are", the other "No …". '
        'Exactly one of them must be true, so the answer is <b>either I or II</b>.',
        ex('No pen is a marker. Some markers are erasers. I. Some erasers are pens. II. No pen is an eraser. (Practice Q12)',
           ['No + Some: nothing definite links pens and erasers ⇒ neither I nor II is certain',
            'But I (Some erasers are pens) and II (No pen is an eraser) cannot both be false: in every diagram one of them holds'],
           f'({pen.lower()}) {CODE[pen]} (the book key prints (d))'),
        note='Write the reasoning in the answer if you choose (c) against the key.'))

    bird = verdict([('no', 'birds', 'mammals'), ('all', 'mammals', 'animals')],
                   ('no', 'birds', 'animals'), ('no', 'mammals', 'birds'))
    assert bird == 'B'
    C.append(card('c03-syl-codes', T3,
        'Syllogism answer codes A–E and the golden rule for the statements?',
        'Treat both statements as <b>true</b> even if they disagree with known facts.<br>'
        'A only I follows · B only II follows · C either I or II · D neither · E both',
        ex('No bird is a mammal. All mammals are animals. I. No bird is an animal. II. No mammal is a bird.',
           ['Birds may lie outside mammals but still inside animals ⇒ I is not certain ✗',
            '"No bird is a mammal" converts to "No mammal is a bird" ⇒ II ✓'],
           f'({bird.lower()}) {CODE[bird]}'),
        trap='Do not use real-world facts ("birds are animals"); judge only from the statements.'))

    # ---------------- Blood relations ----------------
    C.append(card('c03-br-tree', T4,
        'Blood relation puzzles: how do you set out the working?',
        'Draw a <b>family tree</b>: one level per generation, mark every person M or F, join couples and parent–child lines. '
        'Start from the speaker ("my …") and move <b>one relation at a time</b>.',
        ex('Arun said, "Ishika is the daughter of my mother\'s daughter." How is Arun related to Ishika? (Ex 1)',
           ['My mother\'s daughter = Arun\'s sister',
            'Her daughter = Arun\'s niece (one generation below Arun)',
            'Arun is male and one generation above her, on her mother\'s side'],
           'Arun is Ishika\'s (maternal) uncle'),
        fig=F(5, 'generation-wise tree'),
        trap='Answer from the asked side: "How is Arun related to Ishika" ⇒ Arun is Ishika\'s ___.'))
    C.append(card('c03-br-names', T4,
        'Relation names: father\'s brother, mother\'s brother, spouse\'s father, child of an uncle, sister\'s husband, brother\'s wife, child of a sibling?',
        'Uncle · maternal uncle · father-in-law · cousin · brother-in-law · sister-in-law · nephew / niece<br>'
        '(father\'s or mother\'s father = grandfather; spouse\'s brother = brother-in-law)',
        ex('A and B are brothers. M is the father of A and the brother of S. F is the sister of B; K is the mother of S. How are B and K related?',
           ['K is the mother of S, and M is S\'s brother ⇒ K is also M\'s mother',
            'M is B\'s father ⇒ K is the mother of B\'s father',
            'Two generations up on the father\'s side'],
           'Grandson and grandmother'),
        note='Book\'s note: these are English usages; Hindi uses different words for the two kinds of uncle.'))
    C.append(card('c03-br-chain', T4,
        'A pointing puzzle such as "His son is my son\'s uncle": how do you decode the chain?',
        'Start from the end nearest the speaker and replace each phrase by one person, step by step '
        '(my son\'s uncle = my brother, his father = my father …).',
        ex('Pointing to a man, Akshay said, "His son is my son\'s uncle." How is the man related to Akshay? (Ex 2)',
           ['My son\'s uncle = my brother',
            'So "his son" = Akshay\'s brother',
            'The father of Akshay\'s brother = Akshay\'s father'],
           'The man is Akshay\'s father'),
        fig=F(6, 'Example 2')))
    C.append(card('c03-br-only', T4,
        'What does "the only son of my father (or mother)" stand for in a blood-relation puzzle?',
        'The <b>speaker himself</b> (if the speaker is male).',
        ex('Introducing a woman, a man said, "Her husband is the only son of my father." How is the woman related to the man? (a) Husband (b) Sister (c) Wife (d) Mother',
           ['The only son of my father = the man himself',
            'So her husband is the man'],
           '(c) Wife'),
        trap='Gender is not always fixed ("child" does not tell you male or female): do not assume it.'))

    # ---------------- Alphabet positions ----------------
    C.append(card('c03-alpha', T5,
        'Alphabet positions: the quick memory key, the reverse position and the opposite letters?',
        '<b>EJOTY = 5, 10, 15, 20, 25</b> · reverse position = 27 − position · opposite letters add to 27: '
        'A–Z, B–Y, C–X, D–W, E–V, F–U, G–T, H–S, I–R, J–Q, K–P, L–O, M–N',
        ex('Give the position of R and its reverse position. (Self-check 7)',
           [f'T = 20, so R (two letters before T) = {POS["R"]}',
            f'Reverse = 27 − {POS["R"]} = {REV["R"]}'],
           f'{near(POS["R"], 18)} and {near(REV["R"], 9)}'),
        note='Write the A–Z numbers in the margin (1 minute) before a coding question.'))

    # ---------------- Coding–decoding ----------------
    shift = lambda w, k: ''.join(chr((POS[c] - 1 + k) % 26 + 65) for c in w)
    assert shift('DPT', 0) == 'DPT' and shift('D', 1) + shift('P', 1) + shift('T', 1) == 'EQU'
    C.append(card('c03-shift', T6,
        'Letter-shift codes: how do you crack and apply them?',
        'Compare each letter with its code letter: the same shift (+1, −1, +2 …) for every letter. Check the rule on <b>every</b> letter, then apply it.',
        ex('If DPT is coded EQU, how is TRY coded? (Ex 3)',
           [f'D → E, P → Q, T → U: each letter moves +1 ({"".join(shift("DPT", 1))})',
            'T + 1 = U, R + 1 = S, Y + 1 = Z'],
           shift('TRY', 1)),
        note='Same rule: CAMEL → DBNFM, so ROOM → ' + shift('ROOM', 1) + '.'))

    assert ''.join(sorted('BLOWN')) == 'BLNOW'
    C.append(card('c03-rearr', T6,
        'The code uses the same letters in a new order. Which rules do you test?',
        'Alphabetical order · reversed word · halves swapped · first and last exchanged. The code must contain exactly the same letters.',
        ex('BLOWN is coded BLNOW. How is RIGHT coded? (a) HIRGT (b) SJHIU (c) GHIRT (d) THIGR (Ex 4)',
           [f'B, L, N, O, W is BLOWN in alphabetical order ({"".join(sorted("BLOWN"))})',
            f'RIGHT in alphabetical order: {", ".join(sorted("RIGHT"))}'],
           f'(c) {"".join(sorted("RIGHT"))}')))

    pac, nep = sum(REV[c] for c in 'PAC'), sum(REV[c] for c in 'NEP')
    C.append(card('c03-sum', T6,
        'A word is coded as a number. Which rules do you try?',
        'Sum (or product) of the letter positions (A = 1) · sum of the <b>reverse</b> positions (A = 26, i.e. 27 − n) · '
        'then a twist such as half or double the sum.',
        ex('PAC is coded 61. What is NEP? (a) 40 (b) 66 (c) 80 (d) 46 (Ex 5)',
           [f'Plain positions: P + A + C = {POS["P"]} + {POS["A"]} + {POS["C"]} = {sum(POS[c] for c in "PAC")} ≠ 61',
            f'Reverse positions: P = {REV["P"]}, A = {REV["A"]}, C = {REV["C"]} ⇒ {near(pac, 61)} ✓',
            f'NEP: N = {REV["N"]}, E = {REV["E"]}, P = {REV["P"]} ⇒ {REV["N"]} + {REV["E"]} + {REV["P"]}'],
           f'(d) {near(nep, 46)}')))
    ent, entr = sum(POS[c] for c in 'ENTHALPY'), sum(POS[c] for c in 'ENTROPY')
    C.append(card('c03-half', T6,
        'The plain sum of positions does not match the number code. What next?',
        'Compare the code with the sum: try sum ÷ 2, sum × 2, sum ± a constant, or the number of letters. Test the twist on the given word first.',
        ex('ENTHALPY is coded 50.5. How is ENTROPY coded? (a) 48.5 (b) 31.8 (c) 56.5 (d) 52.4',
           [f'ENTHALPY: 5 + 14 + 20 + 8 + 1 + 12 + 16 + 25 = {ent}; {ent} ÷ 2 = {h.g(near(ent / 2, 50.5))} ✓',
            f'ENTROPY: 5 + 14 + 20 + 18 + 15 + 16 + 25 = {entr}',
            f'{entr} ÷ 2 = {h.g(entr / 2)}'],
           f'(c) {h.g(near(entr / 2, 56.5))}')))

    sym = {}
    for w, code in (('MADAM', '*?#?*'), ('DOOM', '#%%*')):
        for a, b in zip(w, code):
            assert sym.setdefault(a, b) == b
    assert 'L' not in sym and sym['A'] + sym['D'] == '?#'
    table = (lambda d: ''.join(d[c] for c in 'TABLE'))({**dict(zip('BLEPIN', '987416')), **dict(zip('MATPIN', '123416'))})
    assert table == '32987'
    C.append(card('c03-sym', T6,
        'Symbol (or digit) substitution codes: how do you decode a new word?',
        'Each letter always has the <b>same</b> symbol. Match letters that two code words share, build a letter → symbol table, '
        'then read off the new word; a letter not seen before needs a new symbol.',
        ex('MADAM is written *?#?* and DOOM is written #%%*. How is LAD written? (a) ?#% (b) &amp;?# (c) *#/ (d) ??# (Ex 6)',
           [f'From MADAM: M = {sym["M"]}, A = {sym["A"]}, D = {sym["D"]}; from DOOM: O = {sym["O"]}',
            'L is new, so it needs a symbol not used yet',
            f'LAD = (new) {sym["A"]} {sym["D"]}: only (b) ends in {sym["A"]}{sym["D"]} with a new first symbol'],
           '(b) &amp;?#'),
        note=f'Digits work the same way: BLEPIN = 987416, MATPIN = 123416 ⇒ TABLE = {table}.'))

    S = {'321': ['Glass', 'of', 'Tea'], '426': ['Tea', 'is', 'Brown'], '796': ['Trunks', 'are', 'Brown']}
    tea = set('321') & set('426'); brown = set('426') & set('796')
    is_code = set('426') - tea - brown
    assert tea == {'2'} and brown == {'6'} and is_code == {'4'}
    C.append(card('c03-word', T6,
        'Sentence (word) codes: how do you find the code of one word?',
        'Compare two sentences: the <b>common word</b> has the <b>common code</b>. Eliminate the words you have fixed until one is left.',
        ex('321 = Glass of Tea; 426 = Tea is Brown; 796 = Trunks are Brown. What is the code for "is"? (a) 6 (b) 7 (c) 4 (d) 2',
           [f'Sentences 1 and 2 share "Tea" and the digit {min(tea)} ⇒ Tea = {min(tea)}',
            f'Sentences 2 and 3 share "Brown" and the digit {min(brown)} ⇒ Brown = {min(brown)}',
            f'Left in 426: is = {min(is_code)}'],
           f'(c) {near(int(min(is_code)), 4)}'),
        trap='Codes in a sentence need not be in the same order as the words.'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    # the student's verdict when "All instruments are flutes" is also read as "All flutes are instruments"
    harm_wrong = verdict([('all', 'harmoniums', 'instruments'), ('all', 'instruments', 'flutes'), ('all', 'flutes', 'instruments')],
                         ('all', 'flutes', 'instruments'), ('all', 'harmoniums', 'flutes'))
    assert harm_wrong == 'E' and harm == 'B'
    C.append(trap('t03-conv', T3,
        work('All harmoniums are instruments. All instruments are flutes. I. All flutes are instruments. II. All harmoniums are flutes. Which follow?',
             ['All + All ⇒ All harmoniums are flutes ⇒ II ✓',
              'All instruments are flutes, so all flutes are instruments ⇒ I ✓',
              f'Answer: ({harm_wrong}) {CODE[harm_wrong]}']),
        '"All A are B" cannot be turned round into "All B are A"; it only gives "Some B are A".',
        f'II ✓ (All + All). From "All instruments are flutes" only "Some flutes are instruments" follows, so I ✗.<br>Answer: <b>({harm}) {CODE[harm]}</b>'))
    mango = verdict([('some', 'mangoes', 'yellow'), ('some', 'fruits', 'mangoes')],
                    ('some', 'mangoes', 'green'), ('some', 'fruits', 'yellow'))
    mango_wrong = verdict([('some', 'mangoes', 'yellow'), ('some', 'fruits', 'mangoes'), ('all', 'mangoes', 'fruits')],
                          ('some', 'mangoes', 'green'), ('some', 'fruits', 'yellow'))   # with the outside fact added
    assert mango == 'D' and mango_wrong == 'B'
    C.append(trap('t03-somesome', T3,
        work('Some mangoes are yellow. Some fruits are mangoes. I. Some mangoes are green. II. Some fruits are yellow. Which follow?',
             ['"Green" is not in the statements ⇒ I ✗',
              'Mangoes are fruits and some mangoes are yellow, so some fruits are yellow ⇒ II ✓',
              f'Answer: ({mango_wrong}) {CODE[mango_wrong]}']),
        'Some + Some gives no definite conclusion, and "mangoes are fruits" is outside knowledge: the statements only say SOME fruits are mangoes.',
        f'The yellow mangoes may be exactly the mangoes that are not fruits in the diagram, so II is not certain; I is not certain either.<br>Answer: <b>({mango}) {CODE[mango]}</b>'))
    assert pen == 'C'
    C.append(trap('t03-either', T3,
        work('No pen is a marker. Some markers are erasers. I. Some erasers are pens. II. No pen is an eraser. Which follow? (Practice Q12)',
             ['No + Some: nothing definite links pens and erasers',
              'So I does not follow and II does not follow',
              'Answer: (D) neither follows']),
        'I and II are a complementary pair (same terms, "Some … are" against "No …"): one of them must be true, so the answer is "either".',
        f'Neither is certain alone, but in every diagram exactly one holds.<br>Answer: <b>({pen}) {CODE[pen]}</b> (the book key prints (d))'))
    C.append(trap('t03-side', T4,
        work('Arun said, "Ishika is the daughter of my mother\'s daughter." How is Arun related to Ishika?',
             ['My mother\'s daughter = Arun\'s sister',
              'Her daughter Ishika = Arun\'s niece',
              'Answer: niece']),
        'The question asks how ARUN is related to Ishika: answer from Arun\'s side, not Ishika\'s.',
        'Ishika is Arun\'s niece, so Arun is <b>Ishika\'s (maternal) uncle</b>'))
    C.append(trap('t03-only', T4,
        work('Introducing a woman, a man said, "Her husband is the only son of my father." How is the woman related to the man?',
             ['The only son of my father = my brother',
              'Her husband is my brother',
              'Answer: sister-in-law']),
        'If my father has only one son and I am a man, that son is me, not a brother.',
        'The only son of my father = the man himself ⇒ her husband is the man ⇒ she is his <b>wife</b>'))
    nep26 = sum(26 - POS[c] for c in 'NEP')
    C.append(trap('t03-rev', T5,
        work('Each letter is replaced by its reverse position (A = 26, B = 25, …, Z = 1). Find the code sum for NEP.',
             ['Reverse position = 26 − position',
              f'N = 26 − 14 = {26 - POS["N"]}, E = 26 − 5 = {26 - POS["E"]}, P = 26 − 16 = {26 - POS["P"]}',
              f'NEP = {nep26}']),
        'Reverse position = 27 − position (check: A = 27 − 1 = 26). Using 26 makes every letter one short.',
        f'N = {REV["N"]}, E = {REV["E"]}, P = {REV["P"]} ⇒ NEP = <b>{near(nep, 46)}</b>'))
    return C
