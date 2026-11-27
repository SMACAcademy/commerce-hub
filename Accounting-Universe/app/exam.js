/* Accounting Universe — Exam Practice (Class 11, all chapters), built around the mistakes students make.
   Practice: one question at a time from four pools — trap questions (AU.exam.TRAPS, every wrong option explained), numeric
   questions with a mistake detector (AU.exam.num + diagnose: a typed answer that matches a known slip is named), the chapter
   quizzes of the Accountancy labs (AU.exam.LABQ) and the labs' theory packs; filter by unit/chapter and kind. Questions answered
   wrong come back (review box) until answered right three times. Practice paper: 20 objective + 5 numerical questions weighted by
   the CBSE 2025-26 unit marks (12 / 44 / 24), timed. My mistakes: the student's own mistake types with the fix and where to practise. */
(() => {
  'use strict';
  const {esc, $} = UI, P = UI.PACK, E = () => AU.exam, KEY = 'au:exam';
  let st = Object.assign({tab: 'practice', chs: [], kind: 'mix', seq: 1, stats: {right: 0, done: 0, streak: 0, best: 0, byCh: {}}, box: {}, tally: {}, mock: {seed: 1, best: null, last: null, hist: []}}, UI.store.get(KEY, {}));
  st.stats = Object.assign({right: 0, done: 0, streak: 0, best: 0, byCh: {}}, st.stats); st.mock = Object.assign({seed: 1, best: null, last: null, hist: []}, st.mock);
  const save = () => UI.store.set(KEY, st);
  const F = v => AU.money.format(Math.round(v * 100));
  const UNITS = {1: ['1', '2', '3', '4'], 2: ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17'], 3: ['18', '19', '20']};
  const CH = {1: 'Introduction to Accounting', 2: 'Basic Accounting Terms', 3: 'Theory Base (GAAP, concepts)', 4: 'Bases, Standards, GST basics', 5: 'Accounting Equation', 6: 'Rules of Debit and Credit',
    7: 'Source Documents and Vouchers', 8: 'Journal', 9: 'Ledger', 10: 'Cash Book', 11: 'Special Purpose Books', 12: 'GST', 13: 'Bank Reconciliation', 14: 'Trial Balance', 15: 'Depreciation',
    16: 'Provisions and Reserves', 17: 'Rectification of Errors', 18: 'Financial Statements', 19: 'Adjustments', 20: 'Incomplete Records'};
  /** allow only simple emphasis tags from the question banks */
  const safe = s => esc(String(s)).replace(/&lt;(\/?)(b|i|br|sub|sup|u)&gt;/g, '<$1$2>').replace(/&lt;br\s*\/?&gt;/g, '<br>');
  let cur = null, pick = null, typed = '', fb = null, mk = null;

  /* ---------- the pools ---------- */
  function packQ() {
    const out = [];
    (P.BRS_THEORY || []).forEach(([q, opts, a, why], i) => out.push({qid: `pack:brs-${i}`, ch: '13', chs: ['13'], unit: 2, type: /Assertion/.test(q) ? 'Assertion–Reason' : 'MCQ', q, opts, a, why, m: 'brs'}));
    (P.ADJ_THEORY || []).forEach(([q, opts, a, why], i) => out.push({qid: `pack:adj-${i}`, ch: '19', chs: ['19'], unit: 3, type: /Assertion/.test(q) ? 'Assertion–Reason' : 'MCQ', q, opts, a, why, m: 'adjust'}));
    return out;
  }
  const trapQ = t => ({qid: `trap:${t.id}`, ch: t.ch, chs: [t.ch], unit: t.unit, type: t.type, q: t.q, opts: t.opts.map(o => o[0]), notes: t.opts.map(o => o[1]), a: t.a, why: t.why, m: t.m, trap: true});
  const labQ = x => ({qid: `lab:${x.id}`, ch: x.chs[0], chs: x.chs, unit: x.unit, type: x.type, q: x.q, opts: x.opts, a: x.a, why: x.why, m: 'other', lab: x.lab});
  const numQ = (key, seed) => { const x = E().num(key, seed); return {qid: `num:${key}:${seed}`, ch: x.ch, chs: [x.ch], unit: x.unit, type: 'Number', q: x.q, num: x, title: x.title, why: x.steps.join('<br>'), m: (x.wrong[0] || [])[1] || 'other'}; };
  function byId(qid) {
    const [src, id, seed] = qid.split(':');
    if (src === 'trap') { const t = E().TRAPS.find(x => x.id === id); return t && trapQ(t); }
    if (src === 'lab') { const x = (E().LABQ || []).find(y => y.id === id); return x && labQ(x); }
    if (src === 'pack') return packQ().find(x => x.qid === qid);
    if (src === 'num') return E().NUM[id] ? numQ(id, Number(seed)) : null;
    return null;
  }
  const inChs = (chs, sel) => !sel.length || chs.some(c => sel.includes(c));
  function poolFor(sel, kind) {
    const objective = [...E().TRAPS.map(trapQ), ...(kind === 'traps' ? [] : [...(E().LABQ || []).map(labQ), ...packQ()])].filter(q => inChs(q.chs, sel));
    const nums = Object.entries(E().NUM).filter(([, g]) => inChs([g.ch], sel)).map(([k]) => k);
    return {objective: kind === 'num' ? [] : objective, nums: kind === 'traps' || kind === 'theory' ? [] : nums};
  }
  const rnd = n => { const r = AU.gen.rng(st.seq * 7919 + n); return r; };
  function nextQuestion() {
    st.seq += 1;
    if (st.review) {   // "Retry my missed questions": the review box first, one after another
      const ids = Object.keys(st.box).filter(id => !cur || id !== cur.qid);
      const q = ids.length ? byId(ids[0]) : null;
      if (q) return Object.assign(q, {review: true});
      st.review = false; save();
    }
    const r = rnd(1), due = Object.entries(st.box).filter(([, b]) => b.lvl < 3 && st.seq - (b.at || 0) >= 3);
    // every third question, if something answered wrong is waiting, bring it back
    if (due.length && st.seq % 3 === 0) { const [qid] = due[Math.floor(r() * due.length)]; const q = byId(qid); if (q && inChs(q.chs, st.chs)) return Object.assign(q, {review: true}); }
    const {objective, nums} = poolFor(st.chs, st.kind);
    const useNum = nums.length && (!objective.length || (st.kind === 'num') || r() < 0.4);
    if (useNum) return numQ(nums[Math.floor(r() * nums.length)], st.seq);
    if (!objective.length) return null;
    const traps = objective.filter(q => q.trap), wantTrap = traps.length && (st.kind === 'traps' || r() < 0.45);
    const list = wantTrap ? traps : objective;
    return list[Math.floor(r() * list.length)];
  }

  /* ---------- recording ---------- */
  function record(q, ok, mistake) {
    const s = st.stats, c = s.byCh[q.ch] || (s.byCh[q.ch] = [0, 0]);
    s.done += 1; c[1] += 1;
    if (ok) { s.right += 1; c[0] += 1; s.streak += 1; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    const b = st.box[q.qid];
    if (ok && b) { b.lvl += 1; b.at = st.seq; if (b.lvl >= 3) delete st.box[q.qid]; }
    if (!ok) { st.box[q.qid] = {lvl: 0, at: st.seq, m: mistake || q.m}; const m = mistake === false ? null : mistake || q.m; if (m) st.tally[m] = (st.tally[m] || 0) + 1; }
    save();
  }
  /** check an answer → {ok, mistake, note, sign} */
  function judge(q, ans) {
    if (q.type === 'Number') {
      const v = Number(String(ans).replace(/[−–]/g, '-').replace(/[^\d.\-]/g, ''));
      if (String(ans).trim() === '' || !Number.isFinite(v)) return {blank: true};
      const d = E().diagnose(q.num, v);
      return {ok: d.ok, mistake: d.mistake, sign: d.sign};
    }
    if (ans == null || String(ans).trim() === '') return {ok: false, blank: true};
    const i = Number(ans), ok = i === q.a;
    return {ok, note: !ok && q.notes ? q.notes[i] : '', mistake: ok ? null : q.m};
  }
  const mistakeCard = id => { const M = E().MISTAKES[id]; if (!M || id === 'other') return ''; return `<div class="mcard"><b>⚠ The mistake: ${esc(M.t)}.</b> ${esc(M.fix)} ${M.go ? `<a href="${esc(M.go)}">Practise it ↗</a>` : ''}</div>`; };

  /* ---------- Practice ---------- */
  function chipsHTML() {
    const sel = st.chs, u = n => UNITS[n].every(c => sel.includes(c)) && sel.length === UNITS[n].length;
    return `<div class="exchips"><button type="button" data-chs="all" class="${sel.length ? '' : 'on'}">All chapters</button>${[1, 2, 3].map(n => `<button type="button" data-chs="u${n}" class="${u(n) ? 'on' : ''}">Unit ${n}</button>`).join('')}
      <span class="sep"></span>${Object.keys(CH).map(c => `<button type="button" data-ch="${c}" class="${sel.includes(c) && !UNITS[1].concat(UNITS[2], UNITS[3]).every(x => sel.includes(x)) ? 'on' : ''}" title="${esc(CH[c])}">${c}</button>`).join('')}</div>`;
  }
  function practice() {
    if (!cur) cur = nextQuestion();
    const s = st.stats, sel = st.review ? 'retrying the questions you missed' : st.chs.length ? (st.chs.length === 1 ? `Ch ${st.chs[0]} · ${CH[st.chs[0]]}` : `${st.chs.length} chapters`) : 'All chapters';
    const head = `<section class="panel"><div class="spread"><h2>Practice — ${esc(sel)}</h2><span class="note" id="exScore">Right ${s.right} of ${s.done} · streak ${s.streak} · best ${s.best} · ${Object.keys(st.box).length} to get right again</span></div>
      ${chipsHTML()}
      <div class="seg sm" id="exKind">${[['mix', 'Mixed'], ['traps', 'Trap questions'], ['num', 'Numbers (with mistake detector)'], ['theory', 'Theory MCQ / A–R']].map(([k, l]) => `<button type="button" data-k="${k}" class="${st.kind === k ? 'on' : ''}">${l}</button>`).join('')}</div></section>`;
    if (!cur) return head + '<section class="panel"><p class="note">No questions for this choice — pick more chapters or another kind.</p></section>';
    const q = cur, done = !!fb;
    let body;
    if (q.type === 'Number') {
      body = `<div class="row exnum"><label class="note">Your answer (₹)<input id="exIn" inputmode="decimal" value="${esc(typed)}" ${done ? 'disabled' : ''} placeholder="₹ (− for a loss)"></label>${done ? '' : '<button class="btn primary" type="button" id="exCheck">Check</button><button class="btn small" type="button" id="exShow">Show the answer</button>'}</div>`;
    } else {
      body = `<div class="pk6 pk2">${q.opts.map((o, i) => `<button type="button" data-o="${i}" class="${done ? (i === q.a ? 'good' : String(i) === String(pick) ? 'bad' : '') : ''}" ${done ? 'disabled' : ''}>${String.fromCharCode(97 + i)}) ${safe(o)}</button>`).join('')}</div>
        ${done ? '' : '<div class="row"><button class="btn small" type="button" id="exShow">Show the answer</button></div>'}`;
    }
    let feed = '';
    if (done) {
      const right = q.type === 'Number' ? `₹${F(q.num.ans)}` : `(${String.fromCharCode(97 + q.a)}) ${q.opts[q.a]}`;
      feed = `<div class="msg ${fb.ok ? 'ok' : 'warn'}"><b>${fb.ok ? 'Right.' : fb.shown ? `Answer: ${safe(right)}.` : `Not quite — the answer is ${safe(right)}.`}</b>
        ${fb.note ? `<div class="trapn">Why that option is tempting but wrong: ${esc(fb.note)}</div>` : ''}${fb.sign ? '<div class="trapn">The figure is right but the sign is not — is it a loss / overdraft / excess written back?</div>' : ''}
        <div class="why">${q.type === 'Number' ? q.why : safe(q.why)}</div></div>${!fb.ok && fb.mistake ? mistakeCard(fb.mistake) : ''}
        <div class="row"><button class="btn primary" type="button" id="exNext">Next question ▶</button></div>`;
    }
    const tag = `${q.review ? '<span class="bkc rv">↺ You missed this before</span> ' : ''}${q.trap ? '<span class="bkc tp">Trap</span> ' : ''}<span class="bkc">${esc(q.type === 'Number' ? 'Number · ' + q.title : q.type)}</span>`;
    return `${head}<section class="panel" id="exQ" data-qid="${esc(q.qid)}"><div class="eyebrow">Ch ${esc(q.chs.join(', '))} · ${esc(CH[q.ch] || '')} · Unit ${q.unit}</div><div class="extag">${tag}</div>
      <div class="qbox"><p class="qtext dq">${safe(q.q)}</p></div>${body}${feed}</section>`;
  }

  /* ---------- Practice paper ---------- */
  function buildPaper(seed) {
    const r = AU.gen.rng(4242 + seed * 31), take = (arr, n) => { const a = arr.slice(), o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(r() * a.length), 1)[0]); return o; };
    const all = [...E().TRAPS.map(trapQ), ...(E().LABQ || []).map(labQ), ...packQ()];
    const obj = [...take(all.filter(q => q.unit === 1), 3), ...take(all.filter(q => q.unit === 2), 11), ...take(all.filter(q => q.unit === 3), 6)];
    const nk = k => Object.entries(E().NUM).filter(([, g]) => g.unit === k).map(([x]) => x);
    const nums = [...take(nk(2), 3), ...take(nk(3), 2)].map((k, i) => numQ(k, 9000 + seed * 10 + i));
    return {seed, qs: [...obj, ...nums], started: Date.now(), ans: {}, done: false};
  }
  const MOCK_MIN = 50;
  function mock() {
    const m = mk;
    if (!m) {
      const h = st.mock.hist.slice(-5).reverse();
      return `<section class="panel"><h2>Practice paper</h2>
        <p>A timed paper of <b>20 one-mark objective questions</b> (MCQ and Assertion–Reason) and <b>5 four-mark numerical questions</b> — 40 marks in ${MOCK_MIN} minutes, about half a CBSE paper. Questions are drawn in the CBSE 2025-26 proportion: Unit 1 Theoretical Framework 12 marks, Unit 2 Accounting Process 44, Unit 3 Financial Statements 24 (out of 80). The long questions (journal, ledger, final accounts) are practised in each chapter’s lab.</p>
        <div class="row"><button class="btn primary" type="button" id="mkStart">Start paper #${st.mock.seed} ▶</button>${st.mock.best != null ? `<span class="note">Best so far: <b>${st.mock.best} / 40</b></span>` : ''}</div>
        ${h.length ? `<h4>Recent papers</h4><ul class="whyl2">${h.map(x => `<li>Paper #${x.seed}: <b>${x.score} / 40</b> — objective ${x.obj} / 20, numerical ${x.num} / 20${x.min ? `, ${x.min} min` : ''}</li>`).join('')}</ul>` : ''}</section>`;
    }
    const left = Math.max(0, MOCK_MIN * 60 - Math.floor((Date.now() - m.started) / 1000));
    const qhtml = m.qs.map((q, i) => {
      const a = m.ans[i], res = m.done ? judge(q, a == null ? '' : a) : null;
      const mark = m.done ? `<span class="mkm ${res.ok ? 'ok' : 'no'}">${res.ok ? '✓' : '✗'} ${res.ok ? (q.type === 'Number' ? 4 : 1) : 0}/${q.type === 'Number' ? 4 : 1}</span>` : `<span class="mkm">${q.type === 'Number' ? 4 : 1} mark${q.type === 'Number' ? 's' : ''}</span>`;
      const opts = q.type === 'Number' ? `<input data-mi="${i}" inputmode="decimal" value="${esc(a == null ? '' : a)}" placeholder="₹" ${m.done ? 'disabled' : ''}>`
        : `<div class="mkopts">${q.opts.map((o, k) => `<label class="${m.done ? (k === q.a ? 'good' : String(k) === String(a) ? 'bad' : '') : ''}"><input type="radio" name="mk${i}" data-mi="${i}" value="${k}" ${String(a) === String(k) ? 'checked' : ''} ${m.done ? 'disabled' : ''}> ${String.fromCharCode(97 + k)}) ${safe(o)}</label>`).join('')}</div>`;
      const after = m.done && !res.ok ? `<div class="msg warn"><b>Answer: ${q.type === 'Number' ? '₹' + F(q.num.ans) : `(${String.fromCharCode(97 + q.a)}) ${safe(q.opts[q.a])}`}.</b> ${res.note ? `<div class="trapn">${esc(res.note)}</div>` : ''}<div class="why">${q.type === 'Number' ? q.why : safe(q.why)}</div></div>${res.mistake ? mistakeCard(res.mistake) : ''}` : '';
      return `<div class="mkq${m.done ? (res.ok ? ' ok' : ' no') : ''}" data-qid="${esc(q.qid)}"><div class="spread"><b>Q${i + 1}.</b>${mark}</div><div class="eyebrow">Ch ${esc(q.chs.join(', '))} · ${esc(q.type === 'Number' ? q.title : q.type)}</div><p>${safe(q.q)}</p>${opts}${after}</div>`;
    }).join('');
    return `<section class="panel" id="mkBox"><div class="spread"><h2>Practice paper #${m.seed}</h2>${m.done ? `<span class="stars">${m.score} / 40</span>` : `<span class="mktime" id="mkTime">⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left</span>`}</div>
      ${m.done ? `<div class="msg ok">Objective <b>${m.obj} / 20</b> · numerical <b>${m.num} / 20</b> · ${m.mins} min. Every question you missed is in <b>My mistakes</b> to try again.</div>` : ''}
      <div class="mkqs">${qhtml}</div>
      <div class="row">${m.done ? '<button class="btn primary" type="button" id="mkNew">New paper ▶</button><button class="btn small" type="button" id="mkBack">Back</button>' : '<button class="btn primary" type="button" id="mkSubmit">Submit the paper</button>'}</div></section>`;
  }
  function submitMock() {
    const m = mk; let obj = 0, num = 0;
    m.qs.forEach((q, i) => { const a = m.ans[i], res = judge(q, a == null ? '' : a); if (res.ok) { if (q.type === 'Number') num += 4; else obj += 1; } record(q, !!res.ok, res.blank ? false : res.mistake); });
    m.done = true; m.obj = obj; m.num = num; m.score = obj + num; m.mins = Math.max(1, Math.round((Date.now() - m.started) / 60000));
    st.mock.best = st.mock.best == null ? m.score : Math.max(st.mock.best, m.score); st.mock.hist.push({seed: m.seed, score: m.score, obj, num, min: m.mins}); st.mock.hist = st.mock.hist.slice(-20); st.mock.seed += 1; save();
  }

  /* ---------- My mistakes ---------- */
  function mistakes() {
    const M = E().MISTAKES, tl = Object.entries(st.tally).filter(([k]) => M[k]).sort((a, b) => b[1] - a[1]), boxN = Object.keys(st.box).length;
    const chRows = Object.keys(CH).filter(c => st.stats.byCh[c]).map(c => { const [r, d] = st.stats.byCh[c], p = Math.round(100 * r / d);
      return `<tr><td>Ch ${c} · ${esc(CH[c])}</td><td class="r num">${r} / ${d}</td><td><div class="acc"><i style="width:${p}%" class="${p >= 80 ? 'g' : p >= 50 ? 'a' : 'b'}"></i></div></td><td class="r num">${p}%</td><td><button class="btn small" type="button" data-prac="${c}">Practise</button></td></tr>`; }).join('');
    return `<section class="panel"><h2>My mistakes</h2>
      ${tl.length ? `<p class="note">The slips you have made so far, most frequent first. Each comes with the rule that fixes it.</p><div class="mlist">${tl.map(([k, n]) => `<div class="mrow"><span class="mn">${n}×</span><div><b>${esc(M[k].t)}</b><div class="note">${esc(M[k].fix)}</div></div><span class="row">${M[k].ch ? `<button class="btn small" type="button" data-prac="${M[k].ch}">Practise Ch ${M[k].ch}</button>` : ''}${M[k].go && !/^#\/exam/.test(M[k].go) ? `<a class="btn small" href="${esc(M[k].go)}">Open the lab</a>` : ''}</span></div>`).join('')}</div>`
        : '<p class="note">No mistakes recorded yet. Answer some questions in Practice or take a practice paper.</p>'}
      <div class="row"><button class="btn primary" type="button" id="mxReview" ${boxN ? '' : 'disabled'}>↺ Retry my ${boxN} missed question${boxN === 1 ? '' : 's'}</button>${tl.length || boxN ? '<button class="btn small" type="button" id="mxReset">Clear my record</button>' : ''}</div>
      <p class="note">A missed question comes back every few questions in Practice until you get it right three times.</p></section>
      ${chRows ? `<section class="panel"><h2>By chapter</h2><div class="tw"><table class="exacc"><thead><tr><th>Chapter</th><th class="r">Right</th><th>Accuracy</th><th class="r">%</th><th></th></tr></thead><tbody>${chRows}</tbody></table></div></section>` : ''}`;
  }

  let timer = null, reviewMode = false;
  function render(el, q) {
    const want = q && q.get && q.get('ch');
    if (want && CH[want]) { st.chs = [want]; st.tab = 'practice'; cur = null; fb = null; save(); history.replaceState(null, '', '#/exam'); }
    const tabs = [['practice', 'Practice'], ['mock', 'Practice paper'], ['mistakes', `My mistakes${Object.keys(st.box).length ? ` (${Object.keys(st.box).length})` : ''}`]];
    const total = E().TRAPS.length + (E().LABQ || []).length + packQ().length;
    el.innerHTML = `<section class="panel hero2"><div class="spread"><div><div class="eyebrow">Class 11 Accountancy · all chapters · CBSE 2025-26 pattern</div><h1>Exam Practice</h1></div>
        <div class="seg" id="exTab">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${st.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="note">${total} objective questions (${E().TRAPS.length} written around the traps students fall into, the rest from the chapter labs) and ${Object.keys(E().NUM).length} kinds of endless numerical questions whose wrong answers are diagnosed — type the figure a common slip gives, and you are told which slip it is. Questions you miss come back until you get them right.</p></section>
      ${st.tab === 'practice' ? practice() : st.tab === 'mock' ? mock() : mistakes()}`;
    wire(el);
  }
  function wire(el) {
    const again = () => render(el);
    $('#exTab').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; save(); again(); } };
    if (timer) { clearInterval(timer); timer = null; }
    if (st.tab === 'practice') {
      const reset = () => { cur = null; fb = null; pick = null; typed = ''; st.review = false; };
      el.querySelectorAll('[data-chs]').forEach(b => b.onclick = () => { const v = b.dataset.chs; st.chs = v === 'all' ? [] : UNITS[v.slice(1)].slice(); save(); reset(); again(); });
      el.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { const c = b.dataset.ch, all = UNITS[1].concat(UNITS[2], UNITS[3]); if (st.chs.length === all.length || Object.values(UNITS).some(u => u.length === st.chs.length && u.every(x => st.chs.includes(x)))) st.chs = []; st.chs = st.chs.includes(c) ? st.chs.filter(x => x !== c) : [...st.chs, c]; save(); reset(); again(); });
      $('#exKind').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { st.kind = b.dataset.k; save(); reset(); again(); } };
      if (!cur) return;
      const finish = (res, shown) => { fb = Object.assign({}, res, {shown}); if (!shown) record(cur, !!res.ok, res.mistake); else record(cur, false, false); again(); const f = $('#exQ .msg'); if (f) f.scrollIntoView({block: 'nearest'}); };
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (fb) return; pick = b.dataset.o; finish(judge(cur, pick), false); });
      if ($('#exIn')) { $('#exIn').oninput = e => { typed = e.target.value; }; $('#exIn').onkeydown = e => { if (e.key === 'Enter' && $('#exCheck')) $('#exCheck').click(); }; }
      if ($('#exCheck')) $('#exCheck').onclick = () => { const res = judge(cur, typed); if (res.blank) { $('#exIn').focus(); return; } finish(res, false); };
      if ($('#exShow')) $('#exShow').onclick = () => finish({ok: false}, true);
      if ($('#exNext')) $('#exNext').onclick = () => { cur = nextQuestion(); fb = null; pick = null; typed = ''; again(); $('#exQ') && $('#exQ').scrollIntoView({block: 'nearest'}); };
      return;
    }
    if (st.tab === 'mock') {
      if ($('#mkStart')) $('#mkStart').onclick = () => { mk = buildPaper(st.mock.seed); again(); };
      if ($('#mkNew')) $('#mkNew').onclick = () => { mk = buildPaper(st.mock.seed); again(); window.scrollTo({top: 0}); };
      if ($('#mkBack')) $('#mkBack').onclick = () => { mk = null; again(); };
      el.querySelectorAll('[data-mi]').forEach(i => { const f = () => { mk.ans[i.dataset.mi] = i.value; }; i.oninput = f; i.onchange = f; });
      if ($('#mkSubmit')) $('#mkSubmit').onclick = () => { submitMock(); again(); window.scrollTo({top: 0}); };
      if (mk && !mk.done) timer = setInterval(() => {
        const t = document.getElementById('mkTime'); if (!t) { clearInterval(timer); timer = null; return; }
        const left = Math.max(0, MOCK_MIN * 60 - Math.floor((Date.now() - mk.started) / 1000));
        t.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left`; t.classList.toggle('low', left < 300);
        if (!left) { clearInterval(timer); timer = null; submitMock(); again(); }
      }, 1000);
      return;
    }
    el.querySelectorAll('[data-prac]').forEach(b => b.onclick = () => { st.chs = [b.dataset.prac]; st.kind = 'mix'; st.tab = 'practice'; cur = null; fb = null; save(); again(); });
    if ($('#mxReview')) $('#mxReview').onclick = () => { if (!Object.keys(st.box).length) return; st.tab = 'practice'; st.chs = []; st.kind = 'mix'; st.review = true; cur = null; cur = nextQuestion(); fb = null; pick = null; typed = ''; save(); again(); };
    if ($('#mxReset')) $('#mxReset').onclick = () => { if (!confirm('Clear your score, mistakes and missed questions?')) return; st.tally = {}; st.box = {}; st.stats = {right: 0, done: 0, streak: 0, best: 0, byCh: {}}; save(); again(); };
  }

  UI.route('exam', {title: 'Exam Practice', icon: '🎯', render});
})();
