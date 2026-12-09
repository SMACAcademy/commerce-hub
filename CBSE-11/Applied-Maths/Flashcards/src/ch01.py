"""Ch 1 Numbers and Quantification: formula flashcards. Every number below is computed here (binary conversions by
division, logs with math.log10, word-numerals by their code tables); `near` ties it to the figure the verified Notes
(Study-Guides/src/frag/ch01_detail.html) print. Figures are the Notes' own (h.fig)."""
from fractions import Fraction as Fr

CH = 1
TITLE = 'Numbers and Quantification'
UNIT = 'I'
TOPICS = [
    ('Binary numbers', '1-1-binary-number-system'),
    ('Indices', '1-2-indices-powers-exponents'),
    ('Logarithm: meaning', '1-3-logarithm-and-antilogarithm'),
    ('Laws of logarithms', 'worked-examples-laws-of-logarithms'),
    ('Log tables', '1-3-3-logarithmic-tables-characteristic-mantissa'),
    ('Antilog and calculation', '1-3-4-antilogarithm'),
    ('Applications of logs', '1-3-5-importance-applications-of-logarithms'),
    ('Bhartiya numeration', '1-4-bh-rat-ya-system-of-numeration'),
]

GAPS = {
    'c1-idx-zero': '<span class="fr"><span>1</span><span>a<sup>n</sup></span></span>',
    'c1-idx-frac': '(<sup>n</sup>√a)<sup>m</sup>',
    'c1-idx-laws': 'a<sup>mn</sup>',
    'c1-log-def': 'b ≠ 1',
    'c1-log-sys': '2.303',
    'c1-log-base': '<span class="fr"><span>log<sub>c</sub>M</span><span>log<sub>c</sub>a</span></span>',
    'c1-char': '−(zeros just after the point + 1)',
    'c1-digits': ' + 1',
    'c1-antilog': '<b>(n + 1)</b>',
    'c1-antilog-neg': '<b>(n − 1) zeros</b>',
    'c1-richter': '<span class="fr"><span>A</span><span>A<sub>0</sub></span></span>',
}


