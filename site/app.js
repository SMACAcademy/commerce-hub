/* Study Hub home page: reads site/catalog.json (made by tools/build_site.py) and renders it. No libraries. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const KIND = {detail: ['📘', 'Notes'], cheat: ['🗂️', 'Cheat sheet'], quick: ['⚡', 'One-glance'], answers: ['✍️', 'Book answers']};
  const SHORT = {'Cheat sheet': 'Cheat', 'One-glance': 'Glance', 'Foundation lab': 'Basics lab', 'Practise & test': 'Test', 'Book answers': 'Answers'};
  const lbl2 = l => SHORT[l] ? `<span class="l">${l}</span><span class="s">${SHORT[l]}</span>` : l;
  const size = kb => kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB';
  const pg = f => f && f.pages ? `${f.pages} page${f.pages > 1 ? 's' : ''}` : '';
  const enc = p => p.split('/').map(encodeURIComponent).join('/');
  const href = (f, title) => f.ext === 'pdf' ? `site/view.html?f=${encodeURIComponent(f.path)}&t=${encodeURIComponent(title)}` : enc(f.path);
  const seen = new Set(store.get('hub:seen', []));
  let CAT = null;
  // Navigation: a class (11 or 12), then a subject of that class. Remembered on this device; the address (#c11-acc) can open it.
  const SUBJECTS = [['acc', 'Accountancy', '📒'], ['bst', 'Business Studies', '🏪'], ['eco', 'Economics', '📈'], ['maths', 'Applied Maths', '📐']];
  let CLS = store.get('hub:class', '11'), SUBJ = store.get('hub:subj', {});
  const secOf = (cls, subj) => CAT.sections.find(s => s.class === cls && s.subject === subj);
  const subjOf = cls => { const want = SUBJ[cls] || 'acc'; return secOf(cls, want) ? want : (SUBJECTS.find(([k]) => secOf(cls, k)) || ['acc'])[0]; };

  /* ---------- theme ---------- */
  $('#theme').onclick = () => {
    const dark = matchMedia('(prefers-color-scheme: dark)').matches, cur = document.documentElement.dataset.theme || (dark ? 'dark' : 'light'), next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; store.set('hub:theme', next);
  };

  /* ---------- who is signed in (only when served by tools/serve_site.py or a host with the same /api/me) ---------- */
  // the public website (tools/publish_site.py) has no sign-in: it marks index.html with <meta name="hub-public">
  const PUBLIC = !!document.querySelector('meta[name="hub-public"]');
  if (!PUBLIC) fetch('api/me', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).then(me => {
    if (me && me.name) { $('#hello').textContent = `Hi, ${me.name}`; $('#logout').hidden = false; }
  }).catch(() => {});
  if ($('#logout')) $('#logout').onclick = async e => {   // the public website has no Sign out link
    e.preventDefault();
    try { for (const k of await caches.keys()) if (k.startsWith('hub-')) await caches.delete(k); } catch (err) {}
    location.href = 'logout';
  };

  /* ---------- link builders ---------- */
  const rec = (title, kind, sec) => `data-rec="${esc(JSON.stringify({title, kind, sec}))}"`;
  function pill(f, kind, title, sec, ctx) {
    const [ic, lbl] = KIND[kind] || ['📄', 'PDF'], h = href(f, title);
    return `<a class="pill ${kind}${seen.has(f.path) ? ' seen' : ''}" href="${esc(h)}" ${rec(title, lbl, sec)} title="${esc(lbl + ' · ' + pg(f) + ' · ' + size(f.kb))}">${ic} ${lbl}${f.pages ? `<small>${f.pages}p</small>` : ''}</a>`;
  }
  // ?sec=&ch= tell the lab's Study Hub bar (site/labnav.js) which class and chapter it was opened from
  function labPill(L, sec, ch) {
    const q = ch ? `?sec=${encodeURIComponent(sec.id)}&ch=${encodeURIComponent(ch.num != null ? String(ch.num) : ch.title)}` : '';
    return `<a class="pill lab${seen.has(L.path) ? ' seen' : ''}" href="${esc(enc(L.path) + q)}" ${rec(L.title, 'Lab', sec.short)} title="${esc(L.title)}">🧪 ${lbl2(L.foundation ? (L.pill || 'Foundation lab') : 'Lab')}</a>`;
  }
  function appPill(A, sec) {
    return `<a class="pill app${seen.has(A.path + A.route) ? ' seen' : ''}" href="${esc(enc(A.path) + A.route)}" ${rec(A.what || A.title, 'Practise', sec)} title="${esc((A.what || 'Practise') + ' — ' + A.title)}">${A.icon || '🌐'} ${lbl2(A.label || 'Practise')}</a>`;
  }
  function readPill(path, kind, title, sec) {
    const [ic, lbl] = KIND[kind];
    return `<a class="pill ${kind}${seen.has(path) ? ' seen' : ''}" href="${esc(path)}" ${rec(title, lbl, sec)}>${ic} ${lbl2(lbl)}</a>`;
  }
  function chapRow(sec, ch, showSec) {
    const name = ch.num != null ? `Ch ${ch.num} · ${ch.title}` : ch.title, read = ch.read || {};
    const docs = ['detail', 'cheat', 'quick', 'answers'].map(k => read[k] ? readPill(read[k], k, `${name} — ${KIND[k][1]}`, sec.short) : ch.files[k] ? pill(ch.files[k], k, `${name} — ${KIND[k][1]}`, sec.short) : '').filter(Boolean);
    const pills = [...(ch.labs || []).map(L => labPill(L, sec, ch)), ...(ch.apps || []).map(A => appPill(A, sec.short)), ...docs];
    return `<div class="chap" style="--sa:var(--${sec.accent})"><div class="cn">${ch.num != null ? ch.num : '★'}</div><div class="ct">${showSec ? `<span class="sbadge">${esc(sec.short)}</span>` : ''}<span class="cnn">${ch.num != null ? ch.num + '.' : ''}</span><b>${esc(ch.title)}</b></div>${ch.sub ? `<div class="csub">${esc(ch.sub)}</div>` : '<div></div>'}<div class="pills">${pills.join('')}</div></div>`;
  }
  function bigCard(f, title, note, kind, sec) {
    const ic = f.icon || (kind === 'lab' ? '🧪' : (KIND[kind] || ['📄'])[0]);
    return `<a class="big ${kind === 'lab' ? 'lab' : ''}" href="${esc(href(f, title))}" ${rec(title, kind === 'lab' ? 'Lab' : (KIND[kind] || [0, 'PDF'])[1], sec.short)}><span class="ic">${ic}</span><span><b>${esc(title)}</b><span>${esc(note || [pg(f), size(f.kb)].filter(Boolean).join(' · '))}</span></span></a>`;
  }
  function fileRow(f, title, sec) {
    const ext = f.ext.toUpperCase(), dl = f.ext !== 'pdf' && f.ext !== 'html';
    const ic = f.built ? '🎯' : f.ext === 'html' ? '🧪' : f.ext === 'pdf' ? '📄' : '⬇️', note = f.built ? 'Learning App' : [pg(f), size(f.kb)].filter(Boolean).join(' · ');
    return `<a class="row" href="${esc(href(f, title))}" ${dl ? 'download' : ''} ${rec(title, f.built ? 'Learning App' : ext, sec.short)}><b>${ic} ${esc(title)}</b><span>${esc(note)}</span></a>`;
  }
  function unitOf(ch) { const p = (ch.unit || '').split(' · '); return p.slice(1).join(' · ') || 'Chapters'; }

  /* ---------- sections ---------- */
  function sectionHTML(sec) {
    let h = `<section class="panel subject" id="sec-${sec.id}" style="--sa:var(--${sec.accent})">
      <div class="shead"><div><div class="eyebrow">${esc(sec.code)}</div><h2>${esc(sec.title)} <span class="clsbadge">Class ${esc(sec.class)}</span></h2></div>
      ${sec.chapters.length || sec.guides.length ? `<button class="icon-btn" type="button" data-offline="${sec.id}" hidden>⤓ Save for offline</button>` : ''}</div>`;
    // Accountancy has two kinds of material: the practice-and-test Learning App, and our own notes, labs and simulations
    const apps = sec.labs.filter(L => L.app), notesLabs = sec.labs.filter(L => !L.app);
    apps.forEach(A => { h += `<a class="appban" href="${esc(enc(A.path))}" ${rec(A.title, 'Learning App', sec.short)}><span class="ic">🎯</span><span><small>Practise &amp; test</small><b>${esc(A.title)}</b><span>${esc(A.note)}</span></span><span class="go">Open ›</span></a>`; });
    const hasNotes = sec.readIndex || notesLabs.length || sec.guides.length || sec.chapters.length;
    if (apps.length && hasNotes) h += `<div class="kindhead">📘 Study notes, labs and simulations</div>`;
    if (sec.planned) h += `<div class="soon"><span class="tagx">Coming next</span><p>${esc(sec.planned)}</p></div>`;
    sec = Object.assign({}, sec, {labs: notesLabs});
    const readCard = sec.readIndex ? `<a class="big lab" href="${esc(sec.readIndex)}" ${rec(sec.title + ' — all chapters', 'Contents', sec.short)}><span class="ic">📖</span><span><b>Read online</b><span>All chapters &amp; topics · works on a phone</span></span></a>` : '';
    const main = [...sec.labs.map(L => bigCard(L, L.title, L.note, 'lab', sec)), readCard].filter(Boolean);
    if (main.length) {
      h += `<div class="hero">${main.join('')}</div>`;
      if (sec.guides.length) h += `<div class="books"><span class="lbl">Full books (PDF)</span>${sec.guides.map(g => { const [ic] = KIND[g.kind] || ['📄']; return `<a class="pill" href="${esc(href(g, sec.title + ' — ' + g.title))}" ${rec(sec.title + ' — ' + g.title, 'PDF', sec.short)} title="${esc(pg(g) + ' · ' + size(g.kb))}">${ic} ${esc(g.title)}<small>${g.pages || ''}p</small></a>`; }).join('')}</div>`;
    } else if (sec.guides.length) h += `<div class="hero">${sec.guides.map(g => bigCard(g, g.title, '', g.kind, sec)).join('')}</div>`;
    if (sec.chapters.length) {
      let unit = null; h += '<div class="chaps">';
      sec.chapters.forEach(ch => {
        const u = unitOf(ch);
        if (u !== unit) { unit = u; const mp = (ch.marks || '').split(' · '), marks = (/^Units\s/.test(mp[0]) ? mp : mp.slice(1)).join(' · ') /* "Units 1–2 · 16 marks" = shared by a pair of units */; h += `<div class="unit"><h3>${esc(u)}</h3><span>${esc(marks)}</span></div>`; }
        h += chapRow(sec, ch, false);
      });
      h += '</div>';
    }
    if (sec.extras.length) h += `<div class="unit"><h3>Project, practicals &amp; extras</h3><span></span></div><div class="chaps">${sec.extras.map(x => chapRow(sec, x, false)).join('')}</div>`;
    if (sec.more.length && sec.moreTitle) h += `<div class="unit"><h3>${esc(sec.moreTitle)}</h3><span>${sec.more.length}</span></div><div class="rows">${sec.more.map(m => fileRow(m, m.title, sec)).join('')}</div>`;
    else if (sec.more.length) h += `<details class="more"><summary>More for ${esc(sec.short)} (${sec.more.length})</summary><div class="rows">${sec.more.map(m => fileRow(m, m.title, sec)).join('')}</div></details>`;
    return h + '</section>';
  }
  function renderSections() {
    const sec = secOf(CLS, subjOf(CLS));
    $('#sections').innerHTML = sec ? sectionHTML(sec) : '<p class="empty">Nothing here yet.</p>';
    setupOffline();
  }
  /** featured apps (none today: everything is reached by class → subject) */
  function renderFeatured() {
    const list = CAT.featured || [], box = $('#featured');
    box.hidden = !list.length;
    box.innerHTML = list.map(f => { const sec = CAT.sections.find(s => s.id === f.sec);
      return `<a class="feat" href="${esc(enc(f.path))}" ${rec(f.title, 'App', sec ? sec.short : '')}><span class="ic">${esc(f.icon || '★')}</span><span><small>${sec ? esc(sec.title) + ' · ' : ''}New</small><b>${esc(f.title)}</b><span>${esc(f.note)}</span></span><span class="go">Open ›</span></a>`; }).join('');
  }
  function renderNav() {
    const cur = subjOf(CLS);
    $('#classsw').innerHTML = ['11', '12'].map(c => `<button type="button" role="tab" data-cls="${c}" aria-selected="${c === CLS}">Class ${c}</button>`).join('');
    $('#subjtabs').innerHTML = SUBJECTS.filter(([k]) => secOf(CLS, k)).map(([k, l, ic]) => { const x = secOf(CLS, k), soon = x.planned && !x.chapters.length && !x.labs.length;
      return `<button class="chip" type="button" role="tab" data-subj="${k}" aria-pressed="${k === cur}" style="--sa:var(--${x.accent})">${ic} ${esc(l)}${soon ? '<small>soon</small>' : ''}</button>`; }).join('');
  }
  /** open a class and subject ('11'|'12', 'acc'|'bst'|'eco'|'maths'), or a section id alone; scrolls to the library unless told not to */
  function open(cls, subj, scroll = true) {
    if (cls && !subj && !/^1[12]$/.test(cls)) { const x = CAT.sections.find(y => y.id === cls); if (x) { cls = x.class; subj = x.subject; } }
    if (cls) CLS = String(cls);
    if (subj) SUBJ[CLS] = subj;
    store.set('hub:class', CLS); store.set('hub:subj', SUBJ);
    $('#q').value = ''; showSearch(''); renderNav(); renderSections();
    try { history.replaceState(null, '', `#c${CLS}-${subjOf(CLS)}`); } catch (e) {}
    if (scroll) { const lib = $('#library').getBoundingClientRect().top + scrollY; window.scrollTo({top: lib, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
    document.dispatchEvent(new CustomEvent('hub:open', {detail: {cls: CLS, subj: subjOf(CLS)}}));
  }
  window.HUB_OPEN = (cls, subj) => { if (CAT) open(cls, subj); };
  // switching class keeps the subject when the other class has it (Economics 11 → Economics 12)
  $('#classsw').onclick = e => { const b = e.target.closest('[data-cls]'); if (!b) return; const cur = subjOf(CLS); open(b.dataset.cls, secOf(b.dataset.cls, cur) ? cur : null, false); };
  addEventListener('hashchange', () => { const m = /^#c(11|12)-(acc|bst|eco|maths)$/.exec(location.hash); if (m && CAT) open(m[1], m[2]); });
  $('#subjtabs').onclick = e => { const b = e.target.closest('[data-subj]'); if (b) open(null, b.dataset.subj, false); };

  /* ---------- search ---------- */
  let INDEX = [];
  function buildIndex() {
    INDEX = [];
    CAT.sections.forEach(sec => {
      [...sec.chapters, ...sec.extras].forEach(ch => INDEX.push({sec, text: [ch.title, ch.sub, ch.unit, `ch ${ch.num}`, `chapter ${ch.num}`, ...(ch.labs || []).map(l => l.title), ...(ch.apps || []).map(a => a.title + ' ' + a.what), sec.title].join(' ').toLowerCase(), html: () => chapRow(sec, ch, true)}));
      [...sec.chapters, ...sec.extras].forEach(ch => (ch.topics || []).forEach(t => INDEX.push({sec, text: [t.t, ch.title, `ch ${ch.num}`, sec.title].join(' ').toLowerCase(), html: () => `<div class="rows" style="--sa:var(--${sec.accent})"><a class="row" href="${esc(t.h)}" ${rec((ch.num != null ? 'Ch ' + ch.num + ' · ' : '') + ch.title + ' › ' + t.t, 'Topic', sec.short)}><b>📖 ${esc(t.t)}</b><span>${esc(sec.short)} · ${ch.num != null ? 'Ch ' + ch.num : ''} ${esc(ch.title)}</span></a></div>`})));
      sec.labs.forEach(L => INDEX.push({sec, text: (L.title + ' ' + L.note + ' lab ' + sec.title).toLowerCase(), html: () => `<div class="rows" style="--sa:var(--${sec.accent})">${fileRow(L, L.title, sec)}</div>`}));
      [...sec.guides, ...sec.more].forEach(g => INDEX.push({sec, text: (g.title + ' ' + sec.title + ' guide ' + (g.kind || '')).toLowerCase(), html: () => `<div class="rows" style="--sa:var(--${sec.accent})">${fileRow(g, sec.title + ' — ' + g.title, sec)}</div>`}));
    });
  }
  function showSearch(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { $('#results').hidden = true; $('#sections').hidden = false; return; }
    const hits = INDEX.filter(it => words.every(w => it.text.includes(w)));
    $('#sections').hidden = true; $('#results').hidden = false;
    $('#results').innerHTML = `<section class="panel"><div class="eyebrow">${hits.length} result${hits.length === 1 ? '' : 's'} for “${esc(q)}”</div>${hits.length ? `<div class="chaps">${hits.slice(0, 60).map(h => h.html()).join('')}</div>` : '<p class="empty">Nothing found. Try a shorter word, e.g. “ledger”, “circle”, “GST”.</p>'}</section>`;
  }
  let st; $('#q').oninput = e => { clearTimeout(st); st = setTimeout(() => showSearch(e.target.value.trim()), 120); };

  /* ---------- recently opened ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-rec]'); if (!a) return;
    const meta = JSON.parse(a.dataset.rec), h = a.getAttribute('href');
    const path = h.startsWith('site/view.html') ? new URLSearchParams(h.split('?')[1]).get('f') : decodeURIComponent(h.split('#')[0].split('?')[0]);
    seen.add(path); store.set('hub:seen', [...seen].slice(-400));
    const list = store.get('hub:recent', []).filter(r => r.href !== h);
    list.unshift({href: h, path, title: meta.title, kind: meta.kind, sec: meta.sec, t: Date.now()});
    store.set('hub:recent', list.slice(0, 8));
  });
  function renderRecent() {
    const list = store.get('hub:recent', []);
    $('#recent').hidden = !list.length;
    $('#recentList').innerHTML = list.map(r => {
      const page = r.path ? store.get('hub:page:' + r.path, 0) : 0;
      return `<a href="${esc(r.href)}" data-rec="${esc(JSON.stringify({title: r.title, kind: r.kind, sec: r.sec}))}"><b>${esc(r.title)}</b><span>${esc(r.sec || '')} · ${esc(r.kind || '')}${page > 1 ? ` · page ${page}` : ''}</span></a>`;
    }).join('');
  }
  $('#clearRecent').onclick = () => { store.set('hub:recent', []); renderRecent(); };
  addEventListener('pageshow', renderRecent);

  /* ---------- offline: service worker + "Save for offline" ---------- */
  const swOK = 'serviceWorker' in navigator && window.isSecureContext;
  if (swOK) navigator.serviceWorker.register('sw.js').catch(() => {});
  const setNet = () => { $('#offline').hidden = navigator.onLine; };
  addEventListener('online', setNet); addEventListener('offline', setNet); setNet();
  function sectionUrls(sec) {
    const u = new Set(['index.html', 'site/view.html']);
    const add = f => u.add(enc(f.path));
    sec.labs.forEach(add); sec.guides.forEach(add); sec.more.forEach(add);
    [...sec.chapters, ...sec.extras].forEach(ch => { Object.values(ch.files).forEach(add); (ch.labs || []).forEach(add); Object.values(ch.read || {}).forEach(p => u.add(p)); });
    (sec.appFiles || []).forEach(p => u.add(enc(p)));
    if (sec.readIndex) { u.add(sec.readIndex); u.add('site/read.css'); u.add('site/reader.js'); u.add(enc(sec.readCss)); }
    return [...u];
  }
  function setupOffline() {
    if (!swOK) return;
    document.querySelectorAll('[data-offline]').forEach(b => {
      const id = b.dataset.offline, sec = CAT.sections.find(s => s.id === id), done = store.get('hub:offline:' + id, null);
      b.hidden = false; if (done) b.textContent = '✓ Saved offline · refresh';
      b.onclick = async () => {
        const reg = await navigator.serviceWorker.ready, urls = sectionUrls(sec);
        b.disabled = true; b.textContent = `Saving 0 / ${urls.length}…`;
        const ch = new MessageChannel();
        ch.port1.onmessage = ev => {
          const m = ev.data;
          if (m.type === 'progress') b.textContent = `Saving ${m.done} / ${m.total}…`;
          if (m.type === 'done') { b.disabled = false; b.textContent = m.failed ? `Saved ${m.total - m.failed} / ${m.total} — try again` : '✓ Saved offline · refresh'; if (!m.failed) store.set('hub:offline:' + id, Date.now()); }
        };
        reg.active.postMessage({type: 'cache', urls}, [ch.port2]);
      };
    });
  }

  /* ---------- load ---------- */
  fetch('site/catalog.json', {cache: 'no-cache'}).then(r => r.json()).then(c => {
    CAT = c; window.HUB_CAT = c; document.dispatchEvent(new CustomEvent('hub:catalog', {detail: c}));   // the animated home page (home.js) reads the counts
    $('#title').textContent = c.title; document.title = c.title; $('#tagline').textContent = c.tagline;
    const m = /^#c(11|12)-(acc|bst|eco|maths)$/.exec(location.hash);
    if (m) { CLS = m[1]; SUBJ[CLS] = m[2]; }
    if (!['11', '12'].includes(CLS)) CLS = '11';
    renderNav(); renderFeatured(); renderSections(); buildIndex(); renderRecent();
    if (m) setTimeout(() => open(m[1], m[2]), 50);
    const n = c.counts || {};
    $('#foot').innerHTML = `<span>Updated ${esc(c.built)}</span><span>${n.pdf || 0} PDFs · ${n.labs || 0} labs</span><span>${swOK ? 'Works offline for pages you have opened' : 'Offline saving needs https or localhost'}</span>`
      + (c.public ? `<div class="about"><b>About this site.</b> ${c.public.about}</div>` : '');   // written by tools/publish_site.py (trusted, our own text)
  }).catch(() => { $('#sections').innerHTML = '<p class="empty">Could not load the library. Check the connection and reload.</p>'; });
})();
