/* Accounting Universe — Subsidiary Books Lab (Chapters 10–11: Cash Book and the other special purpose books).
   Your books: a month of any business (generated, endless) or ABC Traders, split into the books the notes use — the
   double column Cash Book (contra entries marked C), Purchases, Sales and both Return books, the Journal Proper — with the
   reason for each transaction's book and what is posted to the ledger. Which book?: a trainer (the notes' list and
   generated transactions). Problems: the notes' illustrations (single and double column cash book with overdraft,
   Purchases and Sales Books with trade discount, analytical petty cash book) and endless months. All figures: AU.sub. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, G = AU.gen, SB = () => AU.sub, KEY = 'au:sblab', rs = v => AU.money.rs(v);
  let st = Object.assign({tab: 'books', mode: 'classic', cur: 0, level: 'M', seed: 1, pts: {}, endless: {solved: 0, stars: 0},
    ex: {src: 'sweets', level: 'M', seed: 1}, wb: {round: 1, i: 0, right: 0, done: 0, streak: 0, best: 0}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0}, st.endless);
  const save = () => UI.store.set(KEY, st);
  const LV = {E: 'Easy', M: 'Medium', H: 'Hard'}, TOPIC = {E: ['cashbank', 'E'], M: ['credit', 'M'], H: ['mixed', 'M']};
  const KEYS = ['CB', 'P', 'S', 'PR', 'SR', 'JP', 'PC'];
  const MN = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const md = d => `${MN[Number(d.slice(5, 7))]} ${Number(d.slice(8))}`;
  let pb = null, sol = null, ans = {}, first = null, tried = false, done = false, hints = 0, got = 0, msg = '', wbPick = null;

  /* ---------- renderers ---------- */
  function cashBookHTML(r, title) {
    const cb = r.cb, two = !cb.single, pre = (x, side) => x.k ? (side === 'dr' ? 'To ' : 'By ') + x.particulars : x.particulars;
    const cell = (x, side) => {
      if (!x) return `<td></td><td></td><td></td><td></td>${two ? '<td></td>' : ''}`;
      const v = c2 => (x.k ? x[c2] : x.col === c2 ? x.amt : 0), td = a => `<td class="r num">${a ? F(a) : ''}</td>`;
      const c = td(v('cash')) + (two ? td(v('bank')) : '');
      return `<td>${UI.dm(x.date)}</td><td${x.k ? ' class="bal"' : ''}>${esc(pre(x, side))}</td><td class="c">${x.contra ? 'C' : ''}</td>${c}`;
    };
    const n = Math.max(cb.dr.length, cb.cr.length); let body = '';
    for (let i = 0; i < n; i++) body += `<tr>${cell(cb.dr[i], 'dr')}${cell(cb.cr[i], 'cr').replace('<td>', '<td class="mid">')}</tr>`;
    const tots = `<td class="r num">${F(cb.tot.cash)}</td>${two ? `<td class="r num">${F(cb.tot.bank)}</td>` : ''}`;
    body += `<tr class="tot"><td></td><td></td><td></td>${tots}<td class="mid"></td><td></td><td></td>${tots}</tr>`;
    const blank = `<td></td><td></td><td></td><td></td>${two ? '<td></td>' : ''}`, amt = a => `<td class="r num">${a ? F(a) : ''}</td>`;
    const drB = cb.close.cash > 0 || cb.close.bank > 0, crB = cb.close.bank < 0;
    if (drB || crB) body += `<tr class="nb">${drB ? `<td></td><td class="bal">To Balance b/d</td><td></td>${amt(Math.max(cb.close.cash, 0))}${two ? amt(Math.max(cb.close.bank, 0)) : ''}` : blank}${(crB ? `<td></td><td class="bal">By Balance b/d (overdraft)</td><td></td>${amt(0)}${amt(-cb.close.bank)}` : blank).replace('<td>', '<td class="mid">')}</tr>`;
    const hc = two ? '<th class="r">Cash ₹</th><th class="r">Bank ₹</th>' : '<th class="r">Amount ₹</th>';
    return `<div class="tacc full cbk"><div class="cap"><span>Dr.</span><span>${esc(title)}${two ? ' (with Bank Column)' : ' (Single Column)'}</span><span>Cr.</span></div>
      <div class="tw"><table><thead><tr><th>Date</th><th>Receipts</th><th>L.F.</th>${hc}<th class="mid">Date</th><th>Payments</th><th>L.F.</th>${hc}</tr></thead><tbody>${body}</tbody></table></div></div>`;
  }
  function dayBookHTML(k, b, who) {
    const D = SB().DAY[k];
    if (!b.rows.length) return '';
    const rows = b.rows.map(x => {
      const det = x.items ? x.items.map(([d, q, rt]) => `<tr><td></td><td></td><td class="sub">${q} × ${esc(d)} @ ₹${F(rt)}</td><td></td><td class="r num">${F(q * rt)}</td><td></td></tr>`).join('') +
        (x.td ? `<tr><td></td><td></td><td class="sub">Less: Trade discount @ ${x.td}%</td><td></td><td class="r num">${F(x.tdAmt)}</td><td></td></tr>` : '') : '';
      return `<tr class="hd"><td>${UI.dm(x.date)}</td><td>${esc(x.ref || '')}</td><td><b>${esc(x.party)}</b></td><td></td><td></td><td class="r num">${x.items ? '' : F(x.amt)}</td></tr>${det}${x.items ? `<tr><td></td><td></td><td></td><td></td><td class="r num">${F(x.amt)}</td><td class="r num">${F(x.amt)}</td></tr>` : ''}`;
    }).join('');
    return `<div class="tacc full dbk"><div class="cap"><span></span><span>${esc(D.title)}${who ? ' of ' + esc(who) : ''}</span><span></span></div>
      <div class="tw"><table><thead><tr><th>Date</th><th>${esc(D.ref)}</th><th>${esc(D.party)}</th><th>L.F.</th><th class="r">Details ₹</th><th class="r">Amount ₹</th></tr></thead><tbody>${rows}
      <tr class="tot"><td></td><td></td><td>${esc(D.total)} ${D.side === 'dr' ? 'Dr.' : 'Cr.'} (total for the period)</td><td></td><td></td><td class="r num">${F(b.total)}</td></tr></tbody></table></div></div>`;
  }
  function journalHTML(entries) {
    if (!entries.length) return '<p class="note">No entries.</p>';
    return `<div class="tw"><table class="jt"><thead><tr><th>Date</th><th>Particulars</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>${entries.map(e => `<tbody>${e.lines.filter(l => l.side === 'dr').map((l, i) => `<tr><td>${i ? '' : UI.dm(e.date)}</td><td>${esc(l.acc)} <span class="dr">Dr.</span></td><td class="r num">${F(l.amt)}</td><td></td></tr>`).join('')}${e.lines.filter(l => l.side === 'cr').map(l => `<tr><td></td><td class="to">To ${esc(l.acc)}</td><td></td><td class="r num">${F(l.amt)}</td></tr>`).join('')}<tr class="nar"><td></td><td colspan="3">(Being ${esc(e.narration)})</td></tr></tbody>`).join('')}</table></div>`;
  }
  function postingHTML(r) {
    const items = r.posting.map(p => `<li><b>${esc(p.title)}</b> — each party ${p.parties[0].side === 'dr' ? 'debited' : 'credited'} with its own amount (${p.parties.map(x => `${esc(x.party)} ${F(x.amt)}`).join(', ')}); the total <b class="num">${F(p.total)}</b> ${p.side === 'dr' ? 'debited' : 'credited'} to ${esc(p.account)} — “${p.side === 'dr' ? 'To' : 'By'} Sundries as per ${esc(p.title)}”.</li>`);
    items.push('<li><b>Cash Book</b> — it is itself the Cash (and Bank) Account; only the other account of each entry is posted: a receipt “To X” is credited to X (“By Cash A/c”), a payment “By Y” is debited to Y (“To Cash A/c”). Contra entries (C) are not posted.</li>');
    if (r.jp.length) items.push('<li><b>Journal Proper</b> — each entry is posted on both sides, one by one.</li>');
    return `<ul class="post">${items.join('')}</ul>`;
  }
  const chip = k => k ? `<span class="bkc bk-${k}">${esc(SB().BOOKS[k])}</span>` : '<span class="bkc">no book</span>';
  function allBooks(r, who) {
    const days = ['P', 'S', 'PR', 'SR'].map(k => dayBookHTML(k, r.day[k], who)).join('');
    return `${cashBookHTML(r, 'Cash Book' + (who ? ' of ' + who : ''))}
      ${days ? `<h4>Day books</h4><div class="dbks">${days}</div>` : ''}
      <h4>Journal Proper</h4>${journalHTML(r.jp)}
      <h4>Posting to the ledger</h4>${postingHTML(r)}`;
  }

  /* ---------- Your books ---------- */
  function exploreCase() {
    const e = st.ex;
    if (e.src === 'abc') { const biz = UI.biz(); return {name: biz.name, r: SB().fromBusiness(biz)}; }
    const [topic, lv] = TOPIC[e.level], c = {kind: 'biz', spec: {topic, level: lv, seed: e.seed, theme: e.src}}, r = SB().solveCase(c);
    return {name: r.name, r};
  }
  function books() {
    const e = st.ex, {name, r} = exploreCase(), count = k => (r.rows || []).filter(x => x.book === k).length;
    const route = (r.rows || []).map((x, i) => `<tr><td>${UI.dm(x.date)}</td><td>${esc(x.text)}</td><td>${chip(x.book)}${x.jp && x.cb ? ' + ' + chip('JP') : ''}</td><td class="note">${esc(x.why)}</td></tr>`).join('');
    return `<section class="panel"><div class="spread"><h2>${esc(name)} — which book gets what</h2>
        <span class="row"><label class="note">Business <select id="sbSrc">${G.THEMES.map(t => `<option value="${t.id}" ${e.src === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}<option value="abc" ${e.src === 'abc' ? 'selected' : ''}>${esc(UI.biz().name)} (Playground)</option></select></label>
        ${e.src === 'abc' ? '' : `<span class="seg sm" id="sbLv">${Object.entries(LV).map(([k, l]) => `<button type="button" data-v="${k}" class="${e.level === k ? 'on' : ''}">${l}</button>`).join('')}</span><button class="btn small" type="button" id="sbNew">🎲 New month</button>`}</span></div>
      ${route ? `<div class="kpis">${KEYS.filter(k => k !== 'PC').map(k => `<div class="kpi"><small>${esc(SB().BOOKS[k])}</small><b>${k === 'JP' ? r.jp.length : count(k)}</b><i>${k === 'CB' ? `cash ${F(r.cb.close.cash)} · bank ${r.cb.close.bank < 0 ? 'OD ' + F(-r.cb.close.bank) : F(r.cb.close.bank)}` : k === 'JP' ? 'entries (discounts, credit assets…)' : `total ${F(r.day[k].total)}`}</i></div>`).join('')}</div>
      <div class="tw"><table class="route"><thead><tr><th>Date</th><th>Transaction</th><th>Book</th><th>Why</th></tr></thead><tbody>${route}</tbody></table></div>
      <h3>The books</h3>${allBooks(r, name)}` : `<p class="note">${esc(name)} has no transactions yet. <a href="#/playground">Open the Playground</a> or pick another business.</p>`}
      <p class="note">Golden filters: cash or bank moves → Cash Book · credit <b>and</b> goods → Purchases / Sales Book · goods bought or sold on credit coming back → the Return books · everything else (credit assets, drawings in goods, discounts, depreciation, bad debts) → Journal Proper. <a href="../../${esc(P.notes.cashbook)}" target="_blank" rel="noopener">Ch 10 notes ↗</a> · <a href="../../${esc(P.notes.daybooks)}" target="_blank" rel="noopener">Ch 11 notes ↗</a></p></section>`;
  }

  /* ---------- Which book? ---------- */
  function queue() {
    const r = G.rng(500 + st.wb.round), d = G.make({topic: 'mixed', level: 'H', seed: st.wb.round, theme: G.THEMES[st.wb.round % G.THEMES.length].id});
    const gen = d.txns.filter(t => t.action !== 'closingStock').map(t => { const b = SB().bookOf(t); return [G.say(t), b.book, b.why]; });
    const fixed = P.SB_WHICH.slice(), out = [];
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    shuf(fixed); shuf(gen);
    while (fixed.length || gen.length) { if (fixed.length) out.push(fixed.pop()); if (gen.length) out.push(gen.pop()); }
    return out.slice(0, 30);
  }
  function which() {
    const w = st.wb, Q = queue();
    if (w.i >= Q.length) return `<section class="panel"><h2>Round ${w.round} finished</h2><p>You got <b>${w.right} of ${w.done}</b> right. Best streak: ${w.best}.</p><div class="row"><button class="btn primary" type="button" id="wbNew">New round ▶</button></div></section>`;
    const [q, k, why] = Q[w.i], pk = wbPick;
    return `<section class="panel" id="wbBox"><div class="spread"><div><div class="eyebrow">Which book? · ${w.i + 1} of ${Q.length}</div><h2>In which book is it recorded first?</h2></div><span class="note" id="wbScore">Right ${w.right} of ${w.done} · streak ${w.streak} · best ${w.best}</span></div>
      <div class="qbox"><p class="qtext dq">${esc(q)}</p></div>
      <div class="pk6">${KEYS.map(v => `<button type="button" data-k="${v}" class="${pk ? (v === k ? 'good' : v === pk ? 'bad' : '') : ''}" ${pk ? 'disabled' : ''}>${esc(SB().BOOKS[v])}</button>`).join('')}</div>
      ${pk ? `<div class="msg ${pk === k ? 'ok' : 'warn'}"><b>${pk === 'show' ? `${SB().BOOKS[k]}.` : pk === k ? 'Right.' : `It goes to the ${SB().BOOKS[k]}.`}</b> ${esc(why)}</div><div class="row"><button class="btn primary" type="button" id="wbNext">Next ▶</button></div>`
        : '<div class="row"><button class="btn small" type="button" id="wbShow">Show the answer</button></div>'}</section>`;
  }

  /* ---------- Problems ---------- */
  function load() {
    if (st.mode === 'classic') { st.cur = Math.max(0, Math.min(P.SB_CASES.length - 1, st.cur)); pb = P.SB_CASES[st.cur]; }
    else { const [topic, lv] = TOPIC[st.level]; pb = {id: `sb-${st.level}-${st.seed}`, kind: 'biz', spec: {topic, level: lv, seed: st.seed, theme: G.THEMES[(st.seed * 7 + st.level.charCodeAt(0)) % G.THEMES.length].id}}; }
    sol = SB().solveCase(pb); if (pb.kind === 'biz') pb = Object.assign({}, pb, {who: sol.name, month: 'April 2026'});
    save(); ans = {}; first = null; tried = false; done = false; hints = 0; got = 0; msg = '';
  }
  function statement() {
    const R = v => '₹' + F(rs(v)), list = rows => `<ol class="tx">${rows.map(x => `<li><b>${md(x.date)}</b> ${esc(x.text)}</li>`).join('')}</ol>`;
    if (pb.kind === 'petty') return `The petty cashier of ${esc(pb.who)} receives an imprest of ${R(pb.imprest)} on 1 April 2026. Payments in April:${list(pb.rows.map(([date, text, , amt]) => ({date, text: `${text} ₹${F(rs(amt))}`})))}Prepare an analytical petty cash book with columns for ${pb.cols.map(esc).join(', ')}; balance it and show the reimbursement on 1 May.`;
    if (pb.kind === 'day') return `${esc(pb.who)}, ${pb.month}:${list(pb.rows)}Prepare the ${esc(SB().DAY[pb.book].title)} and post it to the ledger. Say where the other transactions go.`;
    if (pb.kind === 'cash') {
      const o = pb.opening;
      return `Record the following transactions of ${esc(pb.who)} in ${pb.single ? 'a single column cash book' : 'a cash book with cash and bank columns'} for ${pb.month} and balance it.${list([{date: pb.start, text: `Cash in hand ${R(o.cash)}${o.bank ? `; ${o.bank < 0 ? 'bank overdraft' : 'cash at bank'} ${R(Math.abs(o.bank))}` : ''}`}, ...pb.rows])}`;
    }
    return `${esc(pb.who)} started business in April 2026. Record its transactions in the proper books — the Cash Book (cash and bank columns), the Purchases, Sales and Return books and the Journal Proper — and balance the Cash Book:${list(sol.rows.filter(x => x.book))}`;
  }
  function fields() {
    if (pb.kind === 'petty') return [...pb.cols.map((c, i) => ({id: 'c' + i, label: `${c} — column total`, want: sol.tot[c]})), {id: 'spent', label: 'Total spent (= reimbursement on 1 May)', want: sol.spent}, {id: 'bal', label: 'Balance c/d on 30 April', want: sol.balance}];
    if (pb.kind === 'day') {
      const b = sol.day[pb.book];
      return [{id: 'total', label: `${SB().DAY[pb.book].title} total — posted to ${SB().DAY[pb.book].total}`, want: b.total},
        ...[...new Set(b.rows.map(x => x.party))].map((p, i) => ({id: 'p' + i, label: `${p} — balance of the account`, want: Math.abs(sol.parties[p])}))];
    }
    const f = [{id: 'cash', label: 'Cash in hand (balance c/d, cash column)', want: sol.cb.close.cash}];
    if (!sol.cb.single) f.push({id: 'bank', label: 'Bank column balance c/d', want: sol.cb.close.bank, signed: true});
    if (pb.kind === 'cash') { f.push({id: 'tc', label: 'Total of the cash column', want: sol.cb.tot.cash}); if (!sol.cb.single) f.push({id: 'tb', label: 'Total of the bank column', want: sol.cb.tot.bank}); }
    else ['P', 'S', 'PR', 'SR'].forEach(k => { if (sol.day[k].rows.length) f.push({id: 'd' + k, label: `${SB().DAY[k].title} total`, want: sol.day[k].total}); });
    return f;
  }
  function method() {
    if (pb.kind === 'petty') return 'Each payment goes in the Total column and in one analysis column. Column totals added together must equal the Total column. Balance = imprest − total spent; the chief cashier reimburses exactly the amount spent, so the petty cashier starts again with the full imprest.';
    if (pb.kind === 'day') return `Only credit dealings in goods go into a day book. For each invoice: list price × quantity, less trade discount (never posted to any account) = the amount. Cash dealings → Cash Book; credit assets → Journal Proper. Post each party with its own invoices; post the total to ${esc(SB().DAY[pb.book].total)}.`;
    return 'Receipts on the debit side (“To …”), payments on the credit side (“By …”). A cheque received and deposited goes in the bank column. Cash ↔ bank: both columns, marked C. A dishonoured cheque: credit the bank column (“By customer”). A discount on settlement: only the money in the Cash Book; the discount through the Journal Proper. Credit dealings in goods → day books. Balance each column: the bigger side minus the smaller — a bank credit balance is an overdraft, carried down on the debit side (“To Balance c/d”).';
  }
  function working() {
    if (pb.kind === 'petty') return `<div class="tw"><table><thead><tr><th>Payment</th><th>Column</th><th class="r">₹</th></tr></thead><tbody>${pb.rows.map(([, t, c, a]) => `<tr><td>${esc(t)}</td><td>${esc(pb.cols[c])}</td><td class="r num">${F(rs(a))}</td></tr>`).join('')}</tbody></table></div>`;
    if (pb.kind === 'day') return `<p>${sol.day[pb.book].rows.map(x => `${esc(x.party)}: ${x.items ? `${F(x.gross)}${x.td ? ` − ${x.td}% = ${F(x.amt)}` : ''}` : F(x.amt)}`).join(' · ')}. Left out: ${pb.rows.filter(x => x.goes).map(x => `${md(x.date)} → ${SB().BOOKS[x.goes]}`).join(', ') || 'none'}.</p>`;
    const cb = sol.cb, side = (col, s) => cb[s].filter(x => x.col === col && x.k !== 'cd').reduce((t, x) => t + x.amt, 0);
    const route = pb.kind === 'biz' ? `<div class="tw"><table class="route"><tbody>${sol.rows.filter(x => x.book).map(x => `<tr><td>${md(x.date)}</td><td>${esc(x.text)}</td><td>${chip(x.book)}${x.jp && x.cb ? ' + ' + chip('JP') : ''}</td></tr>`).join('')}</tbody></table></div>` : '';
    return `${route}<p>Cash column: receipts ${F(side('cash', 'dr'))}, payments ${F(side('cash', 'cr'))}.${cb.single ? '' : ` Bank column: debit side ${F(side('bank', 'dr'))}, credit side ${F(side('bank', 'cr'))}.`}</p>`;
  }
  function solutionHTML() {
    if (pb.kind === 'petty') {
      const cols = pb.cols;
      return `<div class="tw"><table class="pcb"><thead><tr><th>Date</th><th>Particulars</th><th class="r">Total ₹</th>${cols.map(c => `<th class="r">${esc(c)}</th>`).join('')}</tr></thead><tbody>
        <tr><td>01/04</td><td>To Cash A/c (imprest) — received ${F(rs(pb.imprest))}</td><td></td>${cols.map(() => '<td></td>').join('')}</tr>
        ${pb.rows.map(([d, t, c, a]) => `<tr><td>${UI.dm(d)}</td><td>By ${esc(t)}</td><td class="r num">${F(rs(a))}</td>${cols.map((x, i) => `<td class="r num">${i === c ? F(rs(a)) : ''}</td>`).join('')}</tr>`).join('')}
        <tr class="tot"><td></td><td>Total payments</td><td class="r num">${F(sol.spent)}</td>${cols.map(c => `<td class="r num">${F(sol.tot[c])}</td>`).join('')}</tr>
        <tr><td>30/04</td><td>By Balance c/d</td><td class="r num">${F(sol.balance)}</td>${cols.map(() => '<td></td>').join('')}</tr>
        <tr><td>01/05</td><td>To Balance b/d ${F(sol.balance)} · To Cash A/c (reimbursement) ${F(sol.reimburse)}</td><td></td>${cols.map(() => '<td></td>').join('')}</tr></tbody></table></div>
        <p class="note">Check: ${cols.map(c => F(sol.tot[c])).join(' + ')} = ${F(sol.spent)} = Total column ✔. Each column total is debited to its expense account; the total is credited to Petty Cash A/c.</p>`;
    }
    if (pb.kind === 'day') return `${dayBookHTML(pb.book, sol.day[pb.book], pb.who)}<p class="note">Left out: ${pb.rows.filter(x => x.goes).map(x => `${md(x.date)} → ${SB().BOOKS[x.goes]}`).join('; ')}.</p>${sol.jp.length ? `<h4>Journal Proper</h4>${journalHTML(sol.jp)}` : ''}<h4>Posting</h4>${postingHTML(sol)}`;
    return allBooks(sol, pb.who);
  }
  function problems() {
    const fs = fields();
    const head = st.mode === 'classic'
      ? `<div class="dots">${P.SB_CASES.map((c, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[c.id] != null ? ' s' + st.pts[c.id] : ''}" data-sp="${i}">${i + 1}</button>`).join('')}<span class="note">${esc(pb.note || '')}</span></div>`
      : `<div class="dmctl"><div class="seg" id="spLevel">${Object.entries(LV).map(([k, l]) => `<button type="button" data-level="${k}" class="${st.level === k ? 'on' : ''}">${l}</button>`).join('')}</div><span class="row"><button class="btn small" type="button" id="spNew">🎲 New problem</button><span class="note" id="spScore">Solved ${st.endless.solved} · ★ ${st.endless.stars}</span></span></div>`;
    const inputs = fs.map(f => { const v = ans[f.id] || {}; return `<label class="dpf${tried ? (v.ok ? ' good' : ' bad') : ''}">${esc(f.label)}${f.signed ? `<span class="seg sm" data-sign="${f.id}">${[['p', 'Debit balance'], ['l', 'Overdraft (credit)']].map(([s, l]) => `<button type="button" data-v="${s}" class="${v.s === s ? 'on' : ''}">${l}</button>`).join('')}</span>` : ''}<input data-f="${f.id}" inputmode="decimal" value="${esc(v.v || '')}" placeholder="₹" ${done ? 'disabled' : ''}></label>`; }).join('');
    const title = {cash: 'Cash Book', day: SB().DAY[pb.book] ? SB().DAY[pb.book].title : '', petty: 'Petty Cash Book', biz: 'all the books'}[pb.kind];
    return `<section class="panel" id="spSet"><div class="spread"><div><div class="eyebrow">${st.mode === 'classic' ? `Classic problem ${st.cur + 1} of ${P.SB_CASES.length}` : `${LV[st.level]} · problem #${st.seed}`}</div><h2>${esc(pb.who)} — ${esc(title)}</h2></div>
        <div class="seg" id="spMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">Classic (from the notes)</button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless</button></div></div>
      ${head}
      <div class="qbox"><div class="qtext dq">${statement()}</div></div>
      <div class="dstep${done ? ' ok' : ' cur'}"><h4>Your answers <span class="note">— work them out, then check</span></h4><div class="dpform">${inputs}</div>
        ${done ? '' : `<div class="row"><button class="btn primary" type="button" id="spCheck">Check</button><button class="btn small" type="button" data-hint="1" ${hints >= 1 ? 'disabled' : ''}>Hint · the method</button><button class="btn small" type="button" data-hint="2" ${hints < 1 || hints >= 2 ? 'disabled' : ''}>Hint · the working</button><button class="btn small" type="button" id="spShow">Show the solution</button></div>`}
        ${msg ? `<div class="msg warn">${msg}</div>` : ''}
        ${hints >= 1 && !done ? `<div class="hint"><b>The method.</b> ${method()}</div>` : ''}
        ${hints >= 2 && !done ? `<div class="hint"><b>The working.</b>${working()}</div>` : ''}</div>
      ${done ? `<div class="dstep cur"><div class="spread"><h4>Solution</h4><span class="stars">${'★'.repeat(got)}${'☆'.repeat(3 - got)}</span></div><div class="hint sol"><b>Worked solution</b>${solutionHTML()}</div>
        <div class="row"><button class="btn primary" type="button" id="spNext" ${st.mode === 'classic' && st.cur >= P.SB_CASES.length - 1 ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next problem ▶' : 'New problem ▶'}</button><button class="btn small" type="button" id="spAgain">↺ Try again</button></div></div>` : ''}
    </section>`;
  }

  function render(el) {
    if (!pb) load();
    const tabs = [['books', 'Your books'], ['which', 'Which book?'], ['problems', 'Problems']];
    let mainHTML = '';
    try { mainHTML = st.tab === 'books' ? books() : st.tab === 'which' ? which() : problems(); }
    catch (e) { mainHTML = `<section class="panel"><div class="msg err">${esc(e.message)}</div><p class="note">Pick another business or a new month.</p></section>`; }
    el.innerHTML = `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapters 10–11 · Special purpose books</div><h1>Subsidiary Books Lab</h1></div>
        <div class="seg" id="slTab">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${st.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="note">As dealings grow, the journal is split into special purpose books: the <b>Cash Book</b> for every cash and bank dealing (it is the Cash Account too), the <b>Purchases</b> and <b>Sales Books</b> for credit dealings in goods, two <b>Return books</b>, and the <b>Journal Proper</b> for everything else. Only the totals of the day books are posted to the goods accounts.</p></section>
      ${mainHTML}`;
    wire(el);
  }
  function wire(el) {
    $('#slTab').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; save(); render(el); } };
    if (st.tab === 'books') {
      if ($('#sbSrc')) $('#sbSrc').onchange = e => { st.ex.src = e.target.value; st.ex.seed = 1; save(); render(el); };
      if ($('#sbLv')) $('#sbLv').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { st.ex.level = b.dataset.v; save(); render(el); } };
      if ($('#sbNew')) $('#sbNew').onclick = () => { st.ex.seed += 1; save(); render(el); };
      return;
    }
    if (st.tab === 'which') {
      const w = st.wb, box = $('#wbBox'), k = () => queue()[w.i][1];
      const answer = pick => { wbPick = pick; w.done += 1; if (pick === k()) { w.right += 1; w.streak += 1; w.best = Math.max(w.best, w.streak); } else w.streak = 0; save(); render(el); };
      if (box) box.querySelector('.pk6').onclick = e => { const b = e.target.closest('[data-k]'); if (b && !wbPick) answer(b.dataset.k); };
      if ($('#wbShow')) $('#wbShow').onclick = () => answer('show');
      if ($('#wbNext')) $('#wbNext').onclick = () => { w.i += 1; wbPick = null; save(); render(el); };
      if ($('#wbNew')) $('#wbNew').onclick = () => { Object.assign(w, {round: w.round + 1, i: 0, right: 0, done: 0, streak: 0}); wbPick = null; save(); render(el); };
      return;
    }
    $('#spMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { st.cur = +b.dataset.sp; load(); render(el); });
    if ($('#spLevel')) $('#spLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#spNew')) $('#spNew').onclick = () => { st.seed += 1; load(); render(el); };
    if ($('#spNext')) $('#spNext').onclick = () => { if (st.mode === 'classic') st.cur += 1; else st.seed += 1; load(); render(el); $('#spSet').scrollIntoView({block: 'start'}); };
    if ($('#spAgain')) $('#spAgain').onclick = () => { load(); render(el); };
    el.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { ans[i.dataset.f] = Object.assign({}, ans[i.dataset.f], {v: i.value}); });
    el.querySelectorAll('[data-sign]').forEach(sg => sg.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { ans[sg.dataset.sign] = Object.assign({}, ans[sg.dataset.sign], {s: b.dataset.v}); render(el); } });
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { hints = Math.max(hints, +b.dataset.hint); render(el); });
    if ($('#spShow')) $('#spShow').onclick = () => finish(el, true);
    if ($('#spCheck')) $('#spCheck').onclick = () => {
      const fs = fields(); let all = true, n = 0;
      for (const f of fs) {
        const a = ans[f.id] || {}; let v = null;
        try { v = a.v ? rs(String(a.v).replace(/[^\d.]/g, '')) : null; } catch (e) { v = null; }
        // a signed answer: a nil balance needs no side
        const signed = f.signed ? (v === 0 ? 0 : (a.s === 'l' ? -1 : a.s === 'p' ? 1 : 0) * (v || 0)) : v;
        a.ok = v != null && (f.signed ? signed === f.want : v === f.want); ans[f.id] = a; if (a.ok) n++; else all = false;
      }
      if (!tried) { first = {n, of: fs.length}; tried = true; }
      if (all) return finish(el, false);
      msg = `${n} of ${fs.length} right. ${fs.some(f => f.signed) ? 'For the bank column, say whether it is a debit balance or an overdraft. ' : ''}Try a hint if you are stuck.`;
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

  UI.route('daybooks', {title: 'Subsidiary Books', icon: '📒', render});
})();
