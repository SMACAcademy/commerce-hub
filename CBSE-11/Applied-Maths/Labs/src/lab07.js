/* ================= Chapter 7 · Calculus: limits, continuity, derivatives ================= */
const LN = Math.log;
const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)] || c).join('');
const num = x => fr(x);
const xm = a => a < 0 ? `x + ${fr(-a)}` : `x − ${fr(a)}`;
const pm = v => v < 0 ? `+ ${fr(-v)}` : `− ${fr(v)}`; // shows  − v
const lin = (m, c) => { const mm = m === 1 ? 'x' : m === -1 ? '−x' : `${fr(m)}x`; return m === 0 ? fr(c) : c === 0 ? mm : `${mm} ${c < 0 ? '−' : '+'} ${fr(Math.abs(c))}`; };
const quad = (a, b, c) => { let s = ''; const t = (k, v) => { if (!k) return; const sg = k < 0 ? '−' : '+', ab = Math.abs(k); s += (s ? ` ${sg} ` : (k < 0 ? '−' : '')) + (ab === 1 && v ? '' : fr(ab)) + v; }; t(a, 'x²'); t(b, 'x'); t(c, ''); return s || '0'; };
const DNE = /not|dne|no\b|doesn|undef|∄/i;
const chkDNE = v => DNE.test(v) ? 'ok' : (String(v).trim() ? 'no' : 'blank');
const chkYes = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|cont|continuous|true)/.test(s) && !/not|dis/.test(s); return y === yes ? 'ok' : 'no'; };

