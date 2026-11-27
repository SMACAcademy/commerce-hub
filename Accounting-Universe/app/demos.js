/* Accounting Universe — Demo library. Pick a topic (chapter order), a level and a demo number; the generator makes a
   reproducible business that leans on that topic and the topics before it. Load it all at once, or step through it in the
   Playground one transaction at a time (and keep going: the generator makes up more that fit). Starter demos too.
   Demos always load into a demo copy; the learner's own business is never touched. */
(() => {
  'use strict';
  const {esc, F, $} = UI, G = AU.gen;
  let spec = Object.assign({topic: 'journal', level: 'M', seed: 1, theme: ''}, UI.store.get('au:gen:spec', {}));
  const save = () => UI.store.set('au:gen:spec', spec);
  const rnd = () => 1 + Math.floor(Math.random() * 9999);

  function render(el) {
    const d = G.make(Object.assign({}, spec, {theme: spec.theme || null})), k = d.business.books(), s = k.statements, info = UI.demoInfo();
    const tot = j => j.lines.filter(l => l.side === 'dr').reduce((t, l) => t + l.amt, 0);
    el.innerHTML = `
      <section class="panel hero2"><div class="spread"><div><div class="eyebrow">Demo library · Class 11</div><h1>Demos without end</h1></div>
        <div class="row">${UI.mode() === 'demo' ? `<a class="btn" href="#/playground">▶ Open the current demo</a><button class="btn small" type="button" data-own>↩ Back to my business</button>` : ''}</div></div>
        <p class="note">Choose a topic and a level. Every demo number makes a different business — the same number always makes the same one. Demos open in a <b>demo copy</b>: ${esc(UI.own().name)} (your own business, ${UI.own().active.length} transactions) is never changed.${info ? ` Now open: <b>${esc(info.title)}</b> · ${esc(info.sub || '')}.` : ''}</p></section>

      <section class="panel"><h2>1 · Pick a topic</h2><div class="topics" id="dmTopics">${G.TOPICS.map(t => `<button type="button" class="topic${t.id === spec.topic ? ' on' : ''}" data-topic="${t.id}"><small>Ch ${esc(t.ch)}</small><b>${esc(t.title)}</b><span>${esc(t.blurb)}</span></button>`).join('')}
        <a class="topic" href="#/rectify"><small>Ch 17 · its own lab</small><b>Rectification of errors</b><span>Endless sets of errors to rectify — before the trial balance, with the Suspense A/c, and with the corrected net profit.</span></a>
        <div class="topic soon"><small>Coming next</small><b>More chapters</b><span>Subsidiary books, GST, depreciation, provisions, adjustments, BRS and incomplete records.</span></div></div></section>

      <section class="panel"><div class="spread"><h2>2 · Make a demo</h2><span class="chip">${esc(d.sub)}</span></div>
        <div class="dmctl">
          <div class="seg" id="dmLevel">${Object.entries(G.LEVELS).map(([id, L]) => `<button type="button" data-level="${id}" class="${spec.level === id ? 'on' : ''}">${L.label} <small>${L.n[0]}–${L.n[1]}</small></button>`).join('')}</div>
          <label class="note morel">Business <select id="dmTheme"><option value="">any (changes with the number)</option>${G.THEMES.map(t => `<option value="${t.id}" ${spec.theme === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
          <span class="row dmnum"><button class="btn small" type="button" id="dmPrev" aria-label="Previous demo">◀</button><label class="note">Demo #<input id="dmSeed" inputmode="numeric" value="${spec.seed}"></label><button class="btn small" type="button" id="dmNextNum" aria-label="Next demo">▶</button><button class="btn small" type="button" id="dmRand">🎲 Surprise me</button></span>
        </div>
        <div class="dmprev">
          <div><h3>${esc(d.title)}</h3><p class="note">${esc(d.theme.name)} deals in ${esc(d.theme.goods)}. ${d.txns.length} transactions from ${UI.dm(d.txns[0].date)} to ${UI.dm(d.txns[d.txns.length - 1].date)}.</p>
            <div class="cchips">${d.concepts.map(c => `<span class="tag">${esc(c)}</span>`).join('')}</div>
            <div class="kv"><span>Trial balance</span><b class="num">${F(k.tb.totalDr)} = ${F(k.tb.totalCr)} ✓</b>${s.ready ? `<span>Gross ${s.trading.gp >= 0 ? 'profit' : 'loss'}</span><b class="num">${F(Math.abs(s.trading.gp))}</b><span>Net ${s.pl.np >= 0 ? 'profit' : 'loss'}</span><b class="num">${F(Math.abs(s.pl.np))}</b><span>Balance Sheet</span><b class="num">${F(s.bs.totalAssets)}</b>` : `<span>Statements</span><b>${k.stock.value != null ? 'stock known from cost' : 'need a stock count (do it in the Studio)'}</b>`}</div>
            <div class="row dmgo"><button class="btn primary" type="button" id="dmStep">▶ Step through it in the Playground</button><button class="btn" type="button" id="dmAll">Load it all</button></div></div>
          <div class="scrollbox dmlist"><table><thead><tr><th>No.</th><th>Date</th><th>Transaction</th><th class="r">₹</th></tr></thead><tbody>${d.business.active.map((t, i) => { const j = k.journal.find(x => x.txnId === t.id); return `<tr><td>${i + 1}</td><td>${UI.dm(t.date)}</td><td>${esc(j ? j.narration : 'Closing stock counted')}</td><td class="r num">${F(j ? tot(j) : t.params.amount)}</td></tr>`; }).join('')}</tbody></table></div>
        </div></section>

      <section class="panel"><h2>Starter demos</h2><div class="grid4">${Object.entries(UI.STARTERS).map(([id, S]) => `<div class="starter"><b>${esc(S.title)}</b><span class="note">${esc(S.sub)}</span><div class="row"><button class="btn small primary" type="button" data-sstep="${id}">▶ Step through</button><button class="btn small" type="button" data-sall="${id}">Load it all</button></div></div>`).join('')}</div></section>`;
    wire(el);
  }
  function wire(el) {
    const re = () => { save(); render(el); };
    $('#dmTopics').onclick = e => { const b = e.target.closest('[data-topic]'); if (b) { spec.topic = b.dataset.topic; re(); } };
    $('#dmLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { spec.level = b.dataset.level; re(); } };
    $('#dmTheme').onchange = e => { spec.theme = e.target.value; re(); };
    $('#dmSeed').onchange = e => { const v = parseInt(e.target.value, 10); spec.seed = v > 0 ? Math.min(v, 999999) : 1; re(); };
    $('#dmPrev').onclick = () => { spec.seed = Math.max(1, spec.seed - 1); re(); };
    $('#dmNextNum').onclick = () => { spec.seed += 1; re(); };
    $('#dmRand').onclick = () => { spec.seed = rnd(); re(); };
    const load = step => { UI.loadDemoSet(Object.assign({}, spec, {theme: spec.theme || null}), step); UI.go(step ? 'playground' : 'dashboard'); };
    $('#dmStep').onclick = () => load(true);
    $('#dmAll').onclick = () => load(false);
    el.querySelectorAll('[data-sstep]').forEach(b => b.onclick = () => { UI.loadDemoSet(b.dataset.sstep, true); UI.go('playground'); });
    el.querySelectorAll('[data-sall]').forEach(b => b.onclick = () => { UI.loadDemoSet(b.dataset.sall, false); UI.go('dashboard'); });
  }
  /** "same topic, new demo" — used by the Playground stepper */
  UI.newDemoSameTopic = () => { const info = UI.demoInfo(); if (!info || info.kind !== 'gen') return; spec = Object.assign({}, info.spec, {seed: info.spec.seed + 1}); save(); UI.loadDemoSet(spec, true); };

  UI.route('demos', {title: 'Demos', icon: '❖', render});
  UI.onChange(() => { if (UI.params().path === 'demos') UI.render(true); });
})();