def cards(h):
    fr, num, g, near, card, ex, fig = h.fr, h.num, h.g, h.near, h.card, h.ex, h.fig
    m = h.math
    log10 = m.log10
    F = lambda n, has: fig('ch01_detail', n, has)
    bar = lambda n: f'<span style="text-decoration:overline">{n}</span>'
    ff = lambda q: (f'−{fr(-q.numerator, q.denominator)}' if q < 0 else fr(q.numerator, q.denominator)) if q.denominator != 1 else g(q.numerator)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8 = (t for t, _ in TOPICS)

    # ---------------- Binary numbers ----------------
    b13 = bin(13)[2:]
    C.append(card('c1-bit', T1,
        'Binary system: which digits, what are a bit and a byte, and what is each place worth?',
        'Only the digits <b>0 and 1</b> (OFF / ON of a circuit). One binary digit = a <b>bit</b>; 8 bits = 1 <b>byte</b>.<br>'
        'Place values from the right: 2<sup>0</sup> = 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024 …',
        ex('Assertion: 13 is written 1101 in binary. Reason: a binary number expresses the number as a sum of powers of 2. (A–R, Notes 1.1)',
           ['13 = 8 + 4 + 1 = 2<sup>3</sup> + 2<sup>2</sup> + 2<sup>0</sup>',
            f'Put 1 in places 3, 2, 0 and 0 in place 1 ⇒ ({b13})<sub>2</sub>',
            'A is true, R is true and R explains A'],
           '(a)'),
        note='Uses: CPU/ALU machine code, storage, logic gates, Wi-Fi and optical fibre, multimedia, cryptography (simple, low error, reliable).',
        trap='Odd number ⇒ the binary ends in 1; even ⇒ it ends in 0.'))
    assert b13 == '1101'

    n, ladder = 239, []
    while n > 1:
        ladder.append(f'{n} ÷ 2 = {n // 2} r {n % 2}'); n //= 2
    b239 = '1' + ''.join(s[-1] for s in reversed(ladder))
    assert b239 == bin(239)[2:] == '11101111'
    C.append(card('c1-d2b', T1,
        'How do you convert a decimal number to binary?',
        'Divide by 2 again and again, writing each remainder, until the quotient is 1.<br>'
        'Read the last quotient 1, then the remainders from <b>bottom to top</b>.',
        ex('Convert 239 to binary. (Notes 1.1.2)',
           [' · '.join(ladder[:4]), ' · '.join(ladder[4:]),
            f'Read 1, then the remainders upward ⇒ ({b239})<sub>2</sub>'],
           f'(239)<sub>10</sub> = ({b239})<sub>2</sub>'),
        note='Memory hook: DIVIDE, then READ UP.',
        trap='Reading the remainders top to bottom, or dropping the last quotient 1 (it is the leading bit).'))

    s682 = '1010101010'
    terms = [2 ** (len(s682) - 1 - i) for i, d in enumerate(s682) if d == '1']
    C.append(card('c1-b2d', T1,
        'How do you convert a binary number to decimal?',
        '(x<sub>n</sub> … x<sub>1</sub>x<sub>0</sub>)<sub>2</sub> = x<sub>n</sub>·2<sup>n</sup> + … + x<sub>1</sub>·2<sup>1</sup> + x<sub>0</sub>·2<sup>0</sup>'
        ' &nbsp;— add the place values that hold a 1',
        ex('Convert (1010101010)<sub>2</sub> to decimal. (Notes 1.1.3)',
           ['Places from the right are 2<sup>0</sup> … 2<sup>9</sup>; the 1s sit in places 9, 7, 5, 3, 1',
            f'= {" + ".join(str(t) for t in terms)}'],
           f'({near(sum(terms), 682)})<sub>10</sub>'),
        fig=F(0, 'from the RIGHT'),
        trap='The right-most place is 2<sup>0</sup> = 1, not 2<sup>1</sup>.'))
    assert sum(terms) == int(s682, 2)

    pw = [5, 7, 8, 9, 11, 12, 14]
    b23456 = bin(23456)[2:]
    tz = len(b23456) - len(b23456.rstrip('0'))
    assert sum(2 ** k for k in pw) == 23456 and b23456 == '101101110100000'
    C.append(card('c1-zeros', T1,
        'Binary expansion: what is it, and what do the 0s at the right end of a binary number tell you?',
        'Binary expansion = the number written as a <b>sum of powers of 2</b>.<br>'
        'Number of 0s at the right end = the power of 2 that divides the number exactly.',
        ex('Write 23456 as a sum of powers of 2 and in binary. Which power of 2 divides it? (Book box, 1.1)',
           ['23456 = ' + ' + '.join(f'2<sup>{k}</sup>' for k in pw),
            f'Places 14 … 0 ⇒ ({b23456})<sub>2</sub>',
            f'It ends in {tz} zeros ⇒ 2<sup>{tz}</sup> divides it: 23456 = {2 ** tz} × {23456 // 2 ** tz}'],
           f'({b23456})<sub>2</sub>; 2<sup>{tz}</sup>'),
        note='2<sup>k</sup> in binary is 1 followed by k zeros (1024 = 2<sup>10</sup> = 10000000000).'))

    # ---------------- Indices ----------------
    d = Fr(1, 9) - Fr(1, 25)
    q12 = Fr(1) / d
    r12 = Fr(round(q12.numerator ** 0.5), round(q12.denominator ** 0.5))
    assert r12 ** 2 == q12
    C.append(card('c1-idx-zero', T2,
        'What do a<sup>0</sup> and a<sup>−n</sup> mean? What about 0<sup>0</sup>?',
        'a<sup>0</sup> = 1 (a ≠ 0) &nbsp;·&nbsp; a<sup>−n</sup> = ' + fr('1', 'a<sup>n</sup>') + ' &nbsp;·&nbsp; 0<sup>0</sup> is not defined (indeterminate)',
        ex('Evaluate [(3<sup>−2</sup> − 5<sup>−2</sup>)<sup>17</sup> ÷ (3<sup>−2</sup> − 5<sup>−2</sup>)<sup>18</sup>]<sup>1/2</sup>. (Practice Q12)',
           ['Quotient law: 17 − 18 = −1 ⇒ [(3<sup>−2</sup> − 5<sup>−2</sup>)<sup>−1</sup>]<sup>1/2</sup>',
            f'3<sup>−2</sup> − 5<sup>−2</sup> = {fr(1, 9)} − {fr(1, 25)} = {ff(d)}',
            f'Power −1 flips it: {ff(q12)}; then the square root ⇒ {ff(r12)}'],
           ff(r12)),
        note='a<sup>m</sup>/a<sup>m</sup> = a<sup>0</sup> = 1: that is why a<sup>0</sup> = 1.',
        trap='a<sup>−n</sup> is not negative: it is 1/a<sup>n</sup>. And −3<sup>2</sup> = −9 but (−3)<sup>2</sup> = 9.'))

    a1, a2, a3 = 0.25 ** 0.5, 0.01 ** -0.5, 27 ** (2 / 3)
    tot = a1 + a2 - a3
    C.append(card('c1-idx-frac', T2,
        'What do a<sup>1/n</sup> and a<sup>m/n</sup> mean?',
        'a<sup>1/n</sup> = <sup>n</sup>√a &nbsp;·&nbsp; a<sup>m/n</sup> = (<sup>n</sup>√a)<sup>m</sup> &nbsp;(take the root first: smaller numbers)',
        ex('Evaluate √¼ + (0.01)<sup>−1/2</sup> − 27<sup>2/3</sup>. (Book Ex 4(b))',
           [f'√¼ = {fr(1, 2)}',
            f'(0.01)<sup>−1/2</sup> = (10<sup>−2</sup>)<sup>−1/2</sup> = 10<sup>1</sup> = {g(a2)}',
            f'27<sup>2/3</sup> = (<sup>3</sup>√27)<sup>2</sup> = 3<sup>2</sup> = {g(a3)}',
            f'{fr(1, 2)} + 10 − 9 = {fr(3, 2)}'],
           f'{fr(3, 2)}'),
        note='e.g. 9<sup>1/2</sup> = 3, 8<sup>1/3</sup> = 2, 81<sup>−3/4</sup> = 1/27.'))
    near(tot, 1.5, 1e-9)

    x0, y0 = 100 ** 0.2, 10 ** 0.6
    z = 1.2 / 0.4
    near(x0 ** z, y0 ** 2, 1e-9)
    C.append(card('c1-idx-laws', T2,
        'The five laws of indices?',
        'a<sup>m</sup>·a<sup>n</sup> = a<sup>m+n</sup> &nbsp;·&nbsp; a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m−n</sup> &nbsp;·&nbsp; (a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup><br>'
        '(ab)<sup>m</sup> = a<sup>m</sup>b<sup>m</sup> &nbsp;·&nbsp; (a/b)<sup>m</sup> = a<sup>m</sup>/b<sup>m</sup>',
        ex('If 100<sup>0.20</sup> = x, 10<sup>0.60</sup> = y and x<sup>z</sup> = y<sup>2</sup>, find z. (Practice Q33)',
           ['x = (10<sup>2</sup>)<sup>0.20</sup> = 10<sup>0.40</sup> &nbsp;[power of a power]',
            'x<sup>z</sup> = 10<sup>0.4z</sup> and y<sup>2</sup> = 10<sup>1.2</sup>',
            f'Same base ⇒ 0.4z = 1.2 ⇒ z = {g(z)}'],
           f'z = {g(z)} (the book key prints 4)'),
        note='Memory hook: × → ADD · ÷ → SUBTRACT · ( )<sup>n</sup> → MULTIPLY, same base only.',
        trap='a<sup>m</sup> + a<sup>n</sup> ≠ a<sup>m+n</sup>, and (a + b)<sup>2</sup> ≠ a<sup>2</sup> + b<sup>2</sup>.'))

    ec = lambda n: (5 ** (n + 2) - 6 * 5 ** (n + 1)) / (13 * 5 ** n - 2 * 5 ** (n + 1))
    top, bot = 25 - 30, 13 - 10
    for n_ in (1, 2, 5):
        near(ec(n_), top / bot, 1e-12)
    C.append(card('c1-idx-common', T2,
        'How do you simplify a sum or difference of powers such as 5<sup>n+2</sup> − 6·5<sup>n+1</sup>?',
        'Split each power as a<sup>n</sup> × a number (5<sup>n+2</sup> = 25·5<sup>n</sup>), take a<sup>n</sup> common, then cancel it.',
        ex('Simplify ' + fr('5<sup>n+2</sup> − 6·5<sup>n+1</sup>', '13·5<sup>n</sup> − 2·5<sup>n+1</sup>') + '. (Book Ex 4(c))',
           ['5<sup>n+2</sup> = 25·5<sup>n</sup>; 6·5<sup>n+1</sup> = 30·5<sup>n</sup>; 2·5<sup>n+1</sup> = 10·5<sup>n</sup>',
            f'= {fr("5<sup>n</sup>(25 − 30)", "5<sup>n</sup>(13 − 10)")} = {fr(top, bot)}'.replace('-', '−')],
           f'−{fr(5, 3)}'),
        note='Same idea: 3<sup>n+4</sup> − 3<sup>n+2</sup> = 3<sup>n</sup>(81 − 9).'))

    nn = round(m.log(6561, 3) * 2)
    val = nn ** 1.5
    C.append(card('c1-idx-cmp', T2,
        'How do you solve an equation where the unknown is in the index?',
        'Write both sides as powers of the <b>same prime base</b>, then compare the indices: a<sup>x</sup> = a<sup>y</sup> ⇒ x = y (a ≠ 0, ±1).',
        ex('If (√3)<sup>n</sup> = 6561, find n<sup>3/2</sup>. (Practice Q3)',
           ['√3 = 3<sup>1/2</sup> and 6561 = 3<sup>8</sup>',
            f'3<sup>n/2</sup> = 3<sup>8</sup> ⇒ n/2 = 8 ⇒ n = {nn}',
            f'n<sup>3/2</sup> = (√16)<sup>3</sup> = 4<sup>3</sup> = {g(near(val, 64))}'],
           f'{g(val)}, option (a) (the book key prints (d) 16)'),
        trap='Answer the question asked: n = 16, but n<sup>3/2</sup> = 64.'))
    assert 3 ** 8 == 6561

    # ---------------- Logarithm: meaning ----------------
    near(81 ** 0.75, 27, 1e-9); near(2 ** -3, 1 / 8, 1e-12)
    C.append(card('c1-log-def', T3,
        'Definition of log<sub>b</sub>N, and the conditions on N and b?',
        'b<sup>x</sup> = N &nbsp;⇔&nbsp; log<sub>b</sub>N = x<br>N &gt; 0; base b &gt; 0 and b ≠ 1. The log itself may be negative.',
        ex('(i) Write (81)<sup>3/4</sup> = 27 in log form. (ii) Write log<sub>2</sub>(1/8) = −3 in exponential form. (Book Ex 5, 6)',
           ['(i) base 81, index 3/4, number 27 ⇒ log<sub>81</sub>27 = ¾',
            '(ii) base 2, log −3, number 1/8 ⇒ 2<sup>−3</sup> = 1/8'],
           'log<sub>81</sub>27 = ¾; 2<sup>−3</sup> = 1/8'),
        fig=F(2, 'mirror images'),
        note='When no base is written, log means log<sub>10</sub> (the common log).'))

    rt2 = round(m.log(8, 2 ** 0.5))
    C.append(card('c1-log-which', T3,
        'Memory trick: how do you read log<sub>b</sub>N in words?',
        '"b to <b>which power</b> gives N?" &nbsp;BASE<sup>ANSWER</sup> = NUMBER',
        ex('Find log<sub>√2</sub>8. (Self-check)',
           ['Ask: (√2) to which power gives 8?',
            '8 = 2<sup>3</sup> = ((√2)<sup>2</sup>)<sup>3</sup> = (√2)<sup>6</sup>'],
           f'{rt2}'),
        note='log<sub>2</sub>8 asks "2 to what power is 8?" → 3.'))
    near((2 ** 0.5) ** rt2, 8, 1e-9)

    C.append(card('c1-log-special', T3,
        'Three special values: log<sub>b</sub>b, log<sub>b</sub>1 and b<sup>log<sub>b</sub>a</sup>? And log of 0 or of a negative number?',
        'log<sub>b</sub>b = 1 &nbsp;·&nbsp; log<sub>b</sub>1 = 0 &nbsp;·&nbsp; b<sup>log<sub>b</sub>a</sup> = a<br>log 0 and log(−5) are <b>not defined</b>.',
        ex('Find log<sub>5</sub>0, log<sub>5</sub>1 and log<sub>5</sub>5. (Practice Q2, Q7)',
           ['log<sub>5</sub>0: no power of 5 gives 0 ⇒ not defined',
            'log<sub>5</sub>1: 5<sup>0</sup> = 1 ⇒ 0',
            'log<sub>5</sub>5: 5<sup>1</sup> = 5 ⇒ 1'],
           'Not defined, 0, 1')))

    ln2 = 2.303 * 0.3010
    C.append(card('c1-log-sys', T3,
        'Common and natural logs: bases, and how do you convert one to the other?',
        '<b>Common</b> log: base 10 (log x, used in log tables). <b>Natural</b> log (Napier): base e ≈ 2.718, written ln x.<br>'
        'ln N = 2.303 log N &nbsp;·&nbsp; log N = 0.4343 ln N',
        ex('Given log 2 = 0.3010, find ln 2.',
           ['ln N = 2.303 × log N',
            f'ln 2 = 2.303 × 0.3010 = {g(near(ln2, m.log(2), 0.0005))}'],
           f'≈ {g(ln2, 3)}'),
        trap='The book misprints 0.4343 as 0.43131.'))

    # ---------------- Laws of logarithms ----------------
    prod = Fr(9, 14) ** 2 * Fr(35, 24) / Fr(15, 16)
    assert prod == Fr(9, 14)
    C.append(card('c1-log-laws', T4,
        'Product, quotient and power laws of logarithms?',
        'log(MN) = log M + log N &nbsp;·&nbsp; log(M/N) = log M − log N &nbsp;·&nbsp; log M<sup>p</sup> = p log M',
        ex('Express as a single log: 2 log(9/14) + log(35/24) − log(15/16). (Book Ex 7)',
           ['2 log(9/14) = log(81/196) &nbsp;[p log M = log M<sup>p</sup>]',
            '= log[(81/196) × (35/24) × (16/15)] &nbsp;[sum → product, difference → divide]',
            f'(81/196) × (35/24) × (16/15) = {prod.numerator}/{prod.denominator}'],
           f'log({prod.numerator}/{prod.denominator})'),
        note='Each law comes from a law of indices (b<sup>m+n</sup> = b<sup>m</sup>b<sup>n</sup>).',
        trap='Write the law used in brackets at each step: CBSE gives step marks.'))

    for mm, nn_ in ((0.3, 0.1), (1.7, -0.4)):
        xv, yv = 10 ** (mm + nn_), 10 ** (mm - nn_)
        near(log10(10 * xv / yv ** 2), 1 - mm + 3 * nn_, 1e-9)
    C.append(card('c1-log-expand', T4,
        'How do you expand log of a product, quotient and powers, e.g. log(a<sup>3</sup>b<sup>2</sup>/c)?',
        'Products → add, divisions → subtract, powers → multiply in front:<br>log(a<sup>3</sup>b<sup>2</sup>/c) = 3 log a + 2 log b − log c',
        ex('If log x = m + n and log y = m − n, express log(10x/y<sup>2</sup>) in m and n. (Notes 1.3)',
           ['log(10x/y<sup>2</sup>) = log 10 + log x − 2 log y',
            '= 1 + (m + n) − 2(m − n)'],
           '1 − m + 3n')))

    l2x = Fr(21, 4) / (1 + Fr(1, 2) + Fr(1, 4))
    x8 = 2 ** float(l2x)
    near(m.log(x8, 2) + m.log(x8, 4) + m.log(x8, 16), 21 / 4, 1e-9)
    C.append(card('c1-log-base', T4,
        'Change of base formula, and log<sub>a</sub>b × log<sub>b</sub>a = ?',
        'log<sub>a</sub>M = ' + fr('log<sub>c</sub>M', 'log<sub>c</sub>a') + ' &nbsp;·&nbsp; log<sub>a</sub>b · log<sub>b</sub>a = 1<br>'
        'Book form: log<sub>b<sub>2</sub></sub>N = log<sub>b<sub>1</sub></sub>N · log<sub>b<sub>2</sub></sub>b<sub>1</sub>',
        ex('Solve log<sub>2</sub>x + log<sub>4</sub>x + log<sub>16</sub>x = 21/4. (Notes 1.3)',
           ['Change to base 2: log<sub>4</sub>x = ½ log<sub>2</sub>x, log<sub>16</sub>x = ¼ log<sub>2</sub>x',
            f'(1 + ½ + ¼) log<sub>2</sub>x = (7/4) log<sub>2</sub>x = 21/4 ⇒ log<sub>2</sub>x = {g(float(l2x))}',
            f'x = 2<sup>{g(float(l2x))}</sup>'],
           f'x = {g(x8)}')))

    sols = [x for x in (-3, 3) if x * x - 1 > 0 and near(m.log(x * x - 1, 2), 3, 1e-12)]
    C.append(card('c1-log-solve', T4,
        'How do you solve an equation like log<sub>b</sub>(expression) = k?',
        'Rewrite it in exponential form: expression = b<sup>k</sup>. Solve, then <b>check</b> that every log argument is &gt; 0.',
        ex('Solve log<sub>2</sub>(x<sup>2</sup> − 1) = 3. (Notes 1.3, Solve (iii))',
           ['x<sup>2</sup> − 1 = 2<sup>3</sup> = 8 ⇒ x<sup>2</sup> = 9 ⇒ x = ±3',
            'Check: for x = ±3, x<sup>2</sup> − 1 = 8 &gt; 0, so both are allowed'],
           'x = ' + ' or '.join(g(s) for s in sols)),
        note='Also: log<sub>0.2</sub>(x + 1) = −2 ⇒ x + 1 = 0.2<sup>−2</sup> = 25 ⇒ x = 24.'))

    C.append(card('c1-log-never', T4,
        'Four things you must NEVER write with logs?',
        'log(M + N) ≠ log M + log N &nbsp;·&nbsp; log(M/N) ≠ log M / log N<br>(log M)<sup>2</sup> ≠ 2 log M &nbsp;·&nbsp; log 0, log(−x): not defined',
        ex('A: log(x<sup>2</sup> − 9) = log(x − 3) + log(x + 3) for all real x ≠ ±3. R: the log of a product is the sum of the logs. (A–R, Notes 1.3)',
           ['Try x = −4: x − 3 = −7 and x + 3 = −1 are negative, so the right side is not defined',
            'So A is false (it holds only for x &gt; 3); R is true'],
           '(d)'),
        note='In A–R questions on logs, test a negative x.'))

    # ---------------- Log tables ----------------
    chars = {N: m.floor(log10(N)) for N in (1297.3, 0.12973, 0.0012973, 0.00035)}
    assert list(chars.values()) == [3, -1, -3, -4]
    C.append(card('c1-char', T5,
        'Characteristic of log N: what is it, and the quick rule to find it?',
        'Characteristic = p when N = m × 10<sup>p</sup> (1 ≤ m &lt; 10).<br>'
        'N ≥ 1: (digits before the point) − 1 &nbsp;·&nbsp; 0 &lt; N &lt; 1: −(zeros just after the point + 1)',
        ex('Find the characteristic of log 1297.3, log 0.12973, log 0.0012973 and log 0.00035. (Notes 1.3.3)',
           ['1297.3: 4 digits before the point ⇒ 4 − 1 = 3',
            '0.12973: no zero after the point ⇒ −(0 + 1) = −1',
            '0.0012973: 2 zeros ⇒ −3; 0.00035: 3 zeros ⇒ −4'],
           f'3, {bar(1)}, {bar(3)}, {bar(4)}'),
        trap='The characteristic can be negative; the mantissa never is.'))

    md = 0.1106 + 0.0024
    C.append(card('c1-mant', T5,
        'Mantissa: what is it, and how do you read it from a log table?',
        'Mantissa = the decimal part of log N, <b>always positive</b>; ignore the decimal point and zeros of N.<br>'
        'First 2 digits → row · 3rd digit → column · 4th digit → mean difference (add).',
        ex('Find log 1297 from the table. (Book example, 1.3.3)',
           ['Row 12, column 9 → 1106; mean difference under 7 → 24',
            f'Mantissa = 0.1106 + 0.0024 = {md:.4f}',
            '1297 has 4 digits ⇒ characteristic 3'],
           f'log 1297 = {near(3 + md, log10(1297), 0.0001):.4f}'),
        note='log 2, log 20 and log 0.002 all have the same mantissa .3010.'))

    neg = -1.2572
    ch_, ma_ = m.floor(neg), round(neg - m.floor(neg), 4)
    assert (ch_, ma_) == (-2, 0.7428)
    C.append(card('c1-bar', T5,
        'A log comes out negative (e.g. −1.2572). How do you write it with a positive mantissa?',
        'Subtract 1 from the integer part and add 1 to the decimal part: −1.2572 = (−1 − 1) + (1 − 0.2572) = ' + bar(2) + '.7428<br>'
        'The bar means only the characteristic is negative: ' + bar(2) + '.7428 = −2 + 0.7428.',
        ex('log N = −1.2572. Write it with a positive mantissa. (Book Ex 8)',
           ['−1.2572 = −1 − 0.2572',
            '= (−1 − 1) + (1 − 0.2572)',
            f'= −2 + {g(ma_)}'],
           f'{bar(2)}.{str(ma_)[2:]}'),
        note='Self-check: −3.6 = ' + bar(4) + '.4.',
        trap='−1.2572 is NOT ' + bar(1) + '.2572.'))

    c32 = 32 * 0.3010
    assert len(str(2 ** 32)) == m.floor(c32) + 1
    C.append(card('c1-digits', T5,
        'How many digits does a big number N have?',
        'Digits in N = characteristic of log N + 1',
        ex('How many digits does 2<sup>32</sup> have? (log 2 = 0.3010) (Notes 1.3.4)',
           [f'log 2<sup>32</sup> = 32 × 0.3010 = {g(near(c32, 9.632))}',
            f'Characteristic = {m.floor(c32)}',
            f'Digits = {m.floor(c32)} + 1 = {m.floor(c32) + 1} (2<sup>32</sup> = {num(2 ** 32, 0)})'],
           f'{m.floor(c32) + 1} digits'),
        note='Same way: 3<sup>20</sup>: 20 × 0.4771 = 9.542 ⇒ 10 digits.'))

    # ---------------- Antilog and calculation ----------------
    C.append(card('c1-antilog', T6,
        'Antilog: what is it, and where does the decimal point go when the characteristic is n ≥ 0?',
        'log y = x ⇒ y = antilog x (= 10<sup>x</sup>). Read the antilog table with the <b>mantissa</b>.<br>'
        'Characteristic n ≥ 0 ⇒ put the decimal point after <b>(n + 1)</b> digits.',
        ex('Find antilog 2.3010. (Book Ex 12)',
           ['Mantissa .3010: row .30, column 1 → 2000; mean difference under 0 → 0 ⇒ 2000',
            'Characteristic 2 ⇒ point after 2 + 1 = 3 digits'],
           f'{near(10 ** 2.3010, 200, 0.02):.0f}')))

    lx = -2.0258
    c13, m13 = m.floor(lx), round(lx - m.floor(lx), 4)
    x13 = 10 ** lx
    C.append(card('c1-antilog-neg', T6,
        'Antilog with a negative characteristic ' + bar('n') + ': where does the decimal point go?',
        'First make the mantissa positive (bar form). Characteristic ' + bar('n') + ' ⇒ write <b>(n − 1) zeros</b> after the point, then the digits.',
        ex('If log x = −2.0258, find x. (Book Ex 13)',
           [f'−2.0258 = (−2 − 1) + (1 − 0.0258) = {bar(3)}.{str(m13)[2:]}',
            'Row .97, column 4 → 9419; mean difference under 2 → 4 ⇒ 9423',
            f'Characteristic {bar(3)} ⇒ 3 − 1 = 2 zeros after the point'],
           f'x = {g(near(x13, 0.009423, 1e-6), 6)}'),
        note='Self-check: antilog ' + bar(2) + '.3010 = 0.02.'))
    assert (c13, m13) == (-3, 0.9742)

    l320 = round(log10(320), 4)
    hx = g(l320 / 2, 5)
    x14 = m.floor(10 ** (l320 / 2) * 100) / 100   # a 4-figure antilog table gives 4 significant digits
    C.append(card('c1-root', T6,
        'How do you find a square root or cube root with log tables?',
        'log <sup>n</sup>√N = ' + fr('1', 'n') + ' log N, then take the antilog.',
        ex('Find √320 using logs. (Book Ex 14)',
           [f'log 320 = {g(near(l320, 2.5051, 0.0001), 4)}',
            f'log x = ½ × {g(l320, 4)} = {hx}',
            f'x = antilog {hx} (characteristic 1 ⇒ 2 digits before the point)'],
           f'x ≈ {near(x14, 17.88, 0.001):.2f} (check: √320 = {g(320 ** 0.5, 3)})'),
        trap='Half of a bar log: make the characteristic divisible first, e.g. ½(' + bar(3) + '.4) = ½(' + bar(4) + ' + 1.4) = ' + bar(2) + '.7.'))

    la, lb, lc = round(log10(23.42), 4), round(log10(73.9), 4), round(log10(0.234), 4)
    tot15 = la / 2 + lb - lc
    C.append(card('c1-logcalc', T6,
        'Products, quotients and powers with log tables: method?',
        'log of the answer = Σ logs of the factors − Σ logs of the divisors (powers and roots multiply the log). Then take the antilog.',
        ex('Evaluate (23.42)<sup>1/2</sup> × 73.9 ÷ 0.234. (Book Ex 15)',
           [f'log 23.42 = {g(near(la, 1.3696, 0.00005), 4)}, log 73.9 = {g(near(lb, 1.8686, 0.00005), 4)}, log 0.234 = {bar(1)}.3692 = {g(lc, 4)}',
            f'log x = ½({g(la, 4)}) + {g(lb, 4)} + {g(-lc, 4)} = {g(near(tot15, 3.1842, 0.0001), 4)}',
            'x = antilog 3.1842 (characteristic 3 ⇒ 4 digits before the point)'],
           f'≈ {near(10 ** 3.1842, 1528, 0.5):.0f} (exactly {g(23.42 ** 0.5 * 73.9 / 0.234, 2)})'),
        note='The book prints log 23.42 = 1.3692 and log 73.9 = 1.8685; the table gives 1.3696 and 1.8686. The answer 1528 is unchanged.',
        trap='Subtracting a bar log: change it to an ordinary negative number first (' + bar(1) + '.3692 = −0.6308).'))

    # ---------------- Applications of logs ----------------
    R = log10(2020)
    C.append(card('c1-richter', T7,
        'Richter scale: the formula for the magnitude R of an earthquake?',
        'R = log<sub>10</sub>' + fr('A', 'A<sub>0</sub>') + ' &nbsp;(A = wave amplitude, A<sub>0</sub> = reference amplitude)',
        ex('An earthquake has a wave amplitude 2020 times the reference wave. Find its Richter magnitude (2 d.p.). (Notes 1.3.5)',
           ['A = 2020 A<sub>0</sub> ⇒ R = log<sub>10</sub>2020',
            f'= 3 + 0.3054 = {g(near(R, 3.3054, 0.0001), 4)}'],
           f'R ≈ {g(R, 2)} (the book rounds to 3.3)'),
        note='Logs squeeze huge ranges into small scales: Richter, decibel, pH, star brightness.'))

    lP = 0.6721 + 19 * 0.0086
    t2 = 0.3010 / 0.0086
    C.append(card('c1-growth', T7,
        'Growth problem P = P<sub>0</sub>(1 + r)<sup>t</sup>: how do you find P, or the time t?',
        'Take log of both sides: log P = log P<sub>0</sub> + t log(1 + r). Use the laws to isolate the unknown, then antilog.',
        ex('World population P = 4.7(1.02)<sup>t</sup> billion, t years after 2010. (i) Population in 2029? (ii) Year when it is double that of 2020? (Case study, Notes 1.3.5)',
           [f'(i) t = 19: log P = 0.6721 + 19 × 0.0086 = {g(near(lP, 0.8355, 0.00005), 4)} ⇒ P ≈ {g(near(10 ** lP, 6.847, 0.001), 3)} billion',
            '(ii) 4.7(1.02)<sup>t</sup> = 2 × 4.7(1.02)<sup>10</sup> ⇒ (t − 10) log 1.02 = log 2',
            f't − 10 = 0.3010/0.0086 = {g(near(t2, 35, 0.001), 2)} ⇒ t = {round(t2) + 10}'],
           f'(i) ≈ {num(round(10 ** lP * 1000), 0)} million (ii) {2010 + round(t2) + 10}'),
        note='Use the table values log 2 = 0.3010, log 3 = 0.4771, log 5 = 0.6990, log 7 = 0.8451.'))

    # ---------------- Bhartiya numeration ----------------
    khyu, ghr = (2 + 30) * 10 ** 4, 4 * 10 ** 6
    C.append(card('c1-arya', T8,
        'Āryabhaṭa system: what are consonants and vowels worth, and how is a word turned into a number?',
        'Consonants k … m = 1 … 25; y 30, r 40, l 50, v 60, ś 70, ṣ 80, s 90, h 100.<br>'
        'Vowels: a = 1, i = 10<sup>2</sup>, u = 10<sup>4</sup>, ṛ = 10<sup>6</sup>, ḷ = 10<sup>8</sup>, e = 10<sup>10</sup>.<br>'
        'Each syllable = (sum of its consonants) × vowel; then <b>add</b> the syllables.',
        ex('Decode khyughṛ, Āryabhaṭa\'s number of solar revolutions in a yuga. (Book Ex 17(ii))',
           [f'khyu = (kh + y) × u = (2 + 30) × 10<sup>4</sup> = {num(khyu, 0)}',
            f'ghṛ = gh × ṛ = 4 × 10<sup>6</sup> = {num(ghr, 0)}',
            f'Add: {num(khyu, 0)} + {num(ghr, 0)}'],
           num(near(khyu + ghr, 4320000), 0)),
        trap='Add the syllable values; do not write them side by side.'))

    C.append(card('c1-arya-write', T8,
        'Āryabhaṭa system: how do you WRITE a number like 3 × 10<sup>8</sup> as a syllable?',
        'Pick the consonant for the digit part and the vowel for the power of 10: digit × 10<sup>2k</sup> ⇒ consonant + the vowel worth 10<sup>2k</sup>.',
        ex('Write the speed of light, 3 × 10<sup>8</sup>, in the Āryabhaṭa system. Also decode vyakti. (CYP 1.5, Book Ex 17(i))',
           ['3 = g (3rd consonant); 10<sup>8</sup> = ḷ ⇒ gḷ',
            f'vya = (v + y) × 1 = (60 + 30) = {60 + 30}; kti = (k + t) × 10<sup>2</sup> = (1 + 16) × 100 = {(1 + 16) * 100}',
            f'vyakti = 90 + 1700 = {90 + 1700}'],
           f'gḷ; vyakti = {near(90 + 1700, 1790)}')))

    words = [('vibudha', 33), ('netra', 2), ('gaja', 8), ('ahi', 8), ('hutāśana', 3), ('tri', 3), ('guṇa', 3), ('veda', 4),
             ('bha', 27), ('vāraṇa', 8), ('bāhavaḥ', 2)]
    circ = int(''.join(str(v) for _, v in reversed(words)))
    pi_m = circ / 9e11
    C.append(card('c1-bhuta', T8,
        'Bhūta-saṅkhyā system: how are numbers written, and in which direction are they read?',
        'A <b>word</b> stands for a number (things that come in that number): kha/pūrṇa 0, candra 1, netra/bāhu 2, agni/guṇa 3, veda 4, bāṇa 5, ṛtu/rasa 6, ṛṣi 7, vasu 8, graha 9.<br>'
        'Digits are read <b>right → left</b>.',
        ex('Mādhava\'s verse gives the circumference: vibudha 33, netra 2, gaja 8, ahi 8, hutāśana 3, tri 3, guṇa 3, veda 4, bha 27, vāraṇa 8, bāhavaḥ 2, with diameter 9 × 10<sup>11</sup>. Find π. (Notes 1.4 B)',
           ['Read the values right to left: 2, 8, 27, 4, 3, 3, 3, 8, 8, 2, 33',
            f'Circumference = {circ}',
            f'π ≈ {circ} ÷ (9 × 10<sup>11</sup>)'],
           f'π ≈ {g(near(pi_m, m.pi, 1e-11), 11)} (correct to 11 decimal places)'),
        note='aṅkānāṁ vāmato gatiḥ: numbers move to the left.'))
    assert circ == 2827433388233

    KT = {'ga': 3, 'ṇi': 5, 'ta': 6, 'a': 0, 'gni': 0}
    kt = lambda syl: int(''.join(str(KT[s]) for s in reversed(syl)))
    C.append(card('c1-kata', T8,
        'Kaṭapayādi system: which letters carry the digits, and what are the rules?',
        'Consonants carry the digits: rows starting ka, ṭa, pa, ya count 1, 2, 3 …; ña and na = 0.<br>'
        'Vowels with consonants have no value; a vowel alone = 0; in a conjunct use the consonant just before the vowel. Read <b>right → left</b>.',
        ex('Find the Kaṭapayādi numbers of gaṇita and agni. (Notes 1.4 C)',
           ['ga-ṇi-ta = 3, 5, 6 ⇒ reverse ⇒ 653',
            'a-gni: a is a vowel alone = 0; gni → the consonant before the vowel is n = 0 ⇒ 0'],
           f'gaṇita = {near(kt(["ga", "ṇi", "ta"]), 653)}; agni = {kt(["a", "gni"])}'),
        note='Self-check: rāma → ra = 2, ma = 5 ⇒ 52.'))

    TV = {'a': 1, 'ā': 2, 'i': 3, 'ī': 4, 'u': 5, 'ū': 6, 'ai': 9}
    tm = lambda vs: int(''.join(str(TV[v]) for v in reversed(vs)))
    C.append(card('c1-tamil', T8,
        'Tamil svara (vowel-based) system: what carries the value?',
        'Every <b>vowel</b> carries a digit: a 1, ā 2, i 3, ī 4, u 5, ū 6, ê 7, e 8, ai 9, ô/o/au 0.<br>'
        'Consonants have no value (the opposite of Kaṭapayādi). Read <b>right → left</b>.',
        ex('Find the Tamil svara numbers of parahitam and uḷḷamuḍaiyān. (Notes 1.4 D)',
           ['pa-ra-hi-ta-(m): vowels a, a, i, a = 1, 1, 3, 1 ⇒ reverse ⇒ 1311',
            'u-ḷḷa-mu-ḍai-yā-(n): u, a, u, ai, ā = 5, 1, 5, 9, 2 ⇒ reverse ⇒ 29515'],
           f'{near(tm(["a", "a", "i", "a"]), 1311)}; {near(tm(["u", "a", "u", "ai", "ā"]), 29515)}')))

    C.append(card('c1-systems', T8,
        'Four Bhartiya systems: what carries the value in each, and how are the values combined?',
        '<b>Āryabhaṭa</b>: consonants × vowels, syllables <b>added</b>.<br><b>Bhūta-saṅkhyā</b>: whole words · <b>Kaṭapayādi</b>: consonants · '
        '<b>Tamil svara</b>: vowels — these three write digits <b>right → left</b>.',
        ex('Find the Āryabhaṭa value of "khi" and the Kaṭapayādi value of "rāma". (Self-check)',
           [f'Āryabhaṭa: kh = 2, i = 10<sup>2</sup> ⇒ 2 × 100 = {2 * 100}',
            'Kaṭapayādi: ra = 2, ma = 5 ⇒ right to left ⇒ 52'],
           f'{2 * 100}; 52'),
        note='India gave the world place value and zero (Āryabhaṭa, Brahmagupta, Bhāskara).'))

    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' 🪤 boxes ----------------
    trap, work = h.trap, h.work
    n, steps, rems = 43, [], []
    while n > 1:
        steps.append(f'{n} ÷ 2 = {n // 2} r {n % 2}'); rems.append(str(n % 2)); n //= 2
    wrong, right = ''.join(rems) + '1', '1' + ''.join(reversed(rems))
    assert right == bin(43)[2:] and int(wrong, 2) != 43
    C.append(trap('t01-readup', T1,
        work('Convert 43 to binary.', [' · '.join(steps[:3]), ' · '.join(steps[3:]), f'Remainders from the top, then the last quotient: ({wrong})<sub>2</sub>']),
        'The remainders must be read from the BOTTOM up, starting with the last quotient 1.',
        f'Read 1, then the remainders upward: <b>({right})<sub>2</sub></b>. Check: 32 + 8 + 2 + 1 = {32 + 8 + 2 + 1} (the wrong answer is {int(wrong, 2)}).'))

    C.append(trap('t01-addpow', T2,
        work('Find the value of 2<sup>10</sup> + 2<sup>10</sup>.', ['Same base, so add the indices', f'2<sup>10</sup> + 2<sup>10</sup> = 2<sup>20</sup> = {num(2 ** 20, 0)}']),
        'Indices are added only when powers are MULTIPLIED: a<sup>m</sup> + a<sup>n</sup> ≠ a<sup>m+n</sup>.',
        f'2<sup>10</sup> + 2<sup>10</sup> = 2 × 2<sup>10</sup> = 2<sup>11</sup> = <b>{num(2 ** 10 + 2 ** 10, 0)}</b>'))
    assert 2 ** 10 + 2 ** 10 == 2 ** 11

    v81 = 81 ** 0.75
    C.append(trap('t01-negidx', T2,
        work('Evaluate 81<sup>−3/4</sup>.', [f'81<sup>3/4</sup> = (<sup>4</sup>√81)<sup>3</sup> = 3<sup>3</sup> = {g(v81)}', f'So 81<sup>−3/4</sup> = −{g(v81)}']),
        'A negative index does not make the answer negative: a<sup>−n</sup> = 1/a<sup>n</sup>.',
        f'81<sup>−3/4</sup> = {fr("1", "81<sup>3/4</sup>")} = <b>{fr(1, g(v81))}</b>'))
    near(81 ** -0.75, 1 / 27, 1e-12)

    s_wrong, s_right = log10(25 + 200), log10(25 * 200)
    C.append(trap('t01-logsum', T4,
        work('Simplify log 25 + log 200 (log 5 = 0.6990).', ['log 25 + log 200 = log(25 + 200)', f'= log 225 = {s_wrong:.4f}']),
        'The product law turns a SUM of logs into the log of a PRODUCT: log M + log N = log MN, not log(M + N).',
        f'log 25 + log 200 = log(25 × 200) = log 5000 = 3 + log 5 = <b>{near(s_right, 3 + 0.6990, 0.0001):.4f}</b>'))

    C.append(trap('t01-bar', T5,
        work('log N = −1.2572. Write it with a positive mantissa.', ['Keep the digits and put the minus sign on top', f'−1.2572 = {bar(1)}.2572']),
        f'{bar(1)}.2572 means −1 + 0.2572 = {g(-1 + 0.2572)}, not −1.2572. The mantissa must be positive: add and subtract 1.',
        f'−1.2572 = (−1 − 1) + (1 − 0.2572) = −2 + {1 - 0.2572:.4f} = <b>{bar(2)}{f"{1 - 0.2572:.4f}"[1:]}</b>'))
    assert round(-2 + 0.7428, 4) == -1.2572

    w15 = la / 2 + lb - (1 + 0.3692)
    C.append(trap('t01-subbar', T6,
        work('Evaluate (23.42)<sup>1/2</sup> × 73.9 ÷ 0.234 using logs. (log 23.42 = 1.3696, log 73.9 = 1.8686, log 0.234 = ' + bar(1) + '.3692)',
             [f'log x = ½(1.3696) + 1.8686 − 1.3692', f'= {la / 2:.4f} + {lb:.4f} − 1.3692 = {w15:.4f}', f'x = antilog {w15:.4f} ≈ {10 ** w15:.2f}']),
        f'{bar(1)}.3692 is −1 + 0.3692 = −0.6308, not +1.3692. Change a bar log to an ordinary negative number before subtracting it.',
        f'log x = {la / 2:.4f} + {lb:.4f} − (−0.6308) = {tot15:.4f} ⇒ x ≈ <b>{near(10 ** tot15, 1528, 0.5):.0f}</b>'))
    near(-1 + 0.3692, lc, 0.00005)

    kw = int(''.join(str(KT[s]) for s in ['ga', 'ṇi', 'ta']))
    C.append(trap('t01-reverse', T8,
        work('Find the Kaṭapayādi number of gaṇita.', ['ga = 3, ṇi = 5, ta = 6', f'gaṇita = {kw}']),
        'In Kaṭapayādi (and Tamil svara, Bhūta-saṅkhyā) the digits are read RIGHT to LEFT: reverse them.',
        f'Digits 3, 5, 6 reversed ⇒ gaṇita = <b>{kt(["ga", "ṇi", "ta"])}</b>'))
    return C
