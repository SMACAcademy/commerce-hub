/* ================= Chapters 15–16 · Straight lines, Circles, Parabola ================= */
const g2 = (x, d = 3) => fmt(x, d);
const gcdI = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a || 1; };
function intLine(A, B, C){ // scale to small integers, A > 0 (or B > 0 if A = 0)
  const den = [A, B, C].map(v => toFrac(v, 1000)).filter(Boolean).map(f => f.d), L = den.reduce((l, d) => l * d / gcdI(l, d), 1);
  let a = Math.round(A * L), b = Math.round(B * L), c = Math.round(C * L); const g = gcdI(gcdI(a, b), c); a /= g; b /= g; c /= g;
  if (a < 0 || (a === 0 && b < 0)){ a = -a; b = -b; c = -c; } return [a, b, c];
}
function lineStr(A, B, C){ const [a, b, c] = intLine(A, B, C); let s = '';
  const t = (k, v) => { if (!k) return; const sg = k < 0 ? '−' : '+', ab = Math.abs(k); s += (s ? ` ${sg} ` : (k < 0 ? '−' : '')) + (ab === 1 && v ? '' : ab) + v; };
  t(a, 'x'); t(b, 'y'); t(c, ''); return (s || '0') + ' = 0'; }
const ptS = (x, y) => `(${fr(x)}, ${fr(y)})`;
const slopeS = m => isFinite(m) ? fr(m) : 'undefined';
function circStr(g, f, c){ let s = 'x² + y²'; const t = (k, v) => { if (!k) return; s += ` ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 && v ? '' : fr(Math.abs(k))}${v}`; }; t(2 * g, 'x'); t(2 * f, 'y'); t(c, ''); return s + ' = 0'; }
const fac = (v, h) => h === 0 ? `(${v})` : `(${v} ${h > 0 ? '−' : '+'} ${fr(Math.abs(h))})`;
const sqTerm = (v, h) => h === 0 ? `${v}²` : `(${v} ${h > 0 ? '−' : '+'} ${fr(Math.abs(h))})²`;

/* ---------- templates ---------- */
const T15 = {
  custom(o){ return o; },
  slope({P, Q}){ const m = (Q[1] - P[1]) / (Q[0] - P[0]);
    return {given:[`P${ptS(...P)}, Q${ptS(...Q)}`], find:'slope m', steps:[`m = ${F('y₂ − y₁', 'x₂ − x₁')} = ${F(`${fr(Q[1])} − ${P[1] < 0 ? `(${fr(P[1])})` : fr(P[1])}`, `${fr(Q[0])} − ${P[0] < 0 ? `(${fr(P[0])})` : fr(P[0])}`)} = ${F(fr(Q[1] - P[1]), fr(Q[0] - P[0]))}`, `Answer: <b>m = ${fr(m)}</b> (${m > 0 ? 'rises' : m < 0 ? 'falls' : 'horizontal'} left → right)`], ans:m, ansText:fr(m)}; },
  two({P, Q}){ const m = (Q[1] - P[1]) / (Q[0] - P[0]), A = m, B = -1, C = P[1] - m * P[0];
    return {given:[`P${ptS(...P)}, Q${ptS(...Q)}`], find:'equation of PQ', ph:'e.g. 2x − y + 1 = 0',
      steps:[`Slope m = (${fr(Q[1])} − ${P[1] < 0 ? `(${fr(P[1])})` : fr(P[1])})/(${fr(Q[0])} − ${P[0] < 0 ? `(${fr(P[0])})` : fr(P[0])}) = ${fr(m)}`, `Point-slope through P: y − ${P[1] < 0 ? `(${fr(P[1])})` : fr(P[1])} = ${fr(m)}(x − ${P[0] < 0 ? `(${fr(P[0])})` : fr(P[0])})`, `Clear fractions and bring everything to one side`, `Answer: <b>${lineStr(A, B, C)}</b> (check Q: ✓)`],
      ans:NaN, check:chkEq(lineT(A, B, C)), ansText:lineStr(A, B, C)}; },
  ps({P, m}){ const A = m, B = -1, C = P[1] - m * P[0];
    return {given:[`point ${ptS(...P)}`, `slope ${fr(m)}`], find:'equation', ph:'e.g. 3x − 4y − 26 = 0', steps:['Point-slope form: y − y₁ = m(x − x₁)', `y − ${P[1] < 0 ? `(${fr(P[1])})` : fr(P[1])} = ${fr(m)}(x − ${P[0] < 0 ? `(${fr(P[0])})` : fr(P[0])})`, `Answer: <b>${lineStr(A, B, C)}</b>`], ans:NaN, check:chkEq(lineT(A, B, C)), ansText:lineStr(A, B, C)}; },
  rel({P, L, perp}){ const [a, b] = L, m0 = -a / b, A = perp ? b : a, B = perp ? -a : b, C = -(A * P[0] + B * P[1]);
    return {given:[`line ${lineStr(...L)}`, `point ${ptS(...P)}`], find:`line ${perp ? 'perpendicular' : 'parallel'} to it through the point`, ph:'Ax + By + C = 0',
      steps:[`Slope of the given line = −(coeff. of x)/(coeff. of y) = ${b ? fr(m0) : 'undefined (vertical)'}`, perp ? `Perpendicular ⇒ flip & change sign: slope = ${b && a ? fr(-1 / m0) : a === 0 ? 'undefined (vertical)' : '0'}` : `Parallel ⇒ same slope ${b ? fr(m0) : '(vertical)'}`, `Shortcut: ${perp ? 'Bx − Ay + k = 0' : 'Ax + By + k = 0'} ⇒ ${lineStr(A, B, 0).replace(' = 0', '')} + k = 0; put ${ptS(...P)}: k = ${fr(C)}`, `Answer: <b>${lineStr(A, B, C)}</b>`],
      ans:NaN, check:chkEq(lineT(A, B, C)), ansText:lineStr(A, B, C)}; },
  icpt({a, b}){ return {given:[`x-intercept a = ${fr(a)}`, `y-intercept b = ${fr(b)}`], find:'equation', ph:'e.g. 3x − 2y + 6 = 0', steps:['Intercept form: x/a + y/b = 1', `x/${a < 0 ? `(${fr(a)})` : fr(a)} + y/${b < 0 ? `(${fr(b)})` : fr(b)} = 1`, `Multiply by ${fr(Math.abs(a * b))}: ${lineStr(b, a, -a * b)}`, `Answer: <b>${lineStr(b, a, -a * b)}</b>`], ans:NaN, check:chkEq(lineT(b, a, -a * b)), ansText:lineStr(b, a, -a * b)}; },
  gen({L, ask}){ const [A, B, C] = L, m = -A / B, yi = -C / B, xi = -C / A, val = ask === 'm' ? m : ask === 'x' ? xi : yi;
    return {given:[lineStr(A, B, C)], find:ask === 'm' ? 'slope' : ask === 'x' ? 'x-intercept' : 'y-intercept', steps:[`Slope-intercept form: ${B}y = ${fr(-A)}x ${-C < 0 ? '−' : '+'} ${fr(Math.abs(C))} ⇒ y = ${fr(m)}x ${yi < 0 ? '−' : '+'} ${fr(Math.abs(yi))}`, `m = −A/B = ${fr(m)}; y-intercept = −C/B = ${fr(yi)}`, `Intercept form: x/${xi < 0 ? `(${fr(xi)})` : fr(xi)} + y/${yi < 0 ? `(${fr(yi)})` : fr(yi)} = 1 ⇒ x-intercept = −C/A = ${fr(xi)}`, `Answer: <b>${fr(val)}</b>`], ans:val, ansText:fr(val)}; },
  perpBis({P, Q}){ const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], dx = Q[0] - P[0], dy = Q[1] - P[1], A = dx, B = dy, C = -(dx * M[0] + dy * M[1]);
    return {given:[`A${ptS(...P)}, B${ptS(...Q)}`], find:'perpendicular bisector of AB', ph:'Ax + By + C = 0', steps:[`Mid-point M = (${fr(M[0])}, ${fr(M[1])})`, `Slope AB = ${slopeS(dy / dx)} ⇒ perpendicular slope = ${dy ? slopeS(-dx / dy) : 'undefined'}`, `Line through M with that slope`, `Answer: <b>${lineStr(A, B, C)}</b> (check M: ✓)`], ans:NaN, check:chkEq(lineT(A, B, C)), ansText:lineStr(A, B, C)}; },
  demand({p1, q1, p2, q2, kind = 'demand'}){ const m = (q2 - q1) / (p2 - p1), b = q1 - m * p1;
    return {given:[`(p, q) = (${p1}, ${q1}) and (${p2}, ${q2})`], find:`linear ${kind} equation q = mp + b`, ph:'e.g. q = −6p + 3600', steps:[`m = (${q2} − ${q1})/(${p2} − ${p1}) = ${fr(m)} (${kind === 'demand' ? 'negative: higher price, fewer bought' : 'positive: higher price, more supplied'})`, `q = ${fr(m)}p + b; put (${p1}, ${q1}): b = ${q1} − (${fr(m)})(${p1}) = ${fr(b)}`, `Answer: <b>q = ${fr(m)}p ${b < 0 ? '−' : '+'} ${fr(Math.abs(b))}</b>`], ans:NaN, check:chkEq(lineT(m, -1, b), ['p', 'q']), ansText:`q = ${fr(m)}p + ${fr(b)}`}; },
  equil({s, d}){ const p = (d[1] - s[1]) / (s[0] - d[0]), q = s[0] * p + s[1];
    return {given:[`Supply q = ${fr(s[0])}p ${s[1] < 0 ? '−' : '+'} ${fr(Math.abs(s[1]))}`, `Demand q = ${fr(d[0])}p ${d[1] < 0 ? '−' : '+'} ${fr(Math.abs(d[1]))}`], find:'equilibrium price', steps:['Equilibrium: supply = demand (the lines intersect)', `${fr(s[0])}p ${s[1] < 0 ? '−' : '+'} ${fr(Math.abs(s[1]))} = ${fr(d[0])}p ${d[1] < 0 ? '−' : '+'} ${fr(Math.abs(d[1]))} ⇒ ${fr(s[0] - d[0])}p = ${fr(d[1] - s[1])}`, `p = ${fr(p)}; q = ${fr(q)}`, `Answer: <b>price ₹${fr(p)}, quantity ${fr(q)}</b>`], ans:p, ansText:`₹${fr(p)} (q = ${fr(q)})`}; },
  /* circle */
  circCR({h, k, r2}){ const g = -h, f = -k, c = h * h + k * k - r2;
    return {given:[`centre ${ptS(h, k)}`, `radius² = ${fr(r2)}`], find:'equation of the circle', ph:'e.g. x² + y² − 6x + 4y − 12 = 0', steps:['Central form: (x − h)² + (y − k)² = r²', `${sqTerm('x', h)} + ${sqTerm('y', k)} = ${fr(r2)}`, `Expand: x² ${h ? `${-2 * h < 0 ? '−' : '+'} ${fr(Math.abs(2 * h))}x` : ''} + ${fr(h * h)} + y² ${k ? `${-2 * k < 0 ? '−' : '+'} ${fr(Math.abs(2 * k))}y` : ''} + ${fr(k * k)} − ${fr(r2)} = 0`, `Answer: <b>${circStr(g, f, c)}</b>`], ans:NaN, check:chkEq(circT(g, f, c)), ansText:circStr(g, f, c)}; },
  circGen({a = 1, D, E, Fc, ask}){ const g = D / (2 * a), f = E / (2 * a), c = Fc / a, R2 = g * g + f * f - c;
    const st = [a !== 1 ? `Divide by ${a}: x² + y² ${D / a < 0 ? '−' : '+'} ${fr(Math.abs(D / a))}x ${E / a < 0 ? '−' : '+'} ${fr(Math.abs(E / a))}y ${c < 0 ? '−' : '+'} ${fr(Math.abs(c))} = 0` : 'Coefficients of x² and y² are already 1.', `2g = ${fr(2 * g)} ⇒ g = ${fr(g)}; 2f = ${fr(2 * f)} ⇒ f = ${fr(f)}; c = ${fr(c)}`, `Centre (−g, −f) = ${ptS(-g, -f)}`, `r² = g² + f² − c = ${fr(g * g)} + ${fr(f * f)} − ${c < 0 ? `(${fr(c)})` : fr(c)} = ${fr(R2)}`];
    st.push(R2 > 0 ? `r = √(${fr(R2)})${toFrac(Math.sqrt(R2), 100) && Math.abs(toFrac(Math.sqrt(R2), 100).n / toFrac(Math.sqrt(R2), 100).d - Math.sqrt(R2)) < 1e-9 ? ' = ' + fr(Math.sqrt(R2)) : ' ≈ ' + g2(Math.sqrt(R2))}: a real circle` : R2 === 0 ? 'r² = 0 ⇒ point circle' : 'r² < 0 ⇒ not a real circle');
    let ans, at, chk = null;
    if (ask === 'c'){ chk = chkPt(-g, -f); at = ptS(-g, -f); } else if (ask === 'r2'){ ans = R2; at = fr(R2); } else { ans = Math.sqrt(R2); at = g2(ans); }
    st.push(`Answer: <b>${ask === 'c' ? 'centre ' + at : ask === 'r2' ? 'r² = ' + at : 'r = ' + at}</b>`);
    return {given:[`${a !== 1 ? a + 'x² + ' + a + 'y²' : 'x² + y²'} ${D < 0 ? '−' : '+'} ${fr(Math.abs(D))}x ${E < 0 ? '−' : '+'} ${fr(Math.abs(E))}y ${Fc < 0 ? '−' : '+'} ${fr(Math.abs(Fc))} = 0`], find:ask === 'c' ? 'centre' : 'radius', steps:st, ans:chk ? NaN : ans, check:chk, ansText:at, ph:ask === 'c' ? '(h, k)' : 'number or √'};
  },
  circDia({P, Q}){ const g = -(P[0] + Q[0]) / 2, f = -(P[1] + Q[1]) / 2, c = P[0] * Q[0] + P[1] * Q[1];
    return {given:[`ends of a diameter ${ptS(...P)} and ${ptS(...Q)}`], find:'equation of the circle', ph:'x² + y² + … = 0', steps:['Diameter form: (x − x₁)(x − x₂) + (y − y₁)(y − y₂) = 0 (angle in a semicircle is 90°)', `${fac('x', P[0])}${fac('x', Q[0])} + ${fac('y', P[1])}${fac('y', Q[1])} = 0`, `Expand and collect`, `Answer: <b>${circStr(g, f, c)}</b> (centre ${ptS(-g, -f)} = mid-point ✓)`], ans:NaN, check:chkEq(circT(g, f, c)), ansText:circStr(g, f, c)}; },
  /* parabola */
  par({type, a, ask}){ // type: 'y+','y-','x+','x-'  (y² = ±4ax / x² = ±4ay)
    const sq = type[0] === 'y' ? 'y' : 'x', lin = sq === 'y' ? 'x' : 'y', sg = type[1] === '+' ? 1 : -1, eq = `${sq}² = ${sg < 0 ? '−' : ''}${fr(4 * a)}${lin}`;
    const focus = sq === 'y' ? [sg * a, 0] : [0, sg * a], dir = `${lin} = ${fr(-sg * a)}`, opens = sq === 'y' ? (sg > 0 ? 'right' : 'left') : (sg > 0 ? 'upward' : 'downward');
    const st = [`Compare with ${sq}² = ${sg < 0 ? '−' : ''}4a${lin}: 4a = ${fr(4 * a)} ⇒ a = ${fr(a)}`, `${sq}² ⇒ the axis is the ${lin}-axis (${lin === 'x' ? 'y' : 'x'} = 0); sign ${sg > 0 ? '+' : '−'} ⇒ opens ${opens}`, `Focus ${ptS(...focus)}; directrix ${dir}; latus rectum length 4a = ${fr(4 * a)} (equation ${lin} = ${fr(sg * a)})`];
    let ans = NaN, chk = null, at;
    if (ask === 'f'){ chk = chkPt(...focus); at = ptS(...focus); } else if (ask === 'lr'){ ans = 4 * a; at = fr(4 * a); } else { ans = -sg * a; at = dir; }
    st.push(`Answer: <b>${ask === 'f' ? 'focus ' + at : ask === 'lr' ? 'LR = ' + at : 'directrix ' + at}</b>`);
    return {given:[eq], find:ask === 'f' ? 'focus' : ask === 'lr' ? 'length of latus rectum' : 'directrix (enter its constant)', steps:st, ans, check:chk, ansText:at, ph:ask === 'f' ? '(x, y)' : ask === 'lr' ? 'number' : `${lin} = ?`};
  },
  parFind({focus, dir, ctx}){ // focus on an axis, vertex at O
    const onX = focus[1] === 0, a = Math.abs(onX ? focus[0] : focus[1]), sg = Math.sign(onX ? focus[0] : focus[1]), t = onX ? [0, 1, 0, -4 * a * sg, 0, 0] : [1, 0, 0, 0, -4 * a * sg, 0];
    const eq = onX ? `y² = ${sg < 0 ? '−' : ''}${fr(4 * a)}x` : `x² = ${sg < 0 ? '−' : ''}${fr(4 * a)}y`;
    return {given:[`focus ${ptS(...focus)}`, dir || 'vertex at the origin'], find:'equation of the parabola', ph:'e.g. y² = 12x', steps:[ctx || `The focus is on the ${onX ? 'x' : 'y'}-axis ⇒ the axis is the ${onX ? 'x' : 'y'}-axis; it lies on the ${onX ? (sg > 0 ? 'right' : 'left') : (sg > 0 ? 'upper' : 'lower')} side ⇒ opens ${onX ? (sg > 0 ? 'right' : 'left') : (sg > 0 ? 'upward' : 'downward')}`, `a = distance from vertex to focus = ${fr(a)}`, `Answer: <b>${eq}</b>`], ans:NaN, check:chkEq(t), ansText:eq};
  },
};

