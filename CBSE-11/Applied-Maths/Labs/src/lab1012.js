/* ================= Chapters 10–12 · Dispersion, Correlation, Regression ================= */
const SUM = a => a.reduce((s, x) => s + x, 0);
const f2 = (x, d = 2) => fmt(x, d);
const f4 = x => fmt(x, 4);
const XBAR = '<span style="text-decoration:overline">x</span>', YB = '<span style="text-decoration:overline">y</span>';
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
      steps:[`Mean ${XBAR} = ${F('Σx', 'n')} = ${F(f2(SUM(xs)), n)} = ${f2(m)}`, `Deviations x − ${XBAR}: ${d.map(v => f2(v)).join(', ')} (check: they add to 0)`, `Squares (x − ${XBAR})²: ${d2.map(v => f2(v)).join(', ')} ⇒ Σ(x − ${XBAR})² = ${f2(S)}`, `σ² = ${F(`Σ(x − ${XBAR})²`, 'n')} = ${F(f2(S), n)} = ${f2(v)}`].concat(ask === 'sd' ? [`σ = √${f2(v)} = ${f2(sd)}`] : []).concat([`Answer: <b>${ask === 'var' ? 'σ² = ' + f2(v) : 'σ = ' + f2(sd)}${unit}</b>`]),
      ans, ansText:f2(ans), tol:0.004};
  },
  mdU({xs, about}){
    const n = xs.length, s = sortA(xs), c = about === 'mean' ? SUM(xs) / n : median(s), ad = xs.map(x => Math.abs(x - c)), md = SUM(ad) / n;
    return {given:[`Data: ${xs.join(', ')}`], find:`Mean deviation about the ${about}`,
      steps:[about === 'mean' ? `Mean = ${F(SUM(xs), n)} = ${f2(c)}` : `Arrange: ${s.join(', ')}; n = ${n} ⇒ median = ${n % 2 ? `${(n + 1) / 2}th value` : `average of ${n / 2}th and ${n / 2 + 1}th values`} = ${f2(c)}`, `Absolute deviations |x − ${f2(c)}|: ${ad.map(v => f2(v)).join(', ')} ⇒ sum = ${f2(SUM(ad))}`, `MD = ${F(`Σ|x − ${about === 'mean' ? XBAR : 'M'}|`, 'n')} = ${F(f2(SUM(ad)), n)}`, `Answer: <b>${f2(md)}</b>`],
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
    const lab = method === 'actual' ? ['X', 'Y'] : method === 'direct' ? ['x = X − ' + XBAR, 'y = Y − ' + YB] : [`dx = X − ${ax}`, `dy = Y − ${ay}`];
    const rows = X.map((x, i) => [x, Y[i], B.dx[i], B.dy[i], B.dx[i] * B.dx[i], B.dy[i] * B.dy[i], B.dx[i] * B.dy[i]]);
    const head = method === 'actual' ? ['X', 'Y', 'X²', 'Y²', 'XY'] : ['X', 'Y', lab[0], lab[1], lab[0].split(' ')[0] + '²', lab[1].split(' ')[0] + '²', lab[0].split(' ')[0] + lab[1].split(' ')[0]];
    const tbl = method === 'actual' ? miniTable(head, rows.map(r => [r[0], r[1], r[4], r[5], r[6]]).concat([[f2(B.Sx), f2(B.Sy), f2(B.Sxx), f2(B.Syy), f2(B.Sxy)].map(v => `<b>${v}</b>`)])) : miniTable(head, rows.map(r => r.map(v => f2(v))).concat([['Σ', '', f2(B.Sx), f2(B.Sy), f2(B.Sxx), f2(B.Syy), f2(B.Sxy)].map(v => `<b>${v}</b>`)]));
    const why = method === 'direct' ? `Means ${XBAR} = ${f2(B.mx)}, ${YB} = ${f2(B.my)} are whole numbers ⇒ direct method.` : method === 'actual' ? 'Small numbers ⇒ actual-value formula.' : `Large values ⇒ assumed means a<sub>x</sub> = ${ax}, a<sub>y</sub> = ${ay}.`;
    const fml = method === 'direct' ? `r = ${F('Σxy', '√(Σx² · Σy²)')} = ${F(f2(B.Sxy), `√(${f2(B.Sxx)} × ${f2(B.Syy)})`)}` : `r = ${F('nΣXY − ΣXΣY', '√(nΣX² − (ΣX)²) · √(nΣY² − (ΣY)²)')}`.replace(/X/g, method === 'assumed' ? 'd<sub>x</sub>' : 'X').replace(/Y/g, method === 'assumed' ? 'd<sub>y</sub>' : 'Y');
    const sub = method === 'direct' ? `= ${F(f2(B.Sxy), f2(Math.sqrt(d1 * d2)))}` : `= ${F(`${n}(${f2(B.Sxy)}) − ${pr(B.Sx)}(${f2(B.Sy)})`, `√(${n}(${f2(B.Sxx)}) − ${pr(B.Sx)}²) · √(${n}(${f2(B.Syy)}) − ${pr(B.Sy)}²)`)} = ${F(f2(num), `√${f2(d1)} · √${f2(d2)}`)}`;
    const deg = Math.abs(r) > 0.9 ? 'very high' : Math.abs(r) > 0.75 ? 'high' : Math.abs(r) > 0.5 ? 'moderate' : Math.abs(r) > 0.25 ? 'low' : 'very low';
    return {given:[`X: ${X.join(', ')}`, `Y: ${Y.join(', ')}`], find:"Karl Pearson's r",
      steps:[why, tbl, fml, sub, `Answer: <b>r = ${fmt(r, 3)}</b>: ${deg} ${r >= 0 ? 'positive' : 'negative'} correlation`],
      ans:r, ansText:fmt(r, 3), tol:0.006};
  },
  spear({X, Y, labX = 'X', labY = 'Y', given = false}){
    const n = X.length, Rx = given ? X.slice() : ranksDesc(X), Ry = given ? Y.slice() : ranksDesc(Y), d = Rx.map((v, i) => v - Ry[i]), D2 = SUM(d.map(v => v * v)), tg = tieGroups(X).concat(tieGroups(Y)), CF = SUM(tg.map(m => (m * m * m - m) / 12)), rs = 1 - 6 * (D2 + CF) / (n * (n * n - 1));
    return {given:[`${labX}: ${X.join(', ')}`, `${labY}: ${Y.join(', ')}`], find:"Spearman's rank correlation",
      steps:[given ? `The ranks are given (1 = best): use them as they are, no re-ranking. ${tg.length ? 'Shared ranks get a correction factor.' : 'No ties.'}` : `Rank both in descending order (largest = 1). ${tg.length ? 'Tied values get the average of the ranks they would occupy.' : 'No ties.'}`, given ? miniTable(['Item', `R₁ (${labX})`, `R₂ (${labY})`, 'd = R₁ − R₂', 'd²'], X.map((x, i) => [i + 1, f2(Rx[i]), f2(Ry[i]), f2(d[i]), f2(d[i] * d[i])]).concat([['', '', '', `<b>${f2(SUM(d))}</b>`, `<b>${f2(D2)}</b>`]])) : miniTable([labX, labY, 'R₁', 'R₂', 'd', 'd²'], X.map((x, i) => [x, Y[i], f2(Rx[i]), f2(Ry[i]), f2(d[i]), f2(d[i] * d[i])]).concat([['', '', '', '', `<b>${f2(SUM(d))}</b>`, `<b>${f2(D2)}</b>`]])),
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
      if (est.x != null){ const y = my + byx * (est.x - mx); st.push(`Means: ${XBAR} = ${f2(mx)}, ${YB} = ${f2(my)}. Y on X: Y − ${f2(my)} = ${f4(byx)}(X − ${f2(mx)})`, `X = ${est.x}: Y = ${f2(my)} + ${f4(byx)} × ${pr(est.x - mx)} = ${f2(y)}`); ans = y; at = f2(y); }
      else { const x = mx + bxy * (est.y - my); st.push(`To estimate X use X on Y. Means: ${XBAR} = ${f2(mx)}, ${YB} = ${f2(my)}. X − ${f2(mx)} = ${f4(bxy)}(Y − ${f2(my)})`, `Y = ${est.y}: X = ${f2(mx)} + ${f4(bxy)} × ${pr(est.y - my)} = ${f2(x)}`); ans = x; at = f2(x); } }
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
    const st = [`Lines: (1) ${show(L1)}, (2) ${show(L2)}`, `Means: both lines pass through (${XBAR}, ${YB}). Solving: ${XBAR} = ${fr(mx)}, ${YB} = ${fr(my)}`];
    const tryTxt = `Assume (1) is y on x: y = … ${byx < 0 ? '−' : '+'} ${fr(Math.abs(byx))}x ⇒ b<sub>yx</sub> = ${fr(byx)}; (2) is x on y: x = … ${bxy < 0 ? '−' : '+'} ${fr(Math.abs(bxy))}y ⇒ b<sub>xy</sub> = ${fr(bxy)}. Product = ${fr(byx * bxy)}`;
    if (byx * bxy > 1 + 1e-9){ st.push(tryTxt + ' > 1 ✗, so swap.'); byx = -a2 / b2; bxy = -b1 / a1; yOnX = 2; st.push(`So (2) is y on x: b<sub>yx</sub> = ${fr(byx)}; (1) is x on y: b<sub>xy</sub> = ${fr(bxy)}. Product = ${fr(byx * bxy)} ≤ 1 ✓`); }
    else st.push(tryTxt + ' ≤ 1 ✓ (assumption correct)');
    const r = Math.sign(byx) * Math.sqrt(byx * bxy);
    st.push(`r = ${byx < 0 ? '−' : '+'}√(b<sub>yx</sub> · b<sub>xy</sub>) = ${byx < 0 ? '−' : ''}√${fr(byx * bxy)} = ${f4(r)} (same sign as the b's)`);
    let ans = r, at = f4(r), find = 'r';
    if (ask === 'mx'){ ans = mx; at = fr(mx); find = XBAR; } if (ask === 'my'){ ans = my; at = fr(my); find = YB; }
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
    const L1 = [-byx * pb[1], pb[1], (my - byx * mx) * pb[1]].map(Math.round), L2 = [qb[1], -bxy * qb[1], (mx - bxy * my) * qb[1]].map(Math.round), ord = Math.random() < 0.5, A = ord ? L1 : L2, B = ord ? L2 : L1, ask = pick(['r', 'mx', 'my']);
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
  <li>Book slips: Ex 5 (P/E) d<sub>y</sub> for y = 40 is +10, so b<sub>yx</sub> = 0.565; Q16 key 37.56 does not match the data (≈ 33.7); grouped QD divisor is f = 7; CYP 11.1 Q4 r = 0.818 (key 0.817); CYP 11.2 Q5 r<sub>s</sub> = 0.929 (key 0.9); Case Study 2 r = 0.959, r<sub>s</sub> = 0.964 (key 0.97, 0.98); CYP 12.1 Q3 totals are impossible (nΣd<sub>y</sub>² − (Σd<sub>y</sub>)² &lt; 0), so b<sub>xy</sub> = −0.614 in the key cannot be right (b<sub>yx</sub> = 0.732 is).</li></ul></section>`;

LAB.examples = EX10;

/* =====================================================================================================
   UPGRADE 2026-12-06 · every concept tab gets (1) a ▶ Play scene that builds the working, (2) an example
   dropdown (xbox) whose items load into that scene, (3) "Commerce in action" cards.
   Items are made by the SAME T10 templates as the Worked examples tab: X10(kind, p, {t, tag, q, s, biz}) keeps
   kind + p on the item, so tests/test10.py recomputes every answer from p (book items also by their EX10 id).
   Scenes (id = xbox id): ds dispersion · pk percentile rank · rc correlation (table tab) · rg regression (ls tab) ·
   ln two regression lines (lines tab). SC10[id].draw(s, t) draws frame t ∈ [0, 1] and returns the value the picture
   ends on; the test checks it equals the item's answer.
   ===================================================================================================== */
const ph10 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease10 = u => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
const svg10 = (W, H, inner, aria) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}" style="width:100%;height:auto;font-family:var(--f-mono);font-size:13px">${inner}</svg>`;
const st10 = (l, v, c = '') => `<div class="stat ${c}"><span>${l}</span><b${String(v).length > 10 ? ' style="font-size:15px;overflow-wrap:anywhere"' : ''}>${v}</b></div>`;
const strip10 = h => String(h).replace(/<[a-zA-Z\/][^>]*>/g, '');
const num10 = v => Number.isInteger(v) ? fmt(v, 0) : fmt(v, 4);
const KIND10 = f => Object.keys(T10).find(k => T10[k] === f);
const COL10 = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--accent)', 'var(--neg)', 'var(--pos)'];
const txt10 = (x, y, s, o = '') => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${o}>${s}</text>`;
const SC10 = {}, ST10 = {};
const scene10 = (sec, label) => `${player(sec, label)}<div class="scene"><div id="${sec}G"></div><div id="${sec}R" style="display:flex;flex-direction:column;gap:8px;min-width:0"></div></div>`;
function mount10(sec, s){
  if (s) ST10[sec] = JSON.parse(JSON.stringify(s)); else if (!ST10[sec]) ST10[sec] = SC10[sec].def();
  if (!document.getElementById(sec + 'G')) return;
  if (PLAY[sec]) PLAY[sec].on = false;
  const st = ST10[sec]; playLoop(sec, SC10[sec].secs || 6, t => { SC10[sec].val = SC10[sec].draw(st, t); }, 1);
}
const load10 = sec => it => { if (it.s) mount10(sec, it.s); };
/* item builders: X10 from a template, XE10 from an EX10 example (same numbers), XG10 from a generator */
const X10 = (kind, p, o = {}) => { const r = T10[kind](p), steps = r.steps.slice(); if (o.note) steps.splice(steps.length - 1, 0, o.note);
  return Object.assign({tag:'Book', kind, p, steps, ans:r.ans, ansText:r.ansText}, o); };
const XE10 = (id, sOf, o = {}) => { const e = EX10.find(x => x.id === id), kind = KIND10(e.tpl);
  return X10(kind, e.p, Object.assign({q:e.q, ex:id, s:o.s || (kind === 'custom' ? null : sOf(kind, e.p))}, o)); };
const XG10 = (g, sOf) => { const kind = KIND10(g.tpl), r = g.tpl(g.p), t = strip10(g.q); return {t:t.length > 62 ? t.slice(0, 60) + '…' : t, tag:'New', q:g.q, kind, p:g.p, steps:r.steps, ans:r.ans, ansText:r.ansText, s:sOf(kind, g.p)}; };
const XC10 = (o, ans, steps, s) => X10('custom', {given:o.given || [], find:o.find || 'answer', ans, ansText:o.ansText || fmt(ans, 4), steps}, Object.assign({s}, o));
const biz10 = cards => `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${cards.map(([t, h]) => bizCard(t, h)).join('')}</div></section>`;
const exh10 = '<h3 style="margin-top:14px">Examples: pick one and it loads into the picture above</h3>';
const gen10 = (make, sOf, ok = r => isFinite(r.ans)) => () => { for (let k = 0; k < 60; k++){ const g = make(), r = g.tpl(g.p); if (ok(r)) return XG10(g, sOf); } return XG10(make(), sOf); };

/* ---------- shared drawing helpers ---------- */
function ledger10(rows, t){
  const W = 520, n = rows.length, rh = 34, H = 34 + rh * n + 40, runs = []; let run = 0;
  rows.forEach(([, v, op], i) => { run = !i || !op ? v : op === '+' ? run + v : op === '−' ? run - v : op === '×' ? run * v : op === '÷' ? run / v : op === '√' ? Math.sqrt(run) : op === '²' ? run * run : v; runs.push(run); });
  const shown = (r, i) => r[2] === '√' ? '√ → ' + num10(runs[i]) : r[2] === '²' ? '² → ' + num10(runs[i]) : r[2] === '=' ? '⇒ ' + num10(r[1]) : (i && r[2] ? r[2] + ' ' : '') + num10(r[1]);
  const ml = Math.max(...rows.map(r => r[0].length)), mv = Math.max(...rows.map((r, i) => shown(r, i).length)), fs = Math.min(14, 492 / ((ml + mv + 3) * 0.62));
  let g = txt10(10, 18, 'the working, one line at a time', 'style="fill:var(--muted);font-size:12px"'), last = -1;
  rows.forEach((r, i) => { const a = ph10(t, i / n * 0.85, (i + 0.7) / n * 0.85); if (a <= 0) return; last = i; const y = 28 + rh * i;
    g += `<g opacity="${a.toFixed(2)}"><rect x="4" y="${y}" width="${W - 8}" height="${rh - 6}" rx="7" style="fill:${COL10[i % 4]};fill-opacity:.12"/>${txt10(12, y + rh / 2 + 2, r[0], `style="font-size:${fs.toFixed(1)}px;fill:var(--ink)"`)}${txt10(W - 12, y + rh / 2 + 2, shown(r, i), `text-anchor="end" style="font-size:${fs.toFixed(1)}px;font-weight:700;fill:var(--ink)"`)}</g>`; });
  const yT = 28 + rh * n + 4, done = t >= 0.9;
  g += `<line x1="4" x2="${W - 4}" y1="${yT}" y2="${yT}" style="stroke:var(--ink);stroke-width:1.2"/>${txt10(12, yT + 24, done ? 'Result' : 'Running value', 'style="font-weight:700;fill:var(--ink)"')}${txt10(W - 12, yT + 24, last < 0 ? '…' : num10(runs[last]) + (done ? '' : ' …'), 'text-anchor="end" style="font-weight:700;font-size:17px;fill:var(--accent)"')}`;
  return {svg:svg10(W, H, g, 'calculation building up'), val:runs[n - 1]};
}
const rng10 = (vals, f = 0.1) => { const lo = Math.min(...vals), hi = Math.max(...vals), p = (hi - lo) * f || Math.max(1, Math.abs(lo) * 0.1); return [lo - p, hi + p]; };
function plot10(xr, yr, lab = ['x', 'y'], W = 520, H = 300){
  const [x0, x1] = xr, [y0, y1] = yr, L = 50, R = 14, T = 14, B = 34, X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => H - B - (y - y0) / (y1 - y0) * (H - B - T);
  let g = '';
  niceTicks(y0, y1, 5).filter(v => v >= y0 && v <= y1).forEach(v => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/>${txt10(L - 5, Y(v) + 4, fmt(v, 2), 'text-anchor="end" style="fill:var(--muted);font-size:11px"')}`);
  niceTicks(x0, x1, 6).filter(v => v >= x0 && v <= x1).forEach(v => g += txt10(X(v), H - B + 15, fmt(v, 2), 'text-anchor="middle" style="fill:var(--muted);font-size:11px"'));
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/>${txt10(W - R, H - 4, lab[0], 'text-anchor="end" style="fill:var(--muted);font-size:12px;font-weight:700"')}${txt10(L + 6, T + 10, lab[1], 'style="fill:var(--muted);font-size:12px;font-weight:700"')}`;
  return {X, Y, g, W, H, L, R, T, B, x0, x1, y0, y1};
}
/* the part of a x + b y = c inside the window (two end points), or null */
function clipLine10(a, b, c, x0, x1, y0, y1){
  const P = [], e = 1e-9 * (Math.abs(x1 - x0) + Math.abs(y1 - y0));
  if (b) [x0, x1].forEach(x => { const y = (c - a * x) / b; if (y >= y0 - e && y <= y1 + e) P.push([x, y]); });
  if (a) [y0, y1].forEach(y => { const x = (c - b * y) / a; if (x >= x0 - e && x <= x1 + e) P.push([x, y]); });
  if (P.length < 2) return null; let best = [P[0], P[1]], dm = -1;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++){ const d = (P[i][0] - P[j][0]) ** 2 + (P[i][1] - P[j][1]) ** 2; if (d > dm){ dm = d; best = [P[i], P[j]]; } }
  return best;
}
/* line a x + b y = c drawn growing out of the point M (fraction a0 of its full length) */
function lineG10(F, abc, M, a0, style){
  const seg = clipLine10(abc[0], abc[1], abc[2], F.x0, F.x1, F.y0, F.y1); if (!seg || a0 <= 0) return '';
  const [p, q] = seg.map(E => [M[0] + (E[0] - M[0]) * a0, M[1] + (E[1] - M[1]) * a0]);
  return `<line x1="${F.X(p[0]).toFixed(1)}" y1="${F.Y(p[1]).toFixed(1)}" x2="${F.X(q[0]).toFixed(1)}" y2="${F.Y(q[1]).toFixed(1)}" style="${style}"/>`;
}
const gauge10 = (r, show) => `<svg viewBox="0 0 260 46" style="width:100%;max-width:300px;height:auto;font-family:var(--f-mono);font-size:11px" role="img" aria-label="r on the scale from −1 to 1"><rect x="10" y="14" width="240" height="10" rx="5" style="fill:var(--muted);fill-opacity:.18"/><rect x="10" y="14" width="120" height="10" rx="5" style="fill:var(--neg);fill-opacity:.15"/><rect x="130" y="14" width="120" height="10" rx="5" style="fill:var(--pos);fill-opacity:.15"/>${[-1, -0.5, 0, 0.5, 1].map(v => txt10(130 + v * 120, 40, fmt(v, 1), 'text-anchor="middle" style="fill:var(--muted)"')).join('')}${show ? `<circle cx="${(130 + Math.max(-1, Math.min(1, r)) * 120).toFixed(1)}" cy="19" r="7" style="fill:${r >= 0 ? 'var(--pos)' : 'var(--neg)'};stroke:var(--ink)"/>` : ''}</svg>`;
const degree10 = r => { const a = Math.abs(r); return a > 0.999999 ? 'perfect' : a > 0.9 ? 'very high' : a > 0.75 ? 'high' : a > 0.5 ? 'moderate' : a > 0.25 ? 'low' : 'very low'; };

/* ---------- three small templates for percentile rank (used by the dropdown and its generator) ---------- */
T10.prRank = ({N, R}) => { const v = 100 - (100 * R - 50) / N;
  return {given:[`N = ${N}`, `rank R = ${R} from the top`], find:'Percentile rank', steps:[`Rank ${R} from the top in a group of ${N} ⇒ ${N - R} people are below; the student counts as half`, `PR = 100 − ${F('100R − 50', 'N')} = 100 − ${F(`${100 * R} − 50`, N)} = 100 − ${f2((100 * R - 50) / N)}`, `Check: ${F(`${N - R} + ½`, N)} × 100 = ${f2(v)} ✓`, `Answer: <b>${f2(v)}</b>`], ans:v, ansText:f2(v), tol:0.003}; };
T10.prTie = ({xs, v}) => { const N = xs.length, B = xs.filter(x => x < v).length, E = xs.filter(x => x === v).length, P = (B + E / 2) / N * 100;
  return {given:[`Scores: ${xs.join(', ')}`, `N = ${N}`], find:`PR of ${v}`, steps:[`Arrange in ascending order: ${sortA(xs).join(', ')}`, `Scores below ${v}: B = ${B}; scores equal to ${v}: E = ${E}`, `PR = ${F('B + ½E', 'N')} × 100 = ${F(`${B} + ${f2(E / 2)}`, N)} × 100`, `Answer: <b>${f2(P)}</b>`], ans:P, ansText:f2(P), tol:0.003}; };
T10.prGrp = ({l, cf, f, h, N, v}) => { const x = v - l, P = 100 / N * (cf + x / h * f);
  return {given:[`l = ${l}, cf = ${cf}, f = ${f}, h = ${h}, N = ${N}`], find:`PR of ${v}`, steps:[`${v} lies in the class ${l}–${l + h}: l = ${l}, cf before it = ${cf}, f = ${f}, h = ${h}`, `x = ${v} − ${l} = ${f2(x)} ⇒ the part of the class below ${v} is ${F(f2(x), h)} × ${f} = ${f2(x / h * f)}`, `PR = ${F(100, 'N')}(cf + ${F('x', 'h')} × f) = ${F(100, N)}(${cf} + ${f2(x / h * f)}) = ${F(100, N)} × ${f2(cf + x / h * f)}`, `Answer: <b>${f2(P)}</b>`], ans:P, ansText:f2(P), tol:0.003}; };

/* =========================== TABLE tab · scene ds: deviations from the centre, quartiles, grouped σ =========================== */
function devDraw10(s, t){
  const xs = s.xs, n = xs.length, md = s.m === 'md', c = md && s.about === 'median' ? median(sortA(xs)) : SUM(xs) / n;
  const d = xs.map(x => x - c), w = md ? d.map(Math.abs) : d.map(v => v * v), S = SUM(w), spread = md ? S / n : Math.sqrt(S / n), res = md || s.ask === 'var' ? S / n : Math.sqrt(S / n);
  const [a0, a1] = rng10(xs.concat([c - spread, c + spread]), 0.05), W = 520, L = 16, R = 396, rh = Math.min(22, 230 / n), top = 30, X = v => L + (v - a0) / (a1 - a0) * (R - L), yA = top + n * rh + 6;
  const cl = md && s.about === 'median' ? 'M' : 'x̄', ca = ph10(t, 0.18, 0.3), ba = ph10(t, 0.82, 0.95);
  let g = txt10(10, 16, `one row per value · the bar is its distance from ${md && s.about === 'median' ? 'the median' : 'the mean'}`, 'style="fill:var(--muted);font-size:12px"'), run = 0;
  if (ba > 0) g += `<rect x="${X(c - spread).toFixed(1)}" y="${top - 6}" width="${(X(c + spread) - X(c - spread)).toFixed(1)}" height="${(yA - top + 6).toFixed(1)}" style="fill:var(--accent);fill-opacity:${(0.13 * ba).toFixed(3)}"/>`;
  xs.forEach((x, i) => { const y = top + i * rh + rh / 2, da = ph10(t, 0.02 + 0.14 * i / n, 0.06 + 0.14 * i / n), a = ph10(t, 0.3 + 0.5 * i / n, 0.3 + 0.5 * (i + 0.8) / n);
    g += `<line x1="${L}" x2="${R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:var(--muted);stroke-opacity:.15"/>`;
    if (a > 0){ const xe = x + (c - x) * a; g += `<line x1="${X(x).toFixed(1)}" x2="${X(xe).toFixed(1)}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:${d[i] >= 0 ? 'var(--pos)' : 'var(--neg)'};stroke-width:${Math.max(2, rh * 0.38).toFixed(1)};stroke-opacity:.75"/>`; }
    if (da > 0) g += `<circle cx="${X(x).toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.min(6, rh * 0.3).toFixed(1)}" style="fill:var(--ink);opacity:${da.toFixed(2)}"/>`;
    if (a >= 1){ run += w[i]; g += txt10(R + 8, y + 4, `${md ? '|d|' : 'd²'} = ${f2(w[i])}`, `style="fill:var(--ink);font-size:${Math.min(12, rh * 0.62).toFixed(1)}px"`); }
    else if (da > 0) g += txt10(R + 8, y + 4, `x = ${x}`, `style="fill:var(--muted);font-size:${Math.min(12, rh * 0.62).toFixed(1)}px"`); });
  if (ca > 0) g += `<line x1="${X(c).toFixed(1)}" x2="${X(c).toFixed(1)}" y1="${top - 8}" y2="${(top - 8 + (yA - top + 8) * ca).toFixed(1)}" style="stroke:var(--accent);stroke-width:2.4"/>`;
  g += `<line class="axis" x1="${L}" x2="${R}" y1="${yA}" y2="${yA}"/>`;
  niceTicks(a0, a1, 6).filter(v => v >= a0 && v <= a1).forEach(v => g += txt10(X(v), yA + 15, fmt(v, 2), 'text-anchor="middle" style="fill:var(--muted);font-size:11px"'));
  if (ca >= 1) g += txt10(Math.min(R - 30, Math.max(L + 30, X(c))), yA + 32, `${cl} = ${f2(c)}`, 'text-anchor="middle" style="fill:var(--accent);font-weight:700"');
  if (ba >= 1) g += txt10(R + 8, yA + 32, `${cl} ± ${md ? 'MD' : 'σ'}`, 'style="fill:var(--accent);font-size:12px"');
  const lab = md ? 'MD' : s.ask === 'var' ? 'σ²' : 'σ';
  const side = `<div class="stats-row">${st10(`centre ${cl}`, ca >= 1 ? f2(c) : '…', 'a1')}${st10(md ? 'Σ|d|' : 'Σd²', t >= 0.3 ? f2(run) + (t < 0.8 ? ' …' : '') : '…', 'a2')}${st10(lab, t >= 0.9 ? f2(res) : '…', 'acc')}</div>
    <p class="note" style="margin:0">${md ? `MD = Σ|d| ÷ n = ${t >= 0.9 ? `${f2(S)} ÷ ${n}` : '…'}. The shaded band is ${cl} ± MD.` : `σ² = Σd² ÷ n${t >= 0.9 ? ` = ${f2(S)} ÷ ${n} = ${f2(S / n)}` : ''}; σ = √σ². The shaded band is x̄ ± σ: most values sit inside it.`}</p>`;
  return {svg:svg10(W, yA + 42, g, 'deviations from the centre'), val:res, side};
}
function qdDraw10(s, t){
  const xs = s.xs, n = xs.length, order = xs.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0] || p[1] - q[1]), srt = order.map(o => o[0]);
  const p1 = (n + 1) / 4, p3 = 3 * (n + 1) / 4, q1 = posVal(srt, p1), q3 = posVal(srt, p3), qd = (q3 - q1) / 2;
  const W = 520, gap = 4, tw = Math.min(40, (W - 20) / n - gap), x0 = (W - n * (tw + gap) + gap) / 2, xi = i => x0 + i * (tw + gap), ty = 46, sl = ease10(ph10(t, 0.05, 0.35));
  let g = txt10(10, 14, sl < 1 ? 'arrange the data in ascending order…' : 'ascending order; the small numbers are positions', 'style="fill:var(--muted);font-size:12px"');
  order.forEach(([v, i], j) => { const x = xi(i) + (xi(j) - xi(i)) * sl, fs = Math.max(9, Math.min(14, tw * 0.42));
    g += `<rect x="${x.toFixed(1)}" y="${ty}" width="${tw.toFixed(1)}" height="${tw.toFixed(1)}" rx="6" style="fill:var(--a1);fill-opacity:.14;stroke:var(--a1)"/>${txt10(x + tw / 2, ty + tw / 2 + fs * 0.36, v, `text-anchor="middle" style="font-weight:700;fill:var(--ink);font-size:${fs.toFixed(1)}px"`)}`;
    if (sl >= 1) g += txt10(x + tw / 2, ty + tw + 13, j + 1, 'text-anchor="middle" style="fill:var(--muted);font-size:10px"'); });
  [[p1, q1, 'Q₁', 0], [p3, q3, 'Q₃', 1]].forEach(([p, q, nm, k]) => { const a = ph10(t, 0.4 + 0.1 * k, 0.48 + 0.1 * k); if (a <= 0) return; const px = xi(0) + tw / 2 + (p - 1) * (tw + gap);
    g += `<g opacity="${a.toFixed(2)}"><path d="M${(px - 6).toFixed(1)} ${ty - 12} L${(px + 6).toFixed(1)} ${ty - 12} L${px.toFixed(1)} ${ty - 3} Z" style="fill:var(--accent)"/>${txt10(Math.min(W - 70, Math.max(70, px)), ty - 17, `${nm} at position ${f2(p)} = ${f2(q)}`, 'text-anchor="middle" style="fill:var(--accent);font-weight:700;font-size:12px"')}</g>`; });
  const yN = ty + tw + 62, [b0, b1] = rng10(srt, 0.06), NL = 30, NR = 490, X = v => NL + (v - b0) / (b1 - b0) * (NR - NL), ba = ph10(t, 0.6, 0.76), ha = ph10(t, 0.82, 0.94);
  g += `<line class="axis" x1="${NL}" x2="${NR}" y1="${yN}" y2="${yN}"/>`;
  niceTicks(b0, b1, 6).filter(v => v >= b0 && v <= b1).forEach(v => g += txt10(X(v), yN + 15, fmt(v, 2), 'text-anchor="middle" style="fill:var(--muted);font-size:11px"'));
  if (sl >= 1) srt.forEach(v => g += `<circle cx="${X(v).toFixed(1)}" cy="${yN - 5}" r="3.5" style="fill:var(--ink);fill-opacity:.55"/>`);
  if (ba > 0){ const xa = X(q1), xb = xa + (X(q3) - xa) * ba;
    g += `<rect x="${xa.toFixed(1)}" y="${yN - 22}" width="${(xb - xa).toFixed(1)}" height="16" rx="4" style="fill:var(--a2);fill-opacity:.25;stroke:var(--a2)"/>`;
    if (ba >= 1) g += txt10((X(q1) + X(q3)) / 2, yN - 28, `Q₃ − Q₁ = ${f2(q3 - q1)}`, 'text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:12px"'); }
  if (ha > 0){ const xa = X(q1), xm = xa + (X(q3) - xa) / 2 * ha; g += `<line x1="${xa.toFixed(1)}" x2="${xm.toFixed(1)}" y1="${yN + 24}" y2="${yN + 24}" style="stroke:var(--accent);stroke-width:3"/>`;
    if (ha >= 1) g += txt10(Math.min(NR - 60, Math.max(NL + 60, xm)), yN + 40, `QD = half = ${f2(qd, 3)}`, 'text-anchor="middle" style="fill:var(--accent);font-weight:700;font-size:12px"'); }
  const side = `<div class="stats-row">${st10('Q₁', t >= 0.48 ? f2(q1) : '…', 'a1')}${st10('Q₃', t >= 0.58 ? f2(q3) : '…', 'a2')}${st10('QD', t >= 0.9 ? f2(qd, 3) : '…', 'acc')}</div><p class="note" style="margin:0">Ungrouped data: Q₁ is the (n + 1)/4 th value and Q₃ the 3(n + 1)/4 th. A position like 2.5 means "halfway between the 2nd and 3rd values". QD is half the box: the spread of the middle 50%.</p>`;
  return {svg:svg10(W, yN + 50, g, 'quartiles on sorted data'), val:qd, side};
}
function sdgDraw10(s, t){
  const {mids, f, a, h} = s, k = mids.length, N = SUM(f), y = mids.map(m => (m - a) / h), fy = y.map((v, i) => v * f[i]), fy2 = y.map((v, i) => v * v * f[i]), S1 = SUM(fy), S2 = SUM(fy2), sd = h / N * Math.sqrt(N * S2 - S1 * S1), mean = a + h * S1 / N;
  const W = 520, H = 280, L = 40, R = 14, T = 36, B = 66, x0 = mids[0] - h * 0.8, x1 = mids[k - 1] + h * 0.8, fm = Math.max(...f), X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Yb = H - B, Y = v => Yb - v / fm * (Yb - T);
  let g = txt10(10, 14, 'bars = frequencies · y = (x − a)/h', 'style="fill:var(--muted);font-size:12px"');
  const ba = ph10(t, 0.82, 0.95);
  if (ba > 0) g += `<rect x="${X(mean - sd).toFixed(1)}" y="${T}" width="${(X(mean + sd) - X(mean - sd)).toFixed(1)}" height="${Yb - T}" style="fill:var(--accent);fill-opacity:${(0.12 * ba).toFixed(3)}"/>`;
  mids.forEach((m, i) => { const a1 = ph10(t, 0.3 * i / k, 0.3 * (i + 1) / k), bw = (X(m + h / 2) - X(m - h / 2)) * 0.92, hgt = (Yb - Y(f[i])) * a1;
    g += `<rect x="${(X(m) - bw / 2).toFixed(1)}" y="${(Yb - hgt).toFixed(1)}" width="${bw.toFixed(1)}" height="${hgt.toFixed(1)}" style="fill:var(--a1);fill-opacity:.35;stroke:var(--a1)"/>`;
    if (a1 >= 1) g += txt10(X(m), Yb - hgt - 4, f[i], 'text-anchor="middle" style="fill:var(--ink);font-size:11px;font-weight:700"');
    g += txt10(X(m), Yb + 14, fmt(m, 2), 'text-anchor="middle" style="fill:var(--muted);font-size:10px"');
    const ya = ph10(t, 0.36 + 0.16 * i / k, 0.4 + 0.16 * i / k); if (ya > 0) g += txt10(X(m), Yb + 30, `y=${fmt(y[i], 2)}`, `text-anchor="middle" style="fill:var(--a2);font-weight:700;font-size:11px;opacity:${ya.toFixed(2)}"`);
    const za = ph10(t, 0.55 + 0.2 * i / k, 0.59 + 0.2 * i / k); if (za > 0) g += txt10(X(m), Yb + 45, `fy=${fmt(fy[i], 2)}`, `text-anchor="middle" style="fill:var(--ink);font-size:10px;opacity:${za.toFixed(2)}"`); });
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${Yb}" y2="${Yb}"/>`;
  const aa = ph10(t, 0.3, 0.36); if (aa > 0) g += `<line x1="${X(a).toFixed(1)}" x2="${X(a).toFixed(1)}" y1="${T}" y2="${Yb}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:5 4;opacity:${aa.toFixed(2)}"/>${txt10(W - R, 14, `dashed: assumed mean a = ${fmt(a, 2)}`, 'text-anchor="end" style="fill:var(--a2);font-size:12px;font-weight:700"')}`;
  if (ba >= 1) g += `<line x1="${X(mean).toFixed(1)}" x2="${X(mean).toFixed(1)}" y1="${T}" y2="${Yb}" style="stroke:var(--accent);stroke-width:2.4"/>${txt10(Math.min(W - 80, X(mean) + 4), Yb + 60, `mean ${f2(mean)} ± σ`, 'style="fill:var(--accent);font-size:12px;font-weight:700"')}`;
  const side = `<div class="stats-row">${st10('N', N, 'a1')}${st10('Σfy', t >= 0.78 ? fmt(S1, 2) : '…', 'a2')}${st10('Σfy²', t >= 0.78 ? fmt(S2, 2) : '…', 'a3')}${st10('σ', t >= 0.9 ? f2(sd) : '…', 'acc')}</div><p class="note" style="margin:0">σ = (h/N)√[NΣfy² − (Σfy)²]${t >= 0.9 ? ` = (${h}/${N})√[${N} × ${fmt(S2, 2)} − ${pr(S1, 2)}²]` : ''}. Coding by y keeps the table small; h puts the units back.</p>`;
  return {svg:svg10(W, H, g, 'grouped data and step deviations'), val:sd, side};
}
function dsDraw(s, t){
  let r;
  if (s.m === 'calc'){ const Lg = ledger10(s.rows, t); r = {svg:Lg.svg, val:Lg.val, side:`<div class="stats-row">${st10('Result', t >= 0.9 ? num10(Lg.val) : '…', 'acc')}</div><p class="note" style="margin:0">${s.cap || 'Each line uses the result of the line above.'}</p>`}; }
  else r = s.m === 'qd' ? qdDraw10(s, t) : s.m === 'sdg' ? sdgDraw10(s, t) : devDraw10(s, t);
  $('#dsG').innerHTML = r.svg; $('#dsR').innerHTML = r.side; return r.val;
}
SC10.ds = {secs:6, def:() => ({m:'sd', xs:[9, 3, 8, 8, 9, 8, 9, 18]}), draw:dsDraw};
const sDs10 = (k, p) => k === 'sdU' ? {m:'sd', xs:p.xs, ask:p.ask || 'sd'} : k === 'mdU' ? {m:'md', xs:p.xs, about:p.about} : k === 'qdU' ? {m:'qd', xs:p.xs} : k === 'sdG' ? {m:'sdg', mids:p.mids, f:p.f, a:p.a, h:p.h} : null;
const cDs10 = (rows, cap) => ({m:'calc', rows, cap});
const DS_ITEMS = () => [
  XE10('s1', sDs10, {t:'Range and coefficient of range', s:cDs10([['Range = Max − Min = 25 − 3', 22, ''], ['÷ (Max + Min) = 25 + 3', 28, '÷']], 'Coefficient of range = (Max − Min) ÷ (Max + Min); the range itself is 22.')}),
  XE10('s2', sDs10, {t:'Ex 3 · QD of 11 values'}),
  XE10('s3', sDs10, {t:'QD when positions are not whole numbers'}),
  XE10('s4', sDs10, {t:'QD of the marks of 7 students'}),
  XE10('s5', sDs10, {t:'Ex 4 · QD of grouped data', s:cDs10([['Q₃ = 64.5 + (45 − 44)/7 × 5', 64.5 + 5 / 7, ''], ['Q₁ = 44.5 + (15 − 9)/7 × 5', 44.5 + 30 / 7, '−'], ['QD = half of Q₃ − Q₁', 2, '÷']], 'Grouped data: Q₁ at N/4 = 15th, Q₃ at 3N/4 = 45th. The divisor is f = 7 (the book prints 6 in one line).')}),
  XE10('s6', sDs10, {t:'MD about the mean of 7 values'}),
  XE10('s7', sDs10, {t:'MD about the median (MCQ)'}),
  XE10('s8', sDs10, {t:'MD about the mean · quiz grades with f', s:cDs10([['Σf|x − 14| = 63 + 16 + 6 + 18 + 55', 158, ''], ['÷ Σf', 25, '÷']], 'Weighted data: multiply each |x − mean| by its frequency before adding.')}),
  XE10('s9', sDs10, {t:'Ex 8 · MD about the mean, classes', s:cDs10([['Σf|x − 45| = 60 + 60 + 80 + 0 + 80 + 60 + 60', 400, ''], ['÷ N', 40, '÷']], 'Use class mid-points as x. Mean = 1800 ÷ 40 = 45.')}),
  XE10('s10', sDs10, {t:'MD about the median, unequal classes', s:cDs10([['Σf|x − 50| = 125 + 150 + 0 + 180 + 210', 665, ''], ['÷ N', 50, '÷']], 'Median = 40 + (25 − 15)/20 × 20 = 50, then mid-points 25, 35, 50, 70, 85.')}),
  XE10('s11', sDs10, {t:'Variance of 10, 60, 50, 30, 40, 20'}),
  XE10('s12', sDs10, {t:'SD of 9, 3, 8, 8, 9, 8, 9, 18'}),
  XE10('s13', sDs10, {t:'CYP 10.1 Q2 · SD of six scores'}),
  X10('sdU', {xs:[3, 6, 2, 1, 7, 5]}, {t:'CYP 10.1 Q1 · SD of 3, 6, 2, 1, 7, 5', q:'Find the standard deviation of the data 3, 6, 2, 1, 7, 5.', s:{m:'sd', xs:[3, 6, 2, 1, 7, 5], ask:'sd'}}),
  X10('sdU', {xs:[11, 17, 9, 7, 19, 15]}, {t:'CYP 10.1 Q3 · each value × 2, then + 5', q:'Each of 3, 6, 2, 1, 7, 5 is multiplied by 2 and then 5 is added, giving 11, 17, 9, 7, 19, 15. Find the new SD and compare it with the old one.', s:{m:'sd', xs:[11, 17, 9, 7, 19, 15], ask:'sd'}, note:'Compare: the old σ was 2.16. Multiplying by 2 doubled it (2 × 2.16 = 4.32); adding 5 moved every value but not the spread. The mean went from 4 to 2 × 4 + 5 = 13.'}),
  XE10('s14', sDs10, {t:'Variance after × 3', s:cDs10([['old variance', 18, ''], ['× 3² (variance takes k²)', 9, '×']], 'Multiplying by k: SD × |k|, variance × k². Adding a constant changes neither.')}),
  XE10('s15', sDs10, {t:'σ after ÷ (−3)', s:cDs10([['old σ', 12, ''], ['÷ |−3|', 3, '÷']], 'SD is never negative: divide by the size of the factor, |k|.')}),
  XE10('s16', sDs10, {t:'SD of a frequency table (days)', s:cDs10([['Σf(x − 5)²', 152, ''], ['÷ N', 30, '÷'], ['square root', 0, '√']], 'Mean = 150 ÷ 30 = 5; σ = √(Σf(x − x̄)² ÷ N).')}),
  XE10('s17', sDs10, {t:'Heights of 100 students · step deviation'}),
  XE10('s18', sDs10, {t:'Marks of 50 students · step deviation'}),
  XE10('s19', sDs10, {t:'Practice 16 · cumulative table (trap)'}),
  XE10('s20', sDs10, {t:'Correct the SD after a copying error', s:cDs10([['correct Σx² = 36250 − 5² + 50²', 38725, ''], ['÷ n', 50, '÷'], ['− (correct mean)² = 25.9²', 25.9 * 25.9, '−'], ['square root', 0, '√']], 'Rebuild Σx and Σx² from n, mean and σ, swap the wrong value for the right one, then recompute.')}),
  XE10('s21', sDs10, {t:'Variance of the first 10 natural numbers', s:cDs10([['n² − 1 = 10² − 1', 99, ''], ['÷ 12', 12, '÷']], 'For 1, 2, …, n: σ² = (n² − 1)/12.')}),
  XE10('s22', sDs10, {t:'CV of two batsmen', s:cDs10([['σ of A', 15, ''], ['÷ mean of A', 50, '÷'], ['× 100', 100, '×']], 'CV of B = 8/40 × 100 = 20%: the lower CV (B) is more consistent.')}),
  X10('sdU', {xs:[12, 15, 9, 18, 16]}, {t:'Tea stall: SD of daily sales', tag:'Commerce', q:'A tea stall sold ₹1200, ₹1500, ₹900, ₹1800 and ₹1600 on five days. In hundreds of rupees the data are 12, 15, 9, 18, 16. Find the standard deviation (in ₹ hundred).', s:{m:'sd', xs:[12, 15, 9, 18, 16], ask:'sd'}, biz:'A small σ means steady takings, so the owner can plan stock and cash. A large σ calls for a cash buffer.'}),
  X10('qdU', {xs:[18, 22, 25, 30, 26, 45, 28, 20, 24]}, {t:'Office salaries: QD (one very high pay)', tag:'Commerce', q:'Monthly salaries (₹ thousand) of 9 staff: 18, 22, 25, 30, 26, 45, 28, 20, 24. Find the quartile deviation.', s:{m:'qd', xs:[18, 22, 25, 30, 26, 45, 28, 20, 24]}, biz:'Pay data often has one or two very high values. QD looks only at the middle half, so the manager\'s ₹45k salary does not distort the spread.'}),
  X10('mdU', {xs:[2, 5, 1, 3, 4, 8, 5], about:'median'}, {t:'Courier delays: MD about the median', tag:'Commerce', q:'Delivery delays (days) of 7 parcels: 2, 5, 1, 3, 4, 8, 5. Find the mean deviation about the median.', s:{m:'md', xs:[2, 5, 1, 3, 4, 8, 5], about:'median'}, biz:'A courier promises "delivered within the usual delay ± MD days". The median is the typical delay; MD is how far a parcel usually strays from it.'}),
  XC10({t:'Two shares: CV of share B', tag:'Commerce', q:'Share A: mean monthly return 12%, σ 4%. Share B: mean 15%, σ 7.5%. Find the CV of B (%). Which share is more consistent?', given:['A: 12, 4', 'B: 15, 7.5'], find:'CV of B', ansText:'50%', biz:'Investors compare risk per unit of return with CV. A gives 33.3%, B 50%: A is the steadier share even though B earns more on average.'}, 50,
    ['CV = σ/x̄ × 100', 'B: 7.5/15 × 100 = 50%; A: 4/12 × 100 = 33.33%', 'Lower CV ⇒ more consistent ⇒ share A', 'Answer: <b>50%</b> (A is more consistent)'], cDs10([['σ of B', 7.5, ''], ['÷ mean of B', 15, '÷'], ['× 100', 100, '×']], 'CV of A = 4/12 × 100 = 33.33%: lower CV, more consistent.')),
  X10('sdG', {mids:[110, 130, 150, 170, 190], f:[6, 10, 18, 11, 5], a:150, h:20, cls:'100–120 … 180–200'}, {t:'Daily wages of 50 workers: grouped SD', tag:'Commerce', q:'Daily wages (₹) of 50 workers: 100–120, 120–140, 140–160, 160–180, 180–200 with f = 6, 10, 18, 11, 5. Find the SD.', s:{m:'sdg', mids:[110, 130, 150, 170, 190], f:[6, 10, 18, 11, 5], a:150, h:20}, biz:'HR compares the wage spread of two factories with σ (and CV). A wide spread can signal unequal pay for similar work.'}),
  XC10({t:'Variance of the first 20 natural numbers', tag:'Exam', q:'Find the variance of the first 20 natural numbers.', given:['1, 2, …, 20'], find:'σ²', ansText:'33.25'}, 33.25, ['For 1, 2, …, n: σ² = (n² − 1)/12', 'n = 20: (400 − 1)/12 = 399/12', 'Answer: <b>33.25</b>'], cDs10([['n² − 1 = 20² − 1', 399, ''], ['÷ 12', 12, '÷']], 'Learn the shortcut: σ² = (n² − 1)/12 for the first n natural numbers.')),
  XC10({t:'SD after "add 4, then double"', tag:'Exam', q:'The SD of a set is 6. Each value is increased by 4 and then multiplied by 2. Find the new SD.', given:['σ = 6'], find:'new σ', ansText:'12'}, 12, ['Adding 4 changes nothing (change of origin)', 'Multiplying by 2 doubles σ (change of scale)', 'Answer: <b>12</b>'], cDs10([['old σ', 6, ''], ['+ 4 does not change σ', 0, '+'], ['× 2', 2, '×']], 'Origin (add/subtract): no effect on σ. Scale (multiply/divide by k): σ × |k|.')),
  X10('mdU', {xs:[6, 7, 10, 12, 13, 4, 8, 12], about:'mean'}, {t:'MD about the mean of 8 values', tag:'Exam', q:'Find the mean deviation about the mean of 6, 7, 10, 12, 13, 4, 8, 12.', s:{m:'md', xs:[6, 7, 10, 12, 13, 4, 8, 12], about:'mean'}}),
];
const genDs10 = gen10(() => GEN10.disp(), sDs10, r => isFinite(r.ans) && r.ans > 0);

