/* ================= Class XII · Chapter 2 · Matrices and Determinants ================= */
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {area:1, prop:1, elem:1, leo:1};
document.head.insertAdjacentHTML('beforeend', `<style>
.mxw{display:inline-block;max-width:100%;overflow-x:auto;vertical-align:middle}
.mx{position:relative;display:inline-grid;column-gap:12px;row-gap:1px;padding:3px 10px;margin:3px 2px;text-align:center;font:500 14px/1.45 var(--f-mono);white-space:nowrap;vertical-align:middle}
.mx::before,.mx::after{content:"";position:absolute;top:0;bottom:0;width:6px;border:1.6px solid currentColor}
.mx::before{left:0;border-right:0}.mx::after{right:0;border-left:0}
.mx.dt::before,.mx.dt::after{width:0;border-top:0;border-bottom:0}
.mx .bar{border-left:1.5px solid currentColor;padding-left:9px}
.mx .hl{background:var(--hl);color:var(--hl-ink);border-radius:4px}
.mx .hl2{background:var(--accent-soft);color:var(--accent);border-radius:4px}
.mx .mxcell{cursor:pointer;border-radius:4px}.mx .mxcell:hover{outline:1px dashed var(--accent)}
.mxin{display:inline-grid;gap:4px;margin:4px 0}
.mxin input{width:100%;min-width:0;padding:5px 3px;text-align:center;font:14px var(--f-mono);border:1px solid var(--line);border-radius:6px;background:var(--paper);color:var(--ink)}
.edrow{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
.edbox .lbl select{margin-left:4px}
.outw{overflow-x:auto;max-width:100%}
</style>`);

/* ---------- exact-looking numbers: 0.6 → 3/5 ---------- */
function rat(x, maxDen = 20000){ if (!isFinite(x)) return null; const s = x < 0 ? -1 : 1, X = Math.abs(x); let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = X;
  for (let i = 0; i < 40; i++){ const a = Math.floor(b); [h1, h0] = [a * h1 + h0, h1]; [k1, k0] = [a * k1 + k0, k1]; if (k1 > maxDen) return null;
    if (Math.abs(X - h1 / k1) <= 1e-9 * Math.max(1, X)) return {n:s * h1, d:k1}; const f = b - a; if (f < 1e-15) break; b = 1 / f; }
  return null; }
const q = x => { if (typeof x !== 'number') return String(x); if (Math.abs(x) < 1e-10) return '0'; const f = rat(x); if (!f) return String(+x.toFixed(4)).replace('-', M); return (f.n < 0 ? M : '') + Math.abs(f.n) + (f.d === 1 ? '' : '/' + f.d); };
const qa = x => q(x).replace(M, '-');
const pr = x => (typeof x === 'number' && x < 0) ? `(${q(x)})` : q(x);
const sgn = (v, first) => first ? q(v) : (v < 0 ? ` − ${q(-v)}` : ` + ${q(v)}`);
const cl = x => { const r = Math.round(x); return Math.abs(x - r) < 1e-9 ? r + 0 : x; };

/* ---------- matrix arithmetic ---------- */
const mmap = (A, f) => A.map((r, i) => r.map((x, j) => f(x, i, j)));
const mT = A => A[0].map((_, j) => A.map(r => r[j]));
const idm = n => Array.from({length:n}, (_, i) => Array.from({length:n}, (_, j) => i === j ? 1 : 0));
const mmul = (A, B) => A.map(r => B[0].map((_, j) => cl(r.reduce((s, x, k) => s + x * B[k][j], 0))));
const mlin = terms => terms.reduce((S, [k, A]) => S ? mmap(S, (x, i, j) => cl(x + k * A[i][j])) : mmap(A, x => cl(k * x)), null);
const mminor = (A, i, j) => A.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j));
const mdet = A => A.length === 1 ? A[0][0] : cl(A[0].reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x * mdet(mminor(A, 0, j)), 0));
const mcof = A => A.length === 1 ? [[1]] : A.map((r, i) => r.map((_, j) => cl(((i + j) % 2 ? -1 : 1) * mdet(mminor(A, i, j)))));
const madj = A => mT(mcof(A));
const minv = A => { const d = mdet(A); return mmap(madj(A), x => cl(x / d)); };
const isZero = A => A.every(r => r.every(x => Math.abs(x) < 1e-12));
const same = (A, B) => A.length === B.length && A[0].length === B[0].length && A.every((r, i) => r.every((x, j) => Math.abs(x - B[i][j]) < 1e-9));
const col = v => v.map(x => [x]);
const withCol = (A, j, b) => A.map((r, i) => r.map((x, c) => c === j ? b[i] : x));
function rank(A){ const W = A.map(r => r.slice()), R = W.length, C = W[0].length; let rk = 0;
  for (let c = 0; c < C && rk < R; c++){ let p = -1, best = 1e-9; for (let r = rk; r < R; r++) if (Math.abs(W[r][c]) > best){ best = Math.abs(W[r][c]); p = r; } if (p < 0) continue;
    [W[rk], W[p]] = [W[p], W[rk]]; for (let r = 0; r < R; r++) if (r !== rk){ const f = W[r][c] / W[rk][c]; W[r] = W[r].map((x, j) => x - f * W[rk][j]); } rk++; }
  return rk; }
const rm = (m, n, lo = -5, hi = 9) => Array.from({length:m}, () => Array.from({length:n}, () => rnd(lo, hi)));
function rmNS(n, lo = -3, hi = 5, maxD = 30){ for (;;){ const A = rm(n, n, lo, hi), d = mdet(A); if (d !== 0 && Math.abs(d) <= maxD) return A; } }

/* ---------- display ---------- */
function mx(A, o = {}){ const n = A[0].length;
  return `<span class="mxw"><span class="mx${o.det ? ' dt' : ''}" style="grid-template-columns:repeat(${n},auto)">${A.map((r, i) => r.map((x, j) => { const h = o.hl ? o.hl(i, j) : 0, c = [o.bar === j ? 'bar' : '', h === 2 ? 'hl2' : h ? 'hl' : '', o.click ? 'mxcell' : ''].filter(Boolean).join(' ');
    return `<span${c ? ` class="${c}"` : ''}${o.click ? ` data-cell="${i},${j}"` : ''}>${q(x)}</span>`; }).join('')).join('')}</span></span>`; }
const dt = A => mx(A, {det:true});
const matStr = A => A.map(r => r.map(q).join(' ')).join('; ');
const m2 = B => `(${q(B[0][0])})(${q(B[1][1])}) − (${q(B[0][1])})(${q(B[1][0])})`;
const VARS = ['x', 'y', 'z'];
function eqStr(r, c, vars = VARS){ let s = ''; r.forEach((a, j) => { if (Math.abs(a) < 1e-12) return; const ab = Math.abs(a), t = (ab === 1 ? '' : q(ab)) + vars[j]; s += s ? (a < 0 ? ' − ' : ' + ') + t : (a < 0 ? M : '') + t; }); return (s || '0') + ' = ' + q(c); }
const eqList = (A, b, vars = VARS) => A.map((r, i) => eqStr(r, b[i], vars)).join(', &nbsp;');
function linLab(terms){ return terms.map(([k, nm], t) => (t ? (k < 0 ? ' − ' : ' + ') : (k < 0 ? M : '')) + (Math.abs(k) === 1 ? '' : q(Math.abs(k))) + nm).join(''); }
function buildLab(rule, a, b, d){ const c = x => x === 1 ? '' : x, den = d === 1 ? '' : `/${d}`;
  return rule === 'lin' ? `(${c(a)}i + ${c(b)}j)${den}` : rule === 'sq' ? `(${c(a)}i + ${c(b)}j)²${den}` : `|${c(a)}i − ${c(b)}j|${den}`; }

/* ---------- answer checkers ---------- */
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.006) + 1e-12;
// a matrix: [[1,2],[3,4]] · 1 2; 3 4 · [1 2; 3 4] · rows on new lines · fractions · a scalar in front: 1/5 [3 1; -2 1]
function parseMat(v){
  let s = String(v).replace(/[−–]/g, '-').replace(/ /g, ' ').trim(); if (!s) return null;
  let k = 1; const m = s.match(/^\(?\s*(-?\d*\.?\d+(?:\/\d+)?)\s*\)?\s*[*×·]?\s*(\[[\s\S]*\])\s*$/);
  if (m){ k = parseAns(m[1]); s = m[2]; }
  let rows = /\]\s*[,;]?\s*\[/.test(s) ? s.split(/\]\s*[,;]?\s*\[/) : s.replace(/[\[\]]/g, '').split(/;|\n/);
  rows = rows.map(r => r.replace(/[\[\]]/g, '').trim()).filter(Boolean);
  const A = rows.map(r => r.split(/[\s,]+/).filter(Boolean).map(x => parseAns(x)));
  if (!A.length || !isFinite(k) || A.some(r => !r.length || r.length !== A[0].length || r.some(x => !isFinite(x)))) return null;
  return A.map(r => r.map(x => x * k)); }
const ZW = /^(o|0|zero|zero matrix|null|null matrix|o matrix|the zero matrix)$/i, IW = /^(i|i2|i3|identity|identity matrix|unit matrix|the identity matrix)$/i;
const chkMat = Tg => v => { const s = String(v).trim(); if (!s) return 'blank';
  const flat = Tg.flat(), z = flat.every(x => x === 0), id = Tg.length === Tg[0].length && Tg.every((r, i) => r.every((x, j) => x === (i === j ? 1 : 0)));
  if (ZW.test(s)) return z ? 'ok' : 'no'; if (IW.test(s)) return id ? 'ok' : 'no';
  const A = parseMat(s); if (!A) return 'no';
  if (A.length === Tg.length && A[0].length === Tg[0].length) return A.every((r, i) => r.every((x, j) => near(x, Tg[i][j]))) ? 'ok' : 'no';
  const vec = Tg.length === 1 || Tg[0].length === 1, fa = A.flat();
  return vec && (A.length === 1 || A[0].length === 1) && fa.length === flat.length && fa.every((x, i) => near(x, flat[i])) ? 'ok' : 'no'; };
// a solution vector: "x = 1, y = -1" · "(1, -1)" · "1, -1" · "y = 2, x = 1"
function parseVec(v, names){ const s = String(v).replace(/[−–]/g, '-').replace(/₹/g, '').toLowerCase();
  if (names){ const pr2 = [...s.matchAll(/([a-z])\s*=\s*(-?\d*\.?\d+(?:\/\d+)?)/g)]; if (pr2.length >= names.length){ const o = names.map(n => { const p = pr2.find(x => x[1] === n); return p ? parseAns(p[2]) : NaN; }); if (o.every(isFinite)) return o; } }
  return (s.replace(/[a-z]\s*=/g, ' ').match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns); }
const chkVec = (vals, names) => v => { if (!String(v).trim()) return 'blank'; const u = parseVec(v, names); return u.length === vals.length && vals.every((t, i) => isFinite(u[i]) && near(u[i], t)) ? 'ok' : 'no'; };
const chkN = t => v => { const s = String(v).replace(/^\s*[a-z]\s*=\s*/i, '').replace(/\s*(sq\.?\s*units?|square units|units?)\s*$/i, ''); if (!s.trim()) return 'blank'; const u = parseAns(s); return isFinite(u) && near(u, t) ? 'ok' : 'no'; };
const chkCase = kind => v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank'; const inf = /infinit|many sol|dependent/.test(s), none = /no sol|inconsistent|not consistent|\bnone\b/.test(s);
  return (kind === 'inf' ? inf && !none : none && !inf) ? 'ok' : 'no'; };
const chkDNE = v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank'; return /not|\bno\b|doesn|singular|dne|none|cannot|undefined/.test(s) && !/\[/.test(s) ? 'ok' : 'no'; };
const chkNV = v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank'; return /not\s*viable|non-?\s*viable|unviable|\bno\b/.test(s) ? 'ok' : 'no'; };
const ord = s => { const m = String(s).match(/(\d+)\s*(?:x|×|\*|by)\s*(\d+)/i); return m ? [+m[1], +m[2]] : null; };
const chkType = (words, m, n) => v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank'; const o = ord(s); return o && o[0] === m && o[1] === n && words.some(w => s.includes(w)) ? 'ok' : 'no'; };
const chkOrders = list => v => { const s = String(v); if (!s.trim()) return 'blank'; const got = [...s.matchAll(/(\d+)\s*(?:x|×|\*|by)\s*(\d+)/gi)].map(m => m[1] + 'x' + m[2]), want = list.map(([a, b]) => a + 'x' + b);
  return got.length === want.length && new Set(got).size === got.length && want.every(w => got.includes(w)) ? 'ok' : 'no'; };
const chkOrdList = seq => v => { const s = String(v); if (!s.trim()) return 'blank'; const parts = s.split(/[,;]/).map(x => x.trim()).filter(Boolean); if (parts.length !== seq.length) return 'no';
  return seq.every((w, i) => { const o = ord(parts[i]); return w ? o && o[0] === w[0] && o[1] === w[1] : !o && /not|no|undefined|impossible|np|—|-/.test(parts[i].toLowerCase()); }) ? 'ok' : 'no'; };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|true|symmetric)/.test(s) && !/\b(not|no)\b/.test(s); return y === yes ? 'ok' : 'no'; };
const chkWord = list => v => { const s = String(v).trim().toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); if (!s) return 'blank'; return list.some(w => s === w || s.replace(/ matrix$/, '') === w) ? 'ok' : 'no'; };
const chkCond = reqs => v => { const s = String(v).toLowerCase().replace(/\s/g, ''); if (!s) return 'blank'; return reqs.every(r => new RegExp(r).test(s)) ? 'ok' : 'no'; };

/* ---------- reusable working ---------- */
function detWork(A, line, nm = 'A'){ const n = A.length, v = mdet(A);
  if (n === 1) return {v, lines:[`|${nm}| = ${q(v)} (a 1 × 1 determinant is the element itself)`]};
  if (n === 2) return {v, lines:[`|${nm}| = ${m2(A)} = ${q(cl(A[0][0] * A[1][1]))} − ${pr(cl(A[0][1] * A[1][0]))} = <b>${q(v)}</b>`]};
  if (!line){ let z = -1; for (let k = 0; k < 3; k++){ const zr = A[k].filter(x => x === 0).length, zc = A.filter(r => r[k] === 0).length; if (zr > z){ z = zr; line = ['R', k]; } if (zc > z){ z = zc; line = ['C', k]; } } }
  const [t, k] = line, cells = [0, 1, 2].map(m => t === 'R' ? [k, m] : [m, k]);
  const P = cells.map(([i, j]) => { const s = (i + j) % 2 ? -1 : 1, Mi = mminor(A, i, j), mv = mdet(Mi); return {s, a:A[i][j], Mi, mv, val:cl(s * A[i][j] * mv)}; });
  const sg = (p, u) => u ? (p.s > 0 ? ' + ' : ' − ') : (p.s > 0 ? '' : M);
  return {v, line, lines:[
    `Expand along ${t}${k + 1} (place signs ${P.map(p => p.s > 0 ? '+' : '−').join(' ')}): |${nm}| = ${P.map((p, u) => `${sg(p, u)}${pr(p.a)}${dt(p.Mi)}`).join('')}`,
    `= ${P.map((p, u) => `${sg(p, u)}${pr(p.a)}[${m2(p.Mi)}]`).join('')} = ${P.map((p, u) => `${sg(p, u)}${pr(p.a)}(${q(p.mv)})`).join('')}`,
    `= ${P.map((p, u) => sgn(p.val, !u)).join('')} = <b>${q(v)}</b>`]}; }
function cofLines(A){ const C = mcof(A);
  if (A.length === 2) return {C, lines:[`Cofactors: A<sub>11</sub> = ${q(C[0][0])}, A<sub>12</sub> = −(${q(A[1][0])}) = ${q(C[0][1])}, A<sub>21</sub> = −(${q(A[0][1])}) = ${q(C[1][0])}, A<sub>22</sub> = ${q(C[1][1])}`]};
  return {C, lines:A.map((r, i) => `Row ${i + 1} cofactors: ` + r.map((_, j) => `A<sub>${i + 1}${j + 1}</sub> = ${(i + j) % 2 ? '−' : '+'}[${m2(mminor(A, i, j))}] = ${q(C[i][j])}`).join('; '))}; }
// Gauss(–Jordan) elimination on an augmented matrix; n = coefficient columns; full = clear above the pivots too
function gj(Aug, n, full){ const W = Aug.map(r => r.slice()), ops = [], R = W.length, snap = () => W.map(r => r.slice());
  for (let c = 0; c < Math.min(n, R); c++){
    if (Math.abs(W[c][c]) !== 1){ let r = -1; for (let i = c + 1; i < R; i++) if (Math.abs(W[i][c]) === 1){ r = i; break; }
      if (r < 0 && Math.abs(W[c][c]) < 1e-12) for (let i = c + 1; i < R; i++) if (Math.abs(W[i][c]) > 1e-12){ r = i; break; }
      if (r < 0 && Math.abs(W[c][c]) < 1e-12) return {ops, M:W, fail:c};
      if (r > 0){ [W[c], W[r]] = [W[r], W[c]]; ops.push({txt:`R${c + 1} ↔ R${r + 1}`, M:snap()}); } }
    const p = W[c][c]; if (p !== 1){ W[c] = W[c].map(x => cl(x / p)); ops.push({txt:p === -1 ? `R${c + 1} → −R${c + 1}` : `R${c + 1} → R${c + 1} ÷ ${pr(p)}`, M:snap()}); }
    const el = []; W.forEach((r, i) => { if (i === c || (!full && i < c)) return; const f = r[c]; if (Math.abs(f) < 1e-12) return; W[i] = r.map((x, j) => cl(x - f * W[c][j])); el.push(`R${i + 1} → R${i + 1} ${f > 0 ? '−' : '+'} ${Math.abs(f) === 1 ? '' : Number.isInteger(f) ? q(Math.abs(f)) : `(${q(Math.abs(f))})`}R${c + 1}`); });
    if (el.length) ops.push({txt:el.join(', '), M:snap()}); }
  return {ops, M:W}; }
const mAns = (R, ph) => ({ans:NaN, tgt:R, check:chkMat(R), ansText:matStr(R), ph:ph || 'e.g. 1 2; 3 4  or  [[1,2],[3,4]]'});
const vAns = (X, vars) => ({ans:NaN, tgt:X, check:chkVec(X, vars), ansText:vars.map((v, i) => `${v} = ${q(X[i])}`).join(', '), ph:'e.g. ' + vars.map((v, i) => `${v} = ${i + 1}`).join(', ')});

