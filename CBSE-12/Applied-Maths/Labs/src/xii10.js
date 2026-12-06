/* ================= Class XII · Chapter 10 · Linear Programming ================= */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {iso:1};
const EPS = 1e-9;
document.head.insertAdjacentHTML('beforeend', `<style>
.lprow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px;margin:2px 0}
.lprow input[type=number]{width:70px;padding:5px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);font-family:var(--f-mono)}
.lprow select{padding:5px 4px;border:1px solid var(--line);border-radius:6px;background:var(--bg)}
.lprow .tag{font-weight:700;min-width:22px}
.lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;margin:4px 0 0}
.lg i{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin-right:6px}
.lg i.d{border-top-style:dashed}
.okT{color:var(--pos);font-weight:600}.noT{color:var(--neg);font-weight:600}
table.fm td select{padding:3px 4px;border:1px solid var(--line);border-radius:6px;background:var(--bg)}
ol.steps li svg{display:block;margin:6px 0}
@media (max-width:560px){.lprow{gap:3px;font-size:13px}.lprow input[type=number]{width:50px!important;padding:5px 4px}.lprow select{padding:4px 1px}}
</style>`);

/* ---------- numbers and text ---------- */
const r9 = v => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
const cs = v => String(r9(v)).replace('-', '−');                                          // a coefficient as written: 10500, 0.6, −2
const fq = x => { x = r9(x); if (Number.isInteger(r9(x * 1000))) return fmt(x, 3).replace(/,/g, '');   // a coordinate: 3, 2.5, 9.375, 20/19
  for (let d = 2; d <= 1000; d++){ const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-6) return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; } return fmt(x, 3); };
const fz = x => Number.isInteger(r9(x * 1000)) ? fmt(r9(x), 3) : fq(x);                   // a value of Z: 4,95,000 · 2.9 · 235/19
function lin(a, b, k = 0){ const t = [];
  [[a, 'x'], [b, 'y'], [k, '']].forEach(([c, v]) => { c = r9(c); if (!c) return; const m = Math.abs(c); t.push([c < 0, (m === 1 && v ? '' : cs(m)) + v]); });
  return t.length ? t.map(([n, s], i) => i ? (n ? ' − ' : ' + ') + s : (n ? '−' : '') + s).join('') : '0'; }
const OPS = {'<=':'≤', '>=':'≥', '=':'='};
const c_ = (a, b, op, c) => ({a, b, op, c});
const ineqS = c => `${lin(c.a, c.b)} ${OPS[c.op]} ${cs(c.c)}`;
const objS = o => lin(o.a, o.b, o.k || 0);
const ptS = p => `(${fq(p.x)}, ${fq(p.y)})`;
const isInt = v => Number.isInteger(r9(v));
function simp(c){ if (![c.a, c.b, c.c].every(isInt)) return c; const g = [c.a, c.b, c.c].map(v => Math.abs(r9(v))).reduce((s, v) => gcd(s, v), 0) || 1; return c_(c.a / g, c.b / g, c.op, c.c / g); }
const simpS = c => { const s = simp(c); return s.a !== c.a ? ` ⇒ (÷ ${cs(c.a / s.a)}) ${ineqS(s)}` : ''; };
const lpq = (cons, obj, sense) => `${obj ? `${sense === 'max' ? 'Maximise' : 'Minimise'} Z = ${objS(obj)} subject to ` : 'Constraints: '}${cons.map(ineqS).join(', ')}, x ≥ 0, y ≥ 0.`;
const slipBox = s => `<span class="trap" style="display:block">📕 <b>Book slip:</b> ${s}</span>`;
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;

/* ---------- the LP engine: corner points, recession directions, optimum ---------- */
const satisfies = (c, x, y, tol = 1e-9) => { const v = c.a * x + c.b * y - c.c, t = tol * (1 + Math.abs(c.c)); return c.op === '<=' ? v <= t : c.op === '>=' ? v >= -t : Math.abs(v) <= t; };
const feasible = (cons, x, y, tol = 1e-9) => x >= -tol && y >= -tol && cons.every(c => satisfies(c, x, y, tol));
function intVec([dx, dy]){ for (let k = 1; k <= 1000; k++){ const a = r9(dx * k), b = r9(dy * k); if (Number.isInteger(a) && Number.isInteger(b)){ const g = gcd(Math.abs(a), Math.abs(b)) || 1; return [a / g, b / g]; } } return [dx, dy]; }
function lpSolve(cons, obj, sense = 'max'){
  const L = cons.map((c, i) => ({a:c.a, b:c.b, c:c.c, i})).concat([{a:1, b:0, c:0, i:'x'}, {a:0, b:1, c:0, i:'y'}]), pts = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){
    const p = L[i], q = L[j], D = p.a * q.b - q.a * p.b; if (Math.abs(D) < 1e-12) continue;
    const x = r9((p.c * q.b - q.c * p.b) / D), y = r9((p.a * q.c - q.a * p.c) / D);
    if (!feasible(cons, x, y)) continue;
    let e = pts.find(e => Math.abs(e.x - x) < 1e-7 && Math.abs(e.y - y) < 1e-7);
    if (!e){ e = {x, y, on:[]}; pts.push(e); }
    [p.i, q.i].forEach(k => { if (!e.on.includes(k)) e.on.push(k); });
  }
  const R = {cons, obj, sense, pts, rays:[], empty:!pts.length};
  if (R.empty){ R.bounded = true; R.kind = 'empty'; return R; }
  // directions in which the region runs on for ever (the recession cone is spanned by axis / boundary directions)
  const cand = [[1, 0], [0, 1]]; cons.forEach(c => cand.push([c.b, -c.a], [-c.b, c.a]));
  cand.forEach(d => { if (Math.hypot(...d) < 1e-12 || d[0] < -1e-12 || d[1] < -1e-12) return;
    if (!cons.every(c => { const v = c.a * d[0] + c.b * d[1]; return c.op === '<=' ? v <= 1e-12 : c.op === '>=' ? v >= -1e-12 : Math.abs(v) <= 1e-12; })) return;
    const v = intVec(d), n = Math.hypot(...v); if (!R.rays.some(r => { const m = Math.hypot(...r); return Math.abs(r[0] / m - v[0] / n) < 1e-9 && Math.abs(r[1] / m - v[1] / n) < 1e-9; })) R.rays.push(v); });
  R.bounded = !R.rays.length;
  orderCorners(R);
  if (!obj) return R;
  const s = sense === 'max' ? 1 : -1, Z = (x, y) => r9(obj.a * x + obj.b * y + (obj.k || 0));
  R.Z = Z; R.pts.forEach(p => p.Z = Z(p.x, p.y));
  R.val = s * Math.max(...R.pts.map(p => s * p.Z));
  R.opt = R.pts.filter(p => Math.abs(p.Z - R.val) <= 1e-9 * (1 + Math.abs(R.val)));
  const dz = d => obj.a * d[0] + obj.b * d[1];
  R.up = R.rays.filter(d => s * dz(d) > 1e-12); R.flat = R.rays.filter(d => Math.abs(dz(d)) <= 1e-12);
  R.kind = R.up.length ? 'none' : (R.opt.length > 1 || R.flat.length) ? 'multi' : 'unique';
  if (R.kind === 'none') R.wit = witness(R);
  return R;
}
function orderCorners(R){
  const P = R.pts; let arr;
  if (R.bounded && P.length > 2){       // clockwise round the polygon, starting at O (or the left-most corner)
    const cx = P.reduce((s, p) => s + p.x, 0) / P.length, cy = P.reduce((s, p) => s + p.y, 0) / P.length;
    arr = P.slice().sort((p, q) => Math.atan2(q.y - cy, q.x - cx) - Math.atan2(p.y - cy, p.x - cx));
    const o = arr.findIndex(p => !p.x && !p.y), st = o >= 0 ? o : arr.reduce((b, p, i) => (p.x < arr[b].x - 1e-9 || (Math.abs(p.x - arr[b].x) < 1e-9 && p.y > arr[b].y)) ? i : b, 0);
    arr = arr.slice(st).concat(arr.slice(0, st));
  } else arr = P.slice().sort((p, q) => p.x - q.x || q.y - p.y);   // an open chain: left to right
  let n = 0; arr.forEach(p => p.name = !p.x && !p.y ? 'O' : 'ABCDEFGHIJKLMN'[n++]);
  R.pts = arr;
}
function witness(R){   // a feasible point that beats the best corner (shows the half-plane check failing)
  const s = R.sense === 'max' ? 1 : -1, N = Math.ceil(Math.max(4, ...R.pts.map(p => Math.max(p.x, p.y))) * 3) + 6;
  for (let t = 0; t <= 2 * N; t++) for (let x = 0; x <= t; x++){ const y = t - x; if (feasible(R.cons, x, y) && s * (R.Z(x, y) - R.val) > 1e-9) return {x, y, Z:R.Z(x, y)}; }
  const P = R.opt[0], d = R.up[0], x = r9(P.x + 5 * d[0]), y = r9(P.y + 5 * d[1]); return {x, y, Z:R.Z(x, y)};
}
function clipHP(poly, c){ const sg = c.op === '>=' ? -1 : 1, f = ([x, y]) => sg * (c.a * x + c.b * y - c.c), out = [];
  for (let i = 0; i < poly.length; i++){ const P = poly[i], Q = poly[(i + 1) % poly.length], fp = f(P), fq_ = f(Q);
    if (fp <= 1e-12) out.push(P);
    if ((fp < -1e-12 && fq_ > 1e-12) || (fp > 1e-12 && fq_ < -1e-12)){ const t = fp / (fp - fq_); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); } }
  return out; }
function regionPoly(cons, X1, Y1, x0 = 0, y0 = 0, quad = true){
  let poly = [[x0, y0], [X1, y0], [X1, Y1], [x0, Y1]]; const hs = cons.slice(); if (quad) hs.push(c_(1, 0, '>=', 0), c_(0, 1, '>=', 0));
  hs.forEach(c => { if (poly.length) poly = clipHP(poly, c); }); return poly; }

/* ---------- drawing ---------- */
const LCOL = ['var(--accent)', 'var(--a1)', 'var(--a2)', 'var(--a3)'];
const niceUp = v => { const t = niceTicks(0, v, 6), s = t.length > 1 ? t[1] - t[0] : 1; return Math.ceil(v / s - 1e-9) * s; };
function lpView(cons, R){
  const xs = R.pts.map(p => p.x), ys = R.pts.map(p => p.y), base = Math.max(1, ...xs, ...ys);
  cons.forEach(c => { if (Math.abs(c.a) > EPS && c.c / c.a > 0 && (!xs.length || c.c / c.a <= 2.5 * base)) xs.push(c.c / c.a); if (Math.abs(c.b) > EPS && c.c / c.b > 0 && (!R.pts.length || c.c / c.b <= 2.5 * base)) ys.push(c.c / c.b); });
  const f = R.bounded && !R.empty ? 1.15 : 1.45; const mn = R.empty ? 5 : R.bounded ? 1 : 2; let X1 = Math.max(mn, Math.max(1, ...xs) * f), Y1 = Math.max(mn, Math.max(1, ...ys) * f);
  if (Y1 < X1 / 3) Y1 = X1 / 3; if (X1 < Y1 / 3) X1 = Y1 / 3;
  return [niceUp(X1), niceUp(Y1)];
}
function lpPlot(cons, R, o = {}){
  const W = o.w || Math.max(290, Math.min(560, (($('#main') || {}).clientWidth || 600) - 44)), H = Math.round(W * 0.8), Lm = 44, Rm = 14, Tm = 14, Bm = 26;
  const [X1, Y1] = o.view || lpView(cons, R), x0 = o.x0 || 0, y0 = o.y0 || 0, cols = o.colors || LCOL;
  const X = x => Lm + (x - x0) / (X1 - x0) * (W - Lm - Rm), Y = y => H - Bm - (y - y0) / (Y1 - y0) * (H - Bm - Tm);
  const inView = (x, y) => x >= x0 - 1e-9 && x <= X1 + 1e-9 && y >= y0 - 1e-9 && y <= Y1 + 1e-9;
  const seg = (a, b, c, sty) => { const pts = []; if (Math.abs(b) > EPS) [x0, X1].forEach(x => pts.push([x, (c - a * x) / b])); if (Math.abs(a) > EPS) [y0, Y1].forEach(y => pts.push([(c - b * y) / a, y]));
    const ok = pts.filter(([x, y]) => inView(x, y)); if (ok.length < 2) return ''; ok.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const p = ok[0], q = ok[ok.length - 1];
    return `<line x1="${X(p[0]).toFixed(1)}" y1="${Y(p[1]).toFixed(1)}" x2="${X(q[0]).toFixed(1)}" y2="${Y(q[1]).toFixed(1)}" style="${sty}"/>`; };
  let g = '';
  niceTicks(x0, X1, Math.max(4, Math.round(W / 85))).forEach(t => g += `<line class="gridl" x1="${X(t)}" x2="${X(t)}" y1="${Tm}" y2="${H - Bm}"/><text x="${X(t)}" y="${H - Bm + 15}" text-anchor="middle">${fmt(t, 2)}</text>`);
  niceTicks(y0, Y1, 6).forEach(t => g += `<line class="gridl" x1="${Lm}" x2="${W - Rm}" y1="${Y(t)}" y2="${Y(t)}"/>${t ? `<text x="${Lm - 5}" y="${Y(t) + 4}" text-anchor="end">${fmt(t, 2)}</text>` : ''}`);
  const poly = o.noRegion ? [] : regionPoly(cons, X1, Y1, x0, y0, o.quad !== false);
  if (poly.length > 2) g += `<polygon points="${poly.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}" style="fill:var(--pos);opacity:.2"/>`;
  g += `<line class="axis" x1="${X(0)}" x2="${X(0)}" y1="${Tm}" y2="${H - Bm}"/><line class="axis" x1="${Lm}" x2="${W - Rm}" y1="${Y(0)}" y2="${Y(0)}"/><text class="axlbl" x="${W - Rm - 2}" y="${Y(0) - 6}" text-anchor="end">x</text><text class="axlbl" x="${X(0) + 6}" y="${Tm + 10}">y</text>`;
  cons.forEach((c, i) => g += seg(c.a, c.b, c.c, `stroke:${cols[i % cols.length]};stroke-width:2.2`));
  if (o.iso) g += seg(o.iso.a, o.iso.b, o.iso.k, 'stroke:var(--ink);stroke-width:1.8;stroke-dasharray:7 5');
  if (o.opt && R.kind === 'multi' && R.opt.length > 1){ const p = R.opt[0], q = R.opt[R.opt.length - 1]; g += `<line x1="${X(p.x)}" y1="${Y(p.y)}" x2="${X(q.x)}" y2="${Y(q.y)}" style="stroke:var(--pos);stroke-width:7;opacity:.55;stroke-linecap:round"/>`; }
  if (!o.noCorners && !R.empty){
    const src = poly.length > 2 ? poly : R.pts.map(p => [p.x, p.y]), cx = src.reduce((s, p) => s + p[0], 0) / src.length, cy = src.reduce((s, p) => s + p[1], 0) / src.length;
    R.pts.forEach(p => { if (!inView(p.x, p.y)) return; const best = o.opt && R.kind !== 'none' && R.opt.includes(p), px = X(p.x), py = Y(p.y);
      g += `${best ? `<circle cx="${px}" cy="${py}" r="9" style="fill:none;stroke:var(--pos);stroke-width:2.5"/>` : ''}<circle cx="${px}" cy="${py}" r="4" style="fill:${best ? 'var(--pos)' : 'var(--ink)'}"/>`;
      const lab = `${p.name}${ptS(p)}`, wd = lab.length * 6.7; let dx = px - X(cx), dy = py - Y(cy); const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
      let anchor = dx >= -0.25 ? 'start' : 'end', tx = px + (anchor === 'start' ? 9 : -9);
      if (anchor === 'start' && tx + wd > W - 2){ anchor = 'end'; tx = px - 9; } if (anchor === 'end' && tx - wd < 2){ anchor = 'start'; tx = px + 9; }
      const ty = Math.max(Tm + 9, Math.min(H - Bm - 5, py + dy * 13 + 4));
      g += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}" style="fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--paper);stroke-width:3px">${lab}</text>`; }); }
  (o.marks || []).forEach(m => { if (!inView(m.x, m.y)) return; const px = X(m.x), py = Y(m.y), right = px < W * 0.6;
    g += `<circle cx="${px}" cy="${py}" r="5.5" style="fill:${m.col || 'var(--a1)'};stroke:var(--paper);stroke-width:2"/>${m.lab ? `<text x="${px + (right ? 9 : -9)}" y="${py - 8}" text-anchor="${right ? 'start' : 'end'}" style="fill:${m.col || 'var(--a1)'};font-weight:700;paint-order:stroke;stroke:var(--paper);stroke-width:3px">${m.lab}</text>` : ''}`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%" role="img" aria-label="${o.aria || 'feasible region'}">${g}</svg>`;
}
const lpLegend = (cons, cols = LCOL, extra = '') => `<div class="lg">${cons.map((c, i) => `<span><i style="border-color:${cols[i % cols.length]}"></i>${ineqS(c)}</span>`).join('')}<span><i style="border-top:10px solid var(--pos);opacity:.35"></i>feasible region</span>${extra}</div>`;

/* ---------- worked-step text ---------- */
function twoPts(c){ const {a, b} = c, k = c.c;
  if (Math.abs(b) < EPS) return `(vertical line x = ${fq(k / a)})`;
  if (Math.abs(a) < EPS) return `(horizontal line y = ${fq(k / b)})`;
  if (Math.abs(k) < EPS){ const v = intVec(b < 0 ? [-b, a] : [b, -a]); return `through O(0, 0) and (${fq(v[0])}, ${fq(v[1])})`; }
  return `through (${fq(k / a)}, 0) and (0, ${fq(k / b)})`; }
const testPt = c => Math.abs(c.c) > EPS ? [0, 0] : Math.abs(c.a) > EPS ? [1, 0] : [0, 1];
function shadeTxt(c){ const [tx, ty] = testPt(c), v = r9(c.a * tx + c.b * ty), ok = satisfies(c, tx, ty), O = !tx && !ty, T = O ? 'O' : `(${tx}, ${ty})`;
  return `${ineqS(c)}: test ${O ? 'O(0, 0)' : T} → ${cs(v)} ${OPS[c.op]} ${cs(c.c)} is ${ok ? 'true' : 'false'} ⇒ shade ${O ? (ok ? 'towards O' : 'away from O') : (ok ? `the side with ${T}` : `the side without ${T}`)}`; }
function solve2(c1, c2){
  const {a:a1, b:b1, c:k1} = c1, {a:a2, b:b2, c:k2} = c2, D = a1 * b2 - a2 * b1, x = r9((k1 * b2 - k2 * b1) / D), y = r9((a1 * k2 - a2 * k1) / D);
  const e = c => `${lin(c.a, c.b)} = ${cs(c.c)}`;
  if ([a1, b1, a2, b2].some(v => Math.abs(v) < EPS)){
    const [v, w] = Math.abs(a1) < EPS || Math.abs(b1) < EPS ? [c1, c2] : [c2, c1];
    if (Math.abs(v.b) < EPS) return `${e(v)} gives x = ${fq(x)}; put it in ${e(w)}: ${lin(0, w.b)} = ${cs(r9(w.c - w.a * x))} ⇒ y = ${fq(y)}`;
    return `${e(v)} gives y = ${fq(y)}; put it in ${e(w)}: ${lin(w.a, 0)} = ${cs(r9(w.c - w.b * y))} ⇒ x = ${fq(x)}`; }
  const ia = isInt(a1) && isInt(a2), g = ia ? gcd(Math.abs(a1), Math.abs(a2)) : 1, m1 = Math.abs(a2) / g, m2 = Math.abs(a1) / g, add = a1 * a2 < 0;
  const B = r9(b1 * m1 + (add ? 1 : -1) * b2 * m2), K = r9(k1 * m1 + (add ? 1 : -1) * k2 * m2), mul = (m, n) => m === 1 ? `(${n})` : `(${n}) × ${cs(m)}`;
  return `(1) ${e(c1)}, (2) ${e(c2)}: ${m1 === 1 && m2 === 1 ? (add ? 'add them' : '(1) − (2)') : `${mul(m1, 1)} ${add ? '+' : '−'} ${mul(m2, 2)}`} ⇒ ${lin(0, B)} = ${cs(K)} ⇒ y = ${fq(y)}; in (1): ${lin(a1, 0)} = ${cs(k1)} ${b1 < 0 ? '+' : '−'} ${cs(Math.abs(b1))} × ${fq(y)} ⇒ x = ${fq(x)}`; }
function cornerWork(p, cons){ const ids = p.on.filter(k => k !== 'x' && k !== 'y'); if (p.on.includes('x') || p.on.includes('y') || ids.length < 2) return ''; return `${p.name}: ${solve2(cons[ids[0]], cons[ids[1]])}`; }
const zTable = R => table(['Corner', '(x, y)', `Z = ${objS(R.obj)}`], R.pts.map(p => [p.name, ptS(p), fz(p.Z) + (R.kind !== 'none' && R.opt.includes(p) ? (R.sense === 'max' ? ' ← max' : ' ← min') : R.kind === 'none' && R.opt.includes(p) ? (R.sense === 'max' ? ' (largest)' : ' (smallest)') : '')]), {firstTxt:true, rowCls:i => R.opt.includes(R.pts[i]) ? 'hl' : ''});
const dirS = ds => ds.map(d => `(${d[0]}, ${d[1]})`).join(' and ');
function lpSteps(R, o = {}){
  const {cons} = R, S = [].concat(o.pre || []);
  S.push(`Draw each boundary line (sign → "="): ${cons.map(c => `${lin(c.a, c.b)} = ${cs(c.c)} ${twoPts(c)}`).join('; ')}.`);
  S.push(`Shade with a test point — ${cons.map(shadeTxt).join('; ')}. x ≥ 0, y ≥ 0 keep the region in the first quadrant.`);
  if (R.empty){ S.push(`${o.emptyWhy || 'The shaded half-planes have no point in common'} ⇒ <b>no feasible region</b>.${lpPlot(cons, R, {w:330})}`); return S; }
  S.push(`Feasible region (shaded): <b>${R.bounded ? 'bounded' : 'unbounded'}</b>${R.bounded ? '' : ` — it runs on for ever in the direction${R.rays.length > 1 ? 's' : ''} ${dirS(R.rays)}`}.${lpPlot(cons, R, {w:330, opt:o.ask !== 'corners' && !!R.obj})}`);
  const W = R.pts.map(p => cornerWork(p, cons)).filter(Boolean);
  S.push(`Corner points: ${R.pts.map(p => p.name + ptS(p)).join(', ')}${W.length ? '. Where two lines cross, solve them together — ' + W.join(' · ') : ' (all on the axes: put x = 0 or y = 0)'}.`);
  return S;
}
function decide(R){
  const mx = R.sense === 'max', w = mx ? 'maximum' : 'minimum', sym = mx ? '>' : '&lt;', Zs = objS(R.obj), where = R.opt.map(p => p.name + ptS(p)).join(' and ');
  if (R.kind === 'none'){ const t = R.wit; return [`The region is unbounded, so ${fz(R.val)} (at ${where}) is only a candidate. Half-plane check: does ${Zs} ${sym} ${fz(R.val)} meet the region? Yes — (${fq(t.x)}, ${fq(t.y)}) is feasible and gives Z = ${fz(t.Z)} ${sym} ${fz(R.val)}. Moving in the direction ${dirS([R.up[0]])}, Z keeps ${mx ? 'growing' : 'falling'} without limit.`]; }
  const out = [];
  if (R.bounded) out.push(`The region is bounded, so Z has a ${w} and it sits at a corner: the ${mx ? 'largest' : 'smallest'} value is ${fz(R.val)}, at ${where}.`);
  else out.push(`The region is unbounded, so ${fz(R.val)} is only a candidate. Half-plane check: ${Zs} ${sym} ${fz(R.val)}. The region runs off only in the direction${R.rays.length > 1 ? 's' : ''} ${dirS(R.rays)}, and Z ${mx ? 'falls' : 'rises'}${R.flat.length ? ' or stays level' : ''} along ${R.rays.length > 1 ? 'each of them' : 'it'} — so the open half-plane has no point in common with the region ⇒ ${fz(R.val)} is the ${w}.`);
  if (R.kind === 'multi') out.push(R.opt.length > 1 ? `Two corners give the same ${w} ⇒ every point of the segment ${R.opt.map(p => p.name).join('')} is optimal (infinitely many optimal solutions): the line ${Zs} = ${fz(R.val)} runs along that edge.` : `Z stays ${fz(R.val)} along the edge running on from ${R.opt[0].name} ⇒ infinitely many optimal solutions.`);
  return out;
}
function valText(R){ const mx = R.sense === 'max', w = mx ? 'Max' : 'Min';
  if (R.empty) return 'No feasible region ⇒ no solution';
  if (R.kind === 'none') return `No ${mx ? 'maximum' : 'minimum'} (unbounded)`;
  return `${w} Z = ${fz(R.val)} at ${R.opt.map(ptS).join(' and ')}${R.kind === 'multi' ? (R.opt.length > 1 ? ' and every point between' : ' and along the edge') : ''}`; }

/* ---------- answer checkers ---------- */
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.006) + 1e-12;
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|true|feasible|it is)/.test(s) && !/\b(not|no|infeasible)\b/.test(s); return y === yes ? 'ok' : 'no'; };
const optList = v => String(v).toLowerCase().replace(/option|and/g, ' ').split(/[\s,;&()\/]+/).filter(x => /^[a-d]$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))]; return u.length === 1 && u[0] === want ? 'ok' : 'no'; };
const chkWord = list => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; return list.some(w => s.includes(w)) ? 'ok' : 'no'; };
const PT_RE = /\(\s*([^(),]+?)\s*,\s*([^(),]+?)\s*\)/;
const ptsIn = v => [...String(v).replace(/−/g, '-').matchAll(new RegExp(PT_RE.source, 'g'))].map(m => [parseAns(m[1]), parseAns(m[2])]);
const cl = (u, t) => Math.abs(u - t) <= 0.011 + 0.0005 * Math.abs(t);
const chkPts = list => v => { if (!String(v).trim()) return 'blank'; const u = ptsIn(v); if (u.length !== list.length || u.some(p => !p.every(isFinite))) return 'no';
  const used = []; return list.every(([x, y]) => { const k = u.findIndex((p, i) => !used.includes(i) && cl(p[0], x) && cl(p[1], y)); if (k < 0) return false; used.push(k); return true; }) ? 'ok' : 'no'; };
