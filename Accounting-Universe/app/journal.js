/* Accounting Universe — Journal & Ledger Simulator (brief §9). Reads ABC Traders' books from the engine.
   Click a journal entry → its postings light up in the ledger. Click a ledger posting → its journal entry and the
   business transaction behind it. L.F. (ledger folio) in the journal and J.F. (journal folio) in the ledger link the two. */
(() => {
  'use strict';
  const {esc, F, $} = UI;
  let selT = null, selAcc = null, from = 0;

  /** a full T-account: optional opening balance b/d, movements, balance c/d, totals, closing b/d.
      o: {title, folio, postings, open (signed, debit +), openDate, lastDate, hl (txnId), jf (txnId → journal folio), mark (show wrong postings)} */
  UI.ledgerT = o => {
    const L = [], R = [], P = o.postings;
    if (o.open > 0) L.push({particulars: 'To Balance b/d', amt: o.open, date: o.openDate, k: 'bd'});
    if (o.open < 0) R.push({particulars: 'By Balance b/d', amt: -o.open, date: o.openDate, k: 'bd'});
    P.forEach(p => (p.side === 'dr' ? L : R).push(p));
    const sum = a => a.reduce((s, x) => s + x.amt, 0), dr = sum(L), cr = sum(R), close = dr - cr;
    if (close > 0) R.push({particulars: 'By Balance c/d', amt: close, date: o.lastDate, k: 'cd'});
    if (close < 0) L.push({particulars: 'To Balance c/d', amt: -close, date: o.lastDate, k: 'cd'});
    const tot = Math.max(dr, cr), n = Math.max(L.length, R.length);
    // a row holds up to two postings (one each side); every cell of a posting carries its transaction id as the click target
    const cell = (x, mid) => {
      if (!x) return `<td class="${mid ? 'mid' : ''}"></td><td></td><td></td><td></td>`;
      const pt = x.k ? '' : ` data-pt="${esc(x.txnId)}"`, cls = (x.k ? '' : 'pt') + (o.hl && x.txnId === o.hl ? ' hl' : '') + (o.mark && x.wrong ? ' bad' : '');
      return `<td class="${mid ? 'mid ' : ''}${cls}"${pt}>${esc(UI.dm(x.date))}</td><td class="${cls}"${pt}>${esc(x.particulars)}</td><td class="jf ${cls}"${pt}>${x.k ? '' : esc((o.jf && o.jf[x.txnId]) || '')}</td><td class="r num ${cls}"${pt}>${F(x.amt)}</td>`;
    };
    let body = '';
    for (let i = 0; i < n; i++) body += `<tr>${cell(L[i], false)}${cell(R[i], true)}</tr>`;
    body += `<tr class="tot"><td></td><td></td><td></td><td class="r num">${F(tot)}</td><td class="mid"></td><td></td><td></td><td class="r num">${F(tot)}</td></tr>`;
    if (close > 0) body += `<tr><td></td><td>To Balance b/d</td><td></td><td class="r num">${F(close)}</td><td class="mid"></td><td></td><td></td><td></td></tr>`;
    if (close < 0) body += `<tr><td></td><td></td><td></td><td></td><td class="mid"></td><td>By Balance b/d</td><td></td><td class="r num">${F(-close)}</td></tr>`;
    return `<div class="tacc full"><div class="cap"><span>Dr.</span><span>${esc(o.title)}${o.folio ? ` <small class="note">· L.F. ${o.folio}</small>` : ''}</span><span>Cr.</span></div>
      <div class="tw"><table><thead><tr><th>Date</th><th>Particulars</th><th>J.F.</th><th class="r">₹</th><th class="mid">Date</th><th>Particulars</th><th>J.F.</th><th class="r">₹</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
  };

  const tabs = mode => `<div class="seg" id="jlTab"><button type="button" data-t="explore" class="${mode === 'explore' ? 'on' : ''}">Explore the books</button><button type="button" data-t="quiz" class="${mode === 'quiz' ? 'on' : ''}">Write the entry · quiz</button></div>`;
  const wireTab = el => { const t = $('#jlTab'); if (t) t.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { UI.store.set('au:jl:mode', b.dataset.t); render(el); } }; };
  function render(el) {
    const mode = UI.store.get('au:jl:mode', 'explore');
    if (mode === 'quiz') {
      UI.jquiz(el, `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapter 8 · Journal</div><h1>Journal &amp; Ledger</h1></div>${tabs(mode)}</div>
        <p class="note">Write the journal entry for each transaction: which accounts, debit or credit, and how much. Endless — every question carries the same business forward. <a href="../../${esc(UI.PACK.notes.journal)}" target="_blank" rel="noopener">Journal notes ↗</a></p></section>`, () => wireTab(el));
      return;
    }
    const biz = UI.biz(), k = biz.books(), J = k.journal;
    if (!J.length) {
      el.innerHTML = `<section class="panel"><div class="spread"><h2>Journal &amp; Ledger</h2>${tabs(mode)}</div><p class="note">ABC Traders has no journal entries yet.</p><div class="row"><a class="btn primary" href="#/playground">▶ Do a transaction</a><button class="btn" type="button" id="jlDemo">Load the demo</button></div></section>`;
      $('#jlDemo').onclick = UI.loadDemo; return wireTab(el);
    }
    // ledger folios: pages numbered in the order the accounts were first used
    const folio = {}; J.forEach(j => j.lines.forEach(l => { if (!folio[l.acc]) folio[l.acc] = Object.keys(folio).length + 1; }));
    const jf = Object.fromEntries(J.map(j => [j.txnId, j.id]));
    if (!J.some(j => j.txnId === selT)) selT = J[J.length - 1].txnId;
    const je = J.find(j => j.txnId === selT), tr = AU.trace.txn(biz, selT);
    if (!k.ledger[selAcc]) selAcc = je.lines[0].acc;
    if (from >= k.txns.length) from = 0;
    const accs = Object.keys(folio).sort((a, b) => folio[a] - folio[b]);
    const n = k.txns.findIndex(t => t.id === selT) + 1;
    const total = je.lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0);

    // ledger view from a chosen point: opening balance = balance after the first `from` transactions
    const A = k.ledger[selAcc], open = from ? biz.books(from).bal(selAcc) : 0, P = A.postings.filter(p => p.index >= from);
    const mDr = P.filter(p => p.side === 'dr').reduce((s, p) => s + p.amt, 0), mCr = P.filter(p => p.side === 'cr').reduce((s, p) => s + p.amt, 0), close = open + mDr - mCr;
    const side = v => (v > 0 ? 'Dr' : v < 0 ? 'Cr' : '');
    const lastDate = k.txns[k.txns.length - 1].date;

    el.innerHTML = `
      <section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapters 8–9 · Journal and ledger</div><h1>Journal &amp; Ledger</h1></div>${tabs(mode)}</div>
        <p class="note">Every entry here was written by the engine from ${esc(biz.name)}’s transactions. <b>Click a journal entry</b> to see where it was posted; <b>click a ledger line</b> to go back to its entry and the business transaction. L.F. (ledger folio) is the ledger page; J.F. (journal folio) is the journal entry number.
          <a href="../../${esc(UI.PACK.notes.journal)}" target="_blank" rel="noopener">Journal notes ↗</a> · <a href="../../${esc(UI.PACK.notes.ledger)}" target="_blank" rel="noopener">Ledger notes ↗</a></p></section>
      <div class="jl">
        <section class="panel"><div class="spread"><h2>Journal</h2><span class="note">${J.length} entries · click one</span></div>
          <div class="scrollbox" id="jlJ"><div class="tw"><table class="jt jsel"><thead><tr><th>Date</th><th>Particulars</th><th>L.F.</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>
          ${J.map(j => `<tbody data-je="${esc(j.txnId)}" class="${j.txnId === selT ? 'on' : ''}">${j.lines.filter(l => l.side === 'dr').map((l, i) => `<tr><td>${i ? '' : `${UI.dm(j.date)}<small class="ref">${esc(j.id)}</small>`}</td><td>${esc(AU.accounts.label(l.acc))} <span class="dr">Dr.</span></td><td class="lf">${folio[l.acc]}</td><td class="r num">${F(l.amt)}</td><td></td></tr>`).join('')}${j.lines.filter(l => l.side === 'cr').map(l => `<tr><td></td><td class="to">To ${esc(AU.accounts.label(l.acc))}</td><td class="lf">${folio[l.acc]}</td><td></td><td class="r num">${F(l.amt)}</td></tr>`).join('')}<tr class="nar"><td></td><td colspan="4">(Being ${esc(j.narration.charAt(0).toLowerCase() + j.narration.slice(1))})</td></tr></tbody>`).join('')}
          </table></div></div></section>
        <div class="jlR">
          <section class="panel" id="jlEntry"><div class="spread"><h3>Entry ${esc(je.id)} — transaction ${n}</h3><a class="btn small" href="#/playground?replay=${esc(selT)}">▶ Replay the business transaction</a></div>
            <dl class="anat">
              <dt>What happened</dt><dd>${esc(je.date)} · ${esc(je.narration)} · <span class="num">₹${F(total)}</span>${tr.txn.assumptions.length ? `<br><span class="note">${esc(tr.txn.assumptions.join(' '))}</span>` : ''}</dd>
              <dt>Accounts chosen</dt><dd>${tr.lines.map(l => `<div><b>${esc(l.label)}</b> — ${l.side === 'dr' ? 'debit' : 'credit'} <span class="num">${F(l.amt)}</span>: ${esc(l.rule.cls)}, “${esc(l.rule.rule)}” → ${esc(l.rule.why)}.</div>`).join('')}</dd>
              <dt>Amounts</dt><dd>Debit <span class="num">${F(total)}</span> = Credit <span class="num">${F(total)}</span>${je.lines.length > 2 ? ` — a compound entry with ${je.lines.length} lines` : ''}.</dd>
              <dt>Narration</dt><dd>“(Being ${esc(je.narration.charAt(0).toLowerCase() + je.narration.slice(1))})” — a short note under the entry saying what happened. It starts with “Being”.</dd>
              <dt>L.F. — posted to</dt><dd class="row">${je.lines.map(l => `<button class="btn small${l.acc === selAcc ? ' primary' : ''}" type="button" data-la="${esc(l.acc)}">L.F. ${folio[l.acc]} · ${esc(AU.accounts.label(l.acc))} (${l.side === 'dr' ? 'debit side' : 'credit side'})</button>`).join('')}</dd>
            </dl></section>
          <section class="panel" id="jlLedger"><div class="spread"><h2>Ledger</h2>
            <label class="note morel">Show from <select id="jlFrom"><option value="0">the start of the books</option>${k.txns.slice(0, -1).map((t, i) => `<option value="${i + 1}" ${from === i + 1 ? 'selected' : ''}>after transaction ${i + 1} (${UI.dm(t.date)})</option>`).join('')}</select></label></div>
            <div class="accs" id="jlAccs">${accs.map(a => `<button type="button" data-la="${esc(a)}" class="${a === selAcc ? 'sel' : ''}${je.lines.some(l => l.acc === a) ? ' hit' : ''}"><span class="lfn">${folio[a]}</span> ${esc(AU.accounts.label(a))}</button>`).join('')}</div>
            ${UI.ledgerT({title: UI.accTitle(selAcc), folio: folio[selAcc], postings: P, open, openDate: from ? k.txns[from - 1].date : '', lastDate, hl: selT, jf})}
            <div class="calc"><span>Opening balance</span><b class="num">${open ? `${F(Math.abs(open))} ${side(open)}` : 'nil'}</b>
              <span>Debit side (movements)</span><b class="num">${F(mDr)}</b><span>Credit side (movements)</span><b class="num">${F(mCr)}</b>
              <span>Closing balance</span><b class="num">${open ? `${open > 0 ? '' : '−'}${F(Math.abs(open))} + ` : ''}${F(mDr)} − ${F(mCr)} = ${close ? `${F(Math.abs(close))} ${side(close)}` : 'nil'}</b></div>
            <p class="note">${close ? `The debit side is ${close > 0 ? 'bigger' : 'smaller'}, so the account has a <b>${close > 0 ? 'debit' : 'credit'} balance</b> of ${F(Math.abs(close))}. It is written on the ${close > 0 ? 'credit' : 'debit'} side as “${close > 0 ? 'By' : 'To'} Balance c/d” to make both sides equal, and brought down on the ${close > 0 ? 'debit' : 'credit'} side as “${close > 0 ? 'To' : 'By'} Balance b/d”.` : 'Both sides are equal, so the account is closed with no balance.'} Click any line to open its journal entry.</p></section>
        </div></div>`;

    wireTab(el);
    $('#jlJ').onclick = e => { const t = e.target.closest('[data-je]'); if (!t) return; selT = t.dataset.je; const j = J.find(x => x.txnId === selT); if (!j.lines.some(l => l.acc === selAcc)) selAcc = j.lines[0].acc; render(el); if (innerWidth < 1000) $('#jlEntry').scrollIntoView({block: 'start'}); };
    el.querySelectorAll('[data-la]').forEach(b => b.onclick = () => { selAcc = b.dataset.la; render(el); if (innerWidth < 1000) $('#jlLedger').scrollIntoView({block: 'start'}); });
    $('#jlFrom').onchange = e => { from = +e.target.value; render(el); };
    $('#jlLedger').querySelector('table').onclick = e => {
      const td = e.target.closest('[data-pt]'); if (!td) return;
      selT = td.dataset.pt; render(el);
      const t = $(`#jlJ [data-je="${CSS.escape(selT)}"]`); if (t) { const box = $('#jlJ'); box.scrollTop = t.offsetTop - box.offsetTop - 40; }
      (innerWidth < 1000 ? $('#jlEntry') : $('#jlJ')).scrollIntoView({block: 'nearest'});
    };
    // keep the selected entry in view inside the journal box
    const on = $('#jlJ tbody.on'); if (on) { const box = $('#jlJ'); if (on.offsetTop < box.scrollTop || on.offsetTop > box.scrollTop + box.clientHeight - 60) box.scrollTop = on.offsetTop - 60; }
  }

  UI.route('journal', {title: 'Journal & Ledger', icon: '✎', render});
  UI.onChange(() => { if (UI.params().path === 'journal') UI.render(true); });
})();
