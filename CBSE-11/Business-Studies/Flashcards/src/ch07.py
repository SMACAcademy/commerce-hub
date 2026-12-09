"""Ch 7 Formation of a Company: revision cards. A theory chapter, so every fact on a card is tied to the verified Notes
(Business-Studies/src/frag/ch07_detail.html, and ch07_cheat.html for its mnemonics) with h.cite(...): the build stops if a name,
list item, date or answer is not in the Notes. The few numbers (liability on partly paid shares, authorised capital, minimum
subscription for the Sahyadri and Indus issues) are computed here and tied to what the Notes print with h.near.
Sample questions are the Notes' own MCQs, Assertion–Reason items, cases and practice questions; trap cards come from the
Notes' "Classic traps" and Book notes."""

CH = 7
TITLE = 'Formation of a Company'
UNIT = '2'
TOPICS = [
    ('Stages of formation', '7-1-introduction-stages-in-the-formation-of-a-co'),
    ('Promotion and the promoter', 'functions-of-a-promoter'),
    ('Position of promoters', 'position-of-promoters'),
    ('MoA, AoA and other documents', '7-2-1-documents-prepared-and-filed-for-incorpora'),
    ('MoA vs AoA', 'memorandum-of-association-vs-articles-of-associa'),
    ('Incorporation', '7-3-incorporation'),
    ('Capital subscription', '7-4-capital-subscription-public-company-only'),
    ('Commencement of business', '7-5-commencement-of-business'),
]

