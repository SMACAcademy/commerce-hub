/* Commerce Study Hub — the animated home page above the library (styles: site/home.css).
   1. Hero with a live accounting machine: press a transaction, a ₹ coin flies into the books, the journal entry writes itself
      and Assets = Liabilities + Capital rebalances. It plays by itself until someone touches it.
   2. A ribbon of key formulas from the material.   3. The commerce journey (scroll-driven).   4. Subject worlds with small
   live diagrams.   5. How to use it.   Counts come from site/catalog.json (event 'hub:catalog' from app.js).
   No libraries; respects prefers-reduced-motion; no figures are invented — every machine entry balances by construction. */
(() => {
  'use strict';
  const root = document.getElementById('home'); if (!root) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const R = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const FORMULAS = [['Accounts', 'Assets = Liabilities + Capital'], ['Accounts', 'Gross profit = Net sales − Cost of goods sold'],
    ['Depreciation', 'SLM = (Cost − Scrap) ÷ Life'], ['Depreciation', 'WDV: Dep. = Book value × Rate'], ['Provisions', 'New PDD on (Debtors − Further bad debts)'],
    ['BRS', 'Start from one book · add or less each difference'], ['GST', 'Within a State: CGST + SGST · across States: IGST'],
    ['Interest', 'A = P(1 + r)ⁿ'], ['Annuity', 'EMI = P·i(1 + i)ⁿ ÷ ((1 + i)ⁿ − 1)'], ['Logs', 'log(mn) = log m + log n'],
    ['Counting', 'ⁿCᵣ = n! ÷ (r!(n − r)!)'], ['Statistics', 'r = Cov(x, y) ÷ (σx · σy)'], ['Economics', 'Ed = % change in Qd ÷ % change in P'],
    ['Law', 'Contract = Agreement + Enforceability']];
  const chip = ([t, f]) => `<span><em>${t}</em>${f}</span>`;

  /* ---------- page skeleton ---------- */
  root.innerHTML = `
  <section class="hh-hero paper"><div class="in grid">
    <div class="copy reveal">
      <div class="eyebrow2">Commerce · Class 11 → Class 12 → CA · CMA</div>
      <h2>Learn commerce the way <span class="flow">money moves</span>.</h2>
      <p class="lead">Every transaction has two sides — and so does every chapter here: notes to read, cheat sheets to revise, labs to practise, and a whole business to run. Free, on any phone, no sign-in.</p>
      <div class="cta"><button class="btn2 main" type="button" data-go="library">📚 Start studying</button><a class="btn2" href="Accounting-Universe/app/index.html">🌐 Run a business</a></div>
      <div class="stats" id="hStats">
        <div><b data-n="chapters">0</b><span>chapters</span></div><div><b data-n="topics">0</b><span>topics to read</span></div>
        <div><b data-n="pdf">0</b><span>PDFs</span></div><div><b data-n="labs">0</b><span>interactive labs</span></div></div>
    </div>
    <div class="machine reveal" id="mach" aria-label="The accounting machine: press a transaction and watch both sides of the accounting equation move">
      <div class="mh"><div><b>The accounting machine</b><br><small>Press a transaction — watch both sides move.</small></div><span class="live" id="mLive"><i></i>Live</span></div>
      <div class="events" id="mEv"></div>
      <div class="scale"><div class="stack" id="mA"></div><div class="eqsign">=</div><div class="stack" id="mR"></div></div>
      <div class="legs"><span>Assets</span><span></span><span>Liabilities + Capital</span></div>
      <div class="eqline" id="mEq"></div>
      <div class="jcard" id="mJ" aria-live="polite"></div>
      <div class="mfoot"><span>Accountancy Ch 5 — the accounting equation</span><button type="button" id="mReset">↺ Start again</button></div>
    </div>
  </div></section>
  <div class="ribbon" aria-label="Key formulas"><div class="track">${FORMULAS.map(chip).join('')}<span class="dup" aria-hidden="true">${FORMULAS.map(chip).join('')}</span></div></div>
  <section class="journey"><div class="in">
    <div class="eyebrow2 reveal">One road, every stage</div><h3 class="reveal">Your commerce journey</h3>
    <p class="sub reveal">Scroll down the road. Each stop shows what is ready to study today and what is being built next.</p>
    <div class="road" id="road"><div class="spine"><div class="fill" id="rFill"></div></div><div class="rider" id="rRider" aria-hidden="true">₹</div><div id="stops"></div></div>
  </div></section>
  <section class="worlds paper"><div class="in">
    <div class="eyebrow2 reveal">Pick a subject</div><h3 class="reveal">Three worlds, one way of learning</h3>
    <p class="sub reveal">Every subject comes with notes, a cheat sheet, a one-glance sheet and hands-on practice. Tap a world to open it.</p>
    <div class="wgrid" id="worlds"></div>
  </div></section>
  <section class="how"><div class="in">
    <div class="eyebrow2 reveal">How to use it</div><h3 class="reveal">Read → Revise → Practise → Test</h3>
    <p class="sub reveal">The same four steps work for every chapter, from Class 11 to CA.</p>
    <div class="steps">
      <div class="step reveal"><span class="ic">📖</span><b>Read</b><span>Notes for every chapter — on the phone, or as a PDF to print.</span></div>
      <div class="step reveal"><span class="ic">🗂️</span><b>Revise</b><span>Cheat sheets and one-glance sheets for the night before.</span></div>
      <div class="step reveal"><span class="ic">🧪</span><b>Practise</b><span>Labs with step-by-step solutions and endless new problems.</span></div>
      <div class="step reveal"><span class="ic">🎯</span><b>Test</b><span>Quizzes and Exam Practice that name the exact mistake you made.</span></div>
    </div>
    <div class="libhead reveal"><div class="eyebrow2" style="margin-top:34px">The library</div><h3>Everything, chapter by chapter</h3><p class="sub" style="margin:0">Search, or choose a subject below.</p></div>
  </div></section>`;

  const toLibrary = id => {
    if (id) { const c = $(`#chips [data-f="${id}"]`); if (c) c.click(); }
    const lib = document.getElementById('library'); if (lib) lib.scrollIntoView({behavior: RM ? 'auto' : 'smooth', block: 'start'});
  };
  root.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g) return toLibrary(null);
    const f = e.target.closest('[data-sec]'); if (f) return toLibrary(f.dataset.sec);
  });

  /* ---------- reveal on scroll ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), {threshold: .12}) : null;
  const watch = () => $$('.reveal:not(.in)', root).forEach(el => io ? io.observe(el) : el.classList.add('in'));
  watch();

  /* ---------- 1. the accounting machine ---------- */
  // state in rupees; Assets: cash, stock (goods at cost), furn  =  Liabilities: cred, loan  +  Capital: capi (capital + profit)
  const SEG = {cash: 'Cash', stock: 'Goods', furn: 'Furniture', cred: 'Creditors', loan: 'Bank loan', capi: 'Capital'};
  const ZERO = {cash: 0, stock: 0, furn: 0, cred: 0, loan: 0, capi: 0};
  let S = Object.assign({}, ZERO);
  // each event: make(state) → {d: changes, dr, cr, amt, why, note} or null when it cannot happen now (no negative balances)
  const EV = [
    {id: 'cap', l: '💼 Owner brings capital', make: () => { const a = pick([40000, 50000, 60000]); return {d: {cash: a, capi: a}, dr: 'Cash A/c', cr: 'Capital A/c', amt: a, why: 'The business gets cash, and now owes the owner the same amount.'}; }},
    {id: 'loan', l: '🏦 Take a bank loan', make: s => { if (s.loan >= 60000) return null; const a = pick([20000, 30000]); return {d: {cash: a, loan: a}, dr: 'Cash A/c', cr: 'Bank Loan A/c', amt: a, why: 'More cash on one side, an equal debt to the bank on the other.'}; }},
    {id: 'buyc', l: '📦 Buy goods on credit', make: s => { if (s.cred >= 60000) return null; const a = pick([15000, 20000, 25000]); return {d: {stock: a, cred: a}, dr: 'Purchases A/c', cr: 'Ravi Traders A/c', amt: a, why: 'Goods come in, and we owe the supplier — both sides grow.'}; }},
    {id: 'buy', l: '🛒 Buy goods for cash', make: s => { const ok = [10000, 15000].filter(a => s.cash >= a); if (!ok.length) return null; const a = pick(ok); return {d: {stock: a, cash: -a}, dr: 'Purchases A/c', cr: 'Cash A/c', amt: a, why: 'Cash turns into goods. One asset up, one down — the totals do not change.'}; }},
    {id: 'sell', l: '💰 Sell goods for cash', make: s => { const ok = [8000, 10000, 12000].filter(c => s.stock >= c); if (!ok.length) return null; const c = pick(ok), sale = c * 3 / 2;
      return {d: {cash: sale, stock: -c, capi: sale - c}, dr: 'Cash A/c', cr: 'Sales A/c', amt: sale, why: `Goods costing ${R(c)} leave for ${R(sale)} cash. The ${R(sale - c)} profit belongs to the owner, so Capital rises.`}; }},
    {id: 'rent', l: '🏠 Pay rent', make: s => { const ok = [4000, 5000].filter(a => s.cash >= a); if (!ok.length) return null; const a = pick(ok); return {d: {cash: -a, capi: -a}, dr: 'Rent A/c', cr: 'Cash A/c', amt: a, why: 'An expense: cash goes out and the owner’s capital falls by the same amount.'}; }},
    {id: 'payc', l: '📤 Pay the supplier', make: s => { const a = Math.min(s.cred, pick([10000, 15000])); if (a <= 0 || s.cash < a) return null; return {d: {cash: -a, cred: -a}, dr: 'Ravi Traders A/c', cr: 'Cash A/c', amt: a, why: 'Both sides shrink together: less cash, less owed.'}; }},
    {id: 'furn', l: '🪑 Buy furniture', make: s => { const ok = [12000, 18000].filter(a => s.cash >= a); if (!ok.length) return null; const a = pick(ok); return {d: {furn: a, cash: -a}, dr: 'Furniture A/c', cr: 'Cash A/c', amt: a, why: 'Cash becomes furniture — a fixed asset the business keeps.'}; }},
  ];
  const mEv = $('#mEv'), mA = $('#mA'), mR = $('#mR'), mEq = $('#mEq'), mJ = $('#mJ'), live = $('#mLive');
  mEv.innerHTML = EV.map(e => `<button class="ev" type="button" data-ev="${e.id}">${e.l}</button>`).join('');
  mA.innerHTML = ['cash', 'stock', 'furn'].map(k => `<div class="seg ${k}" data-k="${k}"></div>`).join('');
  mR.innerHTML = ['capi', 'loan', 'cred'].map(k => `<div class="seg ${k === 'capi' ? 'capi' : k}" data-k="${k}"></div>`).join('');
  const can = e => !!e.make(S);
  function draw(changed) {
    const A = S.cash + S.stock + S.furn, L = S.cred + S.loan, C = S.capi, max = Math.max(A, 100000);
    $$('.seg', $('#mach')).forEach(el => {
      const k = el.dataset.k, v = S[k], h = v / max * 100;
      el.style.height = h + '%';
      el.innerHTML = h > 13 ? `<span>${SEG[k]}</span><b>${R(v)}</b>` : h > 7 ? `<b>${R(v)}</b>` : '';
      el.title = `${SEG[k]} ${R(v)}`;
      if (changed && changed[k]) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 600); }
    });
    mEq.innerHTML = A ? `${R(A)} = ${R(L)} + ${R(C)} <span class="ok">✓ balanced</span>` : 'Nothing recorded yet — both sides are ₹0.';
    $$('.ev', mEv).forEach(b => { b.disabled = !can(EV.find(e => e.id === b.dataset.ev)); });
  }
  let typer = 0;
  function journal(e, x) {
    clearInterval(typer);
    const ch = Object.entries(x.d).map(([k, v]) => `<span class="${v > 0 ? 'p' : 'n'}">${SEG[k]} ${v > 0 ? '+' : '−'}${R(Math.abs(v)).slice(1)}</span>`).join(' · ');
    const lines = [[`${x.dr} Dr.`, R(x.amt), ''], [`To ${x.cr}`, '', R(x.amt)]];
    mJ.innerHTML = `<div class="t">${e.l.replace(/^\S+\s/, '')} — journal entry</div>${lines.map((l, i) => `<div class="jl${i ? ' to' : ''}"><span data-t="${l[0]}"></span><b data-t="${l[1] || l[2]}"></b></div>`).join('')}<div class="chg">${ch}<br>${x.why}</div>`;
    const spans = $$('[data-t]', mJ);
    if (RM) { spans.forEach(s => { s.textContent = s.dataset.t; }); return; }
    let i = 0, c = 0;
    typer = setInterval(() => {
      if (i >= spans.length) { clearInterval(typer); spans.forEach(s => s.classList.remove('typing')); return; }
      const s = spans[i], t = s.dataset.t; s.classList.add('typing'); s.textContent = t.slice(0, ++c);
      if (c >= t.length) { s.classList.remove('typing'); i++; c = 0; }
    }, 22);
  }
  function coin(from, toEl, sign) {
    if (RM || !from || !toEl) return;
    const a = from.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const c = document.createElement('div'); c.className = 'coin'; c.textContent = sign < 0 ? '−' : '₹'; document.body.appendChild(c);
    const x0 = a.left + a.width / 2 - 15, y0 = a.top + a.height / 2 - 15, x1 = b.left + b.width / 2 - 15, y1 = b.top + Math.min(b.height / 2, 30) - 15;
    const [p, q] = sign < 0 ? [[x1, y1], [x0, y0]] : [[x0, y0], [x1, y1]];
    const mid = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 60];
    const anim = c.animate([{transform: `translate(${p[0]}px,${p[1]}px) scale(.6)`, opacity: 0}, {transform: `translate(${mid[0]}px,${mid[1]}px) scale(1.1)`, opacity: 1, offset: .5},
      {transform: `translate(${q[0]}px,${q[1]}px) scale(.8)`, opacity: .2}], {duration: 750, easing: 'cubic-bezier(.3,.7,.3,1)'});
    anim.onfinish = () => c.remove(); setTimeout(() => c.remove(), 1200);
  }
  function fire(id, btn) {
    const e = EV.find(x => x.id === id), x = e && e.make(S); if (!x) return;
    for (const [k, v] of Object.entries(x.d)) S[k] += v;
    $$('.ev', mEv).forEach(b => b.classList.toggle('on', b.dataset.ev === id));
    Object.entries(x.d).forEach(([k, v], i) => setTimeout(() => coin(btn || $(`[data-ev="${id}"]`, mEv), $(`.seg[data-k="${k}"]`, $('#mach')), v), i * 120));
    setTimeout(() => draw(x.d), RM ? 0 : 420);
    journal(e, x);
  }
  // autoplay while the machine is on screen and nobody is using it
  let visible = false, userUntil = 0, step = 0;
  const SCRIPT = ['cap', 'buyc', 'sell', 'rent', 'loan', 'furn', 'payc', 'sell', 'buy'];
  function tick() {
    if (!visible || document.hidden || Date.now() < userUntil) { live.classList.toggle('off', Date.now() < userUntil); live.lastChild.textContent = Date.now() < userUntil ? 'Your turn' : 'Live'; return; }
    live.classList.remove('off'); live.lastChild.textContent = 'Live';
    if (S.cash + S.stock + S.furn > 260000) { S = Object.assign({}, ZERO); step = 0; draw(); }
    let id = SCRIPT[step % SCRIPT.length]; step++;
    if (!can(EV.find(e => e.id === id))) id = (EV.filter(can)[0] || EV[0]).id;
    fire(id);
  }
  mEv.addEventListener('click', e => { const b = e.target.closest('[data-ev]'); if (!b || b.disabled) return; userUntil = Date.now() + 20000; fire(b.dataset.ev, b); tick(); });
  $('#mReset').onclick = () => { S = Object.assign({}, ZERO); userUntil = Date.now() + 20000; clearInterval(typer); mJ.innerHTML = '<div class="t">A fresh business</div>Press <b>Owner brings capital</b> to start, then try any transaction.'; $$('.ev', mEv).forEach(b => b.classList.remove('on')); draw(); tick(); };
  mJ.innerHTML = '<div class="t">Every transaction has two sides.</div>Press any transaction above — or just watch: the machine runs by itself.';
  draw();
  if (io) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, {threshold: .35}).observe($('#mach')); else visible = true;
  if (!RM) setInterval(tick, 3600); else { fire('cap'); }
  setTimeout(() => { if (visible && !S.cash) tick(); }, 900);

  /* ---------- 2. counts (from the catalog) ---------- */
  function counts(c) {
    const secs = c.sections || [], n = {
      chapters: secs.reduce((t, s) => t + (s.chapters || []).length, 0),
      topics: secs.reduce((t, s) => t + [...(s.chapters || []), ...(s.extras || [])].reduce((u, ch) => u + (ch.topics || []).length, 0), 0),
      pdf: (c.counts || {}).pdf || 0, labs: (c.counts || {}).labs || 0};
    const run = () => $$('[data-n]', root).forEach(b => {
      const to = n[b.dataset.n] || 0;
      if (RM) { b.textContent = to.toLocaleString('en-IN'); return; }
      const t0 = performance.now(), dur = 1400;
      const f = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
    if (io) { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { run(); o.disconnect(); } }, {threshold: .4}); o.observe($('#hStats')); } else run();
    stops(c);
  }
  document.addEventListener('hub:catalog', e => counts(e.detail));

  /* ---------- 3. the commerce journey ---------- */
  function stops(c) {
    const sec = id => (c.sections || []).find(s => s.id === id) || {}, acc = sec('acc'), maths = sec('maths'), ca = sec('ca');
    const n = s => (s.chapters || []).length;
    const S4 = [
      {tag: ['ready', 'Ready now'], k: 'Class 11 · CBSE', h: 'Accountancy & Applied Maths',
        p: `${n(acc)} Accountancy and ${n(maths)} Applied Maths chapters — each with notes, a cheat sheet and a one-glance sheet — plus interactive labs and the Accounting Universe.`,
        li: ['Accountancy (055): from the journal to final accounts — BRS, depreciation, GST, rectification', 'Applied Maths (241): logs, interest and annuities, probability, statistics, calculus', 'Accounting Universe: run a business; Exam Practice names your mistakes'],
        go: [['acc', 'Open Accountancy'], ['maths', 'Open Applied Maths']]},
      {tag: ['next', 'Coming next'], k: 'Class 12 · CBSE', h: 'Partnerships, companies and analysis',
        p: 'Being written next, in the same style: Accountancy (partnership firms, company accounts, analysis of financial statements, cash flow statement) and Applied Maths for Class 12.'},
      {tag: ['ready', 'Ready now'], k: 'CA Foundation · ICAI', h: 'Four papers, revised fast',
        p: `Cheat sheets for all four papers: ${(ca.guides || []).map(g => g.title).join(', ') || 'Accounting, Business Laws, Quantitative Aptitude, Business Economics'}.`, go: [['ca', 'Open CA Foundation']]},
      {tag: ['map', 'On the road map'], k: 'CA Intermediate · CMA', h: 'The professional road',
        p: 'The same read → revise → practise → test approach, carried on to CA Intermediate and CMA.'},
    ];
    $('#stops').innerHTML = S4.map(s => `<div class="stop"><span class="tagx ${s.tag[0]}">${s.tag[1]}</span><div class="eyebrow2" style="color:var(--muted)">${s.k}</div><h4>${s.h}</h4><p>${s.p}</p>${s.li ? `<ul>${s.li.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${s.go ? `<div class="cta go">${s.go.map(([id, l]) => `<button class="btn2${id === s.go[0][0] ? ' main' : ''}" type="button" data-sec="${id}">${l} →</button>`).join('')}</div>` : ''}</div>`).join('');
    road();
  }
  const roadEl = $('#road'), fill = $('#rFill'), rider = $('#rRider');
  let rq = 0;
  function road() {
    rq = 0;
    const r = roadEl.getBoundingClientRect(), vh = innerHeight, H = r.height || 1;
    const p = Math.max(0, Math.min(1, (vh * .62 - r.top) / H)), y = p * H;
    fill.style.height = y + 'px'; rider.style.top = y + 'px';
    $$('.stop', roadEl).forEach(s => s.classList.toggle('lit', s.offsetTop + 30 <= y || p >= .999));
  }
  addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(road); }, {passive: true});
  addEventListener('resize', () => { if (!rq) rq = requestAnimationFrame(road); });

  /* ---------- 4. subject worlds ---------- */
  // Accountancy: a cash account that writes itself and balances (left 65,000 = right 10,000 + 5,000 + 50,000)
  const T = (x, y, s, d, a) => `<text class="t-line" x="${x}" y="${y}" text-anchor="${a || 'start'}" style="animation-delay:${d}s">${s}</text>`;
  const acct = `<svg viewBox="0 0 300 150" role="img" aria-label="A cash account balancing itself">
    <text x="150" y="18" text-anchor="middle" style="font-weight:700;fill:var(--ink)">Dr.   Cash Account   Cr.</text>
    <line x1="14" y1="26" x2="286" y2="26" stroke="var(--ink)" stroke-width="1.2"/><line x1="150" y1="26" x2="150" y2="122" stroke="var(--ink)" stroke-width="1.2"/>
    ${T(18, 44, 'To Capital', 0)}${T(144, 44, '50,000', 0, 'end')}${T(18, 60, 'To Sales', .7)}${T(144, 60, '15,000', .7, 'end')}
    ${T(156, 44, 'By Purchases', 1.4)}${T(282, 44, '10,000', 1.4, 'end')}${T(156, 60, 'By Rent', 2.1)}${T(282, 60, '5,000', 2.1, 'end')}
    <g class="t-line" style="animation-delay:2.8s"><text x="156" y="92" style="fill:var(--accent);font-weight:600">By Balance c/d</text><text x="282" y="92" text-anchor="end" style="fill:var(--accent);font-weight:600">50,000</text></g>
    <g class="t-line" style="animation-delay:3.5s"><line x1="90" y1="104" x2="146" y2="104" stroke="var(--muted)"/><line x1="226" y1="104" x2="282" y2="104" stroke="var(--muted)"/>
      <text x="144" y="117" text-anchor="end" style="font-weight:700;fill:var(--ink)">65,000</text><text x="282" y="117" text-anchor="end" style="font-weight:700;fill:var(--ink)">65,000</text>
      <text x="18" y="140" style="fill:var(--pos);font-weight:600">✓ both sides agree</text></g></svg>`;
  // Applied Maths: compound growth A = 1,000 × 1.1ⁿ for n = 0…10, drawn and traced
  const gp = Array.from({length: 11}, (_, n) => [30 + n * 25, 128 - (1000 * Math.pow(1.1, n) - 1000) / (1000 * Math.pow(1.1, 10) - 1000) * 100]);
  const gd = 'M' + gp.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  const maths = `<svg viewBox="0 0 300 150" role="img" aria-label="Compound interest growing year by year">
    <line x1="30" y1="128" x2="285" y2="128" stroke="var(--muted)"/><line x1="30" y1="20" x2="30" y2="128" stroke="var(--muted)"/>
    <text x="285" y="142" text-anchor="end">years →</text><text x="36" y="18">A = P(1 + r)ⁿ, r = 10%</text>
    ${gp.map(([x], n) => n % 2 || n > 8 ? '' : `<text x="${x}" y="141" text-anchor="middle">${n}</text>`).join('')}
    <path d="${gd}" fill="none" stroke="var(--a3)" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${RM ? 0 : 100}">
      ${RM ? '' : '<animate attributeName="stroke-dashoffset" values="100;0;0;100" keyTimes="0;.45;.9;1" dur="7s" repeatCount="indefinite"/>'}</path>
    <circle r="5" fill="var(--gold)" stroke="var(--ink)" ${RM ? `cx="${gp[10][0]}" cy="${gp[10][1]}"` : ''}>${RM ? '' : `<animateMotion dur="7s" repeatCount="indefinite" keyPoints="0;1;1;0" keyTimes="0;.45;.9;1" calcMode="linear" path="${gd}"/>`}</circle>
    <text x="280" y="${(gp[10][1] - 8).toFixed(0)}" text-anchor="end" style="fill:var(--a3);font-weight:600">₹2,594</text></svg>`;
  // CA Foundation (Business Economics), screen coordinates (y grows downward = lower price):
  // demand D from (40,20) to (260,125): y = 20 + m(x − 40); supply S from (40+dx,125) to (260+dx,20): y = 125 − m(x − 40 − dx); m = 105/220
  // equilibrium: x* = 150 + dx/2, y* = 20 + m(x* − 40) — a supply rise (dx > 0) gives more quantity at a lower price
  const m = 105 / 220, eq = dx => { const x = 150 + dx / 2; return [x, 20 + m * (x - 40)]; }, e0 = eq(0), e1 = eq(60), f1 = v => v.toFixed(1);
  const econ = `<svg viewBox="0 0 300 150" role="img" aria-label="Supply shifts and the equilibrium moves along the demand curve">
    <line x1="30" y1="135" x2="290" y2="135" stroke="var(--muted)"/><line x1="30" y1="12" x2="30" y2="135" stroke="var(--muted)"/>
    <text x="290" y="148" text-anchor="end">quantity →</text><text x="36" y="14">price</text>
    <line x1="40" y1="20" x2="260" y2="125" stroke="var(--a1)" stroke-width="3"/><text x="266" y="122" style="fill:var(--a1);font-weight:700">D</text>
    <g>${RM ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;60 0;60 0;0 0;0 0" keyTimes="0;.35;.5;.85;1" dur="8s" repeatCount="indefinite"/>'}
      <line x1="40" y1="125" x2="260" y2="20" stroke="var(--a2)" stroke-width="3"/><text x="232" y="22" style="fill:var(--a2);font-weight:700">S</text></g>
    <circle r="6" fill="var(--gold)" stroke="var(--ink)" cx="${f1(e0[0])}" cy="${f1(e0[1])}">
      ${RM ? '' : `<animate attributeName="cx" values="${[e0, e1, e1, e0, e0].map(e => f1(e[0])).join(';')}" keyTimes="0;.35;.5;.85;1" dur="8s" repeatCount="indefinite"/><animate attributeName="cy" values="${[e0, e1, e1, e0, e0].map(e => f1(e[1])).join(';')}" keyTimes="0;.35;.5;.85;1" dur="8s" repeatCount="indefinite"/>`}</circle>
    <text x="296" y="66" text-anchor="end" style="fill:var(--muted)">supply rises →</text><text x="296" y="78" text-anchor="end" style="fill:var(--muted)">more sold, lower price</text></svg>`;
  $('#worlds').innerHTML = [
    ['acc', acct, 'Accountancy', 'Journal, ledger, trial balance, BRS, depreciation, final accounts — plus a business you can run.', 'Open Accountancy'],
    ['maths', maths, 'Applied Mathematics', 'Interest and annuities, logs, probability, statistics and calculus — with sliders and step-by-step solutions.', 'Open Applied Maths'],
    ['ca', econ, 'CA Foundation', 'Accounting, Business Laws, Quantitative Aptitude and Business Economics — on four colour cheat sheets.', 'Open CA Foundation'],
  ].map(([id, svg, t, s, go]) => `<button class="world reveal" type="button" data-sec="${id}">${svg}<b>${t}</b><span>${s}</span><span class="more">${go} →</span></button>`).join('');
  watch();
  if (!RM && matchMedia('(pointer: fine)').matches) $$('.world', root).forEach(w => {
    w.addEventListener('pointermove', e => { const r = w.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; w.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`; });
    w.addEventListener('pointerleave', () => { w.style.transform = ''; });
  });

  if (window.HUB_CAT) counts(window.HUB_CAT);
})();