/* =========================== TABLE tab · scene pk: percentile rank ===========================*/
function pkDraw(s, t){
  const W = 520; let g = '', H, val, note;
  if (s.m === 'rank'){
    const {N, R} = s, cols = Math.min(N, 20), rows = Math.ceil(N / cols), cs = Math.min(24, 480 / cols), x0 = (W - cols * cs) / 2, y0 = 34;
    val = 100 - (100 * R - 50) / N; H = y0 + rows * cs + 54;
    g += txt10(10, 16, `${N} people, rank 1 = top (read left to right) · you = rank ${R}`, 'style="fill:var(--muted);font-size:12px"');
    for (let j = 0; j < N; j++){ const rk = j + 1, cx = x0 + (j % cols) * cs, cy = y0 + Math.floor(j / cols) * cs, ap = ph10(t, 0.25 * j / N, 0.25 * j / N + 0.05);
      if (ap <= 0) continue;
      const below = rk > R && t >= 0.3 + 0.35 * (rk - R - 1) / Math.max(1, N - R), me = rk === R;
      g += `<rect x="${(cx + 1).toFixed(1)}" y="${(cy + 1).toFixed(1)}" width="${(cs - 2).toFixed(1)}" height="${(cs - 2).toFixed(1)}" rx="3" style="fill:${me ? 'var(--accent)' : below ? 'var(--pos)' : 'var(--muted)'};fill-opacity:${me ? 0.25 : below ? 0.55 : 0.18};stroke:${me ? 'var(--accent)' : 'none'};stroke-width:2;opacity:${ap.toFixed(2)}"/>`;
      if (me && t >= 0.7) g += `<rect x="${(cx + 1).toFixed(1)}" y="${(cy + 1).toFixed(1)}" width="${((cs - 2) / 2).toFixed(1)}" height="${(cs - 2).toFixed(1)}" rx="3" style="fill:var(--pos);fill-opacity:.7"/>`; }
        if (t >= 0.66) g += txt10(W / 2, y0 + rows * cs + 22, `green = below you: ${N - R} people, plus half of you`, 'text-anchor="middle" style="fill:var(--ink);font-size:12px"');
    if (t >= 0.9) g += txt10(W / 2, y0 + rows * cs + 42, `PR = (${N - R} + ½)/${N} × 100 = ${f2(val)}`, 'text-anchor="middle" style="fill:var(--accent);font-weight:700"');
    note = `PR = 100 − (100R − 50)/N. It is the % of the group below you, counting yourself as half.`; }
  else if (s.m === 'tie'){
    const xs = sortA(s.xs), N = xs.length, v = s.v, B = xs.filter(x => x < v).length, E = xs.filter(x => x === v).length, per = Math.min(N, 10), tw = Math.min(40, 480 / per - 6), x0 = (W - per * (tw + 6) + 6) / 2, y0 = 30, rows = Math.ceil(N / per);
    val = (B + E / 2) / N * 100; H = y0 + rows * (tw + 10) + 50;
    g += txt10(10, 16, 'scores in ascending order', 'style="fill:var(--muted);font-size:12px"');
    xs.forEach((x, j) => { const cx = x0 + (j % per) * (tw + 6), cy = y0 + Math.floor(j / per) * (tw + 10), ap = ph10(t, 0.3 * j / N, 0.3 * j / N + 0.06); if (ap <= 0) return;
      const col = x < v && t >= 0.35 + 0.2 * j / N ? 'var(--pos)' : x === v && t >= 0.6 ? 'var(--accent)' : 'var(--muted)', fs = Math.max(9, Math.min(14, tw * 0.4));
      g += `<g opacity="${ap.toFixed(2)}"><rect x="${cx.toFixed(1)}" y="${cy}" width="${tw.toFixed(1)}" height="${tw.toFixed(1)}" rx="6" style="fill:${col};fill-opacity:.25;stroke:${col}"/>${txt10(cx + tw / 2, cy + tw / 2 + fs * 0.36, x, `text-anchor="middle" style="font-weight:700;fill:var(--ink);font-size:${fs.toFixed(1)}px"`)}</g>`;
      if (x === v && t >= 0.7) g += `<rect x="${cx.toFixed(1)}" y="${cy}" width="${(tw / 2).toFixed(1)}" height="${tw.toFixed(1)}" rx="6" style="fill:var(--pos);fill-opacity:.35"/>`; });
    if (t >= 0.62) g += txt10(W / 2, H - 30, `below ${v}: B = ${B} · equal to ${v}: E = ${E} (each counts half)`, 'text-anchor="middle" style="fill:var(--ink);font-size:12px"');
    if (t >= 0.9) g += txt10(W / 2, H - 10, `PR = (${B} + ${f2(E / 2)})/${N} × 100 = ${f2(val)}`, 'text-anchor="middle" style="fill:var(--accent);font-weight:700"');
    note = 'PR = (B + ½E)/N × 100: everyone below, plus half of those with the same score.'; }
  else {
    const {l, cf, f, h, N, v} = s, part = (v - l) / h * f, rest = N - cf - f, Wd = 480, x0 = 20, sc = Wd / N, y0 = 44, bh = 28;
    val = 100 / N * (cf + part); H = y0 + bh + 110;
    g += txt10(10, 16, `the whole group of N = ${N} as one bar`, 'style="fill:var(--muted);font-size:12px"');
    const segs = [[cf, 'var(--pos)', .55, `cf = ${cf} (classes below)`, 0.05], [part, 'var(--pos)', .85, `${F10s(v - l, h)} × ${f} = ${f2(part)} of the class`, 0.35], [f - part, 'var(--a2)', .3, `rest of the class ${l}–${l + h}`, 0.55], [rest, 'var(--muted)', .18, `above the class: ${rest}`, 0.6]];
    let xa = x0; segs.forEach(([n, col, op, lab, ts], i) => { const a = ph10(t, ts, ts + 0.15), w = n * sc * a;
      if (n > 0 && a > 0) g += `<rect x="${xa.toFixed(1)}" y="${y0}" width="${w.toFixed(1)}" height="${bh}" style="fill:${col};fill-opacity:${op};stroke:var(--ink);stroke-opacity:.3"/>`;
      if (a >= 1 && n > 0) g += `<line x1="${(xa + n * sc / 2).toFixed(1)}" x2="${(xa + n * sc / 2).toFixed(1)}" y1="${y0 + bh}" y2="${y0 + bh + 10 + 16 * i}" style="stroke:var(--muted)"/>${txt10(Math.min(W - 10, Math.max(10, xa + n * sc / 2)), y0 + bh + 22 + 16 * i, lab, `text-anchor="${xa + n * sc / 2 < 130 ? 'start' : xa + n * sc / 2 > 390 ? 'end' : 'middle'}" style="fill:var(--ink);font-size:11px"`)}`;
      xa += n * sc; });
    if (t >= 0.9) g += txt10(W / 2, H - 8, `PR = (100/${N})(${cf} + ${f2(part)}) = ${f2(val)}`, 'text-anchor="middle" style="fill:var(--accent);font-weight:700"');
    note = `Grouped data: take the whole classes below (cf) and the share (x/h) of the class that contains ${v}, as a % of N.`; }
  $('#pkG').innerHTML = svg10(W, H, g, 'percentile rank');
  $('#pkR').innerHTML = `<div class="stats-row">${st10('Percentile rank', t >= 0.9 ? f2(val) : '…', 'acc')}</div><p class="note" style="margin:0">${note}</p>`;
  return val;
}
const F10s = (a, b) => `${fmt(a, 2)}/${fmt(b, 2)}`;
SC10.pk = {secs:5, def:() => ({m:'rank', N:40, R:10}), draw:pkDraw};
const sPk10 = (k, p) => k === 'prRank' ? {m:'rank', N:p.N, R:p.R} : k === 'prTie' ? {m:'tie', xs:p.xs, v:p.v} : {m:'grp', l:p.l, cf:p.cf, f:p.f, h:p.h, N:p.N, v:p.v};
const PK_ITEMS = () => [
  XE10('t1', sPk10, {t:'Your score 12 in a class of 13', s:{m:'tie', xs:[20, 10, 18, 15, 6, 8, 2, 3, 5, 17, 19, 20, 12], v:12}}),
  XE10('t2', sPk10, {t:'MCQ · PR of 25 among 10 scores', s:{m:'tie', xs:[14, 28, 22, 18, 20, 25, 32, 30, 26, 21], v:25}}),
  XE10('t3', sPk10, {t:'PR of 65 (it occurs three times)', s:{m:'tie', xs:[35, 50, 62, 47, 78, 88, 49, 30, 95, 80, 65, 72, 67, 70, 65, 60, 68, 65, 55, 59], v:65}}),
  XE10('t4', sPk10, {t:'Ex 16 · PR of 66 from grouped data', s:{m:'grp', l:62.5, cf:19, f:7, h:5, N:59, v:66}}),
  XE10('t5', sPk10, {t:'10th from the top in a class of 40', s:{m:'rank', N:40, R:10}}),
  X10('prRank', {N:48, R:6}, {t:'Salesperson ranked 6th of 48', tag:'Commerce', q:'By monthly sales, a salesperson is ranked 6th among 48 in the company. Find the percentile rank.', s:{m:'rank', N:48, R:6}, biz:'Incentive schemes often pay the "top 10 percentile". A PR of 88.54 says this person outsold about 88% of the team.'}),
  X10('prTie', {xs:[8, 11, 9, 14, 12, 7, 10, 13, 11, 6, 15, 9], v:11}, {t:'Mutual fund returns: PR of an 11% fund', tag:'Commerce', q:'One-year returns (%) of 12 mutual funds: 8, 11, 9, 14, 12, 7, 10, 13, 11, 6, 15, 9. Find the percentile rank of a fund that returned 11%.', s:{m:'tie', xs:[8, 11, 9, 14, 12, 7, 10, 13, 11, 6, 15, 9], v:11}, biz:'Fund fact sheets show a fund\'s "percentile rank in its category". Two funds tie at 11%, so each gets half credit for the tie.'}),
  X10('prGrp', {l:40, cf:28, f:20, h:10, N:80, v:45}, {t:'Shop turnover: PR of ₹45 lakh (grouped)', tag:'Commerce', q:'Annual turnover of 80 shops is grouped in classes of ₹10 lakh. The class 40–50 has 20 shops and 28 shops are below 40. Find the percentile rank of a turnover of ₹45 lakh.', s:{m:'grp', l:40, cf:28, f:20, h:10, N:80, v:45}, biz:'A franchise compares each outlet with the whole chain. Grouped data is all that head office publishes, so the class share x/h is assumed spread evenly.'}),
  X10('prRank', {N:200, R:21}, {t:'Ranked 21st among 200 candidates', tag:'Exam', q:'In an entrance test taken by 200 candidates, Riya is ranked 21st. Find her percentile rank.', s:{m:'rank', N:200, R:21}}),
  X10('prRank', {N:25, R:1}, {t:'The topper of a class of 25', tag:'Exam', q:'Find the percentile rank of the student who tops a class of 25. (Why is it not 100?)', s:{m:'rank', N:25, R:1}, note:'The topper is not "above everyone including themself": half of their own place counts, so PR stays below 100.'}),
  X10('prTie', {xs:[45, 52, 38, 60, 52, 47, 55, 41, 52, 50], v:52}, {t:'PR of 52 (three students tie)', tag:'Exam', q:'Scores: 45, 52, 38, 60, 52, 47, 55, 41, 52, 50. Find the percentile rank of 52.', s:{m:'tie', xs:[45, 52, 38, 60, 52, 47, 55, 41, 52, 50], v:52}}),
  X10('prGrp', {l:60, cf:34, f:16, h:10, N:60, v:64}, {t:'Grouped marks: PR of 64', tag:'Exam', q:'N = 60 students. The class 60–70 has 16 students and 34 students scored below 60. Find the percentile rank of 64 marks.', s:{m:'grp', l:60, cf:34, f:16, h:10, N:60, v:64}}),
];
function genPk10(){ const u = Math.random();
  if (u < 0.4){ const N = rnd(20, 120), R = rnd(1, N); return XG10({q:`In a group of ${N}, a student is ranked ${R} from the top. Find the percentile rank.`, tpl:T10.prRank, p:{N, R}}, sPk10); }
  if (u < 0.75){ const N = rnd(8, 14), xs = randList(N, 30, 60), v = pick(xs); return XG10({q:`Scores: ${xs.join(', ')}. Find the percentile rank of ${v}.`, tpl:T10.prTie, p:{xs, v}}, sPk10); }
  const h = pick([5, 10, 20]), l = rnd(2, 8) * h, f = rnd(6, 25), cf = rnd(5, 60), N = cf + f + rnd(5, 60), v = l + rnd(1, h - 1);
  return XG10({q:`Grouped data, N = ${N}: the class ${l}–${l + h} has frequency ${f} and ${cf} values lie below ${l}. Find the percentile rank of ${v}.`, tpl:T10.prGrp, p:{l, cf, f, h, N, v}}, sPk10); }

