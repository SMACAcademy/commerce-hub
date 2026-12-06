/* ================= Class XII · Chapter 3 · Differentiation and its Applications ================= */
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {logd:1, tang:1, optx:1};
const nearK = (u, t) => isFinite(u) && (Math.abs(u - t) <= 0.002 * Math.max(Math.abs(t), 1e-9) || (Math.abs(t) >= 1 && Math.abs(u - t) < 0.006));
const sgn = (c, first) => c < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
const SUP = {2:'²', 3:'³', 4:'⁴'};
// polynomial (high → low powers) as text: [2, -9, 12, 1] → 2x³ − 9x² + 12x + 1
function pstr(cs, v = 'x'){ const n = cs.length - 1; let s = '';
  cs.forEach((c, i) => { const k = n - i; if (!c) return; const a = Math.abs(c), co = (a === 1 && k) ? '' : fr(a);
    s += sgn(c, !s) + co + (k ? v + (k > 1 ? SUP[k] || '^' + k : '') : ''); });
  return s || '0'; }
const peval = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
const pder = cs => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i));

/* ---------- expression engine: compares a typed f(x, y, …) with the answer at many points ---------- */
const FN1 = {sqrt:Math.sqrt, cbrt:Math.cbrt, log:Math.log, ln:Math.log, exp:Math.exp, abs:Math.abs};
function rpow(b, e){ if (b >= 0 || Number.isInteger(e)) return Math.pow(b, e); const f = toFrac(e, 60); return f && f.d % 2 ? (f.n % 2 ? -1 : 1) * Math.pow(-b, e) : NaN; }
function prepExpr(s){
  s = String(s).toLowerCase().replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/∛/g, 'cbrt')
    .replace(/[\[{]/g, '(').replace(/[\]}]/g, ')').replace(/\|([^|]+)\|/g, 'abs($1)');
  return s.replace(/e\s*\^\s*(-?[0-9a-z.]+)/g, 'e^($1)');      // e^2x → e^(2x), e^xy → e^(xy)
}
function compileExpr(src, vars = []){
  const s = prepExpr(src), T = [], NM = ['sqrt', 'cbrt', 'log', 'exp', 'abs', 'ln', 'pi']; let i = 0;
  while (i < s.length){
    const c = s[i];
    if (c === ' '){ i++; continue; }
    if (/[0-9.]/.test(c)){ const m = s.slice(i).match(/^\d*\.?\d+/); if (!m) return null; T.push({t:'n', v:+m[0]}); i += m[0].length; continue; }
    if ('+-*/^()'.includes(c)){ T.push({t:c}); i++; continue; }
    if (/[a-z]/.test(c)){ const nm = NM.find(n => s.startsWith(n, i)); if (nm){ T.push(nm === 'pi' ? {t:'n', v:Math.PI} : {t:'f', v:nm}); i += nm.length; continue; }
      if (vars.includes(c)){ T.push({t:'v', v:c}); i++; continue; } if (c === 'e'){ T.push({t:'n', v:Math.E}); i++; continue; } return null; }
    return null;
  }
  let p = 0; const peek = () => T[p], eat = t => (T[p] && T[p].t === t) ? T[p++] : null;
  const sf = tk => tk && (tk.t === 'n' || tk.t === 'v' || tk.t === 'f' || tk.t === '(');
  function expr(){ let a = term(); for (;;){ if (eat('+')){ const l = a, r = term(); a = e => l(e) + r(e); } else if (eat('-')){ const l = a, r = term(); a = e => l(e) - r(e); } else return a; } }
  function term(){ let a = unary(); for (;;){ if (eat('*')){ const l = a, r = unary(); a = e => l(e) * r(e); } else if (eat('/')){ const l = a, r = unary(); a = e => l(e) / r(e); } else if (sf(peek())){ const l = a, r = power(); a = e => l(e) * r(e); } else return a; } }
  function unary(){ if (eat('-')){ const u = unary(); return e => -u(e); } if (eat('+')) return unary(); return power(); }
  function power(){ const b = atom(); if (eat('^')){ const x = unary(); return e => rpow(b(e), x(e)); } return b; }
  function atom(){ const tk = T[p++]; if (!tk) throw 0;
    if (tk.t === 'n') return () => tk.v; if (tk.t === 'v') return e => e[tk.v];
    if (tk.t === '('){ const v = expr(); if (!eat(')')) throw 0; return v; }
    if (tk.t === 'f'){ const a = power(), f = FN1[tk.v]; return e => f(a(e)); }
    throw 0; }
  try { const f = expr(); return p === T.length ? f : null; } catch(e){ return null; }
}
const numOf = s => { const f = compileExpr(String(s).trim(), []); return f ? f({}) : NaN; };
// Newton on one variable so that the sample point lies on the curve F = 0
function onCurve(env, c){ const v = c.v || 'y', r = c.r || [0.2, 2.5]; env[v] = r[0] + Math.random() * (r[1] - r[0]);
  for (let k = 0; k < 60; k++){ const f0 = c.F(env); if (!isFinite(f0)) return false; if (Math.abs(f0) < 1e-12) return true;
    const z = env[v], h = 1e-7 * Math.max(1, Math.abs(z)); env[v] = z + h; const f1 = c.F(env); env[v] = z;
    const d = (f1 - f0) / h; if (!isFinite(d) || d === 0) return false; env[v] = z - f0 / d; }
  return Math.abs(c.F(env)) < 1e-9; }
const DVAR = /d\s*y\s*\/\s*d\s*x|y\s*['′]|y_?1\b|y₁/gi;       // dy/dx, y′, y1 → q
// typed expression vs target function; o.vars (default x), o.rng {v:[lo,hi]}, o.curve {F, v, r}: test on points of the curve
const chkFn = (tgt, o = {}) => v => { let s = String(v).trim(); if (!s) return 'blank';
  s = s.replace(DVAR, 'q'); if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1);
  const vars = o.vars || ['x'], f = compileExpr(s, vars); if (!f) return 'no';
  let good = 0;
  for (let k = 0; k < 160 && good < 8; k++){
    const env = {}; vars.forEach(n => { const r = (o.rng && o.rng[n]) || [0.3, 2.4]; env[n] = r[0] + Math.random() * (r[1] - r[0]); });
    if (o.curve && !onCurve(env, o.curve)) continue;
    const t = tgt(env); if (!isFinite(t) || Math.abs(t) > 1e9) continue;
    const u = f(env); if (!isFinite(u)) continue;
    if (Math.abs(u - t) > 1e-6 * Math.max(1, Math.abs(t))) return 'no';
    good++;
  }
  return good >= 4 ? 'ok' : 'no'; };
/* ---------- other answer checkers ---------- */
const UNITW = /\b(cm|m|km|metres?|meters?|units?|pens?|trees?|passengers?|items?|toys?|pants|sets|drives?|rs|rupees|per|hour|hr|min|minute|sec|second|s|sq|square|cubic|kmph)\b/g;
const cleanNum = s => String(s).toLowerCase().replace(/₹/g, '').replace(/[a-z]+\/[a-z]+/g, '').replace(/\b[a-z]\s*=\s*/g, '').replace(UNITW, '').replace(/\s+/g, ' ').trim();
const isNone = s => /^(none|no|nil|not exist|does ?n[o']t exist|dne|-)$/.test(s.trim());
// an ordered list of numbers (each may be an expression like 1/e or -1+sqrt2); null = "none"
const chkL = list => v => { const s = String(v).trim(); if (!s) return 'blank';
  const parts = splitTop(s.replace(/;/g, ',').replace(/\band\b/gi, ',')).map(x => x.trim()).filter(Boolean); if (parts.length !== list.length) return 'no';
  return list.every((t, i) => { const p = cleanNum(parts[i]); return t == null ? isNone(p) : !isNone(p) && nearK(numOf(p), t); }) ? 'ok' : 'no'; };
// unordered numbers (critical points, two roots)
const chkSetN = list => v => { const s = String(v).trim(); if (!s) return 'blank';
  const u = splitTop(s.replace(/[{}]/g, '').replace(/;/g, ',').replace(/\band\b|\bor\b/gi, ',')).map(x => numOf(cleanNum(x))).filter(x => !isNaN(x)).sort((a, b) => a - b), t = list.slice().sort((a, b) => a - b);
  return u.length === t.length && t.every((x, i) => nearK(u[i], x)) ? 'ok' : 'no'; };
const chkAbs = t => v => { const s = String(v).trim(); if (!s) return 'blank'; const u = numOf(cleanNum(s)); return nearK(Math.abs(u), Math.abs(t)) ? 'ok' : 'no'; };
const chkPts = list => v => { const s = String(v).replace(/[−–]/g, '-'); if (!s.trim()) return 'blank';
  const m = [...s.matchAll(/\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)/g)].map(r => [numOf(r[1]), numOf(r[2])]); if (m.length !== list.length) return 'no'; const used = [];
  for (const [a, b] of list){ const j = m.findIndex((q, i) => !used.includes(i) && nearK(q[0], a) && nearK(q[1], b)); if (j < 0) return 'no'; used.push(j); } return 'ok'; };
// option letters / roman numerals (case studies)
const optList = v => String(v).toLowerCase().replace(/option|and/g, ' ').split(/[\s,;&()\/]+/).filter(x => /^([a-d]|i{1,3}|iv)$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))].sort(), w = [].concat(want).sort(); return u.length === w.length && w.every((x, i) => u[i] === x) ? 'ok' : 'no'; };
const chkMono = kind => v => { const s = String(v).toLowerCase().trim(); if (!s) return 'blank';
  const k = /neither|not|none|\bno\b/.test(s) ? 'neither' : /dec|fall|down/.test(s) ? 'dec' : /inc|ris|up/.test(s) ? 'inc' : '?'; return k === kind ? 'ok' : 'no'; };
/* lines A x + B y + C = 0 (parameters like a allowed) */
function lineOf(src, pv, env){ const sd = String(src).split('='); if (sd.length > 2) return null; const vs = ['x', 'y'].concat(pv);
  const L = compileExpr(sd[0], vs), R = sd.length > 1 ? compileExpr(sd[1], vs) : (() => 0); if (!L || !R) return null;
  const F = (x, y) => { const e = Object.assign({x, y}, env); return L(e) - R(e); }, C0 = F(0, 0), A = F(1, 0) - C0, B = F(0, 1) - C0;
  if (![A, B, C0].every(isFinite)) return null;
  for (const [x, y] of [[2.3, -1.7], [-3.1, 0.9]]) if (Math.abs(F(x, y) - (A * x + B * y + C0)) > 1e-7 * (1 + Math.abs(F(x, y)))) return null;
  return [A, B, C0]; }
const sameLine = (u, t) => { if (!u) return false; const nu = Math.hypot(...u), nt = Math.hypot(...t); if (nu < 1e-12) return false; return Math.abs(Math.abs(u.reduce((s, v, i) => s + v * t[i], 0)) / (nu * nt) - 1) < 1e-7; };
const chkLines = (tg, o = {}) => v => { const s = String(v).trim(); if (!s) return 'blank';
  const parts = s.split(/;|\band\b|,/i).map(x => x.trim()).filter(Boolean); if (parts.length !== tg.length) return 'no'; const pv = o.vars || [];
  for (let k = 0; k < (pv.length ? 3 : 1); k++){
    const env = {}; pv.forEach((n, j) => env[n] = 0.7 + 1.3 * k + 0.37 * j);
    const T = tg.map(t => typeof t === 'function' ? t(env) : t), U = parts.map(p => lineOf(p, pv, env));
    if (o.ordered){ if (!T.every((t, i) => sameLine(U[i], t))) return 'no'; }
    else { const used = []; for (const t of T){ const j = U.findIndex((u, i) => !used.includes(i) && sameLine(u, t)); if (j < 0) return 'no'; used.push(j); } }
  }
  return 'ok'; };
const lineTxt = ([A, B, C0]) => { let s = ''; [[A, 'x'], [B, 'y'], [C0, '']].forEach(([c, v]) => { if (!c) return; const a = Math.abs(c); s += sgn(c, !s) + ((a === 1 && v) ? '' : fr(a)) + v; }); return s + ' = 0'; };
/* intervals of increase / decrease (end brackets are not marked: f is increasing on [1, 2] and on (1, 2)) */
function parseIv(s){ s = s.replace(/\s/g, '').replace(/[−–]/g, '-').replace(/∞|infinity/g, 'inf').replace(/<=|=<|≤/g, '<').replace(/>=|=>|≥/g, '>');
  if (s === 'r' || s === '(-inf,inf)') return {lo:-Infinity, hi:Infinity};
  const E = t => /^\+?inf$/.test(t) ? Infinity : /^-inf$/.test(t) ? -Infinity : numOf(t);
  let m = s.match(/^[\(\[\]]([^,]+),([^,]+)[\)\]\[]$/); if (m){ const lo = E(m[1]), hi = E(m[2]); return isNaN(lo) || isNaN(hi) || lo >= hi ? null : {lo, hi}; }
  m = s.match(/^([^<>]+)<[a-z]<([^<>]+)$/); if (m) return {lo:E(m[1]), hi:E(m[2])};
  m = s.match(/^([^<>]+)>[a-z]>([^<>]+)$/); if (m) return {lo:E(m[2]), hi:E(m[1])};
  m = s.match(/^[a-z]([<>])([^<>]+)$/); if (m) return m[1] === '<' ? {lo:-Infinity, hi:E(m[2])} : {lo:E(m[2]), hi:Infinity};
  m = s.match(/^([^<>]+)([<>])[a-z]$/); if (m) return m[2] === '>' ? {lo:-Infinity, hi:E(m[1])} : {lo:E(m[1]), hi:Infinity};
  return null; }
function parseUnion(s){ s = String(s).toLowerCase().replace(/\b(increasing|decreasing|inc|dec|on|in|is|f|the|intervals?|when|for|if)\b|:/g, ' ');
  const out = []; for (const a of s.split(/∪|\bu\b|\bor\b|\band\b|\bunion\b/)) for (const b of splitTop(a)){ if (!b.trim()) continue; const iv = parseIv(b); if (!iv || isNaN(iv.lo) || isNaN(iv.hi)) return null; out.push(iv); }
  return out.sort((a, b) => a.lo - b.lo); }
const endEq = (u, t) => t === u || (isFinite(t) && nearK(u, t));
const sameIvs = (u, t) => !!u && u.length === t.length && t.every(([a, b], i) => endEq(u[i].lo, a) && endEq(u[i].hi, b));
const ivTxt = t => t.map(([a, b]) => `(${a === -Infinity ? '−∞' : fr(a)}, ${b === Infinity ? '∞' : fr(b)})`).join(' ∪ ') || 'nowhere';
const chkUnion = (t, alts = []) => v => { if (!String(v).trim()) return 'blank'; const u = parseUnion(v); return [t, ...alts].some(x => sameIvs(u, x)) ? 'ok' : 'no'; };
// both answers: "increasing … ; decreasing …"
const chkMono2 = (inc, dec, alts = []) => v => { const s = String(v).toLowerCase().trim(); if (!s) return 'blank'; let a, b;
  if (/dec/.test(s) && /inc/.test(s)){ const i = s.indexOf('dec'), j = s.indexOf('inc'); [a, b] = j < i ? [s.slice(0, i), s.slice(i)] : [s.slice(j), s.slice(0, j)]; }
  else { const p = s.split(/[;|]/); if (p.length !== 2) return 'no'; [a, b] = p; }
  const ua = parseUnion(a.replace(/[;|]/g, " ")), ub = parseUnion(b.replace(/[;|]/g, " "));
  return [[inc, dec], ...alts].some(([x, y]) => sameIvs(ua, x) && sameIvs(ub, y)) ? 'ok' : 'no'; };

/* ---------- templates (generators) ---------- */
const xp = (v, k) => k === 0 ? '' : k === 1 ? v : `${v}<sup>${k < 0 ? '−' + -k : k}</sup>`;
const T = {
  custom(o){ return o; },
  implPt({A, m, B, n, c, x0, y0}){ const K = A * x0 ** m + B * y0 ** n + c * x0 * y0, Fx = A * m * x0 ** (m - 1) + c * y0, Fy = B * n * y0 ** (n - 1) + c * x0, v = -Fx / Fy;
    const eq = `${A > 1 ? A : ''}${xp('x', m)} + ${B > 1 ? B : ''}${xp('y', n)} ${c < 0 ? '− ' + (c < -1 ? -c : '') : '+ ' + (c > 1 ? c : '')}xy = ${K}`;
    return {given:[eq, `point (${x0}, ${y0})`], find:'dy/dx at the point', ans:v, ansText:fr(v),
      steps:[`Differentiate every term with respect to x; a y-term gets × dy/dx (chain rule), xy needs the product rule`, `${A * m}${xp('x', m - 1)} + ${B * n}${xp('y', n - 1)}·y′ ${c < 0 ? '−' : '+'} ${Math.abs(c)}(y + x·y′) = 0`,
        `Collect y′: y′(${B * n}${xp('y', n - 1)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}x) = −(${A * m}${xp('x', m - 1)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}y)`,
        `At (${x0}, ${y0}): y′ = −(${fr(Fx)})/(${fr(Fy)})`, `Answer: <b>${fr(v)}</b>`]}; },
  implEx({A, m, B, n, c}){ const tg = ({x, y}) => -(A * m * x ** (m - 1) + c * y) / (B * n * y ** (n - 1) + c * x), ex = `−(${A * m}${xp('x', m - 1)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}y)/(${B * n}${xp('y', n - 1)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}x)`;
    return {given:[`${A > 1 ? A : ''}${xp('x', m)} + ${B > 1 ? B : ''}${xp('y', n)} ${c < 0 ? '−' : '+'} ${Math.abs(c) > 1 ? Math.abs(c) : ''}xy = constant`], find:'dy/dx in terms of x and y', ans:NaN, check:chkFn(tg, {vars:['x', 'y']}), ph:'expression in x and y', ansText:ex.replace(/<sup>(\d)<\/sup>/g, '^$1'),
      steps:[`Differentiate both sides with respect to x (the constant gives 0)`, `${A * m}${xp('x', m - 1)} + ${B * n}${xp('y', n - 1)}y′ ${c < 0 ? '−' : '+'} ${Math.abs(c)}(y + xy′) = 0`, `y′ terms on one side, the rest on the other, then divide`, `Answer: <b>dy/dx = ${ex}</b>`]}; },
  parPow({a, m, b, n, t0, d2}){ const k1 = b * n / (a * m), v1 = k1 * t0 ** (n - m), k2 = b * n * (n - m) / (a * a * m * m), v2 = k2 * t0 ** (n - 2 * m), v = d2 ? v2 : v1;
    return {given:[`x = ${a === 1 ? '' : a}${xp('t', m)}, y = ${b === 1 ? '' : b}${xp('t', n)}`, `t = ${t0}`], find:d2 ? 'd²y/dx² at t' : 'dy/dx at t', ans:v, ansText:fr(v),
      steps:[`dx/dt = ${a * m}${xp('t', m - 1)}; dy/dt = ${b * n}${xp('t', n - 1)}`, `dy/dx = (dy/dt)/(dx/dt) = ${fr(k1)}${xp('t', n - m)}`]
        .concat(d2 ? [`d²y/dx² = d/dt(dy/dx) ÷ dx/dt = ${fr(k1 * (n - m))}${xp('t', n - m - 1)} ÷ ${a * m}${xp('t', m - 1)} = ${fr(k2)}${xp('t', n - 2 * m)}`, `Do NOT just divide d²y/dt² by d²x/dt²`] : [])
        .concat([`Put t = ${t0}`, `Answer: <b>${fr(v)}</b>`])}; },
  parRec({t0}){ const v = (t0 * t0 + 1) / (t0 * t0 - 1);
    return {given:['x = t + 1/t, y = t − 1/t', `t = ${t0}`], find:'dy/dx at t', ans:v, ansText:fr(v),
      steps:['dx/dt = 1 − 1/t², dy/dt = 1 + 1/t²', 'dy/dx = (1 + 1/t²)/(1 − 1/t²) = (t² + 1)/(t² − 1)', `t = ${t0}: (${t0 * t0} + 1)/(${t0 * t0} − 1)`, `Answer: <b>${fr(v)}</b>`]}; },
  sec({k, a, b, c, d, x0}){ let y, y1, y2, v;
    if (k === 'poly'){ y = pstr([a, b, c, d]); y1 = pstr([3 * a, 2 * b, c]); y2 = pstr([6 * a, 2 * b]); v = 6 * a * x0 + 2 * b; }
    else if (k === 'exp'){ y = `${a === 1 ? '' : a}e<sup>${c === 1 ? '' : c}x</sup> + ${b}x²`; y1 = `${a * c}e<sup>${c === 1 ? '' : c}x</sup> + ${2 * b}x`; y2 = `${a * c * c}e<sup>${c === 1 ? '' : c}x</sup> + ${2 * b}`; v = a * c * c * Math.exp(c * x0) + 2 * b; }
    else { y = `${a === 1 ? '' : a}log x + ${b}x²`; y1 = `${a}/x + ${2 * b}x`; y2 = `−${a}/x² + ${2 * b}`; v = -a / (x0 * x0) + 2 * b; }
    return {given:[`y = ${y}`, `x = ${x0}`], find:'d²y/dx² at x', ans:v, ansText:fmt(v, 4),
      steps:[`dy/dx = ${y1}`, `d²y/dx² = ${y2}`, `Put x = ${x0}`, `Answer: <b>${k === 'exp' && x0 ? `${a * c * c}e<sup>${c * x0}</sup> + ${2 * b} ≈ ` : ''}${fmt(v, 4)}</b>`]}; },
  secEx({a, b, c, d}){ const tg = ({x}) => 6 * a * x + 2 * b;
    return {given:[`y = ${pstr([a, b, c, d])}`], find:'d²y/dx²', ans:NaN, check:chkFn(tg), ph:'expression in x', ansText:pstr([6 * a, 2 * b]),
      steps:[`dy/dx = ${pstr([3 * a, 2 * b, c])}`, `Differentiate again: the constant ${c} disappears`, `Answer: <b>d²y/dx² = ${pstr([6 * a, 2 * b])}</b>`]}; },
  rate({k, r, d, x, y, L, H, h, v, a, b, c0, x0}){ const P = Math.PI; let G, F, S, ans, txt, chk;
    if (k === 'circle'){ ans = 2 * P * r * d; txt = `${fr(2 * r * d)}π`; G = [`radius r = ${r} cm`, `dr/dt = ${d} cm/s`]; F = 'dA/dt (cm²/s)'; S = ['A = πr²', 'dA/dt = 2πr · dr/dt (chain rule)', `= 2π × ${r} × ${d}`]; }
    if (k === 'sphereV'){ ans = 4 * P * r * r * d; txt = `${fr(4 * r * r * d)}π`; G = [`radius r = ${r} cm`, `dr/dt = ${d} cm/s`]; F = 'dV/dt (cm³/s)'; S = ['V = (4/3)πr³', 'dV/dt = 4πr² · dr/dt', `= 4π × ${r * r} × ${d}`]; }
    if (k === 'sphereR'){ ans = d / (4 * P * r * r); txt = `${fr(d)}/(${fr(4 * r * r)}π)`; G = [`dV/dt = ${d} cm³/s`, `r = ${r} cm`]; F = 'dr/dt (cm/s)'; S = ['dV/dt = 4πr² · dr/dt', `${d} = 4π × ${r * r} × dr/dt`, `dr/dt = ${d}/(${4 * r * r}π)`]; }
    if (k === 'cube'){ ans = 3 * x * x * d; txt = fr(ans); G = [`edge x = ${x} cm`, `dx/dt = ${d} cm/s`]; F = 'dV/dt (cm³/s)'; S = ['V = x³', 'dV/dt = 3x² · dx/dt', `= 3 × ${x * x} × ${d}`]; }
    if (k === 'ladder'){ ans = x * d / y; txt = fr(ans); chk = chkAbs(ans); G = [`ladder ${L} m`, `foot ${x} m from the wall, moving away at ${d} m/s`]; F = 'rate at which the top slides down';
      S = [`x² + y² = ${L * L}; at x = ${x}: y = √(${L * L} − ${x * x}) = ${y}`, '2x·dx/dt + 2y·dy/dt = 0 ⇒ dy/dt = −(x/y)·dx/dt', `dy/dt = −(${x}/${y}) × ${d} = −${fr(ans)} (negative: the top goes DOWN)`]; }
    if (k === 'shadow'){ ans = h * v / (H - h); txt = fr(ans); chk = chkAbs(ans); G = [`lamp ${H} m high, person ${h} m tall`, `walks away at ${v} m/s`]; F = 'rate at which the shadow lengthens';
      S = [`Similar triangles: ${H}/${h} = (x + s)/s ⇒ ${H}s = ${h}x + ${h}s ⇒ s = ${fr(h / (H - h))}x`, `ds/dt = ${fr(h / (H - h))} · dx/dt = ${fr(h / (H - h))} × ${v}`]; }
    if (k === 'cost'){ ans = (2 * a * x0 + b) * d; txt = fr(ans); G = [`C(x) = ${pstr([a, b, c0])}`, `output x = ${x0}, rising at ${d} units/week`]; F = 'dC/dt (₹ per week)'; S = [`dC/dt = C′(x) · dx/dt = (${pstr([2 * a, b])}) · dx/dt`, `= (${2 * a * x0 + b}) × ${d}`]; }
    return {given:G, find:F, ans, ansText:txt + (k === 'circle' || k === 'sphereV' || k === 'sphereR' ? ` ≈ ${fmt(ans, 4)}` : ''), check:chk, steps:S.concat([`Answer: <b>${txt}${/π/.test(txt) ? ` ≈ ${fmt(ans, 4)}` : ''}</b>`])}; },
  marg({k, a, b, c0, al, be, x0}){ let G, F, S, v;
    if (k === 'mc'){ v = 2 * a * x0 + b; G = [`C(x) = ${pstr([a, b, c0])}`]; F = `marginal cost at x = ${x0}`; S = [`MC = C′(x) = ${pstr([2 * a, b])}`, `MC(${x0}) = ${2 * a} × ${x0} + ${b}`]; }
    if (k === 'mc3'){ v = 3 * a * x0 * x0 + 2 * b * x0 + c0; G = [`C(x) = ${pstr([a, b, c0, 500])}`]; F = `marginal cost at x = ${x0}`; S = [`MC = C′(x) = ${pstr([3 * a, 2 * b, c0])}`, `MC(${x0}) = ${3 * a * x0 * x0} ${2 * b * x0 < 0 ? '−' : '+'} ${Math.abs(2 * b * x0)} + ${c0}`]; }
    if (k === 'nth'){ v = a * (2 * x0 - 1) + b; G = [`C(x) = ${pstr([a, b, c0])}`]; F = `cost of producing the ${x0}th unit`; S = [`Cost of the ${x0}th unit = C(${x0}) − C(${x0 - 1}) (NOT the marginal cost)`, `C(${x0}) = ${peval([a, b, c0], x0)}; C(${x0 - 1}) = ${peval([a, b, c0], x0 - 1)}`, `Compare: MC(${x0 - 1}) = ${2 * a * (x0 - 1) + b} — close, but not equal`]; }
    if (k === 'mr'){ v = al - 2 * be * x0; G = [`price p = ${al} − ${be}x`]; F = `marginal revenue at x = ${x0}`; S = [`R(x) = p·x = ${al}x − ${be}x²`, `MR = R′(x) = ${al} − ${2 * be}x`, `MR(${x0}) = ${al} − ${2 * be * x0}`]; }
    return {given:G, find:F, unit:'₹', ans:v, ansText:'₹' + fmt(v, 2), steps:S.concat([`Answer: <b>₹${fmt(v, 2)}</b>`])}; },
  mono({k, r1, r2, d, ask}){ const cs = [2 * k, -3 * k * (r1 + r2), 6 * k * r1 * r2, d], up = k > 0, inc = up ? [[-Infinity, r1], [r2, Infinity]] : [[r1, r2]], dec = up ? [[r1, r2]] : [[-Infinity, r1], [r2, Infinity]], t = ask === 'inc' ? inc : dec;
    return {given:[`f(x) = ${pstr(cs)}`], find:`interval(s) where f is ${ask === 'inc' ? 'increasing' : 'decreasing'}`, ans:NaN, check:chkUnion(t), ph:'e.g. (-inf,1) U (3,inf)', ansText:ivTxt(t),
      steps:[`f′(x) = ${pstr(pder(cs))} = ${6 * k}(x ${sgn(-r1).trim()} ${Math.abs(r1)})(x ${sgn(-r2).trim()} ${Math.abs(r2)})`.replace(/\(x \+ 0\)|\(x − 0\)/g, 'x'), `Critical points: x = ${r1}, ${r2}; they cut the line into 3 intervals`,
        `Sign of f′: ${up ? '+ , − , +' : '− , + , −'} on (−∞, ${r1}), (${r1}, ${r2}), (${r2}, ∞)`, `f′ > 0 ⇒ increasing on ${ivTxt(inc)}; f′ &lt; 0 ⇒ decreasing on ${ivTxt(dec)}`, `Answer: <b>${ivTxt(t)}</b>`]}; },
  mono4({a, b, c, ask}){ const cs = [3, -4 * (a + b + c), 6 * (a * b + b * c + c * a), -12 * a * b * c, 0], inc = [[a, b], [c, Infinity]], dec = [[-Infinity, a], [b, c]], t = ask === 'inc' ? inc : dec;
    return {given:[`f(x) = ${pstr(cs)}`], find:`interval(s) where f is ${ask === 'inc' ? 'increasing' : 'decreasing'}`, ans:NaN, check:chkUnion(t), ph:'e.g. (1,2) U (3,inf)', ansText:ivTxt(t),
      steps:[`f′(x) = ${pstr(pder(cs))} = 12(x − ${a})(x − ${b})(x − ${c})`.replace(/− -/g, '+ ').replace(/\(x − 0\)/g, 'x'), `Critical points ${a}, ${b}, ${c}: four intervals`, `Signs of f′ from the left: − , + , − , + (a cubic with positive leading term ends positive)`, `Increasing on ${ivTxt(inc)}; decreasing on ${ivTxt(dec)}`, `Answer: <b>${ivTxt(t)}</b>`]}; },
  ext({k, r1, r2, d}){ const cs = [2 * k, -3 * k * (r1 + r2), 6 * k * r1 * r2, d], f = x => peval(cs, x), up = k > 0, xM = up ? r1 : r2, xm = up ? r2 : r1, f2 = x => 12 * k * x - 6 * k * (r1 + r2);
    return {given:[`f(x) = ${pstr(cs)}`], find:'local max point, max value, local min point, min value', ans:NaN, check:chkL([xM, f(xM), xm, f(xm)]), ph:'e.g. 1, 6, 3, 2', ansText:`${xM}, ${f(xM)}, ${xm}, ${f(xm)}`,
      steps:[`f′(x) = ${pstr(pder(cs))} = 0 ⇒ x = ${r1}, ${r2}`, `f″(x) = ${pstr(pder(pder(cs)))}`, `f″(${xM}) = ${f2(xM)} &lt; 0 ⇒ local MAX at x = ${xM}; f(${xM}) = ${f(xM)}`, `f″(${xm}) = ${f2(xm)} > 0 ⇒ local MIN at x = ${xm}; f(${xm}) = ${f(xm)}`, `Answer: <b>max at x = ${xM} (value ${f(xM)}); min at x = ${xm} (value ${f(xm)})</b>`]}; },
  absx({k, r1, r2, d, a, b}){ const cs = [2 * k, -3 * k * (r1 + r2), 6 * k * r1 * r2, d], f = x => peval(cs, x), pts = [a, ...[r1, r2].filter(x => x > a && x < b), b], vals = pts.map(f), M = Math.max(...vals), m = Math.min(...vals);
    return {given:[`f(x) = ${pstr(cs)}`, `closed interval [${a}, ${b}]`], find:'absolute maximum and absolute minimum values', ans:NaN, check:chkL([M, m]), ph:'max, min', ansText:`${M}, ${m}`,
      steps:[`f′(x) = ${pstr(pder(cs))} = 0 ⇒ x = ${r1}, ${r2}`, `Keep the critical points inside (${a}, ${b}) and add the END points: ${pts.join(', ')}`, `Values: ${pts.map((x, i) => `f(${x}) = ${vals[i]}`).join('; ')}`, `Largest = ${M}, smallest = ${m}`, `Answer: <b>absolute max ${M}, absolute min ${m}</b>`]}; },
  opt({k, al, be, c0, k0, S, s, P0, N, dd}){ let G, F, St, L, txt;
    if (k === 'profit'){ const x = (al - c0) / (2 * be), P = (al - be * x) * x - k0 - c0 * x; L = [x, P]; txt = `${x} units, ₹${P}`;
      G = [`p = ${al} − ${be}x`, `C(x) = ${k0} + ${c0}x`]; F = 'output for maximum profit, and the maximum profit';
      St = [`P(x) = R − C = (${al} − ${be}x)x − ${k0} − ${c0}x = −${be}x² + ${al - c0}x − ${k0}`, `P′(x) = ${al - c0} − ${2 * be}x = 0 ⇒ x = ${x} (same as MR = MC)`, `P″(x) = −${2 * be} &lt; 0 ⇒ maximum`, `P(${x}) = ${P}`]; }
    if (k === 'sumsq'){ L = [2 * S / 3, S / 3]; txt = `${2 * S / 3} and ${S / 3}`; G = [`x + y = ${S}`]; F = 'the numbers making x·y² largest (give y, then x)';
      St = [`P = x·y² = (${S} − y)y² = ${S}y² − y³`, `dP/dy = ${2 * S}y − 3y² = y(${2 * S} − 3y) = 0 ⇒ y = ${2 * S / 3}`, `d²P/dy² = ${2 * S} − 6y = ${2 * S - 4 * S} &lt; 0 ⇒ maximum`, `x = ${S} − ${2 * S / 3} = ${S / 3}`]; }
    if (k === 'tank'){ const V = s ** 3 / 2; L = [s, s / 2]; txt = `${s} cm × ${s} cm base, depth ${s / 2} cm`; G = [`open tank, square base`, `volume ${V} cm³`]; F = 'side of the base and depth for the least surface area';
      St = [`x²h = ${V} ⇒ h = ${V}/x²`, `S = x² + 4xh = x² + ${4 * V}/x`, `S′ = 2x − ${4 * V}/x² = 0 ⇒ x³ = ${2 * V} ⇒ x = ${s}`, `S″ = 2 + ${8 * V}/x³ > 0 ⇒ minimum; h = ${V}/${s * s} = ${s / 2}`]; }
    if (k === 'disc'){ const x = (P0 + dd * N) / (2 * dd); L = [x]; txt = `${x}`; G = [`₹${P0} per unit for orders up to ${N}`, `₹${dd} less per unit for every unit above ${N}`]; F = 'order size giving the largest revenue';
      St = [`For x > ${N}: price = ${P0} − ${dd}(x − ${N}) = ${P0 + dd * N} − ${dd}x`, `R(x) = (${P0 + dd * N} − ${dd}x)x`, `R′(x) = ${P0 + dd * N} − ${2 * dd}x = 0 ⇒ x = ${x}`, `R″ = −${2 * dd} &lt; 0 ⇒ maximum`]; }
    return {given:G, find:F, ans:L.length === 1 ? L[0] : NaN, check:L.length === 1 ? undefined : chkL(L), ph:L.length === 1 ? undefined : 'e.g. 20, 10', ansText:txt, steps:St.concat([`Answer: <b>${txt}</b>`])}; },
  logd({k, a, x0}){ let y, d, v;
    if (k === 'xkx'){ v = a * x0 ** (a * x0) * (Math.log(x0) + 1); y = `x<sup>${a === 1 ? '' : a}x</sup>`; d = [`log y = ${a === 1 ? '' : a}x log x`, `(1/y)·y′ = ${a === 1 ? '' : a}(log x + 1)`, `y′ = ${a === 1 ? '' : a}x<sup>${a === 1 ? '' : a}x</sup>(log x + 1)`]; }
    else if (k === 'x1x'){ v = x0 ** (1 / x0) * (1 - Math.log(x0)) / (x0 * x0); y = 'x<sup>1/x</sup>'; d = ['log y = (log x)/x', '(1/y)·y′ = (1 − log x)/x²', 'y′ = x<sup>1/x</sup>(1 − log x)/x²']; }
    else { v = (x0 + a) ** x0 * (Math.log(x0 + a) + x0 / (x0 + a)); y = `(x + ${a})<sup>x</sup>`; d = [`log y = x log(x + ${a})`, `(1/y)·y′ = log(x + ${a}) + x/(x + ${a})`, `y′ = (x + ${a})<sup>x</sup>[log(x + ${a}) + x/(x + ${a})]`]; }
    return {given:[`y = ${y}`, `x = ${x0}`], find:'dy/dx at x', ans:v, ansText:fmt(v, 4), steps:['Variable base AND variable power: take log of both sides first'].concat(d, [`Put x = ${x0}`, `Answer: <b>${fmt(v, 4)}</b>`])}; },
  tang({a, b, c, x0, ask}){ const y0 = a * x0 * x0 + b * x0 + c, m = 2 * a * x0 + b, L = ask === 'n' ? [1, m, -x0 - m * y0] : [m, -1, y0 - m * x0];
    return {given:[`y = ${pstr([a, b, c])}`, `at x = ${x0}`], find:`equation of the ${ask === 'n' ? 'normal' : 'tangent'}`, ans:NaN, check:chkLines([L]), ph:'e.g. 4x - y - 3 = 0', ansText:lineTxt(L),
      steps:[`Point: y(${x0}) = ${y0}, so (${x0}, ${y0})`, `dy/dx = ${pstr([2 * a, b])} ⇒ slope of tangent m = ${m}`].concat(ask === 'n' ? [`Slope of normal = −1/m = ${fr(-1 / m)}`, `y − ${y0} = ${fr(-1 / m)}(x − ${x0}) ⇒ multiply by ${m} and tidy`] : [`y − ${y0} = ${m}(x − ${x0})`]).concat([`Answer: <b>${lineTxt(L)}</b>`])}; },
};