/* ---------- plotting ---------- */
function plotFn(o){
  const W = o.w || Math.max(300, Math.min(760, $('#main').clientWidth - 44)), H = o.h || 300, L = 40, R = 14, T = 12, B = 30;
  const {x0, x1, y0, y1} = o, X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => H - B - (y - y0) / (y1 - y0) * (H - B - T);
  let g = '', tx = '';
  niceTicks(y0, y1, 6).filter(t => t >= y0 && t <= y1).forEach(t => { g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/>`; tx += `<text x="${L - 5}" y="${Y(t) + 4}" text-anchor="end">${fmt(t, 3)}</text>`; });
  niceTicks(x0, x1, Math.max(4, Math.round(W / 80))).filter(t => t >= x0 && t <= x1).forEach(t => { g += `<line class="gridl" y1="${T}" y2="${H - B}" x1="${X(t)}" x2="${X(t)}"/>`; tx += `<text x="${X(t)}" y="${H - B + 16}" text-anchor="middle">${fmt(t, 3)}</text>`; });
  if (y0 < 0 && y1 > 0) g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/>`;
  if (x0 < 0 && x1 > 0) g += `<line class="axis" y1="${T}" y2="${H - B}" x1="${X(0)}" x2="${X(0)}"/>`;
  (o.vlines || []).forEach(v => g += `<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - B}" style="stroke:var(--muted);stroke-dasharray:4 4"/>`);
  (o.fns || []).forEach(F => {
    const N = 500, span = y1 - y0; let d = '', pen = false, prev = null;
    for (let i = 0; i <= N; i++){
      const x = x0 + (x1 - x0) * i / N, y = F.f(x);
      const ok = isFinite(y) && y > y0 - span * 3 && y < y1 + span * 3 && !(F.skip && F.skip(x, (x1 - x0) / N));
      if (!ok || (prev != null && Math.abs(y - prev) > span * 0.6)){ pen = false; prev = ok ? y : null; if (!ok) continue; }
      const yc = Math.max(y0 - span, Math.min(y1 + span, y));
      d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(yc).toFixed(1)}`; pen = true; prev = y;
    }
    g += `<path d="${d}" fill="none" style="stroke:${F.color || 'var(--accent)'};stroke-width:${F.wd || 2.4};stroke-linejoin:round" ${F.dash ? `stroke-dasharray="${F.dash}"` : ''}/>`;
  });
  (o.dots || []).forEach(p => { if (isFinite(p.y) && p.y >= y0 - (y1 - y0) && p.y <= y1 + (y1 - y0)) g += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r || 5}" style="fill:${p.open ? 'var(--paper)' : (p.color || 'var(--ink)')};stroke:${p.color || 'var(--ink)'};stroke-width:2"><title>${p.t || ''}</title></circle>`; });
  (o.labels || []).forEach(l => g += `<text x="${X(l.x)}" y="${Y(l.y)}" style="fill:${l.color || 'var(--ink)'};font-weight:600;font-size:12px" text-anchor="${l.anchor || 'start'}">${l.t}</text>`);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="${o.aria || 'graph'}"><defs><clipPath id="clp${o.id || ''}"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - B - T}"/></clipPath></defs><g clip-path="url(#clp${o.id || ''})">${g}</g>${tx}</svg>`;
}

/* ---------- templates ---------- */
const T7 = {
  custom(o){ return o; },
  limStd({n, a}){
    const v = n * Math.pow(a, n - 1), an = Math.pow(a, n), ex = `(x${sup(n)} ${pm(an)})/(${xm(a)})`;
    return {given:[`lim x→${num(a)} ${ex}`], find:'the limit',
      steps:[`Substitute x = ${num(a)}: numerator ${num(an)} − ${a < 0 ? `(${num(an)})` : num(an)} = 0 and denominator 0 ⇒ 0/0, so simplify first.`, `Write ${num(an)} = ${a < 0 ? `(${num(a)})` : num(a)}${sup(n)}: the limit has the form ${F('xⁿ − aⁿ', 'x − a')} with n = ${n}, a = ${num(a)}.`, `Standard result: lim = n·a${sup('n-1')} = ${n} × ${a < 0 ? `(${num(a)})` : num(a)}${sup(n - 1)} = ${n} × ${num(Math.pow(a, n - 1))}`, `Answer: <b>${num(v)}</b>`],
      ans:v, ansText:num(v)};
  },
  limRatio({m, n, a, show}){
    const v = (m * Math.pow(a, m - 1)) / (n * Math.pow(a, n - 1));
    return {given:[show], find:'the limit',
      steps:['Substitution gives 0/0.', `Divide the top and the bottom by (x − ${num(a)}): each becomes ${F('xⁿ − aⁿ', 'x − a')} form.`, `lim = ${F(`${m}·(${num(a)})${sup(m - 1)}`, `${n}·(${num(a)})${sup(n - 1)}`)} = ${F(num(m * Math.pow(a, m - 1)), num(n * Math.pow(a, n - 1)))}`, `Answer: <b>${num(v)}</b>`],
      ans:v, ansText:num(v)};
  },
  limFact({p, q, show}){ // (x−p)(x−q)/(x−p) → p − q
    const v = p - q;
    return {given:[`lim x→${num(p)} ${show}`], find:'the limit',
      steps:[`Substitute x = ${num(p)}: numerator = ${num(p * p - (p + q) * p + p * q)}, denominator = 0 ⇒ 0/0, so (x − ${num(p)}) is a factor of both.`, `Factorise: x² ${-(p + q) < 0 ? '−' : '+'} ${num(Math.abs(p + q))}x ${p * q < 0 ? '−' : '+'} ${num(Math.abs(p * q))} = (x − ${num(p)})(x ${-q < 0 ? '−' : '+'} ${num(Math.abs(q))})`.replace('+ 0x ', '').replace('− 0x ', ''), `Cancel (x − ${num(p)}) (allowed since x ≠ ${num(p)} while approaching): lim (x ${-q < 0 ? '−' : '+'} ${num(Math.abs(q))})`, `Substitute: ${num(p)} ${-q < 0 ? '−' : '+'} ${num(Math.abs(q))} = <b>${num(v)}</b>`],
      ans:v, ansText:num(v)};
  },
  limExp({k, base}){
    const v = base ? k * LN(base) : k, B = base ? String(base) : 'e', top = `${B}${sup(k)}ˣ − 1`;
    return {given:[`lim x→0 (${top})/x`], find:'the limit',
      steps:[`Substitution: (${B}⁰ − 1)/0 = 0/0.`, `Multiply and divide by ${k}: ${F(top, `${k}x`)} × ${k}`, `Standard result ${base ? 'lim (aᵗ − 1)/t = log a' : 'lim (eᵗ − 1)/t = 1'} with t = ${k}x → 0`, `= ${k} × ${base ? `log ${base} ≈ ${fmt(v, 4)}` : '1'}`, `Answer: <b>${base ? `${k} log ${base}` : k}</b>`],
      ans:v, ansText:base ? `${k} log ${base} ≈ ${fmt(v, 4)}` : String(k), ph:base ? `e.g. ${k}log${base}` : 'number'};
  },
  lr({L, R, a, sameAt = 'R', show}){ // pieces [m,c] linear OR [a,b,c] quadratic
    const ev = (p, x) => p.length === 3 ? p[0] * x * x + p[1] * x + p[2] : p[0] * x + p[1], ps = p => p.length === 3 ? quad(...p) : lin(...p);
    const lh = ev(L, a), rh = ev(R, a), ok = Math.abs(lh - rh) < 1e-9;
    return {given:[show || `f(x) = ${ps(L)} (x < ${num(a)}); ${ps(R)} (x ≥ ${num(a)})`], find:`lim x→${num(a)} f(x)`,
      steps:[`Different formulas on each side of ${num(a)} ⇒ find LHL and RHL separately.`, `LHL = lim x→${num(a)}⁻ (${ps(L)}) = ${num(lh)}`, `RHL = lim x→${num(a)}⁺ (${ps(R)}) = ${num(rh)}`, ok ? `LHL = RHL = ${num(lh)} ⇒ the limit exists.` : `${num(lh)} ≠ ${num(rh)} ⇒ the limit does NOT exist (the graph jumps).`, `Answer: <b>${ok ? num(lh) : 'does not exist'}</b>`],
      ans:ok ? lh : NaN, ansText:ok ? num(lh) : 'does not exist', check:ok ? null : chkDNE, ph:'value or DNE'};
  },
  findK({Lm, Lc, Rm, Rc, a, kIn = 'Lm', eqSide = 'L'}){
    // pieces m x + c; one of the four coefficients is k
    const known = {Lm, Lc, Rm, Rc}; const side = kIn[0], co = kIn[1];
    const lStr = side === 'L' ? (co === 'm' ? `kx ${Lc < 0 ? '−' : '+'} ${num(Math.abs(Lc))}` : `${lin(Lm, 0)} + k`) : lin(Lm, Lc);
    const rStr = side === 'R' ? (co === 'm' ? `kx ${Rc < 0 ? '−' : '+'} ${num(Math.abs(Rc))}` : `${lin(Rm, 0)} + k`) : lin(Rm, Rc);
    const other = side === 'L' ? Rm * a + Rc : Lm * a + Lc;
    const k = co === 'm' ? (other - (side === 'L' ? Lc : Rc)) / a : other - (side === 'L' ? Lm : Rm) * a;
    const kSide = side === 'L' ? (co === 'm' ? `${num(a)}k ${Lc < 0 ? '−' : '+'} ${num(Math.abs(Lc))}` : `${num(Lm * a)} + k`) : (co === 'm' ? `${num(a)}k ${Rc < 0 ? '−' : '+'} ${num(Math.abs(Rc))}` : `${num(Rm * a)} + k`);
    return {given:[`f(x) = ${lStr} (x ${eqSide === 'L' ? '≤' : '<'} ${num(a)}); ${rStr} (x ${eqSide === 'L' ? '>' : '≥'} ${num(a)})`, `f continuous at x = ${num(a)}`], find:'k',
      steps:[`For continuity at ${num(a)}: LHL = RHL = f(${num(a)}).`, `LHL = ${side === 'L' ? kSide : num(other)}${eqSide === 'L' ? ` (= f(${num(a)}), the "≤" piece)` : ''}`, `RHL = ${side === 'R' ? kSide : num(other)}${eqSide === 'R' ? ` (= f(${num(a)}), the "≥" piece)` : ''}`, `Equate: ${kSide} = ${num(other)}`, `Answer: <b>k = ${num(k)}</b>`],
      ans:k, ansText:num(k), ph:'k'};
  },
  fp({a, b, c, x0}){
    const d = 2 * a * x0 + b;
    return {given:[`f(x) = ${quad(a, b, c)}`], find:`f′(x) by first principle, then f′(${num(x0)})`,
      steps:[`Definition: f′(x) = lim h→0 ${F('f(x + h) − f(x)', 'h')}`, `f(x + h) = ${a !== 0 ? `${a === 1 ? '' : num(a)}(x + h)² ` : ''}${b ? `${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : num(Math.abs(b))}(x + h) ` : ''}${c ? `${c < 0 ? '−' : '+'} ${num(Math.abs(c))}` : ''}= ${quad(a, b, c)} + ${num(2 * a)}xh + ${num(a)}h² ${b ? `${b < 0 ? '−' : '+'} ${num(Math.abs(b))}h` : ''}`.replace('+ 1h²', '+ h²'), `f(x + h) − f(x) = ${num(2 * a)}xh + ${num(a)}h² ${b ? `${b < 0 ? '−' : '+'} ${num(Math.abs(b))}h` : ''}`, `Divide by h: ${num(2 * a)}x + ${num(a)}h ${b ? `${b < 0 ? '−' : '+'} ${num(Math.abs(b))}` : ''}; let h → 0: f′(x) = ${lin(2 * a, b)}`, `f′(${num(x0)}) = ${num(2 * a)}(${num(x0)}) ${b ? `${b < 0 ? '−' : '+'} ${num(Math.abs(b))}` : ''} = <b>${num(d)}</b>`],
      ans:d, ansText:num(d)};
  },
  quot({p, q, r, s, x0}){ // (px+q)/(rx+s)
    const v = (p * s - q * r) / Math.pow(r * x0 + s, 2);
    return {given:[`y = (${lin(p, q)})/(${lin(r, s)})`], find:`dy/dx at x = ${num(x0)}`,
      steps:[`Quotient rule: ${F("u′v − uv′", 'v²')} with u = ${lin(p, q)} (u′ = ${num(p)}), v = ${lin(r, s)} (v′ = ${num(r)})`, `Numerator: ${num(p)}(${lin(r, s)}) − ${num(r)}(${lin(p, q)}) = ${num(p * s - q * r)} (the x-terms cancel)`, `dy/dx = ${F(num(p * s - q * r), `(${lin(r, s)})²`)}`, `At x = ${num(x0)}: ${F(num(p * s - q * r), `(${num(r * x0 + s)})²`)} = <b>${num(v)}</b>`],
      ans:v, ansText:num(v)};
  },
  chainLin({a, b, n, x0}){ // (ax+b)^n
    const v = n * a * Math.pow(a * x0 + b, n - 1);
    return {given:[`y = (${lin(a, b)})${sup(n)}`], find:`dy/dx at x = ${num(x0)}`,
      steps:[`Chain rule: outer (·)${sup(n)}, inner u = ${lin(a, b)}`, `dy/dx = ${n}(${lin(a, b)})${sup(n - 1)} × ${num(a)} = ${num(n * a)}(${lin(a, b)})${sup(n - 1)}`, `At x = ${num(x0)}: inner = ${num(a * x0 + b)} ⇒ ${num(n * a)} × ${num(a * x0 + b)}${sup(n - 1)} = ${num(n * a)} × ${num(Math.pow(a * x0 + b, n - 1))}`, `Answer: <b>${num(v)}</b>`],
      ans:v, ansText:num(v)};
  },
  poly({cs, x0}){ // cs: coefficients highest power first
    const deg = cs.length - 1, ds = cs.slice(0, -1).map((c, i) => c * (deg - i)), val = ds.reduce((s, c, i) => s + c * Math.pow(x0, deg - 1 - i), 0);
    const str = arr => { const d = arr.length - 1; let s = ''; arr.forEach((c, i) => { if (!c) return; const p = d - i, sg = c < 0 ? '−' : '+', ab = Math.abs(c); s += (s ? ` ${sg} ` : c < 0 ? '−' : '') + (ab === 1 && p ? '' : num(ab)) + (p ? 'x' + (p > 1 ? sup(p) : '') : ''); }); return s || '0'; };
    return {given:[`y = ${str(cs)}`], find:`dy/dx at x = ${num(x0)}`,
      steps:['Power rule term by term: d/dx (kxⁿ) = knxⁿ⁻¹; constants → 0', `dy/dx = ${str(ds)}`, `At x = ${num(x0)}: ${ds.map((c, i) => { const p = deg - 1 - i; return p === 0 ? `(${num(c)})` : `${num(c)}×(${num(x0)})${p > 1 ? sup(p) : ''}`; }).join(' + ')} = ${num(val)}`, `Answer: <b>${num(val)}</b>`],
      ans:val, ansText:num(val)};
  },
};

/* ---------- examples ---------- */
const EX7 = [
 {id:'l1', topic:'lim', src:'Book Ex 13', q:'Evaluate lim x→0 (6x² − 7x)/x.', tpl:T7.custom, p:{given:['(6x² − 7x)/x'], find:'limit as x → 0', ans:-7, ansText:'−7', steps:['Substitution gives 0/0.', 'Take x common: x(6x − 7)/x = 6x − 7 (x ≠ 0)', 'lim x→0 (6x − 7) = −7', 'Answer: <b>−7</b>']}},
 {id:'l2', topic:'lim', src:'Book Ex 18(i)', q:'Evaluate lim x→1 (x² + 2x − 3)/(x − 1).', tpl:T7.limFact, p:{p:1, q:-3, show:'(x² + 2x − 3)/(x − 1)'}},
 {id:'l3', topic:'lim', src:'Self-check', q:'Evaluate lim x→3 (x² − 9)/(x − 3).', tpl:T7.limFact, p:{p:3, q:-3, show:'(x² − 9)/(x − 3)'}},
 {id:'l4', topic:'lim', src:'Book Ex 18(ii)', q:'Evaluate lim x→1 (2x − 3)(√x − 1)/(2x² + x − 3).', tpl:T7.custom, p:{given:['(2x − 3)(√x − 1)/(2x² + x − 3)'], find:'limit as x → 1', ans:-0.1, ansText:'−1/10', steps:['At x = 1: 0/0.', '2x² + x − 3 = (2x + 3)(x − 1), and x − 1 = (√x − 1)(√x + 1)', `= lim ${F('(2x − 3)(√x − 1)', '(2x + 3)(√x − 1)(√x + 1)')} = lim ${F('2x − 3', '(2x + 3)(√x + 1)')}`, `Substitute x = 1: ${F('−1', '5 × 2')}`, 'Answer: <b>−1/10</b>']}},
 {id:'l5', topic:'std', src:'Book Ex 15(i)', q:'Evaluate lim x→2 (x⁴ − 16)/(x − 2).', tpl:T7.limStd, p:{n:4, a:2}},
 {id:'l6', topic:'std', src:'MCQ 7', q:'Evaluate lim x→2 (x³ − 8)/(x − 2).', tpl:T7.limStd, p:{n:3, a:2}},
 {id:'l7', topic:'std', src:'Self-check', q:'Evaluate lim x→1 (x⁷ − 1)/(x − 1).', tpl:T7.limStd, p:{n:7, a:1}},
 {id:'l8', topic:'std', src:'Book Ex 15(ii)', q:'Evaluate lim x→1 (x¹² − 1)/(x⁹ − 1).', tpl:T7.limRatio, p:{m:12, n:9, a:1, show:'(x¹² − 1)/(x⁹ − 1), x → 1'}},
 {id:'l9', topic:'std', src:'Book Ex 15(iii)', q:'Evaluate lim x→−2 (x³ + 8)/(x⁵ + 32). (The book misprints x → −3.)', tpl:T7.limRatio, p:{m:3, n:5, a:-2, show:'(x³ + 8)/(x⁵ + 32) = (x³ − (−2)³)/(x⁵ − (−2)⁵), x → −2'}},
 {id:'l10', topic:'std', src:'CYP 7.4', q:'Evaluate lim x→2 (x¹⁰ − 1024)/(x⁵ − 32).', tpl:T7.limRatio, p:{m:10, n:5, a:2, show:'(x¹⁰ − 2¹⁰)/(x⁵ − 2⁵), x → 2'}},
 {id:'l11', topic:'std', src:'Book Ex 15(iv)', q:'Evaluate lim x→0 [(1 + x)⁵ − 1]/x.', tpl:T7.custom, p:{given:['[(1 + x)⁵ − 1]/x'], find:'limit as x → 0', ans:5, ansText:'5', steps:['Put 1 + x = h; as x → 0, h → 1, and x = h − 1', `lim h→1 ${F('h⁵ − 1⁵', 'h − 1')}`, 'Standard form: n·aⁿ⁻¹ = 5 × 1⁴', 'Answer: <b>5</b>']}},
 {id:'l12', topic:'std', src:'Book Ex 16', q:'If lim x→2 (xⁿ − 2ⁿ)/(x − 2) = 80 and n ∈ N, find n.', tpl:T7.custom, p:{given:['lim = 80'], find:'n', ph:'n', ans:5, ansText:'5', steps:['Standard result: lim = n·2ⁿ⁻¹', 'n·2ⁿ⁻¹ = 80', 'Try n = 5: 5 × 2⁴ = 5 × 16 = 80 ✓', 'Answer: <b>n = 5</b>']}},
 {id:'l13', topic:'std', src:'Practice 16', q:'If lim x→a (x⁵ − a⁵)/(x − a) = 405, find a (enter the positive value).', tpl:T7.custom, p:{given:['lim = 405'], find:'a', ph:'a', ans:3, ansText:'3 (or −3)', steps:['5a⁴ = 405', 'a⁴ = 81', 'a = ±3', 'Answer: <b>a = 3 or −3</b>']}},
 {id:'l14', topic:'lim', src:'CYP 7.4 Q1a', q:'Evaluate lim x→1 [2/(1 − x²) + 1/(x − 1)].', tpl:T7.custom, p:{given:['2/(1 − x²) + 1/(x − 1)'], find:'limit as x → 1', ans:0.5, ansText:'1/2', steps:['Both terms blow up (∞ − ∞): combine into one fraction first.', '1/(x − 1) = −(1 + x)/(1 − x²)', `Sum = ${F('2 − 1 − x', '1 − x²')} = ${F('1 − x', '(1 − x)(1 + x)')} = ${F(1, '1 + x')}`, 'x → 1: 1/2', 'Answer: <b>1/2</b>']}},
 {id:'l15', topic:'lim', src:'Practice 15', q:'Evaluate lim x→1 [√(3 + x) − √(5 − x)]/(x² − 1).', tpl:T7.custom, p:{given:['[√(3 + x) − √(5 − x)]/(x² − 1)'], find:'limit as x → 1', ans:0.25, ansText:'1/4', steps:['At x = 1: (2 − 2)/0 = 0/0, with square roots ⇒ rationalise.', 'Multiply top and bottom by √(3 + x) + √(5 − x): numerator → (3 + x) − (5 − x) = 2(x − 1)', `= lim ${F('2(x − 1)', '(x − 1)(x + 1)(√(3 + x) + √(5 − x))')} = lim ${F(2, '(x + 1)(√(3 + x) + √(5 − x))')}`, `x = 1: ${F(2, '2 × (2 + 2)')} = 2/8`, 'Answer: <b>1/4</b>']}},
 {id:'e1', topic:'exp', src:'Book Ex 27', q:'Evaluate lim x→0 (e⁵ˣ − 1)/x.', tpl:T7.limExp, p:{k:5}},
 {id:'e2', topic:'exp', src:'Self-check', q:'Evaluate lim x→0 (e⁴ˣ − 1)/x.', tpl:T7.limExp, p:{k:4}},
 {id:'e3', topic:'exp', src:'Book Ex 28(ii)', q:'Evaluate lim x→0 (e³ˣ − e²ˣ)/x.', tpl:T7.custom, p:{given:['(e³ˣ − e²ˣ)/x'], find:'limit', ans:1, ansText:'1', steps:['Add and subtract 1: (e³ˣ − 1) − (e²ˣ − 1)', `= lim [${F('e³ˣ − 1', '3x')}·3 − ${F('e²ˣ − 1', '2x')}·2]`, '= 3 × 1 − 2 × 1', 'Answer: <b>1</b>']}},
 {id:'e4', topic:'exp', src:'Book Ex 28(iii)', q:'Evaluate lim x→0 (2ˣ − 1)/(√(1 + x) − 1). Type it like 2log2.', tpl:T7.custom, p:{given:['(2ˣ − 1)/(√(1 + x) − 1)'], find:'limit', ph:'e.g. 2log2', ans:2 * LN(2), ansText:'2 log 2 ≈ 1.3863', steps:['Rationalise the denominator: × (√(1 + x) + 1)/(√(1 + x) + 1) ⇒ denominator becomes (1 + x) − 1 = x', `= lim ${F('2ˣ − 1', 'x')} × (√(1 + x) + 1)`, '= log 2 × (1 + 1)', 'Answer: <b>2 log 2</b> (≈ 1.3863)']}},
 {id:'e5', topic:'exp', src:'Book Ex 28(i)', q:'Evaluate lim x→0 (9ˣ − 1)/(3ˣ − 1). (General form: (cˣ − 1)/(dˣ − 1) = log c/log d.)', tpl:T7.custom, p:{given:['(9ˣ − 1)/(3ˣ − 1)'], find:'limit', ans:2, ansText:'2', steps:['Divide the top and the bottom by x', `= ${F('lim (9ˣ − 1)/x', 'lim (3ˣ − 1)/x')} = ${F('log 9', 'log 3')}`, 'log 9 = log 3² = 2 log 3', 'Answer: <b>2</b>']}},
 {id:'e6', topic:'exp', src:'CYP 7.4 Q4', q:'Evaluate lim x→0 [log(3 + x) − log(3 − x)]/x.', tpl:T7.custom, p:{given:['[log(3 + x) − log(3 − x)]/x'], find:'limit', ans:2 / 3, ansText:'2/3', steps:['log(3 + x) = log 3 + log(1 + x/3), and log(3 − x) = log 3 + log(1 − x/3)', 'Numerator = log(1 + x/3) − log(1 − x/3)', `= lim [${F('log(1 + x/3)', 'x/3')}·${F(1, 3)} + ${F('log(1 − x/3)', '−x/3')}·${F(1, 3)}] (using lim log(1 + t)/t = 1)`, '= 1/3 + 1/3', 'Answer: <b>2/3</b>']}},
 {id:'e7', topic:'exp', src:'Practice 17', q:'Evaluate lim x→0 (eˣ − e⁻ˣ)/x.', tpl:T7.custom, p:{given:['(eˣ − e⁻ˣ)/x'], find:'limit', ans:2, ansText:'2', steps:['Add and subtract 1: (eˣ − 1) − (e⁻ˣ − 1)', `= ${F('eˣ − 1', 'x')} + ${F('e⁻ˣ − 1', '−x')}`, '= 1 + 1', 'Answer: <b>2</b>']}},
 {id:'e8', topic:'exp', src:'CYP 7.4 Q2', q:'Evaluate lim x→5 (3ˣ − 3⁵)/(x − 5). Type it like 243log3.', tpl:T7.custom, p:{given:['(3ˣ − 3⁵)/(x − 5)'], find:'limit', ph:'e.g. 243log3', ans:243 * LN(3), ansText:'3⁵ log 3 ≈ 266.96', steps:['Shift the point to 0: put x = 5 + h, h → 0', `${F('3⁵⁺ʰ − 3⁵', 'h')} = 3⁵ × ${F('3ʰ − 1', 'h')}`, 'lim (3ʰ − 1)/h = log 3', 'Answer: <b>3⁵ log 3 = 243 log 3</b> (≈ 266.96)']}},
 {id:'h1', topic:'lr', src:'Book Ex 17', q:'f(x) = x + 2 (x < 1), 3x − 1 (x ≥ 1). Find lim x→1 f(x). (Type DNE if it does not exist.)', tpl:T7.lr, p:{L:[1, 2], R:[3, -1], a:1}},
 {id:'h2', topic:'lr', src:'Book Ex 18', q:'f(x) = 2x + 1 (x < 2), x + 3 (x ≥ 2). Find lim x→2 f(x).', tpl:T7.lr, p:{L:[2, 1], R:[1, 3], a:2}},
 {id:'h3', topic:'lr', src:'Book Ex 24', q:'f(x) = x² + 2x (x < 1), 3x − 1 (x ≥ 1). Find lim x→1 f(x).', tpl:T7.lr, p:{L:[1, 2, 0], R:[3, -1], a:1}},
 {id:'h4', topic:'lr', src:'Book Ex 26', q:'f(x) = x² − 1 (x ≤ 1), −x² − 1 (x > 1). Find lim x→1 f(x). (The book wrongly concludes it exists.)', tpl:T7.lr, p:{L:[1, 0, -1], R:[-1, 0, -1], a:1, show:'f(x) = x² − 1 (x ≤ 1); −x² − 1 (x > 1)'}},
 {id:'h5', topic:'lr', src:'Book Ex 20', q:'Find lim x→0 |x|/x.', tpl:T7.custom, p:{given:['|x|/x'], find:'limit as x → 0', ph:'value or DNE', ans:NaN, check:chkDNE, ansText:'does not exist', steps:['|x| = −x for x < 0 and x for x > 0', 'x < 0: |x|/x = −x/x = −1 ⇒ LHL = −1', 'x > 0: |x|/x = x/x = 1 ⇒ RHL = 1', 'Answer: −1 ≠ 1 ⇒ <b>does not exist</b>']}},
 {id:'h6', topic:'lr', src:'Book Ex 21', q:'Find lim x→2 [x] (greatest integer function).', tpl:T7.custom, p:{given:['[x] = greatest integer ≤ x'], find:'limit as x → 2', ph:'value or DNE', ans:NaN, check:chkDNE, ansText:'does not exist', steps:['Left of 2 (1.9, 1.99, …): [x] = 1 ⇒ LHL = 1', 'Right of 2 (2.1, 2.01, …): [x] = 2 ⇒ RHL = 2', 'Answer: 1 ≠ 2 ⇒ <b>does not exist</b> (true at every integer)']}},
 {id:'h7', topic:'lr', src:'Book Ex 25', q:'f(x) = 2x + k (x < 3), x + 5 (x ≥ 3), and lim x→3 f(x) exists. Find k.', tpl:T7.custom, p:{given:['f(x) = 2x + k (x < 3); x + 5 (x ≥ 3)'], find:'k', ph:'k', ans:2, ansText:'2', steps:['LHL = 2(3) + k = 6 + k', 'RHL = 3 + 5 = 8', 'Limit exists ⇒ LHL = RHL: 6 + k = 8', 'Answer: <b>k = 2</b>']}},
 {id:'h8', topic:'lr', src:'CYP 7.4 Q5', q:'f(x) = (x − |x|)/x for x ≠ 0, and f(0) = −2. Find lim x→0 f(x).', tpl:T7.custom, p:{given:['f(x) = (x − |x|)/x, x ≠ 0'], find:'limit as x → 0', ph:'value or DNE', ans:NaN, check:chkDNE, ansText:'does not exist', steps:['x < 0: |x| = −x ⇒ f = (x + x)/x = 2 ⇒ LHL = 2', 'x > 0: |x| = x ⇒ f = 0 ⇒ RHL = 0', 'Answer: 2 ≠ 0 ⇒ <b>does not exist</b> (f(0) = −2 doesn\'t matter for the limit)']}},
 {id:'k1', topic:'cont', src:'Book Ex 32', q:'f(x) = x + 2 (x < 1), 3 (x = 1), 2x + 1 (x > 1). Is f continuous at x = 1? (yes/no)', tpl:T7.custom, p:{given:['three pieces around x = 1'], find:'continuity at 1', ph:'yes / no', ans:NaN, check:chkYes(true), ansText:'Yes, continuous', steps:['LHL = 1 + 2 = 3', 'RHL = 2(1) + 1 = 3', 'f(1) = 3', 'LHL = RHL = f(1) ⇒ <b>continuous at x = 1</b>']}},
 {id:'k2', topic:'cont', src:'Book Ex 34', q:'f(x) = x² (x ≠ 2), 5 (x = 2). Is f continuous at x = 2? (yes/no)', tpl:T7.custom, p:{given:['f(x) = x², x ≠ 2; f(2) = 5'], find:'continuity at 2', ph:'yes / no', ans:NaN, check:chkYes(false), ansText:'No', steps:['LHL = RHL = 2² = 4 ⇒ the limit is 4', 'But f(2) = 5', '4 ≠ 5 ⇒ <b>not continuous</b> (a removable discontinuity: redefine f(2) = 4 to fix it)']}},
 {id:'k3', topic:'cont', src:'Book Ex 35', q:'f(x) = x² + k (x ≤ 1), 2x + 1 (x > 1) is continuous at x = 1. Find k.', tpl:T7.custom, p:{given:['f(x) = x² + k (x ≤ 1); 2x + 1 (x > 1)'], find:'k', ph:'k', ans:2, ansText:'2', steps:['LHL = f(1) = 1 + k (the ≤ piece)', 'RHL = 2(1) + 1 = 3', 'For continuity: 1 + k = 3', 'Answer: <b>k = 2</b>']}},
 {id:'k4', topic:'cont', src:'Practice 19', q:'f(x) = kx + 1 (x ≤ 5), 3x − 5 (x > 5) is continuous at x = 5. Find k.', tpl:T7.findK, p:{Lm:null, Lc:1, Rm:3, Rc:-5, a:5, kIn:'Lm', eqSide:'L'}},
 {id:'k5', topic:'cont', src:'Self-check', q:'f(x) = kx + 1 (x ≤ 2), 3x − 1 (x > 2) is continuous at x = 2. Find k.', tpl:T7.findK, p:{Lm:null, Lc:1, Rm:3, Rc:-1, a:2, kIn:'Lm', eqSide:'L'}},
 {id:'k6', topic:'cont', src:'Book Ex 36', q:'f(x) = ax + b (x < 2), 5 (x = 2), 3x − 1 (x > 2) is continuous at 2. Find the value of 2a + b.', tpl:T7.custom, p:{given:['f(2) = 5'], find:'2a + b', ans:5, ansText:'5', steps:['f(2) = 5', 'RHL = 3(2) − 1 = 5 ✓', 'LHL = 2a + b must also be 5', 'Answer: <b>2a + b = 5</b> (one more condition would be needed to find a and b separately)']}},
 {id:'k7', topic:'cont', src:'CYP 7.4 Q7', q:'f(x) = ax + 1 (x ≤ 3), bx + 3 (x > 3) is continuous at 3. Find the value of 3a − 3b.', tpl:T7.custom, p:{given:['f(x) = ax + 1 (x ≤ 3); bx + 3 (x > 3)'], find:'3a − 3b', ans:2, ansText:'2', steps:['LHL = f(3) = 3a + 1', 'RHL = 3b + 3', '3a + 1 = 3b + 3', 'Answer: <b>3a − 3b = 2</b> (i.e. 3a = 3b + 2)']}},
 {id:'k8', topic:'cont', src:'Book Ex 31', q:'f(x) = (x² − 4)/(x − 2) is undefined at 2. What value should f(2) be given to make f continuous at 2?', tpl:T7.limFact, p:{p:2, q:-2, show:'(x² − 4)/(x − 2)'}},
 {id:'k9', topic:'cont', src:'Practice 20', q:'f(x) = |x| + 3 (x ≤ −3), −2x (−3 < x < 3), 6x + 2 (x > 3). At which point is f discontinuous?', tpl:T7.custom, p:{given:['three pieces, joins at −3 and 3'], find:'point of discontinuity', ph:'x =', ans:3, ansText:'x = 3', steps:['At x = −3: LHL = f(−3) = 3 + 3 = 6; RHL = −2(−3) = 6 ⇒ continuous', 'At x = 3: LHL = −2(3) = −6; RHL = 6(3) + 2 = 20 ⇒ jump (and f(3) is not even defined)', 'Answer: discontinuous only at <b>x = 3</b>']}},
 {id:'k10', topic:'cont', src:'Case 23', q:'Courier fee f(w) = 10|w − 5|. Is it continuous at w = 5? (yes/no)', tpl:T7.custom, p:{given:['f(w) = 10|w − 5|'], find:'continuity at w = 5', ph:'yes / no', ans:NaN, check:chkYes(true), ansText:'Yes', steps:['LHL = lim 10(5 − w) = 0', 'RHL = lim 10(w − 5) = 0', 'f(5) = 10|0| = 0', 'LHL = RHL = f(5) ⇒ <b>continuous</b> (a V-shaped graph has a corner but no break)']}},
 {id:'d1', topic:'fp', src:'Book Ex 40', q:'Find dy/dx of y = 2x² + 3x by first principle, and its value at x = 1.', tpl:T7.fp, p:{a:2, b:3, c:0, x0:1}},
 {id:'d2', topic:'fp', src:'Book', q:'f(x) = x² by first principle: find the slope of the tangent at x = 3.', tpl:T7.fp, p:{a:1, b:0, c:0, x0:3}},
 {id:'d3', topic:'fp', src:'Self-check', q:'Find the derivative of x² − 3x by first principle and its value at x = 2.', tpl:T7.fp, p:{a:1, b:-3, c:0, x0:2}},
 {id:'d4', topic:'fp', src:'Book', q:'Find the derivative of 1/x by first principle, and its value at x = 2.', tpl:T7.custom, p:{given:['f(x) = 1/x'], find:"f′(2)", ans:-0.25, ansText:'−1/4', steps:[`f(x + h) − f(x) = ${F(1, 'x + h')} − ${F(1, 'x')} = ${F('−h', 'x(x + h)')}`, `Divide by h: ${F('−1', 'x(x + h)')}`, 'h → 0: f′(x) = −1/x²', 'f′(2) = −1/4', 'Answer: <b>−1/4</b>']}},
 {id:'d5', topic:'fp', src:'Book', q:'Find the derivative of √x by first principle, and its value at x = 4.', tpl:T7.custom, p:{given:['f(x) = √x'], find:"f′(4)", ans:0.25, ansText:'1/4', steps:[`${F('√(x + h) − √x', 'h')} × ${F('√(x + h) + √x', '√(x + h) + √x')} (rationalise)`, `= ${F('(x + h) − x', 'h(√(x + h) + √x)')} = ${F(1, '√(x + h) + √x')}`, 'h → 0: f′(x) = 1/(2√x)', 'f′(4) = 1/(2 × 2)', 'Answer: <b>1/4</b>']}},
 {id:'d6', topic:'rules', src:'Book Ex 42(xi)', q:'y = x³ + 4x² + 3x + 2. Find dy/dx at x = 1.', tpl:T7.poly, p:{cs:[1, 4, 3, 2], x0:1}},
 {id:'d7', topic:'rules', src:'Book Ex 42(vi)', q:'y = (x + 1)/(x + 2). Find dy/dx at x = 0.', tpl:T7.quot, p:{p:1, q:1, r:1, s:2, x0:0}},
 {id:'d8', topic:'rules', src:'Book Ex 42(xiv)', q:'y = (2x + 3)/(x − 2). Find dy/dx at x = 3.', tpl:T7.quot, p:{p:2, q:3, r:1, s:-2, x0:3}},
 {id:'d9', topic:'rules', src:'MCQ 10', q:'Find the slope of the tangent to y = (x + 1)/(x − 2) at x = 3.', tpl:T7.quot, p:{p:1, q:1, r:1, s:-2, x0:3}},
 {id:'d10', topic:'rules', src:'CYP 7.5 1(ii)', q:'y = (x² + 1)(x³ − 2x + 5). Find dy/dx at x = 1. (The book key misses a coefficient.)', tpl:T7.custom, p:{given:['u = x² + 1, v = x³ − 2x + 5'], find:'dy/dx at x = 1', ans:10, ansText:'10', steps:["Product rule: u′v + uv′ = 2x(x³ − 2x + 5) + (x² + 1)(3x² − 2)", '= 2x⁴ − 4x² + 10x + 3x⁴ + x² − 2 = 5x⁴ − 3x² + 10x − 2', 'At x = 1: 5 − 3 + 10 − 2', 'Answer: <b>10</b> (book prints x⁴ − 3x² + 10x − 2; the 5 is missing)']}},
 {id:'d11', topic:'rules', src:'CYP 7.5 Q2', q:'y = (x² − x + 1)/(x² + x + 1). Find dy/dx at x = 2.', tpl:T7.custom, p:{given:['u = x² − x + 1, v = x² + x + 1'], find:'dy/dx at x = 2', ans:6 / 49, ansText:'6/49', steps:["u′v − uv′ = (2x − 1)(x² + x + 1) − (x² − x + 1)(2x + 1)", '= (2x³ + x² + x − 1) − (2x³ − x² + x + 1) = 2x² − 2', 'dy/dx = (2x² − 2)/(x² + x + 1)²', 'At x = 2: (8 − 2)/7² = 6/49', 'Answer: <b>6/49</b>']}},
 {id:'d12', topic:'chain', src:'Book Ex 45(ii)', q:'y = (3x² − 5x + 1)⁷. Find dy/dx at x = 1.', tpl:T7.custom, p:{given:['y = (3x² − 5x + 1)⁷'], find:'dy/dx at x = 1', ans:7, ansText:'7', steps:['Chain rule: 7(3x² − 5x + 1)⁶ × (6x − 5)', 'At x = 1: inner = 3 − 5 + 1 = −1, so (−1)⁶ = 1', '7 × 1 × (6 − 5) = 7', 'Answer: <b>7</b>']}},
 {id:'d13', topic:'chain', src:'Book Ex 42(xiii)', q:'y = √(2x² + 1). Find dy/dx at x = 2.', tpl:T7.custom, p:{given:['y = (2x² + 1)^(1/2)'], find:'dy/dx at x = 2', ans:4 / 3, ansText:'4/3', steps:['Chain rule: ½(2x² + 1)^(−1/2) × 4x = 2x/√(2x² + 1)', 'At x = 2: 4/√9 = 4/3', 'Answer: <b>4/3</b>']}},
 {id:'d14', topic:'chain', src:'Self-check', q:'y = (2x + 1)⁴. Find dy/dx at x = 1.', tpl:T7.chainLin, p:{a:2, b:1, n:4, x0:1}},
 {id:'d15', topic:'chain', src:'Book Ex 47(i)', q:'y = 5ˣ + log x. Find dy/dx at x = 1. Type it like 5log5+1.', tpl:T7.custom, p:{given:['y = 5ˣ + log x'], find:'dy/dx at x = 1', ph:'e.g. 5log5+1', ans:5 * LN(5) + 1, ansText:'5 log 5 + 1 ≈ 9.047', steps:['d/dx aˣ = aˣ log a; d/dx log x = 1/x', 'dy/dx = 5ˣ log 5 + 1/x', 'At x = 1: 5 log 5 + 1', 'Answer: <b>5 log 5 + 1</b> (≈ 9.047)']}},
 {id:'d16', topic:'rules', src:'Practice 21(iii)', q:'y = eˣ(1 − x²). Find dy/dx at x = 0.', tpl:T7.custom, p:{given:['y = eˣ(1 − x²)'], find:'dy/dx at x = 0', ans:1, ansText:'1', steps:['Product rule: eˣ(1 − x²) + eˣ(−2x) = eˣ(1 − 2x − x²)', 'At x = 0: e⁰(1) = 1', 'Answer: <b>1</b>']}},
 {id:'d17', topic:'rules', src:'CYP 7.5 Q4', q:'f(x) = kx² − 3x + 7 and f′(3) = 37. Find k. (The book key says 7; check it!)', tpl:T7.custom, p:{given:['f(x) = kx² − 3x + 7', "f′(3) = 37"], find:'k', ph:'k', ans:20 / 3, ansText:'20/3', steps:["f′(x) = 2kx − 3", "f′(3) = 6k − 3 = 37 ⇒ 6k = 40", 'k = 20/3 (check the book\'s 7: f′(3) = 39 ≠ 37)', 'Answer: <b>k = 20/3</b>']}},
 {id:'a1', topic:'app', src:'Case 24', q:'C(A) = A² and A(x) = 3x + 2. Find the rate C′(x) at x = 10.', tpl:T7.chainLin, p:{a:3, b:2, n:2, x0:10}},
 {id:'a2', topic:'app', src:'Case 25', q:'V(t) = 100e^(0.1t) (thousand ₹). Find the rate of growth at t = 10 years. Type it like 10e.', tpl:T7.custom, p:{given:['V(t) = 100e^(0.1t)'], find:"V′(10)", ph:'e.g. 10e', ans:10 * Math.E, ansText:'10e ≈ 27.18', steps:["Chain rule: V′(t) = 100e^(0.1t) × 0.1 = 10e^(0.1t)", "V′(10) = 10e¹", 'Answer: <b>10e ≈ 27.18</b> thousand ₹ per year']}},
 {id:'a3', topic:'app', src:'Applications', q:'C(x) = 0.5x² + 10x + 500 (₹). Find the marginal cost when x = 50.', tpl:T7.custom, p:{given:['C(x) = 0.5x² + 10x + 500'], find:'MC at x = 50', ans:60, unit:'₹', ansText:'₹60 per unit', steps:['Marginal cost MC = dC/dx = x + 10', 'At x = 50: 50 + 10', 'Answer: <b>₹60</b> per unit']}},
 {id:'a4', topic:'app', src:'Applications', q:'R(x) = 200x − x². Find the marginal revenue at x = 50. Is producing one more unit worthwhile if MC = ₹60?', tpl:T7.custom, p:{given:['R(x) = 200x − x²'], find:'MR at x = 50', ans:100, unit:'₹', ansText:'₹100 per unit', steps:['MR = dR/dx = 200 − 2x', 'At x = 50: 200 − 100 = 100', 'MR (₹100) > MC (₹60) ⇒ one more unit still adds to profit', 'Answer: <b>₹100</b> per unit']}},
 {id:'p1', topic:'proof', src:'Book Ex 43', q:'y = 1 + x/1! + x²/2! + x³/3! + … Show that dy/dx = y.', tpl:T7.custom, p:{proof:true, given:['infinite series'], find:'dy/dx = y', ans:0, steps:['Differentiate term by term: d/dx(1) = 0, d/dx(x/1!) = 1, d/dx(x²/2!) = 2x/2! = x, d/dx(x³/3!) = 3x²/3! = x²/2!, …', 'dy/dx = 0 + 1 + x + x²/2! + … ', 'This is the same series as y', '∴ dy/dx = y ∎ (the series is eˣ, and d/dx eˣ = eˣ)']}},
 {id:'p2', topic:'proof', src:'CYP 7.5 Q5', q:'y = √x + 1/√x. Prove 2x dy/dx + y = 2√x.', tpl:T7.custom, p:{proof:true, given:['y = x^(1/2) + x^(−1/2)'], find:'2x dy/dx + y = 2√x', ans:0, steps:['dy/dx = ½x^(−1/2) − ½x^(−3/2) = 1/(2√x) − 1/(2x√x)', '2x·dy/dx = √x − 1/√x', 'Add y: √x − 1/√x + √x + 1/√x = 2√x ∎']}},
 {id:'p3', topic:'proof', src:'Practice 22', q:'y = √(x/a) + √(a/x). Prove 2xy dy/dx = x/a − a/x.', tpl:T7.custom, p:{proof:true, given:['y = √(x/a) + √(a/x)'], find:'2xy dy/dx = x/a − a/x', ans:0, steps:['Square first (easier): y² = x/a + a/x + 2', 'Differentiate both sides: 2y·dy/dx = 1/a − a/x²', 'Multiply by x: 2xy·dy/dx = x/a − a/x ∎']}},
];
const TOPICS7 = {lim:'Factorise / rationalise', std:'xⁿ − aⁿ formula', exp:'eˣ, aˣ, log limits', lr:'LHL & RHL', cont:'Continuity', fp:'First principle', rules:'Product & quotient', chain:'Chain rule', app:'Applications', proof:'Proofs'};

/* ---------- generators ---------- */
const GEN7 = {
  lim(){ const p = pick([1, 2, 3, -1, -2, 4]), q = pick([-4, -3, -1, 2, 5, 6].filter(v => v !== p)); const B = -(p + q), C = p * q;
    return {q:`Evaluate lim x→${num(p)} (${quad(1, B, C)})/(${xm(p)}).`, tpl:T7.limFact, p:{p, q, show:`(${quad(1, B, C)})/(${xm(p)})`}}; },
  std(){ return Math.random() < 0.6 ? (() => { const n = rnd(2, 7), a = pick([1, 2, 3, -1, -2]); return {q:`Evaluate lim x→${num(a)} (x${sup(n)} ${pm(Math.pow(a, n))})/(${xm(a)}).`, tpl:T7.limStd, p:{n, a}}; })()
    : (() => { const m = rnd(3, 9), n = rnd(2, m - 1), a = pick([1, 2]); return {q:`Evaluate lim x→${a} (x${sup(m)} − ${num(Math.pow(a, m))})/(x${sup(n)} − ${num(Math.pow(a, n))}).`, tpl:T7.limRatio, p:{m, n, a, show:`(x${sup(m)} − ${a}${sup(m)})/(x${sup(n)} − ${a}${sup(n)}), x → ${a}`}}; })(); },
  exp(){ const k = rnd(2, 7), base = pick([0, 0, 2, 3, 5]); return {q:`Evaluate lim x→0 (${base || 'e'}${sup(k)}ˣ − 1)/x.${base ? ' Type it like ' + k + 'log' + base + '.' : ''}`, tpl:T7.limExp, p:{k, base:base || undefined}}; },
  lr(){ const a = rnd(1, 3), m1 = rnd(1, 4), c1 = rnd(-3, 5), m2 = rnd(1, 4), same = Math.random() < 0.5, c2 = same ? m1 * a + c1 - m2 * a : rnd(-3, 5);
    return {q:`f(x) = ${lin(m1, c1)} (x < ${a}), ${lin(m2, c2)} (x ≥ ${a}). Find lim x→${a} f(x) (type DNE if it does not exist).`, tpl:T7.lr, p:{L:[m1, c1], R:[m2, c2], a}}; },
  cont(){ const a = rnd(1, 4), Lc = rnd(-3, 5), Rm = rnd(1, 4), Rc = rnd(-6, 6), kIn = pick(['Lm', 'Rc']);
    if (kIn === 'Lm') return {q:`f(x) = kx ${Lc < 0 ? '−' : '+'} ${Math.abs(Lc)} (x ≤ ${a}), ${lin(Rm, Rc)} (x > ${a}) is continuous at x = ${a}. Find k.`, tpl:T7.findK, p:{Lm:null, Lc, Rm, Rc, a, kIn, eqSide:'L'}};
    const Lm = rnd(1, 4); return {q:`f(x) = ${lin(Lm, Lc)} (x ≤ ${a}), ${lin(Rm, 0)} + k (x > ${a}) is continuous at x = ${a}. Find k.`, tpl:T7.findK, p:{Lm, Lc, Rm, Rc:null, a, kIn, eqSide:'L'}}; },
  fp(){ const a = pick([1, 2, 3, -1]), b = rnd(-5, 5), c = rnd(-4, 6), x0 = rnd(-2, 3); return {q:`Using first principle, find f′(x) for f(x) = ${quad(a, b, c)} and evaluate f′(${x0}).`, tpl:T7.fp, p:{a, b, c, x0}}; },
  rules(){ return Math.random() < 0.5 ? (() => { const cs = [rnd(1, 4), rnd(-5, 5), rnd(-6, 6), rnd(-9, 9)], x0 = rnd(-2, 3); return {q:`y = ${T7.poly({cs, x0}).given[0].slice(4)}. Find dy/dx at x = ${x0}.`, tpl:T7.poly, p:{cs, x0}}; })()
    : (() => { const p = rnd(1, 4), q = rnd(-5, 5), r = 1, s = rnd(-4, 4) || 1, x0 = [0, 1, 2, 3, 4].find(x => r * x + s !== 0); return {q:`y = (${lin(p, q)})/(${lin(r, s)}). Find dy/dx at x = ${x0}.`, tpl:T7.quot, p:{p, q, r, s, x0}}; })(); },
  chain(){ const a = rnd(1, 4) * pick([1, -1]), b = rnd(-3, 4), n = rnd(2, 6), x0 = rnd(0, 2); return {q:`y = (${lin(a, b)})${sup(n)}. Find dy/dx at x = ${x0}.`, tpl:T7.chainLin, p:{a, b, n, x0}}; },
};
function genEx7(topic){ const g = GEN7[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS7[topic], src:'Random practice'}, g)); }

