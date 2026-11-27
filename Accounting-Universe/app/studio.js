/* Accounting Universe — Financial Statements Studio (brief §11).
   Five steps: trial balance → closing stock → Trading A/c → Profit & Loss A/c → Balance Sheet (NCERT horizontal format,
   Balance Sheet grouped into capital, non-current and current items). Every figure is clickable and drills down:
   statement line → its make-up → ledger account → journal entry → the original transaction. The reverse direction too:
   pick a transaction and see which statement lines it reaches. All figures come from the engine. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK;
  const STEPS = [['tb', '1 · Trial balance'], ['stock', '2 · Closing stock'], ['trading', '3 · Trading A/c'], ['pl', '4 · Profit & Loss A/c'], ['bs', '5 · Balance Sheet']];
  const WHERE = {'Trading A/c': 'trading', 'Profit & Loss A/c': 'pl', 'Balance Sheet': 'bs'};
  let tab = UI.store.get('au:st:tab', 'tb'), stack = [], fwd = '';

  /* ---------- every statement line, by id "stmt:key" ---------- */
  function lineMap(s) {
    const m = {};
    if (!s.ready) return m;
    const T = s.trading, PL = s.pl, put = (stmt, x) => { m[`${stmt}:${x.key}`] = Object.assign({stmt}, x); };
    T.dr.forEach(x => put('trading', x)); T.cr.forEach(x => put('trading', x));
    put('trading', T.gp >= 0 ? {key: 'gp', label: 'To Gross Profit c/d', amt: T.gp, src: ['@trading']} : {key: 'gl', label: 'By Gross Loss c/d', amt: -T.gp, src: ['@trading']});
    PL.dr.forEach(x => put('pl', x)); PL.cr.forEach(x => put('pl', x));
    put('pl', PL.np >= 0 ? {key: 'np', label: 'To Net Profit (transferred to Capital A/c)', amt: PL.np, src: ['@pl']} : {key: 'nl', label: 'By Net Loss (transferred to Capital A/c)', amt: -PL.np, src: ['@pl']});
    s.bs.liabilities.forEach(x => put('bs', x)); s.bs.assets.forEach(x => put('bs', x));
    return m;
  }
  const NAME = {trading: 'Trading A/c', pl: 'Profit & Loss A/c', bs: 'Balance Sheet'};
  const plain = l => l.replace(/^(To|By) /, '').replace(/ \(transferred to Capital A\/c\)$/, '').replace(/ [cb]\/d$/, '');

  /* ---------- statements in T-format: Particulars | inner ₹ | ₹ ---------- */
  function side(rows, head, hl) {
    return `<table class="st3"><thead><tr><th>${head}</th><th class="r"></th><th class="r">₹</th></tr></thead><tbody>${rows.map(r => {
      if (r.h) return `<tr class="gh"><td colspan="3">${esc(r.h)}</td></tr>`;
      if (r.pad) return '<tr class="pad"><td colspan="3">&nbsp;</td></tr>';
      if (r.tot != null) return `<tr class="tot"><td></td><td></td><td class="r num">${F(r.tot)}</td></tr>`;
      const inner = (r.inner || []).map(([l, v], i, a) => `<tr class="in"><td>${esc(l)}</td><td class="r num${i === a.length - 1 && a.length > 1 ? ' ul' : ''}">${F(v)}</td><td></td></tr>`).join('');
      return `<tr class="${hl.has(r.id) ? 'hl' : ''}"><td><button class="lnk" type="button" data-line="${esc(r.id)}">${esc(r.label)}</button></td><td></td><td class="r num">${r.inner ? '' : F(r.amt)}</td></tr>${inner}${r.inner ? `<tr class="${hl.has(r.id) ? 'hl' : ''}"><td></td><td></td><td class="r num">${F(r.amt)}</td></tr>` : ''}`;
    }).join('')}</tbody></table>`;
  }
  const height = rows => rows.reduce((n, r) => n + 1 + (r.inner ? r.inner.length + 1 : 0), 0);
  function tform(L, R, total, hl, heads) {
    const hL = height(L), hR = height(R), pad = n => Array.from({length: n}, () => ({pad: true}));
    return `<div class="stg st3g">${side([...L, ...pad(Math.max(0, hR - hL)), {tot: total}], heads[0], hl)}${side([...R, ...pad(Math.max(0, hL - hR)), {tot: total}], heads[1], hl)}</div>`;
  }
  function statementHTML(s, which, hl, bizName) {
    const m = lineMap(s), to = UI.dm(s.period.to) + '/' + (s.period.to || '').slice(0, 4);
    const rows = (stmt, keys) => keys.map(k => Object.assign({id: `${stmt}:${k}`}, m[`${stmt}:${k}`]));
    if (which === 'trading') {
      const T = s.trading, dr = rows('trading', [...T.dr.map(x => x.key), ...(T.gp >= 0 ? ['gp'] : [])]), cr = rows('trading', [...T.cr.map(x => x.key), ...(T.gp < 0 ? ['gl'] : [])]);
      const total = Math.max(dr.reduce((t, x) => t + x.amt, 0), cr.reduce((t, x) => t + x.amt, 0));
      return `<p class="sthead">Trading Account of ${esc(bizName)}<br><small>for the period ended ${esc(to)}</small></p>${tform(dr, cr, total, hl, ['Dr. Particulars', 'Cr. Particulars'])}`;
    }
    if (which === 'pl') {
      const PL = s.pl, dr = rows('pl', [...PL.dr.map(x => x.key), ...(PL.np >= 0 ? ['np'] : [])]), cr = rows('pl', [...PL.cr.map(x => x.key), ...(PL.np < 0 ? ['nl'] : [])]);
      const total = Math.max(dr.reduce((t, x) => t + x.amt, 0), cr.reduce((t, x) => t + x.amt, 0));
      return `<p class="sthead">Profit and Loss Account of ${esc(bizName)}<br><small>for the period ended ${esc(to)}</small></p>${tform(dr, cr, total, hl, ['Dr. Particulars', 'Cr. Particulars'])}`;
    }
    const B = s.bs, grp = (arr, k, h) => { const r = arr.filter(x => x.grp === k).map(x => Object.assign({id: `bs:${x.key}`}, m[`bs:${x.key}`])); return r.length ? [{h}, ...r] : []; };
    const L = [...grp(B.liabilities, 'capital', 'Capital'), ...grp(B.liabilities, 'ncl', 'Non-current liabilities'), ...grp(B.liabilities, 'cl', 'Current liabilities')];
    const A = [...grp(B.assets, 'nca', 'Non-current (fixed) assets'), ...grp(B.assets, 'ca', 'Current assets')];
    return `<p class="sthead">Balance Sheet of ${esc(bizName)}<br><small>as at ${esc(to)}</small></p>${tform(L, A, B.totalAssets, hl, ['Liabilities', 'Assets'])}
      <p class="note">${B.balanced ? '✓' : '✗'} Liabilities ${F(B.totalLiabilities)} = Assets ${F(B.totalAssets)}. Order of permanence: the most permanent items first.</p>`;
  }

  /* ---------- drill-down panel ---------- */
  const label = (n, m, k) => n.t === 'line' ? `${plain(m[n.id].label)} ${F(m[n.id].amt)}` : n.t === 'acc' ? UI.accTitle(n.acc) : n.t === 'entry' ? `Transaction ${k.txns.findIndex(t => t.id === n.txnId) + 1}` : '';
  function drill(k, s, m) {
    if (!stack.length) return `<p class="note">Click any figure in a statement. You will see what it is made of, then the ledger account, the journal entry and the transaction that started it. Or trace a transaction forward from the box above.</p>`;
    const n = stack[stack.length - 1], crumbs = stack.map((x, i) => i === stack.length - 1 ? `<b>${esc(label(x, m, k))}</b>` : `<button class="lnk" type="button" data-crumb="${i}">${esc(label(x, m, k))}</button>`).join(' <span class="note">→</span> ');
    let body = '';
    const jf = Object.fromEntries(k.journal.map(j => [j.txnId, j.id]));
    const accT = acc => UI.ledgerT({title: UI.accTitle(acc), postings: k.ledger[acc].postings, open: 0, lastDate: s.period.to || '', jf}) + '<p class="note">Click a line to open its journal entry.</p>';
    const kid = (id, sign) => { const x = m[id]; return `<button class="rowb" type="button" data-line="${esc(id)}"><span>${sign ? `<b class="sg">${sign}</b> ` : ''}${esc(plain(x.label))}</span><span class="num">${F(x.amt)}</span></button>`; };
    const accRow = (acc, sign, amt) => `<button class="rowb" type="button" data-dacc="${esc(acc)}"><span>${sign ? `<b class="sg">${sign}</b> ` : ''}${esc(AU.accounts.label(acc))}</span><span class="num">${F(amt == null ? Math.abs(k.bal(acc)) : amt)}</span></button>`;
    if (n.t === 'line') {
      const x = m[n.id], id = n.id;
      body = `<p class="dl1">${esc(plain(x.label))} <b class="num">₹${F(x.amt)}</b> <span class="note">· ${NAME[x.stmt]}</span></p>`;
      if (id === 'trading:gp' || id === 'trading:gl' || id === 'pl:gp' || id === 'pl:gl') {
        body += `<p class="note">Gross profit = what the goods were sold for − what they cost (Trading A/c credit side − debit side).</p><div class="rows">${s.trading.cr.map(c => kid(`trading:${c.key}`, '+')).join('')}${s.trading.dr.map(c => kid(`trading:${c.key}`, '−')).join('')}</div><p class="note">= ${s.trading.gp >= 0 ? 'Gross profit' : 'Gross loss'} <b class="num">${F(Math.abs(s.trading.gp))}</b>${s.ratios.gpPct != null ? ` — ${s.ratios.gpPct}% of net sales` : ''}.</p>`;
      } else if (id === 'pl:np' || id === 'pl:nl') {
        body += `<p class="note">Net profit = gross profit + other incomes − running (indirect) expenses.</p><div class="rows">${s.pl.cr.map(c => kid(`pl:${c.key}`, '+')).join('')}${s.pl.dr.map(c => kid(`pl:${c.key}`, '−')).join('')}</div><p class="note">= ${s.pl.np >= 0 ? 'Net profit' : 'Net loss'} <b class="num">${F(Math.abs(s.pl.np))}</b>, transferred to the Capital A/c.</p>`;
      } else if (id === 'bs:capital') {
        body += `<p class="note">Closing capital = capital brought in + net profit − drawings.</p><div class="rows">${accRow('capital', '', -k.bal('capital'))}${kid(s.pl.np >= 0 ? 'pl:np' : 'pl:nl', s.pl.np >= 0 ? '+' : '−')}${k.ledger.drawings ? accRow('drawings', '−') : ''}</div>`;
      } else if (x.key === 'closingStock') {
        const st = k.stock, vt = st.txnId ? k.txns.findIndex(t => t.id === st.txnId) + 1 : 0;
        body += `<p class="note">Closing stock is the cost of goods still unsold. It is <b>not</b> in the trial balance: it comes from ${st.source === 'count' ? 'the stock count' : 'the cost records'}, so it appears twice — on the credit side of the Trading A/c and as a current asset in the Balance Sheet.</p>
          <p>${esc(st.text)}${vt ? ` (transaction ${vt}).` : '.'}</p>${st.txnId ? `<div class="rows"><button class="rowb" type="button" data-dtxn="${esc(st.txnId)}"><span>Open the stock count</span><span class="num">${F(x.amt)}</span></button></div>` : ''}${st.source === 'cost' ? `<div class="rows">${['purchases', 'purchasesReturn', 'sales', 'salesReturn', 'drawings'].filter(a => k.ledger[a]).map(a => accRow(a, '')).join('')}</div>` : ''}`;
      } else {
        const accs = x.src.filter(a => k.ledger[a]);
        if (x.inner && accs.length > 1) body += `<p class="note">Made of:</p><div class="rows">${accs.map((a, i) => accRow(a, i ? (x.key === 'creditors' || x.key === 'debtors' ? '+' : '−') : '')).join('')}</div>`;
        else if (accs.length === 1) body += `<p class="note">Comes from one ledger account:</p>${accT(accs[0])}`;
        else body += `<div class="rows">${accs.map(a => accRow(a, '')).join('')}</div>`;
      }
    } else if (n.t === 'acc') {
      body = accT(n.acc);
    } else if (n.t === 'entry') {
      const tr = AU.trace.txn(UI.biz(), n.txnId), t = tr.txn;
      body = `<p class="dl1">${esc(t.date)} · ${esc(tr.je ? tr.je.narration : 'Closing stock counted')}</p>${tr.je ? UI.journal([tr.je]) : `<p class="note">A stock count is not a journal entry: it values the goods on hand at cost (${F(tr.valuation.amount)}).</p>`}
        ${t.assumptions && t.assumptions.length ? `<p class="note">${esc(t.assumptions.join(' '))}</p>` : ''}
        <p class="note">Where this transaction ends up:</p><div class="rows">${!tr.je && m['trading:closingStock'] ? ['trading:closingStock', 'bs:closingStock'].map(id => `<button class="rowb" type="button" data-line="${id}"><span>${NAME[id.split(':')[0]]} — Closing Stock</span><span class="num">${F(m[id].amt)}</span></button>`).join('') : tr.statementLines.length ? tr.statementLines.map(sl => `<button class="rowb" type="button" data-line="${WHERE[sl.where]}:${esc(sl.key)}"><span>${esc(sl.where)} — ${esc(plain(sl.label))}</span><span class="num">${F(sl.amt)}</span></button>`).join('') : '<p class="note">Nothing yet — the statements need the closing stock.</p>'}</div>
        <p class="row"><a class="btn small" href="#/playground?replay=${esc(t.id)}">▶ Replay the original transaction</a></p>`;
    }
    return `<div class="crumbs">${crumbs}</div>${body}`;
  }

  /* ---------- the screen ---------- */
  function render(el, q) {
    const biz = UI.biz(), k = biz.books(), s = k.statements, m = lineMap(s);
    if (q && q.get('line') && m[q.get('line')]) { stack = [{t: 'line', id: q.get('line')}]; tab = m[q.get('line')].stmt; }
    else if (q && q.get('tab')) tab = q.get('tab');
    stack = stack.filter(n => (n.t === 'line' ? !!m[n.id] : n.t === 'acc' ? !!k.ledger[n.acc] : k.txns.some(t => t.id === n.txnId)));
    if (fwd && !k.txns.some(t => t.id === fwd)) fwd = '';
    const hl = new Set();
    if (fwd) AU.trace.txn(biz, fwd).statementLines.forEach(sl => hl.add(`${WHERE[sl.where]}:${sl.key}`));
    const locked = ['trading', 'pl', 'bs'].includes(tab) && !s.ready;
    let main = '';
    if (!k.txns.length) main = `<p class="note">${esc(biz.name)} has no transactions yet.</p><div class="row"><a class="btn primary" href="#/playground">▶ Do a transaction</a><button class="btn" type="button" id="stDemo">Load the demo</button></div>`;
    else if (tab === 'tb') main = `<p class="note">The statements start from the trial balance. It agrees, so every debit has its credit. Remember: closing stock is <b>not</b> in the trial balance — that is the next step.</p>${UI.tbTable(k)}`;
    else if (tab === 'stock') {
      const st = k.stock;
      main = `<p class="note">The goods still unsold at the end are the closing stock, valued at cost (or market value if lower). It is not in the ledger, so it is counted and added: credit side of the Trading A/c, and a current asset in the Balance Sheet.</p>
        <div class="msg ${st.value != null ? 'ok' : 'warn'}">${st.value != null ? `✓ Closing stock ${F(st.value)} — ${esc(st.text)}.` : esc(st.reason)}</div>
        <div class="form one"><label>Value of the goods counted, at cost (₹)<input id="stAmt" inputmode="decimal" placeholder="e.g. 22000"></label></div>
        <div class="row"><button class="btn primary" type="button" id="stCount">${st.source === 'count' ? 'Record a new count' : 'Record the count'}</button></div><div id="stMsg"></div>`;
    } else if (locked) main = `<div class="msg warn">${esc(s.reason)}</div><p class="row"><button class="btn" type="button" data-tab="stock">Go to step 2 — closing stock</button></p>`;
    else main = statementHTML(s, tab, hl, biz.name);
    const txOpts = k.txns.map((t, i) => { const j = k.journal.find(x => x.txnId === t.id); return `<option value="${esc(t.id)}" ${fwd === t.id ? 'selected' : ''}>${i + 1}. ${esc(j ? j.narration : 'Closing stock counted')}</option>`; }).join('');
    el.innerHTML = `
      <section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapters 18–19 · Financial statements</div><h1>Financial Statements Studio</h1></div>
        <div class="row"><button class="btn small" type="button" id="stBig">Load the bigger example</button></div></div>
        <p class="note">Five steps from ${esc(biz.name)}’s books to its final accounts. <b>Every figure is clickable</b>: follow it down to the ledger, the journal entry and the original transaction. <a href="../../${esc(P.notes.statements)}" target="_blank" rel="noopener">Final accounts notes ↗</a></p></section>
      <section class="panel"><label class="note morel fwd">Trace a transaction forward: <select id="stFwd"><option value="">choose a transaction…</option>${txOpts}</select></label>
        ${fwd ? (hl.size ? `<p class="note">It reaches: ${[...hl].map(id => `<button class="chip lnk2" type="button" data-line="${esc(id)}">${NAME[id.split(':')[0]]} — ${esc(plain(m[id].label))}</button>`).join(' ')} — highlighted in the statements.</p>` : `<p class="note">${s.ready ? 'A contra entry: it moves money between your own accounts, so only the cash and bank lines change.' : esc(s.reason)}</p>`) : ''}</section>
      <div class="studio">
        <section class="panel"><div class="seg tabsg" id="stTabs">${STEPS.map(([id, l]) => `<button type="button" data-tab="${id}" class="${tab === id ? 'on' : ''}${['trading', 'pl', 'bs'].includes(id) && !s.ready ? ' lock' : ''}">${l}</button>`).join('')}</div><div id="stMain">${main}</div></section>
        <section class="panel" id="stDrill"><h3>Where does this number come from?</h3>${drill(k, s, m)}</section>
      </div>`;
    wire(el, k);
  }
  function go(el, push) { if (push) stack.push(push); render(el); if (innerWidth < 1000) $('#stDrill').scrollIntoView({block: 'start'}); }
  function wire(el, k) {
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; UI.store.set('au:st:tab', tab); if (location.hash.includes('?')) history.replaceState(null, '', '#/statements'); render(el); });
    el.querySelectorAll('[data-line]').forEach(b => b.onclick = () => {
      const id = b.dataset.line, inDrill = !!b.closest('#stDrill'), inFwd = !!b.closest('.lnk2');
      if (!inDrill || inFwd) { stack = []; tab = id.split(':')[0]; UI.store.set('au:st:tab', tab); }
      if (location.hash.includes('?')) history.replaceState(null, '', '#/statements');
      go(el, {t: 'line', id});
    });
    el.querySelectorAll('[data-dacc]').forEach(b => b.onclick = () => go(el, {t: 'acc', acc: b.dataset.dacc}));
    el.querySelectorAll('[data-dtxn]').forEach(b => b.onclick = () => go(el, {t: 'entry', txnId: b.dataset.dtxn}));
    el.querySelectorAll('[data-crumb]').forEach(b => b.onclick = () => { stack = stack.slice(0, +b.dataset.crumb + 1); render(el); });
    const led = $('#stDrill table'); if (led) led.onclick = e => { const td = e.target.closest('[data-pt]'); if (td) go(el, {t: 'entry', txnId: td.dataset.pt}); };
    $('#stFwd').onchange = e => { fwd = e.target.value; render(el); };
    if ($('#stDemo')) $('#stDemo').onclick = UI.loadDemo;
    $('#stBig').onclick = () => { stack = []; fwd = ''; UI.loadDemoSet('studio', false); };
    if ($('#stCount')) $('#stCount').onclick = () => {
      let amt; try { amt = AU.money.rs($('#stAmt').value); } catch (e) { $('#stMsg').innerHTML = '<div class="msg err">Enter the value in rupees.</div>'; return; }
      const r = UI.record('closingStock', {amount: amt}, {date: UI.biz().nextDate()});
      if (!r.ok) { $('#stMsg').innerHTML = `<div class="msg err">${esc(r.error)}</div>`; return; }
      tab = 'trading'; UI.store.set('au:st:tab', tab); render(el);
    };
  }

  UI.route('statements', {title: 'Statements', icon: '▦', render});
  UI.onChange(() => { if (UI.params().path === 'statements') UI.render(true); });
})();