/* =========================== TABLE tab · scene rc: correlation (scatter quadrants, rank lines) =========================== */
function pearDraw10(s, t){
  const X = s.X, Y = s.Y, n = X.length, mx = SUM(X) / n, my = SUM(Y) / n, dx = X.map(x => x - mx), dy = Y.map(y => y - my), Sxy = SUM(dx.map((v, i) => v * dy[i])), Sxx = SUM(dx.map(v => v * v)), Syy = SUM(dy.map(v => v * v)), r = Sxy / Math.sqrt(Sxx * Syy);
  const P = plot10(rng10(X), rng10(Y), [s.labX || 'X', s.labY || 'Y']); let g = P.g, run = 0;
  const ma = ph10(t, 0.22, 0.32);
  if (ma > 0){ g += `<line x1="${P.X(mx).toFixed(1)}" x2="${P.X(mx).toFixed(1)}" y1="${P.T}" y2="${P.H - P.B}" style="stroke:var(--accent);stroke-dasharray:5 4;opacity:${ma.toFixed(2)}"/><line x1="${P.L}" x2="${P.W - P.R}" y1="${P.Y(my).toFixed(1)}" y2="${P.Y(my).toFixed(1)}" style="stroke:var(--accent);stroke-dasharray:5 4;opacity:${ma.toFixed(2)}"/>`;
    if (ma >= 1) [[1, 1, '+'], [-1, 1, '−'], [-1, -1, '+'], [1, -1, '−']].forEach(([sx, sy, sg]) => { const qx = P.X(mx) + sx * 0.5 * (sx > 0 ? P.W - P.R - P.X(mx) : P.X(mx) - P.L), qy = P.Y(my) - sy * 0.5 * (sy > 0 ? P.Y(my) - P.T : P.H - P.B - P.Y(my));
      g += txt10(qx, qy + 8, sg, `text-anchor="middle" style="font-size:26px;font-weight:700;fill:${sg === '+' ? 'var(--pos)' : 'var(--neg)'};fill-opacity:.22"`); }); }
  X.forEach((x, i) => { const a = ph10(t, 0.36 + 0.46 * i / n, 0.36 + 0.46 * (i + 0.8) / n), pv = dx[i] * dy[i];
    if (a > 0){ const x1 = P.X(x), y1 = P.Y(Y[i]), x2 = P.X(mx), y2 = P.Y(my), col = pv >= 0 ? 'var(--pos)' : 'var(--neg)';
      g += `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${Math.min(y1, y2).toFixed(1)}" width="${Math.abs(x2 - x1).toFixed(1)}" height="${Math.abs(y2 - y1).toFixed(1)}" style="fill:${col};fill-opacity:${(0.12 * a).toFixed(3)};stroke:${col};stroke-opacity:${(0.5 * a).toFixed(2)}"/>`; }
    if (a >= 1) run += pv; });
  X.forEach((x, i) => { const a = ph10(t, 0.2 * i / n, 0.2 * i / n + 0.05); if (a > 0) g += `<circle cx="${P.X(x).toFixed(1)}" cy="${P.Y(Y[i]).toFixed(1)}" r="5" style="fill:var(--ink);opacity:${a.toFixed(2)}"><title>(${x}, ${Y[i]})</title></circle>`; });
  const side = `<div class="stats-row">${st10('Σ(x − x̄)(y − ȳ)', t >= 0.36 ? fmt(run, 2) + (t < 0.82 ? ' …' : '') : '…', 'a2')}${st10('r', t >= 0.9 ? fmt(r, 3) : '…', 'acc')}</div>${gauge10(r, t >= 0.9)}
    <p class="note" style="margin:0">Each point makes a rectangle with the mean point (x̄, ȳ) = (${fmt(mx, 2)}, ${fmt(my, 2)}). Green rectangles (+ quadrants) push r up, red ones pull it down. ${t >= 0.9 ? `r = ${fmt(r, 3)}: ${degree10(r)} ${r >= 0 ? 'positive' : 'negative'} correlation.` : ''}</p>`;
  return {svg:svg10(P.W, P.H, g, 'scatter diagram with quadrants'), val:r, side};
}
function spearDraw10(s, t){
  const X = s.X, Y = s.Y, n = X.length, Rx = s.given ? X : ranksDesc(X), Ry = s.given ? Y : ranksDesc(Y), d = Rx.map((v, i) => v - Ry[i]), D2 = SUM(d.map(v => v * v)), tg = tieGroups(X).concat(tieGroups(Y)), CF = SUM(tg.map(m => (m * m * m - m) / 12)), rs = 1 - 6 * (D2 + CF) / (n * (n * n - 1));
  const W = 520, top = 44, step = Math.min(26, 250 / Math.max(1, n - 1)), H = top + step * (n - 1) + 36, xl = 150, xr = 370, Yr = rk => top + (rk - 1) * step;
  let g = txt10(xl, 18, `R₁ (${s.labX || 'X'})`, 'text-anchor="middle" style="font-weight:700;fill:var(--a1)"') + txt10(xr, 18, `R₂ (${s.labY || 'Y'})`, 'text-anchor="middle" style="font-weight:700;fill:var(--a2)"') + txt10(W / 2, 32, s.given ? 'ranks as given (1 = best)' : 'rank 1 = largest', 'text-anchor="middle" style="fill:var(--muted);font-size:11px"');
  for (let k = 1; k <= n; k++) g += txt10(xl - 70, Yr(k) + 4, k, 'text-anchor="middle" style="fill:var(--muted);font-size:10px"') + txt10(xr + 70, Yr(k) + 4, k, 'text-anchor="middle" style="fill:var(--muted);font-size:10px"');
  let run = 0; const fs = Math.min(12, step * 0.55);
  X.forEach((x, i) => { const a0 = ph10(t, 0.25 * i / n, 0.25 * i / n + 0.06), a = ph10(t, 0.3 + 0.5 * i / n, 0.3 + 0.5 * (i + 0.8) / n), y1 = Yr(Rx[i]), y2 = Yr(Ry[i]), col = Math.abs(d[i]) < 0.6 ? 'var(--pos)' : Math.abs(d[i]) <= 2 ? 'var(--a3)' : 'var(--neg)';
    if (a0 > 0) g += `<g opacity="${a0.toFixed(2)}"><circle cx="${xl}" cy="${y1.toFixed(1)}" r="5" style="fill:var(--a1)"/>${txt10(xl - 10, y1 + 4, x, `text-anchor="end" style="font-size:${fs.toFixed(1)}px;fill:var(--ink)"`)}<circle cx="${xr}" cy="${y2.toFixed(1)}" r="5" style="fill:var(--a2)"/>${txt10(xr + 10, y2 + 4, Y[i], `style="font-size:${fs.toFixed(1)}px;fill:var(--ink)"`)}</g>`;
    if (a > 0) g += `<line x1="${xl}" y1="${y1.toFixed(1)}" x2="${(xl + (xr - xl) * a).toFixed(1)}" y2="${(y1 + (y2 - y1) * a).toFixed(1)}" style="stroke:${col};stroke-width:2.2;stroke-opacity:.8"/>`;
    if (a >= 1) run += d[i] * d[i]; });
  const side = `<div class="stats-row">${st10('Σd²', t >= 0.3 ? fmt(run, 2) + (t < 0.8 ? ' …' : '') : '…', 'a2')}${tg.length ? st10('ties: CF', t >= 0.8 ? fmt(CF, 2) : '…', 'a3') : ''}${st10('rₛ', t >= 0.9 ? fmt(rs, 3) : '…', 'acc')}</div>${gauge10(rs, t >= 0.9)}
    <p class="note" style="margin:0">Each line joins one item's two ranks. Flat green lines = the ranks agree (d = 0); long crossing red lines = big disagreement. rₛ = 1 − 6(Σd²${tg.length ? ' + CF' : ''})/(n(n² − 1))${t >= 0.9 ? ` = 1 − 6 × ${fmt(D2 + CF, 2)}/${n * (n * n - 1)}` : ''}.</p>`;
  return {svg:svg10(W, H, g, 'rank lines between two rankings'), val:rs, side};
}
function rcDraw(s, t){
  let r;
  if (s.m === 'calc'){ const Lg = ledger10(s.rows, t); r = {svg:Lg.svg, val:Lg.val, side:`<div class="stats-row">${st10('Result', t >= 0.9 ? num10(Lg.val) : '…', 'acc')}</div>${s.gauge ? gauge10(Lg.val, t >= 0.9) : ''}<p class="note" style="margin:0">${s.cap || ''}</p>`}; }
  else r = s.m === 'spear' ? spearDraw10(s, t) : pearDraw10(s, t);
  $('#rcG').innerHTML = r.svg; $('#rcR').innerHTML = r.side; return r.val;
}
SC10.rc = {secs:7, def:() => ({m:'pear', X:[1, 3, 4, 6, 8, 9, 11, 14], Y:[1, 2, 4, 4, 5, 7, 8, 9]}), draw:rcDraw};
const sRc10 = (k, p) => k === 'pear' ? {m:'pear', X:p.X, Y:p.Y} : k === 'spear' ? {m:'spear', X:p.X, Y:p.Y, labX:p.labX, labY:p.labY, given:!!p.given} : null;
const cRc10 = (rows, cap, gauge = true) => ({m:'calc', rows, cap, gauge});
const AQI10 = [360, 353, 343, 354, 400, 440, 410, 378, 330, 322, 282], PM10 = [235, 210, 189, 208, 325, 334, 283, 221, 170, 175, 122];
const J1_10 = [9, 1, 10, 4, 3, 8, 5, 2, 7, 6], J2_10 = [9, 3, 7, 5, 1, 6, 2, 4, 10, 8], J3_10 = [6, 3, 8, 7, 2, 4, 1, 5, 9, 10];
const judge10 = (A, B, a, b, o) => X10('spear', {X:A, Y:B, labX:'Judge ' + a, labY:'Judge ' + b, given:true}, Object.assign({t:`CYP 11.2 Q3 · Judges ${a} and ${b} (ranks given)`, q:`Ten singers are ranked by three judges. Judge 1: ${J1_10.join(', ')}; Judge 2: ${J2_10.join(', ')}; Judge 3: ${J3_10.join(', ')}. Find rₛ between Judge ${a} and Judge ${b}.`, s:{m:'spear', X:A, Y:B, labX:'Judge ' + a, labY:'Judge ' + b, given:true}}, o));
const RC_ITEMS = () => [
  XE10('c1', sRc10, {t:'Ex 2 · two tests, direct method'}),
  XE10('c2', sRc10, {t:'Ex 3 · actual values (negative r)'}),
  XE10('c3', sRc10, {t:'Ex 4 · salary and sales, assumed means'}),
  XE10('c4', sRc10, {t:'Ex 5 · heights of fathers and sons'}),
  XE10('c5', sRc10, {t:'CYP 11.1 Q1 · from deviation totals', s:cRc10([['Σxy', 122, ''], ['÷ √(Σx² × Σy²) = √(136 × 138)', Math.sqrt(136 * 138), '÷']], 'Deviations from the actual means: r = Σxy/√(Σx²Σy²). n is not needed.')}),
  XE10('c6', sRc10, {t:'CYP 11.1 Q2 · from raw totals', s:cRc10([['nΣXY − ΣXΣY = 12700 − 12500', 200, ''], ['÷ √625 × √1600 = 25 × 40', 1000, '÷']], 'Raw totals: r = [nΣXY − ΣXΣY]/[√(nΣX² − (ΣX)²)·√(nΣY² − (ΣY)²)].')}),
  X10('pear', {X:[67, 66, 65, 68, 69, 71, 70], Y:[66, 68, 67, 69, 72, 69, 72], method:'direct'}, {t:'CYP 11.1 Q3 · fathers and sons (7 pairs)', q:'Heights (in) of fathers: 67, 66, 65, 68, 69, 71, 70; of their sons: 66, 68, 67, 69, 72, 69, 72. Find Karl Pearson\'s r.', s:{m:'pear', X:[67, 66, 65, 68, 69, 71, 70], Y:[66, 68, 67, 69, 72, 69, 72], labX:'father', labY:'son'}}),
  X10('pear', {X:[30, 33, 31, 23, 27, 28, 28, 36, 35, 29], Y:[29, 29, 27, 18, 20, 27, 22, 29, 28, 21], method:'direct'}, {t:'CYP 11.1 Q4 · ages of husbands and wives', q:'Ages of husbands: 30, 33, 31, 23, 27, 28, 28, 36, 35, 29; of their wives: 29, 29, 27, 18, 20, 27, 22, 29, 28, 21. Find Karl Pearson\'s r.', s:{m:'pear', X:[30, 33, 31, 23, 27, 28, 28, 36, 35, 29], Y:[29, 29, 27, 18, 20, 27, 22, 29, 28, 21], labX:'husband', labY:'wife'}, note:'The book key prints 0.817; r = 0.8176…, which is 0.818 to three decimals.'}),
  XE10('c7', sRc10, {t:'CYP 11.1 Q5 · correct two wrong pairs', s:cRc10([['corrected nΣxy − ΣxΣy = 25(520) − 125(100)', 500, ''], ['÷ √(16250 − 15625) × √(10900 − 10000)', 750, '÷']], 'First correct every total (take out the wrong pairs, put in the right ones), then use the formula.')}),
  X10('pear', {X:[20, 40, 60, 80, 100, 120, 140], Y:[300, 400, 500, 700, 600, 800, 1000], method:'assumed', ax:80, ay:600}, {t:'CYP 11.1 Q6 · pages and price of a book', q:'Pages: 20, 40, 60, 80, 100, 120, 140; price (₹): 300, 400, 500, 700, 600, 800, 1000. Find Karl Pearson\'s r (a_x = 80, a_y = 600).', s:{m:'pear', X:[20, 40, 60, 80, 100, 120, 140], Y:[300, 400, 500, 700, 600, 800, 1000], labX:'pages', labY:'price'}}),
  XE10('c8', sRc10, {t:'Ex 6 · IQ and EQ (Spearman)'}),
  XE10('c9', sRc10, {t:'Ex 7 · theory and practical marks'}),
  XE10('c10', sRc10, {t:'Ex 8 · repeated ranks (father/son)'}),
  XE10('c11', sRc10, {t:'CYP 11.2 Q4 · ties in both series'}),
  X10('spear', {X:[60, 40, 66, 80, 38, 95, 30, 74, 91, 84], Y:[56, 46, 52, 85, 50, 92, 58, 70, 88, 65], labX:'Maths', labY:'Economics'}, {t:'CYP 11.2 Q2 · Maths and Economics marks', q:'Maths: 60, 40, 66, 80, 38, 95, 30, 74, 91, 84; Economics: 56, 46, 52, 85, 50, 92, 58, 70, 88, 65. Find Spearman\'s rank correlation.', s:{m:'spear', X:[60, 40, 66, 80, 38, 95, 30, 74, 91, 84], Y:[56, 46, 52, 85, 50, 92, 58, 70, 88, 65], labX:'Maths', labY:'Economics'}}),
  judge10(J1_10, J2_10, 1, 2),
  judge10(J1_10, J3_10, 1, 3, {note:'Judges 1 and 3 disagree the most: their rₛ (0.467) is the smallest of the three pairs. The book key prints 0.47 ✓.'}),
  judge10(J2_10, J3_10, 2, 3, {q:`Ten singers are ranked by three judges. Judge 1: ${J1_10.join(', ')}; Judge 2: ${J2_10.join(', ')}; Judge 3: ${J3_10.join(', ')}. Which pair of judges has the nearest approach to common taste? Find rₛ for that pair.`, note:'All three pairs: Judges 1 &amp; 2: rₛ = 0.709; Judges 1 &amp; 3: 0.467; Judges 2 &amp; 3: 0.842. The largest rₛ means the nearest approach to common taste: <b>Judges 2 and 3</b> (the book key, 0.842, agrees). Judges 1 and 3 disagree the most.'}),
  X10('spear', {X:[60, 75, 80, 84, 56, 70, 88, 100], Y:[110, 120, 140, 146, 100, 115, 130, 152], labX:'Advert', labY:'Sales'}, {t:'CYP 11.2 Q5 · advertisement and sales', q:'Money spent on advertisement (₹ thousand): 60, 75, 80, 84, 56, 70, 88, 100; sales (₹ lakh): 110, 120, 140, 146, 100, 115, 130, 152. Find Spearman\'s rank correlation.', s:{m:'spear', X:[60, 75, 80, 84, 56, 70, 88, 100], Y:[110, 120, 140, 146, 100, 115, 130, 152], labX:'Advert', labY:'Sales'}, note:'The book key prints 0.9; Σd² = 6 gives rₛ = 1 − 36/504 = 0.929.'}),
  XE10('c12', sRc10, {t:'Case Study 1 · ICC Test and T20 ratings'}),
  X10('pear', {X:AQI10, Y:PM10, method:'assumed', ax:350, ay:220}, {t:'Case Study 2 · AQI and PM 2.5 (Pearson)', q:'Delhi, 13–23 January. AQI: 360, 353, 343, 354, 400, 440, 410, 378, 330, 322, 282; PM 2.5: 235, 210, 189, 208, 325, 334, 283, 221, 170, 175, 122. Find Karl Pearson\'s r (a_x = 350, a_y = 220).', s:{m:'pear', X:AQI10, Y:PM10, labX:'AQI', labY:'PM 2.5'}, note:'The book key prints r = 0.97; the data give 0.959 (still very high positive). r² = 0.92: about 92% of the variation in PM 2.5 goes with AQI.'}),
  X10('spear', {X:AQI10, Y:PM10, labX:'AQI', labY:'PM 2.5'}, {t:'Case Study 2 · AQI and PM 2.5 (Spearman)', q:'Same AQI and PM 2.5 data for 11 days. Find Spearman\'s rank correlation.', s:{m:'spear', X:AQI10, Y:PM10, labX:'AQI', labY:'PM 2.5'}, note:'The book key prints rₛ = 0.98; Σd² = 8 gives rₛ = 1 − 48/1320 = 0.964.'}),
  XE10('c13', sRc10, {t:'CYP 11.2 Q1 · find n from rₛ and Σd²', s:cRc10([['6Σd² = 6 × 33', 198, ''], ['÷ (1 − rₛ) = 0.2', 0.2, '÷'], ['n(n² − 1) = 990 = 10 × 99 ⇒ n', 10, '=']], 'Turn the formula round: n(n² − 1) = 6Σd²/(1 − rₛ), then spot n.', false)}),
  XE10('c14', sRc10, {t:'Effect of a negative scale on r', s:cRc10([['r(X, Y)', 0.5, ''], ['× (−1): X is multiplied by −1', -1, '×']], 'Change of origin and positive scale: no effect on r. A negative factor flips the sign only.')}),
  XE10('c15', sRc10, {t:'r² as explained variation', s:cRc10([['r', 0.8, ''], ['squared', 0, '²'], ['× 100 for %', 100, '×']], 'r² is the share of the variation explained by the straight-line relation.', false)}),
  X10('pear', {X:[2, 4, 5, 6, 8], Y:[10, 14, 15, 18, 23], method:'actual'}, {t:'Advertising spend and sales', tag:'Commerce', q:'Advertising (₹ thousand): 2, 4, 5, 6, 8; sales (₹ lakh): 10, 14, 15, 18, 23. Find Karl Pearson\'s r.', s:{m:'pear', X:[2, 4, 5, 6, 8], Y:[10, 14, 15, 18, 23], labX:'advert', labY:'sales'}, biz:'A very high r tells the marketing team that sales rise with advertising, a reason to fit a regression line next (Chapter 12). r alone does not prove the ads caused the sales.'}),
  X10('pear', {X:[10, 12, 14, 16, 18], Y:[50, 46, 40, 36, 28], method:'direct'}, {t:'Price and quantity demanded', tag:'Commerce', q:'Price (₹): 10, 12, 14, 16, 18; quantity demanded (kg): 50, 46, 40, 36, 28. Find Karl Pearson\'s r (means are whole numbers).', s:{m:'pear', X:[10, 12, 14, 16, 18], Y:[50, 46, 40, 36, 28], labX:'price', labY:'demand'}, biz:'The law of demand in numbers: r close to −1 means buyers cut back steadily as the price rises.'}),
  X10('spear', {X:[82, 75, 68, 90, 60, 71, 85], Y:[78, 70, 72, 88, 65, 62, 80], labX:'Analyst A', labY:'Analyst B'}, {t:'Two analysts score 7 stocks', tag:'Commerce', q:'Two analysts score 7 stocks. A: 82, 75, 68, 90, 60, 71, 85; B: 78, 70, 72, 88, 65, 62, 80. Find Spearman\'s rank correlation.', s:{m:'spear', X:[82, 75, 68, 90, 60, 71, 85], Y:[78, 70, 72, 88, 65, 62, 80], labX:'A', labY:'B'}, biz:'Scores are opinions, so only the ORDER matters. High rₛ: the analysts broadly agree on which stocks are best.'}),
  XC10({t:'r = 0.6: how much is explained?', tag:'Exam', q:'If r = 0.6, what percentage of the variation in Y is explained by its linear relation with X?', given:['r = 0.6'], find:'r² as %', ansText:'36%'}, 36, ['Coefficient of determination = r²', '0.6² = 0.36', 'Answer: <b>36%</b> explained (64% is not)'], cRc10([['r', 0.6, ''], ['squared', 0, '²'], ['× 100 for %', 100, '×']], 'Even r = 0.6 explains only about a third of the variation.', false)),
  XC10({t:'rₛ from Σd² = 30, n = 10', tag:'Exam', q:'For 10 pairs of ranks, Σd² = 30. Find Spearman\'s rank correlation.', given:['n = 10', 'Σd² = 30'], find:'rₛ', ansText:'0.818'}, 1 - 180 / 990, ['rₛ = 1 − 6Σd²/[n(n² − 1)]', '= 1 − 6 × 30/(10 × 99) = 1 − 180/990', 'Answer: <b>0.818</b>'], cRc10([['1', 1, ''], ['− 6Σd²/n(n² − 1) = 180/990', 180 / 990, '−']], 'n(n² − 1) = 10 × 99 = 990.')),
];
const genRc10 = gen10(() => GEN10.corr(), sRc10, r => isFinite(r.ans));

