"""Ch 7 Index Numbers: revision cards. Every index, inflation rate, purchasing power and real wage on a card is COMPUTED here
from the data of the verified Notes (Economics/src/frag/ch07_detail.html) and tied to the figure they print with h.near(...);
facts (base years, compilers, weights), MCQ and Assertion–Reason answers are tied to the Notes with h.cite(...).
Trap cards come from the Notes' 🪤 boxes and the cheat sheet's "Traps & book slips"."""
from decimal import Decimal, ROUND_HALF_UP

CH = 7
TITLE = 'Index Numbers'
UNIT = '3'
TOPICS = [
    ('Meaning of index numbers', '7-2-meaning-of-an-index-number'),
    ('Constructing an index', '7-3-constructing-an-index-number-issues-to-keep-'),
    ('Simple aggregative method', '7-4-simple-aggregative-method-in-the-2026-27-syl'),
    ('Price relatives and weighted indices', '7-5-simple-average-of-price-relatives'),
    ('Consumer Price Index', 'a-consumer-price-index-cpi-the-cost-of-living-in'),
    ('WPI, IIP and Sensex', 'b-wholesale-price-index-wpi'),
    ('Uses of index numbers', '7-8-uses-of-index-numbers'),
    ('Inflation and real wage', '7-9-inflation-and-index-numbers'),
]

GAPS = {
    'c07-agg': '<span class="fr"><span>ΣP<sub>1</sub></span><span>ΣP<sub>0</sub></span></span>',
    'c07-lasp': 'ΣP<sub>1</sub>q<sub>0</sub>',
    'c07-inflation': '<span>X<sub>t−1</sub></span>',
    'c07-pp': '<span class="fr"><span>100</span><span>CPI</span></span>',
    'c07-real': '<span class="fr"><span>Money wage</span><span>CPI</span></span>',
    'c07-meaning': '<b>100</b>',
    'c07-wpi': '<b>goods only</b>',
}

AR = '(a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def hu(x, d=2):
    return float(Decimal(repr(x)).quantize(Decimal(1).scaleb(-d), ROUND_HALF_UP))


