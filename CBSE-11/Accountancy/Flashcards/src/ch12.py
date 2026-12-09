"""Ch 12 Accounting of Goods and Services Tax (GST) — revision cards. Every GST amount, invoice value, set-off step and net
payable below is COMPUTED here (setoff() follows the textbook order: IGST credit first → IGST, CGST, SGST; CGST → CGST, IGST;
SGST → SGST, IGST; never CGST ↔ SGST) and tied with h.near to the figure the verified Notes print
(Accountancy/src/frag/ch12_detail.html). Rates are those of the Notes (18% / 5%, slabs rationalised from 22 Sep 2025).
Facts, lists and MCQ / A–R keys are tied to the Notes with cite(...); entries are drawn with h.je (balance checked)."""

CH = 12
TITLE = 'Accounting of Goods and Services Tax (GST)'
UNIT = '2'
TOPICS = [
    ('Meaning of GST', '12-1-meaning-of-gst'),
    ('Features and advantages', '12-2-characteristics-features-of-gst'),
    ('Types: CGST, SGST, UTGST, IGST', '12-4-types-components-of-gst'),
    ('Rates and taxable value', '12-5-gst-rates-and-taxable-value'),
    ('Input tax credit', '12-6-input-tax-credit-itc'),
    ('Order of set-off', '12-7-order-of-set-off-utilisation-of-input-tax-c'),
    ('Journal entries with GST', '12-9-journal-entries-with-gst-ready-reckoner'),
    ('Worked illustrations', '12-10-fully-worked-illustrations'),
]

GAPS = {
    'c12-meaning': '<b>destination-based</b>',
    'c12-types': '<td><b>IGST</b></td>',
    'c12-taxable': '+ Freight / packing charged in the invoice',
    'c12-setoff': '<b>never</b> each other',
    'c12-itc': 'Output tax − Input tax credit',
    'c12-blocked': '<b>credited</b> (reversed)',
}

AR = '(A) both true, R explains A · (B) both true, R does not explain A · (C) A true, R false · (D) A false, R true'


def ul(*items):
    return '<ul class="ls">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def mn(s):
    return f'<span class="mn">🧠 {s}</span>'


def setoff(inp, out):
    """textbook order of utilising input tax credit. inp/out = {'I': IGST, 'C': CGST, 'S': SGST}.
    Returns (steps [(credit, against, amount)], cash payable {I, C, S}, credit carried forward {I, C, S})"""
    inp, out, steps = dict(inp), dict(out), []

    def use(c, o):
        a = min(inp[c], out[o])
        if a > 0:
            steps.append((c, o, a)); inp[c] -= a; out[o] -= a
    for o in 'ICS':
        use('I', o)            # IGST credit first, fully: IGST → CGST → SGST
    use('C', 'C'); use('C', 'I')   # CGST credit: CGST, then IGST (never SGST)
    use('S', 'S'); use('S', 'I')   # SGST credit: SGST, then IGST (never CGST)
    return steps, out, inp


NAME = {'I': 'IGST', 'C': 'CGST', 'S': 'SGST'}