function onePt(v){ const s = String(v).toLowerCase().replace(/−/g, '-'); let m = s.match(PT_RE); if (m) return {pt:[parseAns(m[1]), parseAns(m[2])], rest:s.replace(m[0], ' ')};
  m = s.match(/x\s*=\s*(-?[\d.\/]+)\s*(?:,|;|and)?\s*y\s*=\s*(-?[\d.\/]+)/); if (m) return {pt:[parseAns(m[1]), parseAns(m[2])], rest:s.replace(m[0], ' ')}; return {pt:null, rest:s}; }
const chkOptPt = isOpt => v => { if (!String(v).trim()) return 'blank'; const {pt} = onePt(v); return pt && pt.every(isFinite) && isOpt(pt[0], pt[1]) ? 'ok' : 'no'; };
// optimal value, optionally with the point: "8 at (2, 1)", "Max Z = 235/19 at x = 20/19, y = 45/19", "₹4,95,000"
const chkZP = (val, isOpt) => v => { if (!String(v).trim()) return 'blank'; const {pt, rest} = onePt(String(v).replace(/₹|rs\.?/gi, ' '));
  const n = rest.replace(/(\d),(?=\d)/g, '$1').match(/-?\d*\.?\d+(?:\/\d+)?/g), u = n ? parseAns(n[0]) : NaN;
  if (!isFinite(u) || !near(u, val)) return 'no'; if (pt && !(pt.every(isFinite) && isOpt(pt[0], pt[1]))) return 'no'; return 'ok'; };
// "no maximum / unbounded" versus "no feasible region / empty"
const chkOut = kind => v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank';
  const emp = /empty|infeasible|no feasible|not feasible|no common|no region|no point/.test(s), unb = /unbounded|no max|no min|not exist|n.?t exist|no optimal|no finite|no (greatest|least|largest|smallest)|without (a )?limit|infinit/.test(s) && !/many/.test(s), nosol = /no solution/.test(s);
  return kind === 'none' ? ((unb || nosol) && !emp ? 'ok' : 'no') : ((emp || nosol) && !unb ? 'ok' : 'no'); };
const chkSide = towards => v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank'; const aw = /away|not contain|opposite|other side|exclud|without|does ?n.?t contain/.test(s), tw = !aw && /toward|contain|includ|origin|same side|\bo\b/.test(s); return (towards ? tw : aw) ? 'ok' : 'no'; };
// a typed LPP or a list of constraints, any equivalent form: "Max Z = 2x + 10y; 2x + 5y <= 16; 6x <= 30"
function linCo(expr){ const s = String(expr).replace(/\s/g, ''); if (!s || /[a-wz]/.test(s.replace(/sqrt|log|ln|pi/g, ''))) return null;
  const f = (x, y) => evalExpr(s.replace(/[xy]/g, m => `(${m === 'x' ? x : y})`)), k = f(0, 0), a = f(1, 0) - k, b = f(0, 1) - k;
  if (![a, b, k].every(isFinite)) return null;
  for (const [x, y] of [[2, -3], [-1.5, 2.5], [3, 7]]) if (Math.abs(f(x, y) - (a * x + b * y + k)) > 1e-6 * (1 + Math.abs(f(x, y)))) return null;
  return [a, b, k]; }
function parseSys(v){
  let s = String(v).toLowerCase().replace(/−|–/g, '-').replace(/≤|=<|⩽/g, '<=').replace(/≥|=>|⩾/g, '>=').replace(/₹|rs\.?/g, '').replace(/(\d),(?=\d{2,3}(?:\D|$))/g, '$1');
  s = s.replace(/subject to|such that|s\.t\.|\bwhere\b|\band\b|constraints?:?/g, ';').replace(/x\s*,\s*y\s*(<=|>=|<|>)\s*(-?[\d.\/]+)/g, 'x$1$2;y$1$2');
  const out = {obj:null, cons:[], bad:false};
  s.split(/[;\n]|,(?![^(]*\))/).map(t => t.trim()).filter(Boolean).forEach(part => {
    if (/max|min|z|profit|cost/.test(part)){ if (/<|>/.test(part) || out.obj){ out.bad = true; return; }
      const sense = /max/.test(part) ? 'max' : /min/.test(part) ? 'min' : null, ex = part.split('=').pop().replace(/\b(?![xy]\b)[a-z]+\b/g, ''), co = linCo(ex);
      if (!co || !sense){ out.bad = true; return; } out.obj = {a:co[0], b:co[1], k:co[2], sense}; return; }
    const tk = part.split(/(<=|>=|<|>|=)/); if (tk.length < 3){ out.bad = true; return; }
    for (let i = 0; i + 2 < tk.length; i += 2){ const L = linCo(tk[i]), Rr = linCo(tk[i + 2]); if (!L || !Rr){ out.bad = true; return; }
      out.cons.push({A:L[0] - Rr[0], B:L[1] - Rr[1], K:L[2] - Rr[2], op:{'<':'<=', '>':'>='}[tk[i + 1]] || tk[i + 1]}); } });
  return out; }
function sameCon(u, t){ const tv = [t.a, t.b, -t.c], uv = [u.A, u.B, u.K], nt = Math.hypot(...tv), nu = Math.hypot(...uv); if (nu < 1e-12) return false;
  const dot = tv.reduce((s, x, i) => s + x * uv[i], 0) / (nt * nu); if (Math.abs(Math.abs(dot) - 1) > 1e-9) return false;
  if (t.op === '=' || u.op === '=') return t.op === u.op; return dot > 0 ? u.op === t.op : u.op !== t.op; }
const isNonNeg = u => sameCon(u, c_(1, 0, '>=', 0)) || sameCon(u, c_(0, 1, '>=', 0));
const chkSys = T0 => v => { if (!String(v).trim()) return 'blank'; const P = parseSys(v); if (P.bad) return 'no';
  if (T0.obj){ const o = T0.obj, sc = 1e-6 * (1 + Math.abs(o.a) + Math.abs(o.b) + Math.abs(o.k || 0)); if (!P.obj || P.obj.sense !== T0.sense || Math.abs(P.obj.a - o.a) > sc || Math.abs(P.obj.b - o.b) > sc || Math.abs(P.obj.k - (o.k || 0)) > sc) return 'no'; }
  else if (P.obj) return 'no';
  const U = P.cons.filter(u => !isNonNeg(u));
  return U.length && T0.cons.every(t => U.some(u => sameCon(u, t))) && U.every(u => T0.cons.some(t => sameCon(u, t))) ? 'ok' : 'no'; };

/* ---------- transportation problems: two sources, three destinations ---------- */
function trLPP(t){
  const [s1, s2] = t.S, [d1, d2, d3] = t.D, C = t.C, [P, Q] = t.src, [A, B, Cc] = t.dst, u = t.unit ? ` (${t.unit})` : '';
  const a = C[0][0] - C[0][2] - C[1][0] + C[1][2], b = C[0][1] - C[0][2] - C[1][1] + C[1][2], k = C[0][2] * s1 + C[1][0] * d1 + C[1][1] * d2 + C[1][2] * (s2 - d1 - d2), lo = d1 + d2 - s2, qc = lin(1, 1, s2 - d1 - d2);
  const cons = [c_(1, 1, '<=', s1), c_(1, 0, '<=', d1), c_(0, 1, '<=', d2)].concat(lo > 0 ? [c_(1, 1, '>=', lo)] : []);
  return {cons, obj:{a, b, k}, given:[`supply${u}: ${P} ${s1}, ${Q} ${s2}`, `demand: ${A} ${d1}, ${B} ${d2}, ${Cc} ${d3}`, `cost per unit: ${P} → ${A}, ${B}, ${Cc}: ${C[0].join(', ')}; ${Q} → ${C[1].join(', ')}`],
    steps:[`Supply ${s1} + ${s2} = ${s1 + s2} = demand ${d1} + ${d2} + ${d3}, so everything is sent. Two variables are enough: let ${P} send x to ${A} and y to ${B}; every other cell is "what is left".`,
      `Shipment table: ${table(['From \\ To', `${A} (${d1})`, `${B} (${d2})`, `${Cc} (${d3})`], [[`${P} (${s1})`, 'x', 'y', `${s1} − x − y`], [`${Q} (${s2})`, `${d1} − x`, `${d2} − y`, qc]], {txt:true})} (${Q} → ${Cc} = ${s2} − (${d1} − x) − (${d2} − y) = ${qc}).`,
      `Every cell ≥ 0: ${s1} − x − y ≥ 0 ⇒ x + y ≤ ${s1}; ${d1} − x ≥ 0 ⇒ x ≤ ${d1}; ${d2} − y ≥ 0 ⇒ y ≤ ${d2}; ${qc} ≥ 0 ⇒ ${lo > 0 ? `x + y ≥ ${lo}` : 'always true here'}; and x, y ≥ 0.`,
      `Cost Z = ${C[0][0]}x + ${C[0][1]}y + ${C[0][2]}(${s1} − x − y) + ${C[1][0]}(${d1} − x) + ${C[1][1]}(${d2} − y) + ${C[1][2]}(${qc}) = <b>${lin(a, b, k)}</b> (collect the x terms, the y terms and the numbers).`]}; }

/* ---------- templates ---------- */
const ASKQ = {value:'Solve by the corner-point method (optimal Z and where it occurs).', corners:'List the corner points of the feasible region.', point:'At which point is Z optimal?'};
const T = {
  custom(o){ return o; },
  lpp(p){   // formulation: rows (resource table), tr (transport) or cons + obj + st (custom working)
    let cons, obj, S = [], given = [];
    if (p.tr){ const t = trLPP(p.tr); cons = t.cons; obj = t.obj; S = t.steps; given = t.given; }
    else if (p.rows){ cons = p.rows.map(r => c_(r.u[0], r.u[1], r.kind === 'need' ? '>=' : '<=', r.amt)); obj = {a:p.obj.u[0], b:p.obj.u[1], k:0};
      given = p.rows.map(r => `${r.n}: ${cs(r.u[0])} per x, ${cs(r.u[1])} per y; ${r.kind === 'need' ? 'at least' : 'at most'} ${cs(r.amt)}`).concat([`${p.obj.n}: ${cs(p.obj.u[0])} per x, ${cs(p.obj.u[1])} per y`]);
      S.push(`Decision variables: let ${p.vars[0]} and ${p.vars[1]} (amounts cannot be negative: x ≥ 0, y ≥ 0).`);
      S.push(`Data table — one row per resource, one column per variable: ${table(['', 'x', 'y', 'amount', 'sign'], p.rows.map(r => [r.n, cs(r.u[0]), cs(r.u[1]), cs(r.amt), r.kind === 'need' ? '≥ (at least / minimum)' : '≤ (at most / available)']).concat([[p.obj.n, cs(p.obj.u[0]), cs(p.obj.u[1]), '', p.goal === 'max' ? 'maximise' : 'minimise']]), {firstTxt:true})}`);
      S.push(`Constraints (use per unit × quantity, added up): ${p.rows.map((r, i) => `${r.n}: ${ineqS(cons[i])}${simpS(cons[i])}`).join('; ')}.`);
      S.push(`Objective: ${p.obj.n.replace(/ \(.*\)/, '')} Z = ${objS(obj)}, to be ${p.goal === 'max' ? 'maximised' : 'minimised'}.`); }
    else { cons = p.cons; obj = p.obj; S = p.st.slice(); given = p.given || []; }
    if (p.note) S.push(p.note); if (p.slip) S.push(slipBox(p.slip));
    const lp = `${p.goal === 'max' ? 'Maximise' : 'Minimise'} Z = ${objS(obj)} subject to ${cons.map(c => ineqS(simp(c))).join(', ')}, x ≥ 0, y ≥ 0`;
    S.push(`Answer: <b>${lp}</b>`);
    return {given, find:'the LPP (objective + constraints)', steps:S, ans:NaN, check:chkSys({obj, sense:p.goal, cons}), ansText:lp, ph:'e.g. Max Z = 2x + 10y; 2x + 5y <= 16; x <= 5'}; },
  lp(p){    // graphical solution by corner points; ask = value | point | corners
    const R = lpSolve(p.cons, p.obj, p.sense), mx = p.sense === 'max', w = mx ? 'maximum' : 'minimum';
    const given = (p.obj ? [`${mx ? 'Maximise' : 'Minimise'} Z = ${objS(p.obj)}`] : []).concat(p.cons.map(ineqS), ['x ≥ 0, y ≥ 0']);
    const S = lpSteps(R, p); let ans = NaN, check, ansText, ph, find;
    const isOpt = (x, y) => feasible(p.cons, x, y, 0.002) && Math.abs(R.Z(x, y) - R.val) <= Math.max(0.011, 0.002 * Math.abs(R.val));
    if (p.ask === 'corners'){ find = 'the corner points'; ph = 'e.g. (0, 0), (4, 0), (2, 3)'; check = chkPts(R.pts.map(q => [q.x, q.y])); ansText = R.pts.map(q => q.name + ptS(q)).join(', '); S.push(`Answer: <b>${ansText}</b>`); }
    else if (R.empty){ find = `the ${w} of Z`; check = chkOut('empty'); ph = 'e.g. 8 at (2, 1), or say why there is none'; ansText = valText(R); S.push(`Answer: <b>No feasible solution</b> — the feasible region is empty, so Z has no ${w}.`); }
    else {
      S.push(`Z at every corner: ${zTable(R)}`); S.push(...decide(R));
      if (p.iso){ const ia = isInt(p.obj.a) && isInt(p.obj.b), k0 = ia ? lcm(Math.abs(p.obj.a), Math.abs(p.obj.b)) : R.val;
        S.push(`Iso-${mx ? 'profit' : 'cost'} view (book method): draw ${lin(p.obj.a, p.obj.b)} = ${cs(k0)}${ia ? ' (k = LCM of the coefficients)' : ''}; slide it parallel to itself ${mx ? 'away from' : 'towards'} O. The last point of the region it touches is ${R.opt.map(q => q.name + ptS(q)).join(' / ')}, on ${lin(p.obj.a, p.obj.b)} = ${cs(r9(R.val - (p.obj.k || 0)))}.`); }
      if (R.kind === 'none'){ find = `the ${w} of Z`; check = chkOut('none'); ph = 'e.g. 8 at (2, 1), or say why there is none'; ansText = valText(R); S.push(`Answer: <b>Z has no ${w}</b> — the region is unbounded and the half-plane check fails.`); }
      else if (p.ask === 'point'){ find = `the point where Z is ${w}`; ph = 'e.g. (2, 3)'; check = chkOptPt(isOpt); ansText = R.opt.map(ptS).join(' or '); S.push(`Answer: <b>${ansText}</b> (Z = ${fz(R.val)})`); }
      else { find = `the ${w} of Z and where it occurs`; ph = 'e.g. 8 at (2, 1), or "no maximum"'; ans = R.val; check = chkZP(R.val, isOpt); ansText = valText(R); S.push(`Answer: <b>${ansText}</b>${p.unit ? ' ' + p.unit : ''}`); }
    }
    if (p.post) S.splice(S.length - 1, 0, ...p.post);
    if (p.slip) S.splice(S.length - 1, 0, slipBox(p.slip));
    return {given, find, steps:S, ans, check, ansText, ph}; },
  cz({pts, obj, sense}){   // corner points already known (bounded region)
    const Z = pts.map(([x, y]) => r9(obj.a * x + obj.b * y)), v = sense === 'max' ? Math.max(...Z) : Math.min(...Z), at = pts.filter((_, i) => Z[i] === v), mx = sense === 'max';
    return {given:[`corners ${pts.map(([x, y]) => `(${fq(x)}, ${fq(y)})`).join(', ')}`, `Z = ${objS(obj)}`], find:`the ${mx ? 'maximum' : 'minimum'} of Z`, ph:'e.g. 24 at (3, 4)', ans:v,
      check:chkZP(v, (x, y) => at.some(([a, b]) => cl(x, a) && cl(y, b))), ansText:`${mx ? 'Max' : 'Min'} Z = ${fz(v)} at ${at.map(([x, y]) => `(${fq(x)}, ${fq(y)})`).join(', ')}`,
      steps:['The region is bounded, so the optimum is the best corner value (Theorem 2).', `Z at the corners: ${table(['(x, y)', `Z = ${objS(obj)}`], pts.map(([x, y], i) => [`(${fq(x)}, ${fq(y)})`, fz(Z[i])]), {firstTxt:true, rowCls:i => Z[i] === v ? 'hl' : ''})}`, `Answer: <b>${mx ? 'Max' : 'Min'} Z = ${fz(v)}</b> at ${at.map(([x, y]) => `(${fq(x)}, ${fq(y)})`).join(', ')}`]}; },
  feas({cons, x, y}){ const res = cons.map(c => [c, r9(c.a * x + c.b * y), satisfies(c, x, y)]), ok = res.every(r => r[2]);
    return {given:[`point (${x}, ${y})`, ...cons.map(ineqS)], find:'is it a feasible solution?', ph:'yes / no', ans:NaN, check:chkYN(ok), ansText:ok ? 'Yes' : 'No',
      steps:['A feasible solution must satisfy EVERY constraint, and x ≥ 0, y ≥ 0.', ...res.map(([c, v, s]) => `${lin(c.a, c.b)} at (${x}, ${y}) = ${cs(v)} ${s ? OPS[c.op] : (c.op === '<=' ? '>' : '&lt;')} ${cs(c.c)} ${s ? '✓' : '✗'}`), `Answer: <b>${ok ? 'Yes' : 'No'}</b> — ${ok ? 'every constraint holds' : 'one broken constraint is enough to make it infeasible'}.`]}; },
  icpt({a, b, c}){ const X = c / a, Y = c / b;
    return {given:[`${lin(a, b)} = ${cs(c)}`], find:'where the line meets the axes', ph:'e.g. (5, 0), (0, 3)', ans:NaN, check:chkPts([[X, 0], [0, Y]]), ansText:`(${fq(X)}, 0) and (0, ${fq(Y)})`,
      steps:[`On the x-axis y = 0: ${lin(a, 0)} = ${cs(c)} ⇒ x = ${fq(X)}`, `On the y-axis x = 0: ${lin(0, b)} = ${cs(c)} ⇒ y = ${fq(Y)}`, 'Join the two points with a ruler: that is the boundary line.', `Answer: <b>(${fq(X)}, 0) and (0, ${fq(Y)})</b>`]}; },
  side({a, b, op, c}){ const tw = satisfies(c_(a, b, op, c), 0, 0);
    return {given:[ineqS(c_(a, b, op, c))], find:'the side to shade', ph:'towards O / away from O', ans:NaN, check:chkSide(tw), ansText:tw ? 'towards O' : 'away from O',
      steps:[`Boundary: ${lin(a, b)} = ${cs(c)} — it does not pass through O, so O is a good test point`, `Put x = 0, y = 0: 0 ${OPS[op]} ${cs(c)} is ${tw ? 'TRUE' : 'FALSE'}`, `${tw ? 'O is in the half-plane' : 'O is not in the half-plane'}`, `Answer: <b>shade ${tw ? 'towards O' : 'away from O'}</b>`]}; },
  meet({l1, l2}){ const D = l1.a * l2.b - l2.a * l1.b, x = r9((l1.c * l2.b - l2.c * l1.b) / D), y = r9((l1.a * l2.c - l2.a * l1.c) / D);
    return {given:[`${lin(l1.a, l1.b)} = ${cs(l1.c)}`, `${lin(l2.a, l2.b)} = ${cs(l2.c)}`], find:'the point where they meet', ph:'e.g. (2, 3)', ans:NaN, check:chkPt(x, y), ansText:`(${fq(x)}, ${fq(y)})`,
      steps:['A corner is where two boundary lines cross: solve the two equations together (elimination).', solve2(c_(l1.a, l1.b, '=', l1.c), c_(l2.a, l2.b, '=', l2.c)), `Check in both: ${cs(r9(l1.a * x + l1.b * y))} = ${cs(l1.c)} ✓, ${cs(r9(l2.a * x + l2.b * y))} = ${cs(l2.c)} ✓`, `Answer: <b>(${fq(x)}, ${fq(y)})</b>`]}; },
};

