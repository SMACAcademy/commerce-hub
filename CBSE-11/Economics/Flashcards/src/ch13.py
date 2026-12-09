"""Ch 13 Market Equilibrium: revision cards. Every number (the rice market Qd = 1,200 − 10P, Qs = 200 + 15P and all its shifts,
excess demand/supply, the worked numericals N1–N6, the ceiling and floor examples, the free-entry example) is computed here by
solving the linear equations and tied to what the verified Notes (Economics/src/frag/ch13_detail.html) print with h.near(...);
facts and MCQ/A–R answers are tied with h.cite(...). Trap cards come from the Notes' Trap boxes."""

CH = 13
TITLE = 'Market Equilibrium'
UNIT = '7'
TOPICS = [
    ('Equilibrium price and quantity', '13-1-what-is-market-equilibrium'),
    ('Excess demand and excess supply', '13-2-excess-demand-excess-supply-and-how-they-ar'),
    ('Shift in demand', '13-3-effect-of-a-shift-in-demand-supply-unchange'),
    ('Shift in supply', '13-4-effect-of-a-shift-in-supply-demand-unchange'),
    ('Both curves shift', '13-5-simultaneous-shifts-in-demand-and-supply'),
    ('Worked numericals', '13-6-worked-numericals-linear-demand-and-supply'),
    ('Price ceiling', '13-7-applications-price-ceiling'),
    ('Price floor and MSP', '13-8-applications-price-floor-and-minimum-suppor'),
    ('Free entry and labour market (read once)', '13-9-free-entry-and-exit-and-the-labour-market-n'),
]

GAPS = {
    'c13-eq': 'q<sup>D</sup>(p*) = q<sup>S</sup>(p*)',
    'c13-formula': '(a − c) ÷ (b + d)',
    'c13-invisible': '<b>excess demand</b>',
    'c13-onecurve': '<b>opposite</b> directions',
    'c13-both': '<b>quantity</b> is certain',
    'c13-ceil-floor': '<b>Surplus</b>',
}

