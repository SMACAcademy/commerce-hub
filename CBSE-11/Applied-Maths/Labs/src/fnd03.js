/* ================= Foundation lab F3 · Coordinate Plane, Lines & Inequalities =================
   For Class 11 Ch 15 (straight lines, and the coordinate toolkit its case studies use), Ch 16 (distance → circles),
   Ch 12 (regression lines), Class 12 Ch 1 (numerical inequalities), Ch 8 (trend lines) and Ch 10 (linear programming:
   half-planes, feasible regions, corner points); Economics: budget line, cost lines, demand and supply, equilibrium.
   Built on kit.js + fnd.js + xb.js.
   Every dropdown example, drill item and exam question carries k (its kind), d (the data exactly as printed) and res
   (the claimed results); tests/testF03.py recomputes every result from d with exact fractions, checks the numbers of d
   appear in the question and the result appears in the last step. */
const mixQ = t => { const o = shuffle(t.opts.map((x, i) => [x, i])); return {...t, opts:o.map(x => x[0]), a:o.findIndex(x => x[1] === t.a)}; };
const tryM = t => tryIt(mixQ(t));
const RF = LAB.render, AF = LAB.after;
XBTAG.Core = 'Core skills';
const stat = (label, val, cls = '') => `<div class="stat ${cls}"><span>${label}</span><b>${val}</b></div>`;
const I = (t, tag, k, d, res, q, steps, biz) => ({t, tag, k, d, res, q, steps, biz});

/* ---------- numbers, points and lines printed the book's way ---------- */
const nn = x => fr(x);                                          // −3, 13/2, 1,200
const frP = x => { const t = fr(x); return t.includes('/') ? '(' + t + ')' : t; };   // (2/3) before a letter
const pt = (x, y) => `(${fr(x)}, ${fr(y)})`;
const PT = p => pt(p[0], p[1]);
const niceV = v => { const f = toFrac(v, 400); return Math.abs(f.n / f.d - v) < 1e-9 ? v : Math.round(v * 100) / 100; };   // exact fraction when small, else 2 d.p.
const gcdI = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b){ [a, b] = [b, a % b]; } return a; };
const lcmI = (a, b) => a / (gcdI(a, b) || 1) * b;
const rootTxt = n => { const [k, m] = surd(n); return m === 1 ? fmt(k, 0) : `${k === 1 ? '' : k}√${m}`; };
const sq = x => x * x;
/* A x + B y + C = 0 with rational A, B, C → whole numbers, no common factor, first of A, B positive */
function intL(L){
  let den = 1; L.forEach(v => { const f = toFrac(v, 1e6); den = lcmI(den, f ? f.d : 1); });
  let I_ = L.map(v => Math.round(v * den)); const g = I_.reduce((g, v) => v ? gcdI(g, v) : g, 0) || 1; I_ = I_.map(v => v / g);
  const s = I_[0] ? Math.sign(I_[0]) : Math.sign(I_[1]) || 1; return I_.map(v => v * s + 0);
}
/* "a x + b y + c" with zero terms dropped (whole-number coefficients) */
function lin2(a, b, c, vx = 'x', vy = 'y'){
  let s = '';
  const add = (k, v) => { if (!k) return; const ak = Math.abs(k), body = (ak === 1 && v ? '' : fmt(ak, 4)) + v; s += s ? (k < 0 ? ' − ' : ' + ') + body : (k < 0 ? M : '') + body; };
  add(a, vx); add(b, vy); add(c, ''); return s || '0';
}
const eqG = (L, vx = 'x', vy = 'y') => { const J = intL(L); return lin2(J[0], J[1], J[2], vx, vy) + ' = 0'; };
/* y = mx + c */
function eqY(m, c, vx = 'x', vy = 'y'){
  let s = m ? (m < 0 ? M : '') + (Math.abs(m) === 1 ? '' : frP(Math.abs(m))) + vx : '';
  if (c || !s) s += s ? (c < 0 ? ' − ' : ' + ') + fr(Math.abs(c)) : fr(c);
  return `${vy} = ${s}`;
}
const slopeOf = L => L[1] ? -L[0] / L[1] : NaN;              // NaN = vertical
const onL = (L, p) => Math.abs(L[0] * p[0] + L[1] * p[1] + L[2]) < 1e-9;
function meetL(L1, L2){ const D = L1[0] * L2[1] - L2[0] * L1[1]; if (Math.abs(D) < 1e-12) return null; return [(L1[1] * L2[2] - L2[1] * L1[2]) / D, (L2[0] * L1[2] - L1[0] * L2[2]) / D]; }
const lineThrough = (A, B) => [B[1] - A[1], A[0] - B[0], (B[0] - A[0]) * A[1] - (B[1] - A[1]) * A[0]];
const WHERE = p => p[0] === 0 && p[1] === 0 ? 'origin' : p[1] === 0 ? 'x-axis' : p[0] === 0 ? 'y-axis' : p[0] > 0 ? (p[1] > 0 ? 'I' : 'IV') : (p[1] > 0 ? 'II' : 'III');
const WHERE_TXT = {I:'Quadrant I (+, +)', II:'Quadrant II (−, +)', III:'Quadrant III (−, −)', IV:'Quadrant IV (+, −)', 'x-axis':'on the x-axis', 'y-axis':'on the y-axis', origin:'the origin'};
/* answer checkers */
const chkWhere = w => v => { const s = String(v).trim().toLowerCase().replace(/quadrant|\s|\./g, ''); if (!s) return 'blank';
  const map = {i:'I', 1:'I', first:'I', '1st':'I', ii:'II', 2:'II', second:'II', '2nd':'II', iii:'III', 3:'III', third:'III', '3rd':'III', iv:'IV', 4:'IV', fourth:'IV', '4th':'IV', 'x-axis':'x-axis', xaxis:'x-axis', 'y-axis':'y-axis', yaxis:'y-axis', origin:'origin', o:'origin'};
  return map[s] === w ? 'ok' : 'no'; };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const neg = /not|no\b|non|in(feasible)|outside/.test(s), y = /^(y|yes|true|collinear|parallel|perpendicular|feasible|inside|in\b)/.test(s) && !neg, n = neg || /^(n\b|no\b|false|neither)/.test(s); if (!y && !n) return 'no'; return y === yes ? 'ok' : 'no'; };
const chkWord = (words, bad = []) => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; return words.some(w => s.includes(w)) && !bad.some(w => s.includes(w)) ? 'ok' : 'no'; };
const chkLine = (L, vars = ['x', 'y']) => chkEq(lineT(...L), vars.map(v => v.toLowerCase()));
const chkLines = (Ls, vars = ['x', 'y']) => v => { const parts = String(v).split(/;|\bor\b|\band\b/i).map(s => s.trim()).filter(Boolean); if (!parts.length) return 'blank'; if (parts.length !== Ls.length) return 'no';
  const left = Ls.slice(); for (const p of parts){ const j = left.findIndex(L => chkLine(L, vars)(p) === 'ok'); if (j < 0) return 'no'; left.splice(j, 1); } return 'ok'; };
const PH = {pt:'e.g. (3, −2)', line:'e.g. 2x − 3y + 6 = 0', num:'a number or a/b', int:'e.g. (−1, 13/2]', set:'e.g. {1, 2, 3}', yn:'yes or no'};

/* ---------- graph windows with equal units on both axes (so perpendicular lines look perpendicular) ---------- */
const GW = 520, GH = 380, GPAD = 26, ASP = (GW - 2 * GPAD) / (GH - 2 * GPAD);
function winEq(pts, pad = 1.5, origin = true){
  const xs = pts.map(p => p[0]).concat(origin ? [0] : []), ys = pts.map(p => p[1]).concat(origin ? [0] : []);
  let x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  const w = x1 - x0, h = y1 - y0;
  if (w / h > ASP){ const nh = w / ASP, c = (y0 + y1) / 2; y0 = c - nh / 2; y1 = c + nh / 2; } else { const nw = h * ASP, c = (x0 + x1) / 2; x0 = c - nw / 2; x1 = c + nw / 2; }
  return {x0, x1, y0, y1};
}
const tickOf = (lo, hi) => { const t = niceTicks(lo, hi, 7); return t.length > 1 ? t[1] - t[0] : (hi - lo) / 4; };
const planeW = (w, id) => { const s = Math.max(tickOf(w.x0, w.x1), tickOf(w.y0, w.y1)); return plane({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id, W:GW, H:GH, step:s, stepY:s}); };
const planeU = (w, id) => plane({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id, W:GW, H:GH, pad:44, step:tickOf(w.x0, w.x1), stepY:tickOf(w.y0, w.y1)});   // unequal units (money charts)
/* draw a whole line A x + B y + C = 0 inside the window */
function drawL(P, w, L, color, wd = 2.6, dash){
  if (Math.abs(L[1]) > 1e-12) P.seg(w.x0, (-L[2] - L[0] * w.x0) / L[1], w.x1, (-L[2] - L[0] * w.x1) / L[1], color, wd, dash);
  else P.seg(-L[2] / L[0], w.y0, -L[2] / L[0], w.y1, color, wd, dash);
}
const svgAdd = (P, aria, extra) => P.svg(aria).replace('</svg>', extra + '</svg>');
const poly = (P, pts, fill, op = 0.18, stroke = 'none') => `<polygon points="${pts.map(p => P.X(p[0]).toFixed(1) + ',' + P.Y(p[1]).toFixed(1)).join(' ')}" style="fill:${fill};fill-opacity:${op};stroke:${stroke};stroke-width:2"/>`;
const arrowL = (P, a, b, color, lab, wd = 3) => `<line x1="${P.X(a[0])}" y1="${P.Y(a[1])}" x2="${P.X(b[0])}" y2="${P.Y(b[1])}" style="stroke:${color};stroke-width:${wd}"/>` + (lab ? `<text x="${(P.X(a[0]) + P.X(b[0])) / 2 + 6}" y="${(P.Y(a[1]) + P.Y(b[1])) / 2 - 6}" style="fill:${color};font-weight:700">${lab}</text>` : '');
const sceneBox = pre => `<div class="scene"><div id="${pre}G"></div><div id="${pre}R"></div></div>`;
const lerp = (a, b, t) => a + (b - a) * t;
const seg01 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));   // stage progress inside [a, b] of t
const num = (id, v, lo, hi, step = 1, lab = id) => `<label>${lab} <input type="number" id="${id}" value="${v}" min="${lo}" max="${hi}" step="${step}" style="width:70px"></label>`;
const rng = (id, v, lo, hi, step, lab) => `<label>${lab} <input type="range" id="${id}" min="${lo}" max="${hi}" step="${step}" value="${v}"><span class="val" id="${id}v"></span></label>`;
const vOf = id => +($('#' + id) || {value:0}).value;
const setV = (id, v) => { const e = $('#' + id); if (e) e.value = v; };

/* =========================================================================================
   0 · START
   ========================================================================================= */
RF.start = () => `
<section class="panel">
 <div class="eyebrow">Foundation lab · Class 11 Ch 12, 15, 16 · Class 12 Ch 1, 8, 10 · Economics (budget line, cost, demand & supply)</div>
 <h2>Draw it, and the algebra explains itself</h2>
 <p class="lede">Two numbers (x, y) fix a point; one linear equation fixes a line; one inequality fixes a whole half of the plane. Almost every graph in commerce (cost, revenue, demand, supply, a budget, a production plan) is built from these three. Three real moments where this matters:</p>
 <div class="story">
  <div><span class="k">CLASS 11 · CH 15</span><b>Meera knows 1,200 tickets sell at ₹400 and 900 at ₹450.</b><span> Two points fix one line: the demand line q = −6p + 3600. Its slope says each ₹1 rise in price loses 6 tickets.</span><span class="note">Tools: Sections 5 and 7 (slope, forms of a line).</span></div>
  <div><span class="k">BUSINESS · BREAK-EVEN</span><b>Cost C = 50x + 2000, revenue R = 100x.</b><span> Where do the two lines meet? At x = 40 units. Below 40 the cost line is above the revenue line (a loss); above 40 it is below (a profit).</span><span class="note">Tool: Section 9 (where lines meet).</span></div>
  <div><span class="k">CLASS 12 · CH 10</span><b>A bakery has 5 kg flour and 1 kg fat.</b><span> Each limit is an inequality (2x + y ≤ 50, x + 2y ≤ 40); together they cut out a feasible region, and the best plan sits at a corner: 20 cakes A, 10 cakes B, profit ₹1,100.</span><span class="note">Tools: Sections 10 to 12 (inequalities, half-planes, regions).</span></div>
 </div>
 ${bigIdea('A <b>point</b> is a pair (x, y). A <b>line</b> is every point that satisfies one linear equation Ax + By + C = 0; its <b>slope</b> is the rate of change (₹ per unit, units per month). An <b>inequality</b> Ax + By ≤ C keeps one side of its line. Commerce reads them as: cost and revenue lines, a demand line, a budget line, and the region of plans you can afford.')}
</section>
<section class="panel"><h3>How this lab works</h3><ol class="clean" style="list-style:decimal">
 <li>Every section has an <b>animation</b>: press ▶ Play (or drag the slider) and watch the idea happen, or change the numbers yourself.</li>
 <li>Under it, an <b>example dropdown</b>: book examples, core skills, <b>commerce scenarios</b>, exam-style questions and new generated ones. Pick one; it loads into the animation and its solution opens one step at a time.</li>
 <li>Answer the <b>Try it</b> questions before you look, then do the endless <b>drill</b> (a streak of 5 puts a ★ in the menu).</li>
 <li>Finish with the <b>Exam questions</b> and the <b>Quiz</b>. Section 13 shows where each tool is used in your chapters.</li></ol></section>
<section class="panel"><h3>Readiness check: where should you start?</h3>${readyBox()}</section>
<section class="panel"><h3>Your progress</h3><p class="note">Saved in this browser. Click a card to open the section.</p>${progressCards()}</section>`;

/* ---------- worked-solution builders: data → {res, steps} (the same builders feed dropdowns, drills and exam questions) ---------- */
const pn = x => x < 0 ? `(${fr(x)})` : fr(x);                    // (−3) inside a sum
const dTxt = d2 => { const r = rootTxt(d2); return r.includes('√') ? `${r} ≈ ${fmt(Math.sqrt(d2), 2)}` : r; };
const BLD = {
  pt: d => { const w = d.pts.map(p => WHERE(p)); return {res:{where:w}, steps:['Read the signs: (+, +) is Quadrant I, (−, +) II, (−, −) III, (+, −) IV. A zero coordinate puts the point on an axis.',
    ...d.pts.map((p, i) => `${p[2] || 'P'}${PT(p)}: ${WHERE_TXT[w[i]]}.`)]}; },
  refl: d => { const [x, y] = d.P, Q = d.over === 'x' ? [x, -y] : d.over === 'y' ? [-x, y] : [-x, -y];
    return {res:{Q}, steps:[d.over === 'x' ? 'In the x-axis (a mirror lying along the x-axis) x stays and y changes sign: (x, y) → (x, −y).' : d.over === 'y' ? 'In the y-axis x changes sign and y stays: (x, y) → (−x, y).' : 'In the origin both signs change: (x, y) → (−x, −y).', `${PT(d.P)} → ${PT(Q)}.`]}; },
  axk: d => { const k = -d.c[1] / d.c[0], v = 0, P = d.axis === 'y' ? [v, d.o] : [d.o, v];
    return {res:{k, P}, steps:[`A point on the ${d.axis}-axis has ${d.axis === 'y' ? 'x' : 'y'}-coordinate 0.`, `${lin2(d.c[0], 0, d.c[1], 'k')} = 0 ⇒ k = ${fr(k)}.`, `The point is ${PT(P)}.`]}; },
  dist: d => { const [A, B] = [d.A, d.B], dx = B[0] - A[0], dy = B[1] - A[1], d2 = dx * dx + dy * dy;
    return {res:{d2, d:Math.sqrt(d2)}, steps:[`x₂ − x₁ = ${fr(B[0])} − ${pn(A[0])} = ${fr(dx)}; y₂ − y₁ = ${fr(B[1])} − ${pn(A[1])} = ${fr(dy)}.`, `d² = ${pn(dx)}² + ${pn(dy)}² = ${fr(dx * dx)} + ${fr(dy * dy)} = ${fr(d2)}.`, `d = √${fr(d2)} = ${dTxt(d2)}.`]}; },
  tri: d => { const [A, B, C] = [d.A, d.B, d.C], s = [[A, B, 'AB'], [B, C, 'BC'], [C, A, 'CA']].map(([P, Q, n]) => [n, sq(Q[0] - P[0]) + sq(Q[1] - P[1])]);
    const v = s.map(x => x[1]), o = v.slice().sort((a, b) => a - b), L = o.map(Math.sqrt);
    let type; if (Math.abs(L[0] + L[1] - L[2]) < 1e-9) type = 'collinear';
    else { const right = o[0] + o[1] === o[2], iso = o[0] === o[1] || o[1] === o[2], eq = o[0] === o[2]; type = eq ? 'equilateral' : right && iso ? 'right isosceles' : right ? 'right-angled' : iso ? 'isosceles' : 'scalene'; }
    return {res:{s2:v, type}, steps:[s.map(([n, x]) => `${n}² = ${fr(x)} (${n} = ${dTxt(x)})`).join('; ') + '.',
      type === 'collinear' ? `The two shorter sides add up to the longest: ${dTxt(o[0])} + ${dTxt(o[1])} = ${dTxt(o[2])}, so there is no triangle: the points are collinear.` :
      `Squares of the sides: ${o.map(fr).join(', ')}. ${o[0] + o[1] === o[2] ? `${fr(o[0])} + ${fr(o[1])} = ${fr(o[2])}: Pythagoras holds, so there is a right angle.` : `${fr(o[0])} + ${fr(o[1])} ≠ ${fr(o[2])}: no right angle.`} ${o[0] === o[1] || o[1] === o[2] ? 'Two sides are equal.' : 'No two sides are equal.'}`]}; },
  eqd: d => { const [A, B] = [d.A, d.B], ax = d.axis;   // P(t, 0) or (0, t): PA² = PB²
    const i = ax === 'x' ? 0 : 1, j = 1 - i, t = (sq(B[i]) + sq(B[j]) - sq(A[i]) - sq(A[j])) / (2 * (B[i] - A[i])), P = ax === 'x' ? [t, 0] : [0, t], v = ax === 'x' ? 'x' : 'y';
    return {res:{P}, steps:[`Let P = ${ax === 'x' ? '(x, 0)' : '(0, y)'}. PA = PB ⇒ PA² = PB².`, `(${v} − ${pn(A[i])})² + ${pn(A[j])}² = (${v} − ${pn(B[i])})² + ${pn(B[j])}².`, `The ${v}² terms cancel: ${fr(-2 * A[i])}${v} + ${fr(sq(A[i]) + sq(A[j]))} = ${fr(-2 * B[i])}${v} + ${fr(sq(B[i]) + sq(B[j]))} ⇒ ${v} = ${fr(t)}.`,
      `Check: PA² = ${fr(sq(P[0] - A[0]) + sq(P[1] - A[1]))} = PB² = ${fr(sq(P[0] - B[0]) + sq(P[1] - B[1]))} ✓`]}; },
  dk: d => { const [A, B] = [d.A, d.B], u = A[0] == null || B[0] == null ? 0 : 1, known = u === 0 ? Math.abs(B[1] - A[1]) : Math.abs(B[0] - A[0]), other = A[u] == null ? B[u] : A[u], r = Math.sqrt(sq(d.dist) - sq(known)), vals = [other - r, other + r].sort((a, b) => a - b), v = u === 0 ? 'x' : 'y';
    return {res:{vals}, steps:[`Square both sides: d² = ${fr(sq(d.dist))}.`, `${fr(sq(known))} + (${v} − ${pn(other)})² = ${fr(sq(d.dist))} ⇒ (${v} − ${pn(other)})² = ${fr(sq(d.dist) - sq(known))}.`, `${v} − ${pn(other)} = ±${fr(r)} ⇒ ${v} = ${fr(vals[0])} or ${fr(vals[1])} (two points, one on each side).`]}; },
  near: d => { const ds = d.pts.map(p => sq(p[0] - d.S[0]) + sq(p[1] - d.S[1])), best = ds.indexOf(Math.min(...ds));
    return {res:{d2:ds, best}, steps:d.pts.map((p, i) => `${p[2]}${PT(p)}: d² = ${pn(p[0] - d.S[0])}² + ${pn(p[1] - d.S[1])}² = ${fr(ds[i])}, d = ${dTxt(ds[i])}.`)}; },
  sect: d => { const {A, B, m, n} = d, P = [(m * B[0] + n * A[0]) / (m + n), (m * B[1] + n * A[1]) / (m + n)];
    return {res:{P}, steps:[`Section formula, ratio m : n = ${m} : ${n}: P = ((m x₂ + n x₁)/(m + n), (m y₂ + n y₁)/(m + n)).`, `x = (${m} × ${pn(B[0])} + ${n} × ${pn(A[0])})/${m + n} = ${fr(m * B[0] + n * A[0])}/${m + n} = ${fr(P[0])}.`, `y = (${m} × ${pn(B[1])} + ${n} × ${pn(A[1])})/${m + n} = ${fr(m * B[1] + n * A[1])}/${m + n} = ${fr(P[1])}.`]}; },
  mid: d => { const {A, B} = d, P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    return {res:{P}, steps:['Mid-point = average of the x’s, average of the y’s.', `x = (${fr(A[0])} + ${pn(B[0])})/2 = ${fr(P[0])}; y = (${fr(A[1])} + ${pn(B[1])})/2 = ${fr(P[1])}.`]}; },
  cent: d => { const {A, B, C} = d, G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    return {res:{G}, steps:['Centroid G = (average of the three x’s, average of the three y’s); it lies two-thirds of the way down each median.', `x = (${fr(A[0])} + ${pn(B[0])} + ${pn(C[0])})/3 = ${fr(A[0] + B[0] + C[0])}/3 = ${fr(G[0])}.`, `y = (${fr(A[1])} + ${pn(B[1])} + ${pn(C[1])})/3 = ${fr(A[1] + B[1] + C[1])}/3 = ${fr(G[1])}.`]}; },
  ratio: d => { const {A, B} = d; let r, P;
    if (d.axis){ const i = d.axis === 'x' ? 1 : 0; r = -A[i] / B[i]; P = [(r * B[0] + A[0]) / (r + 1), (r * B[1] + A[1]) / (r + 1)]; }
    else { P = d.P; const i = B[0] !== A[0] ? 0 : 1; r = (P[i] - A[i]) / (B[i] - P[i]); }
    const f = toFrac(r, 1000), m = f.n, n = f.d;
    return {res:{m, n, P}, steps:[`Let the ratio be k : 1, so the point is ((k x₂ + x₁)/(k + 1), (k y₂ + y₁)/(k + 1)).`,
      d.axis ? `On the ${d.axis}-axis the ${d.axis === 'x' ? 'y' : 'x'}-coordinate is 0: k × ${pn(B[d.axis === 'x' ? 1 : 0])} + ${pn(A[d.axis === 'x' ? 1 : 0])} = 0 ⇒ k = ${fr(r)}.` : `Use one coordinate of P: (k × ${pn(B[B[0] !== A[0] ? 0 : 1])} + ${pn(A[B[0] !== A[0] ? 0 : 1])})/(k + 1) = ${fr(P[B[0] !== A[0] ? 0 : 1])} ⇒ k = ${fr(r)}.`,
      `k = ${fr(r)} > 0, so the division is internal, in the ratio ${m} : ${n}${d.axis ? `, at ${PT(P)}` : ''}.`]}; },
  midrev: d => { const {A, M} = d, B = [2 * M[0] - A[0], 2 * M[1] - A[1]];
    return {res:{B}, steps:[`M is the mid-point: (x₁ + x₂)/2 = ${fr(M[0])} and (y₁ + y₂)/2 = ${fr(M[1])}.`, `x₂ = 2 × ${pn(M[0])} − ${pn(A[0])} = ${fr(B[0])}; y₂ = 2 × ${pn(M[1])} − ${pn(A[1])} = ${fr(B[1])}.`]}; },
  fourth: d => { const {A, B, C} = d, D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]];
    return {res:{D}, steps:['The diagonals of a parallelogram bisect each other: mid-point of AC = mid-point of BD.', `So A + C = B + D: D = (${fr(A[0])} + ${pn(C[0])} − ${pn(B[0])}, ${fr(A[1])} + ${pn(C[1])} − ${pn(B[1])}) = ${PT(D)}.`, `Check: mid-point of AC = ${pt((A[0] + C[0]) / 2, (A[1] + C[1]) / 2)} = mid-point of BD ✓`]}; },
  area: d => { const p = d.pts, n = p.length; let s = 0; const terms = [];
    for (let i = 0; i < n; i++){ const a = p[i], b = p[(i + 1) % n], t = a[0] * b[1] - b[0] * a[1]; s += t; terms.push(`${pn(a[0])}·${pn(b[1])} − ${pn(b[0])}·${pn(a[1])} = ${fr(t)}`); }
    const area = Math.abs(s) / 2;
    return {res:{area, col:n === 3 && area === 0}, steps:[n === 3 ? 'Area = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|.' : 'Shoelace: take the vertices in order round the figure; area = ½ |Σ (xᵢ yᵢ₊₁ − xᵢ₊₁ yᵢ)|.',
      n === 3 ? `= ½ |${pn(p[0][0])}(${fr(p[1][1])} − ${pn(p[2][1])}) + ${pn(p[1][0])}(${fr(p[2][1])} − ${pn(p[0][1])}) + ${pn(p[2][0])}(${fr(p[0][1])} − ${pn(p[1][1])})|` : terms.join('; '),
      `= ½ |${fr(s)}| = ${fr(area)}${area === 0 && n === 3 ? ': zero area, so the points are collinear' : ''}.`]}; },
  colk: d => { // pts with one null coordinate (the unknown k); area expression is linear in k
    const f = k => { const p = d.pts.map(q => q.map(v => v == null ? k : v)); return p[0][0] * (p[1][1] - p[2][1]) + p[1][0] * (p[2][1] - p[0][1]) + p[2][0] * (p[0][1] - p[1][1]); };
    const c0 = f(0), c1 = f(1) - c0, k = -c0 / c1, show = d.pts.map(q => `(${q.map(v => v == null ? 'k' : fr(v)).join(', ')})`).join(', ');
    return {res:{k}, steps:[`Collinear ⇔ the "triangle" ${show} has zero area: x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂) = 0.`, `Expanding: ${lin2(c1, 0, c0, 'k')} = 0.`, `k = ${fr(k)}.`]}; }
};
const mk = (t, tag, k, d, q, ans, biz, pre = [], post = []) => { const b = BLD[k](d); return I(t, tag, k, d, b.res, q, (pre || []).concat(b.steps, post || [], [`Answer: <b>${ans(b.res)}</b>`]), biz); };

/* =========================================================================================
   1 · POINTS & QUADRANTS
   ========================================================================================= */
const PL_ITEMS = () => [
  mk('Quadrants of A(3, 4), B(−2, 5), C(−3, −1), D(4, −2)', 'Core', 'pt', {pts:[[3, 4, 'A'], [-2, 5, 'B'], [-3, -1, 'C'], [4, -2, 'D']]}, 'In which quadrant does each point lie: A(3, 4), B(−2, 5), C(−3, −1), D(4, −2)?', r => 'A: I, B: II, C: III, D: IV'),
  mk('On an axis: P(0, 5), Q(−3, 0), O(0, 0)', 'Core', 'pt', {pts:[[0, 5, 'P'], [-3, 0, 'Q'], [0, 0, 'O']]}, 'Where do P(0, 5), Q(−3, 0) and O(0, 0) lie?', r => 'P on the y-axis, Q on the x-axis, O is the origin'),
  mk('Abscissa and ordinate of (−7, 2)', 'Core', 'pt', {pts:[[-7, 2, 'R']]}, 'Write the abscissa and the ordinate of R(−7, 2), and its quadrant.', r => 'abscissa −7, ordinate 2; Quadrant II', null, ['The abscissa is the x-coordinate (−7); the ordinate is the y-coordinate (2).']),
  mk('Which quadrant: (−2.5, −0.5)?', 'Core', 'pt', {pts:[[-2.5, -0.5, 'S']]}, 'In which quadrant is S(−2.5, −0.5)?', r => 'Quadrant III'),
  mk('Reflect (3, −5) in the x-axis', 'Core', 'refl', {P:[3, -5], over:'x'}, 'Find the image of P(3, −5) in the x-axis.', r => PT(r.Q)),
  mk('Reflect (3, −5) in the y-axis', 'Core', 'refl', {P:[3, -5], over:'y'}, 'Find the image of P(3, −5) in the y-axis.', r => PT(r.Q)),
  mk('Reflect (−4, 2) in the origin', 'Core', 'refl', {P:[-4, 2], over:'o'}, 'Find the image of P(−4, 2) in the origin.', r => PT(r.Q)),
  mk('(k − 2, 5) lies on the y-axis', 'Exam', 'axk', {c:[1, -2], o:5, axis:'y'}, 'The point (k − 2, 5) lies on the y-axis. Find k.', r => 'k = ' + fr(r.k)),
  mk('(3, 2k + 6) lies on the x-axis', 'Exam', 'axk', {c:[2, 6], o:3, axis:'x'}, 'The point (3, 2k + 6) lies on the x-axis. Find k and the point.', r => `k = ${fr(r.k)}; the point is ${PT(r.P)}`),
  mk('Profit chart: loss months sit below the x-axis', 'Commerce', 'pt', {pts:[[1, -2, 'Jan'], [2, -0.5, 'Feb'], [3, 1.5, 'Mar'], [4, 3, 'Apr']]}, 'A shop plots (month, profit in ₹ lakh): Jan (1, −2), Feb (2, −0.5), Mar (3, 1.5), Apr (4, 3). In which quadrants are the points, and what does that say?', r => 'Jan, Feb in Quadrant IV (losses); Mar, Apr in Quadrant I (profits)',
    'On a profit chart the x-axis is "break-even": points below it (Quadrant IV, month positive, profit negative) are loss months. The shop moved from loss to profit between February and March.'),
  mk('Store map: three shops around the warehouse', 'Commerce', 'pt', {pts:[[-4, 3, 'NW shop'], [-2, -5, 'SW shop'], [6, -3, 'SE shop']]}, 'A delivery map puts the warehouse at the origin (x east, y north, km). Shops: NW (−4, 3), SW (−2, −5), SE (6, −3). Which quadrant is each shop in?', r => 'NW in II, SW in III, SE in IV',
    'Delivery firms split a city into zones by quadrant around a hub: one van per quadrant keeps routes short. The signs alone tell you the direction (− x = west, − y = south).'),
  mk('Price and quantity live in Quadrant I', 'Commerce', 'pt', {pts:[[40, 600, 'A'], [55, 450, 'B']]}, 'A demand survey records (price ₹, quantity): A(40, 600), B(55, 450). In which quadrant are they, and why can such points never be in another quadrant?', r => 'both in Quadrant I: price and quantity cannot be negative',
    'Prices, quantities, costs and output are never negative, so economics graphs and linear programming (Section 12) work in Quadrant I only: that is what x ≥ 0, y ≥ 0 says.')];
let PLI = null, PLW = null;
function plPts(it){
  if (it.k === 'pt') return it.d.pts.map(p => [p[0], p[1], p[2] || 'P']);
  if (it.k === 'refl') return [[it.d.P[0], it.d.P[1], 'P'], [it.res.Q[0], it.res.Q[1], 'image']];
  return [[it.res.P[0], it.res.P[1], 'P']];
}
function plScene(it, t){
  const pts = plPts(it), big = Math.max(...pts.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1]))));
  const w = big > 20 ? winEq(pts, big * 0.15) : winEq(pts.concat([[-6, -5], [6, 5]]), 1.2), P = planeW(w, 'pl'); PLW = w;
  let ex = `<g style="fill:var(--muted);font-size:13px;font-weight:600"><text x="${P.X(w.x1) - 8}" y="${P.Y(w.y1) + 18}" text-anchor="end">I (+, +)</text><text x="${P.X(w.x0) + 8}" y="${P.Y(w.y1) + 18}">II (−, +)</text><text x="${P.X(w.x0) + 8}" y="${P.Y(w.y0) - 8}">III (−, −)</text><text x="${P.X(w.x1) - 8}" y="${P.Y(w.y0) - 8}" text-anchor="end">IV (+, −)</text></g>`;
  if (it.k === 'refl'){
    const [p, q] = pts, s = seg01(t, 0, 0.35), u = seg01(t, 0.35, 1);
    if (it.d.over === 'x') ex += `<line x1="${P.X(w.x0)}" x2="${P.X(w.x1)}" y1="${P.Y(0)}" y2="${P.Y(0)}" style="stroke:var(--a2);stroke-width:4;opacity:.5"/>`;
    if (it.d.over === 'y') ex += `<line y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" x1="${P.X(0)}" x2="${P.X(0)}" style="stroke:var(--a2);stroke-width:4;opacity:.5"/>`;
    if (it.d.over === 'o') ex += `<circle cx="${P.X(0)}" cy="${P.Y(0)}" r="8" style="fill:none;stroke:var(--a2);stroke-width:3"/>`;
    if (s > 0) P.pt(p[0] * Math.min(1, s * 2), p[1] * Math.max(0, s * 2 - 1), 'var(--a1)', s >= 1 ? 'P' + PT(p) : '');
    if (u > 0){ const m = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; P.seg(p[0], p[1], m[0], m[1], 'var(--a2)', 2, '5 4'); P.pt(m[0], m[1], 'var(--a3)', u >= 1 ? 'image' + PT(q) : ''); }
  } else {
    const n = pts.length;
    pts.forEach((p, i) => { const s = seg01(t, i / n, (i + 1) / n); if (s <= 0) return;
      const x = p[0] * Math.min(1, s * 2), y = s < 0.5 ? 0 : p[1] * (s - 0.5) * 2;
      P.seg(0, 0, x, 0, 'var(--a2)', 2.4, '6 4'); if (s > 0.5) P.seg(p[0], 0, p[0], y, 'var(--a3)', 2.4, '6 4');
      P.pt(x, y, 'var(--a1)', s >= 1 ? `${p[2]}${PT(p)}` : '', x < 0 ? -8 : 8); });
  }
  $('#plG').innerHTML = svgAdd(P, 'points on the coordinate plane', ex);
  const shown = it.k === 'refl' ? pts : pts.filter((p, i) => t >= (i + 1) / pts.length - 1e-9);
  $('#plR').innerHTML = `<div class="atw"><table class="atab"><tr><th>point</th><th>x (abscissa)</th><th>y (ordinate)</th><th>where</th></tr>${shown.map(p => `<tr><td>${p[2]}</td><td>${fr(p[0])}</td><td>${fr(p[1])}</td><td>${WHERE_TXT[WHERE(p)]}</td></tr>`).join('')}</table></div>
   <p class="note">${t < 0.99 ? 'Watch: go along the x-axis first (run), then up or down (rise).' : 'x first, then y: (x, y) is an <b>ordered</b> pair, so (2, 5) and (5, 2) are different points.'}</p>`;
}
const plLoad = it => { PLI = it; playLoop('pl', 1.5 + 1.2 * plPts(it).length, t => plScene(it, t), 1); };
RF.plot = () => `
<section class="panel">${secHead('plot', 'Two perpendicular number lines turn every point into an address (x, y). The signs of x and y tell you the quadrant.')}
 ${bigIdea('A point is an <b>ordered pair</b> (x, y): x = <b>abscissa</b> (how far right, − means left), y = <b>ordinate</b> (how far up, − means down). Signs: I (+, +), II (−, +), III (−, −), IV (+, −). y = 0 puts a point on the x-axis; x = 0 on the y-axis. A mirror in the x-axis changes the sign of y; in the y-axis, of x; in the origin, of both.')}
 <div class="ctrl">${rng('plX', 3, -8, 8, 1, 'your point x')}${rng('plY', -2, -6, 6, 1, 'y')}<button class="btn small" id="plMine">Show my point</button></div>
 ${player('pl', 'walk to each point: x first, then y')}
 ${sceneBox('pl')}
 <div class="try"><span class="lbl">Game · click the grid to plot the point</span><div class="actions"><button class="btn small primary" id="plNew">New point to plot</button><span id="plMsg" class="note">Press the button, then click where the point belongs.</span></div></div>
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('pl', {items:PL_ITEMS, gen:() => drillNext('plot'), load:plLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Profit and loss charts', 'Plot (month, profit). Months are positive, so profit points sit in Quadrant I and loss points in Quadrant IV. The x-axis is the break-even line.')}
 ${bizCard('Maps and delivery zones', 'Put the hub at the origin: east/west is the sign of x, north/south the sign of y. The quadrants become four delivery zones.')}
 ${bizCard('Economics lives in Quadrant I', 'Price, quantity, cost and output are never negative, so demand, supply and budget graphs, and every linear-programming region (x ≥ 0, y ≥ 0), stay in Quadrant I.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The point (−5, 0) lies', opts:['on the x-axis', 'on the y-axis', 'in Quadrant II', 'in Quadrant III'], a:0, why:'y = 0, so it is on the x-axis, 5 units left of the origin.'})}
 ${tryM({q:'If a > 0 and b < 0, the point (b, −a) is in Quadrant', opts:['III', 'II', 'IV', 'I'], a:0, why:'b is negative and −a is negative: (−, −) is Quadrant III.'})}
 ${drillBox('plot')}
 ${traps(['(x, y) is ordered: x first. (2, 5) ≠ (5, 2).', 'A point with y = 0 is on the <b>x</b>-axis (not the y-axis).', 'A point on an axis is in no quadrant.', 'Mirror in the x-axis: <b>y</b> changes sign (the x stays).'])}</section>`;
