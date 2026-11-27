/* ================= Chapter 14 · Tax and Utility Bills ================= */
const R0 = x => rs(x, 0), R2 = x => rs(x, 2);
const pct = x => fmt(x, 2) + '%';
/* ---------- income tax engine (new regime FY 2025-26) ---------- */
const SLABS = [[400000, 0], [800000, 5], [1200000, 10], [1600000, 15], [2000000, 20], [2400000, 25], [Infinity, 30]];
function slabTax(t){ let tax = 0, lo = 0; const parts = []; for (const [hi, r] of SLABS){ if (t <= lo) break; const amt = Math.min(t, hi) - lo, tx = amt * r / 100; parts.push({lo, hi:Math.min(t, hi), amt, r, tx}); tax += tx; lo = hi; } return {tax, parts}; }
function itCalc(salary = 0, other = 0){
  const sd = salary > 0 ? Math.min(75000, salary) : 0, taxable = salary - sd + other, s = slabTax(taxable);
  let tax = s.tax, rebate = 0, relief = 0;
  if (taxable <= 1200000){ rebate = Math.min(tax, 60000); tax -= rebate; }
  else if (s.tax > taxable - 1200000){ relief = s.tax - (taxable - 1200000); tax = taxable - 1200000; }
  const sr = taxable > 20000000 ? 25 : taxable > 10000000 ? 15 : taxable > 5000000 ? 10 : 0, sur = tax * sr / 100, cess = (tax + sur) * 0.04;
  return {sd, taxable, slab:s.tax, parts:s.parts, rebate, relief, tax, sr, sur, cess, total:tax + sur + cess};
}
function itSteps(salary, others){
  const other = others.reduce((s, o) => s + o[1], 0), c = itCalc(salary, other), st = [];
  st.push(`Gross income: ${salary ? `salary ${R0(salary)}` : ''}${others.length ? `${salary ? ' + ' : ''}${others.map(o => `${o[0]} ${R0(o[1])}`).join(' + ')}` : ''} = ${R0(salary + other)}`);
  st.push(salary ? `Standard deduction ₹75,000 on SALARY only ⇒ taxable income = ${R0(salary + other)} − 75,000 = <b>${R0(c.taxable)}</b>` : `No salary ⇒ no standard deduction ⇒ taxable income = <b>${R0(c.taxable)}</b>`);
  st.push(`Slab tax: ${c.parts.filter(p => p.r).map(p => `${p.r}% of ${R0(p.amt)} (${R0(p.tx)})`).join(' + ') || 'nil'} = <b>${R0(c.slab)}</b>`);
  if (c.taxable <= 1200000) st.push(`Taxable income ≤ ₹12 lakh ⇒ rebate u/s 87A of ${R0(c.rebate)} ⇒ tax = ₹0`);
  else if (c.relief) st.push(`Marginal relief: income exceeds ₹12 lakh by ${R0(c.taxable - 1200000)}, which is less than the slab tax ⇒ tax = ${R0(c.tax)}`);
  else st.push(`No rebate (taxable > ₹12 lakh); marginal relief does not help (excess ${R0(c.taxable - 1200000)} > slab tax)`);
  if (c.sr) st.push(`Surcharge ${c.sr}% (income above ₹${c.sr === 10 ? '50 lakh' : c.sr === 15 ? '1 crore' : '2 crore'}) = ${R0(c.sur)} ⇒ ${R0(c.tax + c.sur)}`);
  if (c.tax > 0) st.push(`Health & education cess 4% of ${R0(c.tax + c.sur)} = ${R2(c.cess)}`);
  st.push(`Total tax payable = <b>${R2(c.total)}</b>`);
  return {c, st};
}
/* ---------- slab bill engine ---------- */
function billCalc(b){
  const units = b.units != null ? b.units : b.cur - b.prev; let left = units, lo = 0; const rows = [];
  b.slabs.forEach(([hi, rate]) => { if (left <= 0) return; const n = Math.min(left, hi - lo); rows.push({from:lo, to:lo + n, n, rate, amt:n * rate}); left -= n; lo = hi; });
  const E = rows.reduce((s, r) => s + r.amt, 0); let fixed = 0; const fx = [];
  (b.fixed || []).forEach(f => { const v = f.pctE != null ? E * f.pctE / 100 : f.amt; fixed += v; fx.push({lab:f.lab, v}); });
  let sub = E + fixed; const ex = [];
  (b.extras || []).forEach(e => { const base = e.base === 'E' ? E : e.base === 'FE' ? E + fixed : e.base === 'U' ? units : sub, v = e.perUnit != null ? units * e.perUnit : base * e.pct / 100; ex.push({lab:e.lab, v, base:e.base, pct:e.pct, perUnit:e.perUnit, baseV:base}); if (e.base !== 'SUBNEXT') sub += v; });
  const arr = b.arrears || 0, late = arr * (b.latePct || 0) / 100; const total = sub + arr + late;
  return {units, rows, E, fixed, fx, ex, arr, late, total};
}
const UNIT = {elec:'units (kWh)', water:'kL', png:'SCM'};
function billSteps(b){
  const c = billCalc(b), u = UNIT[b.kind || 'elec'], st = [];
  if (b.units == null) st.push(`Units consumed = current − previous reading = ${b.cur} − ${b.prev} = <b>${c.units}</b> ${u}`);
  st.push(`Slab (telescopic) charges:` + miniTbl(['Slab', 'Units', 'Rate (₹)', 'Amount (₹)'], c.rows.map(r => [`${r.from}–${r.to}`, fmt(r.n, 2), fmt(r.rate, 2), fmt(r.amt, 2)]).concat([['<b>Total</b>', fmt(c.units, 2), '', `<b>${fmt(c.E, 2)}</b>`]])));
  c.fx.forEach(f => st.push(`${f.lab} = ${R2(f.v)}`));
  c.ex.forEach(e => st.push(`${e.lab} = ${e.perUnit != null ? `${fmt(e.perUnit, 2)} × ${c.units}` : `${fmt(e.pct, 2)}% of ${e.base === 'E' ? 'energy/consumption charge' : e.base === 'FE' ? '(fixed + energy)' : 'the current subtotal'} ${R2(e.baseV)}`} = ${R2(e.v)}`));
  if (c.arr) st.push(`Arrears ${R2(c.arr)}${c.late ? ` + late charge ${fmt(b.latePct, 2)}% = ${R2(c.late)}` : ''}`);
  st.push(`Total bill = ${[c.E, ...c.fx.map(f => f.v), ...c.ex.map(e => e.v), c.arr, c.late].filter(v => v).map(v => fmt(v, 2)).join(' + ')} = <b>${R2(c.total)}</b>`);
  return {c, st};
}
const miniTbl = (head, rows) => `<div class="tablewrap" style="margin:4px 0"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* ---------- ITC set-off engine ---------- */
function itcCalc(cr, li){
  const C = {...cr}, L = {...li}, log = [];
  const use = (from, to) => { const amt = Math.min(C[from], L[to]); if (amt > 0){ C[from] -= amt; L[to] -= amt; log.push(`${from} credit ${R0(amt)} → ${to} liability (left: ${to} ${R0(L[to])}, ${from} credit ${R0(C[from])})`); } };
  use('IGST', 'IGST'); use('IGST', 'CGST'); use('IGST', 'SGST');
  use('CGST', 'CGST'); use('CGST', 'IGST');
  use('SGST', 'SGST'); use('SGST', 'IGST');
  return {cash:L, left:C, log};
}

/* ---------- templates ---------- */
const T14 = {
  custom(o){ return o; },
  gst({v, r, inter, ask = 'invoice', where}){
    const g = v * r / 100, inv = v + g;
    const st = [where || (inter ? 'Seller and buyer are in DIFFERENT states ⇒ inter-state ⇒ IGST only.' : 'Same state ⇒ intra-state ⇒ CGST + SGST (half each).'), `GST = ${r}% of ${R0(v)} = ${R2(g)}`, inter ? `IGST = ${R2(g)} (collected by the Centre, shared with the destination state)` : `CGST = SGST = ${r / 2}% of ${R0(v)} = ${R2(g / 2)} each`, `Invoice value = ${R0(v)} + ${R2(g)} = ${R2(inv)}`];
    const ans = ask === 'invoice' ? inv : ask === 'half' ? g / 2 : g;
    st.push(`Answer: <b>${ask === 'invoice' ? 'invoice ' + R2(inv) : ask === 'half' ? 'CGST = SGST = ' + R2(g / 2) : (inter ? 'IGST ' : 'GST ') + R2(g)}</b>`);
    return {given:[`Value ${R0(v)}`, `GST ${r}%`, inter ? 'inter-state' : 'intra-state'], find:ask === 'invoice' ? 'invoice value' : ask === 'half' ? 'CGST (= SGST)' : inter ? 'IGST' : 'GST', steps:st, ans, unit:'₹', ansText:R2(ans)};
  },
  incl({tot, r, ask = 'orig'}){
    const o = tot * 100 / (100 + r), g = tot - o, ans = ask === 'orig' ? o : ask === 'half' ? g / 2 : g;
    return {given:[`Price including GST ${R0(tot)}`, `GST ${r}%`], find:ask === 'orig' ? 'price before GST' : ask === 'half' ? 'CGST (= SGST)' : 'GST',
      steps:[`Let the price before GST be x. Then x + ${r}% of x = ${R0(tot)} ⇒ ${fmt(1 + r / 100, 2)}x = ${R0(tot)}`, `x = ${R0(tot)} × ${F(100, 100 + r)} = ${R2(o)}`, `GST = ${R0(tot)} − ${R2(o)} = ${R2(g)} ⇒ CGST = SGST = ${R2(g / 2)}`, `Trap: ${r}% of the inclusive price (${R2(tot * r / 100)}) is WRONG`, `Answer: <b>${R2(ans)}</b>`],
      ans, unit:'₹', ansText:R2(ans)};
  },
  net({buy, sell, r}){
    const i = buy * r / 100, o = sell * r / 100;
    return {given:[`Purchases ${R0(buy)}`, `Sales ${R0(sell)}`, `GST ${r}%`], find:'net GST payable',
      steps:[`Input tax (on purchases) = ${r}% × ${R0(buy)} = ${R2(i)}: this is the input tax credit`, `Output tax (on sales) = ${r}% × ${R0(sell)} = ${R2(o)}`, `Net GST = output − ITC = ${R2(o)} − ${R2(i)} = ${R2(o - i)}`, `Check: ${r}% of the value added ${R0(sell - buy)} = ${R2((sell - buy) * r / 100)} ✓`, `Answer: <b>${R2(o - i)}</b>`],
      ans:o - i, unit:'₹', ansText:R2(o - i)};
  },
  itc({cr, li, ask, ctx}){
    const r = itcCalc(cr, li);
    return {given:[`Credits: IGST ${R0(cr.IGST)}, CGST ${R0(cr.CGST)}, SGST ${R0(cr.SGST)}`, `Liabilities: IGST ${R0(li.IGST)}, CGST ${R0(li.CGST)}, SGST ${R0(li.SGST)}`], find:`${ask} payable in cash`,
      steps:[ctx || 'Order of set-off: use IGST credit first (IGST → CGST → SGST); CGST credit → CGST then IGST; SGST credit → SGST then IGST. CGST and SGST credits never cross.'].concat(r.log.map(l => 'Use ' + l)).concat([`Cash payable: IGST ${R0(r.cash.IGST)}, CGST ${R0(r.cash.CGST)}, SGST ${R0(r.cash.SGST)}${r.left.IGST + r.left.CGST + r.left.SGST ? `; credit carried forward: ${['IGST', 'CGST', 'SGST'].filter(k => r.left[k]).map(k => `${k} ${R0(r.left[k])}`).join(', ')}` : ''}`, `Answer: <b>${ask} cash = ${R0(r.cash[ask])}</b>`]),
      ans:r.cash[ask], unit:'₹', ansText:R0(r.cash[ask])};
  },
  it({sal = 0, others = [], ask = 'total'}){
    const {c, st} = itSteps(sal, others); const ans = ask === 'taxable' ? c.taxable : c.total;
    if (ask === 'taxable') st.splice(2);
    st.push(`Answer: <b>${R2(ans)}</b>`);
    return {given:[sal ? `Salary ${R0(sal)}` : 'No salary'].concat(others.map(o => `${o[0]} ${R0(o[1])}`)), find:ask === 'taxable' ? 'taxable income' : 'total tax (with cess)', steps:st, ans, unit:'₹', ansText:R2(ans)};
  },
  bill(b){ const {c, st} = billSteps(b); st.push(`Answer: <b>${R2(c.total)}</b>`); return {given:[b.units != null ? `${b.units} ${UNIT[b.kind || 'elec']}` : `readings ${b.prev} → ${b.cur}`, `slabs: ${b.slabs.map(([hi, r], i) => `${i ? b.slabs[i - 1][0] : 0}–${isFinite(hi) ? hi : '…'} @ ₹${r}`).join(', ')}`], find:'total bill', steps:st, ans:c.total, unit:'₹', ansText:R2(c.total), tol:0.0015}; },
  energy(b){ const c = billCalc(b); return {given:[`${c.units} units`], find:'energy (consumption) charge', steps:[`Fill the slabs from the bottom; each rate applies only to the units inside its slab.`, miniTbl(['Slab', 'Units', 'Rate', 'Amount'], c.rows.map(r => [`${r.from}–${r.to}`, r.n, fmt(r.rate, 2), fmt(r.amt, 2)])), `Answer: <b>${R2(c.E)}</b> (charging all ${c.units} units at the top rate would give ${R2(c.units * c.rows[c.rows.length - 1].rate)}, which is WRONG)`], ans:c.E, unit:'₹', ansText:R2(c.E)}; },
};

/* ---------- examples ---------- */
const EL = {s:[[200, 3], [400, 4.5], [800, 6.5], [1200, 7], [Infinity, 8]]};
const EX14 = [
 {id:'g1', topic:'gst', src:'Book Ex 1', q:'A dealer in Mumbai sells a washing machine to a consumer in Pune for ₹25,000; GST 18%. Find the CGST.', tpl:T14.gst, p:{v:25000, r:18, ask:'half', where:'Mumbai and Pune are both in Maharashtra ⇒ intra-state ⇒ CGST + SGST.'}},
 {id:'g2', topic:'gst', src:'Book Ex 1', q:'Same sale (₹25,000, 18%, Mumbai → Pune): find the amount paid by the consumer.', tpl:T14.gst, p:{v:25000, r:18, where:'Mumbai and Pune are both in Maharashtra ⇒ intra-state.'}},
 {id:'g3', topic:'gst', src:'Book Ex 2', q:'Rajesh Electronics, Delhi sells a tablet for ₹32,000 to a customer in Mumbai; GST 18%. Find the IGST.', tpl:T14.gst, p:{v:32000, r:18, inter:true, ask:'gst', where:'Delhi → Mumbai: different states ⇒ inter-state ⇒ IGST.'}},
 {id:'g4', topic:'gst', src:'Book Ex 2', q:'Rajesh Electronics, Delhi sells a laptop for ₹45,000 to a customer in Delhi; GST 18%. Find the invoice value.', tpl:T14.gst, p:{v:45000, r:18}},
 {id:'g5', topic:'gst', src:'CYP 14.1 Q2', q:'A Gujarat manufacturer sells chemicals worth ₹1,50,000 to a Maharashtra factory; GST 18%. Find the tax.', tpl:T14.gst, p:{v:150000, r:18, inter:true, ask:'gst', where:'Gujarat → Maharashtra ⇒ inter-state ⇒ IGST.'}},
 {id:'g6', topic:'gst', src:'Self-check', q:'Kolkata → Durgapur sale of ₹40,000 at 12% GST. Find the SGST.', tpl:T14.gst, p:{v:40000, r:12, ask:'half', where:'Both in West Bengal ⇒ intra-state.'}},
 {id:'g7', topic:'gst', src:'MCQ', q:'Find the CGST on an intra-state supply of ₹50,000 at 18%.', tpl:T14.gst, p:{v:50000, r:18, ask:'half'}},
 {id:'g8', topic:'gst', src:'Book Ex 4', q:'A saree bill including 5% GST is ₹14,700 (Chennai). Find the original price.', tpl:T14.incl, p:{tot:14700, r:5}},
 {id:'g9', topic:'gst', src:'CYP 14.1 Q5', q:'A laptop costs ₹59,000 including 18% GST (intra-state). Find the CGST.', tpl:T14.incl, p:{tot:59000, r:18, ask:'half'}},
 {id:'g10', topic:'gst', src:'Case Q21', q:'Rapid Cart (Bangalore) sells electronics worth ₹8,00,000 in Karnataka at 18%. Find the CGST.', tpl:T14.gst, p:{v:800000, r:18, ask:'half', where:'Within Karnataka ⇒ intra-state.'}},
 {id:'g11', topic:'gst', src:'Case Q21', q:'Rapid Cart (Bangalore) sells clothing worth ₹5,00,000 to Tamil Nadu at 12%. Find the IGST.', tpl:T14.gst, p:{v:500000, r:12, inter:true, ask:'gst', where:'Karnataka → Tamil Nadu ⇒ inter-state ⇒ IGST.'}},
 {id:'n1', topic:'itc', src:'Book Ex 3', q:'A trader buys goods for ₹40,000 (GST 18%) and sells them for ₹55,000 in the same state. Find the net GST payable.', tpl:T14.net, p:{buy:40000, sell:55000, r:18}},
 {id:'n2', topic:'itc', src:'Book', q:'Sold ₹1,00,000 and purchased ₹60,000; GST 18%. Net GST payable?', tpl:T14.net, p:{buy:60000, sell:100000, r:18}},
 {id:'n3', topic:'itc', src:'Self-check', q:'Bought ₹20,000 and sold ₹30,000 in the same state at 5%. Net GST?', tpl:T14.net, p:{buy:20000, sell:30000, r:5}},
 {id:'n4', topic:'itc', src:'Book Ex 5', q:'A Punjab dealer buys from Delhi for ₹2,00,000 (IGST 18%) and sells in Punjab for ₹2,50,000 (18%). Find the SGST payable in cash.', tpl:T14.itc, p:{cr:{IGST:36000, CGST:0, SGST:0}, li:{IGST:0, CGST:22500, SGST:22500}, ask:'SGST'}},
 {id:'n5', topic:'itc', src:'Book Ex 5', q:'Same dealer: find the CGST payable in cash.', tpl:T14.itc, p:{cr:{IGST:36000, CGST:0, SGST:0}, li:{IGST:0, CGST:22500, SGST:22500}, ask:'CGST'}},
 {id:'n6', topic:'itc', src:'Self-check', q:'A Punjab trader buys from Delhi for ₹1,00,000 (18%) and sells in Punjab for ₹1,50,000 (18%). SGST in cash?', tpl:T14.itc, p:{cr:{IGST:18000, CGST:0, SGST:0}, li:{IGST:0, CGST:13500, SGST:13500}, ask:'SGST'}},
 {id:'n7', topic:'itc', src:'Case Q21', q:'Rapid Cart: IGST liability ₹60,000, CGST ₹72,000, SGST ₹72,000; input IGST credit ₹1,08,000. Find the CGST payable in cash.', tpl:T14.itc, p:{cr:{IGST:108000, CGST:0, SGST:0}, li:{IGST:60000, CGST:72000, SGST:72000}, ask:'CGST'}},
 {id:'n8', topic:'itc', src:'A–R Q24', q:'A firm has CGST credit ₹10,000 and SGST credit ₹2,000; liabilities CGST ₹6,000, SGST ₹8,000. Find the SGST payable in cash. (Can the extra CGST credit pay it?)', tpl:T14.itc, p:{cr:{IGST:0, CGST:10000, SGST:2000}, li:{IGST:0, CGST:6000, SGST:8000}, ask:'SGST', ctx:'CGST credit can pay CGST, then IGST, but NEVER SGST (the book\'s A–R key prints (c); by its own rule it is (d)).'}},
 {id:'t1', topic:'it', src:'Book', q:'Taxable income ₹12,00,000 (new regime). Find the tax payable.', tpl:T14.it, p:{sal:0, others:[['Taxable income', 1200000]]}},
 {id:'t2', topic:'it', src:'Book', q:'Taxable income ₹15,00,000 (no salary). Find the total tax including cess.', tpl:T14.it, p:{others:[['Taxable income', 1500000]]}},
 {id:'t3', topic:'it', src:'Book', q:'Taxable income ₹12,10,000. Find the tax with marginal relief (including cess).', tpl:T14.it, p:{others:[['Taxable income', 1210000]]}},
 {id:'t4', topic:'it', src:'Book Ex 6', q:'Mr. Sharma, salaried, gross salary ₹10,00,000. Find his tax.', tpl:T14.it, p:{sal:1000000}},
 {id:'t5', topic:'it', src:'Book Ex 7', q:'Ms. Priya, salaried, ₹13,00,000. Find her total tax.', tpl:T14.it, p:{sal:1300000}},
 {id:'t6', topic:'it', src:'Book Ex 8', q:'Mr. Gupta: salary ₹9,50,000; savings interest ₹45,000; FD interest ₹1,20,000; dividends ₹35,000. Find his taxable income.', tpl:T14.it, p:{sal:950000, others:[['savings interest', 45000], ['FD interest', 120000], ['dividends', 35000]], ask:'taxable'}},
 {id:'t7', topic:'it', src:'CYP 14.2 Q3', q:'Priyanka: salary ₹12,50,000; savings interest ₹30,000; MF dividend ₹15,000. Find the total tax.', tpl:T14.it, p:{sal:1250000, others:[['savings interest', 30000], ['dividend', 15000]]}},
 {id:'t8', topic:'it', src:'CYP 14.2 Q4', q:'Mr. Malhotra: salary ₹58,00,000; FD interest ₹2,50,000; dividend ₹80,000. Find the total tax (surcharge case).', tpl:T14.it, p:{sal:5800000, others:[['FD interest', 250000], ['dividend', 80000]]}},
 {id:'t9', topic:'it', src:'Practice Q16', q:'Ms. Priya: salary ₹14,50,000; FD interest ₹85,000; dividend ₹45,000. Find the tax including cess.', tpl:T14.it, p:{sal:1450000, others:[['FD interest', 85000], ['dividend', 45000]]}},
 {id:'t10', topic:'it', src:'Case Q20', q:'Mr. Sharma: salary ₹16,80,000 + savings interest ₹40,000. Find his total tax. (The book prints ₹1,59,900.)', tpl:T14.it, p:{sal:1680000, others:[['savings interest', 40000]]}},
 {id:'t15', topic:'it', src:'Case Q20', q:'Mrs. Sharma (not salaried): professional income ₹11,20,000; rent ₹3,60,000; FD interest ₹55,000. Find her taxable income.', tpl:T14.it, p:{others:[['professional income', 1120000], ['rent', 360000], ['FD interest', 55000]], ask:'taxable'}},
 {id:'t11', topic:'it', src:'Case Q20', q:'Mr. Sharma: salary ₹16,80,000 + savings interest ₹40,000. Find his taxable income.', tpl:T14.it, p:{sal:1680000, others:[['savings interest', 40000]], ask:'taxable'}},
 {id:'t12', topic:'it', src:'Self-check', q:'Kavita: salary ₹7,80,000 + FD interest ₹65,000. Find her tax.', tpl:T14.it, p:{sal:780000, others:[['FD interest', 65000]]}},
 {id:'t13', topic:'it', src:'Book (corrected)', q:'Taxable income ₹1.5 crore. Find the total tax. (The book starts from ₹42,50,000; the slab table gives a different figure.)', tpl:T14.it, p:{others:[['Taxable income', 15000000]]}},
 {id:'t14', topic:'it', src:'Self-check', q:'What is the maximum salary (only income) that pays zero tax under the new regime?', tpl:T14.custom, p:{given:['new regime', 'salary only'], find:'maximum zero-tax salary', ans:1275000, unit:'₹', ansText:'₹12,75,000', steps:['Rebate 87A makes tax zero when taxable income ≤ ₹12,00,000', 'Salary gets a standard deduction of ₹75,000', '12,00,000 + 75,000', 'Answer: <b>₹12,75,000</b>']}},
 {id:'b1', topic:'elec', src:'Book Ex 9', q:'Load 2 kW, 450 units. Slabs 0–200 @ ₹3, 201–400 @ ₹4.50, above 400 @ ₹7. Fixed charge ₹100; electricity duty 5% of energy charge. Find the bill.', tpl:T14.bill, p:{units:450, slabs:[[200, 3], [400, 4.5], [Infinity, 7]], fixed:[{lab:'Fixed charge', amt:100}], extras:[{lab:'Electricity duty', pct:5, base:'E'}]}},
 {id:'b2', topic:'elec', src:'Book Ex 10', q:'Delhi: 890 units, load 8 kW (₹100/kW for 6–15 kW). Energy 0–200 ₹3, 201–400 ₹4.5, 401–800 ₹6.5, 801–1200 ₹7. Surcharge 8% and energy tax 5%, both on (fixed + energy). Find the bill.', tpl:T14.bill, p:{units:890, slabs:EL.s, fixed:[{lab:'Fixed charge 8 kW × ₹100', amt:800}], extras:[{lab:'Surcharge', pct:8, base:'FE'}, {lab:'Energy tax', pct:5, base:'FE'}]}},
 {id:'b3', topic:'elec', src:'CYP 14.3 Q2', q:'Gurugram: readings 1,895 → 2,565; load 4 kW (₹75/kW); slabs 0–150 ₹4.50, 151–250 ₹5.25, 251–500 ₹6.30, 501–800 ₹7.10; duty ₹0.10/unit; arrear ₹500. Find the bill.', tpl:T14.bill, p:{prev:1895, cur:2565, slabs:[[150, 4.5], [250, 5.25], [500, 6.3], [800, 7.1]], fixed:[{lab:'Fixed charge 4 kW × ₹75', amt:300}], extras:[{lab:'Electricity duty', perUnit:0.1, base:'U'}], arrears:500}},
 {id:'b4', topic:'elec', src:'CYP 14.3 Q1', q:'Commercial: 1,250 units, 12 kW; fixed ₹150/kW; flat ₹9.50/unit; surcharge 5% and energy tax 8% on (fixed + energy); then GST 5% on the total. Find the bill.', tpl:T14.bill, p:{units:1250, slabs:[[Infinity, 9.5]], fixed:[{lab:'Fixed charge 12 kW × ₹150', amt:1800}], extras:[{lab:'Surcharge', pct:5, base:'FE'}, {lab:'Energy tax', pct:8, base:'FE'}, {lab:'GST', pct:5, base:'SUB'}]}},
 {id:'b5', topic:'elec', src:'Practice Q9', q:'220 units: first 150 @ ₹3.50, next 100 @ ₹5. Find the energy charge.', tpl:T14.energy, p:{units:220, slabs:[[150, 3.5], [250, 5]]}},
 {id:'w1', topic:'water', src:'Book Ex 11', q:'Alwar: 205 kL. Up to 8 kL ₹1.89; 8–15 ₹2.42; 15–40 ₹4.84; >40 ₹6.05. Meter rent ₹42; fixed ₹30.25; sewerage 20% of consumption charge. Find the bill.', tpl:T14.bill, p:{kind:'water', units:205, slabs:[[8, 1.89], [15, 2.42], [40, 4.84], [Infinity, 6.05]], fixed:[{lab:'Fixed charge', amt:30.25}, {lab:'Meter rent', amt:42}], extras:[{lab:'Sewerage charge', pct:20, base:'E'}]}},
 {id:'w2', topic:'water', src:'Practice Q14', q:'Bengaluru: 156 kL. 0–8 ₹6; 8–25 ₹12; 25–50 ₹22; >50 ₹38. Sewerage 30%; meter rent ₹65; fixed ₹85. Find the bill.', tpl:T14.bill, p:{kind:'water', units:156, slabs:[[8, 6], [25, 12], [50, 22], [Infinity, 38]], fixed:[{lab:'Meter rent', amt:65}, {lab:'Fixed charge', amt:85}], extras:[{lab:'Sewerage charge', pct:30, base:'E'}]}},
 {id:'w3', topic:'water', src:'Case Q19', q:'Mr. Das, 45 kL: 0–20 @ ₹6; 20–40 @ ₹10; >40 @ ₹15; sewerage 50% of volumetric; meter rent ₹100. Find the bill.', tpl:T14.bill, p:{kind:'water', units:45, slabs:[[20, 6], [40, 10], [Infinity, 15]], fixed:[{lab:'Meter rent', amt:100}], extras:[{lab:'Sewerage charge', pct:50, base:'E'}]}},
 {id:'w4', topic:'water', src:'CYP 14.3 Q4', q:'Goa, 58 m³: up to 15 ₹3.50; 15–25 ₹9; 25–50 ₹16; >50 ₹25; sewerage 25%; meter rent ₹40. Find the bill.', tpl:T14.bill, p:{kind:'water', units:58, slabs:[[15, 3.5], [25, 9], [50, 16], [Infinity, 25]], fixed:[{lab:'Meter rent', amt:40}], extras:[{lab:'Sewerage charge', pct:25, base:'E'}]}},
 {id:'w5', topic:'water', src:'Practice Q12', q:'Readings 245 → 278 kL; ₹12/kL for the first 20 kL, ₹18 above. Find the water charge.', tpl:T14.bill, p:{kind:'water', prev:245, cur:278, slabs:[[20, 12], [Infinity, 18]]}},
 {id:'w6', topic:'water', src:'CYP 14.3 Q3', q:'Jaipur, 62 kL: 0–10 ₹5.50; 10–25 ₹11; 25–50 ₹20; >50 ₹32; sewerage 65%; fixed ₹75; GST 5% on current charges; arrears ₹580 with 3% late surcharge. Find the total. (The book prints ₹2,099.40.)', tpl:T14.bill, p:{kind:'water', units:62, slabs:[[10, 5.5], [25, 11], [50, 20], [Infinity, 32]], fixed:[{lab:'Fixed charge', amt:75}], extras:[{lab:'Sewerage charge', pct:65, base:'E'}, {lab:'GST on current charges', pct:5, base:'SUB'}], arrears:580, latePct:3}},
 {id:'p1', topic:'png', src:'Book Ex 12', q:'Mr. Ali, Lucknow: 69 SCM in 60 days. Up to 45 SCM @ ₹29.50; above @ ₹42.61. Fixed charge 10% of consumption charge; GST 5% on (consumption + fixed). Find the bill.', tpl:T14.bill, p:{kind:'png', units:69, slabs:[[45, 29.5], [Infinity, 42.61]], fixed:[{lab:'Fixed charge (10% of consumption)', pctE:10}], extras:[{lab:'GST', pct:5, base:'SUB'}]}},
 {id:'p2', topic:'png', src:'Practice Q13', q:'Lucknow family, 94 SCM in 60 days: up to 50 @ ₹31.50, above @ ₹45.80; network tariff 12% of consumption; GST 5% on the total. Find the bill.', tpl:T14.bill, p:{kind:'png', units:94, slabs:[[50, 31.5], [Infinity, 45.8]], extras:[{lab:'Network tariff', pct:12, base:'E'}, {lab:'GST', pct:5, base:'SUB'}]}},
 {id:'p3', topic:'png', src:'CYP 14.3 Q5', q:'Delhi PNG at a flat ₹28.55/SCM; 72 SCM used. Find the charge.', tpl:T14.bill, p:{kind:'png', units:72, slabs:[[Infinity, 28.55]]}},
];
const TOPICS14 = {gst:'GST & invoices', itc:'Net GST & ITC', it:'Income tax', elec:'Electricity bills', water:'Water bills', png:'PNG bills'};

/* ---------- generators ---------- */
const GEN14 = {
  gst(){ const v = rnd(5, 200) * 500, r = pick([5, 12, 18, 18, 28, 40]), inter = Math.random() < 0.5, ask = inter ? pick(['gst', 'invoice']) : pick(['half', 'invoice']), [a, b] = inter ? pick([['Pune (Maharashtra)', 'Surat (Gujarat)'], ['Chennai (Tamil Nadu)', 'Bengaluru (Karnataka)'], ['Delhi', 'Jaipur (Rajasthan)']]) : pick([['Mumbai', 'Pune'], ['Chennai', 'Madurai'], ['Kolkata', 'Durgapur']]);
    return Math.random() < 0.75 ? {q:`A seller in ${a} sells goods worth ${R0(v)} to a buyer in ${b}; GST ${r}%. Find the ${ask === 'half' ? 'CGST' : ask === 'gst' ? 'IGST' : 'invoice value'}.`, tpl:T14.gst, p:{v, r, inter, ask}}
      : (() => { const tot = Math.round(v * (1 + r / 100)); return {q:`An item costs ${R0(tot)} including ${r}% GST. Find the price before GST.`, tpl:T14.incl, p:{tot, r}}; })(); },
  itc(){ return Math.random() < 0.5 ? (() => { const buy = rnd(10, 80) * 1000, sell = buy + rnd(5, 40) * 1000, r = pick([5, 12, 18]); return {q:`A trader buys goods for ${R0(buy)} and sells them for ${R0(sell)} in the same state; GST ${r}%. Find the net GST payable.`, tpl:T14.net, p:{buy, sell, r}}; })()
    : (() => { const buy = rnd(5, 30) * 10000, sell = buy + rnd(2, 20) * 10000, r = 18, ask = pick(['CGST', 'SGST']); return {q:`A dealer in Punjab buys from Haryana for ${R0(buy)} (IGST ${r}%) and sells within Punjab for ${R0(sell)} (${r}%). Find the ${ask} payable in cash.`, tpl:T14.itc, p:{cr:{IGST:buy * r / 100, CGST:0, SGST:0}, li:{IGST:0, CGST:sell * r / 200, SGST:sell * r / 200}, ask}}; })(); },
  it(){ const sal = rnd(5, 40) * 50000, oth = Math.random() < 0.6 ? rnd(1, 10) * 10000 : 0, others = oth ? [['FD interest', oth]] : [];
    return {q:`Salary ${R0(sal)}${oth ? ` and FD interest ${R0(oth)}` : ''}. Find the total income tax (new regime, with cess).`, tpl:T14.it, p:{sal, others}}; },
  elec(){ const u = rnd(120, 950), kw = rnd(1, 9), dp = pick([5, 8]), base = pick(['E', 'FE']);
    return {q:`${u} units; load ${kw} kW at ₹${kw > 5 ? 100 : 50}/kW. Slabs 0–200 ₹3, 201–400 ₹4.50, 401–800 ₹6.50, above 800 ₹7. Duty ${dp}% on ${base === 'E' ? 'the energy charge' : '(fixed + energy)'}. Find the bill.`, tpl:T14.bill, p:{units:u, slabs:[[200, 3], [400, 4.5], [800, 6.5], [Infinity, 7]], fixed:[{lab:`Fixed ${kw} kW × ₹${kw > 5 ? 100 : 50}`, amt:kw * (kw > 5 ? 100 : 50)}], extras:[{lab:'Duty', pct:dp, base}]}}; },
  water(){ const u = rnd(12, 90), sw = pick([20, 25, 30, 50, 60]), mr = pick([40, 50, 65, 100]);
    return {q:`${u} kL used. 0–15 @ ₹5, 15–30 @ ₹10, 30–50 @ ₹18, above 50 @ ₹25. Sewerage ${sw}% of the consumption charge; meter rent ₹${mr}. Find the bill.`, tpl:T14.bill, p:{kind:'water', units:u, slabs:[[15, 5], [30, 10], [50, 18], [Infinity, 25]], fixed:[{lab:'Meter rent', amt:mr}], extras:[{lab:'Sewerage charge', pct:sw, base:'E'}]}}; },
  png(){ const u = rnd(30, 120), lim = pick([40, 45, 50]), r1 = pick([28, 29.5, 31.5]), r2 = pick([40, 42.6, 45.8]);
    return {q:`${u} SCM in 60 days: up to ${lim} SCM @ ₹${r1}, above @ ₹${r2}. Fixed charge 10% of consumption; GST 5% on (consumption + fixed). Find the bill.`, tpl:T14.bill, p:{kind:'png', units:u, slabs:[[lim, r1], [Infinity, r2]], fixed:[{lab:'Fixed (10% of consumption)', pctE:10}], extras:[{lab:'GST', pct:5, base:'SUB'}]}}; },
};
function genEx14(topic){ const g = GEN14[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS14[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR14 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Which is NOT a feature of the new tax regime?', opts:['Deductions like 80C and HRA', 'Standard deduction ₹75,000', 'Rebate up to ₹60,000', 'Lower slab rates'], a:0, why:'The new regime drops almost all deductions except the standard deduction.'},
 {q:'An inter-state sale attracts:', opts:['IGST only', 'CGST + SGST', 'SGST only', 'CGST + IGST'], a:0, why:'IGST = CGST rate + SGST rate, collected by the Centre.'},
 {q:'CGST on an intra-state sale of ₹50,000 at 18%:', opts:['₹4,500', '₹9,000', '₹18,000', '₹2,250'], a:0, why:'Half of 18% = 9% of 50,000.'},
 {q:'A slab (telescopic) tariff means:', opts:['higher rate only on units in higher slabs', 'all units at the highest rate', 'a flat rate', 'rates fall with use'], a:0, why:'Each rate applies only to the units inside its slab.'},
 {q:'PNG consumption is measured in:', opts:['SCM', 'kWh', 'kL', 'litres'], a:0, why:'Standard Cubic Metres.'},
 {q:'Health & Education cess is:', opts:['4% of (tax + surcharge)', '4% of income', '2% of tax', '10% of tax'], a:0, why:'Tax → surcharge → cess on both.'},
 {q:'HSN stands for:', opts:['Harmonized System of Nomenclature', 'Harmonized Sales Number', 'High Speed Network', 'Home Supply Nomenclature'], a:0, why:'Up to 8-digit codes for goods (SAC for services).'},
 {q:'Input Tax Credit:', opts:['reduces liability by the tax paid on purchases', 'is a refund to consumers', 'applies only to exports', 'is a penalty'], a:0, why:'Net GST = output tax − ITC.'},
 {q:'Salary ₹9,50,000 (only income). Taxable income:', opts:['₹8,75,000', '₹9,50,000', '₹9,00,000', '₹8,50,000'], a:0, why:'Less standard deduction ₹75,000.'},
 {q:'Taxable income ₹15,00,000. Total tax with cess:', opts:['₹1,09,200', '₹1,05,000', '₹1,50,000', '₹1,12,500'], a:0, why:'20,000 + 40,000 + 45,000 = 1,05,000; + 4% cess.'},
 {q:'Up to what taxable income does rebate 87A make tax zero?', opts:['₹12 lakh', '₹7 lakh', '₹4 lakh', '₹12.75 lakh'], a:0, why:'₹12 lakh taxable (₹12.75 lakh salary after standard deduction).'},
 {q:'Surcharge for income above ₹1 crore (up to ₹2 crore):', opts:['15%', '10%', '25%', '37%'], a:0, why:'10% above 50 L, 15% above 1 Cr, 25% above 2 Cr.'},
 {q:'The standard deduction applies to:', opts:['salary only', 'all income', 'FD interest only', 'rent only'], a:0, why:'Interest, rent and professional income get no standard deduction.'},
 {q:'Taxable ₹12,25,000: tax before cess with marginal relief:', opts:['₹25,000', '₹63,750', '₹60,000', '₹0'], a:0, why:'Lower of slab tax 63,750 and excess 25,000.'},
 {q:'An item costs ₹14,700 including 5% GST. Price before GST:', opts:['₹14,000', '₹13,965', '₹14,175', '₹13,500'], a:0, why:'14,700 × 100/105.'},
 {q:'IGST credit is used first against:', opts:['IGST liability', 'SGST liability', 'CGST only', 'nothing'], a:0, why:'Then CGST and SGST.'},
 {q:'CGST credit can NEVER be used against:', opts:['SGST', 'CGST', 'IGST', 'any liability'], a:0, why:'CGST and SGST credits never cross.'},
 {q:'Which charge is payable even with zero consumption?', opts:['Fixed charge', 'Energy charge', 'Sewerage', 'Duty on units'], a:0, why:'It covers the connection/infrastructure.'},
 {q:'Units consumed for readings 1,895 → 2,565:', opts:['670', '2,565', '4,460', '1,895'], a:0, why:'Current − previous.'},
 {q:'Sewerage charge is usually a percentage of:', opts:['the volumetric (consumption) charge', 'the meter rent', 'the arrears', 'GST'], a:0, why:'E.g. 20% of the consumption charge.'},
 {q:'GST was implemented on:', opts:['1 July 2017', '1 April 2017', '1 July 2016', '22 Sept 2025'], a:0, why:'Under the CGST Act, 2017.'},
 {q:'GST is a ___ tax.', opts:['destination-based, multi-stage', 'origin-based, single-stage', 'direct', 'wealth'], a:0, why:'Collected at every stage, accrues where consumed.'},
 {q:'Who pays GST under the reverse-charge mechanism?', opts:['the recipient (buyer)', 'the supplier', 'the GST Council', 'the bank'], a:0, why:'Reverse charge shifts payment to the buyer.'},
 {q:'Income tax is a ___ tax.', opts:['direct', 'indirect', 'value-added', 'destination-based'], a:0, why:'Paid by the person on whom it is levied; cannot be shifted.'},
 {q:'Previous year 2024-25 corresponds to assessment year:', opts:['2025-26', '2024-25', '2023-24', '2026-27'], a:0, why:'Income earned in PY is assessed in the next year.'},
 {type:'Assertion–Reason', q:'<b>A:</b> IGST is levied on inter-state supply. <b>R:</b> The Centre levies IGST, shared equally with the destination state.', opts:AR14, a:0, why:'Both true; R explains A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The fixed charge depends on units consumed. <b>R:</b> Variable charges are proportional to consumption.', opts:AR14, a:3, why:'Fixed charges do not depend on consumption.'},
 {type:'Assertion–Reason', q:'<b>A:</b> CGST paid on purchases can pay SGST liability. <b>R:</b> CGST credit goes to CGST, then IGST, not SGST.', opts:AR14, a:3, why:'A is false. (The book key prints (c), contradicting its own rule.)'},
 {type:'Assertion–Reason', q:'<b>A:</b> Income tax is an indirect tax. <b>R:</b> Indirect taxes are on goods/services and their burden is shifted.', opts:AR14, a:3, why:'Income tax is direct; R is true.'},
 {type:'Case-based', q:'Mr. Das uses 45 kL: 0–20 @ ₹6, 20–40 @ ₹10, above @ ₹15. Volumetric charge:', opts:['₹395', '₹675', '₹450', '₹320'], a:0, why:'120 + 200 + 75.'},
];

/* ---------- trainer ---------- */
const TR14 = {
  gst:{opts:['CGST + SGST', 'IGST', 'CGST + UTGST'], items:[
   ['Mumbai seller → Pune buyer', 0, 'Both Maharashtra.'], ['Delhi seller → Mumbai buyer', 1, 'Different states.'], ['Chennai → Madurai', 0, 'Both Tamil Nadu.'], ['Gujarat manufacturer → Maharashtra factory', 1, 'Inter-state.'],
   ['Import of goods into India', 1, 'Imports attract IGST.'], ['Seller and buyer both in Chandigarh (UT)', 2, 'UTs without a legislature use UTGST in place of SGST.'], ['Kolkata → Durgapur', 0, 'Both West Bengal.'], ['Bangalore → Tamil Nadu', 1, 'Karnataka to Tamil Nadu.'],
   ['Lakshadweep supplier → Lakshadweep buyer', 2, 'UTGST.'], ['Question does not say where buyer and seller are', 0, 'Book rule: assume intra-state.']]},
  tax:{opts:['Direct tax', 'Indirect tax'], items:[['Income tax', 0, 'Paid by the earner.'], ['GST', 1, 'Collected by the seller, borne by the consumer.'], ['Customs duty', 1, 'On imported goods.'], ['Property tax', 0, 'On the owner.'], ['Excise duty', 1, 'On manufacture of goods.'], ['Wealth tax', 0, 'On the owner of wealth.']]},
};
let TKD = 'gst', TKI = 0, TKS = {right:0, done:0, streak:0}, TKO = [];

/* ================= renderers ================= */
const RT = LAB.render, AT = LAB.after;
RT.start = () => `
 <section class="panel"><div class="eyebrow">Chapter 14 · Unit VI Basics of Financial Mathematics · 15 marks (with Ch 13)</div>
  <h2>Tax and utility bills: the maths on every Indian bill</h2>
  <p class="big-idea"><b>Three ideas run the whole chapter:</b> (1) <b>GST</b> is a % added at every sale, but each seller pays only on the value it added (input tax credit). (2) <b>Income tax</b> is charged slab by slab, so a higher slab rate touches only the rupees inside that slab. (3) <b>Utility bills</b> use the same slab idea for units, plus fixed charges and % add-ons on a stated base.</p>
  <div class="map">
   <button class="mapcard" data-go="gst"><span class="q">GST invoice</span><span class="t">Pick seller and buyer states: CGST + SGST or IGST, inclusive prices, and the supply chain.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="itc"><span class="q">ITC set-off</span><span class="t">Enter credits and liabilities: the lab applies the legal order and shows cash payable.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="it"><span class="q">Income tax calculator</span><span class="t">New regime FY 2025-26: slabs, rebate, marginal relief, surcharge, cess, with a tax graph.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="bill"><span class="q">Bill builder</span><span class="t">Electricity, water and PNG: slab table, fixed charges, % add-ons, arrears. Book presets.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which GST? Direct or indirect?</span><span class="t">Quick drills on intra/inter-state and tax types.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX14.length} book questions + random practice.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise for full marks</h3>
  <ol class="steps"><li><b>Try first</b>, then <b>Check</b>. Rupee answers can be typed with or without ₹ and commas (e.g. 2042.50).</li><li>Bills: present a <b>Slab | Units | Rate | Amount</b> table, then every add-on on its own line with its base.</li><li>Income tax: write the 9 steps in order: gross → standard deduction → slab tax → rebate → marginal relief → surcharge → cess → total.</li></ol>
  <p class="tip">Rates follow the book (new regime FY 2025-26; GST slabs 0/5/18/40% from 22 Sept 2025). Always use the rate given in the question, even an older one like 12%.</p></section>`;

const STATES = [['Maharashtra', 'S'], ['Delhi', 'S'], ['Karnataka', 'S'], ['Tamil Nadu', 'S'], ['Gujarat', 'S'], ['Punjab', 'S'], ['West Bengal', 'S'], ['Uttar Pradesh', 'S'], ['Rajasthan', 'S'], ['Kerala', 'S'], ['Telangana', 'S'], ['Chandigarh (UT)', 'U'], ['Lakshadweep (UT)', 'U'], ['Ladakh (UT)', 'U'], ['Andaman & Nicobar (UT)', 'U']];
RT.gst = () => `
 <section class="panel"><h2>GST invoice builder</h2>
  <p class="big-idea"><b>Big idea:</b> same state ⇒ split the rate in half: CGST to the Centre, SGST (or UTGST) to the state. Different states ⇒ one IGST, collected by the Centre and shared with the destination state. The buyer pays the same total either way.</p>
  <div class="ctrl"><label>Seller in <select id="gS">${STATES.map(([s]) => `<option ${s === 'Maharashtra' ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label>Buyer in <select id="gB">${STATES.map(([s]) => `<option ${s === 'Maharashtra' ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
  <div class="ctrl"><label>Amount ₹ <input type="number" id="gV" value="25000" style="width:120px"></label><label>GST rate <select id="gR">${[0, 0.25, 3, 5, 12, 18, 28, 40].map(r => `<option ${r === 18 ? 'selected' : ''}>${r}</option>`).join('')}</select>%</label><label><input type="checkbox" id="gI"> amount already includes GST</label></div>
  <div id="gOut"></div></section>
 <section class="panel"><h2>GST along the supply chain</h2>
  <p class="lede">Edit the selling price at each stage. Each business pays GST only on its value addition; the final customer bears the whole tax.</p>
  <div class="ctrl" id="chainIn">${[['Input supplier', 100], ['Manufacturer', 200], ['Wholesaler', 300], ['Retailer', 400]].map(([n, v], i) => `<label>${n} sells at ₹ <input type="number" class="chV" data-i="${i}" value="${v}" style="width:84px"></label>`).join('')}<label>rate <input type="number" id="chR" value="18" style="width:60px">%</label></div>
  <div id="chOut"></div></section>`;
AT.gst = () => {
  const run = () => { const s = $('#gS').value, b = $('#gB').value, V = +$('#gV').value, r = +$('#gR').value, inc = $('#gI').checked, inter = s !== b, ut = STATES.find(x => x[0] === b)[1] === 'U';
    const base = inc ? V * 100 / (100 + r) : V, g = base * r / 100, half = g / 2;
    $('#gOut').innerHTML = `<div class="${inter ? 'trap' : 'tip'}"><b>${inter ? 'Inter-state supply' : 'Intra-state supply'}:</b> ${s} → ${b}. ${inter ? `IGST ${r}% (Centre collects; ${b} gets its half).` : `${r / 2}% CGST + ${r / 2}% ${ut ? 'UTGST' : 'SGST'}.`}</div>
     ${table(['Item', 'Working', 'Amount'], [inc ? ['Price before GST', `${R0(V)} × 100/${100 + r}`, R2(base)] : ['Taxable value', '', R2(base)], ...(inter ? [['IGST', `${r}% × ${R2(base)}`, R2(g)]] : [['CGST', `${r / 2}% × ${R2(base)}`, R2(half)], [ut ? 'UTGST' : 'SGST', `${r / 2}% × ${R2(base)}`, R2(half)]])], {firstTxt:true, total:['Invoice value', '', R2(base + g)]})}
     <div class="stats-row"><div class="stat"><span>To the Centre</span><b>${R2(half)}</b></div><div class="stat"><span>To ${inter ? b + ' (destination)' : s}</span><b>${R2(half)}</b></div><div class="stat acc"><span>Total GST</span><b>${R2(g)}</b></div></div>
     ${inc ? `<p class="trap"><b>Trap:</b> ${r}% of the inclusive price would be ${R2(V * r / 100)}: wrong. Divide by ${100 + r} first.</p>` : ''}`; };
  ['#gS', '#gB', '#gV', '#gR', '#gI'].forEach(x => $(x).oninput = $(x).onchange = run); run();
  const chain = () => { const v = $$('.chV').map(i => +i.value), r = +$('#chR').value, names = ['Input supplier', 'Manufacturer', 'Wholesaler', 'Retailer'];
    const rows = v.map((sell, i) => { const buy = i ? v[i - 1] : 0, out = sell * r / 100, itc = buy * r / 100; return [names[i], R0(buy), R0(sell), R2(out), R2(itc), R2(out - itc), R0(sell - buy)]; });
    const tot = v.reduce((s, x, i) => s + (x - (i ? v[i - 1] : 0)) * r / 100, 0);
    $('#chOut').innerHTML = table(['Stage', 'Buys at', 'Sells at', 'Output GST', 'ITC', 'Pays to govt.', 'Value added'], rows, {firstTxt:true, total:['Government collects', '', '', '', '', R2(tot), '']}) + `<p class="note">Customer pays ${R0(v[3])} + ${R2(v[3] * r / 100)} = ${R2(v[3] * (1 + r / 100))} and gets no credit: the whole ${R2(v[3] * r / 100)} = ${r}% of the final price is borne by the consumer. Without ITC, tax would be charged on tax at every stage (the cascading effect).</p>`; };
  $$('.chV').forEach(i => i.oninput = chain); $('#chR').oninput = chain; chain();
};

RT.itc = () => `
 <section class="panel"><h2>Input Tax Credit set-off</h2>
  <p class="big-idea"><b>Big idea:</b> IGST credit is the master key: it pays IGST first, then CGST, then SGST. CGST credit pays CGST, then IGST. SGST credit pays SGST, then IGST. <b>CGST and SGST credits never cross.</b> Whatever liability is left is paid in cash.</p>
  <div class="grid2"><div class="calc"><div class="lbl">Input tax credit (on purchases)</div>${['IGST', 'CGST', 'SGST'].map(k => `<label class="ctrl">${k} ₹ <input type="number" id="ic${k}" value="${k === 'IGST' ? 36000 : 0}" style="width:120px"></label>`).join('')}</div>
   <div class="calc"><div class="lbl">Output tax liability (on sales)</div>${['IGST', 'CGST', 'SGST'].map(k => `<label class="ctrl">${k} ₹ <input type="number" id="il${k}" value="${k === 'IGST' ? 0 : 22500}" style="width:120px"></label>`).join('')}</div></div>
  <div class="actions">${[['Book Ex 5 (Punjab)', '36000 0 0 0 22500 22500'], ['Rapid Cart', '108000 0 0 60000 72000 72000'], ['CGST surplus trap', '0 10000 2000 0 6000 8000'], ['All three credits', '20000 15000 5000 10000 30000 25000']].map(([n, v]) => `<button class="btn small" data-ip="${v}">${n}</button>`).join('')}</div>
  <div id="iOut"></div></section>`;
AT.itc = () => {
  const ks = ['IGST', 'CGST', 'SGST'];
  const run = () => { const cr = {}, li = {}; ks.forEach(k => { cr[k] = +$('#ic' + k).value || 0; li[k] = +$('#il' + k).value || 0; }); const r = itcCalc(cr, li);
    $('#iOut').innerHTML = `<ol class="steps">${r.log.length ? r.log.map(l => `<li>Use ${l}</li>`).join('') : '<li>No credit can be used.</li>'}</ol>
     <div class="stats-row">${ks.map(k => `<div class="stat ${r.cash[k] ? 'acc' : ''}"><span>${k} cash payable</span><b>${R0(r.cash[k])}</b></div>`).join('')}<div class="stat"><span>Credit carried forward</span><b>${R0(r.left.IGST + r.left.CGST + r.left.SGST)}</b></div></div>
     ${r.left.CGST && r.cash.SGST ? `<p class="trap">Notice: ${R0(r.left.CGST)} of CGST credit is left unused while ${R0(r.cash.SGST)} of SGST is paid in cash. CGST credit cannot pay SGST.</p>` : ''}`; };
  ks.forEach(k => { $('#ic' + k).oninput = run; $('#il' + k).oninput = run; });
  $$('[data-ip]').forEach(b => b.onclick = () => { const v = b.dataset.ip.split(' '); ks.forEach((k, i) => { $('#ic' + k).value = v[i]; $('#il' + k).value = v[i + 3]; }); run(); });
  run();
};

RT.it = () => `
 <section class="panel"><h2>Income tax calculator: new regime FY 2025-26</h2>
  <p class="big-idea"><b>Big idea:</b> the rate rises by 5% every ₹4 lakh, but each rate applies only to the rupees inside its slab. Up to ₹12 lakh taxable, rebate 87A cancels the tax. Just above ₹12 lakh, marginal relief caps the tax at the amount above ₹12 lakh, so earning ₹1 more never costs more than ₹1.</p>
  <div class="ctrl"><label>Salary ₹ <input type="number" id="iS" value="1300000" style="width:130px"></label><label>Interest / dividends ₹ <input type="number" id="iO" value="0" style="width:120px"></label><label>Rent / professional ₹ <input type="number" id="iP" value="0" style="width:120px"></label></div>
  <div class="actions">${[['Ex 6 Sharma', '1000000 0 0'], ['Ex 7 Priya', '1300000 0 0'], ['Ex 8 Gupta', '950000 200000 0'], ['Malhotra (surcharge)', '5800000 330000 0'], ['Mrs Sharma (no salary)', '0 55000 1480000'], ['₹12.75 L salary', '1275000 0 0']].map(([n, v]) => `<button class="btn small" data-itp="${v}">${n}</button>`).join('')}</div>
  <div class="grid2"><div id="itSteps"></div><div id="itTbl"></div></div>
  <div id="itChart"></div></section>`;
AT.it = () => {
  const run = () => { const sal = +$('#iS').value || 0, o = (+$('#iO').value || 0) + (+$('#iP').value || 0), oth = o ? [['other income', o]] : [];
    const {c, st} = itSteps(sal, oth);
    $('#itSteps').innerHTML = `<ol class="steps">${st.map((s, i) => `<li class="${i === st.length - 1 ? 'final' : ''}">${s}</li>`).join('')}</ol>`;
    $('#itTbl').innerHTML = table(['Slab', 'Rate', 'Income in slab', 'Tax'], SLABS.map(([hi, r], i) => { const lo = i ? SLABS[i - 1][0] : 0, amt = Math.max(0, Math.min(c.taxable, hi) - lo); return [`${fmt(lo / 1e5, 0)}–${isFinite(hi) ? fmt(hi / 1e5, 0) + ' L' : '…'}`, r + '%', amt ? R0(amt) : '—', amt ? R0(amt * r / 100) : '—']; }), {firstTxt:true, total:['Slab tax', '', R0(c.taxable), R0(c.slab)]}) + `<div class="stats-row"><div class="stat"><span>Taxable</span><b>${R0(c.taxable)}</b></div><div class="stat acc"><span>Total tax</span><b>${R0(c.total)}</b></div><div class="stat"><span>Effective rate</span><b>${c.taxable ? pct(c.total / (sal + o) * 100) : '0%'}</b></div></div>`;
    const pts = [], pn = []; for (let t = 0; t <= 2600000; t += 10000){ pts.push([t / 1e5, itCalc(0, t).total / 1e3]); pn.push([t / 1e5, slabTax(t).tax * 1.04 / 1e3]); }
    $('#itChart').innerHTML = `<h3>Tax (₹ thousand) against taxable income (₹ lakh)</h3>` + lineChart([{pts:pn, color:'var(--muted)', dash:'5 4'}, {pts, color:'var(--accent)'}, {pts:[[c.taxable / 1e5, Math.min(c.total / 1e3, 400)]], color:'var(--a1)', dots:true}], {xl:'taxable income (₹ lakh)', y1:400, aria:'tax curve'}) + `<p class="note"><span style="color:var(--accent)">― actual tax</span> · <span style="color:var(--muted)">- - slab tax without rebate or relief</span> · <span style="color:var(--a1)">● you</span></p><p class="note">The flat zero up to 12 L is rebate 87A. Just after 12 L the blue line rises at 45° (marginal relief: extra tax = extra income) until it meets the slab-tax line near ₹12.7 lakh.</p>`; };
  ['#iS', '#iO', '#iP'].forEach(x => $(x).oninput = run);
  $$('[data-itp]').forEach(b => b.onclick = () => { const [s, o, p] = b.dataset.itp.split(' '); $('#iS').value = s; $('#iO').value = o; $('#iP').value = p; run(); });
  run();
};

const BILLP = {
 'Book Ex 9 (electricity)':{kind:'elec', units:450, slabs:[[200, 3], [400, 4.5], [Infinity, 7]], fixed:[{lab:'Fixed charge', amt:100}], extras:[{lab:'Electricity duty', pct:5, base:'E'}]},
 'Book Ex 10 (Delhi)':{kind:'elec', units:890, slabs:EL.s, fixed:[{lab:'Fixed 8 kW × ₹100', amt:800}], extras:[{lab:'Surcharge', pct:8, base:'FE'}, {lab:'Energy tax', pct:5, base:'FE'}]},
 'CYP Gurugram':{kind:'elec', prev:1895, cur:2565, slabs:[[150, 4.5], [250, 5.25], [500, 6.3], [800, 7.1]], fixed:[{lab:'Fixed 4 kW × ₹75', amt:300}], extras:[{lab:'Duty per unit', perUnit:0.1, base:'U'}], arrears:500},
 'Book Ex 11 (water, Alwar)':{kind:'water', units:205, slabs:[[8, 1.89], [15, 2.42], [40, 4.84], [Infinity, 6.05]], fixed:[{lab:'Fixed charge', amt:30.25}, {lab:'Meter rent', amt:42}], extras:[{lab:'Sewerage', pct:20, base:'E'}]},
 'CYP Jaipur (water + arrears)':{kind:'water', units:62, slabs:[[10, 5.5], [25, 11], [50, 20], [Infinity, 32]], fixed:[{lab:'Fixed charge', amt:75}], extras:[{lab:'Sewerage', pct:65, base:'E'}, {lab:'GST', pct:5, base:'SUB'}], arrears:580, latePct:3},
 'Book Ex 12 (PNG)':{kind:'png', units:69, slabs:[[45, 29.5], [Infinity, 42.61]], fixed:[{lab:'Fixed (10% of consumption)', pctE:10}], extras:[{lab:'GST', pct:5, base:'SUB'}]},
};
let BC = JSON.parse(JSON.stringify(BILLP['Book Ex 9 (electricity)'], (k, v) => v === Infinity ? 'Inf' : v));
const fixInf = o => JSON.parse(JSON.stringify(o), (k, v) => v === 'Inf' ? Infinity : v);
RT.bill = () => `
 <section class="panel" id="billWrap"><h2>Bill builder: electricity, water, PNG</h2>
  <p class="big-idea"><b>Big idea:</b> a slab (telescopic) tariff charges each block of units at its own rate. The energy charge is the area under the staircase. Then add fixed charges and percentages on the base the question names: energy only, fixed + energy, or the whole current bill.</p>
  <div class="actions">${Object.keys(BILLP).map(k => `<button class="btn small" data-bp="${k}">${k}</button>`).join('')}</div>
  <div class="ctrl"><label>Units used <input type="number" id="bU" style="width:90px"></label><span class="note" id="bUnit"></span></div>
  <div class="grid2"><div><div class="lbl">Slabs (upper limit, ₹ per unit)</div><div id="bSl"></div><div class="actions"><button class="btn small" id="bAddS">+ slab</button></div>
   <div class="lbl" style="margin-top:8px">Fixed charges</div><div id="bFx"></div><div class="actions"><button class="btn small" id="bAddF">+ fixed charge</button></div>
   <div class="lbl" style="margin-top:8px">Add-ons (% of a base)</div><div id="bEx"></div><div class="actions"><button class="btn small" id="bAddE">+ add-on</button></div>
   <div class="ctrl" style="margin-top:8px"><label>Arrears ₹ <input type="number" id="bAr" style="width:90px"></label><label>late % <input type="number" id="bLt" style="width:70px"></label></div></div>
  <div><div id="bOut"></div></div></div></section>`;
AT.bill = () => {
  const draw = () => { const b = fixInf(BC); if (b.units == null) b.units = b.cur - b.prev; $('#bU').value = b.units; $('#bUnit').textContent = UNIT[b.kind || 'elec'];
    $('#bSl').innerHTML = b.slabs.map(([hi, r], i) => `<div class="ctrl"><label>up to <input type="text" class="sH inp" data-i="${i}" value="${isFinite(hi) ? hi : 'above'}" style="width:70px"></label><label>₹ <input type="number" class="sR" data-i="${i}" value="${r}" step="any" style="width:70px"></label><button class="btn small" data-delS="${i}">✕</button></div>`).join('');
    $('#bFx').innerHTML = (b.fixed || []).map((f, i) => `<div class="ctrl"><input class="inp fL" data-i="${i}" value="${f.lab}" style="width:180px"><label>${f.pctE != null ? '% of energy' : '₹'} <input type="number" class="fV" data-i="${i}" value="${f.pctE != null ? f.pctE : f.amt}" step="any" style="width:80px"></label><button class="btn small" data-delF="${i}">✕</button></div>`).join('') || '<p class="note">none</p>';
    $('#bEx').innerHTML = (b.extras || []).map((e, i) => `<div class="ctrl"><input class="inp eL" data-i="${i}" value="${e.lab}" style="width:140px"><label>${e.perUnit != null ? '₹/unit' : '%'} <input type="number" class="eV" data-i="${i}" value="${e.perUnit != null ? e.perUnit : e.pct}" step="any" style="width:70px"></label>${e.perUnit != null ? '' : `<select class="eB" data-i="${i}"><option value="E" ${e.base === 'E' ? 'selected' : ''}>of energy</option><option value="FE" ${e.base === 'FE' ? 'selected' : ''}>of fixed + energy</option><option value="SUB" ${e.base === 'SUB' ? 'selected' : ''}>of subtotal so far</option></select>`}<button class="btn small" data-delE="${i}">✕</button></div>`).join('') || '<p class="note">none</p>';
    $('#bAr').value = b.arrears || 0; $('#bLt').value = b.latePct || 0;
    calc(); };
  const calc = () => { const b = fixInf(BC); b.units = +$('#bU').value; delete b.prev; delete b.cur; const {c, st} = billSteps(b);
    const mx = Math.max(c.units, 1), W = 420, H = 180, maxR = Math.max(...b.slabs.map(s => s[1])), X = u => 30 + u / mx * (W - 40), Y = r => H - 24 - r / maxR * (H - 40);
    let g = `<line class="axis" x1="30" x2="${W - 10}" y1="${H - 24}" y2="${H - 24}"/>`; c.rows.forEach((r, i) => g += `<rect x="${X(r.from)}" y="${Y(r.rate)}" width="${X(r.to) - X(r.from)}" height="${H - 24 - Y(r.rate)}" style="fill:var(--a${i % 3 + 1});fill-opacity:.25;stroke:var(--a${i % 3 + 1})"/><text x="${(X(r.from) + X(r.to)) / 2}" y="${Y(r.rate) - 4}" text-anchor="middle">₹${fmt(r.rate, 2)}</text><text x="${(X(r.from) + X(r.to)) / 2}" y="${(Y(r.rate) + H - 24) / 2 + 4}" text-anchor="middle" style="fill:var(--ink)">${fmt(r.amt, 0)}</text><text x="${X(r.to)}" y="${H - 8}" text-anchor="middle">${r.to}</text>`);
    $('#bOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="slab staircase">${g}</svg><p class="note">Energy charge = area of the staircase = ${R2(c.E)}.</p><ol class="steps">${st.map((s, i) => `<li class="${i === st.length - 1 ? 'final' : ''}">${s}</li>`).join('')}</ol>`; };
  const sync = () => { const b = BC; b.units = +$('#bU').value; delete b.prev; delete b.cur;
    $$('.sH').forEach(i => { const v = i.value.trim(); b.slabs[+i.dataset.i][0] = /^\d/.test(v) ? +v : 'Inf'; }); $$('.sR').forEach(i => b.slabs[+i.dataset.i][1] = +i.value);
    $$('.fL').forEach(i => b.fixed[+i.dataset.i].lab = i.value); $$('.fV').forEach(i => { const f = b.fixed[+i.dataset.i]; if (f.pctE != null) f.pctE = +i.value; else f.amt = +i.value; });
    $$('.eL').forEach(i => b.extras[+i.dataset.i].lab = i.value); $$('.eV').forEach(i => { const e = b.extras[+i.dataset.i]; if (e.perUnit != null) e.perUnit = +i.value; else e.pct = +i.value; }); $$('.eB').forEach(s => b.extras[+s.dataset.i].base = s.value);
    b.arrears = +$('#bAr').value || 0; b.latePct = +$('#bLt').value || 0; calc(); };
  $('#billWrap').addEventListener('input', e => { if (e.target.closest('#bSl,#bFx,#bEx') || ['bU', 'bAr', 'bLt'].includes(e.target.id)) sync(); });
  $('#billWrap').addEventListener('change', e => { if (e.target.classList.contains('eB')) sync(); });
  $('#billWrap').addEventListener('click', e => { const t = e.target;
    if (t.dataset.bp){ BC = JSON.parse(JSON.stringify(BILLP[t.dataset.bp], (k, v) => v === Infinity ? 'Inf' : v)); draw(); }
    if (t.id === 'bAddS'){ BC.slabs.splice(BC.slabs.length - 1, 0, [(BC.slabs.length > 1 ? +BC.slabs[BC.slabs.length - 2][0] : 0) + 100, BC.slabs[BC.slabs.length - 1][1]]); draw(); }
    if (t.id === 'bAddF'){ (BC.fixed = BC.fixed || []).push({lab:'Meter rent', amt:50}); draw(); }
    if (t.id === 'bAddE'){ (BC.extras = BC.extras || []).push({lab:'Duty', pct:5, base:'E'}); draw(); }
    if (t.dataset.dels != null){ if (BC.slabs.length > 1){ BC.slabs.splice(+t.dataset.dels, 1); BC.slabs[BC.slabs.length - 1][0] = 'Inf'; } draw(); }
    if (t.dataset.delf != null){ BC.fixed.splice(+t.dataset.delf, 1); draw(); }
    if (t.dataset.dele != null){ BC.extras.splice(+t.dataset.dele, 1); draw(); } });
  draw();
};

RT.which = () => `<section class="panel"><h2>Which GST? Direct or indirect?</h2><div class="actions"><button class="btn small sel" data-tkd="gst">CGST + SGST or IGST?</button><button class="btn small" data-tkd="tax">Direct or indirect?</button></div><div id="tk"></div></section>`;
AT.which = () => { $$('[data-tkd]').forEach(b => b.onclick = () => { TKD = b.dataset.tkd; $$('[data-tkd]').forEach(x => x.classList.toggle('sel', x === b)); tkStart(); }); tkStart(); };
function tkStart(){ TKO = shuffle(TR14[TKD].items.map((_, k) => k)); TKI = 0; TKS = {right:0, done:0, streak:0}; tkRender(); }
function tkRender(){
  const box = $('#tk'); if (!box) return; const D = TR14[TKD];
  if (TKI >= TKO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${TKS.right}/${TKS.done}.</b></div><div class="actions"><button class="btn primary" id="tkAgain">Play again</button></div>`; $('#tkAgain').onclick = tkStart; return; }
  const [q] = D.items[TKO[TKI]];
  box.innerHTML = `<div class="actions"><span class="badge">${TKI + 1} / ${D.items.length}</span><span class="badge ok">Correct: ${TKS.right}</span><span class="badge big">Streak: ${TKS.streak}</span></div><p style="font-size:19px">${q}</p><div class="actions">${D.opts.map((o, k) => `<button class="btn tko" data-k="${k}">${o}</button>`).join('')}</div><div id="tkWhy"></div>`;
  $$('.tko', box).forEach(b => b.onclick = () => { if ($('#tkWhy').innerHTML) return; const [, a, why] = D.items[TKO[TKI]], k = +b.dataset.k; TKS.done++;
    if (k === a){ TKS.right++; TKS.streak++; b.classList.add('sel'); } else { TKS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.tko[data-k="${a}"]`, box).classList.add('sel'); }
    $('#tkWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${D.opts[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="tkNext">Next</button></div>`;
    $('#tkNext').onclick = () => { TKI++; tkRender(); }; });
}

