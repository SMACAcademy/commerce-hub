/* ================= Foundation-lab layer (loaded after kit.js by build_fnd.py) =================
   setupFoundation({id, groups:[[groupName, [[tabId, label], …]], …], ready:[…]})
   · numbered side menu in groups, ✓ when a section was opened, ★ when its drill streak reached 5
   · readiness check (MCQs tagged with a section) → which sections to do first
   · tryIt({q, opts, a, why}) predict-first questions · defDrill(key, gen) endless typed practice
   · progress cards, previous/next section pager, hubHref(path) for links into the Study Hub
   Progress keys: <id>:visited (array of tab ids), <id>:ready ({sec: [right, total]}), <id>:drill:<key> (best streak),
   plus the kit's <id>:solved, <id>:quizbest, <id>:tab. */
const FND = {groups:[], order:[], num:{}, title:{}, ready:[], drills:{}, tries:{}, nTry:0};
function setupFoundation(cfg){
  FND.groups = cfg.groups; FND.ready = cfg.ready || [];
  FND.order = cfg.groups.flatMap(g => g[1]);
  FND.order.forEach(([id, l], i) => { FND.num[id] = i; FND.title[id] = l; });
  $('#tabs').classList.add('fnav');
  setupLab({id:cfg.id, tabs:FND.order});
}
const fKey = k => LAB.id + ':' + k;
const visited = () => store.get(fKey('visited'), []);
const drillBest = k => store.get(fKey('drill:' + k), 0);
const _kitGo = go;
go = function(id, first){
  _kitGo(id, first);
  const v = visited(); if (!v.includes(id)){ v.push(id); store.set(fKey('visited'), v); }
  fndNav(); updateProgress();
  const main = $('#main'), i = FND.num[id], P = FND.order[i - 1], N = FND.order[i + 1];
  main.insertAdjacentHTML('beforeend', `<nav class="fpager" aria-label="Sections">${P ? `<button class="btn" data-go="${P[0]}"><small>← Previous</small>${P[1]}</button>` : ''}${N ? `<button class="btn primary nx" data-go="${N[0]}"><small style="color:inherit;opacity:.85">Next →</small>${N[1]}</button>` : ''}</nav>`);
  $$('[data-drill]', main).forEach(el => drillMount(el));
  $$('[data-ready]', main).forEach(el => readyMount(el));
};
function sectionDrills(id){ return Object.keys(FND.drills).filter(k => FND.drills[k].sec === id); }
function fndNav(){
  const v = visited(), cur = LAB.tab;
  $('#tabs').innerHTML = FND.groups.map(([g, items]) => `<div class="fg">${g}</div>` + items.map(([id, l]) => {
    const star = sectionDrills(id).some(k => drillBest(k) >= 5);
    return `<button role="tab" data-tab="${id}" aria-selected="${id === cur}"><span class="n">${FND.num[id]}</span><span class="l">${l}</span>${star ? '<span class="tk star" title="Drill streak of 5 reached">★</span>' : v.includes(id) ? '<span class="tk" title="Opened">✓</span>' : ''}</button>`;
  }).join('')).join('');
  const b = $(`#tabs [data-tab="${cur}"]`); if (b && innerWidth <= 900) b.scrollIntoView({block:'nearest', inline:'center'});
}
updateProgress = function(){
  const el = $('#prog'); if (!el || !FND.order.length) return;
  const tot = FND.order.length - 1, seen = visited().filter(x => x !== 'start' && FND.num[x] != null).length;
  const solved = store.get(fKey('solved'), []).length, nEx = (LAB.examples || []).length, best = store.get(fKey('quizbest'), null);
  el.innerHTML = `<span>Sections opened: <b>${seen}/${tot}</b></span><span class="bar"><i style="width:${seen / tot * 100}%"></i></span><span>Exam questions solved: <b>${solved}/${nEx}</b></span>${best != null ? `<span>Quiz best: <b>${best}/10</b></span>` : ''}`;
};

/* ---------- section header + boxes ---------- */
const secHead = (id, sub) => `<div class="sec-h"><span class="num">Section ${FND.num[id]}</span><h2>${FND.title[id]}</h2></div>${sub ? `<p class="lede">${sub}</p>` : ''}`;
const bigIdea = html => `<div class="big-idea"><b>Big idea.</b> ${html}</div>`;
const traps = list => `<div class="trap"><b>Traps that cost marks</b><ul class="clean" style="margin-top:4px">${list.map(t => `<li>${t}</li>`).join('')}</ul></div>`;

