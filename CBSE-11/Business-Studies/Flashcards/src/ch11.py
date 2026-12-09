"""Ch 11 International Business: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch11_detail.html, and ch11_cheat.html for its summary lines) with h.cite(...): the build stops if a
name, step, document, date or answer is not in the Notes. The chapter has no worked figures; the export and import steps are
kept as Python lists and their counts (17 and 10) are checked against the Notes.
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and practice questions; trap cards come from the
Notes' Trap boxes and "Book notes & traps"."""

CH = 11
TITLE = 'International Business'
UNIT = '10'
TOPICS = [
    ('Meaning and reason', '11-1-meaning-of-international-business'),
    ('Domestic vs international', '11-3-domestic-business-vs-international-business'),
    ('Scope', '11-4-scope-of-international-business'),
    ('Benefits', '11-5-benefits-of-international-business'),
    ('Export procedure', '11-7-export-procedure'),
    ('Import procedure', '11-8-import-procedure'),
    ('Documents', '11-9-documents-used-in-international-trade'),
    ('WTO', '11-10-world-trade-organization-wto'),
    ('Modes of entry (read once)', '11-6-modes-of-entry-into-international-business-'),
    ('Export promotion (read once)', '11-11-export-promotion-and-international-institu'),
]

GAPS = {
    'c11-meaning': '<b>across national frontiers</b>',
    'c11-scope': '<b>invisible trade</b>',
    'c11-export1': '<b>letter of credit</b>',
    'c11-export4': '<b>mate\'s receipt</b>',
    'c11-payment': '<b>Against acceptance</b>',
    'c11-import': '<b>Retirement</b> of import documents',
    'c11-wto': '<b>1 January 1995</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')

EXPORT = ['Enquiry &amp; quotation (proforma invoice)', 'Order / indent', 'Creditworthiness + letter of credit', 'Export licence (IEC, RCMC, ECGC)',
          'Pre-shipment finance', 'Production / procurement', 'Pre-shipment inspection', 'Excise clearance', 'Certificate of origin',
          'Shipping space (shipping order)', 'Packing &amp; forwarding', 'Marine insurance', 'Customs clearance (shipping bill)',
          'Mate\'s receipt', 'Freight + bill of lading', 'Invoice', 'Securing payment']
IMPORT = ['Trade enquiry', 'Import licence / IEC', 'Foreign exchange', 'Order / indent', 'Letter of credit', 'Arranging finance',
          'Shipment advice', 'Retirement of import documents', 'Arrival of goods (import general manifest)', 'Customs clearance and release']


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def ol(items, start=1):
    return f'<ol class="ls" start="{start}">' + ''.join(f'<li>{x}</li>' for x in items) + '</ol>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def tbl(head, rows):
    return ('<table class="cmp"><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>')