AF.plot = () => {
  const mine = () => plLoad({k:'pt', d:{pts:[[vOf('plX'), vOf('plY'), 'P']]}, res:{}});
  ['plX', 'plY'].forEach(id => { $('#' + id).oninput = () => { $('#' + id + 'v').textContent = vOf(id); mine(); }; $('#' + id + 'v').textContent = vOf(id); });
  $('#plMine').onclick = mine;
  let target = null;
  $('#plNew').onclick = () => { target = [rnd(-5, 5), rnd(-4, 4)]; $('#plMsg').innerHTML = `Click where <b>${PT(target)}</b> belongs.`; };
  $('#plG').onclick = e => { const svg = $('#plG svg'); if (!svg || !target || !PLW) return; const r = svg.getBoundingClientRect(), w = PLW;
    const vx = (e.clientX - r.left) / r.width * GW, vy = (e.clientY - r.top) / r.height * GH;
    const x = Math.round(w.x0 + (vx - GPAD) / (GW - 2 * GPAD) * (w.x1 - w.x0)), y = Math.round(w.y1 - (vy - GPAD) / (GH - 2 * GPAD) * (w.y1 - w.y0));
    const ok = x === target[0] && y === target[1];
    plLoad({k:'pt', d:{pts:[[x, y, 'you'], ...(ok ? [] : [[target[0], target[1], 'target']])]}, res:{}});
    $('#plMsg').innerHTML = ok ? `✓ Right: ${PT(target)}. Press for another.` : `You clicked ${pt(x, y)}; the target ${PT(target)} is shown too. ${x !== target[0] ? 'Check x (left/right) first. ' : ''}${y !== target[1] ? 'Check y (up/down).' : ''}`; };
};

/* =========================================================================================
   2 · DISTANCE BETWEEN TWO POINTS
   ========================================================================================= */
const DS_ITEMS = () => [
  mk('Distance (−2, 3) to (4, −5)', 'Core', 'dist', {A:[-2, 3], B:[4, -5]}, 'Find the distance between A(−2, 3) and B(4, −5).', r => fr(r.d)),
  mk('Distance of (3, 4) from the origin', 'Core', 'dist', {A:[0, 0], B:[3, 4]}, 'How far is P(3, 4) from the origin O(0, 0)?', r => fr(r.d)),
  mk('Distance (2, −1) to (7, 11)', 'Core', 'dist', {A:[2, -1], B:[7, 11]}, 'Find the distance between (2, −1) and (7, 11).', r => fr(r.d)),
  mk('Case 14 (i): diagonal of the field A(0, 0), C(12, 8)', 'Book', 'dist', {A:[0, 0], B:[12, 8]}, 'A rectangular field has opposite corners A(0, 0) and C(12, 8) (metres). Find the length of the diagonal AC.', r => dTxt(r.d2) + ' m'),
  mk('CYP 3: 5x − 12y = 60 between the axes', 'Book', 'dist', {A:[12, 0], B:[0, -5]}, 'The line 5x − 12y = 60 meets the axes at A(12, 0) and B(0, −5). Find the length AB intercepted between the axes.', r => fr(r.d) + ' units', null, ['Intercepts: y = 0 gives x = 12; x = 0 gives y = −5.']),
  mk('Right triangle? (0, 0), (3, 0), (0, 4)', 'Core', 'tri', {A:[0, 0], B:[3, 0], C:[0, 4]}, 'Show that A(0, 0), B(3, 0), C(0, 4) form a right-angled triangle.', r => 'right-angled (9 + 16 = 25)'),
  mk('Isosceles? (1, 1), (5, 1), (3, 5)', 'Core', 'tri', {A:[1, 1], B:[5, 1], C:[3, 5]}, 'What kind of triangle has vertices A(1, 1), B(5, 1), C(3, 5)?', r => 'isosceles (BC = CA = 2√5)'),
  mk('Collinear by distances: (−1, −1), (2, 3), (5, 7)', 'Exam', 'tri', {A:[-1, -1], B:[2, 3], C:[5, 7]}, 'Using the distance formula, show that A(−1, −1), B(2, 3) and C(5, 7) are collinear.', r => 'collinear (AB + BC = 5 + 5 = 10 = CA)'),
  mk('Find y: (2, y) is 5 units from (5, 1)', 'Exam', 'dk', {A:[2, null], B:[5, 1], dist:5}, 'The point (2, y) is 5 units from (5, 1). Find y.', r => `y = ${fr(r.vals[0])} or y = ${fr(r.vals[1])}`),
  mk('Point on the x-axis equidistant from (2, 3), (6, −1)', 'Exam', 'eqd', {A:[2, 3], B:[6, -1], axis:'x'}, 'Find the point on the x-axis that is equidistant from A(2, 3) and B(6, −1).', r => PT(r.P)),
  mk('Delivery fare at ₹15 a km', 'Commerce', 'dist', {A:[0, 0], B:[6, 8]}, 'A van goes in a straight line from the warehouse W(0, 0) to a shop S(6, 8) (km). At ₹15 a km, what is the fare?', r => '10 km; fare ₹150',
    'Straight-line distance is the cheapest possible route; real roads are longer, so firms multiply it by a "road factor". Delivery apps price the first estimate this way.', [], ['Fare = 10 × ₹15 = ₹150.']),
  mk('Inside the delivery radius?', 'Commerce', 'dist', {A:[1, 2], B:[4, 6]}, 'A store at A(1, 2) delivers free within 6 km. Is the customer at B(4, 6) (km) inside the free zone?', r => '5 km; yes, inside (5 ≤ 6)',
    'A delivery zone of radius r is a circle (Class 11 Ch 16): a customer is inside when the distance is at most r.', [], ['5 ≤ 6, so the customer is inside the free-delivery circle.']),
  mk('Which warehouse is nearer the shop?', 'Commerce', 'near', {S:[4, 1], pts:[[1, 5, 'W1'], [9, 3, 'W2']]}, 'A shop is at S(4, 1). Warehouses: W1(1, 5) and W2(9, 3) (km). Which is nearer?', r => 'W1 (5 km; W2 is √29 ≈ 5.39 km)',
    'Supplying from the nearest warehouse cuts fuel and time; comparing d² is enough (no square roots needed to decide).')];
let DSW = null;
function dsScene(it, t){
  const d = it.d; let ex = '', side = '';
  if (it.k === 'dist' || it.k === 'eqd' || it.k === 'dk' || it.k === 'near'){
    const A = it.k === 'near' ? it.d.S : it.k === 'dk' ? (d.A[0] == null ? [it.res.vals[1], d.A[1]] : [d.A[0], it.res.vals[1]]) : d.A;
    const B = it.k === 'eqd' ? it.res.P : it.k === 'near' ? d.pts[it.res.best] : d.B;
    const all = it.k === 'near' ? [d.S, ...d.pts] : it.k === 'eqd' ? [d.A, d.B, it.res.P] : it.k === 'dk' ? [d.B, ...(d.A[0] == null ? it.res.vals.map(v => [v, d.A[1]]) : it.res.vals.map(v => [d.A[0], v]))] : [d.A, d.B];
    const w = winEq(all, Math.max(1.2, 0.12 * Math.max(...all.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1])))))), P = planeW(w, 'ds');
    const C = [B[0], A[1]], s1 = seg01(t, 0, 0.35), s2 = seg01(t, 0.35, 0.7), s3 = seg01(t, 0.7, 1);
    if (it.k === 'eqd'){ const u = seg01(t, 0, 1); P.seg(d.A[0], d.A[1], lerp(d.A[0], B[0], u), lerp(d.A[1], B[1], u), 'var(--a2)', 3); P.seg(d.B[0], d.B[1], lerp(d.B[0], B[0], u), lerp(d.B[1], B[1], u), 'var(--a3)', 3);
      P.pt(d.A[0], d.A[1], 'var(--a1)', 'A' + PT(d.A)); P.pt(d.B[0], d.B[1], 'var(--a1)', 'B' + PT(d.B)); if (u >= 1) P.pt(B[0], B[1], 'var(--a3)', 'P' + PT(B), 8, 18); }
    else {
      if (s1 > 0) P.seg(A[0], A[1], lerp(A[0], C[0], s1), A[1], 'var(--a2)', 3);
      if (s2 > 0) P.seg(C[0], C[1], C[0], lerp(C[1], B[1], s2), 'var(--a3)', 3);
      if (s3 > 0) P.seg(A[0], A[1], lerp(A[0], B[0], s3), lerp(A[1], B[1], s3), 'var(--a1)', 3.2);
      (it.k === 'near' ? d.pts.map(p => [p, p[2]]) : it.k === 'dk' ? all.slice(1).map(p => [p, '']) : [[B, 'B']]).forEach(([p, l]) => P.pt(p[0], p[1], 'var(--a1)', l + PT(p)));
      P.pt(A[0], A[1], 'var(--a1)', (it.k === 'near' ? 'S' : it.k === 'dk' ? '' : 'A') + PT(it.k === 'dk' ? d.B : A), -8);
      if (it.k === 'dk') P.pt(d.B[0], d.B[1], 'var(--a1)', 'B' + PT(d.B));
    }
    $('#dsG').innerHTML = svgAdd(P, 'distance between two points', ex);
    const dx = B[0] - A[0], dy = B[1] - A[1];
    side = `<div class="stats-row">${stat('run Δx', fr(dx), 'a2')}${stat('rise Δy', fr(dy), 'a3')}${stat('d = √(Δx² + Δy²)', t > 0.99 ? dTxt(dx * dx + dy * dy) : '…')}</div><p class="note">${it.k === 'eqd' ? 'P slides along the axis until PA = PB.' : 'The distance is the hypotenuse of a right triangle whose legs are the run and the rise (Pythagoras).'}</p>`;
  } else {   // triangle type
    const pts = [d.A, d.B, d.C], w = winEq(pts, 1.2), P = planeW(w, 'ds'), n = ['A', 'B', 'C'];
    pts.forEach((p, i) => { const q = pts[(i + 1) % 3], s = seg01(t, i / 3, (i + 1) / 3); if (s > 0) P.seg(p[0], p[1], lerp(p[0], q[0], s), lerp(p[1], q[1], s), ['var(--a2)', 'var(--a3)', 'var(--a1)'][i], 3); });
    pts.forEach((p, i) => P.pt(p[0], p[1], 'var(--ink)', n[i] + PT(p), p[0] < (w.x0 + w.x1) / 2 ? -8 : 8));
    $('#dsG').innerHTML = svgAdd(P, 'triangle and its sides', '');
    side = `<div class="atw"><table class="atab"><tr><th>side</th><th>length²</th><th>length</th></tr>${it.res.s2.map((v, i) => `<tr class="${t >= (i + 1) / 3 - 1e-9 ? 'hot' : ''}"><td>${['AB', 'BC', 'CA'][i]}</td><td>${t >= (i + 1) / 3 - 1e-9 ? fr(v) : '…'}</td><td>${t >= (i + 1) / 3 - 1e-9 ? dTxt(v) : '…'}</td></tr>`).join('')}</table></div><p class="note">${t > 0.99 ? 'Verdict: <b>' + it.res.type + '</b>.' : 'Measuring the three sides…'}</p>`;
  }
  $('#dsR').innerHTML = side;
}
const dsLoad = it => playLoop('ds', 4, t => dsScene(it, t), 1);
RF.dist = () => `
<section class="panel">${secHead('dist', 'The distance between two points is the hypotenuse of a right triangle: run across, rise up, then Pythagoras.')}
 ${bigIdea('PQ = √[(x₂ − x₁)² + (y₂ − y₁)²]. The order does not matter (squares remove signs). Use it to classify triangles (equal sides, Pythagoras), to test collinearity (two short sides add up to the long one), and to find unknown coordinates (square both sides; expect two answers).')}
 <div class="ctrl">${num('dsx1', -2, -20, 20, 1, 'x₁')}${num('dsy1', 3, -20, 20, 1, 'y₁')}${num('dsx2', 4, -20, 20, 1, 'x₂')}${num('dsy2', -5, -20, 20, 1, 'y₂')}<button class="btn small" id="dsGo">Measure</button></div>
 ${player('ds', 'run, rise, then the hypotenuse')}
 ${sceneBox('ds')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('ds', {items:DS_ITEMS, gen:() => drillNext('dist'), load:dsLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Delivery cost', 'Straight-line distance × rate per km gives the first fare estimate; apps then add a road factor and waiting time.')}
 ${bizCard('Service radius', 'A store that delivers within r km serves every customer with distance ≤ r: a circle on the map (the circle in Class 11 Ch 16 is exactly this).')}
 ${bizCard('Nearest warehouse', 'Compare d² for each warehouse: the smallest wins. No square roots are needed to decide which is nearer.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The distance between (1, 2) and (4, 6) is', opts:['5', '7', '25', '√7'], a:0, why:'Δx = 3, Δy = 4, √(9 + 16) = 5.'})}
 ${tryM({q:'A(0, 0), B(5, 0), C(0, 5) form a triangle that is', opts:['right-angled and isosceles', 'equilateral', 'scalene', 'not a triangle'], a:0, why:'AB = AC = 5 and BC² = 50 = 25 + 25.'})}
 ${drillBox('dist')}
 ${traps(['Square <b>each</b> difference before adding: (−6)² = 36, not −36.', 'Unknown coordinate from a distance: square both sides and keep <b>both</b> roots.', 'Distance is never negative; √ means the positive root.'])}</section>`;
AF.dist = () => { $('#dsGo').onclick = () => dsLoad(Object.assign({k:'dist', d:{A:[vOf('dsx1'), vOf('dsy1')], B:[vOf('dsx2'), vOf('dsy2')]}}, {res:{}})); };

/* =========================================================================================
   3 · MID-POINT, SECTION FORMULA & CENTROID
   ========================================================================================= */
const SC_ITEMS = () => [
  mk('Book Ex 4: mid-point of (2, 3) and (6, −5)', 'Book', 'mid', {A:[2, 3], B:[6, -5]}, 'Find the mid-point of the segment joining A(2, 3) and B(6, −5).', r => PT(r.P)),
  mk('Divide (1, 2)–(7, 8) in 1 : 2', 'Core', 'sect', {A:[1, 2], B:[7, 8], m:1, n:2}, 'Find the point that divides the join of A(1, 2) and B(7, 8) internally in the ratio 1 : 2.', r => PT(r.P)),
  mk('Divide (−3, 5)–(4, −9) in 3 : 4', 'Core', 'sect', {A:[-3, 5], B:[4, -9], m:3, n:4}, 'Find the point dividing the join of A(−3, 5) and B(4, −9) internally in the ratio 3 : 4.', r => PT(r.P)),
  mk('Practice Q7: (h, k) divides A(6, 0), B(0, 9) in 1 : 2', 'Book', 'sect', {A:[6, 0], B:[0, 9], m:1, n:2}, 'A line meets the axes at A(6, 0) and B(0, 9). Find the point P that divides AB in the ratio 1 : 2. (Book Practice Q7 uses this point.)', r => PT(r.P)),
  mk('Case 12: centroid of A(1, 2), B(4, 6), C(7, 3)', 'Book', 'cent', {A:[1, 2], B:[4, 6], C:[7, 3]}, 'Traffic signals stand at A(1, 2), B(4, 6), C(7, 3) (km). A monitoring station is put at the centroid. Find it.', r => PT(r.G)),
  mk('CYP 5: mid-point of B(2, −3), C(−1, −2)', 'Book', 'mid', {A:[2, -3], B:[-1, -2]}, 'Find the mid-point D of BC, where B(2, −3) and C(−1, −2).', r => PT(r.P)),
  mk('Case 14 (iv): where the diagonals meet', 'Book', 'mid', {A:[0, 0], B:[12, 8]}, 'A rectangle has corners A(0, 0), B(12, 0), C(12, 8), D(0, 8). Find the mid-point of the diagonal AC (the mid-point of BD is the same).', r => PT(r.P), null, [], ['Mid-point of BD = ((12 + 0)/2, (0 + 8)/2) = (6, 4) too: the diagonals bisect each other.']),
  mk('Ratio in which the x-axis cuts (2, −3)–(5, 6)', 'Core', 'ratio', {A:[2, -3], B:[5, 6], axis:'x'}, 'In what ratio does the x-axis divide the join of A(2, −3) and B(5, 6)? Find the point of division.', r => `${r.m} : ${r.n}, at ${PT(r.P)}`),
  mk('Ratio in which P(4, 3) divides (2, 1)–(8, 7)', 'Core', 'ratio', {A:[2, 1], B:[8, 7], P:[4, 3]}, 'In what ratio does P(4, 3) divide the join of A(2, 1) and B(8, 7)?', r => `${r.m} : ${r.n}`),
  mk('Other end from the mid-point', 'Exam', 'midrev', {A:[1, 7], M:[3, 4]}, 'M(3, 4) is the mid-point of AB and A is (1, 7). Find B.', r => PT(r.B)),
  mk('Fourth vertex of a parallelogram', 'Exam', 'fourth', {A:[1, 2], B:[4, 3], C:[6, 6]}, 'A(1, 2), B(4, 3), C(6, 6) are three vertices of parallelogram ABCD. Find D.', r => PT(r.D)),
  mk('Depot nearer the busier town', 'Commerce', 'sect', {A:[0, 0], B:[10, 15], m:3, n:2}, 'Towns A(0, 0) and B(10, 15) (km) are joined by a straight road. A depot is built on the road with AD : DB = 3 : 2 (nearer B, which orders more). Where is it?', r => PT(r.P),
    'Placing a depot in a chosen ratio along a route is the section formula. A ratio such as 3 : 2 puts it nearer the town that orders more, cutting the total distance driven.'),
  mk('Warehouse at the centroid of three stores', 'Commerce', 'cent', {A:[2, 1], B:[8, 3], C:[5, 8]}, 'Three stores are at (2, 1), (8, 3) and (5, 8) (km). A warehouse is put at their centroid. Where?', r => PT(r.G),
    'The centroid is the "average location": a simple first choice for a warehouse serving several stores equally. (With unequal orders, weight each store: a weighted average.)'),
  mk('Meeting point midway between two offices', 'Commerce', 'mid', {A:[-3, 4], B:[5, 10]}, 'Two offices are at (−3, 4) and (5, 10) (km). Staff meet at the mid-point. Where is it?', r => PT(r.P),
    'Meeting halfway means equal travel for both teams: the mid-point.')];
function scScene(it, t){
  const d = it.d; let ex = '', side = '';
  if (it.k === 'cent'){
    const pts = [d.A, d.B, d.C], G = it.res.G, w = winEq(pts, 1.2), P = planeW(w, 'sc');
    ex += poly(P, pts, 'var(--a1)', 0.1, 'var(--a1)');
    pts.forEach((p, i) => { const q = pts[(i + 1) % 3], r_ = pts[(i + 2) % 3], m = [(q[0] + r_[0]) / 2, (q[1] + r_[1]) / 2], s = seg01(t, i / 3, (i + 1) / 3); if (s > 0){ P.seg(p[0], p[1], lerp(p[0], m[0], s), lerp(p[1], m[1], s), 'var(--a2)', 2, '6 4'); if (s >= 1) P.pt(m[0], m[1], 'var(--a2)', ''); } });
    pts.forEach((p, i) => P.pt(p[0], p[1], 'var(--ink)', 'ABC'[i] + PT(p), p[0] < (w.x0 + w.x1) / 2 ? -8 : 8));
    if (t > 0.99) P.pt(G[0], G[1], 'var(--a3)', 'G' + PT(G), 8, 20);
    $('#scG').innerHTML = svgAdd(P, 'triangle, medians and centroid', ex);
    side = `<div class="stats-row">${stat('x̄ of vertices', fr(G[0]))}${stat('ȳ of vertices', fr(G[1]))}</div><p class="note">The three medians meet at G, two-thirds of the way from each vertex.</p>`;
  } else {
    let A = d.A, B = d.B, m = 1, n = 1, Pp;
    if (it.k === 'sect'){ m = d.m; n = d.n; Pp = it.res.P; }
    else if (it.k === 'mid'){ Pp = it.res.P; }
    else if (it.k === 'ratio'){ m = it.res.m; n = it.res.n; Pp = it.res.P; }
    else if (it.k === 'midrev'){ B = it.res.B; Pp = d.M; }
    else if (it.k === 'fourth'){ const D = it.res.D, pts = [d.A, d.B, d.C, D], w = winEq(pts, 1.2), P = planeW(w, 'sc'), M_ = [(d.A[0] + d.C[0]) / 2, (d.A[1] + d.C[1]) / 2], s = seg01(t, 0, 0.6), u = seg01(t, 0.6, 1);
      P.seg(d.A[0], d.A[1], d.B[0], d.B[1], 'var(--ink)', 2.4); P.seg(d.B[0], d.B[1], d.C[0], d.C[1], 'var(--ink)', 2.4);
      P.seg(d.A[0], d.A[1], d.C[0], d.C[1], 'var(--a2)', 2, '6 4'); if (s > 0) P.seg(d.B[0], d.B[1], lerp(d.B[0], D[0], s), lerp(d.B[1], D[1], s), 'var(--a3)', 2, '6 4');
      if (u > 0){ P.seg(d.C[0], d.C[1], lerp(d.C[0], D[0], u), lerp(d.C[1], D[1], u), 'var(--a1)', 2.4); P.seg(d.A[0], d.A[1], lerp(d.A[0], D[0], u), lerp(d.A[1], D[1], u), 'var(--a1)', 2.4); }
      P.pt(M_[0], M_[1], 'var(--a2)', 'mid'); ['A', 'B', 'C'].forEach((l, i) => P.pt(pts[i][0], pts[i][1], 'var(--ink)', l + PT(pts[i]))); if (s >= 1) P.pt(D[0], D[1], 'var(--a3)', 'D' + PT(D));
      $('#scG').innerHTML = svgAdd(P, 'parallelogram from three vertices', ''); $('#scR').innerHTML = `<p class="note">The diagonal BD is pushed through the mid-point of AC and continued the same distance: D = A + C − B = <b>${PT(D)}</b>.</p>`; return; }
    const w = winEq([A, B, Pp], 1.2), P = planeW(w, 'sc'), k = m + n;
    P.seg(A[0], A[1], B[0], B[1], 'var(--muted)', 2.4);
    for (let i = 1; i < k; i++){ const q = [lerp(A[0], B[0], i / k), lerp(A[1], B[1], i / k)]; ex += `<circle cx="${P.X(q[0])}" cy="${P.Y(q[1])}" r="3" style="fill:var(--muted)"/>`; }
    const u = seg01(t, 0, 1) * m / k, Q = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
    P.seg(A[0], A[1], Q[0], Q[1], 'var(--a2)', 4);
    if (t > 0.99) P.seg(Q[0], Q[1], B[0], B[1], 'var(--a3)', 4);
    P.pt(A[0], A[1], 'var(--ink)', 'A' + PT(A), -8); P.pt(B[0], B[1], 'var(--ink)', 'B' + PT(B)); P.pt(Q[0], Q[1], 'var(--a1)', t > 0.99 ? (it.k === 'midrev' ? 'M' : 'P') + PT(Pp) : '', 8, 20);
    $('#scG').innerHTML = svgAdd(P, 'a point dividing a segment', ex);
    side = `<div class="stats-row">${stat('ratio m : n', `${m} : ${n}`, 'a2')}${stat('equal parts', k)}${stat('point', t > 0.99 ? PT(Pp) : '…', 'a3')}</div><p class="note">AB is cut into ${k} equal parts; P is after ${m} of them. P = A + ${m}/${k} of the way to B: x = ${fr(A[0])} + ${m}/${k} × ${pn(B[0] - A[0])}.</p>`;
  }
  $('#scR').innerHTML = side;
}
const scLoad = it => playLoop('sc', 4, t => scScene(it, t), 1);
RF.sect = () => `
<section class="panel">${secHead('sect', 'A point that cuts AB in the ratio m : n is m/(m + n) of the way from A to B. The mid-point is the 1 : 1 case; the centroid averages three vertices.')}
 ${bigIdea('Section formula (internal, m : n): P = ((m x₂ + n x₁)/(m + n), (m y₂ + n y₁)/(m + n)): m goes with the <b>far</b> end B. Mid-point = ((x₁ + x₂)/2, (y₁ + y₂)/2). Centroid G = ((x₁ + x₂ + x₃)/3, (y₁ + y₂ + y₃)/3). To find a ratio, call it k : 1 and solve for k.')}
 <div class="ctrl">${rng('scM', 2, 1, 9, 1, 'm')}${rng('scN', 3, 1, 9, 1, 'n')}<span class="note">for A(−2, −1) and B(8, 4)</span></div>
 ${player('sc', 'walk m parts of the way from A to B')}
 ${sceneBox('sc')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('sc', {items:SC_ITEMS, gen:() => drillNext('sect'), load:scLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Depots on a route', 'A depot two-fifths of the way from A to B is the 2 : 3 point. Planners pick the ratio from how much each end orders.')}
 ${bizCard('Average location', 'The centroid of several stores is their average position: a first guess for a warehouse. A <i>weighted</i> centroid (weights = orders) is the section formula used again and again.')}
 ${bizCard('Halfway meetings', 'The mid-point gives equal travel to two parties: the natural place to meet a client or split a delivery.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The mid-point of (−4, 6) and (8, −2) is', opts:['(2, 2)', '(6, 4)', '(12, −8)', '(4, 4)'], a:0, why:'((−4 + 8)/2, (6 − 2)/2) = (2, 2).'})}
 ${tryM({q:'P divides A(0, 0)–B(10, 0) in 3 : 2. P =', opts:['(6, 0)', '(4, 0)', '(3, 0)', '(5, 0)'], a:0, why:'3/5 of the way from A: x = 3/5 × 10 = 6.'})}
 ${drillBox('sect')}
 ${traps(['In (m x₂ + n x₁), m multiplies the coordinate of the <b>far</b> point B, not A.', 'A negative k when finding a ratio means the point divides AB externally.', 'Centroid: divide the sum by 3, not 2.'])}</section>`;
AF.sect = () => { const f = () => { ['scM', 'scN'].forEach(id => $('#' + id + 'v').textContent = vOf(id)); const m = vOf('scM'), n = vOf('scN'), A = [-2, -1], B = [8, 4]; scLoad({k:'sect', d:{A, B, m, n}, res:BLD.sect({A, B, m, n}).res}); };
  ['scM', 'scN'].forEach(id => { $('#' + id).oninput = f; $('#' + id + 'v').textContent = vOf(id); }); };

/* =========================================================================================
   4 · AREA OF A TRIANGLE & COLLINEARITY
   ========================================================================================= */
const AR_ITEMS = () => [
  mk('Case 12 (iv): area of A(1, 2), B(4, 6), C(7, 3)', 'Book', 'area', {pts:[[1, 2], [4, 6], [7, 3]]}, 'Traffic signals stand at A(1, 2), B(4, 6), C(7, 3) (km). Show they are not collinear and find the area of triangle ABC.', r => fr(r.area) + ' sq km'),
  mk('Self-check: are (1, 1), (2, 3), (4, 7) collinear?', 'Book', 'area', {pts:[[1, 1], [2, 3], [4, 7]]}, 'Are (1, 1), (2, 3) and (4, 7) collinear?', r => 'yes, collinear (area 0)'),
  mk('Area of (0, 0), (4, 0), (0, 3)', 'Core', 'area', {pts:[[0, 0], [4, 0], [0, 3]]}, 'Find the area of the triangle with vertices (0, 0), (4, 0) and (0, 3).', r => fr(r.area) + ' sq units', null, [], ['Check: it is a right triangle with legs 4 and 3: ½ × 4 × 3 = 6 ✓']),
  mk('Area of (−2, −1), (4, 0), (3, 3)', 'Core', 'area', {pts:[[-2, -1], [4, 0], [3, 3]]}, 'Find the area of the triangle with vertices (−2, −1), (4, 0) and (3, 3).', r => fr(r.area) + ' sq units'),
  mk('Area of (2, 3), (−1, 0), (2, −4)', 'Core', 'area', {pts:[[2, 3], [-1, 0], [2, -4]]}, 'Find the area of the triangle with vertices (2, 3), (−1, 0) and (2, −4).', r => fr(r.area) + ' sq units'),
  mk('Practice Q6: area of the parallelogram', 'Book', 'area', {pts:[[-2, -1], [4, 0], [3, 3], [-3, 2]]}, 'A(−2, −1), B(4, 0), C(3, 3), D(−3, 2) form a parallelogram (Book Practice Q6). Find its area.', r => fr(r.area) + ' sq units'),
  mk('Find k: (2, 3), (4, k), (6, −3) collinear', 'Exam', 'colk', {pts:[[2, 3], [4, null], [6, -3]]}, 'Find k if the points (2, 3), (4, k) and (6, −3) are collinear.', r => 'k = ' + fr(r.k)),
  mk('Find k: (k, 3), (6, −2), (−3, 4) collinear', 'Exam', 'colk', {pts:[[null, 3], [6, -2], [-3, 4]]}, 'For what value of k are (k, 3), (6, −2) and (−3, 4) collinear?', r => 'k = ' + fr(r.k)),
  mk('Collinear? (−3, −2), (1, 0), (5, 2)', 'Exam', 'area', {pts:[[-3, -2], [1, 0], [5, 2]]}, 'Show that A(−3, −2), B(1, 0) and C(5, 2) are collinear.', r => 'collinear (area 0)'),
  mk('Value of a plot of land', 'Commerce', 'area', {pts:[[0, 0], [40, 0], [25, 30]]}, 'A surveyor marks a triangular plot at (0, 0), (40, 0) and (25, 30) (metres). Land costs ₹2,500 per m². Find the area and the value of the plot.', r => '600 m²; value ₹15,00,000',
    'Land records give corner coordinates; the area formula turns them into square metres, and the rate per m² into a price. Stamp duty is charged on this value.', [], ['Value = 600 × ₹2,500 = ₹15,00,000.']),
  mk('Three shops on one straight road?', 'Commerce', 'area', {pts:[[1, 2], [3, 5], [7, 11]]}, 'Shops are at (1, 2), (3, 5) and (7, 11) (km). Can one straight delivery road pass through all three?', r => 'yes: collinear, one straight road serves all three',
    'Zero area means the three points lie on one line: a single straight route visits all of them, with no detour.'),
  mk('Area served by three branches', 'Commerce', 'area', {pts:[[2, 1], [8, 3], [5, 8]]}, 'Three bank branches at (2, 1), (8, 3) and (5, 8) (km) mark out the triangle they serve. Find its area.', r => fr(r.area) + ' km²',
    'Market-area planning: the triangle between branches is the zone they share. Area tells management how much ground each branch covers.')];
function arScene(it, t){
  const raw = it.k === 'colk' ? it.d.pts.map(p => p.map(v => v == null ? it.res.k : v)) : it.d.pts, n = raw.length;
  const w = winEq(raw, Math.max(1.2, 0.1 * Math.max(...raw.flat().map(Math.abs)))), P = planeW(w, 'ar');
  let pts = raw.map(p => p.slice());
  if (n === 3){   // slide C in from the line AB (zero area) to its real place
    const [A, B, C] = raw, ux = B[0] - A[0], uy = B[1] - A[1], s = ((C[0] - A[0]) * ux + (C[1] - A[1]) * uy) / (ux * ux + uy * uy), F = [A[0] + s * ux, A[1] + s * uy], u = seg01(t, 0.1, 0.9);
    pts[2] = [lerp(F[0], C[0], u), lerp(F[1], C[1], u)]; drawL(P, w, lineThrough(A, B), 'var(--muted)', 1.4, '4 5');
  }
  let s2 = 0; for (let i = 0; i < n; i++){ const a = pts[i], b = pts[(i + 1) % n]; s2 += a[0] * b[1] - b[0] * a[1]; }
  const ex = poly(P, pts, 'var(--a1)', 0.2, 'var(--a1)');
  pts.forEach((p, i) => P.pt(p[0], p[1], 'var(--ink)', 'ABCD'[i] + (i < 2 || t > 0.95 ? PT(raw[i]) : ''), p[0] < (w.x0 + w.x1) / 2 ? -8 : 8));
  $('#arG').innerHTML = svgAdd(P, 'triangle area', ex);
  $('#arR').innerHTML = `<div class="stats-row">${stat('area now', fmt(Math.abs(s2) / 2, 2), 'a1')}${stat('final area', t > 0.95 ? fr(it.res.area != null ? it.res.area : 0) : '…')}</div><p class="note">${n === 3 ? 'C starts on the line AB (area 0: collinear) and moves to its real place. Area 0 ⇔ the three points are collinear.' : 'Shoelace formula: go round the vertices in order.'}</p>`;
}
const arLoad = it => { if (it.k === 'colk') it.res.area = 0; playLoop('ar', 4, t => arScene(it, t), 1); };
RF.area = () => `
<section class="panel">${secHead('area', 'The area formula turns three corner points into square units; area zero means the three points lie on one line.')}
 ${bigIdea('Area of ΔABC = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|. Take the absolute value (area is never negative). <b>Area = 0 ⇔ A, B, C are collinear</b>: use it to test points or to find an unknown k. For a quadrilateral, go round the vertices in order (shoelace).')}
 ${player('ar', 'C moves away from the line AB')}
 ${sceneBox('ar')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('ar', {items:AR_ITEMS, gen:() => drillNext('area'), load:arLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Land valuation', 'Survey coordinates → area in m² → value at the circle rate. Stamp duty and property tax start from this number.')}
 ${bizCard('One route or three?', 'Zero area: the stops are collinear and one straight road serves them all. Non-zero area: a detour is needed.')}
 ${bizCard('Market areas', 'The triangle between three branches is the area they share; its size helps decide where a fourth branch would add the most.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The area of the triangle (0, 0), (6, 0), (0, 5) is', opts:['15', '30', '11', '60'], a:0, why:'Right triangle: ½ × 6 × 5 = 15.'})}
 ${tryM({q:'(1, 2), (2, 4), (3, 6) are', opts:['collinear', 'a right triangle', 'an equilateral triangle', 'a triangle of area 1'], a:0, why:'Area = ½|1(4 − 6) + 2(6 − 2) + 3(2 − 4)| = ½|−2 + 8 − 6| = 0.'})}
 ${drillBox('area')}
 ${traps(['Keep the ½ and the absolute value: a negative bracket just means the vertices were taken clockwise.', 'Watch the cyclic pattern: x₁(y₂ − y₃), x₂(y₃ − y₁), x₃(y₁ − y₂).', 'Area = 0 gives collinearity; do not divide by anything that could be 0.'])}</section>`;

/* ---------- drill items = dropdown items + an answer check (same builders, so the working always matches) ---------- */
const ansOf = it => { const s = it.steps[it.steps.length - 1], m = s.match(/<b>([\s\S]*?)<\/b>/); return m ? m[1].replace(/<[a-zA-Z\/][^>]*>/g, '') : ''; };
const chkNumsL = (t, o) => { const c = chkNums(t, o); return v => c(String(v).replace(/₹|\brs\.?/gi, '').replace(/\b(price|quantity|slope|[xy]\s*-\s*intercepts?)\s*(=|is|:)?/gi, '').replace(/\bm\s*=/gi, '')); };   // accepts 'price ₹31, quantity 75', 'm = 2, x-intercept 3, …'
const DR = (it, more) => Object.assign(it, {ans:NaN, ansText:ansOf(it)}, more);
const chkRatio = (m, n) => v => { const s = String(v).replace(/−/g, '-').trim(); if (!s) return 'blank'; const p = s.split(/:|∶/); const r = p.length === 2 ? parseAns(p[0]) / parseAns(p[1]) : parseAns(s); return isFinite(r) && Math.abs(r - m / n) < 1e-6 ? 'ok' : 'no'; };
const nzr = (lo, hi) => { let r; do { r = rnd(lo, hi); } while (!r); return r; };
const rp = (lo = -8, hi = 8) => [rnd(lo, hi), rnd(lo, hi)];
const TRIP = [[3, 4], [5, 12], [6, 8], [8, 15], [7, 24], [9, 12], [8, 6], [12, 5]];
const PTQ = {check:null, ph:PH.pt};
const ptA = P => ({check:chkPt(P[0], P[1]), ph:PH.pt});