/* ---------- examples ---------- */
const L_ = (A, B, C) => lineT(A, B, C);
const EX15 = [
 {id:'a1', topic:'slope', src:'Self-check', q:'Find the slope of the line joining (−2, 3) and (4, −6).', tpl:T15.slope, p:{P:[-2, 3], Q:[4, -6]}},
 {id:'a2', topic:'slope', src:'Self-check', q:'Find the slope of a line whose inclination is 135°.', tpl:T15.custom, p:{given:['θ = 135°'], find:'m', ans:-1, ansText:'−1', steps:['m = tan θ', 'tan 135° = tan(180° − 45°) = −tan 45°', 'Answer: <b>−1</b> (obtuse inclination ⇒ negative slope)']}},
 {id:'a3', topic:'slope', src:'Practice Q3', q:'The line through (3, y) and (2, 7) is parallel to the line through (−1, 4) and (0, 6). Find y.', tpl:T15.custom, p:{given:['(3, y), (2, 7)', 'parallel to line through (−1, 4), (0, 6)'], find:'y', ph:'y', ans:9, ansText:'9', steps:['Slope of the 2nd line = (6 − 4)/(0 + 1) = 2', 'Parallel ⇒ equal slopes: (7 − y)/(2 − 3) = 2', '7 − y = −2', 'Answer: <b>y = 9</b>']}},
 {id:'a4', topic:'slope', src:'Book', q:'L₁ passes through (2, 3) and (4, 7); L₂ through (0, 1) and (4, −1). Find m₁ × m₂ (and decide if they are perpendicular).', tpl:T15.custom, p:{given:['L₁: (2, 3), (4, 7)', 'L₂: (0, 1), (4, −1)'], find:'m₁m₂', ans:-1, ansText:'−1', steps:['m₁ = (7 − 3)/(4 − 2) = 2', 'm₂ = (−1 − 1)/(4 − 0) = −1/2', 'm₁m₂ = −1', 'Answer: <b>−1</b> ⇒ L₁ ⊥ L₂']}},
 {id:'a5', topic:'slope', src:'Case 12', q:'A(1, 2), B(4, 6), C(7, 3). Show A, B, C are not collinear and find the area of ΔABC.', tpl:T15.custom, p:{given:['A(1, 2), B(4, 6), C(7, 3)'], find:'area', ans:10.5, ansText:'10.5 sq km', steps:['m<sub>AB</sub> = 4/3, m<sub>BC</sub> = (3 − 6)/(7 − 4) = −1 ⇒ slopes differ ⇒ not collinear', 'Area = ½|x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|', '= ½|1(6 − 3) + 4(3 − 2) + 7(2 − 6)| = ½|3 + 4 − 28| = ½ × 21', 'Answer: <b>10.5</b> sq units']}},
 {id:'a6', topic:'slope', src:'Self-check', q:'Find the slope of 4x − 6y + 7 = 0.', tpl:T15.gen, p:{L:[4, -6, 7], ask:'m'}},
 {id:'b1', topic:'forms', src:'Book Ex 4', q:'Find the perpendicular bisector of the segment joining A(2, 3) and B(6, −5).', tpl:T15.perpBis, p:{P:[2, 3], Q:[6, -5]}},
 {id:'b2', topic:'forms', src:'Book Ex 5', q:'Find the line with y-intercept −3, perpendicular to 3x − 2y + 5 = 0.', tpl:T15.custom, p:{given:['3x − 2y + 5 = 0', 'y-intercept −3'], find:'equation', ph:'Ax + By + C = 0', ans:NaN, check:chkEq(L_(2, 3, 9)), ansText:'2x + 3y + 9 = 0', steps:['Given slope = −3/(−2) = 3/2', 'Perpendicular slope = −2/3', 'y = −(2/3)x − 3 ⇒ 3y = −2x − 9', 'Answer: <b>2x + 3y + 9 = 0</b>']}},
 {id:'b3', topic:'forms', src:'Book Ex 3', q:'Find the equation of the line parallel to the x-axis through (−3, 5).', tpl:T15.custom, p:{given:['∥ x-axis', '(−3, 5)'], find:'equation', ph:'y = …', ans:NaN, check:chkEq(L_(0, 1, -5)), ansText:'y = 5', steps:['Parallel to the x-axis ⇒ y stays constant', 'It passes through (−3, 5) ⇒ y = 5', 'Answer: <b>y = 5</b> (∥ y-axis would be x = −3)']}},
 {id:'b4', topic:'forms', src:'Practice Q4', q:'Find the line with intercepts −2 and 3 on the x- and y-axes.', tpl:T15.icpt, p:{a:-2, b:3}},
 {id:'b5', topic:'forms', src:'Self-check', q:'Find the line with intercepts 3 and −4.', tpl:T15.icpt, p:{a:3, b:-4}},
 {id:'b6', topic:'forms', src:'Practice Q8', q:'Find the line through (1, −2) perpendicular to x − 2y + 3 = 0.', tpl:T15.rel, p:{P:[1, -2], L:[1, -2, 3], perp:true}},
 {id:'b7', topic:'forms', src:'Self-check', q:'Find the line through (3, −1) parallel to 2x − y + 5 = 0.', tpl:T15.rel, p:{P:[3, -1], L:[2, -1, 5]}},
 {id:'b8', topic:'forms', src:'Self-check', q:'Find the line through the origin perpendicular to x + 3y = 4.', tpl:T15.rel, p:{P:[0, 0], L:[1, 3, -4], perp:true}},
 {id:'b9', topic:'forms', src:'A–R Q16', q:'Find the line through (2, −5) with slope 3/4. (The book\'s assertion says 3x − 4y − 23 = 0: is it right?)', tpl:T15.ps, p:{P:[2, -5], m:0.75}},
 {id:'b10', topic:'forms', src:'Practice Q5', q:'Find the line through the intersection of 2x + 3y = 5 and 3x − 2y = 1, perpendicular to 5x − 3y = 7.', tpl:T15.custom, p:{given:['2x + 3y = 5, 3x − 2y = 1', '⊥ 5x − 3y = 7'], find:'equation', ph:'Ax + By + C = 0', ans:NaN, check:chkEq(L_(3, 5, -8)), ansText:'3x + 5y − 8 = 0', steps:['Solve: x = 1, y = 1', 'Slope of 5x − 3y = 7 is 5/3 ⇒ required slope −3/5', 'y − 1 = −(3/5)(x − 1) ⇒ 5y − 5 = −3x + 3', 'Answer: <b>3x + 5y − 8 = 0</b>']}},
 {id:'b11', topic:'forms', src:'CYP 3', q:'Reduce 5x − 12y = 60 to intercept form and find the length of the portion between the axes.', tpl:T15.custom, p:{given:['5x − 12y = 60'], find:'length', ans:13, ansText:'13', steps:['÷ 60: x/12 − y/5 = 1 ⇒ x/12 + y/(−5) = 1', 'Intercepts A(12, 0), B(0, −5)', 'AB = √(12² + 5²) = √169', 'Answer: <b>13</b> units']}},
 {id:'b12', topic:'forms', src:'CYP 2', q:'A line through (2, 2) cuts intercepts whose sum is 9. Find the larger possible x-intercept.', tpl:T15.custom, p:{given:['(2, 2)', 'a + b = 9'], find:'a', ph:'a', ans:6, ansText:'6 (lines x + 2y = 6 or 2x + y = 6)', steps:['x/a + y/(9 − a) = 1 through (2, 2): 2/a + 2/(9 − a) = 1', '2(9 − a) + 2a = a(9 − a) ⇒ a² − 9a + 18 = 0', 'a = 3 or 6 ⇒ lines 2x + y = 6 or x + 2y = 6', 'Answer: <b>a = 6</b> (or 3)']}},
 {id:'b13', topic:'forms', src:'CYP 5', q:'A(1, 4), B(2, −3), C(−1, −2). Find the altitude through A.', tpl:T15.rel, p:{P:[1, 4], L:[1, 3, 7], perp:true}},
 {id:'b14', topic:'forms', src:'Practice Q9', q:'A(1, 2), B(4, 6), C(6, 4). Find the median through A.', tpl:T15.two, p:{P:[1, 2], Q:[5, 5]}},
 {id:'b15', topic:'forms', src:'Practice Q10', q:'A line through (2, 2) has its intercepted portion bisected at this point. Find it.', tpl:T15.custom, p:{given:['mid-point of the intercept = (2, 2)'], find:'equation', ph:'x + y − 4 = 0', ans:NaN, check:chkEq(L_(1, 1, -4)), ansText:'x + y − 4 = 0', steps:['If M(a, b) bisects the intercept, the line is x/a + y/b = 2 (Book Ex 6)', 'Here a = b = 2: x/2 + y/2 = 2', 'Answer: <b>x + y − 4 = 0</b>']}},
 {id:'b16', topic:'forms', src:'Case 12 (iii)', q:'Line through the centroid of A(1, 2), B(4, 6), C(7, 3), parallel to AB. (The book prints the wrong sign.)', tpl:T15.custom, p:{given:['G = (4, 11/3)', 'slope 4/3'], find:'equation', ph:'Ax + By + C = 0', ans:NaN, check:chkEq(L_(4, -3, -5)), ansText:'4x − 3y − 5 = 0', steps:['G = ((1 + 4 + 7)/3, (2 + 6 + 3)/3) = (4, 11/3)', 'Slope of AB = 4/3', 'y − 11/3 = (4/3)(x − 4) ⇒ 3y − 11 = 4x − 16', 'Answer: <b>4x − 3y − 5 = 0</b>']}},
 {id:'b17', topic:'forms', src:'Self-check', q:'3x + 4y − 12 = 0: find the x-intercept.', tpl:T15.gen, p:{L:[3, 4, -12], ask:'x'}},
 {id:'b18', topic:'forms', src:'CYP 1', q:'Find the line equidistant from y = 8 and y = −2.', tpl:T15.custom, p:{given:['y = 8, y = −2'], find:'equation', ph:'y = …', ans:NaN, check:chkEq(L_(0, 1, -3)), ansText:'y = 3', steps:['Both lines are horizontal; the line half-way is also horizontal', 'y = (8 + (−2))/2', 'Answer: <b>y = 3</b>']}},
 {id:'e1', topic:'econ', src:'Book Ex 1', q:'1200 tickets are demanded at ₹400 and 900 at ₹450. Find the linear demand equation q = mp + b.', tpl:T15.demand, p:{p1:400, q1:1200, p2:450, q2:900}},
 {id:'e2', topic:'econ', src:'Book Ex 2', q:'Supply q = 30p − 45, demand q = −15p + 855. Find the equilibrium price.', tpl:T15.equil, p:{s:[30, -45], d:[-15, 855]}},
 {id:'e3', topic:'econ', src:'CYP 6', q:'30 shoes cost ₹1500 and 50 cost ₹2000. Find the fixed cost in the linear cost equation C = mq + F.', tpl:T15.custom, p:{given:['(30, 1500), (50, 2000)'], find:'fixed cost', ans:750, ansText:'₹750 (C = 25q + 750)', steps:['m = (2000 − 1500)/(50 − 30) = ₹25 per extra shoe', 'C − 1500 = 25(q − 30) ⇒ C = 25q + 750', 'Answer: <b>₹750</b>']}},
 {id:'e4', topic:'econ', src:'A–R Q18', q:'C = 50x + 2000 and revenue R = 100x. Find the break-even quantity.', tpl:T15.custom, p:{given:['C = 50x + 2000', 'R = 100x'], find:'break-even x', ans:40, ansText:'40 units', steps:['Break-even means R = C (profit 0), not R = 0', '100x = 50x + 2000 ⇒ 50x = 2000', 'Answer: <b>40</b> units']}},
 {id:'e5', topic:'econ', src:'Case 11', q:'Electronics profit: (2, 5), (8, 17); Fashion through (3, 8), (9, 14) (month, ₹ lakh). In which month are the profits equal?', tpl:T15.custom, p:{given:['E: (2, 5), (8, 17)', 'F: (3, 8), (9, 14)'], find:'month', ans:4, ansText:'month 4 (₹9 lakh)', steps:['E: slope 2 ⇒ y − 5 = 2(x − 2) ⇒ y = 2x + 1', 'F: slope 1 ⇒ y − 8 = x − 3 ⇒ y = x + 5', '2x + 1 = x + 5 ⇒ x = 4, y = 9', 'Answer: <b>month 4</b>, profit ₹9 lakh']}},
 {id:'e6', topic:'econ', src:'Self-check', q:'100 units demanded at ₹10 and 80 at ₹12. Find the demand equation.', tpl:T15.demand, p:{p1:10, q1:100, p2:12, q2:80}},
 {id:'e7', topic:'econ', src:'Case 13', q:'Stock A: (3, ₹350), (7, ₹550). After how many months from purchase (x = 0) does it reach ₹650?', tpl:T15.custom, p:{given:['(3, 350), (7, 550)'], find:'x when y = 650', ans:9, ansText:'9 months', steps:['Slope = 200/4 = ₹50 per month', 'y − 350 = 50(x − 3) ⇒ y = 50x + 200', '50x + 200 = 650 ⇒ x = 9', 'Answer: <b>9</b> months (6 months after the last observation)']}},
 {id:'c1', topic:'circle', src:'Book Ex 1', q:'Find the circle with centre (3, −2) and radius 5.', tpl:T15.circCR, p:{h:3, k:-2, r2:25}},
 {id:'c2', topic:'circle', src:'Book Ex 2', q:'Find the circle with centre (2, 2) passing through (4, 5).', tpl:T15.custom, p:{given:['C(2, 2)', 'P(4, 5)'], find:'equation', ph:'x² + y² + … = 0', ans:NaN, check:chkEq(circT(-2, -2, -5)), ansText:'x² + y² − 4x − 4y − 5 = 0', steps:['r = CP = √((4 − 2)² + (5 − 2)²) = √13', '(x − 2)² + (y − 2)² = 13', 'Answer: <b>x² + y² − 4x − 4y − 5 = 0</b>']}},
 {id:'c3', topic:'circle', src:'Self-check', q:'Find the circle with centre (−1, 2) and radius 3.', tpl:T15.circCR, p:{h:-1, k:2, r2:9}},
 {id:'c4', topic:'circle', src:'Book Ex 5', q:'Find the centre of x² + y² − 8x + 10y − 12 = 0.', tpl:T15.circGen, p:{D:-8, E:10, Fc:-12, ask:'c'}},
 {id:'c5', topic:'circle', src:'Book Ex 5', q:'Find r² for x² + y² − 8x + 10y − 12 = 0.', tpl:T15.circGen, p:{D:-8, E:10, Fc:-12, ask:'r2'}},
 {id:'c6', topic:'circle', src:'Self-check', q:'Find the radius of x² + y² + 6x − 8y = 0.', tpl:T15.circGen, p:{D:6, E:-8, Fc:0, ask:'r'}},
 {id:'c7', topic:'circle', src:'CYP 3(i)', q:'3x² + 3y² + 6x − 4y = 1: find the radius. (The book prints the wrong centre.)', tpl:T15.circGen, p:{a:3, D:6, E:-4, Fc:-1, ask:'r'}},
 {id:'c8', topic:'circle', src:'Self-check', q:'Find the circle on the diameter joining (1, 2) and (3, −4).', tpl:T15.circDia, p:{P:[1, 2], Q:[3, -4]}},
 {id:'c9', topic:'circle', src:'CYP 2', q:'Find the circle on a diagonal of the rectangle x = 4, x = −5, y = 5, y = −1 as diameter.', tpl:T15.circDia, p:{P:[4, 5], Q:[-5, -1]}},
 {id:'c10', topic:'circle', src:'CYP 4', q:'One end of a diameter of x² + y² − 6x + 5y − 7 = 0 is (−1, 3). Find the other end.', tpl:T15.custom, p:{given:['x² + y² − 6x + 5y − 7 = 0', 'A(−1, 3)'], find:'other end', ph:'(x, y)', ans:NaN, check:chkPt(7, -8), ansText:'(7, −8)', steps:['Centre (3, −5/2) is the mid-point of the diameter', 'Other end = (2 × 3 − (−1), 2 × (−5/2) − 3)', 'Answer: <b>(7, −8)</b>']}},
 {id:'c11', topic:'circle', src:'CYP 6', q:'Find p so that x² + y² + 8x + 10y + p = 0 has radius 7.', tpl:T15.custom, p:{given:['g = 4, f = 5, c = p', 'r = 7'], find:'p', ph:'p', ans:-8, ansText:'−8', steps:['r² = g² + f² − c', '49 = 16 + 25 − p', 'Answer: <b>p = −8</b>']}},
 {id:'c12', topic:'circle', src:'Self-check', q:'Find k if x² + y² − 2x + 4y + k = 0 is a point circle.', tpl:T15.custom, p:{given:['g = −1, f = 2, c = k'], find:'k', ph:'k', ans:5, ansText:'5', steps:['Point circle ⇔ g² + f² − c = 0', '1 + 4 − k = 0', 'Answer: <b>k = 5</b>']}},
 {id:'c13', topic:'circle', src:'Book Ex 3', q:'A circle of radius 5 has its centre on the x-axis and passes through (2, 3). Find the possible x-coordinates of the centre (enter the larger).', tpl:T15.custom, p:{given:['centre (h, 0)', 'r = 5', 'through (2, 3)'], find:'h', ph:'h', ans:6, ansText:'6 (or −2)', steps:['(2 − h)² + 3² = 25 ⇒ (2 − h)² = 16', '2 − h = ±4 ⇒ h = −2 or 6', 'Two circles: x² + y² + 4x − 21 = 0 and x² + y² − 12x + 11 = 0', 'Answer: <b>h = 6</b> (or −2)']}},
 {id:'c14', topic:'circle', src:'Case 11', q:'Bank service area x² + y² = 100 (km). Is the customer at (6, 9) inside? Enter S₁ = x₁² + y₁² − 100.', tpl:T15.custom, p:{given:['x² + y² = 100', '(6, 9)'], find:'S₁', ans:17, ansText:'17 (> 0 ⇒ outside)', steps:['S₁ = 36 + 81 − 100', '= 17 > 0', 'Answer: <b>17</b>: outside, so not served']}},
 {id:'c15', topic:'circle', src:'CYP 5', q:'Circle through (2, 3) and (−1, 1) with centre on x − 3y − 11 = 0. (The book prints +7x.)', tpl:T15.custom, p:{given:['(2, 3), (−1, 1)', 'centre on x − 3y − 11 = 0'], find:'equation', ph:'x² + y² + … = 0', ans:NaN, check:chkEq(circT(-3.5, 2.5, -14)), ansText:'x² + y² − 7x + 5y − 14 = 0', steps:['Centre (h, k) equidistant: (h − 2)² + (k − 3)² = (h + 1)² + (k − 1)² ⇒ 6h + 4k = 11', 'With h = 3k + 11: 22k = −55 ⇒ k = −5/2, h = 7/2', 'r² = (3/2)² + (11/2)² = 65/2', 'Answer: <b>x² + y² − 7x + 5y − 14 = 0</b> (check (2, 3): 4 + 9 − 14 + 15 − 14 = 0 ✓)']}},
 {id:'c16', topic:'circle', src:'Book Ex 4', q:'A circle through the origin cuts intercepts 4 and 3 on the axes. Find its equation.', tpl:T15.circDia, p:{P:[4, 0], Q:[0, 3]}},
 {id:'p1', topic:'para', src:'Book Ex 6', q:'y² = 12x: find the focus.', tpl:T15.par, p:{type:'y+', a:3, ask:'f'}},
 {id:'p2', topic:'para', src:'CYP 16.2', q:'y² = −8x: find the directrix.', tpl:T15.par, p:{type:'y-', a:2, ask:'d'}},
 {id:'p3', topic:'para', src:'CYP 16.2', q:'3x² = 8y: find the length of the latus rectum.', tpl:T15.custom, p:{given:['3x² = 8y'], find:'LR', ans:8 / 3, ansText:'8/3', steps:['First make the squared term\'s coefficient 1: x² = (8/3)y', '4a = 8/3 ⇒ a = 2/3; focus (0, 2/3), directrix y = −2/3', 'Answer: <b>8/3</b>']}},
 {id:'p4', topic:'para', src:'CYP 16.2', q:'x² = −7y: find the focus.', tpl:T15.par, p:{type:'x-', a:7 / 4, ask:'f'}},
 {id:'p5', topic:'para', src:'Book Ex 7', q:'Find the parabola with vertex (0, 0) and focus (0, −3).', tpl:T15.parFind, p:{focus:[0, -3]}},
 {id:'p6', topic:'para', src:'CYP 16.2 Q2', q:'Find the parabola with focus (6, 0) and directrix x = −6.', tpl:T15.parFind, p:{focus:[6, 0], dir:'directrix x = −6'}},
 {id:'p7', topic:'para', src:'CYP 16.2 Q4', q:'Find the parabola with vertex (0, 0) and focus (−2, 0).', tpl:T15.parFind, p:{focus:[-2, 0]}},
 {id:'p8', topic:'para', src:'CYP 16.2 Q5', q:'Vertex at O, axis along the y-axis, passing through (4, −8). Find the parabola.', tpl:T15.custom, p:{given:['axis = y-axis', '(4, −8)'], find:'equation', ph:'x² = …', ans:NaN, check:chkEq([1, 0, 0, 0, 2, 0]), ansText:'x² = −2y', steps:['Axis along the y-axis and the point is below the x-axis ⇒ x² = −4ay', '16 = −4a(−8) = 32a ⇒ a = 1/2', 'Answer: <b>x² = −2y</b>']}},
 {id:'p9', topic:'para', src:'Practice 5', q:'y² = 4ax passes through (3, 6). Find the length of its latus rectum.', tpl:T15.custom, p:{given:['y² = 4ax', '(3, 6)'], find:'LR', ans:12, ansText:'12', steps:['36 = 4a(3) = 12a ⇒ a = 3', 'LR = 4a', 'Answer: <b>12</b>']}},
 {id:'p10', topic:'para', src:'Practice 3', q:'Find the distance between the directrix and the latus rectum of x² = −8y.', tpl:T15.custom, p:{given:['x² = −8y'], find:'distance', ans:4, ansText:'4', steps:['4a = 8 ⇒ a = 2', 'Directrix y = 2, latus rectum y = −2', 'Answer: <b>4</b> (always 2a)']}},
 {id:'p11', topic:'para', src:'A–R Q13', q:'Find the length of the latus rectum of 5y² + 20x = 0.', tpl:T15.custom, p:{given:['5y² + 20x = 0'], find:'LR', ans:4, ansText:'4', steps:['5y² = −20x ⇒ y² = −4x', '4a = 4', 'Answer: <b>4</b>']}},
 {id:'p12', topic:'para', src:'Self-check', q:'Find the ends of the latus rectum of y² = 8x (enter the upper one).', tpl:T15.custom, p:{given:['y² = 8x'], find:'end of LR', ph:'(x, y)', ans:NaN, check:chkPt(2, 4), ansText:'(2, 4)', steps:['4a = 8 ⇒ a = 2', 'Ends of LR: (a, ±2a)', 'Answer: <b>(2, 4)</b> and (2, −4)']}},
];
const TOPICS15 = {slope:'Slope', forms:'Equations of lines', econ:'Demand, supply, cost', circle:'Circles', para:'Parabola'};

