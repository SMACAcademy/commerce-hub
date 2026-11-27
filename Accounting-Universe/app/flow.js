/* Accounting Universe — reusable transaction-flow player.
   new UI.Flow(el).load(trace) shows how one transaction moves through the books in 10 steps:
   event → accounts → impact → debit/credit → equation → journal → ledger → trial balance → statements → CEO.
   Every animation shows a real before→after change taken from the engine trace (AU.trace.txn). */
(() => {
  'use strict';
  const {esc, F} = UI, AC = () => AU.accounts;
  const TYPE = {asset: 'Asset', liability: 'Liability', capital: 'Capital', drawings: 'Drawings', revenue: 'Income', expense: 'Expense', party: 'Personal'};
  const BASE = [3000, 3000, 3600, 3600, 4400, 3400, 4400, 4000, 3800, 4200];

  const DOC = (t, je) => {
    const m = t.params.mode;
    return ({
      capital: 'Capital introduced — owner’s deposit slip', drawCash: 'Debit voucher — drawings', drawGoods: 'Journal voucher — goods for personal use',
      buyGoods: m === 'credit' ? 'Purchase invoice (credit)' : 'Cash memo — purchase', sellGoods: m === 'credit' ? 'Sales invoice (credit)' : 'Cash memo — sale',
      purchaseReturn: 'Debit note sent to the supplier', salesReturn: 'Credit note sent to the customer', buyAsset: m === 'credit' ? 'Purchase invoice — asset' : 'Cash memo — asset',
      payExpense: 'Bill paid — receipt kept', receiveIncome: 'Receipt issued', receiveFromDebtor: 'Receipt issued to the customer', payCreditor: 'Receipt received from the supplier',
      takeLoan: 'Loan sanction letter + bank credit advice', repayLoan: 'Bank debit advice — loan repayment', payInterest: 'Bank debit advice — interest',
      deposit: 'Pay-in-slip', withdraw: 'Self cheque', closingStock: 'Stock sheet (physical count)',
      chargeDepreciation: 'Journal voucher — depreciation (no cash moves)', writeOffBadDebt: 'Journal voucher — bad debt written off (no cash moves)', recoverBadDebt: m === 'bank' ? 'Bank credit advice — bad debt recovered' : 'Receipt — bad debt recovered', sellAsset: m === 'bank' ? 'Sale bill — old asset (paid by cheque)' : 'Sale bill — old asset (cash)',
    })[t.action] || 'Voucher';
  };
  function dest(acc, balAfter) {
    const a = AC().get(acc);
    if (a.role === 'purchases' || a.direct) return 'Trading A/c — debit side';
    if (a.role === 'sales') return 'Trading A/c — credit side';
    if (a.role === 'purchasesReturn') return 'Trading A/c — deducted from Purchases';
    if (a.role === 'salesReturn') return 'Trading A/c — deducted from Sales';
    if (a.expense) return 'Profit & Loss A/c — debit side';
    if (a.income) return 'Profit & Loss A/c — credit side';
    if (a.group === 'noncurrent') return 'Balance Sheet — fixed assets';
    if (a.id === 'cash' || a.id === 'bank') return balAfter < 0 ? 'Balance Sheet — bank overdraft (liability)' : 'Balance Sheet — current assets';
    if (a.type === 'party') return balAfter > 0 ? 'Balance Sheet — Sundry Debtors (asset)' : balAfter < 0 ? 'Balance Sheet — Sundry Creditors (liability)' : 'Settled — no balance left';
    if (a.id === 'capital') return 'Balance Sheet — Capital (liabilities side)';
    if (a.id === 'drawings') return 'Balance Sheet — deducted from Capital';
    if (a.type === 'liability') return 'Balance Sheet — long-term liabilities';
    return 'Balance Sheet';
  }

  class Flow {
    constructor(el) {
      this.el = el; this.i = 0; this.playing = false; this.timers = []; this.anims = [];
      el.innerHTML = `<div class="player" tabindex="0" aria-label="Transaction flow player">
        <div class="pvbadge" hidden>👁 Preview — not recorded yet. This is what <b>would</b> happen; press Record to make it real.</div>
        <label class="vw"><input type="checkbox" data-c2="explorer"> Explorer view — all ten steps on one screen</label>
        <ol class="rail"></ol>
        <div class="stage" aria-live="polite"></div>
        <div class="explorer" hidden></div>
        <div class="ptrack"><i></i></div>
        <div class="ctrls">
          <button class="btn small" data-c="prev" type="button" aria-label="Previous step">⏮ Previous</button>
          <button class="btn small primary" data-c="play" type="button">▶ Play</button>
          <button class="btn small" data-c="next" type="button" aria-label="Next step">Next ⏭</button>
          <button class="btn small" data-c="replay" type="button">↺ Replay</button>
          <label class="spd">Speed <select data-c="speed">${[0.5, 1, 1.5, 2, 3].map(v => `<option value="${v}">${v}×</option>`).join('')}</select></label>
          <span class="stepno"></span>
        </div></div>`;
      this.rail = el.querySelector('.rail'); this.stage = el.querySelector('.stage'); this.bar = el.querySelector('.ptrack i'); this.xp = el.querySelector('.explorer');
      const xb = el.querySelector('[data-c2=explorer]'); xb.checked = this.explorer;
      xb.onchange = () => { UI.store.set('au:flowview', xb.checked ? 'explorer' : 'steps'); this.mode(); if (this.tr) { this.pause(); this.explorer ? this.showAll() : this.show(this.i); } };
      el.querySelector('[data-c=speed]').value = String(UI.prefs.speed);
      el.querySelector('.ctrls').onclick = e => { const b = e.target.closest('button[data-c]'); if (b) this[b.dataset.c](); };
      el.querySelector('[data-c=speed]').onchange = e => { UI.prefs.speed = +e.target.value; if (this.playing) this.show(this.i); };
      this.rail.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { this.pause(); this.show(+b.dataset.i); } };
      el.querySelector('.player').onkeydown = e => {
        if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT' || this.explorer) return;
        if (e.key === ' ') { e.preventDefault(); this.play(); } else if (e.key === 'ArrowRight') this.next(); else if (e.key === 'ArrowLeft') this.prev();
      };
    }
    get explorer() { return UI.store.get('au:flowview', 'steps') === 'explorer'; }
    /** show the step-by-step parts or the explorer grid */
    mode() {
      const x = this.explorer;
      this.rail.hidden = x; this.stage.hidden = x; this.xp.hidden = !x; this.el.querySelector('.ptrack').hidden = x;
      ['prev', 'play', 'next'].forEach(c => { this.el.querySelector(`[data-c=${c}]`).hidden = x; });
      this.el.querySelector('.stepno').hidden = x;
    }
    load(tr, o) {
      this.tr = tr; this.steps = this.build(tr); this.pause(); this.isPreview = !!(o && o.preview);
      this.el.querySelector('.pvbadge').hidden = !this.isPreview;
      this.el.querySelector('.player').classList.toggle('preview', this.isPreview);
      this.rail.innerHTML = this.steps.map((s, i) => `<li><button type="button" data-i="${i}"><span>${i + 1}</span>${esc(s.t)}</button></li>`).join('');
      this.mode();
      if (this.explorer) return this.showAll();
      this.show(0);
      if (o && o.autoplay) this.play();
    }
    /** Explorer: every step at once, each in its own card; the animations of all steps run together */
    showAll() {
      this.clear();
      this.xp.innerHTML = this.steps.map((s, i) => `<section class="xc"><div class="xh"><span class="n">${i + 1}</span><b>${esc(s.t)}</b></div><div class="sb"></div></section>`).join('');
      [...this.xp.querySelectorAll('.xc')].forEach((c, i) => this.steps[i].render(c.querySelector('.sb')));
    }
    /* ---- timing helpers (all scaled by speed; zero when motion is reduced) ---- */
    get sp() { return UI.prefs.speed || 1; }
    dur(ms) { return UI.reduced() ? 0 : Math.round(ms / this.sp); }
    after(ms, fn) { const t = setTimeout(fn, this.dur(ms)); this.timers.push(t); }
    appear(el, delay, from) {
      if (UI.reduced()) return;
      const k = from === 'left' ? 'translateX(-24px)' : from === 'right' ? 'translateX(24px)' : 'translateY(10px)';
      this.anims.push(el.animate([{opacity: 0, transform: k}, {opacity: 1, transform: 'none'}], {duration: this.dur(420), delay: this.dur(delay || 0), fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)'}));
    }
    count(el, from, to, delay, ms, fmt) {
      const f = fmt || (v => F(v));
      if (UI.reduced() || from === to) { el.textContent = f(to); return; }
      el.textContent = f(from);
      this.after(delay || 0, () => {
        const D = this.dur(ms || 900), t0 = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
          const v = from + (to - from) * e, whole = from % 100 === 0 && to % 100 === 0;   // tick in whole rupees when the figures are whole
          el.textContent = f(p >= 1 ? to : whole ? Math.round(v / 100) * 100 : Math.round(v));
          if (p < 1) this.raf = requestAnimationFrame(tick);
        };
        this.raf = requestAnimationFrame(tick);
      });
    }
    fly(el, dx, delay) {
      if (UI.reduced()) { el.style.transform = `translateX(${dx}px)`; return; }
      this.anims.push(el.animate([{transform: 'translateX(0)', opacity: 0}, {opacity: 1, offset: .15}, {transform: `translateX(${dx}px)`, opacity: 1}], {duration: this.dur(1400), delay: this.dur(delay || 0), fill: 'both', easing: 'ease-in-out'}));
    }
    clear() { this.timers.forEach(clearTimeout); this.timers = []; this.anims.forEach(a => { try { a.cancel(); } catch (e) {} }); this.anims = []; cancelAnimationFrame(this.raf); clearTimeout(this.auto); }
    /* ---- controls ---- */
    show(i) {
      this.clear(); this.i = Math.max(0, Math.min(this.steps.length - 1, i));
      [...this.rail.querySelectorAll('button')].forEach((b, k) => { b.classList.toggle('on', k === this.i); b.classList.toggle('done', k < this.i); });
      const s = this.steps[this.i];
      this.stage.innerHTML = `<div class="sh"><span class="n">${this.i + 1}</span><div><b>${esc(s.t)}</b><p>${s.lead}</p></div></div><div class="sb"></div>`;
      s.render(this.stage.querySelector('.sb'));
      this.el.querySelector('.stepno').textContent = `Step ${this.i + 1} of ${this.steps.length}`;
      this.el.querySelector('[data-c=prev]').disabled = this.i === 0; this.el.querySelector('[data-c=next]').disabled = this.i === this.steps.length - 1;
      const total = UI.reduced() ? Math.round(BASE[Math.min(this.i, 9)] * 0.6 / this.sp) : this.dur(BASE[Math.min(this.i, 9)]);
      this.bar.style.transition = 'none'; this.bar.style.width = this.playing ? '0%' : (this.i === this.steps.length - 1 ? '100%' : '0%');
      if (this.playing) {
        requestAnimationFrame(() => { this.bar.style.transition = `width ${total}ms linear`; this.bar.style.width = '100%'; });
        this.auto = setTimeout(() => { if (this.i < this.steps.length - 1) this.show(this.i + 1); else this.pause(); }, total);
      }
    }
    play() { if (this.playing) return this.pause(); if (this.i === this.steps.length - 1) this.i = 0; this.playing = true; this.btn(); this.show(this.i); }
    pause() { this.playing = false; clearTimeout(this.auto); this.btn(); if (this.bar) { this.bar.style.transition = 'none'; } }
    next() { this.pause(); this.show(this.i + 1); }
    prev() { this.pause(); this.show(this.i - 1); }
    replay() { if (this.explorer) return this.showAll(); this.pause(); this.i = 0; this.playing = true; this.btn(); this.show(0); }
    speed() {}
    btn() { const b = this.el.querySelector('[data-c=play]'); if (b) b.textContent = this.playing ? '⏸ Pause' : '▶ Play'; }

    /* ---- the steps, built from the engine trace ---- */
    build(tr) {
      const t = tr.txn, je = tr.je, kb = tr.before.kpis, ka = tr.after.kpis, me = this;
      const ceo = UI.PACK.ceo[t.action] || '';
      const total = je ? je.lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0) : (tr.valuation ? tr.valuation.amount : 0);
      const steps = [];
      const S = (title, lead, render) => steps.push({t: title, lead, render});

      S('Business event', 'Something happens in the business, and a document proves it.', sb => {
        const lines = je ? je.lines : [];
        const moneyIn = lines.filter(l => (l.acc === 'cash' || l.acc === 'bank') && l.side === 'dr'), moneyOut = lines.filter(l => (l.acc === 'cash' || l.acc === 'bank') && l.side === 'cr');
        const party = lines.map(l => l.acc).find(a => a.startsWith('p:'));
        const outside = party ? AC().get(party).name : t.action === 'capital' || t.action.startsWith('draw') ? 'The owner' : t.action.includes('Loan') || t.action === 'payInterest' ? 'The bank (lender)' : 'Outside world';
        let move = '', dx = 0;
        if (moneyIn.length && moneyOut.length) move = `${AC().get(moneyOut[0].acc).name} → ${AC().get(moneyIn[0].acc).name}: your own money changes pocket`;
        else if (moneyIn.length) move = `₹ ${F(moneyIn.reduce((s, l) => s + l.amt, 0))} comes into the business`;
        else if (moneyOut.length) move = `₹ ${F(moneyOut.reduce((s, l) => s + l.amt, 0))} leaves the business`;
        else move = je ? 'No money moves yet — the business records a promise to pay or to be paid' : 'Nothing is bought or paid — the goods on hand are counted and valued';
        sb.innerHTML = `<div class="doc"><div class="dh2">${esc(DOC(t, je))}</div><dl><dt>Date</dt><dd>${esc(t.date)}</dd><dt>What</dt><dd>${esc(je ? je.narration : 'Closing stock counted and valued at cost')}</dd><dt>Amount</dt><dd class="num">₹${F(total)}</dd>${party ? `<dt>Party</dt><dd>${esc(AC().get(party).name)}</dd>` : ''}${t.params.mode ? `<dt>Mode</dt><dd>${esc(t.params.mode === 'credit' ? 'On credit' : t.params.mode === 'bank' ? 'Bank (cheque / UPI)' : 'Cash')}</dd>` : ''}</dl></div>
          <div class="moneyline"><div class="box">${esc(moneyIn.length && moneyOut.length ? AC().get(moneyOut[0].acc).name : outside)}</div><div class="lane"><span class="tok">${moneyIn.length || moneyOut.length ? '₹' : '⇢'}</span></div><div class="box biz">${esc(moneyIn.length && moneyOut.length ? AC().get(moneyIn[0].acc).name : UI.biz().name)}</div></div>
          <p class="cap2">${esc(move)}</p>${[...(t.assumptions || []), ...(je ? je.warnings : [])].map(x => `<div class="msg warn">${esc(x)}</div>`).join('')}`;
        me.appear(sb.querySelector('.doc'), 0);
        const lane = sb.querySelector('.lane'), tok = sb.querySelector('.tok');
        dx = Math.max(0, lane.clientWidth - tok.offsetWidth - 8);
        const outward = moneyOut.length && !moneyIn.length;
        if (outward) { tok.style.left = 'auto'; tok.style.right = '4px'; me.fly(tok, -dx, 500); } else me.fly(tok, dx, 500);
      });

      if (!je) {
        S('Financial statements', 'The count completes the Trading Account and the Balance Sheet.', sb => {
          const s = tr.after.statements;
          sb.innerHTML = s.ready ? `<div class="kv"><span>Trading A/c — credit side</span><b>By Closing Stock <span class="num">${F(tr.valuation.amount)}</span></b><span>Balance Sheet — current assets</span><b>Closing Stock <span class="num">${F(tr.valuation.amount)}</span></b><span>Gross ${s.trading.gp >= 0 ? 'profit' : 'loss'}</span><b class="num">${F(Math.abs(s.trading.gp))}</b><span>Net ${s.pl.np >= 0 ? 'profit' : 'loss'}</span><b class="num">${F(Math.abs(s.pl.np))}</b></div><p class="note">Closing stock is not in the trial balance: it is an adjustment, so it appears twice — once in the Trading A/c and once in the Balance Sheet.</p>` : `<div class="msg warn">${esc(s.reason)}</div>`;
          [...sb.querySelectorAll('.kv b')].forEach((el, k) => me.appear(el, 200 + k * 250));
        });
        S('CEO view', 'What the owner should take away.', sb => { sb.innerHTML = `<div class="ceo">${esc(ceo)}</div>`; me.appear(sb.firstChild, 100); });
        return steps;
      }

      S('Account identification', 'Which accounts does this touch, and what kind are they?', sb => {
        sb.innerHTML = `<div class="chips2">${tr.lines.map(l => { const a = AC().get(l.acc); return `<div class="ac"><b>${esc(l.label)}</b><span class="tag t-${a.type}">${TYPE[a.type]}</span><span class="tag">${esc(l.rule.cls)}</span></div>`; }).join('')}</div><p class="note">${tr.lines.length} accounts — every transaction touches at least two (dual aspect).</p>`;
        [...sb.querySelectorAll('.ac')].forEach((el, k) => me.appear(el, 150 + k * 350));
      });

      S('Account impact', 'Each account goes up or down. Watch the balances change.', sb => {
        sb.innerHTML = `<div class="imp">${tr.lines.map(l => `<div class="ir"><span class="ar ${l.effect.dir}">${l.effect.dir === 'up' ? '▲' : '▼'}</span><span class="nm">${esc(l.effect.text)} by <span class="num">${F(l.amt)}</span></span><span class="num bal" data-a="${l.balBefore}" data-b="${l.balAfter}"></span></div>`).join('')}</div>`;
        [...sb.querySelectorAll('.ir')].forEach((el, k) => { me.appear(el, k * 450); const b = el.querySelector('.bal'); me.count(b, +b.dataset.a, +b.dataset.b, 300 + k * 450, 1100, UI.balTxt); });
      });

      S('Debit and credit', 'Apply the rules: what is debited, what is credited — and why.', sb => {
        const col = side => tr.lines.filter(l => l.side === side).map(l => `<div class="dc ${side}"><b>${esc(l.label)}</b><span class="num">${F(l.amt)}</span><small>${esc(l.rule.rule)} — ${esc(l.rule.why)}</small><small class="mod">Modern rule: ${esc(l.effect.text)} → ${side === 'dr' ? 'debit' : 'credit'}</small></div>`).join('');
        sb.innerHTML = `<div class="drcr"><div><h5>Debit (Dr)</h5>${col('dr')}</div><div><h5>Credit (Cr)</h5>${col('cr')}</div></div><p class="note">Total debit = total credit = <span class="num">${F(total)}</span>. That equality is the double-entry system.</p>`;
        [...sb.querySelectorAll('.dc.dr')].forEach((el, k) => me.appear(el, 200 + k * 400, 'left'));
        [...sb.querySelectorAll('.dc.cr')].forEach((el, k) => me.appear(el, 600 + k * 400, 'right'));
      });

      S('Accounting equation', 'Assets = Liabilities + Owner’s equity — before and after. It always balances.', sb => {
        const pair = tr.equationStock || tr.equation, b = pair.before, a = pair.after;
        const max = Math.max(b.totalAssets, a.totalAssets, b.totalLiabilities + Math.max(b.equity, 0), a.totalLiabilities + Math.max(a.equity, 0), 1);
        const keys = new Map();
        const put = (arr, side) => arr.forEach(x => keys.set(side + (x.acc || x.k), {side, name: x.name, b: 0, a: 0}));
        put(b.assets, 'A'); put(a.assets, 'A'); put(b.liabilities, 'L'); put(a.liabilities, 'L');
        b.assets.forEach(x => keys.get('A' + x.acc).b = x.amt); a.assets.forEach(x => keys.get('A' + x.acc).a = x.amt);
        b.liabilities.forEach(x => keys.get('L' + x.acc).b = x.amt); a.liabilities.forEach(x => keys.get('L' + x.acc).a = x.amt);
        keys.set('Eequity', {side: 'L', name: "Owner's equity", b: Math.max(b.equity, 0), a: Math.max(a.equity, 0), eq: true});
        const shades = ['var(--asset)', 'color-mix(in srgb,var(--asset) 78%,var(--paper))', 'color-mix(in srgb,var(--asset) 60%,var(--paper))', 'color-mix(in srgb,var(--asset) 45%,var(--paper))', 'color-mix(in srgb,var(--asset) 32%,var(--paper))'];
        let ai = 0;
        const bar = side => [...keys.values()].filter(x => x.side === side).map(x => `<span style="flex-grow:${x.b};background:${side === 'A' ? shades[ai++ % 5] : x.eq ? 'var(--equity)' : 'var(--liab)'}" data-a="${x.a}" title="${esc(x.name)}">${esc(x.name.replace(/ \((debtor|creditor|goods at cost)\)/, ''))}</span>`).join('');
        const padB = s => max - [...keys.values()].filter(x => x.side === s).reduce((t, x) => t + x.b, 0), padA = s => max - [...keys.values()].filter(x => x.side === s).reduce((t, x) => t + x.a, 0);
        const sgn = (x, y) => y - x === 0 ? 'no change' : (y > x ? '+' : '−') + F(Math.abs(y - x));
        sb.innerHTML = `<div class="eqhead"><div><small>Assets</small><b class="num" id="eA"></b><i>${sgn(b.totalAssets, a.totalAssets)}</i></div><div class="eqs ok">=</div><div><small>Liabilities</small><b class="num" id="eL"></b><i>${sgn(b.totalLiabilities, a.totalLiabilities)}</i></div><div class="eqs">+</div><div><small>Owner's equity</small><b class="num" id="eE"></b><i>${sgn(b.equity, a.equity)}</i></div></div>
          <div class="bar">${bar('A')}<span class="pad" data-a="${padA('A')}" style="flex-grow:${padB('A')}"></span></div><div class="bar">${bar('L')}<span class="pad" data-a="${padA('L')}" style="flex-grow:${padB('L')}"></span></div>
          <p class="note">${tr.equationStock ? 'Stock view: goods on hand are counted at cost.' : 'Books view: purchases wait on the expense side until the closing stock is counted — that is not a loss.'} After: ${F(a.totalAssets)} = ${F(a.totalLiabilities)} + ${F(a.equity)} ${a.balanced ? '✓ balanced' : '✗'}</p>`;
        me.count(sb.querySelector('#eA'), b.totalAssets, a.totalAssets, 300, 1300); me.count(sb.querySelector('#eL'), b.totalLiabilities, a.totalLiabilities, 300, 1300); me.count(sb.querySelector('#eE'), b.equity, a.equity, 300, 1300);
        const spans = [...sb.querySelectorAll('.bar span')];
        const go = () => spans.forEach(s => { s.style.flexGrow = s.dataset.a; });
        if (UI.reduced()) go(); else { spans.forEach(s => { s.style.transition = `flex-grow ${me.dur(1300)}ms cubic-bezier(.3,.7,.2,1)`; }); me.after(300, go); }
      });

      S('Journal entry', 'The book of original entry: debit first, then “To” credit, then the narration.', sb => {
        sb.innerHTML = `<div class="tw"><table class="jt"><thead><tr><th>Date</th><th>Particulars</th><th>L.F.</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead><tbody>${UI.jtRows(je, false)}</tbody></table></div><p class="note">Journal entry ${esc(je.id)} — generated by the engine from the transaction.</p>`;
        [...sb.querySelectorAll('tbody tr')].forEach((el, k) => me.appear(el, 150 + k * 450, 'left'));
      });

      S('Ledger posting', 'Each line of the entry is posted to its own account; the balances update.', sb => {
        sb.innerHTML = `<div class="tg">${tr.lines.map(l => `<div>${UI.tacc(tr.after, l.acc, {hlTxn: t.id, last: 5, mini: true})}<p class="note">Balance: <span class="num" data-a="${l.balBefore}" data-b="${l.balAfter}"></span></p></div>`).join('')}</div>`;
        [...sb.querySelectorAll('.tg > div')].forEach((el, k) => { me.appear(el, k * 350); const hl = el.querySelector('tr.hl'); if (hl) me.appear(hl, 500 + k * 350, 'left'); const n = el.querySelector('[data-a]'); me.count(n, +n.dataset.a, +n.dataset.b, 700 + k * 350, 1000, UI.balTxt); });
      });

      S('Trial balance', 'Every ledger balance is listed; total debits must equal total credits.', sb => {
        const hit = new Set(tr.lines.map(l => l.acc)), B = tr.before;
        const rows = tr.after.tb.rows, removed = tr.lines.filter(l => l.balAfter === 0 && l.balBefore !== 0);
        sb.innerHTML = `<div class="tw"><table><thead><tr><th>Account</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead><tbody>${rows.map(r => { const bb = B.bal(r.acc); return `<tr${hit.has(r.acc) ? ' class="hl"' : ''}><td>${esc(r.name)}</td><td class="r num" ${hit.has(r.acc) ? `data-f="${Math.max(bb, 0)}"` : ''} data-t="${r.dr}">${r.dr ? F(r.dr) : ''}</td><td class="r num" ${hit.has(r.acc) ? `data-f="${Math.max(-bb, 0)}"` : ''} data-t="${r.cr}">${r.cr ? F(r.cr) : ''}</td></tr>`; }).join('')}<tr class="tot"><td>Total</td><td class="r num" id="tD"></td><td class="r num" id="tC"></td></tr></tbody></table></div>
          <div class="beam ${tr.after.tb.agrees ? 'ok' : 'bad'}"><svg viewBox="0 0 200 60" aria-hidden="true"><polygon points="100,18 92,58 108,58" fill="currentColor" opacity=".35"/><g class="bm"><rect x="20" y="14" width="160" height="5" rx="2" fill="currentColor"/><text x="22" y="10" font-size="11" fill="currentColor">Dr ${F(tr.after.tb.totalDr)}</text><text x="112" y="10" font-size="11" fill="currentColor">Cr ${F(tr.after.tb.totalCr)}</text></g></svg><b>${tr.after.tb.agrees ? '✓ The trial balance agrees' : '✗ The trial balance does not agree'}</b></div>
          ${removed.length ? `<p class="note">${removed.map(l => esc(l.label)).join(', ')} now has no balance, so it leaves the list.</p>` : ''}`;
        [...sb.querySelectorAll('td[data-f]')].forEach(td => me.count(td, +td.dataset.f, +td.dataset.t, 300, 1100, v => v ? F(v) : ''));
        me.count(sb.querySelector('#tD'), B.tb.totalDr, tr.after.tb.totalDr, 300, 1100); me.count(sb.querySelector('#tC'), B.tb.totalCr, tr.after.tb.totalCr, 300, 1100);
        const bm = sb.querySelector('.bm');
        if (!UI.reduced()) me.anims.push(bm.animate([{transform: 'rotate(-6deg)'}, {transform: 'rotate(4deg)'}, {transform: 'rotate(0)'}], {duration: me.dur(1500), delay: me.dur(400), fill: 'both', easing: 'ease-out'}));
      });

      S('Financial statements', 'Where this transaction ends up in the final accounts.', sb => {
        const live = tr.statementLines;
        sb.innerHTML = `<div class="dest">${tr.lines.map(l => `<div class="dr2"><b>${esc(l.label)}</b><span>→ ${esc(dest(l.acc, tr.after.bal(l.acc)))}</span></div>`).join('')}</div>`
          + (tr.statementsReady ? (live.length ? `<p class="note">In the current statements:</p><div class="kv">${live.map(x => `<span>${esc(x.where)}</span><b><button class="lnk" data-src="${esc(x.src.join(','))}" data-title="${esc(x.label.replace(/^(To|By) /, ''))}">${esc(x.label.replace(/^(To|By) /, ''))}</button> <span class="num">${F(x.amt)}</span></b>`).join('')}</div>` : '<p class="note">A contra entry: both accounts are your own money, so the statements only show the new cash and bank figures.</p>')
            : `<div class="msg warn">${esc(tr.statementsReason)}</div>`);
        [...sb.querySelectorAll('.dr2, .kv b')].forEach((el, k) => me.appear(el, 150 + k * 300));
      });

      S('CEO view', 'What the owner should understand — and what to watch next.', sb => {
        const items = [['cash', 'Cash in hand'], ['bank', 'Bank'], ['fixedAssets', 'Fixed assets'], ['receivables', 'Debtors'], ['payables', 'Creditors'], ['loans', 'Bank loan'], ['sales', 'Sales'], ['expenses', 'Expenses'], ['equity', "Owner's equity"]]
          .map(([k2, n]) => [n, kb[k2], ka[k2]]).filter(([, x, y]) => x !== y);
        sb.innerHTML = `<div class="ceo">${esc(ceo)}</div><div class="deltas">${items.map(([n, x, y]) => `<div class="dl"><small>${esc(n)}</small><b class="num" data-a="${x}" data-b="${y}"></b><i class="${y > x ? 'up' : 'down'}">${y > x ? '▲ +' : '▼ '}${F(Math.abs(y - x))}</i></div>`).join('')}</div>${ka.netProfit != null && kb.netProfit != null && ka.netProfit !== kb.netProfit ? `<p class="note">Net profit: ${F(kb.netProfit)} → ${F(ka.netProfit)}</p>` : ''}`;
        me.appear(sb.querySelector('.ceo'), 0);
        [...sb.querySelectorAll('.dl')].forEach((el, k) => { me.appear(el, 300 + k * 200); const b = el.querySelector('b'); me.count(b, +b.dataset.a, +b.dataset.b, 300 + k * 200, 900); });
      });
      return steps;
    }
  }
  UI.Flow = Flow;
})();
