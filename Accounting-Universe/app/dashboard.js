/* Accounting Universe — Live Business Dashboard. Every number comes from the engine; every card opens what is behind it. */
(() => {
  'use strict';
  const {esc, F, $} = UI;
  let lastBefore = null, lastUndo = false;

  function card(key, label, v, sub, open, b) {
    const d = b && typeof v === 'number' && typeof b[key] === 'number' ? v - b[key] : 0;
    return `<button class="kpi${d ? ' flash' : ''}" type="button" data-open="${esc(open)}"><small>${esc(label)}</small><b>${v == null ? '—' : typeof v === 'number' ? F(v) : esc(v)}</b>${d ? (lastUndo ? `<span class="d was" title="before the step back">was ${F(b[key])}</span>` : `<span class="d ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲ +' : '▼ '}${F(Math.abs(d))}</span>`) : ''}<i>${esc(sub)}</i></button>`;
  }

  function chart(series, width) {
    if (series.length < 2) return '<p class="note">The timeline appears after the first transaction.</p>';
    const W = Math.round(Math.max(300, Math.min(1300, width || 640))), H = W < 520 ? 210 : 250, L = 54, R = 12, T = 14, B = 30;
    const lines = [['liquid', 'Cash + bank', 'var(--asset)'], ['receivables', 'Debtors', 'var(--a2)'], ['payables', 'Creditors', 'var(--liab)']];
    const max = Math.max(1, ...series.flatMap(s => lines.map(([k]) => s[k])));
    const x = i => L + (W - L - R) * i / (series.length - 1), y = v => T + (H - T - B) * (1 - v / max);
    const ticks = [0, .25, .5, .75, 1].map(f => Math.round(max * f));
    let svg = ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="var(--muted)">${F(v)}</text>`).join('');
    const step = Math.ceil(series.length / 12);
    svg += series.map((s, i) => i % step === 0 || i === series.length - 1 ? `<text x="${x(i)}" y="${H - 10}" text-anchor="middle" font-size="10" fill="var(--muted)">${i}</text>` : '').join('');
    svg += lines.map(([k, , c]) => `<polyline fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" points="${series.map((s, i) => `${x(i).toFixed(1)},${y(s[k]).toFixed(1)}`).join(' ')}"/>`).join('');
    svg += series.slice(1).map((s, i) => `<circle cx="${x(i + 1)}" cy="${y(s.liquid)}" r="5" fill="var(--paper)" stroke="var(--asset)" stroke-width="2" data-txn="${s.txnId}" style="cursor:pointer"><title>After transaction ${i + 1} (${s.date}): cash + bank ${F(s.liquid)}, debtors ${F(s.receivables)}, creditors ${F(s.payables)} — click to replay</title></circle>`).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cash, debtors and creditors after each transaction">${svg}</svg>
      <div class="legend">${lines.map(([, n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}<span class="note">Across: transaction number. Click a point to replay that transaction.</span></div>`;
  }

  function render(el) {
    const biz = UI.biz(), k = biz.books(), q = k.kpis, s = k.statements, b = lastBefore; lastBefore = null;
    const txns = k.txns, last = txns[txns.length - 1];
    const rows = list => list.length ? list.map(t => UI.txnRow(k, t.id)).join('') : '<p class="note">None yet.</p>';
    const ofAct = (a, n) => txns.filter(t => t.action === a).slice(-n).reverse();
    const parties = (list, empty) => list.length ? list.map(x => `<button class="rowb" data-acc="${esc(x.acc)}"><b>${esc(x.name)}</b><span class="num">${F(x.amt)}</span></button>`).join('') : `<p class="note">${empty}</p>`;
    el.innerHTML = `
      <section class="panel hero2"><div class="spread"><div><div class="eyebrow">${esc(UI.PACK.business.type)} · FY ${esc(UI.PACK.business.fy)}${last ? ' · last entry ' + esc(last.date) : ''}</div><h1>${esc(biz.name)} — live dashboard</h1></div>
        <div class="row"><a class="btn primary" href="#/playground">▶ Do a transaction</a><a class="btn" href="#/demos">❖ Demo library</a>${txns.length ? '' : '<button class="btn" id="dbDemo" type="button">Load the ABC demo</button>'}<button class="btn small" id="dbReset" type="button">Start empty</button></div></div>
        ${txns.length ? '' : `<div class="start">${esc(biz.name)} has no transactions yet. Open the Playground and put in the first capital — or open the Demo library and pick a topic: there are demos for every chapter, at three levels, without end.</div>`}</section>

      <section class="panel"><div class="spread"><h3>Financial position</h3><span class="note">Click a card to see the account or list behind it</span></div><div class="kpis">
        <p class="posh">The equation — Assets = Liabilities + Owner’s equity</p>
        ${card('totalAssets', 'Total assets', q.totalAssets, s.ready ? 'as in the Balance Sheet' : 'stock not counted yet', 'bs', b)}
        ${card('totalLiabilities', 'Total liabilities', q.totalLiabilities, 'owed to outsiders', 'bs', b)}
        ${card('equity', "Owner's equity", q.equity, s.ready ? 'closing capital' : 'assets − liabilities', 'acc:capital', b)}
        <p class="posh">Assets</p>
        ${card('cash', 'Cash in hand', q.cash, 'Cash A/c', 'acc:cash', b)}
        ${card('bank', 'Bank balance', q.bank, 'Bank A/c', 'acc:bank', b)}
        ${card('stock', 'Inventory (stock)', q.stock, q.stockReady ? k.stock.text : 'count needed', 'bs', b)}
        ${card('receivables', 'Accounts receivable', q.receivables, `${q.debtors.length} debtor${q.debtors.length === 1 ? '' : 's'}`, 'list:debtors', b)}
        ${card('fixedAssets', 'Fixed assets', q.fixedAssets, q.fixed.length ? q.fixed.map(x => x.name).join(', ') : 'none bought yet', q.fixed.length === 1 ? 'acc:' + q.fixed[0].acc : 'bs', b)}
        <p class="posh">Liabilities</p>
        ${card('payables', 'Accounts payable', q.payables, `${q.creditors.length} creditor${q.creditors.length === 1 ? '' : 's'}`, 'list:creditors', b)}
        ${card('loans', 'Bank loan', q.loans, 'Bank Loan A/c', 'acc:bankLoan', b)}
      </div></section>

      <section class="panel"><div class="spread"><h3>Business performance</h3><span class="note">${s.ready ? 'Profit figures from the Trading and P&amp;L accounts' : 'Profit needs the closing stock count'}</span></div><div class="kpis">
        ${card('revenue', 'Revenue', q.sales + q.otherIncome, 'sales + other income', 'pl', b && Object.assign({}, b, {revenue: b.sales + b.otherIncome}))}
        ${card('sales', 'Total sales', q.sales, 'net of returns', 'acc:sales', b)}
        ${card('purchases', 'Purchases', q.purchases, 'goods for resale', 'acc:purchases', b)}
        ${card('expenses', 'Expenses', q.expenses, 'running costs', 'pl', b)}
        ${card('grossProfit', 'Gross profit', q.grossProfit, q.grossProfit == null ? 'after the stock count' : 'Trading A/c', 'pl', b)}
        ${card('netProfit', 'Net profit', q.netProfit, q.netProfit == null ? 'after the stock count' : 'P&L A/c', 'pl', b)}
        ${card('transactions', 'Transactions', String(q.transactions), `${q.entries} journal entries`, 'go:books', null)}
      </div></section>

      <div class="grid2">
        <section class="panel"><h3>Accounting health</h3><div class="health">
          <div class="${k.equation.balanced ? 'ok' : 'bad'}"><b>${k.equation.balanced ? '✓' : '✗'} Accounting equation</b><span class="num">${F(k.equation.totalAssets)} = ${F(k.equation.totalLiabilities)} + ${F(k.equation.equity)}</span></div>
          <div class="${k.tb.agrees ? 'ok' : 'bad'}"><b>${k.tb.agrees ? '✓' : '✗'} Trial balance</b><span class="num">Dr ${F(k.tb.totalDr)} · Cr ${F(k.tb.totalCr)} · difference ${F(k.tb.difference)}</span></div>
          <div class="${s.ready ? 'ok' : 'wait'}"><b>${s.ready ? '✓ Financial statements ready' : '⏳ Statements wait for the stock count'}</b><span>${esc(s.ready ? 'Gross profit ' + F(s.trading.gp) + ' · net profit ' + F(s.pl.np) : s.reason)}</span></div>
          <div class="ok"><b>✓ Unposted transactions: 0</b><span>Every transaction is journalised and posted by the engine.</span></div>
          ${k.warnings.length ? `<div class="wait"><b>⚠ ${k.warnings.length} warning${k.warnings.length > 1 ? 's' : ''}</b><span>${esc(k.warnings[k.warnings.length - 1].text)}</span></div>` : ''}
        </div>${s.ready ? '' : '<p class="row"><a class="btn" href="#/playground?do=closingStock">Count the closing stock</a></p>'}</section>
        <section class="panel"><h3>Recent transactions</h3><div class="rows">${rows(txns.slice(-6).reverse())}</div></section>
      </div>
      <section class="panel"><div class="spread"><h3>Business activity timeline</h3><span class="note">After each transaction</span></div>${chart(biz.series(), el.clientWidth - 34)}</section>
      <div class="grid4">
        <section class="panel"><h3>Pending receivables</h3><div class="rows">${parties(q.debtors, 'No customer owes anything.')}</div></section>
        <section class="panel"><h3>Outstanding payables</h3><div class="rows">${parties(q.creditors, 'No supplier is owed anything.')}</div></section>
        <section class="panel"><h3>Recent purchases</h3><div class="rows">${rows(ofAct('buyGoods', 5))}</div></section>
        <section class="panel"><h3>Recent sales</h3><div class="rows">${rows(ofAct('sellGoods', 5))}</div></section>
      </div>`;
    el.querySelectorAll('[data-open]').forEach(btn => btn.onclick = () => {
      const o = btn.dataset.open;
      if (o.startsWith('acc:')) return k.ledger[o.slice(4)] ? UI.inspect({type: 'account', acc: o.slice(4)}) : UI.inspect({type: 'statement', which: 'bs'});
      if (o.startsWith('list:')) return UI.inspect({type: 'list', which: o.slice(5)});
      if (o.startsWith('go:')) return UI.go(o.slice(3));
      UI.inspect({type: 'statement', which: o});
    });
    if ($('#dbDemo')) $('#dbDemo').onclick = UI.loadDemo;
    $('#dbReset').onclick = () => { if (!biz.txns.length || confirm('Clear all transactions of ABC Traders on this device?')) UI.resetBiz(); };
  }

  UI.route('dashboard', {title: 'Dashboard', icon: '◧', render});
  UI.onChange(info => { if (UI.params().path === 'dashboard') { lastBefore = info.before || null; lastUndo = !!info.undo; UI.render(true); } });
})();