/* ---------- examples: every book example and exercise question ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || String(ans), steps}, o)});
const Ln = Math.log, Ex = Math.exp, Sq = Math.sqrt, PI = Math.PI;
const XY = ['x', 'y'], XYQ = ['x', 'y', 'q'];
const fx = (tgt, txt, steps, o = {}) => C(o.find || 'the expression', NaN, steps, Object.assign({check:chkFn(tgt, o), ansText:txt, ph:o.ph || 'expression in x'}, o));
const PHQ = "in x, y and y′ (type y' or dy/dx)", PHXY = 'expression in x and y';
const EX = [
 /* --- implicit --- */
 {id:'i0', topic:'impl', src:'Section 3.3', q:'3x² + xy + y = 0 can be solved for y. Find dy/dx.', ...fx(({x}) => -3 * x * (x + 2) / (1 + x) ** 2, '−3x(x + 2)/(1 + x)²', ['Make y the subject: y(x + 1) = −3x² ⇒ y = −3x²/(1 + x)', 'Quotient rule: dy/dx = [−6x(1 + x) − (−3x²)(1)]/(1 + x)²', '= (−6x − 6x² + 3x²)/(1 + x)² = (−3x² − 6x)/(1 + x)²', 'Answer: <b>−3x(x + 2)/(1 + x)²</b>'])},
 {id:'e1a', topic:'impl', src:'Book Ex 1(i)', q:'y is a function of x. Find d/dx (y²).', ...fx(({y, q}) => 2 * y * q, "2y·y′", ['y² depends on y and y depends on x: use the chain rule', 'd/dx(y²) = d/dy(y²) × dy/dx', "Answer: <b>2y · dy/dx</b>"], {vars:XYQ, ph:PHQ})},
 {id:'e1b', topic:'impl', src:'Book Ex 1(ii)', q:'Find d/dx (x³y⁵).', ...fx(({x, y, q}) => 3 * x * x * y ** 5 + 5 * x ** 3 * y ** 4 * q, "3x²y⁵ + 5x³y⁴·y′", ['Product rule: (x³)′·y⁵ + x³·(y⁵)′', '(y⁵)′ = 5y⁴·dy/dx (chain rule)', "Answer: <b>3x²y⁵ + 5x³y⁴ dy/dx</b>"], {vars:XYQ, ph:PHQ})},
 {id:'e1c', topic:'impl', src:'Book Ex 1(iii)', q:'Find d/dx log(xy²).', ...fx(({x, y, q}) => 1 / x + 2 * q / y, "1/x + (2/y)·y′", ['Easiest: log(xy²) = log x + 2 log y', 'd/dx(log x) = 1/x; d/dx(2 log y) = (2/y)·dy/dx', '(The book uses the chain and product rules on xy² — same result)', "Answer: <b>1/x + (2/y) dy/dx</b>"], {vars:XYQ, ph:PHQ})},
 {id:'e1d', topic:'impl', src:'Book Ex 1(iv)', q:'Find d/dx [x²/(1 + e<sup>xy</sup>)].', ...fx(({x, y, q}) => (2 * x + Ex(x * y) * (2 * x - x * x * y - x ** 3 * q)) / (1 + Ex(x * y)) ** 2, "[2x + e^(xy)(2x − x²y − x³y′)]/(1 + e^(xy))²", ['Quotient rule: [(x²)′(1 + e<sup>xy</sup>) − x²(1 + e<sup>xy</sup>)′]/(1 + e<sup>xy</sup>)²', '(e<sup>xy</sup>)′ = e<sup>xy</sup>(y + x·dy/dx) (chain + product rule)', 'Numerator: 2x + 2xe<sup>xy</sup> − x²e<sup>xy</sup>y − x³e<sup>xy</sup>·dy/dx', "Answer: <b>[2x + e<sup>xy</sup>(2x − x²y − x³ dy/dx)]/(1 + e<sup>xy</sup>)²</b>"], {vars:XYQ, ph:PHQ, rng:{x:[0.3, 1.4], y:[0.3, 1.4], q:[0.3, 2]}})},
 {id:'e2', topic:'impl', src:'Book Ex 2', q:'Find dy/dx when x³ + y³ = xy.', ...fx(({x, y}) => (y - 3 * x * x) / (3 * y * y - x), '(y − 3x²)/(3y² − x)', ['Differentiate both sides: 3x² + 3y²·y′ = y + x·y′', 'Collect y′: (3y² − x)y′ = y − 3x²', 'Answer: <b>dy/dx = (y − 3x²)/(3y² − x)</b>'], {vars:XY, ph:PHXY, rng:{x:[0.1, 0.6]}, curve:{F:({x, y}) => x ** 3 + y ** 3 - x * y, r:[0.05, 1]}})},
 {id:'e3', topic:'impl', src:'Book Ex 3', q:'If x<sup>m</sup>y<sup>n</sup> = (x + y)<sup>m+n</sup>, show that dy/dx = y/x. (Type dy/dx.)', ...fx(({x, y}) => y / x, 'y/x', ['Take logs: m log x + n log y = (m + n) log(x + y)', 'Differentiate: m/x + (n/y)y′ = (m + n)/(x + y) · (1 + y′)', 'y′[n/y − (m + n)/(x + y)] = (m + n)/(x + y) − m/x', 'Both brackets simplify: y′(nx − my)/[y(x + y)] = (nx − my)/[x(x + y)]', 'Answer: <b>dy/dx = y/x</b>'], {vars:XY, ph:PHXY})},
 {id:'x1a', topic:'impl', src:'Exercise 3.1 Q1(i)', q:'Find dy/dx: x³ + y³ = 3axy.', ...fx(({x, y, a}) => (a * y - x * x) / (y * y - a * x), '(ay − x²)/(y² − ax)', ['3x² + 3y²y′ = 3a(y + xy′)', 'Divide by 3 and collect: (y² − ax)y′ = ay − x²', 'Answer: <b>(ay − x²)/(y² − ax)</b>'], {vars:['x', 'y', 'a'], ph:'in x, y and a', curve:{F:({x, y, a}) => x ** 3 + y ** 3 - 3 * a * x * y, v:'a'}})},
 {id:'x1b', topic:'impl', src:'Exercise 3.1 Q1(ii)', q:'Find dy/dx: e<sup>xy</sup> − axy = a.', ...fx(({x, y}) => -y / x, '−y/x', ['e<sup>xy</sup>(y + xy′) − a(y + xy′) = 0', '(y + xy′)(e<sup>xy</sup> − a) = 0; e<sup>xy</sup> − a ≠ 0 in general', 'y + xy′ = 0', 'Answer: <b>−y/x</b>'], {vars:['x', 'y', 'a'], ph:PHXY, rng:{x:[0.3, 1.5], y:[0.3, 1.5]}, curve:{F:({x, y, a}) => Ex(x * y) - a * x * y - a, v:'a'}})},
 {id:'x1c', topic:'impl', src:'Exercise 3.1 Q1(iii)', q:'Find dy/dx: 3x³ − 5x²y + 2xy² + 4y³ = 0.', ...fx(({x, y}) => (10 * x * y - 9 * x * x - 2 * y * y) / (4 * x * y - 5 * x * x + 12 * y * y), '(10xy − 9x² − 2y²)/(4xy − 5x² + 12y²)', ['9x² − 5(2xy + x²y′) + 2(y² + 2xyy′) + 12y²y′ = 0', 'y′(−5x² + 4xy + 12y²) = 10xy − 9x² − 2y²', 'Answer: <b>(10xy − 9x² − 2y²)/(4xy − 5x² + 12y²)</b>'], {vars:XY, ph:PHXY})},
 {id:'x1d', topic:'impl', src:'Exercise 3.1 Q1(iv) (key slip)', q:'Find dy/dx: x<sup>1/3</sup> + y<sup>1/3</sup> = a<sup>2/3</sup>.', ...fx(({x, y}) => -((y / x) ** (2 / 3)), '−(y/x)^(2/3)', ['(1/3)x<sup>−2/3</sup> + (1/3)y<sup>−2/3</sup>·y′ = 0 (a<sup>2/3</sup> is a constant)', 'y′ = −x<sup>−2/3</sup>/y<sup>−2/3</sup> = −y<sup>2/3</sup>/x<sup>2/3</sup>', 'The book key prints −∛(y/x): that is the answer for x<sup>2/3</sup> + y<sup>2/3</sup> = a<sup>2/3</sup>, not for the curve printed', 'Answer: <b>−(y/x)<sup>2/3</sup></b>'], {vars:['x', 'y', 'a'], ph:PHXY, curve:{F:({x, y, a}) => Math.cbrt(x) + Math.cbrt(y) - a ** (2 / 3), v:'a', r:[0.5, 3]}})},
 {id:'x1e', topic:'impl', src:'Exercise 3.1 Q1(v)', q:'Find dy/dx: x = y log(xy).', ...fx(({x, y}) => (x - y) / (x * (1 + Ln(x * y))), '(x − y)/[x(1 + log xy)]', ['1 = y′ log(xy) + y × (1/(xy)) × (y + xy′)', '1 = y′ log(xy) + y/x + y′', 'y′(1 + log xy) = 1 − y/x = (x − y)/x', 'Answer: <b>(x − y)/[x(1 + log xy)]</b>'], {vars:XY, ph:PHXY, rng:{x:[1.5, 4]}, curve:{F:({x, y}) => y * Ln(x * y) - x, r:[1, 3]}})},
 {id:'x5', topic:'impl', src:'Exercise 3.1 Q5 (misprint)', q:'If x√(1 + y) + y√(1 + x) = 0 (x ≠ y), show (1 + x)² dy/dx + 1 = 0. First type dy/dx.', ...fx(({x}) => -1 / (1 + x) ** 2, '−1/(1 + x)²', ['x√(1 + y) = −y√(1 + x); square: x²(1 + y) = y²(1 + x)', 'x² − y² + xy(x − y) = 0 ⇒ (x − y)(x + y + xy) = 0; x ≠ y ⇒ y = −x/(1 + x)', 'dy/dx = −[(1 + x) − x]/(1 + x)² = −1/(1 + x)²', 'So (1 + x)²·dy/dx + 1 = 0. The book prints (1 + x²) — a misprint for (1 + x)²', 'Answer: <b>dy/dx = −1/(1 + x)²</b>'], {vars:XY, ph:'expression in x', curve:{F:({x, y}) => x * Sq(1 + y) + y * Sq(1 + x), r:[-0.95, -0.05]}})},
 /* --- parametric --- */
 {id:'p4', topic:'param', src:'Book Ex 4', q:'Find dy/dx if x = at², y = 2at.', ...fx(({t}) => 1 / t, '1/t', ['dx/dt = 2at, dy/dt = 2a', 'dy/dx = (dy/dt)/(dx/dt) = 2a/(2at)', 'Answer: <b>1/t</b>'], {vars:['t', 'a'], ph:'expression in t'})},
 {id:'p5', topic:'param', src:'Book Ex 5 (misprint)', q:'Find dy/dx at t = 1 if x = (1 − t)/(1 + t), y = 2t³. (The book prints "xy = 2t³".)', ...C('dy/dx at t = 1', -12, ['dx/dt = [(−1)(1 + t) − (1 − t)]/(1 + t)² = −2/(1 + t)²; dy/dt = 6t²', 'dy/dx = 6t² × (1 + t)²/(−2) = −3t²(1 + t)²', 'At t = 1: −3 × 1 × 4', 'The question prints xy = 2t³, but at t = 1 that gives x = 0 and no y; the book\'s own working uses y = 2t³', 'Answer: <b>−12</b>'], {ansText:'−12'})},
 {id:'x2a', topic:'param', src:'Exercise 3.1 Q2(i)', q:'Find dy/dx: x = at, y = a/t.', ...fx(({t}) => -1 / (t * t), '−1/t²', ['dx/dt = a; dy/dt = −a/t²', 'dy/dx = (−a/t²)/a', 'Answer: <b>−1/t²</b>'], {vars:['t', 'a'], ph:'expression in t'})},
 {id:'x2b', topic:'param', src:'Exercise 3.1 Q2(ii)', q:'Find dy/dx: x = t log t, y = (log t)/t.', ...fx(({t}) => (1 - Ln(t)) / (t * t * (1 + Ln(t))), '(1 − log t)/[t²(1 + log t)]', ['dx/dt = log t + t·(1/t) = 1 + log t', 'dy/dt = [(1/t)·t − log t]/t² = (1 − log t)/t²', 'Answer: <b>(1 − log t)/[t²(1 + log t)]</b>'], {vars:['t'], ph:'expression in t', rng:{t:[0.6, 3]}})},
 {id:'x2c', topic:'param', src:'Exercise 3.1 Q2(iii)', q:'Find dy/dx: x = a(1 − t²)/(1 + t²), y = 2bt/(1 + t²).', ...fx(({t, a, b}) => -b * (1 - t * t) / (2 * a * t), '−b(1 − t²)/(2at)', ['dx/dt = a[−2t(1 + t²) − (1 − t²)(2t)]/(1 + t²)² = −4at/(1 + t²)²', 'dy/dt = 2b[(1 + t²) − 2t²]/(1 + t²)² = 2b(1 − t²)/(1 + t²)²', 'dy/dx = 2b(1 − t²)/(−4at)', 'Answer: <b>−b(1 − t²)/(2at)</b>'], {vars:['t', 'a', 'b'], ph:'in t, a and b'})},
 /* --- second order --- */
 {id:'s8a', topic:'second', src:'Book Ex 8(i)', q:'Find d²y/dx² for y = x.', ...C('d²y/dx²', 0, ['dy/dx = 1', 'Differentiate again: the derivative of a constant is 0', 'Answer: <b>0</b>'], {ansText:'0'})},
 {id:'s8b', topic:'second', src:'Book Ex 8(ii)', q:'Find d²y/dx² for y = log x.', ...fx(({x}) => -1 / (x * x), '−1/x²', ['dy/dx = 1/x = x<sup>−1</sup>', 'd²y/dx² = −x<sup>−2</sup>', 'Answer: <b>−1/x²</b>'])},
 {id:'s8c', topic:'second', src:'Book Ex 8(iii)', q:'Find d²y/dx² for y = √(x² − 1).', ...fx(({x}) => -1 / (x * x - 1) ** 1.5, '−1/(x² − 1)^(3/2)', ['dy/dx = ½(x² − 1)<sup>−½</sup>·2x = x/√(x² − 1)', 'Quotient rule: [√(x² − 1) − x·x/√(x² − 1)]/(x² − 1)', '= (x² − 1 − x²)/(x² − 1)<sup>3/2</sup>', 'Answer: <b>−1/(x² − 1)<sup>3/2</sup></b>'], {rng:{x:[1.2, 3]}})},
 {id:'s9', topic:'second', src:'Book Ex 9', q:'x = t²/(1 + t), y = t/(1 + t). Find y₂ (= d²y/dx²).', ...fx(({t}) => -2 * (1 + t) ** 3 / (t ** 3 * (t + 2) ** 3), '−2(1 + t)³/[t³(t + 2)³]', ['dx/dt = (2t + t²)/(1 + t)²; dy/dt = 1/(1 + t)²', 'y₁ = dy/dx = 1/(2t + t²)', 'y₂ = d/dt(y₁) × dt/dx = −(2 + 2t)/(2t + t²)² × (1 + t)²/(2t + t²)', 'Answer: <b>−2(1 + t)³/[t³(t + 2)³]</b>'], {vars:['t'], ph:'expression in t'})},
 {id:'x4a', topic:'second', src:'Exercise 3.1 Q4(i)', q:'Find d²y/dx²: y = x log x.', ...fx(({x}) => 1 / x, '1/x', ['dy/dx = log x + x·(1/x) = log x + 1', 'Answer: <b>d²y/dx² = 1/x</b>'])},
 {id:'x4b', topic:'second', src:'Exercise 3.1 Q4(ii)', q:'Find d²y/dx²: y = x²eˣ.', ...fx(({x}) => Ex(x) * (x * x + 4 * x + 2), 'eˣ(x² + 4x + 2)', ['dy/dx = 2xeˣ + x²eˣ = eˣ(x² + 2x)', 'd²y/dx² = eˣ(x² + 2x) + eˣ(2x + 2)', 'Answer: <b>eˣ(x² + 4x + 2)</b>'])},
 {id:'x4c', topic:'second', src:'Exercise 3.1 Q4(iii)', q:'Find d²y/dx²: y = log(log x).', ...fx(({x}) => -(1 + Ln(x)) / (x * Ln(x)) ** 2, '−(1 + log x)/(x log x)²', ['dy/dx = 1/(log x) × 1/x = (x log x)<sup>−1</sup>', 'd²y/dx² = −(x log x)<sup>−2</sup> × (log x + 1)', 'Answer: <b>−(1 + log x)/(x log x)²</b>'], {rng:{x:[1.3, 4]}})},
 {id:'x4d', topic:'second', src:'Exercise 3.1 Q4(iv)', q:'Find d²y/dx²: y = 3e<sup>2x</sup> + 2e<sup>3x</sup>.', ...fx(({x}) => 6 * (2 * Ex(2 * x) + 3 * Ex(3 * x)), '6(2e^(2x) + 3e^(3x))', ['dy/dx = 6e<sup>2x</sup> + 6e<sup>3x</sup>', 'd²y/dx² = 12e<sup>2x</sup> + 18e<sup>3x</sup>', 'Answer: <b>6(2e<sup>2x</sup> + 3e<sup>3x</sup>)</b>'])},
 {id:'x6', topic:'second', src:'Exercise 3.1 Q6', q:'If y<sup>1/m</sup> + y<sup>−1/m</sup> = 2x, prove (x² − 1)y₁² = m²y². Type y₁² in terms of x, y and m.', ...fx(({x, y, m}) => m * m * y * y / (x * x - 1), 'm²y²/(x² − 1)', ['Let u = y<sup>1/m</sup>: u + 1/u = 2x', 'Differentiate: (1/m)y<sup>1/m − 1</sup>y₁ − (1/m)y<sup>−1/m − 1</sup>y₁ = 2 ⇒ y₁(u − 1/u) = 2my', 'Square: y₁²(u − 1/u)² = 4m²y², and (u − 1/u)² = (u + 1/u)² − 4 = 4x² − 4', 'So y₁²·4(x² − 1) = 4m²y² ⇒ (x² − 1)y₁² = m²y²', 'Answer: <b>y₁² = m²y²/(x² − 1)</b>'], {vars:['x', 'y', 'm'], ph:'in x, y and m', rng:{y:[0.2, 3], m:[1, 3]}, curve:{F:({x, y, m}) => y ** (1 / m) + y ** (-1 / m) - 2 * x, v:'x'}})},
 {id:'x7', topic:'second', src:'Exercise 3.1 Q7', q:'If y = log(x + √(a² + x²)), show (a² + x²)y₂ + xy₁ = 0. Type y₂.', ...fx(({x, a}) => -x / (a * a + x * x) ** 1.5, '−x/(a² + x²)^(3/2)', ['y₁ = [1 + x/√(a² + x²)]/(x + √(a² + x²)) = 1/√(a² + x²)', 'y₂ = −½(a² + x²)<sup>−3/2</sup>·2x = −x/(a² + x²)<sup>3/2</sup>', 'Check: (a² + x²)y₂ + xy₁ = −x/√(a² + x²) + x/√(a² + x²) = 0 ✓', 'Answer: <b>y₂ = −x/(a² + x²)<sup>3/2</sup></b>'], {vars:['x', 'a'], ph:'in x and a'})},
 {id:'x8', topic:'second', src:'Exercise 3.1 Q8', q:'If y = (x + √(x² + 1))<sup>p</sup>, prove (x² + 1)y₂ + xy₁ − p²y = 0. Type y₁ in terms of x, y and p.', ...fx(({x, y, p}) => p * y / Sq(x * x + 1), 'py/√(x² + 1)', ['y₁ = p(x + √(x² + 1))<sup>p − 1</sup>·[1 + x/√(x² + 1)] = p(x + √(x² + 1))<sup>p</sup>/√(x² + 1) = py/√(x² + 1)', 'So √(x² + 1)·y₁ = py; square: (x² + 1)y₁² = p²y²', 'Differentiate: 2xy₁² + (x² + 1)·2y₁y₂ = 2p²yy₁; divide by 2y₁', '(x² + 1)y₂ + xy₁ − p²y = 0 ✓', 'Answer: <b>y₁ = py/√(x² + 1)</b>'], {vars:['x', 'y', 'p'], ph:'in x, y and p', rng:{p:[0.5, 3]}, curve:{F:({x, y, p}) => y - (x + Sq(x * x + 1)) ** p}})},
 /* --- logarithmic differentiation (extra) --- */
 {id:'l6a', topic:'logd', src:'Book Ex 6(i)', q:'Differentiate y = xˣ.', ...fx(({x}) => x ** x * (Ln(x) + 1), 'xˣ(log x + 1)', ['Not xⁿ (power varies) and not aˣ (base varies): take logs', 'log y = x log x', '(1/y)y′ = log x + x·(1/x) = log x + 1', 'Answer: <b>xˣ(log x + 1)</b>'])},
 {id:'l6b', topic:'logd', src:'Book Ex 6(ii)', q:'Differentiate y = xʸ.', ...fx(({x, y}) => y * y / (x * (1 - y * Ln(x))), 'y²/[x(1 − y log x)]', ['log y = y log x', '(1/y)y′ = y′ log x + y/x', 'y′(1/y − log x) = y/x ⇒ y′ = (y/x) × y/(1 − y log x)', 'Answer: <b>y²/[x(1 − y log x)]</b>'], {vars:XY, ph:PHXY})},
 {id:'l7', topic:'logd', src:'Book Ex 7', q:'If xʸ + yˣ = aᵇ, find dy/dx.', ...fx(({x, y}) => -(y * x ** (y - 1) + y ** x * Ln(y)) / (x ** y * Ln(x) + x * y ** (x - 1)), '−(yx^(y−1) + yˣ log y)/(xʸ log x + xy^(x−1))', ['Let u = xʸ, v = yˣ: u′ + v′ = 0 (aᵇ is a constant)', 'log u = y log x ⇒ u′ = xʸ(y′ log x + y/x)', 'log v = x log y ⇒ v′ = yˣ(log y + (x/y)y′)', 'y′(xʸ log x + xy<sup>x−1</sup>) = −(yx<sup>y−1</sup> + yˣ log y)', 'Answer: <b>−(yx<sup>y−1</sup> + yˣ log y)/(xʸ log x + xy<sup>x−1</sup>)</b>'], {vars:XY, ph:PHXY, rng:{x:[1.2, 2.4], y:[1.2, 2.4]}})},
 {id:'x3a', topic:'logd', src:'Exercise 3.1 Q3(i)', q:'Find dy/dx: xʸ = yˣ.', ...fx(({x, y}) => y * (x * Ln(y) - y) / (x * (y * Ln(x) - x)), '(y − x log y)y/[(x − y log x)x]', ['y log x = x log y', 'y′ log x + y/x = log y + (x/y)y′', 'y′(log x − x/y) = log y − y/x', 'Multiply top and bottom by xy', 'Answer: <b>(y − x log y)y/[(x − y log x)x]</b>'], {vars:XY, ph:PHXY, rng:{x:[1.2, 3], y:[1.2, 3]}})},
 {id:'x3b', topic:'logd', src:'Exercise 3.1 Q3(ii)', q:'Find dy/dx: xʸ = e<sup>x − y</sup>.', ...fx(({x}) => Ln(x) / (1 + Ln(x)) ** 2, 'log x/(1 + log x)²', ['Take logs: y log x = x − y ⇒ y(1 + log x) = x ⇒ y = x/(1 + log x)', 'Quotient rule: dy/dx = [(1 + log x) − x·(1/x)]/(1 + log x)²', 'Answer: <b>log x/(1 + log x)²</b>'], {vars:XY, ph:'in x (or x and y)', rng:{x:[0.6, 3]}, curve:{F:({x, y}) => y * Ln(x) - x + y}})},
 {id:'x3c', topic:'logd', src:'Exercise 3.1 Q3(iii)', q:'Find dy/dx: (x − y)e<sup>x/(x − y)</sup> = 7.', ...fx(({x, y}) => (2 * y - x) / y, '(2y − x)/y', ['Logs: log(x − y) + x/(x − y) = log 7. Let u = x − y', 'u′/u + (u − xu′)/u² = 0 ⇒ u′u + u − xu′ = 0 ⇒ u′ = u/(x − u) = (x − y)/y', 'u′ = 1 − y′ ⇒ y′ = 1 − (x − y)/y', 'Answer: <b>(2y − x)/y</b>'], {vars:XY, ph:PHXY})},
 {id:'x3d', topic:'logd', src:'Exercise 3.1 Q3(iv)', q:'Find dy/dx: y = x<sup>log x</sup>.', ...fx(({x}) => 2 * x ** (Ln(x) - 1) * Ln(x), '2x^(log x − 1)·log x', ['log y = (log x)²', '(1/y)y′ = 2 log x × (1/x)', 'y′ = 2x<sup>log x</sup> log x / x', 'Answer: <b>2x<sup>log x − 1</sup> log x</b>'])},
 /* --- rate of change --- */
 {id:'r11', topic:'rate', src:'Book Ex 11', q:'A spherical balloon is blown up. Find the rate of change of its surface area with respect to r when r = 2 cm.', ...C('dA/dr at r = 2 (cm²/cm)', 16 * PI, ['A = 4πr²', 'dA/dr = 8πr', 'At r = 2: 8π × 2 = 16π', 'Answer: <b>16π ≈ 50.27 cm²/cm</b>'], {ansText:'16π ≈ 50.27', ph:'e.g. 16π or 50.27'})},
 {id:'r12', topic:'rate', src:'Book Ex 12', q:'Find the rate of change of the volume of a sphere with respect to its surface area when the radius is 5 m.', ...C('dV/dS at r = 5', 2.5, ['V = (4/3)πr³ ⇒ dV/dr = 4πr²; S = 4πr² ⇒ dS/dr = 8πr', 'dV/dS = (dV/dr)/(dS/dr) = 4πr²/(8πr) = r/2', 'At r = 5: 5/2', 'Answer: <b>5/2 m³/m²</b>'], {ansText:'5/2'})},
 {id:'r13', topic:'rate', src:'Book Ex 13', q:'A cylinder of radius 0.5 m is filled with oil at 0.25π m³/min. How fast does the oil level rise?', ...C('dh/dt (m/min)', 1, ['V = πr²h = π(0.5)²h = (π/4)h', 'dV/dt = (π/4)·dh/dt', '0.25π = (π/4)·dh/dt ⇒ dh/dt = 1', 'Answer: <b>1 m/min</b>'], {ansText:'1 m/min'})},
 {id:'r14', topic:'rate', src:'Book Ex 14', q:'A boy 1 m tall walks towards a 5 m lamp post at 0.5 m/s. At what rate does his shadow shorten?', ...C('rate of decrease of the shadow (m/s)', NaN, ['Let x = distance from the post, y = shadow; dx/dt = −0.5 (getting closer)', 'Similar triangles: 5/1 = (x + y)/y ⇒ 4y = x', '4·dy/dt = dx/dt ⇒ dy/dt = −0.5/4 = −1/8', 'Answer: <b>the shadow decreases at 1/8 m/s</b> (dy/dt = −1/8)'], {check:chkAbs(1 / 8), ansText:'1/8 m/s', ph:'m/s'})},
 {id:'y1', topic:'rate', src:'Exercise 3.2 Q1', q:'Find the rate of change of the circumference of a circle with respect to its radius.', ...C('dC/dr', 2 * PI, ['C = 2πr', 'dC/dr = 2π (the same for every r)', 'Answer: <b>2π ≈ 6.283</b>'], {ansText:'2π', ph:'e.g. 2π'})},
 {id:'y2', topic:'rate', src:'Exercise 3.2 Q2', q:'Find the rate of change of the lateral surface area of a cube with respect to its side x when x = 4 cm.', ...C('d(4x²)/dx at x = 4', 32, ['Lateral surface (4 walls) = 4x²', 'd/dx(4x²) = 8x', 'At x = 4: 32', 'Answer: <b>32 cm²/cm</b>'], {ansText:'32'})},
 {id:'y3', topic:'rate', src:'Exercise 3.2 Q3', q:'The rate of change of the volume of a sphere equals the rate of change of its radius. Find the radius and the surface area.', ...C('radius, surface area', NaN, ['dV/dt = 4πr²·dr/dt and dV/dt = dr/dt ⇒ 4πr² = 1', 'r² = 1/(4π) ⇒ r = 1/(2√π) ≈ 0.2821', 'Surface area = 4πr² = 1 square unit', 'Answer: <b>r = 1/(2√π), surface area 1</b>'], {check:chkL([1 / (2 * Sq(PI)), 1]), ansText:'1/(2√π), 1', ph:'r, S'})},
 {id:'y4', topic:'rate', src:'Exercise 3.2 Q4', q:'A cone\'s volume changes at 40 cm³/s; its height always equals its diameter. Find the rate of change of the radius when the base area is 1 m².', ...C('dr/dt (cm/s)', 0.002, ['h = 2r ⇒ V = (1/3)πr²(2r) = (2/3)πr³', 'dV/dt = 2πr²·dr/dt', 'Base area πr² = 1 m² = 10,000 cm² ⇒ 40 = 2 × 10,000 × dr/dt', 'Answer: <b>dr/dt = 0.002 cm/s</b>'], {ansText:'0.002 cm/s'})},
 {id:'y5', topic:'rate', src:'Exercise 3.2 Q5 (misprint)', q:'For what x is the rate of increase of C(x) = x³ − 5x² + 5x + 8 twice the rate of increase of x? (The book prints "− 5x"; its key uses −5x².)', ...C('values of x', NaN, ['dC/dt = C′(x)·dx/dt = 2·dx/dt ⇒ C′(x) = 2', '3x² − 10x + 5 = 2 ⇒ 3x² − 10x + 3 = 0', '(3x − 1)(x − 3) = 0', 'Printed as x³ − 5x + 5x + 8 the answer would be x = √(2/3) — the key 3, 1/3 needs −5x²', 'Answer: <b>x = 3 or x = 1/3</b>'], {check:chkSetN([3, 1 / 3]), ansText:'3, 1/3', ph:'e.g. 2, 1/2'})},
 {id:'y6', topic:'rate', src:'Exercise 3.2 Q6', q:'A cone\'s radius grows at 3 cm/min and its height falls at 4 cm/min. Find the rate of change of the lateral surface area when r = 7 cm, h = 24 cm.', ...C('dS/dt (cm²/min)', 54 * PI, ['S = πrl with l = √(r² + h²) = √(49 + 576) = 25', 'dl/dt = (r·dr/dt + h·dh/dt)/l = (21 − 96)/25 = −3', 'dS/dt = π(l·dr/dt + r·dl/dt) = π(75 − 21)', 'Answer: <b>54π ≈ 169.65 cm²/min</b>'], {ansText:'54π', ph:'e.g. 54π'})},
 {id:'y7', topic:'rate', src:'Exercise 3.2 Q7', q:'A 10 m ladder leans on a wall; its foot slides away at 2 m/min. How fast does the top fall when the foot is 6 m from the wall?', ...C('rate of fall of the top (m/min)', NaN, ['x² + y² = 100; x = 6 ⇒ y = 8', '2x·dx/dt + 2y·dy/dt = 0 ⇒ dy/dt = −(6/8) × 2', 'dy/dt = −3/2 (negative: the top goes down)', 'Answer: <b>the top falls at 3/2 m/min</b> (book key: −3/2)'], {check:chkAbs(1.5), ansText:'3/2 m/min', ph:'m/min'})},
 {id:'y8', topic:'rate', src:'Exercise 3.2 Q8', q:'A 10 cm iron ball has an ice coat that melts at 50 cm³/min. How fast does the ice thickness decrease when it is 5 cm?', ...C('rate of decrease of thickness (cm/min)', NaN, ['With thickness h: V(ice) = (4/3)π[(10 + h)³ − 10³]', 'dV/dt = 4π(10 + h)²·dh/dt = −50', 'At h = 5: 4π × 225 × dh/dt = −50 ⇒ dh/dt = −50/(900π) = −1/(18π)', 'Answer: <b>1/(18π) ≈ 0.0177 cm/min</b> (book key: −1/(18π))'], {check:chkAbs(1 / (18 * PI)), ansText:'1/(18π)', ph:'cm/min'})},
 /* --- cost, revenue, marginals --- */
 {id:'m10a', topic:'marg', src:'Book Ex 10(i)', q:'Variable cost V(x) = x² − 2x; fixed cost ₹15,000. Find the total cost function C(x).', ...fx(({x}) => x * x - 2 * x + 15000, 'x² − 2x + 15000', ['C(x) = V(x) + fixed cost', 'Answer: <b>C(x) = x² − 2x + 15000</b>'], {ph:'C(x) in x'})},
 {id:'m10b', topic:'marg', src:'Book Ex 10(ii)', q:'Price per unit p = 5 − x. Find the revenue function R(x).', ...fx(({x}) => 5 * x - x * x, '5x − x²', ['R = p × x', '= (5 − x)x', 'Answer: <b>R(x) = 5x − x²</b>'], {ph:'R(x) in x'})},
 {id:'m15a', topic:'marg', src:'Book Ex 15', q:'Variable cost of x toys is x times (30 + x); storage costs ₹1500. Find the total cost function.', ...fx(({x}) => x * x + 30 * x + 1500, 'x² + 30x + 1500', ['Variable cost = x(x + 30) = x² + 30x', 'Fixed cost = 1500', 'Answer: <b>C(x) = x² + 30x + 1500</b>'], {ph:'C(x) in x'})},
 {id:'m15b', topic:'marg', src:'Book Ex 15', q:'For C(x) = x² + 30x + 1500, find the marginal cost when 20 toys are produced.', ...C('MC at x = 20 (₹)', 70, ['MC = dC/dx = 2x + 30', 'MC(20) = 40 + 30', 'Answer: <b>₹70</b>'], {unit:'₹', ansText:'₹70'})},
 {id:'m16a', topic:'marg', src:'Book Ex 16', q:'The price per unit is p = 30 − 2x. Find the revenue function.', ...fx(({x}) => 30 * x - 2 * x * x, '30x − 2x²', ['R = p·x = (30 − 2x)x', 'Answer: <b>R = 30x − 2x²</b>'], {ph:'R(x) in x'})},
 {id:'m16b', topic:'marg', src:'Book Ex 16', q:'For p = 30 − 2x, find the marginal revenue when 5 units are demanded.', ...C('MR at x = 5 (₹)', 10, ['R = 30x − 2x² ⇒ MR = dR/dx = 30 − 4x', 'MR(5) = 30 − 20', 'Meaning: one more unit beyond 5 adds about ₹10 to revenue', 'Answer: <b>₹10</b>'], {unit:'₹', ansText:'₹10'})},
 {id:'y9a', topic:'marg', src:'Exercise 3.2 Q9(i)', q:'Raw material costs the square of the pens made, transport is twice the number of pens, property tax ₹5000. Find C(x).', ...fx(({x}) => x * x + 2 * x + 5000, 'x² + 2x + 5000', ['Raw material x², transport 2x, fixed tax 5000', 'Answer: <b>C(x) = x² + 2x + 5000</b>'], {ph:'C(x) in x'})},
 {id:'y9b', topic:'marg', src:'Exercise 3.2 Q9(ii)', q:'With C(x) = x² + 2x + 5000, find the cost of producing the 21st pen.', ...C('C(21) − C(20) (₹)', 43, ['Cost of the 21st pen = C(21) − C(20)', 'C(21) = 441 + 42 + 5000 = 5483; C(20) = 400 + 40 + 5000 = 5440', 'Answer: <b>₹43</b>'], {unit:'₹', ansText:'₹43'})},
 {id:'y9c', topic:'marg', src:'Exercise 3.2 Q9(iii)', q:'With C(x) = x² + 2x + 5000, find the marginal cost of producing 50 pens.', ...C('MC(50) (₹)', 102, ['MC = 2x + 2', 'MC(50) = 100 + 2', 'Answer: <b>₹102</b>'], {unit:'₹', ansText:'₹102'})},
 {id:'y10a', topic:'marg', src:'Exercise 3.2 Q10', q:'Price p is linear in x; 1400 units sell at ₹4 and 1800 units at ₹2. Find p in terms of x.', ...fx(({x}) => 11 - x / 200, '11 − x/200', ['Slope = (2 − 4)/(1800 − 1400) = −1/200', 'p − 4 = −(1/200)(x − 1400) ⇒ p = 4 + 7 − x/200', 'Answer: <b>p = 11 − x/200</b>'], {ph:'p in x'})},
 {id:'y10b', topic:'marg', src:'Exercise 3.2 Q10', q:'With p = 11 − x/200, find the revenue function R(x).', ...fx(({x}) => 11 * x - x * x / 200, '11x − x²/200', ['R = p·x', 'Answer: <b>R = 11x − x²/200</b>'], {ph:'R(x) in x'})},
 {id:'y10c', topic:'marg', src:'Exercise 3.2 Q10', q:'With R = 11x − x²/200, find the marginal revenue function.', ...fx(({x}) => 11 - x / 100, '11 − x/100', ['MR = dR/dx', 'Answer: <b>MR = 11 − x/100</b>'], {ph:'MR in x'})},
 {id:'c2a', topic:'marg', src:'Case Study II Q1', q:'Toy costs per level (100 → 300 toys): raw material ₹800 → 2400, production supply 2000 → 6000, freight 1000 → 3000, property tax 5000, salaries 20000. Which is the fixed cost? (i) number of toys (ii) raw material (iii) production supply (iv) salaries', ...C('option', NaN, ['A fixed cost does not change with output', 'Salaries stay ₹20,000 at every level (property tax too, but it is not offered)', 'Answer: <b>(iv) salaries</b>'], {check:chkOpt('iv'), ansText:'(iv)', ph:'i, ii, iii or iv'})},
 {id:'c2b', topic:'marg', src:'Case Study II Q2', q:'Same table. Total cost C(x) for x toys: (i) 8x² + 30x + 25000 (ii) 8x² + 30x + 20000 (iii) 38x + 25000 (iv) 28x + 25000', ...C('option', NaN, ['Per toy: raw material 800/100 = 8, supply 2000/100 = 20, freight 1000/100 = 10 ⇒ 38 per toy', 'Fixed: 5000 + 20000 = 25000', 'Answer: <b>(iii) 38x + 25000</b>'], {check:chkOpt('iii'), ansText:'(iii)', ph:'i, ii, iii or iv'})},
 {id:'c2c', topic:'marg', src:'Case Study II Q3', q:'Price p = 5000 − 10x. The revenue function is: (i) 5000x − 10x² (ii) 5000p − 10p² (iii) 5000 − 10x² (iv) 5000 − 10p²', ...C('option', NaN, ['R = p·x = (5000 − 10x)x', 'Answer: <b>(i) 5000x − 10x²</b>'], {check:chkOpt('i'), ansText:'(i)', ph:'i, ii, iii or iv'})},
 {id:'c2d', topic:'marg', src:'Case Study II Q4', q:'Marginal revenue: (i) 5000 − 20x (ii) 5000 − 20p (iii) −20x (iv) −20p', ...C('option', NaN, ['MR = d/dx(5000x − 10x²)', 'Answer: <b>(i) 5000 − 20x</b>'], {check:chkOpt('i'), ansText:'(i)', ph:'i, ii, iii or iv'})},
 {id:'c2e', topic:'marg', src:'Case Study II Q5', q:'Profit P(x) = R(x) − C(x) is: (i) −18x² + 4970x − 25000 (ii) −10x² + 4962x − 20000 (iii) 10x² + 4962x − 25000 (iv) −10x² + 4962x − 25000', ...C('option', NaN, ['P = 5000x − 10x² − (38x + 25000)', '= −10x² + 4962x − 25000', 'Answer: <b>(iv)</b>'], {check:chkOpt('iv'), ansText:'(iv)', ph:'i, ii, iii or iv'})},
 /* --- tangents and normals (extra) --- */
 {id:'t17', topic:'tang', src:'Book Ex 17', q:'Find the slopes of the tangent and the normal to y = x³ − x at (2, 6).', ...C('slope of tangent, slope of normal', NaN, ['dy/dx = 3x² − 1', 'At x = 2: 12 − 1 = 11', 'Normal slope = −1/11', 'Answer: <b>11 and −1/11</b>'], {check:chkL([11, -1 / 11]), ansText:'11, −1/11', ph:'tangent, normal'})},
 {id:'t18', topic:'tang', src:'Book Ex 18', q:'Find the tangent and the normal to x<sup>2/3</sup> + y<sup>2/3</sup> = 2 at (1, 1).', ...C('tangent; normal', NaN, ['(2/3)x<sup>−1/3</sup> + (2/3)y<sup>−1/3</sup>y′ = 0 ⇒ y′ = −(y/x)<sup>1/3</sup> = −1 at (1, 1)', 'Tangent: y − 1 = −1(x − 1)', 'Normal slope 1: y − 1 = x − 1', 'Answer: <b>x + y − 2 = 0; y − x = 0</b>'], {check:chkLines([[1, 1, -2], [-1, 1, 0]], {ordered:true}), ansText:'x + y − 2 = 0; y − x = 0', ph:'tangent ; normal'})},
 {id:'t19', topic:'tang', src:'Book Ex 19', q:'Find the tangent and normal to f(x) = eˣ + x² + 1 at (0, 2).', ...C('tangent; normal', NaN, ['f′(x) = eˣ + 2x ⇒ f′(0) = 1', 'Tangent: y − 2 = 1(x − 0)', 'Normal: y − 2 = −1(x − 0)', 'Answer: <b>x − y + 2 = 0; x + y − 2 = 0</b>'], {check:chkLines([[1, -1, 2], [1, 1, -2]], {ordered:true}), ansText:'x − y + 2 = 0; x + y − 2 = 0', ph:'tangent ; normal'})},
 {id:'t20', topic:'tang', src:'Book Ex 20', q:'Find the tangent to x² + 3y − 3 = 0 that is parallel to y = 4x − 5.', ...C('equation of the tangent', NaN, ['2x + 3y′ = 0 ⇒ y′ = −2x/3', 'Parallel ⇒ −2x/3 = 4 ⇒ x = −6; then 36 + 3y − 3 = 0 ⇒ y = −11', 'y + 11 = 4(x + 6)', 'Answer: <b>4x − y + 13 = 0</b>'], {check:chkLines([[4, -1, 13]]), ansText:'4x − y + 13 = 0', ph:'e.g. 2x - y + 1 = 0'})},
 {id:'t21', topic:'tang', src:'Book Ex 21', q:'Find the tangents to y = (x³ − 1)(x − 2) where the curve cuts the x-axis.', ...C('both tangents', NaN, ['y = 0 ⇒ x = 1 or x = 2: points (1, 0), (2, 0)', 'dy/dx = 3x²(x − 2) + (x³ − 1): −3 at x = 1, 7 at x = 2', 'y = −3(x − 1) and y = 7(x − 2)', 'Answer: <b>3x + y − 3 = 0; 7x − y − 14 = 0</b>'], {check:chkLines([[3, 1, -3], [7, -1, -14]]), ansText:'3x + y − 3 = 0; 7x − y − 14 = 0', ph:'line ; line'})},
 {id:'t22', topic:'tang', src:'Book Ex 22 (as printed)', q:'Find the tangents to 3x² − y² = 8 that pass through the point (4/3, 0).', ...C('both tangents', NaN, ['Let the tangent touch at (h, k): 3h² − k² = 8 and slope = 3h/k', 'It passes through (4/3, 0): 0 − k = (3h/k)(4/3 − h) ⇒ −k² = 4h − 3h²', 'With k² = 3h² − 8: 3h² − 8 = 3h² − 4h ⇒ h = 2, k = ±2, slope ±3', 'y = ±3(x − 4/3). The book\'s working uses the point (0, 4/3) instead and gets ±√33x − 3y + 4 = 0 (next card)', 'Answer: <b>3x − y − 4 = 0; 3x + y − 4 = 0</b>'], {check:chkLines([[3, -1, -4], [3, 1, -4]]), ansText:'3x − y − 4 = 0; 3x + y − 4 = 0', ph:'line ; line'})},
 {id:'t22b', topic:'tang', src:'Book Ex 22 (book\'s working)', q:'Find the tangents to 3x² − y² = 8 that pass through (0, 4/3) — the point the book\'s solution actually uses.', ...C('both tangents', NaN, ['Touch at (h, k): 3h² − k² = 8, slope 3h/k; through (0, 4/3): k − 4/3 = (3h/k)·h', '⇒ 9h² − 3k² + 4k = 0; put 3h² = k² + 8 ⇒ 24 + 4k = 0 ⇒ k = −6, h = ±√(44/3)', 'Slope = 3h/k = ∓√33/3 ⇒ y − 4/3 = ∓(√33/3)x', 'Answer: <b>√33x + 3y − 4 = 0; √33x − 3y + 4 = 0</b>'], {check:chkLines([[Sq(33), 3, -4], [Sq(33), -3, 4]]), ansText:'±√33x − 3y + 4 = 0', ph:'line ; line (sqrt33 x …)'})},
 {id:'t23', topic:'tang', src:'Book Ex 23', q:'Prove that (x/a)ⁿ + (y/b)ⁿ = 2 touches x/a + y/b = 2 at (a, b) for every n. Type the slope of the curve at (a, b).', ...fx(({a, b}) => -b / a, '−b/a', ['bⁿxⁿ + aⁿyⁿ = 2aⁿbⁿ ⇒ nbⁿx<sup>n−1</sup> + naⁿy<sup>n−1</sup>y′ = 0', 'At (a, b): y′ = −bⁿa<sup>n−1</sup>/(aⁿb<sup>n−1</sup>) = −b/a', 'Tangent: y − b = −(b/a)(x − a) ⇒ x/a + y/b = 2 ✓ (n has dropped out)', 'Answer: <b>slope −b/a</b>'], {vars:['a', 'b'], ph:'in a and b'})},
 {id:'t24', topic:'tang', src:'Book Ex 24', q:'Find the points on y = 4x³ − 2x⁵ where the tangent passes through the origin.', ...C('the points', NaN, ['At (h, k): k = 4h³ − 2h⁵ and slope 12h² − 10h⁴', 'Through the origin: k = h(12h² − 10h⁴) = 12h³ − 10h⁵', '4h³ − 2h⁵ = 12h³ − 10h⁵ ⇒ 8h³(h² − 1) = 0 ⇒ h = 0, ±1', 'Answer: <b>(0, 0), (1, 2), (−1, −2)</b>'], {check:chkPts([[0, 0], [1, 2], [-1, -2]]), ansText:'(0, 0), (1, 2), (−1, −2)', ph:'(x, y), (x, y), …'})},
 {id:'z1a', topic:'tang', src:'Exercise 3.3 Q1(i)', q:'Slopes of the tangent and the normal to y = x³ − x at x = 1.', ...C('tangent, normal', NaN, ['dy/dx = 3x² − 1 = 2 at x = 1', 'Normal = −1/2', 'Answer: <b>2, −1/2</b>'], {check:chkL([2, -0.5]), ansText:'2, −1/2', ph:'tangent, normal'})},
 {id:'z1b', topic:'tang', src:'Exercise 3.3 Q1(ii)', q:'Slopes of the tangent and the normal to y = 3x² − 6x at x = 2.', ...C('tangent, normal', NaN, ['dy/dx = 6x − 6 = 6', 'Normal = −1/6', 'Answer: <b>6, −1/6</b>'], {check:chkL([6, -1 / 6]), ansText:'6, −1/6', ph:'tangent, normal'})},
 {id:'z1c', topic:'tang', src:'Exercise 3.3 Q1(iii)', q:'Slopes of the tangent and the normal to y = (x − 1)/(x − 2) at x = 10.', ...C('tangent, normal', NaN, ['dy/dx = [(x − 2) − (x − 1)]/(x − 2)² = −1/(x − 2)²', 'At x = 10: −1/64; normal = 64', 'Answer: <b>−1/64, 64</b>'], {check:chkL([-1 / 64, 64]), ansText:'−1/64, 64', ph:'tangent, normal'})},
 {id:'z1d', topic:'tang', src:'Exercise 3.3 Q1(iv)', q:'Slopes of the tangent and the normal to x<sup>2/3</sup> + y<sup>2/3</sup> = 2 at (1, 1).', ...C('tangent, normal', NaN, ['y′ = −(y/x)<sup>1/3</sup> = −1', 'Normal = 1', 'Answer: <b>−1, 1</b>'], {check:chkL([-1, 1]), ansText:'−1, 1', ph:'tangent, normal'})},
 {id:'z2a', topic:'tang', src:'Exercise 3.3 Q2(i)', q:'Tangent and normal to y = x³ − 3x + 5 at (2, 7).', ...C('tangent; normal', NaN, ['dy/dx = 3x² − 3 = 9 at x = 2', 'Tangent: y − 7 = 9(x − 2)', 'Normal: y − 7 = −(1/9)(x − 2) ⇒ 9y − 63 = −x + 2', 'Answer: <b>9x − y − 11 = 0; x + 9y − 65 = 0</b>'], {check:chkLines([[9, -1, -11], [1, 9, -65]], {ordered:true}), ansText:'9x − y − 11 = 0; x + 9y − 65 = 0', ph:'tangent ; normal'})},
 {id:'z2b', topic:'tang', src:'Exercise 3.3 Q2(ii)', q:'Tangent and normal to x = at², y = 2at at t = 2.', ...C('tangent; normal', NaN, ['Point: (4a, 4a); dy/dx = 1/t = 1/2', 'Tangent: y − 4a = ½(x − 4a) ⇒ x − 2y + 4a = 0', 'Normal: slope −2: y − 4a = −2(x − 4a) ⇒ 2x + y − 12a = 0', 'Answer: <b>x − 2y + 4a = 0; 2x + y − 12a = 0</b>'], {check:chkLines([({a}) => [1, -2, 4 * a], ({a}) => [2, 1, -12 * a]], {ordered:true, vars:['a']}), ansText:'x − 2y + 4a = 0; 2x + y − 12a = 0', ph:'tangent ; normal (with a)'})},
 {id:'z3', topic:'tang', src:'Exercise 3.3 Q3', q:'Find the tangents to y = 2x³ − 15x² + 36x − 21 that are parallel to the x-axis.', ...C('the tangents', NaN, ['dy/dx = 6x² − 30x + 36 = 6(x − 2)(x − 3) = 0 ⇒ x = 2, 3', 'y(2) = 16 − 60 + 72 − 21 = 7; y(3) = 54 − 135 + 108 − 21 = 6', 'Horizontal lines through those points', 'Answer: <b>y = 7; y = 6</b>'], {check:chkLines([[0, 1, -7], [0, 1, -6]]), ansText:'y = 7; y = 6', ph:'line ; line'})},
 {id:'z4', topic:'tang', src:'Exercise 3.3 Q4', q:'Find the tangents to y = x³ + 2x − 4 that are perpendicular to x + 14y + 3 = 0.', ...C('the tangents', NaN, ['Line slope −1/14 ⇒ tangent slope 14', '3x² + 2 = 14 ⇒ x = ±2: points (2, 8) and (−2, −16)', 'y − 8 = 14(x − 2); y + 16 = 14(x + 2)', 'Answer: <b>14x − y − 20 = 0; 14x − y + 12 = 0</b>'], {check:chkLines([[14, -1, -20], [14, -1, 12]]), ansText:'14x − y − 20 = 0; 14x − y + 12 = 0', ph:'line ; line'})},
 {id:'z5', topic:'tang', src:'Exercise 3.3 Q5', q:'Tangent and normal to y = (x − 7)/(x² − 5x + 6) where it cuts the x-axis.', ...C('tangent; normal', NaN, ['y = 0 ⇒ x = 7: point (7, 0)', 'dy/dx = [(x² − 5x + 6) − (x − 7)(2x − 5)]/(x² − 5x + 6)²; at x = 7: 20/400 = 1/20', 'Tangent: y = (x − 7)/20; normal: y = −20(x − 7)', 'Answer: <b>x − 20y − 7 = 0; 20x + y − 140 = 0</b>'], {check:chkLines([[1, -20, -7], [20, 1, -140]], {ordered:true}), ansText:'x − 20y − 7 = 0; 20x + y − 140 = 0', ph:'tangent ; normal'})},
 {id:'z6', topic:'tang', src:'Exercise 3.3 Q6', q:'Find the normal to x² = 4y that passes through (1, 2).', ...C('equation of the normal', NaN, ['At (h, h²/4) the tangent slope is h/2, the normal slope −2/h', 'Through (1, 2): 2 − h²/4 = (−2/h)(1 − h) ⇒ h³ = 8 ⇒ h = 2, point (2, 1)', 'Normal slope −1: y − 1 = −(x − 2)', 'Answer: <b>x + y − 3 = 0</b>'], {check:chkLines([[1, 1, -3]]), ansText:'x + y − 3 = 0', ph:'e.g. x - y + 1 = 0'})},
 {id:'z7', topic:'tang', src:'Exercise 3.3 Q7', q:'For y = x² + 3x + 4, find all points where the tangent passes through the origin.', ...C('the points', NaN, ['At (h, k): k = h² + 3h + 4, slope 2h + 3', 'Through the origin: k = h(2h + 3)', 'h² + 3h + 4 = 2h² + 3h ⇒ h² = 4 ⇒ h = ±2', 'Answer: <b>(2, 14) and (−2, 2)</b>'], {check:chkPts([[2, 14], [-2, 2]]), ansText:'(2, 14), (−2, 2)', ph:'(x, y), (x, y)'})},
 {id:'z8', topic:'tang', src:'Exercise 3.3 Q8', q:'Show that x/a + y/b = 1 touches y = be<sup>−x/a</sup> where the curve crosses the y-axis. Type the slope of the curve there.', ...fx(({a, b}) => -b / a, '−b/a', ['The curve meets the y-axis at x = 0: point (0, b)', 'dy/dx = −(b/a)e<sup>−x/a</sup> = −b/a at x = 0', 'The line passes through (0, b) and has slope −b/a too, so it is the tangent there', 'Answer: <b>−b/a</b>'], {vars:['a', 'b'], ph:'in a and b'})},
 {id:'z9', topic:'tang', src:'Exercise 3.3 Q9', q:'Show that xy = a² and x² + y² = 2a² touch each other. Type the common slope at the meeting point (a, a).', ...C('common slope', -1, ['Solve: x² + a⁴/x² = 2a² ⇒ (x² − a²)² = 0 ⇒ x = ±a: they meet at (a, a) and (−a, −a)', 'xy = a²: y′ = −y/x = −1; circle: y′ = −x/y = −1', 'Same point, same slope ⇒ they touch', 'Answer: <b>−1</b>'], {ansText:'−1'})},
 {id:'z10', topic:'tang', src:'Exercise 3.3 Q10', q:'Prove that xy = 4 and x² + y² = 8 touch each other. Type the points of contact.', ...C('points of contact', NaN, ['x² + 16/x² = 8 ⇒ (x² − 4)² = 0 ⇒ x = ±2', 'Points (2, 2), (−2, −2); both slopes = −1 there (−y/x and −x/y)', 'Answer: <b>(2, 2) and (−2, −2)</b>'], {check:chkPts([[2, 2], [-2, -2]]), ansText:'(2, 2), (−2, −2)', ph:'(x, y), (x, y)'})},
 /* --- increasing / decreasing, critical points --- */
 {id:'i25', topic:'mono', src:'Book Ex 25', q:'Show (without derivatives) that f(x) = x² is increasing on (0, ∞) and decreasing on (−∞, 0).', ...C('proof', NaN, ['On (0, ∞): take x₁ &lt; x₂. Multiply by x₁ > 0: x₁² &lt; x₁x₂; multiply by x₂ > 0: x₁x₂ &lt; x₂²', 'So x₁² &lt; x₂², i.e. f(x₁) &lt; f(x₂): increasing', 'On (−∞, 0): multiplying x₁ &lt; x₂ by a NEGATIVE number turns the sign: x₁² > x₁x₂ > x₂²', 'So f(x₁) > f(x₂): decreasing. On (−∞, ∞) it is neither', 'Answer: <b>increasing on (0, ∞), decreasing on (−∞, 0)</b>'], {proof:true, ansText:'proof'})},
 {id:'il2', topic:'mono', src:'Fig. 10', q:'Find the critical point of f(x) = (x − 1)² + 2.', ...C('critical point', 1, ['f′(x) = 2(x − 1)', 'f′ = 0 ⇒ x = 1 (the curve turns smoothly at (1, 2))', 'Answer: <b>x = 1</b>'], {ansText:'1'})},
 {id:'il3', topic:'mono', src:'Fig. 11', q:'Find the critical points of f(x) = x³ − (3/2)x² − 18x + 1.', ...C('critical points', NaN, ['f′(x) = 3x² − 3x − 18 = 3(x + 2)(x − 3)', 'Answer: <b>x = −2 and x = 3</b>'], {check:chkSetN([-2, 3]), ansText:'−2, 3', ph:'e.g. -1, 4'})},
 {id:'i26a', topic:'mono', src:'Book Ex 26(i)', q:'Find the critical points of f(x) = 12x<sup>4/3</sup> − 6x<sup>1/3</sup> on [−1, 1].', ...C('critical points', NaN, ['f′(x) = 16x<sup>1/3</sup> − 2x<sup>−2/3</sup> = (16x − 2)/x<sup>2/3</sup>', 'f′ = 0 ⇒ x = 1/8; f′ is NOT defined at x = 0 (inside the interval)', 'Answer: <b>x = 0 and x = 1/8</b>'], {check:chkSetN([0, 1 / 8]), ansText:'0, 1/8', ph:'e.g. 0, 1/2'})},
 {id:'i26b', topic:'mono', src:'Book Ex 26(ii)', q:'Find the critical points of f(x) = x⁴/4 − 2x³ + (11/2)x² − 6x.', ...C('critical points', NaN, ['f′(x) = x³ − 6x² + 11x − 6', 'x = 1 is a root; f′ = (x − 1)(x − 2)(x − 3)', 'Answer: <b>x = 1, 2, 3</b>'], {check:chkSetN([1, 2, 3]), ansText:'1, 2, 3', ph:'e.g. 1, 2'})},
 {id:'i27a', topic:'mono', src:'Book Ex 27(i)', q:'Is f(x) = x² monotonic on (0, ∞)? Type increasing, decreasing or neither.', ...C('behaviour', NaN, ['f′(x) = 2x > 0 for every x > 0', 'Answer: <b>increasing — monotonic</b>'], {check:chkMono('inc'), ansText:'increasing', ph:'increasing / decreasing / neither'})},
 {id:'i27b', topic:'mono', src:'Book Ex 27(ii)', q:'Is f(x) = x² monotonic on (−∞, 0)? Type increasing, decreasing or neither.', ...C('behaviour', NaN, ['f′(x) = 2x &lt; 0 for every x &lt; 0', 'Answer: <b>decreasing — monotonic</b>'], {check:chkMono('dec'), ansText:'decreasing', ph:'increasing / decreasing / neither'})},
 {id:'i27c', topic:'mono', src:'Book Ex 27(iii)', q:'Is f(x) = x² monotonic on (−∞, ∞)? Type increasing, decreasing or neither.', ...C('behaviour', NaN, ['f′ changes sign at 0: decreasing on the left, increasing on the right', 'Answer: <b>neither — not monotonic on R</b>'], {check:chkMono('neither'), ansText:'neither', ph:'increasing / decreasing / neither'})},
 {id:'i27d', topic:'mono', src:'Book Ex 27(iv)', q:'Is f(x) = x<sup>1/3</sup> monotonic on R? Type increasing, decreasing or neither.', ...C('behaviour', NaN, ['f′(x) = 1/(3x<sup>2/3</sup>) > 0 for x ≠ 0; f′(0) is not defined (0 is a critical point)', 'f increases on (−∞, 0) and on (0, ∞), and it is continuous at 0', 'Answer: <b>increasing — monotonic</b>'], {check:chkMono('inc'), ansText:'increasing', ph:'increasing / decreasing / neither'})},
 {id:'i28a', topic:'mono', src:'Book Ex 28(i)', q:'Find the intervals where f(x) = x⁴/4 − 2x³ + (11/2)x² − 6x is increasing.', ...C('increasing on', NaN, ['f′(x) = (x − 1)(x − 2)(x − 3): critical points 1, 2, 3', 'Sign of f′ on (−∞, 1), (1, 2), (2, 3), (3, ∞): −, +, −, +', 'Answer: <b>(1, 2) ∪ (3, ∞)</b>'], {check:chkUnion([[1, 2], [3, Infinity]]), ansText:'(1, 2) ∪ (3, ∞)', ph:'e.g. (1,2) U (3,inf)'})},
 {id:'i28b', topic:'mono', src:'Book Ex 28(ii)', q:'Find the intervals where f(x) = x⁴/4 − 2x³ + (11/2)x² − 6x is decreasing.', ...C('decreasing on', NaN, ['Same sign chart: −, +, −, +', 'Answer: <b>(−∞, 1) ∪ (2, 3)</b>'], {check:chkUnion([[-Infinity, 1], [2, 3]]), ansText:'(−∞, 1) ∪ (2, 3)', ph:'e.g. (-inf,1) U (2,3)'})},
 {id:'i29', topic:'mono', src:'Book Ex 29', q:'C(x) = 2x(x + 3)/(x + 2) + 2. Prove MC falls as output rises: type d(MC)/dx.', ...fx(({x}) => -8 / (x + 2) ** 3, '−8/(x + 2)³', ['C′(x) = 2[(2x + 3)(x + 2) − (x² + 3x)]/(x + 2)² = 2(x² + 4x + 6)/(x + 2)²', 'MC = 2[1 + 2/(x + 2)²]', 'd(MC)/dx = 2 × 2 × (−2)/(x + 2)³ = −8/(x + 2)³ &lt; 0 for x ≥ 0, so MC falls', 'Answer: <b>−8/(x + 2)³</b>'], {ph:'d(MC)/dx in x'})},
 {id:'q1a', topic:'mono', src:'Exercise 3.4 Q1(i)', q:'Critical points of f(x) = x³ − 6x² + 9x − 10.', ...C('critical points', NaN, ['f′(x) = 3x² − 12x + 9 = 3(x − 1)(x − 3)', 'Answer: <b>x = 1, 3</b>'], {check:chkSetN([1, 3]), ansText:'1, 3', ph:'e.g. 2, 5'})},
 {id:'q1b', topic:'mono', src:'Exercise 3.4 Q1(ii)', q:'Critical point of f(x) = (log x)/x, x > 0.', ...C('critical point', Math.E, ['f′(x) = (1 − log x)/x²', '1 − log x = 0 ⇒ x = e', 'Answer: <b>x = e</b>'], {ansText:'e', ph:'number (e allowed)'})},
 {id:'q1c', topic:'mono', src:'Exercise 3.4 Q1(iii)', q:'Critical point of f(x) = 50√x − 0.5x − 1000.', ...C('critical point', 2500, ['f′(x) = 25/√x − 0.5', '25/√x = 0.5 ⇒ √x = 50', '(x = 0 is an end of the domain, not an interior point)', 'Answer: <b>x = 2500</b>'], {ansText:'2500'})},
 {id:'q1d', topic:'mono', src:'Exercise 3.4 Q1(iv)', q:'Critical point of f(x) = 5xe<sup>−x/3</sup>.', ...C('critical point', 3, ['f′(x) = 5e<sup>−x/3</sup> − (5x/3)e<sup>−x/3</sup> = 5e<sup>−x/3</sup>(1 − x/3)', 'e<sup>−x/3</sup> is never 0 ⇒ x = 3', 'Answer: <b>x = 3</b>'], {ansText:'3'})},
 {id:'q2a', topic:'mono', src:'Exercise 3.4 Q2(i)', q:'Where is f(x) = x⁴ − 8x³ + 22x² − 24x + 1 increasing, and where decreasing? (Type "increasing … ; decreasing …".)', ...C('increasing ; decreasing', NaN, ['f′(x) = 4x³ − 24x² + 44x − 24 = 4(x − 1)(x − 2)(x − 3)', 'Signs on (−∞, 1), (1, 2), (2, 3), (3, ∞): −, +, −, +', 'Answer: <b>increasing on (1, 2) ∪ (3, ∞); decreasing on (−∞, 1) ∪ (2, 3)</b>'], {check:chkMono2([[1, 2], [3, Infinity]], [[-Infinity, 1], [2, 3]]), ansText:'inc (1, 2) ∪ (3, ∞); dec (−∞, 1) ∪ (2, 3)', ph:'(1,2)U(3,inf) ; (-inf,1)U(2,3)'})},
 {id:'q2b', topic:'mono', src:'Exercise 3.4 Q2(ii)', q:'Where is f(x) = (x + 2)³(x − 3)³ increasing, and where decreasing? (increasing ; decreasing)', ...C('increasing ; decreasing', NaN, ['f′ = 3(x + 2)²(x − 3)³ + 3(x + 2)³(x − 3)² = 3(x + 2)²(x − 3)²(2x − 1)', 'The squares are never negative, so the sign of f′ is the sign of (2x − 1)', 'x = −2 and x = 3 are critical points where f′ does NOT change sign', 'Answer: <b>increasing on (1/2, ∞); decreasing on (−∞, 1/2)</b>'], {check:chkMono2([[0.5, Infinity]], [[-Infinity, 0.5]], [[[[0.5, 3], [3, Infinity]], [[-Infinity, -2], [-2, 0.5]]], [[[0.5, Infinity]], [[-Infinity, -2], [-2, 0.5]]], [[[0.5, 3], [3, Infinity]], [[-Infinity, 0.5]]]]), ansText:'inc (1/2, ∞); dec (−∞, 1/2)', ph:'increasing ; decreasing'})},
 {id:'q2c', topic:'mono', src:'Exercise 3.4 Q2(iii)', q:'Where is f(x) = x²eˣ increasing, and where decreasing? (increasing ; decreasing)', ...C('increasing ; decreasing', NaN, ['f′(x) = 2xeˣ + x²eˣ = eˣ·x(x + 2), and eˣ > 0', 'Signs on (−∞, −2), (−2, 0), (0, ∞): +, −, +', 'Answer: <b>increasing on (−∞, −2) ∪ (0, ∞); decreasing on (−2, 0)</b>'], {check:chkMono2([[-Infinity, -2], [0, Infinity]], [[-2, 0]]), ansText:'inc (−∞, −2) ∪ (0, ∞); dec (−2, 0)', ph:'increasing ; decreasing'})},
 {id:'q3', topic:'mono', src:'Exercise 3.4 Q3', q:'Show f(x) = log(1 + x) + 1/(1 + x) increases on (0, ∞). Type f′(x) as one fraction.', ...fx(({x}) => x / (1 + x) ** 2, 'x/(1 + x)²', ['f′(x) = 1/(1 + x) − 1/(1 + x)²', '= [(1 + x) − 1]/(1 + x)² = x/(1 + x)²', 'For x > 0 both top and bottom are positive ⇒ f′ > 0 ⇒ f increases on (0, ∞)', 'Answer: <b>f′(x) = x/(1 + x)²</b>'], {ph:"f'(x) in x"})},
 {id:'q4', topic:'mono', src:'Exercise 3.4 Q4', q:'Prove f(x) = x² − x + 1 is neither increasing nor decreasing on (0, 1): type the point where f′ changes sign.', ...C('the turning point', 0.5, ['f′(x) = 2x − 1', 'f′ &lt; 0 on (0, ½) and f′ > 0 on (½, 1)', 'f falls then rises inside (0, 1) ⇒ neither increasing nor decreasing there', 'Answer: <b>x = 1/2</b>'], {ansText:'1/2'})},
 {id:'q5', topic:'mono', src:'Exercise 3.4 Q5', q:'R(x) = 240000 − (x − 500)². When is revenue increasing and when decreasing? (increasing ; decreasing)', ...C('increasing ; decreasing', NaN, ['R′(x) = −2(x − 500)', 'R′ > 0 for x &lt; 500, R′ &lt; 0 for x > 500 (output x ≥ 0)', 'Answer: <b>increasing for 0 ≤ x &lt; 500; decreasing for x > 500</b>'], {check:chkMono2([[0, 500]], [[500, Infinity]], [[[[-Infinity, 500]], [[500, Infinity]]]]), ansText:'inc x < 500; dec x > 500', ph:'x < 500 ; x > 500 or intervals'})},
 {id:'q6a', topic:'mono', src:'Exercise 3.4 Q6(i) (key slip)', q:'x = (1/3)p² − 2p + 3 units sell at price p. Find the revenue function R in terms of p.', ...fx(({p}) => p ** 3 / 3 - 2 * p * p + 3 * p, 'p³/3 − 2p² + 3p', ['R = price × quantity = p·x', '= p[(1/3)p² − 2p + 3]', 'The book key prints (1/3)p³ − 2p² + 3: the last term must be 3p', 'Answer: <b>R = (1/3)p³ − 2p² + 3p</b>'], {vars:['p'], ph:'R in p'})},
 {id:'q6b', topic:'mono', src:'Exercise 3.4 Q6(ii)', q:'With R = p³/3 − 2p² + 3p, find the price intervals where revenue increases and decreases. (increasing ; decreasing)', ...C('increasing ; decreasing', NaN, ['dR/dp = p² − 4p + 3 = (p − 1)(p − 3)', 'Signs on p &lt; 1, 1 &lt; p &lt; 3, p > 3: +, −, +', 'Answer: <b>increasing for p &lt; 1 or p > 3; decreasing for 1 &lt; p &lt; 3</b>'], {check:chkMono2([[-Infinity, 1], [3, Infinity]], [[1, 3]], [[[[0, 1], [3, Infinity]], [[1, 3]]]]), ansText:'inc p < 1 or p > 3; dec 1 < p < 3', ph:'increasing ; decreasing'})},
 {id:'q7', topic:'mono', src:'Exercise 3.4 Q7', q:'C(x) = 2x(x + 4)/(x + 3) + 3. Show MC falls continuously: type d(MC)/dx.', ...fx(({x}) => -12 / (x + 3) ** 3, '−12/(x + 3)³', ['C′(x) = 2[(2x + 4)(x + 3) − (x² + 4x)]/(x + 3)² = 2(x² + 6x + 12)/(x + 3)²', 'MC = 2[1 + 3/(x + 3)²]', 'd(MC)/dx = −12/(x + 3)³ &lt; 0 for x ≥ 0', 'Answer: <b>−12/(x + 3)³</b>'], {ph:'d(MC)/dx in x'})},
 {id:'q8', topic:'mono', src:'Exercise 3.4 Q8', q:'p = 29 − x and C(x) = 45 + 11x. Where is the profit increasing and where decreasing? (increasing ; decreasing)', ...C('increasing ; decreasing', NaN, ['P = (29 − x)x − 45 − 11x = −x² + 18x − 45', 'P′(x) = 18 − 2x: positive for x &lt; 9, negative for x > 9', 'Answer: <b>increasing on (0, 9); decreasing on (9, ∞)</b>'], {check:chkMono2([[0, 9]], [[9, Infinity]], [[[[-Infinity, 9]], [[9, Infinity]]]]), ansText:'inc (0, 9); dec (9, ∞)', ph:'increasing ; decreasing'})},
 /* --- maxima and minima --- */
 {id:'x30a', topic:'ext', src:'Book Ex 30(i)', q:'Absolute maximum and minimum of f(x) = |x| + 3 (type "none" where there is none).', ...C('max, min', NaN, ['|x| ≥ 0 ⇒ f(x) ≥ 3, with equality at x = 0', 'f grows without limit as |x| grows', 'Answer: <b>max: none; min: 3</b>'], {check:chkL([null, 3]), ansText:'none, 3', ph:'max, min'})},
 {id:'x30b', topic:'ext', src:'Book Ex 30(ii)', q:'Absolute maximum and minimum of f(x) = 9x² + 12x + 2 ("none" if none).', ...C('max, min', NaN, ['f(x) = (3x + 2)² − 2 ≥ −2', 'Equality at x = −2/3; no upper limit', 'Answer: <b>max: none; min: −2</b>'], {check:chkL([null, -2]), ansText:'none, −2', ph:'max, min'})},
 {id:'x30c', topic:'ext', src:'Book Ex 30(iii)', q:'Absolute maximum and minimum of f(x) = 2x + 5 on the OPEN interval (−2, 4) ("none" if none).', ...C('max, min', NaN, ['−2 &lt; x &lt; 4 ⇒ 1 &lt; f(x) &lt; 13', 'The values 1 and 13 are approached but never reached (the end points are left out)', 'On the closed interval [−2, 4] the min would be 1 and the max 13', 'Answer: <b>max: none; min: none</b>'], {check:chkL([null, null]), ansText:'none, none', ph:'max, min'})},
 {id:'x31', topic:'ext', src:'Book Ex 31', q:'f(x) = x⁴ − 8x³ + 22x² − 24x + 1. Type: max point, max value, then each min point and value (smaller x first).', ...C('2, −7, 1, −8, 3, −8', NaN, ['f′(x) = 4(x − 1)(x − 2)(x − 3) = 0 ⇒ x = 1, 2, 3', 'Sign of f′: − | + | − | + across 1, 2, 3 (first derivative test)', 'x = 1: − to + ⇒ min, f(1) = −8; x = 2: + to − ⇒ max, f(2) = −7; x = 3: − to + ⇒ min, f(3) = −8', 'Answer: <b>max at x = 2 (−7); minima at x = 1 (−8) and x = 3 (−8)</b>'], {check:chkL([2, -7, 1, -8, 3, -8]), ansText:'2, −7, 1, −8, 3, −8', ph:'2, -7, 1, …'})},
 {id:'x32', topic:'ext', src:'Book Ex 32', q:'Second derivative test: f(x) = (4/3)x³ + 6x² + 8x + 7. Type: max point, max value, min point, min value.', ...C('max point, value, min point, value', NaN, ['f′(x) = 4x² + 12x + 8 = 4(x + 1)(x + 2) ⇒ x = −2, −1', 'f″(x) = 8x + 12: f″(−2) = −4 &lt; 0 ⇒ max; f″(−1) = 4 > 0 ⇒ min', 'f(−2) = −32/3 + 24 − 16 + 7 = 13/3; f(−1) = −4/3 + 6 − 8 + 7 = 11/3', 'Answer: <b>max at x = −2 (13/3); min at x = −1 (11/3)</b>'], {check:chkL([-2, 13 / 3, -1, 11 / 3]), ansText:'−2, 13/3, −1, 11/3', ph:'max pt, value, min pt, value'})},
 {id:'x33', topic:'ext', src:'Book Ex 33', q:'f(x) = x³ − 3x² + 3x + 5. Find the critical point (then decide: max, min or neither).', ...C('critical point', 1, ['f′(x) = 3(x − 1)² = 0 ⇒ x = 1', 'f″(1) = 6(1) − 6 = 0: the second derivative test FAILS', 'First derivative test: f′ > 0 on both sides of 1 — no sign change', 'So x = 1 is a point of inflexion: neither max nor min', 'Answer: <b>x = 1 (neither — inflexion)</b>'], {ansText:'1'})},
 {id:'x34', topic:'ext', src:'Book Ex 34', q:'Absolute max and min of f(x) = x³ − (3/2)x² − 18x + 1 on [−4, 6]. (max, min)', ...C('max, min', NaN, ['f′(x) = 3(x + 2)(x − 3) ⇒ x = −2, 3 (both inside)', 'f(−4) = −15, f(−2) = 23, f(3) = −39.5, f(6) = 55', 'Largest 55 (at the end point 6), smallest −39.5', 'Answer: <b>max 55, min −39.5</b>'], {check:chkL([55, -39.5]), ansText:'55, −39.5', ph:'max, min'})},
 {id:'w1a', topic:'ext', src:'Exercise 3.5 Q1(i)', q:'Local extremum of f(x) = x² − 6x + 16: type the min point and min value.', ...C('min point, min value', NaN, ['f′(x) = 2x − 6 = 0 ⇒ x = 3; f″ = 2 > 0 ⇒ minimum', 'f(3) = 9 − 18 + 16 = 7 (no local max)', 'Answer: <b>local min at x = 3, value 7</b>'], {check:chkL([3, 7]), ansText:'3, 7', ph:'point, value'})},
 {id:'w1b', topic:'ext', src:'Exercise 3.5 Q1(ii)', q:'Local extremum of f(x) = (log x)/x, x > 0: type the max point and max value.', ...C('max point, max value', NaN, ['f′(x) = (1 − log x)/x² = 0 ⇒ x = e', 'f′ > 0 before e and &lt; 0 after ⇒ maximum', 'f(e) = 1/e', 'Answer: <b>local max at x = e, value 1/e</b>'], {check:chkL([Math.E, 1 / Math.E]), ansText:'e, 1/e', ph:'point, value'})},
 {id:'w1c', topic:'ext', src:'Exercise 3.5 Q1(iii) (key slip)', q:'Local extrema of f(x) = (1 − x²)eˣ. Type: max point, max value, min point, min value.', ...C('max point, value, min point, value', NaN, ['f′(x) = −2xeˣ + (1 − x²)eˣ = −eˣ(x² + 2x − 1) = 0 ⇒ x = −1 ± √2', 'Sign of f′: − | + | − across −1 − √2 and −1 + √2', 'Max at −1 + √2: f = (2√2 − 2)e<sup>√2 − 1</sup> ≈ 1.2536; min at −1 − √2: f = −(2 + 2√2)e<sup>−1 − √2</sup> ≈ −0.4318', 'The book key (max at x = −1, value 4/e) belongs to f(x) = (1 − x)²eˣ, and even there it leaves out the min at x = 1 (value 0)', 'Answer: <b>max at −1 + √2 (≈ 1.2536); min at −1 − √2 (≈ −0.4318)</b>'], {check:chkL([Sq(2) - 1, (2 * Sq(2) - 2) * Ex(Sq(2) - 1), -1 - Sq(2), -(2 + 2 * Sq(2)) * Ex(-1 - Sq(2))]), ansText:'−1+√2, 1.2536, −1−√2, −0.4318', ph:'max pt, value, min pt, value'})},
 {id:'w1d', topic:'ext', src:'Exercise 3.5 Q1(iv)', q:'Local extrema of f(x) = (x² − 7x + 6)/(x − 10). Type: max point, max value, min point, min value.', ...C('max point, value, min point, value', NaN, ['f′(x) = [(2x − 7)(x − 10) − (x² − 7x + 6)]/(x − 10)² = (x² − 20x + 64)/(x − 10)² = (x − 4)(x − 16)/(x − 10)²', 'Sign: + | − | − | + across 4, 10 (not in the domain), 16', 'Max at 4: f(4) = (16 − 28 + 6)/(−6) = 1; min at 16: f(16) = 150/6 = 25 (the max value is smaller than the min value — that is fine for LOCAL extrema)', 'Answer: <b>max at x = 4 (1); min at x = 16 (25)</b>'], {check:chkL([4, 1, 16, 25]), ansText:'4, 1, 16, 25', ph:'max pt, value, min pt, value'})},
 {id:'w1e', topic:'ext', src:'Exercise 3.5 Q1(v)', q:'Local extrema of f(x) = 2x + 1/(2x). Type: max point, max value, min point, min value.', ...C('max point, value, min point, value', NaN, ['f′(x) = 2 − 1/(2x²) = 0 ⇒ x² = 1/4 ⇒ x = ±1/2', 'f″(x) = 1/x³: negative at −1/2 (max), positive at 1/2 (min)', 'f(−1/2) = −1 − 1 = −2; f(1/2) = 1 + 1 = 2', 'Answer: <b>max at x = −1/2 (−2); min at x = 1/2 (2)</b>'], {check:chkL([-0.5, -2, 0.5, 2]), ansText:'−1/2, −2, 1/2, 2', ph:'max pt, value, min pt, value'})},
 {id:'w4', topic:'ext', src:'Exercise 3.5 Q4', q:'Show f(x) = x³ − 6x² + 12x + 50 has no local max or min: type its only critical point.', ...C('critical point', 2, ['f′(x) = 3x² − 12x + 12 = 3(x − 2)² ≥ 0', 'f′ = 0 only at x = 2 and does not change sign there', 'So f is increasing throughout: x = 2 is a point of inflexion, not an extremum', 'Answer: <b>x = 2</b>'], {ansText:'2'})},
 /* --- applied optimisation --- */
 {id:'o35', topic:'optx', src:'Book Ex 35', q:'Find two positive numbers with sum 16 and the largest possible product.', ...C('the two numbers', NaN, ['y = 16 − x ⇒ P = x(16 − x) = 16x − x²', 'P′ = 16 − 2x = 0 ⇒ x = 8; P″ = −2 &lt; 0 ⇒ maximum', 'Answer: <b>8 and 8</b>'], {check:chkL([8, 8]), ansText:'8, 8', ph:'x, y'})},
 {id:'o36', topic:'optx', src:'Book Ex 36', q:'A page must hold 180 cm² of print, with 2.5 cm margins at top and bottom and 2 cm at the sides. Most economical page size? (width, height)', ...C('width, height (cm)', NaN, ['Print x by y with xy = 180; page (x + 4)(y + 5)', 'A = 180 + 5x + 4y + 20 = 200 + 5x + 720/x', 'A′ = 5 − 720/x² = 0 ⇒ x = 12; A″ = 1440/x³ > 0 ⇒ minimum; y = 15', 'Page: 12 + 4 by 15 + 5', 'Answer: <b>16 cm wide, 20 cm high</b>'], {check:chkL([16, 20]), ansText:'16, 20', ph:'width, height'})},
 {id:'o37', topic:'optx', src:'Book Ex 37', q:'An open tank with a square base must hold 4000 cm³. Find its size for the least surface area. (side, depth)', ...C('side, depth (cm)', NaN, ['x²y = 4000 ⇒ y = 4000/x²', 'S = x² + 4xy = x² + 16000/x', 'S′ = 2x − 16000/x² = 0 ⇒ x³ = 8000 ⇒ x = 20; S″ = 2 + 32000/x³ = 6 > 0', 'y = 4000/400 = 10', 'Answer: <b>base 20 cm × 20 cm, depth 10 cm</b>'], {check:chkL([20, 10]), ansText:'20, 10', ph:'side, depth'})},
 {id:'o38', topic:'optx', src:'Book Ex 38', q:'40 m of wire is cut into two pieces: one makes a square, the other a circle. Lengths for the least total area? (square piece, circle piece)', ...C('square piece, circle piece (m)', NaN, ['Square piece x: side x/4; circle piece 40 − x: r = (40 − x)/(2π)', 'A = x²/16 + (40 − x)²/(4π)', 'A′ = x/8 − (40 − x)/(2π) = 0 ⇒ πx = 4(40 − x) ⇒ x = 160/(π + 4); A″ = 1/8 + 1/(2π) > 0', 'Circle piece = 40 − x = 40π/(π + 4)', 'Answer: <b>160/(π + 4) ≈ 22.40 m and 40π/(π + 4) ≈ 17.60 m</b>'], {check:chkL([160 / (PI + 4), 40 * PI / (PI + 4)]), ansText:'160/(π+4), 40π/(π+4)', ph:'square, circle'})},
 {id:'o39', topic:'opt', src:'Book Ex 39', q:'C(x) = 300x − 10x² + x³/3. At what output is the marginal cost least?', ...C('output x', 10, ['MC = C′(x) = 300 − 20x + x²', 'd(MC)/dx = −20 + 2x = 0 ⇒ x = 10', 'd²(MC)/dx² = 2 > 0 ⇒ minimum MC', 'Answer: <b>x = 10</b>'], {ansText:'10'})},
 {id:'o40', topic:'opt', src:'Book Ex 40', q:'Pen drives cost ₹6000 each for orders of 50 or less; ₹75 less per drive for every drive above 50. Largest order for maximum revenue?', ...C('order size', 65, ['For x > 50: price = 6000 − 75(x − 50) = 9750 − 75x', 'R(x) = 9750x − 75x²', 'R′(x) = 9750 − 150x = 0 ⇒ x = 65; R″ = −150 &lt; 0', 'Answer: <b>65 pen drives</b>'], {ansText:'65'})},
 {id:'o41', topic:'opt', src:'Book Ex 41', q:'Weekly cost ₹(x² + 78x + 2500); price from 8x = 600 − p. Find the output and the maximum profit. (x, profit)', ...C('output, max profit', NaN, ['p = 600 − 8x ⇒ R = 600x − 8x²', 'P = R − C = −9x² + 522x − 2500', 'P′ = 522 − 18x = 0 ⇒ x = 29; P″ = −18 &lt; 0', 'P(29) = −7569 + 15138 − 2500 = 5069', 'Answer: <b>29 per week, ₹5069</b>'], {check:chkL([29, 5069]), ansText:'29, ₹5069', ph:'x, profit'})},
 {id:'w2', topic:'optx', src:'Exercise 3.5 Q2', q:'Two positive numbers have sum 16. Find them if the product of their squares is to be maximum.', ...C('the numbers', NaN, ['P = x²(16 − x)²; it is largest where x(16 − x) is largest', 'dP/dx = 2x(16 − x)(16 − 2x) = 0 ⇒ x = 8 (0 and 16 are not positive pairs)', 'Answer: <b>8 and 8</b>'], {check:chkL([8, 8]), ansText:'8, 8', ph:'x, y'})},
 {id:'w3', topic:'optx', src:'Exercise 3.5 Q3', q:'Show that among rectangles of perimeter P the square has the largest area: type the best length in terms of P.', ...fx(({p}) => p / 4, 'P/4', ['Sides x and P/2 − x: A = x(P/2 − x)', 'A′ = P/2 − 2x = 0 ⇒ x = P/4; A″ = −2 &lt; 0', 'Then the breadth = P/2 − P/4 = P/4 too: a square', 'Answer: <b>x = P/4</b>'], {vars:['p'], ph:'in P'})},
 {id:'w5', topic:'opt', src:'Exercise 3.5 Q5', q:'P(x) = (400 − x)x − 3500 (₹) for x items a week. Best x and the maximum profit? (x, profit)', ...C('x, max profit', NaN, ['P = 400x − x² − 3500', 'P′ = 400 − 2x = 0 ⇒ x = 200; P″ = −2 &lt; 0', 'P(200) = 200 × 200 − 3500 = 36500', 'Answer: <b>200 items, ₹36,500</b>'], {check:chkL([200, 36500]), ansText:'200, ₹36,500', ph:'x, profit'})},
 {id:'w6', topic:'opt', src:'Exercise 3.5 Q6', q:'A tour costs ₹136 per head for 100 passengers, less ₹4 for every 10 passengers above 100. How many passengers give the most money?', ...C('number of passengers', 220, ['For x passengers (x > 100): fare = 136 − 4(x − 100)/10 = 176 − 0.4x', 'R = x(176 − 0.4x) = 176x − 0.4x²', 'R′ = 176 − 0.8x = 0 ⇒ x = 220; R″ = −0.8 &lt; 0', 'Answer: <b>220 passengers</b>'], {ansText:'220'})},
 {id:'w7', topic:'opt', src:'Exercise 3.5 Q7 (key slip)', q:'p = 75 − 2x and C(x) = 350 + 12x + x²/4. Find the units, the price and the maximum profit. (x, p, profit)', ...C('x, price, profit', NaN, ['P = (75 − 2x)x − 350 − 12x − x²/4 = −(9/4)x² + 63x − 350', 'P′ = −(9/2)x + 63 = 0 ⇒ x = 14; P″ = −9/2 &lt; 0', 'p = 75 − 28 = 47; P(14) = −441 + 882 − 350 = 91', 'The book key prints the maximum profit as ₹83,323 — it should be ₹91 (R = 658, C = 567)', 'Answer: <b>14 units at ₹47, maximum profit ₹91</b>'], {check:chkL([14, 47, 91]), ansText:'14, ₹47, ₹91', ph:'x, price, profit'})},
 {id:'w8', topic:'opt', src:'Exercise 3.5 Q8', q:'Fuel cost ∝ (speed)² and is ₹48 an hour at 16 km/h; other costs ₹300 an hour. Find the most economical speed.', ...C('speed (km/h)', 40, ['Fuel per hour = kv² with 48 = k × 256 ⇒ k = 3/16', 'Cost per km = (3v²/16 + 300)/v = 3v/16 + 300/v', 'd/dv = 3/16 − 300/v² = 0 ⇒ v² = 1600 ⇒ v = 40; second derivative 600/v³ > 0', 'Answer: <b>40 km/h</b>'], {ansText:'40 km/h'})},
 {id:'c1a', topic:'opt', src:'Case Study I Q1', q:'600 fruits per tree up to 25 trees; 26 trees give 15210, 27 give 15390, 28 give 15540. With x trees beyond 25, fruits per tree = (i) 600 − 15x (ii) 600 + 15x (iii) 600x − 15 (iv) 600x + 15', ...C('option', NaN, ['15210/26 = 585, 15390/27 = 570, 15540/28 = 555: each extra tree takes 15 off every tree', 'Answer: <b>(i) 600 − 15x</b>'], {check:chkOpt('i'), ansText:'(i)', ph:'i, ii, iii or iv'})},
 {id:'c1b', topic:'opt', src:'Case Study I Q2', q:'Production of the whole garden with x extra trees: (i) (25 + x)(600 + 15x) (ii) (25 − x)(600 − 15x) (iii) (25 + x)(600 − 15x) (iv) (25 + x)(15x − 600)', ...C('option', NaN, ['Number of trees × fruits per tree', 'Answer: <b>(iii) (25 + x)(600 − 15x)</b>'], {check:chkOpt('iii'), ansText:'(iii)', ph:'i, ii, iii or iv'})},
 {id:'c1c', topic:'opt', src:'Case Study I Q3', q:'Marginal production: (i) 225 + 30x (ii) 225 − 30x (iii) 225x + 30 (iv) 225x − 30', ...C('option', NaN, ['P = (25 + x)(600 − 15x) = 15000 + 225x − 15x²', 'dP/dx = 225 − 30x', 'Answer: <b>(ii)</b>'], {check:chkOpt('ii'), ansText:'(ii)', ph:'i, ii, iii or iv'})},
 {id:'c1d', topic:'opt', src:'Case Study I Q4', q:'The critical point: (i) 7 (ii) 8 (iii) 7.5 (iv) 8.5', ...C('option', NaN, ['225 − 30x = 0 ⇒ x = 7.5', 'Answer: <b>(iii) 7.5</b>'], {check:chkOpt('iii'), ansText:'(iii)', ph:'i, ii, iii or iv'})},
 {id:'c1e', topic:'opt', src:'Case Study I Q5', q:'Trees for maximum production: (i) 30 or 31 (ii) 32 or 33 (iii) 33 or 34 (iv) 34 or 35', ...C('option', NaN, ['Trees must be whole: x = 7 or 8 (both give 15840 fruits)', '25 + 7 = 32, 25 + 8 = 33', 'Answer: <b>(ii) 32 or 33 trees</b>'], {check:chkOpt('ii'), ansText:'(ii)', ph:'i, ii, iii or iv'})},
];
const TOPICS = {impl:'Implicit', param:'Parametric', second:'Second order', rate:'Rate of change', marg:'Cost, revenue, MC & MR', mono:'Increasing / decreasing', ext:'Maxima & minima', opt:'Optimisation (cost, revenue, profit)', optx:'Optimisation: length, area, numbers (extra)', logd:'Log differentiation (extra)', tang:'Tangents & normals (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const nz = (a, b) => { let v; do v = rnd(a, b); while (!v); return v; };
const GEN = {
  impl(){ for (;;){ const A = rnd(1, 3), m = pick([2, 3]), B = rnd(1, 3), n = pick([2, 3]), c = nz(-3, 3), x0 = nz(-2, 2), y0 = nz(-2, 2);
      const Fy = B * n * y0 ** (n - 1) + c * x0, Fx = A * m * x0 ** (m - 1) + c * y0; if (!Fy || Math.abs(Fx / Fy) > 40) continue;
      if (Math.random() < 0.65) return {q:`Find dy/dx at (${x0}, ${y0}) for the curve ${A > 1 ? A : ''}${xp('x', m)} + ${B > 1 ? B : ''}${xp('y', n)} ${c < 0 ? '−' : '+'} ${Math.abs(c) > 1 ? Math.abs(c) : ''}xy = ${A * x0 ** m + B * y0 ** n + c * x0 * y0}.`, tpl:T.implPt, p:{A, m, B, n, c, x0, y0}};
      return {q:`Find dy/dx in terms of x and y: ${A > 1 ? A : ''}${xp('x', m)} + ${B > 1 ? B : ''}${xp('y', n)} ${c < 0 ? '−' : '+'} ${Math.abs(c) > 1 ? Math.abs(c) : ''}xy = ${rnd(2, 30)}.`, tpl:T.implEx, p:{A, m, B, n, c}}; } },
  param(){ if (Math.random() < 0.25){ const t0 = pick([2, 3, -2, -3, 0.5, 4]); return {q:`x = t + 1/t, y = t − 1/t. Find dy/dx at t = ${t0}.`, tpl:T.parRec, p:{t0}}; }
    const a = rnd(1, 4), b = rnd(1, 5), m = rnd(1, 3), n = pick([1, 2, 3].filter(k => k !== m)), t0 = pick([1, 2, -1, 3, -2]), d2 = Math.random() < 0.35;
    return {q:`x = ${a === 1 ? '' : a}t${m > 1 ? SUP[m] : ''}, y = ${b === 1 ? '' : b}t${n > 1 ? SUP[n] : ''}. Find ${d2 ? 'd²y/dx²' : 'dy/dx'} at t = ${t0}.`, tpl:T.parPow, p:{a, m, b, n, t0, d2}}; },
  second(){ const r = Math.random();
    if (r < 0.35){ const a = nz(-3, 4), b = nz(-6, 6), c = rnd(-9, 9), d = rnd(-9, 9); return {q:`Find d²y/dx² for y = ${pstr([a, b, c, d])}.`, tpl:T.secEx, p:{a, b, c, d}}; }
    const k = pick(['poly', 'exp', 'log']), a = k === 'poly' ? nz(-3, 4) : rnd(1, 4), b = k === 'poly' ? nz(-6, 6) : rnd(1, 5), c = k === 'exp' ? rnd(1, 3) : rnd(-9, 9), d = rnd(-9, 9), x0 = k === 'log' ? rnd(1, 4) : k === 'exp' ? rnd(0, 1) : rnd(-3, 3);
    const y = k === 'poly' ? pstr([a, b, c, d]) : k === 'exp' ? `${a === 1 ? '' : a}e<sup>${c === 1 ? '' : c}x</sup> + ${b}x²` : `${a === 1 ? '' : a}log x + ${b}x²`;
    return {q:`y = ${y}. Find d²y/dx² at x = ${x0}.`, tpl:T.sec, p:{k, a, b, c, d, x0}}; },
  rate(){ const k = pick(['circle', 'sphereV', 'sphereR', 'cube', 'ladder', 'shadow', 'cost']);
    if (k === 'circle'){ const r = rnd(2, 15), d = pick([0.5, 1, 2, 3]); return {q:`A ripple spreads with its radius growing at ${d} cm/s. How fast is the area growing when r = ${r} cm?`, tpl:T.rate, p:{k, r, d}}; }
    if (k === 'sphereV'){ const r = rnd(2, 12), d = pick([0.1, 0.2, 0.5, 1]); return {q:`A balloon's radius grows at ${d} cm/s. Find dV/dt when r = ${r} cm.`, tpl:T.rate, p:{k, r, d}}; }
    if (k === 'sphereR'){ const r = rnd(2, 12), d = pick([10, 20, 50, 100]); return {q:`Air is pumped into a balloon at ${d} cm³/s. How fast is the radius growing when r = ${r} cm?`, tpl:T.rate, p:{k, r, d}}; }
    if (k === 'cube'){ const x = rnd(2, 12), d = pick([0.1, 0.2, 0.5, 1, 2]); return {q:`Each edge of a cube grows at ${d} cm/s. Find dV/dt when the edge is ${x} cm.`, tpl:T.rate, p:{k, x, d}}; }
    if (k === 'ladder'){ const [p0, q0, h0] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), s = pick([1, 2]), sw = Math.random() < 0.5, x = (sw ? q0 : p0) * s, y = (sw ? p0 : q0) * s, L = h0 * s, d = pick([0.5, 1, 2, 3]);
      return {q:`A ${L} m ladder leans on a wall. Its foot slides away at ${d} m/s. How fast does the top slide down when the foot is ${x} m from the wall?`, tpl:T.rate, p:{k, x, y, L, d}}; }
    if (k === 'shadow'){ const h = pick([1, 1.5, 2]), H = h + pick([2, 3, 4, 5, 6]), v = pick([0.5, 1, 1.5, 2]); return {q:`A ${h} m tall person walks away from a ${H} m lamp post at ${v} m/s. How fast does the shadow lengthen?`, tpl:T.rate, p:{k, H, h, v}}; }
    const a = rnd(1, 5), b = rnd(5, 60), c0 = rnd(5, 50) * 100, x0 = rnd(10, 80), d = rnd(2, 10); return {q:`C(x) = ${pstr([a, b, c0])}. Output is ${x0} units and rising by ${d} units a week. How fast is the cost rising?`, tpl:T.rate, p:{k, a, b, c0, x0, d}}; },
  marg(){ const k = pick(['mc', 'mc3', 'nth', 'mr']), a = rnd(1, 4), x0 = rnd(5, 40);
    if (k === 'mc'){ const b = rnd(5, 60), c0 = rnd(10, 90) * 100; return {q:`C(x) = ${pstr([a, b, c0])} — find the marginal cost at x = ${x0}.`, tpl:T.marg, p:{k, a, b, c0, x0}}; }
    if (k === 'mc3'){ const b = -rnd(2, 12), c0 = rnd(50, 300), x = rnd(2, 20); return {q:`C(x) = ${pstr([a, b, c0, 500])} — find the marginal cost at x = ${x}.`, tpl:T.marg, p:{k, a, b, c0, x0:x}}; }
    if (k === 'nth'){ const b = rnd(5, 60), c0 = rnd(10, 90) * 100; return {q:`C(x) = ${pstr([a, b, c0])}. Find the cost of producing the ${x0}th unit.`, tpl:T.marg, p:{k, a, b, c0, x0}}; }
    const be = rnd(1, 5), al = be * rnd(60, 200); return {q:`Price p = ${al} − ${be}x. Find the marginal revenue at x = ${x0}.`, tpl:T.marg, p:{k, al, be, x0}}; },
  mono(){ if (Math.random() < 0.65){ const r1 = rnd(-4, 3), r2 = r1 + rnd(1, 5), k = pick([1, 1, -1, 2]), d = rnd(-9, 9), ask = pick(['inc', 'dec']);
      return {q:`Find the interval(s) where f(x) = ${pstr([2 * k, -3 * k * (r1 + r2), 6 * k * r1 * r2, d])} is ${ask === 'inc' ? 'increasing' : 'decreasing'}.`, tpl:T.mono, p:{k, r1, r2, d, ask}}; }
    const a = rnd(-3, 1), b = a + rnd(1, 3), c = b + rnd(1, 3), ask = pick(['inc', 'dec']);
    return {q:`Find the interval(s) where f(x) = ${pstr([3, -4 * (a + b + c), 6 * (a * b + b * c + c * a), -12 * a * b * c, 0])} is ${ask === 'inc' ? 'increasing' : 'decreasing'}.`, tpl:T.mono4, p:{a, b, c, ask}}; },
  ext(){ const r1 = rnd(-4, 3), r2 = r1 + rnd(1, 5), k = pick([1, 1, -1]), d = rnd(-9, 9);
    if (Math.random() < 0.6) return {q:`Find the local maximum and local minimum of f(x) = ${pstr([2 * k, -3 * k * (r1 + r2), 6 * k * r1 * r2, d])}. Type: max point, max value, min point, min value.`, tpl:T.ext, p:{k, r1, r2, d}};
    const a = r1 - rnd(1, 3), b = r2 + rnd(0, 2); return {q:`Find the absolute maximum and minimum values of f(x) = ${pstr([2 * k, -3 * k * (r1 + r2), 6 * k * r1 * r2, d])} on [${a}, ${b}]. (max, min)`, tpl:T.absx, p:{k, r1, r2, d, a, b}}; },
  optx(){ return GEN.opt(pick(['sumsq', 'tank'])); },
  opt(kk){ const k = kk || pick(['profit', 'profit', 'disc']);
    if (k === 'profit'){ const be = rnd(1, 5), x = rnd(5, 60), c0 = rnd(5, 40), al = c0 + 2 * be * x, k0 = rnd(5, 50) * 100;
      return {q:`Price p = ${al} − ${be}x and cost C(x) = ${k0} + ${c0}x. Find the output for maximum profit and that profit. (x, profit)`, tpl:T.opt, p:{k, al, be, c0, k0}}; }
    if (k === 'sumsq'){ const S = 3 * rnd(3, 20); return {q:`x + y = ${S} (both positive). Find the numbers that make x·y² largest. Type y, then x.`, tpl:T.opt, p:{k, S}}; }
    if (k === 'tank'){ const s = 2 * rnd(3, 15); return {q:`An open tank with a square base must hold ${s ** 3 / 2} cm³. Find the side and depth for the least surface area. (side, depth)`, tpl:T.opt, p:{k, s}}; }
    const dd = pick([5, 10, 20, 25, 50]), N = rnd(2, 8) * 10, x = N + rnd(5, 30), P0 = 2 * dd * x - dd * N;
    return {q:`A firm charges ₹${P0} per unit for orders up to ${N}, and ₹${dd} less per unit for every unit above ${N}. Which order size gives the most revenue?`, tpl:T.opt, p:{k, P0, N, dd}}; },
  logd(){ const k = pick(['xkx', 'x1x', 'axpx']), x0 = pick([1, 2, 3, 0.5]), a = k === 'xkx' ? pick([1, 2, 3]) : rnd(1, 3);
    const y = k === 'xkx' ? `x<sup>${a === 1 ? '' : a}x</sup>` : k === 'x1x' ? 'x<sup>1/x</sup>' : `(x + ${a})<sup>x</sup>`;
    return {q:`Differentiate y = ${y} and find dy/dx at x = ${x0}.`, tpl:T.logd, p:{k, a, x0}}; },
  tang(){ for (;;){ const a = nz(-3, 3), b = rnd(-6, 6), c = rnd(-9, 9), x0 = rnd(-3, 3), ask = pick(['t', 'n']); if (ask === 'n' && !(2 * a * x0 + b)) continue;
    return {q:`Find the equation of the ${ask === 'n' ? 'normal' : 'tangent'} to y = ${pstr([a, b, c])} at x = ${x0}.`, tpl:T.tang, p:{a, b, c, x0, ask}}; } },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'d/dx (y³) when y is a function of x:', opts:['3y²·dy/dx', '3y²', '3x²', 'y³·dy/dx'], a:0, why:'Chain rule: differentiate with respect to y, then multiply by dy/dx.'},
 {q:'If x² + y² = 25, dy/dx =', opts:['−x/y', 'x/y', '−y/x', '2x + 2y'], a:0, why:'2x + 2y·y′ = 0.'},
 {q:'If x³ + y³ = xy, dy/dx =', opts:['(y − 3x²)/(3y² − x)', '(3x² − y)/(3y² − x)', '−x²/y²', '(y − 3x²)/(x − 3y²)'], a:0, why:'3x² + 3y²y′ = y + xy′.'},
 {q:'For x = at², y = 2at, dy/dx =', opts:['1/t', 't', '2a', '1/(2t)'], a:0, why:'2a/(2at).'},
 {q:'For a parametric curve, d²y/dx² equals', opts:['[d/dt(dy/dx)] ÷ (dx/dt)', '(d²y/dt²) ÷ (d²x/dt²)', 'd²y/dt²', '(dy/dt)²'], a:0, why:'Differentiate dy/dx with respect to t, then multiply by dt/dx.'},
 {q:'If y = log x, then d²y/dx² =', opts:['−1/x²', '1/x', '1/x²', '0'], a:0, why:'y′ = x⁻¹ ⇒ y″ = −x⁻².'},
 {q:'If y = x²eˣ, y″ =', opts:['eˣ(x² + 4x + 2)', 'eˣ(x² + 2x)', '2eˣ', 'eˣ(x² + 2)'], a:0, why:'y′ = eˣ(x² + 2x); differentiate again.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The derivative of xˣ is x·xˣ⁻¹. <b>R:</b> d/dx(xⁿ) = nxⁿ⁻¹ needs a constant power n.', opts:AR, a:3, why:'A is false (the answer is xˣ(1 + log x)); R is true. (Log differentiation is a book extra.)'},
 {q:'The radius of a circle grows at 2 cm/s. When r = 5 cm the area grows at', opts:['20π cm²/s', '10π cm²/s', '25π cm²/s', '4π cm²/s'], a:0, why:'dA/dt = 2πr·dr/dt = 2π × 5 × 2.'},
 {q:'dV/dS for a sphere (V volume, S surface area) is', opts:['r/2', '2/r', '4πr²', 'r'], a:0, why:'4πr² ÷ 8πr.'},
 {q:'A 10 m ladder, foot 6 m from the wall moving out at 2 m/min. The top moves at', opts:['−3/2 m/min', '3/2 m/min upward', '−2 m/min', '−8/3 m/min'], a:0, why:'dy/dt = −(x/y)dx/dt = −(6/8)(2).'},
 {type:'Case study', q:'A 1 m boy walks towards a 5 m lamp at 0.5 m/s. His shadow changes at', opts:['−1/8 m/s', '−1/2 m/s', '1/4 m/s', '−5/8 m/s'], a:0, why:'4y = x ⇒ dy/dt = (dx/dt)/4 = −0.5/4.'},
 {q:'Marginal cost is', opts:['dC/dx', 'C/x', 'C(x + 1)', 'dR/dx'], a:0, why:'The rate of change of total cost with output.'},
 {q:'C(x) = x² + 30x + 1500. MC at x = 20 is', opts:['₹70', '₹2300', '₹50', '₹115'], a:0, why:'2x + 30 at x = 20.'},
 {q:'p = 30 − 2x. MR at x = 5 is', opts:['₹10', '₹20', '₹100', '₹30'], a:0, why:'R = 30x − 2x² ⇒ MR = 30 − 4x.'},
 {q:'C(x) = x² + 2x + 5000. The cost of the 21st unit is', opts:['₹43', '₹44', '₹42', '₹5483'], a:0, why:'C(21) − C(20) = 5483 − 5440. MC(20) = 42 only approximates it.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Profit is greatest where MR = MC (and P″ &lt; 0). <b>R:</b> P′(x) = R′(x) − C′(x).', opts:AR, a:0, why:'P′ = 0 ⇔ MR = MC.'},
 {q:'f is increasing on (a, b) if, for every x in (a, b),', opts:['f′(x) > 0', 'f′(x) &lt; 0', 'f(x) > 0', 'f″(x) > 0'], a:0, why:'A positive slope means the graph rises.'},
 {q:'f(x) = x² is', opts:['decreasing on (−∞, 0), increasing on (0, ∞)', 'increasing on R', 'decreasing on R', 'constant'], a:0, why:'f′ = 2x changes sign at 0.'},
 {q:'f(x) = x²eˣ is decreasing on', opts:['(−2, 0)', '(0, ∞)', '(−∞, −2)', '(−2, ∞)'], a:0, why:'f′ = eˣx(x + 2) &lt; 0 between −2 and 0.'},
 {type:'Assertion–Reason', q:'<b>A:</b> f(x) = x³ is increasing on R. <b>R:</b> f′(x) > 0 for every real x.', opts:AR, a:2, why:'f′(0) = 0, so R is false; f is still increasing — f′ > 0 is sufficient, not necessary.'},
 {q:'A critical point of f is an interior point where', opts:['f′ = 0 or f′ does not exist', 'f = 0', 'f″ = 0', 'f is largest'], a:0, why:'Book definition; for |x| + 3 the critical point 0 has no derivative.'},
 {q:'The critical points of f(x) = 12x^(4/3) − 6x^(1/3) are', opts:['0 and 1/8', '1/8 only', '0 only', '1/8 and 8'], a:0, why:'f′ = (16x − 2)/x^(2/3): zero at 1/8, undefined at 0.'},
 {q:'If f′(c) = 0 and f″(c) &lt; 0, then c is a point of', opts:['local maximum', 'local minimum', 'inflexion', 'no conclusion'], a:0, why:'Second derivative test: concave down.'},
 {q:'f(x) = x³ − 3x² + 3x + 5 at x = 1 has', opts:['a point of inflexion', 'a local max', 'a local min', 'no derivative'], a:0, why:'f′ = 3(x − 1)² does not change sign.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If f″(c) = 0 we must use the first derivative test. <b>R:</b> When f″(c) = 0 the second derivative test fails.', opts:AR, a:0, why:'Exactly the book\'s note.'},
 {q:'On a closed interval [a, b], the absolute maximum is found by comparing f at', opts:['the critical points AND the end points', 'the critical points only', 'the end points only', 'the midpoint'], a:0, why:'For x³ − 1.5x² − 18x + 1 on [−4, 6] the max 55 is at the end point 6.'},
 {q:'f(x) = 2x + 5 on the open interval (−2, 4) has', opts:['no maximum and no minimum', 'max 13, min 1', 'max 13 only', 'min 1 only'], a:0, why:'The end points are not included.'},
 {q:'Two positive numbers with sum 16 and the largest product are', opts:['8 and 8', '4 and 12', '1 and 15', '6 and 10'], a:0, why:'x(16 − x) is largest at x = 8.'},
 {type:'Case study', q:'p = 600 − 8x, C = x² + 78x + 2500. Profit is maximum at x =', opts:['29', '37.5', '30', '26'], a:0, why:'P = −9x² + 522x − 2500 ⇒ x = 522/18.'},
 {type:'Case study', q:'Fruits: 25 trees give 600 each; every extra tree cuts 15 per tree. Marginal production with x extra trees is', opts:['225 − 30x', '225 + 30x', '600 − 15x', '15000 − 15x²'], a:0, why:'(25 + x)(600 − 15x) = 15000 + 225x − 15x².'},
 {type:'Case study', q:'Toys: per unit costs 8 + 20 + 10, fixed costs 5000 + 20000. C(x) =', opts:['38x + 25000', '28x + 25000', '8x² + 30x + 25000', '38x + 20000'], a:0, why:'Variable 38 per toy; tax and salaries are fixed.'},
 {q:'(Book extra) The slope of the normal to y = x³ − x at (2, 6) is', opts:['−1/11', '11', '1/11', '−11'], a:0, why:'Tangent slope 11; normal = −1/11. Not in the 2026-27 exam.'},
 {q:'(Book extra) Tangent to y = eˣ + x² + 1 at (0, 2):', opts:['x − y + 2 = 0', 'x + y − 2 = 0', 'y = 2', 'x = 0'], a:0, why:'Slope f′(0) = 1. Not in the 2026-27 exam.'},
];

