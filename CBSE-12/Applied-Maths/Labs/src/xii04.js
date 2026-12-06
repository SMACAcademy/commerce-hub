/* ================= Class XII · Chapter 4 · Integration and its Applications ================= */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {prop:1};

/* ---------- expression engine: read a typed f(x) ----------
   numbers, x (and the question's constants a, b, c, n), + − × ÷ ^, brackets [ ] { }, |…|, √, sqrt, log/ln (natural), exp, e, π,
   implicit multiplication (2x, x(x + 1), 2log x, x logx), "log x" without brackets, e^2x = e^(2x), "+ C" ignored. */
const FNAMES = ['sqrt', 'log', 'exp', 'abs', 'sin', 'cos', 'tan', 'ln', 'pi'];
function fxTok(src, vars){
  let s = String(src).replace(/[−–—]/g, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/⁵/g, '^5').replace(/½/g, '(1/2)')
    .replace(/\blog_?e\b/g, 'log').replace(/\s*[+-]\s*(constant|const)\s*$/i, '');
  if (!vars.includes('c')) s = s.replace(/\s*[+-]\s*[ck]\s*$/, '');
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
        const rest = run.slice(j), nm = FNAMES.find(n => rest.startsWith(n));
        const a2 = first ? adj : true; first = false;
        if (nm){ if (nm === 'pi') T.push({t:'k', v:Math.PI, adj:a2}); else T.push({t:'f', v:nm === 'ln' ? 'log' : nm, adj:a2}); j += nm.length; continue; }
        const c = rest[0];
        if (vars.includes(c)) T.push({t:'v', v:c, adj:a2});
        else if (c === 'e') T.push({t:'k', v:Math.E, adj:a2});
        else if (c === 'C' || c === 'K') T.push({t:'k', v:0, adj:a2});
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
function fxParse(src, vars = ['x']){
  const T = fxTok(src, vars); if (!T || !T.length) return null;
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
  function power(){ const b = atom(); if (eat('^')){ const x = expo(); return e => Math.pow(b(e), x(e)); } return b; }
  function expo(){ if (eat('-')){ const a = expo(); return e => -a(e); } if (eat('+')) return expo();
    const t0 = peek(), t1 = peek(1);
    if (t0 && t0.t === 'n' && t1 && t1.adj && t1.t === 'v'){ p++; const k = t0.v, b = power(); return e => k * b(e); }   // e^2x = e^(2x)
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
// strip "R(x) =", "p =", "y =", "AC =", "I =" in front of an answer
const stripLHS = s => String(s).replace(/^\s*[A-Za-z]{1,3}\s*(\(\s*[a-z]\s*\))?\s*=\s*/, '');
const PTS = [-3.7, -2.45, -1.6, -0.55, 0.3, 0.72, 1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1];
/* any antiderivative (mode 'anti': typed − answer must be the same constant at every sample point) or the exact function (mode 'eq') */
function fxCompare(F, u, o = {}){
  const v = o.v || 'x', vars = [v, ...Object.keys(o.par || {})], tgt = fxParse(F, vars), g = fxParse(stripLHS(u), vars);
  if (!tgt || !g) return false;
  const rows = []; let tf = 0;
  for (const x of (o.pts || PTS)){ const env = Object.assign({}, o.par, {[v]:x}), tv = tgt(env); if (!isFinite(tv) || Math.abs(tv) > 1e12) continue; tf++; const uv = g(env); if (isFinite(uv)) rows.push([tv, uv]); }
  if (rows.length < 3 || rows.length < tf / 2) return false;
  const ref = o.mode === 'eq' ? 0 : rows[0][1] - rows[0][0];
  return rows.every(([t, w]) => Math.abs(w - t - ref) <= 1e-7 * (Math.abs(t) + Math.abs(w) + Math.abs(ref) + 1));
}
const chkF = (F, o) => u => !String(u).trim() ? 'blank' : fxCompare(F, u, o) ? 'ok' : 'no';
// numeric derivative of a typed F (for the "check any antiderivative" tool)
const dnum = (f, x, env = {}) => { const h = 1e-5 * Math.max(1, Math.abs(x)); return (f(Object.assign({}, env, {x:x + h})) - f(Object.assign({}, env, {x:x - h}))) / (2 * h); };
function simpson(f, a, b, n = 2000){ if (a === b) return 0; n += n % 2; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }

/* ---------- pretty printer: ASCII answer → HTML (x^2 → x², sqrt( → √(, abs(u) → |u|, 3/2* → stacked fraction) ---------- */
function pp(s){
  s = String(s); const FR = []; s = s.replace(/(^|[^\w)^.])(\d+)\/(\d+)\*/g, (m, a, n, d) => { FR.push(F(n, d)); return a + '\u0001' + (FR.length - 1) + '\u0002'; });
  const grab = j => { let d = 0, k = j; for (; k < s.length; k++){ if (s[k] === '(') d++; else if (s[k] === ')' && --d === 0) break; } return [s.slice(j + 1, k), k + 1]; };
  function walk(str){ const save = s; s = str; let out = '', i = 0;
    while (i < s.length){
      if (s.startsWith('log(abs(', i)){ const [inner, k] = grab(i + 3), [in2] = grab(i + 7); if (inner === 'abs(' + in2 + ')'){ out += 'log|' + walk(in2) + '|'; i = k; continue; } }
      if (s.startsWith('abs(', i)){ const [inner, k] = grab(i + 3); out += '|' + walk(inner) + '|'; i = k; continue; }
      if (s.startsWith('sqrt(', i)){ let [inner, k] = grab(i + 4); if (inner[0] === '(' && grab.call(null, i + 5)[1] === k - 1) inner = inner.slice(1, -1); out += /^[\w.]+$/.test(inner) ? '√' + inner : '√(' + walk(inner) + ')'; i = k; continue; }
      const c = s[i];
      if (c === '^'){ if (s[i + 1] === '('){ const [inner, k] = grab(i + 1); out += `<sup>${walk(inner)}</sup>`; i = k; continue; }
        const m = s.slice(i + 1).match(/^-?[\w.]+/); if (m){ out += `<sup>${m[0].replace('-', '−')}</sup>`; i += 1 + m[0].length; continue; } }
      if (c === '*'){ const prev = s.slice(0, i), nx = s[i + 1] || ''; out += ((/(^|[^\/\d.])\d+$/.test(prev) || /\)$/.test(prev) || /\u0002$/.test(prev)) && /[a-z(\u0001]/i.test(nx)) || (/(^|[^a-z])x$/.test(prev) && nx === '(') ? '' : '·'; i++; continue; }
      if (c === '-'){ out += '−'; i++; continue; }
      out += c === '<' ? '&lt;' : c; i++;
    }
    s = save; return out; }
  return walk(s).replace(/\u0001(\d+)\u0002/g, (m, k) => FR[+k]);
}
const isSum = f => { let d = 0; for (let i = 0; i < f.length; i++){ const c = f[i]; if (c === '(') d++; else if (c === ')') d--; else if (i && !d && (c === '+' || c === '-') && !/[\^*\/(]$/.test(f.slice(0, i).trim())) return true; } return false; };
const I = (f, lo, hi, v = 'x') => `∫${lo != null ? `<sub>${lo}</sub><sup>${hi}</sup>` : ''} ${isSum(f) ? `(${pp(f)})` : pp(f)} d${v}`;

/* ---------- other answer checkers (as in Ch 1) ---------- */
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.006) + 1e-12;
function nums(v){ const s = String(v).replace(/−/g, '-').replace(/₹/g, ' ').replace(/\b(and|units?|kg|p|x|q)\b\s*=?/gi, ' ').replace(/=/g, ' ');
  return (s.match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns); }
const chkNums = list => v => { if (!String(v).trim()) return 'blank'; const u = nums(v); return u.length === list.length && list.every((t, i) => isFinite(u[i]) && near(u[i], t)) ? 'ok' : 'no'; };
const optList = v => String(v).toLowerCase().replace(/option|and/g, ' ').split(/[\s,;&()\/.]+/).filter(x => /^[a-d]$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))]; return u.length === 1 && u[0] === want ? 'ok' : 'no'; };
const chkKind = k => v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank';
  const not = /\bnot\b|\bno\b|n't/.test(s), imp = /improper/.test(s), pro = /proper/.test(s);
  return (k === 'not' ? not : k === 'improper' ? imp && !not : pro && !imp && !not) ? 'ok' : 'no'; };

/* ---------- exact fractions for generators ---------- */
const Fq = (n, d = 1) => { if (d < 0){ n = -n; d = -d; } const g = gcd(Math.round(Math.abs(n)), Math.round(d)) || 1; return [n / g, d / g]; };
const qmul = (a, b) => Fq(a[0] * b[0], a[1] * b[1]), qadd = (a, b) => Fq(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qs = ([n, d]) => d === 1 ? String(n) : `${n}/${d}`;
// join [[fraction, body], …] into an ASCII sum: [[3,2],'x^2'] → "3/2*x^2"
function sumS(terms){ let out = '';
  terms.filter(([q]) => q[0] !== 0).forEach(([q, body], k) => { const neg = q[0] < 0, a = [Math.abs(q[0]), q[1]];
    const c = !body ? qs(a) : (a[0] === 1 && a[1] === 1) ? body : `${qs(a)}*${body}`;
    out += k === 0 ? (neg ? '-' : '') + c : (neg ? ' - ' : ' + ') + c; });
  return out || '0'; }
const qv = q => q[0] / q[1];
const sgn = (k, body) => k < 0 ? `${body} − ${-k}` : `${body} + ${k}`;   // "x + 3" / "x − 3" (display)
const sgA = (k, body) => k < 0 ? `${body}-${-k}` : `${body}+${k}`;        // ASCII

/* ---------- templates ---------- */
const T = {
  custom(o){ return o; },
  anti({f, F, steps, v = 'x', par}){ const Fd = pp(F);
    return {given:[`integrand f(${v}) = ${pp(f)}`].concat(par ? [`${Object.keys(par).join(', ')}: constants`] : []), find:`∫ f(${v}) d${v}`, ph:`e.g. ${v}^3/3 + C`, ans:NaN,
      check:chkF(F, {v, par}), ansText:`${Fd} + C`, steps:steps.concat([`Check by differentiating: d/d${v} [${Fd}] = ${pp(f)} ✓`, `Answer: <b>${Fd} + C</b>`])}; },
  fn({lhs, F, given, find, steps, v = 'x', par}){ const Fd = pp(F);
    return {given, find:find || lhs, ph:`${lhs} = …`, ans:NaN, check:chkF(F, {v, par, mode:'eq'}), ansText:`${lhs} = ${Fd}`, steps:steps.concat([`Answer: <b>${lhs} = ${Fd}</b>`])}; },
  def({f, lo, hi, exact, steps, v = 'x', given, find}){ const val = parseAns(exact), ex = pp(exact);
    return {given:given || [`f(${v}) = ${pp(f)}`, `from ${v} = ${lo} to ${v} = ${hi}`], find:find || 'the value of the definite integral', ph:'number, e.g. 2log2 or 0.693', ans:val, tol:0.002,
      ansText:/^-?\d+(\.\d+)?$/.test(exact) ? ex : `${ex} ≈ ${fmt(val, 4)}`, steps:steps.concat([`Answer: <b>${ex}</b>${/^-?\d+(\.\d+)?$/.test(exact) ? '' : ` ≈ ${fmt(val, 4)}`}`])}; },
};
const A = (f, F, steps, o = {}) => ({tpl:T.anti, p:Object.assign({f, F, steps}, o)});
const Fn = (lhs, F, given, steps, o = {}) => ({tpl:T.fn, p:Object.assign({lhs, F, given, steps}, o)});
const D = (f, lo, hi, exact, steps, o = {}) => ({tpl:T.def, p:Object.assign({f, lo, hi, exact, steps}, o)});
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || String(ans), steps}, o)});
const Cv = (find, exact, steps, o = {}) => D('', '', '', exact, steps, Object.assign({given:o.given || [], find}, o));