/* =========================== LEAST-SQUARES tab · scene rg: the regression line turns into place =========================== */
function regDraw10(s, t){
  const X = s.X, Y = s.Y, n = X.length, mx = SUM(X) / n, my = SUM(Y) / n, dx = X.map(x => x - mx), dy = Y.map(y => y - my), Sxy = SUM(dx.map((v, i) => v * dy[i])), Sxx = SUM(dx.map(v => v * v)), Syy = SUM(dy.map(v => v * v)), byx = Sxy / Sxx, bxy = Sxy / Syy, yx = s.line !== 'xy';
  const est = s.est, ev = est ? (est.x != null ? my + byx * (est.x - mx) : mx + bxy * (est.y - my)) : null, ex = est ? (est.x != null ? est.x : ev) : null, ey = est ? (est.x != null ? ev : est.y) : null;
  const P = plot10(rng10(X.concat(est ? [ex] : []), 0.12), rng10(Y.concat(est ? [ey] : []), 0.15), [s.labX || 'X', s.labY || 'Y']); let g = P.g;
  const ra = ease10(ph10(t, 0.3, 0.62)), b = (yx ? byx : bxy) * ra, line = yx ? [-b, 1, my - b * mx] : [1, -b, mx - b * my];
  let sse = 0; X.forEach((x, i) => { const e = yx ? Y[i] - (my + b * (x - mx)) : x - (mx + b * (Y[i] - my)); sse += e * e; });
  if (t >= 0.3) X.forEach((x, i) => { const yh = my + b * (x - mx), xh = mx + b * (Y[i] - my);
    g += yx ? `<line x1="${P.X(x).toFixed(1)}" x2="${P.X(x).toFixed(1)}" y1="${P.Y(Y[i]).toFixed(1)}" y2="${P.Y(yh).toFixed(1)}" style="stroke:${Y[i] >= yh ? 'var(--pos)' : 'var(--neg)'};stroke-width:2;stroke-opacity:.7"/>` : `<line y1="${P.Y(Y[i]).toFixed(1)}" y2="${P.Y(Y[i]).toFixed(1)}" x1="${P.X(x).toFixed(1)}" x2="${P.X(xh).toFixed(1)}" style="stroke:${x >= xh ? 'var(--pos)' : 'var(--neg)'};stroke-width:2;stroke-opacity:.7"/>`; });
  if (t >= 0.22) g += lineG10(P, line, [mx, my], ph10(t, 0.22, 0.3), 'stroke:var(--accent);stroke-width:2.6');
  X.forEach((x, i) => { const a = ph10(t, 0.15 * i / n, 0.15 * i / n + 0.05); if (a > 0) g += `<circle cx="${P.X(x).toFixed(1)}" cy="${P.Y(Y[i]).toFixed(1)}" r="5" style="fill:var(--ink);opacity:${a.toFixed(2)}"><title>(${x}, ${Y[i]})</title></circle>`; });
  const ma = ph10(t, 0.15, 0.22); if (ma > 0) g += `<circle cx="${P.X(mx).toFixed(1)}" cy="${P.Y(my).toFixed(1)}" r="7" style="fill:var(--hl);stroke:var(--ink);opacity:${ma.toFixed(2)}"/>${ma >= 1 ? txt10(P.X(mx) + 9, P.Y(my) - 9, '(x̄, ȳ)', 'style="fill:var(--ink);font-weight:700;font-size:12px"') : ''}`;
  if (est){ const ea = ph10(t, 0.68, 0.85);
    if (ea > 0){ if (est.x != null){ const yTop = P.Y(P.y0) + (P.Y(ey) - P.Y(P.y0)) * Math.min(1, ea * 2), xl = P.X(ex) + (P.L - P.X(ex)) * Math.max(0, ea * 2 - 1);
        g += `<line x1="${P.X(ex).toFixed(1)}" x2="${P.X(ex).toFixed(1)}" y1="${P.Y(P.y0).toFixed(1)}" y2="${yTop.toFixed(1)}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/>`;
        if (ea > 0.5) g += `<line x1="${P.X(ex).toFixed(1)}" x2="${xl.toFixed(1)}" y1="${P.Y(ey).toFixed(1)}" y2="${P.Y(ey).toFixed(1)}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/>`; }
      else { const xR = P.X(P.x0) + (P.X(ex) - P.X(P.x0)) * Math.min(1, ea * 2), yB = P.Y(ey) + (P.Y(P.y0) - P.Y(ey)) * Math.max(0, ea * 2 - 1);
        g += `<line y1="${P.Y(ey).toFixed(1)}" y2="${P.Y(ey).toFixed(1)}" x1="${P.X(P.x0).toFixed(1)}" x2="${xR.toFixed(1)}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/>`;
        if (ea > 0.5) g += `<line x1="${P.X(ex).toFixed(1)}" x2="${P.X(ex).toFixed(1)}" y1="${P.Y(ey).toFixed(1)}" y2="${yB.toFixed(1)}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/>`; }
      if (ea >= 1) g += `<circle cx="${P.X(ex).toFixed(1)}" cy="${P.Y(ey).toFixed(1)}" r="6" style="fill:var(--a2)"/>${txt10(Math.min(P.W - 90, P.X(ex) + 9), Math.max(P.T + 12, P.Y(ey) - 9), `${est.x != null ? 'ŷ' : 'x̂'} = ${f2(ev)}`, 'style="fill:var(--a2);font-weight:700"')}`; } }
  const val = est ? ev : yx ? byx : bxy, nm = yx ? 'b_yx' : 'b_xy';
  const side = `<div class="stats-row">${st10(`slope now (${nm})`, t >= 0.3 ? fmt(b, 4) : '…', 'a1')}${st10(yx ? 'Σ(vertical error)²' : 'Σ(horizontal error)²', t >= 0.3 ? fmt(sse, 2) : '…', 'a2')}${st10(est ? 'estimate' : nm, t >= 0.9 ? (est ? f2(ev) : fmt(val, 4)) : '…', 'acc')}</div>
    <p class="note" style="margin:0">The line pivots about (x̄, ȳ) = (${fmt(mx, 2)}, ${fmt(my, 2)}) from flat to the least-squares slope; the total squared error falls all the way. ${yx ? 'Y on X uses vertical errors: use it to estimate Y.' : 'X on Y uses horizontal errors: use it to estimate X.'}</p>`;
  return {svg:svg10(P.W, P.H, g, 'regression line turning into place'), val, side};
}
function sigDraw10(s, t){
  const SX = s.sx != null ? s.sx : Math.sqrt(s.vx), SY = s.sy != null ? s.sy : Math.sqrt(s.vy), byx = s.r * SY / SX, bxy = s.r * SX / SY, gx = s.given === 'x';
  const ans = gx ? s.my + byx * (s.val - s.mx) : s.mx + bxy * (s.val - s.my), ex = gx ? s.val : ans, ey = gx ? ans : s.val;
  const P = plot10(rng10([s.mx - 2.5 * SX, s.mx + 2.5 * SX, ex], 0.05), rng10([s.my - 2.5 * SY, s.my + 2.5 * SY, ey], 0.05), [s.labX || 'X', s.labY || 'Y']); let g = P.g;
  const la = ph10(t, 0.2, 0.45), l2 = ph10(t, 0.45, 0.6);
  g += lineG10(P, [-byx, 1, s.my - byx * s.mx], [s.mx, s.my], la, `stroke:var(--accent);stroke-width:${gx ? 2.6 : 1.4};stroke-opacity:${gx ? 1 : .45}`);
  g += lineG10(P, [1, -bxy, s.mx - bxy * s.my], [s.mx, s.my], l2, `stroke:var(--a3);stroke-width:${gx ? 1.4 : 2.6};stroke-opacity:${gx ? .45 : 1};stroke-dasharray:${gx ? '4 4' : 'none'}`);
  const ma = ph10(t, 0.05, 0.18); if (ma > 0) g += `<circle cx="${P.X(s.mx).toFixed(1)}" cy="${P.Y(s.my).toFixed(1)}" r="7" style="fill:var(--hl);stroke:var(--ink);opacity:${ma.toFixed(2)}"/>${ma >= 1 ? txt10(P.X(s.mx) + 9, P.Y(s.my) + 18, `(${fmt(s.mx, 2)}, ${fmt(s.my, 2)})`, 'style="fill:var(--ink);font-weight:700;font-size:12px"') : ''}`;
  const ea = ph10(t, 0.66, 0.86);
  if (ea > 0){ const st = 'stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4';
    if (gx){ g += `<line x1="${P.X(ex).toFixed(1)}" x2="${P.X(ex).toFixed(1)}" y1="${P.Y(P.y0).toFixed(1)}" y2="${(P.Y(P.y0) + (P.Y(ey) - P.Y(P.y0)) * Math.min(1, 2 * ea)).toFixed(1)}" style="${st}"/>`; if (ea > 0.5) g += `<line x1="${P.X(ex).toFixed(1)}" x2="${(P.X(ex) + (P.L - P.X(ex)) * (2 * ea - 1)).toFixed(1)}" y1="${P.Y(ey).toFixed(1)}" y2="${P.Y(ey).toFixed(1)}" style="${st}"/>`; }
    else { g += `<line y1="${P.Y(ey).toFixed(1)}" y2="${P.Y(ey).toFixed(1)}" x1="${P.L}" x2="${(P.L + (P.X(ex) - P.L) * Math.min(1, 2 * ea)).toFixed(1)}" style="${st}"/>`; if (ea > 0.5) g += `<line x1="${P.X(ex).toFixed(1)}" x2="${P.X(ex).toFixed(1)}" y1="${P.Y(ey).toFixed(1)}" y2="${(P.Y(ey) + (P.Y(P.y0) - P.Y(ey)) * (2 * ea - 1)).toFixed(1)}" style="${st}"/>`; }
    if (ea >= 1) g += `<circle cx="${P.X(ex).toFixed(1)}" cy="${P.Y(ey).toFixed(1)}" r="6" style="fill:var(--a2)"/>${txt10(Math.min(P.W - 90, P.X(ex) + 9), Math.max(P.T + 12, P.Y(ey) - 9), `${gx ? 'ŷ' : 'x̂'} = ${f2(ans)}`, 'style="fill:var(--a2);font-weight:700"')}`; }
  const side = `<div class="stats-row">${st10('b_yx = rσy/σx', t >= 0.45 ? fmt(byx, 4) : '…', 'a1')}${st10('b_xy = rσx/σy', t >= 0.6 ? fmt(bxy, 4) : '…', 'a3')}${st10('estimate', t >= 0.9 ? f2(ans) : '…', 'acc')}</div>
    <p class="note" style="margin:0">No raw data: both lines go through the means and get their slopes from r and the σ's. ${gx ? `${s.labX || 'X'} is given, so read off the <b>${s.labY || 'Y'} on ${s.labX || 'X'}</b> line (solid).` : `${s.labY || 'Y'} is given, so read off the <b>${s.labX || 'X'} on ${s.labY || 'Y'}</b> line (solid).`}</p>`;
  return {svg:svg10(P.W, P.H, g, 'regression lines from means and standard deviations'), val:ans, side};
}
function rgDraw(s, t){
  let r;
  if (s.m === 'calc'){ const Lg = ledger10(s.rows, t); r = {svg:Lg.svg, val:Lg.val, side:`<div class="stats-row">${st10('Result', t >= 0.9 ? num10(Lg.val) : '…', 'acc')}</div><p class="note" style="margin:0">${s.cap || ''}</p>`}; }
  else r = s.m === 'sig' ? sigDraw10(s, t) : regDraw10(s, t);
  $('#rgG').innerHTML = r.svg; $('#rgR').innerHTML = r.side; return r.val;
}
SC10.rg = {secs:7, def:() => ({m:'data', X:[2, 3, 1, 5, 6, 4], Y:[4, 5, 3, 4, 6, 2], line:'yx'}), draw:rgDraw};
const sRg10 = (k, p) => k === 'regData' ? {m:'data', X:p.X, Y:p.Y, line:p.ask === 'bxy' || (p.est && p.est.y != null) ? 'xy' : 'yx', est:p.est ? {x:p.est.x, y:p.est.y} : null} : k === 'regSig' ? Object.assign({m:'sig'}, p) : null;
const cRg10 = (rows, cap) => ({m:'calc', rows, cap});
const RG_ITEMS = () => [
  XE10('g1', sRg10, {t:'Ex 1 · b_yx from 6 pairs'}),
  XE10('g2', sRg10, {t:'Normal equations · intercept a', s:cRg10([['ȳ = 24/6', 4, ''], ['− b·x̄ = (12/35) × 3.5', 1.2, '−']], 'The least-squares line passes through (x̄, ȳ), so a = ȳ − b x̄.')}),
  XE10('g3', sRg10, {t:'Ex 2 · b_xy for husbands and wives'}),
  XE10('g4', sRg10, {t:'CYP 12.1 Q1 · b_yx, age and glucose', s:{m:'data', X:[20, 25, 30, 35, 40, 45, 50], Y:[60, 72, 75, 80, 85, 90, 93], line:'yx', est:null, labX:'age', labY:'glucose'}}),
  X10('regData', {X:[20, 25, 30, 35, 40, 45, 50], Y:[60, 72, 75, 80, 85, 90, 93], ask:'bxy'}, {t:'CYP 12.1 Q1 · b_xy, age and glucose', q:'Age X: 20, 25, 30, 35, 40, 45, 50; glucose level Y: 60, 72, 75, 80, 85, 90, 93. Find b_xy.', s:{m:'data', X:[20, 25, 30, 35, 40, 45, 50], Y:[60, 72, 75, 80, 85, 90, 93], line:'xy', est:null, labX:'age', labY:'glucose'}}),
  XC10({t:'CYP 12.1 Q2 · capital and profit, b_yx', q:'Capital employed X: mean ₹72 crore, σ 5; profit Y: mean ₹3 crore, σ 8; r = 0.9. Find b_yx (the average rise in profit per ₹1 crore of capital).', given:['σx = 5, σy = 8, r = 0.9'], find:'b_yx', ansText:'1.44'}, 0.9 * 8 / 5,
    ['b<sub>yx</sub> = r σ<sub>y</sub>/σ<sub>x</sub> = 0.9 × 8/5 = 1.44', 'b<sub>xy</sub> = r σ<sub>x</sub>/σ<sub>y</sub> = 0.9 × 5/8 = 0.5625 ≈ 0.56', 'Profit (σ = 8) is more variable than capital (σ = 5)', 'Answer: <b>1.44</b>'], cRg10([['r', 0.9, ''], ['× σy', 8, '×'], ['÷ σx', 5, '÷']], 'b_xy = 0.9 × 5/8 = 0.5625. Both b\'s have the sign of r.')),
  XC10({t:'CYP 12.1 Q3 · impossible data (book slip)', q:'n = 10, Σdx = 0, Σdy = 48, Σdx² = 112, Σdy² = 97, Σdxdy = 82. Find the regression coefficients.', given:['n = 10, Σdx = 0, Σdy = 48, Σdx² = 112, Σdy² = 97, Σdxdy = 82'], find:'b_yx', ansText:'0.732'}, 820 / 1120,
    ['b<sub>yx</sub> = (nΣdxdy − ΣdxΣdy)/(nΣdx² − (Σdx)²) = (820 − 0)/(1120 − 0) = 0.732', 'For b<sub>xy</sub> the denominator nΣdy² − (Σdy)² = 970 − 2304 = −1334 is negative, so σ<sub>y</sub>² would be negative: these totals cannot come from real data', 'The book key prints b<sub>xy</sub> = −0.614; that is impossible too: b<sub>xy</sub> must have the same sign as Σdxdy (positive)', 'Answer: <b>b<sub>yx</sub> = 0.732</b> (b<sub>xy</sub> cannot be found)'], cRg10([['nΣdxdy − ΣdxΣdy = 820 − 0', 820, ''], ['÷ (nΣdx² − (Σdx)²) = 1120', 1120, '÷']], 'Check: nΣdy² − (Σdy)² = 970 − 2304 < 0, which is impossible for real data.')),
  X10('regData', {X:[25, 28, 32, 36, 38, 40, 42, 50], Y:[22, 25, 30, 32, 35, 40, 37, 48], ask:'byx', method:'assumed', ax:36, ay:35}, {t:'Ex 2 data · b_yx for husbands and wives', tag:'Exam', q:'Husband X: 25, 28, 32, 36, 38, 40, 42, 50; wife Y: 22, 25, 30, 32, 35, 40, 37, 48. Find b_yx (a_x = 36, a_y = 35). (Ex 2 asks for b_xy.)', s:{m:'data', X:[25, 28, 32, 36, 38, 40, 42, 50], Y:[22, 25, 30, 32, 35, 40, 37, 48], line:'yx', est:null}}),
  XC10({t:'CYP 12.1 Q4 · correct b_xy after copying errors', q:'n = 25, ΣX = 125, ΣY = 100, ΣX² = 650, ΣY² = 460, ΣXY = 508. Pairs (8, 12) and (6, 8) were copied as (6, 14) and (8, 6). Find the correct b_xy.', given:['wrong totals', 'wrong (6, 14), (8, 6)', 'right (8, 12), (6, 8)'], find:'b_xy', ansText:'0.556'}, 500 / 900,
    ['ΣX, ΣY, ΣX² are unchanged; ΣY² = 460 − (196 + 36) + (144 + 64) = 436; ΣXY = 508 − (84 + 48) + (96 + 48) = 520', `b<sub>xy</sub> = ${F('25(520) − 125(100)', '25(436) − 100²')} = ${F(500, 900)}`, 'Answer: <b>0.556</b>'], cRg10([['25(520) − 125(100)', 500, ''], ['÷ (25(436) − 100²)', 900, '÷']], 'Correct the totals first: remove the wrong pairs and add the right ones.')),
  XE10('g5', sRg10, {t:'Ex 5 · P/E ratio and growth (corrected)'}),
  XE10('g6', sRg10, {t:'Ex 3 · correct b_yx after copying errors', s:cRg10([['30(424) − 120(90)', 1920, ''], ['÷ (30(616) − 120²)', 4080, '÷']], 'Corrected totals: ΣXY = 424, ΣX² = 616.')}),
  XE10('g7', sRg10, {t:'Ex 4 · b_yx from variances and r', s:cRg10([['r', 0.8, ''], ['× σy = √36', 6, '×'], ['÷ σx = √9', 3, '÷']], 'Variances are given: take square roots first (σx = 3, σy = 6).')}),
  XE10('g8', sRg10, {t:'CYP 12.1 Q5 · b_yx from deviation sums', s:cRg10([['Σxy', 24, ''], ['÷ Σx²', 36, '÷']], 'The deviation sums are 0, so 60 and 79 are the real means: b_yx = Σxy/Σx².')}),
  XC10({t:'CYP 12.1 Q5 · b_xy from deviation sums', q:'Σ(X − 60)² = 36, Σ(Y − 79)² = 44, Σ(X − 60)(Y − 79) = 24, both deviation sums 0. Find b_xy. Which variable changes more for a unit change in the other?', given:['Σx² = 36, Σy² = 44, Σxy = 24'], find:'b_xy', ansText:'0.545'}, 24 / 44,
    ['b<sub>xy</sub> = Σxy/Σy² = 24/44 = 0.545', 'b<sub>yx</sub> = 24/36 = 0.667 is larger, so Y changes more per unit change in X', 'Answer: <b>0.545</b>'], cRg10([['Σxy', 24, ''], ['÷ Σy²', 44, '÷']], 'X on Y divides by Σy² (the second letter of the subscript).')),
  XC10({t:'CYP 12.1 Q6 · b_xy from totals', q:'n = 10, ΣX = 50, ΣY = 60, ΣXY = 350, ΣX² = 300, ΣY² = 420. Find b_yx and b_xy.', given:['n = 10, ΣX = 50, ΣY = 60, ΣXY = 350, ΣX² = 300, ΣY² = 420'], find:'b_xy', ansText:'0.833'}, 500 / 600,
    [`b<sub>yx</sub> = ${F('10(350) − 50(60)', '10(300) − 50²')} = ${F(500, 500)} = 1`, `b<sub>xy</sub> = ${F('10(350) − 50(60)', '10(420) − 60²')} = ${F(500, 600)}`, 'Answer: <b>b<sub>xy</sub> = 0.833</b> (b<sub>yx</sub> = 1)'], cRg10([['10(350) − 50(60)', 500, ''], ['÷ (10(420) − 60²)', 600, '÷']], 'Same numerator for both b\'s; b_yx = 500/500 = 1.')),
  XE10('g9', sRg10, {t:'Ex 6 · estimate sales for ₹40,000 adverts'}),
  XE10('g10', sRg10, {t:'Ex 11 · likely price for demand 50 kg'}),
  XE10('g11', sRg10, {t:'Ex 9 · price of share A when B = ₹150'}),
  XE10('g12', sRg10, {t:'Ex 12 · advertisement for sales of ₹64 cr'}),
  XE10('g13', sRg10, {t:'Practice 20 · yield for rainfall 36'}),
  XE10('g14', sRg10, {t:'Ex 10 · estimate Y at X = 23 from totals', s:cRg10([['ȳ', 5, ''], ['+ b_yx(X − x̄) = 1 × (23 − 3)', 20, '+']], 'x̄ = 3, ȳ = 5 and b_yx = 1: Y − 5 = 1(X − 3).')}),
  XE10('g15', sRg10, {t:'Practice 21 · estimate X at Y = 12', s:cRg10([['x̄', 3, ''], ['+ b_xy(Y − ȳ) = 0.8 × (12 − 5)', 5.6, '+']], 'To estimate X use X on Y: X − 3 = 0.8(Y − 5).')}),
  X10('regData', {X:[2, 4, 6, 8, 10], Y:[30, 38, 47, 55, 65], est:{x:12, unit:'thousand'}}, {t:'Factory: cost of 1200 units', tag:'Commerce', q:'Output (hundred units): 2, 4, 6, 8, 10; total cost (₹ thousand): 30, 38, 47, 55, 65. Estimate the cost of producing 1200 units (x = 12).', s:{m:'data', X:[2, 4, 6, 8, 10], Y:[30, 38, 47, 55, 65], line:'yx', est:{x:12}, labX:'output', labY:'cost'}, biz:'The slope b_yx is the extra cost of 100 more units (the marginal cost); the intercept is close to the fixed cost. Budgets are built from this line.'}),
  X10('regSig', {mx:4, my:50, sx:1.2, sy:8, r:0.75, given:'x', val:6, labX:'Advert', labY:'Sales', unit:' lakh'}, {t:'Sales for an advert budget of ₹6 lakh', tag:'Commerce', q:'Advertising X: mean ₹4 lakh, σ 1.2; sales Y: mean ₹50 lakh, σ 8; r = 0.75. Estimate sales when ₹6 lakh is spent on advertising.', s:{m:'sig', mx:4, my:50, sx:1.2, sy:8, r:0.75, given:'x', val:6, labX:'Advert', labY:'Sales'}, biz:'Marketing plans use this line: every extra ₹1 lakh of advertising goes with about ₹5 lakh more sales here, on average.'}),
  X10('regData', {X:[20, 25, 30, 35, 40], Y:[95, 85, 72, 64, 50], est:{y:80, unit:'₹'}}, {t:'Shop: price that sells 80 units', tag:'Commerce', q:'Price X (₹): 20, 25, 30, 35, 40; units sold Y: 95, 85, 72, 64, 50. Which price is likely to sell 80 units? (Estimate X.)', s:{m:'data', X:[20, 25, 30, 35, 40], Y:[95, 85, 72, 64, 50], line:'xy', est:{y:80}, labX:'price', labY:'units'}, biz:'To find the price for a sales target, estimate X from Y with the X-on-Y line. Using the Y-on-X line here is the classic exam trap.'}),
  XC10({t:'r from b_yx = 0.8 and b_xy = 0.45', tag:'Exam', q:'b_yx = 0.8 and b_xy = 0.45. Find r.', given:['b_yx = 0.8', 'b_xy = 0.45'], find:'r', ansText:'0.6'}, 0.6, ['r² = b<sub>yx</sub> × b<sub>xy</sub> = 0.8 × 0.45 = 0.36', 'Both b\'s positive ⇒ r positive', 'Answer: <b>r = 0.6</b>'], cRg10([['b_yx × b_xy = 0.8 × 0.45', 0.36, ''], ['square root (sign of the b\'s)', 0, '√']], 'r is the geometric mean of the two regression coefficients.')),
  XC10({t:'ȳ from the line y = 3 + 0.5x and x̄ = 10', tag:'Exam', q:'The regression line of y on x is y = 3 + 0.5x and x̄ = 10. Find ȳ.', given:['y = 3 + 0.5x', 'x̄ = 10'], find:'ȳ', ansText:'8'}, 8, ['Every regression line passes through (x̄, ȳ)', 'ȳ = 3 + 0.5 × 10', 'Answer: <b>ȳ = 8</b>'], cRg10([['a', 3, ''], ['+ b x̄ = 0.5 × 10', 5, '+']], 'Put x̄ into the line to get ȳ.')),
];
const genRg10 = gen10(() => GEN10.reg(), sRg10, r => isFinite(r.ans));

