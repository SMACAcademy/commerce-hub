/* Accounting Universe — Provisions & Reserves Lab (Chapter 16).
   Explore: the provision for doubtful debts for one year (change debtors, bad debts, rate, old provision; carry it to the next
   year), with the "needed vs already provided" picture, the journal, the ledger accounts and the extracts; and how a profit is
   shared out to reserves. Which is it?: a trainer — provision, general / specific / capital / secret reserve or reserve fund.
   Problems: the notes' illustrations and endless generated ones (AU.gen.provCase) on the provision for doubtful debts,
   secret reserves and reserves. Every figure comes from the engine (AU.prov). */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, G = AU.gen, KEY = 'au:provlab', rs = v => AU.money.rs(v);
  let st = Object.assign({tab: 'explore', mode: 'classic', cur: 0, topic: 'pdd', level: 'M', seed: 1, pts: {}, endless: {solved: 0, stars: 0},
    ex: {debtors: '205000', bdDuring: '0', further: '5000', rate: '5', old: '6000', y: 2025}, rx: {profit: '300000', gr: '10', sp: '25000'},
    cl: {round: 1, i: 0, right: 0, done: 0, streak: 0, best: 0}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0}, st.endless);
  const save = () => UI.store.set(KEY, st);
  const MN = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const day = d => `${Number(d.slice(8))} ${MN[Number(d.slice(5, 7))]} ${d.slice(0, 4)}`;
  const dd = d => `${d.slice(8)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
  const R = p => '₹' + F(p);
  const LV = {E: 'Easy', M: 'Medium', H: 'Hard'}, TOPIC = {pdd: 'Provision for doubtful debts', secret: 'Secret reserve', reserve: 'Reserves'};
  const num = v => { try { return rs(String(v).replace(/[^\d.]/g, '') || '0'); } catch (e) { return 0; } };
  let pb = null, sol = null, ans = {}, first = null, tried = false, done = false, hints = 0, got = 0, msg = '', clPick = null;

  /* ---------- shared renderers ---------- */
  function acctHTML(title, L) {
    const blocks = L.blocks.filter(Boolean);
    if (!blocks.length) return '';
    const cell = x => x ? `<td>${dd(x.date)}</td><td>${esc(x.particulars)}</td><td class="r num">${F(x.amt)}</td>` : '<td></td><td></td><td></td>';
    const body = blocks.map(b => { const n = Math.max(b.dr.length, b.cr.length); let h = '';
      for (let i = 0; i < n; i++) h += `<tr>${cell(b.dr[i])}${cell(b.cr[i]).replace('<td>', '<td class="mid">')}</tr>`;
      return h + `<tr class="tot"><td></td><td></td><td class="r num">${F(b.total)}</td><td class="mid"></td><td></td><td class="r num">${F(b.total)}</td></tr>`; }).join('');
    return `<div class="tacc full dep"><div class="cap"><span>Dr.</span><span>${esc(title.replace(/ A\/c$/, ' Account'))}</span><span>Cr.</span></div>
      <div class="tw"><table><thead><tr><th>Date</th><th>Particulars</th><th class="r">₹</th><th class="mid">Date</th><th>Particulars</th><th class="r">₹</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
  }
  function journalHTML(entries) {
    return `<div class="tw"><table class="jt"><thead><tr><th>Date</th><th>Particulars</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>${entries.map(e => `<tbody>${e.lines.filter(l => l.side === 'dr').map((l, i) => `<tr><td>${i ? '' : dd(e.date)}</td><td>${esc(l.acc)} <span class="dr">Dr.</span></td><td class="r num">${F(l.amt)}</td><td></td></tr>`).join('')}${e.lines.filter(l => l.side === 'cr').map(l => `<tr><td></td><td class="to">To ${esc(l.acc)}</td><td></td><td class="r num">${F(l.amt)}</td></tr>`).join('')}<tr class="nar"><td></td><td colspan="3">(Being ${esc(e.narration)})</td></tr></tbody>`).join('')}</table></div>`;
  }
  /** P&L and Balance Sheet extracts for one year, set out as the notes do */
  function extractsHTML(Y) {
    const end = `31 March ${Y.y + 1}`, inner = (l, v, cls) => `<tr${cls ? ` class="${cls}"` : ''}><td>${esc(l)}</td><td class="r num">${F(Math.abs(v))}</td><td></td></tr>`;
    const pl = Y.pl.side === 'dr'
      ? `<tr><td colspan="3" class="eh">Dr. side — To Provision for Doubtful Debts</td></tr>${Y.pl.lines.map(([l, v]) => inner(l, v)).join('')}<tr class="tot"><td>Charged to Profit and Loss</td><td></td><td class="r num">${F(Y.pl.amt)}</td></tr>`
      : `<tr><td colspan="3" class="eh">Cr. side — By Provision for Doubtful Debts (excess)</td></tr>${Y.pl.lines.map(([l, v]) => inner(l, v)).join('')}<tr class="tot"><td>Written back (credited)</td><td></td><td class="r num">${F(Y.pl.amt)}</td></tr>`;
    let run = 0; const bs = Y.bs.lines.map(([l, v], i) => { run += v; const sub = i === 1 && Y.further ? `<tr class="sub"><td></td><td class="r num">${F(run)}</td><td></td></tr>` : ''; return inner(l, v) + sub; }).join('');
    return `<div class="tg"><div class="ext"><div class="cap">Profit and Loss Account (extract) for the year ended ${end}</div><div class="tw"><table>${pl}</table></div></div>
      <div class="ext"><div class="cap">Balance Sheet (extract) as at ${end} — Assets</div><div class="tw"><table>${bs}<tr class="tot"><td>Debtors shown at</td><td></td><td class="r num">${F(Y.bs.net)}</td></tr></table></div></div></div>`;
  }
  /** needed this year (bad debts + new provision) against what is already in the provision */
  function bucket(Y) {
    const need = Y.totalBD + Y.newPdd, have = Y.oldPdd, top = Math.max(need, have, 1), w = v => (v / top * 100).toFixed(2) + '%';
    const lab = (v, l) => v / top >= 0.12 ? esc(l) : '';   // a label only where it fits; the note below says it in words
    const seg = (v, c, l) => v > 0 ? `<span style="flex:0 0 ${w(v)};background:${c}" title="${esc(l)}">${lab(v, l)}</span>` : '';
    const gap = (v, cls, l) => v > 0 ? `<span class="gap ${cls}" style="flex:0 0 ${w(v)}" title="${esc(l)}">${lab(v, l)}</span>` : '';
    return `<div class="bk"><div class="bkr"><small>Needed this year</small><div class="bar">${seg(Y.totalBD, 'var(--ch1)', 'Bad debts ' + F(Y.totalBD))}${seg(Y.newPdd, 'var(--ch2)', 'New provision ' + F(Y.newPdd))}${gap(have - need, 'wb', 'Excess ' + F(have - need))}</div></div>
      <div class="bkr"><small>Already in the provision</small><div class="bar">${seg(have, 'var(--ch3)', 'Old provision ' + F(have))}${gap(need - have, 'chg', 'From P&L ' + F(need - have))}</div></div>
      <div class="legend"><span><i style="background:var(--ch1)"></i>Bad debts (total)</span><span><i style="background:var(--ch2)"></i>New provision</span><span><i style="background:var(--ch3)"></i>Old provision</span>
        <span class="note">${Y.charge >= 0 ? `The old provision falls short by <b>₹${F(Y.charge)}</b> — that much is charged to Profit and Loss.` : `The old provision is more than needed by <b>₹${F(-Y.charge)}</b> — the excess is written back (credited) to Profit and Loss.`}</span></div></div>`;
  }
  const formula = Y => `Charge to P&amp;L = bad debts ${F(Y.totalBD)} + new provision ${F(Y.newPdd)} − old provision ${F(Y.oldPdd)} = <b class="num">${Y.charge < 0 ? '−' : ''}₹${F(Math.abs(Y.charge))}</b>${Y.charge < 0 ? ' → written back' : ''}`;

  /* ---------- Explore ---------- */
  function explore() {
    const e = st.ex, y = Number(e.y) || 2025;
    let r = null, err = '';
    try { r = AU.prov.pdd({start: y, opening: num(e.old), years: [{debtors: num(e.debtors), bdDuring: num(e.bdDuring), further: num(e.further), rate: Number(e.rate) || 0}]}); } catch (x) { err = x.message; }
    const Y = r && r.years[0];
    const f = (id, l, v) => `<label>${l}<input id="${id}" inputmode="decimal" value="${esc(v)}"></label>`;
    const pdd = `<section class="panel"><div class="spread"><h2>Provision for doubtful debts — ${y}-${String((y + 1) % 100).padStart(2, '0')}</h2><span class="row"><button class="btn small" type="button" id="pxNext">Carry to the next year ▶</button><button class="btn small" type="button" id="pxReset">↺ Illustration 1</button></span></div>
      <div class="form dxf">${f('pxDebtors', 'Debtors on 31 March (₹)', e.debtors)}${f('pxDuring', 'Bad debts written off during the year (₹)', e.bdDuring)}${f('pxFurther', 'Further bad debts at the year end (₹)', e.further)}${f('pxRate', 'Provision @ (% of debtors)', e.rate)}${f('pxOld', 'Old provision on 1 April (₹)', e.old)}</div>
      ${err ? `<div class="msg err">${esc(err)}</div>` : `<div class="kpis">
        <div class="kpi"><small>Bad debts (total)</small><b>${F(Y.totalBD)}</b><i>during + further</i></div>
        <div class="kpi"><small>New provision</small><b>${F(Y.newPdd)}</b><i>${e.rate}% of ${F(Y.base)}</i></div>
        <div class="kpi"><small>${Y.charge >= 0 ? 'Charged to P&amp;L' : 'Written back to P&amp;L'}</small><b>${F(Math.abs(Y.charge))}</b><i>${Y.charge >= 0 ? 'debit side' : 'credit side'}</i></div>
        <div class="kpi"><small>Debtors in the Balance Sheet</small><b>${F(Y.bs.net)}</b><i>net of both</i></div></div>
      <p class="fm">${formula(Y)}</p>
      <p class="note">Debtors are taken as in the trial balance (after the bad debts written off during the year). The rate is applied <b>after</b> deducting further bad debts: ${F(Y.debtors)} − ${F(Y.further)} = ${F(Y.base)} → ${e.rate}% = ${F(Y.newPdd)}.</p>
      ${bucket(Y)}
      <h3>Journal</h3>${journalHTML(Y.entries)}
      <h3>Ledger accounts</h3><div class="tg">${Object.entries(r.ledgers).map(([n, L]) => acctHTML(n, L)).join('')}</div>
      <h3>Extracts</h3>${extractsHTML(Y)}`}</section>`;
    return pdd + reservesPanel() + compare();
  }
  function reservesPanel() {
    const x = st.rx, profit = (String(x.profit).trim().startsWith('-') ? -1 : 1) * num(x.profit), gr = Number(x.gr) || 0, sp = num(x.sp);
    let r = null, err = '';
    try { r = AU.prov.reserves({y: 2025, profit, transfers: [{acc: 'General Reserve A/c', pct: gr, why: `${gr}% of net profit transferred to General Reserve`}, ...(sp ? [{acc: 'Investment Fluctuation Reserve A/c', amt: sp, why: 'specific reserve created for a fall in the market value of investments'}] : [])]}); } catch (e) { err = e.message; }
    const w = v => (v / profit * 100).toFixed(2) + '%';
    return `<section class="panel"><h2>Reserves — sharing out the profit</h2>
      <p class="note">A reserve is an <b>appropriation</b> of profit: it is made only after the net profit is known, and only if there is a profit. Try a loss (a negative profit) to see why.</p>
      <div class="form dxf"><label>Net profit for the year (₹)<input id="rxProfit" inputmode="decimal" value="${esc(x.profit)}"></label><label>To General Reserve (% of profit)<input id="rxGr" inputmode="decimal" value="${esc(x.gr)}"></label><label>To Investment Fluctuation Reserve (₹)<input id="rxSp" inputmode="decimal" value="${esc(x.sp)}"></label></div>
      ${err ? `<div class="msg err">${esc(err)}</div>` : `
      <div class="bar">${r.rows.map((row, i) => row.amt ? `<span style="flex:0 0 ${w(row.amt)};background:var(--ch${i + 1})" title="${esc(row.acc)}: ₹${F(row.amt)}">${i ? 'Specific' : 'General'}</span>` : '').join('')}<span style="flex:0 0 ${w(r.left)};background:var(--ch3)" title="Left in P&L: ₹${F(r.left)}">Left ${F(r.left)}</span></div>
      <div class="legend">${r.rows.map((row, i) => `<span><i style="background:var(--ch${i + 1})"></i>${esc(row.acc.replace(' A/c', ''))} ${F(row.amt)}</span>`).join('')}<span><i style="background:var(--ch3)"></i>Left in Profit and Loss (added to capital) ${F(r.left)}</span></div>
      ${journalHTML(r.entries)}
      <p class="note">The reserves go to the <b>liabilities</b> side of the Balance Sheet. If the money is invested outside the business (say in Government securities), the reserve becomes a <b>reserve fund</b>: Reserve Fund Investment A/c Dr. To Bank A/c, and the investment appears on the assets side.</p>`}</section>`;
  }
  function compare() {
    const rows = [['Nature', 'A charge against profit', 'An appropriation of profit'], ['When made', 'Even in a loss year — compulsory', 'Only out of profit — voluntary'],
      ['Purpose', 'A known liability or loss whose amount is uncertain', 'To strengthen the business or for a future need'], ['Effect on net profit', 'Reduces net (and taxable) profit', 'Made after net profit is found — no effect on it'],
      ['Balance Sheet', 'Deducted from the asset (PDD from debtors) or shown as a liability (tax)', 'Liabilities side (Reserves)'], ['Dividend', 'Not available for dividend', 'Revenue reserves can be used for dividend']];
    return `<section class="panel"><h2>Provision or reserve?</h2><div class="tw"><table><thead><tr><th>Basis</th><th>Provision</th><th>Reserve</th></tr></thead><tbody>${rows.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>
      <p class="note">Trap: “Reserve for doubtful debts” in old papers is a <b>provision</b>. A <b>secret reserve</b> is never shown — profit is hidden by excess depreciation, over-provision, undervalued stock, capital expenditure charged to revenue or overstated liabilities.</p></section>`;
  }

  /* ---------- Which is it? ---------- */
  function order() {
    const n = P.PR_CLASSIFY.length, r = G.rng(1000 + st.cl.round), idx = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }
  function classify() {
    const c = st.cl, idx = order(), n = idx.length;
    if (c.i >= n) return `<section class="panel"><h2>Round ${c.round} finished</h2><p>You got <b>${c.right} of ${c.done}</b> right. Best streak: ${c.best}.</p><div class="row"><button class="btn primary" type="button" id="clNew">New round ▶</button></div></section>`;
    const [q, k, why] = P.PR_CLASSIFY[idx[c.i]], picked = clPick;
    return `<section class="panel" id="clBox"><div class="spread"><div><div class="eyebrow">Which is it? · ${c.i + 1} of ${n}</div><h2>Provision, reserve — or which reserve?</h2></div><span class="note" id="clScore">Right ${c.right} of ${c.done} · streak ${c.streak} · best ${c.best}</span></div>
      <div class="qbox"><p class="qtext dq">${esc(q)}</p></div>
      <div class="pk6">${Object.entries(P.PR_KINDS).map(([v, l]) => `<button type="button" data-k="${v}" class="${picked ? (v === k ? 'good' : v === picked ? 'bad' : '') : ''}" ${picked ? 'disabled' : ''}>${l}</button>`).join('')}</div>
      ${picked ? `<div class="msg ${picked === k ? 'ok' : 'warn'}"><b>${picked === k ? 'Right.' : `It is a ${P.PR_KINDS[k].toLowerCase()}.`}</b> ${esc(why)}</div><div class="row"><button class="btn primary" type="button" id="clNext">Next ▶</button></div>` : ''}</section>`;
  }

  /* ---------- Problems ---------- */
  function load() {
    if (st.mode === 'classic') { st.cur = Math.max(0, Math.min(P.PR_CASES.length - 1, st.cur)); pb = Object.assign({}, P.PR_CASES[st.cur]); }
    else { let c = null; for (let s = st.seed; !c && s < st.seed + 10; s++) { c = G.provCase(st.topic, st.level, s); if (c) st.seed = s; } pb = c; }
    sol = AU.prov.solveCase(pb); save();
    ans = {}; first = null; tried = false; done = false; hints = 0; got = 0; msg = '';
  }
  const yl = y => `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
  function statement() {
    const RS = v => '₹' + F(rs(v));
    if (pb.kind === 'pdd') {
      if (pb.years.length === 1) {
        const Y = pb.years[0];
        return `On 31 March ${pb.start + 1} the debtors of ${esc(pb.who)} were ${RS(Y.debtors)}.${Y.bdDuring ? ` Bad debts of ${RS(Y.bdDuring)} had been written off during the year (on ${day(Y.bdDate)}).` : ''} ${Y.further ? `Further bad debts of ${RS(Y.further)} are to be written off and a` : 'A'} provision for doubtful debts @ ${Y.rate}% is to be maintained. The opening Provision for Doubtful Debts was ${RS(pb.opening)}. Pass journal entries, prepare the Provision for Doubtful Debts Account and show the extracts.`;
      }
      return `On 1 April ${pb.start}, ${esc(pb.who)} had a Provision for Doubtful Debts of ${RS(pb.opening)}. Bad debts written off are transferred to the provision account, and the provision is maintained on debtors at the year end:
        <div class="tw"><table class="pdt"><thead><tr><th>Year</th><th class="r">Bad debts during the year</th><th class="r">Debtors on 31 March</th><th class="r">Further bad debts</th><th class="r">Provision @</th></tr></thead><tbody>${pb.years.map((Y, i) => `<tr><td>${yl(pb.start + i)}</td><td class="r num">${F(rs(Y.bdDuring || 0))}${Y.bdDate ? ` <small>(${dd(Y.bdDate)})</small>` : ''}</td><td class="r num">${F(rs(Y.debtors))}</td><td class="r num">${F(rs(Y.further || 0))}</td><td class="r">${Y.rate}%</td></tr>`).join('')}</tbody></table></div>
        Prepare Bad Debts Account and Provision for Doubtful Debts Account for ${pb.years.length} years.`;
    }
    if (pb.kind === 'secret') {
      const PH = {dep: x => `charged depreciation @ ${x.used}% on ${x.what} of ${RS(x.base)} when ${x.proper}% was proper`, stock: x => `valued closing stock at ${RS(x.shown)} though its correct value was ${RS(x.proper)}`,
        pdd: x => `created a provision for doubtful debts @ ${x.used}% on debtors of ${RS(x.base)} when ${x.proper}% was adequate`, capital: x => `debited ${x.what.charAt(0).toLowerCase() + x.what.slice(1)} costing ${RS(x.amt)} to ${x.to} (ignore depreciation)`,
        liab: x => `showed ${x.what.toLowerCase()} at ${RS(x.shown)} though only ${RS(x.proper)} was owed`};
      const roman = ['i', 'ii', 'iii', 'iv', 'v'];
      const parts = pb.items.map((x, i) => `(${roman[i]}) ${PH[x.m](x)}`), last = parts.pop();
      return `${esc(pb.who)} ${parts.length ? parts.join('; ') + '; and ' : ''}${last}. Find the secret reserve created.`;
    }
    const t = pb.transfers, gr = t[0], more = t.slice(1);
    return `${esc(pb.who)} earned a net profit of ${RS(pb.profit)} for ${yl(pb.y)}. It decided to transfer ${gr.pct}% of net profit to General Reserve${more.map(x => ` and ${RS(x.amt)} to ${x.acc.replace(' A/c', '')}`).join('')}.${pb.invest ? ` On ${day(pb.invest.date)} it invested ${RS(pb.invest.amt)} of the general reserve in Government securities.` : ''} Pass journal entries and find the profit left in the Profit and Loss Account.`;
  }
  function fields() {
    if (pb.kind === 'pdd') {
      const f = [];
      sol.years.forEach((Y, i) => {
        f.push({id: 'np' + i, label: `Provision required on 31 March ${Y.y + 1}`, want: Y.newPdd});
        f.push({id: 'ch' + i, label: `Effect on Profit and Loss, ${Y.label}`, want: Y.charge, signed: true});
      });
      const L = sol.years[sol.years.length - 1];
      f.push({id: 'net', label: `Debtors (net) in the Balance Sheet on 31 March ${L.y + 1}`, want: L.bs.net});
      return f;
    }
    if (pb.kind === 'secret') return [...sol.rows.map((x, i) => ({id: 's' + i, label: `${x.method}: profit hidden`, want: x.hidden})), {id: 'tot', label: 'Total secret reserve (profit understated by)', want: sol.total}];
    return [...sol.rows.map((x, i) => ({id: 'r' + i, label: `Transferred to ${x.acc.replace(' A/c', '')}`, want: x.amt})), {id: 'left', label: 'Profit left in Profit and Loss Account', want: sol.left}];
  }
  function method() {
    if (pb.kind === 'pdd') return 'Each year: new provision = (debtors − further bad debts) × rate. Charge to P&amp;L = all bad debts of the year + new provision − old provision. If it comes out negative, the old provision was more than needed: the excess is <b>written back</b> (credited to P&amp;L). The new provision becomes next year’s old provision. In the Balance Sheet: debtors − further bad debts − new provision.';
    if (pb.kind === 'secret') return 'For each item, compare what the books show with the proper figure. Excess depreciation or over-provision: shown − proper. Stock undervalued: proper − shown. Capital expenditure charged to revenue: the whole amount. Liability overstated: shown − proper. Every one of these understates profit; the total is the secret reserve.';
    return 'A reserve is an appropriation: Profit and Loss A/c Dr. To the reserve. A percentage is worked on the net profit. Profit left = net profit − all reserves. Investing a reserve outside the business moves money (Reserve Fund Investment Dr. To Bank) but does not change the profit left.';
  }
  function working() {
    if (pb.kind === 'pdd') return `<div class="tw"><table><thead><tr><th>Year</th><th class="r">Debtors − further bad debts</th><th class="r">Rate</th><th class="r">Bad debts (total)</th><th class="r">Old provision</th></tr></thead><tbody>${sol.years.map(Y => `<tr><td>${Y.label}</td><td class="r num">${F(Y.debtors)} − ${F(Y.further)} = ${F(Y.base)}</td><td class="r">${Y.rate}%</td><td class="r num">${F(Y.bdDuring)} + ${F(Y.further)} = ${F(Y.totalBD)}</td><td class="r num">${sol.years.indexOf(Y) ? 'last year’s new provision' : F(Y.oldPdd)}</td></tr>`).join('')}</tbody></table></div>`;
    if (pb.kind === 'secret') return `<div class="tw"><table><thead><tr><th>Item</th><th class="r">Shown in books</th><th class="r">Proper amount</th></tr></thead><tbody>${sol.rows.map(x => `<tr><td>${esc(x.label)}</td><td class="r num">${F(x.shown)}</td><td class="r num">${F(x.proper)}</td></tr>`).join('')}</tbody></table></div>`;
    return `<p>${sol.rows.map(x => x.pct != null ? `${x.pct}% of ${F(sol.spec.profit)} = <b class="num">${F(x.amt)}</b> to ${esc(x.acc.replace(' A/c', ''))}` : `${esc(x.acc.replace(' A/c', ''))}: ${F(x.amt)} (given)`).join('; ')}.</p>`;
  }
  function solutionHTML() {
    if (pb.kind === 'pdd') {
      const L = sol.years[sol.years.length - 1];
      return `<div class="tw"><table><thead><tr><th>Year</th><th class="r">New provision</th><th class="r">Bad debts</th><th class="r">Old provision</th><th class="r">Effect on P&amp;L</th></tr></thead><tbody>${sol.years.map(Y => `<tr><td>${Y.label}</td><td class="r num">${F(Y.newPdd)}</td><td class="r num">${F(Y.totalBD)}</td><td class="r num">${F(Y.oldPdd)}</td><td class="r num"><b>${Y.charge >= 0 ? 'Dr. ' + F(Y.charge) : 'Cr. ' + F(-Y.charge) + ' (excess)'}</b></td></tr>`).join('')}</tbody></table></div>
        ${sol.years.map(Y => `<p class="fm"><b>${Y.label}:</b> ${formula(Y)}</p>`).join('')}
        <h4>Journal entries — ${L.label}</h4>${journalHTML(L.entries)}
        <h4>Ledger accounts</h4><div class="tg">${Object.entries(sol.ledgers).map(([n, X]) => acctHTML(n, X)).join('')}</div>
        <h4>Extracts — ${L.label}</h4>${extractsHTML(L)}`;
    }
    if (pb.kind === 'secret') return `<div class="tw"><table><thead><tr><th>Method used</th><th class="r">Shown in books (₹)</th><th class="r">Proper amount (₹)</th><th class="r">Secret reserve (₹)</th></tr></thead><tbody>${sol.rows.map(x => `<tr><td>${esc(x.label)}</td><td class="r num">${F(x.shown)}</td><td class="r num">${F(x.proper)}</td><td class="r num"><b>${F(x.hidden)}</b></td></tr>`).join('')}<tr class="tot"><td colspan="3">Total secret reserve (profit understated by)</td><td class="r num"><b>${F(sol.total)}</b></td></tr></tbody></table></div>
      <p class="note">Profit (and capital) is understated by ₹${F(sol.total)}. The Balance Sheet no longer gives a true and fair view.</p>`;
    return `${journalHTML(sol.entries)}<p>Profit left in Profit and Loss = ${F(sol.spec.profit)} − ${sol.rows.map(x => F(x.amt)).join(' − ')} = <b class="num">₹${F(sol.left)}</b> (added to capital). The reserves appear on the liabilities side${sol.spec.invest ? `; the ₹${F(sol.spec.invest.amt)} investment appears on the assets side` : ''}.</p>`;
  }
  function problems() {
    const fs = fields();
    const head = st.mode === 'classic'
      ? `<div class="dots">${P.PR_CASES.map((c, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[c.id] != null ? ' s' + st.pts[c.id] : ''}" data-pp="${i}">${i + 1}</button>`).join('')}<span class="note">${esc(pb.note || '')}</span></div>`
      : `<div class="dmctl"><div class="seg" id="ppTopic">${Object.entries(TOPIC).map(([k, l]) => `<button type="button" data-topic="${k}" class="${st.topic === k ? 'on' : ''}">${l}</button>`).join('')}</div>
         <div class="seg" id="ppLevel">${Object.entries(LV).map(([k, l]) => `<button type="button" data-level="${k}" class="${st.level === k ? 'on' : ''}">${l}</button>`).join('')}</div><span class="row"><button class="btn small" type="button" id="ppNew">🎲 New problem</button><span class="note" id="ppScore">Solved ${st.endless.solved} · ★ ${st.endless.stars}</span></span></div>`;
    const inputs = fs.map(f => { const v = ans[f.id] || {}; return `<label class="dpf${tried ? (v.ok ? ' good' : ' bad') : ''}">${esc(f.label)}${f.signed ? `<span class="seg sm" data-sign="${f.id}">${[['p', 'Charged (Dr. P&L)'], ['l', 'Written back (Cr. P&L)']].map(([s, l]) => `<button type="button" data-v="${s}" class="${v.s === s ? 'on' : ''}">${esc(l)}</button>`).join('')}</span>` : ''}<input data-f="${f.id}" inputmode="decimal" value="${esc(v.v || '')}" placeholder="₹" ${done ? 'disabled' : ''}></label>`; }).join('');
    const title = pb.kind === 'pdd' ? 'Provision for doubtful debts' : pb.kind === 'secret' ? 'Secret reserve' : 'Reserves';
    return `<section class="panel" id="ppSet"><div class="spread"><div><div class="eyebrow">${st.mode === 'classic' ? `Classic problem ${st.cur + 1} of ${P.PR_CASES.length}` : `${TOPIC[st.topic]} · ${LV[st.level]} · problem #${st.seed}`}</div><h2>${esc(pb.who)} — ${title}</h2></div>
        <div class="seg" id="ppMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">Classic (from the notes)</button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless</button></div></div>
      ${head}
      <div class="qbox"><div class="qtext dq">${statement()}</div></div>
      <div class="dstep${done ? ' ok' : ' cur'}"><h4>Your answers <span class="note">— work them out, then check</span></h4><div class="dpform">${inputs}</div>
        ${done ? '' : `<div class="row"><button class="btn primary" type="button" id="ppCheck">Check</button><button class="btn small" type="button" data-hint="1" ${hints >= 1 ? 'disabled' : ''}>Hint · the method</button><button class="btn small" type="button" data-hint="2" ${hints < 1 || hints >= 2 ? 'disabled' : ''}>Hint · the working</button><button class="btn small" type="button" id="ppShow">Show the solution</button></div>`}
        ${msg ? `<div class="msg warn">${msg}</div>` : ''}
        ${hints >= 1 && !done ? `<div class="hint"><b>The method.</b> ${method()}</div>` : ''}
        ${hints >= 2 && !done ? `<div class="hint"><b>The working.</b>${working()}</div>` : ''}</div>
      ${done ? `<div class="dstep cur"><div class="spread"><h4>Solution</h4><span class="stars">${'★'.repeat(got)}${'☆'.repeat(3 - got)}</span></div><div class="hint sol"><b>Worked solution</b>${solutionHTML()}</div>
        <div class="row"><button class="btn primary" type="button" id="ppNext" ${st.mode === 'classic' && st.cur >= P.PR_CASES.length - 1 ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next problem ▶' : 'New problem ▶'}</button><button class="btn small" type="button" id="ppAgain">↺ Try again</button></div></div>` : ''}
    </section>`;
  }

  function render(el) {
    if (!pb) load();
    const tabs = [['explore', 'Explore'], ['classify', 'Which is it?'], ['problems', 'Problems']];
    el.innerHTML = `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapter 16 · Provisions and Reserves</div><h1>Provisions &amp; Reserves Lab</h1></div>
        <div class="seg" id="plTab">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${st.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="note">A <b>provision</b> is a charge against profit for a known loss or liability whose amount is uncertain — like debts that may not be collected. A <b>reserve</b> is a part of the profit kept back in the business. Bad debts are actual losses, written off. <a href="../../site/read/acc/ch16-detail.html" target="_blank" rel="noopener">Chapter 16 notes ↗</a></p></section>
      ${st.tab === 'explore' ? explore() : st.tab === 'classify' ? classify() : problems()}`;
    wire(el);
  }
  function wire(el) {
    $('#plTab').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; save(); render(el); } };
    if (st.tab === 'explore') {
      const bind = (id, obj, k) => { const i = $('#' + id); if (i) i.onchange = () => { st[obj][k] = i.value.trim() || '0'; save(); render(el); }; };
      [['pxDebtors', 'debtors'], ['pxDuring', 'bdDuring'], ['pxFurther', 'further'], ['pxRate', 'rate'], ['pxOld', 'old']].forEach(([id, k]) => bind(id, 'ex', k));
      [['rxProfit', 'profit'], ['rxGr', 'gr'], ['rxSp', 'sp']].forEach(([id, k]) => bind(id, 'rx', k));
      $('#pxNext').onclick = () => { const e = st.ex; try { const r = AU.prov.pdd({start: e.y, opening: num(e.old), years: [{debtors: num(e.debtors), bdDuring: num(e.bdDuring), further: num(e.further), rate: Number(e.rate) || 0}]}); e.old = String(r.years[0].newPdd / 100); e.y = Number(e.y) + 1; e.bdDuring = '0'; e.further = '0'; save(); render(el); } catch (x) { /* fix the inputs first */ } };
      $('#pxReset').onclick = () => { st.ex = {debtors: '205000', bdDuring: '0', further: '5000', rate: '5', old: '6000', y: 2025}; save(); render(el); };
      return;
    }
    if (st.tab === 'classify') {
      const box = $('#clBox');
      if (box) box.querySelector('.pk6').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || clPick) return;
        const c = st.cl, k = P.PR_CLASSIFY[order()[c.i]][1]; clPick = b.dataset.k; c.done += 1;
        if (clPick === k) { c.right += 1; c.streak += 1; c.best = Math.max(c.best, c.streak); } else c.streak = 0;
        save(); render(el); };
      if ($('#clNext')) $('#clNext').onclick = () => { st.cl.i += 1; clPick = null; save(); render(el); };
      if ($('#clNew')) $('#clNew').onclick = () => { Object.assign(st.cl, {round: st.cl.round + 1, i: 0, right: 0, done: 0, streak: 0}); clPick = null; save(); render(el); };
      return;
    }
    $('#ppMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    el.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => { st.cur = +b.dataset.pp; load(); render(el); });
    if ($('#ppTopic')) $('#ppTopic').onclick = e => { const b = e.target.closest('[data-topic]'); if (b) { st.topic = b.dataset.topic; st.seed += 1; load(); render(el); } };
    if ($('#ppLevel')) $('#ppLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#ppNew')) $('#ppNew').onclick = () => { st.seed += 1; load(); render(el); };
    if ($('#ppNext')) $('#ppNext').onclick = () => { if (st.mode === 'classic') st.cur += 1; else st.seed += 1; load(); render(el); $('#ppSet').scrollIntoView({block: 'start'}); };
    if ($('#ppAgain')) $('#ppAgain').onclick = () => { load(); render(el); };
    el.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { ans[i.dataset.f] = Object.assign({}, ans[i.dataset.f], {v: i.value}); });
    el.querySelectorAll('[data-sign]').forEach(sg => sg.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { ans[sg.dataset.sign] = Object.assign({}, ans[sg.dataset.sign], {s: b.dataset.v}); render(el); } });
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { hints = Math.max(hints, +b.dataset.hint); render(el); });
    if ($('#ppShow')) $('#ppShow').onclick = () => finish(el, true);
    if ($('#ppCheck')) $('#ppCheck').onclick = () => {
      const fs = fields(); let all = true, n = 0;
      for (const f of fs) {
        const a = ans[f.id] || {}; let v = null;
        try { v = a.v ? AU.money.rs(String(a.v).replace(/[^\d.]/g, '')) : null; } catch (e) { v = null; }
        const signed = f.signed ? (a.s === 'l' ? -1 : a.s === 'p' ? 1 : 0) * (v || 0) : v;
        a.ok = v != null && (f.signed ? signed === f.want : v === f.want); ans[f.id] = a; if (a.ok) n++; else all = false;
      }
      if (!tried) { first = {n, of: fs.length}; tried = true; }
      if (all) return finish(el, false);
      msg = `${n} of ${fs.length} right. ${fs.some(f => f.signed) ? 'For each year, choose Charged or Written back too. ' : ''}Try a hint if you are stuck.`;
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

  UI.route('provisions', {title: 'Provisions', icon: '🛡', render});
})();
