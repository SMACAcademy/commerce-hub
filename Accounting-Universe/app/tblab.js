/* Accounting Universe — Trial Balance Laboratory (brief §10).
   Part 1: the learner's own trial balance (totals, difference, agreement, balance beam).
   Part 2: the error hunt — a detective game. Ten classic cases, or endless generated ones (AU.gen.tbCase: fresh books,
   one hidden error placed where it genuinely fits). Tools: source documents, the trainee's journal (with tick marks),
   ledger and the clues from the difference. A hint ladder — 1 the method, 2 narrow it down, 3 the worked solution, step by
   step — costs stars. Part 3: which errors a trial balance catches and which it cannot. */
(() => {
  'use strict';
  const {esc, F, $} = UI, P = UI.PACK, KEY = 'au:tblab', TYPES = AU.errors.TYPES;
  const ORDER = ['none', 'wrongSide', 'wrongAmt', 'omitPost', 'omitAll', 'wrongAcc', 'journalAmt', 'principle', 'reverse', 'compensating', 'tbAmt'];
  let st = Object.assign({pts: {}, cur: 0, mode: 'classic', level: 'M', seed: 1, endless: {solved: 0, stars: 0, streak: 0, best: 0}}, UI.store.get(KEY, {}));
  st.endless = Object.assign({solved: 0, stars: 0, streak: 0, best: 0}, st.endless);
  const save = () => UI.store.set(KEY, st);
  let cs = null, tool = 'docs', tAcc = null, ans = {}, first = {}, tried = false, done = false, fb = '', hints = 0, solStep = 0, ticks = new Set(), got = 0;
  let classicBase = null;
  const LV = {E: 'Easy', M: 'Medium', H: 'Hard'};
  const AC = a => AU.accounts.label(a);

  /* ---------- the current case (classic or generated) ---------- */
  function load() {
    if (st.mode === 'classic') {
      st.cur = Math.max(0, Math.min(P.TB_CASES.length - 1, st.cur));
      const c = P.TB_CASES[st.cur], base = classicBase || (classicBase = P.load(P.ABC_DEMO).books());
      cs = {key: c.id, who: c.who, base, err: c.err, r: AU.errors.apply(base, c.err), title: `${c.who}’s April books`, sub: `case ${st.cur + 1} of ${P.TB_CASES.length}`, biz: 'ABC Traders', detail: classicDetail(c, base)};
    } else {
      let c = null; for (let s = st.seed; !c && s < st.seed + 20; s++) { c = AU.gen.tbCase(st.level, s); if (c) st.seed = s; }
      cs = {key: c.id, who: c.who, base: c.base, err: c.err, r: c.r, title: `${c.who}’s books — ${c.demo.theme.name}`, sub: `${LV[st.level]} · case #${st.seed}`, biz: c.demo.theme.name, detail: c.detail};
    }
    save();
    tool = 'docs'; tAcc = null; ans = {agree: null, txns: new Set(), type: ''}; first = {}; tried = false; done = false; fb = ''; hints = 0; solStep = 0; ticks = new Set(); got = 0;
  }
  function classicDetail(c, base) {   // the same "detail" the generator gives, for the hand-made cases
    const e = c.err, j = e.txn ? base.journal[e.txn - 1] : null, l = j && e.acc ? j.lines.find(x => x.acc === e.acc) : null;
    if (e.type === 'wrongAmt') return {amt: l.amt, posted: e.amt, side: l.side, kind: 'slid'};
    if (e.type === 'tbAmt') { const row = base.tb.rows.find(x => x.acc === e.acc); return {right: row.dr || row.cr, wrong: e.amt}; }
    if (e.type === 'compensating') return {x: e.parts[0].amt - base.journal[e.parts[0].txn - 1].lines.find(y => y.acc === e.parts[0].acc).amt};
    return l ? {amt: l.amt, side: l.side, way: e.type === 'principle' ? 'asset as goods' : ''} : {};
  }
  const want = () => ({agree: cs.r.tb.agrees, txns: cs.err.type === 'none' ? ['none'] : cs.err.type === 'tbAmt' ? ['tb'] : cs.r.txnsWrong.map(String), type: cs.err.type});
  const classicStars = () => Object.values(st.pts).reduce((s, v) => s + v, 0);

  /* ---------- the detective's method: hints and the worked solution, built from this case's real figures ---------- */
  function hint1() {
    const tb = cs.r.tb;
    return tb.agrees
      ? `<b>The totals agree.</b> That proves only the arithmetic. Errors that hide in an agreeing trial balance: a transaction left out completely, an entry with its sides reversed, the wrong account of the same kind, an error of principle, or two errors that cancel. <b>Method:</b> tick each source document against the journal (is it there? the right accounts? the right sides?), then tick each journal line against the ledger.`
      : `<b>The totals differ by ${F(Math.abs(tb.difference))}.</b> Work from the difference before checking everything: <b>(1)</b> halve it — a figure posted on the wrong side makes the difference twice the figure; <b>(2)</b> look for an item of exactly that amount — a posting or a balance left out; <b>(3)</b> divide by 9 — if it divides exactly, suspect swapped digits (36 ↔ 63) or a slid figure (3,000 → 300). Then compare the trial balance figures with the ledger balances, and the ledger postings with the journal.`;
  }
  function hint2() {
    const e = cs.err, d = cs.detail || {}, D = Math.abs(cs.r.tb.difference);
    switch (e.type) {
      case 'wrongSide': return `Half the difference is <b>${F(D / 2)}</b>. Look for an amount of ${F(D / 2)} that sits on the opposite side to the one the journal says.`;
      case 'wrongAmt': return `The difference is ${F(D)}${D % 900 === 0 ? `, and ${F(D)} ÷ 9 = ${F(D / 9)} exactly — suspect a swapped or slid figure` : ''}. Compare the amounts posted in the ledger with the journal, one line at a time.`;
      case 'omitPost': return `Look for a journal line of exactly <b>${F(D)}</b> that never reached its ledger account.`;
      case 'tbAmt': return `${F(D)} ÷ 9 = ${F(D / 9)} exactly. The ledger may be fine — compare each figure in the trial balance with the balance in its ledger account.`;
      case 'omitAll': return `Count them: ${cs.base.journal.length} source documents, but only ${cs.r.journal.length} journal entries.`;
      case 'reverse': return `Every amount is in the journal, but one entry has its sides the wrong way round. Check, for each entry, what came in (debit) and what went out (credit).`;
      case 'principle': return d.way === 'expense as asset' ? `Check how each expense was recorded: one was treated as an asset.` : `Check how each fixed-asset purchase was recorded: one was treated as goods for resale.`;
      case 'wrongAcc': return `Every figure is right and on the right side — but one went to the wrong account of the same kind. Check the ${AU.accounts.get(e.acc).type === 'party' ? 'personal accounts (customers and suppliers)' : 'expense accounts'} against the journal.`;
      case 'journalAmt': return `Every entry is posted exactly as written — so compare the <b>amount</b> in each journal entry with the amount on its source document.`;
      case 'compensating': return `Two postings are each overcast by the same amount, one on the debit side and one on the credit side. Compare each posted amount with the journal.`;
      default: return `Check each document against the journal, and each journal line against the ledger. If everything matches, the books are right.`;
    }
  }
  function solution() {
    const e = cs.err, d = cs.detail || {}, tb = cs.r.tb, D = Math.abs(tb.difference), J = cs.base.journal;
    const doc = n => `transaction ${n} (${esc(J[n - 1].narration)})`;
    const steps = [`<b>Read the totals.</b> Debit ${F(tb.totalDr)}, credit ${F(tb.totalCr)} — ${tb.agrees ? 'they agree' : `they differ by ${F(D)}; the ${tb.difference > 0 ? 'debit' : 'credit'} side is bigger`}.`];
    switch (e.type) {
      case 'wrongSide': steps.push(`<b>Halve the difference:</b> ${F(D)} ÷ 2 = ${F(D / 2)}. Look for ${F(D / 2)}.`, `<b>Found it:</b> ${doc(e.txn)}. The journal ${d.side === 'dr' ? 'debits' : 'credits'} ${AC(e.acc)} with ${F(d.amt)}, but in the ledger it was posted on the <b>${d.side === 'dr' ? 'credit' : 'debit'}</b> side.`, `So one side lost ${F(d.amt)} and the other gained ${F(d.amt)}: a difference of twice the amount.`); break;
      case 'wrongAmt': steps.push(`<b>Use the difference:</b> ${F(D)}.${D % 900 === 0 ? ` It divides by 9 (${F(D / 9)}), a hint of a swapped or slid figure.` : ''}`, `<b>Found it:</b> ${doc(e.txn)}. The journal says ${F(d.amt)} for ${AC(e.acc)}, but the ledger shows <b>${F(d.posted)}</b>.`, `Error = ${F(d.posted)} − ${F(d.amt)} = ${d.posted > d.amt ? '' : '−'}${F(Math.abs(d.posted - d.amt))}, exactly the difference.`); break;
      case 'omitPost': steps.push(`<b>Look for an item of exactly ${F(D)}.</b>`, `<b>Found it:</b> ${doc(e.txn)} was journalised, but its ${d.side === 'dr' ? 'debit' : 'credit'} of ${F(d.amt)} was never posted to ${AC(e.acc)}.`, `Only one side reached the ledger, so the trial balance is out by exactly that amount.`); break;
      case 'tbAmt': steps.push(`<b>Divide by 9:</b> ${F(D)} ÷ 9 = ${F(D / 9)} exactly — swapped digits are likely.`, `<b>Compare the trial balance with the ledger:</b> ${AC(e.acc)} has a balance of ${F(d.right)} in its account, but ${F(d.wrong)} was written in the trial balance.`, `The ledger is right; only the copying went wrong.`); break;
      case 'omitAll': steps.push(`<b>The totals agree, so check the documents against the journal.</b>`, `<b>Found it:</b> ${doc(e.txn)} has no journal entry at all (${cs.r.journal.length} entries for ${J.length} documents).`, `Both sides are missing equally, so the trial balance cannot show it.`); break;
      case 'reverse': { const j = J[e.txn - 1], dr = j.lines.filter(l => l.side === 'dr').map(l => AC(l.acc)).join(', '), cr = j.lines.filter(l => l.side === 'cr').map(l => AC(l.acc)).join(', ');
        steps.push(`<b>The totals agree, so compare each entry with what happened.</b>`, `<b>Found it:</b> ${doc(e.txn)} should be <i>${esc(dr)} Dr, To ${esc(cr)}</i>, but it was written as <i>${esc(cr)} Dr, To ${esc(dr)}</i>.`, `Each account is wrong by twice the amount, in opposite directions — so the totals still agree.`); break; }
      case 'principle': steps.push(`<b>The totals agree, so check how each item was classified.</b>`, `<b>Found it:</b> ${doc(e.txn)} was debited to <b>${AC(e.to)}</b> instead of ${AC(e.acc)} — ${d.way === 'expense as asset' ? 'an expense was treated as an asset' : 'an asset bought for use was treated as goods for resale'}.`, `Debits still equal credits, but profit and the Balance Sheet are both wrong.`); break;
      case 'wrongAcc': steps.push(`<b>The totals agree, so compare each ledger posting with the journal.</b>`, `<b>Found it:</b> ${doc(e.txn)} — the ${F(d.amt)} meant for ${AC(e.acc)} was posted to <b>${AC(e.to)}</b>.`, `Right amount, right side, wrong account of the same kind: the totals do not change.`); break;
      case 'journalAmt': steps.push(`<b>The totals agree, so compare each document with its journal entry.</b>`, `<b>Found it:</b> ${doc(e.txn)} is for ${F(d.amt)}, but the journal entry was written for <b>${F(d.posted)}</b>.`, `Both accounts got the same wrong figure, so debits still equal credits: the trial balance cannot show it.`); break;
      case 'compensating': { const [a, b] = e.parts; steps.push(`<b>The totals agree, so compare each posted amount with the journal.</b>`, `<b>Found two:</b> ${doc(a.txn)} — ${AC(a.acc)} posted ${F(d.x)} too much on the debit side; ${doc(b.txn)} — ${AC(b.acc)} posted ${F(d.x)} too much on the credit side.`, `The two mistakes cancel each other, so the trial balance hides both.`); break; }
      default: steps.push(`<b>Check the documents against the journal, and the journal against the ledger.</b>`, `Every document has its entry, every entry is posted correctly, and every balance is copied correctly.`, `<b>No error:</b> this time the agreeing trial balance tells the truth.`);
    }
    steps.push(`<b>Answer:</b> ${esc(TYPES[e.type].label)}${cs.r.txnsWrong.length ? ` — transaction${cs.r.txnsWrong.length > 1 ? 's' : ''} ${cs.r.txnsWrong.join(' and ')}` : ''}. ${TYPES[e.type].agrees ? 'The trial balance does not reveal it.' : 'The trial balance reveals it.'}`);
    return steps;
  }

  /* ---------- page parts ---------- */
  function beam(tb) {
    const dd = tb.difference, deg = dd === 0 ? 0 : dd > 0 ? -7 : 7;
    return `<div class="beam ${tb.agrees ? 'ok' : 'bad'}"><svg viewBox="0 -16 200 76" aria-hidden="true"><polygon points="100,18 92,58 108,58" fill="currentColor" opacity=".35"/>
      <g class="bm" style="transform:rotate(${deg}deg)"><rect x="20" y="14" width="160" height="5" rx="2" fill="currentColor"/><text x="22" y="10" font-size="11" fill="currentColor">Dr ${F(tb.totalDr)}</text><text x="112" y="10" font-size="11" fill="currentColor">Cr ${F(tb.totalCr)}</text></g></svg>
      <b>${tb.agrees ? '✓ The trial balance agrees' : `✗ Out by ${F(Math.abs(dd))} — the ${dd > 0 ? 'debit' : 'credit'} side is bigger`}</b></div>`;
  }
  const status = tb => `<div class="kv"><span>Total debit</span><b class="num">${F(tb.totalDr)}</b><span>Total credit</span><b class="num">${F(tb.totalCr)}</b><span>Difference</span><b class="num">${F(Math.abs(tb.difference))}</b><span>Agreement</span><b>${tb.agrees ? '✓ Agrees' : '✗ Does not agree'}</b></div>`;
  const tbRows = (tb, mark, click) => `<div class="tw"><table><thead><tr><th>Account</th><th class="r">Debit balance (₹)</th><th class="r">Credit balance (₹)</th></tr></thead><tbody>${tb.rows.map(x => `<tr class="${mark && x.wrong ? 'bad' : ''}"><td>${click ? `<button class="lnk" type="button" data-tla="${esc(x.acc)}">${esc(x.name)}</button>` : `<button class="lnk" data-acc="${esc(x.acc)}">${esc(x.name)}</button>`}</td><td class="r num">${x.dr ? F(x.dr) : ''}</td><td class="r num">${x.cr ? F(x.cr) : ''}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td class="r num">${F(tb.totalDr)}</td><td class="r num">${F(tb.totalCr)}</td></tr></tbody></table></div>`;

  function live() {
    const k = UI.biz().books();
    if (!k.tb.rows.length) return `<section class="panel"><h2>${esc(UI.poss(UI.biz().name))} trial balance</h2><p class="note">No ledger balances yet — record a transaction in the Playground first.</p></section>`;
    return `<section class="panel"><div class="spread"><h2>${esc(UI.poss(UI.biz().name))} trial balance</h2><span class="note">made from the ledger balances · click an account to see its ledger</span></div>
      <div class="grid2"><div>${tbRows(k.tb, false, false)}</div><div class="tbside">${status(k.tb)}${beam(k.tb)}
        <p class="note"><b>What it proves:</b> every debit posted has an equal credit, and the balances were added correctly. <b>What it does not prove:</b> that the books are free of errors. Try the error hunt below to see why.</p></div></div></section>`;
  }

  function tools() {
    const k = cs.base, r = cs.r, tb = r.tb, d = Math.abs(tb.difference);
    const tabs = [['docs', 'Source documents'], ['journal', `${esc(cs.who)}’s journal`], ['ledger', `${esc(cs.who)}’s ledger`], ['clues', 'Clues from the difference']];
    let body = '';
    if (tool === 'docs') body = `<p class="note">What really happened (the vouchers and bills). Compare them with the journal.</p><div class="tw"><table><thead><tr><th>No.</th><th>Date</th><th>Transaction</th><th class="r">₹</th></tr></thead><tbody>${k.journal.map((j, i) => `<tr><td>${i + 1}</td><td>${UI.dm(j.date)}</td><td>${esc(j.narration)}</td><td class="r num">${F(j.lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0))}</td></tr>`).join('')}</tbody></table></div>`;
    else if (tool === 'journal') body = `<p class="note">${r.journal.length} entries. <b>Tick each entry</b> once you have checked it against its document and its ledger postings — the detective’s tick-mark method.</p><div class="tw"><table class="jt"><thead><tr><th>✓</th><th>No.</th><th>Particulars</th><th class="r">Dr. (₹)</th><th class="r">Cr. (₹)</th></tr></thead>${r.journal.map(j => `<tbody class="${ticks.has(j.index) ? 'ticked' : ''}">${j.lines.filter(l => l.side === 'dr').map((l, i) => `<tr><td>${i ? '' : `<input type="checkbox" data-tick="${j.index}" ${ticks.has(j.index) ? 'checked' : ''} aria-label="Checked entry ${j.index + 1}">`}</td><td>${i ? '' : j.index + 1}</td><td>${esc(AC(l.acc))} <span class="dr">Dr.</span></td><td class="r num">${F(l.amt)}</td><td></td></tr>`).join('')}${j.lines.filter(l => l.side === 'cr').map(l => `<tr><td></td><td></td><td class="to">To ${esc(AC(l.acc))}</td><td></td><td class="r num">${F(l.amt)}</td></tr>`).join('')}<tr class="nar"><td></td><td></td><td colspan="3">(Being ${esc(j.narration.charAt(0).toLowerCase() + j.narration.slice(1))})</td></tr></tbody>`).join('')}</table></div><p class="note">${ticks.size} of ${r.journal.length} ticked.</p>`;
    else if (tool === 'ledger') {
      if (!r.ledger[tAcc]) tAcc = r.accounts[0].acc;
      const jf = Object.fromEntries(k.journal.map((j, i) => [j.txnId, 'No. ' + (i + 1)]));
      body = `<div class="accs" id="tlAccs">${r.accounts.map(a => `<button type="button" data-tla="${esc(a.acc)}" class="${a.acc === tAcc ? 'sel' : ''}">${esc(a.label)}</button>`).join('')}</div>
        ${UI.ledgerT({title: UI.accTitle(tAcc), postings: r.ledger[tAcc].postings, open: 0, lastDate: k.txns[k.txns.length - 1].date, jf, mark: done})}<p class="note">J.F. shows the transaction number.${done ? ' Wrong postings are marked in red.' : ''}</p>`;
    } else {
      body = d ? `<ul class="clues"><li>The trial balance is out by <b class="num">${F(d)}</b>; the <b>${tb.difference > 0 ? 'debit' : 'credit'}</b> side is bigger.</li>
          <li><b>Half the difference</b> is <span class="num">${F(d / 2)}</span>. An amount posted on the wrong side throws the totals out by twice itself — look for an item of <span class="num">${F(d / 2)}</span>.</li>
          <li><b>Is there an item of exactly <span class="num">${F(d)}</span>?</b> A posting that was missed, or a balance left out, makes the difference equal to it.</li>
          <li><b>Divide by 9:</b> ${F(d)} ÷ 9 = ${d % 900 === 0 ? `<span class="num">${F(d / 9)}</span> exactly — transposed digits (36 ↔ 63) or a slid figure (3,000 → 300) are possible` : 'does not divide exactly, so transposed digits are unlikely'}.</li>
          <li>Then compare each trial balance figure with its ledger balance, and each ledger posting with the journal.</li></ul>`
        : `<ul class="clues"><li>The totals agree, so the clues from a difference do not help.</li><li>Agreement only proves the arithmetic. Compare the <b>source documents</b> with the <b>journal</b> (is every transaction there, on the right sides and in the right accounts?) and the journal with the <b>ledger</b>.</li></ul>`;
    }
    return `<div class="seg tabsg" id="tlTools">${tabs.map(([id, l]) => `<button type="button" data-tool="${id}" class="${tool === id ? 'on' : ''}">${l}</button>`).join('')}</div><div class="toolbox">${body}</div>`;
  }

  function hintsBox() {
    const sol = solution(), shown = hints >= 3 ? sol.slice(0, Math.max(1, solStep)) : [];
    return `<div class="hints"><div class="spread"><h4>Stuck? The detective’s hints</h4><span class="note">each hint costs a star</span></div>
      <div class="row">${['1 · The method', '2 · Narrow it down', '3 · Show the solution'].map((l, i) => `<button class="btn small${hints > i ? ' primary' : ''}" type="button" data-hint="${i + 1}" ${hints >= i ? '' : 'disabled'}>${l}</button>`).join('')}</div>
      ${hints >= 1 ? `<div class="hint"><b>Hint 1 — the method.</b> ${hint1()}</div>` : ''}${hints >= 2 ? `<div class="hint"><b>Hint 2 — narrow it down.</b> ${hint2()}</div>` : ''}
      ${hints >= 3 ? `<div class="hint sol"><b>Worked solution</b><ol>${shown.map(x => `<li>${x}</li>`).join('')}</ol>${shown.length < sol.length ? `<div class="row"><button class="btn small" type="button" id="tlStepSol">Reveal the next step</button><button class="btn small" type="button" id="tlAllSol">Show all steps</button></div>` : ''}</div>` : ''}</div>`;
  }

  function questions() {
    const w = want(), n = cs.base.txns.length, chk = tried, mk = good => (chk ? (good ? ' good' : ' bad') : '');
    const txOK = [...ans.txns].sort().join() === [...w.txns].sort().join();
    return `<div class="dstep${done ? ' ok' : ' cur'}"><h4>Your findings</h4>
      <p class="qq">1 · Does ${esc(cs.who)}’s trial balance agree?</p>
      <div class="seg sm" data-qa="agree">${[['yes', 'Yes, it agrees'], ['no', 'No, it does not']].map(([v, l]) => `<button type="button" data-v="${v}" class="${ans.agree === v ? 'on' + mk((v === 'yes') === w.agree) : ''}" ${done ? 'disabled' : ''}>${l}</button>`).join('')}</div>
      <p class="qq">2 · Which transaction(s) were recorded wrongly?</p>
      <div class="pick" id="tlTx">${Array.from({length: n}, (_, i) => String(i + 1)).map(v => `<button type="button" data-tx="${v}" class="${ans.txns.has(v) ? 'sel' : ''}${done && w.txns.includes(v) ? ' right' : ''}" ${done ? 'disabled' : ''}>${v}</button>`).join('')}
        <button type="button" data-tx="none" class="${ans.txns.has('none') ? 'sel' : ''}${done && w.txns.includes('none') ? ' right' : ''}" ${done ? 'disabled' : ''}>None — the books are right</button>
        <button type="button" data-tx="tb" class="${ans.txns.has('tb') ? 'sel' : ''}${done && w.txns.includes('tb') ? ' right' : ''}" ${done ? 'disabled' : ''}>None — the mistake is in the trial balance itself</button></div>
      ${chk && !done ? `<p class="note ${txOK ? 'okc' : 'badc'}">${txOK ? '✓ Right.' : '✗ Not quite — keep investigating.'}</p>` : ''}
      <p class="qq">3 · What kind of error is it?</p>
      <select id="tlType" ${done ? 'disabled' : ''} class="${chk ? (ans.type === w.type ? 'good' : 'bad') : ''}"><option value="">choose…</option>${ORDER.map(t => `<option value="${t}" ${ans.type === t ? 'selected' : ''}>${esc(TYPES[t].label)}</option>`).join('')}</select>
      ${done ? '' : `<div class="row"><button class="btn primary" type="button" id="tlCheck">Check my findings</button><button class="btn small" type="button" id="tlShow">Show me the answer</button></div>${fb ? `<div class="msg warn">${fb}</div>` : ''}`}</div>`;
  }

  function reveal() {
    const k = cs.base, info = TYPES[cs.err.type], s = got;
    const accs = [...new Set([...cs.r.touched, ...(cs.err.type === 'tbAmt' ? [cs.err.acc] : [])])];
    const balIn = acc => { const row = cs.r.tb.rows.find(x => x.acc === acc); return row ? row.dr - row.cr : 0; };
    const rows = accs.map(a => { const right = k.bal(a), wrong = balIn(a); return `<tr class="${right !== wrong ? 'bad' : ''}"><td>${esc(AC(a))}</td><td class="r num">${right ? `${F(Math.abs(right))} ${right > 0 ? 'Dr' : 'Cr'}` : 'nil'}</td><td class="r num">${wrong ? `${F(Math.abs(wrong))} ${wrong > 0 ? 'Dr' : 'Cr'}` : 'nil'}</td></tr>`; }).join('');
    const nums = cs.r.txnsWrong, last = st.mode === 'classic' && st.cur >= P.TB_CASES.length - 1;
    return `<div class="dstep cur"><div class="spread"><h4>What ${esc(cs.who)} did</h4><span class="stars" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span></div>
      <p><b>${esc(info.label)}.</b> ${esc(info.lesson)}</p>
      <div class="msg ${info.agrees ? 'warn' : 'ok'}">${info.agrees ? (cs.err.type === 'none' ? '✓ The trial balance agrees — and here the books really are right.' : '⚠ The trial balance agrees, so it did <b>not</b> reveal this error.') : `✓ The trial balance caught it: the totals differ by ${F(Math.abs(cs.r.tb.difference))}.`}</div>
      <details class="hint sol" open><summary><b>How to find it, step by step</b></summary><ol>${solution().map(x => `<li>${x}</li>`).join('')}</ol></details>
      ${rows ? `<div class="tw"><table><thead><tr><th>Account</th><th class="r">Correct balance</th><th class="r">In ${esc(cs.who)}’s trial balance</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
      ${nums.length ? `<p class="note">The correct entr${nums.length > 1 ? 'ies' : 'y'} (transaction ${nums.join(' and ')}):</p>${UI.journal(nums.map(n => k.journal[n - 1]))}` : ''}
      <div class="row"><button class="btn primary" type="button" id="tlNext" ${last ? 'disabled' : ''}>${st.mode === 'classic' ? 'Next case ▶' : 'New case ▶'}</button><button class="btn small" type="button" id="tlAgain">↺ Try this case again</button></div>
      ${last ? `<div class="msg ok">That was the last classic case. Total: ★ ${classicStars()} of ${P.TB_CASES.length * 3}. Switch to <b>Endless cases</b> for as many more as you like.</div>` : ''}</div>`;
  }

  function summary() {
    return `<details class="panel"><summary><b>What the trial balance can and cannot catch</b></summary>
      <div class="tw"><table><thead><tr><th>Kind of error</th><th>Does the trial balance still agree?</th><th>Why</th></tr></thead><tbody>${ORDER.filter(t => t !== 'none').map(t => `<tr><td>${esc(TYPES[t].label)}</td><td><b class="${TYPES[t].agrees ? 'badc' : 'okc'}">${TYPES[t].agrees ? 'Yes — not revealed' : 'No — revealed'}</b></td><td class="note">${esc(TYPES[t].lesson)}</td></tr>`).join('')}</tbody></table></div>
      <p class="note">So a trial balance is a check on <b>arithmetic</b>, not on <b>judgement</b>: omissions, wrong accounts, errors of principle, reversals and compensating errors pass straight through. <a href="../../${esc(P.notes.tb)}" target="_blank" rel="noopener">Trial balance notes ↗</a></p></details>`;
  }

  function render(el) {
    if (!cs) load();
    const n = P.TB_CASES.length, E = st.endless;
    const head = st.mode === 'classic'
      ? `<div class="dots" id="tlDots">${P.TB_CASES.map((x, i) => `<button type="button" class="dot${i === st.cur ? ' on' : ''}${st.pts[x.id] != null ? ' s' + st.pts[x.id] : ''}" data-q="${i}" title="Case ${i + 1}: ${esc(x.who)}">${i + 1}</button>`).join('')}</div>`
      : `<div class="dmctl"><div class="seg" id="tlLevel">${Object.entries(LV).map(([id, l]) => `<button type="button" data-level="${id}" class="${st.level === id ? 'on' : ''}">${l}</button>`).join('')}</div>
          <span class="row"><button class="btn small" type="button" id="tlNew">🎲 New case</button><span class="note" id="tlScore">Solved ${E.solved} · streak ${E.streak} (best ${E.best}) · ★ ${E.stars}</span></span></div>`;
    el.innerHTML = `
      <section class="panel hero2"><div class="eyebrow">Chapter 14 · Trial balance</div><h1>Trial Balance Laboratory</h1>
        <p class="note">A trial balance lists every ledger balance: debit balances in one column, credit balances in the other. If every debit was posted with an equal credit, the two totals agree.</p></section>
      ${live()}
      <section class="panel" id="tlHunt"><div class="spread"><div><div class="eyebrow">Error hunt · ${esc(cs.sub)}</div><h2>${esc(cs.title)}</h2></div>
          <div class="seg" id="tlMode"><button type="button" data-mode="classic" class="${st.mode === 'classic' ? 'on' : ''}">10 classic cases <small>★ ${classicStars()}/${n * 3}</small></button><button type="button" data-mode="endless" class="${st.mode === 'endless' ? 'on' : ''}">Endless cases</button></div></div>
        ${head}
        <div class="qbox"><p class="qtext">${esc(cs.who)}, a trainee, recorded ${esc(UI.poss(cs.biz))} ${cs.base.txns.length} transactions and prepared this trial balance. Investigate — then say what went wrong, if anything.</p></div>
        <div class="grid2"><div>${tbRows(cs.r.tb, done, true)}</div><div class="tbside">${status(cs.r.tb)}${beam(cs.r.tb)}</div></div>
        ${tools()}
        <div id="tlQ">${done ? '' : hintsBox()}${questions()}${done ? reveal() : ''}</div></section>
      ${summary()}`;
    wire(el);
  }

  function wire(el) {
    $('#tlMode').onclick = e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; load(); render(el); } };
    if ($('#tlDots')) $('#tlDots').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { st.cur = +b.dataset.q; load(); render(el); } };
    if ($('#tlLevel')) $('#tlLevel').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { st.level = b.dataset.level; st.seed += 1; load(); render(el); } };
    if ($('#tlNew')) $('#tlNew').onclick = () => { st.seed += 1; load(); render(el); };
    $('#tlTools').onclick = e => { const b = e.target.closest('[data-tool]'); if (b) { tool = b.dataset.tool; render(el); } };
    el.querySelectorAll('[data-tla]').forEach(b => b.onclick = () => { tAcc = b.dataset.tla; tool = 'ledger'; render(el); $('#tlTools').scrollIntoView({block: 'nearest'}); });
    el.querySelectorAll('[data-tick]').forEach(b => b.onchange = () => { const i = +b.dataset.tick; b.checked ? ticks.add(i) : ticks.delete(i); render(el); });
    if (done) {
      $('#tlNext').onclick = () => { if (st.mode === 'classic') { if (st.cur < P.TB_CASES.length - 1) st.cur += 1; } else st.seed += 1; load(); render(el); $('#tlHunt').scrollIntoView({block: 'start'}); };
      $('#tlAgain').onclick = () => { load(); render(el); };
      return;
    }
    el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { const h = +b.dataset.hint; if (h > hints) { hints = h; if (h === 3) solStep = 1; } rerenderQ(el); });
    if ($('#tlStepSol')) $('#tlStepSol').onclick = () => { solStep += 1; rerenderQ(el); };
    if ($('#tlAllSol')) $('#tlAllSol').onclick = () => { solStep = 99; rerenderQ(el); };
    el.querySelector('[data-qa=agree]').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { ans.agree = b.dataset.v; rerenderQ(el); } };
    $('#tlTx').onclick = e => {
      const b = e.target.closest('[data-tx]'); if (!b) return; const v = b.dataset.tx;
      if (v === 'none' || v === 'tb') ans.txns = ans.txns.has(v) ? new Set() : new Set([v]);
      else { ans.txns.delete('none'); ans.txns.delete('tb'); ans.txns.has(v) ? ans.txns.delete(v) : ans.txns.add(v); }
      rerenderQ(el);
    };
    $('#tlType').onchange = e => { ans.type = e.target.value; };
    $('#tlCheck').onclick = () => {
      if (!ans.agree || !ans.txns.size || !ans.type) { fb = 'Answer all three questions first.'; return rerenderQ(el); }
      const w = want(), ok = {agree: (ans.agree === 'yes') === w.agree, txns: [...ans.txns].sort().join() === [...w.txns].sort().join(), type: ans.type === w.type};
      if (!tried) { first = ok; tried = true; }
      if (ok.agree && ok.txns && ok.type) return finish(el, false);
      fb = `${ok.agree ? '' : 'Look at the totals again. '}${ok.txns ? '' : 'The transaction answer is not right yet — compare the source documents, the journal and the ledger. '}${ok.type ? '' : 'The kind of error is not right yet. '}Try a hint if you are stuck.`;
      rerenderQ(el);
    };
    if ($('#tlShow')) $('#tlShow').onclick = () => { const w = want(); ans = {agree: w.agree ? 'yes' : 'no', txns: new Set(w.txns), type: w.type}; finish(el, true); };
  }
  function rerenderQ(el) { $('#tlQ').innerHTML = (done ? '' : hintsBox()) + questions() + (done ? reveal() : ''); wire(el); }
  function finish(el, gaveUp) {
    const s = Math.max(0, (first.agree ? 1 : 0) + (first.txns ? 1 : 0) + (first.type ? 1 : 0) - hints);
    got = gaveUp ? 0 : s;
    if (st.mode === 'classic') st.pts[P.TB_CASES[st.cur].id] = Math.max(st.pts[P.TB_CASES[st.cur].id] || 0, got);
    else { const E = st.endless; E.solved += 1; E.stars += got; E.streak = got === 3 ? E.streak + 1 : 0; E.best = Math.max(E.best, E.streak); }
    save(); done = true; fb = ''; render(el);
    $('#tlQ').scrollIntoView({block: 'nearest'});
  }

  UI.route('tb', {title: 'Trial Balance', icon: '≡', render});
  UI.onChange(() => { if (UI.params().path === 'tb') UI.render(true); });
})();
