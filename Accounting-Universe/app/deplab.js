/* Accounting Universe — Depreciation Lab (Chapter 15).
   Explore: one asset — change cost, month of purchase, rate, method (SLM / WDV) and method of recording (asset account /
   provision) and see the schedule, a chart comparing SLM and WDV, the ledger accounts and the journal. A rate finder too.
   Problems: the four multi-year illustrations of the notes, and endless generated ones (AU.gen.depCase). The learner enters
   each year's depreciation, the profit or loss on a sale and the closing balances; hints build up from the method to the
   working note and the full solution. Every figure comes from the engine (AU.dep.solve). */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, G = AU.gen, KEY = 'au:deplab';
  let st = Object.assign({tab: 'explore', mode: 'classic', cur: 0, level: 'M', seed: 1, pts: {}, endless: {solved: 0, stars: 0},
    ex: {cost: 200000, month: '10', rate: 20, method: 'WDV', recording: 'asset', years: 4}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0}, st.endless);
  const save = () => UI.store.set(KEY, st);
  const MN = {'01': 'January', '02': 'February', '03': 'March', '04': 'April', '05': 'May', '06': 'June', '07': 'July', '08': 'August', '09': 'September', '10': 'October', '11': 'November', '12': 'December'};
  const day = d => `${Number(d.slice(8))} ${MN[d.slice(5, 7)]} ${d.slice(0, 4)}`;
  const dd = d => `${d.slice(8)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
  const LV = {E: 'Easy', M: 'Medium', H: 'Hard'};
  let pb = null, sol = null, ans = {}, first = null, tried = false, done = false, hints = 0, got = 0, msg = '';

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
    return `<div class="tw"><table class="jt"><thead><tr><th>Date</th><th>Particulars</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>${entries.map(e => `<tbody>${e.lines.filter(l => l.side === 'dr').map((l, i) => `<tr><td>${i ? '' : dd(e.date)}</td><td>${esc(l.acc)} <span class="dr">Dr.</span></td><td class="r num">${F(l.amt)}</td><td></td></tr>`).join('')}${e.lines.filter(l => l.side === 'cr').map(l => `<tr><td></td><td class="to">To ${esc(l.acc)}</td><td></td><td class="r num">${F(l.amt)}</td></tr>`).join('')}<tr class="nar"><td></td><td colspan="3">(Being ${esc(e.narration.charAt(0).toLowerCase() + e.narration.slice(1))})</td></tr></tbody>`).join('')}</table></div>`;
  }
  function scheduleHTML(r) {
    const ids = [...new Set(r.years.flatMap(y => y.rows.map(x => x.id)))];
    const lab = id => r.years.flatMap(y => y.rows).find(x => x.id === id).label;
    return `<div class="tw"><table class="sched"><thead><tr><th>Year</th>${ids.map(id => `<th class="r">${esc(lab(id))}</th>`).join('')}<th class="r">Depreciation of the year</th></tr></thead><tbody>${r.years.map(Y => `<tr><td>${Y.label}</td>${ids.map(id => { const x = Y.rows.find(z => z.id === id); return `<td class="r">${x ? `${x.sold ? '<small>to sale</small> ' : ''}${F(x.opening)} → <b class="num">${F(x.dep)}</b> <small>(${x.months} m)</small>${x.closing != null ? `<br><small>WDV ${F(x.closing)}</small>` : `<br><small>sold ${dd(x.sold)}</small>`}` : '—'}</td>`; }).join('')}<td class="r num"><b>${F(Y.dep)}</b></td></tr>`).join('')}</tbody></table></div>
      ${r.years.flatMap(y => y.sales).map(s => `<p class="note"><b>${esc(s.label)}</b>: accumulated depreciation ${F(s.acc)} → book value on ${dd(s.date)} ${F(s.bookValue)}; sold for ${F(s.price)} → <b>${s.result >= 0 ? 'profit' : 'loss'} ${F(Math.abs(s.result))}</b>.</p>`).join('')}`;
  }

  /* ---------- Explore ---------- */
  function exploreSpec(method) {
    const e = st.ex, y = Number(e.month) >= 4 ? 2026 : 2027;
    return {name: 'Machinery', method: method || e.method, rate: Number(e.rate), recording: e.recording, start: 2026, years: Number(e.years),
      items: [{id: 'M', label: 'Machine', date: `${y}-${e.month}-01`, cost: AU.money.rs(e.cost || 0)}]};
  }
  let chartW = 560;
  function chart(slm, wdv, chosen) {
    const W = chartW, H = W < 480 ? 200 : 240, L = 66, R = 34, T = 14, B = 34, n = slm.years.length, cost = slm.spec.items[0].cost;
    const pts = r => [cost, ...r.years.map(y => y.bookValue)], x = i => L + (W - L - R) * i / n, yv = v => T + (H - T - B) * (1 - v / cost);
    const line = (r, c, w) => `<polyline fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" points="${pts(r).map((v, i) => `${x(i).toFixed(1)},${yv(v).toFixed(1)}`).join(' ')}"/>` +
      pts(r).map((v, i) => `<circle cx="${x(i)}" cy="${yv(v)}" r="4" fill="var(--paper)" stroke="${c}" stroke-width="2"><title>${r.spec.method} — ${i ? 'end of ' + r.years[i - 1].label : 'cost'}: ₹${F(v)}</title></circle>`).join('');
    const ticks = [0, .25, .5, .75, 1].map(f => Math.round(cost * f / 100));
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Book value under SLM and WDV">
      ${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${yv(v * 100)}" y2="${yv(v * 100)}" stroke="var(--grid)"/><text x="${L - 6}" y="${yv(v * 100) + 4}" text-anchor="end" font-size="10" fill="var(--muted)">${F(v * 100)}</text>`).join('')}
      ${['Cost', ...slm.years.map(y => y.label)].map((l, i) => `<text x="${x(i)}" y="${H - 12}" text-anchor="middle" font-size="10" fill="var(--muted)">${l}</text>`).join('')}
      ${line(chosen === 'SLM' ? wdv : slm, chosen === 'SLM' ? 'var(--ch2)' : 'var(--ch1)', 2)}${line(chosen === 'SLM' ? slm : wdv, chosen === 'SLM' ? 'var(--ch1)' : 'var(--ch2)', 3)}</svg>
      <div class="legend"><span><i style="background:var(--ch1)"></i>Straight Line (SLM)</span><span><i style="background:var(--ch2)"></i>Written Down Value (WDV)</span><span class="note">Book value at the end of each year — SLM falls in a straight line; WDV curves and never reaches zero.</span></div>`;
  }
  function explore() {
    const e = st.ex, r = AU.dep.solve(exploreSpec()), slm = AU.dep.solve(exploreSpec('SLM')), wdv = AU.dep.solve(exploreSpec('WDV'));
    const total = r.years.reduce((t, y) => t + y.dep, 0), last = r.years[r.years.length - 1];
    const ledger = Object.entries(r.ledgers).map(([n, L]) => acctHTML(n, L)).join('');
    const months = ['04', '05', '06', '07', '08', '09', '10', '11', '12', '01', '02', '03'];
    return `<section class="panel"><h2>Explore one asset</h2>
      <div class="form dxf">
        <label>Cost of the machine (₹)<input id="dxCost" inputmode="decimal" value="${esc(e.cost)}"></label>
        <label>Bought on 1st of<select id="dxMonth">${months.map(m => `<option value="${m}" ${e.month === m ? 'selected' : ''}>${MN[m]} ${Number(m) >= 4 ? 2026 : 2027}</option>`).join('')}</select></label>
        <label>Rate (% p.a.)<input id="dxRate" inputmode="decimal" value="${esc(e.rate)}"></label>
        <label>Years to show<select id="dxYears">${[3, 4, 5, 6].map(n => `<option ${Number(e.years) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      <div class="row"><div class="seg" id="dxMethod">${[['SLM', 'Straight Line (SLM)'], ['WDV', 'Written Down Value (WDV)']].map(([v, l]) => `<button type="button" data-v="${v}" class="${e.method === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="seg" id="dxRec">${[['asset', 'Charged to asset account'], ['provision', 'Provision for depreciation']].map(([v, l]) => `<button type="button" data-v="${v}" class="${e.recording === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="kpis">
        <div class="kpi"><small>Depreciation, first year</small><b>${F(r.years[0].dep)}</b><i>${r.years[0].rows[0].months} months</i></div>
        <div class="kpi"><small>Depreciation, second year</small><b>${F(r.years[1] ? r.years[1].dep : 0)}</b><i>${e.method === 'SLM' ? 'same every full year' : 'falls every year'}</i></div>
        <div class="kpi"><small>Total in ${r.years.length} years</small><b>${F(total)}</b><i>charged to P&amp;L</i></div>
        <div class="kpi"><small>Book value at the end</small><b>${F(last.bookValue)}</b><i>31 March ${last.y + 1}</i></div>
      </div>
      ${chart(slm, wdv, e.method)}
      <h3>Working note</h3>${scheduleHTML(r)}
      <h3>Ledger accounts</h3><div class="tg">${ledger}</div>
      <h3>Journal — ${r.years[0].label}</h3>${journalHTML(r.years[0].entries)}
      <details class="rf"><summary><b>Find the rate</b> from cost, scrap value and life</summary>${rateFinder()}</details></section>`;
  }
  function rateFinder() {
    const f = st.rf || {c: 500000, s: 50000, n: 6}, c = Number(f.c) || 0, s = Number(f.s) || 0, n = Number(f.n) || 1;
    const slmDep = (c - s) / n, slmRate = c ? slmDep / c * 100 : 0, wdvRate = c && s > 0 ? (1 - Math.pow(s / c, 1 / n)) * 100 : null;
    return `<div class="form dxf"><label>Cost (₹)<input data-rf="c" inputmode="decimal" value="${esc(f.c)}"></label><label>Scrap value (₹)<input data-rf="s" inputmode="decimal" value="${esc(f.s)}"></label><label>Useful life (years)<input data-rf="n" inputmode="decimal" value="${esc(f.n)}"></label></div>
      <p><b>SLM:</b> annual depreciation = (${F(AU.money.rs(c))} − ${F(AU.money.rs(s))}) ÷ ${n} = <b class="num">₹${F(Math.round(slmDep * 100))}</b>; rate = ${F(Math.round(slmDep * 100))} ÷ ${F(AU.money.rs(c))} × 100 = <b>${slmRate.toFixed(2).replace(/\.00$/, '')}%</b> <span class="note">(on cost, not on cost − scrap)</span>.</p>
      <p><b>WDV:</b> ${wdvRate == null ? 'needs a scrap value above zero (WDV never reaches zero).' : `rate = [1 − ⁿ√(scrap ÷ cost)] × 100 = [1 − ${n}√(${(s / c).toFixed(5)})] × 100 = <b>${wdvRate.toFixed(2)}%</b>.`}</p>`;
  }

  /* ---------- Problems ---------- */
  function load() {
    if (st.mode === 'classic') { st.cur = Math.max(0, Math.min(P.DEP_CASES.length - 1, st.cur)); pb = Object.assign({}, P.DEP_CASES[st.cur], {kind: 'classic'}); }
    else { let c = null; for (let s = st.seed; !c && s < st.seed + 10; s++) { c = G.depCase(st.level, s); if (c) st.seed = s; } pb = Object.assign(c, {kind: 'gen'}); }
    sol = AU.dep.solve(G.depSpec(pb)); save();
    ans = {}; first = null; tried = false; done = false; hints = 0; got = 0; msg = '';
  }
  function statement() {
    const it = pb.items, sales = pb.sales || [], last = pb.start + pb.years - 1;
    const name = x => (/ [A-Z]$/.test(x.label) ? x.label : 'a ' + x.label.toLowerCase());
    const buy = x => `${name(x)} on ${day(x.date)} for ₹${F(AU.money.rs(x.cost))}${x.extra ? ` and spent ₹${F(AU.money.rs(x.extra))} on its ${x.extraWhat}` : ''}`;
    const opening = it.filter(x => x.date === it[0].date), later = it.filter(x => !opening.includes(x));
    let s = `${esc(pb.who)} bought ${opening.map(buy).join(' and ')}.`;
    later.forEach(x => { s += ` It bought ${buy(x)}.`; });
    sales.forEach(x => { const lab = it.find(i => i.id === x.id).label; s += ` On ${day(x.date)}, ${/ [A-Z]$/.test(lab) ? lab : 'the ' + lab.toLowerCase()} was sold for ₹${F(AU.money.rs(x.price))}.`; });
    s += ` Depreciation is charged @ ${pb.rate}% p.a. by the ${pb.method === 'SLM' ? 'Straight Line Method (on original cost)' : 'Written Down Value Method'}${pb.recording === 'provision' ? ' and accumulated in a Provision for Depreciation Account' + (sales.length ? `; a ${pb.name} Disposal Account is used for the sale` : '') : ''}. Books are closed on 31 March every year.`;
    s += ` Prepare ${pb.name} Account${pb.recording === 'provision' ? ', Provision for Depreciation Account' + (sales.length ? ` and ${pb.name} Disposal Account` : '') : ''} for ${pb.years} years (${pb.start}-${String((pb.start + 1) % 100).padStart(2, '0')} to ${last}-${String((last + 1) % 100).padStart(2, '0')}).`;
    return s;
  }
  /** the figures the learner must find */
  function fields() {
    const f = sol.years.map((Y, i) => ({id: 'dep' + i, label: `Depreciation charged to P&L in ${Y.label}`, want: Y.dep}));
    sol.years.flatMap(Y => Y.sales).forEach((s, i) => f.push({id: 'sale' + i, label: `Profit or loss on the sale of ${s.label}`, want: s.result, signed: true}));
    const lastY = sol.years[sol.years.length - 1];
    f.push({id: 'asset', label: `Balance of ${pb.name} Account on 31 March ${lastY.y + 1}`, want: sol.ledgers[sol.names.A].closing});
    if (pb.recording === 'provision') f.push({id: 'prov', label: `Balance of Provision for Depreciation Account on 31 March ${lastY.y + 1}`, want: -sol.ledgers[sol.names.PROV].closing});
    return f;
  }
  function problems() {
    const fs = fields();
    const head = st.mode === 'classic'
      ? `<div class="dots">${P.DEP_CASES.map((c, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[c.id] != null ? ' s' + st.pts[c.id] : ''}" data-dp="${i}">${i + 1}</button>`).join('')}<span class="note">${esc(pb.note || '')}</span></div>`
      : `<div class="dmctl"><div class="seg" id="dpLevel">${Object.entries(LV).map(([k, l]) => `<button type="button" data-level="${k}" class="${st.level === k ? 'on' : ''}">${l}</button>`).join('')}</div><span class="row"><button class="btn small" type="button" id="dpNew">🎲 New problem</button><span class="note" id="dpScore">Solved ${st.endless.solved} · ★ ${st.endless.stars}</span></span></div>`;
    const inputs = fs.map(f => { const v = ans[f.id] || {}; return `<label class="dpf${tried ? (v.ok ? ' good' : ' bad') : ''}">${esc(f.label)}${f.signed ? `<span class="seg sm" data-sign="${f.id}">${[['p', 'Profit'], ['l', 'Loss']].map(([s, l]) => `<button type="button" data-v="${s}" class="${v.s === s ? 'on' : ''}">${l}</button>`).join('')}</span>` : ''}<input data-f="${f.id}" inputmode="decimal" value="${esc(v.v || '')}" placeholder="₹" ${done ? 'disabled' : ''}></label>`; }).join('');
    const months = `<div class="tw"><table><thead><tr><th>Year</th>${pb.items.map(it => `<th class="r">${esc(it.label)}</th>`).join('')}</tr></thead><tbody>${sol.years.map(Y => `<tr><td>${Y.label}</td>${pb.items.map(it => { const x = Y.rows.find(z => z.id === it.id); return `<td class="r">${x ? `${x.months} months${x.sold ? ' (to sale)' : ''}` : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    const solution = `<div class="hint sol"><b>Worked solution</b><h4>Working note</h4>${scheduleHTML(sol)}<h4>Ledger accounts</h4><div class="tg">${Object.entries(sol.ledgers).filter(([n]) => n !== 'Depreciation A/c').map(([n, L]) => acctHTML(n, L)).join('')}</div>
      <h4>Journal entries — ${sol.years.find(Y => Y.sales.length) ? sol.years.find(Y => Y.sales.length).label : sol.years[0].label}</h4>${journalHTML((sol.years.find(Y => Y.sales.length) || sol.years[0]).entries)}</div>`;
    return `<section class="panel" id="dpSet"><div class="spread"><div><div class="eyebrow">${st.mode === 'classic' ? `Classic problem ${st.cur + 1} of ${P.DEP_CASES.length}` : `${LV[st.level]} · problem #${st.seed}`}</div><h2>${esc(pb.who)} — ${esc(pb.name)}</h2></div>
        <div class="seg" id="dpMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">Classic (from the notes)</button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless</button></div></div>
      ${head}
      <div class="qbox"><p class="qtext dq">${statement()}</p></div>
      <div class="dstep${done ? ' ok' : ' cur'}"><h4>Your answers <span class="note">— work them out, then check</span></h4><div class="dpform">${inputs}</div>
        ${done ? '' : `<div class="row"><button class="btn primary" type="button" id="dpCheck">Check</button><button class="btn small" type="button" data-hint="1" ${hints >= 1 ? 'disabled' : ''}>Hint · the method</button><button class="btn small" type="button" data-hint="2" ${hints < 1 || hints >= 2 ? 'disabled' : ''}>Hint · months used</button><button class="btn small" type="button" id="dpShow">Show the solution</button></div>`}
        ${msg ? `<div class="msg warn">${msg}</div>` : ''}
        ${hints >= 1 && !done ? `<div class="hint"><b>The method.</b> ${pb.method === 'SLM' ? 'SLM: every year = original cost × rate ÷ 100 (× months ÷ 12 in a part year) — the same amount in each full year.' : 'WDV: every year = book value at the start of the year × rate ÷ 100 (× months ÷ 12 in a part year) — it falls each year.'} Count months from the date of purchase to 31 March, and up to the date of sale. For a sale: charge depreciation up to the date of sale first; book value = cost − all depreciation on that item; sale price − book value = profit (or loss). ${pb.recording === 'asset' ? `With depreciation charged to the asset account, ${esc(pb.name)} Account shows the book value.` : `With a Provision for Depreciation Account, ${esc(pb.name)} Account stays at cost; the provision holds all depreciation charged to date (less the depreciation on items sold).`}</div>` : ''}
        ${hints >= 2 && !done ? `<div class="hint"><b>Months used each year.</b>${months}</div>` : ''}</div>
      ${done ? `<div class="dstep cur"><div class="spread"><h4>Solution</h4><span class="stars">${'★'.repeat(got)}${'☆'.repeat(3 - got)}</span></div>${solution}
        <div class="row"><button class="btn primary" type="button" id="dpNext" ${st.mode === 'classic' && st.cur >= P.DEP_CASES.length - 1 ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next problem ▶' : 'New problem ▶'}</button><button class="btn small" type="button" id="dpAgain">↺ Try again</button></div></div>` : ''}
    </section>`;
  }

  function render(el) {
    if (!pb) load();
    chartW = Math.max(320, Math.min(900, el.clientWidth - 70));
    el.innerHTML = `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapter 15 · Depreciation</div><h1>Depreciation Lab</h1></div>
        <div class="seg" id="dlTab"><button type="button" data-tab="explore" class="${st.tab === 'explore' ? 'on' : ''}">Explore</button><button type="button" data-tab="problems" class="${st.tab === 'problems' ? 'on' : ''}">Problems</button></div></div>
        <p class="note">Depreciation spreads the cost of a fixed asset over the years that use it. <b>SLM</b>: the same amount each year, on original cost. <b>WDV</b>: a fixed rate on the falling book value. It is recorded either by crediting the asset account, or in a Provision for Depreciation Account (the asset stays at cost). <a href="../../site/read/acc/ch15-detail.html" target="_blank" rel="noopener">Chapter 15 notes ↗</a></p></section>
      ${st.tab === 'explore' ? explore() : problems()}`;
    wire(el);
  }
  function wire(el) {
    $('#dlTab').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; save(); render(el); } };
    if (st.tab === 'explore') {
      const set = (k, v) => { st.ex[k] = v; save(); render(el); };
      $('#dxCost').onchange = e => set('cost', e.target.value.replace(/[^\d.]/g, '') || '0');
      $('#dxRate').onchange = e => set('rate', e.target.value.replace(/[^\d.]/g, '') || '0');
      $('#dxMonth').onchange = e => set('month', e.target.value);
      $('#dxYears').onchange = e => set('years', e.target.value);
      $('#dxMethod').onclick = e => { const b = e.target.closest('[data-v]'); if (b) set('method', b.dataset.v); };
      $('#dxRec').onclick = e => { const b = e.target.closest('[data-v]'); if (b) set('recording', b.dataset.v); };
      el.querySelectorAll('[data-rf]').forEach(i => i.onchange = () => { st.rf = Object.assign({c: 500000, s: 50000, n: 6}, st.rf, {[i.dataset.rf]: i.value}); save(); render(el); el.querySelector('details.rf').open = true; });
      return;
    }
    $('#dpMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    el.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { st.cur = +b.dataset.dp; load(); render(el); });
    if ($('#dpLevel')) $('#dpLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#dpNew')) $('#dpNew').onclick = () => { st.seed += 1; load(); render(el); };
    if ($('#dpNext')) $('#dpNext').onclick = () => { if (st.mode === 'classic') st.cur += 1; else st.seed += 1; load(); render(el); $('#dpSet').scrollIntoView({block: 'start'}); };
    if ($('#dpAgain')) $('#dpAgain').onclick = () => { load(); render(el); };
    el.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { ans[i.dataset.f] = Object.assign({}, ans[i.dataset.f], {v: i.value}); });
    el.querySelectorAll('[data-sign]').forEach(sg => sg.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { ans[sg.dataset.sign] = Object.assign({}, ans[sg.dataset.sign], {s: b.dataset.v}); render(el); } });
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { hints = Math.max(hints, +b.dataset.hint); render(el); });
    if ($('#dpShow')) $('#dpShow').onclick = () => finish(el, true);
    if ($('#dpCheck')) $('#dpCheck').onclick = () => {
      const fs = fields(); let all = true, n = 0;
      for (const f of fs) {
        const a = ans[f.id] || {}; let v = null;
        try { v = a.v ? AU.money.rs(a.v) : null; } catch (e) { v = null; }
        const signed = f.signed ? (a.s === 'l' ? -1 : a.s === 'p' ? 1 : 0) * (v || 0) : v;
        a.ok = v != null && (f.signed ? signed === f.want : v === f.want); ans[f.id] = a; if (a.ok) n++; else all = false;
      }
      if (!tried) { first = {n, of: fs.length}; tried = true; }
      if (all) return finish(el, false);
      msg = `${n} of ${fs.length} right. ${fs.some(f => f.signed) ? 'For a sale, choose Profit or Loss too. ' : ''}Try a hint if you are stuck.`;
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

  UI.route('depreciation', {title: 'Depreciation', icon: '↘', render});
})();
