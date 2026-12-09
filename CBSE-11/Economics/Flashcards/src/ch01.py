"""Ch 1 Introduction (Statistics for Economics): revision cards. A theory chapter, so every fact on a card is tied to the verified
Notes (Economics/src/frag/ch01_detail.html, and the cheat sheet ch01_cheat.html) with h.cite(...): the build stops if a name, list
item, figure or answer is not in the Notes. The few numbers (Kabir's wish-list, the Ahmed family's budget, 38 of 240, the mean of
eight incomes, the stream story, rice output) are computed here and tied to what the Notes print with h.near.
Sample questions are the Notes' own MCQs, Assertion–Reason items and cases; trap cards come from the Notes' Trap boxes."""

CH = 1
TITLE = 'Introduction'
UNIT = '1'
TOPICS = [
    ('Economics: the ordinary business of life', '1-1-why-economics-the-ordinary-business-of-life'),
    ('Scarcity and choice', '1-2-scarcity-and-choice-we-cannot-get-something-'),
    ('Consumption, production, distribution', '1-3-consumption-production-and-distribution'),
    ('Meaning of statistics', '1-4-meaning-of-statistics'),
    ('Features of statistics (plural sense)', 'characteristics-of-statistics-in-the-plural-sens'),
    ('Stages and kinds of data', 'stages-of-a-statistical-study-singular-sense'),
    ('Scope and importance', '1-5-scope-of-statistics-in-economics'),
    ('Functions of statistics', '1-6-functions-of-statistics-what-statistics-does'),
    ('Limitations of statistics', '1-8-limitations-of-statistics-no-substitute-for-'),
]