/* ---------- templates ---------- */
const T = {
  custom(o){ return o; },
  lin({terms}){ const A0 = terms[0][2], m = A0.length, n = A0[0].length, R = mlin(terms.map(([k,, A]) => [k, A])), lab = linLab(terms), sc = terms.filter(([k]) => Math.abs(k) !== 1);
    const ex = A0.map((r, i) => r.map((_, j) => terms.map(([k,, A], t) => sgn(cl(k * A[i][j]), !t)).join('')));
    return {given:terms.map(([, nm, A]) => `${nm} = ${mx(A)}`), find:lab, ...mAns(R),
      steps:[`All the matrices are ${m} × ${n} (same order), so ${lab} is defined and is also ${m} × ${n}`,
        ...(sc.length ? [`Multiply by the scalars first (every element): ${sc.map(([k, nm, A]) => `${q(k)}${nm} = ${mx(mmap(A, x => cl(k * x)))}`).join(' and ')}`] : []),
        `Combine corresponding elements: ${mx(ex)}`, `Answer: <b>${lab} = ${mx(R)}</b>`]}; },
  mul({A, B, nA = 'A', nB = 'B'}){ const m = A.length, n = A[0].length, p = B[0].length;
    if (n !== B.length) return {given:[`${nA}: ${m} × ${n}`, `${nB}: ${B.length} × ${p}`], find:`${nA}${nB}`, ans:NaN, tgt:'np', check:chkWord(['not defined', 'not possible', 'undefined', 'no']), ansText:'not defined',
      steps:[`Columns of ${nA} = ${n} but rows of ${nB} = ${B.length}`, `Answer: <b>${nA}${nB} is not defined</b>`]};
    const R = mmul(A, B);
    return {given:[`${nA} = ${mx(A)} (${m} × ${n})`, `${nB} = ${mx(B)} (${n} × ${p})`], find:`${nA}${nB}`, ...mAns(R),
      steps:[`Columns of ${nA} = ${n} = rows of ${nB}, so ${nA}${nB} is defined; its order is ${m} × ${p}`,
        ...A.map((r, i) => `Row ${i + 1} of ${nA} × each column of ${nB}: ` + B[0].map((_, j) => `(${i + 1},${j + 1}): ${r.map((a, k) => `(${q(a)})(${q(B[k][j])})`).join(' + ')} = ${q(R[i][j])}`).join('; ')),
        `Answer: <b>${nA}${nB} = ${mx(R)}</b>`]}; },
  poly({A, terms, lab}){ const P = [idm(A.length), A], top = Math.max(...terms.map(t => t[0])); for (let k = 2; k <= top; k++) P.push(mmul(P[k - 1], A));
    const R = mlin(terms.map(([k, c]) => [c, P[k]])), nm = k => k === 0 ? 'I' : k === 1 ? 'A' : 'A' + ['', '', '²', '³'][k];
    const ex = A.map((r, i) => r.map((_, j) => terms.map(([k, c], t) => sgn(cl(c * P[k][i][j]), !t)).join('')));
    return {given:[`A = ${mx(A)}`], find:lab, ...mAns(R),
      steps:[...(top >= 2 ? [`A² = A·A = ${mx(A)}${mx(A)} = ${mx(P[2])} (row × column)`] : []), ...(top >= 3 ? [`A³ = A²·A = ${mx(P[2])}${mx(A)} = ${mx(P[3])}`] : []),
        `${lab}: ${terms.map(([k, c]) => `${Math.abs(c) === 1 ? '' : q(Math.abs(c))}${nm(k)}`).join(', ')} — combine element by element: ${mx(ex)}`,
        `Answer: <b>${lab} = ${mx(R)}</b>${isZero(R) ? ' = O, the zero matrix ✓' : ''}`]}; },
  tr({A, nm = 'A'}){ const R = mT(A);
    return {given:[`${nm} = ${mx(A)} (${A.length} × ${A[0].length})`], find:`${nm}′`, ...mAns(R),
      steps:[`${nm} is ${A.length} × ${A[0].length}, so ${nm}′ is ${A[0].length} × ${A.length}`, `Row i of ${nm} becomes column i of ${nm}′: ` + A.map((r, i) => `row ${i + 1} (${r.map(q).join(', ')}) → column ${i + 1}`).join('; '), `Answer: <b>${nm}′ = ${mx(R)}</b>`]}; },
  split({A, part}){ const At = mT(A), S = mlin([[1, A], [1, At]]), D = mlin([[1, A], [-1, At]]), P = mmap(S, x => cl(x / 2)), Q = mmap(D, x => cl(x / 2)), R = part === 'P' ? P : Q;
    return {given:[`A = ${mx(A)}`], find:part === 'P' ? 'symmetric part P = ½(A + A′)' : 'skew-symmetric part Q = ½(A − A′)', ...mAns(R),
      steps:[`A′ = ${mx(At)}`, `A + A′ = ${mx(S)} ⇒ P = ½(A + A′) = ${mx(P)}; P′ = P, so P is symmetric`, `A − A′ = ${mx(D)} ⇒ Q = ½(A − A′) = ${mx(Q)}; Q′ = −Q and its diagonal is all 0, so Q is skew-symmetric`,
        `Check: P + Q = ${mx(mlin([[1, P], [1, Q]]))} = A ✓`, `Answer: <b>${part} = ${mx(R)}</b>`]}; },
  det({A, nm = 'A', line}){ const w = detWork(A, line, nm);
    return {given:[`${nm} = ${mx(A)}`], find:`|${nm}|`, ans:w.v, ansText:q(w.v), steps:w.lines.concat([`Answer: <b>|${nm}| = ${q(w.v)}</b>${w.v === 0 ? ' — so the matrix is singular' : ''}`])}; },
  minor({A, i, j, cof}){ const Mi = mminor(A, i, j), mv = mdet(Mi), s = (i + j) % 2 ? -1 : 1, cv = cl(s * mv), v = cof ? cv : mv, ij = `${i + 1}${j + 1}`;
    return {given:[`${dt(A)}`, `element ${q(A[i][j])} in row ${i + 1}, column ${j + 1}`], find:cof ? `cofactor A<sub>${ij}</sub>` : `minor M<sub>${ij}</sub>`, ans:v, ansText:q(v),
      steps:[`${q(A[i][j])} is a<sub>${ij}</sub>: delete row ${i + 1} and column ${j + 1}`, `M<sub>${ij}</sub> = ${dt(Mi)} = ${Mi.length === 1 ? q(mv) : m2(Mi) + ' = ' + q(mv)}`,
        cof ? `A<sub>${ij}</sub> = (−1)<sup>${i + 1}+${j + 1}</sup> M<sub>${ij}</sub> = ${s > 0 ? '+' : '−'}(${q(mv)}) = ${q(cv)}` : `(The cofactor would be (−1)<sup>${i + 1}+${j + 1}</sup> × ${pr(mv)} = ${q(cv)}.)`,
        `Answer: <b>${cof ? 'A' : 'M'}<sub>${ij}</sub> = ${q(v)}</b>`]}; },
  singk({a, b, d}){ const k = cl(a * d / b);
    return {given:[`${mx([[a, b], ['k', d]])} is singular`], find:'k', ans:k, ansText:`k = ${q(k)}`, check:chkN(k), ph:'k = …',
      steps:['Singular ⇔ determinant = 0', `(${q(a)})(${q(d)}) − (${q(b)})(k) = 0 ⇒ ${q(cl(a * d))} ${b > 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : q(Math.abs(b))}k = 0`, `k = ${q(cl(a * d))}/${pr(b)}`, `Answer: <b>k = ${q(k)}</b>`]}; },
  adj({A, cofOnly}){ const {C, lines} = cofLines(A), R = cofOnly ? C : mT(C);
    return {given:[`A = ${mx(A)}`], find:cofOnly ? 'the matrix of cofactors' : 'adj A', ...mAns(R),
      steps:[`Cofactor A<sub>ij</sub> = (−1)<sup>i+j</sup> × (minor M<sub>ij</sub>)`, ...lines, `Matrix of cofactors = ${mx(C)}`,
        ...(cofOnly ? [] : [`adj A = transpose of the cofactor matrix = ${mx(R)}${A.length === 2 ? ' (2 × 2 shortcut: swap the diagonal elements, change the sign of the other two)' : ''}`, `Check: A(adj A) = ${mx(mmul(A, R))} = |A| I with |A| = ${q(mdet(A))} ✓`]),
        `Answer: <b>${cofOnly ? 'cofactor matrix' : 'adj A'} = ${mx(R)}</b>`]}; },
  inv({A}){ const d = mdet(A), w = detWork(A);
    if (Math.abs(d) < 1e-12) return {given:[`A = ${mx(A)}`], find:'A⁻¹', ans:NaN, tgt:'dne', check:chkDNE, ansText:'A⁻¹ does not exist (|A| = 0)', ph:'a matrix, or "does not exist"',
      steps:[...w.lines, '|A| = 0: A is singular. A⁻¹ = (1/|A|) adj A would divide by 0', 'Answer: <b>A⁻¹ does not exist</b>']};
    const {C, lines} = cofLines(A), J = mT(C), R = mmap(J, x => cl(x / d));
    return {given:[`A = ${mx(A)}`], find:'A⁻¹ = (1/|A|) adj A', ...mAns(R, 'e.g. 1/5 [3 1; -2 1]  or  3/5 1/5; -2/5 1/5'),
      steps:[...w.lines, `|A| = ${q(d)} ≠ 0, so A is non-singular and A⁻¹ exists`, ...lines, `adj A = (cofactor matrix)′ = ${mx(J)}`,
        `A⁻¹ = (1/|A|) adj A = ${d === 1 ? '' : d === -1 ? '−' : `(1/${q(d)})`}${mx(J)} = ${mx(R)}`, `Check: A·A⁻¹ = ${mx(mmul(A, R))} = I ✓`, `Answer: <b>A⁻¹ = ${mx(R)}</b>`]}; },
  rinv({A}){ const n = A.length, aug = A.map((r, i) => r.concat(idm(n)[i])), g = gj(aug, n, true), d = mdet(A);
    if (g.fail != null || Math.abs(d) < 1e-12) return {given:[`A = ${mx(A)}`], find:'A⁻¹ by row operations', ans:NaN, tgt:'dne', check:chkDNE, ansText:'A⁻¹ does not exist', ph:'a matrix, or "does not exist"',
      steps:[`Write A = IA, i.e. [A | I] = ${mx(aug, {bar:n})}`, ...g.ops.map(o => `${o.txt}: ${mx(o.M, {bar:n})}`), `A row of zeros appears on the left (|A| = ${q(d)}), so A is not invertible`, 'Answer: <b>A⁻¹ does not exist</b>']};
    const R = g.M.map(r => r.slice(n));
    return {given:[`A = ${mx(A)}`], find:'A⁻¹ by elementary row operations', ...mAns(R, 'e.g. 1 0; 3/5 1/5'),
      steps:[`Write A = IA and work on [A | I] = ${mx(aug, {bar:n})} with ROW operations only`, ...g.ops.map(o => `${o.txt}: ${mx(o.M, {bar:n})}`),
        `The left half is now I, so I = BA where B is the right half: B = A⁻¹ (the adjoint method gives the same: |A| = ${q(d)})`, `Answer: <b>A⁻¹ = ${mx(R)}</b>`]}; },
  sinv({A, b, vars}){ vars = vars || VARS.slice(0, A.length); const d = mdet(A), w = detWork(A), J = madj(A), Jb = mmul(J, col(b)), X = Jb.map(r => cl(r[0] / d));
    if (Math.abs(d) < 1e-12) return T.cramer({A, b, vars});
    return {given:[eqList(A, b, vars)], find:vars.join(', '), ...vAns(X, vars),
      steps:[`Matrix form AX = B: ${mx(A)}${mx(col(vars))} = ${mx(col(b))}`, ...w.lines, `|A| = ${q(d)} ≠ 0 ⇒ A⁻¹ exists, and AX = B ⇒ X = A⁻¹B`,
        `adj A = ${mx(J)} ⇒ A⁻¹ = (1/${q(d)})${mx(J)}`, `X = A⁻¹B = (1/${q(d)})${mx(J)}${mx(col(b))} = (1/${q(d)})${mx(Jb)} = ${mx(col(X))}`,
        `Check in the first equation: ${A[0].map((a, j) => `(${q(a)})(${q(X[j])})`).join(' + ')} = ${q(cl(A[0].reduce((s, a, j) => s + a * X[j], 0)))} ✓`, `Answer: <b>${vars.map((v, i) => `${v} = ${q(X[i])}`).join(', ')}</b>`]}; },
  cramer({A, b, vars}){ vars = vars || VARS.slice(0, A.length); const n = A.length, D = mdet(A), Ds = vars.map((_, j) => mdet(withCol(A, j, b)));
    const st = [`Coefficient determinant Δ = ${dt(A)} = ${q(D)}`, ...vars.map((v, j) => `Δ<sub>${v}</sub> (replace the ${v}-column by the constants) = ${dt(withCol(A, j, b))} = ${q(Ds[j])}`)];
    if (Math.abs(D) > 1e-12){ const X = Ds.map(x => cl(x / D));
      return {given:[eqList(A, b, vars)], find:vars.join(', '), ...vAns(X, vars), steps:st.concat([`Δ ≠ 0 ⇒ consistent with a unique solution: ${vars.map((v, j) => `${v} = Δ<sub>${v}</sub>/Δ = ${q(Ds[j])}/${pr(D)} = ${q(X[j])}`).join('; ')}`, `Answer: <b>${vars.map((v, i) => `${v} = ${q(X[i])}`).join(', ')}</b>`])}; }
    const cons = rank(A) === rank(A.map((r, i) => r.concat([b[i]]))), some = Ds.some(x => Math.abs(x) > 1e-12), homo = b.every(x => x === 0);
    const why = some ? `Δ = 0 but Δ<sub>${vars[Ds.findIndex(x => Math.abs(x) > 1e-12)]}</sub> ≠ 0 ⇒ the system is inconsistent`
      : cons ? `Δ = 0 and every Δ<sub>${vars[0]}</sub>, Δ<sub>${vars[1]}</sub>${n > 2 ? `, Δ<sub>${vars[2]}</sub>` : ''} = 0 ⇒ the equations are dependent (consistent)${homo ? ' — a homogeneous system always has x = y = z = 0, and with Δ = 0 it has more' : ''}`
      : 'Δ = 0 and all the Δ\'s are 0, but elimination shows two equations contradict each other';
    return {given:[eqList(A, b, vars)], find:'solution', ans:NaN, tgt:cons ? 'inf' : 'none', check:chkCase(cons ? 'inf' : 'none'), ansText:cons ? 'Infinitely many solutions' : 'No solution (inconsistent)', ph:'values, or "no solution" / "infinitely many"',
      steps:st.concat([why, `Answer: <b>${cons ? 'infinitely many solutions' : 'no solution (inconsistent)'}</b>`])}; },
  rowred({A, b, vars}){ vars = vars || VARS.slice(0, A.length); const n = A.length, aug = A.map((r, i) => r.concat([b[i]])), g = gj(aug, n, false);
    if (g.fail != null || Math.abs(mdet(A)) < 1e-12) return T.cramer({A, b, vars});
    const X = [], back = []; for (let i = n - 1; i >= 0; i--){ let v = g.M[i][n], t = `${vars[i]} = ${q(g.M[i][n])}`, used = false;
      for (let j = i + 1; j < n; j++) if (Math.abs(g.M[i][j]) > 1e-12){ v -= g.M[i][j] * X[j]; t += ` − (${q(g.M[i][j])})(${q(X[j])})`; used = true; }
      X[i] = cl(v); back.push(used ? `${t} = ${q(X[i])}` : t); }
    return {given:[eqList(A, b, vars)], find:vars.join(', ') + ' by row reduction', ...vAns(X, vars),
      steps:[`Augmented matrix [A | B] = ${mx(aug, {bar:n})}; aim: 1s on the diagonal and 0s below them`, ...g.ops.map(o => `${o.txt}: ${mx(o.M, {bar:n})}`),
        `Read the rows back as equations: ${g.M.map(r => eqStr(r.slice(0, n), r[n], vars)).join('; ')}`, `Back-substitute from the last row: ${back.join('; ')}`, `Answer: <b>${vars.map((v, i) => `${v} = ${q(X[i])}`).join(', ')}</b>`]}; },
  area({P}){ const [[x1, y1], [x2, y2], [x3, y3]] = P, t1 = cl(x1 * (y2 - y3)), t2 = cl(-y1 * (x2 - x3)), t3 = cl(x2 * y3 - x3 * y2), D = cl(t1 + t2 + t3), a = Math.abs(D) / 2;
    return {given:P.map((p, i) => `${'ABC'[i]}(${q(p[0])}, ${q(p[1])})`), find:'area of the triangle', unit:'sq units', ans:a, ansText:`${q(a)} sq units`, check:chkN(a), ph:'sq units',
      steps:[`Area = ½|Δ| with Δ = ${dt(P.map(p => [p[0], p[1], 1]))}`, `Expand along R1: Δ = ${pr(x1)}(${q(y2)} − ${pr(y3)}) − ${pr(y1)}(${q(x2)} − ${pr(x3)}) + 1[(${q(x2)})(${q(y3)}) − (${q(x3)})(${q(y2)})]`,
        `Δ = ${sgn(t1, true)}${sgn(t2)}${sgn(t3)} = ${q(D)}`, `Area = ½ × |${q(D)}| = ${q(a)}${D < 0 ? ' (an area is never negative: take the absolute value)' : ''}`, `Answer: <b>${q(a)} sq units</b>`]}; },
  colk({P}){ const f = k => mdet(P.map(p => [p[0] === 'k' ? k : p[0], p[1] === 'k' ? k : p[1], 1])), c0 = cl(f(0)), c1 = cl(f(1) - f(0)), k = cl(-c0 / c1);
    return {given:P.map(p => `(${q(p[0])}, ${q(p[1])})`), find:'k for collinear points', ans:k, ansText:`k = ${q(k)}`, check:chkN(k), ph:'k = …',
      steps:[`Collinear ⇔ the "triangle" has zero area ⇔ Δ = ${dt(P.map(p => [p[0], p[1], 1]))} = 0`, `Expand along R1 and collect terms: Δ = ${c1 === 1 ? '' : c1 === -1 ? M : q(c1)}k ${c0 < 0 ? '−' : '+'} ${q(Math.abs(c0))}`,
        `${c1 === 1 ? '' : c1 === -1 ? M : q(c1)}k ${c0 < 0 ? '−' : '+'} ${q(Math.abs(c0))} = 0 ⇒ k = ${q(-c0)}/${pr(c1)}`, `Check: with k = ${q(k)}, Δ = ${q(cl(f(k)))} ✓`, `Answer: <b>k = ${q(k)}</b>`]}; },
  leo({t, D, names = ['Sector 1', 'Sector 2']}){ const X0 = [t[0][2], t[1][2]], A = [[t[0][0] / X0[0], t[0][1] / X0[1]], [t[1][0] / X0[0], t[1][1] / X0[1]]], IA = mmap([[1, 0], [0, 1]], (x, i, j) => cl(x - A[i][j])), d = mdet(IA), ok = d > 1e-12 && IA[0][0] > 0 && IA[1][1] > 0;
    const given = [`${names[0]}: ${t[0][0]} and ${t[0][1]} used by ${names[0]}, ${names[1]}; total ${t[0][2]}`, `${names[1]}: ${t[1][0]} and ${t[1][1]}; total ${t[1][2]}`, `final demand ${D[0]} and ${D[1]}`];
    const st = [`Technology matrix: a<sub>ij</sub> = (input from row sector i used by sector j) ÷ (total output of sector j): A = ${mx([[`${t[0][0]}/${X0[0]}`, `${t[0][1]}/${X0[1]}`], [`${t[1][0]}/${X0[0]}`, `${t[1][1]}/${X0[1]}`]])} = ${mx(A)}`,
      `I − A = ${mx(IA)}`, `Hawkins–Simon: |I − A| = ${m2(IA)} = ${q(d)} ${d > 1e-12 ? '> 0 ✓' : '≤ 0 ✗'}; diagonal ${q(IA[0][0])}, ${q(IA[1][1])} ${IA[0][0] > 0 && IA[1][1] > 0 ? 'positive ✓' : 'not both positive ✗'}`];
    if (!ok) return {given, find:'viability and output', ans:NaN, tgt:'nv', check:chkNV, ansText:'Not viable', ph:'outputs, or "not viable"', steps:st.concat(['A Hawkins–Simon condition fails, so the system is NOT viable', 'Answer: <b>Not viable</b>'])};
    const J = [[IA[1][1], -IA[0][1]], [-IA[1][0], IA[0][0]]], X = mmul(J, col(D)).map(r => cl(r[0] / d));
    return {given, find:'output X = (I − A)⁻¹D', ans:NaN, tgt:X, check:chkVec(X, null), ansText:`X = (${q(X[0])}, ${q(X[1])})`, ph:'e.g. 875, 680',
      steps:st.concat([`Both conditions hold: the system is viable. (I − A)X = D ⇒ X = (I − A)⁻¹D = (1/|I − A|) adj(I − A) D`, `X = ${q(1 / d)} × ${mx(J)}${mx(col(D))} = ${mx(col(X))}`,
        `So ${names[0]} must produce ${q(X[0])}${Number.isInteger(X[0]) ? '' : ` ≈ ${fmt(X[0], 2)}`} units and ${names[1]} ${q(X[1])}${Number.isInteger(X[1]) ? '' : ` ≈ ${fmt(X[1], 2)}`} units`, `Answer: <b>X = (${q(X[0])}, ${q(X[1])})</b>`])}; },
  build({rule, a, b, d, m, n}){ const f = (i, j) => rule === 'lin' ? (a * i + b * j) / d : rule === 'sq' ? (a * i + b * j) ** 2 / d : Math.abs(a * i - b * j) / d, den = d === 1 ? '' : `/${d}`;
    const sub = (i, j) => rule === 'lin' ? `(${a * i} + ${b * j})${den}` : rule === 'sq' ? `(${a * i} + ${b * j})²${den}` : `|${a * i} − ${b * j}|${den}`;
    const R = Array.from({length:m}, (_, i) => Array.from({length:n}, (_, j) => cl(f(i + 1, j + 1))));
    return {given:[`a<sub>ij</sub> = ${buildLab(rule, a, b, d)}`, `order ${m} × ${n}`], find:'the matrix', ...mAns(R),
      steps:[`Put i = row number and j = column number in the rule (${m} × ${n} ⇒ ${m * n} elements)`, ...R.map((r, i) => `Row ${i + 1}: ` + r.map((x, j) => `a<sub>${i + 1}${j + 1}</sub> = ${sub(i + 1, j + 1)} = ${q(x)}`).join('; ')), `Answer: <b>A = ${mx(R)}</b>`]}; },
  orders({N, count}){ const o = []; for (let m = 1; m <= N; m++) if (N % m === 0) o.push([m, N / m]);
    return {given:[`${N} elements`], find:count ? 'number of possible orders' : 'all possible orders', ...(count ? {ans:o.length, ansText:String(o.length)} : {ans:NaN, check:chkOrders(o), ansText:o.map(([a, b]) => `${a} × ${b}`).join(', '), ph:'e.g. 1 × 4, 2 × 2'}),
      steps:[`An m × n matrix has mn elements: find every pair of natural numbers with m × n = ${N}`, `Factor pairs: ${o.map(([a, b]) => `${a} × ${b}`).join(', ')}`, `${o.length} orders in all (m × n and n × m are different orders)`, `Answer: <b>${count ? o.length : o.map(([a, b]) => `${a} × ${b}`).join(', ')}</b>`]}; },
  eq4({pv, qv, rv, sv}){ const E = [[pv - qv, 2 * pv + rv], [2 * pv - qv, 3 * rv + sv]];
    return {given:[`${mx(E)} = ${mx([['p − q', '2p + r'], ['2p − q', '3r + s']])}`], find:'p, q, r, s', ...vAns([pv, qv, rv, sv], ['p', 'q', 'r', 's']),
      steps:['Equal matrices ⇒ corresponding elements are equal', `p − q = ${q(E[0][0])}, 2p − q = ${q(E[1][0])}, 2p + r = ${q(E[0][1])}, 3r + s = ${q(E[1][1])}`,
        `Subtract the first two: p = ${q(E[1][0])} − ${pr(E[0][0])} = ${q(pv)}; then q = p − (${q(E[0][0])}) = ${q(qv)}`, `r = ${q(E[0][1])} − 2(${q(pv)}) = ${q(rv)}; s = ${q(E[1][1])} − 3(${q(rv)}) = ${q(sv)}`, `Answer: <b>p = ${q(pv)}, q = ${q(qv)}, r = ${q(rv)}, s = ${q(sv)}</b>`]}; },
  pk({n, d, k}){ const v = cl(k ** n * d);
    return {given:[`A is ${n} × ${n}`, `|A| = ${q(d)}`], find:`|${q(k)}A|`, ans:v, ansText:q(v), steps:[`kA multiplies EVERY row of A by k; each row multiplies the determinant by k once`, `So |kA| = k<sup>n</sup>|A| (n = ${n}, not k|A|)`, `|${q(k)}A| = (${q(k)})<sup>${n}</sup> × ${pr(d)} = ${q(cl(k ** n))} × ${pr(d)}`, `Answer: <b>${q(v)}</b>`]}; },
  padj({n, d}){ const v = cl(d ** (n - 1));
    return {given:[`A is ${n} × ${n}`, `|A| = ${q(d)}`], find:'|adj A|', ans:v, ansText:q(v), steps:[`A(adj A) = |A| I ⇒ |A| |adj A| = |A|<sup>n</sup>`, `So |adj A| = |A|<sup>n − 1</sup> = (${q(d)})<sup>${n - 1}</sup>`, `Answer: <b>${q(v)}</b>`]}; },
  pab({d1, d2, ask}){ const v = ask === 'AB' ? cl(d1 * d2) : ask === 'inv' ? 1 / d1 : d1;
    return {given:[`|A| = ${q(d1)}`, ask === 'AB' ? `|B| = ${q(d2)}` : 'A is square'], find:ask === 'AB' ? '|AB|' : ask === 'inv' ? '|A⁻¹|' : '|A′|', ans:v, ansText:q(v),
      steps:[ask === 'AB' ? '|AB| = |A| |B| (product rule — in the syllabus)' : ask === 'inv' ? 'AA⁻¹ = I ⇒ |A| |A⁻¹| = |I| = 1 ⇒ |A⁻¹| = 1/|A|' : 'Rows and columns swapped do not change a determinant: |A′| = |A|',
        ask === 'AB' ? `= ${pr(d1)} × ${pr(d2)}` : ask === 'inv' ? `= 1/${pr(d1)}` : `= ${q(d1)}`, `Answer: <b>${q(v)}</b>`]}; },
  pzero({A, why}){ const w = detWork(A);
    return {given:[dt(A)], find:'Δ without expanding', ans:w.v, ansText:q(w.v), steps:[why, 'A determinant with two equal (or proportional) rows or columns, or a zero row, is 0', `Check by expansion: ${w.lines[w.lines.length - 1]}`, `Answer: <b>${q(w.v)}</b>`]}; },
};
// every template (except custom) also takes p.pre (steps placed first), p.note (a step placed before the Answer line) and p.find
Object.keys(T).forEach(k => { if (k === 'custom') return; const f = T[k], g = p => { const r = f(p); if (p.pre) r.steps.unshift(...[].concat(p.pre)); if (p.note) r.steps.splice(r.steps.length - 1, 0, ...[].concat(p.note)); if (p.find) r.find = p.find; return r; };
  Object.defineProperty(g, 'name', {value:k}); T[k] = g; });

