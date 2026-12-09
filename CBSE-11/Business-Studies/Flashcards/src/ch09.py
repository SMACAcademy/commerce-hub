"""Ch 9 MSME and Business Entrepreneurship: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch09_detail.html, and ch09_cheat.html for its summary lines) with h.cite(...): the build stops if a
name, list item, date or answer is not in the Notes. Every MSME classification on a card (the Notes' practice set, MCQs, A–R and
Case 1) is worked out here by one function from the current limits (1 April 2025) and checked against the category the Notes
print; the adjusted turnovers are tied with h.near.
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and practice questions; trap cards come from the
Notes' Trap boxes and "Classic traps"."""

CH = 9
TITLE = 'MSME and Business Entrepreneurship'
UNIT = '8'
TOPICS = [
    ('MSME definition', '9-2-msme-as-defined-under-the-msmed-act-2006'),
    ('Classifying an enterprise', 'rules-for-classifying-an-enterprise'),
    ('Role of small business in India', '9-3-role-of-small-business-in-india'),
    ('Role in rural India', '9-4-role-of-small-business-in-rural-india'),
    ('NSIC and DIC', '9-6-government-support-nsic-and-dic'),
    ('Entrepreneurship development', '9-7-entrepreneurship-development-ed'),
    ('Start-up India', '9-9-start-up-india-scheme'),
    ('Funding a start-up', '9-10-ways-to-fund-a-start-up'),
    ('Intellectual property rights', '9-11-intellectual-property-rights-ipr-and-entrep'),
    ('Problems of small business (read once)', '9-5-problems-of-small-business-ncert-topic-not-n'),
]

GAPS = {
    'c09-msme': '<b>₹25 crore</b>',
    'c09-rules': '<b>Either</b> limit crossed',
    'c09-nsic': '<b>Single Point Registration</b>',
    'c09-char': '<b>Systematic</b>',
    'c09-recog': '<b>₹200 crore</b>',
    'c09-ipr-types': '<b>life + 60 years</b>',
    'c09-patent': '<b>non-obvious</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')

# MSME limits in ₹ crore: (category, investment in plant & machinery / equipment ≤, turnover ≤)
LIM = [('Micro', 2.5, 10), ('Small', 25, 100), ('Medium', 125, 500)]           # from 1 April 2025 (current)
LIM2020 = [('Micro', 1, 5), ('Small', 10, 50), ('Medium', 50, 250)]           # 1 July 2020, printed in NCERT


def cls(inv, to, lim=LIM):
    """the lowest category whose BOTH limits the enterprise meets ("not more than"); beyond medium → Large"""
    for name, i, t in lim:
        if inv <= i and to <= t:
            return name
    return 'Large'


