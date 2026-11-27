/* Accounting Universe — app core: state, preferences, router, menu, shared renderers, inspector drawer.
   Screens never calculate accounting figures; they read them from the engine (AU.*). */
(() => {
  'use strict';
  const UI = window.UI = {};
  const $ = UI.$ = (s, el) => (el || document).querySelector(s);
  UI.$$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const esc = UI.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const F = UI.F = p => AU.money.format(p);
  UI.FR = p => AU.money.format(p, {sym: true});
  UI.dm = d => (d || '').slice(5).split('-').reverse().join('/');
  /** possessive: "ABC Traders’", "Asha’s" */
  UI.poss = n => (/s$/i.test(n) ? n + '’' : n + '’s');
  UI.balTxt = v => v === 0 ? 'nil' : `${v > 0 ? 'Dr' : 'Cr'} ${F(Math.abs(v))}`;
  const store = UI.store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  UI.PACK = AU.packs.class11;
  const KEY = 'au:biz:class11';

  /* ---------- state ---------- */
  /* Two businesses: the learner's own (ABC Traders) and a demo copy. Demos never touch the learner's own books.
     au:mode = 'own' | 'demo'; the demo is kept in au:biz:demo with its description in au:demo (spec, title, queue for step mode). */
  const DKEY = 'au:biz:demo';
  const loadBiz = k => { try { const j = store.get(k, null); return j ? AU.Business.fromJSON(j) : null; } catch (e) { return null; } };
  const own = loadBiz(KEY) || new AU.Business({name: 'ABC Traders', owner: 'You'});
  let demo = loadBiz(DKEY), mode = store.get('au:mode', 'own');
  if (mode === 'demo' && !demo) mode = 'own';
  let biz = mode === 'demo' ? demo : own;
  UI.biz = () => biz;
  UI.own = () => own;
  UI.mode = () => mode;
  UI.demoInfo = () => (mode === 'demo' ? store.get('au:demo', null) : null);
  UI.setDemoInfo = info => store.set('au:demo', info);
  UI.save = () => store.set(mode === 'demo' ? DKEY : KEY, biz.toJSON());
  /** switch to a demo business. info: {title, sub, spec, queue: [{date, action, params}] still to record (step mode)} */
  UI.enterDemo = (b, info) => { demo = b; biz = b; mode = 'demo'; store.set('au:mode', mode); store.set('au:demo', info || {title: b.name}); UI.changed({demo: true}); };
  UI.backToOwn = () => { biz = own; mode = 'own'; store.set('au:mode', mode); UI.changed({own: true}); };
  const listeners = [];
  UI.onChange = fn => listeners.push(fn);
  UI.changed = info => { UI.save(); renderStatus(); listeners.forEach(f => f(info || {})); };
  /** record through the engine; returns the engine result. */
  UI.record = (action, params, meta) => {
    const before = biz.books().kpis, r = biz.add(action, params, meta);
    if (r.ok) UI.changed({txnId: r.txn.id, before});
    return r;
  };
  /* Undo / redo. In a demo, an undone transaction goes back to the front of the demo's queue, so "Next" brings it back
     (as the same transaction, by redo) and the progress bar and "still to come" stay right. */
  const asQ = t => ({date: t.date, action: t.action, params: t.params, assumptions: t.assumptions});
  const sameQ = (t, x) => !!t && !!x && t.action === x.action && t.date === x.date && JSON.stringify(t.params) === JSON.stringify(x.params);
  UI.undo = () => {
    if (!biz.canUndo) return null;
    const before = biz.books().kpis, t = biz.active[biz.active.length - 1], info = UI.demoInfo();
    biz.undo();
    if (info) { info.queue = [asQ(t), ...(info.queue || [])]; store.set('au:demo', info); }
    UI.changed({before, undo: t.id});
    return t;
  };
  UI.redo = () => {
    if (!biz.canRedo) return null;
    const before = biz.books().kpis, t = biz.txns[biz.cursor], info = UI.demoInfo();
    biz.redo();
    if (info && info.queue && sameQ(t, info.queue[0])) { info.queue.shift(); store.set('au:demo', info); }
    UI.changed({before, txnId: t.id, redo: true});
    return t;
  };
  /** back to the start of the demo: every recorded transaction returns to the queue (Next or Redo brings each back) */
  UI.demoRestart = () => {
    const info = UI.demoInfo(); if (!info || !biz.canUndo) return;
    const before = biz.books().kpis, done = biz.active.map(asQ);
    biz.goTo(0); info.queue = [...done, ...(info.queue || [])]; store.set('au:demo', info);
    UI.changed({before, undo: true});
  };
  /* ---------- demos (always loaded into the demo copy) ---------- */
  const STARTERS = {
    abc: {title: 'ABC Traders — the brief’s month', sub: '13 transactions · cash and credit, returns of money, drawings', list: () => UI.PACK.ABC_DEMO, name: 'ABC Traders'},
    studio: {title: 'Thendral Sweets — a fuller month', sub: '18 transactions · returns, wages, carriage, a loan with interest, stock count', list: () => UI.PACK.STUDIO_DEMO, name: 'Thendral Sweets'},
    story: {title: 'The accounting-equation story', sub: '8 transactions · the brief’s equation example', list: () => UI.PACK.EQ_STORY.map(x => ({date: '2026-04-01', action: x.action, params: x.params})), name: 'Equation Story Traders'},
  };
  UI.STARTERS = STARTERS;
  /** load a starter (id) or a generated demo (spec); step = true starts empty and records one transaction per "Next" */
  UI.loadDemoSet = (what, step) => {
    let b, info;
    if (typeof what === 'string') {
      const S = STARTERS[what], list = S.list().map(t => ({date: t.date, action: t.action, params: t.params, assumptions: t.assumptions}));
      b = new AU.Business({name: S.name, owner: 'You'});
      if (!step) list.forEach(t => b.add(t.action, t.params, {date: t.date, assumptions: t.assumptions}));
      info = {kind: 'starter', id: what, title: S.title, sub: S.sub, queue: step ? list : [], total: list.length};
    } else {
      const d = AU.gen.make(what);
      b = step ? new AU.Business({name: d.theme.name, owner: 'You'}) : d.business;
      info = {kind: 'gen', spec: d.spec, title: d.title, sub: d.sub, concepts: d.concepts, queue: step ? d.txns : [], total: d.txns.length};
    }
    UI.enterDemo(b, info);
    return info;
  };
  UI.loadDemo = () => UI.loadDemoSet('abc');
  /** what "Next" will record: the next queued transaction, or (for generated demos) one more made up to fit */
  UI.demoPeek = () => {
    const info = UI.demoInfo(); if (!info) return null;
    if (info.queue && info.queue.length) return Object.assign({from: 'queue'}, info.queue[0]);
    if (info.kind === 'gen') { const x = AU.gen.extend(biz, info.spec); return x ? Object.assign({from: 'gen'}, x) : null; }
    return null;
  };
  UI.demoNext = () => {
    const info = UI.demoInfo(), nx = UI.demoPeek(); if (!nx) return null;
    // stepped back earlier: bring the same transaction back (same id, so replay links stay valid)
    if (nx.from === 'queue' && biz.canRedo && sameQ(biz.txns[biz.cursor], nx)) { const t = UI.redo(); return {ok: true, txn: t}; }
    // take it off the queue first: recording re-renders the screens, which read the queue
    if (nx.from === 'queue') { info.queue.shift(); store.set('au:demo', info); }
    const r = UI.record(nx.action, nx.params, {date: nx.date, assumptions: nx.assumptions});
    if (!r.ok && nx.from === 'queue') { info.queue.unshift(nx); store.set('au:demo', info); }
    return r;
  };
  /** a transaction in words: its own description, or the textbook sentence */
  UI.say = t => t.narration || AU.gen.say(t);
  /** a short message at the foot of the screen; with 'redo', it carries a Redo button. Stays 7 s. */
  let toastT = 0;
  UI.toast = (html, act) => {
    let d = $('#toast'); if (!d) { d = document.createElement('div'); d.id = 'toast'; d.className = 'toast'; d.setAttribute('role', 'status'); document.body.appendChild(d); }
    d.innerHTML = `<span>${html}</span>${act === 'redo' ? '<button type="button" class="btn small" data-redo>↷ Redo</button>' : ''}<button type="button" class="lnk" data-tclose aria-label="Close">✕</button>`;
    d.hidden = false; d.querySelector('[data-tclose]').onclick = () => { d.hidden = true; };
    clearTimeout(toastT); toastT = setTimeout(() => { d.hidden = true; }, 7000);
  };
  // the labs that can work on the running business re-draw when it changes (the other screens register their own)
  UI.onChange(() => { if (['adjust', 'brs', 'daybooks'].includes(UI.params().path)) render(true); });
  UI.resetBiz = () => { biz.reset(); UI.changed({reset: true}); };

  /* ---------- preferences: speed and motion ---------- */
  UI.prefs = {
    get speed() { return store.get('au:speed', 1); }, set speed(v) { store.set('au:speed', v); },
    get motion() { return store.get('au:motion', 'auto'); }, set motion(v) { store.set('au:motion', v); },
  };
  UI.reduced = () => UI.prefs.motion === 'reduced' || (UI.prefs.motion === 'auto' && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- router + menu ---------- */
  const routes = [];
  UI.route = (id, o) => routes.push(Object.assign({id}, o));
  UI.params = () => { const h = location.hash.slice(2), [path, q] = h.split('?'); return {path: path || 'dashboard', q: new URLSearchParams(q || '')}; };
  UI.go = (path, q) => { const s = q ? '?' + new URLSearchParams(q).toString() : ''; const h = '#/' + path + s; if (location.hash === h) render(); else location.hash = h; };
  const SOON = [['time', 'Time Machine', 7], ['whatif', 'What-If', 7], ['presets', 'Presets', 8], ['challenges', 'Challenges', 8]];
  function renderNav() {
    const cur = UI.params().path;
    $('#nav').innerHTML = routes.map(r => `<a href="#/${r.id}" class="${r.id === cur ? 'on' : ''}">${r.icon || ''} ${esc(r.title)}</a>`).join('')
      + SOON.map(([id, t, m]) => `<span class="soon" title="Arrives in Milestone ${m}">${esc(t)}<small>M${m}</small></span>`).join('');
  }
  function render(keep) {
    const {path, q} = UI.params(), r = routes.find(x => x.id === path) || routes[0];
    UI.closeInspector();
    renderNav();
    const el = $('#view'); el.innerHTML = ''; el.dataset.route = r.id;
    document.title = `${r.title} · Accounting Universe`;
    r.render(el, q);
    if (keep !== true) window.scrollTo({top: 0});
  }
  UI.render = render;
  addEventListener('hashchange', () => render(false));

  function renderStatus() {
    const k = biz.books(), s = k.statements;
    $('#bizName').textContent = biz.name;
    $('#status').innerHTML = [
      `<span class="chip ${k.equation.balanced ? 'ok' : 'bad'}" title="Assets = Liabilities + Owner's equity">${k.equation.balanced ? '✓' : '✗'} Equation</span>`,
      `<span class="chip ${k.tb.agrees ? 'ok' : 'bad'}" title="Trial balance totals">${k.tb.agrees ? '✓' : '✗'} Trial balance ${F(k.tb.totalDr)}</span>`,
      `<span class="chip ${s.ready ? 'ok' : 'wait'}" title="${esc(s.reason || 'Statements can be prepared')}">${s.ready ? '✓ Statements' : '⏳ Stock count needed'}</span>`,
      `<span class="chip hist"><button type="button" class="lnk" data-undo ${biz.canUndo ? '' : 'disabled'} title="Step back: undo the last transaction (every screen goes back with it)" aria-label="Undo the last transaction">↶</button>`
        + `<span title="${biz.canRedo ? `${biz.txns.length - biz.cursor} undone — step forward to bring ${biz.txns.length - biz.cursor > 1 ? 'them' : 'it'} back` : 'transactions recorded'}">${biz.canRedo ? `${k.txns.length} of ${biz.txns.length}` : k.txns.length} txn</span>`
        + `<button type="button" class="lnk" data-redo ${biz.canRedo ? '' : 'disabled'} title="Step forward: redo the transaction you undid" aria-label="Redo">↷</button></span>`,
    ].join('') + (mode === 'demo' ? `<span class="chip demo" title="${esc((UI.demoInfo() || {}).title || '')}">Demo · ${esc(biz.name)} <button type="button" class="lnk" data-own>↩ My business</button></span>` : '');
  }
  UI.renderStatus = renderStatus;

  /* ---------- shared renderers (used by every screen) ---------- */
  const JHEAD = '<thead><tr><th>Date</th><th>Particulars</th><th>L.F.</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>';
  UI.jtRows = (je, hl) => je.lines.filter(l => l.side === 'dr').map((l, i) => `<tr${hl ? ' class="hl"' : ''}><td>${i ? '' : UI.dm(je.date)}</td><td>${esc(AU.accounts.label(l.acc))} <span class="dr">Dr.</span></td><td></td><td class="r num">${F(l.amt)}</td><td></td></tr>`).join('')
    + je.lines.filter(l => l.side === 'cr').map(l => `<tr${hl ? ' class="hl"' : ''}><td></td><td class="to">To ${esc(AU.accounts.label(l.acc))}</td><td></td><td></td><td class="r num">${F(l.amt)}</td></tr>`).join('')
    + `<tr class="nar"><td></td><td colspan="4">(Being ${esc(je.narration.charAt(0).toLowerCase() + je.narration.slice(1))})</td></tr>`;
  UI.journal = (entries, hlTxn) => entries.length ? `<div class="tw"><table class="jt">${JHEAD}<tbody>${entries.map(j => UI.jtRows(j, j.txnId === hlTxn)).join('')}</tbody></table></div>` : '<p class="note">No entries yet.</p>';
  UI.accTitle = acc => { const l = AU.accounts.label(acc); return l.endsWith(' A/c') ? l.replace(/ A\/c$/, ' Account') : `${l}'s Account`; };
  /** T-account with balance c/d and b/d. o.hlTxn highlights that transaction's postings; o.last shows only the last n postings. */
  UI.tacc = (books, acc, o) => {
    const opt = o || {}, a = books.ledger[acc];
    if (!a) return '<p class="note">No postings yet.</p>';
    let P = a.postings; const cut = opt.last && P.length > opt.last ? P.length - opt.last : 0; P = P.slice(cut);
    const L = P.filter(p => p.side === 'dr').map(p => [p, false]), R = P.filter(p => p.side === 'cr').map(p => [p, false]);
    const cd = a.bal > 0 ? {side: 'cr', amt: a.bal} : a.bal < 0 ? {side: 'dr', amt: -a.bal} : null, tot = Math.max(a.dr, a.cr);
    const lastDate = books.txns.length ? books.txns[books.txns.length - 1].date : '';
    if (cd && !cut) (cd.side === 'dr' ? L : R).push([{particulars: (cd.side === 'dr' ? 'To' : 'By') + ' Balance c/d', amt: cd.amt, date: lastDate}, true]);
    const n = Math.max(L.length, R.length);
    const cell = (x, mid) => x ? `<td${mid ? ' class="mid"' : ''}>${esc(UI.dm(x[0].date))}</td><td>${esc(x[0].particulars)}</td><td class="r num">${F(x[0].amt)}</td>` : `<td${mid ? ' class="mid"' : ''}></td><td></td><td></td>`;
    let body = cut ? `<tr><td colspan="6" class="note">… ${cut} earlier posting${cut > 1 ? 's' : ''}</td></tr>` : '';
    for (let i = 0; i < n; i++) { const l = L[i], r = R[i], h = opt.hlTxn && ((l && !l[1] && l[0].txnId === opt.hlTxn) || (r && !r[1] && r[0].txnId === opt.hlTxn)); body += `<tr${h ? ' class="hl"' : ''}>${cell(l, false)}${cell(r, true)}</tr>`; }
    if (!cut) {
      body += `<tr class="tot"><td></td><td></td><td class="r num">${F(tot)}</td><td class="mid"></td><td></td><td class="r num">${F(tot)}</td></tr>`;
      if (cd) body += cd.side === 'cr' ? `<tr><td></td><td>To Balance b/d</td><td class="r num">${F(cd.amt)}</td><td class="mid"></td><td></td><td></td></tr>` : `<tr><td></td><td></td><td></td><td class="mid"></td><td>By Balance b/d</td><td class="r num">${F(cd.amt)}</td></tr>`;
    }
    return `<div class="tacc${opt.mini ? ' mini' : ''}"><div class="cap"><span>Dr.</span><span>${esc(UI.accTitle(acc))}</span><span>Cr.</span></div><div class="tw"><table><thead><tr><th>Date</th><th>Particulars</th><th class="r">₹</th><th class="mid">Date</th><th>Particulars</th><th class="r">₹</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
  };
  UI.tbTable = (books, hit) => {
    const h = hit || new Set();
    return books.tb.rows.length ? `<div class="tw"><table><thead><tr><th>Account</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead><tbody>${books.tb.rows.map(r => `<tr${h.has(r.acc) ? ' class="hl"' : ''}><td><button class="lnk" data-acc="${esc(r.acc)}">${esc(r.name)}</button></td><td class="r num">${r.dr ? F(r.dr) : ''}</td><td class="r num">${r.cr ? F(r.cr) : ''}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td class="r num">${F(books.tb.totalDr)}</td><td class="r num">${F(books.tb.totalCr)}</td></tr></tbody></table></div>` : '<p class="note">Nothing to list yet.</p>';
  };
  /** equation view: the stock view when goods on hand are known at cost, otherwise the books view */
  UI.eqOf = books => books.equationStock ? Object.assign({view: 'stock'}, books.equationStock) : Object.assign({view: 'books'}, books.equation);
  UI.eqBars = (e, scaleMax) => {
    const max = scaleMax || Math.max(e.totalAssets, e.totalLiabilities + Math.max(e.equity, 0), 1);
    const shades = ['var(--asset)', 'color-mix(in srgb,var(--asset) 78%,var(--paper))', 'color-mix(in srgb,var(--asset) 60%,var(--paper))', 'color-mix(in srgb,var(--asset) 45%,var(--paper))', 'color-mix(in srgb,var(--asset) 32%,var(--paper))'];
    const seg = (x, bg) => `<span data-k="${esc(x.acc || x.k)}" style="flex-grow:${x.amt};background:${bg}" title="${esc(x.name)} ${F(x.amt)}">${esc(x.name.replace(/ \((debtor|creditor|goods at cost)\)/, ''))}</span>`;
    const left = e.assets.filter(x => x.amt > 0).map((x, i) => seg(x, shades[i % shades.length])).join('');
    const right = e.liabilities.map(x => seg(x, 'var(--liab)')).join('') + (e.equity > 0 ? seg({k: 'equity', name: "Owner's equity", amt: e.equity}, 'var(--equity)') : '');
    const pad = a => a < max ? `<span class="pad" style="flex-grow:${max - a}"></span>` : '';
    return `<div class="bar" aria-label="Assets">${left || '<span class="pad" style="flex-grow:1">no assets yet</span>'}${pad(e.totalAssets)}</div><div class="bar" aria-label="Liabilities and owner's equity">${right || '<span class="pad" style="flex-grow:1">nothing yet</span>'}${pad(e.totalLiabilities + Math.max(e.equity, 0))}</div>`;
  };

  /* ---------- statements (compact; the studio arrives in Milestone 4) ---------- */
  UI.statement = (books, which) => {
    const s = books.statements;
    if (!s.ready) return `<div class="msg warn">${esc(s.reason)}</div><p class="row"><a class="btn" href="#/playground?do=closingStock">Count the closing stock</a></p>`;
    const side = (lines, head) => `<table class="st"><thead><tr><th>${head}</th><th class="r">₹</th></tr></thead><tbody>${lines.map(x => `<tr><td><button class="lnk" data-src="${esc(x.src.join(','))}" data-title="${esc(x.label.replace(/^(To|By) /, ''))}">${esc(x.label)}</button>${x.inner ? x.inner.map(([l, v]) => `<div class="inner">${esc(l)} <span class="num">${F(v)}</span></div>`).join('') : ''}</td><td class="r num">${F(x.amt)}</td></tr>`).join('')}</tbody></table>`;
    if (which === 'bs') return `<p class="eyebrow">Balance Sheet of ${esc(biz.name)} as at the latest date</p><div class="stg">${side(s.bs.liabilities, 'Liabilities')}${side(s.bs.assets, 'Assets')}</div><p class="note">Totals: ${F(s.bs.totalLiabilities)} = ${F(s.bs.totalAssets)} ${s.bs.balanced ? '✓' : '✗'}</p>`;
    const T = s.trading, PL = s.pl;
    const tDr = T.gp >= 0 ? [...T.dr, {label: 'To Gross Profit c/d', amt: T.gp, src: ['@trading']}] : T.dr, tCr = T.gp < 0 ? [...T.cr, {label: 'By Gross Loss c/d', amt: -T.gp, src: ['@trading']}] : T.cr;
    const pDr = PL.np >= 0 ? [...PL.dr, {label: 'To Net Profit (to Capital A/c)', amt: PL.np, src: ['@pl']}] : PL.dr, pCr = PL.np < 0 ? [...PL.cr, {label: 'By Net Loss (to Capital A/c)', amt: -PL.np, src: ['@pl']}] : PL.cr;
    return `<p class="eyebrow">Trading Account</p><div class="stg">${side(tDr, 'Dr.')}${side(tCr, 'Cr.')}</div><p class="eyebrow">Profit &amp; Loss Account</p><div class="stg">${side(pDr, 'Dr.')}${side(pCr, 'Cr.')}</div>`;
  };

  /* ---------- inspector drawer: account, list, statement, drill-down ---------- */
  UI.inspect = what => {
    const k = biz.books(), d = $('#drawer');
    let title = '', body = '';
    if (what.type === 'account') {
      const a = k.ledger[what.acc];
      title = UI.accTitle(what.acc);
      const txns = a ? [...new Set(a.postings.map(p => p.txnId))] : [];
      body = UI.tacc(k, what.acc, {hlTxn: what.hlTxn}) + (txns.length ? `<h4>Transactions behind this account</h4><div class="rows">${txns.map(id => txnRow(k, id)).join('')}</div>` : '');
    } else if (what.type === 'list') {
      const q = k.kpis, list = what.which === 'debtors' ? q.debtors : q.creditors;
      title = what.which === 'debtors' ? 'Debtors — customers who owe us' : 'Creditors — suppliers we owe';
      body = list.length ? `<div class="rows">${list.map(x => `<button class="rowb" data-acc="${esc(x.acc)}"><b>${esc(x.name)}</b><span class="num">${F(x.amt)}</span></button>`).join('')}</div><p class="note">Total ${F(list.reduce((s, x) => s + x.amt, 0))}. ${what.which === 'debtors' ? 'Sales on credit are revenue already — but the cash is still outside the business.' : 'Unpaid suppliers are obligations the business must meet from its cash.'}</p>` : `<p class="note">None at the moment.</p>`;
    } else if (what.type === 'statement') {
      title = what.which === 'bs' ? 'Balance Sheet' : 'Trading and Profit & Loss Account';
      body = UI.statement(k, what.which) + '<p class="note">Click any line to see the ledger postings and the transactions behind it.</p>';
    } else if (what.type === 'drill') {
      const dr = AU.trace.drill(k, what.src);
      title = `Where “${what.title}” comes from`;
      body = `<p class="note">Accounts: ${dr.accounts.map(a => `<button class="lnk" data-acc="${esc(a)}">${esc(AU.accounts.label(a))}</button>`).join(', ') || '—'}</p>`
        + (dr.postings.length ? `<div class="tw"><table><thead><tr><th>Date</th><th>Account</th><th>Particulars</th><th class="r">Dr</th><th class="r">Cr</th></tr></thead><tbody>${dr.postings.map(p => `<tr><td>${UI.dm(p.date)}</td><td>${esc(p.label)}</td><td>${esc(p.particulars)}</td><td class="r num">${p.side === 'dr' ? F(p.amt) : ''}</td><td class="r num">${p.side === 'cr' ? F(p.amt) : ''}</td></tr>`).join('')}</tbody></table></div>` : '')
        + `<h4>Original transactions</h4><div class="rows">${dr.txns.map(t => txnRow(k, t.id)).join('') || '<p class="note">—</p>'}</div>`;
    }
    d.innerHTML = `<div class="dh"><b>${esc(title)}</b><button class="btn small" type="button" data-close>✕ Close</button></div><div class="db">${body}</div>`;
    d.hidden = false; $('#scrim').hidden = false; d.scrollTop = 0;
  };
  function txnRow(k, id) {
    const t = k.txns.find(x => x.id === id), j = k.journal.find(x => x.txnId === id), i = k.txns.indexOf(t);
    const amt = j ? j.lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0) : t.params.amount;
    return `<button class="rowb" data-txn="${esc(id)}"><span><span class="i">${i + 1}</span> ${esc(j ? j.narration : 'Closing stock counted')}</span><span class="num">${F(amt)}</span></button>`;
  }
  UI.txnRow = txnRow;
  UI.closeInspector = () => { const d = $('#drawer'); if (d) { d.hidden = true; $('#scrim').hidden = true; } };
  // one click handler for every drill-down link in the app
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-close]'); if (c) return UI.closeInspector();
    if (e.target.closest('[data-own]')) return UI.backToOwn();
    if (e.target.closest('#status [data-undo]')) { const t = UI.undo(); if (t) UI.toast(`Stepped back: <b>${esc(UI.say(t))}</b> is undone. The books are as they were after transaction ${biz.cursor}.`, 'redo'); return; }
    if (e.target.closest('#status [data-redo], .toast [data-redo]')) { const t = UI.redo(); if (t) UI.toast(`Stepped forward: <b>${esc(UI.say(t))}</b> is back (transaction ${biz.cursor}).`, biz.canRedo ? 'redo' : ''); return; }
    const a = e.target.closest('[data-acc]'); if (a && !a.closest('.accs')) return UI.inspect({type: 'account', acc: a.dataset.acc});
    const s = e.target.closest('[data-src]'); if (s) return UI.inspect({type: 'drill', src: s.dataset.src.split(','), title: s.dataset.title || ''});
    const t = e.target.closest('[data-txn]'); if (t) { UI.closeInspector(); return UI.go('playground', {replay: t.dataset.txn}); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') UI.closeInspector(); });

  /* ---------- boot (after the screens have registered their routes) ---------- */
  UI.start = () => {
    $('#scrim').onclick = UI.closeInspector;
    $('#motionBtn').onclick = () => { UI.prefs.motion = UI.reduced() ? 'full' : 'reduced'; motionLabel(); };
    const motionLabel = () => { $('#motionBtn').textContent = UI.reduced() ? '◌ Motion off' : '◉ Motion on'; $('#motionBtn').setAttribute('aria-pressed', UI.reduced()); };
    motionLabel(); renderStatus(); render(false); watchUpdates();
  };
  /* ---------- a newer version on the server? A tab left open keeps running the scripts it loaded — moving between sections
     (#/…) never reloads them — so when the files change, say so and offer a reload. Checked on focus, at most once a minute. */
  function watchUpdates() {
    if (location.protocol === 'file:') return;
    const files = [location.href.split('#')[0], ...[...document.scripts].map(s => s.src).filter(Boolean), ...[...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).filter(h => h.startsWith(location.origin))];
    const stamp = () => Promise.all(files.map(u => fetch(u, {method: 'HEAD', cache: 'no-store'}).then(r => (r.ok ? r.headers.get('Last-Modified') || '' : '')).catch(() => ''))).then(a => (a.every(Boolean) ? a.join('|') : null));
    let base = null, last = 0;
    stamp().then(s => { base = s; });
    const check = () => {
      if (document.hidden || Date.now() - last < 60000) return; last = Date.now();
      if (!base) return void stamp().then(s => { base = s; });
      stamp().then(s => {
        if (!s || s === base || $('#updBar')) return;
        const d = document.createElement('div'); d.id = 'updBar'; d.className = 'upd';
        d.innerHTML = '<b>Accounting Universe has been updated.</b> <span>Reload to get the newest version — your work is saved.</span> <button class="btn small primary" type="button">↻ Reload</button>';
        d.querySelector('button').onclick = () => location.reload();
        document.body.appendChild(d);
      });
    };
    addEventListener('focus', check); document.addEventListener('visibilitychange', check); setInterval(check, 5 * 60000);
  }
})();