/* ---------- examples: every book example and exercise question ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || String(ans), steps}, o)});
const LP = (id, topic, src, pre, cons, obj, sense, ask, o = {}) => ({id, topic, src, q:`${pre ? pre + ' ' : ''}${lpq(cons, ask === 'corners' && !o.keepObj ? null : obj, sense)} ${o.q2 || ASKQ[ask]}`, tpl:T.lp, p:Object.assign({cons, obj, sense, ask}, o)});
const FM = (id, src, q, p) => ({id, topic:'form', src, q:q + ' Formulate the LPP.', tpl:T.lpp, p});
// the book's problems
const E6 = [c_(3, 5, '<=', 15), c_(5, 2, '<=', 10)], E7 = [c_(1, 2, '<=', 5), c_(1, 1, '<=', 4)], E8 = [c_(2, 1, '>=', 3), c_(1, 2, '>=', 6)], E9 = [c_(2, 1, '>=', 3), c_(-1, 1, '>=', 0)];
const E10 = [c_(1, -1, '<=', -1), c_(1, -1, '>=', 0)], E11 = [c_(1, 3, '>=', 3), c_(1, 1, '>=', 2)], E12 = [c_(4, 6, '<=', 360), c_(3, 0, '<=', 180), c_(0, 5, '<=', 200)], E13 = [c_(4, 1, '>=', 20), c_(2, 3, '>=', 30)];
const Q6 = [[c_(-2, 1, '<=', 1), c_(1, 0, '<=', 2), c_(1, 1, '<=', 3)], [c_(2, 3, '>=', 1)], [c_(-1, 3, '<=', 10), c_(1, 1, '<=', 6), c_(1, -1, '<=', 2)], [c_(-0.5, 1, '<=', 2), c_(1, -1, '<=', -1)], [c_(1, -2, '<=', 1), c_(1, 2, '<=', 6), c_(1, -1, '>=', 3)]];
const Q7 = [c_(1, 1, '<=', 14), c_(2, 1, '<=', 24), c_(3, 2, '>=', 14)], Q8 = [c_(1, 4, '<=', 8), c_(1, 2, '<=', 4)], Q9 = [c_(-2, 1, '<=', 1), c_(1, 1, '<=', 3), c_(1, 0, '<=', 2)];
const RAJ = [c_(1, 1, '<=', 20), c_(360, 240, '<=', 57600)], EX1 = [c_(2, 5, '<=', 16), c_(6, 0, '<=', 30)], EX2 = [c_(10, 6, '<=', 1000), c_(5, 4, '<=', 600)], EX3 = [c_(36, 6, '>=', 108), c_(3, 12, '>=', 36), c_(20, 10, '>=', 100)];
const EX4 = [c_(1, 1, '<=', 8), c_(1, 0, '<=', 5), c_(0, 1, '<=', 5), c_(1, 1, '>=', 4)], EX5 = [c_(200, 150, '>=', 1800), c_(1, 0, '<=', 8), c_(0, 1, '<=', 8)];
const CQ1 = [c_(10, 4, '>=', 20), c_(5, 5, '>=', 20), c_(2, 6, '>=', 13)], CQ2 = [c_(2, 4, '>=', 40), c_(3, 2, '>=', 50)], CQ3 = [c_(1, 1, '<=', 30), c_(1, 0, '<=', 15), c_(0, 1, '<=', 20), c_(1, 1, '>=', 15)];
const CQ4 = [c_(1, 1, '<=', 50), c_(20, 10, '<=', 800)], CQ5 = [c_(160, 112, '>=', 1500), c_(1, 0, '<=', 10), c_(0, 1, '<=', 15)], BAK = [c_(200, 100, '<=', 5000), c_(25, 50, '<=', 1000)];
const o_ = (a, b, k = 0) => ({a, b, k});
const EX = [
 // ---- terms
 {id:'t1', topic:'terms', src:'Notes MCQ', q:'Which can be the objective function of an LPP? (a) Z = 3x² + 2y (b) Z = 4xy (c) Z = 5x − 3y (d) Z = √x + y', ...C('option', NaN, ['The objective of an LPP must be LINEAR: first degree in x and y, no products or powers', '(a) has x², (b) has xy, (d) has √x — none is linear', '(c) is linear; a negative coefficient is allowed', 'Answer: <b>(c)</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 {id:'t2', topic:'terms', src:'Book 8.1', q:'In an LPP the conditions x ≥ 0, y ≥ 0 are called (a) the objective (b) optimal conditions (c) non-negativity restrictions (d) feasible solutions', ...C('option', NaN, ['Quantities such as chairs or kilograms cannot be negative', 'x ≥ 0, y ≥ 0 are the non-negativity restrictions, also called trivial constraints', 'Answer: <b>(c)</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 {id:'t3', topic:'terms', src:'Book 8.1 assumptions', q:'Which assumption of an LPP says that twice the output uses twice the resource and earns twice the profit?', ...C('assumption', NaN, ['The four assumptions: certainty, divisibility, proportionality, additivity (C-D-P-A)', 'Contribution directly proportional to the quantity ⇒ proportionality', 'Answer: <b>Proportionality</b>'], {check:chkWord(['proportion']), ph:'one word', ansText:'Proportionality'})},
 {id:'t4', topic:'terms', src:'Book 8.1 assumptions', q:'Which assumption allows an answer like x = 3.2 tables?', ...C('assumption', NaN, ['Decision variables are continuous: fractional values are allowed', 'Answer: <b>Divisibility (continuity)</b>'], {check:chkWord(['divisib', 'continu']), ph:'one word', ansText:'Divisibility'})},
 {id:'t5', topic:'terms', src:'Book 8.3', q:'A dietician wants the cheapest mix of two foods that still gives at least the required vitamins. Which type of LPP is this?', ...C('type', NaN, ['Manufacturing: maximise profit from limited resources; diet: meet minimum nutrients at least cost; transportation: ship from sources to destinations at least cost; assignment: people to jobs', 'Minimum nutrient levels + least cost ⇒ diet problem', 'Answer: <b>Diet problem</b>'], {check:chkWord(['diet']), ph:'manufacturing / diet / transportation / assignment', ansText:'Diet problem'})},
 {id:'t6', topic:'terms', src:'Notes self-check', q:'Is (3, 2) a feasible solution of x + 2y ≤ 8, 3x + y ≤ 10, x ≥ 0, y ≥ 0? (yes / no)', tpl:T.feas, p:{cons:[c_(1, 2, '<=', 8), c_(3, 1, '<=', 10)], x:3, y:2}},
 {id:'t7', topic:'terms', src:'Notes self-check', q:'Is (1, 1) a feasible solution of 3x + 2y ≤ 6, x ≥ 0, y ≥ 0? (yes / no)', tpl:T.feas, p:{cons:[c_(3, 2, '<=', 6)], x:1, y:1}},
 {id:'t8', topic:'terms', src:'Book 8.4 · Theorem 2', q:'The feasible region is bounded. Must Z = ax + by have both a maximum and a minimum on it? (yes / no)', ...C('yes / no', NaN, ['Theorem 2 (i): if R is bounded, Z has BOTH a maximum and a minimum on R', 'Each of them occurs at a corner point of R', 'Answer: <b>Yes</b>'], {check:chkYN(true), ph:'yes / no', ansText:'Yes'})},
 // ---- formulation (book)
 FM('f1', 'Book 8.2 · Rajat', 'Rajat has ₹57,600 and room for at most 20 items. A table-fan costs ₹360 (profit ₹22) and a sewing machine ₹240 (profit ₹18). He wants the largest profit.', {rows:[{n:'Space (items)', u:[1, 1], amt:20, kind:'cap'}, {n:'Money (₹)', u:[360, 240], amt:57600, kind:'cap'}], obj:{n:'Profit (₹)', u:[22, 18]}, goal:'max', vars:['x = number of table-fans', 'y = number of sewing machines'], note:'Both limits are "at most" (space available, money available) ⇒ ≤.'}),
 FM('f2', 'Book Ex 1', 'A chair needs 2 h on machine A and 6 h on machine B; a table needs 5 h on A and none on B. A works 16 h a day and B 30 h. Profit: ₹2 per chair, ₹10 per table (maximise).', {rows:[{n:'Machine A (h)', u:[2, 5], amt:16, kind:'cap'}, {n:'Machine B (h)', u:[6, 0], amt:30, kind:'cap'}], obj:{n:'Profit (₹)', u:[2, 10]}, goal:'max', vars:['x = number of chairs', 'y = number of tables'], note:'Machine B: 6x + 0·y ≤ 30 is simply x ≤ 5.'}),
 FM('f3', 'Book Ex 2', 'Gadget A needs 10 man-hours in the foundry and 5 in the machine shop; gadget B needs 6 and 4. Weekly capacity: foundry 1,000, machine shop 600 man-hours. Profit ₹30 on A and ₹20 on B (maximise).', {rows:[{n:'Foundry (man-h)', u:[10, 6], amt:1000, kind:'cap'}, {n:'Machine shop (man-h)', u:[5, 4], amt:600, kind:'cap'}], obj:{n:'Profit (₹)', u:[30, 20]}, goal:'max', vars:['x = gadgets A per week', 'y = gadgets B per week']}),
 FM('f4', 'Book Ex 3 · diet', 'One unit of product A has 36, 3 and 20 units of nutrients X, Y, Z; one unit of B has 6, 12 and 10. At least 108, 36 and 100 units of X, Y, Z are needed. A costs ₹20 a unit, B ₹40 (minimise cost).', {rows:[{n:'Nutrient X', u:[36, 6], amt:108, kind:'need'}, {n:'Nutrient Y', u:[3, 12], amt:36, kind:'need'}, {n:'Nutrient Z', u:[20, 10], amt:100, kind:'need'}], obj:{n:'Cost (₹)', u:[20, 40]}, goal:'min', vars:['x = units of product A', 'y = units of product B'], note:'"Minimum requirement" ⇒ every nutrient constraint is ≥.'}),
 FM('f5', 'Book Ex 4 · transport', 'Factories P and Q make 8 and 6 units a week; depots A, B, C need 5, 5 and 4. Cost per unit (₹): P→A 16, P→B 10, P→C 15; Q→A 10, Q→B 12, Q→C 10. Let P send x to A and y to B (minimise cost).', {tr:{S:[8, 6], D:[5, 5, 4], C:[[16, 10, 15], [10, 12, 10]], src:['P', 'Q'], dst:['A', 'B', 'C']}, goal:'min', slip:'Q sends 5 − x to A. The book\'s diagram and the line "x − 5 ≥ 0" print x − 5, and the cost line prints 10(x − 5); its final Z = x − 7y + 190 is right only with 10(5 − x) (10(x − 5) would give 21x − 7y + 90).'}),
 FM('f6', 'Book Ex 5 · inspection', 'At least 1,800 pieces must be inspected in an 8-hour day. Group A (8 inspectors): 25 pieces/h, 98% accurate, ₹40/h. Group B (10 inspectors): 15 pieces/h, 95% accurate, ₹30/h. Each error costs ₹20. Let each A inspector work x hours and each B inspector y hours (minimise cost).',
   {cons:EX5, obj:o_(400, 450), goal:'min', given:['8 A inspectors: 25 pieces/h, 2% errors, ₹40/h', '10 B inspectors: 15 pieces/h, 5% errors, ₹30/h', 'error ₹20; at least 1,800 pieces; 8-hour day'],
    st:['Decision variables: x = hours worked by each group A inspector, y = hours by each group B inspector.', 'Hourly cost of one inspector = wage + cost of errors: A: 40 + 20 × 0.02 × 25 = ₹50; B: 30 + 20 × 0.05 × 15 = ₹45.', 'Cost Z = 8 × 50x + 10 × 45y = 400x + 450y (minimise).', 'Pieces: 8 × 25x + 10 × 15y ≥ 1800 ⇒ 200x + 150y ≥ 1800 ⇒ (÷ 50) 4x + 3y ≥ 36.', 'Hours in a day: x ≤ 8, y ≤ 8; and x, y ≥ 0.'],
    slip:'The book prints 4x + 3y ≥ 120 and y ≤ 10. 1800 ÷ 50 = 36, and y counts hours, so y ≤ 8 (10 is the number of B inspectors). As printed, 4x + 3y is at most 4·8 + 3·10 = 62 &lt; 120 and the region would be empty.'}),
 FM('q1', 'Check your progress Q1', 'Per lb, Food I has calcium 10, protein 5, calories 2 and costs ₹0.60; Food II has 4, 5, 6 and costs ₹1.00. Daily minimum: calcium 20, protein 20, calories 13 (least cost).', {rows:[{n:'Calcium', u:[10, 4], amt:20, kind:'need'}, {n:'Protein', u:[5, 5], amt:20, kind:'need'}, {n:'Calories', u:[2, 6], amt:13, kind:'need'}], obj:{n:'Price (₹)', u:[0.6, 1]}, goal:'min', vars:['x = lb of Food I', 'y = lb of Food II']}),
 FM('q2', 'Check your progress Q2', 'Food F₁ has 2 units of vitamin A and 3 of vitamin B and costs ₹5 a unit; F₂ has 4 units of A and 2 of B and costs ₹2.50. At least 40 units of A and 50 of B are needed (least cost).', {rows:[{n:'Vitamin A', u:[2, 4], amt:40, kind:'need'}, {n:'Vitamin B', u:[3, 2], amt:50, kind:'need'}], obj:{n:'Cost (₹)', u:[5, 2.5]}, goal:'min', vars:['x = units of F₁', 'y = units of F₂'], slip:'the key prints the first constraint as 2x + 4y ≥ 0; it is 2x + 4y ≥ 40 (the daily need of vitamin A).'}),
 FM('q3', 'Check your progress Q3 · transport', 'Depots A and B hold 30 and 20 (thousand) bricks; builders P, Q, R need 15, 20 and 15 (thousand). Cost per thousand (₹): A→P 40, A→Q 20, A→R 30; B→P 20, B→Q 60, B→R 40. Let A send x to P and y to Q (minimise cost).', {tr:{S:[30, 20], D:[15, 20, 15], C:[[40, 20, 30], [20, 60, 40]], src:['A', 'B'], dst:['P', 'Q', 'R'], unit:'thousand bricks'}, goal:'min', note:'This one has four constraints; the syllabus formulation questions have up to three, so it is extra practice of the same method.'}),
 FM('q4', 'Check your progress Q4', '50 hectares for crops X and Y; profit ₹10,500 and ₹9,000 per hectare; herbicide 20 L and 10 L per hectare, at most 800 L in all (maximise profit).', {rows:[{n:'Land (ha)', u:[1, 1], amt:50, kind:'cap'}, {n:'Herbicide (L)', u:[20, 10], amt:800, kind:'cap'}], obj:{n:'Profit (₹)', u:[10500, 9000]}, goal:'max', vars:['x = hectares of crop X', 'y = hectares of crop Y']}),
 FM('q5', 'Check your progress Q5', 'At least 1,500 pieces in an 8-hour day. Grade I: 20 pieces/h, 96% accurate, ₹5/h; grade II: 14 pieces/h, 92% accurate, ₹4/h; each error costs ₹3. 10 grade I and 15 grade II inspectors are available. Let x grade I and y grade II inspectors work (minimise daily cost).',
   {cons:CQ5, obj:o_(59.2, 58.88), goal:'min', given:['grade I: 20 pieces/h, 4% errors, ₹5/h; 10 available', 'grade II: 14 pieces/h, 8% errors, ₹4/h; 15 available', 'error ₹3; at least 1,500 pieces in 8 hours'],
    st:['Decision variables: x = grade I inspectors, y = grade II inspectors employed.', `Daily cost of one inspector (8 h) = wages + errors: ${table(['', 'Grade I', 'Grade II'], [['pieces a day', '8 × 20 = 160', '8 × 14 = 112'], ['wages', '8 × 5 = ₹40', '8 × 4 = ₹32'], ['errors × ₹3', '0.04 × 160 × 3 = ₹19.20', '0.08 × 112 × 3 = ₹26.88'], ['total', '₹59.20', '₹58.88']], {firstTxt:true})}`, 'Cost Z = 59.2x + 58.88y (minimise).', 'Pieces: 160x + 112y ≥ 1500; inspectors available: x ≤ 10, y ≤ 15; x, y ≥ 0.']}),
 // ---- graphing inequalities
 {id:'g1', topic:'graph', src:'Notes 10.4', q:'To graph 2x + 3y ≤ 12, do you shade towards O or away from O?', tpl:T.side, p:{a:2, b:3, op:'<=', c:12}},
 {id:'g2', topic:'graph', src:'Book Ex 3 graph', q:'To graph 6x + y ≥ 18, do you shade towards O or away from O?', tpl:T.side, p:{a:6, b:1, op:'>=', c:18}},
 {id:'g3', topic:'graph', src:'Book Ex 6', q:'Where does the line 3x + 5y = 15 meet the axes?', tpl:T.icpt, p:{a:3, b:5, c:15}},
 {id:'g4', topic:'graph', src:'Book Ex 13', q:'Where does the line 2x + 3y = 30 meet the axes?', tpl:T.icpt, p:{a:2, b:3, c:30}},
 {id:'g5', topic:'graph', src:'Book Ex 6', q:'Find the corner B where 3x + 5y = 15 meets 5x + 2y = 10.', tpl:T.meet, p:{l1:{a:3, b:5, c:15}, l2:{a:5, b:2, c:10}}},
 {id:'g6', topic:'graph', src:'Book Ex 13', q:'Find the corner where 4x + y = 20 meets 2x + 3y = 30.', tpl:T.meet, p:{l1:{a:4, b:1, c:20}, l2:{a:2, b:3, c:30}}},
 {id:'g7', topic:'graph', src:'Book Ex 11', q:'Find the corner where x + 3y = 3 meets x + y = 2.', tpl:T.meet, p:{l1:{a:1, b:3, c:3}, l2:{a:1, b:1, c:2}}},
 {id:'g8', topic:'graph', src:'Notes self-check', q:'Find the corner where x + 2y = 8 meets 3x + y = 9.', tpl:T.meet, p:{l1:{a:1, b:2, c:8}, l2:{a:3, b:1, c:9}}},
 {id:'g9', topic:'graph', src:'Notes MCQ', q:'Which point does NOT lie in the half-plane 2x + 3y − 12 ≤ 0? (a) (1, 2) (b) (2, 1) (c) (2, 3) (d) (−3, 2)', ...C('option', NaN, ['Work out 2x + 3y − 12 at each point: (a) 2 + 6 − 12 = −4 (b) 4 + 3 − 12 = −5 (c) 4 + 9 − 12 = 1 (d) −6 + 6 − 12 = −12', 'Only (c) gives a value > 0', 'Answer: <b>(c) (2, 3)</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 {id:'g10', topic:'graph', src:'Book Ex 9', q:'y − x ≥ 0: the line y = x passes through O. Is the test point (0, 1) in the half-plane? (yes / no)', ...C('yes / no', NaN, ['The boundary passes through O, so O cannot be used as a test point', 'Use (0, 1): y − x = 1 − 0 = 1 ≥ 0 — true', 'So shade the side of y = x that contains (0, 1): the part ABOVE the line', 'Answer: <b>Yes</b> — shade above y = x'], {check:chkYN(true), ph:'yes / no', ansText:'Yes'})},
 // ---- corner points
 LP('c6', 'corner', 'Book Ex 6', '', E6, o_(5, 3), 'max', 'corners'),
 LP('c7', 'corner', 'Book Ex 7', '', E7, o_(2, 4), 'max', 'corners'),
 LP('c11', 'corner', 'Book Ex 11', '', E11, o_(3, 5), 'min', 'corners'),
 LP('c12', 'corner', 'Book Ex 12', '', E12, o_(15, 10), 'max', 'corners'),
 LP('c13', 'corner', 'Book Ex 13', '', E13, o_(18, 10), 'min', 'corners'),
 LP('cq6i', 'corner', 'Check your progress Q6(i)', '', Q6[0], o_(3, 2), 'max', 'corners'),
 LP('cq6iii', 'corner', 'Check your progress Q6(iii)', '', Q6[2], o_(-1, 2), 'min', 'corners'),
 LP('cq6iv', 'corner', 'Check your progress Q6(iv)', '', Q6[3], o_(-1, 2), 'max', 'corners', {pre:['x − y ≤ −1 means y ≥ x + 1 (above its line); −0.5x + y ≤ 2 means y ≤ 0.5x + 2 (below its line). The lines meet at x + 1 = 0.5x + 2 ⇒ x = 2: beyond x = 2 the two conditions clash.']}),
 LP('cq7', 'corner', 'Check your progress Q7', '', Q7, o_(4, -2), 'min', 'corners'),
 LP('cex4', 'corner', 'Book Ex 4 · transport', '', EX4, o_(1, -7, 190), 'min', 'corners'),
 // ---- corner-point method (book)
 LP('e6', 'solve', 'Book Ex 6', '', E6, o_(5, 3), 'max', 'value', {slip:'the book\'s last line calls the optimal point "P"; it is the corner B(20/19, 45/19).'}),
 LP('e11', 'solve', 'Book Ex 11', '', E11, o_(3, 5), 'min', 'value'),
 LP('e12', 'solve', 'Book Ex 12 (book: iso-profit method)', '', E12, o_(15, 10), 'max', 'value', {pre:['3x ≤ 180 is x ≤ 60 (a vertical line); 5y ≤ 200 is y ≤ 40 (a horizontal line).']}),
 LP('e13', 'solve', 'Book Ex 13 (book: iso-cost method)', '', E13, o_(18, 10), 'min', 'value'),
 LP('q6i', 'solve', 'Check your progress Q6(i)', '', Q6[0], o_(3, 2), 'max', 'value'),
 LP('q6iii', 'solve', 'Check your progress Q6(iii)', '', Q6[2], o_(-1, 2), 'min', 'value'),
 LP('q7', 'solve', 'Check your progress Q7 (book: iso-cost method)', '', Q7, o_(4, -2), 'min', 'value', {slip:'the key prints "x = 8, y = 6, Min Z = 20". (8, 6) is feasible (it lies on x + y = 14) but it is NOT a corner, and Z(8, 6) = 32 − 12 = 20 is larger than −28 at (0, 14).'}),
 LP('q8', 'solve', 'Check your progress Q8 (book: iso-profit method)', '', Q8, o_(3, 9), 'max', 'value', {pre:['Both lines pass through (0, 2). Inside the triangle O, (4, 0), (0, 2) the value of x + 4y is at most 8, so x + 4y ≤ 8 is redundant.']}),
 LP('q9', 'solve', 'Check your progress Q9 (book: iso-profit method)', '', Q9, o_(3, 2), 'max', 'value', {pre:['These are the constraints of Q6(i) in a different order, with the same objective.']}),
 LP('pq6iii', 'solve', 'Check your progress Q6(iii)', '', Q6[2], o_(-1, 2), 'min', 'point'),
 LP('f1s', 'solve', 'Book 8.2 Rajat · solved', 'Rajat:', RAJ, o_(22, 18), 'max', 'value', {post:['With x + y ≤ 20, 360x + 240y is at most 360 × 20 = 7,200 — far below ₹57,600, so the money constraint never binds (it is redundant).'], slip:'the book prints the money once as ₹5,760 (the usual version of this problem): then 3x + 2y ≤ 48 and the best plan is 8 fans + 12 machines, ₹392 (next card).'}),
 LP('f1t', 'solve', 'Book 8.2 Rajat with ₹5,760', 'Rajat with ₹5,760:', [c_(1, 1, '<=', 20), c_(360, 240, '<=', 5760)], o_(22, 18), 'max', 'value'),
 LP('f2s', 'solve', 'Book Ex 1 · going further', 'Chairs and tables:', EX1, o_(2, 10), 'max', 'value', {post:['Divisibility: 3.2 tables a day is allowed in an LPP (think of it as 16 tables in 5 days).']}),
 LP('f3s', 'solve', 'Book Ex 2 · going further', 'Gadgets:', EX2, o_(30, 20), 'max', 'value', {post:['Check B: foundry 400 + 600 = 1,000 h, machine shop 200 + 400 = 600 h — both fully used.']}),
 LP('f4s', 'solve', 'Book Ex 3 · going further', 'Pig feed:', EX3, o_(20, 40), 'min', 'value'),
 LP('f5s', 'solve', 'Book Ex 4 · going further', 'Transport (x = P→A, y = P→B):', EX4, o_(1, -7, 190), 'min', 'value', {post:['Plan: P → A 0, P → B 5, P → C 3; Q → A 5, Q → B 0, Q → C 1. Cost 50 + 45 + 50 + 10 = ₹155.']}),
 LP('f6s', 'solve', 'Book Ex 5 · going further (corrected)', 'Inspection (x, y = hours):', EX5, o_(400, 450), 'min', 'value', {post:['A costs ₹50/25 = ₹2 a piece and B ₹45/15 = ₹3 a piece, so A works the full 8 h and B only 4/3 h = 1 h 20 min.']}),
 LP('q1s', 'solve', 'Check your progress Q1 · solved', 'Diet:', CQ1, o_(0.6, 1), 'min', 'value'),
 LP('q2s', 'solve', 'Check your progress Q2 · solved', 'Vitamins:', CQ2, o_(5, 2.5), 'min', 'value'),
 LP('q3s', 'solve', 'Check your progress Q3 · solved', 'Bricks (thousands):', CQ3, o_(30, -30, 1800), 'min', 'value', {post:['A → Q 20, A → R 10, B → P 15, B → R 5 (thousand): 400 + 300 + 300 + 200 = ₹1,200.']}),
 LP('q4s', 'solve', 'Check your progress Q4 · solved', 'Crops:', CQ4, o_(10500, 9000), 'max', 'value'),
 LP('q5s', 'solve', 'Check your progress Q5 · solved', 'Inspectors:', CQ5, o_(59.2, 58.88), 'min', 'value', {post:['Inspectors are whole people: among whole-number plans the cheapest is 8 grade I + 2 grade II (1,504 pieces, ₹591.36); the LPP answer (divisibility) is 9.375 grade I.']}),
 {id:'k1', topic:'solve', src:'Book 8.5 Case (i)', q:'A bounded feasible region has corners A(2, 3), B(1, 7), C(4, 9). Find the maximum of Z = x + 2y.', tpl:T.cz, p:{pts:[[2, 3], [1, 7], [4, 9]], obj:o_(1, 2), sense:'max'}},
 {id:'k2', topic:'solve', src:'Book 8.5 Case (i)', q:'Same region (corners (2, 3), (1, 7), (4, 9)): find the minimum of Z = x + 2y.', tpl:T.cz, p:{pts:[[2, 3], [1, 7], [4, 9]], obj:o_(1, 2), sense:'min'}},
 {id:'k3', topic:'solve', src:'Notes MCQ', q:'The corner points of a bounded feasible region are (0, 0), (5, 0), (3, 4), (0, 5). Find the maximum of Z = 4x + 3y.', tpl:T.cz, p:{pts:[[0, 0], [5, 0], [3, 4], [0, 5]], obj:o_(4, 3), sense:'max'}},
 LP('k4', 'solve', 'Notes MCQ', '', [c_(2, 1, '>=', 8), c_(1, 1, '>=', 6)], o_(3, 2), 'min', 'value'),
 LP('k5', 'solve', 'Notes self-check', '', [c_(1, 2, '<=', 8), c_(3, 1, '<=', 9)], o_(1, 1), 'max', 'value'),
 LP('k6', 'solve', 'Notes self-check', '', [c_(1, 1, '<=', 4)], o_(3, 4), 'max', 'value'),
 LP('k7', 'solve', 'Notes self-check', '', [c_(1, 1, '>=', 4), c_(1, 3, '>=', 6)], o_(2, 1), 'min', 'value'),
 LP('k8', 'solve', 'Notes case study (bakery)', 'Cakes (flour and fat in grams):', BAK, o_(40, 30), 'max', 'value'),
 // ---- unbounded, multiple, empty (book)
 LP('e7', 'special', 'Book Ex 7', '', E7, o_(2, 4), 'max', 'value'),
 LP('e8', 'special', 'Book Ex 8', '', E8, o_(1, 2), 'min', 'value', {slip:'the book says the points of AB "minimise and maximise" Z. The region is unbounded and Z has NO maximum (e.g. (0, 10) gives 20); only the minimum 6 is reached on the whole of AB.'}),
 LP('e9', 'special', 'Book Ex 9', '', E9, o_(6, 1), 'max', 'value', {post:['(The minimum does exist: 3 at A(0, 3).)']}),
 LP('e10', 'special', 'Book Ex 10', 'x ≥ y is written x − y ≥ 0.', E10, o_(1, 1), 'max', 'value', {emptyWhy:'x − y ≤ −1 is the side ABOVE y = x + 1, while x − y ≥ 0 is the side BELOW y = x; the two lines are parallel and the half-planes face away from each other', slip:'Graph (v) in the book shades a large square, but no point satisfies both constraints.'}),
 LP('q6ii', 'special', 'Check your progress Q6(ii)', '', Q6[1], o_(5, -2), 'min', 'value', {slip:'the key prints "x = 0, y = 1/3, min Z = −2/3". That is only the smallest corner value; (0, 1) is feasible and gives −2, so the LPP has no minimum.'}),
 LP('q6iv', 'special', 'Check your progress Q6(iv)', '', Q6[3], o_(-1, 2), 'max', 'value', {pre:['x − y ≤ −1 means y ≥ x + 1; −0.5x + y ≤ 2 means y ≤ 0.5x + 2. They meet at (2, 3); for x > 2 they clash, so the region is a small triangle.']}),
 LP('q6v', 'special', 'Check your progress Q6(v)', '', Q6[4], o_(5, 4), 'max', 'value', {emptyWhy:'x + 2y ≤ 6 with x − y ≥ 3 leaves only the triangle (3, 0), (6, 0), (4, 1), where x − 2y is 3, 6, 2 — always more than 1, so x − 2y ≤ 1 fails everywhere (algebra: (x − 1)/2 ≤ y ≤ x − 3 needs x ≥ 5, y ≥ 2, then x + 2y ≥ 9 > 6)', slip:'the key prints "No solution (unbounded solution)". "No solution" is right, but the reason is an EMPTY region, not an unbounded one.'}),
 LP('k9', 'special', 'Notes competency (Riya)', '', [c_(1, 1, '>=', 3), c_(1, 0, '<=', 4)], o_(1, 2), 'max', 'value', {q2:'Riya\'s corner table gives 3, 4, 6, so she writes "max Z = 6". What is the correct conclusion?'}),
 LP('k10', 'special', 'Notes self-check', '', [c_(1, 1, '<=', 2), c_(1, 1, '>=', 5)], o_(1, 1), 'max', 'value', {emptyWhy:'x + y cannot be at most 2 and at least 5 at the same time'}),
 LP('k11', 'special', 'Notes case study (bakery, part iv)', 'Cake B profit rises to ₹80:', BAK, o_(40, 80), 'max', 'value'),
 {id:'k12', topic:'special', src:'Book 8.5 Case (ii)', q:'An UNBOUNDED feasible region has corners A(1, 5), B(3, 5), C(5, 8), D(0, 2) and Z = x + 2y gives 11, 13, 21, 4. Is 21 surely the maximum of Z? (yes / no)', ...C('yes / no', NaN, ['On an unbounded region a maximum may not exist (Theorem 2 (ii)); the largest corner value is only a candidate', 'You must do the half-plane check: draw x + 2y = 21 and see whether x + 2y > 21 has any point in common with the region', slipBox('the book\'s Case (ii) says an unbounded region gives "both a maximum and a minimum value". That is wrong in general — its own Theorem 2 (ii) says they may not exist.'), 'Answer: <b>No</b> — not without the half-plane check'], {check:chkYN(false), ph:'yes / no', ansText:'No'})},
 {id:'k13', topic:'special', src:'Notes MCQ', q:'Z = px + qy (p, q > 0) has the same maximum at the corners (3, 4) and (0, 5). Then (a) p = q (b) p = 3q (c) q = 3p (d) q = 2p', ...C('option', NaN, ['Same value at both corners: 3p + 4q = 0·p + 5q', '3p = q', 'Answer: <b>(c) q = 3p</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 // ---- iso-profit / iso-cost line (book extra)
 LP('i12', 'iso', 'Book Ex 12 (iso-profit)', '', E12, o_(15, 10), 'max', 'point', {iso:true, q2:'Start with 15x + 10y = 300 and slide it away from O. Which corner does it touch last?'}),
 LP('i13', 'iso', 'Book Ex 13 (iso-cost)', '', E13, o_(18, 10), 'min', 'point', {iso:true, q2:'Draw 18x + 10y = 180 (it meets the axes at (10, 0) and (0, 18)) and slide it towards O. Which point does it touch last?'}),
 LP('i8', 'iso', 'Check your progress Q8 (iso-profit)', '', Q8, o_(3, 9), 'max', 'point', {iso:true}),
 LP('i9', 'iso', 'Check your progress Q9 (iso-profit)', '', Q9, o_(3, 2), 'max', 'point', {iso:true}),
 LP('i7', 'iso', 'Check your progress Q7 (iso-cost)', '', Q7, o_(4, -2), 'min', 'point', {iso:true}),
];
const TOPICS = {terms:'LPP terms', form:'Formulating an LPP', graph:'Graphing inequalities', corner:'Corner points', solve:'Corner-point method', special:'Unbounded · multiple · empty', iso:'Iso-profit line (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
function iLine(op, lo = 2, hi = 12){ const X = rnd(lo, hi), Y = rnd(lo, hi), g = gcd(X, Y); return c_(Y / g, X / g, op, X * Y / g); }   // integer intercepts X and Y
const allInt = R => R.pts.every(p => isInt(p.x) && isInt(p.y));
const usesAll = R => R.cons.every((c, i) => R.pts.some(p => p.on.includes(i)));
function genLP(kind){
  for (let t = 0; t < 6000; t++){
    let cons, sense = 'max', obj = o_(rnd(1, 9), rnd(1, 9));
    const nz = () => pick([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
    if (kind === 'max2') cons = [iLine('<='), iLine('<=')];
    else if (kind === 'max3') cons = [iLine('<='), iLine('<='), Math.random() < 0.5 ? c_(1, 0, '<=', rnd(1, 9)) : c_(0, 1, '<=', rnd(1, 9))];
    else if (kind === 'min2'){ cons = [iLine('>='), iLine('>=')]; sense = 'min'; }
    else if (kind === 'min3'){ cons = [iLine('>='), iLine('>='), iLine('>=')]; sense = 'min'; }
    else if (kind === 'mix'){ cons = [iLine('<=', 6, 14), iLine('<=', 6, 14), iLine('>=', 2, 6)]; sense = pick(['max', 'min']); obj = o_(nz(), nz()); }
    else if (kind === 'nomax') cons = [iLine('>='), iLine('>=')];
    else if (kind === 'nomin'){ cons = [iLine('>='), iLine('>=')]; sense = 'min'; obj = Math.random() < 0.5 ? o_(rnd(1, 6), -rnd(1, 6)) : o_(-rnd(1, 6), rnd(1, 6)); }
    else if (kind === 'multi' || kind === 'multimin'){ const mn = kind === 'multimin'; cons = [iLine(mn ? '>=' : '<='), iLine(mn ? '>=' : '<=')]; if (mn) sense = 'min'; const j = rnd(0, 1), m = rnd(1, 3); obj = o_(cons[j].a * m, cons[j].b * m); }
    else { const f = rnd(0, 2); sense = pick(['max', 'min']);   // empty
      if (f === 0){ const a = rnd(1, 4), b = rnd(1, 4), s = rnd(2, 6), u = s + rnd(2, 6); cons = [c_(a, b, '<=', a * b * s), c_(a, b, '>=', a * b * u)]; }
      else if (f === 1){ const k = rnd(1, 4); cons = Math.random() < 0.5 ? [c_(-1, 1, '>=', k), c_(-1, 1, '<=', 0)] : [c_(1, -1, '>=', k), c_(1, -1, '<=', 0)]; }
      else cons = [iLine('<=', 2, 5), iLine('>=', 7, 14)];
      if (lpSolve(cons, obj, sense).empty) return {cons, obj, sense}; continue; }
    const R = lpSolve(cons, obj, sense);
    if (R.empty || !allInt(R) || !usesAll(R) || Math.max(...R.pts.map(p => Math.max(p.x, p.y))) > 16) continue;
    if (kind === 'nomax' || kind === 'nomin'){ if (R.kind === 'none') return {cons, obj, sense}; continue; }
    if (kind === 'multi' || kind === 'multimin'){ if (R.kind === 'multi' && R.opt.length === 2 && !R.flat.length) return {cons, obj, sense}; continue; }
    if (R.kind !== 'unique') continue;
    if ((kind === 'max2' && R.pts.length !== 4) || (kind === 'max3' && R.pts.length !== 5) || (kind === 'min3' && R.pts.length !== 4) || (kind === 'mix' && R.pts.length < 4)) continue;
    return {cons, obj, sense};
  }
  return {cons:[c_(1, 2, '<=', 8), c_(3, 1, '<=', 9)], obj:o_(1, 1), sense:'max'};
}
const PRODS = [['chairs', 'tables', 'chair', 'table'], ['shirts', 'trousers', 'shirt', 'pair of trousers'], ['toy cars', 'toy boats', 'toy car', 'toy boat'], ['cakes A', 'cakes B', 'cake A', 'cake B'], ['lamps', 'fans', 'lamp', 'fan']];
const GEN = {
  terms(){ for (;;){ const cons = [iLine(pick(['<=', '>='])), iLine(pick(['<=', '<=', '>=']))], x = rnd(0, 8), y = rnd(0, 8);
    if (cons.every(c => Math.abs(c.a * x + c.b * y - c.c) > EPS)) return {q:`Is (${x}, ${y}) a feasible solution of ${cons.map(ineqS).join(', ')}, x ≥ 0, y ≥ 0? (yes / no)`, tpl:T.feas, p:{cons, x, y}}; } },
  form(){ const r = Math.random();
    if (r < 0.3){ const [px, py, sx, sy] = pick(PRODS), res = pick([[['Cutting', 'h'], ['Finishing', 'h']], [['Machine A', 'h'], ['Machine B', 'h']], [['Labour', 'h'], ['Material', 'kg']]]);
      let rows; do { rows = res.map(([n, un]) => ({n:`${n} (${un})`, un, u:[rnd(1, 6), rnd(1, 6)], amt:rnd(4, 30) * 5, kind:'cap'})); } while (rows[0].u[0] * rows[1].u[1] === rows[0].u[1] * rows[1].u[0]); const obj = {n:'Profit (₹)', u:[rnd(2, 12) * 5, rnd(2, 12) * 5]};
      return {q:`A firm makes ${px} (x) and ${py} (y). ${rows.map(w => `${w.n.replace(/ \(.*\)/, '')}: ${w.u[0]} ${w.un} per ${sx} and ${w.u[1]} ${w.un} per ${sy}, at most ${w.amt} ${w.un} available`).join('; ')}. Profit ₹${obj.u[0]} per ${sx} and ₹${obj.u[1]} per ${sy}. Formulate the LPP for maximum profit.`, tpl:T.lpp, p:{rows, obj, goal:'max', vars:[`x = number of ${px}`, `y = number of ${py}`]}}; }
    if (r < 0.6){ const [fx, fy] = pick([['Food P', 'Food Q'], ['F₁', 'F₂'], ['Mix A', 'Mix B']]), nut = shuffle(['Vitamin A', 'Vitamin B', 'Iron', 'Protein', 'Calcium']).slice(0, rnd(2, 3));
      const rows = nut.map(n => ({n, u:[rnd(1, 8), rnd(1, 8)], amt:rnd(4, 20) * 2, kind:'need'})), obj = {n:'Cost (₹)', u:[rnd(2, 12), rnd(2, 12)]};
      return {q:`One unit of ${fx} has ${rows.map(w => `${w.u[0]} units of ${w.n}`).join(', ')}; one unit of ${fy} has ${rows.map(w => `${w.u[1]} units of ${w.n}`).join(', ')}. At least ${rows.map(w => `${w.amt} units of ${w.n}`).join(', ')} are needed. ${fx} costs ₹${obj.u[0]} and ${fy} ₹${obj.u[1]} a unit. Formulate the least-cost LPP.`, tpl:T.lpp, p:{rows, obj, goal:'min', vars:[`x = units of ${fx}`, `y = units of ${fy}`]}}; }
    if (r < 0.8){ const L = rnd(3, 12) * 10, wx = rnd(2, 8) * 5, wy = rnd(1, 6) * 5, W = Math.round(L * (wx + wy) / 20) * 10, res = pick(['Water (units)', 'Fertiliser (kg)', 'Herbicide (L)']);
      const rows = [{n:'Land (ha)', u:[1, 1], amt:L, kind:'cap'}, {n:res, u:[wx, wy], amt:W, kind:'cap'}], obj = {n:'Profit (₹)', u:[rnd(5, 15) * 1000, rnd(5, 15) * 1000]};
      return {q:`A farm has ${L} hectares for crops X (x ha) and Y (y ha). ${res.replace(/ \(.*\)/, '')}: ${wx} per hectare of X and ${wy} per hectare of Y, at most ${W} in all. Profit ₹${obj.u[0]} and ₹${obj.u[1]} per hectare. Formulate the LPP for maximum profit.`, tpl:T.lpp, p:{rows, obj, goal:'max', vars:['x = hectares of crop X', 'y = hectares of crop Y']}}; }
    for (;;){ const D = [rnd(3, 9), rnd(3, 9), rnd(3, 9)], tot = D[0] + D[1] + D[2], s1 = rnd(Math.max(D[0], D[1]) + 1, tot - 2), s2 = tot - s1; if (s2 < 2 || D[0] + D[1] - s2 <= 0) continue;
      const Cm = [[rnd(5, 25), rnd(5, 25), rnd(5, 25)], [rnd(5, 25), rnd(5, 25), rnd(5, 25)]];
      return {q:`Warehouses P and Q hold ${s1} and ${s2} units; shops A, B, C need ${D.join(', ')}. Cost per unit (₹): P→A ${Cm[0][0]}, P→B ${Cm[0][1]}, P→C ${Cm[0][2]}; Q→A ${Cm[1][0]}, Q→B ${Cm[1][1]}, Q→C ${Cm[1][2]}. Let P send x to A and y to B. Formulate the least-cost LPP.`, tpl:T.lpp, p:{tr:{S:[s1, s2], D, C:Cm, src:['P', 'Q'], dst:['A', 'B', 'C']}, goal:'min'}}; } },
  graph(){ const r = Math.random();
    if (r < 0.35){ const c = iLine('<='); return {q:`Where does the line ${lin(c.a, c.b)} = ${c.c} meet the axes?`, tpl:T.icpt, p:{a:c.a, b:c.b, c:c.c}}; }
    if (r < 0.65) for (;;){ const a = pick([-3, -2, -1, 1, 2, 3, 4, 5]), b = pick([-3, -2, -1, 1, 2, 3, 4, 5]), c = rnd(-12, 30), op = pick(['<=', '>=']); if (c) return {q:`To graph ${ineqS(c_(a, b, op, c))}, do you shade towards O or away from O?`, tpl:T.side, p:{a, b, op, c}}; }
    for (;;){ const l1 = iLine('<='), l2 = iLine('<='), D = l1.a * l2.b - l2.a * l1.b; if (!D) continue; const x = (l1.c * l2.b - l2.c * l1.b) / D, y = (l1.a * l2.c - l2.a * l1.c) / D;
      if (isInt(x) && isInt(y) && x > 0 && y > 0) return {q:`Find the corner where ${lin(l1.a, l1.b)} = ${l1.c} meets ${lin(l2.a, l2.b)} = ${l2.c}.`, tpl:T.meet, p:{l1:{a:l1.a, b:l1.b, c:l1.c}, l2:{a:l2.a, b:l2.b, c:l2.c}}}; } },
  corner(){ const g = genLP(pick(['max2', 'max3', 'min2', 'min3', 'mix'])); return {q:`${lpq(g.cons, null)} ${ASKQ.corners}`, tpl:T.lp, p:Object.assign(g, {obj:null, ask:'corners'})}; },
  solve(){ const g = genLP(pick(['max2', 'max3', 'min2', 'min3', 'mix'])), ask = pick(['value', 'value', 'point']); return {q:`${lpq(g.cons, g.obj, g.sense)} ${ASKQ[ask]}`, tpl:T.lp, p:Object.assign(g, {ask})}; },
  special(){ const g = genLP(pick(['nomax', 'nomin', 'multi', 'multimin', 'empty'])); return {q:`${lpq(g.cons, g.obj, g.sense)} ${ASKQ.value}`, tpl:T.lp, p:Object.assign(g, {ask:'value'})}; },
  iso(){ const g = genLP(pick(['max2', 'max3', 'min2'])); return {q:`${lpq(g.cons, g.obj, g.sense)} Slide the iso-${g.sense === 'max' ? 'profit' : 'cost'} line ${lin(g.obj.a, g.obj.b)} = k: which point of the region does it touch last?`, tpl:T.lp, p:Object.assign(g, {ask:'point', iso:true})}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Which can be the objective function of an LPP?', opts:['Z = 5x − 3y', 'Z = 3x² + 2y', 'Z = 4xy', 'Z = √x + y'], a:0, why:'Only a first-degree (linear) expression is allowed.'},
 {q:'In an LPP, x ≥ 0 and y ≥ 0 are called:', opts:['non-negativity (trivial) constraints', 'the objective function', 'optimal conditions', 'feasible solutions'], a:0, why:'Quantities cannot be negative.'},
 {q:'The variables x and y of an LPP are called:', opts:['decision variables', 'constraints', 'parameters', 'corner points'], a:0, why:'They are the quantities we decide.'},
 {q:'Which is NOT one of the four assumptions of an LPP?', opts:['randomness of the data', 'certainty', 'divisibility', 'additivity'], a:0, why:'C-D-P-A: certainty, divisibility, proportionality, additivity. The data are assumed known and fixed.'},
 {q:'"At least 40 units of vitamin A are needed" gives a constraint with:', opts:['≥', '≤', '=', '>'], a:0, why:'At least / minimum ⇒ ≥.'},
 {q:'Diet problems usually have ___ constraints and a ___ feasible region.', opts:['≥; unbounded', '≤; bounded', '=; single-point', '≤; unbounded'], a:0, why:'Minimum needs give ≥, and more food is always allowed.'},
 {q:'If Z = ax + by has an optimal value on the feasible region, it occurs at:', opts:['a corner point', 'the centre of the region', 'the origin', 'any point of an axis'], a:0, why:'Theorem 1: the best is always at a corner.'},
 {q:'If the feasible region is bounded, Z has:', opts:['both a maximum and a minimum', 'only a maximum', 'only a minimum', 'perhaps neither'], a:0, why:'Theorem 2 (i).'},
 {q:'Corners (0, 0), (5, 0), (3, 4), (0, 5) of a bounded region. Max of Z = 4x + 3y:', opts:['24', '20', '15', '25'], a:0, why:'Z = 0, 20, 24, 15.'},
 {q:'2x + y ≥ 8, x + y ≥ 6, x, y ≥ 0 has corners (0, 8), (2, 4), (6, 0). Min of Z = 3x + 2y:', opts:['14', '16', '18', 'does not exist'], a:0, why:'Z = 16, 14, 18, and 3x + 2y = (2x + y) + (x + y) ≥ 14 everywhere, so the half-plane check passes.'},
 {q:'Z = px + qy (p, q > 0) has the same maximum at (3, 4) and (0, 5). Then:', opts:['q = 3p', 'p = q', 'p = 3q', 'q = 2p'], a:0, why:'3p + 4q = 5q.'},
 {q:'Which point does not lie in 2x + 3y − 12 ≤ 0?', opts:['(2, 3)', '(1, 2)', '(2, 1)', '(−3, 2)'], a:0, why:'4 + 9 − 12 = 1 > 0.'},
 {q:'The corner where x + 2y = 8 meets 3x + y = 9 is:', opts:['(2, 3)', '(3, 2)', '(4, 2)', '(1, 3.5)'], a:0, why:'y = 9 − 3x ⇒ x + 18 − 6x = 8 ⇒ x = 2, y = 3.'},
 {q:'Max of Z = x + y subject to x + 2y ≤ 8, 3x + y ≤ 9, x, y ≥ 0:', opts:['5', '4', '3', '8'], a:0, why:'Corners O, (3, 0), (2, 3), (0, 4) give 0, 3, 5, 4.'},
 {q:'Book Ex 6: max of Z = 5x + 3y with 3x + 5y ≤ 15, 5x + 2y ≤ 10:', opts:['235/19', '10', '9', '12'], a:0, why:'At B(20/19, 45/19): 100/19 + 135/19.'},
 {q:'Book Ex 13: min of Z = 18x + 10y with 4x + y ≥ 20, 2x + 3y ≥ 30:', opts:['134 at (3, 8)', '200 at (0, 20)', '270 at (15, 0)', 'no minimum'], a:0, why:'Corner values 200, 134, 270; the region is unbounded but Z rises in every direction it runs off.'},
 {q:'Book Ex 9: maximise Z = 6x + y with 2x + y ≥ 3, y − x ≥ 0, x, y ≥ 0.', opts:['Z has no maximum', '7 at (1, 1)', '3 at (0, 3)', '22 at (3, 4)'], a:0, why:'Unbounded region; (3, 4) is feasible and gives 22 > 7, and Z grows without limit along y = x.'},
 {q:'Book Ex 10: x − y ≤ −1 together with x ≥ y gives:', opts:['an empty feasible region', 'an unbounded region', 'Z = 0 at O', 'infinitely many optima'], a:0, why:'y ≥ x + 1 and y ≤ x cannot both hold.'},
 {q:'Book Ex 7: Z = 2x + 4y is 10 at A(0, 2.5) and at B(3, 1), both corners of the bounded region (max). So:', opts:['every point of AB is optimal', 'there is no maximum', 'only A is optimal', 'only B is optimal'], a:0, why:'On AB, x + 2y = 5, so Z = 2(x + 2y) = 10.'},
 {q:'On an unbounded region the smallest corner value of Z is m. It is the minimum if:', opts:['ax + by &lt; m has no point in common with the region', 'ax + by > m has no point in common with the region', 'the line ax + by = m passes through O', 'the region contains O'], a:0, why:'The open half-plane of smaller values must miss the region.'},
 {q:'Book Ex 4 (transport): with x = P→A and y = P→B the cost simplifies to:', opts:['x − 7y + 190', '21x − 7y + 90', 'x + 7y + 190', '16x + 10y'], a:0, why:'Q sends 5 − x to A; 21x − 7y + 90 comes from the book\'s misprint 10(x − 5).'},
 {q:'To graph y − x ≥ 0, the test point should be:', opts:['(1, 0) or (0, 1), since the line passes through O', '(0, 0)', 'any point on the line', 'no test is needed'], a:0, why:'O lies ON y = x, so it cannot decide the side.'},
 {q:'Min of Z = 2x + y subject to x + y ≥ 4, x + 3y ≥ 6, x, y ≥ 0:', opts:['4 at (0, 4)', '7 at (3, 1)', '12 at (6, 0)', 'no minimum'], a:0, why:'Corner values 4, 7, 12; Z rises along (1, 0) and (0, 1), so 4 is the minimum.'},
 {type:'Assertion–Reason', q:'<b>A:</b> On an unbounded feasible region, the largest corner value of Z is always the maximum. <b>R:</b> On an unbounded region a maximum may not exist.', opts:AR, a:3, why:'Ex 9: largest corner value 7, but Z has no maximum.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For min Z = x + 2y with 2x + y ≥ 3, x + 2y ≥ 6, x, y ≥ 0, the minimum occurs at infinitely many points. <b>R:</b> If the optimum occurs at two corners, it occurs at every point of the segment joining them.', opts:AR, a:0, why:'Z = 6 at (6, 0) and (0, 3) (Example 8).'},
 {type:'Assertion–Reason', q:'<b>A:</b> The region x + y ≥ 4, x, y ≥ 0 is unbounded. <b>R:</b> A region that cannot be enclosed in a circle is unbounded.', opts:AR, a:0, why:'It goes on for ever up and to the right.'},
 {type:'Assertion–Reason', q:'<b>A:</b> In an LPP the profit from x units is taken as px for a fixed p. <b>R:</b> An LPP assumes proportionality.', opts:AR, a:0, why:'Proportionality is exactly why profit = p × x.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Max Z = 5x + 4y with x − 2y ≤ 1, x + 2y ≤ 6, x − y ≥ 3, x, y ≥ 0 has no solution. <b>R:</b> Its feasible region is unbounded.', opts:AR, a:2, why:'No solution is right, but the region is EMPTY, not unbounded (the book key slips here).'},
 {type:'Assertion–Reason', q:'<b>A:</b> (8, 6) gives the minimum of Z = 4x − 2y subject to x + y ≤ 14, 2x + y ≤ 24, 3x + 2y ≥ 14, x, y ≥ 0. <b>R:</b> (8, 6) is a feasible point.', opts:AR, a:3, why:'(8, 6) is feasible but not a corner; Z(8, 6) = 20, while Z(0, 14) = −28 (the book key slips here).'},
 {type:'Case study', q:'Bakery: cake A needs 200 g flour and 25 g fat, cake B 100 g flour and 50 g fat; 5 kg flour is available. The flour constraint is:', opts:['2x + y ≤ 50', '200x + 100y ≥ 5', 'x + 2y ≤ 50', '2x + y ≤ 5'], a:0, why:'Work in grams: 200x + 100y ≤ 5000 ⇒ 2x + y ≤ 50.'},
 {type:'Case study', q:'Bakery (fat 1 kg ⇒ x + 2y ≤ 40, flour 2x + y ≤ 50). The corner points are:', opts:['(0, 0), (25, 0), (20, 10), (0, 20)', '(0, 0), (40, 0), (20, 10), (0, 50)', '(0, 0), (25, 0), (0, 50)', '(20, 10) only'], a:0, why:'Axis points of the tighter lines, and 2x + y = 50, x + 2y = 40 ⇒ (20, 10).'},
 {type:'Case study', q:'Bakery: profit ₹40 on A and ₹30 on B. The maximum profit is:', opts:['₹1,100', '₹1,000', '₹600', '₹1,300'], a:0, why:'Z = 0, 1,000, 1,100, 600.'},
 {type:'Case study', q:'Bakery: if the profit on B rises to ₹80 (A stays ₹40), the maximum profit:', opts:['is ₹1,600 at (0, 20), (20, 10) and every point between', 'is ₹1,600 at (20, 10) only', 'does not exist', 'is ₹2,000'], a:0, why:'40x + 80y = 40(x + 2y) is parallel to the fat line x + 2y = 40.'},
 {type:'Case study', q:'Riya: max Z = x + 2y, x + y ≥ 3, x ≤ 4, x, y ≥ 0. Her corner values are 3, 4, 6. Correct conclusion:', opts:['Z has no maximum', 'max Z = 6', 'max Z = 4', 'max Z = 3'], a:0, why:'y has no upper limit: (0, 10) gives 20 > 6.'},
 {q:'Book Q6(ii): minimise Z = 5x − 2y subject to 2x + 3y ≥ 1, x, y ≥ 0.', opts:['no minimum: Z falls without limit up the y-axis', '−2/3 at (0, 1/3)', '5/2 at (1/2, 0)', '0 at O'], a:0, why:'(0, 1) gives −2 &lt; −2/3; along the y-axis Z = −2y (the book key gives −2/3).'},
 {q:'(Book extra) The iso-profit lines of Z = 15x + 10y are:', opts:['parallel lines 15x + 10y = k', 'lines through the origin', 'perpendicular lines', 'circles round O'], a:0, why:'Changing k shifts the line without turning it. Not in the 2026-27 exam.'},
 {q:'(Book extra) For a MINIMUM by the iso-cost method, slide the line:', opts:['towards O, to the last point still touching the region', 'away from O as far as possible', 'at right angles to itself', 'it does not move'], a:0, why:'Smaller k ⇒ nearer O. Not in the 2026-27 exam.'},
];

/* ---------- which-case trainer ---------- */
const WOPTS = ['Constraint with ≤', 'Constraint with ≥', 'Objective: maximise', 'Objective: minimise', 'Bounded: max and min at corners', 'Unbounded: do the half-plane check', 'Multiple optima (a whole edge)', 'Empty region: no solution'];
const WITEMS = [
 ['"At most 20 items fit in the shop."', 0, 'At most / available ⇒ ≤.'], ['"The diet must give at least 40 units of vitamin A."', 1, 'At least / minimum ⇒ ≥.'], ['"Find the plan that earns the most profit."', 2, 'Profit ⇒ maximise.'],
 ['"Ship the bricks at the least transport cost."', 3, 'Cost ⇒ minimise.'], ['Corner table on a closed polygon: 0, 9, 235/19, 10.', 4, 'Bounded: the best corner value is the answer.'], ['Region above x + 3y = 3 and x + y = 2; asked the minimum.', 5, 'A region of ≥ constraints runs on for ever: check the half-plane.'],
 ['Z = 10 at A(0, 2.5) and at B(3, 1), two neighbouring corners (max).', 6, 'Tie at adjacent corners ⇒ the whole edge AB.'], ['y ≥ x + 1 and y ≤ x.', 7, 'Parallel lines, half-planes facing away ⇒ empty.'], ['"Machine B can run for no more than 30 hours."', 0, 'No more than ⇒ ≤.'],
 ['"Not less than 1,500 pieces must be inspected."', 1, 'Not less than ⇒ ≥.'], ['Unbounded region, largest corner value 7: is 7 the maximum?', 5, 'Only if 6x + y > 7 misses the region.'], ['Objective 40x + 80y is parallel to the edge x + 2y = 40 where the max is.', 6, 'Z is constant along that edge.'],
 ['x + y ≤ 2 and x + y ≥ 5.', 7, 'No point can satisfy both.'], ['"The budget cannot exceed ₹5,760."', 0, 'Cannot exceed ⇒ ≤.'], ['"Minimum requirement: 100 units of nutrient Z."', 1, 'Minimum requirement ⇒ ≥.'],
 ['Allocate land to two crops for the largest revenue.', 2, 'Largest revenue ⇒ maximise.'], ['Hire inspectors so that the daily inspection bill is smallest.', 3, 'Smallest bill ⇒ minimise.'], ['All constraints are ≤ with positive coefficients, plus x, y ≥ 0.', 4, 'The region is a closed polygon next to O.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ---------- formulation drill: words → inequality ---------- */
const FD = [
 ['At most 20 items fit in the shop (x fans, y machines).', ['x + y ≤ 20', 'x + y ≥ 20', 'x + y = 20', 'x ≤ 20 and y ≤ 20 only'], 'Total items ≤ space.'],
 ['A chair needs 2 h and a table 5 h on machine A; A runs 16 h a day.', ['2x + 5y ≤ 16', '2x + 5y ≥ 16', '5x + 2y ≤ 16', '2x + 5y = 16'], 'Hours used ≤ hours available.'],
 ['Food I has 10 units of calcium per lb, Food II has 4; at least 20 units are needed.', ['10x + 4y ≥ 20', '10x + 4y ≤ 20', '4x + 10y ≥ 20', '10x + 4y = 20'], 'At least ⇒ ≥; per-unit amounts go with their own variable.'],
 ['The number of shirts (x) must be at least twice the number of trousers (y).', ['x ≥ 2y', '2x ≥ y', 'x ≤ 2y', 'x + y ≥ 2'], 'x is "at least" 2 × y.'],
 ['Herbicide 20 L per ha of X and 10 L per ha of Y; no more than 800 L.', ['2x + y ≤ 80', '2x + y ≥ 80', 'x + 2y ≤ 80', '20x + 10y ≥ 800'], '20x + 10y ≤ 800, divided by 10.'],
 ['At least 1,500 pieces a day; a grade I inspector checks 160 a day, grade II 112.', ['160x + 112y ≥ 1500', '160x + 112y ≤ 1500', '20x + 14y ≥ 1500', '112x + 160y ≥ 1500'], 'Pieces a day (8 h × hourly rate), at least 1,500.'],
 ['Only 10 grade I inspectors are available.', ['x ≤ 10', 'x ≥ 10', 'x = 10', 'x + y ≤ 10'], 'You cannot employ more than you have.'],
 ['Depot A holds 30 (thousand) bricks and sends x to P and y to Q; the rest goes to R.', ['x + y ≤ 30', 'x + y ≥ 30', 'x ≤ 30 and y ≤ 30 only', 'x + y = 30'], 'R gets 30 − x − y, which must be ≥ 0.'],
 ['Profit ₹22 per fan and ₹18 per sewing machine.', ['Max Z = 22x + 18y', 'Min Z = 22x + 18y', 'Max Z = 18x + 22y', 'Z = 22x + 18y ≤ 40'], 'Profit is maximised; each rate goes with its own variable.'],
 ['Cost ₹20 a unit of A and ₹40 a unit of B — find the cheapest plan.', ['Min Z = 20x + 40y', 'Max Z = 20x + 40y', 'Min Z = 40x + 20y', 'Min Z = 60(x + y)'], 'Cost is minimised.'],
 ['No more than 3 times as many x as y.', ['x ≤ 3y', 'y ≤ 3x', 'x ≥ 3y', '3x ≤ y'], 'x is at most 3 × y.'],
 ['A firm cannot make a negative number of tables (y).', ['y ≥ 0', 'y > 0', 'y ≤ 0', 'y ≥ 1'], 'Non-negativity: zero is allowed.'],
];
let FI = 0, FS = {right:0, done:0}, FO = [], FOPT = [];

/* ---------- word problems for the Formulate tab ---------- */
const SCEN = [
 {name:'Book Ex 1 · chairs and tables', story:'A chair needs 2 h on machine A and 6 h on machine B; a table needs 5 h on A and none on B. A is available 16 h a day, B 30 h. Profit ₹2 per chair and ₹10 per table.', vx:'chairs', vy:'tables', rows:[['Machine A (h)', 2, 5, 16, 'cap', '"available"'], ['Machine B (h)', 6, 0, 30, 'cap', '"available"']], obj:['Profit (₹)', 2, 10], goal:'max', why:'profit'},
 {name:'Book Ex 2 · gadgets', story:'Gadget A needs 10 man-hours in the foundry and 5 in the machine shop; gadget B needs 6 and 4. Weekly capacity: foundry 1,000, machine shop 600. Profit ₹30 on A and ₹20 on B.', vx:'gadgets A', vy:'gadgets B', rows:[['Foundry (man-h)', 10, 6, 1000, 'cap', '"capacity"'], ['Machine shop (man-h)', 5, 4, 600, 'cap', '"capacity"']], obj:['Profit (₹)', 30, 20], goal:'max', why:'profit'},
 {name:'Book Ex 3 · pig feed (diet)', story:'Product A has 36, 3 and 20 units of nutrients X, Y, Z; product B has 6, 12 and 10. The minimum requirement is 108, 36 and 100 units. A costs ₹20 and B ₹40 a unit.', vx:'units of A', vy:'units of B', rows:[['Nutrient X', 36, 6, 108, 'need', '"minimum requirement"'], ['Nutrient Y', 3, 12, 36, 'need', '"minimum requirement"'], ['Nutrient Z', 20, 10, 100, 'need', '"minimum requirement"']], obj:['Cost (₹)', 20, 40], goal:'min', why:'cost'},
 {name:'Q1 · calcium, protein, calories', story:'Per lb: Food I has calcium 10, protein 5, calories 2 (₹0.60); Food II has 4, 5, 6 (₹1.00). Daily minimum: 20, 20, 13.', vx:'lb of Food I', vy:'lb of Food II', rows:[['Calcium', 10, 4, 20, 'need', '"minimum daily requirement"'], ['Protein', 5, 5, 20, 'need', '"minimum"'], ['Calories', 2, 6, 13, 'need', '"minimum"']], obj:['Price (₹)', 0.6, 1], goal:'min', why:'least cost'},
 {name:'Q2 · vitamins A and B', story:'F₁ has 2 units of vitamin A and 3 of B (₹5 a unit); F₂ has 4 of A and 2 of B (₹2.50). At least 40 units of A and 50 of B a day.', vx:'units of F₁', vy:'units of F₂', rows:[['Vitamin A', 2, 4, 40, 'need', '"minimum daily requirement"'], ['Vitamin B', 3, 2, 50, 'need', '"minimum"']], obj:['Cost (₹)', 5, 2.5], goal:'min', why:'least cost'},
 {name:'Q4 · crops and herbicide', story:'50 hectares for crops X and Y; profit ₹10,500 and ₹9,000 per hectare; herbicide 20 L and 10 L per hectare, no more than 800 L in all.', vx:'ha of X', vy:'ha of Y', rows:[['Land (ha)', 1, 1, 50, 'cap', '"has 50 hectares"'], ['Herbicide (L)', 20, 10, 800, 'cap', '"no more than"']], obj:['Profit (₹)', 10500, 9000], goal:'max', why:'profit'},
 {name:'Rajat · fans and sewing machines', story:'Rajat has ₹57,600 and room for at most 20 items. A table-fan costs ₹360 (profit ₹22), a sewing machine ₹240 (profit ₹18).', vx:'table-fans', vy:'sewing machines', rows:[['Space (items)', 1, 1, 20, 'cap', '"at most 20"'], ['Money (₹)', 360, 240, 57600, 'cap', '"has ₹57,600 to invest"']], obj:['Profit (₹)', 22, 18], goal:'max', why:'profit'},
 {name:'Bakery (case study)', story:'Cake A needs 200 g flour and 25 g fat; cake B 100 g flour and 50 g fat. There are 5 kg of flour and 1 kg of fat (work in grams!). Profit ₹40 on A, ₹30 on B.', vx:'cakes A', vy:'cakes B', rows:[['Flour (g)', 200, 100, 5000, 'cap', '"there are 5 kg"'], ['Fat (g)', 25, 50, 1000, 'cap', '"there is 1 kg"']], obj:['Profit (₹)', 40, 30], goal:'max', why:'profit'},
];
const scCons = s => s.rows.map(r => c_(r[1], r[2], r[4] === 'need' ? '>=' : '<=', r[3]));

/* ---------- shared LP state for the Region / Optimise / Extras tabs ---------- */
const LPS = {cons:[], obj:o_(5, 3), sense:'max', name:''};
function loadLP(cons, obj, sense, name){ LPS.cons = [0, 1, 2, 3].map(i => cons[i] ? Object.assign({on:true}, cons[i]) : {a:1, b:1, op:'<=', c:10, on:false}); LPS.obj = o_(obj.a, obj.b, obj.k || 0); LPS.sense = sense; LPS.name = name || ''; }
loadLP(E6, o_(5, 3), 'max', 'Book Ex 6');
const PRE = [['Ex 6', E6, o_(5, 3), 'max'], ['Ex 7', E7, o_(2, 4), 'max'], ['Ex 8', E8, o_(1, 2), 'min'], ['Ex 9', E9, o_(6, 1), 'max'], ['Ex 10', E10, o_(1, 1), 'max'], ['Ex 11', E11, o_(3, 5), 'min'], ['Ex 12', E12, o_(15, 10), 'max'], ['Ex 13', E13, o_(18, 10), 'min'],
  ['Q6(i)', Q6[0], o_(3, 2), 'max'], ['Q6(ii)', Q6[1], o_(5, -2), 'min'], ['Q6(iii)', Q6[2], o_(-1, 2), 'min'], ['Q6(iv)', Q6[3], o_(-1, 2), 'max'], ['Q6(v)', Q6[4], o_(5, 4), 'max'], ['Q7', Q7, o_(4, -2), 'min'], ['Q8', Q8, o_(3, 9), 'max'],
  ['Ex 3 diet', EX3, o_(20, 40), 'min'], ['Ex 4 transport', EX4, o_(1, -7, 190), 'min'], ['Q3 bricks', CQ3, o_(30, -30, 1800), 'min'], ['Bakery', BAK, o_(40, 30), 'max']];
const activeSlots = () => LPS.cons.map((c, i) => [c, i]).filter(([c]) => c.on && (Math.abs(c.a) > EPS || Math.abs(c.b) > EPS) && isFinite(c.a) && isFinite(c.b) && isFinite(c.c));
const activeCons = () => activeSlots().map(([c]) => c_(c.a, c.b, c.op, c.c));
const activeCols = () => activeSlots().map(([, i]) => LCOL[i]);
const consEd = () => `<div>${LPS.cons.map((c, i) => `<div class="lprow"><label><input type="checkbox" data-on="${i}" ${c.on ? 'checked' : ''}> <span class="tag" style="color:${LCOL[i]}">L${i + 1}</span></label><input type="number" step="any" data-k="a" data-i="${i}" value="${c.a}" aria-label="L${i + 1} x coefficient">x +<input type="number" step="any" data-k="b" data-i="${i}" value="${c.b}" aria-label="L${i + 1} y coefficient">y<select data-k="op" data-i="${i}" aria-label="L${i + 1} sign"><option value="<=" ${c.op === '<=' ? 'selected' : ''}>≤</option><option value=">=" ${c.op === '>=' ? 'selected' : ''}>≥</option></select><input type="number" step="any" data-k="c" data-i="${i}" value="${c.c}" aria-label="L${i + 1} right side"></div>`).join('')}<p class="note">… and x ≥ 0, y ≥ 0. Tick a row to use it (up to 4 constraints). Type −0.5 or 0.6 for decimals.</p></div>`;
const preBtns = () => `<div class="actions"><span class="lbl">Book problems:</span>${PRE.map((p, k) => `<button class="btn small" data-pre="${k}">${p[0]}</button>`).join('')}</div>`;
function bindEd(redraw){
  $$('[data-on]').forEach(b => b.onchange = () => { LPS.cons[+b.dataset.on].on = b.checked; redraw(); });
  $$('.lprow [data-k]').forEach(el => el.oninput = () => { const c = LPS.cons[+el.dataset.i], k = el.dataset.k; if (k === 'op') c.op = el.value; else { const v = parseFloat(el.value); if (isFinite(v)) c[k] = v; } if (!c.on){ c.on = true; $(`[data-on="${el.dataset.i}"]`).checked = true; } redraw(); });
  $$('[data-pre]').forEach(b => b.onclick = () => { const p = PRE[+b.dataset.pre]; loadLP(p[1], p[2], p[3], p[0]); go(LAB.tab); });
}

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" step="any" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const val = (id, d = 0) => { const v = parseFloat($('#' + id).value); return isFinite(v) ? v : d; };

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 10 · Unit VIII Linear Programming · 8 marks</div>
  <h2>Linear programming: the best plan inside the limits</h2>
  <p class="big-idea"><b>The big idea:</b> when money, machine hours or nutrients are limited, every possible plan is a point (x, y) and the limits cut the plane down to a <b>feasible region</b>. Profit or cost Z = ax + by is linear, so moving along any edge it only rises or falls — the <b>best plan is always at a corner</b>. Graph → shade → corners → table of Z → pick (and on an open region, check the half-plane).</p>
  <div class="map">
   <button class="mapcard" data-go="form"><span class="q">Formulate</span><span class="t">Word problem → data table → variables, objective, constraints. Signs drill and a transport builder.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="graph"><span class="q">Graph a constraint</span><span class="t">Intercepts, the boundary line, the test point O and the side to shade.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="region"><span class="q">Feasible region</span><span class="t">Up to four constraints: the region is drawn, every corner is found and solved; test any point.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="opt"><span class="q">Optimise</span><span class="t">Corner table of Z, the optimum ringed, the half-plane check for open regions, multiple optima.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">Iso-profit / iso-cost line: slide it across the region — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which case?</span><span class="t">≤ or ≥, max or min, bounded, unbounded, many optima or empty — spot it fast.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} questions: every book example and exercise (and their solutions) + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Build an LPP in <b>Formulate</b>, press <b>Solve it on the graph</b>, and read the corner table in <b>Optimise</b>.</li><li>Every topic tab has a <b>Watch it</b> animation (▶ Play or drag the slider), an <b>Examples</b> dropdown that loads book, commerce and exam-style questions into the picture (and into the tab's own tool) with a step-by-step solution, and <b>Commerce in action</b> cards.</li><li>In Worked examples, try first; reveal one step at a time only when stuck. Then press <b>+ random problem</b> until five in a row are right.</li><li>Answer formats: optimum <code>8 at (2, 1)</code> or <code>Max Z = 235/19 at x = 20/19, y = 45/19</code>; no optimum <code>no maximum</code> / <code>no feasible region</code>; corner points <code>(0, 0), (2, 0), (2, 1)</code>; an LPP <code>Max Z = 2x + 10y; 2x + 5y &lt;= 16; x &lt;= 5</code> (any equivalent form is accepted).</li><li>Take the quiz; read every reason.</li></ol>
  <p class="note">2026-27 syllabus, Unit VIII: terms, formulation (up to 3 non-trivial constraints; manufacturing, diet, transport-type), graphical solution by the corner-point method, feasible / infeasible, bounded / unbounded regions, optimal feasible solution. The iso-profit / iso-cost line method is in the book only ${NOT}.</p></section>`;

/* ----- formulate ----- */
RD.form = () => `
 <section class="panel"><h2>Word problem → LPP</h2>
  <p class="big-idea"><b>Big idea:</b> put the data in a table — <b>one row per resource, one column per variable</b>. Each row becomes one constraint (use per unit × quantity, added up), the price/profit row becomes Z, and x ≥ 0, y ≥ 0 finish it. "At most / available" ⇒ ≤; "at least / minimum" ⇒ ≥.</p>
  <div class="ctrl"><label>Problem <select id="fmS">${SCEN.map((s, k) => `<option value="${k}">${s.name}</option>`).join('')}</select></label></div>
  <p id="fmStory" class="why"></p><div id="fmTable"></div>
  <div class="actions"><button class="btn primary" id="fmChk">Check my choices</button><button class="btn" id="fmShow">Show the LPP</button><button class="btn" id="fmSolve">Solve it on the graph →</button></div><div id="fmOut"></div></section>
 <section class="panel"><h2>Transportation problem builder</h2>
  <p class="big-idea">Two sources, three destinations, supply = demand. Let the first source send <b>x</b> to the first destination and <b>y</b> to the second; every other cell is "what is left", and <b>every cell ≥ 0</b> gives the constraints.</p>
  <div class="ctrl"><label>Supply P ${nIn('trS1', 8, 64)}</label><label>Q ${nIn('trS2', 6, 64)}</label><label>Demand A ${nIn('trD1', 5, 64)}</label><label>B ${nIn('trD2', 5, 64)}</label><label>C ${nIn('trD3', 4, 64)}</label></div>
  <div class="ctrl"><span class="lbl">Cost per unit</span><label>P→A ${nIn('trC00', 16, 60)}</label><label>P→B ${nIn('trC01', 10, 60)}</label><label>P→C ${nIn('trC02', 15, 60)}</label></div>
  <div class="ctrl"><span class="lbl" style="visibility:hidden">Cost per unit</span><label>Q→A ${nIn('trC10', 10, 60)}</label><label>Q→B ${nIn('trC11', 12, 60)}</label><label>Q→C ${nIn('trC12', 10, 60)}</label></div>
  <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-tr="8,6,5,5,4,16,10,15,10,12,10">Ex 4 factories</button><button class="btn small" data-tr="30,20,15,20,15,40,20,30,20,60,40">Q3 bricks (thousands)</button><button class="btn small" id="trSolve">Solve it on the graph →</button></div>
  <div id="trOut"></div></section>
 <section class="panel"><h2>Which constraint? Words → inequality</h2><p class="lede">x and y are the two decision variables in each line. Pick the correct translation.</p><div id="fdBox"></div></section>`;
function fdRender(){
  const box = $('#fdBox'); if (!box) return;
  if (FI >= FO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${FS.right}/${FS.done}.</b></div><div class="actions"><button class="btn primary" id="fdAgain">Again</button></div>`; $('#fdAgain').onclick = () => { FO = shuffle(FD.map((_, k) => k)); FI = 0; FS = {right:0, done:0}; fdRender(); }; return; }
  const [q, opts] = FD[FO[FI]]; FOPT = shuffle(opts.map((_, k) => k));
  box.innerHTML = `<div class="actions"><span class="badge">${FI + 1} / ${FD.length}</span><span class="badge ok">Correct: ${FS.right}</span></div><p style="font-size:17px">${q}</p><div class="actions">${FOPT.map(k => `<button class="btn fdo" data-k="${k}">${opts[k]}</button>`).join('')}</div><div id="fdWhy"></div>`;
  $$('.fdo', box).forEach(b => b.onclick = () => { if ($('#fdWhy').innerHTML) return; const k = +b.dataset.k, why = FD[FO[FI]][2]; FS.done++;
    if (k === 0){ FS.right++; b.classList.add('sel'); } else { b.style.borderColor = 'var(--neg)'; $('.fdo[data-k="0"]', box).classList.add('sel'); }
    $('#fdWhy').innerHTML = `<div class="${k === 0 ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === 0 ? 'Right!' : `It's ${opts[0]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="fdNext">Next</button></div>`;
    $('#fdNext').onclick = () => { FI++; fdRender(); }; });
}
AD.form = () => {
  const sc = () => SCEN[+$('#fmS').value];
  const draw = () => { const s = sc(); $('#fmStory').innerHTML = `${s.story} <b>Let x = ${s.vx}, y = ${s.vy}.</b>`; $('#fmOut').innerHTML = '';
    $('#fmTable').innerHTML = `<div class="tablewrap"><table class="fm"><thead><tr><th class="txt">Row</th><th>per x</th><th>per y</th><th>amount</th><th>sign</th></tr></thead><tbody>${s.rows.map((r, i) => `<tr><td class="txt">${r[0]}</td><td>${cs(r[1])}</td><td>${cs(r[2])}</td><td>${cs(r[3])}</td><td><select id="fmR${i}" aria-label="sign for ${r[0]}"><option value="">?</option><option value="cap">≤</option><option value="need">≥</option><option value="eq">=</option></select> <span id="fmM${i}"></span></td></tr>`).join('')}<tr><td class="txt">${s.obj[0]}</td><td>${cs(s.obj[1])}</td><td>${cs(s.obj[2])}</td><td></td><td><select id="fmG" aria-label="maximise or minimise"><option value="">?</option><option value="max">Maximise</option><option value="min">Minimise</option></select> <span id="fmMG"></span></td></tr></tbody></table></div>`; };
  $('#fmS').onchange = draw; draw();
  const lpOf = s => { const cons = scCons(s); return `${s.goal === 'max' ? 'Maximise' : 'Minimise'} Z = ${lin(s.obj[1], s.obj[2])} subject to ${cons.map(c => ineqS(simp(c))).join(', ')}, x ≥ 0, y ≥ 0`; };
  $('#fmChk').onclick = () => { const s = sc(); let ok = 0;
    s.rows.forEach((r, i) => { const v = $('#fmR' + i).value, good = v === r[4]; if (good) ok++; $('#fmM' + i).innerHTML = v ? (good ? '<span class="okT">✓</span>' : `<span class="noT">✗ ${r[5]} ⇒ ${r[4] === 'need' ? '≥' : '≤'}</span>`) : '<span class="noT">choose</span>'; });
    const g = $('#fmG').value, gg = g === s.goal; if (gg) ok++; $('#fmMG').innerHTML = g ? (gg ? '<span class="okT">✓</span>' : `<span class="noT">✗ ${s.why} ⇒ ${s.goal === 'max' ? 'maximise' : 'minimise'}</span>`) : '<span class="noT">choose</span>';
    $('#fmOut').innerHTML = ok === s.rows.length + 1 ? `<p class="tip"><b>All right!</b> ${lpOf(s)}.</p>` : `<p class="trap">${ok} of ${s.rows.length + 1} right. Read the key words again: "available / at most / no more than" ⇒ ≤; "at least / minimum requirement" ⇒ ≥.</p>`; };
  $('#fmShow').onclick = () => { const s = sc(), cons = scCons(s);
    $('#fmOut').innerHTML = steps([`Decision variables: x = ${s.vx}, y = ${s.vy}; x ≥ 0, y ≥ 0.`, ...s.rows.map((r, i) => `${r[0]}: ${r[5]} ⇒ ${ineqS(cons[i])}${simpS(cons[i])}`), `${s.obj[0].replace(/ \(.*\)/, '')}: Z = ${lin(s.obj[1], s.obj[2])} — ${s.why} ⇒ ${s.goal === 'max' ? 'maximise' : 'minimise'}`, `<b>${lpOf(s)}</b>`]); };
  $('#fmSolve').onclick = () => { const s = sc(); loadLP(scCons(s).map(simp), o_(s.obj[1], s.obj[2]), s.goal, s.name); go('opt'); };
  const trData = () => ({S:[val('trS1'), val('trS2')], D:[val('trD1'), val('trD2'), val('trD3')], C:[[val('trC00'), val('trC01'), val('trC02')], [val('trC10'), val('trC11'), val('trC12')]], src:['P', 'Q'], dst:['A', 'B', 'C']});
  const tr = () => { const t = trData(), sup = t.S[0] + t.S[1], dem = t.D[0] + t.D[1] + t.D[2];
    if (Math.abs(sup - dem) > EPS){ $('#trOut').innerHTML = `<p class="trap">Supply ${sup} ≠ demand ${dem}. This builder needs a balanced problem (supply = demand).</p>`; return; }
    const L = trLPP(t); $('#trOut').innerHTML = steps([...L.steps, `<b>Minimise Z = ${objS(L.obj)} subject to ${L.cons.map(ineqS).join(', ')}, x ≥ 0, y ≥ 0</b>`]); };
  $$('[id^="trS"], [id^="trD"], [id^="trC"]').forEach(el => { if (el.tagName === 'INPUT') el.oninput = tr; });
  $$('[data-tr]').forEach(b => b.onclick = () => { const v = b.dataset.tr.split(','); ['trS1', 'trS2', 'trD1', 'trD2', 'trD3', 'trC00', 'trC01', 'trC02', 'trC10', 'trC11', 'trC12'].forEach((id, i) => $('#' + id).value = v[i]); tr(); }); tr();
  $('#trSolve').onclick = () => { const t = trData(); if (Math.abs(t.S[0] + t.S[1] - t.D[0] - t.D[1] - t.D[2]) > EPS) return; const L = trLPP(t); loadLP(L.cons, L.obj, 'min', 'Transport'); go('opt'); };
  FO = shuffle(FD.map((_, k) => k)); FI = 0; FS = {right:0, done:0}; fdRender();
};

