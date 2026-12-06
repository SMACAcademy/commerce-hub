/* ================= Class XII · Chapter 6 · Probability Distributions ================= */
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {ztest:1};
const fact = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
const nCr = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let c = 1; for (let i = 1; i <= r; i++) c = c * (n - r + i) / i; return Math.round(c); };
const r4 = x => Math.round(x * 1e4) / 1e4;
const Cn = (n, r) => `<sup>${n}</sup>C<sub>${r}</sub>`;
const pS = p => fr(p, 4);                                                    // a probability as a fraction when it is one
const vS = x => { if (Math.abs(x - r4(x)) < 1e-12) return fmt(x, 4); const f = toFrac(x, 1e6); return f && f.d > 1 && f.d <= 100000 ? `${fr(x)} ≈ ${fmt(x, 4)}` : fmt(x, 4); };
const nf = x => Math.abs(x - r4(x)) < 1e-12 ? fmt(x, 4) : fr(x);             // short decimal if it is one, else a fraction
const sq = s => `(${s})`;
const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };

/* ---------- the standard normal table, exactly as the book prints it (4 decimals) ---------- */
function erf(x){ const s = x < 0 ? -1 : 1; x = Math.abs(x); if (x > 5) return s; let t = x, sum = x; for (let n = 1; n < 300; n++){ t *= -x * x / n; const add = t / (2 * n + 1); sum += add; if (Math.abs(add) < 1e-17) break; } return s * 2 / Math.sqrt(Math.PI) * sum; }
const PhiX = z => 0.5 * (1 + erf(z / Math.SQRT2));                           // exact area to the left (for drawing)
const zr = z => Math.round(Math.abs(z) * 100 + 1e-9) / 100 * (z < 0 ? -1 : 1);  // z to 2 decimals
const PHI = z => { z = zr(z); const v = r4(PhiX(Math.abs(z))); return z >= 0 ? v : r4(1 - v); };
const zf = z => fix(z, 2);
const PhiLine = z => z >= 0 ? `Φ(${zf(z)}) = ${fix(PHI(z), 4)}` : `Φ(${zf(z)}) = 1 − Φ(${zf(-z)}) = 1 − ${fix(PHI(-z), 4)} = ${fix(PHI(z), 4)}`;
function zFor(area){ let best = null; for (let k = -349; k <= 349; k++){ const z = k / 100, d = Math.abs(PHI(z) - area); if (!best || d < best.d - 1e-12) best = {z, d, v:PHI(z)}; } return best; }

/* ---------- answer checkers ---------- */
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.006) + 1e-12;
function nums(v){ const s = String(v).replace(/−/g, '-').replace(/[₹%]/g, ' ').replace(/\b(and|mean|sd|var|variance|μ|σ|e|p|n|k|z|x)\b\s*=?/gi, ' ').replace(/=/g, ' ');
  const tok = s.split(/[;\s]+/).map(x => x.replace(/^,+|,+$/g, '')).filter(x => x && /\d/.test(x)).map(x => parseAns(x.replace(/,/g, '')));
  const raw = (s.match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns);
  return [tok, raw]; }
const chkNums = (list, tol) => v => { if (!String(v).trim()) return 'blank'; const [a, b] = nums(v);
  const ok = u => u.length === list.length && list.every((t, i) => isFinite(u[i]) && (tol != null ? Math.abs(u[i] - t) <= tol + 1e-12 : near(u[i], t))); return ok(a) || ok(b) ? 'ok' : 'no'; };
const chkOr = (...cs) => v => { const r = cs.map(c => c(v)); return r.includes('ok') ? 'ok' : r[0]; };
const optList = v => String(v).toLowerCase().replace(/option|and|statements?|tables?/g, ' ').split(/[\s,;&()\/.]+/).filter(x => /^[a-d]$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))].sort(), w = [].concat(want).sort(); return u.length === w.length && w.every((x, i) => u[i] === x) ? 'ok' : 'no'; };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|true|valid|it is)/.test(s) && !/\b(not|no|invalid)\b/.test(s); return y === yes ? 'ok' : 'no'; };
const chkWord = list => v => { const s = String(v).trim().toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' '); if (!s) return 'blank'; return list.includes(s) ? 'ok' : 'no'; };
const chkDC = d => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; return (d ? /^discrete/ : /^continuous/).test(s) ? 'ok' : 'no'; };

/* ---------- a probability cell may contain k: "0.2", "2k", "k(5-3)", "3/20" → value = a·k + b ---------- */
const cellAt = (c, K) => parseAns(String(c).replace(/−/g, '-').replace(/k/gi, `(${K})`));
function cellAB(c){ const b = cellAt(c, 0), a = cellAt(c, 1) - b, t = cellAt(c, 2); return isFinite(a) && isFinite(b) && Math.abs(t - (b + 2 * a)) < 1e-9 ? {a, b} : null; }
const pretty = c => String(c).replace(/\*/g, '').replace(/-/g, '−').replace(/\s+/g, ' ');

/* ---------- distributions ---------- */
const binPmf = (n, p) => { const q = 1 - p, out = [Math.pow(q, n)]; for (let r = 0; r < n; r++) out.push(q > 0 ? out[r] * (n - r) / (r + 1) * p / q : (r + 1 === n ? 1 : 0)); if (q === 0) out.fill(0), out[n] = 1; return out; };
const poisPmf = (lam, m) => { const out = [Math.exp(-lam)]; for (let x = 0; x < m; x++) out.push(out[x] * lam / (x + 1)); return out; };
const binSet = (n, kind, r) => ({eq:[r], ge:range(r, n), le:range(0, r), gt:range(r + 1, n), lt:range(0, r - 1), one:range(1, n)})[kind];
const evLbl = (kind, r) => ({eq:`P(X = ${r})`, ge:`P(X ≥ ${r})`, le:`P(X ≤ ${r})`, gt:`P(X > ${r})`, lt:`P(X &lt; ${r})`, one:'P(X ≥ 1)'})[kind];
const evWord = (kind, r) => ({eq:`exactly ${r}`, ge:`at least ${r}`, le:`at most ${r}`, gt:`more than ${r}`, lt:`fewer than ${r}`, one:'at least one'})[kind];

/* ---------- templates ---------- */
const T = {
  custom(o){ return o; },
  valid({xs, ps}){ const neg = ps.filter(p => p < 0), big = ps.filter(p => p > 1), S = ps.reduce((a, b) => a + b, 0), ok = !neg.length && !big.length && Math.abs(S - 1) < 1e-9;
    return {given:[`X: ${xs.join(', ')}`, `P(X): ${ps.map(p => fmt(p, 4)).join(', ')}`], find:'is this a probability distribution?', ph:'yes / no', ans:NaN, check:chkYN(ok), ansText:ok ? 'Yes' : 'No',
      steps:[`Two tests: (1) every P(X) is between 0 and 1; (2) ΣP(X) = 1. The values of X may be negative — only the probabilities may not.`,
        neg.length ? `Test 1 fails: ${neg.map(p => fmt(p, 4)).join(', ')} is negative` : big.length ? `Test 1 fails: ${big.map(p => fmt(p, 4)).join(', ')} is more than 1` : 'Test 1 passes: every probability lies between 0 and 1',
        `ΣP = ${ps.map(p => fmt(p, 4)).join(' + ')} = ${fmt(S, 4)}${Math.abs(S - 1) < 1e-9 ? ' ✓' : ' ≠ 1'}`, `Answer: <b>${ok ? 'Yes — a valid distribution' : 'No — not a probability distribution'}</b>`]}; },
  kfind({xs, cells, ask = {t:'k'}}){ const ab = cells.map(cellAB), A = ab.reduce((s, c) => s + c.a, 0), B = ab.reduce((s, c) => s + c.b, 0), k = (1 - B) / A, ps = ab.map(c => c.a * k + c.b);
    const set = ask.t === 'k' ? [] : xs.map((x, i) => i).filter(i => ({eq:xs[i] === ask.v, ge:xs[i] >= ask.v, le:xs[i] <= ask.v, gt:xs[i] > ask.v, lt:xs[i] < ask.v})[ask.t]);
    const val = ask.t === 'k' ? k : set.reduce((s, i) => s + ps[i], 0), lbl = ask.t === 'k' ? 'k' : evLbl(ask.t, ask.v);
    return {given:[table(['X', ...xs], [['P(X)', ...cells.map(pretty)]], {firstTxt:true})], find:lbl, ans:val, ansText:vS(val),
      steps:[`Write the table and use ΣP(X) = 1`, `${cells.map(pretty).join(' + ')} = 1`, `${nf(A)}k${B ? ` + ${nf(B)}` : ''} = 1 ⇒ k = ${nf(1 - B)}/${nf(A)} = <b>${fr(k)}</b>${fr(k).includes('/') ? ` = ${fmt(k, 4)}` : ''}`]
        .concat(ask.t === 'k' ? [] : [`So P(X): ${ps.map((p, i) => `${xs[i]} → ${nf(p)}`).join(', ')}`, `${lbl} = ${set.map(i => `P(${xs[i]})`).join(' + ')} = ${set.map(i => nf(ps[i])).join(' + ')} = ${nf(val)}`])
        .concat([`Answer: <b>${lbl} = ${vS(val)}</b>`])}; },
  ev({xs, ps, ask = 'E', unit = '', note}){ const xp = xs.map((x, i) => x * ps[i]), x2p = xs.map((x, i) => x * x * ps[i]), E = xp.reduce((a, b) => a + b, 0), E2 = x2p.reduce((a, b) => a + b, 0), V = E2 - E * E, S = Math.sqrt(V);
    const out = {E:[E], Var:[V], SD:[S], VS:[V, S], EVS:[E, V, S]}[ask], lab = {E:'E(X)', Var:'Var(X)', SD:'SD σ', VS:'Var(X), SD', EVS:'mean, variance, SD'}[ask];
    const st = [`Make the table with rows x, p, xp${ask === 'E' ? '' : ', x²p'}:` + table(['x', ...xs], [['p', ...ps.map(fr)], ['xp', ...xp.map(fr)]].concat(ask === 'E' ? [] : [['x²p', ...x2p.map(fr)]]), {firstTxt:true}),
      `Check Σp = ${fr(ps.reduce((a, b) => a + b, 0))} ✓`, `E(X) = Σxp = ${fr(E)}${fr(E).includes('/') ? ` ≈ ${fmt(E, 4)}` : ''}`];
    if (ask !== 'E') st.push(`E(X²) = Σx²p = ${fr(E2)}${fr(E2).includes('/') ? ` ≈ ${fmt(E2, 4)}` : ''}`, `Var(X) = E(X²) − [E(X)]² = ${fr(E2)} − (${fr(E)})² = ${fr(V)}${fr(V).includes('/') ? ` ≈ ${fmt(V, 4)}` : ''}`, `σ = √Var(X) = √${fmt(V, 4)} ≈ ${fmt(S, 4)}`);
    if (note) st.push(note);
    st.push(`Answer: <b>${ask === 'E' ? `E(X) = ${fr(E)}${fr(E).includes('/') ? ` ≈ ${fmt(E, 4)}` : ''}${unit}` : ask === 'Var' ? `Var(X) = ${vS(V)}` : ask === 'SD' ? `σ ≈ ${fmt(S, 4)}` : ask === 'VS' ? `Var(X) ≈ ${fmt(V, 4)}, σ ≈ ${fmt(S, 4)}` : `mean ${fmt(E, 4)}, Var ${fmt(V, 4)}, σ ≈ ${fmt(S, 4)}`}</b>`);
    return {given:[`X: ${xs.join(', ')}`, `P: ${ps.map(fr).join(', ')}`], find:lab, ans:out.length === 1 ? out[0] : NaN, check:out.length > 1 ? chkNums(out) : undefined, ph:out.length > 1 ? lab.replace('mean, variance, SD', 'mean, Var, SD') : undefined,
      ansText:out.map(v => fmt(v, 4)).join(', '), steps:st}; },
  bin({n, p, kind, r, what = 'successes', one, note}){ const q = 1 - p, set = binSet(n, kind, r), all = range(0, n), other = all.filter(k => !set.includes(k)), comp = kind !== 'eq' && other.length < set.length;
    const tm = k => nCr(n, k) * p ** k * q ** (n - k), ans = set.reduce((s, k) => s + tm(k), 0), use = comp ? other : set, lbl = evLbl(kind, r), sub = use.reduce((s, k) => s + tm(k), 0);
    const half = Math.abs(p - 0.5) < 1e-12, line = k => half ? `${Cn(n, k)} = ${nCr(n, k)}` : `${Cn(n, k)}${sq(pS(p))}<sup>${k}</sup>${sq(pS(q))}<sup>${n - k}</sup> = ${vS(tm(k))}`;
    return {given:[`n = ${n} trials`, `p = ${pS(p)} (success = ${one || what.replace(/s$/, '')})`, `${evWord(kind, r)}`], find:lbl, ans, ansText:vS(ans),
      steps:[`Let X = number of ${what}. The trials are Bernoulli trials: n = ${n}, p = ${pS(p)}, q = 1 − p = ${pS(q)} ⇒ X ~ B(${n}, ${pS(p)})`,
        `P(X = r) = ${Cn(n, 'r')} p<sup>r</sup> q<sup>${n}−r</sup>${half ? ` = ${Cn(n, 'r')}/2<sup>${n}</sup> = ${Cn(n, 'r')}/${2 ** n}` : ''}`,
        kind === 'one' ? `"At least one" = 1 − P(none) = 1 − q<sup>${n}</sup>` : comp ? `${lbl} needs ${set.length} terms; the complement needs ${other.length}: ${lbl} = 1 − P(X ∈ {${other.join(', ')}})` : `${lbl}: X ∈ {${set.join(', ')}}`,
        kind === 'one' ? `q<sup>${n}</sup> = (${pS(q)})<sup>${n}</sup> = ${vS(q ** n)}` : (half ? `${use.map(line).join(', ')} ⇒ sum = ${use.reduce((s, k) => s + nCr(n, k), 0)}/${2 ** n}` : use.map(line).join('; ')),
        comp || kind === 'one' ? `${lbl} = 1 − ${vS(sub)} = ${vS(ans)}` : `${lbl} = ${vS(ans)}`].concat(note ? [note] : []).concat([`Answer: <b>${lbl} = ${vS(ans)}</b>`])}; },
  binMV({n, p, ask = 'mvs', note}){ const q = 1 - p, m = n * p, v = n * p * q, s = Math.sqrt(v), out = {mvs:[m, v, s], mv:[m, v], ms:[m, s], m:[m], v:[v], s:[s]}[ask];
    return {given:[`n = ${n}`, `p = ${pS(p)}`], find:{mvs:'mean, variance, SD', mv:'mean and variance', ms:'mean and SD', m:'mean', v:'variance', s:'SD'}[ask], ph:out.length > 1 ? ask.split('').map(c => ({m:'mean', v:'var', s:'SD'})[c]).join(', ') : undefined,
      ans:out.length === 1 ? out[0] : NaN, check:out.length > 1 ? chkNums(out) : undefined, ansText:out.map(x => fmt(x, 4)).join(', '),
      steps:[`For B(n, p): mean = np, variance = npq, SD = √(npq); q = 1 − ${pS(p)} = ${pS(q)}`, `Mean = ${n} × ${pS(p)} = ${vS(m)}`, `Variance = ${n} × ${pS(p)} × ${pS(q)} = ${vS(v)}`, `SD = √${fmt(v, 4)} ≈ ${fmt(s, 4)}`]
        .concat(note ? [note] : []).concat([`Answer: <b>${out.map(x => fmt(x, 4)).join(', ')}</b>`])}; },
  binInv({m, v, r, note}){ const q = v / m, p = 1 - q, n = Math.round(m / p), ans = r == null ? NaN : nCr(n, r) * p ** r * q ** (n - r);
    return {given:[`mean np = ${fr(m)}`, `variance npq = ${fr(v)}`], find:r == null ? 'n and p' : `P(X = ${r})`, ans, check:r == null ? chkNums([n, p]) : undefined, ph:r == null ? 'n, p' : undefined, ansText:r == null ? `n = ${n}, p = ${fr(p)}` : vS(ans),
      steps:[`Divide: npq ÷ np = q ⇒ q = ${fr(v)} ÷ ${fr(m)} = ${fr(q)}`, `p = 1 − q = ${fr(p)}`, `n = np ÷ p = ${fr(m)} ÷ ${fr(p)} = ${n}`]
        .concat(r == null ? [] : [`P(X = ${r}) = ${Cn(n, r)}${sq(fr(p))}<sup>${r}</sup>${sq(fr(q))}<sup>${n - r}</sup> = ${nCr(n, r)} × ${fr(p ** r)} × ${fr(q ** (n - r))} = ${vS(ans)}`])
        .concat(note ? [note] : []).concat([`Answer: <b>${r == null ? `n = ${n}, p = ${fr(p)}` : `P(X = ${r}) = ${vS(ans)}`}</b>`])}; },
  atLeast({p, target, strict, what = 'success', note}){ const q = 1 - p; let n = 1; while (strict ? !(1 - q ** n > target + 1e-12) : !(1 - q ** n >= target - 1e-12)) n++;
    const rows = range(Math.max(1, n - 2), n).map(k => `n = ${k}: 1 − (${pS(q)})<sup>${k}</sup> = ${fmt(1 - q ** k, 4)} ${k === n ? '✓' : '✗'}`);
    return {given:[`p = ${pS(p)} per trial`, `P(at least one ${what}) ${strict ? '>' : '≥'} ${target}`], find:'smallest number of trials n', ph:'n', ans:n, ansText:String(n),
      steps:[`P(at least one) = 1 − P(none) = 1 − q<sup>n</sup>, q = ${pS(q)}`, `1 − (${pS(q)})<sup>n</sup> ${strict ? '>' : '≥'} ${target} ⇒ (${pS(q)})<sup>n</sup> ${strict ? '&lt;' : '≤'} ${fmt(1 - target, 4)}`, rows.join('; ')]
        .concat(note ? [note] : []).concat([`Answer: <b>n = ${n}</b> (at least ${n} trials)`])}; },
  pois({lam, x, kind = 'eq', pct, scale, note, what = 'events'}){ const P = poisPmf(lam, Math.max(x, 1) + 1), lbl = evLbl(kind, x);
    const up = kind === 'eq' ? [x] : kind === 'le' ? range(0, x) : kind === 'lt' ? range(0, x - 1) : kind === 'ge' ? range(0, x - 1) : range(0, x);   // ge/gt use the complement
    const sub = up.reduce((s, k) => s + P[k], 0), prob = kind === 'ge' || kind === 'gt' ? 1 - sub : sub, ans = pct ? prob * 100 : prob;
    const tl = k => `P(${k}) = e<sup>−λ</sup>λ<sup>${k}</sup>/${k}! = ${fmt(P[k], 4)}`;
    return {given:[scale || `λ = ${fmt(lam, 4)} ${what} on average`, evWord(kind, x)], find:pct ? `${lbl} as a %` : lbl, ans, unit:pct ? '%' : '', ansText:pct ? `${fmt(ans, 2)}%` : fmt(ans, 4),
      steps:[scale ? `λ must be for the same interval: ${scale}` : `Poisson with λ = ${fmt(lam, 4)} (mean = variance = λ)`, `P(X = x) = e<sup>−λ</sup>λ<sup>x</sup>/x!, with e<sup>−${fmt(lam, 4)}</sup> = ${fmt(Math.exp(-lam), 5)}`,
        kind === 'ge' || kind === 'gt' ? `No upper limit, so use the complement: ${lbl} = 1 − P(X ≤ ${kind === 'ge' ? x - 1 : x})` : `${lbl}: x ∈ {${up.join(', ')}}`,
        up.length ? up.map(tl).join('; ') : 'P(X ≤ −1) = 0',
        kind === 'ge' || kind === 'gt' ? `${lbl} = 1 − ${fmt(sub, 4)} = ${fmt(prob, 4)}` : `${lbl} = ${fmt(prob, 4)}`].concat(pct ? [`As a percentage: ${fmt(prob, 5)} × 100 = ${fmt(ans, 2)}%`] : []).concat(note ? [note] : [])
        .concat([`Answer: <b>${pct ? `${fmt(ans, 2)}%` : `${lbl} ≈ ${fmt(ans, 4)}`}</b>`])}; },
  nP({mu, sd, kind, a, b, N, pct, what = 'X', note, std}){ const zz = x => std ? x : zr((x - mu) / sd), zl = x => { const raw = (x - mu) / sd; return std ? '' : `z = (${x} − ${mu})/${sd} = ${Math.abs(raw - zr(raw)) < 1e-9 ? zf(raw) : `${fmt(raw, 4)} ≈ ${zf(zr(raw))}`}`; };
    let area, st = [std ? `Z is the standard normal variable: read Φ(z) = P(Z ≤ z), the area to the LEFT of z` : `X ~ N(μ = ${mu}, σ = ${sd}); convert with Z = (X − μ)/σ`], lbl;
    if (kind === 'lt' || kind === 'le'){ const z = zz(a); area = PHI(z); lbl = `P(${what} ${kind === 'lt' ? '&lt;' : '≤'} ${a})`; st.push(...(std ? [] : [zl(a)]), `${PhiLine(z)} (table)`, `${lbl} = Φ(${zf(z)}) = ${fix(area, 4)}${kind === 'le' ? ' (for a continuous variable ≤ and &lt; give the same area)' : ''}`); }
    else if (kind === 'gt' || kind === 'ge'){ const z = zz(a); area = r4(1 - PHI(z)); lbl = `P(${what} ${kind === 'gt' ? '>' : '≥'} ${a})`; st.push(...(std ? [] : [zl(a)]), `${PhiLine(z)} (table)`, `Right-hand area: ${lbl} = 1 − Φ(${zf(z)}) = 1 − ${fix(PHI(z), 4)} = ${fix(area, 4)}`); }
    else { const z1 = zz(a), z2 = zz(b); area = r4(PHI(z2) - PHI(z1)); lbl = `P(${a} &lt; ${what} &lt; ${b})`; st.push(...(std ? [] : [`${zl(a)}; ${zl(b)}`]), `${PhiLine(z2)}; ${PhiLine(z1)}`, `${lbl} = Φ(${zf(z2)}) − Φ(${zf(z1)}) = ${fix(PHI(z2), 4)} − ${fix(PHI(z1), 4)} = ${fix(area, 4)}`); }
    const ans = N ? N * area : pct ? area * 100 : area;
    if (N) st.push(`Expected number = ${N} × ${fix(area, 4)} = ${fmt(N * area, 2)} ≈ ${Math.round(N * area)}`); if (pct) st.push(`As a percentage: ${fix(area, 4)} × 100 = ${fmt(area * 100, 2)}%`);
    if (note) st.push(note);
    st.push(`Answer: <b>${N ? `about ${Math.round(N * area)}` : pct ? `${fmt(area * 100, 2)}%` : `${lbl} = ${fix(area, 4)}`}</b>`);
    return {given:std ? [`Z ~ N(0, 1)`] : [`μ = ${mu}`, `σ = ${sd}`].concat(N ? [`N = ${N}`] : []), find:N ? 'expected number' : pct ? 'percentage' : lbl, ans, unit:pct ? '%' : '', ansText:N ? `${fmt(ans, 1)} ≈ ${Math.round(ans)}` : pct ? `${fmt(ans, 2)}%` : fix(area, 4), steps:st}; },
  zs({mu, sd, x}){ const z = (x - mu) / sd;
    return {given:[`μ = ${mu}`, `σ = ${sd}`, `x = ${x}`], find:'z-score', ph:'z', ans:z, ansText:fmt(z, 4), steps:[`Z = (x − μ)/σ — how many SDs x is from the mean`, `Z = (${x} − ${mu})/${sd} = ${fmt(x - mu, 4)}/${sd}`, `Answer: <b>z = ${fmt(z, 4)}</b> (${z > 0 ? 'above' : z < 0 ? 'below' : 'at'} the mean)`]}; },
  xz({mu, sd, z}){ const x = mu + z * sd;
    return {given:[`μ = ${mu}`, `σ = ${sd}`, `z = ${z}`], find:'the data value x', ph:'x', ans:x, ansText:fmt(x, 4), steps:[`Z = (x − μ)/σ ⇒ x = μ + Zσ`, `x = ${mu} + (${z}) × ${sd} = ${mu} ${z < 0 ? '−' : '+'} ${fmt(Math.abs(z * sd), 4)}`, `Answer: <b>x = ${fmt(x, 4)}</b>`]}; },
  nInv({mu, sd, area, side = 'below', what = 'value', N}){ const left = side === 'below' ? area : r4(1 - area), B = zFor(left), x = mu + B.z * sd, lo = zr(B.z - 0.01), hi = zr(B.z + 0.01);
    return {given:[`μ = ${mu}`, `σ = ${sd}`, `${fmt(area * 100, 2)}% ${side} the ${what}`], find:`the ${what}`, ans:x, ansText:fmt(x, 2),
      steps:[side === 'below' ? `Area to the left of the ${what} = ${fix(left, 4)}` : `${fmt(area * 100, 2)}% above ⇒ area to the LEFT = 1 − ${fix(area, 4)} = ${fix(left, 4)}`,
        `Search the table body for ${fix(left, 4)}: Φ(${zf(lo)}) = ${fix(PHI(lo), 4)}, <b>Φ(${zf(B.z)}) = ${fix(B.v, 4)}</b>, Φ(${zf(hi)}) = ${fix(PHI(hi), 4)} ⇒ z = ${zf(B.z)}`,
        `x = μ + zσ = ${mu} ${B.z < 0 ? '−' : '+'} ${zf(Math.abs(B.z))} × ${sd} = ${fmt(x, 2)}`, `Answer: <b>${fmt(x, 2)}</b>`]}; },
  zList({xs, mu, sd, from = 1}){ const z = xs.map(x => (x - mu) / sd);
    return {given:[`μ = ${fmt(mu, 4)}, σ = ${fmt(sd, 4)}`, `x: ${xs.join(', ')}`], find:'z-score of each value (2 decimals)', ph:'e.g. -1.12, 0.46, …', ans:NaN, check:chkNums(z), ansText:z.map(v => fix(v, 2)).join(', '),
      steps:[`Z = (x − μ)/σ = (x − ${fmt(mu, 4)})/${fmt(sd, 4)} for each value`, table(['#', 'x', 'x − μ', 'z'], xs.map((x, i) => [from + i, x, fmt(x - mu, 4), fix(z[i], 2)])), `Below the mean ⇒ negative z; above ⇒ positive`, `Answer: <b>${z.map(v => fix(v, 2)).join(', ')}</b>`]}; },
  twoPct({x1, pb, x2, pa}){ const z1 = zFor(pb / 100).z, z2 = zFor(1 - pa / 100).z, s = (x2 - x1) / (z2 - z1), m = x1 - z1 * s;
    return {given:[`${fmt(pb, 2)}% below ${x1}`, `${fmt(pa, 2)}% above ${x2}`], find:'μ and σ', ph:'μ, σ', ans:NaN, check:chkNums([m, s]), ansText:`μ = ${fmt(m, 4)}, σ = ${fmt(s, 4)}`,
      steps:[`Below ${x1}: Φ(z₁) = ${fix(pb / 100, 4)} ⇒ table z₁ = ${zf(z1)}`, `Above ${x2}: left area = 1 − ${fix(pa / 100, 4)} = ${fix(1 - pa / 100, 4)} ⇒ z₂ = ${zf(z2)}`,
        `(${x1} − μ)/σ = ${zf(z1)} ⇒ μ ${z1 < 0 ? '−' : '+'} ${zf(Math.abs(z1))}σ = ${x1}; (${x2} − μ)/σ = ${zf(z2)} ⇒ μ ${z2 < 0 ? '−' : '+'} ${zf(Math.abs(z2))}σ = ${x2}`,
        `Subtract: ${zf(z2 - z1)}σ = ${x2 - x1} ⇒ σ = ${fmt(s, 4)}; μ = ${x1} ${z1 < 0 ? '+' : '−'} ${zf(Math.abs(z1))} × ${fmt(s, 4)} = ${fmt(m, 4)}`, `Answer: <b>μ = ${fmt(m, 4)}, σ = ${fmt(s, 4)}</b>`]}; },
  ztest({mu, sd, n, xbar}){ const se = sd / Math.sqrt(n), z = (xbar - mu) / se;
    return {given:[`claimed μ = ${mu}`, `σ = ${sd}`, `sample: n = ${n}, mean x̄ = ${xbar}`], find:'the test statistic z', ph:'z', ans:z, ansText:fmt(z, 4),
      steps:[`Conditions: n = ${n} > 30, random independent sample, σ known ⇒ a Z-test`, `SD of the sample mean = σ/√n = ${sd}/√${n} = ${sd}/${fmt(Math.sqrt(n), 4)} = ${fmt(se, 4)}`, `z = (x̄ − μ)/(σ/√n) = (${xbar} − ${mu})/${fmt(se, 4)} = ${fmt(z, 4)}`,
        `At the 5% level: |z| ${Math.abs(z) < 1.96 ? '&lt;' : '≥'} 1.96 ⇒ the claim is ${Math.abs(z) < 1.96 ? 'NOT rejected (the gap can be chance)' : 'rejected'}`, `Answer: <b>z = ${fmt(z, 4)}</b>`]}; },
};