/* ---------- Try it: predict first, then see why ---------- */
function tryIt(t){
  const k = 't' + (++FND.nTry); FND.tries[k] = t;
  return `<div class="try" data-try="${k}"><span class="lbl">Try it · predict before you look</span><div class="tq">${t.q}</div>
   <div class="actions">${t.opts.map((o, i) => `<button class="btn tryo" data-k="${i}">${o}</button>`).join('')}</div><div class="tw" aria-live="polite"></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.tryo'); if (!b) return;
  const box = b.closest('[data-try]'), t = FND.tries[box.dataset.try]; if (box.dataset.done) return; box.dataset.done = 1;
  const k = +b.dataset.k; b.classList.add(k === t.a ? 'right' : 'wrong'); $(`.tryo[data-k="${t.a}"]`, box).classList.add('right');
  $('.tw', box).innerHTML = `<div class="${k === t.a ? 'tip' : 'trap'}"><b>${k === t.a ? 'Yes!' : 'Not quite.'}</b> ${t.why} <button class="btn small" data-tryagain>Reset</button></div>`;
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tryagain]'); if (!b) return;
  const box = b.closest('[data-try]'); delete box.dataset.done; $$('.tryo', box).forEach(x => x.classList.remove('right', 'wrong')); $('.tw', box).innerHTML = '';
});

/* ---------- drills: endless typed practice, one question at a time ----------
   defDrill(key, {sec, title, gens:[fn, …]}) — each fn returns {q, ans, check, ansText, steps, ph} (same contract as exCard templates) */
function defDrill(key, d){ FND.drills[key] = d; }
const drillBox = key => `<div class="drill" data-drill="${key}"></div>`;
function drillNext(key){ const d = FND.drills[key]; const g = pick(d.gens)(); return g; }
function drillMount(el){
  const key = el.dataset.drill, d = FND.drills[key]; if (!d) return; el._done = 0;
  const st = el._st || (el._st = {right:0, tried:0, streak:0});
  const it = el._it = drillNext(key);
  el.innerHTML = `<div class="actions" style="justify-content:space-between"><span class="lbl">Drill · ${d.title}</span>
     <span class="dstats"><span class="badge ok">Right ${st.right}/${st.tried}</span><span class="badge big">Streak ${st.streak}</span><span class="badge ghost">Best ${drillBest(key)}</span></span></div>
   <div class="dq">${it.q}</div>
   <div class="answer-row"><input aria-label="Your answer" placeholder="${it.ph || 'your answer'}" autocomplete="off" autocapitalize="off" spellcheck="false">
     <button class="btn primary small" data-dr="check">Check</button><button class="btn small" data-dr="show">Show working</button><button class="btn small" data-dr="next">Next question →</button><span class="fb" aria-live="polite"></span></div>
   <ol class="steps" hidden>${it.steps.map((s, i) => `<li ${i === it.steps.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
  const inp = $('input', el); inp.onkeydown = e => { if (e.key === 'Enter') $('[data-dr="check"]', el).click(); };
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dr]'); if (!b) return;
  const el = b.closest('[data-drill]'), key = el.dataset.drill, it = el._it, st = el._st, fb = $('.fb', el);
  if (b.dataset.dr === 'next'){ drillMount(el); $('input', el).focus(); return; }
  if (b.dataset.dr === 'show'){ $('ol.steps', el).hidden = false; if (!el._done){ el._done = 1; st.tried++; st.streak = 0; drillStats(el); } return; }
  const r = it.check ? it.check($('input', el).value) : checkNum($('input', el).value, it.ans, it.tol);
  if (r === 'blank'){ fb.className = 'fb no'; fb.textContent = 'Type an answer first.'; return; }
  const ok = r === 'ok' || r === 'close';
  if (!el._done){ el._done = 1; st.tried++; if (ok){ st.right++; st.streak++; if (st.streak > drillBest(key)){ store.set(fKey('drill:' + key), st.streak); fndNav(); } } else st.streak = 0; drillStats(el); }
  fb.className = 'fb ' + (ok ? 'ok' : 'no');
  fb.textContent = ok ? `✓ Right${it.ansText ? ': ' + it.ansText.replace(/<[^>]+>/g, '') : ''}. Press Next.` : 'Not yet. Try again, or press Show working.';
  if (!ok) return; $('ol.steps', el).hidden = false;
});
function drillStats(el){ const st = el._st, key = el.dataset.drill; $('.dstats', el).innerHTML = `<span class="badge ok">Right ${st.right}/${st.tried}</span><span class="badge big">Streak ${st.streak}</span><span class="badge ghost">Best ${drillBest(key)}</span>`; }

/* ---------- readiness check: one MCQ at a time, then a per-section verdict ---------- */
const readyBox = () => `<div data-ready></div>`;
function readyMount(el){
  const res = store.get(fKey('ready'), null);
  if (!el._s && res){ el.innerHTML = readyResult(res); return; }
  if (!el._s){ el.innerHTML = `<p>${FND.ready.length} quick questions (about ${Math.ceil(FND.ready.length / 2)} minutes). No marks are saved; it only tells you which sections to do first.</p><div class="actions"><button class="btn primary" data-rd="go">Start the readiness check</button></div>`; return; }
  const s = el._s;
  if (s.i >= s.set.length){
    const r = {}; s.set.forEach((q, j) => { r[q.s] = r[q.s] || [0, 0]; r[q.s][1]++; if (s.ans[j]) r[q.s][0]++; });
    store.set(fKey('ready'), r); el._s = null; el.innerHTML = readyResult(r); refreshCards(); return;
  }
  const q = s.set[s.i];
  el.innerHTML = `<div class="actions"><span class="badge">Question ${s.i + 1} of ${s.set.length}</span><span class="badge ghost">${FND.title[q.s]}</span></div>
    <p style="font-size:16px">${q.q}</p><div>${q.opts.map((o, k) => `<button class="btn qopt" data-rk="${k}">${o}</button>`).join('')}</div><div class="rw"></div>`;
}
function readyResult(r){
  const secs = FND.order.map(x => x[0]).filter(id => r[id]);
  const weak = secs.filter(id => r[id][0] < r[id][1]);
  return `<div class="big-idea"><b>Your result: ${secs.reduce((a, id) => a + r[id][0], 0)} / ${secs.reduce((a, id) => a + r[id][1], 0)}.</b> ${weak.length ? `Start with the sections marked <b>Revise</b>; then go through the rest in order.` : 'Strong everywhere. Go straight to the drills, Exam questions and the Quiz.'}</div>
   ${table(['Section', 'Right', 'Verdict', ''], secs.map(id => [`${FND.num[id]}. ${FND.title[id]}`, `${r[id][0]}/${r[id][1]}`, r[id][0] < r[id][1] ? '<span class="badge warn">Revise</span>' : '<span class="badge ok">Strong</span>', `<button class="btn small" data-go="${id}">Open →</button>`]), {firstTxt:true})}
   <div class="actions"><button class="btn small" data-rd="go">Take the check again</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rd],[data-rk]'); if (!b) return;
  const el = b.closest('[data-ready]');
  if (b.dataset.rd === 'go'){ el._s = {i:0, ans:[], set:FND.ready.slice()}; readyMount(el); return; }
  const s = el._s; if (!s || s.locked) return; s.locked = true;
  const q = s.set[s.i], k = +b.dataset.rk, ok = k === q.a; s.ans[s.i] = ok;
  b.classList.add(ok ? 'right' : 'wrong'); $(`[data-rk="${q.a}"]`, el).classList.add('right');
  $('.rw', el).innerHTML = `<div class="${ok ? 'tip' : 'trap'}" style="margin-top:8px"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" data-rn>${s.i + 1 < s.set.length ? 'Next' : 'See my result'}</button></div>`;
});
document.addEventListener('click', e => { const b = e.target.closest('[data-rn]'); if (!b) return; const el = b.closest('[data-ready]'); el._s.i++; el._s.locked = false; readyMount(el); });

