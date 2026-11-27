/* Accounting Universe — Books: the whole set of books on one page (equation, journal, trial balance, ledger, statements).
   Milestones 2–4 turn each of these into its own laboratory. */
(() => {
  'use strict';
  const {esc, F, $} = UI;
  let selAcc = null;

  function render(el) {
    const biz = UI.biz(), k = biz.books(), e = UI.eqOf(k);
    if (!k.ledger[selAcc]) selAcc = k.accounts.length ? k.accounts[0].acc : null;
    const legend = e.view === 'stock' ? `Owner's equity = Capital ${F(e.capital)} ${e.profit >= 0 ? '+ Profit' : '− Loss'} ${F(Math.abs(e.profit))} − Drawings ${F(e.drawings)}`
      : `Owner's equity = Capital ${F(e.capital)} + Revenue ${F(e.revenue)} − Expenses ${F(e.expenses)} − Drawings ${F(e.drawings)}`;
    el.innerHTML = `
      <section class="panel"><div class="spread"><h2>Accounting equation</h2><span class="note">${e.view === 'stock' ? 'Stock view — goods on hand at cost' : 'Books view — purchases wait with the expenses until stock is counted'}</span></div>
        <div class="eqhead"><div><small>Assets</small><b class="num">${F(e.totalAssets)}</b></div><div class="eqs ${e.balanced ? 'ok' : ''}">=</div><div><small>Liabilities + Equity</small><b class="num">${F(e.totalLiabilities)} + ${F(e.equity)}</b></div></div>
        ${UI.eqBars(e)}<div class="legend"><span><i style="background:var(--asset)"></i>Assets</span><span><i style="background:var(--liab)"></i>Liabilities</span><span><i style="background:var(--equity)"></i>${legend}</span></div></section>
      <div class="grid2">
        <section class="panel"><div class="spread"><h2>Journal</h2><span class="note">${k.journal.length} entries</span></div><div class="scrollbox">${UI.journal(k.journal)}</div></section>
        <section class="panel"><div class="spread"><h2>Trial balance</h2><span class="note">${k.tb.agrees ? 'Totals agree ✓' : 'Totals do not agree'}</span></div>${UI.tbTable(k)}</section>
      </div>
      <section class="panel"><h2>Ledger</h2><div class="accs" id="bkAccs">${k.accounts.map(a => `<button type="button" data-a="${esc(a.acc)}" class="${a.acc === selAcc ? 'sel' : ''}">${esc(a.label)} <span class="num">${UI.balTxt(a.bal)}</span></button>`).join('')}</div><div id="bkLedger">${selAcc ? UI.tacc(k, selAcc) : '<p class="note">No accounts yet.</p>'}</div></section>
      <section class="panel"><div class="spread"><h2>Financial statements</h2><span class="note">Click a line to trace it back · the full studio arrives in Milestone 4</span></div>${UI.statement(k, 'pl')}${k.statements.ready ? UI.statement(k, 'bs') : ''}</section>`;
    $('#bkAccs').onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b) return; selAcc = b.dataset.a; render(el); };
  }
  UI.route('books', {title: 'Books', icon: '▤', render});
  UI.onChange(() => { if (UI.params().path === 'books') UI.render(true); });
})();