GAPS = {
    'c07-stages': '<b>Capital subscription</b>',
    'c07-clauses': '<b>Objects</b>',
    'c07-position': '<b>Fiduciary position</b>',
    'c07-moa-aoa': '<b>Can be ratified</b>',
    'c07-incorp': '<b>birth certificate</b>',
    'c07-minsub': '<b>90%</b>',
    'c07-commence': '<b>180 days</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work = h.card, h.ex, h.trap, h.work
    N = 'ch07_detail'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite('ch07_cheat', *p)
    n0 = lambda x: h.num(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    # ---------------- Stages ----------------
    cite('The first stage in the formation of a company is', 'Ans (b)', 'promotion, incorporation and subscription of capital',
         'A private company does not need the capital subscription stage, because it cannot invite the public')
    cheat('Please Incorporate Carefully, Commence')
    C.append(card('c07-stages', T[0],
        'Name the <b>stages</b> in the formation of a company, in order.',
        ul('<b>Promotion</b>: the idea is born, studied and the documents are prepared',
           '<b>Incorporation</b>: registration with the ROC → Certificate of Incorporation',
           '<b>Capital subscription</b>: a public company raises money from the public (a private company skips it)',
           '<b>Commencement of business</b>: today a director\'s declaration (s.10A), not a certificate') +
        mn('"Please Incorporate Carefully, Commence"'),
        ex('The first stage in the formation of a company is (a) incorporation (b) promotion (c) capital subscription (d) commencement.',
           ['The idea must be found and studied before anything is filed', 'That is the work of the promoter'],
           '(b) promotion'),
        note='NCERT 2026-27 prints three stages (promotion, incorporation, subscription of capital); older keys add commencement. Write all four.',
        fig=h.fig(N, 0, 'Stages in the formation of a company')))

    rows = [('Promotion', 'Yes', 'Yes', 'MoA, AoA, consents'),
            ('Incorporation', 'Yes', 'Yes', 'Cert. of Incorporation'),
            ('Capital subs.', 'No', 'Yes (from public)', 'Prospectus; return of allotment'),
            ('Commencement', 'Declaration', 'Declaration', 'INC-20A, 180 days')]
    cite('No (cannot invite public)', 'Yes, if raising from the public', 'Prospectus; return of allotment', 'INC-20A within 180 days',
         'A: A private company does not go through the capital subscription stage',
         'R: A private company cannot invite the public to subscribe to its securities. Ans (a)')
    C.append(card('c07-pvt-pub', T[0],
        'Which stages does a <b>private</b> company pass through, and which does a <b>public</b> company? Give the key output of each.',
        '<table class="cmp"><tr><th>Stage</th><th>Private</th><th>Public</th><th>Output</th></tr>' +
        ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in rows) + '</table>',
        ex('A: A private company does not go through the capital subscription stage. R: A private company cannot invite the public to subscribe to its securities. ' + AR,
           ['A is true: it skips the stage', 'R is true and is exactly why it skips it'],
           '(a)'),
        trap='A private company has no capital-subscription stage: it cannot invite the public.'))

    # ---------------- Promotion ----------------
    cite('A promoter is one who undertakes to form a company for a given project', 'section 2(69)',
         'named as such in a prospectus or identified in the annual return', 'who controls the company\'s affairs directly or indirectly',
         'on whose advice the Board is accustomed to act', 'A person acting merely in a professional capacity (lawyer, CA) is not a promoter',
         'A chartered accountant who only prepares the project report for the promoters is', '(b) not a promoter')
    C.append(card('c07-promoter', T[1],
        'Who is a <b>promoter</b>? What does section 2(69) of the Companies Act, 2013 say?',
        '<div class="lt"><b>Promoter</b> = one who undertakes to form a company for a given project, sets it going and brings together the men, materials, machinery, management and money (a person, a group or even a company).</div>' +
        ul('<b>Named</b> as promoter in a prospectus or identified in the annual return, or',
           '<b>Controls</b> the company\'s affairs directly or indirectly, or',
           'The Board is accustomed to act on his <b>advice</b>',
           'Not a person acting merely in a <b>professional capacity</b> (lawyer, CA)'),
        ex('A chartered accountant who only prepares the project report for the promoters is (a) a promoter (b) not a promoter (c) a director (d) a trustee.',
           ['He only gives professional service for a fee', 'He does not undertake to form the company'],
           '(b) not a promoter')))

    funcs = ['<b>Identification</b> of business opportunity', '<b>Feasibility</b> studies: technical, financial, economic',
             '<b>Name</b> approval from the ROC', 'Fixing up <b>signatories</b> to the MoA', 'Appointment of <b>professionals</b>',
             'Preparation of necessary <b>documents</b>']
    cite('I Find New Startups Profitable Daily', 'Prakash and Leela have designed a solar dryer for farmers', '(i) Promotion',
         'Identification of opportunity', 'designed a solar dryer for farmers', 'glass and sensors are available', 'earn a good return',
         'chose five friends to sign the Memorandum', 'hired a firm of chartered accountants')
    C.append(card('c07-functions', T[1],
        'Explain the <b>six functions</b> of a promoter.',
        ul(*funcs) + mn('"I Find New Startups Profitable Daily"'),
        ex('Case: Prakash and Leela designed a solar dryer for farmers, checked that the special glass and sensors are available in India, '
           'estimated that ₹4 crore was needed and could be raised, and worked out a good return in three years. They applied for the name '
           '"SunDry Agro Private Limited", chose five friends to sign the Memorandum and hired a firm of chartered accountants. Name the stage and the functions.',
           ['Stage: promotion (nothing is filed yet)', '"designed a solar dryer" → identification of opportunity',
            '"glass and sensors" → technical · "₹4 crore could be raised" → financial · "good return" → economic feasibility',
            '"applied for the name" → name approval · "five friends to sign" → signatories · "chartered accountants" → professionals'],
           'Promotion: identification, feasibility (technical, financial, economic), name approval, MoA signatories, professionals'),
        note='In a case, quote the line from the case for each function you name.'))

    feas = [('Technical', 'are raw materials and technology available?', 'a rare metal that cannot be imported'),
            ('Financial', 'can the funds needed be arranged?', 'a ₹900-crore township beyond the promoters\' means'),
            ('Economic', 'will it earn enough profit?', 'if not, drop the idea')]
    cite('Technical feasibility', 'Financial feasibility', 'Economic feasibility', 'A rare metal that cannot be imported',
         '₹900-crore township', 'will it earn enough profit', 'Which feasibility study asks "can the required funds be arranged?"', 'Ans (b)')
    C.append(card('c07-feas', T[1],
        'What are the <b>three feasibility studies</b> a promoter makes? Give the question each one asks.',
        ul(*[f'<b>{k}</b>: {q} (e.g. {e})' for k, q, e in feas]),
        ex('Which feasibility study asks "can the required funds be arranged?" (a) technical (b) financial (c) economic (d) legal.',
           ['Technical = materials and technology · economic = enough profit', 'Funds = financial'],
           '(b) financial'),
        note='The studies are made with experts (engineers, chartered accountants). If any one fails, the idea is dropped.'))

    cite('identical or too similar to an existing company\'s', 'misleading about the business',
         'Emblems and Names (Prevention of Improper Use) Act, 1950', 'give three names in order of preference', 'RUN service',
         'up to two proposed names', 'kept for 20 days', 'qualification shares', 'merchant bankers, auditors, lawyers')
    C.append(card('c07-name', T[1],
        'How is a company\'s <b>name approved</b>, and when is a name refused? Who are the <b>signatories</b> to the MoA?',
        ul('Apply to the <b>ROC</b> of the state where the registered office will be (NCERT: three names in order of preference)',
           'Refused if <b>identical</b> or too similar to an existing company\'s name',
           'Refused if <b>misleading</b> about the business',
           'Refused if barred by the <b>Emblems and Names</b> (Prevention of Improper Use) Act, 1950',
           '<b>Signatories</b>: those who will sign the MoA; usually the first directors, who consent in writing and agree to take qualification shares'),
        ex('Case (from the solar-dryer case): "They then applied for the name \'SunDry Agro Private Limited\', chose five friends to sign the Memorandum and hired a firm of chartered accountants." Name the three functions.',
           ['"applied for the name" → name approval', '"chose five friends to sign" → fixing up signatories to the MoA',
            '"hired a firm of chartered accountants" → appointment of professionals'],
           'Name approval · fixing signatories to the MoA · appointment of professionals'),
        note='Today: reserved online (RUN or SPICe+ Part A), up to two proposed names, kept for 20 days. Either answer is accepted.'))

    # ---------------- Position of promoters ----------------
    cite('Neither agent nor trustee', 'the company (the principal) does not yet exist', 'Fiduciary position', 'must not make a secret profit',
         'the company can rescind the contract, recover the price paid and claim damages',
         'Personally liable for contracts made for the company before its incorporation', 'No legal right to claim expenses of promotion',
         'a lump sum, a commission on property bought or shares sold',
         'A: Promoters are agents of the company. R: Promoters stand in a fiduciary position towards the company. Ans (d)')
    C.append(card('c07-position', T[2],
        'Discuss the <b>legal position of promoters</b>.',
        ul('<b>Neither agent nor trustee</b>: not an agent, because the company (the principal) does not yet exist',
           '<b>Fiduciary position</b>: a position of trust; profit only if disclosed, never a secret profit (else the company rescinds, recovers the price, claims damages)',
           '<b>Personally liable</b> for contracts made before incorporation',
           '<b>No legal right</b> to promotion expenses; the company may reimburse them and reward him (lump sum, commission, shares, debentures, option)'),
        ex('A: Promoters are agents of the company. R: Promoters stand in a fiduciary position towards the company. ' + AR,
           ['A is false: the principal (company) does not exist yet', 'R is true: they hold a position of trust'],
           '(d)')))

    cite('Contracts made by promoters with third parties on behalf of the company before it is incorporated',
         'the company cannot ratify them', 'make a fresh contract on the same terms', 'Provisional contracts',
         'contracts made after incorporation but before commencement of business',
         'Coastal Prawn Exports Ltd', 'cold-storage unit for ₹60 lakh', 'Joseph', 'is personally liable to the seller')
    C.append(card('c07-prelim', T[2],
        'What are <b>preliminary contracts</b>? How are they different from <b>provisional contracts</b>?',
        ul('<b>Preliminary</b> (pre-incorporation): made by promoters with third parties <b>before</b> incorporation; do not bind the company; it <b>cannot ratify</b> them, but may make a fresh contract on the same terms; till then the promoter is personally liable',
           '<b>Provisional</b>: made <b>after</b> incorporation but before commencement; binding once the company may commence business'),
        ex('Case: Before "Coastal Prawn Exports Ltd" was incorporated, its promoter Joseph signed a contract to buy a cold-storage unit for ₹60 lakh. '
           'After incorporation the directors refused to honour it. (i) What is the contract called? (ii) Is the company bound? (iii) Who is liable?',
           ['Signed before incorporation → preliminary contract', 'The company did not exist, so it cannot ratify it (it may make a fresh contract)',
            'Until then the promoter carries the liability'],
           '(i) Preliminary contract · (ii) No · (iii) Joseph, personally'),
        trap='"Company ratifies the preliminary contract" is wrong: it cannot ratify; it can only make a new contract.'))

    # ---------------- MoA, AoA, documents ----------------
    cite('the charter of the company', 's. 2(56)', 'No company can legally do anything that is not covered by its MoA',
         'Signed by at least 7 persons (public), 2 (private) or 1 (OPC)', 'Tables A–E of Schedule I',
         'The most important clause of the MoA is the', 'Ans (c)')
    C.append(card('c07-moa', T[3],
        'What is the <b>Memorandum of Association</b>? Who signs it?',
        '<div class="lt"><b>MoA</b> (s. 2(56)) = the <b>charter</b> of the company: it defines the objects for which the company is formed and the limits of its powers. No company can legally do anything not covered by it.</div>' +
        ul('Signed by at least <b>7</b> persons (public) · <b>2</b> (private) · <b>1</b> (OPC)',
           'Model forms: <b>Tables A–E</b> of Schedule I (Table A = company limited by shares)'),
        ex('The most important clause of the MoA is the (a) name (b) capital (c) objects (d) liability clause.',
           ['The objects clause fixes what the company may do', 'Anything beyond it is ultra vires and void'],
           '(c) objects')))

    clauses = ['<b>Name</b>: approved name ending "Limited" / "Private Limited"',
               '<b>Registered office</b>: the state; exact address to the ROC within 30 days',
               '<b>Objects</b>: the most important clause; beyond it = ultra vires, void',
               '<b>Liability</b>: limited to the amount unpaid on shares',
               '<b>Capital</b>: authorised (maximum) share capital and its division into shares',
               '<b>Association</b> (subscription): signatories agree to form the company and take shares']
    cite('No Rash Officer Likes Cheap Agreements', 'The maximum capital a company can raise is stated in the', 'Ans (b)',
         'within 30 days of incorporation', 'In an OPC, the MoA also names the nominee')
    C.append(card('c07-clauses', T[3],
        'Name and explain the <b>six clauses</b> of the MoA.',
        ul(*clauses) + mn('"No Rash Officer Likes Cheap Agreements"'),
        ex('The maximum capital a company can raise is stated in the (a) liability clause (b) capital clause (c) AoA (d) prospectus.',
           ['Authorised capital is the ceiling for issuing shares', 'It is written in the capital clause of the MoA'],
           '(b) capital clause'),
        note='In an OPC, the association clause also names the nominee.'))

    # liability and capital clause figures, computed and tied to the Notes
    sh, face, paid = 800, 10, 6
    unpaid = face - paid
    liab = h.near(sh * unpaid, 3200)
    cite('800 shares of ₹10 with ₹6 paid', '₹4 × 800 = ₹3,200', '₹50,00,000 divided into 5,00,000 shares of ₹10 each')
    cap_sh, cap_face = 500000, 10
    cap = h.near(cap_sh * cap_face, 5000000)
    C.append(card('c07-liab', T[3],
        'What do the <b>liability</b> and <b>capital</b> clauses say? Work out a shareholder\'s maximum further liability.',
        ul('<b>Liability</b>: members\' liability is limited to the <b>amount unpaid</b> on their shares',
           f'<b>Capital</b>: the authorised capital and its division, e.g. {h.rs(cap, 0)} = {n0(cap_sh)} shares × ₹{cap_face}; no shares beyond this'),
        ex(f'A member holds {sh} shares of ₹{face} each, ₹{paid} paid. What is the most he can still be asked to pay?',
           [f'Unpaid per share = ₹{face} − ₹{paid} = ₹{unpaid}', f'₹{unpaid} × {sh} = {h.rs(liab, 0)}'],
           h.rs(liab, 0)),
        trap='The objects clause, not the capital clause, is the most important clause.'))

    cite('Vidyut Chargers Ltd', 'invested ₹2 crore of the company\'s money in a chain of restaurants', 'shareholders unanimously approved',
         'Running restaurants is beyond the objects clause of the MoA, so the act is ultra vires and void',
         'Acts incidental or essential to the main objects are valid even if not written')
    C.append(card('c07-objects', T[3],
        'What is the <b>doctrine of ultra vires</b> under the objects clause?',
        ul('The objects clause states the <b>main objects</b> and matters needed to further them',
           'Acts <b>incidental</b> or essential to the main objects are valid even if not written',
           'Anything beyond = <b>ultra vires</b> (beyond powers) and <b>void</b>',
           'Cannot be ratified even by a <b>unanimous</b> vote of members'),
        ex('Case: The MoA of "Vidyut Chargers Ltd" lists making electric-vehicle chargers as its object. The directors invested ₹2 crore in a chain of restaurants, '
           'and the shareholders later approved it unanimously. Is it valid?',
           ['Restaurants are outside the objects clause → ultra vires', 'An act beyond the MoA is void',
            'Unanimous approval cannot ratify it'],
           'Not valid: objects clause, doctrine of ultra vires (void, cannot be ratified)')))

    docs = ['<b>MoA</b>: stamped, signed, witnessed', '<b>AoA</b>: internal rules',
            '<b>Consent</b> of proposed directors + undertaking to take qualification shares',
            '<b>Agreement</b> with proposed MD / whole-time director / manager',
            '<b>Statutory declaration</b>: legal requirements complied with',
            '<b>Fees</b>: depend on the authorised capital (with proof)']
    cite('My Aunt Cooks Amazing South-indian Food', 'List the documents required for incorporation',
         'MoA, AoA, directors\' consent, agreement with MD, statutory declaration, fees, name approval, address',
         'signed by an advocate, chartered accountant, cost accountant or company secretary in practice',
         'Registration fees, which depend on the company\'s authorised share capital')
    C.append(card('c07-docs', T[3],
        'List the <b>documents</b> filed with the ROC for incorporation.',
        ul(*docs) + mn('"My Aunt Cooks Amazing South-indian Food"') +
        '<div class="lt" style="margin-top:6px">Also: the ROC\'s name-approval letter and the registered-office address (or within 30 days).</div>',
        ex('List the documents required for incorporation. (3 marks)',
           ['Start with the two main documents: MoA and AoA', 'Then consents, agreement, statutory declaration, fees',
            'Add the name-approval letter and the office address'],
           'MoA, AoA, directors\' consent, agreement with MD, statutory declaration, fees, name approval, address'),
        note='Statutory declaration: signed by an advocate / CA / cost accountant / CS in practice and a director, manager or secretary named in the AoA.'))

    cite('The rules for the internal management of the company', 's. 2(5)', 'They are subsidiary to the MoA',
         'Tables F–J of Schedule I', 'Table F = company limited by shares', 'adopt Table F wholly or in part, or frame its own articles',
         'Rules for the internal management of a company are contained in the', 'Ans (b)')
    C.append(card('c07-aoa', T[3],
        'What are the <b>Articles of Association</b>?',
        '<div class="lt"><b>AoA</b> (s. 2(5)) = the rules for the <b>internal management</b> of the company: shares, calls, transfer, meetings, voting, directors, dividends, accounts, winding up.</div>' +
        ul('<b>Subsidiary</b> to the MoA: must not contradict or go beyond it',
           'Model forms: <b>Tables F–J</b> of Schedule I (Table F = company limited by shares)',
           'A company may adopt Table F wholly or in part, or frame its own'),
        ex('Rules for the internal management of a company are contained in the (a) MoA (b) AoA (c) prospectus (d) statutory declaration.',
           ['MoA = objects and powers (outsiders)', 'AoA = internal rules (members)'],
           '(b) AoA')))

    cite('Shares a director must buy (as fixed by the AoA) to show a stake in the company',
         'What are qualification shares?', 'Written consent of each person named as director to act as a director')
    C.append(card('c07-consent', T[3],
        'What are the <b>consent of directors</b> and <b>qualification shares</b>?',
        ul('<b>Consent</b>: written consent of each person named as director to act as a director',
           '<b>Undertaking</b>: to buy and pay for qualification shares',
           '<b>Qualification shares</b>: shares a director must hold (as fixed by the AoA) so that he has a stake in the company'),
        ex('Self-test: What are qualification shares?',
           ['The AoA fixes a minimum holding for directors', 'It gives each director a stake in the company'],
           'Shares a director must buy (as fixed by the AoA) to show a stake in the company')))

    # ---------------- MoA vs AoA ----------------
    rows = [('Objectives', 'Objects of company', 'Internal rules'),
            ('Position', 'Main; under Act only', 'Subsidiary to MoA &amp; Act'),
            ('Relation', 'With outsiders', 'Company ↔ members'),
            ('Acts beyond', 'Void; no ratification', '<b>Can be ratified</b> (if within MoA)'),
            ('Necessity', 'Must file', 'NCERT: may adopt Table F'),
            ('Model', 'Tables A–E', 'Tables F–J')]
    cite('Our Pet Rabbit Visits Nani\'s Market', 'A: An act beyond the Articles can be ratified by the members',
         'R: The Articles are subordinate to the Memorandum. Ans (b)', 'because the act is within the MoA')
    C.append(card('c07-moa-aoa', T[4],
        'Distinguish between the <b>MoA</b> and the <b>AoA</b> on six bases.',
        '<table class="cmp"><tr><th>Basis</th><th>MoA</th><th>AoA</th></tr>' +
        ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in rows) + '</table>' +
        mn('"Our Pet Rabbit Visits Nani\'s Market"'),
        ex('A: An act beyond the Articles can be ratified by the members. R: The Articles are subordinate to the Memorandum. ' + AR,
           ['A is true (if the act is within the MoA)', 'R is true, but ratification is allowed because the act is within the MoA, not because AoA is subordinate'],
           '(b)'),
        note='Book note: under the 2013 Act every company files an AoA; it may simply adopt Table F.'))

    # ---------------- Incorporation ----------------
    cite('The ROC checks that the documents are in order', 'it does not investigate whether every fact is true',
         'the company\'s birth certificate', 'Since 1 November 2000', 'Corporate Identity Number (CIN)',
         'The "birth certificate" of a company is the', '(a) certificate of incorporation',
         'a person can hold only one DIN for life', 'SPICe+ (INC-32)')
    C.append(card('c07-incorp', T[5],
        'How is a company <b>incorporated</b>? What does the ROC issue?',
        ul('<b>Apply</b> to the ROC of the state of the registered office, with the documents and the fee',
           'ROC <b>checks</b> the documents are in order (it does not investigate whether every fact is true)',
           'ROC issues the <b>Certificate of Incorporation</b> = the company\'s <b>birth certificate</b>',
           'Since 1 November 2000: a <b>CIN</b> (Corporate Identity Number)') +
        '<div class="lt" style="margin-top:6px"><b>DIN</b>: one per director, for life. Today all of it runs online on SPICe+ (INC-32/33/34/35): name, CIN, DIN, PAN, TAN.</div>',
        ex('The "birth certificate" of a company is the (a) certificate of incorporation (b) prospectus (c) MoA (d) return of allotment.',
           ['The company is born on the date printed on the certificate', 'Prospectus and allotment come later'],
           '(a) certificate of incorporation')))

    cite('legally born on the date printed on the certificate', 'perpetual succession', 'It can make valid contracts from that date',
         'conclusive evidence that the company has been properly incorporated', 'the only remedy is to wind it up',
         'Neelgiri Organics Ltd', 'issued on 13 March, is dated 10 March',
         'A: The Certificate of Incorporation is conclusive evidence of the company\'s legal existence',
         'R: The ROC verifies the truth of every fact stated in the documents. Ans (c)')
    C.append(card('c07-coi', T[5],
        'What are the <b>effects</b> of the Certificate of Incorporation?',
        ul('<b>Legal birth</b> on the date printed on it: a legal person with perpetual succession',
           '<b>Valid contracts</b> from that date',
           '<b>Conclusive evidence</b> of proper incorporation: a later defect (forged MoA signature) cannot undo it; illegal objects → only winding up'),
        ex('A: The Certificate of Incorporation is conclusive evidence of the company\'s legal existence. R: The ROC verifies the truth of every fact stated in the documents. ' + AR,
           ['A is true', 'R is false: the ROC only checks that the documents are in order'],
           '(c)'),
        note='Neelgiri Organics: filed 10 March, certificate issued 13 March but dated 10 March → a contract signed on 10 March is valid.'))

    # ---------------- Capital subscription ----------------
    steps = ['<b>SEBI</b> approval', '<b>Prospectus</b> filed with the ROC', '<b>Bankers, brokers, underwriters</b> appointed',
             '<b>Minimum subscription</b>: 90% of the issue', 'Application to a <b>stock exchange</b>',
             '<b>Allotment</b> + return of allotment']
    cite('SEBI Plays Bat, Minimum Applause Assured', 'A company interacts with SEBI at the stage of', '(c) capital subscription', 'Ans (c)')
    C.append(card('c07-cap', T[6],
        'Explain the <b>six steps</b> in capital subscription (public company).',
        ul(*steps) + mn('"SEBI Plays Bat, Minimum Applause Assured"'),
        ex('A company interacts with SEBI at the stage of (a) promotion (b) incorporation (c) capital subscription (d) name approval.',
           ['SEBI clears an issue to the public', 'That is the first step of capital subscription'],
           '(c) capital subscription'),
        note='A private company cannot invite the public, so it skips this whole stage.'))

    cite('any document (notice, circular, advertisement) inviting the public to subscribe for securities or make deposits',
         'no mis-statement and disclose every material fact', 'statement in lieu of prospectus', 'at least 3 days before allotment',
         'What is a prospectus? Must every company issue one?', 'only a public company inviting the public; private companies cannot')
    C.append(card('c07-prospectus', T[6],
        'What is a <b>prospectus</b>? What is a <b>statement in lieu of prospectus</b>?',
        ul('<b>Prospectus</b>: any document (notice, circular, advertisement) inviting the public to subscribe for securities or make deposits; filed with the ROC; no mis-statement, every material fact disclosed',
           '<b>Statement in lieu of prospectus</b>: filed by a public company that raises money privately (friends, relatives), at least <b>3 days</b> before allotment (NCERT; 1956-Act idea)'),
        ex('What is a prospectus? Must every company issue one? (3 marks)',
           ['Define it: an invitation to the public to buy securities', 'Private company: cannot invite the public → no prospectus',
            'Public company raising privately → statement in lieu (NCERT)'],
           'Only a public company inviting the public files a prospectus'),
        note='Investors decide on the basis of the prospectus, so a mis-statement makes the company and its directors liable.'))

    cite('Persons who agree, for a commission, to buy the shares not taken by the public are', '(c) underwriters',
         'bankers collect application money', 'brokers sell the issue', 'underwriters (optional)')
    C.append(card('c07-underwrite', T[6],
        'What do <b>bankers, brokers and underwriters</b> do in a public issue?',
        ul('<b>Bankers</b>: collect the application money', '<b>Brokers</b>: sell the issue',
           '<b>Underwriters</b> (optional): for a commission, promise to buy the shares the public does not take up'),
        ex('Persons who agree, for a commission, to buy the shares not taken by the public are (a) brokers (b) bankers (c) underwriters (d) promoters.',
           ['Brokers only sell; bankers only collect money', 'A promise to take up unsold shares = underwriting'],
           '(c) underwriters')))

    # minimum subscription: Sahyadri Batteries (Notes illustration), computed
    offer, applied = 2000000, 1760000
    mins = h.near(0.9 * offer, 1800000)
    pct = h.near(applied / offer * 100, 88)
    cite('As per SEBI, minimum subscription is', '(c) 90%', 'Sahyadri Batteries Ltd offers 20,00,000 shares',
         'applications for 17,60,000 shares', '90% × 20,00,000 = 18,00,000 shares', '= 88% < 90%', 'all application money must be refunded')
    C.append(card('c07-minsub', T[6],
        'What is <b>minimum subscription</b>? What happens if it is not received?',
        '<div class="lt"><b>Minimum subscription</b> = <b>90%</b> of the issue size (SEBI). Shares may be allotted only if applications reach it; if not, no allotment and all application money is refunded.</div>',
        ex(f'Sahyadri Batteries Ltd offers {n0(offer)} shares to the public and receives applications for {n0(applied)}. Can it allot?',
           [f'Minimum = 90% × {n0(offer)} = {n0(mins)} shares', f'Received {n0(applied)} ÷ {n0(offer)} = {h.g(pct)}%',
            f'{h.g(pct)}% &lt; 90%'],
           'No allotment; all application money is refunded'),
        trap='It is 90%, not 100%: a shortfall of up to 10% still allows allotment.'))

    # Indus Steel Tubes (Notes Case 4), computed
    io, ia = 5000000, 4700000
    imin = h.near(0.9 * io, 4500000)
    ipct = h.near(ia / io * 100, 94)
    cite('Indus Steel Tubes Ltd', 'issue of 50,00,000 shares', 'applications for 47,00,000 shares', '90% × 50,00,000 = 45,00,000',
         '47,00,000 = 94% ≥ 90%', 'If permission is refused, the allotment is void', 'kept in a separate bank account until allotment',
         'filed with the ROC within 30 days', 'within 3 working days (T+3)', '1 December 2023')
    C.append(card('c07-allot', T[6],
        'What are the last two steps of capital subscription: the <b>stock exchange</b> and <b>allotment</b>?',
        ul('<b>Stock exchange</b>: apply to at least one recognised exchange to list; if refused, the allotment is <b>void</b> and money is refunded',
           '<b>Separate account</b>: application money is kept in a separate bank account till allotment',
           '<b>Excess</b> money refunded or adjusted; <b>allotment letters</b> sent',
           '<b>Return of allotment</b> (signed by a director or secretary) filed with the ROC within <b>30 days</b>'),
        ex(f'Case: "Indus Steel Tubes Ltd" issued {n0(io)} shares and received applications for {n0(ia)}. (i) Can it allot? (ii) Name the stage and the two steps after allotment.',
           [f'Minimum = 90% × {n0(io)} = {n0(imin)}', f'{n0(ia)} = {h.g(ipct)}% ≥ 90% → can allot (subject to listing permission)',
            'Stage: capital subscription → allotment letters (refund/adjust excess) and return of allotment within 30 days'],
           '(i) Yes · (ii) capital subscription; allotment letters + return of allotment'),
        note='Listing today: within 3 working days of the issue closing (T+3), for issues opening on or after 1 December 2023.'))

    # ---------------- Commencement ----------------
    cite('abolished by the Companies (Amendment) Act, 2015', 'w.e.f. 29 May 2015', 'Section 10A (inserted from 2 November 2018',
         'Companies (Amendment) Act, 2019', 'Form INC-20A', 'within 180 days of incorporation',
         'every subscriber to the MoA has paid for the shares agreed to be taken', 'the ROC may strike the company off the register',
         'must file a declaration for commencement of business within')
    C.append(card('c07-commence', T[7],
        'What is required for <b>commencement of business</b> today, and what was the old rule?',
        ul('<b>Old law</b>: a public company needed a Certificate of Commencement of Business; abolished by the Companies (Amendment) Act, 2015 (w.e.f. 29 May 2015)',
           '<b>Now, s.10A</b> (from 2 Nov 2018; made permanent in 2019): every company with share capital, private or public',
           'A director files a <b>declaration (INC-20A)</b> within <b>180 days</b> of incorporation that every subscriber has paid for his shares',
           '<b>No certificate</b> is issued; default → penalty, and the ROC may strike the company off'),
        ex('Under current law, a newly incorporated company with share capital must file a declaration for commencement of business within (a) 30 (b) 90 (c) 180 (d) 365 days.',
           ['s.10A gives 180 days from incorporation', 'The declaration is Form INC-20A'],
           '(c) 180 days'),
        note='Only after this declaration can the company commence business or borrow.'))

    # ---------------- 🪤 trap cards ----------------
    cheat('A CA preparing the report is not a promoter')
    C.append(trap('t07-ca', T[1],
        work('CA Rohit prepared the project report for the founders of a new company and charged a fee. Is he a promoter?',
             ['He worked on forming the company', 'Everyone who helps form a company is a promoter', 'Answer: yes']),
        'A person acting merely in a professional capacity (lawyer, CA) is not a promoter.',
        '<b>Not a promoter</b>: he only gave professional service for a fee. A promoter undertakes to form the company and controls it.'))

    cite('A: A company cannot ratify a preliminary contract. R: The company did not exist when the contract was made. Ans (a)')
    C.append(trap('t07-ratify', T[2],
        work('A promoter signed a contract before incorporation. Can the company be bound by it?',
             ['After incorporation the directors can ratify it', 'Once ratified, the contract binds the company', 'Answer: yes, by ratification']),
        'A company cannot ratify a preliminary contract: it did not exist when the contract was made.',
        'It <b>cannot ratify</b>; it may only make a <b>fresh contract</b> on the same terms. Till then the promoter is personally liable.'))

    cheat('ultra vires act void even if all members approve')
    C.append(trap('t07-unanimous', T[3],
        work('A company\'s directors made an investment outside the objects clause. All shareholders approved it at a meeting. Is it valid now?',
             ['The act was beyond the MoA', 'But the owners themselves approved it unanimously', 'Answer: valid after ratification']),
        'An act beyond the MoA is ultra vires and void; even a unanimous vote cannot ratify it.',
        '<b>Void</b>: ultra vires the objects clause, and it cannot be ratified. (An act beyond only the AoA, but within the MoA, can be ratified.)'))

    w, wa = io, ia          # the Indus Steel Tubes figures again: 47 lakh applied for 50 lakh offered
    wpct = h.near(wa / w * 100, 94)
    cheat('90% not 100%')
    C.append(trap('t07-90', T[6],
        work(f'A company offers {n0(w)} shares and receives applications for {n0(wa)}. Can it allot?',
             [f'Applications {n0(wa)} are less than the {n0(w)} offered', 'The issue is not fully subscribed', 'Answer: no allotment']),
        'Minimum subscription is 90% of the issue, not 100%.',
        f'{n0(wa)} ÷ {n0(w)} = {h.g(wpct)}% ≥ 90% (minimum = {n0(imin)}) → it <b>can allot</b> (subject to listing permission).'))

    cheat('NCERT\'s "certificate of commencement within 180 days" is now a declaration')
    C.append(trap('t07-cert', T[7],
        work('What must a new company with share capital obtain before it commences business?',
             ['Both public and private companies need it', 'It must be obtained within 180 days', 'Answer: a certificate of commencement of business from the ROC']),
        'There is no certificate any more: since 2018 a director files a declaration (s.10A, INC-20A).',
        'A <b>declaration</b> by a director (Form INC-20A) within 180 days that subscribers have paid; the ROC issues <b>no certificate</b>.'))

    return C