/* ---------- progress cards for the Start section ---------- */
function progressCards(){
  const v = visited(), r = store.get(fKey('ready'), {}), best = store.get(fKey('quizbest'), null);
  const solved = store.get(fKey('solved'), []).length, nEx = (LAB.examples || []).length;
  return `<div class="fcards" id="fcards">${FND.order.slice(1).map(([id, l]) => {
    const ds = sectionDrills(id).map(drillBest), rr = r[id], weak = rr && rr[0] < rr[1];
    const chips = [v.includes(id) ? '<span class="badge ok">opened</span>' : '<span class="badge ghost">not yet</span>'];
    if (rr) chips.push(weak ? '<span class="badge warn">check: revise</span>' : '<span class="badge ok">check: strong</span>');
    if (ds.length) chips.push(`<span class="badge ${Math.max(...ds) >= 5 ? 'big' : 'ghost'}">drill best ${Math.max(...ds)}</span>`);
    if (id === 'quiz' && best != null) chips.push(`<span class="badge big">best ${best}/10</span>`);
    if (id === 'ex') chips.push(`<span class="badge ghost">${solved}/${nEx} solved</span>`);
    return `<button class="fcard${weak ? ' weak' : ''}" data-go="${id}"><span class="t"><i>${FND.num[id]}</i>${l}</span><span class="s">${chips.join('')}</span></button>`;
  }).join('')}</div>`;
}
function refreshCards(){ const c = $('#fcards'); if (c) c.outerHTML = progressCards(); }

