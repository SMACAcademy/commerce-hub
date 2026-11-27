/* ================= Chapters 10–12 · Dispersion, Correlation, Regression ================= */
const SUM = a => a.reduce((s, x) => s + x, 0);
const f2 = (x, d = 2) => fmt(x, d);
const f4 = x => fmt(x, 4);
const XB = '<span style="text-decoration:overline">x</span>', YB = '<span style="text-decoration:overline">y</span>';
const SQ = s => `√(${s})`;
const pr = (x, d = 2) => x < 0 ? `(${fmt(x, d)})` : fmt(x, d);
const sortA = a => a.slice().sort((p, q) => p - q);
const posVal = (s, pos) => { const lo = Math.floor(pos), fr = pos - lo; if (lo < 1) return s[0]; if (lo >= s.length) return s[s.length - 1]; return s[lo - 1] + fr * (s[lo] - s[lo - 1]); };
const median = s => { const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
function ranksDesc(a){ const s = a.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]), r = Array(a.length); let i = 0;
  while (i < s.length){ let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; const avg = (i + 1 + j + 1) / 2; for (let k = i; k <= j; k++) r[s[k][1]] = avg; i = j + 1; } return r; }
const tieGroups = a => Object.values(a.reduce((m, v) => (m[v] = (m[v] || 0) + 1, m), {})).filter(c => c > 1);
const miniTable = (head, rows) => `<div class="tablewrap" style="margin:4px 0"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function bivar(X, Y, ax = 0, ay = 0){ const n = X.length, dx = X.map(x => x - ax), dy = Y.map(y => y - ay);
  return {n, dx, dy, Sx:SUM(dx), Sy:SUM(dy), Sxx:SUM(dx.map(v => v * v)), Syy:SUM(dy.map(v => v * v)), Sxy:SUM(dx.map((v, i) => v * dy[i])), mx:SUM(X) / n, my:SUM(Y) / n}; }

/* ---------- templates ---------- */
const T10 = {
  custom(o){ return o; },
  sdU({xs, ask = 'sd', unit = ''}){
    const n = xs.length, m = SUM(xs) / n, d = xs.map(x => x - m), d2 = d.map(v => v * v), S = SUM(d2), v = S / n, sd = Math.sqrt(v), ans = ask === 'var' ? v : sd;
    return {given:[`Data: ${xs.join(', ')}`, `n = ${n}`], find:ask === 'var' ? 'Variance σ²' : 'Standard deviation σ',
      steps:[`Mean ${XB} = ${F('Σx', 'n')} = ${F(f2(SUM(xs)), n)} = ${f2(m)}`, `Deviations x − ${XB}: ${d.map(v => f2(v)).join(', ')} (check: they add to 0)`, `Squares (x − ${XB})²: ${d2.map(v => f2(v)).join(', ')} ⇒ Σ(x − ${XB})² = ${f2(S)}`, `σ² = ${F(`Σ(x − ${XB})²`, 'n')} = ${F(f2(S), n)} = ${f2(v)}`].concat(ask === 'sd' ? [`σ = √${f2(v)} = ${f2(sd)}`] : []).concat([`Answer: <b>${ask === 'var' ? 'σ² = ' + f2(v) : 'σ = ' + f2(sd)}${unit}</b>`]),
      ans, ansText:f2(ans), tol:0.004};
  },
  mdU({xs, about}){
    const n = xs.length, s = sortA(xs), c = about === 'mean' ? SUM(xs) / n : median(s), ad = xs.map(x => Math.abs(x - c)), md = SUM(ad) / n;
    return {given:[`Data: ${xs.join(', ')}`], find:`Mean deviation about the ${about}`,
      steps:[about === 'mean' ? `Mean = ${F(SUM(xs), n)} = ${f2(c)}` : `Arrange: ${s.join(', ')}; n = ${n} ⇒ median = ${n % 2 ? `${(n + 1) / 2}th value` : `average of ${n / 2}th and ${n / 2 + 1}th values`} = ${f2(c)}`, `Absolute deviations |x − ${f2(c)}|: ${ad.map(v => f2(v)).join(', ')} ⇒ sum = ${f2(SUM(ad))}`, `MD = ${F(`Σ|x − ${about === 'mean' ? XB : 'M'}|`, 'n')} = ${F(f2(SUM(ad)), n)}`, `Answer: <b>${f2(md)}</b>`],
      ans:md, ansText:f2(md), tol:0.004};
  },
  qdU({xs}){
    const n = xs.length, s = sortA(xs), p1 = (n + 1) / 4, p3 = 3 * (n + 1) / 4, q1 = posVal(s, p1), q3 = posVal(s, p3), qd = (q3 - q1) / 2;
    const ip = (p, q) => Number.isInteger(p) ? `${p}th value = ${f2(q)}` : `${f2(p)}th value = ${s[Math.floor(p) - 1]} + ${f2(p - Math.floor(p))} × (${s[Math.floor(p)]} − ${s[Math.floor(p) - 1]}) = ${f2(q)}`;
    return {given:[`Data: ${xs.join(', ')}`], find:'Quartile deviation and its coefficient',
      steps:[`Arrange in ascending order: ${s.join(', ')} (n = ${n})`, `Q₁ = ${F('n + 1', 4)}th = ${ip(p1, q1)}`, `Q₃ = ${F('3(n + 1)', 4)}th = ${ip(p3, q3)}`, `QD = ${F('Q₃ − Q₁', 2)} = ${F(f2(q3 - q1), 2)} = ${f2(qd)}; coefficient = ${F('Q₃ − Q₁', 'Q₃ + Q₁')} = ${f2((q3 - q1) / (q3 + q1), 3)}`, `Answer: <b>QD = ${f2(qd, 3)}</b>`],
      ans:qd, ansText:f2(qd, 3), tol:0.003};
  },
  sdG({mids, f, a, h, cls}){
    const N = SUM(f), y = mids.map(x => (x - a) / h), fy = y.map((v, i) => v * f[i]), fy2 = y.map((v, i) => v * v * f[i]), S1 = SUM(fy), S2 = SUM(fy2), sd = h / N * Math.sqrt(N * S2 - S1 * S1), mean = a + h * S1 / N;
    return {given:[`Classes ${cls || mids.join(', ')}`, `f: ${f.join(', ')}`, `N = ${N}`], find:'Standard deviation (step-deviation method)',
      steps:[`Mid-points x: ${mids.join(', ')}. Take assumed mean a = ${a}, h = ${h}: y = (x − ${a})/${h}`, miniTable(['x', 'f', 'y', 'fy', 'fy²'], mids.map((x, i) => [x, f[i], y[i], fy[i], fy2[i]]).concat([['Total', N, '', S1, S2]])), `σ = ${F('h', 'N')}√[NΣfy² − (Σfy)²] = ${F(h, N)}√[${N} × ${S2} − ${pr(S1, 0)}²] = ${F(h, N)}√${f2(N * S2 - S1 * S1)}`, `Mean (bonus) = a + h·Σfy/N = ${f2(mean)}`, `Answer: <b>σ = ${f2(sd)}</b>`],
      ans:sd, ansText:f2(sd), tol:0.004};
  },
  pear({X, Y, method = 'actual', ax = 0, ay = 0}){
    const B = method === 'actual' ? bivar(X, Y) : method === 'direct' ? bivar(X, Y, SUM(X) / X.length, SUM(Y) / Y.length) : bivar(X, Y, ax, ay), n = B.n;
    const num = method === 'direct' ? B.Sxy : n * B.Sxy - B.Sx * B.Sy, d1 = method === 'direct' ? B.Sxx : n * B.Sxx - B.Sx * B.Sx, d2 = method === 'direct' ? B.Syy : n * B.Syy - B.Sy * B.Sy, r = num / Math.sqrt(d1 * d2);
    const lab = method === 'actual' ? ['X', 'Y'] : method === 'direct' ? ['x = X − ' + XB, 'y = Y − ' + YB] : [`dx = X − ${ax}`, `dy = Y − ${ay}`];
    const rows = X.map((x, i) => [x, Y[i], B.dx[i], B.dy[i], B.dx[i] * B.dx[i], B.dy[i] * B.dy[i], B.dx[i] * B.dy[i]]);
    const head = method === 'actual' ? ['X', 'Y', 'X²', 'Y²', 'XY'] : ['X', 'Y', lab[0], lab[1], lab[0].split(' ')[0] + '²', lab[1].split(' ')[0] + '²', lab[0].split(' ')[0] + lab[1].split(' ')[0]];
    const tbl = method === 'actual' ? miniTable(head, rows.map(r => [r[0], r[1], r[4], r[5], r[6]]).concat([[f2(B.Sx), f2(B.Sy), f2(B.Sxx), f2(B.Syy), f2(B.Sxy)].map(v => `<b>${v}</b>`)])) : miniTable(head, rows.map(r => r.map(v => f2(v))).concat([['Σ', '', f2(B.Sx), f2(B.Sy), f2(B.Sxx), f2(B.Syy), f2(B.Sxy)].map(v => `<b>${v}</b>`)]));
    const why = method === 'direct' ? `Means ${XB} = ${f2(B.mx)}, ${YB} = ${f2(B.my)} are whole numbers ⇒ direct method.` : method === 'actual' ? 'Small numbers ⇒ actual-value formula.' : `Large values ⇒ assumed means a<sub>x</sub> = ${ax}, a<sub>y</sub> = ${ay}.`;
    const fml = method === 'direct' ? `r = ${F('Σxy', '√(Σx² · Σy²)')} = ${F(f2(B.Sxy), `√(${f2(B.Sxx)} × ${f2(B.Syy)})`)}` : `r = ${F('nΣXY − ΣXΣY', '√(nΣX² − (ΣX)²) · √(nΣY² − (ΣY)²)')}`.replace(/X/g, method === 'assumed' ? 'd<sub>x</sub>' : 'X').replace(/Y/g, method === 'assumed' ? 'd<sub>y</sub>' : 'Y');
    const sub = method === 'direct' ? `= ${F(f2(B.Sxy), f2(Math.sqrt(d1 * d2)))}` : `= ${F(`${n}(${f2(B.Sxy)}) − ${pr(B.Sx)}(${f2(B.Sy)})`, `√(${n}(${f2(B.Sxx)}) − ${pr(B.Sx)}²) · √(${n}(${f2(B.Syy)}) − ${pr(B.Sy)}²)`)} = ${F(f2(num), `√${f2(d1)} · √${f2(d2)}`)}`;
    const deg = Math.abs(r) > 0.9 ? 'very high' : Math.abs(r) > 0.75 ? 'high' : Math.abs(r) > 0.5 ? 'moderate' : Math.abs(r) > 0.25 ? 'low' : 'very low';
    return {given:[`X: ${X.join(', ')}`, `Y: ${Y.join(', ')}`], find:"Karl Pearson's r",
      steps:[why, tbl, fml, sub, `Answer: <b>r = ${f4(r).replace(/(\.\d{3})\d$/, '$1')}</b>: ${deg} ${r >= 0 ? 'positive' : 'negative'} correlation`],
      ans:r, ansText:fmt(r, 3), tol:0.006};
  },
  spear({X, Y, labX = 'X', labY = 'Y'}){
    const n = X.length, Rx = ranksDesc(X), Ry = ranksDesc(Y), d = Rx.map((v, i) => v - Ry[i]), D2 = SUM(d.map(v => v * v)), tg = tieGroups(X).concat(tieGroups(Y)), CF = SUM(tg.map(m => (m * m * m - m) / 12)), rs = 1 - 6 * (D2 + CF) / (n * (n * n - 1));
    return {given:[`${labX}: ${X.join(', ')}`, `${labY}: ${Y.join(', ')}`], find:"Spearman's rank correlation",
      steps:[`Rank both in descending order (largest = 1). ${tg.length ? 'Tied values get the average of the ranks they would occupy.' : 'No ties.'}`, miniTable([labX, labY, 'R₁', 'R₂', 'd', 'd²'], X.map((x, i) => [x, Y[i], f2(Rx[i]), f2(Ry[i]), f2(d[i]), f2(d[i] * d[i])]).concat([['', '', '', '', `<b>${f2(SUM(d))}</b>`, `<b>${f2(D2)}</b>`]])),
        tg.length ? `Ties: ${tg.map(m => `m = ${m} → ${F(`${m}(${m}² − 1)`, 12)} = ${f2((m * m * m - m) / 12)}`).join('; ')} ⇒ correction = ${f2(CF)}` : 'No correction factor needed.',
        `r<sub>s</sub> = 1 − ${F(`6[Σd²${tg.length ? ' + CF' : ''}]`, 'n(n² − 1)')} = 1 − ${F(`6 × ${f2(D2 + CF)}`, `${n}(${n * n} − 1)`)} = 1 − ${F(f2(6 * (D2 + CF)), n * (n * n - 1))}`, `Answer: <b>r<sub>s</sub> = ${fmt(rs, 3)}</b>`],
      ans:rs, ansText:fmt(rs, 3), tol:0.006};
  },
  regData({X, Y, ask = 'byx', method = 'actual', ax = 0, ay = 0, est}){
    const B = bivar(X, Y, method === 'actual' ? 0 : ax, method === 'actual' ? 0 : ay), n = B.n, num = n * B.Sxy - B.Sx * B.Sy, dx = n * B.Sxx - B.Sx * B.Sx, dy = n * B.Syy - B.Sy * B.Sy;
    const byx = num / dx, bxy = num / dy, b = ask === 'bxy' || (est && est.y != null) ? bxy : byx, isYX = b === byx && !(est && est.y != null);
    const D = method === 'actual' ? ['X', 'Y'] : ['d<sub>x</sub>', 'd<sub>y</sub>'];
    const st = [method === 'actual' ? 'Use actual values.' : `Assumed means a<sub>x</sub> = ${ax}, a<sub>y</sub> = ${ay}: d<sub>x</sub> = X − ${ax}, d<sub>y</sub> = Y − ${ay}.`,
      `Totals: n = ${n}, Σ${D[0]} = ${f2(B.Sx)}, Σ${D[1]} = ${f2(B.Sy)}, Σ${D[0]}² = ${f2(B.Sxx)}, Σ${D[1]}² = ${f2(B.Syy)}, Σ${D[0]}${D[1]} = ${f2(B.Sxy)}`,
      isYX ? `b<sub>yx</sub> = ${F(`nΣ${D[0]}${D[1]} − Σ${D[0]}Σ${D[1]}`, `nΣ${D[0]}² − (Σ${D[0]})²`)} = ${F(`${n}(${f2(B.Sxy)}) − ${pr(B.Sx)}(${pr(B.Sy)})`, `${n}(${f2(B.Sxx)}) − ${pr(B.Sx)}²`)} = ${F(f2(num), f2(dx))} = ${f4(byx)}` : `b<sub>xy</sub> = ${F(`nΣ${D[0]}${D[1]} − Σ${D[0]}Σ${D[1]}`, `nΣ${D[1]}² − (Σ${D[1]})²`)} = ${F(`${n}(${f2(B.Sxy)}) − ${pr(B.Sx)}(${pr(B.Sy)})`, `${n}(${f2(B.Syy)}) − ${pr(B.Sy)}²`)} = ${F(f2(num), f2(dy))} = ${f4(bxy)}`];
    let ans = b, at = f4(b);
    if (est){ const mx = B.mx, my = B.my;
      if (est.x != null){ const y = my + byx * (est.x - mx); st.push(`Means: ${XB} = ${f2(mx)}, ${YB} = ${f2(my)}. Y on X: Y − ${f2(my)} = ${f4(byx)}(X − ${f2(mx)})`, `X = ${est.x}: Y = ${f2(my)} + ${f4(byx)} × ${pr(est.x - mx)} = ${f2(y)}`); ans = y; at = f2(y); }
      else { const x = mx + bxy * (est.y - my); st.push(`To estimate X use X on Y. Means: ${XB} = ${f2(mx)}, ${YB} = ${f2(my)}. X − ${f2(mx)} = ${f4(bxy)}(Y − ${f2(my)})`, `Y = ${est.y}: X = ${f2(mx)} + ${f4(bxy)} × ${pr(est.y - my)} = ${f2(x)}`); ans = x; at = f2(x); } }
    st.push(`Answer: <b>${at}${est && est.unit ? ' ' + est.unit : ''}</b>${!est ? ` (${b > 0 ? 'direct' : 'inverse'} relation; ${Math.abs(b) < 1 ? 'less' : 'more'} than one unit change per unit change)` : ''}`);
    return {given:[`X: ${X.join(', ')}`, `Y: ${Y.join(', ')}`], find:est ? 'the estimate' : (isYX ? 'b<sub>yx</sub>' : 'b<sub>xy</sub>'), steps:st, ans, ansText:at, tol:0.006};
  },
  regSig({mx, my, sx, sy, r, given, val, vx, vy, labX = 'X', labY = 'Y', unit = ''}){
    const SX = sx != null ? sx : Math.sqrt(vx), SY = sy != null ? sy : Math.sqrt(vy), byx = r * SY / SX, bxy = r * SX / SY;
    const st = [vx != null ? `Variances given ⇒ σ<sub>x</sub> = √${vx} = ${f2(SX)}, σ<sub>y</sub> = √${vy} = ${f2(SY)}` : `σ<sub>x</sub> = ${SX}, σ<sub>y</sub> = ${SY}, r = ${r}`];
    let ans;
    if (given === 'x'){ ans = my + byx * (val - mx); st.push(`To estimate ${labY} (from ${labX}) use the line ${labY} on ${labX}: b<sub>yx</sub> = r${F('σ<sub>y</sub>', 'σ<sub>x</sub>')} = ${r} × ${F(f2(SY), f2(SX))} = ${f4(byx)}`, `${labY} − ${my} = ${f4(byx)}(${labX} − ${mx})`, `${labX} = ${val}: ${labY} = ${my} + ${f4(byx)} × ${pr(val - mx)} = ${f2(ans)}`); }
    else { ans = mx + bxy * (val - my); st.push(`To estimate ${labX} (from ${labY}) use the line ${labX} on ${labY}: b<sub>xy</sub> = r${F('σ<sub>x</sub>', 'σ<sub>y</sub>')} = ${r} × ${F(f2(SX), f2(SY))} = ${f4(bxy)}`, `${labX} − ${mx} = ${f4(bxy)}(${labY} − ${my})`, `${labY} = ${val}: ${labX} = ${mx} + ${f4(bxy)} × ${pr(val - my)} = ${f2(ans)}`); }
    st.push(`Answer: <b>${f2(ans)}${unit}</b>`);
    return {given:[`${labX}: mean ${mx}, ${sx != null ? 'σ ' + sx : 'variance ' + vx}`, `${labY}: mean ${my}, ${sy != null ? 'σ ' + sy : 'variance ' + vy}`, `r = ${r}`], find:`${given === 'x' ? labY : labX} when ${given === 'x' ? labX : labY} = ${val}`, steps:st, ans, ansText:f2(ans) + unit, tol:0.004};
  },
  lines({L1, L2, ask = 'r', varx}){
    // line: [a, b, c] meaning a x + b y = c
    const [a1, b1, c1] = L1, [a2, b2, c2] = L2, det = a1 * b2 - a2 * b1, mx = (c1 * b2 - c2 * b1) / det, my = (a1 * c2 - a2 * c1) / det;
    const show = ([a, b, c]) => `${a === 1 ? '' : a === -1 ? '−' : fr(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : fr(Math.abs(b))}y = ${fr(c)}`;
    let byx = -a1 / b1, bxy = -b2 / a2, yOnX = 1;
    const st = [`Lines: (1) ${show(L1)}, (2) ${show(L2)}`, `Means: both lines pass through (${XB}, ${YB}). Solving: ${XB} = ${fr(mx)}, ${YB} = ${fr(my)}`];
    const tryTxt = `Assume (1) is y on x: y = … ${byx < 0 ? '−' : '+'} ${fr(Math.abs(byx))}x ⇒ b<sub>yx</sub> = ${fr(byx)}; (2) is x on y: x = … ${bxy < 0 ? '−' : '+'} ${fr(Math.abs(bxy))}y ⇒ b<sub>xy</sub> = ${fr(bxy)}. Product = ${fr(byx * bxy)}`;
    if (byx * bxy > 1 + 1e-9){ st.push(tryTxt + ' > 1 ✗, so swap.'); byx = -a2 / b2; bxy = -b1 / a1; yOnX = 2; st.push(`So (2) is y on x: b<sub>yx</sub> = ${fr(byx)}; (1) is x on y: b<sub>xy</sub> = ${fr(bxy)}. Product = ${fr(byx * bxy)} ≤ 1 ✓`); }
    else st.push(tryTxt + ' ≤ 1 ✓ (assumption correct)');
    const r = Math.sign(byx) * Math.sqrt(byx * bxy);
    st.push(`r = ${byx < 0 ? '−' : '+'}√(b<sub>yx</sub> · b<sub>xy</sub>) = ${byx < 0 ? '−' : ''}√${fr(byx * bxy)} = ${f4(r)} (same sign as the b's)`);
    let ans = r, at = f4(r), find = 'r';
    if (ask === 'mx'){ ans = mx; at = fr(mx); find = XB; } if (ask === 'my'){ ans = my; at = fr(my); find = YB; }
    if (ask === 'sy'){ const sx = Math.sqrt(varx), sy = byx * sx / r; st.push(`σ<sub>x</sub> = √${varx} = ${f2(sx)}; b<sub>yx</sub> = r σ<sub>y</sub>/σ<sub>x</sub> ⇒ ${fr(byx)} = ${f4(r)} × σ<sub>y</sub>/${f2(sx)} ⇒ σ<sub>y</sub> = ${f2(sy)}`); ans = sy; at = f2(sy); find = 'σ<sub>y</sub>'; }
    st.push(`Answer: <b>${ask === 'r' ? 'r = ' : ''}${at}</b>${ask === 'r' ? ` (y on x is line (${yOnX}))` : ''}`);
    return {given:[show(L1), show(L2)].concat(varx ? [`Var(x) = ${varx}`] : []), find, steps:st, ans, ansText:at, tol:0.004};
  },
};

