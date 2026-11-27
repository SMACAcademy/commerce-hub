/* Accounting Universe — Rectification Lab (Chapter 17).
   Errors are stated, as in a textbook question; for each one the learner says what kind it is (omission, commission,
   principle, compensating; one- or two-sided), writes the rectification (a journal entry — or, before the trial balance,
   a note for a one-sided error; after it, the Suspense A/c takes the missing side) and its effect on profit. Every
   answer is judged by its net effect on each account (AU.rectify.check), so any correct form is accepted. When all are
   done: the Suspense A/c closes, the trial balance agrees, and the corrected net profit is worked out.
   Two classic sets, and endless generated ones (AU.gen.rectCase) at three levels. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, RX = AU.rectify, KEY = 'au:rect';
  let st = Object.assign({pts: {}, cur: 0, mode: 'classic', level: 'M', seed: 1, endless: {solved: 0, stars: 0}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0}, st.endless);
  const save = () => UI.store.set(KEY, st);
  const LV = {E: 'Easy — before the trial balance', M: 'Medium — Suspense A/c', H: 'Hard — Suspense + corrected profit'};
  const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
  let cs = null, open = 0, items = [];
  const L = a => AU.accounts.label(a);

  function load() {
    if (st.mode === 'classic') {
      st.cur = Math.max(0, Math.min(P.RECT_CASES.length - 1, st.cur));
      const c0 = P.RECT_CASES[st.cur], base = P.rectBooks(c0.books);
      cs = Object.assign(AU.gen.rectBuild(base, c0.errs, c0.stage), {key: c0.id, who: c0.who, title: c0.title, biz: c0.books === 'abc' ? 'ABC Traders' : 'Thendral Sweets', sub: `classic set ${st.cur + 1} of ${P.RECT_CASES.length}`});
    } else {
      let c = null; for (let s = st.seed; !c && s < st.seed + 20; s++) { c = AU.gen.rectCase(st.level, s); if (c) st.seed = s; }
      cs = Object.assign(c, {key: c.id, title: `${c.who}’s books — ${c.biz}`, sub: `${LV[st.level].split(' —')[0]} · set #${st.seed}`});
    }
    save();
    open = 0;
    items = cs.errs.map(() => ({kind: '', sided: '', rows: [{acc: '', side: '', amt: ''}], pdir: '', pamt: '', tried: false, first: null, hints: 0, done: false, got: 0, msg: ''}));
  }
  const accOptions = () => {
    const set = new Set(cs.base.accounts.map(a => a.acc)); cs.errs.forEach(e => (e.parts || [e]).forEach(x => x.to && set.add(x.to)));
    const list = [...set].sort((a, b) => L(a).localeCompare(L(b)));
    if (cs.stage === 2) list.unshift(RX.SUSPENSE);
    return list;
  };

  /* ---------- one error ---------- */
  function entryHTML(lines, note) {
    if (note) return `<div class="jp"><span class="eyebrow">Note in the account (no journal entry)</span>${lines.map(l => `<div>${l.side === 'dr' ? 'Debit' : 'Credit'} ${esc(L(l.acc))} with <span class="num">₹${F(l.amt)}</span> — written on its ${l.side === 'dr' ? 'debit' : 'credit'} side</div>`).join('')}</div>`;
    return `<div class="jp"><span class="eyebrow">Rectifying journal entry</span>${lines.filter(l => l.side === 'dr').map(l => `<div>${esc(L(l.acc))} Dr. <span class="num">${F(l.amt)}</span></div>`).join('')}${lines.filter(l => l.side === 'cr').map(l => `<div class="to">To ${esc(L(l.acc))} <span class="num">${F(l.amt)}</span></div>`).join('')}</div>`;
  }
  const mapLines = m => [...m.entries()].filter(([, v]) => v).map(([acc, v]) => ({acc, side: v > 0 ? 'dr' : 'cr', amt: Math.abs(v)}));
  const words = m => mapLines(m).map(l => `${esc(L(l.acc))} ${l.side === 'dr' ? 'Dr' : 'Cr'} ${F(l.amt)}`).join(' · ') || 'nothing at all';
  function solutionHTML(i) {
    const s = cs.sols[i], p = s.profit;
    return `<div class="hint sol"><b>Solution</b>
      <div class="tw"><table class="three"><thead><tr><th>① Should have been</th><th>② Was actually</th><th>③ Rectify (① − ②)</th></tr></thead><tbody><tr><td>${words(s.should)}</td><td>${words(s.done)}</td><td>${words(s.fix)}${s.sided === 'one' ? `<br><span class="note">one-sided: ${s.note ? 'corrected by a note' : 'the other side is Suspense A/c'}</span>` : ''}</td></tr></tbody></table></div>
      ${entryHTML(s.lines, s.note)}${s.note ? '' : `<p class="note">(Being ${esc(RX.narration(cs.base, cs.errs[i]))}.)</p>`}
      <p><b>${esc(RX.KINDS[s.kind])}</b> — ${esc(s.sub)}; ${s.sided === 'one' ? 'one-sided: it upsets the trial balance' : 'two-sided: the trial balance still agrees'}. Effect on profit: <b>${p > 0 ? `increases by ₹${F(p)}` : p < 0 ? `decreases by ₹${F(-p)}` : 'no effect'}</b>${p ? ` (${p > 0 ? 'an expense or a debit to revenue is reduced / a revenue is credited' : 'an expense is debited / revenue reduced'})` : ' — only personal, real or Suspense accounts are touched'}.</p></div>`;
  }
  function itemHTML(i) {
    const it = items[i], s = cs.sols[i], e = cs.errs[i], acc = accOptions(), chk = it.tried, mk = ok => (chk ? (ok ? ' good' : ' bad') : '');
    const ok = it.first || {};
    const head = `<button class="itemh" type="button" data-open="${i}"><span class="rn">(${ROMAN[i]})</span><span class="it">${esc(RX.describe(cs.base, e))}</span><span class="ist">${it.done ? `<span class="stars sm">${'★'.repeat(it.got)}${'☆'.repeat(3 - it.got)}</span>` : open === i ? '▾' : '▸'}</span></button>`;
    if (open !== i) return `<div class="rcard${it.done ? ' fin' : ''}">${head}</div>`;
    if (it.done) return `<div class="rcard on fin">${head}<div class="rbody">${solutionHTML(i)}</div></div>`;
    const rows = it.rows.map((r, k) => `<div class="erow" data-row="${k}"><select data-f="acc"><option value="">account…</option>${acc.map(a => `<option value="${esc(a)}" ${r.acc === a ? 'selected' : ''}>${esc(L(a))}</option>`).join('')}</select>
      <div class="seg sm" data-f="side">${[['dr', 'Dr'], ['cr', 'Cr']].map(([v, l]) => `<button type="button" data-v="${v}" class="${r.side === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <input data-f="amt" inputmode="decimal" placeholder="₹" value="${esc(r.amt)}">${it.rows.length > 1 ? `<button class="btn small" type="button" data-del="${k}" aria-label="Remove line">✕</button>` : ''}</div>`).join('');
    return `<div class="rcard on">${head}<div class="rbody">
      <p class="qq">1 · What kind of error is it?</p>
      <div class="row"><select data-q="kind" class="${chk ? (it.kind === s.kind ? 'good' : 'bad') : ''}"><option value="">choose…</option>${Object.entries(RX.KINDS).map(([k, l]) => `<option value="${k}" ${it.kind === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
        <div class="seg sm" data-q="sided">${[['one', 'One-sided (TB disagrees)'], ['two', 'Two-sided (TB agrees)']].map(([v, l]) => `<button type="button" data-v="${v}" class="${it.sided === v ? 'on' + mk(v === s.sided) : ''}">${l}</button>`).join('')}</div></div>
      <p class="qq">2 · Rectify it ${cs.stage === 1 ? '<span class="note">— a journal entry, or for a one-sided error a note in the account (one line, nothing to balance)</span>' : '<span class="note">— a journal entry; a one-sided error takes its missing side to the Suspense A/c</span>'}</p>
      <div class="erows${chk && !ok.entry ? ' bad' : chk ? ' good' : ''}">${rows}</div>
      <div class="row"><button class="btn small" type="button" data-add>+ line</button></div>
      <p class="qq">3 · Effect of the rectification on net profit</p>
      <div class="row"><div class="seg sm" data-q="pdir">${[['up', 'Increases'], ['down', 'Decreases'], ['none', 'No effect']].map(([v, l]) => `<button type="button" data-v="${v}" class="${it.pdir === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        ${it.pdir && it.pdir !== 'none' ? `<label class="note">by ₹ <input class="pamt" data-q="pamt" inputmode="decimal" value="${esc(it.pamt)}"></label>` : ''}</div>
      <div class="row"><button class="btn primary" type="button" data-check>Check</button>
        <button class="btn small" type="button" data-hint="1" ${it.hints >= 1 ? 'disabled' : ''}>Hint · the method</button><button class="btn small" type="button" data-hint="2" ${it.hints >= 2 || it.hints < 1 ? 'disabled' : ''}>Hint · should vs was</button><button class="btn small" type="button" data-show>Show the solution</button></div>
      ${it.msg ? `<div class="msg warn">${it.msg}</div>` : ''}
      ${it.hints >= 1 ? `<div class="hint"><b>The 3-step method.</b> ① What should have been recorded? ② What was actually recorded or posted? ③ Rectify = ① − ②, account by account: cancel the wrong effect, give the missing one. If only one account is wrong, the error is one-sided — ${cs.stage === 1 ? 'before the trial balance, correct it by a note in that account' : 'the other side of the entry is the Suspense A/c'}. Profit changes only if an expense, income, purchases, sales or returns account is touched.</div>` : ''}
      ${it.hints >= 2 ? `<div class="hint"><b>This error.</b> ① Should have been: ${words(s.should)}. ② Was actually: ${words(s.done)}.</div>` : ''}
    </div></div>`;
  }

  /* ---------- after all errors ---------- */
  function finale() {
    if (!items.every(x => x.done)) return '';
    const all = cs.sols.flatMap(s => s.lines), fx = RX.apply(cs.wrong, all, {stage: cs.stage});
    let h = '<section class="panel"><h2>All rectified</h2>';
    if (cs.stage === 2) {
      const sus = -cs.wrong.tb.difference, posts = [];
      if (sus) posts.push({side: sus > 0 ? 'dr' : 'cr', amt: Math.abs(sus), particulars: `${sus > 0 ? 'To' : 'By'} Difference in Trial Balance`, k: 'x', date: ''});
      cs.sols.forEach((s, i) => s.lines.filter(l => l.acc === RX.SUSPENSE).forEach(l => { const o = s.lines.find(x => x.acc !== RX.SUSPENSE && x.side !== l.side) || s.lines.find(x => x.acc !== RX.SUSPENSE); posts.push({side: l.side, amt: l.amt, particulars: `${l.side === 'dr' ? 'To' : 'By'} ${L(o.acc)} (${ROMAN[i]})`, k: 'x', date: ''}); }));
      h += `<p class="note">The difference in the trial balance (${F(Math.abs(sus))}) was put to the Suspense A/c. Each one-sided error takes it back out. When all are rectified, the two sides are equal and the account closes.</p>${UI.ledgerT({title: 'Suspense Account', postings: posts, open: 0, lastDate: ''})}
        <div class="msg ${fx.suspense === 0 ? 'ok' : 'err'}">${fx.suspense === 0 ? '✓ The Suspense A/c is closed.' : '✗ The Suspense A/c does not close.'}</div>`;
    }
    h += `<div class="msg ${fx.agrees ? 'ok' : 'err'}">${fx.agrees ? `✓ After rectification the trial balance agrees${cs.stage === 2 ? ' without any Suspense A/c' : ''}: Dr ${F(fx.totalDr)} = Cr ${F(fx.totalCr)}.` : '✗ The trial balance still does not agree.'}</div>`;
    if (cs.npCorrect != null) {
      const ups = cs.sols.map((s, i) => [i, s.profit]).filter(([, p]) => p > 0), downs = cs.sols.map((s, i) => [i, s.profit]).filter(([, p]) => p < 0);
      const tu = ups.reduce((t, [, p]) => t + p, 0) + Math.max(cs.npBooks, 0), td = -downs.reduce((t, [, p]) => t + p, 0) + Math.max(-cs.npBooks, 0);
      h += `<h3>Statement showing the correct net profit</h3><div class="tw"><table><thead><tr><th>Item</th><th class="r">Increase (₹)</th><th class="r">Decrease (₹)</th></tr></thead><tbody>
        <tr><td>Net ${cs.npBooks >= 0 ? 'profit' : 'loss'} as per books (before rectification)</td><td class="r num">${cs.npBooks >= 0 ? F(cs.npBooks) : ''}</td><td class="r num">${cs.npBooks < 0 ? F(-cs.npBooks) : ''}</td></tr>
        ${[...ups, ...downs].sort((a, b) => a[0] - b[0]).map(([i, p]) => `<tr><td>(${ROMAN[i]}) ${esc(RX.describe(cs.base, cs.errs[i]))}</td><td class="r num">${p > 0 ? F(p) : ''}</td><td class="r num">${p < 0 ? F(-p) : ''}</td></tr>`).join('')}
        <tr class="tot"><td>Totals</td><td class="r num">${F(tu)}</td><td class="r num">${F(td)}</td></tr></tbody></table></div>
        <p class="dl1">Correct net ${cs.npCorrect >= 0 ? 'profit' : 'loss'} = ${F(tu)} − ${F(td)} = <b class="num">₹${F(Math.abs(cs.npCorrect))}</b> ${tu - td === cs.npCorrect ? '✓' : '✗'}</p>
        <p class="note">Errors that touch only personal or real accounts (customers, suppliers, cash, assets) or Suspense have no effect on profit.</p>`;
    }
    const last = st.mode === 'classic' && st.cur >= P.RECT_CASES.length - 1;
    return h + `<div class="row"><button class="btn primary" type="button" id="rxNext" ${last ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next set ▶' : 'New set ▶'}</button><button class="btn small" type="button" id="rxAgain">↺ Try this set again</button></div>${last ? '<div class="msg ok">That was the last classic set. Switch to <b>Endless sets</b> for as many more as you like.</div>' : ''}</section>`;
  }

  function render(el) {
    if (!cs) load();
    const W = cs.wrong.tb, sus = -W.difference, E = st.endless;
    const head = st.mode === 'classic'
      ? `<div class="dots">${P.RECT_CASES.map((x, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[x.id] != null ? ' s' + Math.min(3, Math.round(st.pts[x.id] / x.errs.length)) : ''}" data-set="${i}">${i + 1}</button>`).join('')}</div>`
      : `<div class="dmctl"><div class="seg" id="rxLevel">${Object.entries(LV).map(([id, l]) => `<button type="button" data-level="${id}" class="${st.level === id ? 'on' : ''}">${l.split(' — ')[0]}</button>`).join('')}</div>
          <span class="row"><button class="btn small" type="button" id="rxNew">🎲 New set</button><span class="note" id="rxScore">Sets solved ${E.solved} · ★ ${E.stars}</span></span></div>`;
    el.innerHTML = `
      <section class="panel hero2"><div class="eyebrow">Chapter 17 · Rectification of errors</div><h1>Rectification Lab</h1>
        <p class="note">Errors are corrected by passing entries — never by erasing. <b>Before the trial balance</b>: one-sided errors by a note in the account, two-sided errors by a journal entry. <b>After the trial balance</b>: every error by a journal entry; a one-sided error takes its missing side to the <b>Suspense A/c</b>. <a href="../../site/read/acc/ch17-detail.html" target="_blank" rel="noopener">Chapter 17 notes ↗</a></p></section>
      <section class="panel" id="rxSet"><div class="spread"><div><div class="eyebrow">${esc(cs.sub)}</div><h2>${esc(cs.title)}</h2></div>
          <div class="seg" id="rxMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">Classic sets</button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless sets</button></div></div>
        ${head}
        <div class="qbox"><p class="qtext">${esc(cs.who)} kept ${esc(UI.poss(cs.biz))} books. ${cs.stage === 1 ? 'These errors were found <b>before</b> the trial balance was prepared.' : `The trial balance did not agree (debit ${F(W.totalDr)}, credit ${F(W.totalCr)}); the difference of <b>${F(Math.abs(sus))}</b> was put to a <b>Suspense Account</b> (${sus > 0 ? 'debit' : 'credit'} side). Later these errors were found.`} Rectify them.${cs.npBooks != null && cs.stage === 2 ? ` Net ${cs.npBooks >= 0 ? 'profit' : 'loss'} before rectification: ₹${F(Math.abs(cs.npBooks))}.` : ''}</p></div>
        <div class="rlist" id="rxList">${cs.errs.map((_, i) => itemHTML(i)).join('')}</div>
        <p class="note">${items.filter(x => x.done).length} of ${items.length} done.</p></section>
      ${finale()}`;
    wire(el);
  }

  function wire(el) {
    $('#rxMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    el.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { st.cur = +b.dataset.set; load(); render(el); });
    if ($('#rxLevel')) $('#rxLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#rxNew')) $('#rxNew').onclick = () => { st.seed += 1; load(); render(el); };
    if ($('#rxNext')) $('#rxNext').onclick = () => { if (st.mode === 'classic') st.cur += 1; else st.seed += 1; load(); render(el); $('#rxSet').scrollIntoView({block: 'start'}); };
    if ($('#rxAgain')) $('#rxAgain').onclick = () => { load(); render(el); };
    el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { const i = +b.dataset.open; open = open === i ? -1 : i; render(el); });
    const box = el.querySelector('.rcard.on:not(.fin)'); if (!box) return;
    const i = open, it = items[i];
    box.querySelector('[data-q=kind]').onchange = e => { it.kind = e.target.value; };
    box.querySelectorAll('[data-q=sided] [data-v]').forEach(b => b.onclick = () => { it.sided = b.dataset.v; render(el); });
    box.querySelectorAll('[data-q=pdir] [data-v]').forEach(b => b.onclick = () => { it.pdir = b.dataset.v; render(el); });
    const pa = box.querySelector('[data-q=pamt]'); if (pa) pa.oninput = e => { it.pamt = e.target.value; };
    box.querySelectorAll('.erow').forEach(row => {
      const k = +row.dataset.row, r = it.rows[k];
      row.querySelector('[data-f=acc]').onchange = e => { r.acc = e.target.value; };
      row.querySelectorAll('[data-f=side] [data-v]').forEach(b => b.onclick = () => { r.side = b.dataset.v; render(el); });
      row.querySelector('[data-f=amt]').oninput = e => { r.amt = e.target.value; };
      const del = row.querySelector('[data-del]'); if (del) del.onclick = () => { it.rows.splice(k, 1); render(el); };
    });
    box.querySelector('[data-add]').onclick = () => { it.rows.push({acc: '', side: '', amt: ''}); render(el); };
    box.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { it.hints = Math.max(it.hints, +b.dataset.hint); render(el); });
    const sh = box.querySelector('[data-show]'); if (sh) sh.onclick = () => finish(el, i, true);
    box.querySelector('[data-check]').onclick = () => {
      const s = cs.sols[i];
      if (!it.kind || !it.sided || !it.pdir) { it.msg = 'Answer all three parts first.'; return render(el); }
      let rows; try { rows = it.rows.filter(r => r.acc || r.amt || r.side).map(r => ({acc: r.acc, side: r.side, amt: r.amt === '' ? 0 : AU.money.rs(r.amt)})); } catch (e) { it.msg = 'Write each amount in rupees.'; return render(el); }
      const c = RX.check(cs.base, cs.errs[i], cs.stage, rows);
      let pAmt = 0; try { pAmt = it.pdir === 'none' ? 0 : AU.money.rs(it.pamt || '0'); } catch (e) { pAmt = -1; }
      const want = s.profit, pOK = it.pdir === 'none' ? want === 0 : (it.pdir === 'up' ? want > 0 : want < 0) && pAmt === Math.abs(want);
      const ok = {kind: it.kind === s.kind && it.sided === s.sided, entry: c.ok, profit: pOK};
      if (!it.tried) { it.first = ok; it.tried = true; }
      if (ok.kind && ok.entry && ok.profit) return finish(el, i, false);
      it.msg = [ok.kind ? '' : 'The kind of error (or one-/two-sided) is not right yet.', ok.entry ? '' : esc(c.why || ''), ok.profit ? '' : 'The effect on profit is not right yet: does the entry touch an expense, income, purchases, sales or returns account?'].filter(Boolean).join(' ');
      render(el);
    };
  }
  function finish(el, i, gaveUp) {
    const it = items[i], f = it.first || {};
    it.got = gaveUp ? 0 : Math.max(0, (f.kind ? 1 : 0) + (f.entry ? 1 : 0) + (f.profit ? 1 : 0) - it.hints);
    it.done = true; it.msg = '';
    const next = items.findIndex(x => !x.done); open = next;
    if (next < 0) {
      const total = items.reduce((t, x) => t + x.got, 0);
      if (st.mode === 'classic') st.pts[cs.key] = Math.max(st.pts[cs.key] || 0, total);
      else { st.endless.solved += 1; st.endless.stars += total; }
      save();
    }
    render(el);
    const target = next < 0 ? el.querySelector('#rxSet + section') : el.querySelector('.rcard.on');
    if (target) target.scrollIntoView({block: 'nearest'});
  }

  UI.route('rectify', {title: 'Rectification', icon: '✓', render});
})();
