"""Ch 2 Forms of Business Organisation: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch02_detail.html, and the cheat sheet / book answers where named) with h.cite(...): the build stops if a
name, list item, figure or answer is not in the Notes. The few numbers (unlimited liability shortfall, joint and several liability,
unpaid amount on shares, members a public company still needs) are computed here and tied to the printed figures with h.near.
Sample questions are the Notes' own MCQs, Assertion–Reason items and cases; trap cards come from the Notes' Trap boxes."""

CH = 2
TITLE = 'Forms of Business Organisation'
UNIT = '2'
TOPICS = [
    ('Sole proprietorship', '2-2-sole-proprietorship'),
    ('Joint Hindu family business', '2-3-joint-hindu-family-business-huf-business'),
    ('Partnership', '2-4-partnership'),
    ('Types of partners and the minor', '2-4-1-types-of-partners'),
    ('Partnership types, deed and registration', '2-4-2-types-of-partnerships'),
    ('Cooperative society', '2-5-cooperative-society'),
    ('Joint stock company', '2-6-joint-stock-company'),
    ('Private, public and One Person Company', '2-6-1-types-of-companies-private-public-and-one-'),
    ('Choice of form', '2-7-choice-of-form-of-business-organisation'),
    ('All five forms compared', '2-8-all-five-forms-compared-the-master-table'),
]