let EXF14 = 'all';
RT.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX14.length} questions from the CBSE book. Type rupee answers with or without ₹ and commas.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS14)].map(([k, v]) => `<button class="btn small ${EXF14 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS14).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX14.filter(e => EXF14 === 'all' || e.topic === EXF14).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS14[e.topic]}, e)))).join('')}</div>`;
AT.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF14 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx14(b.dataset.gen), {fresh:true})));
};
RT.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AT.quiz = () => quizStart();
RT.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Rule'], [['GST', 'GST = rate × value; invoice = value + GST'], ['Intra-state', 'CGST = SGST (or UTGST) = GST/2'], ['Inter-state', 'IGST = full rate (CGST rate + SGST rate)'], ['Inclusive price', 'price before GST = inclusive × 100/(100 + r)'], ['Net GST', 'output tax − input tax credit = rate × value added'], ['ITC order', 'IGST → IGST, CGST, SGST · CGST → CGST, IGST · SGST → SGST, IGST · CGST ✕ SGST'], ['Taxable income', 'gross − ₹75,000 (on salary only)'], ['Slabs', '0–4 L nil · 4–8 L 5% · 8–12 L 10% · 12–16 L 15% · 16–20 L 20% · 20–24 L 25% · above 30%'], ['Rebate 87A', 'taxable ≤ ₹12 L ⇒ rebate up to ₹60,000 ⇒ tax 0'], ['Marginal relief', 'just above 12 L: tax = min(slab tax, income − 12 L)'], ['Surcharge', '10% > 50 L · 15% > 1 Cr · 25% > 2 Cr (of tax)'], ['Cess', '4% of (tax + surcharge)'], ['Electricity', 'fixed + energy (slabs) + surcharge/duty (on stated base) + arrears'], ['Water', 'fixed/meter rent + volumetric (slabs) + sewerage (% of volumetric)'], ['PNG', 'fixed + consumption (slabs, SCM) + GST + late charge']], {txt:true})}
  <div class="formula"><span class="f">Tax on full slabs: 4–8 L ₹20,000 · 8–12 L ₹40,000 · 12–16 L ₹60,000 · 16–20 L ₹80,000 · 20–24 L ₹1,00,000</span><span class="f">Tax at 12 L = 60,000 · 16 L = 1,20,000 · 24 L = 3,00,000</span></div></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>CGST + SGST on an inter-state sale, or IGST on an intra-state one. Forgetting to halve the rate.</li><li>Taking r% of an inclusive price.</li><li>Using CGST credit for SGST (or the reverse); not using IGST credit first.</li>
  <li>Standard deduction on interest/rent/professional income; rebate when taxable &gt; 12 L; cess on tax only (it is on tax + surcharge).</li>
  <li>Charging all units at the top slab rate; using a meter reading instead of the difference; percentage on the wrong base.</li><li>Units: electricity kWh, water kL (m³), PNG SCM.</li>
  <li>Book slips: ₹1.5 crore example (slab tax is ₹40,80,000, total ₹48,79,680); Case Q20 Mr Sharma ₹1,34,160 (not 1,59,900); Jaipur water ₹2,588.83 (not 2,099.40); A–R Q24 answer (d).</li></ul></section>`;

LAB.examples = EX14;
