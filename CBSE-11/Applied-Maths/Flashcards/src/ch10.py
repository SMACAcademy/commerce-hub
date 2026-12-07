"""Ch 10 Measures of Dispersion and Percentiles: formula flashcards. Every quartile, deviation, SD and percentile rank below
is computed here from the data; `near` ties it to the figure the verified Notes (Study-Guides/src/frag/ch10_detail.html)
print. Figures are the Notes' own (h.fig)."""
CH = 10
TITLE = 'Measures of Dispersion and Percentiles'
UNIT = 'V'
TOPICS = [
    ('Dispersion and range', '10-1-dispersion'),
    ('Quartile deviation', '10-2-2-quartile-deviation'),
    ('Mean deviation', '10-2-3-mean-deviation-md'),
    ('Variance and standard deviation', '10-2-4-variance'),
    ('SD of frequency distributions', 'sd-of-frequency-distributions'),
    ('Effect of changes and corrections', 'properties-of-standard-deviation-book'),
    ('Choosing a measure', 'comparing-the-measures-book-s-use-of-measures-su'),
    ('Percentile and percentile rank', '10-3-percentile-and-percentile-rank'),
]
GAPS = {
    'c10-range': '<span>Max + Min</span>',
    'c10-qd': '<span>2</span>',
    'c10-qpos': '<b>(n + 1)/4</b>',
    'c10-qgroup': '3n/4 − cf',
    'c10-var': '− x̄<sup>2</sup>',
    'c10-step': '(∑fy)<sup>2</sup>',
    'c10-cv': '× 100',
    'c10-change': 'variance × k<sup>2</sup>',
    'c10-linear': '|a|·σ',
    'c10-correct': 'n(σ<sup>2</sup> + x̄<sup>2</sup>)',
    'c10-pr': '<span>100R − 50</span>',
    'c10-prgroup': '<span class="fr"><span>x</span><span>h</span></span>',
}


