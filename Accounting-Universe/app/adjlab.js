/* Accounting Universe — Adjustments Lab (Chapter 19: financial statements with adjustments).
   Explore: a business at its year end (any theme business, or the Playground's own books via AU.adj.fromBooks) — add adjustments one by
   one and watch both effects appear (highlighted) in the Trading and P&L Account and the Balance Sheet, with the adjusting entries;
   plus a debtors ladder and a manager's-commission calculator. Where does it go?: a trainer on the two-effect rule and the notes' MCQs.
   Problems: the notes' Problems 1–4 and endless problems (AU.gen.adjCase). Every figure comes from AU.adj. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, G = AU.gen, KEY = 'au:adjlab', rs = v => AU.money.rs(v);
  let st = Object.assign({tab: 'explore', mode: 'classic', cur: 0, level: 'M', seed: 1, pts: {}, endless: {solved: 0, stars: 0},
    ex: {src: 'sweets', seed: 1, adds: [], sel: null, cs: '', form: {t: 'out'}},
    dl: {debt: '82000', bd: '1500', old: '3000', fbd: '2000', pdd: '5', disc: '2', np: '132000', mp: '10', basis: 'after'},
    wb: {round: 1, i: 0, right: 0, done: 0, streak: 0, best: 0}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0}, st.endless); st.ex = Object.assign({adds: [], sel: null, cs: '', form: {t: 'out'}}, st.ex);
  const save = () => UI.store.set(KEY, st);
  const LV = {E: 'Easy', M: 'Medium', H: 'Hard'};
  const num = v => { try { return rs(String(v).replace(/[^\d.]/g, '') || '0'); } catch (e) { return 0; } };
  const pnum = v => Number(String(v).replace(/[^\d.]/g, '')) || 0;
  let pb = null, sol = null, ans = {}, first = null, tried = false, done = false, hints = 0, got = 0, msg = '', wbPick = null, exErr = '';

  /* ---------- renderers ---------- */
  /** the notes' three-column T-format: Particulars | ₹ (inner) | ₹; rows touched by the selected adjustment are highlighted */
  function rowsOf(lines, sel) {
    const out = [];
    lines.forEach(l => {
      if (!l.inner.length) { out.push({p: esc(l.p), i: '', o: F(l.amt), hl: sel != null && l.a === sel}); return; }
      l.inner.forEach((x, k) => {
        const last = k === l.inner.length - 1, lab = x.l ? (x.list ? esc(x.l) : `&nbsp;&nbsp;${esc(x.l)}`) : '';
        out.push({p: k === 0 ? `${esc(l.p)}${x.l ? `<br>${lab}` : ''}` : lab, i: F(Math.abs(x.amt)), o: last ? F(l.amt) : '', hl: sel != null && (x.a === sel || (last && l.a === sel)), sub: x.sub});
      });
    });
    return out;
  }
  function tform(title, L, R, sel, bs) {
    const a = rowsOf(L, sel), b = rowsOf(R, sel), n = Math.max(a.length, b.length), tot = X => X.reduce((t, l) => t + l.amt, 0);
    const cell = (x, mid) => x ? `<td class="${mid ? 'mid ' : ''}${x.hl ? 'hl' : ''}">${x.p}</td><td class="r num in${x.sub ? ' sub' : ''}${x.hl ? ' hl' : ''}">${x.i}</td><td class="r num${x.hl ? ' hl' : ''}">${x.o}</td>` : `<td${mid ? ' class="mid"' : ''}></td><td></td><td></td>`;
    let body = ''; for (let i = 0; i < n; i++) body += `<tr>${cell(a[i])}${cell(b[i], true)}</tr>`;
    return `<div class="tacc full fs"><div class="cap"><span>${bs ? '' : 'Dr.'}</span><span>${esc(title)}</span><span>${bs ? '' : 'Cr.'}</span></div><div class="tw"><table><thead><tr><th>${bs ? 'Liabilities' : 'Particulars'}</th><th class="r">₹</th><th class="r">₹</th><th class="mid">${bs ? 'Assets' : 'Particulars'}</th><th class="r">₹</th><th class="r">₹</th></tr></thead>
      <tbody>${body}<tr class="tot"><td></td><td></td><td class="r num">${F(Math.max(tot(L), tot(R)))}</td><td class="mid"></td><td></td><td class="r num">${F(Math.max(tot(L), tot(R)))}</td></tr></tbody></table></div></div>`;
  }
  function statementsHTML(r, who, sel) {
    const gpL = r.gp >= 0 ? [{p: 'To Gross Profit c/d', amt: r.gp, inner: []}] : [], glR = r.gp < 0 ? [{p: 'By Gross Loss c/d', amt: -r.gp, inner: []}] : [];
    const npL = r.np >= 0 ? [{p: 'To Net Profit (transferred to Capital A/c)', amt: r.np, inner: []}] : [], nlR = r.np < 0 ? [{p: 'By Net Loss (transferred to Capital A/c)', amt: -r.np, inner: []}] : [];
    return `${tform(`Trading Account of ${who} for the year ended 31st March, 2026`, [...r.trading.dr, ...gpL], [...r.trading.cr, ...glR], sel)}
      ${tform(`Profit and Loss Account of ${who} for the year ended 31st March, 2026`, [...r.pl.dr, ...npL], [...r.pl.cr, ...nlR], sel)}
      ${tform(`Balance Sheet of ${who} as at 31st March, 2026`, r.bs.liab, r.bs.assets, sel, true)}`;
  }
  function entriesHTML(r, sel) {
    if (!r.entries.length) return '<p class="note">No adjusting entries.</p>';
    return `<div class="tw"><table class="jt"><thead><tr><th>#</th><th>Particulars</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>${r.entries.map(e => `<tbody class="${sel != null && e.a === sel ? 'hlb' : ''}">${e.lines.filter(l => l[1] === 'dr').map((l, i) => `<tr><td>${i ? '' : e.a + 1}</td><td>${esc(l[0])} <span class="dr">Dr.</span></td><td class="r num">${F(l[2])}</td><td></td></tr>`).join('')}${e.lines.filter(l => l[1] === 'cr').map(l => `<tr><td></td><td class="to">To ${esc(l[0])}</td><td></td><td class="r num">${F(l[2])}</td></tr>`).join('')}<tr class="nar"><td></td><td colspan="3">(Being ${esc(e.narration)})</td></tr></tbody>`).join('')}</table></div>`;
  }
  function tbHTML(tb) {
    const DRC = ['os', 'pur', 'sret', 'dexp', 'iexp', 'bd', 'fa', 'inv', 'ca', 'debtors', 'drw', 'cstock'];
    const dr = tb.filter(x => DRC.includes(x.cls)), cr = tb.filter(x => !DRC.includes(x.cls)), n = Math.max(dr.length, cr.length);
    const c = (x, mid) => x ? `<td${mid ? ' class="mid"' : ''}>${esc(x.tb || x.name)}</td><td class="r num">${F(x.amt)}</td>` : `<td${mid ? ' class="mid"' : ''}></td><td></td>`;
    let b = ''; for (let i = 0; i < n; i++) b += `<tr>${c(dr[i])}${c(cr[i], true)}</tr>`;
    const t = a => a.reduce((s, x) => s + x.amt, 0);
    return `<div class="tw"><table class="tbx"><thead><tr><th>Debit balances</th><th class="r">₹</th><th class="mid">Credit balances</th><th class="r">₹</th></tr></thead><tbody>${b}<tr class="tot"><td>Total</td><td class="r num">${F(t(dr))}</td><td class="mid">Total</td><td class="r num">${F(t(cr))}</td></tr></tbody></table></div>`;
  }
  const placesHTML = e => e.places.map(p => `<li><b>${esc(p.sec)}</b>: ${esc(p.p)}</li>`).join('');

  /* ---------- Explore · a business at its year end ---------- */
  function exBooks() {
    const e = st.ex;
    if (e.src === 'abc') { const biz = UI.biz(); return {name: biz.name, k: biz.books()}; }
    const d = G.make({topic: 'final', level: 'M', seed: e.seed, theme: e.src});
    return {name: d.theme.name, k: d.business.books()};
  }
  /** the student's adjustments in paise, closing stock first */
  function exAdj(fb) {
    const e = st.ex, cs = fb.closingStock != null && e.cs === '' ? fb.closingStock : num(e.cs);
    return [{t: 'cstock', amt: cs, label: `Closing stock ₹${F(cs)}${fb.closingStock != null && e.cs === '' ? ' (from the stock count)' : ''}`}, ...e.adds];
  }
  const ADD_TYPES = [['out', 'Outstanding expense'], ['pre', 'Prepaid expense'], ['acc', 'Accrued income'], ['adv', 'Income received in advance'], ['dep', 'Depreciation'], ['intloan', 'Interest on loan due'],
    ['fbd', 'Further bad debts'], ['pdd', 'Provision for doubtful debts'], ['pdisc', 'Provision for discount on debtors'], ['fire', 'Goods lost by fire'], ['own', 'Goods taken by the owner'],
    ['samples', 'Free samples / staff welfare'], ['intcap', 'Interest on capital'], ['intdrw', 'Interest on drawings'], ['mgr', "Manager's commission"]];
  function addForm(tb) {
    const f = st.ex.form, t = f.t, items = cls => tb.filter(x => cls.includes(x.cls)).map(x => x.name);
    const sel = (k, opts) => `<label>${k === 'item' ? 'Account' : k === 'as' ? 'Given as' : 'On'}<select data-ff="${k}">${opts.map(o => `<option ${f[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    const inp = (k, l, ph) => `<label>${l}<input data-ff="${k}" inputmode="decimal" value="${esc(f[k] || '')}" placeholder="${ph || '₹'}"></label>`;
    const need = {out: ['dexp', 'iexp'], pre: ['dexp', 'iexp'], acc: ['inc'], adv: ['inc'], dep: ['fa'], intloan: ['loan']}[t];
    const its = need ? items(need) : [];
    if (need && !its.length) return `<div class="form adf"><label>Adjustment<select data-ff="t">${ADD_TYPES.map(([v, l]) => `<option value="${v}" ${t === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div><p class="note">This business has no ${t === 'dep' ? 'fixed asset' : t === 'intloan' ? 'loan' : t === 'acc' || t === 'adv' ? 'income account' : 'expense'} for that.</p>`;
    if (need && !its.includes(f.item)) f.item = its[0];
    const extra = {out: inp('amt', 'Amount (₹)'), pre: inp('amt', 'Amount (₹)'), acc: inp('amt', 'Amount (₹)'), adv: inp('amt', 'Amount (₹)'), dep: inp('rate', 'Rate (%)', '%'),
      intloan: inp('rate', 'Rate (% p.a.)', '%') + inp('months', 'For months', '12'), fbd: inp('amt', 'Amount (₹)'), pdd: inp('rate', 'Rate (%)', '%'), pdisc: inp('rate', 'Rate (%)', '%'),
      fire: inp('cost', 'Cost of goods (₹)') + inp('claim', 'Claim admitted (₹)'), own: inp('amt', 'Cost (₹)'), samples: inp('amt', 'Cost (₹)') + sel('as', ['Advertisement', 'Staff Welfare', 'Charity']),
      intcap: inp('rate', 'Rate (% p.a.)', '%'), intdrw: inp('amt', 'Amount (₹)'), mgr: inp('rate', 'Rate (%)', '%') + sel('basis', ['after', 'before'])}[t];
    return `<div class="form adf"><label>Adjustment<select data-ff="t">${ADD_TYPES.map(([v, l]) => `<option value="${v}" ${t === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>${need ? sel('item', its) : ''}${extra}
      <button class="btn primary small" type="button" id="adAdd">+ Add</button></div>`;
  }
  function formToAdj() {
    const f = st.ex.form, t = f.t, a = {t};
    if (['out', 'pre', 'acc', 'adv', 'fbd', 'own', 'samples', 'intdrw'].includes(t)) a.amt = num(f.amt);
    if (['out', 'pre', 'acc', 'adv', 'dep', 'intloan'].includes(t)) a.item = f.item;
    if (['dep', 'pdd', 'pdisc', 'intcap', 'mgr', 'intloan'].includes(t)) { a.rate = pnum(f.rate); a.pct = a.rate; }
    if (t === 'intloan') a.months = Number(f.months) || 12;
    if (t === 'fire') { a.cost = num(f.cost); a.claim = num(f.claim); }
    if (t === 'samples') a.as = f.as || 'Advertisement';
    if (t === 'mgr') a.basis = f.basis || 'after';
    if ((a.amt === 0) || (a.cost === 0) || (['dep', 'pdd', 'pdisc', 'intcap', 'mgr', 'intloan'].includes(t) && !a.rate)) throw new Error('Give the amount or the rate.');
    const L = {out: `${a.item} outstanding ₹${F(a.amt || 0)}`, pre: `${a.item} prepaid ₹${F(a.amt || 0)}`, acc: `${a.item} accrued ₹${F(a.amt || 0)}`, adv: `${a.item} received in advance ₹${F(a.amt || 0)}`,
      dep: `Depreciate ${a.item} @${a.rate}%`, intloan: `Interest on ${a.item} @${a.rate}% for ${a.months} months`, fbd: `Further bad debts ₹${F(a.amt || 0)}`, pdd: `Provision for doubtful debts @${a.rate}%`,
      pdisc: `Provision for discount @${a.rate}%`, fire: `Fire: goods ₹${F(a.cost || 0)}, claim ₹${F(a.claim || 0)}`, own: `Goods ₹${F(a.amt || 0)} taken by the owner`, samples: `Goods ₹${F(a.amt || 0)} as ${(a.as || '').toLowerCase()}`,
      intcap: `Interest on capital @${a.rate}%`, intdrw: `Interest on drawings ₹${F(a.amt || 0)}`, mgr: `Manager's commission ${a.rate}% (${a.basis} charging)`}[t];
    return Object.assign(a, {label: L});
  }
  const QUICK = (tb) => {   // a typical year-end set for this business
    const q = [], iex = tb.filter(x => x.cls === 'iexp'), fa = tb.filter(x => x.cls === 'fa');
    const big = iex.slice().sort((x, y) => y.amt - x.amt)[0];
    if (big) { const amt = Math.max(rs(100), Math.round(big.amt / 10 / 10000) * 10000); q.push({t: 'out', item: big.name, amt, label: `${big.name} outstanding ₹${F(amt)}`}); }
    fa.forEach(x => q.push({t: 'dep', item: x.name, rate: 10, label: `Depreciate ${x.name} @10%`}));
    if (tb.some(x => x.cls === 'debtors')) q.push({t: 'pdd', pct: 5, rate: 5, label: 'Provision for doubtful debts @5%'});
    return q;
  };
  function explore() {
    const e = st.ex, {name, k} = exBooks();
    let fb = null, err = '';
    try { fb = AU.adj.fromBooks(k); } catch (x) { err = x.message; }
    const head = `<div class="spread"><h2>Year end — ${esc(name)}</h2><span class="row"><label class="note">Business <select id="adSrc">${G.THEMES.map(t => `<option value="${t.id}" ${e.src === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}<option value="abc" ${e.src === 'abc' ? 'selected' : ''}>${esc(UI.biz().name)} (Playground)</option></select></label>
      ${e.src === 'abc' ? '' : '<button class="btn small" type="button" id="adNew">🎲 Another year</button>'}</span></div>`;
    if (err || !fb || !fb.tb.length) return `<section class="panel">${head}<p class="note">${esc(err || `${name} has no transactions yet. Add some in the Playground, or pick another business.`)}</p></section>`;
    let adj = exAdj(fb), r = null, base = null;
    try { base = AU.adj.solve({tb: fb.tb, adj: adj.slice(0, 1)}); r = AU.adj.solve({tb: fb.tb, adj}); } catch (x) { exErr = x.message; }
    if (!r) { st.ex.adds.pop(); st.ex.sel = null; save(); adj = exAdj(fb); try { base = base || AU.adj.solve({tb: fb.tb, adj: adj.slice(0, 1)}); r = AU.adj.solve({tb: fb.tb, adj}); } catch (x) { return `<section class="panel">${head}<div class="msg err">${esc(x.message)}</div></section>`; } }
    const sel = e.sel != null && e.sel < adj.length ? e.sel : null, eff = sel != null ? r.effects[sel] : null;
    const chips = adj.map((a, i) => `<span class="adchip${sel === i ? ' on' : ''}"><button type="button" data-asel="${i}">${i + 1}. ${esc(a.label || AU.adj.TYPES[a.t])}</button>${i ? `<button type="button" class="x" data-adel="${i}" title="Remove">✕</button>` : ''}</span>`).join('');
    const kp = (l, b, a) => `<div class="kpi"><small>${l}</small><b>${F(a)}</b><i>${b === a ? 'unchanged' : `${a > b ? '+' : '−'}${F(Math.abs(a - b))} by adjusting`}</i></div>`;
    return `<section class="panel" id="adBox">${head}
      <p class="note">The books give the trial balance; the adjustments below it are what the books have not caught yet. Add them one at a time. <b>Each adjustment given outside the trial balance is shown twice</b> — click one to see both places light up.</p>
      <details><summary>The trial balance of ${esc(name)}</summary>${tbHTML(fb.tb)}</details>
      <div class="dmctl"><label class="note">Closing stock (₹) <input id="adCs" inputmode="decimal" size="10" value="${esc(e.cs)}" placeholder="${fb.closingStock != null ? F(fb.closingStock) : 'count it'}"></label>
        <span class="note">${esc(fb.closingStock != null ? (e.cs === '' ? 'From the stock records.' : 'Your own figure.') : 'The stock is not known — type the closing stock.')}</span></div>
      ${addForm(fb.tb)}${exErr ? `<div class="msg err">${esc(exErr)}</div>` : ''}
      <div class="adchips">${chips}<button class="btn small" type="button" id="adQuick">✨ Add a typical year-end set</button>${e.adds.length ? '<button class="btn small" type="button" id="adClear">Clear</button>' : ''}</div>
      ${eff ? `<div class="msg ok"><b>${esc(eff.title)}</b> appears ${eff.places.length === 1 ? 'once' : eff.places.length === 2 ? 'twice' : eff.places.length + ' times'}:<ul class="eff">${placesHTML(eff)}</ul>${r.entries.filter(x => x.a === sel).map(x => `<div class="note">Entry: ${x.lines.filter(l => l[1] === 'dr').map(l => `${esc(l[0])} Dr. ${F(l[2])}`).join(', ')} — To ${x.lines.filter(l => l[1] === 'cr').map(l => `${esc(l[0])} ${F(l[2])}`).join(', ')}</div>`).join('')}</div>` : ''}
      <div class="kpis">${kp('Gross profit', base.gp, r.gp)}${kp('Net profit', base.np, r.np)}${kp('Balance Sheet total', base.bsTotal, r.bsTotal)}${kp('Closing capital', base.capClose, r.capClose)}</div>
      <div class="fsg">${statementsHTML(r, name, sel)}</div>
      ${r.wn.length ? `<details><summary>Working notes</summary><ol class="whyl2">${r.wn.map(w => `<li>${esc(w)}</li>`).join('')}</ol></details>` : ''}
      <details ${sel != null ? 'open' : ''}><summary>Adjusting journal entries</summary>${entriesHTML(r, sel)}</details></section>`;
  }
  function ladder() {
    const v = st.dl, debt = num(v.debt), bd = num(v.bd), old = num(v.old), fbd = num(v.fbd), p = pnum(v.pdd), d = pnum(v.disc);
    let lad = '', mg = '';
    try {
      const tb = [{name: 'Debtors', amt: debt, cls: 'debtors'}, ...(bd ? [{name: 'Bad Debts', amt: bd, cls: 'bd'}] : []), ...(old ? [{name: 'Provision for Doubtful Debts', amt: old, cls: 'pdd'}] : [])];
      const bal = tb.reduce((t, x) => t + (x.cls === 'pdd' ? -x.amt : x.amt), 0); tb.push({name: 'Capital', amt: Math.max(0, bal), cls: 'cap'}); if (bal < 0) tb.push({name: 'Cash', amt: -bal, cls: 'ca'});
      const r = AU.adj.solve({tb, adj: [...(fbd ? [{t: 'fbd', amt: fbd}] : []), ...(p ? [{t: 'pdd', pct: p}] : []), ...(d ? [{t: 'pdisc', pct: d}] : [])]});
      const steps = [['Debtors (TB)', debt, '']]; let x = debt;
      if (fbd) { x -= fbd; steps.push(['− Further bad debts', x, F(fbd)]); }
      if (p) { x -= r.newP; steps.push([`− Provision for doubtful debts ${p}%`, x, F(r.newP)]); }
      if (d) { x -= r.pdisc; steps.push([`− Provision for discount ${d}% (on good debtors)`, x, F(r.pdisc)]); }
      lad = `<div class="ladder">${steps.map(([l, b, s], i) => `<div class="rung" style="--w:${Math.max(30, Math.round(100 * b / Math.max(debt, 1)))}%"><span>${esc(l)}${s ? ` <b>${s}</b>` : ''}</span><b class="num">${F(b)}</b>${i === steps.length - 1 ? '<i>in the Balance Sheet</i>' : ''}</div>`).join('')}</div>
        <p class="msg ok">P&amp;L: bad debts ${F(bd)} + further ${F(fbd)} + new provision ${F(r.newP)} − old provision ${F(old)} = <b>${r.pddCharge >= 0 ? `${F(r.pddCharge)} debited` : `${F(-r.pddCharge)} credited (excess written back)`}</b>${d ? `; provision for discount ${F(r.pdisc)} debited` : ''}.</p>`;
    } catch (x) { lad = `<div class="msg err">${esc(x.message)}</div>`; }
    const npB = num(v.np), mp = pnum(v.mp);
    if (npB && mp) { const c = v.basis === 'after' ? AU.money.mulDiv(npB, Math.round(mp * 100), Math.round((100 + mp) * 100)) : AU.money.mulDiv(npB, Math.round(mp * 100), 10000);
      mg = `<p class="msg ok">${v.basis === 'after' ? `${F(npB)} × ${mp}/${100 + mp}` : `${F(npB)} × ${mp}/100`} = <b>${F(c)}</b>; net profit after the commission ${F(npB - c)}${v.basis === 'after' ? ` (check: ${mp}% of ${F(npB - c)} = ${F(AU.money.mulDiv(npB - c, Math.round(mp * 100), 10000))})` : ''}.</p>`; }
    const f = (k, l) => `<label>${l}<input data-dl="${k}" inputmode="decimal" value="${esc(v[k])}"></label>`;
    return `<section class="panel"><h2>The debtors ladder</h2><p class="note">Always deduct in this order: further bad debts → provision for doubtful debts → provision for discount (only good debtors earn a discount).</p>
      <div class="form so6">${f('debt', 'Debtors in the TB (₹)')}${f('bd', 'Bad debts in the TB (₹)')}${f('old', 'Old provision in the TB (₹)')}${f('fbd', 'Further bad debts (₹)')}${f('pdd', 'New provision (%)')}${f('disc', 'Discount provision (%)')}</div>${lad}
      <h2>Manager's commission</h2><p class="note">Always last — on the net profit after every other adjustment. “After charging such commission” → rate/(100 + rate).</p>
      <div class="form so6">${f('np', 'Net profit before the commission (₹)')}${f('mp', 'Rate (%)')}<label>On net profit<select data-dl="basis"><option value="after" ${v.basis === 'after' ? 'selected' : ''}>after charging it</option><option value="before" ${v.basis === 'before' ? 'selected' : ''}>before charging it</option></select></label></div>${mg}</section>`;
  }

  /* ---------- Where does it go? ---------- */
  const WHERE = {cstock: 'Trading Cr. (By Closing Stock) · Balance Sheet — current asset', out: 'Trading / P&L Dr. — added to the expense · Balance Sheet — current liability',
    pre: 'Trading / P&L Dr. — deducted from the expense · Balance Sheet — current asset', acc: 'P&L Cr. — added to the income · Balance Sheet — current asset',
    adv: 'P&L Cr. — deducted from the income · Balance Sheet — current liability', dep: 'P&L Dr. — Depreciation · Balance Sheet — deducted from the asset',
    intloan: 'P&L Dr. — added to interest on loan · Balance Sheet — added to the loan (liability)', fbd: 'P&L Dr. — added to bad debts · Balance Sheet — deducted from debtors',
    pdd: 'P&L Dr. — bad debts + new provision − old provision · Balance Sheet — deducted from debtors', pdisc: 'P&L Dr. — provision for discount · Balance Sheet — deducted from good debtors',
    fire: 'Trading Cr. — full cost · P&L Dr. — loss not covered by the claim · Balance Sheet — claim receivable (asset)', own: 'Trading Dr. — deducted from purchases · Balance Sheet — added to drawings (less capital)',
    samples: 'Trading Dr. — deducted from purchases · P&L Dr. — as advertisement / staff welfare (no Balance Sheet effect)', intcap: 'P&L Dr. — interest on capital · Balance Sheet — added to capital',
    intdrw: 'P&L Cr. — interest on drawings · Balance Sheet — deducted from capital', mgr: "P&L Dr. — manager's commission (the last item) · Balance Sheet — current liability"};
  const INSIDE = [['Closing stock ₹40,000 appears in the trial balance.', 'Balance Sheet only — current asset (purchases are already adjusted)'], ['Outstanding salaries ₹4,000 appear in the trial balance.', 'Balance Sheet only — current liability'],
    ['Prepaid insurance ₹1,200 appears in the trial balance.', 'Balance Sheet only — current asset'], ['Bad debts ₹3,000 appear in the trial balance.', 'P&L Dr. only (already taken off the debtors)'],
    ['Depreciation ₹5,000 appears in the trial balance.', 'P&L Dr. only (the asset is already reduced)'], ['Accrued interest ₹2,000 appears in the trial balance.', 'Balance Sheet only — current asset']];
  function queue() {
    const r = G.rng(1900 + st.wb.round), out = [], theory = P.ADJ_THEORY.slice().sort(() => r() - 0.5), all = Object.values(WHERE).concat(INSIDE.map(x => x[1]));
    const pool = [];
    for (let s = 0; s < 6; s++) { const c = G.adjCase(['M', 'H', 'H'][s % 3], 500 + st.wb.round * 7 + s); if (c) c.adj.forEach(a => pool.push(a)); }
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    sh(pool);
    const seenT = {};
    for (let i = 0; out.length < 24 && i < 200; i++) {
      if (out.length % 5 === 4 && theory.length) { const [q, opts, a, why] = theory.pop(); out.push({q, head: 'Theory — choose one', opts: opts.map((o, k) => [String(k), o]), ans: String(a), why}); continue; }
      if (out.length % 6 === 5) { const [q, right] = INSIDE[Math.floor(r() * INSIDE.length)]; const opts = sh([right, ...sh(all.filter(x => x !== right)).slice(0, 3)]);
        out.push({q, head: 'Given INSIDE the trial balance — where does it go?', opts: opts.map((o, k) => [String(k), o]), ans: String(opts.indexOf(right)), why: 'Its double entry is already complete in the books, so it is shown only once.'}); continue; }
      const a = pool.pop(); if (!a) break;
      if ((seenT[a.t] = (seenT[a.t] || 0) + 1) > 2) continue;
      const right = WHERE[a.t], opts = sh([right, ...sh(Object.values(WHERE).filter(x => x !== right)).slice(0, 3)]);
      out.push({q: a.text, head: 'Given below the trial balance — where does it go?', opts: opts.map((o, k) => [String(k), o]), ans: String(opts.indexOf(right)),
        why: `${AU.adj.TYPES[a.t]}: ${right}. ${a.t === 'samples' ? 'Both effects are inside the Trading and P&L Account.' : a.t === 'fire' ? 'The first entry credits Trading with the full cost; the second splits it between the claim and P&L.' : 'One effect in the Trading or P&L Account, the other in the Balance Sheet.'}`});
    }
    return out;
  }
  function which() {
    const w = st.wb, Q = queue();
    if (w.i >= Q.length) return `<section class="panel"><h2>Round ${w.round} finished</h2><p>You got <b>${w.right} of ${w.done}</b> right. Best streak: ${w.best}.</p><div class="row"><button class="btn primary" type="button" id="wbNew">New round ▶</button></div></section>`;
    const x = Q[w.i], pk = wbPick, label = Object.fromEntries(x.opts);
    return `<section class="panel" id="wbBox"><div class="spread"><div><div class="eyebrow">Where does it go? · ${w.i + 1} of ${Q.length}</div><h2>${esc(x.head)}</h2></div><span class="note" id="wbScore">Right ${w.right} of ${w.done} · streak ${w.streak} · best ${w.best}</span></div>
      <div class="qbox"><p class="qtext dq">${esc(x.q)}</p></div>
      <div class="pk6 pk2">${x.opts.map(([v, l]) => `<button type="button" data-k="${v}" class="${pk ? (v === x.ans ? 'good' : v === pk ? 'bad' : '') : ''}" ${pk ? 'disabled' : ''}>${esc(l)}</button>`).join('')}</div>
      ${pk ? `<div class="msg ${pk === x.ans ? 'ok' : 'warn'}"><b>${pk === x.ans ? 'Right.' : `${label[x.ans]}.`}</b> ${esc(x.why)}</div><div class="row"><button class="btn primary" type="button" id="wbNext">Next ▶</button></div>`
        : '<div class="row"><button class="btn small" type="button" id="wbShow">Show the answer</button></div>'}</section>`;
  }

  /* ---------- Problems ---------- */
  function load() {
    if (st.mode === 'classic') { st.cur = Math.max(0, Math.min(P.ADJ_CASES.length - 1, st.cur)); pb = P.ADJ_CASES[st.cur]; }
    else { let c = null; for (let s = st.seed; !c && s < st.seed + 10; s++) { c = G.adjCase(st.level, s); if (c) st.seed = s; } pb = c; }
    sol = AU.adj.solveCase(pb); save();
    ans = {}; first = null; tried = false; done = false; hints = 0; got = 0; msg = '';
  }
  function fields() {
    return [{id: 'gp', label: 'Gross profit', want: sol.gp}, {id: 'np', label: 'Net profit', want: sol.np}, {id: 'bs', label: 'Balance Sheet total', want: sol.bsTotal},
      ...(pb.ask || []).map(([label, key], i) => ({id: 'k' + i, label, want: sol[key], signed: key === 'pddCharge'}))];
  }
  function problems() {
    const fs = fields(), tbP = pb.tb.map(x => Object.assign({}, x, {amt: rs(x.amt)}));
    const head = st.mode === 'classic'
      ? `<div class="dots">${P.ADJ_CASES.map((c, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[c.id] != null ? ' s' + st.pts[c.id] : ''}" data-fp="${i}">${i + 1}</button>`).join('')}<span class="note">${esc(pb.note || '')}</span></div>`
      : `<div class="dmctl"><div class="seg" id="fpLevel">${Object.entries(LV).map(([k, l]) => `<button type="button" data-level="${k}" class="${st.level === k ? 'on' : ''}">${l}</button>`).join('')}</div><span class="row"><button class="btn small" type="button" id="fpNew">🎲 New problem</button><span class="note" id="fpScore">Solved ${st.endless.solved} · ★ ${st.endless.stars}</span></span></div>`;
    const inputs = fs.map(f => { const v = ans[f.id] || {}; return `<label class="dpf${tried ? (v.ok ? ' good' : ' bad') : ''}">${esc(f.label)}<input data-f="${f.id}" inputmode="decimal" value="${esc(v.v || '')}" placeholder="₹" ${done ? 'disabled' : ''}></label>`; }).join('');
    const effects = sol.effects.map(e => `<li><b>${esc(pb.adj[e.a].text)}</b><ul class="eff">${placesHTML(e)}</ul></li>`).join('');
    return `<section class="panel" id="fpSet"><div class="spread"><div><div class="eyebrow">${st.mode === 'classic' ? `Classic problem ${st.cur + 1} of ${P.ADJ_CASES.length}` : `${LV[st.level]} · problem #${st.seed}`}</div><h2>${esc(pb.who)}</h2></div>
        <div class="seg" id="fpMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">Classic (from the notes)</button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless</button></div></div>
      ${head}
      <div class="qbox"><div class="qtext dq">From the Trial Balance of <b>${esc(pb.who)}</b> as at 31st March, 2026 and the adjustments below it, prepare the Trading and Profit &amp; Loss Account for the year ended 31st March, 2026 and the Balance Sheet as at that date.</div></div>
      <div class="tg2"><div><h4>Trial Balance</h4>${tbHTML(tbP)}</div><div><h4>Adjustments</h4><ol class="tx adjl">${pb.adj.map(a => `<li>${esc(a.text)}</li>`).join('')}</ol></div></div>
      <div class="dstep${done ? ' ok' : ' cur'}"><h4>Your answers <span class="note">— prepare the accounts on paper, then check the key figures</span></h4><div class="dpform">${inputs}</div>
        ${done ? '' : `<div class="row"><button class="btn primary" type="button" id="fpCheck">Check</button><button class="btn small" type="button" data-hint="1" ${hints >= 1 ? 'disabled' : ''}>Hint · the method</button><button class="btn small" type="button" data-hint="2" ${hints < 1 || hints >= 2 ? 'disabled' : ''}>Hint · where each adjustment goes</button><button class="btn small" type="button" id="fpShow">Show the solution</button></div>`}
        ${msg ? `<div class="msg warn">${msg}</div>` : ''}
        ${hints >= 1 && !done ? '<div class="hint"><b>The method.</b> Tick each TB item: Trading, P&amp;L or Balance Sheet. Mark every adjustment twice (✔✔). Trading → gross profit; P&amp;L → net profit (manager’s commission last); then the Balance Sheet — it must tally. Show each adjustment in the inner (Add/Less) column next to the item it changes.</div>' : ''}
        ${hints >= 2 && !done ? `<div class="hint"><b>Where each adjustment goes.</b><ol class="whyl2">${effects}</ol></div>` : ''}</div>
      ${done ? `<div class="dstep cur"><div class="spread"><h4>Solution</h4><span class="stars">${'★'.repeat(got)}${'☆'.repeat(3 - got)}</span></div><div class="hint sol"><b>Worked solution</b>
        <div class="fsg">${statementsHTML(sol, pb.who, null)}</div>${sol.wn.length ? `<h4>Working notes</h4><ol class="whyl2">${sol.wn.map(w => `<li>${esc(w)}</li>`).join('')}</ol>` : ''}<details><summary>Adjusting journal entries</summary>${entriesHTML(sol, null)}</details></div>
        <div class="row"><button class="btn primary" type="button" id="fpNext" ${st.mode === 'classic' && st.cur >= P.ADJ_CASES.length - 1 ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next problem ▶' : 'New problem ▶'}</button><button class="btn small" type="button" id="fpAgain">↺ Try again</button></div></div>` : ''}
    </section>`;
  }

  function render(el) {
    if (!pb) load();
    const tabs = [['explore', 'Explore'], ['which', 'Where does it go?'], ['problems', 'Problems']];
    el.innerHTML = `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapter 19 · Adjustments in preparation of financial statements</div><h1>Adjustments Lab</h1></div>
        <div class="seg" id="alTab">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${st.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="note">At the year end some things are not in the books yet — closing stock, expenses still owed or paid ahead, income earned but not received, depreciation, doubtful debts. Each adjustment is a journal entry, so it is shown <b>twice</b>: once in the Trading or P&amp;L Account and once in the Balance Sheet (both in Trading and P&amp;L for samples). Given inside the trial balance, it is shown only once. <a href="../../${esc(P.notes.adjust)}" target="_blank" rel="noopener">Chapter 19 notes ↗</a></p></section>
      ${st.tab === 'explore' ? explore() + ladder() : st.tab === 'which' ? which() : problems()}`;
    exErr = '';
    wire(el);
  }
  function wire(el) {
    $('#alTab').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; save(); render(el); } };
    if (st.tab === 'explore') {
      const x = st.ex;
      if ($('#adSrc')) $('#adSrc').onchange = e => { x.src = e.target.value; x.adds = []; x.sel = null; x.cs = ''; save(); render(el); };
      if ($('#adNew')) $('#adNew').onclick = () => { x.seed += 1; x.adds = []; x.sel = null; x.cs = ''; save(); render(el); };
      if ($('#adCs')) $('#adCs').onchange = e => { x.cs = e.target.value.trim(); save(); render(el); };
      el.querySelectorAll('[data-ff]').forEach(i => i.onchange = () => { x.form[i.dataset.ff] = i.value; save(); if (i.dataset.ff === 't' || i.tagName === 'SELECT') render(el); });
      el.querySelectorAll('input[data-ff]').forEach(i => i.oninput = () => { x.form[i.dataset.ff] = i.value; });
      if ($('#adAdd')) $('#adAdd').onclick = () => { try { const a = formToAdj(); x.adds.push(a); x.sel = x.adds.length; } catch (e) { exErr = e.message; } save(); render(el); };
      if ($('#adQuick')) $('#adQuick').onclick = () => { const {k} = exBooks(); const fb = AU.adj.fromBooks(k); QUICK(fb.tb).forEach(a => { if (!x.adds.some(b => b.t === a.t && b.item === a.item)) x.adds.push(a); }); x.sel = null; save(); render(el); };
      if ($('#adClear')) $('#adClear').onclick = () => { x.adds = []; x.sel = null; save(); render(el); };
      el.querySelectorAll('[data-asel]').forEach(b => b.onclick = () => { const i = +b.dataset.asel; x.sel = x.sel === i ? null : i; save(); render(el); });
      el.querySelectorAll('[data-adel]').forEach(b => b.onclick = () => { x.adds.splice(+b.dataset.adel - 1, 1); x.sel = null; save(); render(el); });
      el.querySelectorAll('[data-dl]').forEach(i => i.onchange = () => { st.dl[i.dataset.dl] = i.value; save(); render(el); });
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
    $('#fpMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    el.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => { st.cur = +b.dataset.fp; load(); render(el); });
    if ($('#fpLevel')) $('#fpLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#fpNew')) $('#fpNew').onclick = () => { st.seed += 1; load(); render(el); };
    if ($('#fpNext')) $('#fpNext').onclick = () => { if (st.mode === 'classic') st.cur += 1; else st.seed += 1; load(); render(el); $('#fpSet').scrollIntoView({block: 'start'}); };
    if ($('#fpAgain')) $('#fpAgain').onclick = () => { load(); render(el); };
    el.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { ans[i.dataset.f] = Object.assign({}, ans[i.dataset.f], {v: i.value}); });
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { hints = Math.max(hints, +b.dataset.hint); render(el); });
    if ($('#fpShow')) $('#fpShow').onclick = () => finish(el, true);
    if ($('#fpCheck')) $('#fpCheck').onclick = () => {
      const fs = fields(); let n = 0;
      fs.forEach(f => { const a = ans[f.id] || {}; let v = null;
        try { const s = String(a.v || '').trim(); if (s) { const neg = /^[−-]/.test(s); v = rs(s.replace(/[^\d.]/g, '') || '0') * (neg ? -1 : 1); } } catch (e) { v = null; }
        a.ok = v != null && v === f.want; ans[f.id] = a; if (a.ok) n++; });
      if (!tried) { first = {n, of: fs.length}; tried = true; }
      if (n === fs.length) return finish(el, false);
      msg = `${n} of ${fs.length} right. If the Balance Sheet does not tally on paper: is every adjustment used twice? closing stock in both places? drawings deducted? net profit added?`;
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

  UI.route('adjust', {title: 'Adjustments', icon: '⚖', render});
})();
