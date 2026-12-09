"""Ch 6 Social Responsibilities of Business and Business Ethics: revision cards. A theory chapter, so every fact on a card is tied to
the verified Notes (Business-Studies/src/frag/ch06_detail.html) with h.cite(...): the build stops if a name, list item, figure or
answer is not in the Notes. The only calculation (the CSR spend of Vaigai Textiles under Section 135) is computed here and tied to
the printed figures with h.near. Sample questions are the Notes' own MCQs, Assertion–Reason items and cases; trap cards come from
the Notes' Trap boxes and book notes."""

CH = 6
TITLE = 'Social Responsibilities of Business and Business Ethics'
UNIT = '6'
TOPICS = [
    ('Concept: social vs legal responsibility', '6-2-concept-of-social-responsibility'),
    ('Case for and against', '6-3-1-arguments-for-social-responsibility-the-ca'),
    ('Forces behind social responsibility', '6-3-3-reality-forces-that-made-business-accept-s'),
    ('Kinds of social responsibility', '6-4-kinds-of-social-responsibility'),
    ('Interest groups and CSR', '6-5-social-responsibility-towards-different-inte'),
    ('Environment and pollution', '6-6-business-and-environmental-protection'),
    ('Pollution control: need and role of business', '6-6-2-need-for-pollution-control'),
    ('Business ethics', '6-7-business-ethics'),
]