/* ---------- generators ---------- */
const GEN15 = {
  slope(){ const P = [rnd(-6, 6), rnd(-6, 6)]; let Q; do { Q = [rnd(-6, 6), rnd(-6, 6)]; } while (Q[0] === P[0]); return {q:`Find the slope of the line through ${ptS(...P)} and ${ptS(...Q)}.`, tpl:T15.slope, p:{P, Q}}; },
  forms(){ return pick([
    () => { const P = [rnd(-5, 5), rnd(-5, 5)]; let Q; do { Q = [rnd(-5, 5), rnd(-5, 5)]; } while (Q[0] === P[0]); return {q:`Find the equation of the line through ${ptS(...P)} and ${ptS(...Q)}.`, tpl:T15.two, p:{P, Q}}; },
    () => { const P = [rnd(-5, 5), rnd(-5, 5)], m = pick([2, -3, 0.5, -0.5, 1.5, -2 / 3]); return {q:`Find the line through ${ptS(...P)} with slope ${fr(m)}.`, tpl:T15.ps, p:{P, m}}; },
    () => { const L = [rnd(1, 5), pick([-4, -3, -2, -1, 1, 2, 3, 4]), rnd(-9, 9)], P = [rnd(-4, 4), rnd(-4, 4)], perp = Math.random() < 0.5; return {q:`Find the line through ${ptS(...P)} ${perp ? 'perpendicular' : 'parallel'} to ${lineStr(...L)}.`, tpl:T15.rel, p:{P, L, perp}}; },
    () => { const a = pick([-6, -4, -3, -2, 2, 3, 4, 5]), b = pick([-5, -3, -2, 2, 3, 4, 6]); return {q:`Find the line with x-intercept ${a} and y-intercept ${b}.`, tpl:T15.icpt, p:{a, b}}; },
    () => { const L = [rnd(1, 6), pick([-5, -4, -3, -2, 2, 3, 4, 5]), pick([-12, -10, -6, 6, 8, 12])], ask = pick(['m', 'x', 'y']); return {q:`For ${lineStr(...L)}, find the ${ask === 'm' ? 'slope' : ask === 'x' ? 'x-intercept' : 'y-intercept'}.`, tpl:T15.gen, p:{L, ask}}; },
    () => { const P = [rnd(-4, 4) * 2, rnd(-4, 4) * 2]; let Q; do { Q = [rnd(-4, 4) * 2, rnd(-4, 4) * 2]; } while (Q[0] === P[0] || Q[1] === P[1]); return {q:`Find the perpendicular bisector of the segment joining ${ptS(...P)} and ${ptS(...Q)}.`, tpl:T15.perpBis, p:{P, Q}}; }])(); },
  econ(){ return Math.random() < 0.5 ? (() => { const p1 = rnd(5, 20) * 10, p2 = p1 + rnd(1, 5) * 10, m = -rnd(2, 8), b = -m * (p2 + rnd(20, 60) * 10); return {q:`At ₹${p1}, ${m * p1 + b} units are demanded; at ₹${p2}, ${m * p2 + b} units. Find the linear demand equation.`, tpl:T15.demand, p:{p1, q1:m * p1 + b, p2, q2:m * p2 + b}}; })()
    : (() => { const p = rnd(10, 40), sm = rnd(10, 30), dm = -rnd(5, 20), q = rnd(200, 800); return {q:`Supply q = ${sm}p ${q - sm * p < 0 ? '−' : '+'} ${Math.abs(q - sm * p)}; demand q = ${dm}p + ${q - dm * p}. Find the equilibrium price.`, tpl:T15.equil, p:{s:[sm, q - sm * p], d:[dm, q - dm * p]}}; })(); },
  circle(){ const h = rnd(-5, 5), k = rnd(-5, 5), r = rnd(1, 7); return pick([
    {q:`Find the circle with centre ${ptS(h, k)} and radius ${r}.`, tpl:T15.circCR, p:{h, k, r2:r * r}},
    {q:`Find the centre of ${circStr(-h, -k, h * h + k * k - r * r)}.`, tpl:T15.circGen, p:{D:-2 * h, E:-2 * k, Fc:h * h + k * k - r * r, ask:'c'}},
    {q:`Find the radius of ${circStr(-h, -k, h * h + k * k - r * r)}.`, tpl:T15.circGen, p:{D:-2 * h, E:-2 * k, Fc:h * h + k * k - r * r, ask:'r'}},
    (() => { const P = [rnd(-5, 5), rnd(-5, 5)], Q = [rnd(-5, 5), rnd(-5, 5)]; return {q:`Find the circle with ${ptS(...P)} and ${ptS(...Q)} as ends of a diameter.`, tpl:T15.circDia, p:{P, Q}}; })()]); },
  para(){ const type = pick(['y+', 'y-', 'x+', 'x-']), a = pick([1, 2, 3, 4, 5, 1.5, 0.5]), ask = pick(['f', 'lr', 'd']), sq = type[0], lin = sq === 'y' ? 'x' : 'y';
    return Math.random() < 0.7 ? {q:`${sq}² = ${type[1] === '-' ? '−' : ''}${fr(4 * a)}${lin}: find the ${ask === 'f' ? 'focus' : ask === 'lr' ? 'length of the latus rectum' : 'directrix (enter the number)'}.`, tpl:T15.par, p:{type, a, ask}}
      : (() => { const focus = sq === 'y' ? [type[1] === '+' ? a : -a, 0] : [0, type[1] === '+' ? a : -a]; return {q:`Find the parabola with vertex (0, 0) and focus ${ptS(...focus)}.`, tpl:T15.parFind, p:{focus}}; })(); },
};
function genEx15(topic){ const g = GEN15[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS15[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR15 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Inclination is measured from the:', opts:['positive x-axis, anticlockwise', 'positive y-axis, clockwise', 'negative x-axis', 'any axis'], a:0, why:'0° ≤ θ < 180°, anticlockwise from +x.'},
 {q:'Slope of a line parallel to the y-axis:', opts:['not defined', '0', '1', '∞ = 0'], a:0, why:'θ = 90° and tan 90° is undefined.'},
 {q:'Slope of 3x − 2y + 5 = 0:', opts:['3/2', '−3/2', '2/3', '−2/3'], a:0, why:'−A/B = −3/(−2) = 3/2.'},
 {q:'Perpendicular lines have slopes with:', opts:['m₁m₂ = −1', 'm₁ = m₂', 'm₁ + m₂ = 0', 'm₁m₂ = 1'], a:0, why:'"Flip and change sign".'},
 {q:'A line 4 units below the x-axis:', opts:['y = −4', 'x = −4', 'y = 4', 'x = 4'], a:0, why:'Parallel to the x-axis ⇒ y is constant.'},
 {q:'Line with slope −2 and y-intercept 5:', opts:['2x + y − 5 = 0', '2x − y + 5 = 0', 'x + 2y − 5 = 0', '−2x + y + 5 = 0'], a:0, why:'y = −2x + 5.'},
 {q:'Are (1, 1), (2, 3), (4, 7) collinear?', opts:['Yes: slopes 2 and 2', 'No', 'Only if area > 0', 'Cannot tell'], a:0, why:'Equal slopes through a common point.'},
 {q:'Equilibrium of supply and demand is found by:', opts:['solving the two lines together', 'adding the equations', 'setting q = 0', 'setting p = 0'], a:0, why:'It is their point of intersection.'},
 {q:'Break-even means:', opts:['revenue = cost', 'revenue = 0', 'cost = 0', 'profit is maximum'], a:0, why:'Profit = R − C = 0.'},
 {q:'Line through (3, −1) parallel to 2x − y + 5 = 0:', opts:['2x − y − 7 = 0', '2x − y + 7 = 0', 'x + 2y − 1 = 0', '2x + y − 5 = 0'], a:0, why:'2x − y + k = 0 through (3, −1): 6 + 1 + k = 0 ⇒ k = −7.'},
 {q:'Centre of x² + y² − 4x − 10y + 4 = 0:', opts:['(2, 5)', '(−2, −5)', '(4, 10)', '(−4, −10)'], a:0, why:'(−g, −f): minus half the coefficients.'},
 {q:'(0, 0) relative to x² + y² − 2x − 4y = 0:', opts:['on the circle', 'inside', 'outside', 'the centre'], a:0, why:'S₁ = 0.'},
 {q:'Circle concentric with x² + y² − 6x + 4y − 3 = 0 and radius √50:', opts:['x² + y² − 6x + 4y − 37 = 0', 'x² + y² + 6x − 4y − 37 = 0', 'x² + y² − 6x + 4y + 13 = 0', 'x² + y² − 6x + 4y − 50 = 0'], a:0, why:'Centre (3, −2): c = 9 + 4 − 50 = −37.'},
 {q:'x² + y² − 12x + 6y + 45 = 0 is:', opts:['a point circle', 'a real circle', 'not a circle', 'a parabola'], a:0, why:'g² + f² − c = 36 + 9 − 45 = 0.'},
 {q:'2x² + 3y² − 4x = 0 represents a circle?', opts:['No', 'Yes, centre (1, 0)', 'Yes, radius 1', 'Only if y = 0'], a:0, why:'Coefficients of x² and y² must be equal.'},
 {q:'Radius of x² + y² + 6x − 8y = 0:', opts:['5', '25', '√7', '10'], a:0, why:'9 + 16 − 0 = 25 ⇒ r = 5.'},
 {q:'Focus of x² = 8y:', opts:['(0, 2)', '(2, 0)', '(0, 8)', '(0, −2)'], a:0, why:'4a = 8 ⇒ a = 2; x² ⇒ y-axis; + ⇒ up.'},
 {q:'Length of the latus rectum of y² = −20x:', opts:['20', '5', '−20', '10'], a:0, why:'4a = 20 (length is positive).'},
 {q:'Parabola with focus (−3, 0), vertex O:', opts:['y² = −12x', 'y² = 12x', 'x² = −12y', 'y² = −3x'], a:0, why:'Focus on the negative x-axis ⇒ opens left, a = 3.'},
 {q:'Directrix of y² = 16x:', opts:['x = −4', 'x = 4', 'y = −4', 'x = −16'], a:0, why:'a = 4; the directrix is opposite the focus.'},
 {q:'The axis of x² = −4ay is:', opts:['the y-axis', 'the x-axis', 'y = x', 'x = a'], a:0, why:'x² ⇒ symmetric about the y-axis.'},
 {q:'Distance between the directrix and the latus rectum of x² = −8y:', opts:['4', '2', '8', '16'], a:0, why:'Always 2a = 4.'},
 {q:'Focus (6, 0), directrix x = −6. Then a =', opts:['6', '12', '3', '24'], a:0, why:'a is the vertex-to-focus distance (half of focus-to-directrix).'},
 {type:'Assertion–Reason', q:'<b>A:</b> 3x + 4y − 7 = 0 ∥ 6x + 8y + 5 = 0. <b>R:</b> Lines are parallel if a₁/a₂ = b₁/b₂ ≠ c₁/c₂.', opts:AR15, a:0, why:'3/6 = 4/8 ≠ −7/5; R is the reason.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The line through (2, −5) with slope 3/4 is 3x − 4y − 23 = 0. <b>R:</b> Point-slope form is y − y₁ = m(x − x₁).', opts:AR15, a:3, why:'The correct line is 3x − 4y − 26 = 0.'},
 {type:'Assertion–Reason', q:'<b>A:</b> C = 50x + 2000, R = 100x ⇒ break-even at 40 units. <b>R:</b> Break-even is when revenue = 0.', opts:AR15, a:2, why:'A is true; break-even is R = C.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The centre of x² + y² − 10x + 4y − 20 = 0 is (−5, 2). <b>R:</b> Its radius is 7.', opts:AR15, a:3, why:'Centre is (5, −2); r = √(25 + 4 + 20) = 7.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The latus rectum of 5y² + 20x = 0 is 4 units. <b>R:</b> The axis of y² = −4ax is y = 0.', opts:AR15, a:1, why:'Both true, but the axis doesn\'t explain the length.'},
 {type:'Case-based', q:'Service area x² + y² = 100. If the radius grows to 12 km, the extra area is:', opts:['44π km²', '4π km²', '144π km²', '22π km²'], a:0, why:'π(144 − 100).'},
 {type:'Case-based', q:'Demand 1200 at ₹400, 900 at ₹450. Each ₹1 rise in price loses:', opts:['6 tickets', '300 tickets', '50 tickets', '1/6 ticket'], a:0, why:'Slope = −300/50 = −6.'},
];

/* ---------- trainer ---------- */
const TR15 = {
  form:{opts:['y = k / x = h', 'Point-slope', 'Two-point', 'Slope-intercept', 'Intercept'], items:[
   ['Line through (2, −5) with slope 3/4.', 1, 'A point and a slope.'], ['Line through (400, 1200) and (450, 900).', 2, 'Two points.'], ['Line with slope −2 and y-intercept 5.', 3, 'y = mx + c.'], ['Line cutting the axes at (−2, 0) and (0, 3).', 4, 'x/a + y/b = 1.'],
   ['Line parallel to the x-axis through (−3, 5).', 0, 'y = 5.'], ['Median of a triangle (vertex and mid-point known).', 2, 'Two points.'], ['Perpendicular bisector (mid-point + perpendicular slope).', 1, 'Point and slope.'], ['Line 3 units to the left of the y-axis.', 0, 'x = −3.']]},
  par:{opts:['opens right', 'opens left', 'opens up', 'opens down'], items:[
   ['y² = 12x', 0, 'y² with +x.'], ['x² = −7y', 3, 'x² with −y.'], ['y² = −8x', 1, 'y² with −x.'], ['3x² = 8y', 2, 'x² with +y.'], ['5y² + 20x = 0', 1, 'y² = −4x.'], ['Focus (0, −3), vertex O', 3, 'Focus below the vertex.'], ['Focus (6, 0), directrix x = −6', 0, 'Focus to the right.'], ['x² + 4y = 0', 3, 'x² = −4y.']]},
};
let QD = 'form', QI = 0, QS = {right:0, done:0, streak:0}, QO = [];

/* ---------- plane helper ---------- */
function plane(o){
  const W = o.w || Math.max(300, Math.min(560, $('#main').clientWidth - 44)), H = o.h || W, [x0, x1] = o.xr, [y0, y1] = o.yr, P = 20;
  const X = x => P + (x - x0) / (x1 - x0) * (W - 2 * P), Y = y => H - P - (y - y0) / (y1 - y0) * (H - 2 * P);
  let g = '';
  for (let t = Math.ceil(x0); t <= x1; t++) g += `<line class="gridl" x1="${X(t)}" x2="${X(t)}" y1="${P}" y2="${H - P}"/>${t && t % (o.lab || 2) === 0 ? `<text x="${X(t)}" y="${Y(0) + 13}" text-anchor="middle">${t}</text>` : ''}`;
  for (let t = Math.ceil(y0); t <= y1; t++) g += `<line class="gridl" x1="${P}" x2="${W - P}" y1="${Y(t)}" y2="${Y(t)}"/>${t && t % (o.lab || 2) === 0 ? `<text x="${X(0) - 5}" y="${Y(t) + 4}" text-anchor="end">${t}</text>` : ''}`;
  g += `<line class="axis" x1="${P}" x2="${W - P}" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${X(0)}" x2="${X(0)}" y1="${P}" y2="${H - P}"/><text x="${W - P + 4}" y="${Y(0) + 4}">x</text><text x="${X(0) + 4}" y="${P - 6}">y</text>`;
  const lineAB = (A, B, C, sty) => { // Ax + By + C = 0 clipped to box
    const pts = []; if (B !== 0){ [x0, x1].forEach(x => pts.push([x, (-C - A * x) / B])); } if (A !== 0){ [y0, y1].forEach(y => pts.push([(-C - B * y) / A, y])); }
    const ok = pts.filter(([x, y]) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9); if (ok.length < 2) return '';
    ok.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const p = ok[0], q = ok[ok.length - 1];
    return `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" style="${sty}"/>`; };
  return {W, H, X, Y, g, lineAB, inv:(px, py) => [x0 + (px - P) / (W - 2 * P) * (x1 - x0), y0 + (H - P - py) / (H - 2 * P) * (y1 - y0)]};
}
function makeDraggable(svg, pl, handles, onMove){
  let cur = null;
  const pos = e => { const r = svg.getBoundingClientRect(), sx = pl.W / r.width; return pl.inv((e.clientX - r.left) * sx, (e.clientY - r.top) * sx); };
  svg.addEventListener('pointerdown', e => { const t = e.target.closest('[data-h]'); if (!t) return; cur = t.dataset.h; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (!cur) return; const [x, y] = pos(e); onMove(cur, Math.round(x), Math.round(y)); });
  svg.addEventListener('pointerup', () => cur = null); svg.addEventListener('pointercancel', () => cur = null);
}

/* ================= renderers ================= */
const RG = LAB.render, AG = LAB.after;
RG.start = () => `
 <section class="panel"><div class="eyebrow">Chapters 15–16 · Unit VII Coordinate Geometry · 5 + 5 marks</div>
  <h2>Lines, circles and parabolas: shapes as equations</h2>
  <p class="big-idea"><b>The big idea:</b> a curve is the set of points that obey one rule, and its equation is that rule written in x and y. A <b>line</b> keeps a constant slope (rise ÷ run). A <b>circle</b> keeps a constant distance from its centre. A <b>parabola</b> keeps equal distances from a point (the focus) and a line (the directrix).</p>
  <div class="map">
   <button class="mapcard" data-go="line"><span class="q">Line lab</span><span class="t">Drag two points: slope, angle, and the line in all five forms; parallel and perpendicular lines.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="econ"><span class="q">Demand, supply &amp; cost</span><span class="t">Equilibrium and break-even as intersections of lines.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="circle"><span class="q">Circle lab</span><span class="t">Type x² + y² + 2gx + 2fy + c = 0: centre, radius, real/point/none, where a point lies.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="para"><span class="q">Parabola lab</span><span class="t">Move a point and see PF = PM. Focus, directrix, axis and latus rectum for all four forms.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which form? Which way?</span><span class="t">Pick the line form; say which way a parabola opens.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX15.length} book questions + random practice. Type equations in any form.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise for full marks</h3>
  <ol class="steps"><li><b>Try first</b>, then <b>Check</b>. Equations are accepted in any equivalent form: <code>x − 2y − 6 = 0</code>, <code>y = x/2 − 3</code> and <code>2y = x − 6</code> are all right. Circles can be typed as <code>(x-3)^2 + (y+2)^2 = 25</code> or expanded; points as <code>(4, -5)</code>.</li><li>Final line answers: general form Ax + By + C = 0 with integers. Verify by substituting the given point.</li><li>Parabola questions: list focus, axis, directrix and latus rectum separately (½ mark each).</li></ol></section>`;

let LN_ = {A:[-2, -1], B:[3, 2], P:[1, 4]};
RG.line = () => `
 <section class="panel"><h2>Line lab</h2>
  <p class="big-idea"><b>Big idea:</b> slope m = rise/run = (y₂ − y₁)/(x₂ − x₁) = tan θ. Every form of the equation is just a different way of writing "the slope from a fixed point to any point P(x, y) is m".</p>
  <p class="note">Drag the points A, B (blue) and P (orange) on the grid. They snap to whole numbers.</p>
  <div class="ctrl"><label><input type="checkbox" id="lnPar" checked> parallel through P</label><label><input type="checkbox" id="lnPerp" checked> perpendicular through P</label></div>
  <div class="grid2"><div id="lnSvg"></div><div id="lnInfo"></div></div></section>
 <section class="panel"><h3>General form converter</h3>
  <div class="ctrl"><span><input type="number" id="gA" value="3" style="width:64px">x + <input type="number" id="gB" value="4" style="width:64px">y + <input type="number" id="gC" value="-12" style="width:64px"> = 0</span><label>point <input type="number" id="gx" value="3" style="width:56px"> , <input type="number" id="gy" value="4" style="width:56px"></label></div>
  <div id="gOut"></div></section>`;
AG.line = () => {
  const draw = () => {
    const pl = plane({xr:[-8, 8], yr:[-8, 8]}), {X, Y} = pl, {A, B, P} = LN_, dx = B[0] - A[0], dy = B[1] - A[1], m = dy / dx;
    const la = dy, lb = -dx, lc = -(la * A[0] + lb * A[1]); let g = pl.g;
    if (dx || dy){
      g += pl.lineAB(la, lb, lc, 'stroke:var(--accent);stroke-width:2.6');
      if ($('#lnPar').checked) g += pl.lineAB(la, lb, -(la * P[0] + lb * P[1]), 'stroke:var(--a2);stroke-width:1.8;stroke-dasharray:6 4');
      if ($('#lnPerp').checked) g += pl.lineAB(-lb, la, -(-lb * P[0] + la * P[1]), 'stroke:var(--a1);stroke-width:1.8;stroke-dasharray:3 4');
      g += `<path d="M${X(A[0])},${Y(A[1])} L${X(B[0])},${Y(A[1])} L${X(B[0])},${Y(B[1])}" fill="none" style="stroke:var(--a3);stroke-width:1.6"/><text x="${(X(A[0]) + X(B[0])) / 2}" y="${Y(A[1]) + (dy > 0 ? 14 : -6)}" text-anchor="middle" style="fill:var(--a3)">run ${dx}</text><text x="${X(B[0]) + 5}" y="${(Y(A[1]) + Y(B[1])) / 2}" style="fill:var(--a3)">rise ${dy}</text>`;
    }
    [['A', A, 'var(--accent)'], ['B', B, 'var(--accent)'], ['P', P, 'var(--a1)']].forEach(([n, p, c]) => g += `<g data-h="${n}" style="cursor:grab"><circle cx="${X(p[0])}" cy="${Y(p[1])}" r="12" fill="transparent"/><circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" style="fill:${c};stroke:var(--paper);stroke-width:2"/><text x="${X(p[0]) + 8}" y="${Y(p[1]) - 8}" style="fill:${c};font-weight:700">${n}(${p[0]}, ${p[1]})</text></g>`);
    $('#lnSvg').innerHTML = `<svg class="chart" id="lnS" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" style="max-width:${pl.W}px;touch-action:none" role="img" aria-label="line lab">${g}</svg>`;
    makeDraggable($('#lnS'), pl, ['A', 'B', 'P'], (h, x, y) => { x = Math.max(-8, Math.min(8, x)); y = Math.max(-8, Math.min(8, y)); if (LN_[h][0] === x && LN_[h][1] === y) return; LN_[h] = [x, y]; draw(); });
    const th = dx === 0 ? 90 : (Math.atan(m) * 180 / Math.PI + 180) % 180, c = A[1] - m * A[0], xi = -lc / la;
    const rows = dx === 0 && dy === 0 ? [['', 'A and B coincide: move one of them.']] : dx === 0 ? [['Vertical line', `x = ${A[0]} (slope undefined, θ = 90°)`]] : [
      ['Slope', `m = ${F(`${fr(B[1])} − ${A[1] < 0 ? `(${fr(A[1])})` : A[1]}`, `${fr(B[0])} − ${A[0] < 0 ? `(${fr(A[0])})` : A[0]}`)} = <b>${fr(m)}</b>`], ['Inclination', `θ = ${fmt(th, 1)}° (${m > 0 ? 'acute: rises' : m < 0 ? 'obtuse: falls' : 'horizontal'})`],
      ['Point-slope', `y − ${A[1] < 0 ? `(${fr(A[1])})` : A[1]} = ${fr(m)}(x − ${A[0] < 0 ? `(${fr(A[0])})` : A[0]})`], ['Two-point', `${F(`y − ${A[1] < 0 ? `(${fr(A[1])})` : A[1]}`, `x − ${A[0] < 0 ? `(${fr(A[0])})` : A[0]}`)} = ${F(fr(dy), fr(dx))}`],
      ['Slope-intercept', `y = ${fr(m)}x ${c < 0 ? '−' : '+'} ${fr(Math.abs(c))}`], ['Intercept', m !== 0 && c !== 0 ? `x/${xi < 0 ? `(${fr(xi)})` : fr(xi)} + y/${c < 0 ? `(${fr(c)})` : fr(c)} = 1` : 'not possible (passes through O or ∥ an axis)'], ['General', `<b>${lineStr(la, lb, lc)}</b>`],
      ['∥ through P', `<span style="color:var(--a2)">${lineStr(la, lb, -(la * P[0] + lb * P[1]))}</span>`], ['⊥ through P', `<span style="color:var(--a1)">${lineStr(-lb, la, -(-lb * P[0] + la * P[1]))}</span> (slope ${m ? fr(-1 / m) : 'undefined'})`]];
    $('#lnInfo').innerHTML = table(['', ''], rows, {txt:true}) + `<p class="note">Same slope ⇒ parallel; product of slopes −1 ⇒ perpendicular.</p>`;
  };
  $('#lnPar').onchange = draw; $('#lnPerp').onchange = draw; draw();
  const conv = () => { const A = +$('#gA').value, B = +$('#gB').value, C = +$('#gC').value, x = +$('#gx').value, y = +$('#gy').value;
    if (!A && !B){ $('#gOut').innerHTML = '<p class="trap">A and B cannot both be 0.</p>'; return; }
    const d = Math.abs(A * x + B * y + C) / Math.hypot(A, B), on = Math.abs(A * x + B * y + C) < 1e-9;
    $('#gOut').innerHTML = table(['Quantity', 'Working', 'Result'], [['Slope', 'm = −A/B', B ? fr(-A / B) : 'undefined (vertical)'], ['y-intercept', 'c = −C/B', B ? fr(-C / B) : '—'], ['x-intercept', '−C/A', A ? fr(-C / A) : '—'],
      ['Type', A === 0 ? 'A = 0' : B === 0 ? 'B = 0' : 'A, B ≠ 0', A === 0 ? '∥ x-axis' : B === 0 ? '∥ y-axis' : 'oblique'], [`Point (${x}, ${y})`, `Ax + By + C = ${fr(A * x + B * y + C)}`, on ? 'lies ON the line' : 'not on the line'],
      ['∥ through the point', 'Ax + By + k = 0', lineStr(A, B, -(A * x + B * y))], ['⊥ through the point', 'Bx − Ay + k = 0', lineStr(B, -A, -(B * x - A * y))], ['Distance of the point (extra)', '|Ax₁ + By₁ + C|/√(A² + B²)', fmt(d, 3)]], {firstTxt:true}); };
  ['#gA', '#gB', '#gC', '#gx', '#gy'].forEach(s => $(s).oninput = conv); conv();
};

RG.econ = () => `
 <section class="panel"><h2>Demand, supply and equilibrium</h2>
  <p class="big-idea"><b>Big idea:</b> a linear demand q = mp + b has m &lt; 0 (dearer ⇒ fewer bought); supply has m &gt; 0. The market settles where the lines cross: the <b>equilibrium</b>.</p>
  <div class="ctrl"><label>Demand slope <input type="range" id="dm" min="-30" max="-2" value="-15"><span class="val" id="dmv"></span></label><label>Demand intercept <input type="range" id="db" min="300" max="1500" step="15" value="855"><span class="val" id="dbv"></span></label></div>
  <div class="ctrl"><label>Supply slope <input type="range" id="sm" min="2" max="50" value="30"><span class="val" id="smv"></span></label><label>Supply intercept <input type="range" id="sb" min="-300" max="300" step="15" value="-45"><span class="val" id="sbv"></span></label></div>
  <div id="eqOut"></div></section>
 <section class="panel"><h2>Cost, revenue and break-even</h2>
  <div class="ctrl"><label>Fixed cost ₹ <input type="range" id="fc" min="0" max="5000" step="100" value="2000"><span class="val" id="fcv"></span></label><label>Variable cost per unit ₹ <input type="range" id="vc" min="5" max="90" value="50"><span class="val" id="vcv"></span></label><label>Price per unit ₹ <input type="range" id="pp" min="10" max="150" value="100"><span class="val" id="ppv"></span></label></div>
  <div id="beOut"></div><p class="trap"><b>Trap:</b> break-even is R = C (profit 0), not R = 0.</p></section>`;
AG.econ = () => {
  const eq = () => { const dm = +$('#dm').value, db = +$('#db').value, sm = +$('#sm').value, sb = +$('#sb').value; $('#dmv').textContent = dm; $('#dbv').textContent = db; $('#smv').textContent = sm; $('#sbv').textContent = sb;
    const p = (db - sb) / (sm - dm), q = sm * p + sb, pmax = Math.max(-db / dm, p) * 1.15;
    $('#eqOut').innerHTML = lineChart([{pts:[[0, db], [-db / dm, 0]], color:'var(--a2)', label:'demand'}, {pts:[[Math.max(0, -sb / sm), Math.max(0, sb)], [pmax, sm * pmax + sb]], color:'var(--a1)', label:'supply'}, ...(q > 0 ? [{pts:[[p, q]], color:'var(--ink)', dots:true}] : [])], {xl:'price p (₹)', x0:0, x1:pmax, y0:0, aria:'supply and demand'}) +
      `<div class="stats-row"><div class="stat a2"><span>Demand</span><b>q = ${dm}p + ${db}</b></div><div class="stat a1"><span>Supply</span><b>q = ${sm}p ${sb < 0 ? '−' : '+'} ${Math.abs(sb)}</b></div><div class="stat acc"><span>Equilibrium</span><b>${q > 0 ? `p = ₹${fmt(p, 2)}, q = ${fmt(q, 1)}` : 'no positive equilibrium'}</b></div></div>
      <p class="note">${sm}p ${sb < 0 ? '−' : '+'} ${Math.abs(sb)} = ${dm}p + ${db} ⇒ ${sm - dm}p = ${db - sb} ⇒ p = ${fmt(p, 3)}. Demand's slope ${dm}: each ₹1 rise loses ${-dm} units.</p>`; };
  ['#dm', '#db', '#sm', '#sb'].forEach(s => $(s).oninput = eq); eq();
  const be = () => { const F_ = +$('#fc').value, v = +$('#vc').value, p = +$('#pp').value; $('#fcv').textContent = F_; $('#vcv').textContent = v; $('#ppv').textContent = p;
    const x = p > v ? F_ / (p - v) : Infinity, xm = isFinite(x) ? Math.max(10, x * 2) : 100;
    $('#beOut').innerHTML = lineChart([{pts:[[0, F_], [xm, F_ + v * xm]], color:'var(--neg)', label:'cost'}, {pts:[[0, 0], [xm, p * xm]], color:'var(--pos)', label:'revenue'}, ...(isFinite(x) ? [{pts:[[x, p * x]], color:'var(--ink)', dots:true}] : [])], {xl:'units x', x0:0, x1:xm, y0:0, aria:'break-even'}) +
      `<div class="stats-row"><div class="stat"><span>Cost C</span><b>${v}x + ${F_}</b></div><div class="stat"><span>Revenue R</span><b>${p}x</b></div><div class="stat acc"><span>Break-even (R = C)</span><b>${isFinite(x) ? fmt(x, 2) + ' units' : 'never (price ≤ variable cost)'}</b></div></div>`; };
  ['#fc', '#vc', '#pp'].forEach(s => $(s).oninput = be); be();
};

RG.circle = () => `
 <section class="panel"><h2>Circle lab</h2>
  <p class="big-idea"><b>Big idea:</b> (x − h)² + (y − k)² = r² is Pythagoras: every point is r away from the centre. Expanding gives x² + y² + 2gx + 2fy + c = 0 with centre (−g, −f) and r² = g² + f² − c.</p>
  <div class="ctrl"><span><input type="number" id="ca" value="1" style="width:56px">x² + <input type="number" id="ca2" value="1" style="width:56px" disabled>y² + <input type="number" id="cD" value="-8" style="width:64px">x + <input type="number" id="cE" value="10" style="width:64px">y + <input type="number" id="cF" value="-12" style="width:64px"> = 0</span></div>
  <div class="ctrl"><label>Test point <input type="number" id="cx" value="2" style="width:56px"> , <input type="number" id="cy" value="1" style="width:56px"></label></div>
  <div class="actions">${[['Ex 5', '1 -8 10 -12'], ['CYP 3(i)', '3 6 -4 -1'], ['CYP 3(ii)', '2 0 3 10'], ['CYP 3(iii) point', '1 -12 6 45'], ['Self-check', '1 6 -8 0'], ['A–R', '1 -10 4 -20']].map(([n, v]) => `<button class="btn small" data-cpz="${v}">${n}</button>`).join('')}</div>
  <div class="grid2"><div id="cSvg"></div><div id="cInfo"></div></div></section>
 <section class="panel"><h3>Four forms (S-C-D-G)</h3>
  ${table(['Form', 'Equation', 'Use when'], [['Standard', 'x² + y² = r²', 'centre at the origin'], ['Central', '(x − h)² + (y − k)² = r²', 'centre and radius known'], ['Diameter', '(x − x₁)(x − x₂) + (y − y₁)(y − y₂) = 0', 'ends of a diameter known'], ['General', 'x² + y² + 2gx + 2fy + c = 0', 'answer form; centre (−g, −f), r = √(g² + f² − c)']], {txt:true})}
  <p class="trap"><b>Traps:</b> divide by the coefficient of x² first; centre is (−g, −f) (half and flip); c = −12 ADDS 12 to r²; no xy term and equal x², y² coefficients are needed for a circle.</p></section>`;
AG.circle = () => {
  const run = () => { const a = +$('#ca').value || 1, D = +$('#cD').value, E = +$('#cE').value, Fc = +$('#cF').value, px = +$('#cx').value, py = +$('#cy').value; $('#ca2').value = a;
    const g = D / (2 * a), f = E / (2 * a), c = Fc / a, R2 = g * g + f * f - c, h = -g, k = -f, S1 = px * px + py * py + 2 * g * px + 2 * f * py + c;
    const span = Math.max(6, Math.abs(h) + Math.sqrt(Math.max(R2, 0)) + 2, Math.abs(k) + Math.sqrt(Math.max(R2, 0)) + 2, Math.abs(px) + 1, Math.abs(py) + 1), pl = plane({xr:[-span, span], yr:[-span, span], lab:span > 12 ? 5 : 2}), {X, Y} = pl;
    let s = pl.g; const sc = (pl.W - 40) / (2 * span);
    if (R2 > 0) s += `<circle cx="${X(h)}" cy="${Y(k)}" r="${Math.sqrt(R2) * sc}" style="fill:var(--accent);fill-opacity:.08;stroke:var(--accent);stroke-width:2.4"/><line x1="${X(h)}" y1="${Y(k)}" x2="${X(h + Math.sqrt(R2))}" y2="${Y(k)}" style="stroke:var(--accent);stroke-dasharray:4 3"/><text x="${X(h + Math.sqrt(R2) / 2)}" y="${Y(k) - 5}" text-anchor="middle" style="fill:var(--accent)">r</text>`;
    s += `<circle cx="${X(h)}" cy="${Y(k)}" r="4" style="fill:var(--accent)"/><text x="${X(h) + 6}" y="${Y(k) + 14}" style="fill:var(--accent);font-weight:600">C(${fr(h)}, ${fr(k)})</text><circle cx="${X(px)}" cy="${Y(py)}" r="5" style="fill:var(--a1)"/><text x="${X(px) + 6}" y="${Y(py) - 6}" style="fill:var(--a1);font-weight:600">(${px}, ${py})</text>`;
    $('#cSvg').innerHTML = `<svg class="chart" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" style="max-width:${pl.W}px" role="img" aria-label="circle">${s}</svg>`;
    const kind = R2 > 1e-12 ? 'a real circle' : Math.abs(R2) < 1e-12 ? 'a point circle (radius 0)' : 'not a real circle (r² < 0)';
    $('#cInfo').innerHTML = `<ol class="steps">${[a !== 1 ? `Divide by ${a}: x² + y² ${2 * g < 0 ? '−' : '+'} ${fr(Math.abs(2 * g))}x ${2 * f < 0 ? '−' : '+'} ${fr(Math.abs(2 * f))}y ${c < 0 ? '−' : '+'} ${fr(Math.abs(c))} = 0` : 'Coefficients of x², y² are 1 ✓', `2g = ${fr(2 * g)} ⇒ g = ${fr(g)}; 2f = ${fr(2 * f)} ⇒ f = ${fr(f)}; c = ${fr(c)}`, `Centre (−g, −f) = <b>(${fr(h)}, ${fr(k)})</b>`, `r² = g² + f² − c = ${fr(g * g)} + ${fr(f * f)} − ${c < 0 ? `(${fr(c)})` : fr(c)} = <b>${fr(R2)}</b> ⇒ ${kind}${R2 > 0 ? `, r = ${toFrac(Math.sqrt(R2), 100) && Math.abs(toFrac(Math.sqrt(R2), 100).n / toFrac(Math.sqrt(R2), 100).d - Math.sqrt(R2)) < 1e-9 ? fr(Math.sqrt(R2)) : '√(' + fr(R2) + ') ≈ ' + fmt(Math.sqrt(R2), 3)}` : ''}`, `Central form: ${sqTerm('x', h)} + ${sqTerm('y', k)} = ${fr(R2)}`, `Test point: S₁ = ${fr(S1)} ⇒ ${S1 > 1e-9 ? 'outside' : S1 < -1e-9 ? 'inside' : 'on the circle'}`].map((t, i, arr) => `<li class="${i === arr.length - 1 ? 'final' : ''}">${t}</li>`).join('')}</ol>`; };
  ['#ca', '#cD', '#cE', '#cF', '#cx', '#cy'].forEach(s => $(s).oninput = run);
  $$('[data-cpz]').forEach(b => b.onclick = () => { const [a, D, E, F_] = b.dataset.cpz.split(' '); $('#ca').value = a; $('#cD').value = D; $('#cE').value = E; $('#cF').value = F_; run(); });
  run();
};

RG.para = () => `
 <section class="panel"><h2>Parabola lab</h2>
  <p class="big-idea"><b>Big idea:</b> every point P on a parabola is <b>equally far</b> from the focus F and the directrix: PF = PM. The squared letter tells you the axis is the OTHER axis; the sign tells the direction; 4a = |coefficient| = length of the latus rectum.</p>
  <div class="ctrl"><label>Form <select id="pT"><option value="y+">y² = 4ax</option><option value="y-">y² = −4ax</option><option value="x+">x² = 4ay</option><option value="x-">x² = −4ay</option></select></label><label>a <input type="range" id="pA" min="0.5" max="4" step="0.25" value="1"><span class="val" id="pAv"></span></label><label>Move P <input type="range" id="pP" min="-4" max="4" step="0.1" value="3"><span class="val" id="pPv"></span></label></div>
  <div class="grid2"><div id="pSvg"></div><div id="pInfo"></div></div></section>
 <section class="panel"><h3>The four standard parabolas</h3>
  ${table(['Equation (a > 0)', 'Opens', 'Focus', 'Directrix', 'Axis', 'LR ends', 'LR length'], [['y² = 4ax', 'right', '(a, 0)', 'x = −a', 'y = 0', '(a, ±2a)', '4a'], ['y² = −4ax', 'left', '(−a, 0)', 'x = a', 'y = 0', '(−a, ±2a)', '4a'], ['x² = 4ay', 'up', '(0, a)', 'y = −a', 'x = 0', '(±2a, a)', '4a'], ['x² = −4ay', 'down', '(0, −a)', 'y = a', 'x = 0', '(±2a, −a)', '4a']], {txt:true})}
  <p class="trap"><b>Traps:</b> make the squared term's coefficient 1 first (3x² = 8y ⇒ x² = (8/3)y); a is HALF the focus–directrix distance; for x² = −7y, a = 7/4 and LR = 7.</p></section>`;
AG.para = () => {
  const run = () => { const t = $('#pT').value, a = +$('#pA').value, s = +$('#pP').value; $('#pAv').textContent = a; $('#pPv').textContent = s;
    const sg = t[1] === '+' ? 1 : -1, ys = t[0] === 'y', sp = Math.max(6, 4 * a + 2), pl = plane({xr:[-sp, sp], yr:[-sp, sp], lab:sp > 10 ? 4 : 2}), {X, Y} = pl;
    const pt = u => ys ? [sg * u * u / (4 * a), u] : [u, sg * u * u / (4 * a)], u = s * a, P = pt(u), Fp = ys ? [sg * a, 0] : [0, sg * a], M = ys ? [-sg * a, P[1]] : [P[0], -sg * a];
    let g = pl.g, d = ''; for (let i = 0; i <= 200; i++){ const q = pt(-sp * 1.5 + 3 * sp * i / 200); d += `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`; }
    g += `<defs><clipPath id="pc"><rect x="20" y="20" width="${pl.W - 40}" height="${pl.H - 40}"/></clipPath></defs><g clip-path="url(#pc)"><path d="${d}" fill="none" style="stroke:var(--accent);stroke-width:2.6"/>`;
    g += ys ? pl.lineAB(1, 0, sg * a, 'stroke:var(--a3);stroke-width:2;stroke-dasharray:6 4') : pl.lineAB(0, 1, sg * a, 'stroke:var(--a3);stroke-width:2;stroke-dasharray:6 4');
    const L1 = ys ? [sg * a, 2 * a] : [2 * a, sg * a], L2 = ys ? [sg * a, -2 * a] : [-2 * a, sg * a];
    g += `<line x1="${X(L1[0])}" y1="${Y(L1[1])}" x2="${X(L2[0])}" y2="${Y(L2[1])}" style="stroke:var(--a2);stroke-width:3"/>`;
    g += `<line x1="${X(P[0])}" y1="${Y(P[1])}" x2="${X(Fp[0])}" y2="${Y(Fp[1])}" style="stroke:var(--a1);stroke-width:2"/><line x1="${X(P[0])}" y1="${Y(P[1])}" x2="${X(M[0])}" y2="${Y(M[1])}" style="stroke:var(--a1);stroke-width:2;stroke-dasharray:3 3"/></g>`;
    g += `<circle cx="${X(Fp[0])}" cy="${Y(Fp[1])}" r="5" style="fill:var(--neg)"/><text x="${X(Fp[0]) + 6}" y="${Y(Fp[1]) + 14}" style="fill:var(--neg);font-weight:600">F</text><circle cx="${X(P[0])}" cy="${Y(P[1])}" r="5.5" style="fill:var(--a1)"/><text x="${X(P[0]) + 6}" y="${Y(P[1]) - 6}" style="fill:var(--a1);font-weight:600">P</text><circle cx="${X(M[0])}" cy="${Y(M[1])}" r="4" style="fill:var(--a3)"/><text x="${X(M[0]) + 6}" y="${Y(M[1]) - 6}" style="fill:var(--a3);font-weight:600">M</text>`;
    $('#pSvg').innerHTML = `<svg class="chart" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" style="max-width:${pl.W}px" role="img" aria-label="parabola">${g}</svg><p class="note"><span style="color:var(--a3)">- - directrix</span> · <span style="color:var(--a2)">━ latus rectum</span> · <span style="color:var(--neg)">● focus</span></p>`;
    const PF = Math.hypot(P[0] - Fp[0], P[1] - Fp[1]), PM = Math.hypot(P[0] - M[0], P[1] - M[1]), eq = ys ? `y² = ${sg < 0 ? '−' : ''}${fr(4 * a)}x` : `x² = ${sg < 0 ? '−' : ''}${fr(4 * a)}y`;
    $('#pInfo').innerHTML = `<div class="big-idea" style="font-size:18px"><b>${eq}</b></div>${table(['', ''], [['P', `(${fmt(P[0], 2)}, ${fmt(P[1], 2)})`], ['PF (to focus)', `<b>${fmt(PF, 3)}</b>`], ['PM (to directrix)', `<b>${fmt(PM, 3)}</b> ✓ equal`], ['Opens', ys ? (sg > 0 ? 'right' : 'left') : (sg > 0 ? 'upward' : 'downward')], ['Vertex', '(0, 0)'], ['Focus', ptS(...Fp)], ['Directrix', ys ? `x = ${fr(-sg * a)}` : `y = ${fr(-sg * a)}`], ['Axis', ys ? 'y = 0 (x-axis)' : 'x = 0 (y-axis)'], ['Latus rectum', `${ys ? 'x' : 'y'} = ${fr(sg * a)}, ends ${ptS(...L1)}, ${ptS(...L2)}, length ${fr(4 * a)}`]], {txt:true})}`; };
  ['#pT', '#pA', '#pP'].forEach(s => $(s).oninput = $(s).onchange = run); run();
};

RG.which = () => `<section class="panel"><h2>Which form? Which way?</h2><div class="actions"><button class="btn small sel" data-qd="form">Which line form?</button><button class="btn small" data-qd="par">Which way does it open?</button></div><div id="qw"></div></section>`;
AG.which = () => { $$('[data-qd]').forEach(b => b.onclick = () => { QD = b.dataset.qd; $$('[data-qd]').forEach(x => x.classList.toggle('sel', x === b)); qwStart(); }); qwStart(); };
function qwStart(){ QO = shuffle(TR15[QD].items.map((_, k) => k)); QI = 0; QS = {right:0, done:0, streak:0}; qwRender(); }
function qwRender(){
  const box = $('#qw'); if (!box) return; const D = TR15[QD];
  if (QI >= QO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${QS.right}/${QS.done}.</b></div><div class="actions"><button class="btn primary" id="qwAgain">Play again</button></div>`; $('#qwAgain').onclick = qwStart; return; }
  const [q] = D.items[QO[QI]];
  box.innerHTML = `<div class="actions"><span class="badge">${QI + 1} / ${D.items.length}</span><span class="badge ok">Correct: ${QS.right}</span><span class="badge big">Streak: ${QS.streak}</span></div><p style="font-size:19px">${q}</p><div class="actions">${D.opts.map((o, k) => `<button class="btn qwo" data-k="${k}">${o}</button>`).join('')}</div><div id="qwWhy"></div>`;
  $$('.qwo', box).forEach(b => b.onclick = () => { if ($('#qwWhy').innerHTML) return; const [, a, why] = D.items[QO[QI]], k = +b.dataset.k; QS.done++;
    if (k === a){ QS.right++; QS.streak++; b.classList.add('sel'); } else { QS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.qwo[data-k="${a}"]`, box).classList.add('sel'); }
    $('#qwWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${D.opts[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="qwNext">Next</button></div>`;
    $('#qwNext').onclick = () => { QI++; qwRender(); }; });
}