def cards(h):
    fr, g, near, card, ex, fig = h.fr, h.g, h.near, h.card, h.ex, h.fig
    sqrt = h.math.sqrt
    F = lambda n, has: fig('ch10_detail', n, has)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8 = (t for t, _ in TOPICS)
    L = lambda xs: ', '.join(g(x) for x in xs)

    # ---------- helpers (the book's rules) ----------
    mean = lambda xs: sum(xs) / len(xs)
    var = lambda xs: sum((x - mean(xs)) ** 2 for x in xs) / len(xs)
    sd = lambda xs: sqrt(var(xs))
    md = lambda xs, a: sum(abs(x - a) for x in xs) / len(xs)

    def at(xs, pos):
        """the value at a (possibly fractional) position of sorted data, interpolating"""
        k = int(pos); f = pos - k
        return xs[k - 1] + (f * (xs[k] - xs[k - 1]) if f else 0)

    def quart(xs, j):
        """ungrouped Q_j: size of the j(n + 1)/4 th value"""
        return at(sorted(xs), j * (len(xs) + 1) / 4)

    def dq(vals, fs, j):
        """discrete Q_j: the first value whose cf reaches j(N + 1)/4"""
        pos, cf = j * (sum(fs) + 1) / 4, 0
        for v, f in zip(vals, fs):
            cf += f
            if cf >= pos:
                return v

    def gq(lows, h_, fs, frac):
        """grouped quantile: l + (frac·N − cf)/f × h, l = lower boundary (lows = boundaries)"""
        N, cf = sum(fs), 0
        for l, f in zip(lows, fs):
            if cf + f >= frac * N:
                return l + (frac * N - cf) / f * h_, (l, cf, f)
            cf += f

    def fsd(xs, fs):
        N = sum(fs); m = sum(f * x for x, f in zip(xs, fs)) / N
        return m, sqrt(sum(f * (x - m) ** 2 for x, f in zip(xs, fs)) / N)

    # ---------------- Dispersion and range ----------------
    sets = [[1, 5, 9, 13, 17], [3, 6, 9, 12, 15], [7, 8, 9, 10, 11]]
    for s_, sdp in zip(sets, (5.66, 4.24, 1.41)):
        assert mean(s_) == 9 and sorted(s_)[2] == 9
        near(sd(s_), sdp)
    C.append(card('c10-disp', T1,
        'What is dispersion, and why is an average not enough to describe data?',
        '<b>Dispersion</b> (variation) = how far the values spread around a central value.<br>Two sets can have the same mean and median but very different spreads.<br>Measures: range, quartile deviation, mean deviation, standard deviation (variance = SD<sup>2</sup>).',
        ex('Compare 1, 5, 9, 13, 17 · 3, 6, 9, 12, 15 · 7, 8, 9, 10, 11. (Book Ex 1)',
           ['All three have mean = median = 9',
            f'Ranges: {max(sets[0]) - min(sets[0])}, {max(sets[1]) - min(sets[1])}, {max(sets[2]) - min(sets[2])}',
            f'SDs: {g(sd(sets[0]), 2)}, {g(sd(sets[1]), 2)}, {g(sd(sets[2]), 2)}'],
           'Same centre; (iii) is the most consistent, (i) the most spread out'),
        fig=F(0, 'mean = median = 9')))
    r1 = [12, 7, 25, 18, 3]; rg = max(r1) - min(r1); cr = rg / (max(r1) + min(r1))
    C.append(card('c10-range', T1,
        'Range and coefficient of range = ?',
        f'Range = Max − Min &nbsp;·&nbsp; Coefficient of range = {fr("Max − Min", "Max + Min")}',
        ex('Find the range and the coefficient of range of 12, 7, 25, 18, 3. (Self-check 1)',
           [f'Max = {max(r1)}, Min = {min(r1)}',
            f'Range = {max(r1)} − {min(r1)} = {near(rg, 22)}',
            f'Coefficient = {rg}/{max(r1) + min(r1)} = {g(near(cr, 0.786, 0.0006), 3)}'],
           f'{rg}; {g(cr, 3)}'),
        note='The coefficient has no units, so it compares series in different units.',
        trap='Range uses only the two extremes: one unusual value (outlier) makes it misleading.'))

    # ---------------- Quartile deviation ----------------
    d3 = [15, 20, 22, 28, 35, 27, 44, 48, 50, 55, 60]
    q1, q3 = quart(d3, 1), quart(d3, 3); qd3 = (q3 - q1) / 2; cq3 = (q3 - q1) / (q3 + q1)
    C.append(card('c10-qd', T2,
        'Quartile deviation and its coefficient = ?',
        f'QD = {fr("Q<sub>3</sub> − Q<sub>1</sub>", "2")} (semi-interquartile range) &nbsp;·&nbsp; Coefficient of QD = {fr("Q<sub>3</sub> − Q<sub>1</sub>", "Q<sub>3</sub> + Q<sub>1</sub>")}',
        ex('Find the QD and its coefficient for 15, 20, 22, 28, 35, 27, 44, 48, 50, 55, 60. (Book Ex 3)',
           [f'Ascending: {L(sorted(d3))} (n = {len(d3)})',
            f'Q<sub>1</sub> = (12/4)th = 3rd value = {g(near(q1, 22))}; Q<sub>3</sub> = (36/4)th = 9th value = {g(near(q3, 50))}',
            f'QD = ({g(q3)} − {g(q1)})/2 = {g(near(qd3, 14))}; coefficient = {g(q3 - q1)}/{g(q3 + q1)} = {g(near(cq3, 0.39), 2)}'],
           f'QD = {g(qd3)}, coefficient {g(cq3, 2)}'),
        note='QD measures the spread of the middle 50%, so extreme values do not affect it.',
        trap='Sort the data first: in this question 35 comes before 27.'))
    d8 = [10, 12, 15, 18, 20, 24, 30, 35]
    p1, p3 = (len(d8) + 1) / 4, 3 * (len(d8) + 1) / 4
    a1, a3 = quart(d8, 1), quart(d8, 3)
    C.append(card('c10-qpos', T2,
        'Ungrouped data: where are Q<sub>1</sub> and Q<sub>3</sub>? What if the position is not a whole number?',
        'Arrange in ascending order. Q<sub>1</sub> = size of the <b>(n + 1)/4</b> th value, Q<sub>3</sub> = size of the <b>3(n + 1)/4</b> th value.<br>Position k.25: k-th value + 0.25 × (next − k-th).',
        ex('Find the QD and its coefficient for 10, 12, 15, 18, 20, 24, 30, 35.',
           [f'n = 8: Q<sub>1</sub> position = 9/4 = {g(p1)}, Q<sub>3</sub> position = 27/4 = {g(p3)}',
            f'Q<sub>1</sub> = 12 + 0.25(15 − 12) = {g(near(a1, 12.75))}; Q<sub>3</sub> = 24 + 0.75(30 − 24) = {g(near(a3, 28.5))}',
            f'QD = {g(a3 - a1)}/2 = {g(near((a3 - a1) / 2, 7.875, 0.0006))}; coefficient = {g(a3 - a1)}/{g(a3 + a1)} = {g(near((a3 - a1) / (a3 + a1), 0.38), 2)}'],
           f'QD = {g((a3 - a1) / 2)}, coefficient {g((a3 - a1) / (a3 + a1), 2)}'),
        trap='(n + 1)/4 for ungrouped data; n/4 for continuous classes.'))
    hv, hf = [147, 148, 150, 152, 155], [8, 12, 15, 10, 5]
    hcf = [sum(hf[:i + 1]) for i in range(len(hf))]
    dq1, dq3 = dq(hv, hf, 1), dq(hv, hf, 3)
    C.append(card('c10-qdisc', T2,
        'Discrete frequency data: how do you find Q<sub>1</sub> and Q<sub>3</sub>?',
        'Write the cumulative frequencies (cf). Find the position (N + 1)/4 or 3(N + 1)/4; the quartile is the first value whose <b>cf reaches</b> that position.',
        ex('Heights 147, 148, 150, 152, 155 cm with f = 8, 12, 15, 10, 5. Find the QD.',
           [f'cf: {L(hcf)} (N = {sum(hf)})',
            f'Q<sub>1</sub>: 51/4 = {g(51 / 4)}th ⇒ first cf ≥ 12.75 is 20 ⇒ {dq1}; Q<sub>3</sub>: {g(3 * 51 / 4)}th ⇒ first cf ≥ 38.25 is 45 ⇒ {dq3}',
            f'QD = ({dq3} − {dq1})/2'],
           f'{g(near((dq3 - dq1) / 2, 2))} cm')))
    lows4, f4 = [29.5 + 5 * i for i in range(11)], [1, 2, 6, 7, 9, 11, 8, 7, 5, 3, 1]
    (gq1, (l1, c1, ff1)), (gq3, (l3, c3, ff3)) = gq(lows4, 5, f4, 0.25), gq(lows4, 5, f4, 0.75)
    C.append(card('c10-qgroup', T2,
        'Continuous (grouped) data: formulas for Q<sub>1</sub> and Q<sub>3</sub>?',
        f'Q<sub>1</sub> = <i>l</i> + {fr("n/4 − cf", "f")} × h<br>Q<sub>3</sub> = <i>l</i> + {fr("3n/4 − cf", "f")} × h<br><i>l</i> = lower boundary of the quartile class, cf = cf of the class <b>before</b> it, f = its frequency, h = class size.',
        ex('Classes 30–34, 35–39, …, 80–84 with f = 1, 2, 6, 7, 9, 11, 8, 7, 5, 3, 1 (N = 60). Find the QD. (Book Ex 4)',
           [f'n/4 = 15 ⇒ class 45–49: l = {g(l1)}, cf = {c1}, f = {ff1}, h = 5 ⇒ Q<sub>1</sub> = 44.5 + {fr("15 − 9", "7")} × 5 = {g(near(gq1, 48.79), 2)}',
            f'3n/4 = 45 ⇒ class 65–69: l = {g(l3)}, cf = {c3}, f = {ff3} ⇒ Q<sub>3</sub> = 64.5 + {fr("45 − 44", "7")} × 5 = {g(near(gq3, 65.21), 2)}',
            f'QD = ({g(gq3, 2)} − {g(gq1, 2)})/2'],
           f'{g(near((gq3 - gq1) / 2, 8.21), 2)} (the book\'s working prints the divisor 6; f = 7 is correct)'),
        fig=F(1, 'ogive'),
        trap='l is the class boundary (44.5, not 45), and cf is of the preceding class.'))
    iqr = q3 - q1; lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    C.append(card('c10-outlier', T2,
        'Interquartile range (IQR) and the outlier rule?',
        'IQR = Q<sub>3</sub> − Q<sub>1</sub> (the middle half).<br>An <b>outlier</b> lies below Q<sub>1</sub> − 1.5 × IQR or above Q<sub>3</sub> + 1.5 × IQR.',
        ex('For the Book Ex 3 data (Q<sub>1</sub> = 22, Q<sub>3</sub> = 50, smallest 15, largest 60), are there any outliers?',
           [f'IQR = 50 − 22 = {g(iqr)}; 1.5 × IQR = {g(1.5 * iqr)}',
            f'Fences: 22 − {g(1.5 * iqr)} = {g(near(lo, -20))}, 50 + {g(1.5 * iqr)} = {g(near(hi, 92))}',
            f'All values lie between {g(lo)} and {g(hi)}'],
           'No outliers'),
        fig=F(2, 'Box plot')))

    # ---------------- Mean deviation ----------------
    m3 = [4, 8, 11, 16, 18]; M3 = sorted(m3)[2]
    C.append(card('c10-md', T3,
        'Mean deviation of ungrouped data about the mean or the median = ?',
        f'MD = {fr("∑|x − A|", "N")}, A = x̄ (mean) or M (median) — the average of the <b>absolute</b> deviations.<br>MD is <b>least about the median</b>.',
        ex('The MD about the median of 4, 8, 11, 16, 18 is (a) 4.4 (b) 12 (c) 10.5 (d) none of these. (Book MCQ Q3)',
           [f'Median M = {M3} (3rd of 5 values)',
            f'|x − {M3}| = {L(abs(x - M3) for x in m3)} (sum {g(sum(abs(x - M3) for x in m3))})',
            f'MD = {g(sum(abs(x - M3) for x in m3))}/5'],
           f'{g(near(md(m3, M3), 4.4))} (a)'),
        note='The book\'s school-site problem: put the school at the median and the average distance is smallest.',
        trap='Forgetting the absolute value: the plain sum ∑(x − x̄) is always 0.'))
    c8 = [15 + 10 * i for i in range(7)]; f8 = [2, 3, 8, 14, 8, 3, 2]
    m8 = sum(x * f for x, f in zip(c8, f8)) / sum(f8)
    s8 = sum(f * abs(x - m8) for x, f in zip(c8, f8))
    C.append(card('c10-mdfreq', T3,
        'Mean deviation of a frequency distribution = ?',
        f'MD = {fr("∑f|x − A|", "N")}, N = ∑f, A = x̄ or M. For classes, x = the <b>mid-point</b>.<br>Columns: x, f, fx (or cf), |x − A|, f|x − A|.',
        ex('Find the MD about the mean: classes 10–20, 20–30, …, 70–80 with f = 2, 3, 8, 14, 8, 3, 2. (Book Ex 8)',
           [f'Mid-points {L(c8)}; ∑f = {sum(f8)}, ∑fx = {sum(x * f for x, f in zip(c8, f8))} ⇒ x̄ = {g(near(m8, 45))}',
            f'f|x − 45| = {L(f * abs(x - m8) for x, f in zip(c8, f8))} (sum {g(near(s8, 400))})',
            f'MD = {g(s8)}/{sum(f8)}'],
           g(near(s8 / sum(f8), 10)))))
    cu, fu, hu = [20, 30, 40, 60, 80], [5, 10, 20, 9, 6], [10, 10, 20, 20, 10]
    mids = [l + w / 2 for l, w in zip(cu, hu)]
    N_ = sum(fu); cfs = [sum(fu[:i + 1]) for i in range(len(fu))]
    k = next(i for i, c in enumerate(cfs) if c >= N_ / 2)
    Mu = cu[k] + (N_ / 2 - (cfs[k - 1] if k else 0)) / fu[k] * hu[k]
    smd = sum(f * abs(x - Mu) for x, f in zip(mids, fu))
    C.append(card('c10-median', T3,
        'Median of a grouped distribution (used for MD about the median) = ?',
        f'M = <i>l</i> + {fr("N/2 − cf", "f")} × h &nbsp;(median class = where cf first reaches N/2)',
        ex('Find the MD about the median: classes 20–30, 30–40, 40–60, 60–80, 80–90 with f = 5, 10, 20, 9, 6.',
           [f'cf {L(cfs)}; N/2 = {g(N_ / 2)} ⇒ median class 40–60 (l = 40, cf = 15, f = 20, h = 20)',
            f'M = 40 + {fr("25 − 15", "20")} × 20 = {g(near(Mu, 50))}',
            f'Mid-points {L(mids)}; f|x − 50| = {L(f * abs(x - Mu) for x, f in zip(mids, fu))} (sum {g(near(smd, 665))})',
            f'MD = {g(smd)}/{N_}'],
           g(near(smd / N_, 13.3))),
        note='Unequal classes: use each class\'s own width for its mid-point and h.'))

    # ---------------- Variance and standard deviation ----------------
    v6 = [10, 60, 50, 30, 40, 20]
    C.append(card('c10-var', T4,
        'Variance σ<sup>2</sup> = ? (two forms)',
        f'σ<sup>2</sup> = {fr("∑(x − x̄)<sup>2</sup>", "N")} = {fr("∑x<sup>2</sup>", "N")} − x̄<sup>2</sup> &nbsp;(square units)',
        ex('Find the variance of 10, 60, 50, 30, 40, 20.',
           [f'x̄ = {sum(v6)}/6 = {g(mean(v6))}',
            f'Deviations {L(x - mean(v6) for x in v6)}; squares add to {g(sum((x - mean(v6)) ** 2 for x in v6))}',
            f'σ<sup>2</sup> = {g(sum((x - mean(v6)) ** 2 for x in v6))}/6'],
           g(near(var(v6), 291.67), 2)),
        note=f'Check with the second form: ∑x<sup>2</sup>/N − x̄<sup>2</sup> = {g(sum(x * x for x in v6))}/6 − 35<sup>2</sup> = {g(sum(x * x for x in v6) / 6 - 35 ** 2, 2)}.'))
    s9 = [9, 3, 8, 8, 9, 8, 9, 18]
    C.append(card('c10-sd', T4,
        'Standard deviation σ = ?',
        f'σ = √variance = √({fr("∑(x − x̄)<sup>2</sup>", "N")}) — the positive square root; never negative.',
        ex('Find the SD of 9, 3, 8, 8, 9, 8, 9, 18.',
           [f'x̄ = {sum(s9)}/8 = {g(mean(s9))}',
            f'(x − 9)<sup>2</sup> = {L((x - 9) ** 2 for x in s9)} (sum {g(sum((x - 9) ** 2 for x in s9))})',
            f'σ = √({g(sum((x - 9) ** 2 for x in s9))}/8) = √{g(var(s9))}'],
           g(near(sd(s9), 3.87), 2)),
        fig=F(3, 'Low SD'),
        note='Low SD ⇒ values close to the mean (consistent); high SD ⇒ widely spread.'))
    cvA, cvB = 15 / 50 * 100, 8 / 40 * 100
    C.append(card('c10-cv', T4,
        'Coefficient of variation: formula, and how do you use it?',
        f'CV = {fr("σ", "x̄")} × 100 &nbsp;(a % with no units)<br><b>Lower CV = more consistent</b>; use it to compare series with different means.',
        ex('Batsman A: mean 50 runs, σ = 15. Batsman B: mean 40, σ = 8. Who is more consistent?',
           [f'CV<sub>A</sub> = 15/50 × 100 = {g(near(cvA, 30))}%',
            f'CV<sub>B</sub> = 8/40 × 100 = {g(near(cvB, 20))}%'],
           'B (lower CV)'),
        note='Do not compare the SDs directly when the means differ.'))
    n10 = 10; nat = list(range(1, n10 + 1))
    assert all(abs(var(list(range(1, n + 1))) - (n * n - 1) / 12) < 1e-9 for n in range(1, 30))
    C.append(card('c10-natural', T4,
        'Mean and SD of the first n natural numbers = ?',
        f'x̄ = {fr("n + 1", "2")} &nbsp;·&nbsp; σ<sup>2</sup> = {fr("n<sup>2</sup> − 1", "12")} &nbsp;·&nbsp; σ = √({fr("n<sup>2</sup> − 1", "12")})',
        ex('Find the mean and the variance of the first 10 natural numbers. (Book Q11)',
           [f'x̄ = (10 + 1)/2 = {g(near(mean(nat), 5.5))}',
            f'σ<sup>2</sup> = ∑x<sup>2</sup>/n − x̄<sup>2</sup> = (n + 1)(2n + 1)/6 − (n + 1)<sup>2</sup>/4 = (n<sup>2</sup> − 1)/12',
            f'n = 10: (100 − 1)/12 = {g((n10 * n10 - 1) / 12)}'],
           f'x̄ = {g(mean(nat))}, σ<sup>2</sup> = {g(near(var(nat), 8.25))}')))

    # ---------------- SD of frequency distributions ----------------
    dx, dfq = list(range(10)), [1, 1, 2, 3, 6, 5, 4, 3, 3, 2]
    dm, ds = fsd(dx, dfq)
    C.append(card('c10-sdfreq', T5,
        'SD of a discrete (or continuous) frequency distribution, direct method = ?',
        f'σ = √({fr("∑f(x − x̄)<sup>2</sup>", "N")}), N = ∑f &nbsp;(for classes, x = mid-point)',
        ex('Days x = 0, 1, …, 9 with f = 1, 1, 2, 3, 6, 5, 4, 3, 3, 2. Find the SD.',
           [f'N = {sum(dfq)}, ∑fx = {sum(x * f for x, f in zip(dx, dfq))} ⇒ x̄ = {g(near(dm, 5))}',
            f'f(x − 5)<sup>2</sup> = {L(f * (x - dm) ** 2 for x, f in zip(dx, dfq))} (sum {g(sum(f * (x - dm) ** 2 for x, f in zip(dx, dfq)))})',
            f'σ = √({g(sum(f * (x - dm) ** 2 for x, f in zip(dx, dfq)))}/30) = √{g(ds ** 2, 2)}'],
           g(near(ds, 2.25), 2))))
    hx, hff = [61, 64, 67, 70, 73], [5, 18, 42, 27, 8]
    y = [(x - 67) // 3 for x in hx]
    sfy, sfy2, Nh = sum(f * v for f, v in zip(hff, y)), sum(f * v * v for f, v in zip(hff, y)), sum(hff)
    sh = 3 / Nh * sqrt(Nh * sfy2 - sfy ** 2)
    assert abs(sh - fsd(hx, hff)[1]) < 1e-9
    C.append(card('c10-step', T5,
        'Step-deviation (short-cut) method: SD and mean = ?',
        f'y = {fr("x − a", "h")} &nbsp;·&nbsp; x̄ = a + h × {fr("∑fy", "N")}<br>σ = {fr("h", "N")} √[N∑fy<sup>2</sup> − (∑fy)<sup>2</sup>]',
        ex('Heights (inch) of 100 students: 60–62, 63–65, 66–68, 69–71, 72–74 with f = 5, 18, 42, 27, 8. Find the SD.',
           [f'Mid-points {L(hx)}; a = 67, h = 3 ⇒ y = {L(y)}',
            f'∑fy = {sfy}, ∑fy<sup>2</sup> = {sfy2}',
            f'σ = (3/100)√(100 × {sfy2} − {sfy}<sup>2</sup>) = 0.03 × √{Nh * sfy2 - sfy ** 2}'],
           f'{g(near(sh, 2.92), 2)} inch (mean = 67 + 3 × {sfy}/100 = {g(near(67 + 3 * sfy / Nh, 67.45))})'),
        note='Use it when the x values are large: a = an assumed mean, h = the class size or a common factor.'))
    mx, mf = [5, 15, 25, 35, 45], [5, 8, 15, 16, 6]
    mm, ms = fsd(mx, mf)
    C.append(card('c10-sdclass', T5,
        'SD of a continuous (class) distribution: what is x?',
        'x = the <b>mid-point</b> of each class; then use the direct or the step-deviation formula as for discrete data.',
        ex('Marks of 50 students: 0–10, 10–20, 20–30, 30–40, 40–50 with f = 5, 8, 15, 16, 6. Find the SD. (Book Ex 12)',
           [f'Mid-points {L(mx)}; u = (x − 25)/10 ⇒ ∑fu = {sum(f * (x - 25) // 10 for x, f in zip(mx, mf))} ⇒ x̄ = 25 + (10/50) × 10 = {g(near(mm, 27))}',
            f'∑f(x − 27)<sup>2</sup> = {g(sum(f * (x - mm) ** 2 for x, f in zip(mx, mf)))}',
            f'σ = √({g(sum(f * (x - mm) ** 2 for x, f in zip(mx, mf)))}/50) = √{g(ms ** 2)}'],
           f'{g(near(ms, 11.49), 2)} (the book\'s question table prints the classes 10–20, 20–30, 30–40, 30–40, 40–50; its solution uses 0–10 … 40–50)')))
    cum = [12, 30, 65, 107, 157, 202, 222, 230]
    cf_ = [cum[0]] + [b - a for a, b in zip(cum, cum[1:])]
    cx = [5 + 10 * i for i in range(8)]; cy = [(x - 35) // 10 for x in cx]
    Nc = sum(cf_); sy = sum(f * v for f, v in zip(cf_, cy)); sy2 = sum(f * v * v for f, v in zip(cf_, cy))
    sc = 10 / Nc * sqrt(Nc * sy2 - sy ** 2)
    assert abs(sc - fsd(cx, cf_)[1]) < 1e-9
    C.append(card('c10-cum', T5,
        'The table gives CUMULATIVE numbers ("less than" counts). What must you do before finding the SD?',
        'Convert to class frequencies first: f = this cf − the previous cf. Then use the usual table.',
        ex('Marks 0–10, 10–20, …, 70–80; cumulative numbers of students 12, 30, 65, 107, 157, 202, 222, 230. Find the SD and variance. (Practice Q16)',
           [f'Frequencies: {L(cf_)} (N = {Nc})',
            f'a = 35, h = 10, y = −3 … 4: ∑fy = {sy}, ∑fy<sup>2</sup> = {sy2}',
            f'σ = (10/230)√(230 × {sy2} − {sy}<sup>2</sup>) = √{Nc * sy2 - sy ** 2}/23'],
           f'σ = {g(near(sc, 17.26), 2)}, variance = {g(near(sc ** 2, 297.85), 2)}'),
        trap='Reading a cumulative table as plain frequencies.'))

    # ---------------- Effect of changes and corrections ----------------
    C.append(card('c10-change', T6,
        'Each value is increased by k, or multiplied by k: what happens to the mean, SD and variance?',
        '<b>x ± k</b>: mean ± k; SD, variance, range, QD, MD unchanged.<br><b>x × k</b>: mean × k; SD (and range, QD, MD) × |k|; variance × k<sup>2</sup>. Dividing works the same way.',
        ex('(a) The variance of 15 observations is 18. Each is multiplied by 3. New variance? (b) The SD of a set is 12. Each value is divided by −3. New SD? (Book MCQ Q2, Q8)',
           [f'(a) variance × k<sup>2</sup> = 3<sup>2</sup> × 18 = {near(3 ** 2 * 18, 162)}',
            f'(b) SD ÷ |k| = 12 ÷ |−3| = {g(near(12 / abs(-3), 4))}'],
           f'{3 ** 2 * 18} (c); {g(12 / 3)}'),
        trap='SD is never negative: dividing by −3 gives 4, not −4.'))
    c6 = [3, 6, 2, 1, 7, 5]; t6 = [2 * x + 5 for x in c6]
    C.append(card('c10-linear', T6,
        'Every x becomes ax + b. New mean, SD and variance?',
        'mean → a·x̄ + b &nbsp;·&nbsp; SD → |a|·σ &nbsp;·&nbsp; variance → a<sup>2</sup>·σ<sup>2</sup> &nbsp;(b shifts only the mean)',
        ex('For 3, 6, 2, 1, 7, 5 each value becomes 2x + 5. Find the new mean, SD and variance. (CYP)',
           [f'Original: x̄ = {g(mean(c6))}, σ = {g(near(sd(c6), 2.16), 2)}, σ<sup>2</sup> = {g(near(var(c6), 4.67), 2)}',
            f'New mean = 2 × {g(mean(c6))} + 5 = {g(near(mean(t6), 13))}',
            f'New SD = 2 × {g(sd(c6), 2)} = {g(near(sd(t6), 4.32), 2)}; new variance = 4 × {g(var(c6), 2)} = {g(near(var(t6), 18.67), 2)}'],
           f'{g(mean(t6))}, {g(sd(t6), 2)}, {g(var(t6), 2)}')))
    A_, B_ = [2, 4, 6, 8, 10], [2, 4, 6, 8, 50]
    C.append(card('c10-props', T6,
        'Properties of SD: sign, equal values, extreme values?',
        'SD ≥ 0 (it is a distance) · all values equal ⇒ SD = 0 · squaring makes SD <b>very sensitive to extreme values</b>.',
        ex('Compare the SDs of A: 2, 4, 6, 8, 10 and B: 2, 4, 6, 8, 50. (Book)',
           [f'σ<sub>A</sub> = √{g(var(A_))} = {g(near(sd(A_), 2.83), 2)}',
            f'σ<sub>B</sub> = √{g(var(B_))} = {g(near(sd(B_), 18.11), 2)}',
            'Only one value changed (10 → 50)'],
           'The outlier 50 raises the SD sharply')))
    n_, m_, s_ = 50, 25, 10
    sx = n_ * m_ - 5 + 50; sx2 = n_ * (s_ ** 2 + m_ ** 2) - 5 ** 2 + 50 ** 2
    nm = sx / n_; ns = sqrt(sx2 / n_ - nm ** 2)
    C.append(card('c10-correct', T6,
        'A value was recorded wrongly. How do you correct the mean and SD?',
        '∑x = n·x̄ &nbsp;·&nbsp; ∑x<sup>2</sup> = n(σ<sup>2</sup> + x̄<sup>2</sup>) &nbsp;→ subtract the wrong value (and its square), add the right one, then<br>x̄ = ∑x/n, σ = √(∑x<sup>2</sup>/n − x̄<sup>2</sup>)',
        ex('n = 50, x̄ = 25, σ = 10, but a score 50 was recorded as 5. Find the correct mean and SD.',
           [f'∑x = 50 × 25 = {n_ * m_} → {n_ * m_} − 5 + 50 = {sx} ⇒ x̄ = {g(near(nm, 25.9))}',
            f'∑x<sup>2</sup> = 50(100 + 625) = {n_ * (s_ ** 2 + m_ ** 2)} → − 5<sup>2</sup> + 50<sup>2</sup> = {sx2}',
            f'σ = √({g(sx2 / n_)} − {g(nm ** 2)}) = √{g(sx2 / n_ - nm ** 2)}'],
           f'x̄ = {g(nm)}, σ = {g(near(ns, 10.18), 2)} (the book prints "− 5<sup>2</sup> + 50"; it means + 50<sup>2</sup>)')))
    sx_, sx2_ = 20 * 10, 20 * (2 ** 2 + 10 ** 2)
    o_m = (sx_ - 8) / 19; o_s = sqrt((sx2_ - 64) / 19 - o_m ** 2)
    r_m = (sx_ - 8 + 12) / 20; r_s = sqrt((sx2_ - 64 + 144) / 20 - r_m ** 2)
    C.append(card('c10-omit', T6,
        'A wrong value is simply OMITTED (not replaced). What changes in the correction?',
        'Subtract it from ∑x and ∑x<sup>2</sup> and use <b>n − 1</b> observations.',
        ex('n = 20, x̄ = 10, σ = 2, but the observation 8 was wrong. Find the correct mean and SD if (i) it is omitted (ii) it is replaced by 12. (Book Q18)',
           [f'∑x = {sx_}, ∑x<sup>2</sup> = 20(4 + 100) = {sx2_}',
            f'(i) n = 19: ∑x = {sx_ - 8}, ∑x<sup>2</sup> = {sx2_ - 64} ⇒ x̄ = {g(near(o_m, 10.11), 2)}, σ = {g(near(o_s, 1.997, 0.0006), 3)}',
            f'(ii) n = 20: ∑x = {sx_ + 4}, ∑x<sup>2</sup> = {sx2_ + 80} ⇒ x̄ = {g(near(r_m, 10.2))}, σ = √({g((sx2_ + 80) / 20)} − {g(r_m ** 2)}) = {g(near(r_s, 1.99), 2)}'],
           f'(i) {g(o_m, 2)}, {g(o_s, 3)} (ii) {g(r_m)}, {g(r_s, 2)}'),
        note='Omitted ⇒ divide by n − 1; replaced ⇒ n stays the same.'))

    # ---------------- Choosing a measure ----------------
    C.append(card('c10-which', T7,
        'Range, QD, MD, SD: one merit, one demerit, and when to use each?',
        '<b>Range</b>: simplest; only 2 extremes → a quick, rough look.<br><b>QD</b>: middle 50%, resists outliers; ignores half the data → when the median is used / open-end or skewed data.<br>'
        '<b>MD</b>: all values, easy; ignores signs → an average distance.<br><b>SD</b>: all values, most precise; hit by extremes → when the mean is used (most common).',
        ex('Which measure of dispersion? (i) a rapid, rough idea (ii) open-ended classes, median used (iii) choosing a place so the average distance is least (iv) the most precise measure, mean used.',
           ['(i) only the extremes are needed ⇒ range',
            '(ii) open ends and the median ⇒ quartile deviation',
            '(iii) average absolute distance ⇒ mean deviation (about the median)',
            '(iv) all values, algebraic ⇒ standard deviation'],
           'Range · QD · MD · SD'),
        note='Memory hook: median → QD, mean → SD. "Range = rough, QD = middle half, SD = best". Variance is in square units.'))

    # ---------------- Percentile and percentile rank ----------------
    C.append(card('c10-pct', T8,
        'Percentile vs percentile rank: what is each? Which percentiles are the quartiles?',
        '<b>P-th percentile</b> = the score below which P% of the observations lie (a <b>number</b>).<br><b>Percentile rank</b> = the % of observations below a given score (a <b>percentage</b>).<br>P<sub>25</sub> = Q<sub>1</sub> · P<sub>50</sub> = median · P<sub>75</sub> = Q<sub>3</sub>',
        ex('Riya scored 70/80 in a test taken by 100 students and is at the 80th percentile. What does that mean? (Book)',
           ['80th percentile ⇒ 80% of the students scored less than her',
            '80 of the 100 students are below her, 20 above'],
           '80 students scored less than Riya (the book misprints "2 out of 100")'),
        trap=f'A percentile is not a percentage of marks: Riya\'s 70/80 is {g(70 / 80 * 100)}% of the marks, but she is at the 80th percentile.'))
    s5 = [14, 28, 22, 18, 20, 25, 32, 30, 26, 21]
    R5 = sorted(s5, reverse=True).index(25) + 1; pr5 = 100 - (100 * R5 - 50) / len(s5)
    B5 = sum(1 for x in s5 if x < 25)
    C.append(card('c10-pr', T8,
        'Percentile rank of a score in ungrouped data = ?',
        f'PR = 100 − {fr("100R − 50", "N")} &nbsp;(R = rank counted from the <b>top</b>, highest = 1; N = number of scores)',
        ex('Scores of 10 students: 14, 28, 22, 18, 20, 25, 32, 30, 26, 21. Find the PR of the student who scored 25. (Book MCQ Q5)',
           [f'Descending: {L(sorted(s5, reverse=True)[:R5])}, … ⇒ R = {R5}, N = {len(s5)}',
            f'PR = 100 − (100 × {R5} − 50)/{len(s5)} = 100 − {g((100 * R5 - 50) / len(s5))}'],
           f'{g(near(pr5, 55))} (b) (check: {B5} scores below, 1 equal ⇒ {g(B5 + 0.5)}/10 = {g((B5 + 0.5) * 10)}%)'),
        note='R is counted from the TOP. Ranked from the bottom (R′), PR = (100R′ − 50)/N.'))
    t20 = [35, 50, 62, 47, 78, 88, 49, 30, 95, 80, 65, 72, 67, 70, 65, 60, 68, 65, 55, 59]
    Bt, Et = sum(1 for x in t20 if x < 65), t20.count(65)
    C.append(card('c10-prties', T8,
        'Percentile rank when scores repeat (ties): formula?',
        f'PR = {fr("B + ½E", "N")} × 100 &nbsp;(B = number of scores below, E = number equal to the score)',
        ex('Marks of 20 students: 35, 50, 62, 47, 78, 88, 49, 30, 95, 80, 65, 72, 67, 70, 65, 60, 68, 65, 55, 59. Find the PR of 65.',
           [f'Below 65: {L(sorted(x for x in t20 if x < 65))} ⇒ B = {Bt}',
            f'Three 65s ⇒ E = {Et}',
            f'PR = ({Bt} + {g(Et / 2)})/20 × 100'],
           g(near((Bt + Et / 2) / len(t20) * 100, 52.5))),
        note='Without ties it gives the same answer as 100 − (100R − 50)/N.'))
    sc8, fq8 = [10, 12, 15, 18, 20, 22, 25, 28], [5, 3, 4, 2, 6, 7, 3, 2]
    N8 = sum(fq8)
    prf = {s: (sum(f for x, f in zip(sc8, fq8) if x < s) + fq8[sc8.index(s)] / 2) / N8 * 100 for s in (20, 22, 25)}
    bf = {s: sum(f for x, f in zip(sc8, fq8) if x < s) for s in (20, 22, 25)}
    C.append(card('c10-prfreq', T8,
        'Percentile rank from a frequency table of scores: how?',
        f'Add the frequencies below the score (B), take its own frequency (E): PR = {fr("B + ½E", "N")} × 100, N = ∑f.',
        ex('Scores 10, 12, 15, 18, 20, 22, 25, 28 obtained by 5, 3, 4, 2, 6, 7, 3, 2 students. Find the PRs of 20, 22 and 25.',
           [f'N = {N8}',
            f'20: B = {bf[20]}, E = 6 ⇒ {g(bf[20] + 3)}/32 × 100 = {g(near(prf[20], 53.1, 0.05), 1)}',
            f'22: B = {bf[22]}, E = 7 ⇒ {g(bf[22] + 3.5)}/32 × 100 = {g(near(prf[22], 73.4, 0.05), 1)}',
            f'25: B = {bf[25]}, E = 3 ⇒ {g(bf[25] + 1.5)}/32 × 100 = {g(near(prf[25], 89.1, 0.05), 1)}'],
           f'{g(prf[20], 1)}, {g(prf[22], 1)}, {g(prf[25], 1)}')))
    f16 = [4, 5, 10, 7, 6, 3, 8, 5, 7, 4]; N16 = sum(f16)
    cf16 = [sum(f16[:i + 1]) for i in range(len(f16))]
    l16, x16 = 62.5, 66 - 62.5
    pr16 = 100 / N16 * (cf16[2] + x16 / 5 * f16[3])
    C.append(card('c10-prgroup', T8,
        'Percentile rank of a score in grouped data = ?',
        f'PR = {fr("100", "N")} (cf + {fr("x", "h")} × f), &nbsp;x = score − <i>l</i><br><i>l</i> = lower boundary of the class holding the score, cf = cf of the class before it, f = its frequency, h = class size.',
        ex('Classes 48–52, 53–57, …, 93–97 with f = 4, 5, 10, 7, 6, 3, 8, 5, 7, 4 (N = 59). Find the PR of the score 66. (Book Ex 16)',
           [f'cf: {L(cf16)}',
            f'66 lies in 63–67: l = {g(l16)}, h = 5, cf = {cf16[2]}, f = {f16[3]}, x = 66 − 62.5 = {g(x16)}',
            f'PR = (100/59)({cf16[2]} + ({g(x16)}/5) × {f16[3]}) = (100/59)({g(cf16[2] + x16 / 5 * f16[3])})'],
           f'{g(near(pr16, 40.51), 2)} (the book rounds to 40.50)'),
        trap='Make the classes continuous first: l = 62.5, not 63.'))
    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" and cheat-sheet "Traps" boxes ----------------
    trap, work = h.trap, h.work
    mk = [20, 28, 40, 12, 30, 15, 50]; ms_ = sorted(mk)
    wq1, wq3 = mk[1], mk[5]; rq1, rq3 = quart(mk, 1), quart(mk, 3)
    C.append(trap('t10-sort', T2,
        work('Marks of 7 students: 20, 28, 40, 12, 30, 15, 50. Find the quartile deviation.',
             ['n = 7: Q<sub>1</sub> = (8/4)th = 2nd value, Q<sub>3</sub> = (24/4)th = 6th value', f'Q<sub>1</sub> = {wq1}, Q<sub>3</sub> = {wq3}',
              f'QD = ({wq1} − {wq3})/2 = {g(abs(wq1 - wq3) / 2)}']),
        'The data were not arranged in ascending order before counting positions.',
        f'Sorted: {L(ms_)} ⇒ Q<sub>1</sub> = {g(near(rq1, 15))}, Q<sub>3</sub> = {g(near(rq3, 40))}<br>QD = ({g(rq3)} − {g(rq1)})/2 = <b>{g(near((rq3 - rq1) / 2, 12.5))}</b>'))
    wa, wb = d8[8 // 4 - 1], d8[3 * 8 // 4 - 1]
    C.append(trap('t10-n4', T2,
        work('Find the QD of 10, 12, 15, 18, 20, 24, 30, 35 (ungrouped).',
             ['Q<sub>1</sub> = (n/4)th = (8/4)th = 2nd value = ' + g(wa), 'Q<sub>3</sub> = (3n/4)th = 6th value = ' + g(wb),
              f'QD = ({g(wb)} − {g(wa)})/2 = {g((wb - wa) / 2)}']),
        'For ungrouped data use (n + 1)/4 and 3(n + 1)/4; n/4 is for continuous classes.',
        f'Positions 9/4 = 2.25 and 27/4 = 6.75 ⇒ Q<sub>1</sub> = {g(a1)}, Q<sub>3</sub> = {g(a3)}<br>QD = ({g(a3)} − {g(a1)})/2 = <b>{g(near((a3 - a1) / 2, 7.875, 0.0006))}</b>'))
    wq = 45 + (15 - 9) / 7 * 5
    C.append(trap('t10-boundary', T2,
        work('Classes 30–34, 35–39, …, 80–84 with f = 1, 2, 6, 7, 9, 11, 8, 7, 5, 3, 1 (N = 60). Find Q<sub>1</sub>. (Book Ex 4)',
             ['n/4 = 15 ⇒ Q<sub>1</sub> class 45–49, cf = 9, f = 7, h = 5', f'Q<sub>1</sub> = 45 + {fr("15 − 9", "7")} × 5 = {g(wq, 2)}']),
        'l must be the class boundary: the classes 40–44 and 45–49 meet at 44.5, not 45.',
        f'Q<sub>1</sub> = 44.5 + {fr("15 − 9", "7")} × 5 = <b>{g(near(gq1, 48.79), 2)}</b>'))
    d7 = [4, 3, 2, 5, 7, 6, 8]; m7 = mean(d7)
    C.append(trap('t10-abs', T3,
        work('Find the mean deviation about the mean of 4, 3, 2, 5, 7, 6, 8.',
             [f'x̄ = {sum(d7)}/7 = {g(m7)}', f'x − x̄ = {L(x - m7 for x in d7)}', f'Sum = {g(sum(x - m7 for x in d7))} ⇒ MD = 0/7 = 0']),
        'MD uses the absolute deviations |x − x̄|. The plain deviations about the mean always add to 0.',
        f'|x − 5| = {L(abs(x - m7) for x in d7)} (sum {g(sum(abs(x - m7) for x in d7))})<br>MD = {g(sum(abs(x - m7) for x in d7))}/7 = <b>{g(near(md(d7, m7), 1.71), 2)}</b>'))
    C.append(trap('t10-scale', T6,
        work('The variance of 15 observations is 18. Each observation is multiplied by 3. Find the new variance. (Book MCQ Q2)',
             ['Each value × 3 ⇒ the spread × 3', f'New variance = 3 × 18 = {3 * 18}']),
        'Multiplying by k multiplies the SD by |k| but the variance by k<sup>2</sup>.',
        f'New variance = 3<sup>2</sup> × 18 = <b>{near(3 ** 2 * 18, 162)}</b> (c)'))
    wm_, ws_ = fsd(cx, cum)
    C.append(trap('t10-cum', T5,
        work('Marks 0–10, 10–20, …, 70–80; cumulative numbers of students 12, 30, 65, 107, 157, 202, 222, 230. Find the SD. (Practice Q16)',
             [f'f = 12, 30, 65, 107, 157, 202, 222, 230 ⇒ N = {sum(cum)}', f'x̄ = ∑fx/N = {g(wm_, 2)}', f'σ = √<span class="sq">∑f(x − x̄)<sup>2</sup>/N</span> = {g(ws_, 2)}']),
        'These are cumulative ("less than") numbers. Convert to class frequencies first: 12, 30 − 12, 65 − 30, …; N is 230, the last cf.',
        f'f = {L(cf_)} (N = {Nc}) ⇒ σ = <b>{g(near(sc, 17.26), 2)}</b>'))
    Rb = sorted(s5).index(25) + 1; wpr = 100 - (100 * Rb - 50) / len(s5)
    C.append(trap('t10-pr', T8,
        work('Scores of 10 students: 14, 28, 22, 18, 20, 25, 32, 30, 26, 21. Find the PR of the score 25. (Book MCQ Q5)',
             [f'Ascending: {L(sorted(s5))}', f'25 is the {Rb}th value ⇒ R = {Rb}', f'PR = 100 − (100 × {Rb} − 50)/10 = {g(wpr)}']),
        'In PR = 100 − (100R − 50)/N, R is the rank counted from the TOP (highest score = 1).',
        f'From the top 25 is 5th ⇒ PR = 100 − (500 − 50)/10 = <b>{g(near(pr5, 55))}</b> (b)'))
    return C