defDrill('plot', {sec:'plot', title:'Points & quadrants', gens:[
  () => { const P = [nzr(-9, 9), nzr(-9, 9)], w = WHERE(P); return DR(mk(`Quadrant of ${PT(P)}`, 'New', 'pt', {pts:[[P[0], P[1], 'P']]}, `In which quadrant does P${PT(P)} lie?`, r => w), {check:chkWhere(w), ph:'I, II, III or IV'}); },
  () => { const P = [nzr(-9, 9), nzr(-9, 9)], over = pick(['x', 'y', 'o']), nm = {x:'the x-axis', y:'the y-axis', o:'the origin'}[over];
    return (it => DR(it, ptA(it.res.Q)))(mk(`Image of ${PT(P)} in ${nm}`, 'New', 'refl', {P, over}, `Find the image of P${PT(P)} in ${nm}.`, r => PT(r.Q))); },
  () => { const a = nzr(-6, 6), o = nzr(-7, 7), axis = pick(['x', 'y']), c = [pick([1, 2, 3]), 0]; c[1] = -c[0] * a;
    const ex = lin2(c[0], 0, c[1], 'k'), q = axis === 'y' ? `The point (${ex}, ${fr(o)}) lies on the y-axis. Find k.` : `The point (${fr(o)}, ${ex}) lies on the x-axis. Find k.`;
    return DR(mk(`(${axis === 'y' ? ex + ', ' + fr(o) : fr(o) + ', ' + ex}) on the ${axis}-axis`, 'New', 'axk', {c, o, axis}, q, r => 'k = ' + fr(r.k)), {ans:a}); }]});
defDrill('dist', {sec:'dist', title:'Distance', gens:[
  () => { const [p, q] = pick(TRIP), A = rp(-6, 6), B = [A[0] + pick([-1, 1]) * p, A[1] + pick([-1, 1]) * q];
    return DR(mk(`Distance ${PT(A)} to ${PT(B)}`, 'New', 'dist', {A, B}, `Find the distance between A${PT(A)} and B${PT(B)}.`, r => fr(r.d)), {ans:Math.hypot(p, q)}); },
  () => { let A, B; do { A = rp(-6, 6); B = rp(-6, 6); } while (A[0] === B[0] && A[1] === B[1]); const d2 = sq(B[0] - A[0]) + sq(B[1] - A[1]);
    return DR(mk(`Distance ${PT(A)} to ${PT(B)}`, 'New', 'dist', {A, B}, `Find the distance between A${PT(A)} and B${PT(B)}. (Leave a surd, or give 2 decimals.)`, r => dTxt(r.d2)), {ans:Math.sqrt(d2), ph:'e.g. 2√13 or 7.21'}); },
  () => { const [p, q] = pick(TRIP), B = rp(-5, 5), x = B[0] + pick([-1, 1]) * p, A = [x, null], vals = [B[1] - q, B[1] + q];
    return DR(mk(`(${fr(x)}, y) is ${fr(Math.hypot(p, q))} from ${PT(B)}`, 'New', 'dk', {A, B, dist:Math.hypot(p, q)}, `The point (${fr(x)}, y) is ${fr(Math.hypot(p, q))} units from ${PT(B)}. Find both values of y.`, r => `y = ${fr(r.vals[0])} or y = ${fr(r.vals[1])}`), {check:chkNumsL(vals, false), ph:'e.g. −3, 5'}); },
  () => { let A, B; do { A = rp(-6, 6); B = rp(-6, 6); } while (A[0] === B[0]); const axis = 'x';
    return (it => DR(it, ptA(it.res.P)))(mk(`Point on the x-axis equidistant from ${PT(A)}, ${PT(B)}`, 'New', 'eqd', {A, B, axis}, `Find the point on the x-axis equidistant from A${PT(A)} and B${PT(B)}.`, r => PT(r.P))); }]});
defDrill('sect', {sec:'sect', title:'Section formula', gens:[
  () => { const m = rnd(1, 4), n = rnd(1, 4), A = rp(-6, 4), u = [nzr(-2, 2), rnd(-2, 2)], B = [A[0] + (m + n) * u[0], A[1] + (m + n) * u[1]];
    return (it => DR(it, ptA(it.res.P)))(mk(`Divide ${PT(A)}–${PT(B)} in ${m} : ${n}`, 'New', 'sect', {A, B, m, n}, `Find the point dividing the join of A${PT(A)} and B${PT(B)} internally in the ratio ${m} : ${n}.`, r => PT(r.P))); },
  () => { const A = rp(), B = rp(); return (it => DR(it, ptA(it.res.P)))(mk(`Mid-point of ${PT(A)}, ${PT(B)}`, 'New', 'mid', {A, B}, `Find the mid-point of A${PT(A)} and B${PT(B)}.`, r => PT(r.P))); },
  () => { const A = rp(), B = rp(), C = rp(); return (it => DR(it, ptA(it.res.G)))(mk(`Centroid of ${PT(A)}, ${PT(B)}, ${PT(C)}`, 'New', 'cent', {A, B, C}, `Find the centroid of the triangle with vertices ${PT(A)}, ${PT(B)} and ${PT(C)}.`, r => PT(r.G))); },
  () => { const A = rp(), M = rp(-5, 5); return (it => DR(it, ptA(it.res.B)))(mk(`Other end: A${PT(A)}, mid-point ${PT(M)}`, 'New', 'midrev', {A, M}, `M${PT(M)} is the mid-point of AB, and A is ${PT(A)}. Find B.`, r => PT(r.B))); },
  () => { const A = rp(-5, 5), B = [A[0] + rnd(2, 5), A[1] + rnd(-2, 2)], C = [B[0] + rnd(-2, 2), B[1] + rnd(2, 5)];
    return (it => DR(it, ptA(it.res.D)))(mk(`Fourth vertex: ${PT(A)}, ${PT(B)}, ${PT(C)}`, 'New', 'fourth', {A, B, C}, `A${PT(A)}, B${PT(B)}, C${PT(C)} are three vertices of parallelogram ABCD. Find D.`, r => PT(r.D))); },
  () => { const m = rnd(1, 4), n = rnd(1, 4), P = [rnd(-5, 5), 0], u = [rnd(-2, 2), pick([-2, -1, 1, 2])], A = [P[0] - n * u[0], -n * u[1]], B = [P[0] + m * u[0], m * u[1]];
    return DR(mk(`Ratio in which the x-axis cuts ${PT(A)}–${PT(B)}`, 'New', 'ratio', {A, B, axis:'x'}, `In what ratio does the x-axis divide the join of A${PT(A)} and B${PT(B)}?`, r => `${r.m} : ${r.n}`), {check:chkRatio(n, m), ph:'e.g. 2 : 3'}); }]});
defDrill('area', {sec:'area', title:'Area & collinearity', gens:[
  () => { let p; do { p = [rp(-6, 6), rp(-6, 6), rp(-6, 6)]; } while (!BLD.area({pts:p}).res.area);
    return DR(mk(`Area of ${p.map(PT).join(', ')}`, 'New', 'area', {pts:p}, `Find the area of the triangle with vertices ${p.map(PT).join(', ')}.`, r => fr(r.area) + ' sq units'), {ans:BLD.area({pts:p}).res.area}); },
  () => { const A = rp(-5, 5), u = [nzr(-2, 2), rnd(-2, 2)], col = Math.random() < 0.5, t = rnd(2, 3), B = [A[0] + u[0], A[1] + u[1]], C = [A[0] + t * u[0], A[1] + t * u[1] + (col ? 0 : pick([-1, 1]))], p = [A, B, C];
    return DR(mk(`Collinear? ${p.map(PT).join(', ')}`, 'New', 'area', {pts:p}, `Are ${p.map(PT).join(', ')} collinear? (yes / no)`, r => r.col ? 'yes, collinear (area 0)' : `no (area ${fr(r.area)})`), {check:chkYN(col), ph:PH.yn}); },
  () => { const A = rp(-5, 5), u = [nzr(-2, 2), nzr(-3, 3)], t = rnd(2, 3), B = [A[0] + u[0], A[1] + u[1]], C = [A[0] + t * u[0], A[1] + t * u[1]], k = B[1], p = [A, [B[0], null], C];
    return DR(mk(`Find k: ${PT(A)}, (${fr(B[0])}, k), ${PT(C)} collinear`, 'New', 'colk', {pts:p}, `Find k if ${PT(A)}, (${fr(B[0])}, k) and ${PT(C)} are collinear.`, r => 'k = ' + fr(r.k)), {ans:k}); }]});

/* ---------- line builders ---------- */
const vm = (v, a) => a === 0 ? v : a < 0 ? `${v} + ${fr(-a)}` : `${v} − ${fr(a)}`;              // "x − 2", "y + 3"
const parn = x => x < 0 || fr(x).includes('/') ? `(${fr(x)})` : fr(x);
const TANS = {0:'0', 30:'1/√3', 45:'1', 60:'√3', 90:'not defined', 120:'−√3', 135:'−1', 150:'−1/√3'};
const mTxt = m => m == null ? 'not defined' : fr(m);
const lnDisp = (L, d) => { const v = d.vars || ['x', 'y']; return d.disp === 'y' && L[1] ? eqY(-L[0] / L[1], -L[2] / L[1], v[0], v[1]) : eqG(L, v[0], v[1]); };
function formsTable(L, vars = ['x', 'y']){
  const [vx, vy] = vars, J = intL(L), rows = [];
  if (J[1]){ const m = -J[0] / J[1], c = -J[2] / J[1]; rows.push(['slope m', fr(m)], [`${vy}-intercept`, fr(c)], ['slope-intercept', eqY(m, c, vx, vy)]); }
  else rows.push(['slope m', 'not defined (vertical)'], ['equation', `${vx} = ${fr(-J[2] / J[0])}`]);
  if (J[0] && J[1] && J[2]){ const a = -J[2] / J[0], b = -J[2] / J[1]; rows.push([`${vx}-intercept`, fr(a)], ['intercept form', `${vx}/${parn(a)} + ${vy}/${parn(b)} = 1`]); }
  rows.push(['general form', eqG(J, vx, vy)]);
  return `<div class="atw"><table class="atab">${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table></div>`;
}
const slopeSteps = (A, B, vx = 'x', vy = 'y') => A[0] === B[0] ? `${vx}₁ = ${vx}₂ = ${fr(A[0])}: the line is vertical (slope not defined).` : `m = (${vy}₂ − ${vy}₁)/(${vx}₂ − ${vx}₁) = (${fr(B[1])} − ${pn(A[1])})/(${fr(B[0])} − ${pn(A[0])}) = ${fr(B[1] - A[1])}/${pn(B[0] - A[0])} = ${fr((B[1] - A[1]) / (B[0] - A[0]))}.`;
const pmLine = (A, m) => intL([m, -1, A[1] - m * A[0]]);
const pmStep = (A, m, vx = 'x', vy = 'y') => `Point-slope form: ${vm(vy, A[1])} = ${frP(m)}(${vm(vx, A[0])}).`;
Object.assign(BLD, {
  slope: d => { const {A, B} = d, m = A[0] === B[0] ? null : (B[1] - A[1]) / (B[0] - A[0]), [vx, vy] = d.vars || ['x', 'y'];
    return {res:{m}, steps:[slopeSteps(A, B, vx, vy), m == null ? 'A vertical line has no slope.' : m === 0 ? 'm = 0: a horizontal line.' : m > 0 ? `m > 0: the line rises from left to right (${vy} goes up ${fr(m)} for each 1 of ${vx}).` : `m < 0: the line falls from left to right (${vy} goes down ${fr(-m)} for each 1 of ${vx}).`]}; },
  incl: d => { const m = d.deg === 90 ? null : Math.tan(d.deg * Math.PI / 180);
    return {res:{m, mt:TANS[d.deg]}, steps:['Slope = tan(inclination): m = tan θ.', d.deg > 90 ? `tan ${d.deg}° = tan(180° − ${180 - d.deg}°) = −tan ${180 - d.deg}° = ${TANS[d.deg]}.` : `tan ${d.deg}° = ${TANS[d.deg]}.`]}; },
  incl2: d => { const deg = +Object.keys(TANS).find(k => TANS[k] === d.mt);
    return {res:{deg}, steps:[`tan θ = ${d.mt}, with 0° ≤ θ < 180°.`, d.mt.startsWith('−') ? `A negative slope means an obtuse angle: tan θ = ${d.mt} ⇒ θ = 180° − ${180 - deg}° = ${deg}°.` : `tan ${deg}° = ${d.mt}, so θ = ${deg}°.`]}; },
  sk: d => { const m = d.m != null ? d.m : d.par ? slopeOf(lineThrough(...d.par)) : -1 / slopeOf(lineThrough(...d.perp));
    const f = k => { const A = d.A.map(v => v == null ? k : v), B = d.B.map(v => v == null ? k : v); return (B[1] - A[1]) - m * (B[0] - A[0]); };
    const c0 = f(0), c1 = f(1) - c0, k = -c0 / c1, sh = p => `(${p.map(v => v == null ? 'k' : fr(v)).join(', ')})`;
    const pre = d.par ? [`Slope of the given line = ${fr(slopeOf(lineThrough(...d.par)))}. Parallel lines have equal slopes: m = ${fr(m)}.`] : d.perp ? [`Slope of the given line = ${fr(slopeOf(lineThrough(...d.perp)))}. Perpendicular: m = −1/(${fr(slopeOf(lineThrough(...d.perp)))}) = ${fr(m)}.`] : [];
    return {res:{k}, steps:[...pre, `Slope through ${sh(d.A)} and ${sh(d.B)} must be ${fr(m)}: (${d.B[1] == null ? 'k' : fr(d.B[1])} − ${d.A[1] == null ? 'k' : pn(d.A[1])}) = ${frP(m)} × (${d.B[0] == null ? 'k' : fr(d.B[0])} − ${d.A[0] == null ? 'k' : pn(d.A[0])}).`, `${lin2(c1, 0, c0, 'k')} = 0 ⇒ k = ${fr(k)}.`]}; },
  colS: d => { const [A, B, C] = d.pts, m1 = (B[1] - A[1]) / (B[0] - A[0]), m2 = (C[1] - B[1]) / (C[0] - B[0]), col = Math.abs(m1 - m2) < 1e-12;
    return {res:{col, m1, m2}, steps:[`m(AB) = ${fr(B[1] - A[1])}/${pn(B[0] - A[0])} = ${fr(m1)}; m(BC) = ${fr(C[1] - B[1])}/${pn(C[0] - B[0])} = ${fr(m2)}.`, col ? 'Equal slopes and the common point B: one line, so the points are collinear.' : 'The slopes differ, so the points are not collinear.']}; },
  rel: d => { const L1 = d.L1 || lineThrough(...d.P1), L2 = d.L2 || lineThrough(...d.P2), m1 = slopeOf(L1), m2 = slopeOf(L2), v = d.vars || ['x', 'y'];
    const par = Math.abs(L1[0] * L2[1] - L2[0] * L1[1]) < 1e-9, same = par && Math.abs(L1[0] * L2[2] - L2[0] * L1[2]) < 1e-9 && Math.abs(L1[1] * L2[2] - L2[1] * L1[2]) < 1e-9, perp = Math.abs(L1[0] * L2[0] + L1[1] * L2[1]) < 1e-9;
    const rel = same ? 'same line' : par ? 'parallel' : perp ? 'perpendicular' : 'neither';
    const st = [d.P1 ? `L₁ through ${PT(d.P1[0])}, ${PT(d.P1[1])}: m₁ = ${mTxt(isNaN(m1) ? null : m1)}. L₂ through ${PT(d.P2[0])}, ${PT(d.P2[1])}: m₂ = ${mTxt(isNaN(m2) ? null : m2)}.` : `${eqG(L1, ...v)}: m₁ = −(coeff. of ${v[0]})/(coeff. of ${v[1]}) = ${mTxt(isNaN(m1) ? null : m1)}. ${eqG(L2, ...v)}: m₂ = ${mTxt(isNaN(m2) ? null : m2)}.`];
    if (same) st.push('Equal slopes and the same intercept: the two equations describe the same line (coincident).');
    else if (par) st.push(`m₁ = m₂ (and different intercepts): the lines are parallel.`);
    else if (perp) st.push(isNaN(m1) || isNaN(m2) ? 'One is vertical and the other horizontal: perpendicular.' : `m₁ × m₂ = ${frP(m1)} × ${frP(m2)} = −1: the lines are perpendicular.`);
    else { const t = Math.abs((m2 - m1) / (1 + m1 * m2)); st.push(`m₁ ≠ m₂ and m₁m₂ = ${fr(m1 * m2)} ≠ −1: neither parallel nor perpendicular (they meet at ${fmt(Math.atan(t) * 180 / Math.PI, 2)}°).`); }
    return {res:{rel}, steps:st}; },
  angle: d => { const {m1, m2} = d, den = 1 + m1 * m2, t = den === 0 ? Infinity : Math.abs((m2 - m1) / den), deg = Math.atan(t) * 180 / Math.PI;
    return {res:{tan:t, deg}, steps:['tan φ = |(m₂ − m₁)/(1 + m₁m₂)|.', den === 0 ? `1 + m₁m₂ = 1 + (${fr(m1 * m2)}) = 0: the lines are perpendicular, φ = 90°.` : `= |(${fr(m2)} − ${pn(m1)})/(1 + ${pn(m1)} × ${pn(m2)})| = |${fr(m2 - m1)}/${pn(den)}| = ${fr(t)}.`, den === 0 ? '' : `φ = tan⁻¹ ${fr(t)} = ${fmt(deg, 2)}°.`].filter(Boolean)}; },
  pgram: d => { const [A, B, C, D] = d.pts, s = (P, Q) => (Q[1] - P[1]) / (Q[0] - P[0]), m = [s(A, B), s(B, C), s(C, D), s(D, A)], ok = Math.abs(m[0] - m[2]) < 1e-12 && Math.abs(m[1] - m[3]) < 1e-12;
    return {res:{pgram:ok, m}, steps:[`m(AB) = ${fr(m[0])}, m(CD) = ${fr(m[2])} ⇒ ${m[0] === m[2] ? 'AB ∥ CD' : 'AB ∦ CD'}.`, `m(BC) = ${fr(m[1])}, m(DA) = ${fr(m[3])} ⇒ ${m[1] === m[3] ? 'BC ∥ DA' : 'BC ∦ DA'}.`, ok ? 'Both pairs of opposite sides are parallel: ABCD is a parallelogram.' : 'Not both pairs are parallel: not a parallelogram.']}; },
  line: d => { const [vx, vy] = d.vars || ['x', 'y']; let L, Ls, st = [];
    switch (d.how){
      case 'pts': { const {A, B} = d; st.push(slopeSteps(A, B, vx, vy)); if (A[0] === B[0]){ L = [1, 0, -A[0]]; } else { const m = (B[1] - A[1]) / (B[0] - A[0]); st.push(pmStep(A, m, vx, vy)); L = pmLine(A, m); } break; }
      case 'pm': { const {A, m} = d; st.push(pmStep(A, m, vx, vy)); L = pmLine(A, m); break; }
      case 'mc': { const {m, c} = d; st.push(`Slope-intercept form: ${eqY(m, c, vx, vy)}.`); L = intL([m, -1, c]); break; }
      case 'ab': { const {a, b} = d; st.push(`Intercept form: ${vx}/${parn(a)} + ${vy}/${parn(b)} = 1.`, `Multiply by ${fr(a * b)}: ${lin2(b, a, 0, vx, vy)} = ${fr(a * b)}.`); L = intL([b, a, -a * b]); break; }
      case 'axes': { const {A} = d; st.push(`Parallel to the x-axis: ${vy} stays ${fr(A[1])} ⇒ ${vy} = ${fr(A[1])}.`, `Parallel to the y-axis: ${vx} stays ${fr(A[0])} ⇒ ${vx} = ${fr(A[0])}.`); Ls = [[0, 1, -A[1]], [1, 0, -A[0]]]; break; }
      case 'par': case 'perp': { const {A, L0} = d, P = d.how === 'par' ? [L0[0], L0[1]] : [L0[1], -L0[0]], k = -(P[0] * A[0] + P[1] * A[1]);
        st.push(`Slope of ${eqG(L0, vx, vy)} is ${mTxt(L0[1] ? -L0[0] / L0[1] : null)}; ${d.how === 'par' ? 'a parallel line keeps the same x and y coefficients' : 'a perpendicular line swaps the coefficients and changes one sign'}: ${lin2(P[0], P[1], 0, vx, vy)} + k = 0.`, `Through ${PT(A)}: ${fr(P[0] * A[0] + P[1] * A[1])} + k = 0 ⇒ k = ${fr(k)}.`); L = intL([P[0], P[1], k]); break; }
      case 'bis': { const {A, B} = d, M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; st.push(`Mid-point M = ${PT(M)}.`);
        if (A[1] === B[1]){ st.push('AB is horizontal, so the bisector is vertical through M.'); L = [1, 0, -M[0]]; }
        else if (A[0] === B[0]){ st.push('AB is vertical, so the bisector is horizontal through M.'); L = [0, 1, -M[1]]; }
        else { const mAB = (B[1] - A[1]) / (B[0] - A[0]), m = -1 / mAB; st.push(`m(AB) = ${fr(mAB)}, so the perpendicular slope is −1/(${fr(mAB)}) = ${fr(m)}.`, pmStep(M, m, vx, vy)); L = pmLine(M, m); } break; }
      case 'perpYi': { const {c, L0} = d, m0 = -L0[0] / L0[1], m = -1 / m0; st.push(`${eqG(L0, vx, vy)} ⇒ ${eqY(m0, -L0[2] / L0[1], vx, vy)}: slope ${fr(m0)}.`, `Perpendicular slope = −1/(${fr(m0)}) = ${fr(m)}; y-intercept ${fr(c)}: ${eqY(m, c, vx, vy)}.`); L = intL([m, -1, c]); break; }
      case 'midInt': { const {M} = d; st.push(`If M(a, b) bisects the part between the axes, the intercepts are 2a and 2b (the line is x/a + y/b = 2).`, `Intercepts ${fr(2 * M[0])} and ${fr(2 * M[1])}: ${vx}/${parn(2 * M[0])} + ${vy}/${parn(2 * M[1])} = 1.`); L = intL([M[1], M[0], -2 * M[0] * M[1]]); break; }
      case 'ratioInt': { const {P, m, n} = d, a = (m + n) * P[0] / n, b = (m + n) * P[1] / m; st.push(`Let the line meet the axes at A(a, 0), B(0, b). P divides AB in ${m} : ${n}: P = (${n}a/${m + n}, ${m}b/${m + n}).`, `${n}a/${m + n} = ${fr(P[0])} ⇒ a = ${fr(a)}; ${m}b/${m + n} = ${fr(P[1])} ⇒ b = ${fr(b)}.`, `${vx}/${parn(a)} + ${vy}/${parn(b)} = 1.`); L = intL([b, a, -a * b]); break; }
      case 'median': { const {A, B, C} = d, D = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2]; st.push(`The median from A goes to the mid-point of BC: D = ${PT(D)}.`, slopeSteps(A, D, vx, vy)); if (A[0] === D[0]) L = [1, 0, -A[0]]; else { const m = (D[1] - A[1]) / (D[0] - A[0]); st.push(pmStep(A, m, vx, vy)); L = pmLine(A, m); } break; }
      case 'alt': { const {A, B, C} = d, mBC = (C[1] - B[1]) / (C[0] - B[0]), m = -1 / mBC; st.push(`The altitude from A is perpendicular to BC. m(BC) = ${fr(mBC)}, so its slope is ${fr(m)}.`, pmStep(A, m, vx, vy)); L = pmLine(A, m); break; }
      case 'meetPerp': case 'meetPar': { const P = meetL(d.L1, d.L2), m0 = -d.L0[0] / d.L0[1], m = d.how === 'meetPar' ? m0 : -1 / m0; st.push(`Solve ${eqG(d.L1, vx, vy)} and ${eqG(d.L2, vx, vy)} together: they meet at ${PT(P)}.`, `Slope of ${eqG(d.L0, vx, vy)} = ${fr(m0)}, so the required slope is ${fr(m)}.`, pmStep(P, m, vx, vy)); L = pmLine(P, m); break; }
      case 'midHoriz': { const y = (d.y1 + d.y2) / 2; st.push(`A line equidistant from ${vy} = ${fr(d.y1)} and ${vy} = ${fr(d.y2)} is parallel to both, half-way: ${vy} = (${fr(d.y1)} + ${pn(d.y2)})/2 = ${fr(y)}.`); L = [0, 1, -y]; break; }
      case 'bisAxes': { st.push('The bisectors of the angles between the axes make 45° and 135° with the x-axis: slopes 1 and −1, through O.'); Ls = [[1, -1, 0], [1, 1, 0]]; break; }
      case 'sum': { const {P, s} = d, B_ = -(P[0] - P[1] + s), C_ = P[0] * s, disc = B_ * B_ - 4 * C_, as = [(-B_ - Math.sqrt(disc)) / 2, (-B_ + Math.sqrt(disc)) / 2];
        st.push(`Intercepts a and ${s} − a: ${vx}/a + ${vy}/(${s} − a) = 1. Through ${PT(P)}: ${fr(P[0])}/a + ${fr(P[1])}/(${s} − a) = 1.`, `Clear fractions: ${fr(P[0])}(${s} − a) + ${fr(P[1])}a = a(${s} − a) ⇒ a² ${B_ < 0 ? '−' : '+'} ${fr(Math.abs(B_))}a + ${fr(C_)} = 0 ⇒ a = ${fr(as[0])} or ${fr(as[1])}.`, ...as.map(a => `a = ${fr(a)}, b = ${fr(s - a)}: ${vx}/${parn(a)} + ${vy}/${parn(s - a)} = 1 ⇒ ${eqG([s - a, a, -a * (s - a)], vx, vy)}.`)); Ls = as.map(a => intL([s - a, a, -a * (s - a)])); break; }
    }
    if (L) L = intL(L);
    return {res:Ls ? {Ls} : {L}, steps:st}; },
  gen: d => { const L = d.L, [vx, vy] = d.vars || ['x', 'y'], [A, B, C] = L, m = B ? -A / B : null, xi = A ? -C / A : null, yi = B ? -C / B : null, st = [];
    if (!A) st.push(`No ${vx}-term: ${vy} = ${fr(-C / B)}, a horizontal line (slope 0, no ${vx}-intercept${C ? '' : ' other than the whole axis'}).`);
    else if (!B) st.push(`No ${vy}-term: ${vx} = ${fr(-C / A)}, a vertical line (slope not defined, no ${vy}-intercept).`);
    else { st.push(`Slope m = −A/B = −(${fr(A)})/(${fr(B)}) = ${fr(m)}.`); st.push(`${vx}-intercept: put ${vy} = 0 ⇒ ${vx} = −C/A = ${fr(xi)}. ${vy}-intercept: put ${vx} = 0 ⇒ ${vy} = −C/B = ${fr(yi)}.`); if (C) st.push(`Intercept form: ${vx}/${parn(xi)} + ${vy}/${parn(yi)} = 1.`); }
    return {res:{m, xi, yi}, steps:st}; },
  pdist: d => { const {P, L} = d, n = L[0] * P[0] + L[1] * P[1] + L[2], r2 = L[0] * L[0] + L[1] * L[1], dd = Math.abs(n) / Math.sqrt(r2);
    return {res:{d:dd}, steps:[`d = |A x₁ + B y₁ + C| / √(A² + B²).`, `= |${fr(L[0])}(${fr(P[0])}) + ${pn(L[1])}(${fr(P[1])}) + ${pn(L[2])}| / √(${fr(L[0] * L[0])} + ${fr(L[1] * L[1])}) = ${fr(Math.abs(n))}/${rootTxt(r2)}.`, `d = ${Number.isInteger(Math.sqrt(r2)) ? fr(dd) : fmt(dd, 4)}.`]}; },
  pardist: d => { const {L1, L2} = d, k = L2[0] / L1[0] || L2[1] / L1[1], c2 = L2[2] / k, r2 = L1[0] * L1[0] + L1[1] * L1[1], dd = Math.abs(L1[2] - c2) / Math.sqrt(r2);
    return {res:{d:dd}, steps:[k !== 1 ? `Make the x and y coefficients the same: divide the second line by ${fr(k)}: ${lin2(L1[0], L1[1], 0)} + ${pn(c2)} = 0.` : 'The x and y coefficients already match.', `d = |C₁ − C₂| / √(A² + B²) = |${fr(L1[2])} − ${pn(c2)}| / √${fr(r2)} = ${fr(Math.abs(L1[2] - c2))}/${rootTxt(r2)} = ${fr(dd)}.`]}; },
  meet: d => { const {L1, L2} = d, [vx, vy] = d.vars || ['x', 'y'], P = meetL(L1, L2), st = [`Solve ${eqG(L1, vx, vy)} and ${eqG(L2, vx, vy)} together.`];
    if (!P){ const same = Math.abs(L1[0] * L2[2] - L2[0] * L1[2]) < 1e-9 && Math.abs(L1[1] * L2[2] - L2[1] * L1[2]) < 1e-9; st.push(same ? 'One equation is a multiple of the other: the same line, so every point is common (infinitely many solutions).' : 'Equal slopes, different intercepts: the lines are parallel and never meet (no solution).'); return {res:same ? {same:true} : {none:true}, steps:st}; }
    st.push(`Eliminating gives ${vx} = ${fr(P[0])}; substituting back, ${vy} = ${fr(P[1])}.`, `Check: ${fr(L1[0] * P[0] + L1[1] * P[1] + L1[2])} = 0 and ${fr(L2[0] * P[0] + L2[1] * P[1] + L2[2])} = 0 ✓`);
    return {res:{P}, steps:st}; },
  bev: d => { const {F, v, p} = d, q = F / (p - v), R = p * q;
    return {res:{q, R}, steps:[`Cost C = ${fr(v)}x + ${fr(F)}; revenue R = ${fr(p)}x.`, `Break-even: R = C ⇒ ${fr(p)}x = ${fr(v)}x + ${fr(F)} ⇒ ${fr(p - v)}x = ${fr(F)}.`, `x = ${fr(F)}/${fr(p - v)} = ${fr(q)} units; revenue = cost = ₹${fr(R)}. Each unit adds ₹${fr(p - v)} (price − variable cost) towards the fixed cost.`]}; },
  eqm: d => { const [a, b] = d.S, [c, e] = d.D, p = (e - b) / (a - c), q = a * p + b;
    return {res:{p, q}, steps:[`Supply q = ${eqY(a, b, 'p', 'q').slice(4)}; demand q = ${eqY(c, e, 'p', 'q').slice(4)}.`, `Equilibrium: supply = demand ⇒ ${fr(a - c)}p = ${fr(e - b)} ⇒ p = ${fr(p)}.`, `q = ${fr(a)}(${fr(p)}) ${b < 0 ? '−' : '+'} ${fr(Math.abs(b))} = ${fr(q)}.`]}; }
});
const lnAns = (d, r) => r.Ls ? r.Ls.map(L => lnDisp(L, d)).join('; ') : lnDisp(r.L, d);

/* ---------- line scene (shared by Sections 5–9) ---------- */
function lnWin(pts, lines){
  const P = pts.slice(); lines.forEach(L => { if (L[0] && Math.abs(L[2] / L[0]) < 60) P.push([-L[2] / L[0], 0]); if (L[1] && Math.abs(L[2] / L[1]) < 60) P.push([0, -L[2] / L[1]]); });
  const big = Math.max(4, ...P.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1])))); return winEq(P.length ? P : [[-5, -5], [5, 5]], Math.max(1.2, big * 0.12));
}
const growL = (P, w, L, C, t, color, wd = 2.8) => {    // draw L outward from point C as t goes 0 → 1
  const big = 2 * Math.max(w.x1 - w.x0, w.y1 - w.y0), dir = L[1] ? [1, -L[0] / L[1]] : [0, 1], n = Math.hypot(...dir), u = [dir[0] / n, dir[1] / n], s = big * t;
  P.seg(C[0] - u[0] * s, C[1] - u[1] * s, C[0] + u[0] * s, C[1] + u[1] * s, color, wd);
};
const footOf = (L, p) => { const k = (L[0] * p[0] + L[1] * p[1] + L[2]) / (L[0] * L[0] + L[1] * L[1]); return [p[0] - k * L[0], p[1] - k * L[1]]; };
const anyPt = L => L[1] ? [0, -L[2] / L[1]] : [-L[2] / L[0], 0];
const COL = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--accent)'];

/* =========================================================================================
   5 · SLOPE OF A LINE
   ========================================================================================= */
const SL_ITEMS = () => [
  mk('Self-check: inclination 135°', 'Book', 'incl', {deg:135}, 'Find the slope of a line whose inclination is 135°.', r => 'm = ' + r.mt),
  mk('Inclination 60°', 'Core', 'incl', {deg:60}, 'Find the slope of a line inclined at 60° to the positive x-axis.', r => 'm = ' + r.mt),
  mk('Slope −√3 → inclination?', 'Core', 'incl2', {mt:'−√3'}, 'A line has slope −√3. Find its inclination.', r => 'θ = ' + r.deg + '°'),
  mk('Slope 1 → inclination?', 'Core', 'incl2', {mt:'1'}, 'A line has slope 1. Find its inclination.', r => 'θ = ' + r.deg + '°'),
  mk('Case 12 (i): slope of road AB', 'Book', 'slope', {A:[1, 2], B:[4, 6]}, 'Traffic signals A(1, 2) and B(4, 6) are joined by a straight road. Find the slope of AB.', r => 'm = ' + fr(r.m)),
  mk('Slope of (−2, 3) and (4, −5)', 'Core', 'slope', {A:[-2, 3], B:[4, -5]}, 'Find the slope of the line through (−2, 3) and (4, −5).', r => 'm = ' + fr(r.m)),
  mk('Slope of (3, 1) and (3, 7)', 'Core', 'slope', {A:[3, 1], B:[3, 7]}, 'Find the slope of the line through (3, 1) and (3, 7).', r => 'not defined (vertical line x = 3)'),
  mk('Slope of (−1, 4) and (5, 4)', 'Core', 'slope', {A:[-1, 4], B:[5, 4]}, 'Find the slope of the line through (−1, 4) and (5, 4).', r => 'm = 0 (horizontal)'),
  mk('Find k: slope through (2, k), (4, 7) is 3', 'Exam', 'sk', {A:[2, null], B:[4, 7], m:3}, 'The line through (2, k) and (4, 7) has slope 3. Find k.', r => 'k = ' + fr(r.k)),
  mk('Self-check: (1, 1), (2, 3), (4, 7) by slopes', 'Book', 'colS', {pts:[[1, 1], [2, 3], [4, 7]]}, 'Use slopes to decide whether (1, 1), (2, 3), (4, 7) are collinear.', r => r.col ? 'collinear' : 'not collinear'),
  mk('Case 12 (iv): A, B, C by slopes', 'Book', 'colS', {pts:[[1, 2], [4, 6], [7, 3]]}, 'Are A(1, 2), B(4, 6), C(7, 3) collinear? Use slopes.', r => r.col ? 'collinear' : 'not collinear'),
  mk('Case 11 (i): Electronics profit per month', 'Book', 'slope', {A:[2, 5], B:[8, 17], vars:['x', 'y']}, 'An e-commerce site earns ₹5 lakh profit from Electronics in month 2 and ₹17 lakh in month 8 (a straight line). Find the rate of change of profit.', r => `₹${fr(r.m)} lakh per month`,
    'Slope = rise/run = extra profit per extra month. It is the growth rate a manager reports: here profit grows by ₹2 lakh every month.'),
  mk('Case 13 (i): share price growth per month', 'Book', 'slope', {A:[3, 350], B:[7, 550]}, 'Stock A rises linearly: ₹350 after 3 months and ₹550 after 7 months. Find the monthly rate of appreciation.', r => `₹${fr(r.m)} per month`,
    'For a straight-line price path the slope is the rupees gained per month. Comparing slopes compares how fast two investments grow.'),
  mk('CYP 6: cost per extra shoe', 'Book', 'slope', {A:[30, 1500], B:[50, 2000], vars:['q', 'C']}, '30 shoes cost ₹1,500 and 50 shoes cost ₹2,000 (linear cost). Find the slope and say what it means.', r => `₹${fr(r.m)} per extra shoe`,
    'The slope of a cost line is the variable cost per unit (marginal cost): each extra shoe adds ₹25. The intercept (₹750, Section 7) is the fixed cost.'),
  mk('Taxi fare per extra km', 'Commerce', 'slope', {A:[4, 110], B:[12, 230], vars:['d', 'F']}, 'A taxi app charges ₹110 for a 4 km ride and ₹230 for a 12 km ride (a straight-line tariff). Find the fare per extra km.', r => `₹${fr(r.m)} per km`,
    'The slope of a tariff line is the price of one more unit (here one more km). Apps compare plans by this per-km rate; the intercept is the base fare.'),
  mk('Book Ex 1: tickets lost per ₹1 rise', 'Book', 'slope', {A:[400, 1200], B:[450, 900], vars:['p', 'q']}, '1,200 tickets are demanded at ₹400 and 900 at ₹450. Find the slope of the demand line (q against p) and interpret it.', r => `${fr(r.m)}: 6 fewer tickets for each ₹1 rise`,
    'A demand line slopes downward: a negative slope means a higher price sells fewer units. The size of the slope shows how sensitive buyers are.')];