/* ---------- limit microscope presets ---------- */
const LIMP = [
 {l:'(x² − 1)/(x − 1), x → 1', f:x => (x * x - 1) / (x - 1), a:1, why:'0/0 → factorise: (x + 1) → 2. The graph is the line y = x + 1 with a hole at (1, 2).'},
 {l:'(x² − 4)/(x − 2), x → 2', f:x => (x * x - 4) / (x - 2), a:2, why:'Hole at (2, 4): limit 4 although f(2) is undefined (A–R Q27).'},
 {l:'|x|/x, x → 0', f:x => Math.abs(x) / x, a:0, why:'LHL −1, RHL +1: a jump, no limit.'},
 {l:'[x], x → 2', f:Math.floor, a:2, val:2, why:'LHL 1, RHL 2: the step function jumps at every integer.'},
 {l:'Ex 17: x + 2 (x < 1), 3x − 1 (x ≥ 1)', f:x => x < 1 ? x + 2 : 3 * x - 1, a:1, val:2, why:'LHL 3 ≠ RHL 2.'},
 {l:'Ex 18: 2x + 1 (x < 2), x + 3 (x ≥ 2)', f:x => x < 2 ? 2 * x + 1 : x + 3, a:2, val:5, why:'Both sides → 5: the pieces meet.'},
 {l:'1/(x − 2)², x → 2', f:x => 1 / ((x - 2) * (x - 2)), a:2, why:'Shoots up to ∞ on both sides: no finite limit.'},
 {l:'(eˣ − 1)/x, x → 0', f:x => (Math.exp(x) - 1) / x, a:0, why:'Standard limit = 1.'},
 {l:'(2ˣ − 1)/x, x → 0', f:x => (Math.pow(2, x) - 1) / x, a:0, why:'Standard limit = log 2 ≈ 0.6931.'},
 {l:'log(1 + x)/x, x → 0', f:x => LN(1 + x) / x, a:0, why:'Standard limit = 1.'},
 {l:'(1 + x)^(1/x), x → 0', f:x => Math.pow(1 + x, 1 / x), a:0, why:'Standard limit = e ≈ 2.71828.'},
 {l:'(√x − 1)/(x − 1), x → 1', f:x => (Math.sqrt(x) - 1) / (x - 1), a:1, why:'Rationalise: 1/(√x + 1) → 1/2.'},
 {l:'(x⁴ − 16)/(x − 2), x → 2', f:x => (Math.pow(x, 4) - 16) / (x - 2), a:2, why:'n·aⁿ⁻¹ = 4 × 2³ = 32.'},
];

/* ---------- graph gallery ---------- */
const GAL = [
 {n:'Constant f(x) = 2', f:() => 2, d:'R', r:'{2}', y:[-1, 4]}, {n:'Identity f(x) = x', f:x => x, d:'R', r:'R', y:[-3, 3]}, {n:'Square x²', f:x => x * x, d:'R', r:'[0, ∞)', y:[-1, 5]},
 {n:'Cube x³', f:x => x * x * x, d:'R', r:'R', y:[-4, 4]}, {n:'Reciprocal 1/x', f:x => 1 / x, d:'R − {0}', r:'R − {0}', y:[-4, 4]}, {n:'Square root √x', f:x => x >= 0 ? Math.sqrt(x) : NaN, d:'[0, ∞)', r:'[0, ∞)', y:[-1, 3]},
 {n:'Exponential 2ˣ', f:x => Math.pow(2, x), d:'R', r:'(0, ∞)', y:[-1, 5]}, {n:'Logarithm log x', f:x => x > 0 ? LN(x) : NaN, d:'(0, ∞)', r:'R', y:[-3, 2]}, {n:'Greatest integer [x]', f:Math.floor, d:'R', r:'Z', y:[-3, 3], step:true},
 {n:'Modulus |x|', f:Math.abs, d:'R', r:'[0, ∞)', y:[-1, 3]}, {n:'Signum sgn x', f:x => Math.sign(x), d:'R', r:'{−1, 0, 1}', y:[-2, 2], step:true},
];

/* ---------- derivative rule builder ---------- */
const FU = [
 {s:'x²', f:x => x * x, d:'2x', df:x => 2 * x}, {s:'x³', f:x => x * x * x, d:'3x²', df:x => 3 * x * x}, {s:'eˣ', f:Math.exp, d:'eˣ', df:Math.exp},
 {s:'log x', f:LN, d:'1/x', df:x => 1 / x}, {s:'√x', f:Math.sqrt, d:'1/(2√x)', df:x => 1 / (2 * Math.sqrt(x))}, {s:'(x + 1)', f:x => x + 1, d:'1', df:() => 1},
 {s:'2ˣ', f:x => Math.pow(2, x), d:'2ˣ log 2', df:x => Math.pow(2, x) * LN(2)}, {s:'1/x', f:x => 1 / x, d:'−1/x²', df:x => -1 / (x * x)}, {s:'(3x² − 5x + 1)', f:x => 3 * x * x - 5 * x + 1, d:'(6x − 5)', df:x => 6 * x - 5},
];
const OUTER = [
 {s:u => `(${u})⁵`, d:u => `5(${u})⁴`, f:t => Math.pow(t, 5), df:t => 5 * Math.pow(t, 4)}, {s:u => `e^(${u})`, d:u => `e^(${u})`, f:Math.exp, df:Math.exp},
 {s:u => `log(${u})`, d:u => `1/(${u})`, f:LN, df:t => 1 / t}, {s:u => `√(${u})`, d:u => `1/(2√(${u}))`, f:Math.sqrt, df:t => 1 / (2 * Math.sqrt(t))},
];
const strip = s => s.replace(/^\((.*)\)$/, '$1');

/* ---------- quiz ---------- */
const AR7 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Domain of √(4 − x):', opts:['x ≤ 4', 'x ≥ 4', 'x < 4', 'all real x'], a:0, why:'Need 4 − x ≥ 0.'},
 {q:'If a > 1, aˣ is:', opts:['increasing', 'decreasing', 'constant', 'not defined for x < 0'], a:0, why:'A base bigger than 1 grows.'},
 {q:'Range of |x|:', opts:['[0, ∞)', 'R', '(0, ∞)', '{0, 1}'], a:0, why:'|x| is never negative, and |0| = 0.'},
 {q:'To differentiate x·eˣ use the:', opts:['product rule', 'quotient rule', 'chain rule only', 'power rule only'], a:0, why:'It is a product of x and eˣ.'},
 {q:'The vertical line test checks whether:', opts:['a graph represents a function', 'a function is continuous', 'a limit exists', 'f is increasing'], a:0, why:'One x must not have two y values.'},
 {q:'f(x) = x², g(x) = 3x + 1. Then (fog)(x) =', opts:['(3x + 1)²', '3x² + 1', 'x² + 3x + 1', '3x³ + x²'], a:0, why:'fog = f(g(x)): g first, then square.'},
 {q:'lim x→2 (x³ − 8)/(x − 2) =', opts:['12', '8', '4', '6'], a:0, why:'n·aⁿ⁻¹ = 3 × 2² = 12.'},
 {q:'Domain and range of (4 − x)/(x − 4):', opts:['R − {4}, {−1}', 'R, R', 'R − {4}, {1}', 'R − {−4}, {−1}'], a:0, why:'x ≠ 4; for x ≠ 4 the value is always −1.'},
 {q:'g(x) = |x − 2|/(x − 2) is:', opts:['discontinuous only at x = 2', 'continuous everywhere', 'discontinuous at 0 and 2', 'discontinuous everywhere'], a:0, why:'LHL −1 ≠ RHL 1 at x = 2 only.'},
 {q:'Slope of the tangent to y = (x + 1)/(x − 2) at x = 3:', opts:['−3', '3', '−1/3', '4'], a:0, why:'y′ = −3/(x − 2)² = −3.'},
 {q:'[−2.3] =', opts:['−3', '−2', '2', '−2.3'], a:0, why:'Greatest integer ≤ −2.3 is −3 (go left on the number line).'},
 {q:'lim x→0 (e⁴ˣ − 1)/x =', opts:['4', '1', 'e⁴', '0'], a:0, why:'(e^(kx) − 1)/x → k.'},
 {q:'lim x→0 (aˣ − 1)/x =', opts:['log a', 'a', '1', 'a log a'], a:0, why:'Standard result.'},
 {q:'lim x→0 (1 + x)^(1/x) =', opts:['e', '1', '0', '∞'], a:0, why:'The definition of e.'},
 {q:'f is continuous at a if:', opts:['LHL = RHL = f(a)', 'LHL = RHL', 'f(a) exists', 'f′(a) = 0'], a:0, why:'All three must match. LHL = RHL alone only means the limit exists.'},
 {q:'f(x) = kx + 1 (x ≤ 2), 3x − 1 (x > 2) is continuous at 2 ⇒ k =', opts:['2', '3', '5/2', '1'], a:0, why:'2k + 1 = 5 ⇒ k = 2.'},
 {q:'d/dx (x eˣ) =', opts:['eˣ(1 + x)', 'eˣ', 'x eˣ', 'eˣ + x'], a:0, why:'Product rule: eˣ + x eˣ.'},
 {q:'d/dx [x/(x + 1)] =', opts:['1/(x + 1)²', '−1/(x + 1)²', '1', 'x/(x + 1)²'], a:0, why:'[(x + 1) − x]/(x + 1)².'},
 {q:'d/dx (2x + 1)⁴ =', opts:['8(2x + 1)³', '4(2x + 1)³', '2(2x + 1)³', '8(2x + 1)⁴'], a:0, why:'Chain rule: 4(2x + 1)³ × 2.'},
 {q:'d/dx (aˣ) =', opts:['aˣ log a', 'x aˣ⁻¹', 'aˣ', 'aˣ/log a'], a:0, why:'Not the power rule: the variable is in the exponent.'},
 {q:'d/dx (log 5) =', opts:['0', '1/5', '1/x', 'log 5'], a:0, why:'log 5 is a constant.'},
 {q:'Quotient rule (u/v)′ =', opts:['(u′v − uv′)/v²', '(uv′ − u′v)/v²', 'u′/v′', '(u′v + uv′)/v²'], a:0, why:'"Low d-High minus High d-Low, over Low squared".'},
 {q:'C(x) = 0.5x² + 10x + 500. Marginal cost at x = 50:', opts:['₹60', '₹1,250', '₹35', '₹2,250'], a:0, why:'MC = x + 10 = 60.'},
 {q:'Derivative of x² − 3x at x = 2:', opts:['1', '−2', '4', '−1'], a:0, why:'2x − 3 = 1.'},
 {q:'Number of functions from A (3 elements) to B (2 elements):', opts:['8', '9', '6', '5'], a:0, why:'q^p = 2³ = 8.'},
 {type:'Assertion–Reason', q:'<b>A:</b> {(1, 11), (1, 13)} is a function. <b>R:</b> One input cannot give many outputs.', opts:AR7, a:3, why:'A is false (1 has two images); R is true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> lim x→2 (x² − 4)/(x − 2) = 4. <b>R:</b> The function is defined at x = 2.', opts:AR7, a:2, why:'The limit is 4, but f(2) = 0/0 is undefined.'},
 {type:'Assertion–Reason', q:'<b>A:</b> (fog)(x) ≠ (gof)(x) in general. <b>R:</b> A composition of two continuous functions is continuous.', opts:AR7, a:1, why:'Both true, but unrelated.'},
 {type:'Assertion–Reason', q:'<b>A:</b> [x] is discontinuous at every integer. <b>R:</b> At integers, LHL ≠ RHL for [x].', opts:AR7, a:0, why:'R is exactly the reason.'},
 {type:'Case-based', q:'Fee f(w) = 10|w − 5|. The fee for 5 kg is:', opts:['₹0', '₹10', '₹50', '₹5'], a:0, why:'10|0| = 0.'},
 {type:'Case-based', q:'V(t) = 100e^(0.1t). V′(t) =', opts:['10e^(0.1t)', '100e^(0.1t)', '0.1e^(0.1t)', 'e^(0.1t)'], a:0, why:'Chain rule: × 0.1.'},
 {type:'Case-based', q:'C(A) = A², A = 3x + 2. C′(x) =', opts:['18x + 12', '6x + 4', '2(3x + 2)', '9x² + 12x + 4'], a:0, why:'2(3x + 2) × 3 = 18x + 12.'},
];

/* ---------- method / rule trainer ---------- */
const TRN = {
  lim:{opts:['Substitute', 'Factorise (0/0)', 'Rationalise', 'xⁿ − aⁿ formula', 'eˣ / aˣ / log standard', 'LHL & RHL'], items:[
   ['lim x→3 (2x² + 1)', 0, 'Polynomial: just substitute.'], ['lim x→2 (x² − 5x + 6)/(x − 2)', 1, '0/0 with a quadratic: factor (x − 2)(x − 3).'], ['lim x→0 (√(1 + x) − 1)/x', 2, 'Square roots giving 0/0 ⇒ multiply by the conjugate.'],
   ['lim x→3 (x⁵ − 243)/(x − 3)', 3, '243 = 3⁵ ⇒ n·aⁿ⁻¹.'], ['lim x→0 (e⁷ˣ − 1)/x', 4, '(e^(kx) − 1)/x → k.'], ['lim x→0 |x|/x', 5, '|x| changes formula at 0 ⇒ check both sides.'],
   ['lim x→1 (x + 2)/(x + 3)', 0, 'Denominator is not 0 at 1 ⇒ substitute: 3/4.'], ['lim x→2 [x]', 5, 'Greatest integer jumps at integers.'], ['lim x→0 log(1 + 3x)/x', 4, 'log(1 + t)/t → 1 with t = 3x ⇒ 3.'],
   ['lim x→1 (x¹² − 1)/(x⁹ − 1)', 3, 'Divide both by (x − 1): 12/9.'], ['lim x→4 (√x − 2)/(x − 4)', 2, 'Rationalise or factor x − 4 = (√x − 2)(√x + 2).'], ['Piecewise f at the joining point', 5, 'Different pieces on each side.'],
   ['lim x→−1 (x² − 1)/(x + 1)', 1, '(x − 1)(x + 1) ⇒ −2.'], ['lim x→0 (3ˣ − 1)/x', 4, '→ log 3.']]},
  der:{opts:['Power rule', 'Product rule', 'Quotient rule', 'Chain rule', 'Simplify first, then power rule'], items:[
   ['y = 5x⁴ − 3x + 7', 0, 'Term by term.'], ['y = x² eˣ', 1, 'Two functions multiplied.'], ['y = (x + 1)/(x − 2)', 2, 'Function over function.'], ['y = (3x² + 1)⁵', 3, 'Function inside a power.'],
   ['y = (x² + 1)/x', 4, 'Split: x + 1/x ⇒ 1 − 1/x². Quotient rule works but is longer.'], ['y = e^(5x)', 3, 'Inner 5x ⇒ × 5.'], ['y = log(x² + 5x + 6)', 3, 'g′/g = (2x + 5)/(x² + 5x + 6).'], ['y = x log x', 1, 'Product: log x + 1.'],
   ['y = √(2x − 3)', 3, '1/√(2x − 3).'], ['y = 1/√x', 0, 'Write x^(−1/2) first.'], ['y = (x² + 1)(x − 5)', 4, 'Expand to x³ − 5x² + x − 5, or use the product rule.'], ['y = eˣ/x', 2, 'Quotient (or product eˣ·x⁻¹).']]},
};
let TRD = 'lim', TRI = 0, TRS = {right:0, done:0, streak:0}, TRO = [];