GAPS = {
    'c06-concept': '<b>objectives and values</b>',
    'c06-against': '<b>Burden on consumers</b>',
    'c06-kinds': '<b>Discretionary</b>',
    'c06-csr': '<b>2 %</b>',
    'c06-env': '<b>assimilation capacity</b>',
    'c06-elements': '<b>Compliance mechanisms</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tbl(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work = h.card, h.ex, h.trap, h.work
    N = 'ch06_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Concept ----------------
    cite('obligation to take those decisions and perform those actions which are desirable in terms of the objectives and values of our society',
         'adulterated goods', 'misleading advertisements', 'not paying taxes due', 'exploiting workers', 'bribing officials',
         'Supplying good-quality goods', 'healthy working conditions', 'paying taxes honestly', 'installing pollution-control devices',
         'attending sincerely to customer complaints',
         'Social responsibility is wider than legal responsibility because it includes', '(b) voluntary obligations not covered by law', 'Ans (b)')
    C.append(card('c06-concept', T[0],
        'Define <b>social responsibility</b> of business. Give socially desirable and undesirable practices.',
        '<div class="lt"><b>Social responsibility</b> = the obligation of business to take decisions and perform actions that are desirable in terms of the <b>objectives and values</b> of society (along with earning profit).</div>' +
        ul('<b>Desirable</b>: good-quality goods, healthy working conditions, honest taxes, pollution-control devices, sincere handling of complaints',
           '<b>Undesirable</b>: adulteration, misleading ads, tax evasion, pollution, exploiting workers, bribing officials'),
        ex('Social responsibility is wider than legal responsibility because it includes (a) only legal duties (b) voluntary obligations not covered by law (c) paying taxes (d) earning profit.',
           ['Legal duties are only a part of it', 'It adds voluntary obligations beyond the law'],
           '(b)'),
        note='A responsible business, like a responsible citizen, cares about the effect of its actions on others.'))

    cite('Obligations laid down by law only', 'Wider — includes legal responsibility', 'Has an element of voluntary action',
         'Compulsory — mere compliance with the law', 'Values, ethics and expectations of society', 'Acts, rules and regulations',
         'No legal penalty; loss of public goodwill', 'Fine, penalty or other legal action',
         'A: Social responsibility is broader than legal responsibility. R: Social responsibility includes a voluntary element over and above what the law requires. Ans (a)')
    C.append(card('c06-sl', T[0],
        'Distinguish <b>social responsibility</b> from <b>legal responsibility</b>.',
        tbl(['Basis', 'Social', 'Legal'],
            [('Scope', 'Wider: includes legal', 'Narrower: a part'), ('Nature', 'Voluntary element', 'Compulsory'),
             ('Basis', 'Society\'s values, ethics', 'Acts, rules'), ('If ignored', 'Goodwill lost', 'Fine, legal action'),
             ('Example', 'Plants trees, runs a free school', 'Pays GST, follows pollution norms')]),
        ex('A: Social responsibility is broader than legal responsibility. R: Social responsibility includes a voluntary element over and above what the law requires. ' + AR,
           ['A is true', 'R is true and is the reason it is broader'],
           '(a)')))

    # ---------------- Case for and against ----------------
    cite('Just Like A Monkey, Raju Climbs Big Hills', 'Justification for existence and growth', 'Long-term interest of the firm',
         'Avoidance of government regulation', 'Maintenance of society', 'Availability of resources with business', 'Converting problems into opportunities',
         'Better environment for doing business', 'Holding business responsible for social problems',
         'we created part of the dust and traffic problem in this region', 'our own plant will not be safe',
         'we already have the trainers, money and experience', '(i) Holding business responsible for social problems', '(ii) Maintenance of society',
         '(iii) Availability of resources with business')
    C.append(card('c06-for', T[1],
        'State the <b>eight arguments for</b> social responsibility.',
        ul('<b>Justification</b> for existence and growth: profit is the reward for serving people', '<b>Long-term interest</b> of the firm: public image',
           '<b>Avoidance</b> of government regulation', '<b>Maintenance</b> of society: laws cannot cover everything',
           '<b>Resources</b> with business: money, talent, experience', '<b>Converting problems</b> into opportunities (waste recycling)',
           '<b>Better environment</b> for doing business', '<b>Holding business responsible</b>: it caused some problems') +
        mn('"Just Like A Monkey, Raju Climbs Big Hills"'),
        ex('Mr Bhatia says his steel firm should run skill centres because (i) "we created part of the dust and traffic problem", (ii) "if young people stay jobless and angry, our plant will not be safe", (iii) "we already have the trainers, money and experience". Identify the arguments.',
           ['(i) business caused the problem → holding business responsible', '(ii) anti-social activity hurts business → maintenance of society',
            '(iii) trainers, money, experience → resources with business'],
           '(i) holding business responsible · (ii) maintenance of society · (iii) resources with business')))

    cite('A: Assuming social responsibility helps business avoid government regulation. R: When business acts responsibly on its own, the need for new laws reduces. Ans (a)',
         '"Business has a pool of managerial talent and capital to solve social problems." This argument is', '(b) availability of resources with business')
    C.append(card('c06-for2', T[1],
        'Explain three arguments for social responsibility: <b>avoidance of regulation</b>, <b>resources with business</b>, <b>converting problems into opportunities</b>.',
        ul('<b>Avoidance of government regulation</b>: regulations limit freedom; acting responsibly on its own reduces the need for new laws',
           '<b>Availability of resources</b>: business has money, managerial talent and organising experience to solve social problems',
           '<b>Converting problems into opportunities</b>: it can turn social problems into profitable deals (waste recycling as a business)'),
        ex('A: Assuming social responsibility helps business avoid government regulation. R: When business acts responsibly on its own, the need for new laws reduces. ' + AR,
           ['A is true', 'R is true and explains A'],
           '(a)'),
        note='MCQ: "a pool of managerial talent and capital to solve social problems" = availability of resources (b).'))

    cite('Profit Burdens Lack Lots', 'Violation of profit maximisation', 'Burden on consumers', 'Lack of social skills', 'Lack of broad public support',
         '"Pollution-control costs will be passed on to buyers as higher prices." This is an argument', '(b) against — burden on consumers')
    C.append(card('c06-against', T[1],
        'State the <b>four arguments against</b> social responsibility.',
        ul('<b>Violation of profit maximisation</b>: business exists only to maximise profit', '<b>Burden on consumers</b>: costs passed on as higher prices',
           '<b>Lack of social skills</b>: specialised agencies should solve social problems', '<b>Lack of broad public support</b>: the public will not cooperate') +
        mn('"Profit Burdens Lack Lots"'),
        ex('"Pollution-control costs will be passed on to buyers as higher prices." This is an argument (a) for — better environment (b) against — burden on consumers (c) against — lack of social skills (d) for — maintenance of society.',
           ['Higher prices hurt buyers', 'That is an argument against: burden on consumers'],
           '(b)')))

    # ---------------- Forces ----------------
    forces = ['<b>Threat of public regulation</b> by welfare-state governments', '<b>Labour movement</b>: ended "hire and fire"',
              '<b>Consumer consciousness</b>: caveat emptor → "customer is king"', '<b>Social standards</b>: profit is legitimate only if social needs are served',
              '<b>Business education</b>: more sensitive people', '<b>Social and business interests</b> are complementary',
              '<b>Professional managers</b> satisfy many interest groups']
    cite('The Lion Can Smell Every Single Prey', 'Threat of public regulation', 'Pressure of labour movement', 'Impact of consumer consciousness',
         'Development of social standards', 'Development of business education', 'Social interest and business interest are linked',
         'Development of a professional managerial class', 'socio-economic institution', 'The principle that replaced "caveat emptor" is', '(b) customer is king')
    C.append(card('c06-forces', T[2],
        'What <b>forces</b> made business accept social responsibility?',
        ul(*forces) + mn('"The Lion Can Smell Every Single Prey"'),
        ex('The principle that replaced "caveat emptor" is (a) let the seller beware (b) customer is king (c) profit first (d) hire and fire.',
           ['Caveat emptor = "let the buyer beware"', 'Aware consumers now hold the power'],
           '(b) customer is king'),
        note='Conclusion: business is now a socio-economic institution, not just an occupation.'))

    # ---------------- Kinds ----------------
    cite('Every Lion Eats Daily', 'Economic', 'Legal', 'Ethical', 'Discretionary', 'Little discretion', 'behaviour society expects but the law does not require',
         'Purely voluntary obligations', 'Donations to schools; help to flood or earthquake victims',
         'Helping flood victims with free food packets is ______ responsibility.', '(d) discretionary', 'Ans (d)')
    C.append(card('c06-kinds', T[3],
        'What are the <b>four kinds</b> of social responsibility (bottom to top)?',
        tbl(['Kind', 'Meaning', 'Example'],
            [('<b>Economic</b>', 'Produce what society wants, at a profit; little discretion', 'Fresh bread daily, at a profit'),
             ('<b>Legal</b>', 'Obey the laws of the land', 'Minimum wages, food-safety rules'),
             ('<b>Ethical</b>', 'Expected by society, not required by law', 'Ads respecting religious feelings'),
             ('<b>Discretionary</b>', 'Purely voluntary', 'Donations; flood relief')]) +
        mn('"Every Lion Eats Daily": economic (must) · legal (must) · ethical (should) · discretionary (may)'),
        ex('Helping flood victims with free food packets is ______ responsibility. (a) economic (b) legal (c) ethical (d) discretionary.',
           ['No law requires it and it is not a general expectation', 'Purely voluntary → discretionary'],
           '(d) discretionary'),
        note='Book note: NCERT\'s line on "safeguarding capital by avoiding speculation" is a duty to owners, not discretionary.',
        fig=h.fig(N, 0, 'Carroll')))

    cite('A: Economic responsibility leaves the business a lot of discretion. R: The primary social responsibility of a business is economic. Ans (d)',
         'Advertising that respects people\'s religious sentiments, though no law requires it, is ______ responsibility.', '(c) ethical',
         'Which kind of social responsibility has "little discretion"? Economic responsibility.')
    C.append(card('c06-kinds2', T[3],
        'Case drill: how do you tell <b>economic, legal, ethical and discretionary</b> responsibility apart?',
        ul('Making and selling what society wants at a profit → <b>economic</b> (little discretion)', 'Required by an Act or rule (taxes, minimum wage) → <b>legal</b>',
           'Expected by society but not in any law → <b>ethical</b>', 'Purely voluntary gift or help → <b>discretionary</b>'),
        ex('A: Economic responsibility leaves the business a lot of discretion. R: The primary social responsibility of a business is economic. ' + AR,
           ['R is true: economic responsibility is the base of the pyramid', 'A is false: it leaves LITTLE discretion'],
           '(d)'),
        note='MCQ: advertising that respects religious sentiments, though no law requires it = ethical (c).'))

    # ---------------- Interest groups ----------------
    grp = [('Owners / investors', 'Fair return · safety of investment · regular, accurate, full information'),
           ('Workers', 'Meaningful work · good conditions · right to form unions · fair wage'),
           ('Consumers', 'Right quality and quantity at fair prices · no adulteration · honest ads · information'),
           ('Government', 'Obey laws · pay taxes regularly and honestly · good citizen'),
           ('Community', 'Accepted values · protect the environment · proper image')]
    cite('Our Workers Care, Government Counts', 'A fair return on their capital', 'safety of their investment', 'regular, accurate and full information',
         'Opportunities for meaningful work', 'respect for their democratic right to form unions', 'a fair wage and a fair deal',
         'Right quality and quantity at reasonable prices', 'no misleading or dishonest advertising', 'the right to information',
         'pay taxes regularly and honestly', 'protect the natural environment', 'Kaveri Agro Foods', 'prints full nutrition details',
         'lets them form a workers\' committee', 'mails shareholders a frank report on sales, debts and expansion plans', 'adopted the village pond')
    C.append(card('c06-groups', T[4],
        'State the responsibilities of business towards its <b>five interest groups</b>.',
        tbl(['Group', 'Responsibilities'], grp) + mn('"Our Workers Care, Government Counts"'),
        ex('"Kaveri Agro Foods" prints full nutrition details and never uses cheaper oil than declared; pays packers above minimum wage and lets them form a committee; '
           'mails shareholders a frank quarterly report; treats its waste water and has adopted the village pond. Identify the interest groups.',
           ['Nutrition details, no cheaper oil → consumers', 'Above minimum wage, committee → workers', 'Frank report → shareholders / owners',
            'Waste water treated, pond adopted → community'],
           'Consumers · workers · shareholders · community')))

    cite('Providing regular, accurate and full information about the company\'s working is a responsibility towards', '(b) shareholders',
         'Respecting workers\' right to form unions is a responsibility towards', 'right working conditions to win cooperation',
         'precautions against adulteration', 'poor quality, poor service and discourtesy')
    C.append(card('c06-groups2', T[4],
        'Explain the responsibilities of business towards <b>owners</b>, <b>workers</b> and <b>consumers</b>.',
        ul('<b>Owners / investors</b>: fair return; safety of investment (no speculation); regular, accurate, full information',
           '<b>Workers</b>: meaningful work; right working conditions; respect for the right to form unions; fair wage and fair deal',
           '<b>Consumers</b>: right quality and quantity at reasonable prices; no adulteration or discourtesy; no misleading ads; right to information'),
        ex('Providing regular, accurate and full information about the company\'s working is a responsibility towards (a) consumers (b) shareholders (c) workers (d) community.',
           ['Information about working and growth plans is owed to those who invested', 'They are the shareholders'],
           '(b) shareholders'),
        note='MCQ: respecting workers\' right to form unions = responsibility towards workers (b).'))

    p3 = [12, 9, 15]
    avg = h.near(sum(p3) / 3, 12)
    spend_cr = 0.02 * avg
    spend_lakh = h.near(spend_cr * 100, 24)
    cite('net worth ₹500 crore or more', 'turnover ₹1,000 crore or more', 'net profit ₹5 crore or more', 'at least 2 % of its average net profit',
         'Schedule VII', 'if the amount to be spent is ₹50 lakh or less', 'no committee is needed', 'contributions to political parties',
         'Unspent CSR Account within 30 days', 'net profits of ₹12 crore, ₹9 crore and ₹15 crore', '2 % × ₹12 crore = ₹24 lakh',
         'it is Section 135 of the Companies Act, 2013')
    C.append(card('c06-csr', T[4],
        'Beyond the book: what does <b>Section 135</b> of the Companies Act, 2013 require on CSR?',
        ul('<b>Who</b>: in the preceding year, net worth ≥ ₹500 crore <i>or</i> turnover ≥ ₹1,000 crore <i>or</i> net profit ≥ ₹5 crore (any one)',
           '<b>How much</b>: at least <b>2 %</b> of the average net profit of the three preceding years',
           '<b>Where</b>: Schedule VII activities (hunger, health, education, environment, heritage, rural development, disaster relief …)',
           '<b>Committee</b>: not needed if the spend is ₹50 lakh or less',
           '<b>Not CSR</b>: only-employee benefits, normal business, political contributions'),
        ex(f'"Vaigai Textiles Ltd" had net profits of ₹{p3[0]} crore, ₹{p3[1]} crore and ₹{p3[2]} crore in the last three years. Must it spend on CSR? How much? Does it need a CSR committee?',
           [f'Last year ₹{p3[2]} crore ≥ ₹5 crore → yes, it qualifies', f'Average = ({p3[0]} + {p3[1]} + {p3[2]}) ÷ 3 = ₹{h.g(avg)} crore',
            f'2 % × ₹{h.g(avg)} crore = ₹{h.g(spend_lakh)} lakh ≤ ₹50 lakh → no committee'],
           f'Yes; ₹{h.g(spend_lakh)} lakh; no committee needed'),
        note='Book slip: NCERT says "Clause 135" and "encourages"; it is Section 135 and spending is a legal obligation.'))

    # ---------------- Environment ----------------
    cite('The totality of man\'s surroundings — both natural and man-made', 'The injection of harmful substances into the environment',
         'assimilation capacity', 'Industry is a major generator of waste in both quantity and toxicity',
         'Pollution is mainly the result of', '(b) industrial production')
    C.append(card('c06-env', T[5],
        'Define <b>environment</b> and <b>pollution</b>. Why does pollution arise?',
        ul('<b>Environment</b> = the totality of man\'s surroundings, natural (land, water, air, plants, animals) and man-made (heritage, institutions, people)',
           '<b>Pollution</b> = the injection of harmful substances into the environment',
           'It arises because the environment has a limited <b>assimilation capacity</b>; toxic wastes cannot be absorbed at all',
           '<b>Industry</b> is a major source, in quantity and in toxicity'),
        ex('Pollution is mainly the result of (a) agriculture only (b) industrial production (c) consumers only (d) tourism.',
           ['All sectors create waste', 'Industry is the major generator, in quantity and toxicity'],
           '(b) industrial production')))

    cite('Carbon monoxide and other exhaust from vehicles', 'Dumping chemicals and waste into rivers, streams and lakes', 'Dumping toxic waste on land',
         'Land becomes unfit for farming or plantation', 'Running factories and vehicles', 'hearing loss, heart malfunction, mental disorders',
         'Hearing loss and heart malfunction are linked to', '(c) noise pollution', 'Ans (c)')
    C.append(card('c06-ptypes', T[5],
        'Name the <b>four types of pollution</b>, their business causes and their harm.',
        tbl(['Type', 'Business cause', 'Harm'],
            [('Air', 'Vehicle exhaust, factory smoke', 'Breathing and heart problems'), ('Water', 'Chemicals dumped in rivers, lakes', 'Fish die; threat to life'),
             ('Land', 'Toxic waste dumped', 'Unfit for farming'), ('Noise', 'Factories, vehicles', 'Hearing loss, heart, mental disorders')]),
        ex('Hearing loss and heart malfunction are linked to (a) land pollution (b) water pollution (c) noise pollution (d) none.',
           ['Noise is more than an annoyance', 'It causes hearing loss, heart malfunction, mental disorders'],
           '(c) noise pollution'),
        trap='Do not write that the ozone hole causes global warming: CFCs vs greenhouse gases.'))

    laws = [('Wildlife (Protection) Act', '1972'), ('Water (Prevention and Control of Pollution) Act', '1974'), ('Forest (Conservation) Act', '1980'),
            ('Air (Prevention and Control of Pollution) Act', '1981'), ('Environment (Protection) Act', '1986')]
    cite(*[f'{a}, {y}' for a, y in laws], 'The NCERT box prints the Air Act as "1974"', 'Ministry of Environment, Forest and Climate Change')
    C.append(card('c06-laws', T[5],
        'Name the main <b>environment laws</b> of India with their years.',
        tbl(['Act', 'Year'], [(a, f'<b>{y}</b>') for a, y in laws]),
        ex('The NCERT box prints the Air Act as "1974". What is the correct year?',
           ['1974 is the Water Act', 'The Air (Prevention and Control of Pollution) Act came in 1981'],
           '1981 (the book prints 1974)'),
        note='The Forest (Conservation) Act was renamed in 2023; the Department of Environment is now the MoEF&amp;CC.'))

    # ---------------- Pollution control: need, role ----------------
    cite('Healthy Lungs Cost Pure Sense', 'Reduction of health hazards', 'Reduced risk of liability', 'Cost savings', 'Improved public image',
         'Other social benefits', 'Narmada Tanneries', 'workers had skin and lung problems; now complaints are down',
         'afraid of being made to pay damages to farmers downstream', 'our chemical bill fell by 12 %', 'a newspaper called us a model tannery')
    C.append(card('c06-need', T[6],
        'Why do enterprises need <b>pollution control</b>? State five reasons.',
        ul('<b>Health hazards</b> reduced: cancer, heart and lung problems', '<b>Liability</b> risk reduced: no compensation to people harmed',
           '<b>Cost savings</b>: less waste, disposal and cleaning cost', '<b>Public image</b> improved', '<b>Social benefits</b>: clearer visibility, cleaner buildings') +
        mn('"Healthy Lungs Cost Pure Sense"'),
        ex('"Narmada Tanneries" installed a chrome-recovery plant: workers\' skin and lung complaints are down; it feared paying damages to farmers downstream; its chemical bill fell by 12 %; a newspaper called it a model tannery. State the reasons.',
           ['Complaints down → health hazards · damages to farmers → liability risk', 'Chemical bill fell → cost savings', '"model tannery" → public image'],
           'Health, liability, cost savings, public image'),
        note='A–R: pollution control saves cost because poor technology creates more waste: (a).'))

    cite('Top Students Practise Laws, Plant Trees Everywhere', 'Top management commitment', 'Commitment shared throughout the enterprise',
         'Clear-cut policies and programmes', 'Complying with laws and regulations', 'Participating in government programmes',
         'Periodic assessment of pollution-control programmes', 'Educating suppliers, dealers and customers', 'prevent pollution at the source',
         'A: Business should take the lead in protecting the environment. R: Noise pollution can cause loss of hearing. Ans (b)',
         'The reason for pollution control is', '(b) reduced risk of liability')
    C.append(card('c06-role', T[6],
        'What <b>steps</b> can a business take to protect the environment?',
        ul('<b>Top management commitment</b> to a culture of protection', '<b>Commitment shared</b> by all divisions and employees',
           '<b>Clear policies</b>: good raw materials, superior technology, waste treatment, training', '<b>Comply with laws</b>',
           '<b>Participate</b> in government programmes (rivers, trees)', '<b>Periodic assessment</b> of costs and benefits',
           '<b>Educate</b> suppliers, dealers, customers') +
        mn('"Top Students Practise Laws, Plant Trees Everywhere"'),
        ex('A: Business should take the lead in protecting the environment. R: Noise pollution can cause loss of hearing. ' + AR,
           ['A is true: business has resources and can prevent pollution at the source', 'R is true but has nothing to do with why business should lead'],
           '(b)'),
        note='MCQ: installing effluent treatment to avoid paying villagers compensation = reduced risk of liability (b).'))

    # ---------------- Business ethics ----------------
    cite('From the Greek ethos', 'what is right and what is wrong in human behaviour', 'goes beyond obeying laws',
         'socially determined moral principles which should govern business activities', 'charging fair prices', 'using fair weights and measures',
         'treating workers fairly', 'earning reasonable (not excessive) profits', 'ethical business is good business',
         'The word "ethics" comes from the Greek word', '(b) ethos',
         'A: Ethical behaviour means simply obeying the law. R: Ethical behaviour goes beyond laws and government regulations. Ans (d)')
    C.append(card('c06-ethics', T[7],
        'Define <b>ethics</b> and <b>business ethics</b>. Give examples.',
        ul('<b>Ethics</b> (Greek <i>ethos</i>): what is right and wrong in human behaviour by standards society approves; goes <b>beyond the law</b>',
           '<b>Business ethics</b> = the socially determined moral principles that should govern business activities',
           '<b>Examples</b>: fair prices, fair weights and measures, fair treatment of workers, reasonable profits',
           '"<b>Ethical business is good business</b>": image, trust, long-run success'),
        ex('A: Ethical behaviour means simply obeying the law. R: Ethical behaviour goes beyond laws and government regulations. ' + AR,
           ['R is true', 'So ethics is more than obeying the law: A is false'],
           '(d)'),
        note='MCQ: "ethics" comes from the Greek word ethos (b).'))

    cite('The Principal Checks Every Mark', 'Top management commitment', 'Publication of a "code"', 'Establishment of compliance mechanisms',
         'Involving employees at all levels', 'Measuring results', 'Sahyadri Pharma', 'no sale is worth a bribe',
         'printed a 12-page booklet on honesty, product safety and fair marketing', 'anonymous helpline for reporting wrongdoing',
         'each department formed a small group to discuss the booklet', 'audits compliance and the board discusses the findings')
    C.append(card('c06-elements', T[7],
        'State the <b>five elements</b> of business ethics, in order.',
        ul('<b>Top management commitment</b>: leaders set the example', '<b>Publication of a code</b>: written principles for the whole organisation',
           '<b>Compliance mechanisms</b>: hiring, training, audits, reporting helplines', '<b>Involving employees</b> at all levels',
           '<b>Measuring results</b>: audit compliance, then discuss') +
        mn('"The Principal Checks Every Mark"'),
        ex('"Sahyadri Pharma": the MD tells all staff "no sale is worth a bribe"; it prints a 12-page booklet on honesty and fair marketing; starts an anonymous helpline; each department discusses the booklet; an internal team audits compliance and the board discusses it. Identify the elements.',
           ['MD\'s message → top management commitment · booklet → code', 'Helpline → compliance mechanism · department groups → employees involved',
            'Audit + board discussion → measuring results'],
           'All five elements, in order')))

    cite('basic honesty and obeying laws', 'product safety and quality', 'health and safety at work', 'conflicts of interest', 'financial reporting',
         'Paying attention to values while recruiting and auditing performance regularly are examples of', '(b) compliance mechanisms',
         'Be trustworthy', 'have respect for others', 'be a good citizen')
    C.append(card('c06-code', T[7],
        'What does a <b>code of ethics</b> cover, and what are <b>compliance mechanisms</b>?',
        ul('<b>Code</b> covers: honesty and obeying laws · product safety and quality · health and safety at work · conflicts of interest · employment practices · fair selling · financial reporting',
           '<b>Compliance mechanisms</b>: values considered while hiring · ethics in training · regular compliance audits · confidential helpline to report wrongdoing',
           '<b>Ground rules</b>: be trustworthy, respectful, responsible, fair, caring, a good citizen'),
        ex('Paying attention to values while recruiting and auditing performance regularly are examples of (a) publication of a code (b) compliance mechanisms (c) measuring results (d) top management commitment.',
           ['They make sure actual decisions follow the code', 'That is a compliance mechanism'],
           '(b) compliance mechanisms')))

    # ---------------- 🪤 trap cards ----------------
    h.cite('ch06_cheat', 'Paying taxes = legal, not discretionary', 'donations = discretionary', 'ad respecting sentiments = ethical',
           '"safety of investment" = owners', 'whistle-blower helpline = compliance mechanism, CEO\'s speech = top commitment', 'Air Act is 1981 (book prints 1974)')
    C.append(trap('t06-tax', T[3],
        work('A firm pays its GST honestly and on time. Which kind of social responsibility is this?',
             ['Many firms evade tax', 'Paying honestly is the firm\'s own good choice', 'Answer: discretionary']),
        'Paying taxes is required by law, so it is legal responsibility; discretionary is purely voluntary (donations).',
        '<b>Legal</b> responsibility (and so part of social responsibility). Donations or flood relief would be discretionary.'))

    C.append(trap('t06-ads', T[3],
        work('A firm makes sure its ads respect religious feelings, though no law asks it to. Which kind?',
             ['Ads are governed by advertising rules', 'Following the rules is legal responsibility', 'Answer: legal']),
        'No law requires it, but society expects it: that is ethical responsibility.',
        '<b>Ethical</b> responsibility: expected by society, not required by law.'))

    C.append(trap('t06-safety', T[4],
        work('"The company avoids speculation so that the money invested in it is safe." To whom is this responsibility?',
             ['Safety is about protecting people', 'Consumers need safe products', 'Answer: consumers']),
        'Safety of investment is owed to the owners / investors who put in the capital.',
        '<b>Owners / shareholders / investors</b>: safety of their investment, a fair return, full information.'))

    C.append(trap('t06-code', T[7],
        work('The CEO gives a strong speech to all staff on honesty. Which element of business ethics is it?',
             ['The speech states the firm\'s principles of conduct', 'Principles of conduct make a code', 'Answer: publication of a code']),
        'A speech by the CEO is top management commitment; a code is a written document for the whole organisation.',
        '<b>Top management commitment</b>. A printed booklet of principles would be publication of a code; a helpline would be a compliance mechanism.'))

    cite('the ozone hole was caused mainly by CFCs and similar chemicals', 'global warming mainly by greenhouse gases')
    C.append(trap('t06-ozone', T[5],
        work('How does air pollution cause global warming?',
             ['Factory smoke damages the ozone layer', 'The ozone hole lets heat in', 'Answer: the ozone hole causes global warming']),
        'The ozone hole and global warming are separate: CFCs caused the ozone hole; greenhouse gases cause global warming.',
        'Air pollution from industry is linked to <b>both</b>, but the ozone hole comes mainly from <b>CFCs</b> and global warming mainly from <b>greenhouse gases</b> (CO<sub>2</sub>).'))

    return C
