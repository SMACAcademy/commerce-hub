"""Ch 4 Presentation of Data (Statistics for Economics): revision cards. Facts are tied to the verified Notes
(Economics/src/frag/ch04_detail.html) with h.cite(...). Every number is COMPUTED here and tied with h.near to what the Notes print:
table totals, bar heights and ratios, component and percentage-component bars, pie angles (foodgrains and the family budget),
adjusted frequencies for unequal classes, the drivers' cumulative frequencies, mode (747.37) and median (750), ogive points,
polygon points, line-graph growth rates, and the NCERT book slips the Notes flag (Table 4.8 total, Table 4.2 missing row).
Diagrams are the Notes' own figures (h.fig). Sample questions are the Notes' MCQs, A–R items, cases and numericals."""

CH = 4
TITLE = 'Presentation of Data'
UNIT = '2'
TOPICS = [
    ('Text and tables', '4-1-three-ways-of-presenting-data'),
    ('Parts of a table', '4-3-parts-of-a-table'),
    ('Diagrams: kinds and rules', '4-4-diagrammatic-presentation-kinds-and-rules'),
    ('Bar diagrams', '4-5-bar-diagrams'),
    ('Pie diagram', '4-6-pie-diagram'),
    ('Histogram', '4-7-frequency-diagrams-histogram'),
    ('Frequency polygon and curve', '4-8-frequency-polygon-and-frequency-curve'),
    ('Ogives', '4-9-ogives-cumulative-frequency-curves'),
    ('Arithmetic line graph', '4-10-arithmetic-line-graph-time-series-graph'),
    ('Which diagram?', '4-11-which-diagram-for-which-data'),
]

GAPS = {
    'c04-parts': '<b>S</b>tubs',
    'c04-bar': '<b>one-dimensional</b>',
    'c04-pie': '× 360°',
    'c04-hist': '<b>area</b>',
    'c04-unequal': '× smallest width',
    'c04-ogive': '<b>upper</b> limits',
    'c04-median': '<b>median</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')

DRV = [(400, 500, 4), (500, 600, 9), (600, 700, 15), (700, 800, 24), (800, 900, 14), (900, 1000, 10), (1000, 1100, 4)]


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def cum(fs):
    out, run = [], 0
    for f in fs:
        run += f; out.append(run)
    return out