AR = ('(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true')


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def cards(h):
    card, ex, trap, work, near, g, fr, rs, num = h.card, h.ex, h.trap, h.work, h.near, h.g, h.fr, h.rs, h.num
    N = 'ch13_detail'
    cite = lambda *p: h.cite(N, *p)
    T = [t for t, _ in TOPICS]
    C = []

    def solve(a, b, c, d):
        """Qd = a − bP, Qs = c + dP → (P*, Q*)"""
        P = (a - c) / (b + d)
        assert abs((a - b * P) - (c + d * P)) < 1e-9
        return P, a - b * P

    def panel(n, label):
        f = h.fig(N, n)
        assert label in f, f'{N} figure {n} is not {label!r}'
        return f

    def grid(figs, cols=2):
        return (f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:6px;align-items:end">'
                + ''.join(f'<div>{x}</div>' for x in figs) + '</div>')

    # rice market
    a, b, c, d = 1200, 10, 200, 15
    Qd = lambda P, a=a: a - b * P
    Qs = lambda P, c=c: c + d * P
    P0, Q0 = solve(a, b, c, d)
    near(P0, 40); near(Q0, 800)

    # ---------------- Equilibrium ----------------
    cite('the plans of all consumers and all firms in the market match', 'so the market clears', 'Condition: q D (p*) = q S (p*)',
         'zero excess demand and zero excess supply', 'Market demand Qd = 1,200 − 10P and market supply Qs = 200 + 15P',
         '1,000 = 25P ⇒ P* = ₹40 per kg', 'Equilibrium price is the price at which', '(b) market demand = market supply')
    C.append(card('c13-eq', T[0],
        'What is <b>market equilibrium</b>? State its condition.',
        '<div class="lt"><b>Equilibrium</b>: the plans of all buyers and all sellers match, so the market <b>clears</b>; there is no tendency for the price to change.</div>'
        'q<sup>D</sup>(p*) = q<sup>S</sup>(p*) &nbsp;⇔&nbsp; zero excess demand and zero excess supply',
        ex('Rice: Qd = 1,200 − 10P, Qs = 200 + 15P (tonnes, ₹/kg). Find the equilibrium price and quantity.',
           ['Qd = Qs: 1,200 − 10P = 200 + 15P', f'1,000 = 25P ⇒ P* = ₹{g(P0)}',
            f'Q* = 1,200 − 10({g(P0)}) = {num(Q0, 0)}; check 200 + 15({g(P0)}) = {num(Qs(P0), 0)} ✓'],
           f'P* = ₹{g(P0)} per kg, Q* = {num(Q0, 0)} tonnes'),
        note='Diagram: D and S cross at E, with dotted lines from E to both axes.',
        fig=h.fig(N, 0, 'Fig 13.1')))

    Pm, Qm = solve(100, 2, 40, 4)
    near(Pm, 10); near(Qm, 80)
    cite('Qd = 100 − 2P and Qs = 40 + 4P. Equilibrium price is', '(a) 10 (b) 15 (c) 20 (d) 80. Ans (a) (60 = 6P)',
         '(1) Write Qd = Qs. (2) Solve for P*. (3) Put P* into either equation for Q* and check with the other')
    C.append(card('c13-formula', T[0],
        'Linear demand Qd = a − bP and supply Qs = c + dP: how do you find P* and Q*?',
        f'Qd = Qs ⇒ P* = (a − c) ÷ (b + d) &nbsp;·&nbsp; Q* = a − bP* (check with c + dP*)'
        '<div class="lt" style="margin-top:6px">Method: (1) write Qd = Qs (2) solve for P* (3) put P* into one equation for Q*, check in the other.</div>',
        ex('Qd = 100 − 2P and Qs = 40 + 4P. Equilibrium price is (a) 10 (b) 15 (c) 20 (d) 80.',
           ['100 − 2P = 40 + 4P ⇒ 60 = 6P', f'P* = {g(Pm)}; Q* = 100 − 20 = {g(Qm)} (check 40 + 40 ✓)'],
           f'(a) {g(Pm)}')))

    # ---------------- Excess demand and supply ----------------
    ed30, es50 = Qd(30) - Qs(30), Qs(50) - Qd(50)
    near(ed30, 250); near(es50, 250)
    cite('ED(P) = Qd − Qs > 0', 'ED(P) = (1,200 − 10P) − (200 + 15P) = 1,000 − 25P', 'ES(P) = Qs − Qd > 0', 'ES(P) = 25P − 1,000',
         'At ₹30 excess demand = 900 − 650 = 250', 'at ₹50 excess supply = 950 − 700 = 250')
    C.append(card('c13-ed', T[1],
        'Define <b>excess demand</b> and <b>excess supply</b>. Where does each occur?',
        ul('<b>Excess demand</b> = Qd − Qs &gt; 0, at any price <b>below</b> p*', '<b>Excess supply</b> = Qs − Qd &gt; 0, at any price <b>above</b> p*',
           'Both are <b>quantities</b> (a horizontal gap), not prices'),
        ex('Rice: find the excess demand or supply at ₹30 and at ₹50.',
           [f'₹30: Qd = {num(Qd(30), 0)}, Qs = {num(Qs(30), 0)} → excess demand {g(ed30)} tonnes',
            f'₹50: Qd = {num(Qd(50), 0)}, Qs = {num(Qs(50), 0)} → excess supply {g(es50)} tonnes',
            'In general ED(P) = 1,000 − 25P; ES(P) = 25P − 1,000'],
           f'₹30: excess demand {g(ed30)} t · ₹50: excess supply {g(es50)} t'),
        fig=h.fig(N, 1, 'Fig 13.2')))

    cite('Some buyers cannot get all the rice they want and offer a higher price', 'Some sellers cannot sell all they want and cut the price',
         'invisible hand', 'A: At a price above equilibrium the price tends to fall. R: There is excess supply above the equilibrium price. Ans (a)')
    C.append(card('c13-invisible', T[1],
        'How does the market remove excess demand and excess supply (the <b>invisible hand</b>)?',
        ul('P &lt; p* → <b>excess demand</b> → buyers bid the price up → Qd falls, Qs rises → back to E',
           'P &gt; p* → <b>excess supply</b> → sellers cut the price → Qd rises, Qs falls → back to E',
           'Adam Smith called this automatic adjustment the <b>invisible hand</b>'),
        ex('A: At a price above equilibrium the price tends to fall. R: There is excess supply above the equilibrium price. ' + AR,
           ['Above p*, sellers cannot sell all they want', 'So they cut the price: R explains A'],
           '(a)')))

    P36 = (1000 - 100) / 25
    near(P36, 36); near(Qd(36), 840); near(Qs(36), 740)
    es56 = Qs(56) - Qd(56)
    near(es56, 400)
    cite('ED = 1,000 − 25P = 100 ⇒ 25P = 900 ⇒ P = ₹36', 'ES = 25(56) − 1,000 = 400')
    C.append(card('c13-ed-price', T[1],
        'Given a size of excess demand (or supply), how do you find the price?',
        'Set ED(P) = Qd − Qs (or ES(P) = Qs − Qd) equal to the given quantity and solve for P.',
        ex('Rice market: at what price is excess demand exactly 100 tonnes?',
           ['ED = 1,000 − 25P = 100', f'25P = 900 ⇒ P = ₹{g(P36)}', f'Check: Qd = {g(Qd(36))}, Qs = {g(Qs(36))}, gap 100 ✓'],
           f'₹{g(P36)}'),
        note=f'Excess supply at ₹56: Qs {num(Qs(56), 0)} − Qd {g(Qd(56))} = {g(es56)} tonnes.'))

    # ---------------- Demand shift ----------------
    P1, Q1 = solve(a + 250, b, c, d)
    near(P1, 50); near(Q1, 950); near(Qd(P0, a + 250) - Qs(P0), 250)
    P2, Q2 = solve(a - 250, b, c, d)
    near(P2, 30); near(Q2, 650)
    cite('consumers\' incomes rise and demand increases by 250 tonnes at every price', '1,250 = 25P ⇒ P = ₹50', 'Q = 1,450 − 500 = 950 tonnes',
         'excess demand = 250 tonnes', 'price and quantity move in the same direction as demand',
         'If demand increases with supply unchanged', '(a) P ↑ Q ↑')
    C.append(card('c13-dshift', T[2],
        'Explain the effect of an <b>increase</b> and a <b>decrease in demand</b> (supply unchanged).',
        ul('<b>D ↑</b>: excess demand at the old price → price rises → <b>P ↑, Q ↑</b>',
           '<b>D ↓</b>: excess supply at the old price → price falls → <b>P ↓, Q ↓</b>',
           'Rule: P and Q move in the <b>same direction</b> as demand',
           'Shifters: income, related prices, tastes, number of buyers, expectations'),
        ex('Rice: incomes rise and demand increases by 250 tonnes at every price. Find the new equilibrium and the excess demand at the old price.',
           ['New Qd = 1,450 − 10P; 1,450 − 10P = 200 + 15P', f'1,250 = 25P ⇒ P = ₹{g(P1)}, Q = {g(Q1)}',
            f'At ₹40: Qd = {num(Qd(40, a + 250), 0)}, Qs = {g(Qs(40))} → excess demand {g(Qd(40, a + 250) - Qs(40))}'],
           f'E<sub>1</sub> ({g(Q1)}, ₹{g(P1)}): P ↑ by ₹{g(P1 - P0)}, Q ↑ by {g(Q1 - Q0)}'),
        note=f'Decrease of 250 instead: Qd = 950 − 10P → ({g(Q2)}, ₹{g(P2)}).',
        fig=grid([panel(2, '(a) Increase in demand'), panel(3, '(b) Decrease in demand')])))

    cite('A rise in the price of tea (a substitute) will, in the coffee market', '(b) raise P and Q',
         'A: A rise in income always raises the equilibrium price of a good. R: For an inferior good demand falls when income rises. Ans (d)')
    C.append(card('c13-dshift-cause', T[2],
        'Case drill: how do you trace a <b>demand shifter</b> to price and quantity?',
        ul('Name the factor and the <b>direction</b> of the demand shift (normal/inferior, substitute/complement)',
           'Supply is <b>unchanged</b> (costs did not change)', 'Excess demand or supply at the old price → new P and Q'),
        ex('A rise in the price of tea (a substitute) will, in the coffee market, (a) lower P and Q (b) raise P and Q (c) raise P, lower Q (d) have no effect.',
           ['Dearer tea → more coffee demanded at every price: D shifts right', 'Only demand shifts → P and Q both rise'],
           '(b) raise P and Q'),
        trap='A rise in income raises demand only for a normal good; for an inferior good D shifts left and P falls.'))

    # ---------------- Supply shift ----------------
    P3, Q3 = solve(a, b, c + 250, d)
    near(P3, 30); near(Q3, 900)
    P4, Q4 = solve(a, b, c - 150, d)
    near(P4, 46); near(Q4, 740); near(Qd(P0) - Qs(P0, c - 150), 150)
    cite('the cost of fertiliser rises and supply falls by 150 tonnes at every price', '1,150 = 25P ⇒ P = ₹46', 'Q = 1,200 − 460 = 740 tonnes',
         'excess demand of 150', 'quantity follows supply, price goes the other way', 'A fall in input prices will', '(b) lower equilibrium price and raise quantity')
    C.append(card('c13-sshift', T[3],
        'Explain the effect of an <b>increase</b> and a <b>decrease in supply</b> (demand unchanged).',
        ul('<b>S ↑</b>: excess supply at the old price → price falls → <b>P ↓, Q ↑</b>',
           '<b>S ↓</b>: excess demand at the old price → price rises → <b>P ↑, Q ↓</b>',
           'Rule: quantity follows supply; price goes the <b>other way</b>',
           'Shifters: input prices, technology, number of firms, taxes/subsidies, weather'),
        ex('Rice: fertiliser costs rise and supply falls by 150 tonnes at every price. Find the new equilibrium.',
           ['New Qs = 50 + 15P; 1,200 − 10P = 50 + 15P', f'1,150 = 25P ⇒ P = ₹{g(P4)}', f'Q = 1,200 − 460 = {g(Q4)} (check 50 + 690 ✓)'],
           f'({g(Q4)}, ₹{g(P4)}): P ↑ ₹{g(P4 - P0)}, Q ↓ {g(Q0 - Q4)}'),
        note=f'Increase of 250 instead: Qs = 450 + 15P → ({g(Q3)}, ₹{g(P3)}).',
        fig=grid([panel(5, '(a) Increase in supply'), panel(6, '(b) Decrease in supply')])))

    cite('Many new tea shops open near a new IT park', 'More sellers → supply shifts right', 'quantity sold rises',
         'Demand drags both together; supply pushes price apart',
         'A: An increase in supply with demand unchanged raises equilibrium price. R: Excess supply arises at the old price. Ans (d)')
    C.append(card('c13-onecurve', T[3],
        'One curve shifts: the four results in one table.',
        '<table class="cmp"><tr><th>Shift</th><th>At old price</th><th>P</th><th>Q</th></tr>'
        f'<tr><td>D ↑</td><td>Excess demand</td><td>↑</td><td>↑</td></tr>'
        f'<tr><td>D ↓</td><td>Excess supply</td><td>↓</td><td>↓</td></tr>'
        f'<tr><td>S ↑</td><td>Excess supply</td><td>↓</td><td>↑</td></tr>'
        f'<tr><td>S ↓</td><td>Excess demand</td><td>↑</td><td>↓</td></tr></table>'
        '<div class="lt" style="margin-top:6px">Demand shifts move P and Q the same way; supply shifts move them in <b>opposite</b> directions.</div>' +
        mn('"Demand drags both together; supply pushes price apart"'),
        ex('A: An increase in supply with demand unchanged raises equilibrium price. R: Excess supply arises at the old price. ' + AR,
           ['R is true: more is offered at the old price', 'So the price falls, not rises: A is false'],
           '(d)'),
        note='Case: many new tea shops open near an IT park, office workers unchanged → supply ↑ → price of tea falls, cups sold rise.'))

    # ---------------- Both shift ----------------
    sA = solve(a + 250, b, c + 100, d); sB = solve(a + 250, b, c + 250, d); sC = solve(a + 100, b, c + 250, d)
    near(sA[0], 46); near(sA[1], 990); near(sB[0], 40); near(sB[1], 1050); near(sC[0], 34); near(sC[1], 960)
    cite('Same direction (both increase or both decrease): quantity is certain', 'price is certain (moves with demand)',
         'D +250, S +100 → (990, ₹46): P ↑', 'D +250, S +250 → (1,050, ₹40): P same', 'D +100, S +250 → (960, ₹34): P ↓',
         'If demand and supply both increase by the same amount, equilibrium price', '(c) remains unchanged')
    C.append(card('c13-both', T[4],
        'Both demand and supply shift: which effect is certain?',
        ul('<b>Same direction</b> (both ↑ or both ↓): <b>quantity</b> is certain (moves with them); price depends on which shift is larger (unchanged if equal)',
           '<b>Opposite directions</b>: <b>price</b> is certain (moves with demand); quantity depends on the sizes'),
        ex('Rice: demand rises by 250 at every price. Find the new equilibrium if supply rises by (i) 100 (ii) 250 (iii) demand rises only 100 and supply 250.',
           [f'(i) 1,450 − 10P = 300 + 15P ⇒ P = ₹{g(sA[0])}, Q = {g(sA[1])} (D &gt; S → P ↑)',
            f'(ii) 1,450 − 10P = 450 + 15P ⇒ P = ₹{g(sB[0])}, Q = {num(sB[1], 0)} (equal → P same)',
            f'(iii) 1,300 − 10P = 450 + 15P ⇒ P = ₹{g(sC[0])}, Q = {g(sC[1])} (D &lt; S → P ↓)'],
           'Quantity rises in all three; price rises, stays, falls'),
        fig=grid([panel(13, 'more than S'), panel(14, 'D ↑ = S ↑'), panel(15, 'less than S')], 3)))

    s3 = solve(a + 100, b, c - 150, d); s4 = solve(a - 100, b, c + 150, d)
    near(s3[0], 50); near(s3[1], 800); near(s4[0], 30); near(s4[1], 800)
    cite('Supply shifted left (crop damage); demand shifted right (wedding season)', 'Price certainly rises',
         'quantity may rise, fall or stay the same', 'If demand decreases and supply increases, equilibrium price will', '(b) fall')
    C.append(card('c13-both-opp', T[4],
        'All four simultaneous-shift cases: the effect on P and Q.',
        '<table class="cmp"><tr><th>D</th><th>S</th><th>P</th><th>Q</th></tr>'
        '<tr><td>↑</td><td>↑</td><td>?</td><td>↑</td></tr>'
        '<tr><td>↓</td><td>↓</td><td>?</td><td>↓</td></tr>'
        '<tr><td>↑</td><td>↓</td><td>↑</td><td>?</td></tr>'
        '<tr><td>↓</td><td>↑</td><td>↓</td><td>?</td></tr></table>'
        '<div class="lt" style="margin-top:6px">? = rises, falls or stays the same, depending on the sizes of the shifts.</div>',
        ex('Unseasonal rain damages the onion crop just as the wedding season raises demand. (i) Which curves shift? (ii) Is the price rise certain? The quantity?',
           ['(i) supply left (crop damage), demand right (weddings)', '(ii) both push the price up → price certainly rises',
            'Quantity: D pushes it up, S pushes it down → uncertain'],
           'Price certainly rises; quantity may rise, fall or stay the same'),
        note=f'Notes\' figures: D +100, S −150 → (800, ₹{g(s3[0])}); D −100, S +150 → (800, ₹{g(s4[0])}): here quantity stays the same.',
        fig=grid([panel(8, '(i) D ↑, S ↑'), panel(9, '(ii) D ↓, S ↓'), panel(10, '(iii) D ↑, S ↓'), panel(11, '(iv) D ↓, S ↑')])))

    # ---------------- Numericals ----------------
    n1 = solve(500, 4, 50, 5)
    near(n1[0], 50); near(n1[1], 300)
    n5 = solve(300, 2, -50, 3); n5b = solve(400, 2, -50, 3)
    near(n5[0], 70); near(n5[1], 160); near(50 / 3, 16.67); near(n5b[0], 90); near(n5b[1], 220)
    cite('Qd = 300 − 2P, Qs = 3P − 50', '350 = 5P ⇒ P = 70, Q = 160', 'Qs = 0 when 3P = 50, P = 16.67', '450 = 5P ⇒ P = 90, Q = 220',
         'an increase of k at every price adds k to the constant')
    C.append(card('c13-numerical', T[5],
        'Numericals: how do you handle a <b>shift</b> and a supply curve that starts above zero price?',
        ul('An <b>increase of k</b> at every price → <b>add k</b> to the constant (a decrease → subtract)', 'Re-solve Qd = Qs with the new equation',
           'Qs = −c + dP: nothing is supplied below P = c/d (firms cannot cover costs)'),
        ex('Qd = 300 − 2P, Qs = 3P − 50. (i) Equilibrium? (ii) Below what price is nothing supplied? (iii) Demand becomes 400 − 2P: new equilibrium?',
           [f'(i) 300 − 2P = 3P − 50 ⇒ 350 = 5P ⇒ P = {g(n5[0])}, Q = {g(n5[1])}', f'(ii) Qs = 0 when 3P = 50 → P = {g(50 / 3, 2)}',
            f'(iii) 400 − 2P = 3P − 50 ⇒ 450 = 5P ⇒ P = {g(n5b[0])}, Q = {g(n5b[1])}'],
           f'(i) ₹{g(n5[0])}, {g(n5[1])} · (ii) ₹{g(50 / 3, 2)} · (iii) ₹{g(n5b[0])}, {g(n5b[1])}')))

    m2 = solve(130, 2, 40, 4)
    near(m2[0], 15); near(m2[1], 100)
    cite('Qd = 100 − 2P, Qs = 40 + 4P. Find P*, Q*; then demand rises by 30 at every price', 'P* = 10, Q* = 80 → new P = 15, Q = 100',
         'Qd = 500 − 4P and Qs = 50 + 5P', '450 = 9P ⇒ P* = 50', 'Q* = 500 − 200 = 300')
    C.append(card('c13-numerical2', T[5],
        'Practice: equilibrium, then a demand shift of 30 at every price.',
        'Old: Qd = Qs → P*, Q* &nbsp;·&nbsp; New: (a + 30) − bP = c + dP → new P, Q',
        ex('Qd = 100 − 2P, Qs = 40 + 4P. Find P*, Q*; then demand rises by 30 at every price.',
           [f'100 − 2P = 40 + 4P ⇒ P* = {g(Pm)}, Q* = {g(Qm)}', f'New Qd = 130 − 2P: 130 − 2P = 40 + 4P ⇒ 90 = 6P ⇒ P = {g(m2[0])}',
            f'Q = 130 − 30 = {g(m2[1])}'],
           f'P* = {g(Pm)}, Q* = {g(Qm)} → new P = {g(m2[0])}, Q = {g(m2[1])}'),
        note=f'N1: Qd = 500 − 4P, Qs = 50 + 5P → 450 = 9P → P* = {g(n1[0])}, Q* = {g(n1[1])}.'))

    # ---------------- Price ceiling ----------------
    cp = 32
    sh = Qd(cp) - Qs(cp); bm = (a - Qs(cp)) / b
    near(Qd(cp), 880); near(Qs(cp), 680); near(sh, 200); near(bm, 52)
    cite('A government-imposed upper limit (maximum price)', 'It is fixed below the equilibrium price', 'A ceiling above equilibrium would have no effect',
         'Qd = 1,200 − 320 = 880', 'Qs = 200 + 480 = 680', 'shortage (excess demand) = 200 tonnes', '1,200 − 10P = 680 ⇒ P = ₹52',
         'Rationing', 'Long queues', 'Black market', 'A price ceiling is fixed', '(b) below equilibrium price')
    C.append(card('c13-ceiling', T[6],
        'What is a <b>price ceiling</b>? What are its consequences?',
        '<div class="lt"><b>Price ceiling</b> = a government-set <b>maximum</b> price, fixed <b>below</b> p* so that essential goods stay affordable (a ceiling above p* has no effect).</div>' +
        ul('<b>Shortage</b> (excess demand)', '<b>Rationing</b>: ration cards, fair price shops', '<b>Queues</b>',
           '<b>Black market</b>: buyers pay above the ceiling illegally', 'Lower quality and supply over time'),
        ex('Rice market, ceiling ₹32 a kg. Find the shortage and the price black-marketeers could charge.',
           [f'Qd = 1,200 − 320 = {g(Qd(cp))}; Qs = 200 + 480 = {g(Qs(cp))}', f'Shortage = {g(sh)} tonnes',
            f'Only {g(Qs(cp))} t available: 1,200 − 10P = {g(Qs(cp))} ⇒ P = ₹{g(bm)}'],
           f'Shortage {g(sh)} t; black-market price up to ₹{g(bm)} (above the free price ₹{g(P0)})'),
        fig=h.fig(N, 17, 'Fig 13.7')))

    su = solve(900, 10, 60, 10); s30 = 900 - 10 * 30 - (60 + 10 * 30); bm2 = (900 - (60 + 300)) / 10
    near(su[0], 42); near(su[1], 480); near(s30, 240); near(bm2, 54)
    cite('fixes the maximum price of sugar at ₹30 per kg when the market price is ₹42', 'Qd = 900 − 10P and Qs = 60 + 10P',
         'shortage = 240 tonnes', 'buyers would pay up to ₹54 for 360 tonnes')
    C.append(card('c13-ceiling-case', T[6],
        'Case drill: verify the market price, then find the <b>shortage</b> and the black-market price under a ceiling.',
        ul('Solve Qd = Qs for the market price', 'At the ceiling: shortage = Qd − Qs', 'Black-market price: the price at which buyers want only the Qs available'),
        ex('A State fixes the maximum price of sugar at ₹30/kg; Qd = 900 − 10P, Qs = 60 + 10P. (i) Verify the market price ₹42. (ii) Shortage? (iii) Consequences?',
           [f'(i) 840 = 20P ⇒ P = ₹{g(su[0])}, Q = {g(su[1])} ✓', f'(ii) at ₹30: Qd = 600, Qs = 360 → shortage {g(s30)} t',
            f'(iii) rationing, queues; black market up to ₹{g(bm2)} (900 − 10P = 360)'],
           f'₹{g(su[0])} ✓ · shortage {g(s30)} t · black-market price up to ₹{g(bm2)}')))

    cite('National Food Security Act, 2013', '35 kg per month per Antyodaya household', '5 kg per person per month for priority households',
         'about 81 crore beneficiaries under PM Garib Kalyan Anna Yojana', 'National Pharmaceutical Pricing Authority (NPPA)', 'Rent control laws',
         'Fair price shops are associated with', '(b) price ceiling')
    C.append(card('c13-ceiling-india', T[6],
        'Give Indian examples of a <b>price ceiling</b>.',
        ul('<b>PDS</b>: rice and wheat through fair price shops under the NFSA, 2013 (35 kg/month per Antyodaya household; 5 kg/person for priority households)',
           '<b>PMGKAY</b>: grain free for about 81 crore people (controlled price zero, quantity rationed)',
           '<b>NPPA</b> ceiling prices for essential medicines', '<b>Rent control</b> on old tenancies'),
        ex('Fair price shops are associated with (a) price floor (b) price ceiling (c) free entry (d) excess supply.',
           ['A ceiling below p* creates a shortage', 'The shortage is rationed through fair price shops'],
           '(b) price ceiling')))

    # ---------------- Price floor ----------------
    wp, wq = solve(6000, 1.5, 1200, 0.5)
    near(wp, 2400); near(wq, 2400)
    msp = 2600
    wd, ws = 6000 - 1.5 * msp, 1200 + 0.5 * msp
    surplus = ws - wd; cost = surplus * 1000 * msp
    near(wd, 2100); near(ws, 2500); near(surplus, 400); near(cost / 1e7, 104)
    cite('A government-imposed lower limit (minimum price)', 'It is fixed above the equilibrium price to protect producers',
         'Qd = 6,000 − 1.5P, Qs = 1,200 + 0.5P', 'surplus = 400 thousand quintals', 'Government purchase = 4,00,000 × ₹2,600 = ₹104 crore',
         'The government must buy the surplus', 'Costs of storage (buffer stocks)', 'A price floor results in', '(c) surplus')
    C.append(card('c13-floor', T[7],
        'What is a <b>price floor</b>? What are its consequences?',
        '<div class="lt"><b>Price floor</b> = a government-set <b>minimum</b> price, fixed <b>above</b> p* to protect producers or workers (MSP, minimum wage).</div>' +
        ul('<b>Surplus</b> (excess supply)', 'Government must <b>buy the surplus</b> (procurement), or the price would fall',
           '<b>Buffer stock</b>, storage cost, wastage, budget burden', 'Too much of the supported crops; <b>minimum wage</b> → unemployment'),
        ex('Wheat: Qd = 6,000 − 1.5P, Qs = 1,200 + 0.5P (thousand quintals, ₹/quintal). Find equilibrium, the surplus at an MSP of ₹2,600 and the cost of buying it.',
           [f'4,800 = 2P ⇒ P* = ₹{num(wp, 0)}, Q* = {num(wq, 0)}', f'At ₹2,600: Qd = {num(wd, 0)}, Qs = {num(ws, 0)} → surplus {g(surplus)} thousand quintals',
            f'Cost = 4,00,000 × ₹2,600 = {rs(cost, 0)} = ₹{g(cost / 1e7)} crore'],
           f'Surplus {g(surplus)} thousand quintals; ₹{g(cost / 1e7)} crore'),
        fig=h.fig(N, 18, 'Fig 13.8')))

    cite('minimum support prices for 22 mandated crops', 'Commission for Agricultural Costs and Prices (CACP)', 'the MSP of wheat is ₹2,585 per quintal for the 2026-27 rabi marketing season',
         'common paddy ₹2,441 per quintal for the 2026-27 kharif marketing season', 'The Food Corporation of India', 'Code on Wages, 2019',
         'A: Under MSP the government has to buy the surplus. R: A price floor is fixed below the equilibrium price. Ans (c)')
    C.append(card('c13-msp', T[7],
        'How does <b>MSP</b> work in India? Why must the government buy the surplus?',
        ul('MSP for <b>22</b> crops, announced on the advice of the <b>CACP</b>', 'Wheat <b>₹2,585</b>/quintal (RMS 2026-27); common paddy <b>₹2,441</b>/quintal (KMS 2026-27)',
           '<b>FCI</b> and State agencies procure; stocks feed the PDS and the buffer stock',
           'Without purchase, excess supply would pull the price below the floor', 'Minimum wages: a floor in the labour market (Code on Wages, 2019)'),
        ex('A: Under MSP the government has to buy the surplus. R: A price floor is fixed below the equilibrium price. ' + AR,
           ['A is true: otherwise the surplus would push the price down', 'R is false: a floor is fixed ABOVE equilibrium'],
           '(c)')))

    n1c = 500 - 4 * 40 - (50 + 5 * 40); n1f = 50 + 5 * 60 - (500 - 4 * 60)
    near(n1c, 90); near(n1f, 90)
    cite('Ceiling is LOW (below p*) → Shortage · Floor is HIGH (above p*) → Surplus', 'Qd = 340, Qs = 250 → shortage 90', 'Qd = 260, Qs = 350 → surplus 90',
         'MSP is an example of', '(b) price floor')
    C.append(card('c13-ceil-floor', T[7],
        'Compare a <b>price ceiling</b> and a <b>price floor</b>.',
        '<table class="cmp"><tr><th>Basis</th><th>Ceiling</th><th>Floor</th></tr>'
        '<tr><td>Limit</td><td>Maximum price</td><td>Minimum price</td></tr>'
        '<tr><td>Fixed</td><td>Below p*</td><td>Above p*</td></tr>'
        '<tr><td>Protects</td><td>Consumers</td><td>Producers, workers</td></tr>'
        '<tr><td>Result</td><td>Shortage</td><td><b>Surplus</b></td></tr>'
        '<tr><td>Follow-up</td><td>Rationing, black market</td><td>Procurement, buffer stock</td></tr>'
        '<tr><td>Example</td><td>PDS, NPPA</td><td>MSP, minimum wage</td></tr></table>' +
        mn('"Ceiling is LOW → Shortage · Floor is HIGH → Surplus"'),
        ex('Qd = 500 − 4P, Qs = 50 + 5P (P* = 50). Find the shortage at a ceiling of ₹40 and the surplus at a floor of ₹60.',
           [f'₹40: Qd = {500 - 160}, Qs = {50 + 200} → shortage {g(n1c)}', f'₹60: Qd = {500 - 240}, Qs = {50 + 300} → surplus {g(n1f)}'],
           f'Shortage {g(n1c)} · surplus {g(n1f)}')))

    # ---------------- Free entry, labour (read once) ----------------
    Pf = 30; Qf = 1200 - 10 * Pf; qf = 15 + Pf; nf = Qf / qf
    Qf2 = 1560 - 10 * Pf; nf2 = Qf2 / qf
    near(Qf, 900); near(qf, 45); near(nf, 20); near(Qf2, 1260); near(nf2, 28)
    cite('Not in 2026-27 syllabus', 'the price settles at p = minimum AC', 'n = Q ÷ q f', 'P = ₹30, Q = 900, q f = 45, n = 20 firms',
         'Q = 1,260 and n = 28', 'w = MRP L = MR × MP L', 'the market supply of labour slopes upward')
    C.append(card('c13-freeentry', T[8],
        'Free entry and exit, and the labour market (read once: not in the 2026-27 syllabus).',
        ul('<b>Free entry/exit</b>: super-normal profit → firms enter, losses → firms leave → p = <b>min AC</b>, normal profit; n = Q ÷ q<sub>f</sub>',
           'A demand shift then changes only <b>Q and n</b>, not the price',
           '<b>Labour market</b>: firms hire until w = MRP<sub>L</sub> = VMP<sub>L</sub>; labour demand slopes down, market labour supply slopes up'),
        ex('Qd = 1,200 − 10P; each firm supplies q<sub>f</sub> = 15 + P for P ≥ 30 (min AC ₹30). Find P, Q and the number of firms. Then demand becomes 1,560 − 10P.',
           [f'P = min AC = ₹{Pf}; Q = 1,200 − 300 = {Qf}; q<sub>f</sub> = {qf}', f'n = {Qf} ÷ {qf} = {g(nf)} firms',
            f'New demand: P stays ₹{Pf}, Q = {num(Qf2, 0)}, n = {g(nf2)}'],
           f'₹{Pf}, {Qf}, {g(nf)} firms → ₹{Pf}, {num(Qf2, 0)}, {g(nf2)} firms'),
        fig=h.fig(N, 19, 'Fig 13.9')))

    # ---------------- traps ----------------
    cite('Excess demand is a horizontal gap (a quantity, in tonnes), not a price', 'excess demand makes the price rise — students often reverse it')
    C.append(trap('t13-ed', T[1],
        work('Rice market at ₹30 (Qd 900, Qs 650). What happens?',
             ['Demand is more than supply', 'Excess demand of ₹10 below equilibrium', 'Buyers are fewer, so the price falls']),
        'Excess demand is a quantity, not a price, and it pushes the price UP.',
        f'Excess demand = 900 − 650 = <b>{g(ed30)} tonnes</b>; buyers bid the price <b>up</b> to ₹{g(P0)}.'))

    cite('A ceiling above equilibrium would have no effect')
    C.append(trap('t13-ceiling', T[6],
        work('Rice market (p* = ₹40). The government fixes a maximum price of ₹45. Find the shortage.',
             [f'At ₹45: Qd = {g(Qd(45))}, Qs = {g(Qs(45))}', f'Shortage = {g(Qd(45))} − {g(Qs(45))} = {g(Qd(45) - Qs(45))}']),
        'A ceiling above the equilibrium price does not bind: the market simply stays at p*.',
        f'No effect: price stays ₹{g(P0)} and quantity {num(Q0, 0)}. A ceiling works only <b>below</b> p*.'))

    cite('With equal shifts in the same direction, price is unchanged whatever the slopes')
    C.append(trap('t13-equal', T[4],
        work('Rice: demand and supply both rise by 250 tonnes at every price. Effect on price?',
             ['Demand rises → price rises', 'Supply rises → price falls', 'Demand effect comes first, so the price rises']),
        'Equal shifts in the same direction leave the price unchanged; only quantity rises.',
        f'1,450 − 10P = 450 + 15P ⇒ P = <b>₹{g(sB[0])}</b> (same), Q = {num(sB[1], 0)} (up).'))

    cite('A: When demand and supply both decrease, equilibrium quantity definitely falls. R: The effect on price depends on the relative size of the shifts. Ans (b)')
    C.append(trap('t13-opp', T[4],
        work('Demand rises and supply falls. Which is certain?',
             ['Demand rises → quantity rises', 'So quantity certainly rises', 'Price may go either way']),
        'In opposite shifts the PRICE is certain (it follows demand); quantity depends on the sizes.',
        f'Price certainly <b>rises</b>. Quantity may rise, fall or stay (D +100, S −150 → Q stays {g(s3[1])}, P ₹{g(s3[0])}).'))

    cite('a ceiling is a maximum but sits below equilibrium; a floor is a minimum but sits above it')
    C.append(trap('t13-floor', T[7],
        work('Wheat (p* = ₹2,400). Where must an MSP be fixed to protect farmers, and what does it cause?',
             ['MSP is a minimum price', 'A minimum lies below the market price', 'Fix it at ₹2,200: shortage']),
        'A floor is a minimum but sits ABOVE equilibrium; below p* it has no effect.',
        f'Above ₹2,400, e.g. ₹2,600 → <b>surplus</b> {g(surplus)} thousand quintals, bought by the government.'))

    return C
