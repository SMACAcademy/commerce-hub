/* ================= Foundation lab F7 · Functions, Domain & Range =================
   Replaces the Functions lab made in another chat (all of its 13 sections are kept and extended). For Class 11 Ch 4–5
   (intervals, A × B, relations) and Ch 7.1 (functions, types, operations, composition), Class 12 Ch 3–5 (cost, revenue,
   profit and demand functions); commerce links: business domains (units, prices, capacity), price bands and tax slabs,
   demand and inverse demand, GST and discount chains, depreciation, ratios.
   Built on kit.js + fnd.js + xb.js. Every example carries d (the function as printed, with any stated domain or
   conditions) and res (the claimed results: dom, rng, val, fn, inv, fx …); tests/testF07.py recomputes each claim from
   d with its own parser (and SymPy for domains and ranges). */
const mixQ = t => { const o = shuffle(t.opts.map((x, i) => [x, i])); return {...t, opts:o.map(x => x[0]), a:o.findIndex(x => x[1] === t.a)}; };
const tryM = t => tryIt(mixQ(t));
const RF = LAB.render, AF = LAB.after;
const stat = (label, val, cls = '') => `<div class="stat ${cls}"><span>${label}</span><b>${val}</b></div>`;
const I = (t, tag, d, res, q, steps, biz) => ({t, tag, d, res, q, steps, biz});
const stripT = s => String(s).replace(/<[a-zA-Z\/][^>]*>/g, '');

/* =========================================================================================
   SETS OF REAL NUMBERS: unions of intervals and points
   ========================================================================================= */
const INF = Infinity;
const Iv = (lo, hi, lc, hc) => ({lo, hi, lc:!!lc && isFinite(lo), hc:!!hc && isFinite(hi)});
const ALL = () => [Iv(-INF, INF)];
function norm(S){
  const a = S.filter(J => J.lo < J.hi || (J.lo === J.hi && J.lc && J.hc)).map(J => ({...J}));
  a.sort((p, q) => p.lo - q.lo || (q.lc - p.lc));
  const out = [];
  for (const J of a){
    const L = out[out.length - 1];
    if (L && (L.hi > J.lo || (L.hi === J.lo && (L.hc || J.lc)))){ if (J.hi > L.hi){ L.hi = J.hi; L.hc = J.hc; } else if (J.hi === L.hi) L.hc = L.hc || J.hc; }
    else out.push(J);
  }
  return out;
}
function inter(A, B){
  const out = [];
  for (const a of A) for (const b of B){
    let lo, lc, hi, hc;
    if (a.lo > b.lo){ lo = a.lo; lc = a.lc; } else if (b.lo > a.lo){ lo = b.lo; lc = b.lc; } else { lo = a.lo; lc = a.lc && b.lc; }
    if (a.hi < b.hi){ hi = a.hi; hc = a.hc; } else if (b.hi < a.hi){ hi = b.hi; hc = b.hc; } else { hi = a.hi; hc = a.hc && b.hc; }
    out.push(Iv(lo, hi, lc, hc));
  }
  return norm(out);
}
const uni = (A, B) => norm(A.concat(B));
const inS = (S, v) => S.some(J => (v > J.lo || (v === J.lo && J.lc)) && (v < J.hi || (v === J.hi && J.hc)));
const without = (S, pts) => pts.reduce((A, p) => inter(A, [Iv(-INF, p), Iv(p, INF)]), S);
/* endpoint text: whole numbers plain (no grouping, so commas only separate), small fractions as a/b */
function fv(v){
  if (v === INF) return '∞'; if (v === -INF) return M + '∞'; if (Math.abs(v) < 1e-12) return '0';
  const s = v < 0 ? M : '', a = Math.abs(v);
  for (const d of [1, 2, 3, 4, 5, 6, 8, 9, 10, 12]){ const n = Math.round(a * d); if (Math.abs(n / d - a) < 1e-9) return s + (d === 1 ? String(n) : n + '/' + d); }
  return s + String(+a.toFixed(4));
}
function fmtSet(S0){
  const S = norm(S0);
  if (S.Z) return 'ℤ';
  if (!S.length) return '∅';
  if (S[0].lo === -INF && S[S.length - 1].hi === INF){
    let ok = true; const pts = [];
    for (let i = 0; i < S.length - 1; i++){ if (S[i].hi === S[i + 1].lo && !S[i].hc && !S[i + 1].lc) pts.push(S[i].hi); else { ok = false; break; } }
    if (ok) return pts.length ? 'ℝ ' + M + ' {' + pts.map(fv).join(', ') + '}' : 'ℝ';
  }
  const parts = []; let buf = [];
  const flush = () => { if (buf.length){ parts.push('{' + buf.map(fv).join(', ') + '}'); buf = []; } };
  for (const J of S){ if (J.lo === J.hi){ buf.push(J.lo); continue; } flush(); parts.push((J.lc ? '[' : '(') + fv(J.lo) + ', ' + fv(J.hi) + (J.hc ? ']' : ')')); }
  flush(); return parts.join(' ∪ ');
}
/* interval arithmetic for the conveyor belt (x appears once) */
const shiftS = (S, k) => norm(S.map(J => Iv(J.lo + k, J.hi + k, J.lc, J.hc)));
function scaleS(S, k){
  if (k === 0) return S.length ? [Iv(0, 0, true, true)] : [];
  if (k > 0) return norm(S.map(J => Iv(J.lo * k, J.hi * k, J.lc, J.hc)));
  return norm(S.map(J => Iv(J.hi * k, J.lo * k, J.hc, J.lc)));
}
function evenMap(S, g){
  const out = [];
  for (const J of S){
    if (inS([J], 0)){ const L = g(Math.abs(J.lo)), H = g(Math.abs(J.hi)); out.push(Iv(0, Math.max(L, H), true, L > H ? J.lc : H > L ? J.hc : (J.lc || J.hc))); }
    else if (J.lo >= 0) out.push(Iv(g(J.lo), g(J.hi), J.lc, J.hc)); else out.push(Iv(g(-J.hi), g(-J.lo), J.hc, J.lc));
  }
  return norm(out);
}
const squareS = S => evenMap(S, v => v * v), absS = S => evenMap(S, v => v);
const sqrtS = S => norm(inter(S, [Iv(0, INF, true)]).map(J => Iv(Math.sqrt(J.lo), Math.sqrt(J.hi), J.lc, J.hc)));
function recipS(S){
  const out = [];
  for (const P of inter(S, [Iv(0, INF)])) out.push(Iv(P.hi === INF ? 0 : 1 / P.hi, P.lo === 0 ? INF : 1 / P.lo, P.hi === INF ? false : P.hc, P.lo === 0 ? false : P.lc));
  for (const N of inter(S, [Iv(-INF, 0)])) out.push(Iv(N.hi === 0 ? -INF : 1 / N.hi, N.lo === -INF ? 0 : 1 / N.lo, N.hi === 0 ? false : N.hc, N.lo === -INF ? false : N.lc));
  return norm(out);
}
function sinS(S){
  return norm(S.map(J => { if (!isFinite(J.lo) || !isFinite(J.hi) || J.hi - J.lo >= 2 * Math.PI) return Iv(-1, 1, true, true);
    let mn = INF, mx = -INF; for (let i = 0; i <= 4000; i++){ const v = Math.sin(J.lo + (J.hi - J.lo) * i / 4000); mn = Math.min(mn, v); mx = Math.max(mx, v); }
    return Iv(+mn.toFixed(4), +mx.toFixed(4), true, true); }));
}

/* ---------- reading a set the way students write it ----------
   ℝ · R · all real numbers · ℝ − {3, 4} · R-{3} · [4, ∞) · (-inf, 2) U (3, inf) · {0, 1, 4} · (−∞, 2) ∪ {3}
   x ≥ 4 · -4 <= x <= 4 · x < -2 or x > 2 · x ≠ 3 · x != 3 and x != 4 · ℤ / Z / integers */
function numV(t){
  t = String(t).trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(/^\+/, '');
  if (/^-?(∞|inf|infinity)$/i.test(t)) return t.startsWith('-') ? -INF : INF;
  const v = parseAns(t); return isFinite(v) ? v : NaN;
}
function splitOn(s, re){ const out = []; let d = 0, cur = '';
  for (let i = 0; i < s.length; i++){ const c = s[i]; if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--;
    const m = d === 0 ? s.slice(i).match(re) : null; if (m && m.index === 0 && m[0].length){ out.push(cur); cur = ''; i += m[0].length - 1; continue; } cur += c; }
  out.push(cur); return out.map(x => x.trim()).filter(x => x); }
function parseIneq(s){
  const t = s.replace(/≤|=<|<=/g, '≤').replace(/≥|=>|>=/g, '≥').replace(/≠|!=|=\/=|<>/g, '≠').replace(/[−–]/g, '-').replace(/\s/g, '');
  let m;
  if ((m = t.match(/^([^<>≤≥≠]+)(<|≤)[a-z](<|≤)([^<>≤≥≠]+)$/))){ const a = numV(m[1]), b = numV(m[4]); if (isNaN(a) || isNaN(b)) return null; return norm([Iv(a, b, m[2] === '≤', m[3] === '≤')]); }
  if ((m = t.match(/^([^<>≤≥≠]+)(>|≥)[a-z](>|≥)([^<>≤≥≠]+)$/))){ const a = numV(m[4]), b = numV(m[1]); if (isNaN(a) || isNaN(b)) return null; return norm([Iv(a, b, m[3] === '≥', m[2] === '≥')]); }
  if ((m = t.match(/^[a-z](<|≤|>|≥|≠|=)(.+)$/)) || (m = t.match(/^(.+?)(<|≤|>|≥|≠|=)[a-z]$/))){
    const left = /^[a-z]/.test(t), op0 = m[1].length === 1 && /[<≤>≥≠=]/.test(m[1]) ? m[1] : m[2], val = numV(left ? m[2] : m[1]);
    if (isNaN(val)) return null; const flip = {'<':'>', '>':'<', '≤':'≥', '≥':'≤', '≠':'≠', '=':'='}, op = left ? op0 : flip[op0];
    return op === '<' ? [Iv(-INF, val)] : op === '≤' ? [Iv(-INF, val, 0, 1)] : op === '>' ? [Iv(val, INF)] : op === '≥' ? [Iv(val, INF, 1)] : op === '=' ? [Iv(val, val, 1, 1)] : [Iv(-INF, val), Iv(val, INF)];
  }
  return null;
}
function parseRS(s0){
  let s = String(s0).trim().replace(/[−–]/g, '-').replace(/\\/g, '-').replace(/\s+/g, ' ');
  if (!s) return null;
  if (/^(ℤ|z|integers|all integers|the integers)$/i.test(s)){ const Z = []; Z.Z = true; return Z; }
  if (/^(∅|phi|φ|\{\s*\}|empty( set)?|none|no real (x|value|number)s?)$/i.test(s)) return [];
  if (/^(ℝ|r|all reals?|all real numbers?|every real number|\(-(∞|inf|infinity), ?(∞|inf|infinity)\))$/i.test(s)) return ALL();
  let m = s.match(/^(?:ℝ|R|all real numbers?)\s*-\s*\{(.*)\}$/i);
  if (m){ const pts = splitOn(m[1], /^,/).map(numV); return pts.some(isNaN) ? null : without(ALL(), pts); }
  if (/[a-z]/i.test(s.replace(/inf(inity)?|sqrt|pi|log|ln|\bor\b|\band\b|\bu\b/gi, '')) && /[<>≤≥≠=]/.test(s)){
    const ors = splitOn(s, /^(\s+or\s+|\s*∪\s*|\s*;\s*)/i); let R = [];
    for (const o of ors){ const ands = splitOn(o, /^(\s+and\s+|\s*,\s*)/i); let A = ALL();
      for (const a of ands){ const p = parseIneq(a); if (!p) return null; A = inter(A, p); } R = uni(R, A); }
    return R;
  }
  const parts = splitOn(s, /^(\s*∪\s*|\s+[uU]\s+|[uU](?=[\[\(\{])|\s+or\s+)/); let R = [];
  for (let p of parts){
    p = p.trim(); if (/^\{.*\}$/.test(p)){ const v = splitOn(p.slice(1, -1), /^,/).map(numV); if (v.some(isNaN)) return null; R = uni(R, v.map(x => Iv(x, x, 1, 1))); continue; }
    const q = p.match(/^([\[\(\]])(.+),(.+)([\]\)\[])$/); if (!q) return null;
    const a = numV(q[2]), b = numV(q[3]); if (isNaN(a) || isNaN(b) || a > b) return null;
    R = uni(R, [Iv(a, b, q[1] === '[', q[4] === ']')]);
  }
  return R;
}
const sameSet = (A, B) => { if (!A || !B) return false; if (A.Z || B.Z) return !!A.Z && !!B.Z; const a = norm(A), b = norm(B); return a.length === b.length && a.every((J, i) => { const K = b[i];
  const eq = (x, y) => x === y || Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(x)); return eq(J.lo, K.lo) && eq(J.hi, K.hi) && J.lc === K.lc && J.hc === K.hc; }); };
const chkRS = target => v => { if (!String(v).trim()) return 'blank'; const u = parseRS(v); if (!u) return 'no'; return sameSet(u, parseRS(target)) ? 'ok' : 'no'; };
const RS = target => ({ans:NaN, ansText:target, check:chkRS(target), ph:'e.g. [2, ∞) · ℝ − {3} · x ≥ 2'});
const S_ = s => parseRS(s);   // a set from its printed form

/* =========================================================================================
   FUNCTIONS AS PRINTED → JavaScript (the test has its own parser for the same text)
   ========================================================================================= */
const SUP = {'⁰':'0', '¹':'1', '²':'2', '³':'3', '⁴':'4', '⁵':'5', '⁶':'6', '⁷':'7', '⁸':'8', '⁹':'9', '⁻':'-', 'ˣ':'x'};
const FN = {sqrt:'Math.sqrt', abs:'Math.abs', floor:'Math.floor', log:'Math.log', sin:'Math.sin', cos:'Math.cos', sgn:'Math.sign', cbrt:'Math.cbrt'};
function toJS(src, v){
  let s = String(src).replace(/<[a-zA-Z\/][^>]*>/g, '').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '').replace(/(sqrt|abs|floor|log|sin|cos|sgn|cbrt)(?!\()([a-z0-9.]+)/g, '$1($2)');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣ]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')');
  s = s.replace(/\|([^|]+)\|/g, 'abs($1)').replace(/\[([^\]]+)\]/g, 'floor($1)').replace(/∛\(/g, 'cbrt(').replace(/√\(/g, 'sqrt(').replace(/√([a-z0-9.]+)/g, 'sqrt($1)');
  const raw = s.match(/[0-9]*\.?[0-9]+|[a-zA-Z]+|[-+*/^(),]/g) || [];
  const tk = raw.flatMap(t => /^[a-zA-Z]+$/.test(t) && !FN[t] ? [...t] : [t]);
  let out = '', prev = null;
  for (const t of tk){
    let kind, txt;
    if (/^[0-9.]/.test(t)){ kind = 'n'; txt = t; }
    else if (/^[a-zA-Z]+$/.test(t)){
      if (FN[t]){ kind = 'f'; txt = FN[t]; } else if (t === v){ kind = 'n'; txt = 'v_'; } else if (t === 'e'){ kind = 'n'; txt = 'Math.E'; }
      else throw new Error('unknown name ' + t + ' in ' + src);
    } else if (t === '('){ kind = '('; txt = '('; } else if (t === ')'){ kind = ')'; txt = ')'; } else { kind = 'o'; txt = t === '^' ? '**' : t; }
    if (prev && (prev === 'n' || prev === ')') && (kind === 'n' || kind === 'f' || kind === '(')) out += '*';
    if (t === '-' && (prev === null || prev === '(' || prev === ',')) txt = '0-';
    else if (t === '-' && prev === 'o') txt = '(-1)*';
    out += txt; prev = kind;
  }
  return out;
}
function cmpFn(c, v){
  const t = c.replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=');
  const parts = t.split(/(<=|>=|!=|<|>|=)/);
  const ev = e => new Function('v_', 'return ' + toJS(e, v));
  const op = (o, a, b) => o === '<' ? a < b : o === '<=' ? a <= b : o === '>' ? a > b : o === '>=' ? a >= b : o === '=' ? Math.abs(a - b) < 1e-12 : Math.abs(a - b) >= 1e-12;
  if (parts.length === 3){ const L = ev(parts[0]), R = ev(parts[2]); return x => op(parts[1], L(x), R(x)); }
  const A = ev(parts[0]), B = ev(parts[2]), C = ev(parts[4]); return x => op(parts[1], A(x), B(x)) && op(parts[3], B(x), C(x));
}
/* d = {v, fx} or {v, pw:[[expr, cond], …]}, optional d.dom (stated domain, printed set); returns f(x) (NaN outside) */
function fnOf(d){
  const v = d.v || 'x', D = d.dom ? S_(d.dom) : null;
  let g;
  if (d.fx){ const h = new Function('v_', 'return ' + toJS(d.fx, v)); g = x => { const y = h(x); return typeof y === 'number' && isFinite(y) ? y : NaN; }; }
  else { const P = d.pw.map(([e, c]) => [new Function('v_', 'return ' + toJS(e, v)), cmpFn(c, v)]); g = x => { for (const [h, c] of P) if (c(x)) { const y = h(x); return isFinite(y) ? y : NaN; } return NaN; }; }
  return D ? (x => inS(D, x) ? g(x) : NaN) : g;
}
const pwHtml = (name, pw, v = 'x') => `<span class="pw">${name}(${v}) = <span class="br">{</span><table>${pw.map(([e, c]) => `<tr><td>${e},</td><td>${c}</td></tr>`).join('')}</table></span>`;
const fDisp = (d, name = 'f') => d.pw ? pwHtml(name, d.pw, d.v || 'x') : `${name}(${d.v || 'x'}) = ${d.fx}`;

/* =========================================================================================
   DRAWING
   ========================================================================================= */
const tickOf = (lo, hi) => { const t = niceTicks(lo, hi, 6); return t.length > 1 ? t[1] - t[0] : (hi - lo) / 4; };
const planeT = o => plane(Object.assign({}, o, {step:o.step || tickOf(o.x0, o.x1), stepY:o.stepY || tickOf(o.y0, o.y1)}));
function curve(P, f, w, color, upto = Infinity, width = 2.6, dash = ''){
  const {x0, x1, y0, y1} = w, span = y1 - y0, N = 600; let d = '', on = false, py = null, pdy = null;
  for (let i = 0; i <= N; i++){
    const x = x0 + (x1 - x0) * i / N; if (x > upto) break; const y = f(x);
    const dy = py != null && isFinite(y) ? Math.abs(y - py) : null;
    const jump = dy != null && (dy > 0.3 * span || (pdy != null && dy > 0.02 * span && dy > 6 * pdy + 1e-9));
    if (!isFinite(y) || y < y0 - span || y > y1 + span || jump){ on = false; py = isFinite(y) ? y : null; pdy = null; continue; }
    d += `${on ? 'L' : 'M'}${P.X(x).toFixed(1)},${P.Y(Math.max(y0 - 0.2 * span, Math.min(y1 + 0.2 * span, y))).toFixed(1)}`; on = true; pdy = dy; py = y;
  }
  return `<path d="${d}" fill="none" style="stroke:${color};stroke-width:${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}
const inW = (w, x, y) => x >= w.x0 - 1e-9 && x <= w.x1 + 1e-9 && y >= w.y0 - 1e-9 && y <= w.y1 + 1e-9;
const dotS = (P, w, x, y, color, open, r = 5.5) => !inW(w, x, y) ? '' : `<circle cx="${P.X(x)}" cy="${P.Y(y)}" r="${r}" style="fill:${open ? 'var(--paper)' : color};stroke:${color};stroke-width:2.2"/>`;
const clampY = (w, y) => Math.max(w.y0, Math.min(w.y1, y));
const clampX = (w, x) => Math.max(w.x0, Math.min(w.x1, x));
/* a set painted along the x-axis (domain bar) or the y-axis (range shadow) */
function setBar(P, w, S, axis, color, off = 9){
  if (!S || S.Z) return '';
  let g = '';
  for (const J of norm(S)){
    const a = axis === 'x' ? clampX(w, J.lo) : clampY(w, J.lo), b = axis === 'x' ? clampX(w, J.hi) : clampY(w, J.hi);
    if (axis === 'x'){ const y = P.Y(clampY(w, 0)) + off; if (J.lo === J.hi){ if (J.lo >= w.x0 && J.lo <= w.x1) g += `<circle cx="${P.X(J.lo)}" cy="${y}" r="4.5" style="fill:${color}"/>`; continue; }
      if (b <= a) continue; g += `<line x1="${P.X(a)}" x2="${P.X(b)}" y1="${y}" y2="${y}" style="stroke:${color};stroke-width:7;stroke-linecap:butt;opacity:.55"/>`;
      if (isFinite(J.lo) && J.lo >= w.x0) g += `<circle cx="${P.X(J.lo)}" cy="${y}" r="4.5" style="fill:${J.lc ? color : 'var(--paper)'};stroke:${color};stroke-width:2"/>`;
      if (isFinite(J.hi) && J.hi <= w.x1) g += `<circle cx="${P.X(J.hi)}" cy="${y}" r="4.5" style="fill:${J.hc ? color : 'var(--paper)'};stroke:${color};stroke-width:2"/>`; }
    else { const x = P.X(clampX(w, 0)) - off; if (J.lo === J.hi){ if (J.lo >= w.y0 && J.lo <= w.y1) g += `<circle cx="${x}" cy="${P.Y(J.lo)}" r="4.5" style="fill:${color}"/>`; continue; }
      if (b <= a) continue; g += `<line x1="${x}" x2="${x}" y1="${P.Y(a)}" y2="${P.Y(b)}" style="stroke:${color};stroke-width:7;stroke-linecap:butt;opacity:.55"/>`;
      if (isFinite(J.lo) && J.lo >= w.y0) g += `<circle cx="${x}" cy="${P.Y(J.lo)}" r="4.5" style="fill:${J.lc ? color : 'var(--paper)'};stroke:${color};stroke-width:2"/>`;
      if (isFinite(J.hi) && J.hi <= w.y1) g += `<circle cx="${x}" cy="${P.Y(J.hi)}" r="4.5" style="fill:${J.hc ? color : 'var(--paper)'};stroke:${color};stroke-width:2"/>`; }
  }
  return g;
}
/* an automatic window: x from the stated domain (or −6…6), y from the values seen */
function autoWin(d, f){
  if (d.win && d.win.y0 != null && d.win.x0 != null) return d.win;
  let x0 = -6, x1 = 6;
  if (d.win && d.win.x0 != null){ x0 = d.win.x0; x1 = d.win.x1; }
  else if (d.dom){ const D = S_(d.dom); if (D && D.length){ const lo = D[0].lo, hi = D[D.length - 1].hi; if (isFinite(lo) && isFinite(hi)){ const m = Math.max(1, 0.15 * (hi - lo)); x0 = lo - m; x1 = hi + m; } else if (isFinite(lo)){ x0 = lo - 1; x1 = lo + 12; } else if (isFinite(hi)){ x0 = hi - 12; x1 = hi + 1; } } }
  const ys = []; for (let i = 0; i <= 400; i++){ const y = f(x0 + (x1 - x0) * i / 400); if (isFinite(y)) ys.push(y); }
  ys.sort((p, q) => p - q); let y0 = ys.length ? ys[Math.floor(ys.length * 0.03)] : -5, y1 = ys.length ? ys[Math.floor(ys.length * 0.97)] : 5;
  if (y1 - y0 < 2){ y0 -= 1; y1 += 1; } const m = 0.12 * (y1 - y0); y0 -= m; y1 += m;
  if (y0 > 0 && y0 < 0.4 * (y1 - y0)) y0 = -0.1 * (y1 - y0); if (y1 < 0 && -y1 < 0.4 * (y1 - y0)) y1 = 0.1 * (y1 - y0);
  return Object.assign({x0, x1, y0, y1}, d.win && d.win.y0 != null ? {y0:d.win.y0, y1:d.win.y1} : {});
}
const sceneBox = (pre, side = '') => `<div class="scene"><div id="${pre}G"></div><div><div id="${pre}R"></div>${side}</div></div>`;

/* ---------- printing numbers and polynomials the book's way ---------- */
const SUPD = {'0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹', '-':'⁻'};
const sp = s => [...String(s)].map(c => SUPD[c]).join('');
const nn = n => n < 0 ? M + Math.abs(n) : String(n);
const gcdI = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b){ [a, b] = [b, a % b]; } return a || 1; };
const frac = (p, q) => { if (q < 0){ p = -p; q = -q; } const g = gcdI(p, q); p /= g; q /= g; return q === 1 ? nn(p) : `${nn(p)}/${q}`; };
function pp(cs, v = 'x'){
  const n = cs.length - 1; let s = '';
  cs.forEach((c, i) => { const e = n - i; if (!c) return; const ac = Math.abs(c), body = (ac === 1 && e > 0 ? '' : String(+ac.toFixed(4))) + (e > 0 ? v : '') + (e > 1 ? sp(e) : '');
    s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? M : '') + body; });
  return s || '0';
}
const xm = (a, v = 'x') => a < 0 ? `${v} + ${fv(-a)}` : a === 0 ? v : `${v} − ${fv(a)}`;   // "x − a"
const nz = (lo, hi) => { let r; do { r = rnd(lo, hi); } while (!r); return r; };

/* lab-only styles (symbol cards, number lines, machine, belt) */
document.head.insertAdjacentHTML('beforeend', `<style>
.symgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.symgrid button{border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);padding:10px 8px;font:inherit;cursor:pointer;min-height:74px;text-align:center}
.symgrid button b{display:block;font-size:22px;font-family:var(--f-mono)}
.symgrid button span{display:none;font-size:13px;line-height:1.35}
.symgrid button.on b{font-size:15px}.symgrid button.on span{display:block}
.nl svg,.mach svg{width:100%;height:auto}
.belt{display:flex;flex-wrap:wrap;gap:6px;align-items:stretch}
.belt .st{border:1px solid var(--line);border-radius:10px;padding:6px 9px;background:var(--paper);min-width:0;opacity:.25;transition:opacity .2s}
.belt .st.on{opacity:1}.belt .st .e{font-family:var(--f-mono);font-size:13px}.belt .st .s{font-family:var(--f-mono);font-weight:700;color:var(--a3)}
.belt .op{align-self:center;font-size:12px;color:var(--muted);max-width:130px;opacity:.25}.belt .op.on{opacity:1}
.pairgrid{display:grid;gap:4px;overflow-x:auto}.pairgrid button{font:inherit;font-size:12px;padding:5px 2px;border:1px solid var(--line);border-radius:6px;background:var(--paper);color:var(--ink);cursor:pointer;min-width:44px}
.pairgrid button.on{background:color-mix(in srgb,var(--a1) 22%,var(--paper));border-color:var(--a1)}.pairgrid .hd{font-weight:700;text-align:center;padding:5px 2px;font-size:13px}
</style>`);

/* =========================================================================================
   THE GENERAL GRAPH SCENE
   modes: 'trace' (the pen draws the graph, the domain bar grows) · 'hline' (a horizontal line sweeps up; the range
   shadow fills in) · 'show' (static)
   ========================================================================================= */
function gScene(pre, it, t, mode = 'trace', opt = {}){
  const d = it.d, f = fnOf(d), w = opt.win || autoWin(d, f), P = planeT({x0:w.x0, x1:w.x1, y0:w.y0, y1:w.y1, id:pre, W:520, H:340});
  const R = it.res || {}, Dm = R.dom ? S_(R.dom) : null, Rg = R.rng ? S_(R.rng) : null;
  let ex = '';
  for (const a of (d.asym && d.asym.x) || []) ex += `<line x1="${P.X(a)}" x2="${P.X(a)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:var(--muted);stroke-dasharray:5 4"/>`;
  for (const b of (d.asym && d.asym.y) || []) ex += `<line x1="${P.X(w.x0)}" x2="${P.X(w.x1)}" y1="${P.Y(b)}" y2="${P.Y(b)}" style="stroke:var(--a2);stroke-dasharray:5 4"/>`;
  const xc = mode === 'trace' ? w.x0 + t * (w.x1 - w.x0) : Infinity;
  if (opt.ghost) ex += curve(P, opt.ghost, w, 'var(--muted)', Infinity, 1.6, '5 4');
  ex += curve(P, f, w, 'var(--a1)', xc);
  let dots = '';
  if (Dm && !Dm.Z && !d.noEnds) for (const J of norm(Dm)) for (const [e, c, s] of [[J.lo, J.lc, 1], [J.hi, J.hc, -1]]){
    if (!isFinite(e) || e > xc) continue; const y = c ? f(e) : f(e + s * 1e-7); if (isFinite(y)) dots += dotS(P, w, e, y, 'var(--a1)', !c);
    if (J.lo === J.hi) break; }
  for (const [x, y, o] of d.marks || []) if (x <= xc) dots += dotS(P, w, x, y, 'var(--a1)', o);
  let msg = '';
  if (mode === 'trace'){
    if (Dm) ex += setBar(P, w, t >= 0.999 ? Dm : inter(Dm, [Iv(-INF, xc, 0, 1)]), 'x', 'var(--a3)');
    if (Rg && t >= 0.999) ex += setBar(P, w, Rg, 'y', 'var(--a2)');
    const y = f(xc);
    if (t < 0.999){ if (isFinite(y)) dots += dotS(P, w, xc, clampY(w, y), 'var(--a2)', false, 6.5) + `<line x1="${P.X(xc)}" x2="${P.X(xc)}" y1="${P.Y(clampY(w, 0))}" y2="${P.Y(clampY(w, y))}" style="stroke:var(--a2);stroke-dasharray:3 3"/>`;
      else ex += `<line x1="${P.X(xc)}" x2="${P.X(xc)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:#d9534f;stroke-dasharray:3 4;opacity:.6"/>`;
      msg = isFinite(y) ? `${d.v || 'x'} = ${fmt(xc, 2)} → f = <b>${fmt(y, 3)}</b>` : `${d.v || 'x'} = ${fmt(xc, 2)}: <b style="color:#d9534f">no output</b> (not in the domain)`; }
    else msg = 'Green bar on the x-axis = the domain (inputs used). Orange bar on the y-axis = the range (outputs reached).';
  } else if (mode === 'hline'){
    const yl = w.y0 + t * (w.y1 - w.y0), N = 2400, hits = [];
    let pv = null, px = null;
    for (let i = 0; i <= N; i++){ const x = w.x0 + (w.x1 - w.x0) * i / N, y = f(x); if (!isFinite(y)){ pv = null; continue; } const dd = y - yl;
      if (Math.abs(dd) < 1e-9) hits.push(x); else if (pv != null && Math.sign(pv) !== Math.sign(dd) && Math.abs(dd - pv) < 0.3 * (w.y1 - w.y0)) hits.push(px + (x - px) * (-pv) / (dd - pv));
      pv = dd; px = x; }
    const inR = Rg ? (Rg.Z ? Math.abs(yl - Math.round(yl)) < 1e-9 : inS(Rg, yl)) : hits.length > 0;
    if (Rg) ex += setBar(P, w, Rg.Z ? Rg : inter(Rg, [Iv(-INF, yl, 0, 1)]), 'y', 'var(--a2)');
    if (Dm) ex += setBar(P, w, Dm, 'x', 'var(--a3)');
    const col = inR ? 'var(--a3)' : '#d9534f';
    ex += `<line x1="${P.X(w.x0)}" x2="${P.X(w.x1)}" y1="${P.Y(yl)}" y2="${P.Y(yl)}" style="stroke:${col};stroke-width:2;stroke-dasharray:7 5"/>`;
    if (inR) hits.slice(0, 6).forEach(x => dots += dotS(P, w, x, yl, 'var(--a3)', false, 6));
    msg = inR ? `y = ${fmt(yl, 2)} <b style="color:var(--a3)">is in the range</b>${hits.length ? `: f(${d.v || 'x'}) = ${fmt(yl, 2)} at ${d.v || 'x'} ≈ ${hits.slice(0, 3).map(x => fmt(x, 2)).join(', ')}` : ''}.`
      : `y = ${fmt(yl, 2)} <b style="color:#d9534f">is not in the range</b>: no input in the domain gives it.`;
  } else { if (Dm) ex += setBar(P, w, Dm, 'x', 'var(--a3)'); if (Rg) ex += setBar(P, w, Rg, 'y', 'var(--a2)'); }
  if (opt.extra) ex += opt.extra(P, w, t);
  $('#' + pre + 'G').innerHTML = P.svg('graph of ' + stripT(it.t)).replace('</svg>', ex + dots + '</svg>');
  const box = $('#' + pre + 'R');
  if (box) box.innerHTML = `<div class="stats-row">${R.dom ? stat('Domain', R.dom, 'a3') : ''}${R.rng ? stat('Range', R.rng, 'a2') : ''}${opt.stats ? opt.stats(t) : ''}</div><p class="note" style="margin:6px 0 0">${opt.msg ? opt.msg(t) : msg}</p>`;
}
const gLoad = (pre, mode, secs = 5, opt) => it => playLoop(pre, secs, t => gScene(pre, it, t, typeof mode === 'function' ? mode(it) : mode, typeof opt === 'function' ? opt(it) : opt), 1);

/* number lines: rows appear one by one and paint left to right */
function nlScene(pre, rows, view, t){
  const [L, Rr] = view, W = 520, rowH = 54, H = 26 + rows.length * rowH, x0 = 18, x1 = W - 18, X = v => x0 + (Math.max(L, Math.min(Rr, v)) - L) / (Rr - L) * (x1 - x0);
  let g = ''; const n = rows.length;
  rows.forEach((r, i) => {
    const y = 34 + i * rowH, f = Math.max(0, Math.min(1, t * n - i)), col = r.color || 'var(--a1)';
    g += `<text x="${x0}" y="${y - 14}" style="fill:var(--ink);font-size:13px;font-weight:${r.bold ? 700 : 500}">${r.label}</text><line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" style="stroke:var(--muted)"/>`;
    const tk = niceTicks(L, Rr, 10); tk.forEach(v => g += `<line x1="${X(v)}" x2="${X(v)}" y1="${y - 4}" y2="${y + 4}" style="stroke:var(--muted)"/><text x="${X(v)}" y="${y + 17}" text-anchor="middle" style="fill:var(--muted);font-size:11px">${fv(v)}</text>`);
    if (f <= 0) return; const edge = L + f * (Rr - L);
    for (const J of r.set.Z ? [] : norm(r.set)){
      if (J.lo === J.hi){ if (J.lo <= edge) g += `<circle cx="${X(J.lo)}" cy="${y}" r="5.5" style="fill:${col}"/>`; continue; }
      const a = Math.max(L, J.lo), b = Math.min(edge, J.hi); if (b > a) g += `<line x1="${X(a)}" x2="${X(b)}" y1="${y}" y2="${y}" style="stroke:${col};stroke-width:${r.bold ? 7 : 5};opacity:.8"/>`;
      if (J.lo === -INF && L <= edge) g += `<path d="M${x0 - 2},${y} l9,-6 v12z" style="fill:${col}"/>`;
      if (J.hi === INF && f >= 1) g += `<path d="M${x1 + 2},${y} l-9,-6 v12z" style="fill:${col}"/>`;
      if (isFinite(J.lo) && J.lo >= L && J.lo <= edge) g += `<circle cx="${X(J.lo)}" cy="${y}" r="5.5" style="fill:${J.lc ? col : 'var(--paper)'};stroke:${col};stroke-width:2.2"/>`;
      if (isFinite(J.hi) && J.hi <= Rr && J.hi <= edge) g += `<circle cx="${X(J.hi)}" cy="${y}" r="5.5" style="fill:${J.hc ? col : 'var(--paper)'};stroke:${col};stroke-width:2.2"/>`;
    }
  });
  $('#' + pre + 'G').innerHTML = `<div class="nl"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="number lines">${g}</svg></div>`;
}

/* =========================================================================================
   0 · START
   ========================================================================================= */
RF.start = () => `
<section class="panel">
 <div class="eyebrow">Foundation lab · Class 11 Ch 4–5 and 7.1 · Class 12 Ch 3–5 · cost, revenue, demand and tax functions</div>
 <h2>Which inputs are allowed, and which outputs can you get?</h2>
 <p class="lede">A function is a rule that gives exactly one output for each input. Three questions run through this whole lab. <b>Domain</b>: which inputs can the machine take without breaking? (Domain = Door.) <b>Codomain</b>: which set did we announce the outputs land in? (Announced, not calculated.) <b>Range</b>: which outputs can we actually hit? (Range = Result.) Three real moments where this matters:</p>
 <div class="story">
  <div><span class="k">CLASS 11 · CH 7</span><b>Arun writes "domain of √(x − 4) is (4, ∞)".</b><span> But x = 4 gives √0 = 0, which is allowed. A square root needs inside ≥ 0, so the domain is <b>[4, ∞)</b>: one bracket costs a mark.</span><span class="note">Tool: Section 4 (domain finder).</span></div>
  <div><span class="k">COMMERCE · RATIOS</span><b>R(x) = (x − 3)/(2x + 1), x = units sold in thousands.</b><span> The formula allows every x except −1/2, and it can give every value except 1/2. But units cannot be negative, so in the business the ratio starts at −3 (a loss), crosses 0 at 3,000 units, and creeps up towards 50% <b>without ever reaching it</b>.</span><span class="note">Tools: Sections 5 and 8.</span></div>
  <div><span class="k">CLASS 12 · CH 3</span><b>Demand p = 100 − 2q. Revenue R = 100q − 2q².</b><span> A price cannot be negative, so q runs from 0 to 50 only. On that domain revenue rises from ₹0 to a top of <b>₹1,250 at q = 25</b>, then falls back to 0: the range is [0, 1250].</span><span class="note">Tools: Sections 5 and 9.</span></div>
 </div>
 ${bigIdea('Start every function question with the <b>domain</b>: begin with all real numbers and remove what breaks the formula (a zero denominator, a negative under √, a log of 0 or less), then what the situation forbids (negative units or prices, capacity). The <b>range</b> is the shadow of the graph on the y-axis: y is in the range exactly when f(x) = y has a solution in the domain.')}
</section>
<section class="panel"><h3>How this lab works</h3><ol class="clean" style="list-style:decimal">
 <li>Every section has an <b>animation</b>: press ▶ Play (or drag the slider) and watch the idea happen.</li>
 <li>Under it, an <b>example dropdown</b>: book examples, <b>commerce scenarios</b> and new generated ones. Pick one, it loads into the animation, and its solution opens one step at a time.</li>
 <li>Type domains and ranges the way you would write them: <span class="mono">[4, ∞)</span>, <span class="mono">ℝ − {3}</span>, <span class="mono">(−∞, −2] ∪ [2, ∞)</span>, or as inequalities like <span class="mono">x ≥ 4</span>.</li>
 <li>Answer the <b>Try it</b> question before you look, then do the endless <b>drill</b> (a streak of 5 puts a ★ in the menu). Finish with the <b>Exam questions</b> and the <b>Quiz</b>.</li></ol></section>
<section class="panel"><h3>Readiness check: where should you start?</h3>${readyBox()}</section>
<section class="panel"><h3>Your progress</h3><p class="note">Saved in this browser. Click a card to open the section.</p>${progressCards()}</section>`;

/* =========================================================================================
   1 · SYMBOLS & INTERVALS
   ========================================================================================= */
const SYMS = [['∈', '“belongs to”: 3 ∈ ℕ'], ['∉', '“does not belong to”: −2 ∉ ℕ'], ['⊂', '“is a subset of”: ℕ ⊂ ℤ'], ['∪', '“union”: join two sets'], ['∩', '“intersection”: the common part'],
  ['ℝ', 'real numbers: every point on the number line'], ['ℕ ℤ ℚ', 'natural numbers · integers · rationals'], ['A × B', '“A cross B”: all pairs (a, b)'], ['f : A → B', '“f from A to B”: A is the domain, B the codomain'],
  ['f(x)', '“f of x”: the output for input x'], ['|x|', '“modulus x”: distance from 0'], ['[x]', '“greatest integer ≤ x”: [−2.7] = −3'], ['g ∘ f', '“g of f”: f first, then g (book: gof)'],
  ['f⁻¹', '“f inverse”: undoes f (not 1/f)'], ['x → a', '“x tends to a”'], ['⇒', '“implies”'], ['[a, b]', 'a ≤ x ≤ b: both ends in'], ['(a, b)', 'a < x < b: both ends out'], ['∞', 'not a number: always a round bracket']];
const IV = (t, tag, ineq, set, q, steps, biz) => I(t, tag, {ineq, set, view:null}, {set}, q, steps, biz);
const IV_ITEMS = () => [
  IV('−3 < x ≤ 5', 'Book', '−3 < x ≤ 5', '(−3, 5]', 'Write −3 &lt; x ≤ 5 in interval form and show it on a number line.', ['−3 uses “&lt;”: not included → round bracket “(” and an open dot.', '5 uses “≤”: included → square bracket “]” and a filled dot.', 'Answer: <b>(−3, 5]</b>']),
  IV('x ≥ −2', 'Book', 'x ≥ −2', '[−2, ∞)', 'Write x ≥ −2 in interval form.', ['−2 is included: “[”.', 'There is no upper end: the interval runs to ∞, which always takes “)”.', 'Answer: <b>[−2, ∞)</b>']),
  IV('x < 0 or x > 5', 'Book', 'x < 0 or x > 5', '(−∞, 0) ∪ (5, ∞)', 'Write “x &lt; 0 or x &gt; 5” as a set of intervals.', ['x &lt; 0 is (−∞, 0); x &gt; 5 is (5, ∞).', '“or” joins the two pieces with ∪.', 'Answer: <b>(−∞, 0) ∪ (5, ∞)</b>']),
  IV('x ≠ 3', 'Book', 'x ≠ 3', 'ℝ − {3}', 'Write “x ≠ 3, x real” as a set.', ['Every real number except 3.', 'Answer: <b>ℝ − {3}</b> (the same as (−∞, 3) ∪ (3, ∞))']),
  IV('0 ≤ x < 3', 'Book', '0 ≤ x < 3', '[0, 3)', 'Write 0 ≤ x &lt; 3 in interval form.', ['0 included, 3 excluded.', 'Answer: <b>[0, 3)</b>']),
  IV('{x : −1 ≤ x ≤ 4}', 'Book', '−1 ≤ x ≤ 4', '[−1, 4]', 'Write {x ∈ ℝ : −1 ≤ x ≤ 4} in interval form (Ch 4.5).', ['Both ends included: a closed interval.', 'Answer: <b>[−1, 4]</b>']),
  IV('(2, 7] as an inequality', 'Book', '2 < x ≤ 7', '(2, 7]', 'Write the interval (2, 7] as an inequality.', ['“(” at 2: 2 is out, so 2 &lt; x.', '“]” at 7: 7 is in, so x ≤ 7.', 'Answer: <b>2 &lt; x ≤ 7</b>']),
  IV('|x| ≤ 3', 'Exam', '−3 ≤ x ≤ 3', '[−3, 3]', 'Write |x| ≤ 3 as an interval.', ['|x| is the distance from 0. Distance at most 3: from −3 to 3.', '−3 ≤ x ≤ 3.', 'Answer: <b>[−3, 3]</b>']),
  IV('|x − 2| < 1', 'Exam', '1 < x < 3', '(1, 3)', 'Write |x − 2| &lt; 1 as an interval.', ['Distance from 2 is less than 1.', '−1 &lt; x − 2 &lt; 1, so 1 &lt; x &lt; 3.', 'Answer: <b>(1, 3)</b>']),
  IV('|x| > 4', 'Exam', 'x < −4 or x > 4', '(−∞, −4) ∪ (4, ∞)', 'Write |x| &gt; 4 as a set of intervals.', ['Distance from 0 more than 4: beyond −4 on the left or beyond 4 on the right.', 'Answer: <b>(−∞, −4) ∪ (4, ∞)</b>']),
  IV('Solve 3 − 2x > 7', 'Exam', 'x < −2', '(−∞, −2)', 'Solve 3 − 2x &gt; 7 and write the answer as an interval.', ['−2x &gt; 4.', 'Divide by −2 and <b>flip</b> the sign: x &lt; −2.', 'Answer: <b>(−∞, −2)</b>']),
  IV('Solve x² ≤ 9', 'Exam', '−3 ≤ x ≤ 3', '[−3, 3]', 'Solve x² ≤ 9.', ['(x − 3)(x + 3) ≤ 0: “≤ 0 lives between the roots”.', 'Answer: <b>[−3, 3]</b>']),
  IV('Solve x² − 5x + 6 > 0', 'Exam', 'x < 2 or x > 3', '(−∞, 2) ∪ (3, ∞)', 'Solve x² − 5x + 6 &gt; 0.', ['(x − 2)(x − 3) &gt; 0: “&gt; 0 lives outside the roots”.', 'Roots excluded (strict sign).', 'Answer: <b>(−∞, 2) ∪ (3, ∞)</b>']),
  IV('Tax slab: income above ₹4 lakh up to ₹8 lakh', 'Commerce', '4 < x ≤ 8', '(4, 8]', 'A tax slab covers incomes x (₹ lakh) “above ₹4 lakh and up to ₹8 lakh”. Write it as an interval.', ['“Above 4”: 4 itself is not in this slab (it belongs to the slab below): (.', '“Up to 8”: 8 is in: ].', 'Answer: <b>(4, 8]</b>'],
    'Every slab table is a list of intervals that fit together without gaps or overlaps: [0, 4], (4, 8], (8, 12], … An income of exactly ₹8 lakh must fall in one slab only, which is what the brackets decide.'),
  IV('Minimum order 50 units', 'Commerce', 'x ≥ 50', '[50, ∞)', 'A wholesaler accepts orders of at least 50 units. Write the allowed order sizes x as an interval (ignore whole-number rounding).', ['“At least 50”: 50 is allowed: [.', 'No upper limit is stated: ∞.', 'Answer: <b>[50, ∞)</b>'],
    'Order quantities are whole numbers (50, 51, 52 …); the interval is how we draw and reason about them on a graph.'),
  IV('Free delivery above ₹499', 'Commerce', 'x > 499', '(499, ∞)', 'Free delivery applies to bills x (₹) “above ₹499”. Write the bills that get free delivery as an interval.', ['“Above 499”: 499 itself does not qualify: (.', 'Answer: <b>(499, ∞)</b>'],
    'A bill of exactly ₹499 pays delivery; ₹499.01 does not. Shops pick “above” or “at least” on purpose: one rupee can change the customer’s decision.'),
  IV('Price band ₹120 to ₹150', 'Commerce', '120 ≤ x ≤ 150', '[120, 150]', 'An IPO price band is ₹120 to ₹150 per share, both included. Write the possible issue prices x as an interval.', ['Both ends allowed: a closed interval.', 'Answer: <b>[120, 150]</b>'],
    'Bids outside the band are rejected: the band is literally the domain of the bidding price.'),
  IV('Credit period: pay within 30 days', 'Commerce', '0 ≤ x ≤ 30', '[0, 30]', 'A supplier allows payment from day 0 up to and including day 30 without interest. Write the interest-free days x as an interval.', ['Day 0 and day 30 are both allowed.', 'Answer: <b>[0, 30]</b>'],
    'From day 31 interest is charged: the interest function changes formula at the edge of this interval.'),
  IV('Discount slabs: 10% for ₹1,000 ≤ bill < ₹5,000', 'Commerce', '1000 ≤ x < 5000', '[1000, 5000)', 'A shop gives 10% off for bills from ₹1,000 up to (but not including) ₹5,000. Write the slab as an interval.', ['₹1,000 qualifies: [.', '₹5,000 moves to the next slab: ).', 'Answer: <b>[1000, 5000)</b>'],
    'Billing software stores each slab as an interval. The bracket decides the edge case: a bill of exactly ₹5,000 must fall in <b>one</b> slab only, so this slab ends with “)” and the next one starts with “[”. Get it wrong and a customer gets two discounts or none.')];
RF.symbols = () => `
<section class="panel">${secHead('symbols', 'You cannot solve what you cannot read aloud. Tap each card to see how to say it.')}
 <div class="symgrid">${SYMS.map(([s, m]) => `<button type="button" data-sym><b>${s}</b><span>${m}</span></button>`).join('')}</div>
</section>
<section class="panel"><h3>Interval builder</h3>
 ${bigIdea('Square bracket <b>[ ]</b> = the end is included (filled dot). Round bracket <b>( )</b> = the end is left out (open dot). <b>∞ always gets ( )</b>: it is not a number you can reach. “Or” joins pieces with ∪; “and” keeps only the common part ∩.')}
 <div class="grid2"><div>
  <label class="lbl">Left end <input type="number" id="ivA" value="-3" step="0.5" style="width:80px"></label> <label><input type="checkbox" id="ivAc"> include</label> <label><input type="checkbox" id="ivAi"> −∞</label><br>
  <label class="lbl">Right end <input type="number" id="ivB" value="5" step="0.5" style="width:80px"></label> <label><input type="checkbox" id="ivBc" checked> include</label> <label><input type="checkbox" id="ivBi"> +∞</label>
  <p id="ivOut" class="note"></p></div><div id="ivbG"></div></div>
</section>
<section class="panel"><h3>Examples: inequality ⇄ interval</h3>
 ${player('iv', 'the number line paints the set')}
 <div id="ivG"></div><div id="ivR"></div>
 ${xbox('iv', {items:IV_ITEMS, gen:() => drillNext('interval'), load:it => { const S = S_(it.d.set), e = S.flatMap(J => [J.lo, J.hi]).filter(isFinite), lo = e.length ? Math.min(...e) : -5, hi = e.length ? Math.max(...e) : 5, m = Math.max(2, 0.25 * (hi - lo));
   playLoop('iv', 3, t => { nlScene('iv', [{label:'x : ' + it.d.ineq, set:S, bold:true, color:'var(--a1)'}], [Math.floor(lo - m), Math.ceil(hi + m)], t); $('#ivR').innerHTML = `<p class="note">${t >= 0.999 ? `Interval: <b class="mono">${fmtSet(S)}</b> · inequality: <b class="mono">${it.d.ineq}</b>` : 'Painting the set from left to right…'}</p>`; }, 1); }})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Tax slabs are intervals', 'Up to ₹4 lakh: [0, 4] · above 4 up to 8: (4, 8] · above 8 up to 12: (8, 12] … The brackets make sure every income falls in exactly one slab.')}
 ${bizCard('“Above” or “at least”?', '“Free delivery above ₹499” is (499, ∞); “at least ₹499” is [499, ∞). One bracket decides whether a ₹499 bill pays for delivery.')}
 ${bizCard('Bands and limits', 'IPO price bands, credit periods, minimum order quantities and age limits for schemes are all intervals: they are the domain of a price, a day count or an order size.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'x ≥ 3 is written as', opts:['[3, ∞)', '[3, ∞]', '(3, ∞)', '(−∞, 3]'], a:0, why:'3 is included; ∞ always takes a round bracket.'})}
 ${tryM({q:'“Income above ₹12 lakh” (x in ₹ lakh) is', opts:['(12, ∞)', '[12, ∞)', '(12, ∞]', '(−∞, 12)'], a:0, why:'“Above” leaves 12 out.'})}
 ${drillBox('interval')}
 ${traps(['[3, ∞] is wrong: ∞ always gets “)”.', 'Dividing an inequality by a negative number flips it: −2x &gt; 4 gives x &lt; −2.', '“x² ≥ 4” is not x ≥ ±2: it is x ≤ −2 or x ≥ 2 (outside the roots).'])}</section>`;
AF.symbols = () => {
  $$('[data-sym]').forEach(b => b.onclick = () => b.classList.toggle('on'));
  const draw = () => {
    const ai = $('#ivAi').checked, bi = $('#ivBi').checked, a = ai ? -INF : +$('#ivA').value, b = bi ? INF : +$('#ivB').value;
    if (a > b || (a === b && !($('#ivAc').checked && $('#ivBc').checked))){ $('#ivOut').innerHTML = '<span class="badge no">Empty: the left end must be smaller than the right end.</span>'; $('#ivbG').innerHTML = ''; return; }
    const S = [Iv(a, b, $('#ivAc').checked, $('#ivBc').checked)], J = S[0];
    const ineq = J.lo === -INF && J.hi === INF ? 'every real x' : J.lo === -INF ? `x ${J.hc ? '≤' : '&lt;'} ${fv(J.hi)}` : J.hi === INF ? `x ${J.lc ? '≥' : '&gt;'} ${fv(J.lo)}` : `${fv(J.lo)} ${J.lc ? '≤' : '&lt;'} x ${J.hc ? '≤' : '&lt;'} ${fv(J.hi)}`;
    nlScene('ivb', [{label:'x ∈ ' + fmtSet(S), set:S, bold:true}], [-10, 10], 1);
    $('#ivOut').innerHTML = `Interval <b class="mono">${fmtSet(S)}</b> · inequality <b class="mono">${ineq}</b>` + ((ai && $('#ivAc').checked) || (bi && $('#ivBc').checked) ? '<br><span class="badge">∞ is never included, so it keeps a round bracket even if you tick “include”.</span>' : '');
  };
  ['ivA', 'ivB', 'ivAc', 'ivBc', 'ivAi', 'ivBi'].forEach(i => $('#' + i).addEventListener('input', draw)); draw();
};

/* =========================================================================================
   2 · A × B, RELATIONS, FUNCTIONS
   ========================================================================================= */
function arScene(pre, d, t){
  const A = d.A, B = d.B, W = 420, H = 60 + 36 * Math.max(A.length, B.length, 3), pairs = d.pairs, k = Math.ceil(t * pairs.length - 1e-9);
  const yA = i => 50 + (i + 0.5) * (H - 70) / A.length, yB = i => 50 + (i + 0.5) * (H - 70) / B.length;
  let g = `<defs><marker id="ah${pre}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--a1)"/></marker></defs>
    <ellipse cx="90" cy="${H / 2 + 10}" rx="58" ry="${H / 2 - 22}" style="fill:none;stroke:var(--muted)"/><ellipse cx="330" cy="${H / 2 + 10}" rx="58" ry="${H / 2 - 22}" style="fill:none;stroke:var(--muted)"/>
    <text x="90" y="22" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:14px">${d.nA || 'A'} (domain)</text><text x="330" y="22" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:14px">${d.nB || 'B'} (codomain)</text>`;
  const cnt = {}, hit = new Set();
  pairs.slice(0, k).forEach(([a, b]) => { const i = A.map(String).indexOf(String(a)), j = B.map(String).indexOf(String(b)); if (i < 0 || j < 0) return; cnt[a] = (cnt[a] || 0) + 1; hit.add(String(b));
    g += `<line x1="112" y1="${yA(i)}" x2="306" y2="${yB(j)}" marker-end="url(#ah${pre})" style="stroke:var(--a1);stroke-width:1.6"/>`; });
  const done = k >= pairs.length;
  A.forEach((a, i) => { const c = cnt[a] || 0, col = !done ? 'var(--muted)' : c === 1 ? 'var(--a3)' : '#d9534f'; g += `<circle cx="90" cy="${yA(i)}" r="16" style="fill:var(--paper);stroke:${col};stroke-width:2.2"/><text x="90" y="${yA(i) + 5}" text-anchor="middle" style="fill:var(--ink);font-size:12px">${a}</text>`; });
  B.forEach((b, j) => { const h = hit.has(String(b)); g += `<circle cx="330" cy="${yB(j)}" r="16" style="fill:${h ? 'color-mix(in srgb,var(--a2) 25%,var(--paper))' : 'var(--paper)'};stroke:${h ? 'var(--a2)' : 'var(--muted)'};stroke-width:${h ? 2.2 : 1}"/><text x="330" y="${yB(j) + 5}" text-anchor="middle" style="fill:var(--ink);font-size:12px">${b}</text>`; });
  $('#' + pre + 'G').innerHTML = `<div class="mach"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="arrow diagram">${g}</svg></div>`;
  const many = A.filter(a => (cnt[a] || 0) > 1), none = A.filter(a => !cnt[a]), rng = B.filter(b => hit.has(String(b)));
  $('#' + pre + 'R').innerHTML = !done ? '<p class="note">Drawing the arrows…</p>' : `<div class="stats-row">${stat('n(A × B)', A.length + ' × ' + B.length + ' = ' + A.length * B.length)}${stat('Range', '{' + rng.join(', ') + '}', 'a2')}</div>
    <p class="note" style="margin:6px 0 0">${!many.length && !none.length ? '<b style="color:var(--a3)">A function</b>: every element of A has exactly one arrow (green rings).' : `<b style="color:#d9534f">Not a function</b>: ${many.length ? many.join(', ') + ' ' + (many.length > 1 ? 'have' : 'has') + ' two or more arrows' : ''}${many.length && none.length ? '; ' : ''}${none.length ? none.join(', ') + ' ' + (none.length > 1 ? 'have' : 'has') + ' no arrow' : ''} (red rings).`}</p>`;
}
const RL = (t, tag, d, res, q, steps, biz) => I(t, tag, d, res, q, steps, biz);
const REL_ITEMS = () => [
  RL('Book Ex 3(i): X = {1, 2, 3, 4} → Y = {a, b, c}', 'Book', {A:[1, 2, 3, 4], B:['a', 'b', 'c'], nA:'X', nB:'Y', pairs:[[1, 'a'], [2, 'b'], [3, 'b'], [4, 'c']]}, {fn:true, rng:'{a, b, c}'}, '1 → a, 2 → b, 3 → b, 4 → c. Is this a function? If yes, give its domain and range.',
    ['Each of 1, 2, 3, 4 has exactly one arrow.', '2 and 3 both go to b: two inputs sharing an output is allowed.', 'Domain = {1, 2, 3, 4}; range = the outputs used.', 'Answer: <b>a function; range {a, b, c}</b>']),
  RL('Book Ex 3(ii): X = {2, 3, 4} → Y = {1, 2, 7, 4, 5}', 'Book', {A:[2, 3, 4], B:[1, 2, 7, 4, 5], nA:'X', nB:'Y', pairs:[[2, 1], [3, 2], [3, 4], [4, 5]]}, {fn:false, rng:'{1, 2, 4, 5}'}, '2 → 1, 3 → 2, 3 → 4, 4 → 5. Is this a function?',
    ['3 has two arrows (to 2 and to 4).', 'One input with two outputs breaks the rule.', 'Answer: <b>not a function</b>']),
  RL('Book Ex 4: f(x) = x² − 2 on {−1, −2, 0, 2}', 'Book', {A:[-1, -2, 0, 2], B:[-2, -1, 0, 1, 2], pairs:[[-1, -1], [-2, 2], [0, -2], [2, 2]]}, {fn:true, rng:'{−2, −1, 2}'}, 'f(x) = x² − 2 with domain {−1, −2, 0, 2}. List f as ordered pairs. Is it a function? What is its range?',
    ['f(−1) = −1, f(−2) = 2, f(0) = −2, f(2) = 2.', 'f = {(−1, −1), (−2, 2), (0, −2), (2, 2)}: each input has one image (−2 and 2 share 2, which is allowed).', 'Answer: <b>a function; range {−2, −1, 2}</b>']),
  RL('Hours worked → earnings (book table)', 'Book', {A:[1, 2, 3], B:[150, 500, 10000, 125000, 227000], nA:'Hours', nB:'₹', pairs:[[1, 150], [1, 500], [1, 10000], [2, 125000], [3, 227000]]}, {fn:false, rng:'{150, 500, 10000, 125000, 227000}'},
    'The book’s table: 1 hour → ₹150, 1 hour → ₹500, 1 hour → ₹10,000, 2 hours → ₹1,25,000, 3 hours → ₹2,27,000. Is earnings a function of hours?',
    ['The input 1 hour has three different outputs.', 'So hours do not predict earnings.', 'Answer: <b>not a function</b>']),
  RL('y = x + 1 from {1, 2, 3} to {1, …, 6}', 'Book', {A:[1, 2, 3], B:[1, 2, 3, 4, 5, 6], pairs:[[1, 2], [2, 3], [3, 4]]}, {fn:true, rng:'{2, 3, 4}'}, 'R = {(x, y) : y = x + 1} from A = {1, 2, 3} to B = {1, 2, 3, 4, 5, 6}. Write R in roster form and find its range. Is the codomain the same as the range?',
    ['R = {(1, 2), (2, 3), (3, 4)}.', 'Range = second elements = {2, 3, 4}.', 'Codomain = all of B = {1, …, 6}: bigger than the range.', 'Answer: <b>range {2, 3, 4}; codomain ≠ range</b>']),
  RL('x < y on {1, 2, 3}', 'Book', {A:[1, 2, 3], B:[1, 2, 3], pairs:[[1, 2], [1, 3], [2, 3]]}, {fn:false, rng:'{2, 3}'}, 'R = {(x, y) : x &lt; y} on A = {1, 2, 3}. Is R a function from A to A?',
    ['R = {(1, 2), (1, 3), (2, 3)}.', '1 has two images and 3 has none.', 'Answer: <b>not a function</b> (range of the relation {2, 3})']),
  RL('Constant: every element → 3', 'Book', {A:[1, 2, 3, 4], B:[1, 2, 3, 4], pairs:[[1, 3], [2, 3], [3, 3], [4, 3]]}, {fn:true, rng:'{3}'}, 'f(x) = 3 on A = {1, 2, 3, 4} to B = A. Is it a function? Range?',
    ['Every input has exactly one output, 3.', 'Answer: <b>a function; range {3}</b> (a constant function)']),
  RL('n(A × B) and the number of relations', 'Book', {A:['a', 'b'], B:[1, 2, 3], pairs:[['a', 1], ['b', 2]]}, {fn:true, rng:'{1, 2}', n:6, rel:64}, 'A = {a, b}, B = {1, 2, 3}. Find n(A × B) and the number of relations from A to B.',
    ['A × B has 2 × 3 = 6 ordered pairs.', 'A relation is any subset of A × B: each pair is in or out, 2⁶ ways.', 'Answer: <b>n(A × B) = 6; 64 relations</b>']),
  RL('Book Ex 6: number of functions', 'Book', {A:[1, 2, 3], B:['p', 'q'], pairs:[[1, 'p'], [2, 'q'], [3, 'p']]}, {fn:true, rng:'{p, q}', nf:8}, 'n(A) = 3 and n(B) = 2. How many functions are there from A to B?',
    ['Each of the 3 elements of A chooses one of 2 images.', '2 × 2 × 2 = 2³.', 'Answer: <b>8 functions</b> (one of them is drawn)']),
  RL('Invoice → customer', 'Commerce', {A:['INV-1', 'INV-2', 'INV-3', 'INV-4'], B:['Asha', 'Bala', 'Chen'], nA:'Invoices', nB:'Customers', pairs:[['INV-1', 'Asha'], ['INV-2', 'Bala'], ['INV-3', 'Asha'], ['INV-4', 'Chen']]}, {fn:true, rng:'{Asha, Bala, Chen}'},
    'In a sales ledger each invoice is raised on one customer. Is “invoice → customer” a function?', ['Every invoice has exactly one customer.', 'Asha has two invoices: two inputs sharing an output is fine.', 'Answer: <b>a function</b>'],
    'This is why a ledger can be posted automatically: give it an invoice and it knows exactly which debtor’s account to debit. A rule with one output per input is a function.'),
  RL('Customer → invoices', 'Commerce', {A:['Asha', 'Bala', 'Chen'], B:['INV-1', 'INV-2', 'INV-3', 'INV-4'], nA:'Customers', nB:'Invoices', pairs:[['Asha', 'INV-1'], ['Asha', 'INV-3'], ['Bala', 'INV-2'], ['Chen', 'INV-4']]}, {fn:false, rng:'{INV-1, INV-2, INV-3, INV-4}'},
    'Turn it round: is “customer → invoice” a function?', ['Asha has two invoices: one input, two outputs.', 'Answer: <b>not a function</b>'],
    'The reverse direction is a relation but not a function. Accountants still use it (a customer statement lists all invoices), but you cannot ask “which invoice is Asha’s?” and get one answer.'),
  RL('Product → GST rate', 'Commerce', {A:['Milk', 'Biscuits', 'TV', 'Car'], B:['0%', '5%', '18%', '40%'], nA:'Product', nB:'GST', pairs:[['Milk', '0%'], ['Biscuits', '5%'], ['TV', '18%'], ['Car', '40%']]}, {fn:true, rng:'{0%, 5%, 18%, 40%}'},
    'Each product has one GST rate (for this example: milk 0%, biscuits 5%, TV 18%, a luxury car 40%). Is “product → rate” a function?', ['One product, one rate.', 'Answer: <b>a function</b>'],
    'Billing software is a function machine: scan an item and it returns exactly one rate. If an item could carry two rates the invoice could not be computed.'),
  RL('Person → mobile numbers', 'Commerce', {A:['Ravi', 'Meena'], B:['98…01', '98…02', '99…03'], nA:'Person', nB:'Number', pairs:[['Ravi', '98…01'], ['Ravi', '98…02'], ['Meena', '99…03']]}, {fn:false, rng:'{98…01, 98…02, 99…03}'},
    'Is “person → mobile number” a function? (Ravi has two numbers.)', ['Ravi has two images.', 'Answer: <b>not a function</b>; “student → roll number” is'],
    'KYC forms ask for one “primary” mobile number: forcing the relation to become a function so the bank can contact you without guessing.'),
  RL('Employee → department', 'Commerce', {A:['E1', 'E2', 'E3', 'E4', 'E5'], B:['Sales', 'Accounts', 'HR', 'IT'], nA:'Employee', nB:'Dept', pairs:[['E1', 'Sales'], ['E2', 'Accounts'], ['E3', 'Sales'], ['E4', 'Accounts'], ['E5', 'Sales']]}, {fn:true, rng:'{Sales, Accounts}'},
    'Each employee works in one department. Find the range of “employee → department”. Is it the whole codomain?', ['Each employee has one department: a function.', 'Departments actually used: Sales and Accounts.', 'Answer: <b>range {Sales, Accounts}</b>; HR and IT are in the codomain but have no one here'],
    'Codomain = the departments the company has (announced). Range = the departments these employees actually fill. The gap shows where nobody is posted.')];
RF.relations = () => `
<section class="panel">${secHead('relations', 'A × B is every possible pair. A relation picks some of them. A function is a relation in which every element of A gets exactly one partner.')}
 ${bigIdea('n(A × B) = n(A) · n(B). A <b>relation</b> from A to B is any subset of A × B (so there are 2<sup>pq</sup> of them). It is a <b>function</b> when (1) every element of A has an image and (2) no element of A has two images. Two inputs may share an output. <b>Range</b> = the images actually used; <b>codomain</b> = all of B.')}
 ${player('ar', 'arrows are drawn one by one')}
 ${sceneBox('ar')}
 ${xbox('ar', {items:REL_ITEMS, gen:() => drillNext('relation'), load:it => { if (it.d.A) playLoop('ar', 4, t => arScene('ar', it.d, t), 1); }})}
</section>
<section class="panel"><h3>Build your own relation</h3>
 <div class="grid2"><div><label class="lbl">Set A <input id="setA" value="1, 2, 3"></label> <label class="lbl">Set B (codomain) <input id="setB" value="1, 2, 3, 4, 5, 6"></label> <button class="btn small" id="setGo">Update sets</button>
  <p class="note">Fill by a rule: <span id="ruleChips"></span> <button class="btn small" id="clrP">Clear</button></p>
  <p class="note">Click cells to choose pairs (a, b): row = element of A, column = element of B.</p><div class="pairgrid" id="pairGrid"></div><p class="note" id="axb"></p></div>
  <div><div id="myG"></div><div id="myR"></div></div></div></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Ledgers run on functions', 'Invoice → customer, item code → price, employee → salary, voucher → account: each input has exactly one output, so software can post it automatically.')}
 ${bizCard('Not every rule is a function', 'Customer → invoices and person → mobile numbers give several outputs for one input. They are relations, useful for reports, but they cannot price or post anything on their own.')}
 ${bizCard('Codomain vs range', 'A company’s list of departments is the codomain; the departments with staff today are the range. The gap is information: where nobody is posted.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'If n(A) = 3 and n(B) = 2, n(A × B) =', opts:['6', '5', '8', '9'], a:0, why:'3 × 2.'})}
 ${tryM({q:'Which relation on {1, 2, 3} is NOT a function?', opts:['{(1, 2), (1, 3), (2, 1), (3, 1)}', '{(1, 1), (2, 1), (3, 1)}', '{(1, 2), (2, 3), (3, 1)}', '{(1, 3), (2, 3), (3, 3)}'], a:0, why:'1 has two images.'})}
 ${tryM({q:'If (x + 1, y − 2) = (3, 1), then (x, y) =', opts:['(2, 3)', '(3, 1)', '(4, −1)', '(2, −1)'], a:0, why:'Equal ordered pairs: x + 1 = 3 and y − 2 = 1.'})}
 ${drillBox('relation')}
 ${traps(['“Two inputs share an output, so it is not a function” is wrong: that is allowed.', 'n(relations) = 2<sup>pq</sup>, but n(functions) = q<sup>p</sup> (each of the p inputs picks one of q outputs).', 'Range ⊆ codomain; they are equal only when every element of B is used.'])}</section>`;
AF.relations = () => {
  let A = [], B = [], sel = new Set();
  const parse = s => [...new Set(s.split(',').map(t => t.trim()).filter(t => t).map(t => isNaN(+t.replace('−', '-')) ? t : +t.replace('−', '-')))].slice(0, 7);
  const rules = {'y = x + 1':(a, b) => b === a + 1, 'y = x²':(a, b) => b === a * a, 'y = 2x − 1':(a, b) => b === 2 * a - 1, 'x < y':(a, b) => a < b, 'y is a multiple of x':(a, b) => b % a === 0, 'y = 3':(a, b) => b === 3};
  $('#ruleChips').innerHTML = Object.keys(rules).map(k => `<button class="btn small" data-rule="${k}">${k}</button>`).join(' ');
  const draw = () => {
    const g = $('#pairGrid'); g.style.gridTemplateColumns = `40px repeat(${B.length}, minmax(44px, 1fr))`;
    g.innerHTML = `<div class="hd">A\\B</div>` + B.map(b => `<div class="hd">${b}</div>`).join('') + A.map(a => `<div class="hd">${a}</div>` + B.map(b => `<button data-pr="${a}|${b}" class="${sel.has(a + '|' + b) ? 'on' : ''}">(${a}, ${b})</button>`).join('')).join('');
    $('#axb').innerHTML = `n(A × B) = ${A.length} × ${B.length} = <b>${A.length * B.length}</b> · number of relations = 2<sup>${A.length * B.length}</sup>${A.length * B.length <= 20 ? ' = ' + (2 ** (A.length * B.length)).toLocaleString('en-IN') : ''} · number of functions = ${B.length}<sup>${A.length}</sup> = ${(B.length ** A.length).toLocaleString('en-IN')}`;
    arScene('my', {A, B, pairs:[...sel].map(k => k.split('|').map(x => isNaN(+x) ? x : +x))}, 1);
  };
  const load = () => { A = parse($('#setA').value); B = parse($('#setB').value); sel = new Set([...sel].filter(k => { const [a, b] = k.split('|'); return A.map(String).includes(a) && B.map(String).includes(b); })); draw(); };
  $('#setGo').onclick = load; $('#clrP').onclick = () => { sel = new Set(); draw(); };
  $('#ruleChips').onclick = e => { const b = e.target.closest('[data-rule]'); if (!b) return; sel = new Set(); A.forEach(a => B.forEach(x => { if (typeof a === 'number' && typeof x === 'number' && rules[b.dataset.rule](a, x)) sel.add(a + '|' + x); })); draw(); };
  $('#pairGrid').onclick = e => { const b = e.target.closest('[data-pr]'); if (!b) return; const k = b.dataset.pr; sel.has(k) ? sel.delete(k) : sel.add(k); draw(); };
  load(); sel = new Set(['1|2', '2|3', '3|4']); draw();
};

/* =========================================================================================
   3 · THE FUNCTION MACHINE & THE VERTICAL LINE TEST
   ========================================================================================= */
function mcScene(pre, it, t){
  const d = it.d, f = fnOf(d), ins = d.ins, n = ins.length, k = Math.min(n - 1, Math.floor(t * n)), ph = Math.min(1, t * n - k), x = ins[k], y = f(x), ok = isFinite(y), W = 520, H = 170;
  const cx = ph < 0.45 ? 40 + ph / 0.45 * 170 : ph < 0.55 ? 230 : 230 + (ph - 0.55) / 0.45 * 210, jam = !ok && ph >= 0.45, v = d.v || 'x';
  let g = `<rect x="200" y="40" width="120" height="80" rx="14" style="fill:color-mix(in srgb,${jam ? '#d9534f' : 'var(--a1)'} 16%,var(--paper));stroke:${jam ? '#d9534f' : 'var(--a1)'};stroke-width:2.5"/>
    <text x="260" y="76" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:16px">f</text><text x="260" y="98" text-anchor="middle" style="fill:var(--muted);font-size:11px">${stripT(d.fx || 'piecewise').slice(0, 22)}</text>
    <line x1="20" x2="200" y1="80" y2="80" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="320" x2="500" y1="80" y2="80" style="stroke:var(--muted);stroke-dasharray:4 4"/>
    <text x="30" y="30" style="fill:var(--muted);font-size:12px">input ${v}</text><text x="420" y="30" style="fill:var(--muted);font-size:12px">output f(${v})</text>`;
  if (!(jam && ph > 0.55)){ const lab = ph < 0.5 ? fv(x) : ok ? fmt(y, 3) : '✗'; g += `<rect x="${cx - 34}" y="64" width="68" height="32" rx="8" style="fill:var(--paper);stroke:${ph < 0.5 ? 'var(--a2)' : 'var(--a3)'};stroke-width:2"/><text x="${cx}" y="85" text-anchor="middle" style="fill:var(--ink);font-family:var(--f-mono);font-size:13px">${lab}</text>`; }
  if (jam) g += `<text x="260" y="145" text-anchor="middle" style="fill:#d9534f;font-weight:700">JAMMED: ${v} = ${fv(x)} is not in the domain</text>`;
  $('#' + pre + 'G').innerHTML = `<div class="mach"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="function machine">${g}</svg></div>`;
  const rows = ins.map((xi, i) => { const yi = f(xi); return `<tr class="${i === k ? 'hot' : ''}"><td>${fv(xi)}</td><td>${i < k || (i === k && ph >= 0.55) ? (isFinite(yi) ? fmt(yi, 4) : '✗ undefined') : '…'}</td></tr>`; }).join('');
  $('#' + pre + 'R').innerHTML = `<div class="atw"><table class="atab"><tr><th>${v}</th><th>f(${v})</th></tr>${rows}</table></div>`;
}
const MC = (t, tag, d, ins, q, steps, biz) => { const f = fnOf(d); return I(t, tag, Object.assign({ins}, d), {outs:ins.map(x => { const y = f(x); return isFinite(y) ? +y.toFixed(10) : 'undef'; })}, q, steps, biz); };
const MC_ITEMS = () => [
  MC('Book Ex 2: f(x) = x² + 1', 'Book', {fx:'x² + 1'}, [0, -1, 3], 'f(x) = x² + 1. Find f(0) and f(−1) (and f(3)).', ['f(0) = 0 + 1 = 1.', 'f(−1) = (−1)² + 1 = 2.', 'f(3) = 9 + 1 = 10.', 'Answer: <b>f(0) = 1, f(−1) = 2</b> (f(3) = 10)']),
  MC('1/(x − 3): feed it 3', 'Book', {fx:'1/(x − 3)'}, [5, 2, 3], 'Feed 5, 2 and 3 into f(x) = 1/(x − 3).', ['f(5) = 1/2, f(2) = 1/(−1) = −1.', 'x = 3 makes the bottom 0, and 1/0 has no value.', 'Answer: <b>1/2, −1, and 3 jams the machine</b> (3 ∉ domain)']),
  MC('√x: feed it a negative', 'Book', {fx:'√x'}, [9, 0, -4], 'Feed 9, 0 and −4 into f(x) = √x.', ['√9 = 3 and √0 = 0.', '√(−4) is not a real number: no real square is negative.', 'Answer: <b>3, 0, and −4 jams</b>']),
  MC('log x: feed it 0', 'Book', {fx:'log x'}, [1, Math.E, 0], 'Feed 1, e and 0 into f(x) = log x (natural log).', ['log 1 = 0 and log e = 1.', 'log 0 asks “e to what power is 0?”: no power works.', 'Answer: <b>0, 1, and 0 jams</b> (log needs x &gt; 0)']),
  MC('√(x − 4)', 'Book', {fx:'√(x − 4)'}, [8, 4, 3], 'Feed 8, 4 and 3 into f(x) = √(x − 4).', ['f(8) = √4 = 2; f(4) = √0 = 0.', 'f(3) = √(−1): not real.', 'Answer: <b>2, 0, and 3 jams</b> (domain x ≥ 4)']),
  MC('[x], the greatest integer', 'Book', {fx:'[x]'}, [2.7, -2.3, 5], 'Feed 2.7, −2.3 and 5 into f(x) = [x].', ['[2.7] = 2 (the integer just below).', '[−2.3] = −3: go left on the number line.', '[5] = 5.', 'Answer: <b>2, −3, 5</b>']),
  MC('(x² − 4)/(x − 2): the hidden hole', 'Book', {fx:'(x² − 4)/(x − 2)'}, [3, 0, 2], 'Feed 3, 0 and 2 into f(x) = (x² − 4)/(x − 2).', ['f(3) = 5/1 = 5; f(0) = −4/−2 = 2.', 'f(2) = 0/0: the formula as given breaks at 2, even though it simplifies to x + 2 elsewhere.', 'Answer: <b>5, 2, and 2 jams</b>']),
  MC('Book Ex 1: area A = πr²', 'Book', {v:'r', fx:'3.14159265358979r²'}, [1, 2, 10], 'A = πr². Which variable is independent? Find A for r = 1, 2, 10 (π ≈ 3.1416).', ['The radius is chosen; the area follows: r is independent, A is dependent.', 'A(1) ≈ 3.14, A(2) ≈ 12.57, A(10) ≈ 314.16.', 'Answer: <b>r independent, A dependent</b>']),
  MC('Wages: W(h) = 150h', 'Commerce', {v:'h', fx:'150h'}, [4, 8, 10], 'A worker is paid ₹150 an hour: W(h) = 150h. Find the wages for 4, 8 and 10 hours.', ['W(4) = 600, W(8) = 1,200, W(10) = 1,500.', 'Answer: <b>₹600, ₹1,200, ₹1,500</b>'],
    'Hours are the independent variable (you choose them), wages the dependent one. Unlike the book’s table, this rule predicts the pay exactly: it is a function.'),
  MC('Total cost: C(q) = 500 + 20q', 'Commerce', {v:'q', fx:'500 + 20q'}, [0, 10, 100], 'Fixed cost ₹500, variable cost ₹20 a unit: C(q) = 500 + 20q. Find C(0), C(10) and C(100).', ['C(0) = 500: the fixed cost is paid even with no output.', 'C(10) = 700; C(100) = 2,500.', 'Answer: <b>₹500, ₹700, ₹2,500</b>'],
    'C(0) = 500 is the fixed cost (rent, salaries). Every extra unit adds ₹20: the slope of the cost line.'),
  MC('Average cost: (500 + 20q)/q jams at 0', 'Commerce', {v:'q', fx:'(500 + 20q)/q'}, [10, 100, 0], 'Average cost A(q) = (500 + 20q)/q. Find A(10) and A(100). What happens at q = 0?', ['A(10) = 700/10 = 70; A(100) = 2,500/100 = 25.', 'A(0) = 500/0: no output. There is no “cost per unit” when nothing is made.', 'Answer: <b>₹70, ₹25, and q = 0 jams</b>'],
    'Average cost falls as output rises (fixed cost is shared by more units). At q = 0 it is undefined, so 0 is not in its domain even though C(0) exists.'),
  MC('Demand: p = 100 − 2q', 'Commerce', {v:'q', fx:'100 − 2q'}, [10, 50, 60], 'Demand: price p = 100 − 2q (₹) when q units are sold. Find p for q = 10, 50 and 60.', ['p(10) = 80; p(50) = 0.', 'p(60) = −20: the formula gives an output, but a negative price makes no sense.', 'Answer: <b>₹80, ₹0, and −20 (outside the business domain)</b>'],
    'The formula never jams, yet q = 60 is useless. A business domain (Section 5) cuts the formula’s domain down to what makes sense: here 0 ≤ q ≤ 50.'),
  MC('GST machine: 1.18x', 'Commerce', {fx:'1.18x'}, [100, 850, 2000], 'A billing machine adds 18% GST: G(x) = 1.18x. Find the bills for ₹100, ₹850 and ₹2,000.', ['G(100) = 118; G(850) = 1,003; G(2000) = 2,360.', 'Answer: <b>₹118, ₹1,003, ₹2,360</b>'],
    'Every billing system is a chain of function machines: price → discount → GST → total (Section 12).')];
const VL_ITEMS = () => [
  {t:'y = 2x + 1 (a line)', tag:'Book', d:{ys:x => [2 * x + 1]}, res:{fn:true}, q:'Is the graph of y = 2x + 1 a function?', steps:['Every vertical line meets the line once.', 'Answer: <b>a function</b>']},
  {t:'y = x² (parabola)', tag:'Book', d:{ys:x => [x * x]}, res:{fn:true}, q:'Is the parabola y = x² the graph of a function?', steps:['Every vertical line meets it once (two x’s share a y, which is allowed).', 'Answer: <b>a function</b>']},
  {t:'x² + y² = 4 (circle)', tag:'Book', d:{ys:x => Math.abs(x) < 2 ? [Math.sqrt(4 - x * x), -Math.sqrt(4 - x * x)] : Math.abs(x) === 2 ? [0] : [], dom:[-2, 2]}, res:{fn:false}, q:'Is the circle x² + y² = 4 the graph of a function of x?', steps:['The line x = 1 meets it at y = √3 and y = −√3.', 'One input, two outputs.', 'Answer: <b>not a function</b>']},
  {t:'y² = x (sideways parabola)', tag:'Book', d:{ys:x => x > 0 ? [Math.sqrt(x), -Math.sqrt(x)] : x === 0 ? [0] : [], dom:[0, 99]}, res:{fn:false}, q:'Is y² = x a function of x?', steps:['x = 4 gives y = 2 and y = −2.', 'Answer: <b>not a function</b> (each half, y = √x or y = −√x, is one)']},
  {t:'y = √x on [0, ∞)', tag:'Book', d:{ys:x => x >= 0 ? [Math.sqrt(x)] : [], dom:[0, 99]}, res:{fn:true}, q:'Is y = √x, with domain [0, ∞), a function?', steps:['Each x ≥ 0 meets the curve once; negative x are not in the domain.', 'Answer: <b>a function</b>']},
  {t:'y = √x with inputs from ℝ', tag:'Book', d:{ys:x => x >= 0 ? [Math.sqrt(x)] : [], dom:[-99, 99]}, res:{fn:false}, q:'f : ℝ → ℝ, f(x) = √x. Is f a function from ℝ?', steps:['x = −1 is in the stated domain ℝ but has no output.', 'Rule 1 (every input has an image) fails.', 'Answer: <b>not a function from ℝ</b> (it is one from [0, ∞))']},
  {t:'x = |y| (a sideways V)', tag:'Exam', d:{ys:x => x > 0 ? [x, -x] : x === 0 ? [0] : [], dom:[0, 99]}, res:{fn:false}, q:'Is x = |y| a function of x?', steps:['x = 2 gives y = 2 and y = −2.', 'Answer: <b>not a function</b>']},
  {t:'y = [x] (staircase)', tag:'Book', d:{ys:x => [Math.floor(x)]}, res:{fn:true}, q:'Is the staircase y = [x] a function?', steps:['At each x there is exactly one step (filled dot on the left of each step, open on the right).', 'Answer: <b>a function</b>']},
  {t:'Hours → earnings (scatter)', tag:'Commerce', d:{pts:[[1, 1.5], [1, 5], [1, 10], [2, 12.5], [3, 22.7]]}, res:{fn:false}, q:'The book’s hours → earnings data as points (earnings in ₹ ten thousand). Does the scatter pass the vertical line test?',
    steps:['x = 1 has three points above it.', 'Answer: <b>not a function</b>'], biz:'Real data often fails the vertical line test (two shops with the same rent have different profits). Regression in Class 11 Ch 12 fits a line, a function, through such data to make predictions.'},
  {t:'Price list (scatter)', tag:'Commerce', d:{pts:[[1, 2], [2, 3.5], [3, 3.5], [4, 6]]}, res:{fn:true}, q:'Item code 1 → ₹200, 2 → ₹350, 3 → ₹350, 4 → ₹600 (in ₹ hundred). Does it pass the vertical line test?',
    steps:['Each code has one price (two codes share ₹350, which is allowed).', 'Answer: <b>a function</b>'], biz:'A price list must be a function: one price per item code at the till.'}];
function vlScene(pre, it, t){
  const d = it.d, w = {x0:-4, x1:4, y0:-4, y1:5}, P = planeT({...w, id:pre, W:520, H:300}), xv = w.x0 + 0.02 + t * (w.x1 - w.x0 - 0.04);
  let ex = '';
  if (d.pts){ const xs = d.pts.map(p => p[0]); const ww = {x0:0, x1:Math.max(...xs) + 1, y0:0, y1:Math.max(...d.pts.map(p => p[1])) + 2}; const Q = planeT({...ww, id:pre, W:520, H:300}), xq = ww.x0 + t * (ww.x1 - ww.x0);
    const hit = d.pts.filter(p => Math.abs(p[0] - xq) < 0.04 * (ww.x1 - ww.x0));
    d.pts.forEach(p => ex += dotS(Q, ww, p[0], p[1], 'var(--a1)', false));
    ex += `<line x1="${Q.X(xq)}" x2="${Q.X(xq)}" y1="${Q.Y(ww.y0)}" y2="${Q.Y(ww.y1)}" style="stroke:${hit.length > 1 ? '#d9534f' : 'var(--a3)'};stroke-width:2;stroke-dasharray:6 5"/>`;
    $('#' + pre + 'G').innerHTML = Q.svg('scatter').replace('</svg>', ex + '</svg>');
    $('#' + pre + 'R').innerHTML = `<p class="note">${hit.length > 1 ? `<b style="color:#d9534f">${hit.length} points above x = ${hit[0][0]}</b>: one input, several outputs.` : hit.length === 1 ? 'One point here.' : 'Sweeping…'}</p>`; return; }
  const N = 500; let up = '', dn = '';
  for (let i = 0; i <= N; i++){ const x = w.x0 + (w.x1 - w.x0) * i / N, ys = d.ys(x); if (ys[0] != null && isFinite(ys[0])) up += `${up ? 'L' : 'M'}${P.X(x).toFixed(1)},${P.Y(clampY(w, ys[0])).toFixed(1)}`; if (ys[1] != null) dn += `${dn ? 'L' : 'M'}${P.X(x).toFixed(1)},${P.Y(clampY(w, ys[1])).toFixed(1)}`; }
  if (it.t.startsWith('y = [x]')){ up = ''; for (let n = -4; n < 4; n++) ex += `<line x1="${P.X(n)}" x2="${P.X(n + 1)}" y1="${P.Y(n)}" y2="${P.Y(n)}" style="stroke:var(--a1);stroke-width:2.6"/>` + dotS(P, w, n, n, 'var(--a1)', false, 4) + dotS(P, w, n + 1, n, 'var(--a1)', true, 4); }
  ex += `<path d="${up}" fill="none" style="stroke:var(--a1);stroke-width:2.6"/><path d="${dn}" fill="none" style="stroke:var(--a1);stroke-width:2.6"/>`;
  if (d.dom && d.dom[0] > -99) ex += `<rect x="${P.X(w.x0)}" y="${P.Y(w.y1)}" width="${P.X(d.dom[0]) - P.X(w.x0)}" height="${P.Y(w.y0) - P.Y(w.y1)}" style="fill:#d9534f;opacity:${d.dom[0] === -99 ? 0 : 0.06}"/>`;
  const ys = d.ys(xv), inDom = !d.dom || (xv >= d.dom[0] && xv <= d.dom[1]), col = ys.length === 1 ? 'var(--a3)' : (ys.length === 0 && !inDom) ? 'var(--muted)' : '#d9534f';
  ex += `<line x1="${P.X(xv)}" x2="${P.X(xv)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:${col};stroke-width:2;stroke-dasharray:6 5"/>` + ys.map(y => dotS(P, w, xv, clampY(w, y), col, false, 6)).join('');
  $('#' + pre + 'G').innerHTML = P.svg('vertical line test').replace('</svg>', ex + '</svg>');
  $('#' + pre + 'R').innerHTML = `<p class="note">x = ${fmt(xv, 2)}: ${ys.length > 1 ? `<b style="color:#d9534f">meets the graph ${ys.length} times</b>: one input, two outputs.` : ys.length === 1 ? '<b style="color:var(--a3)">meets it once</b>.' : inDom ? '<b style="color:#d9534f">meets nothing</b>, though this x is in the stated domain: no output.' : 'meets nothing; this x is outside the domain, which is fine.'}</p>`;
}
RF.machine = () => `
<section class="panel">${secHead('machine', 'A function is a machine: one input in, exactly one output out. Some inputs jam the machine: those are outside the domain.')}
 ${bigIdea('The <b>independent variable</b> (input, x) is the one you choose; the <b>dependent variable</b> (output, y = f(x)) follows from it. Properties of the machine: every input in the domain gives an output; the same input never gives two outputs; two different inputs may give the same output.')}
 ${player('mc', 'three inputs go through the machine')}
 ${sceneBox('mc')}
 ${xbox('mc', {items:MC_ITEMS, gen:() => drillNext('evaluate'), load:it => { if (it.d.ins) playLoop('mc', 6, t => mcScene('mc', it, t), 1); }})}
</section>
<section class="panel"><h3>The vertical line test</h3>
 ${bigIdea('A graph is a function of x when <b>no vertical line meets it more than once</b>. If a vertical line at an allowed x meets nothing, that input has no output: also not a function on that domain.')}
 ${player('vl', 'a vertical line sweeps across')}
 ${sceneBox('vl')}
 ${xbox('vl', {items:VL_ITEMS, label:'Graphs', load:it => playLoop('vl', 5, t => vlScene('vl', it, t), 0.62)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Cost, revenue and profit are machines', 'Feed in the quantity q; out come C(q), R(q) and P(q) = R(q) − C(q). Class 12 Ch 3 differentiates exactly these machines to find marginal cost and the best output.')}
 ${bizCard('When the formula works but the business does not', 'Demand p = 100 − 2q gives p = −20 at q = 60: the machine runs, but a negative price is nonsense. Section 5 cuts the domain down to the sensible inputs.')}
 ${bizCard('Data vs functions', 'Profit against rent for 50 shops fails the vertical line test (same rent, different profits). A regression line is a function fitted through the data so that it can predict.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'f(x) = 3x² − 2. Then f(−2) =', opts:['10', '−14', '14', '−10'], a:0, why:'3 × 4 − 2.'})}
 ${tryM({q:'Which input jams f(x) = 5/(x + 2)?', opts:['−2', '2', '0', '5'], a:0, why:'x + 2 = 0 at x = −2.'})}
 ${tryM({q:'A vertical line meets a curve at 3 points. The curve is', opts:['not the graph of a function', 'a function with 3 outputs', 'a function', 'a constant function'], a:0, why:'One x would have three y values.'})}
 ${drillBox('evaluate')}
 ${traps(['f(−2) for x²: write (−2)² = 4, not −2² = −4.', 'Do not cancel before checking the domain: (x² − 4)/(x − 2) still jams at 2.', 'A circle is not a function of x; each half (y = ±√(r² − x²)) is.'])}</section>`;

/* =========================================================================================
   4 · DOMAIN FINDER
   d.br = the breakers as printed: [kind, condition, solution, set]; res.dom = the domain (∩ of the sets)
   ========================================================================================= */
const DM = (t, tag, fx, br, dom, extra = {}, biz) => I(t, tag, Object.assign({fx, br}, extra.d || {}), {dom}, extra.q || `Find the domain of f(x) = ${fx}.`,
  ['Start with ℝ (every real number). Look for breakers: a denominator, an even root, a log.', ...br.map(([k, c, s]) => `<b>${k}</b>: ${c} ⇒ ${s}.`), ...(br.length > 1 ? ['Every condition must hold: take the common part (∩) of the number lines.'] : []), ...(extra.more || []), `Answer: <b>${dom}</b>`], biz);
const NOBR = [];
const DM_ITEMS = () => [
  DM('x² (a polynomial)', 'Book', 'x²', NOBR, 'ℝ', {more:['A polynomial has no denominator, root or log: nothing can break.']}),
  DM('1/x', 'Book', '1/x', [['Fraction', 'x ≠ 0', 'every x except 0', 'ℝ − {0}']], 'ℝ − {0}'),
  DM('1/(x − 3)', 'Book', '1/(x − 3)', [['Fraction', 'x − 3 ≠ 0', 'x ≠ 3', 'ℝ − {3}']], 'ℝ − {3}'),
  DM('√(x − 4)', 'Book', '√(x − 4)', [['Square root', 'x − 4 ≥ 0', 'x ≥ 4 (x = 4 gives √0 = 0, allowed)', '[4, ∞)']], '[4, ∞)'),
  DM('√(x + 4) (book figure)', 'Book', '√(x + 4)', [['Square root', 'x + 4 ≥ 0', 'x ≥ −4', '[−4, ∞)']], '[−4, ∞)'),
  DM('√(6 − 2x)', 'Book', '√(6 − 2x)', [['Square root', '6 − 2x ≥ 0', '−2x ≥ −6, so x ≤ 3 (dividing by −2 flips the sign)', '(−∞, 3]']], '(−∞, 3]'),
  DM('(x + 1)/(x² − 5x + 6)', 'Book', '(x + 1)/(x² − 5x + 6)', [['Fraction', 'x² − 5x + 6 ≠ 0', '(x − 2)(x − 3) ≠ 0, so x ≠ 2 and x ≠ 3', 'ℝ − {2, 3}']], 'ℝ − {2, 3}'),
  DM('(2x³ + x + 5)/(x² − 3x)', 'Book', '(2x³ + x + 5)/(x² − 3x)', [['Fraction', 'x² − 3x ≠ 0', 'x(x − 3) ≠ 0, so x ≠ 0 and x ≠ 3', 'ℝ − {0, 3}']], 'ℝ − {0, 3}'),
  DM('√(x² − 4)', 'Book', '√(x² − 4)', [['Square root', 'x² − 4 ≥ 0', '(x − 2)(x + 2) ≥ 0: “≥ 0 lives outside the roots”: x ≤ −2 or x ≥ 2', '(−∞, −2] ∪ [2, ∞)']], '(−∞, −2] ∪ [2, ∞)'),
  DM('√(25 − x²) (Practice 12)', 'Book', '√(25 − x²)', [['Square root', '25 − x² ≥ 0', 'x² ≤ 25: between the roots: −5 ≤ x ≤ 5', '[−5, 5]']], '[−5, 5]'),
  DM('1/√(9 − x²)', 'Book', '1/√(9 − x²)', [['√ in the bottom', '9 − x² &gt; 0 (strict: √0 = 0 would sit in the denominator)', '−3 &lt; x &lt; 3', '(−3, 3)']], '(−3, 3)'),
  DM('√(x − 1)/(x − 3)', 'Book', '√(x − 1)/(x − 3)', [['Square root', 'x − 1 ≥ 0', 'x ≥ 1', '[1, ∞)'], ['Fraction', 'x − 3 ≠ 0', 'x ≠ 3', 'ℝ − {3}']], '[1, 3) ∪ (3, ∞)'),
  DM('log(x − 2) + √(5 − x)', 'Book', 'log(x − 2) + √(5 − x)', [['Logarithm', 'x − 2 &gt; 0', 'x &gt; 2', '(2, ∞)'], ['Square root', '5 − x ≥ 0', 'x ≤ 5', '(−∞, 5]']], '(2, 5]'),
  DM('√(x² − 1) (CBSE SQP 2025–26)', 'Book', '√(x² − 1)', [['Square root', 'x² − 1 ≥ 0', 'outside the roots: x ≤ −1 or x ≥ 1', '(−∞, −1] ∪ [1, ∞)']], '(−∞, −1] ∪ [1, ∞)'),
  DM('(x² − 4)/(x − 2): before cancelling!', 'Book', '(x² − 4)/(x − 2)', [['Fraction (use the formula as given)', 'x − 2 ≠ 0', 'x ≠ 2; cancelling to x + 2 does not bring 2 back', 'ℝ − {2}']], 'ℝ − {2}'),
  DM('√x + √(4 − x)', 'Book', '√x + √(4 − x)', [['Square root 1', 'x ≥ 0', 'x ≥ 0', '[0, ∞)'], ['Square root 2', '4 − x ≥ 0', 'x ≤ 4', '(−∞, 4]']], '[0, 4]'),
  DM('log(3 − x)', 'Book', 'log(3 − x)', [['Logarithm', '3 − x &gt; 0', 'x &lt; 3', '(−∞, 3)']], '(−∞, 3)'),
  DM('Book Ex 7: √x + x − 2 (f + g)', 'Book', '√x + x − 2', [['Square root', 'x ≥ 0', 'x ≥ 0 (the book prints “x &gt; 0” in one line; 0 is allowed)', '[0, ∞)']], '[0, ∞)'),
  DM('Practice 8: (4 − x)/(x − 4)', 'Book', '(4 − x)/(x − 4)', [['Fraction', 'x − 4 ≠ 0', 'x ≠ 4', 'ℝ − {4}']], 'ℝ − {4}', {more:['For x ≠ 4 the value is −1 everywhere (range {−1}).']}),
  DM('1/(x + 4)', 'Exam', '1/(x + 4)', [['Fraction', 'x + 4 ≠ 0', 'x ≠ −4', 'ℝ − {−4}']], 'ℝ − {−4}'),
  DM('(x + 2)/(x² − 7x + 12)', 'Exam', '(x + 2)/(x² − 7x + 12)', [['Fraction', 'x² − 7x + 12 ≠ 0', '(x − 3)(x − 4) ≠ 0 (the top being 0 at −2 is fine)', 'ℝ − {3, 4}']], 'ℝ − {3, 4}'),
  DM('√(x² − 5x + 6)', 'Exam', '√(x² − 5x + 6)', [['Square root', 'x² − 5x + 6 ≥ 0', '(x − 2)(x − 3) ≥ 0: outside the roots', '(−∞, 2] ∪ [3, ∞)']], '(−∞, 2] ∪ [3, ∞)'),
  DM('log(x − 1) + √(4 − x)', 'Exam', 'log(x − 1) + √(4 − x)', [['Logarithm', 'x − 1 &gt; 0', 'x &gt; 1', '(1, ∞)'], ['Square root', '4 − x ≥ 0', 'x ≤ 4', '(−∞, 4]']], '(1, 4]'),
  DM('1/√(x − 3)', 'Exam', '1/√(x − 3)', [['√ in the bottom', 'x − 3 &gt; 0', 'x &gt; 3', '(3, ∞)']], '(3, ∞)'),
  DM('Ratio (x − 3)/(2x + 1): the formula’s domain', 'Commerce', '(x − 3)/(2x + 1)', [['Fraction', '2x + 1 ≠ 0', 'x ≠ −1/2', 'ℝ − {−1/2}']], 'ℝ − {−1/2}', {},
    'The formula alone allows every x except −1/2. If x counts units sold (thousands), negative x makes no sense, so the business domain is x ≥ 0 (Section 5). Always do both: what breaks the formula, then what breaks the business.'),
  DM('Average cost (500 + 20q)/q', 'Commerce', '(500 + 20q)/q', [['Fraction', 'q ≠ 0', 'q ≠ 0', 'ℝ − {0}']], 'ℝ − {0}', {d:{v:'q'}, q:'Find the domain of the average cost formula A(q) = (500 + 20q)/q as a formula in q.'},
    'q = 0 is excluded by the formula: there is no cost per unit without units. The business then removes negative q too, leaving (0, ∞).'),
  DM('Demand price p = √(400 − q)', 'Commerce', '√(400 − q)', [['Square root', '400 − q ≥ 0', 'q ≤ 400', '(−∞, 400]']], '(−∞, 400]', {d:{v:'q'}, q:'A demand curve is p = √(400 − q) (₹). Find the domain of the formula.'},
    'Beyond 400 units the formula has no real price: the market will not absorb more than 400 units at any price. With q ≥ 0 the business domain is [0, 400].'),
  DM('Growth: log(1 + r)', 'Commerce', 'log(1 + r)', [['Logarithm', '1 + r &gt; 0', 'r &gt; −1', '(−1, ∞)']], '(−1, ∞)', {d:{v:'r'}, q:'The continuous growth rate of an investment that returns r (as a decimal) is log(1 + r). Find the domain in r.'},
    'r = −1 means losing 100% of the money; log 0 does not exist. Any return above −100% has a growth rate, negative for losses.')];
function dmScene(pre, it, t){
  const d = it.d, rows = [{label:'Start: ℝ', set:ALL(), color:'var(--muted)'}].concat((d.br || []).map(b => ({label:stripT(b[1]) + '  ⇒  ' + fmtSet(S_(b[3])), set:S_(b[3]), color:'var(--a1)'})));
  const D = S_(it.res.dom); rows.push({label:'Domain = ' + it.res.dom, set:D, bold:true, color:'var(--a3)'});
  const e = rows.flatMap(r => r.set.flatMap(J => [J.lo, J.hi])).filter(isFinite), lo = e.length ? Math.min(...e) : -4, hi = e.length ? Math.max(...e) : 4, m = Math.max(2, 0.3 * (hi - lo));
  nlScene(pre, rows, [Math.floor(lo - m), Math.ceil(hi + m)], t);
  if (t >= 0.999) gScene(pre + 'F', it, 1, 'show'); else { const g = $('#' + pre + 'FG'); if (g) g.innerHTML = '<p class="note">The graph appears when the domain is found…</p>'; }
}
RF.domain = () => `
<section class="panel">${secHead('domain', 'Start with all of ℝ, then remove what breaks the machine. Only three breakers in Class 11.')}
 ${bigIdea('<b>Fraction</b>: bottom ≠ 0 · <b>Even root √</b>: inside ≥ 0 · <b>log</b>: inside &gt; 0 · (√ in the bottom: inside &gt; 0, strict). Polynomials, |x|, ∛ and aˣ never break. Several breakers: every condition must hold, so take the <b>intersection</b>. Find the domain from the formula <b>as given</b>, before cancelling.')}
 ${player('dm', 'each breaker cuts the number line')}
 ${sceneBox('dm', '<div id="dmFG"></div>')}
 ${xbox('dm', {items:DM_ITEMS, gen:() => drillNext('domain'), load:it => playLoop('dm', 2 + 1.2 * ((it.d.br || []).length + 1), t => dmScene('dm', it, t), 1)})}
 <h3>Why are those the breakers?</h3><div class="bizgrid">
 ${bizCard('÷ 0', '12 ÷ 3 = 4 because 4 × 3 = 12. 12 ÷ 0 would need a number that times 0 gives 12. None exists.', 'Reason')}
 ${bizCard('√ of a negative', '√(−4) needs a real number whose square is −4. Every real square is ≥ 0. (∛(−8) = −2 is fine: odd roots never break.)', 'Reason')}
 ${bizCard('log of 0 or less', 'log₂x asks “2 to what power gives x?” Every power of 2 is positive, so x must be &gt; 0.', 'Reason')}</div>
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('(x − 3)/(2x + 1) for a commerce student', 'Domain of the formula: ℝ − {−1/2}. If x is thousands of units sold, x = −1/2 never happens anyway, and the business domain is x ≥ 0. The excluded value matters only on paper; the business limit matters in practice.')}
 ${bizCard('Average cost needs output', 'A(q) = C(q)/q breaks at q = 0. Accountants never quote “cost per unit” for zero units: the domain of an average starts after 0.')}
 ${bizCard('log needs positive amounts', 'Growth rates use log(1 + r) or log(A/P). A value that hits 0 (a total loss) has no growth rate: log 0 is not defined.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Domain of √(x − 4)', opts:['[4, ∞)', '(4, ∞)', '(−∞, 4]', 'ℝ'], a:0, why:'x − 4 ≥ 0; x = 4 gives √0 = 0.'})}
 ${tryM({q:'Domain of log(x − 2)', opts:['(2, ∞)', '[2, ∞)', 'ℝ − {2}', '(−∞, 2)'], a:0, why:'log needs a strictly positive input.'})}
 ${tryM({q:'Domain of 1/√(9 − x²)', opts:['(−3, 3)', '[−3, 3]', 'ℝ − {±3}', '(−∞, −3) ∪ (3, ∞)'], a:0, why:'√ in the bottom: 9 − x² &gt; 0, between the roots.'})}
 ${drillBox('domain')}
 ${traps(['log(x − 2): x &gt; 2, not x ≥ 2.', '√(x² − 4): x ≥ 2 only is wrong: x ≤ −2 works too.', 'Cancelling first: (x² − 4)/(x − 2) still excludes 2.', '−2x ≥ −6 gives x ≤ 3 (dividing by a negative flips the sign).'])}</section>`;

/* =========================================================================================
   5 · DOMAIN FROM A REAL SITUATION
   d.conds = the business conditions as printed; res.dom = the formula's domain, res.bdom = the business domain
   ========================================================================================= */
const BD = (t, tag, d, dom, bdom, q, steps, biz, rng) => I(t, tag, Object.assign({}, d, {dom:bdom}), {dom:bdom, mdom:dom, rng}, q, steps, biz);
const BD_ITEMS = () => [
  BD('Demand p = 100 − 2q', 'Commerce', {v:'q', fx:'100 − 2q', conds:['q ≥ 0', '100 − 2q ≥ 0']}, 'ℝ', '[0, 50]', 'The demand for a product is p = 100 − 2q (price ₹p, quantity q). Find the domain of the formula and the sensible domain for the business.',
    ['Formula: a polynomial, so every real q works: ℝ.', 'Quantity cannot be negative: q ≥ 0.', 'Price cannot be negative: 100 − 2q ≥ 0, so q ≤ 50.', 'Answer: formula ℝ; business <b>[0, 50]</b>'],
    'At q = 50 the price is ₹0 (the market is flooded); beyond that the formula would pay customers to take the goods. Economists draw demand curves only over [0, 50].', '[0, 100]'),
  BD('Cost with a capacity of 1,000 units', 'Commerce', {v:'q', fx:'500 + 20q', conds:['q ≥ 0', 'q ≤ 1000']}, 'ℝ', '[0, 1000]', 'C(q) = 500 + 20q for a factory that can make at most 1,000 units a month. Find the business domain.',
    ['The formula works for every real q.', 'Output: q ≥ 0 and q ≤ 1,000 (capacity).', 'Answer: <b>[0, 1000]</b> (in practice whole numbers 0, 1, …, 1,000)'],
    'Beyond capacity the cost formula is wrong anyway (overtime, a second shift, a new machine): each formula is valid only on its own domain.', '[500, 20500]'),
  BD('Average cost (500 + 20q)/q', 'Commerce', {v:'q', fx:'(500 + 20q)/q', conds:['q ≥ 0']}, 'ℝ − {0}', '(0, ∞)', 'A(q) = (500 + 20q)/q. Find the domain of the formula and the business domain.',
    ['Formula: q ≠ 0, so ℝ − {0}.', 'Business: q ≥ 0.', 'Together: q &gt; 0.', 'Answer: formula ℝ − {0}; business <b>(0, ∞)</b>'],
    'The average cost is defined from the first unit onward. Watch its range in Section 6: it falls towards ₹20 but never reaches it.', '(20, ∞)'),
  BD('Ratio R(x) = (x − 3)/(2x + 1)', 'Commerce', {fx:'(x − 3)/(2x + 1)', conds:['x ≥ 0'], asym:{y:[0.5]}}, 'ℝ − {−1/2}', '[0, ∞)', 'A firm’s profit-to-capital ratio is R(x) = (x − 3)/(2x + 1), x = units sold (thousands): profit x − 3 (₹ lakh) after a fixed cost of 3, capital employed 2x + 1. Find both domains.',
    ['Formula: 2x + 1 ≠ 0, so x ≠ −1/2: ℝ − {−1/2}.', 'Business: units cannot be negative: x ≥ 0 (−1/2 is not in it anyway).', 'Answer: formula ℝ − {−1/2}; business <b>[0, ∞)</b>'],
    'On the business domain the ratio starts at R(0) = −3 (a loss of 3 on capital 1), is 0 at the break-even x = 3, and climbs towards 1/2 without reaching it: profit can never be half the capital.', '[−3, 1/2)'),
  BD('Book value under straight-line depreciation', 'Commerce', {v:'t', fx:'50000 − 8000t', conds:['t ≥ 0', '50000 − 8000t ≥ 0']}, 'ℝ', '[0, 25/4]', 'A machine costs ₹50,000 and is depreciated by ₹8,000 a year (no scrap value): V(t) = 50000 − 8000t. Find the sensible domain of t (years).',
    ['Time starts at 0: t ≥ 0.', 'A book value cannot go below 0: 50000 − 8000t ≥ 0, so t ≤ 6.25.', 'Answer: <b>[0, 6.25]</b> years'],
    'After 6.25 years the machine is fully written off (Accountancy Ch 15). The formula would give negative book values after that, which the ledger never shows.', '[0, 50000]'),
  BD('Revenue R = q(100 − 2q)', 'Commerce', {v:'q', fx:'100q − 2q²', conds:['q ≥ 0', '100 − 2q ≥ 0']}, 'ℝ', '[0, 50]', 'Revenue = price × quantity = q(100 − 2q) with the demand of the first example. Find the business domain.',
    ['Same limits as the demand: q ≥ 0 and price ≥ 0.', 'Answer: <b>[0, 50]</b>'], 'Revenue is 0 at both ends (nothing sold, or sold free) and peaks in between: Section 9 finds the top, ₹1,250 at q = 25.', '[0, 1250]'),
  BD('Fencing: area x(50 − x)', 'Exam', {fx:'x(50 − x)', conds:['x > 0', '50 − x > 0']}, 'ℝ', '(0, 50)', 'A farmer has 100 m of fencing for a rectangular plot. With one side x m, the area is A(x) = x(50 − x). Find the domain.',
    ['A side must be positive: x &gt; 0.', 'The other side 50 − x must be positive: x &lt; 50.', 'Answer: <b>(0, 50)</b>'], 'The same shape appears in business: a fixed budget split between two uses (price and volume, advertising and stock).', '(0, 625]'),
  BD('Daily wages, at most 12 hours', 'Commerce', {v:'h', fx:'150h', conds:['h ≥ 0', 'h ≤ 12']}, 'ℝ', '[0, 12]', 'W(h) = 150h for h hours worked in a day, with a legal maximum of 12 hours. Find the domain.',
    ['h ≥ 0 and h ≤ 12.', 'Answer: <b>[0, 12]</b>'], 'Rules and laws set domains: working-hour limits, credit limits, loan tenures, maximum order sizes.', '[0, 1800]'),
  BD('Slab tax 5% above ₹4 lakh up to ₹8 lakh', 'Commerce', {v:'I', fx:'0.05(I − 4)', conds:['I > 4', 'I ≤ 8']}, 'ℝ', '(4, 8]', 'In one slab the tax (₹ lakh) is T(I) = 0.05(I − 4) for income I above ₹4 lakh up to ₹8 lakh. On which domain does this formula apply?',
    ['“Above 4”: I &gt; 4.', '“Up to 8”: I ≤ 8.', 'Answer: <b>(4, 8]</b>'], 'Each slab formula has its own domain; the full tax function is piecewise (Section 10). The tax in this slab runs from just above 0 up to ₹20,000.', '(0, 1/5]'),
  BD('Break-even: no-loss outputs', 'Commerce', {v:'q', fx:'40q − 2000', conds:['q ≥ 0', '40q − 2000 ≥ 0']}, 'ℝ', '[50, ∞)', 'Profit P(q) = 40q − 2000 (₹). For which outputs is there no loss?',
    ['q ≥ 0 (output).', 'No loss: 40q − 2000 ≥ 0, so q ≥ 50.', 'Answer: <b>[50, ∞)</b>'], 'The break-even point (50 units) is where the domain of “profitable outputs” begins.', '[0, ∞)'),
  BD('Demand p = √(400 − q)', 'Commerce', {v:'q', fx:'√(400 − q)', conds:['q ≥ 0']}, '(−∞, 400]', '[0, 400]', 'p = √(400 − q). Find the business domain.', ['Formula: 400 − q ≥ 0, so q ≤ 400.', 'Business: q ≥ 0.', 'Answer: <b>[0, 400]</b>'],
    'At q = 0 the price is ₹20 (the highest anyone pays); at 400 units it is ₹0.', '[0, 20]'),
  BD('Simple interest over a 5-year loan', 'Commerce', {v:'t', fx:'800t', conds:['t ≥ 0', 't ≤ 5']}, 'ℝ', '[0, 5]', 'Interest on ₹10,000 at 8% p.a. simple interest: I(t) = 800t for a loan of 5 years. Domain?',
    ['t from 0 to the end of the loan.', 'Answer: <b>[0, 5]</b>'], 'After the loan is repaid the interest formula stops applying: its domain is the loan term (Class 11 Ch 13).', '[0, 4000]')];
function bdScene(pre, it, t){
  const d = it.d, rows = [{label:'The formula allows: ' + it.res.mdom, set:S_(it.res.mdom), color:'var(--muted)'}];
  (d.conds || []).forEach(c => rows.push({label:'Business: ' + c, set:solveCond(c, d), color:'var(--a1)'}));
  rows.push({label:'Business domain = ' + it.res.dom, set:S_(it.res.dom), bold:true, color:'var(--a3)'});
  const e = rows.flatMap(r => r.set.flatMap(J => [J.lo, J.hi])).filter(isFinite), lo = Math.min(...e), hi = Math.max(...e), m = Math.max(1, 0.25 * (hi - lo));
  nlScene(pre, rows, [+(lo - m).toFixed(2), +(hi + m).toFixed(2)], t);
  const full = Object.assign({}, d); delete full.dom; const g = fnOf(full);
  gScene(pre + 'F', it, Math.max(0, (t - 0.55) / 0.45), 'trace', {ghost:g});
}
/* a linear condition like "100 − 2q ≥ 0" → an exact set (all business conditions here are linear; the test solves them itself) */
function solveCond(c, d){
  const m = c.match(/^(.*?)(≥|≤|>|<)(.*)$/); if (!m) return ALL(); const L = fnOf({v:d.v, fx:m[1]}), R = fnOf({v:d.v, fx:m[3]}), op = m[2];
  const g = x => L(x) - R(x), b = g(0), a = g(1) - b;
  if (Math.abs(a) < 1e-12) return (op === '≥' ? b >= 0 : op === '≤' ? b <= 0 : op === '>' ? b > 0 : b < 0) ? ALL() : [];
  const r = -b / a, up = (op === '≥' || op === '>') === (a > 0), cl = op === '≥' || op === '≤';
  return up ? [Iv(r, INF, cl)] : [Iv(-INF, r, false, cl)];
}
RF.realdom = () => `
<section class="panel">${secHead('realdom', 'Two filters: what breaks the formula, then what makes no sense in the situation. The domain you use is what passes both.')}
 ${bigIdea('In business the variable is usually a quantity, a price, a time or an amount of money, and each brings its own conditions: <b>q ≥ 0</b>, <b>price ≥ 0</b>, <b>t ≥ 0</b>, a <b>capacity</b>, a <b>legal limit</b>, a <b>slab</b>. Business domain = formula domain ∩ every condition. Units are whole numbers; we still draw them on an interval.')}
 ${player('bd', 'the filters cut the number line, then the graph is drawn on what is left')}
 ${sceneBox('bd', '<div id="bdFG"></div><div id="bdFR"></div>')}
 ${xbox('bd', {items:BD_ITEMS, gen:() => drillNext('bizdom'), load:it => playLoop('bd', 7, t => bdScene('bd', it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Every model has a valid range of inputs', 'A cost formula fitted on 100–1,000 units says nothing about 5,000 units. Analysts state the domain with every model: “valid for outputs between …”.')}
 ${bizCard('Depreciation stops at zero', 'Straight-line book value 50,000 − 8,000t is used only until the asset is written off (t ≤ 6.25). After that the ledger shows 0, not a negative asset.')}
 ${bizCard('Demand curves end where price hits 0', 'p = 100 − 2q runs from q = 0 (price ₹100) to q = 50 (price ₹0). Revenue, profit and elasticity are all studied on that domain only.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Demand p = 60 − 3q. The business domain of q is', opts:['[0, 20]', 'ℝ', '[0, 60]', '(0, 20)'], a:0, why:'q ≥ 0 and 60 − 3q ≥ 0 ⇒ q ≤ 20.'})}
 ${tryM({q:'For A(q) = (800 + 5q)/q the business domain is', opts:['(0, ∞)', '[0, ∞)', 'ℝ − {0}', 'ℝ'], a:0, why:'q ≥ 0 from the business, q ≠ 0 from the formula.'})}
 ${drillBox('bizdom')}
 ${traps(['Do not stop at the formula’s domain when the question is about units, prices or time.', 'Strict or not? “Positive sides” means x &gt; 0; “output” usually allows q = 0.', 'Both filters: the formula’s breakers still apply inside the business domain.'])}</section>`;

/* =========================================================================================
   6 · RANGE: THE HORIZONTAL LINE (the master question)
   ========================================================================================= */
const HL = (t, tag, d, dom, rng, q, steps, biz) => I(t, tag, d, {dom, rng}, q, steps, biz);
const HL_ITEMS = () => [
  HL('x² + 2', 'Book', {fx:'x² + 2', win:{x0:-3, x1:3, y0:-1, y1:8}}, 'ℝ', '[2, ∞)', 'Find the range of f(x) = x² + 2.', ['x² ≥ 0 for every x, with 0 at x = 0.', 'So x² + 2 ≥ 2, reached at x = 0, and it grows without limit.', 'Answer: <b>[2, ∞)</b>']),
  HL('5 − x²', 'Book', {fx:'5 − x²', win:{x0:-3.5, x1:3.5, y0:-5, y1:7}}, 'ℝ', '(−∞, 5]', 'Find the range of f(x) = 5 − x².', ['x² ∈ [0, ∞) ⇒ −x² ∈ (−∞, 0].', 'Add 5: (−∞, 5], with 5 reached at x = 0.', 'Answer: <b>(−∞, 5]</b>']),
  HL('1/(x² + 1)', 'Book', {fx:'1/(x² + 1)', win:{x0:-5, x1:5, y0:-0.5, y1:1.5}}, 'ℝ', '(0, 1]', 'Find the range of f(x) = 1/(x² + 1).', ['x² + 1 ∈ [1, ∞).', 'Reciprocal: 1 at x = 0 (the largest); as x grows the value shrinks towards 0 but never reaches it.', 'Answer: <b>(0, 1]</b>']),
  HL('x²/(1 + x²) (NCERT)', 'Book', {fx:'x²/(1 + x²)', win:{x0:-6, x1:6, y0:-0.5, y1:1.5}, asym:{y:[1]}}, 'ℝ', '[0, 1)', 'Find the range of f(x) = x²/(1 + x²).', ['Solve y = x²/(1 + x²) for x: x² = y/(1 − y).', 'Need x² ≥ 0: y/(1 − y) ≥ 0 with y ≠ 1 ⇒ 0 ≤ y &lt; 1.', 'Answer: <b>[0, 1)</b>']),
  HL('(x + 1)/(x − 2)', 'Book', {fx:'(x + 1)/(x − 2)', win:{x0:-5, x1:8, y0:-6, y1:7}, asym:{x:[2], y:[1]}}, 'ℝ − {2}', 'ℝ − {1}', 'Find the range of f(x) = (x + 1)/(x − 2).', ['y(x − 2) = x + 1 ⇒ x(y − 1) = 2y + 1 ⇒ x = (2y + 1)/(y − 1).', 'This exists for every y except y = 1.', 'Answer: <b>ℝ − {1}</b>']),
  HL('1/(4 − x²): two pieces', 'Exam', {fx:'1/(4 − x²)', win:{x0:-5, x1:5, y0:-3, y1:3}, asym:{x:[-2, 2], y:[0]}}, 'ℝ − {−2, 2}', '(−∞, 0) ∪ [1/4, ∞)', 'Find the domain and range of f(x) = 1/(4 − x²).',
    ['Domain: 4 − x² ≠ 0 ⇒ x ≠ ±2 (two vertical asymptotes).', 'Between −2 and 2 the bottom is positive: a U-shape with lowest point (0, 1/4), rising without limit near ±2. Every height ≥ 1/4 is hit.', 'Outside ±2 the bottom is negative: the graph lies below the x-axis and rises towards 0 without reaching it. Every negative height is hit.', 'A horizontal line at a height in [0, 1/4) misses the graph.', 'Answer: <b>domain ℝ − {−2, 2}; range (−∞, 0) ∪ [1/4, ∞)</b>']),
  HL('√(9 − x²)', 'Book', {fx:'√(9 − x²)', win:{x0:-4.5, x1:4.5, y0:-1, y1:4.5}}, '[−3, 3]', '[0, 3]', 'Find the domain and range of f(x) = √(9 − x²).', ['Domain: 9 − x² ≥ 0 ⇒ [−3, 3].', 'x² ∈ [0, 9] ⇒ 9 − x² ∈ [0, 9] ⇒ √ ∈ [0, 3].', 'Answer: <b>domain [−3, 3], range [0, 3]</b>']),
  HL('√(25 − x²) (Practice 12)', 'Book', {fx:'√(25 − x²)', win:{x0:-6.5, x1:6.5, y0:-1, y1:6.5}}, '[−5, 5]', '[0, 5]', 'Find the domain and range of f(x) = √(25 − x²).', ['25 − x² ≥ 0 ⇒ −5 ≤ x ≤ 5.', 'Largest value at x = 0: √25 = 5; smallest at x = ±5: 0.', 'Answer: <b>domain [−5, 5], range [0, 5]</b>']),
  HL('√(x + 4) (book figure)', 'Book', {fx:'√(x + 4)', win:{x0:-5, x1:6, y0:-1, y1:4}}, '[−4, ∞)', '[0, ∞)', 'Find the range of f(x) = √(x + 4).', ['x + 4 runs over [0, ∞) on the domain.', 'A square root of [0, ∞) is [0, ∞).', 'Answer: <b>[0, ∞)</b>']),
  HL('|x − 1| (NCERT)', 'Book', {fx:'|x − 1|', win:{x0:-3, x1:5, y0:-1, y1:5}}, 'ℝ', '[0, ∞)', 'Find the range of f(x) = |x − 1|.', ['x − 1 takes every real value.', 'Its modulus: every value ≥ 0, with 0 at x = 1.', 'Answer: <b>[0, ∞)</b>']),
  HL('x + 2 (x < 0), 3 (x ≥ 0)', 'Book', {pw:[['x + 2', 'x < 0'], ['3', 'x ≥ 0']], win:{x0:-6, x1:4, y0:-4, y1:5}, marks:[[0, 2, true], [0, 3, false]]}, 'ℝ', '(−∞, 2) ∪ {3}', `${pwHtml('f', [['x + 2', 'x &lt; 0'], ['3', 'x ≥ 0']])}. Find its range.`,
    ['Left piece: x &lt; 0 ⇒ x + 2 &lt; 2: every value below 2 (2 is not reached: open dot).', 'Right piece: always 3.', 'Answer: <b>(−∞, 2) ∪ {3}</b>']),
  HL('2 − 3x, x > 0 (NCERT)', 'Book', {fx:'2 − 3x', dom:'(0, ∞)', win:{x0:-1, x1:3, y0:-6, y1:4}}, '(0, ∞)', '(−∞, 2)', 'Find the range of f(x) = 2 − 3x, x ∈ ℝ, x &gt; 0.', ['x &gt; 0 ⇒ −3x &lt; 0.', '⇒ 2 − 3x &lt; 2. 2 itself would need x = 0, which is excluded.', 'Answer: <b>(−∞, 2)</b>']),
  HL('x² on [−1, 2]', 'Book', {fx:'x²', dom:'[−1, 2]', win:{x0:-2.5, x1:3, y0:-1, y1:5}}, '[−1, 2]', '[0, 4]', 'Find the range of f(x) = x² for x ∈ [−1, 2].', ['The lowest point of x², at x = 0, lies inside [−1, 2]: smallest value 0.', 'The ends give f(−1) = 1 and f(2) = 4: largest 4.', 'Answer: <b>[0, 4]</b> (not [1, 4])']),
  HL('(x² − 4)/(x − 2): the hidden hole', 'Book', {fx:'(x² − 4)/(x − 2)', win:{x0:-4, x1:6, y0:-3, y1:8}}, 'ℝ − {2}', 'ℝ − {4}', 'Find the range of f(x) = (x² − 4)/(x − 2).', ['For x ≠ 2, f(x) = x + 2.', 'The output 4 would need x = 2, which is excluded.', 'Answer: <b>ℝ − {4}</b>']),
  HL('Practice 8: (4 − x)/(x − 4)', 'Book', {fx:'(4 − x)/(x − 4)', win:{x0:-2, x1:9, y0:-3, y1:2}}, 'ℝ − {4}', '{−1}', 'Find the domain and range of f(x) = (4 − x)/(x − 4).', ['Domain: x ≠ 4.', 'For x ≠ 4 the top is −(x − 4), so f(x) = −1.', 'Answer: <b>domain ℝ − {4}, range {−1}</b> (option C)']),
  HL('3 + 2 sin x', 'Book', {fx:'3 + 2sin(x)', win:{x0:-7, x1:7, y0:-0.5, y1:6}}, 'ℝ', '[1, 5]', 'Find the range of f(x) = 3 + 2 sin x.', ['sin x ∈ [−1, 1].', '× 2 ⇒ [−2, 2]; + 3 ⇒ [1, 5].', 'Answer: <b>[1, 5]</b>']),
  HL('2ˣ (exponential)', 'Book', {fx:'2ˣ', win:{x0:-4, x1:3.5, y0:-1, y1:9}}, 'ℝ', '(0, ∞)', 'Find the range of f(x) = 2ˣ.', ['2ˣ is positive for every x and takes every positive value (2ˣ = y ⇔ x = log₂y for y &gt; 0).', 'It never reaches 0.', 'Answer: <b>(0, ∞)</b> (the book prints “R”: a slip)']),
  HL('Demand p = 100 − 2q on [0, 50]', 'Commerce', {v:'q', fx:'100 − 2q', dom:'[0, 50]', win:{x0:-5, x1:60, y0:-10, y1:115}}, '[0, 50]', '[0, 100]', 'p = 100 − 2q on the business domain [0, 50]. Which prices are possible?',
    ['A falling line: highest at q = 0 (₹100), lowest at q = 50 (₹0).', 'Every price in between occurs once.', 'Answer: <b>[0, 100]</b>'], 'The range is the set of prices the firm can charge on this demand curve. Any target price in [0, 100] has exactly one quantity that sells.'),
  HL('Average cost (500 + 20q)/q for q ≥ 1', 'Commerce', {v:'q', fx:'(500 + 20q)/q', dom:'[1, ∞)', win:{x0:0, x1:60, y0:0, y1:560}, asym:{y:[20]}}, '[1, ∞)', '(20, 520]', 'A(q) = (500 + 20q)/q for q ≥ 1 unit. Find the range.',
    ['A(q) = 20 + 500/q.', 'q ∈ [1, ∞) ⇒ 500/q ∈ (0, 500] (500 at q = 1; it approaches 0 but never gets there).', 'Add 20.', 'Answer: <b>(20, 520]</b>'],
    'The average cost can be brought as close to ₹20 (the variable cost) as you like by producing more, but never down to ₹20: the fixed cost is always shared by a finite number of units.'),
  HL('Ratio (x − 3)/(2x + 1) for x ≥ 0', 'Commerce', {fx:'(x − 3)/(2x + 1)', dom:'[0, ∞)', win:{x0:-1, x1:30, y0:-3.5, y1:1}, asym:{y:[0.5]}}, '[0, ∞)', '[−3, 1/2)', 'R(x) = (x − 3)/(2x + 1) on the business domain x ≥ 0. Find the range.',
    ['Solve y = (x − 3)/(2x + 1): x = (y + 3)/(1 − 2y), so y ≠ 1/2.', 'Business: x ≥ 0 ⇒ (y + 3)/(1 − 2y) ≥ 0 ⇒ −3 ≤ y &lt; 1/2.', 'Check: R(0) = −3 (reached); as x grows R → 1/2 (never reached).', 'Answer: <b>[−3, 1/2)</b>'],
    'Without the business restriction the range would be ℝ − {1/2}. With it: the ratio starts at −3 (a loss), is 0 at the break-even of 3,000 units, and approaches 50% without ever reaching it. That ceiling is the real meaning of the excluded value 1/2.'),
  HL('Revenue 100q − 2q² on [0, 50]', 'Commerce', {v:'q', fx:'100q − 2q²', dom:'[0, 50]', win:{x0:-5, x1:55, y0:-100, y1:1400}}, '[0, 50]', '[0, 1250]', 'R(q) = 100q − 2q² on [0, 50]. Find the range of revenue.',
    ['R(q) = −2(q − 25)² + 1250: top 1,250 at q = 25.', 'Lowest 0 at q = 0 and q = 50.', 'Answer: <b>[0, 1250]</b>'], 'No pricing on this demand curve can bring in more than ₹1,250. Class 12 Ch 3 finds the same top with MR = 0.'),
  HL('Book value 50,000 − 8,000t on [0, 6.25]', 'Commerce', {v:'t', fx:'50000 − 8000t', dom:'[0, 25/4]', win:{x0:-0.5, x1:7.5, y0:-4000, y1:56000}}, '[0, 25/4]', '[0, 50000]', 'V(t) = 50000 − 8000t on [0, 6.25]. Find the range of book values.',
    ['Falls steadily from V(0) = 50,000 to V(6.25) = 0.', 'Answer: <b>[0, 50000]</b>'], 'The balance sheet shows the machine at some value in [0, 50,000]: never more than cost, never below zero.'),
  HL('Courier charges (a step function)', 'Commerce', {v:'w', pw:[['40', '0 < w ≤ 1'], ['70', '1 < w ≤ 2'], ['100', '2 < w ≤ 3']], win:{x0:0, x1:3.5, y0:0, y1:120}, marks:[[1, 40, false], [1, 70, true], [2, 70, false], [2, 100, true]]}, '(0, 3]', '{40, 70, 100}',
    'A courier charges ₹40 up to 1 kg, ₹70 above 1 up to 2 kg and ₹100 above 2 up to 3 kg. Find the domain and range of the charge.', ['Domain: weights (0, 3] kg.', 'Only three charges occur.', 'Answer: <b>domain (0, 3], range {40, 70, 100}</b>'],
    'A step function has a finite range: the price list. A horizontal line at ₹55 never touches the graph: no parcel costs ₹55.')];
RF.hline = () => `
<section class="panel">${secHead('hline', 'y is in the range exactly when f(x) = y has a solution in the domain. On the graph: slide a horizontal line; if it touches, y is in the range.')}
 ${bigIdea('The range is the <b>shadow of the graph on the y-axis</b>. Endpoints: a value that is <b>reached</b> gets [ ]; a value only <b>approached</b> (an asymptote, an excluded input, ∞) gets ( ). Codomain is what was announced; range is what is hit.')}
 ${player('hl', 'a horizontal line sweeps upwards; the range fills in')}
 ${sceneBox('hl')}
 ${xbox('hl', {items:HL_ITEMS, gen:() => drillNext('range'), load:gLoad('hl', 'hline', 6)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('(x − 3)/(2x + 1): the ceiling at 1/2', 'Formula range ℝ − {1/2}; business range (x ≥ 0) [−3, 1/2). The excluded output means a target the business can approach but never hit: no amount of selling makes profit half of capital.')}
 ${bizCard('Average cost never reaches the variable cost', 'A(q) = 20 + 500/q has range (20, 520] for q ≥ 1. Big firms get close to ₹20 a unit; nobody gets there.')}
 ${bizCard('What can revenue be?', 'Revenue 100q − 2q² on [0, 50] has range [0, 1250]. A sales target of ₹1,500 is outside the range: impossible on this demand curve, whatever the price.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Range of 1/(x² + 1)', opts:['(0, 1]', '[0, 1]', '(0, 1)', '[1, ∞)'], a:0, why:'1 is reached at x = 0; 0 is only approached.'})}
 ${tryM({q:'A horizontal line at height c meets the graph. This means', opts:['c is in the range', 'c is in the domain', 'f is not a function', 'f is even'], a:0, why:'f(x) = c has a solution.'})}
 ${drillBox('range')}
 ${traps(['Range of x² is [0, ∞), not ℝ.', '1/(x² + 1): [0, 1] is wrong; 0 is never reached.', 'Excluded output ≠ excluded input: (x + 1)/(x − 2) excludes x = 2 but y = 1.', 'With a restricted domain, check the vertex as well as the ends.'])}</section>`;

/* =========================================================================================
   7 · RANGE BY TRACKING THE INTERVAL (conveyor belt): x appears once
   d.start = the starting set, d.ops = the operations in order, d.fx = the resulting formula; res.rng = final set
   ========================================================================================= */
function beltOp(S, e, op, v){
  const par = s => (s === v || /^[√|]/.test(s) && !/ [+−] /.test(s)) ? s : '(' + s + ')';
  switch (op.t){
    case 'add': return {S:shiftS(S, op.k), e:op.k >= 0 ? `${e} + ${fv(op.k)}` : `${e} − ${fv(-op.k)}`, lab:(op.k >= 0 ? '+ ' : '− ') + fv(Math.abs(op.k)), why:op.k >= 0 ? 'both ends move up' : 'both ends move down'};
    case 'mul': return {S:scaleS(S, op.k), e:(op.k === -1 ? '−' : op.k === 1 ? '' : fv(op.k)) + (op.k === -1 || /^[0-9]/.test(fv(op.k)) ? '' : '') + par(e), lab:'× ' + fv(op.k), why:op.k < 0 ? 'negative: multiply and SWAP the ends' : 'positive: stretch both ends'};
    case 'sq': return {S:squareS(S), e:par(e) + '²', lab:'square', why:inS(S, 0) ? 'contains 0, so it starts at 0' : 'square both ends'};
    case 'abs': return {S:absS(S), e:`|${e}|`, lab:'| … |', why:inS(S, 0) ? 'contains 0, so it starts at 0' : 'distances from 0'};
    case 'sqrt': return {S:sqrtS(S), e:'√' + par(e), lab:'√ …', why:'root of both ends', warn:S.some(J => J.lo < 0) ? 'negative part cut off (domain)' : ''};
    case 'rec': return {S:recipS(S), e:'1/' + par(e), lab:'1 / …', why:S.some(J => J.lo < 0) && S.some(J => J.hi > 0) ? 'values on both sides of 0: flip each piece on its own (each keeps its sign)' : 'swap the ends; ∞ becomes an unreached 0', warn:inS(S, 0) ? '0 inside: 1/0 is not allowed, so the set splits at 0' : ''};
    case 'sin': return {S:sinS(S), e:'sin ' + par(e), lab:'sin …', why:'sin always lies in [−1, 1]'};
  }
}
function beltRun(d){ const v = d.v || 'x'; let st = {S:S_(d.start), e:v}; const out = [st]; for (const op of d.ops){ st = beltOp(st.S, st.e, op, v); out.push(st); } return out; }
function trScene(pre, it, t){
  const run = beltRun(it.d), n = run.length, k = Math.min(n - 1, Math.floor(t * n));
  $('#' + pre + 'G').innerHTML = `<div class="belt">${run.map((s, i) => (i ? `<div class="op ${i <= k ? 'on' : ''}"><b>➜ ${s.lab}</b><br>${s.why}${s.warn ? `<br><span style="color:#d9534f">${s.warn}</span>` : ''}</div>` : '') + `<div class="st ${i <= k ? 'on' : ''}"><div class="e">${s.e}</div><div>∈ <span class="s">${fmtSet(s.S)}</span></div></div>`).join('')}</div>`;
  const last = run[n - 1];
  $('#' + pre + 'R').innerHTML = k < n - 1 ? '<p class="note">The interval rides the belt one operation at a time…</p>' : `<div class="stats-row">${stat('Start', it.d.start, 'a3')}${stat('Range', fmtSet(last.S), 'a2')}</div><p class="note">f(${it.d.v || 'x'}) = ${it.d.fx} on ${it.d.start}.</p>`;
  if (k >= n - 1) gScene(pre + 'F', Object.assign({}, it, {d:Object.assign({}, it.d, {dom:it.d.start === 'ℝ' ? undefined : it.d.start}), res:{dom:it.d.start, rng:it.res.rng}}), 1, 'show');
  else { const g = $('#' + pre + 'FG'); if (g) g.innerHTML = ''; }
}
const TR = (t, tag, start, ops, fx, rng, q, steps, biz, v) => I(t, tag, {start, ops, fx, v}, {rng}, q, steps, biz);
const TR_ITEMS = () => [
  TR('1/(x² + 2)', 'Book', 'ℝ', [{t:'sq'}, {t:'add', k:2}, {t:'rec'}], '1/(x² + 2)', '(0, 1/2]', 'Find the range of f(x) = 1/(x² + 2) by tracking the interval.', ['x ∈ ℝ ⇒ x² ∈ [0, ∞).', '+ 2 ⇒ [2, ∞).', 'Reciprocal: swap the ends: 1/2 (reached at x = 0) down to 0 (never reached).', 'Answer: <b>(0, 1/2]</b>']),
  TR('5 − x²', 'Book', 'ℝ', [{t:'sq'}, {t:'mul', k:-1}, {t:'add', k:5}], '5 − x²', '(−∞, 5]', 'Find the range of f(x) = 5 − x².', ['x² ∈ [0, ∞).', '× (−1) flips and swaps: (−∞, 0].', '+ 5: (−∞, 5].', 'Answer: <b>(−∞, 5]</b>']),
  TR('−|x|', 'Book', 'ℝ', [{t:'abs'}, {t:'mul', k:-1}], '−|x|', '(−∞, 0]', 'Find the range of f(x) = −|x|.', ['|x| ∈ [0, ∞).', '× (−1): (−∞, 0].', 'Answer: <b>(−∞, 0]</b>']),
  TR('√(9 − x²) on [−3, 3]', 'Book', '[−3, 3]', [{t:'sq'}, {t:'mul', k:-1}, {t:'add', k:9}, {t:'sqrt'}], '√(9 − x²)', '[0, 3]', 'Find the range of f(x) = √(9 − x²) (domain [−3, 3]).', ['x ∈ [−3, 3] contains 0 ⇒ x² ∈ [0, 9].', '−x² ∈ [−9, 0] ⇒ 9 − x² ∈ [0, 9].', '√: [0, 3].', 'Answer: <b>[0, 3]</b>']),
  TR('2 − 3x, x > 0', 'Book', '(0, ∞)', [{t:'mul', k:-3}, {t:'add', k:2}], '2 − 3x', '(−∞, 2)', 'Find the range of f(x) = 2 − 3x for x &gt; 0 (NCERT).', ['x ∈ (0, ∞) ⇒ −3x ∈ (−∞, 0): multiply by a negative, swap the ends.', '+ 2 ⇒ (−∞, 2).', 'Answer: <b>(−∞, 2)</b>']),
  TR('3 + 2 sin x', 'Book', 'ℝ', [{t:'sin'}, {t:'mul', k:2}, {t:'add', k:3}], '3 + 2sin(x)', '[1, 5]', 'Find the range of f(x) = 3 + 2 sin x.', ['sin x ∈ [−1, 1].', '× 2: [−2, 2]; + 3: [1, 5].', 'Answer: <b>[1, 5]</b>']),
  TR('x² on [−2, 3]', 'Book', '[−2, 3]', [{t:'sq'}], 'x²', '[0, 9]', 'Find the range of f(x) = x², x ∈ [−2, 3].', ['The interval contains 0, so x² starts at 0, not at 4.', 'Largest: 3² = 9 (bigger than (−2)² = 4).', 'Answer: <b>[0, 9]</b>']),
  TR('1/√(x − 3)', 'Book', '(3, ∞)', [{t:'add', k:-3}, {t:'sqrt'}, {t:'rec'}], '1/√(x − 3)', '(0, ∞)', 'Find the range of f(x) = 1/√(x − 3).', ['Domain: x &gt; 3, so x − 3 ∈ (0, ∞).', '√: (0, ∞).', 'Reciprocal: (0, ∞) again (never 0, since 1 ÷ anything ≠ 0).', 'Answer: <b>(0, ∞)</b>']),
  TR('1/(4 − x²): split, then flip', 'Exam', 'ℝ − {−2, 2}', [{t:'sq'}, {t:'mul', k:-1}, {t:'add', k:4}, {t:'rec'}], '1/(4 − x²)', '(−∞, 0) ∪ [1/4, ∞)', 'Find the range of f(x) = 1/(4 − x²) by tracking the interval.',
    ['Domain first: x ≠ ±2, so start from ℝ − {−2, 2}.', 'Square: x² ∈ [0, 4) ∪ (4, ∞) (4 is missing because x ≠ ±2).', '× (−1) and + 4: 4 − x² ∈ (−∞, 0) ∪ (0, 4].', 'The bottom takes values on both sides of 0, so never flip it in one go: flip each piece. (0, 4] → [1/4, ∞), with 1/4 reached at x = 0; (−∞, 0) → (−∞, 0).', 'Answer: <b>(−∞, 0) ∪ [1/4, ∞)</b>']),
  TR('1/(x² − 9): split, then flip', 'Exam', 'ℝ − {−3, 3}', [{t:'sq'}, {t:'add', k:-9}, {t:'rec'}], '1/(x² − 9)', '(−∞, −1/9] ∪ (0, ∞)', 'Find the range of f(x) = 1/(x² − 9) by tracking the interval.',
    ['Domain: x ≠ ±3, so start from ℝ − {−3, 3}.', 'x² ∈ [0, 9) ∪ (9, ∞).', '− 9: x² − 9 ∈ [−9, 0) ∪ (0, ∞).', 'Flip each piece: [−9, 0) → (−∞, −1/9], with −1/9 reached at x = 0; (0, ∞) → (0, ∞).', 'Answer: <b>(−∞, −1/9] ∪ (0, ∞)</b> (the 4 − x² picture turned upside down)']),
  TR('x² − 1', 'Exam', 'ℝ', [{t:'sq'}, {t:'add', k:-1}], 'x² − 1', '[−1, ∞)', 'Find the range of f(x) = x² − 1.', ['x² ∈ [0, ∞).', '− 1: [−1, ∞), with −1 at x = 0.', 'Answer: <b>[−1, ∞)</b>']),
  TR('|x| + 3', 'Exam', 'ℝ', [{t:'abs'}, {t:'add', k:3}], '|x| + 3', '[3, ∞)', 'Find the range of f(x) = |x| + 3.', ['|x| ∈ [0, ∞).', '+ 3: [3, ∞).', 'Answer: <b>[3, ∞)</b>']),
  TR('1/(x² + 4)', 'Exam', 'ℝ', [{t:'sq'}, {t:'add', k:4}, {t:'rec'}], '1/(x² + 4)', '(0, 1/4]', 'Find the range of f(x) = 1/(x² + 4).', ['x² + 4 ∈ [4, ∞).', 'Reciprocal: (0, 1/4].', 'Answer: <b>(0, 1/4]</b>']),
  TR('2 + 3 sin x', 'Exam', 'ℝ', [{t:'sin'}, {t:'mul', k:3}, {t:'add', k:2}], '2 + 3sin(x)', '[−1, 5]', 'Find the range of f(x) = 2 + 3 sin x.', ['sin x ∈ [−1, 1] ⇒ 3 sin x ∈ [−3, 3].', '+ 2: [−1, 5].', 'Answer: <b>[−1, 5]</b>']),
  TR('Price band ₹200–₹500 with 18% GST', 'Commerce', '[200, 500]', [{t:'mul', k:1.18}], '1.18p', '[236, 590]', 'Prices in a store lie in [200, 500] (₹). What range of bills does 18% GST give?', ['p ∈ [200, 500].', '× 1.18 (positive): [236, 590].', 'Answer: <b>[236, 590]</b>'], 'The tracker turns a price band into a bill band in one step. Shops use the same idea to print “₹236–₹590 incl. GST” on a rack.', 'p'),
  TR('10% off, then 18% GST', 'Commerce', '[1000, 5000)', [{t:'mul', k:0.9}, {t:'mul', k:1.18}], '1.062p', '[1062, 5310)', 'Bills in the slab [1000, 5000) get 10% off and then 18% GST. Find the range of final bills.', ['× 0.9: [900, 4500).', '× 1.18: [1062, 5310).', 'Answer: <b>[1062, 5310)</b> (the open end stays open)'],
    'Brackets ride along: ₹5,000 was not in the slab, so ₹5,310 is not a possible bill from it.', 'p'),
  TR('Salary band + 10% raise + ₹2,000', 'Commerce', '[30000, 45000]', [{t:'mul', k:1.1}, {t:'add', k:2000}], '1.1s + 2000', '[35000, 51500]', 'A salary band is [30000, 45000] (₹ a month). Everyone gets a 10% raise and then a ₹2,000 allowance. Find the new band.', ['× 1.1: [33000, 49500].', '+ 2000: [35000, 51500].', 'Answer: <b>[35000, 51500]</b>'], 'HR teams track pay bands exactly like this when they plan increments.', 's'),
  TR('Average fixed cost 600/q, q from 10 to 60', 'Commerce', '[10, 60]', [{t:'rec'}, {t:'mul', k:600}], '600/q', '[10, 60]', 'Fixed cost ₹600; output q ∈ [10, 60]. Find the range of the average fixed cost 600/q.', ['1/q: swap the ends: [1/60, 1/10].', '× 600: [10, 60].', 'Answer: <b>[10, 60]</b> (₹60 a unit at 10 units, ₹10 at 60)'], 'Spreading a fixed cost over more units lowers the cost per unit: a reciprocal flips the interval.', 'q'),
  TR('Deviation from budget |x − 100|', 'Commerce', '[80, 130]', [{t:'add', k:-100}, {t:'abs'}], '|x − 100|', '[0, 30]', 'Budgeted sales 100 units; actual sales x lie in [80, 130]. Find the range of the absolute deviation |x − 100|.', ['x − 100 ∈ [−20, 30].', 'This contains 0, so |…| starts at 0; the larger end is 30.', 'Answer: <b>[0, 30]</b>'], 'Variance analysis in cost accounting looks at deviations from budget; their size is |actual − budget|.'),
  TR('Markup 25% + ₹50 packing', 'Commerce', '[400, 800]', [{t:'mul', k:1.25}, {t:'add', k:50}], '1.25c + 50', '[550, 1050]', 'Cost prices c lie in [400, 800] (₹). Selling price = 1.25c + 50. Find the range of selling prices.', ['× 1.25: [500, 1000].', '+ 50: [550, 1050].', 'Answer: <b>[550, 1050]</b>'], 'A pricing rule is a function; tracking shows the whole price list in two lines.', 'c')];
RF.track = () => `
<section class="panel">${secHead('track', 'If x appears only once in the formula, follow its interval through each operation, in order.')}
 ${bigIdea('<b>+ k</b> shifts both ends · <b>× k &gt; 0</b> stretches · <b>× k &lt; 0</b> flips and swaps the ends · <b>square or |…|</b> of an interval containing 0 starts at 0 · <b>√</b> keeps only the part ≥ 0 · <b>reciprocal</b> swaps the ends and turns ∞ into an unreached 0 (a set on <b>both sides of 0</b>: split it at 0 and flip each piece) · <b>sin</b> lands in [−1, 1]. Brackets ride along.')}
 ${player('tr', 'the interval rides the belt')}
 ${sceneBox('tr', '<div id="trFG"></div>')}
 ${xbox('tr', {items:TR_ITEMS, gen:() => drillNext('track'), load:it => playLoop('tr', 1.4 * (it.d.ops.length + 1), t => trScene('tr', it, t), 1)})}
</section>
<section class="panel"><h3>Build your own belt</h3>
 <p class="note">Start: <select id="bStart"><option value="ℝ">ℝ</option><option value="(0, ∞)">(0, ∞)</option><option value="[0, ∞)">[0, ∞)</option><option value="c">[a, b]</option></select> <span id="bAB"><input id="bA" type="number" value="-2" style="width:64px"> to <input id="bB" type="number" value="3" style="width:64px"></span></p>
 <p class="note">Add a step: <button class="btn small" data-bop="add">+ k</button> <button class="btn small" data-bop="mul">× k</button> <button class="btn small" data-bop="sq">square</button> <button class="btn small" data-bop="abs">| … |</button> <button class="btn small" data-bop="sqrt">√ …</button> <button class="btn small" data-bop="rec">1 / …</button> <button class="btn small" data-bop="sin">sin …</button> k = <input id="bK" type="number" value="2" style="width:64px"> <button class="btn small" id="bUndo">Undo</button></p>
 <div id="myBG"></div><p class="note" id="myBR"></p></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Price bands through a pricing rule', 'Cost band [400, 800] → selling price 1.25c + 50 → [550, 1050]. One line of tracking gives the whole price list.')}
 ${bizCard('Taxes and discounts on a slab', 'A slab [1000, 5000) after 10% off and 18% GST becomes [1062, 5310): the open end stays open.')}
 ${bizCard('Reciprocals flip the order', 'Average fixed cost 600/q: more units, lower cost per unit. The interval [10, 60] of outputs becomes [10, 60] of costs, with the ends swapped.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'x ∈ [−2, 3]. Then x² ∈', opts:['[0, 9]', '[4, 9]', '[−4, 9]', '[0, 3]'], a:0, why:'The interval contains 0, so the square starts at 0.'})}
 ${tryM({q:'x ∈ (1, 4]. Then −2x ∈', opts:['[−8, −2)', '(−2, −8]', '(−8, −2]', '[−2, 8)'], a:0, why:'Multiply by −2 and swap the ends; brackets travel with their numbers.'})}
 ${drillBox('track')}
 ${traps(['Squaring [−2, 3] gives [0, 9], not [4, 9].', 'Multiplying by a negative swaps the ends and their brackets.', 'Tracking only works when x appears once; for (x + 1)/(x − 2) use Section 8.', 'Never flip a set that has values on both sides of 0 in one go: 4 − x² ∈ (−∞, 0) ∪ (0, 4] gives (−∞, 0) ∪ [1/4, ∞), not ℝ − {0}.'])}</section>`;
AF.track = () => {
  let ops = [];
  const draw = () => { const sv = $('#bStart').value; $('#bAB').style.display = sv === 'c' ? '' : 'none';
    const a = +$('#bA').value, b = +$('#bB').value, start = sv === 'c' ? fmtSet([Iv(Math.min(a, b), Math.max(a, b), true, true)]) : sv;
    const run = beltRun({start, ops, v:'x'});
    $('#myBG').innerHTML = `<div class="belt">${run.map((s, i) => (i ? `<div class="op on"><b>➜ ${s.lab}</b><br>${s.why}${s.warn ? `<br><span style="color:#d9534f">${s.warn}</span>` : ''}</div>` : '') + `<div class="st on"><div class="e">${s.e}</div><div>∈ <span class="s">${fmtSet(s.S)}</span></div></div>`).join('')}</div>`;
    $('#myBR').innerHTML = ops.length ? `Range of f(x) = <b class="mono">${run[run.length - 1].e}</b> on ${start} is <b class="mono">${fmtSet(run[run.length - 1].S)}</b>.` : 'Add a step to start the belt.'; };
  $$('[data-bop]').forEach(b => b.onclick = () => { const t = b.dataset.bop, k = parseFloat($('#bK').value); if ((t === 'add' || t === 'mul') && !isFinite(k)) return; ops.push({t, k}); draw(); });
  $('#bUndo').onclick = () => { ops.pop(); draw(); }; ['bStart', 'bA', 'bB'].forEach(i => $('#' + i).addEventListener('input', draw));
  ops = [{t:'sq'}, {t:'add', k:2}, {t:'rec'}]; draw();
};

/* =========================================================================================
   8 · RANGE BY SOLVING FOR x (x appears more than once)
   d.xy = x written in terms of y (one solution), as printed in d.xyTxt; the test checks f(x(y)) = y
   ========================================================================================= */
const SV = (t, tag, d, dom, rng, q, steps, biz) => I(t, tag, d, {dom, rng}, q, steps, biz);
const SV_ITEMS = () => [
  SV('(x + 1)/(x − 2)', 'Book', {fx:'(x + 1)/(x − 2)', xy:'(2y + 1)/(y − 1)', xyTxt:'x = (2y + 1)/(y − 1)', win:{x0:-6, x1:9, y0:-6, y1:7}, asym:{x:[2], y:[1]}}, 'ℝ − {2}', 'ℝ − {1}', 'Find the range of f(x) = (x + 1)/(x − 2).',
    ['Write y = (x + 1)/(x − 2) and multiply out: y(x − 2) = x + 1.', 'Collect x: xy − x = 2y + 1 ⇒ x(y − 1) = 2y + 1.', 'x = (2y + 1)/(y − 1): it exists unless y = 1.', 'Domain check: x = 2 would need 2(y − 1) = 2y + 1, i.e. −2 = 1: impossible, so every x found is allowed.', 'Shortcut for (ax + b)/(cx + d): range ℝ − {a/c} = ℝ − {1}.', 'Answer: <b>ℝ − {1}</b>']),
  SV('(x − 1)/(x + 2)', 'Exam', {fx:'(x − 1)/(x + 2)', xy:'(1 + 2y)/(1 − y)', xyTxt:'x = (1 + 2y)/(1 − y)', win:{x0:-9, x1:6, y0:-6, y1:7}, asym:{x:[-2], y:[1]}}, 'ℝ − {−2}', 'ℝ − {1}', 'Find the range of f(x) = (x − 1)/(x + 2).',
    ['y(x + 2) = x − 1 ⇒ x(y − 1) = −1 − 2y.', 'x = (1 + 2y)/(1 − y): needs y ≠ 1.', 'Answer: <b>ℝ − {1}</b> (shortcut a/c = 1/1)']),
  SV('(2x + 3)/(x − 1)', 'Exam', {fx:'(2x + 3)/(x − 1)', xy:'(y + 3)/(y − 2)', xyTxt:'x = (y + 3)/(y − 2)', win:{x0:-6, x1:8, y0:-6, y1:10}, asym:{x:[1], y:[2]}}, 'ℝ − {1}', 'ℝ − {2}', 'Find the range of f(x) = (2x + 3)/(x − 1).',
    ['y(x − 1) = 2x + 3 ⇒ x(y − 2) = y + 3.', 'x = (y + 3)/(y − 2): needs y ≠ 2.', 'Answer: <b>ℝ − {2}</b>']),
  SV('(x − 3)/(2x + 1) (the formula)', 'Commerce', {fx:'(x − 3)/(2x + 1)', xy:'(y + 3)/(1 − 2y)', xyTxt:'x = (y + 3)/(1 − 2y)', win:{x0:-6, x1:6, y0:-5, y1:5}, asym:{x:[-0.5], y:[0.5]}}, 'ℝ − {−1/2}', 'ℝ − {1/2}', 'Find the range of R(x) = (x − 3)/(2x + 1) as a formula (all real x except −1/2).',
    ['y(2x + 1) = x − 3 ⇒ 2xy − x = −3 − y ⇒ x(2y − 1) = −(y + 3).', 'x = (y + 3)/(1 − 2y): needs y ≠ 1/2.', 'Answer: <b>ℝ − {1/2}</b>'],
    'Read with a business domain (x ≥ 0), the same formula has range [−3, 1/2): the ratio approaches 50% and never gets there (Section 6). The excluded y is the ceiling.'),
  SV('(3x − 2)/(x + 4)', 'Exam', {fx:'(3x − 2)/(x + 4)', xy:'(4y + 2)/(3 − y)', xyTxt:'x = (4y + 2)/(3 − y)', win:{x0:-14, x1:8, y0:-8, y1:14}, asym:{x:[-4], y:[3]}}, 'ℝ − {−4}', 'ℝ − {3}', 'Find the range of f(x) = (3x − 2)/(x + 4).',
    ['y(x + 4) = 3x − 2 ⇒ x(y − 3) = −2 − 4y.', 'x = (4y + 2)/(3 − y): needs y ≠ 3.', 'Answer: <b>ℝ − {3}</b>']),
  SV('1/(x − 3)', 'Book', {fx:'1/(x − 3)', xy:'3 + 1/y', xyTxt:'x = 3 + 1/y', win:{x0:-2, x1:8, y0:-5, y1:5}, asym:{x:[3], y:[0]}}, 'ℝ − {3}', 'ℝ − {0}', 'Find the range of f(x) = 1/(x − 3).',
    ['y = 1/(x − 3) ⇒ x − 3 = 1/y.', 'x = 3 + 1/y: needs y ≠ 0.', 'Answer: <b>ℝ − {0}</b> (a fraction with top 1 is never 0)']),
  SV('x²/(1 + x²) (NCERT Misc Q6)', 'Book', {fx:'x²/(1 + x²)', xy:'√(y/(1 − y))', xyTxt:'x = ±√(y/(1 − y))', win:{x0:-6, x1:6, y0:-0.5, y1:1.5}, asym:{y:[1]}}, 'ℝ', '[0, 1)', 'Find the range of f = {(x, x²/(1 + x²)) : x ∈ ℝ}.',
    ['y(1 + x²) = x² ⇒ x²(1 − y) = y ⇒ x² = y/(1 − y).', 'x is real only if y/(1 − y) ≥ 0 (and y ≠ 1): 0 ≤ y &lt; 1.', 'Answer: <b>[0, 1)</b>']),
  SV('1/(4 − x²) (school test)', 'Exam', {fx:'1/(4 − x²)', xy:'√(4 − 1/y)', xyTxt:'x = ±√(4 − 1/y)', win:{x0:-5, x1:5, y0:-3, y1:3}, asym:{x:[-2, 2], y:[0]}}, 'ℝ − {−2, 2}', '(−∞, 0) ∪ [1/4, ∞)', 'Find the domain and range of f(x) = 1/(4 − x²).',
    ['Domain: 4 − x² ≠ 0 ⇒ (2 − x)(2 + x) ≠ 0 ⇒ x ≠ ±2.', 'Write y = 1/(4 − x²). The top is 1, so y ≠ 0.', 'Flip both sides: 4 − x² = 1/y ⇒ x² = 4 − 1/y.', 'x is real only when x² ≥ 0: 4 − 1/y ≥ 0.', 'Multiply by y² (always positive, so the sign stays; multiplying by y could flip it): 4y² − y ≥ 0 ⇒ y(4y − 1) ≥ 0.', 'Roots 0 and 1/4; “≥ 0” holds outside the roots: y ≤ 0 or y ≥ 1/4. Remove y = 0.', 'Check: y = 1/4 gives x = 0 ✓; y = −1 gives x = ±√5 ✓; y = 1/8 gives x² = −4: no real x ✓.', 'Answer: <b>domain ℝ − {−2, 2}; range (−∞, 0) ∪ [1/4, ∞)</b>']),
  SV('1/(x² − 9)', 'Exam', {fx:'1/(x² − 9)', xy:'√(9 + 1/y)', xyTxt:'x = ±√(9 + 1/y)', win:{x0:-7, x1:7, y0:-1, y1:1}, asym:{x:[-3, 3], y:[0]}}, 'ℝ − {−3, 3}', '(−∞, −1/9] ∪ (0, ∞)', 'Find the domain and range of f(x) = 1/(x² − 9).',
    ['Domain: x² − 9 ≠ 0 ⇒ x ≠ ±3.', 'y = 1/(x² − 9): y ≠ 0, and x² − 9 = 1/y ⇒ x² = 9 + 1/y.', 'Need 9 + 1/y ≥ 0. Multiply by y²: 9y² + y ≥ 0 ⇒ y(9y + 1) ≥ 0 ⇒ y ≤ −1/9 or y ≥ 0.', 'Remove y = 0. Check: y = −1/9 gives x = 0 ✓.', 'Answer: <b>domain ℝ − {−3, 3}; range (−∞, −1/9] ∪ (0, ∞)</b>']),
  SV('x²/(x² − 4)', 'Exam', {fx:'x²/(x² − 4)', xy:'√(4y/(y − 1))', xyTxt:'x = ±√(4y/(y − 1))', win:{x0:-6, x1:6, y0:-4, y1:5}, asym:{x:[-2, 2], y:[1]}}, 'ℝ − {−2, 2}', '(−∞, 0] ∪ (1, ∞)', 'Find the domain and range of f(x) = x²/(x² − 4).',
    ['Domain: x ≠ ±2.', 'y(x² − 4) = x² ⇒ x²(y − 1) = 4y ⇒ x² = 4y/(y − 1), so y ≠ 1.', 'Need 4y/(y − 1) ≥ 0: the signs of y and y − 1 must agree (or y = 0): y ≤ 0 or y &gt; 1.', 'x = ±2 would need 4y = 4(y − 1): impossible, so every x found is allowed. y = 0 at x = 0 ✓.', 'Answer: <b>domain ℝ − {−2, 2}; range (−∞, 0] ∪ (1, ∞)</b>']),
  SV('(x² − x + 1)/(x² + x + 1) (JEE)', 'Exam', {fx:'(x² − x + 1)/(x² + x + 1)', win:{x0:-6, x1:6, y0:-0.5, y1:3.5}}, 'ℝ', '[1/3, 3]', 'Find the range of f(x) = (x² − x + 1)/(x² + x + 1).',
    ['y(x² + x + 1) = x² − x + 1 ⇒ (y − 1)x² + (y + 1)x + (y − 1) = 0.', 'y = 1 gives x = 0 ✓.', 'For y ≠ 1, a real x needs discriminant ≥ 0: (y + 1)² − 4(y − 1)² ≥ 0.', '(y + 1 − 2y + 2)(y + 1 + 2y − 2) ≥ 0 ⇒ (3 − y)(3y − 1) ≥ 0 ⇒ 1/3 ≤ y ≤ 3.', 'Answer: <b>[1/3, 3]</b> (3 at x = −1, 1/3 at x = 1)']),
  SV('(x² − 9)/(x − 3)', 'Exam', {fx:'(x² − 9)/(x − 3)', xy:'y − 3', xyTxt:'x = y − 3', win:{x0:-6, x1:7, y0:-4, y1:11}}, 'ℝ − {3}', 'ℝ − {6}', 'Find the domain and range of f(x) = (x² − 9)/(x − 3).',
    ['Domain: x ≠ 3.', 'For x ≠ 3, f(x) = x + 3; y = x + 3 ⇒ x = y − 3.', 'x ≠ 3 ⇒ y ≠ 6.', 'Answer: <b>domain ℝ − {3}, range ℝ − {6}</b>']),
  SV('Profit margin (p − 60)/p for p ≥ 60', 'Commerce', {v:'p', fx:'(p − 60)/p', dom:'[60, ∞)', xy:'60/(1 − y)', xyTxt:'p = 60/(1 − y)', win:{x0:0, x1:400, y0:-0.2, y1:1.2}, asym:{y:[1]}}, '[60, ∞)', '[0, 1)', 'A product costs ₹60. At a price p ≥ 60 the profit margin is m(p) = (p − 60)/p. Find the range of m.',
    ['y = (p − 60)/p ⇒ yp = p − 60 ⇒ p(1 − y) = 60 ⇒ p = 60/(1 − y), so y ≠ 1.', 'p ≥ 60 ⇒ 60/(1 − y) ≥ 60 ⇒ 0 ≤ y &lt; 1.', 'Answer: <b>[0, 1)</b>: from 0% at p = 60 towards (never) 100%'],
    'A margin of 100% would mean the cost is 0. However high the price, the margin only approaches 100%: an excluded output again acts as a ceiling.'),
  SV('Efficiency 2q/(q + 5), q ≥ 0', 'Commerce', {v:'q', fx:'2q/(q + 5)', dom:'[0, ∞)', xy:'5y/(2 − y)', xyTxt:'q = 5y/(2 − y)', win:{x0:-2, x1:80, y0:-0.3, y1:2.4}, asym:{y:[2]}}, '[0, ∞)', '[0, 2)', 'Output per worker-hour E(q) = 2q/(q + 5) after q hours of training. Find the range for q ≥ 0.',
    ['y(q + 5) = 2q ⇒ q(2 − y) = 5y ⇒ q = 5y/(2 − y), y ≠ 2.', 'q ≥ 0 ⇒ 5y/(2 − y) ≥ 0 ⇒ 0 ≤ y &lt; 2.', 'Answer: <b>[0, 2)</b>'], 'A learning curve: training raises output towards 2 units an hour, with smaller gains each time, and never past 2.')];
const svMsg = it => t => { const d = it.d, w = autoWin(d, fnOf(d)), y = w.y0 + t * (w.y1 - w.y0); if (!d.xy) return `y = ${fmt(y, 2)}: solve the quadratic in x (see the steps).`;
  const x = fnOf({v:'y', fx:d.xy})(y), D = it.res.dom ? S_(it.res.dom) : ALL(), ok = isFinite(x) && inS(D, x);
  return `y = ${fmt(y, 2)}: ${d.xyTxt.split('=')[0]}= ${d.xyTxt.split('=').slice(1).join('=')} = ${isFinite(x) ? fmt(x, 3) : '<b style="color:#d9534f">no real value</b>'} ${isFinite(x) ? (ok ? '<b style="color:var(--a3)">(in the domain ✓)</b>' : '<b style="color:#d9534f">(outside the domain)</b>') : ''}`; };
RF.solve = () => `
<section class="panel">${secHead('solve', 'When x appears more than once, turn the question round: write y = f(x), make x the subject, and ask for which y it exists.')}
 ${bigIdea('y is in the range ⇔ the equation f(x) = y has a solution x <b>in the domain</b>. For (ax + b)/(cx + d) the answer is always <b>ℝ − {a/c}</b> (when ad − bc ≠ 0). For a quadratic in x, use the discriminant ≥ 0.')}
 ${player('sv', 'for each height y, find x from the formula')}
 ${sceneBox('sv')}
 ${xbox('sv', {items:SV_ITEMS, gen:() => drillNext('solve'), load:it => playLoop('sv', 6, t => gScene('sv', it, t, 'hline', {msg:svMsg(it)}), 0.8)})}
</section>
<section class="panel"><h3>Tool playground: (ax + b)/(cx + d)</h3>
 <p class="note">a <input id="ma" type="number" value="1" style="width:56px"> b <input id="mb" type="number" value="1" style="width:56px"> c <input id="mc" type="number" value="1" style="width:56px"> d <input id="md" type="number" value="-2" style="width:56px"></p>
 <div class="scene"><div id="mobG"></div><div><ol class="steps" id="mobS"></ol><p class="note" id="mobO"></p></div></div></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('The ceiling in a ratio', 'Profit margin (p − 60)/p and the ratio (x − 3)/(2x + 1) both exclude one output. In business that value is a ceiling: 100% margin, 50% return on capital, approached and never reached.')}
 ${bizCard('Learning curves', 'E(q) = 2q/(q + 5) climbs towards 2 units an hour. Solving for q shows how much training a target needs: E = 1.5 needs q = 15 hours.')}
 ${bizCard('Inverse demand', 'Solving p = f(q) for q gives the quantity that sells at each price: the same move turns a demand curve into its inverse (Section 13).')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Range of (2x + 1)/(x − 3)', opts:['ℝ − {2}', 'ℝ − {3}', 'ℝ − {−1/2}', 'ℝ'], a:0, why:'a/c = 2/1.'})}
 ${tryM({q:'Range of 1/(4 − x²)', opts:['(−∞, 0) ∪ [1/4, ∞)', 'ℝ − {0}', '[1/4, ∞)', 'ℝ − {−2, 2}'], a:0, why:'Between ±2 the values are ≥ 1/4 (1/4 at x = 0); outside ±2 they are negative. Nothing in [0, 1/4) is reached; ℝ − {−2, 2} is the domain.'})}
 ${tryM({q:'Which tool fits (2x + 1)/(x − 3) best?', opts:['Solve for x', 'Track the interval', 'List the outputs', 'Complete the square'], a:0, why:'x appears twice, so tracking breaks down.'})}
 ${drillBox('solve')}
 ${traps(['The excluded output is a/c, not −d/c (that is the excluded input).', 'After solving, check that the x you found is in the domain.', 'x² = y/(1 − y) needs the right side ≥ 0, not just y ≠ 1.', '1/(4 − x²): the range is (−∞, 0) ∪ [1/4, ∞), not ℝ − {0} (misses the gap) and not [1/4, ∞) (forgets |x| &gt; 2).', 'Solving 4 − 1/y ≥ 0: multiply by y², never by y (y may be negative).'])}</section>`;
AF.solve = () => {
  const run = () => {
    const a = +$('#ma').value, b = +$('#mb').value, c = +$('#mc').value, d = +$('#md').value, st = [];
    const L = (p, q, v) => pp([p, q], v), fx = `(${L(a, b, 'x')})/(${L(c, d, 'x')})`; let D, Rg;
    if (c === 0 && d === 0){ $('#mobS').innerHTML = '<li>The bottom is 0 for every x: not a function.</li>'; $('#mobO').textContent = ''; $('#mobG').innerHTML = ''; return; }
    if (c === 0){ D = 'ℝ'; st.push(`c = 0: f(x) = ${fx} is a straight line, domain ℝ.`); Rg = a === 0 ? `{${fv(b / d)}}` : 'ℝ'; st.push(a === 0 ? 'a = 0 too: f is constant.' : 'A slanting line takes every value.'); }
    else { const x0 = -d / c; D = `ℝ − {${fv(x0)}}`; st.push(`<b>Domain</b>: ${L(c, d, 'x')} ≠ 0 ⇒ x ≠ ${fv(x0)}.`);
      if (a * d - b * c === 0){ Rg = `{${fv(a / c)}}`; st.push(`ad − bc = 0: the top is a multiple of the bottom, so f(x) = ${fv(a / c)} for every allowed x.`); }
      else { st.push(`y(${L(c, d, 'x')}) = ${L(a, b, 'x')}.`); st.push(`x(${L(c, -a, 'y')}) = ${L(-d, b, 'y')}.`); st.push(`x = (${L(-d, b, 'y')})/(${L(c, -a, 'y')}): exists unless y = ${fv(a / c)}.`); Rg = `ℝ − {${fv(a / c)}}`; st.push(`Shortcut: ℝ − {a/c} = ${Rg} ✓`); } }
    $('#mobS').innerHTML = st.map(s => `<li>${s}</li>`).join(''); $('#mobO').innerHTML = `f(x) = ${fx} · domain <b>${D}</b> · range <b>${Rg}</b>`;
    gScene('mob', {t:fx, d:{fx:`(${a}x + ${b})/(${c}x + ${d})`.replace(/\+ -/g, '− '), win:{x0:-8, x1:8, y0:-8, y1:8}, asym:c ? {x:[-d / c], y:a * d - b * c ? [a / c] : []} : {}}, res:{dom:D, rng:Rg}}, 1, 'show');
  };
  ['ma', 'mb', 'mc', 'md'].forEach(i => $('#' + i).addEventListener('input', run)); run();
};

/* =========================================================================================
   9 · QUADRATICS: COMPLETE THE SQUARE
   d = {fx, q:[a, b, c], dom?}; res.rng; the vertex is drawn
   ========================================================================================= */
const QD = (t, tag, v, q, dom, rng, qq, steps, biz, win) => { const [a, b, c] = q; return I(t, tag, {v, fx:pp(q, v), q, dom:dom === 'ℝ' ? undefined : dom, win}, {dom, rng}, qq, steps, biz); };
const QD_ITEMS = () => [
  QD('x² − 4x + 7', 'Exam', 'x', [1, -4, 7], 'ℝ', '[3, ∞)', 'Find the range of f(x) = x² − 4x + 7.', ['Vertex x = −b/2a = 4/2 = 2.', 'k = f(2) = 4 − 8 + 7 = 3, so f(x) = (x − 2)² + 3.', 'a = 1 &gt; 0: the U opens upwards; 3 is the lowest value.', 'Answer: <b>[3, ∞)</b>']),
  QD('x² − 6x + 11', 'Exam', 'x', [1, -6, 11], 'ℝ', '[2, ∞)', 'Find the range of f(x) = x² − 6x + 11.', ['Vertex x = 3; f(3) = 9 − 18 + 11 = 2.', 'f(x) = (x − 3)² + 2, a &gt; 0.', 'Answer: <b>[2, ∞)</b>']),
  QD('−x² + 2x + 3', 'Exam', 'x', [-1, 2, 3], 'ℝ', '(−∞, 4]', 'Find the range of f(x) = −x² + 2x + 3.', ['Vertex x = −2/(−2) = 1; f(1) = −1 + 2 + 3 = 4.', 'f(x) = −(x − 1)² + 4; a &lt; 0: 4 is the highest value.', 'Answer: <b>(−∞, 4]</b>']),
  QD('2x² + 8x + 3', 'Exam', 'x', [2, 8, 3], 'ℝ', '[−5, ∞)', 'Find the range of f(x) = 2x² + 8x + 3.', ['Vertex x = −8/4 = −2; f(−2) = 8 − 16 + 3 = −5.', 'f(x) = 2(x + 2)² − 5, a &gt; 0.', 'Answer: <b>[−5, ∞)</b>']),
  QD('x² on [−2, 1]', 'Exam', 'x', [1, 0, 0], '[−2, 1]', '[0, 4]', 'Find the range of f(x) = x², x ∈ [−2, 1].', ['Vertex x = 0 is inside [−2, 1]: lowest value f(0) = 0.', 'Ends: f(−2) = 4, f(1) = 1: highest 4.', 'Answer: <b>[0, 4]</b>']),
  QD('x² − 2x on [2, 5] (vertex outside)', 'Exam', 'x', [1, -2, 0], '[2, 5]', '[0, 15]', 'Find the range of f(x) = x² − 2x, x ∈ [2, 5].', ['Vertex x = 1 is outside [2, 5]: only the ends matter.', 'f(2) = 0, f(5) = 15; f rises on [2, 5].', 'Answer: <b>[0, 15]</b>']),
  QD('−x² + 4x on [0, 5]', 'Exam', 'x', [-1, 4, 0], '[0, 5]', '[−5, 4]', 'Find the range of f(x) = −x² + 4x, x ∈ [0, 5].', ['Vertex x = 2 is inside: f(2) = 4 (the highest).', 'Ends: f(0) = 0, f(5) = −5 (the lowest).', 'Answer: <b>[−5, 4]</b>']),
  QD('Stone: h(t) = 30t − 5t²', 'Book', 't', [-5, 30, 0], '[0, 6]', '[0, 45]', 'A stone thrown up from the ground has height h(t) = 30t − 5t² m until it lands. Find the sensible domain and the range.', ['It lands when 5t(6 − t) = 0: t = 0 or 6, so the domain is [0, 6].', 'h = −5(t − 3)² + 45: highest 45 m at t = 3.', 'Lowest 0 at t = 0 and t = 6.', 'Answer: <b>domain [0, 6], range [0, 45]</b>']),
  QD('Profit P(q) = −2q² + 80q − 300', 'Commerce', 'q', [-2, 80, -300], 'ℝ', '(−∞, 500]', 'Profit P(q) = −2q² + 80q − 300 (₹ hundred). What is the highest profit, and the range of P as a formula?', ['Vertex q = −80/(−4) = 20.', 'P(20) = −800 + 1,600 − 300 = 500.', 'P(q) = −2(q − 20)² + 500, a &lt; 0.', 'Answer: <b>(−∞, 500]</b>: the best is ₹50,000 at 20 units'],
    'Completing the square is the Class 11 way to find the best output; Class 12 gets the same q = 20 from P′(q) = 0 (MR = MC).'),
  QD('Profit on capacity [0, 40]', 'Commerce', 'q', [-2, 80, -300], '[0, 40]', '[−300, 500]', 'The same profit with output limited to [0, 40] units. Find the range.', ['Vertex q = 20 is inside [0, 40]: highest 500.', 'Ends: P(0) = −300 (fixed costs, no sales), P(40) = −300.', 'Answer: <b>[−300, 500]</b>'], 'Between the two break-even outputs (5 and 35 units) the firm makes a profit; outside them it makes a loss.'),
  QD('Cost C(q) = q² − 20q + 150', 'Commerce', 'q', [1, -20, 150], 'ℝ', '[50, ∞)', 'A per-batch cost is C(q) = q² − 20q + 150. Find its lowest value.', ['Vertex q = 10; C(10) = 100 − 200 + 150 = 50.', 'C(q) = (q − 10)² + 50, a &gt; 0.', 'Answer: <b>[50, ∞)</b>: the cheapest batch size is 10'], 'U-shaped cost curves (economies, then diseconomies of scale) have a lowest point: the efficient scale.'),
  QD('Revenue 100q − 2q² on [0, 50]', 'Commerce', 'q', [-2, 100, 0], '[0, 50]', '[0, 1250]', 'R(q) = 100q − 2q² on [0, 50]. Find the range.', ['Vertex q = 25; R(25) = 2,500 − 1,250 = 1,250.', 'Ends: R(0) = R(50) = 0.', 'Answer: <b>[0, 1250]</b>'], 'Revenue peaks halfway along a straight-line demand curve.')];
const qdExtra = it => (P, w, t) => { const [a, b, c] = it.d.q, h = -b / (2 * a), k = c - b * b / (4 * a); if (t < 0.999) return '';
  return `<line x1="${P.X(h)}" x2="${P.X(h)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:var(--a2);stroke-dasharray:3 4"/>` + dotS(P, w, h, k, 'var(--a2)', false, 6.5) +
    (inW(w, h, k) ? `<text x="${P.X(h) + 9}" y="${P.Y(k) + (a > 0 ? 18 : -10)}" style="fill:var(--a2);font-weight:700;font-size:12px">vertex (${fv(+h.toFixed(4))}, ${fv(+k.toFixed(4))})</text>` : ''); };
const qdMsg = it => t => { const [a, b, c] = it.d.q, h = -b / (2 * a), k = c - b * b / (4 * a), v = it.d.v;
  return t < 0.999 ? 'The pen draws the parabola…' : `${pp(it.d.q, v)} = ${a === 1 ? '' : a === -1 ? '−' : fv(a)}(${v} ${h >= 0 ? '−' : '+'} ${fv(Math.abs(h))})² ${k >= 0 ? '+' : '−'} ${fv(Math.abs(k))}: vertex at ${v} = ${fv(h)}, value ${fv(k)}. ${it.d.dom ? `Domain ${it.d.dom}: vertex ${inS(S_(it.d.dom), h) ? 'inside' : 'outside'}.` : a > 0 ? 'a &gt; 0: lowest point.' : 'a &lt; 0: highest point.'}`; };
RF.quad = () => `
<section class="panel">${secHead('quad', 'Every quadratic is a parabola. Its lowest (or highest) point, the vertex, decides the range.')}
 ${bigIdea('ax² + bx + c = a(x − h)² + k with <b>h = −b/2a</b> and <b>k = f(h)</b>. a &gt; 0: range [k, ∞). a &lt; 0: (−∞, k]. On a <b>restricted domain</b> [p, q]: compare f(p), f(q), and f(h) if h is inside.')}
 ${player('qd', 'the pen draws the parabola, then marks the vertex')}
 ${sceneBox('qd')}
 ${xbox('qd', {items:QD_ITEMS, gen:() => drillNext('quad'), load:it => playLoop('qd', 5, t => gScene('qd', it, t, 'trace', {extra:qdExtra(it), msg:qdMsg(it)}), 1)})}
</section>
<section class="panel"><h3>Tool playground</h3>
 <p class="note">a <input id="qa" type="range" min="-3" max="3" step="0.5" value="1"> <b id="qaV"></b> · b <input id="qb" type="range" min="-8" max="8" step="1" value="-4"> <b id="qbV"></b> · c <input id="qc" type="range" min="-8" max="8" step="1" value="7"> <b id="qcV"></b></p>
 <p class="note"><label><input type="checkbox" id="qr"> restrict the domain to [p, q]</label> p <input id="qp" type="number" value="-1" style="width:56px"> q <input id="qq" type="number" value="3" style="width:56px"></p>
 <div class="scene"><div id="qpG"></div><div><ol class="steps" id="qpS"></ol><p class="note" id="qpO"></p></div></div></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('The best output', 'Profit −2q² + 80q − 300 = −2(q − 20)² + 500: the vertex says “make 20 units, earn ₹50,000”. No calculus needed for a quadratic.')}
 ${bizCard('Efficient scale', 'A U-shaped cost curve has its lowest point at the vertex: the batch size with the lowest cost.')}
 ${bizCard('Capacity changes the answer', 'If capacity is below the vertex output, the best you can do is at the capacity end: always check whether the vertex is inside the domain.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Range of x² − 6x + 10', opts:['[1, ∞)', '[10, ∞)', '(−∞, 1]', '[3, ∞)'], a:0, why:'Vertex x = 3, f(3) = 1, a &gt; 0.'})}
 ${tryM({q:'Range of x² on [1, 3]', opts:['[1, 9]', '[0, 9]', '[1, 3]', '[0, 3]'], a:0, why:'The vertex 0 is outside [1, 3]; x² rises from 1 to 9.'})}
 ${drillBox('quad')}
 ${traps(['h = −b/2a: keep the sign of b.', 'a &lt; 0 gives a highest value: (−∞, k].', 'Restricted domain: the vertex counts only if it lies inside.'])}</section>`;
AF.quad = () => {
  const run = () => {
    let a = +$('#qa').value; if (a === 0){ a = 0.5; $('#qa').value = 0.5; } const b = +$('#qb').value, c = +$('#qc').value; $('#qaV').textContent = fv(a); $('#qbV').textContent = fv(b); $('#qcV').textContent = fv(c);
    const f = x => a * x * x + b * x + c, h = -b / (2 * a), k = f(h), rest = $('#qr').checked; let p = +$('#qp').value, q = +$('#qq').value; if (p > q) [p, q] = [q, p];
    const st = [`Vertex at x = −b/2a = ${fv(-b)}/${fv(2 * a)} = <b>${fv(h)}</b>.`, `k = f(${fv(h)}) = <b>${fv(+k.toFixed(4))}</b>.`]; let Rg;
    if (!rest){ st.push(a > 0 ? `a &gt; 0: the U opens upwards, so ${fv(+k.toFixed(4))} is the lowest output.` : `a &lt; 0: it opens downwards, so ${fv(+k.toFixed(4))} is the highest output.`); Rg = a > 0 ? [Iv(k, INF, true)] : [Iv(-INF, k, false, true)]; }
    else { const cand = [[p, f(p), 'left end'], [q, f(q), 'right end']], inside = h >= p && h <= q; if (inside) cand.push([h, k, 'vertex']);
      st.push(`Domain [${fv(p)}, ${fv(q)}]: the vertex is ${inside ? '<b>inside</b>, so it counts' : '<b>outside</b>, so only the ends matter'}.`);
      st.push('Candidates: ' + cand.map(([x, y, n]) => `${n} f(${fv(x)}) = ${fv(+y.toFixed(4))}`).join(', ') + '.'); const ys = cand.map(z => z[1]); Rg = [Iv(Math.min(...ys), Math.max(...ys), true, true)]; }
    $('#qpS').innerHTML = st.map(s => `<li>${s}</li>`).join(''); $('#qpO').innerHTML = `f(x) = ${pp([a, b, c])} · range <b>${fmtSet(Rg)}</b>`;
    const it = {t:'parabola', d:{fx:`${a}x² + ${b}x + ${c}`.replace(/\+ -/g, '− '), q:[a, b, c], v:'x', dom:rest ? fmtSet([Iv(p, q, true, true)]) : undefined, win:{x0:-6, x1:6, y0:a > 0 ? Math.min(k - 2, -2) : Math.min(k - 12, -4), y1:a > 0 ? Math.max(k + 12, 6) : Math.max(k + 2, 4)}}, res:{rng:fmtSet(Rg), dom:rest ? fmtSet([Iv(p, q, true, true)]) : 'ℝ'}};
    gScene('qp', it, 1, 'show', {extra:qdExtra(it), ghost:rest ? (x => a * x * x + b * x + c) : null});
  };
  ['qa', 'qb', 'qc', 'qr', 'qp', 'qq'].forEach(i => $('#' + i).addEventListener('input', run)); run();
};

/* =========================================================================================
   10 · STANDARD FUNCTIONS (book 7.1.3)
   ========================================================================================= */
const floorMarks = (a, b) => { const m = []; for (let n = Math.floor(a); n < b; n++){ m.push([n, n, false]); m.push([n + 1, n, true]); } return m; };
const ST = (t, show, d, dom, rng, shape, life, biz, tag = 'Book') => I(t, tag, d, {dom, rng}, `f(x) = ${show}. State its domain and range and describe its graph.`, [`Domain: ${dom}.`, `Range: ${rng}.`, `Graph: ${shape}`, `Answer: <b>domain ${dom}, range ${rng}</b>`], `${life} ${biz}`);
const ST_ITEMS = () => [
  ST('Constant f(x) = 2', '2', {fx:'2', win:{x0:-4, x1:4, y0:-3, y1:4}}, 'ℝ', '{2}', 'a horizontal line; degree 0.', 'Every input gives the same output.', 'A <b>fixed cost</b> (rent ₹2 lakh a month) is a constant function of output.'),
  ST('Identity f(x) = x', 'x', {fx:'x', win:{x0:-4, x1:4, y0:-4, y1:4}}, 'ℝ', 'ℝ', 'the 45° line through the origin.', 'Output = input: a mirror.', 'The <b>45° line</b> of the income–expenditure diagram (Class 12 Economics): where spending equals income.'),
  ST('Square f(x) = x²', 'x²', {fx:'x²', win:{x0:-3, x1:3, y0:-1, y1:9}}, 'ℝ', '[0, ∞)', 'a U-shaped parabola, lowest point (0, 0), symmetric about the y-axis (even).', 'Area of a square of side x.', 'Statistics squares deviations (variance, Class 11 Ch 10) so that losses and gains do not cancel.'),
  ST('Cube f(x) = x³', 'x³', {fx:'x³', win:{x0:-2.2, x1:2.2, y0:-9, y1:9}}, 'ℝ', 'ℝ', 'an S-shape through the origin (odd).', 'Volume of a cube of side x.', 'Doubling the side of a carton multiplies its volume by 8: material cost grows slower than capacity.'),
  ST('Reciprocal f(x) = 1/x', '1/x', {fx:'1/x', win:{x0:-5, x1:5, y0:-5, y1:5}, asym:{x:[0], y:[0]}}, 'ℝ − {0}', 'ℝ − {0}', 'a hyperbola: two branches in opposite quadrants that never touch the axes.', 'Time = distance ÷ speed.', 'A fixed budget: <b>units bought = 1,000/price</b>. Price up, quantity down, never zero.'),
  ST('Square root f(x) = √x', '√x', {fx:'√x', win:{x0:-1, x1:9, y0:-1, y1:4}}, '[0, ∞)', '[0, ∞)', 'half a parabola on its side, starting at (0, 0).', 'Side of a square from its area.', 'Diminishing returns: sales often grow like √(advertising spend). Each extra rupee adds less.'),
  ST('Modulus f(x) = |x|', '|x|', {fx:'|x|', win:{x0:-4, x1:4, y0:-1, y1:4}}, 'ℝ', '[0, ∞)', 'a V-shape with its corner at the origin (even).', 'Distance from 0, whichever side.', 'The size of a <b>variance from budget</b>, ignoring whether it is favourable or adverse.'),
  ST('Signum f(x) = sgn x', 'sgn x', {fx:'sgn(x)', win:{x0:-4, x1:4, y0:-2, y1:2}, marks:[[0, 0, false], [0, 1, true], [0, -1, true]], noEnds:true}, 'ℝ', '{−1, 0, 1}', 'three pieces: −1 for x &lt; 0, the point (0, 0), 1 for x &gt; 0. Also sgn x = |x|/x for x ≠ 0.', 'Only the sign of x matters.', 'A <b>profit/loss flag</b>: +1 profit, 0 break-even, −1 loss.'),
  ST('Greatest integer f(x) = [x]', '[x]', {fx:'[x]', win:{x0:-3, x1:3.5, y0:-3.5, y1:3.5}, marks:floorMarks(-3, 3), noEnds:true}, 'ℝ', 'ℤ', 'a staircase: filled dot at the left end of each step, open dot at the right; it jumps at every integer.', '[2.7] = 2, [−2.3] = −3.', '<b>Completed years</b> of service (gratuity) or age; number of full boxes packed from x items.'),
  ST('Exponential f(x) = 2ˣ', '2ˣ', {fx:'2ˣ', win:{x0:-4, x1:3.5, y0:-1, y1:10}}, 'ℝ', '(0, ∞)', 'through (0, 1), rising fast, never touching the x-axis. (The book prints the range as “R”: a slip; aˣ is always positive.)', 'Doubling.', '<b>Compound growth</b>: money at a fixed rate grows like aˣ (Class 11 Ch 13).'),
  ST('Decreasing exponential (1/2)ˣ', '(1/2)ˣ', {fx:'(1/2)ˣ', win:{x0:-3.5, x1:4, y0:-1, y1:10}}, 'ℝ', '(0, ∞)', 'through (0, 1), falling towards the x-axis (0 &lt; a &lt; 1).', 'Halving.', '<b>Written-down-value depreciation</b>: book value × (1 − rate)<sup>t</sup> falls like this and never reaches 0.'),
  ST('Logarithm f(x) = log₂x', 'log₂x', {fx:'log(x)/log(2)', win:{x0:-1, x1:9, y0:-4, y1:4}, asym:{x:[0]}}, '(0, ∞)', 'ℝ', 'through (1, 0); the mirror image of 2ˣ in y = x; only x &gt; 0.', 'The power you need.', '<b>Years to double</b>: log₂(target/start) years at 100% growth; any rate uses log too.'),
  ST('Sine f(x) = sin x', 'sin x', {fx:'sin(x)', win:{x0:-7, x1:7, y0:-1.8, y1:1.8}}, 'ℝ', '[−1, 1]', 'a wave between −1 and 1, period 2π (odd).', 'Tides, sound.', '<b>Seasonal sales</b> (umbrellas, ice cream) rise and fall with the year like a wave around a trend.')];
RF.standard = () => `
<section class="panel">${secHead('standard', 'The graphs you must recognise in two seconds, with their domain and range.')}
 ${bigIdea('Horizontal line → constant · 45° line → identity · U → x² · S → x³ · two branches → 1/x · half-parabola on its side → √x · V → |x| · three pieces → sgn · staircase → [x] · through (0, 1), hugging the x-axis → aˣ · through (1, 0), hugging the y-axis → log x · wave → sin x.')}
 ${player('st', 'the pen draws the graph; the domain and range bars fill in')}
 ${sceneBox('st')}
 ${xbox('st', {items:ST_ITEMS, label:'Standard functions', load:gLoad('st', 'trace', 4)})}
 ${table(['f(x)', 'Domain', 'Range'], [['c', 'ℝ', '{c}'], ['x, x³', 'ℝ', 'ℝ'], ['x², |x|', 'ℝ', '[0, ∞)'], ['1/x', 'ℝ − {0}', 'ℝ − {0}'], ['√x', '[0, ∞)', '[0, ∞)'], ['aˣ (a &gt; 0, a ≠ 1)', 'ℝ', '(0, ∞)'], ['logₐx', '(0, ∞)', 'ℝ'], ['[x]', 'ℝ', 'ℤ'], ['sgn x', 'ℝ', '{−1, 0, 1}'], ['sin x, cos x', 'ℝ', '[−1, 1]']])}
 <p class="note">A <b>polynomial</b> has whole-number powers only: x³ − x² + √2x + 3 is one (degree 3); x<sup>3/2</sup> + 2x + 1 is not. A <b>rational function</b> is polynomial ÷ polynomial; its domain is ℝ minus the zeros of the denominator.</p>
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Each shape is a business story', 'Constant = fixed cost · straight line = total cost · 1/x = units for a fixed budget · √x = diminishing returns · aˣ = compound growth · (1/2)ˣ = WDV depreciation · [x] = completed years · sgn = profit/loss flag · sin = seasons.')}
 ${bizCard('Exponential vs log', 'aˣ answers “how much after x years?”; log answers “how many years to reach this much?”. They undo each other (Section 13).')}
 ${bizCard('Step functions', 'Slab charges, completed years and full boxes are [x]-type functions: their range is a list of values, not an interval.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'[−2.5] =', opts:['−3', '−2', '2', '−2.5'], a:0, why:'The greatest integer ≤ −2.5: go left to −3.'})}
 ${tryM({q:'sgn(−7) + sgn(0) + sgn(4) =', opts:['0', '1', '−1', '−3'], a:0, why:'−1 + 0 + 1.'})}
 ${tryM({q:'Which graph passes through (1, 0) and exists only for x &gt; 0?', opts:['log x', '2ˣ', '√x', '1/x'], a:0, why:'log 1 = 0; log needs x &gt; 0.'})}
 ${drillBox('standard')}
 ${traps(['[−2.3] = −3, not −2.', 'Range of aˣ is (0, ∞): never 0, never negative (the book’s “R” is a slip).', 'x<sup>3/2</sup>, √x and 1/x are not polynomials.'])}</section>`;

/* =========================================================================================
   11 · TRANSFORMATIONS & EVEN / ODD
   d = {base, a, h, k, flip}: y = a·base(±(x − h)) + k; res.fx is the formula printed for the result
   ========================================================================================= */
const BASES = {'x²':'x²', '|x|':'|x|', '√x':'√x', 'x³':'x³', '1/x':'1/x', 'sin x':'sin(x)', '2ˣ':'2ˣ'};
const baseF = b => fnOf({fx:BASES[b]});
const tfF = (d, s = 1) => { const B = baseF(d.base), a = 1 + s * (d.a - 1), h = s * d.h, k = s * d.k; return x => { const u = d.flip && s >= 0.5 ? -(x - h) : x - h, y = B(u); return isFinite(y) ? a * y + k : NaN; }; };
const TF = (t, tag, d, fx, dom, rng, q, steps, biz) => I(t, tag, Object.assign({fx}, d), {fx, dom, rng}, q, steps, biz);
const TF_ITEMS = () => [
  TF('Book Ex 12: (x + 1)² = x² moved left 1', 'Book', {base:'x²', a:1, h:-1, k:0, win:{x0:-5, x1:4, y0:-1, y1:8}}, '(x + 1)²', 'ℝ', '[0, ∞)', 'Compare y = (x + 1)² with y = x².', ['Inside the bracket: x → x + 1 = x − (−1): h = −1.', 'Inside moves opposite to the sign: 1 unit <b>left</b>; vertex (−1, 0).', 'Answer: <b>x² shifted 1 unit left</b>; range still [0, ∞)']),
  TF('(x − 2)² + 1', 'Book', {base:'x²', a:1, h:2, k:1, win:{x0:-3, x1:6, y0:-1, y1:9}}, '(x − 2)² + 1', 'ℝ', '[1, ∞)', 'Describe y = (x − 2)² + 1 and give its range.', ['x − 2 inside: 2 units right.', '+ 1 outside: 1 unit up. Vertex (2, 1).', 'Answer: <b>right 2, up 1; range [1, ∞)</b>']),
  TF('−|x| + 3', 'Book', {base:'|x|', a:-1, h:0, k:3, win:{x0:-5, x1:5, y0:-3, y1:5}}, '−|x| + 3', 'ℝ', '(−∞, 3]', 'Describe y = −|x| + 3 and give its range.', ['The minus outside flips the V over the x-axis.', '+ 3 moves it up: corner at (0, 3), the highest point.', 'Answer: <b>range (−∞, 3]</b>']),
  TF('2√(x − 1)', 'Book', {base:'√x', a:2, h:1, k:0, win:{x0:-1, x1:9, y0:-1, y1:6.5}}, '2√(x − 1)', '[1, ∞)', '[0, ∞)', 'Describe y = 2√(x − 1); give its domain and range.', ['x − 1 inside: right 1, so the start moves to (1, 0): domain [1, ∞).', '× 2 outside: a vertical stretch; range stays [0, ∞).', 'Answer: <b>domain [1, ∞), range [0, ∞)</b>']),
  TF('1/(x + 2) − 1', 'Exam', {base:'1/x', a:1, h:-2, k:-1, win:{x0:-7, x1:3, y0:-5, y1:3}, asym:{x:[-2], y:[-1]}}, '1/(x + 2) − 1', 'ℝ − {−2}', 'ℝ − {−1}', 'Find the domain and range of y = 1/(x + 2) − 1.', ['1/x moved left 2: the vertical asymptote moves to x = −2.', 'Moved down 1: the horizontal asymptote moves to y = −1.', 'Answer: <b>domain ℝ − {−2}, range ℝ − {−1}</b>']),
  TF('(x − 3)³', 'Exam', {base:'x³', a:1, h:3, k:0, win:{x0:0, x1:6, y0:-9, y1:9}}, '(x − 3)³', 'ℝ', 'ℝ', 'Describe y = (x − 3)³.', ['x³ moved 3 units right; the centre of the S is (3, 0).', 'Answer: <b>right 3; domain and range ℝ</b>']),
  TF('4 − x²', 'Exam', {base:'x²', a:-1, h:0, k:4, win:{x0:-3.5, x1:3.5, y0:-5, y1:6}}, '4 − x²', 'ℝ', '(−∞, 4]', 'Describe y = 4 − x² = −x² + 4.', ['Flip x² over the x-axis, then up 4: vertex (0, 4) on top.', 'Answer: <b>range (−∞, 4]</b>']),
  TF('√(−x): flip in the y-axis', 'Exam', {base:'√x', a:1, h:0, k:0, flip:true, win:{x0:-9, x1:2, y0:-1, y1:4}}, '√(−x)', '(−∞, 0]', '[0, ∞)', 'Describe y = √(−x) and give its domain.', ['x → −x flips the graph over the y-axis.', '√(−x) needs −x ≥ 0, so x ≤ 0.', 'Answer: <b>domain (−∞, 0], range [0, ∞)</b>']),
  TF('|x + 2| − 3', 'Exam', {base:'|x|', a:1, h:-2, k:-3, win:{x0:-7, x1:4, y0:-4, y1:4}}, '|x + 2| − 3', 'ℝ', '[−3, ∞)', 'Find the corner and the range of y = |x + 2| − 3.', ['Left 2, down 3: corner (−2, −3).', 'Answer: <b>range [−3, ∞)</b>']),
  TF('Price list up ₹10: f(x) + 10', 'Commerce', {base:'x²', a:1, h:0, k:10, win:{x0:-4, x1:4, y0:-2, y1:28}}, 'x² + 10', 'ℝ', '[10, ∞)', 'A price rule is f(x) = x² (₹, x = size). A packing charge of ₹10 is added to every item. Describe the new graph and range.', ['+ 10 outside: every output goes up 10.', 'Answer: <b>the graph moves up 10; range [10, ∞)</b>'], 'Adding a flat charge shifts the whole price curve up: the shape (how price grows with size) is unchanged.'),
  TF('Season starts 2 months later: S(t − 2)', 'Commerce', {base:'sin x', a:1, h:2, k:0, win:{x0:-7, x1:9, y0:-1.8, y1:1.8}}, 'sin(x − 2)', 'ℝ', '[−1, 1]', 'Seasonal demand follows S(t) = sin t. Next year everything happens 2 units of time later. Which formula, and which way does the graph move?', ['Later by 2: the new value at t equals the old value at t − 2: S(t − 2).', 'Inside moves opposite to the sign: 2 units <b>right</b>.', 'Answer: <b>sin(t − 2), moved right 2</b>'], 'A delay is a shift to the right; that is why f(x − 2) moves right even though there is a minus sign.'),
  TF('Prices doubled: 2f(x)', 'Commerce', {base:'√x', a:2, h:0, k:0, win:{x0:-1, x1:9, y0:-1, y1:6.5}}, '2√x', '[0, ∞)', '[0, ∞)', 'A revenue curve R(x) = √x (₹ lakh). Every price is doubled with no change in sales. Describe 2√x.', ['× 2 outside: a vertical stretch by 2 (each output doubles).', 'Domain and range unchanged: [0, ∞).', 'Answer: <b>stretched vertically by 2</b>'], 'Inflation or a price change scales outputs; it does not move the starting point.')];
function tfScene(pre, it, t){
  const d = it.d, w = d.win, P = planeT({...w, id:pre, W:520, H:340}), s = Math.min(1, t * 1.25), g = tfF(d, s), B = baseF(d.base);
  let ex = curve(P, B, w, 'var(--muted)', Infinity, 1.6, '5 4') + curve(P, g, w, 'var(--a1)');
  if (t >= 0.999 && d.asym){ for (const a of d.asym.x || []) ex += `<line x1="${P.X(a)}" x2="${P.X(a)}" y1="${P.Y(w.y0)}" y2="${P.Y(w.y1)}" style="stroke:var(--muted);stroke-dasharray:5 4"/>`; for (const b of d.asym.y || []) ex += `<line x1="${P.X(w.x0)}" x2="${P.X(w.x1)}" y1="${P.Y(b)}" y2="${P.Y(b)}" style="stroke:var(--a2);stroke-dasharray:5 4"/>`; }
  if (t >= 0.999){ ex += setBar(P, w, S_(it.res.dom), 'x', 'var(--a3)') + setBar(P, w, S_(it.res.rng), 'y', 'var(--a2)'); }
  $('#' + pre + 'G').innerHTML = P.svg('transformation').replace('</svg>', ex + '</svg>');
  const mv = []; if (d.h) mv.push(`${d.h > 0 ? 'right' : 'left'} ${fv(Math.abs(d.h))}`); if (d.k) mv.push(`${d.k > 0 ? 'up' : 'down'} ${fv(Math.abs(d.k))}`); if (d.a < 0) mv.push('flipped over the x-axis'); if (Math.abs(d.a) !== 1) mv.push(`stretched by ${fv(Math.abs(d.a))}`); if (d.flip) mv.push('flipped over the y-axis');
  $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat('Parent', d.base)}${stat('New', it.res.fx, 'a1')}${t >= 0.999 ? stat('Domain', it.res.dom, 'a3') + stat('Range', it.res.rng, 'a2') : ''}</div><p class="note">${t < 0.999 ? 'The dashed parent graph morphs into the new one…' : 'Moved: ' + (mv.join(', ') || 'no change') + '.'}</p>`;
}
const EO = [['x²', 'x²', 'even'], ['x³ + x', 'x³ + x', 'odd'], ['|x|', '|x|', 'even'], ['x² + x', 'x² + x', 'neither'], ['sin x', 'sin(x)', 'odd'], ['cos x', 'cos(x)', 'even'], ['1/x', '1/x', 'odd'], ['x⁴ − 3x²', 'x⁴ − 3x²', 'even'], ['2ˣ', '2ˣ', 'neither']];
RF.transform = () => `
<section class="panel">${secHead('transform', 'y = a · f(±(x − h)) + k: four moves turn one parent graph into a whole family.')}
 ${bigIdea('Changes <b>inside</b> the bracket move the graph left/right, <b>opposite</b> to the sign: f(x − 2) moves right 2. Changes <b>outside</b> move it up/down and stretch it. A minus outside flips it over the x-axis; a minus inside flips it over the y-axis. Shifts move the domain (left/right) and the range (up/down).')}
 ${player('tf', 'the parent graph morphs into the new one')}
 ${sceneBox('tf')}
 ${xbox('tf', {items:TF_ITEMS, gen:() => FND.drills.transform.gens[0](), load:it => playLoop('tf', 4, t => tfScene('tf', it, t), 1)})}
</section>
<section class="panel"><h3>Transformation playground</h3>
 <p class="note">Parent <select id="trB">${Object.keys(BASES).map(b => `<option>${b}</option>`).join('')}</select> a <input id="trA" type="range" min="-3" max="3" step="0.5" value="1"> <b id="trAV"></b> h <input id="trH" type="range" min="-4" max="4" step="0.5" value="0"> <b id="trHV"></b> k <input id="trK" type="range" min="-4" max="4" step="0.5" value="0"> <b id="trKV"></b> <label><input type="checkbox" id="trF"> flip in the y-axis</label></p>
 <div class="scene"><div id="trpG"></div><div><p class="note" id="trpR"></p></div></div></section>
<section class="panel"><h3>Even or odd?</h3>
 ${bigIdea('<b>Even</b>: f(−x) = f(x), a mirror in the y-axis (x², |x|, cos x). <b>Odd</b>: f(−x) = −f(x), a half-turn about the origin (x³, 1/x, sin x). Most functions are neither.')}
 <p class="note">Function <select id="eoS">${EO.map(([n], i) => `<option value="${i}">f(x) = ${n}</option>`).join('')}</select> x = <input id="eoX" type="range" min="0.2" max="2.8" step="0.05" value="1.3"></p>
 <div class="scene"><div id="eoG"></div><div><p class="note" id="eoR"></p></div></div></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Up and down: flat charges', 'Adding ₹10 packing to every price moves the price curve up 10. Subtracting a rebate moves the tax curve down.')}
 ${bizCard('Left and right: delays and head starts', 'A season that starts 2 months later is S(t − 2): moved right. A product launched 3 months early is S(t + 3): moved left.')}
 ${bizCard('Stretches: scaling', 'Doubling all prices doubles every output (2f(x)); converting ₹ to $ divides them by the rate. The shape and the zero stay put.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Compared with y = f(x), y = f(x − 2) is moved', opts:['2 right', '2 left', '2 up', '2 down'], a:0, why:'Inside the bracket moves opposite to the sign.'})}
 ${tryM({q:'Which function is odd?', opts:['x³ + x', 'x² + 1', '|x|', 'x² + x'], a:0, why:'f(−x) = −x³ − x = −f(x).'})}
 ${drillBox('transform')}
 ${traps(['f(x − 2) moves right, not left.', '−f(x) flips over the x-axis; f(−x) flips over the y-axis.', 'A shift left/right moves the domain; a shift up/down moves the range.'])}</section>`;
AF.transform = () => {
  const run = () => { const d = {base:$('#trB').value, a:+$('#trA').value, h:+$('#trH').value, k:+$('#trK').value, flip:$('#trF').checked};
    $('#trAV').textContent = fv(d.a); $('#trHV').textContent = fv(d.h); $('#trKV').textContent = fv(d.k);
    const w = {x0:-6, x1:6, y0:-6, y1:6}, P = planeT({...w, id:'trp', W:520, H:340});
    $('#trpG').innerHTML = P.svg('playground').replace('</svg>', curve(P, baseF(d.base), w, 'var(--muted)', Infinity, 1.6, '5 4') + curve(P, tfF(d, 1), w, 'var(--a1)') + '</svg>');
    const inner = d.flip ? `−(x ${d.h >= 0 ? '−' : '+'} ${fv(Math.abs(d.h))})` : d.h ? `x ${d.h >= 0 ? '−' : '+'} ${fv(Math.abs(d.h))}` : 'x';
    $('#trpR').innerHTML = `y = ${d.a === 1 ? '' : d.a === -1 ? '−' : fv(d.a) + ' · '}f(${inner})${d.k ? (d.k > 0 ? ' + ' : ' − ') + fv(Math.abs(d.k)) : ''}, with f(x) = ${d.base} (dashed = parent).`; };
  ['trB', 'trA', 'trH', 'trK', 'trF'].forEach(i => $('#' + i).addEventListener('input', run)); run();
  const eo = () => { const [n, fx, kind] = EO[+$('#eoS').value], f = fnOf({fx}), x = +$('#eoX').value, w = {x0:-3, x1:3, y0:-4, y1:4}, P = planeT({...w, id:'eo', W:520, H:300});
    const a = f(x), b = f(-x);
    let ex = curve(P, f, w, 'var(--a1)') + dotS(P, w, x, clampY(w, a), 'var(--a3)', false, 6.5) + dotS(P, w, -x, clampY(w, b), 'var(--a2)', false, 6.5);
    $('#eoG').innerHTML = P.svg('even or odd').replace('</svg>', ex + '</svg>');
    $('#eoR').innerHTML = `f(${fmt(x, 2)}) = <b style="color:var(--a3)">${fmt(a, 3)}</b>, f(−${fmt(x, 2)}) = <b style="color:var(--a2)">${fmt(b, 3)}</b> → ${Math.abs(a - b) < 1e-9 ? 'equal' : Math.abs(a + b) < 1e-9 ? 'opposite' : 'neither equal nor opposite'} here. Checked everywhere: <span class="badge ${kind === 'neither' ? 'no' : 'ok'}">${kind.toUpperCase()}</span>`; };
  $('#eoS').oninput = eo; $('#eoX').oninput = eo; eo();
};

/* =========================================================================================
   12 · COMBINING FUNCTIONS: f ± g, fg, f/g, composition (book 7.1.4–7.1.5)
   d = {f, g, op} with op '+', '−', '×', '÷', 'fog' (= f(g(x))), 'gof'; res.fx = the result as printed, res.dom
   ========================================================================================= */
const OPN = {'+':'f + g', '−':'f − g', '×':'f · g', '÷':'f/g', fog:'fog = f(g(x))', gof:'gof = g(f(x))'};
const opF = d => { const f = fnOf({fx:d.f, v:d.v}), g = fnOf({fx:d.g, v:d.v});
  return {'+':x => f(x) + g(x), '−':x => f(x) - g(x), '×':x => f(x) * g(x), '÷':x => { const b = g(x); return b === 0 ? NaN : f(x) / b; }, fog:x => f(g(x)), gof:x => g(f(x))}[d.op]; };
const CB = (t, tag, d, fx, dom, q, steps, biz) => I(t, tag, d, {fx, dom}, q, steps, biz);
const CB_ITEMS = () => [
  CB('Book table: f = x², g = 3x: f + g', 'Book', {f:'x²', g:'3x', op:'+', win:{x0:-5, x1:3, y0:-4, y1:10}}, 'x² + 3x', 'ℝ', 'f(x) = x², g(x) = 3x. Find (f + g)(x) and its domain.', ['(f + g)(x) = f(x) + g(x) = x² + 3x.', 'Both are defined for every x: D<sub>f</sub> ∩ D<sub>g</sub> = ℝ.', 'Answer: <b>x² + 3x, domain ℝ</b>']),
  CB('f = x², g = 3x: f − g', 'Book', {f:'x²', g:'3x', op:'−', win:{x0:-2, x1:5, y0:-4, y1:10}}, 'x² − 3x', 'ℝ', 'f(x) = x², g(x) = 3x. Find (f − g)(x).', ['x² − 3x.', 'Answer: <b>x² − 3x, domain ℝ</b>']),
  CB('f = x², g = 3x: f · g', 'Book', {f:'x²', g:'3x', op:'×', win:{x0:-2, x1:2, y0:-10, y1:10}}, '3x³', 'ℝ', 'f(x) = x², g(x) = 3x. Find (f · g)(x).', ['x² · 3x = 3x³.', 'Answer: <b>3x³, domain ℝ</b> (a line times a curve gives more curvature)']),
  CB('f = x², g = 3x: f/g (remove g = 0)', 'Book', {f:'x²', g:'3x', op:'÷', win:{x0:-4, x1:4, y0:-2, y1:2}}, 'x²/(3x)', 'ℝ − {0}', 'f(x) = x², g(x) = 3x. Find (f/g)(x) and its domain.', ['(f/g)(x) = x²/(3x).', 'Remove the zeros of g first: 3x = 0 at x = 0.', 'It simplifies to x/3, but x ≠ 0 stays.', 'Answer: <b>x/3 with x ≠ 0: domain ℝ − {0}</b>']),
  CB('Book Ex 7: √x + (x − 2)', 'Book', {f:'√x', g:'x − 2', op:'+', win:{x0:-1, x1:6, y0:-3, y1:7}}, '√x + x − 2', '[0, ∞)', 'f(x) = √x, g(x) = x − 2. Find the domain of f + g.', ['D<sub>f</sub> = [0, ∞), D<sub>g</sub> = ℝ.', 'Common part: [0, ∞). (The book prints “x &gt; 0” in one line; x = 0 is allowed.)', 'Answer: <b>[0, ∞)</b>']),
  CB('Book Ex 11: (x + 1)/(x − 2)', 'Book', {f:'x + 1', g:'x − 2', op:'÷', win:{x0:-4, x1:7, y0:-6, y1:7}}, '(x + 1)/(x − 2)', 'ℝ − {2}', 'f(x) = x + 1, g(x) = x − 2. Find f/g and its domain.', ['(f/g)(x) = (x + 1)/(x − 2).', 'g(x) = 0 at x = 2.', 'Answer: <b>domain ℝ − {2}</b>']),
  CB('Book Ex 12: fog for f = x², g = x + 1', 'Book', {f:'x²', g:'x + 1', op:'fog', win:{x0:-4, x1:3, y0:-1, y1:9}}, '(x + 1)²', 'ℝ', 'f(x) = x², g(x) = x + 1. Find (fog)(x).', ['(fog)(x) = f(g(x)): g first, then f.', 'f(x + 1) = (x + 1)².', 'Answer: <b>(x + 1)²</b>: the parabola moved 1 left']),
  CB('Quick practice: fog for f = x², g = 3x + 1', 'Book', {f:'x²', g:'3x + 1', op:'fog', win:{x0:-2, x1:1.5, y0:-1, y1:9}}, '(3x + 1)²', 'ℝ', 'f(x) = x², g(x) = 3x + 1. Find (fog)(x). (Practice Q6: (A) 3x² + 1 (B) (3x + 1)² (C) 9x² + 1 (D) 3x² + 6x + 1)', ['fog = f(g(x)) = f(3x + 1) = (3x + 1)².', 'Answer: <b>(3x + 1)², option (B)</b>']),
  CB('…and gof for the same pair', 'Book', {f:'x²', g:'3x + 1', op:'gof', win:{x0:-2, x1:2, y0:-1, y1:13}}, '3x² + 1', 'ℝ', 'f(x) = x², g(x) = 3x + 1. Find (gof)(x). Is fog = gof?', ['gof = g(f(x)) = g(x²) = 3x² + 1.', 'fog = (3x + 1)² = 9x² + 6x + 1 ≠ 3x² + 1.', 'Answer: <b>3x² + 1; fog ≠ gof in general</b>']),
  CB('Quick practice: f/g for f = x², g = 3x + 1', 'Book', {f:'x²', g:'3x + 1', op:'÷', win:{x0:-3, x1:3, y0:-4, y1:4}}, 'x²/(3x + 1)', 'ℝ − {−1/3}', 'f(x) = x², g(x) = 3x + 1. Find f/g and its domain.', ['x²/(3x + 1).', '3x + 1 = 0 at x = −1/3.', 'Answer: <b>domain ℝ − {−1/3}</b>']),
  CB('gof for f = x + 1, g = x²', 'Exam', {f:'x + 1', g:'x²', op:'gof', win:{x0:-4, x1:3, y0:-1, y1:9}}, '(x + 1)²', 'ℝ', 'f(x) = x + 1, g(x) = x². Find (gof)(x) = g(f(x)).', ['f first: x + 1. Then g squares it.', 'Answer: <b>(x + 1)²</b>']),
  CB('fog with a restricted inner value: √(x − 3)', 'Exam', {f:'√x', g:'x − 3', op:'fog', win:{x0:-1, x1:10, y0:-1, y1:3.5}}, '√(x − 3)', '[3, ∞)', 'f(x) = √x, g(x) = x − 3. Find fog and its domain.', ['(fog)(x) = f(x − 3) = √(x − 3).', 'Need g(x) in D<sub>f</sub>: x − 3 ≥ 0.', 'Answer: <b>√(x − 3), domain [3, ∞)</b>']),
  CB('Profit = revenue − cost', 'Commerce', {v:'q', f:'100q − 2q²', g:'500 + 20q', op:'−', win:{x0:0, x1:45, y0:-600, y1:1400}}, '−2q² + 80q − 500', 'ℝ', 'R(q) = 100q − 2q² and C(q) = 500 + 20q (₹). Find the profit P = R − C.', ['P(q) = (100q − 2q²) − (500 + 20q).', '= −2q² + 80q − 500.', 'Answer: <b>P(q) = −2q² + 80q − 500</b> (best at q = 20: P = 300)'],
    'Profit is a difference of two functions, evaluated at the same output. Where the revenue curve is above the cost curve the business makes money (q between about 7.8 and 32.2 units).'),
  CB('Revenue = price × quantity', 'Commerce', {v:'q', f:'100 − 2q', g:'q', op:'×', win:{x0:-2, x1:55, y0:-200, y1:1400}}, '100q − 2q²', 'ℝ', 'Demand p(q) = 100 − 2q; revenue is p(q) × q. Find R(q).', ['R(q) = (100 − 2q) · q.', '= 100q − 2q².', 'Answer: <b>R(q) = 100q − 2q²</b>'], 'Multiplying a falling price line by a rising quantity line gives a curve that rises, peaks and falls: the shape of every revenue curve.'),
  CB('Average cost = cost ÷ quantity', 'Commerce', {v:'q', f:'500 + 20q', g:'q', op:'÷', win:{x0:-1, x1:60, y0:0, y1:300}}, '(500 + 20q)/q', 'ℝ − {0}', 'C(q) = 500 + 20q. Find the average cost A = C/q and its domain.', ['A(q) = (500 + 20q)/q.', 'Divide by q: remove q = 0.', 'Answer: <b>A(q) = 20 + 500/q, domain ℝ − {0}</b> (business: q &gt; 0)'], 'Dividing by the quantity function is where the “q ≠ 0” of every average comes from.'),
  CB('GST after a discount: a composite', 'Commerce', {v:'p', f:'1.18p', g:'p − 50', op:'fog', win:{x0:0, x1:600, y0:-60, y1:700}}, '1.18(p − 50)', 'ℝ', 'Discount D(p) = p − 50, then GST G(p) = 1.18p. Find the bill G(D(p)) and its value for p = ₹500.', ['G∘D means G(D(p)): discount first, then GST.', '= 1.18(p − 50).', 'p = 500: 1.18 × 450 = 531.', 'Answer: <b>1.18(p − 50); ₹531</b>'],
    'Reversing the order, D(G(p)) = 1.18p − 50 = ₹540 at ₹500: ₹9 more for the customer. Order matters in composition, and in billing.')];
function cbScene(pre, it, t){
  const d = it.d, f = fnOf({fx:d.f, v:d.v}), g = fnOf({fx:d.g, v:d.v}), h = opF(d), w = d.win, P = planeT({...w, id:pre, W:520, H:340}), xc = w.x0 + t * (w.x1 - w.x0);
  let ex = '';
  if (d.op !== 'fog' && d.op !== 'gof') ex += curve(P, f, w, 'var(--a1)', Infinity, 1.8, '6 4') + curve(P, g, w, 'var(--a2)', Infinity, 1.8, '6 4');
  ex += curve(P, h, w, 'var(--a3)', xc, 3);
  const D = S_(it.res.dom); if (t >= 0.999) ex += setBar(P, w, D, 'x', 'var(--a3)');
  if (t < 0.999){ const y = h(xc); if (isFinite(y)) ex += `<line x1="${P.X(xc)}" x2="${P.X(xc)}" y1="${P.Y(clampY(w, 0))}" y2="${P.Y(clampY(w, y))}" style="stroke:var(--a3);stroke-dasharray:3 3"/>` + dotS(P, w, xc, clampY(w, y), 'var(--a3)', false, 6); }
  $('#' + pre + 'G').innerHTML = P.svg('combining functions').replace('</svg>', ex + '</svg>');
  const v = d.v || 'x', fx = f(xc), gx = g(xc), y = h(xc);
  $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat('f(' + v + ')', d.f, 'a1')}${stat('g(' + v + ')', d.g, 'a2')}${stat(OPN[d.op], it.res.fx, 'a3')}</div>
   <p class="note">${t < 0.999 ? `${v} = ${fmt(xc, 2)}: ${d.op === 'fog' ? `g = ${fmt(gx, 3)}, then f(g) = ` : d.op === 'gof' ? `f = ${fmt(fx, 3)}, then g(f) = ` : `f = ${fmt(fx, 3)}, g = ${fmt(gx, 3)} → `}<b>${isFinite(y) ? fmt(y, 3) : 'not defined'}</b>` : `Domain of ${OPN[d.op]}: <b>${it.res.dom}</b>${d.op === '÷' ? ' (zeros of g removed)' : d.op.endsWith('og') || d.op === 'gof' ? ' (the inner output must be allowed in the outer function)' : ' (common part of both domains)'}.`}</p>`;
}
RF.combine = () => `
<section class="panel">${secHead('combine', 'Add, subtract, multiply and divide functions output by output at the same x; or feed one into the other.')}
 ${bigIdea('(f ± g)(x) = f(x) ± g(x), (fg)(x) = f(x)g(x): domain <b>D<sub>f</sub> ∩ D<sub>g</sub></b>. (f/g)(x): also remove every x with <b>g(x) = 0</b>, before cancelling. <b>fog</b> (= f∘g) means <b>g first, then f</b>: (fog)(x) = f(g(x)); read from the right. In general fog ≠ gof.')}
 ${player('cb', 'the new function is built point by point')}
 ${sceneBox('cb')}
 ${xbox('cb', {items:CB_ITEMS, gen:() => drillNext('combine'), load:it => playLoop('cb', 5, t => cbScene('cb', it, t), 1)})}
</section>
<section class="panel"><h3>Order matters: two billing machines</h3>
 <p class="note">Price ₹<input id="gP" type="number" value="1000" style="width:90px"> GST <input id="gR" type="number" value="18" style="width:60px">% · discount ₹<input id="gD" type="number" value="100" style="width:80px"></p>
 ${player('gc', 'the price passes through both machines, in both orders')}
 <div id="gcG"></div><div id="gcR"></div></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('P = R − C', 'Profit is revenue minus cost at the same output. Where the curves cross are the break-even points.')}
 ${bizCard('R = p × q', 'Revenue multiplies the demand price by the quantity; average cost divides cost by quantity (so q ≠ 0).')}
 ${bizCard('Chains of machines', 'Discount, then GST, then rounding: billing is composition. In Class 12 the chain rule differentiates exactly such chains.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'(fog)(x) means', opts:['f(g(x)): g first', 'g(f(x)): f first', 'f(x) · g(x)', 'f(x)/g(x)'], a:0, why:'Read from the right: g acts first.'})}
 ${tryM({q:'f(x) = x + 1, g(x) = x². (gof)(x) =', opts:['(x + 1)²', 'x² + 1', 'x² + x', '2x + 1'], a:0, why:'g(f(x)) = (x + 1)².'})}
 ${drillBox('combine')}
 ${traps(['fog = f(g(x)): g first. Do not reverse it.', 'For f/g remove the zeros of g before cancelling: x²/(3x) still needs x ≠ 0.', 'D<sub>f</sub> ∩ D<sub>g</sub>: a point missing from either domain is missing from f + g.'])}</section>`;
AF.combine = () => {
  const draw = t => {
    const p = +$('#gP').value, r = +$('#gR').value / 100, dd = +$('#gD').value, G = x => x * (1 + r), Dc = x => x - dd, W = 520, H = 210;
    const seq = [['GST first', G, Dc, 'GST', 'disc.'], ['Discount first', Dc, G, 'disc.', 'GST']];
    let g = '';
    seq.forEach(([lab, A, B, la, lb], i) => { const y = 40 + i * 95, ph = Math.min(1, t * 1.05), x = 50 + ph * 420, v1 = A(p), v2 = B(v1);
      g += `<text x="10" y="${y - 14}" style="fill:var(--ink);font-weight:700;font-size:13px">${lab}: ${i ? 'GoD = G(D(p))' : 'DoG = D(G(p))'}</text><line x1="10" x2="510" y1="${y + 16}" y2="${y + 16}" style="stroke:var(--muted);stroke-dasharray:4 4"/>
       <rect x="150" y="${y}" width="80" height="32" rx="8" style="fill:color-mix(in srgb,var(--a1) 15%,var(--paper));stroke:var(--a1)"/><text x="190" y="${y + 21}" text-anchor="middle" style="fill:var(--ink);font-size:12px">${la}</text>
       <rect x="300" y="${y}" width="80" height="32" rx="8" style="fill:color-mix(in srgb,var(--a2) 15%,var(--paper));stroke:var(--a2)"/><text x="340" y="${y + 21}" text-anchor="middle" style="fill:var(--ink);font-size:12px">${lb}</text>
       <rect x="${x - 34}" y="${y + 36}" width="68" height="24" rx="6" style="fill:var(--paper);stroke:var(--a3)"/><text x="${x}" y="${y + 53}" text-anchor="middle" style="fill:var(--ink);font-family:var(--f-mono);font-size:12px">₹${fmt(x < 190 ? p : x < 340 ? v1 : v2, 2)}</text>`; });
    $('#gcG').innerHTML = `<div class="mach" style="max-width:640px"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="two billing machines">${g}</svg></div>`;
    const a = Dc(G(p)), b = G(Dc(p));
    $('#gcR').innerHTML = t < 0.999 ? '<p class="note">Watch the price go through…</p>' : `<p class="note">GST first: ₹${fmt(p, 2)} → ₹${fmt(G(p), 2)} → <b>₹${fmt(a, 2)}</b>. Discount first: ₹${fmt(p, 2)} → ₹${fmt(Dc(p), 2)} → <b>₹${fmt(b, 2)}</b>. Same machines, different order, a difference of <b>₹${fmt(Math.abs(a - b), 2)}</b> (= GST on the discount).</p>`;
  };
  playLoop('gc', 4, draw, 1); ['gP', 'gR', 'gD'].forEach(i => $('#' + i).addEventListener('input', () => draw(1)));
};

/* =========================================================================================
   13 · THE INVERSE: the mirror in y = x
   d = {fx, inv (printed formula of f⁻¹ in x), dom?}; the test checks f(f⁻¹(x)) = x and f⁻¹(f(x)) = x
   ========================================================================================= */
const IN = (t, tag, d, q, steps, biz) => I(t, tag, d, {inv:d.inv}, q, steps, biz);
const IN_ITEMS = () => [
  IN('2x + 3', 'Book', {fx:'2x + 3', inv:'(x − 3)/2', win:{x0:-6, x1:8, y0:-6, y1:8}}, 'Find the inverse of f(x) = 2x + 3.', ['Write y = 2x + 3.', 'Make x the subject: x = (y − 3)/2.', 'Swap the names: f⁻¹(x) = (x − 3)/2.', 'Check: f(f⁻¹(x)) = 2 · (x − 3)/2 + 3 = x ✓', 'Answer: <b>f⁻¹(x) = (x − 3)/2</b>']),
  IN('3x − 5', 'Exam', {fx:'3x − 5', inv:'(x + 5)/3', win:{x0:-7, x1:6, y0:-7, y1:6}}, 'Find the inverse of f(x) = 3x − 5.', ['y = 3x − 5 ⇒ x = (y + 5)/3.', 'Answer: <b>f⁻¹(x) = (x + 5)/3</b>']),
  IN('(x + 1)/2', 'Exam', {fx:'(x + 1)/2', inv:'2x − 1', win:{x0:-5, x1:5, y0:-5, y1:5}}, 'Find the inverse of f(x) = (x + 1)/2.', ['y = (x + 1)/2 ⇒ 2y = x + 1 ⇒ x = 2y − 1.', 'Answer: <b>f⁻¹(x) = 2x − 1</b>']),
  IN('x³', 'Exam', {fx:'x³', inv:'∛(x)', win:{x0:-3, x1:3, y0:-3, y1:3}}, 'Find the inverse of f(x) = x³.', ['y = x³ ⇒ x = ∛y.', 'Answer: <b>f⁻¹(x) = ∛x</b>']),
  IN('2ˣ and log₂x', 'Book', {fx:'2ˣ', inv:'log(x)/log(2)', invTxt:'log₂x', win:{x0:-4, x1:6, y0:-4, y1:6}}, 'Show that log₂x is the inverse of 2ˣ.', ['y = 2ˣ ⇔ x = log₂y (the definition of a log).', 'So f⁻¹(x) = log₂x; the graphs are mirror images in y = x: (0, 1) ↔ (1, 0).', 'Answer: <b>f⁻¹(x) = log₂x</b>']),
  IN('x² on [0, ∞) (make it one-one first)', 'Exam', {fx:'x²', dom:'[0, ∞)', inv:'√x', win:{x0:-1, x1:5, y0:-1, y1:5}}, 'f(x) = x² with domain [0, ∞). Find f⁻¹.', ['On ℝ, x² is not one-one (2 and −2 both give 4), so no inverse.', 'On [0, ∞): y = x² ⇒ x = √y.', 'Answer: <b>f⁻¹(x) = √x</b>']),
  IN('(x + 1)/(x − 2)', 'Exam', {fx:'(x + 1)/(x − 2)', inv:'(2x + 1)/(x − 1)', win:{x0:-5, x1:7, y0:-5, y1:7}}, 'Find the inverse of f(x) = (x + 1)/(x − 2).', ['y(x − 2) = x + 1 ⇒ x(y − 1) = 2y + 1.', 'x = (2y + 1)/(y − 1).', 'Answer: <b>f⁻¹(x) = (2x + 1)/(x − 1)</b> (domain of f⁻¹ = range of f = ℝ − {1})']),
  IN('Inverse demand: q from p', 'Commerce', {v:'q', fx:'100 − 2q', inv:'(100 − q)/2', invTxt:'q = (100 − p)/2', win:{x0:-5, x1:110, y0:-5, y1:110}}, 'Demand p = 100 − 2q gives the price for a quantity. Find the quantity that sells at a price p.',
    ['p = 100 − 2q ⇒ 2q = 100 − p.', 'q = (100 − p)/2.', 'Answer: <b>q = (100 − p)/2</b>: at ₹60, 20 units'], 'Economists switch between “price for a quantity” and “quantity at a price” all the time: they are inverse functions, mirror images in y = x.'),
  IN('Units from a budget: cost 500 + 20q', 'Commerce', {v:'q', fx:'500 + 20q', inv:'(q − 500)/20', invTxt:'q = (C − 500)/20', win:{x0:-10, x1:100, y0:-10, y1:2600}}, 'C(q) = 500 + 20q. How many units can be made for a budget of ₹C?',
    ['C = 500 + 20q ⇒ q = (C − 500)/20.', 'Budget ₹2,500: q = 100 units.', 'Answer: <b>q = (C − 500)/20</b>'], 'Managers ask the inverse question as often as the direct one: not “what will 100 units cost?” but “how many units can ₹2,500 buy?”.'),
  IN('Price before GST from the bill', 'Commerce', {fx:'1.18x', inv:'x/1.18', win:{x0:-10, x1:1300, y0:-10, y1:1300}}, 'A bill including 18% GST is B = 1.18x. Find the price before GST from a bill of ₹1,180.',
    ['B = 1.18x ⇒ x = B/1.18.', '1,180/1.18 = 1,000.', 'Answer: <b>x = B/1.18; ₹1,000</b>'], 'Removing GST is the inverse machine of adding it. Taking 18% off ₹1,180 (₹967.60) is a common wrong answer.'),
  IN('Rupees ↔ dollars at ₹84', 'Commerce', {fx:'x/84', inv:'84x', win:{x0:-5, x1:120, y0:-5, y1:120}}, 'Converting ₹ to $ at ₹84 a dollar is d(r) = r/84. Find the inverse.', ['d = r/84 ⇒ r = 84d.', 'Answer: <b>r = 84d</b>'], 'Two currency columns in an import invoice are inverse functions of each other.')];
function inScene(pre, it, t){
  const d = it.d, f = fnOf(d), w = d.win, P = planeT({...w, id:pre, W:520, H:400});
  const lo = Math.max(w.x0, w.y0), hi = Math.min(w.x1, w.y1);
  let ex = `<line x1="${P.X(lo)}" y1="${P.Y(lo)}" x2="${P.X(hi)}" y2="${P.Y(hi)}" style="stroke:var(--muted);stroke-dasharray:6 4"/><text x="${P.X(hi) - 40}" y="${P.Y(hi) + 16}" style="fill:var(--muted);font-size:12px">y = x</text>`;
  ex += curve(P, f, w, 'var(--a1)');
  const x0 = w.x0 + t * (w.x1 - w.x0), N = 300; let path = '', on = false;
  for (let i = 0; i <= N; i++){ const x = w.x0 + (x0 - w.x0) * i / N, y = f(x); if (!isFinite(y) || y < w.x0 || y > w.x1 || x < w.y0 || x > w.y1){ on = false; continue; } path += `${on ? 'L' : 'M'}${P.X(y).toFixed(1)},${P.Y(x).toFixed(1)}`; on = true; }
  ex += `<path d="${path}" fill="none" style="stroke:var(--a2);stroke-width:2.6"/>`;
  const y0 = f(x0); if (isFinite(y0)) ex += `<line x1="${P.X(x0)}" y1="${P.Y(y0)}" x2="${P.X(y0)}" y2="${P.Y(x0)}" style="stroke:var(--a3);stroke-dasharray:3 3"/>` + dotS(P, w, x0, y0, 'var(--a1)', false, 6) + dotS(P, w, y0, x0, 'var(--a2)', false, 6);
  $('#' + pre + 'G').innerHTML = P.svg('inverse mirror').replace('</svg>', ex + '</svg>');
  $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat('f', fDisp(d).replace(/^f\([a-z]\) = /, ''), 'a1')}${stat('f⁻¹', d.invTxt || d.inv, 'a2')}</div><p class="note">${isFinite(y0) ? `(${fmt(x0, 2)}, ${fmt(y0, 2)}) on f ↔ (${fmt(y0, 2)}, ${fmt(x0, 2)}) on f⁻¹: swap the coordinates.` : ''}</p>`;
}
RF.inverse = () => `
<section class="panel">${secHead('inverse', 'f⁻¹ undoes f: it takes each output back to its input. Its graph is the mirror image of f in the line y = x.')}
 ${bigIdea('To find f⁻¹: write y = f(x), make x the subject, then swap the names. Only a <b>one-one</b> function (no two inputs share an output) has an inverse; restrict the domain if needed (x² on [0, ∞)). Domain of f⁻¹ = range of f. <b>f⁻¹ is not 1/f.</b>')}
 ${player('in', 'each point of f is reflected in y = x')}
 ${sceneBox('in')}
 ${xbox('in', {items:IN_ITEMS, gen:() => drillNext('inverse'), load:it => playLoop('in', 5, t => inScene('in', it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Demand and inverse demand', 'p = 100 − 2q (price for a quantity) and q = (100 − p)/2 (quantity at a price) carry the same information, mirrored.')}
 ${bizCard('Back from the bill', 'Price before GST = bill ÷ 1.18, not bill − 18%. The inverse undoes the machine exactly.')}
 ${bizCard('What can my budget buy?', 'Cost C = 500 + 20q answers “what does it cost?”; q = (C − 500)/20 answers “how much can I make?”.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Inverse of f(x) = 2x + 3', opts:['(x − 3)/2', '1/(2x + 3)', '(x + 3)/2', '2x − 3'], a:0, why:'y = 2x + 3 ⇒ x = (y − 3)/2.'})}
 ${tryM({q:'The graphs of f and f⁻¹ are mirror images in', opts:['y = x', 'the x-axis', 'the y-axis', 'the origin'], a:0, why:'Swapping x and y reflects in y = x.'})}
 ${drillBox('inverse')}
 ${traps(['f⁻¹(x) is not 1/f(x).', 'Removing 18% GST: divide by 1.18; subtracting 18% of the bill is wrong.', 'x² on ℝ has no inverse; restrict it to [0, ∞) first.'])}</section>`;

/* =========================================================================================
   14 · BRIDGE TO CALCULUS
   ========================================================================================= */
const CL_ITEMS = () => [
  {t:'Unit circle: 30°', tag:'Book', d:{kind:'circle', deg:30}, res:{sin:0.5, cos:Math.sqrt(3) / 2}, q:'Read sin 30° and cos 30° from the unit circle.', steps:['The point at 30° on the unit circle is (cos 30°, sin 30°).', 'cos 30° = √3/2 ≈ 0.866, sin 30° = 1/2.', 'Answer: <b>sin 30° = 0.5, cos 30° ≈ 0.866</b>']},
  {t:'Unit circle: 135°', tag:'Book', d:{kind:'circle', deg:135}, res:{sin:Math.SQRT1_2, cos:-Math.SQRT1_2}, q:'Read sin 135° and cos 135°. Which quadrant is it in?', steps:['135° is in the 2nd quadrant: x negative, y positive.', 'sin 135° = 1/√2 ≈ 0.707, cos 135° = −1/√2 ≈ −0.707.', 'Answer: <b>Q2; sin +, cos −</b>']},
  {t:'Unit circle: 240°', tag:'Book', d:{kind:'circle', deg:240}, res:{sin:-Math.sqrt(3) / 2, cos:-0.5}, q:'Read sin 240° and cos 240°.', steps:['240° is in the 3rd quadrant: both negative.', 'cos 240° = −1/2, sin 240° = −√3/2 ≈ −0.866.', 'Answer: <b>sin 240° ≈ −0.866, cos 240° = −0.5</b>']},
  {t:'A limit: (x² − 1)/(x − 1) as x → 1', tag:'Book', d:{kind:'limit', fx:'(x² − 1)/(x − 1)', a:1}, res:{lim:2}, q:'f(x) = (x² − 1)/(x − 1) is undefined at x = 1. Where is the graph heading as x → 1?', steps:['At x = 1: 0/0.', 'For x ≠ 1, f(x) = x + 1, so nearby values close in on 2.', 'Answer: <b>lim = 2</b> (a hole at (1, 2)); the Limits & Continuity lab goes much further']},
  {t:'Secant → tangent: x² at x = 1', tag:'Book', d:{kind:'secant', fx:'x²', a:1}, res:{der:2}, q:'The secant of y = x² through P(1, 1) and Q(b, b²) has slope (b² − 1)/(b − 1). What does it approach as b → 1?', steps:['(b² − 1)/(b − 1) = b + 1.', 'As b → 1 the slope → 2.', 'Answer: <b>2</b> = the derivative of x² at 1']},
  {t:'Average rate of change of x² from 1 to 3', tag:'Exam', d:{kind:'secant', fx:'x²', a:1, b:3}, res:{rate:4}, q:'Find the average rate of change of f(x) = x² from x = 1 to x = 3.', steps:['(f(3) − f(1))/(3 − 1) = (9 − 1)/2.', 'Answer: <b>4</b>']},
  {t:'Average extra cost from 10 to 12 units', tag:'Commerce', d:{kind:'secant', v:'q', fx:'q² + 40q + 500', a:10, b:12}, res:{rate:62}, q:'C(q) = q² + 40q + 500. Find the average extra cost per unit when output rises from 10 to 12.', steps:['C(10) = 1,000; C(12) = 144 + 480 + 500 = 1,124.', '(1,124 − 1,000)/2 = 62.', 'Answer: <b>₹62 per unit</b> (as the step shrinks to 0 it becomes the marginal cost ₹60)'],
    biz:'Average rate of change = (change in output)/(change in input). Shrink the step to 0 and it becomes the marginal cost, the heart of Class 12 Ch 3.'}];
function clScene(pre, it, t){
  const d = it.d;
  if (d.kind === 'circle'){
    const deg = t * d.deg, th = deg * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), W = 520, H = 300, cx = 130, cy = 150, r = 110, X = x => cx + x * r, Y = y => cy - y * r;
    let g = `<line x1="10" x2="250" y1="${cy}" y2="${cy}" style="stroke:var(--muted)"/><line x1="${cx}" x2="${cx}" y1="20" y2="280" style="stroke:var(--muted)"/><circle cx="${cx}" cy="${cy}" r="${r}" style="fill:none;stroke:var(--muted)"/>
      <line x1="${cx}" y1="${cy}" x2="${X(c)}" y2="${Y(s)}" style="stroke:var(--a1);stroke-width:2.5"/><line x1="${cx}" y1="${cy}" x2="${X(c)}" y2="${cy}" style="stroke:var(--a2);stroke-width:4"/><line x1="${X(c)}" y1="${cy}" x2="${X(c)}" y2="${Y(s)}" style="stroke:var(--a3);stroke-width:4"/><circle cx="${X(c)}" cy="${Y(s)}" r="6" style="fill:var(--a1)"/>`;
    const gx = a => 280 + a / (2 * Math.PI) * 230, gy = y => cy - y * 100; let p = '';
    for (let i = 0; i <= 200; i++){ const a = th * i / 200; p += (i ? 'L' : 'M') + gx(a).toFixed(1) + ',' + gy(Math.sin(a)).toFixed(1); }
    g += `<line x1="280" x2="515" y1="${cy}" y2="${cy}" style="stroke:var(--muted)"/><path d="${p}" fill="none" style="stroke:var(--a3);stroke-width:2.5"/><text x="285" y="30" style="fill:var(--a3);font-size:12px">sin traced as the angle grows</text>`;
    $('#' + pre + 'G').innerHTML = `<div class="mach" style="max-width:640px"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="unit circle">${g}</svg></div>`;
    $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat('angle', fmt(deg, 1) + '°')}${stat('cos (x)', fmt(c, 3), 'a2')}${stat('sin (y)', fmt(s, 3), 'a3')}</div><p class="note">cos² + sin² = ${fmt(c * c + s * s, 3)}: always 1, so both stay in [−1, 1].</p>`; return;
  }
  const f = fnOf(d), v = d.v || 'x';
  if (d.kind === 'limit'){
    const w = {x0:-1.5, x1:4, y0:-0.5, y1:5}, P = planeT({...w, id:pre, W:520, H:320}), h = 1.5 * Math.pow(10, -3 * t), xl = d.a - h, xr = d.a + h;
    let ex = curve(P, f, w, 'var(--a1)') + dotS(P, w, d.a, 2, 'var(--a1)', true) + dotS(P, w, xl, f(xl), 'var(--a2)', false) + dotS(P, w, xr, f(xr), 'var(--a3)', false);
    $('#' + pre + 'G').innerHTML = P.svg('limit').replace('</svg>', ex + '</svg>');
    $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat('x left', fmt(xl, 4), 'a2')}${stat('f', fmt(f(xl), 4), 'a2')}${stat('x right', fmt(xr, 4), 'a3')}${stat('f', fmt(f(xr), 4), 'a3')}</div><p class="note">Both sides close in on 2, though f(1) = 0/0 is undefined.</p>`; return;
  }
  const a = d.a, fa = f(a), w = d.v ? {x0:a - 2, x1:a + 6, y0:fa - 40, y1:fa + 300} : {x0:-0.5, x1:3.5, y0:-1, y1:10}, P = planeT({...w, id:pre, W:520, H:320});
  const bb = d.b || (a + 2 * Math.pow(10, -2.6 * t)), sl = (f(bb) - fa) / (bb - a);
  let ex = curve(P, f, w, 'var(--a1)') + `<line x1="${P.X(w.x0)}" y1="${P.Y(fa + sl * (w.x0 - a))}" x2="${P.X(w.x1)}" y2="${P.Y(fa + sl * (w.x1 - a))}" style="stroke:var(--a2);stroke-width:2"/>` + dotS(P, w, a, fa, 'var(--a3)', false, 6) + dotS(P, w, bb, f(bb), 'var(--a2)', false, 6);
  $('#' + pre + 'G').innerHTML = P.svg('secant').replace('</svg>', ex + '</svg>');
  $('#' + pre + 'R').innerHTML = `<div class="stats-row">${stat(v + '₁', fmt(a, 3))}${stat(v + '₂', fmt(bb, 4), 'a2')}${stat('slope', fmt(sl, 4), 'a2')}</div><p class="note">${d.b ? 'Average rate of change = rise ÷ run between the two points.' : 'As the second point slides in, the secant turns into the tangent and its slope settles.'}</p>`;
}
RF.calculus = () => `
<section class="panel">${secHead('calculus', 'Three pictures that Chapter 7 builds on: the unit circle, a limit, and the slope of a secant becoming a tangent.')}
 ${bigIdea('sin and cos are the y and x of a point turning on a circle of radius 1, so both stay in [−1, 1]. A <b>limit</b> asks where f(x) is heading. The <b>derivative</b> is the limit of the slope (rise ÷ run) as the run shrinks to 0. The <b>Limits basics</b> lab takes this much further.')}
 ${player('cl', 'watch the picture build')}
 ${sceneBox('cl')}
 ${xbox('cl', {items:CL_ITEMS, label:'Calculus previews', load:it => playLoop('cl', 5, t => clScene('cl', it, t), 1)})}
 <p class="note">${hubLink('CBSE-11/Applied-Maths/Labs/foundation-labs/Limits_Continuity_Lab.html', '🧪 Open the Limits & Continuity lab')}</p>
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Average vs marginal', 'Average extra cost from 10 to 12 units: ₹62 a unit. Shrink the step: ₹61 (10 to 11), ₹60.10 (10 to 10.1) … the limit ₹60 is the marginal cost.')}
 ${bizCard('Seasonal waves', 'Sales = trend + A sin(…) : the unit circle is why seasonal patterns repeat every year and stay within a band.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'lim<sub>x→1</sub> (x² − 1)/(x − 1) =', opts:['2', '0', '1', 'undefined'], a:0, why:'It equals x + 1 for x ≠ 1, which approaches 2.'})}
 ${tryM({q:'Average rate of change of x² from x = 1 to x = 3', opts:['4', '2', '8', '9'], a:0, why:'(9 − 1)/(3 − 1).'})}
 ${traps(['0/0 is not an answer; simplify first.', 'Average rate uses two points; the derivative is its limit as they merge.'])}</section>`;

/* =========================================================================================
   15 · BRIDGE: where these ideas are used
   ========================================================================================= */
const BRIDGE = [
  {g:'Applied Maths · Class 11', ch:'Ch 4–5', t:'Sets & relations', notes:'site/read/maths/ch05-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Sets_Relations_Lab.html', uses:['symbols', 'relations', 'machine'],
   ex:'n(A) = 3, n(B) = 2: A × B has <b>6</b> pairs and there are 2⁶ = <b>64</b> relations from A to B. A relation is a function when every element of A has exactly one image.'},
  {g:'Applied Maths · Class 11', ch:'Ch 7', t:'Functions, limits & derivatives', notes:'site/read/maths/ch07-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Calculus_Limits_Derivatives_Lab.html', uses:['domain', 'hline', 'standard', 'combine', 'calculus'],
   ex:'The domain of (2x³ + x + 5)/(x² − 3x) is ℝ − {0, 3}; for f = x², g = 3x + 1: fog = <b>(3x + 1)²</b>, gof = <b>3x² + 1</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 13', t:'Interest & annuities', notes:'site/read/maths/ch13-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Interest_Annuities_Lab.html', uses:['standard', 'inverse'],
   ex:'A = P(1.1)ⁿ is an exponential function of n; the inverse question “how many years to double?” needs a log: n = log 2 / log 1.1 ≈ <b>7.27 years</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 15–16', t:'Straight lines, circles & parabola', notes:'site/read/maths/ch15-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Lines_Circles_Parabola_Lab.html', uses:['quad', 'transform', 'standard'],
   ex:'y = x² − 4x + 7 = (x − 2)² + 3: the parabola y = x² moved right 2 and up 3, vertex <b>(2, 3)</b>, range [3, ∞).'},
  {g:'Applied Maths · Class 12', ch:'Ch 3', t:'Differentiation & its applications', notes:'site/read/maths12/ch03-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Differentiation_Applications_Lab.html', uses:['realdom', 'quad', 'combine'],
   ex:'Demand p = 100 − 2q on [0, 50]: R = 100q − 2q² peaks at <b>₹1,250 when q = 25</b>. Maximising always happens on the business domain.'},
  {g:'Applied Maths · Class 12', ch:'Ch 10', t:'Linear programming', notes:'site/read/maths12/ch10-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Linear_Programming_Lab.html', uses:['symbols', 'realdom'],
   ex:'Constraints such as x ≥ 0, y ≥ 0, x + y ≤ 40 are business domains in two variables: the feasible region is where every condition holds (∩).'},
  {g:'Economics · Class 11', ch:'Eco Ch 10', t:'Consumer behaviour & demand', notes:'site/read/eco11/ch10-detail.html', lab:null, uses:['realdom', 'inverse'],
   ex:'q = (100 − p)/2 and p = 100 − 2q are the demand function and the inverse demand function: the same curve, read in two directions.'},
  {g:'Economics · Class 11', ch:'Eco Ch 11', t:'Production and costs', notes:'site/read/eco11/ch11-detail.html', lab:null, uses:['combine', 'realdom', 'standard'],
   ex:'C(q) = 500 + 20q: average cost (500 + 20q)/q needs q &gt; 0, and its range on (0, 1000] is <b>[20.5, ∞)</b>.'},
  {g:'Accountancy · Class 11', ch:'Acc Ch 15', t:'Depreciation', notes:'site/read/acc/ch15-detail.html', lab:'CBSE-11/Accountancy/Labs/chapter-labs/Depreciation_Provisions_Reserves_Lab.html', uses:['standard', 'realdom'],
   ex:'Straight line: book value 50,000 − 8,000t is linear on [0, 5] (range [10,000, 50,000]); WDV at 20%: 50,000(0.8)ᵗ is exponential and never reaches 0.'}];
RF.bridge = () => `
<section class="panel">${secHead('bridge', 'Where each idea turns up in your chapters, with a worked line from each one.')}
 ${bigIdea('Every formula in commerce is a function: cost of output, demand at a price, tax on income, book value after t years. Its domain says when the formula may be used; its range says what results are possible.')}
 ${[...new Set(BRIDGE.map(b => b.g))].map(k => `<h3>${k}</h3><div class="bridge">${BRIDGE.filter(b => b.g === k).map(b => `<div><h3>${b.ch} · ${b.t}</h3><div class="ex">${b.ex}</div>
   <div class="uses"><span class="lbl">Tools:</span>${b.uses.map(u => `<button class="btn small" data-go="${u}">${FND.num[u]}. ${FND.title[u]}</button>`).join('')}</div>
   <div class="actions">${hubLink(b.notes, '📘 Notes')}${b.lab ? hubLink(b.lab, '🧪 Chapter lab') : ''}</div></div>`).join('')}</div>`).join('')}
 <p class="note">The links open the Study Hub notes and labs. Inside the combined lab hub they open in the whole window.</p></section>`;

/* =========================================================================================
   16 · EXAM QUESTIONS (try first, then reveal one step at a time)
   d / res: the function as printed and the claimed results; tests/testF07.py re-derives every set with SymPy
   ========================================================================================= */
const TOPF = {interval:'Intervals', relation:'Relations & functions', evaluate:'Evaluating', domain:'Domain', bizdom:'Business domain', range:'Range', graphs:'Graphs & shifts', combine:'Combining', inverse:'Inverse', calc:'Calculus preview'};
const AR = '(a) Both A and R are true, and R is the correct explanation of A. (b) Both are true, but R is not the correct explanation of A. (c) A is true, R is false. (d) A is false, R is true.';
const SX = (given, find, steps, ans, ansText, more = {}) => () => Object.assign({given, find, steps, ans, ansText}, more);
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|true|it is)/.test(s) && !/not|no/.test(s); return y === yes ? 'ok' : 'no'; };
const chkW = words => v => { const s = String(v).trim().toLowerCase().replace(/[.!]/g, ''); if (!s) return 'blank'; return words.includes(s) || words.some(w => s === 'it is ' + w || s === w + ' function') ? 'ok' : 'no'; };
const chkDR = (dom, rng) => v => { const s = String(v).trim(); if (!s) return 'blank'; const p = s.replace(/domain|range|\bD\s*=|\bR\s*=|:/gi, ' ').split(/;|\|/); if (p.length !== 2) return 'no'; return chkRS(dom)(p[0]) === 'ok' && chkRS(rng)(p[1]) === 'ok' ? 'ok' : 'no'; };
const DR = (dom, rng) => ({check:chkDR(dom, rng), ph:'domain; range  e.g. [−4, 4]; [0, 4]'});
const XR = (id, topic, src, d, res, q, given, find, steps, set) => ({id, topic, src, d, res, q, tpl:SX(given, find, steps, NaN, set, RS(set))});
const XN = (id, topic, src, d, res, q, given, find, steps, ans, ansText, more) => ({id, topic, src, d, res, q, tpl:SX(given, find, steps, ans, ansText, more)});
const EXF = [
  XR('x1', 'interval', 'Book style', {ineq:'−3 < x ≤ 5'}, {set:'(−3, 5]'}, 'Write −3 &lt; x ≤ 5 in interval form.', ['−3 &lt; x ≤ 5'], 'the interval', ['−3 is not included (&lt;): round bracket.', '5 is included (≤): square bracket.', 'Answer: <b>(−3, 5]</b>'], '(−3, 5]'),
  XR('x2', 'interval', 'Exam style', {ineq:'5 − 3x ≥ −4'}, {set:'(−∞, 3]'}, 'Solve 5 − 3x ≥ −4 and write the answer as an interval.', ['5 − 3x ≥ −4'], 'the solution set', ['Subtract 5: −3x ≥ −9.', 'Divide by −3 and <b>flip</b> the sign: x ≤ 3.', 'Answer: <b>(−∞, 3]</b>'], '(−∞, 3]'),
  XR('x3', 'interval', 'Exam style', {ineq:'x² ≤ 9'}, {set:'[−3, 3]'}, 'Solve x² ≤ 9.', ['x² ≤ 9'], 'the solution set', ['(x − 3)(x + 3) ≤ 0.', 'A product ≤ 0 lives between the roots.', 'Answer: <b>[−3, 3]</b> (not “x ≤ ±3”)'], '[−3, 3]'),
  XR('x4', 'interval', 'Exam style', {ineq:'|x − 2| < 3'}, {set:'(−1, 5)'}, 'Solve |x − 2| &lt; 3.', ['|x − 2| &lt; 3'], 'the solution set', ['|x − 2| is the distance of x from 2.', '−3 &lt; x − 2 &lt; 3 ⇒ −1 &lt; x &lt; 5.', 'Answer: <b>(−1, 5)</b>'], '(−1, 5)'),
  XN('x5', 'relation', 'Exam style', {}, {}, 'If n(A) = 3 and n(B) = 2, find n(A × B).', ['n(A) = 3, n(B) = 2'], 'n(A × B)', ['n(A × B) = n(A) · n(B).', 'Answer: <b>6</b>'], 6, '6'),
  XN('x6', 'relation', 'Exam style', {}, {}, 'How many relations are there from A to B if n(A) = 2 and n(B) = 3?', ['n(A) = 2, n(B) = 3'], 'the number of relations', ['A × B has 2 × 3 = 6 pairs.', 'A relation is any subset: each pair is in or out, 2⁶ ways.', 'Answer: <b>64</b>'], 64, '64'),
  XN('x7', 'relation', 'Exam style', {}, {}, 'If (x + 1, y − 2) = (3, 1), find x and y.', ['equal ordered pairs'], '(x, y)', ['Equal pairs: equal first parts and equal second parts.', 'x + 1 = 3 ⇒ x = 2; y − 2 = 1 ⇒ y = 3.', 'Answer: <b>x = 2, y = 3</b>'], NaN, '2, 3', {check:chkNums([2, 3], true), ph:'x, y'}),
  XR('x8', 'relation', 'Book Ex 4 style', {fx:'x² − 2', A:[-1, -2, 0, 2]}, {rng:'{−2, −1, 2}'}, 'f(x) = x² − 2 on the domain {−1, −2, 0, 2}. Find the range.', ['domain {−1, −2, 0, 2}'], 'the range', ['f(−1) = −1, f(−2) = 2, f(0) = −2, f(2) = 2.', 'List each output once.', 'Answer: <b>{−2, −1, 2}</b>'], '{−2, −1, 2}'),
  XR('x9', 'relation', 'Exam style', {fx:'2x + 1', A:[1, 2, 3]}, {rng:'{3, 5, 7}'}, 'A = {1, 2, 3} and f : A → {1, 2, …, 10}, f(x) = 2x + 1. Find the range of f.', ['codomain {1, …, 10}'], 'the range', ['f(1) = 3, f(2) = 5, f(3) = 7, all inside the codomain.', 'The range is the outputs actually used, not the codomain.', 'Answer: <b>{3, 5, 7}</b>'], '{3, 5, 7}'),
  XN('x10', 'relation', 'Exam style', {}, {fn:false}, 'A = {1, 2, 3}. Is R = {(1, 2), (1, 3), (2, 4), (3, 5)} a function from A? (yes / no)', ['R as listed'], 'function or not', ['1 has two images, 2 and 3.', 'A function allows exactly one image for each input.', 'Answer: <b>no</b>'], NaN, 'no', {check:chkYN(false), ph:'yes or no'}),
  XN('x11', 'evaluate', 'Book Ex 2 style', {fx:'x² + 1'}, {}, 'f(x) = x² + 1. Find f(3) − f(−2).', ['f(x) = x² + 1'], 'f(3) − f(−2)', ['f(3) = 10, f(−2) = 4 + 1 = 5.', 'Answer: <b>5</b>'], 5, '5'),
  XN('x12', 'evaluate', 'Book Ex 5 style', {}, {}, 'f(x) = ax + b with f(0) = −1 and f(2) = 3. Find a and b.', ['f(0) = −1, f(2) = 3'], 'a and b', ['f(0) = b ⇒ b = −1.', 'f(2) = 2a − 1 = 3 ⇒ a = 2.', 'Answer: <b>a = 2, b = −1</b> (f(x) = 2x − 1)'], NaN, '2, −1', {check:chkNums([2, -1], true), ph:'a, b'}),
  XN('x13', 'evaluate', 'Exam style', {fx:'(2x + 1)/(x − 3)'}, {}, 'f(x) = (2x + 1)/(x − 3). Find f(4). Why can you not find f(3)?', ['f(x) = (2x + 1)/(x − 3)'], 'f(4)', ['f(4) = 9/1 = 9.', 'f(3) would divide by 0: 3 is not in the domain.', 'Answer: <b>9</b>'], 9, '9'),
  XR('x14', 'domain', 'Book style', {fx:'1/(x + 4)'}, {dom:'ℝ − {−4}'}, 'Find the domain of f(x) = 1/(x + 4).', ['a fraction'], 'the domain', ['Denominator ≠ 0: x + 4 ≠ 0.', 'Answer: <b>ℝ − {−4}</b>'], 'ℝ − {−4}'),
  XR('x15', 'domain', 'Book style', {fx:'√(x − 5)'}, {dom:'[5, ∞)'}, 'Find the domain of f(x) = √(x − 5).', ['a square root'], 'the domain', ['Inside ≥ 0: x − 5 ≥ 0.', 'x = 5 gives √0 = 0, allowed.', 'Answer: <b>[5, ∞)</b>'], '[5, ∞)'),
  XR('x16', 'domain', 'Exam style', {fx:'(x + 2)/(x² − 7x + 12)'}, {dom:'ℝ − {3, 4}'}, 'Find the domain of f(x) = (x + 2)/(x² − 7x + 12).', ['a rational function'], 'the domain', ['x² − 7x + 12 = (x − 3)(x − 4) ≠ 0.', 'The top being 0 at x = −2 is fine.', 'Answer: <b>ℝ − {3, 4}</b>'], 'ℝ − {3, 4}'),
  XR('x17', 'domain', 'Exam style', {fx:'log(x − 1) + √(4 − x)'}, {dom:'(1, 4]'}, 'Find the domain of f(x) = log(x − 1) + √(4 − x).', ['a log and a root'], 'the domain', ['log: x − 1 &gt; 0 ⇒ x &gt; 1.', '√: 4 − x ≥ 0 ⇒ x ≤ 4.', 'Both together (∩).', 'Answer: <b>(1, 4]</b>'], '(1, 4]'),
  XR('x18', 'domain', 'Exam style', {fx:'1/√(9 − x²)'}, {dom:'(−3, 3)'}, 'Find the domain of f(x) = 1/√(9 − x²).', ['a root in the denominator'], 'the domain', ['A root in the denominator: inside &gt; 0 (strict).', '9 − x² &gt; 0 ⇒ −3 &lt; x &lt; 3.', 'Answer: <b>(−3, 3)</b>'], '(−3, 3)'),
  XR('x19', 'domain', 'Exam style', {fx:'(x² − 4)/(x − 2)'}, {dom:'ℝ − {2}'}, 'Find the domain of f(x) = (x² − 4)/(x − 2).', ['as written'], 'the domain', ['Find the domain before cancelling: x − 2 ≠ 0.', 'Answer: <b>ℝ − {2}</b> (cancelling to x + 2 does not bring x = 2 back)'], 'ℝ − {2}'),
  XR('x20', 'range', 'Book Practice style', {fx:'(4 − x)/(x − 4)'}, {dom:'ℝ − {4}', rng:'{−1}'}, 'Find the range of f(x) = (4 − x)/(x − 4).', ['domain ℝ − {4}'], 'the range', ['4 − x = −(x − 4).', 'So f(x) = −1 for every x ≠ 4.', 'Answer: <b>{−1}</b>'], '{−1}'),
  XR('x21', 'bizdom', 'Commerce', {v:'q', fx:'120 − 3q', conds:['q ≥ 0', '120 − 3q ≥ 0']}, {dom:'[0, 40]'}, 'Demand: p = 120 − 3q (₹ per unit, q units). Find the sensible domain for the business.', ['p = 120 − 3q'], 'the business domain', ['Quantity: q ≥ 0.', 'Price: 120 − 3q ≥ 0 ⇒ q ≤ 40.', 'Answer: <b>[0, 40]</b>'], '[0, 40]'),
  XR('x22', 'bizdom', 'Commerce', {v:'q', fx:'(800 + 25q)/q', conds:['q > 0', 'q ≤ 500']}, {dom:'(0, 500]'}, 'Average cost A(q) = (800 + 25q)/q for a workshop that can make at most 500 units. Find the business domain.', ['capacity 500'], 'the business domain', ['Formula: q ≠ 0.', 'Business: q &gt; 0 (no average for zero units) and q ≤ 500.', 'Answer: <b>(0, 500]</b>'], '(0, 500]'),
  XN('x23', 'bizdom', 'Case study', {v:'t', fx:'30t − 5t²', dom:'[0, 6]'}, {dom:'[0, 6]', rng:'[0, 45]'}, 'A ball is thrown up from the ground: height h(t) = 30t − 5t² m until it lands. Find the sensible domain and the range.', ['h(t) = 30t − 5t²'], 'domain; range', ['It lands when 5t(6 − t) = 0: t = 0 or 6, so t ∈ [0, 6].', 'h = −5(t − 3)² + 45: the top is 45 m at t = 3.', 'Lowest: 0 at t = 0 and 6.', 'Answer: <b>domain [0, 6]; range [0, 45]</b>'], NaN, 'domain [0, 6]; range [0, 45]', DR('[0, 6]', '[0, 45]')),
  XR('x24', 'range', 'Book style', {fx:'x² − 1'}, {rng:'[−1, ∞)'}, 'Find the range of f(x) = x² − 1.', ['domain ℝ'], 'the range', ['x² ∈ [0, ∞).', '− 1: [−1, ∞), reached at x = 0.', 'Answer: <b>[−1, ∞)</b>'], '[−1, ∞)'),
  XR('x25', 'range', 'Book style', {fx:'|x| + 3'}, {rng:'[3, ∞)'}, 'Find the range of f(x) = |x| + 3.', ['domain ℝ'], 'the range', ['|x| ∈ [0, ∞).', '+ 3: [3, ∞).', 'Answer: <b>[3, ∞)</b>'], '[3, ∞)'),
  XR('x26', 'range', 'Exam style', {fx:'1/(x² + 4)'}, {rng:'(0, 1/4]'}, 'Find the range of f(x) = 1/(x² + 4).', ['domain ℝ'], 'the range', ['x² + 4 ∈ [4, ∞).', 'Reciprocal: swap the ends: 1/4 (at x = 0) down to 0 (never reached).', 'Answer: <b>(0, 1/4]</b>'], '(0, 1/4]'),
  XR('x27', 'range', 'Exam style', {fx:'(x − 1)/(x + 2)'}, {dom:'ℝ − {−2}', rng:'ℝ − {1}'}, 'Find the range of f(x) = (x − 1)/(x + 2).', ['domain ℝ − {−2}'], 'the range', ['y(x + 2) = x − 1 ⇒ x(y − 1) = −1 − 2y.', 'x = (1 + 2y)/(1 − y): needs y ≠ 1.', 'Answer: <b>ℝ − {1}</b>'], 'ℝ − {1}'),
  XR('x28', 'range', 'Exam style', {fx:'x²', dom:'[−2, 1]'}, {rng:'[0, 4]'}, 'Find the range of f(x) = x², x ∈ [−2, 1].', ['restricted domain'], 'the range', ['The vertex x = 0 is inside [−2, 1]: lowest value 0.', 'Ends: f(−2) = 4, f(1) = 1: highest 4.', 'Answer: <b>[0, 4]</b> (not [1, 4])'], '[0, 4]'),
  XR('x29', 'range', 'Exam style', {fx:'x² − 6x + 11'}, {rng:'[2, ∞)'}, 'Find the range of f(x) = x² − 6x + 11.', ['a quadratic, a = 1'], 'the range', ['Vertex x = 6/2 = 3; f(3) = 2.', 'f(x) = (x − 3)² + 2, a &gt; 0.', 'Answer: <b>[2, ∞)</b>'], '[2, ∞)'),
  XR('x30', 'range', 'Exam style', {fx:'2 + 3sin(x)'}, {rng:'[−1, 5]'}, 'Find the range of f(x) = 2 + 3 sin x.', ['domain ℝ'], 'the range', ['sin x ∈ [−1, 1].', '× 3: [−3, 3]; + 2: [−1, 5].', 'Answer: <b>[−1, 5]</b>'], '[−1, 5]'),
  XR('x31', 'range', 'Exam style', {pw:[['2x', 'x < 1'], ['5', 'x ≥ 1']]}, {rng:'(−∞, 2) ∪ {5}'}, `${pwHtml('f', [['2x', 'x &lt; 1'], ['5', 'x ≥ 1']])}. Find the range of f.`, ['two pieces'], 'the range', ['x &lt; 1 ⇒ 2x &lt; 2: (−∞, 2), with 2 not reached.', 'The right piece gives only 5.', 'Answer: <b>(−∞, 2) ∪ {5}</b>'], '(−∞, 2) ∪ {5}'),
  XN('x32', 'range', 'Exam style', {fx:'√(16 − x²)'}, {dom:'[−4, 4]', rng:'[0, 4]'}, 'Find the domain and range of f(x) = √(16 − x²).', ['a root'], 'domain; range', ['16 − x² ≥ 0 ⇒ −4 ≤ x ≤ 4.', 'x² ∈ [0, 16] ⇒ 16 − x² ∈ [0, 16] ⇒ √ ∈ [0, 4].', 'Answer: <b>domain [−4, 4]; range [0, 4]</b>'], NaN, 'domain [−4, 4]; range [0, 4]', DR('[−4, 4]', '[0, 4]')),
  XN('x33', 'range', 'Exam style', {fx:'1/√(x − 3)'}, {dom:'(3, ∞)', rng:'(0, ∞)'}, 'Find the domain and range of f(x) = 1/√(x − 3).', ['a root in the denominator'], 'domain; range', ['x − 3 &gt; 0 ⇒ x &gt; 3.', '√(x − 3) ∈ (0, ∞) ⇒ its reciprocal ∈ (0, ∞): never 0.', 'Answer: <b>domain (3, ∞); range (0, ∞)</b>'], NaN, 'domain (3, ∞); range (0, ∞)', DR('(3, ∞)', '(0, ∞)')),
  XN('x34', 'range', 'Exam style', {fx:'√(x² − 5x + 6)'}, {dom:'(−∞, 2] ∪ [3, ∞)', rng:'[0, ∞)'}, 'Find the domain and range of f(x) = √(x² − 5x + 6).', ['a root'], 'domain; range', ['(x − 2)(x − 3) ≥ 0 ⇒ outside the roots: x ≤ 2 or x ≥ 3.', 'There the inside takes every value ≥ 0, so √ takes every value ≥ 0.', 'Answer: <b>domain (−∞, 2] ∪ [3, ∞); range [0, ∞)</b>'], NaN, 'domain (−∞, 2] ∪ [3, ∞); range [0, ∞)', DR('(−∞, 2] ∪ [3, ∞)', '[0, ∞)')),
  XN('x35', 'range', 'Exam style', {fx:'(x² − 9)/(x − 3)'}, {dom:'ℝ − {3}', rng:'ℝ − {6}'}, 'Find the domain and range of f(x) = (x² − 9)/(x − 3).', ['as written'], 'domain; range', ['Domain from the formula as given: x ≠ 3.', 'For x ≠ 3, f(x) = x + 3, so y = x + 3 with x ≠ 3.', 'x ≠ 3 ⇒ y ≠ 6 (a hole at (3, 6)).', 'Answer: <b>domain ℝ − {3}; range ℝ − {6}</b>'], NaN, 'domain ℝ − {3}; range ℝ − {6}', DR('ℝ − {3}', 'ℝ − {6}')),
  XR('x36', 'range', 'Exam style', {fx:'x²/(1 + x²)'}, {rng:'[0, 1)'}, 'Find the range of f(x) = x²/(1 + x²).', ['domain ℝ'], 'the range', ['y(1 + x²) = x² ⇒ x² = y/(1 − y).', 'Need y ≠ 1 and y/(1 − y) ≥ 0 ⇒ 0 ≤ y &lt; 1.', 'Answer: <b>[0, 1)</b>'], '[0, 1)'),
  XN('x37', 'range', 'Exam style', {fx:'√(x² − 1)'}, {dom:'(−∞, −1] ∪ [1, ∞)', rng:'[0, ∞)'}, 'Find the domain and range of f(x) = √(x² − 1).', ['a root'], 'domain; range', ['x² − 1 ≥ 0 ⇒ x ≤ −1 or x ≥ 1.', 'There x² ∈ [1, ∞) ⇒ x² − 1 ∈ [0, ∞) ⇒ √ ∈ [0, ∞).', 'Answer: <b>domain (−∞, −1] ∪ [1, ∞); range [0, ∞)</b>'], NaN, 'domain (−∞, −1] ∪ [1, ∞); range [0, ∞)', DR('(−∞, −1] ∪ [1, ∞)', '[0, ∞)')),
  XN('x54', 'range', 'Exam style', {fx:'1/(4 − x²)'}, {dom:'ℝ − {−2, 2}', rng:'(−∞, 0) ∪ [1/4, ∞)'}, 'Find the domain and range of f(x) = 1/(4 − x²).', ['a fraction whose bottom changes sign'], 'domain; range',
    ['Domain: 4 − x² ≠ 0 ⇒ x ≠ ±2.', 'y ≠ 0 (the top is 1); 4 − x² = 1/y ⇒ x² = 4 − 1/y.', 'x² ≥ 0: 4 − 1/y ≥ 0. Multiply by y²: y(4y − 1) ≥ 0 ⇒ y ≤ 0 or y ≥ 1/4.', 'Remove y = 0: 1/4 is reached at x = 0; negative values come from |x| &gt; 2.', 'Answer: <b>domain ℝ − {−2, 2}; range (−∞, 0) ∪ [1/4, ∞)</b>'], NaN, 'domain ℝ − {−2, 2}; range (−∞, 0) ∪ [1/4, ∞)', DR('ℝ − {−2, 2}', '(−∞, 0) ∪ [1/4, ∞)')),
  XR('x38', 'range', 'Challenge', {fx:'(x² − x + 1)/(x² + x + 1)'}, {rng:'[1/3, 3]'}, 'Find the range of f(x) = (x² − x + 1)/(x² + x + 1).', ['domain ℝ (the bottom is never 0)'], 'the range', ['y(x² + x + 1) = x² − x + 1 ⇒ (y − 1)x² + (y + 1)x + (y − 1) = 0.', 'y = 1 gives x = 0 ✓.', 'y ≠ 1: real x needs (y + 1)² − 4(y − 1)² ≥ 0 ⇒ (3 − y)(3y − 1) ≥ 0.', 'Answer: <b>[1/3, 3]</b>'], '[1/3, 3]'),
  XR('x39', 'range', 'Commerce', {v:'q', fx:'100q − 2q²', dom:'[0, 50]'}, {rng:'[0, 1250]'}, 'Revenue R(q) = 100q − 2q² (₹) for demand p = 100 − 2q, q ∈ [0, 50]. Find the range of R.', ['q ∈ [0, 50]'], 'the range', ['Vertex q = 100/4 = 25, inside [0, 50]: R(25) = 1,250.', 'Ends: R(0) = R(50) = 0.', 'Answer: <b>[0, 1250]</b>'], '[0, 1250]'),
  XR('x40', 'range', 'Commerce', {fx:'(x − 3)/(2x + 1)', dom:'[0, ∞)'}, {rng:'[−3, 1/2)'}, 'A profit ratio is R(x) = (x − 3)/(2x + 1), x = units sold in thousands (x ≥ 0). Find the range of R on this business domain.', ['x ≥ 0'], 'the range', ['Solve y = (x − 3)/(2x + 1) for x: y(2x + 1) = x − 3 ⇒ x = (3 + y)/(1 − 2y).', 'The business needs x ≥ 0: (3 + y)/(1 − 2y) ≥ 0 ⇒ −3 ≤ y &lt; 1/2.', 'y = −3 at x = 0 (a loss); y = 1/2 is approached but never reached.', 'Answer: <b>[−3, 1/2)</b>'], '[−3, 1/2)'),
  XN('x41', 'graphs', 'Exam style', {}, {}, 'Find [−2.5] + [2.5], where [x] is the greatest integer function.', ['[x] = greatest integer ≤ x'], 'the sum', ['[−2.5] = −3 (go left).', '[2.5] = 2.', 'Answer: <b>−1</b>'], -1, '−1'),
  XR('x42', 'graphs', 'Exam style', {fx:'1/(x + 2) − 1'}, {dom:'ℝ − {−2}', rng:'ℝ − {−1}'}, 'Find the range of y = 1/(x + 2) − 1.', ['1/x shifted'], 'the range', ['1/x moved 2 left and 1 down.', 'The horizontal asymptote moves from y = 0 to y = −1.', 'Answer: <b>ℝ − {−1}</b>'], 'ℝ − {−1}'),
  XN('x43', 'graphs', 'Exam style', {fx:'x³ − x'}, {kind:'odd'}, 'Is f(x) = x³ − x even, odd or neither?', ['f(x) = x³ − x'], 'even / odd / neither', ['f(−x) = −x³ + x = −(x³ − x) = −f(x).', 'Answer: <b>odd</b>'], NaN, 'odd', {check:chkW(['odd']), ph:'even, odd or neither'}),
  XN('x44', 'combine', 'Book quick practice', {f:'x²', g:'3x + 1'}, {}, 'f(x) = x², g(x) = 3x + 1. Find (fog)(2) and (gof)(2).', ['f = x², g = 3x + 1'], '(fog)(2), (gof)(2)', ['(fog)(2) = f(g(2)) = f(7) = 49.', '(gof)(2) = g(f(2)) = g(4) = 13.', 'Answer: <b>49, 13</b>'], NaN, '49, 13', {check:chkNums([49, 13], true), ph:'fog(2), gof(2)'}),
  XR('x45', 'combine', 'Book quick practice', {fx:'x²/(3x + 1)'}, {dom:'ℝ − {−1/3}'}, 'f(x) = x², g(x) = 3x + 1. Find the domain of f/g.', ['f/g'], 'the domain', ['Remove the zeros of g: 3x + 1 = 0 at x = −1/3.', 'Answer: <b>ℝ − {−1/3}</b>'], 'ℝ − {−1/3}'),
  XN('x46', 'combine', 'Commerce', {}, {}, 'A ₹1,000 item: G(p) = 1.18p adds 18% GST and D(p) = p − 100 takes ₹100 off. Find D(G(1000)) − G(D(1000)).', ['G(p) = 1.18p, D(p) = p − 100'], 'the difference', ['D(G(1000)) = 1,180 − 100 = 1,080.', 'G(D(1000)) = 1.18 × 900 = 1,062.', 'Answer: <b>₹18</b> (the GST on the ₹100 discount)'], 18, '₹18'),
  XN('x47', 'combine', 'Commerce', {v:'q', fx:'(100q − 2q²) − (500 + 20q)'}, {}, 'R(q) = 100q − 2q² and C(q) = 500 + 20q. Find the profit (R − C)(10).', ['R and C'], 'P(10)', ['R(10) = 1,000 − 200 = 800.', 'C(10) = 700.', 'Answer: <b>₹100</b>'], 100, '₹100'),
  XN('x48', 'inverse', 'Exam style', {fx:'2x + 3', inv:'(x − 3)/2'}, {}, 'Find f⁻¹(x) for f(x) = 2x + 3.', ['f(x) = 2x + 3'], 'f⁻¹(x)', ['y = 2x + 3 ⇒ x = (y − 3)/2.', 'Swap the names.', 'Answer: <b>f⁻¹(x) = (x − 3)/2</b>'], NaN, '(x − 3)/2', {check:chkAlg(v => (v.x - 3) / 2), ph:'in terms of x'}),
  XN('x49', 'inverse', 'Exam style', {fx:'(x + 1)/(x − 2)', inv:'(2x + 1)/(x − 1)'}, {}, 'Find f⁻¹(x) for f(x) = (x + 1)/(x − 2).', ['f(x) = (x + 1)/(x − 2)'], 'f⁻¹(x)', ['y(x − 2) = x + 1 ⇒ x(y − 1) = 2y + 1.', 'x = (2y + 1)/(y − 1); swap the names.', 'Answer: <b>(2x + 1)/(x − 1)</b>'], NaN, '(2x + 1)/(x − 1)', {check:chkAlg(v => (2 * v.x + 1) / (v.x - 1)), ph:'in terms of x'}),
  XN('x50', 'inverse', 'Commerce', {fx:'1.18x', inv:'x/1.18'}, {}, 'A bill of ₹1,416 includes 18% GST. Find the price before GST.', ['bill = 1.18 × price'], 'the price', ['Undo the machine: divide by 1.18.', '1,416 ÷ 1.18 = 1,200.', 'Answer: <b>₹1,200</b> (not 1,416 − 18% = ₹1,161.12)'], 1200, '₹1,200'),
  XN('x51', 'graphs', 'Assertion–Reason', {fx:'2ˣ'}, {rng:'(0, ∞)'}, `Assertion (A): the range of f(x) = 2ˣ is ℝ.<br>Reason (R): 2ˣ &gt; 0 for every real x.<br><span class="note">${AR}</span>`, ['A and R'], 'the correct option', ['R is true: a positive base to any power is positive.', 'So 2ˣ never takes 0 or a negative value: the range is (0, ∞) and A is false. (The book prints “R” for the range of aˣ: a slip.)', 'Answer: <b>(d)</b>'], NaN, '(d)', {check:chkLetter('d'), ph:'a, b, c or d'}),
  XN('x52', 'combine', 'Assertion–Reason', {fx:'√x + x − 2'}, {dom:'[0, ∞)'}, `Assertion (A): the domain of f + g, where f(x) = √x and g(x) = x − 2, is [0, ∞).<br>Reason (R): the domain of f + g is D<sub>f</sub> ∩ D<sub>g</sub>.<br><span class="note">${AR}</span>`, ['A and R'], 'the correct option', ['R is the rule for f + g. True.', 'D<sub>f</sub> = [0, ∞), D<sub>g</sub> = ℝ: the common part is [0, ∞). A is true, found using R.', 'Answer: <b>(a)</b>'], NaN, '(a)', {check:chkLetter('a'), ph:'a, b, c or d'}),
  XN('x53', 'calc', 'Exam style', {fx:'x²'}, {}, 'Find the average rate of change of f(x) = x² from x = 1 to x = 3.', ['f(x) = x²'], 'the average rate', ['(f(3) − f(1))/(3 − 1) = (9 − 1)/2.', 'Answer: <b>4</b>'], 4, '4')
];
LAB.examples = EXF;
let EXFIL = 'all';
RF.ex = () => `
<section class="panel">${secHead('ex', `${EXF.length} exam-style questions: intervals, relations, domain, range, combining and inverses, with assertion–reason and commerce case studies. Write your answer first, then reveal one step at a time.`)}
 <p class="note">Type sets the way you would write them: <span class="mono">[4, ∞)</span>, <span class="mono">ℝ − {3}</span>, <span class="mono">(−∞, 2) ∪ {5}</span> or <span class="mono">x ≥ 4</span>. For “domain and range” type both, separated by a semicolon: <span class="mono">[−4, 4]; [0, 4]</span>.</p>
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
   17 · QUIZ · 18 · FORMULA SHEET
   ========================================================================================= */
RF.quiz = () => `<section class="panel">${secHead('quiz', 'Ten random questions from a bank of ' + QZ.bank.length + '. Each answer comes with its reason, and your best score is saved.')}<div id="quiz"></div></section>`;
AF.quiz = () => quizStart();
RF.sheet = () => `
<section class="panel">${secHead('sheet', 'Everything from this lab on one page. Read it the night before a test.')}
 ${table(['Idea', 'Rule', 'Example'], [
  ['Intervals', '( ) end not included, [ ] included · ∞ always takes ( · “or” = ∪ · “and” = ∩', '−3 &lt; x ≤ 5 → (−3, 5]'],
  ['Relation, function', 'relation ⊆ A × B · function: every element of A has exactly one image · vertical line test', 'n(A × B) = n(A)·n(B); 2<sup>mn</sup> relations'],
  ['Domain, codomain, range', 'domain = allowed inputs · codomain = announced output set · range = outputs actually reached ⊆ codomain', 'x² on {−2, …, 2} → ℤ: range {0, 1, 4}'],
  ['Domain breakers', 'denominator ≠ 0 · even root: inside ≥ 0 (&gt; 0 if in a denominator) · log: inside &gt; 0 · take ∩ of all conditions', 'log(x − 1) + √(4 − x): (1, 4]'],
  ['Business domain', 'formula domain ∩ what the situation allows (q ≥ 0, p ≥ 0, capacity)', 'p = 100 − 2q: [0, 50]'],
  ['Range: four tools', 'list (finite domain) · track the interval (x once) · solve y = f(x) for x · vertex of a quadratic', '1/(x² + 2): (0, 1/2]'],
  ['(ax + b)/(cx + d)', 'domain ℝ − {−d/c} · range ℝ − {a/c}', '(x + 1)/(x − 2): ℝ − {1}'],
  ['1/(a² − x²)', 'domain ℝ − {±a} · bottom ∈ (−∞, 0) ∪ (0, a²]: flip each piece · range (−∞, 0) ∪ [1/a², ∞) · 1/(x² − a²): (−∞, −1/a²] ∪ (0, ∞)', '1/(4 − x²): (−∞, 0) ∪ [1/4, ∞)'],
  ['Quadratic', 'vertex x = −b/2a · a &gt; 0: [k, ∞) · a &lt; 0: (−∞, k] · on [p, q] check the vertex and both ends', 'x² − 4x + 7: [3, ∞)'],
  ['Standard ranges', 'x², |x|, √x: [0, ∞) · 1/x: ℝ − {0} · aˣ: (0, ∞) · log x: ℝ · [x]: ℤ · sgn: {−1, 0, 1} · sin, cos: [−1, 1]', '2 + 3 sin x: [−1, 5]'],
  ['Shifts', 'f(x − h) + k: right h, up k · −f(x): flip in x-axis · f(−x): flip in y-axis · af(x): stretch', '(x − 2)² + 1: vertex (2, 1)'],
  ['Even, odd', 'even: f(−x) = f(x) (mirror in y-axis) · odd: f(−x) = −f(x)', 'x³ − x is odd'],
  ['Algebra of functions', 'f ± g, fg on D<sub>f</sub> ∩ D<sub>g</sub> · f/g: also g(x) ≠ 0 · fog = f(g(x)): g first', 'x², 3x + 1: fog = (3x + 1)²'],
  ['Inverse', 'y = f(x) → make x the subject → swap names · f must be one-one · mirror in y = x · f⁻¹ ≠ 1/f', '2x + 3 → (x − 3)/2']], {txt:true})}</section>
<section class="panel"><h3>Where marks are lost</h3><ul class="clean">
 <li>√(x − 4): writing (4, ∞) instead of [4, ∞). Only a root in a <b>denominator</b> needs a strict inequality.</li>
 <li>Cancelling before finding the domain: (x² − 4)/(x − 2) still excludes x = 2.</li>
 <li>Giving the codomain (ℤ, ℝ) when the range is asked.</li>
 <li>Dividing an inequality by a negative number and not flipping the sign.</li>
 <li>Range of x² on [−2, 1] given as [1, 4]: the vertex inside the interval gives 0.</li>
 <li>Writing ∞ with a square bracket, or “x ≤ ±3” for x² ≤ 9.</li>
 <li>fog done in the wrong order; f⁻¹ taken as 1/f; GST removed by subtracting 18% of the bill.</li>
 <li>Forgetting the business conditions (q ≥ 0, price ≥ 0, capacity) in a case study.</li></ul>
 <p class="note"><b>Book slips</b> (Class 11 Applied Maths, Ch 7.1): the table of standard functions prints the range of the exponential aˣ as <b>R</b>; it is <b>(0, ∞)</b>, because aˣ is always positive. In Ex 7 the domain of √x + (x − 2) is written once as <b>x &gt; 0</b>; x = 0 is allowed, so it is <b>[0, ∞)</b>. Every other example here was recomputed independently.</p></section>`;

/* =========================================================================================
   DRILLS (also feed each section's "+ 5 new examples" and the "+ random problem" buttons in the exam section)
   Every generator returns an item in its section's shape (t, tag, d, res, q, steps, biz) plus the answer fields
   (ans, ansText, check, ph). Sets are printed with fmtSet from the set machinery, so the printed answer, the checker
   and the picture all come from one computation; tests/testF07.py re-derives every one of them with SymPy.
   ========================================================================================= */
const DQ = (it, ans) => Object.assign(it, ans, {tag:'New', t:it.t || stripT(it.q).slice(0, 64)});
const NUM = (v, txt) => ({ans:v, ansText:txt == null ? fv(v) : txt});
const ltH = s => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pick2 = a => { const x = pick(a); let y; do { y = pick(a); } while (y === x); return [x, y]; };

defDrill('interval', {sec:'symbols', title:'Intervals', gens:[
  () => { const lo = rnd(-8, 3), hi = lo + rnd(2, 9), lc = rnd(0, 1), hc = rnd(0, 1), ineq = `${fv(lo)} ${lc ? '≤' : '<'} x ${hc ? '≤' : '<'} ${fv(hi)}`, set = fmtSet([Iv(lo, hi, lc, hc)]);
    return DQ(IV('', 'New', ineq, set, `Write ${ltH(ineq)} in interval form.`, [`${fv(lo)} ${lc ? 'is included (≤): “[”' : 'is not included (&lt;): “(”'}.`, `${fv(hi)} ${hc ? 'is included (≤): “]”' : 'is not included (&lt;): “)”'}.`, `Answer: <b>${set}</b>`]), RS(set)); },
  () => { const a = rnd(-9, 9), op = pick(['≥', '>', '≤', '<']), up = op === '≥' || op === '>', cl = op.length === 1 && (op === '≥' || op === '≤'), set = fmtSet([up ? Iv(a, INF, cl, 0) : Iv(-INF, a, 0, cl)]), ineq = `x ${op} ${fv(a)}`;
    return DQ(IV('', 'New', ineq, set, `Write ${ltH(ineq)} in interval form.`, [`${fv(a)} is ${cl ? 'included: square bracket' : 'not included: round bracket'}.`, `${up ? 'No upper end: it runs to ∞' : 'No lower end: it runs from −∞'}, which always takes a round bracket.`, `Answer: <b>${set}</b>`]), RS(set)); },
  () => { const r = rnd(-6, 6), a = nz(-4, 4), b = rnd(-9, 9), c = a * r + b, op = pick(['≥', '>', '≤', '<']), cl = op === '≥' || op === '≤', big = (op === '≥' || op === '>') === (a > 0);
    const set = fmtSet([big ? Iv(r, INF, cl, 0) : Iv(-INF, r, 0, cl)]), ineq = `${pp([a, b])} ${op} ${nn(c)}`, fl = {'≥':'≤', '>':'<', '≤':'≥', '<':'>'}, op2 = a < 0 ? fl[op] : op;
    return DQ(IV('', 'New', ineq, set, `Solve ${ltH(ineq)} and write the answer as an interval.`, [`${b ? (b > 0 ? 'Subtract ' + b : 'Add ' + -b) + ': ' : ''}${a === 1 ? '' : a === -1 ? '−' : nn(a)}x ${ltH(op)} ${nn(c - b)}.`, `Divide by ${nn(a)}${a < 0 ? ' and <b>flip</b> the sign (dividing by a negative)' : ''}: x ${ltH(op2)} ${nn(r)}.`, `Answer: <b>${set}</b>`]), RS(set)); },
  () => { const c = rnd(-5, 5), r = rnd(1, 6), lt = rnd(0, 1), eq = rnd(0, 1), op = lt ? (eq ? '≤' : '<') : (eq ? '≥' : '>');
    const S = lt ? [Iv(c - r, c + r, eq, eq)] : [Iv(-INF, c - r, 0, eq), Iv(c + r, INF, eq, 0)], set = fmtSet(S), ineq = `|${xm(c)}| ${op} ${r}`;
    return DQ(IV('', 'New', ineq, set, `Solve ${ltH(ineq)}.`, [`|${xm(c)}| is the distance of x from ${fv(c)}.`, lt ? `Within ${r} of ${fv(c)}: ${fv(c - r)} ${ltH(op)} x ${ltH(op)} ${fv(c + r)}.` : `At least ${r} away from ${fv(c)}: x ${eq ? '≤' : '&lt;'} ${fv(c - r)} or x ${eq ? '≥' : '&gt;'} ${fv(c + r)}.`, `Answer: <b>${set}</b>`]), RS(set)); }]});

defDrill('relation', {sec:'relations', title:'Relations & functions', gens:[
  () => { const m = rnd(2, 4), n = rnd(2, 3), k = rnd(0, 1);
    return DQ(I('', 'New', {}, {}, k ? `n(A) = ${m}, n(B) = ${n}. How many relations are there from A to B?` : `n(A) = ${m}, n(B) = ${n}. Find n(A × B).`, k ? [`A × B has ${m} × ${n} = ${m * n} pairs.`, `Each pair is in or out of a relation: 2<sup>${m * n}</sup> ways.`, `Answer: <b>${2 ** (m * n)}</b>`] : ['n(A × B) = n(A) · n(B).', `Answer: <b>${m * n}</b>`]), NUM(k ? 2 ** (m * n) : m * n)); },
  () => { const A = [1, 2, 3, 4], B = [2, 4, 6, 8, 10], pairs = A.map(x => [x, pick(B)]), bad = rnd(0, 2);
    let why = 'Every element of A has exactly one image.';
    if (bad === 1){ const i = rnd(0, 3); let y; do { y = pick(B); } while (y === pairs[i][1]); pairs.splice(i + 1, 0, [A[i], y]); why = `${A[i]} has two images: not allowed.`; }
    else if (bad === 2){ const i = rnd(0, 3); why = `${A[i]} has no image: every element of A needs one.`; pairs.splice(i, 1); }
    const txt = pairs.map(([x, y]) => `(${x}, ${y})`).join(', ');
    return DQ(I('', 'New', {A, B, nA:'A', nB:'B', pairs}, {fn:!bad}, `A = {1, 2, 3, 4}, B = {2, 4, 6, 8, 10}. Is R = {${txt}} a function from A to B? (yes / no)`, ['Check each element of A: exactly one arrow out?', why, `Answer: <b>${bad ? 'no' : 'yes'}</b>`]), {ans:NaN, ansText:bad ? 'no' : 'yes', check:chkYN(!bad), ph:'yes or no'}); },
  () => { const A = [1, 2, 3, 4], B = [2, 4, 6, 8, 10], pairs = A.map(x => [x, pick(B)]), rng = [...new Set(pairs.map(p => p[1]))].sort((p, q) => p - q), set = `{${rng.join(', ')}}`;
    return DQ(I('', 'New', {A, B, nA:'A', nB:'B', pairs}, {fn:true, rng:set}, `f : A → B with A = {1, 2, 3, 4}, B = {2, 4, 6, 8, 10} and f = {${pairs.map(([x, y]) => `(${x}, ${y})`).join(', ')}}. Find the range of f.`, ['The range is the set of images actually used (list each once).', `Codomain B = {2, 4, 6, 8, 10}; used: ${set}.`, `Answer: <b>${set}</b>`]), RS(set)); }]});

defDrill('evaluate', {sec:'machine', title:'Evaluate f(x)', gens:[
  () => { const c = [nz(-3, 3), rnd(-6, 6), rnd(-9, 9)], k = rnd(-4, 4), v = c[0] * k * k + c[1] * k + c[2], fx = pp(c);
    return DQ(MC('', 'New', {fx}, [k], `f(x) = ${fx}. Find f(${nn(k)}).`, [`Replace every x by (${nn(k)}).`, `${nn(c[0])}(${nn(k)})² + (${nn(c[1])})(${nn(k)}) + (${nn(c[2])})`, `Answer: <b>${nn(v)}</b>`]), NUM(v, nn(v))); },
  () => { const a = nz(-4, 4), b = rnd(-6, 6), c = rnd(-5, 5); let k; do { k = rnd(-5, 6); } while (k === c); const fx = `(${pp([a, b])})/(${xm(c)})`, p = a * k + b, q = k - c;
    return DQ(MC('', 'New', {fx}, [k, c], `f(x) = ${fx}. Find f(${nn(k)}). Which input jams the machine?`, [`Top: ${nn(a)}(${nn(k)}) + (${nn(b)}) = ${nn(p)}; bottom: ${nn(k)} − (${nn(c)}) = ${nn(q)}.`, `f(${nn(k)}) = ${nn(p)}/${nn(q)}.`, `x = ${nn(c)} makes the bottom 0: not in the domain.`, `Answer: <b>${frac(p, q)}</b>`]), NUM(p / q, frac(p, q))); },
  () => { const m = rnd(0, 4), A = shuffle([-3, -2, -1, 0, 1, 2, 3]).slice(0, 4).sort((p, q) => p - q), fx = m ? `x² − ${m}` : 'x²', outs = [...new Set(A.map(x => x * x - m))].sort((p, q) => p - q), set = `{${outs.map(nn).join(', ')}}`;
    return DQ(MC('', 'New', {fx}, A, `f(x) = ${fx} on the domain {${A.map(nn).join(', ')}}. Find the range.`, [A.map(x => `f(${nn(x)}) = ${nn(x * x - m)}`).join(', ') + '.', 'Equal outputs are listed once.', `Answer: <b>${set}</b>`]), RS(set)); }]});

defDrill('domain', {sec:'domain', title:'Find the domain', gens:[
  () => { const a = nz(-9, 9), set = `ℝ − {${fv(a)}}`, fx = `1/(${xm(a)})`; return DQ(DM('', 'New', fx, [['Fraction', `${xm(a)} ≠ 0`, `x ≠ ${fv(a)}`, set]], set), RS(set)); },
  () => { const a = nz(-9, 9), set = `[${fv(a)}, ∞)`, fx = `√(${xm(a)})`; return DQ(DM('', 'New', fx, [['Square root', `${xm(a)} ≥ 0`, `x ≥ ${fv(a)}`, set]], set), RS(set)); },
  () => { const a = nz(-9, 9), set = `(−∞, ${fv(a)}]`, fx = `√(${fv(a)} − x)`; return DQ(DM('', 'New', fx, [['Square root', `${fv(a)} − x ≥ 0`, `x ≤ ${fv(a)}`, set]], set), RS(set)); },
  () => { const a = nz(-9, 9), set = `(${fv(a)}, ∞)`, k = rnd(0, 1), fx = k ? `log(${xm(a)})` : `1/√(${xm(a)})`; return DQ(DM('', 'New', fx, [[k ? 'Log' : 'Root in a denominator', `${xm(a)} &gt; 0`, `x &gt; ${fv(a)}`, set]], set), RS(set)); },
  () => { const [a, b] = pick2([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), lo = Math.min(a, b), hi = Math.max(a, b), qd = pp([1, -(a + b), a * b]), set = `ℝ − {${fv(lo)}, ${fv(hi)}}`;
    return DQ(DM('', 'New', `1/(${qd})`, [['Fraction', `${qd} = (${xm(lo)})(${xm(hi)}) ≠ 0`, `x ≠ ${fv(lo)}, x ≠ ${fv(hi)}`, set]], set), RS(set)); },
  () => { const a = rnd(-5, 3), b = a + rnd(1, 6), S1 = `[${fv(a)}, ∞)`, S2 = `ℝ − {${fv(b)}}`, set = fmtSet(inter(S_(S1), S_(S2)));
    return DQ(DM('', 'New', `√(${xm(a)}) + 1/(${xm(b)})`, [['Square root', `${xm(a)} ≥ 0`, `x ≥ ${fv(a)}`, S1], ['Fraction', `${xm(b)} ≠ 0`, `x ≠ ${fv(b)}`, S2]], set), RS(set)); },
  () => { const a = rnd(1, 7), k = rnd(0, 1), set = k ? `[−${a}, ${a}]` : `(−∞, −${a}] ∪ [${a}, ∞)`, fx = k ? `√(${a * a} − x²)` : `√(x² − ${a * a})`;
    return DQ(DM('', 'New', fx, [['Square root', `${k ? a * a + ' − x²' : 'x² − ' + a * a} ≥ 0`, k ? `x² ≤ ${a * a}: between the roots, −${a} ≤ x ≤ ${a}` : `x² ≥ ${a * a}: outside the roots, x ≤ −${a} or x ≥ ${a}`, set]], set), RS(set)); }]});

defDrill('bizdom', {sec:'realdom', title:'Business domain', gens:[
  () => { const B = rnd(2, 5), cap = 5 * rnd(2, 12), A = B * cap, bdom = `[0, ${cap}]`;
    return DQ(BD('', 'New', {v:'q', fx:`${A} − ${B}q`, conds:['q ≥ 0', `${A} − ${B}q ≥ 0`]}, 'ℝ', bdom, `Demand: p = ${A} − ${B}q (₹ per unit, q units). Find the sensible domain for the business.`,
      ['Formula: a polynomial, every real q works.', 'Quantity: q ≥ 0.', `Price: ${A} − ${B}q ≥ 0 ⇒ q ≤ ${cap}.`, `Answer: <b>${bdom}</b>`], `At q = ${cap} the price falls to ₹0.`, `[0, ${A}]`), RS(bdom)); },
  () => { const F = 100 * rnd(2, 20), v = 5 * rnd(2, 12), cap = 50 * rnd(2, 20), bdom = `[0, ${cap}]`;
    return DQ(BD('', 'New', {v:'q', fx:`${F} + ${v}q`, conds:['q ≥ 0', `q ≤ ${cap}`]}, 'ℝ', bdom, `Cost C(q) = ${F} + ${v}q for a unit that can make at most ${cap} items a day. Find the business domain.`,
      ['Formula: every real q works.', `Output cannot be negative, and capacity caps it at ${cap}.`, `Answer: <b>${bdom}</b>`], `Over this domain the cost runs from ₹${F} (fixed cost) to ₹${F + v * cap}.`, `[${F}, ${F + v * cap}]`), RS(bdom)); },
  () => { const cap = pick([100, 200, 250, 500]), F = cap * rnd(1, 6), v = rnd(5, 40), bdom = `(0, ${cap}]`;
    return DQ(BD('', 'New', {v:'q', fx:`(${F} + ${v}q)/q`, conds:['q > 0', `q ≤ ${cap}`]}, 'ℝ − {0}', bdom, `Average cost A(q) = (${F} + ${v}q)/q, capacity ${cap} units. Find the business domain.`,
      ['Formula: q ≠ 0.', `Business: q &gt; 0 (an average needs at least some output) and q ≤ ${cap}.`, `Answer: <b>${bdom}</b>`], `The lowest average cost is at full capacity: ₹${v + F / cap}.`, `[${v + F / cap}, ∞)`), RS(bdom)); }]});

defDrill('range', {sec:'hline', title:'Range', gens:[
  () => { const k = rnd(-8, 8), fx = pp([1, 0, k]), rng = `[${fv(k)}, ∞)`; return DQ(HL('', 'New', {fx}, 'ℝ', rng, `Find the range of f(x) = ${fx}.`, ['x² ≥ 0, with 0 at x = 0.', `So ${fx} ≥ ${fv(k)}, and it grows without end.`, `Answer: <b>${rng}</b>`]), RS(rng)); },
  () => { const k = rnd(-6, 9), fx = pp([-1, 0, k]), rng = `(−∞, ${fv(k)}]`; return DQ(HL('', 'New', {fx}, 'ℝ', rng, `Find the range of f(x) = ${fx}.`, ['−x² ≤ 0, with 0 at x = 0.', `So the highest value is ${fv(k)}.`, `Answer: <b>${rng}</b>`]), RS(rng)); },
  () => { const a = rnd(-4, 4), k = rnd(-5, 6), fx = `|${xm(a)}|${k ? (k > 0 ? ' + ' + k : ' − ' + -k) : ''}`, rng = `[${fv(k)}, ∞)`;
    return DQ(HL('', 'New', {fx}, 'ℝ', rng, `Find the range of f(x) = ${fx}.`, [`|${xm(a)}| ≥ 0, with 0 at x = ${fv(a)}.`, `Add ${fv(k)}.`, `Answer: <b>${rng}</b>`]), RS(rng)); },
  () => { const k = pick([1, 2, 3, 4, 5, 8]), fx = `1/(x² + ${k})`, rng = `(0, ${fv(1 / k)}]`;
    return DQ(HL('', 'New', {fx}, 'ℝ', rng, `Find the range of f(x) = ${fx}.`, [`x² + ${k} ∈ [${k}, ∞).`, `Reciprocal: ${fv(1 / k)} at x = 0 (the largest), shrinking towards 0 but never reaching it.`, `Answer: <b>${rng}</b>`]), RS(rng)); },
  () => { const a = rnd(-3, 5), b = rnd(1, 4), fx = `${a ? nn(a) + ' + ' : ''}${b === 1 ? '' : b}sin(x)`, rng = `[${fv(a - b)}, ${fv(a + b)}]`;
    return DQ(HL('', 'New', {fx}, 'ℝ', rng, `Find the range of f(x) = ${fx.replace('sin(x)', 'sin x')}.`, ['sin x ∈ [−1, 1].', `× ${b}: [−${b}, ${b}]${a ? `; ${a > 0 ? '+ ' + a : '− ' + -a}: ${rng}` : ''}.`, `Answer: <b>${rng}</b>`]), RS(rng)); },
  () => { const a = rnd(-4, 4), k = rnd(-4, 6), fx = `√(${xm(a)})${k ? (k > 0 ? ' + ' + k : ' − ' + -k) : ''}`, dom = `[${fv(a)}, ∞)`, rng = `[${fv(k)}, ∞)`;
    return DQ(HL('', 'New', {fx, dom}, dom, rng, `Find the range of f(x) = ${fx}.`, [`Domain: x ≥ ${fv(a)}; there √(${xm(a)}) takes every value ≥ 0.`, `Add ${fv(k)}.`, `Answer: <b>${rng}</b>`]), RS(rng)); }]});

const trackSteps = (d, rng) => { const run = beltRun(d); return [`Start: ${d.v || 'x'} ∈ ${d.start}.`, ...run.slice(1).map(s => `${s.lab}: ${s.e} ∈ ${fmtSet(s.S)} (${s.why}).`), `Answer: <b>${rng}</b>`]; };
const trackItem = (start, ops, fx, q) => { const d = {start, ops, fx}, rng = fmtSet(beltRun(d).at(-1).S); return DQ(TR('', 'New', start, ops, fx, rng, q, trackSteps(d, rng)), RS(rng)); };
defDrill('track', {sec:'track', title:'Track the interval', gens:[
  () => { const m = pick([2, 3, -1, -2]), c = rnd(-6, 6), fx = pp([m, 0, c]); return trackItem('ℝ', [{t:'sq'}, {t:'mul', k:m}, ...(c ? [{t:'add', k:c}] : [])], fx, `Find the range of f(x) = ${fx} by tracking the interval.`); },
  () => { const p = rnd(-4, 1), q = p + rnd(2, 6), m = pick([-4, -3, -2, -1, 2, 3, 4]), c = rnd(-6, 6), fx = pp([m, c]), st = `[${fv(p)}, ${fv(q)}]`;
    return trackItem(st, [{t:'mul', k:m}, ...(c ? [{t:'add', k:c}] : [])], fx, `Find the range of f(x) = ${fx}, x ∈ ${st}.`); },
  () => { const k = rnd(1, 6), fx = `1/(x² + ${k})`; return trackItem('ℝ', [{t:'sq'}, {t:'add', k}, {t:'rec'}], fx, `Find the range of f(x) = ${fx} by tracking the interval.`); },
  () => { const m = pick([1, -1, 2, -3]), c = rnd(-5, 6), fx = (m === 1 ? '|x|' : m === -1 ? '−|x|' : m + '|x|') + (c ? (c > 0 ? ' + ' + c : ' − ' + -c) : '');
    return trackItem('ℝ', [{t:'abs'}, ...(m !== 1 ? [{t:'mul', k:m}] : []), ...(c ? [{t:'add', k:c}] : [])], fx, `Find the range of f(x) = ${fx}.`); },
  () => { const p = rnd(-4, -1), q = rnd(1, 4), st = `[${p}, ${q}]`; return trackItem(st, [{t:'sq'}], 'x²', `Find the range of f(x) = x², x ∈ ${st}. (Careful: 0 is inside.)`); }]});

defDrill('solve', {sec:'solve', title:'Solve for x', gens:[
  () => { let a, b, c, d; do { a = nz(-4, 4); b = rnd(-6, 6); c = pick([1, 2, -1]); d = rnd(-6, 6); } while (a * d - b * c === 0);
    const fx = `(${pp([a, b])})/(${pp([c, d])})`, dom = `ℝ − {${fv(-d / c)}}`, rng = `ℝ − {${fv(a / c)}}`, xy = `(${pp([-d, b], 'y')})/(${pp([c, -a], 'y')})`;
    return DQ(SV('', 'New', {fx, xy, xyTxt:'x = ' + xy, asym:{x:[-d / c], y:[a / c]}}, dom, rng, `Find the range of f(x) = ${fx}.`,
      [`Write y = ${fx} and multiply out: y(${pp([c, d])}) = ${pp([a, b])}.`, `Collect x: x(${pp([c, -a], 'y')}) = ${pp([-d, b], 'y')}.`, `x = ${xy}: it exists unless ${pp([c, -a], 'y')} = 0, i.e. y = ${fv(a / c)}.`, `Shortcut: (ax + b)/(cx + d) has range ℝ − {a/c}.`, `Answer: <b>${rng}</b>`]), RS(rng)); },
  () => { const a = pick([1, 2, 3]), A2 = a * a, k = rnd(0, 1), fx = k ? `1/(${A2} − x²)` : `1/(x² − ${A2})`, dom = `ℝ − {−${a}, ${a}}`, r = fv(1 / A2);
    const rng = fmtSet(k ? [Iv(-INF, 0), Iv(1 / A2, INF, true)] : [Iv(-INF, -1 / A2, 0, true), Iv(0, INF)]), xy = k ? `√(${A2} − 1/y)` : `√(${A2} + 1/y)`;
    return DQ(SV('', 'New', {fx, xy, xyTxt:'x = ±' + xy, asym:{x:[-a, a], y:[0]}}, dom, rng, `Find the range of f(x) = ${fx}.`,
      [`Domain: x ≠ ±${a}. The top is 1, so y ≠ 0.`, k ? `y = ${fx} ⇒ ${A2} − x² = 1/y ⇒ x² = ${A2} − 1/y.` : `y = ${fx} ⇒ x² − ${A2} = 1/y ⇒ x² = ${A2} + 1/y.`,
       k ? `Need ${A2} − 1/y ≥ 0. Multiply by y² (positive): ${A2 === 1 ? '' : A2}y² − y ≥ 0 ⇒ y(${A2 === 1 ? '' : A2}y − 1) ≥ 0 ⇒ y ≤ 0 or y ≥ ${r}.` : `Need ${A2} + 1/y ≥ 0. Multiply by y² (positive): ${A2 === 1 ? '' : A2}y² + y ≥ 0 ⇒ y(${A2 === 1 ? '' : A2}y + 1) ≥ 0 ⇒ y ≤ −${r} or y ≥ 0.`,
       `Remove y = 0 (${k ? `${r} is reached at x = 0` : `−${r} is reached at x = 0`}).`, `Answer: <b>${rng}</b>`]), RS(rng)); }]});

defDrill('quad', {sec:'quad', title:'Range of a quadratic', gens:[
  () => { const a = pick([1, -1, 2, -2]), h = rnd(-4, 4), k = rnd(-6, 8), c = [a, -2 * a * h, a * h * h + k], fx = pp(c), rng = a > 0 ? `[${fv(k)}, ∞)` : `(−∞, ${fv(k)}]`;
    return DQ(QD('', 'New', 'x', c, 'ℝ', rng, `Find the range of f(x) = ${fx}.`, [`Vertex x = −b/2a = ${fv(-c[1])}/${fv(2 * a)} = ${fv(h)}.`, `f(${fv(h)}) = ${fv(k)}, so f(x) = ${a === 1 ? '' : a === -1 ? '−' : a}(${xm(h)})² ${k < 0 ? '− ' + -k : '+ ' + k}.`, `a ${a > 0 ? '&gt; 0: the U opens up; ' + fv(k) + ' is the lowest value' : '&lt; 0: it opens down; ' + fv(k) + ' is the highest value'}.`, `Answer: <b>${rng}</b>`]), RS(rng)); },
  () => { const B = pick([1, 2, 5]), m = 5 * rnd(1, 10), P = 2 * B * m, dom = `[0, ${2 * m}]`, top = B * m * m, rng = `[0, ${top}]`;
    return DQ(QD('', 'New', 'q', [-B, P, 0], dom, rng, `Demand p = ${P} − ${B}q gives revenue R(q) = ${pp([-B, P, 0], 'q')} on ${dom}. Find the range of R.`, [`Vertex q = ${P}/${2 * B} = ${m}, inside ${dom}.`, `R(${m}) = ${top}: the top.`, `Ends: R(0) = R(${2 * m}) = 0.`, `Answer: <b>${rng}</b>`], `Revenue peaks at ₹${top} when ${m} units are sold; selling more lowers the price too much.`), RS(rng)); }]});

const STDL = [['x²', 'ℝ', '[0, ∞)'], ['x³', 'ℝ', 'ℝ'], ['1/x', 'ℝ − {0}', 'ℝ − {0}'], ['√x', '[0, ∞)', '[0, ∞)'], ['|x|', 'ℝ', '[0, ∞)'], ['2ˣ', 'ℝ', '(0, ∞)'], ['log x', '(0, ∞)', 'ℝ'], ['[x]', 'ℝ', 'ℤ'], ['sgn x', 'ℝ', '{−1, 0, 1}'], ['sin x', 'ℝ', '[−1, 1]'], ['cos x', 'ℝ', '[−1, 1]'], ['(1/2)ˣ', 'ℝ', '(0, ∞)']];
defDrill('standard', {sec:'standard', title:'Standard functions', gens:[
  () => { let v; do { v = rnd(-95, 95) / 10; } while (Number.isInteger(v)); const a = Math.floor(v);
    return DQ(I('', 'New', {}, {}, `Find [${fv(v)}], where [x] is the greatest integer function.`, [`[x] = the greatest integer ≤ x: ${v < 0 ? 'go left (down) to the next integer' : 'drop the decimal part'}.`, `Answer: <b>${nn(a)}</b>`]), NUM(a, nn(a))); },
  () => { const xs = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], s = xs.reduce((p, x) => p + Math.sign(x), 0);
    return DQ(I('', 'New', {}, {}, `Find sgn(${nn(xs[0])}) + sgn(${nn(xs[1])}) + sgn(${nn(xs[2])}).`, [xs.map(x => `sgn(${nn(x)}) = ${nn(Math.sign(x))}`).join(', ') + '.', `Answer: <b>${nn(s)}</b>`]), NUM(s, nn(s))); },
  () => { const [n, dm, rg] = pick(STDL), k = rnd(0, 1);
    return DQ(I('', 'New', {}, {dom:dm, rng:rg}, `State the ${k ? 'range' : 'domain'} of f(x) = ${n}.`, [`f(x) = ${n}: domain ${dm}, range ${rg}.`, `Answer: <b>${k ? rg : dm}</b>`]), RS(k ? rg : dm)); }]});

const BD0 = {'x²':['ℝ', '[0, ∞)'], '|x|':['ℝ', '[0, ∞)'], '√x':['[0, ∞)', '[0, ∞)'], '1/x':['ℝ − {0}', 'ℝ − {0}']};
const tfTxt = (base, a, h, k) => { const inner = h ? xm(h) : 'x', A = a === 1 ? '' : a === -1 ? '−' : String(a);
  const body = base === 'x²' ? (h ? `(${inner})²` : 'x²') : base === '|x|' ? `|${inner}|` : base === '√x' ? (h ? `√(${inner})` : '√x') : `${a === 1 ? '1' : a === -1 ? '−1' : A}/${h ? '(' + inner + ')' : 'x'}`;
  return (base === '1/x' ? body : A + body) + (k ? (k > 0 ? ' + ' + k : ' − ' + -k) : ''); };
defDrill('transform', {sec:'transform', title:'Shifts & stretches', gens:[
  () => { const base = pick(Object.keys(BD0)), a = pick([1, 1, -1, 2]), h = rnd(-4, 4), k = rnd(-4, 4), fx = tfTxt(base, a, h, k);
    const dom = fmtSet(shiftS(S_(BD0[base][0]), h)), rng = fmtSet(shiftS(scaleS(S_(BD0[base][1]), a), k)), askD = base === '√x' && rnd(0, 1), ans = askD ? dom : rng;
    const mv = [h ? `${h > 0 ? 'right' : 'left'} ${Math.abs(h)}` : '', k ? `${k > 0 ? 'up' : 'down'} ${Math.abs(k)}` : '', a < 0 ? 'flipped over the x-axis' : '', Math.abs(a) > 1 ? `stretched by ${Math.abs(a)}` : ''].filter(Boolean).join(', ') || 'unchanged';
    return DQ(TF('', 'New', {base, a, h, k, win:{x0:h - 6, x1:h + 6, y0:k - 6, y1:k + 6}, ...(base === '1/x' ? {asym:{x:[h], y:[k]}} : {})}, fx, dom, rng, `y = ${fx} is the graph of y = ${base} moved. Describe the move and find its ${askD ? 'domain' : 'range'}.`,
      [`Inside the bracket: ${h ? `x ${h > 0 ? '−' : '+'} ${Math.abs(h)} moves it ${h > 0 ? 'right' : 'left'} ${Math.abs(h)} (opposite to the sign)` : 'no left/right move'}.`, `Outside: ${a < 0 ? 'the minus flips it over the x-axis; ' : ''}${Math.abs(a) > 1 ? `× ${Math.abs(a)} stretches it; ` : ''}${k ? `${k > 0 ? '+' : '−'} ${Math.abs(k)} moves it ${k > 0 ? 'up' : 'down'}` : 'no up/down move'}.`, `Move: ${mv}. Parent ${askD ? 'domain ' + BD0[base][0] : 'range ' + BD0[base][1]} → ${ans}.`, `Answer: <b>${ans}</b>`]), RS(ans)); },
  () => { const L = [['x⁴ + x²', 'even'], ['x³ + 2x', 'odd'], ['x² + x', 'neither'], ['|x| + 1', 'even'], ['x⁵ − x³', 'odd'], ['x³ + 1', 'neither'], ['5x', 'odd'], ['x² − 7', 'even']], [fx, kind] = pick(L);
    return DQ(I('', 'New', {fx}, {kind}, `Is f(x) = ${fx} even, odd or neither?`, ['Replace x by −x and compare with f(x) and −f(x).', kind === 'even' ? 'Only even powers (or |x|): f(−x) = f(x).' : kind === 'odd' ? 'Only odd powers: f(−x) = −f(x).' : 'Even and odd parts mixed: f(−x) is neither f(x) nor −f(x).', `Answer: <b>${kind}</b>`]), {ans:NaN, ansText:kind, check:chkW([kind]), ph:'even, odd or neither'}); }]});

const cbWin = d => autoWin({}, opF(d));
defDrill('combine', {sec:'combine', title:'Combine & compose', gens:[
  () => { const p = rnd(-5, 5), m = nz(-3, 3), c = rnd(-5, 5), k = rnd(-3, 3), f = pp([1, 0, p]), g = pp([m, c]), gk = m * k + c, v = gk * gk + p, d = {f, g, op:'fog'};
    return DQ(CB('', 'New', Object.assign(d, {win:cbWin(d)}), `(${g})²${p ? (p > 0 ? ' + ' + p : ' − ' + -p) : ''}`, 'ℝ', `f(x) = ${f}, g(x) = ${g}. Find (fog)(${nn(k)}).`, [`fog: g first. g(${nn(k)}) = ${nn(gk)}.`, `f(${nn(gk)}) = ${nn(gk * gk)}${p ? (p > 0 ? ' + ' + p : ' − ' + -p) : ''}.`, `Answer: <b>${nn(v)}</b>`]), NUM(v, nn(v))); },
  () => { const p = rnd(-5, 5), m = nz(-3, 3), c = rnd(-5, 5), k = rnd(-3, 3), f = pp([1, 0, p]), g = pp([m, c]), fk = k * k + p, v = m * fk + c, d = {f, g, op:'gof'};
    return DQ(CB('', 'New', Object.assign(d, {win:cbWin(d)}), pp([m, 0, m * p + c]), 'ℝ', `f(x) = ${f}, g(x) = ${g}. Find (gof)(${nn(k)}).`, [`gof: f first. f(${nn(k)}) = ${nn(fk)}.`, `g(${nn(fk)}) = ${nn(m)}(${nn(fk)}) + (${nn(c)}).`, `Answer: <b>${nn(v)}</b>`]), NUM(v, nn(v))); },
  () => { const p = rnd(-6, 6), m = nz(-3, 3), c = nz(-6, 6), f = pp([1, p]), g = pp([m, c]), dom = `ℝ − {${fv(-c / m)}}`, d = {f, g, op:'÷'};
    return DQ(CB('', 'New', Object.assign(d, {win:cbWin(d)}), `(${f})/(${g})`, dom, `f(x) = ${f}, g(x) = ${g}. Find the domain of f/g.`, ['f and g are both defined on ℝ.', `Remove the zeros of g: ${g} = 0 at x = ${fv(-c / m)}.`, `Answer: <b>${dom}</b>`]), RS(dom)); },
  () => { const m = nz(-4, 4), c = rnd(-6, 6), k = rnd(-4, 4), g = pp([m, c]), v = k * k + m * k + c, d = {f:'x²', g, op:'+'};
    return DQ(CB('', 'New', Object.assign(d, {win:cbWin(d)}), pp([1, m, c]), 'ℝ', `f(x) = x², g(x) = ${g}. Find (f + g)(${nn(k)}).`, [`f(${nn(k)}) = ${k * k}, g(${nn(k)}) = ${nn(m * k + c)}.`, `Add the outputs.`, `Answer: <b>${nn(v)}</b>`]), NUM(v, nn(v))); }]});

const linInv = (a, b) => a === 1 ? xm(b) : `(${xm(b)})/${a < 0 ? '(' + nn(a) + ')' : a}`;
defDrill('inverse', {sec:'inverse', title:'Inverse', gens:[
  () => { const a = pick([1, 2, 3, 4, 5, -2, -3]), b = nz(-9, 9), fx = pp([a, b]), inv = linInv(a, b);
    return DQ(IN('', 'New', {fx, inv, win:{x0:-10, x1:10, y0:-10, y1:10}}, `Find f⁻¹(x) for f(x) = ${fx}.`, [`y = ${fx} ⇒ ${a === 1 ? '' : a === -1 ? '−' : nn(a)}x = ${xm(b).replace('x', 'y')}.`, `x = ${linInv(a, b).replace(/x/g, 'y')}; swap the names.`, `Answer: <b>f⁻¹(x) = ${inv}</b>`]), {ans:NaN, ansText:inv, check:chkAlg(v => (v.x - b) / a), ph:'in terms of x'}); },
  () => { const a = pick([2, 3, 4, 5, -2]), b = rnd(-9, 9), r = rnd(-6, 6), y = a * r + b, fx = pp([a, b]);
    return DQ(IN('', 'New', {fx, inv:linInv(a, b), win:{x0:-10, x1:10, y0:-10, y1:10}}, `f(x) = ${fx}. Find f⁻¹(${nn(y)}) (the input that gives ${nn(y)}).`, [`Solve ${fx} = ${nn(y)}.`, `${nn(a)}x = ${nn(y - b)} ⇒ x = ${nn(r)}.`, `Answer: <b>${nn(r)}</b>`]), NUM(r, nn(r))); },
  () => { const rt = pick([5, 18]), P = 100 * rnd(2, 40), bill = +(P * (1 + rt / 100)).toFixed(2), k = 1 + rt / 100;
    return DQ(IN('', 'New', {fx:`${k}x`, inv:`x/${k}`, win:{x0:0, x1:bill * 1.15, y0:0, y1:bill * 1.15}}, `A bill of ₹${fmt(bill, 2)} includes ${rt}% GST. Find the price before GST.`, [`Bill = ${k} × price: the inverse divides by ${k}.`, `${fmt(bill, 2)} ÷ ${k} = ${P}.`, `Answer: <b>₹${P}</b> (subtracting ${rt}% of the bill gives the wrong ₹${fmt(bill * (1 - rt / 100), 2)})`],
      'Removing a percentage that was added is division, not subtraction.'), NUM(P, '₹' + P)); }]});

/* =========================================================================================
   QUIZ BANK and READINESS CHECK
   ========================================================================================= */
const ARO = ['Both A and R are true, and R explains A', 'Both are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'];
QZ.bank = [
  {q:'The interval form of −2 &lt; x ≤ 5 is', opts:['(−2, 5]', '[−2, 5)', '(−2, 5)', '[−2, 5]'], a:0, why:'−2 is excluded (&lt;): round; 5 is included (≤): square.'},
  {q:'x ≥ 3 is written as', opts:['[3, ∞)', '[3, ∞]', '(3, ∞)', '(−∞, 3]'], a:0, why:'3 is included; ∞ always gets a round bracket.'},
  {q:'Solve 3 − 2x &gt; 7.', opts:['x &lt; −2', 'x &gt; −2', 'x &gt; 2', 'x &lt; 2'], a:0, why:'−2x &gt; 4; dividing by −2 flips the sign.'},
  {q:'Solve x² ≤ 9.', opts:['[−3, 3]', 'x ≤ ±3', 'x ≤ 3', '(−∞, −3] ∪ [3, ∞)'], a:0, why:'(x − 3)(x + 3) ≤ 0 lives between the roots.'},
  {q:'If n(A) = 3 and n(B) = 2, then n(A × B) =', opts:['6', '5', '8', '9'], a:0, why:'n(A × B) = n(A) · n(B).'},
  {q:'Number of relations from A to B if n(A) = 2, n(B) = 3:', opts:['64', '6', '8', '9'], a:0, why:'6 pairs, each in or out: 2⁶.'},
  {q:'If (x + 1, y − 2) = (3, 1), then (x, y) =', opts:['(2, 3)', '(3, 1)', '(4, −1)', '(2, −1)'], a:0, why:'x + 1 = 3 and y − 2 = 1.'},
  {q:'Which relation on A = {1, 2, 3} is NOT a function?', opts:['{(1, 2), (1, 3), (2, 4), (3, 5)}', '{(1, 1), (2, 1), (3, 1)}', '{(1, 2), (2, 3), (3, 1)}', '{(1, 3), (2, 3), (3, 3)}'], a:0, why:'1 has two images.'},
  {q:'f : ℕ → ℕ, f(x) = x − 1 is not a function because', opts:['f(1) = 0 ∉ ℕ', 'it is not linear', 'two inputs share an output', 'ℕ is infinite'], a:0, why:'An output outside the codomain breaks the function.'},
  {q:'The vertical line test checks whether', opts:['a graph is a function', 'y is in the range', 'a function is even', 'a function has an inverse'], a:0, why:'A vertical line meeting the graph twice means one input has two outputs.'},
  {q:'A = {−2, −1, 0, 1, 2}, f : A → ℤ, f(x) = x². The range is', opts:['{0, 1, 4}', 'ℤ', '{−4, …, 4}', '{0, 1, 2, 4}'], a:0, why:'Outputs 4, 1, 0, 1, 4. ℤ is the codomain.'},
  {q:'Domain of 1/(x − 3)', opts:['ℝ − {3}', '(3, ∞)', 'ℝ − {−3}', 'ℝ'], a:0, why:'Denominator ≠ 0.'},
  {q:'Domain of √(x − 4)', opts:['[4, ∞)', '(4, ∞)', '(−∞, 4]', 'ℝ'], a:0, why:'x − 4 ≥ 0; √0 = 0 is allowed.'},
  {q:'Domain of log(x − 2)', opts:['(2, ∞)', '[2, ∞)', 'ℝ − {2}', '(−∞, 2)'], a:0, why:'log needs a strictly positive input.'},
  {q:'Domain of 1/√(9 − x²)', opts:['(−3, 3)', '[−3, 3]', 'ℝ − {±3}', '(−∞, −3) ∪ (3, ∞)'], a:0, why:'A root in the denominator: inside &gt; 0.'},
  {q:'Domain of √(x² − 4)', opts:['(−∞, −2] ∪ [2, ∞)', '[2, ∞)', '[−2, 2]', 'ℝ'], a:0, why:'x² − 4 ≥ 0 outside the roots.'},
  {q:'Domain of (x² − 4)/(x − 2)', opts:['ℝ − {2}', 'ℝ', 'ℝ − {−2}', 'ℝ − {4}'], a:0, why:'Find the domain before cancelling.'},
  {q:'Domain of √x + √(4 − x)', opts:['[0, 4]', '(0, 4)', '[0, ∞)', 'ℝ'], a:0, why:'x ≥ 0 and x ≤ 4 together.'},
  {q:'Range of x² + 2', opts:['[2, ∞)', 'ℝ', '(2, ∞)', '[0, ∞)'], a:0, why:'x² ≥ 0, reached at x = 0.'},
  {q:'Range of 1/(x² + 1)', opts:['(0, 1]', '[0, 1]', '(0, 1)', '[1, ∞)'], a:0, why:'1 at x = 0; 0 only approached.'},
  {q:'Range of x²/(1 + x²)', opts:['[0, 1)', '[0, 1]', '(0, 1)', 'ℝ'], a:0, why:'0 at x = 0; the top is always smaller than the bottom.'},
  {q:'Range of 1/(4 − x²)', opts:['(−∞, 0) ∪ [1/4, ∞)', 'ℝ − {0}', '[1/4, ∞)', '(0, 1/4]'], a:0, why:'x² = 4 − 1/y ≥ 0 ⇒ y(4y − 1) ≥ 0 ⇒ y ≤ 0 or y ≥ 1/4; y ≠ 0.'},
  {q:'Range of 1/(x² − 9)', opts:['(−∞, −1/9] ∪ (0, ∞)', '(−∞, 0) ∪ [1/9, ∞)', 'ℝ − {0}', '(0, ∞)'], a:0, why:'x² − 9 ∈ [−9, 0) ∪ (0, ∞); flip each piece.'},
  {q:'Range of (x + 1)/(x − 2)', opts:['ℝ − {1}', 'ℝ − {2}', 'ℝ − {−1}', 'ℝ'], a:0, why:'x = (2y + 1)/(y − 1) needs y ≠ 1.'},
  {q:'Range of −|x|', opts:['(−∞, 0]', '[0, ∞)', 'ℝ', '(−∞, 0)'], a:0, why:'|x| ∈ [0, ∞); × (−1) flips.'},
  {q:'Range of √(9 − x²)', opts:['[0, 3]', '[0, 9]', '[−3, 3]', '(0, 3)'], a:0, why:'9 − x² runs from 0 to 9 on [−3, 3].'},
  {q:'Range of x² for x ∈ [−1, 2]', opts:['[0, 4]', '[1, 4]', '[−1, 4]', '[0, 2]'], a:0, why:'The vertex x = 0 is inside the domain.'},
  {q:'Range of x² − 4x + 7', opts:['[3, ∞)', '[7, ∞)', '(−∞, 3]', '[2, ∞)'], a:0, why:'Vertex x = 2, f(2) = 3, a &gt; 0.'},
  {q:'Range of 3 + 2 sin x', opts:['[1, 5]', '[−1, 1]', '[3, 5]', '[2, 4]'], a:0, why:'2 sin x ∈ [−2, 2]; + 3.'},
  {q:'Range of 2 − 3x for x &gt; 0', opts:['(−∞, 2)', '(−∞, 2]', '(2, ∞)', 'ℝ'], a:0, why:'−3x &lt; 0, so 2 − 3x &lt; 2; 2 is not reached.'},
  {q:'Range of f(x) = x + 2 (x &lt; 0), 3 (x ≥ 0)', opts:['(−∞, 2) ∪ {3}', '(−∞, 3]', '(−∞, 2] ∪ {3}', 'ℝ'], a:0, why:'Left piece below 2 (open); right piece just 3.'},
  {q:'A horizontal line y = c meets the graph. This means', opts:['c is in the range', 'c is in the domain', 'f is not a function', 'f is even'], a:0, why:'f(x) = c has a solution.'},
  {q:'Which tool fits (2x + 1)/(x − 3) best?', opts:['Solve for x', 'List', 'Track the interval', 'Complete the square'], a:0, why:'x appears twice, so tracking breaks down.'},
  {q:'[−2.5] =', opts:['−3', '−2', '2', '−2.5'], a:0, why:'The greatest integer ≤ −2.5.'},
  {q:'sgn(−7) + sgn(0) + sgn(4) =', opts:['0', '1', '−1', '−3'], a:0, why:'−1 + 0 + 1.'},
  {q:'(gof)(x) means', opts:['g(f(x))', 'f(g(x))', 'f(x) · g(x)', 'g(x)/f(x)'], a:0, why:'Apply f first, then g.'},
  {q:'f(x) = x + 1, g(x) = x². (gof)(x) =', opts:['(x + 1)²', 'x² + 1', 'x² + x', '2x + 1'], a:0, why:'g(f(x)) = (x + 1)².'},
  {q:'Compared with y = f(x), y = f(x − 2) is', opts:['2 right', '2 left', '2 up', '2 down'], a:0, why:'Inside the bracket moves opposite to the sign.'},
  {q:'Which function is odd?', opts:['x³ + x', 'x² + 1', '|x|', 'x² + x'], a:0, why:'f(−x) = −x³ − x = −f(x).'},
  {q:'Inverse of f(x) = 2x + 3', opts:['(x − 3)/2', '1/(2x + 3)', '(x + 3)/2', '2x − 3'], a:0, why:'y = 2x + 3 ⇒ x = (y − 3)/2.'},
  {q:'lim<sub>x→1</sub> (x² − 1)/(x − 1) =', opts:['2', '0', '1', 'undefined'], a:0, why:'It equals x + 1 for x ≠ 1.'},
  {q:'Average rate of change of x² from x = 1 to x = 3', opts:['4', '2', '8', '9'], a:0, why:'(9 − 1)/(3 − 1).'},
  {q:'Demand p = 60 − 3q. The sensible domain for the business is', opts:['[0, 20]', 'ℝ', '[0, 60]', '(0, 20)'], a:0, why:'q ≥ 0 and 60 − 3q ≥ 0.'},
  {q:'Book value B(t) = 40,000 − 5,000t for t ∈ [0, 6]. Its range is', opts:['[10,000, 40,000]', '[0, 40,000]', '[−5,000, 40,000]', '[5,000, 40,000]'], a:0, why:'B(0) = 40,000; B(6) = 10,000; it falls steadily.'},
  {q:'A bill of ₹590 includes 18% GST. The price before GST is', opts:['₹500', '₹483.80', '₹472', '₹508'], a:0, why:'590 ÷ 1.18 = 500. Subtracting 18% of 590 is wrong.'},
  {q:'Demand p = 50 − q. Revenue R(q) = p · q is', opts:['50q − q²', '50 − q²', '50 − 2q', '(50 − q)/q'], a:0, why:'Multiply the two functions: (50 − q) · q.'},
  {q:'The average cost (600 + 10q)/q is not defined at', opts:['q = 0', 'q = 10', 'q = 60', 'q = −60'], a:0, why:'Division by q.'},
  {q:'A: the domain of log(x − 2) is [2, ∞).<br>R: log is defined only for positive inputs.', type:'Assertion–Reason', opts:ARO, a:3, why:'log 0 is undefined, so x = 2 is excluded: A is false. R is true.'},
  {q:'A: f(x) = x² on ℝ has no inverse.<br>R: x² is not one-one on ℝ.', type:'Assertion–Reason', opts:ARO, a:0, why:'2 and −2 give 4, so it cannot be undone: R explains A.'},
  {q:'A: the range of aˣ (a &gt; 0, a ≠ 1) is (0, ∞).<br>R: aˣ &gt; 0 for every real x.', type:'Assertion–Reason', opts:ARO, a:0, why:'Every positive output is reached and nothing else, because of R. (The book’s “R” for this range is a slip.)'}];
const READY = [
  {s:'symbols', q:'Which number is in the interval (2, 5]?', opts:['5', '2', '6', '1'], a:0, why:'2 is excluded, 5 is included.'},
  {s:'symbols', q:'−2x &gt; 6 gives', opts:['x &lt; −3', 'x &gt; −3', 'x &gt; 3', 'x &lt; 3'], a:0, why:'Divide by −2 and flip.'},
  {s:'relations', q:'A = {1, 2}, B = {a, b}. How many pairs does A × B have?', opts:['4', '2', '3', '8'], a:0, why:'2 × 2.'},
  {s:'machine', q:'f(x) = x² − 3. f(−2) =', opts:['1', '−7', '7', '−1'], a:0, why:'4 − 3.'},
  {s:'domain', q:'Which value can NOT be put into 1/(x − 5)?', opts:['5', '0', '−5', '1'], a:0, why:'It makes the bottom 0.'},
  {s:'domain', q:'√(x − 1) is a real number when', opts:['x ≥ 1', 'x &gt; 1', 'x ≤ 1', 'x ≠ 1'], a:0, why:'Inside ≥ 0.'},
  {s:'realdom', q:'In p = 80 − 4q, the largest sensible quantity is', opts:['20', '80', '4', '320'], a:0, why:'Price 0 at q = 20.'},
  {s:'hline', q:'The smallest value of x² + 5 is', opts:['5', '0', '−5', 'none'], a:0, why:'x² ≥ 0.'},
  {s:'track', q:'If 2 ≤ t ≤ 4, then 1/t lies in', opts:['[1/4, 1/2]', '[1/2, 1/4]', '[2, 4]', '(0, 1)'], a:0, why:'Reciprocal swaps the ends.'},
  {s:'solve', q:'Make x the subject: y = 3x − 6.', opts:['x = (y + 6)/3', 'x = 3y + 6', 'x = (y − 6)/3', 'x = y/3 − 6'], a:0, why:'Add 6, divide by 3.'},
  {s:'quad', q:'The vertex of y = (x − 2)² + 3 is', opts:['(2, 3)', '(−2, 3)', '(3, 2)', '(2, −3)'], a:0, why:'Read h and k.'},
  {s:'standard', q:'Which graph is a V-shape?', opts:['|x|', 'x²', '1/x', '√x'], a:0, why:'|x| has a corner at 0.'},
  {s:'transform', q:'y = x² + 4 is y = x² moved', opts:['up 4', 'down 4', 'left 4', 'right 4'], a:0, why:'+ 4 outside moves up.'},
  {s:'combine', q:'f(x) = x + 1, g(x) = 2x. f(g(3)) =', opts:['7', '8', '5', '6'], a:0, why:'g(3) = 6, f(6) = 7.'},
  {s:'inverse', q:'Which undoes “multiply by 4, then add 1”?', opts:['subtract 1, then divide by 4', 'divide by 4, then subtract 1', 'add 1, then divide by 4', 'multiply by 1/4'], a:0, why:'Undo the steps in reverse order.'},
  {s:'calculus', q:'The slope of the line through (1, 1) and (3, 9) is', opts:['4', '2', '8', '5'], a:0, why:'(9 − 1)/(3 − 1).'}].map(mixQ);

setupFoundation({id:'fnd07', ready:READY, groups:[
  ['Begin', [['start', 'Start here']]],
  ['Foundations', [['symbols', 'Symbols & intervals'], ['relations', 'Relations → functions'], ['machine', 'The function machine']]],
  ['Domain', [['domain', 'Domain finder'], ['realdom', 'Formula vs business domain']]],
  ['Range', [['hline', 'Range: the horizontal line'], ['track', 'Range: track the interval'], ['solve', 'Range: solve for x'], ['quad', 'Range of a quadratic']]],
  ['Graphs', [['standard', 'Standard functions'], ['transform', 'Shifts, stretches, even & odd'], ['combine', 'Combining & composing'], ['inverse', 'The inverse']]],
  ['Bridge', [['calculus', 'Preview of calculus'], ['bridge', 'Where it is used']]],
  ['Practice', [['ex', 'Exam questions'], ['quiz', 'Quiz'], ['sheet', 'Formula sheet & traps']]]]});