/* ---------- examples: every book example and exercise question ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || q(ans), steps}, o)});
const CM = (find, R, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, steps}, mAns(R, o.ph), o)});
const CV = (find, vals, names, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, steps}, vAns(vals, names), o)});
const CP = (find, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, steps, ans:NaN, ansText:'proof', proof:true}, o)});
const TY = (m, n, words, name) => ({check:chkType(words, m, n), ans:NaN, ansText:`${name}, ${m} × ${n}`, ph:'type, order e.g. row, 1 × 3'});
const BK = {
  A7:[[3, 4, 0], [-1, 12, 3], [6, 1, 2]], B7:[[7, 7, 2], [-11, 0, 2], [3, -1, 4]], C7:[[11, 2, -3], [2, 0, 1], [1, 9, 1]],
  X8:[[-1, 3], [8, 4]], Y8:[[-5, 1], [-1, -2]], S9:[[-1, 13], [2, 4]], D9:[[5, -8], [3, 0]], A10:[[3, 5], [-4, 6]], B10:[[-9, 2], [1, -7]],
  L11:[[1, -1, 2], [0, 2, -3], [3, -2, 4]], R11:[[-2, 0, 1], [9, 3, -3], [6, 1, -2]], A14:[[2, 3], [1, -4]], B14:[[-2, 3], [5, -4]], A17:[[1, 2, 3], [-4, -1, 0], [3, 5, 1]],
  A2:[[6, -5], [-7, 4]], B2:[[1, -3], [-2, 4]], C2:[[-2, 1], [3, -1]], A3:[[1, 3, 4], [-2, 1, 2], [3, -2, 1]], A4:[[1, -3], [-2, 4]], B4:[[2, -4], [-1, 3]],
  A6:[[8, 0], [4, -2], [3, 6]], B6:[[2, -2], [4, 2], [-5, 1]], AB7:[[1, -1, 0], [2, 3, 4], [0, 1, 2]], BB7:[[2, 2, -4], [-4, 2, -4], [2, -1, 5]], A8:[[1, 2, 3], [3, -2, 1], [4, 2, 1]],
  B21:[[2, 3, 0], [-3, 1, 7], [1, -2, 5]], A23:[[2, -3, 5], [6, 0, 4], [1, 5, -7]], A34:[[2, 3, 10], [4, -6, 5], [6, 9, -20]],
  G1:[[6, 8], [5, 9], [8, 7]], G2:[[4, 6], [5, 4], [4, 5]], PX:[[20000, 10000], [15000, 21000]], PC:[[4.5], [5]],
};
const ExA1 = [['i', [[2, 3]], 1, 2, ['row', 'rectang'], 'Row matrix'], ['ii', [[3], [-2], [1]], 3, 1, ['column', 'rectang'], 'Column matrix'], ['iii', [[2, 5], [-1, 2], [4, 0]], 3, 2, ['rectang'], 'Rectangular matrix'],
  ['iv', [[1, 3, -4]], 1, 3, ['row', 'rectang'], 'Row matrix'], ['v', [[3, 4], [4, 6]], 2, 2, ['square', 'symmetric'], 'Square matrix (also symmetric)'], ['vi', [[0, -4, 3], [1, 0, -7], [2, 2, 0]], 3, 3, ['square'], 'Square matrix'],
  ['vii', [[0, 0], [0, 0]], 2, 2, ['zero', 'null', 'void'], 'Zero matrix'], ['viii', [[0, 0, 0], [0, 0, 0]], 2, 3, ['zero', 'null', 'void'], 'Zero matrix'], ['ix', idm(3), 3, 3, ['identity', 'unit'], 'Identity (unit) matrix'],
  ['x', [[2, 0, 0], [0, 2, 0], [0, 0, 2]], 3, 3, ['scalar', 'diagonal'], 'Scalar matrix (also diagonal)']];
const B1rows = [['2 × 2', '2 × 2', '?', '?', [[2, 2], [2, 2]], 'Same order: A ± B is 2 × 2; columns of A = rows of B = 2: AB is 2 × 2'],
  ['2 × 3', '3 × 2', '?', '?', [null, [2, 2]], 'Orders differ: A ± B not possible; (2 × 3)(3 × 2) = 2 × 2'],
  ['3 × 4', '4 × 1', '?', '?', [null, [3, 1]], 'Orders differ: A ± B not possible; (3 × 4)(4 × 1) = 3 × 1'],
  ['3 × 3', '3 × 3', '?', '?', [[3, 3], [3, 3]], 'Both 3 × 3: A ± B and AB are 3 × 3'],
  ['2 × 3', '?', '2 × 3', '?', [[2, 3], null], 'A ± B exists only for equal orders, so B is 2 × 3; then AB = (2 × 3)(2 × 3) is not possible (3 ≠ 2). (Rows 5 and 7 of the book\'s table are the same.)'],
  ['?', '3 × 2', '?', '1 × 2', [[1, 3], null], 'AB = (m × 3)(3 × 2) = m × 2 = 1 × 2 ⇒ A is 1 × 3; orders differ, so A ± B is not possible'],
  ['1 × 3', '3 × 2', '?', '?', [null, [1, 2]], 'Orders differ: A ± B not possible; (1 × 3)(3 × 2) = 1 × 2']];
const os = o => o ? `${o[0]} × ${o[1]}` : 'not possible';
const SLIP = s => `<span class="badge warn">Book slip</span> ${s}`;
const EX = [
 {id:'t1', topic:'mat', src:'Book Ex 1', q:'Shalabh has 3 books, 2 pens and 3 notebooks; Rashmi has 4 books, 1 pen and 5 notebooks. Write a matrix with one row per student and columns books, pens, notebooks.', ...CM('the matrix', [[3, 2, 3], [4, 1, 5]], ['One row per student, one column per item, in the order books, pens, notebooks', 'Row 1 (Shalabh): 3, 2, 3; row 2 (Rashmi): 4, 1, 5', 'Order = rows × columns = 2 × 3 (6 elements). Items as rows would give the 3 × 2 transpose — also right if labelled', `Answer: <b>${mx([[3, 2, 3], [4, 1, 5]])}</b> (order 2 × 3)`])},
 {id:'t2', topic:'mat', src:'Book Ex 2', q:'Write the vertices A(4, −1), B(3, 2), C(2, −4) of a triangle as a matrix with one row per vertex.', ...CM('the matrix', [[4, -1], [3, 2], [2, -4]], ['One row per vertex: (x, y)', 'Rows: A (4, −1), B (3, 2), C (2, −4) ⇒ order 3 × 2', 'One column per vertex gives the 2 × 3 form instead', `Answer: <b>${mx([[4, -1], [3, 2], [2, -4]])}</b>`])},
 {id:'t3', topic:'mat', src:'Book Ex 3', q:'A matrix has 4 elements. What are its possible orders?', tpl:T.orders, p:{N:4}},
 {id:'t4', topic:'mat', src:'Book Ex 4', q:'Construct the 3 × 3 matrix with a<sub>ij</sub> = (i + 2j)/5.', tpl:T.build, p:{rule:'lin', a:1, b:2, d:5, m:3, n:3}},
 {id:'t5', topic:'mat', src:'Book Ex 5', q:`${mx([[1, '2a'], [-8, 'b + 1']])} and ${mx([[1, -6], [-8, 13]])} are equal. Find a and b.`, ...CV('a, b', [-3, 12], ['a', 'b'], ['Equal matrices: same order and corresponding elements equal', '2a = −6 ⇒ a = −3', 'b + 1 = 13 ⇒ b = 12', 'Answer: <b>a = −3, b = 12</b>'])},
 {id:'t6', topic:'mat', src:'Book Ex 6', q:`Find a, b, c, d if ${mx([[4, 24], [-3, 11]])} = ${mx([['2a + b', '4c + 3d'], ['a − 2b', '5c − d']])}.`, ...CV('a, b, c, d', [1, 2, 3, 4], ['a', 'b', 'c', 'd'], ['Equate corresponding elements: 2a + b = 4, a − 2b = −3, 4c + 3d = 24, 5c − d = 11', 'From the first pair: b = 4 − 2a ⇒ a − 8 + 4a = −3 ⇒ a = 1, b = 2', 'From the second pair: d = 5c − 11 ⇒ 4c + 15c − 33 = 24 ⇒ c = 3, d = 4', 'Answer: <b>a = 1, b = 2, c = 3, d = 4</b>'])},
 ...ExA1.map(([r, A, m, n, w, nm]) => ({id:'a1' + r, topic:'mat', src:`Exercise A Q1(${r})`, q:`Type and order of ${mx(A)}? (e.g. "row, 1 × 3")`, ...C('type and order', NaN, [`It has ${m} row${m > 1 ? 's' : ''} and ${n} column${n > 1 ? 's' : ''}: order ${m} × ${n}`, m === 1 ? 'Exactly one row ⇒ row matrix' : n === 1 ? 'Exactly one column ⇒ column matrix' : m !== n ? 'Rows ≠ columns ⇒ rectangular matrix' : isZero(A) ? 'Every element is 0 ⇒ zero matrix' : nm.startsWith('Identity') ? 'Diagonal elements all 1, others 0 ⇒ identity matrix' : nm.startsWith('Scalar') ? 'Diagonal, with all diagonal elements equal (2) ⇒ scalar matrix' : 'Rows = columns ⇒ square matrix', `Answer: <b>${nm}, ${m} × ${n}</b>`], TY(m, n, w, nm))})),
 {id:'a2i', topic:'mat', src:'Exercise A Q2(i)', q:`For A = ${mx([[0, -4, 3], [1, 0, -7], [2, 2, 0]])}, write a<sub>12</sub>.`, ...C('a₁₂', -4, ['a<sub>12</sub> = row 1, column 2', 'Answer: <b>−4</b>'])},
 {id:'a2ii', topic:'mat', src:'Exercise A Q2(ii)', q:`For B = ${mx([[-9, 4, -3], [-1, 0, 4], [2, 2, 0]])}, find b<sub>22</sub> + b<sub>32</sub>.`, ...C('b₂₂ + b₃₂', 2, ['b<sub>22</sub> = 0 (row 2, column 2); b<sub>32</sub> = 2 (row 3, column 2)', 'Answer: <b>0 + 2 = 2</b>'])},
 {id:'a2iii', topic:'mat', src:'Exercise A Q2(iii)', q:`For C = ${mx([[-9, 4, -3], [-1, 0, 4], [2, 2, 0]])}, find c<sub>21</sub> + c<sub>32</sub> − c<sub>13</sub>.`, ...C('value', 4, ['c<sub>21</sub> = −1, c<sub>32</sub> = 2, c<sub>13</sub> = −3', '−1 + 2 − (−3)', 'Answer: <b>4</b>'])},
 {id:'a3', topic:'mat', src:'Exercise A Q3', q:'Construct the 2 × 3 matrix A with a<sub>ij</sub> = (i + 2j)²/2.', tpl:T.build, p:{rule:'sq', a:1, b:2, d:2, m:2, n:3}},
 {id:'a4', topic:'mat', src:'Exercise A Q4', q:'Construct the 2 × 2 matrix B with b<sub>ij</sub> = |i − j|/3.', tpl:T.build, p:{rule:'abs', a:1, b:1, d:3, m:2, n:2}},
 {id:'a5', topic:'mat', src:'Exercise A Q5', q:'How many different 2 × 2 matrices can be made using the numbers 5, 7 and −1 (repeats allowed)?', ...C('number of matrices', 81, ['A 2 × 2 matrix has 4 places', 'Each place can hold any of the 3 numbers (repetition allowed)', '3 × 3 × 3 × 3 = 3<sup>4</sup>', 'Answer: <b>81</b>'])},
 {id:'a6', topic:'mat', src:'Exercise A Q6', q:'A matrix has 14 elements. How many different orders are possible?', tpl:T.orders, p:{N:14, count:true}},
 {id:'a7', topic:'mat', src:'Exercise A Q7', q:`Find a, b, c, d if ${mx([[14, 'a + b'], ['c + d', 'b + c']])} = ${mx([['a', '−b'], [8, 0]])}.`, ...CV('a, b, c, d', [14, -7, 7, 1], ['a', 'b', 'c', 'd'], ['a = 14', 'a + b = −b ⇒ 2b = −14 ⇒ b = −7', 'b + c = 0 ⇒ c = 7; c + d = 8 ⇒ d = 1', 'Answer: <b>a = 14, b = −7, c = 7, d = 1</b>'])},

 {id:'g1', topic:'alg', src:'Text 2.4.1', q:`A baker's daily recipe matrix is A = ${mx([[2, 50, 20], [3, 25, 10]])} (rows Bread I, II; columns flour kg, butter g, milk ml). On Sunday he bakes three times as much: find 3A.`, tpl:T.lin, p:{terms:[[3, 'A', [[2, 50, 20], [3, 25, 10]]]]}},
 {id:'g2', topic:'alg', src:'Text 2.4.2', q:`Group I: G₁ = ${mx(BK.G1)}, group II: G₂ = ${mx(BK.G2)} (rows XII-A, B, C; columns boys, girls). Find the total G₁ + G₂.`, tpl:T.lin, p:{terms:[[1, 'G₁', BK.G1], [1, 'G₂', BK.G2]]}},
 {id:'g3', topic:'alg', src:'Text 2.4.3', q:'Same groups: how many more boys and girls are in group I than group II? Find G₁ − G₂.', tpl:T.lin, p:{terms:[[1, 'G₁', BK.G1], [-1, 'G₂', BK.G2]]}},
 {id:'e7a', topic:'alg', src:'Book Ex 7(i)', q:`A = ${mx(BK.A7)}. Find 2A.`, tpl:T.lin, p:{terms:[[2, 'A', BK.A7]]}},
 {id:'e7b', topic:'alg', src:'Book Ex 7(ii)', q:`A = ${mx(BK.A7)}, B = ${mx(BK.B7)}, C = ${mx(BK.C7)}. Find A + B − C.`, tpl:T.lin, p:{terms:[[1, 'A', BK.A7], [1, 'B', BK.B7], [-1, 'C', BK.C7]]}},
 {id:'e7c', topic:'alg', src:'Book Ex 7(iii)', q:'Same A, B, C. Find 3B − A + 2C.', tpl:T.lin, p:{terms:[[3, 'B', BK.B7], [-1, 'A', BK.A7], [2, 'C', BK.C7]]}},
 {id:'e8', topic:'alg', src:'Book Ex 8', q:`X = ${mx(BK.X8)}, Y = ${mx(BK.Y8)}. Find Z such that 2X + Y = 5Z.`, ...CM('Z', mmap(mlin([[2, BK.X8], [1, BK.Y8]]), x => x / 5), [`2X + Y = ${mx(mlin([[2, BK.X8], [1, BK.Y8]]))}`, '5Z = 2X + Y ⇒ Z = (1/5)(2X + Y): divide every element by 5', `Answer: <b>Z = ${mx(mmap(mlin([[2, BK.X8], [1, BK.Y8]]), x => x / 5))}</b>`])},
 {id:'e9x', topic:'alg', src:'Book Ex 9 (X)', q:`X + Y = ${mx(BK.S9)} and X − Y = ${mx(BK.D9)}. Find X.`, ...CM('X', mmap(mlin([[1, BK.S9], [1, BK.D9]]), x => x / 2), [`Add the two equations: 2X = ${mx(mlin([[1, BK.S9], [1, BK.D9]]))}`, 'X = ½ × that', `Answer: <b>X = ${mx(mmap(mlin([[1, BK.S9], [1, BK.D9]]), x => x / 2))}</b>`])},
 {id:'e9y', topic:'alg', src:'Book Ex 9 (Y)', q:'Same equations. Find Y.', ...CM('Y', mmap(mlin([[1, BK.S9], [-1, BK.D9]]), x => x / 2), [`Subtract: (X + Y) − (X − Y) = 2Y = ${mx(mlin([[1, BK.S9], [-1, BK.D9]]))}`, 'Y = ½ × that', `Answer: <b>Y = ${mx(mmap(mlin([[1, BK.S9], [-1, BK.D9]]), x => x / 2))}</b>`])},
 {id:'g4', topic:'alg', src:'Text 2.4.4', q:`Samples promoted: X = ${mx(BK.PX)} (rows men, women; columns product I, II). Cost per sample C = ${mx(BK.PC)} (₹). Find XC, the cost among men and women.`, tpl:T.mul, p:{A:BK.PX, B:BK.PC, nA:'X', nB:'C'}},
 {id:'e10a', topic:'alg', src:'Book Ex 10 (AB)', q:`A = ${mx(BK.A10)}, B = ${mx(BK.B10)}. Find AB.`, tpl:T.mul, p:{A:BK.A10, B:BK.B10}},
 {id:'e10b', topic:'alg', src:'Book Ex 10 (BA)', q:'Same A and B. Find BA (compare with AB).', tpl:T.mul, p:{A:BK.B10, B:BK.A10, nA:'B', nB:'A', note:`AB = ${mx(mmul(BK.A10, BK.B10))} ≠ BA: matrix multiplication is not commutative in general`}},
 {id:'g5', topic:'alg', src:'Text (diagonal)', q:`A = ${mx([[1, 0], [0, 2]])}, B = ${mx([[-3, 0], [0, 1]])}. Find AB (it equals BA).`, tpl:T.mul, p:{A:[[1, 0], [0, 2]], B:[[-3, 0], [0, 1]], note:'Diagonal matrices of the same order commute: AB = BA'}},
 {id:'g6', topic:'alg', src:'Text (AB = O)', q:`A = ${mx([[0, -9], [0, 4]])}, B = ${mx([[1, -5], [0, 0]])}. Find AB.`, tpl:T.mul, p:{A:[[0, -9], [0, 4]], B:[[1, -5], [0, 0]], note:'AB = O although neither A nor B is O — unlike numbers, xy = 0 does not force a zero factor'}},
 {id:'e11', topic:'alg', src:'Book Ex 11 (key slip)', q:`Find ${mx(BK.L11)}${mx(BK.R11)}.`, tpl:T.mul, p:{A:BK.L11, B:BK.R11, nA:'L', nB:'R', note:SLIP('the book works out entry (3,3) as 3 + 6 − 8 but prints 0; it is 1.')}},
 {id:'e12', topic:'alg', src:'Book Ex 12', q:`A = ${mx([[2, 3], [1, 2]])}. Find A² − 4A + I (show it is O).`, tpl:T.poly, p:{A:[[2, 3], [1, 2]], terms:[[2, 1], [1, -4], [0, 1]], lab:'A² − 4A + I'}},
 {id:'e13a', topic:'alg', src:'Book Ex 13(i)', q:'X is 2 × n, Y is 3 × k, W is n × 3, P is p × k. What conditions on n, k, p make 3PY + 2WY defined? (e.g. "k = 3, p = n")', ...C('conditions', NaN, ['PY needs columns of P = rows of Y: k = 3; then PY is p × k', 'WY: W is n × 3, Y is 3 × k ⇒ WY is n × k', '3PY + 2WY needs equal orders: p × k = n × k ⇒ p = n', 'Answer: <b>k = 3 and p = n</b>'], {check:chkCond(['k=3', 'p=n|n=p']), ansText:'k = 3, p = n', ph:'k = …, p = …'})},
 {id:'e13b', topic:'alg', src:'Book Ex 13(ii)', q:'X is 2 × n and Z is 2 × p. When is 2X − 3Z defined?', ...C('condition', NaN, ['Subtraction needs the same order', '2 × n = 2 × p', 'Answer: <b>p = n</b>'], {check:chkCond(['p=n|n=p']), ansText:'p = n', ph:'p = …'})},
 ...B1rows.map(([a, b, s, ab, ans, why], i) => ({id:'b1' + 'abcdefg'[i], topic:'alg', src:`Exercise B Q1 row ${i + 1 + (i >= 6 ? 1 : 0)}`, q:`Orders: A ${a}, B ${b}, A ± B ${s}, AB ${ab}. Fill the two blanks, in table order (e.g. "2 × 2, not possible").`,
   ...C('the two missing orders', NaN, ['A ± B needs equal orders; AB of (m × n)(n × p) is m × p and needs columns of A = rows of B', why, `Answer: <b>${ans.map(os).join(', ')}</b>`], {check:chkOrdList(ans), ansText:ans.map(os).join(', '), ph:'e.g. 2 × 2, not possible'})})),
 {id:'b2a', topic:'alg', src:'Exercise B Q2(i) AB', q:`A = ${mx(BK.A2)}, B = ${mx(BK.B2)}, C = ${mx(BK.C2)}. Find AB.`, tpl:T.mul, p:{A:BK.A2, B:BK.B2}},
 {id:'b2b', topic:'alg', src:'Exercise B Q2(i) BA', q:'Same matrices. Find BA and show AB ≠ BA.', tpl:T.mul, p:{A:BK.B2, B:BK.A2, nA:'B', nB:'A', note:`AB = ${mx(mmul(BK.A2, BK.B2))} ≠ BA ⇒ not commutative`}},
 {id:'b2c', topic:'alg', src:'Exercise B Q2(ii)', q:'Same matrices. Find A(BC) and check that it equals (AB)C.', ...CM('A(BC)', mmul(BK.A2, mmul(BK.B2, BK.C2)), [`BC = ${mx(mmul(BK.B2, BK.C2))}`, `A(BC) = ${mx(mmul(BK.A2, mmul(BK.B2, BK.C2)))}`, `AB = ${mx(mmul(BK.A2, BK.B2))} ⇒ (AB)C = ${mx(mmul(mmul(BK.A2, BK.B2), BK.C2))} — the same: associative ✓`, `Answer: <b>${mx(mmul(BK.A2, mmul(BK.B2, BK.C2)))}</b>`])},
 {id:'b3', topic:'alg', src:'Exercise B Q3', q:`A = ${mx(BK.A3)}. Find AI (I = 3 × 3 identity) and check AI = IA = A.`, tpl:T.mul, p:{A:BK.A3, B:idm(3), nB:'I', note:'Each column of I picks out one column of A, so AI = A (and IA = A): I is the multiplicative identity'}},
 {id:'b5a', topic:'alg', src:'Exercise B Q5(i)', q:`A = ${mx(BK.A2)}. Find A² − 6A.`, tpl:T.poly, p:{A:BK.A2, terms:[[2, 1], [1, -6]], lab:'A² − 6A'}},
 {id:'b5b', topic:'alg', src:'Exercise B Q5(ii)', q:`Evaluate ${mx([[2, 1, 3]])}${mx([[-1, 0, -1], [-1, 1, 0], [0, 1, 1]])}${mx([[1], [0], [-1]])}.`, ...CM('the product', [[-4]], ['(1 × 3)(3 × 3)(3 × 1) = 1 × 1', `First: ${mx([[2, 1, 3]])}${mx([[-1, 0, -1], [-1, 1, 0], [0, 1, 1]])} = [2(−1) + 1(−1) + 3(0), 0 + 1 + 3, −2 + 0 + 3] = ${mx([[-3, 4, 1]])}`, `Then ${mx([[-3, 4, 1]])}${mx([[1], [0], [-1]])} = −3 + 0 − 1 = −4`, 'Answer: <b>[−4]</b>'])},
 {id:'b5c', topic:'alg', src:'Exercise B Q5(iii)', q:`Find A if ${mx([[1, 2, -1], [0, 4, 9]])} = ${mx([[9, -1, 4], [-2, 1, 3]])} − A.`, ...CM('A', mlin([[1, [[9, -1, 4], [-2, 1, 3]]], [-1, [[1, 2, -1], [0, 4, 9]]]]), ['Move A across: A = (right matrix) − (left matrix)', `Subtract element by element: 9 − 1, −1 − 2, 4 − (−1); −2 − 0, 1 − 4, 3 − 9`, `Answer: <b>A = ${mx(mlin([[1, [[9, -1, 4], [-2, 1, 3]]], [-1, [[1, 2, -1], [0, 4, 9]]]]))}</b>`])},
 {id:'b5d', topic:'alg', src:'Exercise B Q5(iv)', q:`X = ${mx([[-1, 5], [0, 13]])} equals Y = ${mx([['p − q', '2p + r'], ['2p − q', '3r + s']])}. Find p, q, r, s.`, tpl:T.eq4, p:{pv:1, qv:2, rv:3, sv:4}},
 {id:'b5e', topic:'alg', src:'Exercise B Q5(v)', q:`P = ${mx([[2, -1], [3, 1]])}, Q = ${mx([[1, 4], [7, 2]])}. Find 3P − 2Q.`, tpl:T.lin, p:{terms:[[3, 'P', [[2, -1], [3, 1]]], [-2, 'Q', [[1, 4], [7, 2]]]]}},
 {id:'b6', topic:'alg', src:'Exercise B Q6', q:`A = ${mx(BK.A6)}, B = ${mx(BK.B6)}. Find C with 3A − 2B + 4C = O.`, ...CM('C', mmap(mlin([[2, BK.B6], [-3, BK.A6]]), x => x / 4), ['4C = 2B − 3A ⇒ C = ¼(2B − 3A)', `2B − 3A = ${mx(mlin([[2, BK.B6], [-3, BK.A6]]))}`, `Answer: <b>C = ${mx(mmap(mlin([[2, BK.B6], [-3, BK.A6]]), x => x / 4))}</b>`])},
 {id:'b7a', topic:'alg', src:'Exercise B Q7(i) (key slip)', q:`A = ${mx(BK.AB7)}, B = ${mx(BK.BB7)}. Find 2A − 3B.`, tpl:T.lin, p:{terms:[[2, 'A', BK.AB7], [-3, 'B', BK.BB7]], note:SLIP('the key prints −5 and −8 in column 1; 2 − 6 = −4 and 4 − (−12) = 16. The key also labels its answers i–v for a 4-part question.')}},
 {id:'b7b', topic:'alg', src:'Exercise B Q7(ii)', q:'Same A, B. Find AB.', tpl:T.mul, p:{A:BK.AB7, B:BK.BB7}},
 {id:'b7c', topic:'alg', src:'Exercise B Q7(iii)', q:'Same A, B. Find BA.', tpl:T.mul, p:{A:BK.BB7, B:BK.AB7, nA:'B', nB:'A'}},
 {id:'b7d', topic:'alg', src:'Exercise B Q7(iv)', q:'Same A, B. Find AB − BA.', ...CM('AB − BA', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], [`AB = ${mx(mmul(BK.AB7, BK.BB7))} = 6I`, `BA = ${mx(mmul(BK.BB7, BK.AB7))} = 6I`, 'AB − BA = 6I − 6I (here B = 6A⁻¹, so A and B commute)', 'Answer: <b>O (the 3 × 3 zero matrix)</b>'])},
 {id:'b8', topic:'alg', src:'Exercise B Q8', q:`A = ${mx(BK.A8)}. Find A³ − 23A − 40I (show it is O).`, tpl:T.poly, p:{A:BK.A8, terms:[[3, 1], [1, -23], [0, -40]], lab:'A³ − 23A − 40I'}},
 {id:'b9', topic:'alg', src:'Exercise B Q9', q:'Bookseller A sold 250 Maths and 400 Applied Maths books in March, 550 and 300 in April; B sold 230 and 425 in March, 270 and 450 in April. Find the total sales matrix (rows A, B; columns Maths, Applied Maths).', tpl:T.lin, p:{terms:[[1, 'P', [[250, 400], [230, 425]]], [1, 'Q', [[550, 300], [270, 450]]]], pre:'March P, April Q: rows booksellers A, B; columns Maths, Applied Maths'}},
 {id:'b10', topic:'alg', src:'Exercise B Q10', q:'A pen costs ₹12 and a notebook ₹27. Shopkeeper P sells 5 pens and 7 notebooks; Q sells 6 pens and 4 notebooks. Find their incomes by matrix multiplication.', tpl:T.mul, p:{A:[[5, 7], [6, 4]], B:[[12], [27]], nA:'S', nB:'C', pre:'Sales S (rows P, Q; columns pens, notebooks) × cost column C', note:'P earns ₹249 and Q earns ₹180 (the key calls them "booksellers")'}},

 {id:'r0', topic:'tr', src:'Text 2.5.1', q:`Write the transpose of P = ${mx([[1, -2, 3], [3, 2, -1]])}.`, tpl:T.tr, p:{A:[[1, -2, 3], [3, 2, -1]], nm:'P'}},
 {id:'r1', topic:'tr', src:'Text 2.5.2', q:`Is A = ${mx([[2, 2, 3], [2, -1, -2], [3, -2, 1]])} symmetric? (yes / no)`, ...C('yes / no', NaN, ['Symmetric ⇔ A′ = A ⇔ a<sub>ij</sub> = a<sub>ji</sub> (mirror image in the diagonal)', 'a<sub>12</sub> = a<sub>21</sub> = 2, a<sub>13</sub> = a<sub>31</sub> = 3, a<sub>23</sub> = a<sub>32</sub> = −2', 'Answer: <b>Yes</b>, A′ = A'], {check:chkYN(true), ansText:'Yes', ph:'yes / no'})},
 {id:'e14', topic:'tr', src:'Book Ex 14', q:`A = ${mx(BK.A14)}, B = ${mx(BK.B14)}. Find A′ − 2B.`, tpl:T.lin, p:{terms:[[1, 'A′', mT(BK.A14)], [-2, 'B', BK.B14]], pre:`A′ = ${mx(mT(BK.A14))} (rows become columns)`}},
 {id:'e15', topic:'tr', src:'Book Ex 15', q:`P = ${mx([['cos x', 'sin x'], ['−sin x', 'cos x']])}. Find P′P.`, ...CM("P′P", idm(2), [`P′ = ${mx([['cos x', '−sin x'], ['sin x', 'cos x']])}`, `P′P = ${mx([['cos²x + sin²x', 'cos x sin x − sin x cos x'], ['sin x cos x − cos x sin x', 'sin²x + cos²x']])}`, 'cos²x + sin²x = 1 and the off-diagonal terms cancel (the book writes the product as P·P′, which gives the same I)', 'Answer: <b>P′P = I</b>'], {ph:'a matrix or I'})},
 {id:'e16', topic:'tr', src:'Book Ex 16', q:'A and B are symmetric of the same order. What kind of matrix is AB − BA?', ...C('type', NaN, ['A′ = A, B′ = B', '(AB − BA)′ = (AB)′ − (BA)′ = B′A′ − A′B′ = BA − AB', '= −(AB − BA)', 'Answer: <b>skew-symmetric</b>'], {check:chkWord(['skew symmetric', 'skew', 'skewsymmetric']), ansText:'skew-symmetric', ph:'symmetric / skew-symmetric'})},
 {id:'e17p', topic:'tr', src:'Book Ex 17 (P)', q:`Express A = ${mx(BK.A17)} as P + Q (P symmetric, Q skew-symmetric). Find P.`, tpl:T.split, p:{A:BK.A17, part:'P'}},
 {id:'e17q', topic:'tr', src:'Book Ex 17 (Q)', q:'Same A. Find the skew-symmetric part Q.', tpl:T.split, p:{A:BK.A17, part:'Q'}},
 ...[[[3, 1], [-1, 8]], [[-4, 4, 4], [-7, 1, 3], [5, -3, -1]], [[-2, 0, 1], [9, 2, -3], [6, 1, -2]]].flatMap((A, k) => ['P', 'Q'].map(part => ({id:`c4${['i', 'ii', 'iii'][k]}${part.toLowerCase()}`, topic:'tr', src:`Exercise C Q4(${['i', 'ii', 'iii'][k]}) ${part}`, q:`Write ${mx(A)} as symmetric + skew-symmetric. Find the ${part === 'P' ? 'symmetric part P' : 'skew-symmetric part Q'}.`, tpl:T.split, p:{A, part, note:part === 'P' ? 'The book prints no key for this question' : undefined}}))),
 {id:'b4a', topic:'tr', src:'Exercise B Q4(i)', q:`A = ${mx(BK.A4)}, B = ${mx(BK.B4)}. Find (A + B)′ and check it equals A′ + B′.`, ...CM("(A + B)′", mT(mlin([[1, BK.A4], [1, BK.B4]])), [`A + B = ${mx(mlin([[1, BK.A4], [1, BK.B4]]))} ⇒ (A + B)′ = ${mx(mT(mlin([[1, BK.A4], [1, BK.B4]])))}`, `A′ + B′ = ${mx(mT(BK.A4))} + ${mx(mT(BK.B4))} = ${mx(mlin([[1, mT(BK.A4)], [1, mT(BK.B4)]]))} — the same ✓`, `Answer: <b>${mx(mT(mlin([[1, BK.A4], [1, BK.B4]])))}</b>`])},
 {id:'b4b', topic:'tr', src:'Exercise B Q4(ii)', q:'Same A, B. Find (AB)′ and check it equals B′A′.', ...CM("(AB)′", mT(mmul(BK.A4, BK.B4)), [`AB = ${mx(mmul(BK.A4, BK.B4))} ⇒ (AB)′ = ${mx(mT(mmul(BK.A4, BK.B4)))}`, `B′A′ = ${mx(mT(BK.B4))}${mx(mT(BK.A4))} = ${mx(mmul(mT(BK.B4), mT(BK.A4)))} — the same ✓ (the order reverses)`, `Answer: <b>${mx(mT(mmul(BK.A4, BK.B4)))}</b>`])},

 {id:'d0', topic:'det', src:'Text 2.6.1', q:`Evaluate |A| for A = ${mx(BK.A2)}.`, tpl:T.det, p:{A:BK.A2}},
 {id:'e18', topic:'det', src:'Book Ex 18', q:`Find the minor of −11 in ${dt([[6, -11], [-1, 3]])}.`, tpl:T.minor, p:{A:[[6, -11], [-1, 3]], i:0, j:1}},
 {id:'e19a', topic:'det', src:'Book Ex 19(i)', q:`A = ${mx(BK.A10)}, B = ${mx(BK.B10)}. Find |A|.`, tpl:T.det, p:{A:BK.A10}},
 {id:'e19b', topic:'det', src:'Book Ex 19(ii)', q:'Same B. Find |B|.', tpl:T.det, p:{A:BK.B10, nm:'B'}},
 {id:'e19c', topic:'det', src:'Book Ex 19(iii)', q:'Same A. Find 2|A|.', ...C('2|A|', 76, ['|A| = (3)(6) − (5)(−4) = 38', '2|A| = 2 × 38', 'Answer: <b>76</b>'])},
 {id:'e19d', topic:'det', src:'Book Ex 19(iv)', q:'Same A. Find |2A|.', ...C('|2A|', 152, [`2A = ${mx(mlin([[2, BK.A10]]))}`, '|2A| = (6)(12) − (10)(−8) = 72 + 80 = 152', 'Note |2A| = 2²|A| = 4 × 38 (for a 2 × 2 matrix), not 2|A|', 'Answer: <b>152</b>'])},
 {id:'e19e', topic:'det', src:'Book Ex 19(v)', q:'Same A, B. Find |A| |B|.', ...C('|A||B|', 2318, ['|A| = 38, |B| = (−9)(−7) − (2)(1) = 61', '38 × 61', 'Answer: <b>2318</b>'])},
 {id:'e19f', topic:'det', src:'Book Ex 19(vi)', q:'Same A, B. Find |AB|.', ...C('|AB|', 2318, [`AB = ${mx(mmul(BK.A10, BK.B10))}`, '|AB| = (−22)(−50) − (−29)(42) = 1100 + 1218', '= |A| |B| — the product rule |AB| = |A||B|', 'Answer: <b>2318</b>'])},
 {id:'e20', topic:'det', src:'Book Ex 20', q:`Find x if ${dt([[3, -6], [4, 0]])} = ${dt([[3, 'x²'], ['x', -1]])}.`, ...C('x', -3, ['Left: (3)(0) − (−6)(4) = 24', 'Right: (3)(−1) − (x²)(x) = −3 − x³', '24 = −3 − x³ ⇒ x³ = −27', 'Answer: <b>x = −3</b>'], {check:chkN(-3), ph:'x = …'})},
 {id:'e21', topic:'det', src:'Book Ex 21', q:`Find the minor of 7 in ${dt(BK.B21)}.`, tpl:T.minor, p:{A:BK.B21, i:1, j:2}},
 {id:'d1', topic:'det', src:'Text 2.6.2 (slip)', q:`Find the cofactor of −11 in ${dt([[6, -11], [-1, 3]])} (Ex 18).`, tpl:T.minor, p:{A:[[6, -11], [-1, 3]], i:0, j:1, cof:true, note:SLIP('the text says "In example 17, A₁₂ = (−1)(−4) = 1"; it means Example 18, where M₁₂ = −1, so A₁₂ = (−1)(−1) = 1.')}},
 {id:'d2', topic:'det', src:'Text 2.6.2', q:`Find the cofactor of 7 in ${dt(BK.B21)} (Ex 21).`, tpl:T.minor, p:{A:BK.B21, i:1, j:2, cof:true}},
 {id:'d3', topic:'det', src:'Text 2.6.2 (slip)', q:`Evaluate det B for B = ${mx([[2, -1, -3], [-3, 0, 5], [1, -1, -2]])} by expanding along R1.`, tpl:T.det, p:{A:[[2, -1, -3], [-3, 0, 5], [1, -1, -2]], nm:'B', line:['R', 0], note:SLIP('the book writes 10 + 1 − 9 = 0 and calls B singular; 10 + 1 − 9 = 2, so B is NOT singular.')}},
 {id:'e22', topic:'det', src:'Book Ex 22', q:`Evaluate ${dt([[0, 'cos x', '−sin x'], ['−cos x', 0, 'cos y'], ['sin x', '−cos y', 0]])}.`, ...C('Δ', 0, ['Expand along R1: Δ = 0 − cos x[(−cos x)(0) − (cos y)(sin x)] + (−sin x)[(−cos x)(−cos y) − 0]', '= cos x sin x cos y − sin x cos x cos y', '(It is a 3 × 3 skew-symmetric determinant — always 0)', 'Answer: <b>0</b>'])},
 {id:'e23a', topic:'det', src:'Book Ex 23 (cofactors)', q:`Find the matrix of cofactors of A = ${mx(BK.A23)}.`, tpl:T.adj, p:{A:BK.A23, cofOnly:true}},
 {id:'e23b', topic:'det', src:'Book Ex 23 (check)', q:'Same A. Find a<sub>11</sub>A<sub>31</sub> + a<sub>12</sub>A<sub>32</sub> + a<sub>13</sub>A<sub>33</sub>.', ...C('the sum', 0, ['A<sub>31</sub> = −12, A<sub>32</sub> = 22, A<sub>33</sub> = 18 (cofactors of row 3)', '2(−12) + (−3)(22) + 5(18) = −24 − 66 + 90', 'Elements of one row × cofactors of ANOTHER row always add to 0', 'Answer: <b>0</b>'])},
 {id:'e24', topic:'det', src:'Book Ex 24', q:`Find k if A = ${mx([[-2, 3], ['k', 4]])} is singular.`, tpl:T.singk, p:{a:-2, b:3, d:4}},
 ...[[[4, -2], [6, -3]], [[7, 1], [4, -7]], [[3, 1], [-1, 8]], [[-3, -1, 2], [5, 7, -8], [-2, -6, 6]], [[1, 2, 1], [1, 0, 3], [2, -3, 0]]].map((A, k) => ({id:'c1' + ['i', 'ii', 'iii', 'iv', 'v'][k], topic:'det', src:`Exercise C Q1(${['i', 'ii', 'iii', 'iv', 'v'][k]})`, q:`Evaluate ${dt(A)}.`, tpl:T.det, p:{A}})),

 {id:'e23c', topic:'inv', src:'Book Ex 23 (adjoint)', q:`Find adj A for A = ${mx(BK.A23)}.`, tpl:T.adj, p:{A:BK.A23}},
 {id:'n0', topic:'inv', src:'Text 2.7', q:`Find the inverse of A = ${mx([[2, 1], [-3, 5]])}.`, tpl:T.inv, p:{A:[[2, 1], [-3, 5]]}},
 ...[[[2, 1], [-3, 5]], [[-52, 11], [0, 51]], [[1, -1, 0], [2, 3, 4], [0, 1, 2]]].map((A, k) => ({id:'c7' + ['i', 'ii', 'iii'][k], topic:'inv', src:`Exercise C Q7(${['i', 'ii', 'iii'][k]})${k === 2 ? ' (key slip)' : ''}`, q:`Find adj A for A = ${mx(A)}.`, tpl:T.adj, p:{A, note:k === 2 ? SLIP('the key prints −2 in row 2, column 3; it is A<sub>32</sub> = −(1·4 − 0·2) = −4.') : undefined}})),
 {id:'e36', topic:'inv', src:'Book Ex 36 (slip)', q:`Find A⁻¹ by the adjoint (cofactor) method: A = ${mx(BK.A34)}.`, tpl:T.inv, p:{A:BK.A34, note:SLIP('the book prints 1/120 in row 2, column 1 (here and in Ex 34); adj A has 110 there, and 110/1200 = 11/120.')}},
 {id:'e35', topic:'inv', src:'Book Ex 35', q:`Find A⁻¹ if A = ${mx([[10, -2], [-5, 1]])}.`, tpl:T.inv, p:{A:[[10, -2], [-5, 1]], note:'The book reaches the same verdict by column operations: column 2 becomes all zeros'}},
 ...[[[-5, -1], [3, 2]], [[-3, -1], [5, 2]], [[1, -1, 1], [2, 1, -3], [1, 1, 1]], [[3, 2, 1], [4, 1, 3], [1, 1, 1]]].map((A, k) => ({id:'dd1' + ['i', 'ii', 'iii', 'iv'][k], topic:'inv', src:`Exercise D Q1(${['i', 'ii', 'iii', 'iv'][k]})`, q:`Find the inverse of ${mx(A)}. (The book asks for elementary operations; the adjoint method gives the same matrix.)`, tpl:T.inv, p:{A}})),
 ...[[[4, -1], [3, 2]], [[2, -1, 4], [4, 0, 2], [3, -2, 7]]].map((A, k) => ({id:'dd2' + ['i', 'ii'][k], topic:'inv', src:`Exercise D Q2(${['i', 'ii'][k]})`, q:`Find the inverse of ${mx(A)} by the adjugate (adjoint) method.`, tpl:T.inv, p:{A}})),

 {id:'e37', topic:'sys', src:'Book Ex 37', q:'Solve x − y = 5, 2x + 3y = −1 using the inverse of the coefficient matrix.', tpl:T.sinv, p:{A:[[1, -1], [2, 3]], b:[5, -1]}},
 {id:'e38', topic:'sys', src:'Book Ex 38', q:'Solve 2x − 3y = 5, 5x + 3y = 2 by the matrix method.', tpl:T.sinv, p:{A:[[2, -3], [5, 3]], b:[5, 2], note:'(The book\'s heading says "solve for x, y and z"; there are only x and y.)'}},
 {id:'e39', topic:'sys', src:'Book Ex 39', q:'Solve x + y + z = 10, 2x + y = 13, x + y − 4z = 0 by the matrix method.', tpl:T.sinv, p:{A:[[1, 1, 1], [2, 1, 0], [1, 1, -4]], b:[10, 13, 0]}},
 {id:'e46', topic:'sys', src:'Book Ex 46', q:'Shopkeepers A, B, C use polythene, handmade and newspaper bags: A uses 20, 30, 40; B 30, 40, 20; C 40, 20, 30. They spend ₹250, ₹220 and ₹200. Find the cost of each kind of bag by the matrix method.', tpl:T.sinv, p:{A:[[2, 3, 4], [3, 4, 2], [4, 2, 3]], b:[25, 22, 20], pre:'Let the costs be ₹x, ₹y, ₹z. 20x + 30y + 40z = 250 etc.; divide each equation by 10: 2x + 3y + 4z = 25, 3x + 4y + 2z = 22, 4x + 2y + 3z = 20', note:'Polythene ₹22/27 ≈ ₹0.81, handmade ₹85/27 ≈ ₹3.15, newspaper ₹94/27 ≈ ₹3.48'}},
 {id:'e47', topic:'sys', src:'Book Ex 47', q:'A school awards ₹6000 in all for honesty (x), regularity (y) and hard work (z). x + 3z = ₹11000, and x + z = 2y. Find each award by the matrix method.', tpl:T.sinv, p:{A:[[1, 1, 1], [1, 0, 3], [1, -2, 1]], b:[6000, 11000, 0], pre:'Equations: x + y + z = 6000; x + 3z = 11000; x + z = 2y ⇒ x − 2y + z = 0'}},
 ...[['a', [[2, -3], [3, 5]], [-4, 13]], ['b', [[1, 1], [5, -7]], [1, 29]], ['c', [[5, -4], [3, 7]], [9, -4]], ['d', [[1, -1, 2], [0, 2, -3], [3, -2, 4]], [1, 1, 2]], ['e', [[2, -3, 5], [3, 2, -4], [1, 1, -2]], [1, -5, -3]]].map(([s, A, b]) => ({id:'dd3' + s, topic:'sys', src:`Exercise D Q3(${s})${s === 'e' ? ' (misprint)' : ''}`, q:`Solve ${eqList(A, b)} by the matrix method (the book also asks for row reduction — see Book extras).`, tpl:T.sinv, p:{A, b, note:s === 'e' ? SLIP('the key gives x = 1, y = 2, z = 3, which fits only if the first equation is 2x − 3y + 5z = 11 (2 − 6 + 15 = 11). As printed (= 1) the answer is x = 1, y = 22, z = 13.') : undefined}})),

 {id:'e40', topic:'cram', src:'Book Ex 40', q:'Solve 2x − 3y = 5, 5x + 3y = 2 by Cramer\'s rule.', tpl:T.cramer, p:{A:[[2, -3], [5, 3]], b:[5, 2]}},
 {id:'e41', topic:'cram', src:'Book Ex 41', q:'Solve x + y + z = 10, 2x + y = 13, x + y − 4z = 0 by Cramer\'s rule.', tpl:T.cramer, p:{A:[[1, 1, 1], [2, 1, 0], [1, 1, -4]], b:[10, 13, 0]}},
 {id:'e42', topic:'cram', src:'Book Ex 42', q:'Solve 2x − 3y = 5, −4x + 6y = −10 by Cramer\'s rule.', tpl:T.cramer, p:{A:[[2, -3], [-4, 6]], b:[5, -10]}},
 {id:'e43', topic:'cram', src:'Book Ex 43', q:'Solve x − 2y + 3z = 1, 2x + y − z = 3, 3x − y + 2z = −2 by Cramer\'s rule.', tpl:T.cramer, p:{A:[[1, -2, 3], [2, 1, -1], [3, -1, 2]], b:[1, 3, -2]}},
 ...[['i', [[2, -3], [3, 5]], [-4, 13]], ['ii', [[1, 1], [5, -7]], [1, 29]], ['iii', [[5, -4], [3, 7]], [9, -4]], ['iv', [[1, -3], [3, -9]], [4, 12]], ['v', [[-2, 1], [4, -2]], [3, 5]], ['vi', [[1, -1, 2], [0, 2, -3], [3, -2, 4]], [1, 1, 2]],
   ['vii', [[2, -3, 5], [3, 2, -4], [1, 1, -2]], [1, -5, -3]], ['viii', [[1, 1, 1], [-3, 1, -4], [-2, 2, -3]], [0, 0, 0]], ['ix', [[2, -1, -3], [3, 2, -5], [5, 1, -8]], [1, 0, 3]]].map(([s, A, b]) => ({id:'dd4' + s, topic:'cram', src:`Exercise D Q4(${s})${s === 'vii' ? ' (misprint)' : ''}`, q:`Solve ${eqList(A, b)} by Cramer's rule.`, tpl:T.cramer, p:{A, b,
   note:s === 'vii' ? SLIP('the key gives x = 1, y = 2, z = 3 — right only if the first equation were 2x − 3y + 5z = 11. As printed: x = 1, y = 22, z = 13.') : s === 'viii' ? 'Homogeneous system (all constants 0): the syllabus covers only non-homogeneous systems, but the rule still works — Δ = 0 here, so besides x = y = z = 0 there are infinitely many solutions' : s === 'ix' ? 'Check: the coefficients of eq 3 = eq 1 + eq 2, but 1 + 0 ≠ 3 — a contradiction' : undefined}})),

 {id:'e25', topic:'area', src:'Book Ex 25', q:'Find the area of the triangle with vertices A(5, 4), B(2, −6), C(−2, 4).', tpl:T.area, p:{P:[[5, 4], [2, -6], [-2, 4]]}},
 {id:'e26', topic:'area', src:'Book Ex 26', q:'For what k are P(3, −2), Q(8, 8), R(k, 2) collinear?', tpl:T.colk, p:{P:[[3, -2], [8, 8], ['k', 2]]}},
 {id:'c2', topic:'area', src:'Exercise C Q2', q:'Find the area of the triangle with vertices (−2, −3), (−1, −8), (3, 2).', tpl:T.area, p:{P:[[-2, -3], [-1, -8], [3, 2]]}},
 {id:'c3', topic:'area', src:'Exercise C Q3', q:'For what k are (k, 7), (−4, 5), (1, −5) collinear?', tpl:T.colk, p:{P:[['k', 7], [-4, 5], [1, -5]]}},
 {id:'p1', topic:'prop', src:'Property (ii)', q:`A = ${mx([[-4, 12], [20, 0]])} = 4B with B = ${mx([[-1, 3], [5, 0]])}, |B| = −15. Find |A| using |kB| = kⁿ|B|.`, tpl:T.pk, p:{n:2, d:-15, k:4, note:'Direct: |A| = 0 − 240 = −240 ✓'}},
 {id:'p2', topic:'prop', src:'Property (iv) (slip)', q:`Evaluate ${dt([[1, 3, 5], [-2, -4, -2], [4, 2, 4]])}.`, tpl:T.det, p:{A:[[1, 3, 5], [-2, -4, -2], [4, 2, 4]], line:['R', 0], note:SLIP('the book gives 42; 1(−16 + 4) − 3(−8 + 8) + 5(−4 + 16) = −12 + 60 = 48. After R₁ ↔ R₃ it is −48.')}},
 {id:'p3', topic:'prop', src:'Property (ix)', q:`|A| = 38 for A = ${mx(BK.A10)}. Find |4A|.`, tpl:T.pk, p:{n:2, d:38, k:4, note:`Direct: ${dt([[12, 20], [-16, 24]])} = 288 + 320 = 608 ✓`}},
 {id:'p4', topic:'prop', src:'Property (x)', q:`Evaluate ${dt([[2, 7, 1], [1, 1, 1], [10, 8, 1]])}; then R₁ → R₁ + 2R₂ leaves it unchanged.`, tpl:T.det, p:{A:[[2, 7, 1], [1, 1, 1], [10, 8, 1]], line:['R', 0]}},
 {id:'p5', topic:'prop', src:'Property (vi) (slip)', q:`Evaluate ${dt([[-3, 4, -6], [11, 2, 22], [2, 1, 4]])} without expanding.`, tpl:T.pzero, p:{A:[[-3, 4, -6], [11, 2, 22], [2, 1, 4]], why:'C₃ = 2C₁ (−6 = 2·−3, 22 = 2·11, 4 = 2·2): two proportional columns', note:SLIP('the book says C₁/C₂ = ½; it is C₁/C₃ = ½.')}},
 {id:'e27', topic:'prop', src:'Book Ex 27', q:`Evaluate ${dt([[42, 2, 5], [79, 7, 9], [29, 5, 3]])}.`, tpl:T.pzero, p:{A:[[42, 2, 5], [79, 7, 9], [29, 5, 3]], why:`C₁ → C₁ − 8C₃ gives ${dt([[2, 2, 5], [7, 7, 9], [5, 5, 3]])}: now C₁ = C₂`}},
 {id:'e28', topic:'prop', src:'Book Ex 28 (slip)', q:`Evaluate ${dt([[1, 'a', 'b + c'], [1, 'b', 'c + a'], [1, 'c', 'a + b']])}.`, ...C('Δ', 0, ['C₃ → C₂ + C₃: every element of C₃ becomes a + b + c', 'So C₃ = (a + b + c) × C₁ (C₁ is all 1s): proportional columns', SLIP('the book writes C₂/C₃ = 1/(a + b + c); it is C₁/C₃.'), 'Answer: <b>0</b>'])},
 {id:'e29', topic:'prop', src:'Book Ex 29', q:`a, b, c are in A.P. Evaluate ${dt([['2y + 4', '5y + 7', '8y + a'], ['3y + 5', '6y + 8', '9y + b'], ['4y + 6', '7y + 9', '10y + c']])}.`, ...C('Δ', 0, ['A.P. ⇒ 2b = a + c', 'R₁ → R₁ + R₃ − 2R₂: row 1 becomes 0, 0, a + c − 2b = 0', 'A row of zeros', 'Answer: <b>0</b>'])},
 {id:'e30', topic:'prop', src:'Book Ex 30', q:`Prove without expanding: ${dt([['x', 'y', 'z'], ['x²', 'y²', 'z²'], ['x³', 'y³', 'z³']])} = xyz(x − y)(y − z)(z − x).`, ...CP('proof', ['Take x, y, z out of C₁, C₂, C₃: Δ = xyz|1 1 1; x y z; x² y² z²|', 'C₁ → C₁ − C₂, C₂ → C₂ − C₃: first row 0 0 1; take (x − y) from C₁ and (y − z) from C₂', 'C₂ → C₂ − C₁ gives (z − x) in C₂; take it out', 'Expand: the remaining determinant is 1', 'Answer: <b>Δ = xyz(x − y)(y − z)(z − x)</b>'])},
 {id:'e31', topic:'prop', src:'Book Ex 31', q:`Show that ${dt([['(b + c)²', 'a²', 'a²'], ['b²', '(c + a)²', 'b²'], ['c²', 'c²', '(a + b)²']])} = 2abc(a + b + c)³.`, ...CP('proof', ['C₁ → C₁ − C₃, C₂ → C₂ − C₃; use p² − q² = (p − q)(p + q)', 'Take (a + b + c) out of C₁ and C₂', 'R₃ → R₃ − R₁ − R₂ gives −2b, −2a, 2ab; take 2 out', 'Expand along C₁ and simplify', 'Answer: <b>Δ = 2abc(a + b + c)³</b>'])},
 {id:'e32', topic:'prop', src:'Book Ex 32', q:`Show that ${dt([['1 + a', 1, 1], [1, '1 + b', 1], [1, 1, '1 + c']])} = abc + ab + bc + ca.`, ...CP('proof', ['Take a, b, c out of C₁, C₂, C₃ (the book writes R₁ → R₁/a etc., but its matrix shows columns divided)', 'C₁ → C₁ + C₂ + C₃: C₁ becomes 1 + 1/a + 1/b + 1/c in every row; take it out', 'R₁ → R₁ − R₃ and expand along R₁: the determinant left is 1', 'Δ = abc(1 + 1/a + 1/b + 1/c)', 'Answer: <b>Δ = abc + ab + bc + ca</b>'])},
 {id:'c5i', topic:'prop', src:'Exercise C Q5(i)', q:`Evaluate ${dt([['b − c', 'c − a', 'a − b'], ['c − a', 'a − b', 'b − c'], ['a − b', 'b − c', 'c − a']])}.`, ...C('Δ', 0, ['C₁ → C₁ + C₂ + C₃', 'Each element of C₁ becomes (b − c) + (c − a) + (a − b) = 0', 'A column of zeros', 'Answer: <b>0</b> (no key in the book)'])},
 {id:'c5ii', topic:'prop', src:'Exercise C Q5(ii)', q:`Evaluate ${dt([['x + y', 'y + z', 'x + z'], ['z', 'x', 'y'], [1, 1, 1]])}.`, ...C('Δ', 0, ['R₁ → R₁ + R₂: every element becomes x + y + z', 'Take (x + y + z) out: R₁ becomes 1, 1, 1 = R₃', 'Two identical rows', 'Answer: <b>0</b> (Q5(iii) in the book is the same determinant again)'])},
 {id:'c5iv', topic:'prop', src:'Exercise C Q5(iv)', q:`Evaluate ${dt([[265, 240, 219], [240, 225, 198], [219, 198, 181]])}.`, ...C('Δ', 0, ['Make the numbers small first: C₁ → C₁ − C₃ and C₂ → C₂ − C₃ (Δ does not change)', `Δ = ${dt([[46, 21, 219], [42, 27, 198], [38, 17, 181]])}`, 'Expand along R1: 46(27·181 − 198·17) − 21(42·181 − 198·38) + 219(42·17 − 27·38)', '= 46(1521) − 21(78) + 219(−312) = 69966 − 1638 − 68328', 'Answer: <b>0</b>'])},
 {id:'c5v', topic:'prop', src:'Exercise C Q5(v)', q:`Evaluate ${dt([['a', 'b', 'c'], ['a + 2x', 'b + 2y', 'c + 2z'], ['x', 'y', 'z']])}.`, ...C('Δ', 0, ['Split R₂: Δ = |a b c; a b c; x y z| + |a b c; 2x 2y 2z; x y z|', 'First: R₁ = R₂ ⇒ 0. Second: R₂ = 2R₃ ⇒ 0', '(Or: R₂ → R₂ − R₁ − 2R₃ gives a zero row)', 'Answer: <b>0</b>'])},
 ...[['i', `${dt([['−a²', 'ab', 'ac'], ['ab', '−b²', 'bc'], ['ac', 'bc', '−c²']])} = 4a²b²c²`, ['Take a, b, c out of R₁, R₂, R₃ and then a, b, c out of C₁, C₂, C₃: Δ = a²b²c²|−1 1 1; 1 −1 1; 1 1 −1|', 'R₂ → R₂ + R₁, R₃ → R₃ + R₁: |−1 1 1; 0 0 2; 0 2 0|', 'Expand along C₁: −1(0 − 4) = 4', 'Answer: <b>Δ = 4a²b²c²</b>']],
   ['ii', `${dt([[1, 1, 1], [1, '1 + x', 1], [1, 1, '1 + y']])} = xy`, ['R₂ → R₂ − R₁, R₃ → R₃ − R₁: |1 1 1; 0 x 0; 0 0 y|', 'Triangular: product of the diagonal', 'Answer: <b>Δ = xy</b>']],
   ['iii', `${dt([[1, 'a', 'a²'], [1, 'b', 'b²'], [1, 'c', 'c²']])} = (a − b)(b − c)(c − a)`, ['R₁ → R₁ − R₂, R₂ → R₂ − R₃: rows (0, a − b, a² − b²), (0, b − c, b² − c²)', 'Take (a − b) and (b − c) out: rows (0, 1, a + b), (0, 1, b + c)', 'Expand along C₁: (b + c) − (a + b) = c − a', 'Answer: <b>Δ = (a − b)(b − c)(c − a)</b>']],
   ['iv', `${dt([['α', 'β', 'γ'], ['α²', 'β²', 'γ²'], ['β + γ', 'γ + α', 'α + β']])} = (α − β)(β − γ)(γ − α)(α + β + γ)`, ['R₃ → R₃ + R₁: every element of R₃ becomes α + β + γ; take it out ⇒ R₃ = (1, 1, 1)', 'C₁ → C₁ − C₂, C₂ → C₂ − C₃ and take out (α − β), (β − γ)', 'Expand along R₃ — what is left is (γ − α)', 'Answer: <b>Δ = (α − β)(β − γ)(γ − α)(α + β + γ)</b>']]].map(([s, stmt, st]) => ({id:'c6' + s, topic:'prop', src:`Exercise C Q6(${s})`, q:`Prove: ${stmt}.`, ...CP('proof', st)})),
 {id:'c6v', topic:'prop', src:'Exercise C Q6(v)', q:`Show that ${dt([[1, '1 + p', '1 + p + q'], [2, '3 + 2p', '1 + 3p + 2q'], [3, '6 + 3p', '1 + 6p + 3q']])} = 1 (type its value).`, ...C('Δ', 1, ['R₂ → R₂ − 2R₁, R₃ → R₃ − 3R₁: rows (0, 1, −1 + p), (0, 3, −2 + 3p)', 'R₃ → R₃ − 3R₂: row (0, 0, 1)', 'Triangular: 1 × 1 × 1', 'Answer: <b>1</b>'])},
 {id:'e33', topic:'elem', src:'Book Ex 33', q:`Find A⁻¹ by elementary row operations: A = ${mx([[1, 0], [-3, 5]])}.`, tpl:T.rinv, p:{A:[[1, 0], [-3, 5]], note:'The book also does it with column operations (A = AI, C₂ → C₂/5, C₁ → C₁ + (3/5)C₂) — same A⁻¹'}},
 {id:'e34', topic:'elem', src:'Book Ex 34 (slip)', q:`Find A⁻¹ by elementary row operations: A = ${mx(BK.A34)}.`, tpl:T.rinv, p:{A:BK.A34, note:SLIP('the book ends with "I = AB" (row operations give I = BA) and prints 1/120 for 11/120 in row 2, column 1.')}},
 {id:'e44', topic:'elem', src:'Book Ex 44', q:'Solve x − 3y = 9, 2x + y + 3 = 0 by row reduction.', tpl:T.rowred, p:{A:[[1, -3], [2, 1]], b:[9, -3], pre:'Write the equations as ax + by = c: x − 3y = 9, 2x + y = −3'}},
 {id:'e45', topic:'elem', src:'Book Ex 45', q:'Solve 3x + 2y − z = 1, x + 2y − 2z = 0, 2x + y − 3z = −1 by row reduction.', tpl:T.rowred, p:{A:[[3, 2, -1], [1, 2, -2], [2, 1, -3]], b:[1, 0, -1], note:'(The book labels one step "R₂ → R₃ + 3R₂"; it is R₃ → R₃ + 3R₂.)'}},
 {id:'l0', topic:'leo', src:'Text 2.9.1 (slip)', q:'Automobile sector: 20 units used by itself, 15 by the electrical sector, total 60. Electrical: 12 to automobile, 30 to itself, total 45. Demand 70 and 50. Check viability and find the outputs.', tpl:T.leo, p:{t:[[20, 15, 60], [12, 30, 45]], D:[70, 50], names:['AS', 'ES'], note:SLIP('the book prints X = (5400/21, 31950/135); the second output is (45/7)(14 + 100/3) = 2130/7 ≈ 304.29, not 236.67.')}},
 {id:'e48', topic:'leo', src:'Book Ex 48 (slip)', q:'Food industry: produces 50; 20 used by FI, 25 by TI. Transport: produces 40; 10 used by FI, 25 by TI. Is the system viable? Find the outputs for demand 100 (FI) and 80 (TI).', tpl:T.leo, p:{t:[[20, 25, 50], [10, 25, 40]], D:[100, 80], names:['FI', 'TI'], note:SLIP('the book multiplies by 1/10 instead of 1/(1/10) = 10 and gets 70/8 and 34/5; the outputs are 875 and 680.')}},
 ...[[[2, 5, 10], [3, 4, 20], [8, 12], ['Sector 1', 'Sector 2'], 'the key computes 16/25 − 3/40 = 109/200; it is 128/200 − 15/200 = 113/200.'], [[20, 10, 40], [30, 20, 60], [80, 120], ['FI', 'AI'], 'the key divides 30 by 60 (not by FI\'s total 40) and writes −5/6 for −1/6, then calls the system not viable. With a<sub>21</sub> = 30/40 = 3/4, |I − A| = 1/3 − 1/8 = 5/24 > 0: viable.'],
   [[12, 20, 40], [15, 20, 30], [8, 8], ['Sector 1', 'Sector 2'], null], [[5, 7, 30], [6, 14, 21], [8, 12], ['Sector 1', 'Sector 2'], 'the key\'s (I − A)⁻¹ uses [2/3 −1/3; −1/5 1/6]; adj(I − A) is [1/3 1/3; 1/5 5/6].']].map(([r1, r2, D, names, sl], k) => ({id:'el' + (k + 1), topic:'leo', src:`Exercise E Q${k + 1}${sl ? ' (key slip)' : ''}`,
   q:`${names[0]} row: ${r1[0]}, ${r1[1]}, total ${r1[2]}; ${names[1]} row: ${r2[0]}, ${r2[1]}, total ${r2[2]}. If viable, find the outputs for new demand ${D[0]} and ${D[1]}.`, tpl:T.leo, p:{t:[r1, r2], D, names, note:sl ? SLIP(sl) : undefined}})),
];
const TOPICS = {mat:'Matrices & types', alg:'Matrix algebra', tr:'Transpose & symmetric', det:'Determinants, minors, cofactors', inv:'Adjoint & inverse', sys:'Matrix (inverse) method', cram:'Cramer\'s rule',
  area:'Area of a triangle (extra)', prop:'Properties of determinants (extra)', elem:'Row operations & row reduction (extra)', leo:'Leontief model (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const nz = (lo, hi) => { for (;;){ const v = rnd(lo, hi); if (v) return v; } };
const GEN = {
  mat(){ const r = Math.random();
    if (r < 0.45){ const rule = pick(['lin', 'sq', 'abs']), a = rnd(1, 3), b = rnd(1, 3), d = pick([1, 2, 3, 4, 5]), m = rnd(2, 3), n = rnd(2, 3);
      return {q:`Construct the ${m} × ${n} matrix A with a<sub>ij</sub> = ${buildLab(rule, a, b, d)}.`, tpl:T.build, p:{rule, a, b, d, m, n}}; }
    if (r < 0.7){ const N = pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 36, 7, 11, 13]), count = Math.random() < 0.5;
      return {q:count ? `A matrix has ${N} elements. How many different orders are possible?` : `A matrix has ${N} elements. Write all its possible orders.`, tpl:T.orders, p:{N, count}}; }
    const pv = nz(-5, 6), qv = rnd(-5, 6), rv = rnd(-4, 6), sv = rnd(-6, 8), E = [[pv - qv, 2 * pv + rv], [2 * pv - qv, 3 * rv + sv]];
    return {q:`${mx(E)} = ${mx([['p − q', '2p + r'], ['2p − q', '3r + s']])}. Find p, q, r, s.`, tpl:T.eq4, p:{pv, qv, rv, sv}}; },
  alg(){ if (Math.random() < 0.5){ const m = rnd(2, 3), n = rnd(2, 3), A = rm(m, n, -4, 8), B = rm(m, n, -4, 8), k1 = pick([1, 2, 3, -1, -2]), k2 = pick([1, -1, 2, -2, 3, -3]);
      return {q:`A = ${mx(A)}, B = ${mx(B)}. Find ${linLab([[k1, 'A'], [k2, 'B']])}.`, tpl:T.lin, p:{terms:[[k1, 'A', A], [k2, 'B', B]]}}; }
    const m = rnd(1, 3), n = rnd(2, 3), p = rnd(1, 3), A = rm(m, n, -3, 6), B = rm(n, p, -3, 6);
    return {q:`A = ${mx(A)}, B = ${mx(B)}. Find AB.`, tpl:T.mul, p:{A, B}}; },
  tr(){ if (Math.random() < 0.4){ const m = rnd(1, 3), n = rnd(2, 3), A = rm(m, n, -6, 9); return {q:`Write the transpose of A = ${mx(A)}.`, tpl:T.tr, p:{A}}; }
    const n = rnd(2, 3), A = rm(n, n, -5, 9), part = pick(['P', 'Q']);
    return {q:`Write A = ${mx(A)} as P + Q with P symmetric and Q skew-symmetric. Find ${part === 'P' ? 'P' : 'Q'}.`, tpl:T.split, p:{A, part}}; },
  det(){ const r = Math.random();
    if (r < 0.45){ const n = rnd(2, 3), A = n === 2 ? rm(2, 2, -9, 12) : rm(3, 3, -4, 7); return {q:`Evaluate |A| for A = ${mx(A)}.`, tpl:T.det, p:{A}}; }
    if (r < 0.75){ const n = rnd(2, 3), A = rm(n, n, -6, 9), i = rnd(0, n - 1), j = rnd(0, n - 1), cof = Math.random() < 0.6;
      return {q:`Find the ${cof ? 'cofactor' : 'minor'} of the element ${q(A[i][j])} in row ${i + 1}, column ${j + 1} of ${dt(A)}.`, tpl:T.minor, p:{A, i, j, cof}}; }
    for (;;){ const b = nz(-6, 6), d = nz(-6, 8), k = rnd(-6, 9), a = k * b / d; if (Number.isInteger(a) && a) return {q:`Find k if ${mx([[a, b], ['k', d]])} is singular.`, tpl:T.singk, p:{a, b, d}}; } },
  inv(){ const n = rnd(2, 3), A = n === 2 ? rmNS(2, -5, 7, 40) : rmNS(3, -3, 4, 30);
    if (Math.random() < 0.3) return {q:`Find adj A for A = ${mx(A)}.`, tpl:T.adj, p:{A}};
    if (Math.random() < 0.15){ const a = nz(-4, 6), b = nz(-4, 6), k = pick([2, 3, -2, -1]), S = [[a, b], [k * a, k * b]]; return {q:`Find A⁻¹ if A = ${mx(S)}.`, tpl:T.inv, p:{A:S}}; }
    return {q:`Find A⁻¹ for A = ${mx(A)} by the adjoint method.`, tpl:T.inv, p:{A}}; },
  sys(){ const n = rnd(2, 3), A = rmNS(n, -3, 5, 25), X = Array.from({length:n}, () => rnd(-4, 7)), b = mmul(A, col(X)).map(r => r[0]);
    return {q:`Solve ${eqList(A, b)} by the matrix method (X = A⁻¹B).`, tpl:T.sinv, p:{A, b}}; },
  cram(){ const r = Math.random();
    if (r < 0.55){ const n = rnd(2, 3), A = rmNS(n, -3, 5, 25), X = Array.from({length:n}, () => rnd(-4, 7)), b = mmul(A, col(X)).map(x => x[0]);
      return {q:`Solve ${eqList(A, b)} by Cramer's rule.`, tpl:T.cramer, p:{A, b}}; }
    if (r < 0.8){ const a = nz(-4, 5), c = nz(-4, 5), k = pick([2, 3, -2, -1, 4]), e = rnd(-6, 9), inf = Math.random() < 0.5, f = inf ? k * e : k * e + nz(-3, 3);
      const A = [[a, c], [k * a, k * c]], b = [e, f]; return {q:`Solve ${eqList(A, b)} by Cramer's rule.`, tpl:T.cramer, p:{A, b}}; }
    for (;;){ const r1 = [nz(-3, 4), rnd(-3, 4), rnd(-3, 4)], r2 = [rnd(-3, 4), nz(-3, 4), rnd(-3, 4)], A = [r1, r2, r1.map((x, j) => x + r2[j])];
      if (rank(A) !== 2 || A.some(row => row.every(x => x === 0))) continue;
      const b1 = rnd(-5, 8), b2 = rnd(-5, 8), inf = Math.random() < 0.3, b = [b1, b2, inf ? b1 + b2 : b1 + b2 + nz(-3, 3)];
      if (!inf && ![0, 1, 2].some(j => mdet(withCol(A, j, b)) !== 0)) continue;
      return {q:`Solve ${eqList(A, b)} by Cramer's rule.`, tpl:T.cramer, p:{A, b}}; } },
  area(){ if (Math.random() < 0.55){ for (;;){ const P = [0, 1, 2].map(() => [rnd(-6, 8), rnd(-6, 8)]), D = mdet(P.map(p => [p[0], p[1], 1])); if (D) return {q:`Find the area of the triangle with vertices ${P.map(p => `(${q(p[0])}, ${q(p[1])})`).join(', ')}.`, tpl:T.area, p:{P}}; } }
    for (;;){ const P = [0, 1, 2].map(() => [rnd(-6, 8), rnd(-6, 8)]), v = rnd(0, 2), c = rnd(0, 1); P[v][c] = 'k';
      const f = k => mdet(P.map(p => [p[0] === 'k' ? k : p[0], p[1] === 'k' ? k : p[1], 1])); if (Math.abs(f(1) - f(0)) < 1e-9) continue;
      return {q:`For what value of k are ${P.map(p => `(${q(p[0])}, ${q(p[1])})`).join(', ')} collinear?`, tpl:T.colk, p:{P}}; } },
  prop(){ const r = Math.random(), n = rnd(2, 3), d = nz(-6, 9);
    if (r < 0.3){ const k = pick([2, 3, -2, -1, 4]); return {q:`A is a ${n} × ${n} matrix with |A| = ${q(d)}. Find |${q(k)}A|.`, tpl:T.pk, p:{n, d, k}}; }
    if (r < 0.5) return {q:`A is a ${n} × ${n} matrix with |A| = ${q(d)}. Find |adj A|.`, tpl:T.padj, p:{n, d}};
    if (r < 0.75){ const ask = pick(['AB', 'inv', 'T']), d2 = nz(-6, 9); return {q:`|A| = ${q(d)}${ask === 'AB' ? `, |B| = ${q(d2)} (both ${n} × ${n})` : ` for a ${n} × ${n} matrix A`}. Find ${ask === 'AB' ? '|AB|' : ask === 'inv' ? '|A⁻¹|' : '|A′|'}.`, tpl:T.pab, p:{d1:d, d2, ask}}; }
    const A = rm(3, 3, -5, 8), i = rnd(0, 2), j = (i + rnd(1, 2)) % 3, c = pick([2, 3, -1, -2]), byCol = Math.random() < 0.5;
    if (byCol) A.forEach(row => { row[j] = c * row[i]; }); else A[j] = A[i].map(x => c * x);
    const L = byCol ? 'C' : 'R';
    return {q:`Evaluate ${dt(A)} without expanding.`, tpl:T.pzero, p:{A, why:`${L}${j + 1} = ${q(c)} × ${L}${i + 1}: two proportional ${byCol ? 'columns' : 'rows'}`}}; },
  elem(){ if (Math.random() < 0.5){ const n = rnd(2, 3), A = rmNS(n, -3, 5, 25), X = Array.from({length:n}, () => rnd(-4, 7)), b = mmul(A, col(X)).map(r => r[0]);
      return {q:`Solve ${eqList(A, b)} by row reduction of [A | B].`, tpl:T.rowred, p:{A, b}}; }
    const n = rnd(2, 3), A = rmNS(n, -3, 4, 12); return {q:`Find A⁻¹ by elementary row operations: A = ${mx(A)}.`, tpl:T.rinv, p:{A}}; },
  leo(){ const x = [[rnd(1, 8) * 5, rnd(1, 8) * 5], [rnd(1, 8) * 5, rnd(1, 8) * 5]], X0 = [0, 1].map(i => x[i][0] + x[i][1] + rnd(2, 12) * 5), D = [rnd(4, 30) * 5, rnd(4, 30) * 5];
    const names = pick([['Agriculture', 'Industry'], ['Steel', 'Coal'], ['Food', 'Transport'], ['Sector 1', 'Sector 2']]);
    return {q:`Two-sector economy. ${names[0]}: ${x[0][0]} units used by ${names[0]}, ${x[0][1]} by ${names[1]}, total output ${X0[0]}. ${names[1]}: ${x[1][0]} used by ${names[0]}, ${x[1][1]} by ${names[1]}, total ${X0[1]}. Is it viable? If so, find the outputs for final demand ${D[0]} and ${D[1]}.`,
      tpl:T.leo, p:{t:[[x[0][0], x[0][1], X0[0]], [x[1][0], x[1][1], X0[1]]], D, names}}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, EXTRA[topic] ? {title:NOT} : {}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'A matrix with 3 rows and 2 columns has order:', opts:['3 × 2', '2 × 3', '6', '5'], a:0, why:'Order = rows × columns.'},
 {q:'How many different orders can a matrix with 12 elements have?', opts:['6', '4', '3', '12'], a:0, why:'1 × 12, 2 × 6, 3 × 4, 4 × 3, 6 × 2, 12 × 1.'},
 {q:'How many 2 × 2 matrices can be made with entries 0 or 1?', opts:['16', '8', '4', '24'], a:0, why:'4 places, 2 choices each: 2⁴.'},
 {q:'A diagonal matrix whose diagonal elements are all equal is a:', opts:['scalar matrix', 'zero matrix', 'row matrix', 'skew-symmetric matrix'], a:0, why:'Scalar matrix = kI. With k = 1 it is the identity.'},
 {q:'A is 2 × 3 and B is 3 × 4. The order of AB is:', opts:['2 × 4', '3 × 3', '4 × 2', 'AB is not defined'], a:0, why:'(m × n)(n × p) = m × p.'},
 {q:'A is 3 × 2. Which of these is defined?', opts:['AA′', 'A²', 'A + A′', 'A − A′'], a:0, why:'A′ is 2 × 3, so AA′ is (3 × 2)(2 × 3) = 3 × 3. A² and A ± A′ need A square.'},
 {q:`If A = ${mx([[1, 2], [3, 4]])}, then A² =`, opts:[mx([[7, 10], [15, 22]]), mx([[1, 4], [9, 16]]), mx([[2, 4], [6, 8]]), mx([[7, 15], [10, 22]])], a:0, why:'Row × column: (1·1 + 2·3, 1·2 + 2·4; 3·1 + 4·3, 3·2 + 4·4). Squaring each element is the classic mistake.'},
 {q:'(AB)′ equals:', opts:['B′A′', 'A′B′', 'AB', 'BA'], a:0, why:'The order reverses, like taking off socks and shoes.'},
 {q:'A square matrix A is skew-symmetric when:', opts:['A′ = −A', 'A′ = A', 'A² = I', '|A| = 0'], a:0, why:'Then a<sub>ij</sub> = −a<sub>ji</sub>, and so every a<sub>ii</sub> = 0.'},
 {q:'For any square matrix A, A + A′ is:', opts:['symmetric', 'skew-symmetric', 'singular', 'the identity'], a:0, why:'(A + A′)′ = A′ + A. Likewise A − A′ is skew-symmetric.'},
 {q:'(A′)′ =', opts:['A', 'A′', '−A', 'I'], a:0, why:'Transposing twice brings rows back to rows.'},
 {q:`${dt([[2, 3], [4, 5]])} =`, opts:['−2', '22', '2', '−22'], a:0, why:'2 × 5 − 3 × 4 = 10 − 12.'},
 {q:`${dt([[1, 0, 0], [0, 2, 0], [0, 0, 3]])} =`, opts:['6', '0', '1', '3'], a:0, why:'A diagonal (or triangular) determinant is the product of the diagonal.'},
 {q:`The cofactor A<sub>12</sub> of ${mx([[1, 2], [3, 4]])} is:`, opts:['−3', '3', '−2', '4'], a:0, why:'Minor M<sub>12</sub> = 3; sign (−1)<sup>1+2</sup> = −1.'},
 {q:'How many minors does a 3 × 3 determinant have?', opts:['9', '3', '6', '27'], a:0, why:'One for every element.'},
 {q:'A 3 × 3 matrix has |A| = 4. Then |2A| =', opts:['32', '8', '16', '64'], a:0, why:'|kA| = kⁿ|A| = 2³ × 4.'},
 {q:'A 3 × 3 matrix has |A| = 5. Then |adj A| =', opts:['25', '5', '125', '1/5'], a:0, why:'|adj A| = |A|<sup>n−1</sup> = 5².'},
 {q:'|A| = 3 and |B| = −4 (same order). |AB| =', opts:['−12', '−1', '12', '7'], a:0, why:'|AB| = |A| |B|.'},
 {q:'|A| = −2. Then |A′| =', opts:['−2', '2', '1/2', '4'], a:0, why:'Transposing does not change a determinant.'},
 {q:'A square matrix with |A| = 0 is called:', opts:['singular', 'non-singular', 'symmetric', 'identity'], a:0, why:'A singular matrix has no inverse.'},
 {q:'A⁻¹ exists exactly when:', opts:['|A| ≠ 0', '|A| = 0', 'A is symmetric', 'A is a row matrix'], a:0, why:'A⁻¹ = (1/|A|) adj A needs |A| ≠ 0.'},
 {q:`The inverse of ${mx([[2, 1], [3, 2]])} is:`, opts:[mx([[2, -1], [-3, 2]]), mx([[2, 3], [1, 2]]), mx([[-2, 1], [3, -2]]), mx([[1/2, 1], [1/3, 1/2]])], a:0, why:'|A| = 4 − 3 = 1; swap the diagonal, change the signs of the other two.'},
 {q:'A(adj A) =', opts:['|A| I', 'I', 'A′', '|A|² I'], a:0, why:'Each row × its own cofactors gives |A|; × another row\'s cofactors gives 0.'},
 {q:'(AB)⁻¹ =', opts:['B⁻¹A⁻¹', 'A⁻¹B⁻¹', 'BA', '(BA)⁻¹ only if A = B'], a:0, why:'(AB)(B⁻¹A⁻¹) = A(BB⁻¹)A⁻¹ = I.'},
 {q:'|A⁻¹| =', opts:['1/|A|', '|A|', '−|A|', '|A|²'], a:0, why:'|A| |A⁻¹| = |I| = 1.'},
 {q:'In the matrix method, AX = B gives:', opts:['X = A⁻¹B', 'X = BA⁻¹', 'X = B/A', 'X = AB⁻¹'], a:0, why:'Pre-multiply both sides by A⁻¹; matrices cannot be "divided".'},
 {q:'Cramer\'s rule: if Δ ≠ 0, the system has:', opts:['a unique solution', 'no solution', 'infinitely many solutions', 'only the zero solution'], a:0, why:'x = Δ<sub>x</sub>/Δ and so on.'},
 {q:'Cramer\'s rule: Δ = 0 and at least one of Δ<sub>x</sub>, Δ<sub>y</sub>, Δ<sub>z</sub> ≠ 0 means:', opts:['no solution (inconsistent)', 'a unique solution', 'infinitely many solutions', 'x = y = z = 0'], a:0, why:'The equations contradict each other.'},
 {type:'Assertion–Reason', q:`<b>A:</b> For A = ${mx([[1, 0], [0, 2]])} and B = ${mx([[3, 0], [0, 4]])}, AB = BA. <b>R:</b> Diagonal matrices of the same order commute.`, opts:AR, a:0, why:'Both products are diag(3, 8).'},
 {type:'Assertion–Reason', q:`<b>A:</b> ${mx([[0, 2], [-2, 0]])} is skew-symmetric. <b>R:</b> The diagonal elements of a skew-symmetric matrix are all zero.`, opts:AR, a:1, why:'Both are true, but a zero diagonal alone does not make a matrix skew-symmetric: a<sub>12</sub> = −a<sub>21</sub> is what makes A true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If A is 3 × 3 and |A| = 4, then |2A| = 8. <b>R:</b> |kA| = kⁿ|A| for an n × n matrix.', opts:AR, a:3, why:'|2A| = 2³ × 4 = 32.'},
 {type:'Assertion–Reason', q:'<b>A:</b> x + 2y = 3, 2x + 4y = 7 has no solution. <b>R:</b> Δ = 0 and Δ<sub>x</sub> ≠ 0.', opts:AR, a:0, why:'Δ = 4 − 4 = 0 and Δ<sub>x</sub> = 12 − 14 = −2.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If AB = O, then A = O or B = O. <b>R:</b> For real numbers, ab = 0 ⇒ a = 0 or b = 0.', opts:AR, a:3, why:'Matrices break this rule: [0 −9; 0 4][1 −5; 0 0] = O.'},
 {type:'Assertion–Reason', q:`<b>A:</b> ${mx([[1, 2], [2, 4]])} has no inverse. <b>R:</b> Its determinant is 0.`, opts:AR, a:0, why:'4 − 4 = 0: singular.'},
 {type:'Case study', q:`A stall sells 2 pens, 5 pencils and 3 erasers on Monday: S = ${mx([[2, 5, 3]])}. Prices (₹) P = ${mx([[10], [5], [2]])}. Monday's takings SP =`, opts:['₹51', '₹41', '₹17', '₹60'], a:0, why:'2 × 10 + 5 × 5 + 3 × 2 = 20 + 25 + 6.'},
 {type:'Case study', q:'2 kg of apples and 1 kg of grapes cost ₹500; 1 kg of each costs ₹300. Written as AX = B with A = [2 1; 1 1], X =', opts:['(200, 100)', '(100, 200)', '(250, 50)', '(150, 150)'], a:0, why:'|A| = 1, A⁻¹ = [1 −1; −1 2]: x = 500 − 300, y = −500 + 600.'},
 {type:'Case study', q:'For the same system, Cramer\'s rule gives Δ<sub>x</sub> =', opts:['200', '100', '500', '−200'], a:0, why:'Replace the x-column by (500, 300): 500 × 1 − 1 × 300.'},
 {q:'(Book extra) The area of the triangle (0, 0), (4, 0), (0, 3) by the determinant formula:', opts:['6 sq units', '12 sq units', '7 sq units', '3.5 sq units'], a:0, why:'½|Δ| with Δ = 12. Not in the 2026-27 exam.'},
 {q:'(Book extra) A determinant with two identical rows equals:', opts:['0', '1', 'the square of a row', 'it cannot be found'], a:0, why:'Swapping them changes the sign yet gives the same determinant: Δ = −Δ ⇒ Δ = 0.'},
 {q:'(Book extra) Leontief: for A = [0.2 0.3; 0.4 0.1], |I − A| =', opts:['0.60', '0.72', '0.84', '0.12'], a:0, why:'0.8 × 0.9 − 0.3 × 0.4 = 0.72 − 0.12.'},
 {type:'Assertion–Reason', q:'(Book extra) <b>A:</b> An economy with |I − A| > 0 and positive diagonal elements of I − A is viable. <b>R:</b> These are the Hawkins–Simon conditions.', opts:AR, a:0, why:'Hawkins–Simon conditions guarantee a non-negative output for any demand.'},
];

/* ---------- which-method trainer ---------- */
const WOPTS = ['Add / subtract / scalar (same order)', 'Multiply: row × column', 'Transpose & symmetric split', 'Determinant (expand)', 'Minor / cofactor', 'adj A and A⁻¹ = (1/|A|) adj A', 'Matrix method X = A⁻¹B', 'Cramer\'s rule Δₓ/Δ', 'Leontief (I − A)⁻¹D (extra)'];
const WITEMS = [
 ['Find 3A − 2B for two 2 × 3 matrices.', 0, 'Same order: multiply each element by the scalar, then combine.'], ['Two months\' sales matrices: find the total sales.', 0, 'Add corresponding elements.'],
 ['A sales matrix (shops × items) and a price column: find each shop\'s takings.', 1, 'Each row × the price column.'], ['A is 2 × 3 and B is 3 × 1. What is the order of AB?', 1, '(m × n)(n × p) = m × p: 2 × 1.'],
 ['Show that A² − 5A + 7I = O.', 1, 'Find A² = A·A by row × column first, then combine.'], ['Write A as the sum of a symmetric and a skew-symmetric matrix.', 2, 'P = ½(A + A′), Q = ½(A − A′).'],
 ['Is A′ = A for the given matrix?', 2, 'Compare a<sub>ij</sub> with a<sub>ji</sub>.'], ['Is the matrix singular?', 3, 'Find |A|: singular ⇔ |A| = 0.'],
 ['Find k so that [k 2; 3 6] has no inverse.', 3, 'Set the determinant 6k − 6 = 0.'], ['Find the cofactor of a<sub>23</sub>.', 4, 'Delete row 2 and column 3, then multiply by (−1)<sup>2+3</sup>.'],
 ['Find adj A and then A⁻¹.', 5, 'Cofactor matrix → transpose → divide by |A|.'], ['Verify that A(adj A) = |A| I.', 5, 'Find adj A, multiply, compare with |A| I.'],
 ['Solve three equations in x, y, z using the inverse of the coefficient matrix.', 6, 'AX = B ⇒ X = A⁻¹B.'], ['Prices of three items from three bills: "use matrix method".', 6, 'Set up AX = B and use A⁻¹.'],
 ['Solve 2x + 3y = 7, x − y = 1 with ratios of determinants.', 7, 'x = Δ<sub>x</sub>/Δ, y = Δ<sub>y</sub>/Δ.'], ['Δ = 0 for a system: decide between "no solution" and "infinitely many".', 7, 'Look at Δ<sub>x</sub>, Δ<sub>y</sub>, Δ<sub>z</sub>.'],
 ['Two industries use each other\'s output: find the output needed for a new final demand.', 8, 'X = (I − A)⁻¹D.'], ['Check the Hawkins–Simon conditions for an economy.', 8, '|I − A| > 0 and the diagonal of I − A positive.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;

/* ----- matrix grid editor: type numbers or fractions (3/4) ----- */
function edGrid(A){ return `<div class="mxin" style="grid-template-columns:repeat(${A[0].length},58px)">${A.map((r, i) => r.map((x, j) => `<input data-i="${i}" data-j="${j}" value="${qa(x)}" inputmode="decimal" aria-label="row ${i + 1} column ${j + 1}">`).join('')).join('')}</div>`; }
function ed(id, A, o = {}){ const m = A.length, n = A[0].length, sel = (w, v) => `<select data-ed="${id}" data-dim="${w}">${[1, 2, 3].filter(k => !o.sq || k > 1).map(k => `<option${k === v ? ' selected' : ''}>${k}</option>`).join('')}</select>`;
  return `<div class="edbox" id="${id}"><div class="lbl">${o.label || id}${o.fixed ? '' : o.sq ? ` · size ${sel('n', m)}` : ` · rows ${sel('r', m)} cols ${sel('c', n)}`}</div><div class="edg">${edGrid(A)}</div></div>`; }
function edRead(id){ const ins = $$('#' + id + ' .mxin input'), m = Math.max(...ins.map(x => +x.dataset.i)) + 1, n = Math.max(...ins.map(x => +x.dataset.j)) + 1, A = Array.from({length:m}, () => Array(n).fill(0));
  ins.forEach(x => { const v = parseAns(x.value); A[+x.dataset.i][+x.dataset.j] = isFinite(v) ? v : 0; }); return A; }
function edSet(id, A){ $('#' + id + ' .edg').innerHTML = edGrid(A); $$('#' + id + ' select[data-dim]').forEach(s => { s.value = String(s.dataset.dim === 'c' ? A[0].length : A.length); }); }
function edSize(id, m, n){ const A = edRead(id); edSet(id, Array.from({length:m}, (_, i) => Array.from({length:n}, (_, j) => A[i] && A[i][j] !== undefined ? A[i][j] : (i === j ? 1 : 0)))); }
function edResize(s){ const id = s.dataset.ed, A = edRead(id), v = +s.value; edSize(id, s.dataset.dim === 'c' ? A.length : v, s.dataset.dim === 'r' ? A[0].length : v); }
// one handler per panel: typing recomputes, changing a size select resizes first
function wire(panel, upd){ const P = $(panel); P.oninput = e => { if (!e.target.matches('select[data-ed]')) upd(e); }; P.onchange = e => { if (e.target.matches('select[data-ed]')){ edResize(e.target); upd(e); } }; upd(); }

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 2 · Unit II Algebra · 10 marks</div>
  <h2>Matrices and determinants</h2>
  <p class="big-idea"><b>The big idea:</b> a <b>matrix</b> is a table of numbers that you can add, scale and multiply — multiply means <b>row × column</b>, so order matters (AB ≠ BA). A square matrix has one number, its <b>determinant</b>, that says whether it can be "undone": if |A| ≠ 0 there is an <b>inverse</b> A⁻¹ = (1/|A|) adj A. That inverse solves a whole system AX = B in one go (X = A⁻¹B), and determinants alone solve it by <b>Cramer's rule</b>.</p>
  <div class="map">
   <button class="mapcard" data-go="ops"><span class="q">Matrix algebra</span><span class="t">Type two matrices; see kA + lB and AB built element by element. Click a cell of AB to see its row × column.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="trans"><span class="q">Transpose &amp; symmetric</span><span class="t">A′, mirror cells, A = P + Q (symmetric + skew-symmetric).</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="det"><span class="q">Determinants</span><span class="t">Expand along any row or column; click a cell for its minor and cofactor.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="inv"><span class="q">Adjoint &amp; inverse</span><span class="t">Cofactors → adj A → A⁻¹, with the check A·A⁻¹ = I.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="solve"><span class="q">Solve systems</span><span class="t">Matrix method or Cramer's rule — unique, none or infinitely many solutions.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">Area of a triangle, properties of determinants, Leontief model — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} book examples and exercise questions + random practice for every topic.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which method?</span><span class="t">Spot the tool from the question: ${WITEMS.length} situations.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right.</li><li>Take the quiz; read every reason, even for the ones you got right.</li>
   <li>Answer formats: a matrix row by row <code>1 2; 3 4</code> or <code>[[1,2],[3,4]]</code>, fractions allowed (<code>1/5 -2/5; 3/5 1/5</code>) or a factor in front (<code>1/5 [1 -2; 3 1]</code>); the words <code>O</code> or <code>I</code>; solutions <code>x = 2, y = -1</code>; orders <code>2 × 3</code> (or 2x3); "no solution", "infinitely many", "does not exist", "not viable".</li></ol>
  <p class="note">2026-27 syllabus, Unit II: matrices and their types, equality, transpose, symmetric and skew-symmetric matrices, algebra of matrices, determinants, inverse of a matrix and its properties, solving simultaneous equations by the matrix method and Cramer's rule (up to 3 variables, non-homogeneous). The area of a triangle, properties of determinants, elementary row operations and the Leontief input–output model are in the book only ${NOT}.</p></section>`;

/* ----- matrix algebra ----- */
const OPS_PRE = [['Ex 10', [[3, 5], [-4, 6]], [[-9, 2], [1, -7]], 'AB'], ['Ex 7', [[3, 4, 0], [-1, 12, 3], [6, 1, 2]], [[7, 7, 2], [-11, 0, 2], [3, -1, 4]], 'lin'], ['AB = O', [[0, -9], [0, 4]], [[1, -5], [0, 0]], 'AB'], ['Samples', [[20000, 10000], [15000, 21000]], [[4.5], [5]], 'AB'], ['2 × 3 · 3 × 1', [[2, 1, 3]], [[1], [0], [-1]], 'AB']];
let opsCell = [0, 0];
RD.ops = () => `
 <section class="panel" id="opsP"><h2>Add, scale and multiply</h2>
  <p class="big-idea"><b>Add/subtract:</b> only for the <b>same order</b>, element by element. <b>Scalar k:</b> multiplies every element. <b>Product AB:</b> needs columns of A = rows of B; entry (i, j) = row i of A × column j of B, and (m × n)(n × p) = m × p.</p>
  <div class="edrow">${ed('oA', [[3, 5], [-4, 6]], {label:'A'})}${ed('oB', [[-9, 2], [1, -7]], {label:'B'})}
   <div class="ctrl" style="flex-direction:column;align-items:flex-start"><label>operation <select id="oOp"><option value="lin">k·A + l·B</option><option value="AB" selected>AB</option><option value="BA">BA</option><option value="A2">A²</option></select></label><label>k ${nIn('oK', 2, 70)}</label><label>l ${nIn('oL', -1, 70)}</label></div></div>
  <div class="actions"><span class="lbl">Book:</span>${OPS_PRE.map((p, k) => `<button class="btn small" data-op="${k}">${p[0]}</button>`).join('')}</div>
  <div id="oPic" class="outw"></div><div id="oOut"></div>
  <p class="trap"><b>Traps:</b> AB ≠ BA in general (compare them with the select); AB = O does not mean A = O or B = O (button "AB = O"); A² is A·A by row × column, NOT the square of each element.</p></section>`;
AD.ops = () => {
  const upd = e => { if (e && e.target && e.target.closest && e.target.closest('.mxin')) opsCell = [0, 0];
    const A = edRead('oA'), B = edRead('oB'), op = $('#oOp').value, k = val('oK', 1), l = val('oL', 1); let L = A, R = B, nL = 'A', nR = 'B';
    if (op === 'lin'){ $('#oPic').innerHTML = '';
      if (A.length !== B.length || A[0].length !== B[0].length){ $('#oOut').innerHTML = `<p class="trap">A is ${A.length} × ${A[0].length} and B is ${B.length} × ${B[0].length}: different orders, so A ± B is <b>not defined</b>.</p>`; return; }
      $('#oOut').innerHTML = steps(T.lin({terms:[[k, 'A', A], [l, 'B', B]]}).steps); return; }
    if (op === 'BA'){ L = B; R = A; nL = 'B'; nR = 'A'; } if (op === 'A2'){ R = A; nR = 'A'; }
    if (L[0].length !== R.length){ $('#oPic').innerHTML = ''; $('#oOut').innerHTML = `<p class="trap">${nL} is ${L.length} × ${L[0].length} and ${nR} is ${R.length} × ${R[0].length}: columns of ${nL} (${L[0].length}) ≠ rows of ${nR} (${R.length}), so ${op === 'A2' ? 'A² (A must be square)' : nL + nR} is <b>not defined</b>.</p>`; return; }
    const P = mmul(L, R), [ci, cj] = opsCell[0] < P.length && opsCell[1] < P[0].length ? opsCell : [0, 0];
    $('#oPic').innerHTML = `<div class="actions" style="align-items:center">${mx(L, {hl:(i) => i === ci})} ${mx(R, {hl:(i, j) => j === cj ? 2 : 0})} = ${mx(P, {click:true, hl:(i, j) => i === ci && j === cj})}</div>
      <p class="tip">Entry (${ci + 1}, ${cj + 1}) = row ${ci + 1} of ${nL} × column ${cj + 1} of ${nR} = ${L[ci].map((a, t) => `(${q(a)})(${q(R[t][cj])})`).join(' + ')} = <b>${q(P[ci][cj])}</b>. <span class="note">Click any cell of the answer.</span></p>`;
    const r = T.mul({A:L, B:R, nA:nL, nB:op === 'A2' ? 'A' : nR}); $('#oOut').innerHTML = steps(r.steps); };
  wire('#opsP', upd);
  $('#oPic').onclick = e => { const c = e.target.closest('[data-cell]'); if (c){ opsCell = c.dataset.cell.split(',').map(Number); upd(); } };
  $$('[data-op]').forEach(b => b.onclick = () => { const [, A, B, op] = OPS_PRE[+b.dataset.op]; edSet('oA', A); edSet('oB', B); $('#oOp').value = op; opsCell = [0, 0]; upd(); });
};

/* ----- transpose and symmetric split ----- */
let trCell = [0, 1];
RD.trans = () => `
 <section class="panel" id="trP"><h2>Transpose, symmetric and skew-symmetric</h2>
  <p class="big-idea"><b>A′</b> turns rows into columns: (A′)<sub>ij</sub> = a<sub>ji</sub>, and an m × n matrix becomes n × m. <b>Symmetric:</b> A′ = A (mirror image across the diagonal). <b>Skew-symmetric:</b> A′ = −A (so the diagonal is all 0). Every square matrix is P + Q with <b>P = ½(A + A′)</b> symmetric and <b>Q = ½(A − A′)</b> skew-symmetric.</p>
  <div class="edrow">${ed('tA', [[1, 2, 3], [-4, -1, 0], [3, 5, 1]], {label:'A'})}<div id="tPic" class="outw"></div></div>
  <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-tr="0">Ex 17</button><button class="btn small" data-tr="1">Ex C Q4(i)</button><button class="btn small" data-tr="2">Text: symmetric</button><button class="btn small" data-tr="3">Text: P (2 × 3)</button><button class="btn small" data-tr="4">Skew</button></div>
  <div id="tOut"></div>
  <p class="trap"><b>Traps:</b> (AB)′ = B′A′ (order reverses), not A′B′; the diagonal of a skew-symmetric matrix must be 0; P and Q must each be checked: P′ = P and Q′ = −Q.</p></section>`;
const TR_PRE = [[[1, 2, 3], [-4, -1, 0], [3, 5, 1]], [[3, 1], [-1, 8]], [[2, 2, 3], [2, -1, -2], [3, -2, 1]], [[1, -2, 3], [3, 2, -1]], [[0, 2, -3], [-2, 0, 5], [3, -5, 0]]];
AD.trans = () => {
  const upd = () => { const A = edRead('tA'), At = mT(A), m = A.length, n = A[0].length, [ci, cj] = trCell[0] < m && trCell[1] < n ? trCell : [0, 0];
    $('#tPic').innerHTML = `<div class="actions" style="align-items:center">A = ${mx(A, {click:true, hl:(i, j) => i === ci && j === cj ? 1 : 0})} → A′ = ${mx(At, {hl:(i, j) => i === cj && j === ci ? 2 : 0})}</div>
      <p class="note">a<sub>${ci + 1}${cj + 1}</sub> = ${q(A[ci][cj])} moves to row ${cj + 1}, column ${ci + 1} of A′. Click any cell of A.</p>`;
    if (m !== n){ $('#tOut').innerHTML = steps([`A is ${m} × ${n}, so A′ is ${n} × ${m}`, 'Only a square matrix can be symmetric or skew-symmetric, or be split into P + Q', `(A′)′ = ${mx(mT(At))} = A ✓`]); return; }
    const sym = same(A, At), sk = same(A, mmap(At, x => -x)), r = T.split({A, part:'P'}), st = r.steps.slice(0, -1);
    $('#tOut').innerHTML = `<p><span class="badge ${sym || sk ? 'ok' : 'ghost'}">${sym ? 'A′ = A: symmetric' : sk ? 'A′ = −A: skew-symmetric' : 'neither symmetric nor skew-symmetric'}</span></p>` + steps(st.concat([`So A = P + Q with P = ${mx(mmap(mlin([[1, A], [1, At]]), x => cl(x / 2)))} and Q = ${mx(mmap(mlin([[1, A], [-1, At]]), x => cl(x / 2)))}`]));
  };
  wire('#trP', upd);
  $('#tPic').onclick = e => { const c = e.target.closest('[data-cell]'); if (c){ trCell = c.dataset.cell.split(',').map(Number); upd(); } };
  $$('[data-tr]').forEach(b => b.onclick = () => { edSet('tA', TR_PRE[+b.dataset.tr]); trCell = [0, 1]; upd(); });
};

/* ----- determinants ----- */
let dtCell = [0, 0];
const DT_PRE = [['Ex 19 A', [[3, 5], [-4, 6]]], ['Ex 21', [[2, 3, 0], [-3, 1, 7], [1, -2, 5]]], ['Text B (slip)', [[2, -1, -3], [-3, 0, 5], [1, -1, -2]]], ['Ex 23', [[2, -3, 5], [6, 0, 4], [1, 5, -7]]], ['Ex C Q1(iv)', [[-3, -1, 2], [5, 7, -8], [-2, -6, 6]]], ['Singular', [[4, -2], [6, -3]]]];
RD.det = () => `
 <section class="panel" id="dtP"><h2>Determinant, minors and cofactors</h2>
  <p class="big-idea"><b>2 × 2:</b> |a b; c d| = ad − bc. <b>3 × 3:</b> expand along ANY row or column: Σ (element × its cofactor), place signs <b>+ − +</b> / <b>− + −</b> / <b>+ − +</b>. Minor M<sub>ij</sub> = the determinant left after deleting row i and column j; cofactor A<sub>ij</sub> = (−1)<sup>i+j</sup> M<sub>ij</sub>. Pick the line with most zeros.</p>
  <div class="edrow">${ed('dA', [[2, 3, 0], [-3, 1, 7], [1, -2, 5]], {label:'A', sq:true})}
   <div class="ctrl" style="flex-direction:column;align-items:flex-start"><label>expand along <select id="dLine"><option value="auto">best line (most zeros)</option>${['R', 'C'].flatMap(t => [0, 1, 2].map(k => `<option value="${t}${k}">${t}${k + 1}</option>`)).join('')}</select></label><label>scale: k ${nIn('dK', 2, 70)}</label></div></div>
  <div class="actions"><span class="lbl">Book:</span>${DT_PRE.map((p, k) => `<button class="btn small" data-dt="${k}">${p[0]}</button>`).join('')}</div>
  <div id="dOut"></div>
  <h3>Minor and cofactor of one element <span class="note">(click a cell)</span></h3><div id="dCof" class="outw"></div>
  <p class="trap"><b>Traps:</b> the place sign of a<sub>12</sub>, a<sub>21</sub>, a<sub>23</sub>, a<sub>32</sub> is −; |kA| = kⁿ|A| (not k|A|); |A + B| ≠ |A| + |B| in general, but |AB| = |A||B| always.</p></section>`;
AD.det = () => {
  const upd = () => { const A = edRead('dA'), n = A.length, lv = $('#dLine').value, line = n === 3 && lv !== 'auto' ? [lv[0], +lv[1]] : undefined, w = detWork(A, line), k = val('dK', 2), [ci, cj] = dtCell[0] < n && dtCell[1] < n ? dtCell : [0, 0];
    $('#dOut').innerHTML = steps(w.lines.concat([`<span class="badge ${w.v === 0 ? 'warn' : 'ok'}">${w.v === 0 ? '|A| = 0: singular — no inverse' : '|A| ≠ 0: non-singular — A⁻¹ exists'}</span>`, `Scaling: |${q(k)}A| = (${q(k)})<sup>${n}</sup> × ${pr(w.v)} = <b>${q(cl(k ** n * w.v))}</b> (check by direct expansion: ${q(mdet(mmap(A, x => k * x)))})`]), false);
    const Mi = mminor(A, ci, cj), mv = mdet(Mi), s = (ci + cj) % 2 ? -1 : 1;
    $('#dCof').innerHTML = `<div class="actions" style="align-items:center">${mx(A, {det:true, click:true, hl:(i, j) => i === ci && j === cj ? 2 : (i === ci || j === cj ? 1 : 0)})} <span>delete row ${ci + 1}, column ${cj + 1} →</span> ${dt(Mi)}</div>
      <p class="tip">M<sub>${ci + 1}${cj + 1}</sub> = ${Mi.length === 1 ? q(mv) : m2(Mi) + ' = ' + q(mv)}; A<sub>${ci + 1}${cj + 1}</sub> = (−1)<sup>${ci + 1}+${cj + 1}</sup> × ${pr(mv)} = <b>${q(cl(s * mv))}</b></p>
      <div class="lbl">All cofactors</div>${mx(mcof(A), {hl:(i, j) => i === ci && j === cj ? 2 : 0})}`; };
  wire('#dtP', upd);
  $('#dCof').onclick = e => { const c = e.target.closest('[data-cell]'); if (c){ dtCell = c.dataset.cell.split(',').map(Number); upd(); } };
  $$('[data-dt]').forEach(b => b.onclick = () => { edSet('dA', DT_PRE[+b.dataset.dt][1]); dtCell = [0, 0]; upd(); });
};

/* ----- adjoint and inverse ----- */
const INV_PRE = [['Text 2 × 2', [[2, 1], [-3, 5]]], ['Ex 36 (slip)', [[2, 3, 10], [4, -6, 5], [6, 9, -20]]], ['Ex 35 singular', [[10, -2], [-5, 1]]], ['Ex D Q1(iii)', [[1, -1, 1], [2, 1, -3], [1, 1, 1]]], ['Ex C Q7(iii)', [[1, -1, 0], [2, 3, 4], [0, 1, 2]]], ['Ex 33', [[1, 0], [-3, 5]]]];
RD.inv = () => `
 <section class="panel" id="ivP"><h2>adj A and A⁻¹</h2>
  <p class="big-idea"><b>Recipe:</b> (1) |A| — stop if it is 0; (2) every cofactor A<sub>ij</sub>; (3) adj A = transpose of the cofactor matrix; (4) A⁻¹ = (1/|A|) adj A; (5) check A·A⁻¹ = I. For 2 × 2: swap a and d, change the signs of b and c, divide by ad − bc.</p>
  <div class="edrow">${ed('iA', [[1, -1, 1], [2, 1, -3], [1, 1, 1]], {label:'A', sq:true})}
   <div class="ctrl" style="flex-direction:column;align-items:flex-start"><label>method <select id="iM"><option value="adj">adjoint (cofactors)</option><option value="row">row operations (extra)</option></select></label></div></div>
  <div class="actions"><span class="lbl">Book:</span>${INV_PRE.map((p, k) => `<button class="btn small" data-iv="${k}">${p[0]}</button>`).join('')}</div>
  <div id="iOut"></div>
  <h3>Properties to remember</h3><div id="iProp" class="outw"></div>
  <p class="trap"><b>Traps:</b> forgetting to TRANSPOSE the cofactor matrix; one sign slip in a cofactor ruins every entry — always do the check A·A⁻¹ = I; (AB)⁻¹ = B⁻¹A⁻¹ (order reverses).</p></section>`;
AD.inv = () => {
  const upd = () => { const A = edRead('iA'), d = mdet(A), r = $('#iM').value === 'row' ? T.rinv({A}) : T.inv({A});
    $('#iOut').innerHTML = ($('#iM').value === 'row' ? `<p class="note">Elementary row operations are in the book only ${NOT}; the exam uses the adjoint method.</p>` : '') + steps(r.steps);
    $('#iProp').innerHTML = d === 0 ? '<p class="note">A is singular: none of the inverse properties apply.</p>' : table(['Property', 'Here'], [
      ['A(adj A) = (adj A)A = |A| I', `${mx(mmul(A, madj(A)))} = ${q(d)} I`], ['|adj A| = |A|<sup>n−1</sup>', `${q(mdet(madj(A)))} = (${q(d)})<sup>${A.length - 1}</sup>`],
      ['|A⁻¹| = 1/|A|', `${q(mdet(minv(A)))} = 1/${pr(d)}`], ['(A⁻¹)⁻¹ = A', mx(minv(minv(A)))], ['(A′)⁻¹ = (A⁻¹)′', mx(minv(mT(A)))]], {firstTxt:true}); };
  wire('#ivP', upd);
  $$('[data-iv]').forEach(b => b.onclick = () => { edSet('iA', INV_PRE[+b.dataset.iv][1]); upd(); });
};

/* ----- solving systems ----- */
const SV_PRE = [['Ex 37', [[1, -1], [2, 3]], [5, -1]], ['Ex 39', [[1, 1, 1], [2, 1, 0], [1, 1, -4]], [10, 13, 0]], ['Ex 46 bags', [[2, 3, 4], [3, 4, 2], [4, 2, 3]], [25, 22, 20]], ['Ex 47 awards', [[1, 1, 1], [1, 0, 3], [1, -2, 1]], [6000, 11000, 0]], ['Ex 42 (Δ = 0)', [[2, -3], [-4, 6]], [5, -10]], ['Ex 43 (Δ = 0)', [[1, -2, 3], [2, 1, -1], [3, -1, 2]], [1, 3, -2]], ['Ex D Q4(v)', [[-2, 1], [4, -2]], [3, 5]]];
RD.solve = () => `
 <section class="panel" id="svP"><h2>Solve AX = B: matrix method and Cramer's rule</h2>
  <p class="big-idea"><b>Matrix method:</b> write AX = B; if |A| ≠ 0, X = A⁻¹B = (1/|A|)(adj A)B. <b>Cramer:</b> Δ = |A|, Δ<sub>x</sub> = |A| with the x-column replaced by B, etc.; x = Δ<sub>x</sub>/Δ. <b>If Δ = 0:</b> some Δ<sub>x</sub>, Δ<sub>y</sub>, Δ<sub>z</sub> ≠ 0 ⇒ no solution; all of them 0 ⇒ (here) infinitely many.</p>
  <div class="ctrl"><label>variables <select id="sN"><option>2</option><option selected>3</option></select></label><label>method <select id="sM"><option value="inv">matrix method X = A⁻¹B</option><option value="cr">Cramer's rule</option><option value="row">row reduction (extra)</option></select></label></div>
  <div class="edrow">${ed('sA', [[1, 1, 1], [2, 1, 0], [1, 1, -4]], {label:'coefficients A', fixed:true})}${ed('sB', [[10], [13], [0]], {label:'constants B', fixed:true})}<div id="sEq" class="note" style="align-self:center"></div></div>
  <div class="actions"><span class="lbl">Book:</span>${SV_PRE.map((p, k) => `<button class="btn small" data-sv="${k}">${p[0]}</button>`).join('')}</div>
  <div id="sOut"></div>
  <p class="trap"><b>Traps:</b> X = A⁻¹B, never BA⁻¹; write every equation in the same variable order and put 0 for a missing variable (2x + y = 13 is 2x + y + 0z); Δ = 0 is not automatically "no solution" — look at Δ<sub>x</sub>, Δ<sub>y</sub>, Δ<sub>z</sub>.</p></section>`;
AD.solve = () => {
  const upd = () => { const A = edRead('sA'), b = edRead('sB').map(r => r[0]), n = A.length, vars = VARS.slice(0, n), m = $('#sM').value;
    $('#sEq').innerHTML = A.map((r, i) => eqStr(r, b[i], vars)).join('<br>');
    const r = m === 'cr' ? T.cramer({A, b, vars}) : m === 'row' ? T.rowred({A, b, vars}) : T.sinv({A, b, vars}), sing = Math.abs(mdet(A)) < 1e-12;
    $('#sOut').innerHTML = `<p><span class="badge ${r.tgt === 'none' ? 'warn' : 'ok'}">${sing ? (r.tgt === 'none' ? 'Δ = 0: no solution' : 'Δ = 0: infinitely many solutions') : 'Δ ≠ 0: unique solution'}</span>${sing && m !== 'cr' ? ' <span class="note">|A| = 0, so A⁻¹ does not exist — the working below switches to Cramer\'s test.</span>' : ''}${m === 'row' ? ` <span class="note">Row reduction is in the book only ${NOT}.</span>` : ''}</p>` + steps(r.steps); };
  wire('#svP', upd);
  $('#sN').onchange = () => { const n = +$('#sN').value; edSize('sA', n, n); edSize('sB', n, 1); upd(); };
  $$('[data-sv]').forEach(b => b.onclick = () => { const [, A, B] = SV_PRE[+b.dataset.sv]; $('#sN').value = String(A.length); edSet('sA', A); edSet('sB', col(B)); upd(); });
};

/* ----- book extras ----- */
const PROP_OPS = [['R1 ↔ R2', 'swap two rows', A => [A[1], A[0], A[2]], d => -d, 'Swapping two rows (or columns) changes the SIGN'], ['R1 → 3R1', 'multiply a row by 3', A => [A[0].map(x => 3 * x), A[1], A[2]], d => 3 * d, 'Multiplying ONE row by k multiplies Δ by k'],
  ['R1 → R1 + 2R2', 'add a multiple of another row', A => [A[0].map((x, j) => x + 2 * A[1][j]), A[1], A[2]], d => d, 'Adding a multiple of another row leaves Δ unchanged'], ['A′', 'transpose', A => mT(A), d => d, 'Rows ↔ columns: Δ unchanged'],
  ['R3 → R1', 'copy R1 into R3', A => [A[0], A[1], A[0].slice()], () => 0, 'Two identical rows: Δ = 0'], ['2A', 'multiply the whole matrix by 2', A => mmap(A, x => 2 * x), d => 8 * d, '|kA| = k³|A| for 3 × 3']];
RD.extra = () => `
 <section class="panel" id="arP"><h2>Area of a triangle and collinear points ${NOT}</h2>
  <p class="note">Area = ½ |Δ| with Δ = |x₁ y₁ 1; x₂ y₂ 1; x₃ y₃ 1|. Δ = 0 ⇔ the three points are collinear.</p>
  <div class="ctrl">${[0, 1, 2].map(i => `<label>${'ABC'[i]} (${nIn('ax' + i, [5, 2, -2][i], 64)}, ${nIn('ay' + i, [4, -6, 4][i], 64)})</label>`).join('')}</div><div id="arOut"></div></section>
 <section class="panel" id="ppP"><h2>Properties of determinants ${NOT}</h2>
  <div class="edrow">${ed('pA', [[1, 3, 5], [-2, -4, -2], [4, 2, 4]], {label:'A', fixed:true})}<div class="ctrl" style="flex-direction:column;align-items:flex-start"><label>operation <select id="pOp" style="max-width:min(330px,72vw)">${PROP_OPS.map((o, k) => `<option value="${k}">${o[0]}</option>`).join('')}</select></label></div></div>
  <div id="ppOut" class="outw"></div></section>
 <section class="panel" id="leP"><h2>Leontief input–output model ${NOT}</h2>
  <p class="note">a<sub>ij</sub> = (what sector j takes from sector i) ÷ (total output of sector j). Viable (Hawkins–Simon) ⇔ |I − A| > 0 and the diagonal of I − A is positive. Output for demand D: X = (I − A)⁻¹D.</p>
  <div class="ctrl"><span class="lbl">Sector 1 supplies</span><label>to S1 ${nIn('l11', 20, 64)}</label><label>to S2 ${nIn('l12', 25, 64)}</label><label>total output ${nIn('lX1', 50, 70)}</label></div>
  <div class="ctrl"><span class="lbl">Sector 2 supplies</span><label>to S1 ${nIn('l21', 10, 64)}</label><label>to S2 ${nIn('l22', 25, 64)}</label><label>total output ${nIn('lX2', 40, 70)}</label></div>
  <div class="ctrl"><span class="lbl">New final demand</span><label>D₁ ${nIn('lD1', 100, 70)}</label><label>D₂ ${nIn('lD2', 80, 70)}</label></div>
  <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-le="20,25,50,10,25,40,100,80">Ex 48 (slip)</button><button class="btn small" data-le="20,15,60,12,30,45,70,50">Text 2.9.1 (slip)</button><button class="btn small" data-le="20,10,40,30,20,60,80,120">Ex E Q2 (key slip)</button><button class="btn small" data-le="12,20,40,15,20,30,8,8">Ex E Q3</button></div>
  <div id="leOut"></div></section>`;
AD.extra = () => {
  const ar = () => { const P = [0, 1, 2].map(i => [val('ax' + i), val('ay' + i)]), r = T.area({P}), D = mdet(P.map(p => [p[0], p[1], 1]));
    $('#arOut').innerHTML = steps(r.steps.slice(0, -1).concat([D === 0 ? '<b>Δ = 0: the points are collinear (no triangle)</b>' : r.steps[r.steps.length - 1]])); };
  $('#arP').oninput = ar; ar();
  const pp = () => { const A = edRead('pA'), o = PROP_OPS[+$('#pOp').value], B = o[2](A), d = mdet(A), d2 = mdet(B);
    $('#ppOut').innerHTML = `<div class="actions" style="align-items:center">${dt(A)} = ${q(d)} <span>→ ${o[0]} (${o[1]}) →</span> ${dt(B)} = ${q(d2)}</div><p class="tip"><b>${o[4]}.</b> Rule predicts ${q(cl(o[3](d)))}; direct expansion gives ${q(d2)} ${Math.abs(o[3](d) - d2) < 1e-9 ? '✓' : '✗'}</p><p class="note">The book's property (iv) example (this default matrix) is 48, not 42 as printed.</p>`; };
  wire('#ppP', pp);
  const le = () => { const g = id => val(id), r = T.leo({t:[[g('l11'), g('l12'), g('lX1')], [g('l21'), g('l22'), g('lX2')]], D:[g('lD1'), g('lD2')], names:['S1', 'S2']});
    $('#leOut').innerHTML = g('lX1') > 0 && g('lX2') > 0 ? steps(r.steps) : '<p class="trap">Total outputs must be positive.</p>'; };
  $('#leP').oninput = le; le();
  $$('[data-le]').forEach(b => b.onclick = () => { const v = b.dataset.le.split(','); ['l11', 'l12', 'lX1', 'l21', 'l22', 'lX2', 'lD1', 'lD2'].forEach((id, k) => { $('#' + id).value = v[k]; }); le(); });
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which method? Recognise the question type</h2>
  <p class="lede">Half the marks are in spotting the right tool. Pick one for each situation.</p><div id="wq"></div></section>`;
AD.which = () => { WO = shuffle(WITEMS.map((_, k) => k)); WI = 0; WS = {right:0, done:0, streak:0}; wRender(); };
function wRender(){
  const box = $('#wq'); if (!box) return;
  if (WI >= WO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${WS.right}/${WS.done}.</b></div><div class="actions"><button class="btn primary" id="wAgain">Play again</button></div>`; $('#wAgain').onclick = () => AD.which(); return; }
  const [qq] = WITEMS[WO[WI]];
  box.innerHTML = `<div class="actions"><span class="badge">${WI + 1} / ${WITEMS.length}</span><span class="badge ok">Correct: ${WS.right}</span><span class="badge big">Streak: ${WS.streak}</span></div><p style="font-size:18px">${qq}</p><div class="actions">${WOPTS.map((o, k) => `<button class="btn wo" data-k="${k}">${o}</button>`).join('')}</div><div id="wWhy"></div>`;
  $$('.wo', box).forEach(b => b.onclick = () => { if ($('#wWhy').innerHTML) return; const [, a, why] = WITEMS[WO[WI]], k = +b.dataset.k; WS.done++;
    if (k === a){ WS.right++; WS.streak++; b.classList.add('sel'); } else { WS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.wo[data-k="${a}"]`, box).classList.add('sel'); }
    $('#wWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's "${WOPTS[a]}".`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="wNext">Next</button></div>`;
    $('#wNext').onclick = () => { WI++; wRender(); }; });
}

let EXF = 'all';
RD.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX.length} questions: every worked example and every exercise question of the book's Chapter 2. Topics marked "(extra)" are in the book but not in the 2026-27 exam. Matrices: type row by row, <code>1 2; 3 4</code>.</p>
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
    ['Order', 'm rows × n columns ⇒ m × n, mn elements · a<sub>ij</sub> = row i, column j · N elements ⇒ one order per factor pair of N'],
    ['Types', 'row (1 × n) · column (m × 1) · square (m = n) · diagonal · scalar (kI) · identity I · zero O · equal: same order and same elements'],
    ['Algebra', 'A ± B, kA: same order, element by element · A + B = B + A · (A + B) + C = A + (B + C) · k(A + B) = kA + kB'],
    ['Product', '(m × n)(n × p) = m × p · (AB)<sub>ij</sub> = row i of A · column j of B · AB ≠ BA in general · (AB)C = A(BC) · A(B + C) = AB + AC · AI = IA = A · AB = O does not force A = O or B = O'],
    ['Transpose', '(A′)′ = A · (A + B)′ = A′ + B′ · (kA)′ = kA′ · (AB)′ = B′A′'],
    ['Symmetric', 'A′ = A (symmetric) · A′ = −A (skew-symmetric, diagonal 0) · A = ½(A + A′) + ½(A − A′)'],
    ['Determinant', '|a b; c d| = ad − bc · 3 × 3: Σ a<sub>ij</sub>A<sub>ij</sub> along any row or column · signs + − + · singular ⇔ |A| = 0'],
    ['Minor / cofactor', 'M<sub>ij</sub> = delete row i and column j · A<sub>ij</sub> = (−1)<sup>i+j</sup> M<sub>ij</sub> · a row × another row\'s cofactors = 0'],
    ['Det rules', '|AB| = |A||B| · |A′| = |A| · |kA| = kⁿ|A| · |adj A| = |A|<sup>n−1</sup> · |A⁻¹| = 1/|A|'],
    ['Inverse', 'adj A = (cofactor matrix)′ · A(adj A) = (adj A)A = |A| I · A⁻¹ = (1/|A|) adj A if |A| ≠ 0 · 2 × 2: (1/(ad − bc))[d −b; −c a] · (AB)⁻¹ = B⁻¹A⁻¹ · (A′)⁻¹ = (A⁻¹)′'],
    ['Matrix method', 'AX = B, |A| ≠ 0 ⇒ X = A⁻¹B (unique solution)'],
    ['Cramer\'s rule', 'x = Δ<sub>x</sub>/Δ, y = Δ<sub>y</sub>/Δ, z = Δ<sub>z</sub>/Δ · Δ ≠ 0: unique · Δ = 0 and some Δ<sub>i</sub> ≠ 0: no solution · Δ = 0 and all Δ<sub>i</sub> = 0: infinitely many (or none — check)'],
    ['Extras (not examined)', 'area = ½|x₁ y₁ 1; x₂ y₂ 1; x₃ y₃ 1|, collinear ⇔ 0 · row swap: −Δ; row × k: kΔ; R<sub>i</sub> + kR<sub>j</sub>: Δ unchanged; equal/proportional rows: 0 · [A | I] → [I | A⁻¹] · Leontief: a<sub>ij</sub> = x<sub>ij</sub>/X<sub>j</sub>, |I − A| > 0, X = (I − A)⁻¹D']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Multiplying element by element instead of row × column (A² is not "square each entry"); writing AB when only BA is defined.</li><li>Adding matrices of different orders; forgetting that a scalar multiplies EVERY element.</li>
  <li>Cofactor signs (− at positions 12, 21, 23, 32); forgetting to transpose the cofactor matrix to get adj A; |kA| written as k|A|.</li><li>Not checking |A| ≠ 0 before writing A⁻¹; X = BA⁻¹ instead of A⁻¹B; missing variables not entered as 0.</li>
  <li>Calling every Δ = 0 system "no solution" without looking at Δ<sub>x</sub>, Δ<sub>y</sub>, Δ<sub>z</sub>; skipping the final check A·A⁻¹ = I or substituting back.</li>
  <li>Book slips: Ex 11 prints 0 for entry (3, 3) (it is 1); the cofactor text cites "Example 17, A₁₂ = (−1)(−4)" for Example 18's M₁₂ = −1; the text matrix B = [2 −1 −3; −3 0 5; 1 −1 −2] has det 2, not 0 ("singular" is wrong); the condition for a unique solution should read a₁b₂ − a₂b₁ ≠ 0; Ex 15 is headed P′P but multiplies P·P′ (both = I); property (iv) example is 48 (book 42); property (vi) and Ex 28 name C₁/C₂ and C₂/C₃ where the proportional columns are C₁ and C₃; Ex 32 divides columns but writes R₁ → R₁/a; Ex 34/36 print 1/120 for 11/120 in A⁻¹ and Ex 34 ends "I = AB" (should be I = BA); Ex 38 heading says x, y and z for two unknowns; Ex 45 labels R₃ → R₃ + 3R₂ as "R₂ → R₃ + 3R₂"; Leontief text gives 31950/135 (output is 2130/7); Ex 48 multiplies by 1/10 instead of 10 (outputs 875 and 680, not 70/8 and 34/5); Exercise B Q7 key: 2A − 3B column 1 is −4, 16, −6 (key −5, −8) and its labels i–v do not match the four parts; Exercise C Q5 (ii) and (iii) are the same; Exercise C Q7(iii) key has −2 for −4; Exercise D Q3(e)/Q4(vii) key (1, 2, 3) fits only if the first equation equals 11 — as printed, x = 1, y = 22, z = 13; Exercise E Q1 key |I − A| = 109/200 (it is 113/200); Exercise E Q2 key calls a viable system not viable (|I − A| = 5/24, X = (352, 576)); Exercise E Q4 key's adj(I − A) is wrong (X = (600/19, 1044/19)).</li></ul></section>`;

/* ==================== XII02 UPGRADE (2026-12-06): on every concept tab an animation you can play or scrub, a dropdown of
   worked examples (book · commerce · exam · new) that loads into the animation and the widget above, and "Commerce in action" cards.
   Items are built by the SAME templates as the Worked examples tab (T.*), so every number is computed once. ==================== */
const useg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ulerp = (a, b, s) => a + (b - a) * s;
const uMxTxt = s => String(s).replace(/<span class="mxw"><span class="mx( dt)?" style="grid-template-columns:repeat\((\d+),auto\)">((?:<span[^>]*>[^<]*<\/span>)*)<\/span><\/span>/g, (_, d, n, body) => {
  const c = [...body.matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map(m => m[1]), r = []; for (let i = 0; i < c.length; i += +n) r.push(c.slice(i, i + +n).join(' ')); return (d ? '|' : '[') + r.join('; ') + (d ? '|' : ']'); });
const uStrip = s => uMxTxt(s).replace(/<[a-zA-Z\/][^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const uShort = (s, n = 58) => { s = uStrip(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const uTxt = (x, y, s, st = '', anc = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anc}" style="font:600 12px var(--f-mono);fill:var(--ink);${st}">${s}</text>`;
const uSvg = (w, h, g, aria) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${aria}" style="display:block;margin:0 auto;max-width:min(100%, ${Math.round(w * 1.3)}px);height:auto">${g}</svg>`;
const uLines = arr => `<ol class="steps">${arr.filter(Boolean).map(s => `<li>${s}</li>`).join('')}</ol>`;
function uIt(e, tag){ const b = buildEx(Object.assign({}, e));
  return {t:e.t || `${e.src} · ${uShort(e.q, 44)}`, tag, q:e.q, steps:b.steps, ans:b.ans, tgt:b.tgt, ansText:b.ansText, tpl:(e.tpl || {}).name, p:e.p, id:e.id, biz:e.biz, proof:!!b.proof}; }
const vOut = (k, left, side, res) => { $('#sv-' + k).innerHTML = `<div class="outw">${left}</div>`; $('#sp-' + k).innerHTML = side; $('#sc-' + k).dataset.res = JSON.stringify(res || {}); };
const vRow = (...h) => `<div class="actions" style="align-items:center;flex-wrap:wrap">${h.join(' ')}</div>`;

/* ---------- scene A: fill the answer matrix cell by cell (sum, scalar, product, power, transpose, split, adjoint, inverse, build) ---------- */
function vCells(sc, t, k){ const R = sc.R, m = R.length, n = R[0].length, N = m * n, cur = Math.max(0, Math.min(N - 1, Math.floor(t * N - 1e-9))), s = t <= 0 ? 0 : t * N - cur;
  const shown = x => t >= 1 || x < cur || (x === cur && s >= 0.45), ci = Math.floor(cur / n), cj = cur % n, live = t > 0 && t < 1;
  const Rd = R.map((r, i) => r.map((x, j) => shown(i * n + j) ? x : '·'));
  const left = vRow(sc.parts ? sc.parts(live ? ci : -1, live ? cj : -1) : '', sc.parts ? (sc.arrow ? `→ <b>${sc.lab}</b> =` : '=') : `<b>${sc.lab}</b> =`, mx(Rd, {hl:(i, j) => live && i === ci && j === cj ? 2 : 0}));
  vOut(k, left, uLines([sc.head, live ? `Entry (${ci + 1}, ${cj + 1}): ${sc.txt(ci, cj)}` : t <= 0 ? 'Press Play: the answer is filled in one entry at a time.' : '',
    t >= 1 ? `All ${N} entries done: <b>${sc.lab} = </b>${mx(R)}` : '', t >= 1 && sc.end ? sc.end : '']), {R});
}
/* ---------- scene B: a determinant, expanded term by term (or a minor) ---------- */
function vDet(sc, t, k){ const A = sc.A, n = A.length, v = mdet(A);
  if (n === 1){ vOut(k, vRow(mx(A, {det:true})), uLines(['A 1 × 1 determinant is the element itself', t >= 1 ? `<b>|A| = ${q(v)}</b>` : '']), {v}); return; }
  if (sc.kind === 'minor'){ const {i, j} = sc, Mi = mminor(A, i, j), mv = mdet(Mi), sg = (i + j) % 2 ? -1 : 1, s1 = t >= 0.35, s2 = t >= 0.7, val2 = sc.cof ? cl(sg * mv) : mv;
    vOut(k, vRow(mx(A, {det:true, hl:(r, c) => r === i && c === j ? 2 : s1 && (r === i || c === j) ? 1 : 0}), s1 ? `→ ${dt(Mi)}` : ''),
      uLines([`Element a<sub>${i + 1}${j + 1}</sub> = ${q(A[i][j])}`, s1 ? `Delete row ${i + 1} and column ${j + 1}: what is left is the minor` : '', s2 ? `M<sub>${i + 1}${j + 1}</sub> = ${Mi.length === 1 ? q(mv) : m2(Mi) + ' = ' + q(mv)}` : '',
        t >= 1 ? `<b>${sc.cof ? `A<sub>${i + 1}${j + 1}</sub> = (−1)<sup>${i + j + 2}</sup> × ${pr(mv)} = ${q(val2)}` : `M<sub>${i + 1}${j + 1}</sub> = ${q(mv)}`}</b>` : '']), {v:val2}); return; }
  if (n === 2){ const s1 = t > 0, s2 = t >= 0.45, a = cl(A[0][0] * A[1][1]), b = cl(A[0][1] * A[1][0]);
    vOut(k, vRow(mx(A, {det:true, hl:(i, j) => (s2 && t < 1 && i !== j) ? 1 : (s1 && t < 0.45 && i === j) ? 2 : 0})),
      uLines([`|A| = ad − bc for ${dt(A)}`, s1 ? `Down the main diagonal: (${q(A[0][0])})(${q(A[1][1])}) = ${q(a)}` : '', s2 ? `Up the other diagonal: (${q(A[0][1])})(${q(A[1][0])}) = ${q(b)}` : '', t >= 1 ? `<b>|A| = ${q(a)} − ${pr(b)} = ${q(v)}</b>${v === 0 ? ' — singular' : ''}` : '']), {v}); return; }
  let line = sc.line, z = -1; const auto = !line; if (!line) for (let r = 0; r < 3; r++){ const zr = A[r].filter(x => x === 0).length, zc = A.filter(w => w[r] === 0).length; if (zr > z){ z = zr; line = ['R', r]; } if (zc > z){ z = zc; line = ['C', r]; } }
  const cells = [0, 1, 2].map(x => line[0] === 'R' ? [line[1], x] : [x, line[1]]), cur = Math.max(0, Math.min(2, Math.floor(t * 3 - 1e-9))), live = t > 0 && t < 1;
  const terms = cells.map(([i, j]) => { const sg = (i + j) % 2 ? -1 : 1, Mi = mminor(A, i, j), mv = mdet(Mi); return {i, j, sg, Mi, mv, val:cl(sg * A[i][j] * mv)}; });
  const done = terms.filter((_, x) => t >= 1 || x < cur || (x === cur && t * 3 - cur >= 0.5)), tm = terms[cur], run = done.reduce((s, x) => s + x.val, 0);
  vOut(k, vRow(mx(A, {det:true, hl:(i, j) => live && i === tm.i && j === tm.j ? 2 : live && (i === tm.i || j === tm.j) ? 1 : 0}), live ? `${tm.sg > 0 ? '+' : '−'} ${pr(A[tm.i][tm.j])} × ${dt(tm.Mi)}` : ''),
    uLines([`Expand along ${line[0]}${line[1] + 1} ${auto ? '(it has the most zeros)' : '(as the question asks)'}: place signs ${terms.map(x => x.sg > 0 ? '+' : '−').join(' ')}`,
      ...done.map(x => `${x.sg > 0 ? '+' : '−'}${pr(A[x.i][x.j])} × [${m2(x.Mi)}] = ${x.sg > 0 ? '+' : '−'}${pr(A[x.i][x.j])} × ${pr(x.mv)} = ${q(x.val)}`),
      done.length ? `Running total: ${q(cl(run))}` : '', t >= 1 ? `<b>|${sc.nm || 'A'}| = ${terms.map((x, u) => sgn(x.val, !u)).join('')} = ${q(v)}</b>${v === 0 ? ' — singular, no inverse' : ''}` : '']), {v});
}
/* ---------- scene C: two lines meeting (2 × 2 systems), a triangle (area / collinear) ---------- */
function vPlane(sc, t, k){ const W = 340, H = 260;
  let pts = [], lines = [];
  if (sc.kind === 'sys'){ const [[a1, b1], [a2, b2]] = sc.A, [c1, c2] = sc.b, D = a1 * b2 - a2 * b1, X = D ? [(c1 * b2 - c2 * b1) / D, (a1 * c2 - a2 * c1) / D] : null;
    lines = [[a1, b1, c1], [a2, b2, c2]]; const ctr = X || [0, 0], sp = Math.max(4, Math.abs(ctr[0]), Math.abs(ctr[1])) * 1.3;
    const x0 = ctr[0] - sp, x1 = ctr[0] + sp, y0 = ctr[1] - sp * H / W, y1 = ctr[1] + sp * H / W, PX = x => 20 + (x - x0) / (x1 - x0) * (W - 40), PY = y => H - 20 - (y - y0) / (y1 - y0) * (H - 40);
    let g = `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" style="fill:var(--paper);stroke:var(--line)"/>`;
    if (x0 < 0 && x1 > 0) g += `<line x1="${PX(0)}" y1="20" x2="${PX(0)}" y2="${H - 20}" style="stroke:var(--muted)"/>`; if (y0 < 0 && y1 > 0) g += `<line x1="20" y1="${PY(0)}" x2="${W - 20}" y2="${PY(0)}" style="stroke:var(--muted)"/>`;
    lines.forEach(([a, b, c], u) => { const s = useg(t, u * 0.4, u * 0.4 + 0.4); if (s <= 0) return; let p, r;
      if (Math.abs(b) > 1e-12){ p = [x0, (c - a * x0) / b]; r = [x1, (c - a * x1) / b]; } else { p = [c / a, y0]; r = [c / a, y1]; }
      const e = [ulerp(p[0], r[0], s), ulerp(p[1], r[1], s)]; g += `<line x1="${PX(p[0])}" y1="${PY(p[1])}" x2="${PX(e[0])}" y2="${PY(e[1])}" style="stroke:var(--a${u + 1});stroke-width:${u ? 2.5 : 4};${u ? 'stroke-dasharray:7 4' : 'opacity:.75'}"/>`; });
    if (X && t >= 0.85) g += `<circle cx="${PX(X[0])}" cy="${PY(X[1])}" r="6" style="fill:var(--accent)"/>${uTxt(PX(X[0]) + 8, PY(X[1]) - 8, `(${q(X[0])}, ${q(X[1])})`, 'fill:var(--accent);paint-order:stroke;stroke:var(--paper);stroke-width:4px', PX(X[0]) > W - 110 ? 'end' : 'start')}`;
    const v = sc.vars || ['x', 'y'], cons = !X && rank(sc.A) === rank(sc.A.map((r, i) => r.concat([sc.b[i]])));
    $('#sv-' + k).innerHTML = uSvg(W, H, g, 'two lines and where they meet');
    $('#sp-' + k).innerHTML = uLines([`Each equation is a straight line; a solution is a point on BOTH lines`, `Line 1 (solid): ${eqStr([a1, b1], c1, v)}`, t >= 0.4 ? `Line 2 (dashed): ${eqStr([a2, b2], c2, v)}` : '', t >= 0.85 ? `Δ = ${q(D)}` : '',
      t >= 1 ? (X ? `<b>They cross once: ${v[0]} = ${q(X[0])}, ${v[1]} = ${q(X[1])}</b> (Δ ≠ 0, unique solution)` : cons ? '<b>The lines are the same line: infinitely many solutions</b> (Δ = 0)' : '<b>The lines are parallel: no solution</b> (Δ = 0, inconsistent)') : '']);
    $('#sc-' + k).dataset.res = JSON.stringify(X ? {X} : {}); return; }
  // triangle: area or collinear k
  let P = sc.P.map(p => p.slice()), kk = null, kv = null;
  if (sc.kind === 'colk'){ const f = x => mdet(P.map(p => [p[0] === 'k' ? x : p[0], p[1] === 'k' ? x : p[1], 1])), c0 = f(0), c1 = f(1) - c0; kk = -c0 / c1;
    const start = kk + (Math.abs(kk) > 3 ? kk * 0.6 : 4); kv = ulerp(start, kk, useg(t, 0.2, 1)); P = P.map(p => [p[0] === 'k' ? kv : p[0], p[1] === 'k' ? kv : p[1]]); }
  const xs = P.map(p => p[0]).concat(sc.kind === 'colk' ? sc.P.map(p => p[0] === 'k' ? kk : p[0]) : []), ys = P.map(p => p[1]).concat(sc.kind === 'colk' ? sc.P.map(p => p[1] === 'k' ? kk : p[1]) : []);
  const x0 = Math.min(0, ...xs) - 1, x1 = Math.max(0, ...xs) + 1, y0 = Math.min(0, ...ys) - 1, y1 = Math.max(0, ...ys) + 1, S = Math.min((W - 40) / (x1 - x0), (H - 40) / (y1 - y0)), PX = x => 20 + (x - x0) * S, PY = y => H - 20 - (y - y0) * S;
  let g = `<line x1="${PX(x0)}" y1="${PY(0)}" x2="${PX(x1)}" y2="${PY(0)}" style="stroke:var(--muted)"/><line x1="${PX(0)}" y1="${PY(y0)}" x2="${PX(0)}" y2="${PY(y1)}" style="stroke:var(--muted)"/>`;
  const Dv = mdet(P.map(p => [p[0], p[1], 1])), ar = Math.abs(Dv) / 2, s = sc.kind === 'area' ? useg(t, 0, 0.6) : 1;
  if (sc.kind === 'area' && t >= 0.6) g += `<polygon points="${P.map(p => `${PX(p[0])},${PY(p[1])}`).join(' ')}" style="fill:color-mix(in srgb,var(--a2) 30%,transparent)"/>`;
  [[0, 1], [1, 2], [2, 0]].forEach(([a, b], u) => { const ss = useg(s, u / 3, (u + 1) / 3); if (ss <= 0) return; g += `<line x1="${PX(P[a][0])}" y1="${PY(P[a][1])}" x2="${PX(ulerp(P[a][0], P[b][0], ss))}" y2="${PY(ulerp(P[a][1], P[b][1], ss))}" style="stroke:var(--a1);stroke-width:2.5"/>`; });
  if (sc.kind === 'colk'){ const fx = sc.P.filter(p => !p.includes('k')); if (fx.length === 2){ const [a0, b0] = fx, ex = (s0, u) => [a0[0] + (b0[0] - a0[0]) * u, a0[1] + (b0[1] - a0[1]) * u], e1 = ex(0, -3), e2 = ex(0, 4);
    g += `<line x1="${PX(e1[0])}" y1="${PY(e1[1])}" x2="${PX(e2[0])}" y2="${PY(e2[1])}" style="stroke:var(--muted);stroke-dasharray:5 4"/>`; } }
  P.forEach((p, u) => g += `<circle cx="${PX(p[0])}" cy="${PY(p[1])}" r="5" style="fill:var(--accent)"/>${uTxt(PX(p[0]) + (PX(p[0]) > W - 90 ? -8 : 8), PY(p[1]) - 8, `${'ABC'[u]}(${fmt(p[0], 2)}, ${fmt(p[1], 2)})`, 'font-size:10px;paint-order:stroke;stroke:var(--paper);stroke-width:4px', PX(p[0]) > W - 90 ? 'end' : 'start')}`);
  $('#sv-' + k).innerHTML = uSvg(W, H, g, 'triangle on the plane');
  $('#sp-' + k).innerHTML = uLines(sc.kind === 'area' ? [`Δ = |x₁ y₁ 1; x₂ y₂ 1; x₃ y₃ 1| = ${q(Dv)}`, t >= 0.6 ? `Area = ½|Δ| = ½ × ${q(Math.abs(Dv))}` : '', t >= 1 ? `<b>Area = ${q(ar)} sq units</b>` : '']
    : [`Slide the point with k until the "triangle" is flat: Δ = 0`, `Now k = ${fmt(kv, 3)}: Δ = ${fmt(Dv, 3)}, area ${fmt(ar, 3)}`, t >= 1 ? `<b>k = ${q(kk)}: the three points are collinear</b>` : '']);
  $('#sc-' + k).dataset.res = JSON.stringify(sc.kind === 'area' ? {area:ar} : {k:kk});
}
/* ---------- scene D: frames (row operations, Cramer's determinants, the matrix method, Leontief, short rules) ---------- */
function vFrames(sc, t, k){ const F = sc.frames, n = F.length, i = Math.max(0, Math.min(n - 1, Math.floor(t * n - 1e-9))), live = t > 0 ? i : 0;
  const bar = `<div style="display:flex;gap:4px;margin:6px 0">${F.map((_, u) => `<i style="flex:1;height:6px;border-radius:3px;background:${u <= live && t > 0 ? 'var(--accent)' : 'var(--line)'}"></i>`).join('')}</div>`;
  $('#sv-' + k).innerHTML = `<div class="outw" style="font-size:15px;line-height:1.6;padding:6px 4px"><div class="lbl">${t > 0 ? `Step ${live + 1} of ${n}` : 'Press Play'} · ${F[live][0]}</div>${bar}<div>${t > 0 ? F[live][1] : F[0][1]}</div></div>`;
  $('#sp-' + k).innerHTML = uLines(F.slice(0, t > 0 ? live + 1 : 0).map(f => sc.brief ? uShort(f[1], 70) : f[0]).concat([t >= 1 && sc.end ? `<b>${sc.end}</b>` : '']));
  $('#sc-' + k).dataset.res = JSON.stringify(sc.res || {});
}
/* ---------- scene E: the Leontief model — flows between two sectors, then the new outputs ---------- */
function vLeo(sc, t, k){ const {t:tb, D} = sc, nm = (sc.names || ['Sector 1', 'Sector 2']).map(s => s.length > 13 ? s.slice(0, 12) + '…' : s), X0 = [tb[0][2], tb[1][2]];
  const A = [[tb[0][0] / X0[0], tb[0][1] / X0[1]], [tb[1][0] / X0[0], tb[1][1] / X0[1]]], IA = [[1 - A[0][0], -A[0][1]], [-A[1][0], 1 - A[1][1]]], d = cl(IA[0][0] * IA[1][1] - IA[0][1] * IA[1][0]);
  const ok = d > 1e-12 && IA[0][0] > 0 && IA[1][1] > 0, Xn = ok ? [cl((IA[1][1] * D[0] - IA[0][1] * D[1]) / d), cl((-IA[1][0] * D[0] + IA[0][0] * D[1]) / d)] : null;
  const W = 380, H = 280, bx = [40, 230], by = 40, bw = 110, bh = 54, s1 = t >= 0.05, s2 = t >= 0.35, s3 = t >= 0.65, g3 = useg(t, 0.65, 1);
  const lab = (x, y, s, c, anc = 'middle') => uTxt(x, y, s, `fill:${c};font-size:11px;paint-order:stroke;stroke:var(--paper);stroke-width:4px`, anc);
  let g = `<defs><marker id="vla" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" style="fill:var(--muted)"/></marker></defs>`;
  [0, 1].forEach(i => { g += `<rect x="${bx[i]}" y="${by}" width="${bw}" height="${bh}" rx="8" style="fill:color-mix(in srgb,var(--a${i + 1}) 18%,var(--paper));stroke:var(--a${i + 1});stroke-width:2"/>${uTxt(bx[i] + bw / 2, by + 22, nm[i], 'font-size:11px')}${uTxt(bx[i] + bw / 2, by + 40, `output ${q(X0[i])}`, 'font-size:10px;fill:var(--muted)')}`; });
  if (s1){ const own = [tb[0][0], tb[1][1]];
    g += `<path d="M${bx[0] + bw} ${by + 16} L${bx[1]} ${by + 16}" style="stroke:var(--muted);stroke-width:2" marker-end="url(#vla)"/>${lab(190, by + 10, s2 ? `${tb[0][1]} (a₁₂ = ${q(A[0][1])})` : tb[0][1], 'var(--a1)')}`;
    g += `<path d="M${bx[1]} ${by + 40} L${bx[0] + bw} ${by + 40}" style="stroke:var(--muted);stroke-width:2" marker-end="url(#vla)"/>${lab(190, by + 56, s2 ? `${tb[1][0]} (a₂₁ = ${q(A[1][0])})` : tb[1][0], 'var(--a2)')}`;
    [0, 1].forEach(i => g += lab(bx[i] + bw / 2, by - 8, `uses own ${own[i]}${s2 ? ` (a${i ? '₂₂' : '₁₁'} = ${q(A[i][i])})` : ''}`, 'var(--ink)')); }
  [0, 1].forEach(i => { g += `<path d="M${bx[i] + bw / 2} ${by + bh} L${bx[i] + bw / 2} ${by + bh + 26}" style="stroke:var(--accent);stroke-width:2" marker-end="url(#vla)"/>${lab(bx[i] + bw / 2, by + bh + 40, `final demand ${q(D[i])}`, 'var(--accent)')}`; });
  if (s3){ const top = Math.max(...X0, ...(Xn || [0])), base = H - 14, hmax = 100;
    [0, 1].forEach(i => { const hv = ok ? ulerp(X0[i], Xn[i], g3) : X0[i], h = hv / top * hmax, x = bx[i] + 25;
      g += `<rect x="${x}" y="${base - h}" width="60" height="${h}" style="fill:var(--a${i + 1});opacity:.75"/>${lab(x + 30, base - h - 5, ok ? `X${i ? '₂' : '₁'} = ${fmt(hv, 2)}` : 'not viable', ok ? 'var(--ink)' : 'var(--neg)')}`; });
    g += `<line x1="20" y1="${base}" x2="${W - 20}" y2="${base}" style="stroke:var(--line)"/>`; }
  $('#sv-' + k).innerHTML = uSvg(W, H, g, 'two-sector input-output model');
  $('#sp-' + k).innerHTML = uLines(['Arrows: what each sector supplies to the other; each sector also uses some of its own output', s2 ? `Technology matrix: a<sub>ij</sub> = flow ÷ output of the BUYING sector j: A = ${mx(A)}` : '',
    s3 ? `I − A = ${mx(IA)}, |I − A| = ${q(d)} ${ok ? '> 0 and the diagonal is positive: viable (Hawkins–Simon)' : '— a Hawkins–Simon condition fails: not viable'}` : '',
    t >= 1 ? (ok ? `<b>X = (I − A)⁻¹D = (${q(Xn[0])}, ${q(Xn[1])})</b>` : '<b>Not viable</b>') : '']);
  $('#sc-' + k).dataset.res = JSON.stringify(ok ? {X:Xn} : {});
}
const vScene = (sc, t, k) => (sc.kind === 'leo' ? vLeo : sc.kind === 'cells' ? vCells : sc.kind === 'det' || sc.kind === 'minor' ? vDet : sc.kind === 'sys' || sc.kind === 'area' || sc.kind === 'colk' ? vPlane : vFrames)(sc, t, k);

/* ---------- which scene for which example ---------- */
function vSc(it){ const p = it.p || {}, tp = it.tpl;
  const hl1 = (A, f) => mx(A, {hl:f});
  if (tp === 'mul'){ const {A, B} = p, nA = p.nA || 'A', nB = p.nB || 'B'; if (A[0].length !== B.length) return {kind:'frames', frames:[['Check the orders', `${nA} is ${A.length} × ${A[0].length}, ${nB} is ${B.length} × ${B[0].length}`], ['Columns ≠ rows', `${A[0].length} ≠ ${B.length}: ${nA}${nB} is <b>not defined</b>`]]};
    return {kind:'cells', R:mmul(A, B), lab:nA + nB, key:'R', head:`(${A.length} × ${A[0].length})(${B.length} × ${B[0].length}) = ${A.length} × ${B[0].length}: each entry is a ROW of ${nA} times a COLUMN of ${nB}`,
      parts:(i, j) => hl1(A, r => r === i ? 1 : 0) + hl1(B, (r, c) => c === j ? 2 : 0), txt:(i, j) => `row ${i + 1} × column ${j + 1} = ${A[i].map((a, s) => `(${q(a)})(${q(B[s][j])})`).join(' + ')} = <b>${q(mmul(A, B)[i][j])}</b>`}; }
  if (tp === 'lin'){ const tm = p.terms, R = mlin(tm.map(([c,, A]) => [c, A]));
    return {kind:'cells', R, lab:linLab(tm), key:'R', head:'Same order, so combine the entries in the same position', parts:(i, j) => tm.map(([c, nm, A]) => `${linLab([[c, nm]])}: ${hl1(A, (r, s) => r === i && s === j ? 1 : 0)}`).join(' '),
      txt:(i, j) => `${tm.map(([c,, A], u) => `${u ? (c < 0 ? ' − ' : ' + ') : c < 0 ? M : ''}${Math.abs(c) === 1 ? '' : q(Math.abs(c)) + '×'}${pr(A[i][j])}`).join('')} = <b>${q(R[i][j])}</b>`}; }
  if (tp === 'poly'){ const A = p.A, Pw = [idm(A.length), A]; for (let s = 2; s <= 3; s++) Pw.push(mmul(Pw[s - 1], A)); const R = mlin(p.terms.map(([s, c]) => [c, Pw[s]])), nm = s => s === 0 ? 'I' : s === 1 ? 'A' : 'A' + ['', '', '²', '³'][s];
    return {kind:'cells', R, lab:p.lab, key:'R', head:`First A² = A·A${p.terms.some(([s]) => s === 3) ? ', A³ = A²·A' : ''} (row × column); then combine entry by entry`, parts:(i, j) => [...new Set(p.terms.map(([s]) => s))].filter(s => s > 0).map(s => `${nm(s)} = ${hl1(Pw[s], (r, c) => r === i && c === j ? 1 : 0)}`).join(' '),
      txt:(i, j) => `${p.terms.map(([s, c], u) => `${u ? (c < 0 ? ' − ' : ' + ') : c < 0 ? M : ''}${Math.abs(c) === 1 ? '' : q(Math.abs(c))}${nm(s)}<sub>${i + 1}${j + 1}</sub>`).join('')} = <b>${q(R[i][j])}</b>`, end:isZero(R) ? 'Every entry is 0: the zero matrix O.' : ''}; }
  if (tp === 'tr'){ const A = p.A, R = mT(A); return {kind:'cells', arrow:true, R, lab:(p.nm || 'A') + '′', key:'R', head:`Row i of ${p.nm || 'A'} becomes column i: an ${A.length} × ${A[0].length} matrix turns into ${A[0].length} × ${A.length}`, parts:(i, j) => hl1(A, (r, c) => r === j && c === i ? 2 : 0), txt:(i, j) => `(A′)<sub>${i + 1}${j + 1}</sub> = a<sub>${j + 1}${i + 1}</sub> = <b>${q(R[i][j])}</b>`}; }
  if (tp === 'split'){ const A = p.A, At = mT(A), sg = p.part === 'P' ? 1 : -1, R = mmap(mlin([[1, A], [sg, At]]), x => cl(x / 2));
    return {kind:'cells', arrow:true, R, lab:p.part, key:'R', head:p.part === 'P' ? 'P = ½(A + A′): average each entry with its mirror image' : 'Q = ½(A − A′): half the difference between each entry and its mirror image', parts:(i, j) => `A = ${hl1(A, (r, c) => r === i && c === j ? 1 : r === j && c === i ? 2 : 0)}`,
      txt:(i, j) => `½(a<sub>${i + 1}${j + 1}</sub> ${sg > 0 ? '+' : '−'} a<sub>${j + 1}${i + 1}</sub>) = ½(${q(A[i][j])} ${sg > 0 ? '+' : '−'} ${pr(A[j][i])}) = <b>${q(R[i][j])}</b>`, end:p.part === 'P' ? 'P′ = P: symmetric.' : 'Q′ = −Q and the diagonal is 0: skew-symmetric.'}; }
  if (tp === 'build'){ const R = T.build(p).tgt, f = (i, j) => p.rule === 'lin' ? `(${p.a * (i + 1)} + ${p.b * (j + 1)})` : p.rule === 'sq' ? `(${p.a * (i + 1)} + ${p.b * (j + 1)})²` : `|${p.a * (i + 1)} − ${p.b * (j + 1)}|`;
    return {kind:'cells', R, lab:'A', key:'R', head:`Put i = row number and j = column number into a<sub>ij</sub> = ${buildLab(p.rule, p.a, p.b, p.d)}`, txt:(i, j) => `a<sub>${i + 1}${j + 1}</sub> = ${f(i, j)}${p.d === 1 ? '' : '/' + p.d} = <b>${q(R[i][j])}</b>`}; }
  if (tp === 'adj' || tp === 'inv'){ const A = p.A, d = mdet(A), Cf = mcof(A);
    if (tp === 'inv' && Math.abs(d) < 1e-12) return {kind:'det', A, end:'singular'};
    const R = tp === 'adj' && p.cofOnly ? Cf : tp === 'adj' ? mT(Cf) : mmap(mT(Cf), x => cl(x / d)), tw = tp === 'adj' && p.cofOnly;
    return {kind:'cells', arrow:true, R, lab:tw ? 'cofactor matrix' : tp === 'adj' ? 'adj A' : 'A⁻¹', key:'R', head:tw ? 'Each entry is a cofactor: delete its row and column, take the determinant, apply the place sign' : `adj A = TRANSPOSE of the cofactor matrix, so entry (i, j) is the cofactor of a<sub>ji</sub>${tp === 'inv' ? `; then divide by |A| = ${q(d)}` : ''}`,
      parts:(i, j) => { const [r, c] = tw ? [i, j] : [j, i]; return mx(A, {det:false, hl:(x, y) => x === r && y === c ? 2 : (x === r || y === c) ? 1 : 0}); },
      txt:(i, j) => { const [r, c] = tw ? [i, j] : [j, i], Mi = mminor(A, r, c); return `cofactor of a<sub>${r + 1}${c + 1}</sub> = (−1)<sup>${r + c + 2}</sup> × ${A.length === 2 ? q(Mi[0][0]) : `[${m2(Mi)}]`} = ${q(Cf[r][c])}${tp === 'inv' ? ` ⇒ ÷ ${pr(d)} = <b>${q(R[i][j])}</b>` : ''}`; }}; }
  if (tp === 'det' || tp === 'pzero') return {kind:'det', A:p.A, nm:p.nm, line:p.line, key:'v'};
  if (tp === 'minor') return {kind:'minor', A:p.A, i:p.i, j:p.j, cof:p.cof, key:'v'};
  if ((tp === 'sinv' || tp === 'cramer' || tp === 'rowred') && p.A.length === 2 && tp !== 'rowred') return {kind:'sys', A:p.A, b:p.b, vars:p.vars, key:Math.abs(mdet(p.A)) > 1e-12 ? 'X' : null};
  if (tp === 'cramer' || (tp === 'sinv' && Math.abs(mdet(p.A)) < 1e-12)){ const A = p.A, b = p.b, v = p.vars || VARS.slice(0, A.length), D = mdet(A), Ds = v.map((_, j) => mdet(withCol(A, j, b)));
    return {kind:'frames', frames:[['Δ = |A|', `Δ = ${dt(A)} = <b>${q(D)}</b>`], ...v.map((nm, j) => [`Δ<sub>${nm}</sub>: column ${j + 1} replaced by the constants`, `Δ<sub>${nm}</sub> = ${mx(withCol(A, j, b), {det:true, hl:(r, c) => c === j ? 2 : 0})} = <b>${q(Ds[j])}</b>`]),
      ['Divide', D ? v.map((nm, j) => `${nm} = Δ<sub>${nm}</sub>/Δ = ${q(Ds[j])}/${pr(D)} = <b>${q(cl(Ds[j] / D))}</b>`).join('<br>') : 'Δ = 0: no unique solution — look at the other Δ\'s (see the steps)']],
      res:D ? {X:Ds.map(x => cl(x / D))} : {}, key:D ? 'X' : null, end:D ? 'Unique solution' : ''}; }
  if (tp === 'sinv'){ const A = p.A, b = p.b, d = mdet(A), J = madj(A), Jb = mmul(J, col(b)), X = Jb.map(r => cl(r[0] / d)), v = p.vars || VARS.slice(0, A.length);
    return {kind:'frames', frames:[['Write AX = B', `${mx(A)}${mx(col(v))} = ${mx(col(b))}`], ['|A| ≠ 0, so A⁻¹ exists', `|A| = ${q(d)}`], ['adj A (transposed cofactors)', `adj A = ${mx(J)}`], ['X = A⁻¹B = (1/|A|) (adj A) B', `(1/${q(d)}) ${mx(J)}${mx(col(b))} = (1/${q(d)}) ${mx(Jb)}`], ['Read off the answer', `${mx(col(v))} = ${mx(col(X))}`]],
      res:{X}, key:'X', end:v.map((nm, i) => `${nm} = ${q(X[i])}`).join(', ')}; }
  if (tp === 'area') return {kind:'area', P:p.P, key:'area'};
  if (tp === 'colk') return {kind:'colk', P:p.P, key:'k'};
  if (tp === 'leo') return {kind:'leo', t:p.t, D:p.D, names:p.names, key:it.tgt === 'nv' ? null : 'X'};
  // everything else (row operations, Leontief, short rules, orders, hand-solved questions): the template's own working, one step per frame
  const st = it.steps; return {kind:'frames', brief:true, frames:st.map((s, u) => [u === st.length - 1 ? 'Answer' : `Step ${u + 1}`, s])};
}
function vLoadWidget(k, it, sc){ const p = it.p || {}, fire = id => { const e = document.getElementById(id); if (e) e.dispatchEvent(new Event('input', {bubbles:true})); }, sv = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
  if (k === 'ops' && it.tpl === 'mul'){ edSet('oA', p.A); edSet('oB', p.B); sv('oOp', 'AB'); fire('opsP'); }
  if (k === 'ops' && it.tpl === 'lin' && p.terms.length === 2){ edSet('oA', p.terms[0][2]); edSet('oB', p.terms[1][2]); sv('oK', p.terms[0][0]); sv('oL', p.terms[1][0]); sv('oOp', 'lin'); fire('opsP'); }
  if (k === 'ops' && it.tpl === 'poly'){ edSet('oA', p.A); edSet('oB', p.A); sv('oOp', 'A2'); fire('opsP'); }
  if (k === 'trans' && (it.tpl === 'tr' || it.tpl === 'split')){ edSet('tA', p.A); fire('trP'); }
  if (k === 'det' && (it.tpl === 'det' || it.tpl === 'minor') && p.A.length <= 3){ edSet('dA', p.A); fire('dtP'); }
  if (k === 'inv' && /^(adj|inv|rinv)$/.test(it.tpl)){ edSet('iA', p.A); sv('iM', it.tpl === 'rinv' ? 'row' : 'adj'); fire('ivP'); }
  if (k === 'solve' && /^(sinv|cramer|rowred)$/.test(it.tpl)){ sv('sN', String(p.A.length)); edSet('sA', p.A); edSet('sB', col(p.b)); sv('sM', it.tpl === 'cramer' ? 'cr' : it.tpl === 'rowred' ? 'row' : 'inv'); fire('svP'); }
  if (k === 'extra' && it.tpl === 'area'){ p.P.forEach((pt, u) => { sv('ax' + u, pt[0]); sv('ay' + u, pt[1]); }); fire('arP'); }
  if (k === 'extra' && it.tpl === 'leo'){ [p.t[0][0], p.t[0][1], p.t[0][2], p.t[1][0], p.t[1][1], p.t[1][2], p.D[0], p.D[1]].forEach((x, u) => sv(['l11', 'l12', 'lX1', 'l21', 'l22', 'lX2', 'lD1', 'lD2'][u], x)); fire('leP'); }
}

/* ---------- commerce + exam items (same templates as the book items) ---------- */
const VX = {
 ops:{com:[
  {t:'Daily revenue = sales × prices', q:'A stationery shop sells pens at ₹12, notebooks at ₹27 and files at ₹40. On Monday it sold 10 pens, 6 notebooks and 4 files; on Tuesday 8, 9 and 2. Write the sales as a 2 × 3 matrix S and the prices as a column P; find SP, the revenue of each day.', tpl:T.mul, p:{A:[[10, 6, 4], [8, 9, 2]], B:[[12], [27], [40]], nA:'S', nB:'P'}, biz:'Quantity matrix × price column = revenue column: the way a billing system totals many bills at once.'},
  {t:'Cost of materials for two products', q:'A chair needs 5 kg of wood and 3 hours of labour; a table needs 12 kg and 8 hours. Wood costs ₹300 per kg and labour ₹150 per hour. Find the cost of one chair and one table as a matrix product.', tpl:T.mul, p:{A:[[5, 3], [12, 8]], B:[[300], [150]], nA:'U', nB:'C'}, biz:'Bill of materials (inputs per unit) × input prices = cost per unit: the first step of costing in a factory.'},
  {t:'Two branches: total sales', q:'Sales (in units) of two products in two months — Branch A: [120 80; 95 60], Branch B: [140 70; 100 75]. Find the combined sales A + B.', tpl:T.lin, p:{terms:[[1, 'A', [[120, 80], [95, 60]]], [1, 'B', [[140, 70], [100, 75]]]]}, biz:'Adding matrices of the same shape adds every position at once: consolidating branch reports.'},
  {t:'A 10% price rise', q:'Price matrix of two items in two cities: P = [200 350; 120 90] (₹). Every price rises by 10%. Find the new price matrix 1.1P.', tpl:T.lin, p:{terms:[[1.1, 'P', [[200, 350], [120, 90]]]]}, biz:'A scalar multiple changes every entry by the same factor: price revisions, tax and currency conversion.'},
  {t:'Profit = revenue − cost', q:'Revenue R = [5000 6200; 4100 3900] and cost C = [3500 4000; 3600 4200] (₹) for two products in two months. Find the profit matrix R − C. Which entry is a loss?', tpl:T.lin, p:{terms:[[1, 'R', [[5000, 6200], [4100, 3900]]], [-1, 'C', [[3500, 4000], [3600, 4200]]]]}, biz:'Subtracting a cost matrix from a revenue matrix gives profit for every product and month; a negative entry is a loss.'}],
  exam:[
  {t:'AB for two 2 × 2 matrices', q:'A = [2 −1; 3 4], B = [1 2; −3 0]. Find AB.', tpl:T.mul, p:{A:[[2, -1], [3, 4]], B:[[1, 2], [-3, 0]]}},
  {t:'Show A² − 7I = O', q:'A = [1 2; 3 −1]. Find A² − 7I.', tpl:T.poly, p:{A:[[1, 2], [3, -1]], terms:[[2, 1], [0, -7]], lab:'A² − 7I'}},
  {t:'Build a 2 × 3 matrix from a rule', q:'Construct the 2 × 3 matrix with a<sub>ij</sub> = |2i − j|.', tpl:T.build, p:{rule:'abs', a:2, b:1, d:1, m:2, n:3}},
  {t:'Is AB defined? (2 × 3)(2 × 2)', q:'A = [1 0 2; −1 3 1], B = [2 1; 0 4]. Find AB if it is defined.', tpl:T.mul, p:{A:[[1, 0, 2], [-1, 3, 1]], B:[[2, 1], [0, 4]]}},
  {t:'All orders for 18 elements', q:'A matrix has 18 elements. Write all its possible orders.', tpl:T.orders, p:{N:18, count:false}}]},
 trans:{com:[
  {t:'Shop × product table turned round', q:'Sales of three products in two shops: S = [12 7 9; 4 15 6] (rows = shops). Write the product-by-shop table S′.', tpl:T.tr, p:{A:[[12, 7, 9], [4, 15, 6]], nm:'S'}, biz:'Transposing a report swaps its rows and columns — the same data seen product-first instead of shop-first.'},
  {t:'Two-way trade: the symmetric part', q:'Goods sent between three branches (row → column, in lakh ₹): A = [0 5 8; 3 0 2; 6 4 0]. Find the symmetric part P = ½(A + A′), the average flow each way.', tpl:T.split, p:{A:[[0, 5, 8], [3, 0, 2], [6, 4, 0]], part:'P'}, biz:'P shows the typical two-way trade between each pair of branches.'},
  {t:'Two-way trade: the net imbalance', q:'Same trade matrix A = [0 5 8; 3 0 2; 6 4 0]. Find the skew-symmetric part Q = ½(A − A′): the net imbalance between each pair.', tpl:T.split, p:{A:[[0, 5, 8], [3, 0, 2], [6, 4, 0]], part:'Q'}, biz:'Q is skew-symmetric: what one branch is owed, the other owes — like a net settlement between branches.'}],
  exam:[
  {t:'Skew part of a 3 × 3', q:'A = [2 4 −6; 7 3 5; 1 −2 4]. Find the skew-symmetric part Q = ½(A − A′).', tpl:T.split, p:{A:[[2, 4, -6], [7, 3, 5], [1, -2, 4]], part:'Q'}},
  {t:'Transpose of a 3 × 2', q:'Find the transpose of A = [1 −2; 0 5; 3 4].', tpl:T.tr, p:{A:[[1, -2], [0, 5], [3, 4]]}},
  {t:'Symmetric part of a 2 × 2', q:'A = [3 5; 1 −1]. Find P = ½(A + A′).', tpl:T.split, p:{A:[[3, 5], [1, -1]], part:'P'}}]},
 det:{com:[
  {t:'Can the two prices be found?', q:'Two cost equations have coefficient matrix A = [2 3; 4 6]. Find |A|. Can the two unit prices be found uniquely?', tpl:T.det, p:{A:[[2, 3], [4, 6]]}, biz:'|A| = 0 means the two equations carry the same information (one is a multiple of the other): the prices cannot be pinned down.'},
  {t:'A 3-product production plan', q:'The machine-hours matrix of a plan for three products is A = [2 1 3; 1 4 2; 3 2 1]. Find |A| to check whether the plan has a unique solution.', tpl:T.det, p:{A:[[2, 1, 3], [1, 4, 2], [3, 2, 1]]}, biz:'A non-zero determinant guarantees one production plan meets the machine hours exactly.'},
  {t:'Find k that breaks the system', q:'For what k is the matrix [4 6; k 9] singular (so the pricing equations fail)?', tpl:T.singk, p:{a:4, b:6, d:9}, biz:'A planner checks which parameter value makes a model collapse (determinant 0) before relying on it.'}],
  exam:[
  {t:'A triangular determinant', q:'Find |A| for A = [1 2 3; 0 4 5; 0 0 6].', tpl:T.det, p:{A:[[1, 2, 3], [0, 4, 5], [0, 0, 6]]}},
  {t:'Cofactor A₂₃', q:'For A = [2 −1 4; 0 3 1; 5 2 −2], find the cofactor A<sub>23</sub>.', tpl:T.minor, p:{A:[[2, -1, 4], [0, 3, 1], [5, 2, -2]], i:1, j:2, cof:true}},
  {t:'Minor M₃₁', q:'For A = [1 3 −2; 4 0 5; 2 −1 6], find the minor M<sub>31</sub>.', tpl:T.minor, p:{A:[[1, 3, -2], [4, 0, 5], [2, -1, 6]], i:2, j:0}}]},
 inv:{com:[
  {t:'Decoding matrix for order codes', q:'A shop encodes order codes with E = [3 1; 5 2]. Find the decoding matrix E⁻¹.', tpl:T.inv, p:{A:[[3, 1], [5, 2]]}, biz:'Hill-cipher style coding: multiply by E to encode, by E⁻¹ to decode. It only works if |E| ≠ 0.'},
  {t:'Inverse of a 3 × 3 mixing matrix', q:'A blending matrix is A = [1 0 1; 0 2 1; 1 1 1]. Find A⁻¹ (it undoes the blend).', tpl:T.inv, p:{A:[[1, 0, 1], [0, 2, 1], [1, 1, 1]]}, biz:'If outputs = A × inputs, then inputs = A⁻¹ × outputs: work back from the targets to what must go in.'},
  {t:'adj of a 2 × 2 cost matrix', q:'Find adj A for A = [4 −3; 2 1].', tpl:T.adj, p:{A:[[4, -3], [2, 1]]}, biz:'For 2 × 2: swap the diagonal, change the signs of the other two — the fastest route to an inverse.'}],
  exam:[
  {t:'A singular matrix', q:'Find A⁻¹ for A = [6 4; 3 2], if it exists.', tpl:T.inv, p:{A:[[6, 4], [3, 2]]}},
  {t:'Inverse of [2 5; 1 3]', q:'Find A⁻¹ for A = [2 5; 1 3].', tpl:T.inv, p:{A:[[2, 5], [1, 3]]}},
  {t:'adj of a 3 × 3', q:'Find adj A for A = [1 2 0; 0 1 3; 2 0 1].', tpl:T.adj, p:{A:[[1, 2, 0], [0, 1, 3], [2, 0, 1]]}}]},
 solve:{com:[
  {t:'Price of a pen and a notebook', q:'3 pens and 2 notebooks cost ₹110; 5 pens and 4 notebooks cost ₹200. Find the price of each (x = pen, y = notebook) by the matrix method.', tpl:T.sinv, p:{A:[[3, 2], [5, 4]], b:[110, 200], vars:['x', 'y']}, biz:'Two bills with the same items fix both prices: the matrix method does it for any number of items.'},
  {t:'Investing ₹50,000 in three funds', q:'₹50,000 is split among funds paying 6%, 8% and 10% (amounts x, y, z). The yearly interest is ₹4,100 and y is ₹10,000 more than z. Solve x + y + z = 50000, 6x + 8y + 10z = 410000, y − z = 10000 by the matrix method.', tpl:T.sinv, p:{A:[[1, 1, 1], [6, 8, 10], [0, 1, -1]], b:[50000, 410000, 10000]}, biz:'Portfolio splits, budget allocations and award amounts are all "three unknowns, three facts" problems.'},
  {t:'Output of two products', q:'Two products use machine hours 2x + y = 1400 and labour hours x + 3y = 1700. Find the outputs x and y by Cramer\'s rule.', tpl:T.cramer, p:{A:[[2, 1], [1, 3]], b:[1400, 1700], vars:['x', 'y']}, biz:'Using every machine hour and labour hour fully: the plan where both lines meet.'},
  {t:'Units of three items sold', q:'A trader sold x, y, z hundred units of three items: x + y + z = 9, 2x − y + z = 5, x + 2y − z = 4. Solve by Cramer\'s rule.', tpl:T.cramer, p:{A:[[1, 1, 1], [2, -1, 1], [1, 2, -1]], b:[9, 5, 4]}, biz:'Cramer\'s rule gives each unknown directly as a ratio of two determinants.'}],
  exam:[
  {t:'Parallel lines: no solution', q:'Solve 2x + 3y = 5, 4x + 6y = 9 by Cramer\'s rule.', tpl:T.cramer, p:{A:[[2, 3], [4, 6]], b:[5, 9], vars:['x', 'y']}},
  {t:'2x − y = 3, x + 2y = 4', q:'Solve 2x − y = 3, x + 2y = 4 by the matrix method.', tpl:T.sinv, p:{A:[[2, -1], [1, 2]], b:[3, 4], vars:['x', 'y']}},
  {t:'Same line: infinitely many', q:'Solve x + 2y = 3, 2x + 4y = 6 by Cramer\'s rule.', tpl:T.cramer, p:{A:[[1, 2], [2, 4]], b:[3, 6], vars:['x', 'y']}}]},
 extra:{com:[
  {t:'Farm plot area', q:'A farm plot has corners (0, 0), (40, 0) and (25, 30) (metres). Find its area with a determinant.', tpl:T.area, p:{P:[[0, 0], [40, 0], [25, 30]]}, biz:'Surveyors and land records find plot areas from corner coordinates exactly this way.'},
  {t:'Agriculture and manufacturing (Leontief)', q:'Agriculture: 50 units used by itself, 25 by manufacturing, total output 100. Manufacturing: 25 used by agriculture, 50 by itself, total output 100. Is the economy viable? Find the output for a new final demand of 30 and 60.', tpl:T.leo, p:{t:[[50, 25, 100], [25, 50, 100]], D:[30, 60], names:['Agriculture', 'Manufacturing']}, biz:'Planners use input–output tables to see how much each sector must produce to meet final demand.'}],
  exam:[
  {t:'Row reduction: x + 2y = 5, 3x − y = 1', q:'Solve x + 2y = 5, 3x − y = 1 by row reduction.', tpl:T.rowred, p:{A:[[1, 2], [3, -1]], b:[5, 1]}},
  {t:'|2A| for a 3 × 3 with |A| = 4', q:'A is 3 × 3 and |A| = 4. Find |2A|.', tpl:T.pk, p:{n:3, d:4, k:2}}]},
};
const VBIZ = {
 ops:[['Billing in one step', 'Quantities × prices as a matrix product gives every customer\'s bill (or every day\'s revenue) at once.'], ['Consolidating reports', 'Branch sales tables of the same shape are added entry by entry; a price rise is a scalar multiple.'], ['Costing', 'Inputs per unit × input prices = cost per unit: the bill-of-materials calculation.']],
 trans:[['Turning a report round', 'A′ shows the same data the other way: shops × products becomes products × shops.'], ['Two-way flows', 'Trade or transfers between branches split into a symmetric part (average flow) and a skew part (net imbalance).'], ['Correlation and distance tables', 'Tables where (i, j) = (j, i), like distances between cities, are symmetric matrices.']],
 det:[['Is the model solvable?', '|A| ≠ 0 ⇔ the system of equations has exactly one solution: check before you solve.'], ['Redundant information', '|A| = 0 means one equation repeats the others — two bills that are multiples of each other fix nothing new.'], ['Scaling', '|kA| = kⁿ|A|: scaling every row of a 3 × 3 model by 2 multiplies the determinant by 8.']],
 inv:[['Working backwards', 'If outputs = A × inputs, then inputs = A⁻¹ × outputs: from targets to what is needed.'], ['Codes and ciphers', 'Encoding with a matrix and decoding with its inverse (Hill cipher) — only possible when |A| ≠ 0.'], ['Leontief planning', 'X = (I − A)⁻¹D: the inverse turns final demand into the output each sector must produce.']],
 solve:[['Prices from bills', 'Several bills with the same items give a system AX = B for the unknown prices.'], ['Allocation problems', 'Splitting a budget, investment or award among options with conditions: three equations, three unknowns.'], ['Break-even and capacity', 'Using every machine hour and labour hour: the point where the lines meet.']],
 extra:[['Land and plot areas', 'Area = ½|Δ| from corner coordinates: used in surveying and land records.'], ['Input–output economics', 'The Leontief model links sectors of an economy; Hawkins–Simon says whether the plan is viable.'], ['Row operations in software', 'Spreadsheets and accounting software solve large systems by row reduction, not by cofactors.']],
};
const VTAB = {
 ops:{topics:['mat', 'alg'], title:'Watch it: the answer matrix fills in, one entry at a time', note:'Pick an example: each entry lights up with the row and column (or the positions) it comes from.', pl:'build the answer'},
 trans:{topics:['tr'], title:'Watch it: rows become columns', note:'Pick an example: each entry of the answer is taken from its mirror position.', pl:'transpose'},
 det:{topics:['det'], title:'Watch it: expand the determinant term by term', note:'Pick an example: the element, its deleted row and column and its minor light up, and the running total builds the answer.', pl:'expand'},
 inv:{topics:['inv'], title:'Watch it: cofactors → adj A → A⁻¹', note:'Pick an example: each entry of adj A (or A⁻¹) is a cofactor from the TRANSPOSED position.', pl:'build the inverse'},
 solve:{topics:['sys', 'cram'], title:'Watch it: where the lines meet (or Cramer\'s determinants)', note:'Pick an example: two equations are two lines; three equations go through Δ, Δx, Δy, Δz or X = A⁻¹B step by step.', pl:'solve'},
 extra:{topics:['area', 'prop', 'elem', 'leo'], title:'Watch it: triangles, row operations and the Leontief model', note:'Pick an example: the picture draws the triangle or plays the working one step at a time.', pl:'play'},
};
const vItems = k => EX.filter(e => VTAB[k].topics.includes(e.topic)).map(e => uIt(e, 'Book')).concat(VX[k].com.map(e => uIt(e, 'Commerce')), VX[k].exam.map(e => uIt(e, 'Exam')));
const vGen = k => () => { const tp = pick(VTAB[k].topics), g = GEN[tp](); return uIt(Object.assign({t:'New · ' + uShort(g.q, 48)}, g), 'New'); };
function vLoad(k, it){ const sc = vSc(it); it.sc = sc;
  try { vLoadWidget(k, it, sc); } catch (e) { /* the widget above keeps its own values */ }
  const secs = sc.kind === 'cells' ? Math.min(10, 2 + 0.6 * sc.R.length * sc.R[0].length) : sc.kind === 'frames' ? Math.min(12, 1.3 * sc.frames.length + 1) : 5;
  playLoop(k, secs, t => vScene(sc, t, k), 1); }
Object.keys(VTAB).forEach(k => { const r0 = RD[k], c = VTAB[k];
  RD[k] = () => { const h = r0(), i = h.indexOf('</section>') + 10;
    return h.slice(0, i) + `<section class="panel"><h2>${c.title}</h2><p class="note">${c.note}</p>${player(k, c.pl)}<div class="scene" id="sc-${k}"><div id="sv-${k}"></div><div id="sp-${k}"></div></div>
     <h3 style="margin-top:16px">Worked examples: pick one and it plays in the picture above</h3>${xbox('v' + k, {items:() => vItems(k), gen:vGen(k), load:it => vLoad(k, it), label:'Examples', preGen:3})}</section>` + h.slice(i)
     + `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${VBIZ[k].map(([a, b]) => bizCard(a, b)).join('')}</div></section>`; };
});
/* ==================== end XII02 UPGRADE ==================== */

LAB.examples = EX;