/* =========================== TWO-LINES tab · scene ln: two lines meet at the means =========================== */
function lnSolve10(L1, L2){
  const [a1, b1, c1] = L1, [a2, b2, c2] = L2, det = a1 * b2 - a2 * b1, mx = (c1 * b2 - c2 * b1) / det, my = (a1 * c2 - a2 * c1) / det;
  let byx = -a1 / b1, bxy = -b2 / a2, yOnX = 1; if (byx * bxy > 1 + 1e-9){ byx = -a2 / b2; bxy = -b1 / a1; yOnX = 2; }
  return {mx, my, byx, bxy, yOnX, r:Math.sign(byx) * Math.sqrt(byx * bxy)};
}
const showL10 = ([a, b, c]) => `${a === 1 ? '' : a === -1 ? '−' : fr(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : fr(Math.abs(b))}y = ${fr(c)}`;
function lnDraw(s, t){
  let svg, val, side;
  if (s.m === 'calc'){ const Lg = ledger10(s.rows, t); svg = Lg.svg; val = Lg.val; side = `<div class="stats-row">${st10('Result', t >= 0.9 ? num10(Lg.val) : '…', 'acc')}</div><p class="note" style="margin:0">${s.cap || ''}</p>`; }
  else if (s.m === 'one'){
    const [a, b, c] = s.L, mx = (c - b * s.my) / a, sp = Math.max(4, 0.6 * Math.max(Math.abs(mx), Math.abs(s.my))), P = plot10([mx - sp, mx + sp], [s.my - sp, s.my + sp]);
    let g = P.g + lineG10(P, s.L, [mx, s.my], ph10(t, 0.05, 0.35), 'stroke:var(--a3);stroke-width:2.6');
    const ha = ph10(t, 0.4, 0.65); if (ha > 0) g += `<line x1="${P.L}" x2="${(P.L + (P.X(mx) - P.L) * ha).toFixed(1)}" y1="${P.Y(s.my).toFixed(1)}" y2="${P.Y(s.my).toFixed(1)}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/>${txt10(P.L + 6, P.Y(s.my) - 6, `ȳ = ${fmt(s.my, 2)}`, 'style="fill:var(--a2);font-weight:700;font-size:12px"')}`;
    const va = ph10(t, 0.7, 0.88); if (va > 0) g += `<line x1="${P.X(mx).toFixed(1)}" x2="${P.X(mx).toFixed(1)}" y1="${P.Y(s.my).toFixed(1)}" y2="${(P.Y(s.my) + (P.H - P.B - P.Y(s.my)) * va).toFixed(1)}" style="stroke:var(--accent);stroke-width:2;stroke-dasharray:6 4"/>`;
    if (t >= 0.9) g += `<circle cx="${P.X(mx).toFixed(1)}" cy="${P.Y(s.my).toFixed(1)}" r="7" style="fill:var(--hl);stroke:var(--ink)"/>${txt10(Math.min(P.W - 90, P.X(mx) + 9), P.H - P.B - 8, `x̄ = ${fmt(mx, 2)}`, 'style="fill:var(--accent);font-weight:700"')}`;
    svg = svg10(P.W, P.H, g, 'one regression line and the mean point'); val = mx;
    side = `<div class="stats-row">${st10('x̄', t >= 0.9 ? fmt(mx, 2) : '…', 'acc')}</div><p class="note" style="margin:0">Any regression line goes through (x̄, ȳ): put ȳ = ${fmt(s.my, 2)} into ${showL10(s.L)} and solve for x.</p>`; }
  else {
    const S = lnSolve10(s.L1, s.L2), sp = Math.max(4, 0.6 * Math.max(Math.abs(S.mx), Math.abs(S.my)), s.xv != null ? 1.3 * Math.abs(s.xv - S.mx) : 0), P = plot10([S.mx - sp, S.mx + sp], [S.my - sp, S.my + sp]);
    const yxL = S.yOnX === 1 ? s.L1 : s.L2, xyL = S.yOnX === 1 ? s.L2 : s.L1, la = t >= 0.62;
    let g = P.g + lineG10(P, s.L1, [S.mx, S.my], ph10(t, 0.05, 0.3), `stroke:${la ? (S.yOnX === 1 ? 'var(--accent)' : 'var(--a3)') : 'var(--a1)'};stroke-width:2.6`) + lineG10(P, s.L2, [S.mx, S.my], ph10(t, 0.3, 0.5), `stroke:${la ? (S.yOnX === 2 ? 'var(--accent)' : 'var(--a3)') : 'var(--a2)'};stroke-width:2.6`);
    const ma = ph10(t, 0.5, 0.6); if (ma > 0) g += `<circle cx="${P.X(S.mx).toFixed(1)}" cy="${P.Y(S.my).toFixed(1)}" r="${(7 + 5 * (1 - ma)).toFixed(1)}" style="fill:var(--hl);stroke:var(--ink);opacity:${ma.toFixed(2)}"/>${ma >= 1 ? txt10(Math.min(P.W - 60, P.X(S.mx) + 10), Math.min(P.H - P.B - 8, P.Y(S.my) + 20), '(x̄, ȳ)', 'style="fill:var(--ink);font-weight:700;font-size:12px"') : ''}`;
    [[s.L1, '(1)', 0, 0.05], [s.L2, '(2)', 1, 0.3]].forEach(([L, nm, k, ts]) => { const seg = clipLine10(L[0], L[1], L[2], P.x0, P.x1, P.y0, P.y1); if (!seg || t < ts + 0.2) return; const e = (seg[0][0] < seg[1][0]) === !k ? seg[0] : seg[1], q = [S.mx + (e[0] - S.mx) * 0.88, S.my + (e[1] - S.my) * 0.88];
      g += txt10(Math.min(P.W - 30, Math.max(P.L + 12, P.X(q[0]) + (k ? 8 : -8))), Math.min(P.H - P.B - 6, Math.max(P.T + 12, P.Y(q[1]) - 6)), nm, `text-anchor="${k ? 'start' : 'end'}" style="fill:${la ? ((k + 1 === S.yOnX) ? 'var(--accent)' : 'var(--a3)') : (k ? 'var(--a2)' : 'var(--a1)')};font-weight:700;font-size:13px"`); });
    let yv = null;
    if (s.xv != null){ yv = (yxL[2] - yxL[0] * s.xv) / yxL[1]; const ea = ph10(t, 0.72, 0.88), st = 'stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4';
      if (ea > 0) g += `<line x1="${P.X(s.xv).toFixed(1)}" x2="${P.X(s.xv).toFixed(1)}" y1="${P.Y(P.y0).toFixed(1)}" y2="${(P.Y(P.y0) + (P.Y(yv) - P.Y(P.y0)) * ea).toFixed(1)}" style="${st}"/>`;
      if (ea >= 1) g += `<circle cx="${P.X(s.xv).toFixed(1)}" cy="${P.Y(yv).toFixed(1)}" r="6" style="fill:var(--a2)"/>${txt10(Math.min(P.W - 120, P.X(s.xv) + 7), P.H - P.B - 8, `y = ${fmt(yv, 2)} at x = ${fmt(s.xv, 2)}`, 'style="fill:var(--a2);font-weight:700"')}`; }
    const sy = s.varx ? S.byx * Math.sqrt(s.varx) / S.r : null;
    val = s.ask === 'mx' ? S.mx : s.ask === 'my' ? S.my : s.ask === 'sy' ? sy : s.ask === 'yat' ? yv : S.r;
    svg = svg10(P.W, P.H, g, 'two regression lines meeting at the means');
    side = `<div class="stats-row">${st10('(x̄, ȳ)', t >= 0.6 ? `(${fr(S.mx)}, ${fr(S.my)})` : '…', 'a1')}${st10('b_yx · b_xy', t >= 0.7 ? `${fr(S.byx)} × ${fr(S.bxy)} = ${fr(S.byx * S.bxy)}` : '…', 'a2')}${st10('r', t >= 0.8 ? fmt(S.r, 4) : '…', 'a3')}${s.ask !== 'r' ? st10(s.ask === 'mx' ? 'x̄' : s.ask === 'my' ? 'ȳ' : s.ask === 'sy' ? 'σy' : 'y', t >= 0.9 ? fmt(val, 4) : '…', 'acc') : ''}</div>${gauge10(S.r, t >= 0.8)}
      <p class="note" style="margin:0">${t >= 0.62 ? `<span style="color:var(--accent);font-weight:700">(${S.yOnX}) ${showL10(yxL)}: y on x</span> · <span style="color:var(--a3);font-weight:700">(${3 - S.yOnX}) ${showL10(xyL)}: x on y</span><br>` : ''}The lines cross at the means. Line (${S.yOnX}) is y on x because that choice makes b<sub>yx</sub> · b<sub>xy</sub> ≤ 1. ${s.ask === 'sy' ? `σy = b<sub>yx</sub> σx / r = ${fr(S.byx)} × √${s.varx} ÷ ${fmt(S.r, 4)}.` : 'The smaller the angle between the lines, the stronger the correlation.'}</p>`; }
  $('#lnG').innerHTML = svg; $('#lnR').innerHTML = side; return val;
}
SC10.ln = {secs:6, def:() => ({m:'two', L1:[-1, 2, 50], L2:[-2, 3, 10], ask:'r'}), draw:lnDraw};
const sLn10 = (k, p) => k === 'lines' ? {m:'two', L1:p.L1, L2:p.L2, ask:p.ask || 'r', varx:p.varx} : null;
const cLn10 = (rows, cap) => ({m:'calc', rows, cap});
const LN_ITEMS = () => [
  XE10('l1', sLn10, {t:'Ex 7/15 · find r from 2y − x = 50, 3y − 2x = 10'}),
  XE10('l2', sLn10, {t:'Ex 7/15 · find x̄ from the same lines'}),
  XE10('l3', sLn10, {t:'Ex 8 · 20X − 9Y = 107, 4X − 5Y = −33'}),
  XE10('l4', sLn10, {t:'Ex 13 · 3X − 2Y = 5, X − 4Y = 7'}),
  XE10('l5', sLn10, {t:'Practice 23 · watch the sign of r'}),
  XE10('l6', sLn10, {t:'Practice 24 · σy from the lines and Var(x)'}),
  XE10('l7', sLn10, {t:'MCQ 3 · most likely y when x = 6', s:{m:'two', L1:[9, 5, 74], L2:[1, 4, 34], ask:'yat', xv:6}}),
  XE10('l8', sLn10, {t:'MCQ 1 · x̄ from one line and ȳ', s:{m:'one', L:[8, 5, 240], my:32}}),
  XE10('l9', sLn10, {t:'MCQ 4 · b_vu after a change of scale', s:cLn10([['b_yx', 1.5, ''], ['× (scale of v)/(scale of u) = (−2)/2', -1, '×']], 'Origin shifts change nothing; scale factors multiply b by (scale of the new y)/(scale of the new x), sign included.')}),
  XE10('l10', sLn10, {t:'MCQ 6 · b_xy from the line and r', s:cLn10([['r² = (3/4)²', 0.5625, ''], ['÷ b_yx = 5/4', 1.25, '÷']], 'b_yx × b_xy = r², so b_xy = r² ÷ b_yx.')}),
  XE10('l11', sLn10, {t:'MCQ 10 · Σ(y − ȳ)² from b_xy', s:cLn10([['Σxy', -26, ''], ['÷ b_xy', -1.3, '÷']], 'b_xy = Σxy/Σy² ⇒ Σy² = Σxy ÷ b_xy.')}),
  XE10('l12', sLn10, {t:'MCQ 5 · r from two negative b\'s', s:cLn10([['b_yx × b_xy = (−2)(−1/8)', 0.25, ''], ['square root', 0, '√'], ['× (−1): both b\'s are negative', -1, '×']], 'r takes the common sign of the b\'s.')}),
  X10('lines', {L1:[-4, 5, 50], L2:[20, -9, 38], ask:'my'}, {t:'Advertising and sales: average sales ȳ', tag:'Commerce', q:'For advertising x (₹ lakh) and sales y (₹ crore) the regression lines are −4x + 5y = 50 and 20x − 9y = 38. Find the average sales ȳ.', s:{m:'two', L1:[-4, 5, 50], L2:[20, -9, 38], ask:'my'}, biz:'A report may publish only the two fitted lines. Solving them recovers the average advertising (₹10 lakh) and average sales (₹18 crore).'}),
  X10('lines', {L1:[-4, 5, 50], L2:[20, -9, 38], ask:'sy', varx:16}, {t:'Advertising and sales: σ of sales', tag:'Commerce', q:'Same lines −4x + 5y = 50 and 20x − 9y = 38, and Var(x) = 16. Find σ_y, the standard deviation of sales.', s:{m:'two', L1:[-4, 5, 50], L2:[20, -9, 38], ask:'sy', varx:16}, biz:'σ of sales measures how risky the sales figure is; here it comes out of the lines without the raw data.'}),
  X10('lines', {L1:[2, 3, 60], L2:[10, 3, 108], ask:'r'}, {t:'Price and demand: r from two lines', tag:'Commerce', q:'For price x (₹) and demand y (units) the regression lines are 2x + 3y = 60 and 10x + 3y = 108. Find r.', s:{m:'two', L1:[2, 3, 60], L2:[10, 3, 108], ask:'r'}, biz:'Both slopes are negative, so r is negative: the higher the price, the lower the demand.'}),
  X10('lines', {L1:[20, -9, 107], L2:[4, -5, -33], ask:'mx'}, {t:'Ex 8 lines · find x̄', tag:'Exam', q:'The regression lines are 20x − 9y = 107 and 4x − 5y = −33. Find x̄.', s:{m:'two', L1:[20, -9, 107], L2:[4, -5, -33], ask:'mx'}}),
  X10('lines', {L1:[3, 2, 26], L2:[6, 1, 31], ask:'r'}, {t:'3x + 2y = 26, 6x + y = 31: find r', tag:'Exam', q:'The regression lines are 3x + 2y = 26 and 6x + y = 31. Find r.', s:{m:'two', L1:[3, 2, 26], L2:[6, 1, 31], ask:'r'}}),
  X10('lines', {L1:[3, 2, 26], L2:[6, 1, 31], ask:'my'}, {t:'3x + 2y = 26, 6x + y = 31: find ȳ', tag:'Exam', q:'The regression lines are 3x + 2y = 26 and 6x + y = 31. Find ȳ.', s:{m:'two', L1:[3, 2, 26], L2:[6, 1, 31], ask:'my'}}),
];
const genLn10 = gen10(() => GEN10.lines(), sLn10, r => isFinite(r.ans));

