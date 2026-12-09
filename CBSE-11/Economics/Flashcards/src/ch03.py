"""Ch 3 Organisation of Data (Statistics for Economics): revision cards. Facts are tied to the verified Notes
(Economics/src/frag/ch03_detail.html) with h.cite(...). Every number is COMPUTED here from the Notes' raw data and tied with h.near:
the 40 marks (range, tally counts, class marks, relative frequencies, both cumulative frequencies, the split of the crowded class,
loss of information), the 30 brick-kiln wages (inclusive classes and their adjustment), the 30 household sizes (frequency array),
the 24 milk suppliers, the Self-Help Group and tea-stall cases, the MCQ class marks and limits, and Fig 3.1's totals.
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and numericals; trap cards come from the Notes' Trap boxes."""
import re

CH = 3
TITLE = 'Organisation of Data'
UNIT = '2'
TOPICS = [
    ('Raw data and classification', '3-1-why-organise-data'),
    ('Kinds of classification', '3-3-kinds-of-classification'),
    ('Continuous and discrete variables', '3-4-variables-continuous-and-discrete'),
    ('Frequency distribution: the terms', '3-5-frequency-distribution-the-vocabulary'),
    ('Preparing a frequency distribution', '3-6-preparing-a-frequency-distribution-step-by-s'),
    ('Exclusive, inclusive and adjustment', '3-7-exclusive-and-inclusive-methods'),
    ('Cumulative frequency', '3-9-cumulative-frequency-distribution'),
    ('Unequal and open-end classes', '3-10-equal-and-unequal-class-intervals'),
    ('Loss of information', '3-12-loss-of-information'),
    ('Frequency array and bivariate', '3-13-discrete-frequency-distribution-frequency-a'),
]

GAPS = {
    'c03-uses': '<b>C</b>ompare',
    'c03-formula': '(UL + LL) ÷ 2',
    'c03-cvd': '<b>Counting</b>',
    'c03-adjust': '<b>Subtract</b> it from every lower limit',
    'c03-cf': 'ends with <b>N</b>',
    'c03-loss': '<b>class mark</b>',
    'c03-steps': '<b>6 and 15</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')

MARKS = [57, 31, 50, 52, 59, 56, 38, 45, 60, 65, 75, 50, 85, 40, 44, 23, 68, 81, 78, 27,
         70, 55, 29, 34, 42, 46, 30, 36, 63, 58, 53, 69, 88, 47, 49, 72, 96, 66, 74, 61]
WAGES = [480, 675, 555, 450, 540, 530, 740, 645, 550, 580, 700, 500, 565, 590, 610, 470, 495, 445, 510, 560,
         420, 570, 600, 690, 625, 650, 545, 640, 520, 595]
HOUSE = [5, 4, 3, 4, 3, 2, 1, 5, 3, 3, 4, 4, 6, 5, 2, 7, 3, 5, 1, 5, 2, 6, 4, 4, 4, 3, 2, 4, 4, 3]
MILK = [12, 7, 18, 22, 9, 15, 25, 14, 11, 19, 6, 23, 17, 13, 21, 10, 16, 8, 20, 15, 24, 12, 18, 14]


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def excl(data, lo, hi, w):
    """exclusive classes lo–lo+w … : a value equal to an upper limit goes to the next class"""
    out = [(a, a + w, sum(1 for x in data if a <= x < a + w)) for a in range(lo, hi, w)]
    assert sum(f for *_, f in out) == len(data)
    return out


def incl(data, lo, hi, w):
    """inclusive classes lo–(lo+w−1) … : both limits belong to the class"""
    out = [(a, a + w - 1, sum(1 for x in data if a <= x <= a + w - 1)) for a in range(lo, hi, w)]
    assert sum(f for *_, f in out) == len(data)
    return out


def less_than(fs):
    out, run = [], 0
    for f in fs:
        run += f; out.append(run)
    return out


def more_than(fs):
    return [sum(fs[i:]) for i in range(len(fs))]