/* ---------- which-method trainer ---------- */
const WOPTS = ['Implicit: differentiate both sides', 'Parametric: (dy/dt) ÷ (dx/dt)', 'Second derivative', 'Related rates (chain rule in t)', 'Marginal cost / revenue', 'Sign chart of f′', 'Derivative tests (local max/min)', 'Closed interval: critical + end points', 'Build a function, then optimise', 'Log differentiation (extra)', 'Tangent / normal (extra)'];
const WITEMS = [
 ['Find dy/dx if x³ + y³ = 3axy.', 0, 'y cannot be made the subject easily: differentiate term by term, y-terms get y′.'], ['Find dy/dx if x = at², y = 2at.', 1, 'Both x and y are given in terms of t.'],
 ['Show (a² + x²)y₂ + xy₁ = 0 for y = log(x + √(a² + x²)).', 2, 'y₂ means the second derivative.'], ['Air fills a balloon at 50 cm³/s; how fast does r grow?', 3, 'Rates with respect to TIME linked by V = (4/3)πr³.'],
 ['A ladder slides down a wall; find the speed of the top.', 3, 'x² + y² = L², differentiate with respect to t.'], ['C(x) = x² + 30x + 1500; cost of one more toy at x = 20?', 4, 'MC = C′(20).'],
 ['p = 30 − 2x; what does one more unit add to revenue at x = 5?', 4, 'MR = R′(5).'], ['Where is x⁴ − 8x³ + 22x² − 24x + 1 increasing?', 5, 'Factor f′, mark critical points, test signs.'],
 ['Show that MC falls as output rises.', 5, 'Show d(MC)/dx &lt; 0: MC is a decreasing function.'], ['Find the local maxima and minima of (4/3)x³ + 6x² + 8x + 7.', 6, 'f′ = 0, then f″ (or the sign change of f′).'],
 ['Is x = 1 a max or min of x³ − 3x² + 3x + 5?', 6, 'f″(1) = 0: fall back on the first derivative test.'], ['Absolute max and min of x³ − 1.5x² − 18x + 1 on [−4, 6].', 7, 'Closed interval: compare f at critical points and both ends.'],
 ['A 40 m wire makes a square and a circle; least total area? (book extra)', 8, 'Write the area in ONE variable, then A′ = 0, A″ > 0.'], ['Pen drives: ₹75 off per drive above 50; best order size?', 8, 'Revenue = price × quantity in x, then maximise.'],
 ['Most economical speed if fuel ∝ v² plus ₹300 an hour.', 8, 'Cost per km = kv + 300/v; minimise.'], ['Differentiate (1 + x)^(x²).', 9, 'Variable base and variable power: take logs.'],
 ['Find the tangent to x² + 3y − 3 = 0 parallel to y = 4x − 5.', 10, 'Set dy/dx equal to the given slope, find the point.'], ['Find dy/dx if xʸ = yˣ.', 9, 'Logs first: y log x = x log y.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
const sel = (id, list) => `<select id="${id}" style="max-width:76vw">${list.map((p, i) => `<option value="${i}">${p.n}</option>`).join('')}</select>`;
const f4 = x => fmt(x, 4);
const sub = (v, d = 4) => v < 0 ? `+ ${fmt(-v, d)}` : `− ${fmt(v, d)}`;   // writes "− v" or "+ |v|"
// sample y = fn(x) on [lo, hi]; break the curve where it is undefined or leaves [ylo, yhi]
function segs(fn, lo, hi, ylo, yhi, n = 260){ const out = []; let cur = [];
  for (let i = 0; i <= n; i++){ const x = lo + (hi - lo) * i / n, y = fn(x); if (isFinite(y) && y >= ylo && y <= yhi) cur.push([x, y]); else { if (cur.length > 1) out.push(cur); cur = []; } }
  if (cur.length > 1) out.push(cur); return out; }
function yRange(fns, lo, hi, lim){ if (lim) return lim; const ys = []; fns.forEach(f => { for (let i = 0; i <= 200; i++){ const y = f(lo + (hi - lo) * i / 200); if (isFinite(y)) ys.push(y); } });
  let a = Math.min(...ys), b = Math.max(...ys); if (a === b){ a -= 1; b += 1; } const p = (b - a) * 0.08; return [a - p, b + p]; }
const chartW = () => Math.max(300, Math.min(680, ($('#main') ? $('#main').clientWidth : 700) - 44));
const dot = (x, y, color = 'var(--a3)') => ({pts:[[x, y]], color, dots:true});
// the part of the line through (x0, y0) with slope m that lies inside the box
function clipL(x0, y0, m, X0, X1, Y0, Y1){ const e = 1e-9, P = [[X0, y0 + m * (X0 - x0)], [X1, y0 + m * (X1 - x0)]];
  if (Math.abs(m) > 1e-12) P.push([x0 + (Y0 - y0) / m, Y0], [x0 + (Y1 - y0) / m, Y1]);
  const Q = P.filter(([x, y]) => x >= X0 - e && x <= X1 + e && y >= Y0 - e && y <= Y1 + e).sort((a, b) => a[0] - b[0]); return Q.length ? [Q[0], Q[Q.length - 1]] : []; }
// widen the smaller range so one unit is the same length on both axes (plot area = W − 84 by H − 58)
const eqBox = (X0, X1, Y0, Y1, W, H) => { const pw = W - 84, ph = H - 58, s = Math.max((X1 - X0) / pw, (Y1 - Y0) / ph), cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2; return [cx - s * pw / 2, cx + s * pw / 2, cy - s * ph / 2, cy + s * ph / 2]; };
// real roots of a polynomial (degree ≤ 3, high → low)
function realRoots(cs){ cs = cs.slice(); while (cs.length > 1 && Math.abs(cs[0]) < 1e-12) cs.shift(); const n = cs.length - 1;
  if (n < 1) return []; if (n === 1) return [-cs[1] / cs[0]];
  if (n === 2){ const [a, b, c] = cs, D = b * b - 4 * a * c; if (D < -1e-12) return []; if (Math.abs(D) <= 1e-12) return [-b / (2 * a)]; return [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].sort((p, q) => p - q); }
  let lo = -1e4, hi = 1e4; const f = x => peval(cs, x); if (f(lo) > 0) [lo, hi] = [hi, lo];
  for (let i = 0; i < 200; i++){ const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } const r = (lo + hi) / 2;
  const q = [cs[0], cs[1] + cs[0] * r, cs[2] + (cs[1] + cs[0] * r) * r];
  return [...new Set([r, ...realRoots(q)].map(x => +x.toFixed(9)))].sort((p, q2) => p - q2); }

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 3 · Unit III Calculus · 15 marks for the whole unit (Ch 3–5)</div>
  <h2>Differentiation and its applications</h2>
  <p class="big-idea"><b>The big idea:</b> a derivative is a <b>rate</b> — how fast one quantity changes when another changes. Read it as a slope and it tells you where a graph rises or falls and where it turns (maxima and minima). Read it as "one more unit" and it becomes marginal cost and marginal revenue. Put the two together and you can choose the output that gives the most profit.</p>
  <div class="map">
   <button class="mapcard" data-go="diff"><span class="q">Derivatives</span><span class="t">Implicit and parametric curves with a moving tangent; second derivatives side by side.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="rate"><span class="q">Rates of change</span><span class="t">Balloon, ladder, shadow and filling tank: related rates with the working.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="marg"><span class="q">Cost, revenue, MC &amp; MR</span><span class="t">C(x), R(x), P(x) on one chart; MC vs the cost of one more unit; MR = MC.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="mono"><span class="q">Increasing / decreasing</span><span class="t">Sign chart of f′, coloured graph, every book function or your own polynomial.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ext"><span class="q">Maxima &amp; minima</span><span class="t">First and second derivative tests; absolute max/min on a closed interval.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="opt"><span class="q">Optimisation</span><span class="t">Bulk discount and fuel cost (exam); tank, page and wire (book extras): slide to the best value.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">Logarithmic differentiation, tangents and normals — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} book examples, exercises and case studies + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right.</li><li>Take the quiz; read every reason, even for the ones you got right.</li>
   <li>Typing answers: expressions like <code>(y - 3x^2)/(3y^2 - x)</code>, <code>e^(2x)</code>, <code>log(x)</code>, <code>sqrt(x^2-1)</code>; write dy/dx as <code>y'</code>. Any equivalent form is accepted — the lab checks it at many points. Intervals <code>(1,2) U (3,inf)</code>; both at once <code>increasing ; decreasing</code>; lists <code>2, -7, 1, -8</code>; lines <code>9x - y - 11 = 0; x + 9y - 65 = 0</code>; "none" when there is none.</li></ol>
  <p class="note">2026-27 syllabus, Unit III (Differentiation): derivatives up to second order, implicit and parametric functions, rate of change, marginal cost and revenue, increasing/decreasing functions, maxima and minima (first and second derivative tests, absolute extrema, cost/revenue/profit problems). Logarithmic differentiation and tangents &amp; normals are in the book only ${NOT}.</p></section>`;

/* ----- derivatives: implicit, parametric, second order ----- */
const IMP = [
 {n:'x² + y² = 25 (circle)', P:t => [5 * Math.cos(t), 5 * Math.sin(t)], tr:[0, 2 * Math.PI], F:(x, y) => x * x + y * y, d:(x, y) => -x / y, w:['2x + 2y·y′ = 0', 'y′ = −x/y']},
 {n:'x³ + y³ = xy (Ex 2)', P:s => { const t = Math.tan(s); return [t / (1 + t ** 3), t * t / (1 + t ** 3)]; }, tr:[0.02, 1.55], F:(x, y) => x ** 3 + y ** 3 - x * y, d:(x, y) => (y - 3 * x * x) / (3 * y * y - x), w:['3x² + 3y²·y′ = y + x·y′', '(3y² − x)y′ = y − 3x²', 'y′ = (y − 3x²)/(3y² − x)']},
 {n:'x³ + y³ = 9xy (Fig. 1, a = 3)', P:s => { const t = Math.tan(s); return [9 * t / (1 + t ** 3), 9 * t * t / (1 + t ** 3)]; }, tr:[0.02, 1.55], F:(x, y) => x ** 3 + y ** 3 - 9 * x * y, d:(x, y) => (3 * y - x * x) / (y * y - 3 * x), w:['3x² + 3y²·y′ = 9(y + x·y′)', '(y² − 3x)y′ = 3y − x²', 'y′ = (3y − x²)/(y² − 3x)']},
 {n:'xy = 4', P:t => [t, 4 / t], tr:[0.5, 8], F:(x, y) => x * y, d:(x, y) => -y / x, w:['y + x·y′ = 0 (product rule)', 'y′ = −y/x']},
 {n:'x^(2/3) + y^(2/3) = 2 (Ex 18)', P:t => [2 * Sq(2) * Math.cos(t) ** 3, 2 * Sq(2) * Math.sin(t) ** 3], tr:[0, 2 * Math.PI], F:(x, y) => Math.cbrt(x * x) + Math.cbrt(y * y), d:(x, y) => -Math.cbrt(y / x), w:['(2/3)x<sup>−1/3</sup> + (2/3)y<sup>−1/3</sup>·y′ = 0', 'y′ = −(y/x)<sup>1/3</sup>']},
];
const PAR = [
 {n:'x = at², y = 2at (Ex 4, a = 1)', x:t => t * t, y:t => 2 * t, dx:t => 2 * t, dy:() => 2, s:['dx/dt = 2t', 'dy/dt = 2', 'dy/dx = 1/t'], tr:[-3, 3]},
 {n:'x = (1 − t)/(1 + t), y = 2t³ (Ex 5)', x:t => (1 - t) / (1 + t), y:t => 2 * t ** 3, dx:t => -2 / (1 + t) ** 2, dy:t => 6 * t * t, s:['dx/dt = −2/(1 + t)²', 'dy/dt = 6t²', 'dy/dx = −3t²(1 + t)²'], tr:[0, 2]},
 {n:'x = t²/(1 + t), y = t/(1 + t) (Ex 9)', x:t => t * t / (1 + t), y:t => t / (1 + t), dx:t => (2 * t + t * t) / (1 + t) ** 2, dy:t => 1 / (1 + t) ** 2, s:['dx/dt = (2t + t²)/(1 + t)²', 'dy/dt = 1/(1 + t)²', 'dy/dx = 1/(2t + t²)'], tr:[0.1, 4]},
 {n:'x = 3(1 − t²)/(1 + t²), y = 4t/(1 + t²) (Q2(iii), a = 3, b = 2)', x:t => 3 * (1 - t * t) / (1 + t * t), y:t => 4 * t / (1 + t * t), dx:t => -12 * t / (1 + t * t) ** 2, dy:t => 4 * (1 - t * t) / (1 + t * t) ** 2, s:['dx/dt = −12t/(1 + t²)²', 'dy/dt = 4(1 − t²)/(1 + t²)²', 'dy/dx = −(1 − t²)/(3t)'], tr:[-5, 5]},
 {n:'x = t log t, y = (log t)/t (Q2(ii))', x:t => t * Ln(t), y:t => Ln(t) / t, dx:t => 1 + Ln(t), dy:t => (1 - Ln(t)) / (t * t), s:['dx/dt = 1 + log t', 'dy/dt = (1 − log t)/t²', 'dy/dx = (1 − log t)/[t²(1 + log t)]'], tr:[0.5, 5]},
];
const SEC = [
 {n:'y = x log x', f:x => x * Ln(x), d1:x => Ln(x) + 1, d2:x => 1 / x, s:['log x + 1', '1/x'], lo:0.1, hi:4, ylim:[-3, 6]},
 {n:'y = x²eˣ', f:x => x * x * Ex(x), d1:x => Ex(x) * (x * x + 2 * x), d2:x => Ex(x) * (x * x + 4 * x + 2), s:['eˣ(x² + 2x)', 'eˣ(x² + 4x + 2)'], lo:-5, hi:1, ylim:[-2, 8]},
 {n:'y = log(log x)', f:x => Ln(Ln(x)), d1:x => 1 / (x * Ln(x)), d2:x => -(1 + Ln(x)) / (x * Ln(x)) ** 2, s:['1/(x log x)', '−(1 + log x)/(x log x)²'], lo:1.15, hi:6, ylim:[-3, 3]},
 {n:'y = 3e^(2x) + 2e^(3x)', f:x => 3 * Ex(2 * x) + 2 * Ex(3 * x), d1:x => 6 * Ex(2 * x) + 6 * Ex(3 * x), d2:x => 12 * Ex(2 * x) + 18 * Ex(3 * x), s:['6e<sup>2x</sup> + 6e<sup>3x</sup>', '12e<sup>2x</sup> + 18e<sup>3x</sup>'], lo:-2, hi:0.6, ylim:[0, 40]},
 {n:'y = √(x² − 1)', f:x => Sq(x * x - 1), d1:x => x / Sq(x * x - 1), d2:x => -1 / (x * x - 1) ** 1.5, s:['x/√(x² − 1)', '−1/(x² − 1)<sup>3/2</sup>'], lo:1.02, hi:4, ylim:[-4, 5]},
 {n:'y = x³ − 6x² + 9x', f:x => x ** 3 - 6 * x * x + 9 * x, d1:x => 3 * x * x - 12 * x + 9, d2:x => 6 * x - 12, s:['3x² − 12x + 9', '6x − 12'], lo:-0.5, hi:4.5, ylim:[-12, 12]},
];
RD.diff = () => `
 <section class="panel"><h2>Implicit differentiation: a tangent that walks round the curve</h2>
  <p class="big-idea"><b>Big idea:</b> when y cannot be made the subject, differentiate BOTH sides with respect to x, treating y as a function of x: every y-term picks up a factor <b>dy/dx</b> (chain rule), and a product like xy needs the product rule. Then collect the dy/dx terms.</p>
  <div class="ctrl"><label>curve ${sel('imS', IMP)}</label><label>move the point <input type="range" id="imT" min="0" max="1000" value="300"></label></div>
  <div class="grid2"><div id="imG"></div><div id="imOut"></div></div></section>
 <section class="panel"><h2>Parametric functions: x and y both run on t</h2>
  <p class="big-idea"><b>dy/dx = (dy/dt) ÷ (dx/dt)</b>, provided dx/dt ≠ 0. For the second derivative differentiate dy/dx with respect to t and divide by dx/dt again — d²y/dx² is NOT (d²y/dt²) ÷ (d²x/dt²).</p>
  <div class="ctrl"><label>curve ${sel('prS', PAR)}</label><label>t = <input type="range" id="prT" min="0" max="1000" value="650"> <span class="val" id="prTv"></span></label></div>
  <div class="grid2"><div id="prG"></div><div id="prOut"></div></div></section>
 <section class="panel"><h2>Second order derivatives: y, y′ and y″ together</h2>
  <p class="big-idea">y″ = d/dx(dy/dx) is the rate of change of the slope. Where y″ > 0 the slope is increasing (curve bends up), where y″ &lt; 0 it bends down. Notation: y″ = y₂ = f″(x) = d²y/dx².</p>
  <div class="ctrl"><label>function ${sel('scS', SEC)}</label><label>x = <input type="range" id="scX" min="0" max="1000" value="500"> <span class="val" id="scXv"></span></label></div>
  <div id="scG"></div><div id="scOut"></div>
  <p class="trap"><b>Traps:</b> forgetting the dy/dx on y-terms (d/dx(y²) = 2y·y′, not 2y); writing d²y/dx² as d²y/dt² ÷ d²x/dt²; the derivative of a constant on the right side is 0.</p></section>`;
AD.diff = () => {
  const im = () => { const P = IMP[+$('#imS').value], [a, b] = P.tr, t = a + (b - a) * val('imT') / 1000, [x0, y0] = P.P(t), m = P.d(x0, y0), pts = [];
    for (let i = 0; i <= 300; i++){ const [x, y] = P.P(a + (b - a) * i / 300); pts.push([x, y]); }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), W = Math.min(chartW(), 460), [X0, X1, Y0, Y1] = eqBox(Math.min(...xs) - 0.5, Math.max(...xs) + 0.5, Math.min(...ys) - 0.5, Math.max(...ys) + 0.5, W, 300), h = 1.2 / Math.sqrt(1 + (isFinite(m) ? m * m : 0)) * (Y1 - Y0) / 6;
    const tl = isFinite(m) && Math.abs(m) < 1e4 ? [{pts:clipL(x0, y0, m, Math.max(X0, x0 - h), Math.min(X1, x0 + h), Y0, Y1), color:'var(--a1)'}] : [{pts:[[x0, Math.max(Y0, y0 - (Y1 - Y0) / 4)], [x0, Math.min(Y1, y0 + (Y1 - Y0) / 4)]], color:'var(--a1)'}];
    $('#imG').innerHTML = lineChart([{pts, color:'var(--accent)'}, ...tl, dot(x0, y0, 'var(--a1)')], {w:W, h:300, x0:X0, x1:X1, y0:Y0, y1:Y1, yfmt:t => fmt(t, 1), aria:'curve with tangent'});
    $('#imOut').innerHTML = steps(['Differentiate both sides with respect to x:', ...P.w, `Point (${f4(x0)}, ${f4(y0)}) — check: left side = ${fmt(P.F(x0, y0), 3)}`, isFinite(m) && Math.abs(m) < 1e6 ? `<b>Slope y′ = ${f4(m)}</b>; tangent y ${sub(y0)} = ${f4(m)}(x ${sub(x0)})` : '<b>The tangent is vertical here (y′ is not defined)</b>']); };
  ['#imS', '#imT'].forEach(s => $(s).oninput = im); im();
  const pr = () => { const P = PAR[+$('#prS').value], [a, b] = P.tr, t = a + (b - a) * val('prT') / 1000, x0 = P.x(t), y0 = P.y(t), dx = P.dx(t), dy = P.dy(t), m = dy / dx, h = 1e-4;
    const g = s => P.dy(s) / P.dx(s), d2 = ((g(t + h) - g(t - h)) / (2 * h)) / dx; $('#prTv').textContent = fmt(t, 2);
    const pts = []; for (let i = 0; i <= 300; i++){ const s = a + (b - a) * i / 300; pts.push([P.x(s), P.y(s)]); }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), X0 = Math.min(...xs) - 0.3, X1 = Math.max(...xs) + 0.3, Y0 = Math.min(...ys) - 0.3, Y1 = Math.max(...ys) + 0.3, hh = (X1 - X0) / 6;
    const tl = isFinite(m) && Math.abs(m) < 1e4 ? [{pts:clipL(x0, y0, m, Math.max(X0, x0 - hh), Math.min(X1, x0 + hh), Y0, Y1), color:'var(--a1)'}] : [{pts:[[x0, Y0], [x0, Y1]], color:'var(--a1)'}];
    $('#prG').innerHTML = lineChart([{pts, color:'var(--accent)'}, ...tl, dot(x0, y0, 'var(--a1)')], {w:Math.min(chartW(), 460), h:300, x0:X0, x1:X1, y0:Y0, y1:Y1, yfmt:t => fmt(t, 1), aria:'parametric curve'});
    $('#prOut').innerHTML = steps([`t = ${fmt(t, 3)}: x = ${f4(x0)}, y = ${f4(y0)}`, `${P.s[0]} = ${f4(dx)}; ${P.s[1]} = ${f4(dy)}`, Math.abs(dx) < 1e-9 ? 'dx/dt = 0: vertical tangent, dy/dx not defined' : `${P.s[2]} = ${f4(dy)} ÷ ${f4(dx)} = <b>${f4(m)}</b>`, `d²y/dx² = [d/dt(dy/dx)] ÷ (dx/dt) ≈ <b>${f4(d2)}</b>`]); };
  ['#prS', '#prT'].forEach(s => $(s).oninput = pr); pr();
  const sc = () => { const P = SEC[+$('#scS').value], x = P.lo + (P.hi - P.lo) * val('scX') / 1000, [y0, y1] = P.ylim; $('#scXv').textContent = fmt(x, 2);
    const S = [[P.f, 'var(--accent)', 'y'], [P.d1, 'var(--a1)', 'y′'], [P.d2, 'var(--a2)', 'y″']].flatMap(([fn, c, l]) => segs(fn, P.lo, P.hi, y0, y1).map((p, i, A) => ({pts:p, color:c, label:i === A.length - 1 ? l : ''})));
    const D = [P.f, P.d1, P.d2].map(fn => fn(x)).filter(v => v >= y0 && v <= y1);
    $('#scG').innerHTML = lineChart(S.concat([P.f, P.d1, P.d2].map((fn, i) => fn(x)).map((v, i) => dot(x, v, ['var(--accent)', 'var(--a1)', 'var(--a2)'][i])).filter(d => d.pts[0][1] >= y0 && d.pts[0][1] <= y1)), {w:chartW(), h:280, x0:P.lo, x1:P.hi, y0, y1, yfmt:t => fmt(t, 1), aria:'y, first and second derivative'});
    $('#scOut').innerHTML = table(['', 'formula', `value at x = ${fmt(x, 2)}`], [['y', P.n.replace('y = ', ''), f4(P.f(x))], ['y′ = dy/dx', P.s[0], f4(P.d1(x))], ['y″ = d²y/dx²', P.s[1], f4(P.d2(x))]], {firstTxt:true}) + `<p class="tip">${P.d2(x) > 0 ? 'y″ > 0: the slope y′ is increasing here — the curve bends upward.' : P.d2(x) < 0 ? 'y″ &lt; 0: the slope y′ is decreasing here — the curve bends downward.' : 'y″ = 0 here.'}</p>`; D.length; };
  ['#scS', '#scX'].forEach(s => $(s).oninput = sc); sc();
};

/* ----- related rates ----- */
RD.rate = () => `
 <section class="panel"><h2>Rates of change: the chain rule in time</h2>
  <p class="big-idea"><b>Recipe:</b> (1) draw and name the changing quantities; (2) write ONE equation linking them (formula, Pythagoras, similar triangles); (3) differentiate both sides with respect to t; (4) only now put in the numbers of that instant. A quantity that is decreasing has a NEGATIVE rate.</p>
  <div class="grid2"><div class="calc"><h3>Balloon (sphere)</h3><div class="ctrl"><label>r = <input type="range" id="bnR" min="1" max="20" step="0.5" value="5"> <span class="val" id="bnRv"></span> cm</label><label>dr/dt ${nIn('bnD', 0.5, 80, 'step="0.1"')} cm/s</label></div><div id="bnOut"></div></div>
   <div class="calc"><h3>Filling a cylinder</h3><div class="ctrl"><label>radius ${nIn('cyR', 0.5, 80, 'step="0.1"')} m</label><label>dV/dt ${nIn('cyV', 0.785398, 100, 'step="0.01"')} m³/min</label><button class="btn small" id="cyEx">Book Ex 13</button></div><div id="cyOut"></div></div></div></section>
 <section class="panel"><h2>Sliding ladder</h2>
  <div class="grid2"><div><div class="ctrl"><label>ladder L ${nIn('ldL', 10, 70)} m</label><label>foot x = <input type="range" id="ldX" min="0.5" max="9.5" step="0.5" value="6"> <span class="val" id="ldXv"></span> m</label><label>dx/dt ${nIn('ldD', 2, 70, 'step="0.5"')} m/min</label></div><div id="ldOut"></div></div><div id="ldSvg" style="text-align:center"></div></div></section>
 <section class="panel"><h2>Lamp post and shadow</h2>
  <div class="grid2"><div><div class="ctrl"><label>lamp H ${nIn('shH', 5, 70, 'step="0.5"')} m</label><label>person h ${nIn('shP', 1, 70, 'step="0.1"')} m</label><label>speed ${nIn('shV', 0.5, 70, 'step="0.1"')} m/s</label><label>towards the lamp <input type="checkbox" id="shT" checked></label><label>distance x = <input type="range" id="shX" min="0.5" max="12" step="0.5" value="6"> <span class="val" id="shXv"></span> m</label></div><div id="shOut"></div></div><div id="shSvg" style="text-align:center"></div></div>
  <p class="trap"><b>Traps:</b> putting the numbers in BEFORE differentiating (then everything becomes a constant); forgetting units (cm²/s, m³/min); a "falls" or "decreases" answer comes out negative — say "decreasing at …" with the positive number.</p></section>`;
AD.rate = () => {
  const bn = () => { const r = val('bnR', 5), d = val('bnD'); $('#bnRv').textContent = r;
    $('#bnOut').innerHTML = `<svg viewBox="0 0 200 120" width="200" height="120" style="max-width:100%"><circle cx="100" cy="60" r="${8 + r * 2.4}" style="fill:color-mix(in srgb,var(--a1) 25%,var(--paper));stroke:var(--a1)"/><line x1="100" y1="60" x2="${108 + r * 2.4}" y2="60" style="stroke:var(--ink)"/><text x="104" y="54" style="font:12px var(--f-mono);fill:var(--ink)">r</text></svg>` +
      steps([`V = (4/3)πr³ ⇒ dV/dt = 4πr²·dr/dt = 4π(${r})²(${d}) = ${fr(4 * r * r * d)}π ≈ ${fmt(4 * PI * r * r * d, 2)} cm³/s`, `S = 4πr² ⇒ dS/dt = 8πr·dr/dt = ${fr(8 * r * d)}π ≈ ${fmt(8 * PI * r * d, 2)} cm²/s`, `dS/dr = 8πr = ${fr(8 * r)}π (Ex 11 uses r = 2: 16π)`, `<b>dV/dS = r/2 = ${fr(r / 2)}</b> (Ex 12 uses r = 5: 5/2)`]); };
  ['#bnR', '#bnD'].forEach(s => $(s).oninput = bn); bn();
  const cy = () => { const r = val('cyR', 0.5), q = val('cyV'); $('#cyOut').innerHTML = steps([`V = πr²h = π(${r})²h = ${fmt(PI * r * r, 4)}h`, `dV/dt = πr²·dh/dt ⇒ dh/dt = ${fmt(q, 4)} ÷ ${fmt(PI * r * r, 4)}`, `<b>dh/dt = ${f4(q / (PI * r * r))} m/min</b> — the level rises at a steady rate because the cross-section never changes`]); };
  ['#cyR', '#cyV'].forEach(s => $(s).oninput = cy); $('#cyEx').onclick = () => { $('#cyR').value = 0.5; $('#cyV').value = (0.25 * PI).toFixed(6); cy(); }; cy();
  const ld = () => { const L = Math.max(1, val('ldL', 10)); $('#ldX').max = L - 0.5; const x = Math.min(val('ldX'), L - 0.5), d = val('ldD'), y = Sq(L * L - x * x), r = -x / y * d; $('#ldXv').textContent = x;
    const s = 200 / L; $('#ldSvg').innerHTML = `<svg viewBox="0 0 240 230" width="240" height="230" style="max-width:100%"><line x1="20" y1="10" x2="20" y2="215" style="stroke:var(--ink);stroke-width:3"/><line x1="20" y1="215" x2="235" y2="215" style="stroke:var(--ink);stroke-width:3"/><line x1="20" y1="${215 - y * s}" x2="${20 + x * s}" y2="215" style="stroke:var(--a1);stroke-width:5;stroke-linecap:round"/><text x="${22 + x * s / 2}" y="228" style="font:12px var(--f-mono);fill:var(--ink)">x = ${x}</text><text x="26" y="${215 - y * s / 2}" style="font:12px var(--f-mono);fill:var(--ink)">y = ${fmt(y, 2)}</text></svg>`;
    $('#ldOut').innerHTML = steps([`x² + y² = ${L * L} (Pythagoras); now y = √(${L * L} − ${x * x}) = ${fmt(y, 4)}`, `Differentiate: 2x·dx/dt + 2y·dy/dt = 0 ⇒ dy/dt = −(x/y)·dx/dt`, `dy/dt = −(${x}/${fmt(y, 4)}) × ${d}`, `<b>dy/dt = ${f4(r)} m/min</b> — the top slides down at ${f4(-r)} m/min${x === 6 && L === 10 && d === 2 ? ' (Exercise 3.2 Q7)' : ''}; it gets faster as the foot moves out`]); };
  ['#ldL', '#ldX', '#ldD'].forEach(s => $(s).oninput = ld); ld();
  const sh = () => { const H = val('shH', 5), h = Math.min(val('shP', 1), H - 0.1), v = val('shV'), tw = $('#shT').checked, x = val('shX', 6), s = h * x / (H - h), dx = tw ? -v : v, ds = h / (H - h) * dx; $('#shXv').textContent = x;
    const k = 200 / (x + s + 1), X = 20, B = 170, ht = 140 / H;
    $('#shSvg').innerHTML = `<svg viewBox="0 0 250 190" width="250" height="190" style="max-width:100%"><line x1="10" y1="${B}" x2="245" y2="${B}" style="stroke:var(--ink)"/><line x1="${X}" y1="${B}" x2="${X}" y2="${B - H * ht}" style="stroke:var(--ink);stroke-width:4"/><circle cx="${X}" cy="${B - H * ht}" r="6" style="fill:var(--hl);stroke:var(--a1)"/>
      <line x1="${X + x * k}" y1="${B}" x2="${X + x * k}" y2="${B - h * ht}" style="stroke:var(--a2);stroke-width:4"/><line x1="${X}" y1="${B - H * ht}" x2="${X + (x + s) * k}" y2="${B}" style="stroke:var(--muted);stroke-dasharray:4 3"/><line x1="${X + x * k}" y1="${B + 3}" x2="${X + (x + s) * k}" y2="${B + 3}" style="stroke:var(--a1);stroke-width:5"/><text x="${X + (x + s / 2) * k - 6}" y="${B + 16}" style="font:12px var(--f-mono);fill:var(--a1)">s</text><text x="${X + x * k / 2 - 6}" y="${B + 16}" style="font:12px var(--f-mono);fill:var(--ink)">x</text></svg>`;
    $('#shOut').innerHTML = steps([`Similar triangles: ${H}/${h} = (x + s)/s ⇒ ${fmt(H - h, 3)}s = ${h}x ⇒ s = ${fmt(h / (H - h), 4)}x (now s = ${fmt(s, 3)} m)`, `ds/dt = ${fmt(h / (H - h), 4)} · dx/dt, with dx/dt = ${fmt(dx, 3)} (${tw ? 'walking towards: x decreases' : 'walking away: x increases'})`, `<b>ds/dt = ${f4(ds)} m/s</b> — the shadow is ${ds < 0 ? 'shortening' : 'lengthening'} at ${f4(Math.abs(ds))} m/s, the same at every x`, `The tip of the shadow moves at d(x + s)/dt = ${f4(dx + ds)} m/s`]); };
  ['#shH', '#shP', '#shV', '#shT', '#shX'].forEach(s => $(s).oninput = sh); sh();
};

/* ----- cost, revenue, MC, MR ----- */
const MPS = [[1, 78, 2500, 600, 8, 'Ex 41', 29], [0.25, 12, 350, 75, 2, 'Ex 3.5 Q7', 14], [1, 30, 1500, 200, 2, 'Ex 15 cost (price assumed)', 20], [0.5, 4, 20, 30, 2, 'Ex 16 price (cost assumed)', 5], [1, 2, 5000, 300, 2, 'Ex 3.2 Q9 cost (price assumed)', 20]];
RD.marg = () => `
 <section class="panel"><h2>Cost, revenue and profit; marginal cost and marginal revenue</h2>
  <p class="big-idea"><b>C(x) = variable cost + fixed cost</b>; <b>R(x) = p·x</b> (price × quantity); <b>P(x) = R(x) − C(x)</b>. MC = C′(x) and MR = R′(x) are the rates of change: MC(20) ≈ the cost of the 21st unit. Profit is greatest where <b>MR = MC</b> (P′ = 0) and P″ &lt; 0.</p>
  <div class="ctrl"><label>C(x) = ${nIn('mgA', 1, 70, 'step="0.25"')} x² + ${nIn('mgB', 78, 70)} x + ${nIn('mgK', 2500, 90)}</label><label>price p = ${nIn('mgP', 600, 70)} − ${nIn('mgQ', 8, 60, 'step="0.5"')} x</label></div>
  <div class="actions"><span class="lbl">Book:</span>${MPS.map((m, i) => `<button class="btn small" data-mg="${i}">${m[5]}</button>`).join('')}</div>
  <div class="ctrl"><label>output x = <input type="range" id="mgX" min="0" max="75" value="29"> <span class="val" id="mgXv"></span></label></div>
  <div id="mgG"></div><div id="mgOut"></div>
  <p class="trap"><b>Traps:</b> "cost of the 21st unit" = C(21) − C(20), not MC(21); MR comes from R = p·x, not from p; the fixed cost disappears from MC but NOT from the profit.</p></section>`;
AD.marg = () => {
  const run = () => { const a = val('mgA'), b = val('mgB'), k = val('mgK'), al = val('mgP', 30), be = Math.max(0.01, val('mgQ', 1)), X = al / be; $('#mgX').max = Math.max(2, Math.floor(X));
    const x = Math.min(val('mgX'), Math.floor(X)), Cf = t => a * t * t + b * t + k, Rf = t => (al - be * t) * t, Pf = t => Rf(t) - Cf(t), xs = (al - b) / (2 * (a + be)); $('#mgXv').textContent = x;
    const [y0, y1] = yRange([Cf, Rf, Pf], 0, X), ser = [[Cf, 'var(--a1)', 'C'], [Rf, 'var(--a2)', 'R'], [Pf, 'var(--accent)', 'P']].map(([f, c, l]) => ({pts:segs(f, 0, X, y0, y1)[0] || [], color:c, label:l}));
    $('#mgG').innerHTML = lineChart(ser.concat([{pts:[[x, y0], [x, y1]], color:'var(--muted)', dash:'4 4'}, dot(x, Cf(x), 'var(--a1)'), dot(x, Rf(x), 'var(--a2)'), dot(x, Pf(x), 'var(--accent)')]), {w:chartW(), h:290, x0:0, x1:X, y0, y1, yfmt:t => fmt(t, 0), xl:'output x', aria:'cost revenue profit'});
    $('#mgOut').innerHTML = table(['at x = ' + x, 'formula', 'value (₹)'], [['C(x)', pstr([a, b, k]), fmt(Cf(x), 2)], ['MC = C′(x)', pstr([2 * a, b]), fmt(2 * a * x + b, 2)], ['cost of the next unit C(x + 1) − C(x)', '', fmt(Cf(x + 1) - Cf(x), 2)], ['average cost C/x', '', x ? fmt(Cf(x) / x, 2) : '—'], ['R(x) = p·x', pstr([-be, al, 0]), fmt(Rf(x), 2)], ['MR = R′(x)', pstr([-2 * be, al]), fmt(al - 2 * be * x, 2)], ['P(x) = R − C', pstr([-be - a, al - b, -k]), fmt(Pf(x), 2)]], {firstTxt:true}) +
      steps(xs <= 0 ? [`P′(x) = MR − MC = ${pstr([-2 * (a + be), al - b])}`, 'P′(x) &lt; 0 for every x > 0: each extra unit adds more to cost than to revenue', '<b>No output makes P′ = 0 with x > 0: profit is largest at x = 0 (still −fixed cost)</b>'] : [`P′(x) = MR − MC = ${pstr([-2 * (a + be), al - b])} = 0 ⇒ x = ${fr(xs)}`, `P″(x) = ${fr(-2 * (a + be))} &lt; 0 ⇒ a maximum`, xs > 0 ? `<b>Best output ${fmt(xs, 2)}: price ₹${fmt(al - be * xs, 2)}, maximum profit ₹${fmt(Pf(xs), 2)}</b>` : '<b>MR is below MC at every output: no profitable output</b>']); };
  ['#mgA', '#mgB', '#mgK', '#mgP', '#mgQ', '#mgX'].forEach(s => $(s).oninput = run);
  $$('[data-mg]').forEach(bt => bt.onclick = () => { const m = MPS[+bt.dataset.mg]; ['mgA', 'mgB', 'mgK', 'mgP', 'mgQ'].forEach((id, i) => $('#' + id).value = m[i]); $('#mgX').max = Math.floor(m[3] / m[4]); $('#mgX').value = m[6]; run(); }); run();
};

/* ----- function analysis shared by the increasing/decreasing and maxima/minima tabs ----- */
const polyF = cs => ({f:x => peval(cs, x), d:x => peval(pder(cs), x), d2:x => peval(pder(pder(cs)), x), fs:pstr(cs), ds:pstr(pder(cs)), crit:realRoots(pder(cs))});
const FPRE = [
 Object.assign({n:'x⁴ − 8x³ + 22x² − 24x + 1 (Ex 31, Ex 3.4 Q2(i))', lo:-0.3, hi:4.3}, polyF([1, -8, 22, -24, 1])),
 Object.assign({n:'x⁴/4 − 2x³ + (11/2)x² − 6x (Ex 28)', lo:0, hi:4}, polyF([0.25, -2, 5.5, -6, 0])),
 Object.assign({n:'(4/3)x³ + 6x² + 8x + 7 (Ex 32)', lo:-3.5, hi:0.5}, polyF([4 / 3, 6, 8, 7])),
 Object.assign({n:'x³ − 3x² + 3x + 5 (Ex 33)', lo:-1, hi:3}, polyF([1, -3, 3, 5])),
 Object.assign({n:'x³ − (3/2)x² − 18x + 1 (Ex 34)', lo:-4, hi:6, ab:[-4, 6]}, polyF([1, -1.5, -18, 1])),
 Object.assign({n:'x³ − 6x² + 12x + 50 (Ex 3.5 Q4)', lo:-1, hi:5}, polyF([1, -6, 12, 50])),
 Object.assign({n:'x² − 6x + 16 (Ex 3.5 Q1(i))', lo:-1, hi:7}, polyF([1, -6, 16])),
 {n:'(x + 2)³(x − 3)³ (Ex 3.4 Q2(ii))', f:x => (x + 2) ** 3 * (x - 3) ** 3, d:x => 3 * (x + 2) ** 2 * (x - 3) ** 2 * (2 * x - 1), d2:x => 6 * (x + 2) * (x - 3) * (5 * x * x - 5 * x - 5), fs:'(x + 2)³(x − 3)³', ds:'3(x + 2)²(x − 3)²(2x − 1)', crit:[-2, 0.5, 3], lo:-2.7, hi:3.7},
 {n:'x²eˣ (Ex 3.4 Q2(iii))', f:x => x * x * Ex(x), d:x => Ex(x) * x * (x + 2), d2:x => Ex(x) * (x * x + 4 * x + 2), fs:'x²eˣ', ds:'eˣ·x(x + 2)', crit:[-2, 0], lo:-6, hi:1, ylim:[-0.3, 3]},
 {n:'(log x)/x, x > 0 (Ex 3.5 Q1(ii))', f:x => Ln(x) / x, d:x => (1 - Ln(x)) / (x * x), d2:x => (2 * Ln(x) - 3) / x ** 3, fs:'(log x)/x', ds:'(1 − log x)/x²', crit:[Math.E], lo:0.4, hi:12, dom:[0, Infinity], ab:[1, 5]},
 {n:'(1 − x²)eˣ (Ex 3.5 Q1(iii))', f:x => (1 - x * x) * Ex(x), d:x => -Ex(x) * (x * x + 2 * x - 1), d2:x => -Ex(x) * (x * x + 4 * x + 1), fs:'(1 − x²)eˣ', ds:'−eˣ(x² + 2x − 1)', crit:[-1 - Sq(2), -1 + Sq(2)], lo:-6, hi:1.6, ylim:[-1.5, 1.8]},
 {n:'2x + 1/(2x) (Ex 3.5 Q1(v))', f:x => 2 * x + 1 / (2 * x), d:x => 2 - 1 / (2 * x * x), d2:x => 1 / x ** 3, fs:'2x + 1/(2x)', ds:'2 − 1/(2x²)', crit:[-0.5, 0.5], brk:[0], lo:-2, hi:2, ylim:[-8, 8], ab:[0.25, 2]},
 {n:'(x² − 7x + 6)/(x − 10) (Ex 3.5 Q1(iv))', f:x => (x * x - 7 * x + 6) / (x - 10), d:x => (x - 4) * (x - 16) / (x - 10) ** 2, d2:x => 72 / (x - 10) ** 3, fs:'(x² − 7x + 6)/(x − 10)', ds:'(x − 4)(x − 16)/(x − 10)²', crit:[4, 16], brk:[10], lo:0, hi:24, ylim:[-25, 60], ab:[0, 9]},
 {n:'Your own polynomial', own:true, lo:-4, hi:4},
];
function ownPoly(){ const cs = ['fa4', 'fa3', 'fa2', 'fa1', 'fa0'].map(id => val(id)); const P = polyF(cs), r = P.crit; const lo = r.length ? Math.min(...r) - 2 : -4, hi = r.length ? Math.max(...r) + 2 : 4; return Object.assign({n:'own', lo, hi}, P); }
function analyse(P){ const cuts = [...new Set([...(P.crit || []), ...(P.brk || [])])].sort((a, b) => a - b), dlo = P.dom ? P.dom[0] : -Infinity, dhi = P.dom ? P.dom[1] : Infinity;
  const ends = [dlo, ...cuts.filter(c => c > dlo && c < dhi), dhi], iv = [];
  for (let i = 0; i < ends.length - 1; i++){ const a = ends[i], b = ends[i + 1], t = !isFinite(a) ? b - 1 : !isFinite(b) ? a + 1 : (a + b) / 2, s = P.d(t); iv.push({a, b, t, s:s > 0 ? 1 : s < 0 ? -1 : 0}); }
  const merge = sg => { const out = []; iv.forEach(v => { if (v.s !== sg) return; const last = out[out.length - 1]; if (last && last[1] === v.a && !(P.brk || []).includes(v.a)) last[1] = v.b; else out.push([v.a, v.b]); }); return out; };
  return {iv, inc:merge(1), dec:merge(-1)}; }
const ivS = (a, b) => `(${a === -Infinity ? '−∞' : fmt(a, 3)}, ${b === Infinity ? '∞' : fmt(b, 3)})`;
function fChart(P, A, marks = []){ const [y0, y1] = yRange([P.f], P.lo, P.hi, P.ylim), S = [];
  A.iv.forEach(v => { const a = Math.max(v.a, P.lo), b = Math.min(v.b, P.hi); if (a >= b) return; segs(P.f, a + 1e-9, b - 1e-9, y0, y1, 120).forEach(p => S.push({pts:p, color:v.s > 0 ? 'var(--pos)' : 'var(--neg)'})); });
  return lineChart(S.concat(marks.filter(m => m[0] >= P.lo && m[0] <= P.hi && m[1] >= y0 && m[1] <= y1).map(m => dot(m[0], m[1], m[2] || 'var(--a3)'))), {w:chartW(), h:300, x0:P.lo, x1:P.hi, y0, y1, yfmt:t => fmt(t, Math.abs(y1 - y0) < 10 ? 1 : 0), aria:'graph of f'}); }
const fPick = id => `<div class="ctrl"><label>f(x) = ${sel(id, FPRE)}</label></div><div class="ctrl" id="${id}Own" hidden><span class="lbl">your f(x) =</span>${['fa4', 'fa3', 'fa2', 'fa1', 'fa0'].map((k, i) => `<label>${nIn(k, [0, 1, -3, 0, 2][i], 56, 'step="0.5"')}${['x⁴ +', 'x³ +', 'x² +', 'x +', ''][i]}</label>`).join('')}</div>`;
const getP = id => { const P = FPRE[+$('#' + id).value]; $('#' + id + 'Own').hidden = !P.own; return P.own ? ownPoly() : P; };

RD.mono = () => `
 <section class="panel"><h2>Increasing and decreasing: the sign chart of f′</h2>
  <p class="big-idea"><b>f′(x) > 0 on an interval ⇒ f is increasing there; f′(x) &lt; 0 ⇒ decreasing.</b> Method: find f′, solve f′ = 0 (and note where f′ or f is undefined) — these <b>critical points</b> cut the line into intervals; test one x in each interval; the sign of f′ there is its sign on the whole interval.</p>
  ${fPick('moS')}<div id="moG"></div><div class="grid2"><div id="moT"></div><div id="moOut"></div></div>
  <p class="note">Green = increasing (f′ > 0), red = decreasing (f′ &lt; 0), purple dots = critical points. Open or closed brackets are both accepted in the examples: f is increasing on [1, 2] as well as on (1, 2).</p>
  <p class="trap"><b>Traps:</b> testing the sign at a critical point itself (it is 0 there); losing an interval when f′ has a squared factor that does not change sign; forgetting points where f is not defined (like x = 10 for (x² − 7x + 6)/(x − 10)); f′ > 0 is enough but not necessary — x³ increases although f′(0) = 0.</p></section>`;
AD.mono = () => {
  const run = () => { const P = getP('moS'), A = analyse(P);
    $('#moG').innerHTML = fChart(P, A, (P.crit || []).map(c => [c, P.f(c)]));
    $('#moT').innerHTML = table(['interval', 'test x', 'f′(test)', 'f is'], A.iv.map(v => [ivS(v.a, v.b), fmt(v.t, 3), `${fmt(P.d(v.t), 3)} ${v.s > 0 ? '(+)' : v.s < 0 ? '(−)' : ''}`, v.s > 0 ? '<span style="color:var(--pos)">increasing ↑</span>' : v.s < 0 ? '<span style="color:var(--neg)">decreasing ↓</span>' : 'constant']), {firstTxt:true});
    $('#moOut').innerHTML = steps([`f(x) = ${P.fs}`, `f′(x) = ${P.ds}`, `Critical points: ${(P.crit || []).length ? P.crit.map(c => fmt(c, 4)).join(', ') : 'none'}${(P.brk || []).length ? `; f not defined at ${P.brk.join(', ')}` : ''}${P.dom ? '; domain x > 0' : ''}`, `<b>Increasing on ${A.inc.map(v => ivS(...v)).join(' ∪ ') || 'nowhere'}; decreasing on ${A.dec.map(v => ivS(...v)).join(' ∪ ') || 'nowhere'}</b>`]); };
  $('#moS').oninput = run; ['fa4', 'fa3', 'fa2', 'fa1', 'fa0'].forEach(id => $('#' + id).oninput = run); run();
};

RD.ext = () => `
 <section class="panel"><h2>Local maxima and minima: two tests</h2>
  <p class="big-idea"><b>First derivative test:</b> f′ changes + → − at c ⇒ local MAX; − → + ⇒ local MIN; no change ⇒ neither (point of inflexion). <b>Second derivative test:</b> f′(c) = 0 and f″(c) &lt; 0 ⇒ MAX; f″(c) > 0 ⇒ MIN; f″(c) = 0 ⇒ the test fails, go back to the first test.</p>
  ${fPick('exS')}<div id="exG"></div><div id="exT"></div></section>
 <section class="panel"><h2>Absolute maximum and minimum on a closed interval [a, b]</h2>
  <p class="big-idea">A continuous f on [a, b] always has both. <b>Step 1</b> critical points inside (a, b); <b>Step 2</b> work out f at them AND at a and b; <b>Step 3</b> the largest value is the absolute max, the smallest the absolute min.</p>
  <div class="ctrl"><label>a ${nIn('abA', -4, 70, 'step="0.5"')}</label><label>b ${nIn('abB', 6, 70, 'step="0.5"')}</label></div><div id="abOut"></div>
  <p class="trap"><b>Traps:</b> forgetting the end points (Ex 34's maximum 55 is at x = 6); on an OPEN interval there may be no max or min at all; a local max can be smaller than a local min (Ex 3.5 Q1(iv)); "maximum value" means f(c), "point of maximum" means c.</p></section>`;
AD.ext = () => {
  const run = () => { const P = getP('exS'), A = analyse(P), rows = [], marks = [];
    (P.crit || []).forEach(c => { const L = A.iv.find(v => v.b === c), R = A.iv.find(v => v.a === c); if (!L || !R) return; const f2 = P.d2(c), k = L.s > 0 && R.s < 0 ? 'max' : L.s < 0 && R.s > 0 ? 'min' : 'neither';
      marks.push([c, P.f(c), k === 'max' ? 'var(--a1)' : k === 'min' ? 'var(--a2)' : 'var(--a3)']);
      rows.push([fmt(c, 4), `${L.s > 0 ? '+' : '−'} → ${R.s > 0 ? '+' : '−'}`, Math.abs(f2) < 1e-9 ? '0 (test fails)' : `${fmt(f2, 4)} ${f2 < 0 ? '&lt; 0' : '> 0'}`, k === 'max' ? '<b style="color:var(--a1)">local MAX</b>' : k === 'min' ? '<b style="color:var(--a2)">local MIN</b>' : 'neither (inflexion)', fmt(P.f(c), 4)]); });
    $('#exG').innerHTML = fChart(P, A, marks);
    $('#exT').innerHTML = `<p class="note">f′(x) = ${P.ds}</p>` + (rows.length ? table(['critical x', 'sign of f′ (left → right)', 'f″(x)', 'conclusion', 'f(x)'], rows, {firstTxt:true}) : '<p class="tip">No critical points: f has no local maximum or minimum.</p>');
    if (!run.done){ const [A, B] = P.ab || [Math.ceil(P.lo), Math.floor(P.hi)]; $('#abA').value = A; $('#abB').value = B; } run.done = true; ab(P); };
  const ab = P => { P = P || getP('exS'); const a = val('abA'), b = val('abB'); if (!(a < b)){ $('#abOut').innerHTML = '<p class="trap">Need a &lt; b.</p>'; return; }
    if ((P.brk || []).some(c => c >= a && c <= b) || (P.dom && a <= P.dom[0])){ $('#abOut').innerHTML = '<p class="trap">f is not defined (not continuous) everywhere on this interval — choose another.</p>'; return; }
    const pts = [a, ...(P.crit || []).filter(c => c > a && c < b), b], v = pts.map(P.f), M = Math.max(...v), m = Math.min(...v);
    $('#abOut').innerHTML = table(['x', 'kind', 'f(x)'], pts.map((x, i) => [fmt(x, 4), i === 0 || i === pts.length - 1 ? 'end point' : 'critical point', `${fmt(v[i], 4)}${v[i] === M ? ' ← absolute max' : ''}${v[i] === m ? ' ← absolute min' : ''}`]), {firstTxt:true}) + `<p class="tip">Absolute maximum <b>${fmt(M, 4)}</b> at x = ${fmt(pts[v.indexOf(M)], 4)}; absolute minimum <b>${fmt(m, 4)}</b> at x = ${fmt(pts[v.indexOf(m)], 4)}.</p>`; };
  $('#exS').oninput = () => { run.done = false; run(); }; ['fa4', 'fa3', 'fa2', 'fa1', 'fa0'].forEach(id => $('#' + id).oninput = run); ['#abA', '#abB'].forEach(s => $(s).oninput = () => ab()); run.done = false; run();
};

/* ----- optimisation ----- */
const OPT = [
 {n:'Open tank, square base (Ex 37) — extra', x:1, ins:[['V', 'volume (cm³)', 4000]], lo:() => 2, hi:P => 2.5 * Math.cbrt(2 * P.V), f:(x, P) => x * x + 4 * P.V / x, xs:P => Math.cbrt(2 * P.V), xl:'side of base x (cm)', yl:'surface area',
   st:(P, x) => [`x²h = ${P.V} ⇒ h = ${P.V}/x²`, `S(x) = x² + 4xh = x² + ${4 * P.V}/x`, `S′(x) = 2x − ${4 * P.V}/x² = 0 ⇒ x³ = ${2 * P.V} ⇒ x = ${f4(x)}`, `S″ = 2 + ${8 * P.V}/x³ > 0 ⇒ minimum`, `<b>Base ${f4(x)} × ${f4(x)}, depth ${f4(P.V / (x * x))}; least area ${f4(x * x + 4 * P.V / x)}</b>`]},
 {n:'Printed page with margins (Ex 36) — extra', x:1, ins:[['A', 'printed area (cm²)', 180], ['m1', 'top + bottom margin each', 2.5], ['m2', 'side margin each', 2]], lo:() => 2, hi:P => 4 * Sq(P.A), f:(x, P) => (x + 2 * P.m2) * (P.A / x + 2 * P.m1), xs:P => Sq(P.A * P.m2 / P.m1), xl:'print width x (cm)', yl:'page area',
   st:(P, x) => [`Print x by y with xy = ${P.A}; page (x + ${2 * P.m2})(y + ${2 * P.m1})`, `Page area = ${P.A} + ${2 * P.m1}x + ${2 * P.m2 * P.A}/x + ${4 * P.m1 * P.m2}`, `d/dx = ${2 * P.m1} − ${2 * P.m2 * P.A}/x² = 0 ⇒ x = ${f4(x)}, y = ${f4(P.A / x)}`, `Second derivative ${4 * P.m2 * P.A}/x³ > 0 ⇒ minimum`, `<b>Page ${f4(x + 2 * P.m2)} cm wide × ${f4(P.A / x + 2 * P.m1)} cm high</b>`]},
 {n:'Wire cut into a square and a circle (Ex 38) — extra', x:1, ins:[['L', 'wire length (m)', 40]], lo:() => 0, hi:P => P.L, f:(x, P) => x * x / 16 + (P.L - x) ** 2 / (4 * PI), xs:P => 4 * P.L / (PI + 4), xl:'square piece x (m)', yl:'total area',
   st:(P, x) => [`A(x) = (x/4)² + π[(${P.L} − x)/(2π)]² = x²/16 + (${P.L} − x)²/(4π)`, `A′(x) = x/8 − (${P.L} − x)/(2π) = 0 ⇒ x = ${4 * P.L}/(π + 4) = ${f4(x)}`, 'A″ = 1/8 + 1/(2π) > 0 ⇒ minimum', `The LARGEST area is at an end (all circle ${f4(P.L * P.L / (4 * PI))} m², all square ${f4(P.L * P.L / 16)} m²) — not asked here`, `<b>Square piece ${f4(x)} m, circle piece ${f4(P.L - x)} m</b>; least total area ${f4(x * x / 16 + (P.L - x) ** 2 / (4 * PI))} m²`]},
 {n:'Bulk discount (Ex 40 pen drives)', ins:[['P0', 'price up to N (₹)', 6000], ['N', 'N', 50], ['d', 'cut per extra unit (₹)', 75]], lo:P => P.N, hi:P => P.N + P.P0 / P.d, f:(x, P) => (P.P0 - P.d * (x - P.N)) * x, xs:P => (P.P0 + P.d * P.N) / (2 * P.d), xl:'order size x', yl:'revenue',
   st:(P, x) => [`Price for x > ${P.N}: ${P.P0} − ${P.d}(x − ${P.N}) = ${P.P0 + P.d * P.N} − ${P.d}x`, `R(x) = ${P.P0 + P.d * P.N}x − ${P.d}x²`, `R′(x) = ${P.P0 + P.d * P.N} − ${2 * P.d}x = 0 ⇒ x = ${f4(x)}; R″ = −${2 * P.d} &lt; 0`, `<b>Order ${f4(x)} units: revenue ₹${fmt((P.P0 - P.d * (x - P.N)) * x, 2)}</b>${Number.isInteger(+x.toFixed(6)) ? '' : ' — orders are whole numbers: compare the two nearest'}`]},
 {n:'Most economical speed (Ex 3.5 Q8)', ins:[['c', 'fuel ₹/hour at speed s0', 48], ['s0', 's0 (km/h)', 16], ['F', 'other costs ₹/hour', 300]], lo:() => 5, hi:P => 4 * Sq(P.F * P.s0 * P.s0 / P.c), f:(v, P) => P.c / (P.s0 * P.s0) * v + P.F / v, xs:P => Sq(P.F * P.s0 * P.s0 / P.c), xl:'speed v (km/h)', yl:'cost per km',
   st:(P, v) => [`Fuel per hour = kv², k = ${P.c}/${P.s0 * P.s0} = ${fr(P.c / (P.s0 * P.s0))}`, `Cost per km = (kv² + ${P.F})/v = kv + ${P.F}/v`, `d/dv = k − ${P.F}/v² = 0 ⇒ v² = ${fmt(P.F / (P.c / (P.s0 * P.s0)), 2)}`, `Second derivative ${2 * P.F}/v³ > 0 ⇒ minimum`, `<b>Most economical speed ${f4(v)} km/h</b> (cost ₹${fmt(2 * Sq(P.F * P.c / (P.s0 * P.s0)), 2)} per km)`]},
];
RD.opt = () => `
 <section class="panel"><h2>Applied optimisation: set up, differentiate, test</h2>
  <p class="big-idea"><b>Recipe:</b> (1) name the quantity to make largest/smallest; (2) write it in ONE variable using the given condition; (3) set the derivative = 0; (4) check with the second derivative (or the sign of the first); (5) answer the question that was asked — dimensions, price, profit, with units.</p>
  <div class="ctrl"><label>problem ${sel('opS', OPT)}</label><span id="opNot"></span></div>
  <p class="note">2026-27 syllabus: applied problems on <b>cost, revenue and profit only</b>. The tank, page and wire problems are kept for practice ${NOT}.</p><div class="ctrl" id="opIn"></div>
  <div class="ctrl"><label>try x = <input type="range" id="opX" min="0" max="1000" value="300"> <span class="val" id="opXv"></span></label><span id="opNow" class="note"></span></div>
  <div class="grid2"><div id="opG"></div><div id="opOut"></div></div>
  <p class="trap"><b>Traps:</b> differentiating before the quantity is in one variable; a negative or impossible x (lengths, outputs) must be rejected; for whole-number answers (trees, pen drives) compare the nearest whole numbers.</p></section>`;
AD.opt = () => {
  const build = () => { const O = OPT[+$('#opS').value]; $('#opIn').innerHTML = O.ins.map(([k, l, v]) => `<label>${l} ${nIn('op_' + k, v, 90)}</label>`).join(''); O.ins.forEach(([k]) => $('#op_' + k).oninput = run); run(); };
  const run = () => { const O = OPT[+$('#opS').value], P = {}; O.ins.forEach(([k, , v]) => P[k] = val('op_' + k, v)); const lo = O.lo(P), hi = O.hi(P), xs = O.xs(P), x = lo + (hi - lo) * val('opX') / 1000, f = t => O.f(t, P);
    $('#opXv').textContent = fmt(x, 2); $('#opNot').innerHTML = O.x ? NOT : ''; $('#opNow').innerHTML = `${O.yl} = <b>${fmt(f(x), 2)}</b> (best ${fmt(f(xs), 2)})`;
    const [y0, y1] = yRange([f], lo + (hi - lo) * 0.02, hi); const yy = [y0, Math.min(y1, f(xs) + 3 * Math.abs(f(x) - f(xs)) + (y1 - y0) * 0.3)];
    $('#opG').innerHTML = lineChart(segs(f, lo, hi, yy[0], yy[1]).map(p => ({pts:p, color:'var(--accent)'})).concat([dot(x, f(x), 'var(--a1)'), dot(xs, f(xs), 'var(--a2)')]), {w:Math.min(chartW(), 480), h:280, x0:lo, x1:hi, y0:yy[0], y1:yy[1], yfmt:t => fmt(t, 0), xl:O.xl, aria:'objective'});
    $('#opOut').innerHTML = steps(O.st(P, xs)); };
  $('#opS').oninput = build; $('#opX').oninput = run; $('#opS').value = 3; build();
};

/* ----- book extras ----- */
const LGD = [
 {n:'y = xˣ (Ex 6)', f:x => x ** x, s:['log y = x log x', '(1/y)y′ = log x + 1', 'y′ = xˣ(log x + 1)'], d:x => x ** x * (Ln(x) + 1)},
 {n:'y = x^(1/x)', f:x => x ** (1 / x), s:['log y = (log x)/x', '(1/y)y′ = (1 − log x)/x²', 'y′ = x<sup>1/x</sup>(1 − log x)/x²'], d:x => x ** (1 / x) * (1 - Ln(x)) / (x * x)},
 {n:'y = (1 + x)^x', f:x => (1 + x) ** x, s:['log y = x log(1 + x)', '(1/y)y′ = log(1 + x) + x/(1 + x)', 'y′ = (1 + x)ˣ[log(1 + x) + x/(1 + x)]'], d:x => (1 + x) ** x * (Ln(1 + x) + x / (1 + x))},
 {n:'y = x^(log x) (Q3(iv))', f:x => x ** Ln(x), s:['log y = (log x)²', '(1/y)y′ = 2 log x/x', 'y′ = 2x<sup>log x − 1</sup> log x'], d:x => 2 * x ** (Ln(x) - 1) * Ln(x)},
];
const TNP = [
 {n:'y = x³ − x (Ex 17)', f:x => x ** 3 - x, d:x => 3 * x * x - 1, x0:2},
 {n:'y = x³ − 3x + 5 (Q2(i))', f:x => x ** 3 - 3 * x + 5, d:x => 3 * x * x - 3, x0:2},
 {n:'y = eˣ + x² + 1 (Ex 19)', f:x => Ex(x) + x * x + 1, d:x => Ex(x) + 2 * x, x0:0},
 {n:'y = x² + 3x + 4 (Q7)', f:x => x * x + 3 * x + 4, d:x => 2 * x + 3, x0:2},
 {n:'y = (x − 1)/(x − 2) (Q1(iii))', f:x => (x - 1) / (x - 2), d:x => -1 / (x - 2) ** 2, x0:3},
];
RD.extra = () => `
 <section class="panel"><h2>Logarithmic differentiation ${NOT}</h2>
  <p class="note">For [f(x)]<sup>g(x)</sup> neither xⁿ nor aˣ rules apply (xˣ is NOT x·xˣ⁻¹). Take log of both sides: log y = g(x)·log f(x), differentiate, multiply by y.</p>
  <div class="ctrl"><label>function ${sel('lgS', LGD)}</label><label>x = <input type="range" id="lgX" min="5" max="400" value="200"> <span class="val" id="lgXv"></span></label></div><div id="lgOut"></div></section>
 <section class="panel"><h2>Tangents and normals ${NOT}</h2>
  <p class="note">Slope of the tangent at (x₀, y₀) = dy/dx there; tangent y − y₀ = m(x − x₀); the normal is perpendicular: slope −1/m. A horizontal tangent (m = 0) has a vertical normal x = x₀.</p>
  <div class="ctrl"><label>curve ${sel('tnS', TNP)}</label><label>x₀ = <input type="range" id="tnX" min="-300" max="300" value="200"> <span class="val" id="tnXv"></span></label></div>
  <div class="grid2"><div id="tnG"></div><div id="tnOut"></div></div></section>`;
AD.extra = () => {
  const lg = () => { const P = LGD[+$('#lgS').value], x = val('lgX') / 100, y = P.f(x), d = P.d(x), h = 1e-5, num = (P.f(x + h) - P.f(x - h)) / (2 * h); $('#lgXv').textContent = fmt(x, 2);
    $('#lgOut').innerHTML = steps([...P.s, `At x = ${fmt(x, 2)}: y = ${f4(y)}, <b>dy/dx = ${f4(d)}</b>`, `Check with a tiny step: [y(x + h) − y(x − h)]/(2h) ≈ ${f4(num)} ✓`]); };
  ['#lgS', '#lgX'].forEach(s => $(s).oninput = lg); lg();
  const tn = (reset) => { const P = TNP[+$('#tnS').value]; if (reset === true) $('#tnX').value = P.x0 * 100; let x0 = val('tnX') / 100; if (Math.abs(x0 - 2) < 0.05 && /x − 2/.test(P.n)) x0 = 2.1; $('#tnXv').textContent = fmt(x0, 2);
    const y0 = P.f(x0), m = P.d(x0), W = Math.min(chartW(), 460), H = 300, xr = 3, yr = xr * (H - 58) / (W - 84), X0 = x0 - xr, X1 = x0 + xr, Y0 = y0 - yr, Y1 = y0 + yr;
    const nl = [{pts:Math.abs(m) < 1e-9 ? [[x0, Y0], [x0, Y1]] : clipL(x0, y0, -1 / m, X0, X1, Y0, Y1), color:'var(--a2)', dash:'5 4'}];
    const tl = [{pts:clipL(x0, y0, m, X0, X1, Y0, Y1), color:'var(--a1)'}];
    $('#tnG').innerHTML = lineChart(segs(P.f, X0, X1, Y0, Y1).map(p => ({pts:p, color:'var(--accent)'})).concat(tl, nl, [dot(x0, y0, 'var(--ink)')]), {w:W, h:H, x0:X0, x1:X1, y0:Y0, y1:Y1, yfmt:t => fmt(t, 1), aria:'tangent and normal'});
    $('#tnOut'). innerHTML = steps([`Point (${fmt(x0, 3)}, ${fmt(y0, 4)})`, `Slope of tangent m = dy/dx = ${f4(m)}`, Math.abs(m) < 1e-9 ? 'Normal: vertical line' : `Slope of normal = −1/m = ${f4(-1 / m)}`, `<span style="color:var(--a1)">Tangent: y ${sub(y0, 3)} = ${fmt(m, 3)}(x ${sub(x0, 3)})</span>`, `<b>Normal: ${Math.abs(m) < 1e-9 ? `x = ${fmt(x0, 3)}` : `y ${sub(y0, 3)} = ${fmt(-1 / m, 3)}(x ${sub(x0, 3)})`}</b>`]); };
  $('#tnS').oninput = () => tn(true); $('#tnX').oninput = tn; tn(true);
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which method? Recognise the question type</h2>
  <p class="lede">Half the marks are in spotting the right tool. Pick one for each situation.</p><div id="wq"></div></section>`;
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
  <p class="lede">${EX.length} questions: every worked example, every exercise question and both case studies of the book's Unit 3a. Topics marked "(extra)" are in the book but not in the 2026-27 exam. Expressions are checked at many points, so any correct form is accepted.</p>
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
    ['Standard derivatives', 'd/dx xⁿ = nxⁿ⁻¹ · d/dx aˣ = aˣ log a · d/dx eˣ = eˣ · d/dx log x = 1/x · d/dx (constant) = 0'],
    ['Rules', '(kf)′ = kf′ · (f ± g)′ = f′ ± g′ · (fg)′ = f′g + fg′ · (f/g)′ = (f′g − fg′)/g² · chain: dy/dx = dy/du × du/dx'],
    ['Implicit', 'differentiate both sides w.r.t. x; d/dx(yⁿ) = nyⁿ⁻¹·dy/dx; d/dx(xy) = y + x·dy/dx; collect dy/dx'],
    ['Parametric', 'dy/dx = (dy/dt)/(dx/dt) · d²y/dx² = [d/dt(dy/dx)] ÷ (dx/dt)'],
    ['Second order', 'y″ = y₂ = f″(x) = d²y/dx² = d/dx(dy/dx)'],
    ['Rate of change', 'dy/dx = rate of change of y w.r.t. x · related rates: dy/dt = (dy/dx)(dx/dt) · decreasing ⇒ negative rate'],
    ['Cost & revenue', 'C(x) = V(x) + fixed cost · R(x) = p·x · P(x) = R − C · MC = C′(x) · MR = R′(x) · cost of the (n+1)th unit = C(n + 1) − C(n) ≈ MC(n)'],
    ['Increasing / decreasing', 'f′ > 0 on (a, b) ⇒ increasing · f′ &lt; 0 ⇒ decreasing · critical point: interior c with f′(c) = 0 or f′(c) undefined · stationary point: f′(c) = 0'],
    ['First derivative test', 'f′: + → − ⇒ local max · − → + ⇒ local min · no change ⇒ neither (inflexion)'],
    ['Second derivative test', 'f′(c) = 0 and f″(c) &lt; 0 ⇒ max · f″(c) > 0 ⇒ min · f″(c) = 0 ⇒ test fails'],
    ['Closed interval [a, b]', 'compare f at the critical points inside AND at a and b: largest = absolute max, smallest = absolute min'],
    ['Optimisation', 'one variable → derivative = 0 → second derivative sign → answer with units · profit max where MR = MC, P″ &lt; 0'],
    ['Extras (not examined)', 'log differentiation for y = f(x) to the power g(x): log y = g·log f · tangent y − y₀ = m(x − x₀) · normal slope −1/m']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Dropping dy/dx on a y-term (d/dx y² = 2y·y′), or the product rule on xy.</li><li>Parametric second derivative taken as d²y/dt² ÷ d²x/dt².</li><li>Putting numbers in before differentiating in a related-rates problem; wrong sign or missing units.</li>
  <li>Cost of the 21st unit written as MC(21) instead of C(21) − C(20); MR taken from p instead of R = p·x.</li><li>Sign chart tested AT a critical point; a squared factor that does not change sign; missing points where f is undefined.</li>
  <li>Forgetting the end points for an absolute max/min; "maximum value" (f(c)) confused with "point of maximum" (c); not checking the second derivative.</li>
  <li>Book slips: Ex 5 prints "xy = 2t³" but solves y = 2t³; Ex 22 prints the point (4/3, 0) but its working uses (0, 4/3); Ex 3.1 Q1(iv) key −∛(y/x) is for x<sup>2/3</sup> + y<sup>2/3</sup> = a<sup>2/3</sup> (for x<sup>1/3</sup> + y<sup>1/3</sup> = a<sup>2/3</sup> it is −(y/x)<sup>2/3</sup>); Ex 3.1 Q5 prints (1 + x²) for (1 + x)²; Ex 3.2 Q5 prints C(x) = x³ − 5x + 5x + 8 (key needs −5x²); Ex 3.4 Q6 key R = (1/3)p³ − 2p² + 3 should end + 3p; Ex 3.5 Q1(iii) key (max at −1, value 4/e) is for (1 − x)²eˣ — for (1 − x²)eˣ the max is at −1 + √2 (value ≈ 1.2536) and the min at −1 − √2; Ex 3.5 Q7 key profit ₹83,323 should be ₹91.</li></ul></section>`;

/* ==================== XII03 UPGRADE (2026-12-06): on every concept tab an animation you can play or scrub, a dropdown of
   worked examples (book · commerce · exam · new) that loads into the animation, and "Commerce in action" cards.
   Each scene measures its own numbers (slopes, second derivatives, optimum points, rates) from the function it draws;
   the test compares them with the example's answer. ==================== */
const useg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ulerp = (a, b, s) => a + (b - a) * s;
const uStrip = s => String(s).replace(/<[a-zA-Z\/][^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
const uShort = (s, n = 58) => { s = uStrip(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const uTxt = (x, y, s, st = '', anc = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anc}" style="font:600 11px var(--f-mono);fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:4px;${st}">${s}</text>`;
const uSvg = (w, h, g, aria) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${aria}" style="display:block;margin:0 auto;max-width:min(100%, ${Math.round(w * 1.3)}px);height:auto">${g}</svg>`;
const uLines = arr => `<ol class="steps">${arr.filter(Boolean).map(s => `<li>${s}</li>`).join('')}</ol>`;
function uIt(e, tag){ const b = buildEx(Object.assign({}, e));
  return {t:e.t || `${e.src} · ${uShort(e.q, 44)}`, tag, q:e.q, steps:b.steps, ans:b.ans, ansText:b.ansText, tpl:(e.tpl || {}).name, p:e.p, id:e.id, biz:e.biz, proof:!!b.proof}; }

/* ---------- numbers the scenes measure ---------- */
const dzD = (f, x) => { const h = 1e-5 * Math.max(1, Math.abs(x)); return (f(x + h) - f(x - h)) / (2 * h); };
const dzD2 = (f, x) => { const h = 1e-3 * Math.max(1, Math.abs(x)); return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h); };
const dzFs = F => [].concat(F || []);
const dzImpSlope = (F, x, y) => { const h = 1e-6, Fx = (F(x + h, y) - F(x - h, y)) / (2 * h), Fy = (F(x, y + h) - F(x, y - h)) / (2 * h); return -Fx / Fy; };
const dzParSlope = (P, t) => { const h = 1e-6; return (P[1](t + h) - P[1](t - h)) / (P[0](t + h) - P[0](t - h)); };
// critical points: sign changes of f′, or touch-zeros of f′
function dzCrit(f, lo, hi){ const N = 900, xs = [], d = [], out = [];
  for (let i = 0; i <= N; i++){ const x = lo + (hi - lo) * i / N; xs.push(x); d.push(dzD(f, x)); }
  const big = Math.max(1e-9, ...d.filter(isFinite).map(Math.abs));
  for (let i = 1; i < N; i++){ const a = d[i], b = d[i + 1];
    if (isFinite(a) && isFinite(b) && a * b < 0 && Math.abs(a) < big && Math.abs(b) < big){ let l = xs[i], r = xs[i + 1]; for (let k = 0; k < 60; k++){ const m = (l + r) / 2; if (dzD(f, m) * dzD(f, l) <= 0) r = m; else l = m; } out.push((l + r) / 2); }
    else if (isFinite(a) && Math.abs(a) <= Math.abs(d[i - 1]) && Math.abs(a) < Math.abs(b) && Math.abs(a) < 1e-3 * big){ let l = xs[i - 1], r = xs[i + 1];
      for (let k = 0; k < 80; k++){ const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3; if (Math.abs(dzD(f, m1)) < Math.abs(dzD(f, m2))) r = m2; else l = m1; }
      const m = (l + r) / 2; if (Math.abs(dzD(f, m)) < 1e-5 * big) out.push(m); } }
  return [...new Set(out.map(x => +x.toFixed(7)))].filter(x => x > lo && x < hi); }
function dzBest(f, lo, hi, goal){ const N = 2000, sg = goal === 'min' ? 1 : -1; let bi = 0, bv = Infinity;
  for (let i = 0; i <= N; i++){ const v = sg * f(lo + (hi - lo) * i / N); if (isFinite(v) && v < bv){ bv = v; bi = i; } }
  let l = lo + (hi - lo) * Math.max(0, bi - 1) / N, r = lo + (hi - lo) * Math.min(N, bi + 1) / N;
  for (let k = 0; k < 120; k++){ const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3; if (sg * f(m1) < sg * f(m2)) r = m2; else l = m1; }
  return (l + r) / 2; }
const dzSl = m => Math.abs(m) < 1e-3 ? '0' : dzNum(m);
const dzNum = x => Math.abs(x - Math.round(x)) < 1e-6 ? fmt(Math.round(x), 0) : fmt(x, Math.abs(x) < 0.1 ? 5 : 3);

/* ---------- drawing ---------- */
function dzBox(sc){ if (sc.B) return sc.B;
  if (sc.par && !sc.x){ let a = Infinity, b = -Infinity; for (let i = 0; i <= 300; i++){ const x = sc.par[0](ulerp(sc.tr[0], sc.tr[1], i / 300)); if (isFinite(x)){ a = Math.min(a, x); b = Math.max(b, x); } } const pd = (b - a) * 0.12 || 1; sc.x = [a - pd, b + pd]; }
  const [X0, X1] = sc.x; let Y0, Y1;
  if (sc.y){ [Y0, Y1] = sc.y; }
  else { const ys = [], fs = sc.f ? [sc.f].concat(sc.g || []) : [];
    fs.forEach(f => { for (let i = 0; i <= 300; i++){ const y = f(X0 + (X1 - X0) * i / 300); if (isFinite(y)) ys.push(y); } });
    if (sc.par) for (let i = 0; i <= 300; i++){ const s = ulerp(sc.tr[0], sc.tr[1], i / 300), y = sc.par[1](s); if (isFinite(y)) ys.push(y); }
    ys.sort((a, b) => a - b); const q = p => ys[Math.min(ys.length - 1, Math.max(0, Math.round(p * (ys.length - 1))))];
    Y0 = q(sc.clip ? 0.06 : 0); Y1 = q(sc.clip ? 0.94 : 1); (sc.ypts || []).forEach(y => { Y0 = Math.min(Y0, y); Y1 = Math.max(Y1, y); });
    if (Y1 - Y0 < 1e-9){ Y0 -= 1; Y1 += 1; } const pd = (Y1 - Y0) * 0.14; Y0 -= pd; Y1 += pd; }
  return (sc.B = {X0:sc.x[0], X1:sc.x[1], Y0, Y1}); }
function dzMap(B, W, H){ const L = 12 + 6.3 * Math.max(3, ...niceTicks(B.Y0, B.Y1, 5).filter(y => y >= B.Y0 && y <= B.Y1).map(y => fmt(y, 3).length)), R = 12, T = 12, Bt = 26, PX = x => L + (x - B.X0) / (B.X1 - B.X0) * (W - L - R), PY = y => T + (B.Y1 - y) / (B.Y1 - B.Y0) * (H - T - Bt); return {PX, PY, L, R, T, Bt}; }
function dzAxes(B, M, W, H, k){ const xt = niceTicks(B.X0, B.X1, 5), yt = niceTicks(B.Y0, B.Y1, 5); let g = `<defs><clipPath id="dzc-${k}"><rect x="${M.L}" y="${M.T}" width="${W - M.L - M.R}" height="${H - M.T - M.Bt}"/></clipPath></defs>`;
  g += `<rect x="${M.L}" y="${M.T}" width="${W - M.L - M.R}" height="${H - M.T - M.Bt}" style="fill:var(--paper);stroke:var(--line)"/>`;
  xt.filter(x => x >= B.X0 && x <= B.X1).forEach(x => g += `<line x1="${M.PX(x)}" y1="${M.T}" x2="${M.PX(x)}" y2="${H - M.Bt}" style="stroke:var(--grid)"/><text x="${M.PX(x)}" y="${H - M.Bt + 14}" text-anchor="middle" style="font:10px var(--f-mono);fill:var(--muted)">${fmt(x, 3)}</text>`);
  yt.filter(y => y >= B.Y0 && y <= B.Y1).forEach(y => g += `<line x1="${M.L}" y1="${M.PY(y)}" x2="${W - M.R}" y2="${M.PY(y)}" style="stroke:var(--grid)"/><text x="${M.L - 4}" y="${M.PY(y) + 3}" text-anchor="end" style="font:10px var(--f-mono);fill:var(--muted)">${fmt(y, 3)}</text>`);
  if (B.X0 < 0 && B.X1 > 0) g += `<line x1="${M.PX(0)}" y1="${M.T}" x2="${M.PX(0)}" y2="${H - M.Bt}" style="stroke:var(--muted)"/>`;
  if (B.Y0 < 0 && B.Y1 > 0) g += `<line x1="${M.L}" y1="${M.PY(0)}" x2="${W - M.R}" y2="${M.PY(0)}" style="stroke:var(--muted)"/>`;
  return g; }
// sampled polyline(s) of y = f(x) between x = a and x = b, broken where the curve leaves the box or jumps
function dzPoly(f, a, b, B, M, N = 360){ const out = []; let cur = [], py = null; const span = B.Y1 - B.Y0;
  for (let i = 0; i <= N; i++){ const x = a + (b - a) * i / N, y = f(x), ok = isFinite(y) && y > B.Y0 - span && y < B.Y1 + span && (py == null || Math.abs(y - py) < span * 0.9);
    if (ok) cur.push(`${M.PX(x).toFixed(1)},${M.PY(y).toFixed(1)}`); else { if (cur.length > 1) out.push(cur); cur = isFinite(y) && y > B.Y0 - span && y < B.Y1 + span ? [`${M.PX(x).toFixed(1)},${M.PY(y).toFixed(1)}`] : []; }
    py = isFinite(y) ? y : null; }
  if (cur.length > 1) out.push(cur); return out.map(c => 'M' + c.join('L')).join(''); }
function dzParPoly(P, a, b, M, N = 360){ const pts = []; for (let i = 0; i <= N; i++){ const s = a + (b - a) * i / N, x = P[0](s), y = P[1](s); if (isFinite(x) && isFinite(y)) pts.push(`${M.PX(x).toFixed(1)},${M.PY(y).toFixed(1)}`); } return pts.length > 1 ? 'M' + pts.join('L') : ''; }
// marching squares for F(x, y) = 0 (cached in the scene)
function dzImp(F, B, nx = 110, ny = 80){ const segs = [], dx = (B.X1 - B.X0) / nx, dy = (B.Y1 - B.Y0) / ny, v = [];
  for (let j = 0; j <= ny; j++){ v.push([]); for (let i = 0; i <= nx; i++) v[j].push(F(B.X0 + i * dx, B.Y0 + j * dy)); }
  const ip = (x1, y1, f1, x2, y2, f2) => { const s = f1 / (f1 - f2); return [x1 + (x2 - x1) * s, y1 + (y2 - y1) * s]; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const x = B.X0 + i * dx, y = B.Y0 + j * dy, c = [[x, y, v[j][i]], [x + dx, y, v[j][i + 1]], [x + dx, y + dy, v[j + 1][i + 1]], [x, y + dy, v[j + 1][i]]];
    if (c.some(p => !isFinite(p[2]))) continue; const P = [];
    for (let e = 0; e < 4; e++){ const p = c[e], q2 = c[(e + 1) % 4]; if ((p[2] < 0) !== (q2[2] < 0)) P.push(ip(p[0], p[1], p[2], q2[0], q2[1], q2[2])); }
    if (P.length >= 2){ const big = Math.max(...c.map(p => Math.abs(p[2]))); if (big > 1e6) continue; segs.push([P[0], P[1]]); if (P.length === 4) segs.push([P[2], P[3]]); } }
  return segs; }
function dzLine(x0, y0, m, B, M, len, st){ const sx = (B.X1 - B.X0) * len, sy = (B.Y1 - B.Y0);
  if (!isFinite(m) || Math.abs(m) > 1e6) return `<line x1="${M.PX(x0)}" y1="${M.PY(y0 - sy)}" x2="${M.PX(x0)}" y2="${M.PY(y0 + sy)}" style="${st}" clip-path="url(#dzc-cur)"/>`;
  const ux = 1 / Math.hypot(1, m * (B.X1 - B.X0) / (B.Y1 - B.Y0)), d = sx * ux;
  return `<line x1="${M.PX(x0 - d)}" y1="${M.PY(y0 - m * d)}" x2="${M.PX(x0 + d)}" y2="${M.PY(y0 + m * d)}" style="${st}"/>`; }
const dzLineEq = ([A, Bc, Cc], B, M) => { const P = Math.abs(Bc) > 1e-12 ? [[B.X0, -(A * B.X0 + Cc) / Bc], [B.X1, -(A * B.X1 + Cc) / Bc]] : [[-Cc / A, B.Y0], [-Cc / A, B.Y1]];
  return `<line x1="${M.PX(P[0][0])}" y1="${M.PY(P[0][1])}" x2="${M.PX(P[1][0])}" y2="${M.PY(P[1][1])}" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:7 5"/>`; };

/* ---------- scene 1: a curve, a moving point and its tangent (also y″, MC, critical points, optimum) ---------- */
function dzPlot(sc, t, k){ const W = 440, H = 280, B = dzBox(sc), M = dzMap(B, W, H), mode = sc.mode || 'plot', res = {};
  const draw = mode === 'mono' || mode === 'ext' ? 1 : useg(t, 0, 0.35), mv = useg(t, 0.35, 0.85), fin = t >= 0.85;
  let g = dzAxes(B, M, W, H, k), top = '', side = [];
  const ink = (d, st) => d ? `<path d="${d}" style="fill:none;${st}"/>` : '';
  const curveSt = mode === 'mono' || mode === 'ext' ? 'stroke:var(--muted);stroke-width:2;opacity:.55' : 'stroke:var(--a1);stroke-width:2.6';
  if (sc.f) g += ink(dzPoly(sc.f, B.X0, ulerp(B.X0, B.X1, draw), B, M), curveSt);
  (sc.g || []).forEach((f2, u) => g += ink(dzPoly(f2, B.X0, ulerp(B.X0, B.X1, draw), B, M), `stroke:var(--a${u + 2});stroke-width:2;stroke-dasharray:6 4`));
  if (sc.par) g += ink(dzParPoly(sc.par, sc.tr[0], ulerp(sc.tr[0], sc.tr[1], draw), M), curveSt);
  if (sc.F){ sc._imp = sc._imp || dzFs(sc.F).map(F => dzImp(F, B)); const lim = ulerp(B.X0, B.X1, draw);
    sc._imp.forEach((segs, u) => { g += `<path d="${segs.filter(s => (s[0][0] + s[1][0]) / 2 <= lim).map(s => `M${M.PX(s[0][0]).toFixed(1)},${M.PY(s[0][1]).toFixed(1)}L${M.PX(s[1][0]).toFixed(1)},${M.PY(s[1][1]).toFixed(1)}`).join('')}" style="fill:none;stroke:var(--a${u + 1});stroke-width:2.4;${u ? 'stroke-dasharray:6 4' : ''}"/>`; }); }
  (sc.lines || []).forEach(L => { if (t >= 0.35) g += dzLineEq(L, B, M); });
  (sc.marks || []).forEach(([x, y, lb]) => { if (t >= 0.35) g += `<circle cx="${M.PX(x)}" cy="${M.PY(y)}" r="4.5" style="fill:var(--ink)"/>` + uTxt(M.PX(x) + 7, M.PY(y) - 7, lb, 'font-size:10px', 'start'); });
  const dot = (x, y, c = 'var(--accent)') => `<circle cx="${M.PX(x)}" cy="${M.PY(y)}" r="5.5" style="fill:${c};stroke:var(--paper);stroke-width:2"/>`;
  const lab = (x, y, s, c = 'var(--accent)') => uTxt(M.PX(x) > W - 150 ? M.PX(x) - 9 : M.PX(x) + 9, M.PY(y) < 40 ? M.PY(y) + 18 : M.PY(y) - 9, s, `fill:${c}`, M.PX(x) > W - 150 ? 'end' : 'start');
  if (mode === 'tan' || mode === 'sec' || mode === 'marg' || mode === 'plot'){
    const P = []; // points [x, y, slope]
    if (sc.f) (sc.xs || []).forEach((x0, u) => { const xa = u ? x0 : ulerp(sc.from != null ? sc.from : ulerp(B.X0, B.X1, 0.08), x0, mv); P.push([xa, sc.f(xa), dzD(sc.f, xa), u]); });
    if (sc.par) (sc.ts || []).forEach((t0, u) => { const ta = u ? t0 : ulerp(sc.tr[0] + (sc.tr[1] - sc.tr[0]) * 0.08, t0, mv); P.push([sc.par[0](ta), sc.par[1](ta), dzParSlope(sc.par, ta), u, ta]); });
    if (sc.F) (sc.pts || []).forEach(([x0, y0], u) => { const m = dzImpSlope(dzFs(sc.F)[0], x0, y0); P.push([x0, y0, Math.tan(ulerp(0, Math.atan(m), mv)), u, null, m]); });
    if (t >= 0.35) P.forEach(([x, y, m, u]) => { if (u && !fin) return;
      if (mode !== 'plot') g += dzLine(x, y, m, B, M, 0.28, 'stroke:var(--a3);stroke-width:2.4');
      if (sc.nrm && fin && Math.abs(m) > 1e-12) g += dzLine(x, y, -1 / m, B, M, 0.2, 'stroke:var(--a2);stroke-width:2;stroke-dasharray:5 4');
      if (sc.chord && fin){ const xa = x - 1, ya = sc.f(xa); g += `<line x1="${M.PX(xa)}" y1="${M.PY(ya)}" x2="${M.PX(x)}" y2="${M.PY(y)}" style="stroke:var(--a2);stroke-width:3"/>${dot(xa, ya, 'var(--a2)')}`; }
      g += dot(x, y); });
    if (t >= 0.35 && P.length){ const [x, y, m] = P[0], m0 = P[0][5] != null ? P[0][5] : m; const live = sc.par ? `t = ${dzNum(P[0][4] != null ? P[0][4] : sc.ts[0])}: ` : '';
      top = lab(x, y, mode === 'plot' ? `(${dzNum(x)}, ${dzNum(y)})` : `slope ${dzNum(fin ? m0 : m)}`);
      side.push(`${live}point (${dzNum(x)}, ${dzNum(y)})${mode === 'plot' ? '' : `, tangent slope dy/dx = ${dzNum(fin ? m0 : m)}`}`);
      if (mode === 'sec'){ const y2 = dzD2(sc.f, x); side.push(`y″ here = ${dzNum(y2)}: the slope is ${y2 > 1e-9 ? 'increasing (curve bends up)' : y2 < -1e-9 ? 'decreasing (curve bends down)' : 'not changing'}`); if (fin) res.y2 = dzD2(sc.f, sc.xs[0]); }
      if (sc.chord && fin){ const c = sc.f(x) - sc.f(x - 1); side.push(`Chord from x = ${dzNum(x - 1)} to ${dzNum(x)}: C(${dzNum(x)}) − C(${dzNum(x - 1)}) = ${dzNum(c)} (exact cost of that unit); tangent slope = ${dzNum(m)}`); res.chord = c; }
      if (fin) res.m = m0;
      if (sc.rate && fin){ res.rate = m0 * sc.rate; side.push(`dC/dt = C′(x) × dx/dt = ${dzNum(m0)} × ${dzNum(sc.rate)} = ${dzNum(res.rate)}`); }
      if (P.length > 1 && fin) side.push(`Other point${P.length > 2 ? 's' : ''}: ${P.slice(1).map(p => `(${dzNum(p[0])}, ${dzNum(p[1])}) slope ${dzNum(p[2])}`).join('; ')}`); }
  }
  if (mode === 'mono' || mode === 'ext' || mode === 'abs'){ const lo = mode === 'abs' ? sc.a : B.X0, hi = mode === 'abs' ? sc.b : B.X1, sw = ulerp(lo, hi, useg(t, 0.05, 0.9));
    const cr = sc._cr || (sc._cr = sc.crit || dzCrit(sc.f, lo, hi)); res.c = cr[0]; res.crit = cr;
    if (mode === 'abs'){ g += `<rect x="${M.PX(lo)}" y="${M.T}" width="${M.PX(hi) - M.PX(lo)}" height="${H - M.T - M.Bt}" style="fill:color-mix(in srgb,var(--a2) 12%,transparent)"/>`;
      g += ink(dzPoly(sc.f, lo, sw, B, M), 'stroke:var(--a1);stroke-width:3'); }
    else { const cuts = [lo, ...cr.filter(c => c < sw), sw]; for (let i = 0; i + 1 < cuts.length; i++){ const a = cuts[i], b = cuts[i + 1], s = dzD(sc.f, (a + b) / 2);
      g += ink(dzPoly(sc.f, a, b, B, M, 120), `stroke:${s > 0 ? 'var(--pos)' : 'var(--neg)'};stroke-width:3.4`);
      const y = H - M.Bt - 4; g += `<line x1="${M.PX(a)}" y1="${y}" x2="${M.PX(b)}" y2="${y}" style="stroke:${s > 0 ? 'var(--pos)' : 'var(--neg)'};stroke-width:6"/>` + (M.PX(b) - M.PX(a) > 22 ? uTxt((M.PX(a) + M.PX(b)) / 2, y - 6, s > 0 ? 'f′ +' : 'f′ −', `fill:${s > 0 ? 'var(--pos)' : 'var(--neg)'};font-size:10px`) : ''); } }
    if (t > 0 && t < 1) g += `<line x1="${M.PX(sw)}" y1="${M.T}" x2="${M.PX(sw)}" y2="${H - M.Bt}" style="stroke:var(--accent);stroke-dasharray:4 3"/>` + (isFinite(sc.f(sw)) ? dot(sw, sc.f(sw)) : '');
    cr.filter(c => c <= sw).forEach(c => { const y = sc.f(c), l = dzD(sc.f, c - 1e-3 * (hi - lo)), r = dzD(sc.f, c + 1e-3 * (hi - lo)), kind = l > 0 && r < 0 ? 'max' : l < 0 && r > 0 ? 'min' : 'neither';
      g += dot(c, y, kind === 'max' ? 'var(--pos)' : kind === 'min' ? 'var(--neg)' : 'var(--a3)') + (mode === 'ext' ? lab(c, y, `local ${kind}`, 'var(--ink)') : ''); });
    side.push(mode === 'mono' ? 'Green: f′ > 0, the curve rises. Red: f′ &lt; 0, it falls. The sweep marks the critical points (f′ = 0 or f′ does not exist).' : mode === 'ext' ? 'At a critical point: f′ changes + → − (local max) or − → + (local min); no change = neither.' : `Closed interval [${dzNum(lo)}, ${dzNum(hi)}]: compare f at the critical points AND at both ends.`);
    if (cr.length) side.push(`Critical points: x = ${cr.map(dzNum).join(', ')}`);
    if (mode === 'abs'){ const cand = [lo, ...cr, hi].filter(x => isFinite(sc.f(x))), vals = cand.map(sc.f), mxv = Math.max(...vals), mnv = Math.min(...vals); res.max = mxv; res.min = mnv;
      if (t >= 0.9){ side.push(cand.map((x, u) => `f(${dzNum(x)}) = ${dzNum(vals[u])}`).join('; '));
        if (sc.open) side.push('<b>Open interval: the end values are never reached — no absolute max or min.</b>');
        else { cand.forEach((x, u) => { if (vals[u] === mxv) g += dot(x, vals[u], 'var(--pos)') + lab(x, vals[u], 'abs max', 'var(--pos)'); if (vals[u] === mnv) g += dot(x, vals[u], 'var(--neg)') + lab(x, vals[u], 'abs min', 'var(--neg)'); }); } } } }
  if (mode === 'opt'){ const xb = sc._xb != null ? sc._xb : (sc._xb = dzBest(sc.f, sc.x[0], sc.x[1], sc.goal)), x = ulerp(sc.from != null ? sc.from : ulerp(sc.x[0], sc.x[1], 0.05), xb, mv), y = sc.f(x);
    res.x = xb; res.v = sc.f(xb);
    if (t >= 0.35){ g += dzLine(x, y, dzD(sc.f, x), B, M, 0.2, 'stroke:var(--a3);stroke-width:2.2') + dot(x, y); top = lab(x, y, `${sc.xn || 'x'} = ${dzNum(x)}`); }
    side.push(`${sc.goal === 'min' ? 'Walk downhill' : 'Climb'} along the curve: the slope shrinks to 0 at the ${sc.goal === 'min' ? 'lowest' : 'highest'} point`);
    if (t >= 0.35) side.push(`${sc.xn || 'x'} = ${dzNum(x)}: ${sc.yn || 'value'} = ${dzNum(y)}, slope = ${dzSl(dzD(sc.f, x))}`);
    if (fin) side.push(`Slope 0 at ${sc.xn || 'x'} = ${dzNum(xb)} and the second derivative is ${dzD2(sc.f, xb) < 0 ? 'negative: a maximum' : 'positive: a minimum'}`); }
  $('#sv-' + k).innerHTML = uSvg(W, H, `${g.replace(/dzc-cur/g, 'dzc-' + k)}${top}`, 'graph of the function');
  $('#sp-' + k).innerHTML = uLines([sc.note || '', ...side, t >= 1 ? `<b>${uStrip(sc.end || '').replace(/^Answer:\s*/, 'Answer: ')}</b>` : '']);
  $('#sc-' + k).dataset.res = JSON.stringify(res);
}
/* ---------- scene 2: related rates — the shape changes and the rate is read at the instant asked ---------- */
function dzRate(sc, t, k){ const W = 420, H = 250, s = useg(t, 0, 0.9), P = Math.PI; let g = '', live = '', val, lines = [];
  if (sc.pic === 'ball'){ const r = ulerp(sc.r * 0.45, sc.r, s), R = 26 + 74 * r / sc.r;
    if (sc.core) g += `<circle cx="150" cy="125" r="${R}" style="fill:color-mix(in srgb,var(--a2) 22%,transparent);stroke:var(--a2);stroke-width:2"/><circle cx="150" cy="125" r="${74 * sc.core / sc.r}" style="fill:var(--muted)"/>`;
    else g += `<circle cx="150" cy="125" r="${R}" style="fill:color-mix(in srgb,var(--a1) 22%,transparent);stroke:var(--a1);stroke-width:2.5"/>`;
    g += `<line x1="150" y1="125" x2="${150 + R}" y2="125" style="stroke:var(--ink);stroke-width:2"/>${uTxt(150 + R / 2, 117, `r = ${dzNum(r)}`)}`;
    const ask = sc.ask; val = ask === 'A' ? 2 * P * sc.r * sc.d : ask === 'V' ? 4 * P * sc.r ** 2 * sc.d : ask === 'R' ? sc.d / (4 * P * sc.r ** 2) : ask === 'Sr' ? 8 * P * sc.r : ask === 'VS' ? sc.r / 2 : 2 * P;
    live = ask === 'A' ? `A = πr² = ${dzNum(P * r * r)}` : ask === 'Cr' ? `C = 2πr = ${dzNum(2 * P * r)}` : ask === 'Sr' ? `S = 4πr² = ${dzNum(4 * P * r * r)}` : `V = (4/3)πr³ = ${dzNum(4 / 3 * P * r ** 3)}`;
    lines = [ask === 'A' ? 'A = πr² ⇒ dA/dt = 2πr · dr/dt' : ask === 'V' ? 'V = (4/3)πr³ ⇒ dV/dt = 4πr² · dr/dt' : ask === 'R' ? 'dV/dt = 4πr² · dr/dt ⇒ dr/dt = (dV/dt) ÷ 4πr²' : ask === 'Sr' ? 'S = 4πr² ⇒ dS/dr = 8πr' : ask === 'VS' ? 'dV/dS = (dV/dr) ÷ (dS/dr) = 4πr² ÷ 8πr = r/2' : 'C = 2πr ⇒ dC/dr = 2π (the same for every r)']; }
  if (sc.pic === 'cube'){ const x = ulerp(sc.x * 0.45, sc.x, s), a = 40 + 90 * x / sc.x, o = a * 0.35, X = 150 - a / 2, Y = 160 - a / 2;
    g += `<polygon points="${X},${Y} ${X + o},${Y - o} ${X + a + o},${Y - o} ${X + a},${Y}" style="fill:color-mix(in srgb,var(--a1) 35%,var(--paper));stroke:var(--a1)"/><polygon points="${X + a},${Y} ${X + a + o},${Y - o} ${X + a + o},${Y + a - o} ${X + a},${Y + a}" style="fill:color-mix(in srgb,var(--a1) 55%,var(--paper));stroke:var(--a1)"/><rect x="${X}" y="${Y}" width="${a}" height="${a}" style="fill:color-mix(in srgb,var(--a1) 20%,var(--paper));stroke:var(--a1);stroke-width:2"/>${uTxt(X + a / 2, Y + a + 16, `x = ${dzNum(x)}`)}`;
    val = sc.ask === 'L' ? 8 * sc.x : 3 * sc.x ** 2 * sc.d; live = sc.ask === 'L' ? `lateral area 4x² = ${dzNum(4 * x * x)}` : `V = x³ = ${dzNum(x ** 3)}`;
    lines = [sc.ask === 'L' ? 'Lateral surface (4 faces) = 4x² ⇒ d/dx = 8x' : 'V = x³ ⇒ dV/dt = 3x² · dx/dt']; }
  if (sc.pic === 'cyl'){ const h = ulerp(0.1, 1, s), top = 40, bot = 210, lv = bot - (bot - top) * 0.8 * h;
    g += `<rect x="90" y="${lv}" width="120" height="${bot - lv}" style="fill:color-mix(in srgb,var(--a2) 45%,transparent)"/><ellipse cx="150" cy="${lv}" rx="60" ry="10" style="fill:color-mix(in srgb,var(--a2) 60%,var(--paper));stroke:var(--a2)"/><path d="M90 ${top} L90 ${bot} A60 10 0 0 0 210 ${bot} L210 ${top}" style="fill:none;stroke:var(--ink);stroke-width:2"/><ellipse cx="150" cy="${top}" rx="60" ry="10" style="fill:none;stroke:var(--ink)"/>${uTxt(150, bot + 22, `r = ${sc.r} m`)}`;
    val = sc.dV / (P * sc.r ** 2); live = `oil pours in at ${dzNum(sc.dV)} m³/min`; lines = ['V = πr²h with r fixed ⇒ dV/dt = πr² · dh/dt', 'dh/dt = (dV/dt) ÷ πr²']; }
  if (sc.pic === 'cone'){ const sh = ulerp(0.5, 1, s), r = 70 * sh, h = sc.ask === 'coneS' ? 150 * ulerp(1.25, 1, s) : 140 * sh;
    g += `<path d="M${150 - r} 200 L150 ${200 - h} L${150 + r} 200 Z" style="fill:color-mix(in srgb,var(--a3) 30%,transparent);stroke:var(--a3);stroke-width:2"/><ellipse cx="150" cy="200" rx="${r}" ry="${r * 0.2}" style="fill:none;stroke:var(--a3)"/><line x1="150" y1="200" x2="${150 + r}" y2="200" style="stroke:var(--ink);stroke-width:2"/><line x1="150" y1="200" x2="150" y2="${200 - h}" style="stroke:var(--ink);stroke-dasharray:4 3"/>${uTxt(150 + r / 2, 218, 'r')}${uTxt(158, 200 - h / 2, 'h', '', 'start')}`;
    if (sc.ask === 'coneR'){ val = sc.dV / (2 * sc.base); lines = ['h = 2r ⇒ V = (1/3)πr²(2r) = (2/3)πr³', 'dV/dt = 2πr² · dr/dt = 2 × (base area) × dr/dt']; live = 'height = diameter all the time'; }
    else { const l = Math.hypot(sc.r, sc.h), dl = (sc.r * sc.dr + sc.h * sc.dh) / l; val = P * (l * sc.dr + sc.r * dl); lines = [`l = √(r² + h²) = ${dzNum(l)}; dl/dt = (r·dr/dt + h·dh/dt)/l = ${dzNum(dl)}`, 'S = πrl ⇒ dS/dt = π(l·dr/dt + r·dl/dt)']; live = `r grows at ${sc.dr}, h changes at ${sc.dh}`; } }
  if (sc.pic === 'ladder'){ const x = ulerp(sc.x * 0.4, sc.x, s), y = Math.sqrt(sc.L ** 2 - x ** 2), S = 190 / sc.L, wx = 60, gy = 220;
    g += `<line x1="${wx}" y1="20" x2="${wx}" y2="${gy}" style="stroke:var(--ink);stroke-width:4"/><line x1="${wx}" y1="${gy}" x2="400" y2="${gy}" style="stroke:var(--ink);stroke-width:3"/><line x1="${wx + x * S}" y1="${gy}" x2="${wx}" y2="${gy - y * S}" style="stroke:var(--a1);stroke-width:6;stroke-linecap:round"/>`;
    g += uTxt(wx + x * S / 2, gy + 16, `x = ${dzNum(x)}`) + uTxt(wx + 8, gy - y * S / 2, `y = ${dzNum(y)}`, '', 'start') + `<path d="M${wx + x * S + 6} ${gy - 8} l26 0" style="stroke:var(--accent);stroke-width:2.5" marker-end="url(#dzar-${k})"/><path d="M${wx - 10} ${gy - y * S} l0 24" style="stroke:var(--neg);stroke-width:2.5" marker-end="url(#dzar-${k})"/>`;
    val = sc.x * sc.d / Math.sqrt(sc.L ** 2 - sc.x ** 2); live = `top falls at (x/y)·dx/dt = ${dzNum(x * sc.d / y)}`; lines = [`x² + y² = ${sc.L}² ⇒ 2x·dx/dt + 2y·dy/dt = 0`, 'dy/dt = −(x/y)·dx/dt: the top moves DOWN']; }
  if (sc.pic === 'shadow'){ const x0 = sc.dir < 0 ? 12 : 3, x1 = sc.dir < 0 ? 4 : 11, S = 330 / (Math.max(x0, x1) * sc.H / (sc.H - sc.h)), V = Math.min(S, 165 / sc.H), gy = 205, lx = 390, x = ulerp(x0, x1, s), sl = sc.h * x / (sc.H - sc.h), px = lx - x * S;
    g += `<line x1="10" y1="${gy}" x2="410" y2="${gy}" style="stroke:var(--ink);stroke-width:2"/><line x1="${lx}" y1="${gy}" x2="${lx}" y2="${gy - sc.H * V}" style="stroke:var(--ink);stroke-width:4"/><circle cx="${lx}" cy="${gy - sc.H * V}" r="7" style="fill:var(--a3)"/>`;
    g += `<line x1="${lx}" y1="${gy - sc.H * V}" x2="${px - sl * S}" y2="${gy}" style="stroke:var(--a3);stroke-dasharray:5 4"/><line x1="${px}" y1="${gy}" x2="${px}" y2="${gy - sc.h * V}" style="stroke:var(--a1);stroke-width:5;stroke-linecap:round"/><line x1="${px - sl * S}" y1="${gy - 2}" x2="${px}" y2="${gy - 2}" style="stroke:var(--muted);stroke-width:6;opacity:.7"/>`;
    g += uTxt(px - sl * S / 2, gy + 16, `shadow ${dzNum(sl)}`) + uTxt(px + (lx - px) / 2, gy + 32, `${dzNum(x)} m from the lamp`, 'font-size:10px;fill:var(--muted)') + uTxt(lx - 6, gy - sc.H * V - 12, `lamp ${sc.H} m`, 'font-size:10px', 'end');
    val = sc.h * sc.v / (sc.H - sc.h); live = `shadow = ${sc.h}x/(${sc.H} − ${sc.h}) = ${dzNum(sl)}`; lines = [`Similar triangles: ${sc.H}/${sc.h} = (x + s)/s ⇒ s = ${sc.h}x/${sc.H - sc.h}`, `ds/dt = (${sc.h}/${sc.H - sc.h}) × dx/dt — the same at every distance`]; }
  g = `<defs><marker id="dzar-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker></defs>` + g;
  $('#sv-' + k).innerHTML = uSvg(W, H, g, 'the changing shape');
  $('#sp-' + k).innerHTML = uLines([sc.note || 'Everything changes with time t: differentiate the formula that links the quantities, then put in the values at the instant asked.', ...lines, t > 0 ? `Now: ${live}` : '', t >= 1 ? `At the instant asked the rate is <b>${dzNum(val)}</b>` : '', t >= 1 ? `<b>${uStrip(sc.end || '')}</b>` : '']);
  $('#sc-' + k).dataset.res = JSON.stringify({rate:val});
}
/* ---------- scene 3: the working, one step per frame (identities, "type the expression", case-study options) ---------- */
function dzFrames(sc, t, k){ const F = sc.frames, n = F.length, i = Math.max(0, Math.min(n - 1, Math.floor(t * n - 1e-9))), live = t > 0 ? i : 0;
  const bar = `<div style="display:flex;gap:4px;margin:6px 0">${F.map((_, u) => `<i style="flex:1;height:6px;border-radius:3px;background:${u <= live && t > 0 ? 'var(--accent)' : 'var(--line)'}"></i>`).join('')}</div>`;
  $('#sv-' + k).innerHTML = `<div class="outw" style="font-size:16px;line-height:1.6;padding:6px 4px"><div class="lbl">${t > 0 ? `Step ${live + 1} of ${n}` : 'Press Play'}</div>${bar}<div>${t > 0 ? F[live] : uShort(sc.q, 140)}</div></div>`;
  $('#sp-' + k).innerHTML = uLines(F.slice(0, t > 0 ? live + 1 : 0).map(f => uShort(f, 80)));
  $('#sc-' + k).dataset.res = '{}'; }
const dzScene = (sc, t, k) => (sc.kind === 'rate' ? dzRate : sc.kind === 'frames' ? dzFrames : dzPlot)(sc, t, k);

/* ---------- scene data for the book's own examples (the curves, points and shapes in each question) ---------- */
const cb = Math.cbrt, lg = Math.log, ex = Math.exp, rt = Math.sqrt;
const DZSC = {
 i0:{mode:'tan', f:x => -3 * x * x / (1 + x), x:[-0.7, 3], xs:[1], note:'Solved for y: y = −3x²/(1 + x)'},
 e2:{mode:'tan', F:(x, y) => x ** 3 + y ** 3 - x * y, x:[-1.2, 1.4], y:[-1.2, 1.2], pts:[[0.5, 0.5]], note:'x³ + y³ = xy, tangent at (1/2, 1/2)'},
 x1a:{mode:'tan', F:(x, y) => x ** 3 + y ** 3 - 3 * x * y, x:[-2.5, 2.5], y:[-2.5, 2.5], pts:[[1.5, 1.5]], note:'Drawn for a = 1: x³ + y³ = 3xy'},
 x1b:{mode:'tan', F:(x, y) => x * y - 1, x:[0.2, 4], y:[0.2, 4], pts:[[1, 1]], note:'eˣʸ − axy = a forces xy = constant; drawn for xy = 1, where −y/x = −1'},
 x1d:{mode:'tan', F:(x, y) => cb(x) + cb(y) - 1, x:[-0.15, 1.15], y:[-0.15, 1.15], pts:[[0.125, 0.125]], note:'Drawn for a = 1: x^(1/3) + y^(1/3) = 1'},
 x5:{mode:'tan', f:x => -x / (1 + x), x:[-0.7, 3], xs:[1], note:'The relation reduces to y = −x/(1 + x); slope −1/(1 + x)²'},
 p4:{mode:'tan', par:[s => s * s, s => 2 * s], tr:[-2, 2], ts:[1], note:'Drawn for a = 1: x = t², y = 2t'},
 p5:{mode:'tan', par:[s => (1 - s) / (1 + s), s => 2 * s ** 3], tr:[0, 1.6], ts:[1], key:'m'},
 x2a:{mode:'tan', par:[s => s, s => 1 / s], tr:[0.3, 3], ts:[1], note:'Drawn for a = 1'},
 x2b:{mode:'tan', par:[s => s * lg(s), s => lg(s) / s], tr:[0.6, 4], ts:[2]},
 x2c:{mode:'tan', par:[s => 2 * (1 - s * s) / (1 + s * s), s => 2 * s / (1 + s * s)], tr:[-6, 6], ts:[0.5], note:'Drawn for a = 2, b = 1 (an ellipse)'},
 s8a:{mode:'sec', f:x => x, x:[-3, 3], xs:[1], key:'y2'},
 s8b:{mode:'sec', f:x => lg(x), x:[0.2, 4], xs:[1]},
 s8c:{mode:'sec', f:x => rt(x * x - 1), x:[1.001, 4], xs:[2]},
 s9:{mode:'tan', par:[s => s * s / (1 + s), s => s / (1 + s)], tr:[0.2, 3], ts:[1]},
 x4a:{mode:'sec', f:x => x * lg(x), x:[0.05, 3], xs:[1]},
 x4b:{mode:'sec', f:x => x * x * ex(x), x:[-4, 1], xs:[0]},
 x4c:{mode:'sec', f:x => lg(lg(x)), x:[1.3, 8], xs:[Math.E]},
 x4d:{mode:'sec', f:x => 3 * ex(2 * x) + 2 * ex(3 * x), x:[-2, 0.6], xs:[0]},
 x7:{mode:'sec', f:x => lg(x + rt(1 + x * x)), x:[-3, 3], xs:[1], note:'Drawn for a = 1'},
 x8:{mode:'sec', f:x => (x + rt(x * x + 1)) ** 2, x:[-2, 1.5], xs:[0], note:'Drawn for p = 2'},
 l6a:{mode:'tan', f:x => x ** x, x:[0.05, 2.2], xs:[1]},
 x3a:{mode:'tan', F:(x, y) => y * lg(x) - x * lg(y), x:[0.5, 6], y:[0.5, 6], pts:[[2, 4]], note:'xʸ = yˣ: the line y = x and a second branch through (2, 4)'},
 x3b:{mode:'tan', f:x => x / (1 + lg(x)), x:[0.45, 6], xs:[Math.E], note:'xʸ = e^(x − y) gives y = x/(1 + log x)'},
 x3d:{mode:'tan', f:x => x ** lg(x), x:[0.3, 3], xs:[2]},
 r11:{kind:'rate', pic:'ball', r:2, ask:'Sr', key:'rate'}, r12:{kind:'rate', pic:'ball', r:5, ask:'VS', key:'rate'}, r13:{kind:'rate', pic:'cyl', r:0.5, dV:0.25 * Math.PI, key:'rate'},
 r14:{kind:'rate', pic:'shadow', H:5, h:1, v:0.5, dir:-1, key:'rate'}, y1:{kind:'rate', pic:'ball', r:3, ask:'Cr', key:'rate'}, y2:{kind:'rate', pic:'cube', x:4, ask:'L', key:'rate'},
 y4:{kind:'rate', pic:'cone', ask:'coneR', dV:40, base:10000, key:'rate', note:'1 m² = 10,000 cm² of base area'}, y6:{kind:'rate', pic:'cone', ask:'coneS', r:7, h:24, dr:3, dh:-4, key:'rate'},
 y7:{kind:'rate', pic:'ladder', L:10, x:6, d:2, key:'rate'}, y8:{kind:'rate', pic:'ball', r:15, core:10, d:50, ask:'R', key:'rate', note:'Ball radius 10 cm + ice 5 cm: outer radius 15 cm'},
 m10a:{f:x => x * x - 2 * x + 15000, x:[0, 150], xs:[100]}, m10b:{f:x => 5 * x - x * x, x:[0, 5], xs:[2.5]}, m15a:{f:x => x * x + 30 * x + 1500, x:[0, 60], xs:[20]},
 m15b:{mode:'marg', f:x => x * x + 30 * x + 1500, x:[0, 40], xs:[20], key:'m'}, m16a:{f:x => 30 * x - 2 * x * x, x:[0, 15], xs:[7.5]},
 m16b:{mode:'marg', f:x => 30 * x - 2 * x * x, x:[0, 15], xs:[5], key:'m'}, y9a:{f:x => x * x + 2 * x + 5000, x:[0, 60], xs:[30]},
 y9b:{mode:'marg', f:x => x * x + 2 * x + 5000, x:[0, 40], xs:[21], chord:true, key:'chord'}, y9c:{mode:'marg', f:x => x * x + 2 * x + 5000, x:[0, 80], xs:[50], key:'m'},
 y10a:{f:x => 11 - x / 200, x:[0, 2200], xs:[1400], marks:[[1800, 2, '(1800, 2)']]}, y10b:{f:x => 11 * x - x * x / 200, x:[0, 2200], xs:[1100]}, y10c:{f:x => 11 - x / 100, x:[0, 1100], xs:[500], g:[x => 11 * x - x * x / 200]},
 c2b:{f:x => 38 * x + 25000, x:[100, 300], xs:[200]}, c2c:{f:x => 5000 * x - 10 * x * x, x:[0, 500], xs:[250]}, c2d:{f:x => 5000 - 20 * x, x:[0, 250], xs:[100]}, c2e:{f:x => -10 * x * x + 4962 * x - 25000, x:[0, 500], xs:[248.1]},
 i25:{mode:'mono', f:x => x * x, x:[-3, 3]}, il2:{mode:'mono', f:x => (x - 1) ** 2 + 2, x:[-2, 4], key:'c'}, il3:{mode:'mono', f:x => x ** 3 - 1.5 * x * x - 18 * x + 1, x:[-5, 6]},
 i26a:{mode:'mono', f:x => 12 * cb(x) ** 4 - 6 * cb(x), x:[-1, 1], crit:[0, 0.125]}, i26b:{mode:'mono', f:x => x ** 4 / 4 - 2 * x ** 3 + 5.5 * x * x - 6 * x, x:[-0.3, 4]},
 i27a:{mode:'mono', f:x => x * x, x:[0.001, 3]}, i27b:{mode:'mono', f:x => x * x, x:[-3, -0.001]}, i27c:{mode:'mono', f:x => x * x, x:[-3, 3]}, i27d:{mode:'mono', f:x => cb(x), x:[-3, 3], crit:[0]},
 i28a:{mode:'mono', f:x => x ** 4 / 4 - 2 * x ** 3 + 5.5 * x * x - 6 * x, x:[-0.3, 4]}, i28b:{mode:'mono', f:x => x ** 4 / 4 - 2 * x ** 3 + 5.5 * x * x - 6 * x, x:[-0.3, 4]},
 i29:{mode:'mono', f:x => 2 * (x * x + 4 * x + 6) / (x + 2) ** 2, x:[0, 12], note:'The curve drawn is MC = C′(x) = 2(x² + 4x + 6)/(x + 2)²: it falls all the way'},
 q7:{mode:'mono', f:x => 2 * (x * x + 6 * x + 12) / (x + 3) ** 2, x:[0, 12], note:'The curve drawn is MC = C′(x) = 2(x² + 6x + 12)/(x + 3)²: it falls all the way'},
 q1a:{mode:'mono', f:x => x ** 3 - 6 * x * x + 9 * x - 10, x:[-1, 5]}, q1b:{mode:'mono', f:x => lg(x) / x, x:[0.5, 9], key:'c'}, q1c:{mode:'mono', f:x => 50 * rt(x) - 0.5 * x - 1000, x:[1, 6000], key:'c'},
 q1d:{mode:'mono', f:x => 5 * x * ex(-x / 3), x:[-1, 12], key:'c'}, q2a:{mode:'mono', f:x => x ** 4 - 8 * x ** 3 + 22 * x * x - 24 * x + 1, x:[-0.3, 4]},
 q2b:{mode:'mono', f:x => (x + 2) ** 3 * (x - 3) ** 3, x:[-2.6, 3.6]}, q2c:{mode:'mono', f:x => x * x * ex(x), x:[-5, 1]}, q3:{mode:'mono', f:x => lg(1 + x) + 1 / (1 + x), x:[-0.8, 4]},
 q4:{mode:'mono', f:x => x * x - x + 1, x:[-0.5, 1.5], key:'c'}, q5:{mode:'mono', f:x => 240000 - (x - 500) ** 2, x:[0, 1000]}, q6a:{f:p => p ** 3 / 3 - 2 * p * p + 3 * p, x:[0, 4.5], xs:[2]},
 q6b:{mode:'mono', f:p => p ** 3 / 3 - 2 * p * p + 3 * p, x:[0, 4.5]}, q8:{mode:'mono', f:x => -x * x + 18 * x - 45, x:[0, 18]},
 x30a:{mode:'ext', f:x => Math.abs(x) + 3, x:[-4, 4]}, x30b:{mode:'ext', f:x => 9 * x * x + 12 * x + 2, x:[-2, 1]}, x30c:{mode:'abs', f:x => 2 * x + 5, x:[-3, 5], a:-2, b:4, open:true},
 x31:{mode:'ext', f:x => x ** 4 - 8 * x ** 3 + 22 * x * x - 24 * x + 1, x:[0.2, 3.8]}, x32:{mode:'ext', f:x => 4 / 3 * x ** 3 + 6 * x * x + 8 * x + 7, x:[-3.5, 0.5]},
 x33:{mode:'ext', f:x => x ** 3 - 3 * x * x + 3 * x + 5, x:[-1, 3], key:'c'}, x34:{mode:'abs', f:x => x ** 3 - 1.5 * x * x - 18 * x + 1, x:[-5, 7], a:-4, b:6},
 w1a:{mode:'ext', f:x => x * x - 6 * x + 16, x:[0, 6]}, w1b:{mode:'ext', f:x => lg(x) / x, x:[0.5, 9]}, w1c:{mode:'ext', f:x => (1 - x * x) * ex(x), x:[-5, 1.4]},
 w1d:{mode:'ext', f:x => (x * x - 7 * x + 6) / (x - 10), x:[-6, 30], y:[-30, 60], crit:[4, 16]}, w1e:{mode:'ext', f:x => 2 * x + 1 / (2 * x), x:[-2, 2], y:[-6, 6], crit:[-0.5, 0.5]},
 w4:{mode:'ext', f:x => x ** 3 - 6 * x * x + 12 * x + 50, x:[-1, 5], key:'c'},
 o35:{mode:'opt', goal:'max', f:x => x * (16 - x), x:[0, 16], yn:'product'}, o36:{mode:'opt', goal:'min', f:x => (x + 4) * (180 / x + 5), x:[4, 40], xn:'print width', yn:'page area'},
 o37:{mode:'opt', goal:'min', f:x => x * x + 16000 / x, x:[6, 45], yn:'surface area'}, o38:{mode:'opt', goal:'min', f:x => (x / 4) ** 2 + (40 - x) ** 2 / (4 * Math.PI), x:[0, 40], xn:'square piece', yn:'total area'},
 o39:{mode:'opt', goal:'min', f:x => 300 - 20 * x + x * x, x:[0, 20], key:'x', yn:'MC', note:'The curve drawn is MC = C′(x) = 300 − 20x + x²'}, o40:{mode:'opt', goal:'max', f:x => x * (6000 - 75 * (x - 50)), x:[50, 100], key:'x', yn:'revenue'},
 o41:{mode:'opt', goal:'max', f:x => -9 * x * x + 522 * x - 2500, x:[0, 58], yn:'profit'}, w2:{mode:'opt', goal:'max', f:x => x * x * (16 - x) ** 2, x:[0, 16], yn:'product of squares'},
 w3:{mode:'opt', goal:'max', f:x => x * (10 - x), x:[0, 10], yn:'area', note:'Drawn for P = 20: area = x(P/2 − x)'}, w5:{mode:'opt', goal:'max', f:x => (400 - x) * x - 3500, x:[0, 400], yn:'profit'},
 w6:{mode:'opt', goal:'max', f:n => n * (176 - 0.4 * n), x:[100, 440], key:'x', xn:'passengers', yn:'money'}, w7:{mode:'opt', goal:'max', f:x => -2.25 * x * x + 63 * x - 350, x:[0, 28], yn:'profit'},
 w8:{mode:'opt', goal:'min', f:v => 3 * v / 16 + 300 / v, x:[10, 100], key:'x', xn:'speed', yn:'cost per km'}, c1a:{f:x => 600 - 15 * x, x:[0, 20], xs:[3], marks:[[1, 585, '26 trees'], [2, 570, '27 trees']]},
 c1b:{f:x => (25 + x) * (600 - 15 * x), x:[0, 20], xs:[5]}, c1c:{f:x => 225 - 30 * x, x:[0, 15], xs:[7.5]},
 c1d:{mode:'opt', goal:'max', f:x => (25 + x) * (600 - 15 * x), x:[0, 20], xn:'extra trees', yn:'fruit'}, c1e:{mode:'opt', goal:'max', f:x => (25 + x) * (600 - 15 * x), x:[0, 20], xn:'extra trees', yn:'fruit'},
 t17:{mode:'tan', f:x => x ** 3 - x, x:[-2, 3], xs:[2], nrm:true}, t18:{mode:'tan', F:(x, y) => cb(x) ** 2 + cb(y) ** 2 - 2, x:[-3.2, 3.2], y:[-3.2, 3.2], pts:[[1, 1]], nrm:true},
 t19:{mode:'tan', f:x => ex(x) + x * x + 1, x:[-2, 1.5], xs:[0], nrm:true}, t20:{mode:'tan', f:x => (3 - x * x) / 3, x:[-8, 4], xs:[-6], lines:[[4, -1, -5]], note:'Dashed: y = 4x − 5; the tangent at x = −6 has the same slope 4'},
 t21:{mode:'tan', f:x => (x ** 3 - 1) * (x - 2), x:[-0.6, 2.6], xs:[1, 2]}, t22:{mode:'tan', F:(x, y) => 3 * x * x - y * y - 8, x:[-5, 5], y:[-5, 5], pts:[[2, 2], [2, -2]], marks:[[4 / 3, 0, '(4/3, 0)']]},
 t23:{mode:'tan', F:(x, y) => x * x + y * y - 2, x:[-2.2, 2.6], y:[-2.2, 2.6], pts:[[1, 1]], lines:[[1, 1, -2]], note:'Drawn for n = 2, a = b = 1: the circle x² + y² = 2 touches x + y = 2'},
 t24:{mode:'tan', f:x => 4 * x ** 3 - 2 * x ** 5, x:[-1.6, 1.6], xs:[1, -1, 0], marks:[[0, 0, 'O']]},
 z1a:{mode:'tan', f:x => x ** 3 - x, x:[-2, 2], xs:[1], nrm:true}, z1b:{mode:'tan', f:x => 3 * x * x - 6 * x, x:[-1, 3], xs:[2], nrm:true}, z1c:{mode:'tan', f:x => (x - 1) / (x - 2), x:[3, 14], xs:[10], nrm:true},
 z1d:{mode:'tan', F:(x, y) => cb(x) ** 2 + cb(y) ** 2 - 2, x:[-3.2, 3.2], y:[-3.2, 3.2], pts:[[1, 1]], nrm:true}, z2a:{mode:'tan', f:x => x ** 3 - 3 * x + 5, x:[-3, 3], xs:[2], nrm:true},
 z2b:{mode:'tan', par:[s => s * s, s => 2 * s], tr:[-3, 3], ts:[2], nrm:true, note:'Drawn for a = 1'}, z3:{mode:'tan', f:x => 2 * x ** 3 - 15 * x * x + 36 * x - 21, x:[0.5, 4.5], xs:[2, 3]},
 z4:{mode:'tan', f:x => x ** 3 + 2 * x - 4, x:[-3, 3], xs:[2, -2], lines:[[1, 14, 3]]}, z5:{mode:'tan', f:x => (x - 7) / (x * x - 5 * x + 6), x:[3.5, 12], xs:[7], nrm:true},
 z6:{mode:'tan', f:x => x * x / 4, x:[-3, 5], xs:[2], nrm:true, marks:[[1, 2, '(1, 2)']]}, z7:{mode:'tan', f:x => x * x + 3 * x + 4, x:[-4, 3], xs:[2, -2], marks:[[0, 0, 'O']]},
 z8:{mode:'tan', f:x => ex(-x), x:[-1, 3], xs:[0], lines:[[1, 1, -1]], note:'Drawn for a = b = 1'}, z9:{mode:'tan', F:[(x, y) => x * y - 1, (x, y) => x * x + y * y - 2], x:[-2.2, 2.2], y:[-2.2, 2.2], pts:[[1, 1]], key:'m', note:'Drawn for a = 1'},
 z10:{mode:'tan', F:[(x, y) => x * y - 4, (x, y) => x * x + y * y - 8], x:[-3.6, 3.6], y:[-3.6, 3.6], pts:[[2, 2], [-2, -2]]},
};
/* ---------- the same scenes for template-built examples (commerce, exam, new) ---------- */
function dzTpl(it){ const p = it.p || {}, tp = it.tpl, num = !isNaN(it.ans);
  if (tp === 'implPt'){ const K = p.A * p.x0 ** p.m + p.B * p.y0 ** p.n + p.c * p.x0 * p.y0; return {mode:'tan', F:(x, y) => p.A * x ** p.m + p.B * y ** p.n + p.c * x * y - K, x:[p.x0 - 3, p.x0 + 3], y:[p.y0 - 3, p.y0 + 3], pts:[[p.x0, p.y0]], key:'m'}; }
  if (tp === 'implEx'){ const K = p.A + p.B + p.c, ok = Math.abs(p.B * p.n + p.c) > 1e-9; return {mode:ok ? 'tan' : 'plot', F:(x, y) => p.A * x ** p.m + p.B * y ** p.n + p.c * x * y - K, x:[-2.5, 3.5], y:[-2.5, 3.5], pts:ok ? [[1, 1]] : [], note:`Drawn for the curve through (1, 1): the constant is ${K}`}; }
  if (tp === 'parPow'){ const a = Math.max(-3, p.t0 - 1.5), b = Math.min(3.5, p.t0 + 1.5); return {mode:p.d2 ? 'tan' : 'tan', par:[s => p.a * s ** p.m, s => p.b * s ** p.n], tr:[a, b], ts:[p.t0], key:p.d2 ? null : 'm', note:p.d2 ? 'The tangent shows dy/dx; d²y/dx² is how fast that slope changes as the point moves' : ''}; }
  if (tp === 'parRec') return {mode:'tan', par:[s => s + 1 / s, s => s - 1 / s], tr:p.t0 > 0 ? [0.35, Math.max(4, p.t0 + 1)] : [Math.min(-4, p.t0 - 1), -0.35], ts:[p.t0], key:'m'};
  if (tp === 'sec'){ const f = p.k === 'poly' ? x => p.a * x ** 3 + p.b * x * x + p.c * x + p.d : p.k === 'exp' ? x => p.a * ex(p.c * x) + p.b * x * x : x => p.a * lg(x) + p.b * x * x;
    return {mode:'sec', f, x:p.k === 'log' ? [0.2, p.x0 + 3] : p.k === 'exp' ? [p.x0 - 2, p.x0 + 1] : [p.x0 - 3, p.x0 + 3], xs:[p.x0], key:'y2'}; }
  if (tp === 'secEx') return {mode:'sec', f:x => p.a * x ** 3 + p.b * x * x + p.c * x + p.d, x:[-3, 3], xs:[1], note:'Shown at x = 1'};
  if (tp === 'rate'){ const k = p.k;
    if (k === 'cost') return {mode:'marg', f:x => p.a * x * x + p.b * x + p.c0, x:[0, 2 * p.x0], xs:[p.x0], rate:p.d, key:'rate', note:'C′(x) is the slope of the cost curve; the output grows by dx/dt each week'};
    if (k === 'circle') return {kind:'rate', pic:'ball', r:p.r, d:p.d, ask:'A', key:'rate'}; if (k === 'sphereV') return {kind:'rate', pic:'ball', r:p.r, d:p.d, ask:'V', key:'rate'};
    if (k === 'sphereR') return {kind:'rate', pic:'ball', r:p.r, d:p.d, ask:'R', key:'rate'}; if (k === 'cube') return {kind:'rate', pic:'cube', x:p.x, d:p.d, ask:'V', key:'rate'};
    if (k === 'ladder') return {kind:'rate', pic:'ladder', L:p.L, x:p.x, d:p.d, key:'rate'}; return {kind:'rate', pic:'shadow', H:p.H, h:p.h, v:p.v, dir:1, key:'rate'}; }
  if (tp === 'marg'){ const k = p.k, f = k === 'mr' ? x => p.al * x - p.be * x * x : k === 'mc3' ? x => p.a * x ** 3 + p.b * x * x + p.c0 * x + 500 : x => p.a * x * x + p.b * x + p.c0;
    return {mode:'marg', f, x:[0, k === 'mr' ? Math.max(2 * p.x0, p.al / p.be) : 2 * p.x0], xs:[p.x0], chord:k === 'nth', key:k === 'nth' ? 'chord' : 'm', note:k === 'mr' ? 'The curve is R(x) = px; MR is its slope' : 'The curve is C(x); MC is its slope'}; }
  if (tp === 'mono'){ const cs = [2 * p.k, -3 * p.k * (p.r1 + p.r2), 6 * p.k * p.r1 * p.r2, p.d]; return {mode:'mono', f:x => peval(cs, x), x:[p.r1 - 2, p.r2 + 2]}; }
  if (tp === 'mono4'){ const cs = [3, -4 * (p.a + p.b + p.c), 6 * (p.a * p.b + p.b * p.c + p.c * p.a), -12 * p.a * p.b * p.c, 0]; return {mode:'mono', f:x => peval(cs, x), x:[p.a - 1.2, p.c + 1.2]}; }
  if (tp === 'ext' || tp === 'absx'){ const cs = [2 * p.k, -3 * p.k * (p.r1 + p.r2), 6 * p.k * p.r1 * p.r2, p.d], f = x => peval(cs, x);
    return tp === 'ext' ? {mode:'ext', f, x:[p.r1 - 2, p.r2 + 2]} : {mode:'abs', f, x:[p.a - 1, p.b + 1], a:p.a, b:p.b}; }
  if (tp === 'opt'){ const k = p.k;
    if (k === 'profit'){ const xb = (p.al - p.c0) / (2 * p.be); return {mode:'opt', goal:'max', f:x => (p.al - p.be * x) * x - p.k0 - p.c0 * x, x:[0, 2 * xb], yn:'profit'}; }
    if (k === 'sumsq') return {mode:'opt', goal:'max', f:y => (p.S - y) * y * y, x:[0, p.S], xn:'y', yn:'x·y²'};
    if (k === 'tank'){ const V = p.s ** 3 / 2; return {mode:'opt', goal:'min', f:x => x * x + 4 * V / x, x:[p.s / 4, 2.5 * p.s], xn:'side', yn:'surface area'}; }
    return {mode:'opt', goal:'max', f:x => (p.P0 + p.dd * p.N - p.dd * x) * x, x:[p.N, (p.P0 + p.dd * p.N) / p.dd], key:'x', xn:'order size', yn:'revenue'}; }
  if (tp === 'logd'){ const f = p.k === 'xkx' ? x => x ** (p.a * x) : p.k === 'x1x' ? x => x ** (1 / x) : x => (x + p.a) ** x;
    return {mode:'tan', f, x:p.k === 'axpx' ? [Math.max(-p.a + 0.2, p.x0 - 2), p.x0 + 1.5] : p.k === 'x1x' ? [0.25, 6] : [0.1, p.x0 + 1.2], xs:[p.x0], key:'m'}; }
  if (tp === 'tang') return {mode:'tan', f:x => p.a * x * x + p.b * x + p.c, x:[p.x0 - 4, p.x0 + 4], xs:[p.x0], nrm:p.ask === 'n'};
  return null; }
function dzSc(it){ const sc = Object.assign({}, DZSC[it.id] || dzTpl(it) || {kind:'frames', frames:it.steps, q:it.q});
  if (!sc.kind) sc.kind = 'plot'; if (sc.kind === 'frames' && !sc.frames) Object.assign(sc, {frames:it.steps, q:it.q});
  sc.end = it.steps[it.steps.length - 1]; sc.B = null; sc._imp = null; sc._cr = null; sc._xb = null;
  if (sc.key && isNaN(it.ans)) sc.key = null; return sc; }

/* ---------- commerce + exam items (same templates as the generators) ---------- */
const DZX = {
 diff:{com:[
  {t:'Price and output linked implicitly', q:'A firm\'s output x (thousand units) and price y (₹ hundred) satisfy x² + y² + xy = 7. At (1, 2), find dy/dx — how fast the price changes with output.', tpl:T.implPt, p:{A:1, m:2, B:1, n:2, c:1, x0:1, y0:2}, biz:'Demand relations are often given implicitly; the slope tells how price must move as output changes.'},
  {t:'Sales and revenue over time', q:'Over t weeks, sales x = 2t² (hundred units) and revenue y = 3t³ (₹ thousand). Find dy/dx at t = 2: the extra revenue per extra unit sold.', tpl:T.parPow, p:{a:2, m:2, b:3, n:3, t0:2, d2:false}, biz:'Both quantities depend on time: divide their rates to get revenue per unit.'},
  {t:'Is marginal cost rising?', q:'C(x) = x³ − 6x² + 20x + 50. Find C″(x) at x = 4. Is marginal cost rising there?', tpl:T.sec, p:{k:'poly', a:1, b:-6, c:20, d:50, x0:4}, biz:'C″ > 0 means the cost curve bends up: each extra unit costs more than the one before.'}],
  exam:[
  {t:'x³ + y³ − 2xy = 0 at (1, 1)', q:'Find dy/dx at (1, 1) for the curve x³ + y³ − 2xy = 0.', tpl:T.implPt, p:{A:1, m:3, B:1, n:3, c:-2, x0:1, y0:1}},
  {t:'x = t + 1/t, y = t − 1/t at t = 2', q:'x = t + 1/t, y = t − 1/t. Find dy/dx at t = 2.', tpl:T.parRec, p:{t0:2}},
  {t:'y = 2 log x + x²: y″ at x = 2', q:'y = 2 log x + x². Find d²y/dx² at x = 2.', tpl:T.sec, p:{k:'log', a:2, b:1, c:0, d:0, x0:2}}]},
 rate:{com:[
  {t:'Cost rising with output', q:'C(x) = 2x² + 30x + 5000. Output is 40 units and rising by 5 units a week. How fast is the cost rising?', tpl:T.rate, p:{k:'cost', a:2, b:30, c0:5000, x0:40, d:5}, biz:'dC/dt = MC × (growth in output): a weekly budget forecast.'},
  {t:'A spreading oil patch (delivery zone)', q:'A circular delivery zone grows: its radius rises by 2 km a month. How fast does its area grow when r = 10 km?', tpl:T.rate, p:{k:'circle', r:10, d:2}, biz:'The area served grows faster as the zone gets bigger: 2πr × dr/dt.'},
  {t:'Growing storage cube', q:'Each edge of a cubical storage unit is extended at 0.5 m per week. How fast is its volume growing when the edge is 3 m?', tpl:T.rate, p:{k:'cube', x:3, d:0.5}, biz:'Volume grows with the square of the edge: 3x² × dx/dt.'}],
  exam:[
  {t:'13 m ladder', q:'A 13 m ladder leans on a wall. Its foot slides away at 1 m/s. How fast does the top slide down when the foot is 5 m from the wall?', tpl:T.rate, p:{k:'ladder', x:5, y:12, L:13, d:1}},
  {t:'Shadow of a 1.5 m person', q:'A 1.5 m tall person walks away from a 6 m lamp post at 1 m/s. How fast does the shadow lengthen?', tpl:T.rate, p:{k:'shadow', H:6, h:1.5, v:1}},
  {t:'Balloon: dr/dt', q:'Air is pumped into a balloon at 100 cm³/s. How fast is the radius growing when r = 5 cm?', tpl:T.rate, p:{k:'sphereR', r:5, d:100}}]},
 marg:{com:[
  {t:'Bakery: marginal cost', q:'A bakery\'s cost is C(x) = 2x² + 40x + 2000. Find the marginal cost at x = 25 cakes.', tpl:T.marg, p:{k:'mc', a:2, b:40, c0:2000, x0:25}, biz:'MC = C′(25) ≈ the cost of the 26th cake.'},
  {t:'Exact cost of the 31st unit', q:'C(x) = x² + 10x + 500. Find the cost of producing the 31st unit.', tpl:T.marg, p:{k:'nth', a:1, b:10, c0:500, x0:31}, biz:'The exact cost of one unit is a difference C(31) − C(30); MC only estimates it.'},
  {t:'Marginal revenue for a phone cover', q:'Price p = 200 − 2x (₹). Find the marginal revenue at x = 30.', tpl:T.marg, p:{k:'mr', al:200, be:2, x0:30}, biz:'MR falls as more units are sold, because the price must drop.'},
  {t:'Cubic cost: MC', q:'C(x) = x³ − 9x² + 40x + 500. Find the marginal cost at x = 5.', tpl:T.marg, p:{k:'mc3', a:1, b:-9, c0:40, x0:5}, biz:'A cubic cost curve: MC first falls then rises.'}],
  exam:[
  {t:'MR at x = 4', q:'Price p = 60 − 3x. Find the marginal revenue at x = 4.', tpl:T.marg, p:{k:'mr', al:60, be:3, x0:4}},
  {t:'MC at x = 10', q:'C(x) = 3x² + 12x + 900. Find the marginal cost at x = 10.', tpl:T.marg, p:{k:'mc', a:3, b:12, c0:900, x0:10}},
  {t:'Cost of the 10th unit', q:'C(x) = 2x² + 5x + 100. Find the cost of producing the 10th unit.', tpl:T.marg, p:{k:'nth', a:2, b:5, c0:100, x0:10}}]},
 mono:{com:[
  {t:'When does profit grow?', q:'Profit P(x) = −2x³ + 27x² − 84x + 100 (x hundred units). Find the interval where profit is increasing.', tpl:T.mono, p:{k:-1, r1:2, r2:7, d:100, ask:'inc'}, biz:'Between 200 and 700 units every extra batch adds profit; outside it, profit falls.'},
  {t:'Inventory level over the months', q:'Stock level f(x) = 2x³ − 18x² + 30x + 10 in month x. Find where the stock level is decreasing.', tpl:T.mono, p:{k:1, r1:1, r2:5, d:10, ask:'dec'}, biz:'The sign chart shows when stock is being run down and when it builds up again.'}],
  exam:[
  {t:'Cubic: increasing', q:'Find the interval(s) where f(x) = 4x³ − 6x² − 24x + 3 is increasing.', tpl:T.mono, p:{k:2, r1:-1, r2:2, d:3, ask:'inc'}},
  {t:'Quartic: decreasing', q:'Find the interval(s) where f(x) = 3x⁴ − 8x³ − 6x² + 24x is decreasing.', tpl:T.mono4, p:{a:-1, b:1, c:2, ask:'dec'}}]},
 ext:{com:[
  {t:'Best and worst output', q:'Profit index f(x) = −2x³ + 18x² − 30x + 20. Find the local maximum and local minimum. Type: max point, max value, min point, min value.', tpl:T.ext, p:{k:-1, r1:1, r2:5, d:20}, biz:'The local max is the peak of profit; beyond it extra output reduces profit.'},
  {t:'Within capacity [0, 7]', q:'Cost index f(x) = 2x³ − 24x² + 72x on the capacity range [0, 7]. Find the absolute maximum and minimum values. (max, min)', tpl:T.absx, p:{k:1, r1:2, r2:6, d:0, a:0, b:7}, biz:'With a capacity limit, the best or worst value can sit at an end of the range.'}],
  exam:[
  {t:'Local max and min', q:'Find the local maximum and local minimum of f(x) = 2x³ − 6x² − 18x + 5. Type: max point, max value, min point, min value.', tpl:T.ext, p:{k:1, r1:-1, r2:3, d:5}},
  {t:'Absolute on [−1, 3]', q:'Find the absolute maximum and minimum values of f(x) = 2x³ − 6x² + 1 on [−1, 3]. (max, min)', tpl:T.absx, p:{k:1, r1:0, r2:2, d:1, a:-1, b:3}}]},
 opt:{com:[
  {t:'Profit-maximising output', q:'Price p = 100 − 2x and cost C(x) = 500 + 20x. Find the output for maximum profit and that profit. (x, profit)', tpl:T.opt, p:{k:'profit', al:100, be:2, c0:20, k0:500}, biz:'P′(x) = 0 is the same as MR = MC.'},
  {t:'Bulk discount', q:'A wholesaler charges ₹900 per unit for orders up to 50, and ₹10 less per unit for every unit above 50. Which order size gives the most revenue?', tpl:T.opt, p:{k:'disc', P0:900, N:50, dd:10}, biz:'Discounts raise volume but cut price: revenue peaks in between.'},
  {t:'Least-material tank', q:'An open tank with a square base must hold 4000 cm³. Find the side and depth for the least surface area. (side, depth)', tpl:T.opt, p:{k:'tank', s:20}, biz:'Packaging design: hold a fixed volume with the least material.'}],
  exam:[
  {t:'Profit: p = 70 − x', q:'Price p = 70 − x and cost C(x) = 200 + 10x. Find the output for maximum profit and that profit. (x, profit)', tpl:T.opt, p:{k:'profit', al:70, be:1, c0:10, k0:200}},
  {t:'Order size for most revenue', q:'A firm charges ₹1750 per unit for orders up to 40, and ₹25 less per unit for every unit above 40. Which order size gives the most revenue?', tpl:T.opt, p:{k:'disc', P0:1750, N:40, dd:25}}]},
 extra:{com:[
  {t:'Linear estimate of revenue', q:'Revenue R = −x² + 20x (₹ thousand). Find the tangent to the revenue curve at x = 4 — the straight-line estimate of revenue near x = 4.', tpl:T.tang, p:{a:-1, b:20, c:0, x0:4, ask:'t'}, biz:'Near a point the tangent is a quick linear forecast of the curve.'},
  {t:'Growth index (x + 1)^x', q:'A growth index is y = (x + 1)^x. Differentiate and find dy/dx at x = 2.', tpl:T.logd, p:{k:'axpx', a:1, x0:2}, biz:'When both the base and the power change, take logs first.'}],
  exam:[
  {t:'y = x^(2x) at x = 1', q:'Differentiate y = x^(2x) and find dy/dx at x = 1.', tpl:T.logd, p:{k:'xkx', a:2, x0:1}},
  {t:'Normal to y = x² − 4x + 3 at x = 3', q:'Find the equation of the normal to y = x² − 4x + 3 at x = 3.', tpl:T.tang, p:{a:1, b:-4, c:3, x0:3, ask:'n'}}]},
};
const DZBIZ = {
 diff:[['Price–demand curves', 'Demand is often a relation between price and quantity: implicit differentiation gives its slope without solving for y.'], ['Two quantities over time', 'Sales and revenue both change with time t: dy/dx = (dy/dt) ÷ (dx/dt) is the revenue per extra unit sold.'], ['Is the cost curve bending up?', 'C″(x) > 0: marginal cost is rising, each extra unit costs more than the last.']],
 rate:[['Budget forecasts', 'dC/dt = C′(x) × dx/dt turns the weekly growth in output into the weekly growth in cost.'], ['Tanks and silos', 'Fill rate ÷ cross-section area = how fast the level rises.'], ['Growing markets', 'A delivery zone of radius r grows in area at 2πr × dr/dt: faster as it gets bigger.']],
 marg:[['One more unit', 'MC = C′(x) is close to the cost of the next unit; the exact cost of the nth unit is C(n) − C(n − 1).'], ['Revenue from price', 'R = p × x; MR = R′(x) is what one more sale adds.'], ['When to stop producing', 'Keep producing while MR > MC; stop where MR = MC.']],
 mono:[['When is profit growing?', 'P′(x) > 0: profit rises with output; P′(x) &lt; 0: it falls.'], ['Economies of scale', 'd(MC)/dx &lt; 0 means each extra unit is cheaper than the last.'], ['Pricing range', 'Revenue as a function of price rises then falls: the sign chart shows the good range.']],
 ext:[['Peak profit', 'A local maximum of P(x) is where profit stops rising and starts falling.'], ['Capacity limits', 'On [a, b] compare the critical points AND the end points.'], ['Break-even vs best', 'Break-even: P = 0. Best output: P′ = 0 with P″ &lt; 0.']],
 opt:[['MR = MC', 'Maximum profit where marginal revenue equals marginal cost and P″ &lt; 0.'], ['Discount pricing', 'Price falls as order size grows: revenue = price × quantity is largest in between.'], ['Least-cost design', 'Containers and packages: least material for a fixed volume.']],
 extra:[['Linear estimates', 'The tangent at a point is a quick estimate of revenue or cost nearby.'], ['Variable growth rates', 'Quantities like (1 + r)ˣ with both parts changing need logarithmic differentiation.'], ['Elasticity', 'Economists measure elasticity with d(log y)/d(log x): the same log idea.']],
};
const DZTAB = {
 diff:{topics:['impl', 'param', 'second'], title:'Watch it: the tangent slides to the point', note:'Pick an example: the curve is drawn, then a point slides along it carrying its tangent; the slope (and y″) are read at the point asked.', pl:'slide'},
 rate:{topics:['rate'], title:'Watch it: the shape changes with time', note:'Pick an example: the radius, edge, ladder or person moves, and the rate is read at the instant the question asks about.', pl:'grow'},
 marg:{topics:['marg'], title:'Watch it: marginal cost is the slope of the cost curve', note:'Pick an example: the point slides to the output asked; its tangent slope is MC (or MR). For "the nth unit" the chord gives the exact cost.', pl:'slide'},
 mono:{topics:['mono'], title:'Watch it: the sign of f′ colours the curve', note:'Pick an example: a sweep from left to right colours the curve green where it rises (f′ > 0) and red where it falls (f′ &lt; 0).', pl:'sweep'},
 ext:{topics:['ext'], title:'Watch it: find the peaks and valleys', note:'Pick an example: the sweep stops at each critical point and decides max, min or neither; on a closed interval the end points compete too.', pl:'sweep'},
 opt:{topics:['opt', 'optx'], title:'Watch it: climb to the best point', note:'Pick an example: the point walks along the profit, revenue or cost curve until the slope is 0.', pl:'climb'},
 extra:{topics:['logd', 'tang'], title:'Watch it: tangents, normals and log differentiation', note:'Pick an example: the tangent (and normal) are drawn at the point asked.', pl:'slide'},
};
const dzItems = k => EX.filter(e => DZTAB[k].topics.includes(e.topic)).map(e => uIt(e, 'Book')).concat(DZX[k].com.map(e => uIt(e, 'Commerce')), DZX[k].exam.map(e => uIt(e, 'Exam')));
const dzGen = k => () => { const tp = pick(DZTAB[k].topics), g = GEN[tp](); return uIt(Object.assign({t:'New · ' + uShort(g.q, 48)}, g), 'New'); };
function dzLoad(k, it){ const sc = dzSc(it); it.sc = sc; playLoop(k, sc.kind === 'frames' ? Math.min(12, 1.3 * sc.frames.length + 1) : 6, t => dzScene(sc, t, k), 1); }
Object.keys(DZTAB).forEach(k => { const r0 = RD[k], c = DZTAB[k];
  RD[k] = () => { const h = r0(), i = h.indexOf('</section>') + 10;
    return h.slice(0, i) + `<section class="panel"><h2>${c.title}</h2><p class="note">${c.note}</p>${player(k, c.pl)}<div class="scene" id="sc-${k}"><div id="sv-${k}"></div><div id="sp-${k}"></div></div>
     <h3 style="margin-top:16px">Worked examples: pick one and it plays in the picture above</h3>${xbox('z' + k, {items:() => dzItems(k), gen:dzGen(k), load:it => dzLoad(k, it), label:'Examples', preGen:3})}</section>` + h.slice(i)
     + `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${DZBIZ[k].map(([a, b]) => bizCard(a, b)).join('')}</div></section>`; };
});
/* ==================== end XII03 UPGRADE ==================== */

LAB.examples = EX;
