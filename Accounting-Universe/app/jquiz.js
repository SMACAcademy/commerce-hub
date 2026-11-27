/* Accounting Universe — "Write the entry": an endless journal-entry quiz (Chapter 8), a tab of the Journal & Ledger page.
   A running business of the chosen theme gives the next transaction (AU.gen.extend, topic 'journal': cash and credit
   dealings, discounts, contra entries, drawings in goods, loans); the learner writes the entry line by line (account,
   Dr/Cr, amount). It is judged by the net amount on each side of each account, so a compound entry may be split or joined.
   Hints: the accounts involved, then which side each goes. "Show the answer" is always there and gives the entry with the
   reason for every line. The transaction is recorded when the learner moves on, so each question fits the books so far. */
(() => {
  'use strict';
  const {esc, F, $} = UI, KEY = 'au:jq', TH = () => AU.gen.THEMES.find(t => t.id === st.theme) || AU.gen.THEMES[0];
  const Z0 = {theme: 'stationery', seed: 1, n: 0, right: 0, streak: 0, best: 0};
  let st = Object.assign({}, Z0, UI.store.get(KEY, {}));
  const save = () => UI.store.set(KEY, st);
  let qb = null;
  try { const j = UI.store.get('au:jq:biz', null); if (j) qb = AU.Business.fromJSON(j); } catch (e) { qb = null; }
  let q = null, rows = [], hints = 0, tried = false, firstOK = null, done = false, shown = false, msg = '', marks = null;
  const BASE = ['cash', 'bank', 'capital', 'drawings', 'purchases', 'purchasesReturn', 'sales', 'salesReturn', 'furniture', 'machinery', 'computers', 'vehicles', 'bankLoan',
    'rent', 'salary', 'wages', 'electricity', 'insurance', 'advertisement', 'interestOnLoan', 'discountAllowed', 'discountReceived', 'commission', 'interestReceived', 'rentReceived'];

  function next() {
    const th = TH(), spec = () => ({topic: 'journal', seed: st.seed, theme: th.id});
    if (!qb || qb.name !== th.name || qb.active.length >= 40) { if (qb && qb.name === th.name) st.seed += 1; qb = new AU.Business({name: th.name, owner: 'Owner'}); }
    let mv = AU.gen.extend(qb, spec());
    if (!mv) { st.seed += 1; qb = new AU.Business({name: th.name, owner: 'Owner'}); mv = AU.gen.extend(qb, spec()); }
    const f = qb.fork(qb.name), r = f.add(mv.action, mv.params, {date: mv.date}), tr = AU.trace.txn(f, r.txn.id);
    const parties = [...th.suppliers, ...th.customers, th.vendor].map(n => AU.accounts.party(n));
    const opts = [...new Set([...BASE, ...tr.lines.map(l => l.acc), ...parties])].map(id => [id, AU.accounts.get(id).name]).sort((a, b) => a[1].localeCompare(b[1]));
    q = {mv, tr, text: AU.gen.say(mv).replace(/\.?$/, '.'), opts};
    rows = [{acc: '', side: 'dr', amt: ''}, {acc: '', side: 'cr', amt: ''}]; hints = 0; tried = false; firstOK = null; done = false; shown = false; msg = ''; marks = null;
    UI.store.set('au:jq:biz', qb.toJSON()); save();
  }
  /** net debit (+) / credit (−) per account */
  const net = lines => { const m = new Map(); lines.forEach(l => m.set(l.acc, (m.get(l.acc) || 0) + (l.side === 'dr' ? l.amt : -l.amt))); [...m].forEach(([k, v]) => { if (!v) m.delete(k); }); return m; };
  function judge() {
    const want = net(q.tr.je.lines), got = [];
    for (const r of rows) {
      if (!r.acc && !r.amt) continue;
      let a = null; try { a = AU.money.rs(String(r.amt).replace(/[^\d.]/g, '')); } catch (e) { a = null; }
      if (!r.acc || !a) return {ok: false, why: 'Every line needs an account and an amount.'};
      got.push({acc: r.acc, side: r.side, amt: a});
    }
    const have = net(got), ok = want.size === have.size && [...want].every(([k, v]) => have.get(k) === v);
    marks = rows.map(r => { if (!r.acc) return null; const w = want.get(r.acc); return w != null && Math.sign(w) === (r.side === 'dr' ? 1 : -1); });
    const dr = got.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0), cr = got.filter(l => l.side === 'cr').reduce((s, l) => s + l.amt, 0);
    if (ok) return {ok};
    const missing = [...want.keys()].filter(k => !have.has(k)).length, extra = [...have.keys()].filter(k => !want.has(k)).length;
    return {ok: false, why: `${dr !== cr ? `Debits (${F(dr)}) and credits (${F(cr)}) are not equal. ` : ''}${missing ? `${missing} account${missing > 1 ? 's are' : ' is'} missing. ` : ''}${extra ? `${extra} account${extra > 1 ? 's do' : ' does'} not belong in this entry. ` : ''}${!missing && !extra ? 'The accounts are right — look again at the sides and the amounts. ' : ''}Lines marked in red are on the wrong side or do not belong.`};
  }

  function body() {
    const tr = q.tr, je = tr.je, th = TH();
    const line = (r, i) => `<div class="erow">
        <select data-r="${i}" data-k="acc" class="${marks && marks[i] != null ? (marks[i] ? 'good' : 'bad') : ''}" ${done ? 'disabled' : ''}><option value="">account…</option>${q.opts.map(([id, n]) => `<option value="${esc(id)}" ${r.acc === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <div class="seg sm" data-r="${i}" data-k="side">${[['dr', 'Dr'], ['cr', 'Cr']].map(([v, l]) => `<button type="button" data-v="${v}" class="${r.side === v ? 'on' : ''}" ${done ? 'disabled' : ''}>${l}</button>`).join('')}</div>
        <input data-r="${i}" data-k="amt" inputmode="decimal" placeholder="₹" value="${esc(r.amt)}" ${done ? 'disabled' : ''}>${rows.length > 2 && !done ? `<button class="btn small" type="button" data-del="${i}" aria-label="Remove line">✕</button>` : '<span></span>'}</div>`;
    const why = tr.lines.map(l => `<li><b>${esc(l.label)} — ${l.side === 'dr' ? 'Debit' : 'Credit'} ${F(l.amt)}</b><span>${esc(l.rule.cls)} account: “${esc(l.rule.rule)}” → ${esc(l.rule.why)}.</span><span class="mod">Modern rule: ${esc(l.effect.text)} → ${l.side === 'dr' ? 'debit' : 'credit'}.</span></li>`).join('');
    return `<section class="panel" id="jqBox"><div class="spread"><div><div class="eyebrow">Write the entry · ${esc(th.name)} · question ${st.n + 1}</div><h2>Journalise this transaction</h2></div>
        <span class="chip" id="jqScore">Answered ${st.n} · right first time ${st.right} · streak ${st.streak} · best ${st.best}</span></div>
      <div class="row"><label class="note">Business <select id="jqTheme">${AU.gen.THEMES.map(t => `<option value="${t.id}" ${t.id === st.theme ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label><span class="note">Each question carries on the same business, so earlier dealings (a supplier owed, a loan taken) come back.</span></div>
      <div class="qbox"><span class="qdate">${esc(je.date)}</span><p class="qtext" id="jqQ">${esc(q.text)}</p></div>
      <div class="dstep${done ? ' ok' : ' cur'}"><h4>Your entry <span class="note">— one account per line; a compound entry has more lines</span></h4>
        <div class="erows${tried && !done ? ' bad' : done && !shown ? ' good' : ''}">${rows.map(line).join('')}</div>
        ${done ? '' : `<div class="row"><button class="btn small" type="button" id="jqAdd">+ line</button></div>
        <div class="row"><button class="btn primary" type="button" id="jqCheck">Check</button><button class="btn small" type="button" data-hint="1" ${hints >= 1 ? 'disabled' : ''}>Hint · the accounts</button><button class="btn small" type="button" data-hint="2" ${hints < 1 || hints >= 2 ? 'disabled' : ''}>Hint · the sides</button><button class="btn small" type="button" id="jqShow">Show the answer</button></div>`}
        ${msg ? `<div class="msg ${done ? 'ok' : 'warn'}">${msg}</div>` : ''}
        ${hints >= 1 && !done ? `<div class="hint"><b>Accounts involved:</b> ${tr.lines.map(l => esc(l.label)).join(', ')}.</div>` : ''}
        ${hints >= 2 && !done ? `<div class="hint"><b>Sides:</b> ${tr.lines.map(l => `${esc(l.label)} — ${l.side === 'dr' ? 'debit' : 'credit'} (${esc(l.rule.rule.toLowerCase())})`).join('; ')}.</div>` : ''}</div>
      ${done ? `<div class="dstep cur"><h4>The entry</h4>${UI.journal([je])}<ul class="whyl">${why}</ul>
        ${shown ? '<p class="note">You looked at the answer — this one does not count as right first time. Read the reasons, then carry on.</p>' : ''}
        <div class="row"><button class="btn primary" type="button" id="jqNext">Next transaction ▶</button></div></div>` : ''}
    </section>`;
  }
  function score(right) { st.n += 1; if (right) { st.right += 1; st.streak += 1; st.best = Math.max(st.best, st.streak); } else st.streak = 0; save(); }

  UI.jquiz = (el, head, after) => {
    if (!q) next();
    el.innerHTML = head + body();
    if (after) after();   // the page wires its own header (tabs)
    const re = () => UI.jquiz(el, head, after);
    $('#jqTheme').onchange = e => { st = Object.assign({}, Z0, {theme: e.target.value, best: st.best}); qb = null; next(); re(); };
    el.querySelectorAll('select[data-k=acc]').forEach(s => s.onchange = () => { rows[+s.dataset.r].acc = s.value; });
    el.querySelectorAll('input[data-k=amt]').forEach(i => i.oninput = () => { rows[+i.dataset.r].amt = i.value; });
    el.querySelectorAll('.seg[data-k=side]').forEach(sg => sg.onclick = e => { const b = e.target.closest('[data-v]'); if (b && !done) { rows[+sg.dataset.r].side = b.dataset.v; re(); } });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { rows.splice(+b.dataset.del, 1); marks = null; re(); });
    if ($('#jqAdd')) $('#jqAdd').onclick = () => { rows.push({acc: '', side: 'cr', amt: ''}); marks = null; re(); };
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { hints = Math.max(hints, +b.dataset.hint); re(); });
    if ($('#jqCheck')) $('#jqCheck').onclick = () => {
      const j = judge();
      if (j.ok) { const first = !tried && !hints; score(first); done = true; msg = first ? 'Right first time.' : `Right${hints ? ' (with a hint)' : ''}.`; return re(); }
      tried = true; msg = j.why; re();
    };
    if ($('#jqShow')) $('#jqShow').onclick = () => {
      rows = q.tr.je.lines.map(l => ({acc: l.acc, side: l.side, amt: String(l.amt / 100)})); marks = null;
      score(false); done = true; shown = true; msg = ''; re();
    };
    if ($('#jqNext')) $('#jqNext').onclick = () => { qb.add(q.mv.action, q.mv.params, {date: q.mv.date}); next(); re(); $('#jqBox').scrollIntoView({block: 'start'}); };
  };
  UI.jquizState = () => ({q, st});   // for tests
})();