/* ----- graph one constraint ----- */
const GPRE = [[2, 3, '<=', 12], [3, 5, '<=', 15], [6, 1, '>=', 18], [-1, 1, '>=', 0], [1, 0, '<=', 5], [0, 5, '<=', 200], [-2, 1, '<=', 1], [1, -1, '<=', -1]];
let SD = {right:0, done:0, cur:null};
RD.graph = () => `
 <section class="panel"><h2>Graph one linear inequality</h2>
  <p class="big-idea"><b>Big idea:</b> the line ax + by = c cuts the plane into two half-planes; ax + by ≤ c is one of them. Draw the line through its intercepts, then <b>test a point not on it</b> (usually O): if the test point makes the inequality true, shade its side.</p>
  <div class="ctrl"><span class="lprow">${nIn('gA', 2, 64)}x +${nIn('gB', 3, 64)}y <select id="gOp"><option value="<=">≤</option><option value=">=">≥</option></select>${nIn('gC', 12, 80)}</span><label><input type="checkbox" id="gQ" checked> with x ≥ 0, y ≥ 0</label></div>
  <div class="actions"><span class="lbl">Try:</span>${GPRE.map((p, k) => `<button class="btn small" data-gp="${k}">${ineqS(c_(...p))}</button>`).join('')}</div>
  <div class="grid2"><div id="gPlot"></div><div id="gOut"></div></div></section>
 <section class="panel"><h2>Quick drill: towards O or away from O?</h2><div id="sdBox"></div></section>`;