function slScene(it, t){
  const d = it.d; let A, B, deg, ex = '';
  if (it.k === 'incl' || it.k === 'incl2'){ deg = it.k === 'incl' ? d.deg : it.res.deg; A = [0, 0]; B = deg === 90 ? [0, 4] : [4 * Math.cos(deg * Math.PI / 180) / Math.max(Math.abs(Math.cos(deg * Math.PI / 180)), Math.abs(Math.sin(deg * Math.PI / 180))), 4 * Math.sin(deg * Math.PI / 180) / Math.max(Math.abs(Math.cos(deg * Math.PI / 180)), Math.abs(Math.sin(deg * Math.PI / 180)))]; }
  else if (it.k === 'colS'){ A = d.pts[0]; B = d.pts[2]; }
  else { A = d.A.map(v => v == null ? it.res.k : v); B = d.B.map(v => v == null ? it.res.k : v); }
  const pts = it.k === 'colS' ? d.pts : [A, B], money = Math.max(...pts.flat().map(Math.abs)) > 60;
  const w = money ? {x0:Math.min(0, ...pts.map(p => p[0])) - 1, x1:Math.max(...pts.map(p => p[0])) * 1.25, y0:0, y1:Math.max(...pts.map(p => p[1])) * 1.3} : winEq(pts.concat([[-4, -4], [4, 4]]), 1.2);
  if (money && it.d.vars && it.d.vars[0] === 'p'){ w.x0 = 0; w.x1 = 650; w.y1 = 3800; }
  const P = money ? planeU(w, 'sl') : planeW(w, 'sl');
  if (it.k === 'colS'){ const [a, b, c] = d.pts, s1 = seg01(t, 0, 0.45), s2 = seg01(t, 0.5, 0.95);
    if (s1 > 0) P.seg(a[0], a[1], lerp(a[0], b[0], s1), lerp(a[1], b[1], s1), 'var(--a2)', 3.2); if (s2 > 0) P.seg(b[0], b[1], lerp(b[0], c[0], s2), lerp(b[1], c[1], s2), 'var(--a3)', 3.2);
    d.pts.forEach((p, i) => P.pt(p[0], p[1], 'var(--ink)', 'ABC'[i] + PT(p)));
    $('#slG').innerHTML = svgAdd(P, 'slopes of AB and BC', '');
    $('#slR').innerHTML = `<div class="stats-row">${stat('m(AB)', s1 >= 1 ? fr(it.res.m1) : '…', 'a2')}${stat('m(BC)', s2 >= 1 ? fr(it.res.m2) : '…', 'a3')}</div><p class="note">${t > 0.99 ? (it.res.col ? 'Equal slopes through the shared point B: one straight line.' : 'Different slopes: the path bends at B.') : 'Walking A → B, then B → C…'}</p>`; return; }
  const L = lineThrough(A, B); drawL(P, w, L, 'var(--muted)', 1.6, '5 5');
  if (deg == null && A[0] !== B[0]){ const s1 = seg01(t, 0, 0.4), s2 = seg01(t, 0.4, 0.8), C = [B[0], A[1]];
    if (s1 > 0) P.seg(A[0], A[1], lerp(A[0], C[0], s1), A[1], 'var(--a2)', 3.4); if (s2 > 0) P.seg(C[0], C[1], C[0], lerp(C[1], B[1], s2), 'var(--a3)', 3.4);
    if (s1 >= 1) ex += `<text x="${(P.X(A[0]) + P.X(C[0])) / 2}" y="${P.Y(A[1]) + (B[1] > A[1] ? 18 : -8)}" text-anchor="middle" style="fill:var(--a2);font-weight:700">run ${fr(B[0] - A[0])}</text>`;
    if (s2 >= 1) ex += `<text x="${P.X(C[0]) + 8}" y="${(P.Y(C[1]) + P.Y(B[1])) / 2}" style="fill:var(--a3);font-weight:700">rise ${fr(B[1] - A[1])}</text>`;
    if (t > 0.8) drawL(P, w, L, 'var(--a1)', 3);
  } else if (deg != null){ const s = seg01(t, 0, 0.7), a = deg * s, r = 46, cx = P.X(0), cy = P.Y(0), ex2 = cx + r * Math.cos(a * Math.PI / 180), ey2 = cy - r * Math.sin(a * Math.PI / 180);
    ex += `<path d="M${cx + r},${cy} A${r},${r} 0 0 0 ${ex2},${ey2}" style="fill:none;stroke:var(--a2);stroke-width:3"/><text x="${cx + r + 6}" y="${cy - 10}" style="fill:var(--a2);font-weight:700">θ = ${Math.round(a)}°</text>`;
    const rad = a * Math.PI / 180; P.seg(-20 * Math.cos(rad), -20 * Math.sin(rad), 20 * Math.cos(rad), 20 * Math.sin(rad), 'var(--a1)', 3);
  } else if (t > 0.3) drawL(P, w, L, 'var(--a1)', 3);
  if (deg == null){ P.pt(A[0], A[1], 'var(--ink)', 'A' + PT(A), -8); P.pt(B[0], B[1], 'var(--ink)', 'B' + PT(B)); }
  $('#slG').innerHTML = svgAdd(P, 'slope as rise over run', ex);
  const m = deg != null ? (deg === 90 ? null : Math.tan(deg * Math.PI / 180)) : A[0] === B[0] ? null : (B[1] - A[1]) / (B[0] - A[0]);
  $('#slR').innerHTML = `<div class="stats-row">${stat('slope m', t > 0.79 ? (deg != null ? (TANS[deg] || fmt(m, 3)) : mTxt(m)) : '…', 'a1')}${stat('direction', m == null ? 'vertical' : m > 0 ? 'rises ↗' : m < 0 ? 'falls ↘' : 'flat →')}</div><p class="note">${deg != null ? 'Inclination θ is measured anticlockwise from the positive x-axis; m = tan θ.' : 'm = rise ÷ run: how much y changes for each 1 step of x.'}</p>`;
}
const slLoad = it => playLoop('sl', 3.5, t => slScene(it, t), 1);
RF.slope = () => `
<section class="panel">${secHead('slope', 'Slope is "rise per run": how much y changes when x goes up by 1. It is the rate of change a business reads off every straight-line graph.')}
 ${bigIdea('m = (y₂ − y₁)/(x₂ − x₁) = tan θ, where θ is the inclination (anticlockwise from the positive x-axis, 0° ≤ θ < 180°). m > 0 rises, m < 0 falls, m = 0 is horizontal, a vertical line has <b>no</b> slope. A, B, C are collinear ⇔ m(AB) = m(BC).')}
 <div class="ctrl">${rng('slT', 30, 0, 175, 5, 'inclination θ')}<span class="note" id="slTm"></span></div>
 ${player('sl', 'run, then rise, then the line')}
 ${sceneBox('sl')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('sl', {items:SL_ITEMS, gen:() => drillNext('slope'), load:slLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Marginal cost', 'On a cost line C = 25q + 750 the slope ₹25 is the cost of one more unit. Firms compare it with the price to decide whether extra output pays.')}
 ${bizCard('Growth rate', 'Profit of ₹5 lakh in month 2 and ₹17 lakh in month 8: slope ₹2 lakh per month. Investors compare slopes to compare growth.')}
 ${bizCard('Price sensitivity', 'A demand line with slope −6 loses 6 tickets per ₹1 rise. A steeper (more negative) slope means more price-sensitive buyers.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The slope of a line parallel to the y-axis is', opts:['not defined', '0', '1', '−1'], a:0, why:'Run = 0, and division by 0 is not defined.'})}
 ${tryM({q:'Inclination is measured from the', opts:['positive x-axis, anticlockwise', 'positive y-axis', 'negative x-axis', 'positive x-axis, clockwise'], a:0, why:'Book MCQ: θ is the angle from the positive x-axis, measured anticlockwise.'})}
 ${drillBox('slope')}
 ${traps(['Keep the same order on top and bottom: (y₂ − y₁)/(x₂ − x₁), not (y₂ − y₁)/(x₁ − x₂).', 'Vertical line: slope not defined (not 0). Horizontal: slope 0.', 'Obtuse inclination ⇒ negative slope: tan 135° = −1.'])}</section>`;
AF.slope = () => { const f = () => { const v = vOf('slT'); $('#slTv').textContent = v + '°'; $('#slTm').textContent = v === 90 ? 'm not defined' : 'm = tan θ ≈ ' + fmt(Math.tan(v * Math.PI / 180), 3); if (TANS[v] != null) slLoad(mk('θ = ' + v + '°', 'Core', 'incl', {deg:v}, '', r => '')); else { PLAY.sl && (PLAY.sl.on = false); slScene({k:'incl', d:{deg:v}, res:{}}, 1); } };
  $('#slT').oninput = f; $('#slTv').textContent = vOf('slT') + '°'; };

defDrill('slope', {sec:'slope', title:'Slope', gens:[
  () => { let A, B; do { A = rp(-7, 7); B = rp(-7, 7); } while (A[0] === B[0]); return DR(mk(`Slope of ${PT(A)} and ${PT(B)}`, 'New', 'slope', {A, B}, `Find the slope of the line through ${PT(A)} and ${PT(B)}.`, r => 'm = ' + fr(r.m)), {ans:(B[1] - A[1]) / (B[0] - A[0])}); },
  () => { const deg = pick([0, 30, 45, 60, 120, 135, 150]); return DR(mk(`Slope at inclination ${deg}°`, 'New', 'incl', {deg}, `Find the slope of a line with inclination ${deg}°.`, r => r.mt), {ans:Math.tan(deg * Math.PI / 180), ph:'e.g. √3 or −1/√3'}); },
  () => { const A = rp(-6, 6), run = nzr(-4, 4), m = nzr(-3, 3), B = [A[0] + run, A[1] + m * run], hideA = Math.random() < 0.5, d = hideA ? {A:[A[0], null], B, m} : {A, B:[B[0], null], m};
    const sh = p => `(${p.map(v => v == null ? 'k' : fr(v)).join(', ')})`;
    return DR(mk(`Find k: slope ${m} through ${sh(d.A)}, ${sh(d.B)}`, 'New', 'sk', d, `The line through ${sh(d.A)} and ${sh(d.B)} has slope ${fr(m)}. Find k.`, r => 'k = ' + fr(r.k)), {ans:hideA ? A[1] : B[1]}); },
  () => { const A = rp(-5, 5), u = [nzr(1, 3), nzr(-3, 3)], col = Math.random() < 0.5, B = [A[0] + u[0], A[1] + u[1]], C = [A[0] + 2 * u[0], A[1] + 2 * u[1] + (col ? 0 : pick([-1, 1]))];
    return DR(mk(`Collinear by slopes? ${[A, B, C].map(PT).join(', ')}`, 'New', 'colS', {pts:[A, B, C]}, `Use slopes: are ${[A, B, C].map(PT).join(', ')} collinear? (yes / no)`, r => r.col ? 'yes, collinear' : 'no, not collinear'), {check:chkYN(col), ph:PH.yn}); }]});

/* =========================================================================================
   6 · PARALLEL & PERPENDICULAR LINES
   ========================================================================================= */
const PP_ITEMS = () => [
  mk('Practice Q3: find y (parallel lines)', 'Book', 'sk', {A:[3, null], B:[2, 7], par:[[-1, 4], [0, 6]]}, 'Find y if the line through (3, y) and (2, 7) is parallel to the line through (−1, 4) and (0, 6).', r => 'y = ' + fr(r.k)),
  mk('L₁ (2, 3)–(4, 7) and L₂ (0, 1)–(4, −1)', 'Book', 'rel', {P1:[[2, 3], [4, 7]], P2:[[0, 1], [4, -1]]}, 'L₁ passes through (2, 3) and (4, 7); L₂ through (0, 1) and (4, −1). Is L₁ perpendicular to L₂?', r => r.rel),
  mk('Practice Q6: parallelogram by slopes', 'Book', 'pgram', {pts:[[-2, -1], [4, 0], [3, 3], [-3, 2]]}, 'Without the distance formula, show that (−2, −1), (4, 0), (3, 3), (−3, 2) are the vertices of a parallelogram.', r => r.pgram ? 'parallelogram (both pairs of opposite sides parallel)' : 'not a parallelogram'),
  mk('A–R Q15: 3x + 4y − 7 = 0 and 6x + 8y + 5 = 0', 'Book', 'rel', {L1:[3, 4, -7], L2:[6, 8, 5]}, 'Are the lines 3x + 4y − 7 = 0 and 6x + 8y + 5 = 0 parallel, perpendicular or neither?', r => r.rel),
  mk('A–R Q17: 4x − 5y + 7 = 0 and 5x + 4y + 2 = 0', 'Book', 'rel', {L1:[4, -5, 7], L2:[5, 4, 2]}, 'How are 4x − 5y + 7 = 0 and 5x + 4y + 2 = 0 related?', r => r.rel),
  mk('y = 2x + 3 and 4x − 2y + 1 = 0', 'Core', 'rel', {L1:[2, -1, 3], L2:[4, -2, 1]}, 'Are y = 2x + 3 and 4x − 2y + 1 = 0 parallel, perpendicular or neither?', r => r.rel),
  mk('3x − y + 1 = 0 and x + 3y − 4 = 0', 'Core', 'rel', {L1:[3, -1, 1], L2:[1, 3, -4]}, 'Are 3x − y + 1 = 0 and x + 3y − 4 = 0 parallel, perpendicular or neither?', r => r.rel),
  mk('x + 2y = 3 and 2x + y = 3', 'Core', 'rel', {L1:[1, 2, -3], L2:[2, 1, -3]}, 'Are x + 2y = 3 and 2x + y = 3 parallel, perpendicular or neither?', r => r.rel),
  mk('Angle between slopes 2 and −3', 'Core', 'angle', {m1:2, m2:-3}, 'Find the acute angle between two lines with slopes 2 and −3.', r => `tan φ = ${fr(r.tan)}, φ = ${fmt(r.deg, 0)}°`),
  mk('Find k: ⊥ to slope 2', 'Exam', 'sk', {A:[null, 1], B:[3, 4], perp:[[0, 0], [1, 2]]}, 'The line through (k, 1) and (3, 4) is perpendicular to a line of slope 2. Find k.', r => 'k = ' + fr(r.k)),
  mk('Case 13 (iii): when do stocks A and B meet?', 'Book', 'rel', {L1:[50, -1, 200], L2:[50, -1, 300]}, 'Stock A: y = 50x + 200; stock B: y = 50x + 300 (₹, x months). Will they ever have the same price?', r => 'parallel: never the same price (B stays ₹100 higher)',
    'Equal slopes = equal growth rates. The gap set by the intercepts (₹100) never closes, so one investment is always ahead.'),
  mk('Two firms with the same variable cost', 'Commerce', 'rel', {L1:[40, -1, 5000], L2:[40, -1, 8000], vars:['q', 'C']}, 'Firm P: C = 40q + 5,000; firm Q: C = 40q + 8,000. How are the cost lines related?', r => 'parallel (same ₹40 per unit; Q always ₹3,000 dearer)',
    'Parallel cost lines mean the same variable cost per unit. The only difference is fixed cost, so the gap is the same at every output.'),
  mk('Price cut that changes the slope', 'Commerce', 'rel', {L1:[5, -1, 100], L2:[3, -1, 140], vars:['x', 'y']}, 'Supplier A charges y = 5x + 100, supplier B y = 3x + 140 (₹, x kg). Are the lines parallel? What does that mean?', r => 'neither: they cross (B is cheaper above 20 kg)',
    'Different slopes always cross somewhere: below the crossing one supplier is cheaper, above it the other. Section 9 finds the crossing point.')];
function ppScene(it, t){
  const d = it.d; let ex = '';
  if (it.k === 'pgram'){ const p = d.pts, w = winEq(p, 1.2), P = planeW(w, 'pp'), c = ['var(--a2)', 'var(--a3)', 'var(--a2)', 'var(--a3)'];
    p.forEach((a, i) => { const b = p[(i + 1) % 4], s = seg01(t, i / 4, (i + 1) / 4); if (s > 0) P.seg(a[0], a[1], lerp(a[0], b[0], s), lerp(a[1], b[1], s), c[i], 3.4); });
    p.forEach((a, i) => P.pt(a[0], a[1], 'var(--ink)', 'ABCD'[i] + PT(a), a[0] < 0 ? -8 : 8));
    $('#ppG').innerHTML = svgAdd(P, 'parallelogram sides by slopes', ''); $('#ppR').innerHTML = `<div class="stats-row">${stat('AB, CD', `${fr(it.res.m[0])}, ${fr(it.res.m[2])}`, 'a2')}${stat('BC, DA', `${fr(it.res.m[1])}, ${fr(it.res.m[3])}`, 'a3')}</div><p class="note">Same colour = same slope = parallel.</p>`; return; }
  let L1, L2;
  if (it.k === 'rel'){ L1 = d.L1 || lineThrough(...d.P1); L2 = d.L2 || lineThrough(...d.P2); }
  else if (it.k === 'angle'){ L1 = [d.m1, -1, 0]; L2 = [d.m2, -1, 0]; }
  else if (it.k === 'slope'){ const m2 = it.res.m; L1 = [-1 / m2, -1, 0]; L2 = [m2, -1, 0]; }
  else { const A = d.A.map(v => v == null ? it.res.k : v), B = d.B.map(v => v == null ? it.res.k : v); L1 = lineThrough(...(d.par || d.perp)); L2 = lineThrough(A, B); }
  const money = Math.abs(L1[2]) > 100 || Math.abs(L2[2]) > 100;
  if (money){ const w = {x0:0, x1:d.vars && d.vars[0] === 'q' ? 120 : 40, y0:0, y1:0}; w.y1 = 1.2 * Math.max(...[L1, L2].map(L => -(L[0] * w.x1 + L[2]) / L[1])); const P = planeU(w, 'pp');
    const s = seg01(t, 0, 0.5), u = seg01(t, 0.5, 1); [L1, L2].forEach((L, i) => { const g = i ? u : s; if (g > 0) P.seg(0, -L[2] / L[1], w.x1 * g, -(L[0] * w.x1 * g + L[2]) / L[1], COL[i], 3); });
    $('#ppG').innerHTML = svgAdd(P, 'two business lines', ''); $('#ppR').innerHTML = `<div class="stats-row">${stat('slope 1', fr(slopeOf(L1)), 'a1')}${stat('slope 2', fr(slopeOf(L2)), 'a2')}</div><p class="note">${t > 0.99 ? 'Verdict: <b>' + it.res.rel + '</b>' : 'Drawing both lines…'}</p>`; return; }
  const X = meetL(L1, L2), base = X || anyPt(L1), w = lnWin([base, anyPt(L1), anyPt(L2)].concat(it.k === 'sk' ? [it.d.A.map(v => v == null ? it.res.k : v), it.d.B.map(v => v == null ? it.res.k : v)] : []), [L1, L2]), P = planeW(w, 'pp');
  const a1 = Math.atan2(-L1[0], L1[1]), a2 = Math.atan2(-L2[0], L2[1]), s = seg01(t, 0.15, 0.9);
  let da = a2 - a1; while (da > Math.PI / 2) da -= Math.PI; while (da < -Math.PI / 2) da += Math.PI;
  drawL(P, w, L1, 'var(--a1)', 3);
  if (X){ const a = a1 + da * s, R = 2 * Math.max(w.x1 - w.x0, w.y1 - w.y0); P.seg(X[0] - R * Math.cos(a), X[1] - R * Math.sin(a), X[0] + R * Math.cos(a), X[1] + R * Math.sin(a), 'var(--a2)', 3);
    if (t > 0.9 && (it.res.rel === 'perpendicular' || it.k === 'slope')){ const r = 14, c1 = [Math.cos(a1), -Math.sin(a1)], c2 = [Math.cos(a2), -Math.sin(a2)], x = P.X(X[0]), y = P.Y(X[1]);
      ex += `<path d="M${x + r * c1[0]},${y + r * c1[1]} L${x + r * (c1[0] + c2[0])},${y + r * (c1[1] + c2[1])} L${x + r * c2[0]},${y + r * c2[1]}" style="fill:none;stroke:var(--ink);stroke-width:2"/>`; }
    P.pt(X[0], X[1], 'var(--ink)', t > 0.9 ? 'meet ' + PT(X.map(niceV)) : ''); }
  else { const off = seg01(t, 0, 0.9), B0 = anyPt(L1), B1 = footOf(L2, B0), Q = [lerp(B0[0], B1[0], off), lerp(B0[1], B1[1], off)]; drawL(P, w, [L1[0], L1[1], -(L1[0] * Q[0] + L1[1] * Q[1])], 'var(--a2)', 3); }
  $('#ppG').innerHTML = svgAdd(P, 'two lines and the angle between them', ex);
  const m1 = slopeOf(L1), m2 = slopeOf(L2);
  $('#ppR').innerHTML = `<div class="stats-row">${stat('m₁', isNaN(m1) ? '—' : fr(m1), 'a1')}${stat('m₂', isNaN(m2) ? '—' : fr(m2), 'a2')}${stat('m₁ × m₂', isNaN(m1 * m2) ? '—' : fr(m1 * m2))}</div><p class="note">${t > 0.95 ? (it.k === 'angle' ? `Angle φ = ${fmt(it.res.deg, 2)}°.` : it.k === 'sk' ? `k = ${fr(it.res.k)} makes the second line ${d.par ? 'parallel' : 'perpendicular'} to the first.` : it.k === 'slope' ? `Slopes ${fr(-1 / it.res.m)} and ${fr(it.res.m)} multiply to −1: <b>perpendicular</b>.` : 'Verdict: <b>' + it.res.rel + '</b>.') : 'The second line turns from the first one’s direction to its own.'}</p>`;
}
function ppTurn(t){   // slider demo: slope triangle (1, m) turned through 90° becomes (−m, 1): slope −1/m
  const m = vOf('ppM'), w = {x0:-6, x1:6, y0:-4.4, y1:4.4}, P = planeW(w, 'pp'), a = Math.PI / 2 * seg01(t, 0.1, 0.9), r = v => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  drawL(P, w, [m, -1, 0], 'var(--a1)', 3); const run = r([2, 0]), rise = r([0, 2 * m]), tip = r([2, 2 * m]);
  P.seg(0, 0, run[0], run[1], 'var(--a2)', 3.4); P.seg(run[0], run[1], tip[0], tip[1], 'var(--a3)', 3.4); if (a > 0) P.seg(-12 * tip[0], -12 * tip[1], 12 * tip[0], 12 * tip[1], 'var(--accent)', 2.6, '7 5');
  $('#ppG').innerHTML = svgAdd(P, 'a slope triangle turned through 90 degrees', '');
  $('#ppR').innerHTML = `<div class="stats-row">${stat('m', fr(m), 'a1')}${stat('turned by', Math.round(a * 180 / Math.PI) + '°')}${stat('new slope', t > 0.9 ? (m ? fr(-1 / m) : 'not defined') : '…', 'accent')}</div><p class="note">The triangle (run 1, rise ${fr(m)}) turned through 90° becomes (run ${fr(-m)}, rise 1): slope 1/(${fr(-m)}) = −1/m. That is why m₁m₂ = −1.</p>`;
}
const ppLoad = it => playLoop('pp', 3.5, t => ppScene(it, t), 1);
RF.parperp = () => `
<section class="panel">${secHead('parperp', 'Parallel lines climb at the same rate; perpendicular lines turn the slope triangle through a right angle.')}
 ${bigIdea('Parallel ⇔ m₁ = m₂. Perpendicular ⇔ m₁ m₂ = −1 (or one horizontal, one vertical). For a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0: parallel when a₁/a₂ = b₁/b₂ ≠ c₁/c₂, perpendicular when a₁a₂ + b₁b₂ = 0. Angle between lines: tan φ = |(m₂ − m₁)/(1 + m₁m₂)|.')}
 <div class="ctrl">${rng('ppM', 2, -3, 3, 0.5, 'slope m')}<button class="btn small" id="ppTurn">Turn the slope triangle 90°</button></div>
 ${player('pp', 'the second line turns into place')}
 ${sceneBox('pp')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('pp', {items:PP_ITEMS, gen:() => drillNext('parperp'), load:ppLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Same growth rate', 'Two investments rising ₹50 a month have parallel price lines: the one that starts ahead stays ahead by the same amount.')}
 ${bizCard('Same variable cost', 'Parallel cost lines differ only in fixed cost. Comparing firms, the gap between the lines is the fixed-cost difference.')}
 ${bizCard('Lines that cross', 'Different slopes always cross: one supplier or plan is cheaper below the crossing, the other above it.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'A line perpendicular to one with slope 3/4 has slope', opts:['−4/3', '4/3', '−3/4', '3/4'], a:0, why:'m₂ = −1/m₁ = −4/3.'})}
 ${tryM({q:'2x + 3y = 5 and 4x + 6y = 7 are', opts:['parallel', 'perpendicular', 'the same line', 'neither'], a:0, why:'2/4 = 3/6 ≠ 5/7: same slope, different lines.'})}
 ${drillBox('parperp')}
 ${traps(['Perpendicular: negative <b>reciprocal</b>, not just the negative: ⊥ to 2 is −1/2, not −2.', 'Equal slopes and equal intercepts = the same line, not two parallel lines.', 'Horizontal ⊥ vertical even though m₁m₂ cannot be computed.'])}</section>`;
AF.parperp = () => { const f = () => { $('#ppMv').textContent = fr(vOf('ppM')); playLoop('pp', 3, ppTurn, 0); };
  $('#ppM').oninput = f; $('#ppTurn').onclick = () => { f(); $('[data-play="pp"]').click(); }; $('#ppMv').textContent = fr(vOf('ppM')); };

defDrill('parperp', {sec:'parperp', title:'Parallel & perpendicular', gens:[
  () => { const L1 = [nzr(-5, 5), nzr(-5, 5), rnd(-9, 9)], kind = pick(['parallel', 'perpendicular', 'neither']), f = nzr(-2, 2);
    let L2 = kind === 'parallel' ? [L1[0] * f, L1[1] * f, L1[2] * f + nzr(-6, 6)] : kind === 'perpendicular' ? [L1[1] * f, -L1[0] * f, rnd(-9, 9)] : [L1[0] + nzr(-2, 2), L1[1], rnd(-9, 9)];
    const it = mk(`${eqG(L1)} and ${eqG(L2)}`, 'New', 'rel', {L1, L2}, `Are ${eqG(L1)} and ${eqG(L2)} parallel, perpendicular or neither?`, r => r.rel);
    return DR(it, {check:chkWord([it.res.rel === 'same line' ? 'same' : it.res.rel.slice(0, 5)], it.res.rel === 'neither' ? ['parallel', 'perpend'] : it.res.rel === 'parallel' ? ['not', 'perpend', 'neither'] : ['not', 'neither']), ph:'parallel, perpendicular or neither'}); },
  () => { const m = pick([2, -2, 3, -3, 1 / 2, -1 / 3, 3 / 4, -4 / 5]); const it = I(`Perpendicular to slope ${fr(m)}`, 'New', 'slope', {A:[0, 0], B:[1, -1 / m]}, {m:-1 / m}, `A line has slope ${fr(m)}. What is the slope of a line perpendicular to it?`, [`m₁m₂ = −1 ⇒ m₂ = −1/m₁ = −1/(${fr(m)}).`, `Answer: <b>${fr(-1 / m)}</b>`]);
    return DR(it, {ans:-1 / m}); },
  () => { const P1 = [rp(-4, 4)], u = [nzr(1, 3), nzr(-3, 3)]; P1.push([P1[0][0] + u[0], P1[0][1] + u[1]]); const perp = Math.random() < 0.5, m = perp ? -u[0] / u[1] : u[1] / u[0];
    const A = rp(-5, 5), run = pick([-2, -1, 1, 2, 3]) * (perp ? Math.abs(u[1]) : u[0]), B = [A[0] + run, A[1] + m * run], d = Object.assign({A:[A[0], null], B}, perp ? {perp:P1} : {par:P1});
    return DR(mk(`Find k: ${perp ? '⊥' : '∥'} to ${PT(P1[0])}–${PT(P1[1])}`, 'New', 'sk', d, `The line through (${fr(A[0])}, k) and ${PT(B)} is ${perp ? 'perpendicular' : 'parallel'} to the line through ${PT(P1[0])} and ${PT(P1[1])}. Find k.`, r => 'k = ' + fr(r.k)), {ans:A[1]}); }]});

/* =========================================================================================
   7 · FORMS OF THE EQUATION OF A LINE
   ========================================================================================= */
const lnItem = (t, tag, d, q, biz, pre, post) => mk(t, tag, 'line', d, q, r => lnAns(d, r), biz, pre, post);
const FM_ITEMS = () => [
  lnItem('Book Ex 3: lines ∥ to the axes through (−3, 5)', 'Book', {how:'axes', A:[-3, 5]}, 'Find the equations of the lines parallel to the axes and passing through (−3, 5).'),
  lnItem('Book Ex 4: perpendicular bisector of (2, 3), (6, −5)', 'Book', {how:'bis', A:[2, 3], B:[6, -5]}, 'Find the equation of the perpendicular bisector of the segment joining A(2, 3) and B(6, −5).'),
  lnItem('Book Ex 5: y-intercept −3, ⊥ to 3x − 2y + 5 = 0', 'Book', {how:'perpYi', c:-3, L0:[3, -2, 5]}, 'Find the equation of the line with y-intercept −3 that is perpendicular to 3x − 2y + 5 = 0.', null, [], ['(The book prints "slope 3/2 … y = (2/3)x − 3", two sign slips; its final answer 2x + 3y + 9 = 0 is right.)']),
  lnItem('Practice Q10: intercepts bisected at (2, 2)', 'Book', {how:'midInt', M:[2, 2]}, 'A line through (2, 2) has the part between the axes bisected at (2, 2). Find its equation. (Book Ex 6 shows such a line is x/a + y/b = 2.)'),
  lnItem('CYP 2: through (2, 2), intercepts add to 9', 'Book', {how:'sum', P:[2, 2], s:9}, 'Find the equation of the line through (2, 2) whose intercepts on the axes add up to 9.'),
  lnItem('Practice Q7: (4, 3) divides the intercepts 1 : 2', 'Book', {how:'ratioInt', P:[4, 3], m:1, n:2}, 'The point (4, 3) divides the part of a line between the axes in the ratio 1 : 2. Find the line.'),
  lnItem('CYP 5 (i): median through A', 'Book', {how:'median', A:[1, 4], B:[2, -3], C:[-1, -2]}, 'A(1, 4), B(2, −3), C(−1, −2) are the vertices of ΔABC. Find the median through A.'),
  lnItem('CYP 5 (ii): altitude through A', 'Book', {how:'alt', A:[1, 4], B:[2, -3], C:[-1, -2]}, 'For A(1, 4), B(2, −3), C(−1, −2), find the altitude through A.'),
  lnItem('CYP 5 (iii): perpendicular bisector of BC', 'Book', {how:'bis', A:[2, -3], B:[-1, -2]}, 'For B(2, −3) and C(−1, −2), find the perpendicular bisector of BC.'),
  lnItem('CYP 1: equidistant from y = 8 and y = −2', 'Book', {how:'midHoriz', y1:8, y2:-2}, 'Find the line equidistant from the lines y = 8 and y = −2.'),
  lnItem('CYP 4: bisectors of the angles between the axes', 'Book', {how:'bisAxes'}, 'Find the equations of the bisectors of the angles between the coordinate axes.'),
  lnItem('Practice Q4: intercepts −2 and 3', 'Book', {how:'ab', a:-2, b:3}, 'Find the equation of the line with x-intercept −2 and y-intercept 3.'),
  lnItem('Practice Q8: through (1, −2), ⊥ to x − 2y + 3 = 0', 'Book', {how:'perp', A:[1, -2], L0:[1, -2, 3]}, 'Find the line through (1, −2) perpendicular to x − 2y + 3 = 0.'),
  lnItem('Practice Q9: median through A(1, 2)', 'Book', {how:'median', A:[1, 2], B:[4, 6], C:[6, 4]}, 'Find the median through A of the triangle A(1, 2), B(4, 6), C(6, 4).'),
  lnItem('Practice Q5: through the meet of two lines, ⊥ to 5x − 3y = 7', 'Book', {how:'meetPerp', L1:[2, 3, -5], L2:[3, -2, -1], L0:[5, -3, -7]}, 'Find the line through the intersection of 2x + 3y = 5 and 3x − 2y = 1 that is perpendicular to 5x − 3y = 7.'),
  lnItem('A–R Q16: through (2, −5), slope 3/4', 'Book', {how:'pm', A:[2, -5], m:3 / 4}, 'Find the line through (2, −5) with slope 3/4. (The assertion claims 3x − 4y − 23 = 0: is it right?)', null, [], ['So the assertion\'s 3x − 4y − 23 = 0 is wrong (A false, R true: option (d)).']),
  lnItem('Case 12 (ii): road BC', 'Book', {how:'pts', A:[4, 6], B:[7, 3]}, 'Traffic signals B(4, 6) and C(7, 3). Find the equation of road BC.'),
  lnItem('Case 12 (iii): through G(4, 11/3) ∥ to AB', 'Book', {how:'pm', A:[4, 11 / 3], m:4 / 3}, 'A monitoring station is at the centroid G(4, 11/3). Find the line through G parallel to AB (slope 4/3).', null, [], ['The book prints 4x − 3y + 5 = 0: the sign of the constant is wrong (G gives 16 − 11 − 5 = 0).']),
  lnItem('Case 14 (ii): diagonal AC', 'Book', {how:'pts', A:[0, 0], B:[12, 8]}, 'A rectangular field has corners A(0, 0) and C(12, 8). Find the equation of the diagonal AC.'),
  lnItem('y = −2x + 5 from slope and intercept', 'Core', {how:'mc', m:-2, c:5}, 'Write the line with slope −2 and y-intercept 5 in general form.'),
  lnItem('Book Ex 1: demand line from two points', 'Book', {how:'pts', A:[400, 1200], B:[450, 900], vars:['p', 'q'], disp:'y'}, '1,200 tickets are demanded at ₹400 and 900 at ₹450. Find the linear demand equation q = mp + b.',
    'Two observations fix a straight demand line. Its intercept (3,600) is the demand if tickets were free; setting q = 0 gives the price that kills all demand (₹600).'),
  lnItem('CYP 6: cost line from two orders', 'Book', {how:'pts', A:[30, 1500], B:[50, 2000], vars:['q', 'C'], disp:'y'}, '30 shoes cost ₹1,500 and 50 shoes cost ₹2,000. Find the linear cost equation C in terms of q.',
    'Cost = variable cost × q + fixed cost. Two bills give the line; the slope (₹25) is the cost per extra shoe and the intercept (₹750) the fixed cost.'),
  lnItem('Case 11 (iv): new product line ∥ to Electronics', 'Book', {how:'pm', A:[1, 10], m:2, disp:'y'}, 'A new product line starts at ₹10 lakh profit in month 1 and grows at the same rate as Electronics (₹2 lakh a month). Find its equation, and its profit in month 6.',
    'Same rate of growth = parallel lines. Plugging in x = 6 turns the equation into a forecast.', [], ['Month 6: y = 2(6) + 8 = ₹20 lakh.']),
  lnItem('Case 13: stock C ⊥ to B’s line, starting at ₹800', 'Book', {how:'mc', m:-1 / 50, c:800}, 'Stock C starts at ₹800 at month 0 with a slope perpendicular to stock B’s (slope 50). Find its equation.',
    'A perpendicular slope here is a falling price (−₹1 every 50 months): the book uses it to practise m₁m₂ = −1.', ['Perpendicular to slope 50 ⇒ m = −1/50; y-intercept 800.']),
  lnItem('Salary with a fixed part and commission', 'Commerce', {how:'mc', m:0.05, c:15000, vars:['s', 'E'], disp:'y'}, 'A salesperson earns ₹15,000 a month plus 5% commission on sales s. Write the earnings line E.',
    'Fixed pay is the intercept, commission rate the slope. The same shape fits taxi fares (fixed + per km) and phone bills (rental + per minute).')];
