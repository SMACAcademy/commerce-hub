"""Ch 8 Use of Statistical Tools (project support): a short revision deck of the project steps and the choice of tools.
Every figure of the worked fuel survey (means, median, mode, r, pie angles, group means, price index) is COMPUTED here from the
30-household master table printed in the verified Notes (Economics/src/frag/ch08_detail.html) and tied to the printed figures
with h.near(...); the steps, MCQ and Assertion–Reason answers are tied to the Notes with h.cite(...)."""
import math
from decimal import Decimal, ROUND_HALF_UP

CH = 8
TITLE = 'Use of Statistical Tools'
UNIT = '3'
TOPICS = [
    ('Steps of a project', '8-2-the-steps-of-a-statistical-project'),
    ('Target group and data', 'step-2-target-group-and-sample'),
    ('Choosing the tool', '8-4-suggested-project-topics-and-how-they-use-th'),
    ('The worked fuel survey', '8-3-a-complete-worked-mini-project-fuel-spending'),
    ('Conclusions and bibliography', 'step-6-conclusions-and-suggestions'),
]

GAPS = {
    'c08-steps': '<b>Target group</b>',
    'c08-pie': '× 360°',
    'c08-loss': '<b>mid-value</b>',
    'c08-pilot': '<b>does not replace</b>',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'

# the master table of the Notes: (income ₹ '000, vehicles, cooking fuel, fuel spending ₹)
HH = [(69, '2W + Car', 'Induction', 3500), (59, 'Car', 'LPG', 3300), (62, 'Car', 'LPG', 3100), (47, '2W + Car', 'LPG', 2650),
      (56, '2W', 'PNG', 2350), (31, '2W', 'LPG', 1500), (19, '—', 'LPG', 700), (45, '2W', 'PNG', 2200), (36, '2W', 'LPG', 1700),
      (51, '2W + Car', 'PNG', 2450), (53, '2W', 'LPG', 1900), (48, '2W + Car', 'LPG', 2600), (70, '2W + Car', 'LPG', 3150),
      (43, '2W', 'Induction', 1700), (32, '2W', 'LPG', 1900), (48, '2W + Car', 'LPG', 2900), (19, '—', 'LPG', 1050),
      (49, '2W + Car', 'PNG', 2600), (57, '2W', 'LPG', 2100), (39, '2W', 'LPG', 1250), (32, '2W', 'LPG', 1850), (26, '2W', 'LPG', 1400),
      (46, '2W', 'LPG', 2000), (55, '2W', 'LPG', 2100), (17, '—', 'LPG', 1150), (12, '—', 'Induction', 1050), (44, 'Car', 'LPG', 2400),
      (34, '2W', 'LPG', 1750), (51, '2W', 'LPG', 2100), (70, '2W + Car', 'PNG', 2600)]


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def hu(x, d=2):
    return float(Decimal(repr(x)).quantize(Decimal(1).scaleb(-d), ROUND_HALF_UP))


def cards(h):
    card, ex, trap, work, fr, near, num = h.card, h.ex, h.trap, h.work, h.fr, h.near, h.num
    N = 'ch08_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    w = lambda x: num(x, 0)
    def n2(x, d=2):
        v = hu(x, d)
        return num(v, 0 if v == int(v) else d)
    C = []

    n = len(HH); xs = [a for a, _, _, _ in HH]; ys = [d for _, _, _, d in HH]
    near(n, 30); near(sum(xs), 1320); near(sum(ys), 63000)
    raw_mean = near(sum(ys) / n, 2100)
    o = sorted(ys); raw_med = near((o[14] + o[15]) / 2, 2100)
    top = max(ys.count(v) for v in set(ys)); modes = sorted(v for v in set(ys) if ys.count(v) == top)
    assert modes == [2100, 2600] and top == 3

    # grouped: classes 500–1,000 … 3,500–4,000
    lows = [500 + 500 * i for i in range(7)]
    f = [sum(1 for y in ys if L <= y < L + 500) for L in lows]
    assert f == [1, 5, 7, 8, 5, 3, 1], f
    mids = [L + 250 for L in lows]
    sfd = sum(fi * (m - 2250) // 500 for fi, m in zip(f, mids)); near(sfd, -6)
    g_mean = near(2250 + sfd / n * 500, 2150); near(sum(fi * m for fi, m in zip(f, mids)), 64500)
    cf = [sum(f[:i + 1]) for i in range(7)]
    k = next(i for i, c in enumerate(cf) if c >= n / 2)
    g_med = near(lows[k] + (n / 2 - cf[k - 1]) / f[k] * 500, 2125)
    j = f.index(max(f)); f0, f1, f2 = f[j - 1], f[j], f[j + 1]
    g_mode = near(lows[j] + (f1 - f0) / (2 * f1 - f0 - f2) * 500, 2125)

    # correlation (deviations from 44 and 2,100)
    dx = [a - 44 for a in xs]; dy = [b - 2100 for b in ys]
    sxy = sum(a * b for a, b in zip(dx, dy)); sxx = sum(a * a for a in dx); syy = sum(b * b for b in dy)
    near(sxy, 281850); near(sxx, 7184); near(syy, 14715000)
    r = near(sxy / math.sqrt(sxx * syy), 0.8669, 0.00006)
    share = near(sum(ys) / (sum(xs) * 1000) * 100, 4.8, 0.05)

    # ---------------- Steps ----------------
    cite('Pick The Car, Others Admire Clean Bodies',
         'The first step of a statistical project is (a) collection of data (b) identifying the problem (c) choosing the sample (d) drawing a pie diagram. Ans (b)')
    C.append(card('c08-steps', T[0],
        'List the <b>seven steps</b> of a statistical project, in order.',
        '<ol class="ls"><li><b>Problem</b> and objectives</li><li><b>Target group</b> (population, sample)</li><li><b>Collect</b> data</li>'
        '<li><b>Organise</b> and present</li><li><b>Analyse</b> and interpret</li><li><b>Conclude</b>: predict, suggest, limitations</li><li><b>Bibliography</b></li></ol>' +
        mn('"Pick The Car, Others Admire Clean Bodies"'),
        ex('The first step of a statistical project is (a) collection of data (b) identifying the problem (c) choosing the sample (d) drawing a pie diagram.',
           ['You cannot choose whom to ask, or what, until you know the question', 'So the problem comes first'], '(b) identifying the problem'),
        note='The project is 20 marks (Part C); 8 of them are the viva — be ready to say why you used each tool.'))

    cite('A vague topic ("Fuel") gives vague data', 'write 2–4 clear objectives')
    C.append(card('c08-problem', T[0],
        'Step 1: what makes a good <b>problem</b> for a project?',
        ul('A <b>sharp</b> question, not a vague topic', 'Write <b>2–4 clear objectives</b>', 'It decides which questions to ask and whom to ask'),
        ex('Why is "Fuel" a poor project title? Give a better one.',
           ['A vague topic gives vague data', 'A sharp title names what is measured, where, and the link studied'],
           '"Monthly fuel spending of households in a colony and its link with income"'),
        note='Interpretation comes after analysis: "mean ₹2,150" is analysis; "a typical family spends about ₹2,150 a month, about 5% of income" is interpretation.'))

    # ---------------- Target group and data ----------------
    cite('A: The target group should be identified before preparing the questionnaire. R: The questions to be asked depend on who will answer them. Ans (a)',
         'Car buyers → middle- and high-income families', 'soap → all rural and urban consumers')
    C.append(card('c08-target', T[1],
        'What is the <b>target group</b>, and when is it chosen? Give examples.',
        ul('<b>Whose</b> information you need (the population) and how many you ask (the sample)',
           'Chosen <b>before</b> the questionnaire: the questions depend on who answers them',
           'Cars → middle- and high-income families · soap → all rural and urban consumers · drinking water → rural and urban households'),
        ex('A: The target group should be identified before preparing the questionnaire. R: The questions to be asked depend on who will answer them. ' + AR,
           ['A is true', 'R is the reason (no metro-card questions for a rural household)'], '(a)'),
        note='MCQ: a project on demand for cars ⇒ middle- and high-income households.'))

    cite('A student surveys every one of the 240 households of a colony. This is a (a) sample survey (b) census survey (c) pilot survey (d) secondary survey. Ans (b)',
         'lottery method')
    C.append(card('c08-sample', T[1],
        'Census or sample? How was the sample drawn in the worked fuel survey?',
        ul('<b>Census</b>: every unit of the population · <b>sample</b>: a part of it',
           '<b>Simple random sampling</b> (lottery): numbered slips mixed in a box, drawn blind — every unit has an equal chance, which reduces bias'),
        ex('A colony has 240 households; 30 were chosen by lottery. What fraction is the sample, and why not a census?',
           [f'240 ÷ 30 = {w(240 / 30)} ⇒ 1 in {w(240 / 30)} households',
            'Asking all 240 was not possible in two weekends'],
           f'A 1-in-{w(240 / 30)} simple random sample; a census would take too long'),
        note='Surveying every one of the 240 households would be a census survey.'))

    cite('Secondary data are preferred when (a) the data must be very specific (b) time, money and manpower are limited and suitable published data exist',
         'a covering letter with a postal questionnaire')
    C.append(card('c08-collect', T[1],
        'Step 3: <b>primary</b> or <b>secondary</b> data — how is each collected, and when is secondary data preferred?',
        ul('<b>Primary</b>: questionnaire / interview schedule — personal interview, phone, post (with a <b>covering letter</b>), e-mail',
           '<b>Secondary</b>: published sources, when <b>time, money and manpower</b> are short and suitable data exist',
           'Many projects use both'),
        ex('Secondary data are preferred when (a) the data must be very specific (b) time, money and manpower are limited and suitable published data exist (c) no published data exist (d) a pilot survey is needed.',
           ['Secondary data are cheaper and quicker', 'They need suitable published data to exist'], '(b)')))

    cite('A: A pilot survey makes the main survey unnecessary. R: A pilot survey helps to find weaknesses in the questionnaire. Ans (d)',
         'It does not replace the main survey')
    C.append(card('c08-pilot', T[1],
        'What is a <b>pilot survey</b>? What did it change in the worked fuel survey?',
        ul('A trial of the questionnaire on a few people <b>outside</b> the sample',
           'Shows <b>weak questions</b>, the <b>time</b> needed and the <b>cost</b>',
           'It <b>does not replace</b> the main survey',
           'Fuel survey: "monthly petrol spending" → ₹ per fill × fills per month; exact income → income bands'),
        ex('A: A pilot survey makes the main survey unnecessary. R: A pilot survey helps to find weaknesses in the questionnaire. ' + AR,
           ['A is false: the pilot only tests the form', 'R is true'], '(d)')))

    # ---------------- Choosing the tool ----------------
    tp = near(40 * math.sqrt(0.90 - 0.01), 37.74)
    cite('Which diagram suits "share of households using LPG, PNG and induction"? (a) histogram (b) ogive (c) pie diagram (d) line graph. Ans (c)',
         'the book prints SD = ₹35.60')
    C.append(card('c08-tools', T[2],
        'Which statistical <b>tool</b> fits each job in a project?',
        '<table class="cmp"><tr><th>Job</th><th>Tool</th></tr>'
        '<tr><td>Parts of a whole</td><td>Pie diagram</td></tr>'
        '<tr><td>Compare groups</td><td>Simple / multiple bar</td></tr>'
        '<tr><td>Spread of a continuous variable</td><td>Frequency table → histogram, ogive</td></tr>'
        '<tr><td>Change over time</td><td>Line graph</td></tr>'
        '<tr><td>Typical value</td><td>Mean · median (skewed) · mode</td></tr>'
        '<tr><td>Two variables together</td><td>Scatter → Pearson r / Spearman</td></tr>'
        '<tr><td>Price change</td><td>Index number</td></tr></table>',
        ex('Which diagram suits "share of households using LPG, PNG and induction"? (a) histogram (b) ogive (c) pie diagram (d) line graph.',
           ['Cooking fuel is an attribute', 'The three parts make up the whole sample'], '(c) pie diagram'),
        note=f'Book slip (toothpaste sample): SD = 40 × √(0.90 − 0.01) = ₹{n2(tp)}, not ₹35.60 (SD is not in the syllabus).'))

    cook = {c: sum(1 for _, _, k_, _ in HH if k_ == c) for c in ('LPG', 'PNG', 'Induction')}
    ang = {c: v / n * 360 for c, v in cook.items()}
    near(ang['LPG'], 264); near(ang['PNG'], 60); near(ang['Induction'], 36)
    riya = near(14 / 40 * 360, 126)
    C.append(card('c08-pie', T[2],
        'How is the <b>angle</b> of each sector of a pie diagram found?',
        f'Angle = {fr("value", "total")} × 360°',
        ex('Main cooking fuel of the 30 surveyed households: LPG ' + str(cook['LPG']) + ', PNG ' + str(cook['PNG']) + ', induction ' + str(cook['Induction']) + '. Find the angles.',
           [f'LPG: {fr(cook["LPG"], 30)} × 360° = {w(ang["LPG"])}°',
            f'PNG: {fr(cook["PNG"], 30)} × 360° = {w(ang["PNG"])}°; induction: {fr(cook["Induction"], 30)} × 360° = {w(ang["Induction"])}°',
            f'Check: {w(ang["LPG"])} + {w(ang["PNG"])} + {w(ang["Induction"])} = {w(sum(ang.values()))}°'],
           f'{w(ang["LPG"])}°, {w(ang["PNG"])}°, {w(ang["Induction"])}°'),
        fig=h.fig(N, 1, 'Fig 8.2'),
        note=f'Riya\'s milk survey: 14 of 40 families ⇒ 14/40 × 360° = {w(riya)}°.'))

    cite('Effect of price change on a substitute good', 'positive correlation between price of one and quantity of the other',
         'Effect of price change on a complementary good', 'negative correlation')
    C.append(card('c08-topics', T[2],
        'CBSE project topics: which tools and which sign of r would you expect?',
        ul('<b>Equilibrium prices</b> in a local market: price and arrivals over weeks — line graphs, <b>negative</b> r',
           '<b>Substitute</b> good (tea and coffee): <b>positive</b> r between price of one and quantity of the other',
           '<b>Complementary</b> good (petrol and two-wheelers): <b>negative</b> r',
           '<b>Bumper production</b>: output vs price, multiple bar, compare with MSP',
           '<b>Solar vs conventional</b> energy: mean saving, payback period, bar diagram'),
        ex('Karthik studies cheap tomato sales in a bumper year. Name two statistical tools he should use.',
           ['Prices and arrivals over time ⇒ a time-series line graph', 'Their relation ⇒ correlation (expected negative)'],
           'A line graph of arrivals and prices, and r between arrivals and price (also mean price, bumper vs normal year)'),
        note='Other CBSE topics: PPC and government policy, opportunity cost, invisible hand, a newspaper article checked with data.'))

    # ---------------- The worked fuel survey ----------------
    C.append(card('c08-averages', T[3],
        'Fuel survey, 30 households in classes ₹500–1,000 … 3,500–4,000 with f = ' + ', '.join(map(str, f)) + '. Mean, median and mode?',
        ul(f'<b>Mean</b> = 2,250 + ({num(sfd, 0)}/30) × 500 = ₹{w(g_mean)}',
           f'<b>Median</b> = 2,000 + {fr(f"15 − {cf[k - 1]}", f[k])} × 500 = ₹{w(g_med)}',
           f'<b>Mode</b> = 2,000 + {fr(f"{f1} − {f0}", f"2 × {f1} − {f0} − {f2}")} × 500 = ₹{w(g_mode)}',
           'Mean &gt; median = mode: a few car owners pull the mean up (slight positive skew)'),
        ex('Interpret the three averages for a household.',
           [f'Mean ₹{w(g_mean)}: if spending were shared equally', f'Median ₹{w(g_med)}: half spend this or less'],
           f'A typical household spends about ₹2,100–2,150 a month on fuel; the median is the safer "typical" figure'),
        fig=h.fig(N, 0, 'Fig 8.1'),
        note='Steps: A = 2,250, c = 500, Σfd = −6; median class 2,000–2,500 (cf 13, f 8); modal class the same (f<sub>0</sub> 7, f<sub>1</sub> 8, f<sub>2</sub> 5).'))

    C.append(card('c08-loss', T[3],
        'Why is the grouped mean of the fuel survey ₹2,150 when the raw mean is ₹2,100?',
        '<div class="lt">Grouping treats every value as its class <b>mid-value</b>, so some detail is lost — the <b>loss of information</b> in a frequency distribution (Ch 3).</div>',
        ex('From the master table (30 households, Σy = ₹63,000): find the raw mean and median, and say why the data were grouped.',
           [f'Mean = 63,000 ÷ 30 = ₹{w(raw_mean)}', f'15th and 16th values are both {w(o[14])} ⇒ median ₹{w(raw_med)}',
            f'2,100 and 2,600 each occur {top} times ⇒ bimodal'],
           f'Raw mean ₹{w(raw_mean)} = median; no single mode, one reason to group the data'),
        note='Exclusive classes: a spend of exactly ₹2,000 goes in 2,000–2,500.'))

    cs = [(20, 2), (30, 3), (40, 5), (50, 6), (60, 9)]
    cx_ = [a - 40 for a, _ in cs]; cy_ = [b - 5 for _, b in cs]
    cxy = sum(a * b for a, b in zip(cx_, cy_)); cxx = sum(a * a for a in cx_); cyy = sum(b * b for b in cy_)
    near(cxy, 170); near(cxx, 1000); near(cyy, 30)
    rc = near(cxy / math.sqrt(cxx * cyy), 0.98)
    cite('A: A high positive correlation between income and fuel spending proves that income causes fuel use. R: Correlation measures the degree of relationship between two variables. Ans (d)')
    C.append(card('c08-r', T[3],
        'Fuel survey: r between income and fuel spending, and what it does (and does not) show.',
        f'r = {fr("Σdx·dy", "√(Σdx<sup>2</sup> × Σdy<sup>2</sup>)")} = {fr(w(sxy), "√(7,184 × 1,47,15,000)")} = +{n2(r)}' +
        ul('<b>High positive</b>: richer households spend more on fuel',
           '<b>Not causation</b>: richer families own more and bigger vehicles, and vehicles burn fuel',
           f'Fuel ≈ {n2(share, 1)}% of income (63,000 ÷ 13,20,000)'),
        ex('Income and saving (₹ \'000) of 5 families: ' + ', '.join(f'({a}, {b})' for a, b in cs) + '. Find r and interpret it.',
           ['x̄ = 40, ȳ = 5; dx = ' + ', '.join(num(a, 0) for a in cx_) + '; dy = ' + ', '.join(num(b, 0) for b in cy_),
            f'Σdx·dy = {cxy}, Σdx<sup>2</sup> = {w(cxx)}, Σdy<sup>2</sup> = {cyy}',
            f'r = {fr(cxy, f"√({w(cxx)} × {cyy})")} = {fr(cxy, n2(math.sqrt(cxx * cyy)))} = {n2(rc)}'],
           f'r = {n2(rc)}: very high positive — richer families save more'),
        fig=h.fig(N, 3, 'Fig 8.4'),
        note='Draw the scatter diagram first: it rises from left to right, so a positive r is expected.'))

    p0, p1 = [100.00, 92.00, 850], [102.00, 93.00, 900]
    near(sum(p0), 1042); near(sum(p1), 1095)
    pi = near(sum(p1) / sum(p0) * 100, 105.09)
    cite('To compare changes in fuel prices between two months, the right tool is (a) a pie diagram (b) an index number', 'Ans (b)')
    C.append(card('c08-index', T[3],
        'Fuel survey extension: build a <b>fuel price index</b>. What weakness should you mention in the viva?',
        f'P<sub>01</sub> = {fr("Σp<sub>1</sub>", "Σp<sub>0</sub>")} × 100 (simple aggregative)' +
        ul('<b>Weakness</b>: the LPG cylinder (₹850) dominates because the prices are for different units',
           'A <b>weighted</b> index would be better'),
        ex('Petrol ₹100.00 → 102.00 per litre, diesel ₹92.00 → 93.00 per litre, LPG cylinder ₹850 → 900. Find the index.',
           [f'Σp<sub>0</sub> = {num(sum(p0), 0)}, Σp<sub>1</sub> = {num(sum(p1), 0)}',
            f'P<sub>01</sub> = {fr(num(sum(p1), 0), num(sum(p0), 0))} × 100 = {n2(pi)}'],
           f'{n2(pi)}: fuel prices rose about {n2(pi - 100)}%')))

    grp = {}
    for _, v, _, y in HH:
        key = {'—': 'none', '2W': 'two-wheeler', 'Car': 'car only', '2W + Car': 'both'}[v]
        grp.setdefault(key, []).append(y)
    gm = {k_: sum(v) / len(v) for k_, v in grp.items()}
    near(gm['none'], 987.50); near(gm['two-wheeler'], 1853.33); near(gm['car only'], 2933.33); near(gm['both'], 2806.25)
    near(len(grp['two-wheeler']), 15); near(len(grp['none']), 4)
    # ---------------- Conclusions and bibliography ----------------
    cite('small sample of 30', 'non-sampling error', 'one month only', 'electricity used for induction cooking not counted')
    C.append(card('c08-conclude', T[4],
        'Step 6: what goes into the <b>conclusion</b> of a project?',
        ul('<b>Findings</b> in plain words (typical value, spread, relationship)', '<b>Predictions</b> where possible',
           '<b>Suggestions</b> for families, firms or government', '<b>Limitations</b> — always write them'),
        ex('Fuel survey group means: no vehicle ₹' + n2(gm['none']) + ' (4 households), two-wheeler ₹' + n2(gm['two-wheeler']) +
           ' (15), car only ₹' + n2(gm['car only']) + ' (3), both ₹' + n2(gm['both']) + ' (8). State a conclusion and two limitations.',
           [f'Car owners spend about {w(gm["car only"] / gm["none"])} times as much as families with no vehicle',
            'Limitations: small sample of 30; self-reported spending (recall errors, a non-sampling error); one month only'],
           'Vehicle ownership is the main driver of fuel spending; suggest car-pooling and public transport'),
        fig=h.fig(N, 2, 'Fig 8.3'),
        note='Other suggestions in the Notes: tyre-pressure checks, pressure cookers and lids, a wider PNG drive.'))

    cite('The section that lists the newspapers, reports and websites used is the (a) conclusion (b) questionnaire (c) bibliography (d) observation. Ans (c)',
         'copying without citing is plagiarism', 'alphabetical order')
    C.append(card('c08-biblio', T[4],
        'Step 7: what is a <b>bibliography</b>, and how is it written?',
        ul('A list of <b>every secondary source</b> used: books, newspapers, magazines, websites, government reports',
           'Each with <b>author/agency, title, year</b> and page or link (date accessed)', 'In <b>alphabetical</b> order',
           'Copying without citing is <b>plagiarism</b>'),
        ex('The section that lists the newspapers, reports and websites used is the (a) conclusion (b) questionnaire (c) bibliography (d) observation.',
           ['Sources are listed at the end of the project', 'That list is the bibliography'], '(c) bibliography')))

    # ---------------- 🪤 trap cards ----------------
    C.append(trap('t08-target', T[1],
        work('Karthik studies "Why do farmers in my village sell tomatoes cheaply in a bumper year?"', ['Target group: 10 friends in my school', 'Collect their answers by questionnaire']),
        'School friends do not grow or sell tomatoes: the data would be irrelevant and biased.',
        'Target group: a <b>random sample of tomato farmers</b> and mandi traders; primary data by interview, secondary from mandi arrival and price records (Agmarknet).'))
    C.append(trap('t08-pilot', T[1],
        work('A student tries her questionnaire on 4 households and gets useful answers.', ['The pilot survey worked', 'So the main survey is not needed']),
        'A pilot survey only tests the questionnaire (weak questions, time, cost); it does not replace the main survey.',
        'Fix the weak questions, then run the <b>main survey</b> on the full sample (30 households chosen by lottery).'))
    C.append(trap('t08-cause', T[3],
        work(f'Fuel survey: r between income and fuel spending = +{n2(r)}.', ['High positive correlation', 'So a higher income causes more fuel use']),
        'Correlation is not causation: income does not burn petrol.',
        f'r = +{n2(r)} shows a <b>high positive relationship</b>; richer families own more and bigger <b>vehicles</b>, and vehicles burn fuel.'))
    return C
