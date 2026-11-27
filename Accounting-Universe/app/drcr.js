/* Accounting Universe — Debit & Credit Laboratory (brief §6).
   20 transactions, easy → tricky. For each: (1) which accounts are involved? (2) for each account: personal / real /
   nominal, and debit or credit? (3) the entry is animated into T-accounts with the golden rule and the modern rule.
   The right answer always comes from the engine (AU.packs.class11.drcrRun). Up to 3 stars per transaction. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, KEY = 'au:drcr';
  const accId = x => (x[0] === '@' ? AU.accounts.party(x.slice(1)) : x);
  const CHIPS = P.DRCR_ACCOUNTS.map(accId);
  const nm = id => AU.accounts.get(id).name;
  const CLS = [['personal', 'Personal'], ['real', 'Real'], ['nominal', 'Nominal']];
  /* Modern (equation) rules: the type of account, whether it increases or decreases, and so the side.
     Debit-type accounts (assets, expenses, drawings) increase on the debit side; the others increase on the credit side. */
  const MT = [['asset', 'Asset'], ['liability', 'Liability'], ['capital', 'Capital'], ['drawings', 'Drawings'], ['revenue', 'Revenue / gain'], ['expense', 'Expense / loss']];
  const DEBIT_T = new Set(['asset', 'expense', 'drawings']);
  const lineOf = id => ans.tr.lines.find(l => l.acc === id);
  /** the types a learner may rightly give: a party is an asset (debtor) or a liability (creditor) by its balance; a return account
      is a reduction of its partner (Purchases Return: less expense, or a gain); drawings may be read as a fall in capital */
  function modTypes(id) {
    const a = AU.accounts.get(id), l = lineOf(id);
    if (a.type === 'party') return /creditor/.test(l.effect.text) ? ['liability'] : ['asset'];
    if (a.contra) return a.type === 'expense' ? ['expense', 'revenue'] : ['revenue', 'expense'];
    if (a.type === 'drawings') return ['drawings', 'capital'];
    return [a.type];
  }
  const chgOf = (type, side) => (DEBIT_T.has(type) === (side === 'dr') ? 'inc' : 'dec');
  const okMod = (id, r) => !!r.type && modTypes(id).includes(r.type) && r.chg === chgOf(r.type, sideOf(id));
  const modern = () => st.rules === 'modern';
  const Q0 = {theme: 'sweets', seed: 1, n: 0, right: 0, streak: 0, best: 0};
  let st = Object.assign({stars: {}, cur: 0, mode: 'classic'}, UI.store.get(KEY, {}));
  st.q = Object.assign({}, Q0, st.q);
  const save = () => UI.store.set(KEY, st);
  let q = null, ans = null, ph = 'acc', picked = new Set(), tries = 0, rows = {}, first = {}, fb = '', chips = CHIPS, shown = false;
  /* Endless quiz: a running business of the chosen theme; each question is its next transaction (AU.gen.extend), asked on a
     copy first and recorded when the learner moves on, so the books always have what the next question needs. */
  let qb = null;
  try { const j = UI.store.get('au:drcr:biz', null); if (j) qb = AU.Business.fromJSON(j); } catch (e) { qb = null; }
  const TH = () => AU.gen.THEMES.find(t => t.id === st.q.theme) || AU.gen.THEMES[0];
  const EXTRA = ['computers', 'vehicles', 'wages', 'electricity', 'insurance', 'advertisement', 'interestReceived', 'rentReceived'];
  function loadGen() {
    const th = TH(), spec = () => ({topic: 'drcr', seed: st.q.seed, theme: th.id});
    if (!qb || qb.name !== th.name || qb.active.length >= 40) { if (qb && qb.name === th.name) st.q.seed += 1; qb = new AU.Business({name: th.name, owner: 'Owner'}); }
    let mv = AU.gen.extend(qb, spec());
    if (!mv) { st.q.seed += 1; qb = new AU.Business({name: th.name, owner: 'Owner'}); mv = AU.gen.extend(qb, spec()); }
    const f = qb.fork(qb.name), r = f.add(mv.action, mv.params, {date: mv.date}), tr = AU.trace.txn(f, r.txn.id);
    q = {id: 'gen', level: 0, text: AU.gen.say(mv).replace(/\.?$/, '.'), mv};
    ans = {tr, je: tr.je, accs: tr.lines.map(l => l.acc), books: tr.after};
    const parties = [...th.suppliers.slice(0, 2), ...th.customers.slice(0, 2), th.vendor].map(n => AU.accounts.party(n));
    chips = [...new Set([...CHIPS.filter(id => !id.startsWith('p:')), ...EXTRA, ...ans.accs, ...parties])];
    ph = 'acc'; picked = new Set(); tries = 0; rows = {}; first = {}; fb = ''; shown = false;
    UI.store.set('au:drcr:biz', qb.toJSON()); save();
  }

  function load(i) {
    st.cur = Math.max(0, Math.min(P.DRCR.length - 1, i)); save();
    q = P.DRCR[st.cur];
    const {biz, r} = P.drcrRun(q), tr = AU.trace.txn(biz, r.txn.id);
    ans = {tr, je: tr.je, accs: tr.lines.map(l => l.acc), books: tr.after};
    ph = 'acc'; picked = new Set(); tries = 0; rows = {}; first = {}; fb = ''; chips = CHIPS; shown = false;
  }
  const okCls = (acc, c) => { const a = AU.accounts.get(acc); return a.trad === c || (a.pk === 'goods' && c === 'nominal'); };
  const sideOf = acc => ans.tr.lines.find(l => l.acc === acc).side;
  const totalStars = () => Object.values(st.stars).reduce((s, v) => s + v, 0);

  function intro() {
    const d = $('details.theory'), open = d ? d.open : !totalStars();   // keep it as the learner left it
    return `<details class="panel theory" ${open ? 'open' : ''}><summary><b>Debit and credit in two minutes</b> <span class="note">— double entry, the golden rules, the modern rules</span></summary>
      <div class="grid4">
        <div><h4>Double entry</h4><p class="note">Every transaction has two sides: something is received and something is given. One account is <b>debited</b> (left side), another is <b>credited</b> (right side), and the totals are always equal.</p></div>
        <div><h4>Traditional (golden) rules</h4><table class="mini"><tbody>
          <tr><td><b>Personal</b><br><span class="note">people, firms, banks, the owner</span></td><td>Debit the receiver, credit the giver</td></tr>
          <tr><td><b>Real</b><br><span class="note">cash, property, goods</span></td><td>Debit what comes in, credit what goes out</td></tr>
          <tr><td><b>Nominal</b><br><span class="note">expenses, losses, incomes, gains</span></td><td>Debit all expenses and losses, credit all incomes and gains</td></tr></tbody></table></div>
        <div><h4>Modern (equation) rules</h4><table class="mini"><thead><tr><th></th><th>Increase</th><th>Decrease</th></tr></thead><tbody>
          <tr><td>Assets</td><td>Debit</td><td>Credit</td></tr><tr><td>Expenses &amp; losses</td><td>Debit</td><td>Credit</td></tr><tr><td>Drawings</td><td>Debit</td><td>Credit</td></tr>
          <tr><td>Liabilities</td><td>Credit</td><td>Debit</td></tr><tr><td>Capital</td><td>Credit</td><td>Debit</td></tr><tr><td>Revenue &amp; gains</td><td>Credit</td><td>Debit</td></tr></tbody></table></div>
        <div><h4>How they connect</h4><p class="note">Real accounts are mostly assets. Personal accounts are people: a debtor is an asset; a creditor, a lender or the owner is a liability or capital. Nominal accounts are expenses and incomes. Both approaches always give the same debit and credit. Your notes treat the goods accounts (Purchases, Sales and their returns) as real; some books call them nominal — the entry is the same. <a href="../../${esc(P.notes.drcr)}" target="_blank" rel="noopener">Chapter 6 notes ↗</a></p></div>
      </div></details>`;
  }

  function render(el) {
    if (st.mode === 'endless') { if (!q || q.id !== 'gen') loadGen(); } else if (!q || q !== P.DRCR[st.cur]) load(st.cur);
    const lv = q.level, n = P.DRCR.length, Z = st.q;
    const rulesSeg = `<div class="seg" id="dcRules" title="Which rules to answer with">${[['trad', 'Traditional rules'], ['modern', 'Modern rules']].map(([v, l]) => `<button type="button" data-r="${v}" class="${(st.rules || 'trad') === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const modes = `<div class="seg" id="dcMode"><button type="button" data-m="classic" class="${st.mode === 'classic' ? 'on' : ''}">20 classic</button><button type="button" data-m="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless quiz</button></div>`;
    if (st.mode === 'endless') {
      el.innerHTML = `${intro()}
      <section class="panel"><div class="spread"><div><div class="eyebrow">Endless quiz · ${esc(TH().name)} · question ${Z.n + 1}</div><h2>Which accounts — debit or credit?</h2></div><span class="row">${rulesSeg}${modes}</span></div>
        <div class="row dcq"><label class="note">Business <select id="dcTheme">${AU.gen.THEMES.map(t => `<option value="${t.id}" ${t.id === Z.theme ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
          <span class="chip" id="dcScore">Answered ${Z.n} · all right ${Z.right} · streak ${Z.streak} · best ${Z.best}</span></div>
        <div class="qbox"><span class="qdate">${esc(ans.je.date)}</span><p class="qtext" id="dcQ">${esc(q.text)}</p></div>
        <div id="dcStep"></div></section>`;
      $('#dcMode').onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m !== st.mode) { st.mode = b.dataset.m; q = null; save(); render(el); } };
      $('#dcTheme').onchange = e => { st.q = Object.assign({}, Q0, {theme: e.target.value, best: Z.best}); qb = null; q = null; save(); render(el); };
      wireRules(el); return step(el);
    }
    const dots = P.DRCR.map((x, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.stars[x.id] != null ? ' s' + st.stars[x.id] : ''}" data-q="${i}" title="Transaction ${i + 1}${st.stars[x.id] != null ? ` — ${st.stars[x.id]} star${st.stars[x.id] === 1 ? '' : 's'}` : ''}">${i + 1}</button>`).join('');
    el.innerHTML = `${intro()}
      <section class="panel"><div class="spread"><div><div class="eyebrow">Level ${lv} of 4 · ${esc(P.DRCR_LEVELS[lv - 1])}</div><h2>Transaction ${st.cur + 1} of ${n}</h2></div>
        <span class="row"><span class="chip" id="dcStars">★ ${totalStars()} / ${n * 3}</span>${rulesSeg}${modes}</span></div>
        <div class="dots" id="dcDots">${dots}</div>
        <div class="qbox"><span class="qdate">${esc(ans.je.date)}</span><p class="qtext" id="dcQ">${esc(q.text)}</p></div>
        <div id="dcStep"></div></section>`;
    $('#dcDots').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { load(+b.dataset.q); render(el); } };
    $('#dcMode').onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m !== st.mode) { st.mode = b.dataset.m; q = null; save(); render(el); } };
    wireRules(el);
    step(el);
  }

  /** switching the rules keeps the question; the step-2 answers start again in the new form */
  function wireRules(el) {
    const flip = e => { const b = e.target.closest('[data-r]'); if (!b || b.dataset.r === (st.rules || 'trad')) return; st.rules = b.dataset.r; save();
      if (ph === 'rows') { rows = {}; fb = ''; first.rowsTried = false; delete first.cls; delete first.side; } render(el); };
    $('#dcRules').onclick = flip;
    el.querySelectorAll('[data-rules]').forEach(x => { x.onclick = flip; });
  }
  /** a step-2 row as shown: once the question is answered, whatever the other method needs is filled in with the right answer */
  function view(id) {
    const r = rows[id] || {};
    if (ph !== 'done') return r;
    const t = modTypes(id)[0], side = sideOf(id);
    return Object.assign({cls: AU.accounts.get(id).trad, type: t, chg: chgOf(t, side), side}, r, r.type ? {} : {type: t, chg: chgOf(t, side)}, r.cls ? {} : {cls: AU.accounts.get(id).trad}, {checked: true});
  }
  function step(el) {
    const box = $('#dcStep');
    const done = ph === 'done';
    let h = `<div class="dstep${ph === 'acc' ? ' cur' : ' ok'}"><h4>1 · Which accounts are involved?</h4><p class="note">Pick every account this transaction touches (at least two).</p>
      <div class="pick" id="dcPick">${chips.map(id => `<button type="button" data-a="${esc(id)}" class="${picked.has(id) ? 'sel' : ''}${ph !== 'acc' && ans.accs.includes(id) ? ' right' : ''}" ${ph !== 'acc' ? 'disabled' : ''}>${esc(nm(id))}</button>`).join('')}</div>
      ${ph === 'acc' ? `<div class="row"><button class="btn primary" type="button" id="dcCheck1">Check</button><button class="btn small" type="button" id="dcShow1">Show the answer</button></div>` : ''}
      ${ph === 'acc' && fb ? `<div class="msg warn">${fb}</div>` : ''}</div>`;
    if (ph !== 'acc') {
      const order = chips.filter(id => ans.accs.includes(id));
      const segs = (id, r, chk) => modern()
        ? `<div class="seg sm" data-k="type" data-id="${esc(id)}">${MT.map(([c, l]) => `<button type="button" class="${r.type === c ? 'on' : ''}${chk && r.type === c ? (modTypes(id).includes(c) ? ' good' : ' bad') : ''}" data-v="${c}" ${done ? 'disabled' : ''}>${l}</button>`).join('')}</div>
           <div class="seg sm" data-k="chg" data-id="${esc(id)}">${[['inc', 'Increases'], ['dec', 'Decreases']].map(([c, l]) => `<button type="button" class="${r.chg === c ? 'on' : ''}${chk && r.chg === c ? (okMod(id, r) || (!modTypes(id).includes(r.type) && c === chgOf(modTypes(id)[0], sideOf(id))) ? ' good' : ' bad') : ''}" data-v="${c}" ${done ? 'disabled' : ''}>${l}</button>`).join('')}</div>`
        : `<div class="seg sm" data-k="cls" data-id="${esc(id)}">${CLS.map(([c, l]) => `<button type="button" class="${r.cls === c ? 'on' : ''}${chk && r.cls === c ? (okCls(id, c) ? ' good' : ' bad') : ''}" data-v="${c}" ${done ? 'disabled' : ''}>${l}</button>`).join('')}</div>`;
      const switchHTML = `<div class="seg sm dcrules" data-rules>${[['trad', 'Traditional (golden) rules'], ['modern', 'Modern (equation) rules']].map(([v, l]) => `<button type="button" data-r="${v}" class="${(st.rules || 'trad') === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
      h += `<div class="dstep${ph === 'rows' ? ' cur' : ' ok'}"><div class="spread"><h4>2 · ${modern() ? 'What type of account — does it increase or decrease — and so which side?' : 'What kind of account (personal, real, nominal), and which side?'}</h4>${switchHTML}</div>
        ${done ? `<p class="note">The answer by ${modern() ? 'the modern rules' : 'the traditional rules'} — flip the switch to see it by the ${modern() ? 'traditional' : 'modern'} rules. Both give the same debit and credit.</p>` : ''}
        <div class="dctab${modern() ? ' mod' : ''}">${order.map(id => { const r = view(id), chk = r.checked; return `<div class="dcr">
          <b>${esc(AU.accounts.label(id))}</b>
          ${segs(id, r, chk)}
          <div class="seg sm" data-k="side" data-id="${esc(id)}">${[['dr', 'Debit'], ['cr', 'Credit']].map(([c, l]) => `<button type="button" class="${r.side === c ? 'on' : ''}${chk && r.side === c ? (sideOf(id) === c ? ' good' : ' bad') : ''}" data-v="${c}" ${done ? 'disabled' : ''}>${l}</button>`).join('')}</div></div>`; }).join('')}</div>
        ${ph === 'rows' ? `<div class="row"><button class="btn primary" type="button" id="dcCheck2">Check</button><button class="btn small" type="button" id="dcShow2">Show the answer</button></div>${fb ? `<div class="msg warn">${fb}</div>` : ''}` : ''}</div>`;
    }
    if (done) h += result();
    box.innerHTML = h;
    box.querySelectorAll('[data-rules]').forEach(x => { x.onclick = e => { const b = e.target.closest('[data-r]'); if (!b || b.dataset.r === (st.rules || 'trad')) return; st.rules = b.dataset.r; save();
      if (ph === 'rows') { rows = {}; fb = ''; first.rowsTried = false; delete first.cls; delete first.side; } render(el); }; });
    // wiring
    if (ph === 'acc') {
      $('#dcPick').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const id = b.dataset.a; picked.has(id) ? picked.delete(id) : picked.add(id); b.classList.toggle('sel'); };
      $('#dcCheck1').onclick = () => {
        const want = new Set(ans.accs), right = [...picked].filter(x => want.has(x)).length, extra = picked.size - right, miss = want.size - right;
        if (picked.size < 2) { fb = 'Every transaction touches at least two accounts (dual aspect). Pick them all, then check.'; return step(el); }
        if (!extra && !miss) { if (!('acc' in first)) first.acc = true; ph = 'rows'; fb = ''; return step(el); }
        first.acc = false; tries++;
        fb = `${right} of your ${picked.size} pick${picked.size === 1 ? ' is' : 's are'} right.${extra ? ' At least one account you picked is not touched by this transaction.' : ''}${miss ? ` ${miss === 1 ? 'One account is' : miss + ' accounts are'} missing.` : ''} Ask: what comes in, what goes out, who gives, who receives?`;
        step(el);
      };
      if ($('#dcShow1')) $('#dcShow1').onclick = () => { first.acc = false; shown = true; picked = new Set(ans.accs); ph = 'rows'; fb = ''; step(el); };
    } else if (ph === 'rows') {
      box.querySelectorAll('.seg[data-k]').forEach(sg => sg.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const id = sg.dataset.id; rows[id] = Object.assign({}, rows[id], {[sg.dataset.k]: b.dataset.v, checked: false}); step(el); });
      $('#dcCheck2').onclick = () => {
        const ids = ans.accs;
        if (ids.some(id => !rows[id] || !rows[id].side || (modern() ? !rows[id].type || !rows[id].chg : !rows[id].cls))) { fb = modern() ? 'For every row choose the type, increase or decrease, and the side.' : 'Choose the kind of account and the side for every row.'; return step(el); }
        const clsOK = ids.every(id => (modern() ? okMod(id, rows[id]) : okCls(id, rows[id].cls))), sideOK = ids.every(id => rows[id].side === sideOf(id));
        if (!first.rowsTried) { first.cls = clsOK; first.side = sideOK; first.rowsTried = true; }
        ids.forEach(id => { rows[id].checked = true; });
        if (clsOK && sideOK) return finish(el);
        const dr = ans.tr.lines.filter(l => l.side === 'dr').length, cr = ans.tr.lines.length - dr;
        fb = `${clsOK ? (modern() ? 'The types and changes are right.' : 'The kinds of account are right.') : modern() ? 'Look again at the type or the change marked in red: is it an asset, a liability, capital, a revenue or an expense — and does it go up or down?' : 'Look again at the kind of account marked in red.'} ${sideOK ? 'The sides are right.' : `Look again at the side marked in red — this entry has ${dr} debit${dr > 1 ? 's' : ''} and ${cr} credit${cr > 1 ? 's' : ''}.`}`;
        step(el);
      };
      if ($('#dcShow2')) $('#dcShow2').onclick = () => { first.cls = first.cls && first.rowsTried; first.side = first.side && first.rowsTried; shown = true; ans.accs.forEach(id => { const t = modTypes(id)[0]; rows[id] = {cls: AU.accounts.get(id).trad, type: t, chg: chgOf(t, sideOf(id)), side: sideOf(id), checked: true}; }); finish(el); };
    } else {
      $('#dcNext').onclick = () => {
        if (st.mode === 'endless') { qb.add(q.mv.action, q.mv.params, {date: q.mv.date}); loadGen(); render(el); $('#view').scrollIntoView({block: 'start'}); return; }
        if (st.cur < P.DRCR.length - 1) { load(st.cur + 1); render(el); $('#view').scrollIntoView({block: 'start'}); } else { st.mode = 'endless'; q = null; save(); render(el); }
      };
      if ($('#dcAgain')) $('#dcAgain').onclick = () => { load(st.cur); render(el); };
      animate(box);
    }
  }

  function finish(el) {
    const s = (first.acc ? 1 : 0) + (first.cls ? 1 : 0) + (first.side ? 1 : 0);
    if (st.mode === 'endless') { const Z = st.q; Z.n += 1; if (s === 3) { Z.right += 1; Z.streak += 1; Z.best = Math.max(Z.best, Z.streak); } else Z.streak = 0; save(); }
    else { st.stars[q.id] = Math.max(st.stars[q.id] || 0, s); save(); }
    ph = 'done'; fb = ''; first.got = s;
    render(el);
  }

  function result() {
    const tr = ans.tr, total = tr.lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0);
    const taccs = tr.lines.map(l => {
      const p = tr.postings.find(x => x.acc === l.acc).rows;
      const cell = side => p.filter(x => x.side === side).map(x => `<div class="post ${side}"><span>${esc(x.particulars)}</span><b class="num">${F(x.amt)}</b></div>`).join('');
      return `<div class="tbox"><div class="th"><span>Dr.</span><b>${esc(UI.accTitle(l.acc))}</b><span>Cr.</span></div><div class="tb2"><div>${cell('dr')}</div><div>${cell('cr')}</div></div></div>`;
    }).join('');
    const trad = l => `<span>${esc(l.rule.cls)} account: “${esc(l.rule.rule)}” → ${esc(l.rule.why)}.</span>`;
    const mod = l => { const t = modTypes(l.acc), names = Object.fromEntries(MT); return `<span class="mod">Modern rule: ${esc(l.effect.text)} → ${l.side === 'dr' ? 'debit' : 'credit'}${t.length > 1 ? ` <span class="note">(also right: ${t.map(x => `${names[x].toLowerCase()} ${chgOf(x, l.side) === 'inc' ? 'increases' : 'decreases'}`).join(' / ')})</span>` : ''}.</span>`; };
    const why = tr.lines.map(l => `<li><b>${esc(l.label)} — ${l.side === 'dr' ? 'Debit' : 'Credit'}</b>${modern() ? mod(l) + trad(l) : trad(l) + mod(l)}${l.rule.alt && !modern() ? `<span class="note">${esc(l.rule.alt)}</span>` : ''}</li>`).join('');
    const names = Object.fromEntries(MT), both = `<div class="tw"><table class="both"><thead><tr><th>Account</th><th>Traditional (golden) rule</th><th>Modern (equation) rule</th><th>Side</th></tr></thead><tbody>${tr.lines.map(l => { const t = modTypes(l.acc)[0];
      return `<tr><td><b>${esc(l.label)}</b></td><td>${esc(l.rule.cls)} — “${esc(l.rule.rule)}”<br><span class="note">${esc(l.rule.why)}</span></td><td>${esc(names[t])} — ${chgOf(t, l.side) === 'inc' ? 'increases' : 'decreases'}<br><span class="note">${DEBIT_T.has(t) ? 'a debit-type account: increase → debit, decrease → credit' : 'a credit-type account: increase → credit, decrease → debit'}</span></td><td><b>${l.side === 'dr' ? 'Debit' : 'Credit'}</b></td></tr>`; }).join('')}</tbody></table></div>`;
    const s = first.got || 0;
    return `<div class="dstep cur"><div class="spread"><h4>3 · The entry</h4><span class="stars" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span></div>
      <div class="tgrid">${taccs}</div>
      <h4>Both methods, same answer</h4>${both}
      <ul class="whyl">${why}</ul>
      <p class="note">Double entry: debits <span class="num">${F(total)}</span> = credits <span class="num">${F(total)}</span>.</p>
      ${UI.journal([tr.je])}
      ${shown ? '<p class="note">You looked at the answer, so this one earns no star for the parts you had not got yet. Read the reasons above, then carry on.</p>' : ''}
      <div class="row"><button class="btn primary" type="button" id="dcNext">${st.mode === 'endless' ? 'Next question ▶' : st.cur >= P.DRCR.length - 1 ? 'Go on with the endless quiz ▶' : 'Next transaction ▶'}</button>${st.mode === 'endless' ? '' : '<button class="btn small" type="button" id="dcAgain">↺ Try this one again</button>'}</div>
      ${st.mode === 'classic' && st.cur >= P.DRCR.length - 1 ? `<div class="msg ok">That was the last one. Total: ★ ${totalStars()} of ${P.DRCR.length * 3}. Pick any number above to practise again.</div>` : ''}</div>`;
  }
  function animate(box) {
    if (UI.reduced()) return;
    const sp = UI.prefs.speed || 1;
    box.querySelectorAll('.post').forEach((p, i) => p.animate([{opacity: 0, transform: `translateX(${p.classList.contains('dr') ? 40 : -40}px)`}, {opacity: 1, transform: 'none'}], {duration: 600 / sp, delay: (250 + i * 350) / sp, fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)'}));
    box.querySelectorAll('.whyl li').forEach((li, i) => li.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 450 / sp, delay: (900 + i * 300) / sp, fill: 'both'}));
  }

  UI.route('drcr', {title: 'Debit & Credit', icon: '±', render});
})();
