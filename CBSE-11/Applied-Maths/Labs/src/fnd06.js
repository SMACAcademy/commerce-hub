/* ================= Foundation lab F6 · Limits & Continuity =================
   For Class 11 Ch 7 (limits, continuity, derivative from first principles) and Class 12 Ch 3–5 (derivatives, marginal
   cost and revenue); commerce links: marginal cost/revenue, continuous compounding, tax slabs and marginal relief,
   electricity and courier tariffs, average cost in the long run. Built on kit.js + fnd.js + xb.js.
   Every example (dropdown item, drill, exam question) carries d (the function as printed: v, fx or pw, a) and res (the
   claimed results); tests/testF06.py parses the printed function itself and recomputes every result numerically. */
const mixQ = t => { const o = shuffle(t.opts.map((x, i) => [x, i])); return {...t, opts:o.map(x => x[0]), a:o.findIndex(x => x[1] === t.a)}; };
const tryM = t => tryIt(mixQ(t));
const RF = LAB.render, AF = LAB.after;
const near = (x, y) => Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y));   // display only
const f4 = y => !isFinite(y) ? (y > 0 ? '+∞' : y < 0 ? '−∞' : 'undefined') : (Math.abs(y) < 5e-10 ? '0' : fmt(y, 4).replace('-', M));
const sg = x => x < 0 ? M + fmt(-x, 4) : fmt(x, 4);
const stat = (label, val, cls = '') => `<div class="stat ${cls}"><span>${label}</span><b>${val}</b></div>`;

/* ---------- functions as printed → JavaScript (the test has its own parser for the same text) ---------- */
const SUP = {'⁰':'0', '¹':'1', '²':'2', '³':'3', '⁴':'4', '⁵':'5', '⁶':'6', '⁷':'7', '⁸':'8', '⁹':'9', '⁻':'-', 'ˣ':'x', 'ⁿ':'n'};
const FN = {sqrt:'Math.sqrt', abs:'Math.abs', floor:'Math.floor', log:'Math.log'};
function toJS(src, v){
  let s = String(src).replace(/<[a-zA-Z/][^>]*>/g, '').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣⁿ]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')');
  s = s.replace(/\|([^|]+)\|/g, 'abs($1)').replace(/\[([^\]]+)\]/g, 'floor($1)').replace(/√\(/g, 'sqrt(').replace(/√([a-z0-9.]+)/g, 'sqrt($1)');
  const raw = s.match(/[0-9]*\.?[0-9]+|[a-zA-Z]+|\*\*|[-+*/^(),]/g) || [];
  const tk = raw.flatMap(t => /^[a-zA-Z]+$/.test(t) && !FN[t] ? [...t] : [t]);   // kx → k, x
  let out = '', prev = null;
  for (const t of tk){
    let kind, txt;
    if (/^[0-9.]/.test(t)){ kind = 'n'; txt = t; }
    else if (/^[a-zA-Z]+$/.test(t)){
      if (FN[t]){ kind = 'f'; txt = FN[t]; } else if (t === v){ kind = 'n'; txt = 'v_'; } else if (t === 'e'){ kind = 'n'; txt = 'Math.E'; }
      else if (t === 'k'){ kind = 'n'; txt = 'k_'; } else throw new Error('unknown name ' + t + ' in ' + src);
    } else if (t === '(') { kind = '('; txt = '('; } else if (t === ')'){ kind = ')'; txt = ')'; } else { kind = 'o'; txt = t === '^' ? '**' : t; }
    if (prev && (prev === 'n' || prev === ')') && (kind === 'n' || kind === 'f' || kind === '(')) out += '*';
    if (t === '-' && (prev === null || prev === '(' || prev === ',')) txt = '0-';
    else if (t === '-' && prev === 'o') txt = '(-1)*';
    out += txt; prev = kind;
  }
  return out;
}
/* toJS drops comparison signs, so conditions are compiled separately */
function cmpFn(c, v){
  const t = c.replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=');
  const parts = t.split(/(<=|>=|!=|<|>|=)/);
  const ev = e => new Function('v_', 'k_', 'return ' + toJS(e, v));
  const op = (o, a, b) => o === '<' ? a < b : o === '<=' ? a <= b : o === '>' ? a > b : o === '>=' ? a >= b : o === '=' ? Math.abs(a - b) < 1e-12 : Math.abs(a - b) >= 1e-12;
  if (parts.length === 3){ const L = ev(parts[0]), R = ev(parts[2]); return (x, k) => op(parts[1], L(x, k), R(x, k)); }
  const A = ev(parts[0]), B = ev(parts[2]), C = ev(parts[4]); return (x, k) => op(parts[1], A(x, k), B(x, k)) && op(parts[3], B(x, k), C(x, k));
}
/* d = {v, fx} or {v, pw:[[expr, cond], …]}; returns f(x, k) */
function fnOf(d){
  const v = d.v || 'x';
  if (d.fx){ const g = new Function('v_', 'k_', 'return ' + toJS(d.fx, v)); return (x, k = d.k0 || 0) => { const y = g(x, k); return typeof y === 'number' ? y : NaN; }; }
  const P = d.pw.map(([e, c]) => [new Function('v_', 'k_', 'return ' + toJS(e, v)), cmpFn(c, v)]);
  return (x, k = d.k0 || 0) => { for (const [g, c] of P) if (c(x, k)) return g(x, k); return NaN; };
}
/* one-sided limit, numerically (display only — answers are worked by hand in the steps and checked by the test) */
function numLim(f, a, s, k){
  const at = h => f(a + s * h, k), A = at(1e-4), B = at(5e-5);
  if (!isFinite(A) || !isFinite(B)) return NaN;
  if (Math.abs(B) > 1e6) return B > 0 ? Infinity : -Infinity;
  const r = 2 * B - A; return Math.abs(r) < 1e-7 ? 0 : r;
}
const pwHtml = (name, pw, v = 'x') => `<span class="pw">${name}(${v}) = <span class="br">{</span><table>${pw.map(([e, c]) => `<tr><td>${e},</td><td>${c}</td></tr>`).join('')}</table></span>`;
const fDisp = (d, name = 'f') => d.pw ? pwHtml(name, d.pw, d.v || 'x') : `${name}(${d.v || 'x'}) = ${d.fx}`;
const limH = (v, a, body, side = '') => `lim<sub>${v}→${a}${side}</sub> ${body}`;
const DNE = /does ?n[o']?t ?exist|^dne$|no limit|not exist|doesn.?t exist|^∞$|^infinity$|undefined/i;
const chkLim = ans => v => { const s = String(v).trim(); if (!s) return 'blank'; if (isNaN(ans)) return DNE.test(s) ? 'ok' : 'no'; if (DNE.test(s)) return 'no'; return checkNum(s, ans, 0.002); };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|cont|continuous|true)/.test(s) && !/not|dis|no/.test(s); return y === yes ? 'ok' : 'no'; };

/* ---------- drawing: graph with honest jumps, holes and closed dots ---------- */
function autoWin(d, f){
  if (d.win) return d.win; const a = d.a, x0 = a - 3, x1 = a + 3; let ys = [];
  for (let i = 0; i <= 120; i++){ const x = a - 1.5 + 3 * i / 120; if (Math.abs(x - a) < 0.08) continue; const y = f(x); if (isFinite(y)) ys.push(y); }
  ys.sort((p, q) => p - q); const yc = [f(a + 0.02), f(a - 0.02), 0].find(isFinite);
  let y0 = ys[Math.floor(ys.length * 0.05)] ?? yc - 1, y1 = ys[Math.floor(ys.length * 0.95)] ?? yc + 1;
  y0 = Math.min(y0, yc) - 1; y1 = Math.max(y1, yc) + 1;
  if (y0 > 0 && y0 < 0.3 * (y1 - y0)) y0 = -1; if (y1 < 0 && -y1 < 0.3 * (y1 - y0)) y1 = 1;   // show the x-axis when it is close
  if (y1 - y0 > 60){   // a steep tail (e.g. e^5x): zoom to the values on both sides of a, and f(a)
    const near2 = [f(a - 0.02), f(a + 0.02), f(a)].filter(isFinite), lo = Math.min(...near2), hi = Math.max(...near2), m = Math.max(15, 0.3 * (hi - lo));
    y0 = lo - m; y1 = hi + m; }
  const va = f(a); if (isFinite(va)){ y0 = Math.min(y0, va - 0.5); y1 = Math.max(y1, va + 0.5); }
  return {x0, x1, y0, y1};
}
function curve(P, f, w, color, upto = Infinity, k){
  const {x0, x1, y0, y1} = w, span = y1 - y0, N = 480; let d = '', on = false, py = null, pdy = null;
  for (let i = 0; i <= N; i++){
    const x = x0 + (x1 - x0) * i / N; if (x > upto) break; const y = f(x, k);
    const dy = py != null && isFinite(y) ? Math.abs(y - py) : null;
    const jump = dy != null && (dy > 0.3 * span || (pdy != null && dy > 0.02 * span && dy > 6 * pdy + 1e-9));   // a sudden step: lift the pen
    if (!isFinite(y) || y < y0 - span || y > y1 + span || jump){ on = false; py = isFinite(y) ? y : null; pdy = null; continue; }
    d += `${on ? 'L' : 'M'}${P.X(x).toFixed(1)},${P.Y(Math.max(y0 - 0.2 * span, Math.min(y1 + 0.2 * span, y))).toFixed(1)}`; on = true; pdy = dy; py = y;
  }
  return `<path d="${d}" fill="none" style="stroke:${color};stroke-width:2.6"/>`;
}
const dotS = (P, x, y, color, open, w) => (x < w.x0 || x > w.x1 || y < w.y0 || y > w.y1) ? '' : `<circle cx="${P.X(x)}" cy="${P.Y(y)}" r="5.5" style="fill:${open ? 'var(--paper)' : color};stroke:${color};stroke-width:2.2"/>`;
const clampY = (w, y) => Math.max(w.y0, Math.min(w.y1, y));
/* each axis gets its own tick spacing (about 6 labels), so tall ranges stay readable on a phone */
const tickOf = (lo, hi) => { const t = niceTicks(lo, hi, 6); return t.length > 1 ? t[1] - t[0] : (hi - lo) / 4; };
const planeT = o => plane(Object.assign({}, o, {step:o.step || tickOf(o.x0, o.x1), stepY:o.stepY || tickOf(o.y0, o.y1)}));
/* the limit scene: graph + two movers walking in from both sides + values table */
function limScene(pre, it, t, opt = {}){
  const d = it.d, f = fnOf(d), a = d.a, w = opt.win || autoWin(d, f), P = planeT({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id:pre, W:520, H:340});
  const h = 2 * Math.pow(10, -3.4 * t), L = numLim(f, a, -1), R = numLim(f, a, 1), va = f(a);
  let ex = curve(P, f, w, 'var(--a1)', opt.pen != null ? w.x0 + opt.pen * (w.x1 - w.x0) : Infinity);
  let dots = '';   // drawn last, so the hole / value stays visible over the movers
  if (isFinite(L)) dots += dotS(P, a, L, 'var(--a1)', !(isFinite(va) && near(va, L)), w);
  if (isFinite(R) && !(isFinite(L) && near(L, R))) dots += dotS(P, a, R, 'var(--a1)', !(isFinite(va) && near(va, R)), w);
  if (isFinite(va) && !(isFinite(L) && near(va, L)) && !(isFinite(R) && near(va, R))) dots += dotS(P, a, va, 'var(--a1)', false, w);
  if (!opt.noMovers && d.side !== '+') { const x = a - h, y = f(x); if (isFinite(y)) ex += `<line x1="${P.X(x)}" x2="${P.X(x)}" y1="${P.Y(clampY(w, 0))}" y2="${P.Y(clampY(w, y))}" style="stroke:var(--a2);stroke-dasharray:4 4"/>` + dotS(P, x, clampY(w, y), 'var(--a2)', false, w); }
  if (!opt.noMovers && d.side !== '-') { const x = a + h, y = f(x); if (isFinite(y)) ex += `<line x1="${P.X(x)}" x2="${P.X(x)}" y1="${P.Y(clampY(w, 0))}" y2="${P.Y(clampY(w, y))}" style="stroke:var(--a3);stroke-dasharray:4 4"/>` + dotS(P, x, clampY(w, y), 'var(--a3)', false, w); }
  ex += `<line x1="${P.X(a)}" x2="${P.X(a)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:var(--muted);stroke-dasharray:2 5"/>` + dots;
  $('#' + pre + 'G').innerHTML = P.svg('graph of the function near ' + a).replace('</svg>', ex + '</svg>');
  const hs = [1, 0.1, 0.01, 0.001], v = d.v || 'x';
  $('#' + pre + 'T').innerHTML = `<tr><th>${v} (left)</th><th>f</th><th>${v} (right)</th><th>f</th></tr>` + hs.map(hh => { const on = hh >= h * 0.999;
    return `<tr class="${on ? 'hot' : ''}"><td>${d.side === '+' ? '—' : fmt(a - hh, 3)}</td><td>${on && d.side !== '+' ? f4(f(a - hh)) : '…'}</td><td>${d.side === '-' ? '—' : fmt(a + hh, 3)}</td><td>${on && d.side !== '-' ? f4(f(a + hh)) : '…'}</td></tr>`; }).join('');
  const both = isFinite(L) && isFinite(R) && Math.abs(L - R) < 1e-5;
  const verdict = d.side === '+' ? `right-hand limit ≈ <b>${f4(R)}</b>` : d.side === '-' ? `left-hand limit ≈ <b>${f4(L)}</b>` : both ? `both sides head for <b>${f4(L)}</b>, so the limit is ${f4(L)}` : `the two sides do not meet (left → ${f4(L)}, right → ${f4(R)}), so the limit <b>does not exist</b>`;
  $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat('step h', fmt(h, 4))}${stat('left → (LHL)', d.side === '+' ? '—' : f4(L), 'a2')}${stat('right → (RHL)', d.side === '-' ? '—' : f4(R), 'a3')}${stat(`value at ${v} = ${a}`, f4(va))}</div>
   <p class="note" style="margin:6px 0 0">${t < 0.98 ? 'Watch the two dots walk in…' : 'Reading the picture: ' + verdict + '.'}</p>`;
  return {L, R, va, both};
}
const sceneBox = pre => `<div class="scene"><div id="${pre}G"></div><div><div class="atw"><table class="atab" id="${pre}T"></table></div><div id="${pre}R"></div></div></div>`;
const I = (t, tag, d, res, q, steps, biz) => ({t, tag, d, res, q, steps, biz});

/* =========================================================================================
   0 · START
   ========================================================================================= */
RF.start = () => `
<section class="panel">
 <div class="eyebrow">Foundation lab · Class 11 Ch 7 · Class 12 Ch 3–5 · Economics (marginal ideas) · Income tax & tariffs</div>
 <h2>Where is it heading, and does it get there?</h2>
 <p class="lede">Calculus rests on two questions. A <b>limit</b> asks where f(x) is heading as x comes close to a number. <b>Continuity</b> asks whether the graph actually arrives there, with no hole and no jump. Three real moments where this matters:</p>
 <div class="story">
  <div><span class="k">CLASS 11 · CH 7</span><b>Riya meets lim<sub>x→2</sub> (x² − 4)/(x − 2).</b><span> She puts x = 2, gets 0/0 and writes "undefined". But 0/0 is a signal to simplify: (x − 2)(x + 2)/(x − 2) = x + 2, which heads for <b>4</b>.</span><span class="note">Tool: Section 4 (0/0).</span></div>
  <div><span class="k">INCOME TAX · CLASS 11 CH 14</span><b>₹12,00,000 income: tax ₹0. ₹12,00,100: tax ₹60,015?</b><span> Without help, ₹100 more income would cost ₹60,015 in tax: a <i>jump</i> (a discontinuity). Marginal relief caps the tax at the income above ₹12 lakh, so the tax graph has no break.</span><span class="note">Tool: Section 8 (continuity).</span></div>
  <div><span class="k">CLASS 12 · CH 3</span><b>Cost C(q) = q² + 40q + 500.</b><span> Making the 11th unit costs C(11) − C(10) = ₹61 extra. Shrink the step from 1 unit towards 0 and the extra cost per unit heads for <b>₹60</b>: the marginal cost is a limit.</span><span class="note">Tool: Section 11 (limit → derivative).</span></div>
 </div>
 ${bigIdea('lim<sub>x→a</sub> f(x) = L means: as x comes close to a <i>from both sides</i>, f(x) comes close to L. What happens <i>at</i> a does not matter. f is <b>continuous</b> at a when it gets there: <b>LHL = RHL = f(a)</b>. Every marginal idea in commerce (marginal cost, marginal revenue, growth rate) is a limit.')}
</section>
<section class="panel"><h3>How this lab works</h3><ol class="clean" style="list-style:decimal">
 <li>Every section has an <b>animation</b>: press ▶ Play (or drag the slider) and watch the idea happen.</li>
 <li>Under it, an <b>example dropdown</b>: book examples, <b>commerce scenarios</b> and new generated ones. Pick one, it loads into the animation, and its solution opens one step at a time.</li>
 <li>Answer the <b>Try it</b> question before you look, then do the endless <b>drill</b> (a streak of 5 puts a ★ in the menu).</li>
 <li>Finish with the <b>Exam questions</b> and the <b>Quiz</b>. Section 12 shows where each idea is used in your chapters.</li></ol></section>
