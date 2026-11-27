/* Accounting Universe — Bank Reconciliation Lab (Chapter 13).
   Explore: "Match the books" — a month of a business's bank column and the bank's pass book; tick the items in both, and the
   unticked ones become the BRS (from either book) and the amended cash book. Any theme business, or the Playground's own bank
   account (AU.brs.fromBusiness). Then a BRS builder: Plus/Minus and Add/Less side by side, from either book, favourable or overdraft.
   Plus or Minus?: a trainer on placing an item, amended-cash-book-or-BRS, and the notes' MCQs and A–R.
   Problems: the notes' Illustrations 1–8 and the case study, and endless problems (AU.gen.brsCase). Every figure comes from AU.brs. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, G = AU.gen, B = () => AU.brs, KEY = 'au:brslab', rs = v => AU.money.rs(v);
  let st = Object.assign({tab: 'explore', mode: 'classic', cur: 0, level: 'M', seed: 1, pts: {}, endless: {solved: 0, stars: 0},
    mx: {src: 'sweets', level: 'M', seed: 1, from: 'cb'},
    bd: {from: 'cb', bal: '25000', od: false, a: {unpresented: '6000', uncollected: '9000', charges: '', interestOD: '', interestCr: '500', directDeposit: '', standing: '', dishonour: ''}},
    wb: {round: 1, i: 0, right: 0, done: 0, streak: 0, best: 0}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0}, st.endless);
  const save = () => UI.store.set(KEY, st);
  const LV = {E: 'Easy', M: 'Medium', H: 'Hard'};
  const MON = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const longDate = d => `${ord(Number(d.slice(8)))} ${MON[Number(d.slice(5, 7))]}, ${d.slice(0, 4)}`;
  const num = v => { try { return rs(String(v).replace(/[^\d.]/g, '') || '0'); } catch (e) { return 0; } };
  const BOOKN = {cb: 'cash book', pb: 'pass book'};
  let pb = null, sol = null, ans = {}, first = null, tried = false, done = false, hints = 0, got = 0, msg = '', wbPick = null;
  let mxTicks = null, mxKey = '', mxShown = false, mxMsg = '';

  /* ---------- renderers ---------- */
  /** the BRS in the notes' Plus/Minus format */
  function brsTable(b, who, date) {
    const startCol = b.start >= 0 ? 0 : 1, cell = (v, c, i) => `<td class="r num">${c === i ? F(v) : ''}</td>`;
    return `<div class="tw"><table class="brs"><caption>Bank Reconciliation Statement${who ? ` of ${esc(who)}` : ''}${date ? ` as on ${esc(longDate(date))}` : ''}</caption>
      <thead><tr><th>S.No.</th><th>Particulars</th><th class="r">Plus Items (₹)</th><th class="r">Minus Items (₹)</th></tr></thead><tbody>
      <tr class="st"><td></td><td>${esc(b.startLabel)}</td>${cell(Math.abs(b.start), startCol, 0)}${cell(Math.abs(b.start), startCol, 1)}</tr>
      ${b.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.label)}</td>${cell(r.amt, r.side === 'plus' ? 0 : 1, 0)}${cell(r.amt, r.side === 'plus' ? 0 : 1, 1)}</tr>`).join('')}
      <tr class="tot"><td></td><td>Total</td><td class="r num">${F(b.plus)}</td><td class="r num">${F(b.minus)}</td></tr>
      <tr class="res"><td></td><td><b>${esc(b.endLabel)}</b> <span class="note">(${b.result >= 0 ? 'Plus − Minus' : 'Minus − Plus'})</span></td><td class="r num" colspan="2"><b>${F(Math.abs(b.result))}</b></td></tr></tbody></table></div>`;
  }
  /** the same statement in the Add/Less format — with an overdraft written as a positive figure, every item reverses */
  function addLessTable(b) {
    const a = b.addLess, part = (rows, tot) => rows.map((r, i) => `<tr><td class="ind">${esc(r.label)}</td><td class="r num">${F(r.amt)}</td><td class="r num">${i === rows.length - 1 ? F(tot) : ''}</td></tr>`).join('');
    return `<div class="tw"><table class="brs al"><thead><tr><th>Particulars</th><th class="r">₹</th><th class="r">₹</th></tr></thead><tbody>
      <tr class="st"><td>${esc(b.startLabel)}</td><td></td><td class="r num">${F(a.start)}</td></tr>
      ${a.add.length ? `<tr><td colspan="3"><b>Add:</b>${a.od ? ' <span class="note">(items that make the overdraft bigger)</span>' : ''}</td></tr>${part(a.add, a.addT)}<tr class="tot"><td></td><td></td><td class="r num">${F(a.sub)}</td></tr>` : ''}
      ${a.less.length ? `<tr><td colspan="3"><b>Less:</b>${a.od ? ' <span class="note">(items that make the overdraft smaller)</span>' : ''}</td></tr>${part(a.less, a.lessT)}` : ''}
      <tr class="res"><td><b>${esc(b.endLabel)}</b></td><td></td><td class="r num"><b>${F(Math.abs(b.result))}</b></td></tr></tbody></table></div>
      ${a.flips ? `<p class="note">${F(a.sub)} − ${F(a.lessT)} is negative: the ${a.od ? 'overdraft has turned into a favourable balance' : 'balance has turned into an overdraft'} of ${F(Math.abs(b.result))}.</p>` : ''}`;
  }
  /** amended cash book (bank column only), T-format */
  function amendedTable(am, who) {
    const n = Math.max(am.dr.length, am.cr.length), cell = x => x ? `<td>${x.date ? UI.dm(x.date) : ''}</td><td>${esc(x.p)}</td><td class="r num">${F(x.amt)}</td>` : '<td></td><td></td><td></td>';
    let body = ''; for (let i = 0; i < n; i++) body += `<tr>${cell(am.dr[i])}${cell(am.cr[i]).replace('<td>', '<td class="mid">')}</tr>`;
    const bd = am.close >= 0 ? `<tr><td></td><td>To Balance b/d</td><td class="r num">${F(am.close)}</td><td class="mid"></td><td></td><td></td></tr>` : `<tr><td></td><td></td><td></td><td class="mid"></td><td>By Balance b/d (overdraft)</td><td class="r num">${F(-am.close)}</td></tr>`;
    return `<div class="tacc full dep"><div class="cap"><span>Dr.</span><span>Cash Book (Bank Column only) — Amended${who ? ' · ' + esc(who) : ''}</span><span>Cr.</span></div><div class="tw"><table><thead><tr><th>Date</th><th>Particulars</th><th class="r">₹</th><th class="mid">Date</th><th>Particulars</th><th class="r">₹</th></tr></thead><tbody>${body}<tr class="tot"><td></td><td></td><td class="r num">${F(am.tot)}</td><td class="mid"></td><td></td><td class="r num">${F(am.tot)}</td></tr>${bd}</tbody></table></div></div>`;
  }
  /** extracts: the bank column of the cash book and the pass book; tick = 'none' | 'play' (buttons) | 'show' (✓ marks) */
  function cbExtract(r, mode, ticks, marks) {
    const tk = (i, on) => mode === 'play' ? `<button type="button" class="tk${on ? ' on' : ''}${marks ? (marks.cb[i] ? ' ok' : ' bad') : ''}" data-tk="cb:${i}" aria-pressed="${on}" title="Tick if it is also in the pass book">✓</button>` : mode === 'show' && on ? '<span class="tkm">✓</span>' : '';
    const rows = r.cbRows.map((x, i) => { const on = mode === 'play' ? ticks.cb.includes(i) : x.tick; return `<tr class="${mode === 'show' && !x.tick ? 'unt' : ''}"><td>${UI.dm(x.date)}</td><td>${esc(x.p)}</td><td class="r num">${x.side === 'dr' ? F(x.amt) : ''}</td><td class="r num">${x.side === 'cr' ? F(x.amt) : ''}</td><td class="c">${tk(i, on)}</td></tr>`; }).join('');
    return `<div class="bkx"><h4>Cash Book (bank column)</h4><div class="tw"><table class="xt"><thead><tr><th>Date</th><th>Particulars</th><th class="r">Dr. (receipts) ₹</th><th class="r">Cr. (payments) ₹</th><th class="c">✓</th></tr></thead><tbody>
      <tr class="bal"><td></td><td>${r.cbOpen >= 0 ? 'To Balance b/d' : 'By Balance b/d (overdraft)'}</td><td class="r num">${r.cbOpen >= 0 ? F(r.cbOpen) : ''}</td><td class="r num">${r.cbOpen < 0 ? F(-r.cbOpen) : ''}</td><td></td></tr>${rows}
      <tr class="bal"><td></td><td>Closing balance (${r.cbClose >= 0 ? 'Dr. — in the bank' : 'Cr. — overdraft'})</td><td class="r num" colspan="2"><b>${F(Math.abs(r.cbClose))}</b></td><td></td></tr></tbody></table></div></div>`;
  }
  function pbExtract(r, mode, ticks, marks) {
    const tk = (j, on) => mode === 'play' ? `<button type="button" class="tk${on ? ' on' : ''}${marks ? (marks.pb[j] ? ' ok' : ' bad') : ''}" data-tk="pb:${j}" aria-pressed="${on}" title="Tick if it is also in the cash book">✓</button>` : mode === 'show' && on ? `<span class="tkm" title="${r.pbRows[j].with === 'prior' ? 'in last month’s BRS' : ''}">✓${r.pbRows[j].with === 'prior' ? '*' : ''}</span>` : '';
    const bl = v => `${F(Math.abs(v))} ${v >= 0 ? 'Cr.' : 'Dr.'}`;
    const rows = r.pbRows.map((x, j) => { const on = mode === 'play' ? ticks.pb.includes(j) : x.tick; return `<tr class="${mode === 'show' && !x.tick ? 'unt' : ''}"><td>${UI.dm(x.date)}</td><td>${esc(x.p)}</td><td class="r num">${x.wd ? F(x.wd) : ''}</td><td class="r num">${x.dep ? F(x.dep) : ''}</td><td class="r num">${bl(x.bal)}</td><td class="c">${tk(j, on)}</td></tr>`; }).join('');
    return `<div class="bkx"><h4>Pass Book (bank statement)</h4><div class="tw"><table class="xt"><thead><tr><th>Date</th><th>Particulars</th><th class="r">Withdrawals ₹</th><th class="r">Deposits ₹</th><th class="r">Balance ₹</th><th class="c">✓</th></tr></thead><tbody>
      <tr class="bal"><td></td><td>Balance b/d</td><td></td><td></td><td class="r num">${bl(r.pbOpen)}</td><td></td></tr>${rows}</tbody></table></div></div>`;
  }
  const priorNote = r => (r.prior && r.prior.length ? `<p class="note">Last month’s BRS: ${r.prior.map(p => `${esc(p.p)}, ₹${F(p.amt)}, ${p.kind === 'unpresented' ? 'not presented' : 'not collected'} at the end of last month`).join('; ')} — that is why the two opening balances differ.</p>` : '');

  /* ---------- Explore · Match the books ---------- */
  function mxCase() {
    const m = st.mx;
    if (m.src === 'abc') { const biz = UI.biz(), r = B().fromBusiness(biz, {seed: m.seed}); return r ? {name: biz.name, r, date: r.spec.end} : {name: biz.name, r: null}; }
    const c = G.brsExtract(m.level, m.seed, m.src), r = B().solveCase(c);
    return {name: c.who, r, date: c.date, month: c.month};
  }
  function marksOf(r) {
    return {cb: r.cbRows.map((x, i) => x.tick === mxTicks.cb.includes(i)), pb: r.pbRows.map((x, j) => x.tick === mxTicks.pb.includes(j))};
  }
  function match() {
    const m = st.mx, {name, r, date, month} = mxCase(), key = `${m.src}|${m.level}|${m.seed}`;
    if (key !== mxKey) { mxKey = key; mxTicks = {cb: [], pb: []}; mxShown = false; mxMsg = ''; }
    const head = `<div class="spread"><h2>Match the books${r ? ` — ${esc(name)}${month ? ', ' + esc(month) : ''}` : ''}</h2>
      <span class="row"><label class="note">Business <select id="mxSrc">${G.THEMES.map(t => `<option value="${t.id}" ${m.src === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}<option value="abc" ${m.src === 'abc' ? 'selected' : ''}>${esc(UI.biz().name)} (Playground)</option></select></label>
      ${m.src === 'abc' ? '' : `<span class="seg sm" id="mxLv">${Object.entries(LV).map(([k, l]) => `<button type="button" data-v="${k}" class="${m.level === k ? 'on' : ''}">${l}</button>`).join('')}</span>`}<button class="btn small" type="button" id="mxNew">🎲 ${m.src === 'abc' ? 'Other clearing days' : 'New month'}</button></span></div>`;
    if (!r) return `<section class="panel">${head}<p class="note">${esc(name)} has no bank transactions yet. In the <a href="#/playground">Playground</a>, deposit cash in the bank or pay by cheque, or pick another business.</p></section>`;
    const marks = mxMsg ? marksOf(r) : null, solved = mxShown;
    const body = solved
      ? `<div class="tg">${cbExtract(r, 'show')}${pbExtract(r, 'show')}</div>${priorNote(r)}${mxSolution(r, name, date)}`
      : `<p class="note">The firm’s bank column and the bank’s statement of the same account. Tick (✓) every item that appears in <b>both</b> — same cheque, same amount, on opposite sides (a receipt in the cash book is a deposit in the pass book). What stays unticked explains why the two closing balances differ.${m.src === 'abc' ? ' The bank statement is made from your own Playground business: cash deposited is credited the same day, a cheque takes a few days to clear, and the bank adds its charges and interest at the end.' : ''}</p>
        <div class="tg">${cbExtract(r, 'play', mxTicks, marks)}${pbExtract(r, 'play', mxTicks, marks)}</div>${priorNote(r)}
        ${mxMsg ? `<div class="msg ${mxMsg.ok ? 'ok' : 'warn'}">${mxMsg.text}</div>` : ''}
        <div class="row"><button class="btn primary" type="button" id="mxCheck">Check my ticks</button><button class="btn small" type="button" id="mxShow">Tick for me</button></div>`;
    return `<section class="panel" id="mxBox">${head}${body}</section>`;
  }
  function mxSolution(r, name, date) {
    const from = st.mx.from, b = from === 'cb' ? r.brs : B().statement({from: 'pb', bal: r.pbClose, items: r.items});
    const am = B().amended(r.cbClose, r.items, {end: date}), rest = r.items.filter(i => !B().resolve(i).amend);
    return `<div class="msg ok"><b>The unticked items</b> are the reconciling items: unticked in the cash book = not yet in the pass book (cheques not presented or not collected); unticked in the pass book = not yet in the cash book (charges, interest, direct deposits, standing instructions, dishonour).</div>
      <ol class="tx">${r.items.map(i => { const x = B().resolve(i); return `<li>${esc(i.text)} — <b>${F(x.amt)}</b> <span class="bkc">${esc(B().GROUPS[x.group].split(' — ')[1] || B().GROUPS[x.group])}</span></li>`; }).join('')}</ol>
      <div class="spread"><h3>The BRS</h3><span class="seg sm" id="mxFrom"><button type="button" data-v="cb" class="${from === 'cb' ? 'on' : ''}">Start from the cash book</button><button type="button" data-v="pb" class="${from === 'pb' ? 'on' : ''}">Start from the pass book</button></span></div>
      ${brsTable(b, name, date)}
      <p class="msg ok">${from === 'cb' ? `${esc(b.endLabel)} ${F(Math.abs(b.result))} — exactly the closing balance of the pass book ✓` : `${esc(b.endLabel)} ${F(Math.abs(b.result))} — exactly the closing balance of the cash book ✓ (every item is reversed)`}</p>
      <h3>Or: amend the cash book first</h3>
      <p class="note">The firm records in its own cash book what only the bank has recorded; the amended balance (${am.close >= 0 ? '' : 'overdraft '}${F(Math.abs(am.close))}) is the bank balance for the Balance Sheet. Only cheques not yet presented or collected stay in the BRS.</p>
      <div class="tg">${amendedTable(am, name)}${brsTable(B().statement({from: 'cb', bal: am.close, items: rest, amended: true}), '', '')}</div>
      <div class="row"><button class="btn small" type="button" id="mxAgain">↺ Untick and try again</button></div>`;
  }

  /* ---------- Explore · BRS builder ---------- */
  const BD_KINDS = ['unpresented', 'uncollected', 'charges', 'interestOD', 'interestCr', 'directDeposit', 'standing', 'dishonour'];
  function builder() {
    const v = st.bd, bal = num(v.bal) * (v.od ? -1 : 1), items = BD_KINDS.filter(k => num(v.a[k]) > 0).map(k => ({kind: k, amt: num(v.a[k]), acc: k === 'standing' ? 'Insurance Premium A/c' : undefined, party: k === 'dishonour' || k === 'directDeposit' ? 'Customer' : undefined}));
    const b = B().statement({from: v.from, bal, items}), back = B().statement({from: v.from === 'cb' ? 'pb' : 'cb', bal: b.result, items});
    const f = k => `<label>${esc(B().KINDS[k].label)}<input data-bd="${k}" inputmode="decimal" value="${esc(v.a[k] || '')}" placeholder="₹ 0"></label>`;
    return `<section class="panel"><h2>BRS builder</h2>
      <div class="dmctl"><span class="seg sm" id="bdFrom"><button type="button" data-v="cb" class="${v.from === 'cb' ? 'on' : ''}">Start from the cash book</button><button type="button" data-v="pb" class="${v.from === 'pb' ? 'on' : ''}">Start from the pass book</button></span>
        <label class="note">Balance (₹) <input id="bdBal" inputmode="decimal" value="${esc(v.bal)}" size="9"></label>
        <span class="seg sm" id="bdOd"><button type="button" data-v="0" class="${v.od ? '' : 'on'}">Favourable (${v.from === 'cb' ? 'Dr.' : 'Cr.'})</button><button type="button" data-v="1" class="${v.od ? 'on' : ''}">Overdraft (${v.from === 'cb' ? 'Cr.' : 'Dr.'})</button></span></div>
      <div class="form bdf">${BD_KINDS.map(f).join('')}</div>
      <p class="note">Ask one question for each item: <i>because of it, is the ${v.from === 'cb' ? 'pass book' : 'cash book'} balance more or less than the ${v.from === 'cb' ? 'cash book' : 'pass book'} balance?</i> More → Plus; less → Minus. ${v.od ? 'The overdraft goes in the Minus column, and every item is treated exactly as for a favourable balance.' : ''}</p>
      <div class="tg"><div><h4>Plus / Minus format</h4>${brsTable(b, '', '')}</div><div><h4>Add / Less format</h4>${addLessTable(b)}${v.od ? '<p class="note">Written as a positive overdraft, every item is <b>reversed</b>: cheques not presented are deducted, charges are added. Same answer — but never mix the two methods.</p>' : ''}</div></div>
      <p class="msg ok">Check: start from the ${v.from === 'cb' ? 'pass book' : 'cash book'} with ${b.result >= 0 ? '' : 'an overdraft of '}${F(Math.abs(b.result))} and reverse every item — you get back ${back.result >= 0 ? '' : 'an overdraft of '}${F(Math.abs(back.result))} ✓</p>
      ${v.from === 'cb' && items.some(i => B().resolve(i).amend) ? `<details><summary>The amended cash book for the same items</summary>${amendedTable(B().amended(bal, items), '')}</details>` : ''}</section>`;
  }

  /* ---------- Plus or Minus? ---------- */
  const STARTS = [['cb', 1, 'Starting from the cash book (Dr. balance)'], ['pb', 1, 'Starting from the pass book (Cr. balance)'], ['cb', -1, 'Starting from an overdraft as per cash book'], ['pb', -1, 'Starting from an overdraft as per pass book']];
  const ALL_KINDS = ['unpresented', 'uncollected', 'unpresented', 'uncollected', ...G.BRS_TB, 'interestOD', ...G.BRS_EF, ...G.BRS_EB];
  function queue() {
    const r = G.rng(1300 + st.wb.round), th = G.THEMES[st.wb.round % G.THEMES.length], out = [];
    const ctx = {th, mon: 'March', D: '31st March', scale: 1}, theory = P.BRS_THEORY.slice().sort(() => r() - 0.5);
    for (let i = 0; i < 24; i++) {
      if (i % 5 === 4 && theory.length) { const [q, opts, a, why] = theory.pop(); out.push({q, opts: opts.map((o, k) => [String(k), o]), ans: String(a), why, kindQ: 'mcq'}); continue; }
      const kind = ALL_KINDS[Math.floor(r() * ALL_KINDS.length)], it = G.brsItem(r, ctx, kind, r() < 0.2 && /^un/.test(kind)), x = B().resolve(Object.assign({}, it, {amt: it.amt && rs(it.amt), of: it.of && rs(it.of), done: it.done && rs(it.done), actual: it.actual && rs(it.actual), recorded: it.recorded && rs(it.recorded)}));
      if (i % 4 === 3) { out.push({q: it.text, head: 'Amended cash book, or the BRS only?', opts: [['am', 'Amended cash book'], ['brs', 'BRS only']], ans: x.amend ? 'am' : 'brs', why: x.amend ? `${x.why}. The firm records it in its cash book (${x.group === 'ef' ? 'a mistake in its own books' : 'only the bank had recorded it'}).` : `${x.why}. ${x.group === 'eb' ? 'The firm never corrects the bank’s mistake in its own books — it stays in the BRS.' : 'It is already in the cash book; only time will put it in the pass book — it stays in the BRS.'}`}); continue; }
      const [from, sign, sl] = STARTS[Math.floor(r() * STARTS.length)], rr = B().reason(x, from);
      out.push({q: it.text, head: sl, opts: [['plus', `Plus (add) ₹${F(x.amt)}`], ['minus', `Minus (deduct) ₹${F(x.amt)}`]], ans: rr.side,
        why: `${rr.text}${sign < 0 ? ' The overdraft sits in the Minus column; the item is treated exactly as for a favourable balance.' : ''}`});
    }
    return out;
  }
  function which() {
    const w = st.wb, Q = queue();
    if (w.i >= Q.length) return `<section class="panel"><h2>Round ${w.round} finished</h2><p>You got <b>${w.right} of ${w.done}</b> right. Best streak: ${w.best}.</p><div class="row"><button class="btn primary" type="button" id="wbNew">New round ▶</button></div></section>`;
    const x = Q[w.i], pk = wbPick, label = Object.fromEntries(x.opts);
    return `<section class="panel" id="wbBox"><div class="spread"><div><div class="eyebrow">Plus or Minus? · ${w.i + 1} of ${Q.length}</div><h2>${esc(x.kindQ === 'mcq' ? 'Theory — choose one' : x.head)}</h2></div><span class="note" id="wbScore">Right ${w.right} of ${w.done} · streak ${w.streak} · best ${w.best}</span></div>
      <div class="qbox"><p class="qtext dq">${esc(x.q)}</p></div>
      <div class="pk6">${x.opts.map(([v, l]) => `<button type="button" data-k="${v}" class="${pk ? (v === x.ans ? 'good' : v === pk ? 'bad' : '') : ''}" ${pk ? 'disabled' : ''}>${esc(l)}</button>`).join('')}</div>
      ${pk ? `<div class="msg ${pk === x.ans ? 'ok' : 'warn'}"><b>${pk === x.ans ? 'Right.' : `${label[x.ans]}.`}</b> ${esc(x.why)}</div><div class="row"><button class="btn primary" type="button" id="wbNext">Next ▶</button></div>`
        : '<div class="row"><button class="btn small" type="button" id="wbShow">Show the answer</button></div>'}</section>`;
  }

  /* ---------- Problems ---------- */
  function load() {
    if (st.mode === 'classic') { st.cur = Math.max(0, Math.min(P.BRS_CASES.length - 1, st.cur)); pb = P.BRS_CASES[st.cur]; }
    else { let c = null; for (let s = st.seed; !c && s < st.seed + 10; s++) { c = G.brsCase(st.level, s); if (c) st.seed = s; } pb = c; }
    sol = B().solveCase(pb); save();
    ans = {}; first = null; tried = false; done = false; hints = 0; got = 0; msg = '';
  }
  const isAm = () => pb.kind === 'brs' && pb.amend;
  const SIDE_OPTS = () => (isAm() ? [['cbdr', 'Cash book Dr. (To)'], ['cbcr', 'Cash book Cr. (By)'], ['plus', 'BRS Plus'], ['minus', 'BRS Minus']] : [['plus', 'Plus'], ['minus', 'Minus']]);
  /** where an item really goes: in an amend problem, into the amended cash book (Dr. if it raises the balance) or the BRS */
  function wantSide(x) {
    if (isAm() && x.amend) return x.d > 0 ? 'cbdr' : 'cbcr';
    return (pb.from === 'cb' || pb.kind === 'extract') === (x.d > 0) ? 'plus' : 'minus';
  }
  const lblOpts = (book) => [['fav', `Balance as per ${book === 'cb' ? 'Cash Book (Dr.)' : 'Pass Book (Cr.)'}`], ['od', `Overdraft as per ${book === 'cb' ? 'Cash Book (Cr.)' : 'Pass Book (Dr.)'}`]];
  function fields() {
    const items = pb.kind === 'extract' ? [] : pb.items.map((it, i) => ({id: 'i' + i, it, x: B().resolve(Object.assign({}, it, {amt: it.amt != null ? rs(it.amt) : undefined, of: it.of != null ? rs(it.of) : undefined, done: it.done != null ? rs(it.done) : undefined, actual: it.actual != null ? rs(it.actual) : undefined, recorded: it.recorded != null ? rs(it.recorded) : undefined}))}));
    items.forEach(f => { f.side = wantSide(f.x); f.want = f.x.amt; });
    const other = pb.kind === 'extract' || pb.from === 'cb' ? 'pb' : 'cb', tot = [];
    if (pb.kind === 'extract') tot.push({id: 'cbc', label: `Balance as per cash book on ${longDate(pb.date)}`, want: sol.cbClose, book: 'cb'});
    if (isAm()) tot.push({id: 'am', label: 'Balance as per the amended cash book', want: sol.amendedClose, book: 'cb'});
    if (pb.ask) pb.ask.forEach(([label, path], i) => tot.push({id: 'k' + i, label, want: sol[path], book: path === 'result' ? other : 'cb'}));
    else tot.push({id: 'pl', label: 'Total of the Plus column (with the starting balance if favourable)', want: sol.brs.plus}, {id: 'mi', label: 'Total of the Minus column (with the starting balance if an overdraft)', want: sol.brs.minus},
      {id: 'res', label: `${other === 'pb' ? 'Balance as per pass book' : 'Balance as per cash book'} — the answer`, want: sol.result, book: other});
    return {items, tot};
  }
  function opening() {
    if (pb.kind === 'extract') return `From the following extracts of the Cash Book (bank column) and the Pass Book of <b>${esc(pb.who)}</b> for ${esc(pb.month)}, prepare the Bank Reconciliation Statement as on ${esc(longDate(pb.date))}.`;
    const D = longDate(pb.date), amt = '₹' + F(rs(Math.abs(pb.bal)));
    const s = pb.from === 'cb' ? (pb.bal >= 0 ? `On ${D} the cash book of <b>${esc(pb.who)}</b> showed a bank balance of ${amt} (Dr.).` : `On ${D} the cash book of <b>${esc(pb.who)}</b> showed an overdraft of ${amt}.`)
      : (pb.bal >= 0 ? `The pass book of <b>${esc(pb.who)}</b> showed a credit balance of ${amt} on ${D}.` : `The pass book of <b>${esc(pb.who)}</b> showed a debit balance (overdraft) of ${amt} on ${D}.`);
    return `${s}${pb.extra ? ' ' + esc(pb.extra) : ''} ${isAm() ? 'Prepare the <b>amended cash book</b> (bank column) and then the BRS.' : `Prepare the BRS to find the balance as per ${pb.from === 'cb' ? 'pass book' : 'cash book'}.`}`;
  }
  function method() {
    const from = pb.kind === 'extract' ? 'cb' : pb.from;
    const base = from === 'cb' ? 'Start with the cash book balance (favourable → Plus column, overdraft → Minus column). <b>Plus</b>: cheques issued but not presented, amounts the bank has credited (interest, dividend, bills collected, direct deposits), cash book errors that made its balance too low, bank errors that made the pass book too high. <b>Minus</b>: cheques deposited but not collected, amounts the bank has debited (charges, interest on overdraft, standing instructions, dishonoured cheques), cash book errors that made it too high, bank errors that made the pass book too low.'
      : 'Start with the pass book balance (favourable → Plus, overdraft → Minus). Every treatment is the <b>reverse</b> of starting from the cash book: cheques deposited but not collected → Plus; cheques issued but not presented → Minus; bank charges and other debits by the bank → Plus; interest and other credits by the bank → Minus; a cash book error that made it too low → Minus.';
    const am = isAm() ? ' <b>Amended cash book first</b>: everything only the bank has recorded, and every mistake in the cash book, goes into the cash book (To on the debit side if it raises the balance, By on the credit side if it lowers it). Only unpresented and uncollected cheques and the bank’s own mistakes stay in the BRS.' : '';
    const ex = pb.kind === 'extract' ? ' First tick every item that appears in both books (same cheque, same amount). The unticked items are the only reconciling items.' : '';
    return base + am + ex + ' Plus − Minus = the other balance; if Minus is bigger, the answer is an overdraft.';
  }
  function problems() {
    const {items, tot} = fields(), opts = SIDE_OPTS();
    const head = st.mode === 'classic'
      ? `<div class="dots">${P.BRS_CASES.map((c, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[c.id] != null ? ' s' + st.pts[c.id] : ''}" data-bp="${i}">${i + 1}</button>`).join('')}<span class="note">${esc(pb.note || '')}</span></div>`
      : `<div class="dmctl"><div class="seg" id="bpLevel">${Object.entries(LV).map(([k, l]) => `<button type="button" data-level="${k}" class="${st.level === k ? 'on' : ''}">${l}</button>`).join('')}</div><span class="row"><button class="btn small" type="button" id="bpNew">🎲 New problem</button><span class="note" id="bpScore">Solved ${st.endless.solved} · ★ ${st.endless.stars}</span></span></div>`;
    const itemRows = items.map((f, i) => { const a = ans[f.id] || {}, mk = tried ? (a.ok ? ' good' : ' bad') : '';
      return `<div class="bi${mk}"><div class="bit"><b>(${i + 1})</b> ${esc(f.it.text)}</div><div class="bia"><span class="seg sm" data-side="${f.id}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${a.s === v ? 'on' : ''}" ${done ? 'disabled' : ''}>${esc(l)}</button>`).join('')}</span>
        <input data-amt="${f.id}" inputmode="decimal" value="${esc(a.v || '')}" placeholder="₹" ${done ? 'disabled' : ''}></div>${hints >= 2 && !done ? `<div class="note">→ ${esc(Object.fromEntries(opts)[f.side])}</div>` : ''}</div>`; }).join('');
    const totRows = tot.map(f => { const a = ans[f.id] || {};
      return `<label class="dpf${tried ? (a.ok ? ' good' : ' bad') : ''}">${esc(f.label)}<span class="row"><input data-f="${f.id}" inputmode="decimal" value="${esc(a.v || '')}" placeholder="₹" ${done ? 'disabled' : ''}>${f.book ? `<select data-lb="${f.id}" ${done ? 'disabled' : ''}>${lblOpts(f.book).map(([v, l]) => `<option value="${v}" ${a.l === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : ''}</span></label>`; }).join('');
    const ex = pb.kind === 'extract' ? `<div class="tg">${cbExtract(sol, 'none')}${pbExtract(sol, 'none')}</div>${priorNote(sol)}` : '';
    return `<section class="panel" id="bpSet"><div class="spread"><div><div class="eyebrow">${st.mode === 'classic' ? `Classic problem ${st.cur + 1} of ${P.BRS_CASES.length}` : `${LV[st.level]} · problem #${st.seed}`}</div><h2>${esc(pb.who)}</h2></div>
        <div class="seg" id="bpMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">Classic (from the notes)</button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless</button></div></div>
      ${head}
      <div class="qbox"><div class="qtext dq">${opening()}</div></div>${ex}
      <div class="dstep${done ? ' ok' : ' cur'}"><h4>Your answers <span class="note">— ${items.length ? (isAm() ? 'for each item: into the amended cash book (which side) or the BRS (Plus or Minus), and the amount; then the balances' : 'for each item: Plus or Minus, and the amount; then the totals') : 'tick the items in both books on paper, then the totals'}</span></h4>
        ${itemRows ? `<div class="bis">${itemRows}</div>` : ''}<div class="dpform">${totRows}</div>
        ${done ? '' : `<div class="row"><button class="btn primary" type="button" id="bpCheck">Check</button><button class="btn small" type="button" data-hint="1" ${hints >= 1 ? 'disabled' : ''}>Hint · the method</button><button class="btn small" type="button" data-hint="2" ${hints < 1 || hints >= 2 ? 'disabled' : ''}>Hint · ${items.length ? 'where each item goes' : 'the unticked items'}</button><button class="btn small" type="button" id="bpShow">Show the solution</button></div>`}
        ${msg ? `<div class="msg warn">${msg}</div>` : ''}
        ${hints >= 1 && !done ? `<div class="hint"><b>The method.</b> ${method()}</div>` : ''}
        ${hints >= 2 && !done && !items.length ? `<div class="hint"><b>The unticked items.</b><ol>${sol.items.map(i => `<li>${esc(i.text)} — ₹${F(i.amt)}</li>`).join('')}</ol></div>` : ''}</div>
      ${done ? `<div class="dstep cur"><div class="spread"><h4>Solution</h4><span class="stars">${'★'.repeat(got)}${'☆'.repeat(3 - got)}</span></div><div class="hint sol"><b>Worked solution</b>${solutionHTML()}</div>
        <div class="row"><button class="btn primary" type="button" id="bpNext" ${st.mode === 'classic' && st.cur >= P.BRS_CASES.length - 1 ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next problem ▶' : 'New problem ▶'}</button><button class="btn small" type="button" id="bpAgain">↺ Try again</button></div></div>` : ''}
    </section>`;
  }
  function solutionHTML() {
    const why = rows => `<h4>Why each item goes where it goes</h4><ol class="whyl2">${rows.map(x => { const r = B().reason(x, pb.kind === 'extract' ? 'cb' : pb.from);
      return `<li><b>${esc(x.label)}</b> — ${isAm() && x.amend ? `${esc(x.why)}. The firm records it: <b>${x.d > 0 ? 'To … on the debit side' : 'By … on the credit side'}</b> of the amended cash book.` : esc(r.text)}</li>`; }).join('')}</ol>`;
    if (pb.kind === 'extract') return `<div class="tg">${cbExtract(sol, 'show')}${pbExtract(sol, 'show')}</div><p class="note">✓ = in both books${sol.prior && sol.prior.length ? '; ✓* = in last month’s BRS' : ''}. The unticked items are the reconciling items.</p>${brsTable(sol.brs, pb.who, pb.date)}<p class="msg ok">${esc(sol.brs.endLabel)} ${F(Math.abs(sol.result))} — agrees with the closing balance of the pass book ✓</p>${why(sol.brs.rows)}`;
    if (isAm()) return `<h4>Amended cash book</h4>${amendedTable(sol.amended, pb.who)}<h4>Then the BRS</h4>${brsTable(sol.brs, pb.who, pb.date)}
      <p class="note">Check — doing every item directly from the original ${sol.direct.start >= 0 ? 'balance' : 'overdraft'} of ${F(Math.abs(sol.direct.start))} also gives ${sol.direct.result >= 0 ? '' : 'an overdraft of '}${F(Math.abs(sol.direct.result))} ✓. The amended balance${sol.amendedClose < 0 ? ' (overdraft — a current liability)' : ''} is the one shown in the Balance Sheet.</p>${why(sol.amended.rows.concat(sol.brs.rows))}`;
    return `${brsTable(sol.brs, pb.who, pb.date)}${pb.format === 'addless' || sol.brs.start < 0 ? `<details ${pb.format === 'addless' ? 'open' : ''}><summary>The same in the Add/Less format</summary>${addLessTable(sol.brs)}</details>` : ''}
      ${sol.amendedClose != null && pb.ask ? `<p class="note">Correct bank balance for the Balance Sheet (amended cash book): ${F(Math.abs(sol.amendedClose))} — the cash book plus what only the bank has recorded.</p>` : ''}${why(sol.brs.rows)}`;
  }

  function render(el) {
    if (!pb) load();
    const tabs = [['explore', 'Explore'], ['which', 'Plus or Minus?'], ['problems', 'Problems']];
    el.innerHTML = `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapter 13 · Bank Reconciliation Statement</div><h1>Bank Reconciliation Lab</h1></div>
        <div class="seg" id="blTab">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${st.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="note">The firm’s cash book (bank column) and the bank’s pass book record the same account from opposite sides: a deposit is a debit in one and a credit in the other. Their balances differ because one has recorded something the other has not yet (timing) or because of a mistake. A BRS starts from one balance and, item by item, reaches the other. <a href="../../${esc(P.notes.brs)}" target="_blank" rel="noopener">Chapter 13 notes ↗</a></p></section>
      ${st.tab === 'explore' ? match() + builder() : st.tab === 'which' ? which() : problems()}`;
    wire(el);
  }
  function wire(el) {
    $('#blTab').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; save(); render(el); } };
    if (st.tab === 'explore') {
      const m = st.mx;
      $('#mxSrc').onchange = e => { m.src = e.target.value; save(); render(el); };
      if ($('#mxLv')) $('#mxLv').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { m.level = b.dataset.v; m.seed += 1; save(); render(el); } };
      $('#mxNew').onclick = () => { m.seed += 1; save(); render(el); };
      el.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { const [bk, i] = b.dataset.tk.split(':'), a = mxTicks[bk], n = +i; if (a.includes(n)) a.splice(a.indexOf(n), 1); else a.push(n); if (mxMsg && !mxMsg.ok) mxMsg = ''; render(el); });
      if ($('#mxCheck')) $('#mxCheck').onclick = () => {
        const {r} = mxCase(), mk = marksOf(r), bad = mk.cb.filter(x => !x).length + mk.pb.filter(x => !x).length;
        if (!bad) { mxShown = true; mxMsg = ''; } else mxMsg = {ok: false, text: `${bad} row${bad > 1 ? 's are' : ' is'} marked red: ${bad > 1 ? 'they are' : 'it is'} either ticked but not in the other book, or in both books but not ticked. Match by the cheque (or the party) and the amount — a cash book receipt pairs with a pass book deposit.`};
        render(el);
      };
      if ($('#mxShow')) $('#mxShow').onclick = () => { mxShown = true; mxMsg = ''; render(el); };
      if ($('#mxAgain')) $('#mxAgain').onclick = () => { mxTicks = {cb: [], pb: []}; mxShown = false; mxMsg = ''; render(el); };
      if ($('#mxFrom')) $('#mxFrom').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { m.from = b.dataset.v; save(); render(el); } };
      const v = st.bd;
      $('#bdFrom').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { v.from = b.dataset.v; save(); render(el); } };
      $('#bdOd').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { v.od = b.dataset.v === '1'; save(); render(el); } };
      $('#bdBal').onchange = e => { v.bal = e.target.value; save(); render(el); };
      el.querySelectorAll('[data-bd]').forEach(i => i.onchange = () => { v.a[i.dataset.bd] = i.value; save(); render(el); });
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
    $('#bpMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    el.querySelectorAll('[data-bp]').forEach(b => b.onclick = () => { st.cur = +b.dataset.bp; load(); render(el); });
    if ($('#bpLevel')) $('#bpLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#bpNew')) $('#bpNew').onclick = () => { st.seed += 1; load(); render(el); };
    if ($('#bpNext')) $('#bpNext').onclick = () => { if (st.mode === 'classic') st.cur += 1; else st.seed += 1; load(); render(el); $('#bpSet').scrollIntoView({block: 'start'}); };
    if ($('#bpAgain')) $('#bpAgain').onclick = () => { load(); render(el); };
    el.querySelectorAll('[data-side]').forEach(s => s.onclick = e => { const b = e.target.closest('[data-v]'); if (!b || done) return; const id = s.dataset.side; ans[id] = Object.assign({}, ans[id], {s: b.dataset.v}); s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelectorAll('[data-amt]').forEach(i => i.oninput = () => { ans[i.dataset.amt] = Object.assign({}, ans[i.dataset.amt], {v: i.value}); });
    el.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { ans[i.dataset.f] = Object.assign({}, ans[i.dataset.f], {v: i.value}); });
    el.querySelectorAll('[data-lb]').forEach(s => { const id = s.dataset.lb; if (!(ans[id] || {}).l) ans[id] = Object.assign({}, ans[id], {l: s.value}); s.onchange = () => { ans[id] = Object.assign({}, ans[id], {l: s.value}); }; });
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { hints = Math.max(hints, +b.dataset.hint); render(el); });
    if ($('#bpShow')) $('#bpShow').onclick = () => finish(el, true);
    if ($('#bpCheck')) $('#bpCheck').onclick = () => {
      const {items, tot} = fields(); let n = 0;
      const val = v => { try { return v != null && String(v).trim() !== '' ? rs(String(v).replace(/[^\d.]/g, '') || '0') : null; } catch (e) { return null; } };
      items.forEach(f => { const a = ans[f.id] || {}; a.ok = a.s === f.side && val(a.v) === f.want; ans[f.id] = a; if (a.ok) n++; });
      tot.forEach(f => { const a = ans[f.id] || {}, v = val(a.v); a.ok = v != null && (f.book ? v === Math.abs(f.want) && (a.l || 'fav') === (f.want < 0 ? 'od' : 'fav') : v === f.want); ans[f.id] = a; if (a.ok) n++; });
      const of = items.length + tot.length;
      if (!tried) { first = {n, of}; tried = true; }
      if (n === of) return finish(el, false);
      msg = `${n} of ${of} right. ${items.some(f => !(ans[f.id] || {}).ok) ? 'Check the red items — the side and the amount must both be right (a part-cleared cheque counts only its uncleared part; a wrong amount counts only the difference). ' : ''}Say whether the answer is a balance or an overdraft.`;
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

  UI.route('brs', {title: 'Bank Reconciliation', icon: '🏦', render});
})();
