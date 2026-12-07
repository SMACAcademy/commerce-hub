"""Ch 13 Interest and Annuities: formula flashcards. Every number below is computed here; `near` ties it to the
figure the verified Notes (Study-Guides/src/frag/ch13_detail.html) print."""
CH = 13
TITLE = 'Interests and Annuities'
UNIT = 'VI'
TOPICS = [
    ('Interest rates', '13-1-1-types-of-interest-rates'),
    ('Simple interest', '2-simple-interest-13-1-2-i'),
    ('Compound interest', '3-compound-interest-13-1-2-ii'),
    ('Effective rate', '4-effective-rate-of-interest-13-1-3'),
    ('Annuities and future value', '13-2-2-future-value-fv-of-annuities'),
    ('Present value, loans and EMI', '13-2-3-present-value-pv-of-annuities'),
]


# Fill the gap: the piece of each formula that is hidden in the "Fill the gap" mode (the part students half-remember)
GAPS = {
    'c13-si': 'P(1 + in)',
    'c13-ci': '(1 + i)<sup>n</sup>',
    'c13-conv': '100m',
    'c13-time': 'log(1 + i)',
    'c13-eff': '<span class="fr"><span>i</span><span>n</span></span>',
    'c13-nom': '<sup>1/n</sup>',
    'c13-fv': '(1 + i)<sup>n</sup> − 1',
    'c13-fvdue': ' × (1 + i)',
    'c13-earned': 'n × R',
    'c13-sinking': '(1 + i)<sup>n</sup> − 1',
    'c13-pv': '1 − (1 + i)<sup>−n</sup>',
    'c13-pvdue': ' × (1 + i)',
    'c13-emi': '1 − (1 + i)<sup>−n</sup>',
    'c13-deferred': '(1 + i)<sup>−m</sup>',
}

