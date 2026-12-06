/* Study Hub PDF reader: renders pages with PDF.js (vendor/pdfjs), lazily, and remembers the last page per file. */
(async () => {
  const $ = s => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const qs = new URLSearchParams(location.search), f = qs.get('f') || '', title = qs.get('t') || f.split('/').pop();
  const fail = (msg, link) => { $('#pages').innerHTML = `<div class="load"><p>${msg}</p>${link ? `<p style="margin-top:12px"><a class="vb" style="display:inline-flex" href="${link}">Open the file directly</a></p>` : ''}<p style="margin-top:12px"><a class="vb" style="display:inline-flex" href="../">← Back to Study Hub</a></p></div>`; $('#ttl').textContent = title || 'Reader'; };
  if (!f || !/\.pdf$/i.test(f) || /^[a-z]+:|^[\\/]|\.\./i.test(f)) return fail('No PDF was chosen.');
  const url = '../' + f.split('/').map(encodeURIComponent).join('/');
  document.title = `${title} · Study Hub`; $('#ttl').textContent = title; $('#ttl').title = title;
  $('#dl').href = url; $('#dl').setAttribute('download', f.split('/').pop());
  // ← goes to the PDF's own subject in the Hub (e.g. index.html#c11-maths), found in the catalog; the home page if not listed
  fetch('catalog.json').then(r => r.json()).then(c => {
    const s = (c.sections || []).find(x => JSON.stringify(x).includes(JSON.stringify(f)));
    if (!s || !s.class || !s.subject) return;
    const b = document.querySelector('.vbar a.vb'), name = `${s.title} · Class ${s.class}`;
    b.href = `../index.html#c${s.class}-${s.subject}`; b.title = `Back to ${name}`; b.setAttribute('aria-label', `Back to ${name}`);
  }).catch(() => {});
  if (!window.pdfjsLib) return fail('The PDF reader could not load.', url);
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';

  let pdf;
  try {
    const task = pdfjsLib.getDocument({url, disableRange: true, disableStream: true});
    task.onProgress = p => { if (p.total) { $('#lbar').style.width = Math.round(100 * p.loaded / p.total) + '%'; $('#lmsg').textContent = `Opening the PDF… ${Math.round(p.loaded / 1024)} of ${Math.round(p.total / 1024)} KB`; } };
    pdf = await task.promise;
  } catch (e) {
    return fail(navigator.onLine ? 'This PDF could not be opened.' : 'You are offline and this PDF has not been saved on this device yet.', url);
  }
  const N = pdf.numPages, KEY = 'hub:page:' + f;
  $('#pcount').textContent = `/ ${N}`; $('#pno').max = N;
  const first = (await pdf.getPage(1)).getViewport({scale: 1}), ratio = first.height / first.width;
  const box = $('#pages'); box.innerHTML = '';
  const pages = [];
  for (let i = 1; i <= N; i++) {
    const d = document.createElement('div'); d.className = 'page'; d.dataset.n = i; d.innerHTML = `<span class="no">${i}</span>`;
    box.appendChild(d); pages.push(d);
  }
  let zoom = store.get('hub:zoom', 1), cssW = 0;
  const rendered = new Map(); // page number -> {canvas, task, w}
  function layout() {
    const avail = Math.min(box.clientWidth - 16, 980);
    cssW = Math.max(240, Math.round(avail * zoom));
    pages.forEach(d => { d.style.width = cssW + 'px'; d.style.height = Math.round(cssW * (d.dataset.ratio ? +d.dataset.ratio : ratio)) + 'px'; });
  }
  function unrender(n) { const r = rendered.get(n); if (!r) return; if (r.task) r.task.cancel(); r.canvas.remove(); rendered.delete(n); }
  async function render(n) {
    if (rendered.has(n) && rendered.get(n).w === cssW) return;
    unrender(n);
    const d = pages[n - 1], canvas = document.createElement('canvas'), entry = {canvas, task: null, w: cssW};
    rendered.set(n, entry);
    try {
      const page = await pdf.getPage(n), vp1 = page.getViewport({scale: 1});
      const r = vp1.height / vp1.width; if (Math.abs(r - ratio) > 0.01) { d.dataset.ratio = r; d.style.height = Math.round(cssW * r) + 'px'; }
      const dpr = Math.min(window.devicePixelRatio || 1, 2), scale = Math.min(cssW * dpr / vp1.width, 2600 / vp1.width), vp = page.getViewport({scale});
      canvas.width = Math.floor(vp.width); canvas.height = Math.floor(vp.height);
      d.insertBefore(canvas, d.firstChild);
      entry.task = page.render({canvasContext: canvas.getContext('2d'), viewport: vp});
      await entry.task.promise; entry.task = null;
    } catch (e) { if (!(e && e.name === 'RenderingCancelledException')) console.warn(e); }
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) render(+e.target.dataset.n); }), {root: null, rootMargin: '1400px 0px'});
  pages.forEach(d => io.observe(d));

  /* current page, resume, go-to */
  let cur = 1;
  function current() {
    const mid = window.innerHeight * 0.35; let best = 1;
    for (const d of pages) { const r = d.getBoundingClientRect(); if (r.top <= mid) best = +d.dataset.n; else break; }
    return best;
  }
  function onScroll() {
    const c = current(); if (c !== cur) { cur = c; $('#pno').value = c; store.set(KEY, c); updateRecent(c); }
    // keep memory low on long books: drop canvases far from view
    if (rendered.size > 14) [...rendered.keys()].filter(n => Math.abs(n - cur) > 6).forEach(unrender);
  }
  let raf = 0; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; onScroll(); }); }, {passive: true});
  const goTo = n => { n = Math.max(1, Math.min(N, n | 0)); pages[n - 1].scrollIntoView({block: 'start'}); window.scrollBy(0, -52); };
  $('#pno').onchange = e => goTo(+e.target.value);
  function updateRecent(page) {
    const href = 'site/view.html' + location.search, list = store.get('hub:recent', []);
    const i = list.findIndex(r => r.href === href);
    if (i < 0) list.unshift({href, path: f, title, kind: 'PDF', sec: '', t: Date.now()}); else list[i].t = Date.now();
    store.set('hub:recent', list.slice(0, 8)); if (page) store.set(KEY, page);
  }
  function toast(html, ms) {
    const t = $('#toast'); t.innerHTML = html; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, ms || 6000); return t;
  }

  /* zoom */
  function rezoom(z) {
    const keep = cur; zoom = Math.max(0.5, Math.min(3, Math.round(z * 100) / 100)); store.set('hub:zoom', zoom);
    [...rendered.keys()].forEach(unrender); layout(); goTo(keep);
    pages.forEach(d => { io.unobserve(d); io.observe(d); });
  }
  $('#zin').onclick = () => rezoom(zoom + 0.25); $('#zout').onclick = () => rezoom(zoom - 0.25); $('#zfit').onclick = () => rezoom(1);
  let lastW = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - lastW) > 40) { lastW = innerWidth; rezoom(zoom); } });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === '+' || e.key === '=') rezoom(zoom + 0.25); if (e.key === '-') rezoom(zoom - 0.25); });

  layout();
  updateRecent(0);
  const saved = store.get(KEY, 1);
  if (saved > 1 && saved <= N) {
    goTo(saved); cur = saved; $('#pno').value = saved;
    const t = toast(`Opened at page ${saved}, where you stopped. <button type="button">Start from page 1</button>`, 7000);
    t.querySelector('button').onclick = () => { goTo(1); t.hidden = true; };
  }
})();