def cards(h):
    card, ex, trap, work, near, num, g, fr = h.card, h.ex, h.trap, h.work, h.near, h.num, h.g, h.fr
    N = 'ch04_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Text and tables ----------------
    sch, bus = (32, 8), (18, 7)
    assert sum(sch) == 40 and sum(bus) == 25
    cite('textual (descriptive) , tabular and diagrammatic', 'It suits a small quantity of data', 'comparison is difficult',
         '32 of its 40 schools closed and 8 open, while 18 of its 25 bus routes ran as usual and 7 were suspended',
         'you must hold all four numbers in your head', '2 × 3 table')
    C.append(card('c04-forms', T[0],
        'What are the <b>three forms</b> of presenting data? Give one merit and one limit of each.',
        cmp(['Form', 'Merit', 'Limit'],
            [['<b>Textual</b>', 'Suits small data; can stress points', 'Must read it all; hard to compare'],
             ['<b>Tabular</b>', 'Exact; organises data, easy comparison', 'Slower to grasp than a diagram'],
             ['<b>Diagrammatic</b>', 'Quickest to grasp; memorable', 'Approximate; few facts']]),
        ex('A Chennai zone on a red-alert day: 32 of its 40 schools closed and 8 open; 18 of its 25 bus routes ran and 7 were suspended. Write it as text and state the drawback.',
           ['Text: one sentence holding all four figures', 'To compare schools with buses you must hold four numbers in your head',
            f'A 2 × 3 table (Open / Closed / Total × Schools / Bus routes; totals {sum(sch)} and {sum(bus)}) is grasped at once'],
           'Textual form makes comparison difficult; a table is better'),
        note='Diagrams give the quickest understanding but are less accurate than tables.'))

    m12 = near(542 - 402, 140)
    p140 = near(round(m12 / 542 * 100, 2), 25.83)
    p153 = near(round(153 / 542 * 100, 2), 28.23)
    cite('The systematic arrangement of data in rows (read horizontally) and columns (read vertically)', '3 × 3 = 9 cells',
         'organises data for further statistical treatment and decision-making', 'one-way , two-way', 'three-way',
         'Simplifies complex data and saves space', 'Brings out patterns and errors', '542 − 402 = 140 respondents = 25.83%', '28.23%')
    C.append(card('c04-tab', T[0],
        'What is <b>tabulation</b>? State its advantages and the kinds of classification used in tables.',
        '<div class="lt"><b>Tabulation</b>: systematic arrangement of data in <b>rows</b> and <b>columns</b>; each meeting point is a <b>cell</b>. Its key use: it organises data for analysis and decisions.</div>' +
        ul('<b>Advantages</b>: simplifies and saves space · easy comparison · shows patterns and errors · base for diagrams · easy to refer to',
           '<b>Classification</b>: qualitative · quantitative · temporal · spatial', '<b>By characteristics</b>: one-way, two-way, three-way'),
        ex('How many cells of data does a table with 3 rows and 3 columns of data have?',
           ['A cell is where a row meets a column', '3 × 3'],
           f'{3 * 3} cells'),
        note=f'Book slip: NCERT Table 4.2\'s missing row is 542 − 402 = {m12} respondents = {g(p140, 2)}%; its 28.24% for 153 is really {g(p153, 2)}%.'))

    # ---------------- Parts of a table ----------------
    boys, girls = [48, 55, 17], [42, 45, 33]
    near(sum(boys), 120); near(sum(girls), 120); near(sum(boys) + sum(girls), 240)
    cite('No Tiger Can Swim Beyond Upper Sea Naturally', 'Designations at the top of each column', 'Designations of the rows', 'stub head (box head)',
         'written at the bottom', 'The last part', 'Row headings of a table are called', '(b) stubs', 'Boys 48 + 55 + 17 = 120')
    C.append(card('c04-parts', T[1],
        'Name the <b>eight parts of a table</b> in order.',
        ul('<b>N</b>umber (at the top)', '<b>T</b>itle: what, where, when, how classified', '<b>C</b>aptions = column headings',
           '<b>S</b>tubs = row headings (stub column, stub head)', '<b>B</b>ody: the figures, placed by row and column',
           '<b>U</b>nit, with the title (state any rounding)', '<b>S</b>ource, at the bottom', '<b>N</b>ote (footnote), the last part') +
        mn('"No Tiger Can Swim Beyond Upper Sea Naturally"'),
        ex('Row headings of a table are called (a) captions (b) stubs (c) body (d) notes.',
           ['Captions head the columns (top)', 'Stubs head the rows (left)'],
           '(b) stubs'),
        fig=h.fig(N, 0, 'fully labelled table')))

    A, B = {'LPG': 70, 'Firewood': 25, 'Biogas': 5}, {'LPG': 55, 'Firewood': 40, 'Biogas': 5}
    tot = {k: A[k] + B[k] for k in A}
    assert tot == {'LPG': 125, 'Firewood': 65, 'Biogas': 10} and sum(A.values()) == sum(B.values()) == 100
    gt = near(sum(tot.values()), 200)
    cite('Village A, 70 households cook with LPG, 25 with firewood and 5 with biogas', 'Village B, 55 use LPG, 40 firewood and 5 biogas',
         'LPG 70 55 125 Firewood 25 40 65 Biogas 5 5 10 Total 100 100 200', 'Marks for: number, title, unit, captions, stubs, body with totals, source')
    C.append(card('c04-tablecase', T[1],
        'Case drill: <b>convert a paragraph into a table</b>. What must the table show?',
        cmp(['Fuel ↓ / Village →', 'A', 'B', 'Total'],
            [[k, str(A[k]), str(B[k]), str(tot[k])] for k in A] + [['Total', '100', '100', str(gt)]]) +
        '<div class="lt" style="margin-top:6px">Table 1 Households by main cooking fuel, two villages of Villupuram district (number of households). Source: household survey.</div>',
        ex('A survey of 200 households: Village A — 70 LPG, 25 firewood, 5 biogas; Village B — 55 LPG, 40 firewood, 5 biogas. Present it in a table with all its parts.',
           ['Number + title (what, where) + unit', 'Captions: Village A, Village B, Total · stubs: LPG, Firewood, Biogas, Total',
            f'Row totals {tot["LPG"]}, {tot["Firewood"]}, {tot["Biogas"]}; grand total {gt} ✔', 'Source and a note at the bottom'],
           'Marks for number, title, unit, captions, stubs, body with totals, source')))

    # ---------------- Diagrams: kinds and rules ----------------
    cite('quickest understanding', 'less accurate than tables', 'a wrong scale can mislead', 'Geometric', 'Frequency diagrams', 'Arithmetic line graph',
         'Name the three kinds of diagrams in NCERT. Geometric, frequency, arithmetic line graph')
    C.append(card('c04-diag', T[2],
        'Name the <b>three kinds</b> of diagrams. State the merits and limits of diagrams.',
        ul('<b>Geometric</b>: bar diagrams (simple, multiple, component) and pie', '<b>Frequency</b>: histogram, polygon, curve, ogive',
           '<b>Arithmetic line graph</b>: time series',
           '<b>Merits</b>: quickest understanding, attractive, remembered longer, easy comparison',
           '<b>Limits</b>: approximate values, few facts at a time, a wrong scale can mislead'),
        ex('Self-test: Name the three kinds of diagrams in NCERT.',
           ['Bars and pies are shapes → geometric', 'Grouped frequencies → frequency diagrams', 'Time series → line graph'],
           'Geometric, frequency, arithmetic line graph')))

    cite('Clear title and figure number', 'Proper scale', 'the vertical axis of a bar diagram starts at zero', 'Axis labels with units',
         'An index / legend', 'Equal widths and equal gaps for bars', 'Neat, simple, not overcrowded',
         'title, scale, axis labels with units, legend (index), neat equal widths, source — each carries part of the marks')
    C.append(card('c04-rules', T[2],
        'State the <b>general rules</b> for drawing any diagram.',
        ul('<b>Title</b> and figure number', '<b>Scale</b> written on the graph; a bar diagram\'s Y-axis starts at <b>zero</b>', '<b>Axis labels</b> with units',
           '<b>Index / legend</b> for colours or shades', '<b>Equal widths and gaps</b> for bars', '<b>Source</b> and footnote', '<b>Neat</b>, not overcrowded'),
        ex('In a 4–6 mark drawing question, what earns the marks besides the plotted figures?',
           ['Every diagram is marked part by part', 'Missing title, scale or legend each loses marks'],
           'Title, scale, axis labels with units, legend (index), neat equal widths, source'),
        note='Draw the "1 cm = 100 units" scale on the graph itself.'))

    # ---------------- Bar diagrams ----------------
    sc = [120, 210, 340, 410, 520]
    ratio = near(round(sc[-1] / sc[0], 2), 4.33)
    cite('equally spaced, equally wide rectangular bars', 'heights (lengths) are proportional to the values', 'one-dimensional diagram',
         '2021-22: 120, 2022-23: 210, 2023-24: 340, 2024-25: 410, 2025-26: 520', '520 ÷ 120 = 4.33',
         'A bar diagram is a (a) one-dimensional', 'A: The width of bars in a bar diagram has no significance. R: In a bar diagram the value is shown by the height of the bar. Ans (a)')
    C.append(card('c04-bar', T[3],
        'What is a <b>simple bar diagram</b>? Why is it called one-dimensional?',
        '<div class="lt"><b>Simple bar diagram</b>: equally wide, equally spaced bars on a common base, starting from zero, with <b>heights proportional to the values</b>.</div>' +
        ul('Only the height matters → <b>one-dimensional</b>', 'Suits any data: discrete, attributes, years, places'),
        ex('A Coimbatore dealer sold 120, 210, 340, 410 and 520 electric scooters in 2021-22 to 2025-26. Draw a simple bar diagram and interpret it.',
           ['Years on the X-axis with equal gaps; Y-axis 0–600, 1 division = 100', 'Bar heights 120 … 520; write the value on each bar',
            f'520 ÷ 120 = {g(ratio, 2)}'],
           f'Sales rose every year; 2025-26 is {g(ratio, 2)} times 2021-22'),
        note='A–R: "the width of bars has no significance" because the value is shown by height: (a).',
        fig=h.fig(N, 1, 'Simple bar')))

    rice = [124.4, 129.5, 135.8, 137.8, 150.2]; wheat = [109.6, 107.7, 110.6, 113.3, 117.9]
    gap0, gap4 = near(round(rice[0] - wheat[0], 1), 14.8), near(round(rice[4] - wheat[4], 1), 32.3)
    assert wheat[1] < wheat[0] and all(r > w for r, w in zip(rice, wheat))
    cite('Two or more bars drawn side by side', 'compare two or more related series', 'rice: 124.4, 129.5, 135.8, 137.8, 150.2',
         'wheat: 109.6, 107.7, 110.6, 113.3, 117.9', 'the gap widened from 14.8 million tonnes in 2020-21 to 32.3 in 2024-25')
    C.append(card('c04-multi', T[3],
        'What is a <b>multiple bar diagram</b>, and when is it used?',
        ul('Two or more bars <b>side by side</b> for each year or category, one per series', 'Different colours or shades with an <b>index</b>',
           'Compares <b>related series</b>: exports and imports, rice and wheat, marks in two terms'),
        ex('Rice and wheat output (million tonnes), 2020-21 to 2024-25: rice 124.4 … 150.2; wheat 109.6 … 117.9. Interpret the multiple bar diagram.',
           ['Rice bar is taller every year', f'Gap: 124.4 − 109.6 = {g(gap0)} → 150.2 − 117.9 = {g(gap4)}', 'Wheat dipped in 2021-22 (109.6 → 107.7), then recovered'],
           f'Rice above wheat throughout; the gap widened from {g(gap0)} to {g(gap4)} million tonnes'),
        fig=h.fig(N, 2, 'Multiple bar')))

    fam = {'A': [8000, 6000, 3000, 3000], 'B': [10500, 9000, 6000, 4500], 'C': [12000, 10000, 10000, 8000]}
    ftot = {k: sum(v) for k, v in fam.items()}
    assert ftot == {'A': 20000, 'B': 30000, 'C': 40000}
    fp = {k: [round(x / ftot[k] * 100) for x in v] for k, v in fam.items()}
    assert fp == {'A': [40, 30, 15, 15], 'B': [35, 30, 20, 15], 'C': [30, 25, 25, 20]} and all(sum(v) == 100 for v in fp.values())
    cumB = cum(fam['B'])
    assert cumB == [10500, 19500, 25500, 30000]
    cite('Each bar shows a total', 'The same order and shade of components is used in every bar', 'every bar is 100 units high',
         'Family B 10,500 (35%) 9,000 (30%) 6,000 (20%) 4,500 (15%) 30,000', '10,500 + 9,000 = 19,500 (rent), 25,500 (education), 30,000 (others)',
         'the share of food falls from 40% (A) to 35% (B) to 30% (C)')
    C.append(card('c04-comp', T[3],
        'Distinguish a <b>component bar</b> and a <b>percentage component bar</b> diagram.',
        cmp(['Basis', 'Component', 'Percentage'],
            [['Bar height', 'The <b>total</b>', 'Always <b>100</b>'],
             ['Parts', 'Values of components', 'Percentages'],
             ['Shows', 'Totals and parts', 'Structure (shares)']]) +
        '<div class="lt" style="margin-top:6px">Same order and shade of parts in every bar, with an index.</div>',
        ex('Family B spends ₹10,500 on food, 9,000 rent, 6,000 education, 4,500 others. Find the cumulative heights of its component bar and its percentages.',
           [f'Total = ₹{num(ftot["B"], 0)} (bar height)', 'Cumulative: ' + ', '.join(num(x, 0) for x in cumB),
            'Percentages: ' + ', '.join(f'{p}%' for p in fp['B']) + ' (Σ = 100 ✔)'],
           ', '.join(f'{p}%' for p in fp['B'])),
        note='Food share falls 40% → 35% → 30% (A → B → C) as spending rises: only the percentage bars show it.',
        fig=h.fig(N, 3, 'Component bars')))

    bo, gi = near(450 / 500 * 100, 90), near(380 / 500 * 100, 76)
    cite('Of 500 boys, 450 are enrolled; of 500 girls, 380', 'Boys 90% enrolled, 10% out of school; Girls 76% and 24%')
    C.append(card('c04-pctbar', T[3],
        'How do you find the parts of a <b>percentage component bar</b>?',
        f'<div class="lt">Part % = {fr("value of the part", "total of the bar")} × 100; each bar is drawn 100 high and the parts stacked in the same order.</div>',
        ex('Of 500 boys, 450 are enrolled; of 500 girls, 380. Find the components of the percentage bars.',
           [f'Boys: 450 ÷ 500 × 100 = {g(bo)}% enrolled, {g(100 - bo)}% out of school', f'Girls: 380 ÷ 500 × 100 = {g(gi)}% and {g(100 - gi)}%'],
           f'Boys {g(bo)}% / {g(100 - bo)}% · Girls {g(gi)}% / {g(100 - gi)}%'),
        note='Use percentage bars when totals differ in size but you want to compare structure.'))

    # ---------------- Pie diagram ----------------
    fg = {'Rice': 150.2, 'Wheat': 117.9, 'Coarse cereals': 63.9, 'Pulses': 25.7}
    tfg = near(round(sum(fg.values()), 1), 357.7)
    ang = {k: round(v / tfg * 360, 1) for k, v in fg.items()}
    pc = {k: round(v / tfg * 100, 1) for k, v in fg.items()}
    for k, a, p in (('Rice', 151.2, 42.0), ('Wheat', 118.7, 33.0), ('Coarse cereals', 64.3, 17.9), ('Pulses', 25.9, 7.2)):
        near(ang[k], a, 0.051); near(pc[k], p, 0.051)
    whole = {k: round(v) for k, v in ang.items()}
    assert sum(whole.values()) == 360
    rw = near(round(pc['Rice'] + pc['Wheat']), 75)
    cite('A circle divided by radii into sectors', 'each 1% = 3.6°', 'Angle = (Value of the component ÷ Total value) × 360°', 'Angle = Percentage × 3.6°',
         '150.2 ÷ 357.7 × 360 = 151.2°', '117.9 ÷ 357.7 × 360 = 118.7°', '63.9 ÷ 357.7 × 360 = 64.3°', '25.7 ÷ 357.7 × 360 = 25.9°',
         'rice and wheat together are 75%', 'The pie shows shares , not the size of the total')
    C.append(card('c04-pie', T[4],
        'What is a <b>pie diagram</b>? How is the angle of each sector found?',
        f'<div class="lt"><b>Angle</b> = {fr("value of the component", "total value")} × 360° = <b>percentage × 3.6°</b> · all angles add to 360°</div>' +
        ul('A circle divided by radii into <b>sectors</b> proportional to the parts of a whole', 'Steps: % → × 3.6 → radius at 12 o\'clock → protractor clockwise → shade, %, index'),
        ex('India\'s foodgrains 2024-25 (million tonnes): rice 150.2, wheat 117.9, coarse cereals 63.9, pulses 25.7. Find the angles.',
           [f'Total = {g(tfg)}', 'Rice: ' + f'150.2 ÷ {g(tfg)} × 360 = {g(ang["Rice"])}°', f'Wheat {g(ang["Wheat"])}° · coarse cereals {g(ang["Coarse cereals"])}° · pulses {g(ang["Pulses"])}°',
            'Draw whole degrees: ' + ' + '.join(f'{v}°' for v in whole.values()) + ' = 360°'],
           ' · '.join(f'{k} {v}°' for k, v in whole.items())),
        note=f'Rice + wheat ≈ {rw}% of the circle. A pie shows shares, not the size of the total.',
        fig=h.fig(N, 4, 'Pie diagram')))

    bud = {'Food': 12600, 'Housing': 7200, 'Education': 5400, 'Transport': 3600, 'Health': 2700, 'Others': 4500}
    btot = near(sum(bud.values()), 36000)
    bang = {k: v / btot * 360 for k, v in bud.items()}
    assert {k: round(v, 6) for k, v in bang.items()} == {'Food': 126, 'Housing': 72, 'Education': 54, 'Transport': 36, 'Health': 27, 'Others': 45}
    a25, a125 = near(25 * 3.6, 90), near(12.5 * 3.6, 45)
    w48 = [12, 36, 73]; t48 = near(sum(w48), 121)
    ang48 = [round(x / t48 * 360) for x in w48]
    assert ang48 == [36, 107, 217]
    cite('Food 126° · Housing 72° · Education 54° · Transport 36° · Health 27° · Others 45° (total 360°)',
         'A component that is 25% of the total gets an angle of', '(c) 90°', 'Angle for 12.5% of a pie? 45°',
         'the components 12 + 36 + 73 add to 121 crore, but the "All" row prints 102', 'the angles 36°, 107°, 217° are correct only on the total of 121')
    C.append(card('c04-pieang', T[4],
        'Quick conversions for a pie: what angle is <b>1%</b>, <b>12.5%</b> and <b>25%</b>? How do you check the angles?',
        ul('<b>1% = 3.6°</b>', f'12.5% → 12.5 × 3.6 = <b>{g(a125)}°</b>', f'25% → 25 × 3.6 = <b>{g(a25)}°</b> (a right angle)', 'Check: the angles add to <b>360°</b>'),
        ex('A family spends ₹36,000 a month: food 12,600, housing 7,200, education 5,400, transport 3,600, health 2,700, others 4,500. Find the pie angles.',
           [f'Food: {fr("12,600", "36,000")} × 360 = {g(bang["Food"])}°', ' · '.join(f'{k} {g(v)}°' for k, v in list(bang.items())[1:]),
            f'Σ = {g(sum(bang.values()))}° ✔'],
           ' · '.join(f'{k} {g(v)}°' for k, v in bang.items())),
        note=f'Book slip: NCERT Table 4.8 prints the total as 102 crore; 12 + 36 + 73 = {t48}, and its angles {", ".join(f"{a}°" for a in ang48)} fit only 121.'))

    # ---------------- Histogram ----------------
    fs = [f for *_, f in DRV]
    Nd = near(sum(fs), 80)
    mode = 700 + (24 - 15) / (2 * 24 - 15 - 14) * 100
    near(round(mode, 2), 747.37)
    mid = near(sum(fs[2:5]), 53)
    cite('A set of adjacent rectangles (no gaps)', 'area of each rectangle being proportional to the class frequency', 'two-dimensional diagram',
         'continuous (exclusive) series', 'In a histogram the frequency of a class is proportional to the', '(c) area')
    C.append(card('c04-hist', T[5],
        'What is a <b>histogram</b>? State its features.',
        '<div class="lt"><b>Histogram</b>: <b>adjacent</b> rectangles (no gaps) drawn on the class intervals; the <b>area</b> of each is proportional to the class frequency.</div>' +
        ul('<b>Two-dimensional</b>: width and height both matter', 'Only for a <b>continuous</b> (exclusive) series; adjust inclusive classes first',
           'Equal widths → heights = frequencies; a kink ⌇ if the X-axis does not start at 0'),
        ex('In a histogram the frequency of a class is proportional to the (a) height (b) width (c) area (d) gap of the rectangle.',
           ['Width = class interval, height = frequency (or adjusted)', 'Width × height = area'],
           '(c) area'),
        fig=h.fig(N, 5, 'Histogram (equal widths)')))

    cite('join the top-left corner of the modal rectangle to the top-left corner of the next rectangle', 'mode ≈ ₹747',
         '700 + (24 − 15) ÷ (2×24 − 15 − 14) × 100 = 700 + 900 ÷ 19 = 747.37', 'earnings bunch in ₹600–900 (53 of 80 drivers)',
         'A histogram helps to find graphically the (a) mean (b) mode', 'Ans (b)')
    C.append(card('c04-mode', T[5],
        'How is the <b>mode</b> located from a histogram?',
        ul('Find the tallest (<b>modal</b>) rectangle', 'Join its top-left corner to the top-left corner of the <b>next</b> rectangle',
           'Join the top-right corner of the <b>previous</b> rectangle to its top-right corner', 'From the crossing point drop a <b>perpendicular</b> to the X-axis: read the mode'),
        ex('80 auto drivers\' daily earnings: modal class 700–800 (f 24), previous f 15, next f 14. Check the graphical mode with the formula.',
           [f'Mode = 700 + {fr("24 − 15", "2×24 − 15 − 14")} × 100', f'= 700 + 900 ÷ 19 = ₹{num(mode)}'],
           f'≈ ₹{num(mode)} (graph: about ₹747)'),
        note=f'A histogram gives the mode; earnings bunch in ₹600–900 ({mid} of {Nd} drivers).'))

    cite('Equal gaps between bars', 'No gaps — rectangles are adjacent', 'Equal and arbitrary', 'Equal to the class width; may be unequal',
         'Continuous grouped frequency distributions only', 'A: A histogram and a bar diagram are the same thing. R: Both are made of rectangles. Ans (d)')
    C.append(card('c04-barvhist', T[5],
        'Distinguish a <b>bar diagram</b> and a <b>histogram</b>.',
        cmp(['Basis', 'Bar diagram', 'Histogram'],
            [['Dimension', '<b>One</b> (height)', '<b>Two</b> (area)'],
             ['Gaps', 'Equal gaps', 'No gaps: adjacent'],
             ['Width', 'Equal, arbitrary', '= class width; may differ'],
             ['Data', 'Any', 'Continuous frequencies'],
             ['Gives', 'Comparison', 'Mode, shape']]),
        ex('A: A histogram and a bar diagram are the same thing. R: Both are made of rectangles. ' + AR,
           ['A is false: one-dimensional vs two-dimensional, gaps vs none', 'R is true'],
           '(d)')))

    inc = [(0, 10, 8), (10, 20, 22), (20, 30, 30), (30, 50, 24), (50, 80, 12), (80, 120, 4)]
    sw = min(b - a for a, b, _ in inc)
    adj = [f / (b - a) * sw for a, b, f in inc]
    dens = [round(f / (b - a), 2) for a, b, f in inc]
    assert adj == [8, 22, 30, 12, 4, 1] and dens == [0.8, 2.2, 3, 1.2, 0.4, 0.1] and sum(f for *_, f in inc) == 100
    q2 = [(0, 10, 5), (10, 30, 16), (30, 60, 18), (60, 100, 8)]
    adj2 = [f / (b - a) * 10 for a, b, f in q2]
    assert adj2 == [5, 8, 6, 2]
    mcq = near(30 / 20 * 10, 15)
    cite('adjusted frequency = (frequency ÷ width of the class) × width of the smallest class', 'frequency density = frequency ÷ width',
         '0–10: 8 households, 10–20: 22, 20–30: 30, 30–50: 24, 50–80: 12, 80–120: 4', '24 ÷ 2 = 12', '12 ÷ 3 = 4', '4 ÷ 4 = 1',
         '5, 8, 6, 2 (widths 10, 20, 30, 40 → divide by 1, 2, 3, 4)', 'the adjusted height of 10–30 is (a) 30 (b) 15', 'Ans (b)',
         'A: A histogram can be drawn with unequal class intervals. R: In a histogram the heights must always equal the class frequencies. Ans (c)')
    C.append(card('c04-unequal', T[5],
        'How is a histogram drawn when <b>class widths are unequal</b>?',
        f'<div class="lt">Adjusted f = {fr("f", "width of the class")} × smallest width (or frequency density = f ÷ width), so that area stays ∝ frequency.</div>' +
        cmp(['Income (₹ 000)', 'f', 'Adjusted f'], [[f'{a}–{b}', str(f), g(x)] for (a, b, f), x in zip(inc, adj)]),
        ex('Classes 0–10 (f 5), 10–30 (16), 30–60 (18), 60–100 (8). Find the adjusted frequencies.',
           ['Smallest width = 10; widths 10, 20, 30, 40 → divide by 1, 2, 3, 4', ' · '.join(f'{f} ÷ {(b - a) // 10} = {g(x)}' for (a, b, f), x in zip(q2, adj2))],
           ', '.join(g(x) for x in adj2)),
        note=f'MCQ: 0–10 (f 20), 10–30 (f 30) → height of 10–30 = 30 ÷ 2 = {g(mcq)}. Without adjustment the wide classes look too common.',
        fig=h.fig(N, 6, 'unequal widths')))

    # ---------------- Polygon and curve ----------------
    pts = [(350, 0)] + [((a + b) // 2, f) for a, b, f in DRV] + [(1150, 0)]
    assert pts == [(350, 0), (450, 4), (550, 9), (650, 15), (750, 24), (850, 14), (950, 10), (1050, 4), (1150, 0)]
    p5 = [(10, 20, 4), (20, 30, 10), (30, 40, 16), (40, 50, 8), (50, 60, 2)]
    pts5 = [(5, 0)] + [((a + b) // 2, f) for a, b, f in p5] + [(65, 0)]
    assert pts5 == [(5, 0), (15, 4), (25, 10), (35, 16), (45, 8), (55, 2), (65, 0)]
    cite('joining the mid-points of the tops of the histogram rectangles', 'add one class with zero frequency at each end',
         'The area under the polygon equals the area of the histogram', '(350, 0), (450, 4), (550, 9), (650, 15), (750, 24), (850, 14), (950, 10), (1050, 4), (1150, 0)',
         '(5, 0), (15, 4), (25, 10), (35, 16), (45, 8), (55, 2), (65, 0)', 'To close a frequency polygon we join its ends to the mid-points of', '(b) extra classes with zero frequency')
    C.append(card('c04-poly', T[6],
        'What is a <b>frequency polygon</b>? How is it closed?',
        '<div class="lt"><b>Frequency polygon</b>: join the <b>mid-points</b> of the tops of the histogram rectangles (or plot f against class marks) with straight lines.</div>' +
        ul('Close it with one <b>zero-frequency class at each end</b>', 'Area under the polygon = area of the histogram', 'Can be drawn without a histogram'),
        ex('Classes 10–20 … 50–60 have f = 4, 10, 16, 8, 2. Write the points of the frequency polygon.',
           ['Class marks: 15, 25, 35, 45, 55', 'Add zero classes 0–10 and 60–70 → mid-points 5 and 65'],
           ', '.join(f'({x}, {y})' for x, y in pts5)),
        note='Drivers: (350, 0), (450, 4) … (750, 24) … (1150, 0).',
        fig=h.fig(N, 7, 'Frequency polygon')))

    cite('smooth freehand curve', 'better than a histogram for comparing two or more distributions',
         'A: To compare two frequency distributions, polygons are better than histograms. R: The rectangles of two histograms on the same axes overlap and confuse. Ans (a)')
    C.append(card('c04-curve', T[6],
        'What is a <b>frequency curve</b>? Why are polygons preferred for comparing distributions?',
        ul('<b>Frequency curve</b>: a smooth <b>freehand</b> curve through (or close to) the polygon\'s points; shows the <b>shape</b> of the distribution',
           '<b>Polygons</b> compare 2+ distributions on one graph; histograms would overlap'),
        ex('A: To compare two frequency distributions, polygons are better than histograms. R: The rectangles of two histograms on the same axes overlap and confuse. ' + AR,
           ['A is true', 'R is true and explains A'],
           '(a)'),
        fig=h.fig(N, 8, 'Frequency curve')))

    # ---------------- Ogives ----------------
    q3 = [5, 9, 16, 7, 3]
    lt3, mt3 = cum(q3), [sum(q3[i:]) for i in range(5)]
    assert lt3 == [5, 14, 30, 37, 40] and mt3 == [40, 35, 26, 10, 3]
    med3 = near(40 + (40 / 2 - lt3[1]) / q3[2] * 20, 47.5)
    cite('plots less-than cf against the upper limits', 'rises (never decreases)', 'plots more-than cf against the lower limits', 'falls (never increases)',
         'Median = 40 + (20 − 14) ÷ 16 × 20 = 47.5', 'A "less than" ogive is plotted against', '(b) upper limits',
         'A "more than" ogive is (a) never increasing')
    C.append(card('c04-ogive', T[7],
        'What is an <b>ogive</b>? Distinguish the "less than" and "more than" ogives.',
        cmp(['Basis', 'Less than', 'More than'],
            [['cf plotted at', '<b>upper</b> limits', '<b>lower</b> limits'],
             ['Starts / ends', 'Starts (first LL, 0)', 'Ends (last UL, 0)'],
             ['Shape', '<b>Rises</b>', '<b>Falls</b>']]) +
        '<div class="lt" style="margin-top:6px">Ogive = cumulative frequency curve; the two cross at the <b>median</b>.</div>',
        ex('Marks 0–20 … 80–100 have f = 5, 9, 16, 7, 3. Write the ogive points and find the median.',
           ['LT: ' + ', '.join(f'({20 * i}, {c})' for i, c in enumerate([0] + lt3)), 'MT: ' + ', '.join(f'({20 * i}, {c})' for i, c in enumerate(mt3 + [0])),
            f'N/2 = 20 → class 40–60: 40 + {fr("20 − 14", "16")} × 20 = {g(med3)}'],
           f'Median = {g(med3)}')))

    lt, mt = cum(fs), [sum(fs[i:]) for i in range(len(fs))]
    assert lt == [4, 13, 28, 52, 66, 76, 80] and mt == [80, 76, 67, 52, 28, 14, 4]
    med = near(700 + (Nd / 2 - lt[2]) / 24 * 100, 750)
    cite('They cross at cf = 40 = N ÷ 2, above ₹750', '700 + (40 − 28) ÷ 24 × 100 = ₹750', 'One ogive alone also gives the median',
         'Ogives help to locate graphically the (a) mode (b) mean (c) median', 'Ans (c)',
         'A: "Less than" and "more than" ogives intersect at the median. R: At the point of intersection both cumulative frequencies equal N ÷ 2. Ans (a)')
    C.append(card('c04-median', T[7],
        'How is the <b>median</b> found from ogives?',
        ul('Draw both ogives: they cross where both cf = <b>N/2</b>', 'Drop a perpendicular from the crossing point: it meets the X-axis at the <b>median</b>',
           'Or: from N/2 on the Y-axis go across to one ogive, then down'),
        ex('80 drivers: LT cf 4, 13, 28, 52 … at 500, 600, 700, 800 …; MT cf 80, 76, 67, 52, 28 … at 400, 500 … Find the median and verify.',
           [f'N/2 = {g(Nd / 2)} → median class 700–800 (first LT cf ≥ 40 is 52)', f'Median = 700 + {fr("40 − 28", "24")} × 100 = ₹{g(med)}',
            'The ogives cross at cf 40, above ₹750 ✔'],
           f'₹{g(med)}: half earn less, half more'),
        fig=h.fig(N, 9, 'ogives')))

    cite('(i) 52 (less-than cf at 800). (ii) 14 (more-than cf at 900).', 'The "less than" ogive')
    C.append(card('c04-ogread', T[7],
        'Reading ogives: how do you answer "how many <b>below</b> x?" and "how many <b>x or more</b>?"',
        ul('<b>Below x</b> → "less than" cf at x', '<b>x or more</b> → "more than" cf at x', 'Rising curve = less than; falling = more than'),
        ex('From the drivers\' ogives: (i) how many earn less than ₹800? (ii) ₹900 or more? (iii) the median? (iv) which ogive rises?',
           [f'(i) LT cf at 800 = {lt[3]}', f'(ii) MT cf at 900 = {mt[5]}', f'(iii) crossing point ₹{g(med)}', '(iv) less than'],
           f'{lt[3]} · {mt[5]} · ₹{g(med)} · the "less than" ogive')))

    # ---------------- Arithmetic line graph ----------------
    fgy = [251.5, 275.1, 285.0, 285.2, 297.5, 310.7, 315.6, 329.7, 332.3, 357.7]
    assert all(b > a for a, b in zip(fgy, fgy[1:]))
    rise = near(round(fgy[-1] - fgy[0], 1), 106.2)
    pr = near(round((fgy[-1] / fgy[0] - 1) * 100, 1), 42.2)
    jump = near(round(fgy[-1] - fgy[-2], 1), 25.4)
    yr = near(round((357.73 - 332.30) / 332.30 * 100, 2), 7.65)
    steps = [round(b - a, 1) for a, b in zip(fgy, fgy[1:])]
    assert max(steps) == jump
    cite('Time (years, months, days) is plotted on the X-axis', 'long-term trend', 'cycles and seasonal changes', 'multiple line graph',
         '(357.73 − 332.30) ÷ 332.30 × 100 = 7.65%', 'up 106.2 million tonnes or 42.2% in nine years', 'the jump of 25.4 million tonnes (7.65%) in 2024-25 is the largest',
         'An arithmetic line graph helps to understand', '(d) all of these')
    C.append(card('c04-line', T[8],
        'What is an <b>arithmetic line graph</b>? What does it show?',
        '<div class="lt"><b>Arithmetic line graph</b>: <b>time</b> on the X-axis, the value on the Y-axis; points joined by straight lines.</div>' +
        ul('Shows <b>trend</b>, <b>cycles</b> and <b>seasonal</b> changes', 'Several series + index = <b>multiple line graph</b>',
           'Equal time spacing; a false base line (kink) if Y does not start at 0'),
        ex('Foodgrain output was 332.30 million tonnes in 2023-24 and 357.73 in 2024-25 (it was 251.5 in 2015-16). Find the 2024-25 rise and the nine-year rise.',
           [f'2024-25: {fr("357.73 − 332.30", "332.30")} × 100 = {g(yr, 2)}%', f'Nine years: 357.7 − 251.5 = {g(rise)} → {g(pr)}%',
            f'The {g(jump)} million-tonne jump in 2024-25 is the largest year-on-year rise'],
           f'{g(yr, 2)}% in 2024-25; {g(pr)}% over nine years'),
        note='MCQ: a line graph helps to understand trend, cyclicity and seasonality: (d) all of these.',
        fig=h.fig(N, 10, 'line graph')))

    # ---------------- Which diagram? ----------------
    cite('Simple bar diagram (or line graph) — one series over 12 months', 'Pie diagram — shares of a whole', 'Pie / component bar — parts of total cost',
         'Multiple bar diagram — comparison of related series', 'Histogram (and polygon) — continuous frequency distribution',
         'Components of cost of production of a factory are best shown by a', '(b) pie or component bar diagram')
    C.append(card('c04-which', T[9],
        'Which diagram suits which data?',
        cmp(['Data / purpose', 'Best diagram'],
            [['One series', 'Simple bar (line graph if long)'], ['Related series', 'Multiple bar / multiple line'],
             ['Total and parts', 'Component bar; pie'], ['Shares of a whole', 'Pie / % component bar'],
             ['Grouped frequencies', 'Histogram, polygon'], ['Median, "how many below"', 'Ogives'], ['Long time series', 'Line graph']]),
        ex('Name the best diagram: (i) monthly rainfall at Chennai (ii) Delhi\'s population by religion (iii) cost components of a sugar mill (iv) marks of three students in four subjects (v) daily wages of 200 workers in classes.',
           ['(i) one series over 12 months', '(ii) shares of a whole', '(iii) parts of a total', '(iv) related series', '(v) continuous frequency distribution'],
           '(i) simple bar / line graph · (ii) pie · (iii) pie / component bar · (iv) multiple bar · (v) histogram (and polygon)')))

    # ---------------- 🪤 trap cards ----------------
    cite('Caption = column heading (top); stub = row heading (left). Students often swap them.')
    C.append(trap('t04-capstub', T[1],
        work('In a table of students by stream (rows: Commerce, Science, Humanities) and gender (columns: Boys, Girls, Total), name the captions and the stubs.',
             ['Captions: Commerce, Science, Humanities', 'Stubs: Boys, Girls, Total']),
        'Captions and stubs are swapped: captions head the columns, stubs head the rows.',
        '<b>Captions</b> (column headings, top): Boys, Girls, Total · <b>stubs</b> (row headings, left): Commerce, Science, Humanities.'))

    C.append(trap('t04-unequal', T[5],
        work('Draw a histogram: 0–10 (f 20), 10–30 (f 30).', ['Heights = frequencies', '0–10 → 20, 10–30 → 30']),
        'With unequal widths the raw frequency exaggerates the wider class: adjust to the smallest width.',
        f'Height of 10–30 = 30 ÷ 20 × 10 = <b>{g(mcq)}</b>; 0–10 stays 20. (Histogram widths need not be equal; the heights are adjusted.)'))

    wrongsum = round(sum(fg.values()), 1)
    cite('Do not draw a pie from absolute values without converting them to percentages/angles')
    C.append(trap('t04-pieabs', T[4],
        work('Pie of foodgrains: rice 150.2, wheat 117.9, coarse cereals 63.9, pulses 25.7 (million tonnes).',
             ['Rice 150.2°, wheat 117.9°, coarse cereals 63.9°, pulses 25.7°', f'Total = {g(wrongsum)}°']),
        'The values were used as degrees: convert each to a share of 360° first (the angles must add to 360°).',
        'Angle = value ÷ total × 360°: ' + ' · '.join(f'{k} <b>{v}°</b>' for k, v in whole.items()) + ' (= 360°).'))

    cite('plots less-than cf against the upper limits (starting from the lower limit of the first class with cf 0)')
    C.append(trap('t04-ltlower', T[7],
        work('Plot the "less than" ogive of the drivers (f = 4, 9, 15, 24 … in 400–500, 500–600 …).',
             ['cf = 4, 13, 28, 52 …', 'Points (400, 4), (500, 13), (600, 28), (700, 52) …']),
        '"Less than" cf belongs to the UPPER limit: 4 drivers earn less than 500, not less than 400.',
        'Points <b>(400, 0), (500, 4), (600, 13), (700, 28), (800, 52) …</b>: cf against upper limits, starting at (first LL, 0).'))

    cite('A: A pie diagram is the best way to show the growth of foodgrain output over ten years. R: A pie diagram shows the shares of components in a total. Ans (d)')
    C.append(trap('t04-piegrowth', T[9],
        work('Choose a diagram to show the growth of India\'s foodgrain output over ten years.',
             ['Ten values, one for each year', 'A pie can show many parts', 'Answer: pie diagram']),
        'A pie shows shares of one total, not change over time; growth over years needs a line graph.',
        '<b>Arithmetic line graph</b> (time on the X-axis), or a simple bar diagram for a few years.'))

    return C
