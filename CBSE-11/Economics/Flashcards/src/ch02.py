"""Ch 2 Collection of Data (Statistics for Economics): revision cards. Mostly theory, so every fact is tied to the verified Notes
(Economics/src/frag/ch02_detail.html) with h.cite(...). Every number is computed here and tied with h.near to what the Notes print:
the random-number-table samples (read pair by pair with the skip rules), nCr counts, sampling errors (incl. the average error over
every possible sample of size 2 and 4), the farm and weaver samples, the masons' sampling error and the Census growth figures.
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and numericals; trap cards come from the Notes' Trap boxes."""
from itertools import combinations
from math import comb

CH = 2
TITLE = 'Collection of Data'
UNIT = '2'
TOPICS = [
    ('Data, variables and observations', '2-1-data-variables-and-observations'),
    ('Primary and secondary data', '2-2-sources-of-data-primary-and-secondary'),
    ('Questionnaire and schedule', 'rules-for-drafting-a-good-questionnaire'),
    ('Modes of collection and pilot survey', '2-4-modes-of-data-collection'),
    ('Census and sample', '2-6-census-and-sample-surveys'),
    ('Random and non-random sampling', '2-7-random-and-non-random-sampling'),
    ('Sampling and non-sampling errors', '2-8-sampling-and-non-sampling-errors'),
    ('Census of India and NSS', '2-9-important-secondary-sources-census-of-india'),
]