/* ---------- links into the Study Hub (works from the lab file, the combined lab hub and the website) ---------- */
function hubHref(path){
  const u = document.baseURI || location.href, i = u.search(/\/CBSE-1[12]\//);
  return (i >= 0 ? u.slice(0, i + 1) : '../../../../') + path;
}
const hubLink = (path, label) => `<a class="lnk" href="${hubHref(path)}" target="_top">${label}</a>`;

/* ---------- algebra checkers ---------- */
const SUPS = {'⁰':'0', '¹':'1', '²':'2', '³':'3', '⁴':'4', '⁵':'5', '⁶':'6', '⁷':'7', '⁸':'8', '⁹':'9', '⁻':'-'};
function normAlg(s){
  return String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => SUPS[c]).join('') + ')')
    .replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '').replace(/\*\*/g, '^');
}
/* evaluate an expression in single-letter variables: evalVars('2x^2+3xy', {x:1.3, y:2}) */
function evalVars(src, vars){
  let bad = false;
  const s = normAlg(src).replace(/[A-Za-z]+/g, tok => {
    if (['sqrt', 'log', 'ln', 'pi'].includes(tok)) return tok;
    return [...tok].map(c => { if (c in vars) return `(${vars[c]})`; if (c === 'e') return 'e'; bad = true; return ''; }).join('');
  });
  return bad ? NaN : evalExpr(s);
}
const SAMPLE = [0, 1, 2, 3].map(i => Object.fromEntries([...'abcdfghijklmnpqrstuvwxyz'].map((c, j) => [c, +(0.3 + ((j * 7919 + i * 104729) % 997) / 997 * 3).toFixed(4)])));
function topLevelSplit(s){ let d = 0; for (let i = 0; i < s.length; i++){ const c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if (i > 0 && d === 0 && (c === '+' || c === '-') && !'*/^(eE'.includes(s[i - 1])) return true; } return false; }
/* same expression as fn(vars)? form: 'factored' (a product, no top-level + or −), 'expanded' (no brackets) */
const chkAlg = (fn, form, vars = 'x') => v => {
  if (!String(v).trim()) return 'blank';
  let s = normAlg(v); const eq = s.indexOf('='); if (eq >= 0) s = s.slice(eq + 1);
  if (form === 'factored' && (!s.includes('(') || topLevelSplit(s))) return 'no';
  if (form === 'expanded' && /[()]/.test(s.replace(/\^\(-?\d+\)/g, ''))) return 'no';
  for (const P of SAMPLE){ const sub = Object.fromEntries([...vars].map(c => [c, P[c]])); const u = evalVars(s, sub), t = fn(sub);
    if (!isFinite(u) || Math.abs(u - t) > 1e-7 * Math.max(1, Math.abs(t))) return 'no'; }
  return 'ok';
};
/* a list of numbers: ordered (x, y) or as a set (roots) */
function numList(v){
  let s = normAlg(String(v).replace(/\b(and|or)\b/gi, ',').replace(/;/g, ',')).replace(/[a-z]+=/gi, '');
  s = s.replace(/^±(.+)$/, '$1,-$1');
  if (/^[(\[{].*[)\]}]$/.test(s) && splitTop(s.slice(1, -1)).length > 1) s = s.slice(1, -1);
  return splitTop(s).map(parseAns);
}
const chkNums = (target, ordered) => v => {
  if (!String(v).trim()) return 'blank'; const u = numList(v); if (u.length !== target.length || u.some(x => !isFinite(x))) return 'no';
  const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) || Math.abs(a - b) < 0.0051;
  if (ordered) return u.every((x, i) => close(x, target[i])) ? 'ok' : 'no';
  const left = target.slice(); for (const x of u){ const j = left.findIndex(t => close(x, t)); if (j < 0) return 'no'; left.splice(j, 1); } return 'ok';
};
const chkLetter = L => v => { const s = String(v).trim().toLowerCase().replace(/[().\s]/g, ''); if (!s) return 'blank'; return s === L ? 'ok' : 'no'; };
/* simplest surd form k√m of √N */
function surd(N){ let k = 1; for (let f = 2; f * f <= N; f++) while (N % (f * f) === 0){ N /= f * f; k *= f; } return [k, N]; }
const surdTxt = (k, m) => m === 1 ? `${k}` : `${k === 1 ? '' : k}√${m}`;
const chkSurd = N => v => {
  const s = normAlg(v).replace(/sqrt/g, '√').replace(/[()]/g, ''); if (!s) return 'blank';
  const [k, m] = surd(N), mm = s.match(/^(\d*)\*?√(\d+)$/);
  if (m === 1) return +s === k ? 'ok' : 'no';
  return mm && +(mm[1] || 1) === k && +mm[2] === m ? 'ok' : 'no';
};