def cards(h):
    card, ex, trap, work, near, num, g, fr = h.card, h.ex, h.trap, h.work, h.near, h.num, h.g, h.fr
    N = 'ch03_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []
    pct = lambda a, b: g(a / b * 100, 1)

    # ---------------- Raw data and classification ----------------
    assert len(MARKS) == 40
    hi, lo = near(max(MARKS), 96), near(min(MARKS), 23)
    below40 = near(sum(1 for x in MARKS if x < 40), 8)
    cite('Data in the form in which they were collected', 'unclassified or ungrouped data',
         'arranging data into groups or classes according to their common characteristics', 'the basis of classes depends on the purpose of the study',
         'lowest = 23, highest = 96, so range = 96 − 23 = 73', 'How many students scored below 40?', '< 40 8')
    C.append(card('c03-raw', T[0],
        'Define <b>raw data</b> and <b>classification</b>.',
        '<div class="lt"><b>Raw data</b>: data in the form in which they were collected, not arranged or grouped (unclassified, ungrouped). Large, untidy, hard to use.</div>'
        '<div class="lt" style="margin-top:6px"><b>Classification</b>: arranging data into groups or classes by their <b>common characteristics</b>; the basis depends on the <b>purpose</b> of the study.</div>',
        ex('A teacher has the raw marks of 40 students (57, 31, 50, 52, …). What is the highest mark, and how many scored below 40? Why is this slow from raw data?',
           ['You must read all 40 numbers each time', f'Highest = {hi}, lowest = {lo}', f'Below 40: {below40} students (the "less than 40" cf, once classified)'],
           f'Highest {hi}; {below40} students below 40; classification makes such questions easy'),
        note='Like a uniform shop: sorted stock is found in seconds and shows which sizes are running short.'))

    cite('Only Clever Children Score Points', 'brings order to a mass of raw data', 'main features seen at a glance', 'data for further analysis',
         'the Census becomes meaningful only after its data on every person are classified')
    C.append(card('c03-uses', T[0],
        'State the <b>objectives</b> (uses) of classification.',
        ul('<b>O</b>rder: brings order to a mass of raw data', '<b>C</b>ondense: main features seen at a glance', '<b>C</b>ompare classes, places, years',
           '<b>S</b>imilarities and differences come out (patterns)', '<b>P</b>repares data for analysis (averages, graphs, correlation)') +
        mn('"Only Clever Children Score Points"'),
        ex('Why is the Census meaningful only after classification?',
           ['Raw data on every person are far too bulky to read', 'Grouped by gender, age, literacy, occupation and residence, the patterns appear'],
           'Classification condenses and orders the data so they can be compared and analysed')))

    # ---------------- Kinds of classification ----------------
    cite('Chronological (temporal)', 'time series', 'Spatial (geographical)', 'Qualitative (by attributes)', 'Quantitative (by variables)',
         '"T-P-A-V" (Time, Place, Attribute, Variable)', 'Classification of data by districts of Tamil Nadu is', '(b) spatial',
         '2022 – 410, 2023 – 436, 2024 – 452, 2025 – 470, 2026 – 495', 'Pollachi 32, Thanjavur 21, Kanyakumari 17, Tiruppur 12')
    C.append(card('c03-kinds', T[1],
        'Name the <b>four kinds</b> of classification, with the basis of each.',
        cmp(['Kind', 'Basis', 'Example'],
            [['<b>Chronological</b>', 'Time', 'Admissions 2022–2026 (time series)'],
             ['<b>Spatial</b>', 'Place', 'Coconut sales by district'],
             ['<b>Qualitative</b>', 'Attribute', 'Workers by gender, then skill'],
             ['<b>Quantitative</b>', 'Variable', 'Marks in classes 20–30 …']]) +
        mn('"T-P-A-V": Time, Place, Attribute, Variable'),
        ex('Classification of data by districts of Tamil Nadu is (a) chronological (b) spatial (c) qualitative (d) quantitative.',
           ['The basis of grouping is place', 'Place → spatial (geographical)'],
           '(b) spatial'),
        note='Self-test: "rainfall in Chennai month by month" is chronological (temporal).'))

    f31 = h.fig(N, 0, 'manifold')
    v = {k: int(n) for k, n in re.findall(r'(Female|Male|Skilled|Unskilled) \((\d+)\)', f31)}
    nums = [int(n) for n in re.findall(r'(?:Skilled|Unskilled) \((\d+)\)', f31)]
    assert nums[0] + nums[1] == near(v['Female'], 150) and nums[2] + nums[3] == near(v['Male'], 90)
    tot31 = near(v['Female'] + v['Male'], 240)
    cite('Two attributes → manifold classification; one attribute (literate / illiterate) → simple classification',
         'Classification of a population as literate and illiterate is', '(b) simple qualitative')
    C.append(card('c03-qual', T[1],
        'What is <b>simple</b> and <b>manifold</b> qualitative classification?',
        ul('<b>Qualitative</b>: grouped by the <b>presence or absence</b> of an attribute that cannot be measured (gender, religion, literacy)',
           '<b>Simple</b>: one attribute (literate / illiterate)', '<b>Manifold</b>: two or more attributes in stages (gender, then skill)'),
        ex('Classification of a population as literate and illiterate is (a) quantitative (b) simple qualitative (c) manifold (d) chronological.',
           ['Literacy is an attribute, not a measurement', 'Only one attribute is used'],
           '(b) simple qualitative'),
        note=f'Fig 3.1: {tot31} workers = female {v["Female"]} ({nums[0]} skilled + {nums[1]} unskilled) + male {v["Male"]} ({nums[2]} + {nums[3]}).',
        fig=f31))

    # ---------------- Continuous and discrete ----------------
    cite('Can take any value within a range', 'Can take only certain (separate) values', 'finite jumps', 'Measuring', 'Counting',
         'Which is a discrete variable?', '(c) number of mobile phones in a house', 'Ans (c)')
    C.append(card('c03-cvd', T[2],
        'Distinguish <b>continuous</b> and <b>discrete</b> variables.',
        cmp(['Basis', 'Continuous', 'Discrete'],
            [['Values', '<b>Any</b> value in a range (151.47 cm)', 'Only <b>certain</b> values; jumps'],
             ['Obtained by', '<b>Measuring</b>', '<b>Counting</b>'],
             ['Examples', 'Height, weight, age, rainfall, time', 'Students, cars, children, die number']]) +
        mn('"How much?" (measure) → continuous · "How many?" (count) → discrete'),
        ex('Which is a discrete variable? (a) height of a student (b) daily temperature (c) number of mobile phones in a house (d) rainfall in July.',
           ['Height, temperature and rainfall are measured', 'Phones are counted: 2 or 3, never 2.5'],
           '(c) number of mobile phones in a house')))

    cite('Shoe sizes in India go 6, 6½, 7, 7½', '1/2, 1/4, 1/8, 1/16', 'can it take every value between two of its values?',
         'A: A discrete variable can never take fractional values. R: A discrete variable changes only by finite jumps. Ans (d)')
    C.append(card('c03-fraction', T[2],
        'Can a <b>discrete</b> variable take fractional values? What is the test?',
        ul('<b>Yes</b>: shoe sizes 6, 6½, 7, 7½ (never 6.3); 1/2, 1/4, 1/8, 1/16 …',
           '<b>Test</b>: can it take <b>every</b> value between two of its values? Yes → continuous; no → discrete'),
        ex('A: A discrete variable can never take fractional values. R: A discrete variable changes only by finite jumps. ' + AR,
           ['A is false: shoe size 6½ is discrete', 'R is true'],
           '(d)'),
        trap='Discrete does not mean "whole numbers only".'))

    # ---------------- Frequency distribution: terms ----------------
    f4050 = near(sum(1 for x in MARKS if 40 <= x < 50), 7)
    cite('LL = 40, UL = 50', '50 − 40 = 10', '(50 + 40) ÷ 2 = 45', '7 ÷ 40 = 17.5%', 'the class mark represents every value in the class',
         'The class mark of the class 30–50 is (a) 20 (b) 40', 'Ans (b)')
    C.append(card('c03-terms', T[3],
        'Explain the terms <b>class limits, class interval, class mark, class frequency</b> and <b>relative frequency</b> for the class 40–50.',
        ul('<b>Class limits</b>: lower 40, upper 50', '<b>Class interval</b> (width) = 50 − 40 = <b>10</b>',
           '<b>Class mark</b> = (50 + 40) ÷ 2 = <b>45</b>: it stands for every value in the class',
           f'<b>Class frequency</b> = number of values in the class = {f4050}', f'<b>Relative frequency</b> = {f4050} ÷ 40 = {pct(f4050, 40)}%'),
        ex('The class mark of the class 30–50 is (a) 20 (b) 40 (c) 80 (d) 50.',
           [f'Class mark = {fr("30 + 50", "2")}', f'= {g((30 + 50) / 2)}'],
           f'(b) {g((30 + 50) / 2)}'),
        trap='(a) 20 is the width, (c) 80 the sum of the limits: the class mark is their middle.',
        fig=h.fig(N, 1, 'Anatomy')))

    mk = [15, 25, 35, 45]
    w = mk[1] - mk[0]
    ll1 = near(mk[0] - w / 2, 10)
    mk3 = [105, 115, 125, 135]; w3 = mk3[1] - mk3[0]
    lim3 = [(m - w3 // 2, m + w3 // 2) for m in mk3]
    assert lim3 == [(100, 110), (110, 120), (120, 130), (130, 140)]
    cite('Class mark m = (Upper class limit + Lower class limit) ÷ 2', 'Number of classes ≈ Range ÷ Class width (round up )',
         'Relative frequency = f ÷ N', 'LL = m − h/2, UL = m + h/2', 'Class marks of a distribution are 15, 25, 35, 45. The lower limit of the first class is',
         'Ans (b) — width 10, so 15 − 5 = 10', 'Width 10 → 100–110, 110–120, 120–130, 130–140')
    C.append(card('c03-formula', T[3],
        'Write the formulas for <b>class mark, width, range, number of classes, relative frequency</b>, and the <b>limits from class marks</b>.',
        ul('Class mark m = (UL + LL) ÷ 2', 'Width h = UL − LL', 'Range = largest − smallest value',
           'Number of classes ≈ range ÷ width (<b>round up</b>)', 'Relative frequency = f ÷ N · Σf = N',
           'From class marks: h = gap between marks; LL = m − h/2, UL = m + h/2'),
        ex('Class marks are 15, 25, 35, 45. Find the lower limit of the first class. Then find the class limits for marks 105, 115, 125, 135.',
           [f'h = 25 − 15 = {w}; LL = 15 − {g(w / 2)} = {g(ll1)}', f'h = {w3}: 105 ± 5 → {lim3[0][0]}–{lim3[0][1]}'],
           f'{g(ll1)} · ' + ', '.join(f'{a}–{b}' for a, b in lim3))))

    # ---------------- Preparing a frequency distribution ----------------
    rng = near(hi - lo, 73)
    ncls = near(-(-rng // 10), 8)
    fd = excl(MARKS, 20, 100, 10)
    fs = [f for *_, f in fd]
    assert fs == [3, 5, 7, 9, 7, 5, 3, 1]
    cite('Usually between 6 and 15', 'Every fifth stroke is drawn across the previous four', '73 ÷ 10 = 7.3, so at least 8 classes',
         '3 + 5 + 7 + 9 + 7 + 5 + 3 + 1 = 40', 'Equal or unequal class intervals?', 'Prefer convenient widths: 5, 10, 20, 50, 100')
    C.append(card('c03-steps', T[4],
        'What <b>five questions</b> do you settle before making a frequency distribution, and what are the steps?',
        ul('<b>Equal or unequal</b> classes? (equal in most cases)', '<b>How many</b> classes? usually between <b>6 and 15</b>',
           '<b>What width</b>? classes ≈ range ÷ width (5, 10, 20, 50, 100)', '<b>Which limits</b>? first class holds the smallest value, last the largest',
           '<b>How to count</b>? tally: one stroke per value, every 5th stroke across the previous four') +
        '<div class="lt" style="margin-top:6px">Range → width → classes → tally → f → <b>check Σf = N</b> → class marks, cf</div>',
        ex('Make a frequency distribution of the 40 marks (lowest 23, highest 96) with width 10 (exclusive).',
           [f'Range = 96 − 23 = {rng}; {rng} ÷ 10 = {g(rng / 10)} → {ncls} classes, 20–30 … 90–100',
            'Tally each value once (30, 40, 50, 60, 70 go to the class they begin)', 'f = ' + ', '.join(map(str, fs)) + f' → Σf = {sum(fs)} ✔'],
           'f = ' + ', '.join(map(str, fs)) + f' (N = {sum(fs)})'),
        note='Always show the tally column, write the Total and check it equals the number of observations.'))

    rows = [[f'{a}–{b}', str(f), g((a + b) / 2), pct(f, 40) + '%'] for a, b, f in fd]
    assert [r[3] for r in rows] == ['7.5%', '12.5%', '17.5%', '22.5%', '17.5%', '12.5%', '7.5%', '2.5%']
    below50 = near(sum(fs[:3]), 15)
    top = near(sum(fs[-2:]), 4)
    cite('the class 50–60 has the most students (9, i.e. 22.5%); 15 students (37.5%) scored below 50 and only 4 scored 80 or more')
    C.append(card('c03-fdtable', T[4],
        'Write the frequency distribution of the 40 marks with <b>class marks</b> and <b>relative frequencies</b>, and interpret it.',
        cmp(['Marks', 'f', 'm', 'Rel. f'], rows + [['Total', str(sum(fs)), '', '100%']]),
        ex('From the table: which class has the most students, how many scored below 50, and how many 80 or more?',
           ['Largest f = 9 in 50–60 → 9 ÷ 40 = ' + pct(9, 40) + '%', f'Below 50: 3 + 5 + 7 = {below50} ({pct(below50, 40)}%)', f'80 or more: 3 + 1 = {top}'],
           f'50–60 (9, {pct(9, 40)}%) · {below50} below 50 · {top} scored 80+'),
        note='The distribution rises to a peak in the middle and falls on both sides.'))

    md = excl(MILK, 5, 30, 5)
    mf = [f for *_, f in md]
    assert mf == [4, 7, 7, 5, 1]
    mr = near(max(MILK) - min(MILK), 19)
    cite('5–10: 4 · 10–15: 7 · 15–20: 7 · 20–25: 5 · 25–30: 1 (total 24). Range = 25 − 6 = 19.')
    C.append(card('c03-milk', T[4],
        'Practice: how do you <b>tally</b> raw data into exclusive classes and check the result?',
        ul('Read the data <b>once</b>, value by value, and stroke the right class', 'A value equal to a limit goes to the class it <b>begins</b>',
           'Count strokes → f; the total must equal the number of values'),
        ex('Litres of milk supplied by 24 farmers: 12, 7, 18, 22, 9, 15, 25, 14, 11, 19, 6, 23, 17, 13, 21, 10, 16, 8, 20, 15, 24, 12, 18, 14. Make classes 5–10, 10–15, …',
           [f'Range = {max(MILK)} − {min(MILK)} = {mr}', '10 and 15 open the classes 10–15 and 15–20; 25 opens 25–30',
            ' · '.join(f'{a}–{b}: {f}' for a, b, f in md)],
           ' · '.join(f'{a}–{b}: {f}' for a, b, f in md) + f' (total {sum(mf)})')))

    # ---------------- Exclusive, inclusive, adjustment ----------------
    cite('The upper limit of one class is the lower limit of the next', 'Both limits are included in the same class', 'Continuous — no gaps',
         'Not continuous; needs adjustment', 'In the exclusive method, the value 60 is placed in the class (a) 50–60 (b) 60–70', 'Ans (b)',
         '40 occurs three times', 'the frequency would become 7 + 3 = 10')
    C.append(card('c03-exin', T[5],
        'Distinguish the <b>exclusive</b> and <b>inclusive</b> methods.',
        cmp(['Basis', 'Exclusive', 'Inclusive'],
            [['Form', '20–30, 30–40', '20–29, 30–39'],
             ['Value at UL', 'Goes to the <b>next</b> class', 'Stays in the <b>same</b> class'],
             ['Continuity', 'Continuous, no gaps', 'Gap → needs adjustment'],
             ['Best for', 'Continuous variables', 'Discrete data (whole numbers)']]),
        ex('In the exclusive method, the value 60 is placed in the class (a) 50–60 (b) 60–70 (c) either class (d) neither class.',
           ['Exclusive = upper limit excluded', '50–60 means "50 and above but under 60"'],
           '(b) 60–70'),
        note='Book slip: in NCERT Table 3.1 the mark 40 occurs three times (the book once says twice), so 30–40 would be 10, not 9.'))

    cm1019 = near((10 + 19) / 2, 14.5)
    cite('It is 10: either (30 − 20)', 'the class mark of 20–29 is (20 + 29) ÷ 2 = 24.5', 'The class mark of the inclusive class 10–19 is (a) 14.5', 'Ans (a)',
         'UL − LL + gap (29 − 20 + 1 = 10)')
    C.append(card('c03-inclw', T[5],
        'What are the <b>width</b> and <b>class mark</b> of an inclusive class such as 20–29?',
        ul(f'<b>Width</b> = UL − LL + gap = 29 − 20 + 1 = <b>{29 - 20 + 1}</b> (or the gap between lower limits, 30 − 20)',
           f'<b>Class mark</b> = (20 + 29) ÷ 2 = <b>{g((20 + 29) / 2)}</b>, not 25'),
        ex('The class mark of the inclusive class 10–19 is (a) 14.5 (b) 15 (c) 9 (d) 29.',
           [f'm = {fr("10 + 19", "2")}', f'= {g(cm1019)}'],
           f'(a) {g(cm1019)}')))

    wd = incl(WAGES, 400, 750, 50)
    wf = [f for *_, f in wd]
    assert wf == [2, 4, 6, 8, 5, 3, 2]
    wr = near(max(WAGES) - min(WAGES), 320)
    wk = near(-(-wr // 50), 7)
    gap = 450 - 449; c = gap / 2
    adj = [(a - c, b + c) for a, b, _ in wd]
    assert adj[0] == (399.5, 449.5) and all(((a + b) / 2) == ((x + y) / 2) for (a, b, _), (x, y) in zip(wd, adj))
    m1 = near((400 + 449) / 2, 424.5)
    below550 = near(sum(wf[:3]), 12)
    cite('Gap = lower limit of the 2nd class − upper limit of the 1st class = 450 − 449 = 1', 'Correction factor = gap ÷ 2 = 0.5',
         'Subtract 0.5 from every lower limit', 'Add 0.5 to every upper limit', 'Range = 740 − 420 = 320; with width 50 we need 320 ÷ 50 = 6.4 → 7 classes',
         '2 + 4 + 6 + 8 + 5 + 3 + 2 = 30', '12 of the 30 workers earn less than ₹550 a day',
         'Classes 25–29, 30–34, 35–39 converted into exclusive form become', '(b) 24.5–29.5, 29.5–34.5')
    C.append(card('c03-adjust', T[5],
        'How do you convert <b>inclusive</b> classes into <b>exclusive</b> classes (adjustment)?',
        ul('<b>Gap</b> = LL of the 2nd class − UL of the 1st class', '<b>Correction</b> = gap ÷ 2', '<b>Subtract</b> it from every lower limit',
           '<b>Add</b> it to every upper limit') +
        '<div class="lt" style="margin-top:6px">Frequencies and class marks do not change (the same amount comes off one end and goes on the other).</div>',
        ex('Daily wages of 30 brick-kiln workers (₹420 to ₹740) are put in inclusive classes 400–449, 450–499, …, 700–749. Classify and adjust.',
           [f'Range = 740 − 420 = {wr}; {wr} ÷ 50 = {g(wr / 50)} → {wk} classes', 'f = ' + ', '.join(map(str, wf)) + f' (Σ = {sum(wf)} ✔)',
            f'Gap = 450 − 449 = {gap}; correction = {g(c)}', f'400–449 → {g(adj[0][0])}–{g(adj[0][1])}; class mark {g(m1)} either way'],
           ', '.join(f'{g(a)}–{g(b)}' for a, b in adj[:3]) + ' …'),
        note=f'Most common band ₹550–599 (8 workers); {below550} of 30 earn under ₹550. MCQ: 25–29, 30–34 … → 24.5–29.5, 29.5–34.5 …',
        fig=h.fig(N, 2, 'adjustment')))

    shg = [(210, 249, 3), (250, 289, 7), (290, 329, 9), (330, 369, 4), (370, 409, 2)]
    sw = near(shg[1][0] - shg[0][0], 40)
    sm = near((290 + 329) / 2, 309.5)
    sless = near(3 + 7, 10)
    assert sum(f for *_, f in shg) == 25
    sadj = [(a - 0.5, b + 0.5) for a, b, _ in shg]
    cite('210–249: 3, 250–289: 7, 290–329: 9, 330–369: 4, 370–409: 2', 'Width = 250 − 210 = 40', '(290 + 329) ÷ 2 = 309.5',
         '209.5–249.5, 249.5–289.5, 289.5–329.5, 329.5–369.5, 369.5–409.5', '3 + 7 = 10 members')
    C.append(card('c03-shg', T[5],
        'Case drill: from an inclusive table, find the <b>method</b>, a class\'s <b>width</b> and <b>class mark</b>, and the <b>exclusive</b> form.',
        ul('Gap between one UL and the next LL → <b>inclusive</b>', 'Width = difference of consecutive lower limits',
           'Class mark = (LL + UL) ÷ 2 of the printed limits', 'Adjust by gap ÷ 2'),
        ex('Monthly savings (₹) of 25 SHG members: 210–249: 3, 250–289: 7, 290–329: 9, 330–369: 4, 370–409: 2. (i) method (ii) width and class mark of the third class (iii) exclusive form (iv) members saving less than ₹290.',
           ['(i) gap of 1 between 249 and 250 → inclusive', f'(ii) width = 250 − 210 = {sw}; mark = (290 + 329) ÷ 2 = {g(sm)}',
            '(iii) ' + ', '.join(f'{g(a)}–{g(b)}' for a, b in sadj), f'(iv) 3 + 7 = {sless}'],
           f'Inclusive · width {sw}, mark {g(sm)} · 209.5–249.5 … · {sless} members')))

    # ---------------- Cumulative frequency ----------------
    lt, mt = less_than(fs), more_than(fs)
    assert lt == [3, 8, 15, 24, 31, 36, 39, 40] and mt == [40, 37, 32, 25, 16, 9, 4, 1]
    btw = near(lt[4] - lt[1], 23)
    cite('adds frequencies from the top (smallest class) downwards and is written against the upper limit',
         'adds from the bottom upwards and is written against the lower limit', 'cf(less than 70) − cf(less than 40) = 31 − 8 = 23',
         'The "less than" cumulative frequency of the last class equals', '(c) total frequency', 'scoring 60 or more = 16')
    C.append(card('c03-cf', T[6],
        'How are <b>"less than"</b> and <b>"more than"</b> cumulative frequencies formed?',
        ul('<b>Less than</b>: add from the <b>top</b>; write against <b>upper</b> limits; ends with <b>N</b>',
           '<b>More than</b>: add from the <b>bottom</b>; write against <b>lower</b> limits; starts with N, ends with the last f') +
        cmp(['Marks', 'f', 'LT cf', 'MT cf'], [[f'{a}–{b}', str(f), str(x), str(y)] for (a, b, f), x, y in zip(fd, lt, mt)]),
        ex('From the cf table of the 40 marks: how many scored less than 50, 60 or more, and between 40 and 70?',
           [f'Less than 50 = {lt[2]}', f'60 and above = {mt[4]}', f'Between 40 and 70 = cf(&lt; 70) − cf(&lt; 40) = {lt[4]} − {lt[1]} = {btw}'],
           f'{lt[2]} · {mt[4]} · {btw}'),
        note='Used for ogives (Ch 4) and the median (Ch 5).'))

    tcf = [6, 17, 35, 45, 50]
    tf = [tcf[0]] + [tcf[i] - tcf[i - 1] for i in range(1, 5)]
    assert tf == [6, 11, 18, 10, 5]
    t20 = near(50 - tcf[1], 33)
    tmt = more_than(tf)
    assert tmt == [50, 44, 33, 15, 5]
    cite('less than 10: 6, less than 20: 17, less than 30: 35, less than 40: 45, less than 50: 50', '17 − 6 = 11', '35 − 17 = 18',
         '50 − 17 = 33 stalls', '0 and above 50 · 10 and above 44 · 20 and above 33 · 30 and above 15 · 40 and above 5',
         'f = cf of the class − cf of the previous class')
    C.append(card('c03-cfback', T[6],
        'How do you get the <b>simple frequencies</b> back from a "less than" cumulative frequency table?',
        '<div class="lt"><b>f of a class = its cf − cf of the previous class</b> (the first class keeps its own cf).</div>' +
        ul('Check: the frequencies must add up to N', '"More than" cf = N − "less than" cf of the class before'),
        ex('50 tea stalls, daily sales (₹ hundred): less than 10: 6, less than 20: 17, less than 30: 35, less than 40: 45, less than 50: 50. (i) frequencies (ii) stalls selling ₹2,000 or more (iii) "more than" cf.',
           ['(i) ' + ' · '.join(f'{10 * i}–{10 * i + 10}: {f}' for i, f in enumerate(tf)), f'(ii) 50 − 17 = {t20}',
            '(iii) ' + ' · '.join(f'{10 * i} and above {x}' for i, x in enumerate(tmt))],
           'f = ' + ', '.join(map(str, tf)) + f' · {t20} stalls · MT ' + ', '.join(map(str, tmt)))))

    # ---------------- Unequal and open-end ----------------
    crowd = sorted(x for x in MARKS if 50 <= x < 60)
    assert crowd == [50, 50, 52, 53, 55, 56, 57, 58, 59]
    d_old = near(round(sum(abs(x - 55) for x in crowd) / 9, 2), 2.78)
    d_new = near(round(sum(abs(x - (52.5 if x < 55 else 57.5)) for x in crowd) / 9, 2), 1.39)
    a5, b5 = sum(1 for x in crowd if x < 55), sum(1 for x in crowd if x >= 55)
    assert (a5, b5) == (4, 5)
    cite('Very large range', 'Values crowded in a part of the range', '25 ÷ 9 = 2.78', '12.5 ÷ 9 = 1.39',
         'A: Unequal class intervals are suitable for data on incomes. R: The range of incomes is very large. Ans (a)')
    C.append(card('c03-unequal', T[7],
        'When are <b>unequal class intervals</b> used? Show the gain with the crowded class 50–60.',
        ul('<b>Very large range</b> (incomes from almost nothing to crores)', 'Values <b>crowded</b> in part of the range: split the crowded classes',
           f'Split 50–60 (9 marks) into 50–55 (f {a5}, mark 52.5) and 55–60 (f {b5}, mark 57.5): the average distance from the class mark falls from {g(d_old, 2)} to {g(d_new, 2)}'),
        ex('A: Unequal class intervals are suitable for data on incomes. R: The range of incomes is very large. ' + AR,
           ['A is true', 'R is true and is the reason'],
           '(a)'),
        trap='With unequal classes, adjust frequencies to a common width before drawing a histogram (Ch 4).'))

    b30 = near(sum(1 for x in MARKS if x < 30), 3)
    a80 = near(sum(1 for x in MARKS if x >= 80), 4)
    cite('below 30 → 3 students, 80 and above → 4 students', 'generally not desirable', 'A table with classes "below 1000" and "5000 and above" has', '(c) open-end classes')
    C.append(card('c03-open', T[7],
        'What are <b>open-end classes</b>? When are they useful, and what is their drawback?',
        ul('<b>Open-end</b>: the first class has no lower limit or the last no upper limit ("below 30", "80 and above")',
           '<b>Useful</b>: a few values far from the rest, or unknown / confidential extremes',
           '<b>Drawback</b>: width and class mark need an assumption → approximate; NCERT: generally not desirable'),
        ex('A table with classes "below 1000" and "5000 and above" has (a) unequal classes (b) inclusive classes (c) open-end classes (d) a frequency array.',
           ['"below" has no lower limit', '"and above" has no upper limit'],
           '(c) open-end classes'),
        note=f'From the 40 marks: below 30 → {b30} students, 80 and above → {a80}.'))

    # ---------------- Loss of information ----------------
    c45 = sorted(x for x in MARKS if 40 <= x < 50)
    assert c45 == [40, 42, 44, 45, 46, 47, 49]
    avg45 = near(round(sum(c45) / 7, 2), 44.71)
    raw = near(sum(MARKS), 2222); rawm = near(raw / 40, 55.55)
    sfm = near(sum(f * (a + b) / 2 for a, b, f in fd), 2240); grm = near(sfm / 40, 56.00)
    diff = near(round(grm - rawm, 2), 0.45)
    cite('every value in a class is taken to be equal to the class mark', '313 ÷ 7 = 44.71', '2,222 ÷ 40 = 55.55', '2,240 ÷ 40 = 56.00',
         'Statistical calculations on classified data are based on', '(d) class marks',
         'A: Grouping raw data causes loss of information. R: In grouped data every value of a class is represented by its class mark. Ans (a)')
    C.append(card('c03-loss', T[8],
        'What is meant by <b>loss of information</b> in classified data?',
        ul('A frequency table shows <b>how many</b> values lie in each class, not <b>which</b> values',
           'In later calculations every value is taken as the <b>class mark</b>', 'The gain in clarity usually outweighs the loss'),
        ex('Class 40–50 holds 40, 42, 44, 45, 46, 47, 49. Compare their real average with the grouped value; then compare the raw and grouped means of all 40 marks.',
           [f'Real average = {sum(c45)} ÷ 7 = {g(avg45, 2)}, but grouped data treat all seven as 45',
            f'Raw mean = {num(raw, 0)} ÷ 40 = {g(rawm, 2)}', f'Grouped mean = Σfm ÷ N = {num(sfm, 0)} ÷ 40 = {num(grm)}'],
           f'Difference {g(diff, 2)} mark: the price of grouping'),
        note='MCQ: calculations on classified data are based on class marks.'))

    # ---------------- Frequency array and bivariate ----------------
    fa = [(x, HOUSE.count(x)) for x in range(1, 8)]
    ff = [f for _, f in fa]
    assert ff == [2, 4, 7, 9, 5, 2, 1] and sum(ff) == 30
    hcf = less_than(ff)
    upto3 = near(hcf[2], 13); four = near(30 - hcf[2], 17)
    sentence = 'India grows more rice and wheat than ever before'
    lens = [len(wd_) for wd_ in sentence.split()]
    la = {k: lens.count(k) for k in sorted(set(lens))}
    assert la == {3: 1, 4: 4, 5: 3, 6: 1}
    cite('frequency array', '5 4 3 4 3 2 1 5 3 3 4 4 6 5 2 7 3 5 1 5 2 6 4 4 4 3 2 4 4 3', '2 + 4 + 7 + 9 + 5 + 2 + 1 = 30',
         '13 households have at most 3 members and 17 have 4 or more', '3 letters: 1 · 4 letters: 4 · 5 letters: 3 · 6 letters: 1 (9 words)')
    C.append(card('c03-array', T[9],
        'What is a <b>frequency array</b>? When is it used instead of classes?',
        '<div class="lt"><b>Frequency array</b> (discrete frequency distribution): each value of a <b>discrete</b> variable listed with its frequency; no class intervals.</div>' +
        cmp(['Members (x)', 'Households (f)', 'cf'], [[str(x), str(f), str(c)] for (x, f), c in zip(fa, hcf)] + [['Total', str(sum(ff)), '']]),
        ex('Household sizes of 30 households: 5 4 3 4 3 2 1 5 3 3 4 4 6 5 2 7 3 5 1 5 2 6 4 4 4 3 2 4 4 3. Make a frequency array and interpret.',
           ['Tally each value once: f = ' + ', '.join(map(str, ff)) + f' (Σ = {sum(ff)} ✔)', f'Most common size = 4 ({max(ff)} households)',
            f'At most 3 members: cf = {upto3}; 4 or more: 30 − {upto3} = {four}'],
           f'Most common size 4 · {upto3} households ≤ 3 members · {four} with 4 or more'),
        note='Letters per word of "' + sentence + '": ' + ' · '.join(f'{k} letters: {v}' for k, v in la.items()) + f' ({len(lens)} words). Marks 0–100 have too many values: group them into classes.'))

    bv = [[3, 2, 0], [1, 5, 2], [0, 2, 5]]
    rows_t = [sum(r) for r in bv]; cols_t = [sum(c) for c in zip(*bv)]
    assert rows_t == [5, 8, 7] and cols_t == [4, 9, 7] and sum(rows_t) == 20
    cite('A frequency distribution of two variables is called', '(b) bivariate', 'Bivariate data are studied further in Correlation (Chapter 6)',
         'not named in the 2026-27 syllabus')
    C.append(card('c03-bivar', T[9],
        'What is a <b>bivariate</b> frequency distribution?',
        ul('Two variables recorded for each item, in one table: classes of one in <b>rows</b>, of the other in <b>columns</b>',
           'Each cell = items falling in both classes; row and column totals give the two univariate distributions',
           'Read once (not named in the 2026-27 syllabus); used in <b>Correlation</b> (Ch 6)'),
        ex('A frequency distribution of two variables is called (a) univariate (b) bivariate (c) multivariate (d) frequency array.',
           ['"Bi" = two', f'Example: 20 students by study hours (rows {", ".join(map(str, rows_t))}) and marks (columns {", ".join(map(str, cols_t))})'],
           '(b) bivariate')))

    # ---------------- 🪤 trap cards ----------------
    cite('For 20–29 the width is not 29 − 20 = 9')
    C.append(trap('t03-width', T[5],
        work('Find the width and class mark of the inclusive class 20–29.',
             ['Width = 29 − 20 = 9', 'Class mark = (20 + 30) ÷ 2 = 25']),
        'An inclusive class also holds its upper limit: add the gap to the width, and use the printed limits for the mark.',
        f'Width = 29 − 20 + 1 = <b>10</b> (or 30 − 20) · class mark = (20 + 29) ÷ 2 = <b>{g(24.5)}</b>.'))

    cite('30 goes to 30–40, not 20–30')
    f2030 = sum(1 for x in MARKS if 20 <= x <= 30)
    C.append(trap('t03-limit', T[5],
        work('Using exclusive classes 20–30, 30–40 …, count the marks 23, 27, 29 and 30 into classes.',
             ['23, 27, 29 → 20–30', '30 is a limit of 20–30, so it also goes to 20–30', f'f(20–30) = {f2030}']),
        'In the exclusive method a value equal to the upper limit is excluded and goes to the next class.',
        f'30 belongs to <b>30–40</b>, so f(20–30) = <b>{fs[0]}</b> (23, 27, 29).'))

    cite('The "less than" column must end with N and the "more than" column must start with N')
    wrong = less_than(fs)
    C.append(trap('t03-cf', T[6],
        work('Write the "more than" cumulative frequencies of f = ' + ', '.join(map(str, fs)) + ' (classes 20–30 … 90–100).',
             ['Add from the top: ' + ', '.join(map(str, wrong[:4])) + ' …', f'Last value = {wrong[-1]}', 'Write them against 20, 30, 40 … "and above"']),
        '"More than" cf adds from the bottom: it must start with N and end with the last frequency.',
        '"More than" cf = <b>' + ', '.join(map(str, mt)) + '</b> (starts at N = 40, ends at the last f = 1).'))

    cg = near((15.0 - 14.9) / 2, 0.05)
    cite('the gap is 15.0 − 14.9 = 0.1, so the correction is 0.05', '9.95–14.95, 14.95–19.95', 'Always calculate the gap; never assume 0.5')
    C.append(trap('t03-gap', T[5],
        work('Make the classes 10.0–14.9, 15.0–19.9 … continuous.',
             ['Correction = 0.5', '10.0 − 0.5 = 9.5 and 14.9 + 0.5 = 15.4', 'Classes: 9.5–15.4 …']),
        'The gap here is 0.1, not 1, so the correction is 0.05; the new classes now overlap.',
        f'Gap = 15.0 − 14.9 = 0.1 → correction {g(cg, 2)} → <b>9.95–14.95, 14.95–19.95 …</b>'))

    cite('"Population of Indian states" is spatial')
    C.append(trap('t03-spatial', T[1],
        work('Which kind of classification is "population of Indian states"?',
             ['The figures are numbers (crore)', 'Numbers mean a variable', 'Answer: quantitative']),
        'The basis of grouping (place) decides the kind, not the fact that numbers appear.',
        'Grouped by <b>state</b> (place) → <b>spatial</b> classification.'))

    cite('A: Height of a student is a discrete variable. R: A continuous variable can take any value within a range. Ans (d)')
    C.append(trap('t03-height', T[2],
        work('Is the height of a student discrete or continuous?',
             ['Heights are written in whole centimetres (151, 152)', 'Whole numbers jump by 1', 'Answer: discrete']),
        'Height is measured and can take any value (151.47 cm); rounding when recording does not make it discrete.',
        'Height is <b>continuous</b> (measured). Number of students is discrete (counted).'))

    return C
