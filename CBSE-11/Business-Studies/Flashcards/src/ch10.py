"""Ch 10 Internal Trade: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch10_detail.html, and ch10_cheat.html for its summary lines) with h.cite(...): the build stops if a
name, list item, date or answer is not in the Notes. The GST figures (the input-tax-credit chain for ceiling fans and the
Meera Textiles case) are computed here and tied to what the Notes print with h.near.
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and practice questions; trap cards come from the
Notes' Trap boxes and "Classic traps"."""

CH = 10
TITLE = 'Internal Trade'
UNIT = '9'
TOPICS = [
    ('Internal trade', '10-1-trade-and-its-types'),
    ('Services of wholesalers', '10-2-wholesale-trade-and-services-of-wholesalers'),
    ('Services of retailers', '10-3-retail-trade-and-services-of-retailers'),
    ('Itinerant retailers', '10-4-1-itinerant-retailers'),
    ('Fixed-shop retailers', '10-4-2-fixed-shop-retailers'),
    ('Departmental store', '10-5-1-departmental-store'),
    ('Chain stores', '10-5-2-chain-stores-or-multiple-shops'),
    ('Departmental vs chain store', '10-5-3-departmental-store-vs-chain-store'),
    ('GST', '10-7-goods-and-services-tax-gst'),
    ('Other retailers (read once)', '10-6-other-large-retailers-not-in-2026-27-syllab'),
]

