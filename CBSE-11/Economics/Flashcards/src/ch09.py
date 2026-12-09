"""Ch 9 Introduction to Microeconomics: revision cards. Mostly theory, so every fact is tied to the verified Notes
(Economics/src/frag/ch09_detail.html) with h.cite(...). The numbers (the wheat–cloth PPC schedule Cloth = 75 − 3W², its MRT,
opportunity costs, the guns–butter case, Nithya's opportunity cost) are computed here and tied to the Notes with h.near(...).
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and self-test; trap cards come from the Notes' Trap boxes."""

CH = 9
TITLE = 'Introduction to Microeconomics'
UNIT = '4'
TOPICS = [
    ('Scarcity and the economic problem', '9-1-scarcity-choice-and-the-economic-problem'),
    ('Economy and the central problems', '9-3-central-problems-of-an-economy'),
    ('PPC, opportunity cost and MRT', '9-4-production-possibility-frontier-ppf-ppc'),
    ('Points on the PPC and its shifts', 'movement-along-the-ppc-vs-shift-of-the-ppc'),
    ('Planned, market and mixed economies', '9-5-organisation-of-economic-activities-planned-'),
    ('Positive and normative economics', '9-6-positive-and-normative-economics'),
    ('Micro and macroeconomics', '9-7-microeconomics-and-macroeconomics'),
]