/* ---------- examples ---------- */
const EX10 = [
 {id:'s1', topic:'disp', src:'Self-check', q:'Find the range and the coefficient of range of 12, 7, 25, 18, 3. Enter the coefficient.', tpl:T10.custom, p:{given:['12, 7, 25, 18, 3'], find:'coefficient of range', ans:22 / 28, ansText:'0.786', tol:0.004, steps:['Max = 25, Min = 3', 'Range = 25 − 3 = 22', `Coefficient = ${F('Max − Min', 'Max + Min')} = ${F(22, 28)}`, 'Answer: <b>range 22; coefficient 0.786</b>']}},
 {id:'s2', topic:'disp', src:'Book Ex 3', q:'Find the quartile deviation of 15, 20, 22, 28, 35, 27, 44, 48, 50, 55, 60.', tpl:T10.qdU, p:{xs:[15, 20, 22, 28, 35, 27, 44, 48, 50, 55, 60]}},
 {id:'s3', topic:'disp', src:'Book', q:'Find the quartile deviation of 10, 12, 15, 18, 20, 24, 30, 35 (positions are not whole numbers).', tpl:T10.qdU, p:{xs:[10, 12, 15, 18, 20, 24, 30, 35]}},
 {id:'s4', topic:'disp', src:'Book', q:'Marks of 7 students: 20, 28, 40, 12, 30, 15, 50. Find the quartile deviation.', tpl:T10.qdU, p:{xs:[20, 28, 40, 12, 30, 15, 50]}},
 {id:'s5', topic:'disp', src:'Book Ex 4', q:'Grouped data, N = 60: Q₁ lies in class 45–49 (l = 44.5, cf = 9, f = 7) and Q₃ in 65–69 (l = 64.5, cf = 44, f = 7), h = 5. Find QD.', tpl:T10.custom, p:{given:['N = 60, h = 5'], find:'QD', ans:(64.5 + 5 / 7 - 44.5 - 30 / 7) / 2, ansText:'8.21', tol:0.004, steps:['Q₁ position = N/4 = 15th; Q₃ position = 3N/4 = 45th (continuous series: use N, not N + 1)', `Q₁ = 44.5 + ${F('15 − 9', 7)} × 5 = 44.5 + 4.29 = 48.79`, `Q₃ = 64.5 + ${F('45 − 44', 7)} × 5 = 64.5 + 0.71 = 65.21`, 'QD = (65.21 − 48.79)/2 = 8.21 (the book prints divisor 6 in one line; f = 7 is correct)', 'Answer: <b>8.21</b>']}},
 {id:'s6', topic:'disp', src:'Book', q:'Find the mean deviation about the mean of 4, 3, 2, 5, 7, 6, 8.', tpl:T10.mdU, p:{xs:[4, 3, 2, 5, 7, 6, 8], about:'mean'}},
 {id:'s7', topic:'disp', src:'Book MCQ', q:'Find the mean deviation about the median of 4, 8, 11, 16, 18.', tpl:T10.mdU, p:{xs:[4, 8, 11, 16, 18], about:'median'}},
 {id:'s8', topic:'disp', src:'Book', q:'Quiz grades 5, 10, 15, 20, 25 obtained by 7, 4, 6, 3, 5 students. Find the mean deviation about the mean.', tpl:T10.custom, p:{given:['x: 5, 10, 15, 20, 25', 'f: 7, 4, 6, 3, 5'], find:'MD about mean', ans:6.32, ansText:'6.32', steps:['Σf = 25, Σfx = 35 + 40 + 90 + 60 + 125 = 350 ⇒ mean = 14', '|x − 14| = 9, 4, 1, 6, 11', 'f|x − 14| = 63, 16, 6, 18, 55 ⇒ Σ = 158', 'MD = 158/25', 'Answer: <b>6.32</b>']}},
 {id:'s9', topic:'disp', src:'Book Ex 8', q:'Classes 10–20, …, 70–80 with f = 2, 3, 8, 14, 8, 3, 2. Find the mean deviation about the mean.', tpl:T10.custom, p:{given:['N = 40'], find:'MD about mean', ans:10, ansText:'10', steps:['Mid-points 15, 25, …, 75; Σfx = 1800 ⇒ mean = 1800/40 = 45', '|x − 45| = 30, 20, 10, 0, 10, 20, 30', 'f|x − 45| = 60, 60, 80, 0, 80, 60, 60 ⇒ Σ = 400', 'MD = 400/40', 'Answer: <b>10</b>']}},
 {id:'s10', topic:'disp', src:'Book', q:'Classes 20–30, 30–40, 40–60, 60–80, 80–90 with f = 5, 10, 20, 9, 6. Find the mean deviation about the median.', tpl:T10.custom, p:{given:['unequal classes, N = 50'], find:'MD about median', ans:13.3, ansText:'13.3', steps:['cf: 5, 15, 35, 44, 50; N/2 = 25 ⇒ median class 40–60 (l = 40, cf = 15, f = 20, h = 20)', 'M = 40 + (25 − 15)/20 × 20 = 50', 'Mid-points 25, 35, 50, 70, 85 ⇒ |x − 50| = 25, 15, 0, 20, 35', 'f|x − 50| = 125, 150, 0, 180, 210 ⇒ Σ = 665; MD = 665/50', 'Answer: <b>13.3</b>']}},
 {id:'s11', topic:'disp', src:'Book', q:'Find the variance of 10, 60, 50, 30, 40, 20.', tpl:T10.sdU, p:{xs:[10, 60, 50, 30, 40, 20], ask:'var'}},
 {id:'s12', topic:'disp', src:'Book', q:'Find the standard deviation of 9, 3, 8, 8, 9, 8, 9, 18.', tpl:T10.sdU, p:{xs:[9, 3, 8, 8, 9, 8, 9, 18]}},
 {id:'s13', topic:'disp', src:'CYP 10.1', q:'Find the standard deviation of 40, 38, 42, 60, 72, 54.', tpl:T10.sdU, p:{xs:[40, 38, 42, 60, 72, 54]}},
 {id:'s14', topic:'disp', src:'Book', q:'The variance of 15 observations is 18. Each observation is multiplied by 3. Find the new variance.', tpl:T10.custom, p:{given:['σ² = 18', 'each x × 3'], find:'new variance', ans:162, ansText:'162', steps:['Multiplying by k multiplies SD by |k| and variance by k²', 'New variance = 3² × 18', 'Answer: <b>162</b> (adding a constant would change nothing)']}},
 {id:'s15', topic:'disp', src:'Self-check', q:'σ = 12. Every value is divided by −3. Find the new σ.', tpl:T10.custom, p:{given:['σ = 12', 'each x ÷ (−3)'], find:'new σ', ans:4, ansText:'4', steps:['Dividing by k divides SD by |k|', '12/|−3| = 4', 'Answer: <b>4</b> (SD is never negative)']}},
 {id:'s16', topic:'disp', src:'Book', q:'x = 0, 1, …, 9 days with f = 1, 1, 2, 3, 6, 5, 4, 3, 3, 2. Find the SD.', tpl:T10.custom, p:{given:['N = 30'], find:'σ', ans:Math.sqrt(152 / 30), ansText:'2.25', tol:0.004, steps:['Σfx = 150 ⇒ mean = 5', 'f(x − 5)²: 25, 16, 18, 12, 6, 0, 4, 12, 27, 32 ⇒ Σ = 152', 'σ = √(152/30) = √5.07', 'Answer: <b>2.25</b>']}},
 {id:'s17', topic:'disp', src:'Book', q:'Heights (inches) of 100 students: 60–62, 63–65, 66–68, 69–71, 72–74 with f = 5, 18, 42, 27, 8. Find the SD.', tpl:T10.sdG, p:{mids:[61, 64, 67, 70, 73], f:[5, 18, 42, 27, 8], a:67, h:3, cls:'60–62 … 72–74'}},
 {id:'s18', topic:'disp', src:'Book', q:'Marks of 50 students: 0–10, 10–20, 20–30, 30–40, 40–50 with f = 5, 8, 15, 16, 6. Find the SD.', tpl:T10.sdG, p:{mids:[5, 15, 25, 35, 45], f:[5, 8, 15, 16, 6], a:25, h:10, cls:'0–10 … 40–50'}},
 {id:'s19', topic:'disp', src:'Practice 16', q:'Cumulative table: marks below 10, 20, …, 80 → 12, 30, 65, 107, 157, 202, 222, 230 students. Find the SD. (Trap: convert to class frequencies first!)', tpl:T10.sdG, p:{mids:[5, 15, 25, 35, 45, 55, 65, 75], f:[12, 18, 35, 42, 50, 45, 20, 8], a:35, h:10, cls:'0–10 … 70–80 (f = differences of the cumulative numbers)'}},
 {id:'s20', topic:'disp', src:'Book', q:'n = 50, mean 25, SD 10. A score of 50 was recorded as 5. Find the correct SD.', tpl:T10.custom, p:{given:['n = 50, x̄ = 25, σ = 10', 'wrong 5, correct 50'], find:'correct σ', ans:Math.sqrt(38725 / 50 - 25.9 * 25.9), ansText:'10.18', tol:0.004, steps:['Wrong Σx = 50 × 25 = 1250 ⇒ correct Σx = 1250 − 5 + 50 = 1295 ⇒ mean = 25.9', 'Wrong Σx² = n(σ² + x̄²) = 50(100 + 625) = 36250', 'Correct Σx² = 36250 − 5² + 50² = 38725', 'σ = √(38725/50 − 25.9²) = √(774.5 − 670.81) = √103.69', 'Answer: <b>10.18</b>']}},
 {id:'s21', topic:'disp', src:'Book', q:'Find the variance of the first 10 natural numbers.', tpl:T10.custom, p:{given:['1, 2, …, 10'], find:'σ²', ans:8.25, ansText:'8.25', steps:['Mean = (n + 1)/2', 'σ² = Σx²/n − x̄² = (n + 1)(2n + 1)/6 − (n + 1)²/4 = (n² − 1)/12', 'n = 10: 99/12', 'Answer: <b>8.25</b>']}},
 {id:'s22', topic:'disp', src:'Extension', q:'Batsman A: mean 50, σ 15. Batsman B: mean 40, σ 8. Find the CV of A (%). Who is more consistent?', tpl:T10.custom, p:{given:['A: 50, 15', 'B: 40, 8'], find:'CV of A', ans:30, ansText:'30%', steps:['CV = σ/x̄ × 100', 'A: 15/50 × 100 = 30%; B: 8/40 × 100 = 20%', 'Lower CV ⇒ more consistent ⇒ B', 'Answer: <b>30%</b> (B is more consistent)']}},
 {id:'t1', topic:'pr', src:'Book', q:'You scored 12; the class scores are 20, 10, 18, 15, 6, 8, 2, 3, 5, 17, 19, 20 and yours (N = 13). Find your percentile rank.', tpl:T10.custom, p:{given:['N = 13'], find:'PR of 12', ans:50, ansText:'50', steps:['Descending: 20, 20, 19, 18, 17, 15, 12 … ⇒ 12 is 7th from the top: R = 7', `PR = 100 − ${F('100R − 50', 'N')} = 100 − ${F(650, 13)} = 100 − 50`, 'Answer: <b>50</b>: you did better than 50% of the class']}},
 {id:'t2', topic:'pr', src:'Book MCQ', q:'Scores: 14, 28, 22, 18, 20, 25, 32, 30, 26, 21. Find the percentile rank of 25.', tpl:T10.custom, p:{given:['N = 10'], find:'PR of 25', ans:55, ansText:'55', steps:['Descending: 32, 30, 28, 26, 25 ⇒ R = 5', 'PR = 100 − (500 − 50)/10 = 100 − 45', 'Check: B = 5 below, E = 1 ⇒ (5 + 0.5)/10 × 100 = 55 ✓', 'Answer: <b>55</b>']}},
 {id:'t3', topic:'pr', src:'Book', q:'20 marks: 35, 50, 62, 47, 78, 88, 49, 30, 95, 80, 65, 72, 67, 70, 65, 60, 68, 65, 55, 59. Find the PR of 65 (it occurs three times).', tpl:T10.custom, p:{given:['N = 20'], find:'PR of 65', ans:52.5, ansText:'52.5', steps:['With ties use PR = (B + ½E)/N × 100', 'Below 65: 30, 35, 47, 49, 50, 55, 59, 60, 62 ⇒ B = 9; equal: E = 3', '(9 + 1.5)/20 × 100', 'Answer: <b>52.5</b>']}},
 {id:'t4', topic:'pr', src:'Book Ex 16', q:'Grouped: 66 lies in class 63–67 (l = 62.5, cf before = 19, f = 7, h = 5), N = 59. Find the percentile rank of 66.', tpl:T10.custom, p:{given:['l = 62.5, cf = 19, f = 7, h = 5, N = 59'], find:'PR of 66', ans:100 / 59 * (19 + 3.5 / 5 * 7), ansText:'40.51', tol:0.003, steps:['x = 66 − 62.5 = 3.5 points above the lower boundary', `PR = ${F(100, 'N')}(cf + ${F('x', 'h')} × f) = ${F(100, 59)}(19 + ${F(3.5, 5)} × 7)`, '= (100/59)(19 + 4.9) = (100/59)(23.9)', 'Answer: <b>40.51</b>']}},
 {id:'t5', topic:'pr', src:'Self-check', q:'In a class of 40 a student is 10th from the top. Find the percentile rank.', tpl:T10.custom, p:{given:['N = 40, R = 10'], find:'PR', ans:76.25, ansText:'76.25', steps:['PR = 100 − (100R − 50)/N', '= 100 − (1000 − 50)/40 = 100 − 23.75', 'Answer: <b>76.25</b>']}},
 {id:'c1', topic:'corr', src:'Book Ex 2', q:'Test 1 (X): 1, 3, 4, 6, 8, 9, 11, 14; Test 2 (Y): 1, 2, 4, 4, 5, 7, 8, 9. Find Karl Pearson\'s r (direct method).', tpl:T10.pear, p:{X:[1, 3, 4, 6, 8, 9, 11, 14], Y:[1, 2, 4, 4, 5, 7, 8, 9], method:'direct'}},
 {id:'c2', topic:'corr', src:'Book Ex 3', q:'X: 2, 3, 5, 5, 8, 6; Y: 9, 8, 8, 6, 5, 3. Find r (actual values).', tpl:T10.pear, p:{X:[2, 3, 5, 5, 8, 6], Y:[9, 8, 8, 6, 5, 3], method:'actual'}},
 {id:'c3', topic:'corr', src:'Book Ex 4', q:'Salary X (₹\'000): 60, 55, 62, 62, 64, 56, 54, 70; sales Y: 31, 28, 26, 30, 35, 24, 24, 28. Find r with a_x = 60, a_y = 30.', tpl:T10.pear, p:{X:[60, 55, 62, 62, 64, 56, 54, 70], Y:[31, 28, 26, 30, 35, 24, 24, 28], method:'assumed', ax:60, ay:30}},
 {id:'c4', topic:'corr', src:'Book Ex 5', q:'Fathers X: 62, 68, 72, 70, 80, 90, 100, 110; sons Y: 45, 75, 40, 45, 64, 70, 82, 84. Find r (a_x = 80, a_y = 70).', tpl:T10.pear, p:{X:[62, 68, 72, 70, 80, 90, 100, 110], Y:[45, 75, 40, 45, 64, 70, 82, 84], method:'assumed', ax:80, ay:70}},
 {id:'c5', topic:'corr', src:'CYP 11.1', q:'Σ(X − X̄)(Y − Ȳ) = 122, Σ(X − X̄)² = 136, Σ(Y − Ȳ)² = 138, n = 15. Find r.', tpl:T10.custom, p:{given:['Σxy = 122, Σx² = 136, Σy² = 138'], find:'r', ans:122 / Math.sqrt(136 * 138), ansText:'0.89', tol:0.005, steps:['Deviations from actual means ⇒ r = Σxy/√(Σx² · Σy²) (n is not needed!)', '= 122/√(136 × 138) = 122/√18768 = 122/137.0', 'Answer: <b>0.89</b>']}},
 {id:'c6', topic:'corr', src:'CYP 11.1', q:'n = 25, ΣX = 125, ΣY = 100, ΣX² = 650, ΣY² = 464, ΣXY = 508. Find r.', tpl:T10.custom, p:{given:['totals only'], find:'r', ans:0.2, ansText:'0.2', steps:['Only totals ⇒ actual-value formula', 'Numerator: 25(508) − 125(100) = 12700 − 12500 = 200', 'Denominator: √(25 × 650 − 125²) · √(25 × 464 − 100²) = √625 · √1600 = 25 × 40 = 1000', 'r = 200/1000', 'Answer: <b>0.2</b>']}},
 {id:'c7', topic:'corr', src:'CYP 11.1 Q5', q:'n = 25, Σx = 125, Σy = 100, Σx² = 650, Σy² = 460, Σxy = 508. Pairs (8, 6) and (6, 14) were copied instead of (6, 8) and (8, 12). Find the correct r.', tpl:T10.custom, p:{given:['wrong totals', 'wrong pairs (8, 6), (6, 14)', 'correct (6, 8), (8, 12)'], find:'correct r', ans:500 / 750, ansText:'0.67', tol:0.005, steps:['Correct each total: − wrong values + right values', 'Σx = 125 (unchanged); Σy = 100 − 20 + 20 = 100; Σx² = 650; Σy² = 460 − (36 + 196) + (64 + 144) = 436; Σxy = 508 − (48 + 84) + (48 + 96) = 520', 'Numerator: 25(520) − 125(100) = 500', 'Denominator: √(16250 − 15625) · √(10900 − 10000) = 25 × 30 = 750', 'Answer: <b>r = 0.67</b>']}},
 {id:'c8', topic:'corr', src:'Book Ex 6', q:'IQ: 99, 120, 98, 102, 123, 105, 85, 110, 117, 90; EQ: 3, 0, 30, 45, 16, 25, 17, 24, 26, 5. Find Spearman\'s r.', tpl:T10.spear, p:{X:[99, 120, 98, 102, 123, 105, 85, 110, 117, 90], Y:[3, 0, 30, 45, 16, 25, 17, 24, 26, 5], labX:'IQ', labY:'EQ'}},
 {id:'c9', topic:'corr', src:'Book Ex 7', q:'Theory: 52, 60, 68, 75, 80, 88, 90; Practical: 28, 25, 26, 27, 24, 29, 30. Find the rank correlation.', tpl:T10.spear, p:{X:[52, 60, 68, 75, 80, 88, 90], Y:[28, 25, 26, 27, 24, 29, 30], labX:'Theory', labY:'Practical'}},
 {id:'c10', topic:'corr', src:'Book Ex 8', q:'Father: 65, 63, 67, 68, 70, 69, 71, 65, 71; son: 72, 69, 65, 67, 70, 69, 69, 68, 64. Find r_s (repeated ranks).', tpl:T10.spear, p:{X:[65, 63, 67, 68, 70, 69, 71, 65, 71], Y:[72, 69, 65, 67, 70, 69, 69, 68, 64], labX:'Father', labY:'Son'}},
 {id:'c11', topic:'corr', src:'CYP 11.2 Q4', q:'X: 19, 25, 15, 6, 20, 13, 9, 4, 13, 6; Y: 57, 40, 16, 9, 65, 48, 24, 16, 33, 16. Find r_s (ties in both).', tpl:T10.spear, p:{X:[19, 25, 15, 6, 20, 13, 9, 4, 13, 6], Y:[57, 40, 16, 9, 65, 48, 24, 16, 33, 16]}},
 {id:'c12', topic:'corr', src:'Case Study 1', q:'ICC ratings. Test: 128, 116, 109, 104, 98, 88, 82, 69, 63; T20: 265, 242, 258, 272, 251, 228, 236, 234, 223. Find r_s.', tpl:T10.spear, p:{X:[128, 116, 109, 104, 98, 88, 82, 69, 63], Y:[265, 242, 258, 272, 251, 228, 236, 234, 223], labX:'Test', labY:'T20'}},
 {id:'c13', topic:'corr', src:'CYP 11.2 Q1', q:'r_s = 0.8 and Σd² = 33. Find the number of students n.', tpl:T10.custom, p:{given:['r_s = 0.8', 'Σd² = 33'], find:'n', ph:'n', ans:10, ansText:'10', steps:['0.8 = 1 − 6 × 33/[n(n² − 1)]', '198/[n(n² − 1)] = 0.2 ⇒ n(n² − 1) = 990', '990 = 10 × 99 = 10(10² − 1)', 'Answer: <b>n = 10</b>']}},
 {id:'c14', topic:'corr', src:'Self-check', q:'r between X and Y is 0.5. Find r between −X and Y. (And between (X − 5)/2 and 3Y + 7 if r were −0.6?)', tpl:T10.custom, p:{given:['r(X, Y) = 0.5'], find:'r(−X, Y)', ans:-0.5, ansText:'−0.5', steps:['r is independent of change of origin and of POSITIVE scale', 'A negative scale factor (×(−1)) flips only the sign', 'r(−X, Y) = −0.5 (and r((X − 5)/2, 3Y + 7) = −0.6: both factors positive)', 'Answer: <b>−0.5</b>']}},
 {id:'c15', topic:'corr', src:'Self-check', q:'If r = 0.8, what percentage of the variation is explained by the linear relation?', tpl:T10.custom, p:{given:['r = 0.8'], find:'r² as %', ans:64, ansText:'64%', steps:['Coefficient of determination = r²', '0.8² = 0.64', 'Answer: <b>64%</b> explained, 36% unexplained']}},
 {id:'g1', topic:'reg', src:'Book Ex 1', q:'X: 2, 3, 1, 5, 6, 4; Y: 4, 5, 3, 4, 6, 2. Find b_yx.', tpl:T10.regData, p:{X:[2, 3, 1, 5, 6, 4], Y:[4, 5, 3, 4, 6, 2], ask:'byx'}},
 {id:'g2', topic:'reg', src:'Normal equations', q:'Same data: fit y = a + bx by least squares. Find the intercept a.', tpl:T10.custom, p:{given:['n = 6, Σx = 21, Σy = 24, Σx² = 91, Σxy = 90'], find:'a', ans:2.8, ansText:'2.8', steps:['Normal equations: Σy = na + bΣx ⇒ 24 = 6a + 21b … (1)', 'Σxy = aΣx + bΣx² ⇒ 90 = 21a + 91b … (2)', '(1) × 3.5: 84 = 21a + 73.5b; (2) − this: 6 = 17.5b ⇒ b = 12/35 ≈ 0.343', '6a = 24 − 21(12/35) = 24 − 7.2 = 16.8 ⇒ a = 2.8 (check: line passes through (3.5, 4))', 'Answer: <b>a = 2.8</b>; ŷ = 2.8 + 0.343x']}},
 {id:'g3', topic:'reg', src:'Book Ex 2', q:'Husband X: 25, 28, 32, 36, 38, 40, 42, 50; wife Y: 22, 25, 30, 32, 35, 40, 37, 48. Find b_xy (a_x = 36, a_y = 35).', tpl:T10.regData, p:{X:[25, 28, 32, 36, 38, 40, 42, 50], Y:[22, 25, 30, 32, 35, 40, 37, 48], ask:'bxy', method:'assumed', ax:36, ay:35}},
 {id:'g4', topic:'reg', src:'CYP 12.1 Q1', q:'Age X: 20, 25, 30, 35, 40, 45, 50; glucose Y: 60, 72, 75, 80, 85, 90, 93. Find b_yx.', tpl:T10.regData, p:{X:[20, 25, 30, 35, 40, 45, 50], Y:[60, 72, 75, 80, 85, 90, 93], ask:'byx'}},
 {id:'g5', topic:'reg', src:'Book Ex 5 (corrected)', q:'P/E x: 10, 12, 15, 17, 12, 22, 18; growth y: 15, 20, 30, 25, 30, 20, 40. Find b_yx (a_x = 15, a_y = 30). The book slips on one d_y.', tpl:T10.regData, p:{X:[10, 12, 15, 17, 12, 22, 18], Y:[15, 20, 30, 25, 30, 20, 40], ask:'byx', method:'assumed', ax:15, ay:30}},
 {id:'g6', topic:'reg', src:'Book Ex 3', q:'n = 30, ΣXY = 414, ΣX = 120, ΣY = 90, ΣX² = 600. Pairs (12, 11), (6, 8) were wrongly taken as (10, 9), (8, 10). Find the correct b_yx.', tpl:T10.custom, p:{given:['wrong totals', 'wrong (10, 9), (8, 10)', 'right (12, 11), (6, 8)'], find:'b_yx', ans:1920 / 4080, ansText:'0.47', tol:0.005, steps:['ΣXY = 414 − (90 + 80) + (132 + 48) = 424; ΣX = 120; ΣY = 90; ΣX² = 600 − (100 + 64) + (144 + 36) = 616', `b<sub>yx</sub> = ${F('30(424) − 120(90)', '30(616) − 120²')} = ${F(1920, 4080)}`, 'Positive ⇒ direct relation; less than 1 ⇒ Y changes by less than a unit per unit of X', 'Answer: <b>0.47</b>']}},
 {id:'g7', topic:'reg', src:'Book Ex 4', q:'Var(x) = 9, Var(y) = 36, r = 0.8. Find b_yx (and verify r is the G.M. of the b\'s).', tpl:T10.custom, p:{given:['σx² = 9, σy² = 36, r = 0.8'], find:'b_yx', ans:1.6, ansText:'1.6', steps:['σx = 3, σy = 6 (square roots of the variances!)', 'b<sub>yx</sub> = r σy/σx = 0.8 × 6/3 = 1.6; b<sub>xy</sub> = 0.8 × 3/6 = 0.4', 'Check: √(1.6 × 0.4) = √0.64 = 0.8 = r ✓', 'Answer: <b>1.6</b>']}},
 {id:'g8', topic:'reg', src:'CYP 12.1 Q5', q:'Σ(X − 60)² = 36, Σ(Y − 79)² = 44, Σ(X − 60)(Y − 79) = 24, and both deviation sums are 0. Find b_yx.', tpl:T10.custom, p:{given:['Σx² = 36, Σy² = 44, Σxy = 24'], find:'b_yx', ans:24 / 36, ansText:'0.67', tol:0.005, steps:['Deviations sum to 0 ⇒ 60 and 79 ARE the actual means', 'b<sub>yx</sub> = Σxy/Σx² = 24/36; b<sub>xy</sub> = Σxy/Σy² = 24/44 = 0.55', 'Y changes more per unit change in X', 'Answer: <b>0.67</b>']}},
 {id:'g9', topic:'reg', src:'Book Ex 6', q:'Advertisement x (₹\'000): 18, 20, 20, 24, 30; sales y (₹ lakh): 24, 50, 48, 64, 99. Estimate sales when ₹40,000 is spent (x = 40).', tpl:T10.regData, p:{X:[18, 20, 20, 24, 30], Y:[24, 50, 48, 64, 99], method:'assumed', ax:20, ay:50, est:{x:40, unit:'lakh'}}},
 {id:'g10', topic:'reg', src:'Book Ex 11', q:'Price x (₹): 10, 12, 13, 12, 16, 15; demand y (kg): 40, 38, 43, 45, 37, 43. Find the likely price when demand is 50 kg.', tpl:T10.regData, p:{X:[10, 12, 13, 12, 16, 15], Y:[40, 38, 43, 45, 37, 43], method:'assumed', ax:12, ay:40, est:{y:50, unit:'₹'}}},
 {id:'g11', topic:'reg', src:'Book Ex 9', q:'Share A (x): mean ₹100, variance 9; share B (y): mean ₹120, variance 16; r = 0.48. Most likely price of A when B is ₹150?', tpl:T10.regSig, p:{mx:100, my:120, vx:9, vy:16, r:0.48, given:'y', val:150, labX:'x', labY:'y'}},
 {id:'g12', topic:'reg', src:'Book Ex 12', q:'Sales X: mean 40, σ 10; advertisement Y: mean 6, σ 1.5 (₹ crore); r = 0.9. Advertisement needed for sales of ₹64 crore?', tpl:T10.regSig, p:{mx:40, my:6, sx:10, sy:1.5, r:0.9, given:'x', val:64, unit:' crore'}},
 {id:'g13', topic:'reg', src:'Practice 20', q:'Rainfall X: mean 25, σ 4; yield Y: mean 40, σ 6; r = 0.9. Estimate the yield when rainfall is 36.', tpl:T10.regSig, p:{mx:25, my:40, sx:4, sy:6, r:0.9, given:'x', val:36}},
 {id:'g14', topic:'reg', src:'Book Ex 10', q:'n = 5, ΣX = 15, ΣY = 25, ΣX² = 55, ΣY² = 135, ΣXY = 85. Estimate Y when X = 23.', tpl:T10.custom, p:{given:['totals'], find:'Y at X = 23', ans:25, ansText:'25', steps:['X̄ = 3, Ȳ = 5', `b<sub>yx</sub> = ${F('5(85) − 15(25)', '5(55) − 15²')} = 50/50 = 1 (and b<sub>xy</sub> = 50/50 = 1 ⇒ r = 1, lines coincide)`, 'Y − 5 = 1(X − 3); X = 23 ⇒ Y = 25', 'Answer: <b>25</b>']}},
 {id:'g15', topic:'reg', src:'Practice 21', q:'Same totals but ΣXY = 83. Estimate X when Y = 12.', tpl:T10.custom, p:{given:['n = 5, ΣX = 15, ΣY = 25, ΣY² = 135, ΣXY = 83'], find:'X at Y = 12', ans:8.6, ansText:'8.6', steps:['To estimate X use X on Y', `b<sub>xy</sub> = ${F('5(83) − 15(25)', '5(135) − 25²')} = 40/50 = 0.8`, 'X − 3 = 0.8(Y − 5); Y = 12 ⇒ X = 3 + 5.6', 'Answer: <b>8.6</b>']}},
 {id:'l1', topic:'lines', src:'Book Ex 7/15', q:'Regression lines 2y − x = 50 and 3y − 2x = 10. Find r.', tpl:T10.lines, p:{L1:[-1, 2, 50], L2:[-2, 3, 10]}},
 {id:'l2', topic:'lines', src:'Book Ex 7/15', q:'Same lines (2y − x = 50, 3y − 2x = 10): find the mean of x.', tpl:T10.lines, p:{L1:[-1, 2, 50], L2:[-2, 3, 10], ask:'mx'}},
 {id:'l3', topic:'lines', src:'Book Ex 8', q:'Regression lines 20X − 9Y = 107 and 4X − 5Y = −33. Find r.', tpl:T10.lines, p:{L1:[20, -9, 107], L2:[4, -5, -33]}},
 {id:'l4', topic:'lines', src:'Book Ex 13', q:'Regression lines 3X − 2Y = 5 and X − 4Y = 7. Find r.', tpl:T10.lines, p:{L1:[3, -2, 5], L2:[1, -4, 7]}},
 {id:'l5', topic:'lines', src:'Practice 23', q:'2x + 3y = 8 and x + 2y = 5 are regression lines. Find r (watch the sign).', tpl:T10.lines, p:{L1:[2, 3, 8], L2:[1, 2, 5]}},
 {id:'l6', topic:'lines', src:'Practice 24', q:'8x + 10y = 25 and 16x + 5y = 12 are regression lines; Var(x) = 25. Find σ_y.', tpl:T10.lines, p:{L1:[8, 10, 25], L2:[16, 5, 12], ask:'sy', varx:25}},
 {id:'l7', topic:'lines', src:'MCQ 3', q:'Lines 9x + 5y = 74 and x + 4y = 34. Find the most likely y when x = 6.', tpl:T10.custom, p:{given:['9x + 5y = 74', 'x + 4y = 34'], find:'y at x = 6', ans:7, ansText:'7', steps:['Try x + 4y = 34 as y on x: b<sub>yx</sub> = −1/4; 9x + 5y = 74 as x on y: b<sub>xy</sub> = −5/9', 'Product = 5/36 ≤ 1 ✓ ⇒ x + 4y = 34 is y on x', 'x = 6: 4y = 28', 'Answer: <b>y = 7</b>']}},
 {id:'l8', topic:'lines', src:'MCQ 1', q:'8x + 5y = 240 is the regression line of x on y, and ȳ = 32. Find x̄.', tpl:T10.custom, p:{given:['8x + 5y = 240', 'ȳ = 32'], find:'x̄', ans:10, ansText:'10', steps:['Every regression line passes through (x̄, ȳ)', '8x̄ + 5(32) = 240 ⇒ 8x̄ = 80', 'Answer: <b>x̄ = 10</b>']}},
 {id:'l9', topic:'lines', src:'MCQ 4', q:'u = 2x + 5, v = −2y − 3 and b_yx = 1.5. Find b_vu.', tpl:T10.custom, p:{given:['u = 2x + 5, v = −2y − 3', 'b_yx = 1.5'], find:'b_vu', ans:-1.5, ansText:'−1.5', steps:['Origin shifts (+5, −3) change nothing', 'Scale: b<sub>vu</sub> = (scale of v / scale of u) × b<sub>yx</sub> = (−2/2) × 1.5', 'Answer: <b>−3/2</b>']}},
 {id:'l10', topic:'lines', src:'MCQ 6', q:'4y − 5x = 15 is the line of y on x and r = 3/4. Find b_xy.', tpl:T10.custom, p:{given:['4y − 5x = 15 (y on x)', 'r = 3/4'], find:'b_xy', ph:'a/b', ans:9 / 20, ansText:'9/20', steps:['y = (5/4)x + 15/4 ⇒ b<sub>yx</sub> = 5/4', 'b<sub>yx</sub> × b<sub>xy</sub> = r² = 9/16', 'b<sub>xy</sub> = (9/16) ÷ (5/4) = 9/20', 'Answer: <b>9/20</b>']}},
 {id:'l11', topic:'lines', src:'MCQ 10', q:'b_xy = −1.3 and Σ(X − X̄)(Y − Ȳ) = −26. Find Σ(Y − Ȳ)².', tpl:T10.custom, p:{given:['b_xy = −1.3', 'Σxy = −26'], find:'Σy²', ans:20, ansText:'20', steps:['b<sub>xy</sub> = Σxy/Σy² (denominator = second subscript)', 'Σy² = −26/−1.3', 'Answer: <b>20</b>']}},
 {id:'l12', topic:'lines', src:'MCQ 5', q:'b_yx = −2 and b_xy = −1/8. Find r.', tpl:T10.custom, p:{given:['b_yx = −2', 'b_xy = −1/8'], find:'r', ans:-0.5, ansText:'−0.5', steps:['r² = b<sub>yx</sub> × b<sub>xy</sub> = 2/8 = 1/4', 'Both b\'s negative ⇒ r negative', 'Answer: <b>r = −0.5</b>']}},
];
const TOPICS10 = {disp:'Dispersion (Ch 10)', pr:'Percentile rank', corr:'Correlation (Ch 11)', reg:'Regression coefficients & estimates', lines:'Two regression lines'};