def cards(h):
    fr, rs, g, near, card, ex = h.fr, h.rs, h.g, h.near, h.card, h.ex
    log10 = h.math.log10
    C = []
    pw = lambda b, e: f'({b})<sup>{e}</sup>'

    # ---------------- Interest rates ----------------
    eff8 = 1.04 ** 2 - 1
    C.append(card('c13-rates', 'Interest rates',
        'Nominal, effective and real rate of interest: what does each one mean?',
        '<b>Nominal</b> = the stated (advertised) annual rate.<br><b>Effective</b> (AER) = the true yearly rate once compounding is counted.<br><b>Real</b> ≈ nominal − inflation.',
        ex('A bank offers 8% p.a. compounded half-yearly. Inflation is 5%. Give the nominal, effective and real rate.',
           ['Nominal = the stated rate = 8% p.a.',
            f'Effective: i = 8/2 = 4% per half-year ⇒ (1.04)<sup>2</sup> − 1 = {g(eff8)} = {g(eff8 * 100, 2)}%.',
            'Real ≈ nominal − inflation = 8% − 5% = 3%.'],
           f'Nominal 8%, effective {g(eff8 * 100, 2)}%, real ≈ 3%'),
        note='Effective = nominal only when interest is compounded once a year.',
        trap='Low rates help borrowers; high rates help savers.'))

    # ---------------- Simple interest ----------------
    si1 = 10000 * 5 * 6 / 100
    C.append(card('c13-si', 'Simple interest',
        'Simple interest and amount on principal P at R% p.a. for T years = ?',
        f'SI = {fr("P × R × T", "100")} &nbsp;(= P·i·n) &nbsp;·&nbsp; A = P + SI = P(1 + in)',
        ex('A loan of ₹10,000 is taken for 6 years at 5% p.a. simple interest. Find the amount to be repaid. (Book Ex 1)',
           [f'SI = {fr("10000 × 5 × 6", "100")} = {rs(near(si1, 3000), 0)}',
            f'A = 10,000 + 3,000 = {rs(10000 + si1, 0)}'],
           rs(10000 + si1, 0)),
        note='Interest is on the original principal only, so it grows in a straight line (an AP).'))
    R4 = 2 * 100 / 16
    C.append(card('c13-si-rate', 'Simple interest',
        'How do you find the rate R (or the time T) from simple interest?',
        f'R = {fr("100 × SI", "P × T")} &nbsp;·&nbsp; T = {fr("100 × SI", "P × R")}',
        ex('At what rate % p.a. will a sum triple itself in 16 years at simple interest? (Book Ex 4)',
           ['Let P = x. Triple ⇒ A = 3x ⇒ SI = 3x − x = 2x.',
            f'R = {fr("100 × 2x", "x × 16")} = {g(near(R4, 12.5))}%'],
           f'{g(R4)}% p.a.'),
        trap='"Triples" means A = 3P, so SI = 2P, not 3P.'))
    per_yr = (2800 - 2200) / (4 - 1); P5 = 2200 - per_yr; R5 = per_yr * 100 / P5
    C.append(card('c13-si-two', 'Simple interest',
        'A sum at SI amounts to A<sub>1</sub> after t<sub>1</sub> years and A<sub>2</sub> after t<sub>2</sub> years. How do you get the yearly interest, P and R?',
        f'SI per year = {fr("A<sub>2</sub> − A<sub>1</sub>", "t<sub>2</sub> − t<sub>1</sub>")} &nbsp;·&nbsp; P = A<sub>1</sub> − t<sub>1</sub> × (SI per year) &nbsp;·&nbsp; R = {fr("100 × SI per year", "P")}',
        ex('A sum at SI amounts to ₹2,200 in 1 year and ₹2,800 in 4 years. Find the sum and the rate. (Book Ex 5)',
           [f'SI for 3 years = 2,800 − 2,200 = ₹600 ⇒ SI per year = {rs(per_yr, 0)}',
            f'P = 2,200 − 1 × 200 = {rs(near(P5, 2000), 0)}',
            f'R = {fr("100 × 200", "2000")} = {g(near(R5, 10))}%'],
           f'Sum {rs(P5, 0)}, rate {g(R5)}% p.a.')))

    # ---------------- Compound interest ----------------
    P8 = 3310 / (1.1 ** 3 - 1)
    C.append(card('c13-ci', 'Compound interest',
        'Compound amount and compound interest on P at rate i per period for n periods = ?',
        'A = P(1 + i)<sup>n</sup> &nbsp;·&nbsp; CI = A − P',
        ex('The compound interest for 3 years at 10% p.a. (compounded annually) is ₹3,310. Find the principal. (Book Ex 8)',
           [f'A = P(1.1)<sup>3</sup> = {g(1.1 ** 3)}P',
            f'CI = A − P = {g(1.1 ** 3 - 1)}P = 3,310',
            f'P = 3310 ÷ {g(1.1 ** 3 - 1)} = {rs(near(P8, 10000), 0)}'],
           rs(P8, 0)),
        note='Interest is added to the principal each period, so it grows like a GP.',
        trap='Asked for CI but wrote A (or the other way round).'))
    A7 = 15000 * 1.06 ** 4
    C.append(card('c13-conv', 'Compound interest',
        'r% p.a. compounded m times a year for t years: what are i and n?',
        f'i = {fr("r", "100m")} &nbsp;·&nbsp; n = m × t &nbsp;&nbsp;(m = 1 yearly, 2 half-yearly, 4 quarterly, 12 monthly)',
        ex('Sneha deposits ₹15,000 for 2 years at 12% p.a. compounded half-yearly. Find the maturity amount and the CI. (Book Ex 7)',
           ['Half-yearly ⇒ m = 2: i = 12/(100 × 2) = 0.06, n = 2 × 2 = 4',
            f'A = 15000 × (1.06)<sup>4</sup> = 15000 × {g(1.06 ** 4, 5)} = {rs(near(A7, 18937.15))}',
            f'CI = A − P = {rs(A7 - 15000)}'],
           f'A = {rs(A7)}, CI = {rs(A7 - 15000)}'),
        trap='Change BOTH the rate and the number of periods.'))
    A10 = 20000 * 1.3727 * 1.4320
    C.append(card('c13-change', 'Compound interest',
        'The rate changes during the term. Amount = ?',
        'A = P(1 + i<sub>1</sub>)<sup>n<sub>1</sub></sup> (1 + i<sub>2</sub>)<sup>n<sub>2</sub></sup> &nbsp;— each phase with its own i and n',
        ex('₹20,000 is invested for 10 years: 8% p.a. compounded quarterly for the first 4 years, then 6% p.a. compounded monthly for 6 years. Find the amount. [Use (1.02)<sup>16</sup> = 1.3727, (1.005)<sup>72</sup> = 1.4320] (Book Ex 10)',
           ['Phase 1: i<sub>1</sub> = 8/(4 × 100) = 0.02, n<sub>1</sub> = 4 × 4 = 16',
            'Phase 2: i<sub>2</sub> = 6/(12 × 100) = 0.005, n<sub>2</sub> = 6 × 12 = 72',
            f'A = 20000 × 1.3727 × 1.4320 = {rs(near(A10, 39314.13))}'],
           rs(A10))))
    n12 = log10(9680 / 5000) / log10(1.1)
    C.append(card('c13-time', 'Compound interest',
        'How do you find the time n from A = P(1 + i)<sup>n</sup>?',
        f'n = {fr("log(A/P)", "log(1 + i)")} &nbsp;— n is in <b>periods</b>',
        ex('In how many years will ₹5,000 amount to ₹9,680 at 20% p.a. compound interest payable half-yearly? (Book Ex 12)',
           ['i = 20/2 = 10% = 0.1 per half-year',
            '9680 = 5000(1.1)<sup>n</sup> ⇒ (1.1)<sup>n</sup> = 1.936',
            f'n = {fr("log 1.936", "log 1.1")} = {fr("0.2869", "0.0414")} = {g(near(n12, 6.93, 0.01), 2)} half-years',
            f'Years = {g(n12, 2)} ÷ 2 ≈ 3.5'],
           '≈ 3.5 years'),
        trap='n from logs counts periods: divide by m to get years; for "least years", round UP.'))
    P11 = 500 / (10 / 100) ** 2
    C.append(card('c13-cisi', 'Compound interest',
        'Difference between CI and SI on P at R% p.a. (annual) for 2 years, and for 3 years = ?',
        f'2 years: CI − SI = P{pw(fr("R", "100"), 2)} &nbsp;·&nbsp; 3 years: CI − SI = P{pw(fr("R", "100"), 2)}(3 + {fr("R", "100")})',
        ex('The difference between CI and SI on a sum at 10% p.a. for 2 years is ₹500. Find the sum. (Book Ex 11)',
           [f'CI − SI = P(10/100)<sup>2</sup> = P/100',
            f'P/100 = 500 ⇒ P = {rs(near(P11, 50000), 0)}'],
           rs(P11, 0)),
        note='In year 1 SI = CI; after that CI is larger.'))
    bp, bq = 50000 + 50000 * 0.1 * 2, 50000 * 1.1 ** 2
    C.append(card('c13-sivsci', 'Compound interest',
        'Simple vs compound interest: three differences, and when are they equal?',
        '<b>SI</b>: on principal only · same interest every period · grows linearly (AP).<br><b>CI</b>: on principal + interest · interest grows each period · grows exponentially (GP).<br>Equal for the <b>first year</b> (annual compounding).',
        ex('Aditya needs ₹50,000 for 2 years. Bank P charges 10% p.a. SI; Bank Q charges 10% p.a. CI compounded annually. Which bank should he choose? (Practice Q11)',
           [f'P: 50000 + 50000 × 0.1 × 2 = {rs(bp, 0)} (extra ₹10,000)',
            f'Q: 50000 × (1.1)<sup>2</sup> = {rs(near(bq, 60500), 0)} (extra ₹10,500)'],
           f'Bank P; he saves {rs(bq - bp, 0)}')))

    # ---------------- Effective rate ----------------
    C.append(card('c13-eff', 'Effective rate',
        'Effective annual rate for a nominal rate i compounded n times a year = ?',
        f'r<sub>eff</sub> = {pw("1 + " + fr("i", "n"), "n")} − 1 &nbsp;(i as a decimal)',
        ex('A nominal rate of 8% p.a. is compounded semi-annually. Find the effective rate. (Book Ex 13)',
           ['i = 0.08, n = 2',
            f'r<sub>eff</sub> = (1 + 0.08/2)<sup>2</sup> − 1 = (1.04)<sup>2</sup> − 1 = {g(1.04 ** 2)} − 1 = {g(near(eff8 * 100, 8.16), 2)}%'],
           f'{g(eff8 * 100, 2)}%'),
        note='More frequent compounding ⇒ higher effective rate. Remember: 12% quarterly → 12.55%, 18% monthly → 19.56%.'))
    i14 = 2 * (1.1025 ** 0.5 - 1)
    C.append(card('c13-nom', 'Effective rate',
        'Given the effective rate, how do you find the nominal rate?',
        f'i = n[(1 + r<sub>eff</sub>)<sup>1/n</sup> − 1]',
        ex('The effective rate is 10.25% p.a. with semi-annual compounding. Find the nominal rate. (Book Ex 14)',
           ['0.1025 = (1 + i/2)<sup>2</sup> − 1 ⇒ (1 + i/2)<sup>2</sup> = 1.1025',
            f'1 + i/2 = √1.1025 = {g(1.1025 ** 0.5)} ⇒ i/2 = 0.05',
            f'i = {g(near(i14, 0.10))} = 10%'],
           '10% p.a. (the book misprints √1.0125)')))
    e15 = 1.0808 - 1
    C.append(card('c13-compare', 'Effective rate',
        'Two investments (or loans) compound at different frequencies. How do you choose?',
        'Compare their <b>effective</b> rates: invest at the higher r<sub>eff</sub>, borrow at the lower r<sub>eff</sub>.',
        ex('Which is better: 8% p.a. compounded annually, or 7.8% p.a. compounded monthly? [(1.0065)<sup>12</sup> = 1.0808] (Book Ex 15)',
           ['Option 1: annual ⇒ r<sub>eff</sub> = 8%',
            f'Option 2: (1 + 0.078/12)<sup>12</sup> − 1 = (1.0065)<sup>12</sup> − 1 = {g(e15 * 100, 2)}%',
            '8.08% &gt; 8%'],
           '7.8% compounded monthly is better'),
        trap='A higher stated rate is not always better: compare effective rates.'))

    # ---------------- Annuities and future value ----------------
    C.append(card('c13-ann-types', 'Annuities and future value',
        'Ordinary, due and deferred annuity: when is each payment made? Give an example of each.',
        '<b>Ordinary</b> (immediate): at the END of each period — loans, EMI.<br><b>Due</b>: at the BEGINNING — rent, insurance premium.<br><b>Deferred</b>: starts after some periods — pension.',
        ex('Classify: (i) rent paid on the 1st of every month (ii) a car-loan EMI (iii) a pension that starts after retirement.',
           ['(i) paid at the start of each month ⇒ annuity due',
            '(ii) paid at the end of each month ⇒ ordinary annuity',
            '(iii) payments begin only after some years ⇒ deferred annuity'],
           'Due · ordinary · deferred'),
        note='"In advance" or "at the beginning" means annuity due.'))
    fva = 10000 * (1.1 ** 3 - 1) / 0.1
    C.append(card('c13-fv', 'Annuities and future value',
        'Future value of an ordinary annuity: R per period for n periods at rate i = ?',
        f'FV = R × {fr("(1 + i)<sup>n</sup> − 1", "i")}',
        ex('₹10,000 is deposited at the end of every year for 3 years at 10% p.a. Find the amount at the end. (CYP 13.2 Q1)',
           ['R = 10000, i = 0.1, n = 3 (ordinary: end of year)',
            f'FV = 10000 × {fr("(1.1)<sup>3</sup> − 1", "0.1")} = 10000 × {fr(g(1.1 ** 3 - 1), "0.1")} = {rs(near(fva, 33100), 0)}'],
           rs(fva, 0)),
        note='FV = the accumulated amount: RD, SIP, sinking fund, corpus.'))
    fvd = fva * 1.1
    C.append(card('c13-fvdue', 'Annuities and future value',
        'Future value of an annuity due = ?',
        f'FV<sub>due</sub> = R × {fr("(1 + i)<sup>n</sup> − 1", "i")} × (1 + i)',
        ex('₹10,000 is saved at the beginning of every year for 3 years at 10% p.a. Find the total after 3 years. (Book Ex 19)',
           ['Beginning of each year ⇒ annuity due',
            f'FV = 10000 × {fr(g(1.1 ** 3 - 1), "0.1")} × 1.1 = 33,100 × 1.1 = {rs(near(fvd, 36410), 0)}'],
           rs(fvd, 0)),
        trap='Forgetting the × (1 + i) for an annuity due.'))
    fv14 = 50000 * (1.1 ** 3 - 1) / 0.1
    C.append(card('c13-earned', 'Annuities and future value',
        'Interest earned on a recurring deposit / SIP (an annuity) = ?',
        'Interest earned = FV − n × R &nbsp;(future value minus the total paid in)',
        ex('Arjun invests ₹50,000 at the end of every year at 10% p.a. Find the interest earned after 3 years. (Practice Q14)',
           [f'FV = 50000 × {fr("(1.1)<sup>3</sup> − 1", "0.1")} = 50000 × {g((1.1 ** 3 - 1) / 0.1)} = {rs(near(fv14, 165500), 0)}',
            'Paid in = 3 × 50,000 = ₹1,50,000',
            f'Interest = 1,65,500 − 1,50,000 = {rs(fv14 - 150000, 0)}'],
           rs(fv14 - 150000, 0))))
    n17 = log10(2.8) / log10(1.09)
    a11, a12 = 1500 * (1.09 ** 11 - 1) / 0.09, 1500 * (1.09 ** 12 - 1) / 0.09
    C.append(card('c13-least', 'Annuities and future value',
        'Least number of years for an annuity to exceed a target amount: method?',
        f'Solve (1 + i)<sup>n</sup> = 1 + {fr("FV × i", "R")} with logs: n = {fr("log(…)", "log(1 + i)")}, then round <b>up</b>.',
        ex('An ordinary annuity of ₹1,500 p.a. at 9% compounded annually. Least number of years for its amount to exceed ₹30,000? (Book Ex 17)',
           [f'(1.09)<sup>n</sup> − 1 = {fr("30000 × 0.09", "1500")} = 1.8 ⇒ (1.09)<sup>n</sup> = 2.8',
            f'n = {fr("log 2.8", "log 1.09")} ≈ {g(near(n17, 11.95), 2)}',
            f'Check: 11 years → {rs(near(a11, 26340, 0.5), 0)}, 12 years → {rs(near(a12, 30211, 0.5), 0)}'],
           '12 years'),
        trap='Never round "least years" down: 11 years falls short.'))
    x18 = 100000 * 0.03 / (1.03 ** 20 - 1)
    C.append(card('c13-sinking', 'Annuities and future value',
        'Sinking fund: the periodic deposit R needed to build an amount FV in n periods = ?',
        f'R = {fr("FV × i", "(1 + i)<sup>n</sup> − 1")}',
        ex('A firm needs ₹1,00,000 in 5 years. How much should it deposit every quarter in a sinking fund at 12% p.a. compounded quarterly? (Book Ex 18)',
           ['i = 12/4 = 3% = 0.03 per quarter, n = 5 × 4 = 20',
            f'R = {fr("100000 × 0.03", "(1.03)<sup>20</sup> − 1")} = {fr("3000", g(1.03 ** 20 - 1))} = {rs(near(x18, 3721.57))}'],
           f'{rs(x18)} per quarter (book, with log tables: ≈ ₹3,736)'),
        note='A sinking fund is the FV of an ordinary annuity, solved for R.'))
    C.append(card('c13-picker', 'Annuities and future value',
        'Memory trick: which annuity formula does a question need?',
        'FUTURE → power <b>+n</b>: (1 + i)<sup>n</sup> − 1 &nbsp;·&nbsp; PRESENT → power <b>−n</b>: 1 − (1 + i)<sup>−n</sup> &nbsp;·&nbsp; DUE → × (1 + i)',
        ex('Which formula? (i) the RD balance after 2 years, deposits at month-end (ii) the money needed today to pay 5 scholarships at the start of each year (iii) the EMI on a loan.',
           ['(i) amount at the end, payments at the end ⇒ FV of an ordinary annuity',
            '(ii) value today, payments at the start ⇒ PV of an annuity due',
            '(iii) the loan is today\'s value of the EMIs ⇒ PV of an ordinary annuity, solved for R'],
           'FV ordinary · PV due · PV ordinary (for R)')))

    # ---------------- Present value, loans and EMI ----------------
    pv20 = 15000 * (1 - 0.7938) / 0.08
    C.append(card('c13-pv', 'Present value, loans and EMI',
        'Present value of an ordinary annuity: R per period for n periods at rate i = ?',
        f'PV = R × {fr("1 − (1 + i)<sup>−n</sup>", "i")}',
        ex('Find the present value of ₹15,000 received at the end of every year for 3 years at 8% p.a. [(1.08)<sup>−3</sup> = 0.7938] (Book Ex 20)',
           [f'PV = 15000 × {fr("1 − 0.7938", "0.08")} = 15000 × {g((1 - 0.7938) / 0.08)}',
            f'= {rs(near(pv20, 38662.50))}'],
           f'≈ {rs(pv20)}'),
        note='PV = worth today: a loan amount, a cash price, "invest now".'))
    pv5 = 50000 * (1 - 1.05 ** -2) / 0.05 * 1.05
    C.append(card('c13-pvdue', 'Present value, loans and EMI',
        'Present value of an annuity due = ?',
        f'PV<sub>due</sub> = R × {fr("1 − (1 + i)<sup>−n</sup>", "i")} × (1 + i)',
        ex('A father wants to give ₹50,000 at the start of each year for 2 years. Money is worth 5% p.a. How much must he invest today? (CYP 13.2 Q5)',
           ['Start of each year ⇒ annuity due, R = 50000, i = 0.05, n = 2',
            f'PV = 50000 × {fr("1 − (1.05)<sup>−2</sup>", "0.05")} × 1.05 = 50,000 + {fr("50000", "1.05")}',
            f'= {rs(near(pv5, 97619.05))}'],
           f'{rs(pv5)} (book: ₹97,618.50)'),
        note='Check: the first payment is made today, so it is not discounted at all.'))
    emi = 100000 * 0.01 / (1 - 1.01 ** -12)
    C.append(card('c13-emi', 'Present value, loans and EMI',
        'EMI on a loan L at rate i per period over n periods = ?',
        f'EMI = {fr("L × i", "1 − (1 + i)<sup>−n</sup>")} &nbsp;(the loan is the PV of the EMIs)',
        ex('Find the EMI on a loan of ₹1,00,000 at 12% p.a. repaid monthly over 12 months. Also find the total interest.',
           ['Monthly ⇒ i = 12/(12 × 100) = 0.01, n = 12',
            f'EMI = {fr("100000 × 0.01", "1 − (1.01)<sup>−12</sup>")} = {fr("1000", g(1 - 1.01 ** -12, 5))} = {rs(near(emi, 8884.88))}',
            f'Total paid = 12 × {rs(emi)} = {rs(12 * round(emi, 2))} ⇒ interest = {rs(near(12 * round(emi, 2) - 100000, 6618.56, 0.001))}'],
           f'EMI {rs(emi)}; interest {rs(12 * round(emi, 2) - 100000)}'),
        trap='Use the monthly rate and the number of months, not 12% and 1 year.'))
    pvd = 5000 * (1 - 1.1 ** -3) / 0.1 * 1.1 ** -2
    C.append(card('c13-deferred', 'Present value, loans and EMI',
        'Present value of a deferred annuity (R for n periods, first payment at the end of period m + 1) = ?',
        f'PV = R × {fr("1 − (1 + i)<sup>−n</sup>", "i")} × (1 + i)<sup>−m</sup>',
        ex('₹5,000 a year for 3 years, deferred 2 years, at 10% p.a. Find the present value.',
           [f'PV of the ordinary annuity = 5000 × {fr("1 − (1.1)<sup>−3</sup>", "0.1")} = 5000 × {g((1 - 1.1 ** -3) / 0.1, 5)}',
            f'Pull it back 2 more years: × (1.1)<sup>−2</sup> = × {g(1.1 ** -2, 5)}',
            f'PV = {rs(near(pvd, 10276.25, 0.05))}'],
           f'≈ {rs(pvd)}'),
        note='The FV of a deferred annuity is just the FV of an ordinary annuity of n payments.'))
    pv4 = 9000 * (1 - 1.06 ** -3) / 0.06
    C.append(card('c13-cash', 'Present value, loans and EMI',
        'Cash price or instalments: how do you decide which is cheaper?',
        'Find the <b>PV of the instalments</b> at the given rate and compare it with the cash price. Lower PV = cheaper.',
        ex('An appliance costs ₹25,000 cash, or 3 instalments of ₹9,000 at the end of each year. Money is worth 6% p.a. Which is cheaper? (CYP 13.2 Q4)',
           [f'PV = 9000 × {fr("1 − (1.06)<sup>−3</sup>", "0.06")} = 9000 × {g((1 - 1.06 ** -3) / 0.06)} = {rs(near(pv4, 24057.11))}',
            f'{rs(pv4)} &lt; ₹25,000'],
           f'Instalments, cheaper by ≈ {rs(25000 - pv4, 0)}')))

    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' "Common mistakes" boxes ----------------
    trap, work = h.trap, h.work
    C.append(trap('t13-triple', 'Simple interest',
        work('A sum becomes three times itself in 16 years at simple interest. Find the rate.', ['Amount = 3P', 'R = 100 × 3P / (P × 16)', f'R = {g(300 / 16)}%']),
        'The interest is the amount minus the sum: SI = 3P − P = 2P, not 3P.',
        f'SI = 3P − P = 2P ⇒ R = {fr("100 × 2P", "P × 16")} = <b>{g(near(200 / 16, 12.5))}%</b>'))
    a_wrong, a_right = 10000 * 1.08 ** 2, 10000 * 1.04 ** 4
    C.append(trap('t13-period', 'Compound interest',
        work('Find the amount on ₹10,000 for 2 years at 8% p.a. compounded half-yearly.', ['A = P(1 + i)<sup>n</sup>', f'A = 10000 × (1.08)<sup>2</sup> = {rs(a_wrong)}']),
        'Half-yearly compounding: change both the rate (8% ÷ 2 = 4% per half-year) and the time (2 years = 4 half-years).',
        f'i = 0.04, n = 4: A = 10000 × (1.04)<sup>4</sup> = <b>{rs(a_right)}</b>'))
    ci = 5000 * 1.1 ** 2
    C.append(trap('t13-ci', 'Compound interest',
        work('Find the compound interest on ₹5,000 for 2 years at 10% p.a.', [f'A = 5000 × (1.1)<sup>2</sup> = {rs(ci)}', f'CI = {rs(ci)}']),
        'That is the amount. The question asks for the interest: CI = A − P.',
        f'CI = {rs(ci)} − ₹5,000 = <b>{rs(ci - 5000)}</b>'))
    n2 = log10(2) / log10(1.08)
    C.append(trap('t13-least', 'Compound interest',
        work('In how many years (least whole number) will a sum double at 8% p.a. compounded annually?', ['(1.08)<sup>n</sup> = 2', f'n = log 2 / log 1.08 = {g(n2, 3)}', 'Least number of years = 9']),
        f'n = {g(n2, 3)} is a little more than 9, and (1.08)<sup>9</sup> = {g(1.08 ** 9, 4)} is still below 2. For "least years", round up.',
        f'After 9 years the sum is only {g(1.08 ** 9, 4)} times; after 10 years it is {g(1.08 ** 10, 4)} times.<br>Least number of years = <b>10</b>'))
    e_wrong, e_right = 1.12 ** 4 - 1, 1.03 ** 4 - 1
    C.append(trap('t13-eff', 'Effective rate',
        work('Find the effective rate for 12% p.a. compounded quarterly.', ['r<sub>eff</sub> = (1 + 0.12)<sup>4</sup> − 1', f'= {g(e_wrong)} = {g(e_wrong * 100, 2)}%']),
        'The rate in the bracket must be per quarter: 12% ÷ 4 = 3%. An effective rate is only a little above the nominal one.',
        f'r<sub>eff</sub> = (1 + {fr("0.12", "4")})<sup>4</sup> − 1 = (1.03)<sup>4</sup> − 1 = <b>{g(near(e_right * 100, 12.55), 2)}%</b>'))
    fv = 1000 * (1.05 ** 5 - 1) / 0.05
    C.append(trap('t13-due', 'Annuities and future value',
        work('₹1,000 is deposited at the <b>beginning</b> of every year for 5 years at 5% p.a. Find the amount after 5 years.', [f'FV = 1000 × {fr("(1.05)<sup>5</sup> − 1", "0.05")}', f'FV = {rs(fv)}']),
        'Deposits at the beginning of each period make an annuity due: multiply by (1 + i).',
        f'FV<sub>due</sub> = 1000 × {fr("(1.05)<sup>5</sup> − 1", "0.05")} × 1.05 = <b>{rs(near(fv * 1.05, 5801.91))}</b>'))
    C.append(trap('t13-earned', 'Annuities and future value',
        work('₹1,000 is deposited at the end of every year for 5 years at 5% p.a. How much interest is earned?', [f'FV = 1000 × {fr("(1.05)<sup>5</sup> − 1", "0.05")} = {rs(near(fv, 5525.63))}', f'Interest earned = {rs(fv)}']),
        'The FV includes the ₹5,000 deposited. Interest earned = FV − (R × n).',
        f'Interest = {rs(fv)} − 1000 × 5 = <b>{rs(fv - 5000)}</b>'))
    return C
