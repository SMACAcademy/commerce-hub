/* Study Hub — community links: ⭐ Star on GitHub, 📤 Share, ✏️ Report a mistake, 💬 Ask a question.
   One file for every page. Loaded by index.html (home), site/reader.js (reading pages), site/labnav.js (labs),
   site/flash/flash.js (flashcards) and site/view.html (PDF reader). It looks at the page and adds:
   - home: a ⭐ Star button (with the star count once it is worth showing) beside Theme, a community line in the footer,
     and, after a few visits, one friendly card asking to star or share (never again once answered);
   - reading pages: a "Was this useful?" panel at the end of the page (star, share this page, report a mistake on it);
   - labs and flashcards: a small ⭐ link in the top bar / setup page; PDF reader: a ⭐ button in its toolbar.
   Links always point at the public website (never at a local address), so sharing from the home server works too.
   Nothing personal is sent anywhere: the only request is GitHub's public star count, cached for 6 hours. */
(function () {
  if (window.HUBC) return;
  var REPO = 'SMACAcademy/commerce-hub', GH = 'https://github.com/' + REPO, SITE = 'https://smacacademy.github.io/commerce-hub/';
  var SHOW_COUNT_FROM = 5;   // a count of 0–4 tells a newcomer nothing good: show it from 5 stars
  var me = document.currentScript, base = me ? me.src.replace(/site\/community\.js(\?.*)?$/, '') : '';
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };

  // the public address of this page (same path below the site root), without the query
  var rel = base && location.href.indexOf(base) === 0 ? location.href.slice(base.length).split('#')[0].split('?')[0] : '';
  var pubUrl = SITE + rel;
  var title = (document.body && document.body.dataset.title) || document.title.replace(/\s*·\s*Study Hub$/, '');

  // ---- star count (public GitHub API, cached) ----
  function stars(cb) {
    var c = store.get('hub:ghstars', null), now = Date.now();
    if (c && now - c.t < 6 * 3600e3) return cb(c.n);
    if (!window.fetch) return cb(c ? c.n : null);
    fetch('https://api.github.com/repos/' + REPO, {headers: {Accept: 'application/vnd.github+json'}})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && typeof j.stargazers_count === 'number') { store.set('hub:ghstars', {n: j.stargazers_count, t: now}); cb(j.stargazers_count); } else cb(c ? c.n : null); })
      .catch(function () { cb(c ? c.n : null); });
  }
  function fillCounts() {
    stars(function (n) {
      if (n == null || n < SHOW_COUNT_FROM) return;
      var els = document.querySelectorAll('.hc-n');
      for (var i = 0; i < els.length; i++) { els[i].textContent = n.toLocaleString('en-IN'); els[i].hidden = false; }
    });
  }
  function starred() { var a = store.get('hub:starask', {}); a.s = 'done'; a.t = Date.now(); store.set('hub:starask', a); }

  // ---- links ----
  var issue = function (what) {   // GitHub issue form, page and title filled in
    return GH + '/issues/new?template=mistake.yml&title=' + encodeURIComponent('[Mistake] ' + (what || title)) + '&page=' + encodeURIComponent(pubUrl);
  };
  var askUrl = GH + '/discussions/new?category=q-a&title=' + encodeURIComponent('Question: ' + title);
  function starA(cls, label, tip) {
    return '<a class="hc-star ' + (cls || '') + '" href="' + GH + '" target="_blank" rel="noopener" title="' + esc(tip || 'Star the Study Hub on GitHub: it is free and helps other students find it') + '">' +
      '<i aria-hidden="true">⭐</i><span class="hc-l">' + (label || 'Star') + '</span><span class="hc-n" hidden></span></a>';
  }
  function share(url, text) {
    var msg = text + ' ' + url;
    if (navigator.share) { navigator.share({title: 'Commerce Study Hub', text: text, url: url}).catch(function () {}); return; }
    // no share sheet (most computers): WhatsApp on the web, the usual way students share
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }

  // ---- styles (work on the home page, reading pages, labs, light and dark) ----
  var css = '' +
    '.hc-star{display:inline-flex;align-items:center;gap:5px;border:1px solid #E7C35A;background:#FFF6D6;color:#5A4300 !important;border-radius:999px;padding:4px 11px;font:600 13px/1.3 "IBM Plex Sans","Segoe UI",system-ui,sans-serif;text-decoration:none !important;white-space:nowrap;cursor:pointer}' +
    '.hc-star:hover,.hc-star:focus-visible{background:#FFEDB0;border-color:#C9A227}' +
    '.hc-star i{font-style:normal}' +
    '.hc-n{border-left:1px solid #E7C35A;padding-left:6px;margin-left:1px;font-variant-numeric:tabular-nums}' +
    '.hc-btn{display:inline-flex;align-items:center;gap:5px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;border-radius:999px;padding:4px 11px;font:600 13px/1.3 "IBM Plex Sans","Segoe UI",system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap}' +
    '.hc-btn:hover,.hc-btn:focus-visible{border-color:#2747A6;color:#2747A6}' +
    '.hc-end{margin:26px 0 8px;padding:16px 18px;border:1px solid rgba(127,127,127,.3);border-radius:14px;background:linear-gradient(120deg,rgba(244,180,0,.10),rgba(39,71,166,.05));font-family:"IBM Plex Sans","Segoe UI",system-ui,sans-serif;font-size:14px;line-height:1.5}' +
    '.hc-end h3{margin:0 0 4px;font-size:16px}.hc-end p{margin:0 0 10px;opacity:.85}' +
    '.hc-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.hc-card{position:relative;margin:0 0 16px;padding:16px 44px 16px 18px;border:1px solid #E7C35A;border-radius:16px;background:linear-gradient(120deg,rgba(255,224,130,.28),rgba(255,255,255,0) 80%);font-size:14.5px;line-height:1.5}' +
    '.hc-card h3{margin:0 0 4px;font-size:17px}.hc-card p{margin:0 0 10px}' +
    '.hc-x{position:absolute;top:8px;right:8px;border:0;background:transparent;color:inherit;font-size:18px;line-height:1;padding:6px;cursor:pointer;opacity:.6}.hc-x:hover{opacity:1}' +
    '.hc-foot{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.hc-foot a{color:inherit}' +
    '.hubnav .hc-star{padding:3px 9px;font-size:12.5px;margin-left:auto}' +
    '.fc-bar .hc-star,.vbar .hc-star{padding:3px 9px;font-size:12.5px}' +
    '@media (max-width:520px){.hubnav .hc-star .hc-l,.fc-bar .hc-star .hc-l,.vbar .hc-star .hc-l{display:none}.top .who .hc-star .hc-l{font-size:12.5px}}' +
    '@media print{.hc-end,.hc-card,.hc-star,.hc-foot{display:none !important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // count visits once per browser session (decides when the home card may appear)
  try { if (!sessionStorage.getItem('hub:cvisit')) { sessionStorage.setItem('hub:cvisit', '1'); store.set('hub:visits', store.get('hub:visits', 0) + 1); } } catch (e) {}

  function onClickStar(root) {
    var a = root.querySelectorAll('.hc-star');
    for (var i = 0; i < a.length; i++) a[i].addEventListener('click', starred);
  }

  // ---- home page ----
  function home() {
    var who = document.querySelector('.top .who');
    if (who && !who.querySelector('.hc-star')) {
      var s = document.createElement('span'); s.innerHTML = starA('', 'Star on GitHub'); who.insertBefore(s.firstChild, who.firstChild);
    }
    var foot = document.getElementById('foot');
    var addFoot = function () {
      if (!foot || foot.querySelector('.hc-foot')) return;
      var d = document.createElement('div'); d.className = 'hc-foot';
      d.innerHTML = '<span>Free and open: the whole Hub is on <a href="' + GH + '" target="_blank" rel="noopener">GitHub</a>.</span>' +
        '<a href="' + GH + '" target="_blank" rel="noopener">⭐ Star it</a>' +
        '<a href="' + GH + '/discussions" target="_blank" rel="noopener">💬 Ask, suggest, discuss</a>' +
        '<a href="' + GH + '/issues/new?template=mistake.yml" target="_blank" rel="noopener">✏️ Report a mistake</a>' +
        '<a href="#" class="hc-share">📤 Share with a friend</a>';
      foot.insertBefore(d, foot.querySelector('.about'));
      d.querySelector('.hc-share').onclick = function (e) { e.preventDefault(); share(SITE, 'Free CBSE commerce notes, labs, flashcards and practice tests (Class 11 and 12):'); };
      onClickStar(d);
    };
    addFoot(); if (foot) new MutationObserver(addFoot).observe(foot, {childList: true});   // app.js rewrites the footer once the catalog loads

    // one friendly card, after a few visits; "Later" asks again in 30 days, star / "already did" never again
    var ask = store.get('hub:starask', {}), visits = store.get('hub:visits', 0), main = document.getElementById('main');
    var due = ask.s !== 'done' && visits >= 4 && (!ask.later || Date.now() - ask.later > 30 * 864e5);
    if (main && due && !document.querySelector('.hc-card')) {
      var c = document.createElement('section'); c.className = 'hc-card'; c.setAttribute('aria-label', 'Help other students find the Hub');
      c.innerHTML = '<button class="hc-x" type="button" aria-label="Not now" title="Not now">✕</button>' +
        '<h3>Is the Hub helping you? 🌟</h3><p>It is free and made for students like you. Two ways to help other students find it — each takes ten seconds:</p>' +
        '<div class="hc-row">' + starA('', 'Star it on GitHub') + '<button class="hc-btn hc-share" type="button">📤 Share with a friend</button>' +
        '<button class="hc-btn hc-done" type="button">✓ I already did</button></div>';
      main.insertBefore(c, main.firstChild);
      var close = function (done) { if (done) starred(); else { ask.later = Date.now(); store.set('hub:starask', ask); } c.remove(); };
      c.querySelector('.hc-x').onclick = function () { close(false); };
      c.querySelector('.hc-done').onclick = function () { close(true); };
      c.querySelector('.hc-share').onclick = function () { share(SITE, 'Free CBSE commerce notes, labs, flashcards and practice tests (Class 11 and 12):'); var a = store.get('hub:starask', {}); a.shared = Date.now(); store.set('hub:starask', a); };
      c.querySelector('.hc-star').addEventListener('click', function () { setTimeout(function () { c.remove(); }, 300); });
    }
    if (who) onClickStar(who);
  }

  // ---- reading pages: a panel at the end ----
  function reader() {
    var main = document.querySelector('.rmain'); if (!main || main.querySelector('.hc-end')) return;
    var contents = document.body.classList.contains('contents');
    var d = document.createElement('aside'); d.className = 'hc-end'; d.setAttribute('aria-label', 'Was this useful?');
    d.innerHTML = '<h3>Was this ' + (contents ? 'Hub' : 'page') + ' useful?</h3>' +
      '<p>Everything here is free. A ⭐ on GitHub or a share with a classmate helps other students find it. Spotted a mistake? Tell us and it gets fixed for everyone.</p>' +
      '<div class="hc-row">' + starA('', 'Star on GitHub') +
      '<button class="hc-btn hc-share" type="button">📤 Share this page</button>' +
      '<a class="hc-btn" href="' + esc(issue()) + '" target="_blank" rel="noopener">✏️ Report a mistake</a>' +
      '<a class="hc-btn" href="' + esc(askUrl) + '" target="_blank" rel="noopener">💬 Ask a question</a></div>';
    var pn = main.querySelector('nav.pn'); if (pn) main.insertBefore(d, pn); else main.appendChild(d);
    d.querySelector('.hc-share').onclick = function () { share(pubUrl, title + ' — free CBSE notes on the Commerce Study Hub:'); };
    onClickStar(d);
  }

  // ---- labs: a small star in the Study Hub bar (labnav.js) ----
  function lab() {
    var add = function () {
      var row = document.querySelector('.hubnav .hn-row'); if (!row || row.querySelector('.hc-star')) return !!row;
      var s = document.createElement('span'); s.innerHTML = starA('', 'Star'); row.appendChild(s.firstChild); onClickStar(row); return true;
    };
    if (!add()) { var n = 0, t = setInterval(function () { if (add() || ++n > 40) clearInterval(t); }, 100); }
  }

  // ---- flashcards setup page and PDF reader ----
  function slot(sel, label) {
    var el = document.querySelector(sel); if (!el || el.querySelector('.hc-star')) return;
    var s = document.createElement('span'); s.innerHTML = starA('', label); el.appendChild(s.firstChild); onClickStar(el);
  }

  function watch(sel, before) {   // a bar that its page redraws (flashcards): keep one star in it
    var put = function () {
      var bar = document.querySelector(sel); if (!bar || bar.querySelector('.hc-star')) return;
      var s = document.createElement('span'); s.innerHTML = starA('', 'Star'); var b = before && bar.querySelector(before);
      bar.insertBefore(s.firstChild, b || null); onClickStar(bar); fillCounts();
    };
    put(); new MutationObserver(put).observe(document.body, {childList: true, subtree: true});
  }

  function run() {
    var b = document.body;
    if (document.getElementById('home') && document.getElementById('foot')) home();
    else if (b.classList.contains('reader')) reader();
    else if (document.querySelector('.vbar')) slot('.vbar', 'Star');
    else if (window.FC_CFG) watch('.fc-bar', '[data-act="theme"]');
    else lab();
    fillCounts();
  }
  window.HUBC = {repo: REPO, url: GH, site: SITE, run: run, share: share, issue: issue};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