/* =========================== wire the scenes + dropdowns + commerce cards into the tabs =========================== */
const R10old = Object.assign({}, RR), A10old = Object.assign({}, AA);
RR.start = () => R10old.start().replace('</ol>', '<li><b>New:</b> the Table trainer, Least-squares and Two-lines tabs open with pictures you can <b>▶ Play</b> or scrub (deviations, quartiles, percentile rank, scatter quadrants, rank lines, a turning regression line, two lines meeting at the means), an <b>Examples</b> dropdown (book, commerce and exam questions, plus "+ 5 new") that loads into the picture, and <b>Commerce in action</b> cards.</li></ol>');
RR.table = () => `<section class="panel"><h2>Watch the spread being measured</h2><p class="big-idea"><b>Big idea:</b> find the centre, measure every value's distance from it, then average those distances (MD) or their squares (σ²). Quartiles look only at the middle half.</p>
  ${scene10('ds', 'deviations appear one by one')}${exh10}${xbox('ds', {items:DS_ITEMS, gen:genDs10, load:load10('ds'), label:'Examples', preGen:3})}</section>
 <section class="panel"><h2>Watch a percentile rank</h2><p class="big-idea"><b>Big idea:</b> percentile rank = the % of the group below you, counting yourself (and anyone tied with you) as half.</p>
  ${scene10('pk', 'the group below you lights up')}${exh10}${xbox('pk', {items:PK_ITEMS, gen:genPk10, load:load10('pk'), label:'Examples', preGen:3})}</section>
 <section class="panel"><h2>Watch correlation build up</h2><p class="big-idea"><b>Big idea:</b> Pearson's r adds up the rectangles each point makes with the mean point (green +, red −). Spearman's rₛ compares two rankings: the flatter the lines between them, the closer rₛ is to 1.</p>
  ${scene10('rc', 'points, quadrants, then r')}${exh10}${xbox('rc', {items:RC_ITEMS, gen:genRc10, load:load10('rc'), label:'Examples', preGen:3})}</section>${R10old.table()}
 ${biz10([['Risk and consistency', 'σ and CV are how investors measure risk: a share whose returns swing widely has a high σ. Factories use σ of product weights to check that packets are filled consistently.'], ['Rankings and percentiles', 'Salespeople, mutual funds and exam candidates are compared by percentile rank. "Top 10 percentile" bonuses and admission cut-offs are percentile ranks.'], ['Do two things move together?', 'Retailers check r between temperature and ice-cream sales, banks between income and loan size. Spearman\'s rₛ handles ratings and rankings, like customer satisfaction scores.']])}`;