AD.graph = () => {
  const draw = () => { const c = c_(val('gA'), val('gB'), $('#gOp').value, val('gC')), quad = $('#gQ').checked;
    if (Math.abs(c.a) < EPS && Math.abs(c.b) < EPS){ $('#gPlot').innerHTML = ''; $('#gOut').innerHTML = '<p class="trap">a and b cannot both be 0.</p>'; return; }
    const ext = Math.max(2, ...[Math.abs(c.a) > EPS ? Math.abs(c.c / c.a) : 0, Math.abs(c.b) > EPS ? Math.abs(c.c / c.b) : 0]) * 1.3, X1 = niceUp(ext), [tx, ty] = testPt(c), ok = satisfies(c, tx, ty);
    const R = {pts:[], empty:false, bounded:true, kind:'x'};
    $('#gPlot').innerHTML = lpPlot([c], R, {view:[X1, X1], x0:quad ? 0 : -X1, y0:quad ? 0 : -X1, quad, noCorners:true, marks:[{x:tx, y:ty, lab:`test (${tx}, ${ty}) ${ok ? '✓' : '✗'}`, col:ok ? 'var(--pos)' : 'var(--neg)'}], aria:'half-plane'}) + lpLegend([c], LCOL, '<span><i style="border-color:var(--pos)"></i>test point</span>');
    const v = r9(c.a * tx + c.b * ty);
    $('#gOut').innerHTML = steps([`Boundary line: ${lin(c.a, c.b)} = ${cs(c.c)} ${twoPts(c)}. It is drawn solid because ${OPS[c.op]} includes the line itself.`,
      Math.abs(c.c) > EPS ? 'The line does not pass through O, so use O(0, 0) as the test point.' : `The line passes through O, so O cannot decide the side — use (${tx}, ${ty}) instead.`,
      `Put (${tx}, ${ty}) in ${ineqS(c)}: ${cs(v)} ${OPS[c.op]} ${cs(c.c)} is <b>${ok ? 'true' : 'false'}</b>.`,
      `<b>Shade the side ${ok ? 'containing' : 'NOT containing'} (${tx}, ${ty})</b>${quad ? ', inside the first quadrant (x ≥ 0, y ≥ 0)' : ''}.`]); };
  ['#gA', '#gB', '#gC'].forEach(s => $(s).oninput = draw); $('#gOp').onchange = draw; $('#gQ').onchange = draw;
  $$('[data-gp]').forEach(b => b.onclick = () => { const p = GPRE[+b.dataset.gp]; $('#gA').value = p[0]; $('#gB').value = p[1]; $('#gOp').value = p[2]; $('#gC').value = p[3]; draw(); }); draw();
  sdNew();
};
function sdNew(){ let c; do { c = c_(pick([-3, -2, -1, 1, 2, 3, 4, 5, 6]), pick([-3, -2, -1, 1, 2, 3, 4, 5]), pick(['<=', '>=']), rnd(-15, 30)); } while (!c.c); SD.cur = c;
  const box = $('#sdBox'); if (!box) return;
  box.innerHTML = `<div class="actions"><span class="badge ok">Correct: ${SD.right}/${SD.done}</span></div><p style="font-size:18px" class="mono">${ineqS(c)}</p><div class="actions"><button class="btn sdo" data-k="1">Shade towards O</button><button class="btn sdo" data-k="0">Shade away from O</button></div><div id="sdWhy"></div>`;
  $$('.sdo', box).forEach(b => b.onclick = () => { if ($('#sdWhy').innerHTML) return; const tw = satisfies(c, 0, 0), k = b.dataset.k === '1'; SD.done++; if (k === tw){ SD.right++; b.classList.add('sel'); } else b.style.borderColor = 'var(--neg)';
    $('#sdWhy').innerHTML = `<div class="${k === tw ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === tw ? 'Right!' : 'Not quite.'}</b> O gives 0 ${OPS[c.op]} ${cs(c.c)}, which is ${tw ? 'true ⇒ towards O' : 'false ⇒ away from O'}.</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="sdNext">Next</button></div>`; $('#sdNext').onclick = sdNew; }); }