function fmScene(it, t){
  const d = it.d, Ls = it.res.Ls || [it.res.L], vars = d.vars || ['x', 'y'];
  const pts = []; ['A', 'B', 'C', 'M', 'P'].forEach(k => { if (d[k]) pts.push([d[k][0], d[k][1], k]); });
  if (d.how === 'ab') pts.push([d.a, 0, 'A'], [0, d.b, 'B']); if (d.how === 'mc' || d.how === 'perpYi') pts.push([0, d.c, 'c']);
  const given = [d.L0, d.L1, d.L2].filter(Boolean);
  if (d.vars && d.vars[0] !== 'x' || d.how === 'mc' && Math.abs(d.c) > 100){   // money line: unequal units, first quadrant
    const L = Ls[0], xs = pts.map(p => p[0]), x1 = Math.max(10, ...xs) * 1.6, y = x => -(L[0] * x + L[2]) / L[1], ys = [y(0), y(x1)].concat(pts.map(p => p[1])), w = {x0:0, x1, y0:0, y1:Math.max(...ys) * 1.15}, P = planeU(w, 'fm');
    const g = seg01(t, 0.2, 1); P.seg(0, y(0), x1 * g, y(x1 * g), 'var(--a1)', 3); pts.forEach(p => P.pt(p[0], p[1], 'var(--ink)', PT(p))); if (g >= 1) P.pt(0, y(0), 'var(--a2)', 'intercept ' + fr(y(0)), 8, 16);
    $('#fmG').innerHTML = svgAdd(P, 'a business line', `<text x="${GW - 30}" y="${P.Y(0) - 6}" text-anchor="end" style="fill:var(--muted)">${vars[0]}</text><text x="${P.X(0) + 6}" y="34" style="fill:var(--muted)">${vars[1]}</text>`);
  } else {
    const w = lnWin(pts.length ? pts : [[0, 0]], Ls.concat(given)), P = planeW(w, 'fm');
    given.forEach(L => drawL(P, w, L, 'var(--muted)', 2, '6 5'));
    if (d.how === 'median' || d.how === 'alt'){ const {A, B, C} = d; P.seg(A[0], A[1], B[0], B[1], 'var(--ink)', 1.6); P.seg(B[0], B[1], C[0], C[1], 'var(--ink)', 1.6); P.seg(C[0], C[1], A[0], A[1], 'var(--ink)', 1.6); }
    if (d.how === 'bis') P.seg(d.A[0], d.A[1], d.B[0], d.B[1], 'var(--ink)', 1.6);
    if (d.how === 'midHoriz'){ drawL(P, w, [0, 1, -d.y1], 'var(--muted)', 2, '6 5'); drawL(P, w, [0, 1, -d.y2], 'var(--muted)', 2, '6 5'); }
    const g = seg01(t, 0.25, 1);
    Ls.forEach((L, i) => { const on = pts.find(p => onL(L, p)) || (d.how === 'meetPerp' ? meetL(d.L1, d.L2) : null) || footOf(L, [0, 0]); if (g > 0) growL(P, w, L, on, g, COL[i]); });
    pts.forEach(p => P.pt(p[0], p[1], 'var(--ink)', `${p[2]}${PT(p)}`, p[0] < (w.x0 + w.x1) / 2 ? -8 : 8));
    if (d.how === 'meetPerp'){ const X = meetL(d.L1, d.L2); P.pt(X[0], X[1], 'var(--a3)', 'meet ' + PT(X)); }
    if (d.how === 'bis' || d.how === 'median'){ const B = d.how === 'bis' ? d.A : d.B, C = d.how === 'bis' ? d.B : d.C; P.pt((B[0] + C[0]) / 2, (B[1] + C[1]) / 2, 'var(--a3)', 'mid'); }
    $('#fmG').innerHTML = svgAdd(P, 'line from the given data', '');
  }
  $('#fmR').innerHTML = t > 0.99 ? Ls.map(L => formsTable(L, vars)).join('') : `<p class="note">Given data first (dots${given.length ? ', dashed lines' : ''}); then the line grows out of a point it must pass through.</p>`;
}
const fmLoad = it => playLoop('fm', 3, t => fmScene(it, t), 1);
const FORMS_TBL = [['∥ x-axis through (h, k)', 'y = k'], ['∥ y-axis through (h, k)', 'x = h'], ['a point and the slope', 'y − y₁ = m(x − x₁)'], ['two points', 'y − y₁ = [(y₂ − y₁)/(x₂ − x₁)](x − x₁)'], ['slope and y-intercept', 'y = mx + c'], ['both intercepts', 'x/a + y/b = 1'], ['final answer', 'Ax + By + C = 0']];
RF.forms = () => `
<section class="panel">${secHead('forms', 'Read what you are given, choose the form that uses it directly, then tidy the answer into Ax + By + C = 0.')}
 ${bigIdea('Every form says the same thing: "the slope from a fixed point to (x, y) is m". Choose by the data: ' + FORMS_TBL.map(r => `${r[0]} → <b>${r[1]}</b>`).join(' · ') + '.')}
 <div class="ctrl">${num('fmX1', 1, -20, 20, 1, 'x₁')}${num('fmY1', 2, -20, 20, 1, 'y₁')}${num('fmX2', 5, -20, 20, 1, 'x₂')}${num('fmY2', -4, -20, 20, 1, 'y₂')}<button class="btn small" id="fmGo">Line through these two points</button></div>
 ${player('fm', 'the line grows from the given data')}
 ${sceneBox('fm')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('fm', {items:FM_ITEMS, gen:() => drillNext('forms'), load:fmLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Demand from two observations', 'Two (price, quantity) points give q = mp + b. Firms then predict sales at any price, and find the price that sells nothing (q = 0).')}
 ${bizCard('Cost from two bills', 'C = (variable cost)q + fixed cost: the slope and intercept separate the cost per unit from the overheads.')}
 ${bizCard('Pay, fares and tariffs', 'Fixed part + rate × usage: salary + commission, taxi base fare + per km, phone rental + per minute. All are y = mx + c.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The line with x-intercept −2 and y-intercept 3 is (Practice Q4)', opts:['3x − 2y + 6 = 0', '3x − 2y = 6', '3x + 2y = 6', '3x + 2y = −6'], a:0, why:'x/(−2) + y/3 = 1 ⇒ multiply by −6: 3x − 2y = −6.'})}
 ${tryM({q:'The line through (1, 1) perpendicular to 5x − 3y = 7 is (Practice Q5 answer)', opts:['3x + 5y − 8 = 0', '3x + 5y + 8 = 0', '5x + 3y − 8 = 0', '5x − 3y − 8 = 0'], a:0, why:'Slope 5/3 ⇒ perpendicular −3/5: y − 1 = −(3/5)(x − 1) ⇒ 3x + 5y − 8 = 0.'})}
 ${drillBox('forms')}
 ${traps(['Intercept form needs "= 1" and a "+" between the terms: 5x − 12y = 60 is x/12 + y/(−5) = 1.', 'Parallel to the x-axis means y = constant (not x = constant).', 'Clear fractions and move everything to one side before calling it the general form.'])}</section>`;
AF.forms = () => { $('#fmGo').onclick = () => { const A = [vOf('fmX1'), vOf('fmY1')], B = [vOf('fmX2'), vOf('fmY2')]; if (A[0] === B[0] && A[1] === B[1]) return; fmLoad(lnItem('your line', 'Core', {how:'pts', A, B}, '')); }; };