/* ---------- examples: every book example and exercise question (Unit 3b) ---------- */
const MRg = (lhs, mf, cond) => [`${lhs.replace('(x)', '′(x)')} = ${pp(mf)}`, cond];
const EX = [
 /* --- 3.1 standard integrals --- */
 {id:'e1a', topic:'basic', src:'Book Ex 1(a) (slip)', q:`Evaluate ${I('(x+3)*(x+2)')}.`, ...A('(x+3)*(x+2)', 'x^3/3 + 5*x^2/2 + 6*x', ['No formula for a product: multiply out first. (x + 3)(x + 2) = x² + 5x + 6', 'Integrate term by term (P2, P3): ∫x² dx = x³/3, ∫5x dx = 5x²/2, ∫6 dx = 6x — add ONE constant C', 'Book slip: the book expands the product as x² + 5x + 2 and prints … + 2x. The constant term is 3 × 2 = 6, so the last term is 6x'])},
 {id:'e1b', topic:'basic', src:'Book Ex 1(b)', q:`Evaluate ${I('(x^3+1)/x^2')}.`, ...A('(x^3+1)/x^2', 'x^2/2 - 1/x', ['Split the fraction: (x³ + 1)/x² = x³/x² + 1/x² = x + x<sup>−2</sup>', '∫x dx = x²/2; ∫x<sup>−2</sup> dx = x<sup>−1</sup>/(−1) = −1/x'])},
 {id:'e1c', topic:'basic', src:'Book Ex 1(c)', q:`Evaluate ${I('(sqrt(x) + 1/sqrt(x))^2')}.`, ...A('(sqrt(x)+1/sqrt(x))^2', 'x^2/2 + 2*x + log(abs(x))', ['Square: (√x)² + 2·√x·(1/√x) + (1/√x)² = x + 2 + 1/x', '∫x dx = x²/2, ∫2 dx = 2x, ∫(1/x) dx = log|x|'])},
 {id:'e1d', topic:'basic', src:'Book Ex 1(d)', q:`Evaluate ${I('1/(sqrt(x+a) + sqrt(x+b))')} (a ≠ b constants).`, ...A('1/(sqrt(x+a)+sqrt(x+b))', '2/(3*(a-b))*((x+a)^(3/2) - (x+b)^(3/2))', ['Rationalise: multiply top and bottom by √(x + a) − √(x + b)', 'Denominator (x + a) − (x + b) = a − b, so the integrand = [√(x + a) − √(x + b)]/(a − b)', '∫(x + a)<sup>1/2</sup> dx = (x + a)<sup>3/2</sup>/(3/2) = ⅔(x + a)<sup>3/2</sup>; same for x + b'], {par:{a:3, b:1}})},
 {id:'q1i', topic:'basic', src:'Exercise 3.1 Q1(i)', q:`Evaluate ${I('(x^2+1)*(x-2)')}.`, ...A('(x^2+1)*(x-2)', 'x^4/4 - 2*x^3/3 + x^2/2 - 2*x', ['Multiply out: (x² + 1)(x − 2) = x³ − 2x² + x − 2', 'Power rule on each term: x⁴/4 − 2x³/3 + x²/2 − 2x'])},
 {id:'q1ii', topic:'basic', src:'Exercise 3.1 Q1(ii)', q:`Evaluate ${I('(x + 1/x)^2')}.`, ...A('(x+1/x)^2', 'x^3/3 + 2*x - 1/x', ['Square: x² + 2 + 1/x² = x² + 2 + x<sup>−2</sup>', 'x³/3 + 2x + x<sup>−1</sup>/(−1) = x³/3 + 2x − 1/x'])},
 {id:'q1iii', topic:'basic', src:'Exercise 3.1 Q1(iii)', q:`Evaluate ${I('(x^3+x^2+x+1)/(x+1)')}.`, ...A('(x^3+x^2+x+1)/(x+1)', 'x^3/3 + x', ['Factor the top: x³ + x² + x + 1 = x²(x + 1) + (x + 1) = (x + 1)(x² + 1)', 'So the integrand is x² + 1 (x ≠ −1)', '∫(x² + 1) dx = x³/3 + x'])},
 {id:'q1iv', topic:'basic', src:'Exercise 3.1 Q1(iv)', q:`Evaluate ${I('sqrt(3*x+5)')}.`, ...A('sqrt(3*x+5)', '2*(3*x+5)^(3/2)/9', ['Linear rule: ∫f(ax + b) dx = (1/a)F(ax + b), here a = 3', '∫u<sup>1/2</sup> du = ⅔u<sup>3/2</sup>, so the answer is (1/3) × ⅔(3x + 5)<sup>3/2</sup>'])},
 {id:'q1v', topic:'basic', src:'Exercise 3.1 Q1(v)', q:`Evaluate ${I('(x^2 + 1/x^2)*(x^2 - 1/x^2)')}.`, ...A('(x^2+1/x^2)*(x^2-1/x^2)', 'x^5/5 + 1/(3*x^3)', ['(A + B)(A − B) = A² − B² = x⁴ − x<sup>−4</sup>', '∫x⁴ dx = x⁵/5; ∫x<sup>−4</sup> dx = x<sup>−3</sup>/(−3)', 'x⁵/5 − x<sup>−3</sup>/(−3) = x⁵/5 + 1/(3x³)'])},
 {id:'q1vi', topic:'basic', src:'Exercise 3.1 Q1(vi)', q:`Evaluate ${I('1/(sqrt(x+4) - sqrt(x-3))')}.`, ...A('1/(sqrt(x+4)-sqrt(x-3))', '2/21*((x+4)^(3/2) + (x-3)^(3/2))', ['Rationalise: multiply by √(x + 4) + √(x − 3); the bottom becomes (x + 4) − (x − 3) = 7', 'Integrand = [√(x + 4) + √(x − 3)]/7', '(1/7) × ⅔[(x + 4)<sup>3/2</sup> + (x − 3)<sup>3/2</sup>]'])},
 {id:'m3', topic:'basic', src:'Misc. Ex Q3 (show that)', q:`Show that ${I('(a^x + b^x)^2/(a^x*b^x)')} = [(a/b)<sup>x</sup> − (b/a)<sup>x</sup>]/(log a − log b) + 2x + C. Type the antiderivative.`, ...A('(a^x+b^x)^2/(a^x*b^x)', '((a/b)^x - (b/a)^x)/(log(a) - log(b)) + 2*x', ['Expand the top: a<sup>2x</sup> + 2a<sup>x</sup>b<sup>x</sup> + b<sup>2x</sup>; divide by a<sup>x</sup>b<sup>x</sup>: (a/b)<sup>x</sup> + 2 + (b/a)<sup>x</sup>', '∫k<sup>x</sup> dx = k<sup>x</sup>/log k: log(a/b) = log a − log b and log(b/a) = −(log a − log b)', 'So ∫ = (a/b)<sup>x</sup>/(log a − log b) − (b/a)<sup>x</sup>/(log a − log b) + 2x — as required'], {par:{a:3, b:2}})},
 /* --- 3.2 substitution --- */
 {id:'s0', topic:'sub', src:'Book illustration (3.2)', q:`Evaluate ${I('2*x*sqrt(x^2+1)')}.`, ...A('2*x*sqrt(x^2+1)', '2/3*(x^2+1)^(3/2)', ['Put t = x² + 1 ⇒ dt = 2x dx', 'The integral becomes ∫√t dt = t<sup>3/2</sup>/(3/2) = ⅔t<sup>3/2</sup>', 'Put t back: ⅔(x² + 1)<sup>3/2</sup>'])},
 {id:'e3a', topic:'sub', src:'Book Ex 3(a)', q:`Evaluate ${I('sqrt(2*x+3)')}.`, ...A('sqrt(2*x+3)', '(2*x+3)^(3/2)/3', ['Linear rule with a = 2: ∫(2x + 3)<sup>1/2</sup> dx = (1/2) × (2x + 3)<sup>3/2</sup>/(3/2)', '= (2x + 3)<sup>3/2</sup>/3'])},
 {id:'e3b', topic:'sub', src:'Book Ex 3(b)', q:`Evaluate ${I('e^(4-5*x)')}.`, ...A('e^(4-5*x)', '-e^(4-5*x)/5', ['Linear rule with a = −5: ∫e<sup>u</sup> du = e<sup>u</sup>', 'Divide by the coefficient of x: e<sup>4−5x</sup>/(−5)'])},
 {id:'e3c', topic:'sub', src:'Book Ex 3(c) (slip)', q:`Evaluate ${I('(a*x+b)^2')} (a ≠ 0, b constants).`, ...A('(a*x+b)^2', '(a*x+b)^3/(3*a)', ['Linear rule: ∫(ax + b)<sup>n</sup> dx = (ax + b)<sup>n+1</sup>/[a(n + 1)]', 'n = 2: (ax + b)³/(3a)', 'Book slip: the book prints (ax + b)³/3 — it forgets to divide by a (differentiate (ax + b)³/3 and you get a(ax + b)², not (ax + b)²)'], {par:{a:2, b:5}})},
 {id:'e3d', topic:'sub', src:'Book Ex 3(d) (slip)', q:`Evaluate ${I('(a^x + a^(-x))^2')} (a > 0, a ≠ 1).`, ...A('(a^x+a^(-x))^2', 'a^(2*x)/(2*log(a)) - a^(-2*x)/(2*log(a)) + 2*x', ['Expand: a<sup>2x</sup> + 2 + a<sup>−2x</sup> (since a<sup>x</sup>·a<sup>−x</sup> = 1)', '∫a<sup>kx</sup> dx = a<sup>kx</sup>/(k log a): k = 2 and k = −2', 'Book slip: the book prints a<sup>2x</sup>/2 + a<sup>−2x</sup>/(−2) + 2x — the factor 1/log a is missing (only e<sup>x</sup> has log e = 1)'], {par:{a:3}})},
 {id:'e4a', topic:'sub', src:'Book Ex 4(a)', q:`Evaluate ${I('x*sqrt(x+2)')}.`, ...A('x*sqrt(x+2)', '2*(x+2)^(5/2)/5 - 4*(x+2)^(3/2)/3', ['Put t = x + 2 ⇒ dx = dt and x = t − 2', '∫(t − 2)√t dt = ∫(t<sup>3/2</sup> − 2t<sup>1/2</sup>) dt = 2t<sup>5/2</sup>/5 − 4t<sup>3/2</sup>/3', 'Put t = x + 2 back'])},
 {id:'e4b', topic:'sub', src:'Book Ex 4(b)', q:`Evaluate ${I('x/sqrt(x-1)')}.`, ...A('x/sqrt(x-1)', '2*(x-1)^(3/2)/3 + 2*sqrt(x-1)', ['Put x − 1 = t² ⇒ dx = 2t dt and x = t² + 1', '∫(t² + 1)/t × 2t dt = ∫(2t² + 2) dt = 2t³/3 + 2t', 't = √(x − 1): 2(x − 1)<sup>3/2</sup>/3 + 2√(x − 1)'])},
 {id:'e4c', topic:'sub', src:'Book Ex 4(c)', q:`Evaluate ${I('3^(3^x)*3^x')}.`, ...A('3^(3^x)*3^x', '3^(3^x)/log(3)^2', ['Put t = 3<sup>x</sup> ⇒ dt = 3<sup>x</sup> log 3 dx', '∫3<sup>t</sup> dt/log 3 = 3<sup>t</sup>/(log 3)²', 'Put t = 3<sup>x</sup> back. (The book solves this part under the label "d)".)'])},
 {id:'e5a', topic:'sub', src:'Book Ex 5(a)', q:`Evaluate ${I('1/sqrt(9+4*x^2)')}.`, ...A('1/sqrt(9+4*x^2)', '1/2*log(abs(2*x + sqrt(9+4*x^2)))', ['9 + 4x² = (2x)² + 3²: put t = 2x, dx = dt/2', '∫dt/√(t² + 3²) = log|t + √(t² + 9)|', 'Times ½: ½ log|2x + √(9 + 4x²)|'])},
 {id:'e5b', topic:'sub', src:'Book Ex 5(b)', q:`Evaluate ${I('1/sqrt(5+4*x+x^2)')}.`, ...A('1/sqrt(5+4*x+x^2)', 'log(abs(x+2 + sqrt(x^2+4*x+5)))', ['Complete the square: x² + 4x + 5 = (x + 2)² + 1²', 'Standard form ∫dx/√(X² + a²) = log|X + √(X² + a²)| with X = x + 2, a = 1'])},
 {id:'q2i', topic:'sub', src:'Exercise 3.1 Q2(i)', q:`Evaluate ${I('(x + e^(2*x))/(x^2 + e^(2*x))')}.`, ...A('(x+e^(2*x))/(x^2+e^(2*x))', '1/2*log(x^2 + e^(2*x))', ['Put t = x² + e<sup>2x</sup> ⇒ dt = (2x + 2e<sup>2x</sup>) dx = 2(x + e<sup>2x</sup>) dx', '∫dt/(2t) = ½ log|t|', 'x² + e<sup>2x</sup> > 0, so no modulus is needed'])},
 {id:'q2ii', topic:'sub', src:'Exercise 3.1 Q2(ii)', q:`Evaluate ${I('1/(sqrt(x) + x)')}.`, ...A('1/(sqrt(x)+x)', '2*log(sqrt(x)+1)', ['√x + x = √x(1 + √x)', 'Put t = 1 + √x ⇒ dt = dx/(2√x)', '∫2 dt/t = 2 log|t| = 2 log(√x + 1)'])},
 {id:'q2iii', topic:'sub', src:'Exercise 3.1 Q2(iii)', q:`Evaluate ${I('e^x*(1+x)/(1+x*e^x)^2')}.`, ...A('e^x*(1+x)/(1+x*e^x)^2', '-1/(1+x*e^x)', ['Put t = 1 + xe<sup>x</sup> ⇒ dt = (e<sup>x</sup> + xe<sup>x</sup>) dx = e<sup>x</sup>(1 + x) dx', '∫dt/t² = −1/t'])},
 {id:'q2iv', topic:'sub', src:'Exercise 3.1 Q2(iv)', q:`Evaluate ${I('2*x/(x^2+1)^(1/3)')}.`, ...A('2*x/(x^2+1)^(1/3)', '3/2*(x^2+1)^(2/3)', ['Put t = x² + 1 ⇒ dt = 2x dx', '∫t<sup>−1/3</sup> dt = t<sup>2/3</sup>/(2/3) = (3/2)t<sup>2/3</sup>'])},
 {id:'q2v', topic:'sub', src:'Exercise 3.1 Q2(v)', q:`Evaluate ${I('(e^(2*x) + e^(-2*x))/(e^(2*x) - e^(-2*x))')}.`, ...A('(e^(2*x)+e^(-2*x))/(e^(2*x)-e^(-2*x))', '1/2*log(abs(e^(2*x) - e^(-2*x)))', ['The top is (½) × the derivative of the bottom: d/dx(e<sup>2x</sup> − e<sup>−2x</sup>) = 2(e<sup>2x</sup> + e<sup>−2x</sup>)', '∫f′/f = log|f|: ½ log|e<sup>2x</sup> − e<sup>−2x</sup>|'])},
 {id:'q2vi', topic:'sub', src:'Exercise 3.1 Q2(vi)', q:`Evaluate ${I('(3*e^x - 5*e^(-x))/(4*e^x + 5*e^(-x))')}.`, ...A('(3*e^x-5*e^(-x))/(4*e^x+5*e^(-x))', '-x/8 + 7/8*log(4*e^x + 5*e^(-x))', ['Write the top as A × (bottom) + B × (bottom)′ with (bottom)′ = 4e<sup>x</sup> − 5e<sup>−x</sup>', 'e<sup>x</sup>: 4A + 4B = 3; e<sup>−x</sup>: 5A − 5B = −5 ⇒ A = −1/8, B = 7/8', '∫[A + B f′/f] dx = −x/8 + (7/8) log|4e<sup>x</sup> + 5e<sup>−x</sup>|'])},
 {id:'q2vii', topic:'sub', src:'Exercise 3.1 Q2(vii)', q:`Evaluate ${I('(2*x-3)/(x^2-3*x-18)')}.`, ...A('(2*x-3)/(x^2-3*x-18)', 'log(abs(x^2-3*x-18))', ['The top is exactly the derivative of the bottom: d/dx(x² − 3x − 18) = 2x − 3', '∫f′(x)/f(x) dx = log|f(x)|'])},
 {id:'q2viii', topic:'sub', src:'Exercise 3.1 Q2(viii)', q:`Evaluate ${I('1/(x*(1+log(x))^2)')}.`, ...A('1/(x*(1+log(x))^2)', '-1/(1+log(x))', ['Put t = 1 + log x ⇒ dt = dx/x', '∫dt/t² = −1/t'])},
 {id:'q2ix', topic:'sub', src:'Exercise 3.1 Q2(ix)', q:`Evaluate ${I('(a^(x-1)*log(a) + x^(a-1))/(a^x + x^a)')} (a > 0 constant).`, ...A('(a^(x-1)*log(a)+x^(a-1))/(a^x+x^a)', '1/a*log(a^x + x^a)', ['d/dx(a<sup>x</sup> + x<sup>a</sup>) = a<sup>x</sup> log a + a x<sup>a−1</sup> = a[a<sup>x−1</sup> log a + x<sup>a−1</sup>]', 'So the top = (1/a) × (bottom)′: ∫ = (1/a) log|a<sup>x</sup> + x<sup>a</sup>|'], {par:{a:3}})},
 {id:'q3i', topic:'sub', src:'Exercise 3.1 Q3(i)', q:`Find ${I('(1-2*x)/sqrt(1+x^2)')}.`, ...A('(1-2*x)/sqrt(1+x^2)', 'log(abs(x + sqrt(x^2+1))) - 2*sqrt(x^2+1)', ['Split: ∫dx/√(x² + 1) − ∫2x dx/√(x² + 1)', 'First: standard form log|x + √(x² + 1)|', 'Second: t = x² + 1, ∫dt/√t = 2√t = 2√(x² + 1)'])},
 {id:'q3ii', topic:'sub', src:'Exercise 3.1 Q3(ii)', q:`Find ${I('1/sqrt(3*x^2+2*x-1)')}.`, ...A('1/sqrt(3*x^2+2*x-1)', '1/sqrt(3)*log(abs(x + 1/3 + sqrt(x^2 + 2*x/3 - 1/3)))', ['Take out 3: 3x² + 2x − 1 = 3[x² + 2x/3 − 1/3] = 3[(x + 1/3)² − (2/3)²]', '∫ = (1/√3)∫dx/√(X² − a²) with X = x + 1/3, a = 2/3', '= (1/√3) log|X + √(X² − a²)|. (The book labels this part "i)" a second time.)'])},
 {id:'m1i', topic:'sub', src:'Misc. Ex Q1(i)', q:`Integrate x³e<sup>x²</sup>.`, ...A('x^3*e^(x^2)', '1/2*e^(x^2)*(x^2-1)', ['Put t = x² ⇒ dt = 2x dx: ∫x³e<sup>x²</sup> dx = ½∫t e<sup>t</sup> dt', 'By parts: ∫t e<sup>t</sup> dt = e<sup>t</sup>(t − 1)', '½e<sup>x²</sup>(x² − 1)'])},
 {id:'m1ii', topic:'sub', src:'Misc. Ex Q1(ii)', q:`Evaluate ${I('(x^4-x)^(1/4)/x^5')}.`, ...A('(x^4-x)^(1/4)/x^5', '4/15*(1 - 1/x^3)^(5/4)', ['(x⁴ − x)<sup>1/4</sup> = x(1 − x<sup>−3</sup>)<sup>1/4</sup>, so the integrand = (1 − x<sup>−3</sup>)<sup>1/4</sup>·x<sup>−4</sup>', 'Put t = 1 − x<sup>−3</sup> ⇒ dt = 3x<sup>−4</sup> dx', '(1/3)∫t<sup>1/4</sup> dt = (1/3)(4/5)t<sup>5/4</sup> = (4/15)(1 − 1/x³)<sup>5/4</sup>'], {pts:[1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]})},
 {id:'m1iii', topic:'sub', src:'Misc. Ex Q1(iii)', q:`Evaluate ${I('(x^3+x)/(x^4-9)')}.`, ...A('(x^3+x)/(x^4-9)', '1/4*log(abs(x^4-9)) + 1/12*log(abs((x^2-3)/(x^2+3)))', ['Split: ∫x³/(x⁴ − 9) dx + ∫x/(x⁴ − 9) dx', 'First: t = x⁴ − 9 ⇒ ¼ log|x⁴ − 9|', 'Second: t = x² ⇒ ½∫dt/(t² − 3²) = ½ × (1/6) log|(t − 3)/(t + 3)|'])},
 {id:'m1iv', topic:'sub', src:'Misc. Ex Q1(iv)', q:`Evaluate ${I('2^x/sqrt(4^x-1)')}.`, ...A('2^x/sqrt(4^x-1)', 'log(abs(2^x + sqrt(4^x-1)))/log(2)', ['Put t = 2<sup>x</sup> ⇒ dt = 2<sup>x</sup> log 2 dx, and 4<sup>x</sup> = t²', '(1/log 2)∫dt/√(t² − 1) = (1/log 2) log|t + √(t² − 1)|'])},
 /* --- 3.3 partial fractions --- */
 {id:'e7a', topic:'pf', src:'Book Ex 7(a)', q:'Classify 1/(−3x² + 4x − 5): proper rational, improper rational, or not a rational function?', ...C('type', NaN, ['Top 1 and bottom −3x² + 4x − 5 are both polynomials ⇒ rational', 'Degree of top 0 &lt; degree of bottom 2', 'Answer: <b>proper rational function</b>'], {check:chkKind('proper'), ph:'proper / improper / not rational', ansText:'proper'})},
 {id:'e7b', topic:'pf', src:'Book Ex 7(b)', q:'Classify √x/[(x + 1)(2x + 3)]: proper rational, improper rational, or not a rational function?', ...C('type', NaN, ['√x is not a polynomial (power ½)', 'A rational function needs a polynomial on top AND below', 'Answer: <b>not a rational function</b>'], {check:chkKind('not'), ph:'proper / improper / not rational', ansText:'not a rational function'})},
 {id:'e7c', topic:'pf', src:'Book Ex 7(c)', q:'Classify (x + 1)(x + 2)/[(x + 3)(x + 4)]: proper or improper?', ...C('type', NaN, ['Top x² + 3x + 2 and bottom x² + 7x + 12 are polynomials', 'Degree of top = degree of bottom = 2', 'Answer: <b>improper rational function</b>'], {check:chkKind('improper'), ph:'proper / improper', ansText:'improper'})},
 {id:'e7d', topic:'pf', src:'Book Ex 7(c) part 2', q:'Divide: (x² + 3x + 2)/(x² + 7x + 12) = 1 + R(x)/(x² + 7x + 12). Find the remainder R(x).', ...Fn('R(x)', '-4*x-10', ['top x² + 3x + 2', 'bottom x² + 7x + 12'], ['Quotient 1: 1 × (x² + 7x + 12) = x² + 7x + 12', 'Remainder = (x² + 3x + 2) − (x² + 7x + 12) = −4x − 10', 'So the fraction = 1 + (−4x − 10)/[(x + 3)(x + 4)]'])},
 {id:'e8a', topic:'pf', src:'Book Ex 8(a)', q:`Integrate 1/[(x − 1)(x + 3)] by partial fractions.`, ...A('1/((x-1)*(x+3))', '1/4*log(abs(x-1)) - 1/4*log(abs(x+3))', ['1/[(x − 1)(x + 3)] = A/(x − 1) + B/(x + 3) ⇒ 1 = A(x + 3) + B(x − 1)', 'x = 1: 1 = 4A ⇒ A = ¼; x = −3: 1 = −4B ⇒ B = −¼', '∫ = ¼ log|x − 1| − ¼ log|x + 3|'])},
 {id:'e8b', topic:'pf', src:'Book Ex 8(b)', q:`Integrate (3x − 2)/[(x + 1)(x − 2)²] by partial fractions.`, ...A('(3*x-2)/((x+1)*(x-2)^2)', '-5/9*log(abs(x+1)) + 5/9*log(abs(x-2)) - 4/(3*(x-2))', ['Repeated factor: A/(x + 1) + B/(x − 2) + C/(x − 2)² ⇒ 3x − 2 = A(x − 2)² + B(x + 1)(x − 2) + C(x + 1)', 'x = 2: 4 = 3C ⇒ C = 4/3; x = −1: −5 = 9A ⇒ A = −5/9; x² terms: A + B = 0 ⇒ B = 5/9', '∫C/(x − 2)² dx = −C/(x − 2) = −4/[3(x − 2)]'])},
 {id:'e8c', topic:'pf', src:'Book Ex 8(c)', q:`Integrate (x − 1)(x − 2)/[(x − 3)(x − 4)].`, ...A('(x-1)*(x-2)/((x-3)*(x-4))', 'x - 2*log(abs(x-3)) + 6*log(abs(x-4))', ['Improper: divide first. (x² − 3x + 2)/(x² − 7x + 12) = 1 + (4x − 10)/[(x − 3)(x − 4)]', '(4x − 10) = A(x − 4) + B(x − 3): x = 3 ⇒ A = −2; x = 4 ⇒ B = 6', '∫[1 − 2/(x − 3) + 6/(x − 4)] dx'])},
 {id:'p1i', topic:'pf', src:'Exercise 3.2 Q1(i)', q:'Integrate (x + 1)/[(x + 2)(x + 4)].', ...A('(x+1)/((x+2)*(x+4))', '-1/2*log(abs(x+2)) + 3/2*log(abs(x+4))', ['x + 1 = A(x + 4) + B(x + 2)', 'x = −2: −1 = 2A ⇒ A = −½; x = −4: −3 = −2B ⇒ B = 3/2'])},
 {id:'p1ii', topic:'pf', src:'Exercise 3.2 Q1(ii)', q:'Integrate x/[(x² + 1)(x² + 2)].', ...A('x/((x^2+1)*(x^2+2))', '1/2*log(x^2+1) - 1/2*log(x^2+2)', ['Put t = x² ⇒ x dx = dt/2: ½∫dt/[(t + 1)(t + 2)]', '1/[(t + 1)(t + 2)] = 1/(t + 1) − 1/(t + 2)', '½[log(t + 1) − log(t + 2)] with t = x²'])},
 {id:'p1iii', topic:'pf', src:'Exercise 3.2 Q1(iii)', q:'Integrate 1/(e<sup>2x</sup> − 1).', ...A('1/(e^(2*x)-1)', '-x + 1/2*log(abs(e^(2*x)-1))', ['Put t = e<sup>2x</sup> ⇒ dt = 2t dx: ∫dt/[2t(t − 1)]', '1/[t(t − 1)] = 1/(t − 1) − 1/t', '½[log|t − 1| − log t] = ½ log|e<sup>2x</sup> − 1| − x (the key labels this part "ii)")'])},
 {id:'p1iv', topic:'pf', src:'Exercise 3.2 Q1(iv)', q:'Integrate 1/{x[(log x)² − 3 log x + 2]}.', ...A('1/(x*(log(x)^2-3*log(x)+2))', 'log(abs(log(x)-2)) - log(abs(log(x)-1))', ['Put t = log x ⇒ dt = dx/x: ∫dt/(t² − 3t + 2) = ∫dt/[(t − 1)(t − 2)]', '1/[(t − 1)(t − 2)] = 1/(t − 2) − 1/(t − 1)', 'log|t − 2| − log|t − 1| with t = log x'], {pts:[0.3, 0.72, 1.15, 1.7, 3.15, 4.4, 5.6, 9.1, 12.5]})},
 {id:'p1v', topic:'pf', src:'Exercise 3.2 Q1(v)', q:'Integrate (3x − 2)/[(x − 2)²(x + 2)].', ...A('(3*x-2)/((x-2)^2*(x+2))', '1/2*log(abs(x-2)) - 1/(x-2) - 1/2*log(abs(x+2))', ['A/(x − 2) + B/(x − 2)² + C/(x + 2): 3x − 2 = A(x − 2)(x + 2) + B(x + 2) + C(x − 2)²', 'x = 2: 4 = 4B ⇒ B = 1; x = −2: −8 = 16C ⇒ C = −½; x²: A + C = 0 ⇒ A = ½', '∫B/(x − 2)² = −1/(x − 2)'])},
 {id:'p1vi', topic:'pf', src:'Exercise 3.2 Q1(vi)', q:'Integrate 1/(e<sup>2x</sup> + e<sup>x</sup>).', ...A('1/(e^(2*x)+e^x)', '-x - e^(-x) + log(e^x+1)', ['Put t = e<sup>x</sup> ⇒ dx = dt/t: ∫dt/[t²(t + 1)]', '1/[t²(t + 1)] = −1/t + 1/t² + 1/(t + 1)', '−log t − 1/t + log(t + 1) = −x − e<sup>−x</sup> + log(e<sup>x</sup> + 1)'])},
 {id:'p1vii', topic:'pf', src:'Exercise 3.2 Q1(vii)', q:'Integrate (5x + 4)/[(x² − 1)(x + 2)].', ...A('(5*x+4)/((x^2-1)*(x+2))', '3/2*log(abs(x-1)) + 1/2*log(abs(x+1)) - 2*log(abs(x+2))', ['x² − 1 = (x − 1)(x + 1): A/(x − 1) + B/(x + 1) + C/(x + 2)', 'x = 1: 9 = 6A ⇒ A = 3/2; x = −1: −1 = −2B ⇒ B = ½; x = −2: −6 = 3C ⇒ C = −2'])},
 {id:'p1viii', topic:'pf', src:'Exercise 3.2 Q1(viii) (key slip)', q:'Integrate x/[(x − 1)²(x + 2)].', ...A('x/((x-1)^2*(x+2))', '2/9*log(abs(x-1)) - 1/(3*(x-1)) - 2/9*log(abs(x+2))', ['A/(x − 1) + B/(x − 1)² + C/(x + 2): x = A(x − 1)(x + 2) + B(x + 2) + C(x − 1)²', 'x = 1: 1 = 3B ⇒ B = ⅓; x = −2: −2 = 9C ⇒ C = −2/9; x²: A + C = 0 ⇒ A = 2/9', 'Book slip: the key prints ½ log|x − 2| as the first term; it should be (2/9) log|x − 1|'])},
 {id:'p1ix', topic:'pf', src:'Exercise 3.2 Q1(ix)', q:'Integrate 1/[x(x⁴ − 1)].', ...A('1/(x*(x^4-1))', '1/4*log(abs(1-1/x^4))', ['Multiply top and bottom by x³: x³/[x⁴(x⁴ − 1)]; put t = x⁴, dt = 4x³ dx', '¼∫dt/[t(t − 1)] = ¼[log|t − 1| − log|t|] = ¼ log|(t − 1)/t|', '= ¼ log|1 − 1/x⁴|'])},
 {id:'p1x', topic:'pf', src:'Exercise 3.2 Q1(x) (key slip)', q:'Integrate 1/[x(x<sup>n</sup> + 1)].', ...A('1/(x*(x^n+1))', '1/n*log(abs(x^n/(x^n+1)))', ['Multiply by x<sup>n−1</sup>/x<sup>n−1</sup>: x<sup>n−1</sup>/[x<sup>n</sup>(x<sup>n</sup> + 1)]; put t = x<sup>n</sup>, dt = n x<sup>n−1</sup> dx', '(1/n)∫dt/[t(t + 1)] = (1/n)[log|t| − log|t + 1|] = (1/n) log|t/(t + 1)|', 'Book slip: the key prints (1/n) log|1 − 1/x<sup>n</sup>| (that is the answer for x<sup>n</sup> − 1); here it is (1/n) log|x<sup>n</sup>/(x<sup>n</sup> + 1)| = −(1/n) log|1 + 1/x<sup>n</sup>|'], {par:{n:3}})},
 {id:'p1xi', topic:'pf', src:'Exercise 3.2 Q1(xi)', q:'Integrate (1 − x)/[x(1 − 2x)].', ...A('(1-x)/(x*(1-2*x))', 'log(abs(x)) - 1/2*log(abs(1-2*x))', ['1 − x = A(1 − 2x) + Bx: x = 0 ⇒ A = 1; x = ½ ⇒ ½ = B/2 ⇒ B = 1', '∫dx/x + ∫dx/(1 − 2x) = log|x| − ½ log|1 − 2x|'])},
 {id:'m1v', topic:'pf', src:'Misc. Ex Q1(v)', q:`Evaluate ${I('1/(e^x+1)^2')}.`, ...A('1/(e^x+1)^2', 'log(e^x/(e^x+1)) + 1/(e^x+1)', ['Put t = e<sup>x</sup>, dx = dt/t: ∫dt/[t(t + 1)²]', '1/[t(t + 1)²] = 1/t − 1/(t + 1) − 1/(t + 1)²', 'log t − log(t + 1) + 1/(t + 1) = log[e<sup>x</sup>/(e<sup>x</sup> + 1)] + 1/(e<sup>x</sup> + 1)'])},
 /* --- 3.4 by parts --- */
 {id:'e9a', topic:'parts', src:'Book Ex 9(a)', q:'Integrate xe<sup>2x</sup>.', ...A('x*e^(2*x)', 'x*e^(2*x)/2 - e^(2*x)/4', ['ILATE: x (algebraic) first, e<sup>2x</sup> second', 'x·e<sup>2x</sup>/2 − ∫1·e<sup>2x</sup>/2 dx', '= xe<sup>2x</sup>/2 − e<sup>2x</sup>/4'])},
 {id:'e9b', topic:'parts', src:'Book Ex 9(b)', q:'Integrate log x.', ...A('log(x)', 'x*log(x) - x', ['Write log x = log x × 1: log x first, 1 second', 'log x·x − ∫(1/x)·x dx = x log x − x'])},
 {id:'e10a', topic:'parts', src:'Book Ex 10(a)', q:`Evaluate ${I('e^x*(x^2+2*x)')}.`, ...A('e^x*(x^2+2*x)', 'e^x*x^2', ['Form e<sup>x</sup>[f(x) + f′(x)] with f(x) = x², f′(x) = 2x', '∫e<sup>x</sup>[f + f′] dx = e<sup>x</sup>f(x)'])},
 {id:'e10b', topic:'parts', src:'Book Ex 10(b)', q:`Evaluate ${I('e^x*(log(x) + 1/x)')}.`, ...A('e^x*(log(x)+1/x)', 'e^x*log(x)', ['f(x) = log x, f′(x) = 1/x', 'So the integral is e<sup>x</sup> log x'])},
 {id:'e10c', topic:'parts', src:'Book Ex 10(c)', q:`Evaluate ${I('e^x*(x-1)/x^2')}.`, ...A('e^x*(x-1)/x^2', 'e^x/x', ['(x − 1)/x² = 1/x − 1/x²', 'f(x) = 1/x, f′(x) = −1/x²: form e<sup>x</sup>[f + f′]'])},
 {id:'e10d', topic:'parts', src:'Book Ex 10(d)', q:`Evaluate ${I('1/log(x) - 1/log(x)^2')}.`, ...A('1/log(x) - 1/log(x)^2', 'x/log(x)', ['Method 1: put x = e<sup>t</sup>, dx = e<sup>t</sup> dt: ∫e<sup>t</sup>[1/t − 1/t²] dt', 'f(t) = 1/t, f′(t) = −1/t² ⇒ e<sup>t</sup>/t', 'Back to x: e<sup>t</sup> = x, t = log x ⇒ x/log x (method 2: by parts on ∫1/log x, the ∫1/(log x)² parts cancel)'], {pts:[0.3, 0.72, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]})},
 {id:'r1i', topic:'parts', src:'Exercise 3.3 Q1(i)', q:'Integrate xe<sup>2x+3</sup>.', ...A('x*e^(2*x+3)', 'x*e^(2*x+3)/2 - e^(2*x+3)/4', ['x first, e<sup>2x+3</sup> second (∫ = e<sup>2x+3</sup>/2)', 'x·e<sup>2x+3</sup>/2 − ∫e<sup>2x+3</sup>/2 dx'])},
 {id:'r1ii', topic:'parts', src:'Exercise 3.3 Q1(ii)', q:'Integrate x log(x² + 1).', ...A('x*log(x^2+1)', '(x^2+1)/2*(log(x^2+1) - 1)', ['Put t = x² + 1 ⇒ x dx = dt/2: ½∫log t dt', '∫log t dt = t log t − t (Ex 9b)', '½(x² + 1)[log(x² + 1) − 1]'])},
 {id:'r1iii', topic:'parts', src:'Exercise 3.3 Q1(iii)', q:'Integrate x²e<sup>x</sup>.', ...A('x^2*e^x', 'x^2*e^x - 2*x*e^x + 2*e^x', ['x² first: x²e<sup>x</sup> − ∫2x e<sup>x</sup> dx', 'By parts again: ∫2xe<sup>x</sup> dx = 2xe<sup>x</sup> − 2e<sup>x</sup>', 'x²e<sup>x</sup> − 2xe<sup>x</sup> + 2e<sup>x</sup>'])},
 {id:'r1iv', topic:'parts', src:'Exercise 3.3 Q1(iv)', q:'Integrate x log x.', ...A('x*log(x)', 'x^2/2*log(x) - x^2/4', ['ILATE: log x first (L before A), x second', 'log x·x²/2 − ∫(1/x)(x²/2) dx = (x²/2) log x − x²/4'])},
 {id:'r1v', topic:'parts', src:'Exercise 3.3 Q1(v)', q:'Integrate x log 2x.', ...A('x*log(2*x)', 'x^2/2*log(2*x) - x^2/4', ['log 2x first: d/dx log 2x = 1/x', '(x²/2) log 2x − ∫(1/x)(x²/2) dx'])},
 {id:'r1vi', topic:'parts', src:'Exercise 3.3 Q1(vi) (key slip)', q:'Integrate x² log x.', ...A('x^2*log(x)', 'x^3/3*log(x) - x^3/9', ['log x first: (x³/3) log x − ∫(1/x)(x³/3) dx', '∫x²/3 dx = x³/9', 'Book slip: the key prints − x³/6; differentiate to check — it must be − x³/9'])},
 {id:'r1vii', topic:'parts', src:'Exercise 3.3 Q1(vii) (key slip)', q:'Integrate (x² + 1) log x.', ...A('(x^2+1)*log(x)', '(x^3/3 + x)*log(x) - x^3/9 - x', ['log x first, x² + 1 second (∫ = x³/3 + x)', '(x³/3 + x) log x − ∫(x²/3 + 1) dx', 'Book slip: the key prints − x²/9; it is − x³/9'])},
 {id:'r1viii', topic:'parts', src:'Exercise 3.3 Q1(viii)', q:'Integrate x(log x)².', ...A('x*log(x)^2', 'x^2/2*log(x)^2 - x^2/2*log(x) + x^2/4', ['(log x)² first: (x²/2)(log x)² − ∫2 log x·(1/x)(x²/2) dx', '= (x²/2)(log x)² − ∫x log x dx', '∫x log x dx = (x²/2) log x − x²/4 (Q1 iv)'])},
 {id:'r2i', topic:'parts', src:'Exercise 3.3 Q2(i)', q:`Evaluate ${I('e^x*(x^(-2) - 2*x^(-3))')}.`, ...A('e^x*(x^(-2)-2*x^(-3))', 'e^x/x^2', ['f(x) = x<sup>−2</sup> ⇒ f′(x) = −2x<sup>−3</sup>', 'Form e<sup>x</sup>[f + f′] ⇒ e<sup>x</sup>x<sup>−2</sup>'])},
 {id:'r2ii', topic:'parts', src:'Exercise 3.3 Q2(ii)', q:`Evaluate ${I('e^(3*x)*(log(3*x) + 1/(3*x))')}.`, ...A('e^(3*x)*(log(3*x)+1/(3*x))', 'e^(3*x)*log(3*x)/3', ['Put t = 3x, dx = dt/3: (1/3)∫e<sup>t</sup>[log t + 1/t] dt', 'f = log t, f′ = 1/t ⇒ (1/3)e<sup>t</sup> log t'])},
 {id:'r2iii', topic:'parts', src:'Exercise 3.3 Q2(iii) (key slip)', q:`Evaluate ${I('e^(2*x)*(2*x-1)/(4*x^2)')}.`, ...A('e^(2*x)*(2*x-1)/(4*x^2)', 'e^(2*x)/(4*x)', ['Put t = 2x, dx = dt/2: (2x − 1)/(4x²) = (t − 1)/t² = 1/t − 1/t²', '½∫e<sup>t</sup>[1/t − 1/t²] dt = ½·e<sup>t</sup>/t = e<sup>2x</sup>/(4x)', 'Book slip: the key prints e<sup>2x</sup>/(2x), which differentiates to twice the integrand'])},
 {id:'r2iv', topic:'parts', src:'Exercise 3.3 Q2(iv)', q:`Evaluate ${I('log(log(x)) + 1/log(x)^2')}.`, ...A('log(log(x)) + 1/log(x)^2', 'x*log(log(x)) - x/log(x)', ['∫log(log x)·1 dx = x log(log x) − ∫1/log x dx', '∫1/log x dx = x/log x + ∫1/(log x)² dx (by parts)', 'The ∫1/(log x)² terms cancel: x log(log x) − x/log x'], {pts:[1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]})},
 {id:'m1vi', topic:'parts', src:'Misc. Ex Q1(vi)', q:`Evaluate ${I('(1+x)*log(x)')}.`, ...A('(1+x)*log(x)', '(x + x^2/2)*log(x) - x - x^2/4', ['log x first, (1 + x) second: ∫ = x + x²/2', '(x + x²/2) log x − ∫(1 + x/2) dx'])},
 /* --- 3.5 definite integrals --- */
 {id:'e11a', topic:'defn', src:'Book Ex 11(a)', q:`Evaluate ${I('x^3', 0, 3)}.`, ...D('x^3', 0, 3, '81/4', ['F(x) = x⁴/4', 'F(3) − F(0) = 81/4 − 0'])},
 {id:'e11b', topic:'defn', src:'Book Ex 11(b)', q:`Evaluate ${I('1/sqrt(1+x^2)', 0, 1)}.`, ...D('1/sqrt(1+x^2)', 0, 1, 'log(1+sqrt(2))', ['F(x) = log|x + √(1 + x²)|', 'F(1) − F(0) = log(1 + √2) − log 1'])},
 {id:'e11c', topic:'defn', src:'Book Ex 11(c)', q:`Evaluate ${I('x/((x+1)*(x+4))', 1, 4)}.`, ...D('x/((x+1)*(x+4))', 1, 4, '-1/3*log(5/2) + 4/3*log(8/5)', ['x/[(x + 1)(x + 4)] = −(1/3)/(x + 1) + (4/3)/(x + 4)', 'F(x) = −⅓ log|x + 1| + (4/3) log|x + 4|', 'F(4) − F(1) = −⅓(log 5 − log 2) + (4/3)(log 8 − log 5)'])},
 {id:'e11d', topic:'defn', src:'Book Ex 11(d)', q:`Evaluate ${I('sqrt(x^2+4)', 0, 2)}.`, ...D('sqrt(x^2+4)', 0, 2, '2*sqrt(2) + 2*log(1+sqrt(2))', ['F(x) = (x/2)√(x² + 4) + 2 log|x + √(x² + 4)|', 'F(2) = √8 + 2 log(2 + √8); F(0) = 2 log 2', 'Difference = 2√2 + 2 log[(2 + 2√2)/2]'])},
 {id:'e11e', topic:'defn', src:'Book Ex 11(e)', q:`Evaluate ${I('x*e^x', 0, 1)}.`, ...D('x*e^x', 0, 1, '1', ['By parts: F(x) = xe<sup>x</sup> − e<sup>x</sup>', 'F(1) − F(0) = (e − e) − (0 − 1)'])},
 {id:'e11f', topic:'defn', src:'Book Ex 11(f)', q:`Evaluate ${I('x^2/((x-1)*(x-2))', 3, 5)}.`, ...D('x^2/((x-1)*(x-2))', 3, 5, '2 - log(2) + 4*log(3)', ['Improper: x²/(x² − 3x + 2) = 1 + (3x − 2)/[(x − 1)(x − 2)] = 1 − 1/(x − 1) + 4/(x − 2)', 'F(x) = x − log|x − 1| + 4 log|x − 2|', 'F(5) − F(3) = (5 − log 4 + 4 log 3) − (3 − log 2)'])},
 {id:'e12a', topic:'defn', src:'Book Ex 12(a)', q:`Evaluate ${I('x^2*sqrt(x^3+1)', -1, 1)}.`, ...D('x^2*sqrt(x^3+1)', -1, 1, '4*sqrt(2)/9', ['t = x³ + 1, dt = 3x² dx; x = −1 → t = 0, x = 1 → t = 2', '⅓∫<sub>0</sub><sup>2</sup>√t dt = (2/9)t<sup>3/2</sup> |<sub>0</sub><sup>2</sup> = (2/9)·2√2'])},
 {id:'e12b', topic:'defn', src:'Book Ex 12(b)', q:`Evaluate ${I('x*sqrt(x+4)', -3, 0)}.`, ...D('x*sqrt(x+4)', -3, 0, '-94/15', ['t = x + 4: x = −3 → t = 1, x = 0 → t = 4; x = t − 4', '∫<sub>1</sub><sup>4</sup>(t<sup>3/2</sup> − 4t<sup>1/2</sup>) dt = (2/5)(32 − 1) − (8/3)(8 − 1) = 62/5 − 56/3', 'Negative because x &lt; 0 on [−3, 0]: the region lies below the x-axis. (The book labels this part "c)".)'])},
 {id:'d1', topic:'defn', src:'Exercise 3.4 (i)', q:`Evaluate ${I('1/(x*log(x))', 'e', 'e²')}.`, ...D('1/(x*log(x))', 'e', 'e²', 'log(2)', ['t = log x, dt = dx/x; x = e → t = 1, x = e² → t = 2', '∫<sub>1</sub><sup>2</sup>dt/t = log 2 − log 1'])},
 {id:'d2', topic:'defn', src:'Exercise 3.4 (ii)', q:`Evaluate ${I('e^(-log(x))', 1, 2)}.`, ...D('e^(-log(x))', 1, 2, 'log(2)', ['e<sup>−log x</sup> = e<sup>log(1/x)</sup> = 1/x', '∫<sub>1</sub><sup>2</sup>dx/x = log 2'])},
 {id:'d3', topic:'defn', src:'Exercise 3.4 (iii)', q:`Evaluate ${I('2^x', 'log 2', 'log 4')}.`, ...D('2^x', 'log 2', 'log 4', '(2^(log(4)) - 2^(log(2)))/log(2)', ['F(x) = 2<sup>x</sup>/log 2', 'F(log 4) − F(log 2) = (2<sup>log 4</sup> − 2<sup>log 2</sup>)/log 2'])},
 {id:'d4', topic:'defn', src:'Exercise 3.4 (iv)', q:`Evaluate ${I('x/(16-x^4)', 0, '√3')}.`, ...D('x/(16-x^4)', 0, '√3', '1/16*log(7)', ['t = x², dt = 2x dx; limits 0 → 3', '½∫<sub>0</sub><sup>3</sup>dt/(4² − t²) = ½ × (1/8) log|(4 + t)/(4 − t)| |<sub>0</sub><sup>3</sup>', '= (1/16)(log 7 − log 1)'])},
 {id:'d5', topic:'defn', src:'Exercise 3.4 (v)', q:`Evaluate ${I('1/(sqrt(x+1) - sqrt(x))', 0, 1)}.`, ...D('1/(sqrt(x+1)-sqrt(x))', 0, 1, '4*sqrt(2)/3', ['Rationalise: the integrand = √(x + 1) + √x (the bottom becomes 1)', 'F(x) = ⅔(x + 1)<sup>3/2</sup> + ⅔x<sup>3/2</sup>', 'F(1) − F(0) = ⅔(2√2 + 1) − ⅔ = 4√2/3'])},
 {id:'d6', topic:'defn', src:'Exercise 3.4 (vi)', q:`Evaluate ${I('e^x*sqrt(1+e^x)', 0, 1)}.`, ...D('e^x*sqrt(1+e^x)', 0, 1, '2/3*((1+e)^(3/2) - 2*sqrt(2))', ['t = 1 + e<sup>x</sup>, dt = e<sup>x</sup> dx; limits 2 → 1 + e', '∫√t dt = ⅔t<sup>3/2</sup> |<sub>2</sub><sup>1+e</sup>'])},
 {id:'d7', topic:'defn', src:'Exercise 3.4 (vii)', q:`Evaluate ${I('1/sqrt(x^2-16)', 4, 5)}.`, ...D('1/sqrt(x^2-16)', 4, 5, 'log(2)', ['F(x) = log|x + √(x² − 16)|', 'F(5) − F(4) = log 8 − log 4 = log 2'])},
 {id:'d8', topic:'defn', src:'Exercise 3.4 (viii)', q:`Evaluate ${I('log(1+2*x)', 0, 1)}.`, ...D('log(1+2*x)', 0, 1, '3/2*log(3) - 1', ['t = 1 + 2x: ½∫<sub>1</sub><sup>3</sup>log t dt', '∫log t dt = t log t − t (by parts)', '½[(3 log 3 − 3) − (0 − 1)] = (3/2) log 3 − 1'])},
 {id:'d9', topic:'defn', src:'Exercise 3.4 (ix)', q:`Evaluate ${I('sqrt(x^2+9)', 0, 4)}.`, ...D('sqrt(x^2+9)', 0, 4, '10 + 9/2*log(3)', ['F(x) = (x/2)√(x² + 9) + (9/2) log|x + √(x² + 9)|', 'F(4) = 2 × 5 + (9/2) log 9; F(0) = (9/2) log 3', 'Difference = 10 + (9/2) log 3'])},
 {id:'d10', topic:'defn', src:'Exercise 3.4 (x)', q:`Evaluate ${I('3*t^2/((1+t^3)*(2+t^3))', 0, 1, 't')}.`, ...D('3*t^2/((1+t^3)*(2+t^3))', 0, 1, 'log(4/3)', ['u = t³, du = 3t² dt; limits 0 → 1', '∫<sub>0</sub><sup>1</sup>du/[(1 + u)(2 + u)] = [log(1 + u) − log(2 + u)]<sub>0</sub><sup>1</sup>', '= log(2/3) − log(1/2) = log(4/3)'], {v:'t'})},
 {id:'f2', topic:'defn', src:'Exercise 3.5 Q1(ii)', q:`Evaluate ${I('x*sqrt(1-x)', 0, 1)}.`, ...D('x*sqrt(1-x)', 0, 1, '4/15', ['Use P5 (or t = 1 − x): ∫<sub>0</sub><sup>1</sup>(1 − x)√x dx = ∫(x<sup>1/2</sup> − x<sup>3/2</sup>) dx', '⅔ − ⅖ = 4/15'])},
 {id:'f9', topic:'defn', src:'Exercise 3.5 Q1(ix)', q:`Evaluate ${I('x*(1-x)^n', 0, 1)} (n a positive integer). Answer in terms of n.`, ...Fn('I', '1/((n+1)*(n+2))', ['∫<sub>0</sub><sup>1</sup> x(1 − x)<sup>n</sup> dx'], ['P5: replace x by 1 − x: ∫<sub>0</sub><sup>1</sup>(1 − x)x<sup>n</sup> dx = ∫(x<sup>n</sup> − x<sup>n+1</sup>) dx', '= 1/(n + 1) − 1/(n + 2) = 1/[(n + 1)(n + 2)]'], {v:'n', find:'the integral in terms of n'})},
 {id:'m2i', topic:'defn', src:'Misc. Ex Q2(i)', q:`Evaluate ${I('(x^3+1)/(x*(x-1))', 2, 3)}.`, ...D('(x^3+1)/(x*(x-1))', 2, 3, '7/2 + 3*log(2) - log(3)', ['Divide: (x³ + 1)/(x² − x) = x + 1 + (x + 1)/[x(x − 1)] = x + 1 − 1/x + 2/(x − 1)', 'F(x) = x²/2 + x − log x + 2 log(x − 1)', 'F(3) − F(2) = (9/2 + 3 − log 3 + 2 log 2) − (2 + 2 − log 2)'])},
 {id:'m2ii', topic:'defn', src:'Misc. Ex Q2(ii)', q:`Evaluate ${I('(x-x^3)^(1/3)/x^4', '1/3', 1)}.`, ...D('(x-x^3)^(1/3)/x^4', '1/3', 1, '6', ['(x − x³)<sup>1/3</sup>/x⁴ = (1/x² − 1)<sup>1/3</sup>·x<sup>−3</sup>', 't = 1/x² − 1, dt = −2x<sup>−3</sup> dx; x = 1/3 → t = 8, x = 1 → t = 0', '½∫<sub>0</sub><sup>8</sup>t<sup>1/3</sup> dt = ½·(3/4)·8<sup>4/3</sup> = (3/8) × 16'])},
 {id:'m2iv', topic:'defn', src:'Misc. Ex Q2(iv)', q:`Evaluate ${I('x^2*sqrt(2-x)', 0, 2)}.`, ...D('x^2*sqrt(2-x)', 0, 2, '128*sqrt(2)/105', ['t = 2 − x (or P5): ∫<sub>0</sub><sup>2</sup>(2 − t)²√t dt = ∫(4t<sup>1/2</sup> − 4t<sup>3/2</sup> + t<sup>5/2</sup>) dt', '= (8/3)(2√2) − (8/5)(4√2) + (2/7)(8√2)', '= √2(16/3 − 32/5 + 16/7) = 128√2/105'])},
 /* --- area under simple curves (syllabus: up to degree 2) --- */
 {id:'a1', topic:'area', src:'Self-check', q:'Find the area bounded by y = x², the x-axis and the ordinates x = 1 and x = 3.', ...D('x^2', 1, 3, '26/3', ['y = x² ≥ 0 on [1, 3], so area = ∫<sub>1</sub><sup>3</sup>x² dx', 'F(x) = x³/3: 27/3 − 1/3'], {find:'the area (square units)'})},
 {id:'a2', topic:'area', src:'Self-check', q:'Find the area under y = 4x − x² between x = 0 and x = 4 (above the x-axis).', ...D('4*x-x^2', 0, 4, '32/3', ['4x − x² = x(4 − x) ≥ 0 on [0, 4]', 'F(x) = 2x² − x³/3: F(4) = 32 − 64/3 = 32/3'], {find:'the area (square units)'})},
 /* --- economics: marginal → total, CS, PS --- */
 {id:'e2', topic:'econ', src:'Book Ex 2', q:'MR = 80 + 20x + 3x² and R(2) = 240. Find the total revenue function R(x).', ...Fn('R(x)', '80*x + 10*x^2 + x^3 + 32', MRg('R(x)', '80+20*x+3*x^2', 'R(2) = 240'), ['R(x) = ∫MR dx = 80x + 10x² + x³ + K', 'R(2) = 240: 160 + 40 + 8 + K = 240 ⇒ K = 32'])},
 {id:'e6', topic:'econ', src:'Book Ex 6', q:'MC = 17 + 200/(x + 1) (x pairs of shoes); fixed cost ₹2,000. Find the cost function C(x).', ...Fn('C(x)', '17*x + 200*log(abs(x+1)) + 2000', MRg('C(x)', '17+200/(x+1)', 'fixed cost C(0) = 2000'), ['C(x) = ∫MC dx = 17x + 200 log|x + 1| + K', 'C(0) = 2000: 0 + 200 log 1 + K = 2000 ⇒ K = 2000', 'The book says "weekly" MC but "₹2,000 per day" fixed cost — read it as the fixed cost of the same period'])},
 {id:'q4', topic:'econ', src:'Exercise 3.1 Q4', q:'MR = 40 − 10x² and total revenue is ₹120 at 3 units. Find R(x).', ...Fn('R(x)', '40*x - 10*x^3/3 + 90', MRg('R(x)', '40-10*x^2', 'R(3) = 120'), ['R(x) = 40x − 10x³/3 + K', 'R(3) = 120 − 90 + K = 120 ⇒ K = 90'])},
 {id:'q5', topic:'econ', src:'Exercise 3.1 Q5', q:'MC = x/√(2500 + x²), fixed cost ₹1000. Find the total cost function C(x).', ...Fn('C(x)', 'sqrt(x^2+2500) + 950', MRg('C(x)', 'x/sqrt(2500+x^2)', 'C(0) = 1000'), ['t = 2500 + x², dt = 2x dx: ∫MC dx = ½∫t<sup>−1/2</sup> dt = √(x² + 2500) + K', 'C(0) = √2500 + K = 50 + K = 1000 ⇒ K = 950'])},
 {id:'q5b', topic:'econ', src:'Exercise 3.1 Q5 (AC)', q:'Same firm: find the average cost function AC(x).', ...Fn('AC(x)', '(sqrt(x^2+2500) + 950)/x', ['C(x) = √(x² + 2500) + 950'], ['Average cost = C(x)/x'], {pts:[0.3, 0.72, 1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]})},
 {id:'q6', topic:'econ', src:'Exercise 3.1 Q6 (key slip)', q:'MC = x√(x + 1); the cost of 3 units is ₹7,800. Find C(x).', ...Fn('C(x)', '2/5*(x+1)^(5/2) - 2/3*(x+1)^(3/2) + 116888/15', MRg('C(x)', 'x*sqrt(x+1)', 'C(3) = 7800'), ['t = x + 1: ∫(t − 1)√t dt = (2/5)t<sup>5/2</sup> − (2/3)t<sup>3/2</sup>', 'C(3): t = 4 ⇒ (2/5)(32) − (2/3)(8) = 64/5 − 16/3 = 112/15, so K = 7800 − 112/15 = 116888/15', 'Book slip: the key prints (4/5)(x + 1)<sup>5/2</sup> − (4/5)(x + 1)<sup>3/2</sup> + 116776/15 — both coefficients and the constant are wrong (differentiate it: it does not give x√(x + 1))'], {pts:[0.3, 0.72, 1.15, 1.7, 2.35, 3.15, 4.4, 5.6, 7.3, 9.1]})},
 {id:'p2', topic:'econ', src:'Exercise 3.2 Q2 (show that)', q:'MR = (5x² + 30x + 51)/(x + 3)². Show that R(x) = 2x/(x + 3) + 5x (take R(0) = 0). Type R(x).', ...Fn('R(x)', '2*x/(x+3) + 5*x', MRg('R(x)', '(5*x^2+30*x+51)/(x+3)^2', 'no sales, no revenue: R(0) = 0'), ['Divide: 5x² + 30x + 51 = 5(x + 3)² + 6 ⇒ MR = 5 + 6/(x + 3)²', 'R(x) = 5x − 6/(x + 3) + K; R(0) = 0 ⇒ −2 + K = 0 ⇒ K = 2', '5x + 2 − 6/(x + 3) = 5x + 2x/(x + 3) ✓ (the book gives no key)'])},
 {id:'p3', topic:'econ', src:'Exercise 3.2 Q3', q:'MR = ab/(x + b)² − c (a, b, c constants). Find the total revenue function R(x) (R(0) = 0).', ...Fn('R(x)', 'a*x/(x+b) - c*x', MRg('R(x)', 'a*b/(x+b)^2 - c', 'R(0) = 0'), ['∫ab(x + b)<sup>−2</sup> dx = −ab/(x + b)', 'R(x) = −ab/(x + b) − cx + K; R(0) = 0 ⇒ −a + K = 0 ⇒ K = a', 'R(x) = a − ab/(x + b) − cx = ax/(x + b) − cx (no key in the book)'], {par:{a:5, b:2, c:1}})},
 {id:'p3b', topic:'econ', src:'Exercise 3.2 Q3 (demand)', q:'Same MR = ab/(x + b)² − c: find the demand function p (price per unit).', ...Fn('p', 'a/(x+b) - c', ['R(x) = ax/(x + b) − cx'], ['Revenue = price × quantity ⇒ p = R(x)/x', 'p = a/(x + b) − c'], {par:{a:5, b:2, c:1}})},
 {id:'e17', topic:'econ', src:'Book Ex 17', q:'Demand p = 25 − x − x²; market price p₀ = 19. Find the consumers\' surplus.', ...Cv('CS', '22/3', ['19 = 25 − x − x² ⇒ x² + x − 6 = 0 ⇒ (x + 3)(x − 2) = 0 ⇒ x₀ = 2 (demand cannot be negative)', 'p₀x₀ = 19 × 2 = 38', 'CS = ∫<sub>0</sub><sup>2</sup>(25 − x − x²) dx − 38 = (50 − 2 − 8/3) − 38'], {given:['demand p = 25 − x − x²', 'p₀ = 19']})},
 {id:'e18', topic:'econ', src:'Book Ex 18', q:'Demand p = 10/(x + 1); market price 5. Find the consumers\' surplus.', ...Cv('CS', '10*log(2) - 5', ['5 = 10/(x + 1) ⇒ x₀ = 1; p₀x₀ = 5', 'CS = ∫<sub>0</sub><sup>1</sup>10/(x + 1) dx − 5 = 10[log(x + 1)]<sub>0</sub><sup>1</sup> − 5'], {given:['demand p = 10/(x + 1)', 'p₀ = 5']})},
 {id:'e19', topic:'econ', src:'Book Ex 19', q:'Supply p = x² + 4x + 5; price 10. Find the producers\' surplus.', ...Cv('PS', '8/3', ['10 = x² + 4x + 5 ⇒ (x + 5)(x − 1) = 0 ⇒ x₀ = 1', 'p₀x₀ = 10', 'PS = 10 − ∫<sub>0</sub><sup>1</sup>(x² + 4x + 5) dx = 10 − (1/3 + 2 + 5)'], {given:['supply p = x² + 4x + 5', 'p₀ = 10']})},
 {id:'e20', topic:'econ', src:'Book Ex 20', q:'Demand x<sub>d</sub> = 500 − 50P, supply x<sub>s</sub> = 50 + 25P. Find the equilibrium price and quantity.', ...C('P, x', NaN, ['At equilibrium x<sub>d</sub> = x<sub>s</sub>: 500 − 50P = 50 + 25P', '450 = 75P ⇒ P = 6', 'x = 500 − 50 × 6 = 200', 'Answer: <b>P = ₹6, quantity 200</b>'], {check:chkNums([6, 200]), ph:'price, quantity', ansText:'6, 200', given:['x<sub>d</sub> = 500 − 50P', 'x<sub>s</sub> = 50 + 25P']})},
 {id:'s1', topic:'econ', src:'Exercise 3.6 Q1', q:'Demand p = 35 − 2x − x², demand x₀ = 3. Find the consumers\' surplus.', ...Cv('CS', '27', ['p₀ = 35 − 6 − 9 = 20; p₀x₀ = 60', '∫<sub>0</sub><sup>3</sup>(35 − 2x − x²) dx = 105 − 9 − 9 = 87', 'CS = 87 − 60'], {given:['p = 35 − 2x − x²', 'x₀ = 3']})},
 {id:'s2', topic:'econ', src:'Exercise 3.6 Q2', q:'Demand p = 25 − x², p₀ = 9. Find the consumers\' surplus.', ...Cv('CS', '128/3', ['9 = 25 − x² ⇒ x₀ = 4; p₀x₀ = 36', '∫<sub>0</sub><sup>4</sup>(25 − x²) dx = 100 − 64/3', 'CS = 100 − 64/3 − 36 = 128/3'], {given:['p = 25 − x²', 'p₀ = 9']})},
 {id:'s3a', topic:'econ', src:'Exercise 3.6 Q3(i)', q:'Demand p = 10 − 2x. Find the consumers\' surplus for p = 2.', ...Cv('CS', '16', ['2 = 10 − 2x ⇒ x₀ = 4; p₀x₀ = 8', '∫<sub>0</sub><sup>4</sup>(10 − 2x) dx = 40 − 16 = 24', 'CS = 24 − 8 (= area of the triangle ½ × 4 × 8)'], {given:['p = 10 − 2x', 'p₀ = 2']})},
 {id:'s3b', topic:'econ', src:'Exercise 3.6 Q3(ii)', q:'Demand p = 10 − 2x. Find the consumers\' surplus for p = 6.', ...Cv('CS', '4', ['6 = 10 − 2x ⇒ x₀ = 2; p₀x₀ = 12', '∫<sub>0</sub><sup>2</sup>(10 − 2x) dx = 20 − 4 = 16', 'CS = 16 − 12'], {given:['p = 10 − 2x', 'p₀ = 6']})},
 {id:'s4', topic:'econ', src:'Exercise 3.6 Q4', q:'Demand p = 80 − 3x − x². Find the consumers\' surplus for p = 40.', ...Cv('CS', '725/6', ['40 = 80 − 3x − x² ⇒ x² + 3x − 40 = 0 ⇒ (x + 8)(x − 5) = 0 ⇒ x₀ = 5', '∫<sub>0</sub><sup>5</sup>(80 − 3x − x²) dx = 400 − 75/2 − 125/3 = 1925/6', 'CS = 1925/6 − 200 = 725/6'], {given:['p = 80 − 3x − x²', 'p₀ = 40']})},
 {id:'s5', topic:'econ', src:'Exercise 3.6 Q5', q:'Supply p = 3x² + 10 and x₀ = 4. Find the producers\' surplus.', ...Cv('PS', '128', ['p₀ = 3 × 16 + 10 = 58; p₀x₀ = 232', '∫<sub>0</sub><sup>4</sup>(3x² + 10) dx = 64 + 40 = 104', 'PS = 232 − 104'], {given:['p = 3x² + 10', 'x₀ = 4']})},
 {id:'s6', topic:'econ', src:'Exercise 3.6 Q6', q:'Supply p = 4 − 5x + x². Find the producers\' surplus when the price is 18.', ...Cv('PS', '637/6', ['18 = 4 − 5x + x² ⇒ x² − 5x − 14 = 0 ⇒ (x − 7)(x + 2) = 0 ⇒ x₀ = 7; p₀x₀ = 126', '∫<sub>0</sub><sup>7</sup>(4 − 5x + x²) dx = 28 − 245/2 + 343/3 = 119/6', 'PS = 126 − 119/6 = 637/6', 'Note: this "supply curve" falls below zero for 1 &lt; x &lt; 4, so it is not a realistic supply curve; the key 637/6 follows the formula'], {given:['p = 4 − 5x + x²', 'p₀ = 18']})},
 {id:'s7', topic:'econ', src:'Exercise 3.6 Q7', q:'Computers: D = 100 − 6P, S = 28 + 3P. Find the quantity bought and sold at equilibrium.', ...Cv('equilibrium quantity', '52', ['D = S: 100 − 6P = 28 + 3P ⇒ 9P = 72 ⇒ P = 8', 'Quantity = 100 − 6 × 8'], {given:['D = 100 − 6P', 'S = 28 + 3P']})},
 {id:'cs1', topic:'econ', src:'Case study Q1', q:'Fish supply (linear): p = 25 → 800 kg, 20 → 700, 15 → 600, 10 → 500, 5 → 400. Which is the price–supply relation? (a) p = 65 − x/20 (b) p = 65 + x/20 (c) p = −15 + x/20 (d) p = 15 − x/20', ...C('option', NaN, ['Supply rises 100 kg for every ₹5: slope dp/dx = 5/100 = 1/20, and it is upward sloping', 'Through (400, 5): p = 5 + (x − 400)/20 = −15 + x/20', 'Answer: <b>(c)</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 {id:'cs2', topic:'econ', src:'Case study Q2', q:'Kerala demand (linear): p = 25 → 200 kg, 20 → 400, 15 → 600, 10 → 800, 5 → 1000. The demand curve is: (a) p = 30 − x/40 (b) p = 30 + x/40 (c) p = 20 − x/40 (d) p = 20 + x/40', ...C('option', NaN, ['Demand falls 200 kg for every ₹5 rise: slope dp/dx = −5/200 = −1/40', 'Through (200, 25): p = 25 − (x − 200)/40 = 30 − x/40', 'Answer: <b>(a)</b>'], {check:chkOpt('a'), ph:'a, b, c or d', ansText:'(a)'})},
 {id:'cs3', topic:'econ', src:'Case study Q3', q:'Fish market: the value of x at equilibrium is (a) 1400/3 (b) 600 (c) 15 (d) 200/3', ...C('option', NaN, ['30 − x/40 = −15 + x/20 ⇒ 45 = 3x/40 ⇒ x = 600', 'Answer: <b>(b) 600 kg</b>'], {check:chkOpt('b'), ph:'a, b, c or d', ansText:'(b)'})},
 {id:'cs4', topic:'econ', src:'Case study Q4', q:'Fish market: the equilibrium price is (a) 400 (b) 20 (c) 600 (d) 15', ...C('option', NaN, ['p = 30 − 600/40 = 15 (check in supply: −15 + 600/20 = 15 ✓)', 'Answer: <b>(d) ₹15 per kg</b>'], {check:chkOpt('d'), ph:'a, b, c or d', ansText:'(d)'})},
 {id:'cs5', topic:'econ', src:'Case study Q5', q:'Fish market: the consumers\' surplus at the equilibrium price is (a) 18009 (b) 13500 (c) 9000 (d) 4500', ...C('option', NaN, ['CS = ∫<sub>0</sub><sup>600</sup>(30 − x/40) dx − 15 × 600', '= (18000 − 4500) − 9000 = 4500', 'Answer: <b>(d) ₹4,500</b>'], {check:chkOpt('d'), ph:'a, b, c or d', ansText:'(d)'})},
 {id:'m4a', topic:'econ', src:'Misc. Ex Q4 (demand)', q:'At ₹8 both demand and supply are 30 units; at ₹12 demand is 0; at ₹5 supply is 0. Both linear. Find the demand function p(x).', ...Fn('p', '12 - 2*x/15', ['demand through (30, 8) and (0, 12)'], ['Slope = (8 − 12)/(30 − 0) = −2/15', 'p = 12 − 2x/15'])},
 {id:'m4b', topic:'econ', src:'Misc. Ex Q4 (supply)', q:'Same firm: find the supply function p(x).', ...Fn('p', 'x/10 + 5', ['supply through (30, 8) and (0, 5)'], ['Slope = (8 − 5)/30 = 1/10', 'p = 5 + x/10'])},
 {id:'m4c', topic:'econ', src:'Misc. Ex Q4 (CS)', q:'Same firm: consumers\' surplus at the equilibrium price.', ...Cv('CS', '60', ['Equilibrium x₀ = 30, p₀ = 8; p₀x₀ = 240', '∫<sub>0</sub><sup>30</sup>(12 − 2x/15) dx = 360 − 60 = 300', 'CS = 300 − 240'], {given:['p = 12 − 2x/15', 'x₀ = 30, p₀ = 8']})},
 {id:'m4d', topic:'econ', src:'Misc. Ex Q4 (PS)', q:'Same firm: producers\' surplus at the equilibrium price.', ...Cv('PS', '45', ['∫<sub>0</sub><sup>30</sup>(5 + x/10) dx = 150 + 45 = 195', 'PS = 240 − 195'], {given:['p = 5 + x/10', 'x₀ = 30, p₀ = 8']})},
 /* --- 3.6 properties of definite integrals (book extra) --- */
 {id:'e13a', topic:'prop', src:'Book Ex 13(a)', q:`Evaluate ${I('abs(x-2)', 0, 4)}.`, ...D('abs(x-2)', 0, 4, '4', ['|x − 2| = −(x − 2) for x &lt; 2 and x − 2 for x ≥ 2: split at 2 (P3)', '∫<sub>0</sub><sup>2</sup>(2 − x) dx + ∫<sub>2</sub><sup>4</sup>(x − 2) dx = 2 + 2'])},
 {id:'e13b', topic:'prop', src:'Book Ex 13(b)', q:`Evaluate ${I('abs(x^3-x)', -1, 2)}.`, ...D('abs(x^3-x)', -1, 2, '11/4', ['x³ − x = x(x − 1)(x + 1): ≥ 0 on [−1, 0], ≤ 0 on [0, 1], ≥ 0 on [1, 2]', 'G(x) = x⁴/4 − x²/2: [G]<sub>−1</sub><sup>0</sup> = ¼, −[G]<sub>0</sub><sup>1</sup> = ¼, [G]<sub>1</sub><sup>2</sup> = 0 − (−¼) + 2 = 9/4', '¼ + ¼ + 9/4 = 11/4'])},
 {id:'e14', topic:'prop', src:'Book Ex 14', q:`Evaluate ${I('e^x/(e^x + e^(-x))', -1, 1)}.`, ...D('e^x/(e^x+e^(-x))', -1, 1, '1', ['P4: replace x by a + b − x = −x: I = ∫e<sup>−x</sup>/(e<sup>−x</sup> + e<sup>x</sup>) dx', 'Add: 2I = ∫<sub>−1</sub><sup>1</sup>1 dx = 2'])},
 {id:'e15', topic:'prop', src:'Book Ex 15', q:`Evaluate ${I('log(x)/(log(x) + log(1-x))', 0, 1)}.`, ...D('log(x)/(log(x)+log(1-x))', 0, 1, '1/2', ['P5: replace x by 1 − x: I = ∫log(1 − x)/[log(1 − x) + log x] dx', 'Add: 2I = ∫<sub>0</sub><sup>1</sup>1 dx = 1. (The book cites P3; the property used is P5.)'])},
 {id:'e16', topic:'prop', src:'Book Ex 16', q:`Evaluate ${I('x^(1/3)/(x^(1/3) + (4-x)^(1/3))', 1, 3)}.`, ...D('x^(1/3)/(x^(1/3)+(4-x)^(1/3))', 1, 3, '1', ['P4 with a + b = 4: I = ∫∛(4 − x)/[∛(4 − x) + ∛x] dx', 'Add: 2I = ∫<sub>1</sub><sup>3</sup>1 dx = 2'])},
 {id:'f1', topic:'prop', src:'Exercise 3.5 Q1(i)', q:'Evaluate ∫<sub>0</sub><sup>3</sup> f(x) dx where f(x) = x + 1 for x &lt; 1 and 2x for x ≥ 1.', ...D('x+1 (x < 1), 2x (x ≥ 1)', 0, 3, '19/2', ['Split at 1 (P3): ∫<sub>0</sub><sup>1</sup>(x + 1) dx + ∫<sub>1</sub><sup>3</sup>2x dx', '= 3/2 + (9 − 1)'])},
 {id:'f3', topic:'prop', src:'Exercise 3.5 Q1(iii)', q:`Evaluate ${I('abs(x-2)', 0, 4)}.`, ...D('abs(x-2)', 0, 4, '4', ['Same as Ex 13(a): split at x = 2', 'Two triangles of area 2 each'])},
 {id:'f4', topic:'prop', src:'Exercise 3.5 Q1(iv)', q:`Evaluate ${I('sqrt(x)/(sqrt(x) + sqrt(6-x))', 1, 5)}.`, ...D('sqrt(x)/(sqrt(x)+sqrt(6-x))', 1, 5, '2', ['P4 with a + b = 6: I = ∫√(6 − x)/[√(6 − x) + √x] dx', '2I = ∫<sub>1</sub><sup>5</sup>1 dx = 4'])},
 {id:'f5', topic:'prop', src:'Exercise 3.5 Q1(v)', q:`Evaluate ${I('x^2020/(x^2020 + (a-x)^2020)', 0, 'a')}. Answer in terms of a.`, ...Fn('I', 'a/2', ['∫<sub>0</sub><sup>a</sup> x<sup>2020</sup>/[x<sup>2020</sup> + (a − x)<sup>2020</sup>] dx'], ['P5: I = ∫<sub>0</sub><sup>a</sup>(a − x)<sup>2020</sup>/[(a − x)<sup>2020</sup> + x<sup>2020</sup>] dx', '2I = ∫<sub>0</sub><sup>a</sup>1 dx = a'], {v:'a', find:'I in terms of a'})},
 {id:'f6', topic:'prop', src:'Exercise 3.5 Q1(vi)', q:`Evaluate ${I('abs(x) + abs(x-2) + abs(x-4)', 0, 4)}.`, ...D('abs(x)+abs(x-2)+abs(x-4)', 0, 4, '20', ['On [0, 4]: |x| = x, |x − 4| = 4 − x, so |x| + |x − 4| = 4 ⇒ ∫ = 16', '∫<sub>0</sub><sup>4</sup>|x − 2| dx = 4 (two triangles)', '16 + 4'])},
 {id:'f7', topic:'prop', src:'Exercise 3.5 Q1(vii)', q:`Evaluate ${I('1/(1 + sqrt(e^x))', -2, 2)}.`, ...D('1/(1+sqrt(e^x))', -2, 2, '2', ['P4: x → −x gives 1/(1 + e<sup>−x/2</sup>) = e<sup>x/2</sup>/(e<sup>x/2</sup> + 1)', 'Add: 2I = ∫<sub>−2</sub><sup>2</sup>1 dx = 4'])},
 {id:'f8', topic:'prop', src:'Exercise 3.5 Q1(viii)', q:`Evaluate ${I('(x^3 + abs(x) + 1)/(x^2 + 2*abs(x) + 1)', -1, 1)}.`, ...D('(x^3+abs(x)+1)/(x^2+2*abs(x)+1)', -1, 1, '2*log(2)', ['Split: x³/(x² + 2|x| + 1) is odd ⇒ its integral is 0 (P8)', '(|x| + 1)/(|x| + 1)² = 1/(|x| + 1) is even ⇒ 2∫<sub>0</sub><sup>1</sup>dx/(x + 1)', '= 2 log 2'])},
 {id:'f10', topic:'prop', src:'Exercise 3.5 Q1(x)', q:`Evaluate ${I('(x^3 + 1/2)*sqrt(4+x^2)', -2, 2)}.`, ...D('(x^3+1/2)*sqrt(4+x^2)', -2, 2, '2*sqrt(2) + 2*log(1+sqrt(2))', ['x³√(4 + x²) is odd ⇒ 0', '½√(4 + x²) is even ⇒ ∫<sub>0</sub><sup>2</sup>√(x² + 4) dx = 2√2 + 2 log(1 + √2) (Ex 11d)'])},
 {id:'f11', topic:'prop', src:'Exercise 3.5 Q1(xi)', q:`Evaluate ${I('log((1-x)/(1+x))', -1, 1)}.`, ...D('log((1-x)/(1+x))', -1, 1, '0', ['f(−x) = log[(1 + x)/(1 − x)] = −f(x): odd', 'P8: ∫<sub>−a</sub><sup>a</sup>(odd) = 0'])},
 {id:'f12', topic:'prop', src:'Exercise 3.5 Q1(xii) (key slip)', q:`Evaluate ${I('x^2/(1 + e^x)', '−1/4', '1/4')}.`, ...D('x^2/(1+e^x)', '-1/4', '1/4', '1/192', ['P4 (x → −x): I = ∫x²/(1 + e<sup>−x</sup>) dx = ∫x²e<sup>x</sup>/(e<sup>x</sup> + 1) dx', 'Add: 2I = ∫<sub>−1/4</sub><sup>1/4</sup>x² dx = 2 × (1/4)³/3 = 1/96 ⇒ I = 1/192', 'Book slip: the key prints 1/96 — that is 2I, not I'])},
 {id:'f13', topic:'prop', src:'Exercise 3.5 Q2', q:'Evaluate ∫<sub>0</sub><sup>2</sup>[x] dx, [ ] = greatest integer function.', ...D('[x]', 0, 2, '1', ['[x] = 0 on [0, 1), 1 on [1, 2)', '∫<sub>0</sub><sup>1</sup>0 dx + ∫<sub>1</sub><sup>2</sup>1 dx = 0 + 1'])},
 {id:'m2iii', topic:'prop', src:'Misc. Ex Q2(iii)', q:`Evaluate ${I('log(1/x - 1)', 0, 1)}.`, ...D('log(1/x - 1)', 0, 1, '0', ['log(1/x − 1) = log[(1 − x)/x]', 'P5: x → 1 − x gives log[x/(1 − x)] = −(the integrand) ⇒ I = −I ⇒ I = 0'])},
 {id:'m2v', topic:'prop', src:'Misc. Ex Q2(v)', q:`Evaluate ${I('1/(1 + e^(x^3))', -1, 1)}.`, ...D('1/(1+e^(x^3))', -1, 1, '1', ['P4: x → −x: 1/(1 + e<sup>−x³</sup>) = e<sup>x³</sup>/(e<sup>x³</sup> + 1)', 'Add: 2I = ∫<sub>−1</sub><sup>1</sup>1 dx = 2'])},
 {id:'m2vi', topic:'prop', src:'Misc. Ex Q2(vi)', q:`Evaluate ${I('sqrt(abs(x) - x)', -1, 1)}.`, ...D('sqrt(abs(x)-x)', -1, 1, '2*sqrt(2)/3', ['x ≥ 0: |x| − x = 0; x &lt; 0: |x| − x = −2x', '∫<sub>−1</sub><sup>0</sup>√(−2x) dx = √2∫<sub>0</sub><sup>1</sup>√u du = √2 × ⅔'])},
];
const TOPICS = {basic:'Standard integrals', sub:'Substitution', pf:'Partial fractions', parts:'By parts', defn:'Definite integrals', area:'Area under a curve', econ:'Cost, revenue, CS & PS', prop:'Properties of ∫ (extra)'};


/* ---------- generators: "+ random problem" for every topic ---------- */
const xb = k => k === 0 ? '' : k === 1 ? 'x' : k > 0 && Number.isInteger(k) ? `x^${k}` : `x^(${typeof k === 'number' ? k : qs(k)})`;
const lin = r => r === 0 ? 'x' : r > 0 ? `x-${r}` : `x+${-r}`;          // (x − r) in ASCII
const linD = r => pp(lin(r));
const fac = r => r === 0 ? 'x' : `(${lin(r)})`, numW = n => /^-?\d+$/.test(n) ? n : `(${n})`;
const NZ = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8];
const GEN = {
  basic(){ const r = Math.random();
    if (r < 0.45){ const ks = shuffle([0, 1, 2, 3, 4]).slice(0, rnd(2, 3)).sort((a, b) => b - a), cs = ks.map(() => pick(NZ));
      const f = sumS(ks.map((k, i) => [Fq(cs[i]), xb(k)])), F = sumS(ks.map((k, i) => [Fq(cs[i], k + 1), xb(k + 1)]));
      return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:['Power rule term by term: ∫x<sup>n</sup> dx = x<sup>n+1</sup>/(n + 1); a constant k integrates to kx', ...ks.map((k, i) => `∫${pp(sumS([[Fq(cs[i]), xb(k)]]))} dx = ${pp(sumS([[Fq(cs[i], k + 1), xb(k + 1)]]))}`)]}}; }
    if (r < 0.65){ const c = pick(NZ), n = rnd(2, 4), d = pick(NZ); const f = `${c}/x^${n} + ${d}/x`.replace('+ -', '- ');
      const F = sumS([[Fq(-c, n - 1), `x^(${1 - n})`], [Fq(d), 'log(abs(x))']]);
      return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`${c}/x<sup>${n}</sup> = ${c}x<sup>−${n}</sup>: power rule gives ${c}x<sup>${1 - n}</sup>/(${1 - n})`, `∫(1/x) dx = log|x| (the one power the power rule cannot do)`]}}; }
    if (r < 0.8){ const c = pick([2, 3, 4, 6, 9, -3]), d = pick(NZ); const f = `${c}*sqrt(x) + ${d}`.replace('+ -', '- '), F = sumS([[Fq(2 * c, 3), 'x^(3/2)'], [Fq(d), 'x']]);
      return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:['√x = x<sup>1/2</sup> ⇒ ∫x<sup>1/2</sup> dx = x<sup>3/2</sup>/(3/2) = ⅔x<sup>3/2</sup>', `${c} × ⅔ = ${qs(Fq(2 * c, 3))}`]}}; }
    const c = pick(NZ), m = pick([-3, -2, -1, 2, 3, 4]), a = pick([2, 3, 5, 10]);
    const f = `${c}*e^(${m}*x) + ${a}^x`, F = `${qs(Fq(c, m))}*e^(${m}*x) + ${a}^x/log(${a})`.replace(/^1\*/, '').replace(/^-1\*/, '-');
    return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`∫e<sup>mx</sup> dx = e<sup>mx</sup>/m with m = ${m}`, `∫a<sup>x</sup> dx = a<sup>x</sup>/log a with a = ${a}`]}}; },
  sub(){ const r = Math.random();
    if (r < 0.3){ const n = pick([Fq(2), Fq(3), Fq(4), Fq(1, 2), Fq(-2), Fq(-3)]), a = pick(n[1] === 1 ? [2, 3, 4, 5, -2] : [2, 3, 4, 5]), b = pick(NZ), n1 = qadd(n, Fq(1)), L = sgA(b, `${a}*x`);
      const f = `(${L})^(${qs(n)})`, F = sumS([[Fq(n1[1], a * n1[0]), `(${L})^(${qs(n1)})`]]);
      return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`Linear rule: ∫(ax + b)<sup>n</sup> dx = (ax + b)<sup>n+1</sup>/[a(n + 1)] with a = ${a}, n = ${qs(n)}`, `n + 1 = ${qs(n1)}; divide by a(n + 1) = ${a} × ${qs(n1)} = ${qs(qmul(Fq(a), n1))}`]}}; }
    if (r < 0.55){ const a = rnd(1, 3), b = pick([-4, -3, -2, -1, 1, 2, 3, 5]), c = pick([1, 2, 5, 7, -6]), k = pick([1, 2, 3, -1]), den = sumS([[Fq(a), 'x^2'], [Fq(b), 'x'], [Fq(c), '']]);
      const num = sumS([[Fq(2 * a * k), 'x'], [Fq(b * k), '']]), f = `(${num})/(${den})`, F = sumS([[Fq(k), `log(abs(${den}))`]]);
      return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`Let t = ${pp(den)} ⇒ dt = (${pp(sumS([[Fq(2 * a), 'x'], [Fq(b), '']]))}) dx`, `The top is ${k} × dt/dx, so ∫ = ${k}∫dt/t = ${k} log|t|`]}}; }
    if (r < 0.8){ const k = pick([1, 2, 3, 4, 5, 9]), n = pick([Fq(2), Fq(3), Fq(1, 2), Fq(-2), Fq(1, 3)]), n1 = qadd(n, Fq(1));
      const f = `x*(x^2+${k})^(${qs(n)})`, F = sumS([[Fq(n1[1], 2 * n1[0]), `(x^2+${k})^(${qs(n1)})`]]);
      return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`Put t = x² + ${k} ⇒ dt = 2x dx ⇒ x dx = dt/2`, `½∫t<sup>${qs(n)}</sup> dt = ½ × t<sup>${qs(n1)}</sup>/(${qs(n1)})`, `Put t = x² + ${k} back`]}}; }
    const h = pick([-3, -2, -1, 1, 2, 3]), a = pick([1, 2, 3, 4]), plus = Math.random() < 0.6, c = plus ? h * h + a * a : h * h - a * a, q2 = sumS([[Fq(1), 'x^2'], [Fq(2 * h), 'x'], [Fq(c), '']]);
    if (plus || Math.random() < 0.5){ const f = `1/sqrt(${q2})`, F = `log(abs(${sgA(h, 'x')} + sqrt(${q2})))`;
      return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`Complete the square: ${pp(q2)} = (${pp(sgA(h, 'x'))})² ${plus ? '+' : '−'} ${a}²`, `Standard form ∫dX/√(X² ${plus ? '+' : '−'} a²) = log|X + √(X² ${plus ? '+' : '−'} a²)| with X = ${pp(sgA(h, 'x'))}`]}}; }
    const f = `1/(${q2})`, F = sumS([[Fq(1, 2 * a), `log(abs((${sgA(h - a, 'x')})/(${sgA(h + a, 'x')})))`]]);
    return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`Complete the square: ${pp(q2)} = (${pp(sgA(h, 'x'))})² − ${a}²`, `∫dX/(X² − a²) = (1/2a) log|(X − a)/(X + a)| with X = ${pp(sgA(h, 'x'))}, a = ${a}`]}}; },
  pf(){ const r = Math.random(), roots = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    if (r < 0.45){ const [r1, r2] = roots; let p, q; do { p = pick([0, 1, 2, 3, -1, 5]); q = pick(NZ); } while (p * r1 + q === 0 || p * r2 + q === 0);
      const A = Fq(p * r1 + q, r1 - r2), B = Fq(p * r2 + q, r2 - r1), num = sumS([[Fq(p), 'x'], [Fq(q), '']]), f = `${numW(num)}/(${fac(r1)}*${fac(r2)})`;
      const F = sumS([[A, `log(abs(${lin(r1)}))`], [B, `log(abs(${lin(r2)}))`]]);
      return {q:`Integrate ${pp(f)} by partial fractions.`, tpl:T.anti, p:{f, F, steps:[`${pp(num)} = A(${linD(r2)}) + B(${linD(r1)})`, `x = ${r1}: ${p * r1 + q} = A(${r1 - r2}) ⇒ A = ${qs(A)}; x = ${r2}: ${p * r2 + q} = B(${r2 - r1}) ⇒ B = ${qs(B)}`, `∫[A/(${linD(r1)}) + B/(${linD(r2)})] dx = A log|${linD(r1)}| + B log|${linD(r2)}|`]}}; }
    if (r < 0.75){ const r1 = roots[0]; let p, q; do { p = pick([1, 2, 3, -2]); q = pick(NZ); } while (p * r1 + q === 0);
      const Bv = p * r1 + q, num = sumS([[Fq(p), 'x'], [Fq(q), '']]), f = `${numW(num)}/${fac(r1)}^2`, F = sumS([[Fq(p), `log(abs(${lin(r1)}))`], [Fq(-Bv), `1/(${lin(r1)})`]]);
      return {q:`Integrate ${pp(f)} by partial fractions.`, tpl:T.anti, p:{f, F, steps:[`Repeated factor: A/(${linD(r1)}) + B/(${linD(r1)})² ⇒ ${pp(num)} = A(${linD(r1)}) + B`, `Compare x: A = ${p}; put x = ${r1}: B = ${Bv}`, `∫B/(${linD(r1)})² dx = −B/(${linD(r1)})`]}}; }
    const [r1, r2, r3] = roots, k = pick([1, 2, 3, 6, -2]), rr = [r1, r2, r3], co = rr.map((ri, i) => Fq(k, rr.filter((_, j) => j !== i).reduce((s, rj) => s * (ri - rj), 1)));
    const f = `${k}/(${fac(r1)}*${fac(r2)}*${fac(r3)})`, F = sumS(rr.map((ri, i) => [co[i], `log(abs(${lin(ri)}))`]));
    return {q:`Integrate ${pp(f)} by partial fractions.`, tpl:T.anti, p:{f, F, steps:[`${k}/[(${linD(r1)})(${linD(r2)})(${linD(r3)})] = A/(${linD(r1)}) + B/(${linD(r2)}) + C/(${linD(r3)})`, `Cover-up: A = ${k}/[(${r1 - r2})(${r1 - r3})] = ${qs(co[0])}, B = ${k}/[(${r2 - r1})(${r2 - r3})] = ${qs(co[1])}, C = ${k}/[(${r3 - r1})(${r3 - r2})] = ${qs(co[2])}`, 'Each term integrates to a log']}}; },
  parts(){ const r = Math.random();
    if (r < 0.35){ const k = pick([1, 2, 3, -1, -2]), E = `e^(${k}*x)`; const f = `x*${E}`, F = sumS([[Fq(1, k), `x*${E}`], [Fq(-1, k * k), E]]);
      return {q:`Integrate ${pp(f)}.`, tpl:T.anti, p:{f, F, steps:['ILATE: u = x (A) first, e<sup>kx</sup> (E) second', `x × e<sup>${k}x</sup>/${k} − ∫1 × e<sup>${k}x</sup>/${k} dx`, `∫e<sup>${k}x</sup>/${k} dx = e<sup>${k}x</sup>/${k * k}`]}}; }
    if (r < 0.5){ const k = pick([1, -1, 2]), E = `e^(${k}*x)`, f = `x^2*${E}`, F = sumS([[Fq(1, k), `x^2*${E}`], [Fq(-2, k * k), `x*${E}`], [Fq(2, k * k * k), E]]);
      return {q:`Integrate ${pp(f)}.`, tpl:T.anti, p:{f, F, steps:['By parts twice (or the D–I table): derivatives x², 2x, 2, 0; integrals of e<sup>kx</sup>: e<sup>kx</sup>/k, e<sup>kx</sup>/k², e<sup>kx</sup>/k³', 'Signs alternate + − +']}}; }
    if (r < 0.75){ const n = rnd(0, 3), f = n ? `${xb(n)}*log(x)` : 'log(x)', F = sumS([[Fq(1, n + 1), `${xb(n + 1)}*log(x)`], [Fq(-1, (n + 1) * (n + 1)), xb(n + 1)]]);
      return {q:`Integrate ${pp(f)}.`, tpl:T.anti, p:{f, F, steps:[`ILATE: log x (L) first, ${n ? pp(xb(n)) : '1'} second (∫ = ${pp(sumS([[Fq(1, n + 1), xb(n + 1)]]))})`, `log x × ${pp(sumS([[Fq(1, n + 1), xb(n + 1)]]))} − ∫(1/x) × ${pp(sumS([[Fq(1, n + 1), xb(n + 1)]]))} dx`]}}; }
    const [fx, fpx] = pick([['x^3', '3*x^2'], ['log(x)', '1/x'], ['1/x', '-1/x^2'], ['x^2+1', '2*x'], ['sqrt(x)', '1/(2*sqrt(x))'], ['1/(x+1)', '-1/(x+1)^2'], ['x^4', '4*x^3'], ['log(x)/x', '(1-log(x))/x^2']]);
    const f = `e^x*(${fx}${fpx[0] === '-' ? ' - ' + fpx.slice(1) : ' + ' + fpx})`, F = `e^x*(${fx})`;
    return {q:`Evaluate ${I(f)}.`, tpl:T.anti, p:{f, F, steps:[`Spot the form e<sup>x</sup>[f(x) + f′(x)] with f(x) = ${pp(fx)}: f′(x) = ${pp(fpx)} ✓`, '∫e<sup>x</sup>[f + f′] dx = e<sup>x</sup> f(x)']}}; },
  defn(){ const r = Math.random();
    if (r < 0.5){ const a = rnd(-2, 1), b = a + rnd(1, 3), ks = shuffle([0, 1, 2, 3]).slice(0, rnd(2, 3)).sort((x, y) => y - x), cs = ks.map(() => pick(NZ));
      const f = sumS(ks.map((k, i) => [Fq(cs[i]), xb(k)])), Fs = ks.map((k, i) => [Fq(cs[i], k + 1), xb(k + 1)]), Fx = sumS(Fs);
      const ev = x => Fs.reduce((s, [q, body], i) => qadd(s, qmul(q, Fq(x ** (ks[i] + 1)))), Fq(0)), val = qadd(ev(b), qmul(Fq(-1), ev(a)));
      return {q:`Evaluate ${I(f, a, b)}.`, tpl:T.def, p:{f, lo:a, hi:b, exact:qs(val), steps:[`F(x) = ${pp(Fx)}`, `F(${b}) = ${qs(ev(b))}; F(${a}) = ${qs(ev(a))}`, `F(${b}) − F(${a}) = ${qs(val)}`]}}; }
    if (r < 0.75){ const c = rnd(1, 4), a = rnd(0, 3), b = a + rnd(1, 4), k = pick([1, 2, 3, 5]), f = `${k}/(x+${c})`;
      return {q:`Evaluate ${I(f, a, b)}.`, tpl:T.def, p:{f, lo:a, hi:b, exact:`${k === 1 ? '' : k + '*'}log(${b + c}/${a + c})`, steps:[`F(x) = ${k === 1 ? '' : k + ' '}log|x + ${c}|`, `${k === 1 ? '' : k}[log ${b + c} − log ${a + c}] = ${k === 1 ? '' : k + ' '}log(${b + c}/${a + c})`]}}; }
    const k = pick([1, 2, 3, -1]), a = 0, b = pick([1, 2]), f = `e^(${k}*x)`;
    return {q:`Evaluate ${I(f, a, b)}.`, tpl:T.def, p:{f, lo:a, hi:b, exact:`(e^(${k * b}) - 1)/${k}`, steps:[`F(x) = e<sup>${k}x</sup>/${k}`, `F(${b}) − F(0) = (e<sup>${k * b}</sup> − e<sup>0</sup>)/${k}`]}}; },
  area(){ const r = Math.random();
    if (r < 0.5){ const r1 = rnd(-3, 1), r2 = r1 + rnd(2, 5), k = pick([1, 2, 3]), f = sumS([[Fq(-k), 'x^2'], [Fq(k * (r1 + r2)), 'x'], [Fq(-k * r1 * r2), '']]);
      const val = Fq(k * (r2 - r1) ** 3, 6);
      return {q:`Find the area enclosed by y = ${pp(f)} and the x-axis.`, tpl:T.def, p:{f, lo:r1, hi:r2, exact:qs(val), find:'the area (square units)', steps:[`y = ${k === 1 ? '' : k}(x − ${r1})(${r2} − x)`.replace('− -', '+ ') + ` cuts the x-axis at x = ${r1} and x = ${r2}; y ≥ 0 between them`, `Area = ∫<sub>${r1}</sub><sup>${r2}</sup> y dx; F(x) = ${pp(sumS([[Fq(-k, 3), 'x^3'], [Fq(k * (r1 + r2), 2), 'x^2'], [Fq(-k * r1 * r2), 'x']]))}`, `F(${r2}) − F(${r1}) = ${qs(val)} (shortcut: k(β − α)³/6)`]}}; }
    const c = rnd(1, 6), m = pick([1, 2, 3]), a = rnd(0, 2), b = a + rnd(1, 3), f = sumS([[Fq(m), 'x^2'], [Fq(c), '']]), val = qadd(Fq(m * (b ** 3 - a ** 3), 3), Fq(c * (b - a)));
    return {q:`Find the area under y = ${pp(f)} from x = ${a} to x = ${b}.`, tpl:T.def, p:{f, lo:a, hi:b, exact:qs(val), find:'the area (square units)', steps:[`y > 0 everywhere, so area = ∫<sub>${a}</sub><sup>${b}</sup>(${pp(f)}) dx`, `F(x) = ${pp(sumS([[Fq(m, 3), 'x^3'], [Fq(c), 'x']]))}`, `F(${b}) − F(${a}) = ${qs(val)}`]}}; },
  econ(){ const r = Math.random();
    if (r < 0.3){ const isC = Math.random() < 0.5, c0 = rnd(2, 40), c1 = rnd(-4, 6), c2 = pick([1, 2, 3, 0]), K = isC ? rnd(5, 50) * 100 : 0, mf = sumS([[Fq(c0), ''], [Fq(c1), 'x'], [Fq(3 * c2), 'x^2']]);
      const F = sumS([[Fq(c0), 'x'], [Fq(c1, 2), 'x^2'], [Fq(c2), 'x^3'], [Fq(K), '']]), lhs = isC ? 'C(x)' : 'R(x)';
      return {q:isC ? `MC = ${pp(mf)} and the fixed cost is ₹${K}. Find the total cost function C(x).` : `MR = ${pp(mf)}. Find the total revenue function R(x) (R(0) = 0).`, tpl:T.fn,
        p:{lhs, F, mf, x0:0, y0:K, given:[`${isC ? 'MC' : 'MR'} = ${pp(mf)}`, isC ? `C(0) = ${K}` : 'R(0) = 0'], steps:[`${lhs} = ∫${isC ? 'MC' : 'MR'} dx = ${pp(sumS([[Fq(c0), 'x'], [Fq(c1, 2), 'x^2'], [Fq(c2), 'x^3']]))} + K`, `${lhs.replace('x', '0')} = ${K} ⇒ K = ${K}`]}}; }
    if (r < 0.55){ const x0 = rnd(2, 6), d1 = rnd(0, 4), d2 = pick([0, 1, 1, 2]), p0 = rnd(2, 20), d0 = p0 + d1 * x0 + d2 * x0 * x0, D = sumS([[Fq(d0), ''], [Fq(-d1), 'x'], [Fq(-d2), 'x^2']]);
      if (d1 === 0 && d2 === 0) return GEN.econ();
      const intD = qadd(Fq(d0 * x0), qadd(Fq(-d1 * x0 * x0, 2), Fq(-d2 * x0 ** 3, 3))), cs = qadd(intD, Fq(-p0 * x0));
      return {q:`Demand p = ${pp(D)}; the market price is ₹${p0}. Find the consumers' surplus.`, tpl:T.def, p:{kind:'cs', dd:[d0, d1, d2], x0, p0, exact:qs(cs), given:[`demand p = ${pp(D)}`, `p₀ = ${p0}`], find:'CS', steps:[`${p0} = ${pp(D)} ⇒ x₀ = ${x0} (the positive root)`, `∫<sub>0</sub><sup>${x0}</sup>(${pp(D)}) dx = ${qs(intD)}; p₀x₀ = ${p0 * x0}`, `CS = ${qs(intD)} − ${p0 * x0} = ${qs(cs)}`]}}; }
    if (r < 0.8){ const x0 = rnd(1, 6), s1 = rnd(0, 5), s2 = pick([0, 1, 1, 3]), s0 = rnd(1, 15), p0 = s0 + s1 * x0 + s2 * x0 * x0, S = sumS([[Fq(s2), 'x^2'], [Fq(s1), 'x'], [Fq(s0), '']]);
      if (s1 === 0 && s2 === 0) return GEN.econ();
      const intS = qadd(Fq(s0 * x0), qadd(Fq(s1 * x0 * x0, 2), Fq(s2 * x0 ** 3, 3))), ps = qadd(Fq(p0 * x0), qmul(Fq(-1), intS));
      return {q:`Supply p = ${pp(S)}; the market price is ₹${p0}. Find the producers' surplus.`, tpl:T.def, p:{kind:'ps', ss:[s0, s1, s2], x0, p0, exact:qs(ps), given:[`supply p = ${pp(S)}`, `p₀ = ${p0}`], find:'PS', steps:[`${p0} = ${pp(S)} ⇒ x₀ = ${x0}`, `p₀x₀ = ${p0 * x0}; ∫<sub>0</sub><sup>${x0}</sup>(${pp(S)}) dx = ${qs(intS)}`, `PS = ${p0 * x0} − ${qs(intS)} = ${qs(ps)}`]}}; }
    const x0 = rnd(2, 10) * 5, b = pick([Fq(1, 5), Fq(1, 10), Fq(2, 5), Fq(1)]), d = pick([Fq(1, 5), Fq(1, 10), Fq(1, 2)]), c = rnd(2, 20), p0 = qadd(Fq(c), qmul(d, Fq(x0))), a = qadd(p0, qmul(b, Fq(x0))), ask = pick(['CS', 'PS']);
    const val = ask === 'CS' ? qmul(qmul(b, Fq(x0 * x0)), Fq(1, 2)) : qmul(qmul(d, Fq(x0 * x0)), Fq(1, 2)), Dd = sumS([[a, ''], [qmul(Fq(-1), b), 'x']]), Ss = sumS([[Fq(c), ''], [d, 'x']]);
    return {q:`Demand p = ${pp(Dd)}, supply p = ${pp(Ss)}. Find the ${ask === 'CS' ? "consumers'" : "producers'"} surplus at equilibrium.`, tpl:T.def, p:{kind:'eq', a:qv(a), b:qv(b), c, d:qv(d), ask, exact:qs(val), given:[`demand p = ${pp(Dd)}`, `supply p = ${pp(Ss)}`], find:ask,
      steps:[`Equate: ${pp(Dd)} = ${pp(Ss)} ⇒ x₀ = ${x0}, p₀ = ${qs(p0)}`, ask === 'CS' ? `CS = ∫<sub>0</sub><sup>${x0}</sup>(${pp(Dd)}) dx − p₀x₀ (a triangle: ½ × ${x0} × (${qs(a)} − ${qs(p0)}))` : `PS = p₀x₀ − ∫<sub>0</sub><sup>${x0}</sup>(${pp(Ss)}) dx (a triangle: ½ × ${x0} × (${qs(p0)} − ${c}))`, `= ${qs(val)}`]}}; },
  prop(){ const r = Math.random();
    if (r < 0.3){ const [g, gd] = pick([['sqrt(x)', '√'], ['x^(1/3)', '∛'], ['x^5', '( )⁵'], ['sqrt(x+1)', '√( + 1)']]), a = rnd(0, 3), b = a + 2 * rnd(1, 3), s = a + b, gs = g.replace(/x/g, `(${s}-x)`), f = `${g}/(${g} + ${gs})`;
      return {q:`Evaluate ${I(f, a, b)}.`, tpl:T.def, p:{f, lo:a, hi:b, exact:qs(Fq(b - a, 2)), steps:[`P4 (a + b = ${s}): replace x by ${s} − x ⇒ I = ∫${pp(`${gs}/(${gs} + ${g})`)} dx`, `Add the two forms: 2I = ∫<sub>${a}</sub><sup>${b}</sup>1 dx = ${b - a}`, `I = ${qs(Fq(b - a, 2))}`]}}; }
    if (r < 0.6){ const a = rnd(1, 3), c3 = pick(NZ), c1 = pick(NZ), c2 = pick([0, 1, 2, 3, -1]), c0 = pick([0, 1, 2, 4]), f = sumS([[Fq(c3), 'x^3'], [Fq(c2), 'x^2'], [Fq(c1), 'x'], [Fq(c0), '']]);
      const val = qmul(Fq(2), qadd(Fq(c2 * a ** 3, 3), Fq(c0 * a)));
      return {q:`Evaluate ${I(f, -a, a)} using odd and even parts.`, tpl:T.def, p:{f, lo:-a, hi:a, exact:qs(val), steps:[`Odd part ${pp(sumS([[Fq(c3), 'x^3'], [Fq(c1), 'x']]))} ⇒ ∫<sub>−${a}</sub><sup>${a}</sup> = 0 (P8)`, `Even part ${pp(sumS([[Fq(c2), 'x^2'], [Fq(c0), '']]))} ⇒ 2∫<sub>0</sub><sup>${a}</sup>(…) dx`, `2 × ${qs(qadd(Fq(c2 * a ** 3, 3), Fq(c0 * a)))} = ${qs(val)}`]}}; }
    if (r < 0.85){ const b = rnd(2, 8), k = rnd(1, b - 1), f = `abs(x-${k})`, val = Fq(k * k + (b - k) ** 2, 2);
      return {q:`Evaluate ${I(f, 0, b)}.`, tpl:T.def, p:{f, lo:0, hi:b, exact:qs(val), steps:[`|x − ${k}| changes form at x = ${k}: split there (P3)`, `∫<sub>0</sub><sup>${k}</sup>(${k} − x) dx = ${qs(Fq(k * k, 2))}; ∫<sub>${k}</sub><sup>${b}</sup>(x − ${k}) dx = ${qs(Fq((b - k) ** 2, 2))}`, `Total = ${qs(val)}`]}}; }
    const n = rnd(2, 6);
    return {q:`Evaluate ∫<sub>0</sub><sup>${n}</sup>[x] dx ([x] = greatest integer ≤ x).`, tpl:T.def, p:{f:'floor(x)', lo:0, hi:n, exact:String(n * (n - 1) / 2), given:['f(x) = [x]', `from 0 to ${n}`], steps:['[x] = k on [k, k + 1): a staircase', `Sum of the steps: 0 + 1 + … + ${n - 1}`, `= ${n}(${n - 1})/2 = ${n * (n - 1) / 2}`]}}; },
};
function genEx(topic){ const g = GEN[topic](); if (g.p.steps) g.p.steps = g.p.steps.map(t => negS(t)); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'∫x<sup>n</sup> dx = x<sup>n+1</sup>/(n + 1) + C holds for:', opts:['all n except −1', 'all n', 'positive n only', 'whole numbers only'], a:0, why:'For n = −1 the formula divides by 0; ∫(1/x) dx = log|x| + C instead.'},
 {q:'∫(1/x) dx =', opts:['log|x| + C', '−1/x² + C', 'x<sup>0</sup>/0 + C', '1/x + C'], a:0, why:'d/dx log|x| = 1/x for x > 0 and for x &lt; 0.'},
 {q:'∫a<sup>x</sup> dx =', opts:['a<sup>x</sup>/log a + C', 'a<sup>x</sup> log a + C', 'a<sup>x+1</sup>/(x + 1) + C', 'x a<sup>x−1</sup> + C'], a:0, why:'d/dx a<sup>x</sup> = a<sup>x</sup> log a, so divide by log a.'},
 {q:'If ∫f(x) dx = F(x) + C, then ∫f(ax + b) dx =', opts:['(1/a)F(ax + b) + C', 'aF(ax + b) + C', 'F(ax + b) + C', 'F(x)/a + b'], a:0, why:'Put t = ax + b: dx = dt/a.'},
 {q:'∫e<sup>4−5x</sup> dx =', opts:['−e<sup>4−5x</sup>/5 + C', 'e<sup>4−5x</sup>/5 + C', '−5e<sup>4−5x</sup> + C', 'e<sup>4−5x</sup> + C'], a:0, why:'Divide by the coefficient of x, −5.'},
 {q:'Geometrically, ∫2x dx = x² + C is:', opts:['a family of parabolas shifted up and down', 'one parabola', 'a family of straight lines', 'the area under y = 2x'], a:0, why:'Each value of C gives one curve; they are vertical shifts of each other.'},
 {q:'∫f′(x)/f(x) dx =', opts:['log|f(x)| + C', 'f(x)²/2 + C', '1/f(x) + C', 'f′(x) log f(x) + C'], a:0, why:'Put t = f(x), dt = f′(x) dx: ∫dt/t.'},
 {q:'For ∫x√(x + 2) dx the best substitution is:', opts:['t = x + 2', 't = x', 't = √x', 'by parts with u = √(x + 2)'], a:0, why:'Then x = t − 2 and the integrand becomes (t − 2)√t.'},
 {q:'∫dx/√(x² + a²) =', opts:['log|x + √(x² + a²)| + C', '(1/2a) log|(x − a)/(x + a)| + C', '√(x² + a²) + C', 'log|x² + a²| + C'], a:0, why:'A standard result from the book\'s table.'},
 {q:'x² + 4x + 5 written as a completed square is:', opts:['(x + 2)² + 1', '(x + 4)² − 11', '(x + 2)² + 5', '(x − 2)² + 1'], a:0, why:'x² + 4x + 4 + 1.'},
 {q:'(x + 1)(x + 2)/[(x + 3)(x + 4)] is:', opts:['improper — divide first', 'proper', 'not rational', 'a polynomial'], a:0, why:'Degree of top = degree of bottom = 2.'},
 {q:'The partial fractions of (px + q)/(x + a)² have the form:', opts:['A/(x + a) + B/(x + a)²', 'A/(x + a) + B/(x + a)', 'A/(x + a)²', '(Ax + B)/(x + a)'], a:0, why:'A repeated factor needs one term for each power.'},
 {q:'1/[(x − 1)(x + 3)] = A/(x − 1) + B/(x + 3). A =', opts:['¼', '−¼', '1', '⅓'], a:0, why:'Cover-up: put x = 1 in 1/(x + 3).'},
 {q:'ILATE is used to choose:', opts:['the first function u in integration by parts', 'the substitution', 'the partial fractions', 'the limits'], a:0, why:'Inverse trig, Log, Algebraic, Trig, Exponential — earlier letter = first function.'},
 {q:'∫x e<sup>x</sup> dx =', opts:['e<sup>x</sup>(x − 1) + C', 'x²e<sup>x</sup>/2 + C', 'xe<sup>x</sup> + C', 'e<sup>x</sup>(x + 1) + C'], a:0, why:'xe<sup>x</sup> − ∫e<sup>x</sup> dx.'},
 {q:'∫log x dx =', opts:['x log x − x + C', '1/x + C', '(log x)²/2 + C', 'x log x + C'], a:0, why:'By parts with log x first and 1 second.'},
 {q:'∫e<sup>x</sup>[f(x) + f′(x)] dx =', opts:['e<sup>x</sup>f(x) + C', 'e<sup>x</sup>f′(x) + C', 'e<sup>x</sup>[f(x) − f′(x)] + C', 'f(x) + C'], a:0, why:'Differentiate e<sup>x</sup>f(x) by the product rule.'},
 {q:'∫e<sup>x</sup>(x² + 2x) dx =', opts:['x²e<sup>x</sup> + C', '(x² + 2x)e<sup>x</sup> + C', '2xe<sup>x</sup> + C', 'x³e<sup>x</sup>/3 + C'], a:0, why:'f = x², f′ = 2x.'},
 {type:'Assertion–Reason', q:'<b>A:</b> ∫x² log x dx = (x³/3) log x − x³/9 + C. <b>R:</b> In ILATE, L comes before A, so log x is the first function.', opts:AR, a:0, why:'(x³/3)log x − ∫(x²/3) dx. (The book key prints − x³/6, a slip.)'},
 {q:'∫<sub>0</sub><sup>3</sup>x³ dx =', opts:['81/4', '27/4', '81/3', '9'], a:0, why:'x⁴/4 from 0 to 3.'},
 {q:'Second fundamental theorem: ∫<sub>a</sub><sup>b</sup>f(x) dx =', opts:['F(b) − F(a)', 'F(a) − F(b)', 'F(b) + F(a)', 'f(b) − f(a)'], a:0, why:'F is any antiderivative; the constant cancels.'},
 {type:'Assertion–Reason', q:'<b>A:</b> In a definite integral we need not add C. <b>R:</b> (F(b) + C) − (F(a) + C) = F(b) − F(a).', opts:AR, a:0, why:'Any antiderivative gives the same value.'},
 {q:'∫<sub>−3</sub><sup>0</sup>x√(x + 4) dx = −94/15 is negative because:', opts:['the curve lies below the x-axis on [−3, 0]', 'the limits are wrong', 'areas are always negative', 'a substitution changes the sign'], a:0, why:'x &lt; 0 there, so the integrand is negative; the AREA would be +94/15.'},
 {q:'Area under y = 4x − x² from x = 0 to 4:', opts:['32/3', '16', '64/3', '8'], a:0, why:'2x² − x³/3 at 4 = 32 − 64/3.'},
 {q:'When you substitute in a definite integral you must:', opts:['change the limits to the new variable', 'keep the old limits', 'add C', 'differentiate the limits'], a:0, why:'Book method: new limits, no need to substitute back.'},
 {q:'Total cost C(x) from marginal cost MC:', opts:['C(x) = ∫MC dx, with K = the fixed cost', 'C(x) = d(MC)/dx', 'C(x) = MC × x', 'C(x) = MC/x'], a:0, why:'Integrate, then use C(0) = fixed cost to find K.'},
 {q:'MR = 80 + 20x + 3x² and R(2) = 240 give K =', opts:['32', '0', '240', '208'], a:0, why:'160 + 40 + 8 + K = 240.'},
 {q:'From R(x) the demand (price) function is:', opts:['p = R(x)/x', 'p = R′(x)', 'p = ∫R dx', 'p = x·R(x)'], a:0, why:'Revenue = price × quantity.'},
 {q:'Consumers\' surplus at price p₀ (quantity x₀) is:', opts:['∫<sub>0</sub><sup>x₀</sup>D(x) dx − p₀x₀', 'p₀x₀ − ∫<sub>0</sub><sup>x₀</sup>D(x) dx', '∫<sub>0</sub><sup>x₀</sup>S(x) dx', 'p₀x₀'], a:0, why:'Area under the demand curve and above the price line.'},
 {q:'Producers\' surplus is the area:', opts:['above the supply curve and below p = p₀', 'under the supply curve', 'under the demand curve', 'above the demand curve'], a:0, why:'PS = p₀x₀ − ∫<sub>0</sub><sup>x₀</sup>S(x) dx.'},
 {type:'Case study', q:'Demand p = 25 − x − x², p₀ = 19. Consumers\' surplus:', opts:['22/3', '38', '50', '7'], a:0, why:'x₀ = 2; ∫ = 50 − 2 − 8/3; minus 38.'},
 {type:'Case study', q:'Supply p = 3x² + 10, x₀ = 4. Producers\' surplus:', opts:['128', '104', '232', '64'], a:0, why:'p₀ = 58: 232 − (64 + 40).'},
 {q:'D = 100 − 6P, S = 28 + 3P. The equilibrium quantity is:', opts:['52', '8', '76', '128'], a:0, why:'P = 8, then D = 100 − 48.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Consumers\' surplus rises when the market price falls. <b>R:</b> A lower p₀ lowers the price line, so the area under the demand curve and above it grows.', opts:AR, a:0, why:'More buyers pay less than they were willing to.'},
 {q:'(Book extra) ∫<sub>−1</sub><sup>1</sup>log[(1 − x)/(1 + x)] dx =', opts:['0', '2', '1', 'log 2'], a:0, why:'Odd function on a symmetric interval (P8). Not in the 2026-27 exam.'},
 {q:'(Book extra) ∫<sub>1</sub><sup>5</sup>√x/(√x + √(6 − x)) dx =', opts:['2', '4', '1', '3'], a:0, why:'P4: 2I = 5 − 1. Not in the 2026-27 exam.'},
];