/* ================= renderers ================= */
const R7 = LAB.render, A7 = LAB.after;
R7.start = () => `
 <section class="panel"><div class="eyebrow">Chapter 7 · Unit III Calculus · 12 marks</div>
  <h2>Calculus: get close, check for breaks, measure the slope</h2>
  <p class="big-idea"><b>Three ideas, one chain:</b> a <b>limit</b> asks "what value does f(x) approach as x gets close to a?" <b>Continuity</b> asks "does the graph reach that value without a break?" (LHL = RHL = f(a)). The <b>derivative</b> is a limit too: the slope of the secant as the gap h → 0, i.e. the instantaneous rate of change.</p>
  <div class="map">
   <button class="mapcard" data-go="graphs"><span class="q">Graph gallery</span><span class="t">All 11 function types with domain and range, plus f + g and fog.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="limit"><span class="q">Limit microscope</span><span class="t">Zoom in on a point; tables from the left and right; LHL, RHL and the verdict.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="cont"><span class="q">Continuity builder</span><span class="t">Build a piecewise function, see the jump, find the k that closes it.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="deriv"><span class="q">Secant → tangent</span><span class="t">Shrink h and watch the slope settle on f′(x). First principle, step by step.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="rules"><span class="q">Rule builder</span><span class="t">Pick u and v: see the product, quotient and chain rules assembled and checked.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="apps"><span class="q">Marginal cost &amp; revenue</span><span class="t">MC = dC/dx, MR = dR/dx with a live graph.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which method? Which rule?</span><span class="t">Pick the limit method or the derivative rule in 2 seconds.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX7.length} book questions + unlimited random practice.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise for full marks</h3>
  <ol class="steps"><li><b>Try first</b>, then <b>Check</b>. Answers can be typed as expressions: <code>2log2</code>, <code>243log3</code>, <code>10e</code>, <code>-1/10</code>. Type <code>DNE</code> if a limit does not exist, <code>yes</code>/<code>no</code> for continuity.</li><li>Derivative questions ask for the value at a point, so you can check your formula with a number.</li><li>Limit order: <b>S·F·R·S·L</b>: Substitute → Factorise → Rationalise → Standard formula → LHL/RHL. "0/0" means simplify, never "answer".</li></ol>
  <p class="tip">Functions, domain and range are covered in depth in the separate Functions lab; this lab focuses on limits, continuity and derivatives, with a graph gallery for quick revision.</p></section>`;

R7.graphs = () => `
 <section class="panel"><h2>Graph gallery: recognise a function in 2 seconds</h2>
  <p class="big-idea"><b>Big idea:</b> U → x², V → |x|, staircase → [x], three levels → sgn x, through (0, 1) hugging the x-axis → aˣ, through (1, 0) hugging the y-axis → log x, two opposite branches → 1/x.</p>
  <div class="gal">${GAL.map((g, i) => `<figure class="galc">${plotFn({id:'g' + i, w:230, h:170, x0:-3, x1:3, y0:g.y[0], y1:g.y[1], fns:[{f:g.f, color:'var(--accent)', skip:g.step ? (x, dx) => Math.abs(x - Math.round(x)) < dx : null}], aria:g.n})}<figcaption><b>${g.n}</b><br>Domain ${g.d} · Range ${g.r}</figcaption></figure>`).join('')}</div>
  <p class="trap"><b>Traps:</b> range of aˣ is (0, ∞), not R (book misprint); [−2.3] = −3; x^(3/2), √x and 1/x are not polynomials.</p></section>
 <section class="panel"><h2>Operations: f + g, f·g, fog and gof</h2>
  <div class="ctrl"><label>f(x) <select id="opf"><option value="0">x²</option><option value="1">√x</option><option value="2">|x|</option></select></label><label>g(x) <select id="opg"><option value="0">x + 1</option><option value="1">3x + 1</option><option value="2">x − 2</option></select></label></div>
  <div id="opOut"></div></section>`;
A7.graphs = () => {
  const Fs = [{s:'x²', f:x => x * x, d:'R'}, {s:'√x', f:x => x >= 0 ? Math.sqrt(x) : NaN, d:'[0, ∞)'}, {s:'|x|', f:Math.abs, d:'R'}];
  const Gs = [{s:'x + 1', f:x => x + 1}, {s:'3x + 1', f:x => 3 * x + 1}, {s:'x − 2', f:x => x - 2}];
  const run = () => { const f = Fs[+$('#opf').value], g = Gs[+$('#opg').value], sub = s => f.s.replace('x', `(${s})`).replace('((', '(').replace('))', ')');
    $('#opOut').innerHTML = `<div class="grid2">${plotFn({id:'op', x0:-4, x1:4, y0:-3, y1:8, fns:[{f:f.f, color:'var(--muted)', wd:1.5, dash:'5 4'}, {f:x => f.f(x) + g.f(x), color:'var(--a1)'}, {f:x => f.f(g.f(x)), color:'var(--accent)'}, {f:x => g.f(f.f(x)), color:'var(--a2)'}], aria:'operations'})}
    <div>${table(['', 'Formula', 'Domain'], [['f', f.s, f.d], ['g', g.s, 'R'], ['<span style="color:var(--a1)">f + g</span>', `${f.s} + ${g.s}`, f.d], ['f · g', `(${f.s})(${g.s})`, f.d], ['f / g', `${f.s} / (${g.s})`, `${f.d} minus zeros of g`], ['<span style="color:var(--accent)">fog = f(g(x))</span>', sub(g.s), f.s === 'x²' || f.s === '|x|' ? 'R' : `${g.s} ≥ 0`], ['<span style="color:var(--a2)">gof = g(f(x))</span>', g.s.replace('x', `(${f.s})`).replace('3(', '3('), f.d]], {txt:true})}
    <p class="note">fog means g FIRST, then f (read from the right). In general fog ≠ gof: compare the two coloured curves.</p></div></div>`; };
  $('#opf').onchange = run; $('#opg').onchange = run; run();
};

let LMI = 0;
R7.limit = () => `
 <section class="panel"><h2>Limit microscope</h2>
  <p class="big-idea"><b>Big idea:</b> a limit is about the values <i>near</i> a, never the value <i>at</i> a. Approach from the left (LHL) and from the right (RHL). Equal and finite ⇒ the limit exists.</p>
  <div class="ctrl"><label>Function <select id="lmS">${LIMP.map((p, i) => `<option value="${i}">${p.l}</option>`).join('')}</select></label><label>Zoom <input type="range" id="lmZ" min="0" max="3" step="0.25" value="0"><span class="val" id="lmZv"></span></label></div>
  <div id="lmOut"></div></section>
 <section class="panel"><h3>Standard limits (book list)</h3>
  <div class="formula"><span class="f">lim x→a ${F('xⁿ − aⁿ', 'x − a')} = n aⁿ⁻¹</span><span class="f">lim x→0 ${F('eˣ − 1', 'x')} = 1</span><span class="f">lim x→0 ${F('aˣ − 1', 'x')} = log a</span><span class="f">lim x→0 ${F('log(1 + x)', 'x')} = 1</span><span class="f">lim x→0 (1 + x)^(1/x) = e</span><span class="f">lim x→0 ${F('e^(kx) − 1', 'x')} = k</span></div>
  <p class="trap"><b>Trap:</b> (x³ − 8)/(x − 2) → 3·2² = 12 (the power drops by one), not 3·2³.</p></section>`;
A7.limit = () => {
  const run = () => {
    const P = LIMP[+$('#lmS').value], z = +$('#lmZ').value, w = 2 / Math.pow(10, z), a = P.a; $('#lmZv').textContent = '×' + fmt(Math.pow(10, z), 1);
    const hs = [0.1, 0.01, 0.001, 0.0001], left = hs.map(h => P.f(a - h)), right = hs.map(h => P.f(a + h));
    const fa = P.val != null ? P.val : P.f(a), faOk = isFinite(fa);
    const lh = P.f(a - 1e-7), rh = P.f(a + 1e-7), big = v => !isFinite(v) || Math.abs(v) > 1e5;
    const LH = big(lh) ? Infinity : Math.round(lh * 1e4) / 1e4, RH = big(rh) ? Infinity : Math.round(rh * 1e4) / 1e4, exists = isFinite(LH) && isFinite(RH) && Math.abs(LH - RH) < 1e-3;
    const ys = [];
    for (let i = 0; i <= 200; i++){ const v = P.f(a - w + 2 * w * i / 200); if (isFinite(v) && Math.abs(v) < 1e4) ys.push(v); }
    let y0 = Math.min(...ys), y1 = Math.max(...ys); if (!isFinite(LH) || !isFinite(RH)){ y0 = Math.max(y0, -2); y1 = Math.min(y1, 30); } const pad = (y1 - y0) * 0.15 || 0.5; y0 -= pad; y1 += pad;
    const dots = []; if (isFinite(LH)) dots.push({x:a, y:LH, open:!(faOk && Math.abs(fa - LH) < 1e-9), color:'var(--a1)', t:'LHL'}); if (isFinite(RH) && !(isFinite(LH) && Math.abs(LH - RH) < 1e-9)) dots.push({x:a, y:RH, open:!(faOk && Math.abs(fa - RH) < 1e-9), color:'var(--a2)', t:'RHL'});
    if (faOk && !dots.some(d => Math.abs(d.y - fa) < 1e-9)) dots.push({x:a, y:fa, color:'var(--ink)', t:'f(a)'});
    if (0.1 < w * 0.9){ dots.unshift({x:a - 0.1, y:left[0], r:3, color:'var(--a1)', t:'x = a − 0.1'}, {x:a + 0.1, y:right[0], r:3, color:'var(--a2)', t:'x = a + 0.1'}); }
    dots.forEach(d => { if (d.r !== 3) d.r = 6; });
    const show = v => big(v) ? (v > 0 || !isFinite(v) ? '→ ∞' : '→ −∞') : fmt(v, 6);
    $('#lmOut').innerHTML = `${plotFn({id:'lm', x0:a - w, x1:a + w, y0, y1, vlines:[a], fns:[{f:x => Math.abs(x - a) < 1e-9 ? NaN : P.f(x), color:'var(--accent)', skip:(x, dx) => P.f === Math.floor && Math.abs(x - Math.round(x)) < dx}], dots, aria:'limit graph'})}
     ${table(['x from the left', ...hs.map(h => fmt(a - h, 4)), 'LHL'], [['f(x)', ...left.map(show), `<b>${isFinite(LH) ? fmt(LH, 4) : '∞'}</b>`]], {firstTxt:true})}
     ${table(['x from the right', ...hs.map(h => fmt(a + h, 4)), 'RHL'], [['f(x)', ...right.map(show), `<b>${isFinite(RH) ? fmt(RH, 4) : '∞'}</b>`]], {firstTxt:true})}
     <div class="stats-row"><div class="stat a1"><span>LHL</span><b>${isFinite(LH) ? fmt(LH, 4) : '∞'}</b></div><div class="stat a2"><span>RHL</span><b>${isFinite(RH) ? fmt(RH, 4) : '∞'}</b></div><div class="stat"><span>f(${fmt(a)})</span><b>${faOk ? fmt(fa, 4) : 'undefined'}</b></div><div class="stat acc"><span>Limit</span><b>${exists ? fmt(LH, 4) : 'does not exist'}</b></div></div>
     <div class="${exists ? 'tip' : 'trap'}"><b>${exists ? 'Limit exists.' : 'No limit.'}</b> ${P.why} ${exists && faOk && Math.abs(fa - LH) < 1e-9 ? 'And f(a) equals it ⇒ continuous here.' : exists ? 'But f(a) is ' + (faOk ? 'different' : 'not defined') + ' ⇒ not continuous here.' : ''}</div>`;
  };
  $('#lmS').onchange = run; $('#lmZ').oninput = run; run();
};

R7.cont = () => `
 <section class="panel"><h2>Continuity builder</h2>
  <p class="big-idea"><b>Big idea:</b> continuous at a ⇔ you can draw through x = a without lifting the pen ⇔ <b>LHL = RHL = f(a)</b>. Three lines in the exam: LHL = …, RHL = …, f(a) = …</p>
  <div class="ctrl"><label>a <input type="number" id="ca" value="1" style="width:70px"></label>
   <span>Left piece (x &lt; a): <input type="number" id="cl2" value="0" style="width:56px" step="any">x² + <input type="number" id="cl1" value="1" style="width:56px" step="any">x + <input type="number" id="cl0" value="2" style="width:56px" step="any"></span></div>
  <div class="ctrl"><span>Right piece (x &gt; a): <input type="number" id="cr2" value="0" style="width:56px" step="any">x² + <input type="number" id="cr1" value="2" style="width:56px" step="any">x + <input type="number" id="cr0" value="1" style="width:56px" step="any"></span>
   <label>f(a) <select id="cfa"><option value="L">uses left piece (≤)</option><option value="R">uses right piece (≥)</option><option value="V">separate value</option><option value="U">undefined</option></select></label><input type="number" id="cfv" value="3" style="width:70px" step="any"></div>
  <div class="actions">${[['Ex 32', '1|0|1|2|0|2|1|V|3'], ['Ex 33 (jump)', '2|0|1|1|0|1|3|R|0'], ['Ex 35 (k = 2)', '1|1|0|0|0|2|1|L|0'], ['Ex 34 (removable)', '2|1|0|0|1|0|0|V|5'], ['Practice 19', '5|0|1.8|1|0|3|-5|L|0'], ['Ex 26', '1|1|0|-1|-1|0|-1|L|0']].map(([n, v]) => `<button class="btn small" data-cp="${v}">${n}</button>`).join('')}</div>
  <div id="cOut"></div></section>
 <section class="panel"><h3>Points to remember</h3><ul class="clean"><li>Polynomials, eˣ, |x| are continuous everywhere; a rational function is continuous wherever its denominator ≠ 0.</li><li>[x] is discontinuous at every integer; sgn x and |x|/x are discontinuous at 0.</li><li>For f(a), use the piece with the "=" sign (≤ or ≥).</li><li>√x is continuous at 0 from the right only (its domain starts at 0).</li></ul></section>`;
A7.cont = () => {
  const ids = ['ca', 'cl2', 'cl1', 'cl0', 'cr2', 'cr1', 'cr0', 'cfa', 'cfv'];
  const run = () => {
    const v = id => +$('#' + id).value, a = v('ca'), L = [v('cl2'), v('cl1'), v('cl0')], R = [v('cr2'), v('cr1'), v('cr0')], mode = $('#cfa').value;
    const ev = (p, x) => p[0] * x * x + p[1] * x + p[2], lh = ev(L, a), rh = ev(R, a), fa = mode === 'L' ? lh : mode === 'R' ? rh : mode === 'V' ? v('cfv') : NaN;
    $('#cfv').style.display = mode === 'V' ? '' : 'none';
    const lim = Math.abs(lh - rh) < 1e-9, cont = lim && isFinite(fa) && Math.abs(fa - lh) < 1e-9;
    const ys = [lh, rh, fa, ev(L, a - 3), ev(R, a + 3)].filter(isFinite), y0 = Math.min(...ys) - 2, y1 = Math.max(...ys) + 2;
    const dots = [{x:a, y:lh, open:!(isFinite(fa) && Math.abs(fa - lh) < 1e-9), color:'var(--a1)', t:'LHL'}]; if (!lim) dots.push({x:a, y:rh, open:!(isFinite(fa) && Math.abs(fa - rh) < 1e-9), color:'var(--a2)', t:'RHL'}); if (isFinite(fa) && Math.abs(fa - lh) > 1e-9 && Math.abs(fa - rh) > 1e-9) dots.push({x:a, y:fa, t:'f(a)'});
    const ps = p => quad(...p);
    const kL = rh - L[0] * a * a - L[1] * a, kR = lh - R[0] * a * a - R[1] * a;
    $('#cOut').innerHTML = `${plotFn({id:'ct', x0:a - 3, x1:a + 3, y0, y1, vlines:[a], fns:[{f:x => x < a ? ev(L, x) : NaN, color:'var(--a1)'}, {f:x => x > a ? ev(R, x) : NaN, color:'var(--a2)'}], dots, aria:'piecewise function'})}
     ${table(['Check', 'Working', 'Value'], [['LHL', `lim x→${fmt(a)}⁻ (${ps(L)})`, fmt(lh, 4)], ['RHL', `lim x→${fmt(a)}⁺ (${ps(R)})`, fmt(rh, 4)], [`f(${fmt(a)})`, mode === 'L' ? 'left piece (≤)' : mode === 'R' ? 'right piece (≥)' : mode === 'V' ? 'given value' : 'not defined', isFinite(fa) ? fmt(fa, 4) : '—']], {firstTxt:true})}
     <div class="${cont ? 'tip' : 'trap'}"><b>${cont ? 'Continuous at x = ' + fmt(a) : 'NOT continuous at x = ' + fmt(a)}.</b> ${cont ? 'LHL = RHL = f(a).' : !lim ? `LHL ≠ RHL: a jump of ${fmt(Math.abs(rh - lh), 4)}. The limit does not exist.` : !isFinite(fa) ? 'The limit exists but f(a) is undefined (a removable discontinuity: define f(a) = ' + fmt(lh, 4) + ').' : `The limit is ${fmt(lh, 4)} but f(a) = ${fmt(fa, 4)} (removable: redefine f(a)).`}</div>
     ${!lim ? `<p class="note"><b>Find-k thinking:</b> to close the jump, the left constant would need to be <b>${fmt(kL, 4)}</b>, or the right constant <b>${fmt(kR, 4)}</b>${L[1] !== 0 || a !== 0 ? `, or the left x-coefficient ${a ? `<b>${fmt((rh - L[0] * a * a - L[2]) / a, 4)}</b>` : '—'}` : ''}.</p>` : ''}`;
  };
  ids.forEach(id => $('#' + id).oninput = $('#' + id).onchange = run);
  $$('[data-cp]').forEach(b => b.onclick = () => { b.dataset.cp.split('|').forEach((v, i) => $('#' + ids[i]).value = v); run(); });
  run();
};

const DF = [
 {s:'x²', f:x => x * x, d:x => 2 * x, ds:'2x', fp:['f(x + h) = x² + 2xh + h²', 'f(x + h) − f(x) = 2xh + h²', 'Divide by h: 2x + h', 'h → 0: f′(x) = 2x']},
 {s:'x³', f:x => x * x * x, d:x => 3 * x * x, ds:'3x²', fp:['f(x + h) = x³ + 3x²h + 3xh² + h³', 'f(x + h) − f(x) = 3x²h + 3xh² + h³', 'Divide by h: 3x² + 3xh + h²', 'h → 0: f′(x) = 3x²']},
 {s:'2x² + 3x', f:x => 2 * x * x + 3 * x, d:x => 4 * x + 3, ds:'4x + 3', fp:['f(x + h) = 2x² + 4xh + 2h² + 3x + 3h', 'f(x + h) − f(x) = 4xh + 2h² + 3h', 'Divide by h: 4x + 2h + 3', 'h → 0: f′(x) = 4x + 3']},
 {s:'1/x', f:x => 1 / x, d:x => -1 / (x * x), ds:'−1/x²', fp:['f(x + h) − f(x) = 1/(x + h) − 1/x = −h/[x(x + h)]', 'Divide by h: −1/[x(x + h)]', 'h → 0: f′(x) = −1/x²']},
 {s:'√x', f:Math.sqrt, d:x => 1 / (2 * Math.sqrt(x)), ds:'1/(2√x)', fp:['[√(x + h) − √x]/h × [√(x + h) + √x]/[√(x + h) + √x] (rationalise)', '= h/{h[√(x + h) + √x]} = 1/[√(x + h) + √x]', 'h → 0: f′(x) = 1/(2√x)'], pos:true},
 {s:'eˣ', f:Math.exp, d:Math.exp, ds:'eˣ', fp:['[e^(x + h) − eˣ]/h = eˣ (eʰ − 1)/h', 'Standard limit (eʰ − 1)/h → 1', 'f′(x) = eˣ']},
 {s:'log x', f:LN, d:x => 1 / x, ds:'1/x', fp:['[log(x + h) − log x]/h = (1/x)·log(1 + h/x)/(h/x)', 'Standard limit log(1 + t)/t → 1', 'f′(x) = 1/x'], pos:true},
];
R7.deriv = () => `
 <section class="panel"><h2>Secant → tangent: the derivative as a limit</h2>
  <p class="big-idea"><b>Big idea:</b> the slope between P(x, f(x)) and Q(x + h, f(x + h)) is the <b>average</b> rate of change. Let h → 0: Q slides onto P, the secant becomes the tangent, and its slope is <b>f′(x) = lim [f(x + h) − f(x)]/h</b>, the instantaneous rate.</p>
  <div class="ctrl"><label>f(x) <select id="dfS">${DF.map((d, i) => `<option value="${i}">${d.s}</option>`).join('')}</select></label><label>x <input type="range" id="dfX" min="-2" max="3" step="0.5" value="1"><span class="val" id="dfXv"></span></label><label>h <input type="range" id="dfH" min="0" max="100" value="85"><span class="val" id="dfHv"></span></label></div>
  <div id="dfOut"></div></section>
 <section class="panel"><h3>Particle motion</h3><p class="lede">If s(t) is distance, Δs/Δt is the average velocity and ds/dt is the velocity at an instant. For s = 22t the slope is 22 everywhere: constant velocity, 22 m/s.</p>
  <div class="formula"><span class="f">f′(x) = lim h→0 ${F('f(x + h) − f(x)', 'h')}</span><span class="f">① f(x + h) ② subtract f(x) ③ ÷ h, cancel ④ h → 0</span></div></section>`;