def cards(h):
    card, ex, trap, work, fr, near, num = h.card, h.ex, h.trap, h.work, h.fr, h.near, h.num
    N = 'ch07_detail'
    cite = lambda *p: h.cite(N, *p)
    citeC = lambda *p: h.cite('ch07_cheat', *p)
    T = [t for t, _ in TOPICS]
    def n2(x, d=2):
        v = hu(x, d)
        return num(v, 0 if v == int(v) else d)
    w = lambda x: num(x, 0)
    P = lambda k: f'P<sub>{k}</sub>'
    C = []

    # Chennai family basket
    items = [('Rice (kg)', 50, 56), ('Toor dal (kg)', 150, 135), ('Milk (litre)', 50, 54), ('Sunflower oil (litre)', 120, 150), ('Onion (kg)', 30, 39)]
    s0, s1 = sum(a for _, a, _ in items), sum(b for _, _, b in items)
    near(s0, 400); near(s1, 434)
    agg = near(s1 / s0 * 100, 108.5)

    # ---------------- Meaning ----------------
    cite('A statistical device for measuring changes in the magnitude of a group of related variables',
         'Expressed as a percentage but written without the % sign', 'its index is always 100',
         'The index number of the base year is always (a) 0 (b) 1 (c) 100 (d) 1,000. Ans (c)')
    i250, i92 = 250 / 100, 92 - 100
    C.append(card('c07-meaning', T[0],
        'What is an <b>index number</b>? What is the base period?',
        '<div class="lt">A statistical device that measures the <b>average change</b> in a group of <b>related variables</b> between two periods (or places).</div>' +
        ul('<b>Base period</b>: the period compared with; its index is always <b>100</b>',
           'Written as a percentage <b>without</b> the % sign',
           'Measures <b>relative</b> change, so items in different units (₹/kg, ₹/litre) can be combined'),
        ex('What do an index of 250 and an index of 92 mean?',
           [f'250 ÷ 100 = {h.g(i250)} ⇒ {h.g(i250)} times the base level, a rise of {w(250 - 100)}%',
            f'92 − 100 = {w(i92)} ⇒ a fall of {w(-i92)}%'],
           f'250: 2½ times the base (+150%); 92: {w(-i92)}% below the base'),
        note='One figure sums up thousands of price changes, each by a different amount.'))

    cite('Price index', 'Quantity index', 'Value index', 'The IIP is a (a) price index (b) quantity index (c) value index (d) cost of living index. Ans (b)')
    C.append(card('c07-kinds', T[0],
        'Name the three <b>kinds</b> of index numbers with an example of each.',
        ul('<b>Price index</b>: change in prices of a list of goods — CPI, WPI (the most used)',
           '<b>Quantity index</b>: change in physical volume of production or employment — IIP, agricultural production index',
           '<b>Value index</b>: change in price × quantity — value of exports'),
        ex('The IIP is a (a) price index (b) quantity index (c) value index (d) cost of living index.',
           ['The IIP measures the volume of industrial output', 'Volume = quantity, not price'], '(b) quantity index')))

    # ---------------- Construction ----------------
    cite('Clear purpose', 'Selection of items', 'Choice of base year', 'Choice of formula', 'Reliable data',
         'A: A year of drought is a good base year. R: The base year should be a normal year. Ans (d)')
    citeC('P-I-B-F-D')
    C.append(card('c07-issues', T[1],
        'What <b>issues</b> must be kept in mind while constructing an index number?',
        ul('<b>Purpose</b>: clear — a volume index is wrong when a price index is needed',
           '<b>Items</b>: representative of the group (petrol hardly touches a farm labourer)',
           '<b>Base year</b>: a normal year (no war, flood, drought, boom), and not too far back',
           '<b>Formula</b> and weights: depend on the question (Laspeyres vs Paasche differ only in weights)',
           '<b>Data</b>: reliable source') + mn('"P-I-B-F-D": Purpose · Items · Base · Formula · Data'),
        ex('A: A year of drought is a good base year. R: The base year should be a normal year. ' + AR,
           ['A drought year is abnormal, so A is false', 'R is true'], '(d)')))

    cite('A: Base years of index numbers are revised from time to time. R: Many items in an old consumption basket disappear and new items appear. Ans (a)',
         'comparing 2005 with 1993 is more meaningful than with 1960')
    C.append(card('c07-base', T[1],
        'What are the desirable qualities of a <b>base year</b>? Why are base years revised?',
        ul('<b>Normal</b> year: no war, flood, drought or boom', '<b>Recent</b>: not too far in the past (2005 vs 1993, not 1960)',
           '<b>Reliable data</b> available for it', 'Revised because old items <b>disappear</b> and new ones appear'),
        ex('A: Base years of index numbers are revised from time to time. R: Many items in an old consumption basket disappear and new items appear. ' + AR,
           ['A is true (CPI moved 2012 → 2024)', 'R gives the reason (kerosene lamps out, CCTV cameras in)'], '(a)')))

    # ---------------- Simple aggregative ----------------
    cite('Simple aggregative price index', 'divide the current total by the base total and multiply by 100')
    C.append(card('c07-agg', T[2],
        '<b>Simple aggregative</b> price index = ? Give the steps.',
        f'P<sub>01</sub> = {fr("ΣP<sub>1</sub>", "ΣP<sub>0</sub>")} × 100 &nbsp;(P<sub>0</sub> base price, P<sub>1</sub> current price)' +
        '<ol class="ls"><li>List base and current prices</li><li>Add each column</li><li>Current total ÷ base total × 100</li><li>Subtract 100 to state the % change</li></ol>',
        ex('Chennai family, 2024 → 2026: ' + ', '.join(f'{n.split(" (")[0].lower()} ₹{a} → ₹{b}' for n, a, b in items) + '. Construct the price index for 2026.',
           [f'ΣP<sub>0</sub> = {w(s0)}, ΣP<sub>1</sub> = {w(s1)}',
            f'P<sub>01</sub> = {fr(w(s1), w(s0))} × 100 = {n2(agg)}'],
           f'{n2(agg)}: prices of the five items rose {n2(agg - 100)}% (though dal became cheaper)'),
        note='Write the index without a % sign; then interpret it.'))

    bx = (110 / 100 * 200) - (24 + 63 + 90)
    near(bx, 43); sp1 = near(480 * 125 / 100, 600); mcq = near(300 / 250 * 100, 120)
    cite('The simple aggregative index is (a) 83.3 (b) 120 (c) 50 (d) 150. Ans (b)')
    C.append(card('c07-missing', T[2],
        'The index is known but <b>one price is missing</b>. How do you find it?',
        ul(f'ΣP<sub>1</sub> = {fr("Index × ΣP<sub>0</sub>", "100")}', 'Missing price = ΣP<sub>1</sub> − (sum of the known current prices)'),
        ex('Base prices ₹20, 40, 60, 80; current prices ₹24, x, 63, 90. The simple aggregative index is 110. Find x.',
           [f'ΣP<sub>0</sub> = 200 ⇒ ΣP<sub>1</sub> = 110 × 200/100 = {w(110 * 2)}',
            f'24 + x + 63 + 90 = 220 ⇒ 177 + x = 220'],
           f'x = ₹{w(bx)}'),
        note=f'Also: ΣP<sub>0</sub> = 480, index 125 ⇒ ΣP<sub>1</sub> = {w(sp1)}; ΣP<sub>0</sub> = 250, ΣP<sub>1</sub> = 300 ⇒ index {w(mcq)}.'))

    bag0, bag1 = 1250, 1400
    u0, u1 = s0 - 50 + bag0, s1 - 56 + bag1
    near(u0, 1600); near(u1, 1778)
    agg_bag = near(u1 / u0 * 100, 111.1, 0.05)
    cite('A: The simple aggregative index is of limited use. R: It ignores the relative importance of items and depends on the units of measurement. Ans (a)')
    C.append(card('c07-limits', T[2],
        'Two <b>limitations</b> of the simple aggregative method.',
        ul('<b>Units</b>: the index changes if a price is quoted per kg, per bag or per tonne; high-priced items dominate',
           '<b>Unweighted</b>: every item is treated as equally important (food really takes a large share)'),
        ex('Redo the Chennai index with rice per 25-kg bag (₹1,250 → ₹1,400) instead of per kg. Prices have not changed.',
           [f'ΣP<sub>0</sub> = {w(u0)}, ΣP<sub>1</sub> = {w(u1)}',
            f'P<sub>01</sub> = {fr(w(u1), w(u0))} × 100 = {n2(agg_bag, 1)} instead of {n2(agg)}'],
           f'{n2(agg_bag, 1)}: rice now dominates only because of its unit'),
        note='A–R: "of limited use" because it ignores importance and depends on units: (a).'))

    # ---------------- Relatives & weighted ----------------
    R = [b / a * 100 for _, a, b in items]
    for v, p in zip(R, [112, 90, 108, 125, 130]):
        near(v, p)
    rel = near(sum(R) / len(R), 113)
    near(bag1 / bag0 * 100, 112)
    cite('A price relative is the price index of a single item', 'relatives are unit-free')
    C.append(card('c07-relatives', T[3],
        'Price relative and the <b>simple average of price relatives</b> = ?',
        f'R = {fr("P<sub>1</sub>", "P<sub>0</sub>")} × 100 &nbsp;·&nbsp; P<sub>01</sub> = {fr("ΣR", "n")} &nbsp;(n = number of items) — <b>unit-free</b>',
        ex('Same Chennai data. Find the index by the simple average of price relatives.',
           ['R = ' + ', '.join(w(v) for v in R) + f' ⇒ ΣR = {w(sum(R))}',
            f'P<sub>01</sub> = {fr(w(sum(R)), 5)} = {w(rel)}',
            f'Rice per bag: 1,400/1,250 × 100 = {w(bag1 / bag0 * 100)} — the same relative'],
           f'{w(rel)} (aggregative gives {n2(agg)}: there dal\'s high price dominates)'),
        fig=h.fig(N, 0, 'Fig 7.1'),
        note='The syllabus names only the aggregative method; relatives are the book\'s quick second method.'))

    A = [(40, 10, 50, 8), (25, 20, 30, 22), (80, 5, 88, 6)]
    p1q0 = sum(p1 * q0 for p0, q0, p1, q1 in A); p0q0 = sum(p0 * q0 for p0, q0, p1, q1 in A)
    p1q1 = sum(p1 * q1 for p0, q0, p1, q1 in A); p0q1 = sum(p0 * q1 for p0, q0, p1, q1 in A)
    near(p1q0, 1540); near(p0q0, 1300); near(p1q1, 1588); near(p0q1, 1350)
    L = near(p1q0 / p0q0 * 100, 118.46); Pa = near(p1q1 / p0q1 * 100, 117.63)
    cite('In most weighted index numbers the weights pertain to the (a) base year (b) current year (c) both. Ans (a)')
    C.append(card('c07-lasp', T[3],
        '<b>Laspeyres</b> and <b>Paasche</b> price indices (read once) = ?',
        f'Laspeyres P<sub>01</sub> = {fr("ΣP<sub>1</sub>q<sub>0</sub>", "ΣP<sub>0</sub>q<sub>0</sub>")} × 100 &nbsp;(base basket)<br>'
        f'Paasche P<sub>01</sub> = {fr("ΣP<sub>1</sub>q<sub>1</sub>", "ΣP<sub>0</sub>q<sub>1</sub>")} × 100 &nbsp;(current basket)',
        ex('A: P<sub>0</sub> 40, q<sub>0</sub> 10, P<sub>1</sub> 50, q<sub>1</sub> 8; B: 25, 20, 30, 22; C: 80, 5, 88, 6. Find both indices.',
           [f'ΣP<sub>1</sub>q<sub>0</sub> = {w(p1q0)}, ΣP<sub>0</sub>q<sub>0</sub> = {w(p0q0)} ⇒ Laspeyres = {n2(L)}',
            f'ΣP<sub>1</sub>q<sub>1</sub> = {w(p1q1)}, ΣP<sub>0</sub>q<sub>1</sub> = {w(p0q1)} ⇒ Paasche = {n2(Pa)}'],
           f'Laspeyres {n2(L)}, Paasche {n2(Pa)}: different weights, slightly different answers'),
        note='They differ only in their weights (quantities). Not in the 2026-27 syllabus.'))

    cw = [40, 20, 10, 10, 20]; cb = [(8000, 8800), (5000, 5500), (1500, 1500), (1200, 1260), (4000, 4600)]
    cr = [b / a * 100 for a, b in cb]
    for v, p in zip(cr, [110, 110, 100, 105, 115]):
        near(v, p)
    wr = sum(a * b for a, b in zip(cw, cr)); near(wr, 10950)
    cpi = near(wr / sum(cw), 109.5)
    slip = near(35 * 96.67, 3383.45); near(9786.85 / 100, 97.87)
    cite('the WR entry for food is printed as 3,883.45')
    C.append(card('c07-wrel', T[3],
        'CPI by the <b>weighted average of price relatives</b> = ?',
        f'P<sub>01</sub> = {fr("ΣWR", "ΣW")} &nbsp;·&nbsp; R = {fr("P<sub>1</sub>", "P<sub>0</sub>")} × 100, W = share of each item in total spending (usually base period)',
        ex('Weights: food 40, housing 20, fuel 10, clothing 10, others 20. Basket costs (₹): 8,000 → 8,800; 5,000 → 5,500; 1,500 → 1,500; 1,200 → 1,260; 4,000 → 4,600. Find the CPI.',
           ['R = ' + ', '.join(w(v) for v in cr),
            f'ΣWR = {w(wr)}, ΣW = {sum(cw)}',
            f'CPI = {fr(w(wr), sum(cw))} = {n2(cpi)}'],
           f'{n2(cpi)}: cost of living up {n2(cpi - 100)}%, so pay must rise {n2(cpi - 100)}%'),
        note=f'Book slip: Table 7.4 prints food WR as 3,883.45; 35 × 96.67 = {num(slip, 2)} (CPI 97.87).'))

    # ---------------- CPI ----------------
    cite('A: Separate CPIs are prepared for industrial workers and agricultural labourers. R: Different groups of consumers buy different baskets of goods and services. Ans (a)',
         'average change in retail prices paid by a particular group of consumers for a fixed basket of goods and services')
    C.append(card('c07-cpi', T[4],
        'What does the <b>Consumer Price Index</b> measure? What does "CPI-IW (2016 = 100) is 145" mean?',
        '<div class="lt">The average change in <b>retail</b> prices paid by a <b>particular group</b> of consumers for a fixed basket of <b>goods and services</b> (the cost of living index).</div>' +
        ul('CPI 145: a basket that cost ₹100 in 2016 now costs <b>₹145</b>; pay must rise <b>45%</b>',
           'Separate CPIs because each group buys a <b>different basket</b> (a farm labourer spends far more on food)',
           '<b>CFPI</b> = consumer food price index (food inflation)'),
        ex('A: Separate CPIs are prepared for industrial workers and agricultural labourers. R: Different groups of consumers buy different baskets of goods and services. ' + AR,
           ['A is true (CPI-IW, CPI-AL)', 'R is the reason'], '(a)'),
        note='Food weight in the CPI: 45.86% (2012 series) → about 36.75% (2024 series).'))

    cite('A consumer price index measures changes in (a) retail prices (b) wholesale prices', 'Ans (a)')
    cite('NSO, Ministry of Statistics and Programme Implementation (MoSPI)', 'Labour Bureau', '1986-87 = 100', '2019 = 100',
         'RBI\'s inflation target (4% ± 2%)', 'Dearness allowance of government and industrial employees')
    C.append(card('c07-cpi-series', T[4],
        'CPI series in India: who compiles each, its base (book and now) and its main use.',
        '<table class="cmp"><tr><th>Series</th><th>By</th><th>Book</th><th>Now</th></tr>'
        '<tr><td>Rural / Urban / Combined</td><td>NSO, MoSPI</td><td>2012</td><td>2024</td></tr>'
        '<tr><td>CPI-IW</td><td>Labour Bureau</td><td>2001</td><td>2016</td></tr>'
        '<tr><td>CPI-AL / RL</td><td>Labour Bureau</td><td>1986-87</td><td>2019</td></tr></table>' +
        ul('<b>CPI-Combined</b>: headline retail inflation; RBI target 4% ± 2%', '<b>CPI-IW</b>: dearness allowance',
           '<b>CPI-AL/RL</b>: minimum wages in agriculture and rural work'),
        ex('A consumer price index measures changes in (a) retail prices (b) wholesale prices (c) producers\' prices.',
           ['A consumer pays the shop (retail) price', 'Wholesale prices are the WPI'], '(a) retail prices'),
        note='In the exam write the current base and the book\'s in brackets: "CPI-IW, 2016 = 100 (earlier 2001)".'))

    # ---------------- WPI, IIP, Sensex ----------------
    cite('Office of the Economic Adviser, DPIIT', 'no reference consumer group', 'covers goods only',
         'The base year of the WPI series in use in 2026-27 is (a) 2004-05 (b) 2011-12 (c) 2022-23 (d) 2024. Ans (c)',
         '22.76', '14.11', '63.13')
    C.append(card('c07-wpi', T[5],
        'What is the <b>Wholesale Price Index</b>? Who compiles it, and what is its base?',
        '<div class="lt">Change in the <b>general price level</b> at the <b>wholesale</b> stage; <b>goods only</b> (no services); no reference consumer group.</div>' +
        ul('Compiled by the <b>Office of the Economic Adviser, DPIIT</b>', 'Base <b>2022-23</b> = 100 (book: 2011-12)',
           'Weights now: primary 22.76 · fuel &amp; power 14.11 · manufactured 63.13',
           '<b>Headline</b> = all commodities · <b>core</b> = manufactured excluding food and fuel'),
        ex('"WPI (2004-05 = 100) was 253 in October 2014." What does it mean?',
           ['Base = 100', f'253 − 100 = {w(253 - 100)}'], f'The general price level had risen by {w(253 - 100)}% since 2004-05'),
        note='WPI data come quickly, so it was long the main inflation measure; PPIs now launched alongside.'))

    cite('A: The WPI is used to deflate national income. R: The WPI includes the prices of services such as haircuts and repairs. Ans (c)',
         'Which index does NOT include services? (a) CPI-IW (b) CPI-Combined (c) WPI (d) CPI-AL. Ans (c)')
    C.append(card('c07-cpi-wpi', T[5],
        'Distinguish between <b>CPI</b> and <b>WPI</b>.',
        '<table class="cmp"><tr><th>Basis</th><th>CPI</th><th>WPI</th></tr>'
        '<tr><td>Prices</td><td>Retail</td><td>Wholesale</td></tr>'
        '<tr><td>Coverage</td><td>Goods and services</td><td>Goods only</td></tr>'
        '<tr><td>For whom</td><td>A consumer group</td><td>No group: general price level</td></tr>'
        '<tr><td>By</td><td>NSO; Labour Bureau</td><td>Economic Adviser, DPIIT</td></tr>'
        '<tr><td>Use</td><td>Cost of living, DA, RBI target</td><td>Deflating national income</td></tr></table>',
        ex('A: The WPI is used to deflate national income. R: The WPI includes the prices of services such as haircuts and repairs. ' + AR,
           ['A is true', 'R is false: the WPI covers goods only'], '(c)'),
        note='WPI inflation 9.7% but CPI 3%: different baskets and weights, no services in WPI, a fuel spike hits WPI harder.'))

    cite('weights being the value added by each item in the base year', 'coal, crude oil, natural gas, refinery products, fertilisers, steel, cement, electricity',
         '40.27%', 'IIP 2022-23 = 100')
    C.append(card('c07-iip', T[5],
        'What is the <b>Index of Industrial Production</b>, and how is it built?',
        f'IIP<sub>01</sub> = {fr("Σ(q<sub>1</sub>/q<sub>0</sub> × 100) W", "ΣW")} &nbsp;— a <b>quantity</b> index; W = value added in the base year (Laspeyres form)' +
        ul('Base <b>2022-23</b> (book 2011-12); compiled by NSO, MoSPI', 'Sector weights now: mining 11.05 · manufacturing 76.06 · electricity &amp; gas 10.87 · water/waste 2.02',
           '<b>Eight core</b> industries: coal, crude oil, natural gas, refinery products, fertilisers, steel, cement, electricity (40.27% in 2011-12)'),
        ex('Name the eight core industries.',
           ['Energy: coal, crude oil, natural gas, refinery products, electricity', 'Others: fertilisers, steel, cement'],
           'Coal, crude oil, natural gas, refinery products, fertilisers, steel, cement, electricity'),
        note='Base years change often: kerosene lamps and CFL bulbs drop out; CCTV cameras and stents come in.'))

    cite('Bombay Stock Exchange', '1978-79 = 100', '30 leading companies',
         'The base year of the Sensex is (a) 1978-79 (b) 2011-12 (c) 2004-05 (d) 1993-94. Ans (a)')
    C.append(card('c07-sensex', T[5],
        'What is the <b>Sensex</b>? What does a rising Sensex show?',
        ul('<b>BSE</b> Sensitive Index: <b>30</b> leading companies from different sectors', 'Base <b>1978-79</b> = 100',
           'Rising Sensex: market doing well, investors <b>confident</b> about company earnings and the economy',
           'Other indices: agricultural production, foreign trade, HDI (in the Economic Survey)'),
        ex('The base year of the Sensex is (a) 1978-79 (b) 2011-12 (c) 2004-05 (d) 1993-94.',
           ['The Sensex base has not been revised', 'It is 1978-79 = 100'], '(a) 1978-79')))

    # ---------------- Uses ----------------
    cite('Wise Doctors Measure Pulse In Seconds')
    C.append(card('c07-uses', T[6],
        'State the <b>uses</b> of index numbers.',
        ul('<b>Wage</b> and DA fixing (CPI); income, price and tax policy', '<b>Deflating</b> national income and capital formation (WPI)',
           '<b>Measuring</b> inflation (WPI, CPI)', '<b>Purchasing</b> power and real wage (CPI)',
           '<b>Industrial</b> and farm performance (IIP, agricultural index)', '<b>Sensex</b> for investors') +
        mn('"Wise Doctors Measure Pulse In Seconds"'),
        ex('Which index would you use to (i) fix dearness allowance (ii) deflate national income (iii) judge industrial output?',
           ['DA follows the cost of living ⇒ CPI', 'National income is deflated by wholesale prices ⇒ WPI', 'Output = quantity ⇒ IIP'],
           '(i) CPI (ii) WPI (iii) IIP')))

    # ---------------- Inflation ----------------
    inf25 = near((104.0 - 100) / 100 * 100, 4); inf26 = near((109.2 - 104.0) / 104.0 * 100, 5); infm = near((125.75 - 125.0) / 125.0 * 100, 0.6)
    mq = near((162 - 150) / 150 * 100, 8)
    cite('A general and continuing increase in prices', 'The CPI rose from 150 to 162. The inflation rate is (a) 12% (b) 8% (c) 62% (d) 7.4%. Ans (b)')
    C.append(card('c07-inflation', T[7],
        'What is <b>inflation</b>, and how is its rate found from an index?',
        '<div class="lt"><b>Inflation</b> = a general and continuing rise in prices; it lowers the value of money.</div>'
        f'Rate = {fr("X<sub>t</sub> − X<sub>t−1</sub>", "X<sub>t−1</sub>")} × 100 &nbsp;(X = CPI or WPI of the two periods)',
        ex('An illustrative CPI (2024 = 100) is 104.0 in 2025 and 109.2 in 2026. Find the inflation rate for each year.',
           [f'2025: {fr("104.0 − 100", "100")} × 100 = {n2(inf25)}%',
            f'2026: {fr("109.2 − 104.0", "104.0")} × 100 = {n2(inf26)}% (divide by the previous index)'],
           f'{n2(inf25)}% and {n2(inf26)}%'),
        note=f'MCQ: CPI 150 → 162 ⇒ 12/150 × 100 = {n2(mq)}%. A month 125.0 → 125.75 ⇒ {n2(infm, 1)}%.'))

    pp = near(100 / 109.2, 0.92); pp125 = near(100 / 125, 0.80); pp147 = near(100 / 147, 0.68)
    cite('A: If prices double, the purchasing power of money falls to half. R: Purchasing power of money = 100 ÷ cost of living index. Ans (a)',
         'If the CPI is 125, the purchasing power of a rupee is (a) ₹1.25 (b) ₹0.80 (c) ₹0.25 (d) ₹1. Ans (b)')
    C.append(card('c07-pp', T[7],
        '<b>Purchasing power</b> of money = ?',
        f'Purchasing power of ₹1 = {fr("100", "CPI")} &nbsp;(value of ₹1 in base-year rupees)',
        ex('If the CPI is 125, the purchasing power of a rupee is (a) ₹1.25 (b) ₹0.80 (c) ₹0.25 (d) ₹1.',
           [f'100 ÷ 125 = {n2(pp125)}', 'A rupee now buys what 80 paise bought in the base year'], f'(b) ₹{num(pp125, 2)}'),
        note=f'CPI 109.2 ⇒ ₹{num(hu(pp), 2)}; CPI 147 ⇒ ₹{num(hu(pp147), 2)}. Prices double (CPI 200) ⇒ ₹0.50: A–R (a).'))

    wages = [(2022, 20000, 100), (2023, 21600, 106), (2024, 23000, 112), (2025, 24000, 120), (2026, 26400, 125)]
    real = [m / c * 100 for _, m, c in wages]
    for v, p in zip(real, [20000, 20377.36, 20535.71, 20000, 21120]):
        near(v, p)
    rv = near(27000 / 150 * 100, 18000)
    cite('Real wage = (a) money wage × CPI (b) money wage ÷ CPI × 100 (c) CPI ÷ money wage (d) money wage − CPI. Ans (b)')
    C.append(card('c07-real', T[7],
        '<b>Real wage</b> = ? What does it show?',
        f'Real wage = {fr("Money wage", "CPI")} × 100 &nbsp;— the wage in base-year rupees (what it can really buy)',
        ex('Wage and CPI (2022 = 100): ' + ', '.join(f'{y} ₹{w(m)} ({c})' for y, m, c in wages) + '. Find the real wage in 2025 and 2026.',
           [f'2025: {fr("24,000", "120")} × 100 = ₹{w(real[3])}',
            f'2026: {fr("26,400", "125")} × 100 = ₹{w(real[4])}',
            'Wage +20% by 2025 but prices +20% too'],
           f'₹{w(real[3])} (no gain) and ₹{w(real[4])} (better off only in 2026)'),
        fig=h.fig(N, 1, 'Fig 7.2'),
        note='Real wage uses the CPI, not the WPI.'))

    need = near(30000 * 140 / 125, 33600); da = need - 30000; near(da / 30000 * 100, 12)
    n4 = near(25000 * 132 / 120, 27500); q17 = near(4000 * 400 / 100, 16000)
    C.append(card('c07-da', T[7],
        'What salary keeps a worker <b>as well off</b> as in the base year? How is the <b>DA</b> found?',
        f'Needed wage = base wage × {fr("Current CPI", "Base CPI")} &nbsp;·&nbsp; DA = needed wage − base wage',
        ex('Salary ₹30,000 when the CPI was 125; the CPI is now 140. What salary keeps her as well off? DA in ₹ and %?',
           [f'Needed = 30,000 × {fr(140, 125)} = ₹{w(need)}',
            f'DA = {w(need)} − 30,000 = ₹{w(da)} = {n2(da / 30000 * 100)}% of basic'],
           f'₹{w(need)}; DA ₹{w(da)} ({n2(da / 30000 * 100)}%)'),
        note=f'₹25,000 at CPI 120, now 132 ⇒ ₹{w(n4)}. NCERT Q17: ₹4,000 at CPI 400 needs ₹{w(q17)} (a raise of ₹{w(q17 - 6000)} on ₹6,000).'))

    # ---------------- 🪤 trap cards ----------------
    wrong = (109.2 - 104.0) / 100 * 100
    C.append(trap('t07-prev', T[7],
        work('CPI was 104.0 in 2025 and 109.2 in 2026. Find the inflation rate for 2026.', ['Rate = (109.2 − 104.0)/100 × 100', f'= {n2(wrong)}%']),
        'Divide by the previous period\'s index (104.0), not by 100.',
        f'Rate = {fr("109.2 − 104.0", "104.0")} × 100 = <b>{n2(inf26)}%</b>'))
    over_last = (120 - 112) / 112 * 100
    C.append(trap('t07-base', T[0],
        work('CPI (2022 = 100) was 112 in 2024 and 120 in 2025. How much did prices rise during 2025?', ['Index 120', 'So prices rose 20% in 2025']),
        'An index of 120 means 20% above the BASE year (2022), not above last year.',
        f'During 2025: {fr("120 − 112", "112")} × 100 = <b>{n2(over_last)}%</b>; the 20% is the rise since 2022'))
    C.append(trap('t07-pp', T[7],
        work('The CPI is 125. Find the purchasing power of ₹1.', ['Purchasing power = 1/CPI', f'= 1/125 = {h.g(1 / 125, 3)}']),
        'With the CPI in percentage form use 100 ÷ CPI (the book prints 1/CLI but works with 100/CLI).',
        f'100/125 = <b>₹{num(pp125, 2)}</b>: a rupee buys what 80 paise bought in the base year'))
    C.append(trap('t07-union', T[7],
        work('Ravi earned ₹18,000 in 2016 (CPI-IW 100) and ₹27,000 in 2026 (CPI-IW 150).', ['Wage rose (27,000 − 18,000)/18,000 = 50%', 'So he is 50% better off']),
        'Prices also rose 50%: compare the real wage, not the money wage.',
        f'Real wage = {fr("27,000", "150")} × 100 = <b>₹{w(rv)}</b>: unchanged, he is just keeping pace'))
    C.append(trap('t07-units', T[2],
        work('Chennai family index with rice quoted per 25-kg bag (₹1,250 → ₹1,400).', [f'ΣP<sub>1</sub>/ΣP<sub>0</sub> × 100 = {w(u1)}/{w(u0)} × 100 = {n2(agg_bag, 1)}', 'Prices rose 11.1%']),
        'The aggregative index depends on units: the bag price makes rice dominate.',
        f'Per kg it is {n2(agg)}; the unit-free average of relatives gives <b>{w(rel)}</b> either way'))
    return C