defDrill('forms', {sec:'forms', title:'Forms of a line', gens:[
  () => { let A, B; do { A = rp(-6, 6); B = rp(-6, 6); } while (A[0] === B[0]); const d = {how:'pts', A, B}, it = lnItem(`Line through ${PT(A)} and ${PT(B)}`, 'New', d, `Find the equation of the line through ${PT(A)} and ${PT(B)}.`); return DR(it, {check:chkLine(it.res.L), ph:PH.line}); },
  () => { const A = rp(-6, 6), m = pick([2, -3, 1 / 2, -2 / 3, 3 / 4, -1, 4]), d = {how:'pm', A, m}, it = lnItem(`Through ${PT(A)} with slope ${fr(m)}`, 'New', d, `Find the line through ${PT(A)} with slope ${fr(m)}.`); return DR(it, {check:chkLine(it.res.L), ph:PH.line}); },
  () => { const a = nzr(-6, 6), b = nzr(-6, 6), d = {how:'ab', a, b}, it = lnItem(`Intercepts ${a} and ${b}`, 'New', d, `Find the line with x-intercept ${fr(a)} and y-intercept ${fr(b)}.`); return DR(it, {check:chkLine(it.res.L), ph:PH.line}); },
  () => { const A = rp(-5, 5), L0 = [nzr(-4, 4), nzr(-4, 4), rnd(-9, 9)], how = pick(['par', 'perp']), d = {how, A, L0}, it = lnItem(`Through ${PT(A)} ${how === 'par' ? '∥' : '⊥'} to ${eqG(L0)}`, 'New', d, `Find the line through ${PT(A)} ${how === 'par' ? 'parallel' : 'perpendicular'} to ${eqG(L0)}.`); return DR(it, {check:chkLine(it.res.L), ph:PH.line}); },
  () => { let A, B; do { A = rp(-6, 6); B = rp(-6, 6); } while ((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2 || A[0] === B[0] && A[1] === B[1]); const d = {how:'bis', A, B}, it = lnItem(`Perpendicular bisector of ${PT(A)}, ${PT(B)}`, 'New', d, `Find the perpendicular bisector of the segment joining ${PT(A)} and ${PT(B)}.`); return DR(it, {check:chkLine(it.res.L), ph:PH.line}); }]});

/* =========================================================================================
   8 · GENERAL FORM & DISTANCES
   ========================================================================================= */
const genItem = (t, tag, L, q, biz, vars, post) => mk(t, tag, 'gen', vars ? {L, vars} : {L}, q, r => r.m == null ? 'vertical: slope not defined' : `m = ${fr(r.m)}${r.xi != null ? `, ${(vars || 'x')[0]}-intercept ${fr(r.xi)}` : ''}${r.yi != null ? `, ${(vars || ['x', 'y'])[1]}-intercept ${fr(r.yi)}` : ''}`, biz, [], post);
const GN_ITEMS = () => [
  genItem('3x + 4y − 12 = 0: slope and intercepts', 'Book', [3, 4, -12], 'Find the slope and the intercepts of 3x + 4y − 12 = 0.'),
  genItem('CYP 3: 5x − 12y = 60 in intercept form', 'Book', [5, -12, -60], 'Reduce 5x − 12y = 60 to intercept form and find its intercepts. (The length between the axes, 13, is in Section 2.)'),
  genItem('2x − 5y + 10 = 0', 'Core', [2, -5, 10], 'Find the slope and intercepts of 2x − 5y + 10 = 0.'),
  genItem('y = 4 as Ax + By + C = 0', 'Core', [0, 1, -4], 'For 0x + y − 4 = 0 (that is, y = 4), find the slope and intercepts.'),
  genItem('2x + 6 = 0', 'Core', [2, 0, 6], 'Describe the line 2x + 6 = 0 (A ≠ 0, B = 0).'),
  mk('Distance of (3, 4) from 3x + 4y − 5 = 0', 'Book', 'pdist', {P:[3, 4], L:[3, 4, -5]}, 'Find the distance of (3, 4) from the line 3x + 4y − 5 = 0. (Book "good to know" box.)', r => fr(r.d)),
  mk('Distance of (2, −1) from 4x − 3y + 9 = 0', 'Core', 'pdist', {P:[2, -1], L:[4, -3, 9]}, 'Find the distance of (2, −1) from 4x − 3y + 9 = 0.', r => fr(r.d)),
  mk('Distance of the origin from 12x + 5y = 26', 'Core', 'pdist', {P:[0, 0], L:[12, 5, -26]}, 'Find the distance of the origin from 12x + 5y = 26.', r => fr(r.d)),
  mk('Distance of (1, 2) from x + y − 5 = 0', 'Core', 'pdist', {P:[1, 2], L:[1, 1, -5]}, 'Find the distance of (1, 2) from x + y − 5 = 0.', r => `√2 ≈ ${fmt(r.d, 4)}`),
  mk('A–R Q15 lines: distance between them', 'Exam', 'pardist', {L1:[3, 4, -7], L2:[6, 8, 5]}, 'Find the distance between the parallel lines 3x + 4y − 7 = 0 and 6x + 8y + 5 = 0.', r => fr(r.d)),
  mk('5x − 12y + 4 = 0 and 5x − 12y − 22 = 0', 'Core', 'pardist', {L1:[5, -12, 4], L2:[5, -12, -22]}, 'Find the distance between 5x − 12y + 4 = 0 and 5x − 12y − 22 = 0.', r => fr(r.d)),
  genItem('Budget line 20x + 50y = 1,000', 'Commerce', [20, 50, -1000], 'A student has ₹1,000 for notebooks (₹20 each, x) and books (₹50 each, y): 20x + 50y = 1,000. Find the slope and intercepts, and say what they mean.',
    'The intercepts are the most of each good the money buys (50 notebooks or 20 books); the slope −2/5 is the price ratio: one more book costs 2.5 notebooks. This is the budget line of Class 11 Economics.', null, ['Meaning: 50 notebooks, or 20 books, or any mix on the line.']),
  genItem('Demand q = 3600 − 6p: choke price', 'Commerce', [6, 1, -3600], 'For the demand line 6p + q − 3600 = 0 (Book Ex 1), find the intercepts and interpret them.',
    'q-intercept 3,600 = tickets wanted if the price were zero; p-intercept ₹600 = the "choke price" at which nobody buys.', ['p', 'q']),
  mk('Shortest link road from a factory', 'Commerce', 'pdist', {P:[6, 8], L:[4, 3, -18]}, 'A highway runs along 4x + 3y − 18 = 0 (km). A factory at (6, 8) builds the shortest straight link road to it at ₹20 lakh per km. Find the length and the cost.', r => `${fr(r.d)} km; cost ₹${fr(r.d * 20)} lakh`,
    'The shortest road is the perpendicular. Planners use this distance to price access roads, pipelines and cables.', [], ['Cost = 6 × ₹20 lakh = ₹120 lakh.'])];
function gnScene(it, t){
  const d = it.d; let ex = '';
  if (it.k === 'gen'){ const L = d.L, vars = d.vars || ['x', 'y'], big = Math.abs(L[2]) > 100;
    if (big){ const xi = -L[2] / L[0], yi = -L[2] / L[1], w = {x0:0, x1:xi * 1.2, y0:0, y1:yi * 1.2}, P = planeU(w, 'gn'), g = seg01(t, 0, 0.6);
      P.seg(xi, 0, lerp(xi, 0, g), lerp(0, yi, g), 'var(--a1)', 3); if (t > 0.6) { P.pt(xi, 0, 'var(--a2)', `${vars[0]}-int ${fr(xi)}`, -8, -10); P.pt(0, yi, 'var(--a3)', `${vars[1]}-int ${fr(yi)}`); }
      $('#gnG').innerHTML = svgAdd(P, 'intercepts of a line', ''); }
    else { const w = lnWin([[0, 0]], [L]), P = planeW(w, 'gn'); if (t > 0.1) drawL(P, w, L, 'var(--a1)', 3);
      if (it.res.xi != null && t > 0.4) P.pt(it.res.xi, 0, 'var(--a2)', 'x-int ' + fr(it.res.xi), 8, 18); if (it.res.yi != null && t > 0.6) P.pt(0, it.res.yi, 'var(--a3)', 'y-int ' + fr(it.res.yi));
      if (it.res.m != null && it.res.yi != null && t > 0.8){ const y0 = it.res.yi; P.seg(0, y0, 1, y0, 'var(--a2)', 3); P.seg(1, y0, 1, y0 + it.res.m, 'var(--a3)', 3); }
      $('#gnG').innerHTML = svgAdd(P, 'slope and intercepts of a line', ''); }
    $('#gnR').innerHTML = `<div class="stats-row">${stat('m = −A/B', it.res.m == null ? 'not defined' : fr(it.res.m), 'a1')}${stat('x-int = −C/A', it.res.xi == null ? '—' : fr(it.res.xi), 'a2')}${stat('y-int = −C/B', it.res.yi == null ? '—' : fr(it.res.yi), 'a3')}</div>`; return; }
  if (it.k === 'pdist'){ const {P: Q, L} = d, F = footOf(L, Q), w = lnWin([Q, F], [L]), P = planeW(w, 'gn'), g = seg01(t, 0.2, 0.9);
    drawL(P, w, L, 'var(--a1)', 3); P.seg(Q[0], Q[1], lerp(Q[0], F[0], g), lerp(Q[1], F[1], g), 'var(--a3)', 3.2, '6 4'); P.pt(Q[0], Q[1], 'var(--ink)', 'P' + PT(Q)); if (g >= 1) P.pt(F[0], F[1], 'var(--a3)', 'foot');
    $('#gnG').innerHTML = svgAdd(P, 'perpendicular distance from a point to a line', ''); $('#gnR').innerHTML = `<div class="stats-row">${stat('distance', g >= 1 ? (Number.isInteger(it.res.d * 1000) ? fr(it.res.d) : fmt(it.res.d, 4)) : fmt(g * it.res.d, 2), 'a3')}</div><p class="note">The shortest way to a line is at right angles to it.</p>`; return; }
  const {L1, L2} = d, k = L2[0] / L1[0], L2n = [L1[0], L1[1], L2[2] / k], Q = anyPt(L1), F = footOf(L2n, Q), w = lnWin([Q, F], [L1, L2n]), P = planeW(w, 'gn'), g = seg01(t, 0.2, 0.9);
  drawL(P, w, L1, 'var(--a1)', 3); drawL(P, w, L2n, 'var(--a2)', 3); P.seg(Q[0], Q[1], lerp(Q[0], F[0], g), lerp(Q[1], F[1], g), 'var(--a3)', 3.2, '6 4');
  $('#gnG').innerHTML = svgAdd(P, 'distance between parallel lines', ''); $('#gnR').innerHTML = `<div class="stats-row">${stat('gap', g >= 1 ? fr(it.res.d) : fmt(g * it.res.d, 2), 'a3')}</div><p class="note">Any perpendicular between the two lines has the same length.</p>`;
}
const gnLoad = it => playLoop('gn', 3, t => gnScene(it, t), 1);
RF.general = () => `
<section class="panel">${secHead('general', 'Ax + By + C = 0 holds every line. Its coefficients give the slope and intercepts at once, and the distance of any point from it.')}
 ${bigIdea('Ax + By + C = 0 (A, B not both 0) is always a straight line. Slope m = −A/B, x-intercept −C/A, y-intercept −C/B. B = 0: vertical; A = 0: horizontal. Distance of (x₁, y₁) from it = |Ax₁ + By₁ + C|/√(A² + B²); between parallel lines Ax + By + C₁ = 0 and Ax + By + C₂ = 0 it is |C₁ − C₂|/√(A² + B²).')}
 <div class="ctrl">${num('gnA', 3, -20, 20, 1, 'A')}${num('gnB', 4, -20, 20, 1, 'B')}${num('gnC', -12, -60, 60, 1, 'C')}<button class="btn small" id="gnGo">Read this line</button></div>
 ${player('gn', 'intercepts, then the slope step')}
 ${sceneBox('gn')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('gn', {items:GN_ITEMS, gen:() => drillNext('general'), load:gnLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Budget line', 'p₁x + p₂y = M: the intercepts are the most of each good, the slope −p₁/p₂ is what one unit of x costs in units of y.')}
 ${bizCard('Choke price', 'The price-intercept of a demand line is the price at which sales fall to zero: a ceiling for any pricing plan.')}
 ${bizCard('Access roads and pipes', 'The perpendicular distance from a site to a road or pipeline is the shortest (cheapest) connection.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The slope of 4x − 2y + 7 = 0 is', opts:['2', '−2', '1/2', '−1/2'], a:0, why:'m = −A/B = −4/(−2) = 2.'})}
 ${tryM({q:'The distance of (0, 0) from 3x + 4y = 10 is', opts:['2', '10', '5/2', '7'], a:0, why:'|0 + 0 − 10|/√(9 + 16) = 10/5 = 2.'})}
 ${drillBox('general')}
 ${traps(['Slope is −A/B: keep the minus sign.', 'Before |C₁ − C₂|/√(A² + B²), make the x and y coefficients of both lines identical.', 'The distance formula needs the line as Ax + By + C = 0 (everything on one side).'])}</section>`;
AF.general = () => { $('#gnGo').onclick = () => { const L = [vOf('gnA'), vOf('gnB'), vOf('gnC')]; if (!L[0] && !L[1]) return; gnLoad(genItem('your line', 'Core', L, '')); }; };

defDrill('general', {sec:'general', title:'General form & distance', gens:[
  () => { const A = nzr(-6, 6), B = nzr(-6, 6), C = nzr(-4, 4) * Math.abs(lcmI(A, B)), L = [A, B, C];
    const it = genItem(`${eqG(L)}: slope and intercepts`, 'New', L, `For ${eqG(L)}, find the slope, the x-intercept and the y-intercept (in that order).`);
    const c3 = chkNumsL([-A / B, -C / A, -C / B], true); return DR(it, {check:v => c3(String(v).replace(/\b[xy]\s*-\s*intercepts?\s*(=|is)?/gi, '').replace(/\b(slope|m)\s*(=|is)?/gi, '')), ph:'m, a, b e.g. −3/4, 4, 3'}); },
  () => { const [p, q] = pick([[3, 4], [5, 12], [8, 6], [4, 3], [12, 5]]), L0 = [p * pick([-1, 1]), q * pick([-1, 1])], P = rp(-5, 5), dd = rnd(1, 5), r = Math.hypot(p, q), s = pick([-1, 1]), C = s * dd * r - L0[0] * P[0] - L0[1] * P[1], L = [L0[0], L0[1], C];
    return DR(mk(`Distance of ${PT(P)} from ${eqG(L)}`, 'New', 'pdist', {P, L}, `Find the distance of ${PT(P)} from ${eqG(L)}.`, r_ => fr(r_.d)), {ans:dd}); },
  () => { const [p, q] = pick([[3, 4], [5, 12], [8, 6], [1, 1]]), c1 = rnd(-12, 12), c2 = c1 + nzr(-15, 15), f = pick([1, 1, 2, 3]), L1 = [p, q, c1], L2 = [f * p, f * q, f * c2];
    return DR(mk(`Gap between ${eqG(L1)} and ${lin2(...L2)} = 0`, 'New', 'pardist', {L1, L2}, `Find the distance between the parallel lines ${eqG(L1)} and ${lin2(...L2)} = 0.`, r => fr(r.d)), {ans:Math.abs(c1 - c2) / Math.hypot(p, q), ph:'a number, a/b or √'}); }]});

/* =========================================================================================
   9 · WHERE LINES MEET — break-even & equilibrium
   ========================================================================================= */
const meetItem = (t, tag, L1, L2, q, biz, vars, post, ansF) => mk(t, tag, 'meet', vars ? {L1, L2, vars} : {L1, L2}, q, ansF || (r => r.P ? PT(r.P) : r.same ? 'the same line: infinitely many points' : 'no point: the lines are parallel'), biz, [], post);
const MT_ITEMS = () => [
  mk('Book Ex 2: supply q = 30p − 45, demand q = −15p + 855', 'Book', 'eqm', {S:[30, -45], D:[-15, 855]}, 'Supply q = 30p − 45 and demand q = −15p + 855. Find the equilibrium price and quantity.', r => `price ₹${fr(r.p)}, quantity ${fr(r.q)}`,
    'Equilibrium is where buyers want exactly what sellers offer. Above ₹20 there is a surplus (prices fall); below it a shortage (prices rise).'),
  meetItem('Practice Q5 (step): 2x + 3y = 5 and 3x − 2y = 1', 'Book', [2, 3, -5], [3, -2, -1], 'Find where 2x + 3y = 5 and 3x − 2y = 1 meet.'),
  meetItem('Case 11 (iii): when are the two profits equal?', 'Book', [2, -1, 1], [1, -1, 5], 'Electronics profit: y = 2x + 1; Fashion: y = x + 5 (₹ lakh, month x). In which month are the profits equal, and what is the profit?', 'Two growth lines cross once: before month 4 Fashion earns more, after it Electronics does.', null, null, r => `month ${fr(r.P[0])}, profit ₹${fr(r.P[1])} lakh`),
  meetItem('Case 13 (iii): stocks A and B', 'Book', [50, -1, 200], [50, -1, 300], 'Stock A: y = 50x + 200, stock B: y = 50x + 300. When do they have the same price?', 'Parallel price lines never cross: B stays ₹100 ahead for ever.'),
  meetItem('Case 13 (iv): A reaches ₹650', 'Book', [50, -1, 200], [0, 1, -650], 'Stock A (y = 50x + 200) is bought at month 3 and sold when it reaches ₹650. How many months after purchase is it sold?', 'A target price is a horizontal line; where the price line crosses it is the selling date.', null, ['Bought at month 3, sold at month 9: <b>6 months</b> later.'], r => '6 months after purchase (month 9)'),
  mk('A–R Q18: C = 50x + 2000, R = 100x', 'Book', 'bev', {F:2000, v:50, p:100}, 'Cost C = 50x + 2,000 and revenue R = 100x. Find the break-even output. (Break-even means R = C, not R = 0.)', r => `${fr(r.q)} units`),
  meetItem('x + y = 7 and x − y = 1', 'Core', [1, 1, -7], [1, -1, -1], 'Solve x + y = 7 and x − y = 1 by finding where the lines meet.'),
  meetItem('2x + y = 4 and 4x + 2y = 8', 'Core', [2, 1, -4], [4, 2, -8], 'Where do 2x + y = 4 and 4x + 2y = 8 meet?'),
  meetItem('x = 3 and y = −2', 'Core', [1, 0, -3], [0, 1, 2], 'Where do x = 3 and y = −2 meet?'),
  mk('Break-even: fixed ₹12,000, cost ₹30, price ₹50', 'Commerce', 'bev', {F:12000, v:30, p:50}, 'A firm has fixed costs ₹12,000, variable cost ₹30 a unit and sells at ₹50. Find the break-even output and revenue.', r => `${fr(r.q)} units, revenue ₹${fr(r.R)}`,
    'Each unit contributes ₹20 (price − variable cost). 600 contributions pay the ₹12,000 fixed cost; every unit after that is profit.'),
  mk('Equilibrium: D q = 100 − 2p, S q = 3p − 20', 'Commerce', 'eqm', {S:[3, -20], D:[-2, 100]}, 'Demand q = 100 − 2p, supply q = 3p − 20. Find the equilibrium price and quantity.', r => `price ₹${fr(r.p)}, quantity ${fr(r.q)}`,
    'Markets settle where the two lines cross. A tax or subsidy shifts a line and moves the crossing: that is how economists predict price changes.'),
  meetItem('Two phone plans: when do they cost the same?', 'Commerce', [1, -1, 200], [2.5, -1, 50], 'Plan A: ₹200 + ₹1 a minute; plan B: ₹50 + ₹2.50 a minute (y = cost, x = minutes). When do they cost the same?', 'Below 100 minutes plan B is cheaper, above it plan A. Comparing plans, rents and suppliers always comes down to where two lines cross.', null, null, r => `${fr(r.P[0])} minutes, ₹${fr(r.P[1])} each`)];
function mtScene(it, t){
  const d = it.d; let ex = '';
  if (it.k === 'bev' || it.k === 'eqm'){
    const isB = it.k === 'bev', xs = isB ? it.res.q : it.res.p, x1 = (isB ? 2 : 1.6) * xs, C = x => isB ? d.F + d.v * x : d.S[0] * x + d.S[1], R = x => isB ? d.p * x : d.D[0] * x + d.D[1];
    const yMax = Math.max(C(x1), R(x1), R(0), C(0)) * 1.12, w = {x0:0, x1, y0:0, y1:yMax}, P = planeU(w, 'mt'), gx = Math.max(0.001, x1 * seg01(t, 0, 0.45)), xx = Math.max(0.001, xs * seg01(t, 0.45, 0.95));
    const top = [], bot = []; for (let i = 0; i <= 40; i++){ const x = gx * i / 40; top.push([x, Math.max(0, R(x))]); bot.push([x, Math.max(0, C(x))]); }
    if (isB){ const lossPts = top.filter(p => p[0] <= xs).concat(bot.filter(p => p[0] <= xs).reverse()), profPts = top.filter(p => p[0] >= xs).concat(bot.filter(p => p[0] >= xs).reverse());
      if (lossPts.length > 2) ex += poly(P, lossPts, 'var(--neg)', 0.18); if (profPts.length > 2) ex += poly(P, profPts, 'var(--pos)', 0.2); }
    P.seg(0, C(0), gx, C(gx), 'var(--a2)', 3); P.seg(0, R(0), gx, R(gx), 'var(--a1)', 3);
    P.seg(xx, 0, xx, yMax, 'var(--muted)', 1.4, '4 4');
    if (t > 0.94) P.pt(xs, C(xs), 'var(--a3)', isB ? `break-even (${fr(xs)}, ₹${fr(C(xs))})` : `E(₹${fr(xs)}, ${fr(C(xs))})`, xs > x1 / 2 ? -10 : 10);
    ex += `<text x="${P.X(gx * 0.98)}" y="${P.Y(C(gx)) - 8}" text-anchor="end" style="fill:var(--a2);font-weight:700">${isB ? 'cost' : 'supply'}</text><text x="${P.X(gx * 0.98)}" y="${P.Y(R(gx)) + (isB ? 18 : -8)}" text-anchor="end" style="fill:var(--a1);font-weight:700">${isB ? 'revenue' : 'demand'}</text>`;
    $('#mtG').innerHTML = svgAdd(P, isB ? 'cost and revenue lines and break-even' : 'demand and supply lines and equilibrium', ex);
    const gap = R(xx) - C(xx);
    $('#mtR').innerHTML = `<div class="stats-row">${stat(isB ? 'output x' : 'price p', fmt(xx, 0), '')}${stat(isB ? 'profit R − C' : 'demand − supply', (gap < 0 ? M : '') + fmt(Math.abs(gap), 0), gap < -1e-6 ? 'neg' : gap > 1e-6 ? 'pos' : 'a3')}</div><p class="note">${Math.abs(xx - xs) < 1e-6 * Math.max(1, xs) ? (isB ? `Break-even: at ${fr(xs)} units revenue = cost = ₹${fr(C(xs))}, profit 0. One more unit and the business is in profit.` : `Equilibrium: at ₹${fr(xs)} buyers want exactly what sellers offer (${fr(C(xs))} units), so the gap is 0.`) : isB ? (xx < xs ? 'Below break-even: cost is above revenue (a loss, shaded red).' : 'At and beyond break-even: revenue covers cost (profit, shaded green).') : (xx < xs ? 'Low price: buyers want more than sellers offer (shortage).' : 'High price: sellers offer more than buyers want (surplus).')}</p>`; return; }
  const {L1, L2} = d, X = meetL(L1, L2), vars = d.vars || ['x', 'y'], money = Math.max(...[L1, L2].map(L => Math.abs(L[2]))) > 50;
  const w = money ? (() => { const x1 = X ? X[0] * 2 : 12, ys = [L1, L2].flatMap(L => L[1] ? [-(L[2]) / L[1], -(L[0] * x1 + L[2]) / L[1]] : []); return {x0:0, x1, y0:0, y1:Math.max(...ys) * 1.15}; })() : lnWin(X ? [X] : [anyPt(L1), anyPt(L2)], [L1, L2]);
  const P = money ? planeU(w, 'mt') : planeW(w, 'mt'), sx = lerp(w.x0, X ? X[0] : w.x1, seg01(t, 0, 0.85));
  drawL(P, w, L1, 'var(--a1)', 3); drawL(P, w, L2, 'var(--a2)', 3);
  const yA = L1[1] ? -(L1[0] * sx + L1[2]) / L1[1] : null, yB = L2[1] ? -(L2[0] * sx + L2[2]) / L2[1] : null;
  P.seg(sx, w.y0, sx, w.y1, 'var(--muted)', 1.4, '4 4'); if (yA != null && yB != null) P.seg(sx, yA, sx, yB, 'var(--a3)', 4);
  if (X && t > 0.85) P.pt(X[0], X[1], 'var(--a3)', 'meet ' + PT(X), X[0] > (w.x0 + w.x1) / 2 ? -10 : 10);
  $('#mtG').innerHTML = svgAdd(P, 'two lines and where they meet', '');
  $('#mtR').innerHTML = `<div class="stats-row">${stat(vars[0], fmt(sx, 2))}${stat('gap between the lines', yA != null && yB != null ? fmt(Math.abs(yA - yB), 2) : '—', 'a3')}</div><p class="note">${X ? 'The scan line moves right; the gap shrinks to 0 where the lines meet.' : it.res.same ? 'The lines lie on top of each other.' : 'The gap never changes: parallel lines never meet.'}</p>`;
}
const mtLoad = it => playLoop('mt', 4, t => mtScene(it, t), 1);
RF.meet = () => `
<section class="panel">${secHead('meet', 'Where two lines cross, both equations are true at once. In business that point has a name: break-even, equilibrium, or "the plans cost the same".')}
 ${bigIdea('Solve the two equations together (elimination or substitution). Different slopes: exactly one meeting point. Same slope, different intercept: parallel, no solution. Same line: infinitely many. <b>Break-even</b>: R = C, so x = fixed cost/(price − variable cost). <b>Equilibrium</b>: demand = supply.')}
 <div class="ctrl">${rng('mtF', 12000, 2000, 30000, 1000, 'fixed cost ₹')}${rng('mtV', 30, 5, 80, 5, 'variable cost ₹')}${rng('mtP', 50, 10, 150, 5, 'price ₹')}</div>
 ${player('mt', 'the scan line moves towards the meeting point')}
 ${sceneBox('mt')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('mt', {items:MT_ITEMS, gen:() => drillNext('meet'), load:mtLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Break-even', 'Contribution per unit = price − variable cost. Break-even units = fixed cost ÷ contribution. Below it: loss; above it: profit.')}
 ${bizCard('Market equilibrium', 'Demand falls with price, supply rises. They cross at the price where the market clears (Class 11 Economics, market equilibrium).')}
 ${bizCard('Choosing a plan', 'Rental + per-use plans are lines with different slopes; the crossing tells a customer which plan is cheaper for their usage.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Break-even output when fixed cost ₹9,000, variable cost ₹40, price ₹70 is', opts:['300', '225', '129', '90'], a:0, why:'9,000 ÷ (70 − 40) = 300 units.'})}
 ${tryM({q:'x + 2y = 4 and 2x + 4y = 9 have', opts:['no solution', 'one solution', 'infinitely many solutions', 'two solutions'], a:0, why:'Same slope (−1/2), different intercepts: parallel lines.'})}
 ${drillBox('meet')}
 ${traps(['Break-even is R = C (profit 0), not R = 0.', 'If p ≤ variable cost, there is no break-even: every unit loses money.', 'After finding one coordinate, substitute back to get the other, and check in both equations.'])}</section>`;
AF.meet = () => { const f = () => { ['mtF', 'mtV', 'mtP'].forEach(id => $('#' + id + 'v').textContent = fmt(vOf(id), 0)); const F = vOf('mtF'), v = vOf('mtV'), p = vOf('mtP');
    if (p <= v){ $('#mtR').innerHTML = '<p class="note neg">Price ≤ variable cost: each unit loses money, so there is no break-even. Raise the price.</p>'; return; }
    mtLoad(mk('your firm', 'Core', 'bev', {F, v, p}, '', r => '')); };
  ['mtF', 'mtV', 'mtP'].forEach(id => { $('#' + id).oninput = f; $('#' + id + 'v').textContent = fmt(vOf(id), 0); }); };

defDrill('meet', {sec:'meet', title:'Where lines meet', gens:[
  () => { const X = rp(-6, 6); let L1, L2; do { L1 = [nzr(-4, 4), nzr(-4, 4)]; L2 = [nzr(-4, 4), nzr(-4, 4)]; } while (L1[0] * L2[1] === L2[0] * L1[1]); L1.push(-(L1[0] * X[0] + L1[1] * X[1])); L2.push(-(L2[0] * X[0] + L2[1] * X[1]));
    return DR(meetItem(`Solve ${eqG(L1)}, ${eqG(L2)}`, 'New', L1, L2, `Where do ${eqG(L1)} and ${eqG(L2)} meet?`), ptA(X)); },
  () => { const c = pick([10, 15, 20, 25, 40]), q = pick([100, 150, 200, 250, 300, 400, 500, 600]), v = pick([20, 30, 40, 50, 60, 80]), p = v + c, F = c * q;
    return DR(mk(`Break-even: F ₹${fr(F)}, v ₹${v}, p ₹${p}`, 'New', 'bev', {F, v, p}, `Fixed cost ₹${fr(F)}, variable cost ₹${v} a unit, selling price ₹${p}. Find the break-even output.`, r => `${fr(r.q)} units`), {ans:q}); },
  () => { const p = rnd(10, 40), a = rnd(2, 6), c = rnd(1, 5), q = rnd(5, 30) * 5, b = q - a * p, e = q + c * p;
    return DR(mk(`Equilibrium: S q = ${a}p ${b < 0 ? '−' : '+'} ${Math.abs(b)}, D q = ${e} − ${c}p`, 'New', 'eqm', {S:[a, b], D:[-c, e]}, `Supply q = ${a}p ${b < 0 ? '−' : '+'} ${fr(Math.abs(b))}; demand q = ${fr(e)} − ${c === 1 ? '' : c}p. Find the equilibrium price and quantity (price, quantity).`, r => `price ₹${fr(r.p)}, quantity ${fr(r.q)}`), {check:chkNumsL([p, q], true), ph:'price, quantity e.g. 20, 555'}); }]});

/* =========================================================================================
   10 · INEQUALITIES IN ONE VARIABLE
   d (in1): a x + b  op  c x + e  (numbers, fractions allowed), dom R | N | Z (with lo, hi for Z); v = variable name
   d (dbl): lo  op1  (p x + q)/r  op2  hi
   ========================================================================================= */
const FLIP = {'<':'>', '>':'<', '≤':'≥', '≥':'≤'};
const OPF = {'<':(a, b) => a < b - 1e-12, '>':(a, b) => a > b + 1e-12, '≤':(a, b) => a <= b + 1e-12, '≥':(a, b) => a >= b - 1e-12};
const denOf = x => (toFrac(x, 1e6) || {d:1}).d;
const intTxt = I_ => `${I_[2] ? '[' : '('}${I_[0] === -Infinity ? '−∞' : fr(I_[0])}, ${I_[1] === Infinity ? '∞' : fr(I_[1])}${I_[3] ? ']' : ')'}`;
const setTxt = s => s.length ? `{${s.map(fr).join(', ')}}` : '∅';
function solveSet(op, v, dom, lo, hi){   // x op v → interval or list
  if (dom === 'R') return {int:op === '<' ? [-Infinity, v, false, false] : op === '≤' ? [-Infinity, v, false, true] : op === '>' ? [v, Infinity, false, false] : [v, Infinity, true, false]};
  const s = []; for (let n = dom === 'N' ? 1 : dom === 'W' ? 0 : lo; n <= (hi != null ? hi : Math.max(v + 1, 1) + 1); n++) if (OPF[op](n, v)) s.push(n); return {set:s};
}
Object.assign(BLD, {
  in1: d => { const x = d.v || 'x', D = lcmI(lcmI(denOf(d.a), denOf(d.b)), lcmI(denOf(d.c), denOf(d.e))), A = d.a * D, B = d.b * D, C = d.c * D, E = d.e * D, k = A - C, rhs = E - B, st = [];
    if (D > 1) st.push(`Clear fractions: multiply both sides by ${D} (positive, so the sign stays): ${lin2(A, 0, B, x)} ${d.op} ${lin2(C, 0, E, x)}.`);
    st.push(`Collect the ${x}-terms on the left and the numbers on the right: ${lin2(k, 0, 0, x)} ${d.op} ${fr(rhs)}.`);
    const op = k < 0 ? FLIP[d.op] : d.op, v = rhs / k;
    st.push(k < 0 ? `Divide by ${fr(k)} (negative): <b>flip</b> the sign: ${x} ${op} ${fr(v)}.` : k === 1 ? `So ${x} ${op} ${fr(v)}.` : `Divide by ${fr(k)} (positive, sign unchanged): ${x} ${op} ${fr(v)}.`);
    const S = solveSet(op, v, d.dom || 'R', d.lo, d.hi);
    if (S.set) st.push(`${x} ∈ ${d.dom === 'N' ? 'N (natural numbers)' : d.dom === 'W' ? 'W (whole numbers)' : 'Z, ' + d.lo + ' ≤ ' + x + ' ≤ ' + d.hi}: list the values that fit: ${setTxt(S.set)}.`);
    else st.push(`As an interval: ${intTxt(S.int)}${op === '<' || op === '>' ? ' (round bracket: the end point is not included)' : ' (square bracket: the end point is included)'}.`);
    return {res:Object.assign({op, v}, S), steps:st}; },
  dbl: d => { const x = d.v || 'x', {lo, hi, p, q, r} = d; let a = lo * r, b = hi * r; const st = [`Multiply all three parts by ${r} (positive): ${fr(a)} ${d.op1} ${lin2(p, 0, q, x)} ${d.op2} ${fr(b)}.`];
    a -= q; b -= q; st.push(`Subtract ${fr(q)} from all three parts: ${fr(a)} ${d.op1} ${lin2(p, 0, 0, x)} ${d.op2} ${fr(b)}.`);
    let L = a / p, R = b / p, o1 = d.op1, o2 = d.op2;
    if (p < 0){ st.push(`Divide by ${fr(p)} (negative): both signs flip: ${fr(L)} ${FLIP[o1]} ${x} ${FLIP[o2]} ${fr(R)}, i.e. ${fr(R)} ${o2} ${x} ${o1} ${fr(L)}.`); [L, R] = [R, L]; [o1, o2] = [o2, o1]; }
    else if (p !== 1) st.push(`Divide by ${fr(p)}: ${fr(L)} ${o1} ${x} ${o2} ${fr(R)}.`);
    const I_ = [L, R, o1 === '≤', o2 === '≤']; st.push(`Interval: ${intTxt(I_)}.`);
    return {res:{int:I_}, steps:st}; },
  triq: d => { const s = d.s.slice().sort((a, b) => a - b), ok = s[0] + s[1] > s[2];
    return {res:{ok}, steps:[`Triangle inequality: every two sides must add up to <b>more</b> than the third. Check the two shortest against the longest.`, `${fr(s[0])} + ${fr(s[1])} = ${fr(s[0] + s[1])} ${ok ? '>' : s[0] + s[1] === s[2] ? '=' : '<'} ${fr(s[2])}.`]}; },
  amgm: d => { const A = (d.a + d.b) / 2, G = Math.sqrt(d.a * d.b);
    return {res:{A, G}, steps:[`AM = (${fr(d.a)} + ${fr(d.b)})/2 = ${fr(A)}.`, `GM = √(${fr(d.a)} × ${fr(d.b)}) = √${fr(d.a * d.b)} = ${Number.isInteger(G) ? fr(G) : fmt(G, 3)}.`, `${fr(A)} ${A > G + 1e-12 ? '>' : '='} ${Number.isInteger(G) ? fr(G) : fmt(G, 3)}: AM ≥ GM ✓${A === G ? ' (equal because the two numbers are equal)' : ''}.`]}; },
  cmp: d => ({res:{rel:d.v1 < d.v2 ? '<' : d.v1 > d.v2 ? '>' : '='}, steps:d.st.concat([`(Check: ${d.e1} ≈ ${fmt(d.v1, 4)}, ${d.e2} ≈ ${fmt(d.v2, 4)}.)`])})
});
const IQ_ITEMS = () => [
  mk('Solve 3x + 5 < 20, x ∈ N', 'Book', 'in1', {a:3, b:5, op:'<', c:0, e:20, dom:'N'}, 'Solve 3x + 5 < 20 when x is a natural number.', r => 'x ∈ ' + setTxt(r.set)),
  mk('Solve −3y + 4 ≥ 13, y ∈ R', 'Book', 'in1', {a:-3, b:4, op:'≥', c:0, e:13, v:'y'}, 'Solve −3y + 4 ≥ 13 for real y.', r => `y ≤ ${fr(r.v)}, i.e. ${intTxt(r.int)}`),
  mk('Solve (x + 1)/2 − 3 > (x − 2)/3', 'Book', 'in1', {a:1 / 2, b:-5 / 2, op:'>', c:1 / 3, e:-2 / 3}, 'Solve (x + 1)/2 − 3 > (x − 2)/3 for real x.', r => `x > ${fr(r.v)}, i.e. ${intTxt(r.int)}`, null, ['(x + 1)/2 − 3 = x/2 − 5/2 and (x − 2)/3 = x/3 − 2/3.']),
  mk('Solve −2 ≤ (3 − 2x)/5 < 1', 'Book', 'dbl', {lo:-2, op1:'≤', p:-2, q:3, r:5, op2:'<', hi:1}, 'Solve −2 ≤ (3 − 2x)/5 < 1 and show it on the number line.', r => intTxt(r.int)),
  mk('5 cm, 7 cm, 13 cm: a triangle?', 'Book', 'triq', {s:[5, 7, 13]}, 'Can 5 cm, 7 cm and 13 cm be the sides of a triangle? Name the property used.', r => r.ok ? 'yes' : 'no (triangle inequality: 5 + 7 = 12 < 13)'),
  mk('4, 11, 15 cm: a triangle?', 'Book', 'triq', {s:[4, 11, 15]}, 'Do 4 cm, 11 cm and 15 cm form a triangle?', r => r.ok ? 'yes' : 'no (4 + 11 = 15 is not greater than 15)'),
  mk('AM ≥ GM for 9 and 25', 'Book', 'amgm', {a:9, b:25}, 'Show that 9 and 25 satisfy AM ≥ GM.', r => `AM ${fr(r.A)} > GM ${fr(r.G)}`),
  mk('√7 + √3 ___ √6 + 2', 'Book', 'cmp', {e1:'√7 + √3', e2:'√6 + 2', v1:Math.sqrt(7) + Math.sqrt(3), v2:Math.sqrt(6) + 2, st:['Both sides are positive, so compare their squares.', '(√7 + √3)² = 10 + 2√21; (√6 + 2)² = 10 + 2√24.', '√21 < √24, so the first square is smaller.']}, 'Insert < or > : √7 + √3 ___ √6 + 2.', r => '√7 + √3 < √6 + 2'),
  mk('Which is greater, 2³⁰ or 3²⁰?', 'Book', 'cmp', {e1:'2³⁰', e2:'3²⁰', v1:2 ** 30, v2:3 ** 20, st:['Make the exponents equal: 2³⁰ = (2³)¹⁰ = 8¹⁰ and 3²⁰ = (3²)¹⁰ = 9¹⁰.', '9 > 8, so 9¹⁰ > 8¹⁰.']}, 'Which is greater, 2³⁰ or 3²⁰?', r => '3²⁰ > 2³⁰'),
  mk('Solve 4x − 7 ≤ 2x + 5', 'Core', 'in1', {a:4, b:-7, op:'≤', c:2, e:5}, 'Solve 4x − 7 ≤ 2x + 5 for real x.', r => `x ≤ ${fr(r.v)}, i.e. ${intTxt(r.int)}`),
  mk('Solve 5 − 2x > 11, x ∈ Z, −6 ≤ x ≤ 0', 'Core', 'in1', {a:-2, b:5, op:'>', c:0, e:11, dom:'Z', lo:-6, hi:0}, 'Solve 5 − 2x > 11 for integers x with −6 ≤ x ≤ 0.', r => 'x ∈ ' + setTxt(r.set)),
  mk('Case: mobile plan A ₹199 + ₹0.50/min vs B ₹299', 'Book', 'in1', {a:0.5, b:199, op:'<', c:0, e:299, v:'m'}, 'Plan A costs ₹199 + ₹0.50 a minute; plan B ₹299 flat. For how many minutes m is plan A cheaper? Which plan suits 260 minutes?', r => `m < ${fr(r.v)} minutes; for 260 minutes choose B`,
    'An inequality gives a range, not one number: plan A wins for every usage below 200 minutes. At 260 minutes A costs ₹329 > ₹299, so B is better.', [], ['At 260 minutes: A = 199 + 130 = ₹329 > ₹299.']),
  mk('Profit target: 25x − 5,000 ≥ 10,000', 'Commerce', 'in1', {a:25, b:-5000, op:'≥', c:0, e:10000}, 'Profit is P = 25x − 5,000 (x units). How many units must be sold for a profit of at least ₹10,000?', r => `x ≥ ${fr(r.v)} units`,
    'Targets are inequalities: "at least ₹10,000 profit" means P ≥ 10,000, so sales must be 600 units or more.'),
  mk('Budget: notebooks at ₹40 with ₹500', 'Commerce', 'in1', {a:40, b:0, op:'≤', c:0, e:500, dom:'W', hi:12}, 'Notebooks cost ₹40 each and you have ₹500. How many can you buy (x a whole number)?', r => `at most ${Math.max(...r.set)} (x ∈ {0, 1, …, ${Math.max(...r.set)}})`,
    'Spending ≤ money available is a budget constraint. Goods come in whole units, so the answer is a list, not an interval: 12 notebooks, not 12.5.'),
  mk('Marks needed in the 4th test', 'Commerce', 'in1', {a:1 / 4, b:235 / 4, op:'≥', c:0, e:80}, 'Scores 72, 85 and 78 in three tests. What must the fourth score x be for an average of at least 80?', r => `x ≥ ${fr(r.v)}`,
    'Any "average at least" target (sales, marks, ratings) becomes a one-variable inequality.', ['Average = (72 + 85 + 78 + x)/4 = (235 + x)/4 ≥ 80.']),
  mk('Commission: ₹15,000 + 5% of sales ≥ ₹25,000', 'Commerce', 'in1', {a:0.05, b:15000, op:'≥', c:0, e:25000, v:'s'}, 'A salesperson earns ₹15,000 + 5% of sales s. What sales give earnings of at least ₹25,000?', r => `s ≥ ₹${fr(r.v)}`,
    'Pay targets set a minimum sales level; managers use the same inequality to design commission plans.')];
const NLW = 520, NLH = 120;
function nlSvg(lo, hi, draw){
  const X = x => 30 + (x - lo) / (hi - lo) * (NLW - 60), step = niceTicks(lo, hi, 12), s = step.length > 1 ? step[1] - step[0] : 1; let g = `<line x1="20" x2="${NLW - 20}" y1="60" y2="60" style="stroke:var(--ink);stroke-width:2"/>`;
  for (let v = Math.ceil(lo / s) * s; v <= hi + 1e-9; v += s) g += `<line x1="${X(v)}" x2="${X(v)}" y1="54" y2="66" style="stroke:var(--ink)"/><text x="${X(v)}" y="86" text-anchor="middle" style="fill:var(--muted);font-size:13px">${fmt(v)}</text>`;
  return `<svg class="plane" viewBox="0 0 ${NLW} ${NLH}" role="img" aria-label="number line">${g}${draw(X)}</svg>`;
}
const inSet = (r, x) => r.set ? r.set.some(n => Math.abs(n - x) < 1e-9) : OPF[r.int[2] ? '≥' : '>'](x, r.int[0]) && OPF[r.int[3] ? '≤' : '<'](x, r.int[1]);
function iqScene(it, t){
  const d = it.d, r = it.res;
  if (it.k === 'in1' || it.k === 'dbl'){
    const ends = r.set ? (r.set.length ? r.set : [r.v]) : [r.int[0], r.int[1]].filter(isFinite), c = ends.reduce((a, b) => a + b, 0) / ends.length, span = Math.max(6, (Math.max(...ends) - Math.min(...ends)) * 1.6), lo = c - span, hi = c + span;
    const xs = lo + (hi - lo) * seg01(t, 0, 0.75), LHS = x => it.k === 'in1' ? d.a * x + d.b : (d.p * x + d.q) / d.r, RHS = x => it.k === 'in1' ? d.c * x + d.e : null;
    const svg = nlSvg(lo, hi, X => { let g = '';
      if (r.set){ for (let n = Math.ceil(lo); n <= hi; n++){ if (n > xs) break; g += `<circle cx="${X(n)}" cy="60" r="${inSet(r, n) ? 7 : 4}" style="fill:${inSet(r, n) ? 'var(--pos)' : 'var(--neg)'};opacity:${inSet(r, n) ? 1 : 0.45}"/>`; } }
      else { const N = 120; for (let i = 0; i < N; i++){ const a = lo + (hi - lo) * i / N, b = lo + (hi - lo) * (i + 1) / N; if (a > xs) break; g += `<line x1="${X(a)}" x2="${X(Math.min(b, xs))}" y1="60" y2="60" style="stroke:${inSet(r, (a + b) / 2) ? 'var(--pos)' : 'var(--neg)'};stroke-width:${inSet(r, (a + b) / 2) ? 8 : 3};opacity:${inSet(r, (a + b) / 2) ? 0.9 : 0.35}"/>`; }
        if (t > 0.75) [[r.int[0], r.int[2]], [r.int[1], r.int[3]]].forEach(([v, cl]) => { if (isFinite(v)) g += `<circle cx="${X(v)}" cy="60" r="8" style="fill:${cl ? 'var(--pos)' : 'var(--paper)'};stroke:var(--pos);stroke-width:3"/><text x="${X(v)}" y="36" text-anchor="middle" style="fill:var(--ink);font-weight:700">${fr(v)}</text>`; }); }
      if (t < 0.75) g += `<path d="M${X(xs)},40 l-7,-12 h14 z" style="fill:var(--a2)"/>`; return g; });
    $('#iqG').innerHTML = svg;
    const ok = inSet(r, r.set ? Math.round(xs) : xs), lv = LHS(r.set ? Math.round(xs) : xs), rv = RHS(r.set ? Math.round(xs) : xs);
    $('#iqR').innerHTML = t < 0.75 ? `<div class="stats-row">${stat('test ' + (d.v || 'x'), fmt(r.set ? Math.round(xs) : xs, 2), 'a2')}${stat(it.k === 'in1' ? 'left side' : 'middle', fmt(lv, 2))}${it.k === 'in1' ? stat('right side', fmt(rv, 2)) : ''}${stat('true?', ok ? '✓ yes' : '✗ no', ok ? 'pos' : 'neg')}</div><p class="note">A test value slides along the line: green where the inequality is true, red where it is false.</p>`
      : `<p class="note">Solution: <b>${r.set ? setTxt(r.set) : intTxt(r.int)}</b>. ${r.set ? 'Only whole numbers count, so the answer is a list of dots.' : 'Filled circle = end point included (≤, ≥); open circle = not included (<, >).'}</p>`; return; }
  if (it.k === 'triq'){ const s = d.s.slice().sort((a, b) => a - b), u = seg01(t, 0, 0.8), W = 440 / s[2], y = 30;
    $('#iqG').innerHTML = `<svg class="plane" viewBox="0 0 ${NLW} 140" role="img" aria-label="triangle inequality"><rect x="40" y="${y}" width="${s[2] * W}" height="22" style="fill:var(--a1);opacity:.85"/><text x="44" y="${y + 16}" style="fill:var(--paper);font-weight:700">longest ${fr(s[2])}</text>
      <rect x="40" y="${y + 40}" width="${s[0] * W * u}" height="22" style="fill:var(--a2)"/><rect x="${40 + s[0] * W * u}" y="${y + 40}" width="${s[1] * W * u}" height="22" style="fill:var(--a3)"/><text x="44" y="${y + 56}" style="fill:var(--paper);font-weight:700">${fr(s[0])} + ${fr(s[1])}</text></svg>`;
    $('#iqR').innerHTML = `<p class="note">${t > 0.8 ? (it.res.ok ? 'The two short sides reach past the longest: they can meet above it, so a triangle exists.' : 'The two short sides together do not pass the longest side: they cannot meet, so no triangle.') : 'Laying the two shorter sides end to end…'}</p>`; return; }
  if (it.k === 'amgm'){ const u = seg01(t, 0, 0.8), A = it.res.A, G = it.res.G, W = 400 / A;
    $('#iqG').innerHTML = `<svg class="plane" viewBox="0 0 ${NLW} 120" role="img" aria-label="AM and GM"><rect x="60" y="20" width="${A * W * u}" height="26" style="fill:var(--a1)"/><text x="10" y="38" style="fill:var(--ink);font-weight:700">AM</text><rect x="60" y="62" width="${G * W * u}" height="26" style="fill:var(--a2)"/><text x="10" y="80" style="fill:var(--ink);font-weight:700">GM</text></svg>`;
    $('#iqR').innerHTML = `<div class="stats-row">${stat('AM', fr(A), 'a1')}${stat('GM', Number.isInteger(G) ? fr(G) : fmt(G, 3), 'a2')}</div><p class="note">AM − GM = (√a − √b)²/2 ≥ 0, equal only when a = b.</p>`; return; }
  const u = seg01(t, 0, 0.8), mx = Math.max(d.v1, d.v2), W = 400 / mx;
  $('#iqG').innerHTML = `<svg class="plane" viewBox="0 0 ${NLW} 120" role="img" aria-label="compare two numbers"><rect x="100" y="20" width="${d.v1 * W * u}" height="26" style="fill:var(--a1)"/><text x="10" y="38" style="fill:var(--ink);font-weight:700">${d.e1}</text><rect x="100" y="62" width="${d.v2 * W * u}" height="26" style="fill:var(--a2)"/><text x="10" y="80" style="fill:var(--ink);font-weight:700">${d.e2}</text></svg>`;
  $('#iqR').innerHTML = `<p class="note">${t > 0.8 ? `${d.e1} ${it.res.rel} ${d.e2}` : 'Growing both to scale…'}</p>`;
}
function flipDemo(){
  const k = vOf('iqK'), a = 4 * k, b = 9 * k, rel = a < b ? '<' : a > b ? '>' : '=';
  $('#iqKv').textContent = fr(k);
  $('#iqG').innerHTML = nlSvg(-30, 30, X => `<circle cx="${X(a)}" cy="60" r="8" style="fill:var(--a1)"/><text x="${X(a)}" y="36" text-anchor="middle" style="fill:var(--a1);font-weight:700">4k = ${fr(a)}</text><circle cx="${X(b)}" cy="60" r="8" style="fill:var(--a2)"/><text x="${X(b)}" y="${k ? 108 : 36}" text-anchor="middle" style="fill:var(--a2);font-weight:700">9k = ${fr(b)}</text>`);
  $('#iqR').innerHTML = `<div class="stats-row">${stat('k', fr(k))}${stat('4 < 9 becomes', `${fr(a)} ${rel} ${fr(b)}`, k < 0 ? 'neg' : k > 0 ? 'pos' : '')}</div><p class="note">${k > 0 ? 'Positive k keeps the order: the sign stays.' : k < 0 ? 'Negative k mirrors both numbers through 0, so their order <b>reverses</b>: flip the sign.' : 'k = 0 makes both 0: never multiply an inequality by 0.'}</p>`;
}
const iqLoad = it => playLoop('iq', 4, t => iqScene(it, t), 1);
RF.ineq1 = () => `
<section class="panel">${secHead('ineq1', 'Solve an inequality like an equation, with one extra rule: multiplying or dividing by a negative number flips the sign.')}
 ${bigIdea('Add or subtract anything, multiply or divide by a positive number: the sign stays. Multiply or divide by a <b>negative</b> number: the sign <b>flips</b>. The answer is a range: an interval for real x (round bracket = end left out, square = end included) or a list for x ∈ N or Z. Two more facts the book uses: in a triangle each two sides add up to more than the third; for a, b &gt; 0, AM ≥ GM.')}
 <div class="ctrl">${rng('iqK', 2, -3, 3, 0.5, 'multiply 4 < 9 by k =')}<button class="btn small" id="iqFlip">Show the flip rule</button></div>
 ${player('iq', 'a test value slides along the number line')}
 ${sceneBox('iq')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('iq', {items:IQ_ITEMS, gen:() => drillNext('ineq1'), load:iqLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Targets', '"At least ₹10,000 profit", "average rating at least 4": each is ≥, and solving it gives the minimum sales or score needed.')}
 ${bizCard('Budgets', 'Spending ≤ money available. With whole units the answer is a list: the largest whole number that fits.')}
 ${bizCard('Choosing a plan', 'Plan A cheaper than plan B is an inequality in usage: it gives the whole range of minutes where A wins.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'If a < b < 0, which is true? (book MCQ)', opts:['1/a > 1/b', 'a² < b²', '−a < −b', 'ab < 0'], a:0, why:'Try a = −3, b = −2: 1/a = −1/3 > −1/2 = 1/b. The others fail (9 > 4, 3 > 2, ab = 6 > 0).'})}
 ${tryM({q:'Solve −4x > 12.', opts:['x < −3', 'x > −3', 'x < 3', 'x > 3'], a:0, why:'Divide by −4 and flip: x < −3.'})}
 ${drillBox('ineq1')}
 ${traps(['Forgetting to flip when dividing by a negative number.', '&lt; and &gt; give round brackets and open circles; ≤ and ≥ give square brackets and filled circles.', 'x ∈ N or Z: list the values; do not write an interval.'])}</section>`;
AF.ineq1 = () => { $('#iqK').oninput = () => { if (PLAY.iq) PLAY.iq.on = false; flipDemo(); }; $('#iqFlip').onclick = () => { if (PLAY.iq) PLAY.iq.on = false; flipDemo(); }; $('#iqKv').textContent = fr(vOf('iqK')); };

defDrill('ineq1', {sec:'ineq1', title:'One-variable inequalities', gens:[
  () => { const k = nzr(-5, 5), v = rnd(-8, 8), op = pick(['<', '>', '≤', '≥']), c = rnd(-3, 3), a = k + c, b = rnd(-9, 9), e = k * v + b, d = {a, b, op, c, e};
    if (!a && !c) return drillNext('ineq1');
    const lhs = lin2(a, 0, b), rhs = lin2(c, 0, e), it = mk(`Solve ${lhs} ${op} ${rhs}`, 'New', 'in1', d, `Solve ${lhs} ${op} ${rhs} for real x. Give an interval.`, r => intTxt(r.int)), I_ = it.res.int;
    return DR(it, {check:chkInt(I_[0], I_[1], I_[2], I_[3]), ph:PH.int}); },
  () => { const p = pick([-3, -2, 2, 3, 4]), r = pick([1, 2, 3, 5]), q = rnd(-6, 6), L = rnd(-6, 2), R = L + rnd(2, 6), lo = (p * (p > 0 ? L : R) + q) / r, hi = (p * (p > 0 ? R : L) + q) / r, op1 = pick(['<', '≤']), op2 = pick(['<', '≤']);
    const mid = r === 1 ? lin2(p, 0, q) : `(${lin2(p, 0, q)})/${r}`, it = mk(`Solve ${fr(lo)} ${op1} ${mid} ${op2} ${fr(hi)}`, 'New', 'dbl', {lo, op1, p, q, r, op2, hi}, `Solve ${fr(lo)} ${op1} ${mid} ${op2} ${fr(hi)}. Give an interval.`, rs => intTxt(rs.int)), I_ = it.res.int;
    return DR(it, {check:chkInt(I_[0], I_[1], I_[2], I_[3]), ph:PH.int}); },
  () => { const a = rnd(2, 6), v = rnd(2, 7), b = rnd(-5, 9), op = pick(['<', '≤']), e = a * v + b - (op === '<' ? 0 : rnd(0, a - 1)), it = mk(`Solve ${lin2(a, 0, b)} ${op} ${e}, x ∈ N`, 'New', 'in1', {a, b, op, c:0, e, dom:'N'}, `Solve ${lin2(a, 0, b)} ${op} ${fr(e)} for natural numbers x. List the values.`, r => setTxt(r.set));
    return it.res.set.length ? DR(it, {check:chkSet(it.res.set), ph:PH.set}) : drillNext('ineq1'); }]});

/* =========================================================================================
   11 · INEQUALITIES IN TWO VARIABLES (half-planes)
   d (hp): a x + b y  op  c, with test points pts; (feas): point P against cons [[a, b, op, c]] + x, y ≥ 0
   ========================================================================================= */
const ineqTxt = (c, vars = ['x', 'y']) => `${lin2(c[0], c[1], 0, ...vars)} ${c[2]} ${fr(c[3])}`;
const sat = (c, p) => OPF[c[2]](c[0] * p[0] + c[1] * p[1], c[3]);
Object.assign(BLD, {
  hp: d => { const c = [d.L[0], d.L[1], d.op, d.L[2]], O = [0, 0], thruO = c[3] === 0, T = thruO ? (c[0] ? [1, 0] : [0, 1]) : O, okT = sat(c, T), st = [];
    st.push(`Boundary: ${lin2(c[0], c[1], 0)} = ${fr(c[3])} (${c[2] === '<' || c[2] === '>' ? 'dashed: the line is not included' : 'solid: the line is included'}).${c[0] && c[1] && c[3] ? ` Intercepts: x = ${fr(c[3] / c[0])}, y = ${fr(c[3] / c[1])}.` : ''}`);
    st.push(`Test ${thruO ? 'a point off the line, ' + PT(T) : 'O(0, 0)'}: ${fr(c[0] * T[0] + c[1] * T[1])} ${c[2]} ${fr(c[3])} is ${okT ? 'true' : 'false'}, so shade ${okT ? 'the side containing' : 'the side away from'} ${PT(T)}.`);
    const inn = (d.pts || []).map(p => sat(c, p));
    (d.pts || []).forEach((p, i) => st.push(`${p[2] || 'P'}${PT(p)}: ${fr(c[0] * p[0] + c[1] * p[1])} ${c[2]} ${fr(c[3])}? ${inn[i] ? 'true: inside' : 'false: outside'}.`));
    return {res:{O:okT, T, inn}, steps:st}; },
  feas: d => { const P = d.P, bad = d.cons.filter(c => !sat(c, P)), st = d.cons.map(c => `${ineqTxt(c)}: ${fr(c[0] * P[0] + c[1] * P[1])} ${c[2]} ${fr(c[3])} ${sat(c, P) ? '✓' : '✗'}`);
    if (P[0] < 0 || P[1] < 0) st.push('x, y ≥ 0 ✗');
    const ok = !bad.length && P[0] >= 0 && P[1] >= 0; st.push(ok ? 'Every constraint holds: a feasible solution.' : 'At least one constraint is broken: infeasible (one broken constraint is enough).');
    return {res:{ok}, steps:st}; }
});
const HP_ITEMS = () => [
  mk('Book: 2x + 3y ≤ 12 by the origin test', 'Book', 'hp', {L:[2, 3, 12], op:'≤'}, 'Graph 2x + 3y ≤ 12: which side of the line is shaded?', r => r.O ? 'the side containing O' : 'the side away from O'),
  mk('MCQ: which point is not in 2x + 3y − 12 ≤ 0?', 'Book', 'hp', {L:[2, 3, 12], op:'≤', pts:[[1, 2, 'a'], [2, 1, 'b'], [2, 3, 'c'], [-3, 2, 'd']]}, 'Which point does not lie in the half-plane 2x + 3y − 12 ≤ 0? (a) (1, 2) (b) (2, 1) (c) (2, 3) (d) (−3, 2)', r => '(c) (2, 3)'),
  mk('y ≥ x: the line passes through O', 'Book', 'hp', {L:[-1, 1, 0], op:'≥'}, 'Shade −x + y ≥ 0 (that is, y ≥ x). Why can O not be the test point?', r => r.O ? 'the side containing (1, 0)' : 'the side away from (1, 0): above the line y = x'),
  mk('Is (3, 2) feasible? x + 2y ≤ 8, 3x + y ≤ 10', 'Book', 'feas', {P:[3, 2], cons:[[1, 2, '≤', 8], [3, 1, '≤', 10]]}, 'Is (3, 2) a feasible solution of x + 2y ≤ 8, 3x + y ≤ 10, x, y ≥ 0?', r => r.ok ? 'feasible' : 'infeasible (3x + y = 11 > 10)'),
  mk('x − 2y > 4', 'Core', 'hp', {L:[1, -2, 4], op:'>', pts:[[6, 0, 'P'], [0, 0, 'O']]}, 'Shade x − 2y > 4. Do P(6, 0) and O(0, 0) satisfy it?', r => `O ${r.inn[1] ? 'in' : 'not in'}; P ${r.inn[0] ? 'in' : 'not in'}`),
  mk('3x + 4y ≥ 24', 'Core', 'hp', {L:[3, 4, 24], op:'≥'}, 'Shade 3x + 4y ≥ 24.', r => r.O ? 'the side containing O' : 'the side away from O'),
  mk('x ≤ 5 and y ≥ 2', 'Core', 'hp', {L:[1, 0, 5], op:'≤', pts:[[3, 4, 'P'], [6, 1, 'Q']]}, 'Shade x ≤ 5. Which of P(3, 4), Q(6, 1) lie in it?', r => `P ${r.inn[0] ? 'in' : 'out'}, Q ${r.inn[1] ? 'in' : 'out'}`),
  mk('Budget: 20 notebooks and 12 books with ₹1,000?', 'Commerce', 'hp', {L:[20, 50, 1000], op:'≤', pts:[[20, 12, 'plan']]}, 'Notebooks ₹20 (x), books ₹50 (y), budget ₹1,000: 20x + 50y ≤ 1,000. Can the student buy 20 notebooks and 12 books?', r => r.inn[0] ? 'yes: ₹1,000 exactly (on the budget line)' : 'no',
    'Every affordable basket lies on or below the budget line. A basket on the line spends every rupee; below it leaves money over; above it is unaffordable.'),
  mk('Machine hours: is the plan possible?', 'Commerce', 'hp', {L:[3, 2, 120], op:'≤', pts:[[20, 25, 'plan']]}, 'A machine runs 120 hours a week; product A takes 3 hours, B 2 hours: 3x + 2y ≤ 120. Is making 20 of A and 25 of B possible?', r => r.inn[0] ? 'yes: 110 hours ≤ 120 (10 hours spare)' : 'no',
    'Capacity limits are ≤ half-planes. Testing a plan = substituting it: the slack (120 − 110) is spare machine time.'),
  mk('Minimum requirement: 4x + y ≥ 20', 'Commerce', 'hp', {L:[4, 1, 20], op:'≥', pts:[[3, 5, 'mix']]}, 'A diet needs at least 20 units of vitamin A: 4x + y ≥ 20 (x, y = kg of two foods). Does the mix (3, 5) meet it?', r => r.inn[0] ? 'yes' : 'no: 4(3) + 5 = 17 < 20',
    'Requirements (minimum nutrition, minimum orders) are ≥ half-planes: the acceptable side is away from the origin, because buying nothing never meets a requirement.')];
const lcg = i => { const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
function hpScene(it, t){
  const d = it.d, cons = it.k === 'feas' ? d.cons : [[d.L[0], d.L[1], d.op, d.L[2]]], pts = it.k === 'feas' ? [[d.P[0], d.P[1], 'P']] : d.pts || [];
  const ends = []; cons.forEach(c => { if (c[0]) ends.push([c[3] / c[0], 0]); if (c[1]) ends.push([0, c[3] / c[1]]); });
  const all = ends.concat(pts.map(p => [p[0], p[1]])), big = Math.max(4, ...all.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1])))), money = big > 60;
  const w = money ? {x0:-big * 0.08, x1:big * 1.25, y0:-big * 0.08, y1:big * 1.1} : winEq(all.concat([[0, 0]]), Math.max(1.5, big * 0.25)), P = money ? planeU(w, 'hp') : planeW(w, 'hp');
  let ex = '';
  const s1 = seg01(t, 0, 0.25), s2 = seg01(t, 0.25, 0.5), s3 = seg01(t, 0.5, 1);
  cons.forEach((c, i) => { if (s1 > 0) drawL(P, w, [c[0], c[1], -c[3]], COL[i], 2.8, c[2] === '<' || c[2] === '>' ? '7 5' : null); });
  if (s2 > 0 && it.k === 'hp'){ const T = it.res.T; P.pt(T[0], T[1], it.res.O ? 'var(--pos)' : 'var(--neg)', s2 >= 1 ? `test ${PT(T)}: ${it.res.O ? 'true' : 'false'}` : '', 8, 18); }
  const N = Math.round(160 * s3); for (let i = 0; i < N; i++){ const x = w.x0 + (w.x1 - w.x0) * lcg(i), y = w.y0 + (w.y1 - w.y0) * lcg(i + 999), ok = cons.every(c => sat(c, [x, y])) && (it.k !== 'feas' || x >= 0 && y >= 0);
    ex += `<circle cx="${P.X(x).toFixed(1)}" cy="${P.Y(y).toFixed(1)}" r="3.2" style="fill:${ok ? 'var(--pos)' : 'var(--neg)'};opacity:${ok ? 0.75 : 0.3}"/>`; }
  if (t > 0.99 && it.k === 'hp'){ const c = cons[0], box = [[w.x0, w.y0], [w.x1, w.y0], [w.x1, w.y1], [w.x0, w.y1]], poly_ = clipHP(box, c); if (poly_.length > 2) ex = poly(P, poly_, 'var(--pos)', 0.16) + ex; }
  pts.forEach(p => P.pt(p[0], p[1], 'var(--ink)', `${p[2]}${PT(p)}`));
  $('#hpG').innerHTML = svgAdd(P, 'a half-plane', ex);
  $('#hpR').innerHTML = `<p class="note">${s3 > 0 ? 'Random points: green ones satisfy ' + (cons.length > 1 ? 'every constraint' : 'the inequality') + ', red ones do not. The green side is the solution half-plane.' : s2 > 0 ? 'One test point decides the whole side: every point on one side gives the same answer.' : 'Draw the boundary line: solid for ≤ and ≥, dashed for < and >.'}</p>`;
}
function clipHP(poly_, c){   // keep the part of a polygon where c[0] x + c[1] y (op) c[3]
  const f = p => (c[2] === '≤' || c[2] === '<' ? 1 : -1) * (c[3] - c[0] * p[0] - c[1] * p[1]), out = [];
  for (let i = 0; i < poly_.length; i++){ const a = poly_[i], b = poly_[(i + 1) % poly_.length], fa = f(a), fb = f(b);
    if (fa >= -1e-9) out.push(a); if (fa * fb < -1e-18 && Math.abs(fa) > 1e-12 && Math.abs(fb) > 1e-12){ const s = fa / (fa - fb); out.push([a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])]); } }
  return out;
}
const hpLoad = it => playLoop('hp', 4.5, t => hpScene(it, t), 1);
RF.ineq2 = () => `
<section class="panel">${secHead('ineq2', 'A line splits the plane into two half-planes. One test point tells you which half satisfies the inequality.')}
 ${bigIdea('To graph ax + by ≤ c: draw ax + by = c (solid for ≤ and ≥, dashed for < and >) through its two intercepts; test O(0, 0); if O satisfies it, shade O’s side, otherwise the other side. If the line passes through O, test (1, 0) or (0, 1). A point is <b>feasible</b> when it satisfies every constraint, including x, y ≥ 0.')}
 <div class="ctrl">${num('hpA', 2, -20, 20, 1, 'a')}${num('hpB', 3, -20, 20, 1, 'b')}<label>sign <select id="hpOp"><option>≤</option><option>≥</option><option>&lt;</option><option>&gt;</option></select></label>${num('hpC', 12, -60, 60, 1, 'c')}<button class="btn small" id="hpGo">Shade it</button></div>
 ${player('hp', 'line, test point, then random points')}
 ${sceneBox('hp')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('hp', {items:HP_ITEMS, gen:() => drillNext('ineq2'), load:hpLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Budget set', 'p₁x + p₂y ≤ M: every affordable basket. On the line all money is spent; inside it some is saved.')}
 ${bizCard('Capacity', 'Machine hours, storage space, labour: each is a ≤ half-plane, and a production plan must lie inside all of them.')}
 ${bizCard('Requirements', 'Minimum nutrition or minimum orders are ≥ half-planes, on the side away from the origin.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'For 3x + 5y > 15, the test point O(0, 0) gives', opts:['0 > 15: false, so shade the side away from O', '0 > 15: true, so shade O’s side', 'nothing: O is on the line', 'shade both sides'], a:0, why:'0 > 15 is false.'})}
 ${tryM({q:'The boundary of x + y < 6 is drawn', opts:['dashed', 'solid', 'thick and solid', 'not at all'], a:0, why:'Strict inequality: points on the line are not included.'})}
 ${drillBox('ineq2')}
 ${traps(['Testing O when the line passes through O.', 'Solid vs dashed: ≤/≥ include the line, &lt;/&gt; do not.', 'Feasible means <b>all</b> constraints, including x, y ≥ 0.'])}</section>`;