/* ---------- coordinate plane (SVG) ---------- */
function plane(o){
  const W = o.W || 520, H = o.H || 380, pad = o.pad || 26, x0 = o.x0, x1 = o.x1, y0 = o.y0, y1 = o.y1;
  const X = x => pad + (x - x0) / (x1 - x0) * (W - 2 * pad), Y = y => H - pad - (y - y0) / (y1 - y0) * (H - 2 * pad);
  let g = '';
  const sx = o.step || niceTicks(x0, x1, 8)[1] - niceTicks(x0, x1, 8)[0], sy = o.stepY || sx;
  for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) g += `<line class="gl" x1="${X(x)}" x2="${X(x)}" y1="${Y(y0)}" y2="${Y(y1)}"/>${Math.abs(x) > 1e-9 ? `<text x="${X(x)}" y="${Math.min(Math.max(Y(0) + 14, Y(y1) + 12), Y(y0) + 14)}" text-anchor="middle">${fmt(x)}</text>` : ''}`;
  for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) g += `<line class="gl" x1="${X(x0)}" x2="${X(x1)}" y1="${Y(y)}" y2="${Y(y)}"/>${Math.abs(y) > 1e-9 ? `<text x="${Math.max(X(0) - 5, X(x0) + (o.pad ? -5 : 18))}" y="${Y(y) + 4}" text-anchor="end">${fmt(y)}</text>` : ''}`;
  if (y0 <= 0 && y1 >= 0) g += `<line class="ax" x1="${X(x0)}" x2="${X(x1)}" y1="${Y(0)}" y2="${Y(0)}"/>`;
  if (x0 <= 0 && x1 >= 0) g += `<line class="ax" x1="${X(0)}" x2="${X(0)}" y1="${Y(y0)}" y2="${Y(y1)}"/>`;
  const P = {X, Y, W, H,
    fn(f, color, w = 2.4, dash){ let d = '', on = false; const N = 240; for (let i = 0; i <= N; i++){ const x = x0 + (x1 - x0) * i / N, y = f(x);
        if (!isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)){ on = false; continue; } d += `${on ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`; on = true; }
      g += `<path d="${d}" fill="none" style="stroke:${color};stroke-width:${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} clip-path="url(#clp${o.id || ''})"/>`; return P; },
    seg(xa, ya, xb, yb, color, w = 2.4, dash){ g += `<line x1="${X(xa)}" y1="${Y(ya)}" x2="${X(xb)}" y2="${Y(yb)}" style="stroke:${color};stroke-width:${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} clip-path="url(#clp${o.id || ''})"/>`; return P; },
    circle(cx, cy, r, color){ g += `<circle cx="${X(cx)}" cy="${Y(cy)}" r="${Math.abs(X(cx + r) - X(cx))}" fill="none" style="stroke:${color};stroke-width:2.4" clip-path="url(#clp${o.id || ''})"/>`; return P; },
    pt(x, y, color, label, dx = 8, dy = -8){ if (x < x0 || x > x1 || y < y0 || y > y1) return P; g += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" style="fill:${color};stroke:var(--paper);stroke-width:2"/>${label ? `<text x="${X(x) + dx}" y="${Y(y) + dy}" style="fill:var(--ink);font-weight:600" text-anchor="${dx < 0 ? 'end' : 'start'}">${label}</text>` : ''}`; return P; },
    label(x, y, t, color){ g += `<text x="${X(x)}" y="${Y(y)}" style="fill:${color};font-weight:600">${t}</text>`; return P; },
    svg(aria){ return `<svg class="plane" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria || 'graph'}"><defs><clipPath id="clp${o.id || ''}"><rect x="${pad}" y="${pad}" width="${W - 2 * pad}" height="${H - 2 * pad}"/></clipPath></defs>${g}</svg>`; }};
  return P;
}
