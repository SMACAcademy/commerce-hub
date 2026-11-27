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
