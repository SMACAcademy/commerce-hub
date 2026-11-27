/* ================= Applied Maths Lab kit (shared by every chapter lab) ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const M = '−';
function fmt(x, d = 2){
  if (x == null || !isFinite(x)) return '—';
  let r = Math.round(x * 10 ** d) / 10 ** d; if (Object.is(r, -0)) r = 0;
  return r.toLocaleString('en-IN', {maximumFractionDigits:d}).replace('-', M);
}
const fix = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('en-IN', {minimumFractionDigits:d, maximumFractionDigits:d}).replace('-', M);
const rs = (x, d = 2) => '₹' + fix(x, d);
const pc = (x, d = 2) => fmt(x, d) + '%';
const F = (n, d) => `<span class="frac"><span>${n}</span><span class="den">${d}</span></span>`;
const pw = (b, e) => `(${b})<sup>${e}</sup>`;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function niceTicks(lo, hi, count = 6){
  const span = hi - lo || 1; let step = Math.pow(10, Math.floor(Math.log10(span / count))); const err = span / count / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  const t = []; for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) t.push(+v.toFixed(10)); return t;
}
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};

/* ---------- lab shell: tabs + progress ---------- */
const LAB = { id:'', tabs:[], render:{}, after:{}, tab:null };
function setupLab(cfg){
  Object.assign(LAB, cfg);
  const tabsEl = $('#tabs');
  tabsEl.innerHTML = LAB.tabs.map(([id, label]) => `<button role="tab" data-tab="${id}" aria-selected="false">${label}</button>`).join('');
  tabsEl.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  let start = store.get(LAB.id + ':tab', LAB.tabs[0][0]);
  if (location.hash && LAB.tabs.some(t => t[0] === location.hash.slice(1))) start = location.hash.slice(1);
  if (!LAB.tabs.some(t => t[0] === start)) start = LAB.tabs[0][0];
  go(start, true);
  updateProgress();
}
function go(id, first){
  LAB.tab = id; store.set(LAB.id + ':tab', id);
  $$('#tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === id));
  const main = $('#main'); main.innerHTML = LAB.render[id]();
  if (LAB.after[id]) LAB.after[id](main);
  if (!first) window.scrollTo({top:0});
  const b = $(`#tabs [data-tab="${id}"]`); if (b) b.scrollIntoView({block:'nearest', inline:'nearest'});
}
function updateProgress(){
  const solved = store.get(LAB.id + ':solved', []); const total = (LAB.examples || []).length;
  const best = store.get(LAB.id + ':quizbest', null);
  const el = $('#prog'); if (!el) return;
  el.innerHTML = `<span>Book examples solved: <b>${solved.length}/${total}</b></span><span class="bar"><i style="width:${total ? solved.length / total * 100 : 0}%"></i></span>${best != null ? `<span>Quiz best: <b>${best}/10</b></span>` : ''}`;
}

/* ---------- worked-example engine ----------
   item = {id, topic, src, title, q, tpl, p}  → tpl(p) returns {given:[...], find, steps:[...], ans, unit, ansText, tol}
*/
const EXS = {};          // id -> built example
function buildEx(item){ const r = item.tpl(item.p); return Object.assign({}, item, r); }
function parseAns(s){
  s = String(s).replace(/[₹,%\s]/g, '').replace(/−/g, '-'); if (!s) return NaN;
  if (/^-?\d*\.?\d+(e[-+]?\d+)?$/i.test(s)) return parseFloat(s);
  const fr = s.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/); if (fr) return +fr[1] / +fr[2];
  return evalExpr(s);
}
/* tiny safe evaluator: numbers, + − × ÷ ^, brackets, log/ln (natural), sqrt/√, e, π, implicit multiplication (2log2) */
function evalExpr(src){
  const s = src.replace(/×|·/g, '*').replace(/÷/g, '/').replace(/[–—]/g, '-'), T = []; let i = 0;
  const NAMES = ['sqrt', 'log', 'ln', 'pi', 'π', '√', 'e'];
  while (i < s.length){
    const c = s[i];
    if (/[0-9.]/.test(c)){ const m = s.slice(i).match(/^\d*\.?\d+/); if (!m) return NaN; T.push({t:'n', v:+m[0]}); i += m[0].length; continue; }
    if ('+-*/^()'.includes(c)){ T.push({t:c}); i++; continue; }
    const nm = NAMES.find(n => s.startsWith(n, i)); if (!nm) return NaN; T.push({t:'id', v:nm}); i += nm.length;
  }
  let p = 0; const peek = () => T[p], eat = t => (T[p] && T[p].t === t) ? T[p++] : null;
  const startsFactor = tk => tk && (tk.t === 'n' || tk.t === 'id' || tk.t === '(');
  function expr(){ let v = term(); for (;;){ if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; } }
  function term(){ let v = unary(); for (;;){ if (eat('*')) v *= unary(); else if (eat('/')) v /= unary(); else if (startsFactor(peek())) v *= power(); else return v; } }
  function unary(){ if (eat('-')) return -unary(); if (eat('+')) return unary(); return power(); }
  function power(){ const b = atom(); if (eat('^')) return Math.pow(b, unary()); return b; }
  function atom(){
    const tk = T[p++]; if (!tk) throw 0;
    if (tk.t === 'n') return tk.v;
    if (tk.t === '('){ const v = expr(); if (!eat(')')) throw 0; return v; }
    if (tk.t === 'id'){
      if (tk.v === 'e') return Math.E; if (tk.v === 'pi' || tk.v === 'π') return Math.PI;
      const a = power(); return tk.v === 'sqrt' || tk.v === '√' ? Math.sqrt(a) : Math.log(a);
    }
    throw 0;
  }
  try { const v = expr(); return p === T.length ? v : NaN; } catch(e){ return NaN; }
}
function checkNum(user, ans, tol){
  const u = parseAns(user); if (!isFinite(u)) return 'blank';
  const rel = Math.abs(u - ans) / Math.max(Math.abs(ans), 1e-9);
  if (rel <= (tol || 0.002) || (Math.abs(ans) >= 1 && Math.abs(u - ans) < 0.006)) return 'ok';
  if (rel <= 0.012) return 'close';
  return 'no';
}
function exCard(ex, opts = {}){
  EXS[ex.id] = ex;
  const solved = store.get(LAB.id + ':solved', []).includes(ex.id);
  const n = ex.steps.length;
  return `<article class="excard ${solved ? 'done' : ''}" data-ex="${ex.id}" data-shown="0">
    <header><div class="actions"><span class="badge">${ex.topicLabel || ex.topic}</span>${ex.src ? `<span class="badge ghost">${ex.src}</span>` : ''}${solved ? '<span class="badge ok">✓ solved</span>' : ''}</div>
    ${opts.fresh ? '<span class="badge big">New practice problem</span>' : ''}</header>
    ${ex.title ? `<h3>${ex.title}</h3>` : ''}
    <div class="qtext">${ex.q}</div>
    ${ex.proof ? '<p class="note">Proof / derivation: write it in your notebook first, then reveal one line at a time and compare.</p>' : ''}
    <div class="answer-row" ${ex.proof ? 'hidden' : ''}><label class="lbl" for="in-${ex.id}">Your answer</label>
      <input id="in-${ex.id}" inputmode="${ex.check ? 'text' : 'decimal'}" placeholder="${ex.ph || (ex.unit === '₹' ? 'e.g. 13000' : ex.unit === '%' ? 'e.g. 8.16' : 'number or a/b')}" autocomplete="off">
      <span class="note">${ex.unit && ex.unit !== '₹' ? ex.unit : ''}</span>
      <button class="btn primary small" data-exact="check">Check</button><span class="fb" aria-live="polite"></span></div>
    <div class="actions"><button class="btn small" data-exact="gf">Show Given &amp; To find</button>
      <button class="btn small" data-exact="next">Reveal next step</button>
      <button class="btn small" data-exact="all">Show full solution</button>
      <button class="btn small" data-exact="hide">Hide steps</button>
      <span class="stepcount">0 / ${n} steps shown</span></div>
    <div class="gf" hidden><b>Given</b><div>${ex.given.join('<br>')}</div><b>To find</b><div>${ex.find}</div></div>
    <ol class="steps">${ex.steps.map((s, i) => `<li ${i === n - 1 ? 'class="final"' : ''} hidden>${s}</li>`).join('')}</ol>
  </article>`;
}
function markSolved(id){
  const s = store.get(LAB.id + ':solved', []); if (!s.includes(id) && LAB.examples.some(e => e.id === id)){ s.push(id); store.set(LAB.id + ':solved', s); updateProgress(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-exact]'); if (!b) return;
  const card = b.closest('.excard'); const ex = EXS[card.dataset.ex]; const lis = $$('ol.steps li', card);
  let shown = +card.dataset.shown; const act = b.dataset.exact;
  const setShown = k => { shown = Math.max(0, Math.min(lis.length, k)); card.dataset.shown = shown; lis.forEach((li, i) => li.hidden = i >= shown); $('.stepcount', card).textContent = `${shown} / ${lis.length} steps shown`; };
  if (act === 'gf') $('.gf', card).hidden = !$('.gf', card).hidden;
  if (act === 'next'){ setShown(shown + 1); if (ex.proof && shown === lis.length) markSolved(ex.id); }
  if (act === 'all'){ setShown(lis.length); if (ex.proof) markSolved(ex.id); }
  if (act === 'hide') setShown(0);
  if (act === 'check'){
    const inp = $('input', card), fb = $('.fb', card);
    const r = ex.check ? ex.check(inp.value) : checkNum(inp.value, ex.ans, ex.tol);
    if (r === 'blank'){ fb.className = 'fb no'; fb.textContent = 'Enter a number first.'; return; }
    if (r === 'ok'){ fb.className = 'fb ok'; fb.textContent = `✓ Correct! ${ex.ansText || ''}`; card.classList.add('done'); markSolved(ex.id); }
    else if (r === 'close'){ fb.className = 'fb close'; fb.textContent = `Very close (rounding). Exact: ${ex.ansText}. Method marks are safe — check your rounding.`; markSolved(ex.id); }
    else { fb.className = 'fb no'; fb.textContent = 'Not yet. Reveal one step at a time and try again.'; }
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.excard input')){ const c = e.target.closest('.excard'); $('[data-exact="check"]', c).click(); } });

/* ---------- quiz engine (10 random questions, explanation after each) ---------- */
const QZ = { bank:[], set:[], i:0, score:0, answered:false };
function quizStart(){ QZ.set = shuffle(QZ.bank).slice(0, 10).map(q => Object.assign({}, q, {order:shuffle(q.opts.map((o, k) => k))})); QZ.i = 0; QZ.score = 0; QZ.answered = false; quizRender(); }
function quizRender(){
  const box = $('#quiz'); if (!box) return;
  if (QZ.i >= QZ.set.length){
    const best = Math.max(QZ.score, store.get(LAB.id + ':quizbest', 0)); store.set(LAB.id + ':quizbest', best); updateProgress();
    box.innerHTML = `<div class="big-idea"><b>Score: ${QZ.score} / ${QZ.set.length}</b> · Best so far: ${best}/10. ${QZ.score >= 9 ? 'Exam-ready on this chapter! 🎉' : QZ.score >= 6 ? 'Good. Re-read the explanations you missed, then try again.' : 'Go back to the Labs and Worked examples tabs, then try again.'}</div><div class="actions"><button class="btn primary" id="qzAgain">New set of 10</button></div>`;
    $('#qzAgain').onclick = quizStart; return;
  }
  const q = QZ.set[QZ.i];
  box.innerHTML = `<div class="actions"><span class="badge">Question ${QZ.i + 1} of ${QZ.set.length}</span><span class="badge ghost">${q.type || 'MCQ'}</span><span class="note">Score: ${QZ.score}</span></div>
   <p style="font-size:16px">${q.q}</p>
   <div>${q.order.map(k => `<button class="btn qopt" data-k="${k}">${q.opts[k]}</button>`).join('')}</div>
   <div id="qzWhy"></div>`;
  $$('.qopt', box).forEach(b => b.onclick = () => {
    if (QZ.answered) return; QZ.answered = true; const k = +b.dataset.k;
    if (k === q.a){ QZ.score++; b.classList.add('right'); } else { b.classList.add('wrong'); $(`.qopt[data-k="${q.a}"]`, box).classList.add('right'); }
    $('#qzWhy').innerHTML = `<div class="${k === q.a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === q.a ? 'Correct.' : 'Not quite.'}</b> ${q.why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="qzNext">${QZ.i + 1 < QZ.set.length ? 'Next question' : 'See score'}</button></div>`;
    $('#qzNext').onclick = () => { QZ.i++; QZ.answered = false; quizRender(); };
  });
}

/* ---------- simple line chart ---------- */
function lineChart(series, o = {}){
  const W = o.w || Math.max(300, Math.min(1080, ($('#main') ? $('#main').clientWidth : 760) - 44));
  const H = o.h || 280, L = o.L || 66, R = 18, T = 16, B = 42;
  const xs = series.flatMap(s => s.pts.map(p => p[0])), ys = series.flatMap(s => s.pts.map(p => p[1]));
  let x0 = o.x0 ?? Math.min(...xs), x1 = o.x1 ?? Math.max(...xs), y0 = o.y0 ?? Math.min(0, ...ys), y1 = o.y1 ?? Math.max(...ys) * 1.06;
  if (x0 === x1) x1 = x0 + 1; if (y0 === y1) y1 = y0 + 1;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - B - T);
  let g = '';
  niceTicks(y0, y1, 5).filter(t => t >= y0 && t <= y1).forEach(t => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${o.yfmt ? o.yfmt(t) : fmt(t, 0)}</text>`);
  niceTicks(x0, x1, Math.min(12, Math.max(4, Math.round(W / 70)))).filter(t => t >= x0 && t <= x1 && (!o.xint || Number.isInteger(t))).forEach(t => g += `<text x="${X(t)}" y="${H - B + 17}" text-anchor="middle">${fmt(t)}</text>`);
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/>`;
  (o.areas || []).forEach(a => { const pts = a.top.map(p => `${X(p[0])},${Y(p[1])}`).concat(a.bot.slice().reverse().map(p => `${X(p[0])},${Y(p[1])}`)); g += `<polygon points="${pts.join(' ')}" style="fill:${a.color};opacity:.13"/>`; });
  series.forEach(s => {
    const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
    g += `<path d="${d}" fill="none" style="stroke:${s.color};stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.dots) s.pts.forEach(p => g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.2" style="fill:${s.color}"><title>${fmt(p[0])}: ${fmt(p[1])}</title></circle>`);
    if (s.label){ const p = s.pts[s.pts.length - 1]; g += `<text x="${X(p[0]) - 4}" y="${Y(p[1]) - 8}" text-anchor="end" style="fill:${s.color};font-weight:600">${s.label}</text>`; }
  });
  if (o.xl) g += `<text class="axlbl" x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle">${o.xl}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${o.aria || 'chart'}">${g}</svg>`;
}
function table(head, rows, o = {}){
  const c = j => (o.txt || (j === 0 && o.firstTxt)) ? 'txt' : '';
  return `<div class="tablewrap"><table><thead><tr>${head.map((h, j) => `<th class="${c(j)}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${o.rowCls ? o.rowCls(i) : ''}">${r.map((x, j) => `<td class="${c(j)}">${x}</td>`).join('')}</tr>`).join('')}${o.total ? `<tr class="total">${o.total.map((x, j) => `<td class="${c(j)}">${x}</td>`).join('')}</tr>` : ''}</tbody></table></div>`;
}

/* rational display: 0.3444 -> 31/90 when a small denominator fits */
function toFrac(x, maxDen = 100000){
  if (!isFinite(x)) return null; if (Number.isInteger(x)) return {n:x, d:1};
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
  for (let i = 0; i < 40; i++){ const a = Math.floor(b); [h1, h0] = [a * h1 + h0, h1]; [k1, k0] = [a * k1 + k0, k1];
    if (k1 > maxDen) break; if (Math.abs(x - h1 / k1) < 1e-12 * Math.max(1, Math.abs(x))) return {n:h1, d:k1}; b = 1 / (b - a); if (!isFinite(b)) break; }
  return null;
}
function fr(x, dp = 4){ const f = toFrac(x, 1e6); if (f && f.d === 1) return fmt(f.n, 0); if (f && f.d <= 100000) return `${f.n < 0 ? M : ''}${Math.abs(f.n)}/${f.d}`; return fmt(x, dp); }
function frBoth(x, dp = 4){ const f = toFrac(x, 1e6); if (f && f.d > 1 && f.d <= 100000) return `${fr(x)} (≈ ${fmt(x, dp)})`; return fr(x, dp); }

/* ---------- equation & point checkers (conics: A x² + B y² + C xy + D x + E y + F = 0) ---------- */
function conicCoeffs(src, vars = ['x', 'y']){
  let s = String(src).replace(/²/g, '^2').replace(/−/g, '-').replace(/\s/g, '').toLowerCase();
  if (!s.includes('=')) s += '=0'; const sides = s.split('='); if (sides.length !== 2 || !sides[0] || !sides[1]) return null;
  const [vx, vy] = vars, re = new RegExp(`[${vx}${vy}]`, 'g');
  const f = (x, y) => { const sub = t => t.replace(re, m => `(${m === vx ? x : y})`); const L = evalExpr(sub(sides[0])), R = evalExpr(sub(sides[1])); return L - R; };
  const F = f(0, 0), p1 = f(1, 0), m1 = f(-1, 0), q1 = f(0, 1), n1 = f(0, -1);
  const A = (p1 + m1) / 2 - F, D = (p1 - m1) / 2, B = (q1 + n1) / 2 - F, E = (q1 - n1) / 2, C = f(1, 1) - A - B - D - E - F;
  const v = [A, B, C, D, E, F]; if (!v.every(isFinite)) return null;
  const chk = (x, y) => A * x * x + B * y * y + C * x * y + D * x + E * y + F;
  for (const [x, y] of [[2, -3], [-1.5, 2.5], [3, 1]]) if (Math.abs(chk(x, y) - f(x, y)) > 1e-6 * (1 + Math.abs(f(x, y)))) return null;
  return v;
}
function sameConic(u, t){
  if (!u) return false; const nu = Math.hypot(...u), nt = Math.hypot(...t); if (nu < 1e-12) return false;
  const a = u.map(v => v / nu), b = t.map(v => v / nt), dot = a.reduce((s, v, i) => s + v * b[i], 0);
  return Math.abs(Math.abs(dot) - 1) < 1e-7;
}
const chkEq = (target, vars) => v => { if (!String(v).trim()) return 'blank'; const u = conicCoeffs(v, vars); return sameConic(u, target) ? 'ok' : 'no'; };
const lineT = (A, B, C) => [0, 0, 0, A, B, C];               // A x + B y + C = 0
const circT = (g, f, c) => [1, 1, 0, 2 * g, 2 * f, c];        // x² + y² + 2gx + 2fy + c = 0
const chkPt = (px, py, tol = 0.011) => v => { const n = String(v).replace(/−/g, '-').match(/-?\d*\.?\d+(\/\d+)?/g); if (!n || n.length < 2) return String(v).trim() ? 'no' : 'blank'; const [a, b] = n.slice(0, 2).map(parseAns); return Math.abs(a - px) <= tol + 1e-9 && Math.abs(b - py) <= tol + 1e-9 ? 'ok' : 'no'; };

/* ---------- set & interval checkers ---------- */
function splitTop(s){ const out = []; let d = 0, cur = ''; for (const ch of s){ if ('([{'.includes(ch)) d++; if (')]}'.includes(ch)) d--; if (ch === ',' && d === 0){ out.push(cur); cur = ''; } else cur += ch; } if (cur.trim() !== '') out.push(cur); return out; }
function normEl(e){ e = String(e).replace(/−/g, '-').replace(/\s/g, ''); if (/^\(.*\)$/.test(e)) return '(' + splitTop(e.slice(1, -1)).map(normEl).join(',') + ')'; if (/^\{.*\}$/.test(e)) return '{' + splitTop(e.slice(1, -1)).map(normEl).sort().join(',') + '}'; const v = parseAns(e); if (isFinite(v) && /^[-+]?[\d.\/]+$/.test(e)) return String(+v.toFixed(6)); return e.toLowerCase(); }
function parseSet(s){ s = String(s).trim(); if (s === '∅' || s === 'phi' || s === 'φ' || s.replace(/\s/g, '') === '{}' || s === '') return []; if (/^\{.*\}$/s.test(s)) s = s.slice(1, -1); return [...new Set(splitTop(s).map(normEl))]; }
const chkSet = target => v => { if (!String(v).trim()) return 'blank'; const u = parseSet(v), t = [...new Set(target.map(normEl))]; return u.length === t.length && t.every(x => u.includes(x)) ? 'ok' : 'no'; };
function parseInt_(s){ const m = String(s).replace(/−/g, '-').replace(/\s/g, '').match(/^([\[\(\]])([^,]+),([^,\]\)\[]+)([\]\)\[])$/); if (!m) return null; const end = t => /^-?(∞|inf)/i.test(t) ? (t.startsWith('-') ? -Infinity : Infinity) : parseAns(t.replace('+', ''));
  return {lc:m[1] === '[', lo:end(m[2]), hi:end(m[3]), hc:m[4] === ']'}; }
const chkInt = (lo, hi, lc, hc) => v => { if (!String(v).trim()) return 'blank'; const u = parseInt_(v); return u && u.lo === lo && u.hi === hi && u.lc === lc && u.hc === hc ? 'ok' : 'no'; };