AA.table = () => { A10old.table(); mount10('ds'); mount10('pk'); mount10('rc'); };
RR.ls = () => `<section class="panel"><h2>Watch the regression line turn into place</h2><p class="big-idea"><b>Big idea:</b> the least-squares line always passes through (x̄, ȳ). Turn it about that point and the total squared error falls until the slope reaches b<sub>yx</sub> (or b<sub>xy</sub> for the X-on-Y line). Then read an estimate off the line.</p>
  ${scene10('rg', 'the line pivots about the means')}${exh10}${xbox('rg', {items:RG_ITEMS, gen:genRg10, load:load10('rg'), label:'Examples', preGen:3})}</section>${R10old.ls()}
 ${biz10([['Budgeting and costing', 'Fit cost against output: the slope is the variable cost per unit and the intercept is roughly the fixed cost. Next year\'s budget reads costs off the line.'], ['Sales forecasting', 'Firms regress sales on advertising, price or income to plan stock and targets. Estimate Y from X with Y on X; to find the X needed for a target Y, use X on Y.'], ['Beta of a share', 'In finance the slope of a share\'s return on the market\'s return is its "beta": a beta of 1.4 means the share tends to move 1.4% for each 1% move of the market.']])}`;
AA.ls = () => { A10old.ls(); mount10('rg'); };
RR.lines = () => `<section class="panel"><h2>Watch two regression lines meet</h2><p class="big-idea"><b>Big idea:</b> the two lines cross at (x̄, ȳ). Decide which line is y on x by the product test (b<sub>yx</sub> · b<sub>xy</sub> ≤ 1); then r = ±√(product), with the sign of the b's.</p>
  ${scene10('ln', 'two lines, their meeting point, then r')}${exh10}${xbox('ln', {items:LN_ITEMS, gen:genLn10, load:load10('ln'), label:'Examples', preGen:3})}</section>${R10old.lines()}
 ${biz10([['Reading published lines', 'Research reports and annual reviews often print only the two fitted equations. From them you can still get the averages, the strength of the link (r) and a missing σ.'], ['Sanity check on a report', 'If the two slopes multiply to more than 1, or have different signs, the equations cannot be regression lines: an auditor or analyst would query the figures.'], ['Demand and pricing', 'Price and demand lines with negative slopes give a negative r. The y-on-x line predicts demand at a new price; the x-on-y line gives the price for a sales target.']])}`;
AA.lines = () => { A10old.lines(); mount10('ln'); };