AF.ineq2 = () => { $('#hpGo').onclick = () => { const L = [vOf('hpA'), vOf('hpB'), vOf('hpC')]; if (!L[0] && !L[1]) return; hpLoad(mk('your inequality', 'Core', 'hp', {L, op:$('#hpOp').value}, '', r => '')); }; };

defDrill('ineq2', {sec:'ineq2', title:'Half-planes', gens:[
  () => { const L = [nzr(-5, 5), nzr(-5, 5), nzr(-20, 20)], op = pick(['≤', '≥', '<', '>']), P = rp(-6, 6), it = mk(`Is ${PT(P)} in ${ineqTxt([L[0], L[1], op, L[2]])}?`, 'New', 'hp', {L, op, pts:[[P[0], P[1], 'P']]}, `Does P${PT(P)} satisfy ${ineqTxt([L[0], L[1], op, L[2]])}? (yes / no)`, r => r.inn[0] ? 'yes' : 'no');
    return DR(it, {check:chkYN(it.res.inn[0]), ph:PH.yn}); },
  () => { const L = [nzr(-5, 5), nzr(-5, 5), nzr(-20, 20)], op = pick(['≤', '≥', '<', '>']), it = mk(`Shade ${ineqTxt([L[0], L[1], op, L[2]])}`, 'New', 'hp', {L, op}, `For ${ineqTxt([L[0], L[1], op, L[2]])}, is the origin's side shaded? (yes / no)`, r => r.O ? 'yes, the side containing O' : 'no, the side away from O');
    return DR(it, {check:chkYN(it.res.O), ph:PH.yn}); },
  () => { const cons = [[rnd(1, 4), rnd(1, 4), '≤', rnd(10, 30)], [rnd(1, 4), rnd(1, 4), '≤', rnd(10, 30)]], P = [rnd(0, 8), rnd(0, 8)], it = mk(`Feasible? ${PT(P)}`, 'New', 'feas', {P, cons}, `Is ${PT(P)} a feasible solution of ${ineqTxt(cons[0])}, ${ineqTxt(cons[1])}, x, y ≥ 0? (yes / no)`, r => r.ok ? 'yes, feasible' : 'no, infeasible');
    return DR(it, {check:chkYN(it.res.ok), ph:PH.yn}); }]});

/* =========================================================================================
   12 · FEASIBLE REGION & LINEAR PROGRAMMING (corner-point method)
   d (lp): cons [[a, b, op, c]] (x, y ≥ 0 always added), Z [p, q], goal max | min
   ========================================================================================= */
function lpSolve(d){
  const cons = d.cons.concat([[1, 0, '≥', 0], [0, 1, '≥', 0]]), pts = [];
  for (let i = 0; i < cons.length; i++) for (let j = i + 1; j < cons.length; j++){ const X = meetL([cons[i][0], cons[i][1], -cons[i][3]], [cons[j][0], cons[j][1], -cons[j][3]]); if (X && cons.every(c => sat(c, X))) pts.push({X:X.map(v => Math.abs(v) < 1e-12 ? 0 : v), on:[i, j]}); }
  const corners = []; pts.forEach(p => { const q = corners.find(c => Math.abs(c.X[0] - p.X[0]) < 1e-9 && Math.abs(c.X[1] - p.X[1]) < 1e-9); if (q) q.on = [...new Set(q.on.concat(p.on))]; else corners.push({X:p.X, on:p.on.slice()}); });
  if (!corners.length) return {status:'empty', corners:[], bounded:true};
  const dirs = [[1, 0], [0, 1]]; cons.forEach(c => dirs.push([c[1], -c[0]], [-c[1], c[0]]));
  const rec = dirs.filter(v => (v[0] || v[1]) && cons.every(c => { const s = c[0] * v[0] + c[1] * v[1]; return c[2] === '≤' || c[2] === '<' ? s <= 1e-12 : s >= -1e-12; }));
  const sgn = d.goal === 'max' ? 1 : -1, z = p => d.Z[0] * p[0] + d.Z[1] * p[1], vals = corners.map(c => z(c.X));
  const best = sgn > 0 ? Math.max(...vals) : Math.min(...vals), at = corners.filter((c, i) => Math.abs(vals[i] - best) < 1e-9);
  const escape = rec.some(v => sgn * (d.Z[0] * v[0] + d.Z[1] * v[1]) > 1e-12);
  const status = escape ? 'none' : at.length > 1 ? 'multiple' : 'unique';
  const cx = corners.reduce((s, c) => s + c.X[0], 0) / corners.length, cy = corners.reduce((s, c) => s + c.X[1], 0) / corners.length;
  corners.sort((a, b) => Math.atan2(a.X[1] - cy, a.X[0] - cx) - Math.atan2(b.X[1] - cy, b.X[0] - cx));
  return {status, corners, vals:corners.map(c => z(c.X)), best, at:at.map(c => c.X), bounded:!rec.length, rec, cons};
}
const zTxt = (Z, vars = ['x', 'y']) => lin2(Z[0], Z[1], 0, ...vars);
BLD.lp = d => { const S = lpSolve(d), st = [];
  st.push(`Constraints: ${d.cons.map(c => ineqTxt(c)).join(', ')}, x, y ≥ 0. Draw each boundary through its intercepts and shade the side that passes the origin test.`);
  if (S.status === 'empty'){ st.push('No point satisfies every constraint at once: the shaded sides never overlap. The feasible region is <b>empty</b>, so the LPP has no solution (infeasible). (Empty is not the same as unbounded.)'); return {res:{status:'empty'}, steps:st}; }
  st.push(`Feasible region: <b>${S.bounded ? 'bounded' : 'unbounded'}</b>. Corners: ${S.corners.map(c => PT(c.X)).join(', ')}.`);
  st.push(`Z = ${zTxt(d.Z)} at the corners: ${S.corners.map((c, i) => `${PT(c.X)} → ${fr(S.vals[i])}`).join('; ')}.`);
  if (S.status === 'none') st.push(`The region is unbounded, and Z keeps ${d.goal === 'max' ? 'growing' : 'falling'} along it: the half-plane ${zTxt(d.Z)} ${d.goal === 'max' ? '>' : '<'} ${fr(S.best)} meets the region (e.g. at ${PT([S.corners[0].X[0] + S.rec.find(v => (d.goal === 'max' ? 1 : -1) * (d.Z[0] * v[0] + d.Z[1] * v[1]) > 0)[0] * 10, S.corners[0].X[1] + S.rec.find(v => (d.goal === 'max' ? 1 : -1) * (d.Z[0] * v[0] + d.Z[1] * v[1]) > 0)[1] * 10])}). So Z has <b>no ${d.goal === 'max' ? 'maximum' : 'minimum'}</b>.`);
  else { if (!S.bounded) st.push(`Unbounded, so check: the open half-plane ${zTxt(d.Z)} ${d.goal === 'max' ? '>' : '<'} ${fr(S.best)} has no point in common with the region, so ${fr(S.best)} is the ${d.goal === 'max' ? 'maximum' : 'minimum'}.`);
    st.push(S.status === 'multiple' ? `Two corners tie (${S.at.map(PT).join(' and ')}): every point of the edge joining them is optimal (multiple optimal solutions).` : `The ${d.goal === 'max' ? 'largest' : 'smallest'} value ${fr(S.best)} is at ${PT(S.at[0])}.`); }
  return {res:{status:S.status, best:S.status === 'none' ? null : S.best, at:S.at, corners:S.corners.map(c => c.X), bounded:S.bounded}, steps:st}; };
const lpAns = (d, r, unit = '') => r.status === 'empty' ? 'no solution: the feasible region is empty' : r.status === 'none' ? `no ${d.goal === 'max' ? 'maximum' : 'minimum'} (unbounded)` : `${d.goal} Z = ${unit}${fr(r.best)} at ${r.at.map(PT).join(r.status === 'multiple' ? ' and ' : '')}${r.status === 'multiple' ? ' (and every point between)' : ''}`;
const lpItem = (t, tag, d, q, biz, unit, post) => mk(t, tag, 'lp', d, q, r => lpAns(d, r, unit), biz, [], post);
const LP_ITEMS = () => [
  lpItem('Book Ex 6: max 5x + 3y (bounded)', 'Book', {cons:[[3, 5, '≤', 15], [5, 2, '≤', 10]], Z:[5, 3], goal:'max'}, 'Maximise Z = 5x + 3y subject to 3x + 5y ≤ 15, 5x + 2y ≤ 10, x, y ≥ 0.', null, '', ['(The book names the optimal point P in its last line; it is the corner (20/19, 45/19).)']),
  lpItem('Book Ex 7: max 2x + 4y (multiple optima)', 'Book', {cons:[[1, 2, '≤', 5], [1, 1, '≤', 4]], Z:[2, 4], goal:'max'}, 'Maximise Z = 2x + 4y subject to x + 2y ≤ 5, x + y ≤ 4, x, y ≥ 0.'),
  lpItem('Book Ex 12: max 15x + 10y', 'Book', {cons:[[4, 6, '≤', 360], [3, 0, '≤', 180], [0, 5, '≤', 200]], Z:[15, 10], goal:'max'}, 'Maximise Z = 15x + 10y subject to 4x + 6y ≤ 360, 3x ≤ 180, 5y ≤ 200, x, y ≥ 0.'),
  lpItem('Book Ex 11: min 3x + 5y (unbounded, min exists)', 'Book', {cons:[[1, 3, '≥', 3], [1, 1, '≥', 2]], Z:[3, 5], goal:'min'}, 'Minimise Z = 3x + 5y subject to x + 3y ≥ 3, x + y ≥ 2, x, y ≥ 0.'),
  lpItem('Book Ex 9: max 6x + y (no maximum)', 'Book', {cons:[[2, 1, '≥', 3], [-1, 1, '≥', 0]], Z:[6, 1], goal:'max'}, 'Maximise Z = 6x + y subject to 2x + y ≥ 3, y − x ≥ 0, x, y ≥ 0.'),
  lpItem('Book Ex 8: min x + 2y (many minima)', 'Book', {cons:[[2, 1, '≥', 3], [1, 2, '≥', 6]], Z:[1, 2], goal:'min'}, 'Minimise Z = x + 2y subject to 2x + y ≥ 3, x + 2y ≥ 6, x, y ≥ 0. Show that the minimum occurs at more than two points.', null, '', ['(The book says these points "minimise and maximise" Z; the region is unbounded and Z has no maximum.)']),
  lpItem('Book Ex 13: min 18x + 10y', 'Book', {cons:[[4, 1, '≥', 20], [2, 3, '≥', 30]], Z:[18, 10], goal:'min'}, 'Minimise Z = 18x + 10y subject to 4x + y ≥ 20, 2x + 3y ≥ 30, x, y ≥ 0.'),
  lpItem('Book Ex 10: max x + y (empty region)', 'Book', {cons:[[1, -1, '≤', -1], [-1, 1, '≤', 0]], Z:[1, 1], goal:'max'}, 'Maximise Z = x + y subject to x − y ≤ −1, x ≥ y, x, y ≥ 0.'),
  lpItem('MCQ: min 3x + 2y, 2x + y ≥ 8, x + y ≥ 6', 'Exam', {cons:[[2, 1, '≥', 8], [1, 1, '≥', 6]], Z:[3, 2], goal:'min'}, 'The feasible region of 2x + y ≥ 8, x + y ≥ 6, x, y ≥ 0 has corners (0, 8), (2, 4), (6, 0). Find the minimum of Z = 3x + 2y.'),
  lpItem('Competency: Riya’s "max Z = 6"', 'Exam', {cons:[[1, 1, '≥', 3], [1, 0, '≤', 4]], Z:[1, 2], goal:'max'}, 'Riya maximises Z = x + 2y subject to x + y ≥ 3, x ≤ 4, x, y ≥ 0. Her corner table gives 3, 4 and 6, so she writes "max Z = 6". Is she right?', null, '', ['So Riya is wrong: (0, 10) is feasible and gives Z = 20 > 6.']),
  lpItem('Bounded region with corners (0,0), (5,0), (3,4), (0,5)', 'Exam', {cons:[[2, 1, '≤', 10], [1, 3, '≤', 15]], Z:[4, 3], goal:'max'}, 'Maximise Z = 4x + 3y subject to 2x + y ≤ 10, x + 3y ≤ 15, x, y ≥ 0. (Book MCQ: the corners are (0, 0), (5, 0), (3, 4), (0, 5).)'),
  lpItem('Case: home bakery, ₹40 and ₹30 profit', 'Book', {cons:[[2, 1, '≤', 50], [1, 2, '≤', 40]], Z:[40, 30], goal:'max'}, 'A bakery makes x cakes A and y cakes B. Flour: 2x + y ≤ 50; fat: x + 2y ≤ 40 (from 200 g/100 g flour of 5 kg, 25 g/50 g fat of 1 kg). Profit ₹40 on A, ₹30 on B. Find the best plan.',
    'This is how a small business plans production: list the limits (flour, fat), find the corners of what is possible, and price each corner. 20 cakes A and 10 cakes B give the most profit.', '₹'),
  lpItem('Case (iv): profit on B rises to ₹80', 'Book', {cons:[[2, 1, '≤', 50], [1, 2, '≤', 40]], Z:[40, 80], goal:'max'}, 'Same bakery, but cake B now earns ₹80 (A still ₹40). Find the maximum profit.',
    'When the profit line is parallel to a constraint (40x + 80y ∥ x + 2y = 40), a whole edge is optimal: the baker can choose any mix along it.', '₹'),
  lpItem('Furniture: tables and chairs', 'Commerce', {cons:[[1, 1, '≤', 40], [3, 1, '≤', 90]], Z:[50, 30], goal:'max'}, 'A workshop makes x tables (₹50 profit) and y chairs (₹30). Storage: x + y ≤ 40; labour hours: 3x + y ≤ 90. Find the most profitable plan.',
    'Two resources, two products: the best plan sits where both resources are fully used (the corner (25, 15)).', '₹'),
  lpItem('Cheapest feed mix', 'Commerce', {cons:[[2, 1, '≥', 8], [1, 2, '≥', 10]], Z:[6, 5], goal:'min'}, 'Feed X costs ₹6 a kg, feed Y ₹5 a kg. Protein: 2x + y ≥ 8; fibre: x + 2y ≥ 10. Find the cheapest mix.',
    'Minimising cost under minimum requirements is the diet problem used by farms and food companies. The region is unbounded, but the minimum still exists (half-plane check).', '₹')];
function lpScene(it, t){
  const d = it.d, S = lpSolve(d), cons = d.cons, ends = [[0, 0]];
  cons.forEach(c => { if (c[0] && c[3] / c[0] > 0) ends.push([c[3] / c[0], 0]); if (c[1] && c[3] / c[1] > 0) ends.push([0, c[3] / c[1]]); });
  S.corners.forEach(c => ends.push(c.X));
  const big = Math.max(4, ...ends.map(p => Math.max(p[0], p[1]))), w = {x0:-big * 0.06, x1:big * 1.25, y0:-big * 0.06, y1:big * 1.12}, P = planeU(w, 'lp');
  const n = cons.length, sAdd = seg01(t, 0, 0.45), k = Math.min(n, Math.floor(sAdd * n + 1e-9) + (sAdd >= 1 ? 0 : 1)), sCor = seg01(t, 0.45, 0.6), sZ = seg01(t, 0.6, 1);
  let reg = [[0, 0], [w.x1, 0], [w.x1, w.y1], [0, w.y1]], ex = '';
  for (let i = 0; i < Math.min(k, n); i++){ const part = i < k - 1 || sAdd >= 1 ? 1 : (sAdd * n) % 1; drawL(P, w, [cons[i][0], cons[i][1], -cons[i][3]], COL[i % 4], 2.6); if (part > 0.5 || i < k - 1 || sAdd >= 1) reg = clipHP(reg, cons[i]); }
  if (reg.length > 2) ex += poly(P, reg, 'var(--pos)', 0.22, 'var(--pos)');
  cons.forEach((c, i) => { if (i < k){ const lab = ineqTxt(c), at = c[1] ? [w.x1 * 0.62, (c[3] - c[0] * w.x1 * 0.62) / c[1]] : [c[3] / c[0], w.y1 * 0.9]; if (at[1] > w.y0 && at[1] < w.y1) ex += `<text x="${P.X(at[0]) + 4}" y="${P.Y(at[1]) - 6}" style="fill:${COL[i % 4]};font-size:12px;font-weight:700">${lab}</text>`; } });
  if (sCor > 0) S.corners.forEach((c, i) => { if (i / S.corners.length < sCor) P.pt(c.X[0], c.X[1], 'var(--ink)', PT(c.X.map(niceV)), c.X[0] > big * 0.6 ? -8 : 8); });
  if (sZ > 0 && S.status !== 'empty'){ const top = S.status === 'none' ? Math.max(...S.vals) * 2.2 : S.best, lo = d.goal === 'max' ? 0 : S.status === 'none' ? Math.min(...S.vals) * 0.3 : S.best * 2.2, zk = lerp(d.goal === 'max' ? 0 : lo, d.goal === 'max' ? top : top, sZ);
    const zv = d.goal === 'max' ? zk : lerp(lo, S.best, sZ); drawL(P, w, [d.Z[0], d.Z[1], -zv], 'var(--accent)', 2.6, '8 5');
    ex += `<text x="${P.X(w.x1) - 8}" y="44" text-anchor="end" style="fill:var(--accent);font-weight:700">Z = ${fmt(zv, 1)}</text>`;
    if (sZ >= 1 && S.status !== 'none') S.at.forEach(p => P.pt(p[0], p[1], 'var(--a3)', 'best', 8, 22)); }
  $('#lpG').innerHTML = svgAdd(P, 'feasible region and corner points', ex);
  $('#lpR').innerHTML = S.status === 'empty' && t > 0.45 ? '<p class="note neg">The shaded sides never overlap: the feasible region is <b>empty</b>, so there is no solution.</p>'
    : `<div class="atw"><table class="atab"><tr><th>corner</th><th>Z = ${zTxt(d.Z)}</th></tr>${S.corners.map((c, i) => `<tr class="${sZ >= 1 && S.status !== 'none' && Math.abs(S.vals[i] - S.best) < 1e-9 ? 'hot' : ''}"><td>${sCor > 0 ? PT(c.X) : '…'}</td><td>${sZ > 0 ? fr(S.vals[i]) : '…'}</td></tr>`).join('')}</table></div>
     <p class="note">${t < 0.45 ? 'Constraints are added one at a time; the green region shrinks to the points that satisfy all of them.' : t < 0.6 ? 'Corners: where two boundary lines meet on the region.' : S.status === 'none' ? 'The objective line keeps moving and never leaves the region: no optimum.' : `The objective line moves ${d.goal === 'max' ? 'outwards' : 'inwards'} and last touches the region at the best corner${S.status === 'multiple' ? 's (a whole edge)' : ''}.`}</p>`;
}
const lpLoad = it => playLoop('lp', 6, t => lpScene(it, t), 1);
RF.region = () => `
<section class="panel">${secHead('region', 'Several inequalities together cut out a feasible region. A linear objective is always best at a corner of it.')}
 ${bigIdea('Corner-point method: <b>GRAPH → SHADE → CORNERS → TABLE → CHECK</b>. If the region is bounded, both a maximum and a minimum exist at corners. If it is unbounded, an optimum may not exist: check that the open half-plane Z &gt; M (for a max) has no point in the region. Two tying corners ⇒ the whole edge between them is optimal. No common region ⇒ no solution.')}
 <div class="ctrl">${rng('lpP', 40, 0, 100, 5, 'profit on A ₹')}${rng('lpQ', 30, 0, 100, 5, 'profit on B ₹')}<span class="note">bakery: 2x + y ≤ 50, x + 2y ≤ 40</span></div>
 ${player('lp', 'constraints, corners, then the profit line')}
 ${sceneBox('lp')}
 <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
 ${xbox('lp', {items:LP_ITEMS, gen:() => drillNext('region'), load:lpLoad, label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Production planning', 'Limited flour, labour or machine time; profit per product: the best plan is a corner of what is possible. Change a profit and the best corner can jump.')}
 ${bizCard('Cheapest mix', 'Feed, diet or blending problems minimise cost subject to "at least" requirements. The region is unbounded, but the minimum exists.')}
 ${bizCard('Spare capacity', 'At the best corner some constraints are tight (fully used) and others have slack: slack tells a manager which resource is not the bottleneck.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Z = px + qy (p, q > 0) has the same maximum at (3, 4) and (0, 5). Then (book MCQ)', opts:['q = 3p', 'p = q', 'p = 3q', 'q = 2p'], a:0, why:'3p + 4q = 5q ⇒ q = 3p.'})}
 ${tryM({q:'On an unbounded region, the largest corner value of Z is', opts:['the maximum only if the half-plane check passes', 'always the maximum', 'never the maximum', 'the minimum'], a:0, why:'Book Ex 9: largest corner value 7, but Z has no maximum.'})}
 ${drillBox('region')}
 ${traps(['Using a point that is not a corner as the answer (the book key does this in Ex 8.6 Q7).', 'Declaring a maximum on an unbounded region without the half-plane check.', 'Calling an empty region "unbounded": empty means no region at all.'])}</section>`;
AF.region = () => { const f = () => { ['lpP', 'lpQ'].forEach(id => $('#' + id + 'v').textContent = vOf(id)); const Z = [vOf('lpP'), vOf('lpQ')]; if (!Z[0] && !Z[1]) return; lpLoad(lpItem('your profits', 'Core', {cons:[[2, 1, '≤', 50], [1, 2, '≤', 40]], Z, goal:'max'}, '', null, '₹')); };
  ['lpP', 'lpQ'].forEach(id => { $('#' + id).oninput = f; $('#' + id + 'v').textContent = vOf(id); }); };

defDrill('region', {sec:'region', title:'Linear programming', gens:[
  () => { const x0 = rnd(2, 8), y0 = rnd(2, 8), a1 = rnd(2, 4), b2 = rnd(2, 4), cons = [[a1, 1, '≤', a1 * x0 + y0], [1, b2, '≤', x0 + b2 * y0]], Z = [rnd(1, 9), rnd(1, 9)], d = {cons, Z, goal:'max'};
    const it = lpItem(`max ${zTxt(Z)}`, 'New', d, `Maximise Z = ${zTxt(Z)} subject to ${cons.map(c => ineqTxt(c)).join(', ')}, x, y ≥ 0. Give the maximum value.`); return DR(it, {ans:it.res.best}); },
  () => { const x0 = rnd(1, 6), y0 = rnd(1, 6), a1 = rnd(2, 4), b2 = rnd(2, 4), cons = [[a1, 1, '≥', a1 * x0 + y0], [1, b2, '≥', x0 + b2 * y0]], Z = [rnd(1, 9), rnd(1, 9)], d = {cons, Z, goal:'min'};
    const it = lpItem(`min ${zTxt(Z)}`, 'New', d, `Minimise Z = ${zTxt(Z)} subject to ${cons.map(c => ineqTxt(c)).join(', ')}, x, y ≥ 0. Give the minimum value.`); return DR(it, {ans:it.res.best}); },
  () => { const cons = [[rnd(1, 3), 1, '≥', rnd(4, 10)], [1, 0, '≤', rnd(3, 8)]], Z = [rnd(1, 5), rnd(1, 5)], goal = pick(['max', 'min']), d = {cons, Z, goal}, W = goal === 'max' ? 'maximum' : 'minimum', it = mk(`${goal} ${zTxt(Z)} on an unbounded region`, 'New', 'lp', d, `${goal === 'max' ? 'Maximise' : 'Minimise'} Z = ${zTxt(Z)} subject to ${cons.map(c => ineqTxt(c)).join(', ')}, x, y ≥ 0. Does a ${W} exist? (yes / no)`, r => (r.status === 'none' ? 'no: ' : 'yes: ') + lpAns(d, r));
    return DR(it, {check:chkYN(it.res.status !== 'none'), ph:PH.yn}); }]});

/* =========================================================================================
   13 · WHERE IT IS USED
   ========================================================================================= */
const BRIDGE = [
  {g:'Applied Maths · Class 11', ch:'Ch 15', t:'Straight lines', notes:'site/read/maths/ch15-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Lines_Circles_Parabola_Lab.html', uses:['plot', 'dist', 'area', 'slope', 'parperp', 'forms', 'general', 'meet'],
   ex:'Perpendicular bisector of A(2, 3), B(6, −5): mid-point (4, −1), m(AB) = −2, so the slope is ½ and the line is <b>x − 2y − 6 = 0</b>. Supply q = 30p − 45 meets demand q = −15p + 855 at <b>₹20, 555 units</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 16', t:'Circles & parabola', notes:'site/read/maths/ch16-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Lines_Circles_Parabola_Lab.html', uses:['dist', 'sect'],
   ex:'A circle is every point at distance r from its centre: the distance formula squared, (x − h)² + (y − k)² = r². A diameter from (1, 2) to (7, 10) gives centre <b>(4, 6)</b> (mid-point) and radius <b>5</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 12', t:'Regression analysis', notes:'site/read/maths/ch12-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Dispersion_Correlation_Regression_Lab.html', uses:['slope', 'forms', 'meet'],
   ex:'A regression line y = a + bx is a line in slope-intercept form: b is the slope (change in y per unit x). The two regression lines meet at <b>(x̄, ȳ)</b>: solving them together gives the means.'},
  {g:'Applied Maths · Class 12', ch:'Ch 1', t:'Numbers & inequalities', notes:'site/read/maths12/ch01-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Numbers_Numerical_Applications_Lab.html', uses:['ineq1'],
   ex:'−2 ≤ (3 − 2x)/5 < 1: multiply by 5, subtract 3, divide by −2 and flip both signs: <b>(−1, 13/2]</b>. Plan A (₹199 + ₹0.50/min) beats ₹299 flat when <b>m &lt; 200</b>.'},
  {g:'Applied Maths · Class 12', ch:'Ch 8', t:'Time-based data (trend line)', notes:'site/read/maths12/ch08-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Time_Series_Lab.html', uses:['slope', 'forms'],
   ex:'A straight-line trend y = a + bt: the slope b is the change per year. Sales of 40 in year 1 and 64 in year 5 on a straight trend give b = <b>6 a year</b>, so y = 34 + 6t.'},
  {g:'Applied Maths · Class 12', ch:'Ch 10', t:'Linear programming', notes:'site/read/maths12/ch10-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Linear_Programming_Lab.html', uses:['ineq2', 'region', 'meet'],
   ex:'Bakery: 2x + y ≤ 50, x + 2y ≤ 40, profit 40x + 30y. Corner B solves both lines: (20, 10), profit <b>₹1,100</b>, the maximum.'},
  {g:'Economics · Class 11', ch:'Eco Ch 10', t:'Theory of consumer behaviour', notes:'site/read/eco11/ch10-detail.html', lab:null, uses:['general', 'ineq2'],
   ex:'Budget set p₁x + p₂y ≤ M: with ₹1,000, notebooks ₹20 and books ₹50, the budget line 20x + 50y = 1,000 has intercepts <b>50 and 20</b> and slope <b>−2/5</b> (the price ratio).'},
  {g:'Economics · Class 11', ch:'Eco Ch 11', t:'Production and costs', notes:'site/read/eco11/ch11-detail.html', lab:null, uses:['slope', 'forms', 'meet'],
   ex:'A linear cost C = 25q + 750: slope = marginal cost <b>₹25</b>, intercept = fixed cost <b>₹750</b>. Break-even with price ₹40: 40q = 25q + 750 ⇒ <b>q = 50</b>.'},
  {g:'Economics · Class 11', ch:'Eco Ch 13', t:'Market equilibrium', notes:'site/read/eco11/ch13-detail.html', lab:null, uses:['meet', 'slope'],
   ex:'Demand q = 100 − 2p and supply q = 3p − 20 cross at <b>p = ₹24, q = 52</b>. A shift in either line moves the crossing: that is how price changes are predicted.'},
  {g:'Economics · Class 12', ch:'Eco Ch 4', t:'Determination of income', notes:'site/read/eco12/ch04-detail.html', lab:null, uses:['forms', 'meet'],
   ex:'Consumption C = 100 + 0.8Y is a line with slope 0.8 (the MPC). Equilibrium is where AD = C + I meets the 45° line Y = AD: with I = 50, Y = 150 + 0.8Y gives <b>Y = 750</b>.'}];
RF.bridge = () => `
<section class="panel">${secHead('bridge', 'Where each idea turns up in your chapters, with a worked line from each one.')}
 ${bigIdea('Straight lines are the commonest model in commerce: cost, revenue, demand, supply, budget, trend and regression lines. Their slopes are rates (₹ per unit, units per ₹), their crossings are break-even and equilibrium points, and their half-planes are the limits a business must respect.')}
 ${[...new Set(BRIDGE.map(b => b.g))].map(k => `<h3>${k}</h3><div class="bridge">${BRIDGE.filter(b => b.g === k).map(b => `<div><h3>${b.ch} · ${b.t}</h3><div class="ex">${b.ex}</div>
   <div class="uses"><span class="lbl">Tools:</span>${b.uses.map(u => `<button class="btn small" data-go="${u}">${FND.num[u]}. ${FND.title[u]}</button>`).join('')}</div>
   <div class="actions">${hubLink(b.notes, '📘 Notes')}${b.lab ? hubLink(b.lab, '🧪 Chapter lab') : ''}</div></div>`).join('')}</div>`).join('')}
 <p class="note">The links open the Study Hub notes and labs. Inside the combined lab hub they open in the whole window.</p></section>`;

/* =========================================================================================
   14 · EXAM QUESTIONS — built from the same solvers as the sections (tests/testF03.py re-solves every d)
   ========================================================================================= */
const TOPF = {plot:'Points', dist:'Distance', sect:'Section formula', area:'Area', slope:'Slope', parperp:'∥ and ⊥', forms:'Forms of a line', general:'General form', meet:'Meeting point', ineq1:'One variable', ineq2:'Half-planes', region:'LPP'};
const AR = '(a) Both A and R are true, and R is the correct explanation of A. (b) Both are true, but R is not the correct explanation of A. (c) A is true, R is false. (d) A is false, R is true.';
const S = (given, find, steps, ans, ansText, more = {}) => () => Object.assign({given, find, steps, ans, ansText}, more);
const FINDS = {pt:'where the point lies', refl:'the image', axk:'k', dist:'the distance', tri:'the type of triangle', eqd:'the point', dk:'the unknown coordinate', sect:'the point', mid:'the mid-point', cent:'the centroid', ratio:'the ratio', fourth:'the fourth vertex', area:'the area', colk:'k', slope:'the slope', incl2:'the inclination', sk:'the unknown', rel:'the relation', angle:'the angle', line:'the equation', gen:'slope and intercepts', pdist:'the distance', pardist:'the distance', meet:'the meeting point', bev:'the break-even output', eqm:'price and quantity', in1:'the solution', dbl:'the solution', hp:'which points satisfy it', feas:'feasible or not', lp:'the optimum', ar:'the correct option'};
function givenOf(d){
  const g = [];
  ['A', 'B', 'C', 'D', 'P', 'M'].forEach(k => { if (Array.isArray(d[k]) && d[k].length === 2 && typeof d[k][0] !== 'object') g.push(`${k}(${d[k].map(v => v == null ? 'k' : fr(v)).join(', ')})`); });
  ['L', 'L0', 'L1', 'L2'].forEach(k => { if (Array.isArray(d[k]) && d.op == null) g.push(eqG(d[k], ...(d.vars || ['x', 'y']))); });
  if (d.cons) g.push(...d.cons.map(c => ineqTxt(c)), 'x, y ≥ 0'); if (d.Z) g.push(`Z = ${zTxt(d.Z)} (${d.goal})`);
  if (d.op && d.L) g.push(ineqTxt([d.L[0], d.L[1], d.op, d.L[2]]));
  if (d.F != null) g.push(`fixed cost ₹${fr(d.F)}`, `variable cost ₹${fr(d.v)} a unit`, `price ₹${fr(d.p)}`);
  if (d.S && d.D) g.push(`supply q = ${eqY(d.S[0], d.S[1], 'p', 'q').slice(4)}`, `demand q = ${eqY(d.D[0], d.D[1], 'p', 'q').slice(4)}`);
  if (d.m != null && typeof d.m === 'number' && d.how !== 'ratioInt') g.push(`slope ${fr(d.m)}`); if (d.dist) g.push(`distance ${fr(d.dist)}`);
  return g.length ? g : ['as in the question'];
}
const EX = (id, topic, src, it, chk) => { DR(it, chk); const more = {}; ['check', 'ph', 'tol'].forEach(k => { if (it[k] != null) more[k] = it[k]; });
  return {id, topic, src, k:it.k, d:it.d, res:it.res, q:it.q, tpl:S(givenOf(it.d), FINDS[it.k] || 'the answer', it.steps, it.ans, it.ansText, more)}; };
