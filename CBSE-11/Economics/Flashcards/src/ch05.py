"""Ch 5 Measures of Central Tendency: revision cards. A formula chapter: every mean, median, mode and quartile on a card is
COMPUTED here from the data of the verified Notes (Economics/src/frag/ch05_detail.html and ch05_answers.html) and tied to the
figure they print with h.near(...); facts, MCQ and Assertion–Reason answers are tied to the Notes with h.cite(...).
Trap cards come from the Notes' "Where marks are lost" box and the cheat sheet's Traps box."""
from decimal import Decimal, ROUND_HALF_UP

CH = 5
TITLE = 'Measures of Central Tendency'
UNIT = '3'
TOPICS = [
    ('Averages', '5-1-what-is-a-measure-of-central-tendency'),
    ('Arithmetic mean', '5-2-arithmetic-mean'),
    ('Properties of the mean', 'd-properties-of-the-arithmetic-mean'),
    ('Weighted mean', 'f-weighted-arithmetic-mean'),
    ('Median, ogives and quartiles', '5-3-median'),
    ('Mode', '5-4-mode'),
    ('Mean, median and mode compared', '5-5-relative-position-of-mean-median-and-mode'),
    ('Choosing an average', '5-6-comparing-the-three-averages-and-choosing-on'),
]