A7.deriv = () => {
  const run = () => {
    const D = DF[+$('#dfS').value]; if (D.pos && +$('#dfX').value <= 0) $('#dfX').value = 1;
    const x = +$('#dfX').value, h = 0.001 * Math.pow(2000, +$('#dfH').value / 100); $('#dfXv').textContent = fmt(x); $('#dfHv').textContent = fmt(h, 3);
    const fx = D.f(x), q = D.f(x + h), m = (q - fx) / h, t = D.d(x);
    const x0 = x - 2.5, x1 = x + 2.8, ys = []; for (let i = 0; i <= 60; i++){ const v = D.f(x0 + (x1 - x0) * i / 60); if (isFinite(v)) ys.push(v); } const y0 = Math.max(Math.min(...ys) - 1, fx - 8), y1 = Math.min(Math.max(...ys) + 1, fx + 8);
    $('#dfOut').innerHTML = `${plotFn({id:'df', x0, x1, y0, y1, fns:[{f:D.f, color:'var(--ink)'}, {f:X => fx + m * (X - x), color:'var(--a1)', wd:1.6}, {f:X => fx + t * (X - x), color:'var(--accent)', wd:1.6, dash:'6 4'}], dots:[{x, y:fx, t:'P', color:'var(--accent)'}, {x:x + h, y:q, t:'Q', color:'var(--a1)'}], labels:[{x, y:fx, t:' P', color:'var(--accent)'}, {x:x + h, y:q, t:' Q', color:'var(--a1)'}], aria:'secant and tangent'})}
     <p class="note"><span style="color:var(--a1)">― secant PQ</span> · <span style="color:var(--accent)">- - tangent at P</span></p>
     ${table(['h', '1', '0.1', '0.01', '0.001', '0.0001', 'limit'], [['[f(x + h) − f(x)]/h', ...[1, .1, .01, .001, .0001].map(H => fmt((D.f(x + H) - fx) / H, 5)), `<b>${fmt(t, 5)}</b>`]], {firstTxt:true})}
     <div class="stats-row"><div class="stat a1"><span>Secant slope (h = ${fmt(h, 3)})</span><b>${fmt(m, 4)}</b></div><div class="stat acc"><span>f′(${fmt(x)}) = ${D.ds}</span><b>${fmt(t, 4)}</b></div></div>
     <div class="calc"><div class="lbl">First principle for f(x) = ${D.s}</div><ol class="steps">${D.fp.map((s, i) => `<li class="${i === D.fp.length - 1 ? 'final' : ''}">${s}</li>`).join('')}</ol></div>`;
  };
  ['#dfS', '#dfX', '#dfH'].forEach(s => $(s).oninput = $(s).onchange = run); run();
};

R7.rules = () => `
 <section class="panel"><h2>Rule builder</h2>
  <p class="big-idea"><b>Remember:</b> Product: "first × d(second) + second × d(first)". Quotient: "Low d-High minus High d-Low, over Low squared". Chain: "derivative of the outer (inner kept) × derivative of the inner".</p>
  <div class="ctrl"><label>u <select id="ru">${FU.map((f, i) => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${f.s}</option>`).join('')}</select></label><label>v <select id="rv">${FU.map((f, i) => `<option value="${i}" ${i === 2 ? 'selected' : ''}>${f.s}</option>`).join('')}</select></label>
   <label>Outer for chain <select id="ro">${OUTER.map((o, i) => `<option value="${i}">${o.s('u')}</option>`).join('')}</select></label><label>check at x = <input type="number" id="rx" value="1.5" step="0.5" style="width:70px"></label></div>
  <div id="rOut"></div></section>
 <section class="panel"><h3>Standard derivatives</h3>
  ${table(['f(x)', 'c', 'xⁿ', '√x', '1/x', 'eˣ', 'aˣ', 'log x', 'logₐ x'], [['f′(x)', '0', 'n xⁿ⁻¹', '1/(2√x)', '−1/x²', 'eˣ', 'aˣ log a', '1/x', '1/(x log a)']], {firstTxt:true})}
  <div class="formula"><span class="f">d/dx [g(x)]ⁿ = n[g(x)]ⁿ⁻¹ g′(x)</span><span class="f">d/dx e^g = e^g · g′</span><span class="f">d/dx log g = g′/g</span><span class="f">d/dx √g = g′/(2√g)</span><span class="f">d/dx (ax + b)ⁿ = na(ax + b)ⁿ⁻¹</span></div>
  <p class="trap"><b>Traps:</b> (uv)′ ≠ u′v′ and (u/v)′ ≠ u′/v′; quotient order is u′v − uv′; don't forget the inner derivative; d/dx aˣ is NOT x·aˣ⁻¹; rewrite 1/√x as x^(−1/2) first.</p></section>`;
A7.rules = () => {
  const run = () => {
    const u = FU[+$('#ru').value], v = FU[+$('#rv').value], o = OUTER[+$('#ro').value], x = +$('#rx').value;
    const nd = f => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
    const rows = [
      ['u + v', `${u.s} + ${v.s}`, `${u.d} + ${v.d}`, u.df(x) + v.df(x), nd(t => u.f(t) + v.f(t))],
      ['u · v (product)', `${u.s} · ${v.s}`, `(${u.d})(${strip(v.s)}) + (${strip(u.s)})(${v.d})`, u.df(x) * v.f(x) + u.f(x) * v.df(x), nd(t => u.f(t) * v.f(t))],
      ['u / v (quotient)', `${u.s} / ${v.s}`, `[(${u.d})(${strip(v.s)}) − (${strip(u.s)})(${v.d})] / (${strip(v.s)})²`, (u.df(x) * v.f(x) - u.f(x) * v.df(x)) / Math.pow(v.f(x), 2), nd(t => u.f(t) / v.f(t))],
      ['outer(u) (chain)', o.s(strip(u.s)), `${o.d(strip(u.s))} × ${u.d}`, o.df(u.f(x)) * u.df(x), nd(t => o.f(u.f(t)))],
    ];
    $('#rOut').innerHTML = table(['Combination', 'Function', 'Derivative (assembled by the rule)', `Rule value at x = ${fmt(x)}`, 'Numerical check'], rows.map(r => [r[0], r[1], r[2], isFinite(r[3]) ? fmt(r[3], 5) : 'undefined', isFinite(r[4]) ? fmt(r[4], 5) + (isFinite(r[3]) && Math.abs(r[3] - r[4]) < 1e-3 * Math.max(1, Math.abs(r[3])) ? ' ✓' : '') : '—']), {txt:true})
      + `<p class="note">The numerical check computes [f(x + 0.000001) − f(x − 0.000001)] ÷ 0.000002 directly, so a ✓ proves the rule's formula is right at that point. Try a point outside the domain (e.g. x = −1 with log x) to see "undefined".</p>`;
  };
  ['#ru', '#rv', '#ro', '#rx'].forEach(s => $(s).oninput = $(s).onchange = run); run();
};

R7.apps = () => `
 <section class="panel"><h2>Marginal cost and marginal revenue</h2>
  <p class="big-idea"><b>Big idea:</b> MC = dC/dx is (approximately) the extra cost of one more unit; MR = dR/dx the extra revenue. While MR &gt; MC, producing more adds profit; profit is highest where <b>MR = MC</b> (slope of profit = 0).</p>
  <p>C(x) = 0.5x² + 10x + 500 · R(x) = 200x − x² (book example)</p>
  <div class="ctrl"><label>Units x <input type="range" id="mx" min="0" max="120" value="50"><span class="val" id="mxv"></span></label></div>
  <div id="mOut"></div></section>
 <section class="panel"><h2>Exponential growth (Case 25)</h2>
  <p class="lede">V(t) = 100e^(0.1t) thousand ₹. Its rate V′(t) = 10e^(0.1t) is always 10% of the value: the bigger it gets, the faster it grows.</p>
  <div class="ctrl"><label>t (years) <input type="range" id="vt" min="0" max="20" value="10"><span class="val" id="vtv"></span></label></div><div id="vOut"></div></section>`;
A7.apps = () => {
  const C = x => 0.5 * x * x + 10 * x + 500, Rv = x => 200 * x - x * x;
  const run = () => { const x = +$('#mx').value; $('#mxv').textContent = x; const mc = x + 10, mr = 200 - 2 * x, P = Rv(x) - C(x);
    $('#mOut').innerHTML = `${plotFn({id:'mc', x0:0, x1:120, y0:-1000, y1:11000, vlines:[x, 190 / 3], fns:[{f:C, color:'var(--neg)'}, {f:Rv, color:'var(--a2)'}, {f:X => Rv(X) - C(X), color:'var(--accent)', dash:'6 4'}], dots:[{x, y:C(x), color:'var(--neg)'}, {x, y:Rv(x), color:'var(--a2)'}], aria:'cost and revenue'})}
     <p class="note"><span style="color:var(--neg)">― cost C(x)</span> · <span style="color:var(--a2)">― revenue R(x)</span> · <span style="color:var(--accent)">- - profit R − C</span> · dashed line at x = 63.3 (MR = MC)</p>
     <div class="stats-row"><div class="stat"><span>MC = x + 10</span><b>₹${fmt(mc)}</b></div><div class="stat a2"><span>MR = 200 − 2x</span><b>₹${fmt(mr)}</b></div><div class="stat acc"><span>Profit R − C</span><b>₹${fmt(P)}</b></div></div>
     <div class="${mr > mc ? 'tip' : 'trap'}">${mr > mc ? `MR > MC: one more unit adds about ₹${fmt(mr - mc)} to profit. Keep producing.` : mr < mc ? `MR < MC: one more unit loses about ₹${fmt(mc - mr)}. Produce less.` : 'MR = MC: profit is at its maximum.'} MR = MC when 200 − 2x = x + 10 ⇒ x = 190/3 ≈ 63.3.</div>`; };
  $('#mx').oninput = run; run();
  const vr = () => { const t = +$('#vt').value; $('#vtv').textContent = t; const V = 100 * Math.exp(0.1 * t), d = 10 * Math.exp(0.1 * t);
    $('#vOut').innerHTML = `${plotFn({id:'vg', x0:0, x1:20, y0:0, y1:800, fns:[{f:T => 100 * Math.exp(0.1 * T), color:'var(--accent)'}, {f:T => V + d * (T - t), color:'var(--a1)', dash:'6 4', wd:1.6}], dots:[{x:t, y:V, color:'var(--a1)'}], aria:'exponential growth'})}
     <div class="stats-row"><div class="stat acc"><span>V(${t})</span><b>${fmt(V, 2)} thousand ₹</b></div><div class="stat a1"><span>V′(${t}) = 10e^(0.1t)</span><b>${fmt(d, 2)} thousand ₹/yr</b></div></div>`; };
  $('#vt').oninput = vr; vr();
};

R7.which = () => `<section class="panel"><h2>Which method? Which rule?</h2><div class="actions"><button class="btn small sel" data-deck="lim">Limit method</button><button class="btn small" data-deck="der">Derivative rule</button></div><div id="tr"></div></section>`;
A7.which = () => { $$('[data-deck]').forEach(b => b.onclick = () => { TRD = b.dataset.deck; $$('[data-deck]').forEach(x => x.classList.toggle('sel', x === b)); trStart(); }); trStart(); };
function trStart(){ TRO = shuffle(TRN[TRD].items.map((_, k) => k)); TRI = 0; TRS = {right:0, done:0, streak:0}; trRender(); }
function trRender(){
  const box = $('#tr'); if (!box) return; const D = TRN[TRD];
  if (TRI >= TRO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${TRS.right}/${TRS.done}.</b></div><div class="actions"><button class="btn primary" id="trAgain">Play again</button></div>`; $('#trAgain').onclick = trStart; return; }
  const [q] = D.items[TRO[TRI]];
  box.innerHTML = `<div class="actions"><span class="badge">${TRI + 1} / ${D.items.length}</span><span class="badge ok">Correct: ${TRS.right}</span><span class="badge big">Streak: ${TRS.streak}</span></div><p style="font-size:19px;font-family:var(--f-mono)">${q}</p><div class="actions">${D.opts.map((o, k) => `<button class="btn tro" data-k="${k}">${o}</button>`).join('')}</div><div id="trWhy"></div>`;
  $$('.tro', box).forEach(b => b.onclick = () => { if ($('#trWhy').innerHTML) return; const [, a, why] = D.items[TRO[TRI]], k = +b.dataset.k; TRS.done++;
    if (k === a){ TRS.right++; TRS.streak++; b.classList.add('sel'); } else { TRS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.tro[data-k="${a}"]`, box).classList.add('sel'); }
    $('#trWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${D.opts[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="trNext">Next</button></div>`;
    $('#trNext').onclick = () => { TRI++; trRender(); }; });
}