/* ---------- which-method trainer ---------- */
const WOPTS = ['Standard formula / expand first', 'Linear rule f(ax + b)', 'Substitution t = g(x)', 'Partial fractions', 'By parts (ILATE)', 'e^x[f + f′] rule', 'Definite: F(b) − F(a)', 'CS / PS / marginal → total'];
const WITEMS = [
 ['∫(x + 3)(x + 2) dx', 0, 'Multiply out, then the power rule.'], ['∫(x² + 1)/x² dx', 0, 'Split into 1 + x⁻².'], ['∫√(3x + 5) dx', 1, 'A standard function of a linear expression.'], ['∫e^(4 − 5x) dx', 1, 'e^u with u linear: divide by −5.'],
 ['∫2x√(x² + 1) dx', 2, '2x is the derivative of x² + 1.'], ['∫(2x − 3)/(x² − 3x − 18) dx', 2, 'The top is the derivative of the bottom: log|f|.'], ['∫1/[x(1 + log x)²] dx', 2, 't = 1 + log x, dt = dx/x.'],
 ['∫(x + 1)/[(x + 2)(x + 4)] dx', 3, 'Proper rational with linear factors.'], ['∫x/[(x − 1)²(x + 2)] dx', 3, 'Repeated factor: three partial fractions.'], ['∫x²/[(x − 1)(x − 2)] dx', 3, 'Improper: divide first, then partial fractions.'],
 ['∫x e^(2x) dx', 4, 'Product of A and E: x first.'], ['∫x² log x dx', 4, 'L before A: log x first.'], ['∫e^x (log x + 1/x) dx', 5, 'f = log x, f′ = 1/x.'], ['∫e^x (x − 1)/x² dx', 5, 'f = 1/x, f′ = −1/x².'],
 ['∫₀³ x³ dx', 6, 'Antiderivative, then F(3) − F(0).'], ['Area under y = x² from x = 1 to 3', 6, 'Area = a definite integral when y ≥ 0.'], ['Demand p = 25 − x², p₀ = 9: the gain to buyers', 7, 'Consumers\' surplus.'], ['MC = 17 + 200/(x + 1), fixed cost ₹2000', 7, 'Integrate MC, K = fixed cost.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];


/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const tIn = (id, v, w = 90) => `<input type="text" id="${id}" value="${v}" style="width:${w}px" autocomplete="off">`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const tval = (id, d = 0) => { const v = parseAns($('#' + id).value); return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
const qf = x => { const f = toFrac(x, 100000); return f ? Fq(f.n, f.d) : [x, 1]; };
const xp = k => k === 0 ? '' : k === 1 ? 'x' : `x^${k}`;
// polynomial from coefficients cs[k] (k = power) → ASCII, highest power first
const polyA = cs => sumS(cs.map((c, k) => [qf(c), xp(k)]).reverse());
const polyF = cs => x => cs.reduce((s, c, k) => s + c * x ** k, 0);
const ints = cs => [0, ...cs.map((c, k) => c / (k + 1))];          // ∫ term by term (no constant)
const co = a => a === 1 ? '' : a === -1 ? '−' : fr(a);
const linH = (a, b) => `${co(a)}x${b ? (b < 0 ? ' − ' : ' + ') + fr(Math.abs(b)) : ''}`;
const posRoot = (a, b, c) => { if (Math.abs(a) < 1e-12) return Math.abs(b) < 1e-12 ? NaN : -c / b;
  const d = b * b - 4 * a * c; if (d < 0) return NaN; const r = [(-b + Math.sqrt(d)) / (2 * a), (-b - Math.sqrt(d)) / (2 * a)].filter(x => x > 1e-9); return r.length ? Math.min(...r) : NaN; };

/* ----- SVG plot (fills, Riemann rectangles, curves, lines, points), clipped to the frame ----- */
let PID = 0;
function plotSVG(o){
  const W = o.w || Math.max(300, Math.min(760, ($('#main') ? $('#main').clientWidth : 760) - 60)), H = o.h || 300, L = 46, R = 14, Tp = 12, B = 28, id = 'pc' + (++PID);
  const x0 = o.x0, x1 = o.x1; let y0 = o.y0, y1 = o.y1;
  if (y0 == null || y1 == null){ let lo = 0, hi = 0;
    (o.fns || []).forEach(s => { for (let i = 0; i <= 200; i++){ const y = s.f(x0 + (x1 - x0) * i / 200); if (isFinite(y) && Math.abs(y) < 1e6){ lo = Math.min(lo, y); hi = Math.max(hi, y); } } });
    (o.points || []).concat(o.hlines || []).forEach(p => { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); });
    const pad = (hi - lo || 1) * 0.08; if (y0 == null) y0 = lo - pad; if (y1 == null) y1 = hi + pad; }
  if (!(y1 - y0 > 1e-9)) y1 = y0 + 1;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - B - Tp), cl = v => Math.max(y0 - 2 * (y1 - y0), Math.min(y1 + 2 * (y1 - y0), v));
  let g = `<defs><clipPath id="${id}"><rect x="${L}" y="${Tp}" width="${W - L - R}" height="${H - B - Tp}"/></clipPath></defs>`;
  niceTicks(y0, y1, 5).forEach(t => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 5}" y="${Y(t) + 4}" text-anchor="end">${fmt(t, 2)}</text>`);
  niceTicks(x0, x1, Math.max(4, Math.min(10, Math.round(W / 75)))).forEach(t => g += `<line class="gridl" x1="${X(t)}" x2="${X(t)}" y1="${Tp}" y2="${H - B}"/><text x="${X(t)}" y="${H - B + 16}" text-anchor="middle">${fmt(t, 2)}</text>`);
  const ax = y0 <= 0 && y1 >= 0 ? Y(0) : H - B, ay = x0 <= 0 && x1 >= 0 ? X(0) : L;
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${ax}" y2="${ax}"/><line class="axis" x1="${ay}" x2="${ay}" y1="${Tp}" y2="${H - B}"/>`;
  let c = '', lab = '';
  (o.fills || []).forEach(s => { const n = 160, a = Math.max(s.a, x0), b = Math.min(s.b, x1); if (!(b > a)) return; const top = [], bot = [];
    for (let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, t = s.f(x), u = s.g ? s.g(x) : 0; if (!isFinite(t) || !isFinite(u)) continue; top.push(`${X(x).toFixed(1)},${Y(cl(t)).toFixed(1)}`); bot.push(`${X(x).toFixed(1)},${Y(cl(u)).toFixed(1)}`); }
    c += `<polygon points="${top.concat(bot.reverse()).join(' ')}" style="fill:${s.color};opacity:${s.op || .3}"/>`; });
  (o.rects || []).forEach(r => { const ya = Y(cl(Math.max(r.h, 0))), yb = Y(cl(Math.min(r.h, 0))); c += `<rect x="${X(r.x).toFixed(1)}" y="${ya.toFixed(1)}" width="${Math.max(0.5, X(r.x + r.w) - X(r.x)).toFixed(1)}" height="${Math.max(0, yb - ya).toFixed(1)}" style="fill:${r.color};fill-opacity:.18;stroke:${r.color};stroke-width:1"/>`; });
  (o.fns || []).forEach(s => { let d = '', pen = false, prev = null; const n = s.n || 400;
    for (let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, y = s.f(x); if (!isFinite(y)){ pen = false; prev = null; continue; }
      if (prev != null && Math.abs(y - prev) > 3 * (y1 - y0)) pen = false; d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(cl(y)).toFixed(1)}`; pen = true; prev = y; }
    c += `<path d="${d}" fill="none" style="stroke:${s.color};stroke-width:${s.w || 2.2};opacity:${s.op || 1}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.label) lab += `<text x="${X(s.lx != null ? s.lx : x0 + (x1 - x0) * 0.82)}" y="${Math.max(Tp + 12, Math.min(H - B - 4, Y(s.f(s.lx != null ? s.lx : x0 + (x1 - x0) * 0.82)) - 8))}" text-anchor="middle" style="fill:${s.color};font-weight:600">${s.label}</text>`; });
  (o.hlines || []).forEach(h => { c += `<line x1="${X(h.a != null ? h.a : x0)}" x2="${X(h.b != null ? h.b : x1)}" y1="${Y(h.y)}" y2="${Y(h.y)}" style="stroke:${h.color};stroke-width:1.6" stroke-dasharray="${h.dash || '5 4'}"/>`;
    if (h.label) lab += `<text x="${W - R - 4}" y="${Y(h.y) - 5}" text-anchor="end" style="fill:${h.color};font-weight:600">${h.label}</text>`; });
  (o.vlines || []).forEach(v => { c += `<line x1="${X(v.x)}" x2="${X(v.x)}" y1="${Tp}" y2="${H - B}" style="stroke:${v.color};stroke-width:1.4" stroke-dasharray="4 4"/>`;
    if (v.label) lab += `<text x="${X(v.x) + 4}" y="${Tp + 12}" style="fill:${v.color}">${v.label}</text>`; });
  (o.texts || []).forEach(t => { if (t.x >= x0 && t.x <= x1 && t.y >= y0 && t.y <= y1) lab += `<text x="${X(t.x)}" y="${Y(t.y) + 5}" text-anchor="middle" style="fill:${t.color || 'var(--ink)'};font-weight:700">${t.t}</text>`; });
  (o.points || []).forEach(p => { if (p.y < y0 || p.y > y1) return; lab += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" style="fill:${p.color || 'var(--accent)'}"/>` + (p.label ? `<text x="${X(p.x) + 7}" y="${Y(p.y) - 7}" style="fill:${p.color || 'var(--accent)'};font-weight:600">${p.label}</text>` : ''); });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="${o.aria || 'graph'}">${g}<g clip-path="url(#${id})">${c}</g>${lab}</svg>`;
}

/* ----- start ----- */
RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 4 · Unit III Calculus · 15 marks (shared with Chapter 3)</div>
  <h2>Integration and its applications</h2>
  <p class="big-idea"><b>The big idea:</b> integration runs differentiation <b>backwards</b>. If F′(x) = f(x), then ∫f(x) dx = F(x) + C — a whole family of curves, one for each C. Three methods turn a hard integrand into standard ones: <b>substitution</b> (spot g(x) and g′(x) together), <b>partial fractions</b> (break a rational function into simple pieces) and <b>by parts</b> (a product: ILATE picks the first function). With limits, ∫<sub>a</sub><sup>b</sup>f(x) dx = F(b) − F(a) is the <b>area</b> under the curve — and in economics that area is total cost, total revenue, consumers' surplus and producers' surplus.</p>
  <div class="map">
   <button class="mapcard" data-go="anti"><span class="q">Antiderivatives</span><span class="t">The family of curves, finding C from a point, the standard integrals, and a checker for any answer.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="sub"><span class="q">Substitution</span><span class="t">The f(ax + b) rule, spotting g′(x) next to g(x), completing the square.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="pf"><span class="q">Partial fractions</span><span class="t">Distinct, repeated and three factors, improper fractions: cover-up working in exact fractions.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="parts"><span class="q">By parts</span><span class="t">ILATE, the D–I table for xⁿe<sup>kx</sup>, xⁿ log x, and the e<sup>x</sup>[f + f′] shortcut.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="area"><span class="q">Area under a curve</span><span class="t">Shade ∫<sub>a</sub><sup>b</sup>, move the limits, watch rectangles close in on the exact value.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="econ"><span class="q">Cost &amp; surplus</span><span class="t">Marginal → total cost / revenue; consumers' and producers' surplus on a demand–supply diagram.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">Properties P1–P8 of definite integrals — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} book examples and exercise questions + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right.</li><li>Take the quiz; read every reason, even for the ones you got right.</li>
  <li>Answer formats: indefinite integrals as an expression — <code>x^3/3 + 2x + C</code>, <code>log|x+1|</code> or <code>log(abs(x+1))</code>, <code>e^(2x)</code> or <code>e^2x</code>, <code>sqrt(x)</code> or <code>√x</code>, <code>(2x+3)^5/10</code>. Any correct antiderivative is accepted, with or without "+ C". Definite integrals and surpluses as a number or an exact form: <code>22/3</code>, <code>2log2</code>, <code>e^2 - 1</code>.</li></ol>
  <p class="note">2026-27 syllabus, Unit III (integration): integration as the reverse of differentiation, the family of curves, simple algebraic integrands by substitution, partial fractions and by parts, definite integrals as area, area under curves up to degree 2, total cost and revenue from marginals, consumers' and producers' surplus. No trigonometric integrands. Properties of definite integrals are in the book only ${NOT}.</p></section>`;

/* ----- antiderivatives ----- */
const FAM = [['2*x', 'x^2'], ['3*x^2', 'x^3'], ['2*x+3', 'x^2+3*x'], ['1/x', 'log(abs(x))'], ['e^x', 'e^x'], ['1/(2*sqrt(x))', 'sqrt(x)'], ['x^2-1', 'x^3/3-x']];
RD.anti = () => `
 <section class="panel"><h2>One integrand, a whole family of curves</h2>
  <p class="note">Every curve y = F(x) + C has the same slope f(x) at the same x — they are copies of one curve slid up and down. A point the curve must pass through fixes C.</p>
  <div class="ctrl"><label>f(x) <select id="faF">${FAM.map(([f], k) => `<option value="${k}">${pp(f)}</option>`).join('')}</select></label>
   <label>C <input type="range" id="faC" min="-5" max="5" step="0.5" value="0"> <b id="faCv">0</b></label>
   <label>through (${nIn('faX', 1, 60, 'step="0.5"')}, ${nIn('faY', 3, 60, 'step="0.5"')})</label><button class="btn small primary" id="faFit">Fit C to the point</button></div>
  <div id="faPlot"></div><div id="faOut"></div></section>
 <section class="panel"><h2>Standard integrals (learn these first)</h2>
  ${table(['f(x)', '∫f(x) dx', 'why'], [
   ['x<sup>n</sup> (n ≠ −1)', 'x<sup>n+1</sup>/(n + 1) + C', 'd/dx x<sup>n+1</sup> = (n + 1)x<sup>n</sup>'], ['k (constant)', 'kx + C', 'd/dx kx = k'], ['1/x', 'log|x| + C', 'the one power the rule above cannot do'],
   ['e<sup>x</sup>', 'e<sup>x</sup> + C', 'e<sup>x</sup> is its own derivative'], ['a<sup>x</sup>', 'a<sup>x</sup>/log a + C', 'd/dx a<sup>x</sup> = a<sup>x</sup> log a'], ['√x', '⅔x<sup>3/2</sup> + C', 'x<sup>1/2</sup> by the power rule'],
   ['1/(x² − a²)', '(1/2a) log|(x − a)/(x + a)| + C', 'partial fractions'], ['1/(a² − x²)', '(1/2a) log|(a + x)/(a − x)| + C', 'partial fractions'], ['1/√(x² + a²)', 'log|x + √(x² + a²)| + C', 'book table'], ['1/√(x² − a²)', 'log|x + √(x² − a²)| + C', 'book table']], {txt:true})}
  <p class="tip">Rules: ∫[f ± g] dx = ∫f dx ± ∫g dx · ∫k f dx = k∫f dx · if ∫f(x) dx = F(x) + C then ∫f(ax + b) dx = (1/a)F(ax + b) + C.</p></section>
 <section class="panel"><h2>Check any antiderivative</h2>
  <p class="note">Type an integrand and your answer. The lab differentiates your answer numerically at several points: if F′(x) = f(x) everywhere, your answer is right — whatever form it is written in.</p>
  <div class="ctrl"><label>f(x) = ${tIn('ckF', 'x*e^x', 150)}</label><label>your F(x) = ${tIn('ckG', 'x e^x - e^x + C', 190)}</label><button class="btn small primary" id="ckGo">Differentiate and compare</button></div><div id="ckOut"></div></section>`;
AD.anti = () => {
  const draw = () => { const k = +$('#faF').value, [fs, Fs] = FAM[k], f = fxParse(fs), Fx = fxParse(Fs), Cc = +$('#faC').value, px = val('faX', 1), py = val('faY', 3);
    $('#faCv').textContent = fmt(Cc, 1);
    const Fe = x => Fx({x}), fns = [];
    for (let c = -4; c <= 4; c += 2) if (c !== Cc) fns.push({f:x => Fe(x) + c, color:'var(--muted)', w:1.2, op:.55, dash:'4 4'});
    fns.push({f:x => Fe(x) + Cc, color:'var(--accent)', w:2.6, label:`C = ${fmt(Cc, 1)}`});
    const x0 = /sqrt|log/.test(Fs) ? (Fs.includes('sqrt') ? 0 : -4) : -3, x1 = 4, okP = isFinite(Fe(px)), slope = f({x:px});
    $('#faPlot').innerHTML = plotSVG({x0, x1, y0:-10, y1:12, fns, points:okP ? [{x:px, y:py, label:`(${fmt(px)}, ${fmt(py)})`, color:'var(--neg)'}] : [], aria:'family of antiderivative curves'});
    $('#faOut').innerHTML = steps([`∫${pp(fs)} dx = ${pp(Fs)} + C (check: d/dx[${pp(Fs)}] = ${pp(fs)})`, `Dashed curves: C = −4, −2, 0, 2, 4. Highlighted: C = ${fmt(Cc, 1)}`,
      okP ? `At x = ${fmt(px)} every curve has slope f(${fmt(px)}) = ${fmt(slope, 4)} — parallel tangents` : `x = ${fmt(px)} is outside the domain of F`,
      okP ? `Through (${fmt(px)}, ${fmt(py)}): ${fmt(py)} = F(${fmt(px)}) + C = ${fmt(Fe(px), 4)} + C ⇒ C = ${fmt(py - Fe(px), 4)}` : 'Choose a point inside the domain',
      okP ? `Particular curve: y = ${pp(Fs)} ${py - Fe(px) < 0 ? '−' : '+'} ${fmt(Math.abs(py - Fe(px)), 4)}` : '—']); };
  ['#faF', '#faC', '#faX', '#faY'].forEach(s => $(s).oninput = draw);
  $('#faFit').onclick = () => { const Fx = fxParse(FAM[+$('#faF').value][1]), c = val('faY', 3) - Fx({x:val('faX', 1)}); if (isFinite(c)){ $('#faC').value = Math.max(-5, Math.min(5, Math.round(c * 2) / 2)); } draw();
    if (isFinite(c) && Math.abs(c) > 5) $('#faOut').insertAdjacentHTML('beforeend', `<p class="trap">C = ${fmt(c, 4)} is beyond the slider (−5 … 5); the working above is still exact.</p>`); };
  draw();
  const ck = () => { const f = fxParse($('#ckF').value), G = fxParse(stripLHS($('#ckG').value));
    if (!f || !G){ $('#ckOut').innerHTML = `<p class="trap">Could not read ${!f ? 'f(x)' : 'your F(x)'}. Use x, numbers, + − * / ^, brackets, log, sqrt, e, |…|.</p>`; return; }
    const xs = [0.4, 0.9, 1.5, 2.2, 3.1, -0.7, -1.8], rows = []; let good = 0, used = 0;
    xs.forEach(x => { const fv = f({x}), dv = dnum(G, x); if (!isFinite(fv) || !isFinite(dv)) return; used++; const ok = Math.abs(fv - dv) <= 1e-4 * (1 + Math.abs(fv)); if (ok) good++; rows.push([fmt(x, 2), fmt(fv, 5), fmt(dv, 5), ok ? '✓' : '✗']); });
    $('#ckOut').innerHTML = table(['x', 'f(x)', 'F′(x) (numerical)', 'equal?'], rows) + (used < 3 ? '<p class="trap">Too few points where both are defined.</p>' : good === used ? `<p class="tip"><b>✓ F′(x) = f(x) at all ${used} points</b>: your F is an antiderivative. Add "+ C" in the exam.</p>` : `<p class="trap"><b>✗ F′(x) ≠ f(x)</b> at ${used - good} of ${used} points. Differentiate your answer by hand to find the slip.</p>`); };
  $('#ckGo').onclick = ck; ck();
};

/* ----- substitution ----- */
const GPRE = [['x^2+1', '2x', x => x * x + 1, x => 2 * x], ['x^3-3x', '3x² − 3', x => x ** 3 - 3 * x, x => 3 * x * x - 3], ['1+log x', '1/x', x => 1 + Math.log(x), x => 1 / x], ['e^x+1', 'e<sup>x</sup>', x => Math.exp(x) + 1, x => Math.exp(x)], ['x^2+4x+5', '2x + 4', x => x * x + 4 * x + 5, x => 2 * x + 4], ['log x', '1/x', x => Math.log(x), x => 1 / x], ['x^4+2', '4x³', x => x ** 4 + 2, x => 4 * x ** 3]];
RD.sub = () => `
 <section class="panel"><h2>The linear rule: ∫f(ax + b) dx = (1/a) F(ax + b) + C</h2>
  <p class="note">Put t = ax + b: dt = a dx, so dx = dt/a. Integrate in t as usual, then divide by a. Forgetting the 1/a is the most common slip (the book itself makes it twice).</p>
  <div class="ctrl"><label>f <select id="lrG"><option value="pow">(ax + b)ⁿ</option><option value="inv">1/(ax + b)</option><option value="exp">e^(ax + b)</option><option value="ax">k^(ax + b)</option></select></label>
   <label>a ${tIn('lrA', '2', 60)}</label><label>b ${tIn('lrB', '3', 60)}</label><label>n ${tIn('lrN', '4', 60)}</label><label>k ${tIn('lrK', '2', 60)}</label></div><div id="lrOut"></div></section>
 <section class="panel"><h2>Spot g′(x) next to g(x)</h2>
  <p class="note">If the integrand contains a function g(x) <b>and</b> (a multiple of) its derivative g′(x), put t = g(x), dt = g′(x) dx — the x's disappear.</p>
  <div class="ctrl"><label>g(x) <select id="spG">${GPRE.map((g, k) => `<option value="${k}">${pp(g[0])}</option>`).join('')}</select></label>
   <label>form <select id="spF"><option value="log">m·g′/g</option><option value="pow">m·gⁿ·g′</option><option value="sqrt">m·g′/√g</option><option value="exp">m·e^g·g′</option></select></label>
   <label>m ${tIn('spM', '1', 55)}</label><label>n ${tIn('spN', '3', 55)}</label></div><div id="spOut"></div></section>
 <section class="panel"><h2>Complete the square, then use a standard form</h2>
  <p class="note">x² + px + q = (x + p/2)² + (q − p²/4). Call X = x + p/2; the sign of q − p²/4 decides which standard integral you need.</p>
  <div class="ctrl"><label>p ${tIn('csP', '4', 55)}</label><label>q ${tIn('csQ', '5', 55)}</label><label>integrand <select id="csF"><option value="s">1/√(x² + px + q)</option><option value="r">1/(x² + px + q)</option></select></label></div><div id="csOut"></div></section>`;
AD.sub = () => {
  const lr = () => { const g = $('#lrG').value, a = tval('lrA', 2), b = tval('lrB', 3), n = tval('lrN', 4), k = tval('lrK', 2), L = `(${linH(a, b)})`;
    if (!a){ $('#lrOut').innerHTML = '<p class="trap">a must not be 0 (then ax + b is a constant).</p>'; return; }
    let f, Fh, Fv, st;
    if (g === 'pow' && n !== -1){ f = x => (a * x + b) ** n; Fv = x => (a * x + b) ** (n + 1) / (a * (n + 1));
      st = [`∫${L}<sup>${fr(n)}</sup> dx: put t = ${linH(a, b)} ⇒ dt = ${fr(a)} dx ⇒ dx = dt/${fr(a)}`, `= (1/${fr(a)})∫t<sup>${fr(n)}</sup> dt = (1/${fr(a)}) × t<sup>${fr(n + 1)}</sup>/${fr(n + 1)}`]; Fh = `${L}<sup>${fr(n + 1)}</sup>/${fr(a * (n + 1))}`; }
    else if (g === 'pow' || g === 'inv'){ f = x => 1 / (a * x + b); Fv = x => Math.log(Math.abs(a * x + b)) / a;
      st = [`∫1/${L} dx: put t = ${linH(a, b)} ⇒ dx = dt/${fr(a)}`, `= (1/${fr(a)})∫dt/t = (1/${fr(a)}) log|t|`]; Fh = `(1/${fr(a)}) log|${linH(a, b)}|`; }
    else if (g === 'exp'){ f = x => Math.exp(a * x + b); Fv = x => Math.exp(a * x + b) / a;
      st = [`∫e<sup>${linH(a, b)}</sup> dx: put t = ${linH(a, b)} ⇒ dx = dt/${fr(a)}`, `= (1/${fr(a)})∫e<sup>t</sup> dt = e<sup>t</sup>/${fr(a)}`]; Fh = `e<sup>${linH(a, b)}</sup>/${fr(a)}`; }
    else { if (!(k > 0) || k === 1){ $('#lrOut').innerHTML = '<p class="trap">k must be positive and not 1.</p>'; return; }
      f = x => k ** (a * x + b); Fv = x => k ** (a * x + b) / (a * Math.log(k));
      st = [`∫${fr(k)}<sup>${linH(a, b)}</sup> dx: put t = ${linH(a, b)} ⇒ dx = dt/${fr(a)}`, `= (1/${fr(a)})∫${fr(k)}<sup>t</sup> dt = ${fr(k)}<sup>t</sup>/(${fr(a)} log ${fr(k)})`]; Fh = `${fr(k)}<sup>${linH(a, b)}</sup>/(${fr(a)} log ${fr(k)})`; }
    const xt = [0.37, 1.21, 2.6, -0.4].find(x => isFinite(f(x)) && isFinite(Fv(x + 1e-5)) && isFinite(Fv(x - 1e-5)) && Math.abs(f(x)) < 1e8);
    const chk = xt != null ? `Check at x = ${xt}: F′(x) ≈ ${fmt((Fv(xt + 1e-5) - Fv(xt - 1e-5)) / 2e-5, 5)} and f(x) = ${fmt(f(xt), 5)} ✓` : 'Check: differentiate the answer — the chain rule gives back the factor a.';
    $('#lrOut').innerHTML = steps(st.concat([`Put t = ${linH(a, b)} back`, chk, `Answer: <b>${Fh} + C</b>`])); };
  ['#lrG', '#lrA', '#lrB', '#lrN', '#lrK'].forEach(s => $(s).oninput = lr); lr();
  const sp = () => { const [g, gp] = GPRE[+$('#spG').value], fm = $('#spF').value, m = tval('spM', 1), n = tval('spN', 3), G = pp(g), M = m === 1 ? '' : fr(m);
    let integ, res, st2;
    if (fm === 'log'){ integ = `${M}(${gp})/(${G})`; st2 = `${M}∫dt/t = ${M} log|t|`; res = `${M} log|${G}|`; }
    else if (fm === 'pow'){ if (n === -1){ $('#spOut').innerHTML = '<p class="trap">n = −1 is the g′/g form: choose that instead.</p>'; return; }
      integ = `${M}(${G})<sup>${fr(n)}</sup>(${gp})`; st2 = `${M}∫t<sup>${fr(n)}</sup> dt = ${M} t<sup>${fr(n + 1)}</sup>/${fr(n + 1)}`; res = `${fr(m / (n + 1))}(${G})<sup>${fr(n + 1)}</sup>`; }
    else if (fm === 'sqrt'){ integ = `${M}(${gp})/√(${G})`; st2 = `${M}∫t<sup>−1/2</sup> dt = ${M} × 2t<sup>1/2</sup>`; res = `${fr(2 * m)}√(${G})`; }
    else { integ = `${M}e<sup>${G}</sup>(${gp})`; st2 = `${M}∫e<sup>t</sup> dt = ${M} e<sup>t</sup>`; res = `${M}e<sup>${G}</sup>`; }
    $('#spOut').innerHTML = `<p style="font-size:17px">∫ ${integ} dx</p>` + steps([`Let t = ${G} ⇒ dt = (${gp}) dx`, `The integrand becomes ${st2.split('=')[0]}`, `${st2}`, `Put t = ${G} back`, `Answer: <b>${res.trim()} + C</b>`]); };
  ['#spG', '#spF', '#spM', '#spN'].forEach(s => $(s).oninput = sp); sp();
  const cs = () => { const p = tval('csP', 4), q = tval('csQ', 5), fm = $('#csF').value, h = p / 2, k = q - h * h, Xh = linH(1, h), Q = pp(polyA([q, p, 1])), ak = Math.sqrt(Math.abs(k));
    const rat = !!toFrac(ak, 1000), aH = rat ? fr(ak) : `√${fr(Math.abs(k))}`;
    const st = [`x² ${p < 0 ? '−' : '+'} ${fr(Math.abs(p))}x: half of ${fr(p)} is ${fr(h)}; (${Xh})² = x² ${p < 0 ? '−' : '+'} ${fr(Math.abs(p))}x + ${fr(h * h)}`, `${Q} = (${Xh})² ${k < 0 ? '−' : '+'} ${fr(Math.abs(k))}${k ? ` = X² ${k < 0 ? '−' : '+'} ${aH}² with X = ${Xh}, a = ${aH}` : ` = X² with X = ${Xh}`}`];
    let ans;
    if (fm === 's'){ if (k === 0){ st.push(`√(X²) = |X|, so ∫dX/|X| = log|X| (for X > 0)`); ans = `log|${Xh}|`; }
      else { st.push(`Standard form ∫dX/√(X² ${k < 0 ? '−' : '+'} a²) = log|X + √(X² ${k < 0 ? '−' : '+'} a²)|`); ans = `log|${Xh} + √(${Q})|`; } }
    else { if (k < 0){ st.push(`Standard form ∫dX/(X² − a²) = (1/2a) log|(X − a)/(X + a)| with a = ${aH}`); ans = rat ? `(1/${fr(2 * ak)}) log|(${linH(1, h - ak)})/(${linH(1, h + ak)})|` : `(1/(2${aH})) log|(${Xh} − ${aH})/(${Xh} + ${aH})|`; }
      else if (k === 0){ st.push('∫dX/X² = −1/X'); ans = `−1/(${Xh})`; }
      else { $('#csOut').innerHTML = steps(st.concat([`X² + a² in the denominator (no square root) needs tan<sup>−1</sup>: ∫dX/(X² + a²) = (1/a) tan<sup>−1</sup>(X/a). That is a trigonometric result — not in this book's table and not in the 2026-27 syllabus. Try the √ form or a q with q &lt; p²/4.`]), false); return; } }
    $('#csOut').innerHTML = steps(st.concat([`Answer: <b>${ans} + C</b>`])); };
  ['#csP', '#csQ', '#csF'].forEach(s => $(s).oninput = cs); cs();
};

/* ----- partial fractions ----- */
const pfT = (q, r, k = 1, first) => { if (!q[0]) return ''; const neg = q[0] < 0, den = `${q[1] === 1 ? '' : q[1]}(${linD(r)})${k > 1 ? '<sup>' + k + '</sup>' : ''}`; return `${neg ? (first ? '−' : ' − ') : first ? '' : ' + '}${F(Math.abs(q[0]), den)}`; };
const negS = t => String(t).replace(/(^|[\s(=:×\[])-(\d)/g, '$1−$2');
RD.pf = () => `
 <section class="panel"><h2>Partial fractions with the cover-up rule</h2>
  <p class="note">A proper rational function (degree of top &lt; degree of bottom) with linear factors breaks into simple pieces: one A/(x − r) for each distinct factor, A/(x − r) + B/(x − r)² for a repeated one. Improper? Divide first. Each piece integrates to a log (or −B/(x − r)).</p>
  <div class="ctrl"><label>case <select id="pfK"><option value="two">(px + q)/[(x − r₁)(x − r₂)]</option><option value="rep">(px + q)/(x − r)²</option><option value="three">k/[(x − r₁)(x − r₂)(x − r₃)]</option><option value="imp">(x² + px + q)/[(x − r₁)(x − r₂)]</option></select></label></div>
  <div class="ctrl"><label class="pfp">p ${nIn('pfP', 1, 60)}</label><label class="pfq">q ${nIn('pfQ', 1, 60)}</label><label class="pfk">k ${nIn('pfKk', 1, 60)}</label><label>r₁ ${nIn('pfR1', -2, 60)}</label><label class="pfr2">r₂ ${nIn('pfR2', -4, 60)}</label><label class="pfr3">r₃ ${nIn('pfR3', 1, 60)}</label></div>
  <div id="pfOut"></div></section>
 <section class="panel"><h3>Which form? (the book's table)</h3>
  ${table(['Rational function', 'Partial fractions'], [['(px + q)/[(x − a)(x − b)], a ≠ b', 'A/(x − a) + B/(x − b)'], ['(px + q)/(x − a)²', 'A/(x − a) + B/(x − a)²'], ['(px² + qx + r)/[(x − a)(x − b)(x − c)]', 'A/(x − a) + B/(x − b) + C/(x − c)'], ['(px² + qx + r)/[(x − a)²(x − b)]', 'A/(x − a) + B/(x − a)² + C/(x − b)'], ['degree of top ≥ degree of bottom', 'divide first: quotient + proper remainder']], {txt:true})}</section>`;
AD.pf = () => {
  const show = () => { const k = $('#pfK').value; $('.pfp').hidden = $('.pfq').hidden = k === 'three'; $('.pfk').hidden = k !== 'three'; $('.pfr2').hidden = k === 'rep'; $('.pfr3').hidden = k !== 'three'; };
  const run = () => { show(); const k = $('#pfK').value, p = Math.round(val('pfP', 1)), q = Math.round(val('pfQ', 1)), kk = Math.round(val('pfKk', 1)), r1 = Math.round(val('pfR1')), r2 = Math.round(val('pfR2')), r3 = Math.round(val('pfR3'));
    const Lh = r => linD(r), out = $('#pfOut'), lg = (c, r) => [c, `log(abs(${lin(r)}))`];
    let st = [], Fa, orig, dec;
    if (k === 'two' || k === 'imp'){ if (r1 === r2){ out.innerHTML = '<p class="trap">r₁ = r₂ is a repeated factor: choose the "(x − r)²" case.</p>'; return; }
      let pp1 = p, qq = q, quo = '';
      if (k === 'imp'){ pp1 = p + r1 + r2; qq = q - r1 * r2;
        st.push(`Improper (degree 2 over degree 2): (x − ${r1})(x − ${r2}) = ${pp(polyA([r1 * r2, -(r1 + r2), 1]))}. Divide: ${pp(polyA([q, p, 1]))} = 1 × [${pp(polyA([r1 * r2, -(r1 + r2), 1]))}] + (${pp(polyA([qq, pp1]))})`);
        quo = 'x'; }
      const A = Fq(pp1 * r1 + qq, r1 - r2), B = Fq(pp1 * r2 + qq, r2 - r1), N = pp(polyA([qq, pp1]));
      st.push(`${N} = A(${Lh(r2)}) + B(${Lh(r1)})`, `Put x = ${r1}: ${pp1 * r1 + qq} = A × (${r1 - r2}) ⇒ A = ${qs(A)}`, `Put x = ${r2}: ${pp1 * r2 + qq} = B × (${r2 - r1}) ⇒ B = ${qs(B)}`,
        `${k === 'imp' ? '1' : ''}${pfT(A, r1, 1, k !== 'imp')}${pfT(B, r2, 1, false)} — integrate each piece`);
      Fa = sumS((quo ? [[Fq(1), 'x']] : []).concat([lg(A, r1), lg(B, r2)]));
      orig = x => (k === 'imp' ? x * x + p * x + q : p * x + q) / ((x - r1) * (x - r2)); dec = x => (k === 'imp' ? 1 : 0) + qv(A) / (x - r1) + qv(B) / (x - r2); }
    else if (k === 'rep'){ const Bv = p * r1 + q, N = pp(polyA([q, p]));
      st.push(`${N} = A(${Lh(r1)}) + B`, `Compare the x terms: A = ${p}`, `Put x = ${r1}: B = ${Bv}`, `∫A/(${Lh(r1)}) dx = A log|${Lh(r1)}|; ∫B/(${Lh(r1)})² dx = −B/(${Lh(r1)})`);
      Fa = sumS([lg(Fq(p), r1), [Fq(-Bv), `1/(${lin(r1)})`]]); orig = x => (p * x + q) / (x - r1) ** 2; dec = x => p / (x - r1) + Bv / (x - r1) ** 2; }
    else { if (new Set([r1, r2, r3]).size < 3){ out.innerHTML = '<p class="trap">The three factors must be different.</p>'; return; }
      const rr = [r1, r2, r3], cs = rr.map((ri, i) => Fq(kk, rr.filter((_, j) => j !== i).reduce((s, rj) => s * (ri - rj), 1)));
      st.push(`${kk}/[(${Lh(r1)})(${Lh(r2)})(${Lh(r3)})] = A/(${Lh(r1)}) + B/(${Lh(r2)}) + C/(${Lh(r3)})`);
      rr.forEach((ri, i) => { const o = rr.filter((_, j) => j !== i); st.push(`Cover up (${Lh(ri)}), put x = ${ri}: ${'ABC'[i]} = ${kk}/[(${ri - o[0]})(${ri - o[1]})] = ${qs(cs[i])}`); });
      Fa = sumS(rr.map((ri, i) => lg(cs[i], ri))); orig = x => kk / ((x - r1) * (x - r2) * (x - r3)); dec = x => rr.reduce((s, ri, i) => s + qv(cs[i]) / (x - ri), 0); }
    const xt = Math.max(r1, r2, r3) + 1.37;
    st.push(`Check the split at x = ${xt}: original ${fmt(orig(xt), 6)}, partial fractions ${fmt(dec(xt), 6)} ${Math.abs(orig(xt) - dec(xt)) < 1e-9 ? '✓' : '✗'}`, `Answer: <b>${pp(Fa)} + C</b>`);
    const top = k === 'three' ? kk : k === 'imp' ? pp(polyA([q, p, 1])) : pp(polyA([q, p])), bot = k === 'rep' ? `(${Lh(r1)})²` : k === 'three' ? `(${Lh(r1)})(${Lh(r2)})(${Lh(r3)})` : `(${Lh(r1)})(${Lh(r2)})`;
    out.innerHTML = `<p style="font-size:17px">∫ ${F(top, bot)} dx</p>` + steps(st.map(negS)); };
  ['#pfK', '#pfP', '#pfQ', '#pfKk', '#pfR1', '#pfR2', '#pfR3'].forEach(s => $(s).oninput = run); run();
};

/* ----- by parts ----- */
const EFP = [['x^3', '3x²'], ['log x', '1/x'], ['1/x', '−1/x²'], ['x^2+1', '2x'], ['√x', '1/(2√x)'], ['1/(x+1)', '−1/(x + 1)²'], ['x^4', '4x³'], ['(log x)/x', '(1 − log x)/x²']];
RD.parts = () => `
 <section class="panel"><h2>Integration by parts and ILATE</h2>
  <p class="big-idea">∫u·v dx = u∫v dx − ∫[u′ ∫v dx] dx. Choose u (the <b>first</b> function) by <b>ILATE</b>: Inverse trig, Log, Algebraic, Trig, Exponential — the earlier letter goes first. You must be able to integrate v.</p>
  <h3>The D–I table for xⁿe<sup>kx</sup></h3>
  <div class="ctrl"><label>n ${nIn('dkN', 2, 60, 'min="1" max="5"')}</label><label>k ${tIn('dkK', '3', 60)}</label></div><div id="dkOut"></div></section>
 <section class="panel"><h2>xⁿ log x: log goes first</h2>
  <div class="ctrl"><label>n ${nIn('lgN', 2, 60, 'min="-1" max="6"')}</label></div><div id="lgOut"></div></section>
 <section class="panel"><h2>The shortcut ∫e<sup>x</sup>[f(x) + f′(x)] dx = e<sup>x</sup> f(x) + C</h2>
  <p class="note">Spot f and f′ inside the bracket. (Why: d/dx[e<sup>x</sup>f] = e<sup>x</sup>f + e<sup>x</sup>f′ by the product rule.)</p>
  <div class="ctrl"><label>f(x) <select id="efF">${EFP.map(([f], k) => `<option value="${k}">${pp(f)}</option>`).join('')}</select></label></div><div id="efOut"></div></section>`;
AD.parts = () => {
  const dk = () => { const n = Math.max(1, Math.min(5, Math.round(val('dkN', 2)))), k = tval('dkK', 3); if (!k){ $('#dkOut').innerHTML = '<p class="trap">k must not be 0.</p>'; return; }
    const fact = m => m <= 1 ? 1 : m * fact(m - 1), rows = [], cs = Array(n + 1).fill(0);
    for (let j = 0; j <= n; j++){ const dc = fact(n) / fact(n - j), sg = j % 2 ? -1 : 1, ic = 1 / k ** (j + 1); cs[n - j] = sg * dc * ic;
      rows.push([j % 2 ? '−' : '+', pp(sumS([[Fq(dc), xp(n - j)]])), `e<sup>${fr(k)}x</sup>/${fr(k ** (j + 1))}`, pp(sumS([[qf(sg * dc * ic), xp(n - j) || '']])) + `·e<sup>${fr(k)}x</sup>`]); }
    $('#dkOut').innerHTML = table(['sign', 'D (differentiate x<sup>n</sup>)', 'I (integrate e<sup>kx</sup>)', 'term = sign × D × next I'], rows.map((r, j) => [r[0], r[1], j === 0 ? `e<sup>${fr(k)}x</sup>` : rows[j - 1][2], r[3]]).concat([['', '0', rows[n][2], 'stop: D reached 0']]), {txt:true})
      + steps([`u = ${pp(xp(n))} (A comes before E in ILATE); keep differentiating u until it is 0`, `Pair each D with the I one row lower, with alternating signs + − + …`, `Answer: <b>e<sup>${fr(k)}x</sup>[${pp(polyA(cs))}] + C</b>`]); };
  ['#dkN', '#dkK'].forEach(s => $(s).oninput = dk); dk();
  const lg = () => { const n = Math.max(-1, Math.min(6, Math.round(val('lgN', 2))));
    if (n === -1){ $('#lgOut').innerHTML = steps(['n = −1: ∫(log x)/x dx is a substitution, not by parts', 'Put t = log x ⇒ dt = dx/x ⇒ ∫t dt = t²/2', 'Answer: <b>(log x)²/2 + C</b>']); return; }
    const m = n + 1, P = pp(sumS([[Fq(1, m), xp(m)]]));
    $('#lgOut').innerHTML = `<p style="font-size:17px">∫ ${n ? pp(xp(n)) + ' ' : ''}log x dx</p>` + steps([`ILATE: L before A, so u = log x, v = ${n ? pp(xp(n)) : '1'} (∫v dx = ${P})`, `= log x × ${P} − ∫(1/x) × ${P} dx`, `= ${P} log x − ∫${pp(sumS([[Fq(1, m), xp(n)]]) || '1')} dx`, `∫${pp(sumS([[Fq(1, m), xp(n)]]))} dx = ${pp(sumS([[Fq(1, m * m), xp(m)]]))}`,
      `Answer: <b>${pp(sumS([[Fq(1, m), `${xp(m)}*log(x)`], [Fq(-1, m * m), xp(m)]]))} + C</b>`]); };
  $('#lgN').oninput = lg; lg();
  const ef = () => { const [f, fp] = EFP[+$('#efF').value];
    $('#efOut').innerHTML = `<p style="font-size:17px">∫ e<sup>x</sup>[${pp(f)} + ${fp}] dx</p>` + steps([`f(x) = ${pp(f)}; differentiate: f′(x) = ${fp} — exactly the second part of the bracket ✓`, 'So the integrand is d/dx[e<sup>x</sup>f(x)]', `Answer: <b>e<sup>x</sup>·${/^[\w^]+$/.test(f.replace(/\s/g, '')) ? pp(f) : `(${pp(f)})`} + C</b>`]); };
  $('#efF').oninput = ef; ef();
};

/* ----- area ----- */
const APRE = [['x³ on [0, 3]', [0, 0, 0, 1], 0, 3], ['x² on [1, 3]', [0, 0, 1, 0], 1, 3], ['4x − x² on [0, 4]', [0, 4, -1, 0], 0, 4], ['x² − 4 on [−3, 3]', [-4, 0, 1, 0], -3, 3], ['25 − x − x² on [0, 2]', [25, -1, -1, 0], 0, 2]];
RD.area = () => `
 <section class="panel"><h2>Definite integral = signed area</h2>
  <p class="note">∫<sub>a</sub><sup>b</sup>f(x) dx = F(b) − F(a). Where the curve is <b style="color:var(--pos)">above</b> the axis the area counts +, where it is <b style="color:var(--neg)">below</b> it counts −. For the <b>area</b> itself, split at the roots and add the sizes. The rectangles show where the integral comes from: Σ f(x<sub>i</sub>)Δx → ∫ as n grows.</p>
  <div class="actions">${APRE.map((p, k) => `<button class="btn small" data-ap="${k}">${p[0]}</button>`).join('')}</div>
  <div class="ctrl"><label>y = ${nIn('arC3', 0, 55, 'step="0.5"')} x³</label><label>+ ${nIn('arC2', 1, 55, 'step="0.5"')} x²</label><label>+ ${nIn('arC1', 0, 55, 'step="0.5"')} x</label><label>+ ${nIn('arC0', 0, 55, 'step="0.5"')}</label></div>
  <div class="ctrl"><label>a ${nIn('arA', 1, 60, 'step="0.5"')}</label><label>b ${nIn('arB', 3, 60, 'step="0.5"')}</label>
   <label>rectangles n <input type="range" id="arN" min="1" max="60" value="6"> <b id="arNv">6</b></label><label>height at <select id="arR"><option value="mid">midpoint</option><option value="left">left end</option><option value="right">right end</option></select></label></div>
  <div id="arPlot"></div><div class="grid2"><div id="arOut"></div><div id="arSum"></div></div></section>`;
AD.area = () => {
  const run = () => { const cs = ['arC0', 'arC1', 'arC2', 'arC3'].map(i => val(i)), a = val('arA', 0), b = val('arB', 1), n = +$('#arN').value, rule = $('#arR').value, f = polyF(cs), Fc = ints(cs), Fx = polyF(Fc);
    $('#arNv').textContent = n;
    if (!(b > a)){ $('#arPlot').innerHTML = ''; $('#arOut').innerHTML = '<p class="trap">Take b &gt; a.</p>'; $('#arSum').innerHTML = ''; return; }
    const exact = Fx(b) - Fx(a), dx = (b - a) / n, rects = []; let S = 0;
    for (let i = 0; i < n; i++){ const xl = a + i * dx, xs = rule === 'left' ? xl : rule === 'right' ? xl + dx : xl + dx / 2, h = f(xs); S += h * dx; rects.push({x:xl, w:dx, h, color:'var(--a2)'}); }
    const roots = [], N = 3000; for (let i = 0; i < N; i++){ let u = a + (b - a) * i / N, v = a + (b - a) * (i + 1) / N; if (f(u) === 0 && i > 0) roots.push(u); else if (f(u) * f(v) < 0){ for (let j = 0; j < 60; j++){ const m = (u + v) / 2; if (f(u) * f(m) <= 0) v = m; else u = m; } roots.push((u + v) / 2); } }
    const cuts = [a, ...roots, b], pieces = cuts.slice(1).map((x, i) => Fx(x) - Fx(cuts[i])), area = pieces.reduce((s, v) => s + Math.abs(v), 0);
    const pad = (b - a) * 0.25, x0 = Math.min(a - pad, 0 < a ? Math.max(0, a - pad) : a - pad), x1 = b + pad;
    $('#arPlot').innerHTML = plotSVG({x0, x1, fns:[{f, color:'var(--accent)', w:2.6, label:'y = f(x)'}], fills:[{f:x => Math.max(f(x), 0), a, b, color:'var(--pos)'}, {f:x => Math.min(f(x), 0), a, b, color:'var(--neg)'}], rects, vlines:[{x:a, color:'var(--muted)', label:'a'}, {x:b, color:'var(--muted)', label:'b'}], aria:'area under the curve'});
    const FA = pp(polyA(Fc));
    $('#arOut').innerHTML = `<h3>Exact (second fundamental theorem)</h3>` + steps([`f(x) = ${pp(polyA(cs))}`, `F(x) = ${FA}`, `F(${fmt(b)}) = ${frBoth(Fx(b))}; F(${fmt(a)}) = ${frBoth(Fx(a))}`, `∫<sub>${fmt(a)}</sub><sup>${fmt(b)}</sup>f(x) dx = F(b) − F(a) = <b>${frBoth(exact)}</b>`,
      roots.length ? `Roots inside [a, b]: ${roots.map(r => fmt(r, 4)).join(', ')} — the pieces are ${pieces.map(v => frBoth(v)).join(', ')}; area = sum of their sizes = <b>${frBoth(area)}</b> square units` : `${exact >= 0 ? 'f ≥ 0' : 'f ≤ 0'} on the whole of [a, b]: area = ${exact < 0 ? 'the size of the integral = ' : 'the integral = '}<b>${frBoth(Math.abs(exact))}</b> square units`]);
    $('#arSum').innerHTML = `<h3>Riemann sum (${rule} rule)</h3>` + steps([`Δx = (b − a)/n = ${fmt(b - a, 4)}/${n} = ${fmt(dx, 4)}`, `Σ f(x<sub>i</sub>)Δx over ${n} rectangles = <b>${fmt(S, 5)}</b>`, `Exact value ${fmt(exact, 5)}; error = ${fmt(S - exact, 5)}`, n < 60 ? 'Slide n up: the error shrinks towards 0 — the integral is the limit of these sums.' : 'n = 60: the sum is already very close; in the limit it equals the integral.'], false); };
  ['#arC3', '#arC2', '#arC1', '#arC0', '#arA', '#arB', '#arN', '#arR'].forEach(s => $(s).oninput = run);
  $$('[data-ap]').forEach(bt => bt.onclick = () => { const [, cs, a, b] = APRE[+bt.dataset.ap]; ['arC0', 'arC1', 'arC2', 'arC3'].forEach((i, k) => $('#' + i).value = cs[k]); $('#arA').value = a; $('#arB').value = b; run(); });
  run();
};

/* ----- economics ----- */
const MPRE = [['Book Ex 2 (MR)', 'R', [80, 20, 3, 0], 2, 240], ['Book Ex 6 (MC)', 'C', [17, 0, 0, 200], 0, 2000], ['MC = 10 + 4x, fixed 500', 'C', [10, 4, 0, 0], 0, 500]];
const DPRE = [['Ex 17', [25, 1, 1], null, 'pd', 19], ['Ex 19', null, [5, 4, 1], 'ps', 10], ['Ex 3.6 Q4', [80, 3, 1], null, 'pd', 40], ['Ex 3.6 Q5', null, [10, 0, 3], 'ps', 58], ['Misc Q4 (equilibrium)', ['12', '2/15', '0'], ['5', '1/10', '0'], 'eq', 8]];
RD.econ = () => `
 <section class="panel"><h2>From marginal to total</h2>
  <p class="note">C(x) = ∫MC dx and R(x) = ∫MR dx. The constant K comes from a condition: the fixed cost C(0), R(0) = 0 (no sales, no revenue), or a given value such as R(2) = 240. Then average cost = C(x)/x and the demand (price) function is p = R(x)/x.</p>
  <div class="actions">${MPRE.map((p, k) => `<button class="btn small" data-mp="${k}">${p[0]}</button>`).join('')}</div>
  <div class="ctrl"><label>find <select id="mgK"><option value="C">cost C(x) from MC</option><option value="R">revenue R(x) from MR</option></select></label>
   <label>marginal = ${tIn('mg0', '10', 55)}</label><label>+ ${tIn('mg1', '4', 55)}x</label><label>+ ${tIn('mg2', '0', 55)}x²</label><label>+ ${tIn('mgL', '0', 55)}/(x + 1)</label>
   <label>condition: at x = ${tIn('mgX', '0', 45)}</label><label>the total is ${tIn('mgY', '500', 70)}</label></div>
  <div class="grid2"><div id="mgOut"></div><div id="mgPlot"></div></div></section>
 <section class="panel"><h2>Consumers' and producers' surplus</h2>
  <p class="note"><b>CS</b> = area under the demand curve and above the price line = ∫<sub>0</sub><sup>x₀</sup>D(x) dx − p₀x₀ (buyers who would have paid more). <b>PS</b> = area above the supply curve and below the price line = p₀x₀ − ∫<sub>0</sub><sup>x₀</sup>S(x) dx.</p>
  <div class="actions">${DPRE.map((p, k) => `<button class="btn small" data-dp="${k}">${p[0]}</button>`).join('')}</div>
  <div class="ctrl"><label>demand p = ${tIn('dd0', '25', 50)}</label><label>− ${tIn('dd1', '1', 50)}x</label><label>− ${tIn('dd2', '1', 50)}x²</label></div>
  <div class="ctrl"><label>supply p = ${tIn('ss0', '5', 50)}</label><label>+ ${tIn('ss1', '4', 50)}x</label><label>+ ${tIn('ss2', '1', 50)}x²</label></div>
  <div class="ctrl"><label>market <select id="dsM"><option value="pd">price p₀ given → CS</option><option value="ps">price p₀ given → PS</option><option value="eq">equilibrium (D = S) → CS and PS</option></select></label><label>p₀ ${tIn('dsP', '19', 60)}</label></div>
  <div id="dsPlot"></div><div id="dsOut"></div></section>`;
AD.econ = () => {
  const mg = () => { const K = $('#mgK').value, m = ['mg0', 'mg1', 'mg2'].map(i => tval(i)), lc = tval('mgL'), xc = tval('mgX'), yc = tval('mgY'), nm = K === 'C' ? 'C' : 'R', mn = K === 'C' ? 'MC' : 'MR';
    const G = x => m[0] * x + m[1] * x * x / 2 + m[2] * x ** 3 / 3 + (lc ? lc * Math.log(Math.abs(x + 1)) : 0), Kc = yc - G(xc), Tot = x => G(x) + Kc;
    const Ga = sumS([[qf(m[0]), 'x'], [qf(m[1] / 2), 'x^2'], [qf(m[2] / 3), 'x^3'], [qf(lc), 'log(abs(x+1))']]), mA = sumS([[qf(m[0]), ''], [qf(m[1]), 'x'], [qf(m[2]), 'x^2'], [qf(lc), '1/(x+1)']]);
    if (xc <= -1 && lc){ $('#mgOut').innerHTML = '<p class="trap">The condition point must have x &gt; −1.</p>'; return; }
    const Kh = frBoth(Kc), res = `${pp(Ga)} ${Kc < 0 ? '−' : '+'} ${frBoth(Math.abs(Kc))}`;
    $('#mgOut').innerHTML = steps([`${mn} = ${pp(mA)}`, `${nm}(x) = ∫${mn} dx = ${pp(Ga)} + K`, `${nm}(${fmt(xc)}) = ${fmt(yc)}: ${frBoth(G(xc))} + K = ${fmt(yc)} ⇒ K = ${Kh}${K === 'C' && xc === 0 ? ' (the fixed cost)' : ''}`,
      K === 'C' ? `Average cost AC = C(x)/x = (${res})/x` : `Demand (price) function p = R(x)/x = (${res})/x`, `At x = 5: ${nm}(5) = ${fmt(Tot(5), 4)}; at x = 10: ${nm}(10) = ${fmt(Tot(10), 4)}`, `Answer: <b>${nm}(x) = ${res}</b>`]);
    $('#mgPlot').innerHTML = plotSVG({x0:0, x1:10, h:260, w:Math.max(280, $('#mgPlot').clientWidth || 360), fns:[{f:Tot, color:'var(--accent)', label:`${nm}(x)`}], points:[{x:xc, y:yc, label:'condition', color:'var(--neg)'}], aria:'total function'}); };
  ['#mgK', '#mg0', '#mg1', '#mg2', '#mgL', '#mgX', '#mgY'].forEach(s => $(s).oninput = mg);
  $$('[data-mp]').forEach(bt => bt.onclick = () => { const [, K, m, x, y] = MPRE[+bt.dataset.mp]; $('#mgK').value = K; ['mg0', 'mg1', 'mg2', 'mgL'].forEach((i, k) => $('#' + i).value = m[k]); $('#mgX').value = x; $('#mgY').value = y; mg(); });
  mg();
  const ds = () => { const d = ['dd0', 'dd1', 'dd2'].map(i => tval(i)), s = ['ss0', 'ss1', 'ss2'].map(i => tval(i)), mode = $('#dsM').value, Dp = x => d[0] - d[1] * x - d[2] * x * x, Sp = x => s[0] + s[1] * x + s[2] * x * x, out = $('#dsOut');
    const intD = x => d[0] * x - d[1] * x * x / 2 - d[2] * x ** 3 / 3, intS = x => s[0] * x + s[1] * x * x / 2 + s[2] * x ** 3 / 3, DA = pp(sumS([[qf(d[0]), ''], [qf(-d[1]), 'x'], [qf(-d[2]), 'x^2']])), SA = pp(sumS([[qf(s[0]), ''], [qf(s[1]), 'x'], [qf(s[2]), 'x^2']]));
    let x0, p0, st = [], fills = [], showD = mode !== 'ps', showS = mode !== 'pd';
    if (mode === 'eq'){ x0 = posRoot(d[2] + s[2], d[1] + s[1], s[0] - d[0]); p0 = Dp(x0); st.push(`Equilibrium D = S: ${DA} = ${SA} ⇒ x₀ = ${frBoth(x0)} (positive root), p₀ = ${frBoth(p0)}`); }
    else { p0 = tval('dsP', 10); x0 = mode === 'pd' ? posRoot(d[2], d[1], p0 - d[0]) : posRoot(s[2], s[1], s[0] - p0);
      st.push(`${mode === 'pd' ? `Demand: ${frBoth(p0)} = ${DA}` : `Supply: ${frBoth(p0)} = ${SA}`} ⇒ x₀ = ${frBoth(x0)} (reject a negative root)`); }
    if (!(x0 > 0) || !isFinite(x0)){ $('#dsPlot').innerHTML = ''; out.innerHTML = '<p class="trap">No positive quantity at this price: check the curves (demand must fall, supply must rise) and p₀.</p>'; return; }
    st.push(`p₀x₀ = ${frBoth(p0)} × ${frBoth(x0)} = ${frBoth(p0 * x0)} (the rectangle)`);
    if (showD){ const cs = intD(x0) - p0 * x0; st.push(`∫<sub>0</sub><sup>x₀</sup>(${DA}) dx = ${frBoth(intD(x0))}`, `CS = ${frBoth(intD(x0))} − ${frBoth(p0 * x0)} = <b>${frBoth(cs)}</b>`); fills.push({f:Dp, g:() => p0, a:0, b:x0, color:'var(--pos)'}); }
    if (showS){ const ps = p0 * x0 - intS(x0); st.push(`∫<sub>0</sub><sup>x₀</sup>(${SA}) dx = ${frBoth(intS(x0))}`, `PS = ${frBoth(p0 * x0)} − ${frBoth(intS(x0))} = <b>${frBoth(ps)}</b>`); fills.push({f:() => p0, g:Sp, a:0, b:x0, color:'var(--a2)'});
      if ([0, x0 / 3, x0 * 2 / 3].some(x => Sp(x) < 0)) st.push('Note: this supply curve dips below p = 0 for some x — not a realistic supply curve (the book\'s Ex 3.6 Q6 has the same flaw).'); }
    const fns = []; if (showD) fns.push({f:Dp, color:'var(--accent)', label:'demand', lx:x0 * 0.35}); if (showS) fns.push({f:Sp, color:'var(--a3)', label:'supply', lx:x0 * 1.3});
    $('#dsPlot').innerHTML = plotSVG({x0:0, x1:x0 * 1.6, y0:0, y1:Math.max(p0 * 1.6, showD ? d[0] * 1.08 : 0, showS ? Sp(x0 * 1.4) : 0), fns, fills, hlines:[{y:p0, color:'var(--neg)', label:`p₀ = ${fmt(p0, 3)}`, b:x0 * 1.6}], texts:[].concat(showD ? [{x:x0 * 0.3, y:(p0 + Dp(x0 * 0.3)) / 2, t:'CS'}] : [], showS ? [{x:x0 * 0.3, y:(p0 + Sp(x0 * 0.3)) / 2, t:'PS'}] : []), vlines:[{x:x0, color:'var(--muted)', label:`x₀ = ${fmt(x0, 3)}`}], aria:'demand and supply'});
    out.innerHTML = steps(st.concat([`Answer: <b>${showD ? `CS = ${frBoth(intD(x0) - p0 * x0)}` : ''}${showD && showS ? ', ' : ''}${showS ? `PS = ${frBoth(p0 * x0 - intS(x0))}` : ''}</b>`])) + `<p class="note">The shaded areas are the surplus${showD && showS ? 'es' : ''} (labelled ${[showD ? 'CS' : '', showS ? 'PS' : ''].filter(Boolean).join(' and ')}); the dashed red line is the price p₀, and the rectangle under it up to x₀ is p₀x₀.</p>`; };
  ['#dd0', '#dd1', '#dd2', '#ss0', '#ss1', '#ss2', '#dsM', '#dsP'].forEach(s => $(s).oninput = ds);
  $$('[data-dp]').forEach(bt => bt.onclick = () => { const [, dd, ss, m, p] = DPRE[+bt.dataset.dp]; if (dd) ['dd0', 'dd1', 'dd2'].forEach((i, k) => $('#' + i).value = dd[k]); if (ss) ['ss0', 'ss1', 'ss2'].forEach((i, k) => $('#' + i).value = ss[k]); $('#dsM').value = m; $('#dsP').value = p; ds(); });
  ds();
};

/* ----- book extras: properties of definite integrals ----- */
const KPRE = [['√x', x => Math.sqrt(x)], ['x⁵', x => x ** 5], ['∛x', x => Math.cbrt(x)], ['√(x + 1)', x => Math.sqrt(x + 1)]];
RD.extra = () => `
 <section class="panel"><h2>Properties of definite integrals ${NOT}</h2>
  ${table(['', 'Property', 'Use'], [['P1', '∫<sub>a</sub><sup>b</sup>f(x) dx = ∫<sub>a</sub><sup>b</sup>f(t) dt', 'the letter does not matter'], ['P2', '∫<sub>a</sub><sup>b</sup>f(x) dx = −∫<sub>b</sub><sup>a</sup>f(x) dx', 'swap limits, change sign'],
   ['P3', '∫<sub>a</sub><sup>b</sup> = ∫<sub>a</sub><sup>c</sup> + ∫<sub>c</sub><sup>b</sup>', 'split at a corner: |x − k|, [x], piecewise'], ['P4', '∫<sub>a</sub><sup>b</sup>f(x) dx = ∫<sub>a</sub><sup>b</sup>f(a + b − x) dx', 'add the two forms: 2I = something easy'],
   ['P5', '∫<sub>0</sub><sup>a</sup>f(x) dx = ∫<sub>0</sub><sup>a</sup>f(a − x) dx', 'P4 with lower limit 0'], ['P6', '∫<sub>0</sub><sup>2a</sup>f(x) dx = ∫<sub>0</sub><sup>a</sup>f(x) dx + ∫<sub>0</sub><sup>a</sup>f(2a − x) dx', ''],
   ['P7', '∫<sub>0</sub><sup>2a</sup>f = 2∫<sub>0</sub><sup>a</sup>f if f(2a − x) = f(x); 0 if f(2a − x) = −f(x)', ''], ['P8', '∫<sub>−a</sub><sup>a</sup>f = 2∫<sub>0</sub><sup>a</sup>f if f is even; 0 if f is odd', 'even: f(−x) = f(x); odd: f(−x) = −f(x)']], {txt:true})}</section>
 <section class="panel"><h2>P4 in action: I = ∫<sub>a</sub><sup>b</sup> g(x)/[g(x) + g(a + b − x)] dx = (b − a)/2</h2>
  <div class="ctrl"><label>g <select id="kgG">${KPRE.map((g, k) => `<option value="${k}">${g[0]}</option>`).join('')}</select></label><label>a ${nIn('kgA', 1, 55, 'min="0"')}</label><label>b ${nIn('kgB', 5, 55)}</label></div><div id="kgPlot"></div><div id="kgOut"></div></section>
 <section class="panel"><h2>P8: even or odd?</h2>
  <div class="ctrl"><label>f(x) = ${tIn('eoF', 'x^3 + x', 150)}</label><label>a ${tIn('eoA', '2', 50)}</label></div><div id="eoOut"></div></section>
 <section class="panel"><h2>P3: split at the corner</h2>
  <div class="ctrl"><label>f <select id="pcT"><option value="abs">|x − k|</option><option value="floor">[x] (greatest integer)</option></select></label><label>k ${nIn('pcK', 2, 55)}</label><label>from 0 to ${nIn('pcB', 5, 55, 'min="1" max="10"')}</label></div><div id="pcPlot"></div><div id="pcOut"></div></section>`;
AD.extra = () => {
  const kg = () => { const [gn, g] = KPRE[+$('#kgG').value], a = Math.max(0, val('kgA', 1)), b = val('kgB', 5); if (!(b > a)){ $('#kgOut').innerHTML = '<p class="trap">Take b &gt; a ≥ 0.</p>'; $('#kgPlot').innerHTML = ''; return; }
    const f = x => g(x) / (g(x) + g(a + b - x)), h = x => f(a + b - x), I1 = simpson(f, a, b);
    $('#kgPlot').innerHTML = plotSVG({x0:a, x1:b, y0:0, y1:1.05, h:240, fns:[{f, color:'var(--accent)', label:'f(x)', lx:a + (b - a) * 0.8}, {f:h, color:'var(--a3)', label:'f(a + b − x)', lx:a + (b - a) * 0.2}], fills:[{f, a, b, color:'var(--pos)', op:.2}], aria:'king property'});
    $('#kgOut').innerHTML = steps([`I = ∫<sub>${fmt(a)}</sub><sup>${fmt(b)}</sup> ${gn}/[${gn} + ${gn.replace(/x/g, `(${fmt(a + b)} − x)`)}] dx`, `P4: replace x by ${fmt(a + b)} − x ⇒ I = ∫ ${gn.replace(/x/g, `(${fmt(a + b)} − x)`)}/[${gn.replace(/x/g, `(${fmt(a + b)} − x)`)} + ${gn}] dx`, `Add: 2I = ∫<sub>${fmt(a)}</sub><sup>${fmt(b)}</sup>1 dx = ${fmt(b - a)} — the two curves always add up to 1`, `Numerical check (Simpson): ${fmt(I1, 6)}`, `Answer: <b>I = ${fr((b - a) / 2)}</b>`]); };
  ['#kgG', '#kgA', '#kgB'].forEach(s => $(s).oninput = kg); kg();
  const eo = () => { const f = fxParse($('#eoF').value), a = Math.abs(tval('eoA', 2)); if (!f || !a){ $('#eoOut').innerHTML = '<p class="trap">Type f(x) with x, numbers and + − * / ^, and a ≠ 0.</p>'; return; }
    const xs = [0.3, 0.7, 1.1, 1.6].map(t => t * a / 2), fe = x => f({x}), ev = xs.every(x => Math.abs(fe(-x) - fe(x)) < 1e-9 * (1 + Math.abs(fe(x)))), od = xs.every(x => Math.abs(fe(-x) + fe(x)) < 1e-9 * (1 + Math.abs(fe(x))));
    const I = simpson(fe, -a, a), half = simpson(fe, 0, a), E = x => (fe(x) + fe(-x)) / 2;
    $('#eoOut').innerHTML = table(['x', 'f(x)', 'f(−x)'], xs.map(x => [fmt(x, 3), fmt(fe(x), 5), fmt(fe(-x), 5)])) + steps([ev ? 'f(−x) = f(x): <b>even</b> ⇒ ∫<sub>−a</sub><sup>a</sup>f = 2∫<sub>0</sub><sup>a</sup>f' : od ? 'f(−x) = −f(x): <b>odd</b> ⇒ ∫<sub>−a</sub><sup>a</sup>f = 0 (the two halves cancel)' : 'Neither: split f = even part + odd part; only the even part (f(x) + f(−x))/2 survives',
      ev ? `2 × ${fmt(half, 6)} = ${fmt(2 * half, 6)}` : od ? 'No integration needed' : `2∫<sub>0</sub><sup>a</sup>(even part) = ${fmt(2 * simpson(E, 0, a), 6)}`, `Answer: <b>∫<sub>−${fmt(a)}</sub><sup>${fmt(a)}</sup>f(x) dx = ${fmt(Math.abs(I) < 1e-9 ? 0 : I, 6)}</b>`]); };
  ['#eoF', '#eoA'].forEach(s => $(s).oninput = eo); eo();
  const pc = () => { const t = $('#pcT').value, b = Math.max(1, Math.min(10, Math.round(val('pcB', 5)))), k = Math.round(val('pcK', 2));
    $('#pcK').parentElement.hidden = t !== 'abs';
    let f, st;
    if (t === 'abs'){ f = x => Math.abs(x - k);
      if (k <= 0 || k >= b) st = [`|x − ${k}| does not change form on [0, ${b}] (k is not inside)`, `∫<sub>0</sub><sup>${b}</sup>|x − ${k}| dx = ${frBoth(simpson(f, 0, b, 200))}`, `Answer: <b>${frBoth(Math.round(simpson(f, 0, b, 200) * 2) / 2)}</b>`];
      else st = [`|x − ${k}| = ${k} − x for x &lt; ${k} and x − ${k} for x ≥ ${k}: split at ${k} (P3)`, `∫<sub>0</sub><sup>${k}</sup>(${k} − x) dx = ${fr(k * k / 2)}`, `∫<sub>${k}</sub><sup>${b}</sup>(x − ${k}) dx = ${fr((b - k) ** 2 / 2)}`, `Answer: <b>${fr((k * k + (b - k) ** 2) / 2)}</b>`]; }
    else { f = x => Math.floor(x); st = ['[x] = 0 on [0, 1), 1 on [1, 2), 2 on [2, 3), … — split at every integer (P3)', `Sum of the steps: ${Array.from({length:b}, (_, i) => i).join(' + ')}`, `Answer: <b>${b * (b - 1) / 2}</b>`]; }
    $('#pcPlot').innerHTML = plotSVG({x0:0, x1:b, h:220, fns:[{f, color:'var(--accent)', n:800}], fills:[{f, a:0, b, color:'var(--pos)', op:.22}], aria:'piecewise function'});
    $('#pcOut').innerHTML = steps(st); };
  ['#pcT', '#pcK', '#pcB'].forEach(s => $(s).oninput = pc); pc();
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which method? Recognise the integral</h2>
  <p class="lede">Half the marks are in choosing the method. Pick one for each integral.</p><div id="wq"></div></section>`;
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
  <p class="lede">${EX.length} questions: every worked example and every exercise question of the book's Chapter 3b (Integration and its applications), plus two area self-checks. Topics marked "(extra)" are in the book but not in the 2026-27 exam. Type indefinite integrals as expressions (any correct antiderivative is accepted); definite values as numbers or exact forms such as <code>2log2</code>.</p>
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
    ['Meaning', 'F′(x) = f(x) ⇔ ∫f(x) dx = F(x) + C · one curve for each C (a family of parallel curves) · C from a given point'],
    ['Standard integrals', '∫x<sup>n</sup> dx = x<sup>n+1</sup>/(n + 1) (n ≠ −1) · ∫1/x dx = log|x| · ∫e<sup>x</sup> dx = e<sup>x</sup> · ∫a<sup>x</sup> dx = a<sup>x</sup>/log a · ∫k dx = kx'],
    ['Rules', '∫[f ± g] = ∫f ± ∫g · ∫kf = k∫f · ∫f(ax + b) dx = (1/a)F(ax + b) + C'],
    ['Substitution', 't = g(x), dt = g′(x) dx · ∫g′/g dx = log|g| · ∫gⁿg′ dx = gⁿ⁺¹/(n + 1) · ∫e<sup>g</sup>g′ dx = e<sup>g</sup> · x√(x + k): t = x + k'],
    ['Standard forms', '∫dx/(x² − a²) = (1/2a)log|(x − a)/(x + a)| · ∫dx/(a² − x²) = (1/2a)log|(a + x)/(a − x)| · ∫dx/√(x² ± a²) = log|x + √(x² ± a²)| · complete the square first'],
    ['Partial fractions', 'proper only (else divide) · (x − a)(x − b): A/(x − a) + B/(x − b) · (x − a)²: A/(x − a) + B/(x − a)² · cover-up: put x = a'],
    ['By parts', '∫uv dx = u∫v dx − ∫[u′∫v dx] dx · ILATE picks u · ∫log x dx = x log x − x · ∫e<sup>x</sup>[f + f′] dx = e<sup>x</sup>f'],
    ['Definite', '∫<sub>a</sub><sup>b</sup>f dx = F(b) − F(a) (no C) · substitution: change the limits too'],
    ['Area', 'A = ∫<sub>a</sub><sup>b</sup>y dx when y ≥ 0 · below the axis the integral is negative: take its size · split at the roots · −k(x − α)(x − β): A = k(β − α)³/6'],
    ['Cost &amp; revenue', 'C(x) = ∫MC dx + K, K = fixed cost C(0) · R(x) = ∫MR dx, R(0) = 0 · AC = C/x · demand p = R/x'],
    ['CS &amp; PS', 'x₀ from p₀ (positive root) · CS = ∫<sub>0</sub><sup>x₀</sup>D(x) dx − p₀x₀ · PS = p₀x₀ − ∫<sub>0</sub><sup>x₀</sup>S(x) dx · equilibrium: D(x) = S(x); linear curves: triangles'],
    ['Properties (not examined)', 'P1 dummy variable · P2 swap limits → − · P3 split at c · P4 f(a + b − x) · P5 f(a − x) · P6/P7 ∫<sub>0</sub><sup>2a</sup> · P8 even 2∫<sub>0</sub><sup>a</sup>, odd 0']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Leaving out "+ C" in an indefinite integral; adding C to a definite one.</li><li>Forgetting the 1/a in ∫f(ax + b) dx; using the power rule for n = −1.</li><li>Writing log x instead of log|x| when x can be negative.</li>
  <li>Using partial fractions on an improper fraction without dividing first; a repeated factor with only one term.</li><li>Choosing the wrong first function in by parts (log x and x: log x goes first).</li>
  <li>Not changing the limits after a substitution in a definite integral.</li><li>Reporting a negative "area": split at the roots and add the sizes.</li><li>K taken as 0 when a fixed cost or a value such as R(2) = 240 is given; mixing up CS and PS; keeping the negative root for x₀.</li>
  <li>Book slips: Ex 1(a) expands (x + 3)(x + 2) as x² + 5x + 2 (it is x² + 5x + 6, so the answer ends + 6x); Ex 3(c) misses the 1/a in (ax + b)³/(3a); Ex 3(d) misses 1/log a; Ex 3.1 Q6 key prints 4/5, 4/5 and 116776/15 (correct 2/5, 2/3 and K = 116888/15); Ex 3.2 Q1(viii) key's first term ½log|x − 2| should be (2/9)log|x − 1|; Ex 3.2 Q1(x) key (1/n)log|1 − 1/xⁿ| should be (1/n)log|xⁿ/(xⁿ + 1)|; Ex 3.3 Q1(vi) key −x³/6 should be −x³/9; Ex 3.3 Q1(vii) key −x²/9 should be −x³/9; Ex 3.3 Q2(iii) key e<sup>2x</sup>/(2x) should be e<sup>2x</sup>/(4x); Ex 3.5 Q1(xii) key 1/96 should be 1/192. Labels: Ex 4(c) is printed as "d)", Ex 12(b) as "c)", Ex 3.1 Q3 has two "(i)" and the Ex 3.2 key two "ii)"; Ex 15 cites P3 but uses P5; Ex 6 calls the MC "weekly" but the fixed cost "per day"; the Ex 3.6 Q6 "supply curve" goes negative for 1 &lt; x &lt; 4.</li></ul></section>`;

LAB.examples = EX;


/* ==================== UPGRADE (2026-12): an animation, a dropdown of worked examples and "Commerce in action" on every concept tab ====================
   Items are built by the same templates as the Worked examples tab (buildEx), so the dropdown, the animation and the tests read one source.
   Scenes: u4Acc = the area under f piling up into F (antiderivative tabs and marginal → total), u4Riem = Riemann rectangles closing in on ∫,
   u4Surp = demand/supply with the surplus filling in. */
const u4Plain = h => String(h).replace(/<sub>(.*?)<\/sub><sup>(.*?)<\/sup>/g, '[$1→$2] ').replace(/<sup>/g, '^').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const u4Cut = (s, n = 62) => s.length > n ? s.slice(0, n - 1) + '…' : s;
const u4Tidy = s => String(s).replace(/^(Book |Exercise )/, '').replace(/^Misc\. Ex /, 'Misc ');
const plain4 = q => u4Plain(q).replace(/^(Evaluate|Integrate|Find)\s+/, '');
function u4From(b, tag, x = {}){
  const ans = typeof b.ans === 'number' && isFinite(b.ans) ? b.ans : null;
  return Object.assign({id:b.id, t:x.t || u4Cut((tag === 'New' ? '' : u4Tidy(b.src) + ': ') + plain4(b.q)), tag, q:b.q, steps:b.steps, ans, ansText:b.ansText, tpl:b.tpl.name, p:b.p, sc:x.sc || null, topic:b.topic}, x.biz ? {biz:x.biz} : {});
}
const u4Book = (topics, ex = []) => { ex.forEach((x, i) => x.id = 'n' + topics[0] + (i + 1));   // stable ids for the new items: nbasic1, nsub2, …
  return EX.filter(e => topics.includes(e.topic)).map(e => u4From(buildEx(Object.assign({topicLabel:TOPICS[e.topic]}, e)), 'Book')).concat(ex); };
const u4New = (tag, topic, src, q, tp, x = {}) => u4From(buildEx(Object.assign({id:'new', topic, topicLabel:TOPICS[topic], src, q}, tp)), tag, x);
const u4Gen = topics => () => u4From(genEx(pick(topics)), 'New');

/* ---- compile an ASCII formula into a function of one variable (NaN where undefined) ---- */
function u4fn(s, v = 'x', par = {}){
  if (typeof s === 'function') return s;
  if (s === 'floor(x)' || s === '[x]') return x => Math.floor(x);
  const g = fxParse(s, [v, ...Object.keys(par || {})]); if (!g) return null;
  return x => { const y = g(Object.assign({}, par, {[v]:x})); return isFinite(y) ? y : NaN; };
}
const u4num = v => typeof v === 'number' ? v : parseAns(String(v).replace(/²/g, '^2').replace(/−/g, '-'));
function u4Range(fs, a, b, inc0 = true){
  const ys = []; fs.forEach(f => { for (let i = 1; i < 240; i++){ const y = f(a + (b - a) * i / 240); if (isFinite(y)) ys.push(y); } });
  ys.sort((p, q) => p - q); if (!ys.length) return [-1, 1];
  let lo = ys[Math.floor(ys.length * 0.02)], hi = ys[Math.ceil(ys.length * 0.98) - 1];
  if (inc0){ lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
  const pad = (hi - lo || 1) * 0.12; return [lo - pad, hi + pad];
}
const u4W = id => Math.max(280, Math.min(720, ($('#' + id) || {}).clientWidth || 560));
const u4Row = (k, v, hot) => `<tr class="${hot ? 'hot' : ''}"><td style="text-align:left">${k}</td><td>${v}</td></tr>`;
const u4Tab = rows => `<div class="atw"><table class="atab">${rows.join('')}</table></div>`;

/* ---- scene data per item (book items that are not plain f → F get their picture here) ---- */
const U4SC = {
  e2:{f:'80+20*x+3*x^2', w:[0, 8]}, e6:{f:'17+200/(x+1)', w:[0, 20]}, q4:{f:'40-10*x^2', w:[0, 3]}, q5:{f:'x/sqrt(2500+x^2)', w:[0, 100]},
  q5b:{f:'x/sqrt(2500+x^2)', F:'sqrt(x^2+2500) + 950', w:[0, 100], note:'Total cost C(x) builds up from MC; then AC = C(x)/x.'}, q6:{f:'x*sqrt(x+1)', w:[0, 6]},
  p2:{f:'(5*x^2+30*x+51)/(x+3)^2', w:[0, 10]}, p3:{f:'a*b/(x+b)^2 - c', w:[0, 4]}, p3b:{f:'a*b/(x+b)^2 - c', F:'a*x/(x+b) - c*x', w:[0, 4], note:'Revenue R(x) builds up from MR; then p = R(x)/x.'},
  e7a:{f:'1/(-3*x^2+4*x-5)', F:null}, e7b:{f:'sqrt(x)/((x+1)*(2*x+3))', F:null}, e7c:{f:'(x+1)*(x+2)/((x+3)*(x+4))', F:null}, e7d:{f:'(x+1)*(x+2)/((x+3)*(x+4))', F:null},
  f1:{fx:x => x < 1 ? x + 1 : 2 * x}, f13:{fx:x => Math.floor(x)},
  f9:{fx:x => x * (1 - x) ** 2, lo:0, hi:1, val:1 / 12, note:'Drawn for n = 2: 1/[(n + 1)(n + 2)] = 1/12.'},
  f5:{fx:x => 1 / (1 + ((2 - x) / x) ** 2020), lo:0, hi:2, val:1, note:'Drawn for a = 2: I = a/2 = 1.'}};
/* demand D(x) and supply S(x) as functions of quantity x; x0, p0 at the market point; ask = what the question wants */
const D2 = (a, b, c = 0) => x => a - b * x - c * x * x, S2 = (a, b, c = 0) => x => a + b * x + c * x * x;
const FISH = {D:D2(30, 1 / 40), S:S2(-15, 1 / 20), x0:600, p0:15};
const U4ECO = {
  e17:{D:D2(25, 1, 1), x0:2, p0:19, ask:'CS'}, e18:{D:x => 10 / (x + 1), x0:1, p0:5, ask:'CS'}, e19:{S:S2(5, 4, 1), x0:1, p0:10, ask:'PS'},
  e20:{D:D2(10, 1 / 50), S:S2(-2, 1 / 25), x0:200, p0:6, ask:'eq'}, s1:{D:D2(35, 2, 1), x0:3, p0:20, ask:'CS'}, s2:{D:D2(25, 0, 1), x0:4, p0:9, ask:'CS'},
  s3a:{D:D2(10, 2), x0:4, p0:2, ask:'CS'}, s3b:{D:D2(10, 2), x0:2, p0:6, ask:'CS'}, s4:{D:D2(80, 3, 1), x0:5, p0:40, ask:'CS'}, s5:{S:S2(10, 0, 3), x0:4, p0:58, ask:'PS'},
  s6:{S:S2(4, -5, 1), x0:7, p0:18, ask:'PS'}, s7:{D:x => (100 - x) / 6, S:x => (x - 28) / 3, x0:52, p0:8, ask:'eq'},
  cs1:Object.assign({ask:'eq'}, FISH), cs2:Object.assign({ask:'eq'}, FISH), cs3:Object.assign({ask:'eq'}, FISH), cs4:Object.assign({ask:'eq'}, FISH), cs5:Object.assign({ask:'CS'}, FISH),
  m4a:{D:D2(12, 2 / 15), S:S2(5, 1 / 10), x0:30, p0:8, ask:'eq'}, m4b:{D:D2(12, 2 / 15), S:S2(5, 1 / 10), x0:30, p0:8, ask:'eq'},
  m4c:{D:D2(12, 2 / 15), x0:30, p0:8, ask:'CS'}, m4d:{S:S2(5, 1 / 10), x0:30, p0:8, ask:'PS'}};
function u4Eco(it){
  if (U4ECO[it.id]) return U4ECO[it.id]; if (it.sc && it.sc.eco) return it.sc.eco;
  const p = it.p || {};
  if (p.kind === 'cs') return {D:D2(p.dd[0], p.dd[1], p.dd[2]), x0:p.x0, p0:p.p0, ask:'CS'};
  if (p.kind === 'ps') return {D:null, S:S2(p.ss[0], p.ss[1], p.ss[2]), x0:p.x0, p0:p.p0, ask:'PS'};
  if (p.kind === 'eq'){ const x0 = (p.a - p.c) / (p.b + p.d); return {D:D2(p.a, p.b), S:S2(p.c, p.d), x0, p0:p.a - p.b * x0, ask:p.ask}; }
  return null;
}

/* ---- scene 1: accumulation. Top: f with the area from a to x shaded. Bottom: F traced; F(x) − F(a) = that area ---- */
function u4AccData(it){
  if (it._acc) return it._acc;
  const p = it.p || {}, o = Object.assign({}, U4SC[it.id] || {}, it.sc || {}), v = o.v || p.v || 'x', par = o.par || p.par || {};
  if (!o.w && it.topic === 'econ') o.w = [0, 10];
  const fs = o.f || (it.tpl === 'anti' ? p.f : it.tpl === 'fn' ? p.mf : null), Fs = 'F' in o ? o.F : (it.tpl === 'anti' || it.tpl === 'fn') ? p.F : null;
  const f = fs ? u4fn(fs, v, par) : null, F = Fs ? u4fn(Fs, v, par) : null;
  let a = 0, b = 0;
  if (o.w){ [a, b] = o.w; }
  else if (f){ const N = 500, lo = -4, hi = 6, ok = []; for (let i = 0; i <= N; i++){ const x = lo + (hi - lo) * i / N, y = f(x), Y = F ? F(x) : 0; ok.push(isFinite(y) && Math.abs(y) < 200 && isFinite(Y) && Math.abs(Y) < 1e4); }
    let best = [0, -1], s = -1; for (let i = 0; i <= N + 1; i++){ if (i <= N && ok[i]){ if (s < 0) s = i; } else if (s >= 0){ if (i - 1 - s > best[1] - best[0]) best = [s, i - 1]; s = -1; } }
    a = lo + (hi - lo) * best[0] / N; b = lo + (hi - lo) * best[1] / N; const m = (b - a) * 0.03; a += m; b -= m;
    if (b - a > 6){ const s0 = Math.max(a, Math.min(-1, b - 6)); a = s0; b = s0 + 6; } }
  const d = it._acc = {f, F, a, b, v, note:o.note, ok:!!(f && b > a)};
  if (d.ok){ d.yf = u4Range([f], a, b); d.yF = F ? u4Range([F], a, b, false) : null; }
  return d;
}
function u4Acc(pid, it, t){
  const d = u4AccData(it), G = $('#u4G-' + pid), R = $('#u4R-' + pid); if (!G) return;
  if (!d.ok){ G.innerHTML = '<p class="note">No graph for this one: it is a written answer.</p>'; R.innerHTML = t > 0.999 ? `<p class="tip"><b>Answer:</b> ${it.ansText || ''}</p>` : ''; return; }
  const {f, F, a, b, v} = d, xc = a + (b - a) * t, w = u4W('u4G-' + pid), area = t > 0 ? simpson(f, a, xc, 240) : 0;
  const top = plotSVG({x0:a, x1:b, y0:d.yf[0], y1:d.yf[1], w, h:210, fns:[{f, color:'var(--accent)', w:2.4, label:`f(${v})`}], fills:t > 0 ? [{f, a, b:xc, color:area >= 0 ? 'var(--pos)' : 'var(--neg)', op:.28}] : [], vlines:[{x:xc, color:'var(--muted)'}], aria:'integrand with the area so far'});
  let bot;
  if (F){ const yl = d.yF; bot = plotSVG({x0:a, x1:b, y0:yl[0], y1:yl[1], w, h:190, fns:[{f:F, color:'var(--muted)', w:1.2, dash:'4 4', op:.6}, {f:x => x <= xc + 1e-12 ? F(x) : NaN, color:'var(--a3)', w:2.6, label:t >= 0.16 ? `F(${v})` : '', lx:a + (b - a) * 0.15}], points:[{x:xc, y:F(xc), color:'var(--a3)'}], aria:'antiderivative traced'}); }
  else bot = plotSVG({x0:a, x1:b, w, h:190, fns:[{f:x => x <= xc + 1e-12 ? simpson(f, a, x, 120) : NaN, color:'var(--a3)', w:2.6, label:t >= 0.16 ? 'area so far' : '', lx:a + (b - a) * 0.15, n:160}], aria:'accumulated area'});
  G.innerHTML = top + bot;
  const Fd = F ? F(xc) - F(a) : null, match = F && isFinite(Fd) && Math.abs(Fd - area) <= 1e-4 * (1 + Math.abs(area));
  R.innerHTML = u4Tab([u4Row(`${v} runs from ${fmt(a, 2)} to`, fmt(xc, 3), true), u4Row(`slope f(${v})`, fmt(f(xc), 4)), u4Row('area so far (shaded)', fmt(area, 4), true),
      F ? u4Row(`F(${v}) − F(${fmt(a, 2)})`, fmt(Fd, 4), true) : u4Row('formula', 'not needed'), F ? u4Row('equal?', t > 0 ? (match ? '✓ yes' : '…') : '—') : ''])
    + `<p class="note">${F ? `The area under f piles up into F: F′ = f at every point, so F(${v}) − F(a) = the shaded area.` : 'This question is about the function itself; the lower graph just shows the area piling up.'}${d.note ? ' ' + d.note : ''}</p>`
    + (t > 0.999 ? `<p class="tip"><b>Answer:</b> ${it.ansText || ''}</p>` : '');
}
/* ---- scene 2: Riemann rectangles (n = 1, 2, 4 … 64), then the exact area fills in ---- */
function u4RiemData(it){
  if (it._riem) return it._riem;
  const p = it.p || {}, o = U4SC[it.id] || {}, v = p.v || 'x';
  const f = o.fx || u4fn(p.f, v, p.par), a = o.lo != null ? o.lo : u4num(p.lo), b = o.hi != null ? o.hi : u4num(p.hi);
  const ok = !!f && isFinite(a) && isFinite(b) && b > a, d = it._riem = {f, a, b, v, ok, note:o.note, mirror:it.topic === 'prop' && !o.fx};
  if (ok){ const e = 1e-9 * (b - a); d.I = simpson(f, a + e, b - e, 4000); d.ex = o.val != null ? o.val : (it.ans != null && Math.abs(it.ans - d.I) < 1e-4 * (1 + Math.abs(d.I)) ? it.ans : d.I);
    d.abs = simpson(x => Math.abs(f(x)), a + e, b - e, 4000); d.y = u4Range([f], a, b); }
  return d;
}
const u4Sum = (f, a, b, n) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++){ const y = f(a + (i + 0.5) * h); s += isFinite(y) ? y * h : 0; } return s; };
function u4Riem(pid, it, t){
  const d = u4RiemData(it), G = $('#u4G-' + pid), R = $('#u4R-' + pid); if (!G) return;
  if (!d.ok){ G.innerHTML = '<p class="note">This one has no single curve to draw.</p>'; R.innerHTML = t > 0.999 ? `<p class="tip"><b>Answer:</b> ${it.ansText || ''}</p>` : ''; return; }
  const {f, a, b, v} = d, k = Math.min(6, Math.floor(t / 0.8 * 7)), n = 2 ** k, fill = t >= 0.8, u = fill ? Math.min(1, (t - 0.8) / 0.2) : 0, pad = (b - a) * 0.12, w = u4W('u4G-' + pid);
  const rects = []; if (!fill) for (let i = 0; i < n; i++){ const h = (b - a) / n, y = f(a + (i + 0.5) * h); rects.push({x:a + i * h, w:h, h:isFinite(y) ? y : 0, color:'var(--a2)'}); }
  const xe = a + (b - a) * u, fns = [{f, color:'var(--accent)', w:2.6, label:`y = f(${v})`}];
  if (d.mirror) fns.push({f:x => f(a + b - x), color:'var(--a3)', w:1.6, dash:'5 4', label:`f(a + b − ${v})`, lx:a + (b - a) * 0.2});
  G.innerHTML = plotSVG({x0:a - pad, x1:b + pad, y0:d.y[0], y1:d.y[1], w, h:300, fns, rects, fills:fill && u > 0 ? [{f:x => Math.max(f(x), 0), a, b:xe, color:'var(--pos)'}, {f:x => Math.min(f(x), 0), a, b:xe, color:'var(--neg)'}] : [],
    vlines:[{x:a, color:'var(--muted)', label:'a'}, {x:b, color:'var(--muted)', label:'b'}], aria:'Riemann sum and the definite integral'});
  const rows = [u4Row('rectangles n', fill ? '→ ∞' : n, true)];
  [1, 4, 16, 64].forEach(m => rows.push(u4Row(`midpoint sum, n = ${m}`, m <= n || fill ? fmt(u4Sum(f, a, b, m), 5) : '…', m === n && !fill)));
  rows.push(u4Row(`exact ∫ from ${fr(a)} to ${fr(b)}`, fill ? `<b>${frBoth(d.ex)}</b>` : '…', fill));
  if (Math.abs(d.abs - Math.abs(d.I)) > 1e-6 * (1 + d.abs)) rows.push(u4Row('area (sizes added)', fill ? fmt(d.abs, 4) : '…'));
  R.innerHTML = u4Tab(rows) + `<p class="note">Midpoint rectangles: their total gets closer to the exact value each time n doubles. Green counts +, red (below the axis) counts −.${d.mirror ? ' Dashed: the mirror image f(a + b − x) has the same area (P4).' : ''}${d.note ? ' ' + d.note : ''}</p>` + (t > 0.999 ? `<p class="tip"><b>Answer:</b> ${it.ansText || ''}</p>` : '');
}
/* ---- scene 3: demand, supply, the price line and the surplus filling in ---- */
function u4Surp(pid, it, t){
  const e = u4Eco(it), G = $('#u4G-' + pid), R = $('#u4R-' + pid); if (!G) return;
  const {D, S, x0, p0, ask} = e, xm = x0 * 1.55, s1 = Math.min(1, t / 0.3), s3 = Math.max(0, Math.min(1, (t - 0.5) / 0.45)), xf = x0 * s3, w = u4W('u4G-' + pid);
  const showCS = !!D && (ask === 'CS' || ask === 'both'), showPS = !!S && (ask === 'PS' || ask === 'both');
  const ymax = Math.max(p0 * 1.5, D ? D(0) * 1.08 : 0, S ? S(xm) : 0), ymin = Math.min(0, S ? S(0) : 0, S ? S(x0 * 0.4) : 0);
  const fns = []; if (D) fns.push({f:x => x <= xm * s1 ? D(x) : NaN, color:'var(--accent)', label:xm * s1 >= x0 * 0.3 ? 'demand' : '', lx:x0 * 0.3}); if (S) fns.push({f:x => x <= xm * s1 ? S(x) : NaN, color:'var(--a3)', label:xm * s1 >= x0 * 1.35 ? 'supply' : '', lx:x0 * 1.35});
  const fills = []; if (s3 > 0 && showCS) fills.push({f:D, g:() => p0, a:0, b:xf, color:'var(--pos)', op:.32}); if (s3 > 0 && showPS) fills.push({f:() => p0, g:S, a:0, b:xf, color:'var(--a2)', op:.32});
  if (s3 > 0 && !showCS && !showPS) fills.push({f:() => p0, a:0, b:xf, color:'var(--muted)', op:.15});
  const texts = t > 0.999 ? [].concat(showCS ? [{x:x0 * 0.25, y:(p0 + D(x0 * 0.25)) / 2, t:'CS'}] : [], showPS ? [{x:x0 * 0.25, y:(p0 + S(x0 * 0.25)) / 2, t:'PS'}] : []) : [];
  G.innerHTML = plotSVG({x0:0, x1:xm, y0:ymin, y1:ymax, w, h:300, fns, fills, texts, hlines:t >= 0.3 ? [{y:p0, color:'var(--neg)', label:`p₀ = ${fmt(p0, 3)}`, b:xm}] : [], vlines:t >= 0.4 ? [{x:x0, color:'var(--muted)', label:`x₀ = ${fmt(x0, 3)}`}] : [], points:t >= 0.4 ? [{x:x0, y:p0, color:'var(--neg)'}] : [], aria:'demand, supply and surplus'});
  const R0 = p0 * x0, cs = D ? simpson(D, 0, x0, 2000) - R0 : null, ps = S ? R0 - simpson(S, 0, x0, 2000) : null;
  const rows = [u4Row('market price p₀', t >= 0.3 ? frBoth(p0) : '…'), u4Row('quantity x₀', t >= 0.4 ? frBoth(x0) : '…'), u4Row('p₀x₀ (money spent)', t >= 0.5 ? frBoth(R0) : '…')];
  if (showCS) rows.push(u4Row('∫₀<sup>x</sup> D dx so far', s3 > 0 ? fmt(simpson(D, 0, xf, 400), 4) : '…'), u4Row('CS = ∫D − p₀x₀', t > 0.999 ? `<b>${frBoth(cs)}</b>` : '…', true));
  if (showPS) rows.push(u4Row('∫₀<sup>x</sup> S dx so far', s3 > 0 ? fmt(simpson(S, 0, xf, 400), 4) : '…'), u4Row('PS = p₀x₀ − ∫S', t > 0.999 ? `<b>${frBoth(ps)}</b>` : '…', true));
  R.innerHTML = u4Tab(rows) + `<p class="note">${ask === 'eq' ? 'Equilibrium: the price where demand and supply cross; the grey rectangle is p₀x₀, the money that changes hands.' : showCS && showPS ? 'Green: consumers\' surplus (buyers who would have paid more). Teal: producers\' surplus (sellers who would have accepted less).' : showCS ? 'Consumers\' surplus: buyers who would have paid more than p₀ keep the green area between the demand curve and the price line.' : 'Producers\' surplus: sellers who would have accepted less than p₀ gain the area between the price line and the supply curve.'}</p>` + (t > 0.999 ? `<p class="tip"><b>Answer:</b> ${it.ansText || ''}</p>` : '');
}
function u4Draw(pid, it, t){ if (pid === 'area' || pid === 'extra') return u4Riem(pid, it, t); if (pid === 'econ' && u4Eco(it)) return u4Surp(pid, it, t); return u4Acc(pid, it, t); }
const u4Load = pid => it => playLoop('u4' + pid, pid === 'area' || pid === 'extra' ? 5 : 4.5, t => u4Draw(pid, it, t), 1);

/* ---- new commerce and exam items (answers recomputed in tests/test04.py) ---- */
const SC = (f, w, x = {}) => Object.assign({f, w}, x);
const U4X = {
 anti:() => u4Book(['basic'], [
  u4New('Commerce', 'basic', 'Commerce', 'The marginal cost of making x units is MC = 3x² − 8x + 20 (₹ per unit). Find the variable cost ∫MC dx.', A('3*x^2-8*x+20', 'x^3 - 4*x^2 + 20*x', ['Integrate term by term: ∫3x² dx = x³, ∫8x dx = 4x², ∫20 dx = 20x', 'The constant C is the fixed cost: it does not change with x']), {biz:'Cost accountants rebuild the cost function from marginal cost; the "+ C" is the fixed cost (rent, salaries) paid even at zero output.'}),
  u4New('Commerce', 'basic', 'Commerce', 'A start-up\'s monthly profit grows at the rate P′(t) = 1200√t rupees per month (t in months). Find P(t) up to a constant.', A('1200*sqrt(t)', '800*t^(3/2)', ['√t = t<sup>1/2</sup>: ∫t<sup>1/2</sup> dt = t<sup>3/2</sup>/(3/2) = ⅔t<sup>3/2</sup>', '1200 × ⅔ = 800'], {v:'t'}), {biz:'Managers track growth rates month by month; integrating the rate gives the total built up.'}),
  u4New('Commerce', 'basic', 'Commerce', 'Downloads of a new app grow at S′(t) = 50e<sup>0.1t</sup> a day. Find S(t) up to a constant.', A('50*e^(0.1*t)', '500*e^(0.1*t)', ['∫e<sup>kt</sup> dt = e<sup>kt</sup>/k with k = 0.1', '50 ÷ 0.1 = 500'], {v:'t'}), {biz:'Exponential growth in sales or users: the total is the rate divided by the growth constant.'}),
  u4New('Exam', 'basic', 'Exam style', `Evaluate ${I('(x-2/x)^2')}.`, A('(x-2/x)^2', 'x^3/3 - 4*x - 4/x', ['Square first: x² − 2·x·(2/x) + 4/x² = x² − 4 + 4x<sup>−2</sup>', '∫x² dx = x³/3, ∫4 dx = 4x, ∫4x<sup>−2</sup> dx = 4x<sup>−1</sup>/(−1) = −4/x'])),
  u4New('Exam', 'basic', 'Exam style', 'Find f(x) if f′(x) = 4x³ − 6 and f(2) = 1.', Fn('f(x)', 'x^4 - 6*x - 3', ['f′(x) = 4x³ − 6', 'f(2) = 1'], ['f(x) = ∫(4x³ − 6) dx = x⁴ − 6x + C', 'f(2) = 16 − 12 + C = 1 ⇒ C = −3']), {sc:{f:'4*x^3-6'}}),
  u4New('Exam', 'basic', 'Exam style', 'A curve has slope 2x + 3 at every point (x, y) and passes through (1, 6). Find its equation.', Fn('y', 'x^2 + 3*x + 2', ['dy/dx = 2x + 3', 'through (1, 6)'], ['y = ∫(2x + 3) dx = x² + 3x + C (one curve of the family for each C)', 'At (1, 6): 6 = 1 + 3 + C ⇒ C = 2']), {sc:{f:'2*x+3'}})]),
 sub:() => u4Book(['sub'], [
  u4New('Commerce', 'sub', 'Commerce', 'Marginal cost MC = 300/(2x + 1) and the fixed cost is ₹5,000. Find the total cost C(x).', Fn('C(x)', '150*log(2*x+1) + 5000', ['MC = 300/(2x + 1)', 'C(0) = 5000'], ['Linear rule: ∫300/(2x + 1) dx = 300 × ½ log|2x + 1| = 150 log(2x + 1) (x ≥ 0)', 'C(x) = 150 log(2x + 1) + K; C(0) = 150 log 1 + K = K = 5000']), {sc:SC('300/(2*x+1)', [0, 10]), biz:'A falling marginal cost (economies of scale): the log-shaped cost curve rises more and more slowly.'}),
  u4New('Commerce', 'sub', 'Commerce', 'After an advertising campaign, sales grow at S′(t) = 40t/(t² + 9) thousand units a week. Find S(t) if S(0) = 0.', Fn('S(t)', '20*log((t^2+9)/9)', ['S′(t) = 40t/(t² + 9)', 'S(0) = 0'], ['Put u = t² + 9 ⇒ du = 2t dt: ∫40t/(t² + 9) dt = 20∫du/u = 20 log(t² + 9)', 'S(0) = 20 log 9 + K = 0 ⇒ K = −20 log 9', 'S(t) = 20 log(t² + 9) − 20 log 9 = 20 log[(t² + 9)/9]'], {v:'t'}), {sc:SC('40*t/(t^2+9)', [0, 10], {v:'t'}), biz:'The campaign\'s effect fades: weekly sales growth rises then falls, and total extra sales keep growing ever more slowly.'}),
  u4New('Exam', 'sub', 'Exam style', `Evaluate ${I('x^2/(x^3+5)')}.`, A('x^2/(x^3+5)', '1/3*log(abs(x^3+5))', ['Put t = x³ + 5 ⇒ dt = 3x² dx ⇒ x² dx = dt/3', '(1/3)∫dt/t = (1/3) log|t|; put t = x³ + 5 back'])),
  u4New('Exam', 'sub', 'Exam style', `Evaluate ${I('(2*x+1)/sqrt(x^2+x+3)')}.`, A('(2*x+1)/sqrt(x^2+x+3)', '2*sqrt(x^2+x+3)', ['Put t = x² + x + 3 ⇒ dt = (2x + 1) dx', '∫dt/√t = ∫t<sup>−1/2</sup> dt = 2√t'])),
  u4New('Exam', 'sub', 'Exam style', `Evaluate ${I('x*e^(x^2)')}.`, A('x*e^(x^2)', '1/2*e^(x^2)', ['Put t = x² ⇒ dt = 2x dx ⇒ x dx = dt/2', '½∫e<sup>t</sup> dt = ½e<sup>t</sup>']))]),
 pf:() => u4Book(['pf'], [
  u4New('Commerce', 'pf', 'Commerce', 'Marginal cost (₹ thousand) is MC = 10/[(x + 1)(x + 2)] and the fixed cost is 50. Find C(x).', Fn('C(x)', '10*log(2*(x+1)/(x+2)) + 50', ['MC = 10/[(x + 1)(x + 2)]', 'C(0) = 50'], ['10/[(x + 1)(x + 2)] = A/(x + 1) + B/(x + 2): x = −1 ⇒ A = 10; x = −2 ⇒ B = −10', '∫MC dx = 10 log(x + 1) − 10 log(x + 2) + K = 10 log[(x + 1)/(x + 2)] + K', 'C(0) = 10 log ½ + K = 50 ⇒ K = 50 + 10 log 2', 'C(x) = 10 log[2(x + 1)/(x + 2)] + 50']), {sc:SC('10/((x+1)*(x+2))', [0, 10]), biz:'Here MC shrinks quickly, so total cost levels off near 50 + 10 log 2 ≈ 56.93 (₹ thousand): extra output costs almost nothing more.'}),
  u4New('Commerce', 'pf', 'Commerce', 'Marginal revenue (₹ lakh) is MR = 12/[(x + 1)(x + 4)] with R(0) = 0. Find R(x).', Fn('R(x)', '4*log(4*(x+1)/(x+4))', ['MR = 12/[(x + 1)(x + 4)]', 'R(0) = 0'], ['12/[(x + 1)(x + 4)] = A/(x + 1) + B/(x + 4): x = −1 ⇒ A = 12/3 = 4; x = −4 ⇒ B = 12/(−3) = −4', 'R(x) = 4 log(x + 1) − 4 log(x + 4) + K', 'R(0) = −4 log 4 + K = 0 ⇒ K = 4 log 4', 'R(x) = 4 log[4(x + 1)/(x + 4)]']), {sc:SC('12/((x+1)*(x+4))', [0, 12]), biz:'A saturating market: each extra unit brings less revenue, and R(x) approaches 4 log 4 ≈ 5.55 lakh.'}),
  u4New('Exam', 'pf', 'Exam style', 'Integrate (x + 5)/(x² + x − 6).', A('(x+5)/(x^2+x-6)', '7/5*log(abs(x-2)) - 2/5*log(abs(x+3))', ['x² + x − 6 = (x − 2)(x + 3): x + 5 = A(x + 3) + B(x − 2)', 'x = 2: 7 = 5A ⇒ A = 7/5; x = −3: 2 = −5B ⇒ B = −2/5', '∫[A/(x − 2) + B/(x + 3)] dx'])),
  u4New('Exam', 'pf', 'Exam style', 'Integrate x²/(x² − 1).', A('x^2/(x^2-1)', 'x + 1/2*log(abs((x-1)/(x+1)))', ['Improper (degree 2 over 2): divide. x²/(x² − 1) = 1 + 1/(x² − 1)', '1/[(x − 1)(x + 1)] = ½/(x − 1) − ½/(x + 1)', '∫ = x + ½ log|x − 1| − ½ log|x + 1| = x + ½ log|(x − 1)/(x + 1)|']))]),
 parts:() => u4Book(['parts'], [
  u4New('Commerce', 'parts', 'Commerce', 'A new product earns revenue at R′(t) = 100te<sup>−0.5t</sup> (₹ thousand per month, t in months). Find the total revenue R(t) with R(0) = 0.', Fn('R(t)', '400 - 200*(t+2)*e^(-0.5*t)', ['R′(t) = 100te<sup>−0.5t</sup>', 'R(0) = 0'], ['ILATE: t first, e<sup>−0.5t</sup> second; ∫e<sup>−0.5t</sup> dt = −2e<sup>−0.5t</sup>', '∫100te<sup>−0.5t</sup> dt = 100[−2te<sup>−0.5t</sup> − ∫(−2e<sup>−0.5t</sup>) dt] = 100[−2te<sup>−0.5t</sup> − 4e<sup>−0.5t</sup>]', '= −200(t + 2)e<sup>−0.5t</sup> + K; R(0) = −400 + K = 0 ⇒ K = 400'], {v:'t'}), {sc:SC('100*t*e^(-0.5*t)', [0, 14], {v:'t'}), biz:'A product life cycle: monthly revenue rises, peaks at t = 2 and fades; total revenue levels off at ₹400 thousand.'}),
  u4New('Commerce', 'parts', 'Commerce', 'Marginal cost (₹ thousand) is MC = log(x + 1) and the fixed cost is 100. Find C(x).', Fn('C(x)', '(x+1)*log(x+1) - x + 100', ['MC = log(x + 1)', 'C(0) = 100'], ['By parts with log(x + 1) first and 1 second: x log(x + 1) − ∫x/(x + 1) dx', 'x/(x + 1) = 1 − 1/(x + 1) ⇒ ∫ = x − log(x + 1)', 'So ∫MC dx = (x + 1) log(x + 1) − x + K; C(0) = 0 + K = 100']), {sc:SC('log(x+1)', [0, 10]), biz:'A rising marginal cost (overtime, scarce inputs) makes the total cost curve bend upwards.'}),
  u4New('Exam', 'parts', 'Exam style', 'Integrate x³ log x.', A('x^3*log(x)', 'x^4/4*log(x) - x^4/16', ['ILATE: log x first, x³ second (∫ = x⁴/4)', 'log x·x⁴/4 − ∫(1/x)(x⁴/4) dx = (x⁴/4) log x − ∫x³/4 dx', '∫x³/4 dx = x⁴/16'])),
  u4New('Exam', 'parts', 'Exam style', `Evaluate ${I('e^x*(1/x - 1/x^2)')}.`, A('e^x*(1/x - 1/x^2)', 'e^x/x', ['f(x) = 1/x ⇒ f′(x) = −1/x²: the bracket is f + f′', '∫e<sup>x</sup>[f + f′] dx = e<sup>x</sup>f(x)'])),
  u4New('Exam', 'parts', 'Exam style', 'Integrate xe<sup>−x</sup>.', A('x*e^(-x)', '-(x+1)*e^(-x)', ['ILATE: x first, e<sup>−x</sup> second (∫ = −e<sup>−x</sup>)', 'x(−e<sup>−x</sup>) − ∫1·(−e<sup>−x</sup>) dx = −xe<sup>−x</sup> − e<sup>−x</sup>']))]),
 area:() => u4Book(['area', 'defn'], [
  u4New('Commerce', 'area', 'Commerce', 'MR = 50 − 2x (₹ per unit). Find the extra revenue when sales rise from 10 to 20 units.', D('50-2*x', 10, 20, '200', ['Extra revenue = ∫ MR dx over the extra units', 'F(x) = 50x − x²', 'F(20) − F(10) = (1000 − 400) − (500 − 100) = 600 − 400'], {find:'extra revenue (₹)'}), {biz:'Total revenue between two sales levels is the area under the MR curve: a pricing team uses it to judge whether a bigger order is worth it.'}),
  u4New('Commerce', 'area', 'Commerce', 'MC = 3x² + 2x + 5 (₹ thousand). Find the extra cost of raising output from 2 to 4 units.', D('3*x^2+2*x+5', 2, 4, '78', ['Extra cost = ∫<sub>2</sub><sup>4</sup> MC dx (the fixed cost cancels)', 'F(x) = x³ + x² + 5x', 'F(4) − F(2) = (64 + 16 + 20) − (8 + 4 + 10) = 100 − 22'], {find:'extra cost (₹ thousand)'}), {biz:'Before taking a larger order, a firm compares this extra cost with the extra revenue.'}),
  u4New('Commerce', 'area', 'Commerce', 'A shop sells at the rate s(t) = 100 + 20t units a month. How many units does it sell in the first 3 months?', D('100+20*t', 0, 3, '390', ['Total = ∫<sub>0</sub><sup>3</sup>(100 + 20t) dt', 'F(t) = 100t + 10t²', 'F(3) − F(0) = 300 + 90'], {v:'t', find:'units sold'}), {biz:'Integrating a sales rate over time gives the units to stock: the basis of inventory planning.'}),
  u4New('Exam', 'area', 'Exam style', 'Find the area bounded by y = x² − 4x and the x-axis.', D('x^2-4*x', 0, 4, '32/3', ['x² − 4x = x(x − 4): roots 0 and 4, and the curve is below the axis between them', '∫<sub>0</sub><sup>4</sup>(x² − 4x) dx = [x³/3 − 2x²]<sub>0</sub><sup>4</sup> = 64/3 − 32 = −32/3', 'Area = the size of the integral'], {find:'the area (square units)'})),
  u4New('Exam', 'defn', 'Exam style', `Evaluate ${I('log(x)/x', 1, 'e')}.`, D('log(x)/x', 1, 'e', '1/2', ['Put t = log x ⇒ dt = dx/x; x = 1 → t = 0, x = e → t = 1', '∫<sub>0</sub><sup>1</sup>t dt = [t²/2]<sub>0</sub><sup>1</sup>']))]),
 econ:() => u4Book(['econ'], [
  u4New('Commerce', 'econ', 'Commerce', 'Demand for cinema tickets: p = 50 − 2x (x in hundreds). The ticket price is ₹30. Find the consumers\' surplus.', Cv('CS', '100', ['30 = 50 − 2x ⇒ x₀ = 10; p₀x₀ = 300', '∫<sub>0</sub><sup>10</sup>(50 − 2x) dx = 500 − 100 = 400', 'CS = 400 − 300 (a triangle: ½ × 10 × 20)'], {given:['p = 50 − 2x', 'p₀ = 30']}), {sc:{eco:{D:D2(50, 2), x0:10, p0:30, ask:'CS'}}, biz:'Cinemas, airlines and apps price in tiers to capture part of this surplus from the buyers who would pay more.'}),
  u4New('Commerce', 'econ', 'Commerce', 'Supply of mangoes: p = 10 + x² (x in tonnes). The market price is ₹26 a kg. Find the producers\' surplus.', Cv('PS', '128/3', ['26 = 10 + x² ⇒ x₀ = 4; p₀x₀ = 104', '∫<sub>0</sub><sup>4</sup>(10 + x²) dx = 40 + 64/3 = 184/3', 'PS = 104 − 184/3'], {given:['p = 10 + x²', 'p₀ = 26']}), {sc:{eco:{S:S2(10, 0, 1), x0:4, p0:26, ask:'PS'}}, biz:'Growers who could have sold for less earn this extra; a fall in the market price shrinks it.'}),
  u4New('Commerce', 'econ', 'Commerce', 'Demand p = 40 − x and supply p = 10 + 2x. Find the consumers\' and producers\' surplus at equilibrium.', C('CS, PS', NaN, ['Equilibrium: 40 − x = 10 + 2x ⇒ x₀ = 10, p₀ = 30; p₀x₀ = 300', 'CS = ∫<sub>0</sub><sup>10</sup>(40 − x) dx − 300 = 350 − 300 = 50', 'PS = 300 − ∫<sub>0</sub><sup>10</sup>(10 + 2x) dx = 300 − 200 = 100', 'Answer: <b>CS = 50, PS = 100</b>'], {check:chkNums([50, 100]), ph:'CS, PS', ansText:'CS = 50, PS = 100', given:['D: p = 40 − x', 'S: p = 10 + 2x']}), {sc:{eco:{D:D2(40, 1), S:S2(10, 2), x0:10, p0:30, ask:'both'}}, biz:'Total surplus CS + PS = 150 measures what the market is worth to both sides; a tax or a price cap reduces it.'}),
  u4New('Commerce', 'econ', 'Commerce', 'MR = 100 − 4x with R(0) = 0. Find the revenue function R(x).', Fn('R(x)', '100*x - 2*x^2', ['MR = 100 − 4x', 'R(0) = 0'], ['R(x) = ∫(100 − 4x) dx = 100x − 2x² + K', 'R(0) = 0 ⇒ K = 0. (Demand p = R/x = 100 − 2x; revenue is largest where MR = 0, at x = 25.)']), {sc:SC('100-4*x', [0, 30]), biz:'Revenue stops rising when MR = 0: selling beyond 25 units at this demand lowers total revenue.'})]),
 extra:() => u4Book(['prop'])};
const U4GEN = {anti:['basic'], sub:['sub'], pf:['pf'], parts:['parts'], area:['defn', 'area'], econ:['econ'], extra:['prop']};
const U4HEAD = {anti:['Watch F build up from f', 'the area under f piles up into F'], sub:['Watch the answer build up', 'area under the integrand = rise of the answer'],
  pf:['Watch the log answer build up', 'area under the rational function = rise of the answer'], parts:['Watch the by-parts answer build up', 'area under the product = rise of the answer'],
  area:['Watch the rectangles close in', 'n doubles, then the exact area fills in'], econ:['Watch the market (or the total) build up', 'curves, price line, then the surplus fills in'], extra:['Watch the property at work', 'rectangles, then the exact area']};
const U4BIZ = {
  anti:[['Cost from marginal cost', 'Accountants know the cost of one more unit (MC). Integrating gives total cost; the constant is the fixed cost paid even at zero output.'], ['Totals from rates', 'Sales per day, profit per month, users per week: integrate the rate to get the running total.'], ['Choosing C', 'One condition (a fixed cost, a known total) picks the one curve of the family that fits the business.']],
  sub:[['Linear rule in pricing models', 'Cost or demand formulas in ax + b (a rate after a fixed fee) integrate with the 1/a rule.'], ['Advertising and diffusion', 'Sales growth like 2t/(t² + c) integrates to a log: the effect keeps growing, but more and more slowly.'], ['Change of units', 'Substitution is a change of variable — like switching from units to batches, or from months to quarters.']],
  pf:[['Saturating markets', 'MR or MC shaped like k/[(x + a)(x + b)] splits into simple pieces; the total levels off — a market close to saturation.'], ['Learning-curve costs', 'Costs that fall with experience are often rational functions of output; partial fractions turn them into logs.'], ['Operations research', 'Stock-out and waiting-line models use the same rational-function integrals.']],
  parts:[['Product life cycle', 'Revenue rates like te<sup>−kt</sup> (rise, peak, fade) are integrated by parts to get lifetime revenue.'], ['Value of a growing stream', 'Discounting a cash flow that grows with time, ∫t e<sup>−rt</sup> dt, is a by-parts integral (Ch 9 ideas).'], ['Log-shaped costs', '∫log(x + 1) dx appears when marginal cost grows slowly with output.']],
  area:[['Revenue between two sales levels', '∫ of MR from a to b = the extra revenue; ∫ of MC = the extra cost. Compare them before taking an order.'], ['Totals over time', 'Units sold, energy used, interest earned: the area under a rate curve over a period.'], ['Riemann sums in practice', 'Spreadsheets add rate × time-step in small pieces — exactly the rectangles above.']],
  econ:[['Total cost and revenue', 'C(x) = ∫MC dx + fixed cost; R(x) = ∫MR dx with R(0) = 0; then AC = C/x and price p = R/x.'], ['Consumers\' surplus', 'The value buyers get above what they pay. Discounts, tiered pricing and sales are ways firms try to capture it.'], ['Producers\' surplus and policy', 'Taxes, subsidies and price controls shift p₀ and change both surpluses — governments measure the loss this way.']],
  extra:[['Symmetry saves work', 'P4/P5 swap a hard integral for an easy one; analysts use the same trick for symmetric demand or seasonal patterns.'], ['Piecewise rates', 'Tax slabs, electricity tariffs and bulk discounts are piecewise: split the integral at each corner (P3).'], ['Even and odd parts', 'Gains and losses that cancel over a symmetric period (an odd pattern) add to zero — that is P8.']]};
Object.keys(U4X).forEach(k => { const r0 = RD[k];
  RD[k] = () => r0() + `<section class="panel"><h2>${U4HEAD[k][0]}</h2>
   <p class="note">Pick an example below: it loads into this picture. Press Play or drag the slider to watch the working build up.</p>
   ${player('u4' + k, U4HEAD[k][1])}
   <div class="scene"><div id="u4G-${k}"></div><div id="u4R-${k}"></div></div>
   <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
   ${xbox('u4' + k, {items:U4X[k], gen:u4Gen(U4GEN[k]), load:u4Load(k), label:'Examples', preGen:3})}</section>
  <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${U4BIZ[k].map(([t, x]) => bizCard(t, x)).join('')}</div></section>`; });