/* ---------- generators ---------- */
const randList = (n, lo, hi) => Array.from({length:n}, () => rnd(lo, hi));
const GEN10 = {
  disp(){ return pick([
    () => { const xs = randList(rnd(5, 8), 2, 20); return {q:`Find the standard deviation of ${xs.join(', ')}.`, tpl:T10.sdU, p:{xs}}; },
    () => { const xs = randList(rnd(5, 7), 1, 25); return {q:`Find the variance of ${xs.join(', ')}.`, tpl:T10.sdU, p:{xs, ask:'var'}}; },
    () => { const xs = randList(rnd(5, 8), 2, 30), about = pick(['mean', 'median']); return {q:`Find the mean deviation about the ${about} of ${xs.join(', ')}.`, tpl:T10.mdU, p:{xs, about}}; },
    () => { const xs = randList(rnd(7, 11), 5, 60); return {q:`Find the quartile deviation of ${xs.join(', ')}.`, tpl:T10.qdU, p:{xs}}; },
    () => { const h = pick([5, 10]), s = pick([0, 10, 20]), f = randList(5, 2, 15), mids = [0, 1, 2, 3, 4].map(i => s + h * i + h / 2); return {q:`Classes ${s}–${s + h}, …, ${s + 4 * h}–${s + 5 * h} with f = ${f.join(', ')}. Find the SD.`, tpl:T10.sdG, p:{mids, f, a:mids[2], h, cls:`${s}–${s + h} … ${s + 4 * h}–${s + 5 * h}`}}; }])(); },
  corr(){ const n = rnd(5, 8), X = randList(n, 1, 20), Y = X.map(x => Math.max(1, Math.round(x * pick([1, 2, -1, 0.5]) + rnd(-5, 8) + 15)));
    return Math.random() < 0.55 ? {q:`X: ${X.join(', ')}; Y: ${Y.join(', ')}. Find Karl Pearson's r.`, tpl:T10.pear, p:{X, Y, method:'actual'}}
      : (() => { const A = shuffle([...Array(n).keys()].map(i => 30 + i * rnd(3, 7))), B = A.map(a => a + rnd(-15, 15)); return {q:`Marks in two subjects. A: ${A.join(', ')}; B: ${B.join(', ')}. Find Spearman's rank correlation.`, tpl:T10.spear, p:{X:A, Y:B, labX:'A', labY:'B'}}; })(); },
  reg(){ return Math.random() < 0.5 ? (() => { const n = rnd(5, 7), X = randList(n, 1, 12), Y = X.map(x => Math.round(2 + x * pick([1, 2, 0.5, -1]) + rnd(-3, 3) + 10)), ask = pick(['byx', 'bxy']); return {q:`X: ${X.join(', ')}; Y: ${Y.join(', ')}. Find ${ask === 'byx' ? 'b_yx' : 'b_xy'}.`, tpl:T10.regData, p:{X, Y, ask}}; })()
    : (() => { const mx = rnd(20, 60), my = rnd(10, 80), sx = rnd(2, 8), sy = rnd(2, 10), r = pick([0.4, 0.5, 0.6, 0.75, 0.8, 0.9, -0.6, -0.8]), given = pick(['x', 'y']), val = given === 'x' ? mx + rnd(-8, 12) : my + rnd(-8, 12);
      return {q:`X: mean ${mx}, σ ${sx}; Y: mean ${my}, σ ${sy}; r = ${r}. Estimate ${given === 'x' ? 'Y when X' : 'X when Y'} = ${val}.`, tpl:T10.regSig, p:{mx, my, sx, sy, r, given, val}}; })(); },
  lines(){ const mx = rnd(1, 9), my = rnd(1, 9), sg = pick([1, -1]), pb = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]), qb = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 5], [4, 5]]);
    const byx = sg * pb[0] / pb[1], bxy = sg * qb[0] / qb[1];
    const L1 = [-byx * pb[1], pb[1], (my - byx * mx) * pb[1]], L2 = [qb[1], -bxy * qb[1], (mx - bxy * my) * qb[1]], ord = Math.random() < 0.5, A = ord ? L1 : L2, B = ord ? L2 : L1, ask = pick(['r', 'mx', 'my']);
    const show = ([a, b, c]) => `${a === 1 ? '' : a === -1 ? '−' : fr(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : fr(Math.abs(b))}y = ${fr(c)}`;
    return {q:`The regression lines are ${show(A)} and ${show(B)}. Find ${ask === 'r' ? 'r' : ask === 'mx' ? 'x̄' : 'ȳ'}.`, tpl:T10.lines, p:{L1:A, L2:B, ask}}; },
};
GEN10.pr = () => { const N = rnd(20, 60), R = rnd(1, N); const v = 100 - (100 * R - 50) / N; return {q:`In a group of ${N}, a student is ranked ${R} from the top. Find the percentile rank.`, tpl:T10.custom, p:{given:[`N = ${N}, R = ${R}`], find:'PR', ans:v, ansText:f2(v), steps:['PR = 100 − (100R − 50)/N', `= 100 − (${100 * R} − 50)/${N} = 100 − ${f2((100 * R - 50) / N)}`, `Answer: <b>${f2(v)}</b>`]}}; };
function genEx10(topic){ const g = GEN10[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS10[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR10 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Σ(x − x̄) for any data equals:', opts:['0', 'n', 'σ', 'x̄'], a:0, why:'Positive and negative deviations cancel exactly. That is why MD uses absolute values.'},
 {q:'If each value is multiplied by 3, the variance is multiplied by:', opts:['9', '3', '1', '√3'], a:0, why:'Variance × k², SD × |k|.'},
 {q:'Adding 5 to every observation changes the SD by:', opts:['nothing', '+5', '×5', '+25'], a:0, why:'Shifting the data does not change its spread.'},
 {q:'Mean deviation is least when taken about the:', opts:['median', 'mean', 'mode', 'range'], a:0, why:'MD about the median ≤ MD about any other value (the school-location example).'},
 {q:'QD of data with Q₁ = 30, Q₃ = 50:', opts:['10', '20', '40', '0.25'], a:0, why:'(50 − 30)/2 = 10; the coefficient is 20/80 = 0.25.'},
 {q:'For ungrouped data Q₁ is the:', opts:['(n + 1)/4 th value', 'n/4 th value', '(n + 1)/2 th value', 'n/2 th value'], a:0, why:'Continuous (grouped) data uses n/4.'},
 {q:'The percentile rank of the median is:', opts:['50', '100', '25', '0'], a:0, why:'Half the scores lie below the median.'},
 {q:'A percentile is a ___; a percentile rank is a ___.', opts:['score; percentage', 'percentage; score', 'rank; score', 'percentage; rank'], a:0, why:'P₈₀ = 70 marks (a score); PR of 70 marks = 80 (a %).'},
 {q:'Lower coefficient of variation means:', opts:['more consistent', 'less consistent', 'higher mean', 'larger range'], a:0, why:'CV = σ/x̄ × 100 compares relative spread.'},
 {q:'r can never be:', opts:['less than −1', 'between −1 and 0', '0', 'between 0 and 1'], a:0, why:'−1 ≤ r ≤ 1.'},
 {q:'Points almost on a straight line with an upward trend indicate:', opts:['high positive correlation', 'perfect positive', 'zero', 'perfect negative'], a:0, why:'"Almost" on the line, not exactly.'},
 {q:'Spearman\'s rank method gives:', opts:['an estimated value', 'an exact value', 'an absolute value', 'the same value as Pearson always'], a:0, why:'It uses ranks, not actual values.'},
 {q:'Correction factor for a value repeated 3 times:', opts:['2', '0.5', '5', '3'], a:0, why:'(m³ − m)/12 = 24/12 = 2.'},
 {q:'n = 4, Σd² = 4. r_s =', opts:['0.6', '0.4', '0.8', '0.2'], a:0, why:'1 − 24/60 = 0.6.'},
 {q:'Ranking "honesty" of candidates needs:', opts:['Spearman\'s rank method', 'Karl Pearson\'s r', 'scatter diagram only', 'regression'], a:0, why:'Qualitative data can only be ranked.'},
 {q:'b_yx = 0.8 and b_xy = 0.45. r =', opts:['0.6', '0.36', '0.625', '1.25'], a:0, why:'√(0.8 × 0.45) = √0.36.'},
 {q:'b_yx = 1.6 and b_xy = 0.9 is:', opts:['impossible', 'possible, r = 1.2', 'possible, r = 1.44', 'possible, r = 0.9'], a:0, why:'Product 1.44 > 1 would give r > 1.'},
 {q:'r = 0.5, σx = 2, σy = 6. b_yx =', opts:['1.5', '1/6', '0.5', '6'], a:0, why:'r σy/σx = 0.5 × 3.'},
 {q:'The two regression lines intersect at:', opts:['(x̄, ȳ)', '(0, 0)', '(σx, σy)', '(b_yx, b_xy)'], a:0, why:'Solving them simultaneously gives the means.'},
 {q:'The regression lines are perpendicular when:', opts:['r = 0', 'r = 1', 'r = −1', 'b_yx = b_xy'], a:0, why:'They become x = x̄ and y = ȳ.'},
 {q:'To estimate X for a given Y use the line of:', opts:['X on Y', 'Y on X', 'either', 'the average of the two'], a:0, why:'The variable you estimate is the dependent one: X on Y.'},
 {q:'U = X/3, V = Y/2, b_yx = 2. b_VU =', opts:['3', '4/3', '2', '1/3'], a:0, why:'(1/2)/(1/3) × 2 = 3: regression coefficients change with scale.'},
 {q:'U = X − 5, V = Y + 7, b_xy = 0.4. b_UV =', opts:['0.4', '0.2', '2.4', '−0.4'], a:0, why:'Change of origin only: unchanged.'},
 {q:'In y = 3 + 0.175x (elephant age vs height), 0.175 means:', opts:['height rises 0.175 ft per year on average', 'height at birth', 'r', 'average height'], a:0, why:'The slope is the average change in y per unit x; 3 is the height at birth.'},
 {q:'Σxy = 60, Σx² = 40, Σy² = 100 (deviations from means). b_yx =', opts:['1.5', '0.6', '0.95', '2.5'], a:0, why:'Σxy/Σx² = 60/40.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If r(x, y) = 0.87 then r(2x, y − 2) = 0.87. <b>R:</b> r is independent of change of origin and scale.', opts:AR10, a:0, why:'Both true; R explains A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If r between x and y is +1, then r between x/2 and y/2 is ½. <b>R:</b> r is independent of change of origin and scale.', opts:AR10, a:3, why:'Scaling keeps r = 1, so A is false.'},
 {type:'Assertion–Reason', q:'<b>A:</b> b_yx > 1 ⇒ b_xy > 1. <b>R:</b> r is the G.M. of the regression coefficients.', opts:AR10, a:3, why:'Their product is r² ≤ 1, so if one exceeds 1 the other is below 1.'},
 {type:'Assertion–Reason', q:'<b>A:</b> b_xy, b_yx and r have the same sign. <b>R:</b> If one b < 1 the other is always > 1.', opts:AR10, a:2, why:'R is false: 0.5 and 0.5 is possible.'},
 {type:'Assertion–Reason', q:'<b>A:</b> A scatter diagram is a graphical method of studying correlation. <b>R:</b> It gives an exact numerical value of r.', opts:AR10, a:2, why:'It shows direction and degree only roughly.'},
 {type:'Case-based', q:'Capital X: mean 72, σ 5; profit Y: mean 3, σ 8; r = 0.9. Average increase in profit per unit capital:', opts:['1.44', '0.56', '0.9', '1.6'], a:0, why:'b_yx = 0.9 × 8/5.'},
 {type:'Case-based', q:'Same data: which variable is more variable?', opts:['Profit (Y)', 'Capital (X)', 'Equal', 'Cannot tell'], a:0, why:'σy > σx (and CV 267% vs 7%).'},
];

/* ---------- trainer ---------- */
const TR10 = {
  line:{opts:['Use Y on X', 'Use X on Y'], items:[
   ['Advertisement needed (Y) for a sales target (X).', 0, 'Estimate Y ⇒ Y on X.'], ['Price of share A (x) when share B (y) is ₹150.', 1, 'Estimate x ⇒ x on y.'], ['Likely price (x) for a demand (y) of 50 kg.', 1, 'Estimate x ⇒ x on y.'],
   ['Yield (Y) when rainfall (X) is 36 cm.', 0, 'Estimate Y ⇒ Y on X.'], ['Mother\'s height (X) when the daughter (Y) is 145 cm.', 1, 'Estimate X ⇒ X on Y.'], ['Weight (Y) of a student 70 in tall (X).', 0, 'Estimate Y ⇒ Y on X.'],
   ['Profit (Y) when capital (X) is ₹6400 crore.', 0, 'Estimate Y ⇒ Y on X.'], ['Statistics marks (X) when Maths marks (Y) = 48.', 1, 'Estimate X ⇒ X on Y.']]},
  meas:{opts:['Range', 'Quartile deviation', 'Mean deviation', 'Standard deviation', 'Pearson r', 'Spearman rank'], items:[
   ['Quick, rough spread of daily temperatures.', 0, 'Range: fastest, uses only the extremes.'], ['Spread of incomes with a few billionaires (open-ended top class).', 1, 'QD ignores the extreme 25% at each end.'],
   ['Choose a school location so average travel distance is least.', 2, 'MD about the median is least.'], ['Compare consistency of two batsmen (with CV).', 3, 'SD (and CV = σ/x̄) is the standard measure.'],
   ['Relation between height and weight of 50 students.', 4, 'Quantitative, roughly normal ⇒ Pearson.'], ['Agreement between two judges ranking 10 singers.', 5, 'Ranks ⇒ Spearman.'],
   ['Relation between honesty and efficiency ratings.', 5, 'Qualitative ⇒ ranks.'], ['Data with a big outlier, want correlation.', 5, 'Spearman is not sensitive to outliers.'],
   ['Theory work: combine spreads of two groups.', 3, 'SD/variance are algebraic.'], ['Spread of the middle half of the data.', 1, 'IQR/QD.']]},
};
let TD = 'line', TI = 0, TS = {right:0, done:0, streak:0}, TO = [];

/* ---------- table trainer ---------- */
const TT_PRESETS = {
  sd:[['Book: 9, 3, 8, 8, 9, 8, 9, 18', '9 3 8 8 9 8 9 18'], ['CYP: 40, 38, 42, 60, 72, 54', '40 38 42 60 72 54'], ['Variance: 10, 60, 50, 30, 40, 20', '10 60 50 30 40 20'], ['Batsman B: 10, 95, 0, 100, 45', '10 95 0 100 45']],
  sdg:[['Heights (100 students)', '61 64 67 70 73|5 18 42 27 8|67|3'], ['Marks (50 students)', '5 15 25 35 45|5 8 15 16 6|25|10'], ['Practice 16 (after converting)', '5 15 25 35 45 55 65 75|12 18 35 42 50 45 20 8|35|10']],
  pear:[['Ex 2 tests (direct)', '1 3 4 6 8 9 11 14|1 2 4 4 5 7 8 9|7|5'], ['Ex 4 salary/sales', '60 55 62 62 64 56 54 70|31 28 26 30 35 24 24 28|60|30'], ['Ex 5 fathers/sons', '62 68 72 70 80 90 100 110|45 75 40 45 64 70 82 84|80|70'], ['Reg Ex 1', '2 3 1 5 6 4|4 5 3 4 6 2|0|0'], ['Reg Ex 6 adverts/sales', '18 20 20 24 30|24 50 48 64 99|20|50'], ['Reg Ex 2 husband/wife', '25 28 32 36 38 40 42 50|22 25 30 32 35 40 37 48|36|35']],
  spear:[['Ex 7 theory/practical', '52 60 68 75 80 88 90|28 25 26 27 24 29 30'], ['Ex 6 IQ/EQ', '99 120 98 102 123 105 85 110 117 90|3 0 30 45 16 25 17 24 26 5'], ['Ex 8 father/son (ties)', '65 63 67 68 70 69 71 65 71|72 69 65 67 70 69 69 68 64'], ['ICC Test/T20', '128 116 109 104 98 88 82 69 63|265 242 258 272 251 228 236 234 223']],
};
const TT = {mode:'pear', src:TT_PRESETS.pear[0][1], shown:{}};
const nums = s => s.trim().split(/[\s,]+/).filter(Boolean).map(Number).filter(isFinite);
function ttModel(){
  const parts = TT.src.split('|');
  if (TT.mode === 'sd'){ const X = nums(parts[0]), n = X.length, m = SUM(X) / n, d = X.map(x => x - m);
    return {n, cols:[{h:'x', v:X, given:true}, {h:'x − x̄', v:d}, {h:'(x − x̄)²', v:d.map(v => v * v)}], pre:`n = ${n}, x̄ = Σx/n = ${f2(SUM(X))}/${n} = ${f2(m)}`, finish:() => { const S = SUM(d.map(v => v * v)); return `σ² = ${f2(S)}/${n} = ${f2(S / n)} ⇒ <b>σ = ${f2(Math.sqrt(S / n))}</b>`; }}; }
  if (TT.mode === 'sdg'){ const mids = nums(parts[0]), f = nums(parts[1]), a = +parts[2], h = +parts[3], y = mids.map(x => (x - a) / h), N = SUM(f), fy = y.map((v, i) => v * f[i]), fy2 = fy.map((v, i) => v * y[i]);
    return {n:N, cols:[{h:'x (mid)', v:mids, given:true}, {h:'f', v:f, given:true}, {h:`y = (x − ${a})/${h}`, v:y}, {h:'fy', v:fy}, {h:'fy²', v:fy2}], pre:`Assumed mean a = ${a}, h = ${h}, N = ${N}`, finish:() => { const S1 = SUM(fy), S2 = SUM(fy2); return `σ = (h/N)√[NΣfy² − (Σfy)²] = (${h}/${N})√[${N}(${S2}) − ${pr(S1, 0)}²] = <b>${f2(h / N * Math.sqrt(N * S2 - S1 * S1))}</b>; mean = a + hΣfy/N = ${f2(a + h * S1 / N)}`; }}; }
  if (TT.mode === 'pear'){ const X = nums(parts[0]), Y = nums(parts[1]), ax = +parts[2] || 0, ay = +parts[3] || 0, B = bivar(X, Y, ax, ay), n = B.n;
    return {n, cols:[{h:'X', v:X, given:true}, {h:'Y', v:Y, given:true}, {h:ax ? `dx = X − ${ax}` : 'dx = X', v:B.dx}, {h:ay ? `dy = Y − ${ay}` : 'dy = Y', v:B.dy}, {h:'dx²', v:B.dx.map(v => v * v)}, {h:'dy²', v:B.dy.map(v => v * v)}, {h:'dx·dy', v:B.dx.map((v, i) => v * B.dy[i])}], pre:`n = ${n}, a<sub>x</sub> = ${ax}, a<sub>y</sub> = ${ay}`,
      finish:() => { const num = n * B.Sxy - B.Sx * B.Sy, dx = n * B.Sxx - B.Sx * B.Sx, dy = n * B.Syy - B.Sy * B.Sy, r = num / Math.sqrt(dx * dy), byx = num / dx, bxy = num / dy, mx = B.mx, my = B.my;
        return `One table, three answers. Common numerator nΣdxdy − ΣdxΣdy = ${n}(${f2(B.Sxy)}) − ${pr(B.Sx)}(${pr(B.Sy)}) = <b>${f2(num)}</b><br>r = ${f2(num)}/(√${f2(dx)} · √${f2(dy)}) = <b>${fmt(r, 4)}</b><br>b<sub>yx</sub> = ${f2(num)}/${f2(dx)} = <b>${fmt(byx, 4)}</b> · b<sub>xy</sub> = ${f2(num)}/${f2(dy)} = <b>${fmt(bxy, 4)}</b> (check √(b<sub>yx</sub>b<sub>xy</sub>) = ${fmt(Math.sqrt(Math.abs(byx * bxy)), 4)} = |r| ✓)<br>Means x̄ = ${f2(mx)}, ȳ = ${f2(my)}: Y on X: <b>y = ${f2(my - byx * mx)} ${byx < 0 ? '−' : '+'} ${fmt(Math.abs(byx), 4)}x</b>; X on Y: <b>x = ${f2(mx - bxy * my)} ${bxy < 0 ? '−' : '+'} ${fmt(Math.abs(bxy), 4)}y</b>`; }}; }
  const X = nums(parts[0]), Y = nums(parts[1]), Rx = ranksDesc(X), Ry = ranksDesc(Y), d = Rx.map((v, i) => v - Ry[i]), n = X.length;
  return {n, cols:[{h:'X', v:X, given:true}, {h:'Y', v:Y, given:true}, {h:'R₁ (X)', v:Rx}, {h:'R₂ (Y)', v:Ry}, {h:'d = R₁ − R₂', v:d}, {h:'d²', v:d.map(v => v * v)}], pre:'Rank in descending order (largest = 1); ties take the average rank.',
    finish:() => { const D2 = SUM(d.map(v => v * v)), tg = tieGroups(X).concat(tieGroups(Y)), CF = SUM(tg.map(m => (m ** 3 - m) / 12)); return `Σd = ${f2(SUM(d))} (must be 0) · Σd² = ${f2(D2)}${tg.length ? ` · correction factor ${f2(CF)} (${tg.map(m => 'm = ' + m).join(', ')})` : ''}<br>r<sub>s</sub> = 1 − 6(${f2(D2 + CF)})/(${n}(${n * n} − 1)) = <b>${fmt(1 - 6 * (D2 + CF) / (n * (n * n - 1)), 4)}</b>`; }};
}

/* ================= renderers ================= */
const RR = LAB.render, AA = LAB.after;
RR.start = () => `
 <section class="panel"><div class="eyebrow">Chapters 10–12 · Unit V Descriptive Statistics</div>
  <h2>Spread, relationship, prediction</h2>
  <p class="big-idea"><b>Three questions, one data table:</b> <b>Dispersion</b> asks how far values scatter around the centre (range, QD, MD, σ). <b>Correlation</b> asks how strongly two variables move together (r between −1 and 1). <b>Regression</b> (new in 2026) draws the best line and <i>predicts</i> one variable from the other. The same five totals (Σx, Σy, Σx², Σy², Σxy) give r and both regression coefficients.</p>
  <div class="map">
   <button class="mapcard" data-go="table"><span class="q">Table trainer</span><span class="t">Fill the exam working table cell by cell and check each column. SD, grouped SD, Pearson, Spearman, regression.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ls"><span class="q">Least-squares playground</span><span class="t">Move a line yourself, watch the squared errors, then snap to the best line. Both regression lines.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="lines"><span class="q">Two-lines solver</span><span class="t">Type any two regression lines: means, which is y on x, r and σ, step by step.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which line? Which measure?</span><span class="t">Drills: Y on X or X on Y; QD, MD, SD, Pearson or Spearman.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX10.length} book questions + unlimited random practice.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="quiz"><span class="q">Quiz</span><span class="t">10 random MCQ / Assertion–Reason / case questions.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to use this lab with the Descriptive Statistics Lab</h3>
  <p>The <b>Descriptive Statistics Lab</b> already shows dispersion, percentiles and correlation visually (dot plots, box plots, scatter quadrants). This lab adds what the exam needs on top: the <b>working tables</b>, the whole of <b>regression</b>, and ${EX10.length} book questions to try first with step-by-step reveal.</p>
  <ol class="steps"><li><b>Try first</b>, then <b>Check</b>. Answers are accepted to sensible rounding (e.g. r = 0.98 for 0.977).</li><li>Most marks are for the <b>table with totals</b>: practise it in the Table trainer until every column is green.</li><li>Regression: first decide <b>what you are estimating</b>; that variable is the dependent one.</li></ol></section>`;

RR.table = () => `
 <section class="panel"><h2>Table trainer: build the working table yourself</h2>
  <p class="big-idea"><b>Big idea:</b> in every Unit V calculation, the table <i>is</i> the method. Fill each column, press <b>Check</b> (green = right, red = recheck), and reveal a column only when stuck. Then the formula uses the totals.</p>
  <div class="actions" id="ttModes">${[['sd', 'SD (ungrouped)'], ['sdg', 'SD (grouped, step deviation)'], ['pear', 'Pearson r + regression'], ['spear', 'Spearman rank']].map(([k, v]) => `<button class="btn small ${TT.mode === k ? 'sel' : ''}" data-ttm="${k}">${v}</button>`).join('')}</div>
  <div class="actions" id="ttPre"></div>
  <details class="calc"><summary>Use your own data</summary><p class="note" id="ttFmt"></p><div class="ctrl"><input class="inp" id="ttSrc" style="width:min(640px,100%)"><button class="btn small" id="ttLoad">Load</button></div></details>
  <div id="ttOut"></div></section>`;
AA.table = () => {
  const fmtNote = {sd:'Values separated by spaces.', sdg:'mid-points | frequencies | assumed mean | h, e.g. 61 64 67|5 18 42|64|3', pear:'X values | Y values | a_x | a_y (use 0 0 for actual values)', spear:'X values | Y values'};
  const draw = () => {
    $$('[data-ttm]').forEach(b => b.classList.toggle('sel', b.dataset.ttm === TT.mode));
    $('#ttPre').innerHTML = '<span class="lbl">Book data:</span>' + TT_PRESETS[TT.mode].map(([l, v]) => `<button class="btn small" data-ttp="${v}">${l}</button>`).join('');
    $('#ttFmt').textContent = fmtNote[TT.mode]; $('#ttSrc').value = TT.src;
    const M = ttModel(), rows = M.cols[0].v.length, tot = M.cols.map(c => SUM(c.v));
    let h = `<p class="note">${M.pre}</p><div class="tablewrap"><table class="tt"><thead><tr>${M.cols.map((c, j) => `<th>${c.h}${c.given ? '' : `<br><button class="btn small" data-rev="${j}">reveal</button>`}</th>`).join('')}</tr></thead><tbody>`;
    for (let i = 0; i < rows; i++) h += `<tr>${M.cols.map((c, j) => c.given ? `<td>${f2(c.v[i])}</td>` : `<td><input class="ttc" data-r="${i}" data-c="${j}" inputmode="decimal" autocomplete="off"></td>`).join('')}</tr>`;
    h += `<tr class="total">${M.cols.map((c, j) => `<td>${c.given ? 'Σ = ' + f2(tot[j]) : `<input class="ttc" data-r="T" data-c="${j}" inputmode="decimal" placeholder="Σ" autocomplete="off">`}</td>`).join('')}</tr></tbody></table></div>
      <div class="actions"><button class="btn primary" id="ttCheck">Check my table</button><button class="btn" id="ttAll">Reveal everything</button><button class="btn" id="ttClear">Clear</button><span class="fb" id="ttFb"></span></div><div id="ttFin"></div>`;
    $('#ttOut').innerHTML = h;
    const cellVal = (r, c) => r === 'T' ? tot[c] : M.cols[c].v[r];
    const ok = (u, v) => Math.abs(u - v) <= 0.011 + 0.003 * Math.abs(v);
    $$('[data-rev]').forEach(b => b.onclick = () => { const c = +b.dataset.rev; $$(`.ttc[data-c="${c}"]`).forEach(inp => { inp.value = f2(cellVal(inp.dataset.r === 'T' ? 'T' : +inp.dataset.r, c)).replace(/,/g, ''); inp.className = 'ttc shown'; }); });
    $('#ttCheck').onclick = () => { let good = 0, all = 0, blank = 0; $$('.ttc').forEach(inp => { all++; const u = parseAns(inp.value); if (!isFinite(u)){ blank++; inp.className = 'ttc'; return; } const r = inp.dataset.r === 'T' ? 'T' : +inp.dataset.r; if (ok(u, cellVal(r, +inp.dataset.c))){ good++; if (!inp.classList.contains('shown')) inp.className = 'ttc good'; } else inp.className = 'ttc bad'; });
      $('#ttFb').className = 'fb ' + (good === all ? 'ok' : 'no'); $('#ttFb').textContent = good === all ? '✓ Perfect table! The formula step is below.' : `${good} of ${all} cells right${blank ? `, ${blank} empty` : ''}. Fix the red cells.`;
      if (good === all) $('#ttFin').innerHTML = `<div class="tip">${M.finish()}</div>`; };
    $('#ttAll').onclick = () => { $$('[data-rev]').forEach(b => b.click()); $('#ttFin').innerHTML = `<div class="calc">${M.finish()}</div>`; };
    $('#ttClear').onclick = draw;
    $$('[data-ttp]').forEach(b => b.onclick = () => { TT.src = b.dataset.ttp; draw(); });
  };
  $$('[data-ttm]').forEach(b => b.onclick = () => { TT.mode = b.dataset.ttm; TT.src = TT_PRESETS[TT.mode][0][1]; draw(); });
  $('#ttLoad').onclick = () => { TT.src = $('#ttSrc').value; try { ttModel(); draw(); } catch(e){ $('#ttOut').innerHTML = '<p class="trap">Could not read that data.</p>'; } };
  draw();
};

/* --- least squares playground --- */
const LSD = [
 ['Reg Ex 1 (6 points)', [[2, 4], [3, 5], [1, 3], [5, 4], [6, 6], [4, 2]]], ['Study hours vs marks', [[2, 50], [4, 55], [6, 65], [8, 70], [10, 85]]],
 ['Price vs demand (Ex 11)', [[10, 40], [12, 38], [13, 43], [12, 45], [16, 37], [15, 43]]], ['Adverts vs sales (Ex 6)', [[18, 24], [20, 50], [20, 48], [24, 64], [30, 99]]],
];
let LS = {set:0, pts:LSD[0][1], a:3, b:0.3, showBoth:false};
RR.ls = () => `
 <section class="panel"><h2>Least-squares playground</h2>
  <p class="big-idea"><b>Big idea:</b> for any line ŷ = a + bx, each point has an error e = y − ŷ (green above the line, red below). Squaring makes every error positive. The <b>least-squares line</b> is the one line with the smallest total of squared errors (SSE), and it always passes through (x̄, ȳ).</p>
  <div class="ctrl"><label>Data <select id="lsS">${LSD.map((d, i) => `<option value="${i}">${d[0]}</option>`).join('')}<option value="r">Random (choose r)</option></select></label><label id="lsRl" style="display:none">target r <input type="range" id="lsR" min="-0.95" max="0.95" step="0.05" value="0.7"><span class="val" id="lsRv"></span></label></div>
  <div class="ctrl"><label>Intercept a <input type="range" id="lsA" step="any"><span class="val" id="lsAv"></span></label><label>Slope b <input type="range" id="lsB" step="any"><span class="val" id="lsBv"></span></label>
   <button class="btn primary small" id="lsSnap">Snap to least squares</button><label><input type="checkbox" id="lsBoth"> show both regression lines</label></div>
  <div id="lsOut"></div></section>
 <section class="panel"><h3>Properties to remember</h3><ul class="clean">
  <li>Both lines pass through (x̄, ȳ). Solving two given lines simultaneously gives the means.</li><li>b<sub>yx</sub> · b<sub>xy</sub> = r² ≤ 1, so if one b &gt; 1 the other is &lt; 1. All three (b<sub>yx</sub>, b<sub>xy</sub>, r) share one sign.</li>
  <li>r = ±1 ⇒ the lines coincide; r = 0 ⇒ they are perpendicular (y = ȳ and x = x̄). The smaller the angle, the stronger the correlation.</li>
  <li>Regression coefficients are unchanged by a change of origin but NOT by a change of scale: for U = aX + c, V = bY + d, b<sub>VU</sub> = (b/a) b<sub>YX</sub>.</li>
  <li>Y on X minimises <i>vertical</i> squared errors; X on Y minimises <i>horizontal</i> ones. That is why there are two different lines.</li></ul></section>`;
AA.ls = () => {
  const fit = P => { const n = P.length, X = P.map(p => p[0]), Y = P.map(p => p[1]), B = bivar(X, Y), num = n * B.Sxy - B.Sx * B.Sy, dx = n * B.Sxx - B.Sx * B.Sx, dy = n * B.Syy - B.Sy * B.Sy; return {mx:B.mx, my:B.my, byx:num / dx, bxy:num / dy, r:num / Math.sqrt(dx * dy)}; };
  const setRanges = () => { const P = LS.pts, xs = P.map(p => p[0]), ys = P.map(p => p[1]), Fit = fit(P), sy = Math.max(...ys) - Math.min(...ys) || 1, sx = Math.max(...xs) - Math.min(...xs) || 1, bR = 3 * Math.abs(Fit.byx) + sy / sx;
    $('#lsB').min = -bR; $('#lsB').max = bR; $('#lsB').step = 'any'; const aC = Fit.my - Fit.byx * Fit.mx; $('#lsA').min = aC - 2 * sy; $('#lsA').max = aC + 2 * sy; $('#lsA').step = 'any';
    LS.a = aC + sy * 0.6; LS.b = Fit.byx * 0.3; $('#lsA').value = LS.a; $('#lsB').value = LS.b; };
  const run = () => {
    LS.a = +$('#lsA').value; LS.b = +$('#lsB').value; $('#lsAv').textContent = fmt(LS.a, 2); $('#lsBv').textContent = fmt(LS.b, 3);
    const P = LS.pts, Fit = fit(P), xs = P.map(p => p[0]), ys = P.map(p => p[1]), padx = (Math.max(...xs) - Math.min(...xs)) * 0.15 || 1, pady = (Math.max(...ys) - Math.min(...ys)) * 0.25 || 1;
    const x0 = Math.min(...xs) - padx, x1 = Math.max(...xs) + padx, y0 = Math.min(...ys) - pady, y1 = Math.max(...ys) + pady;
    const W = Math.max(300, Math.min(760, $('#main').clientWidth - 44)), H = 360, L = 46, R = 14, T = 12, B = 30, X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => H - B - (y - y0) / (y1 - y0) * (H - B - T);
    let g = ''; niceTicks(y0, y1, 6).filter(t => t >= y0 && t <= y1).forEach(t => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 5}" y="${Y(t) + 4}" text-anchor="end">${fmt(t, 2)}</text>`);
    niceTicks(x0, x1, 7).filter(t => t >= x0 && t <= x1).forEach(t => g += `<text x="${X(t)}" y="${H - B + 16}" text-anchor="middle">${fmt(t, 2)}</text>`);
    g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/>`;
    let sse = 0; const pxPerY = (H - B - T) / (y1 - y0), pxPerX = (W - L - R) / (x1 - x0);
    P.forEach(([x, y]) => { const yh = LS.a + LS.b * x, e = y - yh; sse += e * e; const side = Math.abs(e) * pxPerY;
      g += `<rect x="${X(x)}" y="${Math.min(Y(y), Y(yh))}" width="${Math.min(side, W - R - X(x))}" height="${side}" style="fill:${e >= 0 ? 'var(--pos)' : 'var(--neg)'};fill-opacity:.13;stroke:${e >= 0 ? 'var(--pos)' : 'var(--neg)'};stroke-width:.8"/><line x1="${X(x)}" x2="${X(x)}" y1="${Y(y)}" y2="${Y(yh)}" style="stroke:${e >= 0 ? 'var(--pos)' : 'var(--neg)'};stroke-width:2"/>`; });
    const ln = (a, b, col, dash, w = 2.4) => `<line x1="${X(x0)}" y1="${Y(a + b * x0)}" x2="${X(x1)}" y2="${Y(a + b * x1)}" style="stroke:${col};stroke-width:${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
    if ($('#lsBoth').checked){ const aY = Fit.my - Fit.byx * Fit.mx; g += ln(aY, Fit.byx, 'var(--a2)', '7 4', 2); const k = 1 / Fit.bxy; g += `<line x1="${X(Fit.mx + Fit.bxy * (y0 - Fit.my))}" y1="${Y(y0)}" x2="${X(Fit.mx + Fit.bxy * (y1 - Fit.my))}" y2="${Y(y1)}" style="stroke:var(--a3);stroke-width:2" stroke-dasharray="3 4"/>`; g += `<circle cx="${X(Fit.mx)}" cy="${Y(Fit.my)}" r="6" style="fill:var(--hl);stroke:var(--ink)"/><text x="${X(Fit.mx) + 8}" y="${Y(Fit.my) - 8}" style="fill:var(--ink);font-weight:600">(x̄, ȳ)</text>`; }
    g += ln(LS.a, LS.b, 'var(--accent)');
    P.forEach(([x, y]) => g += `<circle cx="${X(x)}" cy="${Y(y)}" r="5.5" style="fill:var(--ink)"><title>(${x}, ${y})</title></circle>`);
    const aY = Fit.my - Fit.byx * Fit.mx; let best = 0; P.forEach(([x, y]) => { const e = y - aY - Fit.byx * x; best += e * e; });
    const eff = best / sse;
    $('#lsOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="least squares"><defs><clipPath id="lsclip"><rect x="0" y="0" width="${W - R}" height="${H - B + 20}"/></clipPath></defs><g clip-path="url(#lsclip)">${g}</g></svg>
     <p class="note"><span style="color:var(--accent)">― your line ŷ = ${fmt(LS.a, 2)} ${LS.b < 0 ? '−' : '+'} ${fmt(Math.abs(LS.b), 3)}x</span>${$('#lsBoth').checked ? ` · <span style="color:var(--a2)">- - Y on X: y = ${fmt(aY, 3)} ${Fit.byx < 0 ? '−' : '+'} ${fmt(Math.abs(Fit.byx), 4)}x</span> · <span style="color:var(--a3)">··· X on Y: x = ${fmt(Fit.mx - Fit.bxy * Fit.my, 3)} ${Fit.bxy < 0 ? '−' : '+'} ${fmt(Math.abs(Fit.bxy), 4)}y</span>` : ''}</p>
     <div class="stats-row"><div class="stat acc"><span>Your SSE = Σe²</span><b>${fmt(sse, 3)}</b></div><div class="stat a2"><span>Least possible SSE</span><b>${fmt(best, 3)}</b></div><div class="stat"><span>Your line vs best</span><b>${eff > 0.999 ? '✓ best line' : fmt(100 * eff, 1) + '%'}</b></div><div class="stat"><span>r · b<sub>yx</sub> · b<sub>xy</sub></span><b>${fmt(Fit.r, 3)} · ${fmt(Fit.byx, 3)} · ${fmt(Fit.bxy, 3)}</b></div></div>
     <p class="note">Each shaded square's area is e² for that point. Make the total area as small as you can, then press "Snap". Notice the best line goes through (x̄, ȳ) = (${fmt(Fit.mx, 2)}, ${fmt(Fit.my, 2)}), and Σe = 0 for it.</p>`;
  };
  const load = () => { const v = $('#lsS').value; $('#lsRl').style.display = v === 'r' ? '' : 'none';
    if (v === 'r'){ const r = +$('#lsR').value; $('#lsRv').textContent = r; const n = 14, pts = []; for (let i = 0; i < n; i++){ const x = rnd(0, 100) / 10, z = (Math.random() + Math.random() + Math.random() - 1.5) * 2; pts.push([x, 0]); pts[i].z = z; }
      const xs = pts.map(p => p[0]), m = SUM(xs) / n, s = Math.sqrt(SUM(xs.map(x => (x - m) ** 2)) / n); pts.forEach(p => p[1] = +(5 + 2 * (r * (p[0] - m) / s + Math.sqrt(1 - r * r) * p.z)).toFixed(1)); LS.pts = pts.map(p => [p[0], p[1]]); }
    else LS.pts = LSD[+v][1];
    setRanges(); run(); };
  $('#lsS').onchange = load; $('#lsR').oninput = load; $('#lsA').oninput = run; $('#lsB').oninput = run; $('#lsBoth').onchange = run;
  $('#lsSnap').onclick = () => { const P = LS.pts, n = P.length, B = bivar(P.map(p => p[0]), P.map(p => p[1])), b = (n * B.Sxy - B.Sx * B.Sy) / (n * B.Sxx - B.Sx * B.Sx); $('#lsB').value = b; $('#lsA').value = B.my - b * B.mx; run(); };
  load();
};

/* --- two lines solver --- */
RR.lines = () => `
 <section class="panel"><h2>Given two regression lines: the 5-step solver</h2>
  <p class="big-idea"><b>Big idea:</b> (1) solve the lines together → means. (2) Guess which is y on x, write it as y = …x and the other as x = …y. (3) Multiply the two slopes: ≤ 1 means your guess is right, &gt; 1 means swap. (4) r = ±√(product), same sign as the b's. (5) Use b<sub>yx</sub> = rσ<sub>y</sub>/σ<sub>x</sub> for an unknown σ.</p>
  <div class="ctrl"><span>Line 1: <input type="number" id="la1" value="-1" style="width:64px">x + <input type="number" id="lb1" value="2" style="width:64px">y = <input type="number" id="lc1" value="50" style="width:72px"></span></div>
  <div class="ctrl"><span>Line 2: <input type="number" id="la2" value="-2" style="width:64px">x + <input type="number" id="lb2" value="3" style="width:64px">y = <input type="number" id="lc2" value="10" style="width:72px"></span><label>Var(x) (optional) <input type="number" id="lvx" value="9" style="width:72px"></label></div>
  <div class="actions">${[['Ex 7/15', '-1 2 50 -2 3 10 9'], ['Ex 8', '20 -9 107 4 -5 -33 '], ['Ex 13', '3 -2 5 1 -4 7 '], ['Practice 23', '2 3 8 1 2 5 16'], ['Practice 24', '8 10 25 16 5 12 25'], ['MCQ 3', '9 5 74 1 4 34 ']].map(([n, v]) => `<button class="btn small" data-lp="${v}">${n}</button>`).join('')}</div>
  <div id="lOut"></div></section>`;
AA.lines = () => {
  const ids = ['la1', 'lb1', 'lc1', 'la2', 'lb2', 'lc2', 'lvx'];
  const run = () => { const v = ids.map(i => +$('#' + i).value), L1 = v.slice(0, 3), L2 = v.slice(3, 6), vx = v[6];
    if (!L1[0] || !L1[1] || !L2[0] || !L2[1] || L1[0] * L2[1] - L2[0] * L1[1] === 0){ $('#lOut').innerHTML = '<p class="trap">Each line needs both x and y terms, and the lines must not be parallel.</p>'; return; }
    const ex = buildEx({tpl:T10.lines, p:{L1, L2, ask:vx > 0 ? 'sy' : 'r', varx:vx > 0 ? vx : undefined}});
    const b1 = -L1[0] / L1[1], b2 = -L2[1] / L2[0], b3 = -L2[0] / L2[1], b4 = -L1[1] / L1[0], bad = b1 * b2 > 1 && b3 * b4 > 1;
    $('#lOut').innerHTML = bad ? '<p class="trap">Neither arrangement gives a product ≤ 1: these cannot both be regression lines.</p>' : `<ol class="steps">${ex.steps.map((s, i) => `<li class="${i === ex.steps.length - 1 ? 'final' : ''}">${s}</li>`).join('')}</ol>`; };
  ids.forEach(i => $('#' + i).oninput = run);
  $$('[data-lp]').forEach(b => b.onclick = () => { b.dataset.lp.split(' ').forEach((v, i) => $('#' + ids[i]).value = v); run(); });
  run();
};

RR.which = () => `<section class="panel"><h2>Which line? Which measure?</h2><div class="actions"><button class="btn small sel" data-tdk="line">Y on X or X on Y?</button><button class="btn small" data-tdk="meas">Which measure / method?</button></div><div id="tw"></div></section>`;
AA.which = () => { $$('[data-tdk]').forEach(b => b.onclick = () => { TD = b.dataset.tdk; $$('[data-tdk]').forEach(x => x.classList.toggle('sel', x === b)); twStart(); }); twStart(); };
function twStart(){ TO = shuffle(TR10[TD].items.map((_, k) => k)); TI = 0; TS = {right:0, done:0, streak:0}; twRender(); }
function twRender(){
  const box = $('#tw'); if (!box) return; const D = TR10[TD];
  if (TI >= TO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${TS.right}/${TS.done}.</b></div><div class="actions"><button class="btn primary" id="twAgain">Play again</button></div>`; $('#twAgain').onclick = twStart; return; }
  const [q] = D.items[TO[TI]];
  box.innerHTML = `<div class="actions"><span class="badge">${TI + 1} / ${D.items.length}</span><span class="badge ok">Correct: ${TS.right}</span><span class="badge big">Streak: ${TS.streak}</span></div><p style="font-size:18px">${q}</p><div class="actions">${D.opts.map((o, k) => `<button class="btn two" data-k="${k}">${o}</button>`).join('')}</div><div id="twWhy"></div>`;
  $$('.two', box).forEach(b => b.onclick = () => { if ($('#twWhy').innerHTML) return; const [, a, why] = D.items[TO[TI]], k = +b.dataset.k; TS.done++;
    if (k === a){ TS.right++; TS.streak++; b.classList.add('sel'); } else { TS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.two[data-k="${a}"]`, box).classList.add('sel'); }
    $('#twWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${D.opts[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="twNext">Next</button></div>`;
    $('#twNext').onclick = () => { TI++; twRender(); }; });
}

let EXF10 = 'all';
RR.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX10.length} questions from the CBSE book across Chapters 10, 11 and 12, including the corrected versions of book slips. Rounded answers are accepted (e.g. 0.98 for 0.977).</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS10)].map(([k, v]) => `<button class="btn small ${EXF10 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS10).filter(([k]) => GEN10[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX10.filter(e => EXF10 === 'all' || e.topic === EXF10).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS10[e.topic]}, e)))).join('')}</div>`;
AA.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF10 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx10(b.dataset.gen), {fresh:true})));
};
RR.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AA.quiz = () => quizStart();
RR.sheet = () => `
 <section class="panel"><h2>Formula sheet: Dispersion &amp; percentiles (Ch 10)</h2>
  <div class="formula"><span class="f">Range = Max − Min; coeff = (Max − Min)/(Max + Min)</span><span class="f">QD = (Q₃ − Q₁)/2; coeff = (Q₃ − Q₁)/(Q₃ + Q₁)</span><span class="f">Q₁ = (n + 1)/4 th (ungrouped) · l + (n/4 − cf)h/f (grouped)</span><span class="f">MD = Σf|x − A|/N</span><span class="f">σ² = Σ(x − x̄)²/n = Σx²/n − x̄²</span><span class="f">σ = (h/N)√[NΣfy² − (Σfy)²]</span><span class="f">CV = σ/x̄ × 100</span><span class="f">PR = 100 − (100R − 50)/N</span><span class="f">PR = (B + ½E)/N × 100</span><span class="f">PR = (100/N)(cf + x·f/h)</span></div>
  ${table(['Change to every x', 'Mean', 'Range, QD, MD, SD', 'Variance'], [['x ± k', '± k', 'no change', 'no change'], ['k·x', '× k', '× |k|', '× k²'], ['x ÷ k', '÷ k', '÷ |k|', '÷ k²']], {txt:true})}</section>
 <section class="panel"><h2>Correlation (Ch 11)</h2>
  <div class="formula"><span class="f">r = Σxy/√(Σx²Σy²) (deviations from means)</span><span class="f">r = [nΣXY − ΣXΣY]/[√(nΣX² − (ΣX)²)·√(nΣY² − (ΣY)²)]</span><span class="f">assumed mean: same with dx, dy</span><span class="f">r<sub>s</sub> = 1 − 6Σd²/[n(n² − 1)]</span><span class="f">ties: add (m³ − m)/12 per group (2 → 0.5, 3 → 2, 4 → 5)</span><span class="f">r² = explained variation</span></div></section>
 <section class="panel"><h2>Regression (Ch 12)</h2>
  ${table(['', 'Y on X', 'X on Y'], [['Equation', 'Y − Ȳ = b<sub>yx</sub>(X − X̄)', 'X − X̄ = b<sub>xy</sub>(Y − Ȳ)'], ['Use to estimate', 'Y for a given X', 'X for a given Y'], ['b from r, σ', 'b<sub>yx</sub> = rσ<sub>y</sub>/σ<sub>x</sub>', 'b<sub>xy</sub> = rσ<sub>x</sub>/σ<sub>y</sub>'], ['b from deviations', 'Σxy/Σx²', 'Σxy/Σy²'], ['b from actual values', '(nΣXY − ΣXΣY)/(nΣX² − (ΣX)²)', '(nΣXY − ΣXΣY)/(nΣY² − (ΣY)²)'], ['Minimises', 'vertical squared errors', 'horizontal squared errors']], {txt:true})}
  <div class="formula"><span class="f">Normal eqns: Σy = na + bΣx; Σxy = aΣx + bΣx²</span><span class="f">a = ȳ − b x̄</span><span class="f">r = ±√(b<sub>yx</sub>b<sub>xy</sub>)</span><span class="f">b<sub>VU</sub> = (b/a)b<sub>YX</sub> for U = aX + c, V = bY + d</span></div></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Not sorting before quartiles/median; using n/4 for ungrouped (use (n + 1)/4) or (n + 1)/4 for grouped (use n/4).</li><li>l must be the class boundary (44.5, not 45); cf is of the PRECEDING class.</li>
  <li>Reading a cumulative table as plain frequencies (Practice 16).</li><li>Losing a sign: −ΣdxΣdy with Σdy negative becomes +.</li><li>|r| &gt; 1 or b<sub>yx</sub>·b<sub>xy</sub> &gt; 1 means an arithmetic error.</li>
  <li>Using the Y-on-X line to estimate X; swapping the σ's; forgetting to square-root a variance.</li><li>Assumed-mean method: the mean is a + Σd/n, not a.</li>
  <li>Book slips: Ex 5 (P/E) d<sub>y</sub> for y = 40 is +10, so b<sub>yx</sub> = 0.565; Q16 key 37.56 does not match the data (≈ 33.7); grouped QD divisor is f = 7.</li></ul></section>`;

LAB.examples = EX10;