<section class="panel"><h3>Readiness check: where should you start?</h3>${readyBox()}</section>
<section class="panel"><h3>Your progress</h3><p class="note">Saved in this browser. Click a card to open the section.</p>${progressCards()}</section>`;

/* =========================================================================================
   1 · APPROACHING A VALUE
   ========================================================================================= */
const AP_ITEMS = () => [
  I('(x² − 1)/(x − 1) as x → 1', 'Book', {fx:'(x² − 1)/(x − 1)', a:1}, {lim:2, val:'undef'}, `Find ${limH('x', 1, '(x² − 1)/(x − 1)')} using a table of values.`,
    ['At x = 1 the formula gives 0/0, so f(1) is not defined. Look at nearby values instead.', 'x = 0.9, 0.99, 0.999 give 1.9, 1.99, 1.999; x = 1.1, 1.01, 1.001 give 2.1, 2.01, 2.001.', 'Both sides head for 2 (the graph is the line y = x + 1 with a hole at (1, 2)).', 'Answer: <b>2</b>']),
  I('(x² − 4)/(x − 2) as x → 2', 'Book', {fx:'(x² − 4)/(x − 2)', a:2}, {lim:4, val:'undef'}, `Find ${limH('x', 2, '(x² − 4)/(x − 2)')}.`,
    ['f(2) = 0/0 is not defined, but the limit only looks at x close to 2.', 'For x ≠ 2: (x − 2)(x + 2)/(x − 2) = x + 2.', 'As x → 2, x + 2 → 4 from both sides.', 'Answer: <b>4</b> (a hole at (2, 4))']),
  I('|x − 2|/(x − 2) as x → 2 (a jump)', 'Book', {fx:'|x − 2|/(x − 2)', a:2}, {L:-1, R:1, lim:'DNE'}, `Does ${limH('x', 2, '|x − 2|/(x − 2)')} exist?`,
    ['For x < 2, |x − 2| = −(x − 2), so the value is −1.', 'For x > 2, |x − 2| = x − 2, so the value is +1.', 'LHL = −1 and RHL = 1 are different.', 'Answer: the limit <b>does not exist</b>']),
  I('1/(x − 2)² as x → 2 (shoots up)', 'Book', {fx:'1/(x − 2)²', a:2, win:{x0:-1, x1:5, y0:-1, y1:12}}, {L:'inf', R:'inf', lim:'DNE'}, `What happens to 1/(x − 2)² as x → 2?`,
    ['x = 1.9 or 2.1: 1/0.01 = 100. x = 1.99 or 2.01: 10,000.', 'The values grow without bound on both sides; they do not settle at any number.', 'Answer: the limit <b>does not exist</b> (f(x) → ∞)']),
  I('(6x² − 7x)/x as x → 0', 'Book', {fx:'(6x² − 7x)/x', a:0}, {lim:-7, val:'undef'}, `Find ${limH('x', 0, '(6x² − 7x)/x')}.`,
    ['Substitution gives 0/0.', 'x(6x − 7)/x = 6x − 7 for x ≠ 0.', 'As x → 0: 6(0) − 7 = −7.', 'Answer: <b>−7</b>']),
  I('x² + 3x + 2 as x → 1 (just substitute)', 'Book', {fx:'x² + 3x + 2', a:1}, {lim:6, val:6}, `Find ${limH('x', 1, 'x² + 3x + 2')}.`,
    ['A polynomial has no hole or jump, so substitute directly.', '1 + 3 + 2', 'Answer: <b>6</b> (and f(1) = 6 too)']),
  I('4x as x → 3', 'Book', {fx:'4x', a:3}, {lim:12, val:12}, `Find ${limH('x', 3, '4x')}.`, ['Substitute x = 3: 4 × 3.', 'Answer: <b>12</b>']),
  I('Marginal cost: extra cost per unit as q → 10', 'Commerce', {v:'q', fx:'(q² + 40q − 500)/(q − 10)', a:10, win:{x0:4, x1:16, y0:40, y1:75}}, {lim:60, val:'undef'},
    `Cost C(q) = q² + 40q + 500 (₹). The extra cost per extra unit when output moves from 10 to q is [C(q) − C(10)]/(q − 10) = (q² + 40q − 500)/(q − 10). Find its limit as q → 10.`,
    ['C(10) = 100 + 400 + 500 = 1,000, so C(q) − C(10) = q² + 40q − 500.', 'At q = 10 this is 0/0. Factorise: q² + 40q − 500 = (q − 10)(q + 50).', 'Cancel (q − 10): the ratio is q + 50, which → 60.', 'Answer: <b>₹60 per unit</b>'],
    'Going from 10 to 11 units costs ₹61, from 10 to 10.1 units ₹6.01 (₹60.10 per unit). The limit ₹60 is the <b>marginal cost</b> at 10 units: the cost of "one more unit" measured exactly at that output. Pricing, and the profit rule MR = MC, use it.'),
  I('Marginal revenue: extra revenue per unit as q → 5', 'Commerce', {v:'q', fx:'(100q − 2q² − 450)/(q − 5)', a:5, win:{x0:0, x1:10, y0:60, y1:100}}, {lim:80, val:'undef'},
    `Revenue R(q) = 100q − 2q² (₹ hundred). R(5) = 450. Find ${limH('q', 5, '(100q − 2q² − 450)/(q − 5)')}, the extra revenue per extra unit near q = 5.`,
    ['At q = 5: (500 − 50 − 450)/0 = 0/0.', '100q − 2q² − 450 = −2(q² − 50q + 225) = −2(q − 5)(q − 45).', 'Cancel (q − 5): −2(q − 45) → −2(5 − 45) = 80.', 'Answer: <b>80</b> (₹8,000 per extra unit)'],
    'The <b>marginal revenue</b> at 5 units is 80 (₹ hundred). Compare it with the marginal cost: while MR > MC, producing more adds to profit.'),
  I('Average cost as output → 0 (from the right)', 'Commerce', {v:'q', fx:'(1200 + 20q)/q', a:0, side:'+', win:{x0:-0.5, x1:10, y0:0, y1:1500}}, {R:'inf'},
    `Fixed cost ₹1,200, variable cost ₹20 a unit. Average cost A(q) = (1200 + 20q)/q. What happens as q → 0⁺ (output shrinks towards zero)?`,
    ['Output cannot be negative, so only the right-hand side makes sense.', 'q = 1: ₹1,220; q = 0.1: ₹12,020; q = 0.01: ₹1,20,020.', 'The fixed ₹1,200 is spread over fewer and fewer units, so A(q) grows without bound.', 'Answer: <b>A(q) → ∞</b>; there is no finite right-hand limit, and q = 0 is outside the domain'],
    'This is why a business with high fixed costs (a factory, an airline seat, a school bus) cannot survive at tiny volumes: the cost per unit explodes. Section 7 shows the other end: as q grows, A(q) settles at ₹20.')];
RF.approach = () => `
<section class="panel">${secHead('approach', 'A limit is about the journey, not the destination: where does f(x) head as x walks in towards a?')}
 ${bigIdea('lim<sub>x→a</sub> f(x) = L means f(x) can be made as close to L as we like by taking x close enough to a (but x ≠ a). Read it from a <b>table</b> (x = a ± 0.1, ± 0.01, ± 0.001) or a <b>graph</b>. f(a) itself can be anything, or not exist at all.')}
 ${player('ap', 'two dots walk in towards a')}
 ${sceneBox('ap')}
 ${xbox('ap', {items:AP_ITEMS, gen:() => drillNext('approach'), load:it => { playLoop('ap', 5, t => limScene('ap', it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Marginal cost is a limit', 'Cost of going from 10 to 11 units: ₹61; to 10.1 units: ₹6.01 (₹60.10 a unit); to 10.01 units: ₹60.01 a unit. The limit, <b>₹60</b>, is the marginal cost at 10 units.')}
 ${bizCard('Why "at a" does not matter', 'A stock price chart has no trade at 3:30:00 pm exactly, yet everyone reads the closing price from the trades just before it. A limit reads the value <i>approached</i>, even if the point itself is missing.')}
 ${bizCard('Domain first', 'Output, price and time cannot be negative, so in business only one side often makes sense: q → 0⁺ (from the right). Section 2 is about one-sided limits.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'f(x) = (x² − 9)/(x − 3). Which statement is true?', opts:['f(3) is not defined, but lim<sub>x→3</sub> f(x) = 6', 'f(3) = 0/0 = 0', 'lim<sub>x→3</sub> f(x) does not exist because f(3) is undefined', 'f(3) = 6'], a:0, why:'For x ≠ 3, f(x) = x + 3, which heads for 6. The missing value at 3 does not stop the limit from existing.'})}
 ${tryM({q:'A table gives f(1.9) = 4.9, f(1.99) = 4.99, f(2.01) = 5.01, f(2.1) = 5.1. The best guess for lim<sub>x→2</sub> f(x) is', opts:['5', '4.99', '2', 'cannot tell without f(2)'], a:0, why:'Both sides close in on 5.'})}
 ${drillBox('approach')}
 ${traps(['0/0 is not an answer. It is a signal to simplify (Section 4).', 'The limit does not care about f(a): a hole, a different value or no value at a can all have a limit.', 'Use x values on <b>both</b> sides of a; a one-sided table can mislead.'])}</section>`;

/* =========================================================================================
   2 · LEFT & RIGHT LIMITS
   ========================================================================================= */
const SD_ITEMS = () => [
  I('Book Ex 17: x + 2 | 3x − 1 at x = 1', 'Book', {pw:[['x + 2', 'x < 1'], ['3x − 1', 'x ≥ 1']], a:1}, {L:3, R:2, lim:'DNE'}, `${pwHtml('f', [['x + 2', 'x < 1'], ['3x − 1', 'x ≥ 1']])}. Find the LHL, RHL and lim<sub>x→1</sub> f(x).`,
    ['LHL: use the piece for x < 1: lim (x + 2) = 1 + 2 = 3.', 'RHL: use the piece for x ≥ 1: lim (3x − 1) = 3 − 1 = 2.', '3 ≠ 2.', 'Answer: LHL = 3, RHL = 2, the limit <b>does not exist</b>']),
  I('Book Ex 18: 2x + 1 | x + 3 at x = 2', 'Book', {pw:[['2x + 1', 'x < 2'], ['x + 3', 'x ≥ 2']], a:2}, {L:5, R:5, lim:5}, `${pwHtml('f', [['2x + 1', 'x < 2'], ['x + 3', 'x ≥ 2']])}. Find lim<sub>x→2</sub> f(x).`,
    ['LHL = 2(2) + 1 = 5.', 'RHL = 2 + 3 = 5.', 'LHL = RHL.', 'Answer: <b>5</b>']),
  I('|x| as x → 0', 'Book', {fx:'|x|', a:0}, {L:0, R:0, lim:0}, `Find ${limH('x', 0, '|x|')}.`, ['|x| = −x for x < 0: LHL = 0.', '|x| = x for x ≥ 0: RHL = 0.', 'Answer: <b>0</b>']),
  I('|x|/x as x → 0', 'Book', {fx:'|x|/x', a:0}, {L:-1, R:1, lim:'DNE'}, `Find ${limH('x', 0, '|x|/x')}, if it exists.`, ['x < 0: |x|/x = −x/x = −1, so LHL = −1.', 'x > 0: |x|/x = 1, so RHL = 1.', 'Answer: <b>does not exist</b> (−1 ≠ 1)']),
  I('[x] (greatest integer) as x → 2', 'Book', {fx:'[x]', a:2, win:{x0:-0.5, x1:4.5, y0:-1, y1:4.5}}, {L:1, R:2, lim:'DNE'}, `Find lim<sub>x→2⁻</sub> [x] and lim<sub>x→2⁺</sub> [x].`,
    ['Just below 2 (1.9, 1.99…), [x] = 1, so LHL = 1.', 'Just above 2 (2.01, 2.1…), [x] = 2, so RHL = 2.', 'Answer: LHL = 1, RHL = 2; lim<sub>x→2</sub> [x] <b>does not exist</b> (true at every integer)']),
  I('Book Ex 22: x² − 1 | 2x − 2 at x = 1', 'Book', {pw:[['x² − 1', 'x ≤ 1'], ['2x − 2', 'x > 1']], a:1}, {L:0, R:0, lim:0}, `${pwHtml('f', [['x² − 1', 'x ≤ 1'], ['2x − 2', 'x > 1']])}. Find lim<sub>x→1</sub> f(x).`, ['LHL = 1 − 1 = 0.', 'RHL = 2 − 2 = 0.', 'Answer: <b>0</b>']),
  I('Book Ex 23: x² + 1 | x + 1 at x = 0', 'Book', {pw:[['x² + 1', 'x < 0'], ['x + 1', 'x ≥ 0']], a:0}, {L:1, R:1, lim:1}, `${pwHtml('f', [['x² + 1', 'x < 0'], ['x + 1', 'x ≥ 0']])}. Find lim<sub>x→0</sub> f(x).`, ['LHL = 0 + 1 = 1.', 'RHL = 0 + 1 = 1.', 'Answer: <b>1</b>']),
  I('Book Ex 24: x² + 2x | 3x − 1 at x = 1', 'Book', {pw:[['x² + 2x', 'x < 1'], ['3x − 1', 'x ≥ 1']], a:1}, {L:3, R:2, lim:'DNE'}, `${pwHtml('f', [['x² + 2x', 'x < 1'], ['3x − 1', 'x ≥ 1']])}. Does lim<sub>x→1</sub> f(x) exist?`, ['LHL = 1 + 2 = 3.', 'RHL = 3 − 1 = 2.', 'Answer: <b>does not exist</b> (3 ≠ 2)']),
  I('Book Ex 26: x² − 1 | −x² − 1 at x = 1', 'Book', {pw:[['x² − 1', 'x ≤ 1'], ['−x² − 1', 'x > 1']], a:1}, {L:0, R:-2, lim:'DNE'}, `${pwHtml('f', [['x² − 1', 'x ≤ 1'], ['−x² − 1', 'x > 1']])}. Does lim<sub>x→1</sub> f(x) exist?`,
    ['LHL = 1 − 1 = 0.', 'RHL = −1 − 1 = −2.', '0 ≠ −2. (The book’s last line says "limit exists", but its own numbers differ.)', 'Answer: <b>does not exist</b>']),
  I('(x − |x|)/x as x → 0', 'Exam', {pw:[['(x − |x|)/x', 'x ≠ 0'], ['−2', 'x = 0']], a:0}, {L:2, R:0, lim:'DNE'}, `${pwHtml('f', [['(x − |x|)/x', 'x ≠ 0'], ['−2', 'x = 0']])}. Find lim<sub>x→0</sub> f(x).`, ['x < 0: |x| = −x, so f = 2x/x = 2: LHL = 2.', 'x > 0: f = 0: RHL = 0.', 'Answer: <b>does not exist</b>']),
  I('Courier slab: ₹40 up to 1 kg, ₹70 above', 'Commerce', {v:'w', pw:[['40', '0 < w ≤ 1'], ['70', '1 < w ≤ 2']], a:1, win:{x0:0, x1:2, y0:0, y1:90}}, {L:40, R:70, lim:'DNE'},
    `A courier charges C(w) = ₹40 for 0 < w ≤ 1 kg and ₹70 for 1 < w ≤ 2 kg. Find the left and right limits of C at w = 1 kg.`,
    ['LHL: parcels just under 1 kg cost ₹40.', 'RHL: parcels just over 1 kg cost ₹70.', 'Answer: LHL = ₹40, RHL = ₹70; the limit <b>does not exist</b> (a ₹30 jump)'],
    'A 1.01 kg parcel costs ₹30 more than a 1 kg parcel. Jumps like this change behaviour: sellers trim packaging to stay under the slab. Spotting where a price function jumps is spotting where customers will bunch.'),
  I('Electricity: whole bill at the higher rate', 'Commerce', {v:'u', pw:[['3u', '0 ≤ u ≤ 100'], ['5u', 'u > 100']], a:100, win:{x0:60, x1:140, y0:0, y1:750}}, {L:300, R:500, lim:'DNE'},
    `A tariff charges ₹3 a unit if you use up to 100 units, but ₹5 on <i>every</i> unit if you use more: B(u) = 3u (0 ≤ u ≤ 100), 5u (u > 100). Find the LHL and RHL at u = 100.`,
    ['LHL = 3 × 100 = 300.', 'RHL = 5 × 100 = 500.', 'Answer: LHL = ₹300, RHL = ₹500: the bill <b>jumps by ₹200</b> at 100 units; no limit'],
    'One extra unit (101) costs ₹205 more. That is unfair and invites cheating, so real tariffs charge the higher rate only on the units <i>above</i> the slab (next example).'),
  I('Electricity: higher rate only above the slab', 'Commerce', {v:'u', pw:[['3u', '0 ≤ u ≤ 100'], ['300 + 5(u − 100)', 'u > 100']], a:100, win:{x0:60, x1:140, y0:0, y1:750}}, {L:300, R:300, lim:300},
    `Now B(u) = 3u for 0 ≤ u ≤ 100 and 300 + 5(u − 100) for u > 100. Find lim<sub>u→100</sub> B(u).`,
    ['LHL = 3 × 100 = 300.', 'RHL = 300 + 5(0) = 300.', 'Answer: <b>₹300</b>: no jump'],
    'Slab-wise ("telescopic") billing makes the bill continuous: the 101st unit costs just ₹5 more. The <i>rate</i> jumps from ₹3 to ₹5, but the <i>bill</i> does not. Income tax slabs work the same way.'),
  I('Income tax: rebate without marginal relief', 'Commerce', {v:'I', pw:[['0', '0 ≤ I ≤ 12'], ['0.6 + 0.15(I − 12)', '12 < I ≤ 16']], a:12, win:{x0:10, x1:14, y0:-0.2, y1:1.2}}, {L:0, R:0.6, lim:'DNE'},
    `New regime (FY 2025-26, before cess), taxable income I in ₹ lakh. Up to ₹12 lakh the rebate makes tax 0; just above, the slab tax applies: T(I) = 0.6 + 0.15(I − 12). Find the LHL and RHL at I = 12.`,
    ['LHL = 0 (the rebate wipes out the tax).', 'RHL = 0.6 + 0.15(0) = 0.6 lakh = ₹60,000.', 'Answer: LHL = 0, RHL = ₹60,000; the limit <b>does not exist</b>'],
    'Earning ₹100 more than ₹12 lakh would cost about ₹60,015 in tax: you would be poorer for earning more. That jump is why the law adds marginal relief (next example).'),
  I('Income tax: with marginal relief', 'Commerce', {v:'I', pw:[['0', '0 ≤ I ≤ 12'], ['I − 12', '12 < I ≤ 12.7']], a:12, win:{x0:11, x1:12.7, y0:-0.2, y1:1}}, {L:0, R:0, lim:0},
    `Marginal relief: T(I) = 0 for 0 ≤ I ≤ 12 (the rebate), and just above ₹12 lakh the tax is limited to the income above ₹12 lakh: T(I) = I − 12 (₹ lakh) for 12 < I ≤ 12.7. Find lim<sub>I→12</sub> T(I).`,
    ['LHL = 0.', 'RHL = 12 − 12 = 0.', 'Answer: <b>0</b>: the jump is gone'],
    'With relief, ₹100 of extra income can never cost more than ₹100 of tax. The tax line rises steeply until it meets the normal slab tax (at about ₹12.71 lakh), but it never jumps.')];
RF.sides = () => `
<section class="panel">${secHead('sides', 'Walk in from the left and from the right separately. A limit exists only when the two walks end at the same height.')}
 ${bigIdea('LHL = lim<sub>x→a⁻</sub> f(x) uses x just <b>below</b> a; RHL = lim<sub>x→a⁺</sub> f(x) uses x just <b>above</b> a. The limit exists ⇔ both are finite and <b>LHL = RHL</b>. For a piecewise function, the &lt; piece gives the LHL and the &gt; piece gives the RHL.')}
 ${player('sd', 'walk in from both sides')}
 ${sceneBox('sd')}
 ${xbox('sd', {items:SD_ITEMS, gen:() => drillNext('sides'), load:it => { playLoop('sd', 5, t => limScene('sd', it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action: slabs, steps and jumps</h3><div class="bizgrid">
 ${bizCard('Two ways to charge for slabs', 'Whole bill at the higher rate: the bill <b>jumps</b> at the slab (LHL ≠ RHL). Higher rate only above the slab: LHL = RHL, no jump. Income tax and most electricity tariffs use the second way.')}
 ${bizCard('Step prices', 'Parking (₹20 per started hour), courier weight slabs and mobile data packs are step functions like [x]: the left and right limits differ at every step.')}
 ${bizCard('Reading a price list', 'For any slab boundary, ask "what is the price just below and just above?" If they differ, customers near the boundary will change what they buy.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'f(x) = 2x + 3 for x < 1 and x² + 4 for x ≥ 1. lim<sub>x→1</sub> f(x) is', opts:['5', '4', '6', 'does not exist'], a:0, why:'LHL = 2 + 3 = 5, RHL = 1 + 4 = 5. They agree, so the limit is 5.'})}
 ${tryM({q:'lim<sub>x→3⁻</sub> [x] is', opts:['2', '3', '−3', '4'], a:0, why:'Just below 3 (2.9, 2.99…), [x] = 2.'})}
 ${drillBox('sides')}
 ${traps(['Take the LHL from the piece for x &lt; a, and the RHL from the piece for x &gt; a. The piece with the "=" sign gives f(a), not necessarily either limit.', 'For [x] approaching 2 from the left the value is 1, not 2.', '|x|/x is −1 on the left and +1 on the right: no limit at 0.'])}</section>`;


/* =========================================================================================
   3 · ALGEBRA OF LIMITS
   ========================================================================================= */
/* window that shows f, g and the combined function around a: their limits at a, padded */
function alWin(a, fs){
  const v = fs.flatMap(g => [g(a - 0.01), g(a + 0.01), g(a - 1), g(a + 1)]).filter(isFinite), lo = Math.min(...v), hi = Math.max(...v), pad = 0.15 * (hi - lo) + 1;
  let y0 = lo - pad, y1 = hi + pad; if (y0 > 0 && y0 < 0.4 * (y1 - y0)) y0 = -pad / 3; if (y1 < 0 && -y1 < 0.4 * (y1 - y0)) y1 = pad / 3;
  return {x0:a - 3, x1:a + 3, y0, y1};
}
function alScene(it, t){
  const d = it.d, a = d.a, v = d.v || 'x', F1 = fnOf({v, fx:d.f1}), F2 = fnOf({v, fx:d.f2}), H = fnOf(d), w = d.win || alWin(a, [F1, F2, H]);
  const P = planeT({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id:'al', W:520, H:340}), h = 2 * Math.pow(10, -3 * t);
  let ex = curve(P, F1, w, 'var(--a2)') + curve(P, F2, w, 'var(--a1)') + curve(P, H, w, 'var(--a3)');
  for (const [g, c] of [[F1, 'var(--a2)'], [F2, 'var(--a1)'], [H, 'var(--a3)']]) for (const s of [-1, 1]){ const y = g(a + s * h); if (isFinite(y)) ex += dotS(P, a + s * h, clampY(w, y), c, false, w); }
  ex += `<line x1="${P.X(a)}" x2="${P.X(a)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:var(--muted);stroke-dasharray:2 5"/>`;
  $('#alG').innerHTML = P.svg('f, g and the combined function').replace('</svg>', ex + '</svg>');
  const A = numLim(F1, a, 1), B = numLim(F2, a, 1), C = numLim(H, a, 1);
  $('#alT').innerHTML = `<tr><th>near ${v} = ${a}</th><th>${v} = ${fmt(a - h, 4)}</th><th>${v} = ${fmt(a + h, 4)}</th></tr>` + [[`f(${v}) = ${d.f1}`, F1], [`g(${v}) = ${d.f2}`, F2], [d.opName, H]].map(([n, g]) => `<tr><td style="text-align:left">${n}</td><td>${f4(g(a - h))}</td><td>${f4(g(a + h))}</td></tr>`).join('');
  $('#alR').innerHTML = `<div class="stats-row">${stat('lim f', f4(A), 'a2')}${stat('lim g', f4(B), 'a1')}${stat(d.opName, f4(C), 'a3')}</div><p class="note" style="margin:6px 0 0">${t < 0.98 ? 'Watch all three curves near the dotted line…' : d.rule}</p>`;
}
const AL_ITEMS = () => [
  I('Sum: x² + 3x as x → 2', 'Book', {fx:'x² + 3x', f1:'x²', f2:'3x', a:2, opName:'f + g', rule:'lim (f + g) = lim f + lim g = 4 + 6 = 10'}, {lim:10}, `Find ${limH('x', 2, '(x² + 3x)')} using the algebra of limits.`,
    ['lim x² = 4 and lim 3x = 6 (both finite).', 'Limit of a sum = sum of the limits: 4 + 6.', 'Answer: <b>10</b>']),
  I('Product: (x + 1)(x² − 2) as x → 3', 'Book', {fx:'(x + 1)(x² − 2)', f1:'x + 1', f2:'x² − 2', a:3, opName:'f × g', rule:'lim (f·g) = lim f · lim g = 4 × 7 = 28', win:{x0:1, x1:4, y0:-2, y1:60}}, {lim:28}, `Find ${limH('x', 3, '(x + 1)(x² − 2)')}.`,
    ['lim (x + 1) = 4; lim (x² − 2) = 7.', 'Limit of a product = product of the limits: 4 × 7.', 'Answer: <b>28</b>']),
  I('Quotient: (x² + 1)/(x + 2) as x → 1', 'Book', {fx:'(x² + 1)/(x + 2)', f1:'x² + 1', f2:'x + 2', a:1, opName:'f ÷ g', rule:'lim (f/g) = lim f ÷ lim g = 2 ÷ 3, allowed because lim g = 3 ≠ 0'}, {lim:2 / 3}, `Find ${limH('x', 1, '(x² + 1)/(x + 2)')}.`,
    ['lim (x² + 1) = 2; lim (x + 2) = 3 ≠ 0.', 'So the quotient rule applies: 2 ÷ 3.', 'Answer: <b>2/3</b>']),
  I('Constant multiple: 5(x³ − x) as x → 2', 'Book', {fx:'5(x³ − x)', f1:'x³ − x', f2:'5', a:2, opName:'5 × f', rule:'lim k·f = k · lim f = 5 × 6 = 30', win:{x0:0, x1:3, y0:-5, y1:40}}, {lim:30}, `Find ${limH('x', 2, '5(x³ − x)')}.`,
    ['lim (x³ − x) = 8 − 2 = 6.', 'lim k·f = k · lim f: 5 × 6.', 'Answer: <b>30</b>']),
  I('When the quotient rule fails: (x² − 4)/(x − 2)', 'Book', {fx:'(x² − 4)/(x − 2)', f1:'x² − 4', f2:'x − 2', a:2, opName:'f ÷ g', rule:'lim g = 0, so "limit of f ÷ limit of g" is 0/0 and the rule cannot be used: simplify first (Section 4). The limit is 4.'}, {lim:4},
    `Can you find ${limH('x', 2, '(x² − 4)/(x − 2)')} by dividing the limits?`,
    ['lim (x² − 4) = 0 and lim (x − 2) = 0.', 'The quotient rule needs lim g ≠ 0, so it does not apply. Simplify: (x − 2)(x + 2)/(x − 2) = x + 2.', 'Answer: <b>4</b> (by simplifying, not by dividing limits)']),
  I('Profit = revenue − cost as q → 20', 'Commerce', {v:'q', fx:'50q − (0.5q² + 10q + 200)', f1:'50q', f2:'0.5q² + 10q + 200', a:20, opName:'π = R − C', rule:'lim π = lim R − lim C = 1,000 − 600 = 400', win:{x0:0, x1:40, y0:-300, y1:2200}}, {lim:400},
    `R(q) = 50q and C(q) = 0.5q² + 10q + 200 (₹). Find ${limH('q', 20, 'π(q)')} where π(q) = 50q − (0.5q² + 10q + 200).`,
    ['lim R = 50 × 20 = 1,000.', 'lim C = 0.5(400) + 200 + 200 = 600.', 'Limit of a difference = difference of the limits.', 'Answer: <b>₹400</b>'],
    'Accounts work line by line: revenue, then cost, then profit. The algebra of limits says you may do the same with limits: profit near 20 units is revenue near 20 units minus cost near 20 units.'),
  I('Average revenue R/q as q → 10', 'Commerce', {v:'q', fx:'(120q − q²)/q', f1:'120q − q²', f2:'q', a:10, opName:'AR = R ÷ q', rule:'lim AR = lim R ÷ lim q = 1,100 ÷ 10 = 110 (lim q = 10 ≠ 0)', win:{x0:0, x1:20, y0:-50, y1:2200}}, {lim:110},
    `Revenue R(q) = 120q − q². Find the limit of the average revenue AR = (120q − q²)/q as q → 10.`,
    ['lim R = 1,200 − 100 = 1,100.', 'lim q = 10 ≠ 0, so divide: 1,100 ÷ 10.', 'Answer: <b>₹110 per unit</b> (the price at which 10 units sell)'],
    'Average revenue is the price per unit. The quotient rule is safe here because output (10) is not zero; at q → 0 it would need care.'),
  I('Two plants: total cost C₁ + C₂ as q → 4', 'Commerce', {v:'q', fx:'(3q² + 100) + (25q + 60)', hide:true, f1:'3q² + 100', f2:'25q + 60', a:4, opName:'C₁ + C₂', rule:'lim (C₁ + C₂) = 148 + 160 = 308'}, {lim:308},
    `Plant 1 costs C₁ = 3q² + 100 and plant 2 costs C₂ = 25q + 60 (₹ thousand) when each makes q thousand units. Find the limit of the total cost as q → 4.`,
    ['lim C₁ = 48 + 100 = 148.', 'lim C₂ = 100 + 60 = 160.', 'Answer: <b>308</b> (₹3,08,000)'],
    'Group accounts add up the members’ figures; limits of sums add up the same way.')];
RF.algebra = () => `
<section class="panel">${secHead('algebra', 'Limits respect + − × ÷: the limit of a sum is the sum of the limits, and so on, as long as every limit is finite and you never divide by a limit of 0.')}
 ${bigIdea('If lim f = A and lim g = B are finite: lim (f ± g) = A ± B · lim (f·g) = A·B · lim (k·f) = k·A · lim (f/g) = A/B <b>only if B ≠ 0</b>. When B = 0 the rule is silent: simplify first.')}
 ${player('al', 'f, g and the combination near a')}
 ${sceneBox('al')}
 ${xbox('al', {items:AL_ITEMS, gen:() => drillNext('algebra'), load:it => { playLoop('al', 4, t => alScene(it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Profit line by line', 'π = R − C, so lim π = lim R − lim C. The same "line by line" habit as a profit and loss statement.')}
 ${bizCard('Per-unit figures', 'Average cost C/q and average revenue R/q are quotients. Their limits are the quotient of the limits only while output is not heading to 0.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'lim<sub>x→a</sub> f(x) = 3 and lim<sub>x→a</sub> g(x) = −2. lim<sub>x→a</sub> [2f(x) − g(x)] is', opts:['8', '4', '6', '1'], a:0, why:'2 × 3 − (−2) = 8.'})}
 ${tryM({q:'lim f = 5 and lim g = 0. What can you say about lim f/g?', opts:['The quotient rule cannot be used; f/g may even blow up', 'It is 0', 'It is 5', 'It is 5/0 = 0'], a:0, why:'The quotient rule needs a non-zero bottom limit. Here f/g heads for ±∞ (no finite limit).'})}
 ${drillBox('algebra')}
 ${traps(['Never write "lim f ÷ lim g" when lim g = 0.', 'The rules need both limits to exist and be finite.', 'lim (k·f) = k·lim f: take constants outside.'])}</section>`;

/* =========================================================================================
   4 · 0/0: FACTORISE AND RATIONALISE
   ========================================================================================= */
function zoomWin(d){ const f = fnOf(d); return t => { const a = d.a, L0 = numLim(f, a, -1), L = isFinite(L0) ? L0 : numLim(f, a, 1), hw = 2.5 * Math.pow(10, -1.6 * t), s0 = (f(a + hw) - f(a - hw)) / (2 * hw), s1 = (f(a + hw) - L) / hw, s = isFinite(s0) ? s0 : isFinite(s1) ? s1 : 0, hh = Math.max(Math.abs(s) * hw * 1.6, hw * 0.8, 1e-6); return {x0:a - hw, x1:a + hw, y0:L - hh, y1:L + hh}; }; }
const ZR_ITEMS = () => [
  I('Book Ex 18(i): (x² + 2x − 3)/(x − 1)', 'Book', {fx:'(x² + 2x − 3)/(x − 1)', a:1}, {lim:4, val:'undef'}, `Find ${limH('x', 1, '(x² + 2x − 3)/(x − 1)')}.`,
    ['At x = 1: (1 + 2 − 3)/(1 − 1) = 0/0, so simplify.', 'x² + 2x − 3 = (x − 1)(x + 3).', 'Cancel (x − 1): lim (x + 3) = 4.', 'Answer: <b>4</b>']),
  I('Book Ex 18(ii): (2x − 3)(√x − 1)/(2x² + x − 3)', 'Book', {fx:'(2x − 3)(√x − 1)/(2x² + x − 3)', a:1}, {lim:-0.1, val:'undef'}, `Find ${limH('x', 1, '(2x − 3)(√x − 1)/(2x² + x − 3)')}.`,
    ['0/0 at x = 1.', '2x² + x − 3 = (2x + 3)(x − 1) and x − 1 = (√x − 1)(√x + 1).', 'Cancel (√x − 1): (2x − 3)/[(2x + 3)(√x + 1)] → (−1)/(5 × 2).', 'Answer: <b>−1/10</b>']),
  I('Rationalise: (√(3 + x) − √(5 − x))/(x² − 1)', 'Book', {fx:'(√(3 + x) − √(5 − x))/(x² − 1)', a:1}, {lim:0.25, val:'undef'}, `Find ${limH('x', 1, '(√(3 + x) − √(5 − x))/(x² − 1)')}.`,
    ['0/0 at x = 1, with square roots: multiply top and bottom by the conjugate √(3 + x) + √(5 − x).', 'Top becomes (3 + x) − (5 − x) = 2(x − 1).', '2(x − 1)/[(x − 1)(x + 1)(√(3 + x) + √(5 − x))] → 2/[2 × (2 + 2)].', 'Answer: <b>1/4</b>']),
  I('Rationalise: (√(x + 4) − 2)/x', 'Exam', {fx:'(√(x + 4) − 2)/x', a:0}, {lim:0.25, val:'undef'}, `Find ${limH('x', 0, '(√(x + 4) − 2)/x')}.`,
    ['0/0 at x = 0. Multiply by √(x + 4) + 2.', 'Top: (x + 4) − 4 = x.', 'x/[x(√(x + 4) + 2)] = 1/(√(x + 4) + 2) → 1/(2 + 2).', 'Answer: <b>1/4</b>']),
  I('(x³ − 8)/(x² − 4)', 'Exam', {fx:'(x³ − 8)/(x² − 4)', a:2}, {lim:3, val:'undef'}, `Find ${limH('x', 2, '(x³ − 8)/(x² − 4)')}.`,
    ['0/0 at x = 2.', 'x³ − 8 = (x − 2)(x² + 2x + 4); x² − 4 = (x − 2)(x + 2).', 'Cancel: (x² + 2x + 4)/(x + 2) → 12/4.', 'Answer: <b>3</b>']),
  I('(x² − 5x + 6)/(x² − 9)', 'Exam', {fx:'(x² − 5x + 6)/(x² − 9)', a:3}, {lim:1 / 6, val:'undef'}, `Find ${limH('x', 3, '(x² − 5x + 6)/(x² − 9)')}.`,
    ['0/0 at x = 3.', '(x − 2)(x − 3)/[(x − 3)(x + 3)].', 'Cancel: (x − 2)/(x + 3) → 1/6.', 'Answer: <b>1/6</b>']),
  I('(x − 4)/(√x − 2)', 'Exam', {fx:'(x − 4)/(√x − 2)', a:4}, {lim:4, val:'undef'}, `Find ${limH('x', 4, '(x − 4)/(√x − 2)')}.`,
    ['0/0 at x = 4.', 'x − 4 = (√x − 2)(√x + 2).', 'Cancel: √x + 2 → 2 + 2.', 'Answer: <b>4</b>']),
  I('CYP: 2/(1 − x²) + 1/(x − 1)', 'Book', {fx:'2/(1 − x²) + 1/(x − 1)', a:1}, {lim:0.5, val:'undef'}, `Find ${limH('x', 1, '[2/(1 − x²) + 1/(x − 1)]')}.`,
    ['Both terms blow up at x = 1; combine them first.', '1/(x − 1) = −(1 + x)/(1 − x²), so the sum is (2 − 1 − x)/(1 − x²) = (1 − x)/[(1 − x)(1 + x)].', 'Cancel: 1/(1 + x) → 1/2.', 'Answer: <b>1/2</b>']),
  I('Marginal cost with economies of scale: 200(√q − 5)/(q − 25)', 'Commerce', {v:'q', fx:'200(√q − 5)/(q − 25)', a:25}, {lim:20, val:'undef'},
    `A firm’s cost is C(q) = 200√q (₹), so C(25) = 1,000. Find ${limH('q', 25, '200(√q − 5)/(q − 25)')}, the cost per extra unit near 25 units.`,
    ['0/0 at q = 25.', 'q − 25 = (√q − 5)(√q + 5).', 'Cancel: 200/(√q + 5) → 200/10.', 'Answer: <b>₹20 per unit</b>'],
    'Average cost at 25 units is 1,000 ÷ 25 = ₹40, but the 26th unit costs only about ₹20: cost grows like √q, so each extra unit is cheaper (economies of scale). Rationalising found the marginal cost.'),
  I('Marginal revenue: (60q − q² − 500)/(q − 10)', 'Commerce', {v:'q', fx:'(60q − q² − 500)/(q − 10)', a:10}, {lim:40, val:'undef'},
    `Revenue R(q) = 60q − q² (₹ thousand), R(10) = 500. Find ${limH('q', 10, '(60q − q² − 500)/(q − 10)')}.`,
    ['0/0 at q = 10.', '60q − q² − 500 = −(q² − 60q + 500) = −(q − 10)(q − 50).', 'Cancel: −(q − 50) → 40.', 'Answer: <b>40</b> (₹40,000 per extra thousand units)'],
    'Marginal revenue 40 is less than the price at 10 units (R/q = 50): to sell more, the price must fall on <i>all</i> units. Factorising turned that economics into one line.')];
RF.zero = () => `
<section class="panel">${secHead('zero', '0/0 means "this needs work", not "undefined". A common factor (x − a) is hiding in the top and the bottom; find it and cancel it.')}
 ${bigIdea('Order of attack: <b>S</b>ubstitute → 0/0? → <b>F</b>actorise (polynomials) or <b>R</b>ationalise (square roots: multiply by the conjugate) → cancel (x − a) → substitute again. Cancelling is allowed because x ≠ a while x approaches a.')}
 ${player('zr', 'zoom in on the hole')}
 ${sceneBox('zr')}
 ${xbox('zr', {items:ZR_ITEMS, gen:() => drillNext('zero'), load:it => { const W = zoomWin(it.d); playLoop('zr', 5, t => limScene('zr', it, t, {win:W(t), noMovers:true}), 0); }})}
 <p class="note">Zoom in as far as you like: the graph looks like a line with one missing point. The height of that missing point is the limit.</p>
</section>
<section class="panel"><h3>Commerce in action: marginal figures come from 0/0</h3><div class="bizgrid">
 ${bizCard('Cost per extra unit', '[C(q) − C(a)]/(q − a) is always 0/0 at q = a, because C(a) − C(a) = 0. Factorising (or rationalising) it gives the marginal cost.')}
 ${bizCard('Economies of scale', 'C(q) = 200√q: average cost ₹40 at 25 units, marginal cost only ₹20. Rationalising shows why big firms can undercut small ones.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'lim<sub>x→5</sub> (x² − 25)/(x − 5) =', opts:['10', '0', '5', 'does not exist'], a:0, why:'(x − 5)(x + 5)/(x − 5) = x + 5 → 10.'})}
 ${tryM({q:'To find lim<sub>x→0</sub> (√(1 + x) − 1)/x, multiply top and bottom by', opts:['√(1 + x) + 1', '√(1 + x) − 1', 'x', '√x'], a:0, why:'The conjugate turns (√A − 1)(√A + 1) into A − 1 = x, which cancels. The limit is 1/2.'})}
 ${drillBox('zero')}
 ${traps(['0/0 is never the final answer.', 'Cancel (x − a) only <i>before</i> substituting x = a.', 'Rationalise with the conjugate: (√A − B)(√A + B) = A − B².'])}</section>`;

/* =========================================================================================
   5 · STANDARD FORMULA (xⁿ − aⁿ)/(x − a)
   ========================================================================================= */
/* window for a smooth curve: x = a ± hw, y = the middle 90% of its values there (padded); hw shrinks for steep powers like x¹⁵ */
function secWin(a, g){
  const sl = Math.abs((g(a + 1e-5) - g(a - 1e-5)) / 2e-5) || 1;
  for (const hw of [3, 1.5, 0.75, 0.4, 0.2]){
    const ys = []; for (let i = 0; i <= 120; i++){ const y = g(a - hw + 2 * hw * i / 120); if (isFinite(y)) ys.push(y); }
    ys.sort((p, q) => p - q); let y0 = ys[Math.floor(ys.length * 0.05)], y1 = ys[Math.floor(ys.length * 0.95)], ya = g(a);
    if (hw > 0.2 && y1 - y0 > 8 * sl * hw + 8) continue;
    y0 = Math.min(y0, ya); y1 = Math.max(y1, ya); const pad = 0.12 * (y1 - y0 || 1); y0 -= pad; y1 += pad;
    if (y0 > 0 && y0 < 0.3 * (y1 - y0)) y0 = 0; if (y1 < 0 && -y1 < 0.3 * (y1 - y0)) y1 = 0;
    return {x0:a - hw, x1:a + hw, y0, y1};
  }
}
function secScene(pre, it, t){
  const d = it.d, g = fnOf({v:d.v || 'x', fx:d.g}), a = d.a, w = d.win || secWin(a, g);
  const P = planeT({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id:pre, W:520, H:340}), h = 2 * Math.pow(10, -3.4 * t), b = a + h;
  const A = g(a), B = g(b), m = (B - A) / h, D = (g(a + 1e-5) - g(a - 1e-5)) / 2e-5;
  let ex = curve(P, g, w, 'var(--a1)');
  if (isFinite(m) && isFinite(A)) ex += `<line x1="${P.X(w.x0)}" y1="${P.Y(A + m * (w.x0 - a))}" x2="${P.X(w.x1)}" y2="${P.Y(A + m * (w.x1 - a))}" style="stroke:var(--a2);stroke-width:2"/>`;
  if (t > 0.97 && isFinite(D) && isFinite(A)) ex += `<line x1="${P.X(w.x0)}" y1="${P.Y(A + D * (w.x0 - a))}" x2="${P.X(w.x1)}" y2="${P.Y(A + D * (w.x1 - a))}" style="stroke:var(--a3);stroke-width:2;stroke-dasharray:6 4"/>`;
  ex += dotS(P, a, clampY(w, A), 'var(--a3)', false, w) + dotS(P, b, clampY(w, B), 'var(--a2)', false, w);
  $('#' + pre + 'G').innerHTML = P.svg('secant through two points of the curve').replace('</svg>', ex + '</svg>');
  const hs = [1, 0.1, 0.01, 0.001];
  $('#' + pre + 'T').innerHTML = `<tr><th>step h</th><th>slope of the chord [g(a + h) − g(a)]/h</th></tr>` + hs.map(hh => `<tr class="${hh >= h * 0.999 ? 'hot' : ''}"><td>${hh}</td><td>${hh >= h * 0.999 ? f4((g(a + hh) - A) / hh) : '…'}</td></tr>`).join('');
  $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat('h', fmt(h, 4))}${stat('chord slope', f4(m), 'a2')}${stat('tangent slope', t > 0.97 ? f4(D) : '…', 'a3')}</div><p class="note" style="margin:6px 0 0">${d.say || ''}</p>`;
}
const PW_ITEMS = () => [
  I('Book Ex 15(i): (x⁴ − 16)/(x − 2)', 'Book', {fx:'(x⁴ − 16)/(x − 2)', g:'x⁴', a:2, win:{x0:0, x1:3, y0:-5, y1:60}, say:'Chord slopes of y = x⁴ through x = 2 head for 4·2³ = 32.'}, {lim:32}, `Find ${limH('x', 2, '(x⁴ − 16)/(x − 2)')}.`,
    ['16 = 2⁴, so this is (x⁴ − 2⁴)/(x − 2): the standard form with n = 4, a = 2.', 'lim = n·aⁿ⁻¹ = 4 × 2³.', 'Answer: <b>32</b>']),
  I('Book Ex 15(ii): (x¹² − 1)/(x⁹ − 1)', 'Book', {fx:'(x¹² − 1)/(x⁹ − 1)', g:'x¹²', a:1, win:{x0:0.6, x1:1.25, y0:-1, y1:12}, say:'Divide top and bottom by (x − 1): two standard limits, 12 and 9.'}, {lim:4 / 3}, `Find ${limH('x', 1, '(x¹² − 1)/(x⁹ − 1)')}.`,
    ['Divide top and bottom by (x − 1).', 'Top → 12 × 1¹¹ = 12; bottom → 9 × 1⁸ = 9.', 'Answer: <b>12/9 = 4/3</b>']),
  I('Book Ex 15(iii): (x³ + 8)/(x⁵ + 32) as x → −2', 'Book', {fx:'(x³ + 8)/(x⁵ + 32)', g:'x³', a:-2, win:{x0:-3, x1:-1, y0:-30, y1:5}, say:'Write x³ + 8 = x³ − (−2)³ and x⁵ + 32 = x⁵ − (−2)⁵.'}, {lim:3 / 20}, `Find ${limH('x', '−2', '(x³ + 8)/(x⁵ + 32)')}.`,
    ['x³ + 8 = x³ − (−2)³ and x⁵ + 32 = x⁵ − (−2)⁵. Divide both by x − (−2).', 'Top → 3(−2)² = 12; bottom → 5(−2)⁴ = 80.', 'The book prints the limit as x → −3, but its working and answer are for x → −2.', 'Answer: <b>12/80 = 3/20</b>']),
  I('Book Ex 15(iv): ((1 + x)⁵ − 1)/x', 'Book', {fx:'((1 + x)⁵ − 1)/x', g:'(1 + x)⁵', a:0, win:{x0:-1, x1:0.6, y0:-1, y1:8}, say:'Put 1 + x = h: (h⁵ − 1)/(h − 1) with h → 1.'}, {lim:5}, `Find ${limH('x', 0, '((1 + x)⁵ − 1)/x')}.`,
    ['Put 1 + x = h; as x → 0, h → 1.', 'The limit is (h⁵ − 1⁵)/(h − 1) → 5 × 1⁴.', 'Answer: <b>5</b>']),
  I('CYP: (x¹⁰ − 1024)/(x⁵ − 32)', 'Book', {fx:'(x¹⁰ − 1024)/(x⁵ − 32)', g:'x¹⁰', a:2, win:{x0:1, x1:2.4, y0:-50, y1:3000}, say:'1024 = 2¹⁰ and 32 = 2⁵.'}, {lim:64}, `Find ${limH('x', 2, '(x¹⁰ − 1024)/(x⁵ − 32)')}.`,
    ['1024 = 2¹⁰ and 32 = 2⁵; divide top and bottom by (x − 2).', 'Top → 10 × 2⁹ = 5,120; bottom → 5 × 2⁴ = 80.', 'Answer: <b>64</b>']),
  I('(x⁵ − 243)/(x − 3)', 'Exam', {fx:'(x⁵ − 243)/(x − 3)', g:'x⁵', a:3, win:{x0:1.5, x1:3.8, y0:-20, y1:700}, say:'243 = 3⁵.'}, {lim:405}, `Find ${limH('x', 3, '(x⁵ − 243)/(x − 3)')}.`, ['243 = 3⁵: n = 5, a = 3.', '5 × 3⁴ = 5 × 81.', 'Answer: <b>405</b>']),
  I('(√x − 3)/(x − 9): n = ½', 'Exam', {fx:'(√x − 3)/(x − 9)', g:'√x', a:9, win:{x0:0, x1:16, y0:-1, y1:5}, say:'The formula works for fractional n too: n = ½, a = 9.'}, {lim:1 / 6}, `Find ${limH('x', 9, '(√x − 3)/(x − 9)')}.`,
    ['√x = x<sup>1/2</sup> and 3 = 9<sup>1/2</sup>: standard form with n = ½, a = 9.', 'n·aⁿ⁻¹ = ½ × 9<sup>−1/2</sup> = ½ × 1/3.', 'Answer: <b>1/6</b>']),
  I('Find n: (xⁿ − 2ⁿ)/(x − 2) → 80 (n = 5 shown)', 'Book', {fx:'(x⁵ − 32)/(x − 2)', g:'x⁵', a:2, win:{x0:0.5, x1:2.6, y0:-10, y1:120}, say:'With n = 5 the chord slopes of x⁵ at 2 head for 80.'}, {lim:80},
    `lim<sub>x→2</sub> (xⁿ − 2ⁿ)/(x − 2) = 80 and n is a natural number. Find n. (The graph shows the answer, (x⁵ − 32)/(x − 2).)`,
    ['The limit is n·2ⁿ⁻¹, so n·2ⁿ⁻¹ = 80.', 'Try values: n = 4 gives 32; n = 5 gives 5 × 16 = 80 ✓.', 'Answer: <b>n = 5</b>']),
  I('Rate sensitivity of a 3-year deposit', 'Commerce', {v:'r', fx:'((1 + r)³ − 1.331)/(r − 0.1)', g:'(1 + r)³', a:0.1, win:{x0:0, x1:0.2, y0:0.95, y1:1.75}, say:'Growth factor (1 + r)³ at r = 10%: each extra unit of rate adds 3(1.1)² = 3.63 to the factor.'}, {lim:3.63},
    `₹1 deposited for 3 years at r p.a. (compounded yearly) grows to (1 + r)³; at 10% that is 1.331. Find ${limH('r', '0.1', '((1 + r)³ − 1.331)/(r − 0.1)')}.`,
    ['Put X = 1 + r; then r → 0.1 means X → 1.1, and 1.331 = 1.1³.', 'The limit is (X³ − 1.1³)/(X − 1.1) → 3 × 1.1² = 3 × 1.21.', 'Answer: <b>3.63</b>'],
    'On ₹1,00,000 for 3 years, raising the rate from 10% to 11% adds about 0.01 × 3.63 × 1,00,000 = ₹3,630 (exactly ₹3,663). Banks and borrowers use this "sensitivity" to see what a rate change is worth.'),
  I('Marginal cost of a cubic cost: (2q³ − 250)/(q − 5)', 'Commerce', {v:'q', fx:'(2q³ − 250)/(q − 5)', g:'2q³', a:5, win:{x0:2, x1:7, y0:-20, y1:600}, say:'2(q³ − 5³)/(q − 5) → 2 × 3 × 5² = 150.'}, {lim:150},
    `Storage cost C(q) = 2q³ (₹) for q pallets, C(5) = 250. Find ${limH('q', 5, '(2q³ − 250)/(q − 5)')}.`,
    ['Take 2 outside: 2(q³ − 5³)/(q − 5).', 'Standard limit: 2 × 3 × 5².', 'Answer: <b>₹150 per extra pallet</b>'],
    'Average storage cost at 5 pallets is 250 ÷ 5 = ₹50, but the next pallet costs about ₹150: space gets scarce, so each extra pallet costs more (diseconomies of scale).')];
RF.power = () => `
<section class="panel">${secHead('power', 'One formula settles a whole family of 0/0 limits: lim (xⁿ − aⁿ)/(x − a) = n·aⁿ⁻¹. The animation shows why: it is the slope of y = xⁿ at x = a.')}
 ${bigIdea('lim<sub>x→a</sub> (xⁿ − aⁿ)/(x − a) = <b>n·aⁿ⁻¹</b> (power comes down, then drops by one). Make the number into a power of a first: 16 = 2⁴, 243 = 3⁵, 32 = 2⁵. For two such brackets, divide top and bottom by (x − a).')}
 ${player('pw', 'the chord turns into the tangent')}
 ${sceneBox('pw')}
 ${xbox('pw', {items:PW_ITEMS, gen:() => drillNext('power'), load:it => { playLoop('pw', 5, t => secScene('pw', it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Rate sensitivity', '(1 + r)ⁿ grows by about n(1 + r)ⁿ⁻¹ for each unit of rate: the standard limit with X = 1 + r. A 1-point rate rise on a 3-year ₹1 lakh deposit at 10% is worth about ₹3,630.')}
 ${bizCard('Rising marginal cost', 'For C = 2q³ the extra cost per pallet near 5 pallets is 2·3·5² = ₹150: the formula gives the marginal cost of any power cost function.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'lim<sub>x→2</sub> (x³ − 8)/(x − 2) =', opts:['12', '24', '6', '8'], a:0, why:'n·aⁿ⁻¹ = 3 × 2² = 12. Writing 3 × 2³ = 24 forgets to drop the power by one.'})}
 ${tryM({q:'lim<sub>x→a</sub> (x⁵ − a⁵)/(x − a) = 405. Then a =', opts:['3 or −3', '3 only', '81', '9'], a:0, why:'5a⁴ = 405 ⇒ a⁴ = 81 ⇒ a = ±3.'})}
 ${drillBox('power')}
 ${traps(['n·aⁿ⁻¹, not n·aⁿ: the power drops by one.', 'Rewrite the constant as a power of a first (8 = 2³, 1 = 1ⁿ).', 'x³ + 8 is x³ − (−2)³: a is −2 here.'])}</section>`;

/* =========================================================================================
   6 · e, EXPONENTIAL AND LOG LIMITS
   ========================================================================================= */
const EX_ITEMS = () => [
  I('Book Ex 27: (e⁵ˣ − 1)/x', 'Book', {fx:'(e⁵ˣ − 1)/x', a:0}, {lim:5}, `Find ${limH('x', 0, '(e⁵ˣ − 1)/x')}.`, ['Multiply and divide by 5: [(e⁵ˣ − 1)/(5x)] × 5.', 'lim (eᵘ − 1)/u = 1 with u = 5x → 0.', 'Answer: <b>5</b>']),
  I('Book Ex 28(i): (3ˣ − 1)/(2ˣ − 1)', 'Book', {fx:'(3ˣ − 1)/(2ˣ − 1)', a:0}, {lim:Math.log(3) / Math.log(2)}, `Find ${limH('x', 0, '(3ˣ − 1)/(2ˣ − 1)')}.`,
    ['Divide top and bottom by x.', 'lim (aˣ − 1)/x = log a: top → log 3, bottom → log 2.', 'Answer: <b>log 3 / log 2 ≈ 1.585</b> (in the book, c and d stand for 3 and 2)']),
  I('Book Ex 28(ii): (e³ˣ − e²ˣ)/x', 'Book', {fx:'(e³ˣ − e²ˣ)/x', a:0}, {lim:1}, `Find ${limH('x', 0, '(e³ˣ − e²ˣ)/x')}.`, ['Split: (e³ˣ − 1)/x − (e²ˣ − 1)/x.', '→ 3 − 2.', 'Answer: <b>1</b>']),
  I('Book Ex 28(iii): (2ˣ − 1)/(√(1 + x) − 1)', 'Book', {fx:'(2ˣ − 1)/(√(1 + x) − 1)', a:0}, {lim:2 * Math.log(2)}, `Find ${limH('x', 0, '(2ˣ − 1)/(√(1 + x) − 1)')}.`,
    ['Rationalise the bottom: × (√(1 + x) + 1)/(√(1 + x) + 1); the bottom becomes x.', '[(2ˣ − 1)/x] × (√(1 + x) + 1) → log 2 × 2.', 'Answer: <b>2 log 2 ≈ 1.386</b>']),
  I('CYP: (log(3 + x) − log(3 − x))/x', 'Book', {fx:'(log(3 + x) − log(3 − x))/x', a:0}, {lim:2 / 3}, `Find ${limH('x', 0, '(log(3 + x) − log(3 − x))/x')}.`,
    ['log(3 + x) = log 3 + log(1 + x/3) and log(3 − x) = log 3 + log(1 − x/3).', 'The top is log(1 + x/3) − log(1 − x/3); use lim log(1 + t)/t = 1.', '1/3 + 1/3.', 'Answer: <b>2/3</b>']),
  I('Practice: (eˣ − e⁻ˣ)/x', 'Book', {fx:'(eˣ − e⁻ˣ)/x', a:0}, {lim:2}, `Find ${limH('x', 0, '(eˣ − e⁻ˣ)/x')}.`, ['(eˣ − 1)/x + (e⁻ˣ − 1)/(−x).', '→ 1 + 1.', 'Answer: <b>2</b>']),
  I('CYP: (3ˣ − 243)/(x − 5)', 'Book', {fx:'(3ˣ − 243)/(x − 5)', a:5, win:{x0:3.5, x1:6, y0:-50, y1:700}}, {lim:243 * Math.log(3)}, `Find ${limH('x', 5, '(3ˣ − 3⁵)/(x − 5)')}, i.e. (3ˣ − 243)/(x − 5).`,
    ['Put x = 5 + h: 3ˣ − 3⁵ = 3⁵(3ʰ − 1).', '3⁵ × (3ʰ − 1)/h → 3⁵ log 3.', 'Answer: <b>243 log 3 ≈ 266.96</b>']),
  I('log(1 + 4x)/x', 'Exam', {fx:'log(1 + 4x)/x', a:0}, {lim:4}, `Find ${limH('x', 0, 'log(1 + 4x)/x')}.`, ['Multiply and divide by 4: [log(1 + 4x)/(4x)] × 4.', 'lim log(1 + u)/u = 1.', 'Answer: <b>4</b>']),
  I('(1 + x)^(1/x) → e', 'Book', {fx:'(1 + x)^(1/x)', a:0, win:{x0:-0.9, x1:3, y0:0, y1:5}}, {lim:Math.E}, `Find ${limH('x', 0, '(1 + x)^(1/x)')}.`,
    ['This is one of the book’s standard limits.', 'x = 0.1: 2.5937; x = 0.01: 2.7048; x = 0.001: 2.7169.', 'Answer: <b>e ≈ 2.71828</b>']),
  I('Continuous compounding at 8%: (1 + 0.08x)^(1/x)', 'Commerce', {fx:'(1 + 0.08x)^(1/x)', a:0, win:{x0:-0.5, x1:1.2, y0:1.06, y1:1.1}}, {lim:Math.exp(0.08)},
    `₹1 at 8% p.a. compounded n times a year grows in a year to (1 + 0.08/n)ⁿ. Put x = 1/n. Find ${limH('x', 0, '(1 + 0.08x)^(1/x)')} (compounding every instant).`,
    ['Write it as [(1 + 0.08x)<sup>1/(0.08x)</sup>]<sup>0.08</sup>.', 'The inside → e (standard limit with u = 0.08x).', 'Answer: <b>e<sup>0.08</sup> ≈ 1.08329</b>'],
    '₹10,000 compounded continuously at 8% becomes ₹10,832.87 in a year, an effective rate of 8.33%. Monthly compounding gives ₹10,830.00, daily ₹10,832.78: more frequent compounding helps less and less, and e<sup>0.08</sup> is the ceiling.'),
  I('Continuous growth rate: (e^(0.06x) − 1)/x', 'Commerce', {fx:'(e^(0.06x) − 1)/x', a:0, win:{x0:-3, x1:3, y0:0.05, y1:0.07}}, {lim:0.06},
    `Sales grow continuously: S(t) = S₀e<sup>0.06t</sup>. The growth over a short time x, per unit of time and per rupee of sales, is (e^(0.06x) − 1)/x. Find its limit as x → 0.`,
    ['Multiply and divide by 0.06: [(e^(0.06x) − 1)/(0.06x)] × 0.06.', 'lim (eᵘ − 1)/u = 1.', 'Answer: <b>0.06</b>, a 6% instantaneous growth rate'],
    'The 6% in e<sup>0.06t</sup> is the growth rate at every instant. Over a full year the sales grow by e<sup>0.06</sup> − 1 = 6.18%, the effective rate.')];
const CP_N = [1, 2, 4, 12, 52, 365, 8760];
function cpDraw(t){
  const r = +$('#cpR').value / 100, P0 = 10000, n = Math.max(1, Math.round(Math.pow(10, 4 * t))), A = P0 * Math.pow(1 + r / n, n), E = P0 * Math.exp(r);
  $('#cpRv').textContent = Math.round(r * 100) + '%';
  const W = 520, H = 120, x = v => 20 + (v - P0) / (E - P0) * (W - 60);
  $('#cpBar').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="amount after one year"><rect x="20" y="30" width="${Math.max(2, x(A) - 20)}" height="34" rx="4" style="fill:var(--a1)"/><line x1="${x(E)}" x2="${x(E)}" y1="14" y2="84" style="stroke:var(--a3);stroke-width:3"/>
    <text x="${x(E)}" y="102" text-anchor="end" style="fill:var(--ink);font-size:13px">continuous: ${rs(E, 2)}</text><text x="24" y="52" style="fill:#fff;font-size:13px;font-weight:600">n = ${fmt(n, 0)}: ${rs(A, 2)}</text></svg>`;
  $('#cpT').innerHTML = `<tr><th>compounded</th><th>n</th><th>₹10,000 becomes</th></tr>` + CP_N.map((k, i) => `<tr class="${n >= k ? 'hot' : ''}"><td>${['yearly', 'half-yearly', 'quarterly', 'monthly', 'weekly', 'daily', 'hourly'][i]}</td><td>${fmt(k, 0)}</td><td>${n >= k ? rs(P0 * Math.pow(1 + r / k, k), 2) : '…'}</td></tr>`).join('') + `<tr><td>every instant</td><td>∞</td><td><b>${rs(E, 2)}</b><br>= 10,000·e<sup>${fmt(r, 2)}</sup></td></tr>`;
}
RF.expo = () => `
<section class="panel">${secHead('expo', 'The number e ≈ 2.71828 is a limit: what ₹1 at 100% becomes when interest is added more and more often. The exponential and log limits all grow from it.')}
 ${bigIdea('Book list: lim<sub>x→0</sub> (1 + x)<sup>1/x</sup> = e · lim (eˣ − 1)/x = 1 · lim (aˣ − 1)/x = log a · lim log(1 + x)/x = 1 (log = natural log). Make the bracket match the denominator: (e<sup>kx</sup> − 1)/x = k · (e<sup>kx</sup> − 1)/(kx) → k.')}
 <h3>Watch it: compounding more and more often</h3>
 <div class="ctrl"><label>rate p.a. <input type="range" id="cpR" min="1" max="100" value="8"><span class="val" id="cpRv"></span></label></div>
 ${player('cp', 'n = number of compoundings a year')}
 <div class="scene"><div id="cpBar"></div><div style="overflow-x:auto;min-width:0"><table class="atab" id="cpT"></table></div></div>
 <p class="note">Set the rate to 100%: ₹1 becomes (1 + 1/n)ⁿ, which creeps up to e = 2.71828… but never passes it.</p>
 <h3>Examples: exponential and log limits</h3>
 ${player('ep', 'two dots walk in towards a')}
 ${sceneBox('ep')}
 ${xbox('ep', {items:EX_ITEMS, gen:() => drillNext('expo'), load:it => { playLoop('ep', 5, t => limScene('ep', it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Continuous compounding', '₹P at r p.a. compounded every instant: A = P·e<sup>rt</sup>. ₹10,000 at 8% → ₹10,832.87 in a year (effective rate e<sup>0.08</sup> − 1 = 8.33%).')}
 ${bizCard('Growth rates', 'If sales follow S₀e<sup>gt</sup>, then g is the instantaneous growth rate: lim (e<sup>gx</sup> − 1)/x = g. Economists quote GDP and inflation this way.')}
 ${bizCard('Logs measure growth', 'lim log(1 + x)/x = 1 means log(1 + x) ≈ x for small x: a 2% rise is about 0.02 in log terms. That is why charts of prices are often drawn on a log scale.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'lim<sub>x→0</sub> (e<sup>4x</sup> − 1)/x =', opts:['4', '1', 'e⁴', '1/4'], a:0, why:'Multiply and divide by 4: 4 × (e<sup>4x</sup> − 1)/(4x) → 4 × 1.'})}
 ${tryM({q:'₹1 at 100% p.a. compounded every instant for one year becomes', opts:['₹e ≈ ₹2.72', '₹2', '₹∞', '₹2.5'], a:0, why:'(1 + 1/n)ⁿ → e as n → ∞.'})}
 ${drillBox('expo')}
 ${traps(['The bracket must match: (e<sup>5x</sup> − 1)/x needs × 5, not ÷ 5.', 'log here is the natural log (log<sub>e</sub>), so lim (aˣ − 1)/x = log a = ln a.', '(1 + x)<sup>1/x</sup> → e is about x → 0; the same idea as (1 + 1/n)ⁿ with n → ∞.'])}</section>`;
AF.expo = () => { playLoop('cp', 6, cpDraw, 0.6); $('#cpR').oninput = () => cpDraw(PLAY.cp.t); };


/* =========================================================================================
   7 · THE LONG RUN (x → ∞)  — enrichment used in Economics and Class 12
   ========================================================================================= */
function lrScene(it, t){
  const d = it.d, f = fnOf(d), L = it.res.inf, v = d.v || 'x', u1 = 5, w = d.win, uNow = u1 * t;
  const tk = niceTicks(w.y0, w.y1, 6), P = planeT({x0:0, x1:u1, y0:w.y0, y1:w.y1, id:'lr', W:520, H:320, step:1, stepY:tk[1] - tk[0]});
  let path = '', on = false;
  for (let i = 0; i <= 300; i++){ const u = u1 * i / 300, y = f(Math.pow(10, u)); if (!isFinite(y) || y > w.y1 || y < w.y0){ on = false; continue; } path += `${on ? 'L' : 'M'}${P.X(u).toFixed(1)},${P.Y(y).toFixed(1)}`; on = true; }
  const xNow = Math.pow(10, uNow), yNow = f(xNow);
  let ex = `<line x1="${P.X(0)}" x2="${P.X(u1)}" y1="${P.Y(L)}" y2="${P.Y(L)}" style="stroke:var(--a3);stroke-width:2;stroke-dasharray:7 5"/><path d="${path}" fill="none" style="stroke:var(--a1);stroke-width:2.6"/>`;
  if (isFinite(yNow)) ex += dotS(P, uNow, clampY(w, yNow), 'var(--a2)', false, {x0:0, x1:u1, y0:w.y0, y1:w.y1});
  ex += `<text x="${P.X(u1) - 4}" y="${P.Y(L) - 6}" text-anchor="end" style="fill:var(--ink);font-size:12px">y = ${f4(L)}</text>`;
  $('#lrG').innerHTML = P.svg('the function as x grows').replace('</svg>', ex + '</svg>').replace(/text-anchor="middle">(\d)<\/text>/g, (m, k) => `text-anchor="middle">10<tspan dy="-5" font-size="9">${k}</tspan></text>`);
  $('#lrT').innerHTML = `<tr><th>${v}</th><th>value</th><th>gap to ${f4(L)}</th></tr>` + [10, 100, 1000, 1e4, 1e5].map(x => `<tr class="${xNow >= x * 0.999 ? 'hot' : ''}"><td>${fmt(x, 0)}</td><td>${xNow >= x * 0.999 ? f4(f(x)) : '…'}</td><td>${xNow >= x * 0.999 ? f4(Math.abs(f(x) - L)) : '…'}</td></tr>`).join('');
  $('#lrR').innerHTML = `<div class="stats-row">${stat(v, fmt(xNow, 0))}${stat('value', f4(yNow), 'a2')}${stat('long-run value', f4(L), 'a3')}</div><p class="note" style="margin:6px 0 0">The horizontal axis is a log scale: each step is 10 times bigger.</p>`;
}
const LR_ITEMS = () => [
  I('Average cost in the long run: (1200 + 20q)/q', 'Commerce', {v:'q', fx:'(1200 + 20q)/q', win:{y0:0, y1:200}}, {inf:20},
    `Fixed cost ₹1,200, variable cost ₹20 a unit, so average cost A(q) = (1200 + 20q)/q. Find lim<sub>q→∞</sub> A(q).`,
    ['A(q) = 1200/q + 20.', 'As q grows, 1200/q → 0.', 'Answer: <b>₹20</b>, reached only in the limit'],
    'The more you make, the closer average cost gets to the variable cost of ₹20, but it never gets there: some fixed cost is always spread over each unit. The range of A for q > 0 is (20, ∞): a price below ₹20 can never cover cost.'),
  I('Your Class 10 function: (x − 3)/(2x + 1)', 'Commerce', {fx:'(x − 3)/(2x + 1)', win:{y0:-0.5, y1:0.7}}, {inf:0.5},
    `A start-up’s profit per rupee of sales is modelled as m(x) = (x − 3)/(2x + 1), where x is sales in ₹ crore (x ≥ 0). Find lim<sub>x→∞</sub> m(x), and say what the domain and range mean for the business.`,
    ['Divide top and bottom by x: (1 − 3/x)/(2 + 1/x).', 'As x → ∞: (1 − 0)/(2 + 0) = 1/2.', 'Domain: algebra allows every x ≠ −1/2; the business allows only x ≥ 0. Range for x ≥ 0: m(0) = −3, and m rises towards 1/2: [−3, 1/2).', 'Answer: <b>1/2</b>; the margin approaches 50 paise per rupee but never reaches it'],
    'm(3) = 0: break-even at ₹3 crore of sales; below that every rupee of sales loses money. However big the firm grows, it cannot earn 50 paise per rupee: the range [−3, 1/2) is the set of margins this business can ever see. That is what "find the domain and range" means for a commerce student.'),
  I('Sales that saturate: 500t/(t + 4)', 'Commerce', {v:'t', fx:'500t/(t + 4)', win:{y0:0, y1:600}}, {inf:500},
    `A new product’s monthly sales (thousand units) after t months are S(t) = 500t/(t + 4). Find lim<sub>t→∞</sub> S(t).`,
    ['Divide by t: 500/(1 + 4/t).', 'As t → ∞, 4/t → 0.', 'Answer: <b>500 thousand units a month</b>: the market size'],
    'Early months grow fast (S(4) = 250, half the market), then growth slows. The limit is the market ceiling: planners use it to size factories and stock.'),
  I('Demand that never falls below 100: 100 + 400/p', 'Commerce', {v:'p', fx:'100 + 400/p', win:{y0:0, y1:600}}, {inf:100},
    `Demand for a medicine is q(p) = 100 + 400/p units at price ₹p. Find lim<sub>p→∞</sub> q(p).`,
    ['400/p → 0 as p → ∞.', 'Answer: <b>100 units</b>'],
    'However high the price, about 100 patients must still buy: demand is very <i>inelastic</i> at high prices. This is why essential medicines have price controls.'),
  I('(3x² + 2)/(x² + 1)', 'Exam', {fx:'(3x² + 2)/(x² + 1)', win:{y0:0, y1:4}}, {inf:3}, `Find lim<sub>x→∞</sub> (3x² + 2)/(x² + 1).`,
    ['Divide top and bottom by x²: (3 + 2/x²)/(1 + 1/x²).', '→ 3/1.', 'Answer: <b>3</b>']),
  I('(5x² − 3x)/(2x² + 7)', 'Exam', {fx:'(5x² − 3x)/(2x² + 7)', win:{y0:-0.5, y1:3}}, {inf:2.5}, `Find lim<sub>x→∞</sub> (5x² − 3x)/(2x² + 7).`,
    ['Same top and bottom degree: the limit is the ratio of the leading coefficients.', '5/2.', 'Answer: <b>5/2</b>']),
  I('(2x − 3)/(2x + 1): never reaches 1', 'Book', {fx:'(2x − 3)/(2x + 1)', win:{y0:-3.5, y1:1.5}}, {inf:1}, `Find lim<sub>x→∞</sub> (2x − 3)/(2x + 1).`,
    ['Divide by x: (2 − 3/x)/(2 + 1/x) → 2/2.', 'Answer: <b>1</b>. The value 1 is never taken (2x − 3 = 2x + 1 is impossible), so the range is ℝ − {1}.']),
  I('(1 + 1/n)ⁿ: e again', 'Book', {v:'n', fx:'(1 + 1/n)ⁿ', win:{y0:1.8, y1:3}}, {inf:Math.E}, `Find lim<sub>n→∞</sub> (1 + 1/n)ⁿ.`,
    ['n = 10: 2.5937; n = 100: 2.7048; n = 1,000: 2.7169; n = 10⁵: 2.71827.', 'Answer: <b>e ≈ 2.71828</b>'])];
RF.longrun = () => `
<section class="panel">${secHead('longrun', 'Extension (not in the Class 11 exam list, but used in Economics and Class 12): where does f(x) settle as x grows without bound?')}
 ${bigIdea('lim<sub>x→∞</sub> f(x) = L means f(x) settles at L for large x: the graph has a <b>horizontal asymptote</b> y = L. For a fraction of polynomials, divide top and bottom by the highest power of x; terms like 5/x and 3/x² vanish.')}
 ${player('lr', 'x grows: 1, 10, 100 … 100,000')}
 ${sceneBox('lr')}
 ${xbox('lr', {items:LR_ITEMS, load:it => { playLoop('lr', 6, t => lrScene(it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Average cost → variable cost', 'A(q) = F/q + v → v as q → ∞. Mass production pushes cost per unit down towards the variable cost, never below it.')}
 ${bizCard('Domain and range, with meaning', 'For m(x) = (x − 3)/(2x + 1): domain x ≥ 0 (sales cannot be negative), break-even at x = 3, range [−3, ½): the margin can approach 50% but never reach it.')}
 ${bizCard('Market ceilings', 'S(t) = 500t/(t + 4) → 500: total demand caps sales however long you advertise.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'lim<sub>x→∞</sub> (7x + 2)/(2x − 5) =', opts:['7/2', '−2/5', '∞', '7'], a:0, why:'Divide by x: (7 + 2/x)/(2 − 5/x) → 7/2.'})}
 ${tryM({q:'Fixed cost ₹5,000 and variable cost ₹50 a unit. As output grows without limit, average cost tends to', opts:['₹50', '₹0', '₹5,050', '₹5,000'], a:0, why:'5000/q + 50 → 50.'})}
 ${traps(['Divide by the highest power in the denominator.', 'A long-run value can be approached but never reached (average cost never equals the variable cost).'])}</section>`;

/* =========================================================================================
   8 · CONTINUITY: THE THREE CHECKS
   ========================================================================================= */
function ctScene(it, t){
  const r = limScene('ct', it, 1, {pen:t, noMovers:true}), a = it.d.a, w = it.d.win || autoWin(it.d, fnOf(it.d)), past = w.x0 + t * (w.x1 - w.x0) >= a;
  const c1 = isFinite(r.va), c2 = it.d.side === '+' ? isFinite(r.R) : (isFinite(r.L) && isFinite(r.R) && Math.abs(r.L - r.R) < 1e-5), c3 = c1 && c2 && Math.abs(r.va - (it.d.side === '+' ? r.R : r.L)) < 1e-5;
  const li = (ok, txt) => `<div><i class="${past ? (ok ? 'on' : 'off') : ''}"></i>${txt}</div>`;
  $('#ctR').innerHTML = `<div class="lights">${li(c1, `1. f(${a}) is defined`)}${li(c2, `2. the limit at ${a} exists (LHL = RHL)`)}${li(c3, '3. the limit equals f(a)')}</div>
   <p class="note" style="margin:6px 0 0">${!past ? 'The pen is drawing the graph from left to right…' : c3 ? '<b>Continuous</b> at ' + a + ': the pen never left the paper.' : '<b>Not continuous</b> at ' + a + ': the pen has to lift there.'}</p>`;
}
const CT_ITEMS = () => [
  I('Book Ex 29: x² + 3x + 2 at x = 1', 'Book', {fx:'x² + 3x + 2', a:1}, {cont:true, val:6, lim:6}, `Is f(x) = x² + 3x + 2 continuous at x = 1?`, ['f(1) = 1 + 3 + 2 = 6.', 'lim<sub>x→1</sub> f(x) = 6 (polynomial: substitute).', 'Answer: <b>continuous</b> (limit = value = 6)']),
  I('Book Ex 30: (x + 2)/(x − 3) at x = 1', 'Book', {fx:'(x + 2)/(x − 3)', a:1}, {cont:true, val:-1.5, lim:-1.5}, `Is f(x) = (x + 2)/(x − 3) continuous at x = 1?`, ['The denominator at x = 1 is −2 ≠ 0.', 'f(1) = 3/(−2) = −3/2 = limit.', 'Answer: <b>continuous</b> (it breaks only at x = 3)']),
  I('Book Ex 31: (x² − 4)/(x − 2) at x = 2 (a hole)', 'Book', {fx:'(x² − 4)/(x − 2)', a:2}, {cont:false, val:'undef', lim:4}, `Is f(x) = (x² − 4)/(x − 2) continuous at x = 2?`,
    ['f(2) = 0/0 is not defined: check 1 fails.', 'The limit is 4 (Section 4).', 'Answer: <b>not continuous</b> (removable: defining f(2) = 4 would fix it)']),
  I('Book Ex 32: x + 2 | 3 | 2x + 1 at x = 1', 'Book', {pw:[['x + 2', 'x < 1'], ['3', 'x = 1'], ['2x + 1', 'x > 1']], a:1}, {cont:true, L:3, R:3, val:3}, `${pwHtml('f', [['x + 2', 'x < 1'], ['3', 'x = 1'], ['2x + 1', 'x > 1']])}. Is f continuous at x = 1?`,
    ['LHL = 1 + 2 = 3.', 'RHL = 2(1) + 1 = 3.', 'f(1) = 3.', 'Answer: LHL = RHL = f(1), so <b>continuous</b>']),
  I('Book Ex 33: x + 1 | x + 3 at x = 2 (a jump)', 'Book', {pw:[['x + 1', 'x < 2'], ['x + 3', 'x ≥ 2']], a:2}, {cont:false, L:3, R:5, val:5}, `${pwHtml('f', [['x + 1', 'x < 2'], ['x + 3', 'x ≥ 2']])}. Is f continuous at x = 2?`,
    ['LHL = 2 + 1 = 3.', 'RHL = 2 + 3 = 5 = f(2).', 'Answer: LHL ≠ RHL, so <b>not continuous</b> (a jump of 2)']),
  I('Book Ex 34: x² (x ≠ 2), 5 (x = 2)', 'Book', {pw:[['x²', 'x ≠ 2'], ['5', 'x = 2']], a:2}, {cont:false, lim:4, val:5}, `${pwHtml('f', [['x²', 'x ≠ 2'], ['5', 'x = 2']])}. Is f continuous at x = 2?`,
    ['lim<sub>x→2</sub> x² = 4.', 'f(2) = 5.', 'Answer: 4 ≠ 5, so <b>not continuous</b> (the value is in the wrong place)']),
  I('Book Ex 37: |x − 3| at x = 3', 'Book', {fx:'|x − 3|', a:3}, {cont:true, L:0, R:0, val:0}, `Is f(x) = |x − 3| continuous at x = 3?`, ['LHL = 0, RHL = 0, f(3) = 0.', 'Answer: <b>continuous</b> (a corner is not a break)']),
  I('Book Ex 38: [x] at x = 2', 'Book', {fx:'[x]', a:2, win:{x0:-0.5, x1:4.5, y0:-1, y1:4.5}}, {cont:false, L:1, R:2, val:2}, `Is f(x) = [x] continuous at x = 2?`, ['LHL = 1, RHL = 2.', 'Answer: <b>not continuous</b>; [x] breaks at every integer']),
  I('Book Ex 39: √x at x = 0 (from the right)', 'Book', {fx:'√x', a:0, side:'+', win:{x0:-1, x1:4, y0:-0.5, y1:2.5}}, {cont:true, R:0, val:0}, `Is f(x) = √x (domain x ≥ 0) continuous at x = 0?`, ['Only the right side exists in the domain.', 'lim<sub>x→0⁺</sub> √x = 0 = f(0).', 'Answer: <b>continuous</b> (from the right)']),
  I('Practice 18: (x² − x − 6)/(x − 3) with f(3) = 5', 'Book', {pw:[['(x² − x − 6)/(x − 3)', 'x ≠ 3'], ['5', 'x = 3']], a:3}, {cont:true, lim:5, val:5}, `${pwHtml('f', [['(x² − x − 6)/(x − 3)', 'x ≠ 3'], ['5', 'x = 3']])}. Show that f is continuous at x = 3.`,
    ['x² − x − 6 = (x − 3)(x + 2), so for x ≠ 3, f(x) = x + 2.', 'lim<sub>x→3</sub> f(x) = 5 = f(3).', 'Answer: <b>continuous</b>']),
  I('CYP: x − |x| at x = 0', 'Book', {fx:'x − |x|', a:0}, {cont:true, L:0, R:0, val:0}, `Check the continuity of f(x) = x − |x| at x = 0.`, ['LHL: x − (−x) = 2x → 0.', 'RHL: x − x = 0.', 'f(0) = 0.', 'Answer: <b>continuous</b>']),
  I('Income tax with marginal relief at ₹12 lakh', 'Commerce', {v:'I', pw:[['0', '0 ≤ I ≤ 12'], ['I − 12', '12 < I ≤ 12.7']], a:12, win:{x0:11, x1:12.7, y0:-0.2, y1:1}}, {cont:true, L:0, R:0, val:0},
    `T(I) = 0 for 0 ≤ I ≤ 12 and T(I) = I − 12 for 12 < I ≤ 12.7 (₹ lakh, marginal relief). Is T continuous at I = 12?`,
    ['LHL = 0, f(12) = 0 (rebate).', 'RHL = 12 − 12 = 0.', 'Answer: <b>continuous</b>'],
    'Continuity is fairness here: earning a little more never costs more than that little extra. Tax designers check exactly this at every slab edge.'),
  I('Income tax without relief at ₹12 lakh', 'Commerce', {v:'I', pw:[['0', '0 ≤ I ≤ 12'], ['0.6 + 0.15(I − 12)', '12 < I ≤ 16']], a:12, win:{x0:10, x1:14, y0:-0.2, y1:1.2}}, {cont:false, L:0, R:0.6, val:0},
    `T(I) = 0 for 0 ≤ I ≤ 12 and 0.6 + 0.15(I − 12) for 12 < I ≤ 16 (₹ lakh). Is T continuous at I = 12?`,
    ['LHL = f(12) = 0.', 'RHL = 0.6.', 'Answer: <b>not continuous</b>: a ₹60,000 jump'],
    'A jump in a tax schedule means some people are worse off after a raise. That is why the law adds marginal relief at the ₹12 lakh edge.'),
  I('Electricity, higher rate only above 100 units', 'Commerce', {v:'u', pw:[['3u', '0 ≤ u ≤ 100'], ['300 + 5(u − 100)', 'u > 100']], a:100, win:{x0:60, x1:140, y0:0, y1:750}}, {cont:true, L:300, R:300, val:300},
    `B(u) = 3u for 0 ≤ u ≤ 100 and 300 + 5(u − 100) for u > 100. Is the bill continuous at 100 units?`, ['LHL = f(100) = 300.', 'RHL = 300.', 'Answer: <b>continuous</b>'],
    'The bill is continuous, but its slope (the rate per unit) jumps from ₹3 to ₹5. Continuity of the bill and a jump in the rate can live together.')];
RF.cont = () => `
<section class="panel">${secHead('cont', 'A function is continuous at a when you can draw its graph through a without lifting the pen: no hole, no jump, no misplaced point.')}
 ${bigIdea('f is <b>continuous at x = a</b> when three checks pass: (1) f(a) is defined; (2) lim<sub>x→a</sub> f(x) exists (LHL = RHL); (3) the limit equals f(a). In one line: <b>LHL = RHL = f(a)</b>. Polynomials, |x| and eˣ are continuous everywhere; a rational function is continuous wherever its denominator ≠ 0.')}
 ${player('ct', 'the pen draws the graph')}
 ${sceneBox('ct')}
 ${xbox('ct', {items:CT_ITEMS, gen:() => drillNext('cont'), load:it => { playLoop('ct', 5, t => ctScene(it, t), 1); }})}
 <h3>Four ways to break</h3>
 ${table(['Break', 'What fails', 'Example', 'Repair?'], [['Hole', 'f(a) not defined (limit exists)', '(x² − 4)/(x − 2) at 2', 'yes: define f(a) = limit (removable)'], ['Wrong value', 'limit exists but ≠ f(a)', 'x² with f(2) = 5', 'yes: change f(a)'], ['Jump', 'LHL ≠ RHL', '[x] at an integer; slab prices', 'no'], ['Blow-up', 'f → ∞', '1/(x − 2)² at 2', 'no']], {txt:true})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Fair tax schedules', 'Slab-wise tax and marginal relief keep the tax function continuous: earning ₹100 more never costs more than ₹100 in tax.')}
 ${bizCard('A rate can jump while the bill does not', 'Slab tariffs: the price per unit jumps at 100 units, but the total bill is continuous.')}
 ${bizCard('Data checks', 'A sales series with one misplaced value (a typing error) is a "wrong value" break: the trend (the limit) says one thing, the record another.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'f(x) = x + 1 for x ≤ 2 and 2x − 1 for x > 2. At x = 2, f is', opts:['continuous (LHL = RHL = f(2) = 3)', 'not continuous (two different formulas)', 'not defined', 'continuous only from the left'], a:0, why:'LHL = 3 = f(2) and RHL = 4 − 1 = 3. Different formulas can still join.'})}
 ${tryM({q:'Which function is continuous at x = 0?', opts:['|x|', '|x|/x', '[x]', '1/x'], a:0, why:'|x| has a corner at 0 but no break. The other three break at 0.'})}
 ${drillBox('cont')}
 ${traps(['Write three separate lines (LHL, RHL, f(a)); each usually carries a mark.', 'For f(a), use the piece with the "=" sign (≤ or ≥).', 'A corner (|x| at 0) is continuous; a jump is not.'])}</section>`;

/* =========================================================================================
   9 · FIND k: JOIN THE PIECES
   ========================================================================================= */
let FK = null;
function fkDraw(k){
  const it = FK, d = it.d, f = fnOf(d), a = d.a, w = d.win;
  const P = planeT({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id:'fk', W:520, H:340});
  const L = numLim(f, a, -1, k), R = numLim(f, a, 1, k), va = f(a, k), gap = d.mode === 'val' ? va - L : R - L, ok = Math.abs(gap) < 1e-6;
  let ex = curve(P, f, w, 'var(--a1)', Infinity, k) + dotS(P, a, clampY(w, L), 'var(--a2)', !(near(va, L)), w) + dotS(P, a, clampY(w, R), 'var(--a3)', !(near(va, R)), w);
  if (isFinite(va) && !near(va, L) && !near(va, R)) ex += dotS(P, a, clampY(w, va), 'var(--ink)', false, w);
  $('#fkG').innerHTML = P.svg('the pieces with the current k').replace('</svg>', ex + '</svg>');
  $('#fkkv').textContent = fmt(k, 3);
  $('#fkR').innerHTML = `<div class="stats-row">${stat('k', fmt(k, 3))}${stat('LHL', f4(L), 'a2')}${stat('RHL', f4(R), 'a3')}${stat(`f(${a})`, f4(va))}</div>
   <p class="note" style="margin:6px 0 0">${ok ? '<b>Joined ✓</b> LHL = RHL = f(a): continuous at ' + a + '.' : `Gap = ${f4(gap)}. Move k until the gap is 0.`}</p>`;
}
const FK_ITEMS = () => [
  I('Book Ex 35: x² + k | 2x + 1 at x = 1', 'Book', {pw:[['x² + k', 'x ≤ 1'], ['2x + 1', 'x > 1']], a:1, kr:[-2, 5], win:{x0:-1, x1:3, y0:-3, y1:9}}, {k:2}, `${pwHtml('f', [['x² + k', 'x ≤ 1'], ['2x + 1', 'x > 1']])} is continuous at x = 1. Find k.`,
    ['LHL = f(1) = 1 + k.', 'RHL = 2(1) + 1 = 3.', 'Continuity: 1 + k = 3.', 'Answer: <b>k = 2</b>']),
  I('Book Ex 25: 2x + k | x + 5, limit exists at 3', 'Book', {pw:[['2x + k', 'x < 3'], ['x + 5', 'x ≥ 3']], a:3, kr:[-3, 6], win:{x0:0, x1:6, y0:-2, y1:14}}, {k:2}, `${pwHtml('f', [['2x + k', 'x < 3'], ['x + 5', 'x ≥ 3']])} and lim<sub>x→3</sub> f(x) exists. Find k.`,
    ['LHL = 6 + k.', 'RHL = 3 + 5 = 8.', 'For the limit to exist, 6 + k = 8.', 'Answer: <b>k = 2</b>']),
  I('Practice 19: kx + 1 | 3x − 5 at x = 5', 'Book', {pw:[['kx + 1', 'x ≤ 5'], ['3x − 5', 'x > 5']], a:5, kr:[0, 4], win:{x0:2, x1:8, y0:-2, y1:22}}, {k:1.8}, `${pwHtml('f', [['kx + 1', 'x ≤ 5'], ['3x − 5', 'x > 5']])} is continuous at x = 5. Find k.`,
    ['LHL = f(5) = 5k + 1.', 'RHL = 15 − 5 = 10.', '5k + 1 = 10.', 'Answer: <b>k = 9/5</b>']),
  I('Fill the hole: (x² − 9)/(x − 3) with f(3) = k', 'Exam', {pw:[['(x² − 9)/(x − 3)', 'x ≠ 3'], ['k', 'x = 3']], a:3, kr:[0, 10], mode:'val', win:{x0:0, x1:6, y0:0, y1:11}}, {k:6}, `${pwHtml('f', [['(x² − 9)/(x − 3)', 'x ≠ 3'], ['k', 'x = 3']])} is continuous at x = 3. Find k.`,
    ['For x ≠ 3, f(x) = x + 3, so the limit at 3 is 6.', 'Continuity needs f(3) = limit.', 'Answer: <b>k = 6</b>']),
  I('3x − 2 | kx² at x = 2', 'Exam', {pw:[['3x − 2', 'x ≤ 2'], ['kx²', 'x > 2']], a:2, kr:[0, 3], win:{x0:0, x1:3.5, y0:-2, y1:12}}, {k:1}, `${pwHtml('f', [['3x − 2', 'x ≤ 2'], ['kx²', 'x > 2']])} is continuous at x = 2. Find k.`,
    ['LHL = f(2) = 6 − 2 = 4.', 'RHL = 4k.', '4k = 4.', 'Answer: <b>k = 1</b>']),
  I('kx² | 3 at x = 2', 'Exam', {pw:[['kx²', 'x ≤ 2'], ['3', 'x > 2']], a:2, kr:[0, 2], win:{x0:-0.5, x1:4, y0:-1, y1:6}}, {k:0.75}, `${pwHtml('f', [['kx²', 'x ≤ 2'], ['3', 'x > 2']])} is continuous at x = 2. Find k.`,
    ['LHL = f(2) = 4k.', 'RHL = 3.', '4k = 3.', 'Answer: <b>k = 3/4</b>']),
  I('Tariff design: 4u | 6u + k at 100 units', 'Commerce', {v:'u', pw:[['4u', '0 ≤ u ≤ 100'], ['6u + k', 'u > 100']], a:100, kr:[-400, 100], win:{x0:50, x1:150, y0:0, y1:900}}, {k:-200},
    `A power company charges B(u) = 4u up to 100 units and B(u) = 6u + k above 100 units. Find k so that the bill has no jump at 100 units.`,
    ['LHL = B(100) = 400.', 'RHL = 600 + k.', '600 + k = 400.', 'Answer: <b>k = −200</b>, i.e. B(u) = 400 + 6(u − 100) above 100 units'],
    'k = −200 is exactly the adjustment that charges ₹6 only on the units above 100. Any other k makes customers at 101 units pay a jump: tariff designers solve this "find k" every time they add a slab.'),
  I('Freight: ₹50/kg up to 10 kg, then ₹30/kg + k', 'Commerce', {v:'w', pw:[['50w', '0 < w ≤ 10'], ['30w + k', 'w > 10']], a:10, kr:[0, 400], win:{x0:0, x1:20, y0:0, y1:900}}, {k:200},
    `A transporter charges C(w) = 50w for 0 < w ≤ 10 kg and C(w) = 30w + k for w > 10 kg (a bulk rate). Find k so that the charge is continuous at 10 kg.`,
    ['LHL = C(10) = 500.', 'RHL = 300 + k.', '300 + k = 500.', 'Answer: <b>k = 200</b>'],
    'With k = 200 the 11th kilogram costs just ₹30 more. With k = 0 a 10.5 kg parcel (₹315) would be cheaper than a 10 kg one (₹500): customers would pad parcels to pay less.')];
RF.findk = () => `
<section class="panel">${secHead('findk', '"f is continuous at a; find k" is the commonest continuity question. Slide k until the two pieces meet.')}
 ${bigIdea('Write LHL (from the &lt; piece), RHL (from the &gt; piece) and f(a) (from the piece with "="), each in terms of k. Continuity: <b>LHL = RHL = f(a)</b>; solve for k. With two unknowns (a and b) you get one relation, not unique values.')}
 <div class="ctrl"><label>k <input type="range" id="fkK" min="0" max="1000" value="0"><span class="val" id="fkkv"></span></label></div>
 ${player('fk', 'k slides until the pieces join')}
 <div class="scene"><div id="fkG"></div><div id="fkR"></div></div>
 ${xbox('fk', {items:FK_ITEMS, load:it => { FK = it; const [lo, hi] = it.d.kr, K = it.res.k, s = $('#fkK');
   s.oninput = () => { PLAY.fk && (PLAY.fk.on = false); fkDraw(lo + (hi - lo) * s.value / 1000); };
   playLoop('fk', 4, t => { const k = lo + (K - lo) * t; s.value = Math.round((k - lo) / (hi - lo) * 1000); fkDraw(k); }, 0); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Designing slabs without jumps', 'Every new slab in a tariff, freight rate or tax table needs its constant chosen so that the pieces join: a "find k" problem.')}
 ${bizCard('Bulk discounts that do not backfire', 'A cheaper rate above a weight must start from the old total, or bigger orders become cheaper than smaller ones.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'f(x) = kx + 3 for x ≤ 2 and x² + 1 for x > 2 is continuous at 2. k =', opts:['1', '2', '5', '1/2'], a:0, why:'2k + 3 = 4 + 1 = 5 ⇒ k = 1.'})}
 ${tryM({q:'f(x) = ax + b (x < 2), 5 (x = 2), 3x − 1 (x > 2) is continuous at 2. What can you find?', opts:['Only the relation 2a + b = 5', 'a = 2, b = 1', 'a = 1, b = 3', 'Nothing'], a:0, why:'LHL = 2a + b must equal 5 = f(2) = RHL: one equation, two unknowns.'})}
 ${drillBox('findk')}
 ${traps(['Use the piece with "=" for f(a).', 'Solve LHL = RHL first; then check f(a) agrees.', 'Two unknowns, one condition: give the relation, not invented values.'])}</section>`;

/* =========================================================================================
   10 · WHERE DOES IT BREAK?
   ========================================================================================= */
function bkScene(it, t){
  const d = it.d, f = fnOf(d), w = d.win, P = planeT({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id:'bk', W:520, H:320}), sx = w.x0 + t * (w.x1 - w.x0);
  let ex = curve(P, f, w, 'var(--a1)') + `<line x1="${P.X(sx)}" x2="${P.X(sx)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:var(--a2);stroke-width:2"/>`;
  const found = it.res.breaks.filter(b => b <= sx + 1e-9);
  for (const b of found){ const L = numLim(f, b, -1), R = numLim(f, b, 1), v = f(b);   // open dots where the curve arrives, a filled dot at f(b)
    for (const y of [L, R]) if (isFinite(y) && !(isFinite(v) && near(v, y))) ex += dotS(P, b, y, 'var(--a1)', true, w);
    if (isFinite(v)) ex += dotS(P, b, v, 'var(--a1)', false, w); }
  for (const b of found) ex += `<line x1="${P.X(b)}" x2="${P.X(b)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:#d9534f;stroke-width:2;stroke-dasharray:3 4"/><text x="${P.X(b) + 3}" y="${P.Y(w.y1) + 14}" style="fill:#d9534f;font-size:12px;font-weight:600">${fmt(b, 2).replace('-', M)}</text>`;
  $('#bkG').innerHTML = P.svg('scanning the graph for breaks').replace('</svg>', ex + '</svg>');
  $('#bkR').innerHTML = `<div class="stats-row">${stat('scanner at', fmt(sx, 2).replace('-', M), 'a2')}${stat('breaks found', found.length ? found.map(b => fmt(b, 2).replace('-', M)).join(', ') : 'none yet')}</div>
   <p class="note" style="margin:6px 0 0">${t >= 0.999 ? (it.res.breaks.length ? `Discontinuous at ${it.res.breaks.map(b => fmt(b, 2).replace('-', M)).join(', ')} in this window; continuous everywhere else.` : 'No breaks in this window: continuous everywhere shown.') : 'The scanner checks every point from left to right…'}</p>`;
}
const BK_ITEMS = () => [
  I('Practice 20: |x| + 3 | −2x | 6x + 2', 'Book', {pw:[['|x| + 3', 'x ≤ −3'], ['−2x', '−3 < x < 3'], ['6x + 2', 'x > 3']], a:0, win:{x0:-6, x1:6, y0:-8, y1:30}}, {breaks:[3]},
    `${pwHtml('f', [['|x| + 3', 'x ≤ −3'], ['−2x', '−3 < x < 3'], ['6x + 2', 'x > 3']])}. Find the points of discontinuity of f.`,
    ['Only the joins x = −3 and x = 3 can break.', 'At −3: LHL = f(−3) = 3 + 3 = 6; RHL = −2(−3) = 6 ⇒ continuous.', 'At 3: LHL = −6, RHL = 20, and f(3) is not even defined ⇒ break.', 'Answer: discontinuous only at <b>x = 3</b>']),
  I('[x] for −2 ≤ x ≤ 3', 'Book', {fx:'[x]', a:0, win:{x0:-2.5, x1:3.5, y0:-3.5, y1:4}}, {breaks:[-2, -1, 0, 1, 2, 3]}, `Where is [x] discontinuous between −2.5 and 3.5?`,
    ['[x] jumps by 1 at every integer (LHL = n − 1, RHL = n).', 'Answer: at <b>every integer</b>: −2, −1, 0, 1, 2, 3']),
  I('1/(x² − 9)', 'Exam', {fx:'1/(x² − 9)', a:0, win:{x0:-6, x1:6, y0:-2, y1:2}}, {breaks:[-3, 3]}, `Find the points of discontinuity of f(x) = 1/(x² − 9).`, ['A rational function breaks only where its denominator is 0.', 'x² − 9 = 0 ⇒ x = ±3.', 'Answer: <b>x = −3 and x = 3</b>']),
  I('(x + 1)/((x − 2)(x + 3))', 'Exam', {fx:'(x + 1)/((x − 2)(x + 3))', a:0, win:{x0:-6, x1:5, y0:-3, y1:3}}, {breaks:[-3, 2]}, `Where is f(x) = (x + 1)/((x − 2)(x + 3)) discontinuous?`, ['Denominator = 0 at x = 2 and x = −3.', 'Answer: <b>x = −3 and x = 2</b>']),
  I('(x² − 1)/(x − 1): one removable break', 'Exam', {fx:'(x² − 1)/(x − 1)', a:1, win:{x0:-2, x1:4, y0:-2, y1:6}}, {breaks:[1]}, `Where is f(x) = (x² − 1)/(x − 1) discontinuous?`, ['f(1) is not defined (0/0).', 'The limit there is 2, so the break is a hole (removable).', 'Answer: <b>x = 1</b> only']),
  I('|x|/x', 'Book', {fx:'|x|/x', a:0, win:{x0:-3, x1:3, y0:-2, y1:2}}, {breaks:[0]}, `Where is f(x) = |x|/x discontinuous?`, ['It is −1 for x < 0, +1 for x > 0 and undefined at 0.', 'Answer: <b>x = 0</b>']),
  I('x² + 1: no breaks', 'Book', {fx:'x² + 1', a:0, win:{x0:-3, x1:3, y0:-1, y1:10}}, {breaks:[]}, `Find the points of discontinuity of f(x) = x² + 1.`, ['A polynomial is continuous everywhere.', 'Answer: <b>none</b>']),
  I('Parking: ₹20 per started hour', 'Commerce', {v:'t', pw:[['20', '0 < t ≤ 1'], ['40', '1 < t ≤ 2'], ['60', '2 < t ≤ 3'], ['80', '3 < t ≤ 4']], a:1, win:{x0:0, x1:4, y0:0, y1:100}}, {breaks:[1, 2, 3]},
    `A parking lot charges ₹20 for each started hour, up to 4 hours: P(t) = 20, 40, 60, 80 on (0, 1], (1, 2], (2, 3], (3, 4]. Where is P discontinuous (for 0 < t < 4)?`,
    ['At t = 1: LHL = 20, RHL = 40. Likewise at 2 and 3.', 'Answer: <b>t = 1, 2 and 3 hours</b>'],
    'Drivers rush back just before each hour: at the breaks one extra minute costs ₹20. Many malls now charge per 15 minutes to make the steps smaller.'),
  I('Two tariffs compared', 'Commerce', {v:'u', pw:[['3u', '0 ≤ u ≤ 100'], ['5u', '100 < u ≤ 200']], a:100, win:{x0:0, x1:200, y0:0, y1:1100}}, {breaks:[100]},
    `B(u) = 3u for 0 ≤ u ≤ 100 and 5u for 100 < u ≤ 200 (whole bill at the higher rate). Where is the bill discontinuous?`, ['At u = 100: LHL = f(100) = 300, RHL = 500.', 'Answer: <b>u = 100</b> only'],
    'Change the second piece to 300 + 5(u − 100) and the break disappears (Section 9 shows how to choose the constant).')];
RF.breaks = () => `
<section class="panel">${secHead('breaks', 'To find every point of discontinuity, list the only places a break can happen, then test each one.')}
 ${bigIdea('Breaks can only happen at: <b>joins</b> of a piecewise function, zeros of a <b>denominator</b>, <b>integers</b> for [x], and 0 for |x|/x. Everywhere else polynomials, roots (inside their domain), |x|, eˣ and log x are continuous. Test each candidate with LHL, RHL and f(a).')}
 ${player('bk', 'the scanner sweeps left to right')}
 <div class="scene"><div id="bkG"></div><div id="bkR"></div></div>
 ${xbox('bk', {items:BK_ITEMS, load:it => { playLoop('bk', 5, t => bkScene(it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Step charges', 'Parking, courier slabs, data packs and minimum-balance penalties are step functions: they break at every step, and customers bunch just below each one.')}
 ${bizCard('Where averages blow up', 'Cost per unit C(q)/q breaks at q = 0; a price-to-earnings ratio breaks when earnings are 0. Denominators tell you where a ratio stops making sense.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'f(x) = (x + 2)/(x² − 4x) is discontinuous at', opts:['x = 0 and x = 4', 'x = −2', 'x = 2 and x = −2', 'nowhere'], a:0, why:'x² − 4x = x(x − 4) = 0 at x = 0 and 4.'})}
 ${drillBox('breaks')}
 ${traps(['Check the joins one by one; a join can be continuous.', 'A point outside every piece (like x = 3 in Practice 20) is a break: f is not defined there.'])}</section>`;

/* =========================================================================================
   11 · FROM LIMIT TO DERIVATIVE
   ========================================================================================= */
const DV_ITEMS = () => [
  I('x² at x = 3', 'Book', {fx:'x²', g:'x²', a:3, win:{x0:0, x1:5.5, y0:-2, y1:28}, say:'Chord slopes 7, 6.1, 6.01 … close in on 6.'}, {der:6}, `Using the definition, find the derivative of f(x) = x² at x = 3.`,
    ['f′(3) = lim<sub>h→0</sub> [f(3 + h) − f(3)]/h = lim [(3 + h)² − 9]/h.', '(9 + 6h + h² − 9)/h = 6 + h.', '→ 6 as h → 0.', 'Answer: <b>6</b>']),
  I('3x² + 2x at x = 1', 'Book', {fx:'3x² + 2x', g:'3x² + 2x', a:1, win:{x0:-1, x1:3, y0:-2, y1:30}}, {der:8}, `Find f′(1) from first principles for f(x) = 3x² + 2x.`,
    ['f(1 + h) − f(1) = 3(1 + 2h + h²) + 2 + 2h − 5 = 8h + 3h².', 'Divide by h: 8 + 3h.', 'Answer: <b>8</b>']),
  I('1/x at x = 2', 'Book', {fx:'1/x', g:'1/x', a:2, win:{x0:0.3, x1:5, y0:-0.5, y1:2.5}}, {der:-0.25}, `Find the derivative of 1/x at x = 2 from first principles.`,
    ['[1/(2 + h) − 1/2]/h = [2 − (2 + h)]/[2h(2 + h)] = −1/[2(2 + h)].', '→ −1/4.', 'Answer: <b>−1/4</b>']),
  I('√x at x = 4', 'Book', {fx:'√x', g:'√x', a:4, win:{x0:0, x1:9, y0:-0.5, y1:3.5}}, {der:0.25}, `Find the derivative of √x at x = 4 from first principles.`,
    ['[√(4 + h) − 2]/h; rationalise: h/[h(√(4 + h) + 2)].', '= 1/(√(4 + h) + 2) → 1/4.', 'Answer: <b>1/4</b>']),
  I('x³ at x = 2', 'Exam', {fx:'x³', g:'x³', a:2, win:{x0:0, x1:3, y0:-2, y1:28}}, {der:12}, `Find the derivative of x³ at x = 2.`, ['[(2 + h)³ − 8]/h = 12 + 6h + h².', '→ 12 (the standard limit n·aⁿ⁻¹ = 3·2²).', 'Answer: <b>12</b>']),
  I('Motion: s = 5t² at t = 3 s', 'Book', {v:'t', fx:'5t²', g:'5t²', a:3, win:{x0:0, x1:5, y0:-5, y1:120}}, {der:30}, `A body falls s(t) = 5t² metres in t seconds. Find its speed at t = 3 s.`,
    ['Average speed from 3 to 3 + h: [5(3 + h)² − 45]/h = 30 + 5h.', 'Instantaneous speed = limit = 30.', 'Answer: <b>30 m/s</b>']),
  I('Marginal cost: C = q² + 40q + 500 at q = 10', 'Commerce', {v:'q', fx:'q² + 40q + 500', g:'q² + 40q + 500', a:10, win:{x0:0, x1:20, y0:0, y1:1700}}, {der:60},
    `C(q) = q² + 40q + 500 (₹). Find the marginal cost at q = 10, as a limit.`,
    ['[C(10 + h) − C(10)]/h = [(10 + h)² + 40(10 + h) − 500]/h... simplify the top: 60h + h².', 'Divide by h: 60 + h → 60.', 'Answer: <b>₹60</b> per extra unit'],
    'MC = C′(q). Here C′(q) = 2q + 40, so MC rises with output: ₹60 at 10 units, ₹80 at 20.'),
  I('Marginal revenue: R = 100q − 2q² at q = 5', 'Commerce', {v:'q', fx:'100q − 2q²', g:'100q − 2q²', a:5, win:{x0:0, x1:30, y0:0, y1:1400}}, {der:80},
    `R(q) = 100q − 2q². Find the marginal revenue at q = 5.`, ['[R(5 + h) − R(5)]/h = (80h − 2h²)/h = 80 − 2h.', '→ 80.', 'Answer: <b>MR = 80</b>'],
    'MR = 100 − 4q falls as output rises, because the price must fall to sell more.'),
  I('Profit is highest where the slope is 0', 'Commerce', {v:'q', hide:true, fx:'100q − 2q² − (q² + 40q + 500)', g:'100q − 2q² − (q² + 40q + 500)', a:10, win:{x0:0, x1:20, y0:-600, y1:-150}}, {der:0},
    `Profit π(q) = R − C = (100q − 2q²) − (q² + 40q + 500). Find π′(10).`,
    ['π(q) = −3q² + 60q − 500.', '[π(10 + h) − π(10)]/h = (−3h² + 0·h)/h = −3h → 0.', 'Answer: <b>π′(10) = 0</b>: at 10 units MR (60) = MC (60)'],
    'The tangent is flat at q = 10: producing a little more or less does not raise profit. That is the MR = MC rule of Economics, found with a limit. (Here the best profit is still a loss of ₹200: fixed costs are too high at these prices.)')];
RF.deriv = () => `
<section class="panel">${secHead('deriv', 'The derivative is one limit: the slope of the chord as the second point slides into the first. In commerce it is every "marginal" figure.')}
 ${bigIdea('f′(a) = lim<sub>h→0</sub> [f(a + h) − f(a)]/h: the chord slope → the tangent slope. It is a 0/0 limit, so expand, cancel h, then put h = 0. <b>Marginal cost</b> = C′(q), <b>marginal revenue</b> = R′(q), <b>speed</b> = s′(t).')}
 ${player('dv', 'the chord turns into the tangent')}
 ${sceneBox('dv')}
 ${xbox('dv', {items:DV_ITEMS, gen:() => drillNext('deriv'), load:it => { playLoop('dv', 5, t => secScene('dv', it, t), 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Marginal cost and revenue', 'C(q) = q² + 40q + 500 ⇒ MC = 2q + 40. R(q) = 100q − 2q² ⇒ MR = 100 − 4q. At q = 10 both are ₹60: the profit-maximising output.')}
 ${bizCard('Where you will use it', 'Class 11 Ch 7 (derivative from first principles), Class 12 Ch 3 (MC, MR, maxima and minima), Economics (marginal utility, marginal product).')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'From first principles, the derivative of x² at x = 5 is', opts:['10', '25', '5', '2'], a:0, why:'[(5 + h)² − 25]/h = 10 + h → 10.'})}
 ${tryM({q:'C(q) = 0.5q² + 30q + 400. The marginal cost at q = 20 is', opts:['₹50', '₹30', '₹1,200', '₹70'], a:0, why:'C′(q) = q + 30 = 50.'})}
 ${drillBox('deriv')}
 ${traps(['Expand f(a + h) fully, subtract f(a), and cancel h before letting h → 0.', 'The derivative at a point is a number; the derived function f′(x) is a formula.', 'Marginal cost is the cost of one more unit <i>at that output</i>, not the average cost.'])}</section>`;


/* =========================================================================================
   12 · WHERE IT IS USED
   ========================================================================================= */
const BRIDGE = [
  {g:'Applied Maths · Class 11', ch:'Ch 7', t:'Limits, continuity & derivatives', notes:'site/read/maths/ch07-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Calculus_Limits_Derivatives_Lab.html', uses:['sides', 'zero', 'power', 'expo', 'cont', 'findk', 'deriv'],
   ex:'lim<sub>x→2</sub> (x² − 4)/(x − 2) = <b>4</b> by factorising; f(x) = x² + k (x ≤ 1), 2x + 1 (x > 1) is continuous at 1 when 1 + k = 3, so <b>k = 2</b>; the derivative of x² at 3 is lim (6h + h²)/h = <b>6</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 13', t:'Interest & annuities', notes:'site/read/maths/ch13-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Interest_Annuities_Lab.html', uses:['expo'],
   ex:'Compounding more often: (1 + 0.08/n)ⁿ → e<sup>0.08</sup> = 1.08329, so ₹10,000 at 8% compounded continuously becomes <b>₹10,832.87</b> in a year (monthly: ₹10,830.00).'},
  {g:'Applied Maths · Class 11', ch:'Ch 14', t:'Tax & utility bills', notes:'site/read/maths/ch14-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Tax_Utility_Bills_Lab.html', uses:['sides', 'cont', 'findk'],
   ex:'At ₹12,40,000 the slab tax is ₹66,000 but marginal relief caps it at the income above ₹12 lakh: tax = <b>₹40,000</b> (before cess). Relief keeps the tax function continuous.'},
  {g:'Applied Maths · Class 12', ch:'Ch 3', t:'Differentiation & its applications', notes:'site/read/maths12/ch03-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Differentiation_Applications_Lab.html', uses:['deriv', 'algebra', 'cont'],
   ex:'C(q) = q² + 40q + 500 and R(q) = 100q − 2q²: MC = 2q + 40, MR = 100 − 4q. MR = MC at <b>q = 10</b>, where the profit curve is flat.'},
  {g:'Applied Maths · Class 12', ch:'Ch 4–5', t:'Integration & differential equations', notes:'site/read/maths12/ch04-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Integration_Applications_Lab.html', uses:['deriv', 'expo', 'longrun'],
   ex:'Total cost from marginal cost undoes the derivative: MC = 2q + 40 and fixed cost 500 give back C = q² + 40q + 500. Growth dy/dt = 0.06y gives y = y₀e<sup>0.06t</sup>, built on lim (e<sup>0.06x</sup> − 1)/x = <b>0.06</b>.'},
  {g:'Applied Maths · Class 12', ch:'Ch 9', t:'Financial mathematics', notes:'site/read/maths12/ch09-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Financial_Mathematics_Lab.html', uses:['expo', 'longrun'],
   ex:'A perpetuity of ₹6,000 a year at 8% is worth 6,000/0.08 = <b>₹75,000</b>: it is the limit of the annuity value 6,000[1 − 1.08<sup>−n</sup>]/0.08 as n → ∞.'},
  {g:'Economics · Class 11', ch:'Eco Ch 11', t:'Production and costs', notes:'site/read/eco11/ch11-detail.html', lab:null, uses:['deriv', 'longrun', 'approach'],
   ex:'Average fixed cost 1,200/q → 0 as output grows, so average cost (1,200 + 20q)/q → <b>₹20</b>, the variable cost. Marginal cost is the limit of the extra cost per extra unit.'},
  {g:'Economics · Class 11', ch:'Eco Ch 12', t:'The firm under perfect competition', notes:'site/read/eco11/ch12-detail.html', lab:null, uses:['deriv', 'cont'],
   ex:'A firm maximises profit where MR = MC (price = MC under perfect competition): the slope of the profit curve, a limit, is 0 there.'}];
RF.bridge = () => `
<section class="panel">${secHead('bridge', 'Where each idea turns up in your chapters, with a worked line from each one.')}
 ${bigIdea('Limits are the language of calculus, and calculus is the language of "marginal": marginal cost, marginal revenue, marginal utility, growth rates. Continuity is what makes slab charges and tax tables fair.')}
 ${[...new Set(BRIDGE.map(b => b.g))].map(k => `<h3>${k}</h3><div class="bridge">${BRIDGE.filter(b => b.g === k).map(b => `<div><h3>${b.ch} · ${b.t}</h3><div class="ex">${b.ex}</div>
   <div class="uses"><span class="lbl">Tools:</span>${b.uses.map(u => `<button class="btn small" data-go="${u}">${FND.num[u]}. ${FND.title[u]}</button>`).join('')}</div>
   <div class="actions">${hubLink(b.notes, '📘 Notes')}${b.lab ? hubLink(b.lab, '🧪 Chapter lab') : ''}</div></div>`).join('')}</div>`).join('')}
 <p class="note">The links open the Study Hub notes and labs. Inside the combined lab hub they open in the whole window.</p></section>`;

/* =========================================================================================
   13 · EXAM QUESTIONS (try first, then reveal one step at a time)
   e.d / e.res: the function and the claimed results, re-checked numerically by tests/testF06.py
   (d.hide = the model behind a question whose printed form differs, e.g. "ax + b with a = 1")
   ========================================================================================= */
const TOPF = {approach:'Approaching a value', sides:'Left & right', algebra:'Algebra of limits', zero:'0/0 forms', power:'(xⁿ − aⁿ)/(x − a)', expo:'e, aˣ & log', longrun:'Long run', cont:'Continuity', findk:'Find k', breaks:'Breaks', deriv:'Derivative'};
const AR = '(a) Both A and R are true, and R is the correct explanation of A. (b) Both are true, but R is not the correct explanation of A. (c) A is true, R is false. (d) A is false, R is true.';
const S = (given, find, steps, ans, ansText, more = {}) => () => Object.assign({given, find, steps, ans, ansText}, more);
const LIM = ans => ({check:chkLim(ans), ph:isNaN(ans) ? 'a number, or "does not exist"' : 'the limit'});
const EXF = [
  {id:'x1', topic:'approach', src:'Exam style', d:{fx:'(x² − 9)/(x − 3)', a:3}, res:{lim:6}, q:`Find ${limH('x', 3, '(x² − 9)/(x − 3)')}.`, tpl:S(['f(x) = (x² − 9)/(x − 3)', 'x → 3'], 'the limit', ['Substitution gives 0/0: simplify.', '(x − 3)(x + 3)/(x − 3) = x + 3 for x ≠ 3.', 'x + 3 → 6.', 'Answer: <b>6</b>'], 6, '6')},
  {id:'x2', topic:'approach', src:'Exam style', d:{fx:'(x² + 4x + 3)/(x + 1)', a:-1}, res:{lim:2}, q:`Find ${limH('x', '−1', '(x² + 4x + 3)/(x + 1)')}.`, tpl:S(['x → −1'], 'the limit', ['0/0 at x = −1.', 'x² + 4x + 3 = (x + 1)(x + 3); cancel (x + 1).', 'x + 3 → −1 + 3.', 'Answer: <b>2</b>'], 2, '2')},
  {id:'x3', topic:'approach', src:'Exam style', d:{fx:'3x² − 4x + 1', a:2}, res:{lim:5}, q:`Find ${limH('x', 2, '(3x² − 4x + 1)')}.`, tpl:S(['a polynomial', 'x → 2'], 'the limit', ['A polynomial: substitute directly.', '3(4) − 8 + 1', 'Answer: <b>5</b>'], 5, '5')},
  {id:'x4', topic:'sides', src:'Exam style', d:{pw:[['4x − 3', 'x < 2'], ['x² + 1', 'x ≥ 2']], a:2}, res:{L:5, R:5, lim:5}, q:`${pwHtml('f', [['4x − 3', 'x < 2'], ['x² + 1', 'x ≥ 2']])}. Find lim<sub>x→2</sub> f(x).`, tpl:S(['two pieces meeting at x = 2'], 'the limit', ['LHL = 4(2) − 3 = 5.', 'RHL = 4 + 1 = 5.', 'LHL = RHL.', 'Answer: <b>5</b>'], 5, '5')},
  {id:'x5', topic:'sides', src:'Exam style', d:{fx:'|x − 3|/(x − 3)', a:3}, res:{L:-1, R:1, lim:'DNE'}, q:`Find ${limH('x', 3, '|x − 3|/(x − 3)')}, if it exists.`, tpl:S(['x → 3'], 'the limit', ['x < 3: |x − 3| = −(x − 3), so f = −1: LHL = −1.', 'x > 3: f = 1: RHL = 1.', 'Answer: the limit <b>does not exist</b>'], NaN, 'does not exist', LIM(NaN))},
  {id:'x6', topic:'sides', src:'Exam style', d:{fx:'[x]', a:2}, res:{L:1, R:2}, q:'Find lim<sub>x→2⁻</sub> [x] + lim<sub>x→2⁺</sub> [x], where [x] is the greatest integer function.', tpl:S(['[x] = greatest integer ≤ x'], 'LHL + RHL', ['Just below 2, [x] = 1.', 'Just above 2, [x] = 2.', 'Answer: 1 + 2 = <b>3</b>'], 3, '3')},
  {id:'x7', topic:'sides', src:'Case study', d:{v:'t', pw:[['30', '0 < t ≤ 2'], ['50', '2 < t ≤ 4']], a:2}, res:{L:30, R:50, lim:'DNE'}, q:'A parking lot charges ₹30 for up to 2 hours and ₹50 for more than 2 and up to 4 hours. By how many rupees does the charge jump at t = 2 hours (RHL − LHL)?', tpl:S(['P = 30 (0 < t ≤ 2), 50 (2 < t ≤ 4)'], 'RHL − LHL at 2', ['LHL = ₹30.', 'RHL = ₹50.', 'Answer: <b>₹20</b> (so lim<sub>t→2</sub> P does not exist)'], 20, '₹20')},
  {id:'x8', topic:'algebra', src:'Exam style', d:{fx:'(x² + 1)(3x − 2)', a:2}, res:{lim:20}, q:`Find ${limH('x', 2, '(x² + 1)(3x − 2)')} using the product rule.`, tpl:S(['x → 2'], 'the limit', ['lim (x² + 1) = 5; lim (3x − 2) = 4.', 'Product rule: 5 × 4.', 'Answer: <b>20</b>'], 20, '20')},
  {id:'x9', topic:'algebra', src:'Exam style', d:{fx:'(x³ + 2x + 3)/(x² + 1)', a:1}, res:{lim:3}, q:`Find ${limH('x', 1, '(x³ + 2x + 3)/(x² + 1)')}.`, tpl:S(['x → 1'], 'the limit', ['Top → 1 + 2 + 3 = 6; bottom → 2 ≠ 0.', 'Quotient rule: 6 ÷ 2.', 'Answer: <b>3</b>'], 3, '3')},
  {id:'x10', topic:'zero', src:'Exam style', d:{fx:'(x² − 3x + 2)/(x² − 4)', a:2}, res:{lim:0.25}, q:`Evaluate ${limH('x', 2, '(x² − 3x + 2)/(x² − 4)')}.`, tpl:S(['0/0 at x = 2'], 'the limit', ['x² − 3x + 2 = (x − 1)(x − 2); x² − 4 = (x − 2)(x + 2).', 'Cancel (x − 2): (x − 1)/(x + 2).', '→ 1/4.', 'Answer: <b>1/4</b>'], 0.25, '1/4')},
  {id:'x11', topic:'zero', src:'Exam style', d:{fx:'(√(1 + x) − 1)/x', a:0}, res:{lim:0.5}, q:`Evaluate ${limH('x', 0, '(√(1 + x) − 1)/x')}.`, tpl:S(['0/0 at x = 0'], 'the limit', ['Multiply top and bottom by √(1 + x) + 1.', 'Top: (1 + x) − 1 = x, so the value is 1/(√(1 + x) + 1).', '→ 1/2.', 'Answer: <b>1/2</b>'], 0.5, '1/2')},
  {id:'x12', topic:'zero', src:'Exam style', d:{fx:'(x² − 16)/(√x − 2)', a:4}, res:{lim:32}, q:`Evaluate ${limH('x', 4, '(x² − 16)/(√x − 2)')}.`, tpl:S(['0/0 at x = 4'], 'the limit', ['x² − 16 = (x − 4)(x + 4) and x − 4 = (√x − 2)(√x + 2).', 'So the value is (x + 4)(√x + 2).', '→ 8 × 4.', 'Answer: <b>32</b>'], 32, '32')},
  {id:'x13', topic:'power', src:'Exam style', d:{fx:'(x⁷ − 128)/(x − 2)', a:2}, res:{lim:448}, q:`Evaluate ${limH('x', 2, '(x⁷ − 128)/(x − 2)')}.`, tpl:S(['128 = 2⁷'], 'the limit', ['Standard form with n = 7, a = 2.', 'n·aⁿ⁻¹ = 7 × 2⁶ = 7 × 64.', 'Answer: <b>448</b>'], 448, '448')},
  {id:'x14', topic:'power', src:'Exam style', d:{fx:'(x⁴ − 81)/(x − 3)', a:3, hide:true}, res:{lim:108}, q:'If lim<sub>x→3</sub> (xⁿ − 3ⁿ)/(x − 3) = 108 and n is a positive integer, find n.', tpl:S(['n·3ⁿ⁻¹ = 108'], 'n', ['The limit is n·3ⁿ⁻¹.', 'Try n = 4: 4 × 27 = 108 ✓ (n = 3 gives 27, n = 5 gives 405).', 'Answer: <b>n = 4</b>'], 4, '4')},
  {id:'x15', topic:'power', src:'Exam style', d:{fx:'(x¹⁵ − 1)/(x¹⁰ − 1)', a:1}, res:{lim:1.5}, q:`Evaluate ${limH('x', 1, '(x¹⁵ − 1)/(x¹⁰ − 1)')}.`, tpl:S(['x → 1'], 'the limit', ['Divide top and bottom by (x − 1).', 'Top → 15, bottom → 10.', 'Answer: <b>3/2</b>'], 1.5, '3/2')},
  {id:'x16', topic:'expo', src:'Exam style', d:{fx:'(e⁴ˣ − 1)/x', a:0}, res:{lim:4}, q:`Evaluate ${limH('x', 0, '(e⁴ˣ − 1)/x')}.`, tpl:S(['x → 0'], 'the limit', ['Multiply and divide by 4: 4 · (e⁴ˣ − 1)/(4x).', 'The fraction → 1 (standard limit).', 'Answer: <b>4</b>'], 4, '4')},
  {id:'x17', topic:'expo', src:'Exam style', d:{fx:'(5ˣ − 1)/x', a:0}, res:{lim:Math.log(5)}, q:`Evaluate ${limH('x', 0, '(5ˣ − 1)/x')}.`, tpl:S(['x → 0'], 'the limit', ['Standard limit: (aˣ − 1)/x → log a.', 'log 5 = 1.6094 (natural log).', 'Answer: <b>log 5 ≈ 1.6094</b>'], Math.log(5), 'log 5 ≈ 1.6094', {ph:'e.g. log 5 or 1.609'})},
  {id:'x18', topic:'expo', src:'Exam style', d:{fx:'log(1 + 3x)/x', a:0}, res:{lim:3}, q:`Evaluate ${limH('x', 0, 'log(1 + 3x)/x')}.`, tpl:S(['x → 0'], 'the limit', ['3 · log(1 + 3x)/(3x).', 'The fraction → 1.', 'Answer: <b>3</b>'], 3, '3')},
  {id:'x19', topic:'expo', src:'Exam style', d:{fx:'(1 + 2x)^(1/x)', a:0}, res:{lim:Math.exp(2)}, q:`Evaluate ${limH('x', 0, '(1 + 2x)^(1/x)')}.`, tpl:S(['x → 0'], 'the limit', ['Write it as [(1 + 2x)<sup>1/(2x)</sup>]².', 'The bracket → e.', 'Answer: <b>e² ≈ 7.389</b>'], Math.exp(2), 'e² ≈ 7.389', {ph:'e.g. e^2 or 7.389'})},
  {id:'x20', topic:'expo', src:'Bridge to Class 11 Ch 13', d:{fx:'(1 + 0.06x)^(1/x)', a:0, hide:true}, res:{lim:Math.exp(0.06)}, q:'₹50,000 is invested at 6% p.a. compounded continuously. Find the amount after 2 years (A = Pe<sup>rt</sup>).', tpl:S(['P = 50,000, r = 0.06, t = 2'], 'A', ['Continuous compounding is the limit of (1 + r/n)<sup>nt</sup>: A = Pe<sup>rt</sup>.', 'e<sup>0.12</sup> = 1.127497', '50,000 × 1.127497', 'Answer: <b>₹56,374.84</b>'], 50000 * Math.exp(0.12), '₹56,374.84', {ph:'₹'})},
  {id:'x21', topic:'longrun', src:'Exam style', d:{fx:'(4x² − 3x)/(2x² + 5)', win:{y0:-1, y1:3}}, res:{inf:2}, q:'Find lim<sub>x→∞</sub> (4x² − 3x)/(2x² + 5).', tpl:S(['x → ∞'], 'the limit', ['Divide top and bottom by x²: (4 − 3/x)/(2 + 5/x²).', '→ 4/2.', 'Answer: <b>2</b>'], 2, '2')},
  {id:'x22', topic:'longrun', src:'Case study', d:{v:'q', fx:'(5000 + 30q)/q', win:{y0:0, y1:200}}, res:{inf:30}, q:'Fixed cost ₹5,000, variable cost ₹30 a unit. What does the average cost (5000 + 30q)/q approach as output grows without limit?', tpl:S(['A(q) = 5000/q + 30'], 'lim A(q) as q → ∞', ['5000/q → 0.', 'Answer: <b>₹30</b> (the variable cost per unit)'], 30, '₹30')},
  {id:'x23', topic:'longrun', src:'Case study', d:{fx:'(x − 3)/(2x + 1)', a:3, hide:true}, res:{inf:0.5}, q:'A start-up’s profit per rupee of sales is m(x) = (x − 3)/(2x + 1), x = sales in ₹ crore. At what sales does it break even (m = 0)?', tpl:S(['m(x) = (x − 3)/(2x + 1), x ≥ 0'], 'x with m(x) = 0', ['A fraction is 0 when its top is 0 (and the bottom is not).', 'x − 3 = 0.', 'Answer: <b>₹3 crore</b> (above it the margin rises towards ½ but never reaches it)'], 3, '₹3 crore')},
  {id:'x24', topic:'cont', src:'Exam style', d:{pw:[['(x² − 25)/(x − 5)', 'x ≠ 5'], ['10', 'x = 5']], a:5}, res:{cont:true, lim:10, val:10}, q:`${pwHtml('f', [['(x² − 25)/(x − 5)', 'x ≠ 5'], ['10', 'x = 5']])}. Is f continuous at x = 5? (yes / no)`, tpl:S(['f(5) = 10'], 'continuous or not', ['For x ≠ 5, f(x) = x + 5, so the limit at 5 is 10.', 'f(5) = 10.', 'Answer: <b>yes</b>, continuous'], NaN, 'yes', {check:chkYN(true), ph:'yes or no'})},
  {id:'x25', topic:'cont', src:'Exam style', d:{pw:[['2x + 3', 'x ≤ 1'], ['4x − 1', 'x > 1']], a:1}, res:{cont:false, L:5, R:3, val:5}, q:`${pwHtml('f', [['2x + 3', 'x ≤ 1'], ['4x − 1', 'x > 1']])}. Is f continuous at x = 1? (yes / no)`, tpl:S(['two pieces at x = 1'], 'continuous or not', ['LHL = f(1) = 5.', 'RHL = 4 − 1 = 3.', 'Answer: <b>no</b> (5 ≠ 3, a jump)'], NaN, 'no', {check:chkYN(false), ph:'yes or no'})},
  {id:'x26', topic:'cont', src:'Assertion–Reason', d:{fx:'[x]', a:1}, res:{cont:false, L:0, R:1}, q:`Assertion (A): f(x) = [x] is not continuous at x = 1.<br>Reason (R): lim<sub>x→1⁻</sub> [x] = 0 and lim<sub>x→1⁺</sub> [x] = 1.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R: just below 1, [x] = 0; just above, [x] = 1. True.', 'A: LHL ≠ RHL, so no limit and no continuity. True.', 'R is exactly why A holds.', 'Answer: <b>(a)</b>'], NaN, '(a)', {check:chkLetter('a'), ph:'a, b, c or d'})},
  {id:'x27', topic:'cont', src:'Assertion–Reason', d:{fx:'(x² − 4)/(x − 2)', a:2}, res:{cont:false, lim:4, val:'undef'}, q:`Assertion (A): f(x) = (x² − 4)/(x − 2) is continuous at x = 2.<br>Reason (R): lim<sub>x→2</sub> (x² − 4)/(x − 2) = 4.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R: (x − 2)(x + 2)/(x − 2) = x + 2 → 4. True.', 'A: f(2) = 0/0 is not defined, so check 1 fails. False.', 'Answer: <b>(d)</b>'], NaN, '(d)', {check:chkLetter('d'), ph:'a, b, c or d'})},
  {id:'x28', topic:'findk', src:'Exam style', d:{pw:[['(x² − 16)/(x − 4)', 'x ≠ 4'], ['k', 'x = 4']], a:4, mode:'val'}, res:{k:8}, q:`${pwHtml('f', [['(x² − 16)/(x − 4)', 'x ≠ 4'], ['k', 'x = 4']])} is continuous at x = 4. Find k.`, tpl:S(['f(4) = k'], 'k', ['For x ≠ 4, f(x) = x + 4 → 8.', 'Continuity: k = limit.', 'Answer: <b>k = 8</b>'], 8, '8')},
  {id:'x29', topic:'findk', src:'Exam style', d:{pw:[['5x − 4', 'x ≤ 1'], ['4x² + 3kx', 'x > 1']], a:1}, res:{k:-1}, q:`${pwHtml('f', [['5x − 4', 'x ≤ 1'], ['4x² + 3kx', 'x > 1']])} is continuous at x = 1. Find k.`, tpl:S(['continuous at x = 1'], 'k', ['LHL = f(1) = 5 − 4 = 1.', 'RHL = 4 + 3k.', '4 + 3k = 1 ⇒ 3k = −3.', 'Answer: <b>k = −1</b>'], -1, '−1')},
  {id:'x30', topic:'findk', src:'Book Ex 36', d:{pw:[['x + k', 'x < 2'], ['5', 'x = 2'], ['3x − 1', 'x > 2']], a:2, hide:true}, res:{k:3}, q:`${pwHtml('f', [['ax + b', 'x < 2'], ['5', 'x = 2'], ['3x − 1', 'x > 2']])} is continuous at x = 2. Find the relation between a and b; then find b when a = 1.`, tpl:S(['continuous at x = 2'], 'the relation, and b when a = 1', ['f(2) = 5; RHL = 3(2) − 1 = 5; LHL = 2a + b.', 'Continuity: 2a + b = 5 (one condition, so only a relation).', 'With a = 1: 2 + b = 5.', 'Answer: 2a + b = 5; <b>b = 3</b>'], 3, '3')},
  {id:'x31', topic:'findk', src:'Book CYP 7.4 Q7', d:{pw:[['2x + 1', 'x ≤ 3'], ['kx + 3', 'x > 3']], a:3, hide:true}, res:{k:4 / 3}, q:`${pwHtml('f', [['ax + 1', 'x ≤ 3'], ['bx + 3', 'x > 3']])} is continuous at x = 3. Find the relation between a and b; then find b when a = 2.`, tpl:S(['continuous at x = 3'], 'the relation, and b when a = 2', ['LHL = f(3) = 3a + 1; RHL = 3b + 3.', '3a + 1 = 3b + 3 ⇒ 3a = 3b + 2.', 'With a = 2: 6 = 3b + 2 ⇒ b = 4/3.', 'Answer: 3a = 3b + 2; <b>b = 4/3</b>'], 4 / 3, '4/3')},
  {id:'x32', topic:'findk', src:'Case study', d:{v:'u', pw:[['5u', '0 ≤ u ≤ 200'], ['7u + k', 'u > 200']], a:200}, res:{k:-400}, q:'A tariff charges B(u) = 5u for 0 ≤ u ≤ 200 units and 7u + k for u > 200. Find k so that the bill does not jump at 200 units.', tpl:S(['B = 5u, then 7u + k'], 'k', ['LHL = B(200) = 1,000.', 'RHL = 1,400 + k.', '1,400 + k = 1,000.', 'Answer: <b>k = −400</b> (₹7 only on the units above 200)'], -400, '−400')},
  {id:'x33', topic:'breaks', src:'Exam style', d:{fx:'(x + 3)/(x² − x − 6)', win:{x0:-5, x1:5, y0:-3, y1:3}}, res:{breaks:[-2, 3]}, q:'Find the points of discontinuity of f(x) = (x + 3)/(x² − x − 6).', tpl:S(['a rational function'], 'where it breaks', ['It breaks only where the denominator is 0.', 'x² − x − 6 = (x − 3)(x + 2) = 0.', 'Answer: <b>x = −2 and x = 3</b>'], NaN, '−2, 3', {check:chkNums([-2, 3], false), ph:'e.g. −2, 3'})},
  {id:'x34', topic:'breaks', src:'Exam style', d:{pw:[['x + 1', 'x ≤ 1'], ['3 − x', '1 < x < 3'], ['x² − 7', 'x ≥ 3']], win:{x0:-1, x1:5, y0:-2, y1:6}}, res:{breaks:[3]}, q:`${pwHtml('f', [['x + 1', 'x ≤ 1'], ['3 − x', '1 < x < 3'], ['x² − 7', 'x ≥ 3']])}. Find all points of discontinuity.`, tpl:S(['joins at 1 and 3'], 'where it breaks', ['At 1: LHL = f(1) = 2, RHL = 3 − 1 = 2: continuous.', 'At 3: LHL = 0, RHL = f(3) = 9 − 7 = 2: a jump.', 'Answer: only at <b>x = 3</b>'], NaN, '3', {check:chkNums([3], false), ph:'e.g. 3'})},
  {id:'x35', topic:'deriv', src:'Exam style', d:{fx:'x² + 3x', g:'x² + 3x', a:2}, res:{der:7}, q:'Find the derivative of f(x) = x² + 3x at x = 2 from first principles.', tpl:S(['f(x) = x² + 3x', 'a = 2'], 'f′(2)', ['f(2 + h) − f(2) = (4 + 4h + h²) + (6 + 3h) − 10 = 7h + h².', 'Divide by h: 7 + h.', 'Answer: <b>7</b>'], 7, '7')},
  {id:'x36', topic:'deriv', src:'Exam style', d:{fx:'2/x', g:'2/x', a:1}, res:{der:-2}, q:'Find the derivative of f(x) = 2/x at x = 1 from first principles.', tpl:S(['f(x) = 2/x', 'a = 1'], 'f′(1)', ['[2/(1 + h) − 2]/h = −2h/[h(1 + h)].', '= −2/(1 + h) → −2.', 'Answer: <b>−2</b>'], -2, '−2')},
  {id:'x37', topic:'deriv', src:'Bridge to Class 12 Ch 3', d:{v:'q', fx:'2q² + 10q + 300', g:'2q² + 10q + 300', a:15}, res:{der:70}, q:'C(q) = 2q² + 10q + 300 (₹). Find the marginal cost at q = 15.', tpl:S(['C(q) = 2q² + 10q + 300'], 'MC at q = 15', ['[C(15 + h) − C(15)]/h = (70h + 2h²)/h = 70 + 2h.', '→ 70 (or C′(q) = 4q + 10).', 'Answer: <b>₹70</b>'], 70, '₹70')},
  {id:'x38', topic:'deriv', src:'Case study', d:{v:'q', fx:'120q − q² − (q² + 20q + 600)', g:'120q − q² − (q² + 20q + 600)', a:25, hide:true}, res:{der:0}, q:'R(q) = 120q − q² and C(q) = q² + 20q + 600. MR = 120 − 2q and MC = 2q + 20. At what output is MR = MC (where profit is highest)?', tpl:S(['MR = 120 − 2q', 'MC = 2q + 20'], 'q', ['120 − 2q = 2q + 20.', '4q = 100.', 'Answer: <b>q = 25</b> (profit π(25) = 2,375 − 1,725 = ₹650 is the highest)'], 25, '25')},
  {id:'x39', topic:'deriv', src:'Assertion–Reason', d:{v:'q', fx:'q² + 40q + 500', g:'q² + 40q + 500', a:10}, res:{der:60}, q:`Assertion (A): for C(q) = q² + 40q + 500, the marginal cost at q = 10 is ₹60.<br>Reason (R): marginal cost = lim<sub>h→0</sub> [C(q + h) − C(q)]/h.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R is the definition of marginal cost (the derivative). True.', 'A: [C(10 + h) − C(10)]/h = 60 + h → 60. True.', 'A is computed using R.', 'Answer: <b>(a)</b>'], NaN, '(a)', {check:chkLetter('a'), ph:'a, b, c or d'})},
  {id:'x40', topic:'cont', src:'Bridge to Class 11 Ch 14', d:{v:'I', pw:[['0', '0 ≤ I ≤ 12'], ['I − 12', '12 < I ≤ 12.7']], a:12, hide:true}, res:{cont:true, L:0, R:0, val:0}, q:'New regime (FY 2025-26, before cess): slab tax on ₹12,40,000 is ₹66,000, but marginal relief limits the tax to the income above ₹12 lakh. Find the tax payable.', tpl:S(['income ₹12,40,000', 'slab tax ₹66,000'], 'tax after marginal relief', ['Income above ₹12 lakh = ₹40,000.', 'Tax = the smaller of ₹66,000 and ₹40,000.', 'Answer: <b>₹40,000</b> (so the tax rises continuously from ₹0 at ₹12 lakh)'], 40000, '₹40,000')},
  {id:'x41', topic:'zero', src:'Case study', d:{v:'q', fx:'(q² + 40q − 500)/(q − 10)', a:10, hide:true}, res:{lim:60}, q:'C(q) = q² + 40q + 500. Going from 10 to 10.1 units, the extra cost per extra unit is [C(10.1) − C(10)]/0.1. Find it.', tpl:S(['C(10) = 1,000', 'C(10.1) = 1,006.01'], 'the extra cost per unit', ['C(10.1) = 102.01 + 404 + 500 = 1,006.01.', 'Extra cost = 6.01 for 0.1 unit.', '6.01 ÷ 0.1', 'Answer: <b>₹60.10</b> per unit (the limit, ₹60, is the marginal cost)'], 60.1, '₹60.10', {tol:0.0002})},
  {id:'x42', topic:'longrun', src:'Bridge to Class 12 Ch 9', d:{v:'n', fx:'6000(1 − 1.08^(0 − n))/0.08', win:{y0:0, y1:90000}, hide:true}, res:{inf:75000}, q:'An annuity pays ₹6,000 a year at 8%. Its present value for n years is 6,000[1 − (1.08)<sup>−n</sup>]/0.08. What does it approach as n → ∞ (a perpetuity)?', tpl:S(['PV = 6,000[1 − 1.08<sup>−n</sup>]/0.08'], 'the limit as n → ∞', ['(1.08)<sup>−n</sup> → 0 as n grows.', 'PV → 6,000/0.08.', 'Answer: <b>₹75,000</b>'], 75000, '₹75,000')}
];
LAB.examples = EXF;
let EXFIL = 'all';
RF.ex = () => `
<section class="panel">${secHead('ex', `${EXF.length} exam-style questions: short answer, assertion–reason, case study and chapter-bridge questions. Write your answer first, then reveal one step at a time.`)}
 <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPF)].map(([k, v]) => `<button class="btn small ${EXFIL === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
 <div class="actions"><span class="lbl">New random problem:</span>${Object.keys(FND.drills).map(k => `<button class="btn small" data-gen="${k}">+ ${FND.drills[k].title}</button>`).join('')}</div></section>
<div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
<div class="grid2">${EXF.filter(e => EXFIL === 'all' || e.topic === EXFIL).map(e => exCard(buildEx(Object.assign({topicLabel:TOPF[e.topic]}, e)))).join('')}</div>`;
AF.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXFIL = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => { const k = b.dataset.gen, g = drillNext(k);
    $('#genBox').insertAdjacentHTML('afterbegin', exCard(buildEx({id:'g' + Date.now().toString(36) + rnd(10, 99), topic:k, topicLabel:FND.drills[k].title, src:'Random practice', q:g.q, tpl:() => Object.assign({given:[], find:'the answer'}, g)}), {fresh:true})); });
};

/* =========================================================================================
   14 · QUIZ · 15 · FORMULA SHEET
   ========================================================================================= */
RF.quiz = () => `<section class="panel">${secHead('quiz', 'Ten random questions from a bank of ' + QZ.bank.length + '. Each answer comes with its reason, and your best score is saved.')}<div id="quiz"></div></section>`;
AF.quiz = () => quizStart();
RF.sheet = () => `
<section class="panel">${secHead('sheet', 'Everything from this lab on one page. Read it the night before a test.')}
 ${table(['Idea', 'Rule', 'Example'], [
  ['Limit', 'lim<sub>x→a</sub> f(x) = L: f(x) → L as x → a from both sides (x ≠ a); f(a) does not matter', '(x² − 4)/(x − 2) → 4 at 2, though f(2) is undefined'],
  ['LHL, RHL', 'LHL from x &lt; a, RHL from x &gt; a · limit exists ⇔ LHL = RHL (finite)', '[x] at 2: 1 and 2, no limit'],
  ['Algebra of limits', 'lim (f ± g), lim fg, lim kf, lim f/g (if lim g ≠ 0) = the same operation on the limits', 'lim (x + 1)(x² − 2) at 3 = 4 × 7 = 28'],
  ['0/0', 'factorise and cancel · rationalise (multiply by the conjugate) · then substitute', '(√(x + 4) − 2)/x → 1/4'],
  ['Standard limit', 'lim<sub>x→a</sub> (xⁿ − aⁿ)/(x − a) = n·aⁿ⁻¹ (n rational)', '(x⁵ − 243)/(x − 3) → 405'],
  ['e, aˣ, log', 'lim (1 + x)<sup>1/x</sup> = e · (eˣ − 1)/x → 1 · (aˣ − 1)/x → log a · log(1 + x)/x → 1', '(e<sup>5x</sup> − 1)/x → 5'],
  ['Continuous compounding', '(1 + r/n)ⁿ → e<sup>r</sup> · A = Pe<sup>rt</sup>', '₹10,000 at 8%: ₹10,832.87 in a year'],
  ['Long run (x → ∞)', 'divide by the highest power of x in the denominator', '(1200 + 20q)/q → 20'],
  ['Continuity at a', 'f(a) defined, limit exists, limit = f(a): <b>LHL = RHL = f(a)</b>', 'x² + k (x ≤ 1), 2x + 1 (x > 1): k = 2'],
  ['Where it breaks', 'joins of pieces · zeros of a denominator · integers for [x] · 0 for |x|/x', '1/(x² − 9): x = ±3'],
  ['Derivative', 'f′(a) = lim<sub>h→0</sub> [f(a + h) − f(a)]/h · MC = C′(q), MR = R′(q)', 'C = q² + 40q + 500: MC(10) = ₹60']], {txt:true})}</section>
<section class="panel"><h3>Where marks are lost</h3><ul class="clean">
 <li>Writing "0/0, so the limit does not exist" instead of simplifying.</li>
 <li>Using f(a) as the limit, or saying "no limit" because f(a) is undefined.</li>
 <li>Taking the LHL from the piece with the "=" sign when that piece is for x ≥ a.</li>
 <li>Using the quotient rule when the limit of the denominator is 0.</li>
 <li>(e<sup>5x</sup> − 1)/x: dividing by 5 instead of multiplying by 5; using log<sub>10</sub> instead of the natural log.</li>
 <li>For continuity, checking only LHL = RHL and forgetting f(a) (or the other way round).</li>
 <li>Giving values for a and b when the condition only gives a relation between them.</li>
 <li>In first principles, letting h → 0 before cancelling h.</li></ul>
 <p class="note"><b>Book slips</b> (Class 11 Applied Maths, Ch 7): <b>Ex 15(iii)</b> prints the limit as x → −3, but its working and answer (3/20) are for x → −2. <b>Ex 26</b> finds LHL = 0 and RHL = −2, then says the limit exists; it does not. Every other example and answer here was recomputed independently.</p></section>`;


/* =========================================================================================
   DRILLS (also used by the dropdowns' "+ 5 new examples" and "+ random problem" in Section 13)
   Every generator returns d (the function exactly as printed), res (the true results) and ask (which result is the
   answer); tests/testF06.py parses d itself and checks res and ans numerically.
   ========================================================================================= */
const SUPD = {'0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹', '-':'⁻', 'x':'ˣ', 'n':'ⁿ'};
const sp = s => [...String(s)].map(c => SUPD[c]).join('');
const nn = n => n < 0 ? M + Math.abs(n) : String(n);
const gcdI = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b){ [a, b] = [b, a % b]; } return a || 1; };
const frac = (p, q) => { if (q < 0){ p = -p; q = -q; } const g = gcdI(p, q); p /= g; q /= g; return q === 1 ? nn(p) : `${nn(p)}/${q}`; };
/* a·v² + b·v + c printed the book's way: "x² − 5x + 6" */
function pp(cs, v = 'x'){
  const n = cs.length - 1; let s = '';
  cs.forEach((c, i) => { const e = n - i; if (!c) return; const ac = Math.abs(c), body = (ac === 1 && e > 0 ? '' : ac) + (e > 0 ? v : '') + (e > 1 ? sp(e) : '');
    s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? M : '') + body; });
  return s || '0';
}
const lin = (m, c, v = 'x') => pp([m, c], v);
const xm = (a, v = 'x') => a < 0 ? `${v} + ${-a}` : a === 0 ? v : `${v} − ${a}`;   // "x − a"
const nz = (lo, hi) => { let r; do { r = rnd(lo, hi); } while (!r); return r; };
const D = (q, steps, ans, ansText, d, res, ask, more = {}) => Object.assign({q, steps, ans, ansText, d, res, ask, t:q.replace(/<[a-zA-Z\/][^>]*>/g, '').slice(0, 64)}, more);
const YN = yes => ({check:chkYN(yes), ph:'yes or no'});
const chkNone = v => { const s = String(v).trim(); if (!s) return 'blank'; return /none|no ?where|nowhere|no point|continuous everywhere|^no$|^nil$/i.test(s) ? 'ok' : 'no'; };

defDrill('approach', {sec:'approach', title:'Approaching a value', gens:[
  () => { const a = nz(-6, 6), fx = `(x² − ${a * a})/(${xm(a)})`;
    return D(`Find ${limH('x', nn(a), fx)}.`, [`At x = ${nn(a)}: 0/0. Factorise x² − ${a * a} = (${xm(a)})(${xm(-a)}).`, `Cancel (${xm(a)}): x ${a < 0 ? '−' : '+'} ${Math.abs(a)} → ${nn(a)} ${a < 0 ? '−' : '+'} ${Math.abs(a)}.`, `Answer: <b>${nn(2 * a)}</b>`], 2 * a, nn(2 * a), {fx, a}, {lim:2 * a}, 'lim'); },
  () => { const a = nz(-5, 5); let b; do { b = nz(-6, 6); } while (b === -a); const fx = `(${pp([1, b - a, -a * b])})/(${xm(a)})`;
    return D(`Find ${limH('x', nn(a), fx)}.`, [`0/0 at x = ${nn(a)}: the top has the factor (${xm(a)}).`, `${pp([1, b - a, -a * b])} = (${xm(a)})(${xm(-b)}).`, `Cancel: ${xm(-b)} → ${nn(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}.`, `Answer: <b>${nn(a + b)}</b>`], a + b, nn(a + b), {fx, a}, {lim:a + b}, 'lim'); },
  () => { const c = [nz(-4, 4), rnd(-9, 9), rnd(-9, 9)], a = rnd(-3, 4), v = c[0] * a * a + c[1] * a + c[2], fx = pp(c);
    return D(`Find ${limH('x', nn(a), '(' + fx + ')')}.`, ['A polynomial has no hole or jump: substitute.', `${nn(c[0])}(${nn(a)})² + (${nn(c[1])})(${nn(a)}) + (${nn(c[2])})`, `Answer: <b>${nn(v)}</b>`], v, nn(v), {fx, a}, {lim:v}, 'lim'); },
  () => { const F = pick([200, 300, 500, 800]), m = pick([2, 3, 4, 5]), q0 = pick([5, 10, 20]), b = rnd(2, 8) * 5, c0 = m * q0 * q0 + b * q0, fx = `(${m === 1 ? '' : m}q² + ${b}q − ${c0})/(q − ${q0})`, v = 2 * m * q0 + b;
    return D(`Cost C(q) = ${m}q² + ${b}q + ${F} (₹). Find the marginal cost at q = ${q0} as ${limH('q', q0, '[C(q) − C(' + q0 + ')]/(q − ' + q0 + ')')} = ${limH('q', q0, fx)}.`,
      [`C(${q0}) = ${m * q0 * q0 + b * q0 + F}, so C(q) − C(${q0}) = ${m}q² + ${b}q − ${c0}.`, `Factorise: (q − ${q0})(${m}q + ${m * q0 + b}).`, `Cancel (q − ${q0}): ${m}q + ${m * q0 + b} → ${v}.`, `Answer: <b>₹${v}</b> per unit`], v, '₹' + v, {v:'q', fx, a:q0}, {lim:v}, 'lim'); }]});

defDrill('sides', {sec:'sides', title:'Left & right limits', gens:[
  () => { const a = rnd(-2, 3), m1 = nz(-4, 4), c1 = rnd(-6, 6), m2 = nz(-4, 4), meet = Math.random() < 0.5, L = m1 * a + c1; let c2 = L - m2 * a; if (!meet) c2 += nz(-4, 4);
    const R = m2 * a + c2, pw = [[lin(m1, c1), `x < ${nn(a)}`], [lin(m2, c2), `x ≥ ${nn(a)}`]], ok = L === R;
    return D(`${pwHtml('f', pw)}. Find lim<sub>x→${nn(a)}</sub> f(x) (or write "does not exist").`, [`LHL = ${nn(m1)}(${nn(a)}) + (${nn(c1)}) = ${nn(L)}.`, `RHL = ${nn(m2)}(${nn(a)}) + (${nn(c2)}) = ${nn(R)}.`, ok ? `Answer: LHL = RHL, so the limit is <b>${nn(L)}</b>` : `Answer: ${nn(L)} ≠ ${nn(R)}, so the limit <b>does not exist</b>`],
      ok ? L : NaN, ok ? nn(L) : 'does not exist', {pw, a}, {L, R, lim:ok ? L : 'DNE'}, 'lim', {check:chkLim(ok ? L : NaN), ph:'a number, or "does not exist"'}); },
  () => { const n = rnd(-3, 5), side = pick(['−', '+']), v = side === '−' ? n - 1 : n;
    return D(`Find lim<sub>x→${nn(n)}${side === '−' ? '⁻' : '⁺'}</sub> [x] (greatest integer function).`, [`Just ${side === '−' ? 'below' : 'above'} ${nn(n)} (e.g. ${fmt(n + (side === '−' ? -0.01 : 0.01), 2).replace('-', M)}), [x] = ${nn(v)}.`, `Answer: <b>${nn(v)}</b>`], v, nn(v), {fx:'[x]', a:n, side:side === '−' ? '-' : '+'}, side === '−' ? {L:v} : {R:v}, side === '−' ? 'L' : 'R'); },
  () => { const a = rnd(-3, 4), side = pick(['−', '+']), v = side === '−' ? -1 : 1, fx = `|${xm(a)}|/(${xm(a)})`;
    return D(`Find lim<sub>x→${nn(a)}${side === '−' ? '⁻' : '⁺'}</sub> ${fx}.`, [`${side === '−' ? 'x < ' : 'x > '}${nn(a)}: |${xm(a)}| = ${side === '−' ? '−(' + xm(a) + ')' : xm(a)}.`, `Answer: <b>${nn(v)}</b>`], v, nn(v), {fx, a, side:side === '−' ? '-' : '+'}, side === '−' ? {L:v} : {R:v}, side === '−' ? 'L' : 'R'); },
  () => { const S = pick([50, 100, 150, 200]), r1 = rnd(2, 5), r2 = r1 + rnd(1, 3), pw = [[`${r1}u`, `0 ≤ u ≤ ${S}`], [`${r2}u`, `u > ${S}`]], L = r1 * S, R = r2 * S;
    return D(`A tariff charges ₹${r1} a unit up to ${S} units, but ₹${r2} on every unit above that usage: B(u) = ${r1}u (0 ≤ u ≤ ${S}), ${r2}u (u > ${S}). By how much does the bill jump at ${S} units (RHL − LHL)?`,
      [`LHL = ${r1} × ${S} = ${L}.`, `RHL = ${r2} × ${S} = ${R}.`, `Answer: <b>₹${R - L}</b>`], R - L, '₹' + (R - L), {v:'u', pw, a:S}, {L, R, lim:'DNE'}, 'jump', {ph:'₹'}); }]});

defDrill('algebra', {sec:'algebra', title:'Algebra of limits', gens:[
  () => { const p = nz(-3, 4), q = rnd(-5, 5), r = nz(-3, 3), s = rnd(-5, 5), a = rnd(-2, 3), A = p * a + q, B = r * a + s, fx = `(${lin(p, q)})(${lin(r, s)})`;
    return D(`Find ${limH('x', nn(a), fx)} using the product rule.`, [`lim (${lin(p, q)}) = ${nn(A)}; lim (${lin(r, s)}) = ${nn(B)}.`, `Product: ${nn(A)} × ${nn(B)}.`, `Answer: <b>${nn(A * B)}</b>`], A * B, nn(A * B), {fx, a, f1:lin(p, q), f2:lin(r, s), opName:'f × g', rule:`lim (f·g) = lim f · lim g = ${nn(A)} × ${nn(B)} = ${nn(A * B)}`}, {lim:A * B}, 'lim'); },
  () => { let a, p, q; do { a = rnd(-3, 4); p = rnd(-5, 9); q = rnd(-5, 6); } while (a + q === 0 || !p || !q); const fx = `(x² ${p < 0 ? '−' : '+'} ${Math.abs(p)})/(${xm(-q)})`, T = a * a + p, B = a + q;
    return D(`Find ${limH('x', nn(a), fx)}.`, [`Top → ${nn(a)}² ${p < 0 ? '−' : '+'} ${Math.abs(p)} = ${nn(T)}; bottom → ${nn(B)} ≠ 0.`, `Quotient rule: ${nn(T)} ÷ ${nn(B)}.`, `Answer: <b>${frac(T, B)}</b>`], T / B, frac(T, B), {fx, a, f1:`x² ${p < 0 ? '−' : '+'} ${Math.abs(p)}`, f2:xm(-q), opName:'f ÷ g', rule:`lim (f/g) = ${nn(T)} ÷ ${nn(B)}, allowed because lim g ≠ 0`}, {lim:T / B}, 'lim'); },
  () => { const p = pick([40, 50, 60, 80]), c = pick([10, 15, 20, 25]), F = pick([200, 500, 1000]), q0 = pick([10, 20, 30, 50]), fx = `${p}q − (${c}q + ${F})`, v = (p - c) * q0 - F;
    return D(`R(q) = ${p}q and C(q) = ${c}q + ${F} (₹). Find ${limH('q', q0, 'π(q)')}, where π(q) = ${fx}.`, [`lim R = ${p} × ${q0} = ${p * q0}.`, `lim C = ${c * q0} + ${F} = ${c * q0 + F}.`, `Answer: <b>₹${nn(v)}</b>`], v, '₹' + nn(v), {v:'q', fx, a:q0, f1:`${p}q`, f2:`${c}q + ${F}`, opName:'π = R − C', rule:`lim π = ${p * q0} − ${c * q0 + F} = ${nn(v)}`}, {lim:v}, 'lim'); }]});

defDrill('zero', {sec:'zero', title:'0/0 forms', gens:[
  () => { const a = nz(-4, 5); let r; do { r = rnd(-6, 6); } while (r === a); const fx = `(${pp([1, -(a + r), a * r])})/(x² − ${a * a})`;
    return D(`Evaluate ${limH('x', nn(a), fx)}.`, [`0/0 at x = ${nn(a)}. Top = (${xm(a)})(${xm(r)}); bottom = (${xm(a)})(${xm(-a)}).`, `Cancel (${xm(a)}): (${xm(r)})/(${xm(-a)}).`, `→ ${nn(a - r)}/${nn(2 * a)}.`, `Answer: <b>${frac(a - r, 2 * a)}</b>`], (a - r) / (2 * a), frac(a - r, 2 * a), {fx, a}, {lim:(a - r) / (2 * a)}, 'lim'); },
  () => { const c = rnd(1, 6), fx = `(√(x + ${c * c}) − ${c})/x`;
    return D(`Evaluate ${limH('x', 0, fx)}.`, [`Multiply top and bottom by √(x + ${c * c}) + ${c}.`, `Top: (x + ${c * c}) − ${c * c} = x; the value is 1/(√(x + ${c * c}) + ${c}).`, `→ 1/(${c} + ${c}).`, `Answer: <b>1/${2 * c}</b>`], 1 / (2 * c), '1/' + 2 * c, {fx, a:0}, {lim:1 / (2 * c)}, 'lim'); },
  () => { const c = rnd(1, 7), fx = `(x − ${c * c})/(√x − ${c})`;
    return D(`Evaluate ${limH('x', c * c, fx)}.`, [`x − ${c * c} = (√x − ${c})(√x + ${c}).`, `Cancel: √x + ${c} → ${c} + ${c}.`, `Answer: <b>${2 * c}</b>`], 2 * c, String(2 * c), {fx, a:c * c}, {lim:2 * c}, 'lim'); },
  () => { const a = nz(-3, 4), f2 = a < 0 ? `(x³ + ${-(a ** 3)})/(x² − ${a * a})` : `(x³ − ${a ** 3})/(x² − ${a * a})`;
    return D(`Evaluate ${limH('x', nn(a), f2)}.`, [`Divide top and bottom by (${xm(a)}): x³ − a³ → 3a² and x² − a² → 2a.`, `${3 * a * a}/${nn(2 * a)}.`, `Answer: <b>${frac(3 * a, 2)}</b>`], 3 * a / 2, frac(3 * a, 2), {fx:f2, a}, {lim:3 * a / 2}, 'lim'); }]});

defDrill('power', {sec:'power', title:'(xⁿ − aⁿ)/(x − a)', gens:[
  () => { const n = rnd(2, 7), a = rnd(1, 3), v = n * a ** (n - 1), fx = `(x${sp(n)} − ${a ** n})/(x − ${a})`;
    return D(`Evaluate ${limH('x', a, fx)}.`, [`${a ** n} = ${a}${sp(n)}: the standard form with n = ${n}, a = ${a}.`, `n·aⁿ⁻¹ = ${n} × ${a}${sp(n - 1)}.`, `Answer: <b>${v}</b>`], v, String(v), {fx, a, g:`x${sp(n)}`}, {lim:v}, 'lim'); },
  () => { let m, n; do { m = rnd(2, 15); n = rnd(2, 12); } while (m === n); const fx = `(x${sp(m)} − 1)/(x${sp(n)} − 1)`;
    return D(`Evaluate ${limH('x', 1, fx)}.`, ['Divide top and bottom by (x − 1).', `Top → ${m}; bottom → ${n}.`, `Answer: <b>${frac(m, n)}</b>`], m / n, frac(m, n), {fx, a:1, g:`x${sp(m)}`}, {lim:m / n}, 'lim'); },
  () => { const a = rnd(2, 3), n = rnd(2, a === 2 ? 7 : 5), v = n * a ** (n - 1);
    return D(`If lim<sub>x→${a}</sub> (xⁿ − ${a}ⁿ)/(x − ${a}) = ${v} and n is a positive integer, find n.`, [`The limit is n·${a}ⁿ⁻¹.`, `Try n = ${n}: ${n} × ${a ** (n - 1)} = ${v} ✓`, `Answer: <b>n = ${n}</b>`], n, String(n), {fx:`(x${sp(n)} − ${a ** n})/(x − ${a})`, a, g:`x${sp(n)}`, hide:true}, {lim:v}, 'n'); }]});

defDrill('expo', {sec:'expo', title:'e, aˣ & log', gens:[
  () => { const k = rnd(2, 9), fx = `(e${sp(k + 'x')} − 1)/x`;
    return D(`Evaluate ${limH('x', 0, fx)}.`, [`${k} · (e${sp(k + 'x')} − 1)/(${k}x).`, 'The fraction → 1.', `Answer: <b>${k}</b>`], k, String(k), {fx, a:0}, {lim:k}, 'lim'); },
  () => { const a = pick([2, 3, 5, 6, 7, 10]), fx = `(${a}ˣ − 1)/x`, v = Math.log(a);
    return D(`Evaluate ${limH('x', 0, fx)} (log = natural log).`, ['Standard limit: (aˣ − 1)/x → log a.', `log ${a} = ${fmt(v, 4)}.`, `Answer: <b>log ${a} ≈ ${fmt(v, 4)}</b>`], v, `log ${a} ≈ ${fmt(v, 4)}`, {fx, a:0}, {lim:v}, 'lim', {ph:`e.g. log ${a} or 1.23`}); },
  () => { const k = rnd(2, 9), fx = `log(1 + ${k}x)/x`;
    return D(`Evaluate ${limH('x', 0, fx)}.`, [`${k} · log(1 + ${k}x)/(${k}x).`, 'The fraction → 1.', `Answer: <b>${k}</b>`], k, String(k), {fx, a:0}, {lim:k}, 'lim'); },
  () => { let p, q; do { p = rnd(1, 9); q = rnd(1, 9); } while (p === q); const ex = n => sp(n === 1 ? 'x' : n + 'x'), fx = `(e${ex(p)} − e${ex(q)})/x`;
    return D(`Evaluate ${limH('x', 0, fx)}.`, [`Add and subtract 1: (e${ex(p)} − 1)/x − (e${ex(q)} − 1)/x.`, `→ ${p} − ${q}.`, `Answer: <b>${nn(p - q)}</b>`], p - q, nn(p - q), {fx, a:0}, {lim:p - q}, 'lim'); },
  () => { const k = rnd(1, 3), fx = `(1 + ${k === 1 ? '' : k}x)^(1/x)`, v = Math.exp(k);
    return D(`Evaluate ${limH('x', 0, fx)}.`, [k === 1 ? 'The standard limit.' : `Write it as [(1 + ${k}x)<sup>1/(${k}x)</sup>]<sup>${k}</sup>; the bracket → e.`, `Answer: <b>e${k === 1 ? '' : sp(k)} ≈ ${fmt(v, 4)}</b>`], v, `e${k === 1 ? '' : sp(k)} ≈ ${fmt(v, 4)}`, {fx, a:0}, {lim:v}, 'lim', {ph:'e.g. e^2 or 7.389'}); }]});

defDrill('longrun', {sec:'longrun', title:'The long run', gens:[
  () => { const a = nz(-6, 8), b = rnd(-9, 9), c = rnd(-9, 9), d = rnd(1, 6), e = rnd(-9, 9), f = rnd(1, 9), fx = `(${pp([a, b, c])})/(${pp([d, e, f])})`;
    return D(`Find lim<sub>x→∞</sub> ${fx}.`, ['Same degree on top and bottom: divide both by x².', `→ ${nn(a)}/${d}.`, `Answer: <b>${frac(a, d)}</b>`], a / d, frac(a, d), {fx}, {inf:a / d}, 'inf'); },
  () => { const F = pick([1000, 2000, 2400, 5000, 8000]), v = pick([12, 15, 20, 25, 40]), fx = `(${F} + ${v}q)/q`;
    return D(`Fixed cost ₹${F}, variable cost ₹${v} a unit. Find the long-run average cost lim<sub>q→∞</sub> ${fx}.`, [`${fx} = ${F}/q + ${v}.`, `${F}/q → 0.`, `Answer: <b>₹${v}</b>`], v, '₹' + v, {v:'q', fx}, {inf:v}, 'inf'); },
  () => { const a = nz(-5, 7), b = rnd(-9, 9), c = rnd(1, 5), d = rnd(1, 9), fx = `(${pp([a, b])})/(${pp([c, 0, d])})`;
    return D(`Find lim<sub>x→∞</sub> ${fx}.`, ['The bottom has the higher power: divide both by x².', `(${nn(a)}/x + …)/(${c} + …) → 0/${c}.`, 'Answer: <b>0</b>'], 0, '0', {fx}, {inf:0}, 'inf'); }]});

defDrill('cont', {sec:'cont', title:'Continuity', gens:[
  () => { const a = rnd(-2, 3), m1 = nz(-4, 4), c1 = rnd(-6, 6), m2 = nz(-4, 4), yes = Math.random() < 0.5, L = m1 * a + c1; let c2 = L - m2 * a; if (!yes) c2 += nz(-4, 4);
    const R = m2 * a + c2, pw = [[lin(m1, c1), `x ≤ ${nn(a)}`], [lin(m2, c2), `x > ${nn(a)}`]];
    return D(`${pwHtml('f', pw)}. Is f continuous at x = ${nn(a)}? (yes / no)`, [`LHL = f(${nn(a)}) = ${nn(L)}.`, `RHL = ${nn(R)}.`, `Answer: <b>${yes ? 'yes' : 'no'}</b>${yes ? ' (LHL = RHL = f(a))' : ' (a jump)'}`], NaN, yes ? 'yes' : 'no', {pw, a}, {cont:yes, L, R, val:L}, 'cont', YN(yes)); },
  () => { const a = nz(-4, 5), yes = Math.random() < 0.5, c = yes ? 2 * a : 2 * a + nz(-3, 3), pw = [[`(x² − ${a * a})/(${xm(a)})`, `x ≠ ${nn(a)}`], [nn(c), `x = ${nn(a)}`]];
    return D(`${pwHtml('f', pw)}. Is f continuous at x = ${nn(a)}? (yes / no)`, [`For x ≠ ${nn(a)}, f(x) = ${xm(-a)} → ${nn(2 * a)}.`, `f(${nn(a)}) = ${nn(c)}.`, `Answer: <b>${yes ? 'yes' : 'no'}</b>`], NaN, yes ? 'yes' : 'no', {pw, a}, {cont:yes, lim:2 * a, val:c}, 'cont', YN(yes)); }]});

defDrill('findk', {sec:'findk', title:'Find k', gens:[
  () => { const a = nz(-3, 4), k = nz(-5, 6), p = nz(-6, 6), m = nz(-4, 4), q = k * a + p - m * a, pw = [[`kx ${p < 0 ? '−' : '+'} ${Math.abs(p)}`, `x ≤ ${nn(a)}`], [lin(m, q), `x > ${nn(a)}`]];
    return D(`${pwHtml('f', pw)} is continuous at x = ${nn(a)}. Find k.`, [`LHL = f(${nn(a)}) = ${nn(a)}k ${p < 0 ? '−' : '+'} ${Math.abs(p)}.`, `RHL = ${nn(m * a + q)}.`, `${nn(a)}k = ${nn(m * a + q - p)}.`, `Answer: <b>k = ${nn(k)}</b>`], k, nn(k), {pw, a}, {k}, 'k'); },
  () => { const a = nz(-5, 6), pw = [[`(x² − ${a * a})/(${xm(a)})`, `x ≠ ${nn(a)}`], ['k', `x = ${nn(a)}`]];
    return D(`${pwHtml('f', pw)} is continuous at x = ${nn(a)}. Find k.`, [`For x ≠ ${nn(a)}, f(x) = ${xm(-a)} → ${nn(2 * a)}.`, 'Continuity: k = the limit.', `Answer: <b>k = ${nn(2 * a)}</b>`], 2 * a, nn(2 * a), {pw, a, mode:'val'}, {k:2 * a}, 'k'); },
  () => { const a = pick([1, 2, 3, -1, -2]), k = nz(-3, 4), m = nz(-4, 4), q = k * a * a - m * a, pw = [['kx²', `x ≤ ${nn(a)}`], [lin(m, q), `x > ${nn(a)}`]];
    return D(`${pwHtml('f', pw)} is continuous at x = ${nn(a)}. Find k.`, [`LHL = f(${nn(a)}) = ${a * a}k.`, `RHL = ${nn(m * a + q)}.`, `${a * a}k = ${nn(m * a + q)}.`, `Answer: <b>k = ${nn(k)}</b>`], k, nn(k), {pw, a}, {k}, 'k'); },
  () => { const S = pick([50, 100, 200]), r1 = rnd(3, 6), r2 = r1 + rnd(1, 3), k = (r1 - r2) * S, pw = [[`${r1}u`, `0 ≤ u ≤ ${S}`], [`${r2}u + k`, `u > ${S}`]];
    return D(`A tariff is B(u) = ${r1}u for 0 ≤ u ≤ ${S} and ${r2}u + k for u > ${S}. Find k so that the bill does not jump at ${S} units.`, [`LHL = B(${S}) = ${r1 * S}.`, `RHL = ${r2 * S} + k.`, `${r2 * S} + k = ${r1 * S}.`, `Answer: <b>k = ${nn(k)}</b>`], k, nn(k), {v:'u', pw, a:S}, {k}, 'k'); }]});

defDrill('breaks', {sec:'breaks', title:'Where it breaks', gens:[
  () => { let p, q; do { p = rnd(-5, 5); q = rnd(-5, 5); } while (p >= q); const fx = `1/(${pp([1, -(p + q), p * q])})`;
    return D(`Find the points of discontinuity of f(x) = ${fx}.`, ['A rational function breaks only where its denominator is 0.', `${pp([1, -(p + q), p * q])} = (${xm(p)})(${xm(q)}).`, `Answer: <b>x = ${nn(p)} and x = ${nn(q)}</b>`], NaN, `${nn(p)}, ${nn(q)}`, {fx}, {breaks:[p, q]}, 'breaks', {check:chkNums([p, q], false), ph:'e.g. −2, 3'}); },
  () => { const a = rnd(1, 6); let c; do { c = rnd(-6, 6); } while (Math.abs(c) === a); const fx = `(${xm(-c)})/(x² − ${a * a})`;
    return D(`Find the points of discontinuity of f(x) = ${fx}.`, [`x² − ${a * a} = 0 ⇒ x = ±${a}.`, `Answer: <b>x = ${M}${a} and x = ${a}</b>`], NaN, `${M}${a}, ${a}`, {fx}, {breaks:[-a, a]}, 'breaks', {check:chkNums([-a, a], false), ph:'e.g. −2, 2'}); },
  () => { const c = [nz(-3, 3), rnd(-6, 6), rnd(-6, 6)], fx = pp(c);
    return D(`Find the points of discontinuity of f(x) = ${fx}.`, ['A polynomial is continuous at every real number.', 'Answer: <b>none</b>'], NaN, 'none', {fx}, {breaks:[]}, 'breaks', {check:chkNone, ph:'points, or "none"'}); }]});

defDrill('deriv', {sec:'deriv', title:'Derivative from a limit', gens:[
  () => { const a = nz(-4, 4), b = rnd(-8, 8), c = rnd(-9, 9), x0 = rnd(-3, 4), fx = pp([a, b, c]), v = 2 * a * x0 + b;
    return D(`Find the derivative of f(x) = ${fx} at x = ${nn(x0)} from first principles.`, [`f(${nn(x0)} + h) − f(${nn(x0)}) = ${nn(2 * a * x0 + b)}h ${a < 0 ? '−' : '+'} ${Math.abs(a)}h².`, `Divide by h: ${nn(v)} ${a < 0 ? '−' : '+'} ${Math.abs(a)}h → ${nn(v)}.`, `Answer: <b>${nn(v)}</b>`], v, nn(v), {fx, g:fx, a:x0}, {der:v}, 'der'); },
  () => { const k = nz(-6, 6), x0 = pick([1, 2, -1, -2, 3]), fx = `${k < 0 ? M : ''}${Math.abs(k)}/x`, v = -k / (x0 * x0);
    return D(`Find the derivative of f(x) = ${fx} at x = ${nn(x0)} from first principles.`, [`[${nn(k)}/(${nn(x0)} + h) − ${k < 0 ? '(' + nn(k) + '/' + nn(x0) + ')' : k + '/' + nn(x0)}]/h = ${nn(-k)}/[${nn(x0)}(${nn(x0)} + h)].`, `→ ${nn(-k)}/${x0 * x0}.`, `Answer: <b>${frac(-k, x0 * x0)}</b>`], v, frac(-k, x0 * x0), {fx, g:fx, a:x0}, {der:v}, 'der'); },
  () => { const a = pick([0.5, 1, 2, 3]), b = rnd(2, 12) * 5, F = pick([200, 400, 600]), q0 = pick([5, 10, 15, 20]), fx = `${a === 1 ? '' : a}q² + ${b}q + ${F}`, v = 2 * a * q0 + b;
    return D(`C(q) = ${fx} (₹). Find the marginal cost at q = ${q0}.`, [`[C(${q0} + h) − C(${q0})]/h = ${fmt(2 * a * q0 + b, 2)} + ${a}h.`, `→ ${fmt(v, 2)} (C′(q) = ${fmt(2 * a, 2)}q + ${b}).`, `Answer: <b>₹${fmt(v, 2)}</b>`], v, '₹' + fmt(v, 2), {v:'q', fx, g:fx, a:q0}, {der:v}, 'der'); },
  () => { const x0 = nz(-3, 4), v = 3 * x0 * x0;
    return D(`Find the derivative of x³ at x = ${nn(x0)} from first principles.`, [`[(${nn(x0)} + h)³ − (${nn(x0)})³]/h = ${v} ${x0 < 0 ? '−' : '+'} ${Math.abs(3 * x0)}h + h².`, `→ ${v}.`, `Answer: <b>${v}</b>`], v, String(v), {fx:'x³', g:'x³', a:x0}, {der:v}, 'der'); }]});

/* =========================================================================================
   QUIZ BANK and READINESS CHECK
   ========================================================================================= */
const ARO = ['Both A and R are true, and R explains A', 'Both are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'];
QZ.bank = [
  {q:'lim<sub>x→2</sub> (x² − 4)/(x − 2) =', opts:['4', '0', 'does not exist', '2'], a:0, why:'For x ≠ 2 it equals x + 2, which → 4.'},
  {q:'f(3) is undefined. Then lim<sub>x→3</sub> f(x)', opts:['may still exist', 'cannot exist', 'is 0', 'is ∞'], a:0, why:'A limit looks only at x near 3, not at 3 itself.'},
  {q:'lim<sub>x→1</sub> (x² + 3x + 2) =', opts:['6', '5', '0', '2'], a:0, why:'Polynomial: substitute. 1 + 3 + 2 = 6.'},
  {q:'A table gives f(0.99) = 2.97 and f(1.01) = 3.03. The likely value of lim<sub>x→1</sub> f(x) is', opts:['3', '2.97', '1', '0'], a:0, why:'Both sides close in on 3.'},
  {q:'lim<sub>x→0</sub> |x|/x', opts:['does not exist', '1', '−1', '0'], a:0, why:'LHL = −1 and RHL = 1.'},
  {q:'lim<sub>x→3⁻</sub> [x] =', opts:['2', '3', '−3', '4'], a:0, why:'Just below 3, [x] = 2.'},
  {q:'f(x) = x + 2 (x < 1), 3x − 1 (x ≥ 1). The RHL at 1 is', opts:['2', '3', '1', '4'], a:0, why:'RHL uses 3x − 1: 3 − 1 = 2. (LHL = 3, so no limit.)'},
  {q:'A courier charges ₹40 up to 1 kg and ₹70 above 1 kg. At w = 1 kg the charge', opts:['jumps by ₹30', 'is continuous', 'has the limit ₹40', 'has the limit ₹55'], a:0, why:'LHL = 40, RHL = 70: a jump of ₹30, no limit.'},
  {q:'lim<sub>x→2</sub> (x + 1)(x² + 1) =', opts:['15', '5', '9', '3'], a:0, why:'Product rule: 3 × 5 = 15.'},
  {q:'The quotient rule lim f/g = lim f ÷ lim g needs', opts:['lim g ≠ 0', 'lim f ≠ 0', 'f(a) defined', 'g(a) = 0'], a:0, why:'Division by a zero limit is not allowed; simplify instead.'},
  {q:'R = 50q, C = 20q + 300. lim<sub>q→10</sub> (R − C) =', opts:['₹0', '₹300', '₹500', '₹200'], a:0, why:'500 − 500 = 0: 10 units is the break-even output.'},
  {q:'lim<sub>x→0</sub> (√(x + 9) − 3)/x =', opts:['1/6', '1/3', '6', '0'], a:0, why:'Rationalise: 1/(√(x + 9) + 3) → 1/6.'},
  {q:'lim<sub>x→3</sub> (x² − 5x + 6)/(x − 3) =', opts:['1', '0', '−1', '3'], a:0, why:'(x − 2)(x − 3)/(x − 3) = x − 2 → 1.'},
  {q:'On substituting, a limit gives 0/0. This means', opts:['simplify first', 'the limit is 0', 'the limit does not exist', 'the limit is 1'], a:0, why:'0/0 is an indeterminate form: factorise or rationalise.'},
  {q:'lim<sub>x→2</sub> (x⁵ − 32)/(x − 2) =', opts:['80', '16', '32', '40'], a:0, why:'n·aⁿ⁻¹ = 5 × 2⁴ = 80.'},
  {q:'lim<sub>x→1</sub> (x⁸ − 1)/(x⁴ − 1) =', opts:['2', '1/2', '4', '0'], a:0, why:'8/4 = 2.'},
  {q:'lim<sub>x→a</sub> (xⁿ − aⁿ)/(x − a) =', opts:['naⁿ⁻¹', 'aⁿ', 'nxⁿ⁻¹', 'naⁿ'], a:0, why:'The standard limit.'},
  {q:'lim<sub>x→0</sub> (e³ˣ − 1)/x =', opts:['3', '1/3', '1', 'e³'], a:0, why:'3 · (e³ˣ − 1)/(3x) → 3.'},
  {q:'lim<sub>x→0</sub> (2ˣ − 1)/x =', opts:['log 2', '2', '1', 'log 2 / 2'], a:0, why:'(aˣ − 1)/x → log a (natural log).'},
  {q:'lim<sub>x→0</sub> (1 + x)<sup>1/x</sup> =', opts:['e', '1', '∞', '0'], a:0, why:'The definition of e.'},
  {q:'₹1 at 10% compounded continuously for a year becomes', type:'Bridge to Class 11 Ch 13', opts:['₹e<sup>0.1</sup> ≈ ₹1.1052', '₹1.10', '₹1.1047', '₹e'], a:0, why:'(1 + 0.1/n)ⁿ → e<sup>0.1</sup> = 1.10517. Monthly would give 1.10471.'},
  {q:'lim<sub>x→0</sub> log(1 + 5x)/x =', opts:['5', '1/5', '1', 'log 5'], a:0, why:'5 · log(1 + 5x)/(5x) → 5.'},
  {q:'lim<sub>x→∞</sub> (3x² + 1)/(x² − 4) =', opts:['3', '−1/4', '0', '∞'], a:0, why:'Ratio of the leading coefficients.'},
  {q:'Average cost (2000 + 25q)/q as q → ∞ tends to', opts:['₹25', '₹0', '₹2,025', '∞'], a:0, why:'2000/q → 0.'},
  {q:'f is continuous at a if', opts:['LHL = RHL = f(a)', 'f(a) is defined', 'LHL = RHL', 'f(a) = 0'], a:0, why:'All three checks together.'},
  {q:'Which function is continuous everywhere?', opts:['x² − 3x + 2', '1/x', '[x]', '|x|/x'], a:0, why:'Polynomials never break.'},
  {q:'f(x) = (x² − 1)/(x − 1) for x ≠ 1 and f(1) = 3. At x = 1, f is', opts:['not continuous (limit 2 ≠ 3)', 'continuous', 'not defined', 'continuous from the left'], a:0, why:'The limit is 2 but f(1) = 3: a wrong value.'},
  {q:'|x| at x = 0 is', opts:['continuous (a corner, not a break)', 'not continuous', 'undefined', 'a jump'], a:0, why:'LHL = RHL = f(0) = 0.'},
  {q:'Income tax with marginal relief at ₹12 lakh is', type:'Bridge to Class 11 Ch 14', opts:['continuous', 'a jump of ₹60,000', 'undefined at ₹12 lakh', 'a step function'], a:0, why:'Relief caps the tax at the income above ₹12 lakh, so the tax starts from 0 without a jump.'},
  {q:'f(x) = kx + 1 (x ≤ 2), 3x − 1 (x > 2) is continuous at 2. k =', opts:['2', '3/2', '1', '5/2'], a:0, why:'LHL = f(2) = 2k + 1 and RHL = 3(2) − 1 = 5, so 2k + 1 = 5 and k = 2.'},
  {q:'f(x) = (x² − 9)/(x − 3) (x ≠ 3), k (x = 3) is continuous. k =', opts:['6', '3', '0', '9'], a:0, why:'The limit is 3 + 3 = 6.'},
  {q:'f(x) = ax + b (x < 1), 4 (x = 1), 2x + 2 (x > 1) is continuous at 1. Then', opts:['a + b = 4', 'a = 2, b = 2', 'a = 4', 'b = 4'], a:0, why:'One condition: LHL = a + b = 4. a and b are not fixed.'},
  {q:'B(u) = 4u (u ≤ 100), 6u + k (u > 100). For no jump at 100, k =', opts:['−200', '200', '−100', '0'], a:0, why:'400 = 600 + k.'},
  {q:'f(x) = 1/(x² − 4) is discontinuous at', opts:['x = −2 and 2', 'x = 4', 'x = 0', 'nowhere'], a:0, why:'x² − 4 = 0 at ±2.'},
  {q:'[x] is discontinuous at', opts:['every integer', 'x = 0 only', 'no point', 'every real number'], a:0, why:'It jumps by 1 at each integer.'},
  {q:'Parking costs ₹20 per started hour. The charge function is discontinuous at', opts:['t = 1, 2, 3, … hours', 't = 0 only', 'no time', 'every half hour'], a:0, why:'It steps up at each whole hour.'},
  {q:'The derivative of x² at x = 4 from first principles is', opts:['8', '16', '4', '2'], a:0, why:'[(4 + h)² − 16]/h = 8 + h → 8.'},
  {q:'f′(a) is defined as', opts:['lim<sub>h→0</sub> [f(a + h) − f(a)]/h', '[f(a + 1) − f(a)]', 'f(a)/a', 'lim<sub>h→0</sub> f(a + h)'], a:0, why:'The slope of the chord as h → 0.'},
  {q:'C(q) = q² + 10q + 200. The marginal cost at q = 5 is', opts:['₹20', '₹275', '₹15', '₹55'], a:0, why:'C′(q) = 2q + 10 = 20.'},
  {q:'Profit is highest where', type:'Bridge to Class 12 Ch 3', opts:['MR = MC', 'MR = 0', 'AC is lowest', 'revenue is highest'], a:0, why:'There the slope of the profit curve, π′ = MR − MC, is 0.'},
  {q:'A: lim<sub>x→1</sub> (x² − 1)/(x − 1) = 2.<br>R: f(1) is not defined.', type:'Assertion–Reason', opts:ARO, a:1, why:'Both are true, but the missing value does not explain the limit; the cancellation does.'},
  {q:'A: [x] is continuous at x = 1.5.<br>R: [x] is constant (= 1) on 1 ≤ x < 2.', type:'Assertion–Reason', opts:ARO, a:0, why:'Near 1.5 the function is the constant 1, so it is continuous there, because of R.'},
  {q:'A: lim<sub>x→0</sub> (e⁵ˣ − 1)/x = 1/5.<br>R: lim<sub>x→0</sub> (eˣ − 1)/x = 1.', type:'Assertion–Reason', opts:ARO, a:3, why:'The limit is 5, not 1/5. R is true.'},
  {q:'A: the bill 3u (u ≤ 100), 300 + 5(u − 100) (u > 100) is continuous at 100 units.<br>R: the rate per unit is the same on both sides of 100.', type:'Assertion–Reason', opts:ARO, a:2, why:'LHL = RHL = 300, so A is true. The rate jumps from ₹3 to ₹5, so R is false.'},
  {q:'A: (x − 3)/(2x + 1) never takes the value 1/2.<br>R: lim<sub>x→∞</sub> (x − 3)/(2x + 1) = 1/2.', type:'Assertion–Reason', opts:ARO, a:1, why:'Both true: (x − 3)/(2x + 1) = 1/2 would need −6 = 1. But a limit at ∞ can be reached by some functions, so R does not explain A.'}];
const READY = [
  {s:'approach', q:'f(x) = (x² − 1)/(x − 1). Near x = 1, f(x) is close to', opts:['2', '1', '0', 'nothing: f(1) is undefined'], a:0, why:'For x ≠ 1, f(x) = x + 1 → 2.'},
  {s:'sides', q:'For x just below 2, [x] equals', opts:['1', '2', '1.9', '0'], a:0, why:'[1.99] = 1.'},
  {s:'sides', q:'|x|/x for x < 0 equals', opts:['−1', '1', '0', 'x'], a:0, why:'|x| = −x when x < 0.'},
  {s:'algebra', q:'lim<sub>x→2</sub> (x² + 3x) =', opts:['10', '7', '4', '6'], a:0, why:'4 + 6 = 10.'},
  {s:'zero', q:'x² − 9 factorises as', opts:['(x − 3)(x + 3)', '(x − 3)²', '(x − 9)(x + 1)', 'x(x − 9)'], a:0, why:'a² − b² = (a − b)(a + b).'},
  {s:'zero', q:'(√5 − 2)(√5 + 2) =', opts:['1', '3', '√5', '21'], a:0, why:'5 − 4 = 1: the conjugate trick.'},
  {s:'power', q:'x³ − 8 = (x − 2)(…). The bracket is', opts:['x² + 2x + 4', 'x² − 2x + 4', 'x² + 4', '(x + 2)²'], a:0, why:'a³ − b³ = (a − b)(a² + ab + b²).'},
  {s:'expo', q:'e ≈', opts:['2.718', '3.142', '1.414', '2.000'], a:0, why:'e = 2.71828…'},
  {s:'longrun', q:'As x gets very large, 5/x gets close to', opts:['0', '5', '1', '∞'], a:0, why:'5/1,000,000 = 0.000005.'},
  {s:'cont', q:'Which graph can be drawn without lifting the pen?', opts:['y = x² − 1', 'y = 1/x', 'y = [x]', 'y = |x|/x'], a:0, why:'The other three break at 0 or at integers.'},
  {s:'findk', q:'If 2k + 3 = 9, then k =', opts:['3', '6', '4.5', '12'], a:0, why:'2k = 6.'},
  {s:'breaks', q:'1/(x − 4) is undefined at', opts:['x = 4', 'x = 0', 'x = −4', 'nowhere'], a:0, why:'Division by 0 at x = 4.'},
  {s:'deriv', q:'The slope of the line through (2, 4) and (3, 9) is', opts:['5', '1', '13', '4'], a:0, why:'(9 − 4)/(3 − 2) = 5.'}].map(mixQ);

setupFoundation({id:'fnd06', ready:READY, groups:[
  ['Begin', [['start', 'Start here']]],
  ['Limits', [['approach', 'Approaching a value'], ['sides', 'Left & right limits'], ['algebra', 'Algebra of limits'], ['zero', '0/0: factorise & rationalise'], ['power', 'The (xⁿ − aⁿ)/(x − a) limit'], ['expo', 'e, aˣ, log & compounding'], ['longrun', 'The long run (x → ∞)']]],
  ['Continuity', [['cont', 'Continuity: three checks'], ['findk', 'Find k: join the pieces'], ['breaks', 'Where does it break?'], ['deriv', 'From limit to derivative']]],
  ['Bridge', [['bridge', 'Where it is used']]],
  ['Practice', [['ex', 'Exam questions'], ['quiz', 'Quiz'], ['sheet', 'Formula sheet & traps']]]]});
