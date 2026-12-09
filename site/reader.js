/* Study Hub reading pages: topic menu (drawer on phones), highlights the current topic, remembers where you stopped. */
(() => {
  const $ = s => document.querySelector(s), body = document.body;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  /* ⭐ Star / share / report-a-mistake panel at the end of the page (site/community.js) */
  { const me = document.currentScript; if (me && me.src && !window.HUBC) { const cm = document.createElement('script'); cm.src = me.src.replace(/reader\.js([?#].*)?$/, 'community.js'); document.body.appendChild(cm); } }
  const path = body.dataset.path, KEY = 'hub:read:' + path;

  /* remember this page in "Continue where you left off" */
  const seen = store.get('hub:seen', []); if (!seen.includes(path)) { seen.push(path); store.set('hub:seen', seen.slice(-400)); }
  const recent = store.get('hub:recent', []).filter(r => r.href !== path);
  recent.unshift({href: path, path, title: body.dataset.title, kind: body.dataset.kind, sec: body.dataset.sec, t: Date.now()});
  store.set('hub:recent', recent.slice(0, 8));

  /* topic drawer (phones) */
  const toc = $('#toc'), btn = $('#tocBtn');
  let scrim = null;
  const setOpen = open => {
    if (!toc) return;
    toc.classList.toggle('open', open); if (btn) btn.setAttribute('aria-expanded', open);
    if (open && !scrim) { scrim = document.createElement('div'); scrim.className = 'rscrim'; scrim.onclick = () => setOpen(false); document.body.appendChild(scrim); }
    if (!open && scrim) { scrim.remove(); scrim = null; }
  };
  if (btn) btn.onclick = () => setOpen(!toc.classList.contains('open'));
  if (toc) toc.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  /* highlight the topic being read + remember it */
  const links = toc ? [...toc.querySelectorAll('a[href^="#"]')] : [];
  const heads = links.map(a => document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))).filter(Boolean);
  let cur = null;
  function update() {
    let best = null;
    for (const h of heads) { if (h.getBoundingClientRect().top < 140) best = h; else break; }
    if (best === cur) return; cur = best;
    links.forEach(a => a.classList.toggle('on', !!best && a.getAttribute('href') === '#' + best.id));
    const on = toc && toc.querySelector('a.on'); if (on && toc.scrollHeight > toc.clientHeight && !toc.classList.contains('open')) on.scrollIntoView({block: 'nearest'});
    if (best) store.set(KEY, best.id);
  }
  let raf = 0; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, {passive: true});

  /* resume where you stopped (unless a topic link was used) */
  const saved = store.get(KEY, null);
  if (!location.hash && saved && document.getElementById(saved) && heads.indexOf(document.getElementById(saved)) > 0) {
    const h = document.getElementById(saved);
    h.scrollIntoView({block: 'start'});
    const t = $('#rtoast');
    if (t) {
      t.innerHTML = `Continuing at “${h.textContent.trim().slice(0, 48)}”. <button type="button">Start from the top</button>`; t.hidden = false;
      t.querySelector('button').onclick = () => { scrollTo({top: 0}); t.hidden = true; };
      setTimeout(() => { t.hidden = true; }, 7000);
    }
  }

  /* keep the current tab in view when the tab row scrolls sideways (phones) */
  const rt = $('.rtabs'), on = rt && rt.querySelector('.rtab.on');
  if (on && rt.scrollWidth > rt.clientWidth) rt.scrollLeft = on.offsetLeft - (rt.clientWidth - on.offsetWidth) / 2;

  /* Book answers: test yourself — hide every answer, tap a question to see its answer */
  const tool = $('.bqtool');
  if (tool) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rbtn';
    const set = on => { body.classList.toggle('hideans', on); b.textContent = on ? '👀 Show all answers' : '🙈 Hide answers (test yourself)'; store.set('hub:hideans', on); };
    b.onclick = () => { document.querySelectorAll('.bq.open').forEach(x => x.classList.remove('open')); set(!body.classList.contains('hideans')); };
    tool.appendChild(b); set(store.get('hub:hideans', false));
    document.addEventListener('click', e => { const q = body.classList.contains('hideans') && e.target.closest('.bq .q'); if (q) q.closest('.bq').classList.add('open'); });
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t && t.classList.contains('bq')) t.classList.add('open'); }
  }
  update();
})();
