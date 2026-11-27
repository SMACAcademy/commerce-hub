/* Accounting Universe engine — replay transactions into journal, ledger, trial balance, equation, stock,
   statements and KPIs. Pure function of the transaction list. No DOM. All money is integer paise. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const M = () => AU.money, AC = () => AU.accounts;
  const fmt = p => AU.money.format(p, {sym: true});

  /** txns: [{id, action, params, date 'YYYY-MM-DD', narration?, assumptions?}]; opts: {allowOverdraft, openingStock} */
  function build(txns, opts) {
    const o = opts || {};
    const bal = new Map(), ledger = new Map(), journal = [], valuations = [], warnings = [];
    const stock = {cost: o.openingStock || 0, known: true, lastGoodsIndex: (o.openingStock ? -1 : -2)};
    const L = id => {
      if (!ledger.has(id)) { const a = AC().get(id); ledger.set(id, {acc: id, name: a.name, label: AC().label(id), postings: [], dr: 0, cr: 0, bal: 0}); }
      return ledger.get(id);
    };
    let lastDate = null;
    txns.forEach((t, i) => {
      const fail = msg => { throw new AU.AUError(msg, {index: i, txnId: t.id}); };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t.date || '')) fail('Give a date for the transaction.');
      if (lastDate && t.date < lastDate) fail(`Dates must go forward — the previous transaction is dated ${lastDate}.`);
      lastDate = t.date;
      let r;
      try { r = AU.actions.get(t.action).build(t.params || {}, {bal: id => bal.get(id) || 0}); } catch (e) { fail(e.message); }
      if (r.valuation != null) { valuations.push({txnId: t.id, index: i, date: t.date, amount: r.valuation}); return; }
      const lines = r.lines.map(([acc, side, amt]) => ({acc, side, amt}));
      for (const l of lines) if (!Number.isSafeInteger(l.amt) || l.amt <= 0) fail('Every amount must be more than zero.');
      const dr = M().sum(lines.filter(l => l.side === 'dr').map(l => l.amt)), cr = M().sum(lines.filter(l => l.side === 'cr').map(l => l.amt));
      if (dr !== cr) fail('Debits must equal credits.');
      const cashBefore = bal.get('cash') || 0, bankBefore = bal.get('bank') || 0;
      const je = {id: 'J' + (journal.length + 1), txnId: t.id, index: i, date: t.date, lines, narration: t.narration || r.narration,
        assumptions: t.assumptions || [], warnings: r.warnings || [], contra: !!r.contra, action: t.action};
      // post: "To/By" names the other account; one-to-many entries post one line per opposite account (NCERT)
      lines.forEach((l, li) => {
        const opp = lines.filter(x => x.side !== l.side), same = lines.filter(x => x.side === l.side);
        const parts = opp.length === 1 ? [[opp[0].acc, l.amt]] : same.length === 1 ? opp.map(x => [x.acc, x.amt]) : [['sundries', l.amt]];
        const acct = L(l.acc);
        parts.forEach(([c, amt]) => acct.postings.push({date: t.date, side: l.side, amt, contra: c,
          particulars: (l.side === 'dr' ? 'To ' : 'By ') + (c === 'sundries' ? 'Sundries' : AC().label(c)), jeId: je.id, txnId: t.id, index: i, line: li}));
        acct[l.side] += l.amt; acct.bal = acct.dr - acct.cr;
        bal.set(l.acc, acct.bal);
      });
      journal.push(je);
      if ((bal.get('cash') || 0) < 0) fail(`Cash in hand cannot go below zero. Cash available before this: ${fmt(cashBefore)}.`);
      if (!o.allowOverdraft && (bal.get('bank') || 0) < 0) fail(`The bank balance cannot go below zero (no overdraft). Bank balance before this: ${fmt(bankBefore)}.`);
      if (r.stock) { if (r.stock.unknown) stock.known = false; else stock.cost += r.stock.delta; stock.lastGoodsIndex = i; }
      (r.warnings || []).forEach(w => warnings.push({txnId: t.id, index: i, text: w}));
    });
    const accounts = [...ledger.values()].sort((a, b) => (AC().get(a.acc).order - AC().get(b.acc).order) || a.name.localeCompare(b.name));
    const books = {txns, journal, ledger: Object.fromEntries(accounts.map(a => [a.acc, a])), accounts, valuations, warnings, opts: o};
    books.bal = id => (ledger.get(id) || {bal: 0}).bal;
    books.tb = trialBalance(books);
    books.equation = equation(books);
    books.stock = stockPosition(books, stock, valuations, txns);
    books.equationStock = stockView(books);
    books.statements = statements(books);
    books.kpis = kpis(books);
    return books;
  }

  function trialBalance(b) {
    const rows = b.accounts.filter(a => a.bal !== 0).map(a => ({acc: a.acc, name: a.label, dr: a.bal > 0 ? a.bal : 0, cr: a.bal < 0 ? -a.bal : 0}));
    const totalDr = M().sum(rows.map(r => r.dr)), totalCr = M().sum(rows.map(r => r.cr));
    return {rows, totalDr, totalCr, difference: totalDr - totalCr, agrees: totalDr === totalCr};
  }

  /** Books view: Assets = Liabilities + Capital + Revenue − Expenses − Drawings (purchases count as expenses until stock is valued). */
  function equation(b) {
    const e = {assets: [], liabilities: [], capital: 0, revenue: 0, expenses: 0, drawings: 0, revenueItems: [], expenseItems: []};
    for (const a of b.accounts) {
      const t = AC().get(a.acc).type, v = a.bal;
      if (!v) continue;
      if (t === 'asset') (v > 0 ? e.assets.push({acc: a.acc, name: a.name, amt: v}) : e.liabilities.push({acc: a.acc, name: 'Bank Overdraft', amt: -v}));
      else if (t === 'party') (v > 0 ? e.assets.push({acc: a.acc, name: a.name + ' (debtor)', amt: v, debtor: true}) : e.liabilities.push({acc: a.acc, name: a.name + ' (creditor)', amt: -v, creditor: true}));
      else if (t === 'liability') e.liabilities.push({acc: a.acc, name: a.name, amt: -v});
      else if (t === 'capital') e.capital += -v;
      else if (t === 'drawings') e.drawings += v;
      else if (t === 'revenue') { e.revenue += -v; e.revenueItems.push({acc: a.acc, name: a.name, amt: -v}); }
      else if (t === 'expense') { e.expenses += v; e.expenseItems.push({acc: a.acc, name: a.name, amt: v}); }
    }
    e.totalAssets = M().sum(e.assets.map(x => x.amt));
    e.totalLiabilities = M().sum(e.liabilities.map(x => x.amt));
    e.equity = e.capital + e.revenue - e.expenses - e.drawings;
    e.balanced = e.totalAssets === e.totalLiabilities + e.equity;
    return e;
  }

  function stockPosition(b, stock, valuations, txns) {
    const last = valuations[valuations.length - 1];
    const goodsMoved = stock.lastGoodsIndex > -2;
    if (last && last.index > stock.lastGoodsIndex) return {value: last.amount, source: 'count', date: last.date, txnId: last.txnId, text: `Counted on ${last.date}`};
    if (!goodsMoved && !(b.opts.openingStock)) return {value: 0, source: 'none', text: 'No goods bought or sold yet'};
    const stale = last ? ' Goods moved after the last count, so count again.' : '';
    if (stock.known && stock.cost >= 0) return {value: stock.cost, source: 'cost', text: 'Worked out from the cost of every goods movement' + (stale ? ' (newer than the last count)' : ''), costRecords: true};
    if (stock.known && stock.cost < 0) return {value: null, source: null, reason: 'The cost records show more goods going out than coming in. Count the closing stock.' + stale};
    return {value: null, source: null, reason: 'Goods were sold without their cost, so the value of goods left is not known. Count the closing stock (Period end → Count the closing stock).' + stale};
  }

  /** Stock view (NCERT Ch 5 style), only when the goods on hand are known at cost:
      Assets incl. stock = Liabilities + Owner's equity, where equity = Capital + Profit − Drawings
      and profit so far = Revenue − Expenses (incl. purchases) + stock on hand. */
  function stockView(b) {
    const v = b.stock.value;
    if (v == null) return null;
    const e = b.equation, assets = e.assets.slice();
    if (v) assets.push({acc: '@stock', name: 'Stock (goods at cost)', amt: v, stock: true});
    const totalAssets = e.totalAssets + v, profit = e.revenue - e.expenses + v, equity = e.capital + profit - e.drawings;
    return {assets, liabilities: e.liabilities, totalAssets, totalLiabilities: e.totalLiabilities, capital: e.capital, profit, drawings: e.drawings, equity, stock: v,
      balanced: totalAssets === e.totalLiabilities + equity};
  }

  const line = (key, label, amt, src, inner) => ({key, label, amt, src: src || [], inner: inner || null});

  function statements(b) {
    const g = id => b.bal(id), open = b.opts.openingStock || 0;
    const st = b.stock;
    if (st.value == null) return {ready: false, reason: st.reason};
    const has = id => g(id) !== 0;
    const purchases = g('purchases'), pret = -g('purchasesReturn'), sales = -g('sales'), sret = g('salesReturn');
    const exps = b.accounts.filter(a => AC().get(a.acc).type === 'expense' && AC().get(a.acc).expense && a.bal !== 0);
    const direct = exps.filter(a => AC().get(a.acc).direct), indirect = exps.filter(a => !AC().get(a.acc).direct);
    const incomes = b.accounts.filter(a => AC().get(a.acc).income && a.bal !== 0);
    const tDr = [], tCr = [];
    if (open) tDr.push(line('openingStock', 'To Opening Stock', open, ['@openingStock']));
    if (purchases || pret) tDr.push(line('purchases', 'To Purchases', purchases - pret, ['purchases', 'purchasesReturn'], pret ? [['Purchases', purchases], ['Less: Purchases Return', pret]] : null));
    direct.forEach(a => tDr.push(line(a.acc, 'To ' + a.name, a.bal, [a.acc])));
    if (sales || sret) tCr.push(line('sales', 'By Sales', sales - sret, ['sales', 'salesReturn'], sret ? [['Sales', sales], ['Less: Sales Return', sret]] : null));
    if (st.value) tCr.push(line('closingStock', 'By Closing Stock', st.value, ['@stock']));
    const gp = M().sum(tCr.map(x => x.amt)) - M().sum(tDr.map(x => x.amt));
    const pDr = [], pCr = [];
    if (gp >= 0) pCr.push(line('gp', 'By Gross Profit b/d', gp, ['@trading'])); else pDr.push(line('gl', 'To Gross Loss b/d', -gp, ['@trading']));
    indirect.forEach(a => pDr.push(line(a.acc, 'To ' + a.name, a.bal, [a.acc])));
    incomes.forEach(a => pCr.push(line(a.acc, 'By ' + a.name, -a.bal, [a.acc])));
    const np = M().sum(pCr.map(x => x.amt)) - M().sum(pDr.map(x => x.amt));
    const capital = -g('capital'), drawings = g('drawings'), closing = capital + np - drawings;
    const capInner = [['Capital', capital], [np >= 0 ? 'Add: Net Profit' : 'Less: Net Loss', Math.abs(np)]];
    if (drawings) capInner.push(['Less: Drawings', drawings]);
    // Balance Sheet (horizontal, order of permanence). grp: capital | ncl (non-current liabilities) | cl (current liabilities) | nca | ca
    const G = (x, grp) => Object.assign(x, {grp});
    const liab = [G(line('capital', 'Capital', closing, ['capital', '@pl', 'drawings'], capInner), 'capital')];
    if (g('bankLoan') < 0) liab.push(G(line('bankLoan', 'Bank Loan', -g('bankLoan'), ['bankLoan']), 'ncl'));
    const creditors = b.accounts.filter(a => AC().get(a.acc).type === 'party' && a.bal < 0);
    if (creditors.length) liab.push(G(line('creditors', 'Sundry Creditors', -M().sum(creditors.map(a => a.bal)), creditors.map(a => a.acc), creditors.length > 1 ? creditors.map(a => [a.name, -a.bal]) : null), 'cl'));
    if (g('bank') < 0) liab.push(G(line('bankOd', 'Bank Overdraft', -g('bank'), ['bank']), 'cl'));
    const assets = [];
    b.accounts.filter(a => AC().get(a.acc).group === 'noncurrent' && a.bal > 0).forEach(a => assets.push(G(line(a.acc, a.name, a.bal, [a.acc]), 'nca')));
    if (st.value) assets.push(G(line('closingStock', 'Closing Stock', st.value, ['@stock']), 'ca'));
    const debtors = b.accounts.filter(a => AC().get(a.acc).type === 'party' && a.bal > 0);
    if (debtors.length) assets.push(G(line('debtors', 'Sundry Debtors', M().sum(debtors.map(a => a.bal)), debtors.map(a => a.acc), debtors.length > 1 ? debtors.map(a => [a.name, a.bal]) : null), 'ca'));
    if (g('bank') > 0) assets.push(G(line('bank', 'Cash at Bank', g('bank'), ['bank']), 'ca'));
    if (g('cash') > 0) assets.push(G(line('cash', 'Cash in Hand', g('cash'), ['cash']), 'ca'));
    const tl = M().sum(liab.map(x => x.amt)), ta = M().sum(assets.map(x => x.amt));
    const sumG = (arr, k) => M().sum(arr.filter(x => x.grp === k).map(x => x.amt));
    const groups = {capital: sumG(liab, 'capital'), ncl: sumG(liab, 'ncl'), cl: sumG(liab, 'cl'), nca: sumG(assets, 'nca'), ca: sumG(assets, 'ca')};
    // figures a manager reads off the Trading and P&L accounts
    const netSales = sales - sret, directExp = M().sum(direct.map(a => a.bal)), cogs = open + purchases - pret + directExp - st.value;
    const otherIncome = M().sum(incomes.map(a => -a.bal)), indirectExp = M().sum(indirect.map(a => a.bal));
    const pct = (x, y) => (y ? Math.round(x * 10000 / y) / 100 : null);   // percentage, 2 decimals
    const dates = b.txns.map(t => t.date);
    return {ready: true, stock: st, trading: {dr: tDr, cr: tCr, gp, netSales, cogs, directExp}, pl: {dr: pDr, cr: pCr, np, otherIncome, indirectExp},
      bs: {liabilities: liab, assets, totalLiabilities: tl, totalAssets: ta, balanced: tl === ta, groups}, closingCapital: closing,
      ratios: {gpPct: pct(gp, netSales), npPct: pct(np, netSales)}, period: {from: dates[0] || null, to: dates[dates.length - 1] || null}};
  }

  function kpis(b) {
    const e = b.equation, s = b.statements, g = id => b.bal(id);
    const debt = b.accounts.filter(a => AC().get(a.acc).type === 'party' && a.bal > 0), cred = b.accounts.filter(a => AC().get(a.acc).type === 'party' && a.bal < 0);
    const otherExp = M().sum(e.expenseItems.filter(x => AC().get(x.acc).expense).map(x => x.amt));
    // fixed (non-current) assets: land, building, machinery, furniture, computers, vehicles — at book value (depreciation is credited to the asset)
    const fixed = b.accounts.filter(a => AC().get(a.acc).group === 'noncurrent' && a.bal > 0).map(a => ({acc: a.acc, name: a.name, amt: a.bal}));
    return {
      cash: g('cash'), bank: g('bank'), stock: b.stock.value, stockReady: b.stock.value != null,
      fixedAssets: M().sum(fixed.map(x => x.amt)), fixed,
      receivables: M().sum(debt.map(a => a.bal)), payables: -M().sum(cred.map(a => a.bal)), loans: -g('bankLoan'),
      totalAssets: s.ready ? s.bs.totalAssets : e.totalAssets, totalLiabilities: e.totalLiabilities,
      equity: s.ready ? s.closingCapital : e.equity, capital: e.capital, drawings: e.drawings,
      sales: -g('sales') - g('salesReturn'), otherIncome: M().sum(e.revenueItems.filter(x => AC().get(x.acc).income).map(x => x.amt)),
      purchases: g('purchases') + g('purchasesReturn'), expenses: otherExp,
      grossProfit: s.ready ? s.trading.gp : null, netProfit: s.ready ? s.pl.np : null,
      transactions: b.txns.length, entries: b.journal.length,
      totalDr: b.tb.totalDr, totalCr: b.tb.totalCr, tbAgrees: b.tb.agrees, equationOK: e.balanced,
      debtors: debt.map(a => ({acc: a.acc, name: a.name, amt: a.bal})), creditors: cred.map(a => ({acc: a.acc, name: a.name, amt: -a.bal})),
    };
  }

  AU.books = {build};
});
