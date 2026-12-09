"""Ch 3 Private, Public and Global Enterprises: revision cards. A theory chapter, so every fact on a card is tied to the verified
Notes (Business-Studies/src/frag/ch03_detail.html) with h.cite(...): the build stops if a name, list item, figure or answer is not in
the Notes. The few numbers (the 51% test, shares in the Delhi Airport PPP, reserved industries) are checked here with h.near.
Sample questions are the Notes' own MCQs, Assertion–Reason items and cases; trap cards come from the Notes' Trap boxes."""

CH = 3
TITLE = 'Private, Public and Global Enterprises'
UNIT = '3'
TOPICS = [
    ('Private and public sector', '3-2-private-sector-and-public-sector-concept'),
    ('Departmental undertaking', '3-3-1-departmental-undertakings'),
    ('Statutory corporation', '3-3-2-statutory-corporations'),
    ('Government company', '3-3-3-government-company'),
    ('Three forms compared', 'the-three-forms-compared'),
    ('Global enterprises (MNCs)', '3-5-global-enterprises-multinational-corporation'),
    ('Joint ventures', '3-6-joint-ventures'),
    ('Public–private partnership', '3-7-public-private-partnership-ppp'),
]

GAPS = {
    'c03-dept': '<b>treasury</b>',
    'c03-stat': '<b>special Act</b>',
    'c03-gc': '<b>51%</b> of the <b>paid-up</b> share capital',
    'c03-mnc': '<b>Centralised control</b>',
    'c03-jv-types': '<b>Franchise</b>',
    'c03-ppp': '<b>tasks, obligations and risks</b>',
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
    N = 'ch03_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Private and public sector ----------------
    cite('it is called a mixed economy', 'owned, managed and controlled by individuals or groups of individuals',
         'owned and managed by the government', 'wholly or partly', 'Earning profit', 'Public welfare and service; profit is secondary',
         'To owners / shareholders', 'To the public through Parliament or the State Legislature',
         'Government budget / treasury, government shareholding, borrowings',
         'An economy in which both private and government enterprises operate is a', '(c) mixed', 'Ans (c)')
    C.append(card('c03-sectors', T[0],
        'Distinguish the <b>private sector</b> from the <b>public sector</b>.',
        tbl(['Basis', 'Private sector', 'Public sector'],
            [('Owned by', 'Individuals or groups', 'Central / state govt (wholly or majority)'),
             ('Aim', '<b>Profit</b>', '<b>Public welfare</b>; profit secondary'),
             ('Managed by', 'Owners or their managers', 'Ministers, civil servants, govt-appointed board'),
             ('Funds', 'Owners\' capital, loans, shares', 'Budget / treasury, govt shares, borrowing'),
             ('Answerable to', 'Owners / shareholders', 'Public, through Parliament'),
             ('Example', 'Tata Motors', 'Indian Railways, SAIL')]),
        ex('An economy in which both private and government enterprises operate is a (a) capitalist (b) socialist (c) mixed (d) global economy.',
           ['India allows both sectors to work side by side', 'That is a mixed economy'],
           '(c) mixed'),
        note='Global enterprises operate in both sectors; the 1991 policy (disinvestment, FDI) let them into India.'))

    cite('marked by public ownership', 'public funds and public accountability', 'Departmental undertaking', 'Statutory corporation', 'Government company',
         'ministry control falls, freedom rises', 'Name the three forms of public sector enterprises.')
    C.append(card('c03-forms', T[0],
        'What marks a <b>public enterprise</b>? Name its <b>three forms</b> in order of rising freedom.',
        '<div class="lt">A public enterprise has <b>public ownership</b>, <b>public funds</b> and <b>public accountability</b>.</div>' +
        ul('<b>Departmental undertaking</b>: part of a ministry', '<b>Statutory corporation</b>: created by a special Act',
           '<b>Government company</b>: registered under the Companies Act, 2013') +
        '<div class="lt" style="margin-top:6px">Down the list: ministry control <b>falls</b>, freedom <b>rises</b>.</div>',
        ex('Self-test: Name the three forms of public sector enterprises.',
           ['The government needs a framework: ministry, Act or company', 'Choice depends on the work and how much control it wants'],
           'Departmental undertaking, statutory corporation, government company')))

    reserved = ['atomic energy', 'railway operations']
    nres = h.near(len(reserved), 3 - 1)            # 3 (2001) minus defence, opened in 2001
    cite('reserved industries cut from 17 (1956) to 8 (1991) to 3 (2001)', 'only atomic energy and railway operations are now reserved',
         'Defence production was opened to private firms in 2001', 'disinvestment', 'MoU system', 'BIFR was abolished on 1 Dec 2016',
         'Not in 2026-27 syllabus', 'infrastructure', 'regional balance', 'economies of scale', 'a check on concentration of economic power',
         'import substitution')
    C.append(card('c03-role', T[0],
        'Read once: how has the <b>role of the public sector</b> changed since 1991?',
        ul('<b>Before 1991</b>: infrastructure, regional balance, economies of scale, a check on concentration of economic power, import substitution',
           '<b>Reserved industries</b>: 17 (1956) → 8 (1991) → 3 (2001)', '<b>Disinvestment</b>: sale of government shares',
           '<b>Sick PSUs</b> treated like sick private units (BIFR, abolished 2016)', '<b>MoU</b>: autonomy in return for agreed targets'),
        ex('Which industries are still reserved for the public sector today?',
           ['2001 list: 3 industries', 'Defence was opened to private firms in 2001', f'Left: {nres}'],
           'Atomic energy and railway operations'),
        note='Not in the 2026-27 syllabus: read once for background.'))

    # ---------------- Departmental undertaking ----------------
    cite('The oldest and most traditional form', 'department of a ministry', 'It is not a separate legal entity',
         'Indian Railways (Ministry of Railways)', 'India Post', 'Financed from the treasury', 'its revenue is paid back into the treasury',
         'Government accounting and audit', 'Government servants', 'Part of a ministry', 'Accountable to the ministry', 'T-A-G-M-A',
         'The oldest and most traditional form of public enterprise is the', '(c) departmental undertaking')
    C.append(card('c03-dept', T[1],
        'What is a <b>departmental undertaking</b>? State its <b>five features</b>.',
        '<div class="lt">The <b>oldest</b> form: set up as a department of a ministry, an extension of it; <b>not</b> a separate legal entity. Ex: Indian Railways, India Post.</div>' +
        ul('<b>Financed from the treasury</b>: annual budget grant; revenue goes back to the <b>treasury</b>',
           '<b>Government accounting and audit</b>', '<b>Government servants</b>: IAS officers / civil servants head it',
           '<b>Part of a ministry</b>', '<b>Accountable</b> to the ministry') +
        mn('T-A-G-M-A'),
        ex('The oldest and most traditional form of public enterprise is the (a) government company (b) statutory corporation (c) departmental undertaking (d) joint venture.',
           ['It is simply a department of a ministry', 'The other forms came later to give more freedom'],
           '(c) departmental undertaking')))

    cite('Effective control by Parliament', 'High public accountability', 'Source of income for the government', 'Best where national security is involved',
         'Fat Docs Make Red Political Insults', 'No flexibility', 'Delays', 'Misses business opportunities', 'Red tape', 'Political interference',
         'Insensitive to consumers',
         'A: A departmental undertaking lacks flexibility. R: Its officers cannot take decisions without the approval of the ministry. Ans (a)',
         'Which form is most suitable where national security is involved?')
    C.append(card('c03-dept-ml', T[1],
        'State the <b>merits</b> (4) and <b>limitations</b> (6) of a departmental undertaking.',
        '<b>Merits</b>' + ul('Effective <b>control by Parliament</b>', 'High <b>public accountability</b>', '<b>Income</b> for the government',
                             'Best for <b>national security</b>') +
        '<b>Limitations</b>' + ul('No <b>flexibility</b>', '<b>Delays</b>: ministry approval needed', '<b>Misses</b> business opportunities',
                                  '<b>Red tape</b>', '<b>Political interference</b>', '<b>Insensitive</b> to consumers') +
        mn('"Fat Docs Make Red Political Insults"'),
        ex('A: A departmental undertaking lacks flexibility. R: Its officers cannot take decisions without the approval of the ministry. ' + AR,
           ['A is true', 'R is true and is the cause of the rigidity'],
           '(a)'),
        note='MCQ: the form most suitable where national security is involved = departmental undertaking.'))

    # ---------------- Statutory corporation ----------------
    cite('brought into existence by a special Act of Parliament', 'power of the government with the operating flexibility of a private enterprise',
         'Reserve Bank of India (RBI Act 1934)', 'Life Insurance Corporation of India (LIC Act 1956)', 'Food Corporation of India',
         'Set up by a special Act', 'Wholly owned by the state', 'Body corporate', 'Independently financed',
         'Outside government budget and audit procedures', 'Employees are not civil servants', 'Special Act, Own Body, Own Money, Own Staff',
         'A: A statutory corporation can sue and be sued in its own name. R: A statutory corporation is a body corporate. Ans (a)')
    C.append(card('c03-stat', T[2],
        'What is a <b>statutory corporation</b>? State its <b>features</b>.',
        '<div class="lt">A public enterprise created by a <b>special Act</b> of Parliament or a State Legislature: the power of the government + the flexibility of a private enterprise. Ex: RBI, SBI, LIC, FCI, NHAI, AAI.</div>' +
        ul('<b>Special Act</b> defines its objects, powers, privileges', '<b>Wholly owned</b> by the state: profits and losses are the government\'s',
           '<b>Body corporate</b>: sues, contracts, owns property in its own name', '<b>Independently financed</b>: borrowing + own revenue',
           '<b>Outside</b> the government budget and audit rules', 'Employees are <b>not civil servants</b>') +
        mn('"Special Act, Own Body, Own Money, Own Staff"'),
        ex('A: A statutory corporation can sue and be sued in its own name. R: A statutory corporation is a body corporate. ' + AR,
           ['A is true', 'R is true: a body corporate is a legal person, so it can sue and be sued'],
           '(a)'),
        note='MCQ: "power of the government with the flexibility of private enterprise" = statutory corporation.'))

    cite('Independence and flexibility in working', 'No government interference in finances', 'Own policies and procedures',
         'Valuable for economic development', 'Flexibility only on paper', 'Government and political interference', 'Corruption',
         'Government advisors on the board curb its freedom', 'National Inland Waterways Board', 'two government advisors',
         '(i) Statutory corporation')
    C.append(card('c03-stat-ml', T[2],
        'State the <b>merits</b> and <b>limitations</b> of a statutory corporation.',
        '<b>Merits</b>' + ul('<b>Independence and flexibility</b>', '<b>No interference in finances</b>: not budget-funded',
                             '<b>Own policies</b> within the Act', 'Valuable for <b>economic development</b>') +
        '<b>Limitations</b>' + ul('Flexibility <b>only on paper</b>', '<b>Political interference</b> in big decisions', '<b>Corruption</b>',
                                  '<b>Government advisors</b> on the board → delays'),
        ex('Case: The "National Inland Waterways Board" was set up by a special Act of Parliament; its staff are not civil servants; it meets costs from fees it collects. '
           'Two government advisors on its board send decisions to the ministry, delaying work. Identify the form and the limitation.',
           ['"special Act passed by Parliament" → statutory corporation', '"fees it collects" → independently financed',
            '"two government advisors … delays work" → the limitation'],
           'Statutory corporation · limitation: government advisors curb freedom and cause delay')))

    acts = [('Reserve Bank of India', 'RBI Act 1934'), ('Damodar Valley Corporation', '1948'), ('State Bank of India', 'SBI Act 1955'),
            ('Life Insurance Corporation', 'LIC Act 1956'), ('Food Corporation of India', 'Food Corporations Act 1964'),
            ('National Highways Authority', 'NHAI Act 1988'), ('Airports Authority of India', 'AAI Act 1994')]
    cite(*[a for a, _ in acts], *[b for _, b in acts], 'Name two statutory corporations and two government companies.',
         'RBI, LIC (also FCI, AAI); SAIL, BHEL (also NTPC, ONGC)', 'AIR and DD are under Prasar Bharati (a statutory corporation) since 1997')
    C.append(card('c03-stat-eg', T[2],
        'Name the main <b>statutory corporations</b> of India and the Act that created each.',
        tbl(['Corporation', 'Created by'], acts),
        ex('Self-test: Name two statutory corporations and two government companies.',
           ['Statutory corporation: born of its own Act (RBI, LIC, FCI, AAI)', 'Government company: registered under the Companies Act (SAIL, BHEL, NTPC, ONGC)'],
           'RBI, LIC · SAIL, BHEL'),
        note='Book note: AIR and Doordarshan are under Prasar Bharati, a statutory corporation, since 1997.'))

    # ---------------- Government company ----------------
    konark, lim = 74, 51
    pub = h.near(100 - konark, 26)
    cite('Section 2(45)', 'not less than 51% of the paid-up share capital', 'it includes a subsidiary of such a government company',
         'may be a private or a public company', 'name of the President of India', 'SAIL', 'BHEL', 'NTPC', 'ONGC', 'Coal India',
         'Konark Power Ltd', 'The Government of Odisha holds 74% of its paid-up share capital', '(i) Government company', '(≥ 51%)')
    C.append(card('c03-gc', T[3],
        'Define a <b>government company</b> (Section 2(45), Companies Act 2013).',
        '<div class="lt">A company in which at least <b>51%</b> of the <b>paid-up</b> share capital is held by the Central Government, a State Government(s), or both; its subsidiary is also a government company.</div>' +
        ul('Registered under the <b>Companies Act, 2013</b>; may be private or public', 'Government\'s shares held in the <b>President\'s</b> name (Governor for a state)',
           'Set up to do business and compete with private companies', 'Ex: SAIL, BHEL, NTPC, ONGC, Coal India, HAL'),
        ex('"Konark Power Ltd" is registered under the Companies Act 2013; the Government of Odisha holds 74% of its paid-up share capital, the public the rest. Identify the form.',
           [f'Government share {konark}% ≥ {lim}% of paid-up capital', f'Public holds 100 − {konark} = {pub}%', 'Companies Act + ≥ 51% → government company'],
           'Government company'),
        trap='51% of PAID-UP share capital: not of authorised capital, votes or profits.'))

    cite('Can sue and be sued', 'Contracts and property in its own name', 'Memorandum and Articles of Association',
         'auditor is appointed by the Comptroller and Auditor-General (CAG)', 'placed before Parliament or the State Legislature',
         'Funds from government shareholding, private shareholders and the capital market', 'Easy to form', 'Separate legal entity',
         'Autonomy in all management decisions', 'Controls the market', 'Companies Act loses relevance', 'Evades constitutional responsibility',
         'Purpose defeated', 'The auditor of a government company is appointed by the', '(c) Comptroller and Auditor-General of India')
    C.append(card('c03-gc-ml', T[3],
        'State the <b>features</b>, <b>merits</b> and <b>limitations</b> of a government company.',
        '<b>Features</b>' + ul('Formed under the <b>Companies Act</b>; sues, contracts, owns property in its own name',
                               'Staff rules in its <b>MoA / AoA</b>', 'Auditor appointed by the <b>CAG</b>; report placed before Parliament',
                               'Funds: government + private shareholders + capital market') +
        '<b>Merits</b>' + ul('<b>Easy to form</b>: no special Act', '<b>Separate entity</b>', '<b>Autonomy</b>', '<b>Controls the market</b> by fair prices') +
        '<b>Limitations</b>' + ul('Companies Act <b>irrelevant</b> when the government is the only shareholder', '<b>Evades</b> constitutional responsibility',
                                  '<b>Purpose defeated</b>'),
        ex('The auditor of a government company is appointed by the (a) shareholders (b) Prime Minister (c) Comptroller and Auditor-General of India (d) Reserve Bank.',
           ['Companies Act 2013, Sec 139(5)', 'The CAG appoints the auditor; the report goes before Parliament'],
           '(c) CAG'),
        note='Book note: NCERT says "auditor appointed by the Central Government"; write "appointed by the CAG".'))

    # ---------------- Three forms compared ----------------
    cite('Set up as a department of a ministry by government order', 'By a special Act of Parliament / State Legislature',
         'Registered under the Companies Act 2013', 'No separate legal entity', 'Separate legal entity (body corporate)',
         'At least 51% of paid-up capital with government', 'Annual budget grant from treasury', 'Independent: borrowings + own revenue',
         'may raise funds from the capital market', 'Which is NOT a feature of a statutory corporation?',
         '(c) funds come as an annual budget grant', 'Ans (c)')
    C.append(card('c03-cmp1', T[4],
        'Compare the three forms of public enterprise on <b>formation, legal status, ownership and finance</b>.',
        tbl(['Basis', 'Dept. undertaking', 'Statutory corp.', 'Govt company'],
            [('Formed by', 'Govt order', 'Special Act', 'Companies Act 2013'), ('Legal entity', 'No', 'Yes', 'Yes'),
             ('Ownership', 'Wholly govt', 'Wholly govt', '≥ 51% govt'),
             ('Finance', 'Budget grant', 'Own revenue, borrowing', 'Shares, capital market')]),
        ex('Which is NOT a feature of a statutory corporation? (a) body corporate (b) set up by a special Act (c) funds come as an annual budget grant (d) employees are not civil servants.',
           ['A budget grant is how a departmental undertaking is funded', 'A statutory corporation is independently financed'],
           '(c)')))

    cite('Fresh Lemon Over Fried Mango Eats All Air And Bites Easily', 'Government servants under government rules',
         'Not civil servants; service conditions by the Act', 'Not civil servants; rules in the MoA / AoA', 'Companies Act audit; auditor appointed by the CAG',
         'Least; direct ministerial control', 'Moderate (autonomy within the Act)', 'Most; works on business lines',
         'To the ministry, hence Parliament — highest', 'National security, essential services', 'Activities needing special powers by law',
         'Commercial / industrial activities competing with the private sector',
         'Food Corporation of India is an example of a', 'Ans (b)')
    C.append(card('c03-cmp2', T[4],
        'Compare the three forms on <b>staff, audit, autonomy, accountability</b> and what each <b>suits</b>.',
        tbl(['Basis', 'Dept.', 'Stat. corp.', 'Govt co.'],
            [('Staff', 'Civil servants', 'As per Act', 'As per AoA'), ('Audit', 'Govt audit', 'As per Act', 'CAG-appointed'),
             ('Autonomy', 'Least', 'Moderate', 'Most'), ('Accountability', 'Highest', 'Via the Act', 'Not direct'),
             ('Suits', 'Security, posts', 'Special powers', 'Commerce, industry'),
             ('Examples', 'Railways, India Post', 'RBI, LIC, FCI', 'SAIL, BHEL, NTPC')]) +
        mn('Eleven bases: "Fresh Lemon Over Fried Mango Eats All Air And Bites Easily"'),
        ex('Food Corporation of India is an example of a (a) departmental undertaking (b) statutory corporation (c) government company (d) joint venture.',
           ['FCI was created by the Food Corporations Act 1964', 'Created by a special Act → statutory corporation'],
           '(b) statutory corporation'),
        trap='"Wholly owned by government" fits two forms: look for "special Act" (statutory corp.) or "budget, civil servants, ministry" (departmental).'))

    # ---------------- MNCs ----------------
    feats = ['<b>Huge capital</b> resources', '<b>Foreign collaboration</b> with Indian firms (often with restrictive clauses)',
             'Advanced <b>technology</b>', '<b>Product innovation</b>: big R&amp;D', 'Aggressive <b>marketing</b> strategies',
             '<b>Expansion</b> of market territory', '<b>Centralised control</b>: HQ sets broad policy only']
    cite('extend their industrial and marketing operations through a network of branches, subsidiaries and affiliates in several countries',
         'Huge Foreign Tech Products Market Everywhere Centrally', 'Huge capital resources', 'Foreign collaboration', 'Advanced technology',
         'Product innovation', 'Marketing strategies', 'Expansion of market territory', 'Centralised control', 'Hindustan Unilever', 'Samsung India',
         'A: Global enterprises spend heavily on research and development. R: Global enterprises have their headquarters in the home country. Ans (b)')
    C.append(card('c03-mnc', T[5],
        'What is a <b>global enterprise</b> (MNC)? State its <b>seven features</b>.',
        '<div class="lt"><b>Global enterprise</b> = a huge organisation operating through branches, subsidiaries and affiliates in several countries. Ex: Hindustan Unilever, Samsung India, Nestlé India.</div>' +
        ul(*feats) + mn('"Huge Foreign Tech Products Market Everywhere Centrally"'),
        ex('A: Global enterprises spend heavily on research and development. R: Global enterprises have their headquarters in the home country. ' + AR,
           ['A is true: big R&amp;D for product innovation', 'R is true, but having a home-country HQ does not explain the R&amp;D spending'],
           '(b)'),
        note='"Why are MNCs superior?" (6 marks): explain all seven features.'))

    cite('Head office frames broad policy for all branches abroad but does not interfere in daily work', '(b) centralised control',
         'the head office in Tokyo frames policies but the Pune unit takes routine decisions', 'restrictive clauses', 'may lead to monopolies')
    C.append(card('c03-mnc-ctrl', T[5],
        'Explain <b>centralised control</b> and <b>foreign collaboration</b> in an MNC.',
        ul('<b>Centralised control</b>: the head office in the home country sets <b>broad policy</b> for all branches but does <b>not</b> run their daily work',
           '<b>Foreign collaboration</b>: agreements with Indian companies for technology, production and brand names',
           'Such agreements often carry <b>restrictive clauses</b> (technology, prices, dividends) and may lead to monopolies'),
        ex('Head office frames broad policy for all branches abroad but does not interfere in daily work. This MNC feature is (a) foreign collaboration (b) centralised control (c) expansion of market territory (d) product innovation.',
           ['Policy from the centre = centralised', 'Daily work stays with the branch'],
           '(b) centralised control')))

    # ---------------- Joint ventures ----------------
    cite('pooling of resources and expertise by two or more businesses to achieve a particular goal, with the risks and rewards shared',
         'joint venture agreement', 'no separate law for JVs', 'business expansion, new products, entry into new markets',
         'A: In a contractual joint venture the parties share ownership of a new entity. R: In a contractual joint venture there is only an agreement to work together. Ans (d)')
    C.append(card('c03-jv', T[6],
        'What is a <b>joint venture</b>? Why do businesses form one?',
        '<div class="lt"><b>Joint venture</b> = two or more businesses <b>pool</b> resources and expertise for a particular goal, sharing the <b>risks and rewards</b>.</div>' +
        ul('Partners may be private firms, government enterprises or foreign companies', 'Terms written in a <b>JV agreement</b> to avoid later conflict',
           'Reasons: business expansion, new products, entry into new markets (especially abroad)', 'No separate JV law in India'),
        ex('A: In a contractual joint venture the parties share ownership of a new entity. R: In a contractual joint venture there is only an agreement to work together. ' + AR,
           ['R is true: a contractual JV is only an agreement', 'So no new entity is created and ownership is not shared: A is false'],
           '(d)')))

    cite('Contractual joint venture (CJV)', 'Equity-based joint venture (EJV)', 'Not created', 'Shared by the parties', 'Each party exercises some control',
         'Shared capital investment and finance', 'As per contract (fees, royalty)', 'Tata Starbucks', 'Maruti Udyog',
         'A franchise relationship is an example of a/an', '(b) contractual joint venture')
    C.append(card('c03-jv-types', T[6],
        'Distinguish a <b>contractual</b> joint venture from an <b>equity-based</b> joint venture.',
        tbl(['Basis', 'Contractual JV', 'Equity-based JV'],
            [('New entity', 'Not created', 'New, jointly owned'), ('Ownership', 'Not shared', 'Shared'),
             ('Control', 'Some control each', 'Shared management'), ('Capital', 'Own inputs only', 'Shared capital'),
             ('Profit', 'As per contract (fees, royalty)', 'Shared as agreed'), ('Example', '<b>Franchise</b>', 'Tata Starbucks')]),
        ex('A franchise relationship is an example of a/an (a) equity-based joint venture (b) contractual joint venture (c) PPP (d) government company.',
           ['A franchise is only an agreement; no new jointly owned company', 'So it is contractual'],
           '(b) contractual joint venture')))

    cite('Ravi Meets Tanya In Low-cost Bangalore', 'Increased resources and capacity', 'Access to new markets and distribution networks',
         'Access to technology', 'Innovation', 'Low cost of production', 'Established brand name', 'Sahyadri Foods', 'Kaze Foods',
         'network of 3,000 shops in Maharashtra', 'production costs in Pune are far lower than in Osaka', '(i) Equity-based joint venture')
    C.append(card('c03-jv-ben', T[6],
        'State the <b>six benefits</b> of a joint venture.',
        ul('Increased <b>resources</b> and capacity', 'Access to new <b>markets</b> and distribution networks', 'Access to <b>technology</b>',
           '<b>Innovation</b>: new ideas from partners', '<b>Low cost</b> of production in India', 'Established <b>brand</b> name of the partner') +
        mn('"Ravi Meets Tanya In Low-cost Bangalore"'),
        ex('Sahyadri Foods (Pune) and Kaze Foods (Japan) form Sahyadri-Kaze Pvt Ltd, 50% each, sharing directors and profits. Sahyadri brings 3,000 shops and its well-known brand; '
           'Kaze finds costs in Pune far lower than in Osaka. Identify the JV type and Kaze\'s benefits.',
           ['New company, 50 : 50, shared directors and profits → equity-based', '"3,000 shops" → new markets and distribution',
            '"well-known brand" → established brand · "costs far lower" → low cost of production'],
           'Equity-based JV · markets &amp; distribution, brand name, low cost, more resources')))

    # ---------------- PPP ----------------
    gmr, aai = 74, 26
    tot = h.near(gmr + aai, 100)
    cite('tasks, obligations and risks are allocated between the public and private partners',
         'capital for investment, transfer of assets (often land), social responsibility, environmental awareness, local knowledge',
         'expertise in operations, management of tasks and innovation', 'Delhi International Airport (GMR group 74%, Airports Authority of India 26%)',
         'A: Under PPP, the private partner contributes expertise in operations and innovation. R: PPP allocates tasks, obligations and risks between public and private partners. Ans (a)')
    C.append(card('c03-ppp', T[7],
        'What is a <b>public–private partnership</b>? What does each partner bring?',
        '<div class="lt"><b>PPP</b> = a relationship between public and private entities, mainly for infrastructure and public services, that allocates <b>tasks, obligations and risks</b> between them in the best way.</div>' +
        ul('<b>Government</b> brings: capital, assets (often land), social responsibility, environmental awareness, local knowledge',
           '<b>Private partner</b> brings: expertise in operations, management and innovation',
           f'Ex: Delhi Airport (GMR {gmr}% + AAI {aai}% = {tot}%), KMP Expressway'),
        ex('A: Under PPP, the private partner contributes expertise in operations and innovation. R: PPP allocates tasks, obligations and risks between public and private partners. ' + AR,
           ['A is true', 'R is true and explains A: each partner takes the tasks it does best'],
           '(a)'),
        note=h.cite(N, 'Government gives LAND & CAPITAL, private gives SKILL & SPEED, both share RISK').replace('&', '&amp;')))

    cite('ministries, government departments, municipalities, state-owned enterprises', 'NGOs and community groups',
         'Power generation and distribution, water and sanitation, waste disposal', 'hospitals, school buildings, stadiums',
         'Kundli–Manesar–Palwal (KMP) Expressway', 'In the NCERT PPP model, the facility is financed and owned by the', 'Ans (b)')
    C.append(card('c03-ppp-who', T[7],
        'Who can be the partners in a PPP, and where are PPPs used?',
        ul('<b>Public partners</b>: ministries, government departments, municipalities, state-owned enterprises',
           '<b>Private partners</b>: Indian or foreign businesses and investors; NGOs and community groups may join',
           '<b>Used in</b>: power, water and sanitation, waste disposal, hospitals, schools, stadiums, roads, railways, airports, housing'),
        ex('In the NCERT PPP model, the facility is financed and owned by the (a) private partner (b) public sector (c) foreign investor (d) NGO.',
           ['The private party only designs and builds', 'Finance and ownership stay with the public sector'],
           '(b) public sector'),
        note='Indian examples: Delhi International Airport, the Kundli–Manesar–Palwal (KMP) Expressway.'))

    cite('Contract with a private party to design and build a public facility', 'the facility is financed and owned by the public sector',
         'transfer of design and construction risk to the private party', 'Design and construction risk transferred', 'project can be completed faster',
         'Conflict may arise on environmental issues', 'does not attract private finance easily', 'AquaBuild Ltd', 'carries the risk of construction delays',
         'In the NCERT PPP model, the facility is financed and owned by the', 'Public–private partnership (design–build model)')
    C.append(card('c03-ppp-model', T[7],
        'Describe the <b>NCERT PPP model</b>: features, strengths and weaknesses.',
        tbl(['Heading', 'Points'],
            [('Features', 'Private party designs and builds · public sector finances and owns · design and construction risk moves to the private party'),
             ('Strengths', 'Risk transferred · completed faster'),
             ('Weaknesses', 'Environmental conflict · little private finance'),
             ('Example', 'KMP Expressway: govt gave land; company laid the road')]),
        ex('Coimbatore Municipal Corporation provides land and money for a water plant; AquaBuild Ltd designs and builds it in 18 months and carries the risk of delays; the Corporation will run it. Identify the arrangement and two features.',
           ['Government body + private firm → PPP', '"designs and builds" → contract to design and build', '"carries the risk of construction delays" → risk transferred'],
           'PPP (design–build); financed and owned by the public sector; construction risk on the private firm'),
        note='Other models (Build–Operate–Transfer, annuity) make the private partner finance and run the asset too.'))

    # ---------------- 🪤 trap cards ----------------
    cite('Calling LIC or RBI a "government company" is wrong; they are statutory corporations')
    C.append(trap('t03-lic', T[2],
        work('Is LIC a government company?', ['The government owns LIC', 'A company owned by the government is a government company', 'Answer: yes']),
        'LIC was created by a special Act (LIC Act 1956), so it is a statutory corporation.',
        'LIC is a <b>statutory corporation</b> (like RBI, FCI); "special Act" is the clue. Government companies: SAIL, BHEL, NTPC.'))

    cite('Not 51% of authorised capital, not 51% of votes, not 51% of profits')
    C.append(trap('t03-51', T[3],
        work('A company\'s authorised capital is mostly held for the government; is it a government company?',
             ['The test is 51% of the capital', 'Authorised capital is the capital', 'Answer: yes, if 51% of authorised capital is the government\'s']),
        'The test is 51% of the PAID-UP share capital, not of authorised capital, votes or profits.',
        'Government company = at least <b>51% of paid-up</b> share capital held by the Central / State Government(s).'))

    cite('In the exam write "auditor appointed by the CAG; report placed before Parliament"')
    C.append(trap('t03-audit', T[3],
        work('Who appoints the auditor of a government company?', ['NCERT lists it as a feature', 'The book says the Central Government', 'Answer: the Central Government']),
        'The Companies Act 2013 (Sec 139(5)) gives this power to the Comptroller and Auditor-General.',
        'Auditor appointed by the <b>CAG</b>; the annual report is placed before Parliament / the State Legislature.'))

    C.append(trap('t03-ctrl', T[5],
        work('A Japanese MNC\'s Tokyo head office frames policies; its Pune unit takes routine decisions. Does this show centralised control?',
             ['Centralised control means the head office runs everything', 'Pune takes its own routine decisions', 'Answer: no, it is not centralised']),
        'Centralised control means broad policy from the head office only; daily work stays with the unit.',
        '<b>Yes</b>, centralised control: HQ frames broad policy and does not interfere in day-to-day operations.'))

    cite('Two private firms opening a joint restaurant chain = JV, never PPP', 'A PPP always has a government body on one side')
    C.append(trap('t03-ppp', T[7],
        work('Two private firms open a joint restaurant chain and share the risks. Name the arrangement.',
             ['Two partners share tasks and risks', 'Sharing tasks and risks is a partnership of PPP type', 'Answer: PPP']),
        'A PPP always has a government body on one side; two private firms make a joint venture.',
        'A <b>joint venture</b>. PPP = government + private partner, usually for infrastructure or a public service.'))

    return C