GAPS = {
    'c05-step': ' × c',
    'c05-weighted': 'Σwx',
    'c05-median-cont': 'N/2 − cf',
    'c05-mode-formula': 'D<sub>1</sub> + D<sub>2</sub>',
    'c05-corrected': '− wrong + right',
    'c05-position': 'x̄ &gt; Me &gt; Mo',
    'c05-empirical': '3 Median − 2 Mean',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def hu(x, d=2):
    """round half up, as the Notes do ("all answers to 2 decimal places (round half up)")"""
    return float(Decimal(repr(x)).quantize(Decimal(1).scaleb(-d), ROUND_HALF_UP))


def grouped(lows, f, h, k):
    """positional value of the k-th item in a continuous series: L + ((k − cf)/f) × h; returns (L, cf before, f, value)"""
    cf = 0
    for L, fi in zip(lows, f):
        if cf + fi >= k:
            return L, cf, fi, L + (k - cf) / fi * h
        cf += fi
    raise ValueError(k)


def modal(lows, f, h):
    """mode of a continuous series with equal classes: L + D1/(D1 + D2) × h; returns (L, f0, f1, f2, value)"""
    i = max(range(len(f)), key=lambda j: f[j])
    f0 = f[i - 1] if i else 0
    f2 = f[i + 1] if i + 1 < len(f) else 0
    d1, d2 = f[i] - f0, f[i] - f2
    return lows[i], f0, f[i], f2, lows[i] + d1 / (d1 + d2) * h


def cards(h):
    card, ex, trap, work, fr, near, num = h.card, h.ex, h.trap, h.work, h.fr, h.near, h.num
    N = 'ch05_detail'
    cite = lambda *p: h.cite(N, *p)
    citeA = lambda *p: h.cite('ch05_answers', *p)
    T = [t for t, _ in TOPICS]
    f2 = lambda x: num(hu(x), 0 if hu(x) == int(hu(x)) else 2)   # 2 decimals (half up), whole numbers without, Indian grouping
    w = lambda x: num(x, 0)                          # a whole number
    sg = lambda x: ('+' if x > 0 else '') + num(x, 0)
    C = []

    # data sets of the Notes
    drv = [640, 720, 580, 860, 700, 760, 620, 840]                 # Madurai auto drivers
    hx, hf = [400, 450, 500, 550, 600, 650], [6, 10, 15, 12, 5, 2]  # Hosur wages
    bl, bf, bh = [0, 200, 400, 600, 800, 1000], [6, 14, 18, 10, 8, 4], 200   # Coimbatore electricity bills
    bN = sum(bf)
    bm = [L + bh / 2 for L in bl]
    b_mean = sum(f * m for f, m in zip(bf, bm)) / bN
    bL, bcf, bfm, b_med = grouped(bl, bf, bh, bN / 2)
    mL, mf0, mf1, mf2, b_mode = modal(bl, bf, bh)

    # ---------------- Averages ----------------
    cite('A single value that summarises a whole set of data and represents it', 'the values tend to cluster around it',
         'Geometric mean and harmonic mean also exist; they are not in the course')
    cite('Does she own more than half the farmers?', 'The middle holding when all are arranged in order')
    C.append(card('c05-avg', T[0],
        'What is a <b>measure of central tendency</b>? Which three averages are in the syllabus?',
        '<div class="lt">A <b>single value</b> that summarises a whole set of data and <b>represents</b> it, because the values tend to '
        '<b>cluster</b> around it.</div>' +
        ul('<b>Arithmetic mean</b>: total ÷ number of items (shared equally)',
           '<b>Median</b>: the middle item when the data are in order',
           '<b>Mode</b>: the value found most often') +
        '<div class="lt">Geometric and harmonic means exist but are not in the course.</div>',
        ex('Selvi owns 2 acres in a village of 60 small farmers. Which average answers: "Does she own more than half the farmers?"',
           ['"More than half" = compare with the holding in the middle of the ordered list',
            'The middle value of ordered data is the median'],
           'The median'),
        note='Mean → "more than the ordinary holding?" · median → "more than half?" · mode → "more than most?"'))

    good = ['rigidly (clearly) defined', 'easy to understand and compute', 'based on all observations',
            'not unduly affected by extreme values', 'capable of further algebraic use', 'little affected by the choice of sample']
    cite(*good, 'No single average has all six')
    C.append(card('c05-good', T[0],
        'State the <b>six qualities</b> of a good average.',
        ul('<b>Rigidly</b> (clearly) defined', '<b>Easy</b> to understand and compute', 'Based on <b>all</b> observations',
           'Not unduly affected by <b>extreme</b> values', 'Capable of further <b>algebraic</b> use',
           'Little affected by the choice of <b>sample</b>'),
        ex('Why does statistics need three different averages instead of one?',
           ['The mean is based on all items but is pulled by extremes', 'The median and mode resist extremes but are not based on all items'],
           'No single average has all six qualities'),
        note='Answer pattern for every sum: formula → full table → substitution → answer + unit → one-line interpretation.'))

    # ---------------- Arithmetic mean ----------------
    dN = len(drv)
    d_mean = near(sum(drv) / dN, 715)
    sd = sum(x - 700 for x in drv)
    sd1 = sum((x - 700) // 20 for x in drv)
    assert all((x - 700) % 20 == 0 for x in drv)
    near(700 + sd / dN, 715); near(700 + sd1 / dN * 20, 715)
    cite('All three methods give the same answer', 'c must be a common factor of all deviations')
    tbl = ('<table class="cmp"><tr><th>Series</th><th>Direct</th><th>Assumed mean</th><th>Step deviation</th></tr>'
           '<tr><td>Individual</td><td>Σx/N</td><td>A + Σd/N</td><td>A + (Σd′/N) × c</td></tr>'
           '<tr><td>Discrete</td><td>Σfx/Σf</td><td>A + Σfd/Σf</td><td>A + (Σfd′/Σf) × c</td></tr>'
           '<tr><td>Continuous</td><td>Σfm/Σf</td><td>A + Σfd/Σf</td><td>A + (Σfd′/Σf) × c</td></tr></table>')
    C.append(card('c05-nine', T[1],
        'Write the <b>arithmetic mean</b> for individual, discrete and continuous series by the direct, assumed-mean and step-deviation methods.',
        tbl + '<div class="lt" style="margin-top:6px">d = x − A (or m − A) · d′ = d ÷ c · m = mid-value · A = any value (take a central one) · '
        'c = common factor (= class width h). <b>All methods give the same x̄.</b></div>',
        ex('Daily earnings (₹) of eight Madurai auto drivers: ' + ', '.join(w(x) for x in drv) + '. Find the mean by all three methods (A = 700, c = 20).',
           [f'Direct: Σx = {w(sum(drv))} ⇒ x̄ = {fr(w(sum(drv)), dN)} = ₹{w(d_mean)}',
            f'Assumed mean: Σd = {sg(sd)} ⇒ x̄ = 700 + {fr(sg(sd), dN)} = 700 + {w(sd / dN)} = ₹{w(d_mean)}',
            f'Step deviation: Σd′ = {sg(sd1)} ⇒ x̄ = 700 + {fr(sg(sd1), dN)} × 20 = ₹{w(d_mean)}'],
           f'₹{w(d_mean)} a day by every method'),
        note='The short-cuts only make the arithmetic smaller; they never change the answer.'))

    hN = sum(hf)
    hfx = sum(x * f for x, f in zip(hx, hf))
    h_mean = near(hfx / hN, 506)
    hfd1 = sum(f * (x - 500) // 50 for x, f in zip(hx, hf))
    near(500 + hfd1 / hN * 50, 506)
    near(hfx, 25300)
    C.append(card('c05-disc', T[1],
        'Mean of a <b>discrete series</b> (values x with frequencies f) by the direct method = ?',
        f'x̄ = {fr("Σfx", "Σf")} &nbsp;(Σf = N)',
        ex('Daily wages at a Hosur site: ' + ', '.join(f'₹{x}: {f}' for x, f in zip(hx, hf)) + ' workers. Find the mean wage.',
           [f'Σf = {hN}, Σfx = {w(hfx)}',
            f'x̄ = {fr(w(hfx), hN)} = ₹{w(h_mean)}',
            f'Check by step deviation (A = 500, c = 50): Σfd′ = {sg(hfd1)} ⇒ 500 + {fr(sg(hfd1), hN)} × 50 = ₹{w(h_mean)}'],
           f'₹{w(h_mean)} per worker per day (wage bill {hN} × {w(h_mean)} = ₹{w(hfx)} = Σfx)'),
        note='Multiply each value by its frequency; divide by Σf, the number of items.'))

    bfd1 = sum(f * (m - 500) / bh for f, m in zip(bf, bm))
    near(bfd1, 12); near(b_mean, 540); near(sum(f * m for f, m in zip(bf, bm)), 32400)
    C.append(card('c05-step', T[1],
        'Mean of a <b>continuous series</b> by the step-deviation method = ?',
        f'x̄ = A + {fr("Σfd′", "Σf")} × c &nbsp;·&nbsp; d′ = {fr("m − A", "c")} &nbsp;·&nbsp; m = {fr("lower + upper", "2")}',
        ex('Monthly electricity bills of 60 Coimbatore households: ₹0–200: 6, 200–400: 14, 400–600: 18, 600–800: 10, 800–1,000: 8, 1,000–1,200: 4. Find the mean bill.',
           ['Mid-values 100, 300, …, 1,100; A = 500, c = h = 200',
            'd′ = ' + ', '.join(sg((m - 500) / bh) for m in bm) + f' ⇒ Σfd′ = {sg(bfd1)}',
            f'x̄ = 500 + {fr(sg(bfd1), bN)} × 200 = 500 + {w(bfd1 / bN * bh)} = ₹{w(b_mean)}'],
           f'₹{w(b_mean)} a month'),
        trap='Forgetting "× c" at the end of the step-deviation formula.'))

    milk = [12, 18, 25, 15, 30, 22, 16, 28, 20, 24]
    m_sd = sum(x - 20 for x in milk)
    near(m_sd, 10); m_mean = near(20 + m_sd / len(milk), 21); near(sum(milk) / len(milk), 21)
    C.append(card('c05-assumed', T[1],
        'Mean of an <b>individual series</b> by the assumed-mean (short-cut) method = ?',
        f'x̄ = A + {fr("Σd", "N")} &nbsp;·&nbsp; d = x − A &nbsp;(A = any value, in the data or not)',
        ex('Daily milk (litres) sold by 10 Anand dairy farmers: ' + ', '.join(map(str, milk)) + '. Find the mean with A = 20.',
           ['d = ' + ', '.join(sg(x - 20) if x != 20 else '0' for x in milk),
            f'Σd = {sg(m_sd)}', f'x̄ = 20 + {fr(sg(m_sd), len(milk))} = {w(m_mean)}'],
           f'{w(m_mean)} litres'),
        trap='Sign slips: write + and − on every d; Σd = (sum of +) − (sum of −).'))

    rx, rf = [100, 200, 300, 400, 500], [12, 20, 30, 25, 13]
    r_fd1 = sum(f * (x - 300) // 100 for x, f in zip(rx, rf))
    near(r_fd1, 7); r_mean = near(300 + r_fd1 / sum(rf) * 100, 307)
    cite('Mid-values m (continuous only)', 'Choose A (central) and c', 'Not stating A and c before the table')
    C.append(card('c05-five', T[1],
        'Grouped data: the <b>five steps</b> of the step-deviation method.',
        '<ol class="ls"><li><b>Mid-values</b> m (continuous only)</li><li>Choose <b>A</b> (central) and <b>c</b>, and state them</li>'
        f'<li><b>d′</b> = (m − A)/c</li><li><b>fd′</b> and Σfd′</li><li>x̄ = A + {fr("Σfd′", "Σf")} × c</li></ol>',
        ex('Mobile recharge values ₹100, 200, 300, 400, 500 with f = ' + ', '.join(map(str, rf)) + '. Find the mean by step deviation (A = 300, c = 100).',
           ['d′ = −2, −1, 0, +1, +2',
            'fd′ = ' + ', '.join(sg(f * (x - 300) // 100) if x != 300 else '0' for x, f in zip(rx, rf)) + f' ⇒ Σfd′ = {sg(r_fd1)}',
            f'x̄ = 300 + {fr(sg(r_fd1), sum(rf))} × 100 = ₹{w(r_mean)}'],
           f'₹{w(r_mean)}'),
        note='A discrete series skips step 1: the values x are used in place of m.'))

    # "more than" table → class frequencies → mean (book Q6)
    mt = [150, 140, 115, 95, 70, 60, 40, 25]
    q6f = [mt[i] - mt[i + 1] for i in range(len(mt) - 1)] + [mt[-1]]
    q6m = [80 + 10 * i for i in range(len(q6f))]
    q6 = near(sum(f * m for f, m in zip(q6f, q6m)) / sum(q6f), 116.33)
    q6d = sum(f * (m - 110) // 10 for f, m in zip(q6f, q6m))
    citeA('the last class (more than 145) is taken as 145–155', 'book: ₹116.3')
    cite('the mid-value is the same with or without conversion', 'the mean needs an assumed limit',
         'A: The mean of a continuous series can be found exactly even when the classes are open-ended')
    C.append(card('c05-classes', T[1],
        'Finding the mean when the classes are <b>inclusive</b>, <b>unequal</b>, <b>open-end</b> or given as a <b>"more than" (cumulative)</b> table.',
        ul('<b>Inclusive</b> (10–19, 20–29): mid-values are the same, so no conversion is needed for the mean',
           '<b>Unequal</b>: use each class\'s own mid-value (direct method, or c = a common factor)',
           '<b>Open-end</b>: the mean needs an assumed limit, a weakness of the mean',
           '<b>Cumulative</b>: first get each f by subtracting successive cf'),
        ex('Daily income of 150 families: more than ₹75: 150, 85: 140, 95: 115, 105: 95, 115: 70, 125: 60, 135: 40, 145: 25. Find the mean. (Book Q6)',
           ['f = ' + ', '.join(map(str, q6f)) + ' (the last class 145–155, same width)',
            f'Mid-values 80, 90, …, 150; A = 110, c = 10 ⇒ Σfd′ = {sg(q6d)}',
            f'x̄ = 110 + {fr(sg(q6d), sum(q6f))} × 10 = ₹{f2(q6)}'],
           f'₹{f2(q6)} a day (the book prints ₹116.3)'),
        trap='A–R: "the mean of an open-end series can be found exactly" is false: an open class has no mid-value.'))

    # ---------------- Properties of the mean ----------------
    devs = [x - d_mean for x in drv]
    neg, pos = sum(v for v in devs if v < 0), sum(v for v in devs if v > 0)
    near(neg, -320); near(pos, 320); assert sum(devs) == 0
    cite('The sum of deviations from the mean is always zero', 'balance point', 'Σx = N × x̄',
         'The sum of deviations of values from their arithmetic mean is (a) maximum (b) minimum (c) zero (d) one. Ans (c)')
    C.append(card('c05-props', T[2],
        'State the <b>properties</b> of the arithmetic mean.',
        ul('<b>Σ(x − x̄) = 0</b>: the mean is the balance point',
           '<b>Affected</b> by extreme values',
           '<b>Σx = N x̄</b>: the total can be recovered (corrected, combined, missing values)',
           'Every x <b>± k</b> ⇒ x̄ ± k; every x <b>× k</b> ⇒ x̄ × k',
           'Σ(x − x̄)<sup>2</sup> is the <b>least</b> (read once)'),
        ex('Show that the deviations of the eight drivers\' earnings from x̄ = ₹715 add up to zero.',
           ['Deviations: ' + ', '.join(sg(v) for v in devs),
            f'Minus deviations total {sg(neg)}; plus deviations total {sg(pos)}'],
           f'Σ(x − x̄) = {sg(neg)} + {sg(pos)} = 0'),
        fig=h.fig(N, 0, 'Fig 5.1'),
        note='MCQ: if every value increases by 5, the mean increases by 5.'))

    c_wrong = 25 * 40
    c_mean = near((c_wrong - 46 + 64) / 25, 40.72)
    C.append(card('c05-corrected', T[2],
        'Some values were copied wrongly. <b>Corrected mean</b> = ?',
        f'Correct Σx = N x̄ − wrong + right &nbsp;⇒&nbsp; x̄ = {fr("correct Σx", "N")}',
        ex('The mean of 25 observations was 40. One value 64 was copied as 46. Find the correct mean.',
           [f'Wrong Σx = 25 × 40 = {w(c_wrong)}', f'Correct Σx = {w(c_wrong)} − 46 + 64 = {w(c_wrong - 46 + 64)}',
            f'x̄ = {fr(w(c_wrong - 46 + 64), 25)} = {f2(c_mean)}'],
           f2(c_mean)),
        note='Same idea: mean of 10 items is 25; remove 30 ⇒ (250 − 30)/9 = ' + f2(near((250 - 30) / 9, 24.44)) + '.'))

    cm = near((30 * 62 + 40 * 55) / 70, 58)
    C.append(card('c05-combined', T[2],
        '<b>Combined mean</b> of two groups (N<sub>1</sub>, x̄<sub>1</sub>) and (N<sub>2</sub>, x̄<sub>2</sub>) = ?',
        f'x̄<sub>12</sub> = {fr("N<sub>1</sub>x̄<sub>1</sub> + N<sub>2</sub>x̄<sub>2</sub>", "N<sub>1</sub> + N<sub>2</sub>")}',
        ex('Section A (30 students) has mean pocket money ₹62 a week; Section B (40 students) has ₹55. Find the mean for all 70.',
           [f'Totals: 30 × 62 = {w(30 * 62)}, 40 × 55 = {w(40 * 55)}',
            f'x̄<sub>12</sub> = {fr(f"{w(30 * 62)} + {w(40 * 55)}", 70)} = ₹{w(cm)}'],
           f'₹{w(cm)} (nearer ₹55, because Section B is larger)'),
        trap=f'The simple average of 62 and 55 (₹{f2(near((62 + 55) / 2, 58.5))}) is wrong: it ignores the group sizes.'))

    # Pune kirana shops: 26 + f1 + f2 = 50 and 670 + 15 f1 + 35 f2 = 50 × 26.2
    known = 25 + 375 + 270
    near(known, 670)
    rhs = 50 * 26.2 - known                     # 15 f1 + 35 f2
    s = 50 - 26                                  # f1 + f2
    f1 = (35 * s - rhs) / (35 - 15); f2v = s - f1
    near(f1, 10); near(f2v, 14); near(known + 15 * f1 + 35 * f2v, 1310)
    cite('With only one missing frequency, a single equation')
    C.append(card('c05-missing', T[2],
        'The mean is known but one or two <b>frequencies are missing</b>. How do you find them?',
        ul('<b>One</b> unknown: Σfm = x̄ × Σf (Σf contains the unknown) — one equation',
           '<b>Two</b> unknowns: also use <b>Σf = N</b> and solve the pair',
           '<b>Check</b>: Σfm ÷ Σf must give the stated mean'),
        ex('Mean daily sales of 50 Pune kirana shops = ₹26.2 thousand. Sales 0–10: 5, 10–20: f<sub>1</sub>, 20–30: 15, 30–40: f<sub>2</sub>, 40–50: 6. Find f<sub>1</sub>, f<sub>2</sub>.',
           [f'Σf: 26 + f<sub>1</sub> + f<sub>2</sub> = 50 ⇒ f<sub>1</sub> + f<sub>2</sub> = {s}',
            f'Σfm = 50 × 26.2 = {w(50 * 26.2)} ⇒ {known} + 15f<sub>1</sub> + 35f<sub>2</sub> = {w(50 * 26.2)} ⇒ 15f<sub>1</sub> + 35f<sub>2</sub> = {w(rhs)}',
            f'Put f<sub>2</sub> = {s} − f<sub>1</sub>: {w(35 * s - rhs)} = 20f<sub>1</sub>'],
           f'f<sub>1</sub> = {w(f1)}, f<sub>2</sub> = {w(f2v)}'),
        note='Book Q4 (one unknown, mean ₹28): 28(80 + f) = 2,100 + 35f ⇒ f = ' + w(near((28 * 80 - 2100) / (35 - 28), 20)) + '.'))

    cite('A: The arithmetic mean is a positional average. R: The arithmetic mean is based on all the observations. Ans (d)')
    cite('Simple to understand and compute', 'least affected by sampling fluctuations', 'may be a value not in the data',
         'not usable for qualitative data', 'cannot be located by inspection or on a graph')
    C.append(card('c05-mean-mer', T[2],
        'Merits and demerits of the <b>arithmetic mean</b>.',
        '<table class="cmp"><tr><th>Merits</th><th>Demerits</th></tr>'
        '<tr><td>Simple, rigidly defined</td><td>Pulled by extreme values</td></tr>'
        '<tr><td>Based on all items</td><td>Open-end classes need assumptions</td></tr>'
        '<tr><td>Algebraic use (combined, corrected)</td><td>Not found by inspection or graph</td></tr>'
        '<tr><td>Least affected by sampling</td><td>May not be in the data (2.4 children)</td></tr>'
        '<tr><td>Total = mean × N</td><td>Not for qualities (honesty, colour)</td></tr></table>',
        ex('A: The arithmetic mean is a positional average. R: The arithmetic mean is based on all the observations. ' + AR,
           ['A is false: the mean is a calculated average; median and mode are positional', 'R is true'],
           '(d)'),
        note='One billionaire raises a town\'s mean income: that is why incomes use the median.'))

    # ---------------- Weighted mean ----------------
    wx, ww = [900, 650, 480], [20, 30, 50]
    swx = sum(a * b for a, b in zip(wx, ww))
    wm = near(swx / sum(ww), 615); sm = near(sum(wx) / 3, 676.67)
    C.append(card('c05-weighted', T[3],
        '<b>Weighted arithmetic mean</b> = ? When is it needed?',
        f'x̄<sub>w</sub> = {fr("Σwx", "Σw")} &nbsp;— when items are <b>not equally important</b>; w = workers, budget share, area, credits',
        ex('A Tiruppur garment unit pays 20 skilled workers ₹900 a day, 30 semi-skilled ₹650 and 50 unskilled ₹480. Find the average daily wage.',
           [f'Σwx = 20 × 900 + 30 × 650 + 50 × 480 = {w(swx)}; Σw = {sum(ww)}',
            f'x̄<sub>w</sub> = {fr(w(swx), sum(ww))} = ₹{w(wm)}',
            f'Simple mean (900 + 650 + 480)/3 = ₹{f2(sm)} is too high: it counts 20 skilled as many as 50 unskilled'],
           f'₹{w(wm)} per worker per day'),
        note='Cost-of-living rise = budget-weighted mean of the price rises (the idea behind the CPI, Ch 7).'))

    cw, cx = [45, 10, 25, 20], [8, 12, 5, 4]
    col = near(sum(a * b for a, b in zip(cw, cx)) / 100, 6.85); csm = near(sum(cx) / 4, 7.25)
    yw, yx = [2, 5, 3], [24, 30, 20]
    ym = near(sum(a * b for a, b in zip(yw, yx)) / sum(yw), 25.80); ys = near(sum(yx) / 3, 24.67)
    C.append(card('c05-wcase', T[3],
        'Why is a <b>simple mean wrong</b> for a cost-of-living rise or an average yield? Show it.',
        ul('A simple mean treats every item as <b>equally important</b>',
           'Weight each item by its <b>budget share</b> (cost of living) or its <b>area</b> (yield)',
           'The weighted mean moves towards the <b>heavier</b> items'),
        ex('A family spends 45% on food, 10% on fuel, 25% on housing, 20% on others; prices rise 8%, 12%, 5%, 4%. By how much has its cost of living gone up?',
           [f'Σwx = 45 × 8 + 10 × 12 + 25 × 5 + 20 × 4 = {w(sum(a * b for a, b in zip(cw, cx)))}',
            f'x̄<sub>w</sub> = {fr(w(sum(a * b for a, b in zip(cw, cx))), 100)} = {f2(col)}%',
            f'Simple mean {f2(csm)}% overstates it: fuel, the biggest rise, is only 10% of the budget'],
           f'{f2(col)}%'),
        note=f'Case: farms of 2, 5, 3 ha yield 24, 30, 20 q/ha ⇒ weighted {f2(ym)} q/ha, not the simple {f2(ys)}.'))

    # ---------------- Median ----------------
    inc = [18, 25, 22, 140, 30, 27, 20, 35, 24]
    o = sorted(inc)
    med9 = near(o[4], 25); mean9 = near(sum(inc) / 9, 37.89)
    o10 = sorted(inc + [16]); med10 = near((o10[4] + o10[5]) / 2, 24.5); mean10 = near(sum(o10) / 10, 35.70)
    near(hu(sum(o[:-1]) / 8), 25.13)
    cite('positional value that divides an ordered series into two equal parts', 'mean of the two middle items')
    C.append(card('c05-median-ind', T[4],
        'What is the <b>median</b>? How is it found for an individual series (N odd and N even)?',
        '<div class="lt">The <b>positional</b> value that divides an <b>ordered</b> series into two equal halves; not affected by extreme values.</div>'
        f'Median = size of {fr("N + 1", "2")}th item &nbsp;·&nbsp; N even ⇒ mean of the two middle items',
        ex('Monthly incomes (₹ \'000) of nine Chennai households: ' + ', '.join(map(str, inc)) + '. Find the median and the mean. A tenth household earning 16 moves in: new median?',
           ['Ordered: ' + ', '.join(map(str, o)) + f' ⇒ (9 + 1)/2 = 5th item = {w(med9)}; mean = {w(sum(inc))} ÷ 9 = {f2(mean9)}',
            f'N = 10: 5.5th item = ({o10[4]} + {o10[5]})/2 = {f2(med10)}'],
           f'Median ₹{w(med9)} thousand (mean ₹{f2(mean9)} thousand, pulled up by 140); then ₹{f2(med10)} thousand'),
        fig=h.fig(N, 1, 'Fig 5.2'),
        note='Interpretation line: "Half the households earn ₹25 thousand or less."'))

    nx, nf = [1, 2, 3, 4, 5, 6, 7], [4, 9, 15, 18, 11, 6, 3]
    nN = sum(nf); pos_ = (nN + 1) / 2
    cfs = [sum(nf[:i + 1]) for i in range(len(nf))]
    n_med = nx[next(i for i, c in enumerate(cfs) if c >= pos_)]
    near(n_med, 4); near(pos_, 33.5)
    C.append(card('c05-median-disc', T[4],
        'How do you find the median of a <b>discrete series</b>?',
        ul('Arrange x in order and write the <b>cf</b> column',
           f'Find the position {fr("N + 1", "2")}',
           'The median is the x of the <b>first cf ≥</b> that position'),
        ex('Household size in a Nagpur ward: 1 member: 4, 2: 9, 3: 15, 4: 18, 5: 11, 6: 6, 7: 3 households. Find the median.',
           ['cf = ' + ', '.join(map(str, cfs)) + f'; N = {nN}',
            f'Position = ({nN} + 1)/2 = {num(pos_, 1)}th item',
            f'cf 28 &lt; {num(pos_, 1)} ≤ 46 ⇒ the row x = {n_med}'],
           f'Median = {n_med} members'),
        note='Discrete: (N + 1)/2 · continuous: N/2.'))

    near(b_med, 511.11)
    lh = [0, 100, 200, 300, 400]; lf = [40, 89, 148, 64, 39]
    lL, lcf, lfm, l_med = grouped(lh, lf, 100, sum(lf) / 2)
    near(l_med, 241.22)
    C.append(card('c05-median-cont', T[4],
        'Median of a <b>continuous series</b> = ? What do L, cf, f and h stand for?',
        f'Median = L + {fr("N/2 − cf", "f")} × h' +
        ul('Median class = the first class with <b>cf ≥ N/2</b>',
           '<b>L</b> = its lower limit · <b>f</b> = its frequency · <b>h</b> = its width',
           '<b>cf</b> = cf of the class <b>before</b> the median class'),
        ex('Find the median electricity bill of the 60 Coimbatore households (f = 6, 14, 18, 10, 8, 4 for ₹0–200 … 1,000–1,200).',
           ['cf = ' + ', '.join(str(sum(bf[:i + 1])) for i in range(len(bf))) + f'; N/2 = {w(bN / 2)} ⇒ class {bL}–{bL + bh}',
            f'L = {bL}, cf = {bcf}, f = {bfm}, h = {bh}',
            f'Median = {bL} + {fr(f"{w(bN / 2)} − {bcf}", bfm)} × {bh} = {bL} + {f2(b_med - bL)} = ₹{f2(b_med)}'],
           f'₹{f2(b_med)}: half the households pay this or less'),
        note=f'Open-end classes do not matter: land holdings (book Q7) give {lL} + {fr("190 − 129", "148")} × 100 = {f2(l_med)} acres.'))

    ll = [299.5 + 50 * i for i in range(6)]; lw = [8, 14, 22, 25, 19, 12]
    iL, icf, ifm, i_med = grouped(ll, lw, 50, sum(lw) / 2)
    near(i_med, 461.5); bad = 450 + (50 - icf) / ifm * 50; near(bad, 462)
    C.append(card('c05-inclusive', T[4],
        'The classes are <b>inclusive</b> (300–349, 350–399 …) and given in <b>descending</b> order. What must you do before the median formula?',
        ul('Rewrite the classes in <b>ascending</b> order',
           'Convert to <b>class boundaries</b>: half the gap (½ = 0.5) off every lower limit and onto every upper limit',
           'Then cf, median class and the formula with the <b>true</b> L'),
        ex('Daily wages of 100 Ludhiana workers: 550–599: 12, 500–549: 19, 450–499: 25, 400–449: 22, 350–399: 14, 300–349: 8. Find the median.',
           ['Ascending, boundaries 299.5–349.5 … 549.5–599.5; cf = ' + ', '.join(str(sum(lw[:i + 1])) for i in range(6)),
            f'N/2 = 50 ⇒ class {iL}–{iL + 50}: cf = {icf}, f = {ifm}',
            f'Median = {iL} + {fr(f"50 − {icf}", ifm)} × 50 = ₹{f2(i_med)}'],
           f'₹{f2(i_med)} a day'),
        trap=f'Using L = 450 (the stated limit) gives ₹{w(bad)}: wrong by 0.5.'))

    cite('less-than ogive (cf against upper limits)', 'more-than (cf against lower limits)', 'Both give ₹511.11',
         'The average that can be located from the point of intersection of the two ogives is (a) mean (b) median (c) mode (d) none. Ans (b)')
    less = [sum(bf[:i + 1]) for i in range(6)]
    more = [sum(bf[i:]) for i in range(6)]
    near(more[2], 40); near(less[2], 38)
    C.append(card('c05-ogive', T[4],
        'How is the median found <b>graphically</b>?',
        ul('<b>Less-than</b> ogive: cf against <b>upper</b> limits',
           '<b>More-than</b> ogive: cf against <b>lower</b> limits',
           'The two ogives <b>cross</b> at (median, N/2)',
           'Or: mark N/2 on one ogive, go across to the curve, drop a perpendicular'),
        ex('Electricity bills: less-than cf ' + ', '.join(map(str, less)) + ' at ₹200 … 1,200; more-than cf ' + ', '.join(map(str, more)) + ' at ₹0 … 1,000. Where do the ogives meet?',
           [f'N = {bN} ⇒ N/2 = {w(bN / 2)}', 'Draw both curves on one graph; read the x-coordinate of the crossing'],
           f'At (₹{f2(b_med)}, {w(bN / 2)}): the same median as the formula'),
        fig=h.fig(N, 2, 'Fig 5.3'),
        note='Median: ogives · mode: histogram · mean: no graph.'))

    q1L, q1cf, q1f, q1 = grouped(bl, bf, bh, bN / 4)
    q3L, q3cf, q3f, q3 = grouped(bl, bf, bh, 3 * bN / 4)
    near(q1, 328.57); near(q3, 740)
    b8 = [9.5 + 5 * i for i in range(6)]; f8 = [5, 10, 15, 20, 10, 5]; N8 = sum(f8)
    m8 = grouped(b8, f8, 5, N8 / 2)[3]; Q38 = grouped(b8, f8, 5, 3 * N8 / 4)[3]; Q18 = grouped(b8, f8, 5, N8 / 4)[3]
    near(hu(m8), 25.13); near(Q38, 29.19); near(Q18, 19.92)
    citeA('Answers (b) and (c) are swapped', "the book's key prints (a) ₹25.11 (b) ₹19.92 (c) ₹29.19")
    C.append(card('c05-quart', T[4],
        '<b>Quartiles</b> (read once): what do Q<sub>1</sub> and Q<sub>3</sub> mean, and how are they found for a continuous series?',
        ul('<b>Q<sub>1</sub></b>: 25% of items below it · <b>Q<sub>2</sub></b> = median · <b>Q<sub>3</sub></b>: 75% below (the lowest value of the top 25%)',
           f'Continuous: Q<sub>1</sub> = L + {fr("N/4 − cf", "f")} × h, &nbsp;Q<sub>3</sub> = L + {fr("3N/4 − cf", "f")} × h',
           'Individual: (N + 1)/4th and 3(N + 1)/4th items · P<sub>50</sub> = median'),
        ex('Daily income (₹) 10–14: 5, 15–19: 10, 20–24: 15, 25–29: 20, 30–34: 10, 35–39: 5 workers. Find the minimum income of the top 25% and the maximum of the lowest 25%. (Book Q8)',
           [f'Boundaries 9.5–14.5 …; N = {N8}',
            f'Q<sub>3</sub>: 3N/4 = {num(3 * N8 / 4, 2)} ⇒ 24.5 + {fr(f"{num(3 * N8 / 4, 2)} − 30", 20)} × 5 = ₹{f2(Q38)}',
            f'Q<sub>1</sub>: N/4 = {num(N8 / 4, 2)} ⇒ 19.5 + {fr(f"{num(N8 / 4, 2)} − 15", 15)} × 5 = ₹{f2(Q18)}'],
           f'Top 25% earn at least ₹{f2(Q38)} (Q<sub>3</sub>); lowest 25% at most ₹{f2(Q18)} (Q<sub>1</sub>). The book\'s key swaps these two and prints the median as ₹25.11 (correct ₹{f2(m8)}).'),
        note=f'Bills: Q<sub>1</sub> = ₹{f2(q1)}, Q<sub>3</sub> = ₹{f2(q3)}: the middle half pay between these. Not in the 2026-27 syllabus.'))

    cite('Not affected by extreme values (best for incomes, wealth, house prices)', 'Not based on all observations',
         'no "combined median" formula')
    C.append(card('c05-median-mer', T[4],
        'Merits and demerits of the <b>median</b>.',
        '<table class="cmp"><tr><th>Merits</th><th>Demerits</th></tr>'
        '<tr><td>Not affected by extremes</td><td>Not based on all items</td></tr>'
        '<tr><td>Works with open-end classes</td><td>Data must be ordered first</td></tr>'
        '<tr><td>Found on a graph (ogives)</td><td>No algebra (no combined median)</td></tr>'
        '<tr><td>Ranked qualities (intelligence)</td><td>More affected by sampling</td></tr></table>',
        ex('A: The median is a better average than the mean for the incomes of people in a town. R: The median is not affected by extreme values. ' + AR,
           ['A is true: a few very high incomes distort the mean', 'R is true and is exactly why'],
           '(a)')))
    cite('A: The median is a better average than the mean for the incomes of people in a town. R: The median is not affected by extreme values. Ans (a)')

    # ---------------- Mode ----------------
    sz, sp = [5, 6, 7, 8, 9, 10], [14, 26, 38, 45, 22, 9]
    s_mode = sz[sp.index(max(sp))]; s_mean = near(sum(a * b for a, b in zip(sz, sp)) / sum(sp), 7.40)
    cite('la mode', 'unimodal', 'bimodal', 'multimodal', 'no mode')
    cite('The series 2, 3, 3, 5, 6, 6, 8 is (a) unimodal (b) bimodal (c) multimodal with three modes (d) without a mode. Ans (b)')
    C.append(card('c05-mode', T[5],
        'What is the <b>mode</b>? Can a series have more than one mode, or none?',
        '<div class="lt">The value that occurs <b>most frequently</b>; from the French <i>la mode</i>, "the fashion".</div>' +
        ul('<b>Unimodal</b>: one mode · <b>bimodal</b>: two · <b>multimodal</b>: more than two',
           '<b>No mode</b>: no value repeats more than the others',
           'Individual and discrete series: by <b>inspection</b>'),
        ex('Shoes sold by a store in a week — size 5: 14, 6: 26, 7: 38, 8: 45, 9: 22, 10: 9 pairs. Find the mode. Why not the mean?',
           [f'Highest frequency {max(sp)} ⇒ size {s_mode}',
            f'Mean size = {w(sum(a * b for a, b in zip(sz, sp)))} ÷ {sum(sp)} = {f2(s_mean)}: no one wears that size'],
           f'Mode = size {s_mode}; stock most pairs of it'),
        note='2, 3, 3, 5, 6, 6, 8 is bimodal (3 and 6); 1, 1, 2, 2, 3, 3 has no mode.'))

    near(b_mode, 466.67)
    a10 = modal([10, 20, 30, 40, 50, 60], [5, 12, 20, 14, 6, 3], 10)[4]
    near(a10, 35.71)
    cite('Conditions: classes must be equal and exclusive')
    C.append(card('c05-mode-formula', T[5],
        'Mode of a <b>continuous series</b> = ? State the conditions.',
        f'M<sub>o</sub> = L + {fr("D<sub>1</sub>", "D<sub>1</sub> + D<sub>2</sub>")} × h &nbsp;·&nbsp; D<sub>1</sub> = f<sub>1</sub> − f<sub>0</sub>, D<sub>2</sub> = f<sub>1</sub> − f<sub>2</sub>' +
        ul('Modal class = the <b>highest</b> frequency f<sub>1</sub>; f<sub>0</sub> = class before, f<sub>2</sub> = class after',
           'Classes must be <b>equal</b> and <b>exclusive</b>; cumulative tables first turned into ordinary f'),
        ex('Find the modal electricity bill (f = 6, 14, 18, 10, 8, 4 for ₹0–200 … 1,000–1,200).',
           [f'Modal class {mL}–{mL + bh}: f<sub>0</sub> = {mf0}, f<sub>1</sub> = {mf1}, f<sub>2</sub> = {mf2}',
            f'D<sub>1</sub> = {mf1 - mf0}, D<sub>2</sub> = {mf1 - mf2}',
            f'M<sub>o</sub> = {mL} + {fr(mf1 - mf0, f"{mf1 - mf0} + {mf1 - mf2}")} × {bh} = {mL} + {f2(b_mode - mL)} = ₹{f2(b_mode)}'],
           f'₹{f2(b_mode)} (closer to 400: the class before is fuller than the class after)'),
        note='Book slip: Ex 11 prints the mode as 27.273; the correct value is 25 + (12/22) × 5 = ' + f2(near(25 + 12 / 22 * 5, 27.727, 0.0006)) + ' (₹ \'000).'))

    vc = [6, 16, 34, 62, 82, 90]
    vf = [vc[0]] + [vc[i] - vc[i - 1] for i in range(1, 6)]
    vl = [0, 10, 20, 30, 40, 50]
    vL, v0, v1, v2, v_mode = modal(vl, vf, 10)
    near(v_mode, 35.56)
    C.append(card('c05-mode-cum', T[5],
        'The data are a <b>"less than" cumulative</b> table. How do you find the mode?',
        ul('Turn it into an <b>ordinary frequency</b> table: subtract each cf from the next',
           'Pick the modal class (highest f), then apply L + D<sub>1</sub>/(D<sub>1</sub> + D<sub>2</sub>) × h'),
        ex('Daily sales of 90 Jaipur vendors (₹ hundred): less than 10: 6, 20: 16, 30: 34, 40: 62, 50: 82, 60: 90. Find the mode.',
           ['f = ' + ', '.join(map(str, vf)),
            f'Modal class {vL}–{vL + 10}: D<sub>1</sub> = {v1} − {v0} = {v1 - v0}, D<sub>2</sub> = {v1} − {v2} = {v1 - v2}',
            f'M<sub>o</sub> = {vL} + {fr(v1 - v0, f"{v1 - v0} + {v1 - v2}")} × 10 = {f2(v_mode)}'],
           f'₹{f2(v_mode)} hundred ≈ ₹{w(round(v_mode * 100))} a day'),
        trap='Never apply the mode formula to the cumulative figures themselves.'))

    cite('join its top-left corner to the top-left corner of the next bar', 'Join its top-right corner to the top-right corner of the previous bar')
    C.append(card('c05-mode-graph', T[5],
        'How is the mode located on a <b>histogram</b>?',
        '<ol class="ls"><li>Draw a <b>histogram</b> (equal classes)</li>'
        '<li>Tallest bar: join its <b>top-left</b> corner to the top-left corner of the <b>next</b> bar</li>'
        '<li>Join its <b>top-right</b> corner to the top-right corner of the <b>previous</b> bar</li>'
        '<li>From the crossing, drop a <b>perpendicular</b> to the x-axis: read the mode</li></ol>',
        ex('A: The mode can be located graphically with the help of a histogram. R: The mode is the value with the highest frequency. ' + AR,
           ['A is true (crossing lines in the tallest bar)', 'R is true and explains why the tallest bar is used'],
           '(a)'),
        fig=h.fig(N, 3, 'Fig 5.4'),
        note=f'For the bills the lines cross above ₹{f2(b_mode)}, the same as the formula.'))

    cite('the only average for qualitative (attribute) data', 'May not exist, or there may be two or more modes',
         'the answer changes if classes are regrouped')
    C.append(card('c05-mode-mer', T[5],
        'Merits and demerits of the <b>mode</b>.',
        '<table class="cmp"><tr><th>Merits</th><th>Demerits</th></tr>'
        '<tr><td>Easy; often by inspection</td><td>May not exist, or two or more</td></tr>'
        '<tr><td>Not affected by extremes</td><td>Not based on all items</td></tr>'
        '<tr><td>Open-end classes are fine</td><td>No algebraic treatment</td></tr>'
        '<tr><td>Found on a histogram</td><td>Needs equal classes; regrouping changes it</td></tr>'
        '<tr><td>Only average for attributes</td><td>Unreliable for small data</td></tr></table>',
        ex('A: Before applying the mode formula, unequal classes must be made equal. R: D<sub>1</sub> and D<sub>2</sub> compare the modal frequency with its neighbours, which can be compared only when the classes have the same width. ' + AR,
           ['A is true', 'R is true and gives the reason'], '(a)')))

    # ---------------- Relative position ----------------
    vm = [5 + 10 * i for i in range(6)]
    v_mean = near(sum(f * m for f, m in zip(vf, vm)) / 90, 32.78)
    v_med = near(grouped(vl, vf, 10, 45)[3], 33.93)
    cite('suffixes e, i, o stay in alphabetical order', 'Vendors\' sales: 32.78 < 33.93 < 35.56 ⇒ negatively skewed')
    C.append(card('c05-position', T[6],
        'Relative position of mean, median and mode in a <b>symmetric</b>, <b>positively skewed</b> and <b>negatively skewed</b> distribution.',
        ul('<b>Symmetric</b>: x̄ = Me = Mo',
           '<b>Positive skew</b> (long right tail: incomes, bills): x̄ &gt; Me &gt; Mo',
           '<b>Negative skew</b> (long left tail): x̄ &lt; Me &lt; Mo',
           'The <b>median</b> always lies in between; the mean is pulled towards the tail') +
        mn('Book: M<sub>e</sub> &gt; M<sub>i</sub> &gt; M<sub>o</sub> or M<sub>e</sub> &lt; M<sub>i</sub> &lt; M<sub>o</sub> — the suffixes e-i-o stay alphabetical'),
        ex('Jaipur vendors: find the mean and the median (mode ₹35.56 hundred) and name the shape.',
           [f'Mean = {w(sum(f * m for f, m in zip(vf, vm)))} ÷ 90 = {f2(v_mean)}',
            f'Median: N/2 = 45 ⇒ 30 + {fr("45 − 34", 28)} × 10 = {f2(v_med)}',
            f'{f2(v_mean)} &lt; {f2(v_med)} &lt; {f2(v_mode)}'],
           'Negatively skewed: a few very low sales pull the mean down'),
        fig=h.fig(N, 4, 'Fig 5.5'),
        note=f'Bills: ₹{w(b_mean)} &gt; ₹{f2(b_med)} &gt; ₹{f2(b_mode)} ⇒ positively skewed.'))

    emp = near(3 * hu(b_med) - 2 * b_mean, 453.33)
    mcq = near(3 * 56 - 2 * 60, 48)
    cite('Mode = 3 Median − 2 Mean', 'If mean = 60 and median = 56 in a moderately skewed distribution, the mode is about (a) 48 (b) 52 (c) 58 (d) 64. Ans (a)')
    C.append(card('c05-empirical', T[6],
        'The <b>empirical relation</b> between mean, median and mode (moderately skewed data).',
        'Mode = 3 Median − 2 Mean &nbsp;(⇔ Mean − Mode = 3(Mean − Median)) &nbsp;— read once, only approximate',
        ex('If mean = 60 and median = 56 in a moderately skewed distribution, the mode is about (a) 48 (b) 52 (c) 58 (d) 64.',
           ['Mode ≈ 3 × 56 − 2 × 60', f'= 168 − 120 = {w(mcq)}'],
           f'(a) {w(mcq)}'),
        note=f'Bills check: 3 × {f2(b_med)} − 2 × {w(b_mean)} = ₹{f2(emp)}, against the formula mode ₹{f2(b_mode)}: close, not equal.'))

    # one data set, three averages (book Q9)
    yl = [50 + 3 * i for i in range(9)]; yf = [3, 8, 14, 30, 36, 28, 16, 10, 5]
    y_mean = sum(f * (L + 1.5) for f, L in zip(yf, yl)) / 150
    y_med = grouped(yl, yf, 3, 75)[3]; y_mode = modal(yl, yf, 3)[4]
    near(y_mean, 63.82); near(y_med, 63.67); near(y_mode, 63.29)
    yd = sum(f * ((L + 1.5) - 63.5) / 3 for f, L in zip(yf, yl))
    C.append(card('c05-three', T[6],
        'A 6-mark question asks for the <b>mean, median and mode</b> of one distribution with a comment. What goes in the answer?',
        ul('<b>One table</b>: m, f, d′, fd′, cf', '<b>Three formulas</b>, each with substitution and unit',
           '<b>Order</b> of the three ⇒ the shape (skewness)', '<b>Interpretation</b> in words (typical value)'),
        ex('Wheat yield (kg/ha) of 150 farms in classes 50–53 … 74–77 with f = ' + ', '.join(map(str, yf)) + '. Find mean, median, mode. (Book Q9)',
           [f'Mean: A = 63.5, c = 3, Σfd′ = {sg(yd)} ⇒ 63.5 + {fr(sg(yd), 150)} × 3 = {f2(y_mean)}',
            f'Median: N/2 = 75 ⇒ 62 + {fr("75 − 55", 36)} × 3 = {f2(y_med)}',
            f'Mode: D<sub>1</sub> = 6, D<sub>2</sub> = 8 ⇒ 62 + {fr(6, 14)} × 3 = {f2(y_mode)}'],
           f'{f2(y_mean)} &gt; {f2(y_med)} &gt; {f2(y_mode)} kg/ha: nearly symmetric, a slight tail of high yields'),
        note='Bills: mean ₹540, median ₹511.11, mode ₹466.67 ⇒ positively skewed; the median is the best "typical bill".'))

    # ---------------- Choosing an average ----------------
    cite('Which average cannot be found for an open-end distribution without assumptions? (a) mean (b) median (c) mode (d) quartile. Ans (a)')
    cite('Calculated (mathematical)', 'Ogives', 'Histogram', 'No (bimodal or none)', 'If it can be ranked')
    C.append(card('c05-compare', T[7],
        'Distinguish between <b>mean, median and mode</b> (type, all items, extremes, open-end, graph, algebra).',
        '<table class="cmp"><tr><th>Basis</th><th>Mean</th><th>Median</th><th>Mode</th></tr>'
        '<tr><td>Type</td><td>Calculated</td><td>Positional</td><td>Positional</td></tr>'
        '<tr><td>All items</td><td>Yes</td><td>No</td><td>No</td></tr>'
        '<tr><td>Extremes</td><td>Affected</td><td>Not</td><td>Not</td></tr>'
        '<tr><td>Open-end</td><td>No</td><td>Yes</td><td>Yes</td></tr>'
        '<tr><td>Graph</td><td>No</td><td>Ogives</td><td>Histogram</td></tr>'
        '<tr><td>Algebra</td><td>Yes</td><td>No</td><td>No</td></tr>'
        '<tr><td>Unique</td><td>Yes</td><td>Yes</td><td>Not always</td></tr>'
        '<tr><td>Qualities</td><td>No</td><td>If ranked</td><td>Attributes</td></tr></table>',
        ex('Which average cannot be found for an open-end distribution without assumptions? (a) mean (b) median (c) mode (d) quartile.',
           ['An open class has no mid-value', 'The median and mode need only the middle or modal class'],
           '(a) mean'),
        note='Σ|x − a| is least when a = the median.'))

    citeA('(i) mode (ii) median (iii) mean (iv) mean (v) median (vi) geometric mean (vii) median')
    cite('Mean Means Money totals', 'Median Minds the Middle', 'Mode is the Most')
    C.append(card('c05-which', T[7],
        'Which average suits: garment sizes · intelligence · production per shift · incomes · least Σ|x − a| · open-end classes · ratios?',
        ul('<b>Mode</b>: sizes of garments and shoes, most popular brand',
           '<b>Median</b>: intelligence, honesty (ranked qualities); incomes and wealth; least Σ|x − a|; open-end classes',
           '<b>Mean</b>: production per shift, wages, rainfall, yield; further statistical work',
           '<b>Geometric mean</b>: ratios and growth rates (name only)') +
        mn('"Mean Means Money totals · Median Minds the Middle · Mode is the Most"'),
        ex('Choose: the most suitable average for qualitative measurement — (a) mean (b) median (c) mode (d) geometric mean. (Book Q2 i)',
           ['Intelligence or honesty cannot be measured but can be ranked', 'The median needs only ranks (the book key)'],
           '(b) median — the mode suits attributes that can only be counted'),
        note='Book note: the key says median for qualities; follow the key, but the mode suits attributes like colour or brand.'))

    su = [28, 30, 32, 32, 35, 38, 40, 45, 50, 250]
    su_mean = near(sum(su) / 10, 58); su_med = near((su[4] + su[5]) / 2, 36.5)
    su_mode = max(set(su), key=su.count); near(su_mode, 32)
    cite('If the total were shared equally', 'Half of the', 'The most common/typical')
    C.append(card('c05-interpret', T[7],
        'Write the one-line <b>interpretation</b> for a mean, a median, a mode and a comparison of the three.',
        ul('<b>Mean</b>: "If the total were shared equally, each … would get …"',
           '<b>Median</b>: "Half of the … earn … or less, and half more"',
           '<b>Mode</b>: "The most common … is …"',
           '<b>Comparison</b>: "Mean &gt; median &gt; mode, so positively skewed; the median is the better typical value"'),
        ex('A start-up\'s 10 salaries (₹ \'000): ' + ', '.join(map(str, su)) + '. The founder says "average ₹58 thousand". Which average is that? Which describes a typical employee best?',
           [f'Mean = {w(sum(su))} ÷ 10 = {w(su_mean)} (the founder\'s average)',
            f'Median = ({su[4]} + {su[5]})/2 = {f2(su_med)}; mode = {su_mode}',
            'Nine of ten earn less than the mean: the founder\'s 250 pulls it up'],
           f'The median, ₹{f2(su_med)} thousand'),
        note='Always mention the unit and the people or things (households, workers, farms).'))

    # ---------------- 🪤 trap cards ----------------
    sfm = sum(f * m for f, m in zip(bf, bm))
    C.append(trap('t05-classes', T[1],
        work('Find the mean electricity bill: Σfm = ' + w(sfm) + ' for 6 classes and 60 households.', [f'x̄ = {fr(w(sfm), 6)}', f'x̄ = ₹{w(sfm / 6)}']),
        'Divide by Σf (the number of items), not by the number of classes.',
        f'x̄ = {fr(w(sfm), bN)} = <b>₹{w(b_mean)}</b>'))
    C.append(trap('t05-c', T[1],
        work('Bills: A = 500, c = 200, Σfd′ = +12, Σf = 60. Find the mean.', [f'x̄ = A + {fr("Σfd′", "Σf")}', f'x̄ = 500 + {fr("12", "60")} = {num(500 + 12 / 60, 1)}']),
        'The step-deviation formula ends with "× c".',
        f'x̄ = 500 + {fr("12", "60")} × 200 = 500 + 40 = <b>₹{w(b_mean)}</b>'))
    wrong_cf = bL + (bN / 2 - (bcf + bfm)) / bfm * bh
    C.append(trap('t05-cf', T[4],
        work('Median bill: N/2 = 30, median class 400–600 (cf of the class = 38, cf before = 20, f = 18, h = 200).',
             [f'Median = 400 + {fr("30 − 38", "18")} × 200', f'= ₹{f2(wrong_cf)}']),
        'cf in the formula is the cf of the class BEFORE the median class.',
        f'Median = 400 + {fr("30 − 20", "18")} × 200 = <b>₹{f2(b_med)}</b>'))
    C.append(trap('t05-incl', T[4],
        work('Ludhiana wages (inclusive classes): median class 450–499, cf before 44, f 25, N/2 = 50.', [f'Median = 450 + {fr("50 − 44", "25")} × 50', f'= ₹{w(bad)}']),
        'Inclusive classes must be converted to boundaries first: L = 449.5, not 450.',
        f'Median = 449.5 + {fr("50 − 44", "25")} × 50 = <b>₹{f2(i_med)}</b>'))
    C.append(trap('t05-comb', T[2],
        work('Section A: 30 students, mean ₹62. Section B: 40 students, mean ₹55. Combined mean?', ['x̄ = (62 + 55)/2', f'= ₹{f2((62 + 55) / 2)}']),
        'A simple average of the two means ignores the group sizes; weight each mean by its N.',
        f'x̄<sub>12</sub> = {fr("30 × 62 + 40 × 55", "70")} = <b>₹{w(cm)}</b>'))
    lw2 = [d1 for d1 in vf]
    C.append(trap('t05-modecum', T[5],
        work('Vendors (less than 10: 6, 20: 16, 30: 34, 40: 62, 50: 82, 60: 90). Find the modal class.', ['Highest figure = 90', 'Modal class = 50–60']),
        'Those are cumulative frequencies: turn them into ordinary f first.',
        'f = ' + ', '.join(map(str, lw2)) + f' ⇒ modal class <b>30–40</b> (f = {max(vf)}), mode = ₹{f2(v_mode)} hundred'))
    return C