const arItem = (q, steps, L) => I('A–R', 'Exam', 'ar', {}, {L}, `${q}<br><span class="note">${AR}</span>`, steps.concat([`Answer: <b>(${L})</b>`]));
const LTR = L => ({check:chkLetter(L), ph:'a, b, c or d'});
const LN_ = (L, vars) => ({check:chkLine(L, vars), ph:PH.line});
const EXF = [
  EX('x1', 'plot', 'Exam style', mk('', 'Exam', 'refl', {P:[-6, 4], over:'o'}, 'P(−6, 4) is reflected in the y-axis, and that image is reflected in the x-axis. Find the final image.', r => PT(r.Q), null, ['Two mirrors, y-axis then x-axis, change both signs: the same as one reflection in the origin.']), ptA([6, -4])),
  EX('x2', 'plot', 'Exam style', mk('', 'Exam', 'axk', {c:[2, -6], o:4, axis:'y'}, 'The point (2a − 6, 4) lies on the y-axis. Find a. (Write your answer as the value of a.)', r => 'a = ' + fr(r.k)), {ans:3}),
  EX('x3', 'plot', 'MCQ', mk('', 'Exam', 'pt', {pts:[[-4, 0, 'P']]}, 'The point (−4, 0) lies (a) in Quadrant II (b) in Quadrant III (c) on the x-axis (d) on the y-axis. Where?', r => 'on the x-axis, option (c)'), {check:v => /x.?axis|^c$|\(c\)/i.test(String(v).trim()) ? 'ok' : String(v).trim() ? 'no' : 'blank', ph:'x-axis, or the option'}),
  EX('x4', 'dist', 'Exam style', mk('', 'Exam', 'dist', {A:[-1, -3], B:[5, 5]}, 'Find the distance between (−1, −3) and (5, 5).', r => fr(r.d)), {ans:10}),
  EX('x5', 'dist', 'Exam style', mk('', 'Exam', 'tri', {A:[1, 1], B:[4, 1], C:[1, 4]}, 'Show that A(1, 1), B(4, 1), C(1, 4) form a right-angled isosceles triangle.', r => r.type), {check:chkWord(['right'], ['not']), ph:'type of triangle'}),
  EX('x6', 'dist', 'Exam style', mk('', 'Exam', 'eqd', {A:[-3, 4], B:[3, 6], axis:'y'}, 'Find the point on the y-axis equidistant from (−3, 4) and (3, 6).', r => PT(r.P)), ptA([0, 5])),
  EX('x7', 'dist', 'Exam style', mk('', 'Exam', 'dk', {A:[null, 4], B:[-2, -1], dist:13}, 'The point (x, 4) is 13 units from (−2, −1). Find x.', r => `x = ${fr(r.vals[0])} or ${fr(r.vals[1])}`), {check:chkNumsL([-14, 10], false), ph:'e.g. −14, 10'}),
  EX('x8', 'sect', 'Exam style', mk('', 'Exam', 'sect', {A:[-1, 7], B:[4, -3], m:2, n:3}, 'Find the point dividing the join of (−1, 7) and (4, −3) internally in the ratio 2 : 3.', r => PT(r.P)), ptA([1, 3])),
  EX('x9', 'sect', 'Exam style', mk('', 'Exam', 'ratio', {A:[-4, 2], B:[8, 5], axis:'y'}, 'In what ratio does the y-axis divide the join of (−4, 2) and (8, 5)? Find the point of division.', r => `${r.m} : ${r.n}, at ${PT(r.P)}`), {check:chkRatio(1, 2), ph:'e.g. 1 : 2'}),
  EX('x10', 'sect', 'Exam style', mk('', 'Exam', 'cent', {A:[3, -5], B:[-7, 4], C:[10, -2]}, 'Find the centroid of the triangle with vertices (3, −5), (−7, 4) and (10, −2).', r => PT(r.G)), ptA([2, -1])),
  EX('x11', 'sect', 'Case study', mk('', 'Exam', 'fourth', {A:[0, 0], B:[12, 0], C:[12, 8]}, 'A rectangular field has corners A(0, 0), B(12, 0), C(12, 8) (Book Case 14). Find the fourth corner D.', r => PT(r.D)), ptA([0, 8])),
  EX('x12', 'area', 'Exam style', mk('', 'Exam', 'area', {pts:[[1, -1], [-4, 6], [-3, -5]]}, 'Find the area of the triangle with vertices (1, −1), (−4, 6) and (−3, −5).', r => fr(r.area) + ' sq units'), {ans:24}),
  EX('x13', 'area', 'Exam style', mk('', 'Exam', 'colk', {pts:[[null, -1], [2, 1], [4, 5]]}, 'Find k if (k, −1), (2, 1) and (4, 5) are collinear.', r => 'k = ' + fr(r.k)), {ans:1}),
  EX('x14', 'area', 'Exam style', mk('', 'Exam', 'area', {pts:[[-4, -2], [-3, -5], [3, -2], [2, 3]]}, 'Find the area of the quadrilateral with vertices (−4, −2), (−3, −5), (3, −2) and (2, 3), taken in order.', r => fr(r.area) + ' sq units'), {ans:28}),
  EX('x15', 'slope', 'Case study', mk('', 'Exam', 'slope', {A:[5, 150], B:[13, 270], vars:['d', 'F']}, 'A taxi charges ₹150 for 5 km and ₹270 for 13 km (a straight-line fare). Find the charge per km (the slope).', r => `₹${fr(r.m)} per km`), {ans:15}),
  EX('x16', 'slope', 'Exam style', mk('', 'Exam', 'incl2', {mt:'1/√3'}, 'A line has slope 1/√3. Find its inclination (in degrees).', r => 'θ = ' + r.deg + '°'), {ans:30}),
  EX('x17', 'slope', 'Exam style', mk('', 'Exam', 'sk', {A:[-2, 6], B:[4, null], m:-1 / 2}, 'The slope of the line through (−2, 6) and (4, k) is −1/2. Find k.', r => 'k = ' + fr(r.k)), {ans:3}),
  EX('x18', 'parperp', 'Assertion–Reason', (() => { const it = mk('', 'Exam', 'rel', {L1:[2, -3, 4], L2:[3, 2, -7]}, `Assertion (A): 2x − 3y + 4 = 0 and 3x + 2y − 7 = 0 are perpendicular.<br>Reason (R): a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0 are perpendicular if a₁a₂ + b₁b₂ = 0.<br><span class="note">${AR}</span>`, r => '(a)', null, [], ['R: the condition a₁a₂ + b₁b₂ = 0 is the same as m₁m₂ = −1. True. A: 2(3) + (−3)(2) = 0. True, and it follows from R.']); return it; })(), LTR('a')),
  EX('x19', 'parperp', 'Exam style', mk('', 'Exam', 'sk', {A:[2, null], B:[5, 8], par:[[0, -1], [3, 5]]}, 'Find y if the line through (2, y) and (5, 8) is parallel to the line through (0, −1) and (3, 5).', r => 'y = ' + fr(r.k)), {ans:2}),
  EX('x20', 'parperp', 'Exam style', mk('', 'Exam', 'angle', {m1:3, m2:-2}, 'Find the acute angle between y = 3x + 1 and y = −2x + 5 (in degrees).', r => `${fmt(r.deg, 0)}°`), {ans:45}),
  EX('x21', 'forms', 'Exam style', lnItem('', 'Exam', {how:'pts', A:[-1, 3], B:[4, -2]}, 'Find the equation of the line through (−1, 3) and (4, −2).'), LN_([1, 1, -2])),
  EX('x22', 'forms', 'Exam style', lnItem('', 'Exam', {how:'bis', A:[-3, 1], B:[5, 5]}, 'Find the perpendicular bisector of the segment joining (−3, 1) and (5, 5).'), LN_([2, 1, -5])),
  EX('x23', 'forms', 'Exam style', lnItem('', 'Exam', {how:'alt', A:[2, 3], B:[-1, -1], C:[5, 1]}, 'In ΔABC with A(2, 3), B(−1, −1), C(5, 1), find the altitude through A.'), LN_([3, 1, -9])),
  EX('x24', 'forms', 'Exam style', lnItem('', 'Exam', {how:'sum', P:[3, 4], s:14}, 'Find the lines through (3, 4) whose intercepts on the axes add up to 14. (Write both, separated by ";".)'), {check:chkLines([[4, 3, -24], [1, 1, -7]]), ph:'two lines, separated by ;'}),
  EX('x25', 'forms', 'Case study', lnItem('', 'Exam', {how:'pts', A:[2, 60], B:[5, 96], vars:['w', 'C'], disp:'y'}, 'A courier charges ₹60 for 2 kg and ₹96 for 5 kg on a straight-line tariff. Find the charge C in terms of the weight w, and the charge for 8 kg.', null, [], ['For 8 kg: C = 12(8) + 36 = ₹132.']), LN_([12, -1, 36], ['w', 'C'])),
  EX('x26', 'general', 'Exam style', genItem('', 'Exam', [4, -6, 12], 'Find the slope, the x-intercept and the y-intercept of 4x − 6y + 12 = 0 (in that order).'), {check:chkNumsL([2 / 3, -3, 2], true), ph:'m, a, b'}),
  EX('x27', 'general', 'Exam style', mk('', 'Exam', 'pdist', {P:[-1, 2], L:[5, 12, -6]}, 'Find the distance of (−1, 2) from 5x + 12y − 6 = 0.', r => fr(r.d)), {ans:1}),
  EX('x28', 'general', 'Exam style', mk('', 'Exam', 'pardist', {L1:[8, 15, -34], L2:[8, 15, 31]}, 'Find the distance between the parallel lines 8x + 15y − 34 = 0 and 8x + 15y + 31 = 0.', r => fr(r.d)), {ans:65 / 17}),
  EX('x29', 'meet', 'Exam style', mk('', 'Exam', 'eqm', {S:[4, -20], D:[-6, 180]}, 'Supply q = 4p − 20, demand q = 180 − 6p. Find the equilibrium price and quantity (price, quantity).', r => `price ₹${fr(r.p)}, quantity ${fr(r.q)}`), {check:chkNumsL([20, 60], true), ph:'price, quantity'}),
  EX('x30', 'meet', 'Case study', mk('', 'Exam', 'bev', {F:45000, v:120, p:270}, 'A firm has fixed costs ₹45,000; each unit costs ₹120 to make and sells for ₹270. Find the break-even output.', r => `${fr(r.q)} units (revenue ₹${fr(r.R)})`), {ans:300}),
  EX('x31', 'meet', 'Case study', meetItem('', 'Exam', [12, -1, 50], [10, -1, 80], 'Taxi A charges ₹50 + ₹12 a km; taxi B ₹80 + ₹10 a km (y = fare, x = km). For what distance are the fares equal?', null, null, null, r => `${fr(r.P[0])} km (₹${fr(r.P[1])} each)`), {ans:15}),
  EX('x32', 'meet', 'Exam style', meetItem('', 'Exam', [3, -4, -10], [2, 3, -1], 'Solve 3x − 4y = 10 and 2x + 3y = 1 by finding where the lines meet.'), ptA([2, -1])),
  EX('x33', 'ineq1', 'Exam style', mk('', 'Exam', 'in1', {a:7, b:3, op:'<', c:5, e:9, dom:'N'}, 'Solve 7x + 3 < 5x + 9 for natural numbers x.', r => setTxt(r.set)), {check:chkSet([1, 2]), ph:PH.set}),
  EX('x34', 'ineq1', 'Exam style', mk('', 'Exam', 'dbl', {lo:-5, op1:'≤', p:-3, q:2, r:4, op2:'≤', hi:9}, 'Solve −5 ≤ (2 − 3x)/4 ≤ 9. Give an interval.', r => intTxt(r.int)), {check:chkInt(-34 / 3, 22 / 3, true, true), ph:PH.int}),
  EX('x35', 'ineq1', 'Assertion–Reason', arItem('Assertion (A): if x > y, then −2x > −2y.<br>Reason (R): multiplying both sides of an inequality by a negative number reverses its sign.', ['R is the flip rule: true.', 'By R, x > y gives −2x < −2y, so A is false.']), LTR('d')),
  EX('x36', 'ineq1', 'Case study', mk('', 'Exam', 'in1', {a:500, b:1000, op:'<', c:800, e:0, v:'m'}, 'A gym charges ₹1,000 to join plus ₹500 a month, or ₹800 a month without joining. After how many whole months does joining become cheaper? (Give the smallest whole number.)', r => `m > ${fr(r.v)}, so from 4 months`, null, [], ['10/3 ≈ 3.33, so the smallest whole number of months is 4.']), {ans:4}),
  EX('x37', 'ineq2', 'Exam style', mk('', 'Exam', 'hp', {L:[3, -2, 4], op:'≥', pts:[[2, 1, 'P'], [1, 2, 'Q']]}, 'Which of P(2, 1) and Q(1, 2) satisfy 3x − 2y ≥ 4?', r => 'P(2, 1) only'), ptA([2, 1])),
  EX('x38', 'ineq2', 'Exam style', mk('', 'Exam', 'feas', {P:[4, 1], cons:[[2, 1, '≤', 10], [1, 3, '≤', 9]]}, 'Is (4, 1) a feasible solution of 2x + y ≤ 10, x + 3y ≤ 9, x, y ≥ 0? (yes / no)', r => r.ok ? 'yes, feasible' : 'no'), {check:chkYN(true), ph:PH.yn}),
  EX('x39', 'region', 'Case study', lpItem('', 'Exam', {cons:[[1, 1, '≤', 8], [3, 1, '≤', 18]], Z:[3, 2], goal:'max'}, 'A trader stocks x fans and y coolers: space x + y ≤ 8, money 3x + y ≤ 18 (₹ thousand); profit Z = 3x + 2y (₹ hundred). Find the maximum profit.', null, '', ['So stock 5 fans and 3 coolers: profit ₹2,100.']), {ans:21}),
  EX('x40', 'region', 'Exam style', lpItem('', 'Exam', {cons:[[1, 1, '≥', 4], [3, 8, '≥', 24]], Z:[5, 7], goal:'min'}, 'Minimise Z = 5x + 7y subject to x + y ≥ 4, 3x + 8y ≥ 24, x, y ≥ 0.'), {ans:124 / 5}),
  EX('x41', 'region', 'Assertion–Reason', (() => { const it = lpItem('', 'Exam', {cons:[[1, 1, '≤', 5]], Z:[1, 1], goal:'max'}, `Assertion (A): Z = x + y, subject to x + y ≤ 5, x, y ≥ 0, has its maximum at infinitely many points.<br>Reason (R): if the optimum occurs at two corners, it occurs at every point of the segment joining them.<br><span class="note">${AR}</span>`); it.steps[it.steps.length - 1] = it.steps[it.steps.length - 1].replace(/Answer: <b>.*<\/b>/, 'Answer: <b>(a)</b>'); it.steps.splice(-1, 0, 'A is true (the whole edge x + y = 5 gives Z = 5) and R is the reason.'); return it; })(), LTR('a'))
];
LAB.examples = EXF;
let EXFIL = 'all';
RF.ex = () => `
<section class="panel">${secHead('ex', `${EXF.length} exam-style questions: short answer, assertion–reason and case study. Write your answer first, then reveal one step at a time.`)}
 <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPF)].map(([k, v]) => `<button class="btn small ${EXFIL === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
 <div class="actions"><span class="lbl">New random problem:</span>${Object.keys(FND.drills).map(k => `<button class="btn small" data-gen="${k}">+ ${FND.drills[k].title}</button>`).join('')}</div></section>
<div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
<div class="grid2">${EXF.filter(e => EXFIL === 'all' || e.topic === EXFIL).map(e => exCard(buildEx(Object.assign({topicLabel:TOPF[e.topic]}, e)))).join('')}</div>`;
AF.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXFIL = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => { const k = b.dataset.gen, g = drillNext(k);
    $('#genBox').insertAdjacentHTML('afterbegin', exCard(buildEx({id:'g' + Date.now().toString(36) + rnd(10, 99), topic:k, topicLabel:FND.drills[k].title, src:'Random practice', q:g.q, tpl:() => Object.assign({given:givenOf(g.d), find:FINDS[g.k] || 'the answer'}, g)}), {fresh:true})); });
};

/* =========================================================================================
   15 · QUIZ · 16 · FORMULA SHEET
   ========================================================================================= */
const ARO = ['Both A and R are true, and R explains A', 'Both are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'];
QZ.bank = [
  {q:'(−3, 0) lies', opts:['on the x-axis', 'on the y-axis', 'in Quadrant II', 'in Quadrant III'], a:0, why:'y = 0.'},
  {q:'If a < 0 and b > 0, (a, b) is in Quadrant', opts:['II', 'I', 'III', 'IV'], a:0, why:'(−, +) is Quadrant II.'},
  {q:'The image of (4, −7) in the x-axis is', opts:['(4, 7)', '(−4, −7)', '(−4, 7)', '(7, 4)'], a:0, why:'x stays, y changes sign.'},
  {q:'The distance of (−6, 8) from the origin is', opts:['10', '14', '2', '100'], a:0, why:'√(36 + 64) = 10.'},
  {q:'(0, 0), (3, 0), (0, 4) form a triangle that is', opts:['right-angled', 'equilateral', 'isosceles', 'not a triangle'], a:0, why:'9 + 16 = 25 = BC².'},
  {q:'The mid-point of (2, −6) and (−4, 2) is', opts:['(−1, −2)', '(3, −4)', '(−1, −4)', '(−2, −4)'], a:0, why:'((2 − 4)/2, (−6 + 2)/2).'},
  {q:'P divides A(1, 1)–B(7, 4) in 1 : 2. P =', opts:['(3, 2)', '(5, 3)', '(4, 2.5)', '(2, 3)'], a:0, why:'One-third of the way: (1 + 2, 1 + 1).'},
  {q:'The centroid of (0, 0), (6, 0), (0, 9) is', opts:['(2, 3)', '(3, 4.5)', '(6, 9)', '(2, 4.5)'], a:0, why:'(6/3, 9/3).'},
  {q:'Points A, B, C are collinear when', opts:['area of ΔABC = 0', 'AB = BC', 'AB ⊥ BC', 'the centroid is at the origin'], a:0, why:'Zero area means no triangle: one line.'},
  {q:'The area of the triangle (1, 0), (4, 0), (1, 6) is', opts:['9', '18', '12', '6'], a:0, why:'Right triangle with legs 3 and 6: ½ × 3 × 6.'},
  {q:'Inclination is measured from the (book MCQ)', opts:['positive x-axis', 'negative x-axis', 'positive y-axis', 'negative y-axis'], a:0, why:'Anticlockwise from the positive x-axis.'},
  {q:'The slope of a line with inclination 150° is', opts:['−1/√3', '1/√3', '−√3', '√3'], a:0, why:'tan 150° = −tan 30°.'},
  {q:'The slope of the line through (3, −2) and (3, 5) is', opts:['not defined', '0', '7', '−7/6'], a:0, why:'Vertical line: x₂ − x₁ = 0.'},
  {q:'Find y if the line through (3, y) and (2, 7) is parallel to the line through (−1, 4) and (0, 6). (book Practice Q3)', opts:['9', '7', '8', '10'], a:0, why:'Slope 2: (7 − y)/(2 − 3) = 2 ⇒ y = 9.'},
  {q:'The slope of a line perpendicular to 2x − 5y + 1 = 0 is', opts:['−5/2', '2/5', '5/2', '−2/5'], a:0, why:'Given slope 2/5; perpendicular −5/2.'},
  {q:'Lines with slopes m₁ and m₂ are parallel when', opts:['m₁ = m₂', 'm₁m₂ = −1', 'm₁ + m₂ = 0', 'm₁m₂ = 1'], a:0, why:'Same inclination ⇒ same slope.'},
  {q:'The line with x-intercept −2 and y-intercept 3 is (book Practice Q4)', opts:['3x − 2y + 6 = 0', '3x − 2y = 6', '3x + 2y = 6', '3x + 2y = −6'], a:0, why:'x/(−2) + y/3 = 1.'},
  {q:'The line through the meet of 2x + 3y = 5 and 3x − 2y = 1, perpendicular to 5x − 3y = 7, is (book Practice Q5)', opts:['3x + 5y − 8 = 0', '3x + 5y + 8 = 0', '5x + 3y − 8 = 0', '5x − 3y − 8 = 0'], a:0, why:'Meet (1, 1); slope −3/5.'},
  {q:'A line parallel to the x-axis through (−3, 5) is', opts:['y = 5', 'x = −3', 'y = −3', 'x = 5'], a:0, why:'Parallel to the x-axis keeps y fixed.'},
  {q:'5x − 12y = 60 in intercept form is', opts:['x/12 + y/(−5) = 1', 'x/12 + y/5 = 1', 'x/5 − y/12 = 1', 'x/(−12) + y/5 = 1'], a:0, why:'Divide by 60.'},
  {q:'The slope of 3x + 4y − 12 = 0 is', opts:['−3/4', '3/4', '−4/3', '4/3'], a:0, why:'m = −A/B.'},
  {q:'The distance of (1, 1) from 3x + 4y + 3 = 0 is', opts:['2', '10', '1', '10/7'], a:0, why:'|3 + 4 + 3|/5.'},
  {q:'Demand: 1,200 tickets at ₹400, 900 at ₹450. The demand line is (book Ex 1)', opts:['q = −6p + 3600', 'q = 6p − 1200', 'q = −6p + 1200', 'q = −300p + 3600'], a:0, why:'Slope −300/50 = −6, then q = 1200 at p = 400.'},
  {q:'Cost C = 25q + 750. The fixed cost is', opts:['₹750', '₹25', '₹775', '₹0'], a:0, why:'The intercept (C at q = 0).'},
  {q:'Supply q = 30p − 45 and demand q = −15p + 855 meet at (book Ex 2)', opts:['p = ₹20, q = 555', 'p = ₹18, q = 495', 'p = ₹20, q = 600', 'p = ₹45, q = 855'], a:0, why:'45p = 900.'},
  {q:'Fixed cost ₹6,000, variable cost ₹20, price ₹50. Break-even output =', opts:['200', '120', '300', '85.7'], a:0, why:'6,000 ÷ 30.'},
  {q:'x + y = 4 and 2x + 2y = 8 have', opts:['infinitely many solutions', 'no solution', 'one solution', 'two solutions'], a:0, why:'The same line.'},
  {q:'A: 3x + 4y − 7 = 0 and 6x + 8y + 5 = 0 are parallel.<br>R: lines are parallel if a₁/a₂ = b₁/b₂ ≠ c₁/c₂. (book A–R)', type:'Assertion–Reason', opts:ARO, a:0, why:'3/6 = 4/8 ≠ −7/5.'},
  {q:'A: the line through (2, −5) with slope ¾ is 3x − 4y − 23 = 0.<br>R: the point-slope form is y − y₁ = m(x − x₁). (book A–R)', type:'Assertion–Reason', opts:ARO, a:3, why:'y + 5 = ¾(x − 2) gives 3x − 4y − 26 = 0, so A is false.'},
  {q:'A: with C = 50x + 2000 and R = 100x, break-even is at 40 units.<br>R: break-even is where total revenue is zero. (book A–R)', type:'Assertion–Reason', opts:ARO, a:2, why:'A is right (100x = 50x + 2000). Break-even is R = C, so R is false.'},
  {q:'Solve −3x > 12.', opts:['x < −4', 'x > −4', 'x < 4', 'x > 4'], a:0, why:'Divide by −3 and flip.'},
  {q:'If 0 < x < 1, which is greatest? (book MCQ)', opts:['1/x²', 'x', 'x²', '1/x'], a:0, why:'x = ½ gives ½, ¼, 2, 4.'},
  {q:'If a < b < 0, then (book MCQ)', opts:['1/a > 1/b', 'a² < b²', '−a < −b', 'ab < 0'], a:0, why:'a = −3, b = −2: −1/3 > −1/2.'},
  {q:'Can 5 cm, 7 cm, 13 cm be the sides of a triangle?', opts:['No: 5 + 7 < 13', 'Yes', 'Yes, a right triangle', 'Only if the angle is obtuse'], a:0, why:'Triangle inequality.'},
  {q:'A: If x > y then −2x > −2y.<br>R: multiplying by a negative number reverses the sign. (book A–R)', type:'Assertion–Reason', opts:ARO, a:3, why:'By R, −2x < −2y; A is false.'},
  {q:'Plan A ₹199 + ₹0.50/min, plan B ₹299 flat. A is cheaper when', opts:['m < 200', 'm > 200', 'm < 100', 'm > 598'], a:0, why:'0.5m < 100.'},
  {q:'The solution of x ≤ 3 as an interval is', opts:['(−∞, 3]', '(−∞, 3)', '[3, ∞)', '(3, ∞)'], a:0, why:'≤ includes 3: square bracket.'},
  {q:'Which point does not lie in 2x + 3y − 12 ≤ 0? (book MCQ)', opts:['(2, 3)', '(1, 2)', '(2, 1)', '(−3, 2)'], a:0, why:'4 + 9 − 12 = 1 > 0.'},
  {q:'For y > x, the test point O(0, 0)', opts:['cannot be used: O is on the line', 'shows O’s side', 'shows the other side', 'is always inside'], a:0, why:'The line y = x passes through O; test (1, 0) instead.'},
  {q:'Is (3, 2) feasible for x + 2y ≤ 8, 3x + y ≤ 10, x, y ≥ 0?', opts:['No: 3x + y = 11 > 10', 'Yes', 'No: x + 2y > 8', 'Only if x ≤ 2'], a:0, why:'One broken constraint is enough.'},
  {q:'Corners (0, 0), (5, 0), (3, 4), (0, 5). The maximum of Z = 4x + 3y is (book MCQ)', opts:['24', '20', '15', '25'], a:0, why:'Z = 0, 20, 24, 15.'},
  {q:'Z = px + qy (p, q > 0) has equal maxima at (3, 4) and (0, 5). Then (book MCQ)', opts:['q = 3p', 'p = q', 'p = 3q', 'q = 2p'], a:0, why:'3p + 4q = 5q.'},
  {q:'2x + y ≥ 8, x + y ≥ 6, x, y ≥ 0 has corners (0, 8), (2, 4), (6, 0). The minimum of 3x + 2y is (book MCQ)', opts:['14', '16', '18', 'does not exist'], a:0, why:'16, 14, 18 and the half-plane check passes.'},
  {q:'A: the region x + y ≥ 4, x, y ≥ 0 is unbounded.<br>R: a region that cannot be enclosed in a circle is unbounded. (book A–R)', type:'Assertion–Reason', opts:ARO, a:0, why:'The region runs on for ever; R is the definition used.'},
  {q:'A: on an unbounded region, the largest corner value of Z is always the maximum.<br>R: on an unbounded region a maximum may not exist. (book A–R)', type:'Assertion–Reason', opts:ARO, a:3, why:'Book Ex 9: largest corner value 7, but no maximum.'},
  {q:'Bakery: 2x + y ≤ 50, x + 2y ≤ 40, profit 40x + 30y. The maximum profit is (book case)', opts:['₹1,100', '₹1,000', '₹600', '₹1,300'], a:0, why:'Corners give 0, 1,000, 1,100, 600.'},
  {q:'If the feasible region is empty, the LPP', opts:['has no solution', 'has an unbounded solution', 'has infinitely many solutions', 'has its optimum at the origin'], a:0, why:'No feasible point at all (book Ex 10).'}];
RF.quiz = () => `<section class="panel">${secHead('quiz', 'Ten random questions from a bank of ' + QZ.bank.length + '. Each answer comes with its reason, and your best score is saved.')}<div id="quiz"></div></section>`;
AF.quiz = () => quizStart();
RF.sheet = () => `
<section class="panel">${secHead('sheet', 'Everything from this lab on one page. Read it the night before a test.')}
 ${table(['Idea', 'Rule', 'Example'], [
  ['Quadrants', 'I (+, +) · II (−, +) · III (−, −) · IV (+, −) · y = 0: x-axis · x = 0: y-axis', '(−2, 5) in II'],
  ['Distance', 'PQ = √[(x₂ − x₁)² + (y₂ − y₁)²]', '(−2, 3), (4, −5): 10'],
  ['Section formula', 'm : n internally: ((mx₂ + nx₁)/(m + n), (my₂ + ny₁)/(m + n)) · mid-point: averages · centroid: ⅓ of the sums', '(1, 2), (7, 8), 1 : 2 → (3, 4)'],
  ['Area', '½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)| · area 0 ⇔ collinear', '(1, 2), (4, 6), (7, 3): 10.5'],
  ['Slope', 'm = (y₂ − y₁)/(x₂ − x₁) = tan θ · horizontal 0 · vertical not defined', '135° → −1'],
  ['∥ and ⊥', 'm₁ = m₂ · m₁m₂ = −1 · a₁a₂ + b₁b₂ = 0 · tan φ = |(m₂ − m₁)/(1 + m₁m₂)|', 'slopes 2, −3: 45°'],
  ['Forms', 'y = k · x = h · y − y₁ = m(x − x₁) · two-point · y = mx + c · x/a + y/b = 1', 'Ex 4: x − 2y − 6 = 0'],
  ['General form', 'Ax + By + C = 0 · m = −A/B · intercepts −C/A, −C/B', '3x + 4y − 12 = 0: −3/4, 4, 3'],
  ['Distances', 'point–line |Ax₁ + By₁ + C|/√(A² + B²) · parallel lines |C₁ − C₂|/√(A² + B²)', '(3, 4) to 3x + 4y − 5 = 0: 4'],
  ['Meeting point', 'solve together · break-even R = C ⇒ x = F/(p − v) · equilibrium demand = supply', 'F 12,000, v 30, p 50: 600'],
  ['One-variable inequality', 'flip the sign when × or ÷ by a negative · interval or list', '−3y + 4 ≥ 13 ⇒ y ≤ −3'],
  ['Half-plane', 'draw the boundary (solid ≤ ≥, dashed &lt; &gt;) · test O · shade', '2x + 3y ≤ 12: O’s side'],
  ['LPP', 'GRAPH → SHADE → CORNERS → TABLE → CHECK · unbounded: half-plane check · tie: whole edge · empty: no solution', 'bakery: ₹1,100 at (20, 10)']], {txt:true})}</section>
<section class="panel"><h3>Where marks are lost</h3><ul class="clean">
 <li>Squaring a negative difference as negative in the distance formula.</li>
 <li>Putting m with the near point in the section formula (m goes with B).</li>
 <li>Dropping the ½ or the absolute value in the area formula.</li>
 <li>Calling a vertical line's slope 0, or a horizontal line's slope "not defined".</li>
 <li>Perpendicular slope: writing −m instead of −1/m.</li>
 <li>Intercept form without "= 1" or with a minus between the terms.</li>
 <li>Break-even as R = 0 instead of R = C.</li>
 <li>Not flipping the sign when dividing an inequality by a negative number.</li>
 <li>Taking a point that is not a corner as the LPP answer; claiming a maximum on an unbounded region without the half-plane check; calling an empty region unbounded.</li></ul>
 <p class="note"><b>Book slips</b> (Class 11 Applied Maths Ch 15): <b>Ex 5</b> prints "slope 3/2 … y = (2/3)x − 3" (two sign slips; the final 2x + 3y + 9 = 0 is right). The <b>general-form proof</b> prints y = C/B and x = C/A (it should be −C/B and −C/A). <b>Case 12 (iii)</b> prints 4x − 3y + 5 = 0; the line through G(4, 11/3) is 4x − 3y − 5 = 0. <b>Case 14 (iii)</b> prints P as "15√3, 10√13"; it is (15/√13, 10/√13). (Class 12 Ch 10): <b>Ex 6</b> calls the optimum P; it is the corner B(20/19, 45/19). <b>Ex 8</b> says the edge "minimises and maximises" Z; Z has no maximum there. <b>Ex 10</b>'s graph shades a square although the region is empty. <b>§8.5 case (ii)</b> says an unbounded region gives both a maximum and a minimum; they may not exist. <b>Ex 8.6 Q7</b> key gives (8, 6), not a corner; the minimum is −28 at (0, 14). Every other example and answer here was recomputed independently.</p></section>`;

/* =========================================================================================
   READINESS CHECK + SETUP
   ========================================================================================= */
const READY = [
  {s:'plot', q:'In (5, −2), the first number tells you to go', opts:['5 right', '5 up', '2 left', '5 down'], a:0, why:'x first: 5 to the right.'},
  {s:'dist', q:'√(36 + 64) =', opts:['10', '100', '14', '8'], a:0, why:'√100 = 10.'},
  {s:'sect', q:'The average of 4 and 10 is', opts:['7', '6', '14', '3'], a:0, why:'(4 + 10)/2.'},
  {s:'area', q:'The area of a right triangle with legs 6 and 4 is', opts:['12', '24', '10', '20'], a:0, why:'½ × 6 × 4.'},
  {s:'slope', q:'y goes up 6 while x goes up 3. The rate is', opts:['2 per unit of x', '3', '1/2', '18'], a:0, why:'6 ÷ 3.'},
  {s:'parperp', q:'The negative reciprocal of 2/3 is', opts:['−3/2', '−2/3', '3/2', '2/3'], a:0, why:'Flip and change the sign.'},
  {s:'forms', q:'Make y the subject of 2x + y = 7.', opts:['y = 7 − 2x', 'y = 2x − 7', 'y = 7 + 2x', 'y = (7 − x)/2'], a:0, why:'Subtract 2x.'},
  {s:'general', q:'Where does 2x + 3y = 12 cut the x-axis?', opts:['(6, 0)', '(0, 4)', '(4, 0)', '(12, 0)'], a:0, why:'Put y = 0: x = 6.'},
  {s:'meet', q:'Solve x + y = 10, x − y = 2.', opts:['x = 6, y = 4', 'x = 4, y = 6', 'x = 5, y = 5', 'x = 8, y = 2'], a:0, why:'Add: 2x = 12.'},
  {s:'ineq1', q:'If −2x < 6, then', opts:['x > −3', 'x < −3', 'x > 3', 'x < 3'], a:0, why:'Divide by −2 and flip.'},
  {s:'ineq2', q:'Does (0, 0) satisfy x + y ≤ 5?', opts:['Yes: 0 ≤ 5', 'No', 'Only on the line', 'Cannot tell'], a:0, why:'0 + 0 = 0 ≤ 5.'},
  {s:'region', q:'Where do x + y = 6 and x = 2 meet?', opts:['(2, 4)', '(4, 2)', '(2, 6)', '(6, 2)'], a:0, why:'x = 2 ⇒ y = 4.'},
  {s:'meet', q:'Price ₹50, cost per unit ₹30. Each unit sold adds', opts:['₹20 towards fixed costs', '₹80', '₹30', '₹50'], a:0, why:'Contribution = price − variable cost.'}].map(mixQ);

setupFoundation({id:'fnd03', ready:READY, groups:[
  ['Begin', [['start', 'Start here']]],
  ['The plane', [['plot', 'Points & quadrants'], ['dist', 'Distance between points'], ['sect', 'Mid-point, section & centroid'], ['area', 'Area & collinearity']]],
  ['Lines', [['slope', 'Slope of a line'], ['parperp', 'Parallel & perpendicular'], ['forms', 'Forms of a line'], ['general', 'General form & distances'], ['meet', 'Where lines meet']]],
  ['Inequalities', [['ineq1', 'Inequalities in one variable'], ['ineq2', 'Half-planes'], ['region', 'Feasible region & LPP']]],
  ['Bridge', [['bridge', 'Where it is used']]],
  ['Practice', [['ex', 'Exam questions'], ['quiz', 'Quiz'], ['sheet', 'Formula sheet & traps']]]]});
