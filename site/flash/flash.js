/* Study Hub formula flashcards: one player for every deck (no libraries, works from file:// and offline).
   A deck page sets window.FC_CFG, loads this file, then its deck files (each calls FC.add({ch, title, unit, read, lab, topics, cards})),
   then calls FC.start(). Everything the student does is saved on this device in localStorage under "fc:<deck id>":
     sel  = ticked topics ["13|Simple interest", …]      mode = random | order | missed      len = cards per round (0 = all)
     k    = {cardId: {b: box 0–5, d: day it is due again, n: times seen, ok: times known}}
     sess = the round in progress {ids, i, res: {id: ok|no|skip}, again: {id: 1}, flip}
   Box rule (simple spaced repetition): "I knew it" moves a card up one box and it comes back after 0, 1, 3, 7, 14 or 30 days;
   "Not yet" puts it back in box 0 and it returns 4 cards later in the same round. Random rounds put new, missed and due cards first.
   Trap cards (card.kind = 'trap'): the front is a student's working with one slip, the back names the slip (note) and gives the
   correct working (a); mode = trap plays only those. Quick-fire "Which formula?" (mode = which): a deck may also call FC.which([{id, ch, set, q, opts, a, why}]) with recognise-the-type
   questions (imported from the chapter labs). They use the ticked chapters, the same boxes in k and a round of kind 'which'
   (sess.pick = option chosen on the current question, sess.show = {id: option indices shown}, sess.streak / best).
   Fill the gap (mode = gap): cards with a `gap` (a piece of the answer) show the answer with that piece hidden; flip to check.
   Exam-eve sprint (mode = sprint): one round of kind 'sprint' that mixes the ticked topics' cards (missed first, then due and new)
   with quick-fire questions, two cards to one question, and stops after SPRINT ms (sess.left counts down only while the round is on
   screen; when it reaches 0 the item on screen is finished, then the round ends). */