/* ----- feasible region ----- */
RD.region = () => `
 <section class="panel"><h2>Feasible region and its corner points</h2>
  <p class="big-idea"><b>Big idea:</b> the feasible region is the part of the first quadrant that obeys <b>every</b> constraint. Its corners are where two boundary lines cross — solve those two equations together. A region can be <b>bounded</b> (a closed polygon), <b>unbounded</b> (it runs on for ever) or <b>empty</b> (no point fits).</p>
  ${preBtns()}${consEd()}
  <div class="grid2"><div><div id="rgPlot"></div></div><div><div id="rgInfo"></div><div id="rgCorners"></div></div></div></section>
 <section class="panel"><h2>Is this point a feasible solution?</h2>
  <div class="ctrl"><label>x ${nIn('ptX', 1, 70)}</label><label>y ${nIn('ptY', 1, 70)}</label></div><div id="ptOut"></div>
  <p class="trap"><b>Traps:</b> a point where two lines cross is a corner only if it obeys ALL the other constraints; "unbounded" is not the same as "empty"; for a line through O use (1, 0) or (0, 1) as the test point.</p></section>`;
function drawRegion(){
  const cons = activeCons(), cols = activeCols(), R = lpSolve(cons, null), px = val('ptX'), py = val('ptY'), inF = feasible(cons, px, py);
  $('#rgPlot').innerHTML = lpPlot(cons, R, {colors:cols, marks:[{x:px, y:py, lab:`P(${cs(px)}, ${cs(py)})`, col:inF ? 'var(--pos)' : 'var(--neg)'}]}) + lpLegend(cons, cols);
  $('#rgInfo').innerHTML = !cons.length ? '<p class="note">Tick at least one constraint.</p>' : R.empty ? '<p class="trap"><b>Empty:</b> no point of the first quadrant satisfies every constraint ⇒ no feasible region, so the LPP has <b>no feasible solution</b>.</p>'
    : `<p class="tip">Feasible region: <b>${R.bounded ? 'bounded' : 'unbounded'}</b>${R.bounded ? ' — a closed polygon, so any Z = ax + by has both a max and a min at corners.' : ` — it runs on for ever in the direction${R.rays.length > 1 ? 's' : ''} ${dirS(R.rays)}. A max or min may not exist: use the half-plane check.`}</p>`;
  if (R.empty || !cons.length){ $('#rgCorners').innerHTML = ''; } else {
    const nm = k => k === 'x' ? 'x = 0' : k === 'y' ? 'y = 0' : `<b style="color:${cols[k]}">L${activeSlots()[k][1] + 1}</b>`;
    const W = R.pts.map(p => cornerWork(p, cons)).filter(Boolean);
    $('#rgCorners').innerHTML = table(['Corner', '(x, y)', 'lines that meet'], R.pts.map(p => [p.name, ptS(p), p.on.map(nm).join(' & ')]), {firstTxt:true}) + (W.length ? `<p class="lbl" style="margin-top:8px">Working for the corners off the axes</p>${steps(W, false)}` : '');
  }
  const rows = cons.map((c, i) => { const v = r9(c.a * px + c.b * py), s = satisfies(c, px, py); return [`<b style="color:${cols[i]}">${ineqS(c)}</b>`, `${cs(v)} ${s ? OPS[c.op] : (c.op === '<=' ? '>' : '&lt;')} ${cs(c.c)}`, s ? '<span class="okT">✓</span>' : '<span class="noT">✗</span>']; });
  rows.push(['x ≥ 0, y ≥ 0', `${cs(px)}, ${cs(py)}`, px >= 0 && py >= 0 ? '<span class="okT">✓</span>' : '<span class="noT">✗</span>']);
  $('#ptOut').innerHTML = table(['constraint', `at (${cs(px)}, ${cs(py)})`, ''], rows, {firstTxt:true}) + `<p class="${inF ? 'tip' : 'trap'}"><b>${inF ? 'Feasible solution' : 'Infeasible'}:</b> ${inF ? 'every constraint holds, so P lies in the feasible region.' : 'at least one constraint is broken.'}</p>`;
}
AD.region = () => { bindEd(drawRegion); $('#ptX').oninput = drawRegion; $('#ptY').oninput = drawRegion; drawRegion(); };

/* ----- optimise ----- */
RD.opt = () => `
 <section class="panel"><h2>Optimise: the corner-point method</h2>
  <p class="big-idea"><b>Big idea:</b> work out Z at every corner and pick the best. On a <b>bounded</b> region that is the answer. On an <b>unbounded</b> region it is only a candidate: draw ax + by = M and check that the open half-plane of better values (ax + by &gt; M for a max, &lt; m for a min) has no point in common with the region. Two neighbouring corners with the same best value ⇒ the whole edge is optimal.</p>
  ${preBtns()}
  <div class="ctrl"><label><select id="opS"><option value="max" ${LPS.sense === 'max' ? 'selected' : ''}>Maximise</option><option value="min" ${LPS.sense === 'min' ? 'selected' : ''}>Minimise</option></select></label><span class="lprow">Z = ${nIn('opA', LPS.obj.a, 70)}x +${nIn('opB', LPS.obj.b, 70)}y +${nIn('opK', LPS.obj.k || 0, 70)}</span>${LPS.name ? `<span class="badge ghost">${LPS.name}</span>` : ''}</div>
  ${consEd()}
  <div class="grid2"><div><div id="opPlot"></div></div><div><div id="opTable"></div><div id="opOut"></div></div></div></section>`;
function drawOpt(){
  LPS.obj = o_(val('opA'), val('opB'), val('opK')); LPS.sense = $('#opS').value;
  const cons = activeCons(), cols = activeCols(), R = lpSolve(cons, LPS.obj, LPS.sense), mx = LPS.sense === 'max';
  const marks = R.kind === 'none' ? [{x:R.wit.x, y:R.wit.y, lab:`(${fq(R.wit.x)}, ${fq(R.wit.y)}): Z = ${fz(R.wit.Z)}`, col:'var(--a1)'}] : [];
  const iso = !R.empty && R.kind !== 'none' ? {a:LPS.obj.a, b:LPS.obj.b, k:r9(R.val - (LPS.obj.k || 0))} : R.kind === 'none' ? {a:LPS.obj.a, b:LPS.obj.b, k:r9(R.val - (LPS.obj.k || 0))} : null;
  $('#opPlot').innerHTML = lpPlot(cons, R, {colors:cols, opt:true, iso, marks}) + lpLegend(cons, cols, iso ? `<span><i class="d" style="border-color:var(--ink)"></i>Z = ${fz(R.val)}</span>` : '');
  if (R.empty){ $('#opTable').innerHTML = ''; $('#opOut').innerHTML = '<p class="trap"><b>No feasible region</b> ⇒ the LPP has no feasible solution (and no optimal value). This is an EMPTY region — do not call it unbounded.</p>'; return; }
  $('#opTable').innerHTML = zTable(R);
  const S = decide(R);
  $('#opOut').innerHTML = steps(S.concat([`<b>${R.kind === 'none' ? `Z has no ${mx ? 'maximum' : 'minimum'}` : valText(R)}</b>`]));
}
AD.opt = () => { bindEd(drawOpt); ['#opA', '#opB', '#opK'].forEach(s => $(s).oninput = drawOpt); $('#opS').onchange = drawOpt; drawOpt(); };

/* ----- book extras: iso-profit / iso-cost line ----- */
RD.extra = () => `
 <section class="panel"><h2>Iso-profit / iso-cost line method ${NOT}</h2>
  <p class="big-idea">An <b>iso-profit line</b> joins all points with the same Z: ax + by = k. Changing k slides it parallel to itself. For a <b>maximum</b> slide it away from O to the last point where it still touches the region; for a <b>minimum</b> slide it towards O. A handy first line: k = LCM(a, b) gives whole-number intercepts. The answer is always the same corner as the corner-point method — which is the method the 2026-27 exam uses.</p>
  <div class="actions"><span class="lbl">Problem:</span>${[6, 7, 12, 13, 14, 8].map(k => `<button class="btn small" data-pre="${k}">${PRE[k][0]}</button>`).join('')}<span class="note">or set one up in the Optimise tab</span></div>
  <div id="isoHead" class="note"></div>
  <div class="ctrl"><label>k = <b class="val" id="isoKv"></b></label><input type="range" id="isoK" aria-label="value of k"><button class="btn small" id="isoBest">Slide to the best</button></div>
  <div class="grid2"><div id="isoPlot"></div><div id="isoOut"></div></div></section>`;