def why(inv, to):
    """the reason for a classification: which limit of the category below was crossed (or: both micro limits met)"""
    c = cls(inv, to)
    if c == 'Micro':
        return 'both micro limits met'
    k = [n for n, _, _ in LIM].index(c) - 1 if c != 'Large' else 2
    _, i, t = LIM[k]
    return f'Inv &gt; {i:g}' if inv > i else f'TO &gt; {t:g}'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tbl(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work = h.card, h.ex, h.trap, h.work
    N = 'ch09_detail'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite('ch09_cheat', *p)
    cr = lambda x: f'₹{h.g(x)} crore'
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- MSME definition ----------------
    cite('Micro, Small and Medium Enterprises Development (MSMED) Act, 2006', 'composite criterion', 'both the investment limit and the turnover limit',
         'The same limits apply to manufacturing and service enterprises', '₹2.5 crore', '₹10 crore', '₹25 crore', '₹100 crore', '₹125 crore', '₹500 crore',
         'The MSMED Act was passed in', 'Ans (b)', 'about 30% of India\'s GDP', 'about 45% of exports', 'over 99%')
    C.append(card('c09-msme', T[0],
        'How is an <b>MSME</b> defined today? Give the current limits.',
        '<div class="lt">MSMED Act, 2006; from <b>1 April 2025</b> a <b>composite</b> test: investment in plant &amp; machinery / equipment <b>AND</b> turnover, the same for manufacturing and services.</div>' +
        tbl(['Category', 'Investment ≤', 'Turnover ≤'],
            [(n, f'<b>₹{h.g(i)} crore</b>' if n == 'Small' else f'₹{h.g(i)} crore', f'₹{h.g(t)} crore') for n, i, t in LIM]),
        ex('The MSMED Act was passed in (a) 1991 (b) 2006 (c) 2016 (d) 2020.',
           ['The Act came into force on 2 October 2006', '2020 and 2025 only changed the limits'],
           '(b) 2006'),
        note='MSMEs give about 30% of GDP and about 45% of exports; over 99% are micro units.',
        fig=h.fig(N, 0, 'The MSME ladder')))

    # book (2020) limits vs current
    cite('micro ₹1 crore / ₹5 crore, small ₹10 crore / ₹50 crore, medium ₹50 crore / ₹250 crore',
         'A: An enterprise with investment of ₹3 crore and turnover of ₹6 crore is a micro enterprise',
         'R: An enterprise must satisfy both limits to stay in a category. Ans (d)')
    a_inv, a_to = 3, 6
    assert cls(a_inv, a_to) == 'Small'
    C.append(card('c09-limits', T[0],
        'NCERT prints the <b>2020</b> MSME limits. What are they, and which limits do you write in the exam?',
        tbl(['Category', '2020 (NCERT)', 'From 1 Apr 2025'],
            [(n, f'₹{h.g(i)} / ₹{h.g(t)} cr', f'₹{h.g(i2)} / ₹{h.g(t2)} cr') for (n, i, t), (_, i2, t2) in zip(LIM2020, LIM)]) +
        '<div class="lt" style="margin-top:6px">Write the <b>current</b> limits; add "as printed in the textbook (2020 limits)" only if a question clearly uses them.</div>',
        ex(f'A: An enterprise with investment of ₹{a_inv} crore and turnover of ₹{a_to} crore is a micro enterprise. R: An enterprise must satisfy both limits to stay in a category. ' + AR,
           [f'Investment ₹{a_inv} crore &gt; ₹2.5 crore: a micro limit is crossed', f'So it is {cls(a_inv, a_to).lower()}: A is false', 'R is true'],
           '(d)')))

    # ---------------- Classifying ----------------
    tz_pm, tz_to, tz_exp, tz_land = 1.5, 14, 5, 3
    tz_count = h.near(tz_to - tz_exp, 9)
    assert cls(tz_pm, tz_count) == 'Micro' and cls(tz_pm, tz_to) == 'Small'
    cite('Both limits must be met', 'Either limit crossed → next higher category', 'land and building and furniture are not counted',
         'Turnover excludes exports', 'Udyam Registration', 'Tenzing Bhutia of Gangtok', 'Turnover counted = ₹14 − ₹5 = ₹9 crore',
         'Both micro limits are met: micro enterprise', 'be classified small')
    C.append(card('c09-rules', T[1],
        'State the <b>rules</b> for classifying an enterprise as micro, small or medium.',
        ul('<b>Both</b> limits must be met: it belongs to the lowest category whose both limits it satisfies',
           '<b>Either</b> limit crossed → next higher category',
           '<b>Investment</b> = plant &amp; machinery / equipment only: land, building, furniture not counted',
           '<b>Turnover excludes exports</b>',
           '<b>Udyam Registration</b>: free, online, self-declaration (PAN and GST linked)'),
        ex(f'Case: Tenzing\'s plant and machinery cost {cr(tz_pm)}; turnover {cr(tz_to)}, of which {cr(tz_exp)} is exports; he built a shed on land worth {cr(tz_land)}. Classify the enterprise.',
           [f'Investment counted = P&amp;M only = {cr(tz_pm)} ≤ ₹2.5 crore', f'Turnover counted = {h.g(tz_to)} − {h.g(tz_exp)} = {cr(tz_count)} ≤ ₹10 crore',
            f'Both micro limits met → {cls(tz_pm, tz_count).lower()}', f'Ignoring the export rule ({cr(tz_to)}) it would be {cls(tz_pm, tz_to).lower()}'],
           f'{cls(tz_pm, tz_count)} enterprise')))

    # the Notes' practice set, every row computed by cls()
    drill = [('Nila Handlooms', 1.8, 7, 0, 'Micro'), ('Brahmaputra Bamboo Works', 2, 14, 0, 'Small'), ('Malwa Agro Tools', 4, 9, 0, 'Small'),
             ('Konkan Cashew Processors', 24, 120, 0, 'Medium'), ('Thar Solar Kits', 60, 480, 0, 'Medium'), ('Sahyadri Auto Parts', 130, 300, 0, 'Large'),
             ('Doon Software Services', 0.5, 12, 4, 'Micro')]
    for name, i, t, e, want in drill:
        assert cls(i, t - e) == want, (name, cls(i, t - e), want)
        cite(name)
    m1, m2 = (2, 8), (20, 110)
    assert cls(*m1) == 'Micro' and cls(*m2) == 'Medium' and cls(25, 100) == 'Small'
    cite('An enterprise with plant & machinery of ₹20 crore and turnover of ₹110 crore is', 'Ans (c) — turnover crosses ₹100 crore',
         'Investment ₹25 crore, turnover ₹100 crore: which category? Small')
    C.append(card('c09-classify', T[1],
        'Classify (investment, turnover in ₹ crore): 1.8 &amp; 7 · 2 &amp; 14 · 4 &amp; 9 · 24 &amp; 120 · 60 &amp; 480 · 130 &amp; 300 · 0.5 &amp; 12 (4 of it exports).',
        tbl(['Inv', 'TO', 'Why', 'Class'],
            [(h.g(i), h.g(t) + (f' − {h.g(e)} exp' if e else ''), why(i, t - e), f'<b>{cls(i, t - e)}</b>') for _, i, t, e, _ in drill]),
        ex(f'An enterprise with plant &amp; machinery of ₹{m2[0]} crore and turnover of ₹{m2[1]} crore is (a) micro (b) small (c) medium (d) large.',
           [f'Investment ₹{m2[0]} crore is within the small limit (₹25 crore)', f'Turnover ₹{m2[1]} crore &gt; ₹100 crore crosses the small limit',
            'Within ₹125 crore and ₹500 crore → medium'],
           '(c) medium'),
        note='Exactly on the limit stays in: investment ₹25 crore with turnover ₹100 crore is small ("not more than").'))

    cite('Village industry', 'fixed capital investment per artisan or worker does not exceed the limit set by the central government',
         'Cottage industries', 'Not defined by capital investment', 'Pochampally', 'Kaveri Rice Mill')
    kr_land, kr_pm, kr_to = 5, 2, 9
    assert cls(kr_pm, kr_to) == 'Micro' and cls(kr_pm, kr_to, LIM2020) == 'Small'
    C.append(card('c09-village', T[1],
        'What are <b>village industries</b> and <b>cottage industries</b>?',
        ul('<b>Village industry</b>: in a rural area, with or without power; fixed capital per artisan or worker within a limit set by the central government (pottery, oil pressing, bee-keeping)',
           '<b>Cottage industry</b>: <b>not</b> defined by investment; family members at home, simple tools, local materials, traditional skills (Pochampally handloom, mat weaving)'),
        ex(f'Kaveri Rice Mill: land &amp; building {cr(kr_land)}, plant &amp; machinery {cr(kr_pm)}, turnover {cr(kr_to)}. Classify it.',
           [f'Only P&amp;M counts: {cr(kr_pm)} ≤ ₹2.5 crore', f'Turnover {cr(kr_to)} ≤ ₹10 crore', f'Under the book\'s 2020 limits it would be {cls(kr_pm, kr_to, LIM2020).lower()} (2 &gt; 1)'],
           cls(kr_pm, kr_to))))

    # ---------------- Role in India ----------------
    role = ['<b>Balanced regional development</b> (≈95% of industrial units)', '<b>Employment</b>: 2nd after agriculture; labour-intensive',
            '<b>Variety</b> of products', '<b>Local resources</b>, no locational limits', 'Opportunity for <b>entrepreneurship</b>',
            '<b>Low cost</b> of production', '<b>Quick decisions</b>, flexibility, customised production', '<b>Support</b> to large industry and exports']
    cite('Big Elephants Value Local Entrepreneurs\' Low-cost Quick Support', 'about 95% of all industrial units', 'the second largest employer after agriculture',
         'A: Small industries are a boon for a labour-surplus country like India', 'R: They generate more employment per unit of capital invested. Ans (a)')
    C.append(card('c09-role', T[2],
        'Explain the <b>role of small business in India</b> (eight points).',
        ul(*role) + mn('"Big Elephants Value Local Entrepreneurs\' Low-cost Quick Support"'),
        ex('A: Small industries are a boon for a labour-surplus country like India. R: They generate more employment per unit of capital invested. ' + AR,
           ['A is true', 'R is true and explains A: more jobs per rupee suits a country with surplus labour'],
           '(a)')))

    # ---------------- Rural ----------------
    rural = ['<b>Multiple</b> (non-farm) income', 'Work for <b>artisans</b> and weaker sections', 'Relief from <b>seasonal</b> unemployment',
             'Checks <b>migration</b> to cities', '<b>Reduces poverty</b> and inequality', 'Uses <b>local</b> resources and skills',
             'Keeps <b>traditional crafts</b> alive', '<b>Rural development</b> and women\'s empowerment (SHGs)']
    cite('More Artisans Stay; Migration Reduces, Local Traditions Rise', 'Checks migration to cities', 'Relief from seasonal unemployment',
         'A: Small units in villages help to check migration to cities', 'R: They provide non-farm employment near people\'s homes. Ans (a)', 'near Erode')
    C.append(card('c09-rural', T[3],
        'Describe the <b>role of small business in rural India</b>.',
        ul(*rural) + mn('"More Artisans Stay; Migration Reduces, Local Traditions Rise"'),
        ex('A: Small units in villages help to check migration to cities. R: They provide non-farm employment near people\'s homes. ' + AR,
           ['A is true', 'R is true and is the reason: work near home means no need to move'],
           '(a)'),
        note='Example: a women\'s SHG near Erode runs a turmeric-powder unit and earns between harvests.'))

    # ---------------- NSIC and DIC ----------------
    cite('National Small Industries Corporation (NSIC) — 1955', 'Ministry of MSME', 'Single Point Registration Scheme', 'Raw material assistance',
         'Credit support', 'Technology support', 'Information and export help',
         'The Single Point Registration Scheme for government purchases is run by', 'Ans (b)')
    C.append(card('c09-nsic', T[4],
        'What is <b>NSIC</b>? State its functions.',
        '<div class="lt"><b>NSIC</b> (1955) = a Government of India enterprise (Ministry of MSME) to promote, aid and foster small industries.</div>' +
        ul('<b>Marketing</b>: <b>Single Point Registration</b> for government purchases, tender marketing, fairs',
           '<b>Raw material</b> assistance: indigenous and imported, in bulk', '<b>Credit</b> support: tie-ups with banks',
           '<b>Technology</b> support: testing, training, incubation', '<b>Information</b> and export help'),
        ex('The Single Point Registration Scheme for government purchases is run by (a) DIC (b) NSIC (c) RBI (d) DPIIT.',
           ['NSIC is famous for marketing support', 'SPRS enlists micro and small units for government buying'],
           '(b) NSIC')))

    cite('District Industries Centre (DIC) — 1978', '1 May 1978', 'run by state governments in each district', 'focal point (single window)',
         'Surveys and identification', 'Registration and clearances', 'PMEGP', 'Raw materials and machinery', 'Marketing support', 'Training',
         'Which body is the district-level single window for small industries?', 'Ans (b)')
    C.append(card('c09-dic', T[4],
        'What is the <b>DIC</b>? State its functions.',
        '<div class="lt"><b>DIC</b> (1 May 1978) = launched by the central government, run by state governments in every district: the <b>single window</b> for small, tiny, cottage and village units, especially in rural and backward areas.</div>' +
        ul('<b>Surveys</b> and identification of industries and entrepreneurs', '<b>Registration</b> and clearances (now Udyam)',
           '<b>Finance</b>: project reports, loans, PMEGP', '<b>Raw materials</b> and machinery', '<b>Marketing</b> support', '<b>Training</b> (EDPs)'),
        ex('Which body is the district-level single window for small industries? (a) NSIC (b) DIC (c) SIDBI (d) NABARD.',
           ['NSIC is national; SIDBI and NABARD are banks', 'The district single window is the DIC'],
           '(b) DIC'),
        trap='NSIC 1955 (national, marketing and raw material) vs DIC 1978 (district single window). Do not swap the years.'))

    cite('Lakshmi, a widow in a village of Bastar', 'District Industries Centre (DIC) and NSIC', 'SIDBI (1990, apex bank for MSMEs)', 'KVIC',
         'MUDRA loans', 'CGTMSE', 'SFURTI', 'PM Vishwakarma (2023, artisans)', 'within 45 days')
    C.append(card('c09-support', T[4],
        'Which agencies help a new small unit, and how? Name other government support.',
        ul('<b>DIC</b>: registration, project report, loan (PMEGP), training', '<b>NSIC</b>: government purchases, raw materials in bulk',
           '<b>Others</b>: SIDBI (1990) · NABARD · KVIC · PMEGP · MUDRA · CGTMSE (collateral-free) · SFURTI · PM Vishwakarma (2023)',
           'Buyers must pay MSE suppliers within <b>45 days</b>'),
        ex('Case: Lakshmi, a widow in a village of Bastar, wants to start a dhokra-metal craft unit with five other women. She does not know where to register, how to prepare a project report, where to get a loan or how to sell to government buyers. Which two agencies can help?',
           ['Registration, project report, loan, training → DIC', 'Selling to government buyers, raw metal in bulk → NSIC'],
           'DIC and NSIC')))

    # ---------------- Entrepreneurship ----------------
    cite('The process of setting up one\'s own business', 'subject (entrepreneur) → verb (entrepreneurship) → object (enterprise)',
         'job-creators, not job-seekers', 'Entrepreneur : entrepreneurship : enterprise = ?', 'Subject : verb : object (person : process : output)',
         'Write a business plan', 'stimulate (awareness, EDPs, hackathons)', 'support (incubators', 'sustain (credit')
    C.append(card('c09-ed', T[5],
        'What is <b>entrepreneurship</b> and entrepreneurship development? Give the steps of the process.',
        '<div class="lt"><b>Entrepreneurship</b> = the process of setting up one\'s own business. <b>ED</b> = building the knowledge, skills and attitude to start and run enterprises, so people become job-creators.</div>' +
        ul('<b>Idea</b> / opportunity → <b>feasibility</b> (market, technical, financial) → <b>business plan</b>',
           '→ <b>resources</b> (funds, team, IP) → <b>launch</b> (legal form, Udyam / DPIIT) → <b>grow</b> and innovate',
           'Government: <b>stimulate</b> → <b>support</b> → <b>sustain</b>'),
        ex('Self-test: Entrepreneur : entrepreneurship : enterprise = ?',
           ['The person does the action', 'The action creates the business unit'],
           'Subject : verb : object (person : process : output)')))

    chars = ['<b>Systematic</b> activity: made, not only born', '<b>Lawful</b> and purposeful', '<b>Innovation</b>: new products, markets, methods',
             '<b>Organisation</b> of production: land, labour, capital, technology', '<b>Risk-taking</b>: calculated, moderate']
    cite('Smart Ladies Invent Original Recipes', 'Entrepreneurs are made, not only born', 'calculated, moderate risks',
         '"Entrepreneurs are made, not born" is linked to the characteristic', '(b) systematic activity')
    C.append(card('c09-char', T[5],
        'Explain the <b>five characteristics</b> of entrepreneurship.',
        ul(*chars) + mn('"Smart Ladies Invent Original Recipes"'),
        ex('"Entrepreneurs are made, not born" is linked to the characteristic (a) risk-taking (b) systematic activity (c) innovation (d) lawful activity.',
           ['Skills can be learnt step by step through training', 'Not luck or a magic gift = systematic activity'],
           '(b) systematic activity')))

    need = ['<b>Economic development</b>: start it (developing) and sustain it (developed)', '<b>Employment</b>: self-employment and jobs',
            '<b>Capital formation</b>: idle savings into investment', '<b>Innovation</b> and better living', '<b>Balanced regional</b> growth',
            'Using <b>global</b> opportunities']
    cite('Why is entrepreneurship development needed?', 'Economic development, employment, capital formation, innovation, regional balance, global opportunities',
         'mobilises idle savings into productive investment')
    C.append(card('c09-need', T[5],
        'Why is <b>entrepreneurship development</b> needed?',
        ul(*need),
        ex('Why is entrepreneurship development needed? (3/4 marks)',
           ['Start with development and jobs', 'Then capital formation and innovation', 'End with regional balance and global markets'],
           'Economic development, employment, capital formation, innovation, regional balance, global opportunities')))

    # ---------------- Start-up India ----------------
    cite('16 January 2016', 'DPIIT (Department for Promotion of Industry and Internal Trade)', 'Entrepreneurial culture', 'Awareness',
         'scientists and technologists', 'Inclusiveness', 'simplification and handholding',
         'funding support and incentives', 'industry–academia partnership and incubation', 'Start-up India was launched on', '(b) 16 Jan 2016')
    C.append(card('c09-startup', T[6],
        'What is <b>Start-up India</b>? State its objectives and the three pillars of its action plan.',
        '<div class="lt"><b>Start-up India</b> = launched <b>16 January 2016</b>; nodal body <b>DPIIT</b>; builds an ecosystem for innovation so India becomes a nation of job-creators.</div>' +
        ul('<b>Objectives</b>: entrepreneurial culture · awareness · motivate educated youth, scientists, technologists · inclusiveness (women, backward groups and regions)',
           '<b>Pillars</b>: simplification &amp; handholding · funding support &amp; incentives · industry–academia partnership &amp; incubation'),
        ex('Start-up India was launched on (a) 15 Aug 2015 (b) 16 Jan 2016 (c) 1 Apr 2020 (d) 1 Jul 2017.',
           ['A DPIIT flagship scheme', 'Launched in January 2016'],
           '(b) 16 Jan 2016')))

    cite('Private limited company, registered partnership firm or LLP', 'Up to 10 years from incorporation', '20 years for a deep-tech start-up',
         '₹200 crore in any financial year', '₹300 crore for deep tech', 'the limit was ₹100 crore under the 2019 notification',
         'Must not be formed by splitting up or reconstructing an existing business', 'What is the age limit for a DPIIT start-up (non-deep-tech)?',
         '10 years from incorporation (20 for deep tech)')
    C.append(card('c09-recog', T[6],
        'Who is a <b>start-up</b> for DPIIT recognition (February 2026)?',
        ul('<b>Form</b>: private limited company, registered partnership firm or LLP (from 2026 also co-operative societies)',
           '<b>Age</b>: up to 10 years from incorporation (20 for deep tech)',
           '<b>Turnover</b>: not more than <b>₹200 crore</b> in any year (₹300 crore deep tech; was ₹100 crore in 2019)',
           '<b>Purpose</b>: innovation, or a scalable model with high potential for jobs or wealth',
           '<b>Not</b> formed by splitting up or reconstructing an existing business'),
        ex('Self-test: What is the age limit for a DPIIT start-up (non-deep-tech)?',
           ['Counted from incorporation', 'Deep tech gets double'],
           '10 years (20 for deep tech)')))

    cite('Self-certification of compliance', 'Start-up India Hub', 'Easier public procurement', 'Faster exit', 's. 80-IAC',
         '100% of profits tax-free for any 3 consecutive years out of the first 10', '₹10,000 crore managed by SIDBI', 'Seed Fund Scheme (2021)',
         'up to 80% rebate on patent fees', 'Explain the Start-up India scheme')
    C.append(card('c09-benefits', T[6],
        'State the <b>benefits</b> for a recognised start-up.',
        ul('<b>Self-certification</b> under labour and environment laws; fewer inspections', '<b>Start-up India Hub</b>: one portal',
           '<b>Tax</b> (s. 80-IAC): 100% of profits tax-free for any 3 consecutive years of the first 10',
           '<b>Fund of Funds</b>: ₹10,000 crore managed by SIDBI; Seed Fund Scheme (2021); credit guarantee',
           '<b>IPR fast-track</b>: faster patent examination, up to 80% fee rebate',
           '<b>Easier tenders</b> and <b>faster exit</b>'),
        ex('Explain the Start-up India scheme. (4/6 marks)',
           ['Launch: 16 Jan 2016, DPIIT; objectives; three pillars', 'Recognition: ≤ 10 years, ≤ ₹200 crore turnover',
            'Benefits: self-certification, 80-IAC, Fund of Funds, IPR fast-track'],
           'Date and body · objectives · pillars · recognition · benefits')))

    # ---------------- Funding ----------------
    ways = ['<b>Bootstrapping</b>: own savings, family, customers\' advances', '<b>Crowdfunding</b>: many small contributors online',
            '<b>Angel investors</b>: wealthy individual, early stage, equity + mentoring', '<b>Venture capital</b>: professional fund, larger, later, board seat, exit by IPO/sale',
            '<b>Incubators</b> &amp; <b>accelerators</b>', '<b>Microfinance</b> &amp; NBFCs', '<b>Government schemes</b> (Seed Fund, MUDRA, Stand-Up India)']
    cite('Brave Crowds Admire Visionary Inventors; Money Grows', 'Riya and Kunal designed a solar-powered milk chiller', 'spent their own savings of ₹3 lakh',
         'online campaign where 900 people each paid ₹1,000', 'a former bank chairman invested ₹25 lakh for a 12% share and guided them',
         'a professionally managed fund put in ₹15 crore')
    C.append(card('c09-fund', T[7],
        'Explain the <b>ways to fund a start-up</b>.',
        ul(*ways) + mn('"Brave Crowds Admire Visionary Inventors; Money Grows"'),
        ex('Case: Riya and Kunal spent their own savings of ₹3 lakh; then 900 people each paid ₹1,000 in an online campaign; then a former bank chairman invested ₹25 lakh for a 12% share and guided them; later a professionally managed fund put in ₹15 crore. Identify the four ways.',
           ['"own savings" → bootstrapping', '"900 people … online" → crowdfunding', '"former bank chairman … 12% share … guided" → angel',
            '"professionally managed fund" → venture capital'],
           'Bootstrapping · crowdfunding · angel investment · venture capital')))

    rows = [('Who', 'One individual', 'Professional fund'), ('Stage', 'Early', 'Later'), ('Money', 'Own', 'Investors\''),
            ('Amount', 'Smaller', 'Larger')]
    cite('Angel investor = an individual, early stage, own money, smaller amount', 'Venture capitalist = a professional fund, later stage, investors\' money, larger amount',
         'Funding a start-up entirely from the founder\'s own savings is', 'Ans (b)',
         'Incubator nurtures an early idea over a longer time; accelerator runs a short, intensive programme for a running start-up')
    C.append(card('c09-angel-vc', T[7],
        'Distinguish an <b>angel investor</b> from a <b>venture capitalist</b>. How do incubators differ from accelerators?',
        tbl(['Basis', 'Angel', 'Venture capital'], rows) +
        ul('<b>Incubator</b>: nurtures a very early idea over a longer time (space, mentors, labs, seed money)',
           '<b>Accelerator</b>: a short, intensive programme for a running start-up, funding for equity'),
        ex('Funding a start-up entirely from the founder\'s own savings is (a) crowdfunding (b) bootstrapping (c) angel investment (d) venture capital.',
           ['No outside money at all', 'That is bootstrapping'],
           '(b) bootstrapping'),
        note='Crowdfunding = many small contributors online; bootstrapping = no outside money.'))

    # ---------------- IPR ----------------
    cite('creations of the human mind', 'It is intangible', 'Industrial property', 'Copyright — literary, dramatic, musical, artistic and cinematographic works',
         'Protection that arises automatically when a work is created is', 'Ans (c)', 'Encourages invention', 'Reward and incentive', 'Control and income',
         'Recognition', 'Competitive edge and brand', 'Attracts investors')
    C.append(card('c09-ipr', T[8],
        'What are <b>intellectual property rights</b>? Why do they matter to entrepreneurs?',
        '<div class="lt"><b>IP</b> = creations of the human mind (inventions, works, names, designs); intangible. <b>IPR</b> = the legal rights of the creator over them; IP can be licensed, gifted or sold. Two groups: <b>industrial property</b> and <b>copyright</b>.</div>' +
        ul('<b>Encourages invention</b>', '<b>Reward</b> and incentive for R&amp;D', '<b>Control</b> and licensing income',
           '<b>Recognition</b> for creators', '<b>Competitive edge</b> and brand', '<b>Attracts investors</b>'),
        ex('Protection that arises automatically when a work is created is (a) patent (b) trademark (c) copyright (d) design.',
           ['Patents, trademarks and designs need applications', 'Copyright arises the moment the work is created'],
           '(c) copyright')))

    ipr = [('Copyright', 'Books, music, films, software', '<b>life + 60 years</b>'), ('Trademark', 'Name, logo, sound mark', '10 yrs, renewable'),
           ('GI', 'Place-linked goods', '10 yrs, renewable'), ('Patent', 'New invention', '20 years'), ('Design', 'Shape, pattern, colour', '10 + 5 years'),
           ('Plant variety', 'New varieties', '15 (18 trees)'), ('IC layout', 'Chip circuit layout', '10 years'), ('Trade secret', 'Confidential info', 'While secret')]
    cite('Clever People Draw Pictures; Gifted Students Teach Tricks', 'author\'s life + 60 years', '10 years, renewable again and again', '10 + 5 years',
         '15 years (18 for trees, vines)', 'As long as it stays secret', 'Darjeeling Tea (India\'s first GI)', 'Kalakriti Weaves', 'Ganga Rani',
         'trademark', 'industrial design', 'geographical indication (Bhagalpur silk)', 'copyright (arises automatically)')
    C.append(card('c09-ipr-types', T[8],
        'Name the <b>types of IPR</b>, what each protects and its term in India.',
        tbl(['Type', 'Protects', 'Term'], ipr) + mn('"Clever People Draw Pictures; Gifted Students Teach Tricks"'),
        ex('Case: "Kalakriti Weaves" sells sarees as "Ganga Rani" with a peacock logo; a new border pattern is registered for 10 years; it uses the region\'s protected silk name; its manager wrote a booklet on Bhagalpur silk. Identify the IPRs.',
           ['Name and logo → trademark', 'Border pattern registered for 10 years → industrial design', 'Region\'s protected silk name → GI',
            'Booklet → copyright (automatic)'],
           'Trademark · design · GI · copyright'),
        note='Darjeeling Tea was India\'s first GI. A GI belongs to a region\'s producers, not one firm.'))

    cite('(i) new (not known anywhere in the world)', '(ii) non-obvious', '(iii) capable of industrial application', 'not a discovery',
         'Traditional Knowledge Digital Library (TKDL)', 'Which is NOT a test of patentability?', 'Ans (d)',
         'A: A patent creates only a temporary monopoly', 'R: After 20 years the invention passes into the public domain. Ans (a)')
    C.append(card('c09-patent', T[8],
        'What are the <b>three tests</b> of a patentable invention? What cannot be patented?',
        ul('<b>New</b>: not known anywhere in the world', '<b>Inventive step</b>: <b>non-obvious</b> to a skilled person', '<b>Industrial application</b>',
           '<b>Not patentable</b>: a discovery, scientific principles, harmful inventions, farming or medical-treatment methods, mere admixtures, traditional knowledge (recorded in TKDL)'),
        ex('A: A patent creates only a temporary monopoly. R: After 20 years the invention passes into the public domain. ' + AR,
           ['A is true: the right lasts only for the term', 'R is true and explains A'],
           '(a)'),
        note='Finding a new mineral is a discovery; a new machine to extract it is an invention.'))

    # ---------------- Problems (read once) ----------------
    cite('Finance', 'Raw materials', 'Managerial skills', 'Marketing', 'Quality', 'Capacity utilisation', 'Global competition',
         'depend on middlemen who pay low prices late')
    C.append(card('c09-problems', T[9],
        'Read once: what <b>problems</b> do small businesses face?',
        ul('<b>Finance</b>: small capital, moneylenders, delayed payments', '<b>Raw materials</b>: little bargaining power',
           '<b>Managerial skills</b>: one owner does everything', '<b>Marketing</b>: depend on middlemen', '<b>Quality</b>: little money for upgrades',
           '<b>Capacity utilisation</b>: low → higher costs → sickness', '<b>Global competition</b>'),
        ex('A small unit depends on middlemen who pay low prices late. Which problem is this?',
           ['It has no infrastructure for direct marketing', 'So it sells through middlemen'],
           'Marketing'),
        note='NCERT topic, not named in the 2026-27 syllabus.'))

    # ---------------- 🪤 trap cards ----------------
    mi, mt = 4, 9
    assert cls(mi, mt) == 'Small'
    cheat('Composite = BOTH limits to stay; EITHER crossed → up')
    C.append(trap('t09-either', T[1],
        work(f'Malwa Agro Tools: investment ₹{mi} crore, turnover ₹{mt} crore. Classify it.',
             [f'Turnover ₹{mt} crore ≤ ₹10 crore', 'The turnover limit of micro is met', 'Answer: micro']),
        'Both limits must be met to stay micro; crossing either one moves it up.',
        f'Investment ₹{mi} crore &gt; ₹2.5 crore crosses a micro limit; within ₹25 / ₹100 crore → <b>{cls(mi, mt).lower()}</b>.'))

    di, dt, de = 0.5, 12, 4
    dc = h.near(dt - de, 8)
    assert cls(di, dt) == 'Small' and cls(di, dc) == 'Micro'
    cheat('exports out of turnover')
    C.append(trap('t09-export', T[1],
        work(f'Doon Software Services: equipment ₹{h.g(di)} crore, turnover ₹{dt} crore, of which ₹{de} crore is exports. Classify it.',
             [f'Turnover ₹{dt} crore &gt; ₹10 crore', 'The micro turnover limit is crossed', 'Answer: small']),
        'Exports are left out of turnover when the limit is applied.',
        f'Turnover counted = {dt} − {de} = ₹{h.g(dc)} crore ≤ ₹10 crore; ₹{h.g(di)} crore ≤ ₹2.5 crore → <b>{cls(di, dc).lower()}</b>.'))

    tot = kr_land + kr_pm
    assert cls(tot, kr_to) == 'Small'
    cite('Only P&M counted: 2 ≤ 2.5 and 9 ≤ 10')
    C.append(trap('t09-land', T[1],
        work(f'Kaveri Rice Mill: land &amp; building ₹{kr_land} crore, plant &amp; machinery ₹{kr_pm} crore, turnover ₹{kr_to} crore. Classify it.',
             [f'Investment = {kr_land} + {kr_pm} = ₹{tot} crore', f'₹{tot} crore &gt; ₹2.5 crore', 'Answer: small']),
        'Land and building are not counted: only plant and machinery (or equipment) is investment.',
        f'Investment = P&amp;M only = ₹{kr_pm} crore ≤ ₹2.5 crore; turnover ₹{kr_to} crore ≤ ₹10 crore → <b>{cls(kr_pm, kr_to).lower()}</b>.'))

    cite('A: DIC was set up in 1978. R: NSIC enlists micro and small enterprises for government purchases. Ans (b)')
    C.append(trap('t09-dic', T[4],
        work('A: DIC was set up in 1978. R: NSIC enlists micro and small enterprises for government purchases. ' + AR,
             ['A is true', 'R is true', 'Answer: (a)']),
        'Both are true, but NSIC\'s purchase scheme does not explain when DIC was set up.',
        '<b>(b)</b>: both true; R does not explain A. (DIC 1978 is district level; NSIC 1955 is national.)'))

    cite('A: Entrepreneurship is a lawful activity. R: Every risky activity is entrepreneurship. Ans (c)',
         'Illegal trade is not entrepreneurship even though it is risky')
    C.append(trap('t09-lawful', T[5],
        work('A: Entrepreneurship is a lawful activity. R: Every risky activity is entrepreneurship. ' + AR,
             ['Entrepreneurs take risks', 'So every risky activity is entrepreneurship: R is true', 'Answer: (a)']),
        'Illegal trade is risky but is not entrepreneurship, so R is false.',
        '<b>(c)</b>: A is true (lawful and purposeful); R is false.'))

    cheat('logo = trademark, shape = design', 'copyright automatic, patent granted')
    C.append(trap('t09-logo', T[8],
        work('A pressure-cooker maker registers its new lid shape and its brand logo. Which IPR protects each?',
             ['Both are about how the product looks', 'Answer: both are industrial designs']),
        'A logo distinguishes the firm\'s goods, so it is a trademark; the shape of a product is a design.',
        'Lid shape → <b>industrial design</b> (10 + 5 years) · logo → <b>trademark</b> (10 years, renewable).'))

    return C