/* ---------- examples: every book example and every Check-your-progress question ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || String(ans), steps}, o)});
const L4 = a => a.map(x => fmt(x, 4)).join(', ');
const EX = [
 // --- random variables and distributions
 {id:'r0', topic:'rv', src:'Book § 4.2', q:'A coin is tossed twice. Y = number of tails − number of heads. List all the values Y can take.', ...C('values of Y', NaN, ['S = {HH, HT, TH, TT}', 'Y(TT) = 2 − 0 = 2; Y(HT) = Y(TH) = 1 − 1 = 0; Y(HH) = 0 − 2 = −2', 'Many random variables can be defined on one sample space (X = heads gives 0, 1, 2)', 'Answer: <b>{−2, 0, 2}</b>'], {check:chkSet(['-2', '0', '2']), ph:'e.g. -2, 0, 2', ansText:'{−2, 0, 2}'})},
 {id:'r1', topic:'rv', src:'Book Ex 1', q:'Rajat rolls a die: he wins ₹5 for an even number and loses ₹2 for an odd number. X = amount won. Write the range of X.', ...C('range of X', NaN, ['S = {1, 2, 3, 4, 5, 6}', 'X(2) = X(4) = X(6) = 5; X(1) = X(3) = X(5) = −2 (a loss is negative)', 'Each outcome gets exactly one real number ⇒ X is a function on S, a random variable', 'Answer: <b>range {5, −2}</b>'], {check:chkSet(['5', '-2']), ph:'e.g. 5, -2', ansText:'{5, −2}'})},
 {id:'r2', topic:'rv', src:'Book Ex 2', q:'A coin is tossed three times. Write the probability distribution of X = number of heads (give P(0), P(1), P(2), P(3)).', ...C('P(X = 0), …, P(X = 3)', NaN, ['S = {HHH, HHT, HTH, THH, HTT, THT, TTH, TTT}: 8 equally likely outcomes', 'X = 0: TTT (1); X = 1: HTT, THT, TTH (3); X = 2: HHT, HTH, THH (3); X = 3: HHH (1)', table(['X', 0, 1, 2, 3], [['P(X)', '1/8', '3/8', '3/8', '1/8']], {firstTxt:true}), 'Check: 1/8 + 3/8 + 3/8 + 1/8 = 1 ✓ (the book says "throws of a die" — it means tosses of a coin)', 'Answer: <b>1/8, 3/8, 3/8, 1/8</b>'], {check:chkNums([1 / 8, 3 / 8, 3 / 8, 1 / 8]), ph:'P(0), P(1), P(2), P(3)', ansText:'1/8, 3/8, 3/8, 1/8'})},
 {id:'r4', topic:'rv', src:'Book Ex 4', q:'A lot of 20 baskets has 6 defective. Two are drawn without replacement. Give the distribution of X = number of defective baskets (P(0), P(1), P(2)).', ...C('P(0), P(1), P(2)', NaN, ['Without replacement the second fraction changes', 'P(0) = 14/20 × 13/19 = 182/380', 'P(1) = 14/20 × 6/19 + 6/20 × 14/19 = 168/380 (good-bad or bad-good)', 'P(2) = 6/20 × 5/19 = 30/380; check (182 + 168 + 30)/380 = 1 ✓', 'Answer: <b>182/380, 168/380, 30/380</b> (= 91/190, 42/95, 3/38)'], {check:chkNums([182 / 380, 168 / 380, 30 / 380]), ph:'P(0), P(1), P(2)', ansText:'182/380, 168/380, 30/380'})},
 {id:'r6a', topic:'rv', src:'Book Ex 6(a)', q:'X = hours of TV watched: P(X = x) = 0.2 if x = 0; kx if x = 1 or 2; k(5 − x) if x = 3. Find k.', tpl:T.kfind, p:{xs:[0, 1, 2, 3], cells:['0.2', 'k', '2k', 'k(5-3)']}},
 {id:'r6b', topic:'rv', src:'Book Ex 6(b)', q:'Same TV table: find P(the person watches exactly 2 hours).', tpl:T.kfind, p:{xs:[0, 1, 2, 3], cells:['0.2', 'k', '2k', 'k(5-3)'], ask:{t:'eq', v:2}}},
 {id:'r6c', topic:'rv', src:'Book Ex 6(c)', q:'Same TV table: find P(at least 2 hours).', tpl:T.kfind, p:{xs:[0, 1, 2, 3], cells:['0.2', 'k', '2k', 'k(5-3)'], ask:{t:'ge', v:2}}},
 {id:'r6d', topic:'rv', src:'Book Ex 6(d)', q:'Same TV table: find P(at most 2 hours).', tpl:T.kfind, p:{xs:[0, 1, 2, 3], cells:['0.2', 'k', '2k', 'k(5-3)'], ask:{t:'le', v:2}}},
 {id:'q1', topic:'rv', src:'CYP Q1', q:'Which are NOT probability distributions? (a) X: −1, 0, 1, 2 with P 0.1, 0.8, 0.001, 0.2 (b) X: 1, 2, 3, 4, 5 with P 0.1, 0.4, 0.05, −0.2, 0.2 (c) X: −2, 2, 5 with P 0.5, 0.2, 0.3', ...C('tables that are not distributions', NaN, ['Valid ⇔ every P between 0 and 1 AND ΣP = 1', '(a) ΣP = 0.1 + 0.8 + 0.001 + 0.2 = 1.101 ≠ 1 ⇒ not valid', '(b) P(4) = −0.2 is negative ⇒ not valid', '(c) all between 0 and 1, ΣP = 1 ⇒ valid (negative X values are allowed)', 'Answer: <b>(a) and (b)</b>'], {check:chkOpt(['a', 'b']), ph:'e.g. a, b', ansText:'(a) and (b)'})},
 {id:'q2', topic:'rv', src:'CYP Q2', q:'A bag has 2 black pens and 1 red pen. A pen is drawn, its colour noted and put back; this is done twice. X = number of red pens. Give P(0), P(1), P(2).', ...C('P(0), P(1), P(2)', NaN, ['Put back ⇒ independent draws, P(red) = 1/3, P(black) = 2/3 each time', 'P(0) = 2/3 × 2/3 = 4/9', 'P(1) = 1/3 × 2/3 + 2/3 × 1/3 = 4/9; P(2) = 1/3 × 1/3 = 1/9', 'Check 4/9 + 4/9 + 1/9 = 1 ✓ (this is B(2, 1/3))', 'Answer: <b>4/9, 4/9, 1/9</b>'], {check:chkNums([4 / 9, 4 / 9, 1 / 9]), ph:'P(0), P(1), P(2)', ansText:'4/9, 4/9, 1/9'})},
 {id:'q6a', topic:'rv', src:'CYP Q6(a)', q:'X = hours a student studies: P = 0.1 if x = 0; kx if x = 1, 2; k(5 − x) if x = 3, 4. Find k.', tpl:T.kfind, p:{xs:[0, 1, 2, 3, 4], cells:['0.1', 'k', '2k', 'k(5-3)', 'k(5-4)']}},
 {id:'q6b', topic:'rv', src:'CYP Q6(b)', q:'Same study table: P(the student studied at least two hours)?', tpl:T.kfind, p:{xs:[0, 1, 2, 3, 4], cells:['0.1', 'k', '2k', 'k(5-3)', 'k(5-4)'], ask:{t:'ge', v:2}}},
 {id:'q6c', topic:'rv', src:'CYP Q6(b)', q:'Same study table: P(exactly two hours)?', tpl:T.kfind, p:{xs:[0, 1, 2, 3, 4], cells:['0.1', 'k', '2k', 'k(5-3)', 'k(5-4)'], ask:{t:'eq', v:2}}},
 {id:'q6d', topic:'rv', src:'CYP Q6(b)', q:'Same study table: P(at most two hours)?', tpl:T.kfind, p:{xs:[0, 1, 2, 3, 4], cells:['0.1', 'k', '2k', 'k(5-3)', 'k(5-4)'], ask:{t:'le', v:2}}},
 {id:'s1', topic:'rv', src:'Practice', q:'Which table is a probability distribution? (a) P: 0.4, 0.4, 0.3 (b) X: −1, 0, 1 with P 0.6, −0.1, 0.5 (c) X: −2, 0, 2 with P 0.25, 0.5, 0.25 (d) P: 0.7, 0.2', ...C('option', NaN, ['(a) ΣP = 1.1 ✗', '(b) a negative probability ✗', '(d) ΣP = 0.9 ✗', '(c) every P between 0 and 1 and ΣP = 1 ✓', 'Answer: <b>(c)</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 {id:'s2', topic:'rv', src:'Practice', q:'P(X = x) = k/x for x = 1, 2, 3. Find k.', tpl:T.kfind, p:{xs:[1, 2, 3], cells:['k', 'k/2', 'k/3']}},
 {id:'s3', topic:'rv', src:'Practice', q:'Discrete or continuous? "The time taken by a student to run 100 m."', ...C('type', NaN, ['Time is MEASURED and can take any value in an interval (12.3 s, 12.31 s, …)', 'Counts (heads, absentees, cars sold) are discrete', 'Answer: <b>continuous</b>'], {check:chkDC(false), ph:'discrete / continuous', ansText:'continuous'})},
 {id:'s4', topic:'rv', src:'Practice', q:'Discrete or continuous? "The number of defective bulbs in a box of 50."', ...C('type', NaN, ['It is COUNTED: 0, 1, 2, …, 50 — separate values with gaps', 'Answer: <b>discrete</b>'], {check:chkDC(true), ph:'discrete / continuous', ansText:'discrete'})},
 // --- expectation and variance
 {id:'v3', topic:'ev', src:'Book Ex 3', q:'A coin is tossed twice; X = number of heads. Find E(X).', tpl:T.ev, p:{xs:[0, 1, 2], ps:[1 / 4, 1 / 2, 1 / 4]}},
 {id:'v4', topic:'ev', src:'Book Ex 4', q:'For the defective baskets of Ex 4 (P = 182/380, 168/380, 30/380 for X = 0, 1, 2) find E(X).', tpl:T.ev, p:{xs:[0, 1, 2], ps:[182 / 380, 168 / 380, 30 / 380], note:'E(X) = 228/380 = 0.6 — a mean need not be a value X can take'}},
 {id:'v47', topic:'ev', src:'Book p 4.7 (slip)', q:'X: 1, 2, 3, 4 with P 1/7, 3/7, 2/7, 1/7 and Y: −1, 0, 4, 5 with P 1/7, 2/7, 3/7, 1/7. Find E(X) and E(Y).', ...C('E(X), E(Y)', NaN, ['E(X) = (1 + 6 + 6 + 4)/7 = 17/7 ≈ 2.43', 'E(Y) = (−1 + 0 + 12 + 5)/7 = 16/7 ≈ 2.29', 'The book prints E(X) = 17/7 = 2.71 and says the two means are equal — both slips (17/7 is 2.43, and 16/7 ≠ 17/7). The idea is right: equal means can hide different spreads.', 'Answer: <b>E(X) = 17/7 ≈ 2.43, E(Y) = 16/7 ≈ 2.29</b>'], {check:chkNums([17 / 7, 16 / 7]), ph:'E(X), E(Y)', ansText:'17/7, 16/7'})},
 {id:'v5', topic:'ev', src:'Book Ex 5', q:'Marks of 20 students: 14, 17, 25, 14, 21, 17, 17, 19, 18, 26, 18, 17, 17, 26, 19, 21, 21, 25, 14, 19. One student is picked at random; X = marks. Find the mean, variance and SD.', tpl:T.ev, p:{xs:[14, 17, 18, 19, 21, 25, 26], ps:[3, 5, 2, 3, 3, 2, 2].map(f => f / 20), ask:'EVS', note:'Frequencies 3, 5, 2, 3, 3, 2, 2 ⇒ p = f/20. The book rounds Var to 13.9 (exact 5555/400 = 13.8875).'}},
 {id:'v6e', topic:'ev', src:'Book Ex 6(e)', q:'TV hours (k = 4/25): X = 0, 1, 2, 3 with P 0.2, 4/25, 8/25, 8/25. Find E(X).', tpl:T.ev, p:{xs:[0, 1, 2, 3], ps:[0.2, 4 / 25, 8 / 25, 8 / 25]}},
 {id:'v6f', topic:'ev', src:'Book Ex 6(f)', q:'Same TV table: find Var(X) and the standard deviation.', tpl:T.ev, p:{xs:[0, 1, 2, 3], ps:[0.2, 4 / 25, 8 / 25, 8 / 25], ask:'VS', note:'Var = 108/25 − (44/25)² = 764/625; the book prints σ ≈ 1.1'}},
 {id:'q3', topic:'ev', src:'CYP Q3', q:'A die has 1 on three faces, 2 on two faces and 5 on one face. Find the mean of the number thrown.', tpl:T.ev, p:{xs:[1, 2, 5], ps:[3 / 6, 2 / 6, 1 / 6]}},
 {id:'q8', topic:'ev', src:'CYP Q8', q:'A pair of dice is thrown; X = sum of the numbers. Find E(X).', tpl:T.ev, p:{xs:range(2, 12), ps:[1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map(f => f / 36), note:'Short cut: E(first) + E(second) = 3.5 + 3.5'}},
 {id:'q9', topic:'ev', src:'CYP Q9', q:'Find the variance of a Bernoulli random variable with probability of success 0.6.', tpl:T.ev, p:{xs:[0, 1], ps:[0.4, 0.6], ask:'Var', note:'In general Var = p − p² = pq = 0.6 × 0.4'}},
 {id:'q11', topic:'ev', src:'CYP Q11', q:'What is the expected number of tails in one throw of a fair coin?', tpl:T.ev, p:{xs:[0, 1], ps:[0.5, 0.5]}},
 {id:'s5', topic:'ev', src:'Practice (Ex 1)', q:'In Rajat\'s game (win ₹5 on even, lose ₹2 on odd), find his expected gain per roll.', tpl:T.ev, p:{xs:[-2, 5], ps:[0.5, 0.5], unit:' rupees', note:'Positive ⇒ the game is good for Rajat in the long run'}},
 {id:'s6', topic:'ev', src:'Practice', q:'A stall charges ₹8 a game; you get ₹36 if two dice show a double. Find your expected gain per game (net of the fee).', tpl:T.ev, p:{xs:[-8, 28], ps:[5 / 6, 1 / 6], unit:' rupees', note:'Negative ⇒ the stall gains ₹2 a game on average; a fair prize would be ₹48'}},
 {id:'s7', topic:'ev', src:'Practice', q:'X takes 1, 2, 3, 4 with P(X = x) = kx. Find k, E(X) and Var(X).', ...C('k, E(X), Var(X)', NaN, ['k + 2k + 3k + 4k = 10k = 1 ⇒ k = 0.1', 'E(X) = 0.1(1 + 4 + 9 + 16) = 3', 'E(X²) = 0.1(1 + 8 + 27 + 64) = 10', 'Var = 10 − 3² = 1', 'Answer: <b>k = 0.1, E(X) = 3, Var(X) = 1</b>'], {check:chkNums([0.1, 3, 1]), ph:'k, E, Var', ansText:'0.1, 3, 1'})},
 {id:'s8', topic:'ev', src:'Practice', q:'E(X) = 2 and E(X²) = 5. Find the standard deviation of X.', ...C('σ', 1, ['Var = E(X²) − [E(X)]² = 5 − 4 = 1 (not 5 − 2)', 'σ = √1', 'Answer: <b>σ = 1</b>'])},
 // --- binomial
 {id:'b7', topic:'bin', src:'Book Ex 7', q:'Write the binomial distribution B(4, 2/3): give P(0), P(1), P(2), P(3), P(4).', ...C('P(0) … P(4)', NaN, ['n = 4, p = 2/3, q = 1/3: P(r) = <sup>4</sup>C<sub>r</sub>(2/3)<sup>r</sup>(1/3)<sup>4−r</sup> = <sup>4</sup>C<sub>r</sub> × 2<sup>r</sup>/81', '<sup>4</sup>C<sub>r</sub> = 1, 4, 6, 4, 1 and 2<sup>r</sup> = 1, 2, 4, 8, 16', table(['r', 0, 1, 2, 3, 4], [['P', '1/81', '8/81', '24/81', '32/81', '16/81']], {firstTxt:true}), 'Check: (1 + 8 + 24 + 32 + 16)/81 = 1 ✓', 'Answer: <b>1/81, 8/81, 24/81, 32/81, 16/81</b>'], {check:chkNums([1, 8, 24, 32, 16].map(v => v / 81)), ph:'P(0), …, P(4)', ansText:'1/81, 8/81, 24/81, 32/81, 16/81'})},
 {id:'b7m', topic:'bin', src:'Book Ex 7 (slip)', q:'For B(4, 2/3) find the mean, variance and standard deviation.', tpl:T.binMV, p:{n:4, p:2 / 3, note:'Σ rP = 216/81 = 8/3 and Σ r²P − (8/3)² = 8/9 agree with np and npq. The book rounds Var to 0.9 first and prints SD 0.95; √(8/9) = 0.9428.'}},
 {id:'b8a', topic:'bin', src:'Book Ex 8(a)', q:'A fair coin is tossed 9 times. Find P(exactly five tails).', tpl:T.bin, p:{n:9, p:0.5, kind:'eq', r:5, what:'tails'}},
 {id:'b8b', topic:'bin', src:'Book Ex 8(b)', q:'A fair coin is tossed 9 times. Find P(at least five tails).', tpl:T.bin, p:{n:9, p:0.5, kind:'ge', r:5, what:'tails'}},
 {id:'b8c', topic:'bin', src:'Book Ex 8(c) (slip)', q:'A fair coin is tossed 9 times. Find P(at most five tails).', tpl:T.bin, p:{n:9, p:0.5, kind:'le', r:5, what:'tails', note:'The book writes 1 − 131/512; P(X ≥ 6) = (84 + 36 + 9 + 1)/512 = 130/512. Its final 382/512 is right.'}},
 {id:'b9', topic:'bin', src:'Book Ex 9', q:'Lot of 20 baskets, 6 defective; 2 drawn WITH replacement. Give the distribution of X = defectives (P(0), P(1), P(2)).', ...C('P(0), P(1), P(2)', NaN, ['With replacement p stays 6/20 = 0.3 ⇒ Bernoulli trials, n = 2, q = 0.7', 'P(0) = 0.7² = 0.49', 'P(1) = <sup>2</sup>C<sub>1</sub>(0.3)(0.7) = 0.42; P(2) = 0.3² = 0.09', 'Check 0.49 + 0.42 + 0.09 = 1 ✓', 'Answer: <b>0.49, 0.42, 0.09</b>'], {check:chkNums([0.49, 0.42, 0.09]), ph:'P(0), P(1), P(2)', ansText:'0.49, 0.42, 0.09'})},
 {id:'b9m', topic:'bin', src:'Book Ex 9 (slip)', q:'For the with-replacement draw of Ex 9 (n = 2, p = 0.3) find E(X) and Var(X).', tpl:T.binMV, p:{n:2, p:0.3, ask:'mv', note:'The book uses n = 4 here and prints 1.2 and 0.84. With n = 2: 0.6 and 0.42 (0.6 also matches E(X) of Ex 4).'}},
 {id:'b10', topic:'bin', src:'Book Ex 10', q:'Rohit hits a target with probability 2/3. At least how many shots must he take so that P(at least one hit) ≥ 0.99?', tpl:T.atLeast, p:{p:2 / 3, target:0.99, what:'hit', note:'3<sup>4</sup> = 81 &lt; 100 ≤ 3<sup>5</sup> = 243. The book\'s last line says "hit the target at least 5 times" — it means SHOOT at least 5 times.'}},
 {id:'b11', topic:'bin', src:'Book Ex 11', q:'Sonal and Anannya throw a die in turn; the first to get a 1 wins. Sonal starts. Find each one\'s probability of winning.', ...C('Sonal, Anannya', NaN, ['p = 1/6, q = 5/6 per throw', 'Sonal wins on throw 1, 3, 5, …: 1/6 + (5/6)²(1/6) + (5/6)⁴(1/6) + …', 'Infinite GP: a = 1/6, r = 25/36 ⇒ S = a/(1 − r) = (1/6)/(11/36) = 6/11', 'Anannya = 1 − 6/11 = 5/11', 'Answer: <b>Sonal 6/11, Anannya 5/11</b>'], {check:chkNums([6 / 11, 5 / 11]), ph:'Sonal, Anannya', ansText:'6/11, 5/11'})},
 {id:'b12', topic:'bin', src:'Book Ex 12 (slip)', q:'A die is thrown until three 5s appear. Find P(the third 5 comes on the 7th throw).', ...C('probability', 3125 / 93312, ['Exactly two 5s in the first 6 throws AND a 5 on the 7th (independent)', 'P(two 5s in 6) = <sup>6</sup>C<sub>2</sub>(1/6)²(5/6)⁴ = 15 × 625/46656 = 3125/15552', 'Multiply by P(5 on the 7th) = 1/6', 'The book stops at 3125/15552 and leaves out the last factor 1/6', 'Answer: <b>3125/93312 ≈ 0.0335</b>'], {ansText:'3125/93312 ≈ 0.0335'})},
 {id:'q4a', topic:'bin', src:'CYP Q4(i)', q:'Raheem tosses a fair coin 10 times. Find P(exactly 6 heads).', tpl:T.bin, p:{n:10, p:0.5, kind:'eq', r:6, what:'heads'}},
 {id:'q4b', topic:'bin', src:'CYP Q4(ii)', q:'Raheem tosses a fair coin 10 times. Find P(at least 6 heads).', tpl:T.bin, p:{n:10, p:0.5, kind:'ge', r:6, what:'heads'}},
 {id:'q4c', topic:'bin', src:'CYP Q4(iii)', q:'Raheem tosses a fair coin 10 times. Find P(at most 6 heads).', tpl:T.bin, p:{n:10, p:0.5, kind:'le', r:6, what:'heads'}},
 {id:'q5', topic:'bin', src:'CYP Q5', q:'Find the probability of getting a 5 exactly twice in 7 throws of a fair die.', tpl:T.bin, p:{n:7, p:1 / 6, kind:'eq', r:2, what:'fives'}},
 {id:'q7', topic:'bin', src:'CYP Q7', q:'How many times must Sumit toss a fair coin so that P(at least one head) is more than 90%?', tpl:T.atLeast, p:{p:0.5, target:0.9, strict:true, what:'head'}},
 {id:'q10', topic:'bin', src:'CYP Q10', q:'The mean and variance of a binomial distribution are 4/3 and 8/9. Find P(X = 1).', tpl:T.binInv, p:{m:4 / 3, v:8 / 9, r:1}},
 {id:'s9', topic:'bin', src:'Practice', q:'The mean and variance of a binomial distribution are 6 and 2. Find P(X = 8).', tpl:T.binInv, p:{m:6, v:2, r:8}},
 {id:'s10', topic:'bin', src:'Practice', q:'10% of a machine\'s pens are faulty. 5 pens are picked at random. Find P(at most one is faulty).', tpl:T.bin, p:{n:5, p:0.1, kind:'le', r:1, what:'faulty pens'}},
 {id:'s11', topic:'bin', src:'Practice', q:'10% of a machine\'s pens are faulty. 5 pens are picked at random. Find P(at least one is faulty).', tpl:T.bin, p:{n:5, p:0.1, kind:'one', r:1, what:'faulty pens'}},
 {id:'s12', topic:'bin', src:'Practice', q:'A student guesses all 5 questions of a 4-option MCQ test. Find P(at least 4 right).', tpl:T.bin, p:{n:5, p:0.25, kind:'ge', r:4, what:'right answers'}},
 {id:'s13', topic:'bin', src:'Practice (case)', q:'A vaccine protects 80% of the people who take it; 6 people take it. Find P(exactly 5 are protected).', tpl:T.bin, p:{n:6, p:0.8, kind:'eq', r:5, what:'protected people'}},
 {id:'s14', topic:'bin', src:'Practice (case)', q:'Same vaccine (p = 0.8, n = 6): find P(at least 5 are protected).', tpl:T.bin, p:{n:6, p:0.8, kind:'ge', r:5, what:'protected people'}},
 {id:'s15', topic:'bin', src:'Practice (case)', q:'Same vaccine (p = 0.8, n = 6): find the expected number protected and the SD.', tpl:T.binMV, p:{n:6, p:0.8, ask:'ms'}},
 {id:'s16', topic:'bin', src:'Practice', q:'Can a binomial distribution have mean 4 and variance 5? (a) yes, n = 20 (b) yes, p = 0.2 (c) no, q would be 5/4 (d) no, n must be 4', ...C('option', NaN, ['q = variance ÷ mean = 5/4', 'q is a probability, so q ≤ 1: impossible', 'For a binomial the variance npq is always less than the mean np', 'Answer: <b>(c)</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 // --- Poisson
 {id:'p13a', topic:'poi', src:'Book Ex 13', q:'Horse-kick deaths in 200 corps-years: 0, 1, 2, 3, 4 deaths happened 109, 65, 22, 3, 1 times. Find λ (the mean number of deaths per corps-year).', ...C('λ', 0.61, ['λ = mean = Σkf/Σf', 'Σkf = 0 × 109 + 1 × 65 + 2 × 22 + 3 × 3 + 4 × 1 = 122; Σf = 200', 'λ = 122/200', 'Answer: <b>λ = 0.61</b>'])},
 {id:'p13b', topic:'poi', src:'Book Ex 13', q:'With λ = 0.61, find the Poisson expected counts 200 × P(k) for k = 0, 1, 2, 3, 4 (1 decimal) and compare with 109, 65, 22, 3, 1.', ...C('200·P(0), …, 200·P(4)', NaN, ['e<sup>−0.61</sup> = 0.5434; P(k + 1) = P(k) × 0.61/(k + 1)', 'P(k) = 0.5434, 0.3314, 0.1011, 0.0206, 0.0031', '200 × P(k) = 108.7, 66.3, 20.2, 4.1, 0.6', 'Close to the observed 109, 65, 22, 3, 1 ⇒ the Poisson model fits (the book rounds to 108, 66, 20, 4, 1)', 'Answer: <b>108.7, 66.3, 20.2, 4.1, 0.6</b>'], {check:chkNums([0, 1, 2, 3, 4].map(k => 200 * Math.exp(-0.61) * 0.61 ** k / fact(k)), 0.06), ph:'5 numbers', ansText:'108.7, 66.3, 20.2, 4.1, 0.6'})},
 {id:'p14a', topic:'poi', src:'Book Ex 14(a)', q:'On average 3.2 cyclists use a track each hour (Poisson). Find P(2 or fewer cyclists in an hour).', tpl:T.pois, p:{lam:3.2, x:2, kind:'le', what:'cyclists an hour', note:'The book adds rounded terms (0.041 + 0.13 + 0.21) and prints 0.381'}},
 {id:'p14b', topic:'poi', src:'Book Ex 14(b)', q:'Same track (λ = 3.2): find P(3 or more cyclists in an hour).', tpl:T.pois, p:{lam:3.2, x:3, kind:'ge', what:'cyclists an hour', note:'The book prints 0.619 (from its rounded 0.381)'}},
 {id:'p14c', topic:'poi', src:'Book Ex 14', q:'Same track: state the mean and the variance of X.', ...C('mean, variance', NaN, ['For a Poisson distribution mean = variance = λ', 'λ = 3.2', 'Answer: <b>mean 3.2, variance 3.2</b>'], {check:chkNums([3.2, 3.2]), ph:'mean, variance', ansText:'3.2, 3.2'})},
 {id:'p15', topic:'poi', src:'Book Ex 15 (slip)', q:'A river overflows twice in 10 years on average (Poisson). Find P(3 or fewer floods in a 10-year period).', tpl:T.pois, p:{lam:2, x:3, kind:'le', what:'floods per 10 years', note:'The solution says "every 50 years" — the question says 10 years; λ = 2 is right'}},
 {id:'p16a', topic:'poi', src:'Book Ex 16(a)', q:'Passengers arrive at an airport at 30 an hour (Poisson). Find the expected number of arrivals in the first 10 minutes.', ...C('λ for 10 minutes', 5, ['Scale the rate to the interval asked', '10 minutes = 10/60 = 1/6 hour', 'λ = 30 × 1/6', 'Answer: <b>5 arrivals</b>'])},
 {id:'p16b', topic:'poi', src:'Book Ex 16(b)', q:'Same airport: find P(exactly 4 arrivals in the first 10 minutes).', tpl:T.pois, p:{lam:5, x:4, kind:'eq', scale:'30 per hour × 1/6 hour = 5', note:'The book prints 0.176'}},
 {id:'p16c', topic:'poi', src:'Book Ex 16(c)', q:'Same airport: find P(4 or fewer arrivals in the first 10 minutes).', tpl:T.pois, p:{lam:5, x:4, kind:'le', scale:'30 per hour × 1/6 hour = 5'}},
 {id:'p16d', topic:'poi', src:'Book Ex 16(d) (unfinished)', q:'Same airport: 8 passengers arrived in the first 10 minutes. Find P(10 or more arrive in the whole hour).', ...C('probability', 1 - 26 * Math.exp(-25), ['Arrivals in different intervals are independent: we need at least 10 − 8 = 2 in the last 50 minutes', 'λ for 50 minutes = 30 × 50/60 = 25', 'P(X ≥ 2) = 1 − [P(0) + P(1)] = 1 − e<sup>−25</sup>(1 + 25) = 1 − 26e<sup>−25</sup>', 'e<sup>−25</sup> ≈ 1.39 × 10<sup>−11</sup>, so the probability is 0.9999999996 (the book leaves it unfinished)', 'Answer: <b>≈ 1</b> (practically certain)'], {ansText:'≈ 1 (0.9999999996)'})},
 {id:'q12', topic:'poi', src:'CYP Q12', q:'A call centre gets on average 4.5 calls per 5 minutes; each executive handles one call per 5 minutes; extra calls wait. Fewest executives so that calls wait at most 10% of the time?', ...C('number of executives', 7, ['With k executives a call waits when X > k: need P(X > k) ≤ 0.10, i.e. P(X ≤ k) ≥ 0.90', 'λ = 4.5, e<sup>−4.5</sup> = 0.011109; cumulative P(X ≤ k): k = 5: 0.7029; k = 6: 0.8311; k = 7: 0.9134', 'k = 6: wait 16.9% ✗; k = 7: wait 8.66% ✓', 'Answer: <b>7 executives</b>'])},
 {id:'q13', topic:'poi', src:'CYP Q13', q:'On average 1.6 trucks reach a crossing per minute (Poisson). Find P(3 or more trucks in a minute).', tpl:T.pois, p:{lam:1.6, x:3, kind:'ge', what:'trucks a minute'}},
 {id:'q14', topic:'poi', src:'CYP Q14', q:'Errors per test area of a disk: Poisson with λ = 0.2. What percentage of test areas have 2 or fewer errors?', tpl:T.pois, p:{lam:0.2, x:2, kind:'le', pct:true, what:'errors per test area'}},
 {id:'q15', topic:'poi', src:'CYP Q15', q:'In a Poisson distribution the mean is 2. What is the variance?', ...C('variance', 2, ['For a Poisson distribution mean = variance = λ', 'λ = 2', 'Answer: <b>variance = 2</b>'])},
 {id:'q16', topic:'poi', src:'CYP Q16', q:'3% of a company\'s bulbs are defective. Using Poisson, find P(no defective bulb among 100). (Use e<sup>−3</sup> = 0.05.)', ...C('P(X = 0)', 0.05, ['Rare event, large n ⇒ Poisson with λ = np = 100 × 0.03 = 3', 'P(X = 0) = e<sup>−3</sup>3<sup>0</sup>/0! = e<sup>−3</sup>', 'Use the given value e<sup>−3</sup> = 0.05 (more exactly 0.0498)', 'Answer: <b>0.05</b>'])},
 {id:'q17', topic:'poi', src:'CYP Q17 (key slip)', q:'The mortality rate of a disease is 0.007. Using Poisson, find P(2 deaths in a group of 400 people).', tpl:T.pois, p:{lam:2.8, x:2, kind:'eq', scale:'λ = np = 400 × 0.007 = 2.8', note:'The book key prints 0.235 — that comes from cutting e<sup>−2.8</sup> to 0.06; with e<sup>−2.8</sup> = 0.0608 the answer is 0.238'}},
 {id:'q18', topic:'poi', src:'CYP Q18', q:'An ice-cream parlour gets 4 customers a minute on average (Poisson). Find P(exactly 16 customers in a 4-minute period).', tpl:T.pois, p:{lam:16, x:16, kind:'eq', scale:'4 per minute × 4 minutes = 16 (not 4!)'}},
 {id:'s17', topic:'poi', src:'Practice', q:'2% of the items made by a machine are defective. Using Poisson, find P(at most 2 defectives in a box of 200).', tpl:T.pois, p:{lam:4, x:2, kind:'le', scale:'λ = np = 200 × 0.02 = 4'}},
 {id:'s18', topic:'poi', src:'Practice', q:'X is Poisson and P(X = 1) = P(X = 2). Find P(X = 0).', ...C('P(X = 0)', Math.exp(-2), ['e<sup>−λ</sup>λ = e<sup>−λ</sup>λ²/2 ⇒ λ = 2', 'P(X = 0) = e<sup>−2</sup>', 'Answer: <b>e<sup>−2</sup> ≈ 0.1353</b>'], {ansText:'e^−2 ≈ 0.1353'})},
 {id:'s19', topic:'poi', src:'Practice (case)', q:'A book has 2 misprints per page on average (Poisson). Find P(a page has at most one misprint).', tpl:T.pois, p:{lam:2, x:1, kind:'le', what:'misprints a page'}},
 {id:'s20', topic:'poi', src:'Practice (case)', q:'Same book: find P(exactly 4 misprints in 3 pages).', tpl:T.pois, p:{lam:6, x:4, kind:'eq', scale:'2 per page × 3 pages = 6'}},
 {id:'s21', topic:'poi', src:'Practice', q:'A Poisson variable has mean 9. Find its standard deviation.', ...C('SD', 3, ['Variance = mean = 9', 'SD = √9', 'Answer: <b>3</b>'])},
 // --- normal
 {id:'n17', topic:'nor', src:'Book Ex 17', q:'Lengths (cm) of 7 butterflies: 2, 2, 3, 2, 5, 1, 6. Find the mean and the SD (divide by n).', ...C('μ, σ', NaN, ['μ = 21/7 = 3', 'Deviations −1, −1, 0, −1, 2, −2, 3; squares add to 20', 'σ = √(20/7) = √2.857', 'Answer: <b>μ = 3, σ ≈ 1.69</b>'], {check:chkNums([3, Math.sqrt(20 / 7)]), ph:'μ, σ', ansText:'3, 1.69'})},
 {id:'n17z', topic:'nor', src:'Book Ex 17 (slip)', q:'Same butterflies (μ = 3, σ = √(20/7) ≈ 1.69): find the z-score of each length 2, 2, 3, 2, 5, 1, 6.', tpl:T.zList, p:{xs:[2, 2, 3, 2, 5, 1, 6], mu:3, sd:Math.sqrt(20 / 7)}},
 {id:'n18a', topic:'nor', src:'Book Ex 18(a)', q:'μ = 12, σ = 4. Find the z-score of 20.', tpl:T.zs, p:{mu:12, sd:4, x:20}},
 {id:'n18b', topic:'nor', src:'Book Ex 18(b)', q:'μ = 12, σ = 4. Find the data value whose z-score is 5.', tpl:T.xz, p:{mu:12, sd:4, z:5}},
 {id:'n18c', topic:'nor', src:'Book Ex 18(c)', q:'μ = 12, σ = 4. Find the data value whose z-score is −2.', tpl:T.xz, p:{mu:12, sd:4, z:-2}},
 {id:'n19a', topic:'nor', src:'Book Ex 19(a)', q:'District marks: μ = 700, σ = 180. Ramesh scored 800. Give his z-score (2 d.p.) and the % of students he did better than.', ...C('z, %', NaN, ['z = (800 − 700)/180 = 0.5556 ≈ 0.56', 'Table: row 0.5, column .06 ⇒ Φ(0.56) = 0.7123', 'Area to the left = students below him: 0.7123 × 100', 'Answer: <b>z = 0.56; better than 71.23%</b>'], {check:chkNums([0.56, 71.23]), ph:'z, %', ansText:'0.56, 71.23%'})},
 {id:'n19b', topic:'nor', src:'Book Ex 19(b)', q:'Same district (μ = 700, σ = 180). Sudha scored 420. Give her z-score (2 d.p.) and the % of students she did better than.', ...C('z, %', NaN, ['z = (420 − 700)/180 = −1.5556 ≈ −1.56', 'Φ(−1.56) = 1 − Φ(1.56) = 1 − 0.9406 = 0.0594', 'Better than only 5.94% of students', 'Answer: <b>z = −1.56; better than 5.94%</b>'], {check:chkNums([-1.56, 5.94]), ph:'z, %', ansText:'−1.56, 5.94%'})},
 {id:'n19c', topic:'nor', src:'Book Ex 19(c)', q:'Same district (μ = 700, σ = 180). Abhay did better than 44.83% of the students. Find his marks.', tpl:T.nInv, p:{mu:700, sd:180, area:0.4483, what:'marks'}},
 {id:'n20', topic:'nor', src:'Book Ex 20', q:'IQ scores are normal with mean 100 and SD 10. Find P(a candidate scores between 90 and 110).', tpl:T.nP, p:{mu:100, sd:10, kind:'btw', a:90, b:110, note:'This is the "68% rule": μ ± σ holds about 68% of the values'}},
 {id:'q19a', topic:'nor', src:'CYP Q19(a) (key slip)', q:'Using the Z-table, find P(Z &lt; 1.20).', tpl:T.nP, p:{std:true, kind:'lt', a:1.2, what:'Z', note:'The book key prints 0.11507 — that is P(Z > 1.20), the area to the RIGHT. The table gives the left area.'}},
 {id:'q19b', topic:'nor', src:'CYP Q19(b)', q:'Using the Z-table, find P(Z ≤ 1.20).', tpl:T.nP, p:{std:true, kind:'le', a:1.2, what:'Z'}},
 {id:'q19c', topic:'nor', src:'CYP Q19(c)', q:'Using the Z-table, find P(−0.5 ≤ Z ≤ 1.0).', tpl:T.nP, p:{std:true, kind:'btw', a:-0.5, b:1, what:'Z'}},
 {id:'q19d', topic:'nor', src:'CYP Q19(d)', q:'Using the Z-table, find P(−1.0 ≤ Z ≤ 1.0).', tpl:T.nP, p:{std:true, kind:'btw', a:-1, b:1, what:'Z', note:'5-decimal tables give 0.68269 — the 68.27% of the empirical rule'}},
 {id:'q20', topic:'nor', src:'CYP Q20', q:'50 employees took an IQ test: mean 62, SD 11. Volunteer A scored 74. Give A\'s z-score (2 d.p.) and the % of scores below 74.', ...C('z, %', NaN, ['z = (74 − 62)/11 = 12/11 = 1.0909 ≈ 1.09', 'Φ(1.09) = 0.8621 (row 1.0, column .09)', 'So about 86.21% of scores lie below 74', 'Answer: <b>z = 1.09; 86.21% below</b>'], {check:chkNums([1.09, 86.21]), ph:'z, %', ansText:'1.09, 86.21%'})},
 {id:'q20b', topic:'nor', src:'CYP Q20', q:'Same test: about how many of the 50 volunteers did A beat?', ...C('number', 0.8621 * 50, ['Φ(1.09) = 0.8621', '0.8621 × 50 = 43.1', 'Answer: <b>about 43 volunteers</b>'], {ansText:'≈ 43', check:chkNums([0.8621 * 50], 0.15), ph:'number'})},
 {id:'q21', topic:'nor', src:'CYP Q21', q:'Fan life is normal with mean 300 days and SD 50 days. Find P(a fan lasts at most 365 days).', tpl:T.nP, p:{mu:300, sd:50, kind:'le', a:365}},
 {id:'q22a', topic:'nor', src:'CYP Q22 (no key)', q:'Travel times (μ = 38.8 min, σ = 11.4 min). Find the z-scores of students 1–5: 26, 33, 65, 28, 34.', tpl:T.zList, p:{xs:[26, 33, 65, 28, 34], mu:38.8, sd:11.4, from:1}},
 {id:'q22b', topic:'nor', src:'CYP Q22 (no key)', q:'Same data: z-scores of students 6–10: 55, 25, 44, 50, 36.', tpl:T.zList, p:{xs:[55, 25, 44, 50, 36], mu:38.8, sd:11.4, from:6}},
 {id:'q22c', topic:'nor', src:'CYP Q22 (no key)', q:'Same data: z-scores of students 11–15: 26, 37, 43, 62, 35.', tpl:T.zList, p:{xs:[26, 37, 43, 62, 35], mu:38.8, sd:11.4, from:11}},
 {id:'q22d', topic:'nor', src:'CYP Q22 (no key)', q:'Same data: z-scores of students 16–20: 38, 45, 32, 28, 34.', tpl:T.zList, p:{xs:[38, 45, 32, 28, 34], mu:38.8, sd:11.4, from:16}},
 {id:'q23a', topic:'nor', src:'CYP Q23(i)', q:'2000 students; marks normal with mean 30 and SD 6.25. How many are expected to score between 20 and 40?', tpl:T.nP, p:{mu:30, sd:6.25, kind:'btw', a:20, b:40, N:2000}},
 {id:'q23b', topic:'nor', src:'CYP Q23(ii)', q:'Same exam (μ = 30, σ = 6.25, 2000 students): how many are expected to score less than 25?', tpl:T.nP, p:{mu:30, sd:6.25, kind:'lt', a:25, N:2000}},
 {id:'q24', topic:'nor', src:'CYP Q24', q:'In a normal distribution 31% of items are under 45 and 8% are over 64. Find the mean and SD.', ...C('μ, σ', NaN, ['Under 45: Φ(z₁) = 0.31 ⇒ nearest table value Φ(−0.50) = 0.3085 ⇒ z₁ = −0.5', 'Over 64: left area = 0.92 ⇒ Φ(1.40) = 0.9192 ⇒ z₂ = 1.4 (Φ(1.41) = 0.9207 is a shade closer: 0.0007 against 0.0008)', 'μ − 0.5σ = 45 and μ + 1.4σ = 64 ⇒ 1.9σ = 19', 'σ = 10, μ = 45 + 5 = 50 (with z₂ = 1.41: μ ≈ 49.97, σ ≈ 9.95 — the same after rounding)', 'Answer: <b>μ = 50, σ = 10</b>'], {check:chkOr(chkNums([50, 10]), chkNums([49.97, 9.95])), ph:'μ, σ', ansText:'μ = 50, σ = 10'})},
 {id:'s22', topic:'nor', src:'Practice', q:'The life of 2000 bulbs is normal with mean 800 h and SD 40 h. How many bulbs last between 760 h and 880 h?', tpl:T.nP, p:{mu:800, sd:40, kind:'btw', a:760, b:880, N:2000}},
 {id:'s23', topic:'nor', src:'Practice (competency)', q:'Tanvi scored 78 in Maths (class mean 70, SD 5) and 82 in Accountancy (mean 75, SD 8). In which subject did she do better compared with her class?', ...C('subject', NaN, ['Compare z-scores, not marks', 'Maths: z = (78 − 70)/5 = 1.6', 'Accountancy: z = (82 − 75)/8 = 0.875', 'Answer: <b>Maths</b> (higher z, even though the Accountancy mark is higher)'], {check:chkWord(['maths', 'math', 'mathematics']), ph:'subject', ansText:'Maths'})},
 {id:'s24', topic:'nor', src:'Practice (case)', q:'Rice packets: mean 500 g, SD 4 g (normal). What fraction weigh less than 494 g?', tpl:T.nP, p:{mu:500, sd:4, kind:'lt', a:494}},
 {id:'s25', topic:'nor', src:'Practice (case)', q:'Same packets: what fraction weigh between 492 g and 506 g?', tpl:T.nP, p:{mu:500, sd:4, kind:'btw', a:492, b:506}},
 {id:'s26', topic:'nor', src:'Practice (case)', q:'Same packets: above what weight are the heaviest 5%? (Use z = 1.645.)', ...C('weight', 500 + 1.645 * 4, ['Heaviest 5% ⇒ left area 0.95', 'Table: Φ(1.64) = 0.9495, Φ(1.65) = 0.9505 ⇒ z ≈ 1.645 (half-way)', 'x = 500 + 1.645 × 4', 'Answer: <b>≈ 506.58 g</b>'], {ansText:'≈ 506.6 g'})},
 {id:'s27', topic:'nor', src:'Practice', q:'15.87% of values are below 40 and 2.28% are above 70 in a normal distribution. Find μ and σ.', tpl:T.twoPct, p:{x1:40, pb:15.87, x2:70, pa:2.28}},
 // --- Z-test (extra)
 {id:'t1', topic:'ztest', src:'Book § 4.7.3', q:'To use a Z-test, the sample size should be greater than what number?', ...C('sample size', 30, ['Book conditions: (a) sample size more than 30 (b) independent data points (c) random selection (d) equal sample sizes when two groups are compared', 'Answer: <b>30</b>'])},
 {id:'t2', topic:'ztest', src:'Practice (idea)', q:'A firm claims packets weigh 500 g on average (σ = 12 g). A sample of 36 packets has mean 497 g. Find the test statistic z.', tpl:T.ztest, p:{mu:500, sd:12, n:36, xbar:497}},
];
const TOPICS = {rv:'Random variables & distributions', ev:'Expectation & variance', bin:'Binomial', poi:'Poisson', nor:'Normal & z-scores', ztest:'Z-test (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const PFR = [1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4, 1 / 5, 1 / 6, 0.1, 0.2, 0.3, 0.4, 0.6];
const GEN = {
  rv(){ const r = Math.random();
    if (r < 0.45){ for (;;){ const m = rnd(3, 5), xs = range(0, m - 1), co = xs.map(() => rnd(1, 3)), cpos = rnd(0, m - 1), A = co.reduce((s, c, i) => i === cpos ? s : s + c, 0), k = pick([0.05, 0.1, 0.15, 0.04, 0.08, 0.12, 0.02]), c0 = Math.round((1 - A * k) * 100) / 100;
        if (c0 <= 0 || c0 >= 1 || Math.abs(c0 + A * k - 1) > 1e-9) continue;
        const cells = xs.map((x, i) => i === cpos ? String(c0) : co[i] === 1 ? 'k' : `${co[i]}k`), t = pick(['k', 'eq', 'ge', 'le']), v = t === 'k' ? null : rnd(1, m - 2);
        return {q:`X takes ${xs.join(', ')} with P(X) = ${cells.join(', ')}. ${t === 'k' ? 'Find k.' : `Find ${evLbl(t, v)}.`}`, tpl:T.kfind, p:{xs, cells, ask:t === 'k' ? {t:'k'} : {t, v}}}; } }
    if (r < 0.75){ for (;;){ const m = rnd(3, 5), off = rnd(-2, 2), xs = range(off, off + m - 1), base = Array.from({length:m}, () => rnd(1, 6)), S = base.reduce((a, b) => a + b, 0);
        const ps = base.map(b => Math.round(b / S * 100) / 100); ps[m - 1] = Math.round((1 - ps.slice(0, -1).reduce((a, b) => a + b, 0)) * 100) / 100; if (ps[m - 1] <= 0) continue;
        const flaw = pick(['none', 'sum', 'neg']); if (flaw === 'sum') ps[0] = Math.round((ps[0] + pick([0.1, -0.02, 0.05])) * 100) / 100; if (flaw === 'neg'){ const i = rnd(0, m - 1); ps[i] = -ps[i]; }
        return {q:`Is this a probability distribution? X: ${xs.join(', ')} with P(X): ${ps.join(', ')}. (yes / no)`, tpl:T.valid, p:{xs, ps}}; } }
    const n = rnd(2, 4), rr = rnd(0, n); return {q:`${n} fair coins are tossed; X = number of heads. Find P(X = ${rr}).`, tpl:T.bin, p:{n, p:0.5, kind:'eq', r:rr, what:'heads'}}; },
  ev(){ const r = Math.random();
    if (r < 0.75){ const m = rnd(3, 5), D = pick([4, 5, 8, 10, 20]), xs = [...new Set(Array.from({length:m}, () => rnd(-3, 9)))].sort((a, b) => a - b); if (xs.length < 3) xs.push(10, 12);
      let f = xs.map(() => 1), left = D - xs.length; while (left > 0){ f[rnd(0, xs.length - 1)]++; left--; } if (D < xs.length){ return GEN.ev(); }
      const ask = pick(['E', 'E', 'Var', 'SD', 'EVS']), ps = f.map(v => v / D);
      return {q:`X: ${xs.join(', ')} with P(X): ${ps.map(p => fr(p)).join(', ')}. Find ${{E:'E(X)', Var:'Var(X)', SD:'the standard deviation', EVS:'the mean, variance and SD'}[ask]}.`, tpl:T.ev, p:{xs, ps, ask}}; }
    const fee = pick([5, 10, 20]), prize = fee * pick([3, 4, 5, 6, 8]), [a, b, txt] = pick([[1, 6, 'a six on one die'], [1, 4, 'two heads with two coins'], [1, 6, 'a double with two dice'], [1, 2, 'a head with one coin'], [1, 13, 'a king from a pack of cards']]);
    return {q:`You pay ₹${fee} to play and receive ₹${prize} for ${txt} (probability ${a}/${b}), nothing otherwise. Find your expected gain per game, net of the fee.`, tpl:T.ev, p:{xs:[-fee, prize - fee], ps:[1 - a / b, a / b], unit:' rupees'}}; },
  bin(){ const r = Math.random(), p = pick(PFR), ctx = pick([['coins', 'heads', 'head'], ['shots', 'hits', 'hit'], ['items', 'defectives', 'defective'], ['seeds', 'seeds that germinate', 'a seed germinates'], ['questions', 'right guesses', 'right guess']]);
    if (r < 0.55){ let n, kind, rr; do { n = rnd(3, 9); kind = pick(['eq', 'ge', 'le', 'one', 'gt', 'lt']); rr = kind === 'gt' ? rnd(0, n - 1) : kind === 'lt' ? rnd(1, n) : rnd(1, n - 1); }
      while (binSet(n, kind, rr).reduce((t, k) => t + binPmf(n, p)[k], 0) < 0.001 || binSet(n, kind, rr).reduce((t, k) => t + binPmf(n, p)[k], 0) > 0.999);
      return {q:`n = ${n} independent ${ctx[0]}, each with success probability ${pS(p)} (success = ${ctx[2]}). Find ${evLbl(kind, rr)} where X = number of ${ctx[1]}.`, tpl:T.bin, p:{n, p, kind, r:rr, what:ctx[1], one:ctx[2]}}; }
    if (r < 0.7){ const n = rnd(4, 30); return {q:`X ~ B(${n}, ${pS(p)}). Find the mean, variance and standard deviation.`, tpl:T.binMV, p:{n, p}}; }
    if (r < 0.85){ const pp = pick([1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4, 0.2, 0.4, 0.6]), n = rnd(3, 12), rr = rnd(0, Math.min(n, 4)); const m = n * pp, v = n * pp * (1 - pp);
      return {q:`A binomial distribution has mean ${fr(m)} and variance ${fr(v)}. Find P(X = ${rr}).`, tpl:T.binInv, p:{m, v, r:rr}}; }
    for (;;){ const pp = pick([1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4, 1 / 5, 1 / 6, 0.3, 0.4]), target = pick([0.9, 0.95, 0.99]), strict = Math.random() < 0.3, q = 1 - pp;
      if (range(1, 60).some(n => Math.abs(1 - q ** n - target) < 1e-9)) continue;
      return {q:`P(success) = ${pS(pp)} in each trial. Find the least number of trials so that P(at least one success) ${strict ? 'is more than' : 'is at least'} ${target}.`, tpl:T.atLeast, p:{p:pp, target, strict}}; } },
  poi(){ const r = Math.random();
    if (r < 0.55){ const lam = pick([0.5, 1, 1.2, 1.5, 2, 2.5, 3, 3.2, 4, 5]), kind = pick(['eq', 'le', 'ge', 'eq']), x = kind === 'ge' ? rnd(1, 4) : rnd(0, 4), ctx = pick(['accidents a day', 'calls a minute', 'misprints a page', 'customers a minute', 'flaws a metre']);
      return {q:`The number of ${ctx.replace(/ a .*/, '')} follows a Poisson distribution with ${fmt(lam, 2)} ${ctx} on average. Find ${evLbl(kind, x)}.`, tpl:T.pois, p:{lam, x, kind, what:ctx}}; }
    if (r < 0.8){ let rate, t, tu, per, lam; do { rate = pick([2, 3, 4, 6, 12]); [t, tu, per] = pick([[2, 'minutes', 1], [3, 'minutes', 1], [15, 'minutes', 60], [20, 'minutes', 60], [30, 'minutes', 60]]); lam = rate * t / per; } while (lam > 8);
      const x = rnd(Math.max(0, Math.round(lam) - 2), Math.round(lam) + 2), kind = pick(['eq', 'le']);
      const unit = per === 1 ? 'minute' : 'hour';
      return {q:`Arrivals are Poisson at ${rate} per ${unit}. Find ${evLbl(kind, x)} for the number of arrivals in ${t} ${tu}.`, tpl:T.pois, p:{lam, x, kind, scale:`${rate} per ${unit} × ${per === 1 ? t : `${t}/60 hour`} = ${fmt(lam, 4)}`}}; }
    const [n, p] = pick([[100, 0.02], [200, 0.01], [500, 0.004], [400, 0.005], [250, 0.008], [1000, 0.003], [300, 0.01]]), lam = Math.round(n * p * 1e9) / 1e9, x = rnd(0, 3), kind = pick(['eq', 'le', 'ge']);
    return {q:`${fmt(p * 100, 2)}% of items are defective. Using the Poisson approximation, find ${evLbl(kind, x === 0 && kind === 'ge' ? 1 : x)} for the number of defectives in a sample of ${n}.`, tpl:T.pois, p:{lam, x:x === 0 && kind === 'ge' ? 1 : x, kind, scale:`λ = np = ${n} × ${p} = ${fmt(lam, 4)}`}}; },
  nor(){ const r = Math.random(), sd = pick([4, 5, 10, 20, 25, 50]), mu = pick([40, 50, 60, 70, 100, 300, 500]), off = () => Math.round(rnd(-240, 240) / 100 * sd);
    if (r < 0.45){ let a = mu + off(), b = mu + off(); while (a === b) b = mu + off(); if (a > b) [a, b] = [b, a]; const kind = pick(['lt', 'gt', 'btw']), N = Math.random() < 0.3 ? pick([500, 1000, 2000]) : null;
      return {q:`X is normal with μ = ${mu} and σ = ${sd}. ${N ? `Out of ${N} items, how many are expected to have ` : 'Find P('}${kind === 'lt' ? `X &lt; ${a}` : kind === 'gt' ? `X > ${a}` : `${a} &lt; X &lt; ${b}`}${N ? '?' : ').'}`, tpl:T.nP, p:{mu, sd, kind, a, b, N}}; }
    if (r < 0.6){ const x = mu + off(); return {q:`μ = ${mu}, σ = ${sd}. Find the z-score of ${x}.`, tpl:T.zs, p:{mu, sd, x}}; }
    if (r < 0.85){ for (;;){ const z = rnd(-230, 230) / 100, v = PHI(z); if (PHI(z - 0.01) === v || PHI(z + 0.01) === v) continue; const side = pick(['below', 'above']), area = side === 'below' ? v : r4(1 - v);
        return {q:`Marks are normal with μ = ${mu}, σ = ${sd}. ${fmt(area * 100, 2)}% of students score ${side} a certain mark. Find that mark.`, tpl:T.nInv, p:{mu, sd, area, side, what:'mark'}}; } }
    for (;;){ const z1 = -rnd(30, 200) / 100, z2 = rnd(30, 200) / 100, ok = [z1, z2].every(z => PHI(z - 0.01) !== PHI(z) && PHI(z + 0.01) !== PHI(z)); if (!ok) continue;
      const x1 = mu + z1 * sd, x2 = mu + z2 * sd; if (Math.abs(x1 - Math.round(x1)) > 1e-6 || Math.abs(x2 - Math.round(x2)) > 1e-6) continue;
      const pb = Math.round(PHI(z1) * 1e4) / 100, pa = Math.round(r4(1 - PHI(z2)) * 1e4) / 100;
      return {q:`In a normal distribution ${pb}% of the values are below ${Math.round(x1)} and ${pa}% are above ${Math.round(x2)}. Find μ and σ.`, tpl:T.twoPct, p:{x1:Math.round(x1), pb, x2:Math.round(x2), pa}}; } },
  ztest(){ const [n, rt] = pick([[36, 6], [49, 7], [64, 8], [100, 10], [144, 12]]), se = pick([1, 2, 2.5, 0.5]), sd = se * rt, mu = pick([50, 100, 250, 500, 1000]), xbar = mu + pick([-1, 1]) * rnd(1, 7) * se / 2;
    return {q:`Claim: μ = ${mu}. σ = ${fmt(sd, 2)}. A random sample of ${n} has mean ${fmt(xbar, 2)}. Find z for the Z-test.`, tpl:T.ztest, p:{mu, sd, n, xbar}}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'A random variable is:', opts:['a real-valued function on the sample space', 'any event of an experiment', 'a probability', 'the number of trials'], a:0, why:'It gives one real number to every outcome.'},
 {q:'Which is a continuous random variable?', opts:['time taken to run 100 m', 'number of absentees', 'number of sixes in 10 throws', 'cars sold in a day'], a:0, why:'Time is measured; the others are counted.'},
 {q:'Which table is a probability distribution?', opts:['X: −2, 0, 2 with P 0.25, 0.5, 0.25', 'P: 0.4, 0.4, 0.3', 'P: 0.6, −0.1, 0.5', 'P: 0.7, 0.2'], a:0, why:'Each P between 0 and 1 and ΣP = 1. Negative X values are fine.'},
 {q:'P(X = x) = kx for x = 1, 2, 3, 4. Then k =', opts:['0.1', '0.25', '0.4', '1'], a:0, why:'10k = 1.'},
 {q:'Two coins are tossed; X = number of heads. E(X) =', opts:['1', '0.5', '2', '0.75'], a:0, why:'0 × ¼ + 1 × ½ + 2 × ¼.'},
 {q:'A pair of dice is thrown. The expected sum is:', opts:['7', '6', '6.5', '12'], a:0, why:'3.5 + 3.5 (or 252/36).'},
 {q:'E(X) = 3 and E(X²) = 13. The SD of X is:', opts:['2', '4', '√13', '10'], a:0, why:'Var = 13 − 9 = 4.'},
 {q:'Variance of a Bernoulli variable with p = 0.6:', opts:['0.24', '0.6', '0.36', '0.4'], a:0, why:'pq = 0.6 × 0.4.'},
 {type:'Assertion–Reason', q:'<b>A:</b> P(X = 3) = 1.2 is possible in a distribution. <b>R:</b> The probabilities of a distribution add up to 1.', opts:AR, a:3, why:'Every probability lies between 0 and 1, so A is false; R is true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For X: 1, 2, 3 and Y: 0, 2, 4 (each value ⅓), Var(Y) > Var(X). <b>R:</b> Var = Σ(x − μ)²p, so values farther from the mean give a larger variance.', opts:AR, a:0, why:'Both means are 2; Var(X) = 2/3, Var(Y) = 8/3.'},
 {q:'Which is NOT a condition for Bernoulli trials?', opts:['the trials depend on each other', 'finite number of trials', 'two outcomes per trial', 'p is the same in every trial'], a:0, why:'The trials must be independent.'},
 {q:'For B(n, p), P(X = r) =', opts:['ⁿCᵣ pʳ qⁿ⁻ʳ', 'ⁿCᵣ pʳ qʳ', 'pʳ qⁿ⁻ʳ', 'ⁿPᵣ pʳ qⁿ⁻ʳ'], a:0, why:'The power of q is n − r.'},
 {q:'Mean and variance of B(10, 0.4):', opts:['4 and 2.4', '4 and 6', '2.4 and 4', '4 and 1.55'], a:0, why:'np = 4, npq = 2.4 (SD 1.55).'},
 {q:'A fair coin is tossed 10 times. P(exactly 6 heads) =', opts:['105/512', '193/512', '53/64', '1/2'], a:0, why:'¹⁰C₆/1024 = 210/1024.'},
 {q:'P(at least one six in 3 throws of a die):', opts:['91/216', '1/2', '125/216', '1/216'], a:0, why:'1 − (5/6)³.'},
 {q:'Binomial mean 4/3, variance 8/9. Then (n, p) =', opts:['(4, 1/3)', '(3, 4/9)', '(4, 2/3)', '(6, 2/9)'], a:0, why:'q = (8/9)/(4/3) = 2/3, p = 1/3, n = 4.'},
 {type:'Assertion–Reason', q:'<b>A:</b> A binomial distribution can have mean 4 and variance 5. <b>R:</b> For a binomial, variance = npq &lt; np = mean.', opts:AR, a:3, why:'q = 5/4 > 1 is impossible: A false, R true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Drawing 3 cards one by one WITHOUT replacement, the number of aces is binomial. <b>R:</b> In Bernoulli trials p is the same in every trial.', opts:AR, a:3, why:'Without replacement p changes (4/52, then 3/51 or 4/51).'},
 {q:'Rohit hits a target with probability 2/3. To make P(at least one hit) ≥ 0.99 he must shoot at least:', opts:['5 times', '4 times', '3 times', '100 times'], a:0, why:'(1/3)ⁿ ≤ 0.01 ⇒ 3ⁿ ≥ 100 ⇒ n = 5.'},
 {q:'Poisson: P(X = x) =', opts:['e^−λ λˣ / x!', 'λ e^−x / x!', 'ⁿCₓ λˣ', 'e^λ λˣ / x!'], a:0, why:'Mean = variance = λ.'},
 {q:'In a Poisson distribution the mean is 2. The variance is:', opts:['2', '4', '√2', '1'], a:0, why:'Mean = variance = λ.'},
 {q:'4 customers a minute on average. For a 4-minute period λ =', opts:['16', '4', '1', '8'], a:0, why:'Scale λ to the interval asked.'},
 {q:'Poisson with P(X = 1) = P(X = 2). Then P(X = 0) =', opts:['e⁻²', 'e⁻¹', '2e⁻²', '½'], a:0, why:'λ = λ²/2 ⇒ λ = 2.'},
 {type:'Assertion–Reason', q:'<b>A:</b> A Poisson variable with mean 9 has SD 3. <b>R:</b> In a Poisson distribution the mean and the variance are equal.', opts:AR, a:0, why:'Variance 9 ⇒ SD 3.'},
 {q:'The Poisson distribution approximates B(n, p) when:', opts:['n is large and p is small, λ = np', 'n is small and p = ½', 'p is close to 1', 'n = λ'], a:0, why:'Rare events in many trials.'},
 {type:'Case study', q:'A call centre gets 4.5 calls per 5 minutes (Poisson). Cumulative P(X ≤ k): k = 6: 0.8311, k = 7: 0.9134. The fewest executives so that calls wait at most 10% of the time:', opts:['7', '6', '5', '8'], a:0, why:'P(X > 7) = 0.0866 ≤ 0.10, but P(X > 6) = 0.1689.'},
 {q:'Which is NOT true of a normal curve?', opts:['it touches the x-axis at μ ± 3σ', 'mean = median = mode', 'total area = 1', 'it is symmetric about μ'], a:0, why:'The tails never touch the axis.'},
 {q:'The z-score of x = 20 when μ = 12 and σ = 4 is:', opts:['2', '8', '0.5', '−2'], a:0, why:'(20 − 12)/4.'},
 {q:'The book\'s Z-table gives Φ(z), which is:', opts:['the area to the LEFT of z', 'the area to the right of z', 'the area between 0 and z', 'the height of the curve'], a:0, why:'P(Z ≤ z). Use 1 − Φ for a right tail.'},
 {q:'Φ(−1.56) when Φ(1.56) = 0.9406:', opts:['0.0594', '−0.9406', '0.9406', '0.4406'], a:0, why:'Φ(−a) = 1 − Φ(a).'},
 {q:'About what percentage of a normal population lies within μ ± 2σ?', opts:['95.45%', '68.27%', '99.73%', '50%'], a:0, why:'The 68–95–99.7 rule.'},
 {type:'Assertion–Reason', q:'<b>A:</b> P(Z &lt; 1.20) = P(Z ≤ 1.20) = 0.8849. <b>R:</b> For a continuous random variable the probability of a single value is 0.', opts:AR, a:0, why:'The book key\'s 0.11507 for P(Z &lt; 1.20) is the right-hand area — a slip.'},
 {type:'Case study', q:'Marks are N(30, 6.25²) for 2000 students. P(20 &lt; X &lt; 40) = Φ(1.6) − Φ(−1.6) = 0.9452 − 0.0548. Expected number:', opts:['about 1781', 'about 1890', 'about 890', 'about 1000'], a:0, why:'2000 × 0.8904 = 1780.8.'},
 {q:'Tanvi: Maths 78 (mean 70, SD 5), Accountancy 82 (mean 75, SD 8). Relative to her class she did better in:', opts:['Maths (z = 1.6)', 'Accountancy (z = 0.875)', 'both equally', 'cannot tell'], a:0, why:'Compare z-scores, not raw marks.'},
 {q:'31% are below 45 and 8% above 64 (normal). Then μ and σ are:', opts:['50 and 10', '45 and 19', '54.5 and 9.5', '50 and 19'], a:0, why:'z = −0.5 and 1.4 ⇒ 1.9σ = 19.'},
 {q:'(Book extra) A Z-test needs a sample size greater than:', opts:['30', '10', '100', '5'], a:0, why:'One of the book\'s four conditions. Not in the 2026-27 exam.'},
];

/* ---------- which-method trainer ---------- */
const WOPTS = ['Check 0 ≤ p ≤ 1 and Σp = 1 (or find k)', 'E(X) = Σxp, Var = Σx²p − μ²', 'Binomial ⁿCᵣ pʳ qⁿ⁻ʳ', 'At least one: 1 − qⁿ', 'Poisson e^−λ λˣ/x!', 'Normal: z = (x − μ)/σ, Φ from the table', 'Reverse normal: area → z → x = μ + zσ'];
const WITEMS = [
 ['P(X) = 0.1, k, 2k, 3k for X = 0, 1, 2, 3. Find k.', 0, 'The probabilities must add up to 1.'], ['Is P: 0.3, 0.5, 0.3 a probability distribution?', 0, 'ΣP = 1.1 — no.'],
 ['A die shows 1 on three faces, 2 on two, 5 on one. Mean score?', 1, 'Weighted average Σxp.'], ['Find the SD of the number of heads in 3 tosses from its table.', 1, 'Σx²p − (Σxp)², then √.'],
 ['A fair game: what prize makes the expected gain zero?', 1, 'Set E(X) = 0.'], ['8 seeds, each germinates with probability 0.7. P(exactly 6 germinate)?', 2, 'Fixed n, independent trials, constant p.'],
 ['A coin is tossed 10 times. P(at most 6 heads)?', 2, 'Binomial with the complement for fewer terms.'], ['P(hit) = 1/3. How many shots so that P(at least one hit) > 0.9?', 3, '1 − (2/3)ⁿ > 0.9.'],
 ['P(at least one six in 4 throws of a die)?', 3, '1 − (5/6)⁴.'], ['A switchboard gets 3 calls a minute on average. P(no call in a minute)?', 4, 'Counts of random events in a fixed time.'],
 ['0.5% of fuses are faulty. P(2 faulty in a box of 400)?', 4, 'n large, p small ⇒ Poisson with λ = np = 2.'], ['Misprints average 1.5 per page. P(a page has none)?', 4, 'e^−1.5.'],
 ['Heights are N(160, 8²). What fraction are taller than 172 cm?', 5, 'z = 1.5, then 1 − Φ.'], ['Fan life: mean 300 days, SD 50. P(lasts at most 365 days)?', 5, 'z = 1.3 ⇒ Φ(1.3).'],
 ['Compare 78/100 (mean 70, SD 5) with 82/100 (mean 75, SD 8).', 5, 'z-scores put both on one scale.'], ['The top 10% get a prize. Marks N(60, 12²): find the cut-off.', 6, 'Φ(z) = 0.90 ⇒ z ≈ 1.28 ⇒ x = μ + zσ.'],
 ['Abhay did better than 44.83% of students (μ = 700, σ = 180). His marks?', 6, 'Φ(z) = 0.4483 ⇒ z = −0.13.'], ['31% are under 45 and 8% over 64. Find μ and σ.', 6, 'Two areas → two z-values → two equations.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const tIn = (id, v, w = 90) => `<input type="text" id="${id}" value="${v}" style="width:${w}px" autocomplete="off">`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const tval = (id, d = 0) => { const v = parseAns($('#' + id).value); return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
const chartW = () => Math.max(300, Math.min(760, ($('#main') ? $('#main').clientWidth : 700) - 44));

/* bar chart of a discrete distribution: pts [{x, p, on}], o.mean, o.dots [{x, p}] */
function barsSVG(pts, o = {}){
  const W = o.w || chartW(), H = o.h || 230, L = 46, R = 12, T = 14, B = 34, xs = pts.map(q => q.x);
  let gap = Infinity; for (let i = 1; i < xs.length; i++) gap = Math.min(gap, xs[i] - xs[i - 1]); if (!isFinite(gap) || gap <= 0) gap = 1;
  const x0 = Math.min(...xs) - gap * 0.6, x1 = Math.max(...xs) + gap * 0.6, ymax = o.ymax || Math.max(1e-6, ...pts.map(q => q.p), ...(o.dots || []).map(q => q.p)) * 1.15;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - v / ymax * (H - B - T), bw = Math.max(2, (X(x0 + gap) - X(x0)) * 0.7);
  let g = ''; niceTicks(0, ymax, 4).filter(t => t <= ymax).forEach(t => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 5}" y="${Y(t) + 4}" text-anchor="end">${+t.toFixed(4)}</text>`);
  const every = Math.max(1, Math.ceil(pts.length / Math.max(6, Math.floor((W - L) / 30))));
  pts.forEach((q, i) => { const cx = X(q.x);
    g += `<rect x="${cx - bw / 2}" y="${Y(Math.max(0, q.p))}" width="${bw}" height="${Math.max(0, H - B - Y(Math.max(0, q.p)))}" style="fill:${q.on ? 'var(--accent)' : 'color-mix(in srgb,var(--a1) 28%,var(--paper))'};stroke:${q.on ? 'var(--accent)' : 'var(--a1)'}"><title>P(${q.x}) = ${fmt(q.p, 4)}</title></rect>`;
    if (i % every === 0) g += `<text x="${cx}" y="${H - B + 15}" text-anchor="middle">${fmt(q.x, 2)}</text>`; });
  if (o.dots){ g += `<path d="${o.dots.map((d, i) => `${i ? 'L' : 'M'}${X(d.x).toFixed(1)},${Y(d.p).toFixed(1)}`).join('')}" fill="none" style="stroke:var(--a2);stroke-width:1.6"/>`; o.dots.forEach(d => g += `<circle cx="${X(d.x)}" cy="${Y(d.p)}" r="3.4" style="fill:var(--a2)"><title>${fmt(d.p, 4)}</title></circle>`); }
  if (o.mean != null && isFinite(o.mean)) g += `<line x1="${X(o.mean)}" x2="${X(o.mean)}" y1="${T}" y2="${H - B}" style="stroke:var(--a3);stroke-width:2" stroke-dasharray="5 4"/><text x="${Math.min(W - R - 4, Math.max(L + 4, X(o.mean) + 4))}" y="${T + 10}" text-anchor="${X(o.mean) > W - 120 ? 'end' : 'start'}" style="fill:var(--a3);font-weight:600">mean ${fmt(o.mean, 3)}</text>`;
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/>`;
  if (o.xl) g += `<text class="axlbl" x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle">${o.xl}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%" role="img" aria-label="${o.aria || 'probability bars'}">${g}</svg>`;
}
/* normal curve with a shaded area [lo, hi]; o.tails = both tails beyond ±c (Z-test) */
function bellSVG(mu, sd, lo, hi, o = {}){
  const W = o.w || chartW(), H = o.h || 220, L = 12, R = 12, T = 30, B = 44, a0 = mu - 3.7 * sd, a1 = mu + 3.7 * sd;
  const X = v => L + (v - a0) / (a1 - a0) * (W - L - R), pdf = v => Math.exp(-0.5 * ((v - mu) / sd) ** 2), Y = v => H - B - pdf(v) * (H - B - T);
  const N = 160, pts = range(0, N).map(i => a0 + (a1 - a0) * i / N);
  let g = '';
  const shade = (l, h, col) => { l = Math.max(l, a0); h = Math.min(h, a1); if (h <= l) return ''; const s = range(0, 80).map(i => l + (h - l) * i / 80); return `<polygon points="${X(l)},${H - B} ${s.map(v => `${X(v).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} ${X(h)},${H - B}" style="fill:${col};opacity:.35"/>`; };
  if (o.tails) g += shade(-Infinity, mu - o.tails * sd, 'var(--neg)') + shade(mu + o.tails * sd, Infinity, 'var(--neg)');
  else g += shade(lo, hi, 'var(--accent)');
  g += `<path d="${pts.map((v, i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)},${Y(v).toFixed(1)}`).join('')}" fill="none" style="stroke:var(--ink);stroke-width:2"/>`;
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
  const small = W < 420;
  range(-3, 3).forEach(k => { const v = mu + k * sd; g += `<line x1="${X(v)}" x2="${X(v)}" y1="${H - B}" y2="${H - B + 4}" style="stroke:var(--ink)"/><text x="${X(v)}" y="${H - B + 16}" text-anchor="middle">${small && Math.abs(k) === 3 ? '' : fmt(v, 2)}</text><text x="${X(v)}" y="${H - B + 30}" text-anchor="middle" style="font-size:10px">${small && Math.abs(k) === 3 ? '' : `z=${k}`}</text>`; });
  const marks = []; if (!o.tails){ if (isFinite(lo)) marks.push(lo); if (isFinite(hi)) marks.push(hi); }
  const close = marks.length === 2 && Math.abs(X(marks[1]) - X(marks[0])) < 70;
  marks.forEach((v, i) => { const xv = X(Math.max(a0, Math.min(a1, v))), anc = close ? (i ? 'start' : 'end') : xv > W * 0.8 ? 'end' : xv < W * 0.2 ? 'start' : 'middle';
    g += `<line x1="${xv}" x2="${xv}" y1="${T - 4}" y2="${H - B}" style="stroke:var(--a2);stroke-width:2"/><text x="${xv + (close ? (i ? 3 : -3) : 0)}" y="${T - 8}" text-anchor="${anc}" style="fill:var(--a2);font-weight:600">${fmt(v, 2)}</text>`; });
  if (o.label){ const l = o.tails ? mu : Math.max(lo, a0), h = o.tails ? mu : Math.min(hi, a1), mid = o.tails || !(h > l) ? mu : (l + h) / 2, yc = Y(mid), ty = H - B - yc > 40 ? (yc + H - B) / 2 + 5 : yc - 8;
    g += `<text x="${Math.max(L + 30, Math.min(W - R - 30, X(mid)))}" y="${ty}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:13px;paint-order:stroke;stroke:var(--paper);stroke-width:3px">${o.label}</text>`; }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%" role="img" aria-label="normal curve">${g}</svg>`;
}

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 6 · Unit IV Probability Distributions · 10 marks</div>
  <h2>Probability distributions</h2>
  <p class="big-idea"><b>The big idea:</b> a <b>random variable</b> turns every outcome into a number, and its <b>distribution</b> says how the total probability 1 is shared among those numbers. Two numbers summarise any distribution: the <b>mean E(X) = Σxp</b> (the balance point) and the <b>variance</b> (the spread). Three famous shapes cover most of life: <b>binomial</b> (how many successes in n tries), <b>Poisson</b> (how many rare events in a fixed time) and the <b>normal bell</b> (measurements), where every question becomes a <b>z-score</b> and an area from the Z-table.</p>
  <div class="map">
   <button class="mapcard" data-go="rv"><span class="q">Random variables</span><span class="t">Build a distribution from coins, dice or baskets; check it; get E(X), Var(X), σ with the full table.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="binom"><span class="q">Binomial</span><span class="t">Slide n and p, pick "exactly / at least / at most" and watch the terms add up; at-least-once; mean &amp; variance → n, p.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="pois"><span class="q">Poisson</span><span class="t">λ slider, scaling λ to the interval, the call-centre table, binomial → Poisson, does Poisson fit?</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="norm"><span class="q">Normal</span><span class="t">Shade the area between a and b with the z-working; reverse from a percentage; z-scores; two % → μ, σ.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ztab"><span class="q">Z-table</span><span class="t">The book's 4-decimal table: find any Φ(z), the four area rules, and a table-reading drill.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">The Z-test (book § 4.7.3) — read once, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} questions: every book example and every Check-your-progress question + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right.</li><li>Take the quiz; read every reason, even for the ones you got right.</li><li>Answer formats: fractions <code>105/512</code> or decimals <code>0.2051</code>; lists <code>1/8, 3/8, 3/8, 1/8</code>; two answers <code>50, 10</code>; options <code>a, b</code>; percentages <code>86.21</code>. Normal answers use the book's 4-decimal Z-table.</li></ol>
  <p class="note">2026-27 syllabus, Unit IV: random variables and their distributions, mathematical expectation, variance, binomial, Poisson and normal distributions, z-scores and areas from the table. The Z-test (book § 4.7.3) is in the book only ${NOT}.</p></section>`;

/* ----- random variables ----- */
const RVX = {
  coins:{lab:'Toss n coins, X = number of heads', make(n){ const S = range(0, 2 ** n - 1).map(i => range(0, n - 1).map(j => (i >> (n - 1 - j)) & 1 ? 'H' : 'T').join('')); return {S, X:s => s.split('H').length - 1}; }},
  tmh:{lab:'Toss 2 coins, Y = tails − heads', make(){ const S = ['HH', 'HT', 'TH', 'TT']; return {S, X:s => (s.split('T').length - 1) - (s.split('H').length - 1)}; }},
  dice:{lab:'Throw 2 dice, X = sum', make(){ const S = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) S.push(`${a}${b}`); return {S, X:s => +s[0] + +s[1]}; }},
  dmax:{lab:'Throw 2 dice, X = larger number', make(){ const S = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) S.push(`${a}${b}`); return {S, X:s => Math.max(+s[0], +s[1])}; }},
  rajat:{lab:'Rajat (Ex 1): die, win ₹5 / lose ₹2', make(){ return {S:['1', '2', '3', '4', '5', '6'], X:s => +s % 2 ? -2 : 5}; }},
  sweat:{lab:'Sweaters B1 B2 W1, 2 draws, X = whites', make(){ const it = ['B1', 'B2', 'W1'], S = []; it.forEach(a => it.forEach(b => S.push(a + b))); return {S, X:s => s.split('W').length - 1}; }},
};
RD.rv = () => `
 <section class="panel"><h2>From an experiment to a random variable</h2>
  <p class="big-idea"><b>Big idea:</b> X gives a number to every outcome of the sample space. Group the outcomes by their X value and count: P(X = x) = (outcomes with that value) ÷ (all outcomes) when they are equally likely.</p>
  <div class="ctrl"><label>experiment <select id="rvE" style="max-width:72vw">${Object.entries(RVX).map(([k, v]) => `<option value="${k}">${v.lab}</option>`).join('')}</select></label><label id="rvNl">n coins ${nIn('rvN', 3, 60, 'min="1" max="5"')}</label></div>
  <div id="rvOut"></div></section>
 <section class="panel"><h2>Distribution table → valid? E(X), Var(X), σ</h2>
  <p class="note">Type the values of X and their probabilities, separated by commas. Probabilities may be fractions (<code>3/8</code>), decimals or contain <b>k</b> (<code>0.2, k, 2k, k(5-3)</code>) — then k is found from ΣP = 1.</p>
  <div class="ctrl"><label>X ${tIn('dtX', '0, 1, 2, 3', 200)}</label><label>P(X) ${tIn('dtP', '0.2, k, 2k, k(5-3)', 260)}</label></div>
  <div class="actions"><span class="lbl">Book:</span>${[['Ex 2', '0, 1, 2, 3', '1/8, 3/8, 3/8, 1/8'], ['Ex 3', '0, 1, 2', '1/4, 1/2, 1/4'], ['Ex 4', '0, 1, 2', '182/380, 168/380, 30/380'], ['Ex 5 marks', '14, 17, 18, 19, 21, 25, 26', '3/20, 5/20, 2/20, 3/20, 3/20, 2/20, 2/20'], ['Ex 6', '0, 1, 2, 3', '0.2, k, 2k, k(5-3)'], ['CYP 1(a)', '-1, 0, 1, 2', '0.1, 0.8, 0.001, 0.2'], ['CYP 1(b)', '1, 2, 3, 4, 5', '0.1, 0.4, 0.05, -0.2, 0.2'], ['CYP 1(c)', '-2, 2, 5', '0.5, 0.2, 0.3'], ['CYP 6', '0, 1, 2, 3, 4', '0.1, k, 2k, k(5-3), k(5-4)'], ['p 4.7 X', '1, 2, 3, 4', '1/7, 3/7, 2/7, 1/7'], ['p 4.7 Y', '-1, 0, 4, 5', '1/7, 2/7, 3/7, 1/7']].map(([l, x, p]) => `<button class="btn small" data-dt="${x}|${p}">${l}</button>`).join('')}</div>
  <div id="dtOut"></div></section>
 <section class="panel"><h2>Discrete or continuous?</h2><p class="note">Counted ⇒ <b>discrete</b> (separate values with gaps). Measured ⇒ <b>continuous</b> (any value in an interval; P(one exact value) = 0).</p><div id="dcOut"></div></section>`;
const DCI = [['number of heads in 5 tosses', 1], ['height of a student', 0], ['number of cars sold in a day', 1], ['time to run 100 m', 0], ['marks out of 30 (whole numbers)', 1], ['weight of a rice packet', 0], ['calls received in a minute', 1], ['lifetime of a bulb', 0], ['a clock showing only hours and minutes', 1], ['a stopwatch reading', 0], ['defective bulbs in a box', 1], ['temperature at noon', 0]];
function distWork(xs, ps, extra = ''){
  const S = ps.reduce((a, b) => a + b, 0), bad = ps.map((p, i) => p < -1e-12 || p > 1 + 1e-12 ? i : -1).filter(i => i >= 0), ok = !bad.length && Math.abs(S - 1) < 1e-9;
  const E = xs.reduce((s, x, i) => s + x * ps[i], 0), E2 = xs.reduce((s, x, i) => s + x * x * ps[i], 0), V = E2 - E * E;
  const tests = `<div class="${ok ? 'tip' : 'trap'}"><b>${ok ? '✓ A valid probability distribution' : '✗ Not a probability distribution'}</b> — ${bad.length ? `P(X = ${bad.map(i => xs[i]).join(', ')}) = ${bad.map(i => fmt(ps[i], 4)).join(', ')} is outside [0, 1]; ` : 'every P is between 0 and 1; '}ΣP = ${fr(S)}${Math.abs(S - 1) < 1e-9 ? ' = 1' : ' ≠ 1'}.</div>`;
  if (!ok) return extra + tests;
  return extra + tests + barsSVG(xs.map((x, i) => ({x, p:ps[i]})), {mean:E, xl:'x'}) + table(['x', ...xs], [['p', ...ps.map(p => fr(p))], ['xp', ...xs.map((x, i) => fr(x * ps[i]))], ['x²p', ...xs.map((x, i) => fr(x * x * ps[i]))]], {firstTxt:true}) +
    steps([`E(X) = Σxp = <b>${fr(E)}</b>${fr(E).includes('/') ? ` ≈ ${fmt(E, 4)}` : ''}`, `E(X²) = Σx²p = ${fr(E2)}${fr(E2).includes('/') ? ` ≈ ${fmt(E2, 4)}` : ''}`, `Var(X) = E(X²) − [E(X)]² = ${fmt(E2, 4)} − ${fmt(E, 4)}² = <b>${fmt(V, 4)}</b>`, `σ = √Var(X) = <b>${fmt(Math.sqrt(Math.max(0, V)), 4)}</b>`]);
}
AD.rv = () => {
  const rv = () => { const k = $('#rvE').value, n = Math.max(1, Math.min(5, Math.round(val('rvN', 3)))); $('#rvNl').style.display = k === 'coins' ? '' : 'none';
    const {S, X} = RVX[k].make(n), groups = {}; S.forEach(s => { const v = X(s); (groups[v] = groups[v] || []).push(s); });
    const xs = Object.keys(groups).map(Number).sort((a, b) => a - b), ps = xs.map(x => groups[x].length / S.length);
    $('#rvOut').innerHTML = `<p class="note">Sample space: ${S.length} equally likely outcomes.</p>` + table(['X = x', 'outcomes', 'count', 'P(X = x)'], xs.map(x => [x, groups[x].length > 12 ? groups[x].slice(0, 12).join(', ') + ' …' : groups[x].join(', '), groups[x].length, `${groups[x].length}/${S.length}${fr(groups[x].length / S.length).includes('/') && fr(groups[x].length / S.length) !== `${groups[x].length}/${S.length}` ? ` = ${fr(groups[x].length / S.length)}` : ''}`]), {firstTxt:true}) +
      barsSVG(xs.map((x, i) => ({x, p:ps[i]})), {mean:xs.reduce((s, x, i) => s + x * ps[i], 0), xl:'x'}) + `<div class="actions"><button class="btn small primary" id="rvSend">Send this table to the calculator ↓</button></div>`;
    $('#rvSend').onclick = () => { $('#dtX').value = xs.join(', '); $('#dtP').value = xs.map(x => `${groups[x].length}/${S.length}`).join(', '); dt(); $('#dtOut').scrollIntoView({block:'nearest'}); }; };
  $('#rvE').oninput = rv; $('#rvN').oninput = rv; rv();
  const dt = () => { const xs = $('#dtX').value.split(',').map(s => parseAns(s.trim())), cells = $('#dtP').value.split(',').map(s => s.trim());
    if (xs.length !== cells.length || xs.some(x => !isFinite(x))){ $('#dtOut').innerHTML = `<p class="trap">Give the same number of X values and probabilities (now ${xs.length} and ${cells.length}).</p>`; return; }
    const ab = cells.map(cellAB); if (ab.some(c => !c)){ $('#dtOut').innerHTML = '<p class="trap">Could not read a probability. Use numbers, fractions, or expressions in k like 2k or k(5-3).</p>'; return; }
    const A = ab.reduce((s, c) => s + c.a, 0), B = ab.reduce((s, c) => s + c.b, 0); let extra = '', ps;
    if (Math.abs(A) > 1e-12){ const k = (1 - B) / A; ps = ab.map(c => c.a * k + c.b);
      extra = steps([`ΣP(X) = 1: ${cells.map(pretty).join(' + ')} = 1`, `${nf(A)}k + ${nf(B)} = 1 ⇒ k = ${nf(1 - B)}/${nf(A)} = <b>${fr(k)}</b>${fr(k).includes('/') ? ` = ${fmt(k, 4)}` : ''}`, `So P(X) = ${ps.map(p => fr(p)).join(', ')}`], false); }
    else ps = ab.map(c => c.b);
    $('#dtOut').innerHTML = distWork(xs, ps, extra); };
  $('#dtX').oninput = dt; $('#dtP').oninput = dt; $$('[data-dt]').forEach(b => b.onclick = () => { const [x, p] = b.dataset.dt.split('|'); $('#dtX').value = x; $('#dtP').value = p; dt(); }); dt();
  $('#dcOut').innerHTML = `<div class="tablewrap"><table><tbody>${DCI.map(([t], i) => `<tr><td class="txt">${t}</td><td class="txt"><button class="btn small" data-dc="${i},1">discrete</button> <button class="btn small" data-dc="${i},0">continuous</button> <span id="dcF${i}"></span></td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-dc]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.dc.split(',').map(Number), ok = DCI[i][1] === d; $('#dcF' + i).innerHTML = ok ? '<b style="color:var(--pos)">✓</b>' : `<b style="color:var(--neg)">✗ ${DCI[i][1] ? 'counted ⇒ discrete' : 'measured ⇒ continuous'}</b>`; });
};

/* ----- binomial ----- */
RD.binom = () => `
 <section class="panel"><h2>B(n, p): the terms, the bars and the sum</h2>
  <p class="big-idea"><b>Big idea:</b> in n independent trials with the same p, P(X = r) = ⁿCᵣ pʳ qⁿ⁻ʳ — the (r + 1)th term of (q + p)ⁿ. "At least / at most" = add the terms (or 1 − the others, whichever is shorter).</p>
  <div class="ctrl"><label>n ${nIn('bnN', 9, 64, 'min="1" max="25"')}</label><label>p ${tIn('bnP', '1/2', 70)}</label><label><input type="range" id="bnPs" min="0.01" max="0.99" step="0.01" value="0.5"></label>
   <label>event <select id="bnK"><option value="eq">exactly r</option><option value="ge">at least r</option><option value="le">at most r</option><option value="gt">more than r</option><option value="lt">fewer than r</option><option value="one">at least one</option></select></label><label>r ${nIn('bnR', 5, 60, 'min="0"')}</label></div>
  <div class="actions"><span class="lbl">Book:</span>${[['Ex 7', 4, '2/3', 'eq', 2], ['Ex 8(a)', 9, '1/2', 'eq', 5], ['Ex 8(b)', 9, '1/2', 'ge', 5], ['Ex 8(c)', 9, '1/2', 'le', 5], ['Ex 9', 2, '0.3', 'eq', 1], ['CYP 4(ii)', 10, '1/2', 'ge', 6], ['CYP 5', 7, '1/6', 'eq', 2], ['vaccine', 6, '0.8', 'ge', 5]].map(([l, n, p, k, r]) => `<button class="btn small" data-bn="${n},${p},${k},${r}">${l}</button>`).join('')}</div>
  <div id="bnOut"></div></section>
 <section class="panel"><h2>With or without replacement?</h2>
  <p class="note">Only <b>with replacement</b> keeps p the same in every draw ⇒ Bernoulli trials ⇒ binomial. Without replacement p changes (book Ex 4 vs Ex 9).</p>
  <div class="ctrl"><label>lot N ${nIn('wrN', 20, 70, 'min="2"')}</label><label>defective D ${nIn('wrD', 6, 70, 'min="0"')}</label><label>draws ${nIn('wrK', 2, 60, 'min="1" max="6"')}</label></div><div id="wrOut"></div></section>
 <section class="panel"><h2>"At least once": how many trials?</h2>
  <div class="ctrl"><label>p ${tIn('alP', '2/3', 70)}</label><label>P(at least one) ≥ ${tIn('alT', '0.99', 70)}</label></div>
  <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-al="2/3,0.99">Ex 10 Rohit</button><button class="btn small" data-al="1/2,0.9">CYP 7 Sumit</button><button class="btn small" data-al="1/6,0.5">a six, 50%</button></div><div id="alOut"></div></section>
 <section class="panel"><h2>From the mean and variance back to n and p</h2>
  <div class="ctrl"><label>mean np ${tIn('miM', '4/3', 70)}</label><label>variance npq ${tIn('miV', '8/9', 70)}</label><label>then P(X = ${nIn('miR', 1, 55, 'min="0"')})</label></div>
  <div class="actions"><span class="lbl">Try:</span><button class="btn small" data-mi="4/3,8/9,1">CYP 10</button><button class="btn small" data-mi="6,2,8">6 and 2</button><button class="btn small" data-mi="4,5,1">4 and 5</button></div><div id="miOut"></div></section>`;
AD.binom = () => {
  const bn = () => { const n = Math.max(1, Math.min(25, Math.round(val('bnN', 1)))), p = tval('bnP', 0.5), kind = $('#bnK').value; let r = Math.max(0, Math.min(n, Math.round(val('bnR', 0))));
    if (!(p > 0 && p < 1)){ $('#bnOut').innerHTML = '<p class="trap">p must be between 0 and 1.</p>'; return; }
    if (kind === 'lt' && r === 0) r = 1;
    const P = binPmf(n, p), set = binSet(n, kind, r), ans = set.reduce((s, k) => s + P[k], 0), q = 1 - p, other = range(0, n).filter(k => !set.includes(k)), comp = kind !== 'eq' && other.length < set.length;
    const rows = range(0, n).map(k => [k, `${Cn(n, k)} = ${nCr(n, k)}`, `${nCr(n, k)} × ${pS(p)}<sup>${k}</sup> × ${pS(q)}<sup>${n - k}</sup>`, fmt(P[k], 4)]);
    $('#bnOut').innerHTML = barsSVG(range(0, n).map(k => ({x:k, p:P[k], on:set.includes(k)})), {mean:n * p, xl:'r (number of successes)'}) +
      `<div class="stats-row"><div class="stat acc"><span>${evLbl(kind, r)}</span><b>${vS(ans)}</b></div><div class="stat a1"><span>mean np</span><b>${fmt(n * p, 4)}</b></div><div class="stat a2"><span>variance npq</span><b>${fmt(n * p * q, 4)}</b></div><div class="stat a3"><span>SD √(npq)</span><b>${fmt(Math.sqrt(n * p * q), 4)}</b></div></div>` +
      steps([`X ~ B(${n}, ${pS(p)}), q = ${pS(q)}; ${evLbl(kind, r)} uses X ∈ {${set.join(', ')}}`, comp || kind === 'one' ? `Shorter: 1 − P(X ∈ {${other.join(', ')}}) = 1 − ${fmt(other.reduce((s, k) => s + P[k], 0), 4)}` : `Add the highlighted terms: ${set.map(k => fmt(P[k], 4)).join(' + ')}`, `${evLbl(kind, r)} = <b>${vS(ans)}</b>`, `Shape: ${Math.abs(p - 0.5) < 1e-9 ? 'p = ½ ⇒ symmetric' : p < 0.5 ? 'p &lt; ½ ⇒ longer tail to the right' : 'p > ½ ⇒ longer tail to the left'}; variance &lt; mean always`]) +
      `<details class="calc"><summary>All the terms ⁿCᵣ pʳ qⁿ⁻ʳ</summary>${table(['r', 'ⁿCᵣ', 'term', 'P(X = r)'], rows, {rowCls:i => set.includes(i) ? 'hl' : ''})}</details>`; };
  const syncS = () => { $('#bnP').value = $('#bnPs').value; bn(); };
  ['#bnN', '#bnP', '#bnK', '#bnR'].forEach(s => $(s).oninput = bn); $('#bnPs').oninput = syncS;
  $$('[data-bn]').forEach(b => b.onclick = () => { const [n, p, k, r] = b.dataset.bn.split(','); $('#bnN').value = n; $('#bnP').value = p; $('#bnK').value = k; $('#bnR').value = r; bn(); }); bn();
  const wr = () => { const N = Math.max(2, Math.round(val('wrN', 20))), D = Math.max(0, Math.min(N, Math.round(val('wrD', 0)))), K = Math.max(1, Math.min(6, N, Math.round(val('wrK', 1)))), p = D / N;
    const hyp = range(0, K).map(x => nCr(D, x) * nCr(N - D, K - x) / nCr(N, K)), bin = binPmf(K, p);
    $('#wrOut').innerHTML = steps([`With replacement: P(defective) = ${D}/${N} on EVERY draw ⇒ B(${K}, ${pS(p)})`, `Without replacement: draw 1 has ${D}/${N}, draw 2 has ${D}/${N - 1} (if draw 1 was good) or ${Math.max(0, D - 1)}/${N - 1} (if it was bad) — p changes ⇒ not Bernoulli`], false) +
      table(['X = defectives', ...range(0, K)], [['without replacement', ...hyp.map(v => fmt(v, 4))], ['with replacement (binomial)', ...bin.map(v => fmt(v, 4))]], {firstTxt:true}) +
      `<p class="tip">Means: without ${fmt(range(0, K).reduce((s, x) => s + x * hyp[x], 0), 4)}, with ${fmt(K * p, 4)} — equal (${K} × ${pS(p)}), but the spreads differ. The bigger the lot, the closer the two rows.</p>`; };
  ['#wrN', '#wrD', '#wrK'].forEach(s => $(s).oninput = wr); wr();
  const al = () => { const p = tval('alP', 0.5), t = tval('alT', 0.9); if (!(p > 0 && p < 1 && t > 0 && t < 1)){ $('#alOut').innerHTML = '<p class="trap">p and the target must be between 0 and 1.</p>'; return; }
    const q = 1 - p, rows = []; let n = 1, hit = 0; while (n <= 200){ const v = 1 - q ** n; if (!hit && v >= t - 1e-12) hit = n; if (n <= 12 || n === hit) rows.push([n, fmt(q ** n, 5), fmt(v, 5), v >= t - 1e-12 ? '✓' : '✗']); if (hit && n >= Math.max(hit, Math.min(12, hit + 1))) break; n++; }
    $('#alOut').innerHTML = table(['n', `qⁿ = (${pS(q)})ⁿ`, '1 − qⁿ', `≥ ${t}?`], rows, {rowCls:i => +rows[i][0] === hit ? 'hl' : ''}) + steps([`P(at least one) = 1 − P(none) = 1 − qⁿ, q = ${pS(q)}`, `Need qⁿ ≤ ${fmt(1 - t, 4)}`, `Smallest n = <b>${hit}</b>`]) + `<p class="note">"More than 90%" (strict) and "at least 90%" give the same n unless 1 − qⁿ hits the target exactly.</p>`; };
  ['#alP', '#alT'].forEach(s => $(s).oninput = al); $$('[data-al]').forEach(b => b.onclick = () => { const [p, t] = b.dataset.al.split(','); $('#alP').value = p; $('#alT').value = t; al(); }); al();
  const mi = () => { const m = tval('miM', 1), v = tval('miV', 1), r = Math.max(0, Math.round(val('miR', 0))), q = v / m, p = 1 - q, n = m / p;
    if (!(m > 0 && v > 0)){ $('#miOut').innerHTML = ''; return; }
    if (q >= 1){ $('#miOut').innerHTML = steps([`q = variance ÷ mean = ${fr(v)} ÷ ${fr(m)} = ${fr(q)}`, `<b>Impossible:</b> q must be less than 1. A binomial variance is always smaller than its mean.`]); return; }
    const ni = Math.abs(n - Math.round(n)) < 1e-9, N = Math.round(n), P = ni && r <= N ? nCr(N, r) * p ** r * q ** (N - r) : NaN;
    $('#miOut').innerHTML = steps([`q = npq ÷ np = ${fr(v)} ÷ ${fr(m)} = <b>${fr(q)}</b>`, `p = 1 − q = <b>${fr(p)}</b>`, `n = np ÷ p = ${fr(m)} ÷ ${fr(p)} = <b>${fr(n)}</b>${ni ? '' : ' — not a whole number, so no binomial fits'}`, ni ? (r <= N ? `P(X = ${r}) = ${Cn(N, r)}(${fr(p)})<sup>${r}</sup>(${fr(q)})<sup>${N - r}</sup> = <b>${vS(P)}</b>` : `r must be at most n = ${N}`) : '—']); };
  ['#miM', '#miV', '#miR'].forEach(s => $(s).oninput = mi); $$('[data-mi]').forEach(b => b.onclick = () => { const [m, v, r] = b.dataset.mi.split(','); $('#miM').value = m; $('#miV').value = v; $('#miR').value = r; mi(); }); mi();
};

/* ----- Poisson ----- */
RD.pois = () => `
 <section class="panel"><h2>Poisson(λ): rare events in a fixed interval</h2>
  <p class="big-idea"><b>Big idea:</b> when events happen at a steady average rate λ per interval, independently, P(X = x) = e<sup>−λ</sup>λ<sup>x</sup>/x!. Mean = variance = λ. Chain the terms: P(x + 1) = P(x) × λ/(x + 1).</p>
  <div class="ctrl"><label>λ ${tIn('poL', '3.2', 70)}</label><label><input type="range" id="poLs" min="0.1" max="20" step="0.1" value="3.2"></label>
   <label>event <select id="poK"><option value="eq">exactly x</option><option value="le" selected>at most x</option><option value="ge">at least x</option><option value="lt">fewer than x</option><option value="gt">more than x</option></select></label><label>x ${nIn('poX', 2, 60, 'min="0"')}</label></div>
  <div class="ctrl"><label>λ from a rate: ${tIn('poRt', '30', 50)} per ${tIn('poPer', '60', 50)} min, interval ${tIn('poT', '10', 50)} min</label><button class="btn small" id="poScale">Use λ = rate × time</button><label>or n ${tIn('poNn', '400', 55)} × p ${tIn('poNp', '0.007', 60)}</label><button class="btn small" id="poNP">Use λ = np</button></div>
  <div class="actions"><span class="lbl">Book:</span>${[['Ex 14(a)', 3.2, 'le', 2], ['Ex 14(b)', 3.2, 'ge', 3], ['Ex 15', 2, 'le', 3], ['Ex 16(b)', 5, 'eq', 4], ['CYP 12', 4.5, 'gt', 7], ['CYP 13', 1.6, 'ge', 3], ['CYP 14', 0.2, 'le', 2], ['CYP 17', 2.8, 'eq', 2], ['CYP 18', 16, 'eq', 16]].map(([l, a, k, x]) => `<button class="btn small" data-po="${a},${k},${x}">${l}</button>`).join('')}</div>
  <div id="poOut"></div></section>
 <section class="panel"><h2>Binomial → Poisson: n large, p small, λ = np</h2>
  <div class="ctrl"><label>n ${nIn('apN', 100, 70, 'min="2" max="1000"')}</label><label>p ${tIn('apP', '0.03', 70)}</label></div>
  <div class="actions"><span class="lbl">Try:</span><button class="btn small" data-ap="100,0.03">CYP 16 bulbs</button><button class="btn small" data-ap="400,0.007">CYP 17</button><button class="btn small" data-ap="200,0.02">2% of 200</button><button class="btn small" data-ap="10,0.5">n = 10, p = ½ (bad)</button></div>
  <div id="apOut"></div></section>
 <section class="panel"><h2>Does a Poisson model fit? (book Ex 13, horse-kicks)</h2>
  <div class="ctrl"><label>observed frequencies of k = 0, 1, 2, … ${tIn('fitF', '109, 65, 22, 3, 1', 220)}</label></div><div id="fitOut"></div></section>`;
AD.pois = () => {
  const po = () => { const lam = tval('poL', 1), kind = $('#poK').value; let x = Math.max(0, Math.round(val('poX', 0)));
    if (!(lam > 0 && lam <= 60)){ $('#poOut').innerHTML = '<p class="trap">λ must be a positive number (up to 60 here).</p>'; return; }
    if (kind === 'lt' && x === 0) x = 1;
    const top = Math.max(x + 2, Math.ceil(lam + 4 * Math.sqrt(lam)) + 1, 8), P = poisPmf(lam, top), cum = []; P.forEach((v, i) => cum.push((i ? cum[i - 1] : 0) + v));
    const inSet = k => ({eq:k === x, le:k <= x, lt:k < x, ge:k >= x, gt:k > x})[kind], low = kind === 'ge' ? x - 1 : kind === 'gt' ? x : null;
    const ans = kind === 'eq' ? P[x] : kind === 'le' ? cum[x] : kind === 'lt' ? cum[x - 1] : 1 - (low >= 0 ? cum[low] : 0);
    $('#poOut').innerHTML = barsSVG(range(0, top).map(k => ({x:k, p:P[k], on:inSet(k)})), {mean:lam, xl:'x (number of events)'}) +
      `<div class="stats-row"><div class="stat acc"><span>${evLbl(kind, x)}</span><b>${fmt(ans, 4)}</b></div><div class="stat a1"><span>mean = λ</span><b>${fmt(lam, 4)}</b></div><div class="stat a2"><span>variance = λ</span><b>${fmt(lam, 4)}</b></div><div class="stat a3"><span>SD = √λ</span><b>${fmt(Math.sqrt(lam), 4)}</b></div></div>` +
      steps([`e<sup>−${fmt(lam, 4)}</sup> = ${fmt(Math.exp(-lam), 6)} = P(0)`, `Chain: ${range(0, Math.min(4, top - 1)).map(k => `P(${k + 1}) = P(${k}) × ${fmt(lam, 3)}/${k + 1} = ${fmt(P[k + 1], 4)}`).join('; ')}${top > 5 ? ' …' : ''}`,
        low != null ? `No last term: ${evLbl(kind, x)} = 1 − P(X ≤ ${low}) = 1 − ${fmt(low >= 0 ? cum[low] : 0, 4)}` : `Add: ${range(0, top).filter(inSet).map(k => fmt(P[k], 4)).join(' + ')}`, `${evLbl(kind, x)} = <b>${fmt(ans, 4)}</b>`]) +
      `<details class="calc"><summary>Cumulative table (call-centre style)</summary>${table(['x', 'P(X = x)', 'P(X ≤ x)', 'P(X > x)'], range(0, top).map(k => [k, fmt(P[k], 4), fmt(cum[k], 4), fmt(1 - cum[k], 4)]), {rowCls:i => inSet(i) ? 'hl' : ''})}</details>`; };
  ['#poL', '#poK', '#poX'].forEach(s => $(s).oninput = po); $('#poLs').oninput = () => { $('#poL').value = $('#poLs').value; po(); };
  $('#poScale').onclick = () => { const v = tval('poRt', 0) * tval('poT', 0) / tval('poPer', 1); if (v > 0){ $('#poL').value = +v.toFixed(6); po(); } };
  $('#poNP').onclick = () => { const v = tval('poNn', 0) * tval('poNp', 0); if (v > 0){ $('#poL').value = +v.toFixed(6); po(); } };
  $$('[data-po]').forEach(b => b.onclick = () => { const [a, k, x] = b.dataset.po.split(','); $('#poL').value = a; $('#poK').value = k; $('#poX').value = x; po(); }); po();
  const ap = () => { const n = Math.max(2, Math.min(1000, Math.round(val('apN', 2)))), p = tval('apP', 0.1); if (!(p > 0 && p < 1)){ $('#apOut').innerHTML = ''; return; }
    const lam = n * p, top = Math.min(n, Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam)))), B = binPmf(n, p), Pp = poisPmf(lam, top), md = Math.max(...range(0, top).map(k => Math.abs(B[k] - Pp[k])));
    $('#apOut').innerHTML = barsSVG(range(0, top).map(k => ({x:k, p:B[k]})), {dots:range(0, top).map(k => ({x:k, p:Pp[k]})), xl:'bars = binomial, dots = Poisson'}) +
      table(['x', ...range(0, Math.min(top, 8))], [['binomial', ...range(0, Math.min(top, 8)).map(k => fmt(B[k], 4))], [`Poisson λ = ${fmt(lam, 3)}`, ...range(0, Math.min(top, 8)).map(k => fmt(Pp[k], 4))]], {firstTxt:true}) +
      `<p class="${md < 0.01 ? 'tip' : 'trap'}">Largest gap ${fmt(md, 4)} — ${md < 0.01 ? 'a good approximation (n large, p small).' : 'not a good approximation: p is too big or n too small.'}</p>`; };
  ['#apN', '#apP'].forEach(s => $(s).oninput = ap); $$('[data-ap]').forEach(b => b.onclick = () => { const [n, p] = b.dataset.ap.split(','); $('#apN').value = n; $('#apP').value = p; ap(); }); ap();
  const fit = () => { const f = $('#fitF').value.split(',').map(s => Math.max(0, Math.round(parseAns(s.trim())))).filter(isFinite), N = f.reduce((a, b) => a + b, 0);
    if (!f.length || !N){ $('#fitOut').innerHTML = ''; return; }
    const lam = f.reduce((s, v, k) => s + k * v, 0) / N, P = poisPmf(lam, f.length - 1);
    $('#fitOut').innerHTML = steps([`λ = mean = Σkf/Σf = ${f.reduce((s, v, k) => s + k * v, 0)}/${N} = <b>${fmt(lam, 4)}</b>`, `Expected = N × P(k) = ${N} × e<sup>−λ</sup>λ<sup>k</sup>/k!`], false) +
      table(['k', ...range(0, f.length - 1)], [['observed', ...f], ['P(k)', ...P.map(v => fmt(v, 4))], ['expected N·P(k)', ...P.map(v => fmt(N * v, 1))]], {firstTxt:true}) +
      barsSVG(f.map((v, k) => ({x:k, p:v})), {dots:P.map((v, k) => ({x:k, p:N * v})), xl:'bars = observed, dots = Poisson expected'}); };
  $('#fitF').oninput = fit; fit();
};

/* ----- normal ----- */
RD.norm = () => `
 <section class="panel"><h2>Area under the bell: P(X &lt; a), P(X > a), P(a &lt; X &lt; b)</h2>
  <p class="big-idea"><b>Big idea:</b> every normal question becomes a standard one: <b>z = (x − μ)/σ</b>, then read <b>Φ(z)</b> (the area to the LEFT) from the table. Right tail = 1 − Φ; middle = Φ(z₂) − Φ(z₁); Φ(−z) = 1 − Φ(z).</p>
  <div class="ctrl"><label>μ ${tIn('nmM', '30', 60)}</label><label>σ ${tIn('nmS', '6.25', 60)}</label><label>area <select id="nmK"><option value="lt">left: X &lt; a</option><option value="gt">right: X > a</option><option value="btw" selected>between a and b</option></select></label><label>a ${tIn('nmA', '20', 60)}</label><label>b ${tIn('nmB', '40', 60)}</label><label>N (optional) ${tIn('nmN', '2000', 60)}</label></div>
  <div class="actions"><span class="lbl">Book:</span>${[['Ex 20', 100, 10, 'btw', 90, 110, ''], ['CYP 19(a)', 0, 1, 'lt', 1.2, '', ''], ['CYP 19(c)', 0, 1, 'btw', -0.5, 1, ''], ['CYP 21', 300, 50, 'lt', 365, '', ''], ['CYP 23(i)', 30, 6.25, 'btw', 20, 40, 2000], ['CYP 23(ii)', 30, 6.25, 'lt', 25, '', 2000], ['bulbs', 800, 40, 'btw', 760, 880, 2000], ['rice > 506', 500, 4, 'gt', 506, '', '']].map(([l, ...v]) => `<button class="btn small" data-nm="${v.join(',')}">${l}</button>`).join('')}</div>
  <div id="nmOut"></div></section>
 <section class="panel"><h2>Backwards: from a percentage to the value</h2>
  <div class="ctrl"><label>μ ${tIn('ivM', '700', 60)}</label><label>σ ${tIn('ivS', '180', 60)}</label><label>${tIn('ivP', '44.83', 60)} % of values lie <select id="ivSd"><option value="below">below</option><option value="above">above</option></select> the value</label></div>
  <div class="actions"><span class="lbl">Try:</span><button class="btn small" data-iv="700,180,44.83,below">Ex 19(c) Abhay</button><button class="btn small" data-iv="500,4,5,above">heaviest 5% of packets</button><button class="btn small" data-iv="60,12,10,above">top 10% prize</button></div><div id="ivOut"></div></section>
 <section class="panel"><h2>z-scores of a data set</h2>
  <div class="ctrl"><label>data ${tIn('zdX', '2, 2, 3, 2, 5, 1, 6', 240)}</label><label>μ ${tIn('zdM', '', 60)}</label><label>σ ${tIn('zdS', '', 60)}</label></div><p class="note">Leave μ and σ blank to compute them from the data (σ with ÷ n, as the book does).</p>
  <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-zd="2, 2, 3, 2, 5, 1, 6||">Ex 17 butterflies</button><button class="btn small" data-zd="26, 33, 65, 28, 34, 55, 25, 44, 50, 36, 26, 37, 43, 62, 35, 38, 45, 32, 28, 34|38.8|11.4">CYP 22 travel times</button></div><div id="zdOut"></div></section>
 <section class="panel"><h2>Two percentages → μ and σ (CYP 24)</h2>
  <div class="ctrl"><label>${tIn('tpB', '31', 50)} % below ${tIn('tpX1', '45', 50)}</label><label>${tIn('tpA', '8', 50)} % above ${tIn('tpX2', '64', 50)}</label></div><div id="tpOut"></div></section>
 <section class="panel"><h2>The 68–95–99.7 rule</h2>
  <div class="ctrl"><label>k = <input type="range" id="erK" min="0.25" max="3" step="0.25" value="1"> <span class="val" id="erKv">1</span></label></div><div id="erOut"></div></section>`;
AD.norm = () => {
  const nm = () => { const mu = tval('nmM', 0), sd = tval('nmS', 1), kind = $('#nmK').value, a = tval('nmA', mu), b = tval('nmB', mu + sd), Nraw = parseAns($('#nmN').value), N = isFinite(Nraw) && Nraw > 0 ? Nraw : null;
    $('#nmB').parentElement.style.display = kind === 'btw' ? '' : 'none';
    if (!(sd > 0)){ $('#nmOut').innerHTML = '<p class="trap">σ must be positive.</p>'; return; }
    const z = x => zr((x - mu) / sd), zl = x => `z = (${fmt(x, 4)} − ${fmt(mu, 4)})/${fmt(sd, 4)} = ${fmt((x - mu) / sd, 4)}${Math.abs((x - mu) / sd - z(x)) > 1e-9 ? ` ≈ ${zf(z(x))}` : ''}`;
    let lo = -Infinity, hi = Infinity, area, st = [`X ~ N(${fmt(mu, 4)}, ${fmt(sd, 4)}²)`];
    if (kind === 'lt'){ hi = a; area = PHI(z(a)); st.push(zl(a), PhiLine(z(a)), `P(X &lt; ${fmt(a, 4)}) = <b>${fix(area, 4)}</b>`); }
    else if (kind === 'gt'){ lo = a; area = r4(1 - PHI(z(a))); st.push(zl(a), PhiLine(z(a)), `P(X > ${fmt(a, 4)}) = 1 − ${fix(PHI(z(a)), 4)} = <b>${fix(area, 4)}</b>`); }
    else { lo = Math.min(a, b); hi = Math.max(a, b); area = r4(PHI(z(hi)) - PHI(z(lo))); st.push(`${zl(lo)}; ${zl(hi)}`, `${PhiLine(z(hi))}; ${PhiLine(z(lo))}`, `P(${fmt(lo, 4)} &lt; X &lt; ${fmt(hi, 4)}) = ${fix(PHI(z(hi)), 4)} − ${fix(PHI(z(lo)), 4)} = <b>${fix(area, 4)}</b>`); }
    st.push(`= ${fmt(area * 100, 2)}%${N ? `; out of ${N}: ${N} × ${fix(area, 4)} = ${fmt(N * area, 2)} ≈ <b>${Math.round(N * area)}</b>` : ''}`);
    $('#nmOut').innerHTML = bellSVG(mu, sd, lo, hi, {label:fix(area, 4)}) + steps(st); };
  ['#nmM', '#nmS', '#nmK', '#nmA', '#nmB', '#nmN'].forEach(s => $(s).oninput = nm);
  $$('[data-nm]').forEach(b => b.onclick = () => { const [m, s, k, a, bb, n] = b.dataset.nm.split(','); $('#nmM').value = m; $('#nmS').value = s; $('#nmK').value = k; $('#nmA').value = a; $('#nmB').value = bb; $('#nmN').value = n; nm(); }); nm();
  const iv = () => { const mu = tval('ivM', 0), sd = tval('ivS', 1), pc = tval('ivP', 50), side = $('#ivSd').value; if (!(sd > 0 && pc > 0 && pc < 100)){ $('#ivOut').innerHTML = ''; return; }
    const left = side === 'below' ? pc / 100 : 1 - pc / 100, B = zFor(left), x = mu + B.z * sd, d1 = PHI(zr(B.z - 0.01)), d2 = PHI(zr(B.z + 0.01)), tie = Math.abs(Math.abs(d1 - left) - B.d) < 1e-9 || Math.abs(Math.abs(d2 - left) - B.d) < 1e-9;
    $('#ivOut').innerHTML = bellSVG(mu, sd, side === 'below' ? -Infinity : x, side === 'below' ? x : Infinity, {label:`${fmt(pc, 2)}%`}) + steps([side === 'below' ? `Area to the left = ${fix(left, 4)}` : `${fmt(pc, 2)}% above ⇒ area to the left = 1 − ${fix(pc / 100, 4)} = ${fix(left, 4)}`,
      `In the table body: Φ(${zf(zr(B.z - 0.01))}) = ${fix(d1, 4)}, <b>Φ(${zf(B.z)}) = ${fix(B.v, 4)}</b>, Φ(${zf(zr(B.z + 0.01))}) = ${fix(d2, 4)} ⇒ z ≈ ${zf(B.z)}${tie ? ' (a tie: half-way, e.g. 1.645, is also fine)' : ''}`, `x = μ + zσ = ${fmt(mu, 4)} ${B.z < 0 ? '−' : '+'} ${zf(Math.abs(B.z))} × ${fmt(sd, 4)} = <b>${fmt(x, 2)}</b>`]); };
  ['#ivM', '#ivS', '#ivP', '#ivSd'].forEach(s => $(s).oninput = iv); $$('[data-iv]').forEach(b => b.onclick = () => { const [m, s, p, sd] = b.dataset.iv.split(','); $('#ivM').value = m; $('#ivS').value = s; $('#ivP').value = p; $('#ivSd').value = sd; iv(); }); iv();
  const zd = () => { const xs = $('#zdX').value.split(',').map(s => parseAns(s.trim())).filter(isFinite); if (!xs.length){ $('#zdOut').innerHTML = ''; return; }
    const n = xs.length, mC = xs.reduce((a, b) => a + b, 0) / n, sC = Math.sqrt(xs.reduce((s, x) => s + (x - mC) ** 2, 0) / n), mu = isFinite(parseAns($('#zdM').value)) ? parseAns($('#zdM').value) : mC, sd = isFinite(parseAns($('#zdS').value)) && parseAns($('#zdS').value) > 0 ? parseAns($('#zdS').value) : sC;
    if (!(sd > 0)){ $('#zdOut').innerHTML = '<p class="trap">All values are equal: σ = 0, so z is undefined.</p>'; return; }
    const z = xs.map(x => (x - mu) / sd);
    $('#zdOut').innerHTML = steps([`From the data: mean = ${fmt(mC, 4)}, σ (÷ n) = ${fmt(sC, 4)}`, `Using μ = ${fmt(mu, 4)}, σ = ${fmt(sd, 4)}: z = (x − μ)/σ`, `Σz = ${fmt(z.reduce((a, b) => a + b, 0), 4)} (0 when μ is the data mean)`], false) +
      table(['#', 'x', 'x − μ', 'z'], xs.map((x, i) => [i + 1, fmt(x, 4), fmt(x - mu, 4), `<b style="color:${z[i] < 0 ? 'var(--neg)' : 'var(--pos)'}">${fix(z[i], 2)}</b>`])) +
      `<p class="tip">Most unusual: x = ${fmt(xs[z.map(Math.abs).indexOf(Math.max(...z.map(Math.abs)))], 4)} (|z| = ${fix(Math.max(...z.map(Math.abs)), 2)}). Negative z ⇒ below the mean.</p>`; };
  ['#zdX', '#zdM', '#zdS'].forEach(s => $(s).oninput = zd); $$('[data-zd]').forEach(b => b.onclick = () => { const [x, m, s] = b.dataset.zd.split('|'); $('#zdX').value = x; $('#zdM').value = m; $('#zdS').value = s; zd(); }); zd();
  const tp = () => { const pb = tval('tpB', 31), x1 = tval('tpX1', 45), pa = tval('tpA', 8), x2 = tval('tpX2', 64); if (!(pb > 0 && pb < 100 && pa > 0 && pa < 100 && x2 > x1)){ $('#tpOut').innerHTML = '<p class="trap">Give percentages between 0 and 100 and the second value larger.</p>'; return; }
    const A = zFor(pb / 100), B = zFor(1 - pa / 100); if (B.z <= A.z){ $('#tpOut').innerHTML = '<p class="trap">These percentages overlap — no normal curve fits.</p>'; return; }
    const s = (x2 - x1) / (B.z - A.z), m = x1 - A.z * s;
    $('#tpOut').innerHTML = steps([`Below ${fmt(x1, 4)}: Φ(z₁) = ${fix(pb / 100, 4)} ⇒ nearest table value Φ(${zf(A.z)}) = ${fix(A.v, 4)} ⇒ z₁ = ${zf(A.z)}`, `Above ${fmt(x2, 4)}: Φ(z₂) = ${fix(1 - pa / 100, 4)} ⇒ Φ(${zf(B.z)}) = ${fix(B.v, 4)} ⇒ z₂ = ${zf(B.z)}`,
      `μ ${A.z < 0 ? '−' : '+'} ${zf(Math.abs(A.z))}σ = ${fmt(x1, 4)} and μ ${B.z < 0 ? '−' : '+'} ${zf(Math.abs(B.z))}σ = ${fmt(x2, 4)}`, `Subtract: ${zf(B.z - A.z)}σ = ${fmt(x2 - x1, 4)} ⇒ σ = <b>${fmt(s, 4)}</b>, μ = <b>${fmt(m, 4)}</b>`]) + `<p class="note">For CYP 24 the book takes z₂ = 1.40 (0.9192); 1.41 (0.9207) is a shade closer (0.0007 against 0.0008) and gives μ ≈ 49.97, σ ≈ 9.95 — the same after rounding.</p>`; };
  ['#tpB', '#tpX1', '#tpA', '#tpX2'].forEach(s => $(s).oninput = tp); tp();
  const er = () => { const k = +$('#erK').value, a = r4(PHI(k) - PHI(-k)); $('#erKv').textContent = k; $('#erOut').innerHTML = bellSVG(0, 1, -k, k, {label:`${fmt(a * 100, 2)}%`}) + `<p class="tip">P(μ − ${k}σ &lt; X &lt; μ + ${k}σ) = Φ(${k}) − Φ(−${k}) = ${fix(PHI(k), 4)} − ${fix(PHI(-k), 4)} = <b>${fix(a, 4)}</b>. Remember: ±1σ ≈ 68.27%, ±2σ ≈ 95.45%, ±3σ ≈ 99.73% (the tails never reach 0).</p>`; };
  $('#erK').oninput = er; er();
};

/* ----- Z-table ----- */
RD.ztab = () => `
 <section class="panel"><h2>The Z-table: Φ(z) = P(Z ≤ z)</h2>
  <p class="big-idea"><b>How to read it:</b> row = z to one decimal, column = the second decimal. Φ(0.56): row 0.5, column .06 ⇒ 0.7123. For negative z use Φ(−z) = 1 − Φ(z) (the book prints that half too).</p>
  <div class="ctrl"><label>z ${tIn('ztZ', '1.20', 70)}</label><label><input type="checkbox" id="ztNeg"> show the negative half</label></div><div id="ztOut"></div><div id="ztTab"></div></section>
 <section class="panel"><h2>Four rules give every area</h2>
  <div class="grid2">${[['P(Z ≤ a) = Φ(a)', -Infinity, 1], ['P(Z > a) = 1 − Φ(a)', 1, Infinity], ['P(a &lt; Z &lt; b) = Φ(b) − Φ(a)', -0.5, 1], ['Φ(−a) = 1 − Φ(a)', -Infinity, -1]].map(([t, lo, hi]) => `<div><div class="lbl">${t}</div>${bellSVG(0, 1, lo, hi, {w:330, h:150})}</div>`).join('')}</div></section>
 <section class="panel"><h2>Table-reading drill</h2><p class="note">Read the area from the table (4 decimals). Ten in a row = exam-ready.</p><div id="zdr"></div></section>`;
let ZD = {right:0, done:0};
AD.ztab = () => {
  const tab = () => { const z = zr(tval('ztZ', 0)), neg = $('#ztNeg').checked, rowsZ = range(0, 34).map(i => i / 10), az = Math.abs(z), rI = Math.floor(az * 10 + 1e-9), cI = Math.round((az - rI / 10) * 100);
    $('#ztOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>Φ(${zf(z)}) = P(Z ≤ ${zf(z)})</span><b>${fix(PHI(z), 4)}</b></div><div class="stat a1"><span>P(Z > ${zf(z)})</span><b>${fix(r4(1 - PHI(z)), 4)}</b></div><div class="stat a2"><span>P(−${zf(az)} &lt; Z &lt; ${zf(az)})</span><b>${fix(r4(PHI(az) - PHI(-az)), 4)}</b></div></div>` + bellSVG(0, 1, -Infinity, Math.max(-3.6, Math.min(3.6, z)), {label:fix(PHI(z), 4), h:170});
    const show = neg !== (z < 0) ? null : [rI, cI];
    $('#ztTab').innerHTML = `<p class="note">${neg ? 'Negative half: Φ(−z) for the z shown in the row + column.' : 'Positive half: Φ(z).'}</p><div class="tablewrap"><table><thead><tr><th>${neg ? '−z' : 'z'}</th>${range(0, 9).map(c => `<th>.0${c}</th>`).join('')}</tr></thead><tbody>${rowsZ.map((rz, i) => `<tr><td class="txt"><b>${neg ? '−' : ''}${rz.toFixed(1)}</b></td>${range(0, 9).map(c => { const zz = (neg ? -1 : 1) * (i / 10 + c / 100), on = show && show[0] === i && show[1] === c; return `<td style="${on ? 'background:var(--accent);color:#fff;font-weight:700' : (show && (show[0] === i || show[1] === c)) ? 'background:var(--hl)' : ''}">${fix(PHI(zz), 4).replace(/^0/, '')}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; };
  $('#ztZ').oninput = tab; $('#ztNeg').oninput = tab; tab();
  const dr = () => { const z = rnd(-280, 280) / 100, kind = pick(['le', 'gt', 'btw']), z2 = kind === 'btw' ? zr(z + rnd(20, 150) / 100) : null, ans = kind === 'le' ? PHI(z) : kind === 'gt' ? r4(1 - PHI(z)) : r4(PHI(z2) - PHI(z)), q = kind === 'le' ? `P(Z ≤ ${zf(z)})` : kind === 'gt' ? `P(Z > ${zf(z)})` : `P(${zf(z)} &lt; Z &lt; ${zf(z2)})`;
    $('#zdr').innerHTML = `<div class="actions"><span class="badge ok">Right: ${ZD.right}/${ZD.done}</span></div><p style="font-size:18px">${q} = ?</p><div class="ctrl"><input type="text" id="zdIn" style="width:110px" placeholder="0.xxxx" autocomplete="off"><button class="btn primary small" id="zdGo">Check</button><button class="btn small" id="zdNew">New</button></div><div id="zdFb"></div>`;
    const go = () => { const u = parseAns($('#zdIn').value); if (!isFinite(u)) return; ZD.done++; const ok = Math.abs(u - ans) <= 0.00015; if (ok) ZD.right++;
      $('#zdFb').innerHTML = `<p class="${ok ? 'tip' : 'trap'}"><b>${ok ? '✓ Right' : `✗ It is ${fix(ans, 4)}`}</b> — ${kind === 'le' ? PhiLine(z) : kind === 'gt' ? `1 − Φ(${zf(z)}) = 1 − ${fix(PHI(z), 4)}` : `Φ(${zf(z2)}) − Φ(${zf(z)}) = ${fix(PHI(z2), 4)} − ${fix(PHI(z), 4)}`} = ${fix(ans, 4)}</p>`; $('#zdGo').disabled = true; };
    $('#zdGo').onclick = go; $('#zdIn').onkeydown = e => { if (e.key === 'Enter') go(); }; $('#zdNew').onclick = dr; };
  dr();
};

/* ----- book extras ----- */
RD.extra = () => `
 <section class="panel"><h2>Z-test for a mean ${NOT}</h2>
  <p class="note">Book § 4.7.3. A hypothesis test asks whether a claim about a population is believable from a sample. The book's conditions for a Z-test: <b>(a)</b> sample size more than 30; <b>(b)</b> data points independent; <b>(c)</b> data selected at random; <b>(d)</b> equal sample sizes if two groups are compared. For a sample mean the SD is σ/√n, so z = (x̄ − μ)/(σ/√n); reject the claim at the 5% level when |z| ≥ 1.96 (1%: 2.58).</p>
  <div class="ctrl"><label>claimed μ ${tIn('ztM', '500', 60)}</label><label>σ ${tIn('ztS', '12', 50)}</label><label>n ${tIn('ztN', '36', 50)}</label><label>sample mean x̄ ${tIn('ztX', '497', 60)}</label><label>level <select id="ztA"><option value="1.96">5%</option><option value="2.58">1%</option></select></label></div>
  <div id="ztOut2"></div></section>
 <section class="panel"><h3>Where the book puts it</h3><p class="note">The book's Examples 19–20 sit under the Z-test heading but only use z-scores and the table — they ARE examined and are in the Normal tab and the Examples. Hypothesis testing comes back properly in Chapter 7 (t-test).</p></section>`;
AD.extra = () => {
  const zt = () => { const mu = tval('ztM', 0), sd = tval('ztS', 1), n = Math.max(1, Math.round(tval('ztN', 1))), xb = tval('ztX', 0), c = +$('#ztA').value; if (!(sd > 0)){ $('#ztOut2').innerHTML = ''; return; }
    const se = sd / Math.sqrt(n), z = (xb - mu) / se, rej = Math.abs(z) >= c;
    $('#ztOut2').innerHTML = bellSVG(0, 1, 0, 0, {tails:c, label:`z = ${fmt(z, 2)}`}) + steps([n > 30 ? `n = ${n} > 30 ✓` : `n = ${n} is not more than 30 — the book's condition (a) fails; a t-test would be used`, `σ/√n = ${fmt(sd, 4)}/√${n} = ${fmt(se, 4)}`, `z = (${fmt(xb, 4)} − ${fmt(mu, 4)})/${fmt(se, 4)} = <b>${fmt(z, 4)}</b>`, `|z| ${rej ? '≥' : '&lt;'} ${c} ⇒ <b>${rej ? 'reject the claim' : 'the claim is not rejected'}</b> (red = rejection region)`]); };
  ['#ztM', '#ztS', '#ztN', '#ztX', '#ztA'].forEach(s => $(s).oninput = zt); zt();
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which method? Recognise the question type</h2>
  <p class="lede">Half the marks are in spotting the right distribution. Pick one for each situation.</p><div id="wq"></div></section>`;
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
  <p class="lede">${EX.length} questions: every worked example (Ex 1–20) and every Check-your-progress question (Q1–24) of the book's Unit 4, plus practice questions. Topics marked "(extra)" are in the book but not in the 2026-27 exam. Normal answers use the book's 4-decimal Z-table.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS)].map(([k, v]) => `<button class="btn small ${EXF === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS).filter(([k]) => GEN[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX.filter(e => EXF === 'all' || e.topic === EXF).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS[e.topic] + (EXTRA[e.topic] ? ' ' + NOT : '')}, e)))).join('')}</div>`;
AD.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx(b.dataset.gen), {fresh:true})));
};
RD.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">MCQ, Assertion–Reason and case questions. Every answer comes with its reason; your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AD.quiz = () => quizStart();
RD.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [
    ['Random variable', 'a real-valued function on the sample space · discrete = counted · continuous = measured (P(one value) = 0)'],
    ['Distribution', 'valid ⇔ 0 ≤ pᵢ ≤ 1 and Σpᵢ = 1 · unknown k: put Σp = 1 · X itself may be negative'],
    ['Expectation', 'E(X) = μ = Σxᵢpᵢ (weighted average, no division by n) · E(X²) = Σxᵢ²pᵢ'],
    ['Variance, SD', 'Var(X) = Σ(x − μ)²p = E(X²) − [E(X)]² · σ = √Var · Bernoulli: Var = pq'],
    ['Bernoulli trials', 'finite n · independent · two outcomes · same p every trial (with replacement)'],
    ['Binomial B(n, p)', 'P(X = r) = ⁿCᵣ pʳ qⁿ⁻ʳ · mean np · variance npq · SD √(npq) · variance &lt; mean · at least one = 1 − qⁿ'],
    ['Poisson', 'P(X = x) = e<sup>−λ</sup>λˣ/x! · mean = variance = λ · SD √λ · λ = np for rare events · scale λ to the interval · P(x + 1) = P(x)·λ/(x + 1)'],
    ['Normal N(μ, σ²)', 'bell, symmetric about μ · mean = median = mode · total area 1 · tails never touch the axis · fixed by μ and σ'],
    ['z-score', 'Z = (X − μ)/σ · X = μ + Zσ · Z ~ N(0, 1) · positive above the mean, negative below'],
    ['Z-table', 'Φ(z) = left area · P(Z > a) = 1 − Φ(a) · P(a &lt; Z &lt; b) = Φ(b) − Φ(a) · Φ(−a) = 1 − Φ(a)'],
    ['Areas', 'μ ± σ: 68.27% · μ ± 2σ: 95.45% · μ ± 3σ: 99.73% · number expected = N × probability'],
    ['Reverse', 'area → z from the table body → x = μ + zσ · Φ(1.645) ≈ 0.95 · Φ(1.96) = 0.975 · Φ(2.33) ≈ 0.99'],
    ['Extra (not examined)', 'Z-test: n > 30, independent, random; z = (x̄ − μ)/(σ/√n); reject at 5% if |z| ≥ 1.96']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Not checking Σp = 1; treating a negative X value as invalid (only negative probabilities are invalid).</li><li>Dividing Σxp by n; Var written as Σx²p − Σxp (the mean must be squared); giving Var when SD is asked.</li>
  <li>Binomial with p changing (without replacement); writing pʳqʳ instead of pʳqⁿ⁻ʳ; "at most 5" read as X &lt; 5; adding many terms instead of using the complement.</li>
  <li>Poisson: λ not scaled to the interval (4 per minute ⇒ 16 for 4 minutes); P(0) = e<sup>−λ</sup> (0! = 1); SD = √λ, not λ.</li>
  <li>Normal: reading Φ as the right-hand area; losing the minus sign of z; dividing by σ² when N(μ, σ²) is given; giving a probability when "how many" is asked.</li>
  <li>Book slips: p 4.7 illustration — E(X) = 17/7 ≈ 2.43 (book 2.71) and E(Y) = 16/7, so the means are not equal; Ex 7 SD = √(8/9) ≈ 0.94 (book 0.95); Ex 8(c) P(X ≥ 6) = 130/512 (book writes 131/512; its final 382/512 is right); Ex 9 uses n = 4 for E and Var — with n = 2 they are 0.6 and 0.42 (book 1.2, 0.84); Ex 10 he must SHOOT at least 5 times; Ex 12 = 3125/93312 ≈ 0.0335 (book leaves out the last 1/6); Ex 14 = 0.380 and 0.620 (book 0.381, 0.619 from rounded terms); Ex 15 says "50 years" for 10; Ex 16(d) left unfinished (≈ 1); Ex 17 butterfly 6 has z = −1.18 (book drops the minus); CYP Q17 = 0.238 (key 0.235); CYP Q19(a) P(Z &lt; 1.20) = 0.8849 (key 0.11507 is the right-hand area); CYP Q22 has no key; Ex 2–3 say "die" for coin, Ex 5 calls marks "years".</li></ul></section>`;

LAB.examples = EX;

/* ==================== UPGRADE (2026-12): an animation, a dropdown of worked examples and "Commerce in action" on every concept tab ====================
   Items are built by the same templates as the Worked examples tab (buildEx), so the dropdown, the picture and the tests read one source.
   Scenes: u6Dist = a distribution built bar by bar (ΣP, k, E(X), Var); u6Bin = binomial bars and the event's terms adding up;
   u6Poi = Poisson bars, the event or its complement; u6Bell = area under the normal curve with the z-working;
   u6Ztab = the Z-table read row → column → cell, then the area; u6Zt = the Z-test statistic sliding against the rejection region. */
const u6Plain = h => String(h).replace(/<span class="frac"><span>(.*?)<\/span><span class="den">(.*?)<\/span><\/span>/g, '$1/$2').replace(/<sup>/g, '^').replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const u6Cut = (s, n = 66) => s.length > n ? s.slice(0, n - 1) + '…' : s;
const u6Tidy = s => String(s).replace(/^Book /, '');
const u6Q = q => u6Plain(q).replace(/^(Using the Z-table, find|Find)\s+/i, '');
function u6From(b, tag, x = {}){
  const ans = typeof b.ans === 'number' && isFinite(b.ans) ? b.ans : null;
  return Object.assign({id:b.id, t:x.t || u6Cut((tag === 'New' ? '' : u6Tidy(b.src) + ': ') + u6Q(b.q)), tag, q:b.q, steps:b.steps, ans, ansText:b.ansText, p:b.p, tpl:b.tpl ? b.tpl.name : '', topic:b.topic}, x.biz ? {biz:x.biz} : {});
}
const u6Book = (tab, keep, ex = []) => { ex.forEach((x, i) => x.id = 'n' + tab + (i + 1));   // stable ids for the new items: nrv1, nbinom2, …
  return EX.filter(keep).map(e => u6From(buildEx(Object.assign({topicLabel:TOPICS[e.topic]}, e)), 'Book')).concat(ex); };
const u6New = (tag, topic, q, tp, x = {}) => u6From(buildEx(Object.assign({id:'new', topic, topicLabel:TOPICS[topic], src:tag === 'Exam' ? 'Exam style' : 'Commerce', q}, tp)), tag, x);
const U6GT = {rv:['rv', 'ev'], binom:['bin'], pois:['poi'], norm:['nor'], ztab:['nor'], extra:['ztest']};
const u6Gen = tab => () => { for (;;){ const g = genEx(pick(U6GT[tab])); if (tab !== 'ztab' || ['nP', 'nInv', 'twoPct'].includes(g.tpl.name)) return u6From(g, 'New'); } };

const u6W = id => Math.max(280, Math.min(720, ($('#' + id) || {}).clientWidth || 560));
const u6Row = (k, v, hot) => `<tr class="${hot ? 'hot' : ''}"><td style="text-align:left;white-space:normal">${k}</td><td style="white-space:normal">${v}</td></tr>`;
const u6Tab = rows => rows.length ? `<div class="atw"><table class="atab">${rows.join('')}</table></div>` : '';
const u6Grid = (head, rows) => `<div class="atw"><table class="atab"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(([c, hot]) => `<tr class="${hot ? 'hot' : ''}">${c.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`;
const u6Ans = (it, t) => t > 0.999 ? `<p class="tip"><b>Answer:</b> ${String(it.steps[it.steps.length - 1]).replace(/^Answer:\s*/, '')}</p>` : '';
const u6Cl = v => Math.max(0, Math.min(1, v));
const u6Seg = (t, a, b) => u6Cl((t - a) / (b - a));
const u6Lerp = (a, b, s) => a + (b - a) * s;
const u6Sum = a => a.reduce((s, v) => s + v, 0);
const u6P = v => v !== 0 && Math.abs(v) < 1e-4 ? v.toExponential(2).replace('-', '−') : fmt(v, 4);
const u6Some = (arr, f) => arr.length > 8 ? arr.slice(0, 3).map(f).concat([u6Row('…', '…')], arr.slice(-4).map(f)) : arr.map(f);
const u6Note = s => s ? `<p class="note">${s}</p>` : '';
const u6Head = s => `<p class="note" style="margin:0 0 4px"><b>${s}</b></p>`;
const u6Bars = (pid, pts, o = {}) => barsSVG(pts, Object.assign({w:u6W('u6G-' + pid), h:220}, o));
const u6BellW = (pid, mu, sd, lo, hi, o = {}) => bellSVG(mu, sd, lo, hi, Object.assign({w:u6W('u6G-' + pid), h:210}, o));
function u6Put(pid, it, t, gr, note){ const G = $('#u6G-' + pid), R = $('#u6R-' + pid); if (!G || !R) return;
  if (!gr){ G.innerHTML = '<p class="note">No picture for this one: it is a written answer.</p>'; R.innerHTML = u6Ans(it, t); return; }
  G.innerHTML = gr[0]; R.innerHTML = gr[1] + u6Note(note) + u6Ans(it, t); }

/* ---- scene data for the book's written-answer items (the template items carry their own numbers) ---- */
const U6R20 = Math.sqrt(20 / 7);
const U6SC = {
 rv:{
  r0:{mode:'set', tabs:[{lab:'Y = tails − heads, 2 coins', xs:[-2, 0, 2], ps:[1 / 4, 1 / 2, 1 / 4]}], note:'HH → −2; HT, TH → 0; TT → 2. The values of Y are −2, 0, 2.'},
  r1:{mode:'set', tabs:[{lab:'X = amount won (₹)', xs:[-2, 5], ps:[1 / 2, 1 / 2]}], note:'Odd number → −2 (a loss), even number → 5.'},
  r2:{mode:'set', tabs:[{lab:'X = heads in 3 tosses', xs:[0, 1, 2, 3], ps:[1 / 8, 3 / 8, 3 / 8, 1 / 8]}]},
  r4:{mode:'set', tabs:[{lab:'X = defective baskets, 2 drawn without replacement', xs:[0, 1, 2], ps:[182 / 380, 168 / 380, 30 / 380]}]},
  q1:{mode:'valid', tabs:[{lab:'(a)', xs:[-1, 0, 1, 2], ps:[0.1, 0.8, 0.001, 0.2]}, {lab:'(b)', xs:[1, 2, 3, 4, 5], ps:[0.1, 0.4, 0.05, -0.2, 0.2]}, {lab:'(c)', xs:[-2, 2, 5], ps:[0.5, 0.2, 0.3]}]},
  q2:{mode:'set', tabs:[{lab:'X = red pens in 2 draws, put back', xs:[0, 1, 2], ps:[4 / 9, 4 / 9, 1 / 9]}]},
  s1:{mode:'valid', tabs:[{lab:'(a)', xs:[1, 2, 3], ps:[0.4, 0.4, 0.3]}, {lab:'(b)', xs:[-1, 0, 1], ps:[0.6, -0.1, 0.5]}, {lab:'(c)', xs:[-2, 0, 2], ps:[0.25, 0.5, 0.25]}, {lab:'(d)', xs:[1, 2], ps:[0.7, 0.2]}],
    note:'Tables (a) and (d) give no X values; 1, 2, 3 are used only to draw them.'},
  s3:{mode:'cont', mu:14, sd:1.2, note:'An illustrative curve (μ = 14 s, σ = 1.2 s): a measured time can be any value, so probability is an area under a curve, not a bar.'},
  s4:{mode:'set', tabs:[{lab:'X = defective bulbs in a box of 50', xs:range(0, 8), ps:binPmf(50, 0.04).slice(0, 9)}], nosum:true,
    note:'Only whole numbers 0, 1, 2, … are possible: separate bars with gaps. (A defect rate of 4% is assumed only to draw it; bars after 8 are too small to see.)'},
  v47:{mode:'ev', tabs:[{lab:'X: 1, 2, 3, 4', v:'X', xs:[1, 2, 3, 4], ps:[1 / 7, 3 / 7, 2 / 7, 1 / 7]}, {lab:'Y: −1, 0, 4, 5', v:'Y', xs:[-1, 0, 4, 5], ps:[1 / 7, 2 / 7, 3 / 7, 1 / 7]}], ask:'E'},
  s7:{mode:'ev', tabs:[{lab:'P(X = x) = kx, k = 0.1', xs:[1, 2, 3, 4], ps:[0.1, 0.2, 0.3, 0.4]}], ask:'Var', pre:[['k + 2k + 3k + 4k = 1', 'k = 0.1']]},
  s8:{mode:'ev', tabs:[{lab:'one X with E(X) = 2, E(X²) = 5: X = 1 or 3, each ½', xs:[1, 3], ps:[0.5, 0.5]}], ask:'SD', note:'Any X with E(X) = 2 and E(X²) = 5 has the same σ; this one is drawn as an example.'}},
 binom:{
  b7:{mode:'event', n:4, p:2 / 3, use:[0, 1, 2, 3, 4], lbl:'P(0) + … + P(4)'},
  b9:{mode:'event', n:2, p:0.3, use:[0, 1, 2], lbl:'P(0) + P(1) + P(2)'},
  b11:{mode:'geo', p:1 / 6, K:12},
  b12:{mode:'event', n:6, p:1 / 6, use:[2], lbl:'P(two 5s in 6 throws)', times:[1 / 6, '× P(a 5 on the 7th throw)']},
  s16:{mode:'mv', n:20, p:0.2, note:'Mean 4 is possible (here n = 20, p = 0.2), but then the variance is npq = 3.2, less than the mean. Variance 5 would need q = 5/4 > 1: impossible.'}},
 pois:{
  p13a:{mode:'fit', obs:[109, 65, 22, 3, 1]}, p13b:{mode:'fit', obs:[109, 65, 22, 3, 1]},
  p14c:{mode:'mean', lam:3.2, rows:[['mean = λ', '3.2'], ['variance = λ', '3.2']]},
  p16a:{mode:'mean', lam:5, rows:[['rate', '30 an hour'], ['10 minutes', '1/6 hour'], ['λ = 30 × 1/6', '5']]},
  p16d:{mode:'event', lam:25, use:[0, 1], comp:true, lbl:'P(X ≥ 2)', scale:'last 50 minutes: 30 × 50/60 = 25'},
  q12:{mode:'cum', lam:4.5, target:0.9},
  q15:{mode:'mean', lam:2, rows:[['mean = λ', '2'], ['variance = λ', '2']]},
  q16:{mode:'event', lam:3, use:[0], lbl:'P(X = 0)', scale:'np = 100 × 0.03 = 3', note:'The question rounds e<sup>−3</sup> = 0.0498 to 0.05.'},
  s18:{mode:'event', lam:2, use:[0], lbl:'P(X = 0)', scale:'P(1) = P(2) ⇒ λ = 2'},
  s21:{mode:'mean', lam:9, rows:[['variance = mean', '9'], ['SD = √9', '3']]}},
 norm:{
  n17:{mode:'two', mu:3, sd:U6R20, lo:3 - U6R20, hi:3 + U6R20, label:'μ ± σ', rows:[['μ = 21/7', '3'], ['Σ(x − μ)²', '20'], ['σ = √(20/7)', fmt(U6R20, 4)], ['μ ± σ', `${fmt(3 - U6R20, 2)} to ${fmt(3 + U6R20, 2)}`]],
    note:'A normal curve with μ = 3, σ ≈ 1.69 is drawn only to show where μ ± σ lies.'},
  n19a:{mode:'area', mu:700, sd:180, lo:-Infinity, hi:800, pct:true},
  n19b:{mode:'area', mu:700, sd:180, lo:-Infinity, hi:420, pct:true},
  q20:{mode:'area', mu:62, sd:11, lo:-Infinity, hi:74, pct:true},
  q20b:{mode:'area', mu:62, sd:11, lo:-Infinity, hi:74, N:50},
  q24:{mode:'two', mu:50, sd:10, lo:45, hi:64, label:'61%', rows:[['31% under 45: Φ(z₁) = 0.31', 'z₁ = −0.50'], ['8% over 64: Φ(z₂) = 0.92', 'z₂ = 1.40'], ['μ − 0.5σ = 45, μ + 1.4σ = 64', '1.9σ = 19'], ['σ, μ', '10, 50']]},
  s23:{mode:'two', mu:0, sd:1, lo:0.875, hi:1.6, label:'', rows:[['Accountancy: z = (82 − 75)/8', '0.875'], ['Maths: z = (78 − 70)/5', '1.6'], ['higher z', 'Maths']],
    note:'Both marks on one standard scale: the shaded gap (0.725 SD) is how much further above its class mean the Maths mark is.'},
  s26:{mode:'inv', mu:500, sd:4, z:1.645, left:0.95, side:'above'}},
 ztab:{
  n19a:{looks:[{z:0.56}], lo:-Infinity, hi:0.56}, n19b:{looks:[{z:-1.56}], lo:-Infinity, hi:-1.56},
  q20:{looks:[{z:1.09}], lo:-Infinity, hi:1.09}, q20b:{looks:[{z:1.09}], lo:-Infinity, hi:1.09},
  q24:{looks:[{z:-0.5, inv:true, area:0.31}, {z:1.4, inv:true, area:0.92}], lo:-0.5, hi:1.4,
    note:'For 0.92 the table has Φ(1.40) = 0.9192 and Φ(1.41) = 0.9207: 1.41 is a shade closer (0.0007 against 0.0008), but the book takes 1.40, which gives μ = 50, σ = 10 (1.41 gives 49.97 and 9.95).'},
  s26:{looks:[{z:1.64, inv:true, area:0.95}, {z:1.65, inv:true, area:0.95}], lo:1.645, hi:Infinity, label:'5%', finLab:'area above z = 1.645',
    note:'0.95 lies exactly half-way between Φ(1.64) = 0.9495 and Φ(1.65) = 0.9505, so z = 1.645.'}},
 extra:{
  t1:{mu:500, sd:12, n:36, xbar:497, note:'The book\'s question asks only for the size rule (n > 30); the picture runs this tab\'s example: claim 500 g, σ = 12 g, n = 36, x̄ = 497 g.'}}};

/* ---- random variables: build the distribution ---- */
function u6DistData(it){
  if (it._d) return it._d;
  const p = it.p || {}, S = U6SC.rv[it.id]; let d = {mode:'none'};
  if (S) d = S;
  else if (it.tpl === 'ev') d = {mode:'ev', tabs:[{lab:'the distribution of X', xs:p.xs, ps:p.ps}], ask:p.ask || 'E'};
  else if (it.tpl === 'kfind'){ const ab = p.cells.map(cellAB), A = u6Sum(ab.map(c => c.a)), B = u6Sum(ab.map(c => c.b)), k = (1 - B) / A, ask = p.ask || {t:'k'};
    const set = ask.t === 'k' ? [] : p.xs.map((x, i) => i).filter(i => ({eq:p.xs[i] === ask.v, ge:p.xs[i] >= ask.v, le:p.xs[i] <= ask.v, gt:p.xs[i] > ask.v, lt:p.xs[i] < ask.v})[ask.t]);
    d = {mode:'k', xs:p.xs, cells:p.cells, ab, A, B, k, set, lbl:ask.t === 'k' ? '' : evLbl(ask.t, ask.v)}; }
  else if (it.tpl === 'valid') d = {mode:'valid', tabs:[{lab:'', xs:p.xs, ps:p.ps}]};
  else if (it.tpl === 'bin') d = {mode:'set', tabs:[{lab:`X ~ B(${p.n}, ${pS(p.p)})`, xs:range(0, p.n), ps:binPmf(p.n, p.p)}], set:binSet(p.n, p.kind, p.r), lbl:evLbl(p.kind, p.r)};
  return it._d = d;
}
function u6Ev(pid, it, t, d){
  const m = d.tabs.length, span = 0.92 / m, j = Math.min(m - 1, Math.floor(Math.min(t, 0.9199) / span)), s = t >= 0.92 ? 1 : u6Cl((t - j * span) / span), tb = d.tabs[j], n = tb.xs.length, two = d.ask !== 'E';
  const Ev = b => u6Sum(b.xs.map((x, i) => x * b.ps[i])), E = Ev(tb), E2 = u6Sum(tb.xs.map((x, i) => x * x * tb.ps[i])), V = Math.max(0, E2 - E * E), g = u6Seg(s, 0, 0.6) * n, v = tb.v || 'X';
  const G = u6Head(tb.lab) + u6Bars(pid, tb.xs.map((x, i) => ({x, p:tb.ps[i] * u6Cl(g - i)})), {ymax:Math.max(...tb.ps) * 1.15, xl:'x', mean:s >= 0.6 ? u6Lerp(tb.xs[0], E, u6Seg(s, 0.6, 0.8)) : null});
  const rows = tb.xs.slice(0, Math.floor(g + 1e-9)).map((x, i) => [[x, nf(tb.ps[i]), nf(x * tb.ps[i])].concat(two ? [nf(x * x * tb.ps[i])] : []), false]);
  if (s >= 0.6) rows.push([['Σ', nf(u6Sum(tb.ps)), nf(E)].concat(two ? [nf(E2)] : []), true]);
  const r2 = (d.pre || []).map(([a, b]) => u6Row(a, b)).concat(d.tabs.slice(0, j).map(b => u6Row(`E(${b.v || 'X'})`, vS(Ev(b)))));
  if (s >= 0.6) r2.push(u6Row(`E(${v}) = Σxp`, vS(E), s < 0.85 || !two));
  if (two && s >= 0.85) r2.push(u6Row('E(X²) = Σx²p', vS(E2)), u6Row('Var = E(X²) − [E(X)]²', vS(V), true), u6Row('σ = √Var', fmt(Math.sqrt(V), 4), true));
  return [G, u6Grid(['x', 'p', 'xp'].concat(two ? ['x²p'] : []), rows) + u6Tab(r2)];
}
function u6K(pid, it, t, d){
  const s1 = u6Seg(t, 0.05, 0.5), kk = d.k * s1, ps = d.ab.map(c => c.a * kk + c.b), fin = d.ab.map(c => c.a * d.k + c.b), S = d.A * kk + d.B;
  const on = d.set.slice(0, Math.round(u6Seg(t, 0.55, 0.85) * d.set.length));
  const G = u6Head(`P(X) = ${d.cells.map(pretty).join(', ')}`) + u6Bars(pid, d.xs.map((x, i) => ({x, p:ps[i], on:on.includes(i)})), {ymax:Math.max(...fin) * 1.15, xl:'x'});
  const rows = [u6Row('ΣP(X) = 1 gives', `${nf(d.A)}k${d.B ? ` + ${nf(d.B)}` : ''} = 1`), u6Row('k now', fmt(kk, 4), t < 0.5), u6Row('ΣP now', fmt(S, 4) + (s1 >= 1 ? ' ✓' : ''), t < 0.5)];
  if (t >= 0.5) rows.push(u6Row('k', fr(d.k), !d.set.length));
  if (d.set.length && t >= 0.55){ on.forEach(i => rows.push(u6Row(`P(X = ${d.xs[i]})`, nf(fin[i])))); rows.push(u6Row(`${d.lbl} so far`, nf(u6Sum(on.map(i => fin[i]))), true)); }
  else if (t >= 0.55) rows.push(u6Row('so P(X)', d.xs.map((x, i) => `${x} → ${nf(fin[i])}`).join(', ')));
  return [G, u6Tab(rows)];
}
function u6Valid(pid, it, t, d){
  const m = d.tabs.length, span = 0.95 / m, j = Math.min(m - 1, Math.floor(Math.min(t, 0.9499) / span)), s = t >= 0.95 ? 1 : u6Cl((t - j * span) / span), tb = d.tabs[j], n = tb.xs.length, g = u6Seg(s, 0, 0.55) * n;
  const bad = p => p < 0 || p > 1, ok = b => !b.ps.some(bad) && Math.abs(u6Sum(b.ps) - 1) < 1e-9, S = u6Sum(tb.ps), name = b => b.lab ? `table ${b.lab}` : 'verdict';
  const G = u6Head(tb.lab ? `Table ${tb.lab}` : 'Is it a probability distribution?') + u6Bars(pid, tb.xs.map((x, i) => ({x, p:Math.max(0, tb.ps[i]) * u6Cl(g - i), on:bad(tb.ps[i])})), {ymax:Math.max(...tb.ps.map(Math.abs)) * 1.15, xl:'x'})
    + (tb.ps.some(bad) ? u6Note('Highlighted = a probability outside 0 … 1 (a negative one is drawn at 0).') : '');
  const rows = tb.xs.slice(0, Math.floor(g + 1e-9)).map((x, i) => [[x, fmt(tb.ps[i], 4), bad(tb.ps[i]) ? '✗' : '✓'], bad(tb.ps[i])]);
  if (s >= 0.65) rows.push([['Σ', fmt(S, 4), Math.abs(S - 1) < 1e-9 ? '= 1 ✓' : '≠ 1 ✗'], true]);
  const r2 = d.tabs.slice(0, j).map(b => u6Row(name(b), ok(b) ? 'valid' : 'not valid'));
  if (s >= 0.85) r2.push(u6Row(name(tb), ok(tb) ? 'valid ✓' : 'not valid ✗', true));
  return [G, u6Grid(['x', 'P', '0 ≤ P ≤ 1'], rows) + u6Tab(r2)];
}
function u6Set(pid, it, t, d){
  const tb = d.tabs[0], n = tb.xs.length, g = u6Seg(t, 0, 0.45) * n, set = d.set || [], on = set.slice(0, Math.round(u6Seg(t, 0.5, 0.85) * set.length));
  const G = u6Head(tb.lab) + u6Bars(pid, tb.xs.map((x, i) => ({x, p:tb.ps[i] * u6Cl(g - i), on:on.includes(i)})), {ymax:Math.max(...tb.ps) * 1.15, xl:'x'});
  const rows = tb.xs.slice(0, Math.floor(g + 1e-9)).map((x, i) => [[x, vS(tb.ps[i])], on.includes(i)]), r2 = [];
  if (set.length){ if (t >= 0.5) r2.push(u6Row(`${d.lbl} so far`, vS(u6Sum(on.map(i => tb.ps[i]))), true)); }
  else if (!d.nosum && t >= 0.6) r2.push(u6Row('ΣP', `${vS(u6Sum(tb.ps))} ✓`, true));
  return [G, u6Grid(['x', 'P(X = x)'], rows) + u6Tab(r2)];
}
function u6Cont(pid, it, t, d){
  const x = d.mu - 3 * d.sd + 6 * d.sd * u6Seg(t, 0.05, 0.85), a = PhiX((x - d.mu) / d.sd);
  return [u6Head('A continuous variable: probability = area') + u6BellW(pid, d.mu, d.sd, -Infinity, x, {label:t >= 0.85 ? fmt(a, 4) : ''}),
    u6Tab([u6Row('values possible', 'any number in an interval'), u6Row('P(one exact value)', '0'), u6Row(`P(X ≤ ${fmt(x, 2)})`, fmt(a, 4), true)])];
}
function u6Dist(pid, it, t){ const d = u6DistData(it), f = {ev:u6Ev, k:u6K, valid:u6Valid, set:u6Set, cont:u6Cont}[d.mode]; u6Put(pid, it, t, f ? f(pid, it, t, d) : null, d.note); }

/* ---- an event on a bar chart: the terms light up and add (binomial and Poisson) ---- */
function u6Event(pid, t, P, d, head, rows0, term, xl){
  const xs = range(0, P.length - 1), grow = u6Seg(t, 0, 0.35), on = d.use.slice(0, Math.round(u6Seg(t, 0.4, 0.85) * d.use.length)), sum = u6Sum(on.map(k => P[k])), full = u6Sum(d.use.map(k => P[k]));
  const G = u6Head(head) + u6Bars(pid, xs.map(k => ({x:k, p:P[k] * grow, on:on.includes(k)})), {ymax:Math.max(...P) * 1.15, xl, mean:t >= 0.9 ? d.mean : null})
    + (d.comp ? u6Note(`Highlighted = the complement; ${d.lbl} = 1 − their sum.`) : '');
  const rows = rows0.concat(u6Some(on, k => u6Row(term(k), u6P(P[k]))));
  if (t >= 0.4) rows.push(u6Row(d.comp ? 'complement so far' : 'sum so far', u6P(sum), t < 0.9));
  if (t >= 0.9) rows.push(d.comp ? u6Row(`${d.lbl} = 1 − ${u6P(full)}`, u6P(1 - full), true) : d.times ? u6Row(`${d.times[1]} = ${fr(d.times[0])}`, `${u6P(full)} × ${fr(d.times[0])} = ${u6P(full * d.times[0])}`, true) : u6Row(d.lbl, u6P(full), true));
  return [G, u6Tab(rows)];
}

/* ---- binomial ---- */
function u6BinData(it){
  if (it._d) return it._d;
  const p = it.p || {}, S = U6SC.binom[it.id]; let d = {mode:'none'};
  if (S) d = S;
  else if (it.tpl === 'bin'){ const set = binSet(p.n, p.kind, p.r), other = range(0, p.n).filter(k => !set.includes(k)), comp = p.kind !== 'eq' && other.length < set.length;
    d = {mode:'event', n:p.n, p:p.p, use:comp ? other : set, comp, lbl:evLbl(p.kind, p.r)}; }
  else if (it.tpl === 'binMV') d = {mode:'mv', n:p.n, p:p.p};
  else if (it.tpl === 'binInv'){ const q = p.v / p.m, pp = 1 - q; d = {mode:'inv', m:p.m, v:p.v, q, p:pp, n:Math.round(p.m / pp), r:p.r}; }
  else if (it.tpl === 'atLeast'){ const q = 1 - p.p; let n = 1; while (p.strict ? !(1 - q ** n > p.target + 1e-12) : !(1 - q ** n >= p.target - 1e-12)) n++; d = {mode:'atl', p:p.p, target:p.target, strict:!!p.strict, n}; }
  return it._d = d;
}
function u6Bin(pid, it, t){
  const d = u6BinData(it), q = 1 - d.p; let gr = null;
  if (d.mode === 'event'){ d.mean = d.n * d.p;
    gr = u6Event(pid, t, binPmf(d.n, d.p), d, `X ~ B(${d.n}, ${pS(d.p)})`, [u6Row('n, p, q', `${d.n}, ${pS(d.p)}, ${pS(q)}`), u6Row('event', d.lbl + (d.comp ? ' — use the complement' : ''))],
      k => `P(${k}) = ${Cn(d.n, k)}p<sup>${k}</sup>q<sup>${d.n - k}</sup>`, 'r'); }
  else if (d.mode === 'mv' || d.mode === 'inv'){ const P = binPmf(d.n, d.p), inv = d.mode === 'inv', g0 = inv ? 0.45 : 0, grow = u6Seg(t, g0, g0 + 0.3), m = d.n * d.p, v = m * q;
    const mt = inv ? 0.8 : 0.4, mean = t >= mt ? u6Lerp(0, m, u6Seg(t, mt, mt + 0.15)) : null, hit = inv && d.r != null && t >= 0.85;
    const G = u6Head(`X ~ B(${d.n}, ${pS(d.p)})`) + u6Bars(pid, range(0, d.n).map(k => ({x:k, p:P[k] * grow, on:hit && k === d.r})), {ymax:Math.max(...P) * 1.15, xl:'r', mean}), rows = [];
    if (inv){ if (t >= 0.05) rows.push(u6Row('q = npq ÷ np', `${fr(d.v)} ÷ ${fr(d.m)} = ${fr(d.q)}`, t < 0.2)); if (t >= 0.2) rows.push(u6Row('p = 1 − q', fr(d.p), t < 0.33));
      if (t >= 0.33) rows.push(u6Row('n = np ÷ p', `${fr(d.m)} ÷ ${fr(d.p)} = ${d.n}`, t < 0.45)); if (hit) rows.push(u6Row(`P(X = ${d.r})`, u6P(P[d.r]), true)); }
    else { rows.push(u6Row('n, p, q', `${d.n}, ${pS(d.p)}, ${pS(q)}`)); if (t >= 0.4) rows.push(u6Row('mean = np', `${d.n} × ${pS(d.p)} = ${vS(m)}`, t < 0.7));
      if (t >= 0.7) rows.push(u6Row('variance = npq', vS(v), t < 0.85)); if (t >= 0.85) rows.push(u6Row('SD = √(npq)', fmt(Math.sqrt(v), 4), true)); }
    gr = [G, u6Tab(rows)]; }
  else if (d.mode === 'atl'){ const K = d.n + 2, ks = range(1, K), vals = ks.map(k => 1 - q ** k), g = u6Seg(t, 0, 0.85) * K, okv = v => d.strict ? v > d.target + 1e-12 : v >= d.target - 1e-12;
    const G = u6Head(`P(at least one success in n trials) = 1 − (${pS(q)})<sup>n</sup>`) + u6Bars(pid, ks.map((k, i) => ({x:k, p:vals[i] * u6Cl(g - i), on:g >= i + 1 && okv(vals[i])})), {ymax:1.1, xl:'n'});
    const rows = [u6Row('target', `${d.strict ? '>' : '≥'} ${d.target}`)].concat(ks.slice(0, Math.floor(g + 1e-9)).slice(-6).map(k => u6Row(`n = ${k}`, `${fmt(1 - q ** k, 4)} ${okv(1 - q ** k) ? '✓' : '✗'}`, k === d.n)));
    if (t >= 0.9) rows.push(u6Row('smallest n', String(d.n), true));
    gr = [G + u6Note('Highlighted = enough trials.'), u6Tab(rows)]; }
  else if (d.mode === 'geo'){ const ks = range(1, d.K), P = ks.map(k => q ** (k - 1) * d.p), g = u6Seg(t, 0, 0.7) * d.K, shown = ks.filter((k, i) => g >= i + 1);
    const so = u6Sum(shown.filter(k => k % 2).map(k => P[k - 1])), ev = u6Sum(shown.filter(k => !(k % 2)).map(k => P[k - 1]));
    const G = u6Head('P(the first 1 comes on throw k) = (5/6)<sup>k−1</sup>(1/6)') + u6Bars(pid, ks.map((k, i) => ({x:k, p:P[i] * u6Cl(g - i), on:k % 2 === 1})), {ymax:d.p * 1.15, xl:'throw k'})
      + u6Note('Highlighted = Sonal\'s throws (1, 3, 5, …); the bars go on for ever.');
    const rows = [u6Row(`Sonal so far (${shown.filter(k => k % 2).length} terms)`, fmt(so, 4), t < 0.8), u6Row(`Anannya so far (${shown.filter(k => !(k % 2)).length} terms)`, fmt(ev, 4), t < 0.8)];
    if (t >= 0.8) rows.push(u6Row('Sonal: a/(1 − r) = (1/6) ÷ (11/36)', `6/11 ≈ ${fmt(6 / 11, 4)}`, true), u6Row('Anannya: 1 − 6/11', `5/11 ≈ ${fmt(5 / 11, 4)}`, true));
    gr = [G, u6Tab(rows)]; }
  u6Put(pid, it, t, gr, d.note);
}

/* ---- Poisson ---- */
function u6PoiData(it){
  if (it._d) return it._d;
  const p = it.p || {}, S = U6SC.pois[it.id]; let d = {mode:'none'};
  if (S) d = S;
  else if (it.tpl === 'pois'){ const k = p.kind || 'eq', x = p.x, use = k === 'eq' ? [x] : k === 'le' ? range(0, x) : k === 'lt' ? range(0, x - 1) : k === 'ge' ? range(0, x - 1) : range(0, x);
    d = {mode:'event', lam:p.lam, use, comp:k === 'ge' || k === 'gt', lbl:evLbl(k, x), pct:!!p.pct, scale:p.scale}; }
  return it._d = d;
}
function u6Poi(pid, it, t){
  const d = u6PoiData(it); if (d.mode === 'none') return u6Put(pid, it, t, null);
  if (d.mode === 'fit'){ const N = u6Sum(d.obs), xs = range(0, d.obs.length - 1), kf = xs.map(k => k * d.obs[k]), L = u6Sum(kf) / N, PP = poisPmf(L, xs.length - 1);
    const grow = u6Seg(t, 0, 0.3), nr = Math.floor(u6Seg(t, 0.1, 0.45) * xs.length + 1e-9), nd = Math.floor(u6Seg(t, 0.55, 0.9) * xs.length + 1e-9);
    const G = u6Head('Observed share of corps-years (bars) and the Poisson model (dots)') + u6Bars(pid, xs.map(k => ({x:k, p:d.obs[k] / N * grow})), {ymax:Math.max(...d.obs) / N * 1.15, xl:'deaths k', dots:nd ? xs.slice(0, nd).map(k => ({x:k, p:PP[k]})) : undefined});
    const rows = xs.slice(0, nr).map(k => [[k, d.obs[k], kf[k], k < nd ? fmt(N * PP[k], 1) : '…'], false]);
    if (t >= 0.45) rows.push([['Σ', N, u6Sum(kf), t >= 0.9 ? fmt(N * u6Sum(PP), 1) : ''], true]);
    return u6Put(pid, it, t, [G, u6Grid(['k', 'f', 'kf', `${N}·P(k)`], rows) + (t >= 0.5 ? u6Tab([u6Row('λ = Σkf ÷ Σf', `${u6Sum(kf)}/${N} = ${fmt(L, 4)}`, true)]) : '')],
      t >= 0.9 ? 'Expected counts close to the observed ones ⇒ the Poisson model fits.' : ''); }
  const lam = d.lam, top = Math.min(60, Math.max(5, Math.ceil(lam + 3 * Math.sqrt(lam)), ...(d.use || [0]).map(k => k + 2))), P = poisPmf(lam, top), xs = range(0, top);
  let gr = null;
  if (d.mode === 'event'){ d.mean = lam;
    gr = u6Event(pid, t, P, d, `Poisson, λ = ${fmt(lam, 4)}`, [u6Row('λ', d.scale || fmt(lam, 4)), u6Row('e<sup>−λ</sup>', Math.exp(-lam) < 1e-4 ? u6P(Math.exp(-lam)) : fmt(Math.exp(-lam), 5)), u6Row('event', d.lbl + (d.comp ? ' — no upper limit: use the complement' : ''))],
      k => `P(${k}) = e<sup>−λ</sup>λ<sup>${k}</sup>/${k}!`, 'x');
    if (d.pct && t >= 0.9){ const v = u6Sum(d.use.map(k => P[k])); gr[1] += u6Tab([u6Row('as a %', `${fmt((d.comp ? 1 - v : v) * 100, 2)}%`, true)]); } }
  else if (d.mode === 'mean'){ const nr = Math.ceil(u6Seg(t, 0.4, 0.9) * d.rows.length);
    gr = [u6Head(`Poisson, λ = ${fmt(lam, 4)}`) + u6Bars(pid, xs.map(k => ({x:k, p:P[k] * u6Seg(t, 0, 0.4)})), {ymax:Math.max(...P) * 1.15, xl:'x', mean:t >= 0.45 ? u6Lerp(0, lam, u6Seg(t, 0.45, 0.75)) : null}),
      u6Tab(d.rows.slice(0, nr).map(([a, b], i) => u6Row(a, b, i === nr - 1)))]; }
  else if (d.mode === 'cum'){ const cum = []; P.forEach((v, k) => cum.push((k ? cum[k - 1] : 0) + v)); const K = cum.findIndex(c => c >= d.target), nOn = Math.round(u6Seg(t, 0.35, 0.85) * (K + 1));
    const G = u6Head(`Poisson, λ = ${fmt(lam, 4)}: k executives cope when X ≤ k`) + u6Bars(pid, xs.map(k => ({x:k, p:P[k] * u6Seg(t, 0, 0.3), on:k < nOn})), {ymax:Math.max(...P) * 1.15, xl:'calls in 5 minutes'});
    const rows = [u6Row('need', `P(X ≤ k) ≥ ${d.target}`)].concat(range(0, nOn - 1).slice(-5).map(k => u6Row(`P(X ≤ ${k})`, `${fmt(cum[k], 4)} ${cum[k] >= d.target ? '✓' : '✗'}`, k === K)));
    if (t >= 0.9) rows.push(u6Row('fewest executives', String(K), true));
    gr = [G, u6Tab(rows)]; }
  u6Put(pid, it, t, gr, d.note);
}

/* ---- normal: the area grows under the curve ---- */
function u6NormData(it){
  if (it._d) return it._d;
  const p = it.p || {}, S = U6SC.norm[it.id]; let d = {mode:'none'};
  if (S) d = S;
  else if (it.tpl === 'nP'){ const k = p.kind, std = !!p.std; d = {mode:'area', mu:std ? 0 : p.mu, sd:std ? 1 : p.sd, std, lo:k === 'btw' || k === 'gt' || k === 'ge' ? p.a : -Infinity, hi:k === 'btw' ? p.b : k === 'lt' || k === 'le' ? p.a : Infinity, N:p.N, pct:p.pct}; }
  else if (it.tpl === 'zs') d = {mode:'z', mu:p.mu, sd:p.sd, x:p.x};
  else if (it.tpl === 'xz') d = {mode:'z', mu:p.mu, sd:p.sd, x:p.mu + p.z * p.sd, back:true, z:p.z};
  else if (it.tpl === 'nInv'){ const left = (p.side || 'below') === 'below' ? p.area : r4(1 - p.area); d = {mode:'inv', mu:p.mu, sd:p.sd, z:zFor(left).z, left, side:p.side || 'below'}; }
  else if (it.tpl === 'zList') d = {mode:'list', mu:p.mu, sd:p.sd, xs:p.xs};
  else if (it.tpl === 'twoPct'){ const z1 = zFor(p.pb / 100).z, z2 = zFor(1 - p.pa / 100).z, s = (p.x2 - p.x1) / (z2 - z1), m = p.x1 - z1 * s;
    d = {mode:'two', mu:m, sd:s, lo:p.x1, hi:p.x2, label:`${fmt(100 - p.pb - p.pa, 2)}%`, rows:[[`${fmt(p.pb, 2)}% below ${p.x1}`, `z₁ = ${zf(z1)}`], [`${fmt(p.pa, 2)}% above ${p.x2}`, `z₂ = ${zf(z2)}`], ['σ = (x₂ − x₁)/(z₂ − z₁)', fmt(s, 4)], ['μ = x₁ − z₁σ', fmt(m, 4)]]}; }
  return it._d = d;
}
function u6Bell(pid, it, t){
  const d = u6NormData(it); if (d.mode === 'none') return u6Put(pid, it, t, null);
  const mu = d.mu, sd = d.sd, a0 = mu - 3.7 * sd, a1 = mu + 3.7 * sd, rows = [], exact = (l, h) => PhiX((h - mu) / sd) - PhiX((l - mu) / sd);
  let G = '';
  if (d.mode === 'area'){ const zz = x => d.std ? x : zr((x - mu) / sd), bs = [d.lo, d.hi].filter(isFinite), zs = bs.map(zz), s = u6Seg(t, 0.25, 0.85);
    const area = !isFinite(d.lo) ? PHI(zz(d.hi)) : !isFinite(d.hi) ? r4(1 - PHI(zz(d.lo))) : r4(PHI(zz(d.hi)) - PHI(zz(d.lo)));
    let hi = d.hi; if (s < 1) hi = !isFinite(d.lo) ? u6Lerp(a0, Math.max(a0, d.hi), s) : !isFinite(d.hi) ? u6Lerp(d.lo, a1, s) : u6Lerp(d.lo, d.hi, s);
    G = u6BellW(pid, mu, sd, d.lo, hi, {label:t >= 0.88 ? fix(area, 4) : ''});
    if (!d.std) rows.push(u6Row('μ, σ', `${mu}, ${sd}`));
    bs.forEach((b, i) => { if (t >= 0.06 + 0.08 * i) rows.push(u6Row(d.std ? 'z' : `z for ${b}`, d.std ? zf(b) : `(${b} − ${mu})/${sd} ≈ ${zf(zs[i])}`)); });
    if (t >= 0.2) zs.forEach(z => rows.push(u6Row('table', PhiLine(z))));
    if (t >= 0.25 && t < 0.88) rows.push(u6Row('shaded so far', fmt(exact(d.lo, hi), 4), true));
    if (t >= 0.88){ rows.push(u6Row('area', fix(area, 4), !d.N && !d.pct)); if (d.N) rows.push(u6Row(`× ${d.N}`, `${fmt(d.N * area, 2)} ≈ ${Math.round(d.N * area)}`, true)); if (d.pct) rows.push(u6Row('as a %', `${fmt(area * 100, 2)}%`, true)); } }
  else if (d.mode === 'z'){ const z = (d.x - mu) / sd, xc = u6Lerp(mu, d.x, u6Seg(t, 0.15, 0.8));
    G = u6BellW(pid, mu, sd, Math.min(mu, xc), Math.max(mu, xc), {label:t >= 0.85 ? `z = ${fmt(z, 2)}` : ''});
    rows.push(u6Row('μ, σ', `${mu}, ${sd}`));
    if (d.back){ rows.push(u6Row('z', fmt(d.z, 4))); if (t >= 0.3) rows.push(u6Row('zσ', `${fmt(d.z, 4)} × ${sd} = ${fmt(d.z * sd, 4)}`, t < 0.85)); if (t >= 0.85) rows.push(u6Row('x = μ + zσ', fmt(d.x, 4), true)); }
    else { rows.push(u6Row('x', d.x)); if (t >= 0.3) rows.push(u6Row('x − μ', fmt(d.x - mu, 4), t < 0.85)); if (t >= 0.85) rows.push(u6Row('z = (x − μ)/σ', fmt(z, 4), true)); }
    if (t > 0.15 && t < 0.85) rows.push(u6Row('distance so far', `${fmt((xc - mu) / sd, 2)} σ`)); }
  else if (d.mode === 'inv'){ const x = mu + d.z * sd, xc = u6Lerp(a0, x, u6Seg(t, 0.1, 0.75));
    G = u6BellW(pid, mu, sd, -Infinity, xc, {label:t >= 0.85 ? fix(d.left, 4) : ''});
    rows.push(u6Row('μ, σ', `${mu}, ${sd}`), u6Row('area to the left wanted', d.side === 'above' ? `1 − ${fix(1 - d.left, 4)} = ${fix(d.left, 4)}` : fix(d.left, 4)));
    if (t < 0.85) rows.push(u6Row('left area so far', fmt(PhiX((xc - mu) / sd), 4), true));
    if (t >= 0.75) rows.push(u6Row('z from the table', fmt(d.z, 3)));
    if (t >= 0.85) rows.push(u6Row('x = μ + zσ', `${mu} ${d.z < 0 ? '−' : '+'} ${fmt(Math.abs(d.z), 3)} × ${sd} = ${fmt(x, 2)}`, true)); }
  else if (d.mode === 'list'){ const n = d.xs.length, j = Math.min(n - 1, Math.floor(u6Seg(t, 0, 0.92) * n)), xc = d.xs[j], z = (xc - mu) / sd;
    G = u6BellW(pid, mu, sd, Math.min(mu, xc), Math.max(mu, xc), {label:`z = ${fix(z, 2)}`});
    return u6Put(pid, it, t, [G, u6Grid(['x', 'x − μ', 'z'], d.xs.slice(0, j + 1).map((x, i) => [[x, fmt(x - mu, 4), fix((x - mu) / sd, 2)], i === j]))], `μ = ${fmt(mu, 4)}, σ = ${fmt(sd, 4)}: shaded = from the mean to the value.`); }
  else if (d.mode === 'two'){ const hi = u6Lerp(d.lo, d.hi, u6Seg(t, 0.3, 0.85)), nr = Math.ceil(u6Seg(t, 0, 0.9) * d.rows.length);
    G = u6BellW(pid, mu, sd, d.lo, hi, {label:t >= 0.88 ? d.label || '' : ''});
    d.rows.slice(0, nr).forEach(([a, b], i) => rows.push(u6Row(a, b, i === nr - 1))); }
  u6Put(pid, it, t, [G, u6Tab(rows)], d.note);
}

/* ---- the Z-table: row, column, cell, then the area ---- */
function u6ZtData(it){
  if (it._d) return it._d;
  const p = it.p || {}, S = U6SC.ztab[it.id]; let d = {looks:[]};
  if (S) d = S;
  else if (it.tpl === 'nP'){ const zz = x => p.std ? x : zr((x - p.mu) / p.sd), k = p.kind;
    if (k === 'btw'){ const z1 = zz(p.a), z2 = zz(p.b); d = {looks:[{z:z1}, {z:z2}], lo:z1, hi:z2}; }
    else { const z = zz(p.a); d = {looks:[{z}], lo:k === 'gt' || k === 'ge' ? z : -Infinity, hi:k === 'lt' || k === 'le' ? z : Infinity}; } }
  else if (it.tpl === 'nInv'){ const left = (p.side || 'below') === 'below' ? p.area : r4(1 - p.area), z = zFor(left).z; d = {looks:[{z, inv:true, area:left}], lo:-Infinity, hi:z}; }
  else if (it.tpl === 'twoPct'){ const a1 = p.pb / 100, a2 = 1 - p.pa / 100, z1 = zFor(a1).z, z2 = zFor(a2).z; d = {looks:[{z:z1, inv:true, area:a1}, {z:z2, inv:true, area:a2}], lo:z1, hi:z2}; }
  return it._d = d;
}
function u6Ztab(pid, it, t){
  const d = u6ZtData(it), L = d.looks; if (!L.length) return u6Put(pid, it, t, null);
  const m = L.length, span = 0.78 / m, j = Math.min(m - 1, Math.floor(Math.min(t, 0.7799) / span)), s = t >= 0.78 ? 1 : u6Cl((t - j * span) / span), lk = L[j];
  const neg = lk.z < 0, az = Math.abs(lk.z), rI = Math.min(34, Math.floor(az * 10 + 1e-9)), cI = Math.max(0, Math.min(9, Math.round((az - rI / 10) * 100))), w0 = Math.max(0, Math.min(28, rI - 3));
  const ri = Math.round(u6Lerp(w0, rI, u6Seg(s, 0, 0.4))), ci = s < 0.4 ? -1 : Math.round(u6Lerp(0, cI, u6Seg(s, 0.4, 0.72))), glow = s >= 0.75, sg = neg ? -1 : 1, mi = neg ? '−' : '';
  const hl = 'background:color-mix(in srgb,var(--accent) 16%,transparent)';
  const cell = (r, c) => { const on = glow && r === rI && c === cI, trail = r === ri && (ci < 0 || c <= ci) || c === ci && r <= ri;
    return `<td${r === rI && c === ci ? ' data-zcur' : ''}${on ? ' data-zglow' : ''} style="padding:2px 4px;${on ? 'background:var(--accent);color:#fff;font-weight:700' : trail ? hl : ''}">${fix(PHI(sg * (r / 10 + c / 100)), 4)}</td>`; };
  const tbl = `<div class="atw"><table class="atab" style="font-size:11px"><tr><th>${neg ? '−z' : 'z'}</th>${range(0, 9).map(c => `<th style="${c === ci ? hl : ''}">.0${c}</th>`).join('')}</tr>`
    + range(w0, w0 + 6).map(r => `<tr><td style="padding:2px 4px;${r === ri ? hl : ''}"><b>${mi}${(r / 10).toFixed(1)}</b></td>${range(0, 9).map(c => cell(r, c)).join('')}</tr>`).join('') + '</table></div>';
  const area = !isFinite(d.lo) ? PHI(d.hi) : !isFinite(d.hi) ? r4(1 - PHI(d.lo)) : r4(PHI(d.hi) - PHI(d.lo)), fin = t >= 0.8;
  const G = u6Note((lk.inv ? `Reverse look-up ${j + 1} of ${m}: find ${fix(lk.area, 4)} in the body, then read z from its row and column.` : `Look-up ${j + 1} of ${m}: row = z to one decimal, column = the second decimal.`)
      + (neg ? ' Negative z: the book\'s negative half, Φ(−z) = 1 − Φ(z).' : '')) + tbl
    + bellSVG(0, 1, fin ? d.lo : -Infinity, fin ? d.hi : -Infinity, {w:u6W('u6G-' + pid), h:170, label:t >= 0.85 ? d.label || fix(area, 4) : ''});
  const rows = [];
  L.forEach((q, i) => { if (i < j || i === j && glow) rows.push(u6Row(q.inv ? `area ${fix(q.area, 4)}` : `z = ${zf(q.z)}`, q.inv ? `Φ(${zf(q.z)}) = ${fix(PHI(q.z), 4)} ⇒ z = ${zf(q.z)}` : `Φ(${zf(q.z)}) = ${fix(PHI(q.z), 4)}`, i === j && !fin)); });
  if (!glow) rows.push(u6Row('pointer', ci < 0 ? `row ${mi}${(ri / 10).toFixed(1)}` : `row ${mi}${(rI / 10).toFixed(1)}, column .0${ci}`, true));
  if (t >= 0.85) rows.push(u6Row(d.finLab || (!isFinite(d.lo) ? `Φ(${zf(d.hi)})` : !isFinite(d.hi) ? `1 − Φ(${zf(d.lo)})` : `Φ(${zf(d.hi)}) − Φ(${zf(d.lo)})`), d.label || fix(area, 4), true));
  u6Put(pid, it, t, [G, u6Tab(rows)], d.note);
  // narrow screens: scroll the table's own box (never the page) so the pointer's cell, and then the glowing cell, stays in view
  const wr = $('#u6G-' + pid + ' .atw'), cc = wr && wr.querySelector('[data-zcur]');
  if (wr && cc){ const a = wr.getBoundingClientRect(), b = cc.getBoundingClientRect(); if (b.left < a.left || b.right > a.right) wr.scrollLeft = Math.max(0, wr.scrollLeft + b.left - a.left - (a.width - b.width) / 2); }
}

/* ---- Z-test: z slides out from 0 against the ±1.96 rejection region ---- */
function u6Zt(pid, it, t){
  const S = U6SC.extra[it.id], p = S || it.p || {}, c = 1.96, se = p.sd / Math.sqrt(p.n), z = (p.xbar - p.mu) / se, w = u6W('u6G-' + pid), H = 210, rej = Math.abs(z) >= c;
  const zc = u6Lerp(0, z, u6Seg(t, 0.35, 0.85)), X = v => 12 + (Math.max(-3.6, Math.min(3.6, v)) + 3.7) / 7.4 * (w - 24), xp = X(zc);
  const mk = t >= 0.35 ? `<line x1="${xp}" x2="${xp}" y1="26" y2="${H - 44}" style="stroke:var(--a2);stroke-width:3"/><text x="${xp}" y="20" text-anchor="${xp > w * 0.8 ? 'end' : xp < w * 0.2 ? 'start' : 'middle'}" style="fill:var(--a2);font-weight:700">z = ${fmt(zc, 2)}</text>` : '';
  const G = u6Head('Red tails = rejection region at the 5% level (|z| ≥ 1.96)') + bellSVG(0, 1, 0, 0, {w, h:H, tails:c}).replace('</svg>', mk + '</svg>');
  const rows = [u6Row('claimed μ, σ', `${p.mu}, ${p.sd}`), u6Row('sample n, x̄', `${p.n}, ${p.xbar}`)];
  if (t >= 0.15) rows.push(u6Row('σ/√n', `${p.sd}/√${p.n} = ${fmt(se, 4)}`, t < 0.35));
  if (t >= 0.35) rows.push(u6Row(t >= 0.85 ? 'z = (x̄ − μ)/(σ/√n)' : 'z so far', fmt(zc, 4), t < 0.9));
  if (t >= 0.9) rows.push(u6Row('decision', `|z| ${rej ? '≥' : '&lt;'} 1.96 ⇒ ${rej ? 'reject the claim' : 'claim not rejected'}`, true));
  u6Put(pid, it, t, [G, u6Tab(rows)], S ? S.note : '');
}
const U6DRAW = {rv:u6Dist, binom:u6Bin, pois:u6Poi, norm:u6Bell, ztab:u6Ztab, extra:u6Zt}, U6SECS = {rv:6, binom:6, pois:6, norm:5, ztab:7, extra:5};
const u6Load = pid => it => playLoop('u6' + pid, U6SECS[pid], t => U6DRAW[pid](pid, it, t), 1);

/* ---- new commerce and exam items (answers recomputed in tests/test06.py) ---- */
const U6ZB = ['n19a', 'n19b', 'q20', 'q20b', 'q24', 's26'];
const U6X = {
 rv:() => u6Book('rv', e => e.topic === 'rv' || e.topic === 'ev', [
  u6New('Commerce', 'ev', 'A trader\'s profit on a deal is a loss of ₹2,000, a profit of ₹1,000 or a profit of ₹5,000, with probabilities 0.2, 0.5 and 0.3. Find the expected profit.', {tpl:T.ev, p:{xs:[-2000, 1000, 5000], ps:[0.2, 0.5, 0.3], unit:' rupees'}},
    {biz:'Expected profit is what the deal earns per try in the long run; any single deal still ends in one of the three results.'}),
  u6New('Commerce', 'rv', 'Daily demand X (dozens of cakes) at a bakery is 0, 1, 2, 3 or 4 with P(X) = k, 2k, 3k, 3k, k. Find P(X ≥ 2), the chance that at least 2 dozen are sold.', {tpl:T.kfind, p:{xs:[0, 1, 2, 3, 4], cells:['k', '2k', '3k', '3k', 'k'], ask:{t:'ge', v:2}}},
    {biz:'The baker reads from the demand table how often a 2-dozen batch sells out.'}),
  u6New('Commerce', 'ev', 'A ₹10 lottery ticket wins ₹1,000 with probability 0.001 and ₹100 with probability 0.02. Counting the price of the ticket, find the expected gain per ticket.', {tpl:T.ev, p:{xs:[-10, 90, 990], ps:[0.979, 0.02, 0.001], unit:' rupees', note:'Negative ⇒ the seller keeps ₹7 a ticket on average'}},
    {biz:'Lotteries are designed so that E(gain) is negative for the buyer: the seller keeps the difference.'}),
  u6New('Exam', 'ev', 'X = number of heads when two fair coins are tossed (X = 0, 1, 2 with P = 1/4, 1/2, 1/4). Find Var(X) and the standard deviation.', {tpl:T.ev, p:{xs:[0, 1, 2], ps:[0.25, 0.5, 0.25], ask:'VS'}}),
  u6New('Exam', 'rv', 'Is this a probability distribution? X: 0, 1, 2, 3 with P(X): 0.3, 0.2, 0.4, 0.2. (yes / no)', {tpl:T.valid, p:{xs:[0, 1, 2, 3], ps:[0.3, 0.2, 0.4, 0.2]}})]),
 binom:() => u6Book('binom', e => e.topic === 'bin', [
  u6New('Commerce', 'bin', '10% of the invoices a clerk prepares contain an error. An auditor checks 6 invoices at random. Find P(at most one has an error).', {tpl:T.bin, p:{n:6, p:0.1, kind:'le', r:1, what:'invoices with an error', one:'an invoice with an error'}},
    {biz:'An audit sample: if more than one error turns up, the auditor widens the check.'}),
  u6New('Commerce', 'bin', '30% of the visitors to a showroom buy something. Find the probability that exactly 2 of the next 6 visitors buy.', {tpl:T.bin, p:{n:6, p:0.3, kind:'eq', r:2, what:'buyers', one:'a visitor buys'}},
    {biz:'A 30% conversion rate: the manager plans staff for the likely number of buyers.'}),
  u6New('Commerce', 'bin', 'A courier delivers 80% of its orders on time. For a batch of 8 orders, find the mean, variance and standard deviation of the number delivered on time.', {tpl:T.binMV, p:{n:8, p:0.8}},
    {biz:'"6.4 of 8 on time, give or take about 1.1" — a service report in one line.'}),
  u6New('Exam', 'bin', 'A fair coin is tossed 4 times. Find P(at least 3 heads).', {tpl:T.bin, p:{n:4, p:0.5, kind:'ge', r:3, what:'heads'}}),
  u6New('Exam', 'bin', 'A binomial distribution has mean 4 and variance 2.4. Find n and p.', {tpl:T.binInv, p:{m:4, v:2.4}})]),
 pois:() => u6Book('pois', e => e.topic === 'poi', [
  u6New('Commerce', 'poi', 'A shop sells on average 3 pressure cookers a day (Poisson). Find the probability that it sells none on a given day.', {tpl:T.pois, p:{lam:3, x:0, kind:'eq', what:'sales a day'}},
    {biz:'P(no sale) tells the shop how often a day passes without selling that product.'}),
  u6New('Commerce', 'poi', '2% of the parcels a courier handles are damaged. Using the Poisson approximation, find P(at most 2 damaged parcels) in a load of 150.', {tpl:T.pois, p:{lam:3, x:2, kind:'le', scale:'λ = np = 150 × 0.02 = 3'}},
    {biz:'Rare damage in a big load: λ = np replaces a long binomial sum.'}),
  u6New('Commerce', 'poi', 'A help desk receives on average 4 complaints an hour (Poisson). Find P(at least 2 complaints in an hour).', {tpl:T.pois, p:{lam:4, x:2, kind:'ge', what:'complaints an hour'}},
    {biz:'The help desk staffs for busy hours: 2 or more complaints happen in about 91% of hours.'}),
  u6New('Exam', 'poi', 'X is a Poisson variable with mean 2. Find P(X > 1).', {tpl:T.pois, p:{lam:2, x:1, kind:'gt'}}),
  u6New('Exam', 'poi', 'X is a Poisson variable with mean 0.5. Find P(X = 1).', {tpl:T.pois, p:{lam:0.5, x:1, kind:'eq'}})]),
 norm:() => u6Book('norm', e => e.topic === 'nor', [
  u6New('Commerce', 'nor', 'A shop\'s monthly sales are normal with mean ₹20,000 and SD ₹2,500. In what percentage of months are sales above ₹24,000?', {tpl:T.nP, p:{mu:20000, sd:2500, kind:'gt', a:24000, pct:true, what:'sales'}},
    {biz:'How often the ₹24,000 target is beaten — and a bonus is paid.'}),
  u6New('Commerce', 'nor', 'The daily output of each of 2,000 machines is normal with mean 600 units and SD 40 units. How many machines are expected to produce between 560 and 680 units?', {tpl:T.nP, p:{mu:600, sd:40, kind:'btw', a:560, b:680, N:2000, what:'output'}},
    {biz:'Maintenance planning: about 1,637 of the 2,000 machines run inside the normal band.'}),
  u6New('Commerce', 'nor', 'Delivery times average 50 minutes with SD 4 minutes. One order took 58 minutes. Find its z-score.', {tpl:T.zs, p:{mu:50, sd:4, x:58}},
    {biz:'z = 2: this delivery was unusually slow, 2 SDs above the mean — worth a look.'}),
  u6New('Exam', 'nor', 'μ = 60, σ = 8. Find the data value whose z-score is −1.5.', {tpl:T.xz, p:{mu:60, sd:8, z:-1.5}}),
  u6New('Exam', 'nor', 'X is normal with μ = 40 and σ = 5. Find P(X &lt; 32).', {tpl:T.nP, p:{mu:40, sd:5, kind:'lt', a:32}})]),
 ztab:() => u6Book('ztab', e => e.topic === 'nor' && (['nP', 'nInv', 'twoPct'].includes(e.tpl && e.tpl.name) || U6ZB.includes(e.id)), [
  u6New('Exam', 'nor', 'Using the Z-table, find P(Z &lt; 1.23).', {tpl:T.nP, p:{std:true, kind:'lt', a:1.23, what:'Z'}}),
  u6New('Exam', 'nor', 'Using the Z-table, find P(Z > −0.85).', {tpl:T.nP, p:{std:true, kind:'gt', a:-0.85, what:'Z'}}),
  u6New('Exam', 'nor', 'Using the Z-table, find P(−1.2 &lt; Z &lt; 2.05).', {tpl:T.nP, p:{std:true, kind:'btw', a:-1.2, b:2.05, what:'Z'}}),
  u6New('Commerce', 'nor', 'Delivery times are normal with mean 30 minutes and SD 5 minutes. Find the probability that a delivery takes more than 37 minutes.', {tpl:T.nP, p:{mu:30, sd:5, kind:'gt', a:37, what:'time'}},
    {biz:'If the shop promises 37 minutes, this is the share of deliveries that break the promise.'}),
  u6New('Commerce', 'nor', 'Monthly demand is normal with mean 1,200 units and SD 150 units. What stock level meets the demand in 90% of months?', {tpl:T.nInv, p:{mu:1200, sd:150, area:0.9, side:'below', what:'stock level'}},
    {biz:'Safety stock: stock = μ + 1.28σ covers demand in 90% of months.'})]),
 extra:() => u6Book('extra', e => e.topic === 'ztest', [
  u6New('Commerce', 'ztest', 'A tea company claims its packs weigh 48 g on average (σ = 6 g). A random sample of 36 packs has mean 50 g. Find z.', {tpl:T.ztest, p:{mu:48, sd:6, n:36, xbar:50}},
    {biz:'A buyer checks a supplier\'s weight claim: z = 2 means the gap is too big to be chance at the 5% level.'}),
  u6New('Commerce', 'ztest', 'A bakery says its loaves weigh 200 g on average (σ = 5 g). A random sample of 100 loaves has mean 199.2 g. Find z.', {tpl:T.ztest, p:{mu:200, sd:5, n:100, xbar:199.2}},
    {biz:'An inspector tests the label weight: |z| = 1.6 &lt; 1.96, so the shortfall can be chance.'}),
  u6New('Commerce', 'ztest', 'A store claims average monthly spending of ₹1,500 per customer (σ = ₹240). A random sample of 64 customers averages ₹1,560. Find z.', {tpl:T.ztest, p:{mu:1500, sd:240, n:64, xbar:1560}},
    {biz:'Marketing checks whether customers now spend more than the old average.'}),
  u6New('Commerce', 'ztest', 'A courier claims an average delivery time of 4 days (σ = 1.2 days). A random sample of 144 deliveries averages 4.15 days. Find z.', {tpl:T.ztest, p:{mu:4, sd:1.2, n:144, xbar:4.15}},
    {biz:'A client tests the courier\'s promise from its own delivery records.'}),
  u6New('Exam', 'ztest', 'Claim μ = 100 with σ = 15. A sample of 225 has mean 102.5. Find the Z-test statistic.', {tpl:T.ztest, p:{mu:100, sd:15, n:225, xbar:102.5}}),
  u6New('Exam', 'ztest', 'Claim μ = 50 with σ = 8. A sample of 64 has mean 47. Find z.', {tpl:T.ztest, p:{mu:50, sd:8, n:64, xbar:47}}),
  u6New('Exam', 'ztest', 'Claim μ = 80 with σ = 10. A sample of 49 has mean 82. Find z.', {tpl:T.ztest, p:{mu:80, sd:10, n:49, xbar:82}}),
  u6New('Exam', 'ztest', 'Claim μ = 250 with σ = 20. A sample of 400 has mean 251.5. Find z.', {tpl:T.ztest, p:{mu:250, sd:20, n:400, xbar:251.5}})])};
const U6HEAD = {rv:['Watch the distribution being built', 'bars appear with their running ΣP, then the mean settles at E(X)'], binom:['Watch the binomial terms add up', 'the bars grow, then the event\'s terms light up one by one'],
  pois:['Watch the Poisson terms add up', 'the bars grow, then the event (or its complement) lights up'], norm:['Watch the area under the normal curve', 'the z-working first, then the shading grows'],
  ztab:['Watch the table being read', 'row, then column, then the cell — then the area'], extra:['Watch the Z-test decide', 'the sample\'s z slides out from 0; red = rejection region']};
const U6BIZ = {
  rv:[['Expected profit', 'A trader weighs each outcome by its chance: E(profit) = Σ profit × probability says whether a deal pays on average.'], ['Insurance and warranties', 'A premium is the expected payout plus costs; the insurer gains in the long run because its E(gain) is positive.'], ['Demand planning', 'A baker who knows P(demand = x) stocks near the expected demand and checks the risk P(X ≥ stock) of selling out.']],
  binom:[['Quality control', 'If 5% of items are faulty, the faulty ones in a sample of 20 follow B(20, 0.05): a buyer can set a rule like "accept the lot if at most 1 is faulty".'], ['Sales calls', 'A salesperson who closes 30% of calls: sales in 10 calls ~ B(10, 0.3), mean 3, SD √2.1 ≈ 1.45.'], ['On-time delivery', 'With 0.8 on time per order, P(at least one late in 8) = 1 − 0.8<sup>8</sup> ≈ 0.83: some order slips in most weeks.']],
  pois:[['Counter staffing', 'Customers arriving at random at a steady rate: the manager picks the fewest counters with P(queue) ≤ 10% — the call-centre question.'], ['Rare defects', 'Small defect rate, big batch: λ = np gives quick answers, and P(no defect) = e<sup>−λ</sup>.'], ['Insurance claims', 'Claims arriving at random at a steady rate are Poisson; the insurer keeps reserves for P(X ≥ k).']],
  norm:[['Pack weights', 'A filling machine set to μ = 500 g, σ = 4 g: the share of packets under the label weight is a normal area, and it decides the machine setting.'], ['Sales forecasts', 'With monthly sales normal, P(sales > target) tells a manager how often a bonus will be paid.'], ['Comparing performance', 'z-scores put different branches (or subjects) on one scale: compare (x − μ)/σ, not raw figures.']],
  ztab:[['Safety stock', 'Stock that covers 90% of months: find z with Φ(z) = 0.90 (z = 1.28), then stock = μ + 1.28σ.'], ['Service levels', 'Promising delivery within T on 95% of orders: read z = 1.645 from the table and set T = μ + 1.645σ.'], ['Credit screening', 'A bank flags the lowest 5% of scores: Φ(z) = 0.05 gives z = −1.645.']],
  extra:[['Checking a supplier\'s claim', 'A buyer samples 36 packs: z = (x̄ − μ)/(σ/√n) shows whether the gap from the claimed weight is just chance.'], ['Auditing an average', 'An auditor tests a claimed average invoice value: |z| ≥ 1.96 ⇒ the claim is rejected at the 5% level.']]};
Object.keys(U6X).forEach(k => { const r0 = RD[k];
  RD[k] = () => r0() + `<section class="panel"><h2>${U6HEAD[k][0]}</h2>
   <p class="note">Pick an example below: it loads into this picture. Press Play or drag the slider to watch the working build up.</p>
   ${player('u6' + k, U6HEAD[k][1])}
   <div class="scene"><div id="u6G-${k}"></div><div id="u6R-${k}"></div></div>
   <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
   ${xbox('u6' + k, {items:U6X[k], gen:u6Gen(k), load:u6Load(k), label:'Examples', preGen:3})}</section>
  <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${U6BIZ[k].map(([t, x]) => bizCard(t, x)).join('')}</div></section>`; });
