"""Ch 5 Emerging Modes of Business: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch05_detail.html) with h.cite(...): the build stops if a name, list item, figure or answer is not in the
Notes. The chapter has no calculations; the only figures (amounts and times in the cases, dates in the book notes) are cited.
Sample questions are the Notes' own MCQs, Assertion–Reason items and cases; trap cards come from the Notes' Trap boxes."""

CH = 5
TITLE = 'Emerging Modes of Business'
UNIT = '5'
TOPICS = [
    ('Emerging modes: what and why', '5-1-emerging-modes-of-business-what-and-why'),
    ('e-Business and e-commerce', '5-2-meaning-of-e-business'),
    ('Scope: B2B and B2C', '5-3-scope-of-e-business'),
    ('Scope: intra-B and C2C', 'iii-intra-b-commerce-within-the-business'),
    ('Applications of e-business', 'some-e-business-applications-ncert-box-a'),
    ('Benefits of e-business', '5-4-benefits-of-e-business'),
    ('Limitations of e-business', '5-5-limitations-of-e-business'),
    ('e-Business vs traditional business', '5-6-e-business-vs-traditional-business'),
    ('Read once: online trading, security', '5-7-the-rest-of-the-ncert-chapter-not-in-2026-27'),
]

GAPS = {
    'c05-eb': '<b>computer networks</b>',
    'c05-b2b': '<b>EDI</b>',
    'c05-c2c': '<b>Payment intermediary</b>',
    'c05-ben': '<b>Paperless</b> society',
    'c05-lim2': '<b>Digital divide</b>',
    'c05-trad2': '<td>High</td>',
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
    N = 'ch05_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Emerging modes ----------------
    cite('The mode of business means the manner in which business is done', 'the change is happening now and will continue',
         'they are new ways of doing the same business', 'Digitisation', 'Outsourcing', 'Internationalisation and globalisation',
         'Internal push', 'External pull', 'New technology makes the new ways possible',
         'Name the three strong trends shaping business today.', 'Digitisation (e-business), outsourcing, internationalisation / globalisation')
    C.append(card('c05-modes', T[0],
        'What are <b>emerging modes of business</b>? Name the three trends and say why modes change.',
        '<div class="lt"><b>Mode</b> = the manner in which business is done; <b>emerging</b> = changing now and will go on. New <b>ways</b>, not new businesses.</div>' +
        ul('<b>Digitisation</b> → e-business (this chapter)', '<b>Outsourcing</b>: outside specialists do some work (read once)',
           '<b>Internationalisation / globalisation</b> (Ch 11)',
           '<b>Why</b>: internal push (search for better, cheaper, faster ways) + external pull (competition, demanding customers) + new technology'),
        ex('Self-test: Name the three strong trends shaping business today.',
           ['Turning information into digital form → e-business', 'Getting outsiders to do work; doing business across countries'],
           'Digitisation (e-business), outsourcing, internationalisation / globalisation'),
        note='For 2026-27 only e-business is examined from this chapter.'))

    # ---------------- e-business and e-commerce ----------------
    cite('e-Business is the conduct of industry, trade and commerce using computer networks', 'an intranet',
         'interactions with its customers and suppliers over the internet', 'e-business is wider than e-commerce',
         'production, inventory management, product development, accounting and finance, and human resource management',
         'e-Business is best described as', '(b) conduct of industry, trade and commerce using computer networks', 'Ans (b)')
    C.append(card('c05-eb', T[1],
        'Define <b>e-business</b> and <b>e-commerce</b>. Which is wider?',
        ul('<b>e-Business</b> = the conduct of industry, trade and commerce using <b>computer networks</b> (internet, intranet, private networks)',
           '<b>e-Commerce</b> = a firm\'s dealings with its <b>customers and suppliers</b> over the internet: buying and selling (B2B + B2C)',
           'e-Business = e-commerce + production, inventory, product development, accounts and finance, HRM done electronically') +
        '<div class="lt"><b>e-commerce ⊂ e-business</b>, just as commerce ⊂ business</div>',
        ex('e-Business is best described as (a) buying and selling on the internet (b) conduct of industry, trade and commerce using computer networks (c) online banking (d) sending e-mails.',
           ['(a) is only e-commerce', 'e-Business covers industry, trade and commerce'],
           '(b)')))

    cite('Buying and selling over the internet', 'All business functions done over computer networks', 'Narrower — a part of e-business',
         'Wider — includes e-commerce', 'Mainly the internet', 'Internet + intranet + private networks',
         'A: e-Business is a wider term than e-commerce. R: e-Business also covers internal functions such as production, inventory and HR done electronically. Ans (a)')
    C.append(card('c05-ebec', T[1],
        'Distinguish <b>e-commerce</b> from <b>e-business</b>.',
        tbl(['Basis', 'e-Commerce', 'e-Business'],
            [('Meaning', 'Buying and selling online', 'All business functions over networks'), ('Scope', 'Narrower: a part', 'Wider: includes e-commerce'),
             ('Parties', 'Customers and suppliers (B2B, B2C)', 'Also departments and staff (intra-B, B2E)'),
             ('Network', 'Mainly the internet', 'Internet + intranet + private')]),
        ex('A: e-Business is a wider term than e-commerce. R: e-Business also covers internal functions such as production, inventory and HR done electronically. ' + AR,
           ['A is true', 'R is true and is exactly why it is wider'],
           '(a)'),
        note='Writing tip: give three bases: meaning, scope, parties.'))

    # ---------------- Scope ----------------
    cite('by function', 'by the parties involved', 'Big Brands Inform Consumers', 'C2B (inside B2C) and B2E (inside intra-B)',
         'Annapoorna Masala', 'through the printer\'s online portal', 'buy its spice mixes on Annapoorna\'s own app',
         'feeds orders into the company intranet', 'download payslips on the HR portal')
    C.append(card('c05-scope', T[2],
        'Explain the <b>scope of e-business</b>. Name the four types by parties.',
        ul('<b>By function</b>: production, finance, marketing, personnel; planning, organising, controlling',
           '<b>By parties</b>: <b>B2B</b> (other firms) · <b>B2C</b> (customers) · <b>Intra-B</b> (inside the firm) · <b>C2C</b> (between consumers)',
           'Hidden inside them: <b>C2B</b> (in B2C) and <b>B2E</b> (in intra-B)') +
        mn('"Big Brands Inform Consumers"'),
        ex('"Annapoorna Masala" orders pouches on a printer\'s online portal; families buy its spices on its own app; the sales team feeds orders into the company intranet for the factory; workers download payslips on the HR portal. Identify the types.',
           ['Printer\'s portal → B2B', 'Families on the app → B2C', 'Intranet to the factory → intra-B', 'HR portal → B2E'],
           'B2B · B2C · intra-B · B2E')))

    cite('place orders and monitor production and delivery of components', 'make payments', 'track stock in warehouses, in transit and with dealers in real time',
         'customised production', 'EDI (Electronic Data Interchange)', 'IndiaMART',
         'A car maker ordering seat belts from three vendors through a supplier portal is', '(c) B2B',
         'B2B commerce originally used ______ to exchange purchase orders and invoices.')
    C.append(card('c05-b2b', T[2],
        'What is <b>B2B commerce</b>? What does a firm use it for?',
        '<div class="lt"><b>B2B</b>: both parties are business firms: the firm with its suppliers of inputs and its dealers and distributors.</div>' +
        ul('<b>Place orders</b> and monitor production and delivery of parts', '<b>Make payments</b>',
           '<b>Track stock</b> in warehouses, in transit and with dealers in real time', 'Route a customer\'s <b>special order</b> to the factory (customised production)',
           'Began as exchange of orders and invoices by <b>EDI</b> (Electronic Data Interchange)'),
        ex('A car maker ordering seat belts from three vendors through a supplier portal is (a) B2C (b) C2C (c) B2B (d) intra-B.',
           ['Car maker = a firm; vendors = firms', 'Firm with firm = B2B'],
           '(c) B2B'),
        note='Indian examples: a retailer ordering on Udaan, a factory finding suppliers on IndiaMART.'))

    cite('Marketing activities online', 'Personal attention', 'Round-the-clock contact', 'Faster service', 'the ATM',
         'the consumer starts the contact', 'toll-free helpline', 'Which type of e-business is a corollary of B2C? Which is part of intra-B? C2B; B2E.')
    C.append(card('c05-b2c', T[2],
        'What does <b>B2C commerce</b> cover? What is C2B?',
        '<div class="lt"><b>B2C</b>: a firm at one end, its customers at the other; it covers the <b>whole marketing process</b>, before and after the sale.</div>' +
        ul('<b>Marketing online</b>: finding needs, promotion, even delivery of digital products', '<b>Personal attention</b>: made to the customer\'s specification',
           '<b>Round-the-clock contact</b>: 24 × 7, online surveys', '<b>Faster service</b>: the ATM gives cash first, paperwork later',
           '<b>C2B</b> (its corollary): the customer starts the contact: shops at will, toll-free complaints'),
        ex('Self-test: Which type of e-business is a corollary of B2C? Which is part of intra-B?',
           ['Customer starts the contact with the firm → C2B', 'Firm deals with its own staff → B2E'],
           'C2B; B2E')))

    # ---------------- Intra-B, C2C ----------------
    cite('Flexible manufacturing', 'Efficient inventory and cash management', 'Better communication', 'B2E (business-to-employees)',
         'online recruitment, interviews, selection and training', 'a VPN lets them work from anywhere',
         'The marketing department of a company sends each customer\'s design straight to the production department over the intranet. This is', '(b) intra-B',
         'Online recruitment, training and e-learning for staff are examples of')
    C.append(card('c05-intrab', T[3],
        'What is <b>intra-B commerce</b>? What is B2E?',
        '<div class="lt"><b>Intra-B</b>: departments and people of <b>one firm</b> interact over an <b>intranet</b>; this is what makes e-business wider than e-commerce.</div>' +
        ul('<b>Flexible manufacturing</b>: each order goes straight from marketing to production', '<b>Efficient inventory and cash</b> management',
           '<b>Better communication</b>: faster decisions and workflows',
           '<b>B2E</b>: e-recruitment, e-learning, field reports by e-mail, VPN work from anywhere'),
        ex('The marketing department sends each customer\'s design straight to the production department over the intranet. This is (a) B2B (b) intra-B (c) C2C (d) B2C.',
           ['Both parties are inside one firm', 'They use the intranet → intra-B'],
           '(b) intra-B'),
        note='MCQ: online recruitment, training and e-learning for staff = B2E (b).'))

    cite('starts with a consumer and ends with a consumer', 'no established market', 'OLX and Quikr', 'Ratings', 'Payment intermediary',
         'Consumer forums and pressure groups', 'market security', 'Riya of Guwahati', '40 five-star ratings',
         'released the money to Riya only after he confirmed', '(i) C2C commerce')
    C.append(card('c05-c2c', T[3],
        'What is <b>C2C commerce</b>? How do C2C platforms build trust?',
        '<div class="lt"><b>C2C</b>: starts and ends with a consumer; suits goods with <b>no established market</b> (used books, old phones). Ex: OLX, Quikr.</div>' +
        ul('<b>Ratings</b>: buyers and sellers rate each other', '<b>Payment intermediary</b>: the platform holds the money until delivery is accepted ("market security")',
           '<b>Consumer forums</b> and pressure groups warn others about bad sellers'),
        ex('Riya lists her old chemistry books on a classifieds app. A buyer sees she has 40 five-star ratings; he pays the app, which releases the money only after he confirms the books arrived. Identify the type and two features.',
           ['A consumer sells to a consumer → C2C', '"40 five-star ratings" → ratings', '"released the money only after he confirmed" → payment intermediary'],
           'C2C: ratings and a payment intermediary'),
        trap='PayPal stopped domestic payments in India in 2021: quote OLX, Quikr as C2C examples.'))

    rows = [('B2B', 'Firm ↔ firms', 'Vendor portal orders'), ('B2C', 'Firm → customers', 'Brand\'s own website'),
            ('C2B', 'Customer → firm', 'Helpline complaint'), ('Intra-B', 'Dept ↔ dept', 'Orders reach the factory'),
            ('B2E', 'Firm ↔ employees', 'Payslips on HR portal'), ('C2C', 'Consumer ↔ consumer', 'Used books on an app')]
    cite('Firm ↔ other firms (suppliers, dealers)', 'Firm → customers', 'Customer → firm', 'Department ↔ department', 'Firm ↔ its employees',
         'Consumer ↔ consumer (via a website)', 'Selling one\'s used cycle to another person through a classifieds app is', '(a) C2C')
    C.append(card('c05-types', T[3],
        'Six types of e-business by parties: who deals with whom? Give an example of each.',
        tbl(['Type', 'Who with whom', 'Example'], rows),
        ex('Selling one\'s used cycle to another person through a classifieds app is (a) C2C (b) B2C (c) C2B (d) B2B.',
           ['Seller is a person, buyer is a person', 'The app only connects them → C2C'],
           '(a) C2C'),
        note='Beyond the book: G2C (online tax returns), B2G (GeM). For the exam, explain the four main types.'))

    # ---------------- Applications ----------------
    apps = [('e-Procurement', 'online buying between firms: reverse auctions, digital marketplaces'),
            ('e-Bidding / e-Auction', '"quote your price"; e-tendering'),
            ('e-Communication / e-Promotion', 'e-mail, online catalogues, banners, surveys, video conferences'),
            ('e-Delivery', 'software, e-books, online advice, tickets printed at home'),
            ('e-Trading', 'online buying and selling of shares')]
    cite(*[a for a, _ in apps], 'reverse auctions (one buyer, many sellers bid the price down)', 'tickets printed at home',
         'Mass customisation', 'near mass-production cost', 'A government department inviting suppliers to submit quotations online is',
         '(b) e-tendering (e-bidding)')
    C.append(card('c05-apps', T[4],
        'Name the <b>applications of e-business</b> (NCERT Box A).',
        ul(*[f'<b>{a}</b>: {b}' for a, b in apps]),
        ex('A government department inviting suppliers to submit quotations online is (a) e-delivery (b) e-tendering (e-bidding) (c) e-trading (d) e-promotion.',
           ['Submitting tender quotations online', 'That is e-tendering, a form of e-bidding'],
           '(b) e-tendering'),
        note='Mass customisation: made to each buyer\'s choice at near mass-production cost (Tiruppur T-shirts with names).'))

    # ---------------- Benefits ----------------
    cite('Every Customer Shops Globally, Paperless', 'Ease of formation and lower investment', 'Convenience', 'Speed', 'Global reach / access',
         'Movement towards a paperless society', 'Sujatha of Machilipatnam', 'with ₹40,000 she built a simple website', 'Orders now arrive even at 1 a.m.',
         'a buyer from Singapore ordered twelve pieces', 'sends design photos to buyers within minutes', 'GST returns are filed online')
    C.append(card('c05-ben', T[5],
        'State the <b>five benefits</b> of e-business.',
        ul('<b>Ease of formation</b> and lower investment: no factory or showroom', '<b>Convenience</b>: 24 × 7 × 365; anything, anywhere, anytime',
           '<b>Speed</b>: click of a mouse; shorter cycle time', '<b>Global reach</b>: the internet has no boundaries',
           '<b>Paperless</b> society: less paperwork and red tape') +
        mn('"Every Customer Shops Globally, Paperless"'),
        ex('Sujatha did not rent a shop; with ₹40,000 she built a website. Orders arrive even at 1 a.m.; a buyer from Singapore ordered twelve pieces; she sends design photos within minutes; her GST returns are filed online. Identify five benefits.',
           ['"did not rent a shop … ₹40,000" → ease of formation, low investment', '"1 a.m." → convenience · "Singapore" → global reach',
            '"within minutes" → speed · "filed online" → paperless'],
           'Ease of formation, convenience, global reach, speed, paperless society')))

    cite('Networked people do better than net-worthed people', 'from the origin of demand to its fulfilment', 'processes run side by side',
         'The Information Technology Act, 2000', 'Cycle time is reduced in e-business because business processes become', '(b) simultaneous',
         '"Anything, anywhere, anytime" describes the benefit of', '(b) convenience')
    C.append(card('c05-ben2', T[5],
        'Explain "<b>networked, not net-worthed</b>", <b>cycle time</b> and the role of the <b>IT Act, 2000</b>.',
        ul('<b>Networked, not net-worthed</b>: good contacts can make up for little capital (an online "restaurant" with no kitchen)',
           '<b>Cycle time</b> = time from the origin of demand to its fulfilment; it falls because processes run <b>side by side</b>',
           '<b>IT Act, 2000</b>: gives legal recognition to electronic records and signatures (paperless society)'),
        ex('Cycle time is reduced in e-business because business processes become (a) sequential (b) simultaneous (c) hierarchical (d) manual.',
           ['Traditional: purchase → production → marketing → sales, one after another', 'e-Business: processes run at the same time'],
           '(b) simultaneous'),
        note='MCQ: "anything, anywhere, anytime" = convenience (b).'))

    cite('Expands the market to national and international buyers', 'operating costs fall gradually', 'supports a "pull" supply chain',
         'small firms can co-exist with big firms', 'competitive prices and discounts', 'more choice and customised products', 'new jobs',
         'direct interaction with sellers')
    C.append(card('c05-ben3', T[5],
        'Beyond the five main benefits: what more does e-business give the <b>firm</b> and the <b>consumer</b>?',
        '<b>To the firm</b>' + ul('Wider national and international <b>market</b>', '<b>Operating costs</b> fall', '"<b>Pull</b>" supply chain: make what is ordered',
                                  '<b>Small firms</b> co-exist with big ones') +
        '<b>To consumers and society</b>' + ul('<b>Lower prices</b> and discounts', '<b>More choice</b>, customised products', '<b>Quick delivery</b>',
                                               '<b>New jobs</b>; direct interaction with sellers'),
        ex('Self-test: Why is e-business called "networked, not net-worthed"?',
           ['Net worth = capital; network = contacts', 'e-Business needs little investment, so contacts matter more'],
           'Contacts matter more than capital; e-business needs little investment')))

    # ---------------- Limitations ----------------
    cite('Late Internet Nights Ruin People\'s Eyes', 'Low personal touch', 'Gap between order speed and delivery speed', 'Need for technology capability',
         'Higher risk due to anonymity', 'People\'s resistance', 'Ethical fallouts', 'StepUp', 'buyers cannot try the shoes on',
         'placed in one minute but takes six days', 'cannot use the app at all', 'a fake website copying StepUp\'s name')
    C.append(card('c05-lim', T[6],
        'State the <b>six limitations</b> of e-business.',
        ul('<b>Low personal touch</b>: unsuited to garments, cosmetics', '<b>Incongruence</b>: order in seconds, delivery in days',
           '<b>Need for technology skills</b> → digital divide', '<b>Risk from anonymity</b>: impersonation, card leaks, viruses, hacking',
           '<b>People\'s resistance</b> to new technology', '<b>Ethical fallouts</b>: tracking employees\' e-mails') +
        mn('"Late Internet Nights Ruin People\'s Eyes"'),
        ex('"StepUp" online shoe store: buyers cannot try the shoes on; an order placed in one minute takes six days to reach Ranchi; older customers cannot use the app; a fake website copying its name cheated buyers. Identify four limitations.',
           ['"cannot try" → low personal touch · "one minute … six days" → order–delivery gap', '"cannot use the app" → need for technology skills',
            '"fake website" → risk from anonymity'],
           'Low touch, order–delivery gap, digital divide, anonymity risk')))

    cite('society split into people familiar and unfamiliar with digital technology', '"cyber personalities"', 'impersonation', 'e-business is here to stay',
         'village-level centres', 'The division of society into those familiar and unfamiliar with digital technology is called', '(b) digital divide',
         'A: e-Business is less suitable for products like garments and cosmetics. R: e-Business lacks the personal touch and physical pre-sampling. Ans (a)')
    C.append(card('c05-lim2', T[6],
        'What is the <b>digital divide</b>? Why is e-business "here to stay" despite its limitations?',
        ul('<b>Digital divide</b>: society split into people familiar and unfamiliar with digital technology',
           '<b>Anonymity</b>: parties are "cyber personalities"; identity and location are hard to check',
           '<b>Being overcome</b>: more interactive websites (live chat, easy returns), faster networks, village-level centres'),
        ex('The division of society into those familiar and unfamiliar with digital technology is called (a) digital cash (b) digital divide (c) digital signature (d) cyber space.',
           ['e-Business needs computer skills besides the 3 R\'s', 'Those without them are left on the other side of a "divide"'],
           '(b) digital divide'),
        note='A–R: e-business is less suitable for garments and cosmetics because it lacks personal touch and pre-sampling: (a).'))

    # ---------------- vs traditional ----------------
    cite('Difficult (many procedures)', 'Near the source of raw materials or the market', 'Low — no physical facilities needed',
         'Indirect, through intermediaries', 'Hierarchical — top → middle → lower level → workers', 'Instantaneous', 'Vertical / tall',
         'Horizontal / flat', 'Simultaneous (concurrent); shorter cycle', 'Some Rich People Relax',
         'took a year to get approvals', '₹80 lakh', 'in two weeks from a rented flat', 'customers order directly on the website', 'within minutes')
    C.append(card('c05-trad1', T[7],
        'e-Business vs traditional business: compare on <b>setting up and running</b> the business.',
        tbl(['Basis', 'Traditional', 'e-Business'],
            [('Formation', 'Difficult', 'Simple'), ('Physical presence', 'Required', 'Not required'), ('Location', 'Near raw material / market', 'No need'),
             ('Set-up cost', 'High', 'Low'), ('Operating cost', 'High (owned facilities)', 'Low (network of relations)'),
             ('Contact', 'Indirect (intermediaries)', 'Direct'), ('Internal comm.', 'Hierarchical', 'Vertical, horizontal, diagonal'),
             ('Response time', 'Long', 'Instant'), ('Structure', 'Tall', 'Flat'), ('Process cycle', 'Sequential, long', 'Simultaneous, short')]) +
        mn('16 bases in 4 groups: Set up · Run · People · Reach ("Some Rich People Relax")'),
        ex('Mr Verma\'s showroom took a year to get approvals and cost ₹80 lakh; buyers come through local dealers. His nephew\'s "WoodNest" started in two weeks from a rented flat; customers order directly and get replies within minutes. Compare on four bases.',
           ['Formation: difficult ("a year") vs simple ("two weeks")', 'Set-up cost: high ("₹80 lakh") vs low ("rented flat")',
            'Contact: indirect ("local dealers") vs direct · response: long vs instant ("within minutes")'],
           'Formation, set-up cost, contact, response time')))

    cite('Much more', 'Much more (touch, try, taste)', 'digital products (music, books, software, videos) can be pre-sampled easily',
         'Technically and professionally qualified staff needed', 'Much — cyberspace has no boundaries', 'Shrinking', 'IT is a top government priority',
         'High — distance and anonymity of parties',
         'A: Transaction risk is lower in e-business than in traditional business. R: In e-business the parties are anonymous and far apart. Ans (d)')
    C.append(card('c05-trad2', T[7],
        'e-Business vs traditional business: compare on <b>people, products, reach and risk</b>.',
        tbl(['Basis', 'Traditional', 'e-Business'],
            [('Personal touch', 'Much more', 'Less'), ('Pre-sampling', 'Much more', 'Less (easy for digital goods)'),
             ('Human capital', 'Semi- / unskilled will do', 'Technically qualified'), ('Going global', 'Less', 'Much'),
             ('Govt patronage', 'Shrinking', 'Much'), ('Transaction risk', 'Low', 'High')]),
        ex('A: Transaction risk is lower in e-business than in traditional business. R: In e-business the parties are anonymous and far apart. ' + AR,
           ['R is true', 'R is the reason the risk is HIGHER online, so A is false'],
           '(d)'),
        note='For 4 marks pick formation, set-up cost, presence, contact; for 6 add response time and transaction risk. Always write both sides.'))

    cite('A: Internal communication in e-business is hierarchical. R: e-Business allows direct vertical, horizontal and diagonal communication. Ans (d)',
         'The organisation structure of an e-business tends to be', '(c) flat')
    C.append(card('c05-comm', T[7],
        'How do <b>internal communication</b> and <b>organisation structure</b> differ in an e-business?',
        ul('<b>Traditional</b>: hierarchical communication, top → middle → lower level → workers; tall structure, long chain of command',
           '<b>e-Business</b>: direct <b>vertical, horizontal and diagonal</b> communication; <b>flat</b> (horizontal) structure'),
        ex('A: Internal communication in e-business is hierarchical. R: e-Business allows direct vertical, horizontal and diagonal communication. ' + AR,
           ['R is true', 'So communication is NOT hierarchical: A is false'],
           '(d)'),
        note='MCQ: the structure of an e-business tends to be flat (c).'))

    # ---------------- Read once ----------------
    cite('pre-purchase (advertising, search), purchase (negotiation, deal, payment), delivery', 'registration (password-protected account)',
         'shopping cart', 'cash on delivery', 'UPI is the most used method', 'transaction risks', 'data storage and transmission risks',
         'cryptography', 'SSL', 'threat to intellectual property and privacy', 'BPO (call centres, payroll) and KPO (research, analytics)',
         'PayPal stopped domestic payments in India from 1 April 2021')
    C.append(card('c05-once', T[8],
        'Read once (not in the 2026-27 syllabus): online trading steps, security risks and outsourcing.',
        ul('<b>Stages</b>: pre-purchase → purchase → delivery', '<b>Buyer\'s steps</b>: registration → shopping cart → payment (COD, net banking, cards, digital cash; UPI today)',
           '<b>Risks</b>: transaction (default on order, delivery, payment) · data storage and transmission (virus, interception → cryptography, SSL) · IP and privacy',
           '<b>Outsourcing</b>: BPO (call centres, payroll), KPO (research, analytics)'),
        ex('The NCERT C2C example uses eBay and PayPal. Why is it out of date?',
           ['PayPal stopped domestic payments in India from 1 April 2021', 'Quote Indian C2C platforms instead'],
           'Use OLX and Quikr as C2C examples'),
        note='Read once for background; not examined in 2026-27.'))

    # ---------------- 🪤 trap cards ----------------
    cite('Do not write "e-business and e-commerce are the same"')
    C.append(trap('t05-same', T[1],
        work('Are e-business and e-commerce the same?', ['Both are business done online', 'People use the words for each other', 'Answer: yes, they are the same']),
        'People use them loosely, but the CBSE answer is e-commerce ⊂ e-business.',
        'No: <b>e-commerce</b> (buying and selling with customers and suppliers) is only a part of <b>e-business</b>, which adds intra-B functions.'))

    cite('Transaction risk is higher in e-business')
    C.append(trap('t05-risk', T[7],
        work('Compare transaction risk in traditional business and e-business.',
             ['e-Business is modern and uses technology', 'Modern methods are safer', 'Answer: lower risk in e-business']),
        'Online parties are anonymous and far apart, so transaction risk is higher.',
        'Traditional: <b>low</b> (face to face) · e-Business: <b>high</b> (distance and anonymity).'))

    cite('Pre-sampling is high for digital products (song previews, free e-book chapters)')
    C.append(trap('t05-sample', T[7],
        work('Can a buyer pre-sample products in e-business?', ['He cannot touch or try them', 'So there is no pre-sampling', 'Answer: never']),
        'Pre-sampling is less for physical goods, but digital products can be pre-sampled easily.',
        'Physical pre-sampling is <b>less</b>, but <b>digital products</b> (song previews, free e-book chapters) can be pre-sampled easily.'))

    h.cite('ch05_cheat', 'HR portal = B2E', 'intranet = intra-B', 'supplier portal = B2B')
    C.append(trap('t05-hr', T[3],
        work('Workers download payslips and apply for leave on the company\'s HR portal. Name the type of e-business.',
             ['A business is involved', 'It uses an online portal with another party', 'Answer: B2B']),
        'The other party is the firm\'s own employees, so it is B2E (part of intra-B).',
        '<b>B2E</b> (business-to-employees), a part of intra-B commerce. A supplier portal would be B2B.'))

    h.cite('ch05_cheat', 'structure is flat')
    C.append(trap('t05-flat', T[7],
        work('What is the shape of an e-business\'s organisation structure?',
             ['e-Business uses computer networks', 'Networks link the top to every level', 'Answer: tall, vertical']),
        'Direct vertical, horizontal and diagonal communication makes the structure flat.',
        '<b>Flat</b> (horizontal). Traditional business is tall (long chain of command).'))

    return C