def cards(h):
    card, ex, trap, work, near, je = h.card, h.ex, h.trap, h.work, h.near, h.je
    N, CHT = 'ch12_detail', 'ch12_cheat'
    cite = lambda *p: h.cite(N, *p)
    cheat = lambda *p: h.cite(CHT, *p)
    n0 = lambda x: h.num(x, 0)
    r0 = lambda x: h.rs(x, 0)
    T = [t for t, _ in TOPICS]
    C = []

    def steps_text(steps):
        return [f'Input {NAME[c]} {n0(a)} → Output {NAME[o]}' for c, o, a in steps]

    # ================= Meaning =================
    cite('GST is a comprehensive, multi-stage, destination-based indirect tax levied on the supply of goods and services',
         'the whole burden finally falls on the final consumer', 'GST was introduced in India with effect from', '1-(b)')
    C.append(card('c12-meaning', T[0],
        'Define <b>GST</b>. When was it introduced and who bears its burden?',
        '<div class="lt"><b>GST</b> = a comprehensive, multi-stage, <b>destination-based</b> indirect tax on the <b>supply</b> of goods and services (not on manufacture or sale as such).</div>' +
        ul('<b>From</b> 1 July 2017, "One Nation, One Tax"',
           '<b>Charged</b> at every stage, but input tax credit means tax is paid only on the value added',
           '<b>Burden</b> finally falls on the final consumer'),
        ex('GST was introduced in India with effect from (a) 1 April 2017 (b) 1 July 2017 (c) 1 April 2016 (d) 8 November 2016.',
           ['The Constitution (101st Amendment) Act was passed in 2016', 'GST itself started on 1st July 2017'],
           '(b) 1 July 2017')))

    cite('Constitution (101st Amendment) Act, 2016', 'GST Council (Article 279A)', 'chaired by the Union Finance Minister',
         'CGST Act, 2017', 'IGST Act, 2017', 'UTGST Act, 2017', 'HSN code', 'SAC (Services Accounting Code)', '15-digit GSTIN', 'GSTN portal')
    C.append(card('c12-law', T[0],
        'GST: which <b>amendment</b> brought it, who <b>recommends</b> rates, and what are <b>HSN, SAC and GSTIN</b>?',
        ul('<b>Constitution (101st Amendment) Act, 2016</b>; laws: CGST, IGST, UTGST Acts 2017 + an SGST Act of each State',
           '<b>GST Council</b> (Article 279A), chaired by the Union Finance Minister, State Finance Ministers as members',
           '<b>HSN</b> code identifies goods · <b>SAC</b> identifies services',
           '<b>GSTIN</b> = 15-digit number of each registered dealer; returns and payments on the GSTN portal'),
        ex('Self-test: Who recommends GST rates and rules, and under which Article?',
           ['A joint body of the Centre and the States', 'Created under Article 279A'],
           'The GST Council (Article 279A)')))

    cite('central excise duty, service tax', 'central sales tax (CST)', 'VAT/sales tax, entry tax, octroi, luxury tax',
         'Which of the following is NOT subsumed in GST?', '8-(d)')
    C.append(card('c12-subsumed', T[0],
        'Which earlier taxes did GST <b>subsume</b>? Which tax was <b>not</b> subsumed?',
        ul('<b>Central</b>: central excise duty, service tax, additional customs duties (CVD, SAD), central sales tax (CST)',
           '<b>State</b>: VAT / sales tax, entry tax, octroi, luxury tax, entertainment tax, purchase tax, taxes on lottery / betting',
           '<b>Not subsumed</b>: basic customs duty'),
        ex('Which of the following is NOT subsumed in GST? (a) VAT (b) service tax (c) central excise (on most goods) (d) basic customs duty.',
           ['VAT, service tax and excise were all replaced by GST', 'Basic customs duty on imports still exists'],
           '(d) basic customs duty')))

    # ================= Features and advantages =================
    feats = ['<b>Comprehensive</b>: one tax replaces many', '<b>On supply</b> (not manufacture or sale)', '<b>Multi-stage</b>: every stage of the chain',
             '<b>Value-added</b>: tax only on value added (ITC)', '<b>Destination-based</b>: revenue to the consuming State',
             '<b>Dual</b>: Centre and State levy together', '<b>Input tax credit</b>', '<b>Uniform rates</b> across India',
             '<b>Exports zero-rated</b>; imports = inter-State', '<b>Technology-driven</b>: online GSTN']
    cite('Comprehensive indirect tax', 'Levied on supply', 'Multi-stage tax', 'Value-added tax', 'Destination-based (consumption) tax',
         'Dual GST', 'Uniform rates', 'Exports zero-rated', 'Technology-driven', 'GST is a —', '4-(c)')
    C.append(card('c12-features', T[1],
        'State the <b>characteristics</b> (features) of GST.',
        ul(*feats),
        ex('GST is a — (a) direct tax (b) origin-based tax (c) destination-based indirect tax (d) single-stage tax.',
           ['It is collected from the buyer: indirect', 'Revenue goes where goods are consumed: destination', 'Levied at every stage: multi-stage'],
           '(c) destination-based indirect tax')))

    cite('C-PRICE-T', 'rices fall', 'evenue rises', 'ntegrated common market', 'ompliance easy (online)', 'xports boosted', 'ransparency (less evasion)',
         'A: GST removes the cascading effect of taxes. R: Under GST, input tax credit is available on tax paid on purchases. — (A)')
    C.append(card('c12-adv', T[1],
        'State the <b>advantages</b> of GST.',
        ul('<b>Cascading</b> removed: no tax on tax', '<b>Prices</b> fall', '<b>Revenue</b> rises: wider tax base, self-policing',
           '<b>Integrated</b> common market: no check-posts', '<b>Compliance</b> easy: online, single registration',
           '<b>Exports</b> boosted: zero-rated', '<b>Transparency</b>: less evasion (invoice matching)') +
        mn('"C-PRICE-T"'),
        ex('A: GST removes the cascading effect of taxes. R: Under GST, input tax credit is available on tax paid on purchases. ' + AR,
           ['A is true', 'R is true, and ITC is exactly what stops "tax on tax"'],
           '(A)'),
        note='Also: lower logistics cost and time (e-way bill), ease of doing business, easier administration.'))

    r = 0.18
    tA = 100000 * r
    old_price = 100000 + tA + 20000
    old_tax = old_price * r
    new_price = 100000 + 20000
    new_tax = new_price * r
    cite('Total tax collected', '₹42,840 (tax on ₹18,000 of tax)', '₹21,600 = 18% of ₹1,20,000', '21,600 − 18,000 = ₹3,600')
    C.append(card('c12-cascade', T[1],
        'Show with numbers how GST <b>removes the cascading effect</b>.',
        '<div class="lt">Without credit, the next buyer pays tax on a price that already contains tax. With ITC, each dealer deducts the tax he paid, so total tax = rate × <b>final value</b> only.</div>',
        ex('A sells to B for ₹1,00,000; B adds value ₹20,000; tax 18%. Compare the total tax without input credit and under GST.',
           [f'A\'s tax = {n0(near(tA, 18000))}',
            f'Without credit: B\'s price = 1,18,000 + 20,000 = {n0(near(old_price, 138000))}; tax {n0(near(old_tax, 24840))}; total {n0(near(tA + old_tax, 42840))}',
            f'GST: B\'s price = {n0(new_price)}; tax {n0(near(new_tax, 21600))}; B pays {n0(new_tax)} − {n0(tA)} = {n0(near(new_tax - tA, 3600))}'],
           f'{r0(tA + old_tax)} without credit vs {r0(new_tax)} under GST (18% of {r0(new_price)})')))

    # ================= Types =================
    rows = [('<b>CGST</b>', 'Centre', 'Intra-State'), ('<b>SGST</b>', 'State (+ Delhi, Puducherry, J&amp;K)', 'Intra-State'),
            ('<b>UTGST</b>', 'Centre, for UTs without legislature', 'Intra-UT'), ('<b>IGST</b>', 'Centre (shared with consuming State)', 'Inter-State, imports')]
    cheat('Intra: CGST ½ + SGST ½ of rate. Inter: IGST = full rate.')
    cite('Goods sold by a dealer of Lucknow to a dealer of Kanpur attract', '2-(c)')
    C.append(card('c12-types', T[2],
        'Name the <b>four types</b> of GST: who levies each and when is it charged?',
        '<table class="cmp"><tr><th>Type</th><th>Levied by</th><th>When</th></tr>' +
        ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in rows) + '</table>'
        '<div class="lt" style="margin-top:6px">Intra-State: CGST ½ + SGST (or UTGST) ½ of the rate · Inter-State: IGST = full rate. e.g. 18% → 9% + 9%, or IGST 18%.</div>',
        ex('Goods sold by a dealer of Lucknow to a dealer of Kanpur attract (a) IGST (b) CGST and UTGST (c) CGST and SGST (d) SGST only.',
           ['Lucknow and Kanpur are both in U.P.: intra-State', 'U.P. is a State, so SGST (not UTGST) goes with CGST'],
           '(c) CGST and SGST'),
        fig=h.fig(N, 0, 'Same State')))

    cite('Delhi, Puducherry and Jammu & Kashmir have their own legislatures → they levy SGST', 'not UTGST',
         'Chandigarh, Ladakh, Lakshadweep, Andaman & Nicobar Islands, Dadra & Nagar Haveli and Daman & Diu',
         'A: Supply from Delhi to Noida attracts IGST. R: Delhi is a Union Territory. — (B)', 'Noida is in U.P.')
    C.append(card('c12-ut', T[2],
        'Which Union Territories charge <b>UTGST</b>, and which charge <b>SGST</b>?',
        ul('<b>UTGST</b> (UTs without legislature): Chandigarh, Ladakh, Lakshadweep, Andaman &amp; Nicobar, Dadra &amp; Nagar Haveli and Daman &amp; Diu',
           '<b>SGST</b> (UTs with legislature): Delhi, Puducherry, Jammu &amp; Kashmir',
           '<b>Type</b> is decided by the seller\'s location vs the place of supply; read the cities carefully'),
        ex('A: Supply from Delhi to Noida attracts IGST. R: Delhi is a Union Territory. ' + AR,
           ['A is true: Noida is in U.P., so the supply is inter-State', 'R is true, but being a UT is not why IGST applies'],
           '(B)'),
        trap='Delhi = SGST; Chandigarh = UTGST. Never charge CGST + SGST and IGST on the same supply.'))

    # ================= Rates and taxable value =================
    lp, td, pk = 80000, 8000, 2000
    tv = near(lp - td + pk, 74000)
    gst = near(tv * 18 / 100, 13320)
    cite('Taxable value = List price − Trade discount + Freight/packing charged in invoice',
         'Taxable value = 80,000 − 8,000 + 2,000 = ₹74,000', 'Invoice value = ₹87,320 in both cases')
    C.append(card('c12-taxable', T[3],
        'How is the <b>taxable value</b> found, and how are CGST / SGST / IGST worked out on it?',
        '<div class="lt">Taxable value = List price − Trade discount + Freight / packing charged in the invoice</div>' +
        ul('<b>GST</b> = taxable value × rate ÷ 100; <b>invoice total</b> = taxable value + GST',
           '<b>Intra-State</b>: CGST = SGST = taxable value × (rate ÷ 2) ÷ 100',
           '<b>Inter-State</b>: IGST = taxable value × rate ÷ 100'),
        ex('List price ₹80,000, trade discount 10%, packing ₹2,000 in the invoice, GST 18%. Find the GST and invoice value for an intra-State and an inter-State supply.',
           [f'Taxable value = 80,000 − 8,000 + 2,000 = {n0(tv)}', f'GST 18% = {n0(gst)}',
            f'(i) CGST {n0(near(gst / 2, 6660))} + SGST {n0(gst / 2)} · (ii) IGST {n0(gst)}'],
           f'Invoice value {r0(near(tv + gst, 87320))} in both cases')))

    m5 = 50000 * 0.8 * 18 / 100
    cite('From 22nd September, 2025 ("GST 2.0") the main slabs are 5% (merit/essential goods) and 18% (standard rate), with 40% on luxury and sin goods',
         'Many older books and past papers use 12% and 28%', 'Goods of list price ₹50,000 sold at 20% trade discount, GST 18% (inter-State). IGST is',
         '5-(b) [40,000 × 18%]')
    C.append(card('c12-rates', T[3],
        'What are the <b>GST slabs</b> now, and what if a question uses an older rate?',
        ul('<b>5%</b>: merit / essential goods', '<b>18%</b>: standard rate', '<b>40%</b>: luxury and sin goods; nil (0%) on some essentials',
           '<b>From</b> 22 Sep 2025 ("GST 2.0"); older papers use 12% and 28%: same method, just apply the rate given'),
        ex('Goods of list price ₹50,000 sold at 20% trade discount, GST 18% (inter-State). IGST is (a) ₹9,000 (b) ₹7,200 (c) ₹3,600 (d) ₹1,800.',
           [f'Taxable value = 50,000 − 10,000 = {n0(50000 * 0.8)}', f'IGST = {n0(50000 * 0.8)} × 18% = {n0(m5)}'],
           f'(b) {r0(near(m5, 7200))}')))

    cite('A: Trade discount is deducted before computing GST. R: Trade discount is recorded in the books of account. — (C)',
         'Freight paid separately by the buyer to an unregistered transporter is a simple expense with no GST',
         'GST is calculated on the amount before cash discount')
    C.append(card('c12-disc', T[3],
        'Trade discount, cash discount and freight: how does each affect GST?',
        '<table class="cmp"><tr><th>Item</th><th>GST effect</th><th>In the books?</th></tr>'
        '<tr><td>Trade discount</td><td>Deducted before GST</td><td>Never recorded</td></tr>'
        '<tr><td>Cash discount</td><td>Ignored: GST on the amount before it</td><td>Recorded on payment</td></tr>'
        '<tr><td>Freight in invoice</td><td>Part of value: GST on it</td><td>Yes</td></tr>'
        '<tr><td>Freight to unregistered transporter</td><td>No GST</td><td>Plain expense</td></tr></table>',
        ex('A: Trade discount is deducted before computing GST. R: Trade discount is recorded in the books of account. ' + AR,
           ['A is true', 'R is false: trade discount is never journalised'],
           '(C)')))

    # ================= Input tax credit =================
    cite('Input tax is the GST (CGST, SGST/UTGST, IGST) paid on purchase of goods, services or capital goods used in business',
         'Output tax is the GST charged (collected) on sale', 'Net GST payable = Output tax − Input tax credit',
         'excess ITC is carried forward to the next month', 'Output GST account normally shows a', '6-(b)')
    C.append(card('c12-itc', T[4],
        'Define <b>input tax</b>, <b>output tax</b> and <b>input tax credit</b>. How is net GST payable found?',
        ul('<b>Input tax</b>: GST paid on purchases of goods, services or capital goods used in business → Input A/c (asset)',
           '<b>Output tax</b>: GST charged on sales → Output A/c (liability)',
           '<b>ITC</b>: credit of input tax that a registered dealer sets off against his output tax') +
        '<div class="lt">Net GST payable = Output tax − Input tax credit (in the prescribed order). Excess ITC → carried forward (current asset).</div>',
        ex('Output GST account normally shows a (a) debit balance (asset) (b) credit balance (liability) (c) nil balance always (d) debit balance (expense).',
           ['Output GST is collected from customers for the Government', 'It is owed: a liability, credit balance'],
           '(b) credit balance (liability)')))

    cite('Dealer is registered and holds a tax invoice', 'Goods/services have actually been received',
         'Supplier has paid the tax to the Government and filed his return', 'Goods/services are used for business',
         'Is GST paid on purchase of furniture for office use available as ITC? Yes')
    C.append(card('c12-itc-cond', T[4],
        'State the <b>conditions</b> for claiming input tax credit.',
        ul('<b>Registered</b> dealer holding a tax invoice / debit note', '<b>Goods / services received</b> actually',
           '<b>Supplier has paid</b> the tax and filed his return', '<b>Used for business</b> (furtherance of business)'),
        ex('Self-test: Is GST paid on purchase of furniture for office use available as ITC?',
           ['Furniture is a capital good used in business', 'So its GST is debited to Input CGST / SGST (or IGST), not to Furniture A/c'],
           'Yes'),
        note='Because ITC needs the supplier to have paid tax, every dealer wants a registered supplier: GST is self-policing.'))

    cite('Goods withdrawn by proprietor for personal use (drawings)', 'Goods given as free samples or gifts', 'or distributed as charity',
         'Goods lost, stolen, destroyed (e.g. by fire) or written off', 'Motor cars (generally), food & beverages, club membership',
         'Goods withdrawn by the proprietor on which ITC was claimed: the GST is', '7-(c)')
    C.append(card('c12-blocked', T[4],
        'When is input tax credit <b>not available / reversed</b>? How is it reversed?',
        ul('<b>Drawings</b>: goods taken for personal use', '<b>Free samples</b>, gifts, charity', '<b>Loss</b>: goods lost, stolen, destroyed by fire, written off',
           '<b>Blocked</b>: motor cars (generally), food and beverages, club membership') +
        '<div class="lt">The Input GST already debited is <b>credited</b> (reversed), along with Purchases A/c.</div>',
        ex('Goods withdrawn by the proprietor on which ITC was claimed: the GST is (a) ignored (b) credited to Output GST (c) credited to Input GST (reversed) (d) debited to Input GST.',
           ['The goods are no longer used for business', 'The credit taken earlier must be taken back'],
           '(c) credited to Input GST (reversed)')))

    # ================= Order of set-off =================
    cheat('IGST is king; C and S never cross')
    cite('Input IGST must be fully utilised first', 'I am the King, C and S never cross', 'Credit of Input CGST can be used against', '3-(b)')
    C.append(card('c12-setoff', T[5],
        'State the <b>order of set-off</b> of input tax credit.',
        '<table class="cmp"><tr><th>Credit</th><th>1st</th><th>2nd</th><th>Never</th></tr>'
        '<tr><td>IGST</td><td>IGST</td><td>CGST → SGST</td><td>—</td></tr>'
        '<tr><td>CGST</td><td>CGST</td><td>IGST</td><td>SGST</td></tr>'
        '<tr><td>SGST / UTGST</td><td>SGST</td><td>IGST</td><td>CGST</td></tr></table>' +
        ul('<b>IGST credit</b> is used up fully first', 'CGST and SGST credits pay themselves, then IGST, but <b>never</b> each other',
           'Balance left → paid in cash; unused credit → carried forward') +
        mn('"I am the King, C and S never cross"'),
        ex('Credit of Input CGST can be used against (a) Output CGST and SGST (b) Output CGST and IGST (c) Output SGST only (d) Output SGST and IGST.',
           ['CGST credit pays CGST first, then IGST', 'Centre\'s money can never pay the State\'s SGST'],
           '(b) Output CGST and IGST'),
        fig=h.fig(N, 1, 'Order of utilisation')))

    st, pay, cf = setoff({'I': 72000, 'C': 10800, 'S': 10800}, {'I': 54000, 'C': 22500, 'S': 22500})
    assert [a for *_, a in st] == [near(54000, 54000), 18000, 4500, 10800]
    cite('SGST ₹11,700 is paid in cash; Input CGST ₹6,300 is carried forward to June (it cannot be used for SGST)')
    cheat('IGST: 54,000 to IGST, 18,000 to CGST; CGST: 4,500 (c/f 6,300); SGST: 10,800, pay SGST 11,700')
    C.append(card('c12-setoff-num', T[5],
        'Work a <b>set-off</b>: Input IGST 72,000, CGST 10,800, SGST 10,800; Output IGST 54,000, CGST 22,500, SGST 22,500. What is paid in cash?',
        ul(*[f'<b>Step {i + 1}</b>: {s}' for i, s in enumerate(steps_text(st))]) +
        f'<div class="lt">Pay <b>SGST {r0(near(pay["S"], 11700))}</b> in cash · carry forward <b>Input CGST {r0(near(cf["C"], 6300))}</b></div>',
        ex('Gupta Enterprises, Delhi, May 2026 (Illustration 2): pass the first set-off entry on 31 May.',
           ['Input IGST 72,000 goes first: 54,000 against Output IGST', 'The remaining 18,000 goes to Output CGST (before SGST)',
            je([('Output IGST A/c', st[0][2]), ('Output CGST A/c', st[1][2])], [('Input IGST A/c', 72000)], 'Input IGST set off first against Output IGST, balance against Output CGST')],
           f'Output IGST Dr. {r0(st[0][2])}, Output CGST Dr. {r0(st[1][2])} To Input IGST {r0(72000)}'),
        note='Carrying CGST credit forward while paying SGST in cash in the same month is correct, not an error.'))

    st2, pay2, cf2 = setoff({'I': 20000, 'C': 5000, 'S': 5000}, {'I': 12000, 'C': 10000, 'S': 10000})
    cite('IGST 20,000 → IGST 12,000, CGST 8,000; CGST credit 5,000 → CGST balance 2,000 (credit 3,000 c/f); SGST 5,000 → pay SGST ₹5,000.')
    C.append(trap('t12-cross', T[5],
        work('Input IGST 20,000, CGST 5,000, SGST 5,000; Output IGST 12,000, CGST 10,000, SGST 10,000. Find the cash payable.',
             ['IGST credit 20,000 → IGST 12,000 and CGST 8,000', 'CGST credit 5,000 → CGST 2,000; the other 3,000 → SGST',
              'SGST credit 5,000 → SGST; pay SGST 2,000']),
        'CGST credit can never pay SGST: the 3,000 is carried forward.',
        f'IGST credit → IGST {n0(st2[0][2])}, CGST {n0(st2[1][2])} · CGST credit 5,000 → CGST {n0(st2[2][2])}, <b>{n0(near(cf2["C"], 3000))} c/f</b> · SGST credit {n0(st2[3][2])} → SGST · pay <b>SGST {r0(near(pay2["S"], 5000))}</b>'))

    # ================= Journal entries =================
    cite('Goods ₹60,000 bought for cash within the State, GST 5%. Journal entry?', 'Input CGST A/c Dr. 1,500', 'To Cash A/c 63,000')
    g5 = 60000 * 2.5 / 100
    C.append(card('c12-je-ps', T[6],
        'Journal entries for a <b>purchase</b> and a <b>sale</b> of goods with GST (intra- and inter-State).',
        ul('<b>Purchase</b>: Purchases A/c Dr. · Input CGST Dr. · Input SGST Dr. (or Input IGST Dr.) · To Cash / Bank / Supplier',
           '<b>Sale</b>: Cash / Bank / Customer Dr. · To Sales A/c · To Output CGST · To Output SGST (or To Output IGST)',
           '<b>Purchases and Sales</b> are always recorded <b>excluding</b> GST'),
        ex('Self-test: goods ₹60,000 bought for cash within the State, GST 5%. Journal entry?',
           [f'CGST 2.5% = SGST 2.5% = {n0(near(g5, 1500))}',
            je([('Purchases A/c', 60000), ('Input CGST A/c', g5), ('Input SGST A/c', g5)], [('Cash A/c', near(60000 + 2 * g5, 63000))], 'goods bought for cash, CGST and SGST @ 2.5% each')],
           f'Cash A/c Cr. {r0(60000 + 2 * g5)}')))

    pr = 8000; prg = pr * 9 / 100
    sr = 10000; srg = sr * 18 / 100
    cite('Being goods returned to supplier along with GST', 'Verma Traders returned goods of net value ₹10,000', 'To Verma Traders')
    C.append(card('c12-je-ret', T[6],
        'Journal entries for <b>purchases return</b> and <b>sales return</b> with GST.',
        ul('<b>Purchases return</b>: Supplier Dr. · To Purchases Return A/c · To Input CGST · To Input SGST (or Input IGST)',
           '<b>Sales return</b>: Sales Return A/c Dr. · Output CGST Dr. · Output SGST Dr. (or Output IGST) · To Customer',
           'Returns <b>reverse</b> the GST at the same rate and type'),
        ex('Sharma & Sons, Pune (18%): June 8 returned goods ₹8,000 to Patil Bros., Nashik; June 15 Verma Traders, Indore returned goods of net value ₹10,000. (Illustration 3)',
           [je([('Patil Bros.', near(pr + 2 * prg, 9440))], [('Purchases Return A/c', pr), ('Input CGST A/c', prg), ('Input SGST A/c', prg)], 'goods returned to supplier along with GST'),
            je([('Sales Return A/c', sr), ('Output IGST A/c', near(srg, 1800))], [('Verma Traders', sr + srg)], 'goods returned by Verma Traders (inter-State)')],
           f'Patil Bros. Dr. {r0(pr + 2 * prg)}; Verma Traders Cr. {r0(sr + srg)}'),
        trap='Pune → Nashik is intra-State (CGST + SGST); Pune → Indore is inter-State (IGST).'))

    rent = 40000; rg = rent * 9 / 100
    cite('Paid rent of shop ₹40,000 by cheque (landlord in Chennai)', 'Being shop rent paid by cheque with GST @ 18%',
         'GST on rent (an expense) and on furniture (a fixed asset) is also available as ITC')
    C.append(card('c12-je-exp', T[6],
        'Journal entry for an <b>expense</b> or an <b>asset</b> bought with GST.',
        '<div class="lt">Expense (or Asset) A/c Dr. (amount excluding GST) · Input CGST A/c Dr. · Input SGST A/c Dr. (or Input IGST) · To Cash / Bank / Vendor</div>',
        ex('Ravi Traders, Chennai: Apr 12 paid shop rent ₹40,000 by cheque, landlord in Chennai, GST 18%. (Illustration 1)',
           [f'CGST = SGST = 9% of 40,000 = {n0(near(rg, 3600))}',
            je([('Rent A/c', rent), ('Input CGST A/c', rg), ('Input SGST A/c', rg)], [('Bank A/c', near(rent + 2 * rg, 47200))], 'shop rent paid by cheque with GST @ 18%')],
           f'Bank A/c Cr. {r0(rent + 2 * rg)}'),
        note='GST on rent and on furniture is input tax credit too: Rent A/c and Furniture A/c get the amount excluding GST.'))

    fire = 10000; fg = fire * 9 / 100
    cite('Goods costing ₹10,000 (GST 18% claimed) destroyed by fire, intra-State. Entry?', 'Loss by Fire A/c Dr. 11,800',
         'Advertisement (or Charity / Loss by Fire) A/c Dr.')
    C.append(card('c12-je-itc', T[6],
        'Journal entries that <b>reverse ITC</b>: drawings, free samples, charity, loss by fire.',
        ul('<b>Drawings</b>: Drawings A/c Dr. (cost + GST) · To Purchases A/c · To Input CGST · To Input SGST',
           '<b>Free samples</b>: Advertisement A/c Dr. · To Purchases · To Input GST',
           '<b>Charity / loss by fire</b>: Charity (Loss by Fire) A/c Dr. · To Purchases · To Input GST'),
        ex('Self-test: goods costing ₹10,000 (GST 18% claimed) destroyed by fire, intra-State. Entry?',
           [f'ITC reversed: CGST {n0(near(fg, 900))} + SGST {n0(fg)}',
            je([('Loss by Fire A/c', near(fire + 2 * fg, 11800))], [('Purchases A/c', fire), ('Input CGST A/c', fg), ('Input SGST A/c', fg)], 'goods destroyed by fire; ITC reversed')],
           f'Loss by Fire A/c Dr. {r0(fire + 2 * fg)}')))

    # Ravi Traders, Illustration 1
    outC = near(300000 * 9 / 100 + 80000 * 2.5 / 100, 29000)
    itcC = near(200000 * 9 / 100 + rg + 50000 * 9 / 100, 26100)
    st1, pay1, cf1 = setoff({'I': 0, 'C': itcC, 'S': itcC}, {'I': 0, 'C': outC, 'S': outC})
    cite('27,000 + 2,000 = 29,000', '18,000 (goods) + 3,600 (rent) + 4,500 (furniture)', 'Total GST paid = ₹5,800',
         'Payment of net GST: Output CGST A/c Dr., Output SGST A/c Dr. To Bank A/c')
    C.append(card('c12-pay', T[6],
        'Pass the <b>set-off</b> and <b>payment</b> entries for net GST (intra-State).',
        ul('<b>Set-off</b>: Output CGST A/c Dr. · To Input CGST A/c (same for SGST; IGST: Output IGST Dr. To Input IGST)',
           '<b>Payment</b>: Output CGST A/c Dr. · Output SGST A/c Dr. · To Bank A/c',
           '<b>Excess credit</b>: no entry; the Input A/c debit balance is carried forward'),
        ex('Ravi Traders, Chennai, April 2026 (18%; food items 5%): sales ₹3,00,000 @ 18% and ₹80,000 @ 5%; ITC on goods ₹2,00,000, rent ₹40,000 and furniture ₹50,000 @ 18%. Pass the closing entries. (Illustration 1)',
           [f'Output CGST = 27,000 + 2,000 = {n0(outC)} (SGST same)', f'ITC CGST = 18,000 + 3,600 + 4,500 = {n0(itcC)} (SGST same)',
            je([('Output CGST A/c', st1[0][2])], [('Input CGST A/c', st1[0][2])], 'Input CGST set off; SGST likewise'),
            je([('Output CGST A/c', near(pay1['C'], 2900)), ('Output SGST A/c', pay1['S'])], [('Bank A/c', pay1['C'] + pay1['S'])], 'net GST liability paid')],
           f'Net GST paid {r0(near(pay1["C"] + pay1["S"], 5800))}')))

    # ================= Worked illustrations =================
    cite('Gupta Enterprises, Delhi', 'The only balance is Input CGST ₹6,300 (Dr.)', 'All Output accounts are closed (nil) after set-off and payment')
    C.append(card('c12-accounts', T[7],
        'Which <b>GST accounts</b> are opened? What does the balance of each show?',
        '<table class="cmp"><tr><th>Account</th><th>Nature</th><th>Balance shows</th></tr>'
        '<tr><td>Input CGST / SGST / IGST</td><td>Asset</td><td>Dr.: unused credit c/f (current asset)</td></tr>'
        '<tr><td>Output CGST / SGST / IGST</td><td>Liability</td><td>Cr.: GST payable (current liability)</td></tr>'
        '<tr><td>Electronic Cash Ledger (optional)</td><td>Asset</td><td>Unused deposit</td></tr></table>',
        ex('After set-off and payment, what balances remain in the GST accounts of Gupta Enterprises for May (Illustration 2)?',
           [f'Every Output account is nil after set-off and the SGST payment of {r0(pay["S"])}',
            f'Input CGST has {r0(cf["C"])} left; it cannot be used for SGST'],
           f'Only Input CGST {r0(cf["C"])} (Dr.), a current asset used next month'),
        trap='A single "GST A/c" loses marks: always open Input / Output CGST, SGST, IGST separately.'))

    p, s = 120000 * 0.9, 200000 * 0.85
    inC = near(p * 9 / 100 - 720 + 360 - 450 - 270, 8640)
    outI = near(s * 18 / 100 - 1800, 28800)
    st3, pay3, cf3 = setoff({'I': 10800, 'C': inC, 'S': inC}, {'I': outI, 'C': 0, 'S': 0})
    cite('Input CGST = 9,720 − 720 (return) + 360 (freight) − 450 (drawings) − 270 (samples) = ₹8,640',
         'Output IGST = 30,600 − 1,800 (sales return) = ₹28,800', 'SGST credit 8,640 → balance ₹720 paid in cash')
    C.append(card('c12-ill3', T[7],
        'Sharma & Sons, Pune (18%): Input IGST 10,800, Input CGST and SGST 8,640 each; Output IGST 28,800, no Output CGST / SGST. Set off and find the cash payable.',
        ul(*[f'<b>Step {i + 1}</b>: {x}' for i, x in enumerate(steps_text(st3))]) +
        f'<div class="lt">Pay <b>IGST {r0(near(pay3["I"], 720))}</b> in cash. CGST and SGST credit may pay IGST because IGST is the only liability.</div>',
        ex('How was Input CGST ₹8,640 built up? Purchase list price ₹1,20,000 less 10% T.D.; return ₹8,000; freight on sales ₹4,000 + GST; drawings ₹5,000; samples ₹3,000. (Illustration 3)',
           [f'Purchase: {n0(p)} × 9% = {n0(near(p * 9 / 100, 9720))}',
            f'− 720 (return) + 360 (freight) − 450 (drawings) − 270 (samples)',
            f'= {n0(inC)}'],
           r0(inC)),
        note=f'Sale: 2,00,000 − 15% = {n0(near(s, 170000))}; IGST {n0(near(s * 18 / 100, 30600))} (Pune → Indore is inter-State).'))

    m1 = 100000 * 18 / 100
    w_out = 130000 * 18 / 100
    w_pay = near(w_out - m1, 5400)
    stR, payR, _ = setoff({'I': w_out, 'C': 0, 'S': 0}, {'I': 0, 'C': 150000 * 9 / 100, 'S': 150000 * 9 / 100})
    cite('Total = 18% of ₹1,50,000 = ₹27,000 = tax paid by the consumer', 'wholesaler 18% of 30,000 = 5,400', 'retailer 18% of 20,000 = 3,600')
    C.append(card('c12-chain', T[7],
        'GST through a <b>supply chain</b>: how much does each dealer pay, and who bears the total?',
        '<div class="lt">Each dealer pays output tax − ITC = tax on his <b>value added</b>. Total collected = rate × final price = tax borne by the consumer.</div>',
        ex('Manufacturer, Chennai → wholesaler, Coimbatore ₹1,00,000 → retailer, Mysuru ₹1,30,000 → consumer, Mysuru ₹1,50,000. GST 18%. (Illustration 4)',
           [f'Manufacturer: CGST + SGST = {n0(m1)}',
            f'Wholesaler (TN → Karnataka): IGST {n0(near(w_out, 23400))} − 9,000 − 9,000 = {n0(w_pay)}',
            f'Retailer: IGST credit {n0(stR[0][2])} → CGST, {n0(stR[1][2])} → SGST; pays SGST {n0(near(payR["S"], 3600))}',
            f'Total = {n0(m1)} + {n0(w_pay)} + {n0(payR["S"])} = {n0(near(m1 + w_pay + payR["S"], 27000))}'],
           f'{r0(m1 + w_pay + payR["S"])} = 18% of ₹1,50,000, borne by the consumer'),
        note='The final SGST goes to Karnataka, the consuming State: the destination principle.',
        fig=h.fig(N, 2, 'Multi-stage')))

    pK, kC = 300000 * 18 / 100, 100000 * 9 / 100
    stK, payK, cfK = setoff({'I': pK, 'C': kC, 'S': kC}, {'I': 250000 * 18 / 100, 'C': 200000 * 9 / 100, 'S': 200000 * 9 / 100})
    cite('Input IGST 54,000; Input CGST 9,000; Input SGST 9,000. Output IGST 45,000; Output CGST 18,000; Output SGST 18,000.',
         'pay SGST ₹9,000 in cash', 'Transparency / self-policing / reduced tax evasion')
    C.append(card('c12-case', T[7],
        'Case: Kavya, Kochi (Kerala) buys ₹3,00,000 from Coimbatore (TN) and ₹1,00,000 from Kozhikode (Kerala); sells ₹2,00,000 in Kochi and ₹2,50,000 to Mangaluru (Karnataka). GST 18%. Set off and find the cash payable.',
        ul(f'<b>Input</b>: IGST {n0(near(pK, 54000))}; CGST {n0(kC)}; SGST {n0(kC)}',
           f'<b>Output</b>: IGST {n0(near(250000 * 0.18, 45000))}; CGST {n0(near(200000 * 0.09, 18000))}; SGST {n0(200000 * 0.09)}',
           *[f'<b>Set-off</b>: {x}' for x in steps_text(stK)]) +
        f'<div class="lt">Pay <b>SGST {r0(near(payK["S"], 9000))}</b> in cash; no credit left.</div>',
        ex('Which value of GST is shown by Kavya getting credit only for tax actually paid by her suppliers?',
           ['ITC depends on the supplier having paid tax and filed returns', 'So every dealer checks his supplier: an online trail'],
           'Transparency / self-policing / reduced tax evasion')))

    cs = 50000; cu = cs * 9 / 100
    cite('Chandigarh is a UT without legislature → CGST 9% + UTGST 9%', 'Cash discount does not change the GST already charged',
         'Being cheque received in full settlement and cash discount allowed')
    C.append(card('c12-utgst', T[7],
        'Sale within <b>Chandigarh</b>, later paid with a <b>cash discount</b>: pass the entries.',
        '<div class="lt">Chandigarh (UT without legislature) → CGST + <b>UTGST</b>. The cash discount does not change the GST already charged.</div>',
        ex('Singh Electricals, Chandigarh sold goods ₹50,000 to Arora & Co., Chandigarh (GST 18%); Arora & Co. paid by cheque less a cash discount of ₹1,000. (Illustration 5)',
           [je([('Arora & Co.', near(cs + 2 * cu, 59000))], [('Sales A/c', cs), ('Output CGST A/c', cu), ('Output UTGST A/c', cu)], 'goods sold on credit, CGST and UTGST @ 9% each'),
            je([('Bank A/c', near(cs + 2 * cu - 1000, 58000)), ('Discount Allowed A/c', 1000)], [('Arora & Co.', cs + 2 * cu)], 'cheque received in full settlement')],
           f'Bank A/c Dr. {r0(cs + 2 * cu - 1000)}, Discount Allowed A/c Dr. ₹1,000')))

    cite('Always write the separate account names', 'In the narration mention the rate and type', 'Show working notes for GST amounts and for the set-off')
    C.append(card('c12-present', T[6],
        'Presentation: how do you score full marks on a GST journal question?',
        ul('<b>Separate accounts</b>: Input CGST A/c, Input SGST A/c, Output IGST A/c (never just "GST A/c")',
           '<b>Narration</b> states the rate and type: "CGST and SGST @ 9% each"',
           '<b>Working notes</b> for the GST amounts and the set-off',
           '<b>Entry at net price</b>: list price and trade discount only in the narration'),
        ex('Gupta Enterprises, Delhi: May 5 purchased goods from Bansal & Co., Delhi ₹1,00,000 on credit, GST 18%. Pass the entry. (Illustration 2)',
           ['Delhi → Delhi: intra-State; Delhi levies SGST',
            je([('Purchases A/c', 100000), ('Input CGST A/c', 9000), ('Input SGST A/c', 9000)], [('Bansal & Co.', near(118000, 118000))],
               'goods purchased locally on credit, CGST and SGST @ 9% each')],
           'Bansal & Co. Cr. ₹1,18,000')))

    # ================= trap cards =================
    cite('Debiting Purchases with the GST-inclusive amount', 'Crediting Sales with GST', 'Forgetting to reverse ITC on drawings',
         'Using Input CGST against Output SGST (or vice versa) in set-off')
    C.append(trap('t12-incl', T[6],
        work('Purchased goods from Kumar & Co., Madurai ₹2,00,000 on credit, GST 18% (buyer in Chennai).',
             ['Purchases A/c Dr. 2,36,000', 'To Kumar & Co. 2,36,000']),
        'GST paid is not part of the cost when ITC is available: debit it to Input GST.',
        je([('Purchases A/c', 200000), ('Input CGST A/c', 18000), ('Input SGST A/c', 18000)], [('Kumar & Co.', near(236000, 236000))])))

    C.append(trap('t12-sales', T[6],
        work('Sold goods to Meena Stores, Salem ₹3,00,000 on credit, GST 18% (seller in Chennai).',
             ['Meena Stores Dr. 3,54,000', 'To Sales A/c 3,54,000']),
        'GST collected is a liability (Output GST), never income: Sales gets the amount excluding GST.',
        je([('Meena Stores', near(354000, 354000))], [('Sales A/c', 300000), ('Output CGST A/c', 27000), ('Output SGST A/c', 27000)])))

    C.append(trap('t12-draw', T[4],
        work('Proprietor took goods costing ₹5,000 for personal use (ITC of 18% had been claimed; intra-State).',
             ['Drawings A/c Dr. 5,000', 'To Purchases A/c 5,000']),
        'The input tax credit taken on these goods must be reversed; drawings are at cost + GST.',
        je([('Drawings A/c', near(5000 * 1.18, 5900))], [('Purchases A/c', 5000), ('Input CGST A/c', 450), ('Input SGST A/c', 450)])))

    wrong = 200000 * 18 / 100
    C.append(trap('t12-td', T[3],
        work('Sold goods to Verma Traders, Indore (seller in Pune): list price ₹2,00,000, trade discount 15%, IGST 18%.',
             [f'IGST = 2,00,000 × 18% = {n0(wrong)}', f'Verma Traders Dr. {n0(170000 + wrong)}']),
        'GST is charged on the value after trade discount.',
        f'Taxable value = {n0(s)}; IGST = <b>{r0(s * 18 / 100)}</b>; Verma Traders Dr. <b>{r0(s * 1.18)}</b>'))

    C.append(trap('t12-delhi', T[2],
        work('Gupta Enterprises, Delhi sold goods to Khanna Bros., Delhi ₹2,50,000; GST 18%.',
             ['Delhi is a Union Territory', 'So charge CGST 9% + UTGST 9%']),
        'Delhi has its own legislature, so it levies SGST, not UTGST (UTGST is for UTs like Chandigarh).',
        f'Output CGST <b>{r0(near(250000 * 0.09, 22500))}</b> + Output <b>SGST</b> {r0(250000 * 0.09)}'))

    return C
