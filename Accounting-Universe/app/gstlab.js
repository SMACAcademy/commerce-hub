/* Accounting Universe — GST Lab (Chapter 12).
   Explore: an invoice calculator (list price, trade discount, freight in the invoice, rate, seller and buyer places → the type of
   GST, the tax and both journal entries); the set-off of input tax credit in the textbook order; and a supply chain showing that
   each dealer pays only on the value added. Which GST?: a trainer on the type of GST (places) and on input tax credit.
   Problems: the notes' Illustrations 1–5 and endless months (AU.gen.gstCase). Every figure comes from AU.gst. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, G = AU.gen, KEY = 'au:gstlab', rs = v => AU.money.rs(v);
  let st = Object.assign({tab: 'explore', mode: 'classic', cur: 0, level: 'M', seed: 1, pts: {}, endless: {solved: 0, stars: 0},
    inv: {list: '80000', td: '10', extra: '2000', rate: '18', from: 'Chennai', to: 'Madurai'},
    so: {iI: '72000', iC: '10800', iS: '10800', oI: '54000', oC: '22500', oS: '22500'},
    ch: {v0: '100000', v1: '130000', v2: '150000', p0: 'Chennai', p1: 'Coimbatore', p2: 'Mysuru', p3: 'Mysuru', rate: '18'},
    wb: {round: 1, i: 0, right: 0, done: 0, streak: 0, best: 0}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0}, st.endless);
  const save = () => UI.store.set(KEY, st);
  const LV = {E: 'Easy', M: 'Medium', H: 'Hard'}, PL = () => P.GST_PLACES, place = c => PL().find(x => x[0] === c) || PL()[0];
  const MN = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const md = d => `${MN[Number(d.slice(5, 7))]} ${Number(d.slice(8))}`;
  const num = v => { try { return rs(String(v).replace(/[^\d.]/g, '') || '0'); } catch (e) { return 0; } };
  const TX = ['C', 'S', 'I'];
  let pb = null, sol = null, ans = {}, first = null, tried = false, done = false, hints = 0, got = 0, msg = '', wbPick = null;

  /* ---------- renderers ---------- */
  function journalHTML(entries) {
    if (!entries.length) return '<p class="note">No entries.</p>';
    const tot = entries.reduce((t, e) => t + e.lines.filter(l => l.side === 'dr').reduce((a, l) => a + l.amt, 0), 0);
    return `<div class="tw"><table class="jt"><thead><tr><th>Date</th><th>Particulars</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>${entries.map(e => `<tbody>${e.lines.filter(l => l.side === 'dr').map((l, i) => `<tr><td>${i || !e.date ? '' : UI.dm(e.date)}</td><td>${esc(l.acc)} <span class="dr">Dr.</span></td><td class="r num">${F(l.amt)}</td><td></td></tr>`).join('')}${e.lines.filter(l => l.side === 'cr').map(l => `<tr><td></td><td class="to">To ${esc(l.acc)}</td><td></td><td class="r num">${F(l.amt)}</td></tr>`).join('')}<tr class="nar"><td></td><td colspan="3">(Being ${esc(e.narration)})</td></tr></tbody>`).join('')}
      ${entries.length > 1 ? `<tbody><tr class="tot"><td></td><td>Total</td><td class="r num">${F(tot)}</td><td class="r num">${F(tot)}</td></tr></tbody>` : ''}</table></div>`;
  }
  /** the GST accounts of a month, balanced at its end */
  function gstLedgers(r) {
    const accs = [...new Set(r.all.flatMap(e => e.lines.map(l => l.acc)).filter(a => /^(Input|Output) /.test(a)))];
    return accs.map(acc => {
      const dr = [], cr = [];
      r.all.forEach(e => e.lines.filter(l => l.acc === acc).forEach(l => { const o = e.lines.filter(x => x.side !== l.side).map(x => x.acc).join(', ');
        (l.side === 'dr' ? dr : cr).push({date: e.date, p: (l.side === 'dr' ? 'To ' : 'By ') + o, amt: l.amt}); }));
      const sum = a => a.reduce((t, x) => t + x.amt, 0), close = sum(dr) - sum(cr);
      if (close > 0) cr.push({date: r.spec.end, p: 'By Balance c/d', amt: close}); if (close < 0) dr.push({date: r.spec.end, p: 'To Balance c/d', amt: -close});
      const n = Math.max(dr.length, cr.length), cell = x => x ? `<td>${x.date ? UI.dm(x.date) : ''}</td><td>${esc(x.p)}</td><td class="r num">${F(x.amt)}</td>` : '<td></td><td></td><td></td>';
      let body = ''; for (let i = 0; i < n; i++) body += `<tr>${cell(dr[i])}${cell(cr[i]).replace('<td>', '<td class="mid">')}</tr>`;
      const t = Math.max(sum(dr), sum(cr));
      return `<div class="tacc full dep"><div class="cap"><span>Dr.</span><span>${esc(acc.replace(' A/c', ' Account'))}</span><span>Cr.</span></div><div class="tw"><table><thead><tr><th>Date</th><th>Particulars</th><th class="r">₹</th><th class="mid">Date</th><th>Particulars</th><th class="r">₹</th></tr></thead><tbody>${body}<tr class="tot"><td></td><td></td><td class="r num">${F(t)}</td><td class="mid"></td><td></td><td class="r num">${F(t)}</td></tr>${close ? `<tr><td></td><td>${close > 0 ? 'To Balance b/d' : ''}</td><td class="r num">${close > 0 ? F(close) : ''}</td><td class="mid"></td><td>${close < 0 ? 'By Balance b/d' : ''}</td><td class="r num">${close < 0 ? F(-close) : ''}</td></tr>` : ''}</tbody></table></div></div>`;
    }).join('');
  }
  function stepsHTML(steps, N) {
    if (!steps.length) return '<p class="note">No credit to set off.</p>';
    return `<div class="tw"><table class="sot"><thead><tr><th>Step</th><th>Credit used</th><th>Against</th><th class="r">₹</th><th class="r">Credit left</th><th class="r">Liability left</th></tr></thead><tbody>${steps.map((s, i) => `<tr><td>${i + 1}</td><td>Input ${N[s.credit]}</td><td>Output ${N[s.against]}</td><td class="r num">${F(s.amt)}</td><td class="r num">${N[s.credit]} ${F(s.creditLeft)}</td><td class="r num">${N[s.against]} ${F(s.dueLeft)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function positionHTML(r) {
    const N = r.names;
    return `<div class="tw"><table class="gpos"><thead><tr><th></th>${TX.map(k => `<th class="r">${N[k]} ₹</th>`).join('')}</tr></thead><tbody>
      <tr><td>Output tax (net of sales returns)</td>${TX.map(k => `<td class="r num">${F(r.output[k])}</td>`).join('')}</tr>
      <tr><td>Input tax credit (net of returns and reversals)</td>${TX.map(k => `<td class="r num">${F(r.input[k])}</td>`).join('')}</tr>
      <tr class="tot"><td>Paid in cash after set-off</td>${TX.map(k => `<td class="r num">${F(r.pay[k])}</td>`).join('')}</tr>
      <tr><td>Credit carried forward (current asset)</td>${TX.map(k => `<td class="r num">${F(r.carry[k])}</td>`).join('')}</tr></tbody></table></div>`;
  }
  const typeOf = (a, b) => (a[1] !== b[1] ? 'inter' : a[2] === 'U' ? 'ut' : 'intra');
  const TYPE_TXT = {intra: 'CGST + SGST', ut: 'CGST + UTGST', inter: 'IGST'};
  const placeSel = (id, v) => `<select id="${id}">${PL().map(x => `<option value="${esc(x[0])}" ${x[0] === v ? 'selected' : ''}>${esc(x[0])}${x[0] === x[1] ? '' : ' — ' + esc(x[1])}${x[2] === 'U' ? ' (UT)' : x[2] === 'L' ? ' (UT, own legislature)' : ''}</option>`).join('')}</select>`;

  /* ---------- Explore ---------- */
  function explore() {
    const v = st.inv, a = place(v.from), b = place(v.to), type = typeOf(a, b), rate = Number(v.rate) || 0;
    const inv = AU.gst.invoice({list: num(v.list), td: Number(v.td) || 0, extra: num(v.extra), rate, type: type === 'inter' ? 'inter' : 'intra'});
    const S = type === 'ut' ? 'UTGST' : 'SGST', N = {C: 'CGST', S, I: 'IGST'};
    const lines = (pre, side) => TX.filter(k => inv.tax[k]).map(k => ({acc: `${pre} ${N[k]} A/c`, side, amt: inv.tax[k]}));
    const buyer = [{date: '', lines: [{acc: 'Purchases A/c', side: 'dr', amt: inv.taxable}, ...lines('Input', 'dr'), {acc: 'Seller (supplier) A/c', side: 'cr', amt: inv.total}], narration: 'goods purchased on credit — in the buyer’s books'}];
    const seller = [{date: '', lines: [{acc: 'Buyer (customer) A/c', side: 'dr', amt: inv.total}, {acc: 'Sales A/c', side: 'cr', amt: inv.taxable}, ...lines('Output', 'cr')], narration: 'goods sold on credit — in the seller’s books'}];
    const why = type === 'inter' ? `${esc(a[1])} → ${esc(b[1])}: different States/UTs — an <b>inter-State</b> supply → <b>IGST</b> at the full rate.` : type === 'ut' ? `Both in ${esc(a[1])}, a Union Territory without its own legislature → <b>CGST + UTGST</b> at half the rate each.` : `Both in ${esc(a[1])}${a[2] === 'L' ? ' (a UT with its own legislature, so it levies SGST)' : ''} → <b>intra-State</b> → <b>CGST + SGST</b> at half the rate each.`;
    return `<section class="panel"><h2>Invoice calculator</h2>
      <div class="form dxf">
        <label>List price (₹)<input id="ivList" inputmode="decimal" value="${esc(v.list)}"></label><label>Trade discount (%)<input id="ivTd" inputmode="decimal" value="${esc(v.td)}"></label>
        <label>Freight / packing in the invoice (₹)<input id="ivExtra" inputmode="decimal" value="${esc(v.extra)}"></label>
        <label>GST rate<select id="ivRate">${[0, 5, 18, 40, 12, 28].map(x => `<option value="${x}" ${Number(v.rate) === x ? 'selected' : ''}>${x}%${x === 12 || x === 28 ? ' (older papers)' : ''}</option>`).join('')}</select></label>
        <label>Seller in${placeSel('ivFrom', v.from)}</label><label>Buyer (place of supply)${placeSel('ivTo', v.to)}</label></div>
      <p class="msg ok">${why}</p>
      <div class="kpis"><div class="kpi"><small>Taxable value</small><b>${F(inv.taxable)}</b><i>${F(inv.list)} − ${F(inv.tdAmt)} + ${F(inv.taxable - inv.list + inv.tdAmt)}</i></div>
        ${TX.filter(k => inv.tax[k] || (type === 'inter' ? k === 'I' : k !== 'I')).map(k => `<div class="kpi"><small>${N[k]} @ ${type === 'inter' ? rate : rate / 2}%</small><b>${F(inv.tax[k])}</b><i>${k === 'I' ? 'to the Centre, shared with the State of consumption' : k === 'C' ? 'to the Centre' : 'to the ' + (type === 'ut' ? 'UT' : 'State')}</i></div>`).join('')}
        <div class="kpi"><small>Invoice total</small><b>${F(inv.total)}</b><i>taxable value + GST</i></div></div>
      <p class="note">Trade discount is deducted before GST and never recorded in the books; freight or packing charged in the invoice is part of the value, so GST is charged on it too.</p>
      <div class="tg"><div><h4>In the buyer’s books</h4>${journalHTML(buyer)}</div><div><h4>In the seller’s books</h4>${journalHTML(seller)}</div></div></section>
      ${setoffPanel()}${chainPanel()}`;
  }
  function setoffPanel() {
    const v = st.so, inp = {I: num(v.iI), C: num(v.iC), S: num(v.iS)}, out = {I: num(v.oI), C: num(v.oC), S: num(v.oS)}, r = AU.gst.setoff(inp, out), N = {C: 'CGST', S: 'SGST', I: 'IGST'};
    const f = (id, l) => `<label>${l}<input data-so="${id}" inputmode="decimal" value="${esc(v[id])}"></label>`;
    const paid = r.pay.C + r.pay.S + r.pay.I;
    return `<section class="panel"><h2>Set-off of input tax credit</h2>
      <p class="note"><b>IGST credit first</b>: against Output IGST, then CGST, then SGST. Then CGST credit against CGST, then IGST; SGST credit against SGST, then IGST. <b>CGST and SGST never cross.</b> What is left of the tax is paid in cash; what is left of the credit is carried forward.</p>
      <div class="form so6">${f('iI', 'Input IGST')}${f('iC', 'Input CGST')}${f('iS', 'Input SGST')}${f('oI', 'Output IGST')}${f('oC', 'Output CGST')}${f('oS', 'Output SGST')}</div>
      ${stepsHTML(r.steps, N)}
      <div class="kpis">${TX.map(k => `<div class="kpi"><small>${N[k]} paid in cash</small><b>${F(r.pay[k])}</b><i>${r.carry[k] ? `credit carried forward ${F(r.carry[k])}` : 'no credit left'}</i></div>`).join('')}</div>
      ${journalHTML([...r.entries.map(e => Object.assign({date: ''}, e)), ...(paid ? [{date: '', lines: [...TX.filter(k => r.pay[k]).map(k => ({acc: `Output ${N[k]} A/c`, side: 'dr', amt: r.pay[k]})), {acc: 'Bank A/c', side: 'cr', amt: paid}], narration: 'net GST liability paid'}] : [])])}</section>`;
  }
  function chainPanel() {
    const v = st.ch, pls = [v.p0, v.p1, v.p2, v.p3].map(place), rate = Number(v.rate) || 18;
    const stages = [0, 1, 2].map(i => ({from: pls[i][1], to: pls[i + 1][1], value: num(v['v' + i])}));
    let r = null, err = '';
    try { if (stages.some((s, i) => i && s.value < stages[i - 1].value)) throw new Error('Each dealer should sell for at least what he paid.'); r = AU.gst.chain(stages, rate); } catch (e) { err = e.message; }
    const who = ['Manufacturer', 'Wholesaler', 'Retailer'], N = {C: 'CGST', S: 'SGST', I: 'IGST'}, tx = t => TX.filter(k => t[k]).map(k => `${N[k]} ${F(t[k])}`).join(' + ') || '—';
    return `<section class="panel"><h2>A supply chain — who pays what</h2>
      <div class="chain">${[0, 1, 2, 3].map(i => `<label>${['Manufacturer in', 'Wholesaler in', 'Retailer in', 'Consumer in'][i]}${placeSel('chP' + i, v['p' + i])}</label>${i < 3 ? `<label>sells for (₹)<input data-ch="v${i}" inputmode="decimal" value="${esc(v['v' + i])}"></label>` : ''}`).join('')}</div>
      ${err ? `<div class="msg err">${esc(err)}</div>` : `<div class="tw"><table class="ctab"><thead><tr><th>Dealer</th><th>Sale</th><th class="r">Output tax</th><th class="r">Input credit</th><th class="r">Paid in cash</th><th class="r">Value added</th></tr></thead><tbody>${r.stages.map((s, i) => `<tr><td>${who[i]}</td><td>${esc(s.from)} → ${esc(s.to)} <span class="bkc">${TYPE_TXT[s.type === 'inter' ? 'inter' : 'intra']}</span><br><span class="num">${F(s.value)}</span></td><td class="r">${tx(s.tax)}</td><td class="r">${tx(s.credit)}</td><td class="r num"><b>${F(s.paid)}</b></td><td class="r num">${F(s.added)} × ${rate}% = ${F(Math.round(s.added * rate / 100))}</td></tr>`).join('')}
        <tr class="tot"><td colspan="4">Total GST collected by the Government</td><td class="r num">${F(r.total)}</td><td class="r num">= ${rate}% of ${F(stages[2].value)}</td></tr></tbody></table></div>
      <p class="note">The consumer pays ${F(stages[2].value + r.consumer)}, of which GST is <b>${F(r.consumer)}</b> — exactly what the three dealers paid together. Each paid only on the value he added. Without input credit, tax would be charged on tax at every stage: about <b>${F(r.cascade)}</b> in all (the cascading effect GST removes).</p>`}</section>`;
  }

  /* ---------- Which GST? ---------- */
  function queue() {
    const r = G.rng(900 + st.wb.round), pl = PL(), out = [];
    const itc = P.GST_ITC.slice().sort(() => r() - 0.5);
    for (let i = 0; i < 24; i++) {
      if (i % 3 === 2 && itc.length) { const [q, ok, why] = itc.pop(); out.push({q, opts: [['yes', 'ITC allowed'], ['no', 'No ITC / reversed']], ans: ok ? 'yes' : 'no', why}); continue; }
      let a = pl[Math.floor(r() * pl.length)], b = r() < 0.45 ? pl.filter(x => x[1] === a[1])[Math.floor(r() * pl.filter(x => x[1] === a[1]).length)] : pl[Math.floor(r() * pl.length)];
      const t = typeOf(a, b), what = ['sells goods to', 'supplies goods to', 'sells a machine to'][Math.floor(r() * 3)];
      const why = t === 'inter' ? `${a[1]} and ${b[1]} are different — inter-State → IGST at the full rate.` : t === 'ut' ? `Both in ${a[1]}, a UT without a legislature → CGST + UTGST.` : `Both in ${a[1]}${a[2] === 'L' ? ' — a UT with its own legislature, so SGST (not UTGST)' : ''} → CGST + SGST.`;
      out.push({q: `A dealer in ${a[0]}${a[0] === a[1] ? '' : ` (${a[1]})`} ${what} a buyer in ${b[0]}${b[0] === b[1] ? '' : ` (${b[1]})`}. Which GST is charged?`, opts: [['intra', 'CGST + SGST'], ['ut', 'CGST + UTGST'], ['inter', 'IGST']], ans: t, why});
    }
    return out;
  }
  function which() {
    const w = st.wb, Q = queue();
    if (w.i >= Q.length) return `<section class="panel"><h2>Round ${w.round} finished</h2><p>You got <b>${w.right} of ${w.done}</b> right. Best streak: ${w.best}.</p><div class="row"><button class="btn primary" type="button" id="wbNew">New round ▶</button></div></section>`;
    const x = Q[w.i], pk = wbPick, label = Object.fromEntries(x.opts);
    return `<section class="panel" id="wbBox"><div class="spread"><div><div class="eyebrow">Which GST? · ${w.i + 1} of ${Q.length}</div><h2>${x.opts.length === 2 ? 'Is input tax credit available?' : 'Which GST is charged?'}</h2></div><span class="note" id="wbScore">Right ${w.right} of ${w.done} · streak ${w.streak} · best ${w.best}</span></div>
      <div class="qbox"><p class="qtext dq">${esc(x.q)}</p></div>
      <div class="pk6">${x.opts.map(([v, l]) => `<button type="button" data-k="${v}" class="${pk ? (v === x.ans ? 'good' : v === pk ? 'bad' : '') : ''}" ${pk ? 'disabled' : ''}>${esc(l)}</button>`).join('')}</div>
      ${pk ? `<div class="msg ${pk === x.ans ? 'ok' : 'warn'}"><b>${pk === x.ans ? 'Right.' : `${label[x.ans]}.`}</b> ${esc(x.why)}</div><div class="row"><button class="btn primary" type="button" id="wbNext">Next ▶</button></div>`
        : '<div class="row"><button class="btn small" type="button" id="wbShow">Show the answer</button></div>'}</section>`;
  }

  /* ---------- Problems ---------- */
  function load() {
    if (st.mode === 'classic') { st.cur = Math.max(0, Math.min(P.GST_CASES.length - 1, st.cur)); pb = P.GST_CASES[st.cur]; }
    else { let c = null; for (let s = st.seed; !c && s < st.seed + 10; s++) { c = G.gstCase(st.level, s); if (c) st.seed = s; } pb = c; }
    sol = AU.gst.solveCase(pb); save();
    ans = {}; first = null; tried = false; done = false; hints = 0; got = 0; msg = '';
  }
  const get = (o, path) => path.split('.').reduce((x, k) => x[k], o);
  function fields() {
    if (pb.kind === 'chain') return [...sol.stages.map((s, i) => ({id: 's' + i, label: `GST paid in cash by the ${pb.stages[i].who.split(',')[0].toLowerCase()}`, want: s.paid})), {id: 'tot', label: 'Total GST collected = tax borne by the consumer', want: sol.total}];
    if (pb.ask) return pb.ask.map(([label, path], i) => ({id: 'a' + i, label, want: get(sol, path)}));
    const N = sol.names;
    return [{id: 'out', label: 'Total output tax (all GST charged, net of sales returns)', want: sol.totalOut}, {id: 'in', label: 'Total input tax credit (net of returns and reversals)', want: sol.totalIn},
      ...TX.map(k => ({id: 'p' + k, label: `${N[k]} paid in cash after set-off (0 if none)`, want: sol.pay[k]})),
      {id: 'cf', label: 'Input credit carried forward (0 if none)', want: sol.carry.C + sol.carry.S + sol.carry.I}];
  }
  function statement() {
    if (pb.kind === 'chain') return `${pb.stages.map((s, i) => `${i ? 'The ' + s.who.split(',')[0].toLowerCase() : 'A ' + s.who.split(',')[0].toLowerCase()} in ${esc(s.who.split(', ')[1])} sells the goods to ${esc(s.buyer)} for ₹${F(rs(s.value))}`).join('. ')}. GST ${pb.rate}%. Calculate the GST paid by each and show that the total equals the tax borne by the consumer.`;
    return `<b>${esc(pb.who)}</b>, ${esc(pb.month)}${pb.extra ? ' — ' + esc(pb.extra) : ''}<ol class="tx">${pb.rows.map(x => `<li><b>${md(x.date)}</b> ${esc(x.text)}</li>`).join('')}</ol>${pb.noSetoff ? 'Pass journal entries.' : `Journalise, pass the set-off entries and record the payment of net GST on ${md(sol.spec.end || pb.end)}.`}`;
  }
  function method() {
    if (pb.kind === 'chain') return 'Each dealer: output tax on his sale (CGST + SGST within a State, IGST across States) minus the credit of the tax he paid on his purchase, used in the set-off order. The next dealer’s credit is this dealer’s output tax. Add up what each pays in cash.';
    return 'For each transaction: same State → CGST + SGST (UTGST in a UT without legislature) at half the rate each; different States → IGST. Taxable value = list price − trade discount (+ freight in the invoice). Input tax on goods, expenses and assets is credit; returns and goods taken for drawings or samples reduce it. Output tax on sales is a liability; sales returns reduce it. Then set off: IGST credit first (IGST, CGST, SGST); CGST credit against CGST then IGST; SGST against SGST then IGST; the rest is paid in cash.';
  }
  function working() {
    if (pb.kind === 'chain') return `<p>${sol.stages.map((s, i) => `${pb.stages[i].who.split(',')[0]}: output ${TX.filter(k => s.tax[k]).map(k => `${k === 'I' ? 'IGST' : k === 'C' ? 'CGST' : 'SGST'} ${F(s.tax[k])}`).join(' + ')}`).join(' · ')}</p>`;
    const N = sol.names;
    return `<div class="tw"><table><thead><tr><th>Date</th><th>Kind</th><th class="r">Taxable ₹</th>${TX.map(k => `<th class="r">${N[k]} ₹</th>`).join('')}</tr></thead><tbody>${sol.rows.map(x => `<tr><td>${md(x.date)}</td><td>${esc({purchase: 'purchase → input', sale: 'sale → output', expense: 'expense → input', asset: 'asset → input', purchaseReturn: 'purchase return → less input', salesReturn: 'sales return → less output', drawings: 'drawings → input reversed', samples: 'samples → input reversed', loss: 'loss → input reversed', plain: 'no GST', receipt: 'receipt — GST unchanged'}[x.kind])}</td><td class="r num">${x.taxable ? F(x.taxable) : ''}</td>${TX.map(k => `<td class="r num">${x.tax[k] ? F(x.tax[k]) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function solutionHTML() {
    if (pb.kind === 'chain') return chainSolution();
    return `<h4>Journal</h4>${journalHTML(sol.all)}
      ${pb.noSetoff ? '' : `<h4>Working note — GST position</h4>${positionHTML(sol)}<h4>Set-off (textbook order)</h4>${stepsHTML(sol.steps, sol.names)}<p class="note">The notes sometimes write one compound set-off entry; one entry per credit used (as here) is equally right.</p>
      <h4>GST accounts</h4><div class="gl2">${gstLedgers(sol)}</div>`}`;
  }
  function chainSolution() {
    const N = {C: 'CGST', S: 'SGST', I: 'IGST'}, tx = t => TX.filter(k => t[k]).map(k => `${N[k]} ${F(t[k])}`).join(' + ') || 'nil';
    return `<div class="tw"><table><thead><tr><th>Dealer</th><th class="r">Sale value</th><th class="r">Output tax</th><th class="r">Input credit</th><th class="r">Paid in cash</th></tr></thead><tbody>${sol.stages.map((s, i) => `<tr><td>${esc(pb.stages[i].who)}<br><small>${esc(s.from)} → ${esc(s.to)} · ${TYPE_TXT[s.type === 'inter' ? 'inter' : 'intra']}</small></td><td class="r num">${F(s.value)}</td><td class="r">${tx(s.tax)}</td><td class="r">${tx(s.credit)}</td><td class="r num"><b>${F(s.paid)}</b></td></tr>`).join('')}
      <tr class="tot"><td colspan="4">Total GST collected</td><td class="r num">${F(sol.total)}</td></tr></tbody></table></div>
      <p class="note">${pb.rate}% of the final value ${F(sol.stages[sol.stages.length - 1].value)} = ${F(sol.consumer)} = the tax the consumer bears. The last State gets the SGST — GST is a destination-based tax.</p>`;
  }
  function problems() {
    const fs = fields();
    const head = st.mode === 'classic'
      ? `<div class="dots">${P.GST_CASES.map((c, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[c.id] != null ? ' s' + st.pts[c.id] : ''}" data-gp="${i}">${i + 1}</button>`).join('')}<span class="note">${esc(pb.note || '')}</span></div>`
      : `<div class="dmctl"><div class="seg" id="gpLevel">${Object.entries(LV).map(([k, l]) => `<button type="button" data-level="${k}" class="${st.level === k ? 'on' : ''}">${l}</button>`).join('')}</div><span class="row"><button class="btn small" type="button" id="gpNew">🎲 New problem</button><span class="note" id="gpScore">Solved ${st.endless.solved} · ★ ${st.endless.stars}</span></span></div>`;
    const inputs = fs.map(f => { const v = ans[f.id] || {}; return `<label class="dpf${tried ? (v.ok ? ' good' : ' bad') : ''}">${esc(f.label)}<input data-f="${f.id}" inputmode="decimal" value="${esc(v.v || '')}" placeholder="₹" ${done ? 'disabled' : ''}></label>`; }).join('');
    return `<section class="panel" id="gpSet"><div class="spread"><div><div class="eyebrow">${st.mode === 'classic' ? `Classic problem ${st.cur + 1} of ${P.GST_CASES.length}` : `${LV[st.level]} · problem #${st.seed}`}</div><h2>${esc(pb.who)}</h2></div>
        <div class="seg" id="gpMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">Classic (from the notes)</button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless</button></div></div>
      ${head}
      <div class="qbox"><div class="qtext dq">${statement()}</div></div>
      <div class="dstep${done ? ' ok' : ' cur'}"><h4>Your answers <span class="note">— work them out, then check</span></h4><div class="dpform">${inputs}</div>
        ${done ? '' : `<div class="row"><button class="btn primary" type="button" id="gpCheck">Check</button><button class="btn small" type="button" data-hint="1" ${hints >= 1 ? 'disabled' : ''}>Hint · the method</button><button class="btn small" type="button" data-hint="2" ${hints < 1 || hints >= 2 ? 'disabled' : ''}>Hint · the tax on each</button><button class="btn small" type="button" id="gpShow">Show the solution</button></div>`}
        ${msg ? `<div class="msg warn">${msg}</div>` : ''}
        ${hints >= 1 && !done ? `<div class="hint"><b>The method.</b> ${method()}</div>` : ''}
        ${hints >= 2 && !done ? `<div class="hint"><b>The tax on each transaction.</b>${working()}</div>` : ''}</div>
      ${done ? `<div class="dstep cur"><div class="spread"><h4>Solution</h4><span class="stars">${'★'.repeat(got)}${'☆'.repeat(3 - got)}</span></div><div class="hint sol"><b>Worked solution</b>${solutionHTML()}</div>
        <div class="row"><button class="btn primary" type="button" id="gpNext" ${st.mode === 'classic' && st.cur >= P.GST_CASES.length - 1 ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next problem ▶' : 'New problem ▶'}</button><button class="btn small" type="button" id="gpAgain">↺ Try again</button></div></div>` : ''}
    </section>`;
  }

  function render(el) {
    if (!pb) load();
    const tabs = [['explore', 'Explore'], ['which', 'Which GST?'], ['problems', 'Problems']];
    el.innerHTML = `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapter 12 · Goods and Services Tax</div><h1>GST Lab</h1></div>
        <div class="seg" id="glTab">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${st.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="note">GST is charged at every stage of supply, but each dealer takes credit for the tax he paid on his purchases, so tax is paid only on the value added and the consumer bears it all. Same State → <b>CGST + SGST</b> (UTGST in a UT without legislature); different States → <b>IGST</b>. Input tax is an asset, output tax a liability. Rates: mainly 5% and 18% (40% for luxury goods) from 22 September 2025. <a href="../../${esc(P.notes.gst)}" target="_blank" rel="noopener">Chapter 12 notes ↗</a></p></section>
      ${st.tab === 'explore' ? explore() : st.tab === 'which' ? which() : problems()}`;
    wire(el);
  }
  function wire(el) {
    $('#glTab').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; save(); render(el); } };
    if (st.tab === 'explore') {
      const bind = (id, k) => { const i = $('#' + id); if (i) i.onchange = () => { st.inv[k] = i.value; save(); render(el); }; };
      [['ivList', 'list'], ['ivTd', 'td'], ['ivExtra', 'extra'], ['ivRate', 'rate'], ['ivFrom', 'from'], ['ivTo', 'to']].forEach(([id, k]) => bind(id, k));
      el.querySelectorAll('[data-so]').forEach(i => i.onchange = () => { st.so[i.dataset.so] = i.value; save(); render(el); });
      el.querySelectorAll('[data-ch]').forEach(i => i.onchange = () => { st.ch[i.dataset.ch] = i.value; save(); render(el); });
      [0, 1, 2, 3].forEach(i => { const s = $('#chP' + i); if (s) s.onchange = () => { st.ch['p' + i] = s.value; save(); render(el); }; });
      return;
    }
    if (st.tab === 'which') {
      const w = st.wb, box = $('#wbBox'), want = () => queue()[w.i].ans;
      const answer = pick => { wbPick = pick; w.done += 1; if (pick === want()) { w.right += 1; w.streak += 1; w.best = Math.max(w.best, w.streak); } else w.streak = 0; save(); render(el); };
      if (box) box.querySelector('.pk6').onclick = e => { const b = e.target.closest('[data-k]'); if (b && !wbPick) answer(b.dataset.k); };
      if ($('#wbShow')) $('#wbShow').onclick = () => answer('show');
      if ($('#wbNext')) $('#wbNext').onclick = () => { w.i += 1; wbPick = null; save(); render(el); };
      if ($('#wbNew')) $('#wbNew').onclick = () => { Object.assign(w, {round: w.round + 1, i: 0, right: 0, done: 0, streak: 0}); wbPick = null; save(); render(el); };
      return;
    }
    $('#gpMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    el.querySelectorAll('[data-gp]').forEach(b => b.onclick = () => { st.cur = +b.dataset.gp; load(); render(el); });
    if ($('#gpLevel')) $('#gpLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#gpNew')) $('#gpNew').onclick = () => { st.seed += 1; load(); render(el); };
    if ($('#gpNext')) $('#gpNext').onclick = () => { if (st.mode === 'classic') st.cur += 1; else st.seed += 1; load(); render(el); $('#gpSet').scrollIntoView({block: 'start'}); };
    if ($('#gpAgain')) $('#gpAgain').onclick = () => { load(); render(el); };
    el.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { ans[i.dataset.f] = Object.assign({}, ans[i.dataset.f], {v: i.value}); });
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { hints = Math.max(hints, +b.dataset.hint); render(el); });
    if ($('#gpShow')) $('#gpShow').onclick = () => finish(el, true);
    if ($('#gpCheck')) $('#gpCheck').onclick = () => {
      const fs = fields(); let all = true, n = 0;
      for (const f of fs) {
        const a = ans[f.id] || {}; let v = null;
        try { v = a.v != null && String(a.v).trim() !== '' ? rs(String(a.v).replace(/[^\d.]/g, '') || '0') : null; } catch (e) { v = null; }
        a.ok = v != null && v === f.want; ans[f.id] = a; if (a.ok) n++; else all = false;
      }
      if (!tried) { first = {n, of: fs.length}; tried = true; }
      if (all) return finish(el, false);
      msg = `${n} of ${fs.length} right. Write 0 where nothing is paid or carried forward. Try a hint if you are stuck.`;
      render(el);
    };
  }
  function finish(el, gaveUp) {
    const f = first || {n: 0, of: 1};
    got = gaveUp ? 0 : Math.max(0, (f.n === f.of ? 3 : f.n >= f.of / 2 ? 2 : 1) - hints);
    if (st.mode === 'classic') st.pts[pb.id] = Math.max(st.pts[pb.id] || 0, got); else { st.endless.solved += 1; st.endless.stars += got; }
    save(); done = true; msg = ''; render(el);
    const s = el.querySelector('.stars'); if (s) s.scrollIntoView({block: 'nearest'});
  }

  UI.route('gst', {title: 'GST', icon: '₹', render});
})();
