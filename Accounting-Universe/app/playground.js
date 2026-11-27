/* Accounting Universe — Transaction Playground: run ABC Traders, then watch each transaction flow through the books. */
(() => {
  'use strict';
  const {esc, F, $} = UI;
  const TILES = [
    ['capital', 'Introduce capital', '💼', 'capital', {}],
    ['buyGoods', 'Purchase goods', '📦', 'buyGoods', {}],
    ['sellGoods', 'Sell goods', '🛒', 'sellGoods', {}],
    ['buyFurniture', 'Purchase furniture', '🪑', 'buyAsset', {asset: 'furniture'}],
    ['buyMachinery', 'Purchase machinery', '⚙️', 'buyAsset', {asset: 'machinery'}],
    ['payRent', 'Pay rent', '🏠', 'payExpense', {expense: 'rent'}],
    ['paySalary', 'Pay salary', '👥', 'payExpense', {expense: 'salary'}],
    ['receiveMoney', 'Receive income', '💰', 'receiveIncome', {}],
    ['paySupplier', 'Pay a supplier', '📤', 'payCreditor', {}],
    ['receiveCustomer', 'Receive from a customer', '📥', 'receiveFromDebtor', {}],
    ['takeLoan', 'Take a bank loan', '🏦', 'takeLoan', {}],
    ['repayLoan', 'Repay the bank loan', '↩️', 'repayLoan', {}],
    ['receiveCommission', 'Receive commission', '🤝', 'receiveIncome', {income: 'commission'}],
    ['drawCash', 'Owner withdraws cash', '👛', 'drawCash', {}],
    ['deposit', 'Deposit cash into bank', '⬆️', 'deposit', {}],
    ['withdraw', 'Withdraw cash from bank', '⬇️', 'withdraw', {}],
  ];
  const MORE = [['buyAsset', 'Another asset', 'buyAsset', {}], ['payExpense', 'Another expense', 'payExpense', {}], ['purchaseReturn', 'Return goods to a supplier', 'purchaseReturn', {}],
    ['salesReturn', 'Goods returned by a customer', 'salesReturn', {}], ['drawGoods', 'Owner takes goods', 'drawGoods', {}], ['payInterest', 'Pay loan interest', 'payInterest', {}],
    ['chargeDepreciation', 'Charge depreciation on an asset', 'chargeDepreciation', {}], ['sellAsset', 'Sell an old asset', 'sellAsset', {}],
    ['writeOffBadDebt', 'Write off a bad debt', 'writeOffBadDebt', {}], ['recoverBadDebt', 'Recover a bad debt written off earlier', 'recoverBadDebt', {}],
    ['closingStock', 'Count the closing stock', 'closingStock', {}]];
  const ALL = [...TILES.map(([id, l, ic, a, p]) => ({id, l, ic, a, p})), ...MORE.map(([id, l, a, p]) => ({id, l, ic: '•', a, p}))];

  let flow = null, tile = null, vals = {}, lastBefore = null, live = false, pvT = 0;
  const fill = () => Object.assign({}, AU.gen.suggest(tile.a, tile.p, UI.biz().books()), tile.p);   // pre-filled values, ready to record

  function render(el, q) {
    const biz = UI.biz();
    el.innerHTML = `<div class="pg">
      <div class="pgL">${stepper()}
        <section class="panel"><div class="spread"><h2>Transaction Playground</h2><span class="row"><button class="btn small" id="pgUndo" type="button">↶ Undo</button><button class="btn small" id="pgRedo" type="button">↷ Redo</button></span></div>
          <p class="note">Choose what happens in ${esc(biz.name)}. The engine records it, and the player shows its journey through the books.</p>
          ${biz.active.length ? '' : `<div class="start"><b>New business.</b> Start by putting in capital, or pick one of the demos.<div class="row"><button class="btn primary" id="pgStart" type="button">Introduce ₹1,00,000 capital</button><a class="btn" href="#/demos">❖ Choose a demo</a><button class="btn small" id="pgDemo" type="button">Load the ABC demo</button></div></div>`}
          <div class="tiles">${TILES.map(([id, l, ic]) => `<button class="tile${tile && tile.id === id ? ' on' : ''}" type="button" data-tile="${id}"><span class="ic">${ic}</span>${esc(l)}</button>`).join('')}</div>
          <label class="note morel">More: <select id="pgMore"><option value="">choose…</option>${MORE.map(([id, l]) => `<option value="${id}" ${tile && tile.id === id ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        </section>
        <section class="panel" id="pgFormP" ${tile ? '' : 'hidden'}><div id="pgForm"></div></section>
        <section class="panel"><h3>Recent transactions</h3><div class="rows" id="pgRecent"></div></section>
      </div>
      <div class="pgR">
        <section class="panel"><div class="spread"><h3>${esc(biz.name)} right now</h3><span class="note">${esc(biz.nextDate())}</span></div><div class="pos" id="pgPos"></div></section>
        <section class="panel" id="pgPlayerP"><div class="spread"><h2 id="pgTitle">The journey of a transaction</h2><span class="note" id="pgSub"></span></div><div id="pgPlayer"></div></section>
      </div></div>`;
    $('#pgUndo').disabled = !biz.canUndo; $('#pgRedo').disabled = !biz.canRedo;
    $('#pgUndo').onclick = back;
    $('#pgRedo').onclick = fwd;
    if ($('#pgBack')) $('#pgBack').onclick = back;
    if ($('#pgRestart')) $('#pgRestart').onclick = () => { UI.demoRestart(); UI.toast('Back to the start of the demo. Press <b>Next transaction</b> to go through it again.'); };
    if ($('#pgStart')) $('#pgStart').onclick = () => { pick('capital'); vals.amount = '100000'; renderForm(); };
    if ($('#pgNext')) $('#pgNext').onclick = () => { const r = UI.demoNext(); if (r && r.ok) { loadTrace(r.txn.id, true); if (innerWidth < 1000) $('#pgPlayerP').scrollIntoView({block: 'start'}); } else if (r) $('#pgStepMsg').innerHTML = `<div class="msg err">${esc(r.error)}</div>`; };
    if ($('#pgNewDemo')) $('#pgNewDemo').onclick = () => UI.newDemoSameTopic();
    if ($('#pgPeek')) $('#pgPeek').onclick = () => { const nx = UI.demoPeek(); if (nx) showPreview(nx.action, nx.params, {date: nx.date, assumptions: nx.assumptions}); };
    if ($('#pgAll')) $('#pgAll').onclick = () => { let r, last = null; const info = UI.demoInfo(); while (info && UI.demoInfo().queue.length && (r = UI.demoNext()) && r.ok) last = r.txn.id; if (last) loadTrace(last, false); };
    if ($('#pgDemo')) $('#pgDemo').onclick = () => { UI.loadDemo(); };
    el.querySelector('.tiles').onclick = e => { const b = e.target.closest('[data-tile]'); if (b) { pick(b.dataset.tile); el.querySelectorAll('.tile').forEach(t => t.classList.toggle('on', t === b)); $('#pgMore').value = ''; } };
    $('#pgMore').onchange = e => { if (e.target.value) { pick(e.target.value); el.querySelectorAll('.tile').forEach(t => t.classList.remove('on')); } };
    renderPos(); renderRecent();
    flow = new UI.Flow($('#pgPlayer'));
    const want = q.get('replay'), act = q.get('do');
    if (act) { const t = ALL.find(x => x.id === act || x.a === act); if (t) { pick(t.id); if (q.get('amount')) { vals.amount = q.get('amount'); renderForm(); } } }
    const id = want && biz.active.some(t => t.id === want) ? want : (biz.active.length ? biz.active[biz.active.length - 1].id : null);
    if (id) loadTrace(id, !!want);
    else { $('#pgPlayer').innerHTML = '<p class="note">Record a transaction to see its journey: business event, accounts, debit and credit, equation, journal, ledger, trial balance, statements and the CEO view.</p>'; }
    if (tile) renderForm();
  }

  /** step back one transaction, or forward again; the message says what changed (the position tiles show by how much) */
  function back() {
    const t = UI.undo(); if (!t) return;
    const n = UI.biz().cursor;
    UI.toast(`Stepped back: <b>${esc(UI.say(t))}</b> is undone. ${n ? `The books are as they were after transaction ${n}.` : 'The books are empty again.'}`, 'redo');
  }
  function fwd() { const t = UI.redo(); if (t) UI.toast(`Stepped forward: <b>${esc(UI.say(t))}</b> is back.`, UI.biz().canRedo ? 'redo' : ''); }
  function pick(id) {
    tile = ALL.find(x => x.id === id); vals = fill(); live = true;
    $('#pgFormP').hidden = false; renderForm();
    if (innerWidth < 1000) $('#pgFormP').scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  function renderForm() {
    const biz = UI.biz(), A = AU.actions.get(tile.a), k = biz.books();
    const parties = k.accounts.filter(a => a.acc.startsWith('p:')).map(a => a.name);
    const hide = new Set(Object.keys(tile.p));
    let h = `<div class="spread"><h3>${esc(tile.ic !== '•' ? tile.ic + ' ' : '')}${esc(tile.l)}</h3><button class="btn small" type="button" id="pgClose">✕</button></div><div class="form">`;
    for (const f of A.fields) {
      if (hide.has(f.key) || (f.when && !f.when(vals))) continue;
      const v = vals[f.key] == null ? '' : vals[f.key];
      if (f.kind === 'choice') {
        const opts = typeof f.options === 'function' ? f.options() : f.options;
        if (!vals[f.key]) vals[f.key] = opts[0][0];
        h += `<label>${esc(f.label)}<select data-k="${f.key}">${opts.map(([val, l]) => `<option value="${val}" ${val === vals[f.key] ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
      } else if (f.kind === 'party') {
        h += `<label>${esc(f.label)}<input data-k="${f.key}" list="pgParties" value="${esc(v)}" placeholder="e.g. Ravi" autocomplete="off"></label>`;
      } else h += `<label>${esc(f.label)}<input data-k="${f.key}" inputmode="decimal" value="${esc(v)}" placeholder="${f.optional ? 'optional' : 'e.g. 20000'}"></label>`;
    }
    h += `<label>Date<input type="date" id="pgDate" value="${esc(vals.date || biz.nextDate())}"></label><label class="wide">Description (optional)<input id="pgNar" value="${esc(vals.narration || '')}" placeholder="the engine writes the narration if left blank"></label></div><datalist id="pgParties">${parties.map(p => `<option value="${esc(p)}">`).join('')}</datalist>`;
    const owed = tile.a === 'receiveFromDebtor' ? k.kpis.debtors : tile.a === 'payCreditor' ? k.kpis.creditors : null;
    if (owed && owed.length) h += `<div class="owed"><span class="note">${tile.a === 'receiveFromDebtor' ? 'Customers who owe' : 'Suppliers owed'}:</span>${owed.map(x => `<button class="btn small" type="button" data-fill="${esc(x.name)}" data-amt="${x.amt}">${esc(x.name)} · ${F(x.amt)}</button>`).join('')}</div>`;
    h += `<div class="preview" id="pgPrev"></div><div class="row"><button class="btn primary" type="button" id="pgGo">Record &amp; watch the flow</button></div>`;
    $('#pgForm').innerHTML = h;
    $('#pgClose').onclick = () => { tile = null; $('#pgFormP').hidden = true; document.querySelectorAll('.tile').forEach(t => t.classList.remove('on')); };
    $('#pgForm').querySelectorAll('[data-k]').forEach(el => { el.oninput = el.onchange = () => { vals[el.dataset.k] = el.value; live = true; if (el.tagName === 'SELECT') renderForm(); else preview(); }; });
    $('#pgDate').onchange = e => { vals.date = e.target.value; preview(); };
    $('#pgNar').oninput = e => { vals.narration = e.target.value; };
    $('#pgForm').querySelectorAll('[data-fill]').forEach(b => b.onclick = () => { vals.party = b.dataset.fill; vals.amount = AU.money.format(+b.dataset.amt).replace(/,/g, ''); renderForm(); });
    $('#pgGo').onclick = go;
    preview();
  }
  function params() {
    const A = AU.actions.get(tile.a), p = Object.assign({}, tile.p);
    for (const f of A.fields) {
      if (f.key in tile.p || (f.when && !f.when(vals))) continue;
      const v = vals[f.key];
      if (f.kind === 'amount') {
        if (v == null || String(v).trim() === '') { if (f.optional) continue; throw new AU.AUError(`Enter the ${f.label.replace(/\s*\(.*\)/, '').toLowerCase()}.`); }
        p[f.key] = AU.money.rs(v);
      } else p[f.key] = typeof v === 'string' ? v.trim() : v;
    }
    return p;
  }
  const meta = () => ({date: vals.date || UI.biz().nextDate(), narration: (vals.narration || '').trim() || undefined});
  function preview() {
    const el = $('#pgPrev'); if (!el) return;
    let p; try { p = params(); } catch (e) { el.innerHTML = `<span class="note">${esc(e.message)}</span>`; return; }
    const r = UI.biz().preview(tile.a, p, meta());
    if (!r.ok) { el.innerHTML = `<div class="msg err">${esc(r.error)}</div>`; return; }
    const j = r.books.journal.find(x => x.txnId === r.txn.id);
    if (live) { clearTimeout(pvT); pvT = setTimeout(() => showPreview(tile.a, p, meta()), 250); }
    el.innerHTML = (j ? `<div class="jp"><span class="eyebrow">Journal preview</span>${j.lines.filter(l => l.side === 'dr').map(l => `<div>${esc(AU.accounts.label(l.acc))} Dr. <span class="num">${F(l.amt)}</span></div>`).join('')}${j.lines.filter(l => l.side === 'cr').map(l => `<div class="to">To ${esc(AU.accounts.label(l.acc))} <span class="num">${F(l.amt)}</span></div>`).join('')}</div>` : '<div class="jp">A period-end count — no journal entry.</div>')
      + r.warnings.map(w => `<div class="msg warn">⚠ ${esc(w)}</div>`).join('');
  }
  function go() {
    let p; try { p = params(); } catch (e) { $('#pgPrev').innerHTML = `<div class="msg err">${esc(e.message)}</div>`; return; }
    const r = UI.record(tile.a, p, meta());
    if (!r.ok) { $('#pgPrev').innerHTML = `<div class="msg err">${esc(r.error)}</div>`; return; }
    // UI.record re-renders the route; pre-fill the next one from the new books, then play the new transaction
    live = false; clearTimeout(pvT); vals = fill(); renderForm();
    loadTrace(r.txn.id, true);
    if (innerWidth < 1000) $('#pgPlayerP').scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  /** what a transaction would do, shown in the player without recording it (on a copy of the business) */
  function showPreview(action, params, m) {
    const f = UI.biz().fork(), r = f.add(action, params, m);
    if (!r.ok || !$('#pgPlayer')) return;
    const tr = AU.trace.txn(f, r.txn.id);
    $('#pgTitle').textContent = `Preview: ${tr.je ? tr.je.narration : 'Closing stock counted'}`;
    $('#pgSub').textContent = 'not recorded yet';
    flow.load(tr, {preview: true});
  }
  /** demo stepper: shown while a demo is being stepped through, or for a generated demo (it can keep going) */
  function stepper() {
    const info = UI.demoInfo(); if (!info || !((info.queue && info.queue.length) || info.kind === 'gen' || UI.biz().active.length)) return '';
    const biz = UI.biz(), nx = UI.demoPeek(), n = biz.active.length;
    let desc = info.kind === 'gen' ? 'nothing more fits right now' : 'nothing — the demo is complete';
    if (nx) { const r = biz.preview(nx.action, nx.params, {date: nx.date}); if (r.ok) { const j = r.books.journal.find(x => x.txnId === r.txn.id); desc = j ? `${j.narration} — ₹${F(j.lines.filter(l => l.side === 'dr').reduce((t, l) => t + l.amt, 0))}` : `Closing stock counted — ₹${F(nx.params.amount)}`; } }
    const planned = info.queue && info.queue.length;
    return `<section class="panel stepper" id="pgStep"><div class="eyebrow">Demo · step through it</div><h3>${esc(info.title)}</h3><p class="note">${esc(info.sub || '')}</p>
      <div class="sprog"><i style="width:${info.total ? Math.min(100, n / info.total * 100) : 100}%"></i></div><p class="note">${n} recorded${planned ? ` · ${info.queue.length} still to come in this demo` : ''}</p>
      <p class="nextline">Next: <b>${esc(desc)}</b></p>
      <div class="row"><button class="btn primary" type="button" id="pgNext" ${nx ? '' : 'disabled'}>▶ Next transaction</button><button class="btn small" type="button" id="pgPeek" ${nx ? '' : 'disabled'}>👁 Preview it</button>${planned > 1 ? '<button class="btn small" type="button" id="pgAll">⏭ Record all the rest</button>' : ''}${info.kind === 'gen' ? '<button class="btn small" type="button" id="pgNewDemo">🎲 New demo, same topic</button>' : ''}</div>
      <div class="stepback"><button class="btn small" type="button" id="pgBack" ${n ? '' : 'disabled'} title="Undo the last transaction and see the books as they were before it">◀ Back one step</button>${n > 1 ? '<button class="btn small" type="button" id="pgRestart" title="Undo every transaction of this demo and step through it again">⏮ Start again</button>' : ''}</div>
      ${!planned && info.kind === 'gen' ? '<p class="note">The planned demo is finished. Keep pressing Next: the generator makes up one more transaction that fits the topic each time.</p>' : ''}<div id="pgStepMsg"></div></section>`;
  }
  function loadTrace(id, autoplay) {
    const biz = UI.biz(), tr = AU.trace.txn(biz, id);
    if (!tr) return;
    live = false; clearTimeout(pvT);
    $('#pgTitle').textContent = `Transaction ${tr.index + 1}: ${tr.je ? tr.je.narration : 'Closing stock counted'}`;
    $('#pgSub').textContent = tr.txn.date;
    flow.load(tr, {autoplay});
    document.querySelectorAll('#pgRecent [data-txn]').forEach(b => b.classList.toggle('sel', b.dataset.txn === id));
  }
  function renderPos() {
    // changes are shown only against the same business one step earlier: never against another demo, never stale
    const biz = UI.biz(), q = biz.books().kpis, L = lastBefore && lastBefore.biz === biz && lastBefore.cursor === biz.cursor ? lastBefore : null, b = L && L.k;
    // every asset and every claim on them, so the row adds up: Assets = Liabilities + Owner's equity
    const items = [['cash', 'Cash'], ['bank', q.bank < 0 ? 'Bank (overdraft)' : 'Bank'], ['stock', 'Stock'], ['receivables', 'Debtors'], ['fixedAssets', 'Fixed assets'], ['payables', 'Creditors'], ['loans', 'Bank loan'], ['equity', "Owner's equity"]];
    const sub = k => k === 'fixedAssets' && q.fixed.length ? q.fixed.map(x => x.name).join(', ') : '';
    const tile = ([k, n]) => {
      const v = q[k], d = b && typeof v === 'number' && typeof b[k] === 'number' ? v - b[k] : 0, s = sub(k);
      return `<div class="pi${d ? ' ch' : ''}"${s ? ` title="${esc(q.fixed.map(x => `${x.name} ${F(x.amt)}`).join(' · '))}"` : ''}><small>${n}</small><b class="num">${v == null ? '—' : F(v)}</b>${s ? `<span class="pis">${esc(s)}</span>` : ''}${d ? (L.undo ? `<i class="was" title="before the step back">was ${F(b[k])}</i>` : `<i class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲ +' : '▼ '}${F(Math.abs(d))}</i>`) : ''}</div>`;
    };
    $('#pgPos').innerHTML = `<p class="posh">Assets — what the business owns</p>${items.slice(0, 5).map(tile).join('')}<p class="posh">Liabilities + Owner’s equity — who has a claim on the assets</p>${items.slice(5).map(tile).join('')}`
      + (UI.biz().active.length ? `<p class="poseq note">${q.totalAssets === q.totalLiabilities + q.equity ? '✓' : '✗'} Assets <b class="num">${F(q.totalAssets)}</b> = Liabilities <b class="num">${F(q.totalLiabilities)}</b> + Owner’s equity <b class="num">${F(q.equity)}</b>${q.stockReady ? '' : ' <span>(stock not valued yet, so purchases are still counted as expenses)</span>'}</p>` : '');
  }
  function renderRecent() {
    const k = UI.biz().books(), list = k.txns.slice(-8).reverse();
    $('#pgRecent').innerHTML = list.length ? list.map(t => UI.txnRow(k, t.id)).join('') : '<p class="note">Nothing yet.</p>';
  }

  UI.route('playground', {title: 'Playground', icon: '▶', render});
  UI.onChange(info => {
    // remember the figures before this change, tied to this business and the step it led to (a new demo or a reset has none)
    lastBefore = info.before ? {k: info.before, biz: UI.biz(), cursor: UI.biz().cursor, undo: !!info.undo} : null;
    if (UI.params().path === 'playground') UI.render(true);
  });
})();