let EXF7 = 'all';
R7.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX7.length} questions from the CBSE book (examples, Check Your Progress, practice, MCQs, case studies). Type expressions like <code>2log2</code> or <code>10e</code>, <code>DNE</code> for "does not exist", <code>yes</code>/<code>no</code> for continuity.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS7)].map(([k, v]) => `<button class="btn small ${EXF7 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS7).filter(([k]) => GEN7[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX7.filter(e => EXF7 === 'all' || e.topic === EXF7).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS7[e.topic]}, e)))).join('')}</div>`;
A7.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF7 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx7(b.dataset.gen), {fresh:true})));
};
R7.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
A7.quiz = () => quizStart();
R7.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [
   ['Functions', 'each input → exactly one output; number of functions A → B = qᵖ; domain: denominator ≠ 0, √(·) ≥ 0, log(·) > 0; fog = f(g(x)) ≠ gof'],
   ['Graphs', 'aˣ: domain R, range (0, ∞), through (0, 1) · log x: domain (0, ∞), range R, through (1, 0) · [x]: range Z · |x|: [0, ∞) · sgn: {−1, 0, 1}'],
   ['Limits', 'exists ⇔ LHL = RHL (finite) · (xⁿ − aⁿ)/(x − a) → n aⁿ⁻¹ · (eˣ − 1)/x → 1 · (aˣ − 1)/x → log a · log(1 + x)/x → 1 · (1 + x)^(1/x) → e'],
   ['Continuity', 'LHL = RHL = f(a) · polynomials, eˣ, |x| continuous everywhere · [x] breaks at integers'],
   ['First principle', "f′(x) = lim h→0 [f(x + h) − f(x)]/h"],
   ['Derivatives', "(xⁿ)′ = nxⁿ⁻¹ · (√x)′ = 1/(2√x) · (1/x)′ = −1/x² · (eˣ)′ = eˣ · (aˣ)′ = aˣ log a · (log x)′ = 1/x"],
   ['Rules', "(uv)′ = u′v + uv′ · (u/v)′ = (u′v − uv′)/v² · dy/dx = (dy/du)(du/dx)"],
   ['Business', 'MC = dC/dx · MR = dR/dx · profit maximum where MR = MC']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Writing "limit = 0/0". It is a signal to simplify, never an answer.</li><li>Deciding a limit from f(a): the limit ignores the value at a.</li>
  <li>Continuity: writing only LHL = RHL and forgetting f(a). Write three separate lines.</li><li>First principle: skipping the line "h → 0" or substituting h = 0 before cancelling.</li>
  <li>Quotient rule in the wrong order; missing the inner derivative in the chain rule.</li><li>Rates without units ("₹ per unit", "thousand ₹ per year").</li>
  <li>Book slips to know: Ex 15(iii) is x → −2; Ex 26 limit does NOT exist; CYP 7.5 1(ii) = 5x⁴ − 3x² + 10x − 2; CYP 7.5 Q4 k = 20/3; range of aˣ is (0, ∞).</li></ul></section>`;

LAB.examples = EX7;

/* =====================================================================================
   UPGRADE 2026-12-06 · every concept animated (▶ Play / scrub), a dropdown of worked examples on
   every concept tab (Book · Commerce · Exam · New) and "Commerce in action" cards.
   Item = {t, tag, q, d (data; d.tp = a T7 template or one of MK7 below), steps, a (answer text), biz}.
   tests/test07.py recomputes every answer in Python (numerical limits/derivatives, Fractions elsewhere).
   ===================================================================================== */
const sg7 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const fin7 = (txt, done) => `<p class="note" style="margin-top:8px">${done ? `Answer: <b data-final>${txt}</b>` : 'Answer: <b>…</b> (press ▶ Play or drag the slider)'}</p>`;
const fire7 = (sel, v) => { const el = $(sel); if (!el) return; el.value = v; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); };
const biz7 = cards => `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${cards.map(c => bizCard(c[0], c[1])).join('')}</div></section>`;
const watch7 = (id, title, idea, label, items, gen, load) => `<section class="panel"><h2>${title}</h2><p class="big-idea">${idea}</p>${player(id, label)}
  <div class="scene" style="margin-top:10px"><div id="${id}G"></div><div id="${id}R"></div></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>${xbox(id, {items, gen, load, label:'Examples', preGen:3})}</section>`;
const kv7 = rows => `<div class="atw"><table class="atab">${rows.map((r, i) => `<tr${r[2] ? ' class="hot"' : ''}><td style="text-align:left;white-space:normal;font-family:var(--f-body)">${r[0]}</td><td style="text-align:left;white-space:normal">${r[1]}</td></tr>`).join('')}</table></div>`;
const st7 = s => String(s).replace(/<[a-zA-Z\/][^>]*>/g, '');
/* polynomials: coefficient arrays, highest power first */
const pv7 = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
const pd7 = cs => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i));
const ps7 = cs => { const d = cs.length - 1; let s = ''; cs.forEach((c, i) => { if (!c) return; const p = d - i, ab = Math.abs(c); s += (s ? ` ${c < 0 ? '−' : '+'} ` : c < 0 ? '−' : '') + (ab === 1 && p ? '' : Number.isInteger(ab) ? fr(ab) : fmt(ab, 4)) + (p ? 'x' + (p > 1 ? sup(p) : '') : ''); }); return s || '0'; };
const ev7 = (p, x) => p.length === 3 ? p[0] * x * x + p[1] * x + p[2] : p[0] * x + p[1];
const pc7 = p => p.length === 3 ? quad(...p) : lin(...p);
const pr7 = v => v < 0 ? `(${fr(v)})` : fr(v);
const ru7 = v => (v < 0 ? '−₹' : '₹') + fr(Math.abs(v));
/* y-range of f on [x0, x1] that ignores spikes near asymptotes */
function yr7(f, x0, x1, extra = []){
  const ys = []; for (let i = 0; i <= 240; i++){ const v = f(x0 + (x1 - x0) * i / 240); if (isFinite(v)) ys.push(v); }
  ys.sort((a, b) => a - b); const lo = ys.length ? ys[Math.floor(ys.length * 0.04)] : -1, hi = ys.length ? ys[Math.ceil(ys.length * 0.96) - 1] : 1;
  let y0 = Math.min(lo, ...extra.filter(isFinite)), y1 = Math.max(hi, ...extra.filter(isFinite)); if (!(y1 - y0 > 1e-9)){ y0 -= 1; y1 += 1; }
  const pad = (y1 - y0) * 0.14; return [y0 - pad, y1 + pad];
}

/* ---------- extra step builders (the T7 templates cover the rest) ---------- */
const FN7 = {sq:['x²', x => x * x], cube:['x³', x => x * x * x], abs:['|x|', Math.abs], floor:['[x]', Math.floor], sgn:['sgn x', x => Math.sign(x)], recip:['1/x', x => 1 / x], sqrt:['√x', x => x >= 0 ? Math.sqrt(x) : NaN], exp2:['2ˣ', x => Math.pow(2, x)]};
const sf7 = s => FN7[s[0]] ? FN7[s[0]][1] : s[0] === 'lin' ? (x => s[1] * x + s[2]) : s[0] === 'const' ? (() => s[1]) : s[0] === 'floorlin' ? (x => s[1] * Math.floor(x) + s[2]) : s[0] === 'absk' ? (x => s[1] * Math.abs(x - s[2])) : null;
const sn7 = (s, v = 'x') => (FN7[s[0]] ? FN7[s[0]][0] : s[0] === 'lin' ? lin(s[1], s[2]) : s[0] === 'const' ? fr(s[1]) : s[0] === 'floorlin' ? `${fr(s[1])}[x] + ${fr(s[2])}` : `${fr(s[1])}|${xm(s[2])}|`).replace(/x/g, v);
const MK7 = {
  val(D){ const f = sf7(D.f), v = f(D.x0), s = sn7(D.f);
    const st = [`f(x) = ${s}${D.f[0] === 'floor' || D.f[0] === 'floorlin' ? ' ([x] = the greatest integer ≤ x)' : D.f[0] === 'sgn' ? ' (sgn x = −1, 0 or 1 for x < 0, x = 0, x > 0)' : ''}`, `Put x = ${fr(D.x0)}: f(${fr(D.x0)}) = ${sn7(D.f, '(' + fr(D.x0) + ')')}`];
    if (D.f[0] === 'floor' || D.f[0] === 'floorlin') st.push(`[${fr(D.x0)}] = ${fr(Math.floor(D.x0))}${D.x0 < 0 ? ' (go DOWN to the next integer, not towards 0)' : ''}`);
    st.push(`= ${fr(v)}`); return {steps:st, ansText:D.money ? ru7(v) : fr(v)}; },
  fog(D){ const f = sf7(D.f), g = sf7(D.g), inner = D.tp === 'fog' ? g : f, outer = D.tp === 'fog' ? f : g, IN = D.tp === 'fog' ? D.g : D.f, OUT = D.tp === 'fog' ? D.f : D.g, u = inner(D.x0), v = outer(u);
    return {steps:[`${D.tp === 'fog' ? 'fog(x) = f(g(x))' : 'gof(x) = g(f(x))'}: work from the inside out (the function written on the right acts first)`, `Inside: ${D.tp === 'fog' ? 'g' : 'f'}(${fr(D.x0)}) = ${sn7(IN, '(' + fr(D.x0) + ')')} = ${fr(u)}`, `Outside: ${D.tp === 'fog' ? 'f' : 'g'}(${fr(u)}) = ${sn7(OUT, '(' + fr(u) + ')')} = ${fr(v)}`], ansText:D.money ? ru7(v) : fr(v)}; },
  gof(D){ return MK7.fog(D); },
  contQ(D){ const lh = ev7(D.L, D.a), rh = ev7(D.R, D.a), fa = D.fa === 'L' ? lh : D.fa === 'R' ? rh : D.fa === 'U' ? NaN : D.fa, ok = Math.abs(lh - rh) < 1e-9 && isFinite(fa) && Math.abs(fa - lh) < 1e-9, A = fr(D.a);
    return {steps:[`LHL = lim x→${A}⁻ (${pc7(D.L)}) = ${fr(lh)}`, `RHL = lim x→${A}⁺ (${pc7(D.R)}) = ${fr(rh)}`, `f(${A}) = ${D.fa === 'L' ? `${fr(lh)} (the "≤" piece)` : D.fa === 'R' ? `${fr(rh)} (the "≥" piece)` : D.fa === 'U' ? 'not defined' : `${fr(fa)} (given)`}`,
      ok ? `LHL = RHL = f(${A}) ⇒ continuous at x = ${A}` : Math.abs(lh - rh) > 1e-9 ? `${fr(lh)} ≠ ${fr(rh)}: the graph jumps by ${fr(Math.abs(rh - lh))} ⇒ not continuous` : !isFinite(fa) ? `The limit ${fr(lh)} exists but f(${A}) is not defined ⇒ not continuous` : `The limit is ${fr(lh)} but f(${A}) = ${fr(fa)} ⇒ not continuous (removable)`], ansText:ok ? 'Continuous' : 'Not continuous'}; },
  fk(D){ const kSide = D.side === 'L' ? D.L : D.R, other = D.side === 'L' ? ev7(D.R, D.a) : ev7(D.L, D.a), base = ev7(kSide, D.a), k = other - base, A = fr(D.a);
    return {steps:[`For continuity at ${A}: LHL = RHL = f(${A}).`, `${D.side === 'L' ? 'LHL' : 'RHL'} = ${pc7(kSide)} + k at x = ${A} ⇒ ${fr(base)} + k`, `${D.side === 'L' ? 'RHL' : 'LHL'} = ${pc7(D.side === 'L' ? D.R : D.L)} at x = ${A} ⇒ ${fr(other)}`, `Equate: ${fr(base)} + k = ${fr(other)} ⇒ k = ${fr(k)}`], ansText:'k = ' + fr(k), k}; },
  fpx(D){ const P = {x3:[DF[1], x => 3 * x * x], recip:[DF[3], x => -1 / (x * x)], sqrt:[DF[4], x => 1 / (2 * Math.sqrt(x))]}[D.fn], v = P[1](D.x0);
    return {steps:[`f(x) = ${P[0].s}. Definition: f′(x) = lim h→0 ${F('f(x + h) − f(x)', 'h')}`].concat(P[0].fp, [`f′(${fr(D.x0)}) = ${P[0].ds.replace(/x/g, '(' + fr(D.x0) + ')')} = ${fr(v)}`]), ansText:fr(v)}; },
  prod(D){ const u = pv7(D.u, D.x0), up = pv7(pd7(D.u), D.x0), v = pv7(D.v, D.x0), vp = pv7(pd7(D.v), D.x0), r = up * v + u * vp, X = fr(D.x0);
    return {steps:[`Product rule: (uv)′ = u′v + uv′ with u = ${ps7(D.u)}, v = ${ps7(D.v)}`, `u′ = ${ps7(pd7(D.u))}, v′ = ${ps7(pd7(D.v))}`, `At x = ${X}: u = ${fr(u)}, u′ = ${fr(up)}, v = ${fr(v)}, v′ = ${fr(vp)}`, `dy/dx = ${pr7(up)} × ${pr7(v)} + ${pr7(u)} × ${pr7(vp)} = ${fr(r)}`], ansText:fr(r)}; },
  quotP(D){ const u = pv7(D.u, D.x0), up = pv7(pd7(D.u), D.x0), v = pv7(D.v, D.x0), vp = pv7(pd7(D.v), D.x0), r = (up * v - u * vp) / (v * v), X = fr(D.x0);
    return {steps:[`Quotient rule: (u/v)′ = ${F("u′v − uv′", 'v²')} with u = ${ps7(D.u)}, v = ${ps7(D.v)}`, `u′ = ${ps7(pd7(D.u))}, v′ = ${ps7(pd7(D.v))}`, `At x = ${X}: u = ${fr(u)}, u′ = ${fr(up)}, v = ${fr(v)}, v′ = ${fr(vp)}`, `dy/dx = ${F(`${pr7(up)} × ${pr7(v)} − ${pr7(u)} × ${pr7(vp)}`, `${pr7(v)}²`)} = ${F(fr(up * v - u * vp), fr(v * v))} = ${fr(r)}`], ansText:fr(r)}; },
  chainP(D){ const u = pv7(D.u, D.x0), up = pv7(pd7(D.u), D.x0), r = D.n * Math.pow(u, D.n - 1) * up, N = Number.isInteger(D.n) ? sup(D.n) : `^(${fr(D.n)})`, N1 = Number.isInteger(D.n) ? sup(D.n - 1) : `^(${fr(D.n - 1)})`;
    return {steps:[`Chain rule: y = (u)${N} with inner u = ${ps7(D.u)}, so dy/dx = ${fr(D.n)}(u)${N1} × u′`, `u′ = ${ps7(pd7(D.u))}`, `At x = ${fr(D.x0)}: u = ${fr(u)}, u′ = ${fr(up)}`, `dy/dx = ${fr(D.n)} × (${fr(u)})${N1} × ${pr7(up)} = ${fr(D.n)} × ${fr(Math.pow(u, D.n - 1))} × ${pr7(up)} = ${fr(r)}`], ansText:fr(r)}; },
  mc(D){ return marg7(D, 'C', 'MC', 'marginal cost'); }, mr(D){ return marg7(D, 'R', 'MR', 'marginal revenue'); },
  mp(D){ const mr = pv7(pd7(D.R), D.x0), mc = pv7(pd7(D.C), D.x0), v = mr - mc;
    return {steps:[`Profit P(x) = R(x) − C(x), so marginal profit = MR − MC`, `MR = R′(x) = ${ps7(pd7(D.R))} ⇒ at x = ${fr(D.x0)}: ${fr(mr)}`, `MC = C′(x) = ${ps7(pd7(D.C))} ⇒ at x = ${fr(D.x0)}: ${fr(mc)}`, `MP = ${fr(mr)} − ${pr7(mc)} = ${fr(v)} ⇒ ${v > 0 ? 'one more unit still adds profit' : v < 0 ? 'one more unit reduces profit' : 'profit is at its peak'}`], ansText:ru7(v) + ' per unit'}; },
  ac(D){ const c = pv7(D.C, D.x0), v = c / D.x0;
    return {steps:['Average cost AC = C(x)/x (total cost shared over the units)', `C(${fr(D.x0)}) = ${ps7(D.C).replace(/x/g, '(' + fr(D.x0) + ')')} = ${fr(c)}`, `AC = ${fr(c)} ÷ ${fr(D.x0)} = ${fr(v)}`, 'On the graph: AC is the slope of the line from the origin to the point on C(x); MC is the slope of the tangent.'], ansText:ru7(v) + ' per unit'}; },
  opt(D){ const R1 = pd7(D.R), C1 = pd7(D.C), x = (C1[1] - R1[1]) / (R1[0] - C1[0]);
    return {steps:['Profit is highest where MR = MC (the slope of profit is 0)', `MR = ${ps7(R1)}, MC = ${ps7(C1)}`, `${ps7(R1)} = ${ps7(C1)} ⇒ ${fr(R1[0] - C1[0])}x = ${fr(C1[1] - R1[1])}`, `x = ${fr(x)}${Number.isInteger(x) ? '' : ` ≈ ${fmt(x, 2)}`} units`], ansText:'x = ' + fr(x)}; },
  expg(D){ const k = D.P * D.r, m = D.r * D.t, v = k * Math.exp(m), E = m === 1 ? 'e' : `e^${fr(m)}`;
    return {steps:[`Chain rule: d/dt [${fr(D.P)}e^(${fr(D.r)}t)] = ${fr(D.P)} × ${fr(D.r)} × e^(${fr(D.r)}t) = ${fr(k)}e^(${fr(D.r)}t)`, `At t = ${fr(D.t)}: ${fr(k)}e^(${fr(D.r)} × ${fr(D.t)}) = ${fr(k)}${E}`, `≈ ${fr(k)} × ${fmt(Math.exp(m), 4)} = ${fmt(v, 2)}`, 'The growth rate is always r × (current value): the bigger it is, the faster it grows.'], ansText:`${fr(k)}${E} ≈ ${fmt(v, 2)}`}; },
};
function marg7(D, K, ab, name){ const cs = D[K], d = pd7(cs), v = pv7(d, D.x0);
  return {steps:[`${ab} = d${K}/dx (${name}: about the extra ${K === 'C' ? 'cost' : 'revenue'} of one more unit)`, `${K}(x) = ${ps7(cs)} ⇒ ${ab} = ${ps7(d)}`, `At x = ${fr(D.x0)}: ${ps7(d).replace(/x/g, '(' + fr(D.x0) + ')')} = ${fr(v)}`], ansText:ru7(v) + ' per unit'}; }
const tpOf7 = f => Object.keys(T7).find(k => T7[k] === f);
function mk7(D){
  const r = (MK7[D.tp] || T7[D.tp])(D), st = r.steps.slice(), a = D.tp === 'findK' ? 'k = ' + r.ansText : D.tp === 'limExp' && D.base ? `${D.k} log ${D.base} ≈ ${fmt(r.ans, 4)}` : r.ansText;
  if (/^Answer:/.test(st7(st[st.length - 1]))) st.pop(); if (D.slip) st.push(`Book slip: ${D.slip}`); st.push(`Answer: <b>${a}</b>`); return {steps:st, a};
}
const it7 = (t, tag, q, d, biz) => Object.assign({t, tag, q, d, biz}, mk7(d));
const ex7 = id => EX7.find(e => e.id === id), bk7 = (id, t, extra = {}) => { const e = ex7(id); return it7(t, 'Book', e.q, Object.assign({tp:tpOf7(e.tpl), src:e.src}, e.p, extra)); };
const fromGen7 = g => it7(st7(g.q).slice(0, 60), 'New', g.q, Object.assign({tp:tpOf7(g.tpl)}, g.p));

/* =============== 1 · Graph gallery: read a value off the curve =============== */
function grScene(it, t){
  const D = it.d, end = t >= 1 - 1e-9, isC = D.tp !== 'val', f = sf7(D.f), g = isC ? sf7(D.g) : null;
  const H = isC ? (D.tp === 'fog' ? (x => f(g(x))) : (x => g(f(x)))) : f, w = D.win || [-3, 3], x0 = w[0], x1 = w[1], v = H(D.x0), u = isC ? (D.tp === 'fog' ? g(D.x0) : f(D.x0)) : null;
  const drawTo = x0 + (x1 - x0) * sg7(t, 0, .55), [y0, y1] = yr7(H, x0, x1, [v, 0]), stp = ['floor', 'floorlin', 'sgn'].includes(D.f[0]) || (isC && D.g[0] === 'floor');
  const fns = [{f:x => x <= drawTo ? H(x) : NaN, color:'var(--accent)', skip:stp ? (x, dx) => Math.abs(x - Math.round(x)) < dx : null}];
  if (isC && t > .2) fns.unshift({f:x => x <= drawTo ? (D.tp === 'fog' ? g(x) : f(x)) : NaN, color:'var(--muted)', wd:1.4, dash:'5 4'});
  const show = sg7(t, .55, .9), dots = show > 0 ? [{x:D.x0, y:y0 + (v - y0) * show, color:'var(--a1)', r:6, t:'reading'}] : [];
  const svg = plotFn({id:'xgr', w:520, h:280, x0, x1, y0, y1, vlines:show > 0 ? [D.x0] : [], fns, dots, labels:end ? [{x:D.x0 + (x1 - x0) * 0.03, y:v, t:`(${fr(D.x0)}, ${fr(v)})`, color:'var(--a1)'}] : [], aria:'graph with a reading'});
  $('#l7grG').innerHTML = svg;
  const rows = isC ? [['x', fr(D.x0)], [`${D.tp === 'fog' ? 'g' : 'f'}(x) first (dashed curve)`, show > .3 ? fr(u) : '…'], [`then ${D.tp === 'fog' ? 'f' : 'g'} of that`, end ? fr(v) : '…', end]] : [['function', sn7(D.f)], ['x', fr(D.x0)], ['value', end ? fr(v) : '…', end]];
  $('#l7grR').innerHTML = kv7(rows) + `<p class="note">${isC ? `Solid curve = ${D.tp}(x); dashed = the inner function.` : 'The curve is drawn left to right; then we read the height at x.'}</p>` + fin7(it.a, end);
}
const OPF7 = {sq:'0', sqrt:'1', abs:'2'}, OPG7 = {'1,1':'0', '3,1':'1', '1,-2':'2'};
const grLoad = it => { const D = it.d; if (D.tp === 'fog' && OPF7[D.f[0]] && D.g[0] === 'lin' && OPG7[D.g.slice(1).join(',')]){ fire7('#opf', OPF7[D.f[0]]); fire7('#opg', OPG7[D.g.slice(1).join(',')]); }
  playLoop('l7gr', 3.5, t => grScene(it, t), 1); };
const GV = (t, tag, q, f, x0, extra = {}, biz) => it7(t, tag, q, Object.assign({tp:'val', f, x0}, extra), biz);
const GC = (t, tag, q, tp, f, g, x0, extra = {}, biz) => it7(t, tag, q, Object.assign({tp, f, g, x0}, extra), biz);
const GR_ITEMS = () => [
  GV('[−2.3] (greatest integer)', 'Exam', 'Find [−2.3], where [x] is the greatest integer function.', ['floor'], -2.3),
  GV('[3.7]', 'Exam', 'Find [3.7].', ['floor'], 3.7),
  GV('sgn(−5)', 'Exam', 'Find sgn(−5), where sgn is the signum function.', ['sgn'], -5),
  GV('2ˣ at x = −1', 'Exam', 'f(x) = 2ˣ. Find f(−1). (aˣ is always positive: its range is (0, ∞).)', ['exp2'], -1, {slip:'the book prints the range of aˣ as R; it is (0, ∞), as this positive value shows.'}),
  GV('1/x at x = −1/2', 'Exam', 'f(x) = 1/x. Find f(−1/2).', ['recip'], -0.5),
  GV('x³ at x = −2', 'Exam', 'f(x) = x³. Find f(−2).', ['cube'], -2),
  GV('√x at x = 2.25', 'Exam', 'f(x) = √x. Find f(2.25).', ['sqrt'], 2.25, {win:[-1, 4]}),
  GC('fog(2) for f = x², g = x + 1', 'Exam', 'f(x) = x², g(x) = x + 1. Find fog(2).', 'fog', ['sq'], ['lin', 1, 1], 2),
  GC('gof(2) for f = x², g = x + 1', 'Exam', 'f(x) = x², g(x) = x + 1. Find gof(2) (compare with fog(2)).', 'gof', ['sq'], ['lin', 1, 1], 2),
  GC('fog(5) for f = √x, g = 3x + 1', 'Exam', 'f(x) = √x, g(x) = 3x + 1. Find fog(5).', 'fog', ['sqrt'], ['lin', 3, 1], 5, {win:[-1, 6]}),
  GC('fog(−1) for f = |x|, g = x − 2', 'Exam', 'f(x) = |x|, g(x) = x − 2. Find fog(−1).', 'fog', ['abs'], ['lin', 1, -2], -1),
  GC('gof(−1) for f = |x|, g = x − 2', 'Exam', 'f(x) = |x|, g(x) = x − 2. Find gof(−1).', 'gof', ['abs'], ['lin', 1, -2], -1),
  GV('Courier charge by weight slab', 'Commerce', 'A courier charges ₹40 plus ₹25 for every full kg: C(w) = 25[w] + 40. Find the charge for a 3.6 kg parcel.', ['floorlin', 25, 40], 3.6, {win:[0, 6], money:true}, 'Slab pricing (courier, parking, phone data) is a step function: the price jumps at each slab, so it is discontinuous at those points.'),
  GV('Cost of 30 units', 'Commerce', 'A workshop has a fixed cost of ₹500 and spends ₹20 per unit: C(x) = 20x + 500. Find C(30).', ['lin', 20, 500], 30, {win:[0, 50], money:true}, 'A linear cost function: the intercept is the fixed cost, the slope is the cost per unit.'),
  GV('Penalty for missing a target', 'Commerce', 'A plant pays a penalty of ₹5 for each unit it misses its target of 100 by (either way): P(x) = 5|x − 100|. Find the penalty at x = 92.', ['absk', 5, 100], 92, {win:[80, 120], money:true}, 'The modulus measures distance from a target. The V-shaped graph is continuous but has a corner at the target.'),
  GC('Shipping, then GST', 'Commerce', 'A shop adds ₹50 shipping, g(x) = x + 50, and then 18% GST, f(x) = 1.18x. Find the bill fog(200) for a ₹200 item.', 'fog', ['lin', 1.18, 0], ['lin', 1, 50], 200, {win:[0, 300], money:true}, 'The order of composition matters: gof(200) = 1.18 × 200 + 50 = ₹286, but fog(200) = ₹295 because GST is charged on shipping too.'),
];
function grGen(){
  if (Math.random() < .5){ const f = pick([['floor'], ['sgn'], ['recip'], ['cube'], ['sq'], ['abs'], ['exp2']]), x0 = f[0] === 'floor' ? pick([-2.5, -1.2, -0.4, 0.7, 1.5, 2.9]) : f[0] === 'exp2' ? pick([-2, -1, 0, 1, 2]) : f[0] === 'recip' ? pick([-2, -0.5, 0.25, 2, 4]) : pick([-2, -1.5, -1, 0.5, 2, 3]);
    return it7(`${FN7[f[0]][0]} at x = ${fr(x0)}`, 'New', `f(x) = ${FN7[f[0]][0]}. Find f(${fr(x0)}).`, {tp:'val', f, x0}); }
  const f = pick([['sq'], ['abs'], ['lin', 2, -1], ['lin', 3, 0]]), g = pick([['lin', 1, 1], ['lin', 2, 3], ['lin', 1, -2], ['sq'], ['abs']].filter(x => x.join() !== f.join())), tp = pick(['fog', 'gof']), x0 = pick([-2, -1, 1, 2, 3]);
  return it7(`${tp}(${x0}) for f = ${sn7(f)}, g = ${sn7(g)}`, 'New', `f(x) = ${sn7(f)}, g(x) = ${sn7(g)}. Find ${tp}(${x0}).`, {tp, f, g, x0});
}

/* =============== 2 · Limit microscope: walk in from both sides =============== */
const CF7 = {l1:x => (6 * x * x - 7 * x) / x, l4:x => (2 * x - 3) * (Math.sqrt(x) - 1) / (2 * x * x + x - 3), l14:x => 2 / (1 - x * x) + 1 / (x - 1), l15:x => (Math.sqrt(3 + x) - Math.sqrt(5 - x)) / (x * x - 1), rev:x => (100 * x - x * x - 1600) / (x - 20)};
function lf7(D){
  switch (D.tp){
    case 'limFact': return {f:x => (x - D.p) * (x - D.q) / (x - D.p), a:D.p};
    case 'limStd': return {f:x => (Math.pow(x, D.n) - Math.pow(D.a, D.n)) / (x - D.a), a:D.a};
    case 'limRatio': return {f:x => (Math.pow(x, D.m) - Math.pow(D.a, D.m)) / (Math.pow(x, D.n) - Math.pow(D.a, D.n)), a:D.a};
    case 'limExp': return {f:x => (Math.pow(D.base || Math.E, D.k * x) - 1) / x, a:0};
    case 'lr': return {f:x => x < D.a ? ev7(D.L, x) : ev7(D.R, x), a:D.a, lh:ev7(D.L, D.a), rh:ev7(D.R, D.a)};
    default: return {f:CF7[D.fid], a:D.at};
  }
}
function lmScene(it, t){
  const D = it.d, S = lf7(D), a = S.a, w = D.w || (D.tp === 'limStd' || D.tp === 'limRatio' ? 1 : D.tp === 'limExp' ? 0.6 : 1.5), end = t >= 1 - 1e-9;
  const lh = S.lh != null ? S.lh : S.f(a - 1e-6), rh = S.rh != null ? S.rh : S.f(a + 1e-6), same = Math.abs(lh - rh) < 1e-4 * Math.max(1, Math.abs(lh));
  const dx = w * 0.9 * Math.pow(1 - sg7(t, .1, .9), 1.6), xl = a - Math.max(dx, w * 1e-3), xr = a + Math.max(dx, w * 1e-3), fl = S.f(xl), frr = S.f(xr);
  const [y0, y1] = yr7(x => Math.abs(x - a) < 1e-9 ? NaN : S.f(x), a - w, a + w, [lh, rh]);
  const dots = [{x:xl, y:fl, color:'var(--a1)', r:5, t:'from the left'}, {x:xr, y:frr, color:'var(--a2)', r:5, t:'from the right'}];
  if (t > .9) dots.push({x:a, y:lh, open:true, color:'var(--a1)', r:7, t:'LHL'}), same || dots.push({x:a, y:rh, open:true, color:'var(--a2)', r:7, t:'RHL'});
  $('#l7lmG').innerHTML = plotFn({id:'xlm', w:520, h:280, x0:a - w, x1:a + w, y0, y1, vlines:[a], fns:[{f:x => Math.abs(x - a) < 1e-9 ? NaN : S.f(x), color:'var(--ink)', wd:1.8, skip:D.tp === 'lr' ? (x, d) => Math.abs(x - a) < d : null}], dots, aria:'limit microscope'});
  const sh = v => isFinite(v) ? fmt(v, 5) : '—';
  $('#l7lmR').innerHTML = kv7([[`<span style="color:var(--a1)">left: x = ${fmt(xl, 5)}</span>`, sh(fl)], [`<span style="color:var(--a2)">right: x = ${fmt(xr, 5)}</span>`, sh(frr)], ['LHL', t > .9 ? sh(lh) : '…'], ['RHL', t > .9 ? sh(rh) : '…'], ['verdict', end ? (same ? 'LHL = RHL: the limit exists' : 'LHL ≠ RHL: no limit') : '…', end]])
    + `<p class="note">The open circle is the limit: the value the curve heads for, whatever happens exactly at x = ${fr(a)}.</p>` + fin7(it.a, end);
}
const lmLoad = it => { if (it.d.lmp != null) fire7('#lmS', it.d.lmp); playLoop('l7lm', 4, t => lmScene(it, t), 1); };
const LM_ITEMS = () => [
  bk7('l2', '(x² + 2x − 3)/(x − 1), x → 1'), bk7('l3', '(x² − 9)/(x − 3), x → 3'),
  it7('(6x² − 7x)/x, x → 0', 'Book', ex7('l1').q, {tp:'custom', fid:'l1', at:0, py:'(6*x**2-7*x)/x', given:ex7('l1').p.given, steps:ex7('l1').p.steps, ansText:'−7'}),
  it7('(2x − 3)(√x − 1)/(2x² + x − 3), x → 1', 'Book', ex7('l4').q, {tp:'custom', fid:'l4', at:1, py:'(2*x-3)*(sqrt(x)-1)/(2*x**2+x-3)', steps:ex7('l4').p.steps, ansText:'−1/10'}),
  bk7('l5', '(x⁴ − 16)/(x − 2), x → 2'), bk7('l6', '(x³ − 8)/(x − 2), x → 2'), bk7('l7', '(x⁷ − 1)/(x − 1), x → 1'), bk7('l8', '(x¹² − 1)/(x⁹ − 1), x → 1'),
  bk7('l9', '(x³ + 8)/(x⁵ + 32), x → −2 (book misprints −3)', {slip:'the book prints x → −3; but (x³ + 8)/(x⁵ + 32) = (x³ − (−2)³)/(x⁵ − (−2)⁵) is 0/0 only at x = −2 (at −3 it is just −19/−211), so the intended limit is x → −2.'}), bk7('l10', '(x¹⁰ − 1024)/(x⁵ − 32), x → 2'),
  it7('2/(1 − x²) + 1/(x − 1), x → 1', 'Book', ex7('l14').q, {tp:'custom', fid:'l14', at:1, py:'2/(1-x**2)+1/(x-1)', steps:ex7('l14').p.steps, ansText:'1/2'}),
  it7('[√(3 + x) − √(5 − x)]/(x² − 1), x → 1', 'Book', ex7('l15').q, {tp:'custom', fid:'l15', at:1, py:'(sqrt(3+x)-sqrt(5-x))/(x**2-1)', steps:ex7('l15').p.steps, ansText:'1/4'}),
  bk7('e1', '(e⁵ˣ − 1)/x, x → 0'), bk7('h1', 'Ex 17: x + 2 | 3x − 1 at 1', {lmp:4}), bk7('h2', 'Ex 18: 2x + 1 | x + 3 at 2', {lmp:5}), bk7('h3', 'Ex 24: x² + 2x | 3x − 1 at 1'), bk7('h4', 'Ex 26: the book says the limit exists', {slip:'the book concludes that the limit exists; in fact LHL = 0 and RHL = −2, so it does not.'}),
  it7('Average cost of extra units → marginal cost', 'Commerce', 'C(x) = x² + 20x (₹). The average cost of the extra units from 10 to x is [C(x) − C(10)]/(x − 10) = (x² + 20x − 300)/(x − 10). Find its limit as x → 10.', {tp:'limFact', p:10, q:-30, show:'(x² + 20x − 300)/(x − 10)', w:6}, 'This limit IS the marginal cost at x = 10 (₹40 per unit): the derivative is a limit of average rates.'),
  it7('Revenue: average rate → instant rate', 'Commerce', 'R(x) = 100x − x² (₹). Find lim x→20 [R(x) − R(20)]/(x − 20), i.e. lim (100x − x² − 1600)/(x − 20).', {tp:'custom', fid:'rev', at:20, w:6, py:'(100*x-x**2-1600)/(x-20)', steps:['R(20) = 2000 − 400 = 1600, and substitution gives 0/0', '100x − x² − 1600 = −(x² − 100x + 1600) = −(x − 20)(x − 80)', 'Cancel (x − 20): the expression becomes −(x − 80) = 80 − x', 'x → 20: 80 − 20 = 60'], ansText:'60'}, 'Marginal revenue at 20 units: about ₹60 more revenue from the 21st unit.'),
  it7('Electricity bill with a slab jump', 'Commerce', 'Bill B(x) = 5x for x < 100 units and 6x − 50 for x ≥ 100. Find lim x→100 B(x).', {tp:'lr', L:[5, 0], R:[6, -50], a:100, w:30}, 'At 100 units the bill jumps from ₹500 to ₹550: no limit, so one extra unit can cost ₹50. Regulators avoid such jumps.'),
  it7('Electricity bill without a jump', 'Commerce', 'Bill B(x) = 5x for x < 100 units and 6x − 100 for x ≥ 100. Find lim x→100 B(x).', {tp:'lr', L:[5, 0], R:[6, -100], a:100, w:30}, 'Both sides reach ₹500: the slabs are joined, only the rate per unit changes.'),
  it7('(2³ˣ − 1)/x, x → 0', 'Exam', 'Evaluate lim x→0 (2³ˣ − 1)/x.', {tp:'limExp', k:3, base:2}),
  it7('(x² − x − 2)/(x + 1), x → −1', 'Exam', 'Evaluate lim x→−1 (x² − x − 2)/(x + 1).', {tp:'limFact', p:-1, q:2, show:'(x² − x − 2)/(x + 1)'}),
];
const lmGen = () => fromGen7(GEN7[pick(['lim', 'std', 'exp', 'lr'])]());

/* =============== 3 · Continuity: two pieces race to the join =============== */
function ctPieces(D){
  if (D.tp === 'contQ') return {L:D.L, R:D.R, a:D.a, fa:D.fa};
  if (D.tp === 'fk'){ const k = MK7.fk(D).k, add = p => p.slice(0, -1).concat([p[p.length - 1] + k]); return {L:D.side === 'L' ? add(D.L) : D.L, R:D.side === 'R' ? add(D.R) : D.R, a:D.a, fa:'L'}; }
  const k = T7.findK(D).ans, Lm = D.kIn === 'Lm' ? k : D.Lm, Lc = D.kIn === 'Lc' ? k : D.Lc, Rm = D.kIn === 'Rm' ? k : D.Rm, Rc = D.kIn === 'Rc' ? k : D.Rc;
  return {L:[Lm, Lc], R:[Rm, Rc], a:D.a, fa:D.eqSide === 'R' ? 'R' : 'L'};
}
function ctScene(it, t){
  const P = ctPieces(it.d), a = P.a, w = it.d.w || 3, end = t >= 1 - 1e-9, lh = ev7(P.L, a), rh = ev7(P.R, a), fa = P.fa === 'L' ? lh : P.fa === 'R' ? rh : P.fa === 'U' ? NaN : P.fa;
  const p = sg7(t, 0, .6), xl = a - w + w * p, xr = a + w - w * p;
  const [y0, y1] = yr7(x => x < a ? ev7(P.L, x) : ev7(P.R, x), a - w, a + w, [lh, rh, fa]);
  const dots = [{x:xl, y:ev7(P.L, xl), color:'var(--a1)', r:5}, {x:xr, y:ev7(P.R, xr), color:'var(--a2)', r:5}];
  if (t > .6){ dots.push({x:a, y:lh, open:!(isFinite(fa) && Math.abs(fa - lh) < 1e-9), color:'var(--a1)', r:7, t:'LHL'}); if (Math.abs(lh - rh) > 1e-9) dots.push({x:a, y:rh, open:!(isFinite(fa) && Math.abs(fa - rh) < 1e-9), color:'var(--a2)', r:7, t:'RHL'}); }
  if (t > .85 && isFinite(fa)) dots.push({x:a, y:fa, color:'var(--ink)', r:5, t:'f(a)'});
  $('#l7ctG').innerHTML = plotFn({id:'xct', w:520, h:280, x0:a - w, x1:a + w, y0, y1, vlines:[a], fns:[{f:x => x < a && x <= xl ? ev7(P.L, x) : NaN, color:'var(--a1)'}, {f:x => x > a && x >= xr ? ev7(P.R, x) : NaN, color:'var(--a2)'}], dots, aria:'piecewise function'});
  $('#l7ctR').innerHTML = kv7([['left piece', pc7(P.L)], ['right piece', pc7(P.R)], ['LHL', t > .6 ? fr(lh) : '…'], ['RHL', t > .6 ? fr(rh) : '…'], [`f(${fr(a)})`, t > .85 ? (isFinite(fa) ? fr(fa) : 'not defined') : '…'], ['verdict', end ? (Math.abs(lh - rh) < 1e-9 && isFinite(fa) && Math.abs(fa - lh) < 1e-9 ? 'continuous' : 'a break') : '…', end]])
    + `<p class="note">${it.d.tp === 'contQ' ? 'Three checks: LHL, RHL, f(a).' : 'Drawn with the value of k that closes the gap.'}</p>` + fin7(it.a, end);
}
const ctLoad = it => { const P = ctPieces(it.d), q = p => p.length === 3 ? p : [0, p[0], p[1]], L = q(P.L), R = q(P.R), mode = typeof P.fa === 'number' ? 'V' : P.fa;
  [['#ca', P.a], ['#cl2', L[0]], ['#cl1', L[1]], ['#cl0', L[2]], ['#cr2', R[0]], ['#cr1', R[1]], ['#cr0', R[2]], ['#cfv', typeof P.fa === 'number' ? P.fa : 0]].forEach(([s, v]) => { const el = $(s); if (el) el.value = v; }); fire7('#cfa', mode);
  playLoop('l7ct', 4, t => ctScene(it, t), 1); };
const CQ = (t, tag, q, L, R, a, fa, extra = {}, biz) => it7(t, tag, q, Object.assign({tp:'contQ', L, R, a, fa}, extra), biz);
const CT_ITEMS = () => [
  CQ('Ex 32: three pieces at x = 1', 'Book', ex7('k1').q, [1, 2], [2, 1], 1, 3),
  CQ('Ex 34: x² with f(2) = 5', 'Book', ex7('k2').q, [1, 0, 0], [1, 0, 0], 2, 5),
  CQ('Ex 33: x + 1 | x + 3 at 2', 'Book', 'f(x) = x + 1 (x < 2), x + 3 (x ≥ 2). Is f continuous at x = 2?', [1, 1], [1, 3], 2, 'R'),
  CQ('Ex 26: x² − 1 | −x² − 1 at 1', 'Book', 'f(x) = x² − 1 (x ≤ 1), −x² − 1 (x > 1). Is f continuous at x = 1? (The book wrongly concludes the limit exists.)', [1, 0, -1], [-1, 0, -1], 1, 'L', {slip:'the book concludes that the limit exists; LHL = 0 ≠ RHL = −2, so f is not even close to continuous here.'}),
  CQ('Case 23: courier fee 10|w − 5|', 'Book', ex7('k10').q, [-10, 50], [10, -50], 5, 'L'),
  CQ('Practice 20: −2x | 6x + 2 at 3', 'Book', 'f(x) = −2x (−3 < x < 3), 6x + 2 (x > 3); f(3) is not defined by the formula. Is f continuous at x = 3?', [-2, 0], [6, 2], 3, 'U'),
  it7('Ex 35: x² + k | 2x + 1 at 1', 'Book', ex7('k3').q, {tp:'fk', L:[1, 0, 0], R:[2, 1], a:1, side:'L'}),
  bk7('k4', 'Practice 19: kx + 1 | 3x − 5 at 5'), bk7('k5', 'kx + 1 | 3x − 1 at 2'),
  it7('Tax slabs joined at ₹10 lakh', 'Commerce', 'Tax (₹ thousand) on income x (₹ lakh): T(x) = 5x for x ≤ 10 and 10x + k for x > 10. Find k so that T is continuous at 10.', {tp:'findK', Lm:5, Lc:0, Rm:10, Rc:null, a:10, kIn:'Rc', eqSide:'L'}, 'A continuous tax schedule means earning one more rupee never makes you poorer after tax: there is no jump at the slab boundary.'),
  it7('Electricity tariff without a jump', 'Commerce', 'Bill B(x) = 5x for x ≤ 100 units and 6x + k for x > 100. Find k so that the bill has no jump at 100 units.', {tp:'findK', Lm:5, Lc:0, Rm:6, Rc:null, a:100, kIn:'Rc', eqSide:'L', w:40}, 'k = −100 joins the slabs: the 101st unit costs ₹6, but the bill does not leap.'),
  CQ('Shipping: flat then per kg', 'Commerce', 'Shipping S(w) = ₹50 for w ≤ 2 kg and 20w + 10 for w > 2. Is S continuous at 2 kg?', [0, 50], [20, 10], 2, 'L', {}, 'The per-kg part starts exactly where the flat fee ends, so customers see no jump at 2 kg.'),
  CQ('Commission rate change', 'Commerce', 'Commission C(x) = 2x for sales x ≤ 100 (₹ thousand) and 3x for x > 100. Is C continuous at x = 100?', [2, 0], [3, 0], 100, 'L', {w:40}, 'At 100 the commission jumps from 200 to 300: a salesperson just below 100 has a big incentive to push one more sale (or to shift sales between months).'),
  CQ('x² | 2x − 1 at 1', 'Exam', 'f(x) = x² (x < 1), 2x − 1 (x ≥ 1). Is f continuous at x = 1?', [1, 0, 0], [2, -1], 1, 'R'),
  it7('kx + 3 | 2x + 5 at 2', 'Exam', 'f(x) = kx + 3 (x ≤ 2), 2x + 5 (x > 2) is continuous at x = 2. Find k.', {tp:'findK', Lm:null, Lc:3, Rm:2, Rc:5, a:2, kIn:'Lm', eqSide:'L'}),
];
function ctGen(){ if (Math.random() < .5) return fromGen7(GEN7.cont());
  const a = rnd(1, 3), m1 = rnd(1, 4), c1 = rnd(-3, 4), m2 = rnd(1, 4), same = Math.random() < .5, c2 = same ? m1 * a + c1 - m2 * a : m1 * a + c1 - m2 * a + pick([-3, -2, -1, 1, 2, 4]), fa = pick(['L', 'R', 'V']);
  const fv = fa === 'V' ? m1 * a + c1 + (Math.random() < .5 ? 0 : pick([-2, 1, 3])) : fa;
  return it7(`${lin(m1, c1)} | ${lin(m2, c2)} at ${a}`, 'New', `f(x) = ${lin(m1, c1)} (x ${fa === 'L' ? '≤' : '<'} ${a}), ${lin(m2, c2)} (x ${fa === 'R' ? '≥' : '>'} ${a})${fa === 'V' ? `, f(${a}) = ${fv}` : ''}. Is f continuous at x = ${a}?`, {tp:'contQ', L:[m1, c1], R:[m2, c2], a, fa:fv}); }

/* =============== 4 · Secant → tangent: h shrinks to 0 =============== */
function dfFn(D){
  if (D.tp === 'fp') return {f:x => D.a * x * x + D.b * x + D.c, d:x => 2 * D.a * x + D.b, s:quad(D.a, D.b, D.c)};
  if (D.tp === 'fpx') return {x3:{f:x => x * x * x, d:x => 3 * x * x, s:'x³'}, recip:{f:x => 1 / x, d:x => -1 / (x * x), s:'1/x'}, sqrt:{f:x => x >= 0 ? Math.sqrt(x) : NaN, d:x => 1 / (2 * Math.sqrt(x)), s:'√x'}}[D.fn];
}
function dfScene(it, t){
  const D = it.d, Fn = dfFn(D), x = D.x0, end = t >= 1 - 1e-9, hmax = D.tp === 'fpx' && D.fn !== 'x3' ? Math.min(1.5, Math.abs(x) * 0.7) : (D.hmax || 1.5), h = hmax * Math.pow(1 - t, 2);
  const span = D.span || 2.6, x0 = x - span, x1 = x + span, fx = Fn.f(x), m = h > 1e-9 ? (Fn.f(x + h) - fx) / h : Fn.d(x), tg = Fn.d(x);
  const [y0, y1] = yr7(Fn.f, x0, x1, [fx]);
  const fns = [{f:Fn.f, color:'var(--ink)', wd:1.8, skip:D.fn === 'recip' ? (X, d) => Math.abs(X) < d : null}, {f:X => fx + m * (X - x), color:'var(--a1)', wd:1.6}];
  if (end) fns.push({f:X => fx + tg * (X - x), color:'var(--accent)', wd:2, dash:'6 4'});
  $('#l7dfG').innerHTML = plotFn({id:'xdf', w:520, h:280, x0, x1, y0, y1, fns, dots:[{x, y:fx, color:'var(--accent)', t:'P'}, {x:x + h, y:Fn.f(x + h), color:'var(--a1)', t:'Q'}], aria:'secant turning into the tangent'});
  $('#l7dfR').innerHTML = kv7([['f(x)', Fn.s], ['point P', `x = ${fr(x)}, f = ${fmt(fx, 4)}`], ['gap h', end ? '→ 0' : fmt(h, 4)], ['secant slope [f(x + h) − f(x)]/h', fmt(m, 5)], [`tangent slope f′(${fr(x)})`, end ? fr(tg) : '…', end]])
    + '<p class="note">Q slides towards P as h shrinks; the secant (solid line through P and Q) turns into the tangent (dashed).</p>' + fin7(it.a, end);
}
const DFI7 = (D => D.tp === 'fpx' ? {x3:1, recip:3, sqrt:4}[D.fn] : D.a === 1 && D.b === 0 && D.c === 0 ? 0 : D.a === 2 && D.b === 3 && D.c === 0 ? 2 : null);
const dfLoad = it => { const D = it.d, k = DFI7(D); if (k != null && D.x0 >= -2 && D.x0 <= 3 && Number.isInteger(D.x0 * 2) && !(DF[k].pos && D.x0 <= 0)){ fire7('#dfS', k); fire7('#dfX', D.x0); }
  playLoop('l7df', 4, t => dfScene(it, t), 1); };
const FPX = (t, tag, q, fn, x0) => it7(t, tag, q, {tp:'fpx', fn, x0});
const DF_ITEMS = () => [
  bk7('d1', 'Ex 40: 2x² + 3x at x = 1'), bk7('d2', 'x² at x = 3'), bk7('d3', 'x² − 3x at x = 2'),
  FPX('1/x at x = 2', 'Book', ex7('d4').q, 'recip', 2), FPX('√x at x = 4', 'Book', ex7('d5').q, 'sqrt', 4),
  it7('Marginal cost by first principle', 'Commerce', 'C(x) = x² + 20x + 100 (₹). Using first principle, find C′(x) and the marginal cost at x = 10.', {tp:'fp', a:1, b:20, c:100, x0:10, span:8, hmax:5}, 'C′(10) = ₹40: making the 11th unit costs about ₹40 extra. First principle shows MC is the limit of (extra cost) ÷ (extra units).'),
  it7('Marginal revenue by first principle', 'Commerce', 'R(x) = 60x − x² (₹). Using first principle, find R′(x) and its value at x = 20.', {tp:'fp', a:-1, b:60, c:0, x0:20, span:12, hmax:6}, 'MR = ₹20 at 20 units, and it falls as x grows: each extra sale needs a lower price.'),
  it7('Marginal profit by first principle', 'Commerce', 'P(x) = −2x² + 80x − 300 (₹). Using first principle, find P′(x) and its value at x = 15.', {tp:'fp', a:-2, b:80, c:-300, x0:15, span:10, hmax:5}, 'P′(15) = ₹20 > 0, so profit is still rising; it peaks where P′(x) = 0, at x = 20.'),
  it7('Rate of sales growth', 'Commerce', 'Sales S(t) = 3t² + 10t (thousand units) after t months. Using first principle, find the rate of growth at t = 4.', {tp:'fp', a:3, b:10, c:0, x0:4, span:4, hmax:2}, 'S′(4) = 34 thousand units per month: the instantaneous rate, not the average over the 4 months (which is 22).'),
  it7('3x² − 2x + 1 at x = −1', 'Exam', 'Using first principle, find f′(−1) for f(x) = 3x² − 2x + 1.', {tp:'fp', a:3, b:-2, c:1, x0:-1}),
  FPX('x³ at x = 2', 'Exam', 'Using first principle, find the derivative of x³ at x = 2.', 'x3', 2),
  FPX('1/x at x = −1', 'Exam', 'Using first principle, find the derivative of 1/x at x = −1.', 'recip', -1),
  FPX('√x at x = 9', 'Exam', 'Using first principle, find the derivative of √x at x = 9.', 'sqrt', 9),
];
const dfGen = () => Math.random() < .7 ? fromGen7(GEN7.fp()) : (() => { const fn = pick(['x3', 'recip', 'sqrt']), x0 = fn === 'sqrt' ? pick([1, 4, 9, 16, 25]) : fn === 'recip' ? pick([-2, -1, 1, 2, 3, 4]) : pick([-2, -1, 1, 2, 3]);
  return FPX(`${dfFn({tp:'fpx', fn}).s} at x = ${x0}`, 'New', `Using first principle, find the derivative of ${dfFn({tp:'fpx', fn}).s} at x = ${x0}.`, fn, x0); })();

/* =============== 5 · Rule builder: the pieces light up, then the tangent =============== */
function ruFn(D){
  switch (D.tp){
    case 'poly': return x => pv7(D.cs, x);
    case 'quot': return x => (D.p * x + D.q) / (D.r * x + D.s);
    case 'chainLin': return x => Math.pow(D.a * x + D.b, D.n);
    case 'prod': return x => pv7(D.u, x) * pv7(D.v, x);
    case 'quotP': return x => pv7(D.u, x) / pv7(D.v, x);
    case 'chainP': return x => Math.pow(pv7(D.u, x), D.n);
  }
}
function ruScene(it, t, gid = 'l7rl'){
  const D = it.d, f = ruFn(D), x = D.x0, end = t >= 1 - 1e-9, st = it.steps.slice(0, -1), n = Math.min(st.length, Math.floor(sg7(t, 0, .75) * st.length + 1e-9)), y = f(x);
  const dy = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6, span = D.span || 2.5, [y0, y1] = yr7(f, x - span, x + span, [y]), g = sg7(t, .75, 1);
  const fns = [{f, color:'var(--ink)', wd:1.8, skip:D.tp === 'quot' || D.tp === 'quotP' ? (X, d) => Math.abs(D.tp === 'quot' ? D.r * X + D.s : pv7(D.v, X)) < d * 3 : null}];
  if (g > 0) fns.push({f:X => Math.abs(X - x) <= span * g ? y + dy * (X - x) : NaN, color:'var(--accent)', wd:2, dash:'6 4'});
  $('#' + gid + 'G').innerHTML = plotFn({id:'x' + gid, w:520, h:280, x0:x - span, x1:x + span, y0, y1, fns, dots:[{x, y, color:'var(--accent)'}], aria:'curve and tangent'});
  $('#' + gid + 'R').innerHTML = `<ol class="steps" style="font-size:.92em">${st.slice(0, n).map(s => `<li>${s}</li>`).join('')}</ol><p class="note">The dashed line is the tangent at x = ${fr(x)}; its slope is the answer.</p>` + fin7(it.a, end);
}
const rlLoad = it => { fire7('#rx', it.d.x0); playLoop('l7rl', 5, t => ruScene(it, t), 1); };
const RL_ITEMS = () => [
  bk7('d6', 'Ex 42(xi): x³ + 4x² + 3x + 2 at 1'), bk7('d7', 'Ex 42(vi): (x + 1)/(x + 2) at 0'), bk7('d8', 'Ex 42(xiv): (2x + 3)/(x − 2) at 3'), bk7('d9', 'MCQ 10: slope of (x + 1)/(x − 2) at 3'),
  it7('CYP 7.5 1(ii): (x² + 1)(x³ − 2x + 5) at 1', 'Book', ex7('d10').q, {tp:'prod', u:[1, 0, 1], v:[1, 0, -2, 5], x0:1, slip:'the book key misses a coefficient; the correct derivative is 5x⁴ − 3x² + 10x − 2, which gives 10 at x = 1.'}),
  it7('CYP 7.5 Q2: (x² − x + 1)/(x² + x + 1) at 2', 'Book', ex7('d11').q, {tp:'quotP', u:[1, -1, 1], v:[1, 1, 1], x0:2}),
  it7('Ex 45(ii): (3x² − 5x + 1)⁷ at 1', 'Book', ex7('d12').q, {tp:'chainP', u:[3, -5, 1], n:7, x0:1, span:0.6}),
  it7('Ex 42(xiii): √(2x² + 1) at 2', 'Book', ex7('d13').q, {tp:'chainP', u:[2, 0, 1], n:0.5, x0:2}),
  bk7('d14', '(2x + 1)⁴ at 1', {span:1}),
  it7('Revenue = price × quantity', 'Commerce', 'At a price of ₹(100 − 2x), a firm sells x units, so R(x) = x(100 − 2x). Use the product rule to find R′(10).', {tp:'prod', u:[1, 0], v:[-2, 100], x0:10, span:10}, 'Revenue is always price × quantity, so the product rule gives marginal revenue: selling more brings units but lowers the price.'),
  it7('Is average cost falling?', 'Commerce', 'Average cost AC(x) = (x² + 400)/x. Use the quotient rule to find AC′(10).', {tp:'quotP', u:[1, 0, 400], v:[1, 0], x0:10, span:8}, 'AC′(10) = −3 < 0: average cost is still falling at 10 units; it bottoms out where AC′ = 0 (x = 20).'),
  it7('Sales growing like (2t + 3)³', 'Commerce', 'Sales S(t) = (2t + 3)³ hundred units after t years. Use the chain rule to find S′(1).', {tp:'chainLin', a:2, b:3, n:3, x0:1, span:1.5}, 'The chain rule handles "a function of a function": here the outer cube times the inner rate 2.'),
  it7('Marginal cost of a cubic cost', 'Commerce', 'C(x) = x³ − 6x² + 15x + 100 (₹). Find the marginal cost at x = 5.', {tp:'poly', cs:[1, -6, 15, 100], x0:5, span:3}, 'Cubic cost curves are common: MC first falls (efficiency) and then rises (overtime, crowding).'),
  it7('2x³ − 3x² + 5 at 2', 'Exam', 'y = 2x³ − 3x² + 5. Find dy/dx at x = 2.', {tp:'poly', cs:[2, -3, 0, 5], x0:2}),
  it7('x(x² + 1) by the product rule at 1', 'Exam', 'y = x(x² + 1). Using the product rule, find dy/dx at x = 1.', {tp:'prod', u:[1, 0], v:[1, 0, 1], x0:1}),
];
function rlGen(){ const k = Math.random();
  if (k < .3) return fromGen7(GEN7.chain());
  if (k < .6){ let g; do { g = GEN7.rules(); } while (g.tpl === T7.quot && g.p.p * g.p.s - g.p.q * g.p.r === 0); return fromGen7(g); }
  const u = [rnd(1, 3), rnd(-4, 4)], v = [rnd(1, 2), rnd(-3, 3), rnd(-5, 5)], x0 = rnd(-2, 2);
  return it7(`(${ps7(u)})(${ps7(v)}) at ${x0}`, 'New', `y = (${ps7(u)})(${ps7(v)}). Using the product rule, find dy/dx at x = ${x0}.`, {tp:'prod', u, v, x0}); }

/* =============== 6 · Marginal analysis: the tangent on a cost / revenue curve =============== */
function apScene(it, t){
  const D = it.d, end = t >= 1 - 1e-9;
  if (['poly', 'chainLin', 'quot', 'prod', 'quotP', 'chainP'].includes(D.tp)) return ruScene(it, t, 'l7ap');
  const X = D.X || Math.max(10, D.tp === 'opt' ? 2 * MK7.opt(D).ansText.replace('x = ', '').split('/').reduce((a, b) => a / b) : 2 * D.x0), draw = X * sg7(t, 0, .5);
  let fns = [], dots = [], vl = [], rows;
  if (D.tp === 'opt'){ const x = (pd7(D.C)[1] - pd7(D.R)[1]) / (pd7(D.R)[0] - pd7(D.C)[0]), P = z => pv7(D.R, z) - pv7(D.C, z);
    fns = [{f:z => z <= draw ? pv7(D.C, z) : NaN, color:'var(--neg)'}, {f:z => z <= draw ? pv7(D.R, z) : NaN, color:'var(--a2)'}, {f:z => z <= draw ? P(z) : NaN, color:'var(--accent)', dash:'6 4'}];
    if (t > .5){ const xs = X * 0.05 + (x - X * 0.05) * sg7(t, .5, .95); dots = [{x:xs, y:P(xs), color:'var(--accent)'}]; vl = [xs]; }
    rows = [['R(x)', ps7(D.R)], ['C(x)', ps7(D.C)], ['MR − MC at the dot', t > .5 ? fmt(pv7(pd7(D.R), vl[0]) - pv7(pd7(D.C), vl[0]), 2) : '…'], ['profit peak', end ? 'MR = MC here' : '…', end]];
    const ys = [0, ...[0, .25, .5, .75, 1].map(s => [pv7(D.C, s * X), pv7(D.R, s * X), P(s * X)]).flat(), P(x)];
    const y0 = Math.min(...ys), y1 = Math.max(...ys), pad = (y1 - y0) * .12;
    $('#l7apG').innerHTML = plotFn({id:'xap', w:520, h:280, x0:0, x1:X, y0:y0 - pad, y1:y1 + pad, vlines:vl, fns, dots, aria:'cost, revenue and profit'});
  } else if (D.tp === 'expg'){ const V = z => D.P * Math.exp(D.r * z), V1 = D.r * V(D.t), T = D.X || 2 * D.t, g = sg7(t, .5, 1);
    fns = [{f:z => z <= T * sg7(t, 0, .5) ? V(z) : NaN, color:'var(--accent)'}]; if (g > 0) fns.push({f:z => Math.abs(z - D.t) <= T * .3 * g ? V(D.t) + V1 * (z - D.t) : NaN, color:'var(--a1)', dash:'6 4'});
    $('#l7apG').innerHTML = plotFn({id:'xap', w:520, h:280, x0:0, x1:T, y0:0, y1:V(T) * 1.1, fns, dots:t > .5 ? [{x:D.t, y:V(D.t), color:'var(--a1)'}] : [], aria:'exponential growth and its tangent'});
    rows = [['V(t)', `${fr(D.P)}e^(${fr(D.r)}t)`], [`V(${fr(D.t)})`, fmt(V(D.t), 2)], ['slope of the tangent', end ? fmt(V1, 2) : '…', end]];
  } else { const K = D.tp === 'mr' ? 'R' : 'C', cs = D[K], f = z => pv7(cs, z), sl = D.tp === 'ac' ? f(D.x0) / D.x0 : D.tp === 'mp' ? pv7(pd7(D.R), D.x0) - pv7(pd7(D.C), D.x0) : pv7(pd7(cs), D.x0), g = sg7(t, .5, 1);
    const F = D.tp === 'mp' ? (z => pv7(D.R, z) - pv7(D.C, z)) : f, yx = F(D.x0);
    fns = [{f:z => z <= draw ? F(z) : NaN, color:D.tp === 'mr' ? 'var(--a2)' : D.tp === 'mp' ? 'var(--accent)' : 'var(--neg)'}];
    if (g > 0) fns.push(D.tp === 'ac' ? {f:z => z <= D.x0 * g * 1.15 ? sl * z : NaN, color:'var(--a1)', dash:'6 4'} : {f:z => Math.abs(z - D.x0) <= X * .3 * g ? yx + sl * (z - D.x0) : NaN, color:'var(--a1)', dash:'6 4'});
    const ys = [0, yx, ...[0, .25, .5, .75, 1].map(s => F(s * X))], y0 = Math.min(...ys), y1 = Math.max(...ys), pad = (y1 - y0) * .12;
    $('#l7apG').innerHTML = plotFn({id:'xap', w:520, h:280, x0:0, x1:X, y0:y0 - pad, y1:y1 + pad, fns, dots:t > .5 ? [{x:D.x0, y:yx, color:'var(--a1)'}] : [], aria:'curve with tangent'});
    rows = [[D.tp === 'mp' ? 'P(x) = R − C' : K + '(x)', D.tp === 'mp' ? `${ps7(D.R)} − (${ps7(D.C)})` : ps7(cs)], ['x', fr(D.x0)], [D.tp === 'ac' ? 'slope of the line from O (= AC)' : 'slope of the tangent', end ? fr(sl) : '…', end]]; }
  $('#l7apR').innerHTML = kv7(rows) + '<p class="note">Marginal = slope of the tangent: the extra cost / revenue / profit from one more unit.</p>' + fin7(it.a, end);
}
const BOOKC = [0.5, 10, 500], BOOKR = [-1, 200, 0];
const apLoad = it => { const D = it.d; if (D.x0 != null && D.x0 >= 0 && D.x0 <= 120 && ((D.C || []).join() === BOOKC.join() || (D.R || []).join() === BOOKR.join())) fire7('#mx', D.x0);
  if (D.tp === 'expg' && D.P === 100 && D.r === 0.1 && D.t <= 20) fire7('#vt', D.t);
  playLoop('l7ap', 4, t => apScene(it, t), 1); };
const AP_ITEMS = () => [
  it7('Marginal cost at x = 50', 'Book', ex7('a3').q, {tp:'mc', C:BOOKC, x0:50, X:120}),
  it7('Marginal revenue at x = 50', 'Book', 'R(x) = 200x − x². Find the marginal revenue at x = 50.', {tp:'mr', R:BOOKR, x0:50, X:120}),
  it7('Marginal profit at x = 50', 'Book', 'With C(x) = 0.5x² + 10x + 500 and R(x) = 200x − x², find the marginal profit at x = 50.', {tp:'mp', C:BOOKC, R:BOOKR, x0:50, X:120}),
  it7('Output with the highest profit', 'Book', 'With C(x) = 0.5x² + 10x + 500 and R(x) = 200x − x², find the output where MR = MC.', {tp:'opt', C:BOOKC, R:BOOKR, X:120}),
  it7('Average cost at x = 50', 'Book', 'C(x) = 0.5x² + 10x + 500. Find the average cost per unit at x = 50.', {tp:'ac', C:BOOKC, x0:50, X:120}),
  bk7('a1', 'Case 24: C(A) = A², A = 3x + 2, rate at x = 10', {span:4}),
  it7('Case 25: V(t) = 100e^(0.1t), rate at t = 10', 'Book', ex7('a2').q.replace(' Type it like 10e.', ''), {tp:'expg', P:100, r:0.1, t:10, X:20}),
  it7('Bakery: marginal cost', 'Commerce', 'A bakery\'s daily cost is C(x) = 0.1x² + 5x + 200 (₹) for x cakes. Find the marginal cost at x = 40.', {tp:'mc', C:[0.1, 5, 200], x0:40}, 'MC = ₹13: the 41st cake costs about ₹13 extra. If a cake sells for more than that, baking it adds profit.'),
  it7('Marginal revenue at 50 units', 'Commerce', 'R(x) = 300x − 2x² (₹). Find the marginal revenue at x = 50.', {tp:'mr', R:[-2, 300, 0], x0:50}, 'MR = ₹100 and falling by ₹4 per unit: price cuts needed to sell more eat into extra revenue.'),
  it7('Best output: MR = MC', 'Commerce', 'R(x) = 300x − 2x² and C(x) = x² + 30x + 1000 (₹). Find the output that maximises profit.', {tp:'opt', R:[-2, 300, 0], C:[1, 30, 1000], X:90}, 'Every firm\'s output rule: keep producing while MR > MC, stop where MR = MC (here 45 units).'),
  it7('Marginal profit at 30 units', 'Commerce', 'R(x) = 300x − 2x² and C(x) = x² + 30x + 1000 (₹). Find the marginal profit at x = 30.', {tp:'mp', R:[-2, 300, 0], C:[1, 30, 1000], x0:30, X:90}, 'Marginal profit ₹90 > 0: producing more still pays at 30 units.'),
  it7('Average cost of a print run', 'Commerce', 'Printing x hundred books costs C(x) = x² + 20x + 400 (₹ hundred). Find the average cost at x = 20.', {tp:'ac', C:[1, 20, 400], x0:20, X:40}, 'Fixed costs (₹400 hundred here) are shared over more units as output grows, so average cost falls at first.'),
  it7('Sales growing continuously', 'Commerce', 'Sales S(t) = 200e^(0.05t) (₹ thousand) after t years. Find the rate of growth at t = 20.', {tp:'expg', P:200, r:0.05, t:20, X:40}, 'Continuous 5% growth: the rate is always 5% of current sales, so it rises as sales rise.'),
  it7('MC for C = 2x² + 5x + 7', 'Exam', 'C(x) = 2x² + 5x + 7. Find the marginal cost at x = 3.', {tp:'mc', C:[2, 5, 7], x0:3}),
  it7('MR for R = 40x − x²', 'Exam', 'R(x) = 40x − x². Find the marginal revenue at x = 10.', {tp:'mr', R:[-1, 40, 0], x0:10}),
];
function apGen(){
  const a = pick([0.5, 1, 2]), b = rnd(2, 20), c = pick([100, 200, 500]), ra = -pick([1, 2]), rb = pick([100, 150, 200, 240]), x0 = pick([10, 20, 25]), C = [a, b, c], R = [ra, rb, 0], kind = pick(['mc', 'mr', 'mp', 'opt', 'ac']);
  const q = {mc:`C(x) = ${ps7(C)} (₹). Find the marginal cost at x = ${x0}.`, mr:`R(x) = ${ps7(R)} (₹). Find the marginal revenue at x = ${x0}.`, mp:`R(x) = ${ps7(R)}, C(x) = ${ps7(C)} (₹). Find the marginal profit at x = ${x0}.`, opt:`R(x) = ${ps7(R)}, C(x) = ${ps7(C)} (₹). Find the output where MR = MC.`, ac:`C(x) = ${ps7(C)} (₹). Find the average cost at x = ${x0}.`}[kind];
  return it7(st7(q).slice(0, 60), 'New', q, {tp:kind, C, R, x0});
}

/* =============== wire the new panels into the existing tabs (add, never remove) =============== */
function up7(tab, nth, html){ const r0 = R7[tab]; R7[tab] = () => { const h = r0(); let i = -1; for (let k = 0; k <= nth; k++){ i = h.indexOf('</section>', i + 1); if (i < 0) return h + html(); } i += 10; return h.slice(0, i) + html() + h.slice(i); }; }
up7('graphs', 0, () => watch7('l7gr', 'Watch it: draw the curve, then read a value', 'The curve is drawn from left to right; then a dot climbs from the x-axis to the curve at the chosen x. For fog, the dashed curve is the inner function g: it acts first.', 'curve, then the reading', GR_ITEMS, grGen, grLoad) + biz7([
  ['Cost and revenue functions', 'C(x) = fixed cost + cost per unit × x is a straight line; revenue R(x) = price × x. Reading the graph at a point gives the cost or revenue of that output.'],
  ['Step functions in pricing', 'Courier slabs, parking by the hour and tax slabs are greatest-integer type functions: flat within a slab, a jump at each boundary.'],
  ['Composite functions', 'Price → discount → GST is a chain of functions; changing the order changes the bill. That is fog ≠ gof in a shop.']]));
up7('limit', 0, () => watch7('l7lm', 'Watch it: walk in from both sides', 'One dot walks in from the left and another from the right. Their heights settle on the LHL and RHL (open circles). Equal ⇒ the limit exists, whatever f does exactly at a.', 'approaching x = a', LM_ITEMS, lmGen, lmLoad) + biz7([
  ['Marginal cost is a limit', '[C(x) − C(a)]/(x − a) is the average cost of the extra units; its limit as x → a is the marginal cost.'],
  ['Slab jumps', 'Electricity and tax slabs can make the bill jump at a boundary: the left and right limits differ there.'],
  ['Continuous compounding', 'Interest added every instant leads to e: (1 + r/n)ⁿ → eʳ. Standard limits like (eˣ − 1)/x → 1 sit behind it.']]));
up7('cont', 0, () => watch7('l7ct', 'Watch it: two pieces race to the join', 'The left piece is drawn towards x = a from the left, the right piece from the right. Then the LHL, RHL and f(a) dots appear. One single dot ⇒ continuous; two dots or a hollow one ⇒ a break.', 'pieces meet (or not)', CT_ITEMS, ctGen, ctLoad) + biz7([
  ['Tax and tariff design', 'Choosing k so that the slabs join means one more unit of income or usage never causes a sudden jump in the bill.'],
  ['Pricing without cliffs', 'A flat fee that turns into a per-kg charge exactly where it ends feels fair: customers see no jump.'],
  ['Incentive cliffs', 'A commission or bonus that jumps at a target (discontinuous) pushes people to bunch just above it.']]));
up7('deriv', 0, () => watch7('l7df', 'Watch it: the secant becomes the tangent', 'Q starts h away from P on the curve. As h shrinks to 0, Q slides onto P and the secant slope [f(x + h) − f(x)]/h settles on f′(x), the slope of the tangent.', 'h shrinks to 0', DF_ITEMS, dfGen, dfLoad) + biz7([
  ['Marginal = derivative', 'Marginal cost, revenue and profit are derivatives: the first principle shows they are limits of extra amount ÷ extra units.'],
  ['Average vs instant rate', 'Sales growth over a year is an average rate (secant); the growth rate today is the instant rate (tangent).'],
  ['Break-even of growth', 'Where the derivative of profit is 0, profit stops rising: the top of the curve.']]));
up7('rules', 0, () => watch7('l7rl', 'Watch it: the rule is assembled, then the tangent appears', 'Each step of the rule appears in turn: the pieces u, u′, v, v′ (or the inner and outer functions), then the value at the point. Finally the tangent is drawn: its slope is the answer.', 'rule pieces, then the tangent', RL_ITEMS, rlGen, rlLoad) + biz7([
  ['Revenue = price × quantity', 'R = p(x)·x, so marginal revenue needs the product rule: more units, but each at a lower price.'],
  ['Average cost', 'AC = C(x)/x is a quotient; AC′ < 0 means bigger batches are getting cheaper per unit.'],
  ['Growth inside growth', 'Compound growth of a growing base is a chain: outer rate × inner rate.']]));
up7('apps', 0, () => watch7('l7ap', 'Watch it: marginal = slope of the tangent', 'The curve is drawn, then the tangent at the chosen output grows out of the point. Its slope is the marginal cost / revenue / profit. For "best output", the dot rides the profit curve to its peak where MR = MC.', 'curve, then the tangent', AP_ITEMS, apGen, apLoad) + biz7([
  ['Produce more or less?', 'If MR > MC, one more unit adds profit; if MR < MC, cut back. Profit peaks where MR = MC.'],
  ['Pricing decisions', 'Knowing the marginal cost tells a seller the lowest price at which an extra order is still worth taking.'],
  ['Growth rates', 'For V = P e^(rt), the rate V′ = rV: a fund growing at 10% adds 10% of its current value each year.']]));