GAPS = {
    'c10-internal': '<b>No customs</b> or import duty',
    'c10-ws-mfr': '<b>Bearing risk</b>',
    'c10-rt-cons': '<b>Regular availability</b>',
    'c10-itin-types': '<b>Market traders</b>',
    'c10-chain-ml': '<b>No bad debts</b>',
    'c10-gst-which': '<b>IGST</b>',
    'c10-council': '<b>¾ majority</b>',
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
    N = 'ch10_detail'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite('ch10_cheat', *p)
    r0 = lambda x: h.rs(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Internal trade ----------------
    cite('Buying and selling of goods and services within the boundaries of a nation is called internal trade', 'Within one country',
         'No customs or import duty', 'Payment in the country\'s legal tender', 'Done through intermediaries', 'Aim: equitable distribution',
         'No customs duty is levied on internal trade because', '(b) goods are produced and consumed within the country')
    C.append(card('c10-internal', T[0],
        'What is <b>internal trade</b>? State its features.',
        '<div class="lt"><b>Internal trade</b> = buying and selling of goods and services within the boundaries of a nation; divided into <b>wholesale</b> and <b>retail</b> trade.</div>' +
        ul('<b>Within one country</b>', '<b>No customs</b> or import duty (GST still applies)', 'Payment in <b>legal tender</b> (₹, UPI, cheque)',
           'Done through <b>intermediaries</b>: wholesalers and retailers', 'Aim: <b>equitable distribution</b>, quickly and cheaply'),
        ex('No customs duty is levied on internal trade because (a) it is small (b) goods are produced and consumed within the country (c) it is done by retailers (d) GST replaced customs duty.',
           ['Customs duty is charged when goods cross a national border', 'In internal trade the goods never leave the country'],
           '(b) goods are produced and consumed within the country'),
        fig=h.fig(N, 0, 'Wholesalers and retailers link')))

    rows = [('Meaning', 'Bulk, for resale', 'Small lots, to consumers'), ('Sells to', 'Retailers, industry', 'Ultimate consumers'),
            ('Capital', 'Large', 'Small'), ('Variety', 'One line', 'Many lines'), ('Price, margin', 'Lower; small margin', 'Higher; larger margin'),
            ('Location', 'Not important', 'Very important'), ('Credit', 'To retailers', 'To some regulars')]
    cite('What is meant by internal trade? How is it classified?', 'Buying and selling within one nation; no customs duty; legal tender; wholesale and retail',
         'Usually one line of goods (specialised)', 'Many lines of goods (variety)', 'Very important; near customers, attractive display')
    C.append(card('c10-whole-retail', T[0],
        'Distinguish between <b>wholesale trade</b> and <b>retail trade</b>.',
        tbl(['Basis', 'Wholesale', 'Retail'], rows),
        ex('What is meant by internal trade? How is it classified? (3 marks)',
           ['Meaning: buying and selling within one nation', 'Features: no customs duty, legal tender', 'Two kinds: wholesale and retail'],
           'Buying and selling within one nation; classified into wholesale and retail trade')))

    # ---------------- Wholesalers ----------------
    cite('Buying and selling of goods and services in large quantities for the purpose of resale or intermediate use',
         'wholesalers create place utility and time utility', 'These functions cannot be eliminated',
         'By storing goods till they are demanded, a wholesaler creates', '(b) time utility',
         'Which two utilities do wholesalers create?', 'Time utility (storage) and place utility (distribution)')
    C.append(card('c10-wholesale', T[1],
        'What is <b>wholesale trade</b>? Which utilities does a wholesaler create?',
        '<div class="lt"><b>Wholesale trade</b> = buying and selling in large quantities for resale or intermediate use; wholesalers take title and bear risk in their own name.</div>' +
        ul('Functions: bulk buying, grading, packing into small lots, storage, transport, promotion, market information, credit',
           'They cannot be eliminated: someone must do these functions',
           'Utilities: <b>time</b> (storage) and <b>place</b> (distribution)'),
        ex('By storing goods till they are demanded, a wholesaler creates (a) form utility (b) time utility (c) possession utility (d) place utility.',
           ['Storage bridges the gap between production and demand', 'A gap in time → time utility'],
           '(b) time utility')))

    mfr = ['Facilitating <b>large-scale production</b>: pools small orders', '<b>Bearing risk</b>: price fall, theft, spoilage, fire',
           '<b>Financial assistance</b>: cash payment, advances', '<b>Expert advice</b>: tastes, competition', '<b>Marketing</b> help',
           'Production <b>continuity</b>', '<b>Storage</b>: time utility']
    cite('Little Boys From Erode Make Paper Ships', 'Which is a service of the wholesaler to the manufacturer', '(c) financial assistance',
         'A: Wholesalers help manufacturers to produce on a large scale', 'R: Wholesalers pool the small orders of many retailers and buy in bulk. Ans (a)')
    C.append(card('c10-ws-mfr', T[1],
        'Explain the <b>seven services of wholesalers to manufacturers</b>.',
        ul(*mfr) + mn('"Little Boys From Erode Make Paper Ships"'),
        ex('Which is a service of the wholesaler to the manufacturer? (a) grant of credit (b) risk sharing (c) financial assistance (d) availability of goods.',
           ['Credit, risk sharing and availability go to retailers', 'Paying the producer cash = financial assistance'],
           '(c) financial assistance'),
        trap='"Bearing risk" and "financial assistance" go to the manufacturer; "risk sharing" and "credit" go to the retailer.'))

    ret = ['<b>Availability</b> of goods of many makers', '<b>Marketing support</b>: ads, promotion', '<b>Credit</b> to regular retailers',
           '<b>Specialised knowledge</b>: new products, décor, shelf space', '<b>Risk sharing</b>: retailer buys small lots']
    cite('All Monkeys Climb Slippery Rocks', 'Kaveri Agencies of Erode', 'pays Sakthi in cash on delivery', 'stores the cartons in its own godown',
         'gives 30 days\' credit', 'tells them which new products are moving fast', '(ii) Time utility')
    C.append(card('c10-ws-ret', T[1],
        'Explain the <b>five services of wholesalers to retailers</b>.',
        ul(*ret) + mn('"All Monkeys Climb Slippery Rocks"'),
        ex('Case: Kaveri Agencies of Erode pays Sakthi Foods in cash on delivery and stores the cartons in its own godown. To the 300 grocers it supplies, it gives 30 days\' credit and tells them which new products are moving fast. Name two services to each and the utility created by storing.',
           ['"pays … cash on delivery" → financial assistance; "own godown" → storage (to manufacturer)',
            '"30 days\' credit" → grant of credit; "new products moving fast" → specialised knowledge (to retailers)', 'Storing → time utility'],
           'Manufacturer: financial assistance, storage · retailers: credit, specialised knowledge · time utility')))

    # ---------------- Retailers ----------------
    prod = ['<b>Distribution</b> of goods (place utility)', '<b>Personal selling</b>', 'Enabling <b>large-scale operations</b>',
            'Collecting <b>market information</b>', 'Help in <b>promotion</b>']
    cite('the sale of goods and services directly to the ultimate consumers for their personal, non-business use', 'Don\'t Push Little Monkeys, Please',
         'Explain the services of retailers to wholesalers/manufacturers and to consumers')
    C.append(card('c10-retailer', T[2],
        'Who is a <b>retailer</b>? State the services of retailers to manufacturers and wholesalers.',
        '<div class="lt"><b>Retailer</b> = sells goods and services directly to ultimate consumers for personal, non-business use: the final stage of distribution. How or where the sale happens does not matter.</div>' +
        ul(*prod) + mn('"Don\'t Push Little Monkeys, Please"'),
        ex('Explain the services of retailers to wholesalers/manufacturers and to consumers. (6 marks)',
           ['Two lists: 5 points to producers, 6 to consumers', 'Producers: distribution, personal selling, large-scale operations, information, promotion',
            'Consumers: availability, new products, convenience, selection, after-sales, credit'],
           '5 + 6 points, each a bold heading + one line')))

    cons = ['<b>Regular availability</b> (the most important)', '<b>New products</b> information', '<b>Convenience</b> in buying',
            '<b>Wide selection</b>', '<b>After-sales</b> services', '<b>Credit</b> facilities']
    cite('Raju Never Comes Without A Cake', 'The most important service of a retailer to consumers is', '(b) regular availability of products')
    C.append(card('c10-rt-cons', T[2],
        'Explain the <b>six services of retailers to consumers</b>.',
        ul(*cons) + mn('"Raju Never Comes Without A Cake"'),
        ex('The most important service of a retailer to consumers is (a) credit (b) regular availability of products (c) after-sales service (d) personal selling.',
           ['Personal selling is a service to producers', 'Having goods ready whenever needed matters most'],
           '(b) regular availability of products')))

    cite('COD (Cash on Delivery)', 'FOB / FOR (Free on Board / Free on Rail)', 'CIF (Cost, Insurance and Freight)', 'E&OE (Errors and Omissions Excepted)',
         'The NCERT reprint prints the third term as "CFF"')
    C.append(card('c10-terms', T[2],
        'What do the trade terms <b>COD, FOB/FOR, CIF</b> and <b>E&amp;OE</b> mean?',
        ul('<b>COD</b>: cash on delivery; pay when goods arrive or they go back',
           '<b>FOB / FOR</b>: free on board / rail; seller bears costs till the goods reach the carrier',
           '<b>CIF</b>: cost, insurance and freight, up to the destination port',
           '<b>E&amp;OE</b>: errors and omissions excepted; a mistake on the invoice may be corrected later'),
        ex('The NCERT box prints the third term as "CFF". What is the correct term?',
           ['The term covers cost, insurance and freight', 'So the abbreviation is CIF'],
           'CIF (Cost, Insurance and Freight)')))

    # ---------------- Itinerant ----------------
    cite('Traders who do not have a fixed place of business', 'small traders with limited resources', 'deal in consumer goods of daily use',
         'stress customer service at the doorstep', 'they keep their small stock at home',
         'A: Itinerant traders operate with limited resources. R: They do not have a fixed place of business. Ans (b)')
    C.append(card('c10-itinerant', T[3],
        'Who are <b>itinerant retailers</b>? State their characteristics.',
        '<div class="lt"><b>Itinerant retailers</b> = traders with no fixed place of business; they move with their goods from street to street in search of customers.</div>' +
        ul('<b>Small</b> traders with limited resources', 'Deal in <b>daily-use</b> consumer goods', 'Service at the <b>doorstep</b>',
           'Keep their small <b>stock at home</b>'),
        ex('A: Itinerant traders operate with limited resources. R: They do not have a fixed place of business. ' + AR,
           ['Both statements are true', 'But having no shop is not why their resources are small'],
           '(b)')))

    types = ['<b>Peddlers and hawkers</b>: the oldest form; cart, cycle or head load, door to door',
             '<b>Market traders</b>: different places on fixed days; low-income buyers',
             '<b>Street traders</b> (pavement vendors): where a floating crowd gathers; shift rarely',
             '<b>Cheap jacks</b>: temporary shops, change locality now and then; also repairs']
    cite('Please Make Street Chaat', 'The oldest form of retailing', 'In Hosur, Ramu pushes a cart of greens', 'Lakshmi sets up her bangle stall at the Thursday market',
         'Joseph sells newspapers and snacks', 'Imran runs a small tin-roofed shoe-repair shop', 'Lakshmi — market trader', 'Imran — cheap jack',
         'Traders who open stalls at different places on fixed days are', 'Ans (b)')
    C.append(card('c10-itin-types', T[3],
        'Name and explain the <b>four types of itinerant retailers</b>.',
        ul(*types) + mn('"Please Make Street Chaat"'),
        ex('Case (Hosur): Ramu pushes a cart of greens through the lanes; Lakshmi sets up her bangle stall at the Thursday market in one village and the Sunday market in another; Joseph sells newspapers on the pavement outside the bus stand; Imran runs a tin-roofed shoe-repair shop and moves every few months. Identify each.',
           ['Ramu: door to door → peddler/hawker', 'Lakshmi: fixed days, different places → market trader',
            'Joseph: busy spot, floating crowd → street trader', 'Imran: temporary shop, moves, repairs → cheap jack'],
           'Hawker · market trader · street trader · cheap jack'),
        fig=h.fig(N, 1, 'Types of retailers')))

    cite('Itinerant traders survive despite large retailers. Why?', 'Low cost, doorstep service, reach, small quantities, rapport, serve low-income buyers, easy entry')
    cheat('Survive because: low cost, doorstep, reach, small lots, rapport')
    C.append(card('c10-survive', T[3],
        'Why do <b>itinerant traders survive</b> in spite of big retailers?',
        ul('<b>Low cost</b> (no rent) → low prices', '<b>Doorstep</b> service', '<b>Reach</b> lanes, villages, stations',
           '<b>Small</b>, flexible quantities', 'Personal <b>rapport</b> and bargaining', 'Serve <b>lower-income</b> buyers; <b>easy</b> to start'),
        ex('Itinerant traders survive despite large retailers. Why? (4 marks)',
           ['Think of what a mall cannot do', 'Cheap, at the door, everywhere, in small lots, personal'],
           'Low cost, doorstep service, reach, small quantities, rapport, serve low-income buyers, easy entry')))

    # ---------------- Fixed shops ----------------
    cite('G + four S\'s', 'General stores', 'Speciality shops', 'Street stall holders', 'Second-hand goods shops', 'Single-line stores',
         'greater resources than itinerant traders', 'enjoy greater credibility with customers',
         'A shop selling only children\'s ready-made garments is a', '(c) speciality shop')
    C.append(card('c10-fixed', T[4],
        'State the characteristics of <b>fixed-shop retailers</b> and name the five small fixed shops.',
        ul('Characteristics: <b>greater resources</b> · <b>durable</b> and non-durable goods · greater <b>credibility</b> and services',
           '<b>General stores</b>: daily needs, near homes, credit to regulars',
           '<b>Speciality shops</b>: one specific item (children\'s garments)', '<b>Street stall holders</b>: fixed stall at crossings, cheap goods',
           '<b>Second-hand</b> goods shops: used goods, antiques', '<b>Single-line</b> stores: one whole line, wide variety') +
        mn('"G + four S\'s"'),
        ex('A shop selling only children\'s ready-made garments is a (a) general store (b) single-line store (c) speciality shop (d) departmental store.',
           ['All garments would be a single-line store', 'Only one part of the line (children\'s) = speciality shop'],
           '(c) speciality shop')))

    cite('Distinguish between single-line stores and speciality stores', 'Whole line vs part of a line; variety vs depth; examples',
         'One whole product line (all kinds of garments)', 'Only a part of a line (only children\'s garments)')
    C.append(card('c10-single-spec', T[4],
        'Distinguish a <b>single-line store</b> from a <b>speciality shop</b>.',
        tbl(['Basis', 'Single-line', 'Speciality'],
            [('Range', 'One whole line', 'Part of a line'), ('Variety', 'Many items', 'Depth in one item'),
             ('Example', 'Shoes for all', 'Only sports shoes')]),
        ex('Distinguish between single-line stores and speciality stores. (3 marks)',
           ['Range: whole line vs part of a line', 'Variety vs depth', 'Give an example of each'],
           'Whole line, variety (all garments) vs part of a line, depth (only children\'s garments)')))

    # ---------------- Departmental store ----------------
    cite('everything from a pin to an elephant', 'Maximum facilities', 'Central location', 'Company form', 'Retailing + warehousing',
         'Centralised purchasing, decentralised selling', '"Centralised purchasing and decentralised sales" is a feature of', '(a) departmental store')
    C.append(card('c10-dept', T[5],
        'What is a <b>departmental store</b>? State its features.',
        '<div class="lt"><b>Departmental store</b> = a large establishment with many departments under one roof, meeting practically every need: "everything from a pin to an elephant".</div>' +
        ul('<b>Maximum facilities</b>; higher-class customers', '<b>Central location</b>', '<b>Company form</b> (joint stock company)',
           '<b>Retailing + warehousing</b>: buys direct, no middlemen', '<b>Centralised purchasing</b>, decentralised selling'),
        ex('"Centralised purchasing and decentralised sales" is a feature of (a) departmental store (b) street trader (c) mail order house (d) hawker.',
           ['One purchase department buys for all', 'Each department sells its own goods'],
           '(a) departmental store')))

    cite('A CAt EPisode', 'Lazy Hippos Hate Itching', 'Attracts a large number of customers', 'Convenience in buying', 'Attractive services',
         'Economy of large-scale operations', 'Promotion of sales', 'Lack of personal attention', 'High operating cost', 'High possibility of loss',
         'Inconvenient location', 'A: Departmental stores are popular with lower-income customers', 'R: Departmental stores have high operating costs. Ans (d)')
    C.append(card('c10-dept-ml', T[5],
        'State the <b>advantages</b> and <b>limitations</b> of a departmental store.',
        ul('<b>Advantages</b>: attracts customers · convenience · attractive services · economy of large scale · promotion of sales',
           '<b>Limitations</b>: lack of personal attention · high operating cost · high possibility of loss · inconvenient location') +
        mn('Advantages "A CAt EPisode" · limitations "Lazy Hippos Hate Itching"'),
        ex('A: Departmental stores are popular with lower-income customers. R: Departmental stores have high operating costs. ' + AR,
           ['R is true: many services raise costs', 'High costs mean high prices, so A is false'],
           '(d)')))

    # ---------------- Chain stores ----------------
    cite('Networks of retail shops owned and operated by manufacturers or intermediaries', 'Located in populous localities',
         'Centralised manufacturing / procurement', 'Branch manager', 'Control by head office', 'Fixed prices, cash sales', 'Inspectors',
         'Bata shoe stores, Raymond', 'Who controls the branches of a chain store?', 'The head office, through branch managers and inspectors')
    C.append(card('c10-chain', T[6],
        'What are <b>chain stores</b> (multiple shops)? State their features.',
        '<div class="lt"><b>Chain stores</b> = networks of identical retail shops owned by a manufacturer or intermediary, selling standardised, branded goods with fast turnover (Bata, Raymond).</div>' +
        ul('<b>Populous localities</b>, near customers', '<b>Central procurement</b> at the head office', '<b>Branch manager</b>, daily reports',
           '<b>Head-office control</b> and <b>inspectors</b>', '<b>Fixed prices</b>, cash sales'),
        ex('Self-test: Who controls the branches of a chain store?',
           ['Each shop is run by a branch manager who reports daily', 'Policies come from one centre'],
           'The head office, through branch managers and inspectors')))

    cite('Every Elephant Needs Tasty Dosa, Lots Fresh', 'Economies of scale', 'Elimination of middlemen', 'No bad debts', 'Transfer of goods',
         'Diffusion of risk', 'Low cost', 'Flexibility', 'Limited selection of goods', 'Lack of initiative', 'Lack of personal touch',
         'Difficult to change demand', '"Diffusion of risk" is an advantage of', '(b) multiple shops')
    C.append(card('c10-chain-ml', T[6],
        'State the <b>seven advantages</b> and <b>four limitations</b> of chain stores.',
        ul('<b>Economies</b> of scale', '<b>Elimination</b> of middlemen', '<b>No bad debts</b> (cash only)', '<b>Transfer</b> of goods between shops',
           '<b>Diffusion</b> of risk', '<b>Low cost</b>', '<b>Flexibility</b>: close or shift a shop') +
        mn('"Every Elephant Needs Tasty Dosa, Lots Fresh"') +
        '<div class="lt" style="margin-top:6px"><b>Limitations</b>: limited selection · lack of initiative · lack of personal touch · difficult to change demand.</div>',
        ex('"Diffusion of risk" is an advantage of (a) departmental stores (b) multiple shops (c) itinerant traders (d) mail order houses.',
           ['Many shops in many places', 'The loss of one shop is covered by the profits of others'],
           '(b) multiple shops')))

    # ---------------- Departmental vs chain ----------------
    rows = [('Location', 'Central', 'Many localities'), ('Range', 'All needs', 'Limited line'), ('Services', 'Maximum', 'Guarantee, repair'),
            ('Pricing', 'Not uniform; discounts', 'Fixed, uniform'), ('Customers', 'High-income', 'All, incl. low-income'),
            ('Credit', 'To regulars', 'Cash only'), ('Flexibility', 'Some (variety)', 'Little')]
    cite('Lucky Ravi Sells Pani-puri; Customers Come Fast', 'Sundaram Mega Mart', 'Padam Footwear', '80 identical shops across Tamil Nadu',
         'same printed price', 'no credit is given', 'monthly credit to regular customers', 'Sundaram Mega Mart — departmental store',
         'Padam Footwear — chain store / multiple shop')
    C.append(card('c10-dept-chain', T[7],
        'Distinguish between a <b>departmental store</b> and a <b>chain store</b>.',
        tbl(['Basis', 'Departmental', 'Chain'], rows) + mn('"Lucky Ravi Sells Pani-puri; Customers Come Fast"'),
        ex('Case: "Sundaram Mega Mart" is a five-floor building in the heart of Coimbatore with groceries, clothes, furniture and electronics, a food court, home delivery and monthly credit. '
           '"Padam Footwear" has 80 identical shops across Tamil Nadu selling its own brand at the same printed price, with no credit. Identify and distinguish.',
           ['"heart of Coimbatore" vs "80 identical shops" → location', '"groceries … electronics" vs "its own brand" → range',
            '"clearance sales" vs "same printed price" → pricing', '"monthly credit" vs "no credit" → credit'],
           'Sundaram: departmental store · Padam: chain store'),
        trap='Both cut middlemen and enjoy economies of scale: similarities, not differences.'))

    # ---------------- GST ----------------
    cite('destination-based, single tax on the supply of goods and services', 'from 1 July 2017', 'One Nation, One Tax', '17 indirect taxes',
         '13 cesses', 'GST was introduced in India from', '(b) 1 July 2017')
    C.append(card('c10-gst', T[8],
        'What is <b>GST</b>? When was it introduced, and what did it replace?',
        '<div class="lt"><b>GST</b> = a destination-based, single tax on the <b>supply</b> of goods and services at every stage of value addition, with credit for tax paid earlier. Introduced from <b>1 July 2017</b>: "One Nation, One Tax".</div>' +
        ul('Subsumed <b>17</b> indirect taxes (excise, service tax, VAT, CST, entry tax, octroi …) and <b>13</b> cesses',
           'Made India one <b>unified market</b>'),
        ex('GST was introduced in India from (a) 1 April 2017 (b) 1 July 2017 (c) 1 July 2016 (d) 22 September 2025.',
           ['GST began mid-year, not on 1 April', '22 Sep 2025 only changed the rates'],
           '(b) 1 July 2017')))

    cite('One DUal DEstination — Input Credit, Council, Slabs, Zero exports, Threshold, GSTN', 'Tax on "supply"', 'Destination-based consumption tax',
         'Dual GST', 'Exports and supplies to SEZs are zero-rated', 'Threshold exemption', 'Technology-driven — GSTN', 'Last buyer bears the tax',
         'A: GST is a destination-based tax', 'R: The State where goods are finally consumed gets the State share of the tax. Ans (a)')
    C.append(card('c10-gst-feat', T[8],
        'State the <b>key features</b> of GST.',
        ul('<b>One nation, one tax</b>', '<b>Dual</b>: CGST + SGST within a State, IGST between States', '<b>Destination</b>-based: consuming State gets the tax',
           '<b>Input tax credit</b>: no tax on tax', '<b>GST Council</b> fixes rates', '<b>Slabs</b>: 5% and 18% (+ 40%)',
           '<b>Zero-rated</b> exports and SEZ supplies', '<b>Threshold</b>: ₹40 lakh goods / ₹20 lakh services', '<b>GSTN</b>: online') +
        mn('"One DUal DEstination — Input Credit, Council, Slabs, Zero exports, Threshold, GSTN"'),
        ex('A: GST is a destination-based tax. R: The State where goods are finally consumed gets the State share of the tax. ' + AR,
           ['A is true', 'R is true and is what "destination-based" means'],
           '(a)'),
        note='The final consumer bears the full GST; each dealer only passes it on.'))

    # Meera Textiles (Notes Case 4), computed
    v1, v2, rate = 200000, 100000, 5
    cg = h.near(v1 * rate / 2 / 100, 5000)
    sg = cg
    tot1 = h.near(cg + sg, 10000)
    ig = h.near(v2 * rate / 100, 5000)
    cite('Meera Textiles, Salem (Tamil Nadu)', 'Anand Garments in Erode', 'Kiran Traders in Hyderabad (Telangana)', 'CGST 2.5% = ₹5,000 + SGST 2.5% = ₹5,000 (total ₹10,000)',
         'IGST 5% = ₹5,000', 'A dealer in Kochi (Kerala) sells goods to a buyer in Mangaluru (Karnataka)', 'Imports — treated as inter-state supplies')
    C.append(card('c10-gst-which', T[8],
        'Which GST is charged on an <b>intra-state</b> sale, an <b>inter-state</b> sale and an <b>import</b>?',
        ul('Same State → <b>CGST + SGST</b> (UTGST in a UT without a legislature), rate split half and half',
           'Different States → <b>IGST</b>; the destination State gets the State share',
           'Imports → treated as inter-state: IGST plus customs duty'),
        ex(f'Meera Textiles, Salem (TN), sells cloth worth {r0(v1)} to Erode (TN) and {r0(v2)} to Hyderabad (Telangana); GST {rate}%. Which taxes, and how much?',
           [f'Salem → Erode: same State → CGST {h.g(rate / 2)}% = {r0(cg)} + SGST {h.g(rate / 2)}% = {r0(sg)} = {r0(tot1)}',
            f'Salem → Hyderabad: different States → IGST {rate}% = {r0(ig)}', 'Telangana gets the State share: GST is destination-based'],
           f'CGST {r0(cg)} + SGST {r0(sg)} · IGST {r0(ig)}'),
        fig=h.fig(N, 2, 'Which GST is charged')))

    # ITC chain (Notes illustration), computed
    vals = [100000, 120000, 150000]
    gr = 18
    gst = [v * gr / 100 for v in vals]
    paid = [gst[0]] + [gst[i] - gst[i - 1] for i in (1, 2)]
    added = [vals[0]] + [vals[i] - vals[i - 1] for i in (1, 2)]
    for a, b in zip(gst, (18000, 21600, 27000)): h.near(a, b)
    for a, b in zip(paid, (18000, 3600, 5400)): h.near(a, b)
    total = h.near(sum(paid), 27000)
    h.near(total, gst[-1])
    cite('ceiling fans', '1,20,000', '21,600', '3,600', '5,400', 'The government gets ₹27,000 in all = 18% of the final price ₹1,50,000',
         'The mechanism that removes the cascading effect under GST is', '(b) input tax credit',
         'A: GST avoids "tax on tax"', 'R: A dealer can set off the GST paid on purchases against GST collected on sales. Ans (a)')
    stages = ['Factory', 'Wholesaler', 'Retailer']
    C.append(card('c10-itc', T[8],
        'How does <b>input tax credit</b> remove the cascading effect ("tax on tax")?',
        '<div class="lt">Each dealer deducts the GST already paid on purchases from the GST collected on sales, so tax is paid only on the <b>value added</b>. The consumer bears the full tax.</div>' +
        tbl(['Seller', 'Sale ₹', f'GST {gr}%', 'Paid to govt'],
            [(s, h.num(v, 0), h.num(g_, 0), h.num(p, 0)) for s, v, g_, p in zip(stages, vals, gst, paid)] + [('Total', '', '', f'<b>{h.num(total, 0)}</b>')]),
        ex('A: GST avoids "tax on tax". R: A dealer can set off the GST paid on purchases against GST collected on sales. ' + AR,
           ['A is true', f'R is true and explains A: e.g. the wholesaler pays {r0(gst[1])} − {r0(gst[0])} = {r0(paid[1])} = {gr}% of the {r0(added[1])} he added'],
           '(a)'),
        note=f'Total to the government {r0(total)} = {gr}% of the final price {r0(vals[-1])}.'))

    cite('Chairperson: Union Finance Minister', 'Article 279A', 'Quorum: 50% of members', 'Voting weight: Centre ⅓, States together ⅔',
         'by a ¾ majority of weighted votes', 'The Chairperson of the GST Council is the', '(c) Union Finance Minister',
         'Centre one-third, States two-thirds; decisions by three-fourths majority')
    C.append(card('c10-council', T[8],
        'What is the <b>GST Council</b>? How does it vote?',
        ul('Set up under <b>Article 279A</b> of the Constitution; recommends rates, exemptions, thresholds and rules',
           '<b>Chairperson</b>: Union Finance Minister; members: MoS (Finance) and every State\'s Finance Minister',
           '<b>Weights</b>: Centre ⅓, States together ⅔; quorum 50%',
           'Decisions by a <b>¾ majority</b> of weighted votes'),
        ex('The Chairperson of the GST Council is the (a) Prime Minister (b) RBI Governor (c) Union Finance Minister (d) Chief Justice.',
           ['GST is a tax matter', 'The Union Finance Minister chairs; a State minister is Vice-Chairperson'],
           '(c) Union Finance Minister')))

    cite('22 Sep 2025', '5% (merit rate)', '18% (standard rate)', '40% (special / demerit rate)', 'four slabs: 5%, 12%, 18% and 28%',
         'What are the main GST rates from 22 Sep 2025?', '5% and 18%, a special 40% on luxury/sin goods, plus nil-rated essentials',
         '₹40 lakh for goods and ₹20 lakh for services')
    C.append(card('c10-rates', T[8],
        'What are the <b>GST rates</b> today, and what does the book print?',
        ul('<b>Nil</b>: fresh vegetables, milk, salt, books', '<b>5%</b> (merit): packaged food, most medicines, farm inputs',
           '<b>18%</b> (standard): most goods and services', '<b>40%</b>: luxury and sin goods (pan masala, aerated drinks, luxury cars)',
           '<b>Book</b>: 5%, 12%, 18%, 28% = the 2017 structure, changed from 22 Sep 2025'),
        ex('Self-test: What are the main GST rates from 22 Sep 2025?',
           ['Most 12% items moved to 5%, most 28% items to 18%', 'A new 40% rate for luxury and sin goods'],
           '5% and 18%, a special 40% on luxury/sin goods, plus nil-rated essentials'),
        note='Threshold: ₹40 lakh turnover for goods, ₹20 lakh for services (lower in some special States).'))

    # ---------------- Read once ----------------
    cite('Mail order houses', 'VPP (Value Payable Post', 'graded, standardised, light goods', 'Consumer cooperative store', 'at least 10 members',
         'one member one vote', 'Supermarket', 'Vending machines', 'FICCI', 'ASSOCHAM')
    C.append(card('c10-other', T[9],
        'Read once: <b>mail order houses</b>, consumer cooperative stores, supermarkets and vending machines.',
        ul('<b>Mail order</b>: sells by post, no personal contact; advance or VPP; suits graded, standardised, light goods · adv: little capital, no middlemen, no bad debts, wide reach · lim: cannot examine goods, high promotion cost, no after-sales, no credit, delay',
           '<b>Consumer co-op</b>: at least 10 members, one member one vote, lower prices',
           '<b>Supermarket</b>: self-service, low prices, cash only', '<b>Vending machine</b>: pre-packed, low-priced, uniform goods',
           'Chambers (FICCI, CII, ASSOCHAM) lobby to remove hurdles to internal trade'),
        ex('Which goods suit a mail order house?',
           ['The buyer cannot see the goods', 'They must be described by pictures and sent by post'],
           'Graded, standardised, light goods; not perishable or bulky goods'),
        note='Not in the 2026-27 syllabus content; CBSE learning outcomes mention the features of mail order business.'))

    # ---------------- 🪤 trap cards ----------------
    cheat('Street trader (itinerant) ≠ street stall holder (fixed shop)')
    C.append(trap('t10-street', T[3],
        work('Joseph sells newspapers and snacks every day on the pavement outside the bus stand. Classify him.',
             ['He sells at the same street spot every day', 'A seller with a regular street spot is a street stall holder', 'Answer: fixed-shop retailer (street stall holder)']),
        'A pavement seller with no stall is a street trader (itinerant); a street stall holder has a small fixed stall at a crossing.',
        'Joseph is a <b>street trader</b> (pavement vendor): an <b>itinerant</b> retailer serving a floating crowd.'))

    cite('To whom is "risk sharing" a service, and to whom "bearing risk"?', 'Risk sharing — retailers; bearing risk — manufacturers')
    C.append(trap('t10-risk', T[1],
        work('State two services of wholesalers to retailers.',
             ['Bearing risk: he bears the risk of price fall and spoilage', 'Financial assistance: he pays cash']),
        'Bearing risk and financial assistance are services to the manufacturer.',
        'To retailers: <b>risk sharing</b> (they buy small lots) and <b>grant of credit</b> (also availability, marketing support, specialised knowledge).'))

    cite('A: Chain stores suffer no bad debts. R: Chain stores are located at a central place in the city. Ans (c)')
    C.append(trap('t10-baddebts', T[6],
        work('A: Chain stores suffer no bad debts. R: Chain stores are located at a central place in the city. ' + AR,
             ['Chain stores sell for cash: A is true', 'They are big stores in the city centre: R is true', 'Answer: (a)']),
        'Chain stores are spread over many localities; a central location belongs to the departmental store.',
        '<b>(c)</b>: A is true (cash sales); R is false.'))

    cheat('both large retailers cut middlemen (not a difference)')
    C.append(trap('t10-middlemen', T[7],
        work('Give one difference between a departmental store and a chain store.',
             ['A chain store eliminates middlemen', 'A departmental store does not', 'Difference: elimination of middlemen']),
        'Both buy directly and cut middlemen: it is a similarity, not a difference.',
        'Use a real basis: e.g. <b>credit</b>: departmental store gives credit to regulars; chain store sells for cash only.'))

    cheat('Chennai → Coimbatore = CGST + SGST, Chennai → Puducherry = IGST')
    C.append(trap('t10-pdy', T[8],
        work('A Chennai dealer sells goods to a buyer in Puducherry. Which GST is charged?',
             ['Puducherry is surrounded by Tamil Nadu', 'So it is a local sale', 'Answer: CGST + SGST']),
        'Puducherry is a different territory, so the supply is inter-state.',
        'Chennai → Puducherry = <b>IGST</b>; Chennai → Coimbatore (same State) = <b>CGST + SGST</b>.'))

    return C