GAPS = {
    'c09-problem': '<b>alternative uses</b>',
    'c09-central': '<b>choice of technique</b>',
    'c09-mrt': '|ΔCloth ÷ ΔWheat|',
    'c09-concave': '<b>not equally efficient</b>',
    'c09-points': '<b>Outside</b>',
    'c09-shift': '<b>Reallocation</b>',
    'c09-posnorm': '<b>value judgement</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work, near, g, fr, rs = h.card, h.ex, h.trap, h.work, h.near, h.g, h.fr, h.rs
    N = 'ch09_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    def panel(n, label):
        f = h.fig(N, n)
        assert label in f, f'{N} figure {n} is not {label!r}'
        return f

    def grid(figs, cols=2):
        return (f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:6px;align-items:end">'
                + ''.join(f'<div>{x}</div>' for x in figs) + '</div>')

    # the Notes' wheat–cloth schedule: Cloth = 75 − 3W²
    W = [0, 1, 2, 3, 4, 5]
    cloth = [75 - 3 * w * w for w in W]
    for c, printed in zip(cloth, (75, 72, 63, 48, 27, 0)):
        near(c, printed)
    mrt = [cloth[i - 1] - cloth[i] for i in range(1, 6)]
    for m, printed in zip(mrt, (3, 9, 15, 21, 27)):
        near(m, printed)
    P = dict(zip('ABCDEF', zip(W, cloth)))

    # ---------------- Scarcity and the economic problem ----------------
    cite('Unlimited wants', 'Limited (scarce) resources', 'Resources have alternative uses', 'Problem of CHOICE = the economic problem',
         'Scarcity means that resources are limited in relation to wants', 'It is not the same as "rare"',
         'allocating the scarce resources among different goods', 'distributing the goods produced among the people')
    cite('The basic economic problem arises because', '(b) resources are scarce and have alternative uses', 'Ans (b)')
    C.append(card('c09-problem', T[0],
        'What is the <b>economic problem</b>? What does <b>scarcity</b> mean in economics?',
        '<div class="lt"><b>Unlimited wants</b> + <b>limited (scarce) resources</b> + resources with <b>alternative uses</b> → the problem of <b>choice</b>.</div>' +
        ul('<b>Scarcity</b>: resources are limited <b>in relation to wants</b> (not the same as "rare": even rice in a good harvest year is scarce)',
           '<b>Society\'s two jobs</b>: allocate the scarce resources among goods, and distribute the goods produced among people'),
        ex('The basic economic problem arises because (a) wants are limited (b) resources are scarce and have alternative uses (c) money is limited (d) population is large.',
           ['Wants are unlimited, so (a) is wrong', 'Scarce resources that can be used in more than one way force a choice'],
           '(b)'),
        note='If a resource had only one use, or were unlimited, there would be nothing to choose.'))

    cite('Economics studies how individuals and society choose to use scarce resources that have alternative uses',
         'Goods are physical, tangible things', 'Services are intangible', 'land, labour, capital (tools, machines) and entrepreneurship')
    cite('A: Every economy faces the problem of choice. R: Resources are scarce and have alternative uses. Ans (a)')
    C.append(card('c09-econ', T[0],
        'Define <b>economics</b>. What are goods, services and resources?',
        '<div class="lt"><b>Economics</b> studies how individuals and society <b>choose</b> to use <b>scarce resources</b> that have alternative uses to produce goods and services, and how these are <b>distributed</b> for consumption.</div>' +
        ul('<b>Goods</b>: physical, tangible things (rice, cloth, a phone)',
           '<b>Services</b>: intangible (a doctor\'s advice, a bus ride)',
           '<b>Resources</b>: used to produce other goods and services: land, labour, capital, entrepreneurship'),
        ex('A: Every economy faces the problem of choice. R: Resources are scarce and have alternative uses. ' + AR,
           ['A is true: rich or poor, planned or market, every economy must choose', 'R is true and is exactly why it must choose'],
           '(a)')))

    # ---------------- Economy and central problems ----------------
    cite('An economy is a system (an arrangement) through which people of a region earn their living', 'Production', 'Exchange / distribution',
         'Consumption', 'Investment (capital formation)', 'A new tractor, a cold storage, a metro line', 'Paddy sold at the mandi')
    C.append(card('c09-economy', T[1],
        'What is an <b>economy</b>? Name its basic economic activities.',
        '<div class="lt">An <b>economy</b> = a system through which the people of a region <b>earn their living</b>, using the region\'s resources (India, Tamil Nadu, even a village).</div>' +
        ul('<b>Production</b>: making goods or providing services (a farmer grows paddy)',
           '<b>Exchange / distribution</b>: buying and selling; incomes shared as rent, wages, interest, profit (paddy sold at the mandi)',
           '<b>Consumption</b>: using goods to satisfy wants directly (a family eats rice)',
           '<b>Investment</b> (capital formation): adding to the stock of capital (a new tractor, a cold storage)'),
        ex('Self-test: building a new metro line is which economic activity?',
           ['It uses part of today\'s resources', 'to add to the stock of capital and raise tomorrow\'s output'],
           'Investment (capital formation)')))

    cite('What to produce, and how much?', 'How to produce?', 'For whom to produce?', 'W-H-W: What, How, for Whom',
         'What = allocation among goods', 'How = choice of technique', 'for Whom = distribution of output (and income)',
         'labour-intensive', 'capital-intensive', 'Free foodgrains to NFSA families through ration shops')
    cite('"Whether to produce more tanks or more tractors" is the problem of', 'Ans (c)')
    C.append(card('c09-central', T[1],
        'What are the <b>three central problems</b> of an economy, and what does each decide?',
        ul('<b>What</b> to produce, and how much: allocation of resources among goods (consumer or capital goods; defence or schools)',
           '<b>How</b> to produce: <b>choice of technique</b>: labour-intensive (paddy harvested by hand) or capital-intensive (combine harvester)',
           '<b>For whom</b> to produce: distribution of output and income (free foodgrains through ration shops, progressive tax)') +
        mn('"W-H-W: What, How, for Whom"'),
        ex('"Whether to produce more tanks or more tractors" is the problem of (a) how to produce (b) for whom to produce (c) what to produce (d) growth.',
           ['Tanks or tractors = which goods to make', 'A choice between outputs is allocation'],
           '(c) what to produce'),
        note='They arise in every economy, rich or poor, planned or market, because resources are scarce with alternative uses.'))

    cite('A State government is deciding', 'medical college or an airport', 'tunnel-boring machines or mostly manual labour',
         'free bus passes to students', 'What to produce (allocation of resources between two outputs)',
         'How to produce (capital-intensive vs labour-intensive technique)', 'For whom to produce (distribution of a service)')
    C.append(card('c09-central-case', T[1],
        'Case drill: how do you <b>identify the central problem</b> in a case?',
        ul('Choice between <b>two outputs</b> → <b>what</b> to produce',
           'Choice between <b>machines and labour</b> (technique) → <b>how</b> to produce',
           'Who <b>receives</b> the output (free, subsidised, taxed) → <b>for whom</b> to produce'),
        ex('A State government is deciding (i) whether to build a medical college or an airport, (ii) whether its new metro line should be built with tunnel-boring machines or mostly manual labour, (iii) whether to give free bus passes to students. Identify the central problem in each.',
           ['(i) two possible outputs → allocation', '(ii) machines or labour → technique', '(iii) who gets the service → distribution'],
           '(i) what · (ii) how · (iii) for whom'),
        trap='"Tractors or labourers to harvest wheat?" is HOW, not what. Read the decision being made.'))

    # ---------------- PPC, opportunity cost, MRT ----------------
    cite('production possibility set', 'maximum combinations of two goods that can be produced when the given resources are fully and efficiently used with the given technology',
         'Only two goods are produced', 'Resources are given (fixed in quantity) and fully and efficiently employed', 'Technology is given (constant)',
         'they are not equally efficient in producing both goods', 'PPF and PPC mean the same curve')
    C.append(card('c09-ppc', T[2],
        'Define the <b>production possibility curve</b> (PPC). State its four assumptions.',
        '<div class="lt"><b>PPC</b> = the curve of the <b>maximum</b> combinations of two goods an economy can produce when its <b>given resources</b> are fully and efficiently used with <b>given technology</b>.</div>' +
        ul('<b>Two goods</b> only (wheat and cloth)', '<b>Resources fixed</b> and fully, efficiently employed', '<b>Technology given</b>',
           'Resources can be shifted but are <b>not equally efficient</b> in both goods'),
        ex('Self-test: what is the difference between the production possibility set and the PPC?',
           ['The set = all combinations the economy can produce', 'The frontier = only the maximum ones (resources fully used)'],
           'The PPC is the outer edge (maximum combinations) of the production possibility set'),
        note='PPF and PPC are the same curve. Always label the axes with the two goods and their units.'))

    rows = ''.join(f'<tr><td>{k}</td><td>{w}</td><td>{c}</td><td>{"—" if i == 0 else mrt[i - 1]}</td></tr>'
                   for i, (k, (w, c)) in enumerate(P.items()))
    oc_cd = P['C'][1] - P['D'][1]
    mrt_de = abs(P['E'][1] - P['D'][1]) / abs(P['E'][0] - P['D'][0])
    avg_ad = (P['A'][1] - P['D'][1]) / (P['D'][0] - P['A'][0])
    near(oc_cd, 15); near(mrt_de, 21); near(P['A'][1] - P['D'][1], 27); near(avg_ad, 9)
    cite('Cloth = 75 − 3 × Wheat 2', 'MRT = |ΔCloth ÷ ΔWheat|', 'It equals the slope of the PPC (in absolute value) and is the marginal opportunity cost',
         '(i) C → D: wheat rises 2 → 3, cloth falls 63 → 48', '(ii) D → E: MRT = |27 − 48| ÷ |4 − 3| = 21',
         'cloth falls 75 − 48 = 27 for 3 units of wheat, average = 27 ÷ 3 = 9')
    C.append(card('c09-mrt', T[2],
        'What is the <b>marginal rate of transformation</b> (MRT)? Read it off the wheat–cloth schedule.',
        f'<div class="lt"><b>MRT</b> = |ΔCloth ÷ ΔWheat| = cloth given up per extra unit of wheat = <b>slope</b> of the PPC = <b>marginal opportunity cost</b>.</div>'
        f'<table class="cmp"><tr><th>Pt</th><th>Wheat</th><th>Cloth</th><th>MRT</th></tr>{rows}</table>',
        ex('Schedule A (0, 75), B (1, 72), C (2, 63), D (3, 48), E (4, 27), F (5, 0), wheat in thousand tonnes, cloth in lakh metres. Find (i) the opportunity cost of moving from C to D, (ii) the MRT between D and E, (iii) the average opportunity cost of wheat from A to D.',
           [f'(i) cloth falls {P["C"][1]} → {P["D"][1]}: {g(oc_cd)} lakh metres for the 3rd unit of wheat',
            f'(ii) MRT = |{P["E"][1]} − {P["D"][1]}| ÷ |4 − 3| = {g(mrt_de)}',
            f'(iii) cloth falls {P["A"][1]} − {P["D"][1]} = {P["A"][1] - P["D"][1]} for 3 units of wheat → {P["A"][1] - P["D"][1]} ÷ 3 = {g(avg_ad)}'],
           f'(i) {g(oc_cd)} lakh m · (ii) {g(mrt_de)} · (iii) {g(avg_ad)} lakh m per thousand tonnes'),
        note='Each extra unit of wheat costs more cloth than the one before: 3, 9, 15, 21, 27.',
        fig=h.fig(N, 0, 'Fig 9.1')))

    x_gain, y_loss = 2, 10
    mcq_mrt = y_loss / x_gain
    near(mcq_mrt, 5)
    cite('If producing 2 more units of X requires giving up 10 units of Y, the MRT is', '(a) 2 (b) 5 (c) 10 (d) 20. Ans (b)')
    cite('The opportunity cost of a choice is the value of the next best alternative given up', 'It is also called economic cost')
    C.append(card('c09-oc', T[2],
        'What is <b>opportunity cost</b>? How is it read on a PPC?',
        '<div class="lt"><b>Opportunity cost</b> = the value of the <b>next best alternative</b> given up (only the best one, not the sum). Also called <b>economic cost</b>.</div>' +
        ul('On the PPC: the opportunity cost of one more unit of wheat = the <b>cloth sacrificed</b>',
           'MRT = opportunity cost <b>per extra unit</b>: |ΔY ÷ ΔX|'),
        ex('If producing 2 more units of X requires giving up 10 units of Y, the MRT is (a) 2 (b) 5 (c) 10 (d) 20.',
           [f'MRT = |ΔY ÷ ΔX| = {y_loss} ÷ {x_gain}', f'= {g(mcq_mrt)} units of Y per unit of X'],
           f'(b) {g(mcq_mrt)}'),
        trap='Opportunity cost counts only the next best alternative, never the total of all of them.'))

    job, shop, months = 8000, 5000, 24
    cite('Nithya', 'part-time job paying ₹8,000 a month', 'worth ₹5,000 a month', 'two-year coaching course', '₹1,92,000 over 2 years', 'not ₹13,000')
    near(job * months, 192000); near(job + shop, 13000)
    C.append(card('c09-oc-case', T[2],
        'Case drill: how do you find the <b>opportunity cost</b> of a person\'s choice?',
        ul('<b>List</b> the alternatives that were <b>not</b> chosen', 'Pick the <b>best</b> (most valuable) one',
           'Its value is the opportunity cost; <b>do not add</b> the others'),
        ex('Nithya can (a) join a two-year coaching course, (b) take a part-time job paying ₹8,000 a month, or (c) help in her family shop, worth ₹5,000 a month. She chooses coaching. What is the opportunity cost?',
           ['Forgone: the job (₹8,000) and the shop (₹5,000)', f'Best forgone = the job: {rs(job, 0)} a month = {rs(job * months, 0)} over {months} months',
            f'Not {rs(job + shop, 0)}: only the next best alternative counts'],
           f'{rs(job, 0)} a month ({rs(job * months, 0)} over 2 years)'),
        note='It shows scarcity and choice: her time has alternative uses.'))

    cite('Because MRT increases as we produce more of one good', 'MRT rises because resources are not equally efficient in producing both goods',
         'A straight-line PPC means constant MRT', 'The PPC slopes downward because more of one good means less of the other (scarcity)')
    cite('A: The PPC is concave to the origin. R: Resources are not equally efficient in the production of all goods, so MRT increases. Ans (a)')
    C.append(card('c09-concave', T[2],
        'Why does the PPC <b>slope downward</b>, and why is it <b>concave</b> to the origin?',
        ul('<b>Slopes down</b>: more of one good means less of the other (scarcity)',
           '<b>Concave</b>: MRT <b>rises</b> as more wheat is produced (3, 9, 15, 21, 27)',
           'MRT rises because resources are <b>not equally efficient</b> in both goods: the resources best at wheat move first; later ones are weavers and looms, so ever more cloth is given up',
           '<b>Straight line</b> = constant MRT (all resources equally efficient: rare)'),
        ex('A: The PPC is concave to the origin. R: Resources are not equally efficient in the production of all goods, so MRT increases. ' + AR,
           ['A is true', 'R is true and is the reason the slope keeps rising'],
           '(a)'),
        note='3-mark answer: rising MRT → because resources are not equally efficient → example of fertile land first, then weavers.'))

    butter = [0, 10, 20, 30, 40]; guns = [50, 45, 35, 20, 0]
    given_up = [guns[i - 1] - guns[i] for i in range(1, 5)]
    per_unit = [x / 10 for x in given_up]
    for v, pr in zip(given_up, (5, 10, 15, 20)): near(v, pr)
    for v, pr in zip(per_unit, (0.5, 1, 1.5, 2)): near(v, pr)
    max_g20 = guns[butter.index(20)]
    near(max_g20, 35); near(max_g20 - 30, 5)
    cite('(0 B, 50 G), (10, 45), (20, 35), (30, 20), (40, 0)', 'Guns given up per 10 units of butter: 5, 10, 15, 20',
         'MRT per unit of butter = 0.5, 1, 1.5, 2', 'At 20 B the maximum is 35 G, so (20, 30) lies inside the PPC')
    C.append(card('c09-mrt-case', T[2],
        'A PPC schedule is given in steps of 10 units. How do you get the MRT <b>per unit</b> and test a point for efficiency?',
        ul('<b>Give-up per step</b> = fall in Y between two rows', '<b>MRT per unit</b> = fall in Y ÷ rise in X',
           '<b>Rising</b> MRT → concave PPC', '<b>Point test</b>: compare its Y with the maximum Y at the same X: less = inside (inefficient), more = outside'),
        ex('Butter–guns: (0, 50), (10, 45), (20, 35), (30, 20), (40, 0). (i) MRT at each step? (ii) Shape? (iii) Is (20 B, 30 G) efficient?',
           [f'(i) guns given up per 10 butter: {", ".join(g(x) for x in given_up)} → per unit {", ".join(g(x) for x in per_unit)}',
            '(ii) MRT rises → concave to the origin',
            f'(iii) at 20 B the maximum is {max_g20} G &gt; 30 → inside the PPC'],
           f'MRT {", ".join(g(x) for x in per_unit)} · concave · (20, 30) is inefficient ({max_g20 - 30} guns could be added at no cost)')))

    # ---------------- Points and shifts ----------------
    U, Z, D = (2, 40), (4, 48), P['D']
    max_at_U, max_at_Z = 75 - 3 * U[0] ** 2, 75 - 3 * Z[0] ** 2
    near(max_at_Z, 27); assert U[1] < max_at_U and Z[1] > max_at_Z
    near(D[1] - U[1], 8); near(D[0] - U[0], 1)
    cite('On = efficient, In = idle, Out = impossible (for now)', 'Under-utilisation / inefficiency', 'unemployment, idle factories, wastage',
         'Unattainable with present resources and technology', 'Moving from U to D gives 8 lakh metres more cloth and 1 thousand tonnes more wheat at no sacrifice',
         'at 4 thousand tonnes of wheat the most cloth possible is 27')
    cite('A point inside the PPC shows', '(b) under-utilisation of resources')
    C.append(card('c09-points', T[3],
        'What does a point <b>on</b>, <b>inside</b> and <b>outside</b> the PPC show?',
        ul('<b>On</b> the PPC: resources fully and efficiently used; more of one good only by giving up the other',
           '<b>Inside</b>: under-utilisation: unemployment, idle factories, waste (a lockdown, a strike)',
           '<b>Outside</b>: unattainable with present resources and technology; reachable only if the PPC shifts out') +
        mn('"On = efficient, In = idle, Out = impossible (for now)"'),
        ex(f'On the wheat–cloth PPC, U = {U} and Z = {Z}. Classify them. What is gained by moving from U to D {D}?',
           [f'At wheat {U[0]} the PPC gives {max_at_U} cloth &gt; {U[1]} → U is inside',
            f'At wheat {Z[0]} the PPC gives only {max_at_Z} cloth &lt; {Z[1]} → Z is outside',
            f'U → D: +{D[1] - U[1]} lakh m cloth and +{D[0] - U[0]} thousand tonnes wheat, at no sacrifice'],
           f'U inside (idle resources) · Z unattainable · U → D gains {D[1] - U[1]} cloth and {D[0] - U[0]} wheat'),
        fig=h.fig(N, 1, 'Fig 9.2')))

    cite('Moving from one point to another on the same curve', 'Reallocation of the same resources between the two goods',
         'Change in resources or technology (or their destruction)', 'Opportunity cost (MRT) of the choice',
         'Growth (outward) or decline (inward) of production capacity')
    C.append(card('c09-shift', T[3],
        'Distinguish a <b>movement along</b> the PPC from a <b>shift</b> of the PPC.',
        '<table class="cmp"><tr><th>Basis</th><th>Movement along</th><th>Shift / rotation</th></tr>'
        '<tr><td>Meaning</td><td>Point to point on the same curve (B → D)</td><td>Whole curve moves or swings at one end</td></tr>'
        '<tr><td>Cause</td><td><b>Reallocation</b> of the same resources</td><td>Change in resources or technology</td></tr>'
        '<tr><td>Shows</td><td>Opportunity cost (MRT)</td><td>Growth or decline of capacity</td></tr></table>',
        ex('Self-test: does a fall in unemployment shift the PPC?',
           ['Unemployed resources already exist: the economy is inside the PPC', 'Using them moves it towards the curve; capacity is unchanged'],
           'No; the economy moves from inside towards the PPC')))

    cite('Rightward shift (growth in both goods)', 'Leftward shift (fall in capacity)', 'Rotation (one good only)',
         'Skill India', 'discovery of minerals', 'earthquake, cyclone or flood, war, epidemic', 'high-yielding seeds and drip irrigation',
         'The Green Revolution of the 1960s rotated India\'s PPC on the foodgrain axis')
    cite('A new technology that raises only the output of good X will', '(b) rotate the PPC outward on the X-axis')
    C.append(card('c09-shift-causes', T[3],
        'What makes the PPC <b>shift right</b>, <b>shift left</b> or <b>rotate</b>?',
        ul('<b>Rightward shift</b>: more or better resources / technology for <b>both</b> goods (skilled labour, minerals found, new factories, highways)',
           '<b>Leftward shift</b>: <b>destruction</b> of resources (earthquake, flood, war, epidemic, outflow of skilled workers)',
           '<b>Rotation</b>: technology or resources for <b>one good only</b> (HYV seeds, drip irrigation → wheat axis moves out)'),
        ex('A new technology that raises only the output of good X will (a) shift the PPC parallel outward (b) rotate the PPC outward on the X-axis (c) shift it inward (d) cause a movement along it.',
           ['Only good X gains', 'The X-intercept moves out; the Y-intercept stays'],
           '(b)'),
        note='The Green Revolution of the 1960s rotated India\'s PPC on the foodgrain axis.',
        fig=grid([panel(2, '(a) Rightward'), panel(3, '(b) Leftward'), panel(4, '(c) Rotation: better wheat'), panel(5, '(d) Rotation: better cloth')])))

    cite('After a severe cyclone', 'a new irrigation canal raises wheat output without affecting other industries',
         'PPC shifts leftward (inward)', 'PPC rotates outward on the wheat axis', 'cloth intercept unchanged')
    C.append(card('c09-shift-case', T[3],
        'Case drill: how do you decide the <b>effect of an event</b> on the PPC?',
        ul('Resources <b>destroyed</b> or lost → shift <b>left</b>', 'Resources/technology gained for <b>both</b> goods → shift <b>right</b>',
           'Gained for <b>one</b> good → <b>rotate</b> on that good\'s axis', 'Same resources <b>reallocated</b> → <b>movement along</b>',
           'Resources lying <b>idle</b> → point <b>inside</b>'),
        ex('After a severe cyclone, factories and farmland are damaged and workers migrate out. Elsewhere, a new canal raises wheat output without affecting other industries. Show each effect on the PPC (wheat on X, cloth on Y).',
           ['Cyclone: resources destroyed, labour lost → inward shift', 'Canal: better resources for wheat only → rotation on the wheat axis'],
           'Cyclone: PPC shifts left · canal: PPC rotates out on the wheat axis, cloth intercept unchanged')))

    # ---------------- Planned, market, mixed ----------------
    cite('The government (central authority) plans all important economic activities', 'Social welfare; equitable distribution',
         'Private profit and individual satisfaction', 'Prices fixed or controlled by the authority', 'they act as signals',
         'The former USSR', 'USA comes closest', 'Mainly public (state) ownership', 'Mainly private ownership')
    cite('In a market economy the central problems are solved by', '(b) the price mechanism')
    C.append(card('c09-plan-market', T[4],
        'Compare a <b>centrally planned</b> and a <b>market</b> economy.',
        '<table class="cmp"><tr><th>Basis</th><th>Planned</th><th>Market</th></tr>'
        '<tr><td>Who decides</td><td>Govt / plan</td><td>Buyers &amp; sellers</td></tr>'
        '<tr><td>Ownership</td><td>Mainly public</td><td>Mainly private</td></tr>'
        '<tr><td>Aim</td><td>Welfare, equity</td><td>Profit</td></tr>'
        '<tr><td>Prices</td><td>Fixed by authority</td><td>Free; act as <b>signals</b></td></tr>'
        '<tr><td>Distribution</td><td>More equal</td><td>Can be very unequal</td></tr>'
        '<tr><td>Example</td><td>Former USSR</td><td>USA (closest)</td></tr></table>',
        ex('In a market economy the central problems are solved by (a) the planning authority (b) the price mechanism (c) the RBI (d) NITI Aayog.',
           ['No authority decides in a market economy', 'Prices signal what buyers want and guide producers'],
           '(b) the price mechanism')))

    cite('A market in economics is any arrangement that lets people buy and sell freely', 'a village shandy, a supermarket, a phone call or an app',
         'Adam Smith called this coordination the "invisible hand"', 'In reality all economies are mixed',
         'in 2015 the Planning Commission was replaced by NITI Aayog', 'since the 1991 reforms its role has been reduced')
    cite('A: In a centrally planned economy prices act as signals for producers. R: In a market economy goods are produced for those who can pay. Ans (d)')
    C.append(card('c09-mixed', T[4],
        'What is a <b>market</b>, how does the <b>invisible hand</b> work, and why is India a <b>mixed</b> economy?',
        ul('<b>Market</b>: any arrangement that lets people buy and sell freely: a village shandy, a supermarket, an app (not only a place)',
           '<b>Invisible hand</b> (Adam Smith): buyers want more → price rises → producers make more; prices carry the signals',
           '<b>Mixed</b>: all real economies; markets plus a government that produces some goods and regulates others',
           '<b>India</b>: Five-Year Plans → 1991 reforms → NITI Aayog replaced the Planning Commission in <b>2015</b>'),
        ex('A: In a centrally planned economy prices act as signals for producers. R: In a market economy goods are produced for those who can pay. ' + AR,
           ['A is false: in a planned economy the authority decides; prices are not free signals', 'R is true'],
           '(d)')))

    # ---------------- Positive and normative ----------------
    cite('Studies what is, what was or what will be', 'can be tested', 'Studies what ought to be', 'value judgements',
         'Words like should, ought, better, fair, unfair are clues', '"not a very sharp one"')
    cite('Which is a normative statement?', '(b) Government should reduce GST on medicines')
    C.append(card('c09-posnorm', T[5],
        'Distinguish <b>positive</b> and <b>normative</b> economics.',
        ul('<b>Positive</b>: what <b>is</b>, was or will be; facts and cause–effect; can be <b>tested</b> against data (even if false)',
           '<b>Normative</b>: what <b>ought</b> to be; contains a <b>value judgement</b>; cannot be proved by data',
           '<b>Clue words</b> for normative: should, ought, better, fair, unfair',
           'Linked: to judge a policy (normative) we first need to know what it does (positive)'),
        ex('Which is a normative statement? (a) Inflation in India was below 5% last year (b) Government should reduce GST on medicines (c) A rise in price lowers quantity demanded (d) India\'s GDP grew last year.',
           ['(a), (c), (d) can be checked against data', '(b) says "should": a value judgement'],
           '(b)')))

    sort = [('India\'s population is larger than China\'s.', 'P'), ('The government should give free electricity to all farmers.', 'N'),
            ('If the repo rate is raised, bank loans tend to become costlier.', 'P'), ('Small shops are better for society than large malls.', 'N')]
    cite(*[s for s, _ in sort])
    cite('A: "The government should provide free bus travel for women" is a positive statement. R: Positive statements can be tested against facts. Ans (d)')
    C.append(card('c09-sort', T[5],
        'Sorting drill: how do you tell a positive statement from a normative one?',
        ul('Can it be <b>checked</b> against data or cause–effect? → <b>positive</b>',
           'Does it <b>recommend</b> or <b>judge</b> (should, must, fair, better)? → <b>normative</b>',
           'Truth does not decide: a <b>false</b> but testable statement is still positive'),
        ex('Positive or normative? (i) India\'s population is larger than China\'s. (ii) The government should give free electricity to all farmers. (iii) If the repo rate is raised, bank loans tend to become costlier. (iv) Small shops are better for society than large malls.',
           ['(i) a checkable fact · (iii) cause and effect', '(ii) "should" · (iv) "better": opinions'],
           '(i) P · (ii) N · (iii) P · (iv) N')))

    # ---------------- Micro and macro ----------------
    cite('Also called price theory', 'Also called income and employment theory', 'Individual units (consumer, firm, one market)',
         'Economy as a whole (aggregates)', 'Determination of price and allocation of resources', 'Determination of income, output and employment',
         'Individual demand and supply', 'Aggregate demand and aggregate supply', 'Micro = microscope on one tree · Macro = drone view of the forest')
    cite('Which is studied in macroeconomics?', '(c) national income')
    C.append(card('c09-micro-macro', T[6],
        'Distinguish <b>microeconomics</b> and <b>macroeconomics</b>.',
        '<table class="cmp"><tr><th>Basis</th><th>Micro</th><th>Macro</th></tr>'
        '<tr><td>Studies</td><td>Individual units, one market</td><td>Economy as a whole</td></tr>'
        '<tr><td>Problem</td><td>Price, allocation</td><td>Income, output, employment</td></tr>'
        '<tr><td>Tools</td><td>Individual D &amp; S</td><td>Aggregate D &amp; S</td></tr>'
        '<tr><td>Also called</td><td>Price theory</td><td>Income &amp; employment theory</td></tr>'
        '<tr><td>Example</td><td>Price of tomatoes</td><td>India\'s GDP, CPI inflation</td></tr></table>' +
        mn('"Micro = microscope on one tree · Macro = drone view of the forest"'),
        ex('Which is studied in macroeconomics? (a) price of cotton (b) demand of a household (c) national income (d) cost of a firm.',
           ['(a), (b), (d) are single units or one market', 'National income is an aggregate'],
           '(c) national income'),
        note='They are interdependent: national output = sum of firms\' outputs; inflation changes each household\'s choices.'))

    # ---------------- 🪤 trap cards ----------------
    cite('"Should India use more tractors or more labourers to harvest wheat?" is a problem of how to produce, not "what"')
    C.append(trap('t09-how', T[1],
        work('"Should India use more tractors or more labourers to harvest wheat?" Which central problem is this?',
             ['It is about how much wheat India gets', 'Deciding outputs is "what to produce"', 'Answer: what to produce']),
        'The output (wheat) is already decided; the choice is between machines and labour, i.e. the technique.',
        '<b>How to produce</b> (capital-intensive vs labour-intensive technique). "More wheat or more cloth?" would be what.'))

    cite('Unemployment does not shift the PPC — it puts the economy at a point inside it',
         'A: Unemployment shifts the PPC to the left. R: Unemployment means resources are not fully utilised. Ans (d)')
    C.append(trap('t09-unemp', T[3],
        work('Show large-scale unemployment on the PPC.',
             ['Unemployment means fewer resources are being used', 'Fewer resources → less output', 'Answer: the PPC shifts to the left']),
        'The resources still exist; they are only idle. The curve stays where it is and the economy sits inside it.',
        'A point <b>inside</b> the PPC (like U). The PPC shifts left only when resources are <b>destroyed</b> (cyclone, war, epidemic).'))

    cite('A government scheme that only reallocates existing resources (e.g. more land to cotton, less to wheat) is a movement along the PPC')
    C.append(trap('t09-realloc', T[3],
        work('The government moves land from wheat to cotton. What happens to the PPC?',
             ['More cotton is now produced', 'A change in output means the PPC changes', 'Answer: the PPC rotates outward on the cotton axis']),
        'No resource or technology was added: the same land is only reallocated between the goods.',
        'A <b>movement along</b> the same PPC (towards more cotton, less wheat). Only a change in resources or technology shifts or rotates it.'))

    cite('A false statement can still be positive', '"The Earth\'s population is 2 billion" is positive and false')
    C.append(trap('t09-false', T[5],
        work('Classify: "The Earth\'s population is 2 billion."',
             ['The statement is not true', 'A positive statement states facts', 'Answer: normative']),
        'Positive means testable, not true. A wrong but checkable statement is still positive.',
        '<b>Positive</b> (and false): it can be checked against data and contains no value judgement.'))

    cite('"Industry" is still micro (one industry, not the whole economy)')
    C.append(trap('t09-industry', T[6],
        work('Is the study of wages in India\'s IT industry micro or macro?',
             ['The IT industry employs lakhs of people', 'Large totals are studied in macroeconomics', 'Answer: macroeconomics']),
        'Size does not decide: one industry is still one market, not the economy as a whole.',
        '<b>Microeconomics</b>: one industry\'s wages. Total employment or the general price level would be macro.'))

    near(job + shop, 13000)
    C.append(trap('t09-oc', T[2],
        work('Nithya gives up a job paying ₹8,000 a month and family-shop work worth ₹5,000 a month to attend coaching. Opportunity cost?',
             ['Alternatives given up: ₹8,000 and ₹5,000', f'Opportunity cost = 8,000 + 5,000 = {rs(job + shop, 0)} a month']),
        'Opportunity cost is the value of only the next best alternative, not the sum of all alternatives.',
        f'Next best = the job: <b>{rs(job, 0)} a month</b> ({rs(job * months, 0)} over 2 years).'))

    return C