GAPS = {
    'c02-rsa': '<b>Adequate</b>',
    'c02-qs': '<b>enumerator</b>',
    'c02-pilot': '<b>small group</b>',
    'c02-random': '<b>equal chance</b>',
    'c02-serr': '<b>parameter − sample estimate</b>',
    'c02-nserr': '<b>N</b>on-response',
    'c02-nss': '<b>National Statistics Office (NSO)</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cmp(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def draw(digits, hi, k):
    """read a random-number table two digits at a time: accept 01..hi, skip 00, numbers above hi and repeats; stop at k units.
    Returns (marks for every pair read, the sample in order of drawing)."""
    s = ''.join(digits.split())
    marks, got = [], []
    for i in range(0, len(s) - 1, 2):
        x = int(s[i:i + 2])
        if 1 <= x <= hi and x not in got:
            got.append(x); marks.append(f'{x:02d} ✓')
        else:
            marks.append(f'{x:02d} ✗' + (' (repeat)' if x in got else ''))
        if len(got) == k:
            break
    assert len(got) == k
    return marks, got


def cards(h):
    card, ex, trap, work, near, num, g = h.card, h.ex, h.trap, h.work, h.near, h.num, h.g
    N = 'ch02_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []
    mean = lambda xs: sum(xs) / len(xs)

    # ---------------- Data, variables, observations ----------------
    cite('A characteristic whose value changes from item to item or time to time', 'written X, Y or Z', 'Each single value of a variable',
         'The set of observations', 'provide evidence for reaching a sound and clear solution to a problem',
         'collected 4,200 litres on Monday, 4,650 on Tuesday and 3,900 on Wednesday', '272 million tonnes in 2016-17', '357.73 million tonnes',
         'Define a variable and an observation. A characteristic whose value changes; each value of the variable.')
    C.append(card('c02-var', T[0],
        'Define <b>variable</b>, <b>observation</b> and <b>data</b>. Why do we collect data?',
        ul('<b>Variable</b>: a characteristic whose value changes from item to item or time to time (written X, Y, Z)',
           '<b>Observation</b>: each single value of a variable', '<b>Data</b>: the set of observations from which we get information about a problem',
           '<b>Purpose</b>: evidence for a sound, clear solution to a problem'),
        ex('A milk co-operative in Anand collected 4,200 litres on Monday, 4,650 on Tuesday and 3,900 on Wednesday. Name the variable and one observation.',
           ['Milk collected changes from day to day → a variable (Y; the day is X)', 'Each day\'s figure is one value of it'],
           'Variable = milk collected; 4,200 litres is one observation'),
        note='Food-grain output: 272 million tonnes (2016-17, the book) → a record 357.73 million tonnes (2024-25).'))

    # ---------------- Primary and secondary ----------------
    cite('Data collected by the investigator for the first time', 'first-hand information', 'Data already collected and processed',
         'Data collected by an investigator for the first time are (a) secondary (b) primary', 'Ans (b)')
    C.append(card('c02-sources', T[1],
        'Define <b>primary</b> and <b>secondary</b> data. Name four sources of secondary data.',
        ul('<b>Primary</b>: collected by the investigator <b>for the first time</b>, through his or her own enquiry (first-hand)',
           '<b>Secondary</b>: already collected and processed by <b>another agency</b>, used second-hand',
           '<b>Sources</b>: Census, NSO reports, RBI bulletins, Economic Survey, newspapers, books, websites'),
        ex('Data collected by an investigator for the first time are (a) secondary (b) primary (c) published (d) qualitative.',
           ['"First time", "own enquiry" = first-hand', 'First-hand data are primary'],
           '(b) primary')))

    cite('Original — "raw material"', 'Not original — "finished goods" for the user', 'Costly, slow, needs a team', 'Cheap and quick',
         'Exactly fits the purpose', 'May not fit; must be adjusted', 'Data taken from the RBI Bulletin for your project are', 'Ans (b)')
    C.append(card('c02-prisec', T[1],
        'Distinguish <b>primary</b> and <b>secondary</b> data.',
        cmp(['Basis', 'Primary', 'Secondary'],
            [['Originality', 'Original ("raw material")', 'Not original ("finished goods")'],
             ['Cost, time', '<b>High</b>, needs a team', '<b>Low</b>, saves both'],
             ['Suitability', 'Exactly fits', 'May need adjusting'],
             ['Precautions', 'No special care', 'Check R–S–A'],
             ['Example', 'Class survey of tea-garden wages', 'Labour Bureau wage report']]),
        ex('Data taken from the RBI Bulletin for your project are (a) primary (b) secondary (c) census (d) sample.',
           ['The RBI collected them first', 'You use them second-hand'],
           '(b) secondary'),
        note='3–4 marks: draw it as a table with a Basis column.'))

    cite('RSA — Reliable, Suitable, Adequate', 'primary for the agency that collects them first and secondary for everyone who uses them later',
         'A: Data are always primary. R: Data are primary for the agency that collects them first and secondary for later users. Ans (d)')
    C.append(card('c02-rsa', T[1],
        'What <b>precautions</b> must you take before using secondary data?',
        ul('<b>Reliable</b>: can I trust the source (who collected it, how)?', '<b>Suitable</b>: same definitions, units, area and period as my purpose?',
           '<b>Adequate</b>: enough coverage of items, area and years?') + mn('"RSA — Reliable, Suitable, Adequate"'),
        ex('A: Data are always primary. R: Data are primary for the agency that collects them first and secondary for later users. ' + AR,
           ['A is false: the same data can be secondary for someone else', 'R is true'],
           '(d)'),
        trap='The same data are primary for the collector and secondary for every later user.'))

    # ---------------- Questionnaire ----------------
    cite('The respondent himself (self-administered)', 'The enumerator (trained investigator)', 'Works with illiterate respondents too',
         'Questionnaire or schedule for illiterate respondents? Schedule (filled by the enumerator).')
    C.append(card('c02-qs', T[2],
        'Distinguish a <b>questionnaire</b> and an <b>interview schedule</b>.',
        cmp(['Basis', 'Questionnaire', 'Schedule'],
            [['Filled by', 'The respondent', 'The <b>enumerator</b>'],
             ['Literacy', 'Respondent must read and write', 'Works with illiterates'],
             ['Cost, response', 'Cheap; many forms incomplete', 'Costly; higher, more accurate']]),
        ex('Self-test: Questionnaire or schedule for illiterate respondents?',
           ['An illiterate respondent cannot fill a form', 'The enumerator asks and writes the answers'],
           'Schedule (filled by the enumerator)'),
        note='A survey = gathering information from individuals; its instrument is a questionnaire or a schedule.'))

    rules = ['<b>Short</b>: as few questions as possible', '<b>Easy</b> words, no jargon', '<b>General → specific</b> order',
             '<b>Precise</b>: one thing at a time', '<b>Not ambiguous</b> ("often", "a lot" ✗)', '<b>No double negatives</b> ("Don\'t you…")',
             '<b>Not leading</b> ("tasty", "high-quality" ✗)', 'Do not offer <b>only some alternatives</b>']
    cite('Comfortable order, from general to specific', 'No double negatives', 'Not leading', 'Do not suggest only some alternatives',
         '"Don\'t you agree that mobile phones harm students?" breaks the rule against', '(b) double negatives/leading questions')
    C.append(card('c02-rules', T[2],
        'State the <b>rules for drafting</b> a good questionnaire.',
        ul(*rules),
        ex('"Don\'t you agree that mobile phones harm students?" breaks the rule against (a) long questions (b) double negatives/leading questions (c) open questions (d) two-way questions.',
           ['"Don\'t you…" pushes towards "yes"', '"harm" hints at the expected answer'],
           '(b) double negatives / leading questions')))

    cite('Do you eat out often?', 'How many times did you eat at a restaurant last month? (0 / 1–2 / 3–5 / more than 5)',
         'How much do you enjoy our tasty new millet biscuit?', 'How would you rate our new millet biscuit? (1 = poor … 5 = excellent)',
         'After Class XII, will you study engineering or medicine?', 'What do you plan to study after Class XII?')
    C.append(card('c02-rewrite', T[2],
        'Spot the rule broken and rewrite: "Do you eat out often?" · "How much do you enjoy our tasty new millet biscuit?" · "After Class XII, will you study engineering or medicine?"',
        ul('<b>Ambiguous</b> → "How many times did you eat at a restaurant last month? (0 / 1–2 / 3–5 / more than 5)"',
           '<b>Leading</b> → "How would you rate our new millet biscuit? (1 = poor … 5 = excellent)"',
           '<b>Suggests alternatives</b> → "What do you plan to study after Class XII?"'),
        ex('Kavin asked his friends how much they spend on snacks; two wrote "a lot". What went wrong with the question, and how should it be asked?',
           ['"a lot" is not a number: the question was ambiguous', 'Give a definite period and definite options'],
           '"How much did you spend on snacks last week? (₹0–50 / 51–100 / 101–200 / above 200)"'),
        note='Exam pattern: name the rule broken, then write the good version with definite options.'))

    cite('Closed-ended (structured) — two-way', 'Closed-ended — multiple choice', 'Open-ended (unstructured)', 'Any other (please specify)',
         'Easy to answer, score and code', 'Difficult to interpret and score')
    C.append(card('c02-kinds', T[2],
        'Compare <b>closed-ended</b> and <b>open-ended</b> questions.',
        cmp(['Kind', 'Example', 'Merit / limit'],
            [['Closed: two-way', 'Own a two-wheeler? Yes / No', '✓ easy to score · ✗ options may restrict'],
             ['Closed: multiple choice', 'Why a used car? (i)…(iv) any other', '✓ easy to code · ✗ true answer may be missing'],
             ['Open-ended', 'Your view on online shopping?', '✓ detailed · ✗ hard to score']]),
        ex('Why should a multiple-choice question end with "Any other (please specify)"?',
           ['Closed options may not cover the true answer', 'The extra option lets the respondent give it'],
           'So that the options do not leave out or shape the true answer')))

    # ---------------- Modes and pilot ----------------
    cite('Highest response rate', 'Most expensive', 'Least expensive', 'keeps respondents anonymous', 'Cannot be used by illiterate people',
         'low response rate', 'Only people with phones can be reached', 'The mode with the highest response rate is', '(c) personal interview (d) online form. Ans (c)')
    C.append(card('c02-modes', T[3],
        'Compare the three <b>modes of data collection</b>.',
        cmp(['Mode', '✓', '✗'],
            [['Personal interview', '<b>Highest response</b>; doubts cleared; reactions seen', '<b>Most costly</b>, slow; interviewer may influence'],
             ['Mailed / online', '<b>Cheapest</b>; remote areas; <b>anonymous</b>', 'Not for illiterates; <b>low</b>, slow response'],
             ['Telephone', 'Cheaper, quicker; doubts cleared', '<b>Needs phones</b>; reactions unseen']]),
        ex('The mode with the highest response rate is (a) mailed questionnaire (b) telephone (c) personal interview (d) online form.',
           ['Face to face, the investigator explains and clears doubts', 'So fewer people refuse or leave answers blank'],
           '(c) personal interview')))

    cite('A survey of 1,500 tea-garden workers in Assam', 'A survey on household debt among 20,000 families', 'A quick survey of 300 shop owners in Jaipur',
         'Personal interview with a schedule', 'Mailed / online questionnaire — wide area, sensitive question', 'Telephone interview — quick and cheap',
         'The mode best for sensitive questions', 'Ans (b)', 'it means ambiguous questions')
    C.append(card('c02-modes-case', T[3],
        'Case drill: how do you <b>choose the mode</b> of a survey?',
        ul('Respondents <b>cannot read</b> → personal interview with a schedule', '<b>Sensitive</b> question, wide area → mailed / online (anonymous)',
           '<b>Quick</b> and cheap, respondents have phones → telephone'),
        ex('Choose the mode: (a) 1,500 tea-garden workers in Assam, many cannot read (b) household debt among 20,000 families across India (c) 300 Jaipur shop owners on a new GST rule, in two days.',
           ['(a) illiterate → enumerator reads the questions', '(b) wide area + embarrassing question → anonymity', '(c) quick, cheap, phones available'],
           '(a) personal interview · (b) mailed / online · (c) telephone'),
        note='Book slip: its mode table says mail "does not allow explanation of unambiguous questions"; it means ambiguous.'))

    cite('A try-out of the questionnaire on a small group before the main survey', 'pre-testing', 'gives a preliminary idea about the survey',
         'shortcomings of questions', 'clarity of instructions', 'performance of enumerators', 'cost and time of the actual survey',
         'Trying out a questionnaire on a small group before the survey is', '(c) pilot survey', 'finds that "fuel" is read as "petrol"')
    C.append(card('c02-pilot', T[3],
        'What is a <b>pilot survey</b>? Why is it needed?',
        '<div class="lt"><b>Pilot survey</b> (pre-testing) = a try-out of the questionnaire on a <b>small group</b> before the main survey.</div>' +
        ul('Gives a <b>preliminary idea</b> about the survey', 'Shows <b>faulty questions</b> (confusing, leading, missing options)',
           'Checks the <b>instructions</b>', 'Tests the <b>enumerators</b>', 'Estimates <b>cost and time</b>'),
        ex('Trying out a questionnaire on a small group before the survey is (a) census (b) sampling (c) pilot survey (d) enumeration.',
           ['A small try-out before the main survey', 'It is also called pre-testing'],
           '(c) pilot survey'),
        note='Lucknow fuel survey: the pilot showed "fuel" was read as "petrol", so it became "cooking fuel (LPG, wood, kerosene …)".'))

    # ---------------- Census and sample ----------------
    farms, surveyed, share = 200, 50, 0.50
    wheat = near(share * surveyed, 25)
    est = near(share * farms, 100)
    weav = near(0.15 * 800, 120)
    cite('The totality of items under study', 'A list of all its units is the sampling frame', 'A survey that covers every element of the population',
         'In a village of 200 farms, 50 farms are surveyed and 50% of them grow only wheat', 'Population = 200 farms', 'sample size = 50 farms',
         '50% of 50 = 25 farms', '50% of 200 = 100 farms', '0.15 × 800 = 120')
    C.append(card('c02-pop', T[4],
        'Define <b>population</b>, <b>sample</b>, <b>sampling frame</b> and <b>census</b>.',
        ul('<b>Population</b> (universe): the totality of items under study', '<b>Sample</b>: the part from which information is actually obtained (representative)',
           '<b>Sampling frame</b>: the list of all units of the population', '<b>Census</b>: a survey covering every element of the population'),
        ex('In a village of 200 farms, 50 farms are surveyed and 50% of them grow only wheat. Find the population, the sample size and the surveyed farms growing only wheat.',
           ['Population = all 200 farms of the village', f'Sample size = {surveyed} farms', f'50% of {surveyed} = {num(wheat, 0)} farms'],
           f'Population 200 farms · sample 50 farms · {num(wheat, 0)} grow only wheat'),
        note=f'Estimate for the village = 50% of 200 = {num(est, 0)} farms (with some sampling error). Pochampally: 15% of 800 weavers = {num(weav, 0)}.'))

    cite('Every unit of the population', 'Only a representative part', 'Intensive enquiry', 'testing destroys the item',
         'A: Most surveys are sample surveys. R: A sample gives reasonably accurate information at lower cost and in less time. Ans (a)')
    C.append(card('c02-cvs', T[4],
        'Distinguish the <b>census</b> and <b>sample</b> methods.',
        cmp(['Basis', 'Census', 'Sample'],
            [['Coverage', 'Every unit', 'Representative part'],
             ['Cost, time', 'High, long', 'Low, quick'],
             ['Detail', 'Less per unit', 'Intensive'],
             ['Errors', 'No sampling error; more non-sampling', 'Sampling error (↓ with size)'],
             ['Use when', 'Small / varied; every unit needed', 'Large / alike; testing destroys']]),
        ex('A: Most surveys are sample surveys. R: A sample gives reasonably accurate information at lower cost and in less time. ' + AR,
           ['A is true', 'R is true and gives the reason'],
           '(a)'),
        note='A blood test is a sample survey we all accept: the doctor does not take all your blood.'))

    # ---------------- Sampling methods ----------------
    cite('every unit of the population has an equal chance of being selected', 'Lottery method', 'identical slips', 'L.H.C. Tippett', 'RAND Corporation',
         'RANDBETWEEN(1, 60)', 'In random sampling (a) the investigator picks typical units (b) every unit has an equal chance of selection', 'Ans (b)',
         'Only if the slips are identical, well mixed and drawn blindly')
    C.append(card('c02-random', T[5],
        'What is <b>random sampling</b>? Name its three methods.',
        '<div class="lt"><b>Random sampling</b>: units are chosen by chance, so every unit has an <b>equal chance</b> of selection; the investigator\'s likes play no part.</div>' +
        ul('<b>Lottery</b>: identical slips, well mixed, drawn blind', '<b>Random-number tables</b> (Tippett, RAND Corporation) for large populations',
           '<b>Computer</b> programmes (e.g. RANDBETWEEN(1, 60))'),
        ex('In random sampling (a) the investigator picks typical units (b) every unit has an equal chance of selection (c) the nearest units are picked (d) quotas are fixed.',
           ['(a) = judgement, (c) = convenience, (d) = quota', 'Random = equal chance'],
           '(b)'),
        trap='A lottery is random only if the slips are identical, well mixed and drawn blindly.',
        fig=h.fig(N, 0, 'Methods of sampling')))

    row1 = '1710 5626 2592 4491 5414 4683 2553 6762 7559 1305'
    marks, smp = draw(row1, 60, 10)
    assert sorted(smp) == [10, 14, 17, 25, 26, 44, 46, 53, 54, 56]
    cite('1710 5626 2592 4491 5414 4683 2553 6762 7559 1305', 'accept 01–60; skip 00 and anything above 60; skip repeats',
         'Sample: households 10, 14, 17, 25, 26, 44, 46, 53, 54, 56')
    C.append(card('c02-rnt', T[5],
        'How do you draw a sample from a <b>random-number table</b>?',
        ul('<b>Number</b> the units (01–60 → read the digits in pairs)', '<b>Accept</b> numbers within the range',
           '<b>Skip</b> 00, numbers above the range and <b>repeats</b>', 'Stop when the sample size is reached'),
        ex(f'60 households in a Coimbatore street are numbered 01–60. Select 10 using the row: {row1}.',
           [' · '.join(marks[:7]), ' · '.join(marks[7:]), f'{len(smp)} accepted'],
           'Households ' + ', '.join(f'{x:02d}' for x in sorted(smp)))))

    n10 = near(comb(10, 3), 120)
    n52 = near(comb(5, 2), 10)
    cite('720 ÷ 6 = 120', 'each of the 120 samples is equally likely', 'Number of samples of size 2 from 5 units = Ans 10')
    C.append(card('c02-ncr', T[5],
        'How many different samples of size r can be drawn from n units?',
        f'Number of samples = <b><sup>n</sup>C<sub>r</sub></b> = {h.fr("n!", "r! (n − r)!")}'
        '<div class="lt" style="margin-top:6px">In random sampling every one of these samples is equally likely.</div>',
        ex('How many different samples of 3 students can be chosen from a class of 10? (book exercise)',
           [f'<sup>10</sup>C<sub>3</sub> = {h.fr("10!", "3! × 7!")}', f'= {h.fr("10 × 9 × 8", "3 × 2 × 1")} = {h.fr("720", "6")} = {n10}'],
           f'{n10} samples'),
        note=f'Check: samples of 2 from 5 units = <sup>5</sup>C<sub>2</sub> = 5 × 4 ÷ 2 = {n52}.'))

    cite('Judgement (purposive)', 'Convenience', 'Quota', 'Choosing 5 "typical" villages of a district', 'Interview 30 men and 30 women shoppers',
         'Interviewing the first 50 people who come out of a metro station is', '(c) convenience sampling')
    C.append(card('c02-nonrandom', T[5],
        'What is <b>non-random sampling</b>? Name its three types with an example.',
        '<div class="lt"><b>Non-random</b>: units do not have an equal chance; the investigator\'s judgement or convenience decides, so <b>bias</b> can enter.</div>' +
        ul('<b>Judgement</b> (purposive): picks "typical" units (5 typical villages of a district)', '<b>Convenience</b>: whoever is easiest to reach (households near your home)',
           '<b>Quota</b>: fixed quotas, units within picked by the investigator (30 men and 30 women shoppers)'),
        ex('Interviewing the first 50 people who come out of a metro station is (a) lottery (b) random-number sampling (c) convenience sampling (d) census.',
           ['Nobody is chosen by chance', 'They are simply the easiest to reach'],
           '(c) convenience sampling')))

    cite('Free from personal bias', 'Personal bias likely', 'sampling error can be estimated', 'error cannot be measured',
         'A: Non-random sampling is free from bias. R: In non-random sampling the investigator\'s judgement decides the selection. Ans (d)')
    C.append(card('c02-rvn', T[5],
        'Distinguish <b>random</b> and <b>non-random</b> sampling.',
        cmp(['Basis', 'Random', 'Non-random'],
            [['Chance', '<b>Equal</b> for every unit', 'Not equal'],
             ['Investigator', 'No role: chance decides', 'Judgement / convenience'],
             ['Bias', 'Free from personal bias', 'Bias likely'],
             ['Error', 'Can be estimated', 'Cannot be measured']]),
        ex('A: Non-random sampling is free from bias. R: In non-random sampling the investigator\'s judgement decides the selection. ' + AR,
           ['A is false: judgement lets bias in', 'R is true (and is why A is false)'],
           '(d)')))

    # ---------------- Errors ----------------
    P = [12, 15, 18, 20, 22, 27]
    mu = near(mean(P), 19)
    xb = near(mean([12, 18]), 15)
    e1 = near(mu - xb, 4)
    W = [700, 750, 800, 850, 900]; S = [700, 750, 850]
    muw, xbw = near(mean(W), 800), near(round(mean(S), 2), 766.67)
    ew = near(round(mean(W) - mean(S), 2), 33.33)
    cite('The difference between the actual value of a population parameter and its estimate from the sample',
         'Sampling error = population parameter (true value) − sample estimate', '114 ÷ 6 = 19', 'Sampling error = 19 − 15 = ₹4 thousand',
         'Daily wages (₹) of 5 masons in Bhopal: 700, 750, 800, 850, 900. A sample of three gives 700, 750, 850.',
         'Population mean = 4,000 ÷ 5 = ₹800; sample mean = 2,300 ÷ 3 = ₹766.67; sampling error = 800 − 766.67 = ₹33.33')
    C.append(card('c02-serr', T[6],
        'Define <b>sampling error</b> and give its formula.',
        '<div class="lt"><b>Sampling error</b> = the difference between the true value of a population parameter and its estimate from the sample.</div>'
        'Sampling error = population <b>parameter − sample estimate</b>'
        f'<div class="lt" style="margin-top:6px">Shillong vendors (₹ thousand) 12, 15, 18, 20, 22, 27: μ = {sum(P)} ÷ 6 = {g(mu)}; sample 12, 18 → {g(xb)}; error = {g(e1)} thousand.</div>',
        ex('Daily wages (₹) of 5 masons in Bhopal: 700, 750, 800, 850, 900. A sample of three gives 700, 750, 850. Find the sampling error.',
           [f'Population mean = {num(sum(W), 0)} ÷ 5 = ₹{num(muw, 0)}', f'Sample mean = {num(sum(S), 0)} ÷ 3 = ₹{num(xbw)}',
            f'Error = {num(muw, 0)} − {num(xbw)} = ₹{num(ew)}'],
           f'₹{num(ew)}'),
        note='It arises only because a part is studied instead of the whole.'))

    avg = {}
    for n in (2, 4):
        errs = [abs(mu - mean(s)) for s in combinations(P, n)]
        avg[n] = (len(errs), round(mean(errs), 2), max(errs))
    near(avg[2][1], 2.53); near(avg[2][2], 5.5); near(avg[4][1], 1.27); near(avg[4][2], 2.75)
    assert avg[2][0] == avg[4][0] == comb(6, 2) == 15
    cite('2 15 2.53 thousand 5.5 thousand 4 15 1.27 thousand 2.75 thousand', 'doubling the sample size roughly halves the error',
         'Sampling error can be reduced by (a) a larger sample', 'Ans (a)')
    C.append(card('c02-size', T[6],
        'How does <b>sample size</b> affect the sampling error? Show it with the six Shillong vendors.',
        cmp(['Sample size', 'Possible samples', 'Average error', 'Largest error'],
            [[str(n), str(avg[n][0]), g(avg[n][1], 2), g(avg[n][2], 2)] for n in (2, 4)]) +
        '<div class="lt" style="margin-top:6px">Doubling the sample size roughly <b>halves</b> the error: a larger sample gives a closer estimate (₹ thousand; every possible sample).</div>',
        ex('Sampling error can be reduced by (a) a larger sample (b) a smaller sample (c) a pilot survey (d) a mailed questionnaire.',
           [f'Size 2 → average error {g(avg[2][1], 2)}; size 4 → {g(avg[4][1], 2)}', 'The bigger the sample, the closer the estimate'],
           '(a) a larger sample')))

    cite('BNA — Bias, No response, Acquisition', 'An online survey on household income misses families without internet',
         'Rich households refuse an income survey', 'an enumerator writes 74 instead of 47', 'even a census can contain them',
         'Which error can occur even in a census? (a) sampling error (b) non-sampling error', 'Ans (b)')
    C.append(card('c02-nserr', T[6],
        'What are <b>non-sampling errors</b>? Name the three types with an example.',
        '<div class="lt">Errors in collecting, recording or processing data (not from sampling); a bigger sample does not cure them and even a census has them.</div>' +
        ul('Sampling <b>B</b>ias: some members can never be chosen (online income survey misses families without internet)',
           '<b>N</b>on-response: person not contacted or refuses (rich households refuse)',
           'Data <b>A</b>cquisition: wrong measuring, recording, copying (74 written for 47)') + mn('"BNA — Bias, No response, Acquisition"'),
        ex('Which error can occur even in a census? (a) sampling error (b) non-sampling error (c) both (d) neither.',
           ['A census covers every unit → no sampling error', 'But data can still be mis-recorded or refused'],
           '(b) non-sampling error')))

    cite('Studying a part, not the whole', 'Sample surveys only', 'Both census and sample surveys', 'Larger sample does not help',
         'Less serious; can be measured', 'More serious; hard to measure',
         'A: Non-sampling errors are more serious than sampling errors. R: Non-sampling errors cannot be reduced simply by increasing the sample size. Ans (a)')
    C.append(card('c02-svn', T[6],
        'Distinguish <b>sampling</b> and <b>non-sampling</b> errors. Which is more serious?',
        cmp(['Basis', 'Sampling', 'Non-sampling'],
            [['Cause', 'Studying a part', 'Bias, non-response, wrong recording'],
             ['Found in', 'Sample surveys only', 'Census <b>and</b> samples'],
             ['Remedy', 'Larger sample', 'Care, training, checking'],
             ['Seriousness', 'Less; measurable', '<b>More</b>; hard to measure']]),
        ex('A: Non-sampling errors are more serious than sampling errors. R: Non-sampling errors cannot be reduced simply by increasing the sample size. ' + AR,
           ['A is true', 'R is true and explains why they are more serious'],
           '(a)'),
        note='Exit polls go wrong through non-response, false answers and unrepresentative samples: non-sampling errors.'))

    # ---------------- Census of India and NSS ----------------
    p11, p01, p1901 = 121.09, 102.87, 23.84
    gr = near(round((p11 / p01 - 1) * 100, 1), 17.7)
    rise = round(p11 - p1901, 2)
    assert rise > 97
    cite('Office of the Registrar General and Census Commissioner, India (Ministry of Home Affairs)', 'every ten years since 1881',
         'the first, non-synchronous one was in 1872', 'the first after Independence was in 1951', 'the 2011 Census was the 15th',
         'population 121.09 crore (102.87 crore in 2001; 23.84 crore in 1901', '(121.09 ÷ 102.87 − 1) × 100 = 17.7%', 'sex ratio 943',
         'literacy 74.04%', 'The book rounds the 1901 population to 23.83 crore')
    C.append(card('c02-census', T[7],
        'Write a note on the <b>Census of India</b> (who, how often, and the 2011 figures).',
        ul('Conducted by the <b>Registrar General and Census Commissioner</b> (Ministry of Home Affairs)',
           '<b>Every 10 years since 1881</b> (first, non-synchronous, 1872); first after Independence <b>1951</b>; 2011 = the 15th',
           'House-to-house <b>complete enumeration</b>: size, density, sex ratio, literacy, migration, housing',
           f'<b>2011</b>: {g(p11)} crore people · sex ratio 943 · literacy 74.04%'),
        ex('India\'s population was 102.87 crore in 2001 and 121.09 crore in 2011. Find the decadal growth rate.',
           [f'Growth = ({h.fr("121.09", "102.87")} − 1) × 100', f'= {g(gr, 1)}%'],
           f'{g(gr, 1)}%'),
        note=f'1901: 23.84 crore (the book rounds it to 23.83; the census total is 23.84 to 2 decimals), so the rise to 2011 is over {int(rise)} crore.',
        fig=h.fig(N, 1, "India's population")))

    cite('postponed because of the COVID-19 pandemic', "India's 16th census", 'the first digital census', 'record caste for all communities',
         'Houselisting and Housing Census was held from April to September 2026', '00:00 hours, 1 March 2027',
         'reference date 1 October 2026', 'The Census of India is held every (a) 5 years (b) 10 years', 'Ans (b)')
    C.append(card('c02-c2027', T[7],
        'What is the status of the <b>next Census</b> of India?',
        ul('The 2021 census was <b>postponed</b> (COVID-19) → <b>Census 2027</b>, India\'s 16th', 'First <b>digital</b> census (mobile apps, online self-enumeration); records <b>caste</b>',
           'Phase I houselisting: April–September 2026', 'Reference date <b>00:00 hours, 1 March 2027</b> (snow-bound areas: 1 October 2026)'),
        ex('The Census of India is held every (a) 5 years (b) 10 years (c) 12 years (d) year.',
           ['Decennial since 1881', 'The 2021 round was postponed to 2027'],
           '(b) 10 years'),
        note='The book says the last census was 2011: still true, as 2011 is the latest completed census.'))

    cite('set up by the Government of India in 1950', 'successive rounds', 'order of 23 May 2019', 'Periodic Labour Force Survey, PLFS',
         'HCES 2022-23 and 2023-24', 'Sarvekshana', 'Ministry of Statistics and Programme Implementation (MoSPI)',
         'NSSO and CSO were merged in 2019 into the', '(c) National Statistics Office', 'now published about twice a year')
    C.append(card('c02-nss', T[7],
        'Write a note on the <b>National Sample Survey</b> (NSS).',
        ul('Set up by the Government of India in <b>1950</b>: nation-wide sample surveys in <b>rounds</b>',
           'Data: literacy and enrolment, jobs (<b>PLFS</b>), consumption (<b>HCES</b> 2022-23, 2023-24), enterprises, health, PDS, retail prices',
           'Journal: <i>Sarvekshana</i> (now about twice a year; the book says quarterly)',
           '<b>2019</b>: NSSO + CSO merged into the <b>National Statistics Office (NSO)</b>, under MoSPI'),
        ex('NSSO and CSO were merged in 2019 into the (a) NITI Aayog (b) Registrar General (c) National Statistics Office (d) Labour Bureau.',
           ['Order of 23 May 2019', 'The new office is under MoSPI'],
           '(c) National Statistics Office')))

    cite('DGCI&S, Kolkata', 'Foreign (export–import) trade statistics', 'CPI for industrial workers', 'Wholesale Price Index', 'Sample Registration System',
         'Which ministry runs the NSO? Ministry of Statistics and Programme Implementation (MoSPI).')
    C.append(card('c02-agencies', T[7],
        'Which agency gives which data? (Registrar General · NSO · DGCI&amp;S · Labour Bureau · Economic Adviser · RBI)',
        cmp(['Agency', 'Main data'],
            [['Registrar General (MHA)', 'Census; Sample Registration System'], ['NSO (MoSPI)', 'NSS surveys, GDP, CPI, IIP'],
             ['DGCI&amp;S, Kolkata', 'Export–import trade'], ['Labour Bureau', 'CPI for industrial workers; wages'],
             ['Economic Adviser (DPIIT)', 'Wholesale Price Index'], ['RBI', 'Money, banking, credit, BoP']]),
        ex('Self-test: Which ministry runs the NSO?',
           ['NSO was formed in 2019 from NSSO + CSO', 'It sits in the statistics ministry'],
           'Ministry of Statistics and Programme Implementation (MoSPI)')))

    # ---------------- 🪤 trap cards ----------------
    row2 = '7481 4669 1249 1198 8617 3301 4981 8091 9257 0200'
    m2, s2 = draw(row2, 40, 5)
    assert sorted(s2) == [1, 11, 12, 17, 33]
    cite('74 ✗ · 81 ✗ · 46 ✗ · 69 ✗ · 12 ✓ · 49 ✗ · 11 ✓ · 98 ✗ · 86 ✗ · 17 ✓ · 33 ✓ · 01 ✓', 'Sample: 01, 11, 12, 17, 33')
    C.append(trap('t02-range', T[5],
        work(f'Select 5 students from a class numbered 01–40 using the row {row2}.',
             ['Read pairs: 74, 81, 46, 69, 12', 'Answer: 74, 81, 46, 69, 12']),
        'Numbers above 40 are not in the population: skip them (and 00 and repeats) and read on.',
        f'{" · ".join(m2)} → sample <b>{", ".join(f"{x:02d}" for x in sorted(s2))}</b>.'))

    pm, sm = 600, 560
    se = near(pm - sm, 40)
    cite('Population mean 600, sample mean 560; sampling error = (a) 40 (b) −40', 'Ans (a)')
    C.append(trap('t02-sign', T[6],
        work('Population mean 600, sample mean 560. Find the sampling error.',
             ['Sampling error = sample estimate − parameter', '= 560 − 600 = −40']),
        'The formula is the other way round: parameter − estimate.',
        f'Sampling error = parameter − estimate = 600 − 560 = <b>{se}</b>.'))

    h.cite('ch02_cheat', 'a census has non-sampling errors', 'a bigger sample does not cure non-sampling errors')
    C.append(trap('t02-census', T[6],
        work('True or false: "A census is free from all errors, and any error in a sample survey can be cured by a bigger sample."',
             ['A census covers every unit, so it has no error', 'A bigger sample reduces every error', 'Answer: true']),
        'A census has no SAMPLING error only; non-sampling errors (bias, non-response, acquisition) occur in a census and are not cured by size.',
        '<b>False</b>: a census is free from <b>sampling</b> error but still has <b>non-sampling</b> errors; a bigger sample reduces only the sampling error.'))

    h.cite('ch02_cheat', 'telephone needs phones; mail needs literacy')
    C.append(trap('t02-mode', T[3],
        work('Choose a mode for surveying 1,500 tea-garden workers in Assam, many of whom cannot read.',
             ['Mailed questionnaires are the cheapest', 'They reach scattered people', 'Answer: mailed questionnaire']),
        'A mailed questionnaire needs literate respondents; illiterate workers need an enumerator.',
        '<b>Personal interview with a schedule</b>: the enumerator reads the questions and records the answers.'))

    h.cite('ch02_cheat', 'Data are not "always primary"')
    C.append(trap('t02-primary', T[1],
        work('Your class collected tea-garden wages last year and published a report. This year a friend uses that report. What kind of data does she use?',
             ['The data were collected first-hand by your class', 'First-hand data are primary', 'Answer: primary']),
        'Data are primary only for the one who collects them first; for every later user they are secondary.',
        'For your friend the data are <b>secondary</b> (she uses data already collected by others); they stay primary for your class.'))

    return C