/* ⭐ Star / share links: site/community.js adds a small star to the top bar */
(function () { var me = document.currentScript; if (me && me.src && !window.HUBC) { var cm = document.createElement('script'); cm.src = me.src.replace(/flash\/flash\.js([?#].*)?$/, 'community.js'); document.head.appendChild(cm); } })();
(() => {
  const CFG = window.FC_CFG || {};
  /* wording that depends on the subject (a deck page may override any of these in FC_CFG.words) */
  const WD = Object.assign({gap: 'a formula with one piece hidden (a power, a sign, a denominator)', which: 'Which formula?',
    pick: 'the formula or method', cards: 'formula cards'}, CFG.words || {});
  const DECKS = [];            // in chapter order
  const KEY = 'fc:' + (CFG.id || 'deck');
  const GAP = [0, 1, 3, 7, 14, 30];
  const SPRINT = 10 * 60 * 1000;
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const load = () => { try { return Object.assign({sel: [], mode: 'random', len: 20, k: {}, sess: null}, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return {sel: [], mode: 'random', len: 20, k: {}, sess: null}; } };
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const CARD = {};             // id -> {card, deck}
  const WQ = {}, WQL = [];     // "Which formula?" questions: id -> item, and the list in chapter order
  const tkey = (ch, t) => ch + '|' + t;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chName = ch => (CFG.chapters || []).find(c => c[0] === ch) || [ch, 'Chapter ' + ch, ''];
  const state = id => S.k[id];
  const known = id => { const r = state(id); return !!r && r.b >= 1; };
  const missed = id => { const r = state(id); return !!r && r.b === 0 && r.n > 0; };
  const due = id => { const r = state(id); return !r || r.b === 0 || r.d <= today(); };
  const app = () => $('#app');
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function add(deck) {
    deck.cards.forEach(c => { CARD[c.id] = {card: c, deck}; });
    DECKS.push(deck); DECKS.sort((a, b) => a.ch - b.ch);
  }
  function which(items) { items.forEach(x => { if (!WQ[x.id]) { WQ[x.id] = x; WQL.push(x); } }); WQL.sort((a, b) => a.ch - b.ch); }
  const chOf = id => CARD[id] ? CARD[id].deck.ch : WQ[id] ? WQ[id].ch : null;
  const selChs = () => new Set(S.sel.map(k => +k.split('|')[0]));
  const whichSel = () => { const c = selChs(); return WQL.filter(x => c.has(x.ch)).map(x => x.id); };
  const allTopics = () => DECKS.flatMap(d => d.topics.map(t => tkey(d.ch, t.t)));
  const selected = () => { const s = new Set(S.sel); return DECKS.flatMap(d => d.cards.filter(c => s.has(tkey(d.ch, c.t))).map(c => c.id)); };
  const isTrap = id => CARD[id] && CARD[id].card.kind === 'trap';
  const nTraps = () => Object.keys(CARD).filter(isTrap).length;
  const hasGap = id => CARD[id] && !!CARD[id].card.gap;
  const nGaps = () => Object.keys(CARD).filter(hasGap).length;

  /* ---------- the top bar ---------- */
  function bar(extra = '') {
    return `<header class="fc-bar"><a class="fc-home" href="${esc(CFG.home || '../../../index.html')}" title="Back to the Study Hub">← <span>Study Hub</span></a>
      <div class="fc-ttl"><b>🃏 ${esc(CFG.title || 'Flashcards')}</b><small>${esc(CFG.subject || '')}</small></div>${extra}
      <button class="fc-icon" type="button" data-act="theme" title="Light / dark">◐</button></header>`;
  }
  function theme() {
    const dark = matchMedia('(prefers-color-scheme: dark)').matches, cur = document.documentElement.dataset.theme || (dark ? 'dark' : 'light'), next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; try { localStorage.setItem('hub:theme', JSON.stringify(next)); } catch (e) {}
  }

  /* ---------- 1. choose topics ---------- */
  let open = new Set();        // chapters whose topic list is expanded
  function counts(ids) { return {n: ids.length, known: ids.filter(known).length, missed: ids.filter(missed).length}; }
  function sprintQueue() {
    const order = ids => shuffle(ids.filter(missed)).concat(shuffle(ids.filter(id => due(id) && !missed(id))), shuffle(ids.filter(id => !due(id))));
    const c = order(selected()), w = order(whichSel()), q = [];
    while (c.length || w.length) { q.push(...c.splice(0, 2)); if (w.length) q.push(w.shift()); }
    return q;
  }
  function queue() {
    if (S.mode === 'sprint') return sprintQueue();
    const ids = S.mode === 'which' ? whichSel() : S.mode === 'trap' ? selected().filter(isTrap) : S.mode === 'gap' ? selected().filter(hasGap) : selected();
    let q;
    if (S.mode === 'order') q = ids.slice();
    else if (S.mode === 'missed') q = shuffle(ids.filter(missed));
    else { const first = shuffle(ids.filter(due)), later = shuffle(ids.filter(id => !due(id))); q = first.concat(later); }
    return S.len ? q.slice(0, S.len) : q;
  }
  function setup(msg = '') {
    const sel = new Set(S.sel), haveDeck = new Set(DECKS.map(d => d.ch));
    let units = '', lastUnit = null;
    (CFG.chapters || DECKS.map(d => [d.ch, d.title, d.unit])).forEach(([ch, title, unit]) => {
      if (unit !== lastUnit) { lastUnit = unit; units += `<div class="fc-unit">Unit ${esc(unit)}${CFG.units && CFG.units[unit] ? ' · ' + esc(CFG.units[unit]) : ''}</div>`; }
      const d = DECKS.find(x => x.ch === ch);
      if (!d) { units += `<div class="fc-ch soon"><span class="fc-num">${ch}</span><span class="fc-cht">${esc(title)}</span><span class="fc-tag">coming soon</span></div>`; return; }
      const keys = d.topics.map(t => tkey(ch, t.t)), on = keys.filter(k => sel.has(k)).length, c = counts(d.cards.map(x => x.id));
      const pct = c.n ? Math.round(100 * c.known / c.n) : 0;
      units += `<div class="fc-ch${on ? ' on' : ''}">
        <label class="fc-chk"><input type="checkbox" data-ch="${ch}" ${on === keys.length ? 'checked' : ''} ${on && on < keys.length ? 'data-mixed="1"' : ''}><span class="fc-num">${ch}</span><span class="fc-cht">${esc(title)}</span></label>
        <span class="fc-meter" title="${c.known} of ${c.n} cards known"><i style="width:${pct}%"></i></span><span class="fc-cnt">${c.known}/${c.n}</span>
        <button class="fc-more" type="button" data-open="${ch}" aria-expanded="${open.has(ch)}">${open.has(ch) ? 'Hide topics' : 'Topics'} <span>${on}/${keys.length}</span></button>
        ${open.has(ch) ? `<div class="fc-topics">${d.topics.map(t => { const ids = d.cards.filter(x => x.t === t.t).map(x => x.id), tc = counts(ids);
          return `<label><input type="checkbox" data-topic="${esc(tkey(ch, t.t))}" ${sel.has(tkey(ch, t.t)) ? 'checked' : ''}><span>${esc(t.t)}</span><small>${tc.n} card${tc.n === 1 ? '' : 's'}${tc.known ? ' · ' + tc.known + ' known' : ''}${tc.missed ? ' · ' + tc.missed + ' missed' : ''}</small></label>`; }).join('')}</div>` : ''}
      </div>`;
    });
    const W = S.mode === 'which', T = S.mode === 'trap', SP = S.mode === 'sprint', G = S.mode === 'gap';
    const ids = W ? whichSel() : T ? selected().filter(isTrap) : G ? selected().filter(hasGap) : SP ? selected().concat(whichSel()) : selected(), q = queue(), c = counts(ids),
      noun = W ? 'question' : T ? 'trap card' : G ? 'gap card' : SP ? 'item' : 'card';
    const sess = S.sess && S.sess.ids && S.sess.i < S.sess.ids.length ? S.sess : null;
    const sessChs = sess ? [...new Set(sess.ids.map(chOf).filter(Boolean))].map(n => 'Ch ' + n).join(', ') : '';
    const mode = (v, t, s) => `<label class="fc-opt"><input type="radio" name="mode" value="${v}" ${S.mode === v ? 'checked' : ''}><span><b>${t}</b><small>${s}</small></span></label>`;
    const len = v => `<label class="fc-len"><input type="radio" name="len" value="${v}" ${S.len === v ? 'checked' : ''}><span>${v || 'All'}</span></label>`;
    app().innerHTML = bar() + `<main class="fc-main">
      ${sess ? `<div class="fc-resume"><div><b>Continue where you left off</b><small>${sess.kind === 'gap' ? 'Fill the gap · ' : ''}${sess.kind === 'sprint' ? `10-minute sprint · ${clock(sess.left)} left · ${esc(sessChs)}` : `${sess.kind === 'which' ? esc(WD.which) + ' · question' : 'Card'} ${sess.i + 1} of ${sess.ids.length} · ${esc(sessChs)}`}</small></div><button class="fc-btn pri" data-act="resume">Continue ›</button><button class="fc-btn ghost" data-act="drop">Discard</button></div>` : ''}
      <section class="fc-panel"><div class="fc-h"><h2>1 · Choose topics</h2><span><button class="fc-link" data-act="all">All</button> · <button class="fc-link" data-act="none">None</button></span></div>
        <p class="fc-sub">Tick whole chapters, or open <b>Topics</b> to pick only some. Your choice is remembered on this device.</p>
        <div class="fc-chs">${units}</div></section>
      <section class="fc-panel"><div class="fc-h"><h2>2 · How</h2></div>
        <div class="fc-opts">${mode('sprint', '⏱ 10-minute exam-eve sprint', 'missed and due cards first, mixed with quick-fire questions; stops after 10 minutes')}${mode('random', 'Random mix', 'shuffled; new, missed and due cards first')}${mode('order', 'In book order', 'chapter by chapter, topic by topic')}${mode('missed', 'Only cards I missed', 'the ones marked "Not yet"')}${nGaps() ? mode('gap', 'Fill the gap', WD.gap + ': say it, then flip') : ''}${nTraps() ? mode('trap', 'Spot the mistake', 'only the 🪤 trap cards: find the slip in a worked answer') : ''}${WQL.length ? mode('which', WD.which + ' quick-fire', 'read a situation, pick ' + WD.pick + '; ' + WQL.length + ' questions from the labs') : ''}</div>
        ${SP ? '<p class="fc-sub fc-lens">The round lasts 10 minutes. The clock stops while you are away from the cards.</p>' : `<div class="fc-lens"><span>${W ? 'Questions' : 'Cards'} per round</span>${len(10)}${len(20)}${len(0)}</div>`}</section>
      <div class="fc-go">${msg ? `<p class="fc-msg">${esc(msg)}</p>` : ''}
        <button class="fc-btn pri big" data-act="start" ${q.length ? '' : 'aria-disabled="true"'}>${q.length ? SP ? 'Start the 10-minute sprint' : `Start · ${q.length} ${noun}${q.length > 1 ? 's' : ''}` : ids.length ? 'No missed cards here' : W && S.sel.length ? 'No quick-fire questions in these chapters' : T && S.sel.length ? 'No trap cards in these topics' : G && S.sel.length ? 'No fill-the-gap cards in these topics' : 'Tick at least one topic'}</button>
        <small>${ids.length ? `${c.n} ${noun}s in your ${W ? 'chapters' : 'topics'} · ${c.known} known · ${c.missed} missed` : ''}</small></div>
      <p class="fc-foot">Look at the question, say or write the answer, then flip the card. Keys: <kbd>Space</kbd> flip · <kbd>1</kbd> not yet · <kbd>2</kbd> I knew it · <kbd>→</kbd> skip · <kbd>←</kbd> back. Quick-fire: <kbd>1</kbd>–<kbd>7</kbd> pick · <kbd>Enter</kbd> next.
        <button class="fc-link" data-act="reset">Reset my progress</button></p>
      ${CFG.print ? `<p class="fc-foot fc-print">🖨 <b>Print and cut</b> (A4, questions on the front, answers on the back): ${DECKS.map(d => `<a href="${esc(CFG.print)}Flashcards_ch${String(d.ch).padStart(2, '0')}.pdf">Ch ${d.ch}</a>`).join(' · ')}${DECKS.length > 1 ? ` · <a href="${esc(CFG.print)}Flashcards_All.pdf">all chapters</a>` : ''}</p>` : ''}
    </main>`;
    app().querySelectorAll('input[data-mixed]').forEach(i => { i.indeterminate = true; });
  }
  function toggleChapter(ch, on) {
    const d = DECKS.find(x => x.ch === ch), keys = d.topics.map(t => tkey(ch, t.t)), s = new Set(S.sel);
    keys.forEach(k => on ? s.add(k) : s.delete(k));
    S.sel = allTopics().filter(k => s.has(k)); save();
  }

  /* ---------- 2. the round ---------- */
  function start(ids) {
    if (!ids.length) return setup(S.mode === 'missed' ? 'You have no missed cards in these topics. Well done!' : 'Tick at least one topic first.');
    S.sess = S.mode === 'sprint' && ids !== S.lastNo ? {kind: 'sprint', ids, i: 0, res: {}, again: {}, flip: false, pick: null, show: {}, streak: 0, best: 0, left: SPRINT}
      : S.mode === 'gap' && ids.every(hasGap) ? {kind: 'gap', ids, i: 0, res: {}, again: {}, flip: false}
      : WQ[ids[0]] ? {kind: 'which', ids, i: 0, res: {}, again: {}, pick: null, show: {}, streak: 0, best: 0} : {ids, i: 0, res: {}, again: {}, flip: false};
    save(); show();
  }
  const clock = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  function progress(s, what, tag) {
    if (s.kind !== 'sprint') return `<div class="fc-prog"><span>${what} <b>${s.i + 1}</b> of ${s.ids.length}</span><span class="fc-track"><i style="width:${Math.round(100 * s.i / s.ids.length)}%"></i></span><span class="fc-tagc">${tag}</span></div>`;
    return `<div class="fc-prog"><span class="fc-timer${s.left <= 0 ? ' over' : ''}" id="timer">${s.left > 0 ? '⏱ ' + clock(s.left) : "⏱ Time's up: finish this one"}</span><span class="fc-track"><i id="tbar" style="width:${Math.round(100 * (1 - s.left / SPRINT))}%"></i></span><span class="fc-tagc">${s.i} done · ${tag}</span></div>`;
  }
  let lastTick = Date.now(), sinceSave = 0;
  setInterval(() => {
    const now = Date.now(), dt = Math.min(now - lastTick, 2000), s = S.sess; lastTick = now;
    if (!s || s.kind !== 'sprint' || s.left <= 0 || !$('#timer') || document.hidden) return;
    s.left -= dt; sinceSave += dt;
    if (s.left <= 0) { s.left = 0; s.overAt = s.i; save(); }
    else if (sinceSave >= 5000) { sinceSave = 0; save(); }
    const el = $('#timer'), bar_ = $('#tbar');
    el.textContent = s.left > 0 ? '⏱ ' + clock(s.left) : "⏱ Time's up: finish this one"; el.classList.toggle('over', s.left <= 0);
    if (bar_) bar_.style.width = Math.round(100 * (1 - s.left / SPRINT)) + '%';
  }, 250);
  function cardHTML(c, d, back, gap) {
    const [, chTitle] = chName(d.ch), topic = d.topics.find(t => t.t === c.t) || {};
    const read = CFG.read && d.read ? `${CFG.read}${d.read}${topic.read ? '#' + topic.read : ''}` : '';
    const lab = d.lab ? `${CFG.root || ''}${d.lab}?sec=${encodeURIComponent(CFG.sec || '')}&ch=${d.ch}` : '';
    const chip = `<div class="fc-chip"><span>Ch ${d.ch} · ${esc(chTitle)}</span><b>${esc(c.t)}</b></div>`;
    const links = `<div class="fc-links">${read ? `<a href="${esc(read)}">📘 Read: ${esc(c.t)}</a>` : ''}${lab ? `<a href="${esc(lab)}">🧪 Practise in the lab</a>` : ''}</div>`;
    if (c.kind === 'trap') {
      const work = `<div class="fc-work"><div class="fc-lbl">🪤 Spot the mistake</div>${c.q}</div>`;
      if (!back) return `${chip}${work}<p class="fc-hint">One step is wrong. Find it and say the correct answer, then flip the card.</p>`;
      return `${chip}${work}<div class="fc-slip"><b>The slip:</b> ${c.note}</div><div class="fc-fix"><div class="fc-lbl">✓ Correct working</div>${c.a}</div>
        ${c.fig ? `<div class="fc-fig">${c.fig}</div>` : ''}${links}`;
    }
    if (gap && c.gap && !back) return `${chip}<div class="fc-qs">${c.q}</div><div class="fc-lbl">Fill the gap</div>
      <div class="fc-a fc-gapq"><div>${c.a.replace(c.gap, '<span class="fc-gap" aria-label="missing piece">?</span>')}</div></div><p class="fc-hint">What goes in the box? Say it, then flip the card.</p>`;
    if (!back) return `${chip}<div class="fc-q"><div>${c.q}</div></div><p class="fc-hint">Say it or write it down, then flip the card.</p>`;
    const e = c.ex;
    return `${chip}<div class="fc-qs">${c.q}</div>
      <div class="fc-a">${gap && c.gap ? c.a.replace(c.gap, `<mark class="fc-gapf">${c.gap}</mark>`) : c.a}</div>${c.note ? `<p class="fc-note">${c.note}</p>` : ''}
      ${c.fig ? `<div class="fc-fig">${c.fig}</div>` : ''}
      <div class="fc-ex"><div class="fc-lbl">Sample question</div><div class="fc-exq">${e.q}</div>
        <ol class="fc-steps">${e.s.map(s => `<li>${s}</li>`).join('')}</ol>
        <div class="fc-ans">Answer: <b>${e.ans}</b></div></div>
      ${c.trap ? `<p class="fc-trap">🪤 ${c.trap}</p>` : ''}
      ${links}`;
  }
  function show() {
    const s = S.sess;
    if (!s) return setup();
    if (s.i >= s.ids.length || (s.kind === 'sprint' && s.left <= 0 && s.i > s.overAt)) return done();
    if (WQ[s.ids[s.i]]) return showWhich();
    const id = s.ids[s.i], it = CARD[id];
    if (!it) { s.ids.splice(s.i, 1); save(); return show(); }
    const {card: c, deck: d} = it, n = s.ids.length, r = state(id);
    const tag = c.kind === 'trap' && !r ? 'New trap card' : !r ? 'New card' : r.b === 0 ? 'You missed this last time' : r.b >= 3 ? 'You know this well' : 'Seen before';
    app().innerHTML = bar(`<button class="fc-icon wide" type="button" data-act="topics" title="Back to the topic list">☰ <span>Topics</span></button>`) + `<main class="fc-main play">
      ${progress(s, 'Card', tag)}
      <article class="fc-card${s.flip ? ' back' : ''}" id="card" tabindex="0" aria-live="polite" ${s.flip ? '' : 'role="button" aria-label="Flip the card"'}>${cardHTML(c, d, s.flip, s.kind === 'gap')}</article>
      <div class="fc-acts">${s.flip
        ? `<button class="fc-btn no" data-act="no"><span>✗</span> Not yet</button><button class="fc-btn ok" data-act="ok"><span>✓</span> I knew it</button>`
        : `${s.kind === 'sprint' ? '' : `<button class="fc-btn ghost" data-act="prev" ${s.i ? '' : 'aria-disabled="true"'}>‹ Back</button>`}<button class="fc-btn pri" data-act="flip">Flip the card</button><button class="fc-btn ghost" data-act="skip">Skip ›</button>`}</div>
    </main>`;
    if (s.flip) $('#card').focus({preventScroll: true});
  }
  function flip() {
    const s = S.sess; if (!s || s.flip) return;
    const el = $('#card');
    const go = () => { s.flip = true; save(); show(); window.scrollTo({top: 0}); };
    if (!el || reduce()) return go();
    el.classList.add('turn'); setTimeout(() => { go(); const n = $('#card'); if (n) { n.classList.add('turn'); requestAnimationFrame(() => requestAnimationFrame(() => n.classList.remove('turn'))); } }, 140);
  }
  function rate(ok) {
    const s = S.sess, id = s.ids[s.i], r = S.k[id] || {b: 0, d: 0, n: 0, ok: 0};
    r.n++; if (ok) { r.ok++; r.b = Math.min(r.b + 1, GAP.length - 1); r.d = today() + GAP[r.b]; } else { r.b = 0; r.d = today(); }
    S.k[id] = r; s.res[id] = ok ? 'ok' : 'no';
    if (!ok && !s.again[id]) { s.again[id] = 1; s.ids.splice(Math.min(s.i + 4, s.ids.length), 0, id); }
    s.i++; s.flip = false; save(); show();
  }
  function skip() { const s = S.sess; if (!(s.ids[s.i] in s.res)) s.res[s.ids[s.i]] = 'skip'; s.i++; s.flip = false; save(); show(); }
  function prev() { const s = S.sess; if (s.i > 0 && s.kind !== 'sprint') { s.i--; s.flip = false; save(); show(); } }

  /* ---------- 2b. "Which formula?" quick-fire ---------- */
  function shown(x) {          // up to 4 options: all of them if the set has 4 or fewer, else the right one + 3 others; kept in the set's own order
    const s = S.sess;
    if (!s.show[x.id]) {
      const all = x.opts.map((_, k) => k);
      s.show[x.id] = all.length <= 4 ? all : [x.a].concat(shuffle(all.filter(k => k !== x.a)).slice(0, 3)).sort((p, q) => p - q);
    }
    return s.show[x.id];
  }
  function showWhich() {
    const s = S.sess, id = s.ids[s.i], x = WQ[id];
    if (!x) { s.ids.splice(s.i, 1); save(); return show(); }
    s.show = s.show || {}; s.streak = s.streak || 0; s.best = s.best || 0;
    const n = s.ids.length, r = state(id), opts = shown(x), picked = s.pick != null, right = s.pick === x.a;
    const done_ = Object.values(s.res).filter(v => v !== 'no').length;
    const tag = !r ? 'New' : r.b === 0 ? 'You missed this last time' : r.b >= 3 ? 'You know this well' : 'Seen before';
    const [, chTitle] = chName(x.ch);
    app().innerHTML = bar(`<button class="fc-icon wide" type="button" data-act="topics" title="Back to the topic list">☰ <span>Topics</span></button>`) + `<main class="fc-main play">
      ${progress(s, 'Question', tag)}
      <div class="fc-score"><span>Score <b>${done_}</b></span><span>Streak <b>${s.streak}</b>${s.streak >= 3 ? ' 🔥' : ''}</span><span>Best <b>${s.best}</b></span></div>
      <article class="fc-card wq" id="card" tabindex="-1" aria-live="polite">
        <div class="fc-chip"><span>Ch ${x.ch} · ${esc(chTitle)}</span><b>${esc(x.set)}</b></div>
        <div class="fc-wq">${esc(x.q)}</div>
        <div class="fc-wopts">${opts.map((k, j) => {
          const cls = !picked ? '' : k === x.a ? ' right' : k === s.pick ? ' wrong' : ' dim';
          return `<button class="fc-wo${cls}" data-pick="${k}" ${picked ? 'aria-disabled="true"' : ''}><kbd>${j + 1}</kbd><span>${esc(x.opts[k])}</span>${picked && k === x.a ? '<i>✓</i>' : picked && k === s.pick ? '<i>✗</i>' : ''}</button>`; }).join('')}</div>
        ${picked ? `<div class="fc-why ${right ? 'ok' : 'no'}"><b>${right ? '✓ Right.' : '✗ Not quite: it is ' + esc(x.opts[x.a]) + '.'}</b> ${esc(x.why)}${right ? '' : '<small>This one comes back in a few questions.</small>'}</div>` : `<p class="fc-hint">Pick ${esc(WD.pick)} you would use. No working needed.</p>`}
      </article>
      <div class="fc-acts">${picked ? `<button class="fc-btn pri" data-act="next">Next ›</button>` : `<button class="fc-btn ghost" data-act="topics">End the round</button>`}</div>
    </main>`;
    if (picked) { const b = app().querySelector('[data-act="next"]'); if (b) b.focus({preventScroll: true}); }
  }
  function pick(k) {
    const s = S.sess; if (!s || !WQ[s.ids[s.i]] || s.pick != null) return;
    const id = s.ids[s.i], x = WQ[id], ok = k === x.a, r = S.k[id] || {b: 0, d: 0, n: 0, ok: 0};
    r.n++; if (ok) { r.ok++; r.b = Math.min(r.b + 1, GAP.length - 1); r.d = today() + GAP[r.b]; } else { r.b = 0; r.d = today(); }
    S.k[id] = r; s.pick = k;
    if (!(id in s.res) || s.res[id] === 'no') s.res[id] = ok ? (s.again[id] ? 'fixed' : 'ok') : 'no';
    if (ok) { s.streak++; s.best = Math.max(s.best, s.streak); } else { s.streak = 0; if (!s.again[id]) { s.again[id] = 1; s.ids.splice(Math.min(s.i + 4, s.ids.length), 0, id); } }
    save(); showWhich();
  }
  function next() { const s = S.sess; if (!s || s.pick == null) return; s.i++; s.pick = null; save(); show(); window.scrollTo({top: 0}); }

  /* ---------- 3. end of the round ---------- */
  function done() {
    const s = S.sess, uniq = [...new Set(s.ids)];
    if (s.kind === 'which') return doneWhich(s, uniq);
    if (s.kind === 'sprint') return doneSprint(s);
    const ok = uniq.filter(id => s.res[id] === 'ok'), no = uniq.filter(id => s.res[id] === 'no'), sk = uniq.filter(id => s.res[id] === 'skip');
    app().innerHTML = bar() + `<main class="fc-main">
      <section class="fc-panel fc-done"><h2>Round finished 🎉</h2>
        <div class="fc-stats"><div class="ok"><b>${ok.length}</b><span>I knew it</span></div><div class="no"><b>${no.length}</b><span>Not yet</span></div><div><b>${sk.length}</b><span>Skipped</span></div></div>
        ${no.length ? `<h3>Look at these once more</h3><ul class="fc-list">${no.map(id => { const {card: c, deck: d} = CARD[id];
          return `<li><details><summary><span>Ch ${d.ch} · ${esc(c.t)}</span>${c.q}</summary><div class="fc-a">${c.a}</div></details></li>`; }).join('')}</ul>` : '<p class="fc-sub">Every card in this round is known. Try a new round, or tick more topics.</p>'}
        <div class="fc-acts end">${no.length ? `<button class="fc-btn pri" data-act="again">Go again: the ${no.length} I missed</button>` : ''}
          <button class="fc-btn ${no.length ? '' : 'pri'}" data-act="new">New round</button><button class="fc-btn ghost" data-act="topics">Change topics</button></div></section></main>`;
    S.lastNo = no; S.sess = null; save();
  }

  function doneSprint(s) {
    const seen = [...new Set(s.ids.slice(0, s.i))], res = id => s.res[id];
    const ok = seen.filter(id => res(id) === 'ok' || res(id) === 'fixed'), no = seen.filter(id => res(id) === 'no' || res(id) === 'fixed');
    const used = SPRINT - Math.max(0, s.left);
    const item = id => { if (WQ[id]) { const x = WQ[id]; return `<li><details><summary><span>Ch ${x.ch} · quick-fire · ${esc(x.set)}</span>${esc(x.q)}</summary><div class="fc-a"><b>${esc(x.opts[x.a])}</b> · ${esc(x.why)}</div></details></li>`; }
      const {card: c, deck: d} = CARD[id];
      return `<li><details><summary><span>Ch ${d.ch} · ${esc(c.t)}${c.kind === 'trap' ? ' · 🪤 trap' : ''}</span>${c.kind === 'trap' ? 'The slip: ' + c.note : c.q}</summary><div class="fc-a">${c.a}</div></details></li>`; };
    app().innerHTML = bar() + `<main class="fc-main">
      <section class="fc-panel fc-done"><h2>${s.left <= 0 ? "Time's up ⏱" : 'Sprint finished 🎉'}</h2>
        <p class="fc-sub">${seen.length} item${seen.length === 1 ? "" : "s"} in ${clock(used)} (min:sec) · ${s.ids.length - s.i > 0 ? (new Set(s.ids.slice(s.i)).size) + ' more were waiting' : 'you went through everything in your topics'}</p>
        <div class="fc-stats"><div class="ok"><b>${ok.length}</b><span>known / right</span></div><div class="no"><b>${no.length}</b><span>not yet</span></div><div><b>${s.best || 0}</b><span>best quick-fire streak</span></div></div>
        ${no.length ? `<h3>Read these once more before the exam</h3><ul class="fc-list">${no.map(item).join('')}</ul>` : '<p class="fc-sub">Nothing missed in this sprint.</p>'}
        <div class="fc-acts end">${no.length ? `<button class="fc-btn pri" data-act="again">Go again: the ${no.length} I missed</button>` : ''}
          <button class="fc-btn ${no.length ? '' : 'pri'}" data-act="new">Another 10 minutes</button><button class="fc-btn ghost" data-act="topics">Change topics</button></div></section></main>`;
    S.lastNo = no; S.sess = null; save();
  }
  function doneWhich(s, uniq) {
    const first = uniq.filter(id => s.res[id] === 'ok'), fixed = uniq.filter(id => s.res[id] === 'fixed'), no = uniq.filter(id => s.res[id] !== 'ok');
    app().innerHTML = bar() + `<main class="fc-main">
      <section class="fc-panel fc-done"><h2>Quick-fire finished 🎉</h2>
        <div class="fc-stats"><div class="ok"><b>${first.length}/${uniq.length}</b><span>right first time</span></div><div><b>${fixed.length}</b><span>right on the second go</span></div><div><b>${s.best}</b><span>best streak</span></div></div>
        ${no.length ? `<h3>Remember these</h3><ul class="fc-list">${no.map(id => { const x = WQ[id];
          return `<li><details><summary><span>Ch ${x.ch} · ${esc(x.set)}</span>${esc(x.q)}</summary><div class="fc-a"><b>${esc(x.opts[x.a])}</b> · ${esc(x.why)}</div></details></li>`; }).join('')}</ul>` : '<p class="fc-sub">Every question right first time. Tick more chapters, or flip the ' + esc(WD.cards) + '.</p>'}
        <div class="fc-acts end">${no.length ? `<button class="fc-btn pri" data-act="again">Go again: the ${no.length} I missed</button>` : ''}
          <button class="fc-btn ${no.length ? '' : 'pri'}" data-act="new">New round</button><button class="fc-btn ghost" data-act="topics">Change topics</button></div></section></main>`;
    S.lastNo = no; S.sess = null; save();
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act],[data-open],[data-pick]');
    if (!t) { if (e.target.closest('#card') && S.sess && !S.sess.flip && !e.target.closest('a')) flip(); return; }
    if (t.getAttribute('aria-disabled') === 'true') return;
    if (t.dataset.pick) return pick(+t.dataset.pick);
    if (t.dataset.open) { const ch = +t.dataset.open; open.has(ch) ? open.delete(ch) : open.add(ch); return setup(); }
    const act = t.dataset.act;
    if (act === 'theme') return theme();
    if (act === 'all') { S.sel = allTopics(); save(); return setup(); }
    if (act === 'none') { S.sel = []; save(); return setup(); }
    if (act === 'start') return start(queue());
    if (act === 'resume') return show();
    if (act === 'drop') { S.sess = null; save(); return setup(); }
    if (act === 'topics') { if (S.sess && S.sess.i >= S.sess.ids.length) S.sess = null; save(); return setup(); }
    if (act === 'reset') { if (confirm('Forget which cards you know on this device? Your ticked topics stay.')) { S.k = {}; S.sess = null; save(); setup(); } return; }
    if (act === 'flip') return flip();
    if (act === 'ok') return rate(true);
    if (act === 'no') return rate(false);
    if (act === 'skip') return skip();
    if (act === 'prev') return prev();
    if (act === 'next') return next();
    if (act === 'again') { S.lastNo = shuffle((S.lastNo || []).filter(id => CARD[id] || WQ[id])); return start(S.lastNo); }
    if (act === 'new') return start(queue());
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.ch) { toggleChapter(+t.dataset.ch, t.checked); return setup(); }
    if (t.dataset.topic) { const s = new Set(S.sel); t.checked ? s.add(t.dataset.topic) : s.delete(t.dataset.topic); S.sel = allTopics().filter(k => s.has(k)); save(); return setup(); }
    if (t.name === 'mode') { S.mode = t.value; save(); return setup(); }
    if (t.name === 'len') { S.len = +t.value; save(); return setup(); }
  });
  document.addEventListener('keydown', e => {
    if (!S.sess || S.sess.i >= S.sess.ids.length || !$('#card') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest('input,textarea,select') || (e.target.closest('a,button') && (e.key === ' ' || e.key === 'Enter'))) return;
    const k = e.key;
    if (WQ[S.sess.ids[S.sess.i]]) {
      if (S.sess.pick == null && /^[1-9]$/.test(k)) { const o = app().querySelectorAll('[data-pick]')[+k - 1]; if (o) pick(+o.dataset.pick); }
      else if (S.sess.pick != null && (k === 'Enter' || k === ' ' || k === 'ArrowRight')) { e.preventDefault(); next(); }
      return;
    }
    if ((k === ' ' || k === 'Enter') && !S.sess.flip) { e.preventDefault(); flip(); }
    else if (k === '1' && S.sess.flip) rate(false);
    else if (k === '2' && S.sess.flip) rate(true);
    else if (k === 'ArrowRight') skip();
    else if (k === 'ArrowLeft') prev();
  });

  /* ---------- start: #ch=13 (from a chapter's 🃏 pill) ticks that chapter ---------- */
  function begin() {
    if (!DECKS.length) { app().innerHTML = bar() + '<main class="fc-main"><p class="fc-msg">No cards yet.</p></main>'; return; }
    const valid = new Set(allTopics());
    S.sel = S.sel.filter(k => valid.has(k));
    const m = /ch=(\d+)/.exec(location.hash);
    if (m && DECKS.some(d => d.ch === +m[1])) {
      const ch = +m[1]; S.sel = DECKS.find(d => d.ch === ch).topics.map(t => tkey(ch, t.t)); open = new Set([ch]); save();
      history.replaceState(null, '', location.pathname + location.search);
    } else if (!S.sel.length && !localStorage.getItem(KEY)) S.sel = allTopics();
    setup();
  }
  window.FC = {add, which, start: begin, _state: () => S, _cards: () => CARD, _which: () => WQ};
})();
