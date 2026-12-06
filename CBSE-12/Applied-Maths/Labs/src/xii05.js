/* ================= Class XII · Chapter 5 · Differential Equations and Modeling ================= */
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {model:1};
const DY = F('dy', 'dx'), D2Y = F('d<sup>2</sup>y', 'dx<sup>2</sup>'), D3Y = F('d<sup>3</sup>y', 'dx<sup>3</sup>'), DXY = F('dx', 'dy');
const ek = k => k === 1 ? '' : k === -1 ? '−' : String(k).replace('-', '−');   // e^(kx) exponent
const U = (a, b) => a + Math.random() * (b - a), sg = () => Math.random() < 0.5 ? -1 : 1;
let GID = 0, PID = 0;

/* ---------- expression engine: read a typed relation ----------
   numbers, variables of the question, + − × ÷ ^, brackets, |…|, √/sqrt, log/ln (natural), exp, e, π, implicit multiplication
   (2x, xy, x(x + 1), 2log x), e^2x = e^(2x) (only after e), "log x" without brackets. Derivatives (see nd): dy/dx, y′, y1, y₁ → P;
   d²y/dx², y″, y2, y₂ → Q; d³y/dx³, y‴, y3 → S. Arbitrary constants c, C, A, k, K are read as one constant C where allowed. */
