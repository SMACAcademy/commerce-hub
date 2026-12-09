"""Ch 1 Business, Trade and Commerce: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch01_detail.html) with h.cite(...): the build stops if a name, list item, figure or answer is not in
the Notes. The only numbers (India's share of world income) are taken from Fig 1.1 and the differences are computed here.
Sample questions are the Notes' own MCQs, Assertion–Reason items and cases; trap cards come from the Notes' Trap boxes."""
import re

CH = 1
TITLE = 'Business, Trade and Commerce'
UNIT = '1'
TOPICS = [
    ('Indigenous banking: hundi and chitty', 'a-indigenous-banking-system'),
    ('Trade history of India', '1-2-history-of-trade-and-commerce-in-india'),
    ('India in the world economy', 'f-position-of-the-indian-sub-continent-in-the-wo'),
    ('Concept and features of business', '1-4-characteristics-of-business'),
    ('Business, profession and employment', '1-5-business-profession-and-employment-compared'),
    ('Industry', 'industry-converting-resources-into-useful-goods'),
    ('Commerce: trade and auxiliaries', 'commerce-removing-the-hindrances-between-produce'),
    ('Objectives of business', '1-7-objectives-of-business'),
    ('Business risk', '1-8-business-risk'),
]

GAPS = {
    'c01-hundi': '<b>unconditional</b>',
    'c01-feat': '<b>Regular</b> dealings',
    'c01-bpe': '<b>fee</b>',
    'c01-mfg': '<b>Synthetical</b>',
    'c01-hind': 'Time → <b>warehousing</b>',
    'c01-risk-kinds': '<b>only loss or no loss</b>',
    'c01-causes': '<b>Economic</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work = h.card, h.ex, h.trap, h.work
    N = 'ch01_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Indigenous banking ----------------
    cite('unconditional', 'transferred from hand to hand', 'bill of exchange', 'hundana', '"to collect"', 'Surat hundi')
    cite('A hundi that is payable to a named respectable person is', 'Ans (b)')
    C.append(card('c01-hundi', T[0],
        'What was a <b>hundi</b>, and why did merchants use it?',
        ul('A <b>written</b> instrument (in a local language) by which one merchant ordered another to <b>pay</b> a sum of money',
           'The order was <b>unconditional</b> and the hundi was <b>transferable</b> from hand to hand',
           'Worked like today\'s <b>bill of exchange</b> or cheque; the word comes from <i>hundana</i>, "to collect"',
           'Why: carrying coins over long, unsafe routes risked <b>theft</b>'),
        ex('A hundi that is payable to a named respectable person is (a) Dhani-jog (b) Sah-jog (c) Firman-jog (d) Dekhan-har.',
           ['"Sah" = a respectable person, so the hundi names who must be paid',
            'Dhani-jog = anyone · Firman-jog = to order · Dekhan-har = bearer'],
           '(b) Sah-jog'),
        note='Chitty / chit (mainly South India): members pay a fixed sum every month and the pool goes to one member each time.'))

    kinds = [('Dhani-jog', 'payable to <b>anyone</b> who presents it'),
             ('Sah-jog', 'payable only to a <b>named, respectable person</b>'),
             ('Firman-jog', 'payable <b>to order</b>'),
             ('Dekhan-har', 'payable to the <b>presenter or bearer</b>'),
             ('Jokhmi', 'drawn <b>against goods</b> sent; if the goods are lost, the drawer or holder bears the loss')]
    cite(*[k for k, _ in kinds], 'Payable to anyone who presents it', 'Payable to order', 'Payable to the presenter or bearer',
         'Drawn against goods sent', 'Darshani = payable at sight', 'Muddati = payable after a fixed period')
    cite('What does "muddati" mean in a hundi?', 'Payable after a fixed period (a time hundi)')
    C.append(card('c01-hundi-kinds', T[0],
        'Name the <b>five kinds of hundi</b>, and say what <b>darshani</b> and <b>muddati</b> mean.',
        ul(*[f'<b>{k}</b>: {v}' for k, v in kinds]) +
        '<div class="lt"><b>Darshani</b> = payable at sight · <b>Muddati</b> = payable after a fixed period (a time hundi)</div>',
        ex('Self-test: What does "muddati" mean in a hundi?',
           ['Darshani hundis are paid on presentation (at sight)', 'Muddati hundis wait for a fixed term'],
           'Payable after a fixed period (a time hundi)'),
        trap='Sah-jog names a respectable person; Dhani-jog pays anyone. Do not swap them.'))

    # ---------------- Trade history ----------------
    hist = ['Hundi &amp; chitty (indigenous banking)', 'Helpers in between (intermediaries)', 'Transport by land and sea',
            'Trading communities &amp; merchant corporations', 'Favourable balance of trade (Swarna Bhoomi)']
    cite('Hundi Helped Traders Travel Far', 'Silk Route', 'Uttarapatha', 'Dakshinapatha', 'Manigramam', 'Ainnurruvar', 'shrenis',
         'commission agents, brokers, wholesale dealers and distributors')
    cite('A: Hundis were widely used by Indian merchants', 'R: Carrying cash over long distances involved the risk of theft and robbery. Ans (a)')
    C.append(card('c01-hist', T[1],
        'Trade history of India: what are the <b>five</b> features the chapter describes?',
        ul('<b>Indigenous banking</b>: hundi and chitty; sahukars, shroffs, seths',
           '<b>Rise of intermediaries</b>: commission agents, brokers, wholesale dealers, distributors',
           '<b>Transport</b>: Silk Route, Uttarapatha, Dakshinapatha, sea routes',
           '<b>Trading communities and merchant corporations</b>: guilds (shrenis), Manigramam, Ainnurruvar',
           '<b>Favourable balance of trade</b>: gold and silver flowed in, "Swarna Bhoomi"') +
        mn('"Hundi Helped Traders Travel Far"'),
        ex('A: Hundis were widely used by Indian merchants. R: Carrying cash over long distances involved the risk of theft and robbery. ' + AR,
           ['A is true (hundis replaced cash)', 'R is true, and it is exactly WHY merchants used hundis'],
           '(a)')))

    centres = [('Broach (Bharuch)', 'greatest port of western India, on the Narmada'),
               ('Surat', 'western trade in the Mughal period; zari textiles; famous hundi'),
               ('Taxila', 'land route to Central Asia; banks; university'),
               ('Peshawar', 'exported wool, imported horses'),
               ('Mithila', 'sea trade with Java, Sumatra, Borneo'),
               ('Tamralipti', 'great eastern port')]
    cite('Greatest port of western India, on the Narmada', 'zari-bordered textiles', 'On the land route to Central Asia; banks',
         'Exported wool, imported horses', 'Sea trade with Java, Sumatra, Borneo', 'Great eastern port')
    C.append(card('c01-centres', T[1],
        'Match the trade centre: greatest port on the Narmada · Mughal-period hundi town · Central Asia route with banks · wool out, horses in · Java–Sumatra sea trade · great eastern port.',
        ul(*[f'<b>{k}</b>: {v}' for k, v in centres]),
        ex('Which centre was the greatest port of western India, on the river Narmada?',
           ['Western India + Narmada estuary', 'Surat is also western, but it is on the Tapi and is known for zari and the hundi'],
           'Broach (Bharuch)'),
        note='Others: Pataliputra (stones), Indraprastha (royal-road junction), Mathura, Varanasi (textiles), Ujjain (agate, muslin), Kanchi, Madurai (pearls, Romans), Kaveripattinam.'))

    cite('Spices, wheat, sugar, indigo, opium, sesame oil', 'Horses, animal products, Chinese silk, linen, wine, gold, silver, copper',
         'exports were far larger than imports', '"Swarna Bhoomi"', '"Swarna Dweep"')
    cite('India was called "Swarna Bhoomi" mainly because of', 'its favourable balance of trade and prosperity')
    C.append(card('c01-exim', T[1],
        'What did ancient India mainly <b>export</b> and <b>import</b>, and why was it called "Swarna Bhoomi"?',
        ul('<b>Exports</b>: spices, wheat, sugar, indigo, opium, sesame oil, cotton cloth, precious stones, pearls',
           '<b>Imports</b>: horses, Chinese silk, linen, wine, gold, silver, copper',
           '<b>Favourable balance of trade</b>: exports far larger than imports, so gold and silver flowed in → "Swarna Bhoomi" / "Swarna Dweep" (land / island of gold)'),
        ex('India was called "Swarna Bhoomi" mainly because of (a) its gold mines (b) its favourable balance of trade and prosperity (c) the British Empire (d) the 1991 reforms.',
           ['Gold came IN because India sold more than it bought', 'It is about trade, not mines'],
           '(b)')))

    # ---------------- India in the world economy ----------------
    # the shares are READ from Fig 1.1 itself: each bar's value label sits at the same x as its year label
    fig11 = h.fig(N, 0, "India's share of world income")
    lab = re.findall(r'<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)</text>', fig11)
    val = {x: float(t[:-1]) for x, y, t in lab if t.endswith('%') and float(x) > 50}
    yr = {x: t for x, y, t in lab if re.fullmatch(r'1 AD|\d{4}', t)}
    share = {yr[x]: h.g(val[x]) for x in yr}
    assert set(share) == {'1 AD', '1000', '1500', '1600', '1700', '1870', '1913', '1952', '1973'}, share
    fall = h.g(round(float(share['1700']) - float(share['1973']), 1))
    cite('gives 32% for both 1 AD and 1000 AD', 'about 25% of the world\'s industrial output', 'about 2% of global industrial output by 1900', 'about 29%')
    C.append(card('c01-world', T[2],
        'India\'s share of world income: what does the NCERT timeline show for <b>1 AD, 1000, 1700, 1952 and 1973</b>?',
        f'1 AD <b>{share["1 AD"]}%</b> · 1000 <b>{share["1000"]}%</b> · 1700 <b>{share["1700"]}%</b> · 1952 <b>{share["1952"]}%</b> · 1973 <b>{share["1973"]}%</b>'
        '<div class="lt" style="margin-top:6px">1st–7th century CE: largest economy (⅓–¼ of world wealth) · c. 1700–1750: about 25% of world industrial output · '
        'British rule turned India into an exporter of raw materials (about 2% of world industry by 1900).</div>',
        ex('By how many percentage points did India\'s share of world income fall from 1700 to 1973?',
           [f'1700: {share["1700"]}% · 1973: {share["1973"]}%', f'{share["1700"]} − {share["1973"]} = {fall}'],
           f'{fall} percentage points'),
        note='Book note: Maddison\'s own tables put 1000 AD nearer 29%; in the exam quote the NCERT figure, 32%.',
        fig=fig11))

    cite('stabilisation, restructuring and globalisation', 'Make in India (launched 25 Sep 2014)', 'Skill India and Digital India',
         'What three-pronged approach did India adopt in 1991?')
    C.append(card('c01-1991', T[2],
        'What was the <b>three-pronged approach</b> of the 1991 economic reforms?',
        '<b>Stabilisation</b> · <b>Restructuring</b> · <b>Globalisation</b>'
        '<div class="lt" style="margin-top:6px">(liberalisation of fiscal, monetary, trade, industry and foreign-investment policy). '
        'Today: Make in India (25 Sep 2014), Skill India, Digital India.</div>',
        ex('Self-test: What three-pronged approach did India adopt in 1991?',
           ['After 1947: planned, self-reliant development with public investment', '1991: a change of direction in three prongs'],
           'Stabilisation, restructuring, globalisation')))

    # ---------------- Concept and features ----------------
    cite('Economic activities', 'Non-economic activities', 'love, sympathy, sentiment, religion or patriotism', 'The motive decides',
         'business, profession and employment',
         'regular production or purchase and sale of goods and services with the motive of earning profit by satisfying human needs in society')
    cite('a grandmother knitting a sweater for her grandson', 'Ans (c)')
    C.append(card('c01-econ', T[3],
        'Define <b>business</b>. How is an economic activity different from a non-economic one?',
        '<div class="lt"><b>Business</b> = an economic activity involving the <b>regular</b> production or purchase and sale of goods and services with the motive of earning <b>profit</b> by satisfying human needs in society.</div>' +
        ul('<b>Economic</b>: done to earn a livelihood (business, profession, employment)',
           '<b>Non-economic</b>: done out of love, sympathy, sentiment, religion or patriotism',
           'The <b>motive</b> decides, not the act'),
        ex('Which is a non-economic activity? (a) a nurse working in a hospital (b) a tailor stitching clothes for customers (c) a grandmother knitting a sweater for her grandson (d) a teacher taking tuition for a fee.',
           ['(a), (b), (d) are done for salary, payment or fee', '(c) is done out of love: no money motive'],
           '(c)'),
        note='Same act, different activity: a chef cooking in her restaurant is business; cooking at home for the family is non-economic.'))

    feats = ['<b>Economic</b> activity', '<b>Production</b> or procurement of goods and services', '<b>Sale</b> or exchange for value',
             '<b>Regular</b> dealings', '<b>Profit</b> earning', '<b>Uncertainty</b> of return', 'Element of <b>risk</b>']
    cite('Every Product Sold Regularly Pays Uncertain Risk', 'Selling one\'s own old scooter once at a profit is not business because it lacks',
         '(b) regularity of dealings')
    C.append(card('c01-feat', T[3],
        'What are the <b>seven characteristics</b> of business?',
        ul(*feats) + mn('"Every Product Sold Regularly Pays Uncertain Risk"'),
        ex('Selling one\'s own old scooter once at a profit is not business because it lacks (a) profit (b) regularity of dealings (c) risk (d) exchange.',
           ['There was profit and an exchange', 'But a single sale is not business: dealings must be regular'],
           '(b) regularity of dealings'),
        trap='Growing vegetables for the family is not business (no sale); one sale is not business (not regular).'))

    # ---------------- Business, profession, employment ----------------
    rows = [('Start', 'Own decision', 'Prof. body + certificate', 'Appointment letter'),
            ('Qualification', 'No minimum', 'Prescribed', 'Set by employer'),
            ('Reward', 'Profit', 'Fee', 'Salary / wages'),
            ('Capital', 'As per size', 'Limited', 'Not needed'),
            ('Risk', 'High', 'Some', 'Little / none'),
            ('Transfer', 'Possible', 'No', 'No'),
            ('Code', 'Not prescribed', 'Prof. code', "Employer's norms")]
    cite('Professional fee', 'Salary or wages', 'Possible, with some formalities', 'Professional code of conduct must be followed',
         'Mother Never Quarrels, Really Can\'t Risk Telling Children Everything', 'The reward in a profession is', 'Ans (c)')
    tbl = ('<table class="cmp"><tr><th>Basis</th><th>Business</th><th>Profession</th><th>Employment</th></tr>' +
           ''.join(f'<tr><td>{b}</td><td>{x}</td><td>{"<b>fee</b>" if y == "Fee" else y}</td><td>{z}</td></tr>' for b, x, y, z in rows) + '</table>')
    C.append(card('c01-bpe', T[4],
        'Business vs profession vs employment: compare them on <b>establishment, qualification, reward, capital, risk, transfer and code of conduct</b>.',
        tbl + mn('Nine bases: "Mother Never Quarrels, Really Can\'t Risk Telling Children Everything" (+ nature of work, examples)'),
        ex('The reward in a profession is (a) profit (b) salary (c) fee (d) wages.',
           ['Business → profit · employment → salary or wages', 'Profession → professional fee'],
           '(c) fee'),
        trap='Always ask "what is the reward: profit, fee or salary?" before naming the activity.'))

    cite('Kavya trained as a pharmacist and works at a city hospital on a monthly salary', 'employment', 'business', 'profession',
         'member of ICAI', 'charges a fee')
    C.append(card('c01-bpe-case', T[4],
        'Define <b>profession</b> and <b>employment</b>.',
        ul('<b>Profession</b>: personalised, expert service using special knowledge and training, as a member of a professional body that controls entry and conduct (doctor, lawyer, CA)',
           '<b>Employment</b>: working for another person (the employer) under a service agreement, for a salary or wages (bank clerk, government officer)'),
        ex('Case: Kavya, a pharmacist, works at a city hospital on a monthly salary. Her uncle runs a medical store and earns a profit on the medicines he sells. '
           'Her cousin Arnav, a CA and member of ICAI, checks the store\'s accounts every year and charges a fee. Identify each activity.',
           ['Kavya: "monthly salary" → employment', 'Uncle: "earns a profit" → business', 'Arnav: "member of ICAI … charges a fee" → profession',
            'Quote the line from the case for each answer'],
           'Kavya: employment · uncle: business · Arnav: profession')))

    # ---------------- Industry ----------------
    cite('Extractive', 'Genetic', 'Breeds plants and animals for further reproduction', 'Poultry farms and fish hatcheries are', 'Ans (b)',
         'farming, mining, lumbering')
    C.append(card('c01-ind', T[5],
        'What are the three types of <b>industry</b>? Give the sub-types of primary and secondary.',
        ul('<b>Primary</b>: <i>extractive</i> (farming, mining, fishing, lumbering) · <i>genetic</i> (nurseries, poultry, cattle breeding, hatcheries)',
           '<b>Secondary</b>: <i>manufacturing</i> (creates form utility) · <i>construction</i> (buildings, dams, roads, bridges)',
           '<b>Tertiary</b> (service): transport, banking, insurance, warehousing … = auxiliaries to trade'),
        ex('Poultry farms and fish hatcheries are (a) extractive (b) genetic (c) construction (d) tertiary industries.',
           ['They breed animals for further reproduction', 'Extractive only draws products from nature'],
           '(b) genetic'),
        fig=h.fig(N, 1, 'industry and commerce')))

    mfg = [('Analytical', 'separates elements from one material', 'oil refinery'),
           ('Synthetical', 'combines ingredients into a new product', 'cement, soap, paint'),
           ('Processing', 'passes material through successive stages', 'sugar, paper'),
           ('Assembling', 'puts component parts together', 'car, TV, computer')]
    cite('An oil refinery is an example of', '(b) analytical', 'Separates different elements from one material', 'Combines several ingredients',
         'Passes material through successive stages', 'Puts together component parts', 'A Sugar Paper Assembly')
    C.append(card('c01-mfg', T[5],
        'What are the <b>four kinds of manufacturing</b> industry? Give an example of each.',
        ul(*[f'<b>{k}</b>: {d} ({e})' for k, d, e in mfg]) + mn('A-S-P-A: "A Sugar Paper Assembly"'),
        ex('An oil refinery is an example of (a) synthetical (b) analytical (c) processing (d) assembling industry.',
           ['A refinery splits crude oil into petrol, diesel, kerosene', 'Splitting one material = analytical'],
           '(b) analytical'),
        trap='Analytical SEPARATES (refinery); synthetical COMBINES (cement). Students swap them.'))

    cite('Green Leaf Nursery', 'Bharat Refineries', 'Deccan Builders', 'Primary — genetic', 'Secondary — manufacturing — analytical',
         'Secondary — construction')
    C.append(card('c01-ind-case', T[5],
        'Case drill: how do you <b>identify the type of industry</b> from a case?',
        ul('Breeds / extracts from nature → <b>primary</b> (genetic / extractive)',
           'Converts materials into goods → <b>secondary manufacturing</b>: separates? combines? stages? parts?',
           'Builds structures → <b>secondary construction</b>',
           'Supports trade (bank, transport, warehouse) → <b>tertiary</b>'),
        ex('Identify: (a) "Green Leaf Nursery" develops high-yield mango saplings. (b) "Bharat Refineries" separates petrol, diesel and LPG from crude oil. (c) "Deccan Builders" is constructing a flyover.',
           ['(a) breeding plants for further reproduction', '(b) separating elements from one material', '(c) building a structure'],
           '(a) primary – genetic · (b) secondary – manufacturing – analytical · (c) secondary – construction')))

    # ---------------- Commerce ----------------
    cite('Importing goods for the purpose of re-exporting them is called', '(b) entrepot trade', 'wholesale', 'retail', 'import', 'export')
    C.append(card('c01-trade', T[6],
        'What does <b>commerce</b> include? Name the kinds of trade.',
        '<div class="lt"><b>Commerce = Trade + Auxiliaries to trade</b>: all activities for the free flow of goods from producers to consumers.</div>' +
        ul('<b>Internal</b> (home) trade: wholesale (bulk, to retailers) · retail (small quantities, to consumers)',
           '<b>External</b> (foreign) trade: import · export · <b>entrepot</b> (import in order to re-export)'),
        ex('Importing goods for the purpose of re-exporting them is called (a) export trade (b) entrepot trade (c) wholesale trade (d) retail trade.',
           ['Goods come in only to go out again', 'That is entrepot trade'],
           '(b) entrepot trade')))

    hind = [('Persons', 'trade'), ('Place', 'transport'), ('Time', 'warehousing'), ('Risk', 'insurance'),
            ('Finance', 'banking'), ('Information', 'advertising')]
    cite('Please Pack Ten Rasgullas For Ishaan', 'Sunrise Pickles', 'Cold storage → time', 'Truck → place', 'Insurance → risk',
         'Cash credit → finance', 'Instagram advertisements → information')
    C.append(card('c01-hind', T[6],
        'Commerce removes <b>six hindrances</b>. Name each one and what removes it.',
        ul(*[f'{k} → <b>{v}</b>' for k, v in hind]) + mn('"Please Pack Ten Rasgullas For Ishaan"'),
        ex('Case: "Sunrise Pickles" stores jars in a cold storage, sends them by truck to Bengaluru, insures the trucks, takes a cash credit from its bank and runs Instagram advertisements. Name the hindrance each removes.',
           ['Cold storage → time (warehousing)', 'Truck → place (transport)', 'Insurance → risk', 'Cash credit → finance (banking)',
            'Instagram ads → information (advertising)'],
           'time · place · risk · finance · information'),
        note='Warehousing creates time utility; manufacturing creates form utility.'))

    cite('Advertising is what you pay for, PR is what you pray for', 'Warehousing removes the hindrance of', '(c) time',
         'Advertising is paid', 'Public relations is mostly unpaid')
    C.append(card('c01-aux', T[6],
        'Name the <b>auxiliaries to trade</b>. How does advertising differ from public relations?',
        ul('Transport &amp; communication · Banking &amp; finance · Insurance · Warehousing · Advertising &amp; PR · Packaging',
           '<b>Advertising</b> is <b>paid</b> (newspaper, TV, social media space)',
           '<b>Public relations</b> is mostly <b>unpaid</b> relationship building (press releases, events)') +
        mn('"Advertising is what you pay for, PR is what you pray for."'),
        ex('Warehousing removes the hindrance of (a) place (b) persons (c) time (d) risk.',
           ['Warehousing stores goods until they are needed', 'That bridges a gap in time (time utility)'],
           '(c) time')))

    cite('Business is wider than commerce', 'Business includes industry as well as commerce. Ans (a)', 'Trade ⊂ Commerce ⊂ Business')
    C.append(card('c01-scope', T[6],
        'Put <b>trade, commerce, industry and business</b> in order of width.',
        '<b>Trade ⊂ Commerce ⊂ Business</b><br>Commerce = trade + auxiliaries · Business = industry + commerce',
        ex('A: Business is wider than commerce. R: Business includes industry as well as commerce. ' + AR,
           ['A is true', 'R is true and explains A: business = industry + commerce'],
           '(a)'),
        trap='A bank is tertiary and an auxiliary to trade; it is not "trade".'))

    # ---------------- Objectives ----------------
    cite('Source of income', 'Source of finance for expansion', 'Indicates efficient working', 'Society\'s approval', 'Builds reputation',
         'A: Profit is the only objective of business', 'Ans (d)')
    C.append(card('c01-profit', T[7],
        'Why is <b>profit</b> essential for a business? Give five reasons.',
        ul('<b>Income</b> for the business persons', 'Source of <b>finance for expansion</b>', 'Indicates <b>efficiency</b>',
           'Society\'s <b>approval</b> of the business', 'Builds <b>reputation</b>'),
        ex('A: Profit is the only objective of business. R: Profit is a source of finance for expansion. ' + AR,
           ['A is false: chasing profit alone leads to exploitation, opposition and loss, so business needs multiple objectives',
            'R is true'],
           '(d)'),
        note='Profit-only → exploitation of customers and workers → they oppose the firm → it loses business.'))

    objs = ['<b>Market standing</b>: position compared with competitors', '<b>Innovation</b>: new ideas in products and in skills/methods',
            '<b>Productivity</b>: value of output ÷ value of inputs', '<b>Physical and financial resources</b>: acquire and use them well',
            '<b>Earning profits</b>: a reasonable return on capital', '<b>Social responsibility</b>']
    cite('My India Produces Plenty, Earns Smiles', 'Comparing the value of output with the value of input measures', '(c) productivity')
    C.append(card('c01-obj', T[7],
        'Name the <b>six areas</b> in which a business needs objectives.',
        ul(*objs) + mn('"My India Produces Plenty, Earns Smiles"'),
        ex('Comparing the value of output with the value of input measures (a) market standing (b) innovation (c) productivity (d) profitability.',
           ['Output compared with input = efficiency', 'That is productivity; profitability compares profit with capital'],
           '(c) productivity')))

    cite('Ankur Motors', 'battery can be swapped in two minutes', 'trains its workers in a new, faster assembly method',
         'produce more scooters with the same machines')
    C.append(card('c01-obj-case', T[7],
        'Case drill: how do you spot <b>innovation</b> and <b>productivity</b> in a case?',
        ul('<b>Innovation</b>: a new or improved product, OR new skills / methods used to make it',
           '<b>Productivity</b>: more output from the same inputs (or the same output from less)'),
        ex('"Ankur Motors" redesigns its e-scooter so the battery can be swapped in two minutes, trains its workers in a new, faster assembly method, and wants to produce more scooters with the same machines. Identify the objectives.',
           ['"battery can be swapped" → innovation in product', '"new, faster assembly method" → innovation in skills/activities',
            '"more scooters with the same machines" → productivity'],
           'Innovation (product and skills) · productivity')))

    # ---------------- Risk ----------------
    cite('possibility of inadequate profits or even losses due to uncertainties', 'Speculative risk', 'Pure risk', 'Only loss or no loss',
         'Loss from fire, where there is no chance of gain, is a', '(b) pure risk', 'Pure risks can be insured; speculative risks cannot')
    C.append(card('c01-risk-kinds', T[8],
        'What is <b>business risk</b>? How is speculative risk different from pure risk?',
        '<div class="lt"><b>Business risk</b> = the possibility of inadequate profits or even losses due to uncertainties or unexpected events.</div>' +
        ul('<b>Speculative</b>: gain <i>or</i> loss (demand, price, fashion) · cannot be insured',
           '<b>Pure</b>: <b>only loss or no loss</b>, never a gain (fire, theft, strike) · can be insured'),
        ex('Loss from fire, where there is no chance of gain, is a (a) speculative risk (b) pure risk (c) economic risk (d) financial risk.',
           ['Fire can only cause a loss (or nothing)', 'No chance of gain = pure risk'],
           '(b) pure risk')))

    cite('Risk is an essential part of every business', 'Business risks arise due to uncertainties', 'Degree of risk depends on the nature and size',
         'Profit is the reward for risk-taking', 'A business dealing in fashion garments faces a high degree of risk', 'Ans (a)')
    C.append(card('c01-risk-nature', T[8],
        'State the <b>nature</b> of business risk (four points).',
        ul('An <b>essential part</b> of every business: reduced, never eliminated', 'Arises from <b>uncertainties</b>',
           '<b>Degree</b> depends on the <b>nature and size</b> of business', '<b>Profit</b> is the reward for risk-taking ("no risk, no gain")'),
        ex('A: A business dealing in fashion garments faces a high degree of risk. R: The degree of risk depends on the nature of business. ' + AR,
           ['Fashion changes fast, so A is true', 'R is true and explains A'],
           '(a)'),
        trap='"Careful planning can remove risk completely" is false: risk can only be reduced.'))

    causes = [('Natural', 'flood, earthquake, lightning, famine'), ('Human', 'dishonesty, negligence, strikes, riots, inefficiency'),
              ('Economic', 'demand, competition, prices, technology; higher interest rates or taxes'),
              ('Other', 'political disturbance, boiler burst, exchange-rate changes')]
    cite('A sudden rise in the bank\'s interest rate on loans is a/an', 'Ans (c)', 'Nobody Has Escaped Ownership-risk', 'boiler bursts')
    C.append(card('c01-causes', T[8],
        'What are the <b>four causes</b> of business risk? Give examples.',
        ul(*[f'<b>{k}</b>: {v}' for k, v in causes]) + mn('N-H-E-O: "Nobody Has Escaped Ownership-risk"'),
        ex('A sudden rise in the bank\'s interest rate on loans is a/an (a) natural (b) human (c) economic (d) other cause of business risk.',
           ['Interest and tax rates are financial problems', 'Financial problems fall under economic causes'],
           '(c) economic')))

    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' Trap boxes ----------------
    cite('A doctor employed by a hospital on a monthly salary is in employment')
    C.append(trap('t01-doctor', T[4],
        work('Dr Meera works at a city hospital on a monthly salary. Identify her economic activity.',
             ['She is a qualified doctor with a professional degree', 'Doctors are professionals', 'Answer: profession']),
        'The reward decides, not the degree: a monthly salary from an employer is employment.',
        'Reward = salary under a service agreement → <b>employment</b>. The same doctor running her own clinic for fees would be in profession.'))

    cite('A bank is in the tertiary sector and is an auxiliary to trade')
    C.append(trap('t01-bank', T[6],
        work('Is a bank part of trade?', ['A bank buys and sells money', 'Buying and selling is trade', 'Answer: yes, banking is trade']),
        'Banking supports trade by providing finance; it is an auxiliary to trade, not trade itself.',
        'A bank is in the <b>tertiary sector</b> and is an <b>auxiliary to trade</b> (removes the hindrance of finance). Trade ⊂ Commerce ⊂ Business.'))

    cite('A rise in the interest rate or tax rate is an economic cause', 'A boiler burst is "other"')
    C.append(trap('t01-cause', T[8],
        work('Classify the cause of risk: (i) the bank raises its interest rate; (ii) a boiler bursts in the factory.',
             ['(i) It is a government / outside decision → other cause', '(ii) Machines are run by people → human cause']),
        'Interest and tax rate changes are economic (financial) causes; a boiler burst is mechanical failure, an "other" cause.',
        '(i) <b>Economic</b> (financial problem) · (ii) <b>Other</b> (mechanical failure), unless the case says a worker\'s negligence caused it.'))

    cite('Selling your old cycle once, even at a profit, is not business')
    C.append(trap('t01-once', T[3],
        work('Ravi sold his old cycle once for ₹500 more than he paid. Is this business?',
             ['He sold goods', 'He earned a profit', 'Answer: yes, it is business']),
        'A single sale is not business: dealings must be regular.',
        'Not business: it lacks <b>regularity of dealings</b>. Buying and selling used cycles every week would be business.'))

    cite('Pure risk', 'never a gain')
    C.append(trap('t01-pure', T[8],
        work('Is a change in fashion a pure risk?',
             ['A change in fashion can cause a loss', 'A risk that causes loss is pure risk', 'Answer: yes']),
        'Fashion can bring a gain as well as a loss, so it is speculative; pure risk is loss or no loss only.',
        'Change in fashion = <b>speculative</b> risk (gain or loss). Pure risk = fire, theft, strike (only loss or no loss).'))

    return C