let EXF15 = 'all';
RG.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX15.length} questions from the CBSE book. Type equations in any equivalent form (e.g. <code>y = 2x + 1</code> or <code>2x − y + 1 = 0</code>), circles expanded or as (x − h)² + (y − k)² = r², points as (x, y).</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS15)].map(([k, v]) => `<button class="btn small ${EXF15 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS15).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX15.filter(e => EXF15 === 'all' || e.topic === EXF15).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS15[e.topic]}, e)))).join('')}</div>`;
AG.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF15 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx15(b.dataset.gen), {fresh:true})));
};
RG.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AG.quiz = () => quizStart();
RG.sheet = () => `
 <section class="panel"><h2>Formula sheet: Straight lines (Ch 15)</h2>
  ${table(['Given', 'Form', 'Equation'], [['∥ x-axis through (h, k)', 'horizontal', 'y = k'], ['∥ y-axis through (h, k)', 'vertical', 'x = h'], ['point + slope', 'point-slope', 'y − y₁ = m(x − x₁)'], ['two points', 'two-point', 'y − y₁ = [(y₂ − y₁)/(x₂ − x₁)](x − x₁)'], ['slope + y-intercept', 'slope-intercept', 'y = mx + c'], ['both intercepts', 'intercept', 'x/a + y/b = 1'], ['(final answer)', 'general', 'Ax + By + C = 0; m = −A/B, c = −C/B']], {txt:true})}
  <div class="formula"><span class="f">m = tan θ = (y₂ − y₁)/(x₂ − x₁)</span><span class="f">parallel: m₁ = m₂</span><span class="f">perpendicular: m₁m₂ = −1</span><span class="f">∥: Ax + By + k = 0 · ⊥: Bx − Ay + k = 0</span><span class="f">area = ½|x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|</span><span class="f">distance = |Ax₁ + By₁ + C|/√(A² + B²)</span></div></section>
 <section class="panel"><h2>Circles &amp; parabola (Ch 16)</h2>
  <div class="formula"><span class="f">x² + y² = r²</span><span class="f">(x − h)² + (y − k)² = r²</span><span class="f">(x − x₁)(x − x₂) + (y − y₁)(y − y₂) = 0</span><span class="f">x² + y² + 2gx + 2fy + c = 0: C(−g, −f), r = √(g² + f² − c)</span><span class="f">g² + f² − c &gt; 0 circle · = 0 point · &lt; 0 none</span><span class="f">S₁ &gt; 0 out · = 0 on · &lt; 0 in</span><span class="f">y² = ±4ax: F(±a, 0), x = ∓a</span><span class="f">x² = ±4ay: F(0, ±a), y = ∓a</span><span class="f">LR = 4a; ends (a, ±2a)</span></div></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Slope of a vertical line is undefined, not 0. Slope of Ax + By + C = 0 is −A/B (watch the sign).</li><li>Perpendicular: flip AND change sign. Intercept form needs "+" and RHS = 1.</li><li>Break-even: R = C, not R = 0.</li>
  <li>Circle centre is (−g, −f); divide by the x² coefficient first; c = −12 adds 12 to r².</li><li>Parabola: a is half the focus–directrix distance; directrix has the opposite sign of the focus.</li>
  <li>Book slips: Ex 5 (sign slip in the working; final answer right), Case 12(iii) is 4x − 3y − 5 = 0, CYP 3(i) centre is (−1, 2/3), CYP 5 circle is −7x, CYP 1(iii) is +2ax, Case 11(iv) common points are (6.8, ±7.33).</li></ul></section>`;

LAB.examples = EX15;