def cards(h):
    card, ex, trap, work = h.card, h.ex, h.trap, h.work
    N = 'ch11_detail'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite('ch11_cheat', *p)
    T = [t for t, _ in TOPICS]
    C = []
    cite('The 17 steps of the export procedure (NCERT order)', 'The 10 steps of the import procedure (NCERT order)')
    assert len(EXPORT) == 17 and len(IMPORT) == 10

    # ---------------- Meaning ----------------
    cite('Business transactions taking place within the geographical boundaries of one nation', 'Business activities that take place across national frontiers',
         'capital, personnel, technology and intellectual property', 'Which of the following is NOT a part of international trade but is a part of international business?',
         '(c) setting up a factory abroad')
    C.append(card('c11-meaning', T[0],
        'What is <b>international business</b>? How is it wider than international trade?',
        '<div class="lt"><b>International business</b> = business activities that take place <b>across national frontiers</b>: movement of goods, services, capital, personnel, technology and intellectual property.</div>' +
        tbl(['Basis', 'Int. trade', 'Int. business'],
            [('Meaning', 'Export &amp; import', 'Trade + production, investment, licensing'),
             ('Scope', 'Narrow', 'Wide; includes trade'), ('Investment abroad', 'Not required', 'May be heavy')]),
        ex('Which of the following is NOT a part of international trade but is a part of international business? (a) export of rice (b) import of crude oil (c) setting up a factory abroad (d) export of tea.',
           ['Exports and imports are trade', 'A factory abroad is production / investment across borders'],
           '(c) setting up a factory abroad'),
        note='Domestic business = transactions within one nation (home trade).'))

    cite('countries cannot produce equally well or equally cheaply', 'geographical specialisation or territorial division of labour', 'Tiruppur for knitwear',
         'A: Nations engage in international trade', 'so no nation can produce everything equally well or cheaply. Ans (a)')
    C.append(card('c11-why', T[0],
        'What is the <b>basic reason</b> for international business?',
        ul('<b>Unequal</b> natural resources; labour, capital and their productivity differ between countries',
           'So no country can produce everything equally well or cheaply',
           'Each produces what it does best and buys the rest: <b>geographical specialisation</b> (territorial division of labour)'),
        ex('A: Nations engage in international trade. R: Natural resources and productivity differ among countries, so no nation can produce everything equally well or cheaply. ' + AR,
           ['A is true', 'R is true and is exactly why nations trade'],
           '(a)'),
        note='Inside India too: West Bengal is known for jute goods, Tiruppur for knitwear.'))

    # ---------------- Domestic vs international ----------------
    rows = [('Buyers, sellers', 'Same nation', 'Different nations'), ('Stakeholders', 'Same nation', 'Many nations'),
            ('Factor mobility', 'More', 'Less'), ('Customers', 'Homogeneous', 'Heterogeneous'), ('Business systems', 'Uniform', 'Vary'),
            ('Political risk', 'One system', 'Many systems'), ('Regulations', 'One country', 'Many; tariffs, quotas'),
            ('Currency', 'Home only', 'Many; exchange risk')]
    cite('Nine Naughty Monkeys Chased Big Purple Rubber Cars', 'A: International business involves greater risk than domestic business',
         'R: International business uses only the home currency. Ans (c)', 'More than one currency — exchange-rate risk')
    C.append(card('c11-dom-int', T[1],
        'Distinguish between <b>domestic</b> and <b>international business</b> on eight bases.',
        tbl(['Basis', 'Domestic', 'International'], rows) + mn('"Nine Naughty Monkeys Chased Big Purple Rubber Cars"'),
        ex('A: International business involves greater risk than domestic business. R: International business uses only the home currency. ' + AR,
           ['A is true: politics, laws and currencies of many nations', 'R is false: it uses more than one currency (exchange risk)'],
           '(c)')))

    # ---------------- Scope ----------------
    cite('My Sister Loves Football', 'Merchandise exports and imports', 'invisible trade', 'Licensing and franchising', 'Foreign investment',
         'Trade in services is also called', '(b) invisible trade')
    C.append(card('c11-scope', T[2],
        'What is the <b>scope</b> of international business?',
        ul('<b>Merchandise</b> exports and imports: tangible goods', '<b>Services</b>: tourism, transport, IT, banking = <b>invisible trade</b>',
           '<b>Licensing</b> (goods) and <b>franchising</b> (services) for a fee', '<b>Foreign investment</b>: direct (FDI) and portfolio') +
        mn('"My Sister Loves Football"'),
        ex('Trade in services is also called (a) visible trade (b) invisible trade (c) entrepot trade (d) merchandise trade.',
           ['Services cannot be seen or touched', 'So trade in them is invisible trade'],
           '(b) invisible trade')))

    cite('Direct investment (FDI)', 'controlling interest', 'Portfolio investment', 'without control or involvement in its operations',
         'Buying shares of a foreign company only to earn dividend is', '(b) portfolio investment')
    C.append(card('c11-fdi', T[2],
        'Distinguish <b>FDI</b> from <b>portfolio investment</b>, and <b>licensing</b> from <b>franchising</b>.',
        ul('<b>FDI</b>: plant and machinery abroad with a <b>controlling interest</b> (joint venture or wholly owned subsidiary)',
           '<b>Portfolio</b>: shares or loans for dividend or interest, <b>no control</b>',
           '<b>Licensing</b>: for goods (local bottlers of a soft-drink brand) · <b>franchising</b>: for services (a fast-food chain)'),
        ex('Buying shares of a foreign company only to earn dividend is (a) FDI (b) portfolio investment (c) licensing (d) joint venture.',
           ['Only dividend, no control', 'That is portfolio investment'],
           '(b) portfolio investment')))

    # ---------------- Benefits ----------------
    cite('Earning of foreign exchange', 'More efficient use of resources', 'Improving growth prospects and employment', 'Increased standard of living',
         'Prospects for higher profits', 'Increased capacity utilisation', 'Prospects for growth', 'Way out of intense competition at home',
         'Improved business vision', 'Sona Pumps, Coimbatore', 'can make 50,000 pumps a year', 'many rivals are cutting prices', 'where it gets better prices')
    cheat('FEGS', 'PC GoWiV')
    C.append(card('c11-benefits', T[3],
        'State the <b>benefits</b> of international business to <b>nations</b> and to <b>firms</b>.',
        ul('<b>Nations</b> ("FEGS"): foreign exchange · efficient use of resources · growth and employment · standard of living',
           '<b>Firms</b> ("PC GoWiV"): higher profits · capacity utilisation · growth · way out of competition · business vision'),
        ex('Case: Sona Pumps, Coimbatore, can make 50,000 pumps a year but Indian demand is only 30,000, and many rivals are cutting prices. It now supplies dealers in Kenya and Vietnam, where it gets better prices. Identify three benefits.',
           ['"50,000 … demand only 30,000" → capacity utilisation', '"rivals are cutting prices" → way out of intense competition',
            '"better prices" → higher profits'],
           'Capacity utilisation · way out of competition · higher profits')))

    # ---------------- Export procedure ----------------
    cite('Quote, Order, Credit, Licence | Finance, Produce, Inspect, Excise, Certificate | Space, Pack, Insure, Customs | Mate, Bill of lading, Invoice, Payment',
         '4 + 5 + 4 + 4 = 17', 'Explain the export procedure.')
    C.append(card('c11-export-all', T[4],
        'List the <b>17 steps</b> of the export procedure in order.',
        ol(EXPORT).replace('class="ls"', 'class="ls two"', 1) + mn('"Quote, Order, Credit, Licence | Finance, Produce, Inspect, Excise, Certificate | Space, Pack, Insure, Customs | Mate, B/L, Invoice, Payment"'),
        ex('Explain the export procedure. (6 marks)',
           ['Agree the deal (1–4)', 'Get the goods ready (5–9)', 'Get them to the port (10–13)', 'Get them on board and get paid (14–17)'],
           '17 steps in NCERT order, each with its document'),
        fig=h.fig(N, 0, 'The 17 steps of the export procedure')))

    cite('Tiruppur Knits', 'Al Noor Trading, Dubai', '(i) Proforma invoice', 'indent / export order', 'issued by Al Noor\'s (the importer\'s) bank',
         'the most secure method of payment in international trade')
    C.append(card('c11-export1', T[4],
        'Export steps 1–4: how is the <b>deal agreed</b>?',
        ol(['<b>Enquiry</b> and quotation: the exporter replies with a <b>proforma invoice</b>',
            '<b>Order / indent</b> from the importer', 'Check <b>creditworthiness</b> and ask for a <b>letter of credit</b> (importer\'s bank): the most secure method of payment',
            'Obtain the <b>export licence</b>: bank account, IEC, EPC + RCMC, ECGC']),
        ex('Case: Tiruppur Knits got an email from Al Noor Trading, Dubai, asking prices of 10,000 T-shirts; it replied with prices and terms; Al Noor sent a firm order; Tiruppur wants to be sure of payment. Name the two documents, and what it should ask for.',
           ['"replied with its prices and terms" → proforma invoice', '"sent a firm order" → indent', 'Sure of payment → a letter of credit from Al Noor\'s (importer\'s) bank'],
           'Proforma invoice · indent · letter of credit from the importer\'s bank')))

    cite('a bank account with an RBI-authorised bank', 'Import Export Code (IEC) number from the DGFT', 'Registration-cum-Membership Certificate (RCMC)',
         'registration with ECGC to cover the risk of non-payment', 'The IEC number is issued by the', 'Ans (b)',
         'What is RCMC and who issues it?', 'issued by the Export Promotion Council')
    C.append(card('c11-licence', T[4],
        'What are the <b>pre-requisites</b> for obtaining an export licence?',
        ul('<b>Bank account</b> with an RBI-authorised bank', '<b>IEC</b> (Import Export Code) from the <b>DGFT</b>: quoted on all export/import documents',
           'Registration with the <b>Export Promotion Council</b> (EEPC, AEPC) → <b>RCMC</b> (Registration-cum-Membership Certificate)',
           'Registration with <b>ECGC</b> against the risk of non-payment'),
        ex('The IEC number is issued by the (a) RBI (b) DGFT (c) ECGC (d) Customs House.',
           ['DGFT = Directorate General of Foreign Trade', 'IEC is issued by DGFT (today online, PAN-linked)'],
           '(b) DGFT')))

    cite('Obtaining pre-shipment finance', 'packing credit', 'Export (Quality Control and Inspection) Act, 1963', 'Export Inspection Agency (EIA)',
         'duty drawback', 'Letter of Undertaking (LUT)', 'tariff concessions', 'Which Act requires pre-shipment inspection?')
    C.append(card('c11-export2', T[4],
        'Export steps 5–9: how are the <b>goods got ready</b>?',
        ol(['<b>Pre-shipment finance</b> (packing credit) from the bank', '<b>Production</b> or procurement to the importer\'s specifications',
            '<b>Pre-shipment inspection</b> by the EIA under the Export (Quality Control and Inspection) Act, 1963',
            '<b>Excise clearance</b>; refund of duty = duty drawback (today GST: exports zero-rated, LUT)',
            '<b>Certificate of origin</b>: country of make, for tariff concessions'], 5),
        ex('Self-test: Which Act requires pre-shipment inspection?',
           ['Only good-quality goods should leave India', 'Inspection by the EIA under a 1963 law'],
           'Export (Quality Control and Inspection) Act, 1963')))

    cite('shipping order — an instruction to the captain to receive the goods on board', 'railway receipt', 'marine insurance policy', 'shipping bill',
         'carting order', 'Clearing and Forwarding (C&F) agent', 'The main document on the basis of which customs permits export is the', '(a) shipping bill')
    C.append(card('c11-export3', T[4],
        'Export steps 10–13: how do the goods <b>reach the port</b>?',
        ol(['<b>Shipping space</b>: the shipping company issues a <b>shipping order</b> to the captain',
            '<b>Packing and forwarding</b>: marking; railway receipt if sent by rail', '<b>Insurance</b>: marine insurance policy',
            '<b>Customs clearance</b>: the exporter files the <b>shipping bill</b>; carting order lets cargo into the dock; done by a C&amp;F agent'], 10),
        ex('The main document on the basis of which customs permits export is the (a) shipping bill (b) bill of entry (c) bill of lading (d) cart ticket.',
           ['Bill of entry is an import document', 'Customs grants permission to export on the shipping bill'],
           '(a) shipping bill')))

    cite('Kerala Spice Exports', 'Mate\'s receipt ("officer of the ship gave a receipt describing the condition")',
         'bill of lading ("paid the freight and got a document from the shipping company")', 'Sight draft — documents against payment (D/P)',
         '(iii) Negotiation of documents', 'airway bill')
    C.append(card('c11-export4', T[4],
        'Export steps 14–17: how are the goods <b>shipped and paid for</b>?',
        ol(['<b>Mate\'s receipt</b>: issued by the ship\'s mate when goods are loaded; handed over on paying port dues',
            '<b>Freight + bill of lading</b>: the shipping company issues the B/L against the <b>mate\'s receipt</b> (by air: airway bill)',
            '<b>Invoice</b> attested by customs', '<b>Securing payment</b>: documents + bill of exchange through the bank (negotiation), D/P or D/A'], 14),
        ex('Case: Kerala Spice Exports loaded 500 bags of pepper at Kochi; the ship\'s officer gave a receipt describing their condition; the C&amp;F agent paid port dues and freight and got a document from the shipping company; documents went through the bank, to be handed over only when the importer pays. Identify.',
           ['Officer\'s receipt → mate\'s receipt', 'Document from the shipping company → bill of lading', '"only when the importer pays" → sight draft (D/P)',
            'Sending documents through the bank → negotiation of documents'],
           'Mate\'s receipt · bill of lading · D/P · negotiation')))

    rows = [('Released', 'Against payment', '<b>Against acceptance</b>'), ('Payment', 'At sight', 'After a period (90 days)'),
            ('Risk to exporter', 'Low', 'Higher'), ('Credit to importer', 'No', 'For the period')]
    cite('Under D/A, documents are delivered to the importer against', '(b) acceptance of the bill of exchange', 'letter of indemnity',
         'bank certificate of payment', 'Explain the process of securing payment for exports')
    C.append(card('c11-payment', T[4],
        'How does an exporter <b>secure payment</b>? Distinguish D/P from D/A.',
        tbl(['Basis', 'D/P (sight)', 'D/A (usance)'], rows) +
        ul('Documents + bill of exchange sent through the bank = <b>negotiation</b> of documents',
           '<b>Letter of indemnity</b> to the bank: get the money at once', '<b>Bank certificate of payment</b> after payment'),
        ex('Under D/A, documents are delivered to the importer against (a) payment (b) acceptance of the bill of exchange (c) letter of indemnity (d) bill of entry.',
           ['D/A = documents against acceptance', 'The importer accepts the bill and pays later'],
           '(b) acceptance of the bill of exchange')))

    # ---------------- Import procedure ----------------
    cite('Every Little Fish Orders Lunch From Sea; Rice Arrives Cold', 'Describe the import procedure.', 'demurrage',
         'Penalty for imported goods lying uncleared at the port for want of payment is', 'Ans (b)')
    C.append(card('c11-import', T[5],
        'List the <b>10 steps</b> of the import procedure.',
        ol([x if x != 'Retirement of import documents' else '<b>Retirement</b> of import documents' for x in IMPORT]) +
        mn('"Every Little Fish Orders Lunch From Sea; Rice Arrives Cold"'),
        ex('Penalty for imported goods lying uncleared at the port for want of payment is (a) drawback (b) demurrage (c) royalty (d) premium.',
           ['Step 6, arranging finance, exists to avoid it', 'Goods lying at the port → demurrage'],
           '(b) demurrage'),
        fig=h.fig(N, 1, 'The 10 steps of the import procedure')))

    cite('Paying (D/P) or accepting (D/A) the bill of exchange to obtain the shipping documents', 'shipment advice', 'import general manifest',
         'The document on the basis of which cargo is unloaded at the Indian port is the', '(a) import general manifest',
         'the importer applies to an RBI-authorised bank')
    C.append(card('c11-import-terms', T[5],
        'Explain: <b>shipment advice</b>, <b>retirement of import documents</b> and the <b>import general manifest</b>.',
        ul('<b>Foreign exchange</b>: sanctioned by an RBI-authorised bank (step 3)',
           '<b>Shipment advice</b>: the exporter tells the importer the goods are shipped (invoice no., B/L no., vessel, date)',
           '<b>Retirement</b>: paying (D/P) or accepting (D/A) the bill of exchange to obtain the documents',
           '<b>Import general manifest</b>: given by the person in charge of the ship; the basis for unloading'),
        ex('The document on the basis of which cargo is unloaded at the Indian port is the (a) import general manifest (b) shipment advice (c) delivery order (d) bill of entry.',
           ['The ship\'s master lists the cargo for the dock officer', 'Unloading follows that list'],
           '(a) import general manifest')))

    cite('Rajkot Machine Tools', 'Mundra port', 'delivery order', 'port trust dues receipt', 'bill of entry', 'release order',
         'step 10, customs clearance and release of goods')
    C.append(card('c11-clearance', T[5],
        'Explain step 10: <b>customs clearance and release</b> of imported goods.',
        ol(['<b>Delivery order</b>: the shipping company endorses the B/L once freight is paid', '<b>Port trust dues receipt</b>: dock dues paid',
            '<b>Bill of entry</b> filled; customs duty paid', '<b>Examination</b> of the goods', '<b>Release order</b> from the port authority']),
        ex('Case: Rajkot Machine Tools imports CNC machines; at Mundra port the captain gave a document listing the cargo; its agent got the B/L endorsed, paid dock charges and got a receipt, filled a customs form for assessing duty, paid duty, and after examination the machines were released. Name the documents.',
           ['Cargo list → import general manifest', 'B/L endorsed → delivery order', 'Dock charges receipt → port trust dues receipt',
            'Duty form → bill of entry; release → release order'],
           'IGM · delivery order · port trust dues receipt · bill of entry · release order')))

    # ---------------- Documents ----------------
    docs = [('Proforma invoice', 'Exporter', 'Quotation'), ('Indent', 'Importer', 'Order'), ('Letter of credit', 'Importer\'s bank', 'Payment guarantee'),
            ('Shipping order', 'Shipping co.', 'Captain: take goods on board'), ('Shipping bill', 'Exporter → customs', 'Permission to export'),
            ('Mate\'s receipt', 'Ship\'s mate', 'Goods loaded'), ('Bill of lading', 'Shipping co.', 'Receipt + contract; title'),
            ('Cert. of origin', 'Consulate / agency', 'Country of make'), ('Cert. of inspection', 'EIC / EIA', 'Quality cleared'),
            ('Bill of entry', 'Importer', 'Assess customs duty'), ('Dock challan', 'Importer / agent', 'Dock dues paid')]
    cheat(*[d for d, _, _ in docs])
    cite('A letter of credit is issued by the', '(b) importer\'s bank')
    C.append(card('c11-docs', T[6],
        'Which document is <b>issued by whom</b>, and for what?',
        tbl(['Document', 'By', 'Purpose'], docs),
        ex('A letter of credit is issued by the (a) exporter\'s bank (b) importer\'s bank (c) RBI (d) shipping company.',
           ['The importer asks his own bank to guarantee payment', 'It is sent to the exporter'],
           '(b) importer\'s bank')))

    rows = [('Prepared by', 'Shipping company', 'Importer'), ('Used in', 'Export (shipment)', 'Import (customs)'),
            ('Purpose', 'Receipt + contract; title', 'Assess import duty'), ('Transferable', 'Yes, by endorsement', 'No')]
    cite('A: The bill of entry is filled in by the exporter. R: The bill of entry is used for assessing customs import duty. Ans (d)',
         'Which document is a document of title to goods?', '(b) bill of lading')
    C.append(card('c11-bl-be', T[6],
        'Distinguish the <b>bill of lading</b> from the <b>bill of entry</b>.',
        tbl(['Basis', 'Bill of lading', 'Bill of entry'], rows),
        ex('A: The bill of entry is filled in by the exporter. R: The bill of entry is used for assessing customs import duty. ' + AR,
           ['A is false: the importer fills it', 'R is true'],
           '(d)'),
        note='Only the bill of lading is a document of title to goods (MCQ).'))

    # ---------------- WTO ----------------
    cite('1 January 1995', 'Geneva, Switzerland', 'replacing GATT', '23 countries signed the General Agreement on Tariffs and Trade (GATT) in 1947',
         'Uruguay Round (1986–94)', 'Marrakesh Agreement (April 1994)', 'It has 166 members', 'about 98% of world trade', 'India is a founder member',
         'GATS', 'TRIPS', 'The WTO came into existence on', '(b) 1 January 1995')
    C.append(card('c11-wto', T[7],
        'What is the <b>WTO</b>? When and how did it come into being?',
        '<div class="lt"><b>WTO</b> = the permanent international organisation that frames and administers the rules of trade between nations. Set up on <b>1 January 1995</b>, headquarters <b>Geneva</b>.</div>' +
        ul('Replaced <b>GATT</b> (1947, 23 countries) after the Uruguay Round and the Marrakesh Agreement (April 1994)',
           '<b>166</b> members (about 98% of world trade); India a founder member',
           'Covers goods, services (<b>GATS</b>) and intellectual property (<b>TRIPS</b>)'),
        ex('The WTO came into existence on (a) 1 January 1948 (b) 1 January 1995 (c) 1 July 1991 (d) 15 April 1994.',
           ['April 1994 = Marrakesh Agreement signed', 'The WTO started working on 1 January 1995'],
           '(b) 1 January 1995'),
        note='The 2026-27 NCERT reprint dropped this section, but CBSE examines WTO meaning and objectives.'))

    objs = ['Raise <b>standards of living</b> and incomes', 'Full <b>employment</b> and growing real income', '<b>Expand</b> production and trade',
            '<b>Optimal use</b> of world resources (sustainable)', 'A share for <b>developing countries</b> in world trade',
            '<b>Reduce tariffs</b> and other barriers; end discrimination', 'An <b>integrated</b>, durable multilateral trading system']
    cite('Smart Students Earn Respect; Developing Teams Integrate', 'A: The WTO aims to reduce tariffs and other barriers to trade',
         'R: The WTO\'s headquarters is in Geneva. Ans (b)')
    C.append(card('c11-wto-obj', T[7],
        'State the <b>objectives</b> of the WTO.',
        ul(*objs) + mn('"Smart Students Earn Respect; Developing Teams Integrate"'),
        ex('A: The WTO aims to reduce tariffs and other barriers to trade. R: The WTO\'s headquarters is in Geneva. ' + AR,
           ['Both statements are true', 'Where it sits does not explain what it aims at'],
           '(b)')))

    cite('Administers the trade agreements', 'Forum for negotiations', 'Dispute Settlement Body', 'Trade Policy Review Mechanism',
         'Cooperates with the IMF and World Bank', 'Technical help and training for developing countries',
         'How many members does the WTO have, and where is it based?', '166; Geneva')
    C.append(card('c11-wto-fn', T[7],
        'State the <b>functions</b> of the WTO.',
        ul('<b>Administers</b> trade agreements (goods, services, TRIPS)', '<b>Forum</b> for trade negotiations', '<b>Settles disputes</b> (Dispute Settlement Body)',
           '<b>Reviews</b> trade policies', '<b>Cooperates</b> with the IMF and World Bank', '<b>Helps</b> developing countries'),
        ex('Self-test: How many members does the WTO have, and where is it based?',
           ['Latest members joined in 2024', 'Headquarters in Switzerland'],
           '166; Geneva')))

    # ---------------- Read once ----------------
    cite('Exporting / importing', 'Contract manufacturing (outsourcing)', 'Licensing / franchising', 'Joint venture', 'Wholly owned subsidiary',
         'Easiest; least investment and risk', 'Licensee may become a competitor', 'Full control; secrets protected')
    C.append(card('c11-modes', T[8],
        'Read once: the <b>modes of entry</b> into international business.',
        ul('<b>Exporting</b>: easiest, least investment and risk', '<b>Contract manufacturing</b>: no plant needed; quality may slip',
           '<b>Licensing / franchising</b>: royalty, little investment; licensee may become a competitor',
           '<b>Joint venture</b>: cost and risk shared; conflicts over control', '<b>Wholly owned subsidiary</b>: full control; huge investment and all the risk'),
        ex('Which mode of entry is the easiest, with the least investment and risk?',
           ['A plant, partner or subsidiary needs investment', 'Selling from home needs least'],
           'Exporting'),
        note='Not in the 2026-27 syllabus: read once.'))

    cite('Duty drawback — refund of customs duty on imported inputs used in exports', 'EPCG', 'RoDTEP', 'SEZs (SEZ Act 2005)', 'Status holders',
         'IMF (International Monetary Fund', 'World Bank (IBRD, 1944)', 'UNCTAD')
    C.append(card('c11-promo', T[9],
        'Read once: <b>export promotion</b> measures and international institutions.',
        ul('<b>Duty drawback</b>: refund of customs duty on imported inputs used in exports', '<b>Advance authorisation</b>, <b>EPCG</b>, <b>RoDTEP</b>',
           '<b>SEZs</b> and 100% <b>EOUs</b>; export finance; <b>status holders</b> (One to Five Star Export Houses)',
           '<b>IMF</b>: exchange stability, balance-of-payments loans · <b>World Bank</b>: development loans · <b>UNCTAD</b>: helps developing countries'),
        ex('What is duty drawback?',
           ['Exporters use imported inputs', 'The customs duty paid on them is refunded'],
           'Refund of customs duty on imported inputs used in exports'),
        note='Not in the 2026-27 syllabus: read once.'))

    # ---------------- 🪤 trap cards ----------------
    cite('A: An exporter demands a letter of credit from the importer. R: A letter of credit is issued by the exporter\'s bank. Ans (c)')
    C.append(trap('t11-lc', T[6],
        work('A: An exporter demands a letter of credit from the importer. R: A letter of credit is issued by the exporter\'s bank. ' + AR,
             ['The exporter wants to be sure of payment: A is true', 'He gets the L/C from his own bank: R is true', 'Answer: (a)']),
        'The L/C is issued by the importer\'s bank, not the exporter\'s.',
        '<b>(c)</b>: A is true; R is false (importer\'s bank).'))

    cite('The exporter files the', 'the importer files the')
    C.append(trap('t11-bills', T[6],
        work('Which document does an exporter file with customs to get permission to export?',
             ['Customs must assess the goods', 'Customs assessment uses the bill of entry', 'Answer: bill of entry']),
        'The bill of entry is the importer\'s customs form; the exporter files the shipping bill.',
        'Exporter → <b>shipping bill</b> · importer → <b>bill of entry</b>.'))

    cite('The mate\'s receipt comes before the bill of lading')
    C.append(trap('t11-mate', T[4],
        work('Put in order: bill of lading, mate\'s receipt, shipping bill.',
             ['The shipping company first issues the bill of lading', 'Then the goods are loaded and the mate gives a receipt', 'Order: B/L → mate\'s receipt → shipping bill']),
        'The shipping bill comes first (customs), and the B/L is issued only against the mate\'s receipt.',
        '<b>Shipping bill</b> (step 13) → <b>mate\'s receipt</b> (14) → <b>bill of lading</b> (15).'))

    cite('The proforma invoice is a quotation sent before the order; the commercial invoice is prepared after shipment')
    C.append(trap('t11-proforma', T[4],
        work('The importer asks for prices. What does the exporter send?',
             ['He sends his bill for the goods', 'The bill for goods is the commercial invoice', 'Answer: commercial invoice']),
        'A reply to an enquiry is a quotation: the proforma invoice. The commercial invoice comes after shipment.',
        '<b>Proforma invoice</b> (step 1: quotation) · commercial invoice (step 16: after shipment).'))

    cite('D/A (usance draft: documents against acceptance)')
    C.append(trap('t11-da', T[4],
        work('Under a D/A bill, when must the importer pay?',
             ['D/A releases the documents', 'Documents are released only on payment', 'Answer: at once, before he gets the documents']),
        'That is D/P (sight draft). Under D/A the importer only accepts the bill and pays after a fixed period.',
        'D/A: documents against <b>acceptance</b>; payment after a period (e.g. 90 days). D/P: documents against <b>payment</b>, at sight.'))

    return C
