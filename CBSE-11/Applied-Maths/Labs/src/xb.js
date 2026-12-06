/* ================= Example browser + animation player (shared; loaded after kit.js, before the lab) =================
   xbox(id, {items, gen, load, label})  → a dropdown of worked examples grouped by tag (Book · Commerce · Exam · New).
     items: array or () => array of {t (dropdown label), tag, q (question html), steps[], biz (what it means for a business), …}
     gen:   () => one more item (adds 5 per click, tag 'New')      load(item, rootEl): drives the section's animation
   Picking an example shows its question and "Commerce in action" box, loads it into the animation, and reveals the
   solution one step at a time (Reveal next step / Show full solution).
   bizCard(title, html, tag) → a commerce-application card.   player(id) + playLoop(id, secs, frame) → Play/Pause + scrub. */
const XB = {};
function xbox(id, cfg){ XB[id] = Object.assign(XB[id] || {}, cfg); return `<div class="xb" data-xb="${id}"></div>`; }
const xbItems = id => { const c = XB[id], base = typeof c.items === 'function' ? (c._base || (c._base = c.items())) : c.items; return base.concat(c._gen || []); };
function xbMount(el){
  const id = el.dataset.xb, c = XB[id]; if (!c) return;
  if (c.gen && !c._gen){ c._gen = []; for (let i = 0; i < (c.preGen ?? 4); i++) c._gen.push(Object.assign({tag:'New'}, c.gen())); }
  const items = xbItems(id); if (c._i == null || c._i >= items.length) c._i = 0;
  const tags = [...new Set(items.map(x => x.tag || 'Book'))];
  el.innerHTML = `<div class="xb-h"><span class="lbl">${c.label || 'Examples'} · ${items.length} to choose from</span>
    <div class="xb-ctl"><button class="btn small" data-xb-mv="-1" aria-label="Previous example">◀</button>
    <select aria-label="Choose an example">${tags.map(g => `<optgroup label="${XBTAG[g] || g}">${items.map((x, i) => (x.tag || 'Book') === g ? `<option value="${i}" ${i === c._i ? 'selected' : ''}>${x.t}</option>` : '').join('')}</optgroup>`).join('')}</select>
    <button class="btn small" data-xb-mv="1" aria-label="Next example">▶</button>${c.gen ? '<button class="btn small" data-xb-gen>+ 5 new examples</button>' : ''}</div></div>
   <div class="xb-b"></div>`;
  xbShow(el);
}
const XBTAG = {Book:'From the book', Commerce:'Commerce in action', Exam:'Exam style', New:'New (generated)'};
function xbShow(el){
  const id = el.dataset.xb, c = XB[id], it = xbItems(id)[c._i]; if (!it) return;
  $('select', el).value = String(c._i);
  $('.xb-b', el).innerHTML = `<div class="xb-q"><span class="badge ${it.tag === 'Commerce' ? 'biz' : 'ghost'}">${XBTAG[it.tag || 'Book'] || it.tag}</span> ${it.q}</div>
   ${it.biz ? `<div class="xb-biz"><b>Commerce in action.</b> ${it.biz}</div>` : ''}
   <ol class="steps xb-st">${(it.steps || []).map((s, i) => `<li ${i === it.steps.length - 1 ? 'class="final"' : ''} hidden>${s}</li>`).join('')}</ol>
   <div class="actions"><button class="btn small primary" data-xb-step>Reveal next step</button><button class="btn small" data-xb-all>Show full solution</button><button class="btn small" data-xb-hide>Hide steps</button><span class="note xb-n"></span></div>`;
  xbCount(el);
  if (c.load) c.load(it, el.closest('section') || el);
}
function xbCount(el){ const li = $$('.xb-st li', el), n = li.filter(x => !x.hidden).length; $('.xb-n', el).textContent = `${n} / ${li.length} steps shown`; }
document.addEventListener('change', e => { const s = e.target.closest('.xb select'); if (!s) return; const el = s.closest('[data-xb]'); XB[el.dataset.xb]._i = +s.value; xbShow(el); });
document.addEventListener('click', e => {
  const el = e.target.closest('[data-xb]'); if (!el) return; const c = XB[el.dataset.xb], n = xbItems(el.dataset.xb).length;
  const mv = e.target.closest('[data-xb-mv]');
  if (mv){ c._i = (c._i + +mv.dataset.xbMv + n) % n; xbShow(el); return; }
  if (e.target.closest('[data-xb-gen]')){ const k = c._gen.length; for (let i = 0; i < 5; i++) c._gen.push(Object.assign({tag:'New'}, c.gen())); c._i = xbItems(el.dataset.xb).length - c._gen.length + k; xbMount(el); return; }
  if (e.target.closest('[data-xb-step]')){ const h = $$('.xb-st li', el).find(x => x.hidden); if (h) h.hidden = false; xbCount(el); return; }
  if (e.target.closest('[data-xb-all]')){ $$('.xb-st li', el).forEach(x => x.hidden = false); xbCount(el); return; }
  if (e.target.closest('[data-xb-hide]')){ $$('.xb-st li', el).forEach(x => x.hidden = true); xbCount(el); }
});
const bizCard = (title, html, tag = 'Commerce') => `<div class="bizcard"><span class="lbl">${tag}</span><h4>${title}</h4><div>${html}</div></div>`;

/* ---------- animation: Play/Pause + scrub slider; frame(t) gets t in [0, 1] ---------- */
const PLAY = {};
const player = (id, label = 'Watch it') => `<div class="player" id="pl-${id}"><button class="btn small primary" data-play="${id}">▶ Play</button><input type="range" min="0" max="1000" value="0" aria-label="${label} position" data-scrub="${id}"><span class="lbl">${label}</span></div>`;
function playLoop(id, secs, frame, t0 = 0){
  const P = PLAY[id] = {t:t0, on:false, secs, frame};
  const box = document.getElementById('pl-' + id); if (!box) return P;
  const btn = $('[data-play]', box), sc = $('[data-scrub]', box);
  const draw = () => { sc.value = Math.round(P.t * 1000); frame(P.t); };
  btn.onclick = () => { if (P.on){ P.on = false; btn.textContent = '▶ Play'; return; } if (P.t >= 1) P.t = 0; P.on = true; btn.textContent = '❚❚ Pause'; let last = performance.now();
    const tick = now => { if (!P.on || !box.isConnected) return; const dt = Math.min(0.5, (now - last) / 1000); last = now; P.t = Math.min(1, P.t + dt / P.secs); draw();
      if (P.t >= 1){ P.on = false; btn.textContent = '↺ Replay'; return; } requestAnimationFrame(tick); };
    requestAnimationFrame(tick); };
  sc.oninput = () => { P.on = false; btn.textContent = '▶ Play'; P.t = sc.value / 1000; frame(P.t); };
  draw(); return P;
}
const _xbGo = go;
go = function(id, first){ _xbGo(id, first); $$('[data-xb]', $('#main')).forEach(xbMount); };
