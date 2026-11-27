/* Accounting Universe — CEO Financial Intelligence Dashboard (brief §14).
   The business from the top: position, performance, what is owed both ways, cash availability, and seven interactive
   charts. Every mark drills down: a bar opens its ledger account (inspector) or its statement line (Studio), a cash
   movement replays its transaction. One line of management relevance per figure. Chart colours: tokens --ch1..--ch4
   (validated with the dataviz palette checker for light and dark). */
(() => {
  'use strict';
  const {esc, F, $} = UI;
  const pct = (a, b) => (b ? Math.round(a * 1000 / b) / 10 : 0);

  /* ---------- small SVG charts ---------- */
  // horizontal bars: items [{label, value, color, act, tip}] — act = 'acc:<id>' | 'line:<id>' | 'list:<debtors|creditors>' | 'txn:<id>'
  function hbars(items, W, o) {
    const opt = o || {}, rows = items.filter(x => x.value > 0);
    if (!rows.length) return `<p class="note">${esc(opt.empty || 'Nothing to show yet.')}</p>`;
    const LW = Math.min(150, Math.round(W * 0.36)), RW = opt.share ? 122 : 84, bh = 20, gap = 10, H = rows.length * (bh + gap) + 6, max = Math.max(...rows.map(x => x.value)), total = opt.total || rows.reduce((t, x) => t + x.value, 0);
    const w = v => Math.max(4, (W - LW - RW) * v / max);
    const svg = rows.map((x, i) => { const y = 4 + i * (bh + gap);
      return `<g class="mk" data-act="${esc(x.act || '')}" data-tip="${esc(x.tip || `${x.label}: ₹${F(x.value)}`)}" tabindex="0" role="button" aria-label="${esc(x.tip || x.label)}">
        <rect x="0" y="${y - 3}" width="${W}" height="${bh + 6}" fill="transparent"/>
        <text x="${LW - 8}" y="${y + bh / 2 + 4}" text-anchor="end" font-size="12" fill="var(--ink)">${esc(x.label)}</text>
        <rect x="${LW}" y="${y}" width="${w(x.value)}" height="${bh}" rx="4" fill="${x.color}"/>
        <text x="${LW + w(x.value) + 6}" y="${y + bh / 2 + 4}" font-size="11.5" fill="var(--muted)" font-family="var(--f-mono)">${F(x.value)}${opt.share ? ` · ${pct(x.value, total)}%` : ''}</text></g>`; }).join('');
    return `<svg class="cchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.title || 'bar chart')}">${svg}</svg>`;
  }
  // cash movement: one bar per transaction, up for money in, down for money out (two hues + zero line)
  function moves(series, W) {
    const d = series.slice(1).map((s, i) => ({s, v: s.liquid - series[i].liquid, n: i + 1}));
    if (!d.length) return '<p class="note">No transactions yet.</p>';
    const H = 200, T = 14, B = 26, L = 8, R = 8, up = Math.max(0, ...d.map(x => x.v)), dn = Math.max(0, ...d.map(x => -x.v)), span = Math.max(1, up + dn);
    // zero line placed by the size of the money in vs out, so neither half is wasted
    const plot = H - T - B, mid = T + plot * up / span, max = span / plot;
    const bw = Math.min(28, (W - L - R) / d.length - 3), x0 = i => L + i * ((W - L - R) / d.length) + ((W - L - R) / d.length - bw) / 2;
    const bars = d.map((x, i) => { const h = Math.max(x.v ? 3 : 1, Math.abs(x.v) / max), y = x.v >= 0 ? mid - h : mid;
      return `<g class="mk" data-act="txn:${esc(x.s.txnId)}" data-tip="${esc(`Transaction ${x.n} (${UI.dm(x.s.date)}): ${x.v > 0 ? 'money in +' : x.v < 0 ? 'money out −' : 'no change in cash or bank'}${x.v ? F(Math.abs(x.v)) : ''} — click to replay`)}" tabindex="0" role="button">
        <rect x="${x0(i) - 1}" y="${T}" width="${bw + 2}" height="${H - T - B}" fill="transparent"/><rect x="${x0(i)}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${x.v >= 0 ? 'var(--ch1)' : 'var(--ch2)'}"/>
        <text x="${x0(i) + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--muted)">${x.n}</text></g>`; }).join('');
    return `<svg class="cchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Money in and out of cash and bank, by transaction"><line x1="${L}" x2="${W - R}" y1="${mid}" y2="${mid}" stroke="var(--muted)" stroke-width="1"/>${bars}</svg>
      <div class="legend"><span><i style="background:var(--ch1)"></i>Money in</span><span><i style="background:var(--ch2)"></i>Money out</span><span class="note">Numbers = transaction. Click a bar to replay it.</span></div>`;
  }
  // grouped columns: groups [{label, a, b, actA, actB}] with two series (start, now)
  function columns(groups, W, names) {
    const H = 210, T = 22, B = 30, L = 8, max = Math.max(1, ...groups.flatMap(g => [g.a, g.b])), gw = (W - L * 2) / groups.length, bw = Math.min(56, gw / 2.6);
    const col = (v, x, c, act, tip) => { const h = Math.max(v ? 3 : 0, v / max * (H - T - B)); return `<g class="mk" data-act="${esc(act || '')}" data-tip="${esc(tip)}" tabindex="0" role="button"><rect x="${x - 2}" y="${T}" width="${bw + 4}" height="${H - T - B}" fill="transparent"/><rect x="${x}" y="${H - B - h}" width="${bw}" height="${h}" rx="4" fill="${c}"/><text x="${x + bw / 2}" y="${H - B - h - 5}" text-anchor="middle" font-size="9.5" fill="var(--muted)" font-family="var(--f-mono)">${F(v)}</text></g>`; };
    const body = groups.map((g, i) => { const cx = L + i * gw + gw / 2; return col(g.a, cx - bw - 5, 'var(--ch4)', g.actA, `${g.label} — ${names[0]}: ₹${F(g.a)}`) + col(g.b, cx + 5, 'var(--ch1)', g.actB, `${g.label} — ${names[1]}: ₹${F(g.b)}`) + `<text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="12" fill="var(--ink)">${esc(g.label)}</text>`; }).join('');
    return `<svg class="cchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Financial position, start and now"><line x1="${L}" x2="${W - L}" y1="${H - B}" y2="${H - B}" stroke="var(--line)"/>${body}</svg>
      <div class="legend"><span><i style="background:var(--ch4)"></i>${esc(names[0])}</span><span><i style="background:var(--ch1)"></i>${esc(names[1])}</span></div>`;
  }
  const table = (head, rows) => `<details class="ctab"><summary>Show as a table</summary><div class="tw"><table><thead><tr>${head.map((h, i) => `<th${i ? ' class="r"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="r num"' : ''}>${typeof c === 'number' ? F(c) : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  const card = (id, title, why, chart, tbl) => `<section class="panel chartp" id="${id}"><h3>${esc(title)}</h3><p class="note why">${why}</p>${chart}${tbl || ''}</section>`;

  function render(el) {
    const biz = UI.biz(), k = biz.books(), q = k.kpis, s = k.statements, series = biz.series();
    if (!k.txns.length) { el.innerHTML = `<section class="panel"><h2>CEO view</h2><p class="note">${esc(biz.name)} has no transactions yet.</p><div class="row"><a class="btn primary" href="#/playground">▶ Do a transaction</a><button class="btn" type="button" id="ceoDemo">Load the demo</button></div></section>`; $('#ceoDemo').onclick = UI.loadDemo; return; }
    const W = Math.max(300, Math.min(620, (innerWidth < 1000 ? el.clientWidth - 34 : (el.clientWidth - 14) / 2 - 34)));
    const liquid = q.cash + q.bank, ready = s.ready;
    const kc = (label, v, why, act) => `<button class="kpi" type="button" data-act="${esc(act)}"><small>${esc(label)}</small><b>${v == null ? '—' : F(v)}</b><i class="why">${esc(why)}</i></button>`;
    // asset and funding make-up
    const assetItems = ready ? s.bs.assets.map(x => ({label: x.label, value: x.amt, color: 'var(--ch1)', act: x.key === 'closingStock' || x.key === 'debtors' ? `line:bs:${x.key}` : `acc:${x.src[0]}`}))
      : k.equation.assets.map(x => ({label: x.name.replace(/ \(debtor\)/, ''), value: x.amt, color: 'var(--ch1)', act: `acc:${x.acc}`}));
    const fundItems = [{label: "Owner's capital", value: ready ? s.closingCapital : k.equation.equity, color: 'var(--ch3)', act: ready ? 'line:bs:capital' : 'acc:capital'},
      ...(q.loans ? [{label: 'Bank loan', value: q.loans, color: 'var(--ch2)', act: 'acc:bankLoan'}] : []), ...(q.payables ? [{label: 'Creditors', value: q.payables, color: 'var(--ch2)', act: 'list:creditors'}] : [])];
    const fundTotal = fundItems.reduce((t, x) => t + x.value, 0), outsiders = q.loans + q.payables;
    // revenue and expenses (needs the stock count for the cost of goods sold)
    const revExp = ready ? [{label: 'Net sales', value: s.trading.netSales, color: 'var(--ch3)', act: 'line:trading:sales'}, ...s.pl.cr.filter(x => x.key !== 'gp').map(x => ({label: x.label.replace(/^By /, ''), value: x.amt, color: 'var(--ch3)', act: `line:pl:${x.key}`})),
      {label: 'Cost of goods sold', value: s.trading.cogs, color: 'var(--ch2)', act: 'line:trading:gp'}, ...s.pl.dr.filter(x => x.key !== 'gl').map(x => ({label: x.label.replace(/^To /, ''), value: x.amt, color: 'var(--ch2)', act: `line:pl:${x.key}`}))] : [];
    const parties = [...q.debtors.map(x => ({label: x.name, value: x.amt, color: 'var(--ch3)', act: `acc:${x.acc}`, tip: `${x.name} owes us ₹${F(x.amt)}`})), ...q.creditors.map(x => ({label: x.name, value: x.amt, color: 'var(--ch2)', act: `acc:${x.acc}`, tip: `We owe ${x.name} ₹${F(x.amt)}`}))];
    const first = series[1], startL = first.totalAssets - first.equity, nowA = ready ? s.bs.totalAssets : k.equation.totalAssets, nowE = ready ? s.closingCapital : k.equation.equity;
    const profitItems = ready ? [{label: 'Net sales', value: s.trading.netSales, color: 'var(--ch1)', act: 'line:trading:sales'}, {label: s.trading.gp >= 0 ? 'Gross profit' : 'Gross loss', value: Math.abs(s.trading.gp), color: 'var(--ch1)', act: `line:trading:${s.trading.gp >= 0 ? 'gp' : 'gl'}`},
      {label: s.pl.np >= 0 ? 'Net profit' : 'Net loss', value: Math.abs(s.pl.np), color: 'var(--ch1)', act: `line:pl:${s.pl.np >= 0 ? 'np' : 'nl'}`}] : [];
    const needStock = `<p class="note">Profit needs the closing stock. <a class="btn small" href="#/statements?tab=stock">Count the closing stock</a></p>`;

    el.innerHTML = `
      <section class="panel hero2"><div class="eyebrow">CEO view · ${esc(biz.name)}${s.period ? ` · ${esc(UI.dm(s.period.from || k.txns[0].date))} to ${esc(UI.dm(s.period.to || k.txns[k.txns.length - 1].date))}` : ''}</div><h1>The business from the top</h1>
        <div class="heroes">
          <button class="hero3" type="button" data-act="${ready ? `line:pl:${s.pl.np >= 0 ? 'np' : 'nl'}` : 'go:statements?tab=stock'}"><small>${ready && s.pl.np < 0 ? 'Net loss' : 'Net profit'}</small><b>${ready ? '₹' + F(Math.abs(s.pl.np)) : '—'}</b><i>${ready ? `${s.ratios.npPct}% of net sales` : 'count the stock to measure it'}</i></button>
          <button class="hero3" type="button" data-act="acc:cash"><small>Cash + bank</small><b>₹${F(liquid)}</b><i>money ready to spend</i></button>
          <button class="hero3" type="button" data-act="${ready ? 'line:bs:capital' : 'acc:capital'}"><small>Owner’s equity</small><b>₹${F(q.equity)}</b><i>the owner’s stake</i></button></div></section>

      <section class="panel"><h3>Financial position</h3><div class="kpis">
        ${kc('Total assets', q.totalAssets, 'Everything the business owns — the resources it works with.', 'go:statements?tab=bs')}
        ${kc('Total liabilities', q.totalLiabilities, 'Owed to outsiders — to be paid from future cash.', 'list:creditors')}
        ${kc("Owner's equity", q.equity, 'What would be left for the owner after paying everyone.', ready ? 'line:bs:capital' : 'acc:capital')}
        ${kc('Cash', q.cash, 'Pays daily bills. Profit is not cash — watch it separately.', 'acc:cash')}
        ${kc('Bank', q.bank, 'Needed for cheques and UPI; safer than cash.', 'acc:bank')}
        ${kc('Inventory', q.stock, 'Money on the shelves: too much ties up cash, too little loses sales.', 'go:statements?tab=stock')}
        ${kc('Receivables', q.receivables, 'Credit sales are not cash yet — someone still has to pay.', 'list:debtors')}
        ${kc('Payables', q.payables, 'Unpaid suppliers are promises the business must keep.', 'list:creditors')}</div></section>

      <section class="panel"><h3>Financial performance</h3><div class="kpis">
        ${kc('Revenue', q.sales + q.otherIncome, 'All the business earned: sales plus other incomes.', ready ? 'line:trading:sales' : 'acc:sales')}
        ${kc('Expenses', q.expenses, 'Running costs — every rupee comes out of profit.', ready ? 'line:pl:np' : 'acc:rent')}
        ${kc('Gross profit', q.grossProfit, 'Sales minus the cost of the goods sold: the trading margin.', ready ? 'line:trading:gp' : 'go:statements?tab=stock')}
        ${kc('Net profit', q.netProfit, 'What is left after every expense — the real result.', ready ? 'line:pl:np' : 'go:statements?tab=stock')}
        ${kc('Total purchases', q.purchases, 'Goods bought for resale (net of returns).', 'acc:purchases')}
        ${kc('Total sales', q.sales, 'Goods sold, net of returns — cash and credit together.', 'acc:sales')}</div></section>

      <section class="panel"><h3>Business intelligence</h3><div class="intel">
        <button class="intel1" type="button" data-act="list:debtors"><small>Outstanding customer payments</small><b>₹${F(q.receivables)}</b><span>${q.debtors.length ? `${q.debtors.length} customer${q.debtors.length > 1 ? 's' : ''} still to pay. Follow up: sales only help when the cash arrives.` : 'Every customer has paid.'}</span></button>
        <button class="intel1" type="button" data-act="list:creditors"><small>Outstanding supplier payments</small><b>₹${F(q.payables)}</b><span>${q.creditors.length ? `${q.creditors.length} supplier${q.creditors.length > 1 ? 's' : ''} to pay. Plan the cash for it.` : 'No supplier is waiting.'}</span></button>
        <button class="intel1 ${liquid >= outsiders ? 'good' : 'warn'}" type="button" data-act="acc:cash"><small>Cash availability</small><b>₹${F(liquid)}</b><span>${outsiders ? (liquid >= outsiders ? `Enough to pay every outsider (${F(outsiders)}) ${Math.floor(liquid * 10 / outsiders) / 10} times over.` : `Short by ₹${F(outsiders - liquid)} if every outsider asked to be paid today.`) : 'Nothing is owed to outsiders.'}</span></button></div></section>

      <div class="grid2 charts">
        ${card('cAssets', 'Asset composition', 'What the business’s money is tied up in. A CEO wants enough in cash and bank, without idle stock or slow debtors.', hbars(assetItems, W, {share: true, title: 'Asset composition'}), table(['Asset', '₹', 'Share %'], assetItems.map(x => [x.label, x.value, String(pct(x.value, assetItems.reduce((t, y) => t + y.value, 0)))])))}
        ${card('cFunds', 'Who funds the business (liability composition)', `Owner ${pct(fundItems[0].value, fundTotal)}%, outsiders ${pct(outsiders, fundTotal)}%. Outsiders must be repaid; the owner’s money stays at risk in the business.`, hbars(fundItems, W, {share: true, total: fundTotal, title: 'Who funds the business'}) + '<div class="legend"><span><i style="background:var(--ch3)"></i>Owner</span><span><i style="background:var(--ch2)"></i>Outsiders</span></div>', table(['Source', '₹'], fundItems.map(x => [x.label, x.value])))}
        ${card('cRevExp', 'Revenue and expenses', ready ? `Earned ₹${F(s.trading.netSales + s.pl.otherIncome)}; spent ₹${F(s.trading.cogs + s.pl.indirectExp)} on goods sold and running costs. The gap is the ${s.pl.np >= 0 ? 'profit' : 'loss'}.` : 'Earnings against costs.', ready ? hbars(revExp, W, {title: 'Revenue and expenses'}) + '<div class="legend"><span><i style="background:var(--ch3)"></i>Revenue</span><span><i style="background:var(--ch2)"></i>Costs</span></div>' : needStock, ready ? table(['Item', '₹'], revExp.map(x => [x.label, x.value])) : '')}
        ${card('cCash', 'Cash movement', 'Money in and out of cash and bank with each transaction. A profitable business can still run out of cash.', moves(series, W), table(['Transaction', 'Change ₹', 'Cash + bank after ₹'], series.slice(1).map((x, i) => [String(i + 1), (x.liquid - series[i].liquid < 0 ? '−' : '') + F(Math.abs(x.liquid - series[i].liquid)), x.liquid])))}
        ${card('cParties', 'Receivables and payables', 'Who owes us (green) and whom we owe (orange). Collect early, pay on time.', hbars(parties, W, {empty: 'No customer owes anything and no supplier is waiting.', title: 'Receivables and payables'}) + (parties.length ? '<div class="legend"><span><i style="background:var(--ch3)"></i>Owes us (debtor)</span><span><i style="background:var(--ch2)"></i>We owe (creditor)</span></div>' : ''), table(['Party', '₹', ''], parties.map(x => [x.label, x.value, x.color.includes('ch3') ? 'owes us' : 'we owe'])))}
        ${card('cProfit', 'Profitability', ready ? `Out of every ₹100 of sales, ₹${s.ratios.gpPct} is left after the cost of goods and ₹${s.ratios.npPct} after every expense.` : 'How much of each rupee of sales turns into profit.', ready ? hbars(profitItems, W, {title: 'Profitability'}) : needStock, ready ? table(['Measure', '₹', '% of net sales'], profitItems.map(x => [x.label, x.value, String(pct(x.value, s.trading.netSales))])) : '')}
        ${card('cPos', 'Financial position: start and now', `Compared with the first transaction: assets ${nowA >= first.totalAssets ? 'grew' : 'fell'} by ₹${F(Math.abs(nowA - first.totalAssets))}.`, columns([{label: 'Assets', a: first.totalAssets, b: nowA, actB: 'go:statements?tab=bs'}, {label: 'Liabilities', a: startL, b: q.totalLiabilities, actB: 'list:creditors'}, {label: "Owner's equity", a: first.equity, b: nowE, actB: ready ? 'line:bs:capital' : 'acc:capital'}], W, ['After transaction 1', 'Now']), table(['', 'After transaction 1 ₹', 'Now ₹'], [['Assets', first.totalAssets, nowA], ['Liabilities', startL, q.totalLiabilities], ["Owner's equity", first.equity, nowE]]))}
      </div><div class="ctip" id="ceoTip" hidden></div>`;
    wire(el);
  }

  function act(a) {
    if (!a) return;
    const [kind, ...rest] = a.split(':'), v = rest.join(':');
    if (kind === 'acc') return UI.biz().books().ledger[v] ? UI.inspect({type: 'account', acc: v}) : null;
    if (kind === 'list') return UI.inspect({type: 'list', which: v});
    if (kind === 'line') return UI.go('statements', {line: v});
    if (kind === 'txn') return UI.go('playground', {replay: v});
    if (kind === 'go') { const [p, qs] = v.split('?'); return UI.go(p, qs ? Object.fromEntries(new URLSearchParams(qs)) : null); }
  }
  function wire(el) {
    const tip = $('#ceoTip');
    el.querySelectorAll('[data-act]').forEach(n => {
      n.addEventListener('click', () => act(n.dataset.act));
      n.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && n.tagName !== 'BUTTON') { e.preventDefault(); act(n.dataset.act); } });
    });
    el.querySelectorAll('[data-tip]').forEach(n => {
      n.addEventListener('mousemove', e => { tip.textContent = n.dataset.tip; tip.hidden = false; const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8); tip.style.left = x + 'px'; tip.style.top = (e.clientY + 14) + 'px'; });
      n.addEventListener('mouseleave', () => { tip.hidden = true; });
      n.addEventListener('focus', () => { const r = n.getBoundingClientRect(); tip.textContent = n.dataset.tip; tip.hidden = false; tip.style.left = Math.min(r.left, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = (r.bottom + 6) + 'px'; });
      n.addEventListener('blur', () => { tip.hidden = true; });
    });
  }

  UI.route('ceo', {title: 'CEO', icon: '◎', render});
  UI.onChange(() => { if (UI.params().path === 'ceo') UI.render(true); });
})();