GAPS = {
    'c01-marshall': '<b>ordinary business of life</b>',
    'c01-scarcity': '<b>root of all economic problems</b>',
    'c01-choice': '<b>alternative uses</b>',
    'c01-factor': '<b>Rent</b> (land)',
    'c01-singular': '<b>collection, presentation, analysis and interpretation</b>',
    'c01-func7': '<b>C</b>ondensing',
    'c01-limits': '<b>no substitute for common sense</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work, near, num = h.card, h.ex, h.trap, h.work, h.near, h.num
    N, K = 'ch01_detail', 'ch01_cheat'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Economics: the ordinary business of life ----------------
    cite('Alfred Marshall', 'the study of man in the ordinary business of life', 'the work people do every day to earn money and spend it',
         'was said by (a) Lionel Robbins (b) Alfred Marshall', 'Ans (b)')
    C.append(card('c01-marshall', T[0],
        'Who called economics "the study of man in the ordinary business of life", and what does the phrase mean?',
        '<div class="lt"><b>Alfred Marshall</b>: economics is the study of man in the <b>ordinary business of life</b>.</div>' +
        ul('"Ordinary business of life" = the <b>work people do every day</b> to <b>earn</b> money and <b>spend</b> it',
           'One person plays several <b>economic roles</b> in a day: consumer, seller, producer, employee, employer'),
        ex('"The study of man in the ordinary business of life" was said by (a) Lionel Robbins (b) Alfred Marshall (c) Croxton and Cowden (d) Horace Secrist.',
           ['Robbins = ends and scarce means', 'Croxton and Cowden and Secrist define statistics, not economics'],
           '(b) Alfred Marshall')))

    roles = [('Consumer', 'buys goods and services for own (or family) wants', 'Meena buys a school bag'),
             ('Seller', 'sells goods to earn a profit', 'kirana shop owner'),
             ('Producer', 'produces goods <i>or</i> provides services', 'farmer, doctor, porter, auto driver'),
             ('Employee', 'works for someone else for wages or a salary', 'bank cashier'),
             ('Employer', 'hires others and pays them wages', 'owner of a garment unit')]
    cite('Buys goods and services to satisfy own wants', 'Sells goods to earn a profit', 'Produces goods or provides services',
         'Works for someone else and is paid wages or a salary', 'Hires others and pays them wages', 'a porter at Howrah station',
         'A taxi driver who drives his own cab is a', '(b) producer of services')
    C.append(card('c01-roles', T[0],
        'Name the <b>five economic roles</b> a person can play, with what each one does.',
        ul(*[f'<b>{k}</b>: {d} ({e})' for k, d, e in roles]),
        ex('A taxi driver who drives his own cab is a (a) consumer (b) producer of services (c) employer (d) employee.',
           ['He works for nobody else, so he is not an employee', 'He gives a service (a ride) for a fare'],
           '(b) producer of services'),
        note='A producer need not make goods: a doctor or a porter produces services.'))

    cite('An activity undertaken for a monetary gain', 'gainfully employed', 'love, care, duty or faith',
         'a grandfather teaching his grandson to swim', 'Ans (b)')
    C.append(card('c01-econact', T[0],
        'What is an <b>economic activity</b>? How is it different from a non-economic one?',
        '<div class="lt"><b>Economic activity</b> = an activity undertaken for a <b>monetary gain</b> (money or money\'s worth). People doing it are <b>gainfully employed</b>.</div>' +
        ul('<b>Non-economic</b>: done out of love, care, duty or faith (cooking for the family, helping a neighbour, praying)',
           'Test: is the activity done to <b>earn money</b>?'),
        ex('Which is not an economic activity? (a) a nurse on duty in a hospital (b) a grandfather teaching his grandson to swim (c) a farmer selling milk (d) a clerk in a bank.',
           ['(a), (c), (d) earn a salary or a sale price', '(b) is done out of love: no money motive'],
           '(b)'),
        trap='Same act, different activity: a cook in a restaurant for a salary is economic; the same cook making dinner for her family is not.'))

    cite('Lalitha runs a tiffin centre in Vijayawada', 'producer/seller and employer', 'Helpers — employees', 'Raju — producer and seller',
         'Arun — employee on weekdays', 'non-economic activity (no monetary gain)')
    C.append(card('c01-roles-case', T[0],
        'Case drill: how do you <b>identify each person\'s economic role</b> in a case?',
        ul('Runs a business for <b>profit</b> → producer / seller', 'Pays others → <b>employer</b>', 'Paid wages or salary → <b>employee</b>',
           'Buys for own use → <b>consumer</b>', 'No money motive → <b>non-economic</b>'),
        ex('Lalitha runs a tiffin centre in Vijayawada with two paid helpers and buys vegetables from Raju, who grows them. Her son Arun is a salaried software engineer and cooks Sunday lunch for the family. Identify each role.',
           ['Lalitha: runs it for profit, pays helpers (and buys vegetables as a consumer)', 'Helpers: paid wages', 'Raju: grows and sells',
            'Arun: salary on weekdays; Sunday cooking has no monetary gain'],
           'Lalitha: producer/seller + employer · helpers: employees · Raju: producer and seller · Arun: employee (weekdays), non-economic (Sunday)')))

    # ---------------- Scarcity and choice ----------------
    cite('resources available are less than what is needed to satisfy all wants', 'Scarcity is the root of all economic problems',
         'long queues for Tatkal railway tickets', 'crowded local trains in Mumbai', 'shortage of water in summer',
         'The root of all economic problems is', 'Ans (c)')
    C.append(card('c01-scarcity', T[1],
        'What is <b>scarcity</b>? Why is it called the root of economic problems?',
        '<div class="lt"><b>Scarcity</b> = the resources available are <b>less</b> than what is needed to satisfy all wants.</div>' +
        ul('Scarcity is the <b>root of all economic problems</b>: with no scarcity there would be no need to choose',
           'Daily signs: <b>Tatkal</b> queues, crowded Mumbai local trains, ticket rush for an IPL final, summer water shortage'),
        ex('The root of all economic problems is (a) unemployment (b) inflation (c) scarcity (d) poverty.',
           ['Unemployment, inflation and poverty are problems', 'They exist because resources are scarce'],
           '(c) scarcity')))

    wish = {'cricket ball': 350, 'novel': 280, 'movie': 400, 'earphones': 650, 'pizza': 300}
    tot = near(sum(wish.values()), 1980)
    gap = near(tot - 1000, 980)
    cite('Kabir gets ₹1,000 pocket money', 'cricket ball ₹350, a novel ₹280, a movie with friends ₹400, earphones ₹650, pizza ₹300',
         'Wants Unlimited, Means Limited, Uses Alternative → Choice', 'Remove any one of the three and the problem disappears',
         'food crops (rice, wheat, pulses) or non-food crops (cotton, jute, rubber, sugarcane)')
    C.append(card('c01-choice', T[1],
        'Which <b>three conditions</b> together create the problem of choice?',
        ul('<b>Unlimited wants</b>', '<b>Scarce (limited) means</b>: money, time, land, labour, machines',
           'Resources have <b>alternative uses</b> (a field can grow rice or cotton, not both in a season)') +
        mn('"Wants Unlimited, Means Limited, Uses Alternative → Choice"'),
        ex('Kabir has ₹1,000 pocket money. He wants a cricket ball ₹350, a novel ₹280, a movie ₹400, earphones ₹650 and a pizza ₹300. Can he buy everything? What must he do?',
           [f'Total wants = 350 + 280 + 400 + 650 + 300 = ₹{num(tot, 0)}',
            f'Means = ₹1,000, so wants exceed means by ₹{num(gap, 0)}',
            'He must rank his wants and buy the most urgent; what he gives up is the cost of his choice'],
           f'No: wants ₹{num(tot, 0)} &gt; means ₹1,000 → he must choose'),
        note='Remove any one of the three conditions and the problem of choice disappears.'))

    cite('choose to employ scarce resources that could have alternative uses', 'Lionel Robbins (1932)',
         'human behaviour as a relationship between ends and scarce means which have alternative uses',
         'Ends = unlimited wants; scarce means = limited resources',
         'A: Every society faces the problem of choice. R: Resources are scarce and have alternative uses. Ans (a)')
    C.append(card('c01-defs', T[1],
        'Give the book\'s <b>scarcity definition</b> of economics and <b>Robbins\'</b> definition.',
        '<div class="lt"><b>Book</b>: the study of how people and society <b>choose</b> to employ <b>scarce resources</b> that could have alternative uses to produce commodities that satisfy their wants and to <b>distribute</b> them for consumption.</div>'
        '<div class="lt" style="margin-top:6px"><b>Robbins (1932)</b>: the science which studies human behaviour as a relationship between <b>ends</b> and <b>scarce means</b> which have alternative uses.</div>' +
        ul('Ends = <b>unlimited wants</b> · scarce means = <b>limited resources</b>'),
        ex('A: Every society faces the problem of choice. R: Resources are scarce and have alternative uses. ' + AR,
           ['A is true: no society can produce everything it wants', 'R is true and is exactly why choice is needed'],
           '(a)')))

    have, need = 30000, [22000, 3000, 4000, 8000]
    want = near(sum(need), 37000)
    short = near(want - have, 7000)
    cite('The Ahmed family has ₹30,000 a month', 'refrigerator (EMI ₹3,000)', 'coaching classes for the daughter (₹4,000)',
         'saving for a trip to Ooty (₹8,000 a month)', 'must spend ₹22,000 on rent, food and bills', '₹37,000 > income ₹30,000',
         'scarcity of ₹7,000')
    C.append(card('c01-budget-case', T[1],
        'Case drill: how do you explain the <b>economic problem</b> a family faces with its budget?',
        ul('<b>Add up the wants</b> and compare with the income', 'Wants &gt; income → <b>scarcity</b> (state the shortfall in ₹)',
           '<b>Choose</b>: rank wants by urgency, essentials first, postpone the rest',
           'Close with the principle: wants unlimited, means limited → <b>problem of choice</b>'),
        ex('The Ahmed family earns ₹30,000 a month. It must spend ₹22,000 on rent, food and bills and wants a fridge (EMI ₹3,000), coaching for the daughter (₹4,000) and saving for an Ooty trip (₹8,000). Explain its economic problem.',
           [f'Wants = 22,000 + 3,000 + 4,000 + 8,000 = ₹{num(want, 0)}',
            f'Income = ₹{num(have, 0)} → shortfall ₹{num(short, 0)}',
            'Rank: essentials first, perhaps coaching next, postpone the trip'],
           f'Scarcity of ₹{num(short, 0)} → the family must choose (problem of choice)')))

    # ---------------- Consumption, production, distribution ----------------
    cite('given an income and the prices of many goods, decide what and how much to buy', 'what to produce and how',
         'How is the national income', 'Division of national income into rent, wages, interest and profit is studied under', 'Ans (c)')
    C.append(card('c01-parts', T[2],
        'Economics is studied in <b>three parts</b>. Name them and the central question of each.',
        '<table class="cmp"><tr><th>Part</th><th>Central question</th></tr>'
        '<tr><td><b>Consumption</b></td><td>Given income and prices, what and how much does a consumer buy?</td></tr>'
        '<tr><td><b>Production</b></td><td>What does a producer make, and how (method, workers, machines)?</td></tr>'
        '<tr><td><b>Distribution</b></td><td>How is national income (GDP) shared among those who produced it?</td></tr></table>',
        ex('Division of national income into rent, wages, interest and profit is studied under (a) consumption (b) production (c) distribution (d) exchange.',
           ['The question is about SHARING income', 'Sharing national income = distribution'],
           '(c) distribution'),
        note='Each part needs reliable data, which is why statistics enters economics.',
        fig=h.fig(N, 0, 'three parts of economics')))

    cite('Rent (land), wages and salaries (labour), interest (capital), profit (enterprise)',
         'the value of everything produced in the country', 'its Recap adds rent', 'Name the four factor incomes. Rent, wages, interest, profit.',
         'A: Distribution studies how national income is shared. R: Consumption studies how a consumer decides what to buy. Ans (b)')
    C.append(card('c01-factor', T[2],
        'What is <b>GDP</b>, and what are the <b>four factor incomes</b> it is divided into?',
        '<div class="lt"><b>GDP</b> (national income) = the value of everything produced in the country in a year.</div>' +
        ul('<b>Rent</b> (land)', '<b>Wages</b> and salaries (labour)', '<b>Interest</b> (capital)', '<b>Profit</b> (enterprise)'),
        ex('A: Distribution studies how national income is shared. R: Consumption studies how a consumer decides what to buy. ' + AR,
           ['A is true (definition of distribution)', 'R is also true, but it is about consumption, so it cannot explain A'],
           '(b)'),
        trap='Write four factor incomes, not three: the book\'s text leaves out rent, its Recap includes it.'))

    # ---------------- Meaning of statistics ----------------
    cite('status', 'statista', 'Statistik', 'all meaning "the state"', "Kautilya's Arthashastra", 'Ain-i-Akbari',
         'Statistics in the singular sense means', '(b) methods of collecting and analysing data')
    C.append(card('c01-word', T[3],
        'Where does the word <b>statistics</b> come from, and in which <b>two senses</b> is it used?',
        ul('From Latin <i>status</i>, Italian <i>statista</i>, German <i>Statistik</i>: all mean "<b>the state</b>"',
           'Kings first collected figures on population, land and taxes: Kautilya\'s <b>Arthashastra</b>, Abul Fazl\'s <b>Ain-i-Akbari</b>',
           '<b>Plural sense</b> = numerical <b>data</b>', '<b>Singular sense</b> = the <b>science</b> (methods) of handling data'),
        ex('Statistics in the singular sense means (a) numerical data (b) methods of collecting and analysing data (c) only averages (d) government records.',
           ['Plural = the data themselves', 'Singular = the subject: methods of handling data'],
           '(b)')))

    cite('Horace Secrist', 'aggregates of facts affected to a marked extent by a multiplicity of causes', 'numerically expressed',
         'reasonable standards of accuracy', 'collected in a systematic manner for a predetermined purpose', 'placed in relation to each other',
         'heights of all students of Class XI, recorded to compare growth', 'Ans (b)')
    C.append(card('c01-plural', T[3],
        'Give <b>Secrist\'s</b> definition of statistics in the <b>plural</b> sense.',
        '<div class="lt">By statistics we mean <b>aggregates of facts</b> affected to a marked extent by a <b>multiplicity of causes</b>, <b>numerically expressed</b>, enumerated or estimated according to reasonable standards of <b>accuracy</b>, collected in a <b>systematic</b> manner for a <b>predetermined purpose</b> and placed in <b>relation</b> to each other.</div>',
        ex('Which of these is statistics? (a) Asha\'s height is 152 cm (b) heights of all students of Class XI, recorded to compare growth (c) the word "tall" (d) one price of petrol.',
           ['(a) and (d) are single figures; (c) is not a number', '(b) is an aggregate of comparable figures for a purpose'],
           '(b)'),
        note='Learn the definition word for word: each bold phrase is one characteristic.'))

    cite('Croxton and Cowden', 'collection, presentation, analysis and interpretation of numerical data', 'a branch of mathematics',
         'is the definition of (a) Secrist (b) Croxton and Cowden', 'Ans (b)')
    C.append(card('c01-singular', T[3],
        'Give <b>Croxton and Cowden\'s</b> definition of statistics in the <b>singular</b> sense.',
        '<div class="lt">Statistics may be defined as the <b>collection, presentation, analysis and interpretation</b> of numerical data.</div>' +
        ul('It is the <b>science</b> of methods of handling data', 'A branch of mathematics used in economics, accounting, management, finance, psychology, sociology, physics'),
        ex('"Collection, presentation, analysis and interpretation of numerical data" is the definition of (a) Secrist (b) Croxton and Cowden (c) Marshall (d) Robbins.',
           ['Secrist = plural sense (aggregates of facts)', 'Marshall and Robbins define economics'],
           '(b) Croxton and Cowden')))

    cite('All statistics are numerical statements of facts, but all numerical statements of facts are not statistics',
         'A batter scored 64 today', 'A: A single number such as', 'Ans (d) — a single figure is not statistics',
         'Is "India has 28 states" statistics? No')
    C.append(card('c01-allstats', T[3],
        'Explain: "All statistics are numerical statements of facts, but not all numerical statements of facts are statistics."',
        ul('A <b>single</b> figure is a numerical fact, not statistics ("a batter scored 64 today")',
           'It becomes statistics only as an <b>aggregate</b> of related, <b>comparable</b> facts collected for a <b>purpose</b> (every batter\'s scores in a series, to compare form)'),
        ex('A: A single number such as "the price of sugar today is ₹46 a kg" is statistics. R: Statistics in the plural sense is an aggregate of facts. ' + AR,
           ['A is false: one figure is not an aggregate', 'R is true'],
           '(d)'),
        note='Self-test: "India has 28 states" is not statistics: a single numerical statement.'))

    # ---------------- Features (plural sense) ----------------
    feats = ['<b>A</b>ggregate of facts', '<b>M</b>any causes', '<b>N</b>umerically expressed', 'reasonable <b>A</b>ccuracy',
             '<b>S</b>ystematic collection', 'predetermined <b>P</b>urpose', '<b>C</b>omparable (placed in relation)']
    cite('All Many Numbers Are Systematically Purposeful & Comparable', 'Riya scored 82', 'Prices rose a lot',
         'Heights of students vs ages of students ✗ (not comparable)', 'marks of all 40 students of XI-B')
    C.append(card('c01-feat7', T[4],
        'State the <b>seven characteristics</b> of statistics in the plural sense.',
        ul(*feats) + mn('"All Many Numbers Are Systematically Purposeful &amp; Comparable"'),
        ex('Which characteristic does each fail? (i) "Riya scored 82" (ii) "Prices rose a lot" (iii) heights of students compared with ages of students.',
           ['(i) one figure only', '(ii) words, not numbers', '(iii) the figures are not homogeneous'],
           '(i) aggregate · (ii) numerically expressed · (iii) comparable')))

    cite('Wheat output depends on rain, seeds, fertiliser, irrigation, prices', 'Crowd at a rally estimated to the nearest thousand',
         'A survey with a fixed questionnaire and trained enumerators', 'Prices collected to build a consumer price index',
         'Tomato price rose from ₹30 to ₹55 a kg')
    C.append(card('c01-feat-eg', T[4],
        'Give an example for: <b>many causes · reasonable accuracy · systematic · predetermined purpose</b>.',
        ul('<b>Many causes</b>: wheat output depends on rain, seeds, fertiliser, irrigation, prices',
           '<b>Reasonable accuracy</b>: a rally crowd estimated to the nearest thousand',
           '<b>Systematic</b>: a survey with a fixed questionnaire and trained enumerators',
           '<b>Predetermined purpose</b>: prices collected to build a consumer price index'),
        ex('Turn "prices rose a lot" into statistics: which characteristic must you add?',
           ['Vague words are not statistics', 'State it in numbers: tomato price rose from ₹30 to ₹55 a kg'],
           'Numerically expressed'),
        note='4-mark answer: heading + one line of meaning + one example for each characteristic.'))

    # ---------------- Stages and kinds of data ----------------
    cite('Collection → 2 Organisation (classification) → 3 Presentation (tables, diagrams, graphs) → 4 Analysis',
         'Chapter 2 collection, Chapter 3 organisation, Chapter 4 presentation, Chapters 5–7 analysis',
         'Give the five stages of a statistical study. Collection, organisation, presentation, analysis, interpretation.')
    C.append(card('c01-stages', T[5],
        'Name the <b>five stages</b> of a statistical study, in order.',
        '<b>Collection</b> → <b>Organisation</b> (classification) → <b>Presentation</b> (tables, diagrams, graphs) → <b>Analysis</b> (mean, median, correlation, index numbers) → <b>Interpretation</b> (conclusions)'
        '<div class="lt" style="margin-top:6px">They are the chapters of Part A: Ch 2 collection · Ch 3 organisation · Ch 4 presentation · Ch 5–7 analysis.</div>',
        ex('Self-test: Give the five stages of a statistical study.',
           ['Gather → arrange → show → work out → conclude'],
           'Collection, organisation, presentation, analysis, interpretation')))

    rice0, rice1 = 39.58, 150.18
    ratio = near(round(rice1 / rice0, 2), 3.79)
    cite('Facts that can be measured in numbers', 'Facts that describe a quality and cannot be measured directly',
         'unskilled / skilled / highly skilled', '34 of 50 workers are skilled', '150.18 ÷ 39.58 = 3.79',
         'Which gives qualitative data? (a) income (b) marks (c) intelligence (d) output. Ans (c)')
    C.append(card('c01-quant', T[5],
        'Distinguish <b>quantitative</b> and <b>qualitative</b> data.',
        '<table class="cmp"><tr><th>Basis</th><th>Quantitative</th><th>Qualitative</th></tr>'
        '<tr><td>Meaning</td><td>Measured in <b>numbers</b></td><td>A <b>quality</b> (attribute)</td></tr>'
        '<tr><td>Examples</td><td>income, price, marks, output, age</td><td>gender, honesty, intelligence, skill</td></tr>'
        '<tr><td>Recorded</td><td>As measured values</td><td>In categories, then <b>counted</b></td></tr></table>',
        ex('Rice output rose from 39.58 million tonnes (1974-75) to 150.18 million tonnes (2024-25). How many times is that, and what kind of data is it?',
           [f'150.18 ÷ 39.58 = {h.g(ratio, 2)}', 'Output measured in tonnes = quantitative data'],
           f'{h.g(ratio, 2)} times (almost quadrupled); quantitative'),
        note='Qualitative data are still used: "34 of 50 workers are skilled" is a count of a category.',
        fig=h.fig(N, 1, 'Rice production')))

    # ---------------- Scope and importance ----------------
    cite('Consumption Expenditure Surveys', 'Index of Industrial Production', 'Periodic Labour Force Survey', 'DGCI&S', 'NITI Aayog',
         'Price data → WPI, CPI → the inflation rate')
    C.append(card('c01-scope', T[6],
        'What is the <b>scope</b> of statistics in economics? Name the areas with one Indian example each.',
        ul('<b>Consumption</b>: Consumption Expenditure Surveys, poverty lines', '<b>Production</b>: crop estimates, Index of Industrial Production',
           '<b>Distribution</b>: wages, rents, interest, profits; inequality', '<b>Exchange and prices</b>: WPI, CPI → inflation',
           '<b>Public finance and planning</b>: tax and GST data, NITI Aayog', '<b>Trade and banking</b>: DGCI&amp;S export–import data, RBI',
           '<b>Special problems</b>: unemployment (PLFS), population (Census)'),
        ex('Short answer (4/6): Explain the importance of statistics in economics. What are the key points?',
           ['Areas: consumption, production, distribution, prices, planning, trade', 'Users: government, business, economists'],
           'Statistics is used in every branch of economics and by every decision-maker'),
        note='"Scope" = the areas in which statistics is used.'))

    cite('Imports needed = expected demand − expected domestic production', 'Both figures can only be estimated statistically',
         'too little causes shortages, too much wastes foreign exchange', 'prices for DA and MSP')
    C.append(card('c01-import', T[6],
        'Why is statistics important to the <b>government</b>, <b>business</b> and <b>economists</b>?',
        ul('<b>Government</b>: plans, budgets, schemes (population for rations, prices for DA and MSP, GDP for growth targets)',
           '<b>Business</b>: estimating demand, fixing prices, controlling costs and quality, choosing a location',
           '<b>Economists and citizens</b>: test theories; banks watch inflation; families plan budgets; voters judge a government'),
        ex('How much crude oil should India import next year? How does statistics help decide?',
           ['Imports needed = expected demand − expected domestic production', 'Both figures are estimated statistically from past and current data',
            'Too little → shortages; too much → wasted foreign exchange'],
           'Statistics turns the import decision from a guess into an estimate'),
        note='Book note: the book\'s examples use dated years; the reasoning, not the year, earns the marks.'))

    # ---------------- Functions ----------------
    funcs = ['<b>P</b>recise, definite facts', '<b>C</b>ondensing a mass of data', '<b>C</b>omparison', '<b>R</b>elationships found and tested',
             '<b>F</b>orecasting', '<b>P</b>olicy formulation', '<b>E</b>valuation of policy']
    cite('Please Count Carefully, Relations Forecast Policies Exactly', 'Replacing 10,000 incomes by one average is the function of',
         '(b) condensing (c) forecasting (d) policy evaluation. Ans (b)')
    C.append(card('c01-func7', T[7],
        'State the <b>seven functions</b> of statistics.',
        ul(*funcs) + mn('"Please Count Carefully, Relations Forecast Policies Exactly"'),
        ex('Replacing 10,000 incomes by one average is the function of (a) comparison (b) condensing (c) forecasting (d) policy evaluation.',
           ['Many figures → one summary figure', 'That simplifies (condenses) the mass of data'],
           '(b) condensing')))

    failed = near(round(38 / 240 * 100, 1), 15.8)
    inc = [18500, 21000, 16800, 24200, 19500, 22700, 17300, 20000]
    tot_inc = near(sum(inc), 160000)
    mean_inc = near(tot_inc / len(inc), 20000)
    cite('38 of 240 students (15.8%) failed', '18,500, 21,000, 16,800, 24,200, 19,500, 22,700, 17,300, 20,000', 'total ₹1,60,000',
         'mean = 1,60,000 ÷ 8 = ₹20,000', 'mean, median, mode, variance and standard deviation')
    C.append(card('c01-precise', T[7],
        'Explain, with figures, how statistics <b>(i) states facts precisely</b> and <b>(ii) condenses</b> data.',
        ul(f'<b>Precise facts</b>: "many students failed" tells little; "38 of 240 students ({h.g(failed, 1)}%) failed" is exact and convincing',
           '<b>Condensing</b>: a mass of figures is summarised by one measure (mean, median, mode, variance, standard deviation)'),
        ex('Monthly incomes (₹) of 8 auto drivers in Madurai: 18,500, 21,000, 16,800, 24,200, 19,500, 22,700, 17,300, 20,000. Condense them into one figure.',
           [f'Total = ₹{num(tot_inc, 0)}', f'Mean = {num(tot_inc, 0)} ÷ {len(inc)} = ₹{num(mean_inc, 0)}', 'One figure now describes all eight'],
           f'Mean income ₹{num(mean_inc, 0)} (condensing)')))

    q = [5, 4, 3.5, 2.5, 2]; p = [20, 30, 40, 50, 60]
    assert all(p[i] < p[i + 1] and q[i] > q[i + 1] for i in range(4))
    cite('5, 4, 3.5, 2.5 and 2 kg of tomatoes a week at ₹20, 30, 40, 50 and 60 a kg', 'an inverse relationship',
         'Estimating next year\'s electricity demand from past years\' data is', '(a) forecasting (b) condensing', 'Ans (a)',
         'literacy in Kerala vs Bihar')
    C.append(card('c01-relate', T[7],
        'Explain the functions <b>comparison</b>, <b>relationships</b> and <b>forecasting</b> with an example each.',
        ul('<b>Comparison</b>: averages, percentages, index numbers compare states or years (literacy in Kerala vs Bihar)',
           '<b>Relationships</b>: does demand fall when price rises? (tomatoes: 5, 4, 3.5, 2.5, 2 kg a week at ₹20, 30, 40, 50, 60) → an <b>inverse</b> relationship; hypotheses are tested',
           '<b>Forecasting</b>: past data estimate the future (next summer\'s electricity demand)'),
        ex('Estimating next year\'s electricity demand from past years\' data is (a) forecasting (b) condensing (c) presentation (d) collection.',
           ['Past data are used to predict a future figure', 'Prediction = forecasting'],
           '(a) forecasting')))

    before, after = 18, 12
    fall = near(before - after, 6)
    cite('18% of children under five are underweight', 'a new survey finds 12%', 'Precise facts', 'Policy formulation', 'Policy evaluation',
         'Measures taken to solve an economic problem are called', '(b) policies',
         'A: Statistics helps the government frame policies. R: Statistics identifies the causes behind an economic problem. Ans (a)')
    C.append(card('c01-policy', T[7],
        'How does statistics help in <b>formulating</b> and <b>evaluating</b> policies?',
        ul('<b>Policies</b> = measures that solve an economic problem',
           '<b>Formulation</b>: data show the causes of a problem → the government designs a policy',
           '<b>Evaluation</b>: data after the policy starts show whether it is working'),
        ex('A state finds 18% of children under five underweight, starts a free egg-and-millet meal in anganwadis, and two years later a survey finds 12%. Identify three functions of statistics used.',
           ['"18% are underweight" → precise facts', 'Data on causes → the meal scheme → policy formulation',
            f'Second survey: 18% → 12% (a fall of {fall} percentage points) → policy evaluation'],
           'Precise facts · policy formulation · policy evaluation (comparison also accepted)')))

    # ---------------- Limitations ----------------
    lims = ['Studies <b>aggregates</b>, not individuals', 'Deals mainly with <b>quantitative</b> facts', 'Results true only <b>on average</b>',
            'Can be <b>misused</b> ("lies, damned lies and statistics")', 'Needs <b>experts</b> and <b>homogeneous</b> data',
            'Only one method: <b>no substitute for common sense</b>']
    cite('Studies aggregates, not individuals', 'Deals mainly with quantitative facts', 'Results are true only on average',
         'Can be misused', 'There are lies, damned lies and statistics', 'Needs experts and homogeneous data', 'no substitute for common sense',
         'A: An average may mislead if used without common sense. R: Statistical results are true only on average. Ans (a)')
    C.append(card('c01-limits', T[8],
        'State the <b>limitations</b> of statistics.',
        ul(*lims),
        ex('A: An average may mislead if used without common sense. R: Statistical results are true only on average. ' + AR,
           ['A is true (the stream story)', 'R is true and explains it: an average hides individual values'],
           '(a)'),
        note='"Average yield is 30 quintals per hectare" does not mean every farm gets 30.'))

    hts = [5.8, 5.3, 3.4, 3.1]
    s_h = near(sum(hts), 17.6)
    avg = near(s_h / 4, 4.4)
    cite('father 5.8 ft, mother 5.3 ft, two children 3.4 ft and 3.1 ft', 'average depth is 4 ft', 'near the middle it is 5 ft deep',
         '17.6 ÷ 4 = 4.4 ft', 'The children would be in danger', 'the fault lies in misusing it')
    C.append(card('c01-stream', T[8],
        'The "average depth" story: why are statistical methods <b>no substitute for common sense</b>?',
        ul('An <b>average hides the spread</b>: the shortest member and the deepest point matter',
           'The average is calculated <b>correctly</b>; the fault is in <b>misusing</b> it'),
        ex('A family (heights 5.8, 5.3, 3.4, 3.1 ft) wants to wade across a stream whose average depth is 4 ft but 5 ft in the middle. The father says: "our average height is more than the average depth, so we are safe." Is he right?',
           [f'Average height = {h.g(s_h)} ÷ 4 = {h.g(avg)} ft &gt; 4 ft', 'But the children (3.4 and 3.1 ft) are shorter than the 5 ft middle',
            'Average used without common sense'],
           'No: the children would be in danger')))

    cite('Statistics can only deal with quantitative data', 'false', 'Statistics solves economic problems', 'Statistics is of no use to economics without data',
         'true', 'A: Statistics deals only with quantitative data. R: Qualitative facts such as skill can be put in categories and counted. Ans (d)')
    C.append(card('c01-tf', T[8],
        'True or false? (i) Statistics deals only with quantitative data. (ii) Statistics solves economic problems. (iii) Statistics is of no use to economics without data.',
        ul('(i) <b>False</b>: qualitative data are counted in categories and used', '(ii) <b>False</b>: it helps us understand problems and frame policies; people solve them',
           '(iii) <b>True</b>: no data, no analysis, no policy'),
        ex('A: Statistics deals only with quantitative data. R: Qualitative facts such as skill can be put in categories and counted. ' + AR,
           ['A is false (qualitative data are used too)', 'R is true and is the reason A is false'],
           '(d)'),
        note='The NCERT exercise asks exactly these three: answer F, F, T with one reason each.'))

    # ---------------- 🪤 trap cards ----------------
    cite('The same cook preparing dinner for her own family → non-economic')
    C.append(trap('t01-cook', T[0],
        work('Shanti works as a cook in a hotel. On Sunday she cooks dinner for her own family. Is the Sunday cooking an economic activity?',
             ['Cooking is her job', 'A job is an economic activity', 'Answer: yes, economic']),
        'The motive decides, not the act: cooking for her own family earns no money, so it is non-economic.',
        'Hotel cooking for a salary → <b>economic</b>. Sunday cooking for her family → <b>non-economic</b> (love and care, no monetary gain).'))

    cite('a single numerical fact (not statistics)')
    C.append(trap('t01-single', T[3],
        work('Is "the price of sugar today is ₹46 a kg" statistics?',
             ['It is a fact', 'It is stated in numbers', 'Answer: yes, it is statistics']),
        'A single figure is not statistics: it must be an aggregate of related, comparable facts.',
        '<b>Not statistics</b>: one figure. Sugar prices of every month for five years, collected to study inflation, would be statistics.'))

    cite('"Statistics can only deal with quantitative data" — false')
    C.append(trap('t01-qual', T[8],
        work('True or false: "Statistics can deal only with quantitative data."',
             ['Statistics works with numbers', 'Honesty or skill cannot be measured in numbers', 'Answer: true']),
        'Qualitative data are put in categories and counted, so statistics uses them too.',
        '<b>False</b>: attributes such as skill are recorded in categories (unskilled / skilled / highly skilled) and <b>counted</b> (34 of 50 workers are skilled).'))

    cite('Write all four factor incomes in the exam')
    C.append(trap('t01-rent', T[2],
        work('Name the shares into which national income is divided.',
             ['Labour gets wages and salaries', 'The owner of capital gets interest', 'The entrepreneur gets profit', 'Answer: wages, interest, profit']),
        'Rent (the reward of land) is missing: there are four factor incomes.',
        '<b>Rent</b> (land) · <b>wages</b> (labour) · <b>interest</b> (capital) · <b>profit</b> (entrepreneur).'))

    C.append(trap('t01-stream', T[8],
        work('Heights 5.8, 5.3, 3.4, 3.1 ft; stream average depth 4 ft, 5 ft in the middle. Can the family cross safely?',
             [f'Average height = {h.g(s_h)} ÷ 4 = {h.g(avg)} ft', f'{h.g(avg)} ft &gt; 4 ft average depth', 'Answer: yes, they are safe']),
        'Comparing two averages hides the children: each person must be taller than the deepest point.',
        f'<b>Not safe</b>: the average ({h.g(avg)} ft) is right, but the children (3.4 and 3.1 ft) are shorter than the 5 ft middle. Misuse of the average, not a fault of the method.'))

    return C