const FNAMES = ['sqrt', 'log', 'exp', 'abs', 'sin', 'cos', 'tan', 'ln', 'pi'];
function fxTok(src, vars, alias = {}){
  const s = String(src).replace(/[−–—]/g, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/⁵/g, '^5').replace(/½/g, '(1/2)').replace(/\blog_?e\b/g, 'log');
  const T = []; let i = 0, gap = true;
  while (i < s.length){
    const ch = s[i];
    if (/\s/.test(ch)){ gap = true; i++; continue; }
    const adj = !gap; gap = false;
    if (/[0-9.]/.test(ch)){ const m = s.slice(i).match(/^\d*\.?\d+/); if (!m) return null; T.push({t:'n', v:+m[0], adj}); i += m[0].length; continue; }
    if ('+-*/^'.includes(ch)){ T.push({t:ch, adj}); i++; continue; }
    if ('([{'.includes(ch)){ T.push({t:'(', adj}); i++; continue; }
    if (')]}'.includes(ch)){ T.push({t:')', adj}); i++; continue; }
    if (ch === '|'){ T.push({t:'|', adj}); i++; continue; }
    if (ch === '√'){ T.push({t:'f', v:'sqrt', adj}); i++; continue; }
    if (ch === 'π'){ T.push({t:'k', v:Math.PI, adj}); i++; continue; }
    if (/[a-zA-Z]/.test(ch)){
      const run = s.slice(i).match(/^[a-zA-Z]+/)[0]; let j = 0, first = true;
      while (j < run.length){
        const rest = run.slice(j), nm = FNAMES.find(n => rest.startsWith(n)), a2 = first ? adj : true; first = false;
        if (nm){ if (nm === 'pi') T.push({t:'k', v:Math.PI, adj:a2}); else T.push({t:'f', v:nm === 'ln' ? 'log' : nm, adj:a2}); j += nm.length; continue; }
        const c = alias[rest[0]] || rest[0];
        if (vars.includes(c)) T.push({t:'v', v:c, adj:a2});
        else if (c === 'e') T.push({t:'k', v:Math.E, adj:a2});
        else return null;
        j++;
      }
      i += run.length; continue;
    }
    return null;
  }
  return T;
}
const FN = {sqrt:Math.sqrt, log:Math.log, exp:Math.exp, abs:Math.abs, sin:Math.sin, cos:Math.cos, tan:Math.tan};
function fxParse(src, vars = ['x'], alias = {}){
  const T = fxTok(src, vars, alias); if (!T || !T.length) return null;
  let p = 0, absDepth = 0;
  const peek = (k = 0) => T[p + k], eat = t => (T[p] && T[p].t === t) ? T[p++] : null;
  const starts = tk => tk && (tk.t === 'n' || tk.t === 'v' || tk.t === 'k' || tk.t === 'f' || tk.t === '(' || (tk.t === '|' && absDepth === 0));
  function expr(){ let f = term(); for (;;){ if (eat('+')){ const a = f, b = term(); f = e => a(e) + b(e); } else if (eat('-')){ const a = f, b = term(); f = e => a(e) - b(e); } else return f; } }
  function term(){ let f = unary(); for (;;){
      if (eat('*')){ const a = f, b = unary(); f = e => a(e) * b(e); }
      else if (eat('/')){ const a = f, b = unary(); f = e => a(e) / b(e); }
      else if (starts(peek())){ const a = f, b = power(); f = e => a(e) * b(e); }
      else return f; } }
  function unary(){ if (eat('-')){ const a = unary(); return e => -a(e); } if (eat('+')) return unary(); return power(); }
  function power(){ const isE = T[p] && T[p].t === 'k' && T[p].v === Math.E, b = atom(); if (eat('^')){ const x = expo(isE); return e => Math.pow(b(e), x(e)); } return b; }
  function expo(isE){ if (eat('-')){ const a = expo(isE); return e => -a(e); } if (eat('+')) return expo(isE);
    const t0 = peek(), t1 = peek(1);
    if (isE && t0 && t0.t === 'n' && t1 && t1.adj && t1.t === 'v'){ p++; const k = t0.v, b = power(); return e => k * b(e); }   // e^2x = e^(2x)
    return power(); }
  function chain(){ let f = power(); while (peek() && peek().t !== '(' && starts(peek())){ const a = f, b = power(); f = e => a(e) * b(e); } return f; }
  function atom(){
    const tk = T[p++]; if (!tk) throw 0;
    if (tk.t === 'n' || tk.t === 'k'){ const v = tk.v; return () => v; }
    if (tk.t === 'v'){ const n = tk.v; return e => e[n]; }
    if (tk.t === '('){ const f = expr(); if (!eat(')')) throw 0; return f; }
    if (tk.t === '|'){ absDepth++; const f = expr(); absDepth--; if (!eat('|')) throw 0; return e => Math.abs(f(e)); }
    if (tk.t === 'f'){ const g = FN[tk.v]; let a;
      if (peek() && peek().t === '('){ p++; const f = expr(); if (!eat(')')) throw 0; a = f; } else a = chain();
      return e => g(a(e)); }
    throw 0;
  }
  try { const f = expr(); return p === T.length ? f : null; } catch(e){ return null; }
}
// derivative notations → P (y′), Q (y″), S (y‴)
const nd = s => String(s).replace(/[−–—]/g, '-').replace(/[’′]/g, "'").replace(/‴/g, "'''").replace(/″/g, "''")
  .replace(/d\s*\^?\s*([23²³])\s*y\s*\/\s*d\s*x\s*\^?\s*[23²³]/g, (m, k) => /[3³]/.test(k) ? ' S ' : ' Q ')
  .replace(/dy\s*\/\s*dx/g, ' P ').replace(/dx\s*\/\s*dy/g, ' (1/P) ')
  .replace(/y\s*'''/g, ' S ').replace(/y\s*''/g, ' Q ').replace(/y\s*'/g, ' P ')
  .replace(/y\s*_?\s*([123₁₂₃])(?![0-9.])/g, (m, k) => ' ' + ({1:'P', '₁':'P', 2:'Q', '₂':'Q', 3:'S', '₃':'S'})[k] + ' ');
const CAL = {c:'C', A:'C', K:'C', k:'C'};
function relC(src, vars, alias = {}){
  const parts = nd(src).split('='); if (parts.length > 2 || !parts[0].trim() || (parts.length === 2 && !parts[1].trim())) return null;
  const L = fxParse(parts[0], vars, alias), R = parts.length === 2 ? fxParse(parts[1], vars, alias) : (() => 0);
  return L && R ? {L, R} : null;
}

/* ---------- numerical tools ---------- */
// y, y′, y″ of f at x (central differences + Richardson)
function derivs(f, x){ const h = 1e-3 * Math.max(1, Math.abs(x)), D1 = k => (f(x + k) - f(x - k)) / (2 * k), D2 = k => (f(x + k) - 2 * f(x) + f(x - k)) / (k * k), r = D => (4 * D(h / 2) - D(h)) / 3;
  return [f(x), r(D1), r(D2)]; }
function rk4(F, x0, y0, x1, n = 300){ let x = x0, y = y0; const h = (x1 - x0) / n, pts = [[x, y]];
  for (let i = 0; i < n; i++){ const k1 = F(x, y), k2 = F(x + h / 2, y + h * k1 / 2), k3 = F(x + h / 2, y + h * k2 / 2), k4 = F(x + h, y + h * k3); y += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; x += h; if (!isFinite(y)) break; pts.push([x, y]); }
  return pts; }
function curvePts(F, x0, y0, span){ const a = rk4(F, x0, y0, x0 + span), b = rk4(F, x0, y0, x0 - span), pick3 = arr => [0.34, 0.67, 1].map(f => arr[Math.round(f * (arr.length - 1))]); return [[x0, y0], ...pick3(a), ...pick3(b)]; }
// solve G(x, y, C) = 0 for the constant C at one point
function solveC(G, x, y){ const g = C => G({x, y, C}), g0 = g(0), g1 = g(1), g2 = g(2);
  if ([g0, g1, g2].every(isFinite) && Math.abs(g2 - 2 * g1 + g0) < 1e-9 * (1 + Math.abs(g0) + Math.abs(g1) + Math.abs(g2)) && Math.abs(g1 - g0) > 1e-12) return -g0 / (g1 - g0);
  for (const c0 of [1, 0.5, 2, -1, 5, -5, 0.1, 20, -20, 100, -0.5]){ let c = c0;
    for (let i = 0; i < 80; i++){ const v = g(c), h = 1e-6 * Math.max(1, Math.abs(c)), d = (g(c + h) - g(c - h)) / (2 * h); if (!isFinite(v) || !isFinite(d) || d === 0) break; const nc = c - v / d; if (Math.abs(nc - c) < 1e-13 * Math.max(1, Math.abs(c))){ c = nc; break; } c = nc; }
    const v = g(c), hc = 1e-6 * Math.max(1, Math.abs(c)), dc = (g(c + hc) - g(c - hc)) / (2 * hc); if (isFinite(v) && isFinite(dc) && Math.abs(v) < 1e-10 * (1 + Math.abs(c * dc))) return c; }
  // fallback: scan C for a sign change and bisect (e.g. y = −1/(x + C), where Newton runs into the pole)
  let pc = -50, pv = g(pc);
  for (let i = 1; i <= 4000; i++){ const c = -50 + i * 0.025, v = g(c);
    if (isFinite(v) && isFinite(pv) && (v > 0) !== (pv > 0) && Math.abs(v - pv) < 1e3){ const r = bisect(g, pc, c), gv = g(r); if (isFinite(gv) && Math.abs(gv) < 1e-9 * (1 + Math.abs(r))) return r; }
    pc = c; pv = v; }
  return NaN; }
function bisect(g, a, b){ let fa = g(a); for (let i = 0; i < 200; i++){ const m = (a + b) / 2, fm = g(m); if ((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; } return (a + b) / 2; }

/* ---------- answer checkers ---------- */
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.006) + 1e-12;
const cleanN = v => String(v).replace(/^\s*[A-Za-z][\w()]*\s*=\s*/, '').replace(/\s*(years?|yrs?|hours?|hrs?|h|minutes?|mins?|min|days?|grams?|g|mg|watts?|w|°?\s*[fc]|degrees?|bacteria|per\s*cent|percent|rs\.?|rupees|units?)\s*$/i, '').replace(/[₹≈~]/g, '').trim();
const chkN = (ans, tol) => v => { if (!String(v).trim()) return 'blank'; const r = checkNum(cleanN(v), ans, tol); return r === 'blank' ? 'no' : r; };
function nums(v){ const s = String(v).replace(/−/g, '-').replace(/\b(and|order|degree|general|particular)\b\s*=?/gi, ' ').replace(/=/g, ' '); return (s.match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns); }
const chkNums = list => v => { if (!String(v).trim()) return 'blank'; const u = nums(v); return u.length === list.length && list.every((t, i) => isFinite(u[i]) && near(u[i], t)) ? 'ok' : 'no'; };
const optList = v => String(v).toLowerCase().replace(/option|and/g, ' ').split(/[\s,;&()\/.]+/).filter(x => /^[a-d]$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))]; return u.length === 1 && u[0] === want ? 'ok' : 'no'; };
const chkOptN = (want, n) => v => { const s = String(v).trim(); if (!s) return 'blank'; if (/^-?\d/.test(s)) return near(parseAns(s.replace(/\s.*$/, '')), n) ? 'ok' : 'no'; return chkOpt(want)(s); };
const chkWord = list => v => { const s = String(v).trim().toLowerCase().replace(/[^a-z ]/g, '').replace(/\bsolution\b/g, '').replace(/\s+/g, ' ').trim(); if (!s) return 'blank'; return list.includes(s) ? 'ok' : 'no'; };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|true|it is|is a)/.test(s) && !/\b(not|no)\b/.test(s); return y === yes ? 'ok' : 'no'; };
// order and degree: "2, 1" · "order 2, degree 1" · "3, not defined"
const chkOD = (o, d) => v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank';
  const und = /not|undef|n\.?\s*d\.?(\s|$|,)|none/.test(s), n = (s.match(/\d+/g) || []).map(Number);
  let O = s.match(/order\s*(?:is|=|:)?\s*(\d+)/), D = s.match(/degree\s*(?:is|=|:)?\s*(\d+)/);
  O = O ? +O[1] : n[0]; D = D ? +D[1] : n[1];
  if (n.length > 2 || O === undefined) return 'no';
  if (d == null) return O === o && und && n.length === 1 ? 'ok' : 'no';
  return O === o && D === d && !und ? 'ok' : 'no'; };
// an expression (a derivative) compared at random points ON the curve given by sample(): env → value
const chkOn = (vars, sample, f) => v => { let s = String(v).trim(); if (!s) return 'blank'; s = nd(s); if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1);
  const g = fxParse(s, vars); if (!g) return 'no'; let good = 0;
  for (let k = 0; k < 150 && good < 8; k++){ const env = sample(); if (!env) continue; const t = f(env); if (!isFinite(t) || Math.abs(t) > 1e8) continue; const u = g(env); if (!isFinite(u)) continue;
    if (Math.abs(u - t) > 1e-6 * (1 + Math.abs(t))) return 'no'; good++; }
  return good >= 5 ? 'ok' : 'no'; };
// a differential equation formed from a family: it must hold on every member, fail off the family, and have the right order
function deTest(fam, src){
  const r = relC(src, ['x', 'y', 'P', 'Q']); if (!r) return {ok:false, why:'I cannot read that equation. Use x, y, y′ (or y1, dy/dx) and y″ (or y2).'};
  const G = e => r.L(e) - r.R(e), sc = e => 1 + Math.abs(r.L(e)) + Math.abs(r.R(e));
  let good = 0, off = 0, offN = 0, depQ = 0, worst = 0;
  for (let k = 0; k < 300 && good < 10; k++){
    const K = fam.k(), x = fam.xr[0] + Math.random() * (fam.xr[1] - fam.xr[0]), [y, P, Q] = derivs(t => fam.y(t, K), x);
    if (![y, P, Q].every(isFinite) || Math.abs(y) > 1e6 || Math.abs(P) > 1e6 || Math.abs(Q) > 1e6) continue;
    const e = {x, y, P, Q}, g = G(e); if (!isFinite(g)) continue;
    worst = Math.max(worst, Math.abs(g) / sc(e)); good++;
    const e2 = {x, y, P:P + 0.37 + 0.11 * (k % 3), Q:Q - 0.41}, g2 = G(e2); if (isFinite(g2)){ offN++; if (Math.abs(g2) > 1e-4 * sc(e2)) off++; }
    const e3 = {x, y, P, Q:Q + 0.53}, g3 = G(e3); if (isFinite(g3) && Math.abs(g3 - g) > 1e-7 * sc(e3)) depQ++;
  }
  if (good < 6) return {ok:false, why:'The equation could not be evaluated on the curves of this family.'};
  if (worst > 1e-6) return {ok:false, why:'It does NOT hold on the curves of the family (put a member in and LHS ≠ RHS).'};
  if (off < offN * 0.7) return {ok:false, why:'It holds for any curve at all — it says nothing (no information).'};
  const ord = depQ >= good / 2 ? 2 : 1;
  if (ord !== fam.order) return {ok:false, ord, why:`It holds on the family but its order is ${ord}; the family has ${fam.order} arbitrary constant${fam.order > 1 ? 's' : ''}, so the order must be ${fam.order}.`};
  return {ok:true, ord, why:`Holds on every member of the family, contains no arbitrary constant and has order ${ord}.`};
}
const chkDE = fam => v => !String(v).trim() ? 'blank' : deTest(fam, v).ok ? 'ok' : 'no';
// a general solution: the typed relation F(x, y, C) = 0 must contain every solution curve (traced numerically) for one C each
const chkGen = (F, starts, span = 0.25) => v => { const s0 = String(v).trim(); if (!s0) return 'blank'; const r = relC(s0, ['x', 'y', 'C'], CAL); if (!r) return 'no';
  const G = e => r.L(e) - r.R(e), sc = e => 1 + Math.abs(r.L(e)) + Math.abs(r.R(e)), Cs = [];
  for (const [x0, y0] of starts){ const C = solveC(G, x0, y0); if (!isFinite(C)) return 'no';
    if (Math.abs(G({x:x0, y:y0, C:C + 0.5 + 0.1 * Math.abs(C)})) < 1e-6 * sc({x:x0, y:y0, C})) return 'no';
    let ok = 0; for (const [x, y] of curvePts(F, x0, y0, span).slice(1)){ const e = {x, y, C}, g = G(e); if (!isFinite(g)) continue; if (Math.abs(g) > 2e-6 * sc(e)) return 'no'; ok++; }
    if (ok < 3) return 'no'; Cs.push(C); }
  return Cs.some(c => Math.abs(c - Cs[0]) > 1e-6 * (1 + Math.abs(Cs[0]))) ? 'ok' : 'no'; };
// a particular solution: no constant; holds along the solution curve through (x0, y0) and fails beside it
const chkPar = (F, x0, y0, span = 0.25) => v => { const s0 = String(v).trim(); if (!s0) return 'blank'; const r = relC(s0, ['x', 'y']); if (!r) return 'no';
  const G = e => r.L(e) - r.R(e), sc = e => 1 + Math.abs(r.L(e)) + Math.abs(r.R(e)); let ok = 0, off = 0, offN = 0;
  for (const [x, y] of curvePts(F, x0, y0, span)){ const e = {x, y}, g = G(e); if (!isFinite(g)) continue; if (Math.abs(g) > 2e-6 * sc(e)) return 'no'; ok++;
    const e2 = {x, y:y + 0.05 * (1 + Math.abs(y))}, g2 = G(e2); if (isFinite(g2)){ offN++; if (Math.abs(g2) > 1e-5 * sc(e2)) off++; } }
  return ok >= 4 && offN >= 3 && off >= offN - 1 ? 'ok' : 'no'; };
// a model y(t): compared with the true one for 0 ≤ t ≤ T (relative tolerance for rounded constants)
const chkFt = (f, tol = 0.005, T = 10) => v => { let s = String(v).trim(); if (!s) return 'blank'; if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1); const g = fxParse(s, ['t']); if (!g) return 'no';
  for (let i = 0; i <= 10; i++){ const t = T * i / 10, a = f(t), b = g({t}); if (!isFinite(b) || Math.abs(b - a) > tol * Math.abs(a)) return 'no'; } return 'ok'; };

/* ---------- pretty printer: ASCII → HTML (x^2 → x², sqrt( → √(, abs(u) → |u|, * dropped) ---------- */
function pp(s){
  s = String(s).replace(/P/g, 'y′').replace(/Q/g, 'y″');
  const grab = (str, j) => { let d = 0, k = j; for (; k < str.length; k++){ if (str[k] === '(') d++; else if (str[k] === ')' && --d === 0) break; } return [str.slice(j + 1, k), k + 1]; };
  function walk(str){ let out = '', i = 0;
    while (i < str.length){
      if (str.startsWith('log(abs(', i)){ const [inner, k] = grab(str, i + 3), [in2] = grab(str, i + 7); if (inner === 'abs(' + in2 + ')'){ out += 'log|' + walk(in2) + '|'; i = k; continue; } }
      if (str.startsWith('abs(', i)){ const [inner, k] = grab(str, i + 3); out += '|' + walk(inner) + '|'; i = k; continue; }
      if (str.startsWith('sqrt(', i)){ const [inner, k] = grab(str, i + 4); out += /^[\w.]+$/.test(inner) ? '√' + inner : '√(' + walk(inner) + ')'; i = k; continue; }
      const c = str[i];
      if (c === '^'){ if (str[i + 1] === '('){ const [inner, k] = grab(str, i + 1); out += `<sup>${walk(inner)}</sup>`; i = k; continue; }
        const m = str.slice(i + 1).match(/^-?[\w.]+/); if (m){ out += `<sup>${m[0].replace('-', '−')}</sup>`; i += 1 + m[0].length; continue; } }
      if (c === '*'){ const prev = str.slice(0, i), nx = str[i + 1] || ''; out += /\d$/.test(prev) && /\d/.test(nx) ? ' × ' : ''; i++; continue; }
      if (c === '-'){ out += '−'; i++; continue; }
      out += c === '<' ? '&lt;' : c; i++;
    }
    return out; }
  return walk(s);
}
const sgnT = (k, first) => first ? (k < 0 ? '−' + Math.abs(k) : String(k)) : (k < 0 ? ` − ${Math.abs(k)}` : ` + ${k}`);
const coefV = (k, v, first) => { if (k === 0) return ''; const a = Math.abs(k), c = a === 1 && v ? '' : fr(a); return first ? `${k < 0 ? '−' : ''}${c}${v}` : `${k < 0 ? ' − ' : ' + '}${c}${v}`; };

/* ---------- templates ---------- */
const T = {
  custom(o){ return o; },
  od({eq, o, d, st}){ const dt = d == null ? 'not defined' : d;
    return {given:[eq], find:'order and degree', ph:'e.g. 2, 1  or  3, not defined', ans:NaN, check:chkOD(o, d), od:[o, d == null ? null : d], ansText:`order ${o}, degree ${dt}`, steps:[...st, `Answer: <b>order ${o}, degree ${dt}</b>`]}; },
  form({fam, st, de, deA}){ return {given:[fam.h], find:'the differential equation (no arbitrary constants)', ph:"e.g. x y' = 2y  or  y'' - y' - 2y = 0", ans:NaN, check:chkDE(fam), ansText:deA, steps:[...st, `Answer: <b>${de}</b>`]}; },
};
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || ['the data in the question'], find, ans, ansText:o.ansText || (isFinite(ans) ? fmt(ans, 4) : ''), steps}, isFinite(ans) && !o.check ? {check:chkN(ans, o.tol)} : {}, o)});
const OD = (eq, o, d, st) => ({tpl:T.od, p:{eq, o, d, st}});
const FM = (fam, st, de, deA) => ({tpl:T.form, p:{fam, st, de, deA}});
const CP = (find, steps) => ({tpl:T.custom, p:{given:['the model in the question'], find, steps, ans:NaN, ansText:'proof', proof:true}});

/* ---------- families of curves for "forming" (explicit branches; constants K random) ---------- */
const FAMS = {
  line:{h:'y = mx + c', order:2, y:(x, K) => K[0] * x + K[1], k:() => [U(-3, 3), U(-3, 3)], xr:[-2, 2]},
  par6:{h:'x² = 4ay', order:1, y:(x, K) => x * x / (4 * K[0]), k:() => [sg() * U(0.5, 3)], xr:[0.3, 3]},
  exp7:{h:'y = ae<sup>bx</sup>', order:2, y:(x, K) => K[0] * Math.exp(K[1] * x), k:() => [sg() * U(0.5, 3), U(-1.5, 1.5)], xr:[-1, 1]},
  hyp8:{h:'x²/a² − y²/b² = 1', order:2, y:(x, K) => K[2] * K[1] / K[0] * Math.sqrt(x * x - K[0] * K[0]), k:() => [U(0.5, 1.5), U(0.5, 2), sg()], xr:[1.8, 4]},
  q1:{h:'x² − y² = a²', order:1, y:(x, K) => K[1] * Math.sqrt(x * x - K[0] * K[0]), k:() => [U(0.3, 1.5), sg()], xr:[1.8, 4]},
  q2:{h:'x² + y² = r²', order:1, y:(x, K) => K[1] * Math.sqrt(K[0] * K[0] - x * x), k:() => [U(2, 4), sg()], xr:[-1.5, 1.5]},
  q3:{h:'x² + y² − 2ky = 0', order:1, y:(x, K) => K[0] + K[1] * Math.sqrt(K[0] * K[0] - x * x), k:() => [sg() * U(1.5, 3), sg()], xr:[-1, 1]},
  q4:{h:'y = e<sup>2x</sup>(a + bx)', order:2, y:(x, K) => Math.exp(2 * x) * (K[0] + K[1] * x), k:() => [U(-3, 3), U(-3, 3)], xr:[-1, 1]},
  q5:{h:'y² = 4ax', order:1, y:(x, K) => K[1] * Math.sqrt(4 * K[0] * x), k:() => [U(0.3, 2), sg()], xr:[0.3, 3]},
  q6:{h:'x²/a² + y²/b² = 1', order:2, y:(x, K) => K[2] * K[1] / K[0] * Math.sqrt(K[0] * K[0] - x * x), k:() => [U(2, 4), U(0.5, 3), sg()], xr:[-1.5, 1.5]},
  axb:{h:'y = Ax² + Bx', order:2, y:(x, K) => K[0] * x * x + K[1] * x, k:() => [U(-3, 3), U(-3, 3)], xr:[0.3, 2]},
  e3:{h:'y = Ae<sup>3x</sup> + Be<sup>−3x</sup>', order:2, y:(x, K) => K[0] * Math.exp(3 * x) + K[1] * Math.exp(-3 * x), k:() => [U(-3, 3), U(-3, 3)], xr:[-0.8, 0.8]},
  e23:{h:'y = Ae<sup>2x</sup> + Be<sup>3x</sup>', order:2, y:(x, K) => K[0] * Math.exp(2 * x) + K[1] * Math.exp(3 * x), k:() => [U(-3, 3), U(-3, 3)], xr:[-0.8, 0.8]},
  mx:{h:'y = mx', order:1, y:(x, K) => K[0] * x, k:() => [U(-3, 3)], xr:[0.3, 3]},
  e21:{h:'y = ae<sup>2x</sup> + be<sup>−x</sup>', order:2, y:(x, K) => K[0] * Math.exp(2 * x) + K[1] * Math.exp(-x), k:() => [U(-3, 3), U(-3, 3)], xr:[-1, 1]},
  em2:{h:'y = Ae<sup>−2x</sup>', order:1, y:(x, K) => K[0] * Math.exp(-2 * x), k:() => [sg() * U(0.5, 3)], xr:[-1, 1]},
  clair:{h:'y = ax + a²', order:1, y:(x, K) => K[0] * x + K[0] * K[0], k:() => [U(-2, 2)], xr:[-2, 2]},
  par2:{h:'y² = 4a(x − b)', order:2, y:(x, K) => K[2] * Math.sqrt(4 * K[0] * (x - K[1])), k:() => [U(0.3, 2), U(-2, 0), sg()], xr:[0.5, 3]},
};

/* ---------- examples: every book example and exercise question ---------- */
const EX = [
 // ----- order and degree -----
 {id:'o1', topic:'od', src:'Book Ex 1(i)', q:`Find the order and degree of ${DY} = ky (k a constant).`, ...OD(`${DY} = ky`, 1, 1, [`Highest derivative: ${DY} (first order)`, 'Its power is 1, and the equation is a polynomial in its derivative'])},
 {id:'o2', topic:'od', src:'Book Ex 1(ii)', q:`Find the order and degree of (${F('ds', 'dt')})<sup>4</sup> + 2s ${F('d<sup>2</sup>s', 'dt<sup>2</sup>')} = 0.`, ...OD('(ds/dt)<sup>4</sup> + 2s d²s/dt² = 0', 2, 1, ['Here s depends on t: the derivatives are ds/dt and d²s/dt²', 'Highest derivative: d²s/dt² ⇒ order 2', 'Its power is 1 — the 4th power belongs to the LOWER derivative ds/dt and does not decide the degree'])},
 {id:'o3', topic:'od', src:'Book Ex 1(iii)', q:`Find the order and degree of (1 + ${DY})<sup>3</sup> = (${D2Y})<sup>2</sup>.`, ...OD('(1 + y′)<sup>3</sup> = (y″)<sup>2</sup>', 2, 2, ['Highest derivative: d²y/dx² ⇒ order 2', 'Expanding (1 + y′)³ gives only whole powers of y′ — a polynomial in the derivatives', 'The power of d²y/dx² is 2'])},
 {id:'o4', topic:'od', src:'Book Ex 1(iv)', q:'Find the order and degree of y dx + x log(y/x) dy − 2x dy = 0.', ...OD('y dx + x log(y/x) dy − 2x dy = 0', 1, 1, [`Divide by dx: y + x log(y/x) ${DY} − 2x ${DY} = 0`, 'log(y/x) has no derivative inside it, so the equation is a polynomial in dy/dx', 'Only dy/dx appears, to the power 1 ⇒ order 1, degree 1'])},
 {id:'o5', topic:'od', src:'Exercise 1 Q1', q:`Order and degree of x ${DY} + 2y = x<sup>2</sup>, x ≠ 0.`, ...OD('x y′ + 2y = x²', 1, 1, ['The only derivative is dy/dx ⇒ order 1', 'It appears to the power 1 (x² and 2y are not derivatives)'])},
 {id:'o6', topic:'od', src:'Exercise 1 Q2', q:`Order and degree of ${DY} + e<sup>y</sup> = 0.`, ...OD('y′ + e<sup>y</sup> = 0', 1, 1, ['Highest derivative dy/dx ⇒ order 1; its power is 1', 'e<sup>y</sup> involves y, NOT a derivative, so the equation is still a polynomial in dy/dx', 'Trap: the degree is "not defined" only when a DERIVATIVE sits inside e<sup>( )</sup>, log, sin …'])},
 {id:'o7', topic:'od', src:'Exercise 1 Q3', q:`Order and degree of ${D2Y} + ${DY} − 6y = 0.`, ...OD('y″ + y′ − 6y = 0', 2, 1, ['Highest derivative d²y/dx² ⇒ order 2', 'Its power is 1'])},
 {id:'o8', topic:'od', src:'Exercise 1 Q4', q:`Order and degree of (${DY})<sup>4</sup> + 3y(${D2Y}) = 0.`, ...OD('(y′)<sup>4</sup> + 3y y″ = 0', 2, 1, ['Highest derivative d²y/dx² ⇒ order 2', 'Its power is 1. The 4 belongs to the lower derivative dy/dx'])},
 {id:'o9', topic:'od', src:'Exercise 1 Q5', q:'Order and degree of (y‴)<sup>2</sup> + (y″)<sup>3</sup> + (y′)<sup>4</sup> + y<sup>5</sup> = 0.', ...OD('(y‴)² + (y″)³ + (y′)⁴ + y⁵ = 0', 3, 2, ['Highest derivative y‴ = d³y/dx³ ⇒ order 3', 'It is raised to the power 2; the bigger powers 3, 4, 5 sit on y″, y′ and y'])},
 {id:'o10', topic:'od', src:'Book § 3.10 (1)', q:`Order and degree of ${DY} + y/x = x<sup>3</sup>.`, ...OD('y′ + y/x = x³', 1, 1, ['Only dy/dx appears ⇒ order 1', 'Power 1'])},
 {id:'o11', topic:'od', src:'Book § 3.10 (2)', q:`Order and degree of ${D3Y} + x<sup>2</sup>(${D2Y})<sup>3</sup> = 0.`, ...OD('y‴ + x²(y″)³ = 0', 3, 1, ['Highest derivative d³y/dx³ ⇒ order 3', 'Its power is 1 — the cube is on the lower y″'])},
 {id:'o12', topic:'od', src:'Book § 3.10 (3)', q:`Order and degree of xy ${D2Y} + x(${DY})<sup>2</sup> − y ${DY} = 0.`, ...OD('xy y″ + x(y′)² − y y′ = 0', 2, 1, ['Highest derivative d²y/dx² ⇒ order 2', 'Its power is 1'])},
 {id:'o13', topic:'od', src:'Book § 3.10 (4)', q:`Order and degree of ${D2Y} + y<sup>2</sup> + e<sup>dy/dx</sup> = 0.`, ...OD('y″ + y² + e<sup>y′</sup> = 0', 2, null, ['Highest derivative d²y/dx² ⇒ order 2', 'e<sup>dy/dx</sup> = 1 + y′ + (y′)²/2! + … is not a polynomial in y′', 'A derivative sits in the exponent ⇒ the degree is not defined'])},
 {id:'o14', topic:'od', src:'Book § 3.10 (5)', q:`Order and degree of (${D3Y})<sup>2</sup> − 3 ${D2Y} + 2(${DY})<sup>4</sup> = y<sup>4</sup>.`, ...OD('(y‴)² − 3y″ + 2(y′)⁴ = y⁴', 3, 2, ['Highest derivative d³y/dx³ ⇒ order 3', 'It is squared; (y′)⁴ and y⁴ do not decide the degree'])},
 {id:'o15', topic:'od', src:'Practice', q:`Order and degree of ${D2Y} = [1 + (${DY})<sup>2</sup>]<sup>3/2</sup>.`, ...OD('y″ = [1 + (y′)²]<sup>3/2</sup>', 2, 2, ['Clean up first: square both sides ⇒ (y″)² = [1 + (y′)²]³', 'Now it is a polynomial in y′ and y″; highest derivative y″ ⇒ order 2', 'The power of y″ is 2'])},
 {id:'o16', topic:'od', src:'Practice (Book Ex 5\'s equation)', q:`Order and degree of y = x ${DY} + a ${DXY}.`, ...OD('y = x y′ + a/y′', 1, 2, ['dx/dy = 1 ÷ (dy/dx): multiply through by y′', 'yy′ = x(y′)² + a — only y′ appears ⇒ order 1', 'Highest power of y′ is 2 (reading it before clearing 1/y′ gives a wrong answer)'])},
 {id:'o17', topic:'od', src:'Practice', q:'Order and degree of (y″)<sup>1/3</sup> = (y′)<sup>1/2</sup>.', ...OD('(y″)<sup>1/3</sup> = (y′)<sup>1/2</sup>', 2, 2, ['Raise both sides to the power 6 (LCM of 3 and 2): (y″)² = (y′)³', 'Highest derivative y″ ⇒ order 2; its power is 2'])},
 {id:'o18', topic:'od', src:'Practice', q:'Order and degree of y‴ + 2 log(y′) = x.', ...OD('y‴ + 2 log(y′) = x', 3, null, ['Highest derivative y‴ ⇒ order 3', 'y′ sits inside log ⇒ not a polynomial in its derivatives', 'So the degree is not defined'])},
 {id:'o19', topic:'od', src:'Practice', q:'Order and degree of y″ + e<sup>y</sup> = (y′)<sup>3</sup>.', ...OD('y″ + e<sup>y</sup> = (y′)³', 2, 1, ['e<sup>y</sup> is a function of y only — allowed', 'Highest derivative y″ ⇒ order 2; its power is 1'])},
 {id:'o20', topic:'od', src:'MCQ', q:`The sum of the order and the degree of (${D3Y})<sup>4</sup> + x(${DY})<sup>5</sup> − y = 0 is (a) 4 (b) 5 (c) 7 (d) 8`, ...C('option', NaN, ['Highest derivative d³y/dx³ ⇒ order 3', 'Its power is 4 (the 5 is on dy/dx) ⇒ degree 4', 'Sum = 3 + 4 = 7', 'Answer: <b>(c) 7</b>'], {check:chkOptN('c', 7), ph:'a, b, c or d', ansText:'(c) 7'})},
 {id:'o21', topic:'od', src:'Assertion–Reason', q:`<b>A:</b> The degree of ${D2Y} + e<sup>dy/dx</sup> = 0 is not defined. <b>R:</b> The degree is defined only when the equation is a polynomial in its derivatives. (a) both true, R explains A (b) both true, R does not explain A (c) A true, R false (d) A false, R true`, ...C('option', NaN, ['e<sup>y′</sup> = 1 + y′ + (y′)²/2! + … is not a polynomial in y′, so A is true', 'R is exactly the rule used to decide A', 'Answer: <b>(a)</b>'], {check:chkOpt('a'), ph:'a, b, c or d', ansText:'(a)'})},
 {id:'o22', topic:'od', src:'Assertion–Reason', q:`<b>A:</b> The degree of (${DY})<sup>4</sup> + 3y ${D2Y} = 0 is 4. <b>R:</b> The degree is the highest power of the highest-order derivative. (a) both true, R explains A (b) both true, R does not explain A (c) A true, R false (d) A false, R true`, ...C('option', NaN, ['The highest derivative is y″ and its power is 1, so the degree is 1, not 4: A is false', 'R is the correct definition', 'Answer: <b>(d)</b>'], {check:chkOpt('d'), ph:'a, b, c or d', ansText:'(d)'})},
 {id:'o23', topic:'od', src:'Self-check', q:'Order and degree of (y″)<sup>3</sup> + (y′)<sup>4</sup> + y = 0.', ...OD('(y″)³ + (y′)⁴ + y = 0', 2, 3, ['Highest derivative y″ ⇒ order 2', 'Its power is 3 (the 4 is on the lower y′)'])},
 {id:'o24', topic:'od', src:'Self-check', q:'Order and degree of y‴ + e<sup>y″</sup> = 0.', ...OD('y‴ + e<sup>y″</sup> = 0', 3, null, ['Highest derivative y‴ ⇒ order 3', 'y″ sits in an exponent ⇒ not a polynomial ⇒ degree not defined'])},
 {id:'o25', topic:'od', src:'Self-check', q:'Order and degree of √(1 + (y′)<sup>2</sup>) = y″.', ...OD('√(1 + (y′)²) = y″', 2, 2, ['Square both sides: 1 + (y′)² = (y″)²', 'Highest derivative y″ ⇒ order 2; its power is 2'])},
 // ----- general and particular solutions -----
 {id:'g1', topic:'gp', src:'Book § 3.10.3', q:`${DY} = 1/x (x > 0) has the general solution y = log x + a. Find the particular solution whose curve passes through (1, 0).`, ...C('the particular solution', NaN, ['One arbitrary constant a — as many as the order (1)', 'Put x = 1, y = 0 in the SOLUTION: 0 = log 1 + a = 0 + a ⇒ a = 0', 'Answer: <b>y = log x</b> (a particular solution: no constant left)'], {check:chkPar((x, y) => 1 / x, 1, 0, 0.5), ph:'e.g. y = log x + 2', ansText:'y = log x', given:['general solution y = log x + a', 'point (1, 0)']})},
 {id:'g2', topic:'gp', src:'Book § 3.10.3', q:'y = ae<sup>2x</sup> + be<sup>−x</sup> is the general solution of y″ − y′ = 2y. Is y = 2e<sup>2x</sup> − 3e<sup>−x</sup> a general or a particular solution?', ...C('general or particular', NaN, ['The general solution has 2 arbitrary constants (order 2)', 'a = 2, b = −3 are fixed numbers: no arbitrary constant is left', 'Check: y′ = 4e<sup>2x</sup> + 3e<sup>−x</sup>, y″ = 8e<sup>2x</sup> − 3e<sup>−x</sup>, y″ − y′ = 4e<sup>2x</sup> − 6e<sup>−x</sup> = 2y ✓', 'Answer: <b>a particular solution</b>'], {check:chkWord(['particular']), ph:'general / particular', ansText:'particular'})},
 {id:'g3', topic:'gp', src:'MCQ', q:'The numbers of arbitrary constants in the general solution and in a particular solution of an equation of order 3 are (a) 3, 3 (b) 3, 0 (c) 0, 3 (d) 1, 0', ...C('option', NaN, ['General solution: as many independent constants as the order = 3', 'Particular solution: every constant fixed = 0', 'Answer: <b>(b)</b>'], {check:chkOpt('b'), ph:'a, b, c or d', ansText:'(b)'})},
 {id:'g4', topic:'gp', src:'Practice', q:`The general solution of ${DY} = 2y is y = Ae<sup>2x</sup>. Find the particular solution through (0, 3).`, ...C('the particular solution', NaN, ['Put x = 0, y = 3: 3 = Ae<sup>0</sup> = A', 'So A = 3', 'Answer: <b>y = 3e<sup>2x</sup></b>'], {check:chkPar((x, y) => 2 * y, 0, 3, 0.4), ph:'y = …', ansText:'y = 3e^(2x)', given:['y = Ae<sup>2x</sup>', 'point (0, 3)']})},
 {id:'g5', topic:'gp', src:'Self-check', q:'How many arbitrary constants are there in the general solution of a differential equation of order 2?', ...C('number of constants', 2, ['A general solution has as many independent arbitrary constants as the order', 'Answer: <b>2</b>'])},
 {id:'g6', topic:'gp', src:'Practice', q:`y = log x + a solves ${DY} = 1/x. Which value of a gives the solution curve through (e, 3)?`, ...C('a', 2, ['Put x = e, y = 3: 3 = log e + a = 1 + a', 'Answer: <b>a = 2</b> (the curve y = log x + 2)'])},
 {id:'g7', topic:'gp', src:'Practice', q:`Is y = Ae<sup>2x</sup> (A arbitrary) a general or a particular solution of ${DY} = 2y?`, ...C('general or particular', NaN, ['It contains one arbitrary constant A and the equation has order 1', 'It describes the whole family of solution curves', 'Answer: <b>general solution</b>'], {check:chkWord(['general']), ph:'general / particular', ansText:'general'})},
 // ----- verifying a solution -----
 {id:'v1', topic:'ver', src:'Book Ex 2', q:`Verify that y = ae<sup>bx</sup> is a solution of ${D2Y} − b<sup>2</sup>y = 0. Type y″ (then reveal the full verification).`, ...C('y″, then LHS = RHS', NaN, ['y = ae<sup>bx</sup> ⇒ dy/dx = abe<sup>bx</sup>', 'd²y/dx² = ab<sup>2</sup>e<sup>bx</sup>', 'LHS = ab<sup>2</sup>e<sup>bx</sup> − b<sup>2</sup>(ae<sup>bx</sup>) = 0 = RHS', 'Answer: <b>y″ = ab<sup>2</sup>e<sup>bx</sup> (= b<sup>2</sup>y)</b>; LHS = RHS, so y = ae<sup>bx</sup> is a solution'],
   {check:chkOn(['x', 'y', 'a', 'b', 'P'], () => { const a = U(0.5, 3), b = U(-1.5, 1.5), x = U(-1, 1); return {x, a, b, y:a * Math.exp(b * x), P:a * b * Math.exp(b * x)}; }, e => e.a * e.b * e.b * Math.exp(e.b * e.x)), ph:'y″ = …', ansText:'a b^2 e^(bx)', given:['y = ae<sup>bx</sup>', 'y″ − b²y = 0']})},
 {id:'v2', topic:'ver', src:'Book Ex 3', q:`Verify that y = ce<sup>−x³</sup> solves ${DY} + 3x<sup>2</sup>y = 0, and find the solution curve through (0, 5).`, ...C('the solution curve through (0, 5)', NaN, ['y = ce<sup>−x³</sup> ⇒ dy/dx = ce<sup>−x³</sup> · (−3x<sup>2</sup>)', 'LHS = −3x<sup>2</sup>ce<sup>−x³</sup> + 3x<sup>2</sup> · ce<sup>−x³</sup> = 0 = RHS ✓ (a solution for every c)', 'Through (0, 5): 5 = ce<sup>0</sup> ⇒ c = 5', 'Answer: <b>y = 5e<sup>−x³</sup></b>'],
   {check:chkPar((x, y) => -3 * x * x * y, 0, 5, 0.6), ph:'y = …', ansText:'y = 5e^(-x^3)', given:['y = ce<sup>−x³</sup>', 'point (0, 5)']})},
 {id:'v3', topic:'ver', src:'Book Ex 4', q:`Verify that y = 1/x − log x is a solution of x<sup>2</sup> ${D2Y} + x ${DY} − y = log x. Type y″.`, ...C('y″, then LHS = RHS', NaN, ['y = 1/x − log x ⇒ y′ = −1/x<sup>2</sup> − 1/x', 'y″ = 2/x<sup>3</sup> + 1/x<sup>2</sup>', 'LHS = x<sup>2</sup>(2/x<sup>3</sup> + 1/x<sup>2</sup>) + x(−1/x<sup>2</sup> − 1/x) − (1/x − log x) = (2/x + 1) + (−1/x − 1) − 1/x + log x = log x = RHS', 'Answer: <b>y″ = 2/x<sup>3</sup> + 1/x<sup>2</sup></b>; LHS = log x = RHS ⇒ a solution'],
   {check:chkOn(['x', 'y', 'P'], () => { const x = U(0.4, 3); return {x, y:1 / x - Math.log(x), P:-1 / (x * x) - 1 / x}; }, e => 2 / e.x ** 3 + 1 / e.x ** 2), ph:'y″ = …', ansText:'2/x^3 + 1/x^2', given:['y = 1/x − log x']})},
 {id:'v4', topic:'ver', src:'Book Ex 5', q:`Show that y<sup>2</sup> = 4ax is a solution of y = x ${DY} + a ${DXY}. Type dy/dx.`, ...C('dy/dx, then RHS = LHS', NaN, ['Differentiate y<sup>2</sup> = 4ax: 2y y′ = 4a ⇒ y′ = 2a/y', 'So x y′ = 2ax/y, and dx/dy = 1/y′ = y/(2a) ⇒ a dx/dy = y/2', 'RHS = 2ax/y + y/2 = (4ax + y<sup>2</sup>)/(2y) = 2y<sup>2</sup>/(2y) = y = LHS (using 4ax = y<sup>2</sup>)', 'Answer: <b>dy/dx = 2a/y (= y/(2x))</b>; RHS = y = LHS ⇒ a solution'],
   {check:chkOn(['x', 'y', 'a'], () => { const a = U(0.5, 2), x = U(0.3, 3); return {x, a, y:sg() * Math.sqrt(4 * a * x)}; }, e => 2 * e.a / e.y), ph:'dy/dx = …', ansText:'2a/y', given:['y² = 4ax']})},
 {id:'v5', topic:'ver', src:'Exercise 2 Q1', q:`Verify that y = ae<sup>−x</sup> solves ${DY} + y = 0. Type dy/dx.`, ...C('dy/dx, then LHS = RHS', NaN, ['y = ae<sup>−x</sup> ⇒ dy/dx = −ae<sup>−x</sup>', 'LHS = −ae<sup>−x</sup> + ae<sup>−x</sup> = 0 = RHS', 'Answer: <b>dy/dx = −ae<sup>−x</sup> (= −y)</b>; LHS = RHS = 0, so y = ae<sup>−x</sup> is a solution'],
   {check:chkOn(['x', 'y', 'a'], () => { const a = U(-3, 3), x = U(-1, 1); return {x, a, y:a * Math.exp(-x)}; }, e => -e.a * Math.exp(-e.x)), ph:'dy/dx = …', ansText:'-a e^(-x)', given:['y = ae<sup>−x</sup>']})},
 {id:'v6', topic:'ver', src:'Exercise 2 Q2', q:`Verify that y = √(1 + x<sup>2</sup>) solves ${DY} = xy/(1 + x<sup>2</sup>). Type dy/dx.`, ...C('dy/dx, then LHS = RHS', NaN, ['y = (1 + x<sup>2</sup>)<sup>1/2</sup> ⇒ dy/dx = ½(1 + x<sup>2</sup>)<sup>−1/2</sup> · 2x = x/√(1 + x<sup>2</sup>)', 'RHS = x√(1 + x<sup>2</sup>)/(1 + x<sup>2</sup>) = x/√(1 + x<sup>2</sup>) (since 1 + x<sup>2</sup> = (√(1 + x<sup>2</sup>))<sup>2</sup>) = LHS', 'Answer: <b>dy/dx = x/√(1 + x<sup>2</sup>)</b> = RHS ⇒ a solution'],
   {check:chkOn(['x', 'y'], () => { const x = U(-2, 2); return {x, y:Math.sqrt(1 + x * x)}; }, e => e.x / Math.sqrt(1 + e.x * e.x)), ph:'dy/dx = …', ansText:'x/sqrt(1+x^2)', given:['y = √(1 + x²)']})},
 {id:'v7', topic:'ver', src:'Exercise 2 Q3', q:`Verify that xy = log y + c solves ${DY} = y<sup>2</sup>/(1 − xy), xy ≠ 1. Differentiate implicitly and type dy/dx in terms of x and y.`, ...C('dy/dx', NaN, ['Differentiate xy = log y + c (product rule on xy): y + x y′ = y′/y', 'Multiply by y: y<sup>2</sup> + xy y′ = y′ ⇒ y′(1 − xy) = y<sup>2</sup>', 'Answer: <b>dy/dx = y<sup>2</sup>/(1 − xy)</b> — exactly the given equation, so it is a solution'],
   {check:chkOn(['x', 'y'], () => { const x = U(-1, 1), y = U(0.3, 2.5); return Math.abs(1 - x * y) < 0.15 ? null : {x, y}; }, e => e.y * e.y / (1 - e.x * e.y)), ph:'dy/dx = …', ansText:'y^2/(1 - xy)', given:['xy = log y + c']})},
 {id:'v8', topic:'ver', src:'Exercise 2 Q4', q:'Verify that ax<sup>2</sup> + by<sup>2</sup> = 1 solves x(yy<sub>2</sub> + y<sub>1</sub><sup>2</sup>) = yy<sub>1</sub>. Type y<sub>1</sub> = dy/dx.', ...C('y₁, then the identity', NaN, ['Differentiate: 2ax + 2by y<sub>1</sub> = 0 ⇒ ax = −by y<sub>1</sub> … (1), so y<sub>1</sub> = −ax/(by)', 'Differentiate (1) again (product rule on y · y<sub>1</sub>): a = −b(y<sub>1</sub><sup>2</sup> + y y<sub>2</sub>) … (2)', 'Multiply (2) by x: ax = −bx(yy<sub>2</sub> + y<sub>1</sub><sup>2</sup>). Compare with (1): −bx(yy<sub>2</sub> + y<sub>1</sub><sup>2</sup>) = −by y<sub>1</sub>; divide by −b', 'Answer: <b>y<sub>1</sub> = −ax/(by)</b>, and x(yy<sub>2</sub> + y<sub>1</sub><sup>2</sup>) = yy<sub>1</sub> holds ⇒ a solution'],
   {check:chkOn(['x', 'y', 'a', 'b'], () => { const a = U(0.2, 1), b = U(0.2, 1), x = U(-0.9, 0.9); return {x, a, b, y:sg() * Math.sqrt((1 - a * x * x) / b)}; }, e => -e.a * e.x / (e.b * e.y)), ph:'y1 = …', ansText:'-ax/(by)', given:['ax² + by² = 1']})},
 {id:'v9', topic:'ver', src:'Exercise 2 Q5', q:'Verify that y = (a + bx)e<sup>2x</sup> solves y<sub>2</sub> − 4y<sub>1</sub> + 4y = 0. Type y<sub>2</sub> (in x, or in y and y<sub>1</sub>).', ...C('y₂, then LHS = 0', NaN, ['y<sub>1</sub> = be<sup>2x</sup> + 2(a + bx)e<sup>2x</sup> = be<sup>2x</sup> + 2y ⇒ be<sup>2x</sup> = y<sub>1</sub> − 2y … (1)', 'y<sub>2</sub> = 2be<sup>2x</sup> + 2y<sub>1</sub> = 2(y<sub>1</sub> − 2y) + 2y<sub>1</sub> = 4y<sub>1</sub> − 4y (using (1))', 'So y<sub>2</sub> − 4y<sub>1</sub> + 4y = 0', 'Answer: <b>y<sub>2</sub> = 4y<sub>1</sub> − 4y = 4(a + b + bx)e<sup>2x</sup></b>; LHS = 0 = RHS'],
   {check:chkOn(['x', 'y', 'a', 'b', 'P'], () => { const a = U(-3, 3), b = U(-3, 3), x = U(-1, 1), y = (a + b * x) * Math.exp(2 * x); return {x, a, b, y, P:b * Math.exp(2 * x) + 2 * y}; }, e => 4 * (e.a + e.b + e.b * e.x) * Math.exp(2 * e.x)), ph:'y2 = …', ansText:'4y1 - 4y', given:['y = (a + bx)e<sup>2x</sup>']})},
 {id:'v10', topic:'ver', src:'Exercise 2 Q6', q:`Verify that x<sup>2</sup> = 2y<sup>2</sup> log y solves (x<sup>2</sup> + y<sup>2</sup>) ${DY} − xy = 0. Type dy/dx.`, ...C('dy/dx', NaN, ['Differentiate (product rule on the right): 2x = (4y log y + 2y<sup>2</sup> · 1/y) y′ = (4y log y + 2y) y′', '⇒ y′ = x/(2y log y + y). From the relation, 2y log y = x<sup>2</sup>/y', 'So y′ = x/(x<sup>2</sup>/y + y) = xy/(x<sup>2</sup> + y<sup>2</sup>) ⇒ (x<sup>2</sup> + y<sup>2</sup>) y′ − xy = 0', 'Answer: <b>dy/dx = xy/(x<sup>2</sup> + y<sup>2</sup>)</b> ⇒ a solution'],
   {check:chkOn(['x', 'y'], () => { const y = U(1.1, 3); return {y, x:sg() * Math.sqrt(2 * y * y * Math.log(y))}; }, e => e.x * e.y / (e.x * e.x + e.y * e.y)), ph:'dy/dx = …', ansText:'xy/(x^2 + y^2)', given:['x² = 2y² log y']})},
 {id:'v11', topic:'ver', src:'Exercise 2 Q7', q:`Verify that y = ke<sup>x</sup> − 1 solves ${DY} = y + 1, and find k so that the solution curve passes through (0, 1).`, ...C('k', 2, ['dy/dx = ke<sup>x</sup>, and y + 1 = ke<sup>x</sup> − 1 + 1 = ke<sup>x</sup>: LHS = RHS for every k', 'Through (0, 1): 1 = ke<sup>0</sup> − 1 = k − 1', 'Answer: <b>k = 2</b> (the curve y = 2e<sup>x</sup> − 1)'])},
 {id:'v12', topic:'ver', src:'Practice', q:'Verify that y = Ax + B/x is the general solution of x<sup>2</sup>y″ + xy′ − y = 0. Type y″.', ...C('y″, then LHS = 0', NaN, ['y′ = A − B/x<sup>2</sup>, y″ = 2B/x<sup>3</sup>', 'LHS = x<sup>2</sup> · 2B/x<sup>3</sup> + x(A − B/x<sup>2</sup>) − (Ax + B/x) = 2B/x + Ax − B/x − Ax − B/x = 0 = RHS', 'Two independent constants for an order-2 equation ⇒ it is the general solution', 'Answer: <b>y″ = 2B/x<sup>3</sup></b>; LHS = 0 = RHS'],
   {check:chkOn(['x', 'y', 'A', 'B'], () => { const A = U(-3, 3), B = U(-3, 3), x = U(0.4, 3); return {x, A, B, y:A * x + B / x}; }, e => 2 * e.B / e.x ** 3), ph:'y″ = …', ansText:'2B/x^3', given:['y = Ax + B/x']})},
 {id:'v13', topic:'ver', src:'Practice', q:`Verify that xy = c<sup>2</sup> satisfies x ${DY} + y = 0. Type dy/dx in terms of x and y.`, ...C('dy/dx', NaN, ['Differentiate xy = c<sup>2</sup> (product rule): x y′ + y · 1 = 0', 'That is the given equation itself ⇒ a solution for every c (so it is the general solution)', 'Answer: <b>dy/dx = −y/x</b>'],
   {check:chkOn(['x', 'y'], () => { const s = sg(); return {x:s * U(0.3, 3), y:s * U(0.3, 3)}; }, e => -e.y / e.x), ph:'dy/dx = …', ansText:'-y/x', given:['xy = c²']})},
 {id:'v14', topic:'ver', src:'MCQ', q:`Which function is a solution of ${D2Y} − 4y = 0? (a) e<sup>4x</sup> (b) e<sup>−2x</sup> (c) x<sup>2</sup> (d) 2x`, ...C('option', NaN, ['Put each into y″ − 4y', '(a) e<sup>4x</sup>: 16e<sup>4x</sup> − 4e<sup>4x</sup> ≠ 0', '(b) e<sup>−2x</sup>: y″ = 4e<sup>−2x</sup> ⇒ 4e<sup>−2x</sup> − 4e<sup>−2x</sup> = 0 ✓', '(c) x<sup>2</sup>: 2 − 4x<sup>2</sup> ≠ 0; (d) 2x: −8x ≠ 0', 'Answer: <b>(b)</b>'], {check:chkOpt('b'), ph:'a, b, c or d', ansText:'(b)'})},
 {id:'v15', topic:'ver', src:'Competency', q:`y = ke<sup>x</sup> − 1 solves ${DY} = y + 1. Which value of k gives the solution curve through (0, 4)?`, ...C('k', 5, ['y′ = ke<sup>x</sup> = (ke<sup>x</sup> − 1) + 1 = y + 1 ✓ for every k', 'At (0, 4): 4 = k − 1', 'Answer: <b>k = 5</b> (the curve y = 5e<sup>x</sup> − 1)'])},
 {id:'v16', topic:'ver', src:'Self-check', q:'Is y = e<sup>−3x</sup> a solution of y″ + 2y′ − 3y = 0? (yes / no)', ...C('yes or no', NaN, ['y′ = −3e<sup>−3x</sup>, y″ = 9e<sup>−3x</sup>', 'LHS = (9 − 6 − 3)e<sup>−3x</sup> = 0', 'Answer: <b>yes</b>'], {check:chkYN(true), ph:'yes / no', ansText:'yes'})},
 {id:'v17', topic:'ver', src:'Self-check', q:'Is y = x<sup>2</sup> a solution of xy′ = 2y? (yes / no)', ...C('yes or no', NaN, ['y′ = 2x', 'LHS = x · 2x = 2x<sup>2</sup> = 2y = RHS', 'Answer: <b>yes</b>'], {check:chkYN(true), ph:'yes / no', ansText:'yes'})},
 {id:'v18', topic:'ver', src:'Practice', q:'Is y = e<sup>3x</sup> a solution of y″ + 2y′ − 3y = 0? (yes / no)', ...C('yes or no', NaN, ['y′ = 3e<sup>3x</sup>, y″ = 9e<sup>3x</sup>', 'LHS = (9 + 6 − 3)e<sup>3x</sup> = 12e<sup>3x</sup> ≠ 0', 'Answer: <b>no</b> (e<sup>x</sup> and e<sup>−3x</sup> are the exponential solutions)'], {check:chkYN(false), ph:'yes / no', ansText:'no'})},
 // ----- forming a differential equation -----
 {id:'f1', topic:'form', src:'Book § 3.11', q:'Form the differential equation of the family of straight lines y = mx + c (m, c arbitrary).', ...FM(FAMS.line, ['Two constants ⇒ differentiate twice', 'y′ = m (c has gone)', 'y″ = 0 (m has gone)'], 'd²y/dx² = 0', "y'' = 0")},
 {id:'f2', topic:'form', src:'Book § 3.11', q:'Differentiate the circle (x − 2)<sup>2</sup> + (y − 3)<sup>2</sup> = 25 and type dy/dx in terms of x and y.', ...C('dy/dx', NaN, ['Differentiate both sides with respect to x: 2(x − 2) + 2(y − 3) y′ = 0', 'Solve for y′ (y ≠ 3)', 'Answer: <b>dy/dx = (2 − x)/(y − 3)</b> — one member of the family of circles'],
   {check:chkOn(['x', 'y'], () => { const t = U(0, 2 * Math.PI), y = 3 + 5 * Math.sin(t); return Math.abs(y - 3) < 0.5 ? null : {x:2 + 5 * Math.cos(t), y}; }, e => (2 - e.x) / (e.y - 3)), ph:'dy/dx = …', ansText:'(2 - x)/(y - 3)', given:['(x − 2)² + (y − 3)² = 25']})},
 {id:'f3', topic:'form', src:'Book Ex 6', q:'Form the differential equation of the parabolas with vertex at the origin and axis along the positive y-axis.', ...FM(FAMS.par6, ['Family: x<sup>2</sup> = 4ay … (1) — one constant a', 'Differentiate: 2x = 4a y′ ⇒ 4a = 2x/y′ … (2)', 'Put (2) in (1): x<sup>2</sup> = (2x/y′) y ⇒ x y′ = 2y'], 'x dy/dx = 2y', "x y' = 2y")},
 {id:'f4', topic:'form', src:'Book Ex 7', q:'Form the differential equation of y = ae<sup>bx</sup> (a, b arbitrary).', ...FM(FAMS.exp7, ['Two constants ⇒ differentiate twice', 'y′ = abe<sup>bx</sup> = by ⇒ b = y′/y … (2)', 'y″ = by′ = (y′/y) y′ (using (2))'], 'y d²y/dx² = (dy/dx)²', "y y'' = (y')^2")},
 {id:'f5', topic:'form', src:'Book Ex 8', q:'Form the differential equation of the hyperbolas with foci on the x-axis and centre at the origin.', ...FM(FAMS.hyp8, ['Family: x<sup>2</sup>/a<sup>2</sup> − y<sup>2</sup>/b<sup>2</sup> = 1 — two constants', 'Differentiate: 2x/a<sup>2</sup> − 2yy′/b<sup>2</sup> = 0 ⇒ yy′/x = b<sup>2</sup>/a<sup>2</sup> (a constant) … (2)', 'Differentiate (2) with the quotient rule: [x(yy″ + (y′)<sup>2</sup>) − yy′]/x<sup>2</sup> = 0'], 'xy y″ + x(y′)² − yy′ = 0', "x y y'' + x (y')^2 - y y' = 0")},
 {id:'f6', topic:'form', src:'Exercise 3 Q1', q:'Form the differential equation of x<sup>2</sup> − y<sup>2</sup> = a<sup>2</sup> (a arbitrary).', ...FM(FAMS.q1, ['One constant ⇒ differentiate once', '2x − 2y y<sub>1</sub> = 0 — the constant a has already gone'], 'y y₁ = x', 'y y1 = x')},
 {id:'f7', topic:'form', src:'Exercise 3 Q2', q:'Find the differential equation of the family of circles with centre at the origin.', ...FM(FAMS.q2, ['Family: x<sup>2</sup> + y<sup>2</sup> = r<sup>2</sup> (one constant r)', 'Differentiate: 2x + 2y y<sub>1</sub> = 0'], 'x + y y₁ = 0', 'x + y y1 = 0')},
 {id:'f8', topic:'form', src:'Exercise 3 Q3', q:'Form the differential equation of the circles with centre on the y-axis that pass through the origin.', ...FM(FAMS.q3, ['Centre (0, k), through (0, 0) ⇒ radius k: x<sup>2</sup> + (y − k)<sup>2</sup> = k<sup>2</sup> ⇒ x<sup>2</sup> + y<sup>2</sup> − 2ky = 0 … (1)', 'Differentiate: 2x + 2yy<sub>1</sub> − 2ky<sub>1</sub> = 0 ⇒ k = (x + yy<sub>1</sub>)/y<sub>1</sub>', 'Put k in (1): x<sup>2</sup> + y<sup>2</sup> − 2y(x + yy<sub>1</sub>)/y<sub>1</sub> = 0 ⇒ (x<sup>2</sup> + y<sup>2</sup>)y<sub>1</sub> − 2xy − 2y<sup>2</sup>y<sub>1</sub> = 0'], '(x² − y²) y₁ − 2xy = 0', '(x^2 - y^2) y1 - 2xy = 0')},
 {id:'f9', topic:'form', src:'Exercise 3 Q4', q:'Form the differential equation of y = e<sup>2x</sup>(a + bx) (a, b arbitrary).', ...FM(FAMS.q4, ['Two constants ⇒ differentiate twice', 'y<sub>1</sub> = 2e<sup>2x</sup>(a + bx) + be<sup>2x</sup> = 2y + be<sup>2x</sup> ⇒ be<sup>2x</sup> = y<sub>1</sub> − 2y … (1)', 'y<sub>2</sub> = 2y<sub>1</sub> + 2be<sup>2x</sup> = 2y<sub>1</sub> + 2(y<sub>1</sub> − 2y) = 4y<sub>1</sub> − 4y'], 'y₂ − 4y₁ + 4y = 0', 'y2 - 4y1 + 4y = 0')},
 {id:'f10', topic:'form', src:'Exercise 3 Q5', q:'Find the differential equation of the parabolas with vertex at the origin and focus on the positive x-axis.', ...FM(FAMS.q5, ['Family: y<sup>2</sup> = 4ax, a > 0 (one constant)', 'Differentiate: 2y y<sub>1</sub> = 4a', 'Put 4a in the family: y<sup>2</sup> = (2y y<sub>1</sub>)x'], '2xy dy/dx − y² = 0', '2x y y1 - y^2 = 0')},
 {id:'f11', topic:'form', src:'Exercise 3 Q6', q:'Form the differential equation of the ellipses with foci on the x-axis and centre at the origin.', ...FM(FAMS.q6, ['Family: x<sup>2</sup>/a<sup>2</sup> + y<sup>2</sup>/b<sup>2</sup> = 1 (two constants) ⇒ differentiate twice', 'First: 2x/a<sup>2</sup> + 2yy<sub>1</sub>/b<sup>2</sup> = 0 ⇒ yy<sub>1</sub>/x = −b<sup>2</sup>/a<sup>2</sup> … (1)', 'The right side of (1) is a constant: differentiate (1) with the quotient rule: [x(yy<sub>2</sub> + y<sub>1</sub><sup>2</sup>) − yy<sub>1</sub>]/x<sup>2</sup> = 0'], 'x(y y₂ + y₁²) = y y₁', 'x (y y2 + y1^2) = y y1')},
 {id:'f12', topic:'form', src:'Practice', q:'Form the differential equation of y = Ax<sup>2</sup> + Bx (A, B arbitrary).', ...FM(FAMS.axb, ['y′ = 2Ax + B, y″ = 2A ⇒ A = y″/2, B = y′ − xy″', 'Put them in y: y = x<sup>2</sup>y″/2 + x(y′ − xy″) = xy′ − x<sup>2</sup>y″/2', 'Multiply by 2 and collect'], 'x² y″ − 2x y′ + 2y = 0', "x^2 y'' - 2x y' + 2y = 0")},
 {id:'f13', topic:'form', src:'Practice', q:'Form the differential equation of y = Ae<sup>3x</sup> + Be<sup>−3x</sup>.', ...FM(FAMS.e3, ['y′ = 3Ae<sup>3x</sup> − 3Be<sup>−3x</sup>', 'y″ = 9Ae<sup>3x</sup> + 9Be<sup>−3x</sup> = 9y'], 'y″ = 9y', "y'' = 9y")},
 {id:'f14', topic:'form', src:'Practice', q:'Form the differential equation of y = Ae<sup>2x</sup> + Be<sup>3x</sup>.', ...FM(FAMS.e23, ['y′ = 2Ae<sup>2x</sup> + 3Be<sup>3x</sup>, y″ = 4Ae<sup>2x</sup> + 9Be<sup>3x</sup>', 'Try y″ − 5y′ = −6Ae<sup>2x</sup> − 6Be<sup>3x</sup> = −6y'], 'y″ − 5y′ + 6y = 0', "y'' - 5y' + 6y = 0")},
 {id:'f15', topic:'form', src:'Competency', q:'Find the differential equation of all straight lines through the origin (and check it on y = 3x).', ...FM(FAMS.mx, ['Family y = mx (one constant)', 'y′ = m = y/x', 'Check on y = 3x: x · 3 − 3x = 0 ✓'], 'x dy/dx − y = 0', "x y' - y = 0")},
 {id:'f16', topic:'form', src:'Book § 3.10.3', q:'Form the differential equation whose general solution is y = ae<sup>2x</sup> + be<sup>−x</sup>.', ...FM(FAMS.e21, ['y′ = 2ae<sup>2x</sup> − be<sup>−x</sup>, y″ = 4ae<sup>2x</sup> + be<sup>−x</sup>', 'y″ − y′ = 2ae<sup>2x</sup> + 2be<sup>−x</sup> = 2y'], 'y″ − y′ − 2y = 0', "y'' - y' - 2y = 0")},
 {id:'f17', topic:'form', src:'MCQ', q:'The order of the differential equation of all circles of a fixed radius r (centre anywhere) is (a) 1 (b) 2 (c) 3 (d) 4', ...C('option', NaN, ['(x − h)<sup>2</sup> + (y − k)<sup>2</sup> = r<sup>2</sup>: the centre (h, k) gives 2 arbitrary constants', 'r is given, not arbitrary (the equation is [1 + (y′)<sup>2</sup>]<sup>3</sup> = r<sup>2</sup>(y″)<sup>2</sup>)', 'Answer: <b>(b) 2</b>'], {check:chkOptN('b', 2), ph:'a, b, c or d', ansText:'(b)'})},
 {id:'f18', topic:'form', src:'Assertion–Reason', q:'<b>A:</b> The differential equation of y = ae<sup>x + b</sup> (a, b arbitrary) has order 2. <b>R:</b> The order equals the number of independent arbitrary constants. (a) both true, R explains A (b) both true, R does not explain A (c) A true, R false (d) A false, R true', ...C('option', NaN, ['y = ae<sup>b</sup> · e<sup>x</sup> = Ce<sup>x</sup>: a and b join into ONE constant', 'So y′ = y, order 1: A is false; R is true', 'Answer: <b>(d)</b>'], {check:chkOpt('d'), ph:'a, b, c or d', ansText:'(d)'})},
 {id:'f19', topic:'form', src:'Self-check', q:'Form the differential equation of y = Ae<sup>−2x</sup>.', ...FM(FAMS.em2, ['y′ = −2Ae<sup>−2x</sup> = −2y'], 'y′ + 2y = 0', "y' + 2y = 0")},
 {id:'f20', topic:'form', src:'Self-check', q:'Form the differential equation of y = ax + a<sup>2</sup>.', ...FM(FAMS.clair, ['One constant: y′ = a', 'Put a = y′ in the family'], 'y = x y′ + (y′)² (order 1, degree 2)', "y = x y' + (y')^2")},
 {id:'f21', topic:'form', src:'Self-check', q:'Form the differential equation of y<sup>2</sup> = 4a(x − b) (a, b arbitrary).', ...FM(FAMS.par2, ['Two constants ⇒ differentiate twice', '2yy′ = 4a (b has gone)', 'Differentiate again: 2(y′)<sup>2</sup> + 2yy″ = 0 (a has gone)'], 'y y″ + (y′)² = 0', "y y'' + (y')^2 = 0")},
 // ----- solving by separating the variables -----
 {id:'s1', topic:'sep', src:'Book Ex 9', q:`Find the general solution of ${DY} + y = 1 (y ≠ 1).`, ...C('the general solution', NaN, ['Case 2: dy/dx = 1 − y ⇒ dy/(y − 1) = −dx', 'Integrate: log|y − 1| = −x + c', 'y − 1 = ±e<sup>c</sup>e<sup>−x</sup>; write k = ±e<sup>c</sup>', 'Answer: <b>y = ke<sup>−x</sup> + 1</b>'], {check:chkGen((x, y) => 1 - y, [[0, 2], [0.3, 4], [-0.5, 1.5]]), ph:'y = … (with a constant c)', ansText:'y = ke^(-x) + 1'})},
 {id:'s2', topic:'sep', src:'Book Ex 10', q:'Solve y log y dx − x dy = 0.', ...C('the general solution', NaN, ['Separate: dx/x = dy/(y log y)', 'Right side: put log y = t, dy/y = dt ⇒ ∫dt/t = log|log y|', 'log|x| + log c = log|log y| ⇒ cx = log y', 'Answer: <b>y = e<sup>cx</sup></b> (i.e. log y = cx)'], {check:chkGen((x, y) => y * Math.log(y) / x, [[1, Math.E], [1, 2], [0.5, 3]]), ph:'y = …', ansText:'y = e^(cx)'})},
 {id:'s3', topic:'sep', src:'Book Ex 11', q:`Solve ${DY} = e<sup>x + y</sup> + x<sup>2</sup>e<sup>y</sup>.`, ...C('the general solution', NaN, ['Factor: dy/dx = e<sup>y</sup>(e<sup>x</sup> + x<sup>2</sup>)', 'Separate: e<sup>−y</sup> dy = (e<sup>x</sup> + x<sup>2</sup>) dx', 'Integrate: −e<sup>−y</sup> = e<sup>x</sup> + x<sup>3</sup>/3 + c', 'Answer: <b>e<sup>x</sup> + e<sup>−y</sup> + x<sup>3</sup>/3 = C</b> (C = −c)'], {check:chkGen((x, y) => Math.exp(y) * (Math.exp(x) + x * x), [[0, -1], [0, -2], [0.5, -1.5]], 0.2), ph:'… = C', ansText:'e^x + e^(-y) + x^3/3 = C'})},
 {id:'s4', topic:'sep', src:'Book Ex 12', q:`Find the particular solution of ${DY} = x(2 log x + 1), given y = 0 when x = 2.`, ...C('the particular solution', NaN, ['Case 1: y = 2∫x log x dx + ∫x dx', 'By parts (log x first): ∫x log x dx = (x<sup>2</sup>/2) log x − x<sup>2</sup>/4', 'y = x<sup>2</sup> log x − x<sup>2</sup>/2 + x<sup>2</sup>/2 + c = x<sup>2</sup> log x + c', 'At (2, 0): 0 = 4 log 2 + c ⇒ c = −4 log 2', 'Answer: <b>y = x<sup>2</sup> log x − 4 log 2</b>'], {check:chkPar((x, y) => x * (2 * Math.log(x) + 1), 2, 0, 0.5), ph:'y = …', ansText:'y = x^2 log x - 4 log 2', given:['dy/dx = x(2 log x + 1)', 'y(2) = 0']})},
 {id:'s5', topic:'sep', src:'Exercise 4 Q1', q:`General solution of ${DY} = (e<sup>x</sup> + 1)y.`, ...C('the general solution', NaN, ['Separate: dy/y = (e<sup>x</sup> + 1) dx', 'Integrate: log|y| = e<sup>x</sup> + x + c', 'Answer: <b>log|y| = e<sup>x</sup> + x + c</b> (or y = Ae<sup>e<sup>x</sup> + x</sup>)'], {check:chkGen((x, y) => (Math.exp(x) + 1) * y, [[0, 1], [0, 2], [0.5, -0.5]]), ph:'… + c', ansText:'log|y| = e^x + x + c'})},
 {id:'s6', topic:'sep', src:'Exercise 4 Q2', q:`General solution of x<sup>5</sup> ${DY} = −y<sup>5</sup>.`, ...C('the general solution', NaN, ['Separate: y<sup>−5</sup> dy = −x<sup>−5</sup> dx', 'Integrate: y<sup>−4</sup>/(−4) = −x<sup>−4</sup>/(−4) + c ⇒ −1/(4y<sup>4</sup>) = 1/(4x<sup>4</sup>) + c', 'Multiply by −4: 1/x<sup>4</sup> + 1/y<sup>4</sup> = −4c = C; multiply by x<sup>4</sup>y<sup>4</sup>', 'Answer: <b>x<sup>4</sup> + y<sup>4</sup> = Cx<sup>4</sup>y<sup>4</sup></b>'], {check:chkGen((x, y) => -(y ** 5) / x ** 5, [[1, 0.8], [1.5, 1], [2, 2]], 0.2), ph:'… = C …', ansText:'x^4 + y^4 = C x^4 y^4'})},
 {id:'s7', topic:'sep', src:'Exercise 4 Q3', q:`General solution of ${DY} = (x + 1)/(2 − y).`, ...C('the general solution', NaN, ['Separate: (2 − y) dy = (x + 1) dx', 'Integrate: 2y − y<sup>2</sup>/2 = x<sup>2</sup>/2 + x + c', 'Multiply by −2 and collect: x<sup>2</sup> + y<sup>2</sup> + 2x − 4y + 2c = 0; write C for 2c', 'Answer: <b>x<sup>2</sup> + y<sup>2</sup> + 2x − 4y + C = 0</b> (circles with centre (−1, 2))'], {check:chkGen((x, y) => (x + 1) / (2 - y), [[0, 0], [1, 0], [0, 4]]), ph:'… + C = 0', ansText:'x^2 + y^2 + 2x - 4y + C = 0'})},
 {id:'s8', topic:'sep', src:'Exercise 4 Q4', q:'General solution of x(e<sup>2y</sup> − 1) dy + (x<sup>2</sup> − 1)e<sup>y</sup> dx = 0.', ...C('the general solution', NaN, ['Divide by xe<sup>y</sup>: (e<sup>2y</sup> − 1)/e<sup>y</sup> dy = −(x<sup>2</sup> − 1)/x dx ⇒ (e<sup>y</sup> − e<sup>−y</sup>) dy = −(x − 1/x) dx', 'Integrate: e<sup>y</sup> + e<sup>−y</sup> = −x<sup>2</sup>/2 + log|x| + c (note ∫−e<sup>−y</sup> dy = +e<sup>−y</sup>)', 'Answer: <b>e<sup>y</sup> + e<sup>−y</sup> + x<sup>2</sup>/2 − log|x| = c</b>'], {check:chkGen((x, y) => -(x * x - 1) * Math.exp(y) / (x * (Math.exp(2 * y) - 1)), [[2, 1], [0.5, 1], [2, -1]]), ph:'… = c', ansText:'e^y + e^(-y) + x^2/2 - log|x| = c'})},
 {id:'s9', topic:'sep', src:'Exercise 4 Q5', q:'General solution of e<sup>x</sup>√(1 − y<sup>2</sup>) dx + (y/x) dy = 0.', ...C('the general solution', NaN, ['Multiply by x/√(1 − y<sup>2</sup>): xe<sup>x</sup> dx = −y/√(1 − y<sup>2</sup>) dy', 'Left by parts (u = x, v′ = e<sup>x</sup>): ∫xe<sup>x</sup> dx = xe<sup>x</sup> − e<sup>x</sup>', 'Right: put t = 1 − y<sup>2</sup>, dt = −2y dy: ∫dt/(2√t) = √t = √(1 − y<sup>2</sup>)', 'Answer: <b>xe<sup>x</sup> − e<sup>x</sup> = √(1 − y<sup>2</sup>) + c</b>'], {check:chkGen((x, y) => -x * Math.exp(x) * Math.sqrt(1 - y * y) / y, [[0.3, 0.6], [0.3, -0.7], [0.5, 0.9]], 0.15), ph:'… + c', ansText:'x e^x - e^x = sqrt(1 - y^2) + c'})},
 {id:'s10', topic:'sep', src:'Exercise 4 Q6', q:`Find the curve through (1, −1) whose differential equation is xy ${DY} = (x + 2)(y + 2).`, ...C('the curve', NaN, ['Separate: y/(y + 2) dy = (x + 2)/x dx ⇒ (1 − 2/(y + 2)) dy = (1 + 2/x) dx', 'Integrate: y − 2 log|y + 2| = x + 2 log|x| + c', 'At (1, −1): −1 − 2 log 1 = 1 + 2 log 1 + c ⇒ c = −2', 'So y − x + 2 = 2 log|x| + 2 log|y + 2| = 2 log|x(y + 2)|', 'Answer: <b>y − x + 2 = 2 log|x(y + 2)|</b>'], {check:chkPar((x, y) => (x + 2) * (y + 2) / (x * y), 1, -1, 0.08), ph:'… (no constant)', ansText:'y - x + 2 = 2 log|x(y + 2)|', given:['xy dy/dx = (x + 2)(y + 2)', 'through (1, −1)']})},
 {id:'s11', topic:'sep', src:'Exercise 4 Q7', q:`Solve (x + 1) ${DY} = 2xy, given y(2) = 3.`, ...C('the particular solution', NaN, ['Separate: dy/y = 2x/(x + 1) dx = 2(1 − 1/(x + 1)) dx', 'Integrate: log|y| = 2x − 2 log|x + 1| + c', 'y = 3 at x = 2: log 3 = 4 − 2 log 3 + c ⇒ c = 3 log 3 − 4 (≈ −0.704)', 'Exponential form: y = 27e<sup>2x − 4</sup>/(x + 1)<sup>2</sup>; check x = 2: 27/9 = 3 ✓', 'Answer: <b>log|y| = 2x − 2 log|x + 1| + 3 log 3 − 4</b>, i.e. y = 27e<sup>2x − 4</sup>/(x + 1)<sup>2</sup>'], {check:chkPar((x, y) => 2 * x * y / (x + 1), 2, 3, 0.5), ph:'y = …', ansText:'y = 27e^(2x-4)/(x+1)^2', given:['(x + 1) dy/dx = 2xy', 'y(2) = 3']})},
 {id:'s12', topic:'sep', src:'Exercise 4 Q8', q:`Particular solution of log(${DY}) = 3x + 4y, given y = 0 when x = 0.`, ...C('the particular solution', NaN, ['Remove the log: dy/dx = e<sup>3x + 4y</sup> = e<sup>3x</sup>e<sup>4y</sup>', 'Separate: e<sup>−4y</sup> dy = e<sup>3x</sup> dx. Integrate: −e<sup>−4y</sup>/4 = e<sup>3x</sup>/3 + c', 'At (0, 0): −1/4 = 1/3 + c ⇒ c = −7/12', 'Answer: <b>e<sup>3x</sup>/3 + e<sup>−4y</sup>/4 = 7/12</b> (or 4e<sup>3x</sup> + 3e<sup>−4y</sup> = 7)'], {check:chkPar((x, y) => Math.exp(3 * x + 4 * y), 0, 0, 0.1), ph:'… = …', ansText:'e^(3x)/3 + e^(-4y)/4 = 7/12', given:['log(dy/dx) = 3x + 4y', 'y(0) = 0']})},
 {id:'s13', topic:'sep', src:'Practice (Case 1)', q:`Solve ${DY} = xe<sup>x</sup>, given y = 1 when x = 0.`, ...C('the particular solution', NaN, ['Case 1: y = ∫xe<sup>x</sup> dx = xe<sup>x</sup> − e<sup>x</sup> + c (by parts)', 'At (0, 1): 1 = 0 − 1 + c ⇒ c = 2', 'Answer: <b>y = xe<sup>x</sup> − e<sup>x</sup> + 2</b>'], {check:chkPar((x, y) => x * Math.exp(x), 0, 1, 0.5), ph:'y = …', ansText:'y = x e^x - e^x + 2'})},
 {id:'s14', topic:'sep', src:'Practice (Case 2)', q:`Solve ${DY} = y<sup>2</sup>.`, ...C('the general solution', NaN, ['Case 2: y<sup>−2</sup> dy = dx', 'Integrate: −1/y = x + c', 'Answer: <b>y = −1/(x + c)</b>'], {check:chkGen((x, y) => y * y, [[0, 1], [0, -1], [1, 0.5]]), ph:'y = …', ansText:'y = -1/(x + c)'})},
 {id:'s15', topic:'sep', src:'Practice (Case 2)', q:`Solve ${DY} = 2y + 3.`, ...C('the general solution', NaN, ['Case 2: dy/(2y + 3) = dx', 'Integrate: ½ log|2y + 3| = x + c', 'Answer: <b>2y + 3 = Ae<sup>2x</sup></b> (A = ±e<sup>2c</sup>)'], {check:chkGen((x, y) => 2 * y + 3, [[0, 0], [0, 1], [0.5, -3]]), ph:'… = A e^…', ansText:'2y + 3 = A e^(2x)'})},
 {id:'s16', topic:'sep', src:'Practice', q:`Solve ${DY} = e<sup>x − y</sup>.`, ...C('the general solution', NaN, ['dy/dx = e<sup>x</sup>/e<sup>y</sup> ⇒ e<sup>y</sup> dy = e<sup>x</sup> dx', 'Integrate both sides', 'Answer: <b>e<sup>y</sup> = e<sup>x</sup> + c</b>'], {check:chkGen((x, y) => Math.exp(x - y), [[0, 0], [0, 1], [0.5, 2]]), ph:'… + c', ansText:'e^y = e^x + c'})},
 {id:'s17', topic:'sep', src:'Practice', q:`Solve ${DY} = (2x + 1)/(3y<sup>2</sup>), given y(0) = 1.`, ...C('the particular solution', NaN, ['Separate: 3y<sup>2</sup> dy = (2x + 1) dx', 'Integrate: y<sup>3</sup> = x<sup>2</sup> + x + c', 'At (0, 1): 1 = c', 'Answer: <b>y<sup>3</sup> = x<sup>2</sup> + x + 1</b>'], {check:chkPar((x, y) => (2 * x + 1) / (3 * y * y), 0, 1, 0.4), ph:'… = …', ansText:'y^3 = x^2 + x + 1'})},
 {id:'s18', topic:'sep', src:'Long answer', q:`Solve x ${DY} = y(1 + x), given y = e when x = 1.`, ...C('the particular solution', NaN, ['Separate: dy/y = (1 + x)/x dx = (1/x + 1) dx', 'Integrate: log|y| = log|x| + x + c', 'At (1, e): 1 = 0 + 1 + c ⇒ c = 0', 'log|y| − log|x| = x ⇒ y/x = e<sup>x</sup>. Check: y′ = e<sup>x</sup>(1 + x), xy′ = y(1 + x) ✓', 'Answer: <b>y = xe<sup>x</sup></b>'], {check:chkPar((x, y) => y * (1 + x) / x, 1, Math.E, 0.4), ph:'y = …', ansText:'y = x e^x'})},
 {id:'s19', topic:'sep', src:'Practice (partial fractions)', q:`Solve x(x + 1) ${DY} = y, given y(1) = 1.`, ...C('the particular solution', NaN, ['dy/y = dx/(x(x + 1)) = (1/x − 1/(x + 1)) dx', 'log|y| = log|x| − log|x + 1| + log c ⇒ y = cx/(x + 1)', 'At (1, 1): 1 = c/2 ⇒ c = 2', 'Answer: <b>y = 2x/(x + 1)</b>'], {check:chkPar((x, y) => y / (x * (x + 1)), 1, 1, 0.5), ph:'y = …', ansText:'y = 2x/(x + 1)'})},
 {id:'s20', topic:'sep', src:'Practice (Ex 4 Q8 type)', q:`Particular solution of log(${DY}) = 2x − y, given y = 0 when x = 0.`, ...C('the particular solution', NaN, ['Remove the log: dy/dx = e<sup>2x − y</sup> = e<sup>2x</sup>/e<sup>y</sup> ⇒ e<sup>y</sup> dy = e<sup>2x</sup> dx', 'Integrate: e<sup>y</sup> = e<sup>2x</sup>/2 + c', 'At (0, 0): 1 = ½ + c ⇒ c = ½', 'Answer: <b>2e<sup>y</sup> = e<sup>2x</sup> + 1</b>'], {check:chkPar((x, y) => Math.exp(2 * x - y), 0, 0, 0.4), ph:'… = …', ansText:'2e^y = e^(2x) + 1'})},
 {id:'s21', topic:'sep', src:'Round trip', q:`Solve x ${DY} = y.`, ...C('the general solution', NaN, ['dy/y = dx/x', 'log|y| = log|x| + log c', 'Answer: <b>y = cx</b> — the lines through the origin (compare with forming: x y′ − y = 0)'], {check:chkGen((x, y) => y / x, [[1, 1], [1, -2], [2, 3]]), ph:'y = …', ansText:'y = cx'})},
 {id:'s22', topic:'sep', src:'MCQ', q:`The general solution of ${DY} = e<sup>x + y</sup> is (a) e<sup>x</sup> + e<sup>−y</sup> = c (b) e<sup>x</sup> + e<sup>y</sup> = c (c) e<sup>−x</sup> + e<sup>y</sup> = c (d) e<sup>x</sup> − e<sup>y</sup> = c`, ...C('option', NaN, ['e<sup>−y</sup> dy = e<sup>x</sup> dx', '−e<sup>−y</sup> = e<sup>x</sup> + k ⇒ e<sup>x</sup> + e<sup>−y</sup> = −k = c', 'Answer: <b>(a)</b>'], {check:chkOpt('a'), ph:'a, b, c or d', ansText:'(a)'})},
 {id:'s23', topic:'sep', src:'Assertion–Reason', q:`<b>A:</b> ${DY} = x + y cannot be solved by separating the variables. <b>R:</b> x + y cannot be written as a product φ(x)ψ(y). (a) both true, R explains A (b) both true, R does not explain A (c) A true, R false (d) A false, R true`, ...C('option', NaN, ['A sum x + y does not split into (function of x) × (function of y) — unlike e<sup>x + y</sup> = e<sup>x</sup>e<sup>y</sup>', 'So A is true and R is its reason', 'Answer: <b>(a)</b>'], {check:chkOpt('a'), ph:'a, b, c or d', ansText:'(a)'})},
 {id:'s24', topic:'sep', src:'Case study (i)–(iv)', q:'A bakery\'s marginal cost is dC/dx = 3x<sup>2</sup> − 8x + 10 (₹ per cake) and its fixed cost is ₹500. Find the cost C(10) of 10 cakes.', ...C('C(10) in ₹', 1200, ['(i) Only dC/dx appears, to the power 1 ⇒ order 1, degree 1', '(ii) Case 1: C = x<sup>3</sup> − 4x<sup>2</sup> + 10x + K', '(iii) C(0) = fixed cost ⇒ K = 500', '(iv) C(10) = 1000 − 400 + 100 + 500', 'Answer: <b>₹1,200</b> (₹120 a cake on average)'], {given:['dC/dx = 3x² − 8x + 10', 'C(0) = 500']})},
 {id:'s25', topic:'sep', src:'Case study (v)', q:'Same bakery (dC/dx = 3x<sup>2</sup> − 8x + 10, fixed cost ₹500): what is the extra cost of raising output from 5 to 10 cakes?', ...C('C(10) − C(5) in ₹', 625, ['C = x<sup>3</sup> − 4x<sup>2</sup> + 10x + 500', 'C(5) = 125 − 100 + 50 + 500 = 575; C(10) = 1200', 'Answer: <b>₹625</b>'])},
 {id:'s26', topic:'sep', src:'Competency', q:'At every point (x, y) of a curve the gradient is −x/y, and the curve passes through (3, 4). Find its equation.', ...C('the curve', NaN, ['y dy = −x dx', 'Integrate: y<sup>2</sup>/2 = −x<sup>2</sup>/2 + c ⇒ x<sup>2</sup> + y<sup>2</sup> = 2c', 'At (3, 4): 2c = 25', 'Answer: <b>x<sup>2</sup> + y<sup>2</sup> = 25</b> (circle, centre O, radius 5)'], {check:chkPar((x, y) => -x / y, 3, 4, 0.5), ph:'… = …', ansText:'x^2 + y^2 = 25'})},
 {id:'s27', topic:'sep', src:'Self-check', q:`Solve ${DY} = x/y.`, ...C('the general solution', NaN, ['y dy = x dx ⇒ y<sup>2</sup>/2 = x<sup>2</sup>/2 + c', 'Answer: <b>y<sup>2</sup> − x<sup>2</sup> = C</b>'], {check:chkGen((x, y) => x / y, [[0, 1], [1, 2], [2, -3]]), ph:'… = C', ansText:'y^2 - x^2 = C'})},
 {id:'s28', topic:'sep', src:'Self-check', q:`Solve ${DY} = e<sup>2x + 3y</sup>.`, ...C('the general solution', NaN, ['e<sup>−3y</sup> dy = e<sup>2x</sup> dx', '−e<sup>−3y</sup>/3 = e<sup>2x</sup>/2 + c; multiply by −6', 'Answer: <b>3e<sup>2x</sup> + 2e<sup>−3y</sup> = C</b>'], {check:chkGen((x, y) => Math.exp(2 * x + 3 * y), [[0, -1], [0, -0.5], [0.3, -2]], 0.15), ph:'… = C', ansText:'3e^(2x) + 2e^(-3y) = C'})},
 {id:'s29', topic:'sep', src:'Self-check', q:`Solve ${DY} = 2x + 1, given y(1) = 3.`, ...C('the particular solution', NaN, ['y = x<sup>2</sup> + x + c', 'At (1, 3): 3 = 2 + c ⇒ c = 1', 'Answer: <b>y = x<sup>2</sup> + x + 1</b>'], {check:chkPar((x, y) => 2 * x + 1, 1, 3, 0.5), ph:'y = …', ansText:'y = x^2 + x + 1'})},
 {id:'s30', topic:'sep', src:'Self-check', q:`Solve (x + 1) ${DY} = y.`, ...C('the general solution', NaN, ['dy/y = dx/(x + 1) ⇒ log|y| = log|x + 1| + log c', 'Answer: <b>y = c(x + 1)</b>'], {check:chkGen((x, y) => y / (x + 1), [[0, 1], [1, -2], [0.5, 3]]), ph:'y = …', ansText:'y = c(x + 1)'})},
 {id:'s31', topic:'sep', src:'Self-check', q:`Solve x ${DY} = 1 + y.`, ...C('the general solution', NaN, ['dy/(1 + y) = dx/x ⇒ log|1 + y| = log|x| + log c', 'Answer: <b>1 + y = cx</b>'], {check:chkGen((x, y) => (1 + y) / x, [[1, 1], [1, -3], [2, 0.5]]), ph:'… = cx', ansText:'1 + y = cx'})},
 // ----- modelling (book § 3.12, not in the 2026-27 exam) -----
 {id:'x1', topic:'model', src:'Book Ex 13', q:'Bacteria grow at a rate proportional to the number present: 10,000 after 3 h and 40,000 after 5 h. How many were there at the start?', ...C('P(0)', 1250, ['dP/dt = kP ⇒ P = λe<sup>kt</sup>', 'λe<sup>3k</sup> = 10000, λe<sup>5k</sup> = 40000. Divide: e<sup>2k</sup> = 4 ⇒ e<sup>k</sup> = 2', 'λ · 2<sup>3</sup> = 10000 ⇒ λ = 1250', 'Answer: <b>1250 bacteria</b>'])},
 {id:'x2', topic:'model', src:'Book Ex 14(a)', q:'Ms. Rajni deposits ₹10,000 at 4% compounded continuously. How much after 10 years?', ...C('A(10) in ₹', 10000 * Math.exp(0.4), ['dA/dt = 0.04A ⇒ A = 10000e<sup>0.04t</sup>', 'A(10) = 10000e<sup>0.4</sup> = 10000 × 1.49182', 'Answer: <b>₹14,918.25</b>'])},
 {id:'x3', topic:'model', src:'Book Ex 14(b) (book slip)', q:'Same deposit (₹10,000 at 4% compounded continuously): how long until the money doubles?', ...C('t in years', Math.log(2) / 0.04, ['20000 = 10000e<sup>0.04t</sup> ⇒ e<sup>0.04t</sup> = 2', 't = log 2/0.04 = 0.693147/0.04 = 17.329', 'The book prints 17.32 — 17.329 rounds to 17.33', 'Answer: <b>≈ 17.33 years</b>'])},
 {id:'x4', topic:'model', src:'Book Ex 15 (book slip)', q:'A cake at 185 °F is put in a 75 °F room; after 30 min it is 150 °F. What is its temperature after 45 minutes?', ...C('T(45) in °F', 75 + 110 * (75 / 110) ** 1.5, ['dT/dt = −k(T − 75) ⇒ T − 75 = 110e<sup>−kt</sup>', 't = 30: 75 = 110e<sup>−30k</sup> ⇒ e<sup>−30k</sup> = 75/110', 'T(45) = 75 + 110(e<sup>−30k</sup>)<sup>1.5</sup> = 75 + 110(75/110)<sup>1.5</sup> = 75 + 61.93', 'The book prints 136.92; its final "137 °F (approx.)" is right', 'Answer: <b>≈ 136.93 °F ≈ 137 °F</b>'])},
 {id:'x5', topic:'model', src:'Book Ex 16(a)', q:'Radiocarbon decays as A = A<sub>0</sub>e<sup>−(log 2/5700)t</sup>. Find its half-life.', ...C('half-life in years', 5700, ['A = A<sub>0</sub>/2 ⇒ e<sup>−(log 2/5700)t</sup> = ½', '(log 2/5700)t = log 2', 'Answer: <b>t = 5700 years</b>'])},
 {id:'x6', topic:'model', src:'Book Ex 16(b)', q:'Charcoal from an ancient pit has ¼ of the carbon-14 of a living sample (half-life 5700 years). Estimate its age.', ...C('age in years', 11400, ['¼ = e<sup>−(log 2/5700)t</sup>', '(log 2/5700)t = log 4 = 2 log 2 ⇒ t = 2 × 5700', 'Answer: <b>11,400 years</b> (two half-lives)'])},
 {id:'x7', topic:'model', src:'Book Ex 17', q:'Nembutal leaves a dog\'s blood with half-life 5 h. A 50 kg dog needs 45 mg/kg in the blood for 1 hour. What single dose (mg) is needed?', ...C('dose x₀ in mg', 2250 * 2 ** 0.2, ['dx/dt = −kx ⇒ x = x<sub>0</sub>e<sup>−kt</sup>; half-life 5 h ⇒ e<sup>−5k</sup> = ½ ⇒ e<sup>k</sup> = 2<sup>1/5</sup>', 'Needed after 1 h: 45 × 50 = 2250 mg = x<sub>0</sub>e<sup>−k</sup>', 'x<sub>0</sub> = 2250 × 2<sup>1/5</sup> = 2584.6', 'Answer: <b>≈ 2585 mg</b>'])},
 {id:'x8', topic:'model', src:'Exercise 5 Q1(i)', q:'Find the growth model y = y<sub>0</sub>e<sup>kt</sup> with y<sub>0</sub> = 1 and doubling time 5 years. Type y.', ...C('y(t)', NaN, ['2 = e<sup>5k</sup> ⇒ k = log 2/5 = 0.1386', 'Answer: <b>y = e<sup>0.1386t</sup></b> (= 2<sup>t/5</sup>)'], {check:chkFt(t => 2 ** (t / 5)), ph:'y = e^(…t)', ansText:'y = e^(0.1386t)'})},
 {id:'x9', topic:'model', src:'Exercise 5 Q1(ii)', q:'Find the growth model with y(0) = 5 and growth rate 2%. Type y.', ...C('y(t)', NaN, ['y<sub>0</sub> = 5, k = 0.02', 'Answer: <b>y = 5e<sup>0.02t</sup></b>'], {check:chkFt(t => 5 * Math.exp(0.02 * t)), ph:'y = …', ansText:'y = 5e^(0.02t)'})},
 {id:'x10', topic:'model', src:'Exercise 5 Q1(iii)', q:'Find the growth model with y(1) = 1 and y(10) = 100. Type y (2–3 decimals).', ...C('y(t)', NaN, ['Divide: y(10)/y(1) = e<sup>9k</sup> = 100 ⇒ k = log 100/9 = 0.5117', 'y<sub>0</sub>e<sup>k</sup> = 1 ⇒ y<sub>0</sub> = e<sup>−0.5117</sup> = 0.5995', 'Answer: <b>y ≈ 0.599e<sup>0.512t</sup></b> (the key rounds k to 0.51)'], {check:chkFt(t => Math.exp(Math.log(100) / 9 * (t - 1)), 0.015), ph:'y = …', ansText:'y = 0.599e^(0.512t)'})},
 {id:'x11', topic:'model', src:'Exercise 5 Q2(i)', q:'Gaurav deposits ₹5000 at 3% compounded continuously. Amount after 5 years?', ...C('A(5) in ₹', 5000 * Math.exp(0.15), ['A = 5000e<sup>0.03t</sup>', 'A(5) = 5000e<sup>0.15</sup> = 5000 × 1.161834', 'Answer: <b>₹5,809.17</b>'])},
 {id:'x12', topic:'model', src:'Exercise 5 Q2(ii)', q:'Same deposit (₹5000 at 3% continuously): how long to double?', ...C('t in years', Math.log(2) / 0.03, ['e<sup>0.03t</sup> = 2 ⇒ t = log 2/0.03 = 0.693147/0.03', 'Answer: <b>≈ 23.1 years</b>'])},
 {id:'x13', topic:'model', src:'Exercise 5 Q3', q:'Bacteria become 5 times as many in 10 hours. How long do they take to double?', ...C('t in hours', 10 * Math.log(2) / Math.log(5), ['N = N<sub>0</sub>e<sup>kt</sup>; 5 = e<sup>10k</sup> ⇒ k = log 5/10 = 0.160944', 'Double: t = log 2/k = 10 log 2/log 5 = 6.93147/1.60944', 'Answer: <b>≈ 4.31 hours</b>'])},
 {id:'x14', topic:'model', src:'Exercise 5 Q4 (key slip)', q:'Oil output falls at a continuous 10% a year. When will it be one-fourth of now?', ...C('t in years', 10 * Math.log(4), ['y = y<sub>0</sub>e<sup>−0.1t</sup>; e<sup>−0.1t</sup> = ¼ ⇒ 0.1t = log 4', 't = 10 log 4 = 10 × 1.386294 = 13.86', 'The key prints 13.8: it cut off the second decimal instead of rounding', 'Answer: <b>≈ 13.86 years ≈ 13.9 years</b>'])},
 {id:'x15', topic:'model', src:'Exercise 5 Q5', q:'Tea at 95 °C in a 21 °C room cools to 85 °C in 1 minute. When will it reach 51 °C?', ...C('t in minutes', Math.log(74 / 30) / Math.log(74 / 64), ['T − 21 = 74e<sup>−kt</sup>', 't = 1, T = 85: 64 = 74e<sup>−k</sup> ⇒ k = log(74/64) = 0.145182', 'T = 51: 30 = 74e<sup>−kt</sup> ⇒ t = log(74/30)/k = 0.902868/0.145182', 'Answer: <b>≈ 6.22 minutes</b>'])},
 {id:'x16', topic:'model', src:'Exercise 5 Q6', q:'A cake at 250 °F cools in a 70 °F room to 150 °F in 30 min. When will it be 100 °F?', ...C('t in minutes', 30 * Math.log(6) / Math.log(2.25), ['T − 70 = 180e<sup>−kt</sup>; 80 = 180e<sup>−30k</sup> ⇒ e<sup>−30k</sup> = 4/9 ⇒ k = log(9/4)/30', 'T = 100: e<sup>−kt</sup> = 30/180 = 1/6 ⇒ t = log 6/k = 30 log 6/log 2.25', 'Answer: <b>≈ 66.3 minutes ≈ 1 h 6 min</b>'])},
 {id:'x17', topic:'model', src:'Exercise 5 Q7', q:'Radium: half of it disappears in 1600 years. What percentage is lost in 100 years?', ...C('% lost', 100 * (1 - 2 ** (-1 / 16)), ['k = log 2/1600; after 100 years y/y<sub>0</sub> = e<sup>−100k</sup> = 2<sup>−1/16</sup> = 0.95760', 'Lost = 1 − 0.95760 = 0.04240', 'Answer: <b>≈ 4.24%</b>'])},
 {id:'x18', topic:'model', src:'Exercise 5 Q8 (key slip)', q:'Carbon-14 has half-life 5700 years. A bone has 75% of the carbon-14 of living creatures. How old is it?', ...C('age in years', 5700 * Math.log(4 / 3) / Math.log(2), ['The book prints "leaving creatures"; read it as living creatures', 'k = log 2/5700; 0.75 = e<sup>−kt</sup> ⇒ t = log(4/3)/k = 5700 × 0.287682/0.693147', 'The key prints 2365.8 (it rounded k to 0.0001216 first)', 'Answer: <b>≈ 2365.7 years ≈ 2366 years</b>'])},
 {id:'x19', topic:'model', src:'Exercise 5 Q9', q:'600 g of a radioactive substance; 300 g remain after 3 years. How much after 6 years?', ...C('grams', 150, ['y = 600e<sup>−kt</sup>; 300 = 600e<sup>−3k</sup> ⇒ e<sup>−3k</sup> = ½ (half-life 3 years)', 'y(6) = 600(e<sup>−3k</sup>)<sup>2</sup> = 600 × ¼', 'Answer: <b>150 g</b>'])},
 {id:'x20', topic:'model', src:'Exercise 5 Q10(a)', q:'A satellite\'s power is y = 50e<sup>−0.004t</sup> watts (t in days). Power after 90 days?', ...C('watts', 50 * Math.exp(-0.36), ['y(90) = 50e<sup>−0.36</sup> = 50 × 0.697676', 'Answer: <b>≈ 34.88 W</b>'])},
 {id:'x21', topic:'model', src:'Exercise 5 Q10(b)', q:'Same satellite (y = 50e<sup>−0.004t</sup>): when is the power half the original?', ...C('days', Math.log(2) / 0.004, ['25 = 50e<sup>−0.004t</sup> ⇒ 0.004t = log 2', 't = 0.693147/0.004', 'Answer: <b>≈ 173.3 days</b>'])},
 {id:'x22', topic:'model', src:'Exercise 5 Q11', q:'Show that a population growing by the exponential model doubles (A to 2A) in time t = log 2/k.', ...CP('proof', ['Model: dy/dt = ky ⇒ dy/y = k dt ⇒ log y = kt + c', 'At t = 0, y = A ⇒ c = log A, so y = Ae<sup>kt</sup>', 'Doubling: 2A = Ae<sup>kt</sup> ⇒ e<sup>kt</sup> = 2 ⇒ kt = log 2', 'Answer: <b>t = log 2/k</b> — it does not depend on A'])},
];
const TOPICS = {od:'Order & degree', gp:'General & particular', ver:'Verifying a solution', form:'Forming a DE', sep:'Variable separable', model:'Modelling (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const DN = ['y', 'y′', 'y″', 'y‴'], DNF = ['y', DY, D2Y, D3Y];
const GEN = {
  od(){ const frac = Math.random() < 0.45, dn = k => frac ? DNF[k] : DN[k], pw = (k, n) => n === 1 ? dn(k) : `(${dn(k)})<sup>${n}</sup>`;
    if (Math.random() < 0.25){ const m = rnd(2, 3), n = rnd(1, m - 1), a = rnd(1, 3), b = rnd(1, 3), s = pick([2, 3]), r = pick(s === 2 ? [1, 3, 5] : [1, 2, 4, 5]), side = pick(['L', 'R']);
      const br = `[1 + ${pw(side === 'L' ? n : m, b)}]<sup>${r}/${s}</sup>`, eq = side === 'L' ? `${pw(m, a)} = ${br}` : `${br} = ${pw(n, a)}`, deg = side === 'L' ? a * s : b * r;
      return {q:`Find the order and degree of ${eq}.`, tpl:T.od, p:{eq, o:m, d:deg, kind:'root', m, n, a, b, r, s, side, st:[`Clean up first: raise both sides to the power ${s} to clear the fractional power ${r}/${s}`,
        side === 'L' ? `(${DN[m]})<sup>${a * s}</sup> = [1 + (${DN[n]})<sup>${b}</sup>]<sup>${r}</sup>` : `[1 + (${DN[m]})<sup>${b}</sup>]<sup>${r}</sup> = (${DN[n]})<sup>${a * s}</sup>`, `Highest derivative ${DN[m]} ⇒ order ${m}`, `Now it is a polynomial; the highest power of ${DN[m]} is ${deg}`]}}; }
    const m = rnd(1, 3), terms = [[m, rnd(1, 4)]]; for (let k = 1; k < m; k++) if (Math.random() < 0.75) terms.push([k, rnd(1, 5)]); if (Math.random() < 0.5) terms.push([0, rnd(2, 5)]);
    const bad = Math.random() < 0.22 ? rnd(1, m) : 0, fn = pick(['e', 'log', 'sin']), harm = !bad && Math.random() < 0.35 ? pick(['e<sup>y</sup>', 'log x', 'sin x', 'e<sup>x</sup>']) : '';
    const parts = shuffle(terms).map(([k, n], i) => `${i ? ' + ' : ''}${pick(['', '', '2', '3', 'x', 'x<sup>2</sup>', '5'])}${k === 0 ? `y<sup>${n}</sup>` : pw(k, n)}`);
    if (bad) parts.push(' + ' + (fn === 'e' ? `e<sup>${DN[bad]}</sup>` : `${fn}(${DN[bad]})`)); if (harm) parts.push(' + ' + harm);
    const eq = parts.join('') + pick([' = 0', ' = x', ' = 0', ' = x<sup>2</sup>']), top = terms[0][1], big = terms.filter(([k]) => k < m).some(([, n]) => n > top);
    return {q:`Find the order and degree of ${eq}.`, tpl:T.od, p:{eq, o:m, d:bad ? null : top, kind:'poly', terms, bad, st:[`Highest derivative present: ${DN[m]} ⇒ order ${m}`,
      bad ? `${DN[bad]} sits inside ${fn === 'e' ? 'an exponent' : fn} ⇒ not a polynomial in its derivatives ⇒ the degree is not defined` : `Every derivative has a whole-number power: a polynomial in its derivatives${harm ? ` (${harm} contains no derivative — harmless)` : ''}`,
      ...(bad ? [] : [`The power of ${DN[m]} is ${top}${big ? ' — bigger powers on LOWER derivatives do not count' : ''}`])]}}; },
  gp(){ const r = Math.random();
    if (r < 0.3){ const n = rnd(1, 4); return {q:`A differential equation has order ${n}. How many arbitrary constants are there in (a) its general solution, (b) a particular solution? (two numbers)`, tpl:T.custom, p:{kind:'count', n, given:[`order ${n}`], find:'constants in the general and in a particular solution', ans:NaN, check:chkNums([n, 0]), ph:'e.g. 2, 0', ansText:`${n}, 0`,
      steps:[`General solution: as many independent arbitrary constants as the order ⇒ ${n}`, 'A particular solution has every constant fixed ⇒ 0', `Answer: <b>${n} and 0</b>`]}}; }
    const fam = pick(['poly', 'pow', 'log', 'exp']);
    if (fam === 'poly'){ const a = rnd(1, 4) * sg(), b = rnd(-5, 5), x0 = rnd(-3, 3), y0 = rnd(-9, 9), c = y0 - a * x0 * x0 - b * x0;
      return {q:`y = ${coefV(a, 'x<sup>2</sup>', true)}${coefV(b, 'x', false)} + c solves ${DY} = ${coefV(2 * a, 'x', true)}${b ? sgnT(b) : ''}. Find c so that the curve passes through (${x0}, ${y0}).`, tpl:T.custom, p:{kind:'poly', a, b, x0, y0, given:[`y = ${a}x² + ${b}x + c`, `(${x0}, ${y0})`], find:'c', ans:c, check:chkN(c), ansText:String(c),
        steps:[`Put x = ${x0}, y = ${y0} into the solution (not into the differential equation)`, `${y0} = ${a}(${x0})<sup>2</sup> + ${b}(${x0}) + c = ${a * x0 * x0 + b * x0} + c`, `Answer: <b>c = ${c}</b>`]}}; }
    if (fam === 'pow'){ const n = rnd(2, 3), x0 = pick([1, 2, -1, 2, 3]), y0 = rnd(1, 24) * sg(), c = y0 / x0 ** n;
      return {q:`y = cx<sup>${n}</sup> is the general solution of x ${DY} = ${n}y. Find c for the curve through (${x0}, ${y0}).`, tpl:T.custom, p:{kind:'pow', n, x0, y0, given:[`y = cx<sup>${n}</sup>`, `(${x0}, ${y0})`], find:'c', ans:c, check:chkN(c), ansText:fr(c), steps:[`Put the point in the solution: ${y0} = c(${x0})<sup>${n}</sup> = ${x0 ** n}c`, `Answer: <b>c = ${fr(c)}</b>`]}}; }
    if (fam === 'log'){ const m = rnd(1, 3), y0 = rnd(-4, 6), c = y0 - m;
      return {q:`y = log x + c solves ${DY} = 1/x. Find c for the curve through (e<sup>${m}</sup>, ${y0}).`, tpl:T.custom, p:{kind:'log', m, y0, given:['y = log x + c', `(e<sup>${m}</sup>, ${y0})`], find:'c', ans:c, check:chkN(c), ansText:String(c), steps:[`${y0} = log e<sup>${m}</sup> + c = ${m} + c`, `Answer: <b>c = ${c}</b>`]}}; }
    const k = rnd(1, 3) * sg(), b = rnd(1, 5), y0 = rnd(-4, 9), A = y0 + b;
    return {q:`y = Ae<sup>${ek(k)}x</sup> − ${b} solves ${DY} = ${ek(k)}(y + ${b}). Find A for the curve through (0, ${y0}).`, tpl:T.custom, p:{kind:'exp', k, b, y0, given:[`y = Ae<sup>${ek(k)}x</sup> − ${b}`, `(0, ${y0})`], find:'A', ans:A, check:chkN(A), ansText:String(A), steps:[`At x = 0: e<sup>0</sup> = 1, so ${y0} = A − ${b}`, `Answer: <b>A = ${A}</b>`]}}; },
  ver(){ const t = rnd(1, 5);
    if (t === 1){ let m1 = rnd(-4, 4), m2 = rnd(-4, 4); while (m2 === m1) m2 = rnd(-4, 4); const pp_ = -(m1 + m2), q = m1 * m2, yes = Math.random() < 0.55; let m = m1; if (!yes){ m = rnd(-4, 4); while (m === m1 || m === m2) m = rnd(-4, 4); }
      const de = `y″${coefV(pp_, 'y′', false)}${coefV(q, 'y', false)} = 0`, val = m * m + pp_ * m + q;
      return {q:`Is y = e<sup>${ek(m)}x</sup> a solution of ${de}? (yes / no)`, tpl:T.custom, p:{kind:'exp', f:`e^(${m}*x)`, de:`Q + (${pp_})*P + (${q})*y`, given:[`y = e<sup>${ek(m)}x</sup>`, de], find:'yes or no', ans:NaN, check:chkYN(val === 0), ph:'yes / no', ansText:val === 0 ? 'yes' : 'no', yes:val === 0,
        steps:[`y′ = ${m}e<sup>${ek(m)}x</sup>, y″ = ${m * m}e<sup>${ek(m)}x</sup>`, `LHS = (${m * m}${sgnT(pp_ * m)}${sgnT(q)})e<sup>${ek(m)}x</sup> = ${val}e<sup>${ek(m)}x</sup>`, `Answer: <b>${val === 0 ? 'yes' : 'no'}</b>${val === 0 ? '' : ` (LHS = ${val}e<sup>${ek(m)}x</sup> ≠ 0)`}`]}}; }
    if (t === 2){ const n = rnd(2, 5), A = rnd(2, 9), k = Math.random() < 0.55 ? n : n + pick([-1, 1]);
      return {q:`Is y = ${A}x<sup>${n}</sup> a solution of x ${DY} = ${k}y? (yes / no)`, tpl:T.custom, p:{kind:'pow', f:`${A}*x^${n}`, de:`x*P - ${k}*y`, given:[`y = ${A}x<sup>${n}</sup>`, `x y′ = ${k}y`], find:'yes or no', ans:NaN, check:chkYN(k === n), ph:'yes / no', ansText:k === n ? 'yes' : 'no', yes:k === n,
        steps:[`y′ = ${A * n}x<sup>${n - 1}</sup> ⇒ x y′ = ${A * n}x<sup>${n}</sup>`, `${k}y = ${A * k}x<sup>${n}</sup>`, `Answer: <b>${k === n ? 'yes' : 'no'}</b>${k === n ? ' — both sides equal' : ` — ${A * n} ≠ ${A * k}`}`]}}; }
    if (t === 3){ const k = rnd(1, 3), c = rnd(2, 6), k2 = Math.random() < 0.55 ? 2 * k : pick([k, 3 * k]);
      return {q:`Is y = ${c}e<sup>${ek(k)}x²</sup> a solution of ${DY} = ${k2}xy? (yes / no)`, tpl:T.custom, p:{kind:'gauss', f:`${c}*e^(${k}*x^2)`, de:`P - ${k2}*x*y`, given:[`y = ${c}e<sup>${ek(k)}x²</sup>`, `y′ = ${k2}xy`], find:'yes or no', ans:NaN, check:chkYN(k2 === 2 * k), ph:'yes / no', ansText:k2 === 2 * k ? 'yes' : 'no', yes:k2 === 2 * k,
        steps:[`Chain rule: y′ = ${c}e<sup>${ek(k)}x²</sup> · ${2 * k}x = ${2 * k}xy`, `The equation needs ${k2}xy`, `Answer: <b>${k2 === 2 * k ? 'yes' : 'no'}</b>`]}}; }
    if (t === 4){ const A = rnd(1, 5), B = rnd(1, 5) * sg(), s = Math.random() < 0.55 ? 1 : -1;
      return {q:`Is y = ${A}x ${B < 0 ? '−' : '+'} ${Math.abs(B)}/x a solution of x<sup>2</sup>y″ ${s > 0 ? '+' : '−'} xy′ ${s > 0 ? '−' : '+'} y = 0? (yes / no)`, tpl:T.custom, p:{kind:'euler', f:`${A}*x + (${B})/x`, de:`x^2*Q + (${s})*x*P - (${s})*y`, given:[`y = ${A}x + ${B}/x`], find:'yes or no', ans:NaN, check:chkYN(s > 0), ph:'yes / no', ansText:s > 0 ? 'yes' : 'no', yes:s > 0,
        steps:[`y′ = ${A} − (${B})/x<sup>2</sup>, y″ = ${2 * B}/x<sup>3</sup>`, `x<sup>2</sup>y″ = ${2 * B}/x; xy′ = ${A}x − (${B})/x; y = ${A}x + (${B})/x`, s > 0 ? `LHS = ${2 * B}/x + ${A}x − (${B})/x − ${A}x − (${B})/x = 0` : `LHS = ${2 * B}/x − ${A}x + (${B})/x + ${A}x + (${B})/x = ${4 * B}/x ≠ 0`, `Answer: <b>${s > 0 ? 'yes' : 'no'}</b>`]}}; }
    const m = rnd(1, 3) * sg(); let m2 = m; if (Math.random() >= 0.55){ do { m2 = m + pick([-1, 1]); } while (m2 === 0); } const de = `y″${coefV(-2 * m2, 'y′', false)}${coefV(m2 * m2, 'y', false)} = 0`;
    return {q:`Is y = (2 + 3x)e<sup>${ek(m)}x</sup> a solution of ${de}? (yes / no)`, tpl:T.custom, p:{kind:'rep', f:`(2 + 3*x)*e^(${m}*x)`, de:`Q - (${2 * m2})*P + (${m2 * m2})*y`, given:[`y = (2 + 3x)e<sup>${ek(m)}x</sup>`, de], find:'yes or no', ans:NaN, check:chkYN(m2 === m), ph:'yes / no', ansText:m2 === m ? 'yes' : 'no', yes:m2 === m,
      steps:[`(a + bx)e<sup>mx</sup> solves y″ − 2my′ + m<sup>2</sup>y = 0 (repeated root m)`, `Here m = ${m}; the equation uses m = ${m2}`, m2 === m ? 'They match' : `Check at x = 0: y = 2, y′ = 3 + ${2 * m} = ${3 + 2 * m}, y″ = ${6 * m + 2 * m * m}; LHS = ${6 * m + 2 * m * m - 2 * m2 * (3 + 2 * m) + 2 * m2 * m2} ≠ 0`, `Answer: <b>${m2 === m ? 'yes' : 'no'}</b>`]}}; },
  form(){ const kd = pick(['exp1', 'pow1', 'exp2', 'rep2', 'shift', 'quad']); let fam, de, deA, st, p;
    if (kd === 'exp1'){ const k = rnd(1, 4) * sg(); fam = {h:`y = Ae<sup>${ek(k)}x</sup>`, order:1, y:(x, K) => K[0] * Math.exp(k * x), k:() => [sg() * U(0.5, 3)], xr:[-0.8, 0.8]}; const ky = k === 1 ? 'y' : k === -1 ? '-y' : k + 'y'; de = `y′ = ${ky.replace('-', '−')}`; deA = `y' = ${ky}`; p = {k, fy:`A*e^(${k}*x)`, de:`P - (${k})*y`, n:1}; st = ['One constant ⇒ differentiate once', `y′ = ${k}Ae<sup>${ek(k)}x</sup> = ${k}y`]; }
    else if (kd === 'pow1'){ const n = rnd(2, 5); fam = {h:`y = Ax<sup>${n}</sup>`, order:1, y:(x, K) => K[0] * x ** n, k:() => [sg() * U(0.5, 3)], xr:[0.4, 2]}; de = `x y′ = ${n}y`; deA = `x y' = ${n}y`; p = {n, fy:`A*x^${n}`, de:`x*P - ${n}*y`}; st = ['One constant ⇒ differentiate once', `y′ = ${n}Ax<sup>${n - 1}</sup>; multiply by x: x y′ = ${n}Ax<sup>${n}</sup> = ${n}y`]; }
    else if (kd === 'exp2'){ let a = rnd(1, 3) * sg(), b = rnd(1, 3) * sg(); while (b === a) b = rnd(1, 3) * sg(); if (a > b) [a, b] = [b, a]; const s = a + b, q = a * b;
      fam = {h:`y = Ae<sup>${ek(a)}x</sup> + Be<sup>${ek(b)}x</sup>`, order:2, y:(x, K) => K[0] * Math.exp(a * x) + K[1] * Math.exp(b * x), k:() => [U(-3, 3), U(-3, 3)], xr:[-0.7, 0.7]};
      de = `y″${coefV(-s, 'y′', false)}${coefV(q, 'y', false)} = 0`; deA = `y''${s ? (s > 0 ? ' - ' : ' + ') + Math.abs(s) + "y'" : ''}${q ? (q < 0 ? ' - ' : ' + ') + Math.abs(q) + 'y' : ''} = 0`.replace(/ 1y/g, ' y');
      p = {a, b, fy:`A*e^(${a}*x) + B*e^(${b}*x)`, de:`Q - (${s})*P + (${q})*y`}; st = ['Two constants ⇒ differentiate twice', `y′ = ${a}Ae<sup>${ek(a)}x</sup> + ${b}Be<sup>${ek(b)}x</sup>, y″ = ${a * a}Ae<sup>${ek(a)}x</sup> + ${b * b}Be<sup>${ek(b)}x</sup>`, `e<sup>${ek(a)}x</sup> and e<sup>${ek(b)}x</sup> come from the roots m = ${a}, ${b} of m<sup>2</sup> − (${s})m + (${q}) = 0, so y″ − (${s})y′ + (${q})y = 0 (check by substituting)`]; }
    else if (kd === 'rep2'){ const m = rnd(1, 3) * sg(); fam = {h:`y = (A + Bx)e<sup>${ek(m)}x</sup>`, order:2, y:(x, K) => (K[0] + K[1] * x) * Math.exp(m * x), k:() => [U(-3, 3), U(-3, 3)], xr:[-0.7, 0.7]};
      de = `y″${coefV(-2 * m, 'y′', false)}${coefV(m * m, 'y', false)} = 0`; deA = `y'' ${m > 0 ? '-' : '+'} ${2 * Math.abs(m)}y' + ${m * m}y = 0`.replace(/ 1y/g, ' y'); p = {m, fy:`(A + B*x)*e^(${m}*x)`, de:`Q - (${2 * m})*P + (${m * m})*y`};
      st = ['Two constants ⇒ differentiate twice', `y′ = Be<sup>${ek(m)}x</sup> + ${m}y ⇒ Be<sup>${ek(m)}x</sup> = y′ − ${m}y … (1)`, `y″ = ${m}Be<sup>${ek(m)}x</sup> + ${m}y′ = ${m}(y′ − ${m}y) + ${m}y′ (using (1))`]; }
    else if (kd === 'shift'){ const m = rnd(1, 4) * sg(); fam = {h:`y = A + Be<sup>${ek(m)}x</sup>`, order:2, y:(x, K) => K[0] + K[1] * Math.exp(m * x), k:() => [U(-3, 3), sg() * U(0.5, 3)], xr:[-0.7, 0.7]};
      de = `y″ = ${coefV(m, 'y′', true)}`; deA = `y'' = ${m === 1 ? '' : m === -1 ? '-' : m}y'`; p = {m, fy:`A + B*e^(${m}*x)`, de:`Q - (${m})*P`}; st = ['Two constants ⇒ differentiate twice', `y′ = ${m}Be<sup>${ek(m)}x</sup> (A has gone)`, `y″ = ${m * m}Be<sup>${ek(m)}x</sup> = ${coefV(m, 'y′', true)} (B has gone)`]; }
    else { const n = rnd(2, 4); fam = {h:`y = Ax<sup>${n}</sup> + B`, order:2, y:(x, K) => K[0] * x ** n + K[1], k:() => [sg() * U(0.5, 3), U(-3, 3)], xr:[0.4, 2]};
      de = `x y″ = ${n - 1}y′`; deA = `x y'' = ${n - 1}y'`.replace(' 1y', ' y'); p = {n, fy:`A*x^${n} + B`, de:`x*Q - ${n - 1}*P`}; st = ['Two constants ⇒ differentiate twice', `y′ = ${n}Ax<sup>${n - 1}</sup> (B has gone)`, `y″ = ${n * (n - 1)}Ax<sup>${n - 2}</sup>; multiply by x: x y″ = ${n * (n - 1)}Ax<sup>${n - 1}</sup> = ${n - 1}y′`]; }
    return {q:`Form the differential equation of the family ${fam.h} (${fam.order === 2 ? 'A, B' : 'A'} arbitrary).`, tpl:T.form, p:Object.assign({fam, st, de, deA, kind:kd}, p)}; },
  sep(){ if (Math.random() < 0.25){ // Case 1 with a number to find
      const a = rnd(1, 4) * sg(), b = rnd(-6, 6), c = rnd(-5, 5), x0 = rnd(-1, 2), y0 = rnd(-5, 10), x1 = x0 + rnd(1, 3), Fx = x => a * x ** 3 / 3 + b * x * x / 2 + c * x, y1 = y0 + Fx(x1) - Fx(x0), mc = Math.random() < 0.4;
      const fxh = `${coefV(a, 'x<sup>2</sup>', true)}${coefV(b, 'x', false)}${c ? sgnT(c) : ''}`;
      return {q:mc ? `A firm's marginal cost is ${F('dC', 'dx')} = ${fxh.replace(/x/g, 'q')}; the cost of ${x0} units is ₹${y0}. Find the cost of ${x1} units.`.replace(/dx/, 'dq') : `Solve ${DY} = ${fxh}, given y(${x0}) = ${y0}. Find y(${x1}).`, tpl:T.custom, p:{kind:'case1', a, b, c, x0, y0, x1, given:[`dy/dx = ${fxh}`, `y(${x0}) = ${y0}`], find:`y(${x1})`, ans:y1, check:chkN(y1), ansText:fr(y1),
        steps:['Case 1 (direct integration): y = ∫F(x) dx + c', `y = ${coefV(a / 3, 'x<sup>3</sup>', true)}${coefV(b / 2, 'x<sup>2</sup>', false)}${coefV(c, 'x', false)} + c`, `At x = ${x0}: ${y0} = ${fr(Fx(x0))} + c ⇒ c = ${fr(y0 - Fx(x0))}`, `y(${x1}) = ${fr(Fx(x1))} + ${fr(y0 - Fx(x0))}`, `Answer: <b>${fr(y1)}</b>`]}}; }
    const PHI = [
      {h:'x', I:'x^2/2', Ih:'x<sup>2</sup>/2', f:x => x, x0:0, v:0},
      {h:'x<sup>2</sup>', I:'x^3/3', Ih:'x<sup>3</sup>/3', f:x => x * x, x0:0, v:0},
      {h:'(2x + 1)', I:'x^2 + x', Ih:'x<sup>2</sup> + x', f:x => 2 * x + 1, x0:0, v:0},
      {h:'e<sup>x</sup>', I:'e^x', Ih:'e<sup>x</sup>', f:Math.exp, x0:0, v:1},
      {h:'e<sup>2x</sup>', I:'e^(2*x)/2', Ih:'e<sup>2x</sup>/2', f:x => Math.exp(2 * x), x0:0, v:0.5},
      {h:'1/x', I:'log(abs(x))', Ih:'log|x|', f:x => 1 / x, x0:1, v:0},
      {h:'3', I:'3*x', Ih:'3x', f:() => 3, x0:0, v:0},
      {h:'xe<sup>x</sup>', I:'x*e^x - e^x', Ih:'xe<sup>x</sup> − e<sup>x</sup>', f:x => x * Math.exp(x), x0:0, v:-1}];
    const PSI = [
      {h:'y', I:'log(abs(y))', Ih:'log|y|', g:y => y, ys:[1, 2, -1.5], yp:[1], v:y => Math.log(Math.abs(y)), sep:'dy/y'},
      {h:'y<sup>2</sup>', I:'-1/y', Ih:'−1/y', g:y => y * y, ys:[1, 0.5, -1], yp:[1, 2, -1], v:y => -1 / y, sep:'dy/y<sup>2</sup>'},
      {h:'1/y', I:'y^2/2', Ih:'y<sup>2</sup>/2', g:y => 1 / y, ys:[1, 2, -1.5], yp:[1, 2, 3, -2], v:y => y * y / 2, sep:'y dy'},
      {h:'e<sup>y</sup>', I:'-e^(-y)', Ih:'−e<sup>−y</sup>', g:Math.exp, ys:[0, -0.5, -1], yp:[0], v:y => -Math.exp(-y), sep:'e<sup>−y</sup> dy'},
      {h:'e<sup>−y</sup>', I:'e^y', Ih:'e<sup>y</sup>', g:y => Math.exp(-y), ys:[0, 0.5, 1], yp:[0], v:Math.exp, sep:'e<sup>y</sup> dy'},
      {h:'1/y<sup>2</sup>', I:'y^3/3', Ih:'y<sup>3</sup>/3', g:y => 1 / (y * y), ys:[1, 2, -1], yp:[1, 2, 3, -1], v:y => y ** 3 / 3, sep:'y<sup>2</sup> dy'},
      {h:'(1 + y)', I:'log(abs(1+y))', Ih:'log|1 + y|', g:y => 1 + y, ys:[0, 1, -2.5], yp:[0], v:y => Math.log(Math.abs(1 + y)), sep:'dy/(1 + y)'}];
    const i = rnd(0, PHI.length - 1), j = rnd(0, PSI.length - 1), ph = PHI[i], ps = PSI[j], Fn = (x, y) => ph.f(x) * ps.g(y), rhs = ph.h === '3' ? (/^[0-9(]/.test(ps.h) ? `3 · ${ps.h}` : `3${ps.h}`) : `${ph.h}${ps.h === 'y' ? 'y' : ' · ' + ps.h}`;
    const steps0 = [`Write it as dy/dx = φ(x)ψ(y) with φ(x) = ${ph.h}, ψ(y) = ${ps.h}`, `Separate: ${ps.sep} = ${ph.h === '3' ? '3' : ph.h} dx`, `Integrate: ${ps.Ih} = ${ph.Ih} + c`];
    let out;
    if (Math.random() < 0.45){ const y0 = pick(ps.yp), x0 = ph.x0, c0 = ps.v(y0) - ph.v, cA = c0 ? (c0 < 0 ? ' - ' : ' + ') + fr(Math.abs(c0)) : '';
      out = {q:`Solve ${DY} = ${rhs}, given y = ${y0} when x = ${x0}.`, tpl:T.custom, p:{kind:'par', i, j, x0, y0, rel:`${ps.I} = ${ph.I}${cA}`, given:[`dy/dx = ${rhs}`, `y(${x0}) = ${y0}`], find:'the particular solution', ans:NaN, check:chkPar(Fn, x0, y0, 0.15), ph:'… = … (no constant)', ansText:`${ps.I} = ${ph.I}${cA}`,
        steps:[...steps0, `At (${x0}, ${y0}): ${fr(ps.v(y0))} = ${fr(ph.v)} + c ⇒ c = ${fr(c0)}`, `Answer: <b>${ps.Ih} = ${ph.Ih}${c0 ? (c0 < 0 ? ' − ' : ' + ') + fr(Math.abs(c0)) : ''}</b>`]}}; }
    else { const x0 = ph.x0;
    out = {q:`Find the general solution of ${DY} = ${rhs}.`, tpl:T.custom, p:{kind:'gen', i, j, starts:ps.ys.map(y => [x0, y]), rel:`${ps.I} = ${ph.I} + C`, given:[`dy/dx = ${rhs}`], find:'the general solution', ans:NaN, check:chkGen(Fn, ps.ys.map(y => [x0, y]), 0.15), ph:'… + C', ansText:`${ps.I} = ${ph.I} + C`,
      steps:[...steps0, `Answer: <b>${ps.Ih} = ${ph.Ih} + c</b>`]}}; }
    return out.p.check(out.p.ansText) === 'ok' ? out : GEN.sep(); },   // a curve that runs into a singularity near the point is rejected
  model(){ const kd = pick(['double', 'half', 'interest', 'cool']);
    if (kd === 'double'){ const T2 = rnd(2, 12), m = pick([3, 4, 5, 8, 10]), t = T2 * Math.log(m) / Math.log(2);
      return {q:`A population grows continuously and doubles every ${T2} years. How long until it is ${m} times its size?`, tpl:T.custom, p:{kind:kd, T2, m, given:[`doubling time ${T2} years`], find:'t in years', ans:t, check:chkN(t), ansText:fmt(t, 3), steps:[`P = P<sub>0</sub>e<sup>kt</sup>; e<sup>${T2}k</sup> = 2 ⇒ k = log 2/${T2} = ${fmt(Math.log(2) / T2, 5)}`, `e<sup>kt</sup> = ${m} ⇒ t = log ${m}/k = ${T2} log ${m}/log 2`, `Answer: <b>≈ ${fmt(t, 2)} years</b>`]}}; }
    if (kd === 'half'){ const H = pick([5, 8, 12, 30, 1600, 5700]), t = H * pick([0.5, 1.5, 2, 2.5, 3, 0.25]), pct = 100 * 2 ** (-t / H);
      return {q:`A radioactive substance has half-life ${H} years. What percentage of it remains after ${t} years?`, tpl:T.custom, p:{kind:kd, H, t, given:[`half-life ${H}`, `t = ${t}`], find:'% remaining', ans:pct, check:chkN(pct), ansText:fmt(pct, 3), steps:[`y = y<sub>0</sub>e<sup>−kt</sup>, k = log 2/${H}`, `y/y<sub>0</sub> = e<sup>−kt</sup> = 2<sup>−${t}/${H}</sup> = ${fmt(2 ** (-t / H), 5)}`, `Answer: <b>≈ ${fmt(pct, 2)}%</b>`]}}; }
    if (kd === 'interest'){ const P = rnd(2, 20) * 1000, r = pick([3, 4, 5, 6, 8]), t = rnd(2, 15), A = P * Math.exp(r * t / 100);
      return {q:`₹${P.toLocaleString('en-IN')} is invested at ${r}% compounded continuously. Find the amount after ${t} years.`, tpl:T.custom, p:{kind:kd, P, r, t, given:[`P = ${P}`, `r = ${r}%`, `t = ${t}`], find:'amount in ₹', ans:A, check:chkN(A), ansText:fmt(A, 2), steps:[`dA/dt = ${r / 100}A ⇒ A = ${P}e<sup>${r / 100}t</sup>`, `A(${t}) = ${P}e<sup>${fmt(r * t / 100, 2)}</sup> = ${P} × ${fmt(Math.exp(r * t / 100), 5)}`, `Answer: <b>₹${fmt(A, 2)}</b>`]}}; }
    const Am = rnd(15, 30), T0 = Am + rnd(50, 80), t1 = rnd(2, 10), T1 = T0 - rnd(8, 20), T2v = Am + rnd(5, Math.floor((T1 - Am) * 0.7)), k = Math.log((T0 - Am) / (T1 - Am)) / t1, t = Math.log((T0 - Am) / (T2v - Am)) / k;
    return {q:`Tea at ${T0} °C is in a room at ${Am} °C. After ${t1} min it is ${T1} °C. When will it be ${T2v} °C (Newton's law of cooling)?`, tpl:T.custom, p:{kind:kd, Am, T0, t1, T1, T2:T2v, given:[`T₀ = ${T0}`, `room ${Am}`, `T(${t1}) = ${T1}`], find:'t in minutes', ans:t, check:chkN(t), ansText:fmt(t, 3),
      steps:[`T − ${Am} = ${T0 - Am}e<sup>−kt</sup>`, `t = ${t1}: ${T1 - Am} = ${T0 - Am}e<sup>−${t1}k</sup> ⇒ k = log(${T0 - Am}/${T1 - Am})/${t1} = ${fmt(k, 5)}`, `${T2v - Am} = ${T0 - Am}e<sup>−kt</sup> ⇒ t = log(${T0 - Am}/${T2v - Am})/k`, `Answer: <b>≈ ${fmt(t, 2)} minutes</b>`]}}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + (++GID), topic, topicLabel:TOPICS[topic], src:'Random practice'}, EXTRA[topic] ? {title:NOT} : {}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'The order of (y″)<sup>3</sup> + (y′)<sup>5</sup> + y = 0 is', opts:['2', '3', '5', '1'], a:0, why:'Order = the highest derivative present: y″.'},
 {q:'The degree of (y″)<sup>3</sup> + (y′)<sup>5</sup> + y = 0 is', opts:['3', '5', '2', 'not defined'], a:0, why:'Degree = the power of the HIGHEST derivative y″, not the biggest power anywhere.'},
 {q:'The degree of y″ + sin(y′) = 0 is', opts:['not defined', '1', '2', '0'], a:0, why:'A derivative inside sin makes the equation non-polynomial in its derivatives.'},
 {q:'The degree of dy/dx + e<sup>y</sup> = 0 is', opts:['1', 'not defined', '0', 'e'], a:0, why:'e<sup>y</sup> has no derivative inside — harmless.'},
 {q:'Order and degree of y = x y′ + a/y′:', opts:['1 and 2', '1 and 1', '2 and 1', '1 and not defined'], a:0, why:'Multiply by y′: yy′ = x(y′)² + a.'},
 {q:'Order and degree of y″ = [1 + (y′)<sup>2</sup>]<sup>3/2</sup>:', opts:['2 and 2', '2 and 1', '2 and 3/2', '1 and 3'], a:0, why:'Square both sides: (y″)² = [1 + (y′)²]³.'},
 {q:'Sum of order and degree of (y‴)<sup>4</sup> + x(y′)<sup>5</sup> − y = 0:', opts:['7', '8', '9', '4'], a:0, why:'Order 3 + degree 4.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The degree of (y′)<sup>4</sup> + 3yy″ = 0 is 4. <b>R:</b> The degree is the highest power of the highest-order derivative.', opts:AR, a:3, why:'The highest derivative y″ has power 1, so A is false; R is the correct definition.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The degree of y″ + e<sup>y′</sup> = 0 is not defined. <b>R:</b> The degree is defined only for an equation that is a polynomial in its derivatives.', opts:AR, a:0, why:'e<sup>y′</sup> is an infinite series in y′.'},
 {q:'The number of arbitrary constants in the general solution of a 3rd-order equation is', opts:['3', '2', '1', '0'], a:0, why:'As many as the order.'},
 {q:'A particular solution contains', opts:['no arbitrary constant', 'one constant', 'as many constants as the order', 'two constants'], a:0, why:'The constants have been given values.'},
 {q:'y = 3e<sup>2x</sup> for dy/dx = 2y is', opts:['a particular solution', 'the general solution', 'not a solution', 'an order-2 solution'], a:0, why:'It is one curve of the family y = Ae<sup>2x</sup>.'},
 {q:'To find c for a solution curve through a point, put the point into', opts:['the solution', 'the differential equation', 'dy/dx', 'the order'], a:0, why:'The constant lives in the solution.'},
 {q:'Which function solves y″ − 4y = 0?', opts:['e<sup>−2x</sup>', 'e<sup>4x</sup>', 'x<sup>2</sup>', '2x'], a:0, why:'y″ = 4e<sup>−2x</sup> = 4y.'},
 {q:'y = ae<sup>−x</sup> satisfies', opts:['y′ + y = 0', 'y′ − y = 0', 'y″ + y = 0', 'y′ = 2y'], a:0, why:'y′ = −ae<sup>−x</sup> = −y.'},
 {q:'Differentiating xy = log y + c implicitly gives dy/dx =', opts:['y²/(1 − xy)', 'y/(1 − xy)', '−y/x', 'xy/(1 + y)'], a:0, why:'y + xy′ = y′/y ⇒ y′(1 − xy) = y².'},
 {type:'Case study', q:'y = ke<sup>x</sup> − 1 solves dy/dx = y + 1. For the curve through (0, 1), k =', opts:['2', '1', '0', 'e'], a:0, why:'1 = k − 1.'},
 {q:'The differential equation of y = mx + c (m, c arbitrary) is', opts:['y″ = 0', 'y′ = m', 'y′ = 0', 'y = xy′'], a:0, why:'Two constants ⇒ differentiate twice; both disappear.'},
 {q:'The differential equation of x<sup>2</sup> = 4ay is', opts:['xy′ = 2y', 'xy′ = y', '2xy′ = y', 'y′ = 2x'], a:0, why:'4a = 2x/y′; put it back: x² = 2xy/y′.'},
 {q:'The differential equation of y = ae<sup>bx</sup> is', opts:['yy″ = (y′)<sup>2</sup>', 'y″ = y', 'y′ = by', 'yy′ = y″'], a:0, why:'b = y′/y, and y″ = by′.'},
 {q:'The order of the differential equation of all circles x<sup>2</sup> + y<sup>2</sup> = r<sup>2</sup> (r arbitrary) is', opts:['1', '2', '3', '0'], a:0, why:'One arbitrary constant r ⇒ x + yy′ = 0.'},
 {q:'The order of the differential equation of all circles of FIXED radius 5 is', opts:['2', '1', '3', '5'], a:0, why:'The centre (h, k) gives two arbitrary constants.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The differential equation of y = ae<sup>x + b</sup> has order 1. <b>R:</b> ae<sup>b</sup> is a single constant.', opts:AR, a:0, why:'y = Ce<sup>x</sup> ⇒ y′ = y.'},
 {q:'The general solution of dy/dx = e<sup>x + y</sup> is', opts:['e<sup>x</sup> + e<sup>−y</sup> = c', 'e<sup>x</sup> + e<sup>y</sup> = c', 'e<sup>−x</sup> + e<sup>y</sup> = c', 'e<sup>x</sup> − e<sup>y</sup> = c'], a:0, why:'e<sup>−y</sup> dy = e<sup>x</sup> dx ⇒ −e<sup>−y</sup> = e<sup>x</sup> + k.'},
 {q:'The general solution of x dy/dx = y is', opts:['y = cx', 'y = x + c', 'y = cx<sup>2</sup>', 'xy = c'], a:0, why:'log|y| = log|x| + log c.'},
 {q:'Which equation is NOT variable separable?', opts:['dy/dx = x + y', 'dy/dx = e<sup>x + y</sup>', 'dy/dx = xy', 'dy/dx = (1 + x)/y'], a:0, why:'A sum x + y does not split into φ(x)ψ(y).'},
 {q:'The solution of dy/dx = y with y(0) = 3 is', opts:['y = 3e<sup>x</sup>', 'y = e<sup>3x</sup>', 'y = e<sup>x</sup> + 3', 'y = 3x'], a:0, why:'y = Ae<sup>x</sup>, A = 3.'},
 {q:'∫ e<sup>−y</sup> dy =', opts:['−e<sup>−y</sup> + c', 'e<sup>−y</sup> + c', '−e<sup>y</sup> + c', 'e<sup>y</sup> + c'], a:0, why:'The minus sign is the most common slip (book Ex 4 Q4).'},
 {type:'Case study', q:'Marginal cost dC/dx = 3x<sup>2</sup> − 8x + 10, fixed cost ₹500. C(10) =', opts:['₹1,200', '₹700', '₹1,700', '₹625'], a:0, why:'C = x³ − 4x² + 10x + 500.'},
 {type:'Case study', q:'A curve has gradient −x/y everywhere and passes through (3, 4). It is', opts:['x<sup>2</sup> + y<sup>2</sup> = 25', 'y<sup>2</sup> − x<sup>2</sup> = 7', 'xy = 12', 'y = 4x/3'], a:0, why:'y dy = −x dx ⇒ x² + y² = c.'},
 {type:'Assertion–Reason', q:'<b>A:</b> In solving dy/dx = φ(x)ψ(y) one constant is added on one side only. <b>R:</b> Constants added on both sides can be combined into one.', opts:AR, a:0, why:'c₂ − c₁ is again just one arbitrary constant.'},
 {q:'log(dy/dx) = 3x + 4y becomes, after removing the log,', opts:['dy/dx = e<sup>3x</sup>e<sup>4y</sup>', 'dy/dx = 3x + 4y', 'dy/dx = e<sup>3x</sup> + e<sup>4y</sup>', 'dy/dx = 12xy'], a:0, why:'e<sup>a + b</sup> = e<sup>a</sup>e<sup>b</sup> — now it separates.'},
 {q:'(Book extra) If dy/dt = ky with k > 0, the doubling time is', opts:['log 2/k', '2/k', 'k log 2', 'e<sup>2k</sup>'], a:0, why:'e<sup>kt</sup> = 2. Not in the 2026-27 exam.'},
 {q:'(Book extra) Newton\'s law of cooling: dT/dt =', opts:['−k(T − A)', 'kT', '−kT', 'k(A + T)'], a:0, why:'Rate ∝ the difference from the surroundings A. Not in the 2026-27 exam.'},
];

/* ---------- which-method trainer ---------- */
const WOPTS = ['Order & degree', 'General vs particular', 'Verify: differentiate & substitute', 'Form: eliminate the constants', 'Case 1: integrate dy/dx = F(x)', 'Case 2: dy/G(y) = dx', 'Case 3: separate φ(x)ψ(y)', 'Growth / decay model (extra)'];
const WITEMS = [
 ['Find the highest power of the highest derivative in (y″)³ + (y′)⁵ = 0.', 0, 'That is the degree.'], ['Is the degree of y‴ + sin(y′) = 0 defined?', 0, 'Polynomial test of the degree.'], ['Find the order and degree of y = x y′ + a/y′.', 0, 'Clear 1/y′ first.'],
 ['How many arbitrary constants does the solution of a 3rd-order equation have?', 1, 'General solution: as many as the order.'], ['y = 4e²ˣ for y′ = 2y: general or particular?', 1, 'No constant left ⇒ particular.'],
 ['Show that y = Ae³ˣ + Be⁻³ˣ satisfies y″ = 9y.', 2, 'Differentiate twice, substitute, LHS = RHS.'], ['Check that xy = log y + c satisfies dy/dx = y²/(1 − xy).', 2, 'Implicit differentiation, then compare.'],
 ['Find the differential equation of all circles touching the y-axis at the origin.', 3, 'Write the family, differentiate, eliminate the constant.'], ['Find the equation whose general solution is y = ae^(bx).', 3, 'Two constants ⇒ differentiate twice.'],
 ['Solve dy/dx = x²eˣ.', 4, 'Only x on the right: integrate directly.'], ['Marginal cost dC/dx = 3x² + 2, fixed cost ₹500: find C(x).', 4, 'Integrate, then the fixed cost gives the constant.'],
 ['Solve dy/dx = 1 + y².', 5, 'Only y on the right: dy/(1 + y²) = dx.'], ['Solve dy/dx + y = 1.', 5, 'dy/dx = 1 − y: only y.'],
 ['Solve dy/dx = e^(x − y).', 6, 'e^(x − y) = eˣ/eʸ: separate.'], ['Solve x dy/dx = y(1 + x), y(1) = e.', 6, 'dy/y = (1 + 1/x) dx.'], ['Solve (x + 1) dy/dx = 2xy.', 6, 'dy/y = 2x/(x + 1) dx.'],
 ['Bacteria double every 3 hours. How many after 10 hours?', 7, 'dP/dt = kP ⇒ P = P₀e^(kt).'], ['Tea cools from 95 °C to 85 °C in 1 min in a 21 °C room …', 7, 'Newton\'s law of cooling.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const tIn = (id, v, w = 220) => `<input id="${id}" value="${v}" style="width:${w}px;max-width:100%;font:14px var(--f-mono);padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink)" autocomplete="off">`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
const f4 = x => fmt(x, 4);

/* ----- SVG plot: slope field, explicit curves, point paths, points; data-fr lets a click be turned into (x, y) ----- */
function plot(o){
  const W = o.w || Math.max(300, Math.min(700, ($('#main') ? $('#main').clientWidth : 700) - 60)), H = o.h || Math.round(W * 0.66), L = 40, R = 12, Tp = 10, B = 26, id = 'pc' + (++PID);
  const [x0, x1, y0, y1] = o.win, X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - B - Tp), clY = v => Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), v));
  let g = `<defs><clipPath id="${id}"><rect x="${L}" y="${Tp}" width="${W - L - R}" height="${H - B - Tp}"/></clipPath></defs>`;
  niceTicks(y0, y1, 6).forEach(t => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 5}" y="${Y(t) + 4}" text-anchor="end">${fmt(t, 2)}</text>`);
  niceTicks(x0, x1, Math.max(4, Math.min(10, Math.round(W / 70)))).forEach(t => g += `<line class="gridl" x1="${X(t)}" x2="${X(t)}" y1="${Tp}" y2="${H - B}"/><text x="${X(t)}" y="${H - B + 16}" text-anchor="middle">${fmt(t, 2)}</text>`);
  const ax = y0 <= 0 && y1 >= 0 ? Y(0) : H - B, ay = x0 <= 0 && x1 >= 0 ? X(0) : L;
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${ax}" y2="${ax}"/><line class="axis" x1="${ay}" x2="${ay}" y1="${Tp}" y2="${H - B}"/>`;
  let c = '', lab = '';
  if (o.F){ const nx = 21, ny = Math.round(nx * (H - B - Tp) / (W - L - R)), cw = (W - L - R) / nx, chh = (H - B - Tp) / ny, len = Math.min(cw, chh) * 0.36, sx = (W - L - R) / (x1 - x0), sy = (H - B - Tp) / (y1 - y0);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++){ const px = L + (i + 0.5) * cw, py = Tp + (j + 0.5) * chh, x = x0 + (px - L) / sx, y = y1 - (py - Tp) / sy, s = o.F(x, y); if (!isFinite(s)) continue;
      let dx = sx, dy = -s * sy; const n = Math.hypot(dx, dy); dx *= len / n; dy *= len / n; c += `<line x1="${(px - dx).toFixed(1)}" y1="${(py - dy).toFixed(1)}" x2="${(px + dx).toFixed(1)}" y2="${(py + dy).toFixed(1)}" style="stroke:var(--muted);stroke-width:1.2;opacity:.6"/>`; } }
  (o.fns || []).forEach(s => { let d = '', pen = false, prev = null; const n = 300;
    for (let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, y = s.f(x); if (!isFinite(y)){ pen = false; prev = null; continue; }
      if (prev != null && Math.abs(y - prev) > 2 * (y1 - y0)) pen = false; d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(clY(y)).toFixed(1)}`; pen = true; prev = y; }
    c += `<path d="${d}" fill="none" style="stroke:${s.color};stroke-width:${s.w || 2.2};opacity:${s.op || 1}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.label){ const lx = s.lx != null ? s.lx : x0 + (x1 - x0) * 0.85, ly = s.f(lx); if (isFinite(ly) && ly > y0 && ly < y1) lab += `<text x="${X(lx)}" y="${Math.max(Tp + 12, Y(ly) - 7)}" text-anchor="middle" style="fill:${s.color};font-weight:600;font-size:12px">${s.label}</text>`; } });
  (o.paths || []).forEach(s => { let d = '', pen = false; s.pts.forEach(([x, y]) => { if (!isFinite(y) || !isFinite(x)){ pen = false; return; } d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(clY(y)).toFixed(1)}`; pen = true; });
    c += `<path d="${d}" fill="none" style="stroke:${s.color};stroke-width:${s.w || 2.4};opacity:${s.op || 1}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`; });
  (o.points || []).forEach(p => { if (p.y < y0 || p.y > y1 || p.x < x0 || p.x > x1) return; lab += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5" style="fill:${p.color || 'var(--accent)'};stroke:var(--paper);stroke-width:1.5"/>` + (p.label ? `<text x="${Math.min(W - R - 40, X(p.x) + 8)}" y="${Math.max(Tp + 12, Y(p.y) - 8)}" style="fill:${p.color || 'var(--accent)'};font-weight:600">${p.label}</text>` : ''); });
  return `<svg class="chart" data-fr="${[x0, x1, y0, y1, L, R, Tp, B, W, H].join(',')}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto;${o.click ? 'cursor:crosshair;touch-action:manipulation' : ''}" role="img" aria-label="${o.aria || 'graph'}">${g}<g clip-path="url(#${id})">${c}</g>${lab}</svg>`;
}
function svgXY(svg, ev){ const [x0, x1, y0, y1, L, R, Tp, B, W, H] = svg.dataset.fr.split(',').map(Number), r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, py = (ev.clientY - r.top) * H / r.height;
  return [x0 + (px - L) / (W - L - R) * (x1 - x0), y0 + (H - B - py) / (H - B - Tp) * (y1 - y0)]; }
// trace a solution curve through (x0, y0) along the direction field (passes vertical tangents, stops at the window edge or when it closes)
function trace(F, x0, y0, win, nmax = 1400){
  const [a, b, c, d] = win, ds = Math.hypot(b - a, d - c) / 420, mx = (b - a) * 0.05, my = (d - c) * 0.05;
  const dir = (x, y, pr) => { const s = F(x, y); if (!isFinite(s)) return null; let u = 1 / Math.hypot(1, s), v = s * u; if (pr && u * pr[0] + v * pr[1] < 0){ u = -u; v = -v; } return [u, v]; };
  const run = sgn => { const pts = []; let x = x0, y = y0; const d0 = dir(x, y, null); if (!d0) return pts; let pr = [d0[0] * sgn, d0[1] * sgn], went = 0;
    for (let i = 0; i < nmax; i++){ const k1 = dir(x, y, pr); if (!k1) break; const k2 = dir(x + ds / 2 * k1[0], y + ds / 2 * k1[1], k1); if (!k2) break; const k3 = dir(x + ds / 2 * k2[0], y + ds / 2 * k2[1], k2); if (!k3) break; const k4 = dir(x + ds * k3[0], y + ds * k3[1], k3); if (!k4) break;
      x += ds * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6; y += ds * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6; pr = k4; went += ds; pts.push([x, y]);
      if (x < a - mx || x > b + mx || y < c - my || y > d + my) break; if (went > 20 * ds && Math.hypot(x - x0, y - y0) < ds * 0.9) break; }
    return pts; };
  return run(-1).reverse().concat([[x0, y0]], run(1)); }

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 5 · Unit III Calculus · 15 marks (shared with Chapters 3 and 4)</div>
  <h2>Differential equations and modeling</h2>
  <p class="big-idea"><b>The big idea:</b> a differential equation tells you the <b>slope</b> of the unknown curve at every point. Two journeys run in opposite directions. <b>Forming</b>: start from a family of curves with n arbitrary constants, differentiate n times and eliminate the constants — you get an equation of order n. <b>Solving</b>: start from the equation, separate x and y, integrate, add one constant — you get the family back; a given point picks one curve (the particular solution).</p>
  <div class="map">
   <button class="mapcard" data-go="od"><span class="q">Order &amp; degree</span><span class="t">The 4-step method on every book equation, an equation builder and a speed drill.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="gp"><span class="q">General &amp; particular</span><span class="t">Slide the constant through a family of solution curves; click a point to pick one curve.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ver"><span class="q">Verify a solution</span><span class="t">Differentiate, substitute, LHS = RHS — with a number check at five x values. Test your own pair.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="form"><span class="q">Forming an equation</span><span class="t">See the family, eliminate the constants step by step, test any equation you type against the family.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="sep"><span class="q">Variable separable</span><span class="t">Slope field + solution curve: click anywhere, watch separate → integrate → c → the particular solution.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="model"><span class="q">Book extras: modelling</span><span class="t">Growth, decay, continuous interest, Newton's cooling — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} book examples and exercise questions + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right.</li><li>Take the quiz; read every reason, even for the ones you got right.</li>
  <li>Answer formats: order and degree <code>2, 1</code> or <code>3, not defined</code>. Derivatives <code>y'</code>, <code>y''</code>, <code>y1</code>, <code>y2</code> or <code>dy/dx</code>, <code>d2y/dx2</code> (write y squared as <code>y^2</code>). Equations as typed: <code>x y' = 2y</code>, <code>y'' - 5y' + 6y = 0</code>. General solutions with one constant c (or C, A, k): <code>x^4 + y^4 = C x^4 y^4</code>, <code>log|y| = e^x + x + c</code>, <code>y = ke^(-x) + 1</code> — any equivalent form is accepted. Particular solutions without a constant: <code>y = 2x/(x+1)</code>. Logs are natural: <code>log</code> = <code>ln</code>.</li></ol>
  <p class="note">2026-27 syllabus, Unit III: definition, order and degree of a differential equation; general and particular solutions; verifying a solution; forming a differential equation by eliminating arbitrary constants; solving simple equations by the <b>variable separable method only</b>. The book's mathematical modelling (growth and decay, compound interest, Newton's law of cooling, carbon dating, drug assimilation) is in the book only ${NOT}.</p></section>`;

/* ----- order and degree ----- */
const OD_GAL = EX.filter(e => e.topic === 'od' && e.tpl === T.od);
let ODS = {right:0, done:0, streak:0}, ODQ = null;
RD.od = () => `
 <section class="panel"><h2>Order and degree in four steps</h2>
  <p class="big-idea"><b>ORDER = how HIGH</b> (the highest derivative present) · <b>DEGREE = how STRONG</b> (the power on that same highest derivative) — but only after the equation is a polynomial in its derivatives. Clear roots and 1/y′ first; a derivative inside e<sup>( )</sup>, log or sin means the degree is <b>not defined</b>.</p>
  <ol class="steps"><li><b>Clean up</b>: raise both sides to a power to remove fractional powers of derivatives; multiply out dx/dy = 1/y′.</li><li><b>Order</b> = the highest derivative present.</li><li><b>Polynomial test</b>: any derivative inside e<sup>( )</sup>, log, sin, √ … ⇒ degree not defined (functions of x or y alone are fine).</li><li><b>Degree</b> = the power of that highest derivative.</li></ol>
  <div class="actions"><span class="lbl">Book equations:</span>${OD_GAL.map((e, k) => `<button class="btn small" data-odg="${k}">${e.src.replace('Exercise', 'Ex').replace('Book ', '')}</button>`).join('')}</div>
  <div id="odgOut"></div></section>
 <section class="panel"><h2>Build an equation</h2>
  <p class="lede">Choose the power of each derivative (0 = leave it out) and add an extra term. Watch the order and degree change — and see why.</p>
  <div class="ctrl"><label>power of y‴ ${nIn('bd3', 0, 60, 'min="0" max="5"')}</label><label>power of y″ ${nIn('bd2', 1, 60, 'min="0" max="5"')}</label><label>power of y′ ${nIn('bd1', 4, 60, 'min="0" max="5"')}</label><label>power of y ${nIn('bd0', 0, 60, 'min="0" max="6"')}</label>
   <label>extra term <select id="bdX"><option value="">none</option><option value="ey">e<sup>y</sup> (no derivative)</option><option value="logx">log x</option><option value="e1">e<sup>y′</sup></option><option value="log2">log(y″)</option><option value="sin3">sin(y‴)</option><option value="root">whole equation: √(1 + (y′)²) = y″ form</option></select></label></div>
  <div id="bdOut"></div></section>
 <section class="panel"><h2>Speed drill</h2><p class="lede">Read the order and the degree, then check. Five in a row = exam-ready.</p><div id="odDrill"></div></section>`;
AD.od = () => {
  $$('[data-odg]').forEach(b => b.onclick = () => { const e = buildEx(OD_GAL[+b.dataset.odg]); $$('[data-odg]').forEach(x => x.classList.toggle('sel', x === b));
    $('#odgOut').innerHTML = `<p style="font-size:18px;margin:10px 0">${e.q.replace(/^.*?(of|Order and degree of) /, '').replace(/\.\s*$/, '')}</p>${steps(e.steps)}`; });
  $('[data-odg="7"]').click();
  const bd = () => { const n = [0, 1, 2, 3].map(k => Math.max(0, Math.min(6, Math.round(val('bd' + k))))), xt = $('#bdX').value;
    if (xt === 'root'){ $('#bdOut').innerHTML = `<p style="font-size:18px">√(1 + (y′)<sup>2</sup>) = y″</p>${steps(['Clean up: square both sides ⇒ 1 + (y′)<sup>2</sup> = (y″)<sup>2</sup>', 'Highest derivative y″ ⇒ order 2', 'Now a polynomial in y′, y″', '<b>Order 2, degree 2</b> — the degree is read AFTER clearing the root'])}`; return; }
    const parts = [3, 2, 1].filter(k => n[k]).map(k => n[k] === 1 ? DN[k] : `(${DN[k]})<sup>${n[k]}</sup>`); if (n[0]) parts.push(`y<sup>${n[0]}</sup>`);
    const xh = {ey:'e<sup>y</sup>', logx:'log x', e1:'e<sup>y′</sup>', log2:'log(y″)', sin3:'sin(y‴)'}[xt], bad = {e1:1, log2:2, sin3:3}[xt] || 0; if (xh) parts.push(xh);
    const m = Math.max(...[1, 2, 3].filter(k => n[k]), bad, 0);
    if (!m){ $('#bdOut').innerHTML = `<p style="font-size:18px">${parts.join(' + ') || '0'} = x</p><p class="trap"><b>No derivative at all</b> — this is not a differential equation. Give y′, y″ or y‴ a power ≥ 1.</p>`; return; }
    const big = [1, 2, 3].filter(k => k < m && n[k] > n[m]);
    $('#bdOut').innerHTML = `<p style="font-size:18px;margin:8px 0">${parts.join(' + ')} = x</p>` + steps([`Highest derivative present: ${DN[m]} ⇒ <b>order ${m}</b>`,
      bad ? `${DN[bad]} sits inside ${xt === 'e1' ? 'an exponent' : xt === 'log2' ? 'log' : 'sin'} ⇒ not a polynomial in its derivatives` : `Every derivative has a whole-number power ⇒ polynomial in its derivatives${xt === 'ey' || xt === 'logx' ? ` (${xh} has no derivative inside — harmless)` : ''}`,
      bad ? '<b>Degree not defined</b>' : `Power of ${DN[m]} = ${n[m]}${big.length ? ` (the bigger power${big.length > 1 ? 's' : ''} on ${big.map(k => DN[k]).join(', ')} do${big.length > 1 ? '' : 'es'} not count)` : ''} ⇒ <b>degree ${n[m]}</b>`]); };
  ['#bd0', '#bd1', '#bd2', '#bd3', '#bdX'].forEach(s => $(s).oninput = bd); bd();
  ODS = {right:0, done:0, streak:0}; odDrill();
};
function odDrill(){ const box = $('#odDrill'); if (!box) return; const g = GEN.od(); ODQ = g.p;
  box.innerHTML = `<div class="actions"><span class="badge ok">Correct: ${ODS.right}/${ODS.done}</span><span class="badge big">Streak: ${ODS.streak}</span></div><p style="font-size:18px;margin:10px 0">${g.p.eq}</p>
   <div class="ctrl"><label>order <select id="drO">${[1, 2, 3].map(k => `<option>${k}</option>`).join('')}</select></label><label>degree <select id="drD">${[1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15].map(k => `<option>${k}</option>`).join('')}<option value="nd">not defined</option></select></label>
   <button class="btn primary small" id="drGo">Check</button></div><div id="drWhy"></div>`;
  $('#drGo').onclick = () => { if ($('#drWhy').innerHTML) return; const o = +$('#drO').value, d = $('#drD').value === 'nd' ? null : +$('#drD').value, ok = o === ODQ.o && d === ODQ.d; ODS.done++; if (ok){ ODS.right++; ODS.streak++; } else ODS.streak = 0;
    $('#drWhy').innerHTML = `<div class="${ok ? 'tip' : 'trap'}" style="margin-top:8px"><b>${ok ? 'Right!' : `It is order ${ODQ.o}, degree ${ODQ.d == null ? 'not defined' : ODQ.d}.`}</b>${steps(ODQ.st, false)}</div><div class="actions"><button class="btn primary" id="drNext">Next</button></div>`; $('#drNext').onclick = odDrill; };
}

/* ----- general and particular ----- */
const GP = [
  {n:'y′ = 1/x (x > 0)', gen:'y = log x + c', F:(x, y) => 1 / x, f:(x, c) => Math.log(x) + c, cOf:(x, y) => y - Math.log(x), win:[0.05, 5, -4, 4], c0:0, cr:[-3, 3], part:c => `y = log x ${c < 0 ? '− ' + f4(-c) : '+ ' + f4(c)}`},
  {n:'y′ = 2y', gen:'y = Ae<sup>2x</sup>', F:(x, y) => 2 * y, f:(x, c) => c * Math.exp(2 * x), cOf:(x, y) => y * Math.exp(-2 * x), win:[-2, 1.2, -6, 6], c0:1, cr:[-3, 3], part:c => `y = ${f4(c)}e<sup>2x</sup>`},
  {n:'y′ = 2x', gen:'y = x<sup>2</sup> + c', F:(x, y) => 2 * x, f:(x, c) => x * x + c, cOf:(x, y) => y - x * x, win:[-3, 3, -4, 6], c0:0, cr:[-4, 4], part:c => `y = x<sup>2</sup> ${c < 0 ? '− ' + f4(-c) : '+ ' + f4(c)}`},
  {n:'y′ = −x/y', gen:'x<sup>2</sup> + y<sup>2</sup> = c', F:(x, y) => -x / y, f:null, cOf:(x, y) => x * x + y * y, win:[-5, 5, -5, 5], c0:9, cr:[0.5, 25], part:c => `x<sup>2</sup> + y<sup>2</sup> = ${f4(c)}`},
];
let GPI = 0, GPC = 0;
RD.gp = () => `
 <section class="panel"><h2>One equation, a whole family of curves</h2>
  <p class="big-idea"><b>General solution</b>: as many arbitrary constants as the order — a family of curves. <b>Particular solution</b>: the constants fixed (usually by a point) — one curve of the family.</p>
  <div class="actions"><span class="lbl">Equation:</span>${GP.map((g, k) => `<button class="btn small" data-gpk="${k}">${g.n}</button>`).join('')}</div>
  <div class="ctrl"><label>constant c <input type="range" id="gpC" min="-3" max="3" step="0.05"></label><span class="val" id="gpCv"></span></div>
  <div id="gpPlot"></div><p class="note">Click (or tap) anywhere on the graph: the particular solution through that point is drawn and c is found.</p><div id="gpOut"></div></section>
 <section class="panel"><h2>Two constants, order two</h2>
  <p class="lede">y = ae<sup>2x</sup> + be<sup>−x</sup> is the general solution of y″ − y′ − 2y = 0 (book § 3.10.3). Move a and b: every choice is a solution.</p>
  <div class="ctrl"><label>a ${nIn('tcA', 2, 70, 'step="0.5"')}</label><label>b ${nIn('tcB', -3, 70, 'step="0.5"')}</label></div><div id="tcOut"></div>
  ${table(['', 'General solution', 'Particular solution'], [['Arbitrary constants', 'as many as the order', 'none'], ['Picture', 'a family of curves', 'one curve of the family'], ['Example for y′ = 2y', 'y = Ae<sup>2x</sup>', 'y = 3e<sup>2x</sup> (through (0, 3))']], {txt:true})}</section>`;
AD.gp = () => {
  const draw = () => { const g = GP[GPI], s = $('#gpC'); s.min = g.cr[0]; s.max = g.cr[1]; s.step = (g.cr[1] - g.cr[0]) / 120; const c = GPC; s.value = c; $('#gpCv').textContent = 'c = ' + f4(c);
    const fam = [], k0 = g.cr[0], k1 = g.cr[1]; for (let i = 0; i <= 8; i++){ const cc = k0 + (k1 - k0) * i / 8; if (g.f) fam.push({f:x => g.f(x, cc), color:'var(--muted)', w:1.2, op:0.55}); }
    const paths = g.f ? [] : Array.from({length:9}, (_, i) => { const r = Math.sqrt(k0 + (k1 - k0) * i / 8); return {pts:Array.from({length:121}, (_, t) => [r * Math.cos(t * Math.PI / 60), r * Math.sin(t * Math.PI / 60)]), color:'var(--muted)', w:1.2, op:0.55}; });
    if (g.f) fam.push({f:x => g.f(x, c), color:'var(--a1)', w:3}); else { const r = Math.sqrt(Math.max(c, 0)); paths.push({pts:Array.from({length:121}, (_, t) => [r * Math.cos(t * Math.PI / 60), r * Math.sin(t * Math.PI / 60)]), color:'var(--a1)', w:3}); }
    $('#gpPlot').innerHTML = plot({win:g.win, fns:fam, paths, F:g.F, click:true, aria:'family of solution curves'});
    $('#gpPlot svg').onclick = ev => { const [x, y] = svgXY($('#gpPlot svg'), ev), cc = g.cOf(x, y); if (!isFinite(cc)) return; GPC = cc; $('#gpC').value = cc; draw();
      $('#gpOut').innerHTML = steps([`General solution: ${g.gen} (one arbitrary constant — the order is 1)`, `Put the point (${fmt(x, 3)}, ${fmt(y, 3)}) into the solution ⇒ c = ${f4(cc)}`, `Particular solution: <b>${g.part(cc)}</b> — no constant left`]); };
    $('#gpOut').innerHTML = steps([`General solution: ${g.gen}`, `With c = ${f4(c)}: <b>${g.part(c)}</b>`, 'Every grey curve is another value of c — all of them satisfy the same equation'], false); };
  $$('[data-gpk]').forEach(b => b.onclick = () => { GPI = +b.dataset.gpk; GPC = GP[GPI].c0; $('#gpC').value = GPC; $$('[data-gpk]').forEach(x => x.classList.toggle('sel', x === b)); draw(); });
  $('#gpC').oninput = () => { GPC = +$('#gpC').value; draw(); };
  $(`[data-gpk="${GPI}"]`).click();
  const tc = () => { const a = val('tcA'), b = val('tcB'), rows = [-1, -0.5, 0, 0.5, 1].map(x => { const y = a * Math.exp(2 * x) + b * Math.exp(-x), y1 = 2 * a * Math.exp(2 * x) - b * Math.exp(-x), y2 = 4 * a * Math.exp(2 * x) + b * Math.exp(-x); return [x, f4(y), f4(y1), f4(y2), f4(y2 - y1 - 2 * y)]; });
    $('#tcOut').innerHTML = table(['x', 'y', 'y′ = 2ae<sup>2x</sup> − be<sup>−x</sup>', 'y″ = 4ae<sup>2x</sup> + be<sup>−x</sup>', 'y″ − y′ − 2y'], rows) + `<p class="tip">The last column is 0 for every a and b: <b>2 arbitrary constants ↔ order 2</b>. Fixing a = ${fmt(a)}, b = ${fmt(b)} gives a particular solution.</p>`; };
  $('#tcA').oninput = tc; $('#tcB').oninput = tc; tc();
};

/* ----- verify a solution ----- */
const VP = [
  {n:'Book Ex 2', ex:'v1', fh:'y = ae<sup>bx</sup>', deh:'y″ − b<sup>2</sup>y = 0', fy:(x, a, b) => a * Math.exp(b * x), de:(x, y, P, Q, a, b) => [Q - b * b * y, 0], a:2, b:1.5, xs:[-1, -0.5, 0, 0.5, 1]},
  {n:'Book Ex 3', ex:'v2', fh:'y = ae<sup>−x³</sup>', deh:'y′ + 3x<sup>2</sup>y = 0', fy:(x, a) => a * Math.exp(-(x ** 3)), de:(x, y, P) => [P + 3 * x * x * y, 0], a:5, b:0, xs:[-1, -0.5, 0, 0.5, 1]},
  {n:'Book Ex 4', ex:'v3', fh:'y = 1/x − log x', deh:'x<sup>2</sup>y″ + xy′ − y = log x', fy:x => 1 / x - Math.log(x), de:(x, y, P, Q) => [x * x * Q + x * P - y, Math.log(x)], xs:[0.5, 1, 1.5, 2, 3]},
  {n:'Book Ex 5', ex:'v4', fh:'y<sup>2</sup> = 4ax (y = √(4ax))', deh:'y = x y′ + a/y′', fy:(x, a) => Math.sqrt(4 * a * x), de:(x, y, P, Q, a) => [y, x * P + a / P], a:1, b:0, xs:[0.5, 1, 1.5, 2, 3]},
  {n:'Ex 2 Q1', ex:'v5', fh:'y = ae<sup>−x</sup>', deh:'y′ + y = 0', fy:(x, a) => a * Math.exp(-x), de:(x, y, P) => [P + y, 0], a:3, b:0, xs:[-1, -0.5, 0, 0.5, 1]},
  {n:'Ex 2 Q2', ex:'v6', fh:'y = √(1 + x<sup>2</sup>)', deh:'y′ = xy/(1 + x<sup>2</sup>)', fy:x => Math.sqrt(1 + x * x), de:(x, y, P) => [P, x * y / (1 + x * x)], xs:[-2, -1, 0, 1, 2]},
  {n:'Ex 2 Q3', ex:'v7', fh:'xy = log y + c (c = a)', deh:'y′ = y<sup>2</sup>/(1 − xy)', fy:(x, a) => bisect(y => x * y - Math.log(y) - a, 1e-9, x > 0 ? 1 / x : 50), de:(x, y, P) => [P, y * y / (1 - x * y)], a:1, b:0, xs:[-1, -0.5, 0, 0.25, 0.5]},
  {n:'Ex 2 Q4', ex:'v8', fh:'ax<sup>2</sup> + by<sup>2</sup> = 1', deh:'x(yy″ + (y′)<sup>2</sup>) = yy′', fy:(x, a, b) => Math.sqrt((1 - a * x * x) / b), de:(x, y, P, Q) => [x * (y * Q + P * P), y * P], a:1, b:2, xs:[-0.8, -0.4, 0.1, 0.4, 0.8]},
  {n:'Ex 2 Q5', ex:'v9', fh:'y = (a + bx)e<sup>2x</sup>', deh:'y″ − 4y′ + 4y = 0', fy:(x, a, b) => (a + b * x) * Math.exp(2 * x), de:(x, y, P, Q) => [Q - 4 * P + 4 * y, 0], a:2, b:-1, xs:[-1, -0.5, 0, 0.5, 1]},
  {n:'Ex 2 Q6', ex:'v10', fh:'x<sup>2</sup> = 2y<sup>2</sup> log y', deh:'(x<sup>2</sup> + y<sup>2</sup>)y′ − xy = 0', fy:x => bisect(y => 2 * y * y * Math.log(y) - x * x, 1, 20), de:(x, y, P) => [(x * x + y * y) * P - x * y, 0], xs:[0.5, 1, 1.5, 2, 3]},
  {n:'Ex 2 Q7', ex:'v11', fh:'y = ae<sup>x</sup> − 1 (k = a)', deh:'y′ = y + 1', fy:(x, a) => a * Math.exp(x) - 1, de:(x, y, P) => [P, y + 1], a:2, b:0, xs:[-1, -0.5, 0, 0.5, 1]},
];
let VPI = 0;
const VPEX = id => buildEx(EX.find(e => e.id === id));
function verTable(fy, de, xs){ let ok = true; const rows = xs.map(x => { const [y, P, Q] = derivs(fy, x), [L, R] = de(x, y, P, Q), good = Math.abs(L - R) < 1e-6 * (1 + Math.abs(L) + Math.abs(R)); if (!(isFinite(L) && isFinite(R) && good)) ok = false;
    return [fmt(x, 3), f4(y), f4(P), f4(Q), f4(L), f4(R), isFinite(L - R) ? (good ? '≈ 0 ✓' : f4(L - R) + ' ✗') : '—']; });
  return {ok, html:table(['x', 'y', 'y′', 'y″', 'LHS', 'RHS', 'LHS − RHS'], rows)}; }
RD.ver = () => `
 <section class="panel"><h2>Verify: differentiate, substitute, compare</h2>
  <p class="big-idea"><b>Method:</b> (1) differentiate the function as many times as the order; (2) put y, y′, y″ into the LHS (and RHS); (3) simplify until LHS = RHS; (4) write "Hence it is a solution". For an implicit relation, differentiate implicitly and use the relation itself to remove the constant.</p>
  <div class="actions"><span class="lbl">Book:</span>${VP.map((v, k) => `<button class="btn small" data-vp="${k}">${v.n}</button>`).join('')}</div>
  <div class="ctrl" id="vpCtl"><label>a ${nIn('vpA', 2, 70, 'step="0.5"')}</label><label>b ${nIn('vpB', 1, 70, 'step="0.5"')}</label></div><div id="vpOut"></div></section>
 <section class="panel"><h2>Test your own pair</h2>
  <p class="lede">Type a function y(x) (constants a and b allowed) and an equation in x, y, y′, y″ (or y1, y2). The lab differentiates y numerically at five points and compares the two sides.</p>
  <div class="ctrl"><label>y = ${tIn('myF', '(a + b x) e^(2x)')}</label><label>a ${nIn('myA', 1, 60, 'step="0.5"')}</label><label>b ${nIn('myB', 2, 60, 'step="0.5"')}</label></div>
  <div class="ctrl"><label>equation ${tIn('myDE', "y'' - 4y' + 4y = 0", 260)}</label><label>x from ${nIn('myX0', -1, 60, 'step="0.5"')} to ${nIn('myX1', 1, 60, 'step="0.5"')}</label><button class="btn primary small" id="myGo">Check</button></div><div id="myOut"></div></section>`;
AD.ver = () => {
  const show = () => { const v = VP[VPI], a = val('vpA', v.a), b = val('vpB', v.b), e = VPEX(v.ex); $('#vpCtl').style.display = v.a == null ? 'none' : '';
    const t = verTable(x => v.fy(x, a, b), (x, y, P, Q) => v.de(x, y, P, Q, a, b), v.xs);
    $('#vpOut').innerHTML = `<p style="font-size:17px;margin:8px 0">${v.fh} &nbsp;⟶&nbsp; ${v.deh}</p><div class="grid2"><div><div class="lbl">By algebra</div>${steps(e.steps)}</div><div><div class="lbl">By numbers (y′, y″ found numerically${v.a != null ? `, a = ${fmt(a)}${v.b ? `, b = ${fmt(b)}` : ''}` : ''})</div>${t.html}<p class="${t.ok ? 'tip' : 'trap'}">${t.ok ? '<b>LHS = RHS at every point</b> — the numbers agree with the algebra.' : 'Some points do not fit.'}</p></div></div>`; };
  $$('[data-vp]').forEach(b => b.onclick = () => { VPI = +b.dataset.vp; const v = VP[VPI]; if (v.a != null){ $('#vpA').value = v.a; $('#vpB').value = v.b; } $$('[data-vp]').forEach(x => x.classList.toggle('sel', x === b)); show(); });
  $('#vpA').oninput = show; $('#vpB').oninput = show; $(`[data-vp="${VPI}"]`).click();
  const mine = () => { const f = fxParse(nd($('#myF').value).replace(/^\s*y\s*=\s*/, ''), ['x', 'a', 'b']), r = relC($('#myDE').value, ['x', 'y', 'P', 'Q']), a = val('myA'), b = val('myB'), x0 = val('myX0', -1), x1 = val('myX1', 1);
    if (!f){ $('#myOut').innerHTML = '<p class="trap">I cannot read the function. Use x, a, b, e^(…), log, sqrt.</p>'; return; }
    if (!r){ $('#myOut').innerHTML = '<p class="trap">I cannot read the equation. Use x, y, y\' (or y1, dy/dx), y\'\' (or y2).</p>'; return; }
    const t = verTable(x => f({x, a, b}), (x, y, P, Q) => [r.L({x, y, P, Q}), r.R({x, y, P, Q})], [0, 1, 2, 3, 4].map(i => x0 + (x1 - x0) * (i + 0.5) / 5));
    $('#myOut').innerHTML = t.html + `<p class="${t.ok ? 'tip' : 'trap'}"><b>${t.ok ? '✓ It is a solution' : '✗ Not a solution'}</b> ${t.ok ? '(on this interval, for a = ' + fmt(a) + ', b = ' + fmt(b) + '). Now prove it by algebra.' : '— LHS ≠ RHS somewhere. Check the function, the equation or the interval.'}</p>`; };
  $('#myGo').onclick = mine; mine();
};

/* ----- forming ----- */
const FP = [
  {n:'Lines', ex:'f1', fam:FAMS.line, show:(K, x) => K[0] * x + K[1], ks:[[1, 1], [-1, 2], [0.5, -1], [2, -2]], win:[-3, 3, -4, 4]},
  {n:'Book Ex 6', ex:'f3', fam:FAMS.par6, show:(K, x) => x * x / (4 * K[0]), ks:[[0.25], [0.5], [1], [2], [-0.5]], win:[-4, 4, -4, 4]},
  {n:'Book Ex 7', ex:'f4', fam:FAMS.exp7, show:(K, x) => K[0] * Math.exp(K[1] * x), ks:[[1, 1], [2, -1], [1, 0.5], [-1, 1]], win:[-2, 2, -4, 6]},
  {n:'Book Ex 8', ex:'f5', fam:FAMS.hyp8, show:(K, x) => K[2] * K[1] / K[0] * Math.sqrt(x * x - K[0] * K[0]), ks:[[1, 1, 1], [1, 1, -1], [2, 1, 1], [2, 1, -1], [1, 2, 1], [1, 2, -1]], win:[-5, 5, -5, 5], sym:true},
  {n:'Ex 3 Q1', ex:'f6', fam:FAMS.q1, show:(K, x) => K[1] * Math.sqrt(x * x - K[0] * K[0]), ks:[[1, 1], [1, -1], [2, 1], [2, -1]], win:[-5, 5, -5, 5], sym:true},
  {n:'Ex 3 Q2', ex:'f7', fam:FAMS.q2, show:(K, x) => K[1] * Math.sqrt(K[0] * K[0] - x * x), ks:[[1, 1], [1, -1], [2, 1], [2, -1], [3, 1], [3, -1]], win:[-4, 4, -4, 4]},
  {n:'Ex 3 Q3', ex:'f8', fam:FAMS.q3, show:(K, x) => K[0] + K[1] * Math.sqrt(K[0] * K[0] - x * x), ks:[[1, 1], [1, -1], [2, 1], [2, -1], [-1.5, 1], [-1.5, -1]], win:[-4, 4, -4, 5]},
  {n:'Ex 3 Q4', ex:'f9', fam:FAMS.q4, show:(K, x) => Math.exp(2 * x) * (K[0] + K[1] * x), ks:[[1, 0], [1, -2], [-1, 1], [0, 1]], win:[-2, 1, -4, 4]},
  {n:'Ex 3 Q5', ex:'f10', fam:FAMS.q5, show:(K, x) => K[1] * Math.sqrt(4 * K[0] * x), ks:[[0.5, 1], [0.5, -1], [1, 1], [1, -1], [2, 1], [2, -1]], win:[-1, 5, -5, 5]},
  {n:'Ex 3 Q6', ex:'f11', fam:FAMS.q6, show:(K, x) => K[2] * K[1] / K[0] * Math.sqrt(K[0] * K[0] - x * x), ks:[[3, 2, 1], [3, 2, -1], [2, 1, 1], [2, 1, -1], [4, 1, 1], [4, 1, -1]], win:[-5, 5, -4, 4]},
  {n:'y = Ax² + Bx', ex:'f12', fam:FAMS.axb, show:(K, x) => K[0] * x * x + K[1] * x, ks:[[1, 0], [-1, 2], [0.5, -1], [2, 1]], win:[-3, 3, -4, 4]},
];
let FPI = 0;
RD.form = () => `
 <section class="panel"><h2>Forming: from a family of curves to its equation</h2>
  <p class="big-idea"><b>n arbitrary constants → differentiate n times → eliminate them all → an equation of order n.</b> Every member of the family satisfies the one equation, and the equation contains no constant.</p>
  <div class="actions"><span class="lbl">Family:</span>${FP.map((f, k) => `<button class="btn small" data-fp="${k}">${f.n}</button>`).join('')}</div><div id="fpOut"></div></section>
 <section class="panel"><h2>Test an equation against the family</h2>
  <p class="lede">Type an equation in x, y, y′ (or y1, dy/dx) and y″ (or y2). The lab puts random members of the family above into it: it must hold for every member, say something (not 0 = 0) and have the right order.</p>
  <div class="ctrl"><label>equation ${tIn('fpIn', "x y' = 2y", 280)}</label><button class="btn primary small" id="fpGo">Test</button></div><div id="fpTest"></div></section>`;
AD.form = () => {
  const show = () => { const f = FP[FPI], e = buildEx(EX.find(x => x.id === f.ex)), cols = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--accent)', 'var(--a1)', 'var(--a2)'];
    const fns = f.ks.map((K, i) => ({f:x => f.show(K, x), color:cols[i % cols.length], w:2})), rows = [];
    for (let i = 0; i < 4; i++){ let K, x, d; for (let t = 0; t < 60; t++){ K = f.fam.k(); x = f.fam.xr[0] + (i + 0.5) / 4 * (f.fam.xr[1] - f.fam.xr[0]); d = derivs(z => f.fam.y(z, K), x); if (d.every(isFinite)) break; }
      const r = relC(e.ansText, ['x', 'y', 'P', 'Q']), env = {x, y:d[0], P:d[1], Q:d[2]}; rows.push([K.slice(0, 2).map(k => fmt(k, 3)).join(', '), fmt(x, 3), f4(d[0]), f4(d[1]), f4(d[2]), r ? (Math.abs(r.L(env) - r.R(env)) < 1e-6 * (1 + Math.abs(r.L(env))) ? '≈ 0 ✓' : f4(r.L(env) - r.R(env))) : '—']); }
    $('#fpOut').innerHTML = `<div class="grid2"><div>${plot({win:f.win, fns, aria:'members of the family'})}<p class="note">${f.fam.h}: ${f.fam.order} arbitrary constant${f.fam.order > 1 ? 's' : ''} ⇒ differentiate ${f.fam.order === 1 ? 'once' : 'twice'}. Each colour is one member.</p></div>
      <div><div class="lbl">Eliminate the constants</div>${steps(e.steps)}</div></div><div class="lbl">Check on random members (constants, x, then y, y′, y″ and LHS − RHS)</div>${table(['constants', 'x', 'y', 'y′', 'y″', 'LHS − RHS'], rows)}`;
    $('#fpIn').value = e.ansText; $('#fpTest').innerHTML = ''; };
  $$('[data-fp]').forEach(b => b.onclick = () => { FPI = +b.dataset.fp; $$('[data-fp]').forEach(x => x.classList.toggle('sel', x === b)); show(); });
  $('#fpGo').onclick = () => { const r = deTest(FP[FPI].fam, $('#fpIn').value); $('#fpTest').innerHTML = `<p class="${r.ok ? 'tip' : 'trap'}"><b>${r.ok ? '✓ Correct equation for this family.' : '✗ Not the equation of this family.'}</b> ${r.why}</p>`; };
  $(`[data-fp="${FPI}"]`).click();
};

/* ----- variable separable + slope field ----- */
const SP = [
  {n:'Book Ex 9: y′ + y = 1', F:(x, y) => 1 - y, cas:2, sep:'dy/(y − 1) = −dx', int:'log|y − 1| = −x + c', gen:c => `y = 1 + ${c}e<sup>−x</sup>`, H:(x, y) => (y - 1) * Math.exp(x), Hh:'(y − 1)e<sup>x</sup> = k', win:[-2, 3, -3, 5], p0:[0, 3]},
  {n:'Book Ex 11: y′ = e<sup>x+y</sup> + x²e<sup>y</sup>', F:(x, y) => Math.exp(y) * (Math.exp(x) + x * x), cas:3, sep:'e<sup>−y</sup> dy = (e<sup>x</sup> + x<sup>2</sup>) dx', int:'−e<sup>−y</sup> = e<sup>x</sup> + x<sup>3</sup>/3 + c', gen:c => `e<sup>x</sup> + e<sup>−y</sup> + x<sup>3</sup>/3 = ${c}`, H:(x, y) => Math.exp(x) + Math.exp(-y) + x ** 3 / 3, Hh:'e<sup>x</sup> + e<sup>−y</sup> + x<sup>3</sup>/3 = C', win:[-2, 1.5, -4, 1], p0:[0, -1]},
  {n:'Ex 4 Q1: y′ = (e<sup>x</sup> + 1)y', F:(x, y) => (Math.exp(x) + 1) * y, cas:3, sep:'dy/y = (e<sup>x</sup> + 1) dx', int:'log|y| = e<sup>x</sup> + x + c', gen:c => `y = ${c}e<sup>e<sup>x</sup> + x</sup>`, H:(x, y) => y * Math.exp(-Math.exp(x) - x), Hh:'y e<sup>−(e<sup>x</sup> + x)</sup> = A', win:[-3, 1.2, -4, 4], p0:[0, 1]},
  {n:'Ex 4 Q3: y′ = (x + 1)/(2 − y)', F:(x, y) => (x + 1) / (2 - y), cas:3, sep:'(2 − y) dy = (x + 1) dx', int:'2y − y<sup>2</sup>/2 = x<sup>2</sup>/2 + x + c', gen:c => `(x + 1)<sup>2</sup> + (y − 2)<sup>2</sup> = ${c}`, H:(x, y) => (x + 1) ** 2 + (y - 2) ** 2, Hh:'(x + 1)<sup>2</sup> + (y − 2)<sup>2</sup> = C', win:[-5, 3, -2, 6], p0:[0, 0]},
  {n:'y′ = −x/y', F:(x, y) => -x / y, cas:3, sep:'y dy = −x dx', int:'y<sup>2</sup>/2 = −x<sup>2</sup>/2 + c', gen:c => `x<sup>2</sup> + y<sup>2</sup> = ${c}`, H:(x, y) => x * x + y * y, Hh:'x<sup>2</sup> + y<sup>2</sup> = C', win:[-5, 5, -5, 5], p0:[3, 4]},
  {n:'x y′ = y', F:(x, y) => y / x, cas:3, sep:'dy/y = dx/x', int:'log|y| = log|x| + log c', gen:c => `y = ${c}x`, H:(x, y) => y / x, Hh:'y/x = c', win:[-4, 4, -4, 4], p0:[1, 2]},
  {n:'Ex 4 Q7: (x + 1)y′ = 2xy', F:(x, y) => 2 * x * y / (x + 1), cas:3, sep:'dy/y = 2x/(x + 1) dx = 2(1 − 1/(x + 1)) dx', int:'log|y| = 2x − 2 log|x + 1| + c', gen:c => `y = ${c}e<sup>2x</sup>/(x + 1)<sup>2</sup>`, H:(x, y) => y * (x + 1) ** 2 * Math.exp(-2 * x), Hh:'y(x + 1)<sup>2</sup>e<sup>−2x</sup> = A', win:[-0.8, 3, -2, 8], p0:[2, 3]},
  {n:'y′ = y² (Case 2)', F:(x, y) => y * y, cas:2, sep:'dy/y<sup>2</sup> = dx', int:'−1/y = x + c', gen:c => `x + 1/y = ${c}`, H:(x, y) => x + 1 / y, Hh:'x + 1/y = C', win:[-3, 3, -4, 4], p0:[0, 1]},
  {n:'Book Ex 12: y′ = x(2 log x + 1) (Case 1)', F:x => x * (2 * Math.log(x) + 1), cas:1, sep:'dy = x(2 log x + 1) dx', int:'y = x<sup>2</sup> log x + c', gen:c => `y = x<sup>2</sup> log x + ${c}`, H:(x, y) => y - x * x * Math.log(x), Hh:'y − x<sup>2</sup> log x = c', win:[0.1, 3, -4, 6], p0:[2, 0]},
  {n:'Ex 4 Q8: y′ = e<sup>3x + 4y</sup>', F:(x, y) => Math.exp(3 * x + 4 * y), cas:3, sep:'e<sup>−4y</sup> dy = e<sup>3x</sup> dx', int:'−e<sup>−4y</sup>/4 = e<sup>3x</sup>/3 + c', gen:c => `e<sup>3x</sup>/3 + e<sup>−4y</sup>/4 = ${c}`, H:(x, y) => Math.exp(3 * x) / 3 + Math.exp(-4 * y) / 4, Hh:'e<sup>3x</sup>/3 + e<sup>−4y</sup>/4 = C', win:[-2, 0.5, -1.5, 0.8], p0:[0, 0]},
];
let SPI = 0, SPT = null;
RD.sep = () => `
 <section class="panel"><h2>Variable separable: separate, integrate, add c, use the point</h2>
  <p class="big-idea"><b>Case 1</b> dy/dx = F(x): y = ∫F dx + c. <b>Case 2</b> dy/dx = G(y): ∫dy/G(y) = x + c. <b>Case 3</b> dy/dx = φ(x)ψ(y): ∫dy/ψ(y) = ∫φ(x) dx + c. One constant, on one side; a given point fixes it.</p>
  <div class="actions"><span class="lbl">Equation:</span>${SP.map((s, k) => `<button class="btn small" data-sp="${k}">${s.n}</button>`).join('')}</div>
  <div class="ctrl"><label>point x<sub>0</sub> ${nIn('spX', 0, 80, 'step="0.1"')}</label><label>y<sub>0</sub> ${nIn('spY', 0, 80, 'step="0.1"')}</label><label><input type="checkbox" id="spFam" checked> show other members</label></div>
  <div class="grid2"><div id="spPlot"></div><div id="spSteps"></div></div>
  <p class="note">Each short dash is the slope dy/dx at that point (the slope field). The red curve follows the dashes from your point — click anywhere on the graph to start a new curve. Where a curve turns vertical, dy/dx is infinite.</p><div id="spCheck"></div></section>`;
AD.sep = () => {
  const draw = () => { const s = SP[SPI], x0 = val('spX'), y0 = val('spY'), c = s.H(x0, y0), ok = isFinite(s.F(x0, y0)) && isFinite(c);
    const paths = []; if ($('#spFam').checked){ const [a, b, cc, d] = s.win; for (let i = 1; i <= 5; i++) for (const yy of [cc + (d - cc) * i / 6]) { const xx = a + (b - a) * (i % 2 ? 0.3 : 0.7); if (isFinite(s.F(xx, yy))) paths.push({pts:trace(s.F, xx, yy, s.win, 900), color:'var(--a2)', w:1.4, op:0.6}); } }
    SPT = ok ? trace(s.F, x0, y0, s.win) : []; if (ok) paths.push({pts:SPT, color:'var(--neg)', w:3});
    $('#spPlot').innerHTML = plot({win:s.win, F:s.F, paths, points:[{x:x0, y:y0, color:'var(--neg)', label:`(${fmt(x0, 2)}, ${fmt(y0, 2)})`}], click:true, aria:'slope field and solution curve'});
    $('#spPlot svg').onclick = ev => { const [x, y] = svgXY($('#spPlot svg'), ev); $('#spX').value = +x.toFixed(2); $('#spY').value = +y.toFixed(2); draw(); };
    $('#spSteps').innerHTML = !ok ? '<p class="trap">The equation is not defined at this point — pick another one.</p>' : steps([`Case ${s.cas}: ${s.cas === 1 ? 'only x on the right' : s.cas === 2 ? 'only y on the right' : 'a product φ(x)ψ(y)'}`, `Separate: ${s.sep}`, `Integrate: ${s.int}`, `General solution: ${s.gen('c')} (any c)`, `Through (${fmt(x0, 3)}, ${fmt(y0, 3)}): c = ${f4(c)} (from ${s.Hh.replace(/ = .*$/, '')} at the point)`, `Particular solution: <b>${s.gen(f4(c))}</b>`]);
    if (ok){ const pick4 = [0.15, 0.4, 0.65, 0.9].map(f => SPT[Math.floor(f * (SPT.length - 1))]).filter(p => p);
      $('#spCheck').innerHTML = `<div class="lbl">Check along the red curve: ${s.Hh.replace(/ = .*$/, '')} stays equal to c</div>` + table(['x', 'y', 'value'], pick4.map(([x, y]) => [fmt(x, 3), fmt(y, 4), f4(s.H(x, y))])) + '<p class="tip">The same value at every point: the curve traced from the slope field IS the particular solution found by integrating.</p>'; } else $('#spCheck').innerHTML = ''; };
  $$('[data-sp]').forEach(b => b.onclick = () => { SPI = +b.dataset.sp; const s = SP[SPI]; $('#spX').value = s.p0[0]; $('#spY').value = s.p0[1]; $$('[data-sp]').forEach(x => x.classList.toggle('sel', x === b)); draw(); });
  ['#spX', '#spY'].forEach(q => $(q).oninput = draw); $('#spFam').onchange = draw; $(`[data-sp="${SPI}"]`).click();
};

/* ----- book extras: modelling ----- */
const GROW = [['Ex 13 bacteria', 1250, Math.log(2), 6], ['Ex 14 deposit', 10000, 0.04, 20], ['Ex 16 carbon-14', 100, -Math.log(2) / 5700, 12000], ['Ex 17 drug', 2584.6, -Math.log(2) / 5, 12], ['Ex 5 Q4 oil', 100, -0.1, 30], ['Ex 5 Q10 satellite', 50, -0.004, 400]];
const COOL = [['Ex 15 cake', 185, 75, 30, 150, 137], ['Ex 5 Q5 tea', 95, 21, 1, 85, 51], ['Ex 5 Q6 cake', 250, 70, 30, 150, 100]];
RD.model = () => `
 <section class="panel"><h2>Growth and decay: y = Ae<sup>kt</sup> ${NOT}</h2>
  <p class="big-idea"><b>Rate ∝ amount:</b> dy/dt = ky ⇒ ∫dy/y = ∫k dt ⇒ log y = kt + c ⇒ y = Ae<sup>kt</sup>. k > 0 growth, k &lt; 0 decay. Doubling time log 2/k; half-life log 2/|k| — neither depends on A. It is just the variable separable method.</p>
  <div class="actions"><span class="lbl">Book:</span>${GROW.map((g, i) => `<button class="btn small" data-gr="${i}">${g[0]}</button>`).join('')}</div>
  <div class="ctrl"><label>A (at t = 0) ${nIn('grA', 1250, 100)}</label><label>k ${nIn('grK', 0.693147, 100, 'step="0.001"')}</label><label>t up to ${nIn('grT', 6, 80)}</label><label>find t when y = ${nIn('grY', 40000, 100)}</label></div><div id="grOut"></div></section>
 <section class="panel"><h2>Newton's law of cooling ${NOT}</h2>
  <p class="big-idea">dT/dt = −k(T − A), A = room temperature ⇒ T − A = (T<sub>0</sub> − A)e<sup>−kt</sup>. One reading fixes k.</p>
  <div class="actions"><span class="lbl">Book:</span>${COOL.map((c, i) => `<button class="btn small" data-cl="${i}">${c[0]}</button>`).join('')}</div>
  <div class="ctrl"><label>T<sub>0</sub> ${nIn('clT0', 185, 70)}</label><label>room A ${nIn('clA', 75, 70)}</label><label>after t<sub>1</sub> ${nIn('clt1', 30, 60)}</label><label>it is T<sub>1</sub> ${nIn('clT1', 150, 70)}</label><label>target T ${nIn('clT', 137, 70)}</label></div><div id="clOut"></div></section>`;
AD.model = () => {
  const gr = () => { const A = val('grA', 1), k = val('grK'), T = Math.max(0.1, val('grT', 1)), Y = val('grY'), pts = Array.from({length:101}, (_, i) => [T * i / 100, A * Math.exp(k * T * i / 100)]), tY = k ? Math.log(Y / A) / k : NaN;
    $('#grOut').innerHTML = lineChart([{pts, color:'var(--a1)', label:`y = ${fmt(A, 2)}e^(${fmt(k, 5)}t)`}], {xl:'t', aria:'growth or decay curve'}) + steps([`Model: y = ${fmt(A, 2)}e<sup>${fmt(k, 6)}t</sup> (${k > 0 ? 'growth' : k < 0 ? 'decay' : 'constant'})`,
      k ? `${k > 0 ? 'Doubling time' : 'Half-life'} = log 2/${fmt(Math.abs(k), 6)} = <b>${fmt(Math.log(2) / Math.abs(k), 4)}</b>` : 'k = 0: nothing changes', `y(${fmt(T, 2)}) = <b>${fmt(A * Math.exp(k * T), 4)}</b>`,
      isFinite(tY) && Y > 0 && A > 0 ? `y = ${fmt(Y, 2)} when e<sup>kt</sup> = ${fmt(Y / A, 5)} ⇒ t = log(${fmt(Y / A, 5)})/k = <b>${fmt(tY, 4)}</b>${tY < 0 ? ' (in the past)' : ''}` : 'Give a positive target y to find its time']); };
  $$('[data-gr]').forEach(b => b.onclick = () => { const g = GROW[+b.dataset.gr]; $('#grA').value = g[1]; $('#grK').value = +g[2].toFixed(8); $('#grT').value = g[3]; $('#grY').value = +(g[1] * (g[2] > 0 ? 2 : 0.5)).toFixed(4); gr(); });
  ['#grA', '#grK', '#grT', '#grY'].forEach(s => $(s).oninput = gr); gr();
  const cl = () => { const T0 = val('clT0'), A = val('clA'), t1 = Math.max(1e-6, val('clt1', 1)), T1 = val('clT1'), Tt = val('clT'), k = Math.log((T0 - A) / (T1 - A)) / t1;
    if (!(isFinite(k) && k > 0)){ $('#clOut').innerHTML = '<p class="trap">T<sub>1</sub> must lie between T<sub>0</sub> and the room temperature.</p>'; return; }
    const t = Math.log((T0 - A) / (Tt - A)) / k, tm = Math.max(t1 * 3, isFinite(t) ? t * 1.3 : 0), pts = Array.from({length:101}, (_, i) => [tm * i / 100, A + (T0 - A) * Math.exp(-k * tm * i / 100)]);
    $('#clOut').innerHTML = lineChart([{pts, color:'var(--a1)', label:'T(t)'}, {pts:[[0, A], [tm, A]], color:'var(--muted)', dash:'5 4', label:'room'}], {xl:'t', y0:Math.min(A, T0) - 5, aria:'cooling curve'}) + steps([`T − ${A} = ${fmt(T0 - A, 3)}e<sup>−kt</sup>`,
      `t = ${t1}: ${fmt(T1 - A, 3)} = ${fmt(T0 - A, 3)}e<sup>−${t1}k</sup> ⇒ k = log(${fmt(T0 - A, 3)}/${fmt(T1 - A, 3)})/${t1} = <b>${fmt(k, 6)}</b>`,
      isFinite(t) && t >= 0 ? `T = ${Tt}: ${fmt(Tt - A, 3)} = ${fmt(T0 - A, 3)}e<sup>−kt</sup> ⇒ t = log(${fmt(T0 - A, 3)}/${fmt(Tt - A, 3)})/k = <b>${fmt(t, 4)}</b>` : 'The target must lie between the starting and the room temperature',
      `T(45) = ${fmt(A + (T0 - A) * Math.exp(-k * 45), 4)}`]); };
  $$('[data-cl]').forEach(b => b.onclick = () => { const c = COOL[+b.dataset.cl]; ['clT0', 'clA', 'clt1', 'clT1', 'clT'].forEach((id, i) => $('#' + id).value = c[i + 1]); cl(); });
  ['#clT0', '#clA', '#clt1', '#clT1', '#clT'].forEach(s => $(s).oninput = cl); cl();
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
  <p class="lede">${EX.length} questions: every worked example and every exercise question of the book's Unit 3c, plus practice of every type. Topics marked "(extra)" are in the book but not in the 2026-27 exam. Verification questions ask for the derivative you need; the full LHS = RHS working is in the steps.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS)].map(([k, v]) => `<button class="btn small ${EXF === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS).filter(([k]) => GEN[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX.filter(e => EXF === 'all' || e.topic === EXF).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS[e.topic]}, EXTRA[e.topic] ? {title:NOT} : {}, e)))).join('')}</div>`;
AD.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx(b.dataset.gen), {fresh:true})));
};
RD.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">MCQ, Assertion–Reason and case questions. Every answer comes with its reason; your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AD.quiz = () => quizStart();
RD.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [
    ['Differential equation', 'contains derivative(s) of y with respect to x; ordinary = one independent variable · y′ = y₁ = dy/dx, y″ = y₂ = d²y/dx² (y₂ is NOT y²)'],
    ['Order', 'the highest derivative present (a positive integer)'],
    ['Degree', 'the power of that highest derivative, only when the equation is a polynomial in its derivatives · clear roots and 1/y′ first · a derivative inside e<sup>( )</sup>, log, sin ⇒ not defined · e<sup>y</sup>, log x, y⁵ are harmless'],
    ['General / particular', 'general: as many arbitrary constants as the order (a family of curves) · particular: constants fixed, none left (one curve)'],
    ['Verify', 'differentiate as often as the order → substitute → LHS = RHS · implicit: differentiate implicitly, use the relation to remove the constant · find c by putting the point in the SOLUTION'],
    ['Forming', 'n independent constants ⇒ differentiate n times, eliminate ⇒ order n, no constants · y = mx + c → y″ = 0 · x² = 4ay → xy′ = 2y · y = ae<sup>bx</sup> → yy″ = (y′)² · y = Ae<sup>px</sup> + Be<sup>qx</sup> → y″ − (p + q)y′ + pqy = 0'],
    ['Solving (separable)', 'Case 1 dy/dx = F(x): y = ∫F dx + c · Case 2 dy/dx = G(y): ∫dy/G = x + c · Case 3 dy/dx = φ(x)ψ(y): ∫dy/ψ = ∫φ dx + c · e<sup>x+y</sup> = e<sup>x</sup>e<sup>y</sup> · remove log(dy/dx) by taking e'],
    ['Useful integrals', '∫dy/y = log|y| · ∫e<sup>ay</sup>dy = e<sup>ay</sup>/a · ∫e<sup>−y</sup>dy = −e<sup>−y</sup> · ∫xe<sup>x</sup>dx = xe<sup>x</sup> − e<sup>x</sup> · ∫log x dx = x log x − x · 1/(x(x + 1)) = 1/x − 1/(x + 1) · log|y| = log|x| + log c ⇒ y = cx'],
    ['Extras (not examined)', 'dy/dt = ky ⇒ y = Ae<sup>kt</sup> · doubling time log 2/k · half-life log 2/|k| · continuous interest A = Pe<sup>rt</sup> · cooling T − A = (T₀ − A)e<sup>−kt</sup> · carbon-14 half-life ≈ 5700 years']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Taking the biggest power anywhere as the degree ((y′)⁴ + 3yy″ = 0 has degree 1); saying "not defined" because of e<sup>y</sup>; reading the degree before clearing a root or a dx/dy.</li>
  <li>Confusing y₂ (second derivative) with y², or (dy/dx)² with d²y/dx².</li>
  <li>Leaving a constant in a formed equation; differentiating fewer or more times than the number of constants; counting constants that are not independent (ae<sup>x+b</sup>) or not arbitrary (a fixed radius).</li>
  <li>Forgetting the constant, adding one on both sides, or finding c by putting the point into the differential equation instead of the solution.</li>
  <li>∫e<sup>−y</sup> dy = −e<sup>−y</sup>: the lost minus sign; e<sup>log x + c</sup> = e<sup>c</sup>·x, not x + e<sup>c</sup>; treating x + y as separable.</li>
  <li>Book slips: every example and every key of Exercises 1–4 (the examined part) was recomputed and matches. Beyond the syllabus: Ex 5 Q4 key prints 13.8 years (13.86 ≈ 13.9); Ex 5 Q8 key prints 2365.8 years (2365.7 with the exact k; "leaving creatures" means living creatures); Example 14(b) prints 17.32 years (17.33); Example 15 prints 136.92 °F (136.93; its "137 °F (approx.)" is right).</li></ul></section>`;

LAB.examples = EX;


/* ==================== UPGRADE (2026-12): an animation, a dropdown of worked examples and "Commerce in action" on every concept tab ====================
   Items are built by the same templates as the Worked examples tab (buildEx), so the dropdown, the picture and the tests read one source.
   Scenes: u5Ladder = climb to the highest derivative, then count its power; u5Fam = a family of solutions and the one curve a point picks;
   u5Ver = y, y′, y″ substituted along the curve; u5Form = members of a family and their one equation; u5Sep = slope field and the solution
   through the point; u5Mod = growth, decay and cooling curves with the readings marked. */
const u5Plain = h => String(h).replace(/<span class="frac"><span>(.*?)<\/span><span class="den">(.*?)<\/span><\/span>/g, '$1/$2').replace(/<sup>/g, '^').replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const u5Cut = (s, n = 64) => s.length > n ? s.slice(0, n - 1) + '…' : s;
const u5Tidy = s => String(s).replace(/^Book /, '').replace(/^Exercise /, 'Ex ');
const u5Q = q => u5Plain(q).replace(/^(Find the order and degree of|Order and degree of|Find|Solve|Verify that|Show that|Form the differential equation of( the family of)?)\s+/i, '');
function u5From(b, tag, x = {}){
  const ans = typeof b.ans === 'number' && isFinite(b.ans) ? b.ans : null;
  return Object.assign({id:b.id, t:x.t || u5Cut((tag === 'New' ? '' : u5Tidy(b.src) + ': ') + u5Q(b.q)), tag, q:b.q, steps:b.steps, ans, ansText:b.ansText, od:b.od || null, p:b.p, topic:b.topic, sc:x.sc || null}, x.biz ? {biz:x.biz} : {});
}
const u5Book = (topic, ex = []) => { ex.forEach((x, i) => x.id = 'n' + topic + (i + 1));   // stable ids for the new items: nod1, ngp2, …
  return EX.filter(e => e.topic === topic).map(e => u5From(buildEx(Object.assign({topicLabel:TOPICS[e.topic]}, e)), 'Book')).concat(ex); };
const u5New = (tag, topic, q, tp, x = {}) => u5From(buildEx(Object.assign({id:'new', topic, topicLabel:TOPICS[topic], src:tag === 'Exam' ? 'Exam style' : 'Commerce', q}, tp)), tag, x);
const u5Gen = topic => () => u5From(genEx(topic), 'New');

const u5W = id => Math.max(280, Math.min(720, ($('#' + id) || {}).clientWidth || 560));
const u5Row = (k, v, hot) => `<tr class="${hot ? 'hot' : ''}"><td style="text-align:left">${k}</td><td>${v}</td></tr>`;
const u5Tab = rows => `<div class="atw"><table class="atab">${rows.join('')}</table></div>`;
const u5Ans = (it, t) => t > 0.999 ? `<p class="tip"><b>Answer:</b> ${String(it.steps[it.steps.length - 1]).replace(/^Answer:\s*/, '')}</p>` : '';
const u5Cl = v => Math.max(0, Math.min(1, v));
const u5Lerp = (a, b, s) => a + (b - a) * s;
const u5Pt = (x, y, color, label) => isFinite(x) && isFinite(y) ? [Object.assign({x, y, color}, label ? {label} : {})] : [];
const u5None = (pid, it, t, msg) => { $('#u5G-' + pid).innerHTML = `<p class="note">${msg || 'No picture for this one: it is a written answer.'}</p>`; $('#u5R-' + pid).innerHTML = u5Ans(it, t); };
function u5Range(fs, a, b, pad = 0.12){
  const ys = []; fs.forEach(f => { for (let i = 0; i <= 200; i++){ const y = f(a + (b - a) * i / 200); if (isFinite(y)) ys.push(y); } });
  ys.sort((p, q) => p - q); if (!ys.length) return [-1, 1];
  let lo = ys[Math.floor(ys.length * 0.03)], hi = ys[Math.ceil(ys.length * 0.97) - 1]; if (hi - lo < 1e-9){ lo -= 1; hi += 1; }
  const m = (hi - lo) * pad; return [lo - m, hi + m];
}

/* ---- scene 1: the derivative ladder. Climb to the highest derivative (order), then count its power (degree) ---- */
const U5OD = {o20:[3, 4], o21:[2, null], o22:[2, 1]};
const U5DN = ['y', 'y′', 'y″', 'y‴'];
function u5Ladder(pid, it, t){
  const G = $('#u5G-' + pid), R = $('#u5R-' + pid); if (!G) return;
  const od = it.od || U5OD[it.id]; if (!od) return u5None(pid, it, t);
  const o = Math.min(3, od[0]), d = od[1], w = u5W('u5G-' + pid), h = 250, base = h - 34, gap = 56, lx = 76, s1 = u5Cl(t / 0.45), s2 = u5Cl((t - 0.5) / 0.35), lev = o * s1;
  let g = `<line x1="${lx - 22}" y1="${base + 14}" x2="${lx - 22}" y2="${base - 3 * gap - 16}" style="stroke:var(--muted);stroke-width:3"/><line x1="${lx + 22}" y1="${base + 14}" x2="${lx + 22}" y2="${base - 3 * gap - 16}" style="stroke:var(--muted);stroke-width:3"/>`;
  for (let k = 0; k <= 3; k++){ const y = base - k * gap, top = k === o && s1 >= 1, on = k <= lev + 1e-9;
    g += `<line x1="${lx - 22}" x2="${lx + 22}" y1="${y}" y2="${y}" style="stroke:${top ? 'var(--accent)' : on ? 'var(--a2)' : 'var(--line)'};stroke-width:${top ? 6 : 3}"/>`
      + `<text x="${lx - 34}" y="${y + 5}" text-anchor="end" style="fill:${top ? 'var(--accent)' : 'var(--ink)'};font-weight:${top ? 700 : 400};font-size:16px">${U5DN[k]}</text>`; }
  g += `<circle cx="${lx}" cy="${(base - lev * gap - 10).toFixed(1)}" r="8" style="fill:var(--accent)"/>`;
  const x0 = lx + 44, room = w - x0 - 8, yb = base - o * gap - 15;
  if (s2 > 0){
    if (d == null) g += `<rect x="${x0}" y="${yb - 8}" width="${Math.min(room, 190)}" height="44" rx="6" style="fill:var(--neg);opacity:${(0.3 + 0.7 * s2).toFixed(2)}"/><text x="${x0 + 8}" y="${yb + 9}" style="fill:#fff;font-weight:600;font-size:13px">not a polynomial</text><text x="${x0 + 8}" y="${yb + 27}" style="fill:#fff;font-weight:600;font-size:13px">⇒ degree not defined</text>`;
    else { const n = Math.min(d, Math.ceil(s2 * d)), bw = Math.min(34, room / d); for (let i = 0; i < n; i++) g += `<rect x="${(x0 + i * bw).toFixed(1)}" y="${yb}" width="${(bw - 4).toFixed(1)}" height="28" rx="4" style="fill:var(--a3)"/>` + (bw >= 20 ? `<text x="${(x0 + i * bw + (bw - 4) / 2).toFixed(1)}" y="${yb + 19}" text-anchor="middle" style="fill:#fff;font-weight:700">${i + 1}</text>` : '');
      g += `<text x="${x0}" y="${yb - 8}" style="fill:var(--muted);font-size:12px">power of ${U5DN[o]}: ${n}</text>`; } }
  G.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%;height:auto" role="img" aria-label="ladder of derivatives">${g}</svg>`;
  R.innerHTML = u5Tab([u5Row('equation', it.p && it.p.eq ? it.p.eq : 'as in the question'), u5Row('highest derivative', s1 >= 1 ? U5DN[o] : 'climbing … ' + U5DN[Math.floor(lev)], s1 < 1), u5Row('order', s1 >= 1 ? o : '…', s1 >= 1 && s2 <= 0),
      u5Row('a polynomial in the derivatives?', s2 > 0 ? (d == null ? 'no' : 'yes') : '…'), u5Row('degree', s2 >= 1 ? (d == null ? 'not defined' : d) : '…', s2 >= 1)])
    + '<p class="note">Order = the highest derivative present. Degree = its power, and only when the equation is a polynomial in its derivatives (clear roots and fractions first). Powers on lower derivatives do not count.</p>' + u5Ans(it, t);
}

/* ---- scene 2: a family of solution curves; the given point picks one (the constant morphs to its value) ---- */
const u5Poly = (x, K) => K.reduce((s, k, i) => s + k * x ** i, 0);
const u5e2 = (x, K) => K[0] * Math.exp(2 * x) + K[1] * Math.exp(-x), u5lg = (x, K) => Math.log(x) + K[0], u5ex = (x, K) => K[0] * Math.exp(2 * x);
const U5GP = {
  g1:{f:u5lg, Ks:[-3, -2, -1, 1, 2, 3].map(c => [c]), K1:[0], pt:[1, 0], win:[0.05, 5, -4, 4], F:x => 1 / x},
  g2:{f:u5e2, Ks:[[1, 1], [-1, 1], [1, -1], [0.5, -2], [-1, -1], [2, 0]], K1:[2, -3], win:[-1.5, 1, -8, 8]},
  g3:{f:u5Poly, Ks:[[0, 0, 1], [1, -1, 0.5], [-1, 0, -0.5], [2, 1, -0.3], [0, 2, 0.2], [-2, -1, 0.4]], K1:null, win:[-3, 3, -5, 5]},
  g4:{f:u5ex, Ks:[-3, -2, -1, 1, 2].map(c => [c]), K1:[3], pt:[0, 3], win:[-2, 1.2, -6, 6], F:(x, y) => 2 * y},
  g5:{f:u5e2, Ks:[[1, 1], [-1, 1], [1, -1], [0.5, -2], [-1, -1], [2, 0]], K1:null, win:[-1.5, 1, -8, 8]},
  g6:{f:u5lg, Ks:[-2, -1, 0, 1, 3].map(c => [c]), K1:[2], pt:[Math.E, 3], win:[0.05, 5, -4, 5], F:x => 1 / x},
  g7:{f:u5ex, Ks:[-3, -2, -1, 1, 2, 3].map(c => [c]), K1:null, win:[-2, 1.2, -6, 6], F:(x, y) => 2 * y}};
function u5GpGen(p){
  if (p.kind === 'count') return {f:u5Poly, Ks:[[1, 0, 0, 0], [-1, 1, 0, 0], [2, -1, 0.5, 0], [0, 1, -0.5, 0.2], [-2, 0, 1, -0.3], [0.5, -1, -0.5, 0.3]].map(K => K.slice(0, p.n)), K1:null, win:[-3, 3, -5, 5]};
  if (p.kind === 'poly'){ const c = p.y0 - p.a * p.x0 ** 2 - p.b * p.x0; return {f:(x, K) => p.a * x * x + p.b * x + K[0], Ks:[-6, -3, 3, 6].map(d => [c + d]), K1:[c], pt:[p.x0, p.y0], F:x => 2 * p.a * x + p.b, xw:[p.x0 - 3, p.x0 + 3]}; }
  if (p.kind === 'pow'){ const c = p.y0 / p.x0 ** p.n, m = Math.abs(c); return {f:(x, K) => K[0] * x ** p.n, Ks:[-2, -1, 0.5, 2].map(k => [k * m]), K1:[c], pt:[p.x0, p.y0], F:(x, y) => p.n * y / x, xw:[-3.5, 3.5]}; }
  if (p.kind === 'log'){ const x0 = Math.exp(p.m), c = p.y0 - p.m; return {f:u5lg, Ks:[-3, -1.5, 1.5, 3].map(d => [c + d]), K1:[c], pt:[x0, p.y0], F:x => 1 / x, xw:[0.05, x0 * 1.35]}; }
  if (p.kind === 'exp'){ const A = p.y0 + p.b, sp = 1.6 / Math.abs(p.k); return {f:(x, K) => K[0] * Math.exp(p.k * x) - p.b, Ks:[-6, -3, 3, 6].map(d => [A + d]), K1:[A], pt:[0, p.y0], F:(x, y) => p.k * (y + p.b), xw:[-sp, sp]}; }
  return null;
}
function u5FamData(it){
  if ('_fam' in it) return it._fam;
  let d = U5GP[it.id] || (it.sc && it.sc.fam) || (it.p ? u5GpGen(it.p) : null);
  if (d){ d = Object.assign({}, d); if (!d.win){ const [a, b] = d.xw, fs = d.Ks.concat(d.K1 ? [d.K1] : []).map(K => x => d.f(x, K)); let [lo, hi] = u5Range(fs, a, b);
    if (d.pt){ lo = Math.min(lo, d.pt[1] - 1); hi = Math.max(hi, d.pt[1] + 1); } d.win = [a, b, lo, hi]; } }
  return it._fam = d;
}
function u5Fam(pid, it, t){
  const G = $('#u5G-' + pid), R = $('#u5R-' + pid); if (!G) return; const d = u5FamData(it); if (!d) return u5None(pid, it, t);
  const n = d.Ks.length, shown = Math.min(n, Math.floor(u5Cl(t / 0.5) * n + 1e-9)), s = u5Cl((t - 0.55) / 0.3), K0 = d.Ks[Math.floor(n / 2)];
  const fns = d.Ks.slice(0, shown).map(K => ({f:x => d.f(x, K), color:'var(--muted)', w:1.3, op:0.7}));
  let Kn = null; if (d.K1 && t >= 0.55){ Kn = K0.map((k, i) => u5Lerp(k, d.K1[i], s)); fns.push({f:x => d.f(x, Kn), color:'var(--neg)', w:3}); }
  const pts = d.pt && t >= 0.5 ? u5Pt(d.pt[0], d.pt[1], 'var(--neg)', `(${fmt(d.pt[0], 3)}, ${fmt(d.pt[1], 3)})`) : [];
  G.innerHTML = plot({win:d.win, F:d.F, fns, points:pts, w:u5W('u5G-' + pid), aria:'family of solution curves'});
  const rows = [u5Row('members of the family drawn', `${shown} of ${n}`, t < 0.5), u5Row('arbitrary constants in the family', K0.length)];
  if (d.pt) rows.push(u5Row('given point', t >= 0.5 ? `(${fmt(d.pt[0], 4)}, ${fmt(d.pt[1], 4)})` : '…'));
  if (d.K1) rows.push(u5Row('constant now', Kn ? Kn.map(k => fmt(k, 4)).join(', ') : '…', t >= 0.55 && s < 1), u5Row('fixed by the point', s >= 1 ? d.K1.map(k => fmt(k, 4)).join(', ') : '…', s >= 1));
  else rows.push(u5Row('particular curve', 'none: every constant stays arbitrary'));
  R.innerHTML = u5Tab(rows) + `<p class="note">${d.K1 ? 'Grey: the general solution, one curve for each value of the constant. Red: the particular solution — the point fixes the constant.' : 'Every grey curve solves the same equation: the general solution is the whole family, with as many arbitrary constants as the order.'}${d.F ? ' The short dashes are the slopes dy/dx.' : ''}</p>` + u5Ans(it, t);
}

/* ---- scene 3: verify. The curve is drawn, then a tangent runs along it; at each checkpoint y, y′, y″ go into both sides ---- */
const U5VER = {
  v12:{fy:x => x + 2 / x, de:(x, y, P, Q) => [x * x * Q + x * P - y, 0], xs:[0.5, 1, 1.5, 2, 3], note:'Drawn for A = 1, B = 2.'},
  v13:{fy:x => 4 / x, de:(x, y, P) => [x * P + y, 0], xs:[0.5, 1, 1.5, 2, 3], note:'Drawn for c = 2 (xy = 4).'},
  v14:{fy:x => Math.exp(-2 * x), de:(x, y, P, Q) => [Q - 4 * y, 0], xs:[-1, -0.5, 0, 0.5, 1], note:'Drawn for option (b).'},
  v15:{fy:x => 5 * Math.exp(x) - 1, de:(x, y, P) => [P, y + 1], xs:[-1, -0.5, 0, 0.5, 1]},
  v16:{fy:x => Math.exp(-3 * x), de:(x, y, P, Q) => [Q + 2 * P - 3 * y, 0], xs:[-0.6, -0.3, 0, 0.3, 0.6]},
  v17:{fy:x => x * x, de:(x, y, P) => [x * P, 2 * y], xs:[-2, -1, 0.5, 1, 2]},
  v18:{fy:x => Math.exp(3 * x), de:(x, y, P, Q) => [Q + 2 * P - 3 * y, 0], xs:[-1, -0.5, 0, 0.3, 0.6]}};
function u5VerData(it){
  if ('_ver' in it) return it._ver;
  let d = U5VER[it.id] || (it.sc && it.sc.ver) || null; const v = VP.find(z => z.ex === it.id), p = it.p || {};
  if (!d && v) d = {fy:x => v.fy(x, v.a, v.b), de:(x, y, P, Q) => v.de(x, y, P, Q, v.a, v.b), xs:v.xs, note:v.a != null ? `Drawn for a = ${fmt(v.a)}${v.b ? `, b = ${fmt(v.b)}` : ''}.` : ''};
  if (!d && p.f && p.de){ const f = fxParse(p.f, ['x']), g = fxParse(p.de, ['x', 'y', 'P', 'Q']); if (f && g) d = {fy:x => f({x}), de:(x, y, P, Q) => [g({x, y, P, Q}), 0], xs:['pow', 'euler'].includes(p.kind) ? [0.4, 0.8, 1.2, 1.6, 2] : [-0.6, -0.2, 0.2, 0.6, 1]}; }
  if (d){ d = Object.assign({}, d); const a = Math.min(...d.xs), b = Math.max(...d.xs), m = (b - a) * 0.15; d.win = [a - m, b + m, ...u5Range([d.fy], a - m, b + m)];
    d.rows = d.xs.map(x => { const [y, P, Q] = derivs(d.fy, x), [L, Rt] = d.de(x, y, P, Q); return {x, y, P, Q, L, R:Rt, ok:isFinite(L) && isFinite(Rt) && Math.abs(L - Rt) < 1e-6 * (1 + Math.abs(L) + Math.abs(Rt))}; }); }
  return it._ver = d;
}
function u5Ver(pid, it, t){
  const G = $('#u5G-' + pid), R = $('#u5R-' + pid); if (!G) return; const d = u5VerData(it); if (!d) return u5None(pid, it, t);
  const [a, b] = d.win, xe = a + (b - a) * u5Cl(t / 0.25), s1 = u5Cl((t - 0.25) / 0.65), x0 = d.xs[0], x1 = d.xs[d.xs.length - 1], xm = x0 + (x1 - x0) * s1, w = u5W('u5G-' + pid);
  const fns = [{f:x => x <= xe + 1e-12 ? d.fy(x) : NaN, color:'var(--a1)', w:2.6}], passed = t > 0.25 ? d.rows.filter(r => r.x <= xm + 1e-9) : [];
  let pts = [], cur = null;
  if (t > 0.25){ const [ym, Pm, Qm] = derivs(d.fy, xm); if (isFinite(ym) && isFinite(Pm)){ const hw = (b - a) * 0.12; fns.push({f:x => Math.abs(x - xm) <= hw ? ym + Pm * (x - xm) : NaN, color:'var(--accent)', w:2}); pts = u5Pt(xm, ym, 'var(--accent)'); cur = [ym, Pm, Qm]; } }
  passed.forEach(r => pts.push(...u5Pt(r.x, r.y, r.ok ? 'var(--pos)' : 'var(--neg)')));
  const body = d.rows.map(r => passed.includes(r) ? `<tr class="${r === passed[passed.length - 1] ? 'hot' : ''}"><td>${fmt(r.x, 3)}</td><td>${fmt(r.y, 4)}</td><td>${fmt(r.P, 4)}</td><td>${fmt(r.Q, 4)}</td><td>${r.ok ? '≈ 0 ✓' : fmt(r.L - r.R, 4) + ' ✗'}</td></tr>` : `<tr><td>${fmt(r.x, 3)}</td><td colspan="4" style="text-align:left">…</td></tr>`).join('');
  G.innerHTML = plot({win:d.win, fns, points:pts, w, aria:'the function, its tangent and the checkpoints'})
    + `<div class="atw"><table class="atab"><tr><th>x</th><th>y</th><th>y′</th><th>y″</th><th>LHS − RHS</th></tr>${body}</table></div>`;
  const all = d.rows.every(r => r.ok), done = passed.length === d.rows.length;
  R.innerHTML = u5Tab([u5Row('x now', t > 0.25 ? fmt(xm, 3) : '…', true), u5Row('y', cur ? fmt(cur[0], 4) : '…'), u5Row('y′ (slope of the tangent)', cur ? fmt(cur[1], 4) : '…'), u5Row('y″', cur ? fmt(cur[2], 4) : '…'), u5Row('checkpoints passed', `${passed.length} of ${d.rows.length}`), u5Row('LHS at the last checkpoint', passed.length ? fmt(passed[passed.length - 1].L, 4) : '…'), u5Row('RHS at the last checkpoint', passed.length ? fmt(passed[passed.length - 1].R, 4) : '…')])
    + `<p class="${done ? (all ? 'tip' : 'trap') : 'note'}">${done ? (all ? '<b>LHS = RHS at every checkpoint</b> — the function satisfies the equation.' : '<b>LHS ≠ RHS</b> — the function does not satisfy the equation.') : 'The short straight line is the tangent: its slope is y′. At each checkpoint y, y′, y″ go into both sides of the equation.'}${d.note ? ' ' + d.note : ''}</p>` + u5Ans(it, t);
}

/* ---- scene 4: forming. Members of the family appear one by one; the one equation holds on each of them ---- */
const U5FORM = {
  f2:{fam:{h:'(x − 2)² + (y − 3)² = 25', order:1, y:(x, K) => 3 + K[0] * Math.sqrt(25 - (x - 2) ** 2), xr:[-1, 5]}, Ks:[[1], [-1]], de:"y' = (2 - x)/(y - 3)", win:[-4, 8, -3, 9]},
  f17:{fam:{h:'(x − h)² + (y − k)² = r²', order:2, y:(x, K) => K[1] + K[2] * Math.sqrt(2.25 - (x - K[0]) ** 2), xr:[-1, 1]}, Ks:[[-2, 0, 1], [-2, 0, -1], [0, 1, 1], [0, 1, -1], [2, -1, 1], [2, -1, -1]], de:"(1 + (y')^2)^3 = 2.25*(y'')^2", win:[-4, 4, -3.5, 3.5], note:'Drawn for r = 1.5: [1 + (y′)²]³ = r²(y″)².'},
  f18:{fam:{h:'y = ae<sup>x + b</sup>', order:1, y:(x, K) => K[0] * Math.exp(x + K[1]), xr:[-1, 1]}, Ks:[[1, 0], [0.5, 1], [2, -1], [-1, 0.5], [-0.5, -0.5]], de:"y' = y", win:[-2, 2, -6, 8], note:'Every member is Ce<sup>x</sup>: one constant, y′ = y.'}};
function u5FormData(it){
  if ('_form' in it) return it._form;
  const o = U5FORM[it.id], fp = FP.find(z => z.ex === it.id), fam = o ? o.fam : it.p && it.p.fam; if (!fam || !fam.y) return it._form = null;
  let Ks = o ? o.Ks : fp ? fp.ks : null;
  if (!Ks){ Ks = []; for (let i = 0; i < 80 && Ks.length < 5; i++){ const K = fam.k(), m = (fam.xr[0] + fam.xr[1]) / 2; if (derivs(x => fam.y(x, K), m).every(isFinite)) Ks.push(K); } }
  const xr = fam.xr, wd = xr[1] - xr[0], win0 = o ? o.win : fp ? fp.win : null, a = win0 ? win0[0] : xr[0] - wd * 0.5, b = win0 ? win0[1] : xr[1] + wd * 0.5;
  const win = win0 || [a, b, ...u5Range(Ks.map(K => x => fam.y(x, K)), a, b)], r = relC(o ? o.de : it.ansText || '', ['x', 'y', 'P', 'Q']);
  const rows = Ks.map(K => { const fy = x => fam.y(x, K); let x = NaN, q = null;
    for (const [lo, hi] of [xr, [a, b]]) for (const f of [0.5, 0.3, 0.7, 0.15, 0.85]){ if (q) break; const z = lo + (hi - lo) * f, v = derivs(fy, z); if (v.every(isFinite) && Math.abs(v[1]) < 1e3){ x = z; q = v; } }
    if (!q) return {K, x:NaN, y:NaN, P:NaN, Q:NaN, res:NaN, ok:false};
    const e = {x, y:q[0], P:q[1], Q:q[2]}, L = r ? r.L(e) : NaN, Rr = r ? r.R(e) : NaN;
    return {K, x, y:q[0], P:q[1], Q:q[2], res:L - Rr, ok:isFinite(L - Rr) && Math.abs(L - Rr) < 1e-5 * (1 + Math.abs(L) + Math.abs(Rr))}; });
  return it._form = {fam, Ks, win, rows, note:o && o.note};
}
const U5COL = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--accent)', 'var(--pos)', 'var(--neg)'];
function u5Form(pid, it, t){
  const G = $('#u5G-' + pid), R = $('#u5R-' + pid); if (!G) return; const d = u5FormData(it); if (!d) return u5None(pid, it, t);
  const n = d.Ks.length, per = 0.7 / n, fns = [], pts = [], done = [];
  d.Ks.forEach((K, i) => { const s = u5Cl((t - i * per) / per); if (s <= 0) return; const xe = d.win[0] + (d.win[1] - d.win[0]) * s;
    fns.push({f:x => x <= xe + 1e-12 ? d.fam.y(x, K) : NaN, color:U5COL[i % U5COL.length], w:2.2}); if (s >= 1){ done.push(i); pts.push(...u5Pt(d.rows[i].x, d.rows[i].y, U5COL[i % U5COL.length])); } });
  G.innerHTML = plot({win:d.win, fns, points:pts, w:u5W('u5G-' + pid), aria:'members of the family'});
  const body = d.rows.map((r, i) => done.includes(i) ? `<tr class="${i === done[done.length - 1] && t < 0.75 ? 'hot' : ''}"><td style="text-align:left">${r.K.slice(0, 3).map(k => fmt(k, 2)).join(', ')}</td><td>${fmt(r.x, 2)}</td><td>${fmt(r.P, 3)}</td><td>${fmt(r.Q, 3)}</td><td>${isFinite(r.res) ? (r.ok ? '≈ 0 ✓' : fmt(r.res, 4)) : '—'}</td></tr>` : `<tr><td style="text-align:left">member ${i + 1}</td><td colspan="4" style="text-align:left">…</td></tr>`).join('');
  const de = String(it.steps[it.steps.length - 1]).replace(/^Answer:\s*/, '');
  R.innerHTML = `<div class="atw"><table class="atab"><tr><th style="text-align:left">constants</th><th>x</th><th>y′</th><th>y″</th><th>LHS − RHS</th></tr>${body}</table></div>`
    + `<p class="${t >= 0.75 ? 'tip' : 'note'}">${d.fam.h}: ${d.fam.order} arbitrary constant${d.fam.order > 1 ? 's' : ''} ⇒ differentiate ${d.fam.order === 1 ? 'once' : 'twice'} and eliminate. ${t >= 0.75 ? 'Every member satisfies the one equation — and it contains no constant.' : 'Each colour is one member of the family.'}${d.note ? ' ' + d.note : ''}</p>`
    + (t >= 0.75 && t <= 0.999 ? `<p class="note">The equation: ${de}</p>` : '') + u5Ans(it, t);
}

/* ---- scene 5: slope field; the particular solution grows out of the point along the dashes, then other members appear ---- */
const U5SEP = {
  s1:[(x, y) => 1 - y, [0, 2], [-2, 3, -3, 5]], s2:[(x, y) => y * Math.log(y) / x, [1, Math.E], [0.2, 2.5, 0, 10]], s3:[(x, y) => Math.exp(y) * (Math.exp(x) + x * x), [0, -1], [-2, 1.5, -5, 1]],
  s4:[x => x * (2 * Math.log(x) + 1), [2, 0], [0.1, 3, -4, 6], [2]], s5:[(x, y) => (Math.exp(x) + 1) * y, [0, 0.5], [-3, 1.2, -4, 4]], s6:[(x, y) => -(y ** 5) / x ** 5, [1, 1], [0.5, 3, 0.3, 3]],
  s7:[(x, y) => (x + 1) / (2 - y), [0, 0], [-4, 2, -1, 5]], s8:[(x, y) => -(x * x - 1) * Math.exp(y) / (x * (Math.exp(2 * y) - 1)), [1, 1], [0.3, 3, 0.2, 3]],
  s9:[(x, y) => -x * Math.exp(x) * Math.sqrt(1 - y * y) / y, [0.5, 0.5], [-1, 1.5, 0.05, 1]], s10:[(x, y) => (x + 2) * (y + 2) / (x * y), [1, -1], [0.3, 3, -4, -0.2]],
  s11:[(x, y) => 2 * x * y / (x + 1), [2, 3], [-0.5, 3, -1, 10]], s12:[(x, y) => Math.exp(3 * x + 4 * y), [0, 0], [-2, 1, -2, 0.5]], s13:[x => x * Math.exp(x), [0, 1], [-3, 1.5, -1, 5]],
  s14:[(x, y) => y * y, [0, 1], [-3, 3, -4, 4]], s15:[(x, y) => 2 * y + 3, [0, 0], [-2, 1, -3, 5]], s16:[(x, y) => Math.exp(x - y), [0, 0], [-2, 2, -2, 2.5]],
  s17:[(x, y) => (2 * x + 1) / (3 * y * y), [0, 1], [-2, 2, -0.5, 3]], s18:[(x, y) => y * (1 + x) / x, [1, Math.E], [0.2, 2.5, 0, 32]], s19:[(x, y) => y / (x * (x + 1)), [1, 1], [0.2, 4, 0, 2.5]],
  s20:[(x, y) => Math.exp(2 * x - y), [0, 0], [-2, 2, -3, 3]], s21:[(x, y) => y / x, [1, 2], [-4, 4, -4, 4]], s22:[(x, y) => Math.exp(x + y), [0, -1], [-3, 1, -4, 0.5]],
  s23:[(x, y) => x + y, [0, 0], [-2, 2, -2, 3]], s24:[x => 3 * x * x - 8 * x + 10, [0, 500], [0, 11, 400, 1400], [10]], s25:[x => 3 * x * x - 8 * x + 10, [0, 500], [0, 11, 400, 1400], [5, 10]],
  s26:[(x, y) => -x / y, [3, 4], [-6, 6, -6, 6]], s27:[(x, y) => x / y, [1, 2], [-4, 4, -4, 4]], s28:[(x, y) => Math.exp(2 * x + 3 * y), [0, 0], [-2, 1, -2, 0.5]],
  s29:[x => 2 * x + 1, [1, 3], [-3, 2, -1, 6], [1]], s30:[(x, y) => y / (x + 1), [0, 1], [-0.9, 3, -1, 5]], s31:[(x, y) => (1 + y) / x, [1, 1], [0.2, 3, -1, 6]]};
const U5PHI = [x => x, x => x * x, x => 2 * x + 1, Math.exp, x => Math.exp(2 * x), x => 1 / x, () => 3, x => x * Math.exp(x)];
const U5PSI = [y => y, y => y * y, y => 1 / y, Math.exp, y => Math.exp(-y), y => 1 / (y * y), y => 1 + y];
function u5SepData(it){
  if ('_sep' in it) return it._sep;
  let s = U5SEP[it.id] || (it.sc && it.sc.sep), others = null; const p = it.p || {};
  if (!s && p.kind === 'case1'){ const Fx = x => p.a * x ** 3 / 3 + p.b * x * x / 2 + p.c * x, a = p.x0 - 1, b = p.x1 + 1; s = [x => p.a * x * x + p.b * x + p.c, [p.x0, p.y0], [a, b, ...u5Range([x => p.y0 + Fx(x) - Fx(p.x0)], a, b, 0.15)], [p.x1]]; }
  if (!s && (p.kind === 'par' || p.kind === 'gen')){ const st = p.kind === 'gen' ? p.starts : [[p.x0, p.y0]], ys = st.map(q => q[1]), x0 = st[0][0];
    s = [(x, y) => U5PHI[p.i](x) * U5PSI[p.j](y), st[0], [p.i === 5 ? 0.05 : x0 - 2, p.i === 5 ? 3 : x0 + 2, Math.min(...ys) - 2.5, Math.max(...ys) + 2.5]]; others = st.slice(1); }
  if (!s) return it._sep = null;
  const [F, [x0, y0], win, marks] = s, dy = (win[3] - win[2]) * 0.22;
  if (!others) others = [[x0, y0 + dy], [x0, y0 - dy]];
  others = others.filter(([x, y]) => isFinite(F(x, y))).map(([x, y]) => trace(F, x, y, win, 900));
  const path = trace(F, x0, y0, win), i0 = path.findIndex(q => q[0] === x0 && q[1] === y0);
  const mk = (marks || []).map(m => { for (let i = 1; i < path.length; i++){ const [xa, ya] = path[i - 1], [xb, yb] = path[i]; if ((xa - m) * (xb - m) <= 0 && xb !== xa) return [m, ya + (yb - ya) * (m - xa) / (xb - xa)]; } return null; }).filter(Boolean);
  const near = q => Math.hypot((q[0] - x0) / (win[1] - win[0]), (q[1] - y0) / (win[3] - win[2])) < 0.02, closed = path.length > 40 && near(path[0]) && near(path[path.length - 1]);
  return it._sep = {F, x0, y0, win, path, i0:Math.max(0, i0), closed:closed && i0 >= 0, others, mk};
}
function u5Sep(pid, it, t){
  const G = $('#u5G-' + pid), R = $('#u5R-' + pid); if (!G) return; const d = u5SepData(it); if (!d) return u5None(pid, it, t);
  const u = u5Cl((t - 0.15) / 0.65), s2 = u5Cl((t - 0.82) / 0.15), P = d.path, lo = d.closed ? d.i0 : Math.round(d.i0 * (1 - u)), hi = d.i0 + Math.round((P.length - 1 - d.i0) * u);
  const paths = []; if (s2 > 0) d.others.forEach(o => paths.push({pts:o, color:'var(--a2)', w:1.5, op:(0.65 * s2).toFixed(2)}));
  if (u > 0) paths.push({pts:P.slice(lo, hi + 1), color:'var(--neg)', w:3});
  const pts = u5Pt(d.x0, d.y0, 'var(--neg)', `(${fmt(d.x0, 2)}, ${fmt(d.y0, 2)})`); if (t >= 0.82) d.mk.forEach(([x, y]) => pts.push(...u5Pt(x, y, 'var(--accent)')));
  G.innerHTML = plot({win:d.win, F:d.F, paths, points:pts, w:u5W('u5G-' + pid), aria:'slope field and the solution curve'});
  const fr0 = P[hi] || [d.x0, d.y0], s0 = d.F(d.x0, d.y0), sf = d.F(fr0[0], fr0[1]);
  const rows = [u5Row('start (x₀, y₀)', `(${fmt(d.x0, 4)}, ${fmt(d.y0, 4)})`), u5Row('slope there, dy/dx', fmt(s0, 4)), u5Row('curve front (x, y)', u > 0 ? `(${fmt(fr0[0], 3)}, ${fmt(fr0[1], 3)})` : '…', u > 0 && u < 1), u5Row('slope at the front', u > 0 ? fmt(sf, 4) : '…')];
  d.mk.forEach(([x, y]) => rows.push(u5Row(`y(${fmt(x, 3)}) on the curve`, t >= 0.82 ? `≈ ${fmt(y, 2)}` : '…', t >= 0.82)));
  R.innerHTML = u5Tab(rows) + '<p class="note">Each dash is the slope dy/dx at that point. The red curve is the particular solution through the point: it follows the dashes. Blue: other members of the general solution (other values of c).</p>' + u5Ans(it, t);
}

/* ---- scene 6: growth, decay and cooling. The model runs forward in time; the readings and the answer are marked ---- */
const U5L2 = Math.log(2);
const U5MOD = {x1:{A:1250, k:U5L2, T:6, m:[0, 3, 5]}, x2:{A:10000, k:0.04, T:20, m:[10]}, x3:{A:10000, k:0.04, T:25, m:[U5L2 / 0.04]}, x4:{Am:75, T0:185, k:Math.log(110 / 75) / 30, T:90, m:[30, 45]},
  x5:{A:100, k:-U5L2 / 5700, T:12000, m:[5700]}, x6:{A:100, k:-U5L2 / 5700, T:13000, m:[11400]}, x7:{A:2250 * 2 ** 0.2, k:-U5L2 / 5, T:12, m:[1, 5]}, x8:{A:1, k:U5L2 / 5, T:15, m:[5, 10]},
  x9:{A:5, k:0.02, T:50, m:[0, 25]}, x10:{A:Math.exp(-Math.log(100) / 9), k:Math.log(100) / 9, T:11, m:[1, 10]}, x11:{A:5000, k:0.03, T:25, m:[5]}, x12:{A:5000, k:0.03, T:30, m:[U5L2 / 0.03]},
  x13:{A:1, k:Math.log(5) / 10, T:12, m:[10 * U5L2 / Math.log(5), 10]}, x14:{A:100, k:-0.1, T:30, m:[10 * Math.log(4)]}, x15:{Am:21, T0:95, k:Math.log(74 / 64), T:12, m:[1, Math.log(74 / 30) / Math.log(74 / 64)]},
  x16:{Am:70, T0:250, k:Math.log(2.25) / 30, T:100, m:[30, 30 * Math.log(6) / Math.log(2.25)]}, x17:{A:100, k:-U5L2 / 1600, T:3500, m:[100, 1600]}, x18:{A:100, k:-U5L2 / 5700, T:8000, m:[5700 * Math.log(4 / 3) / U5L2]},
  x19:{A:600, k:-U5L2 / 3, T:9, m:[3, 6]}, x20:{A:50, k:-0.004, T:400, m:[90]}, x21:{A:50, k:-0.004, T:400, m:[U5L2 / 0.004]}, x22:{A:1, k:0.3, T:8, m:[U5L2 / 0.3], note:'Drawn for k = 0.3; any k > 0 gives the same picture.'}};
function u5ModGen(p){
  if (p.kind === 'double'){ const k = U5L2 / p.T2, t = Math.log(p.m) / k; return {A:1, k, T:t * 1.15, m:[p.T2, t]}; }
  if (p.kind === 'half') return {A:100, k:-U5L2 / p.H, T:Math.max(p.t, p.H) * 1.25, m:[p.H, p.t]};
  if (p.kind === 'interest') return {A:p.P, k:p.r / 100, T:p.t * 1.25, m:[p.t]};
  if (p.kind === 'cool'){ const k = Math.log((p.T0 - p.Am) / (p.T1 - p.Am)) / p.t1, t = Math.log((p.T0 - p.Am) / (p.T2 - p.Am)) / k; return {Am:p.Am, T0:p.T0, k, T:t * 1.3, m:[p.t1, t]}; }
  return null;
}
function u5ModData(it){
  if ('_mod' in it) return it._mod;
  let d = U5MOD[it.id] || (it.sc && it.sc.mod) || (it.p && it.p.kind ? u5ModGen(it.p) : null); if (!d) return it._mod = null;
  d = Object.assign({}, d); d.cool = d.Am != null; d.f = d.cool ? t => d.Am + (d.T0 - d.Am) * Math.exp(-d.k * t) : t => d.A * Math.exp(d.k * t);
  const ys = [d.f(0), d.f(d.T)].concat(d.m.map(d.f)); d.win = d.cool ? [0, d.T, d.Am - (d.T0 - d.Am) * 0.08, d.T0 + (d.T0 - d.Am) * 0.08] : [0, d.T, 0, Math.max(...ys) * 1.12];
  return it._mod = d;
}
function u5Mod(pid, it, t){
  const G = $('#u5G-' + pid), R = $('#u5R-' + pid); if (!G) return; const d = u5ModData(it); if (!d) return u5None(pid, it, t);
  const te = d.T * u5Cl(t / 0.85), fns = [{f:x => x <= te + 1e-9 ? d.f(x) : NaN, color:'var(--a1)', w:2.6}];
  if (d.cool) fns.push({f:() => d.Am, color:'var(--muted)', w:1.4, dash:'5 4', label:'room', lx:d.T * 0.9});
  const pts = []; d.m.filter(m => m <= te + 1e-9).forEach(m => pts.push(...u5Pt(m, d.f(m), 'var(--neg)', m <= d.T * 0.62 ? `(${fmt(m, 2)}, ${fmt(d.f(m), 2)})` : '')));
  G.innerHTML = plot({win:d.win, fns, points:pts, w:u5W('u5G-' + pid), aria:'growth, decay or cooling curve'});
  const form = d.cool ? `T = ${fmt(d.Am, 2)} + ${fmt(d.T0 - d.Am, 2)}e<sup>−${fmt(d.k, 6)}t</sup>` : `y = ${fmt(d.A, 4)}e<sup>${fmt(d.k, 6)}t</sup>`;
  const rows = [u5Row('model', form), u5Row('t now', fmt(te, 3), true), u5Row(d.cool ? 'temperature now' : 'value now', fmt(d.f(te), 4), true)].concat(d.m.map(m => u5Row(`at t = ${fmt(m, 3)}`, m <= te + 1e-9 ? fmt(d.f(m), 4) : '…')));
  const note = d.cool ? 'Newton\'s law of cooling: the gap to the room temperature shrinks by the same factor in equal times.' : d.k > 0 ? `Growth: the value doubles every log 2/k = ${fmt(U5L2 / d.k, 4)} time units, whatever its size.` : `Decay: half of it goes every log 2/|k| = ${fmt(-U5L2 / d.k, 4)} time units (the half-life).`;
  R.innerHTML = u5Tab(rows) + `<p class="note">${note}${d.note ? ' ' + d.note : ''}</p>` + u5Ans(it, t);
}
const U5DRAW = {od:u5Ladder, gp:u5Fam, ver:u5Ver, form:u5Form, sep:u5Sep, model:u5Mod};
const u5Load = pid => it => playLoop('u5' + pid, pid === 'od' ? 4 : 5, t => U5DRAW[pid](pid, it, t), 1);

/* ---- new commerce and exam items (answers recomputed in tests/test05.py) ---- */
const U5X = {
 od:() => u5Book('od', [
  u5New('Commerce', 'od', `A firm's marginal cost satisfies ${F('dC', 'dx')} = 3x<sup>2</sup> − 8x + 10. Find the order and degree of this differential equation.`, OD('dC/dx = 3x<sup>2</sup> − 8x + 10', 1, 1, ['The only derivative is dC/dx, a first derivative ⇒ order 1', 'It appears to the power 1']), {biz:'Order 1: one starting fact (the fixed cost C(0)) is enough to pin down the whole cost function.'}),
  u5New('Commerce', 'od', `A shop's stock level I(t) follows (${F('d<sup>2</sup>I', 'dt<sup>2</sup>')})<sup>2</sup> + 5${F('dI', 'dt')} = 4I. Find the order and degree.`, OD('(d²I/dt²)<sup>2</sup> + 5 dI/dt = 4I', 2, 2, ['Highest derivative: d²I/dt² ⇒ order 2', 'Every derivative has a whole-number power (a polynomial in the derivatives); d²I/dt² is squared']), {biz:'Order 2: you need two starting facts — today\'s stock and how fast it is changing.'}),
  u5New('Exam', 'od', `Find the order and degree of (${D3Y})<sup>2</sup> + (${D2Y})<sup>5</sup> + y = 0.`, OD('(y‴)<sup>2</sup> + (y″)<sup>5</sup> + y = 0', 3, 2, ['Highest derivative: d³y/dx³ ⇒ order 3', 'Its power is 2; the 5 belongs to the lower derivative y″ and does not count'])),
  u5New('Exam', 'od', `Find the order and degree of ${D2Y} = √(1 + ${DY}).`, OD('y″ = √(1 + y′)', 2, 2, ['Clear the root first: square both sides ⇒ (y″)<sup>2</sup> = 1 + y′', 'Highest derivative y″ ⇒ order 2; now a polynomial, and y″ is squared'])),
  u5New('Exam', 'od', `Find the order and degree of ${DY} + log(${D2Y}) = 0.`, OD('y′ + log(y″) = 0', 2, null, ['Highest derivative: d²y/dx² ⇒ order 2', 'y″ sits inside log ⇒ not a polynomial in its derivatives ⇒ the degree is not defined']))]),
 gp:() => u5Book('gp', [
  u5New('Commerce', 'gp', `Sales grow as ${F('dS', 'dt')} = 0.2S, whose general solution is S = Ae<sup>0.2t</sup>. Launch sales are S(0) = 500 units. Find the particular solution and S(5).`, C('S(5)', 500 * Math.E, ['Put t = 0, S = 500 in the general solution: 500 = Ae<sup>0</sup> = A', 'Particular solution: S = 500e<sup>0.2t</sup>', 'S(5) = 500e<sup>1</sup> = 500 × 2.718282', 'Answer: <b>S(5) ≈ 1,359.14 units</b>']),
    {sc:{fam:{f:(x, K) => K[0] * Math.exp(0.2 * x), Ks:[200, 350, 650, 800].map(c => [c]), K1:[500], pt:[0, 500], win:[0, 8, 0, 2600], F:(x, y) => 0.2 * y}}, biz:'Every firm growing 20% a year obeys the same equation; its own launch figure picks its curve.'}),
  u5New('Commerce', 'gp', `Marginal cost is ${F('dC', 'dx')} = 4 + 0.2x, so C = 4x + 0.1x<sup>2</sup> + K. The fixed cost is ₹300. Find the cost of 20 units.`, C('C(20) in ₹', 420, ['Fixed cost = cost at zero output: C(0) = 300 ⇒ 0 + 0 + K = 300 ⇒ K = 300', 'Particular solution: C = 4x + 0.1x<sup>2</sup> + 300', 'C(20) = 80 + 40 + 300', 'Answer: <b>C(20) = ₹420</b>']),
    {sc:{fam:{f:(x, K) => 4 * x + 0.1 * x * x + K[0], Ks:[100, 200, 400, 500].map(c => [c]), K1:[300], pt:[0, 300], win:[0, 25, 0, 800], F:x => 4 + 0.2 * x}}, biz:'The fixed cost is the point that picks the one cost curve out of the family C = ∫MC dx + K.'}),
  u5New('Commerce', 'gp', `Marginal revenue is ${F('dR', 'dx')} = 100 − 2x, so R = 100x − x<sup>2</sup> + c. With no sales there is no revenue (R(0) = 0). Find R(30).`, C('R(30) in ₹', 2100, ['R(0) = 0 ⇒ 0 − 0 + c = 0 ⇒ c = 0', 'Particular solution: R = 100x − x<sup>2</sup>', 'R(30) = 3000 − 900', 'Answer: <b>R(30) = ₹2,100</b>']),
    {sc:{fam:{f:(x, K) => 100 * x - x * x + K[0], Ks:[-1000, -500, 500, 1000].map(c => [c]), K1:[0], pt:[0, 0], win:[0, 60, -1200, 3600], F:x => 100 - 2 * x}}, biz:'Revenue is zero when nothing is sold: that natural condition fixes the constant in R = ∫MR dx.'}),
  u5New('Exam', 'gp', `y = x<sup>3</sup> + c is the general solution of ${DY} = 3x<sup>2</sup>. Find the particular solution through (1, 4) and the value of y(2).`, C('y(2)', 11, ['Put x = 1, y = 4 in the solution: 4 = 1 + c ⇒ c = 3', 'Particular solution: y = x<sup>3</sup> + 3', 'y(2) = 8 + 3', 'Answer: <b>y(2) = 11</b>']),
    {sc:{fam:{f:(x, K) => x ** 3 + K[0], Ks:[-3, -1, 1, 5].map(c => [c]), K1:[3], pt:[1, 4], win:[-2.2, 2.2, -8, 14], F:x => 3 * x * x}}}),
  u5New('Exam', 'gp', `y = cx is the general solution of x ${DY} = y. Find c for the line through (2, 6).`, C('c', 3, ['Put x = 2, y = 6 in the solution: 6 = 2c', 'Answer: <b>c = 3</b> (the line y = 3x)']),
    {sc:{fam:{f:(x, K) => K[0] * x, Ks:[-2, -1, 1, 2].map(c => [c]), K1:[3], pt:[2, 6], win:[-4, 4, -8, 10], F:(x, y) => y / x}}})]),
 ver:() => u5Book('ver', [
  u5New('Commerce', 'ver', `A deposit grows as P = 1000e<sup>0.05t</sup>. Verify that it satisfies ${F('dP', 'dt')} = 0.05P, and find P(10).`, C('P(10) in ₹', 1000 * Math.exp(0.5), ['dP/dt = 1000 × 0.05e<sup>0.05t</sup> = 0.05 × 1000e<sup>0.05t</sup> = 0.05P: LHS = RHS ✓', 'P(10) = 1000e<sup>0.5</sup> = 1000 × 1.648721', 'Answer: <b>P(10) ≈ ₹1,648.72</b>']),
    {sc:{ver:{fy:x => 1000 * Math.exp(0.05 * x), de:(x, y, P) => [P, 0.05 * y], xs:[0, 5, 10, 15, 20]}}, biz:'Continuous compounding at 5%: the growth rate is always 5% of the balance — that is what the equation says.'}),
  u5New('Commerce', 'ver', `Demand is q = 100/p. Is it a solution of p ${F('dq', 'dp')} = −q (unit elasticity)? (yes / no)`, C('yes or no', NaN, ['dq/dp = −100/p<sup>2</sup>', 'p · dq/dp = −100/p = −q: LHS = RHS', 'So revenue pq = 100 at every price', 'Answer: <b>yes</b>'], {check:chkYN(true), ph:'yes / no', ansText:'yes'}),
    {sc:{ver:{fy:x => 100 / x, de:(x, y, P) => [x * P, -y], xs:[1, 2, 4, 5, 10]}}, biz:'With unit elasticity a price cut raises quantity in exactly the same proportion, so revenue stays the same.'}),
  u5New('Exam', 'ver', 'Is y = xe<sup>x</sup> a solution of y″ − 2y′ + y = 0? (yes / no)', C('yes or no', NaN, ['y′ = (x + 1)e<sup>x</sup>, y″ = (x + 2)e<sup>x</sup>', 'LHS = (x + 2 − 2x − 2 + x)e<sup>x</sup> = 0 = RHS', 'Answer: <b>yes</b>'], {check:chkYN(true), ph:'yes / no', ansText:'yes'}),
    {sc:{ver:{fy:x => x * Math.exp(x), de:(x, y, P, Q) => [Q - 2 * P + y, 0], xs:[-1, -0.5, 0, 0.5, 1]}}}),
  u5New('Exam', 'ver', 'Is y = x<sup>2</sup> + 2x a solution of xy′ − y = x<sup>2</sup>? (yes / no)', C('yes or no', NaN, ['y′ = 2x + 2 ⇒ xy′ = 2x<sup>2</sup> + 2x', 'xy′ − y = 2x<sup>2</sup> + 2x − x<sup>2</sup> − 2x = x<sup>2</sup> = RHS', 'Answer: <b>yes</b>'], {check:chkYN(true), ph:'yes / no', ansText:'yes'}),
    {sc:{ver:{fy:x => x * x + 2 * x, de:(x, y, P) => [x * P - y, x * x], xs:[-2, -1, 0.5, 1, 2]}}}),
  u5New('Exam', 'ver', 'Is y = e<sup>x</sup> + 1 a solution of y′ = y? (yes / no)', C('yes or no', NaN, ['y′ = e<sup>x</sup>, but y = e<sup>x</sup> + 1', 'LHS − RHS = e<sup>x</sup> − (e<sup>x</sup> + 1) = −1 ≠ 0', 'Answer: <b>no</b> (y = e<sup>x</sup> + 1 solves y′ = y − 1 instead)'], {check:chkYN(false), ph:'yes / no', ansText:'no'}),
    {sc:{ver:{fy:x => Math.exp(x) + 1, de:(x, y, P) => [P, y], xs:[-1, -0.5, 0, 0.5, 1]}}})]),
 form:() => u5Book('form', [
  u5New('Commerce', 'form', 'In a market every firm\'s sales (₹ lakh) after x years follow y = Ae<sup>0.08x</sup>, where A differs from firm to firm. Form the differential equation.', FM({h:'y = Ae<sup>0.08x</sup>', order:1, y:(x, K) => K[0] * Math.exp(0.08 * x), k:() => [U(1, 5)], xr:[0, 10]}, ['One constant A ⇒ differentiate once', 'y′ = 0.08Ae<sup>0.08x</sup> = 0.08y'], 'dy/dx = 0.08y', "y' = 0.08y"),
    {biz:'A is the firm\'s own size; eliminating it leaves the law every firm shares: sales grow at 8% of their current level.'}),
  u5New('Commerce', 'form', 'A firm\'s cost is y = Ae<sup>0.1x</sup> + B (x = output; A, B arbitrary — B is the fixed part). Form the differential equation.', FM({h:'y = Ae<sup>0.1x</sup> + B', order:2, y:(x, K) => K[0] * Math.exp(0.1 * x) + K[1], k:() => [U(1, 5), U(10, 50)], xr:[0, 20]}, ['Two constants ⇒ differentiate twice', 'y′ = 0.1Ae<sup>0.1x</sup> (B, the fixed cost, has gone)', 'y″ = 0.01Ae<sup>0.1x</sup> = 0.1y′ (A has gone)'], 'y″ = 0.1y′', "y'' = 0.1y'"),
    {biz:'The fixed cost disappears on the first differentiation: marginal cost never depends on it.'}),
  u5New('Exam', 'form', 'Form the differential equation of y = Ax<sup>3</sup> (A arbitrary).', FM({h:'y = Ax<sup>3</sup>', order:1, y:(x, K) => K[0] * x ** 3, k:() => [sg() * U(0.5, 3)], xr:[0.4, 2]}, ['One constant ⇒ differentiate once', 'y′ = 3Ax<sup>2</sup>; multiply by x: xy′ = 3Ax<sup>3</sup> = 3y'], 'x dy/dx = 3y', "x y' = 3y")),
  u5New('Exam', 'form', 'Form the differential equation of y = Ae<sup>x</sup> + Be<sup>−2x</sup> (A, B arbitrary).', FM({h:'y = Ae<sup>x</sup> + Be<sup>−2x</sup>', order:2, y:(x, K) => K[0] * Math.exp(x) + K[1] * Math.exp(-2 * x), k:() => [U(-3, 3), U(-3, 3)], xr:[-0.7, 0.7]}, ['Two constants ⇒ differentiate twice', 'y′ = Ae<sup>x</sup> − 2Be<sup>−2x</sup>, y″ = Ae<sup>x</sup> + 4Be<sup>−2x</sup>', 'y″ + y′ = 2Ae<sup>x</sup> + 2Be<sup>−2x</sup> = 2y'], 'y″ + y′ − 2y = 0', "y'' + y' - 2y = 0"))]),
 sep:() => u5Book('sep', [
  u5New('Commerce', 'sep', `A shop's customers grow as ${F('dN', 'dt')} = 0.1N (t in months). It has 2,000 customers now. How many after 10 months?`, C('N(10)', 2000 * Math.E, ['Case 2 — separate: dN/N = 0.1 dt', 'Integrate: log N = 0.1t + c ⇒ N = Ae<sup>0.1t</sup>', 'N(0) = 2000 ⇒ A = 2000', 'N(10) = 2000e<sup>1</sup> = 2000 × 2.718282', 'Answer: <b>N(10) ≈ 5,436.56 customers</b>']),
    {sc:{sep:[(x, y) => 0.1 * y, [0, 2000], [0, 12, 0, 7500], [10]]}, biz:'Word of mouth: each customer brings new ones, so growth is proportional to the number already there.'}),
  u5New('Commerce', 'sep', `A price p moves towards ₹20 as ${F('dp', 'dt')} = 0.5(20 − p) (t in months). Today p = ₹10. Find p after 2 months.`, C('p(2) in ₹', 20 - 10 * Math.exp(-1), ['Case 2 — separate: dp/(20 − p) = 0.5 dt', 'Integrate: −log|20 − p| = 0.5t + c ⇒ 20 − p = Ae<sup>−0.5t</sup>', 'p(0) = 10 ⇒ A = 10, so p = 20 − 10e<sup>−0.5t</sup>', 'p(2) = 20 − 10e<sup>−1</sup> = 20 − 3.678794', 'Answer: <b>p(2) ≈ ₹16.32</b>']),
    {sc:{sep:[(x, y) => 0.5 * (20 - y), [0, 10], [0, 8, 0, 25], [2]]}, biz:'Price adjustment: the further the price is from equilibrium, the faster it moves — it levels off at ₹20.'}),
  u5New('Commerce', 'sep', `A workshop's marginal cost is ${F('dC', 'dx')} = 20 + 0.6x (₹ per unit) and its fixed cost is ₹1,000. Find the cost of 50 units.`, C('C(50) in ₹', 2750, ['Case 1 — integrate directly: C = 20x + 0.3x<sup>2</sup> + c', 'Fixed cost: C(0) = 1000 ⇒ c = 1000', 'C(50) = 1000 + 750 + 1000', 'Answer: <b>C(50) = ₹2,750</b>']),
    {sc:{sep:[x => 20 + 0.6 * x, [0, 1000], [0, 60, 800, 3500], [50]]}, biz:'Case 1 is how a cost accountant rebuilds total cost from the marginal cost and the fixed cost.'}),
  u5New('Exam', 'sep', `Solve ${DY} = 3x<sup>2</sup>y, given y(0) = 2, and find y(1).`, C('y(1)', 2 * Math.E, ['Case 3 — separate: dy/y = 3x<sup>2</sup> dx', 'Integrate: log|y| = x<sup>3</sup> + c', 'At (0, 2): c = log 2 ⇒ y = 2e<sup>x³</sup>', 'y(1) = 2e', 'Answer: <b>y(1) = 2e ≈ 5.4366</b>']),
    {sc:{sep:[(x, y) => 3 * x * x * y, [0, 2], [-1.5, 1.3, 0, 12], [1]]}}),
  u5New('Exam', 'sep', `Solve ${DY} = 2x/y, given y(0) = 3, and find y(2).`, C('y(2)', Math.sqrt(17), ['Case 3 — separate: y dy = 2x dx', 'Integrate: y<sup>2</sup>/2 = x<sup>2</sup> + c', 'At (0, 3): c = 9/2 ⇒ y<sup>2</sup> = 2x<sup>2</sup> + 9 (y > 0)', 'y(2) = √(8 + 9) = √17', 'Answer: <b>y(2) = √17 ≈ 4.1231</b>']),
    {sc:{sep:[(x, y) => 2 * x / y, [0, 3], [-3, 3, 0, 7], [2]]}})]),
 model:() => u5Book('model', [
  u5New('Commerce', 'model', '₹50,000 is invested at 6% a year compounded continuously. Find the amount after 5 years.', C('A(5) in ₹', 50000 * Math.exp(0.3), ['dA/dt = 0.06A ⇒ A = 50000e<sup>0.06t</sup>', 'A(5) = 50000e<sup>0.3</sup> = 50000 × 1.349859', 'Answer: <b>≈ ₹67,492.94</b>']),
    {sc:{mod:{A:50000, k:0.06, T:12, m:[5]}}, biz:'Banks quote continuous compounding as the limit of compounding more and more often: A = Pe<sup>rt</sup>.'}),
  u5New('Commerce', 'model', 'A machine bought for ₹2,00,000 loses value continuously at 10% a year (dV/dt = −0.1V). Find its value after 3 years.', C('V(3) in ₹', 200000 * Math.exp(-0.3), ['dV/V = −0.1 dt ⇒ V = 200000e<sup>−0.1t</sup>', 'V(3) = 200000e<sup>−0.3</sup> = 200000 × 0.740818', 'Answer: <b>≈ ₹1,48,163.64</b>']),
    {sc:{mod:{A:200000, k:-0.1, T:10, m:[3]}}, biz:'Continuous depreciation: like the written-down value method, but without year-end jumps.'}),
  u5New('Commerce', 'model', 'Demand for a product in a town grows continuously at 5% a year. After how many years is it 50% higher than now?', C('t in years', Math.log(1.5) / 0.05, ['D = D<sub>0</sub>e<sup>0.05t</sup>; 50% higher ⇒ e<sup>0.05t</sup> = 1.5', 't = log 1.5/0.05 = 0.405465/0.05', 'Answer: <b>≈ 8.11 years</b>']),
    {sc:{mod:{A:100, k:0.05, T:12, m:[Math.log(1.5) / 0.05]}}, biz:'Capacity planning: how soon a shop must expand if demand keeps growing at the same rate.'}),
  u5New('Exam', 'model', 'A sum doubles in 10 years when interest is compounded continuously. Find the rate of interest.', C('rate r in %', 100 * Math.log(2) / 10, ['A = Pe<sup>rt</sup>; doubling: e<sup>10r</sup> = 2', 'r = log 2/10 = 0.0693147', 'Answer: <b>r ≈ 6.93% a year</b>']),
    {sc:{mod:{A:1, k:U5L2 / 10, T:14, m:[10]}}})])};
const U5HEAD = {od:['Watch the order and degree being read', 'climb to the highest derivative, then count its power'], gp:['Watch one curve picked from the family', 'the family appears, then the point fixes the constant'],
  ver:['Watch the check run along the curve', 'y, y′, y″ go into both sides at each checkpoint'], form:['Watch the family and its one equation', 'members appear; every one satisfies the same equation'],
  sep:['Watch the solution follow the slope field', 'the curve grows from the given point along the dashes'], model:['Watch the model run forward', 'growth, decay or cooling, with the readings marked']};
const U5BIZ = {
  od:[['Read a model before solving it', 'An analyst first checks the order of a cost, demand or stock equation: order 1 needs one starting value, order 2 needs two.'], ['Stock and production models', 'Stock that reacts to its own rate of change gives order-2 models; the degree tells you whether the usual methods apply.'], ['When the degree is not defined', 'Models with e<sup>y′</sup> or log y″ are solved by software that follows the slope step by step — the idea in the Variable separable tab.']],
  gp:[['One equation, many businesses', 'dS/dt = 0.2S fits every firm whose sales grow 20% a year; each firm\'s own starting figure S(0) picks its particular curve.'], ['The fixed cost fixes the constant', 'Integrating marginal cost gives the family C = ∫MC dx + K; the fixed cost (the cost at zero output) picks K.'], ['A forecast needs a starting value', 'A growth rate alone cannot give a number: you also need where you start — the condition that turns the general solution into a particular one.']],
  ver:[['Test a pricing model', 'If q = 100/p then p·dq/dp = −q, so revenue p·q is 100 at every price: substituting back proves the claim.'], ['Check a spreadsheet forecast', 'Put the forecast column into the growth rule: every row should give LHS = RHS, just like the checkpoint table.'], ['Audit a formula', 'Verification is how an auditor tests a claimed formula: recompute both sides at a few points and compare.']],
  form:[['From a pattern to a rule', 'If sales always look like y = Ae<sup>0.08x</sup> whatever A is, the rule behind them is y′ = 0.08y: growth proportional to size.'], ['Constants are business details', 'A and B (starting level, fixed cost) differ from firm to firm; eliminating them leaves the law all the firms share.'], ['Both directions', 'Economists go from observed curves to the differential equation (forming) and from the equation back to the curves (solving).']],
  sep:[['Customer growth', 'dN/dt = 0.1N: customers grow in proportion to customers. Separate and integrate: N = N<sub>0</sub>e<sup>0.1t</sup>.'], ['Price adjustment', 'dp/dt = k(p* − p): the price closes the gap to equilibrium at a rate proportional to the gap, and levels off at p*.'], ['Cost from marginal cost', 'Case 1: dC/dx = MC ⇒ C = ∫MC dx + fixed cost. The bakery case study is exactly this.']],
  model:[['Continuous compounding', 'Money at r compounded continuously: A = Pe<sup>rt</sup>. Doubling time = log 2/r — about 69.3 ÷ (rate in %) years.'], ['Depreciation', 'A machine losing value at a steady rate k: V = V<sub>0</sub>e<sup>−kt</sup>, the written-down value without year-end jumps.'], ['Product life cycle', 'Demand for an old model often decays exponentially; the half-life tells a shop when to clear the stock.']]};
Object.keys(U5X).forEach(k => { const r0 = RD[k];
  RD[k] = () => r0() + `<section class="panel"><h2>${U5HEAD[k][0]}</h2>
   <p class="note">Pick an example below: it loads into this picture. Press Play or drag the slider to watch the working build up.</p>
   ${player('u5' + k, U5HEAD[k][1])}
   <div class="scene"><div id="u5G-${k}"></div><div id="u5R-${k}"></div></div>
   <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
   ${xbox('u5' + k, {items:U5X[k], gen:u5Gen(k), load:u5Load(k), label:'Examples', preGen:3})}</section>
  <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${U5BIZ[k].map(([t, x]) => bizCard(t, x)).join('')}</div></section>`; });