AD.extra = () => {
  $$('[data-pre]').forEach(b => b.onclick = () => { const p = PRE[+b.dataset.pre]; loadLP(p[1], p[2], p[3], p[0]); go('extra'); });
  const cons = activeCons(), cols = activeCols(), R = lpSolve(cons, LPS.obj, LPS.sense), mx = LPS.sense === 'max', K0 = LPS.obj.k || 0;
  $('#isoHead').innerHTML = `${LPS.name ? `<b>${LPS.name}:</b> ` : ''}${mx ? 'Maximise' : 'Minimise'} Z = ${objS(LPS.obj)} subject to ${cons.map(ineqS).join(', ')}, x, y ≥ 0.`;
  if (R.empty || !cons.length){ $('#isoOut').innerHTML = '<p class="trap">No feasible region: there is nothing for the line to touch.</p>'; $('#isoPlot').innerHTML = lpPlot(cons, R, {colors:cols}); return; }
  const Zs = R.pts.map(p => p.Z), lo = Math.min(...Zs), hi = Math.max(...Zs), span = (hi - lo) || Math.max(1, Math.abs(hi)), dz = d => LPS.obj.a * d[0] + LPS.obj.b * d[1];
  const lowInf = R.rays.some(d => dz(d) < -1e-12), highInf = R.rays.some(d => dz(d) > 1e-12), kmin = lo - span * (lowInf ? 1.5 : 0.6), kmax = hi + span * (highInf ? 1.5 : 0.6), step = span / 200;
  const ia = isInt(LPS.obj.a) && isInt(LPS.obj.b) && LPS.obj.a && LPS.obj.b, k0 = ia ? lcm(Math.abs(LPS.obj.a), Math.abs(LPS.obj.b)) + K0 : (lo + hi) / 2;
  const sl = $('#isoK'); sl.min = kmin; sl.max = kmax; sl.step = step; sl.value = Math.min(kmax, Math.max(kmin, k0));
  const draw = () => { let k = +sl.value; const snap = R.pts.find(p => Math.abs(p.Z - k) < step * 0.6); if (snap) k = snap.Z; $('#isoKv').textContent = fz(r9(k));
    const touch = R.pts.filter(p => Math.abs(p.Z - k) < 1e-9 * (1 + Math.abs(k))), below = lowInf ? -Infinity : lo, above = highInf ? Infinity : hi;
    let msg;
    if (k < below - 1e-9 || k > above + 1e-9) msg = `<p class="note">The line ${lin(LPS.obj.a, LPS.obj.b)} = ${fz(r9(k - K0))} misses the region: no feasible plan gives Z = ${fz(r9(k))}.</p>`;
    else if ((Math.abs(k - hi) < 1e-9 && !highInf) || (Math.abs(k - lo) < 1e-9 && !lowInf)) msg = `<p class="tip"><b>Last touch:</b> Z = ${fz(r9(k))} only at ${touch.map(p => p.name + ptS(p)).join(' and ')}${touch.length > 1 ? ' (and the edge between — multiple optima)' : ''}. Any ${Math.abs(k - hi) < 1e-9 ? 'larger' : 'smaller'} k misses the region ⇒ this is the ${Math.abs(k - hi) < 1e-9 ? 'maximum' : 'minimum'}.</p>`;
    else msg = `<p class="note">The line cuts through the region: every feasible point on it gives Z = ${fz(r9(k))}. Slide it ${mx ? 'away from' : 'towards'} O (k ${mx ? 'up' : 'down'}) to improve Z.</p>`;
    if ((mx && highInf) || (!mx && lowInf)) msg += `<p class="trap">The region is unbounded in a direction where Z keeps ${mx ? 'growing' : 'falling'}: the line never leaves the region, so Z has no ${mx ? 'maximum' : 'minimum'}.</p>`;
    $('#isoPlot').innerHTML = lpPlot(cons, R, {colors:cols, iso:{a:LPS.obj.a, b:LPS.obj.b, k:r9(k - K0)}, opt:Math.abs(k - R.val) < 1e-9 && R.kind !== 'none'}) + lpLegend(cons, cols, `<span><i class="d" style="border-color:var(--ink)"></i>Z = ${fz(r9(k))}</span>`);
    $('#isoOut').innerHTML = msg + steps([`First line: ${lin(LPS.obj.a, LPS.obj.b)} = ${fz(r9(k0 - K0))}${ia ? ' (k = LCM of the coefficients)' : ''}.`, `For a ${mx ? 'maximum slide it AWAY from O' : 'minimum slide it TOWARDS O'}, keeping it parallel.`, R.kind === 'none' ? `It never stops touching the region ⇒ no ${mx ? 'maximum' : 'minimum'}.` : `The last point of contact: ${R.opt.map(p => p.name + ptS(p)).join(' and ')} ⇒ ${valText(R)}.`]); };
  sl.oninput = draw; $('#isoBest').onclick = () => { if (R.kind !== 'none'){ sl.value = R.val; draw(); } }; $('#isoBest').disabled = R.kind === 'none'; draw();
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which case is it?</h2>
  <p class="lede">Read the line and decide: which sign, which objective, and what kind of answer to expect.</p><div id="wq"></div></section>`;
AD.which = () => { WO = shuffle(WITEMS.map((_, k) => k)); WI = 0; WS = {right:0, done:0, streak:0}; wRender(); };
function wRender(){
  const box = $('#wq'); if (!box) return;
  if (WI >= WO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${WS.right}/${WS.done}.</b></div><div class="actions"><button class="btn primary" id="wAgain">Play again</button></div>`; $('#wAgain').onclick = () => AD.which(); return; }
  const [q] = WITEMS[WO[WI]];
  box.innerHTML = `<div class="actions"><span class="badge">${WI + 1} / ${WITEMS.length}</span><span class="badge ok">Correct: ${WS.right}</span><span class="badge big">Streak: ${WS.streak}</span></div><p style="font-size:18px">${q}</p><div class="actions">${WOPTS.map((o, k) => `<button class="btn wo" data-k="${k}">${o}</button>`).join('')}</div><div id="wWhy"></div>`;
  $$('.wo', box).forEach(b => b.onclick = () => { if ($('#wWhy').innerHTML) return; const [, a, why] = WITEMS[WO[WI]], k = +b.dataset.k; WS.done++;
    if (k === a){ WS.right++; WS.streak++; b.classList.add('sel'); } else { WS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.wo[data-k="${a}"]`, box).classList.add('sel'); }
    $('#wWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's "${WOPTS[a]}".`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="wNext">Next</button></div>`;
    $('#wNext').onclick = () => { WI++; wRender(); }; });
}

let EXF = 'all';
RD.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX.length} questions: every worked example and every exercise of the book's Unit 8 (the formulation questions are also solved), plus self-check questions. Topics marked "(extra)" are in the book but not in the 2026-27 exam.</p>
  <p class="note">Formats: <code>8 at (2, 1)</code> · <code>no maximum</code> · <code>no feasible region</code> · <code>(0, 0), (2, 0), (2, 1)</code> · <code>Max Z = 2x + 10y; 2x + 5y &lt;= 16; x &lt;= 5</code></p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS)].map(([k, v]) => `<button class="btn small ${EXF === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS).filter(([k]) => GEN[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX.filter(e => EXF === 'all' || e.topic === EXF).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS[e.topic]}, e)))).join('')}</div>`;
AD.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx(b.dataset.gen), {fresh:true})));
};
RD.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">MCQ, Assertion–Reason and case questions. Every answer comes with its reason; your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AD.quiz = () => quizStart();
RD.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [
    ['LPP', 'Optimise (max or min) Z = ax + by subject to linear constraints and x ≥ 0, y ≥ 0'],
    ['Parts', 'decision variables · objective function · constraints · non-negativity (trivial) restrictions'],
    ['Assumptions', 'certainty · divisibility (continuity) · proportionality · additivity — "C-D-P-A"'],
    ['Words → sign', 'at most / available / no more than / cannot exceed ⇒ ≤ · at least / minimum / not less than ⇒ ≥ · one constraint per resource (row)'],
    ['Types', 'manufacturing (max profit, ≤) · diet (min cost, ≥, unbounded region) · transportation (supply = demand, every cell ≥ 0) · assignment'],
    ['Transport (2 × 3)', 'x, y from the first source; the rest = what is left: S₁ − x − y, D₁ − x, D₂ − y, x + y − (D₁ + D₂ − S₂), all ≥ 0'],
    ['Graphing', 'line through (c/a, 0), (0, c/b) · test O (or (1, 0) if the line passes through O) · true ⇒ shade the test point\'s side'],
    ['Corners', 'where two boundary lines meet: solve them together (elimination); keep only points that obey every constraint'],
    ['Theorems', 'an optimum, if it exists, is at a corner · bounded region ⇒ both max and min exist'],
    ['Unbounded region', 'max M is valid only if ax + by > M has no point in common with R; min m only if ax + by &lt; m misses R'],
    ['Outcomes', 'unique corner · two adjacent corners tie ⇒ the whole edge (infinitely many) · unbounded ⇒ no optimum · empty ⇒ no feasible solution'],
    ['Extra (not examined)', 'iso-profit / iso-cost line ax + by = k: slide away from O for a max, towards O for a min; start with k = LCM(a, b)']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Not defining x and y with units; forgetting "Maximise/Minimise" or x, y ≥ 0 (each carries marks).</li><li>Writing one constraint per product instead of one per resource; mixing units (kg with g, hours with minutes).</li>
  <li>Shading the wrong side — always test a point; for a line through O use (1, 0) or (0, 1).</li><li>Reading a corner such as (20/19, 45/19) off the graph instead of solving the two equations; keeping a crossing point that breaks another constraint.</li>
  <li>Giving the largest corner value of an UNBOUNDED region as the maximum without the half-plane check.</li><li>Calling an empty region "unbounded"; writing "no solution" when two corners tie (that means infinitely many solutions).</li><li>Using a point that is not a corner as the answer.</li>
  <li>Book slips: Rajat's money is printed both as ₹57,600 and ₹5,760; Ex 4 prints 10(x − 5) and x − 5 ≥ 0 (Q sends 5 − x to A; the final Z = x − 7y + 190 is right); Ex 5 prints 4x + 3y ≥ 120 and y ≤ 10 (correct 4x + 3y ≥ 36, y ≤ 8 — as printed the region is empty); §8.5 Case (ii) claims an unbounded region has both a max and a min; Ex 6 names the optimum "P" (it is B); Ex 8 says AB "minimises and maximises" Z (there is no maximum); Ex 10's graph shades a region that does not exist; Q2 key prints 2x + 4y ≥ 0 (≥ 40); Q6(ii) key gives min −2/3 (no minimum — (0, 1) gives −2); Q6(v) key says "unbounded" (the region is empty); Q7 key gives (8, 6), Z = 20 (not a corner; the minimum is −28 at (0, 14)).</li></ul></section>`;

/* ================= XII10 UPGRADE (2026-12-06): an animation, an example dropdown and commerce cards on every concept tab =================
   Every dropdown item is built by the SAME templates (T.lpp, T.lp, T.side …) as the Worked examples tab, and its scene is drawn with the
   same LP engine (lpSolve, lpPlot). The scene's last line (.zfin) is rebuilt from the engine and must equal the bold answer.
   Scene ids = xbox ids: lzfm Formulate · lzgr Graph · lzrg Region · lzop Optimise · lzis Book extras (iso-profit line). */
const lzSeg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const lzW = id => Math.max(280, Math.min(520, (document.getElementById(id) || {}).clientWidth || 480));
const lzPut = (id, svg, side) => { const g = document.getElementById(id + 'G'), r = document.getElementById(id + 'R'); if (g) g.innerHTML = svg; if (r) r.innerHTML = side; };
const lzFin = (l, v, done) => `<p class="${done ? 'tip' : 'note'}" style="margin:8px 0 0">${l} <b class="zfin">${done ? v : '… press ▶ Play or drag the slider to the end'}</b></p>`;
const lzLP = (cons, obj, goal) => `${goal === 'max' ? 'Maximise' : 'Minimise'} Z = ${objS(obj)} subject to ${cons.map(c => ineqS(simp(c))).join(', ')}, x ≥ 0, y ≥ 0`;
const lzOl = (arr, k) => `<ol class="steps">${arr.map((s, i) => `<li ${i < k ? '' : 'style="opacity:.25"'}>${s}</li>`).join('')}</ol>`;
const RZ = R => R.empty ? 'empty' : R.kind;

/* ----- 1. formulate: the data table turns into constraints one row at a time; each one cuts the region ----- */
function lzLpp(p){
  if (p.tr){ const t = trLPP(p.tr), [P, Q] = p.tr.src, [A, B, Cc] = p.tr.dst;
    return {cons:t.cons, obj:t.obj, vars:[`x = units ${P} → ${A}`, `y = units ${P} → ${B}`], names:[`${P} cannot send more than it has`, `${Q} → ${A} = ${p.tr.D[0]} − x ≥ 0`, `${Q} → ${B} = ${p.tr.D[1]} − y ≥ 0`, `${Q} → ${Cc} ≥ 0`]}; }
  if (p.rows) return {cons:p.rows.map(r => c_(r.u[0], r.u[1], r.kind === 'need' ? '>=' : '<=', r.amt)), obj:{a:p.obj.u[0], b:p.obj.u[1], k:0}, vars:p.vars, names:p.rows.map(r => r.n)};
  return {cons:p.cons, obj:p.obj, vars:[p.st[0].replace(/^Decision variables: /, '').replace(/\.$/, '')], names:p.cons.map(() => '')}; }
function lzForm(d, t){
  const n = d.cons.length, k = Math.min(n, Math.floor(lzSeg(t, 0.12, 0.86) * n + 1e-9)), shown = d.cons.slice(0, k), R = lpSolve(shown, null), w = lzW('lzfmG');
  const svg = lpPlot(shown, R, {w, view:d.view, noCorners:t < 0.92, aria:'the constraints cut the feasible region one at a time'}) + lpLegend(shown.map(simp));
  const lines = [`Decision variables: ${d.vars.join(', ')}; x ≥ 0, y ≥ 0`, `${d.goal === 'max' ? 'Maximise' : 'Minimise'} Z = ${objS(d.obj)}`].concat(d.cons.map((c, i) => `<b style="color:${LCOL[i % 4]}">${ineqS(simp(c))}</b>${d.names[i] ? ` — ${d.names[i]}` : ''}`));
  lzPut('lzfm', svg, `${lzOl(lines, t >= 0.12 ? 2 + k : t > 0.02 ? 1 : 0)}<p class="note">${k < n ? `Constraint ${k + 1} of ${n} comes next: each one cuts away the plans that break it.` : 'Every constraint is in: the shaded part is the set of plans the business can actually carry out. Next step: the corner-point method.'}</p>${lzFin('The LPP:', lzLP(d.cons, d.obj, d.goal), t >= 1)}`);
}

/* ----- 2. graph one inequality: intercepts → line → test point → shade (or two lines → the corner) ----- */
function lzGraph(d, t){
  const w = lzW('lzgrG'), R0 = {pts:[], empty:false, bounded:true, kind:'x'};
  if (d.kind === 'meet'){ const L1 = c_(d.l1.a, d.l1.b, '=', d.l1.c), L2 = c_(d.l2.a, d.l2.b, '=', d.l2.c), D = d.l1.a * d.l2.b - d.l2.a * d.l1.b, x = r9((d.l1.c * d.l2.b - d.l2.c * d.l1.b) / D), y = r9((d.l1.a * d.l2.c - d.l2.a * d.l1.c) / D);
    const ext = Math.max(2, ...[d.l1, d.l2].flatMap(l => [l.a ? l.c / l.a : 0, l.b ? l.c / l.b : 0]).filter(v => v > 0), x, y) * 1.15, X1 = niceUp(ext), shown = [L1, L2].slice(0, t < 0.3 ? 0 : t < 0.6 ? 1 : 2);
    const svg = lpPlot(shown, R0, {w, view:[X1, X1], noRegion:true, noCorners:true, marks:t >= 0.8 ? [{x, y, lab:`(${fq(x)}, ${fq(y)})`, col:'var(--pos)'}] : [], aria:'two boundary lines and the corner where they meet'}) + lpLegend(shown).replace(/<span><i style="border-top:10px[^]*?<\/span>/, '');
    return lzPut('lzgr', svg, `${lzOl([`Draw ${lin(d.l1.a, d.l1.b)} = ${cs(d.l1.c)} ${twoPts(L1)}`, `Draw ${lin(d.l2.a, d.l2.b)} = ${cs(d.l2.c)} ${twoPts(L2)}`, `Solve them together: ${solve2(L1, L2)}`], t < 0.3 ? 0 : t < 0.6 ? 1 : t < 0.8 ? 2 : 3)}${lzFin('Corner:', `(${fq(x)}, ${fq(y)})`, t >= 1)}`); }
  const c = d.c, X1 = niceUp(Math.max(2, ...[Math.abs(c.a) > EPS ? Math.abs(c.c / c.a) : 0, Math.abs(c.b) > EPS ? Math.abs(c.c / c.b) : 0]) * 1.3), quad = d.quad, x0 = quad ? 0 : -X1, [tx, ty] = d.test || testPt(c), ok = satisfies(c, tx, ty);
  const icp = [].concat(Math.abs(c.a) > EPS && Math.abs(c.c) > EPS ? [{x:c.c / c.a, y:0, lab:`(${fq(c.c / c.a)}, 0)`, col:'var(--a2)'}] : [], Math.abs(c.b) > EPS && Math.abs(c.c) > EPS ? [{x:0, y:c.c / c.b, lab:`(0, ${fq(c.c / c.b)})`, col:'var(--a2)'}] : []);
  const marks = (t >= 0.08 ? icp : []).concat(t >= 0.55 ? [{x:tx, y:ty, lab:`${tx || ty ? `test (${tx}, ${ty})` : 'O'} ${ok ? '✓' : '✗'}`, col:ok ? 'var(--pos)' : 'var(--neg)'}] : [], (d.pts || []).filter((_, i) => t >= 0.55 + 0.1 * i).map(q => ({x:q[0], y:q[1], lab:`(${q[0]}, ${q[1]}) ${satisfies(c, q[0], q[1]) ? '✓' : '✗'}`, col:satisfies(c, q[0], q[1]) ? 'var(--pos)' : 'var(--neg)'})));
  const svg = lpPlot(t >= 0.3 ? [c] : [], R0, {w, view:[X1, X1], x0, y0:x0, quad, noRegion:t < 0.78, noCorners:true, marks, aria:'graphing a linear inequality'});
  const st = [`Intercepts: ${twoPts(c)}`, `Draw the boundary ${lin(c.a, c.b)} = ${cs(c.c)} (solid: the sign includes "=")`, `Test (${tx}, ${ty}): ${cs(r9(c.a * tx + c.b * ty))} ${OPS[c.op]} ${cs(c.c)} is ${ok ? 'true' : 'false'}`, `Shade the side ${ok ? 'containing' : 'NOT containing'} (${tx}, ${ty})`];
  lzPut('lzgr', svg, `${lzOl(st, t < 0.08 ? 0 : t < 0.3 ? 1 : t < 0.55 ? 2 : t < 0.78 ? 3 : 4)}${lzFin(d.finL || 'Answer:', d.fin, t >= 1)}`);
}

/* ----- 3. feasible region: constraints one by one, then the corners appear ----- */
function lzRegion(d, t){
  const w = lzW('lzrgG'), n = d.cons.length, k = Math.min(n, Math.floor(lzSeg(t, 0.04, 0.55) * n + 1e-9)), R = lpSolve(d.cons, null), view = lpView(d.cons, R), s = lzSeg(t, 0.6, 1), m = Math.floor(s * R.pts.length + 1e-9);
  const pm = d.pt ? [{x:d.pt[0], y:d.pt[1], lab:`P(${d.pt[0]}, ${d.pt[1]})`, col:feasible(d.cons, d.pt[0], d.pt[1]) ? 'var(--pos)' : 'var(--neg)'}] : [];
  const svg = t < 0.6 ? lpPlot(d.cons.slice(0, k), lpSolve(d.cons.slice(0, k), null), {w, view, noCorners:true, marks:t >= 0.3 ? pm : [], aria:'feasible region built one constraint at a time'})
    : s >= 1 ? lpPlot(d.cons, R, {w, view, marks:pm, noCorners:!!d.pt, aria:'feasible region and its corner points'}) : lpPlot(d.cons, R, {w, view, noCorners:true, marks:pm.concat(R.pts.slice(0, m).map(p => ({x:p.x, y:p.y, lab:p.name + ptS(p), col:'var(--ink)'}))), aria:'corner points appearing'});
  const fin = d.pt ? (feasible(d.cons, d.pt[0], d.pt[1]) ? 'Yes' : 'No') : R.pts.map(q => q.name + ptS(q)).join(', ');
  const rows = d.pt ? d.cons.map(c => `${ineqS(c)} at (${d.pt[0]}, ${d.pt[1]}): ${cs(r9(c.a * d.pt[0] + c.b * d.pt[1]))} ${satisfies(c, d.pt[0], d.pt[1]) ? '✓' : '✗'}`) : R.pts.map(p => `${p.name}${ptS(p)}${cornerWork(p, d.cons) ? ' — ' + cornerWork(p, d.cons).replace(/^[A-Z]: /, '') : ' — on an axis'}`);
  lzPut('lzrg', svg + lpLegend(d.cons), `<p class="note">${k < n ? `Adding constraint ${k + 1} of ${n}: the region keeps only the points that obey it.` : `Region: <b>${R.empty ? 'empty' : R.bounded ? 'bounded' : 'unbounded'}</b>.`}</p>${lzOl(rows, d.pt ? (t >= 0.3 ? n : 0) : m)}${lzFin(d.pt ? 'Feasible?' : 'Corner points:', fin, t >= 1)}`);
}

/* ----- 4. optimise: Z at every corner, then the best one (and the half-plane check on an open region) ----- */
function lzOpt(d, t){
  const w = lzW('lzopG');
  if (d.cz){ const Z = d.cz.map(([x, y]) => r9(d.obj.a * x + d.obj.b * y)), v = d.sense === 'max' ? Math.max(...Z) : Math.min(...Z), m = Math.ceil(lzSeg(t, 0.1, 0.75) * d.cz.length - 1e-9), X1 = niceUp(Math.max(...d.cz.map(p => p[0])) * 1.3 + 1), Y1 = niceUp(Math.max(...d.cz.map(p => p[1])) * 1.3 + 1);
    const marks = d.cz.map(([x, y], i) => ({x, y, lab:i < m ? `(${fq(x)}, ${fq(y)}): ${fz(Z[i])}` : '', col:t >= 0.8 && Z[i] === v ? 'var(--pos)' : 'var(--ink)'}));
    return lzPut('lzop', lpPlot([], {pts:[], empty:false, bounded:true, kind:'x'}, {w, view:[X1, Y1], noRegion:true, noCorners:true, marks, aria:'corner points and the value of Z at each'}),
      `${table(['corner', `Z = ${objS(d.obj)}`], d.cz.map(([x, y], i) => [`(${fq(x)}, ${fq(y)})`, i < m ? fz(Z[i]) : '…']), {firstTxt:true, rowCls:i => t >= 0.8 && Z[i] === v ? 'hl' : ''})}${lzFin(d.finL || 'Answer:', d.fin || `${d.sense === 'max' ? 'Max' : 'Min'} Z = ${fz(v)}`, t >= 1)}`); }
  const R = lpSolve(d.cons, d.obj, d.sense), view = lpView(d.cons, R), mx = d.sense === 'max', w_ = mx ? 'maximum' : 'minimum';
  if (R.empty) return lzPut('lzop', lpPlot(d.cons.slice(0, Math.min(d.cons.length, Math.floor(lzSeg(t, 0, 0.8) * d.cons.length + 1e-9))), R, {w, view, aria:'no feasible region'}) + lpLegend(d.cons),
    `<p class="trap">${t >= 0.8 ? 'No point obeys every constraint: the feasible region is <b>empty</b>, so there is nothing to optimise.' : 'Drawing the constraints…'}</p>${lzFin('Answer:', 'No feasible solution', t >= 1)}`);
  const m = Math.ceil(lzSeg(t, 0.12, 0.72) * R.pts.length - 1e-9), done = t >= 0.8;
  const marks = done ? (R.kind === 'none' ? [{x:R.wit.x, y:R.wit.y, lab:`(${fq(R.wit.x)}, ${fq(R.wit.y)}): Z = ${fz(R.wit.Z)}`, col:'var(--a1)'}] : []) : R.pts.slice(0, m).map(p => ({x:p.x, y:p.y, lab:`${p.name}: Z = ${fz(p.Z)}`, col:'var(--ink)'}));
  const svg = lpPlot(d.cons, R, {w, view, noCorners:!done, opt:done, iso:done ? {a:d.obj.a, b:d.obj.b, k:r9(R.val - (d.obj.k || 0))} : null, marks, aria:'corner-point method'}) + lpLegend(d.cons, LCOL, done ? `<span><i class="d" style="border-color:var(--ink)"></i>Z = ${fz(R.val)}</span>` : '');
  const fin = R.kind === 'none' ? `Z has no ${w_}` : d.ask === 'point' ? R.opt.map(ptS).join(' or ') : valText(R);
  lzPut('lzop', svg, `${table(['corner', '(x, y)', `Z = ${objS(d.obj)}`], R.pts.map((p, i) => [p.name, ptS(p), i < m ? fz(p.Z) + (done && R.kind !== 'none' && R.opt.includes(p) ? (mx ? ' ← max' : ' ← min') : '') : '…']), {firstTxt:true, rowCls:i => done && R.kind !== 'none' && R.opt.includes(R.pts[i]) ? 'hl' : ''})}
    <p class="note">${done ? decide(R).join(' ') : `Work out Z at each corner (${m} of ${R.pts.length} done).`}</p>${lzFin('Answer:', fin, t >= 1)}`);
}

/* ----- 5. book extra: the iso-profit / iso-cost line slides to the last corner it touches ----- */
function lzIso(d, t){
  const w = lzW('lzisG'), R = lpSolve(d.cons, d.obj, d.sense), view = lpView(d.cons, R), mx = d.sense === 'max', K0 = d.obj.k || 0, Zs = R.pts.map(p => p.Z), lo = Math.min(...Zs), hi = Math.max(...Zs);
  const ia = isInt(d.obj.a) && isInt(d.obj.b) && d.obj.a && d.obj.b, k0 = ia ? lcm(Math.abs(d.obj.a), Math.abs(d.obj.b)) + K0 : NaN, useL = d.k0 == null && ia && (mx ? k0 < R.val : k0 > R.val), ks = d.k0 != null ? d.k0 + K0 : useL ? k0 : mx ? lo : hi, s = lzSeg(t, 0, 0.85), kk = ks + (R.val - ks) * s, kr = Math.abs(R.val - ks) > 20 ? Math.round(kk) : Math.round(kk * 10) / 10, k = s >= 1 ? R.val : mx ? Math.min(kr, R.val) : Math.max(kr, R.val);   // rounded while sliding, never past the optimum
  const touch = R.pts.filter(p => Math.abs(p.Z - k) < 1e-9 * (1 + Math.abs(k)));
  const svg = lpPlot(d.cons, R, {w, view, iso:{a:d.obj.a, b:d.obj.b, k:r9(k - K0)}, opt:s >= 1, aria:'iso-profit line sliding across the region'}) + lpLegend(d.cons, LCOL, `<span><i class="d" style="border-color:var(--ink)"></i>Z = ${fz(r9(k))}</span>`);
  lzPut('lzis', svg, `<div class="stats-row"><div class="stat acc"><span>k (value of Z on the line)</span><b>${fz(r9(k))}</b></div><div class="stat a2"><span>touching</span><b>${touch.length ? touch.map(p => p.name).join(', ') : s >= 1 ? '—' : 'cuts through'}</b></div></div>
    <p class="note">Start with ${lin(d.obj.a, d.obj.b)} = ${fz(r9(ks - K0))}${d.k0 != null ? ' (the starting line given in the book)' : useL ? ' (k from the LCM of the coefficients)' : ' (through the corner with the ' + (mx ? 'smallest' : 'largest') + ' Z)'} and slide it parallel to itself ${mx ? 'AWAY from' : 'TOWARDS'} O. ${s >= 1 ? `The last point of the region it touches is ${R.opt.map(p => p.name + ptS(p)).join(' and ')}: Z = ${fz(R.val)}.` : ''}</p>${lzFin('Last touch:', R.opt.map(ptS).join(' or '), t >= 1)}`);
}

/* ----- scene data from an item (same p as the template) ----- */
function lzData(it){
  const p = it.p;
  switch (it.tpl){
    case 'lpp': { const L = lzLpp(p), R = lpSolve(L.cons, L.obj, p.goal); return Object.assign({k:'lzfm', goal:p.goal, view:lpView(L.cons, R)}, L); }
    case 'side': { const c = c_(p.a, p.b, p.op, p.c); return {k:'lzgr', c, quad:false, fin:`shade ${satisfies(c, 0, 0) ? 'towards O' : 'away from O'}`}; }
    case 'icpt': return {k:'lzgr', c:c_(p.a, p.b, '<=', p.c), quad:true, fin:`(${fq(p.c / p.a)}, 0) and (0, ${fq(p.c / p.b)})`};
    case 'meet': return {k:'lzgr', kind:'meet', l1:p.l1, l2:p.l2};
    case 'feas': return {k:'lzrg', cons:p.cons, pt:[p.x, p.y]};
    case 'lp': return p.ask === 'corners' ? {k:'lzrg', cons:p.cons} : it.xb === 'lzis' ? {k:'lzis', cons:p.cons, obj:p.obj, sense:p.sense, k0:it.k0} : {k:'lzop', cons:p.cons, obj:p.obj, sense:p.sense, ask:p.ask};
    case 'cz': return {k:'lzop', cz:p.pts, obj:p.obj, sense:p.sense};
  }
  return null;
}
const LZS = {lzfm:lzForm, lzgr:lzGraph, lzrg:lzRegion, lzop:lzOpt, lzis:lzIso};

/* ----- load an example into the tab's own widget too (only when the student picks one, not when the tab opens) ----- */
let lzMounting = false;
function lzEd(cons, obj, sense, name){
  loadLP(cons, obj || o_(1, 1), sense || 'max', name);
  LPS.cons.forEach((c, i) => { const on = $(`[data-on="${i}"]`); if (on) on.checked = c.on; ['a', 'b', 'c', 'op'].forEach(k => { const e = $(`.lprow [data-k="${k}"][data-i="${i}"]`); if (e) e.value = c[k]; }); }); }
function lzWidget(it){
  const p = it.p, nm = lzShort(it.tag === 'New' ? 'New example' : it.t.split(' · ')[0], 24);   // short: the Optimise tool shows it in a one-line badge
  if (it.xb === 'lzfm'){ const k = {f2:0, f3:1, f4:2, q1:3, q2:4, q4:5, f1:6}[it.id]; if (k != null && $('#fmS')){ $('#fmS').value = k; $('#fmS').onchange(); } return; }
  if (it.xb === 'lzgr'){ if ((it.tpl === 'side' || it.tpl === 'icpt') && $('#gA')){ $('#gA').value = p.a; $('#gB').value = p.b; $('#gOp').value = p.op || '<='; $('#gC').value = p.c; $('#gA').oninput(); } return; }
  if (it.xb === 'lzrg' && p.cons && p.cons.length <= 4){ lzEd(p.cons, p.obj, p.sense, nm); if (it.tpl === 'feas'){ $('#ptX').value = p.x; $('#ptY').value = p.y; } drawRegion(); return; }
  if (it.xb === 'lzop' && p.cons && p.cons.length <= 4){ lzEd(p.cons, p.obj, p.sense, nm); $('#opA').value = p.obj.a; $('#opB').value = p.obj.b; $('#opK').value = p.obj.k || 0; $('#opS').value = p.sense; drawOpt(); return; }
  if (it.xb === 'lzis' && p.cons.length <= 4){ loadLP(p.cons, p.obj, p.sense, nm); AD.extra(); }
}
const lzLoad = k => it => { it.xb = k; if (lzMounting) lzMounting = false; else lzWidget(it); const d = it.z || (it.z = lzData(it)); if (d) playLoop(k, 5, t => LZS[k](d, t), 1); };

/* ----- dropdown items ----- */
const lzClean = s => String(s).replace(/<[a-zA-Z\/][^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<');
const lzShort = (s, n = 58) => { const x = lzClean(s); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
function lzItem(e, tag, biz, extra = {}){ const b = buildEx(Object.assign({topicLabel:''}, e)); return Object.assign({id:e.id, t:e.t || ((e.src ? e.src + ' · ' : '') + lzShort(e.q)), tag, q:e.q, steps:b.steps, biz, tpl:e.tpl.name, p:e.p, ans:b.ans, ansText:b.ansText, chk:b.check}, extra); }
const lzBook = (ids, tags = {}) => EX.filter(e => ids(e)).map(e => { const o = tags[e.id] || []; return lzItem(e, o[0] || (/Notes|self-check/i.test(e.src) ? 'Exam' : 'Book'), o[1] || '', o[2] || {}); });
const lzNew = (e, tag, biz, t) => lzItem(Object.assign({src:''}, e, {t}), tag, biz);
const PLANT = [c_(1, 1, '<=', 40), c_(2, 1, '<=', 60)], FEED = [c_(2, 1, '>=', 10), c_(1, 2, '>=', 8)];
const PLANTQ = 'A workshop makes x units of product A and y units of product B a week. Storage holds at most 40 units (x + y ≤ 40) and there are 60 labour hours (A needs 2 h, B 1 h: 2x + y ≤ 60).';
const FEEDQ = 'A poultry farm mixes feed X (x kg) and feed Y (y kg). It needs at least 10 units of protein (2 per kg of X, 1 per kg of Y) and at least 8 units of minerals (1 per kg of X, 2 per kg of Y).';
const LZI = {
 lzfm:() => lzBook(e => e.topic === 'form', {f5:['Book', 'Transport planning is a daily job for dairies, cement and FMCG firms: the cheapest way to send goods from plants to depots.']}).concat([
  lzNew({id:'fc1', topic:'form', q:'A furniture workshop makes chairs (x) and tables (y). A chair needs 3 h of carpentry and 1 h of polishing; a table needs 2 h and 2 h. Each week at most 120 carpentry hours and 80 polishing hours are available. Profit ₹500 per chair and ₹400 per table. Formulate the LPP for maximum profit.', tpl:T.lpp,
    p:{rows:[{n:'Carpentry (h)', u:[3, 2], amt:120, kind:'cap'}, {n:'Polishing (h)', u:[1, 2], amt:80, kind:'cap'}], obj:{n:'Profit (₹)', u:[500, 400]}, goal:'max', vars:['x = number of chairs', 'y = number of tables']}}, 'Commerce', 'Every product competes for the same scarce hours; the LPP finds the product mix that earns most from them.', 'Furniture workshop: carpentry and polishing hours'),
  lzNew({id:'fc2', topic:'form', q:'A canteen plans a meal from dish A (x servings) and dish B (y servings). A serving of A gives 10 g protein and 300 kcal and costs ₹40; a serving of B gives 5 g protein and 400 kcal and costs ₹30. The meal plan needs at least 100 g of protein and 4,800 kcal. Formulate the least-cost LPP.', tpl:T.lpp,
    p:{rows:[{n:'Protein (g)', u:[10, 5], amt:100, kind:'need'}, {n:'Energy (kcal)', u:[300, 400], amt:4800, kind:'need'}], obj:{n:'Cost (₹)', u:[40, 30]}, goal:'min', vars:['x = servings of dish A', 'y = servings of dish B']}}, 'Commerce', 'Canteens, hostels and animal-feed makers meet nutrition rules at the lowest food cost: a diet problem.', 'Canteen meal: protein and energy at least cost'),
  lzNew({id:'fc3', topic:'form', q:'Milk plants P and Q produce 60 and 40 thousand litres a day; towns A, B and C need 30, 40 and 30 thousand litres. Cost per thousand litres (₹ hundreds): P→A 5, P→B 7, P→C 4; Q→A 6, Q→B 3, Q→C 8. Let P send x to A and y to B. Formulate the least-cost LPP.', tpl:T.lpp,
    p:{tr:{S:[60, 40], D:[30, 40, 30], C:[[5, 7, 4], [6, 3, 8]], src:['P', 'Q'], dst:['A', 'B', 'C'], unit:'thousand litres'}, goal:'min'}}, 'Commerce', 'A dairy co-operative decides every day which plant supplies which town; every cell of the shipment table must be ≥ 0.', 'Dairy: two plants, three towns'),
  lzNew({id:'fx1', topic:'form', q:'A dealer has ₹50,000 and room for at most 60 items. A fan costs ₹1,000 (profit ₹150) and a cooler ₹2,500 (profit ₹400). Formulate the LPP for maximum profit.', tpl:T.lpp,
    p:{rows:[{n:'Space (items)', u:[1, 1], amt:60, kind:'cap'}, {n:'Money (₹)', u:[1000, 2500], amt:50000, kind:'cap'}], obj:{n:'Profit (₹)', u:[150, 400]}, goal:'max', vars:['x = number of fans', 'y = number of coolers']}}, 'Exam', '', 'Dealer: fans and coolers, space and money')]),
 lzgr:() => lzBook(e => e.topic === 'graph', {g9:['Exam', '', {z:{k:'lzgr', c:c_(2, 3, '<=', 12), quad:false, pts:[[1, 2], [2, 1], [2, 3], [-3, 2]], finL:'Answer:', fin:'(c) (2, 3)'}}], g10:['Book', '', {z:{k:'lzgr', c:c_(-1, 1, '>=', 0), quad:false, test:[0, 1], fin:'Yes', finL:'Is (0, 1) in it?'}}]}).concat([
  lzNew({id:'gc1', topic:'graph', q:'A shop has ₹1,000 to spend on boxes of pens at ₹40 (x) and files at ₹25 (y). Where does the budget line 40x + 25y = 1000 meet the axes?', tpl:T.icpt, p:{a:40, b:25, c:1000}}, 'Commerce', 'The budget line shows every mix that uses the whole budget; points under it leave money unspent.', 'Budget line 40x + 25y = 1000'),
  lzNew({id:'gc2', topic:'graph', q:'A supply contract needs at least 60 units of value: 3 per crate of A (x) and 2 per crate of B (y), i.e. 3x + 2y ≥ 60. Do you shade towards O or away from O?', tpl:T.side, p:{a:3, b:2, op:'>=', c:60}}, 'Commerce', 'A minimum order or target is a "≥" constraint: the acceptable plans lie on the far side of the line, away from doing nothing.', 'Minimum order 3x + 2y ≥ 60'),
  lzNew({id:'gc3', topic:'graph', q:'Machine hours: 2x + y = 100; labour hours: x + 3y = 150. At which plan are both resources fully used?', tpl:T.meet, p:{l1:{a:2, b:1, c:100}, l2:{a:1, b:3, c:150}}}, 'Commerce', 'Where two capacity lines cross, both resources are used to the full: such corners are the usual best plans.', 'Both resources used: 2x + y = 100, x + 3y = 150'),
  lzNew({id:'gx1', topic:'graph', q:'To graph −x + 2y ≤ 4, do you shade towards O or away from O?', tpl:T.side, p:{a:-1, b:2, op:'<=', c:4}}, 'Exam', '', 'Shade −x + 2y ≤ 4')]),
 lzrg:() => lzBook(e => e.topic === 'corner').concat(lzBook(e => e.tpl === T.feas), [
  lzNew(LP('rc1', 'corner', '', PLANTQ, PLANT, o_(30, 20), 'max', 'corners'), 'Commerce', 'Each corner is an extreme plan: make only A, only B, or the mix that uses both storage and labour fully.', 'Workshop: storage and labour'),
  lzNew(LP('rc2', 'corner', '', FEEDQ, FEED, o_(6, 5), 'min', 'corners'), 'Commerce', 'With "at least" constraints the region is open (unbounded): more feed always meets the need, it just costs more.', 'Poultry feed: protein and minerals (≥)'),
  lzNew({id:'rc3', topic:'region', q:`${PLANTQ} Is the plan x = 15, y = 20 feasible? (yes / no)`, tpl:T.feas, p:{cons:PLANT, x:15, y:20}}, 'Commerce', 'A manager checks a proposed plan against every limit before approving it.', 'Is 15 A + 20 B feasible?'),
  lzNew({id:'rx1', topic:'region', q:`${PLANTQ} Is the plan x = 25, y = 12 feasible? (yes / no)`, tpl:T.feas, p:{cons:PLANT, x:25, y:12}}, 'Exam', '', 'Is 25 A + 12 B feasible?')]),
 lzop:() => lzBook(e => ['e6', 'e11', 'e12', 'e13', 'q7', 'k1', 'k8', 'f1s', 'e7', 'e8', 'e9', 'e10', 'k11', 'k12', 'k13'].includes(e.id), {f1s:['Commerce', 'A trader with limited money and shop space chooses the stock mix that earns the most.'], k8:['Commerce', 'A bakery with limited flour and fat chooses how many cakes of each kind to bake for the largest profit.'], k11:['Commerce', 'When one product\'s profit changes, the best corner can move: managers re-run the LPP when prices change.'],
   k12:['Book', '', {z:{k:'lzop', cz:[[1, 5], [3, 5], [5, 8], [0, 2]], obj:o_(1, 2), sense:'max', fin:'No', finL:'Is 21 surely the maximum?'}}], k13:['Exam', '', {z:{k:'lzop', cz:[[3, 4], [0, 5]], obj:o_(1, 3), sense:'max', fin:'(c) q = 3p', finL:'With p = 1, q = 3 both corners give 15:'}}]}).concat([
  lzNew(LP('oc1', 'solve', '', `${PLANTQ} Profit ₹30 per unit of A and ₹20 per unit of B.`, PLANT, o_(30, 20), 'max', 'value'), 'Commerce', 'The best product mix uses both storage and labour fully: 20 of each earns ₹1,000 a week.', 'Workshop: best product mix'),
  lzNew(LP('oc2', 'solve', '', `${FEEDQ} Feed X costs ₹6 and feed Y ₹5 a kg.`, FEED, o_(6, 5), 'min', 'value'), 'Commerce', 'Least-cost feed mix; the region is unbounded, so the half-plane check confirms the minimum.', 'Poultry feed: least cost'),
  lzNew(LP('oc3', 'special', '', `${PLANTQ} The profit on A rises to ₹40 (B stays ₹20).`, PLANT, o_(40, 20), 'max', 'value'), 'Exam', '', 'Workshop: profit on A rises to ₹40 (a tie)')]),
 lzis:() => lzBook(e => e.topic === 'iso', {i12:['Book', '', {k0:300}], i13:['Book', '', {k0:180}]}).concat([
  lzNew(LP('ie6', 'iso', 'Book Ex 6', '', E6, o_(5, 3), 'max', 'point', {iso:true, q2:'Slide the iso-profit line 5x + 3y = k away from O: which corner does it touch last?'}), 'Book', '', 'Book Ex 6 · iso-profit 5x + 3y'),
  lzNew(LP('ie11', 'iso', 'Book Ex 11', '', E11, o_(3, 5), 'min', 'point', {iso:true, q2:'Slide the iso-cost line 3x + 5y = k towards O: which point does it touch last?'}), 'Book', '', 'Book Ex 11 · iso-cost 3x + 5y'),
  lzNew(LP('iq6', 'iso', 'Check your progress Q6(i)', '', Q6[0], o_(3, 2), 'max', 'point', {iso:true, q2:'Slide 3x + 2y = k away from O: which corner does it touch last?'}), 'Book', '', 'Q6(i) · iso-profit 3x + 2y'),
  lzNew(LP('ic1', 'iso', '', `${PLANTQ} Profit ₹30 per A and ₹20 per B.`, PLANT, o_(30, 20), 'max', 'point', {iso:true, q2:'Slide the iso-profit line 30x + 20y = k away from O: which plan does it touch last?'}), 'Commerce', 'An iso-profit line is every plan with the same profit; pushing it outwards is asking "can we earn more and still fit the limits?"', 'Workshop · iso-profit 30x + 20y'),
  lzNew(LP('ic2', 'iso', '', `${FEEDQ} Feed X costs ₹6 and feed Y ₹5 a kg.`, FEED, o_(6, 5), 'min', 'point', {iso:true, q2:'Slide the iso-cost line 6x + 5y = k towards O: which mix does it touch last?'}), 'Commerce', 'An iso-cost line is every mix with the same bill; pulling it in until it just touches the region gives the cheapest mix.', 'Poultry feed · iso-cost 6x + 5y'),
  lzNew(LP('ic3', 'iso', '', 'Bakery: cake A needs 200 g flour and 25 g fat, cake B 100 g flour and 50 g fat; 5 kg flour and 1 kg fat; profit ₹40 and ₹30.', BAK, o_(40, 30), 'max', 'point', {iso:true, q2:'Slide 40x + 30y = k away from O: which plan does it touch last?'}), 'Commerce', 'The bakery\'s best plan is where the profit line leaves the region.', 'Bakery · iso-profit 40x + 30y')])};
const LZG = {lzfm:['form'], lzgr:['graph'], lzrg:['corner', 'terms'], lzop:['solve', 'special'], lzis:['iso']};
const lzGen = k => () => { const tp = pick(LZG[k]), g = GEN[tp](), b = buildEx(Object.assign({id:'n' + Math.random().toString(36).slice(2, 8), topic:tp}, g));
  return {id:b.id, t:'New · ' + lzShort(g.q, 54), tag:'New', q:g.q, steps:b.steps, tpl:g.tpl.name, p:g.p, ans:b.ans, ansText:b.ansText, chk:b.check}; };

/* ----- commerce cards ----- */
const LZB = {
 lzfm:[['Product mix', 'Factories decide how much of each product to make when machine hours, labour and material are limited: maximise profit with ≤ constraints.'],
       ['Diet and feed mix', 'Hospitals, canteens and cattle-feed makers meet minimum nutrients at the least cost: minimise cost with ≥ constraints.'],
       ['Transport and distribution', 'Cement, milk and FMCG companies ship from plants to depots at the least freight cost; supply = demand, every route ≥ 0.']],
 lzgr:[['Budget line', 'px + qy = budget shows every affordable mix; the shaded side (≤) is all you can buy without borrowing.'],
       ['Targets and minimum orders', '"At least" targets (sales, nutrients, contract volumes) shade away from O: doing nothing never meets a target.'],
       ['Capacity lines', 'Each machine or worker gives one line. Where two lines cross, both are fully used: the plans worth checking first.']],
 lzrg:[['What the business can actually do', 'The feasible region is every plan that respects all limits at once. A plan outside it needs more money, time or space.'],
       ['Bottlenecks', 'The lines that form the edges of the region are the binding limits. A constraint that never touches the region (redundant) does not matter.'],
       ['Extreme plans', 'Corners are the "pure" plans: only one product, or the mix that exhausts two resources. The best plan is always one of them.']],
 lzop:[['Profit maximisation', 'Evaluate profit at each corner; the largest is the best production plan (if the region is bounded).'],
       ['Cost minimisation', 'For diet and transport problems the region is often open; the half-plane check makes sure the cheapest corner really is the minimum.'],
       ['When prices change', 'A new profit rate tilts the objective line. If it becomes parallel to an edge, two plans tie and every mix between them is equally good.']],
 lzis:[['Same-profit plans', 'Every point on an iso-profit line earns the same. Sliding it shows how far profit can be pushed before the limits stop you.'],
       ['Reading the slope', 'The slope of the iso-profit line is the trade-off between products: how much of B is worth one unit of A.'],
       ['Software does the same', 'Spreadsheet Solver and LP software search the corners just like this; with two variables you can see it on the graph.']]};

const LZT = {lzfm:['form', 'Watch it: from the data table to the feasible region', 'Each constraint of the LPP is drawn as soon as it is written; it cuts away the plans that break it. What is left is the feasible region.', 'constraint by constraint'],
 lzgr:['graph', 'Watch it: graphing an inequality step by step', 'Intercepts → the boundary line → the test point → the shaded half-plane. For two lines, the corner where they cross.', 'step by step'],
 lzrg:['region', 'Watch it: the feasible region and its corners', 'The constraints are added one at a time; then the corner points appear, each where two boundary lines cross.', 'constraints, then corners'],
 lzop:['opt', 'Watch it: the corner-point method', 'Z is worked out at every corner; then the best value is ringed and the line Z = best is drawn. On an open region the half-plane check decides.', 'corner by corner'],
 lzis:['extra', `Watch it: the iso-profit / iso-cost line slides ${NOT}`, 'The dashed line joins plans with the same Z. It slides parallel to itself until it last touches the region.', 'the line slides']};
Object.entries(LZT).forEach(([k, [tab, title, lead, plab]]) => {
  const r0 = RD[tab];
  RD[tab] = () => { const h = r0(), i = h.indexOf('</section>') + '</section>'.length; lzMounting = true;
    return h.slice(0, i) + `
 <section class="panel"><h2>${title}</h2><p class="note">${lead}</p>${player(k, plab)}<div class="scene"><div id="${k}G"></div><div id="${k}R"></div></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture and the tool above</h3>${xbox(k, {items:LZI[k], gen:lzGen(k), load:lzLoad(k), label:'Examples', preGen:3})}</section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${LZB[k].map(([a, b]) => bizCard(a, b)).join('')}</div></section>` + h.slice(i); };
});
/* ==== end XII10 UPGRADE ==== */

LAB.examples = EX;