GAPS = {
    'c02-sp': '<b>Unlimited liability</b>',
    'c02-huf': '<b>eldest member</b>',
    'c02-pship': '<b>2</b> and maximum <b>50</b>',
    'c02-mutual': 'an <b>agent</b>',
    'c02-minor': '<b>six months</b>',
    'c02-coop': '<b>10</b> adult members',
    'c02-co': '<b>unpaid amount</b>',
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
    N = 'ch02_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    R = lambda x: h.rs(x, 0)
    C = []

    # ---------------- Sole proprietorship ----------------
    liab, assets = 140000, 95000
    short = h.near(liab - assets, 45000)
    cite('owned, managed and controlled by one individual', 'who receives all the profits and bears all the risks',
         'Few Laws, Risk Carried, No Continuity', 'Easy formation and closure', 'Unlimited liability', 'Sole risk bearer and profit recipient',
         'No separate entity', 'Lack of business continuity', 'death, insanity, imprisonment, illness or bankruptcy',
         'Fresh Fold Laundry', 'outside liabilities are ₹1,40,000 and its assets fetch only ₹95,000',
         'Shortfall = ₹1,40,000 − ₹95,000 = ₹45,000', 'personal savings or by selling personal property')
    C.append(card('c02-sp', T[0],
        'Define <b>sole proprietorship</b> and state its <b>six features</b>.',
        '<div class="lt"><b>Sole proprietorship</b> = a business owned, managed and controlled by <b>one individual</b>, who gets all the profit and bears all the risk.</div>' +
        ul('<b>Easy formation and closure</b>: no separate law, hardly any formality',
           '<b>Unlimited liability</b>: personal assets pay business debts',
           '<b>Sole risk bearer and profit recipient</b>',
           '<b>Control</b>: every decision is the owner\'s',
           '<b>No separate entity</b>: owner and business are one in law',
           '<b>Lack of continuity</b>: death, insanity, imprisonment, illness or bankruptcy may close it') +
        mn('"Few Laws, Risk Carried, No Continuity"'),
        ex(f'"Fresh Fold Laundry", a sole proprietorship, closes. Outside liabilities are {R(liab)}; its assets fetch only {R(assets)}. What happens?',
           [f'Shortfall = {R(liab)} − {R(assets)} = {R(short)}',
            'Liability is unlimited, so the business assets are not the limit',
            'She must pay from personal savings or by selling personal property'],
           f'The proprietor pays {R(short)} from her own pocket'),
        note='Examples: stationery shop, tailor, beauty parlour, mobile-repair stall: small, personal-attention businesses.'))

    cite('Quick Chai Daily Starts Easy', 'Quick decision making', 'Confidentiality', 'Direct incentive', 'Sense of accomplishment',
         'Ease of formation and closure', 'Limited resources', 'Limited life', 'Limited managerial ability', 'R-L-U-M',
         'A: A sole proprietor is less inclined to take risks such as innovation and expansion. R: A sole proprietor has unlimited liability. Ans (a)')
    C.append(card('c02-sp-ml', T[0],
        'State the <b>merits</b> (5) and <b>limitations</b> (4) of a sole proprietorship.',
        '<b>Merits</b>' + ul('<b>Quick decisions</b>: nobody to consult', '<b>Confidentiality</b>: no need to publish accounts',
                             '<b>Direct incentive</b>: all profit is his', '<b>Sense of accomplishment</b>: being one\'s own boss',
                             '<b>Ease of formation and closure</b>') + mn('"Quick Chai Daily Starts Easy"') +
        '<br><b>Limitations</b>' + ul('<b>Limited resources</b>: own savings and loans', '<b>Limited life</b>',
                                      '<b>Unlimited liability</b>: avoids innovation and expansion', '<b>Limited managerial ability</b>') +
        mn('R-L-U-M'),
        ex('A: A sole proprietor is less inclined to take risks such as innovation and expansion. R: A sole proprietor has unlimited liability. ' + AR,
           ['A is true: he plays safe', 'R is true, and it is the reason: his personal wealth is at risk'],
           '(a)')))

    # ---------------- HUF ----------------
    cite('found only in India', 'governed by Hindu Law', 'Membership comes by birth', 'three successive generations',
         'The eldest member of the family, who controls and manages the business', 'equal ownership rights over the ancestral property',
         'Hindu Succession (Amendment) Act, 2005', 'The eldest member, male or female', 'can be the karta',
         'divided equally among all coparceners, whether male or female',
         'daughter Sunita, wants to be karta', 'can, the eldest coparcener male or female can be karta', 'Ans (b)')
    C.append(card('c02-huf', T[1],
        'What is a <b>Joint Hindu family business</b>? Who are the <b>karta</b> and the <b>coparceners</b>?',
        ul('Found <b>only in India</b>; governed by <b>Hindu Law</b>; membership by <b>birth</b>; three generations at a time',
           '<b>Karta</b>: the <b>eldest member</b> who controls and manages the business; his/her decisions bind all',
           '<b>Coparceners</b>: members with equal ownership rights over the ancestral property by birth') +
        '<div class="lt"><b>2005 Amendment</b>: a daughter is a coparcener by birth; on partition all coparceners share equally; the eldest member, <b>male or female</b>, can be karta.</div>',
        ex('After the karta dies, Ramesh\'s eldest child, daughter Sunita, wants to be karta. Under the 2005 Amendment she (a) cannot, only sons can (b) can, the eldest coparcener male or female can be karta (c) can, only with court consent (d) can, only if unmarried.',
           ['The 2005 Amendment gave daughters equal coparcenary rights', 'So the eldest member, male or female, becomes karta'],
           '(b)'),
        trap='The NCERT summary still says "oldest male member": write "eldest member (male or female)".'))

    cite('Family Ledgers Carry Continuity for Minors', 'at least two members and ancestral property',
         'the karta\'s liability is unlimited', 'limited to his/her share in the coparcenary property', 'Continuity — goes on after the karta\'s death',
         'minors are members too',
         'A: A minor can be a member of a Joint Hindu family business. R: Membership of an HUF business arises by birth. Ans (a)')
    C.append(card('c02-huf-feat', T[1],
        'State the <b>five features</b> of a Joint Hindu family business.',
        ul('<b>Formation</b>: two members + ancestral property; no agreement (birth)',
           '<b>Liability</b>: karta <b>unlimited</b>; other coparceners limited to their share',
           '<b>Control</b>: with the karta; his decisions bind all',
           '<b>Continuity</b>: next eldest takes over when the karta dies',
           '<b>Minor members</b>: membership is by birth') +
        mn('"Family Ledgers Carry Continuity for Minors"'),
        ex('A: A minor can be a member of a Joint Hindu family business. R: Membership of an HUF business arises by birth. ' + AR,
           ['A is true', 'R is true and explains A: birth, not a contract, gives membership'],
           '(a)')))

    cite('Effective control', 'Continued existence', 'Limited liability of members', 'Loyalty and cooperation', 'Unlimited liability of karta',
         'Dominance of karta', 'Limited managerial skills', 'mainly ancestral property',
         'In a Joint Hindu family business, the liability of the karta is', 'Ans (b)')
    C.append(card('c02-huf-ml', T[1],
        'State the <b>merits</b> and <b>limitations</b> of a Joint Hindu family business.',
        '<b>Merits</b>' + ul('<b>Effective control</b>: karta\'s absolute power, prompt decisions', '<b>Continued existence</b>',
                             '<b>Limited liability</b> of members (not the karta)', '<b>Loyalty and cooperation</b>: family pride') +
        '<b>Limitations</b>' + ul('<b>Limited resources</b>: mainly ancestral property', '<b>Unlimited liability of karta</b>',
                                  '<b>Dominance of karta</b>: resentment, conflict', '<b>Limited managerial skills</b>'),
        ex('In a Joint Hindu family business, the liability of the karta is (a) limited (b) unlimited (c) limited to his share (d) nil.',
           ['Coparceners: limited to their share', 'Karta: his personal property can pay business debts'],
           '(b) unlimited'),
        note='The form is declining because joint families are fewer today.'))

    # ---------------- Partnership ----------------
    cite('relation between persons who have agreed to share the profits of a business carried on by all or any of them acting for all',
         'Indian Partnership Act, 1932', 'Five Lawyers Run Delhi\'s Courts, Not Me', 'created by an agreement (oral or written)',
         'Number of partners — minimum 2', 'maximum 50 (s. 464', 'Rule 10', 'allows up to 100', 'friends joining for charity are not a partnership',
         'The maximum number of partners in a partnership firm at present is', 'Ans (c)')
    C.append(card('c02-pship', T[2],
        'Define <b>partnership</b> (Section 4) and state its <b>seven features</b>.',
        '<div class="lt">Indian Partnership Act, 1932, s. 4: "the relation between persons who have agreed to share the profits of a business carried on by <b>all or any of them acting for all</b>."</div>' +
        ul('<b>Formation</b>: by agreement (oral or written); lawful business for profit',
           '<b>Liability</b>: unlimited, joint and several', '<b>Risk bearing</b>: shared in the agreed ratio',
           '<b>Decisions and control</b>: shared', '<b>Continuity</b>: lacking',
           '<b>Number</b>: minimum <b>2</b> and maximum <b>50</b> (Rule 10)', '<b>Mutual agency</b>') +
        mn('"Five Lawyers Run Delhi\'s Courts, Not Me"'),
        ex('The maximum number of partners in a partnership firm at present is (a) 10 (b) 20 (c) 50 (d) 100.',
           ['s. 464 of the Companies Act 2013 allows up to 100', 'but Rule 10 of the Miscellaneous Rules 2014 fixes 50'],
           '(c) 50'),
        trap='Friends joining for charity are not a partnership: the business must be lawful and for profit.'))

    debts, sale, rm, rk = 200000, 140000, 3, 2
    gap = h.near(debts - sale, 60000)
    sm, sk = h.near(gap * rm / (rm + rk), 36000), h.near(gap * rk / (rm + rk), 24000)
    cite('Meera and Kabir are partners sharing profits 3 : 2', 'debts are ₹2,00,000 and assets fetch ₹1,40,000', 'Kabir has no personal property',
         'Shortfall = ₹2,00,000 − ₹1,40,000 = ₹60,000', 'Meera bears 3/5 = ₹36,000 and Kabir 2/5 = ₹24,000',
         'recover the full ₹60,000 from Meera alone', 'each partner is an agent (binds others) and a principal (bound by others)',
         'a creditor can recover the whole debt from any one partner')
    C.append(card('c02-mutual', T[2],
        'Explain <b>mutual agency</b> and <b>joint and several liability</b> of partners.',
        ul('<b>Mutual agency</b>: each partner is both an <b>agent</b> (his acts bind the others) and a <b>principal</b> (bound by their acts)',
           '<b>Joint</b>: all partners together are liable for the firm\'s debts',
           '<b>Several</b>: a creditor may recover the <b>whole</b> debt from any one partner, who later claims the others\' shares'),
        ex(f'Meera and Kabir share profits 3 : 2. On closing, debts are {R(debts)} and assets fetch {R(sale)}. Kabir has no personal property. What can the creditors do?',
           [f'Shortfall = {R(debts)} − {R(sale)} = {R(gap)}',
            f'Normal share: Meera 3/5 = {R(sm)}, Kabir 2/5 = {R(sk)}',
            'Joint and several: creditors may take it all from one partner'],
           f'Creditors recover the full {R(gap)} from Meera; she can later claim {R(sk)} from Kabir'),
        note='"Every partner is both an agent and a principal" describes mutual agency (MCQ answer (b)).'))

    cite('Every Brother Makes Some Savings', 'Uncle Lost Profit, Lost Love', 'Balanced decision making', 'More funds', 'Sharing of risks', 'Secrecy',
         'Possibility of conflicts', 'Lack of continuity', 'Lack of public confidence',
         '"Every partner is both an agent and a principal" describes', '(b) mutual agency')
    C.append(card('c02-pship-ml', T[2],
        'State the <b>merits</b> (5) and <b>limitations</b> (5) of partnership.',
        '<b>Merits</b>' + ul('<b>Ease</b> of formation and closure', '<b>Balanced decisions</b>: each in his area', '<b>More funds</b>',
                             '<b>Sharing of risks</b>', '<b>Secrecy</b>: accounts not published') + mn('"Every Brother Makes Some Savings"') +
        '<br><b>Limitations</b>' + ul('<b>Unlimited liability</b> (joint and several)', '<b>Limited resources</b>',
                                      '<b>Possibility of conflicts</b>: one partner\'s act binds all', '<b>Lack of continuity</b>',
                                      '<b>Lack of public confidence</b>: accounts not published') + mn('"Uncle Lost Profit, Lost Love"'),
        ex('"Every partner is both an agent and a principal" describes (a) unlimited liability (b) mutual agency (c) joint liability (d) estoppel.',
           ['Agent: binds the others', 'Principal: is bound by the others', 'That two-way bond is mutual agency'],
           '(b) mutual agency'),
        trap='Secrecy is a merit, yet the same fact (accounts not published) causes lack of public confidence.'))

    # ---------------- Types of partners, minor ----------------
    Y, X = '✓', '✗'
    prt = [('Active', Y, Y, Y), ('Sleeping / dormant', Y, X, Y), ('Secret (hidden)', Y, Y, Y),
           ('Nominal (name only)', X, X, X), ('By estoppel', X, X, X), ('By holding out', X, X, X)]
    cite('All Sleepy Students Need Extra Help', 'Every one of them has unlimited liability towards outsiders',
         'Kerala Spice Route', 'Anil — active', 'Basheer — sleeping/dormant', 'Celine — secret', 'Dinesh — nominal', 'Elango — partner by estoppel',
         'he is liable to that supplier')
    C.append(card('c02-partners', T[3],
        'Name the <b>six types of partners</b>. Who brings capital, who manages, who shares profit?',
        tbl(['Partner', 'Capital', 'Manages', 'Profit'], prt) +
        '<div class="lt" style="margin-top:6px">All six have <b>unlimited liability</b> towards outsiders.</div>' +
        mn('"All Sleepy Students Need Extra Help"'),
        ex('"Kerala Spice Route": Anil runs purchases and sales daily; Basheer invested ₹5 lakh but never visits; buyers do not know Celine is a partner; '
           'chef Dinesh lets the firm print his name, no capital, no profit; Elango spoke to a supplier as if he were a partner and got goods on credit. Identify each partner.',
           ['Works daily → active; invests but stays away → sleeping', 'Hidden from buyers → secret; name only → nominal',
            'Own conduct made the supplier believe → estoppel (liable to that supplier)'],
           'Anil active · Basheer sleeping · Celine secret · Dinesh nominal · Elango by estoppel'),
        note='Quote the line from the case for each partner: that is where the marks are.'))

    cite('Estoppel: the person himself acts like a partner (his own initiative)',
         'Holding out: the firm represents him as a partner and he knowingly keeps quiet', 'to escape he must deny at once',
         'A: A nominal partner is not liable for the debts of the firm', 'Ans (d) — A is false: he is liable to third parties; R is true')
    C.append(card('c02-estop', T[3],
        'Distinguish a partner <b>by estoppel</b> from a partner <b>by holding out</b>. Is a nominal partner liable?',
        ul('<b>Estoppel</b>: by his <b>own</b> words or conduct he makes outsiders believe he is a partner',
           '<b>Holding out</b>: the <b>firm</b> declares him a partner (letterhead, brochure) and he knowingly keeps quiet; to escape he must deny at once',
           'Both are liable to those who gave credit on that belief',
           '<b>Nominal</b>: lends only his name and reputation, yet is liable to outsiders'),
        ex('A: A nominal partner is not liable for the debts of the firm. R: A nominal partner does not contribute capital or take part in management. ' + AR,
           ['R is true: he brings no capital and does not manage', 'A is false: every partner, nominal too, is liable to third parties'],
           '(d)'),
        trap='Who started the impression? The person himself → estoppel; the firm → holding out.'))

    cite('A minor (below 18) cannot be a partner', 'admitted to the benefits of a firm with the consent of all partners',
         'limited to his capital (and share of profit)', 'cannot take part in management', 'but may inspect the accounts',
         'within six months of becoming a major', 'treated as a full partner with unlimited liability',
         'must give public notice of his decision within', '(c) 6 months')
    C.append(card('c02-minor', T[3],
        'Can a <b>minor</b> be a partner? State his position in a firm.',
        ul('<b>Not a partner</b>: he cannot make a valid contract',
           '<b>Admitted to benefits</b> only, with the consent of <b>all</b> partners',
           '<b>Liability</b> limited to his capital and share of profit',
           '<b>No management</b>, but may inspect the accounts',
           'Within <b>six months</b> of becoming a major he must give public notice; silence = full partner with unlimited liability'),
        ex('A minor admitted to the benefits of a firm must give public notice of his decision within ____ of attaining majority. (a) 30 days (b) 3 months (c) 6 months (d) 1 year.',
           ['The time runs from the day he becomes a major', 'No notice → treated as a full partner'],
           '(c) 6 months'),
        trap='In an HUF a minor is a member by birth; in a firm he is only admitted to benefits, by consent.'))

    # ---------------- Partnership types, deed, registration ----------------
    cite('Partnership at will', 'ends when any partner gives notice of withdrawal', 'Particular partnership',
         'dissolves automatically when the project is over or the period ends', 'General partnership', 'Limited partnership',
         'At least one partner has unlimited liability', 'Limited partners cannot manage', 'registration compulsory', 'registration optional',
         'LLP Act, 2008', 'A partnership formed to construct a flyover', '(b) particular partnership')
    C.append(card('c02-ptypes', T[4],
        'Classify partnerships on the basis of <b>duration</b> and of <b>liability</b>.',
        tbl(['Basis', 'Type', 'Key point'],
            [('Duration', 'At will', 'No fixed period; ends on a partner\'s notice'),
             ('Duration', 'Particular', 'One project or period; ends by itself'),
             ('Liability', 'General', 'All unlimited; all manage; regn optional'),
             ('Liability', 'Limited', '≥ 1 unlimited; limited ones can\'t manage; regn compulsory')]),
        ex('A partnership formed to construct a flyover, which ends when the flyover is complete, is a (a) partnership at will (b) particular partnership (c) general partnership (d) limited partnership.',
           ['It is formed for one project', 'It ends by itself when the project is over'],
           '(b) particular partnership'),
        note='Today partners who want limited liability form an LLP under the LLP Act, 2008 (not in the syllabus).'))

    deed = ['Name of the firm', 'Nature and location of business', 'Duration of business', 'Capital invested by each partner',
            'Profit and loss sharing ratio', 'Duties and obligations of partners', 'Salaries and drawings of partners',
            'Admission, retirement, expulsion', 'Interest on capital and drawings', 'Procedure for dissolution', 'Accounts and audit',
            'Method of settling disputes']
    cite(*deed, 'it is evidence of what was agreed and prevents later disputes', 'may be oral or written')
    C.append(card('c02-deed', T[4],
        'What is a <b>partnership deed</b>? List what it usually contains.',
        '<div class="lt"><b>Partnership deed</b> = the <b>written</b> agreement that lays down the terms and conditions of the partnership.</div>' +
        ul('<b>Firm</b>: name · nature and location · duration', '<b>Money</b>: capital of each partner · profit-sharing ratio · salaries and drawings · interest on capital and drawings',
           '<b>People</b>: duties of partners · admission, retirement, expulsion', '<b>Ending and control</b>: dissolution procedure · accounts and audit · settling disputes'),
        ex('Self-test: The agreement may be oral. Why is a written deed better?',
           ['It is evidence of what the partners agreed', 'So it prevents disputes later'],
           'It records the terms as evidence and prevents later disputes'),
        note='Twelve items: group them as firm · money · people · ending, and you will not miss one.'))

    cite('Register of Firms kept by the Registrar of Firms', 'conclusive proof that the firm exists', 'registration is optional',
         'A partner cannot file a suit against the firm or the other partners', 'The firm cannot file a suit against third parties',
         'The firm cannot file a case against its partners', 'signed by all partners', 'Deposit of fees with the Registrar',
         'issues a certificate of registration',
         'Which is NOT a consequence of non-registration of a firm?', 'Ans (c) — outsiders can still sue an unregistered firm.')
    C.append(card('c02-reg', T[4],
        'Registration of a firm is optional. What are the <b>consequences of non-registration</b>, and what is the <b>procedure</b>?',
        '<b>If not registered</b>' + ul('A <b>partner</b> cannot sue the firm or the other partners', 'The <b>firm</b> cannot sue third parties',
                                        'The <b>firm</b> cannot sue its partners') +
        '<b>Procedure</b>' + ul('<b>Application</b> to the Registrar of Firms, signed by all partners', '<b>Fees</b> deposited',
                                '<b>Entry</b> in the Register of Firms + certificate of registration'),
        ex('Which is NOT a consequence of non-registration of a firm? (a) partner cannot sue the firm (b) firm cannot sue third parties (c) third parties cannot sue the firm (d) firm cannot sue its partners.',
           ['Non-registration only blocks suits BY the partners or the firm', 'Outsiders can still sue an unregistered firm'],
           '(c)'),
        note='Registration is conclusive proof that the firm exists, so firms register willingly (A–R: Ans (a)).'))

    # ---------------- Cooperative society ----------------
    cite('A voluntary association of persons who join together with the motive of welfare of the members',
         'Cooperative Societies Act, 1912', 'Multi-State Cooperative Societies Act, 2002', 'At least 10 adult members',
         'Villagers Love Low-Cost Services', 'Voluntary membership', 'Legal status — registration compulsory', 'limited to the capital contributed',
         'by an elected managing committee', 'Service motive',
         'A: A cooperative society enjoys stable existence. R: A cooperative society gets low taxes and subsidies from the government. Ans (b)')
    C.append(card('c02-coop', T[5],
        'Define a <b>cooperative society</b> and state its <b>five features</b>.',
        '<div class="lt"><b>Cooperative society</b> = a <b>voluntary</b> association of persons who join for the <b>welfare of members</b> and protect their economic interests on democratic lines. '
        'At least <b>10</b> adult members; registration compulsory.</div>' +
        ul('<b>Voluntary</b> membership: free to join and leave', '<b>Legal status</b>: compulsory registration → separate entity',
           '<b>Limited liability</b>: up to the capital contributed', '<b>Control</b> by an elected managing committee',
           '<b>Service motive</b>: welfare first') +
        mn('"Villagers Love Low-Cost Services"'),
        ex('A: A cooperative society enjoys stable existence. R: A cooperative society gets low taxes and subsidies from the government. ' + AR,
           ['Both statements are true', 'But stability comes from being a separate legal entity, not from government support'],
           '(b)'),
        note='Law: Cooperative Societies Act, 1912 → state Acts; more than one state → Multi-State Act, 2002.'))

    cite('Every Little Saving Earns Good Esteem', 'Rice Is Sold in Government Depots', 'Equality in voting', 'Stable existence',
         'Economy in operations', 'Support from government', 'Ease of formation', 'Inefficiency in management', 'Lack of secrecy',
         'Government control', 'Differences of opinion',
         'democracy — one member, one vote and an elected committee', 'secularism — membership open to all religions, castes and genders')
    C.append(card('c02-coop-ml', T[5],
        'State the <b>merits</b> (6) and <b>limitations</b> (5) of a cooperative society.',
        '<b>Merits</b>' + ul('<b>Equality</b> in voting: one member, one vote', '<b>Limited liability</b>', '<b>Stable</b> existence',
                             '<b>Economy</b>: honorary service, no middlemen', '<b>Government</b> support: low taxes, subsidies', '<b>Ease</b> of formation') +
        mn('"Every Little Saving Earns Good Esteem"') +
        '<br><b>Limitations</b>' + ul('<b>Limited resources</b>', '<b>Inefficient management</b>: no paid experts', '<b>No secrecy</b>',
                                      '<b>Government control</b>', '<b>Differences</b> of opinion') + mn('"Rice Is Sold in Government Depots"'),
        ex('Self-test: How does a cooperative society show democracy and secularism?',
           ['Democracy: one member, one vote; an elected committee', 'Secularism: open to all religions, castes and genders'],
           'Democracy through one member–one vote and an elected committee; secularism through open membership')))

    ctype = [('Consumers\'', 'buys in bulk, sells to members: no middlemen'), ('Producers\'', 'supplies inputs to members, buys their output'),
             ('Marketing', 'pools members\' output and sells it'), ('Farmers\'', 'joint, large-scale farming'),
             ('Credit', 'cheap loans; saves from moneylenders'), ('Housing', 'houses or plots; pay in instalments')]
    cite('Clever People Make Friends, Create Homes', 'Amul began this way', 'Kuttanad', 'Kanchipuram', 'Nashik', 'Coimbatore',
         '(1) Farmers\' cooperative', '(2) Producers\'', '(3) Marketing', '(4) Credit',
         'lends them money at 7% instead of the moneylender\'s 36%')
    C.append(card('c02-coop-types', T[5],
        'Name the <b>six types</b> of cooperative society and what each does.',
        tbl(['Type', 'What it does'], ctype) + mn('"Clever People Make Friends, Create Homes"'),
        ex('Identify: (1) 40 Kuttanad farmers pool their plots to farm with tractors. (2) Kanchipuram weavers\' society supplies silk yarn and buys their saris. '
           '(3) Nashik milk producers pool milk; the society sells it in the city. (4) Coimbatore mill workers\' society lends at 7% instead of 36%.',
           ['(1) farming together → farmers\'', '(2) inputs to members → producers\'', '(3) pools output → marketing', '(4) cheap loans → credit'],
           '(1) farmers\' · (2) producers\' · (3) marketing · (4) credit'),
        note='Amul began as a marketing cooperative.'))

    # ---------------- Company ----------------
    shares, fv, paid = 1500, 10, 7
    unpaid = h.near(shares * (fv - paid), 4500)
    cite('an artificial person created by law, with a separate legal entity', 'perpetual succession', 'A Smart Firm Plans Carefully, Limits Risk',
         'Artificial person', 'Separate legal entity', 'Perpetual succession', 'Control — by the Board of Directors',
         'limited to the unpaid amount on the shares held', 'Risk bearing — spread over a large number of shareholders', 'Companies Act, 2013',
         'Farhan holds 1,500 shares of ₹10 each', 'has paid ₹7 per share', 'Unpaid = ₹10 − ₹7 = ₹3 per share; ₹3 × 1,500 = ₹4,500')
    C.append(card('c02-co', T[6],
        'Define a <b>company</b> and state its <b>seven features</b>.',
        '<div class="lt"><b>Company</b> = an association of persons formed to carry on business: an <b>artificial person</b> created by law, with a separate legal entity and perpetual succession.</div>' +
        ul('<b>Artificial person</b>: owns, contracts, sues, but has no body', '<b>Separate legal entity</b>',
           '<b>Formation</b>: time-consuming, costly, complex', '<b>Perpetual succession</b>: ends only by winding up',
           '<b>Control</b> by the Board of Directors', '<b>Limited liability</b>: only the <b>unpaid amount</b> on shares',
           '<b>Risk</b> spread over many shareholders') +
        mn('"A Smart Firm Plans Carefully, Limits Risk"'),
        ex(f'Farhan holds {h.num(shares, 0)} shares of ₹{fv} each and has paid ₹{paid} per share. The company fails. How much more can he be asked to pay?',
           [f'Unpaid per share = ₹{fv} − ₹{paid} = ₹{fv - paid}', f'₹{fv - paid} × {h.num(shares, 0)} = {R(unpaid)}',
            'Nothing beyond this, whatever the company owes'],
           R(unpaid)),
        note='Common seal: optional since the Companies (Amendment) Act, 2015; two directors may sign instead.'))

    cite('Lucky Traders Prefer Shares & Profits', 'CLIN-DOC', 'Transfer of interest', 'Perpetual existence', 'Scope for expansion',
         'Professional management', 'Complexity in formation', 'Impersonal work environment', 'Numerous regulations',
         'Delay in decision making', 'Oligarchic management', 'Conflict in interests')
    h.cite('ch02_answers', 'Members may come and go, but the company goes on', 'ends only by winding up under law')
    C.append(card('c02-co-ml', T[6],
        'State the <b>merits</b> (5) and <b>limitations</b> (7) of a company.',
        '<b>Merits</b>' + ul('<b>Limited liability</b>', '<b>Transfer of interest</b>: sell shares on the stock market', '<b>Perpetual existence</b>',
                             '<b>Scope for expansion</b>: large funds', '<b>Professional management</b>') +
        mn('"Lucky Traders Prefer Shares &amp; Profits"') +
        '<br><b>Limitations</b>' + ul('<b>Complexity</b> in formation', '<b>Lack of secrecy</b>', '<b>Impersonal</b> work environment',
                                      '<b>Numerous regulations</b>', '<b>Delay</b> in decisions', '<b>Oligarchic</b> management: a few directors rule',
                                      '<b>Conflict</b> of interests') + mn('CLIN-DOC'),
        ex('Self-test: Briefly explain perpetual succession.',
           ['Death, insolvency or share transfer of members does not affect the company', 'It ends only by winding up under law'],
           '"Members may come and go, but the company goes on"')))

    # ---------------- Private, public, OPC ----------------
    cite('Minimum 2, maximum 200', 'Minimum 7, no maximum', 'Exactly 1 (+ a nominee)', 'Restricted by its articles', 'Freely transferable',
         'Must receive it (90% of issue) before allotment', '"Private Limited"', '"(OPC) Private Limited"', 'My Dad Takes Interest in Pretty Names',
         'Rohan and four others', 'need ₹200 crore and want to sell shares to the public', 'a public company needs 7, so 2 more')
    have, need = 1 + 4, 7
    more = h.near(need - have, 2)
    C.append(card('c02-pvtpub', T[7],
        'Distinguish a <b>private company</b>, a <b>public company</b> and a <b>One Person Company</b>.',
        tbl(['Basis', 'Private', 'Public', 'OPC'],
            [('Members', '2–200', '7, no max', '1 + nominee'), ('Min. directors', '2', '3', '1'),
             ('Share transfer', 'Restricted', 'Free', 'One member'), ('Invite public', 'No', 'Yes', 'No'),
             ('Prospectus', 'No', 'Yes', 'No'), ('Min. subscription', 'No', 'Yes (90%)', 'No'),
             ('Name ends', 'Pvt Ltd', 'Ltd', '(OPC) Pvt Ltd')]) +
        mn('"My Dad Takes Interest in Pretty Names"'),
        ex('Rohan and four friends want to build an electric-bus plant, need ₹200 crore and want to sell shares to the public. Which form? How many more members do they need at the minimum?',
           ['Only a public company can invite the public to buy shares', f'They are {have}; a public company needs {need}', f'{need} − {have} = {more}'],
           f'Public company; {more} more members'),
        note='Members, Directors, Transfer, Invitation, Prospectus, Name: the order of the mnemonic.'))

    cite('only a natural person who is an Indian citizen', 'at least 120 days', 'A minor cannot be a member or nominee',
         'a person can be a member of only one OPC', 'Directors: minimum 1', 'maximum 15', 'removed in 2021',
         'convert into a private or public company at any time', 'non-banking financial investment activities', 'Section 8 (charitable)',
         'Who can form a One Person Company?', '(b) a natural person who is an Indian citizen', 'Ans (b)')
    C.append(card('c02-opc', T[7],
        'State the current rules for a <b>One Person Company</b> (OPC).',
        '<div class="lt"><b>OPC</b> (s. 2(62)) = a company with only <b>one member</b>: a kind of private company, so one person gets limited liability and a separate entity.</div>' +
        ul('<b>Who</b>: a natural person who is an <b>Indian citizen</b>, resident (120 days) or not; never a minor',
           '<b>Nominee</b> named in the MoA takes over if the member dies',
           '<b>One at a time</b>: member of only one OPC', '<b>Directors</b>: minimum 1, maximum 15',
           '<b>No size limit</b> since 2021; may convert at any time',
           '<b>Not allowed</b>: non-banking financial investment; Section 8 (charitable)'),
        ex('Who can form a One Person Company? (a) any company (b) a natural person who is an Indian citizen (c) a minor with a guardian (d) any foreign national.',
           ['It must be a natural person, not a company', 'Minors and foreign nationals are not allowed'],
           '(b)'),
        trap='An OPC is a kind of PRIVATE company: its name ends "(OPC) Private Limited".'))

    cite('restricts the right to transfer its shares', 'limits its members to 200', 'prohibits any invitation to the public',
         'two members, two directors, no prospectus, allotment without minimum subscription, no index of members',
         'Breaking any of its three conditions makes it lose them', 'declaration of commencement of business within 180 days',
         'A: The shares of a private company are freely transferable. R: A private company cannot invite the public to subscribe to its securities. Ans (d)')
    C.append(card('c02-pvt', T[7],
        'What <b>three conditions</b> make a company private (s. 2(68)), and what <b>privileges</b> does it enjoy?',
        '<b>Its articles</b>' + ul('<b>restrict</b> the transfer of shares', '<b>limit</b> members to 200 (minimum 2)',
                                   '<b>prohibit</b> any invitation to the public') +
        '<b>Privileges</b>' + ul('Two members and two directors are enough', 'No prospectus', 'Allotment without minimum subscription',
                                 'No index of members (as NCERT says)'),
        ex('A: The shares of a private company are freely transferable. R: A private company cannot invite the public to subscribe to its securities. ' + AR,
           ['A is false: its articles restrict transfer', 'R is true: it is one of the three conditions'],
           '(d)'),
        note='Book note: "starts business on incorporation" is out of date: since 2018 it must first file a commencement declaration within 180 days (s. 10A).'))

    # ---------------- Choice of form ----------------
    cite('Cool Lions Can Make Clever Decisions Nightly', 'Cost and ease in setting up', 'Liability', 'Continuity', 'Management ability',
         'Capital considerations', 'Degree of control', 'Nature of business', 'Gurpreet', 'knows every customer by name',
         'needs ₹3 crore', 'wants experts to manage finance and marketing', 'twelve outlets')
    C.append(card('c02-choice', T[8],
        'What <b>seven factors</b> decide the choice of form of business organisation?',
        ul('<b>Cost and ease</b> of setting up', '<b>Liability</b>: unlimited or limited', '<b>Continuity</b>',
           '<b>Management ability</b>: need for specialists', '<b>Capital</b> needed', '<b>Degree of control</b> wanted',
           '<b>Nature of business</b>: personal contact, professional service, large manufacturing') +
        mn('"Cool Lions Can Make Clever Decisions Nightly"'),
        ex('Gurpreet runs one bakery and knows every customer by name. Five years later she has twelve outlets, needs ₹3 crore for a central kitchen and wants experts for finance and marketing. '
           '(i) Best form at the start? (ii) Which factors push her to a company now?',
           ['(i) Low cost, full control, personal contact → sole proprietorship', '(ii) "needs ₹3 crore" → capital; "wants experts" → management ability',
            '"twelve outlets" → scale and continuity'],
           '(i) Sole proprietorship · (ii) capital, management ability, continuity: a company'),
        note='The factors are linked: a form right for a small shop may be wrong once the same business grows.'))

    adv = [('Capital available', 'Company', 'Sole prop.'), ('Cost, ease of formation', 'Sole prop.', 'Company'),
           ('Transfer of ownership', 'Company*', 'Partnership'), ('Skills, continuity, ltd liability', 'Company', 'Sole prop.'),
           ('Freedom from rules, flexibility', 'Sole prop.', 'Company')]
    cite('Availability of capital', 'Cost of formation · ease of formation', 'Company (except private company)',
         'Managerial skills · continuity · limited liability', 'Freedom from regulation · flexibility')
    h.cite('ch02_cheat', 'Grocery → sole prop · CA/law firm → partnership · cement plant → public company')
    C.append(card('c02-choice-tbl', T[8],
        'For each factor, which form is the <b>most</b> and which the <b>least</b> advantageous?',
        tbl(['Factor', 'Most', 'Least'], adv) + '<div class="lt" style="margin-top:6px">* except a private company</div>',
        ex('Which form is best for (a) a CA firm, (b) a corner grocery, (c) a cement plant?',
           ['(a) professional service → partnership', '(b) personal contact, small → sole proprietorship', '(c) huge capital, long life → public company'],
           '(a) partnership · (b) sole proprietorship · (c) public company')))

    # ---------------- Master table ----------------
    cite('No separate law', 'Hindu Law', 'Indian Partnership Act 1932', 'Companies Act 2013', 'At least 10 adults; no maximum',
         'Separate legal entity; artificial person', 'Unlimited, joint and several', 'Karta unlimited; others limited', 'Service to members')
    C.append(card('c02-master1', T[9],
        'Compare the five forms on <b>members, liability and separate entity</b>.',
        tbl(['Form', 'Members', 'Liability', 'Entity'],
            [('Sole prop.', '1', 'Unlimited', 'No'), ('HUF', '2 or more', 'Karta unltd; others ltd', 'No'),
             ('Partnership', '2–50', 'Unltd, joint &amp; several', 'No'), ('Cooperative', '10 or more', 'Limited', 'Yes'),
             ('Company', 'Pvt 2–200 · Pub 7+ · OPC 1', 'Limited (unpaid on shares)', 'Yes')]),
        ex('Which of the five forms has service, not profit, as its main motive?',
           ['Sole proprietorship, HUF, partnership and company: profit', 'Cooperative: welfare of members'],
           'Cooperative society')))

    cite('Unstable; owner and business one', 'Stable; continues after karta\'s death', 'Perpetual succession', 'Elected managing committee',
         'Board of Directors', 'By agreement; registration optional', 'Registration compulsory; more formalities',
         'Public: free · Private: restricted', 'Only with consent of all', 'Not transferable; can withdraw')
    C.append(card('c02-master2', T[9],
        'Compare the five forms on <b>continuity, control and registration</b>.',
        tbl(['Form', 'Continuity', 'Control', 'Registration'],
            [('Sole prop.', 'Unstable', 'Owner', 'Not needed'), ('HUF', 'Stable', 'Karta', 'Not needed'),
             ('Partnership', 'Unstable', 'All partners', 'Optional'), ('Cooperative', 'Stable', 'Elected committee', 'Compulsory'),
             ('Company', 'Perpetual', 'Board', 'Compulsory')]),
        ex('Self-test: How can a partner transfer his share, and how does a cooperative member get out?',
           ['Partnership: only with the consent of all partners', 'Cooperative: share not transferable, but he can withdraw'],
           'Partner: with everyone\'s consent · co-op member: withdraws'),
        note='HUF vs partnership (long question): law, formation, members, liability, management, continuity + the minor.'))

    # ---------------- 🪤 trap cards ----------------
    h.cite('ch02_cheat', 'Nominal partner is liable to outsiders', 'outsiders can sue an unregistered firm',
           'producers\' (inputs) ≠ marketing (pools output)', 'karta can be a woman (2005)', '50 partners (not 100)')
    C.append(trap('t02-nominal', T[3],
        work('Dinesh only lets the firm use his name. The firm cannot pay a supplier. Is Dinesh liable?',
             ['He brought no capital', 'He takes no part in management and no profit', 'Answer: he is not liable']),
        'A nominal partner is liable to outsiders like every other partner, even without capital or profit.',
        'Dinesh is a <b>nominal partner</b>: liable to outsiders (third parties) with <b>unlimited liability</b>.'))

    C.append(trap('t02-unreg', T[4],
        work('A firm is not registered. A customer it owes money to wants to sue it. Can he?',
             ['Non-registration bars court cases', 'So nobody can sue an unregistered firm', 'Answer: no']),
        'Non-registration stops the firm and its partners from suing; outsiders can still sue the firm.',
        '<b>Yes</b>: third parties can sue an unregistered firm. Only suits <i>by</i> partners or <i>by</i> the firm are barred.'))

    C.append(trap('t02-coop', T[5],
        work('A village society pools its members\' milk every morning and sells it in the city under one brand. Name the type.',
             ['The members are milk producers', 'A society of producers is a producers\' cooperative', 'Answer: producers\'']),
        'Producers\' societies supply inputs; pooling and selling the output is marketing.',
        '<b>Marketing cooperative</b> ("pools the milk … sells it"). A society that supplies yarn to weavers would be producers\'.'))

    C.append(trap('t02-karta', T[1],
        work('The karta dies. The eldest member is his daughter Sunita. Who becomes karta?',
             ['The karta must be a male member', 'So the eldest son takes over', 'Answer: the eldest son']),
        'Since the 2005 Amendment the eldest member, male or female, can be karta.',
        '<b>Sunita</b>: the eldest coparcener, male or female, becomes karta (Hindu Succession (Amendment) Act, 2005).'))

    C.append(trap('t02-100', T[2],
        work('What is the maximum number of partners in a firm today?',
             ['Section 464 of the Companies Act 2013 is the law on this', 'It allows up to 100', 'Answer: 100']),
        's. 464 allows up to 100, but Rule 10 of the Companies (Miscellaneous) Rules 2014 fixes the limit at 50.',
        'Maximum <b>50</b> partners (Rule 10); minimum 2.'))

    cite('Tanvi joins a supplier meeting and talks as if she owns the firm → estoppel')
    C.append(trap('t02-estop', T[3],
        work('Tanvi is not a partner, but she joins a supplier meeting and talks as if she owns the firm. Name her position.',
             ['Outsiders now think she is a partner', 'The firm is holding her out as a partner', 'Answer: partner by holding out']),
        'She created the impression herself, so it is estoppel; holding out is when the firm represents her and she keeps quiet.',
        'Partner <b>by estoppel</b> (her own conduct); liable to those who gave credit on that belief.'))

    return C
