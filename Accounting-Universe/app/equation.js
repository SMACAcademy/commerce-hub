/* Accounting Universe — Accounting Equation Simulator (brief §5).
   ASSETS = CAPITAL + LIABILITIES, shown as a balance scale and three columns of blocks. Every transaction animates
   before → after: assets move first (the scale tips), then capital and liabilities follow (it levels again).
   Works on its own practice business — the notes' 8-step story or endless generated stories for any of the ten businesses
   (AU.gen.story), stepped one at a time or played through, plus "try your own" — or on ABC Traders from the Playground. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, KEY = 'au:eq:biz';
  let practice = null;
  try { const j = UI.store.get(KEY, null); if (j) practice = AU.Business.fromJSON(j); } catch (e) { practice = null; }
  if (!practice) practice = new AU.Business({name: 'Practice business', owner: 'You'});
  const save = () => UI.store.set(KEY, practice.toJSON());
  let src = UI.store.get('au:eq:src', 'practice'), sel = null, tryI = 0, timers = [], flow = null, msg = '';
  const B = () => (src === 'abc' ? UI.biz() : practice);
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '') + F(Math.abs(v));
  const same = (a, b) => Object.keys(b).every(k => a[k] === b[k]);
  /** the recorded transactions that are the story's steps, in order (your own transactions in between are skipped) */
  const storyIds = (b, story) => { const ids = []; for (const t of b.active) { const s = story[ids.length]; if (s && t.action === s.action && same(t.params, s.params)) ids.push(t.id); } return ids; };

  /* ---------- the equation as three columns ---------- */
  const short = n => n.replace(' (goods at cost)', '').replace(/ \((debtor|creditor)\)/, ' ($1)');
  function model(e, view) {
    if (!e) return {A: [], L: [], E: 0, parts: [], view};
    const parts = view === 'stock'
      ? [['Capital introduced', e.capital], [e.profit >= 0 ? 'Profit so far' : 'Loss so far', e.profit], ['Less: Drawings', -e.drawings]]
      : [['Capital introduced', e.capital], ['Add: Revenue', e.revenue], ['Less: Expenses (incl. purchases)', -e.expenses], ['Less: Drawings', -e.drawings]];
    return {A: e.assets.map(x => ({k: x.acc, name: short(x.name), amt: x.amt})), L: e.liabilities.map(x => ({k: x.acc, name: short(x.name), amt: x.amt})),
      E: e.equity, parts: parts.filter(([l, v], i) => i === 0 || v), view, tA: e.totalAssets, tL: e.totalLiabilities};
  }
  const EMPTY = {A: [], L: [], E: 0, parts: [], tA: 0, tL: 0};
  const union = (b, a) => { const m = new Map(); b.forEach(x => m.set(x.k, {k: x.k, name: x.name, b: x.amt, a: 0})); a.forEach(x => { const o = m.get(x.k) || {k: x.k, name: x.name, b: 0}; o.a = x.amt; o.name = x.name; m.set(x.k, o); }); return [...m.values()]; };

  function columns(mb, ma, scale) {
    const SH = ['var(--asset)', 'color-mix(in srgb,var(--asset) 78%,var(--paper))', 'color-mix(in srgb,var(--asset) 62%,var(--paper))', 'color-mix(in srgb,var(--asset) 48%,var(--paper))', 'color-mix(in srgb,var(--asset) 36%,var(--paper))'];
    const LH = ['var(--liab)', 'color-mix(in srgb,var(--liab) 72%,var(--paper))', 'color-mix(in srgb,var(--liab) 52%,var(--paper))'];
    const pct = v => (Math.max(v, 0) / scale * 100).toFixed(2) + '%';
    const blocks = (items, shades, side) => items.map((x, i) => `<div class="blk${x.a !== x.b ? ' chg' : ''}" data-side="${side}" data-b="${pct(x.b)}" data-a="${pct(x.a)}" style="height:${pct(x.b)};background:${shades[i % shades.length]}" title="${esc(x.name)}: ${F(x.a)}"><span>${esc(x.name)}</span></div>`).join('');
    const list = items => items.map(x => `<li${x.a !== x.b ? ' class="chg"' : ''}><span>${esc(x.name)}</span><b class="num">${F(x.a)}</b>${x.a !== x.b ? `<i class="${x.a > x.b ? 'up' : 'down'}">${sgn(x.a - x.b)}</i>` : ''}</li>`).join('') || '<li class="note">none</li>';
    const A = union(mb.A, ma.A), L = union(mb.L, ma.L), E = {k: 'equity', name: "Owner's equity", b: mb.E, a: ma.E};
    const tot = (cls, b, a) => `<b class="num tot ${cls}" data-b="${b}" data-a="${a}">${F(b)}</b>`;
    const partsB = new Map(mb.parts.map(([l, v]) => [l.replace(/^Loss/, 'Profit'), v]));
    const parts = ma.parts.map(([l, v]) => { const pb = partsB.get(l.replace(/^Loss/, 'Profit')) || 0; return `<li${v !== pb ? ' class="chg"' : ''}><span>${esc(l)}</span><b class="num">${F(Math.abs(v))}</b>${v !== pb ? `<i class="${v > pb ? 'up' : 'down'}">${sgn(v - pb)}</i>` : ''}</li>`; }).join('');
    return `<div class="eqcols">
      <div class="eqc"><h5>Assets</h5>${tot('tA', mb.tA, ma.tA)}<div class="stack">${blocks(A, SH, 'A')}</div><ul class="eql">${list(A)}</ul></div>
      <div class="eqop">=</div>
      <div class="eqc"><h5>Capital <small>(owner's equity)</small></h5>${tot('tE', mb.E, ma.E)}<div class="stack">${blocks([E], ['var(--equity)'], 'E')}</div><ul class="eql">${parts || '<li class="note">none</li>'}</ul></div>
      <div class="eqop">+</div>
      <div class="eqc"><h5>Liabilities</h5>${tot('tL', mb.tL, ma.tL)}<div class="stack">${blocks(L, LH, 'L')}</div><ul class="eql">${list(L)}</ul></div>
    </div>`;
  }
  const scaleSVG = () => `<svg class="scale" viewBox="0 0 400 128" role="img" aria-label="Balance scale: assets against capital plus liabilities">
    <polygon points="200,36 184,120 216,120" fill="var(--line)"/><rect x="150" y="118" width="100" height="6" rx="3" fill="var(--line)"/>
    <g class="beam"><rect x="36" y="32" width="328" height="7" rx="3.5" fill="var(--ink)"/><circle cx="200" cy="35.5" r="6" fill="var(--ink)"/>
      <line x1="56" y1="36" x2="56" y2="62" stroke="var(--muted)"/><line x1="344" y1="36" x2="344" y2="62" stroke="var(--muted)"/>
      <rect x="6" y="62" width="100" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--asset)"/><text x="56" y="78" text-anchor="middle" font-size="11" fill="var(--asset)" font-weight="700">Assets</text><text class="sA" x="56" y="95" text-anchor="middle" font-size="12" fill="var(--ink)" font-family="var(--f-mono)"></text>
      <rect x="282" y="62" width="112" height="40" rx="8" fill="color-mix(in srgb,var(--equity) 14%,var(--paper))" stroke="var(--equity)"/><text x="338" y="78" text-anchor="middle" font-size="11" fill="var(--equity)" font-weight="700">Capital + Liabilities</text><text class="sR" x="338" y="95" text-anchor="middle" font-size="12" fill="var(--ink)" font-family="var(--f-mono)"></text></g>
  </svg>`;

  /* ---------- what happened, in words ---------- */
  function explain(mb, ma, tr) {
    const A = union(mb.A, ma.A), L = union(mb.L, ma.L), dA = ma.tA - mb.tA, dL = ma.tL - mb.tL, dE = ma.E - mb.E;
    const up = A.filter(x => x.a > x.b), down = A.filter(x => x.a < x.b), lc = L.filter(x => x.a !== x.b);
    const names = xs => xs.map(x => `${esc(x.name)} <span class="num">${sgn(x.a - x.b)}</span>`).join(', ');
    const types = tr ? tr.lines.map(l => ({a: AU.accounts.get(l.acc), l})) : [];
    const has = f => types.find(f);
    let why = '';
    if (dE) {
      const ex = has(x => x.a.type === 'expense' && x.a.pk !== 'goods' && x.l.side === 'dr'), inc = has(x => x.a.type === 'revenue' && x.a.pk !== 'goods' && x.l.side === 'cr');
      if (has(x => x.a.type === 'capital')) why = 'The owner brought money in, so the owner’s claim (capital) rises.';
      else if (has(x => x.a.type === 'drawings')) why = 'Drawings: the owner takes something out for personal use, so the owner’s claim falls. It is not an expense of the business.';
      else if (ex) why = `${esc(ex.a.name)} is an expense: it is used up, it lowers profit — and profit belongs to the owner.`;
      else if (inc) why = `${esc(inc.a.name)} is an income: it adds to profit, which belongs to the owner.`;
      else if (has(x => x.a.role === 'sales') && ma.view === 'stock') why = 'Goods went out at cost and came back as a sale: the difference is profit (or loss), and it belongs to the owner.';
      else if (ma.view === 'books' && has(x => x.a.pk === 'goods')) why = 'Books view: goods bought sit with the expenses until the stock is counted, so equity looks lower for now. It is not a real loss.';
      else why = 'Owner’s equity changed with the profit of the business.';
    }
    const mixOnly = !dA && !dL && !dE && (up.length || down.length);
    const rows = [
      ['Which asset increased?', up.length ? names(up) : 'None'],
      ['Which asset decreased?', down.length ? names(down) : 'None'],
      ['Did capital change?', dE ? `<b>Yes, <span class="num">${sgn(dE)}</span></b> — ${why}` : 'No — the owner’s claim is the same.'],
      ['Did liabilities change?', lc.length ? `<b>Yes:</b> ${names(lc)}` : 'No — nothing more (or less) is owed to outsiders.'],
      ['Why does it still balance?', `Assets <span class="num">${sgn(dA) || '0'}</span> = Capital <span class="num">${sgn(dE) || '0'}</span> + Liabilities <span class="num">${sgn(dL) || '0'}</span>. ` +
        (mixOnly ? 'Only the mix of assets changed: one went up and another went down by the same amount.' : !dA && !dL && !dE ? 'Nothing moved.' : 'Both sides moved by exactly the same amount — the dual aspect of every transaction.')],
    ];
    return `<dl class="why">${rows.map(([q, a]) => `<dt>${q}</dt><dd>${a}</dd>`).join('')}</dl>`;
  }

  /* ---------- animation: before → assets → capital and liabilities ---------- */
  const scaleOf = (mb, ma) => Math.max(mb.tA, mb.tL + Math.max(mb.E, 0), ma.tA, ma.tL + Math.max(ma.E, 0), 1);
  function play(box, mb, ma) {
    timers.forEach(clearTimeout); timers = [];
    const scale = scaleOf(mb, ma);
    const beam = box.querySelector('.beam'), sA = box.querySelector('.sA'), sR = box.querySelector('.sR');
    const tilt = d => { const deg = Math.max(-11, Math.min(11, -d / scale * 40)); beam.style.transform = `rotate(${deg}deg)`; };
    const set = (side, which) => box.querySelectorAll(`.blk[data-side="${side}"]`).forEach(b => { b.style.height = b.dataset[which]; });
    const tots = (sel2, which) => box.querySelectorAll(sel2).forEach(t => { t.textContent = F(+t.dataset[which]); });
    const bal = box.querySelector('.balok'), lists = box.querySelectorAll('.eql');
    const rightB = mb.tL + mb.E, rightA = ma.tL + ma.E;
    const final = () => { ['A', 'E', 'L'].forEach(s => set(s, 'a')); tots('.tot', 'a'); sA.textContent = F(ma.tA); sR.textContent = F(rightA); beam.style.transform = 'rotate(0deg)'; bal.classList.add('on'); lists.forEach(l => l.classList.add('on')); };
    if (UI.reduced()) return final();
    box.querySelectorAll('.blk').forEach(b => { b.style.transition = 'none'; b.style.height = b.dataset.b; });
    beam.style.transition = 'none'; beam.style.transform = 'rotate(0deg)'; sA.textContent = F(mb.tA); sR.textContent = F(rightB); tots('.tot', 'b');
    bal.classList.remove('on'); lists.forEach(l => l.classList.remove('on'));
    void box.offsetWidth;
    const sp = UI.prefs.speed || 1, T = ms => ms / sp;
    box.querySelectorAll('.blk').forEach(b => { b.style.transition = `height ${T(900)}ms cubic-bezier(.3,.7,.2,1)`; });
    beam.style.transition = `transform ${T(700)}ms cubic-bezier(.3,.7,.2,1)`;
    timers.push(setTimeout(() => { set('A', 'a'); tots('.tA', 'a'); sA.textContent = F(ma.tA); tilt(ma.tA - rightB); }, T(350)));
    timers.push(setTimeout(() => { set('E', 'a'); set('L', 'a'); tots('.tE,.tL', 'a'); sR.textContent = F(rightA); tilt(0); }, T(1500)));
    timers.push(setTimeout(() => { bal.classList.add('on'); lists.forEach(l => l.classList.add('on')); }, T(2300)));
  }

  /* ---------- stories: the notes' story, or endless generated ones for any business ---------- */
  const THEMES = AU.gen.THEMES, LVL = {E: 'Easy', M: 'Medium', H: 'Hard'};
  let spec = Object.assign({kind: 'classic', theme: 'sweets', level: 'E', seed: 1}, UI.store.get('au:eq:story', {}));
  let storyCache = null, auto = 0;
  const theme = () => (spec.kind === 'gen' ? THEMES.find(t => t.id === spec.theme) || THEMES[0] : null);
  function storyItems() {
    const k = JSON.stringify(spec);
    if (!storyCache || storyCache.k !== k) storyCache = {k, items: spec.kind === 'gen' ? AU.gen.story(spec).items : P.EQ_STORY};
    return storyCache.items;
  }
  function newStory(s) {
    spec = Object.assign({}, spec, s); UI.store.set('au:eq:story', spec);
    practice.reset(); practice.name = theme() ? theme().name : 'Practice business'; save(); sel = null; stopAuto();
  }
  /** the "Try your own" list, with the story's own supplier, customer and furniture dealer */
  function tryList() {
    const th = theme(), sub = x => (th ? x.replace('Modern Furniture Co.', th.vendor).replace('Ravi', th.suppliers[0]).replace('Kumar', th.customers[0]) : x);
    return P.EQ_TRY.map(t => ({label: sub(t.label), action: t.action, cost: t.cost, params: Object.fromEntries(Object.entries(t.params).map(([k, v]) => [k, typeof v === 'string' ? sub(v) : v]))}));
  }
  /** a sensible amount to start from (rupees), so "Record" works at once */
  function guess(t) {
    const k = practice.books(); let a;
    if (t.action === 'payCreditor' || t.action === 'receiveFromDebtor') { const owed = Math.abs(k.bal(AU.accounts.party(t.params.party))); a = owed ? owed / 100 : 1000; }
    else a = Number(AU.gen.suggest(t.action, t.params, k).amount) || 5000;
    return {a, cost: t.cost ? Math.max(100, Math.round(a / 1.3 / 100) * 100) : null};
  }
  function stopAuto() { clearTimeout(auto); auto = 0; }

  /* ---------- the screen ---------- */
  function render(el) {
    const b = B(), k = b.books(), act = b.active;
    if (!act.some(t => t.id === sel)) sel = act.length ? act[act.length - 1].id : null;
    const tr = sel ? AU.trace.txn(b, sel) : null;
    const pair = tr ? (tr.equationStock || tr.equation) : null, view = tr ? (tr.equationStock ? 'stock' : 'books') : 'stock';
    let mb = pair ? model(pair.before, view) : EMPTY, ma = pair ? model(pair.after, view) : EMPTY;
    const count = tr && !tr.je;   // a stock count: nothing is bought or paid; it reveals the goods on hand
    if (count && tr.after.equationStock) { mb = ma = model(tr.after.equationStock, 'stock'); }
    const story = src === 'practice' ? storyItems() : [], sids = src === 'practice' ? storyIds(practice, story) : [], next = sids.length;
    const tries = tryList(); tryI = Math.min(tryI, tries.length - 1); const t = tries[tryI], g = guess(t);
    const idx = tr ? tr.index + 1 : 0, pos = act.findIndex(x => x.id === sel), atEnd = pos === act.length - 1;
    const nextLabel = !atEnd ? `Next step (${pos + 2} of ${act.length})` : next < story.length ? `Next: ${story[next].text}` : '';
    const th = theme();
    el.innerHTML = `
      <section class="panel hero2"><div class="spread"><div><div class="eyebrow">Chapter 5 · Accounting equation</div><h1>Assets = Capital + Liabilities</h1></div>
        <div class="seg" role="group" aria-label="Which business"><button type="button" data-eqsrc="practice" class="${src === 'practice' ? 'on' : ''}">Story mode</button><button type="button" data-eqsrc="abc" class="${src === 'abc' ? 'on' : ''}">${esc(UI.biz().name)} (Playground)</button></div></div>
        <p class="note"><b>Assets</b> are what the business owns. <b>Liabilities</b> are what it owes to outsiders. <b>Capital</b> (owner’s equity) is what it owes the owner: the money brought in, plus profit (income − expenses), minus drawings. Every transaction changes at least two things, and the two sides always stay equal. <a href="../../${esc(P.notes.equation)}" target="_blank" rel="noopener">Read the Chapter 5 notes ↗</a></p></section>
      <div class="eqsim">
        <div class="eqmain">
          <section class="panel" id="eqViz"><div class="spread"><h2>${tr ? `Transaction ${idx}${act.length ? ` of ${act.length}` : ''}: ${esc(tr.je ? tr.je.narration : 'Closing stock counted')}` : 'No transactions yet'}</h2>
            <span class="row">${act.length > 1 ? `<button class="btn small" type="button" id="eqFirst" title="Go back to transaction 1 and step through again">⏮ From step 1</button><button class="btn small" type="button" id="eqPrev" ${pos <= 0 ? 'disabled' : ''}>◀ Back</button>` : ''}${tr ? `<button class="btn small" type="button" id="eqReplay" title="Play this transaction again">↺ Replay</button>` : ''}${nextLabel ? `<button class="btn small primary" type="button" id="eqNext">▶ ${esc(nextLabel)}</button>` : ''}</span></div>
            ${scaleSVG()}${columns(mb, ma, scaleOf(mb, ma))}
            <p class="balok ${ma.tA === ma.tL + ma.E ? 'ok' : 'bad'}">${ma.tA === ma.tL + ma.E ? '✓' : '✗'} <span class="num">${F(ma.tA)}</span> = <span class="num">${F(ma.E)}</span> + <span class="num">${F(ma.tL)}</span> — balanced</p>
            <p class="note">${view === 'stock' ? 'Goods on hand are shown as Stock, at cost. Profit so far = income − expenses − cost of the goods sold.' : 'Books view: the cost of the goods sold is not known, so purchases are shown with the expenses until the stock is counted.'}</p></section>
          <section class="panel"><h3>What happened</h3>${count ? `<p>A stock count is not a dealing with anyone outside: nothing is bought, sold or paid. It finds the value of the goods still on hand (<span class="num">${F(tr.valuation.amount)}</span> at cost), so the equation can now show Stock as an asset and the true profit in Capital.</p>` : tr ? explain(mb, ma, tr) : `<p class="note">Start the story: ${esc(story[0] ? story[0].text : 'record a transaction')}.</p>`}
            ${tr && tr.je ? `<details id="eqTreat"><summary>Inspect the exact accounting treatment</summary>${UI.journal([tr.je])}<div class="rows2">${tr.lines.map(l => `<p class="note"><b>${esc(l.label)}</b> — ${l.side === 'dr' ? 'debit' : 'credit'}: ${esc(l.effect.text)}. ${esc(l.rule.cls)}: ${esc(l.rule.rule)} (${esc(l.rule.why)}).</p>`).join('')}</div><div id="eqFlow"></div></details>` : ''}</section>
        </div>
        <div class="eqside">
          ${src === 'practice' ? `<section class="panel" id="eqStory"><div class="spread"><h3>The story${th ? ` — ${esc(th.name)}` : ''}</h3><span class="note">${next} of ${story.length} done</span></div>
            <div class="form eqpick"><label class="wide">Business<select id="eqBiz"><option value="classic" ${spec.kind === 'classic' ? 'selected' : ''}>The notes’ story (8 steps)</option>${THEMES.map(x => `<option value="${x.id}" ${spec.kind === 'gen' && spec.theme === x.id ? 'selected' : ''}>${esc(x.name)} — ${esc(x.goods)}</option>`).join('')}</select></label></div>
            ${spec.kind === 'gen' ? `<div class="row"><div class="seg sm" id="eqLevel">${Object.entries(LVL).map(([v, l]) => `<button type="button" data-v="${v}" class="${spec.level === v ? 'on' : ''}">${l}</button>`).join('')}</div><span class="note">story #${spec.seed}</span></div>` : ''}
            <div class="row"><button class="btn small" type="button" id="eqNewStory">🎲 New story</button><button class="btn small" type="button" id="eqAuto">${auto ? '⏸ Pause' : '▶ Play the story'}</button><button class="btn small" type="button" id="eqReset">⏮ Start again</button></div>
            <ol class="story">${story.map((s, i) => `<li class="${i < next ? 'done' : i === next ? 'cur' : ''}${i < next && sids[i] === sel ? ' sel' : ''}"${i < next ? ` data-h="${esc(sids[i])}" title="Show this step again"` : ''}>${i < next ? '✓ ' : ''}${esc(s.text)}</li>`).join('')}</ol>
            ${next >= story.length ? `<div class="msg ok">Story complete. Try your own transactions below, or start a <button class="lnk" type="button" id="eqMore">new story</button> — every one is different.</div>` : ''}</section>
          <section class="panel"><h3>Try your own</h3><div class="form">
            <label class="wide">Transaction<select id="eqTry">${tries.map((x, i) => `<option value="${i}" ${i === tryI ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label>
            <label>${t.cost ? 'Sale value (₹)' : 'Amount (₹)'}<input id="eqAmt" inputmode="decimal" value="${g.a}"></label>
            ${t.cost ? `<label>Cost of these goods (₹)<input id="eqCost" inputmode="decimal" value="${g.cost}"></label>` : ''}</div>
            <div class="row"><button class="btn primary" type="button" id="eqGo">Record</button><button class="btn small" type="button" id="eqUndo" ${act.length ? '' : 'disabled'}>↶ Undo</button></div>
            ${msg ? `<div class="msg err">${esc(msg)}</div>` : ''}</section>`
          : `<section class="panel"><h3>${esc(UI.biz().name)}</h3><p class="note">This is the business you run in the Playground. Record new transactions there; here you can replay any of them on the equation.</p><p><a class="btn" href="#/playground">▶ Open the Playground</a></p></section>`}
          <section class="panel"><h3>Transaction history</h3><div class="rows" id="eqHist">${act.length ? act.map((x, i) => { const j = k.journal.find(q => q.txnId === x.id); return `<button class="rowb${x.id === sel ? ' sel' : ''}" type="button" data-h="${esc(x.id)}"><span><span class="i">${i + 1}</span> ${esc(j ? j.narration : 'Closing stock counted')}</span><span class="num">${F(j ? j.lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0) : x.params.amount)}</span></button>`; }).join('') : '<p class="note">Nothing yet.</p>'}</div><p class="note">Pick any transaction to replay its effect.</p></section>
        </div>
      </div>`;
    msg = '';
    const go = id => { stopAuto(); sel = id; render(el); };
    el.querySelectorAll('[data-eqsrc]').forEach(bt => bt.onclick = () => { stopAuto(); src = bt.dataset.eqsrc; UI.store.set('au:eq:src', src); sel = null; render(el); });
    $('#eqHist').onclick = e => { const h = e.target.closest('[data-h]'); if (h) go(h.dataset.h); };
    if ($('#eqReplay')) $('#eqReplay').onclick = () => { stopAuto(); play($('#eqViz'), mb, ma); };
    if ($('#eqFirst')) $('#eqFirst').onclick = () => go(act[0].id);
    if ($('#eqPrev')) $('#eqPrev').onclick = () => go(act[pos - 1].id);
    if ($('#eqNext')) $('#eqNext').onclick = () => { stopAuto(); step(el); };
    if ($('#eqTry')) {
      const S = $('#eqStory');
      S.querySelector('ol.story').onclick = e => { const h = e.target.closest('[data-h]'); if (h) go(h.dataset.h); };
      $('#eqBiz').onchange = e => { const v = e.target.value; newStory(v === 'classic' ? {kind: 'classic'} : {kind: 'gen', theme: v, seed: 1}); render(el); };
      if ($('#eqLevel')) $('#eqLevel').onclick = e => { const x = e.target.closest('[data-v]'); if (x) { newStory({level: x.dataset.v}); render(el); } };
      const fresh = () => { newStory(spec.kind === 'gen' ? {seed: spec.seed + 1} : {kind: 'gen', seed: 1}); render(el); };
      $('#eqNewStory').onclick = fresh; if ($('#eqMore')) $('#eqMore').onclick = fresh;
      $('#eqAuto').onclick = () => { if (auto) { stopAuto(); render(el); } else { if (atEnd && next >= story.length && act.length) sel = act[0].id; autoStep(el); } };
      $('#eqReset').onclick = () => { newStory({}); render(el); };
      $('#eqTry').onchange = e => { tryI = +e.target.value; render(el); };
      $('#eqGo').onclick = () => {
        try {
          const p = Object.assign({}, t.params, {amount: AU.money.rs($('#eqAmt').value)});
          if (t.cost) p.cost = AU.money.rs($('#eqCost').value);
          stopAuto(); record(el, t.action, p);
        } catch (e) { msg = 'Enter the amount' + (t.cost ? ' and the cost' : '') + ' in rupees.'; render(el); }
      };
      $('#eqUndo').onclick = () => { stopAuto(); practice.undo(); save(); sel = null; render(el); };
    }
    const det = $('#eqTreat');
    if (det) det.ontoggle = () => { if (det.open && !flow) { flow = new UI.Flow($('#eqFlow')); flow.load(tr); } else if (!det.open && flow) { flow.pause(); } };
    flow = null;
    if (tr) play($('#eqViz'), mb, ma); else play($('#eqViz'), EMPTY, EMPTY);
  }
  /** forward one step: through the transactions already recorded, then on with the story */
  function step(el) {
    const act = B().active, pos = act.findIndex(x => x.id === sel);
    if (pos >= 0 && pos < act.length - 1) { sel = act[pos + 1].id; render(el); return true; }
    if (src !== 'practice') return false;
    const story = storyItems(), next = storyIds(practice, story).length;
    if (next >= story.length) return false;
    const s = story[next]; record(el, s.action, s.params, s.date); return true;
  }
  function autoStep(el) {
    if (UI.params().path !== 'equation') return stopAuto();
    auto = -1;   // "playing" while this step renders
    const moved = step(el);
    if (!moved) { stopAuto(); render(el); return; }
    const sp = UI.prefs.speed || 1, b = $('#eqAuto'); if (b) b.textContent = '⏸ Pause';
    auto = setTimeout(() => autoStep(el), (UI.reduced() ? 1600 : 3400) / sp);
  }
  function record(el, action, params, date) {
    let r = date ? practice.add(action, params, {date}) : practice.add(action, params);
    if (!r.ok && date) r = practice.add(action, params);   // a date earlier than one of your own transactions: use the next date
    if (!r.ok) { msg = r.error; stopAuto(); render(el); return; }
    save(); sel = r.txn.id; render(el);
    if (innerWidth < 1000 && !auto) $('#eqViz').scrollIntoView({behavior: UI.reduced() ? 'auto' : 'smooth', block: 'start'});
  }

  UI.route('equation', {title: 'Equation', icon: '⚖', render});
  UI.onChange(() => { if (UI.params().path === 'equation' && src === 'abc') UI.render(true); });
  UI.eqPractice = () => practice;   // for tests
})();
