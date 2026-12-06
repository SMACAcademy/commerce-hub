/* ================= Class XII · Chapter 8 · Time-based Data (book Unit 6: Index Numbers and Time-based Data) ================= */
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {rel:1, idx:1, idq:1};
const sum = a => a.reduce((s, x) => s + x, 0);
const yrs = (y0, n) => Array.from({length:n}, (_, i) => y0 + i);
// plain number, no digit grouping (years and table figures must never read "2,006"), minus sign as −
const dp = (x, d = 2) => { let r = Math.round(x * 10 ** d) / 10 ** d; if (Object.is(r, -0)) r = 0; return String(r).replace('-', '−'); };
const sg = (x, d = 4) => x < 0 ? `− ${dp(-x, d)}` : `+ ${dp(x, d)}`;          // "+ 16.6071" / "− 2.5"
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/* ---------- answer checkers ---------- */
const near = (u, t, tol) => Math.abs(u - t) <= (tol != null ? tol : Math.max(0.002 * Math.abs(t), 0.006)) + 1e-9;
// an ordered list of numbers: "1.70, 1.77, 1.83" · "436.5; 441.13" · "Yt = 275 + 81.5X" · "a = 5.93, b = 0.131"
function nums(v){ const s = String(v).replace(/[−–]/g, '-').replace(/₹/g, ' ').replace(/-\s+(?=\d)/g, '-').replace(/\b(and|lakhs?|tons?|cm|crore)\b/gi, ' ');
  const tok = s.split(/[;\s]+/).map(x => x.replace(/^,+|,+$/g, '')).filter(x => x && /\d/.test(x)).map(x => parseAns(x.replace(/,/g, '')));
  const raw = (s.match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns);
  return [tok, raw]; }
// tol = absolute tolerance (default: 2-decimal rounding). Within 10 × tol everywhere = "close" (a rounding slip).
const chkNums = (list, tol = 0.006) => v => { if (!String(v).trim()) return 'blank'; const [a, b] = nums(v);
  const ok = (u, k) => u.length === list.length && list.every((t, i) => isFinite(u[i]) && Math.abs(u[i] - t) <= k * tol + 1e-9);
  return ok(a, 1) || ok(b, 1) ? 'ok' : ok(a, 10) || ok(b, 10) ? 'close' : 'no'; };
// index numbers: each typed value must be the true value correctly rounded to the decimals typed ("121", "121.2", "121.24" — not 121.5)
const decs = t => { const m = String(t).match(/\.(\d+)/); return m ? m[1].length : 0; };
const chkRnd = list => v => { const s = String(v).replace(/[−–]/g, '-').replace(/₹/g, ' '); if (!s.trim()) return 'blank'; const tk = s.match(/-?\d*\.?\d+/g) || [];
  if (tk.length !== list.length) return 'no'; const d = list.map((t, i) => Math.abs(+tk[i] - t));
  return d.every((x, i) => x <= 0.5 * 10 ** -decs(tk[i]) + 1e-9) ? 'ok' : d.every((x, i) => x <= 0.012 * Math.abs(list[i]) + 0.006) ? 'close' : 'no'; };
const optList = v => String(v).toLowerCase().replace(/option|and|statements?/g, ' ').split(/[\s,;&()\/.]+/).filter(x => /^([a-d]|i{1,3}|iv)$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))].sort(), w = [].concat(want).sort(); return u.length === w.length && w.every((x, i) => u[i] === x) ? 'ok' : 'no'; };
// true/false or yes/no lists: "T, T, F, T" · "correct correct incorrect correct" · "no, yes"
const tfList = v => String(v).toLowerCase().replace(/\((i{1,3}|iv|v)\)/g, ' ').split(/[\s,;\/]+/).filter(Boolean).map(x => /^(t|true|correct|right|yes|y|satisfied|satisfies|holds)$/.test(x) ? true : /^(f|false|incorrect|wrong|no|n|not)$/.test(x) ? false : null).filter(x => x !== null);
const chkTF = want => v => { if (!String(v).trim()) return 'blank'; const u = tfList(v); return u.length === want.length && want.every((x, i) => u[i] === x) ? 'ok' : 'no'; };
// words: the answer must match exactly one of the families
const KIND = {trend:/trend|secular|long.?term/, seasonal:/season/, cyclical:/cycl|business cycle/, irregular:/irregular|random|erratic|accidental/,
  ts:/time.?series|^time$/, cross:/cross/, pooled:/pool|panel/,
  las:/lasp|lasey/, paa:/paa?sche/, fis:/fisher|ideal/, me:/marshall|edgeworth/, unit:/unit/, tr:/time.?reversal/, cpi:/consumer|cpi|cost.of.living/, qty:/quantity|volume/, price:/price/, value:/value/,
  ls:/least|square/, ma:/moving/};
const chkKind = (k, fam = null) => v => { const s = String(v).toLowerCase().trim(); if (!s) return 'blank'; const keys = fam || Object.keys(KIND); const hits = keys.filter(x => KIND[x].test(s)); return hits.length === 1 && hits[0] === k ? 'ok' : 'no'; };
const COMP = ['trend', 'seasonal', 'cyclical', 'irregular'], DATA = ['ts', 'cross', 'pooled'], NAMEC = {trend:'Secular trend', seasonal:'Seasonal', cyclical:'Cyclical', irregular:'Irregular', ts:'Time-series data', cross:'Cross-sectional data', pooled:'Pooled data'};

/* ---------- the three trend calculations ---------- */
function maCalc(y, k){
  const n = y.length, tot = [], av = [];
  for (let i = 0; i + k <= n; i++){ const t = sum(y.slice(i, i + k)); tot.push(t); av.push(t / k); }
  if (k % 2) return {odd:true, tot, av, trend:av, at:i => i + (k - 1) / 2};                     // trend[j] belongs to year index j + h
  const ct = av.slice(0, -1).map((a, j) => a + av[j + 1]);
  return {odd:false, tot, av, ct, trend:ct.map(c => c / 2), at:i => i + k / 2};
}
function lsCalc(y, y0, half = true){
  const n = y.length, Y = yrs(y0, n), odd = n % 2 === 1, A = odd ? Y[(n - 1) / 2] : (Y[n / 2 - 1] + Y[n / 2]) / 2;
  const h = odd || !half ? 1 : 0.5, X = Y.map(t => (t - A) / h);
  const sY = sum(y), sXX = sum(X.map(x => x * x)), sXY = sum(X.map((x, i) => x * y[i])), a = sY / n, b = sXY / sXX;
  return {n, Y, odd, A, h, X, sY, sXX, sXY, a, b, Yt:X.map(x => a + b * x), xOf:t => (t - A) / h};
}

/* ---------- templates ---------- */
const listYears = (Y, vals, d = 2) => vals.map((v, i) => `${Y[i]}: ${dp(v, d)}`).join(', ');
const T = {
  custom(o){ return o; },
  word(o){ return Object.assign({given:[], ph:'type a word'}, o, {ans:NaN}); },
  maOdd({y, y0, k = 3, unit = '', at, note}){
    const n = y.length, h = (k - 1) / 2, Y = yrs(y0, n), r = maCalc(y, k), mid = j => Y[j + h], one = at != null ? r.av[at - y0 - h] : null;
    const slide = r.tot.length > 1 ? `Slide one year at a time (next total = previous − value dropped + value added): ${r.tot.slice(1).map((t, j) => `${mid(j + 1)}: ${dp(r.tot[j], 4)} − ${dp(y[j], 4)} + ${dp(y[j + k], 4)} = ${dp(t, 4)}`).join('; ')}` : 'Only one total fits in the data';
    const st = [`Period k = ${k} (odd): each ${k}-year total is written against its middle year, so ${h} year${h > 1 ? 's' : ''} at each end ${h > 1 ? 'get' : 'gets'} no trend value (${n} values ⇒ ${n - k + 1} moving averages)`,
      `First total (${Y[0]}–${Y[k - 1]}): ${y.slice(0, k).map(v => dp(v, 4)).join(' + ')} = ${dp(r.tot[0], 4)} → against ${mid(0)}`, slide,
      `Divide each total by ${k}: ${r.tot.map((t, j) => `${mid(j)}: ${dp(t, 4)} ÷ ${k} = ${dp(r.av[j], 4)}`).join('; ')}`].concat(note ? [note] : []);
    if (one != null) return {given:[listYears(Y, y, 4) + (unit ? ` (${unit})` : '')], find:`${k}-year moving average for ${at}`, unit, ans:one, tol:1e-5, ansText:dp(one),
      steps:st.concat([`Answer: <b>${dp(one)}</b>${unit ? ' ' + unit : ''} (the ${k}-year average centred on ${at})`])};
    return {given:[listYears(Y, y, 4) + (unit ? ` (${unit})` : ''), `period ${k} years`], find:`${k}-year moving averages (trend values)`, ph:'e.g. 1.70, 1.77, 1.83', ans:NaN, check:chkNums(r.av), ansText:r.av.map(v => dp(v)).join(', '),
      steps:st.concat([`Answer: <b>${mid(0)}–${mid(r.av.length - 1)}: ${r.av.map(v => dp(v)).join(', ')}</b>${unit ? ' ' + unit : ''} (none for ${Y.slice(0, h).concat(Y.slice(n - h)).join(', ')})`])}; },
  maEven({y, y0, k = 4, unit = '', at, note}){
    const n = y.length, h = k / 2, Y = yrs(y0, n), r = maCalc(y, k), one = at != null ? r.trend[at - y0 - h] : null;
    const st = [`Period k = ${k} (even): a ${k}-year total sits BETWEEN the ${ord(h)} and ${ord(h + 1)} of its years, so it must be centred; ${h} years at each end get no trend value (${n} values ⇒ ${n - k} centred averages)`,
      `${k}-year moving totals: ${r.tot.map((t, j) => `${Y[j]}–${Y[j + k - 1]}: ${dp(t, 4)}`).join('; ')}`,
      `÷ ${k} ⇒ ${k}-year moving averages (still between years): ${r.av.map((a, j) => `${Y[j + h - 1]}/${String(Y[j + h]).slice(-2)}: ${dp(a, 4)}`).join('; ')}`,
      `Centre: add each pair of neighbouring averages and place the sum against the year between them: ${r.ct.map((c, j) => `${Y[j + h]}: ${dp(r.av[j], 4)} + ${dp(r.av[j + 1], 4)} = ${dp(c, 4)}`).join('; ')}`,
      `÷ 2 ⇒ centred moving averages: ${r.trend.map((m, j) => `${Y[j + h]}: ${dp(m, 4)}`).join('; ')} (check: (T<sub>1</sub> + T<sub>2</sub>)/${2 * k} = (${dp(r.tot[0], 4)} + ${dp(r.tot[1], 4)})/${2 * k} = ${dp((r.tot[0] + r.tot[1]) / (2 * k), 4)})`].concat(note ? [note] : []);
    if (one != null) return {given:[listYears(Y, y, 4) + (unit ? ` (${unit})` : '')], find:`${k}-year centred moving average for ${at}`, unit, ans:one, tol:1e-5, ansText:dp(one),
      steps:st.concat([`Answer: <b>${dp(one)}</b>${unit ? ' ' + unit : ''}`])};
    return {given:[listYears(Y, y, 4) + (unit ? ` (${unit})` : ''), `period ${k} years (even ⇒ centre)`], find:`${k}-year centred moving averages`, ph:'e.g. 436.5, 441.13, …', ans:NaN, check:chkNums(r.trend), ansText:r.trend.map(v => dp(v)).join(', '),
      steps:st.concat([`Answer: <b>${Y[h]}–${Y[n - h - 1]}: ${r.trend.map(v => dp(v)).join(', ')}</b>${unit ? ' ' + unit : ''} (none for ${Y.slice(0, h).concat(Y.slice(n - h)).join(', ')})`])}; },
  ls({y, y0, ask = 'ab', est, unit = '', note}){
    const r = lsCalc(y, y0), {n, Y, odd, A, X} = r, line = `Y<sub>t</sub> = ${dp(r.a, 4)} ${sg(r.b)}X`;
    const st = [`n = ${n} (${odd ? 'odd' : 'even'}) ⇒ origin A = ${odd ? `${A}, the middle year; X = year − ${A}` : `(${Y[n / 2 - 1]} + ${Y[n / 2]})/2 = ${A}; X = (year − ${A})/0.5 (unit = half a year)`}: X = ${X.map(x => dp(x)).join(', ')} (ΣX = 0)`,
      `ΣY = ${dp(r.sY, 4)}; ΣX² = ${X.map(x => dp(x * x)).join(' + ')} = ${dp(r.sXX)}; ΣXY = ${X.map((x, i) => `(${dp(x)})(${dp(y[i], 4)})`).join(' + ')} = ${dp(r.sXY, 4)}`,
      `a = ΣY/n = ${dp(r.sY, 4)}/${n} = ${dp(r.a, 4)}; b = ΣXY/ΣX² = ${dp(r.sXY, 4)}/${dp(r.sXX)} = ${dp(r.b, 4)}`,
      `Trend line: ${line} (origin ${A}, X unit = ${odd ? '1 year' : 'half a year'})${odd ? '' : `; the trend changes by 2b = ${dp(2 * r.b, 4)} a year`}`];
    if (ask === 'tv') st.push(`Trend values (put each X in the line): ${listYears(Y, r.Yt)}; check ΣY<sub>t</sub> = ${dp(sum(r.Yt), 4)} = ΣY ✓`);
    let ans = NaN, check, ansText, fin, ph, tol;
    if (ask === 'est'){ const xe = r.xOf(est); ans = r.a + r.b * xe; tol = 1e-5; ansText = dp(ans);
      st.push(`${est}: X = ${odd ? `${est} − ${A}` : `(${est} − ${A})/0.5`} = ${dp(xe)} ⇒ Y<sub>t</sub> = ${dp(r.a, 4)} ${sg(r.b)} × ${dp(xe)} = ${dp(ans, 4)}`); fin = `trend for ${est} = ${dp(ans)}${unit ? ' ' + unit : ''}`; }
    else if (ask === 'tv'){ check = chkNums(r.Yt); ansText = r.Yt.map(v => dp(v)).join(', '); ph = 'trend values in order'; fin = `${Y[0]}–${Y[n - 1]}: ${ansText}`; }
    else { check = chkNums([r.a, r.b]); ansText = `${dp(r.a, 3)}, ${dp(r.b, 4)}`; ph = 'a, b'; fin = `a = ${dp(r.a, 3)}, b = ${dp(r.b, 4)} ⇒ Y<sub>t</sub> = ${dp(r.a, 3)} ${sg(r.b)}X (origin ${A}${odd ? '' : ', half-years'})`; }
    if (note) st.push(note);
    return {given:[listYears(Y, y, 4) + (unit ? ` (${unit})` : '')], find:ask === 'est' ? `trend value for ${est}` : ask === 'tv' ? 'the trend values' : 'a and b of Y<sub>t</sub> = a + bX', unit:ask === 'est' ? unit : '', ph, ans, tol, check, ansText, steps:st.concat([`Answer: <b>${fin}</b>`])}; },
  idx({it, m, note, yr = ['base year', 'current year']}){
    const s = k => sum(it.map(k)), S00 = s(r => r.p0 * r.q0), S10 = s(r => r.p1 * r.q0), S01 = s(r => r.p0 * r.q1), S11 = s(r => r.p1 * r.q1);
    const L = S10 / S00 * 100, P = S11 / S01 * 100, F = Math.sqrt(L * P);
    const prod = (a, b, lab) => `${lab} = ${it.map(r => `${dp(r[a], 4)}×${dp(r[b], 4)}`).join(' + ')} = ${dp(s(r => r[a] * r[b]), 4)}`;
    const ms = [].concat(m), res = [], st = [`p<sub>0</sub>, q<sub>0</sub> = ${yr[0]}; p<sub>1</sub>, q<sub>1</sub> = ${yr[1]}`];
    ms.forEach(mm => {
      if (mm === 'sagg'){ const a = s(r => r.p0), b = s(r => r.p1); st.push(`Σp<sub>0</sub> = ${it.map(r => dp(r.p0, 4)).join(' + ')} = ${dp(a, 4)}; Σp<sub>1</sub> = ${it.map(r => dp(r.p1, 4)).join(' + ')} = ${dp(b, 4)}`, `Simple aggregative index = Σp<sub>1</sub>/Σp<sub>0</sub> × 100 = ${dp(b, 4)}/${dp(a, 4)} × 100 = ${dp(b / a * 100, 4)}`); res.push(['Simple aggregative', b / a * 100]); }
      if (mm === 'arel'){ const rl = it.map(r => r.p1 / r.p0 * 100); st.push(`Price relatives p<sub>1</sub>/p<sub>0</sub> × 100: ${it.map((r, i) => `${r.n} ${dp(rl[i], 4)}`).join(', ')}`, `Average of relatives = ${dp(sum(rl), 4)} ÷ ${it.length} = ${dp(sum(rl) / it.length, 4)}`); res.push(['Average of relatives', sum(rl) / it.length]); }
      if (mm === 'wagg'){ st.push(prod('p0', 'q0', 'Σp<sub>0</sub>Q'), prod('p1', 'q0', 'Σp<sub>1</sub>Q'), `Weighted aggregative index = Σp<sub>1</sub>Q/Σp<sub>0</sub>Q × 100 = ${dp(S10, 4)}/${dp(S00, 4)} × 100 = ${dp(L, 4)}`); res.push(['Weighted aggregative', L]); }
      if (mm === 'wrel'){ st.push(`Weights V = p<sub>0</sub>Q: ${it.map(r => dp(r.p0 * r.q0, 4)).join(', ')} (ΣV = ${dp(S00, 4)})`, `Σ(p<sub>1</sub>/p<sub>0</sub>) × V = ${it.map(r => `${dp(r.p1, 4)}/${dp(r.p0, 4)} × ${dp(r.p0 * r.q0, 4)}`).join(' + ')} = ${dp(S10, 4)}`, `Index = ${dp(S10, 4)}/${dp(S00, 4)} × 100 = ${dp(L, 4)} (the p<sub>0</sub> cancels, so it equals the Laspeyres value)`); res.push(['Weighted average of relatives', L]); }
      if (mm === 'las'){ st.push(prod('p0', 'q0', 'Σp<sub>0</sub>q<sub>0</sub>'), prod('p1', 'q0', 'Σp<sub>1</sub>q<sub>0</sub>'), `Laspeyres = Σp<sub>1</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub> × 100 = ${dp(S10, 4)}/${dp(S00, 4)} × 100 = ${dp(L, 4)}`); res.push(['Laspeyres', L]); }
      if (mm === 'paa'){ st.push(prod('p0', 'q1', 'Σp<sub>0</sub>q<sub>1</sub>'), prod('p1', 'q1', 'Σp<sub>1</sub>q<sub>1</sub>'), `Paasche = Σp<sub>1</sub>q<sub>1</sub>/Σp<sub>0</sub>q<sub>1</sub> × 100 = ${dp(S11, 4)}/${dp(S01, 4)} × 100 = ${dp(P, 4)}`); res.push(['Paasche', P]); }
      if (mm === 'fis'){ if (!ms.includes('las')) st.push(`Σp<sub>0</sub>q<sub>0</sub> = ${dp(S00, 4)}, Σp<sub>1</sub>q<sub>0</sub> = ${dp(S10, 4)}, Σp<sub>0</sub>q<sub>1</sub> = ${dp(S01, 4)}, Σp<sub>1</sub>q<sub>1</sub> = ${dp(S11, 4)}`);
        st.push(`Fisher = √(Laspeyres × Paasche) = √(${dp(L, 4)} × ${dp(P, 4)}) = ${dp(F, 4)} (it lies between the two)`); res.push(['Fisher', F]); }
      if (mm === 'me'){ const a = s(r => r.p0 * (r.q0 + r.q1)), b = s(r => r.p1 * (r.q0 + r.q1)); st.push(`Σp<sub>0</sub>(q<sub>0</sub> + q<sub>1</sub>) = ${dp(a, 4)}; Σp<sub>1</sub>(q<sub>0</sub> + q<sub>1</sub>) = ${dp(b, 4)}`, `Marshall–Edgeworth = ${dp(b, 4)}/${dp(a, 4)} × 100 = ${dp(b / a * 100, 4)}`); res.push(['Marshall–Edgeworth', b / a * 100]); }
    });
    if (note) st.push(note);
    const one = res.length === 1, vals = res.map(x => x[1]);
    return {given:it.map(r => `${r.n}: p<sub>0</sub> ${r.p0}, p<sub>1</sub> ${r.p1}${r.q0 ? `, ${ms.some(x => x === 'wagg' || x === 'wrel') ? 'weight' : 'q<sub>0</sub>'} ${r.q0}` : ''}${r.q1 ? `, q<sub>1</sub> ${r.q1}` : ''}`), find:res.map(x => x[0]).join(', ') + ' index',
      ans:one ? vals[0] : NaN, check:chkRnd(vals), ph:one ? 'index' : res.map(x => x[0].split(' ')[0]).join(', '), ansText:vals.map(v => dp(v)).join(', '),
      steps:st.concat([`Answer: <b>${res.map(x => `${x[0]} ≈ ${dp(x[1])}`).join('; ')}</b> (an index has no unit and no % sign)`])}; },
  rel({p, lab, base = 0}){ const rl = p.map(x => x / p[base] * 100);
    return {given:[p.map((x, i) => `${lab[i]}: ${x}`).join(', '), `base ${lab[base]}`], find:'price relatives (base = 100)', ph:'e.g. 100, 140, 112', ans:NaN, check:chkRnd(rl), ansText:rl.map(v => dp(v)).join(', '),
      steps:[`Price relative I<sub>n</sub> = p<sub>n</sub>/p<sub>0</sub> × 100 with p<sub>0</sub> = ${p[base]} (${lab[base]})`, p.map((x, i) => `${lab[i]}: ${x}/${p[base]} × 100 = ${dp(rl[i], 4)}`).join('; '), `The base period is always 100; ${rl[rl.length - 1] >= 100 ? `${lab[lab.length - 1]} is ${dp(rl[rl.length - 1] - 100)}% above` : `${lab[lab.length - 1]} is ${dp(100 - rl[rl.length - 1])}% below`} the base`, `Answer: <b>${rl.map((v, i) => `${lab[i]} ${dp(v)}`).join(', ')}</b>`]}; },
};

/* ---------- data used by examples, presets and charts ---------- */
const DS = {
  ex9:{y0:2006, y:[41.85, 40.2, 38.12, 26.5, 55.5, 23.6, 28.36, 33.31, 41.1], unit:'₹ lakh', name:'Book Ex 9 · bank loans', k:3},
  ex10:{y0:1980, y:[400, 470, 450, 410, 432, 475, 461, 500, 480, 430], unit:'', name:'Book Ex 10 · index numbers', k:4},
  ex11:{y0:2014, y:[145, 140, 150, 190, 200, 220, 230], unit:'', name:'Book Ex 11 · CPI', k:3, est:2021},
  ex12:{y0:1996, y:[6.5, 5.3, 4.3, 6.1, 5.6, 7.8], unit:'₹ lakh', name:'Book Ex 12 · sales', k:3, est:2002},
  q10:{y0:2001, y:[1.2, 1.9, 2, 1.4, 2.1, 1.3, 1.8, 1.1, 1.3], unit:'cm', name:'Q10 · rainfall', k:3},
  q11:{y0:1980, y:[2450, 1470, 2150, 1800, 1210, 1950, 2300, 2500, 2480, 2680], unit:'thousand tons', name:'Q11 · paper', k:4},
  q12:{y0:2001, y:[160, 185, 220, 300, 510], unit:'₹ lakh', name:'Q12 · welfare', k:3, est:2006},
  q13:{y0:1992, y:[210, 225, 275, 220, 240, 235], unit:'tons', name:'Q13 · production', k:3, est:1998},
  s5:{y0:2011, y:[52, 58, 61, 57, 63, 70, 66, 72, 79, 75, 82], unit:'₹ lakh', name:'5-year MA · sales', k:5, est:2023},
  shop:{y0:2019, y:[42, 46, 45, 51, 55, 54, 60], unit:'₹ lakh', name:'Case study · sweet shop', k:3, est:2027},
  prof:{y0:2022, y:[30, 34, 37, 43], unit:'₹ crore', name:'Profits 2022–25', k:2, est:2026},
};
const I = (n, p0, p1, q0 = 0, q1 = 0) => ({n, p0, p1, q0, q1});
const IX = {
  raw:{name:'Book Ex 3–5 · raw materials', yr:['2000', '2008'], it:[I('A', 3.2, 3.8, 100), I('B', 1.7, 2.1, 20), I('C', 148.1, 149.5, 15), I('D', 34, 45, 50)]},
  ex6:{name:'Book Ex 6 · energy', yr:['1987', '2015'], it:[I('Commercial', 1.97, 10.92, 5416, 6015), I('Residential', 2.32, 6.16, 15293, 20262), I('Industrial', 0.79, 5.13, 21287, 17832), I('Agriculture', 2.25, 8.1, 9473, 8804)]},
  ex7:{name:'Book Ex 7 · hostel food', yr:['1997', '2001'], it:[I('Rice', 90, 120, 14), I('Wheat', 30, 46, 20), I('Pulses', 22, 34, 35), I('Milk', 50, 90, 15)]},
  ex8:{name:'Book Ex 8 · Fisher', yr:['2008', '2012'], it:[I('Rice', 10, 13, 4, 6), I('Wheat', 15, 18, 7, 8), I('Rent', 25, 29, 5, 9), I('Fuel', 11, 14, 8, 10)]},
  q1:{name:'Q1 · A–D', yr:['1995', '2005'], it:[I('A', 80, 95), I('B', 50, 60), I('C', 90, 100), I('D', 30, 45)]},
  q2:{name:'Q2 · L, P, F', yr:['2008', '2010'], it:[I('P', 2, 4, 8, 5), I('Q', 5, 6, 12, 10), I('R', 4, 5, 15, 12), I('S', 2, 4, 18, 20)]},
  q4:{name:'Q4 · weighted', yr:['base year', 'current year'], it:[I('X', 4, 5, 60), I('Y', 2, 3, 50), I('Z', 1, 2, 30)]},
  q5:{name:'Q5 · grains', yr:['1990', '2010'], it:[I('Rice', 60, 140), I('Wheat', 40, 60), I('Pulses', 100, 205), I('Millets', 60, 70), I('Oil', 90, 100)]},
  q6:{name:'Q6 · cost of living', yr:['1990', '2003'], it:[I('Food', 1400, 1500), I('Fuel', 200, 250), I('Clothing', 400, 750), I('Rent', 200, 300), I('Misc.', 250, 425)]},
  q8:{name:'Q8 · weighted', yr:['base year', 'current year'], it:[I('P', 90, 120, 14), I('Q', 10, 17, 20), I('R', 40, 60, 35), I('S', 50, 93, 15)]},
  q9:{name:'Q9 · time reversal', yr:['base year', 'current year'], it:[I('P', 4, 6, 10, 15), I('Q', 6, 4, 15, 20), I('R', 8, 10, 5, 4)]},
};
const dsQ = d => d.y.map((v, i) => `${d.y0 + i}: ${v}`).join(', ');

/* ---------- examples: every book example and exercise question + notes practice ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || dp(ans), steps}, o.int ? {check:chkNums([ans], 1e-3), ph:'number'} : {}, o)});
const W = (find, check, ansText, steps, o = {}) => ({tpl:T.word, p:Object.assign({find, check, ansText, steps}, o)});
const ROM = '(i), (ii), (iii) or (iv)';
const EX = [
 // ----- time series and components (examined) -----
 {id:'c1', topic:'comp', src:'Notes MCQ', q:'Which of these is a time series? (a) heights of 40 students of a class (b) closing prices of 30 Sensex shares today (c) production of a cement factory for each month of 2025 (d) marks of 5 students in one test', ...C('option', NaN, ['A time series records ONE variable at successive periods of time, in time order', '(a), (b) and (d) are all taken at one point of time — cross-sectional data', '(c) is one variable, month after month', 'Answer: <b>(c)</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 {id:'c2', topic:'comp', src:'Notes MCQ', q:'The yearly sales of 12 car makers for each year from 2016 to 2025 form which kind of data? (time series / cross-sectional / pooled)', ...W('kind of data', chkKind('pooled', DATA), 'Pooled data', ['Many units (12 makers) at the same time = cross-sectional', 'Each unit over many years = time series', 'Both together', 'Answer: <b>pooled data</b>'])},
 {id:'c3', topic:'comp', src:'Self-check', q:'The prices of 50 shares on one day form which kind of data?', ...W('kind of data', chkKind('cross', DATA), 'Cross-sectional data', ['All 50 values belong to the same point of time', 'There is no time order in them', 'Answer: <b>cross-sectional data</b>'])},
 {id:'c4', topic:'comp', src:'Notes MCQ', q:'The component of a time series attached to its long-term variation is: (a) cyclical (b) secular trend (c) irregular (d) seasonal', ...C('option', NaN, ['"Long-term" = the general direction over many years', 'That is the secular trend ("secular" = long-lasting)', 'Answer: <b>(b) secular trend</b>'], {check:chkOpt('b'), ph:'a, b, c or d', ansText:'(b)'})},
 {id:'c5', topic:'comp', src:'Notes MCQ', q:'An oscillatory movement of a time series whose period is more than one year is: (a) seasonal (b) irregular (c) cyclical (d) trend', ...C('option', NaN, ['Seasonal waves repeat WITHIN a year; trend does not oscillate; irregular has no period', 'A wave longer than a year is cyclical — one complete wave is a cycle', 'Answer: <b>(c) cyclical</b>'], {check:chkOpt('c'), ph:'a, b, c or d', ansText:'(c)'})},
 {id:'c6', topic:'comp', src:'Which component? (i)', q:'Sale of woollen clothes rises every winter. Which component?', ...W('component', chkKind('seasonal', COMP), 'Seasonal', ['Does it come back every year? Yes — every winter', 'A pattern repeating within one year is seasonal (climate)', 'Answer: <b>seasonal variation</b>'])},
 {id:'c7', topic:'comp', src:'Which component? (iii)', q:'Output of a factory falls for two weeks because of a strike. Which component?', ...W('component', chkKind('irregular', COMP), 'Irregular', ['A strike is sudden, unplanned and does not repeat', 'Such random, non-recurring changes are irregular', 'Answer: <b>irregular variation</b>'])},
 {id:'c8', topic:'comp', src:'Which component? (iv)', q:'Business prosperity and depression alternate every 7 to 9 years. Which component?', ...W('component', chkKind('cyclical', COMP), 'Cyclical', ['It comes back, but only after several years', 'A wave with a period of more than one year = the business cycle', 'Answer: <b>cyclical variation</b>'])},
 {id:'c9', topic:'comp', src:'Which component? (x)', q:'The literacy rate of India has risen over the decades. Which component?', ...W('component', chkKind('trend', COMP), 'Secular trend', ['A steady long-run rise over many years', 'That is the general tendency of the series', 'Answer: <b>secular trend</b> (upward)'])},
 {id:'c10', topic:'comp', src:'Competency (i)', q:'Yearly figures show a regular 5-year wave. Which moving-average period removes it? (number of years)', ...C('period', 5, ['A moving average removes a wave completely when its period equals the length of the wave', 'The wave lasts 5 years', 'Answer: <b>a 5-year moving average</b>'], {unit:'years', ansText:'5 years', int:1})},
 {id:'c11', topic:'comp', src:'Competency (iii)', q:'A manager needs an estimate of next year\'s sales. Which method should she use: moving averages or least squares?', ...W('method', chkKind('ls', ['ls', 'ma']), 'Least squares', ['Moving averages give a list of smoothed values but no equation, and none for the last years', 'Least squares gives Y<sub>t</sub> = a + bX, which can be extended to any year', 'Answer: <b>the method of least squares</b>'])},
 // ----- moving averages, odd period -----
 {id:'m1', topic:'ma', src:'Book Ex 9 (book slip)', q:`Loans (₹ lakh) by co-operative banks, ${dsQ(DS.ex9)}. Find the 3-year moving averages.`, tpl:T.maOdd, p:{y:DS.ex9.y, y0:2006, k:3, unit:'₹ lakh', note:'Book slip: it prints 40.6 for 2007 and 40.4 for 2009; 120.17 ÷ 3 = 40.06 and 120.12 ÷ 3 = 40.04 (it also rounds 2012 to 28.4)'}},
 {id:'m2', topic:'ma', src:'Practice Q10 (key slip)', q:`Annual rainfall (cm) at Cherrapunji, ${dsQ(DS.q10)}. Find the trend by 3-year moving averages.`, tpl:T.maOdd, p:{y:DS.q10.y, y0:2001, k:3, unit:'cm', note:'Key slip: the book prints 2.55, 2.65, 2.75, 2.4, 2.6, 2.1, 2.25 — the totals divided by 2, not 3 (and 2.25 is not even that). An average can never be larger than every value it averages (the highest rainfall is 2.1). The averages stay near 1.6–1.8 and then fall to 1.4: a slightly falling trend'}},
 {id:'m3', topic:'ma', src:'Notes: 5-year MA', q:`Sales (₹ lakh) of a firm, ${dsQ(DS.s5)}. Find the trend by 5-year moving averages.`, tpl:T.maOdd, p:{y:DS.s5.y, y0:2011, k:5, unit:'₹ lakh'}},
 {id:'m4', topic:'ma', src:'Self-check', q:'Values for 4 years: 12, 15, 18, 21. Find the 3-year moving averages for the 2nd and 3rd years.', tpl:T.maOdd, p:{y:[12, 15, 18, 21], y0:2021, k:3}},
 {id:'m5', topic:'ma', src:'Self-check', q:'How many 5-year moving averages can be found from 15 years of data?', ...C('number of averages', 11, ['A 5-year average needs 2 years on each side of its middle year', 'So 2 years are lost at each end: 15 − 4', 'Answer: <b>11</b>'], {int:1})},
 {id:'m6', topic:'ma', src:'Case study (v)', q:`Sweet-shop sales (₹ lakh), ${dsQ(DS.shop)}. What is the 3-year moving average for 2022?`, tpl:T.maOdd, p:{y:DS.shop.y, y0:2019, k:3, unit:'₹ lakh', at:2022}},
 // ----- moving averages, even period -----
 {id:'n1', topic:'cma', src:'Book Ex 10 (book slip)', q:`Index numbers, ${dsQ(DS.ex10)}. A 4-year cycle is present. Find the trend by 4-year (centred) moving averages.`, tpl:T.maEven, p:{y:DS.ex10.y, y0:1980, k:4, note:'Book slip: the second 4-year total is 1762, but the book divides "1772/4 = 443"; the average is 440.5, so the trend for 1982 and 1983 is 436.5 and 441.13 (the book prints 437.75 and 442.38). The other four values match'}},
 {id:'n2', topic:'cma', src:'Practice Q11 (key slip)', q:`Paper production (thousand tons), ${dsQ(DS.q11)}. Find the trend by 4-year moving averages.`, tpl:T.maEven, p:{y:DS.q11.y, y0:1980, k:4, unit:'thousand tons', note:'Key slip: after 1812.5 the key prints 1712.5, 1791.25, 1897.5, 2138.75, 2393.75 — each 5 or 10 too low. The book also calls yearly data "seasonal indices"; yearly data have no seasons, so these are trend values'}},
 {id:'n3', topic:'cma', src:'Self-check', q:'Two neighbouring 4-year moving totals are 200 and 220. Find the centred moving average.', ...C('centred MA', 52.5, ['4-year averages: 200/4 = 50 and 220/4 = 55', 'Centre them: (50 + 55)/2', 'Shortcut: (T<sub>1</sub> + T<sub>2</sub>)/8 = 420/8', 'Answer: <b>52.5</b>'], {int:1})},
 {id:'n4', topic:'cma', src:'Competency (ii)', q:'A 12-year series is smoothed by a 4-year centred moving average. How many trend values are obtained?', ...C('number of trend values', 8, ['With an even period k, k/2 = 2 years are lost at each end', '12 − 4', 'Answer: <b>8</b>'], {int:1})},
 {id:'n5', topic:'cma', src:'Book Ex 10 (one value)', q:`Index numbers, ${dsQ(DS.ex10)}. Find the 4-year centred moving average for 1985 only.`, tpl:T.maEven, p:{y:DS.ex10.y, y0:1980, k:4, at:1985}},
 // ----- least squares, odd n -----
 {id:'l1', topic:'lso', src:'Book Ex 11 (book slip)', q:`CPI of industrial workers, ${dsQ(DS.ex11)}. Fit the straight-line trend by least squares: find a and b.`, tpl:T.ls, p:{y:DS.ex11.y, y0:2014, ask:'ab', note:'Book slip: the book adds the Y column to 1065 instead of 1275, so it gets a = 152.14 and the line y = 152.1 + 16.6x — every trend value about 30 too low (their sum 1064.7 ≠ ΣY). b = 16.6 is right'}},
 {id:'l2', topic:'lso', src:'Book Ex 11 (book slip)', q:`CPI of industrial workers, ${dsQ(DS.ex11)}. Tabulate the trend values.`, tpl:T.ls, p:{y:DS.ex11.y, y0:2014, ask:'tv', note:'The book\'s trend values 102.3, 118.9, … 201.9 come from its wrong ΣY = 1065; with ΣY = 1275 they are as above'}},
 {id:'l3', topic:'lso', src:'Book Ex 11 (extended)', q:`Using the CPI data of Ex 11 (${dsQ(DS.ex11)}), estimate the trend value for 2021.`, tpl:T.ls, p:{y:DS.ex11.y, y0:2014, ask:'est', est:2021}},
 {id:'l4', topic:'lso', src:'Practice Q12(i) (key slip)', q:`Workers' welfare expenses (₹ lakh), ${dsQ(DS.q12)}. By least squares, tabulate the trend values.`, tpl:T.ls, p:{y:DS.q12.y, y0:2001, ask:'tv', unit:'₹ lakh', note:'Key slip: the key prints 381.5 for 2004; 275 + 81.5 × 1 = 356.5 (with 381.5 the trend values would add to 1400, not ΣY = 1375)'}},
 {id:'l5', topic:'lso', src:'Practice Q12(ii)', q:`Welfare expenses (₹ lakh), ${dsQ(DS.q12)}. Find the straight-line trend Y<sub>t</sub> = a + bX (give a and b).`, tpl:T.ls, p:{y:DS.q12.y, y0:2001, ask:'ab'}},
 {id:'l6', topic:'lso', src:'Practice Q12(iii)', q:`Welfare expenses (₹ lakh), ${dsQ(DS.q12)}. Estimate the trend for 2006.`, tpl:T.ls, p:{y:DS.q12.y, y0:2001, ask:'est', est:2006, unit:'₹ lakh'}},
 {id:'l7', topic:'lso', src:'Notes: normal equations', q:'Fit Y = a + bX to the Q12 data (160, 185, 220, 300, 510) taking X = 1, 2, 3, 4, 5 for 2001–2005 — without moving the origin. Find a and b.', ...C('a, b', NaN, ['ΣX = 15, ΣY = 1375, ΣX² = 55, ΣXY = 160 + 370 + 660 + 1200 + 2550 = 4940', 'Normal equations: 1375 = 5a + 15b … (1); 4940 = 15a + 55b … (2)', '(1) × 3: 4125 = 15a + 45b; subtract from (2): 815 = 10b ⇒ b = 81.5', '5a = 1375 − 15 × 81.5 = 152.5 ⇒ a = 30.5. Check: 2003 (X = 3) gives 30.5 + 244.5 = 275 — the same trend as with the middle origin', 'Answer: <b>a = 30.5, b = 81.5</b>, Y = 30.5 + 81.5X (X = 1 in 2001)'], {check:chkNums([30.5, 81.5]), ph:'a, b', ansText:'30.5, 81.5'})},
 {id:'l8', topic:'lso', src:'Notes: shift the origin', q:'Q12\'s line is Y<sub>t</sub> = 275 + 81.5X with origin 2003 (X in years). Rewrite it with origin 2001: give the new a and b.', ...C('new a, b', NaN, ['2003 is 2 years after 2001, so X (from 2003) = X′ − 2 (X′ from 2001)', 'Y<sub>t</sub> = 275 + 81.5(X′ − 2) = 275 − 163 + 81.5X′', 'The slope never changes; the new a is the old trend value of 2001', 'Answer: <b>Y<sub>t</sub> = 112 + 81.5X′</b> (origin 2001)'], {check:chkNums([112, 81.5]), ph:'a, b', ansText:'112, 81.5'})},
 {id:'l9', topic:'lso', src:'Notes MCQ', q:'The trend line is Y<sub>t</sub> = 120 + 8X, origin 2020, X unit 1 year. Find the trend value for 2026.', ...C('trend for 2026', 168, ['X = 2026 − 2020 = 6', 'Y<sub>t</sub> = 120 + 8 × 6', 'Answer: <b>168</b>'], {int:1})},
 {id:'l10', topic:'lso', src:'Self-check', q:'n = 7 (middle year as origin), ΣY = 350, ΣXY = 84, ΣX² = 28. Find a and b.', ...C('a, b', NaN, ['With the middle year as origin ΣX = 0', 'a = ΣY/n = 350/7 = 50', 'b = ΣXY/ΣX² = 84/28 = 3', 'Answer: <b>a = 50, b = 3</b>, Y<sub>t</sub> = 50 + 3X'], {check:chkNums([50, 3]), ph:'a, b', ansText:'50, 3'})},
 {id:'l11', topic:'lso', src:'Case study (i)', q:`Sweet-shop sales, ${dsQ(DS.shop)}, origin 2022. Find ΣX and ΣX².`, ...C('ΣX, ΣX²', NaN, ['n = 7 (odd) ⇒ origin 2022; X = −3, −2, −1, 0, 1, 2, 3', 'ΣX = 0 (symmetric)', 'ΣX² = 9 + 4 + 1 + 0 + 1 + 4 + 9', 'Answer: <b>0 and 28</b> — option (a)'], {check:chkNums([0, 28]), ph:'ΣX, ΣX²', ansText:'0, 28'})},
 {id:'l12', topic:'lso', src:'Case study (ii)–(iii)', q:`Sweet-shop sales (₹ lakh), ${dsQ(DS.shop)}. Fit the least-squares line with origin 2022: find a and b.`, tpl:T.ls, p:{y:DS.shop.y, y0:2019, ask:'ab'}},
 {id:'l13', topic:'lso', src:'Case study (iv)', q:`Sweet-shop sales (₹ lakh), ${dsQ(DS.shop)}. Estimate the sales trend for 2027.`, tpl:T.ls, p:{y:DS.shop.y, y0:2019, ask:'est', est:2027, unit:'₹ lakh'}},
 {id:'l14', topic:'lso', src:'Competency', q:'With the sweet-shop line Y<sub>t</sub> = 50.43 + 2.857X (origin 2022, X in years), in which year does the trend of sales first reach ₹70 lakh?', ...C('year', 2029, ['50.43 + 2.857X ≥ 70 ⇒ X ≥ 19.57/2.857 = 6.85', 'X must be a whole number of years ⇒ X = 7 (X = 6 gives 67.57, X = 7 gives 70.43)', '2022 + 7', 'Answer: <b>2029</b>'], {ansText:'2029', int:1})},
 // ----- least squares, even n -----
 {id:'e1', topic:'lse', src:'Book Ex 12(i) (book rounds)', q:`Sales (₹ lakh), ${dsQ(DS.ex12)}. By least squares, tabulate the trend values.`, tpl:T.ls, p:{y:DS.ex12.y, y0:1996, ask:'tv', note:'Book note: the book rounds a and b to 5.9 and 0.13 before using them, so its trend values 5.25, 5.51, … 6.55 add to 35.4 instead of ΣY = 35.6. Keep 3–4 decimals in a and b'}},
 {id:'e2', topic:'lse', src:'Book Ex 12(ii)', q:`Sales (₹ lakh), ${dsQ(DS.ex12)}. Find the straight-line trend: give a and b.`, tpl:T.ls, p:{y:DS.ex12.y, y0:1996, ask:'ab'}},
 {id:'e3', topic:'lse', src:'Book Ex 12(iii) (book rounds)', q:`Sales (₹ lakh), ${dsQ(DS.ex12)}. Compute the expected sales trend for 2002.`, tpl:T.ls, p:{y:DS.ex12.y, y0:1996, ask:'est', est:2002, unit:'₹ lakh', note:'Book note: with a = 5.9 and b = 0.13 the book gets 6.81; the unrounded a and b give 6.85'}},
 {id:'e4', topic:'lse', src:'Practice Q13', q:`Production (tons), ${dsQ(DS.q13)}. Fit a straight-line trend by least squares: give a and b.`, tpl:T.ls, p:{y:DS.q13.y, y0:1992, ask:'ab', note:'The key writes Y<sub>t</sub> = 234 + 1.6X — a and b rounded early'}},
 {id:'e5', topic:'lse', src:'Practice Q13 (key rounds)', q:`Production (tons), ${dsQ(DS.q13)}. Tabulate the trend values.`, tpl:T.ls, p:{y:DS.q13.y, y0:1992, ask:'tv', note:'The key\'s 226, 229.2, 232.4, 235.6, 238.8, 242 come from a = 234, b = 1.6'}},
 {id:'e6', topic:'lse', src:'Practice Q13 (key rounds)', q:`Production (tons), ${dsQ(DS.q13)}. Find the trend value for 1998.`, tpl:T.ls, p:{y:DS.q13.y, y0:1992, ask:'est', est:1998, unit:'tons', note:'Key: 245.2 tons (from a = 234, b = 1.6). With a = 1405/6 and b = 115/70 the trend is 245.67 tons'}},
 {id:'e7', topic:'lse', src:'Notes: short question', q:`Profits (₹ crore), ${dsQ(DS.prof)}. Fit the trend line and estimate the profit for 2026.`, tpl:T.ls, p:{y:DS.prof.y, y0:2022, ask:'est', est:2026, unit:'₹ crore'}},
 {id:'e8', topic:'lse', src:'Notes: short question', q:'For the profits line Y<sub>t</sub> = 36 + 2.1X (origin 2023.5, X in half-years), by how much does the trend rise each year?', ...C('yearly rise', 4.2, ['X counts half-years, so one year = 2 units of X', 'Yearly rise = 2b = 2 × 2.1', 'Answer: <b>₹4.2 crore a year</b>'], {unit:'₹ crore'})},
 {id:'e9', topic:'lse', src:'Notes MCQ', q:'Y<sub>t</sub> = 50 + 3X, origin 2019.5, X unit = half a year. Find the trend value for 2023 and the yearly increase.', ...C('trend 2023, yearly increase', NaN, ['X = (2023 − 2019.5)/0.5 = 7', 'Y<sub>t</sub> = 50 + 3 × 7 = 71', 'Per year X grows by 2 ⇒ increase 2 × 3 = 6', 'Answer: <b>71 and 6</b> — option (b)'], {check:chkNums([71, 6]), ph:'trend, increase', ansText:'71, 6'})},
 {id:'e10', topic:'lse', src:'Self-check', q:'Data for 1990–1995 (n = 6) are coded in half-years. Find X for 1990 and for 1997.', ...C('X values', NaN, ['A = (1992 + 1993)/2 = 1992.5; X = (year − 1992.5)/0.5', '1990: (1990 − 1992.5)/0.5 = −5', '1997: (1997 − 1992.5)/0.5 = 9', 'Answer: <b>−5 and 9</b>'], {check:chkNums([-5, 9]), ph:'X(1990), X(1997)', ansText:'−5, 9'})},
 {id:'e11', topic:'lse', src:'Self-check', q:'Y<sub>t</sub> = 40 + 1.5X with X in half-years. What is the yearly rise of the trend?', ...C('yearly rise', 3, ['One year = 2 half-years', '2 × 1.5', 'Answer: <b>3</b>'], {int:1})},
 {id:'e12', topic:'lse', src:'Notes: change of unit', q:'Q13\'s line is Y<sub>t</sub> = 234.17 + 1.643X, X in half-years from 1994.5. Rewrite it with x in YEARS from 1994.5: what is the new slope?', ...C('slope per year', 115 / 35, ['X = 2x (one year = two half-years)', 'Y<sub>t</sub> = 234.17 + 1.643 × 2x = 234.17 + 3.286x', 'Check 1998: x = 3.5 ⇒ 234.17 + 11.50 = 245.67 ✓ (same as X = 7)', 'Answer: <b>3.286 tons a year</b> (Y<sub>t</sub> = 234.17 + 3.286x)'], {ansText:'3.286'})},
 {id:'e13', topic:'lse', src:'Notes: Ex 10 by least squares', q:`Index numbers of Book Ex 10, ${dsQ(DS.ex10)}. Fit the least-squares line (n = 10, even): give a and b.`, tpl:T.ls, p:{y:DS.ex10.y, y0:1980, ask:'ab'}},
 // ----- Book extras: index numbers (not examined) -----
 {id:'r1', topic:'rel', src:'Book Ex 1', q:'Crude-oil price (thousand ₹/gallon): Dec 2005 — 2.5, Jan 2010 — 3.5, Nov 2015 — 2.8, Oct 2020 — 2.9. Find the relative index numbers with 2005 as base.', tpl:T.rel, p:{p:[2.5, 3.5, 2.8, 2.9], lab:['2005', '2010', '2015', '2020']}},
 {id:'r2', topic:'rel', src:'Book Ex 2', q:'Advertising spend: newspaper 1.3 (1990) → 2.9 (2000); television 1.8 → 3 (same units). With 1990 as base find the 2000 index for newspaper and for television.', ...C('two indices', NaN, ['I = p<sub>2000</sub>/p<sub>1990</sub> × 100 for each mode', 'Newspaper: 2.9/1.3 × 100 = 223.08', 'Television: 3/1.8 × 100 = 166.67', 'Newspaper costs rose faster (by 123% against 67%)', 'Answer: <b>223 and 167</b>'], {check:chkRnd([2.9 / 1.3 * 100, 300 / 1.8]), ph:'newspaper, TV', ansText:'223.08, 166.67'})},
 {id:'r3', topic:'rel', src:'Practice Q3', q:'Prices (₹): 1995 — 12, 1997 — 14, 1999 — 13, 2001 — 20, 2003 — 25, 2005 — 21. Find the price relatives with 1995 as base.', tpl:T.rel, p:{p:[12, 14, 13, 20, 25, 21], lab:['1995', '1997', '1999', '2001', '2003', '2005']}},
 {id:'r4', topic:'rel', src:'Practice Q7 (years slip)', q:'Index of sales volume and of sales value: 1995 — 101, 105; 1996 — 113, 108; 1997 — 106, 124. Find the index of retail prices for each year.', ...C('price indices', NaN, ['Value = price × quantity ⇒ price index = value index ÷ volume index × 100', '1995: 105/101 × 100 = 103.96; 1996: 108/113 × 100 = 95.58; 1997: 124/106 × 100 = 116.98', 'Book slip: the question speaks of 1982–84 with base 1981, but the table has 1995–97; use the table. "Index of retail sales" should read "retail prices" — that is what the key computes', 'Answer: <b>104, 96, 117</b>'], {check:chkRnd([10500 / 101, 10800 / 113, 12400 / 106]), ph:'1995, 1996, 1997', ansText:'103.96, 95.58, 116.98'})},
 {id:'x1', topic:'idx', src:'Book Ex 3', q:'Raw-material prices (₹), 2000 → 2008: A 3.20 → 3.80, B 1.70 → 2.10, C 148.10 → 149.50, D 34 → 45. Find the simple (unweighted) aggregative price index for 2008.', tpl:T.idx, p:{it:IX.raw.it, m:'sagg', yr:IX.raw.yr, note:'C (₹148) dominates the sums — this is why the simple aggregative method fails the unit test'}},
 {id:'x2', topic:'idx', src:'Book Ex 4', q:'Same prices as Ex 3. Find the simple average of price relatives.', tpl:T.idx, p:{it:IX.raw.it, m:'arel', yr:IX.raw.yr, note:'The book rounds each relative first (119, 124, 101, 132) and gets exactly 119'}},
 {id:'x3', topic:'idx', src:'Book Ex 5', q:'Same prices as Ex 3, with quantities used A 100, B 20, C 15, D 50 as weights. Find the weighted aggregative index.', tpl:T.idx, p:{it:IX.raw.it, m:'wagg', yr:IX.raw.yr}},
 {id:'x4', topic:'idx', src:'Book Ex 6(i)', q:'Energy at Badarpur (quantities 1987, 2015; price ₹/kWh 1987, 2015): Commercial 5416, 6015, 1.97, 10.92; Residential 15293, 20262, 2.32, 6.16; Industrial 21287, 17832, 0.79, 5.13; Agriculture 9473, 8804, 2.25, 8.10. Find the Laspeyres index for 2015.', tpl:T.idx, p:{it:IX.ex6.it, m:'las', yr:IX.ex6.yr}},
 {id:'x5', topic:'idx', src:'Book Ex 6(ii)', q:'Same energy data as Ex 6(i). Find the Paasche index for 2015.', tpl:T.idx, p:{it:IX.ex6.it, m:'paa', yr:IX.ex6.yr, note:'Paasche (381) < Laspeyres (403): use grew faster in the sectors whose prices rose least'}},
 {id:'x6', topic:'idx', src:'Book Ex 7', q:'Hostel food, base 1997 (weight; price 1997, 2001): rice 14 quintals, 90, 120; wheat 20 kg, 30, 46; pulses 35 kg, 22, 34; milk 15 L, 50, 90. Find the weighted average of price relatives.', tpl:T.idx, p:{it:IX.ex7.it, m:'wrel', yr:IX.ex7.yr}},
 {id:'x7', topic:'idx', src:'Book Ex 8 (book slip)', q:'Prices 2008, 2012 and quantities 2008, 2012: rice 10, 13, 4, 6; wheat 15, 18, 7, 8; rent 25, 29, 5, 9; fuel 11, 14, 8, 10. Find Fisher\'s price index.', tpl:T.idx, p:{it:IX.ex8.it, m:'fis', yr:IX.ex8.yr, note:'Book slip: the book totals Σp<sub>0</sub>q<sub>0</sub> as 359; 40 + 105 + 125 + 88 = 358 (its index 121.2 is still right to one decimal)'}},
 {id:'x8', topic:'idx', src:'Book Ex 8 (time reversal)', q:'For the Ex 8 data verify the time-reversal test: find P<sub>01</sub> × P<sub>10</sub> for Fisher\'s index (as ratios, without × 100).', ...C('P01 × P10', 1, ['P<sub>01</sub> = √(Σp<sub>1</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub> × Σp<sub>1</sub>q<sub>1</sub>/Σp<sub>0</sub>q<sub>1</sub>) = √(435/358 × 623/515) = 1.2124', 'P<sub>10</sub> = swap 0 and 1 = √(515/623 × 358/435) = 0.8248', 'The product: every sum appears once on top and once below, so it is √1', 'Answer: <b>1</b> — Fisher satisfies the time-reversal test'], {int:1})},
 {id:'x9', topic:'idx', src:'Practice Q1', q:'Prices (₹/unit) of A, B, C, D: 1995 — 80, 50, 90, 30; 2005 — 95, 60, 100, 45. Find the simple aggregative index for 2005 (1995 = 100).', tpl:T.idx, p:{it:IX.q1.it, m:'sagg', yr:IX.q1.yr}},
 {id:'x10', topic:'idx', src:'Practice Q2', q:'Prices 2008, 2010 and quantities 2008, 2010: P 2, 4, 8, 5; Q 5, 6, 12, 10; R 4, 5, 15, 12; S 2, 4, 18, 20. Find the Laspeyres, Paasche and Fisher indices.', tpl:T.idx, p:{it:IX.q2.it, m:['las', 'paa', 'fis'], yr:IX.q2.yr}},
 {id:'x11', topic:'idx', src:'Practice Q4 (key slip)', q:'Current price, base price, weight: X 5, 4, 60; Y 3, 2, 50; Z 2, 1, 30. Find the weighted aggregative index.', tpl:T.idx, p:{it:IX.q4.it, m:'wagg', yr:IX.q4.yr, note:'Key slip: the key prints 137; 510/370 × 100 = 137.84, which rounds to 138'}},
 {id:'x12', topic:'idx', src:'Practice Q5 (years slip)', q:'Prices (₹) of rice, wheat, pulses, millets, oil: 1990 — 60, 40, 100, 60, 90; 2010 — 140, 60, 205, 70, 100. Find the simple aggregative index.', tpl:T.idx, p:{it:IX.q5.it, m:'sagg', yr:IX.q5.yr, note:'Book slip: the question line says "2004 with 1994 as base" but the table has 1990 and 2010; the key\'s 164 is for 2010 on base 1990'}},
 {id:'x13', topic:'idx', src:'Practice Q6', q:'Family expenses (₹) on food, fuel, clothing, rent, misc.: 2003 — 1500, 250, 750, 300, 425; 1990 — 1400, 200, 400, 200, 250. Find the cost-of-living index for 2003 (1990 = 100).', tpl:T.idx, p:{it:IX.q6.it, m:'sagg', yr:IX.q6.yr, note:'No weights are given, so the key uses the aggregate of spending (the average of relatives would give 147.93)'}},
 {id:'x14', topic:'idx', src:'Practice Q8', q:'Weight, base price, current price: P (quintal) 14, 90, 120; Q (kg) 20, 10, 17; R (dozen) 35, 40, 60; S (litre) 15, 50, 93. Find the weighted aggregative index.', tpl:T.idx, p:{it:IX.q8.it, m:'wagg', yr:IX.q8.yr}},
 {id:'x15', topic:'idx', src:'Practice Q9', q:'Base price, qty; current price, qty: P 4, 10; 6, 15 · Q 6, 15; 4, 20 · R 8, 5; 10, 4. Does (i) Paasche\'s formula, (ii) Fisher\'s formula satisfy the time-reversal test? (yes / no for each)', ...C('(i), (ii)', NaN, ['Σp<sub>0</sub>q<sub>0</sub> = 170, Σp<sub>1</sub>q<sub>0</sub> = 170, Σp<sub>0</sub>q<sub>1</sub> = 212, Σp<sub>1</sub>q<sub>1</sub> = 210', 'Paasche: P<sub>01</sub> = 210/212, P<sub>10</sub> = Σp<sub>0</sub>q<sub>0</sub>/Σp<sub>1</sub>q<sub>0</sub> = 170/170 = 1 ⇒ product 0.9906 ≠ 1', 'Fisher: P<sub>01</sub> × P<sub>10</sub> = √(170/170 × 210/212 × 212/210 × 170/170) = 1', 'Answer: <b>(i) No (ii) Yes</b>'], {check:chkTF([false, true]), ph:'e.g. no, yes', ansText:'No, Yes'})},
 // 6.10 reflective questions
 {id:'t1', topic:'idq', src:'6.10 Q1 (no key)', q:'True or false? (i) An index number is a pure number. (ii) Index numbers do not depend on the choice of unit. (iii) An index number can be negative. (iv) The purchasing power of money falls as the wholesale index rises.', ...C('T/F for (i)–(iv)', NaN, ['(i) True: price ÷ price × 100, the units cancel', '(ii) True for every method except the simple aggregative one (the unit test)', '(iii) False: prices are positive, so every ratio is positive', '(iv) True: purchasing power = 100 ÷ price index', 'Answer: <b>T, T, F, T</b> (the book prints no key for Q1)'], {check:chkTF([true, true, false, true]), ph:'e.g. T, F, T, F', ansText:'T, T, F, T'})},
 {id:'t2', topic:'idq', src:'6.10 Q2', q:'A price index on the prices of a group, each weighted by its importance, is: (i) price relatives (ii) consumer price index (iii) weighted aggregative price index (iv) simple aggregative index', ...C('option', NaN, ['Prices × weights, then added: Σp<sub>n</sub>Q/Σp<sub>0</sub>Q × 100', 'Answer: <b>(iii)</b>'], {check:chkOpt('iii'), ph:ROM, ansText:'(iii)'})},
 {id:'t3', topic:'idq', src:'6.10 Q3', q:'A weighted aggregate price index whose weights are current-period quantities is: (i) aggregative (ii) CPI (iii) Laspeyres (iv) Paasche', ...C('option', NaN, ['Paasche = Σp<sub>1</sub>q<sub>1</sub>/Σp<sub>0</sub>q<sub>1</sub>: current quantities q<sub>1</sub>', 'Answer: <b>(iv) Paasche</b>'], {check:chkOpt('iv'), ph:ROM, ansText:'(iv)'})},
 {id:'t4', topic:'idq', src:'6.10 Q4', q:'An index that measures changes in quantities over time is a: (i) quantity index (ii) time-series index (iii) quality index (iv) value index', ...C('option', NaN, ['ΣQ<sub>n</sub>/ΣQ<sub>0</sub> × 100 — e.g. the Index of Industrial Production', 'Answer: <b>(i) quantity index</b>'], {check:chkOpt('i'), ph:ROM, ansText:'(i)'})},
 {id:'t5', topic:'idq', src:'6.10 Q5 (key slip)', q:'Which weighted index uses base-period quantities as weights? (i) Fisher (ii) Paasche (iii) Laspeyres (iv) aggregative', ...C('option', NaN, ['Laspeyres (1871) = Σp<sub>1</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub>: base quantities', 'Key slip: the key prints (i) Fisher; Fisher uses both q<sub>0</sub> and q<sub>1</sub>. The book\'s own Q10 key says Laspeyres', 'Answer: <b>(iii) Laspeyres</b>'], {check:chkOpt('iii'), ph:ROM, ansText:'(iii)'})},
 {id:'t6', topic:'idq', src:'6.10 Q6', q:'The index number of the base period is: (i) 200 (ii) 300 (iii) 10 (iv) 100', ...C('option', NaN, ['p<sub>0</sub>/p<sub>0</sub> × 100 = 100', 'Answer: <b>(iv) 100</b>'], {check:chkOpt('iv'), ph:ROM, ansText:'(iv)'})},
 {id:'t7', topic:'idq', src:'6.10 Q7', q:'An index number is a special type of: (i) average (ii) dispersion (iii) correlation (iv) none', ...C('option', NaN, ['It sums up many changes in one figure — a specialised average', 'Answer: <b>(i) average</b>'], {check:chkOpt('i'), ph:ROM, ansText:'(i)'})},
 {id:'t8', topic:'idq', src:'6.10 Q8', q:'An index number is expressed in: (i) percentage (ii) ratio (iii) proportion (iv) none', ...C('option', NaN, ['The ratio × 100 shows the current value as a percentage of the base (the % sign is not written)', 'Answer: <b>(i) percentage</b>'], {check:chkOpt('i'), ph:ROM, ansText:'(i)'})},
 {id:'t9', topic:'idq', src:'6.10 Q9', q:'Which index is called the ideal index? (i) Laspeyres (ii) Paasche (iii) Fisher (iv) none', ...C('option', NaN, ['Fisher uses both sets of weights and passes the time-reversal and factor-reversal tests', 'Answer: <b>(iii) Fisher</b>'], {check:chkOpt('iii'), ph:ROM, ansText:'(iii)'})},
 {id:'t10', topic:'idq', src:'6.10 Q10', q:'In Laspeyres\' price index the weight is: (i) base-year quantity (ii) current-year quantity (iii) base-year price (iv) current-year price', ...C('option', NaN, ['Σp<sub>1</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub>', 'Answer: <b>(i)</b>'], {check:chkOpt('i'), ph:ROM, ansText:'(i)'})},
 {id:'t11', topic:'idq', src:'6.10 Q11', q:'In Paasche\'s price index the weight is: (i) base-year quantity (ii) current-year quantity (iii) base-year price (iv) current-year price', ...C('option', NaN, ['Σp<sub>1</sub>q<sub>1</sub>/Σp<sub>0</sub>q<sub>1</sub>', 'Answer: <b>(ii)</b>'], {check:chkOpt('ii'), ph:ROM, ansText:'(ii)'})},
 {id:'t12', topic:'idq', src:'6.10 Q12', q:'Fisher\'s price index is the ___ of Laspeyres and Paasche: (i) A.M. (ii) G.M. (iii) difference (iv) none', ...C('option', NaN, ['I<sub>F</sub> = √(I<sub>L</sub> × I<sub>P</sub>)', 'Answer: <b>(ii) G.M.</b>'], {check:chkOpt('ii'), ph:ROM, ansText:'(ii)'})},
 {id:'t13', topic:'idq', src:'6.10 Q13', q:'To compare the prices of rice we compute a: (i) volume index (ii) value index (iii) price index (iv) aggregative index', ...C('option', NaN, ['Prices compared over time ⇒ price index (one item: the price relative)', 'Answer: <b>(iii)</b>'], {check:chkOpt('iii'), ph:ROM, ansText:'(iii)'})},
 {id:'t14', topic:'idq', src:'6.10 Q14', q:'The purchasing power of money is assessed through: (i) simple index (ii) Fisher\'s index (iii) consumer price index (iv) volume index', ...C('option', NaN, ['Purchasing power of ₹1 = 100 ÷ CPI', 'Answer: <b>(iii) CPI</b>'], {check:chkOpt('iii'), ph:ROM, ansText:'(iii)'})},
 {id:'t15', topic:'idq', src:'6.10 Q15', q:'The cost of living in two different cities can be compared with a: (i) value index (ii) consumer price index (iii) volume index (iv) unweighted index', ...C('option', NaN, ['A CPI built for two places instead of two years', 'Answer: <b>(ii)</b>'], {check:chkOpt('ii'), ph:ROM, ansText:'(ii)'})},
];
const TOPICS = {comp:'Time series & components', ma:'Moving averages: odd period', cma:'Moving averages: even (centred)', lso:'Least squares: odd n', lse:'Least squares: even n', rel:'Price relatives (extra)', idx:'Index numbers (extra)', idq:'Index theory (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const GSCN = {
  seasonal:['Sale of {x} rises every {s}.', 'Railway rush every year before {f}.', 'Electricity demand peaks every {s2}.', 'Sale of {x} is highest in the same quarter every year.', 'Demand for gold rises in the wedding season every year.'],
  trend:['{p} has risen steadily over the last {n} years.', 'Landline connections have fallen year after year since 2005.', 'The death rate has fallen over several decades.', 'Use of mobile data per person has grown for {n} years.'],
  cyclical:['Prosperity and depression alternate every {c} to {c2} years.', 'Real GDP growth rises and falls with the business cycle.', 'House prices go through a boom and a slump about every {c} years.'],
  irregular:['Output falls for {w} weeks because of a strike.', 'Tourist arrivals crash after an earthquake.', 'Sales drop suddenly in one month because of a flood.', 'A one-time lockdown cuts sales for a quarter.', 'A cyclone stops fishing for {w} weeks.'],
};
function fillScn(s){ return s.replace('{x}', pick(['woollen clothes', 'ice cream', 'umbrellas', 'air coolers', 'crackers', 'school bags'])).replace('{s}', pick(['winter', 'summer', 'monsoon'])).replace('{s2}', pick(['summer', 'May'])).replace('{f}', pick(['Diwali', 'Pongal', 'Durga Puja', 'Eid']))
  .replace('{p}', pick(["India's population", 'The literacy rate', 'Electricity use per household', 'Car ownership'])).replace('{n}', rnd(15, 60)).replace('{c2}', rnd(9, 11)).replace('{c}', rnd(4, 8)).replace('{w}', rnd(1, 4)); }
const WHY = {seasonal:'It comes back every year (period within a year) ⇒ seasonal.', trend:'A long-run direction over many years ⇒ secular trend.', cyclical:'A wave that comes back only after several years ⇒ cyclical.', irregular:'Sudden, unplanned, does not come back ⇒ irregular.'};
const GITEM = [['laspeyres', 'Which index uses base-year quantities as weights?', 'las', 'Laspeyres'], ['paasche', 'Which index uses current-year quantities as weights?', 'paa', 'Paasche'], ['fisher', 'Which index is the geometric mean of Laspeyres and Paasche?', 'fis', 'Fisher'],
  ['fisher2', 'Which index satisfies the time-reversal test?', 'fis', 'Fisher'], ['unit', 'The simple aggregative method fails which test of adequacy?', 'unit', 'Unit test'], ['me', 'Which index uses (q<sub>0</sub> + q<sub>1</sub>) as weights?', 'me', 'Marshall–Edgeworth'],
  ['cpi', 'Which index is used to judge the purchasing power of money?', 'cpi', 'Consumer price index'], ['qty', 'Which type of index is the Index of Industrial Production (IIP)?', 'qty', 'Quantity index'], ['tr', 'Which test checks P<sub>01</sub> × P<sub>10</sub> = 1?', 'tr', 'Time-reversal test']];
// a noisy straight line that stays well above 0, even 3 years past the data (so estimates are positive too)
const smooth = (n, base, slope, noise, d = 0) => { base += Math.max(0, -slope) * (n + 4) + noise + 5; return Array.from({length:n}, (_, i) => +(base + slope * i + (Math.random() * 2 - 1) * noise).toFixed(d)); };
const UNITS = [['sales', '₹ lakh'], ['production', 'tons'], ['profit', '₹ crore'], ['exports', '₹ crore'], ['output', 'thousand units'], ['admissions', 'students']];
const GEN = {
  comp(){ const r = Math.random();
    if (r < 0.75){ const k = pick(COMP), s = fillScn(pick(GSCN[k])); return {q:`${s} Which component of the time series is this?`, tpl:T.word, p:{find:'component', check:chkKind(k, COMP), ansText:NAMEC[k], steps:['Ask: comes back every year? after several years? never? or a long-run direction?', WHY[k], `Answer: <b>${NAMEC[k]}</b>`]}}; }
    const c = pick([['ts', `Monthly sales of one shop for ${rnd(2, 6)} years`], ['ts', `Daily opening price of one share for a year`], ['cross', `Marks of ${rnd(30, 45)} students in one test`], ['cross', 'Prices of 30 shares at today\'s close'], ['pooled', `GDP of ${rnd(10, 30)} countries for each year 2010–2025`], ['pooled', `Yearly sales of ${rnd(5, 15)} car makers from 2016 to 2025`]]);
    return {q:`${c[1]}: which kind of data is this (time series, cross-sectional or pooled)?`, tpl:T.word, p:{find:'kind of data', check:chkKind(c[0], DATA), ansText:NAMEC[c[0]], steps:['One variable over successive times = time series; many units at one time = cross-sectional; both = pooled', `Answer: <b>${NAMEC[c[0]]}</b>`]}}; },
  ma(){ const k = pick([3, 3, 5]), n = k + rnd(3, 6), y0 = rnd(2005, 2016), [w, u] = pick(UNITS), d = Math.random() < 0.3 ? 1 : 0, y = smooth(n, rnd(20, 200), rnd(-3, 8), rnd(4, 15), d).map(v => Math.max(v, 1)), D = {y0, y};
    if (Math.random() < 0.3){ const at = y0 + (k - 1) / 2 + rnd(0, n - k); return {q:`${w[0].toUpperCase() + w.slice(1)} (${u}), ${dsQ(D)}. Find the ${k}-year moving average for ${at}.`, tpl:T.maOdd, p:{y, y0, k, unit:u, at}}; }
    return {q:`${w[0].toUpperCase() + w.slice(1)} (${u}), ${dsQ(D)}. Find the trend by ${k}-year moving averages.`, tpl:T.maOdd, p:{y, y0, k, unit:u}}; },
  cma(){ const n = rnd(7, 10), y0 = rnd(2005, 2015), [w, u] = pick(UNITS), y = smooth(n, rnd(50, 500), rnd(-4, 12), rnd(5, 30)).map(v => Math.max(v, 1)), D = {y0, y};
    if (Math.random() < 0.3){ const at = y0 + 2 + rnd(0, n - 5); return {q:`${w[0].toUpperCase() + w.slice(1)} (${u}), ${dsQ(D)}. Find the 4-year centred moving average for ${at}.`, tpl:T.maEven, p:{y, y0, k:4, unit:u, at}}; }
    return {q:`${w[0].toUpperCase() + w.slice(1)} (${u}), ${dsQ(D)}. Find the trend by 4-year moving averages (centred).`, tpl:T.maEven, p:{y, y0, k:4, unit:u}}; },
  lso(){ return lsGen(pick([5, 5, 7, 7, 9])); },
  lse(){ return lsGen(pick([4, 6, 6, 8])); },
  rel(){ const n = rnd(4, 6), y0 = rnd(1995, 2012), st = pick([1, 2, 5]), p0 = rnd(8, 60), p = [p0].concat(Array.from({length:n - 1}, () => Math.max(1, p0 + rnd(-p0 / 4 | 0, p0)))), lab = p.map((_, i) => String(y0 + i * st));
    return {q:`Price (₹) of an item: ${p.map((x, i) => `${lab[i]} — ${x}`).join(', ')}. Find the price relatives with ${lab[0]} as base.`, tpl:T.rel, p:{p, lab}}; },
  idx(){ const n = rnd(3, 4), it = Array.from({length:n}, (_, i) => { const p0 = rnd(2, 60), p1 = p0 + rnd(0, Math.max(2, p0 / 2 | 0)); return I(String.fromCharCode(65 + i), p0, p1, rnd(2, 30), rnd(2, 30)); });
    const m = pick(['sagg', 'arel', 'wagg', 'las', 'paa', 'fis', 'me']), nm = {sagg:'simple aggregative', arel:'simple average of relatives', wagg:'weighted aggregative (weights = q₀)', las:'Laspeyres', paa:'Paasche', fis:"Fisher's ideal", me:'Marshall–Edgeworth'}[m];
    const show = m === 'sagg' || m === 'arel' ? it.map(r => `${r.n}: ${r.p0} → ${r.p1}`) : m === 'wagg' ? it.map(r => `${r.n}: ${r.p0} → ${r.p1}, weight ${r.q0}`) : it.map(r => `${r.n}: p₀ ${r.p0}, p₁ ${r.p1}, q₀ ${r.q0}, q₁ ${r.q1}`);
    if (m === 'sagg' || m === 'arel') it.forEach(r => { r.q0 = 0; r.q1 = 0; }); if (m === 'wagg') it.forEach(r => { r.q1 = 0; });
    return {q:`${show.join('; ')}. Find the ${nm} price index.`, tpl:T.idx, p:{it, m}}; },
  idq(){ const g = pick(GITEM); return {q:g[1], tpl:T.word, p:{find:'name', check:chkKind(g[2], ['las', 'paa', 'fis', 'me', 'unit', 'tr', 'cpi', 'qty']), ansText:g[3], steps:[`Recall the definitions: Laspeyres q<sub>0</sub>, Paasche q<sub>1</sub>, Fisher = √(L × P), Marshall–Edgeworth q<sub>0</sub> + q<sub>1</sub>`, `Answer: <b>${g[3]}</b>`]}}; },
};
function lsGen(n){ const y0 = rnd(1995, 2018), [w, u] = pick(UNITS), y = smooth(n, rnd(20, 300), rnd(-4, 15), rnd(3, 20)).map(v => Math.max(v, 1)), D = {y0, y}, ask = pick(['ab', 'tv', 'est', 'est']), est = y0 + n - 1 + rnd(1, 3), W2 = w[0].toUpperCase() + w.slice(1);
  return {q:`${W2} (${u}), ${dsQ(D)}. ${ask === 'ab' ? 'Fit a straight-line trend Y<sub>t</sub> = a + bX by least squares: give a and b.' : ask === 'tv' ? 'By least squares, tabulate the trend values.' : `Fit a least-squares trend line and estimate the trend for ${est}.`}`, tpl:T.ls, p:{y, y0, ask, est, unit:u}}; }
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'A time series is a set of observations arranged in order of:', opts:['time', 'size', 'importance', 'place'], a:0, why:'Successive periods, in chronological order.'},
 {q:'The monthly sales of one shop in 2025 form:', opts:['time-series data', 'cross-sectional data', 'pooled data', 'qualitative data'], a:0, why:'One variable at successive times.'},
 {q:'The closing prices of 30 shares on one day form:', opts:['cross-sectional data', 'time-series data', 'pooled data', 'a secular trend'], a:0, why:'Many units at the same point of time.'},
 {q:'GDP of 20 countries for each year 2010–2025 is:', opts:['pooled data', 'time-series data', 'cross-sectional data', 'univariate data'], a:0, why:'Cross-section × time = pooled.'},
 {q:'The smooth, long-term movement of a series is the:', opts:['secular trend', 'seasonal variation', 'cyclical variation', 'irregular variation'], a:0, why:'"Secular" means long-lasting.'},
 {q:'Sale of umbrellas rises every monsoon. Component:', opts:['seasonal', 'cyclical', 'trend', 'irregular'], a:0, why:'It repeats every year, within the year.'},
 {q:'Boom → recession → depression → recovery over about 8 years is:', opts:['cyclical', 'seasonal', 'irregular', 'trend'], a:0, why:'A wave with a period of more than a year.'},
 {q:'Production stops for a week because of a flood. Component:', opts:['irregular', 'seasonal', 'cyclical', 'trend'], a:0, why:'Random, unpredictable, non-recurring.'},
 {q:'The period of a seasonal variation is:', opts:['less than one year (it repeats every year)', 'more than one year', 'exactly 10 years', 'not fixed'], a:0, why:'Seasons, festivals and customs repeat within each year.'},
 {q:'The 3-year moving averages of 12, 15, 18, 21 are:', opts:['15, 18', '45, 54', '16.5', '15, 18, 21'], a:0, why:'(12 + 15 + 18)/3 and (15 + 18 + 21)/3.'},
 {q:'From 9 years of data, the number of 3-year moving averages is:', opts:['7', '9', '8', '6'], a:0, why:'One year is lost at each end.'},
 {q:'From 10 years of data, the number of 4-year centred moving averages is:', opts:['6', '7', '8', '5'], a:0, why:'Two years are lost at each end.'},
 {q:'In a 4-year moving average, the first 4-year total is written:', opts:['between the 2nd and 3rd years', 'against the 1st year', 'against the 4th year', 'between the 1st and 2nd years'], a:0, why:'The middle of 4 years falls between the 2nd and 3rd.'},
 {q:'Two neighbouring 4-year totals are 1730 and 1762. The centred moving average is:', opts:['436.5', '873', '432.5', '440.5'], a:0, why:'(1730 + 1762)/8.'},
 {q:'A 3-year total is 5.1. The 3-year moving average is:', opts:['1.70', '2.55', '5.1', '1.275'], a:0, why:'Divide by the period 3. (The book\'s Q10 key divides by 2.)'},
 {q:'The period of a moving average should be:', opts:['equal to the length of the cycle in the data', 'always 3', 'equal to the number of years', 'always 4'], a:0, why:'Then the wave cancels out completely.'},
 {q:'The method of least squares makes which quantity the least?', opts:['Σ(Y − Y<sub>t</sub>)²', 'Σ(Y − Y<sub>t</sub>)', 'ΣX²', 'ΣY'], a:0, why:'The sum of squared deviations; the plain sum is always 0.'},
 {q:'With the middle year as origin, a =', opts:['ΣY/n', 'ΣXY/ΣX²', 'ΣX/n', 'ΣY/ΣX'], a:0, why:'ΣY = na + bΣX and ΣX = 0.'},
 {q:'With the middle year as origin, b =', opts:['ΣXY/ΣX²', 'ΣY/n', 'ΣX²/ΣXY', 'ΣXY/n'], a:0, why:'ΣXY = aΣX + bΣX² and ΣX = 0.'},
 {q:'Data 2014–2020 (n = 7). X for 2014 is:', opts:['−3', '−7', '0', '1'], a:0, why:'Origin 2017; 2014 − 2017.'},
 {q:'Data 1996–2001 (n = 6), X in half-years. X for 1996 is:', opts:['−5', '−3', '−2.5', '−6'], a:0, why:'(1996 − 1998.5)/0.5.'},
 {q:'Data 1996–2001, X in half-years. X for 2002 is:', opts:['7', '3.5', '6', '4'], a:0, why:'(2002 − 1998.5)/0.5 = 7 — not 3.5.'},
 {q:'Y<sub>t</sub> = 120 + 8X, origin 2020, X in years. Trend for 2026:', opts:['168', '128', '176', '160'], a:0, why:'X = 6.'},
 {q:'Y<sub>t</sub> = 40 + 1.5X with X in half-years. The trend rises each year by:', opts:['3', '1.5', '0.75', '6'], a:0, why:'One year = two half-years: 2b.'},
 {type:'Case study', q:'Welfare expenses 2001–2005: n = 5, ΣY = 1375, ΣXY = 815, ΣX² = 10 (origin 2003). The trend line is:', opts:['Y<sub>t</sub> = 275 + 81.5X', 'Y<sub>t</sub> = 81.5 + 275X', 'Y<sub>t</sub> = 137.5 + 81.5X', 'Y<sub>t</sub> = 275 + 8.15X'], a:0, why:'a = 1375/5, b = 815/10.'},
 {type:'Case study', q:'For the same line Y<sub>t</sub> = 275 + 81.5X (origin 2003), the trend for 2006 is:', opts:['519.5', '356.5', '438', '601'], a:0, why:'X = 3: 275 + 244.5.'},
 {type:'Case study', q:'Sweet-shop sales 2019–2025: ΣY = 353, ΣXY = 80, ΣX² = 28 (origin 2022). The estimate for 2027 is about:', opts:['₹64.71 lakh', '₹61.86 lakh', '₹67.57 lakh', '₹60 lakh'], a:0, why:'50.43 + 2.857 × 5. (61.86 is 2026.)'},
 {type:'Assertion–Reason', q:'<b>A:</b> A 4-year moving average has to be centred. <b>R:</b> The average of 4 consecutive years falls midway between two years.', opts:AR, a:0, why:'That is exactly why we centre.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Moving averages can forecast next year\'s sales. <b>R:</b> Moving averages give no trend values for the first and last years.', opts:AR, a:3, why:'There is no equation to extend, so A is false; R is true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The rise in the sale of umbrellas every monsoon is cyclical. <b>R:</b> Cyclical variations have a period of more than one year.', opts:AR, a:3, why:'It repeats each year ⇒ seasonal; R is a true statement.'},
 {type:'Assertion–Reason', q:'<b>A:</b> With the middle year as origin, a is the mean of the observations. <b>R:</b> ΣY = na + bΣX and ΣX = 0 give a = ΣY/n.', opts:AR, a:0, why:'R proves A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For the least-squares trend, Σ(Y − Y<sub>t</sub>) = 0. <b>R:</b> The least-squares line passes through every data point.', opts:AR, a:2, why:'The line passes through (X̄, Ȳ), not through every point.'},
 {q:'Which method gives a trend value for EVERY year, including the first and last?', opts:['least squares', '3-year moving average', '4-year moving average', '5-year moving average'], a:0, why:'Moving averages lose years at the ends.'},
 {q:'A quick check on least-squares trend values is:', opts:['ΣY<sub>t</sub> = ΣY', 'ΣY<sub>t</sub> = 0', 'ΣX = n', 'b = a'], a:0, why:'Because Σ(Y − Y<sub>t</sub>) = 0.'},
 {q:'(Book extra) Laspeyres\' index uses as weights:', opts:['base-year quantities', 'current-year quantities', 'base-year prices', 'both years\' quantities'], a:0, why:'Σp<sub>1</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub>. Not in the 2026-27 exam.'},
 {q:'(Book extra) Fisher\'s ideal index is the:', opts:['G.M. of Laspeyres and Paasche', 'A.M. of Laspeyres and Paasche', 'difference of the two', 'sum of the two'], a:0, why:'√(L × P). Not in the 2026-27 exam.'},
 {q:'(Book extra) The index number of the base period is:', opts:['100', '0', '1', '200'], a:0, why:'p<sub>0</sub>/p<sub>0</sub> × 100. Not in the 2026-27 exam.'},
];

/* ---------- "Which one?" trainers ---------- */
const WSETS = {
  comp:{name:'Which component?', opts:['Secular trend', 'Seasonal', 'Cyclical', 'Irregular'], items:[
    ['Sale of woollen clothes rises every winter.', 1, 'Repeats every year.'], ["India's population over 60 years.", 0, 'Long-run rise.'], ['Output falls for two weeks because of a strike.', 3, 'A one-time shock.'],
    ['Business prosperity and depression alternate every 7–9 years.', 2, 'A wave longer than a year.'], ['Railway rush every year before Diwali.', 1, 'Customs repeat each year.'], ['Tourist arrivals crash after an earthquake.', 3, 'Unpredictable.'],
    ['Landline connections have fallen steadily since 2005.', 0, 'A long-run (downward) trend.'], ['Real GDP growth rises and falls with the business cycle.', 2, 'Boom–slump waves.'], ['The 2020 lockdown fall in sales.', 3, 'A one-off event.'],
    ['Literacy rate rising over decades.', 0, 'Long-run rise.'], ['Ice-cream sales peak every May.', 1, 'Within-year pattern.'], ['Electricity demand peaks every summer.', 1, 'Climate, every year.'],
    ['A cyclone stops fishing for three weeks.', 3, 'Natural calamity.'], ['Construction activity booms and slumps roughly every 10 years.', 2, 'Several-year wave.'], ['Steady growth of mobile-phone users since 2000.', 0, 'Long-run tendency.'], ['Gold demand rises in every wedding season.', 1, 'Repeats each year.']]},
  kind:{name:'Kind of data?', opts:['Time series', 'Cross-sectional', 'Pooled'], items:[
    ['Monthly rainfall in Chennai, 2015–2025.', 0, 'One variable over time.'], ['Heights of 40 students of a class.', 1, 'One point of time.'], ['GDP of 20 countries for each year 2010–2025.', 2, 'Both.'],
    ['Daily opening price of one share for a year.', 0, 'Successive days.'], ['Prices of 30 Sensex shares at today\'s close.', 1, 'Same instant.'], ['Yearly sales of 12 car makers, 2016–2025.', 2, 'Many units, many years.'],
    ['Population at every census since 1951.', 0, 'One variable over time.'], ['Marks of 5 students in one test.', 1, 'Same test, same time.']]},
  meth:{name:'Which method?', opts:['Odd-period moving average', 'Even-period centred MA', 'Least squares, odd n', 'Least squares, even n'], items:[
    ['Rainfall for 9 years; find the trend by 3-year moving averages.', 0, 'Odd period: total against the middle year.'], ['Production for 10 years with a 4-year cycle; smooth it.', 1, 'Period = cycle = 4 (even) ⇒ centre.'],
    ['Sales 2019–2025: fit a trend line and estimate 2027.', 2, '7 years, an estimate ⇒ least squares, origin 2022.'], ['Profits 2020–2025: fit a straight-line trend and forecast 2026.', 3, '6 years ⇒ origin 2022.5, half-years.'],
    ['Yearly output for 15 years shows a 5-year wave; remove it.', 0, '5-year MA.'], ['Quarterly sales repeat every 4 quarters; remove the seasonal effect.', 1, '4-quarter centred MA.'],
    ['CPI 2014–2020: tabulate trend values objectively and give the equation.', 2, 'n = 7, X = year − 2017.'], ['Sales 1996–2001: expected sales in 2002.', 3, 'n = 6, X = 7 for 2002.'],
    ['Exports for 8 years: find Y<sub>t</sub> = a + bX.', 3, 'n = 8 ⇒ X = ±1, ±3, ±5, ±7.'], ['Data for 11 years; a trend value is needed for EVERY year, including the first and last.', 2, 'Only least squares covers the end years.'],
    ['A monthly series with a 12-month pattern; smooth it.', 1, '12 is even ⇒ centred MA.'], ['Temperature readings for 7 days; trend by 5-day averages.', 0, 'Odd period 5.']]},
};
let WM = 'comp', WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const tIn = (id, v) => `<input type="text" class="inp" id="${id}" value="${v}" autocomplete="off" style="width:100%;font-family:var(--f-mono)">`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
const parseList = s => String(s).replace(/[−–]/g, '-').split(/[\s,;]+/).filter(Boolean).map(Number).filter(isFinite);
const CSS = `<style>tr.mid td{color:var(--a2);font-style:italic;background:color-mix(in srgb,var(--a2) 6%,transparent)} tr.mid td:first-child{font-size:11px} .lg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;margin:4px 0 0} .lg i{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin-right:6px} .lg i.d{border-top-style:dashed}</style>`;

/* time-series chart: years on x (no digit grouping), any number of series, optional ring marks */
function tsChart(series, o = {}){
  const main = $('#main'), W = o.w || Math.max(290, Math.min(980, (main ? main.clientWidth : 760) - 44)), H = o.h || 270, L = o.L || 50, R = 12, Tp = 12, B = o.xl ? 40 : 26;
  const xs = series.flatMap(s => s.pts.map(p => p[0])).concat((o.marks || []).map(m => m.x)), ys = series.flatMap(s => s.pts.map(p => p[1])).concat((o.marks || []).map(m => m.y));
  let x0 = o.x0 ?? Math.min(...xs), x1 = o.x1 ?? Math.max(...xs); if (x0 === x1) x1 = x0 + 1;
  const lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.1 || 1, y0 = o.y0 ?? lo - pad, y1 = o.y1 ?? hi + pad;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - B - Tp);
  let g = '';
  niceTicks(y0, y1, o.small ? 3 : 5).filter(t => t >= y0 && t <= y1).forEach(t => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${o.small ? '' : dp(t, 2)}</text>`);
  const step = Math.max(o.xstep || 1, Math.ceil((x1 - x0) / Math.max(2, Math.floor((W - L - R) / (o.xw || 44)))));
  for (let t = Math.ceil(x0); t <= x1 + 1e-9; t += step) g += `<text x="${X(t)}" y="${H - B + 16}" text-anchor="middle">${o.xfmt ? o.xfmt(t) : t}</text>`;
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><line class="axis" x1="${L}" x2="${L}" y1="${Tp}" y2="${H - B}"/>`;
  (o.segs || []).forEach(s => g += `<line x1="${X(s[0])}" y1="${Y(s[1])}" x2="${X(s[0])}" y2="${Y(s[2])}" style="stroke:${s[3] || 'var(--pos)'};stroke-width:1.6"/>`);
  series.forEach(s => {
    if (!s.pts.length) return;
    if (!s.noLine) g += `<path d="${s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('')}" fill="none" style="stroke:${s.color};stroke-width:${s.w || 2.2};stroke-linejoin:round;stroke-linecap:round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.dots) s.pts.forEach(p => g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${s.r || 3.4}" style="fill:${s.ring ? 'var(--paper)' : s.color};stroke:${s.color};stroke-width:${s.ring ? 2 : 0}"><title>${o.xfmt ? o.xfmt(p[0]) : p[0]}: ${dp(p[1], 3)}</title></circle>`);
  });
  (o.marks || []).forEach(m => g += `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="6" style="fill:none;stroke:${m.color || 'var(--accent)'};stroke-width:2.4"/><text x="${X(m.x) - 8}" y="${Y(m.y) - 10}" text-anchor="end" style="fill:${m.color || 'var(--accent)'};font-weight:600">${m.label}</text>`);
  if (o.xl) g += `<text class="axlbl" x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">${o.xl}</text>`;
  const lg = series.filter(s => s.label).map(s => `<span><i class="${s.dash ? 'd' : ''}" style="border-color:${s.color}"></i>${s.label}</span>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${o.aria || 'time-series chart'}">${g}</svg>${lg ? `<div class="lg">${lg}</div>` : ''}`;
}

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 8 · Unit VI Time-based Data · 6 marks</div>
  <h2>Time series and trend</h2>
  <p class="big-idea"><b>The big idea:</b> a time series is one variable recorded period after period. What you see each year is four things added up — a slow <b>trend</b>, a <b>seasonal</b> pattern that repeats every year, a <b>cyclical</b> wave lasting several years and <b>irregular</b> shocks. To see the trend, either <b>average the ups and downs away</b> (moving averages) or <b>fit the best straight line</b> Y<sub>t</sub> = a + bX (least squares) — and the line, unlike the averages, lets you forecast.</p>
  <div class="map">
   <button class="mapcard" data-go="comp"><span class="q">Components</span><span class="t">Mix trend, season, cycle and shocks with sliders; watch a moving average wipe the season out.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ma"><span class="q">Moving averages</span><span class="t">Type any data, choose the period; the full table (totals, averages, centring) and the chart.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ls"><span class="q">Least squares</span><span class="t">X, X², XY columns, a and b, the trend line, trend values and a forecast — odd and even n.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="compare"><span class="q">Compare methods</span><span class="t">Both trends on one chart; try to beat the least-squares line with your own a and b.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">Index numbers: relatives, aggregative, Laspeyres, Paasche, Fisher, time reversal — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which one?</span><span class="t">Spot the component, the kind of data and the method at sight.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} questions: every book example and exercise + notes practice, and random problems for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with Components, then do the moving-average and least-squares tabs with the book's data (preset buttons).</li><li>In Worked examples, write the full table in your notebook first; reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right; then take the quiz and read every reason.</li><li>Answer formats: lists of trend values <code>1.70, 1.77, 1.83</code> (2 decimals); a and b <code>275, 81.5</code>; options <code>(iii)</code> or <code>c</code>; words <code>seasonal</code>, <code>pooled</code>; true/false <code>T, T, F, T</code>.</li></ol>
  <p class="note">2026-27 syllabus, Unit VI (6 marks): time series, its components, secular trend, trend by moving averages and by the method of least squares. The book's first half — index numbers — is in the book only ${NOT}; every index-number question is still answered in the Book extras tab and the examples.</p></section>`;

/* ----- components ----- */
const SEAS = [-1, 1.5, 0.2, -0.7], NZ = [0.3, -0.8, 0.5, 0.9, -0.4, 0.1, -0.9, 0.6, -0.2, 0.8, -0.6, 0.0, 0.4, -0.7, 0.7, -0.3, 0.2, -0.5, 0.9, -0.1, -0.8, 0.5, 0.1, -0.4];
const qlab = t => `Y${Math.floor(t / 4) + 1} Q${t % 4 + 1}`;
RD.comp = () => `${CSS}
 <section class="panel"><h2>The four components</h2>
  <p class="big-idea"><b>One word each:</b> trend = LONG run · seasonal = every YEAR (period &lt; 1 year) · cyclical = a WAVE longer than a year · irregular = a SHOCK. Ask: "Does it come back every year?" ⇒ seasonal. "Comes back, but after several years?" ⇒ cyclical. "Never comes back?" ⇒ irregular.</p>
  <div class="grid2" id="cmpPics"></div></section>
 <section class="panel"><h2>Build a series: Y = T + S + C + I</h2>
  <p class="lede">Quarterly sales for 6 years. Turn each component up or down and watch the observed series (blue). The dashed line is the trend alone.</p>
  <div class="ctrl"><label>trend slope <input type="range" id="bT" min="-2" max="4" step="0.25" value="1.5"></label><label>seasonal size <input type="range" id="bS" min="0" max="12" step="0.5" value="6"></label>
   <label>cycle size <input type="range" id="bC" min="0" max="12" step="0.5" value="4"></label><label>cycle length (years) <input type="range" id="bL" min="2" max="6" step="1" value="3"></label>
   <label>irregular size <input type="range" id="bI" min="0" max="6" step="0.5" value="1.5"></label><label><input type="checkbox" id="bK" checked> a flood in Y4 Q2</label><label><input type="checkbox" id="bM"> show the 4-quarter centred moving average</label></div>
  <div id="bChart"></div>
  <label class="lbl">look inside quarter <span id="bQl"></span></label><input type="range" id="bQ" min="0" max="23" value="9" style="width:100%" aria-label="quarter">
  <div id="bOut"></div>
  <p class="tip"><b>Try this:</b> switch on the moving average. A 4-quarter centred average contains every season exactly once, so the seasonal part (which adds to 0 over a year) disappears and the trend + cycle remain. That is why the moving-average period should equal the length of the pattern.</p></section>
 <section class="panel"><h2>Three kinds of data</h2>
  ${table(['Kind', 'What it is', 'Example'], [['Time series', 'one variable at successive times, in time order', "India's GDP 2010–2025; monthly rainfall in Chennai"], ['Cross-sectional', 'one or more variables at the SAME point of time', 'prices of 30 shares at today\'s close'], ['Pooled', 'a combination: many units, each over many times', 'GDP of 20 countries for each year 2010–2025']], {txt:true})}
  <p class="note">Univariate time series: one variable (temperature of one place every second). Multivariate: several variables over time (CO₂ emissions of India, China and the USA). This unit analyses univariate series. Trend methods (book): graphical, semi-averages, <b>moving averages</b>, <b>least squares</b> — the last two are examined.</p></section>`;
AD.comp = () => {
  const w = Math.max(260, Math.min(440, ($('#main').clientWidth - 80) / ($('#main').clientWidth > 900 ? 2 : 1)));
  const mk = (title, sub, pts, col, extra = []) => `<div><h3 style="font-size:15px">${title}</h3><p class="note">${sub}</p>${tsChart([{pts, color:col, dots:false}].concat(extra), {w, h:150, small:true, xfmt:t => '', L:16})}</div>`;
  const t20 = Array.from({length:21}, (_, i) => i);
  $('#cmpPics').innerHTML = mk('1 · Secular trend', 'long-run rise or fall, over many years', t20.map(t => [t, 10 + 1.2 * t + NZ[t % 24] * 0.8]), 'var(--a1)', [{pts:[[0, 10], [20, 34]], color:'var(--a1)', dash:'5 4', w:1.4}])
    + mk('2 · Seasonal', 'the same quarters high or low every year (period &lt; 1 year)', t20.map(t => [t, 20 + 6 * SEAS[t % 4]]), 'var(--a2)')
    + mk('3 · Cyclical', 'boom → recession → recovery: a wave longer than a year', t20.map(t => [t, 20 + 8 * Math.sin(2 * Math.PI * t / 12)]), 'var(--a3)')
    + mk('4 · Irregular', 'random shocks (flood, strike) that do not come back', t20.map(t => [t, 20 + 1.5 * NZ[t] + (t === 13 ? -10 : 0)]), 'var(--neg)');
  const run = () => { const sl = val('bT'), sa = val('bS'), ca = val('bC'), cl = val('bL'), ia = val('bI'), fl = $('#bK').checked, q = Math.round(val('bQ'));
    const comp = t => ({T:50 + sl * t, S:sa * SEAS[t % 4], C:ca * Math.sin(2 * Math.PI * t / (4 * cl)), I:ia * NZ[t] + (fl && t === 13 ? -15 : 0)});
    const t24 = Array.from({length:24}, (_, i) => i), Yv = t24.map(t => { const c = comp(t); return c.T + c.S + c.C + c.I; });
    const ser = [{pts:t24.map(t => [t, Yv[t]]), color:'var(--accent)', dots:true, label:'observed Y'}, {pts:t24.map(t => [t, comp(t).T]), color:'var(--a1)', dash:'6 4', w:1.6, label:'trend T'}];
    if ($('#bM').checked){ const r = maCalc(Yv, 4); ser.push({pts:r.trend.map((m, j) => [j + 2, m]), color:'var(--a2)', w:2.6, label:'4-quarter centred MA'}); }
    $('#bChart').innerHTML = tsChart(ser, {xfmt:t => t % 4 === 0 ? `Y${t / 4 + 1}` : '', xstep:1, xw:12, marks:[{x:q, y:Yv[q], label:qlab(q)}]});
    const c = comp(q); $('#bQl').textContent = qlab(q);
    $('#bOut').innerHTML = steps([`Trend T = 50 + ${dp(sl)} × ${q} = ${dp(c.T)}`, `Seasonal S (quarter ${q % 4 + 1}) = ${dp(sa)} × ${dp(SEAS[q % 4], 1)} = ${dp(c.S)} — the four seasonal effects add to 0 over a year`, `Cyclical C = ${dp(c.C)} (wave of ${cl} years); irregular I = ${dp(c.I)}${fl && q === 13 ? ' (the flood)' : ''}`, `<b>Y = T + S + C + I = ${dp(c.T + c.S + c.C + c.I)}</b>`]); };
  ['#bT', '#bS', '#bC', '#bL', '#bI', '#bK', '#bM', '#bQ'].forEach(s => $(s).oninput = run); run();
};

/* ----- moving averages ----- */
const MAPRE = ['ex9', 'q10', 's5', 'ex10', 'q11', 'shop'];
function maTable(y, y0, k){
  const n = y.length, Y = yrs(y0, n), r = maCalc(y, k), rows = [], cls = [];
  if (r.odd){ const h = (k - 1) / 2; Y.forEach((t, i) => { const j = i - h, ok = j >= 0 && j < r.av.length; rows.push([t, dp(y[i], 4), ok ? dp(r.tot[j], 4) : '–', ok ? `<b>${dp(r.av[j])}</b>` : '–']); cls.push(ok ? '' : ''); });
    return {html:table(['Year', 'Value', `${k}-yr moving total`, `${k}-yr moving average (trend)`], rows, {rowCls:i => cls[i]}), r}; }
  const h = k / 2;
  Y.forEach((t, i) => { const j = i - h, ok = j >= 0 && j < r.trend.length; rows.push([t, dp(y[i], 4), '', '', ok ? dp(r.ct[j], 4) : '–', ok ? `<b>${dp(r.trend[j])}</b>` : '–']); cls.push('');
    const m = i - (h - 1); if (m >= 0 && m < r.tot.length && i < n - 1){ rows.push([`${t}/${String(t + 1).slice(-2)}`, '', dp(r.tot[m], 4), dp(r.av[m], 4), '', '']); cls.push('mid'); } });
  return {html:table(['Year', 'Value', `${k}-yr total`, `${k}-yr average`, 'Centred total', 'Centred MA (trend)'], rows, {rowCls:i => cls[i]}), r};
}
RD.ma = () => `${CSS}
 <section class="panel"><h2>Trend by moving averages</h2>
  <p class="big-idea"><b>Big idea:</b> replace each value by the average of the k values around it. The ups and downs cancel and a smooth trend is left. <b>Odd k:</b> the total goes against the middle year. <b>Even k:</b> the total falls <i>between</i> two years, so average each pair of neighbouring averages (<b>centre</b> them).</p>
  <div class="ctrl"><label>first year ${nIn('maY0', 2006, 90)}</label><label>period k <select id="maK">${[2, 3, 4, 5, 6, 7].map(k => `<option ${k === 3 ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
  <label class="lbl" for="maD">values in time order (commas or spaces)</label>${tIn('maD', DS.ex9.y.join(', '))}
  <div class="actions"><span class="lbl">Book data:</span>${MAPRE.map(k => `<button class="btn small" data-ma="${k}">${DS[k].name}</button>`).join('')}</div>
  <div id="maChart"></div><div id="maTbl"></div><div id="maOut"></div>
  <p class="trap"><b>Traps:</b> divide a 3-year total by 3 (the book's Q10 key divides by 2); with an even period, never write a 4-year average against a year — centre it; the first 4-year total goes between the 2nd and 3rd years; no trend values at the ends, so a moving average cannot forecast.</p></section>`;
AD.ma = () => {
  const run = () => { const y = parseList($('#maD').value), y0 = Math.round(val('maY0', 2000)), k = +$('#maK').value;
    if (y.length < k + (k % 2 ? 0 : 1)){ $('#maTbl').innerHTML = `<p class="trap">Enter at least ${k + (k % 2 ? 0 : 1)} values for a ${k}-period ${k % 2 ? '' : 'centred '}moving average.</p>`; $('#maChart').innerHTML = $('#maOut').innerHTML = ''; return; }
    const {html, r} = maTable(y, y0, k), n = y.length, h = k % 2 ? (k - 1) / 2 : k / 2, Y = yrs(y0, n);
    $('#maTbl').innerHTML = html;
    $('#maChart').innerHTML = tsChart([{pts:y.map((v, i) => [y0 + i, v]), color:'var(--accent)', dots:true, label:'data'}, {pts:r.trend.map((m, j) => [y0 + j + h, m]), color:'var(--neg)', dots:true, w:2.8, label:`${k}-period ${k % 2 ? '' : 'centred '}moving average`}]);
    const first = r.trend[0], last = r.trend[r.trend.length - 1];
    $('#maOut').innerHTML = steps([`n = ${n} values, period ${k} (${k % 2 ? 'odd' : 'even'}) ⇒ ${h} year${h > 1 ? 's' : ''} lost at each end ⇒ <b>${r.trend.length}</b> trend values`,
      `First total: ${y.slice(0, k).map(v => dp(v, 4)).join(' + ')} = ${dp(r.tot[0], 4)}${r.tot.length > 1 ? `; next = ${dp(r.tot[0], 4)} − ${dp(y[0], 4)} + ${dp(y[k], 4)} = ${dp(r.tot[1], 4)}` : ''}`,
      k % 2 ? `Each total ÷ ${k}, placed against its middle year` : `Each total ÷ ${k} sits between two years; centred total = A<sub>1</sub> + A<sub>2</sub>, ÷ 2 ⇒ against a year. Check: (T<sub>1</sub> + T<sub>2</sub>)/${2 * k} = ${dp(r.tot.length > 1 ? (r.tot[0] + r.tot[1]) / (2 * k) : NaN, 4)}`,
      `<b>Trend ${Y[h]}–${Y[h + r.trend.length - 1]}: ${r.trend.map(v => dp(v)).join(', ')}</b> — ${last > first * 1.02 ? 'a rising trend' : last < first * 0.98 ? 'a falling trend' : 'a roughly steady trend'}`]); };
  ['#maY0', '#maK', '#maD'].forEach(s => $(s).oninput = run);
  $$('[data-ma]').forEach(b => b.onclick = () => { const d = DS[b.dataset.ma]; $('#maY0').value = d.y0; $('#maD').value = d.y.join(', '); $('#maK').value = d.k === 2 ? 3 : d.k; run(); }); run();
};

/* ----- least squares ----- */
const LSPRE = ['ex11', 'q12', 'shop', 'ex12', 'q13', 'prof', 'ex10'];
RD.ls = () => `${CSS}
 <section class="panel"><h2>Straight-line trend by least squares</h2>
  <p class="big-idea"><b>Big idea:</b> fit Y<sub>t</sub> = a + bX so that Σ(Y − Y<sub>t</sub>)² is as small as possible. Measure time X from the <b>middle</b> of the period so that ΣX = 0; then the normal equations give at once <b>a = ΣY/n</b> and <b>b = ΣXY/ΣX²</b>. Odd n: X = year − middle year. Even n: X = (year − A)/0.5, so X = …, −3, −1, 1, 3, … (half-years).</p>
  <div class="ctrl"><label>first year ${nIn('lsY0', 2014, 90)}</label><label>estimate for year ${nIn('lsE', 2021, 90)}</label><label>even n: X in <select id="lsU"><option value="half">half-years (book)</option><option value="year">years (±0.5, ±1.5 …)</option></select></label></div>
  <label class="lbl" for="lsD">values in time order</label>${tIn('lsD', DS.ex11.y.join(', '))}
  <div class="actions"><span class="lbl">Data:</span>${LSPRE.map(k => `<button class="btn small" data-ls="${k}">${DS[k].name}</button>`).join('')}</div>
  <div id="lsTbl"></div><div id="lsOut"></div><div id="lsChart"></div></section>
 <section class="panel"><h2>The same line without moving the origin</h2>
  <p class="lede">Take X = 1, 2, 3, … and solve the two normal equations ΣY = na + bΣX and ΣXY = aΣX + bΣX². The equation looks different, but every trend value is the same — only the origin moved.</p><div id="lsNorm"></div>
  <p class="trap"><b>Traps:</b> for even n the X of a future year jumps by 2 per year (1998 after 1992–97 is X = 7, not 3.5); write the origin and the X unit with the equation; keep 3–4 decimals in a and b (the book rounds Ex 12 and Q13 too early); check ΣY<sub>t</sub> = ΣY — it would have caught the book's ΣY = 1065 in Ex 11.</p></section>`;
AD.ls = () => {
  const run = () => { const y = parseList($('#lsD').value), y0 = Math.round(val('lsY0', 2000)), est = Math.round(val('lsE', y0 + y.length));
    if (y.length < 3){ $('#lsTbl').innerHTML = '<p class="trap">Enter at least 3 values.</p>'; $('#lsOut').innerHTML = $('#lsChart').innerHTML = $('#lsNorm').innerHTML = ''; return; }
    const half = $('#lsU').value === 'half', r = lsCalc(y, y0, half), {n, Y, odd, A, X} = r, xe = r.xOf(est), ye = r.a + r.b * xe, unitX = odd ? '1 year' : half ? 'half a year' : '1 year (X = ±0.5, ±1.5, …)';
    $('#lsTbl').innerHTML = table(['Year', 'Y', odd ? `X = year − ${A}` : half ? `X = (year − ${A})/0.5` : `X = year − ${A}`, 'X²', 'XY', 'Trend Y<sub>t</sub>', 'Y − Y<sub>t</sub>'], Y.map((t, i) => [t, dp(y[i], 4), dp(X[i]), dp(X[i] * X[i], 4), dp(X[i] * y[i], 4), `<b>${dp(r.Yt[i])}</b>`, dp(y[i] - r.Yt[i])]),
      {total:['Σ', dp(r.sY, 4), dp(sum(X), 4), dp(r.sXX, 4), dp(r.sXY, 4), dp(sum(r.Yt), 4), dp(sum(y.map((v, i) => v - r.Yt[i])), 4)]});
    $('#lsOut').innerHTML = steps([`n = ${n} (${odd ? 'odd' : 'even'}) ⇒ origin A = ${odd ? `${A} (the middle year)` : `(${Y[n / 2 - 1]} + ${Y[n / 2]})/2 = ${A}`}; X unit = ${unitX}; ΣX = 0`,
      `a = ΣY/n = ${dp(r.sY, 4)}/${n} = ${dp(r.a, 4)}; b = ΣXY/ΣX² = ${dp(r.sXY, 4)}/${dp(r.sXX, 4)} = ${dp(r.b, 4)}`,
      `<b>Y<sub>t</sub> = ${dp(r.a, 4)} ${sg(r.b)}X</b> (origin ${A}, X unit = ${unitX})${odd || !half ? '' : `; yearly change = 2b = ${dp(2 * r.b, 4)}`}`,
      `Check: ΣY<sub>t</sub> = ${dp(sum(r.Yt), 4)} = ΣY and Σ(Y − Y<sub>t</sub>) = 0 ✓`,
      `<b>Estimate for ${est}:</b> X = ${odd || !half ? `${est} − ${A}` : `(${est} − ${A})/0.5`} = ${dp(xe)} ⇒ Y<sub>t</sub> = ${dp(r.a, 4)} ${sg(r.b)} × ${dp(xe)} = <b>${dp(ye)}</b>`]);
    const xs = [y0, Math.max(y0 + n - 1, est)].concat(est < y0 ? [est] : []), lx = Math.min(...xs), hx = Math.max(...xs), lineAt = t => r.a + r.b * r.xOf(t);
    $('#lsChart').innerHTML = tsChart([{pts:y.map((v, i) => [y0 + i, v]), color:'var(--accent)', dots:true, noLine:true, r:4.2, label:'data Y'}, {pts:[[lx, lineAt(lx)], [hx, lineAt(hx)]], color:'var(--neg)', w:2.2, label:'trend line'}, {pts:Y.map((t, i) => [t, r.Yt[i]]), color:'var(--neg)', dots:true, ring:true, noLine:true, r:4}],
      {segs:Y.map((t, i) => [t, y[i], r.Yt[i]]), marks:[{x:est, y:ye, label:`${est}: ${dp(ye)}`}]}) + '<p class="note">Green bars = deviations Y − Y<sub>t</sub>; they add to 0, and the sum of their squares is the least possible for any straight line.</p>';
    const t = Y.map((_, i) => i + 1), St = sum(t), Stt = sum(t.map(v => v * v)), StY = sum(t.map((v, i) => v * y[i])), b2 = (n * StY - St * r.sY) / (n * Stt - St * St), a2 = (r.sY - b2 * St) / n;
    $('#lsNorm').innerHTML = steps([`X = 1 for ${y0}, …, ${n} for ${y0 + n - 1}: ΣX = ${St}, ΣX² = ${Stt}, ΣY = ${dp(r.sY, 4)}, ΣXY = ${dp(StY, 4)}`,
      `${dp(r.sY, 4)} = ${n}a + ${St}b … (1); ${dp(StY, 4)} = ${St}a + ${Stt}b … (2)`,
      `Solve: b = (nΣXY − ΣXΣY)/(nΣX² − (ΣX)²) = ${dp(b2, 4)}; a = (ΣY − bΣX)/n = ${dp(a2, 4)}`,
      `<b>Y = ${dp(a2, 4)} ${sg(b2)}X</b> (X = 1 in ${y0}). Trend for ${Y[0]}: ${dp(a2 + b2, 4)}, for ${est}: ${dp(a2 + b2 * (est - y0 + 1), 4)} — the same as above ✓`]); };
  ['#lsY0', '#lsE', '#lsD', '#lsU'].forEach(s => $(s).oninput = run);
  $$('[data-ls]').forEach(b => b.onclick = () => { const d = DS[b.dataset.ls]; $('#lsY0').value = d.y0; $('#lsD').value = d.y.join(', '); $('#lsE').value = d.est || d.y0 + d.y.length; run(); }); run();
};

/* ----- compare ----- */
RD.compare = () => `${CSS}
 <section class="panel"><h2>Moving average vs least squares on the same data</h2>
  <div class="ctrl"><label>first year ${nIn('cpY0', 1980, 90)}</label><label>MA period <select id="cpK">${[3, 4, 5].map(k => `<option ${k === 4 ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
  <label class="lbl" for="cpD">values</label>${tIn('cpD', DS.ex10.y.join(', '))}
  <div class="actions"><span class="lbl">Data:</span>${['ex10', 'q11', 'ex9', 'q10', 'q12', 'shop'].map(k => `<button class="btn small" data-cp="${k}">${DS[k].name}</button>`).join('')}</div>
  <div id="cpChart"></div><div id="cpTbl"></div>
  ${table(['Point', 'Moving averages', 'Least squares'], [['Result', 'a smooth series of trend values (a curve)', 'an equation Y<sub>t</sub> = a + bX (a straight line)'], ['End years', 'no trend values at the ends', 'a trend value for every year'], ['Forecasting', 'not possible (no equation)', 'possible: put the future X in the line'], ['Choice', 'depends on the period chosen; best when period = cycle length', 'objective: the same data always give the same line'], ['Shape', 'follows any shape', 'assumes a straight-line trend'], ['New data', 'only a few new averages', 'the whole line is recomputed'], ['Work', 'simple additions; removes seasonal and cyclical waves', 'more calculation; the most used method for trend forecasts']], {txt:true})}</section>
 <section class="panel"><h2>Why "least squares"? Try to beat it</h2>
  <p class="lede">Move a and b to draw your own line through the Q12 data (or the data above). The score is Σ(Y − Y<sub>t</sub>)² — smaller is better. No line beats the least-squares line.</p>
  <div class="ctrl"><label>a <input type="range" id="bzA" min="0" max="1" step="0.001"></label><label>b <input type="range" id="bzB" min="0" max="1" step="0.001"></label><button class="btn small" id="bzSnap">Snap to least squares</button></div>
  <div id="bzOut"></div><div id="bzChart"></div></section>`;
AD.compare = () => {
  let base = null;
  const run = () => { const y = parseList($('#cpD').value), y0 = Math.round(val('cpY0', 2000)), k = +$('#cpK').value;
    if (y.length < k + 2){ $('#cpChart').innerHTML = '<p class="trap">Enter more values than the period.</p>'; $('#cpTbl').innerHTML = ''; return; }
    const r = maCalc(y, k), h = k % 2 ? (k - 1) / 2 : k / 2, L = lsCalc(y, y0), Y = yrs(y0, y.length);
    $('#cpChart').innerHTML = tsChart([{pts:y.map((v, i) => [y0 + i, v]), color:'var(--accent)', dots:true, label:'data'}, {pts:r.trend.map((m, j) => [y0 + j + h, m]), color:'var(--a2)', dots:true, w:2.8, label:`${k}-year ${k % 2 ? '' : 'centred '}moving average`}, {pts:[[y0, L.Yt[0]], [y0 + y.length - 1, L.Yt[y.length - 1]]], color:'var(--neg)', dash:'7 4', label:`least squares Y<sub>t</sub> = ${dp(L.a, 2)} ${sg(L.b, 3)}X`}]);
    $('#cpTbl').innerHTML = table(['Year', 'Y', `${k}-yr MA`, 'Least-squares Y<sub>t</sub>'], Y.map((t, i) => { const j = i - h; return [t, dp(y[i], 4), j >= 0 && j < r.trend.length ? dp(r.trend[j]) : '–', dp(L.Yt[i])]; }));
    base = {y, y0, L}; bz(true); };
  const bz = reset => { if (!base) return; const {y, y0, L} = base, A = $('#bzA'), Bb = $('#bzB'), spanA = Math.max(10, Math.abs(L.a) * 0.4), spanB = Math.max(2, Math.abs(L.b) * 3);
    if (reset){ A.min = L.a - spanA; A.max = L.a + spanA; A.step = spanA / 200; Bb.min = L.b - spanB; Bb.max = L.b + spanB; Bb.step = spanB / 200; A.value = L.a + spanA * 0.3; Bb.value = L.b - spanB * 0.25; }
    const a = +A.value, b = +Bb.value, mine = L.X.map(x => a + b * x), sse = sum(y.map((v, i) => (v - mine[i]) ** 2)), best = sum(y.map((v, i) => (v - L.Yt[i]) ** 2)), dev = sum(y.map((v, i) => v - mine[i]));
    $('#bzOut').innerHTML = `<div class="stats-row"><div class="stat a1"><span>your line</span><b>${dp(a, 2)} ${sg(b, 3)}X</b></div><div class="stat a1"><span>your Σ(Y − Y<sub>t</sub>)²</span><b>${dp(sse, 2)}</b></div><div class="stat a2"><span>least squares Σ(Y − Y<sub>t</sub>)²</span><b>${dp(best, 2)}</b></div><div class="stat acc"><span>your Σ(Y − Y<sub>t</sub>)</span><b>${dp(dev, 2)}</b></div></div>
      <p class="${sse - best < 1e-6 * (1 + best) ? 'tip' : 'note'}" style="margin-top:8px">${sse - best < 1e-6 * (1 + best) ? '<b>That is the least-squares line.</b> Its deviations add to 0 and their squares are the smallest possible.' : `Yours is ${dp(sse - best, 2)} worse. (X is measured from ${L.A}${L.odd ? '' : ' in half-years'}.)`}</p>`;
    $('#bzChart').innerHTML = tsChart([{pts:y.map((v, i) => [y0 + i, v]), color:'var(--accent)', dots:true, noLine:true, r:4.2, label:'data'}, {pts:[[y0, mine[0]], [y0 + y.length - 1, mine[y.length - 1]]], color:'var(--a1)', label:'your line'}, {pts:[[y0, L.Yt[0]], [y0 + y.length - 1, L.Yt[y.length - 1]]], color:'var(--neg)', dash:'6 4', label:'least squares'}], {segs:L.Y.map((t, i) => [t, y[i], mine[i], 'var(--a1)'])}); };
  ['#cpY0', '#cpK', '#cpD'].forEach(s => $(s).oninput = run);
  $$('[data-cp]').forEach(b => b.onclick = () => { const d = DS[b.dataset.cp]; $('#cpY0').value = d.y0; $('#cpD').value = d.y.join(', '); run(); });
  $('#bzA').oninput = () => bz(); $('#bzB').oninput = () => bz(); $('#bzSnap').onclick = () => { $('#bzA').value = base.L.a; $('#bzB').value = base.L.b; bz(); };
  run();
};

/* ----- book extras: index numbers ----- */
const IXPRE = ['raw', 'ex6', 'ex7', 'ex8', 'q1', 'q2', 'q4', 'q8', 'q9'];
let IXR = IX.raw.it.map(r => Object.assign({}, r));
RD.extra = () => `${CSS}
 <section class="panel"><h2>Index numbers ${NOT}</h2>
  <p class="big-idea">An <b>index number</b> measures the change in a group of related variables between two periods (or places). Base period (0) = <b>100</b>; current period n (or 1). An index is a pure number (no unit, no % sign). A list of indices on one base is an <b>index series</b>.</p>
  <h3>Price relatives</h3>
  <div class="ctrl"><label>base = position ${nIn('rlB', 1, 60, 'min="1"')}</label></div>
  <label class="lbl" for="rlD">prices in time order</label>${tIn('rlD', '12, 14, 13, 20, 25, 21')}
  <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-rl="2.5, 3.5, 2.8, 2.9">Ex 1 · crude oil</button><button class="btn small" data-rl="12, 14, 13, 20, 25, 21">Q3 · prices</button><button class="btn small" data-rl="1.3, 2.9">Ex 2 · newspaper</button><button class="btn small" data-rl="1.8, 3">Ex 2 · television</button></div>
  <div id="rlOut"></div></section>
 <section class="panel"><h2>Index calculator: every method at once ${NOT}</h2>
  <p class="lede">p<sub>0</sub>, q<sub>0</sub> = base period; p<sub>1</sub>, q<sub>1</sub> = current period. For the weighted aggregative method the weight is the q<sub>0</sub> column. Leave a quantity 0 if it is not given.</p>
  <div class="actions"><span class="lbl">Book data:</span>${IXPRE.map(k => `<button class="btn small" data-ix="${k}">${IX[k].name}</button>`).join('')}<button class="btn small" id="ixAdd">+ item</button><button class="btn small" id="ixDel">− item</button></div>
  <div id="ixIn"></div><div id="ixOut"></div></section>
 <section class="panel"><h2>Price index from value and volume ${NOT}</h2>
  <p class="note">Value = price × quantity, so value index = price index × volume index ÷ 100 ⇒ <b>price index = value index ÷ volume index × 100</b> (Practice Q7).</p>
  <div class="ctrl"><label>value index ${nIn('vvV', 124)}</label><label>volume index ${nIn('vvQ', 106)}</label></div><div id="vvOut"></div>
  <p class="trap"><b>Remember:</b> Laspeyres = Last (base) year's quantities, Paasche = Present year's, Fisher = the Fair middle (G.M.). Unit test: every method passes except the simple aggregative one. Time-reversal test P<sub>01</sub> × P<sub>10</sub> = 1: only Fisher passes. The book also names the factor-reversal and circular tests (not worked).</p></section>`;
AD.extra = () => {
  const rl = () => { const p = parseList($('#rlD').value), b = Math.max(1, Math.min(p.length, Math.round(val('rlB', 1)))) - 1;
    if (!p.length || !p[b]){ $('#rlOut').innerHTML = '<p class="trap">Enter positive prices.</p>'; return; }
    $('#rlOut').innerHTML = table(['Position', 'Price', 'Relative = p<sub>n</sub>/p<sub>0</sub> × 100', 'Change from base'], p.map((x, i) => [i + 1, dp(x, 4), `<b>${dp(x / p[b] * 100)}</b>`, i === b ? 'base' : `${x >= p[b] ? '+' : '−'}${dp(Math.abs(x / p[b] * 100 - 100))}%`]), {rowCls:i => i === b ? 'hl' : ''}); };
  $('#rlD').oninput = rl; $('#rlB').oninput = rl; $$('[data-rl]').forEach(b => b.onclick = () => { $('#rlD').value = b.dataset.rl; $('#rlB').value = 1; rl(); }); rl();
  const drawIn = () => { $('#ixIn').innerHTML = `<div class="tablewrap"><table><thead><tr><th class="txt">Item</th><th>p<sub>0</sub></th><th>p<sub>1</sub></th><th>q<sub>0</sub> / weight</th><th>q<sub>1</sub></th></tr></thead><tbody>${IXR.map((r, i) => `<tr><td class="txt"><input class="inp" data-r="${i}" data-f="n" value="${r.n}" style="width:96px"></td>${['p0', 'p1', 'q0', 'q1'].map(f => `<td><input class="inp" type="number" data-r="${i}" data-f="${f}" value="${r[f]}" style="width:84px;text-align:right"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    $$('#ixIn input').forEach(inp => inp.oninput = () => { const r = IXR[+inp.dataset.r], f = inp.dataset.f; r[f] = f === 'n' ? inp.value : (+inp.value || 0); calc(); }); calc(); };
  const calc = () => { const it = IXR.filter(r => r.p0 > 0 && r.p1 > 0); if (!it.length){ $('#ixOut').innerHTML = '<p class="trap">Enter prices.</p>'; return; }
    const s = f => sum(it.map(f)), S00 = s(r => r.p0 * r.q0), S10 = s(r => r.p1 * r.q0), S01 = s(r => r.p0 * r.q1), S11 = s(r => r.p1 * r.q1), hasQ0 = S00 > 0, hasQ1 = S01 > 0;
    const sp0 = s(r => r.p0), sp1 = s(r => r.p1), rel = it.map(r => r.p1 / r.p0 * 100), L = S10 / S00 * 100, P = S11 / S01 * 100, F = Math.sqrt(L * P), ME = s(r => r.p1 * (r.q0 + r.q1)) / s(r => r.p0 * (r.q0 + r.q1)) * 100;
    const rows = [['Simple aggregative', 'Σp<sub>1</sub>/Σp<sub>0</sub> × 100', `${dp(sp1, 4)}/${dp(sp0, 4)} × 100`, sp1 / sp0 * 100], ['Simple average of relatives', 'Σ(p<sub>1</sub>/p<sub>0</sub> × 100) ÷ N', `${dp(sum(rel), 4)} ÷ ${it.length}`, sum(rel) / it.length]];
    if (hasQ0) rows.push(['Weighted aggregative = Laspeyres', 'Σp<sub>1</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub> × 100', `${dp(S10, 4)}/${dp(S00, 4)} × 100`, L], ['Weighted average of relatives', 'Σ(p<sub>1</sub>/p<sub>0</sub>)p<sub>0</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub> × 100', 'same sums as Laspeyres', L]);
    if (hasQ1) rows.push(['Paasche', 'Σp<sub>1</sub>q<sub>1</sub>/Σp<sub>0</sub>q<sub>1</sub> × 100', `${dp(S11, 4)}/${dp(S01, 4)} × 100`, P]);
    if (hasQ0 && hasQ1) rows.push(['Fisher (ideal)', '√(Laspeyres × Paasche)', `√(${dp(L, 2)} × ${dp(P, 2)})`, F], ['Marshall–Edgeworth', 'Σp<sub>1</sub>(q<sub>0</sub> + q<sub>1</sub>)/Σp<sub>0</sub>(q<sub>0</sub> + q<sub>1</sub>) × 100', '', ME]);
    const prodT = table(['Item', 'p<sub>1</sub>/p<sub>0</sub> × 100', 'p<sub>0</sub>q<sub>0</sub>', 'p<sub>1</sub>q<sub>0</sub>', 'p<sub>0</sub>q<sub>1</sub>', 'p<sub>1</sub>q<sub>1</sub>'], it.map((r, i) => [r.n, dp(rel[i], 2), dp(r.p0 * r.q0, 4), dp(r.p1 * r.q0, 4), dp(r.p0 * r.q1, 4), dp(r.p1 * r.q1, 4)]), {firstTxt:true, total:['Σ', dp(sum(rel), 4), dp(S00, 4), dp(S10, 4), dp(S01, 4), dp(S11, 4)]});
    const tr = hasQ0 && hasQ1 ? steps([`Time-reversal test: swap 0 and 1 and multiply the two indices (as ratios): the result must be 1`, `Laspeyres: P<sub>01</sub> × P<sub>10</sub> = (${dp(S10, 4)}/${dp(S00, 4)}) × (${dp(S01, 4)}/${dp(S11, 4)}) = ${dp(S10 / S00 * S01 / S11, 4)} ${Math.abs(S10 / S00 * S01 / S11 - 1) < 1e-9 ? '= 1 (by chance)' : '≠ 1 ⇒ fails'}`, `Paasche: (${dp(S11, 4)}/${dp(S01, 4)}) × (${dp(S00, 4)}/${dp(S10, 4)}) = ${dp(S11 / S01 * S00 / S10, 4)} ${Math.abs(S11 / S01 * S00 / S10 - 1) < 1e-9 ? '= 1 (by chance)' : '≠ 1 ⇒ fails'}`, `<b>Fisher: √(${dp(S10 / S00, 4)} × ${dp(S11 / S01, 4)}) × √(${dp(S01 / S11, 4)} × ${dp(S00 / S10, 4)}) = 1 ⇒ passes</b> (every sum appears once above and once below)`]) : '';
    $('#ixOut').innerHTML = prodT + table(['Method', 'Index', 'Formula', 'Working'], rows.map(r => [r[0], `<b>${dp(r[3])}</b>`, r[1], r[2]]), {firstTxt:true}) + tr; };
  $$('[data-ix]').forEach(b => b.onclick = () => { IXR = IX[b.dataset.ix].it.map(r => Object.assign({}, r)); drawIn(); });
  $('#ixAdd').onclick = () => { if (IXR.length < 8){ IXR.push(I(String.fromCharCode(65 + IXR.length), 10, 12, 5, 5)); drawIn(); } };
  $('#ixDel').onclick = () => { if (IXR.length > 1){ IXR.pop(); drawIn(); } };
  drawIn();
  const vv = () => { const v = val('vvV'), q = val('vvQ'); $('#vvOut').innerHTML = q > 0 ? steps([`Price index = ${dp(v, 4)}/${dp(q, 4)} × 100`, `<b>= ${dp(v / q * 100)}</b>`]) : ''; };
  $('#vvV').oninput = vv; $('#vvQ').oninput = vv; vv();
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which one? Recognise it at sight</h2>
  <p class="lede">Three quick trainers: the component, the kind of data, and the trend method a question needs.</p>
  <div class="actions" id="wModes">${Object.entries(WSETS).map(([k, s]) => `<button class="btn small ${WM === k ? 'sel' : ''}" data-wm="${k}">${s.name} (${s.items.length})</button>`).join('')}</div><div id="wq"></div></section>`;
AD.which = () => { $('#wModes').onclick = e => { const b = e.target.closest('[data-wm]'); if (b){ WM = b.dataset.wm; go('which'); } };
  WO = shuffle(WSETS[WM].items.map((_, k) => k)); WI = 0; WS = {right:0, done:0, streak:0}; wRender(); };
function wRender(){
  const box = $('#wq'); if (!box) return; const S = WSETS[WM];
  if (WI >= WO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${WS.right}/${WS.done}.</b></div><div class="actions"><button class="btn primary" id="wAgain">Play again</button></div>`; $('#wAgain').onclick = () => AD.which(); return; }
  const [q] = S.items[WO[WI]];
  box.innerHTML = `<div class="actions"><span class="badge">${WI + 1} / ${S.items.length}</span><span class="badge ok">Correct: ${WS.right}</span><span class="badge big">Streak: ${WS.streak}</span></div><p style="font-size:18px">${q}</p><div class="actions">${S.opts.map((o, k) => `<button class="btn wo" data-k="${k}">${o}</button>`).join('')}</div><div id="wWhy"></div>`;
  $$('.wo', box).forEach(b => b.onclick = () => { if ($('#wWhy').innerHTML) return; const [, a, why] = S.items[WO[WI]], k = +b.dataset.k; WS.done++;
    if (k === a){ WS.right++; WS.streak++; b.classList.add('sel'); } else { WS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.wo[data-k="${a}"]`, box).classList.add('sel'); }
    $('#wWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's "${S.opts[a]}".`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="wNext">Next</button></div>`;
    $('#wNext').onclick = () => { WI++; wRender(); }; });
}

let EXF = 'all';
RD.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX.length} questions: every worked example and exercise question of the book's Unit 6 (Examples 1–12, 6.10 Q1–15, 6.11 Q1–13) plus the notes' practice questions. Topics marked "(extra)" are index numbers — in the book but not in the 2026-27 exam ${NOT}.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS)].map(([k, v]) => `<button class="btn small ${EXF === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS).filter(([k]) => GEN[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX.filter(e => EXF === 'all' || e.topic === EXF).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS[e.topic]}, e)))).join('')}</div>`;
AD.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx(b.dataset.gen), {fresh:true})));
};
RD.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">MCQ, Assertion–Reason and case questions from a bank of ${QZ.bank.length}. Every answer comes with its reason; your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AD.quiz = () => quizStart();
RD.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [
    ['Time series', 'values of one variable at successive times, in time order · cross-sectional = same time · pooled = both · univariate / multivariate'],
    ['Components', 'secular trend (long run) · seasonal (repeats within a year) · cyclical (wave &gt; 1 year, one wave = a cycle) · irregular (random, non-recurring)'],
    ['Trend methods', 'graphical · semi-averages · moving averages · least squares (the last two are examined)'],
    ['MA, odd k', 'k-year total against the middle year, ÷ k · (k − 1)/2 years lost at each end · n − k + 1 values · next total = previous − dropped + added'],
    ['MA, even k', 'totals sit between years; ÷ k; centred MA = (A<sub>1</sub> + A<sub>2</sub>)/2 = (T<sub>1</sub> + T<sub>2</sub>)/2k · k/2 years lost at each end · n − k values'],
    ['MA rules', 'period = length of the cycle · no equation ⇒ no forecast'],
    ['Least squares', 'Σ(Y − Y<sub>t</sub>) = 0 and Σ(Y − Y<sub>t</sub>)² least · normal equations ΣY = na + bΣX, ΣXY = aΣX + bΣX²'],
    ['Middle origin', 'ΣX = 0 ⇒ a = ΣY/n, b = ΣXY/ΣX² · a = mean of Y = trend at the origin'],
    ['Odd n', 'A = middle year, X = year − A (…, −1, 0, 1, …), unit 1 year'],
    ['Even n', 'A = mean of the two middle years, X = (year − A)/0.5 (…, −3, −1, 1, 3, …), unit half a year, yearly change 2b'],
    ['Estimate', 'X of the future year (odd: year − A; even: 2(year − A)) into Y<sub>t</sub> = a + bX · check ΣY<sub>t</sub> = ΣY'],
    ['Extras (not examined)', 'relative p<sub>n</sub>/p<sub>0</sub> × 100 · simple aggregative Σp<sub>1</sub>/Σp<sub>0</sub> · Laspeyres Σp<sub>1</sub>q<sub>0</sub>/Σp<sub>0</sub>q<sub>0</sub> · Paasche Σp<sub>1</sub>q<sub>1</sub>/Σp<sub>0</sub>q<sub>1</sub> · Fisher √(L × P) · Marshall–Edgeworth Σp<sub>1</sub>(q<sub>0</sub> + q<sub>1</sub>)/Σp<sub>0</sub>(q<sub>0</sub> + q<sub>1</sub>) · time reversal P<sub>01</sub> × P<sub>10</sub> = 1']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Calling a festival or monsoon effect "cyclical" (it is seasonal), or a boom–slump wave "seasonal"; a one-time flood is irregular however big.</li>
  <li>Dividing a moving total by the wrong number; writing a 4-year average against a year without centring it; giving trend values for the end years.</li>
  <li>Using a moving average to forecast — it has no equation; use least squares.</li>
  <li>For even n: mixing the half-year X (±1, ±3) with the year X (±0.5, ±1.5); X for a future year is 2(year − A); the yearly change is 2b, not b.</li>
  <li>Writing the trend line without its origin and X unit; rounding a and b to one decimal before tabulating; not checking ΣY<sub>t</sub> = ΣY.</li>
  <li>Book slips: Ex 9 prints 40.6 and 40.4 (40.06, 40.04); Ex 10 divides "1772/4" (the total is 1762, so 1982 and 1983 are 436.5 and 441.13, not 437.75 and 442.38); Ex 11 adds ΣY to 1065 instead of 1275 (a = 182.14, not 152.14; every trend value is 30 too low); Ex 12 rounds a, b to 5.9, 0.13 (2002 = 6.85, book 6.81); Practice Q10 key divides the 3-year totals by 2 (1.70, 1.77, 1.83, 1.60, 1.73, 1.40, 1.40); Q11 key is 5–10 low after 1812.5 (1717.5, 1796.25, 1902.5, 2148.75, 2398.75) and calls yearly data "seasonal indices"; Q12 key prints 381.5 for 2004 (356.5); Q13 key rounds to 234 + 1.6X (1998 = 245.67 tons, key 245.2); index numbers (extra): 6.10 Q5 key says Fisher (Laspeyres); Q4 key 137 (137.84 ≈ 138); Ex 8 Σp<sub>0</sub>q<sub>0</sub> = 358 (book 359); Q5 and Q7 question years do not match their tables; 6.10 Q1 has no key.</li></ul></section>`;

/* ================= UPGRADE (2026-12-06): an animation, an example dropdown and commerce cards on every concept tab =================
   x8Scene(id, sc, t) draws scene sc (kind sc.v) at time t ∈ [0, 1] into #<id>G (picture) and #<id>R (working).
   Dropdown items {t, tag, q, steps, sc, biz?, id? (EX id) | tp + p (template name + parameters) | key (option letter)};
   template items reuse the templates T of the Examples tab, so no number is typed twice. */
const x8c = (x, a, b) => Math.max(a, Math.min(b, x)), x8u = (t, a, b) => x8c((t - a) / (b - a), 0, 1), x8e = u => u * u * (3 - 2 * u);
const x8n = (t, n, a = 0.08, b = 0.92) => t <= a ? 0 : Math.min(n, Math.floor(x8u(t, a, b) * n) + 1);
const x8stat = (lbl, v, c = '') => `<div class="stat ${c}"><span>${lbl}</span><b>${v}</b></div>`;
const x8opts = a => '<br>' + a.map((o, i) => `(${'abcd'[i]}) ${o}`).join('<br>');
const x8light = (s, on) => `<div><i ${on == null ? '' : `style="background:var(${on ? '--pos' : '--neg'})"`}></i><span>${s}</span></div>`;
const x8rng = (v, f = 0.12) => { const lo = Math.min(...v), hi = Math.max(...v), p = (hi - lo) * f || Math.abs(hi) * 0.1 || 1; return [lo - p, hi + p]; };
const X8COL = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--accent)', 'var(--neg)'];
/* a time chart with a sliding band, X-code rows, guide lines, deviation bars and ring marks */
function x8ch(o){
  const W = o.W || 560, H = o.H || 290, L = o.L || 52, R = 16, Tp = 16, B = o.xrow2 ? 58 : o.xrow ? 44 : 30;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp);
  let g = '';
  if (o.band){ const [a, b, s] = o.band; g += `<rect x="${X(a)}" y="${Tp}" width="${Math.max(0, X(b) - X(a))}" height="${H - B - Tp}" rx="6" style="fill:color-mix(in srgb,var(--a3) 14%,transparent);stroke:var(--a3);stroke-dasharray:4 3"/>`;
    if (s) g += `<text x="${x8c((X(a) + X(b)) / 2, L + 60, W - R - 60)}" y="${Tp + 15}" text-anchor="middle" style="paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round;fill:var(--a3);font-weight:600">${s}</text>`; }
  niceTicks(o.y0, o.y1, 5).filter(v => v >= o.y0 && v <= o.y1).forEach(v => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${dp(v, 2)}</text>`);
  const st = o.xstep || Math.max(1, Math.ceil((o.x1 - o.x0) / 12));
  for (let v = Math.ceil(o.x0); v <= o.x1 + 1e-9; v += st) g += `<text x="${X(v)}" y="${H - B + 15}" text-anchor="middle">${o.xf ? o.xf(v) : v}</text>`;
  if (o.xrow){ g += `<text x="${L - 6}" y="${H - B + 30}" text-anchor="end" style="fill:var(--a1);font-weight:600">${o.xrowLab || 'X'}</text>`; o.xrow.forEach(([v, s, c]) => g += `<text x="${X(v)}" y="${H - B + 30}" text-anchor="middle" style="fill:${c || 'var(--a1)'};font-weight:600">${s}</text>`); }
  if (o.xrow2){ g += `<text x="${L - 6}" y="${H - B + 46}" text-anchor="end" style="fill:var(--a2);font-weight:600">${o.xrow2Lab || 'X′'}</text>`; o.xrow2.forEach(([v, s]) => g += `<text x="${X(v)}" y="${H - B + 46}" text-anchor="middle" style="fill:var(--a2);font-weight:600">${s}</text>`); }
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><line class="axis" x1="${L}" x2="${L}" y1="${Tp}" y2="${H - B}"/>`;
  (o.hl || []).forEach(([v, s]) => g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--a2);stroke-dasharray:6 4;stroke-width:1.5"/>${s ? `<text x="${L + 6}" y="${Y(v) - 6}" style="fill:var(--a2);font-weight:600">${s}</text>` : ''}`);
  (o.vl || []).forEach(([v, s]) => g += `<line x1="${X(v)}" x2="${X(v)}" y1="${Tp}" y2="${H - B}" style="stroke:var(--a2);stroke-dasharray:5 4;stroke-width:1.4"/>${s ? `<text x="${X(v) + 5}" y="${Tp + 12}" style="fill:var(--a2);font-weight:600">${s}</text>` : ''}`);
  (o.segs || []).forEach(([x, a, b, c]) => g += `<line x1="${X(x)}" x2="${X(x)}" y1="${Y(a)}" y2="${Y(b)}" style="stroke:${c || 'var(--pos)'};stroke-width:1.8"/>`);
  (o.series || []).forEach(s => { if (!s.pts.length) return;
    if (s.line !== false && s.pts.length > 1) g += `<path d="${s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('')}" fill="none" style="stroke:${s.color};stroke-width:${s.w || 2.2};stroke-linejoin:round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.dots) s.pts.forEach(p => g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${s.r || 3.6}" style="fill:${s.ring ? 'var(--paper)' : s.color};stroke:${s.color};stroke-width:${s.ring ? 2 : 0}"/>`); });
  (o.marks || []).forEach(m => { const x = X(m.x), y = Y(m.y), left = x > W * 0.62; g += `<circle cx="${x}" cy="${y}" r="7" style="fill:none;stroke:${m.color || 'var(--accent)'};stroke-width:2.4"/>`
    + (m.label ? `<text x="${left ? x - 10 : x + 10}" y="${m.dy != null ? y + m.dy : y < Tp + 24 ? y + 22 : y - 10}" text-anchor="${left ? 'end' : 'start'}" style="paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round;fill:${m.color || 'var(--accent)'};font-weight:600">${m.label}</text>` : ''); });
  const lg = (o.series || []).filter(s => s.label).map(s => `<span><i class="${s.dash ? 'd' : ''}" style="border-color:${s.color}"></i>${s.label}</span>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${o.aria || 'time-series chart'}">${g}</svg>${lg ? `<div class="lg">${lg}</div>` : ''}`;
}
const x8fit = (s, wd) => { s = String(s); const k = Math.floor((wd - 6) / 6.6); return k >= s.length ? s : k >= 3 ? s.slice(0, k - 1) + '.' : ''; };
const x8svg = (W, H, g, aria) => `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${aria}">${g}</svg>`;
const X8CC = {trend:'var(--a1)', seasonal:'var(--a2)', cyclical:'var(--a3)', irregular:'var(--neg)'};
const X8Q = [['Does it come back every year (within the year)?', 'seasonal'], ['Does it come back, but only after several years?', 'cyclical'], ['Is it a one-time shock that never comes back?', 'irregular'], ['Is it a steady long-run direction?', 'trend']];
const x8wave = p => p === 4 ? Array.from({length:12}, (_, i) => +(40 + 0.8 * i + 6 * SEAS[i % 4]).toFixed(1)) : Array.from({length:3 * p}, (_, i) => +(40 + 1.5 * i + 8 * Math.sin(2 * Math.PI * i / p)).toFixed(1));

const SC8 = {
  /* what kind of movement: the pattern is drawn, then the four questions are asked in turn */
  comp(s, t){ const c = s.c, N = c === 'seasonal' ? 16 : 21, f = {trend:i => 10 + 1.2 * i + NZ[i % 24] * 0.8, seasonal:i => 20 + 6 * SEAS[i % 4], cyclical:i => 20 + 8 * Math.sin(2 * Math.PI * i / 12), irregular:i => 20 + 1.5 * NZ[i] + (i === 13 ? -10 : 0)}[c];
    const m = x8n(t, N, 0.02, 0.6), done = t >= 0.62, k = x8n(t, 4, 0.62, 0.92), col = X8CC[c];
    const marks = !done ? [] : c === 'seasonal' ? [1, 5, 9, 13].map((i, j) => ({x:i, y:f(i), label:j === 3 ? 'same quarter, every year' : '', color:col})) : c === 'cyclical' ? [3, 15].map((i, j) => ({x:i, y:f(i), label:j ? 'peak again ≈ 12 periods later' : 'peak', color:col}))
      : c === 'irregular' ? [{x:13, y:f(13), label:'a one-off shock', color:col}] : [{x:20, y:f(20), label:'long-run rise', color:col}];
    const g = x8ch({x0:-0.5, x1:N - 0.5, y0:c === 'trend' ? 0 : 6, y1:c === 'trend' ? 42 : 34, xstep:1, xf:c === 'seasonal' ? (i => i % 4 === 0 ? `Y${i / 4 + 1}` : '') : (i => i % 4 === 0 ? i : ''),
      series:[{pts:Array.from({length:m}, (_, i) => [i, f(i)]), color:col, dots:true, r:3, label:c === 'seasonal' ? 'quarterly values' : 'yearly values'}].concat(c === 'trend' && done ? [{pts:[[0, 10], [20, 34]], color:col, dash:'6 4', w:1.4}] : []), marks, aria:`${c} pattern`});
    return {g, r:`<div class="lights">${X8Q.map(([q, kk], i) => x8light(q, i < k ? kk === c : null)).join('')}</div>${t >= 0.94 ? `<p class="tip" style="margin-top:10px"><b>${NAMEC[c]}.</b> ${WHY[c]}</p>` : `<p class="note" style="margin-top:10px">Watch the shape first; then ask the four questions in order.</p>`}`}; },
  /* kind of data: units down, time across, cells fill in the order they are recorded */
  kind(s, t){ const [U, T] = {ts:[1, 10], cross:[8, 1], pooled:[6, 8]}[s.c], cw = 40, ch = 26, L = 92, Tp = 34, W = L + 10 * cw + 10, H = Tp + Math.max(U, 3) * ch + 12, m = x8n(t, U * T, 0.05, 0.8);
    let g = `<text x="${L}" y="14" style="font-weight:600">time →</text><text x="6" y="${Tp - 8}" style="font-weight:600">units ↓</text>`;
    for (let j = 0; j < T; j++) g += `<text x="${L + j * cw + cw / 2}" y="${Tp - 6}" text-anchor="middle">${T === 1 ? 'today' : 2016 + j}</text>`;
    for (let i = 0; i < U; i++){ g += `<text x="${L - 8}" y="${Tp + i * ch + ch / 2 + 4}" text-anchor="end">${U === 1 ? 'one shop' : 'unit ' + (i + 1)}</text>`;
      for (let j = 0; j < T; j++){ const on = i * T + j < m; g += `<rect x="${L + j * cw + 2}" y="${Tp + i * ch + 2}" width="${cw - 4}" height="${ch - 4}" rx="4" style="fill:${on ? 'var(--a1)' : 'var(--paper)'};stroke:var(--line);opacity:${on ? 0.85 : 1}"/>`; } }
    const what = {ts:'one variable, recorded period after period', cross:'many units, all at the same point of time', pooled:'many units, each followed over many periods'}[s.c];
    return {g:x8svg(W, H, g, 'units by time grid'), r:`<div class="stats-row">${x8stat('units', U, 'a1')}${x8stat('time points', T, 'acc')}${x8stat('values', `${Math.min(m, U * T)} / ${U * T}`, 'a2')}</div>
      <p class="note" style="margin-top:8px">One row = time series · one column = cross-section · a full grid = both together.</p>${t >= 0.85 ? `<p class="tip"><b>${NAMEC[s.c]}:</b> ${what}.</p>` : ''}`}; },
  /* moving averages: a window of k periods slides along; totals, averages and (even k) centring */
  ma(s, t){ const {y, y0, k} = s, n = y.length, r = maCalc(y, k), odd = k % 2 === 1, Wn = r.tot.length, h = odd ? (k - 1) / 2 : k / 2, per = s.q ? 'quarter' : 'year', lab = s.q ? (i => qlab(i)) : (i => y0 + i);
    const j = x8n(t, Wn, 0.1, 0.9) - 1, done = t >= 0.93, nT = odd ? j + 1 : Math.max(0, j), [lo, hi] = x8rng(y);
    const ser = [{pts:y.map((v, i) => [y0 + i, v]).slice(0, x8n(t, n, 0, 0.1)), color:'var(--accent)', dots:true, label:'data'}];
    if (!odd) ser.push({pts:r.av.slice(0, j + 1).map((a, i) => [y0 + i + h - 0.5, a]), color:'var(--a2)', dots:true, ring:true, line:false, label:`${k}-${per} averages (between ${per}s)`});
    ser.push({pts:r.trend.slice(0, nT).map((m, i) => [y0 + i + h, m]), color:'var(--neg)', dots:true, w:2.8, label:odd ? `${k}-${per} moving average` : 'centred moving average (trend)'});
    const atv = s.at != null ? r.trend[s.at - y0 - h] : null;
    const g = x8ch({x0:y0 - 0.6, x1:y0 + n - 0.4, y0:lo, y1:hi, xstep:s.q ? 1 : n > 12 ? 2 : 1, xf:s.q ? (v => `${v % 4 ? '' : `Y${v / 4 + 1} `}Q${v % 4 + 1}`) : null, series:ser,
      band:j >= 0 && !done ? [y0 + j - 0.42, y0 + j + k - 1 + 0.42, `${k}-${per} total ${dp(r.tot[j], 4)}`] : null, marks:done && atv != null ? [{x:s.at, y:atv, label:`${s.at}: ${dp(atv)}`}] : [], aria:'moving-average window'});
    const rows = y.map((v, i) => { const ti = i - h, has = ti >= 0 && ti < nT, never = ti < 0 || ti >= r.trend.length;
      return `<tr class="${has && ti === nT - 1 && !done ? 'hot' : ''}"><td>${lab(i)}</td><td>${dp(v, 4)}</td>${odd ? `<td>${has ? dp(r.tot[ti], 4) : ''}</td>` : ''}<td>${has ? `<b>${dp(r.trend[ti])}</b>` : never && t > 0.1 ? '–' : ''}</td></tr>`; }).join('');
    const cur = j < 0 ? `A window of ${k} ${per}s will slide along the data one ${per} at a time.` : `Window ${lab(j)}–${lab(j + k - 1)}: total ${dp(r.tot[j], 4)}, ÷ ${k} = ${dp(r.av[j], 4)}${odd ? ` → against ${lab(j + h)}` : ` (between ${lab(j + h - 1)} and ${lab(j + h)})`}${!odd && j >= 1 ? `; centred: (${dp(r.av[j - 1], 4)} + ${dp(r.av[j], 4)}) ÷ 2 = ${dp(r.trend[j - 1], 4)} → ${lab(j - 1 + h)}` : ''}`;
    return {g, r:`<div class="stats-row">${x8stat('period k', `${k} (${odd ? 'odd' : 'even'})`, 'acc')}${x8stat('window', `${Math.max(0, j + 1)} / ${Wn}`, 'a1')}${x8stat('trend values', `${nT} / ${r.trend.length}`, 'a2')}</div>
      <p class="note" style="margin:8px 0">${done ? `${r.trend.length} trend values; ${h} ${per}${h > 1 ? 's' : ''} lost at each end${atv != null ? `; ${s.at}: <b>${dp(atv)}</b>` : ''}.` : cur}</p>
      <div class="atw"><table class="atab"><tr><th>${per}</th><th>Y</th>${odd ? `<th>${k}-${per} total</th>` : ''}<th>${odd ? 'moving avg' : 'centred MA'}</th></tr>${rows}</table></div>`}; },
  /* how many averages: count the window positions */
  count(s, t){ const {n, k} = s, odd = k % 2 === 1, h = odd ? (k - 1) / 2 : k / 2, Wn = n - k + 1, nt = odd ? Wn : Wn - 1, W = 560, H = 176, L = 20, cw = (W - 2 * L) / n, bx = i => L + i * cw;
    const j = x8n(t, Wn, 0.08, 0.85) - 1, done = t >= 0.88, cnt = odd ? j + 1 : Math.max(0, j);
    let g = '';
    for (let i = 0; i < n; i++){ const lost = done && (i < h || i >= n - h); g += `<rect x="${bx(i) + 2}" y="62" width="${cw - 4}" height="34" rx="5" style="fill:${lost ? 'color-mix(in srgb,var(--neg) 20%,var(--paper))' : 'var(--paper)'};stroke:var(--line)"/><text x="${bx(i) + cw / 2}" y="84" text-anchor="middle">${i + 1}</text>`; }
    if (j >= 0 && !done) g += `<rect x="${bx(j) + 1}" y="54" width="${k * cw - 2}" height="50" rx="7" style="fill:none;stroke:var(--a3);stroke-width:2.5"/><text x="${x8c(bx(j) + k * cw / 2, 70, W - 70)}" y="44" text-anchor="middle" style="fill:var(--a3);font-weight:600">window ${j + 1}</text>`;
    if (!odd) for (let i = 0; i <= j && i < Wn; i++) g += `<circle cx="${bx(i + h)}" cy="116" r="5" style="fill:var(--paper);stroke:var(--a2);stroke-width:2"/>`;
    for (let i = 0; i < cnt; i++) g += `<circle cx="${bx(i + h) + cw / 2}" cy="${odd ? 120 : 138}" r="6" style="fill:var(--neg)"/>`;
    if (done) g += `<text x="${L}" y="166" style="fill:var(--neg);font-weight:600">${h} lost</text><text x="${W - L}" y="166" text-anchor="end" style="fill:var(--neg);font-weight:600">${h} lost</text>`;
    return {g:x8svg(W, H, g, 'window positions'), r:`<div class="stats-row">${x8stat('n', n, 'acc')}${x8stat('period k', k, 'a1')}${x8stat('trend values', `${cnt} / ${nt}`, 'a2')}</div>
      <p class="note" style="margin-top:8px">${odd ? `Odd k: each window gives one average, written against its middle ${'year'} ⇒ n − k + 1 = ${n} − ${k} + 1 = <b>${nt}</b>.` : `Even k: ${Wn} windows give ${Wn} averages between years (hollow); centring neighbouring pairs gives one fewer ⇒ n − k = ${n} − ${k} = <b>${nt}</b>.`}</p>`}; },
  /* centre two neighbouring averages of an even period */
  centre(s, t){ const {t1, t2, k} = s, a1 = t1 / k, a2 = t2 / k, c = (a1 + a2) / 2, p1 = t >= 0.05, p2 = t >= 0.38, p3 = t >= 0.7, [lo, hi] = x8rng([a1, a2], 0.8);
    const g = x8ch({x0:0.4, x1:k + 1.6, y0:lo, y1:hi, xf:v => `year ${v}`, xstep:1, band:p3 ? null : p2 ? [1.58, k + 1.42, `total ${t2}`] : p1 ? [0.58, k + 0.42, `total ${t1}`] : null,
      series:[{pts:[[k / 2 + 0.5, a1]].concat(p2 ? [[k / 2 + 1.5, a2]] : []).slice(0, p1 ? 2 : 0), color:'var(--a2)', dots:true, ring:true, line:false, label:`${k}-year averages (between years)`}, {pts:p3 ? [[k / 2 + 1, c]] : [], color:'var(--neg)', dots:true, r:5, label:'centred average'}],
      marks:p3 ? [{x:k / 2 + 1, y:c, label:`centred ${dp(c, 4)}`}] : [], aria:'centring two averages'});
    return {g, r:`<div class="stats-row">${x8stat('A₁ = T₁/' + k, p1 ? dp(a1, 4) : '…', 'a2')}${x8stat('A₂ = T₂/' + k, p2 ? dp(a2, 4) : '…', 'a2')}${x8stat('centred', p3 ? dp(c, 4) : '…', 'acc')}</div>
      <p class="note" style="margin-top:8px">A ${k}-year total sits between two years. Average two neighbours: (A₁ + A₂)/2 = (T₁ + T₂)/${2 * k}${p3 ? ` = ${t1 + t2}/${2 * k} = <b>${dp(c, 4)}</b>` : ''}.</p>`}; },
  /* least squares: code X from the middle, fill the table, draw the line, read off the estimate */
  ls(s, t){ const {y, y0} = s, r = lsCalc(y, y0), {n, Y, odd, A, X} = r, est = s.est, f = v => r.a + r.b * r.xOf(v);
    const xS = est != null ? Math.min(y0, est) : y0, xEnd = est != null ? Math.max(y0 + n - 1, est) : y0 + n - 1;
    const kx = x8n(t, n, 0.1, 0.3), kr = x8n(t, n, 0.32, 0.6), gl = x8u(t, 0.62, 0.82), dv = t >= 0.84, ev = t >= 0.9 && est != null, reach = xS + gl * (xEnd - xS);
    const [lo, hi] = x8rng(y.concat(r.Yt, est != null ? [f(est)] : []));
    const ser = [{pts:y.map((v, i) => [Y[i], v]), color:'var(--accent)', dots:true, line:false, r:4.2, label:'data Y'}, {pts:gl ? [[xS, f(xS)], [reach, f(reach)]] : [], color:'var(--neg)', w:2.4, label:'trend line Yₜ = a + bX'},
      {pts:Y.map((v, i) => [v, r.Yt[i]]).filter(p => gl && p[0] <= reach + 1e-9), color:'var(--neg)', dots:true, ring:true, line:false}];
    const g = x8ch({x0:xS - 0.6, x1:xEnd + 0.6, y0:lo, y1:hi, xstep:xEnd - xS > 12 ? 2 : 1, xrow:Y.slice(0, kx).map((v, i) => [v, dp(X[i])]).concat(ev ? [[est, dp(r.xOf(est)), 'var(--neg)']] : []),
      vl:kx ? [[A, `origin ${A}`]] : [], series:ser, segs:dv ? Y.map((v, i) => [v, y[i], r.Yt[i]]) : [], marks:ev ? [{x:est, y:f(est), label:`${est}: ${dp(f(est))}`, color:'var(--neg)'}] : [], aria:'least-squares line'});
    const rows = Y.slice(0, kr).map((v, i) => `<tr class="${i === kr - 1 && kr < n ? 'hot' : ''}"><td>${v}</td><td>${dp(y[i], 4)}</td><td>${dp(X[i])}</td><td>${dp(X[i] ** 2)}</td><td>${dp(X[i] * y[i], 4)}</td></tr>`).join('')
      + (kr === n ? `<tr class="hot"><td>Σ</td><td>${dp(r.sY, 4)}</td><td>0</td><td>${dp(r.sXX)}</td><td>${dp(r.sXY, 4)}</td></tr>` : '');
    return {g, r:`<p class="note" style="margin:0 0 6px">n = ${n} (${odd ? 'odd' : 'even'}) ⇒ origin ${A}; X = ${odd ? `year − ${A}` : `(year − ${A})/0.5, in half-years`}; ΣX = 0.</p>
      <div class="atw"><table class="atab"><tr><th>year</th><th>Y</th><th>X</th><th>X²</th><th>XY</th></tr>${rows}</table></div>
      ${gl ? `<div class="stats-row" style="margin-top:8px">${x8stat('a = ΣY/n', dp(r.a, 4), 'a1')}${x8stat('b = ΣXY/ΣX²', dp(r.b, 4), 'a2')}</div><p class="note">Y<sub>t</sub> = ${dp(r.a, 4)} ${sg(r.b)}X${odd ? '' : ` (yearly change 2b = ${dp(2 * r.b, 4)})`}${dv ? '; green bars = Y − Y<sub>t</sub>, they add to 0' : ''}${ev ? `; ${est}: X = ${dp(r.xOf(est))} ⇒ <b>${dp(f(est))}</b>` : ''}.</p>` : ''}`}; },
  /* a given trend line: code the years, draw the line, put in the asked years */
  line(s, t){ const h = s.h || 1, f = v => s.a + s.b * (v - s.A) / h, es = s.est || [], x0 = Math.min(s.y0, ...es), x1 = Math.max(s.y1, ...es), N = Math.round(x1 - x0) + 1, yrs = Array.from({length:N}, (_, i) => x0 + i);
    const kx = x8n(t, N, 0.05, 0.35), gl = x8u(t, 0.38, 0.7), ke = x8n(t, es.length, 0.72, 0.92), done = t >= 0.94, reach = x0 + gl * (x1 - x0);
    const goalYr = s.goal != null ? yrs.find(v => f(v) >= s.goal) : null, [lo, hi] = x8rng([f(x0), f(x1)].concat(s.goal != null ? [s.goal] : []));
    const code = v => dp((v - s.A) / h);
    const g = x8ch({x0:x0 - 0.5, x1:x1 + 0.5, y0:lo, y1:hi, xstep:1, xf:s.xIsX ? null : (v => N > 9 && (v - x0) % 2 ? '' : v), xrow:s.xIsX ? null : yrs.slice(0, kx).map(v => [v, code(v)]),
      xrow2:s.A2 != null ? yrs.slice(0, kx).map(v => [v, dp(v - s.A2)]) : null, vl:[[s.A, s.xIsX ? 'X = 0' : `origin ${s.A}`]], hl:s.goal != null ? [[s.goal, `target ${s.goal}`]] : [],
      series:[{pts:gl ? [[x0, f(x0)], [reach, f(reach)]] : [], color:'var(--a1)', w:2.6, label:`Yₜ = ${dp(s.a, 4)} ${sg(s.b)}X`}, {pts:yrs.filter(v => gl && v <= reach + 1e-9).map(v => [v, f(v)]), color:'var(--a1)', dots:true, ring:true, line:false}],
      marks:es.slice(0, ke).map(e => ({x:e, y:f(e), label:`${e}: ${dp(f(e))}`, color:'var(--neg)'})).concat(done && goalYr != null ? [{x:goalYr, y:f(goalYr), label:`${goalYr}: ${dp(f(goalYr))}`, color:'var(--neg)'}] : []), aria:'trend line'});
    const sm = s.sums, lines = [];
    if (sm) lines.push(`ΣX = 0 (middle origin) ⇒ a = ΣY/n = ${sm.sY}/${sm.n} = ${dp(sm.sY / sm.n, 4)}; b = ΣXY/ΣX² = ${sm.sXY}/${sm.sXX} = ${dp(sm.sXY / sm.sXX, 4)}`);
    if (!s.xIsX) lines.push(`X = ${h === 1 ? `year − ${s.A}` : `(year − ${s.A})/0.5`} (X unit = ${h === 1 ? '1 year' : 'half a year'})${h === 1 ? '' : `; one year = 2 units of X ⇒ yearly change 2b = ${dp(2 * s.b, 4)}`}`);
    es.slice(0, ke).forEach(e => lines.push(`${e}: X = ${code(e)} ⇒ Y<sub>t</sub> = ${dp(s.a, 4)} ${sg(s.b)} × ${code(e)} = <b>${dp(f(e))}</b>`));
    if (s.A2 != null && done) lines.push(`New origin ${s.A2}: X = X′ ${sg(s.A2 - s.A, 2)} ⇒ Y<sub>t</sub> = ${dp(f(s.A2), 4)} ${sg(s.b)}X′ — the slope stays, a becomes the old trend value of ${s.A2}`);
    if (s.goal != null && done) lines.push(`First year with Y<sub>t</sub> ≥ ${s.goal}: ${goalYr} (${goalYr - 1} gives ${dp(f(goalYr - 1))})`);
    return {g, r:`<div class="stats-row">${x8stat('a', dp(s.a, 4), 'a1')}${x8stat('b', dp(s.b, 4), 'a2')}${x8stat('origin', s.xIsX ? 'X = 0' : s.A, 'acc')}</div><ul class="clean" style="margin-top:8px">${lines.map(l => `<li>${l}</li>`).join('')}</ul>`}; },
  /* code the years: X from the middle (odd n) or in half-years (even n) */
  xcode(s, t){ const {y0, n} = s, ex = s.extra || [], odd = n % 2 === 1, A = odd ? y0 + (n - 1) / 2 : y0 + n / 2 - 0.5, h = odd ? 1 : 0.5, yrs = Array.from({length:n}, (_, i) => y0 + i).concat(ex), lo = Math.min(...yrs), hi = Math.max(...yrs);
    const W = 560, H = 130, L = 34, R = 34, Xp = v => L + (v - lo) / Math.max(1, hi - lo) * (W - L - R), m = x8n(t, yrs.length, 0.15, 0.85), X = yrs.map(v => (v - A) / h);
    let g = `<line class="axis" x1="${L - 14}" x2="${W - R + 14}" y1="74" y2="74"/><line x1="${Xp(A)}" x2="${Xp(A)}" y1="66" y2="108" style="stroke:var(--a2);stroke-dasharray:5 4"/><text x="${x8c(Xp(A), 70, W - 70)}" y="24" text-anchor="middle" style="fill:var(--a2);font-weight:600">origin ${A} ↓</text>`;
    yrs.forEach((v, i) => { const isEx = i >= n; g += `<line x1="${Xp(v)}" x2="${Xp(v)}" y1="68" y2="80" style="stroke:var(--ink)"/><text x="${Xp(v)}" y="60" text-anchor="middle" style="${isEx ? 'fill:var(--neg);font-weight:600' : ''}">${v}</text>`;
      if (i < m) g += `<text x="${Xp(v)}" y="102" text-anchor="middle" style="fill:${isEx ? 'var(--neg)' : 'var(--a1)'};font-weight:700;font-size:15px">${dp(X[i])}</text>`; });
    const Xd = X.slice(0, n), done = m >= n;
    return {g:x8svg(W, H, g, 'coding the years'), r:`<div class="stats-row">${x8stat('n', `${n} (${odd ? 'odd' : 'even'})`, 'acc')}${x8stat('origin', A, 'a2')}${x8stat('X unit', odd ? '1 year' : '½ year', 'a1')}</div>
      <p class="note" style="margin-top:8px">${odd ? `X = year − ${A}: …, −1, 0, 1, …` : `X = (year − ${A})/0.5: …, −3, −1, 1, 3, … (steps of 2 per year)`}${done ? `; ΣX = ${dp(sum(Xd))}, ΣX² = ${dp(sum(Xd.map(x => x * x)))}` : ''}${ex.length && m === yrs.length ? `; ${ex.map((v, i) => `${v} ⇒ X = ${dp(X[n + i])}`).join(', ')}` : ''}.</p>`}; },
  /* the two methods on the same data, then the forecast that only least squares can make */
  cmp(s, t){ const {y, y0, k} = s, n = y.length, r = maCalc(y, k), L = lsCalc(y, y0), h = k % 2 ? (k - 1) / 2 : k / 2, yl = y0 + n - 1, est = s.est != null && s.est > yl ? s.est : yl + 1, f = v => L.a + L.b * L.xOf(v);
    const km = x8n(t, r.trend.length, 0.08, 0.42), gl = x8u(t, 0.45, 0.7), fc = x8u(t, 0.74, 0.9), done = t >= 0.92, kr = x8n(t, 4, 0.74, 0.94), [lo, hi] = x8rng(y.concat([f(y0), f(est)]));
    const ser = [{pts:y.map((v, i) => [y0 + i, v]), color:'var(--accent)', dots:true, label:'data'}, {pts:r.trend.slice(0, km).map((m, i) => [y0 + i + h, m]), color:'var(--a2)', dots:true, w:2.8, label:`${k}-year ${k % 2 ? '' : 'centred '}moving average`},
      {pts:gl ? [[y0, f(y0)], [y0 + gl * (n - 1), f(y0 + gl * (n - 1))]] : [], color:'var(--neg)', dash:'7 4', label:'least-squares line'}, {pts:fc ? [[yl, f(yl)], [yl + fc * (est - yl), f(yl + fc * (est - yl))]] : [], color:'var(--neg)', dash:'2 4', w:2.6, label:'forecast'}];
    const ends = y.map((v, i) => [y0 + i, v]).filter((p, i) => i < h || i >= n - h);
    const g = x8ch({x0:y0 - 0.6, x1:est + 0.6, y0:lo, y1:hi, xstep:est - y0 > 12 ? 2 : 1, series:ser, marks:done ? ends.map((p, i) => ({x:p[0], y:p[1], label:i ? '' : 'no MA here', color:'var(--a2)', dy:-14})).concat([{x:est, y:f(est), label:`${est}: ${dp(f(est))}`, color:'var(--neg)', dy:-20}]) : [], aria:'moving average and least squares'});
    const RW = [['a value for every year', 0, 1], ['a forecast', 0, 1], ['a curved trend', 1, 0], ['one objective answer', 0, 1]];
    return {g, r:`<div class="atw"><table class="atab"><tr><th style="text-align:left">gives …</th><th>MA</th><th>LS</th></tr>${RW.map((x, i) => `<tr><td style="text-align:left">${x[0]}</td><td>${i < kr ? (x[1] ? '✓' : '✗') : ''}</td><td>${i < kr ? (x[2] ? '✓' : '✗') : ''}</td></tr>`).join('')}</table></div>
      <div class="stats-row" style="margin-top:8px">${x8stat('MA values', `${km} / ${r.trend.length} (of ${n})`, 'a2')}${x8stat('LS line', gl ? `${dp(L.a, 2)} ${sg(L.b, 3)}X` : '…', 'a1')}${x8stat(`trend ${est}`, done ? dp(f(est)) : '…', 'acc')}</div>`}; },
  /* why "least squares": a guessed line turns into the least-squares line; the squared total falls */
  sse(s, t){ const L = lsCalc(s.y, s.y0), u = x8e(x8u(t, 0.1, 0.85)), a = s.a0 + (L.a - s.a0) * u, b = s.b0 + (L.b - s.b0) * u, Yt = L.X.map(x => a + b * x), S = sum(s.y.map((v, i) => (v - Yt[i]) ** 2)),
      S0 = sum(s.y.map((v, i) => (v - s.a0 - s.b0 * L.X[i]) ** 2)), best = sum(s.y.map((v, i) => (v - L.Yt[i]) ** 2)), dev = sum(s.y.map((v, i) => v - Yt[i])), yl = s.y0 + s.y.length - 1, [lo, hi] = x8rng(s.y.concat(Yt, L.Yt));
    const g = x8ch({x0:s.y0 - 0.6, x1:yl + 0.6, y0:lo, y1:hi, series:[{pts:s.y.map((v, i) => [s.y0 + i, v]), color:'var(--accent)', dots:true, line:false, r:4.2, label:'data'}, {pts:[[s.y0, Yt[0]], [yl, Yt[Yt.length - 1]]], color:'var(--a1)', w:2.4, label:'the line being tried'},
      {pts:t >= 0.86 ? [[s.y0, L.Yt[0]], [yl, L.Yt[L.Yt.length - 1]]] : [], color:'var(--neg)', dash:'6 4', label:'least squares'}], segs:L.Y.map((v, i) => [v, s.y[i], Yt[i], 'var(--a1)']), aria:'squared deviations'});
    const pct = S0 > 0 ? x8c(S / S0, 0, 1) * 100 : 0;
    return {g, r:`<div class="stats-row">${x8stat('line', `${dp(a, 2)} ${sg(b, 3)}X`, 'a1')}${x8stat('Σ(Y − Yₜ)²', dp(S, 2), 'a1')}${x8stat('least possible', dp(best, 2), 'a2')}${x8stat('Σ(Y − Yₜ)', dp(dev, 2), 'acc')}</div>
      <div style="margin:10px 0 4px;height:14px;border-radius:7px;background:var(--line);overflow:hidden"><div style="height:100%;width:${pct.toFixed(1)}%;background:var(--a1)"></div></div>
      <p class="note">Bars = deviations Y − Y<sub>t</sub> (X from ${L.A}${L.odd ? '' : ', half-years'}). ${t >= 0.86 ? '<b>No straight line has a smaller Σ(Y − Y<sub>t</sub>)²</b>, and its deviations add to 0.' : 'As the line turns, the total of the squared bars falls.'}</p>`}; },
  /* price relatives: bars of prices, then read against the base = 100 */
  rel(s, t){ const b = s.base || 0, p = s.p, rl = p.map(x => x / p[b] * 100), n = p.length, W = 520, H = 270, L = 66, Bm = 36, Tp = 26, top = Math.max(...rl) * 1.18, slot = (W - L - 20) / n, bw = Math.min(70, slot * 0.6), gx = i => L + (i + 0.5) * slot, Yv = v => H - Bm - v / top * (H - Bm - Tp);
    const grow = x8e(x8u(t, 0.02, 0.4)), sw = t >= 0.45, k = x8n(t, n, 0.45, 0.9);
    let g = `<line class="axis" x1="${L}" x2="${W - 10}" y1="${H - Bm}" y2="${H - Bm}"/>`;
    p.forEach((x, i) => { const v = rl[i] * grow; g += `<rect x="${gx(i) - bw / 2}" y="${Yv(v)}" width="${bw}" height="${H - Bm - Yv(v)}" rx="4" style="fill:${i === b ? 'var(--a2)' : 'var(--a1)'};opacity:${i === b ? 0.95 : 0.8}"/><text x="${gx(i)}" y="${H - Bm + 17}" text-anchor="middle">${s.lab[i]}</text>`
      + (grow >= 1 ? `<text x="${gx(i)}" y="${Yv(v) - 6}" text-anchor="middle" style="paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round;font-weight:600">${sw && i < k ? dp(rl[i]) : dp(x, 4)}</text>` : ''); });
    if (sw) g += `<line x1="${L}" x2="${W - 10}" y1="${Yv(100)}" y2="${Yv(100)}" style="stroke:var(--a2);stroke-dasharray:6 4;stroke-width:1.6"/><text x="${L - 6}" y="${Yv(100) + 4}" text-anchor="end" style="fill:var(--a2);font-weight:600">base 100</text>`;
    return {g:x8svg(W, H, g, 'price relatives'), r:`<div class="stats-row">${x8stat('base', `${s.lab[b]}: ${p[b]}`, 'a2')}${x8stat('relatives', `${k} / ${n}`, 'a1')}</div><ul class="clean" style="margin-top:8px">${p.slice(0, k).map((x, i) => `<li>${s.lab[i]}: ${x}/${p[b]} × 100 = <b>${dp(rl[i])}</b></li>`).join('')}</ul>${t < 0.45 ? '<p class="note">First the prices themselves …</p>' : ''}`}; },
  /* index numbers: price the same basket at base and at current prices; the index is the ratio × 100 */
  idx(s, t){ const it = s.it, ms = [].concat(s.m), fis = ms.includes('fis'), mode = fis ? 'fis' : ms[0];
    if (mode === 'arel') return SC8.arel(s, t);
    const w = {sagg:() => 1, wagg:r => r.q0, las:r => r.q0, wrel:r => r.q0, paa:r => r.q1, me:r => r.q0 + r.q1}, wl = {sagg:'', wagg:'q₀', las:'q₀', wrel:'q₀', paa:'q₁', me:'(q₀+q₁)'};
    const RW = fis ? [['Σp₀q₀', 'p0', w.las], ['Σp₁q₀', 'p1', w.las], ['Σp₀q₁', 'p0', w.paa], ['Σp₁q₁', 'p1', w.paa]] : [[`Σp₀${wl[mode]}`, 'p0', w[mode]], [`Σp₁${wl[mode]}`, 'p1', w[mode]]];
    const k = x8n(t, it.length, 0.05, 0.65), tot = RW.map(([, f, ww]) => sum(it.map(r => r[f] * ww(r)))), part = RW.map(([, f, ww]) => sum(it.slice(0, k).map(r => r[f] * ww(r)))), mx = Math.max(...tot);
    const W = 560, Lb = 100, Bw = W - Lb - 84, rh = 40, Tp = 12, H = Tp + RW.length * rh + (fis ? 14 : 0) + 8; let g = '';
    RW.forEach(([lab, f, ww], i) => { const y = Tp + i * rh + (fis && i > 1 ? 14 : 0); let x = Lb;
      g += `<text x="${Lb - 8}" y="${y + 20}" text-anchor="end" style="font-weight:600">${lab}</text><rect x="${Lb}" y="${y + 4}" width="${Bw}" height="24" rx="4" style="fill:none;stroke:var(--line)"/>`;
      it.slice(0, k).forEach((r, j) => { const v = r[f] * ww(r), wd = v / mx * Bw; g += `<rect x="${x}" y="${y + 4}" width="${Math.max(0, wd)}" height="24" style="fill:${X8COL[j % 5]};opacity:.82"/>${x8fit(r.n, wd) ? `<text x="${x + wd / 2}" y="${y + 21}" text-anchor="middle" style="fill:#fff;font-size:11px">${x8fit(r.n, wd)}</text>` : ''}`; x += wd; });
      g += `<text x="${x + 6}" y="${y + 21}" style="font-weight:600">${dp(part[i], 2)}</text>`; });
    const done = t >= 0.7, Lx = tot[1] / tot[0] * 100, Px = fis ? tot[3] / tot[2] * 100 : null, nm = {sagg:'Simple aggregative', wagg:'Weighted aggregative', las:'Laspeyres', wrel:'Weighted average of relatives', paa:'Paasche', me:'Marshall–Edgeworth'}[mode];
    const res = !done ? '' : fis ? `${x8stat('Laspeyres', dp(Lx), 'a1')}${x8stat('Paasche', dp(Px), 'a2')}${t >= 0.85 ? x8stat('Fisher √(L×P)', dp(Math.sqrt(Lx * Px)), 'acc') : ''}` : x8stat(nm, dp(Lx), 'acc');
    const hdr = mode === 'sagg' ? '' : fis ? '<th>q₀</th><th>q₁</th>' : `<th>${mode === 'paa' ? 'q₁' : mode === 'me' ? 'q₀+q₁' : mode === 'wagg' || mode === 'wrel' ? 'weight' : 'q₀'}</th>`;
    const rows = it.map((r, i) => `<tr class="${i === k - 1 && !done ? 'hot' : ''}"><td style="text-align:left">${r.n}</td><td>${dp(r.p0, 4)}</td><td>${dp(r.p1, 4)}</td>${mode === 'sagg' ? '' : fis ? `<td>${r.q0}</td><td>${r.q1}</td>` : `<td>${w[mode](r)}</td>`}</tr>`).join('');
    return {g:x8svg(W, H, g, 'basket costs'), r:`<div class="atw"><table class="atab"><tr><th style="text-align:left">item</th><th>p₀</th><th>p₁</th>${hdr}</tr>${rows}</table></div>
      <p class="note" style="margin:8px 0">${mode === 'sagg' ? 'Add the prices themselves (no weights).' : 'The same quantities are priced twice: at base prices and at current prices.'}${done ? ` Index = ${fis ? `${RW[1][0]}/${RW[0][0]} and ${RW[3][0]}/${RW[2][0]}` : `${RW[1][0]}/${RW[0][0]}`} × 100.` : ''}</p><div class="stats-row">${res}</div>${fis && s.tr && t >= 0.85 ? `<p class="note" style="margin-top:8px">Time reversal (swap 0 and 1, multiply the ratios): Laspeyres ${dp(tot[1] / tot[0] * tot[2] / tot[3], 4)}, Paasche ${dp(tot[3] / tot[2] * tot[0] / tot[1], 4)}, <b>Fisher ${dp(Math.sqrt(tot[1] / tot[0] * tot[3] / tot[2] * tot[2] / tot[3] * tot[0] / tot[1]), 4)}</b> — only Fisher gives 1 for every data set.</p>` : ''}`}; },
  /* relatives item by item (average of relatives, or value ÷ volume) */
  arel(s, t){ const it = s.it, rl = it.map(r => r.p1 / r.p0 * 100), n = it.length, av = sum(rl) / n, k = x8n(t, n, 0.05, 0.7), cols = s.cols || ['p₀', 'p₁'], top = Math.max(...rl, 100) * 1.15;
    const W = 560, Lb = 96, Bw = W - Lb - 70, rh = 32, Tp = 22, H = Tp + n * rh + 10, Xv = v => Lb + v / top * Bw; let g = '';
    it.forEach((r, i) => { const y = Tp + i * rh; g += `<text x="${Lb - 8}" y="${y + 18}" text-anchor="end">${r.n}</text>`; if (i < k) g += `<rect x="${Lb}" y="${y + 4}" width="${Xv(rl[i]) - Lb}" height="20" rx="4" style="fill:${X8COL[i % 5]};opacity:.82"/><text x="${Xv(rl[i]) + 6}" y="${y + 19}" style="font-weight:600">${dp(rl[i])}</text>`; });
    g += `<line x1="${Xv(100)}" x2="${Xv(100)}" y1="${Tp - 6}" y2="${H - 4}" style="stroke:var(--a2);stroke-dasharray:5 4"/><text x="${Xv(100)}" y="${Tp - 10}" text-anchor="middle" style="fill:var(--a2);font-weight:600">100</text>`;
    const showAv = !s.noAvg && t >= 0.78; if (showAv) g += `<line x1="${Xv(av)}" x2="${Xv(av)}" y1="${Tp - 6}" y2="${H - 4}" style="stroke:var(--neg);stroke-width:2"/><text x="${x8c(Xv(av) + 4, 0, W - 80)}" y="${H - 6}" style="fill:var(--neg);font-weight:600">mean ${dp(av)}</text>`;
    return {g:x8svg(W, H, g, 'relatives'), r:`<div class="atw"><table class="atab"><tr><th style="text-align:left">item</th><th>${cols[0]}</th><th>${cols[1]}</th><th>${s.relLab || 'p₁/p₀ × 100'}</th></tr>${it.map((r, i) => `<tr class="${i === k - 1 && t < 0.78 ? 'hot' : ''}"><td style="text-align:left">${r.n}</td><td>${dp(r.p0, 4)}</td><td>${dp(r.p1, 4)}</td><td>${i < k ? `<b>${dp(rl[i])}</b>` : ''}</td></tr>`).join('')}</table></div>
      ${showAv ? `<div class="stats-row" style="margin-top:8px">${x8stat('average of relatives', `${dp(sum(rl), 4)} ÷ ${n} = ${dp(av)}`, 'acc')}</div>` : s.note && t >= 0.78 ? `<p class="note" style="margin-top:8px">${s.note}</p>` : ''}`}; },
};
function x8Scene(id, sc, t){ const G = document.getElementById(id + 'G'), R = document.getElementById(id + 'R'); if (!G || !R || !sc) return; const o = SC8[sc.v](sc, t); G.innerHTML = o.g; R.innerHTML = o.r; }
const x8Secs = sc => ({ma:2.5 + 0.6 * (sc.y ? sc.y.length - sc.k + 1 : 4), ls:7, line:5, cmp:6.5, sse:5, idx:5.5, rel:4.5, xcode:4, count:3 + 0.25 * (sc.n || 0), centre:4, comp:5, kind:4}[sc.v] || 4);

/* ---------- item builders: the same templates T as the Examples tab ---------- */
const EXI8 = Object.fromEntries(EX.map(e => [e.id, e]));
const X8IDQ = {Laspeyres:'las', Paasche:'paa', Fisher:'fis', 'Marshall–Edgeworth':'me', 'Unit test':'sagg', 'Consumer price index':'las', 'Quantity index':'las', 'Time-reversal test':'fis'};
function x8sc(tpl, p){ switch (tpl.name){
  case 'maOdd': case 'maEven': return {v:'ma', y:p.y, y0:p.y0, k:p.k, at:p.at};
  case 'ls': return {v:'ls', y:p.y, y0:p.y0, est:p.ask === 'est' ? p.est : null};
  case 'idx': return {v:'idx', it:p.it, m:p.m};
  case 'rel': return {v:'rel', p:p.p, lab:p.lab, base:p.base || 0};
  case 'word': { const c = Object.keys(NAMEC).find(x => NAMEC[x] === p.ansText); if (c) return {v:COMP.includes(c) ? 'comp' : 'kind', c};
    const m = X8IDQ[p.ansText] || 'las'; return {v:'idx', it:(m === 'sagg' ? IX.raw : IX.ex8).it, m}; }
} return {v:'comp', c:'trend'}; }
const x8tag = e => /^(Book|Practice|6\.1)/.test(e.src) ? 'Book' : 'Exam';
const XE8 = (id, t, sc, biz) => { const e = EXI8[id], r = e.tpl(e.p); return Object.assign({t, tag:x8tag(e), q:e.q, steps:r.steps, sc:sc || x8sc(e.tpl, e.p), id}, biz ? {biz} : {}); };
const XT8 = (t, tag, q, tpl, p, biz, sc) => { const r = tpl(p); return Object.assign({t, tag, q, steps:r.steps, sc:sc || x8sc(tpl, p), tp:tpl.name, p}, biz ? {biz} : {}); };
const XO8 = (t, tag, q, opts, k, steps, sc, biz) => Object.assign({t, tag, q:q + x8opts(opts), steps:steps.concat([`Answer: <b>(${'abcd'[k]}) ${opts[k]}</b>`]), sc, key:'abcd'[k]}, biz ? {biz} : {});
const XW8 = (find, k, fam, steps) => ({find, check:chkKind(k, fam), ansText:NAMEC[k], steps});
const CO8 = c => ({v:'comp', c}), WV8 = p => ({v:'ma', y:x8wave(p), y0:p === 4 ? 0 : 2011, k:p, q:p === 4}), CM8 = (d, k = 3, est) => ({v:'cmp', y:DS[d].y, y0:DS[d].y0, k, est:est ?? DS[d].est});
const SS8 = (d, a0, b0) => { const L = lsCalc(DS[d].y, DS[d].y0); return {v:'sse', y:DS[d].y, y0:DS[d].y0, a0:a0 ?? L.a * 1.08, b0:b0 ?? L.b * 0.35}; };
const M8 = {mall:[12.4, 13.1, 12.2, 14.0, 14.8, 13.9, 15.6, 16.3, 15.7], bike:[820, 910, 870, 790, 860, 960, 925, 840, 905, 1010], bake:[48, 52, 55, 51, 57, 63, 60, 66, 71, 68, 74], power:[214, 228, 221, 240, 236, 252, 249],
  d2c:[18, 22, 27, 30, 36, 39, 45], hotel:[42, 55, 61, 68, 74, 83], ins:[120, 132, 141, 155, 162], garm:[24, 27, 25, 30, 33, 32, 36, 39], fmcg:[310, 342, 335, 318, 352, 380, 371, 356, 390, 418]};
const q8 = (y0, y) => dsQ({y0, y});
const KIRANA = [I('Rice', 48, 56, 25), I('Dal', 110, 132, 8), I('Oil', 150, 165, 5), I('Sugar', 42, 46, 6)], RESTO = [I('Vegetables', 40, 48, 60, 55), I('Paneer', 320, 360, 12, 15), I('Gas', 1100, 1050, 4, 4), I('Milk', 54, 58, 90, 100)];

const X8I = {
  xcp:() => [
    XE8('c1', 'Which is a time series? (MCQ)', {v:'kind', c:'ts'}), XE8('c2', '12 car makers, 10 years: kind of data', {v:'kind', c:'pooled'}), XE8('c3', '50 share prices on one day', {v:'kind', c:'cross'}),
    XE8('c4', 'Long-term variation (MCQ)', CO8('trend')), XE8('c5', 'A wave longer than a year (MCQ)', CO8('cyclical')), XE8('c6', 'Woollen clothes every winter', CO8('seasonal')), XE8('c7', 'A two-week strike', CO8('irregular')),
    XE8('c8', 'Boom and depression every 7–9 years', CO8('cyclical')), XE8('c9', 'Literacy rate over the decades', CO8('trend')), XE8('c10', 'A 5-year wave: which MA period?', WV8(5)), XE8('c11', 'Forecast next year: which method?', CM8('shop', 3, 2026)),
    XT8('Ice-cream parlour: the summer peak', 'Commerce', 'An ice-cream parlour\'s sales are highest from April to June in every year. Which component of its sales series is this?', T.word,
      XW8('component', 'seasonal', COMP, ['Does the peak come back? Yes — in the same months every year', 'A pattern that repeats within each year (weather, festivals, customs) is seasonal', 'Answer: <b>seasonal variation</b>']),
      'The owner hires extra staff and orders extra stock only for the summer months; a seasonal peak is not a reason to open a second shop.', CO8('seasonal')),
    XT8('Cement sales and the building boom', 'Commerce', 'A cement company\'s sales rise for several years during a construction boom, then fall for a few years; the pattern repeats about every 6 years. Which component?', T.word,
      XW8('component', 'cyclical', COMP, ['It comes back, but only after several years', 'A boom–slump wave longer than a year is the business cycle', 'Answer: <b>cyclical variation</b>']),
      'Cyclical swings last years, so the company times big investments (a new kiln) for the upswing and keeps costs flexible for the downswing.', CO8('cyclical')),
    XT8('A warehouse fire stops dispatches', 'Commerce', 'A fire at a retailer\'s main warehouse stops dispatches for two weeks in March. Which component of the monthly sales series is this?', T.word,
      XW8('component', 'irregular', COMP, ['A fire is sudden, unplanned and does not repeat', 'Such one-time shocks are irregular (random) variations', 'Answer: <b>irregular variation</b>']),
      'A one-time shock is not a trend: the retailer claims insurance and does not cut next year\'s forecast because of it.', CO8('irregular')),
    XT8('UPI payments since 2016', 'Commerce', 'The number of UPI payments made in India has grown year after year since 2016. Which component of the series is this?', T.word,
      XW8('component', 'trend', COMP, ['A steady rise over many years, not a wave and not a one-off', 'The long-run general direction of a series is its secular trend', 'Answer: <b>secular trend</b> (upward)']),
      'Banks and shops plan for a lasting shift to digital payments — more QR codes, fewer cash counters — because a secular trend is expected to continue.', CO8('trend')),
    XT8('A retail chain: 40 stores × 36 months', 'Commerce', 'A retail chain records the monthly sales of each of its 40 stores for 36 months. What kind of data is this?', T.word,
      XW8('kind of data', 'pooled', DATA, ['Many units (40 stores) = a cross-section', 'Each store over 36 months = a time series', 'Both together', 'Answer: <b>pooled data</b>']),
      'Pooled data let the chain compare stores and follow each store over time in one data set — for example, to see whether a new store format grows faster.', {v:'kind', c:'pooled'}),
    XT8('Quarterly pattern: which MA period?', 'Commerce', 'A shop\'s quarterly sales repeat the same pattern every 4 quarters. Which moving-average period removes the pattern, and must the averages be centred?', T.custom,
      {given:[], find:'period', ans:4, ansText:'4 quarters (centred)', steps:['The pattern repeats every 4 quarters', 'A moving average removes a pattern completely when its period equals the length of the pattern: each average then holds every quarter exactly once', '4 is even, so each average falls between two quarters and must be centred', 'Answer: <b>4 quarters</b> — a centred 4-quarter moving average']},
      'The centred 4-quarter average shows the true direction of sales, so a festive-quarter jump is not mistaken for lasting growth.', WV8(4)),
  ],
  xma:() => [
    XE8('m1', 'Ex 9: bank loans, 3-year MA (book slip)'), XE8('m2', 'Q10: rainfall, 3-year MA (key slip)'), XE8('m3', '5-year MA of sales'), XE8('m4', 'Four values, 3-year MA'),
    XE8('m5', 'How many 5-year MAs from 15 years?', {v:'count', n:15, k:5}), XE8('m6', 'Sweet shop: 3-year MA for 2022'),
    XE8('n1', 'Ex 10: 4-year centred MA (book slip)'), XE8('n2', 'Q11: paper, 4-year MA (key slip)'), XE8('n3', 'Centre two 4-year totals', {v:'centre', t1:200, t2:220, k:4}),
    XE8('n4', '12 years, 4-year centred MA: how many?', {v:'count', n:12, k:4}), XE8('n5', 'Ex 10: centred MA for 1985 only'),
    XT8('Mall footfall: 3-year MA', 'Commerce', `Footfall at a shopping mall (lakh visitors), ${q8(2016, M8.mall)}. Find the 3-year moving averages.`, T.maOdd, {y:M8.mall, y0:2016, k:3, unit:'lakh visitors'},
      'Footfall jumps with new shops and closures; the 3-year averages climb from 12.57 to 15.87 lakh — steady growth the owner can show when renewing rents.'),
    XT8('Two-wheeler dealer: 4-year cycle', 'Commerce', `Annual sales (units) of a two-wheeler dealer, ${q8(2013, M8.bike)}. Sales follow a 4-year cycle. Find the trend by 4-year centred moving averages.`, T.maEven, {y:M8.bike, y0:2013, k:4, unit:'units'},
      'Matching the period to the 4-year cycle wipes the cycle out; the centred averages rise from 852.5 to 913.75 units — real growth the dealer can plan stock around.'),
    XT8('Bakery profit: 5-year MA for 2019', 'Commerce', `A bakery's profit (₹ thousand), ${q8(2014, M8.bake)}. Find the 5-year moving average for 2019.`, T.maOdd, {y:M8.bake, y0:2014, k:5, unit:'₹ thousand', at:2019},
      'The 5-year average for 2019 (₹59.4 thousand) is a fairer "normal profit" than the single 2019 figure when a bank judges a loan request.'),
    XT8('Factory power bill: 3-year MA for 2020', 'Commerce', `A factory's electricity bill (₹ thousand), ${q8(2017, M8.power)}. Find the 3-year moving average for 2020.`, T.maOdd, {y:M8.power, y0:2017, k:3, unit:'₹ thousand', at:2020},
      'Averaging out one-off spikes gives the plant manager a fair baseline for judging whether new solar panels really cut the bill.'),
  ],
  xls:() => [
    XE8('l1', 'Ex 11: CPI, a and b (book slip)'), XE8('l2', 'Ex 11: CPI trend values (book slip)'), XE8('l3', 'Ex 11: estimate for 2021'), XE8('l4', 'Q12: welfare trend values (key slip)'), XE8('l6', 'Q12: estimate for 2006'),
    XE8('l10', 'From the sums: a and b', {v:'line', a:50, b:3, A:0, y0:-3, y1:3, xIsX:1, sums:{n:7, sY:350, sXY:84, sXX:28}}), XE8('l11', 'Sweet shop: ΣX and ΣX²', {v:'xcode', y0:2019, n:7}), XE8('l13', 'Sweet shop: estimate for 2027'),
    XE8('l14', 'When does the trend reach ₹70 lakh?', {v:'line', a:50.43, b:2.857, A:2022, y0:2019, y1:2029, goal:70}),
    XE8('e1', 'Ex 12: sales trend values (book rounds)'), XE8('e3', 'Ex 12: estimate for 2002 (book rounds)'), XE8('e6', 'Q13: trend for 1998 (key rounds)'), XE8('e7', 'Profits: estimate for 2026'),
    XE8('e9', 'Half-year line: 2023 and the yearly rise', {v:'line', a:50, b:3, A:2019.5, h:0.5, y0:2016, y1:2023, est:[2023]}), XE8('e10', 'Half-year codes for 1990 and 1997', {v:'xcode', y0:1990, n:6, extra:[1997]}),
    XE8('e12', 'Q13: slope per year from half-years', {v:'line', a:234.17, b:1.643, A:1994.5, h:0.5, y0:1992, y1:1998, est:[1998]}),
    XT8('D2C brand: orders for 2027', 'Commerce', `Online orders (thousand) of a direct-to-consumer brand, ${q8(2019, M8.d2c)}. Fit a least-squares trend and estimate the orders for 2027.`, T.ls, {y:M8.d2c, y0:2019, ask:'est', est:2027, unit:'thousand'},
      'A forecast of about 53 thousand orders for 2027 tells the brand how much warehouse space and how many delivery partners to book in advance.'),
    XT8('Hotel chain: revenue for 2027', 'Commerce', `Revenue (₹ crore) of a hotel chain, ${q8(2020, M8.hotel)}. Fit a straight-line trend by least squares and estimate the revenue for 2027.`, T.ls, {y:M8.hotel, y0:2020, ask:'est', est:2027, unit:'₹ crore'},
      'Lenders ask for projected revenue before funding a new hotel; the trend line gives an objective first estimate (≈ ₹98.42 crore for 2027). Note that n = 6 is even, so 2027 is X = 9 half-years.'),
    XT8('Insurer: premium-income trend', 'Commerce', `Premium income (₹ crore) of an insurer, ${q8(2018, M8.ins)}. Fit Y<sub>t</sub> = a + bX by least squares: give a and b.`, T.ls, {y:M8.ins, y0:2018, ask:'ab'},
      'b = 10.7 means premium income grows by about ₹10.7 crore a year — the figure the insurer uses when it sets next year\'s growth target.'),
    XT8('Garment exports: trend values', 'Commerce', `Exports (₹ crore) of a garment unit, ${q8(2016, M8.garm)}. By least squares, tabulate the trend values.`, T.ls, {y:M8.garm, y0:2016, ask:'tv'},
      'Comparing each year\'s exports with its trend value shows which years were genuinely good or bad once the steady growth is taken out.'),
  ],
  xcv:() => [
    XE8('c11', 'Forecast next year: which method?', CM8('shop', 3, 2026)), XE8('l5', 'Q12: a and b (and the 3-year MA)', CM8('q12', 3, 2006)), XE8('e2', 'Ex 12: a and b (and the 3-year MA)', CM8('ex12', 3, 2002)),
    XE8('e13', 'Ex 10 by least squares: a and b', CM8('ex10', 4, 1990)), XE8('l7', 'Q12 without moving the origin', SS8('q12')), XE8('l8', 'Shift the origin to 2001', {v:'line', a:275, b:81.5, A:2003, y0:2001, y1:2005, A2:2001}),
    XT8('Q12: MA and least squares for 2003', 'Exam', `Welfare expenses (₹ lakh), ${dsQ(DS.q12)}. Find (i) the 3-year moving average for 2003 and (ii) the least-squares trend value for 2003.`, T.custom,
      {given:[], find:'two trend values', ans:NaN, ansText:'235, 275', steps:['3-year MA for 2003 = (185 + 220 + 300)/3 = 705/3 = 235', 'Least squares with origin 2003: a = ΣY/n = 1375/5 = 275; at the origin X = 0, so the trend for 2003 is a itself', 'The moving average follows the nearby years; the line uses all five years (and the big 2005 value pulls it up)', 'Answer: <b>235 and 275</b>']}, null, CM8('q12', 3, 2006)),
    XT8('Sweet shop: how many trend values?', 'Exam', `Sweet-shop sales, ${dsQ(DS.shop)} (7 years). How many trend values does (i) a 3-year moving average give, (ii) the least-squares line give?`, T.custom,
      {given:[], find:'two counts', ans:NaN, ansText:'5, 7', steps:['3-year MA: one year is lost at each end ⇒ 7 − 2 = 5 values (2020–2024)', 'Least squares: the line gives a value for every year ⇒ 7 (and for any future year too)', 'Answer: <b>5 and 7</b>']}, null, CM8('shop', 3, 2026)),
    XO8('Sum of the deviations', 'Exam', 'For the least-squares trend line, Σ(Y − Y<sub>t</sub>) is', ['always 0', 'always positive', 'the least possible, but not 0', 'equal to ΣY'], 0,
      ['The first normal equation ΣY = na + bΣX says ΣY = ΣY<sub>t</sub>', 'So the deviations cancel: Σ(Y − Y<sub>t</sub>) = 0; it is Σ(Y − Y<sub>t</sub>)² that is made least'], SS8('shop')),
    XO8('Why can\'t a moving average forecast?', 'Exam', 'A moving average cannot be used to forecast because', ['it gives no equation that can be extended to future years', 'it is too hard to compute', 'it always rises', 'it uses squared deviations'], 0,
      ['A moving average is a list of smoothed values, one for each year it can be centred on', 'There is no formula in time to extend, and the last years have no value at all'], CM8('ex9', 3, 2016)),
    XT8('Q12: a guessed line vs least squares', 'Exam', `Welfare expenses (₹ lakh), ${dsQ(DS.q12)}, origin 2003 (X = −2 … 2). Find Σ(Y − Y<sub>t</sub>)² for the guessed line Y<sub>t</sub> = 280 + 80X and for the least-squares line Y<sub>t</sub> = 275 + 81.5X.`, T.custom,
      {given:[], find:'two totals', ans:NaN, ansText:'13925, 13777.5', steps:['Guess: Y<sub>t</sub> = 120, 200, 280, 360, 440; deviations 40, −15, −60, −60, 70; squares 1600 + 225 + 3600 + 3600 + 4900 = 13925', 'Least squares: Y<sub>t</sub> = 112, 193.5, 275, 356.5, 438; deviations 48, −8.5, −55, −56.5, 72; squares 2304 + 72.25 + 3025 + 3192.25 + 5184 = 13777.5', 'The least-squares line has the smaller total, as it must: no straight line can beat it', 'Answer: <b>13925 and 13777.5</b>']}, null, SS8('q12', 280, 80)),
    XO8('Next year\'s sales target', 'Commerce', 'A retail chain needs next year\'s sales target from its sales of the last 7 years. Which method should its analyst use?', ['least squares: fit Y<sub>t</sub> = a + bX and put in next year\'s X', 'a 3-year moving average', 'a 5-year moving average', 'the average of the first two years'], 0,
      ['A target for next year needs a value beyond the data', 'Moving averages stop before the last year and have no equation; least squares gives Y<sub>t</sub> = a + bX for any year'], CM8('shop', 3, 2026),
      'Budgets, sales targets and stock orders all need a number for a year not yet seen; only a fitted trend line can give it.'),
    XT8('FMCG sales with a 4-year cycle', 'Commerce', `An FMCG company's sales (₹ crore), ${q8(2016, M8.fmcg)}, move in a 4-year cycle. Fit a least-squares line and estimate the sales for 2026.`, T.ls, {y:M8.fmcg, y0:2016, ask:'est', est:2026, unit:'₹ crore'},
      'The centred moving average shows the smooth rise without the cycle, but only the least-squares line reaches 2026 (≈ ₹410.53 crore) — the figure the budget needs.', {v:'cmp', y:M8.fmcg, y0:2016, k:4, est:2026}),
    XT8('Store manager\'s line vs least squares', 'Commerce', `Sweet-shop sales (₹ lakh), ${dsQ(DS.shop)}. The manager draws the line Y<sub>t</sub> = 50 + 3X by eye (origin 2022). Find Σ(Y − Y<sub>t</sub>)² for his line and for the least-squares line (a = 353/7, b = 80/28).`, T.custom,
      {given:[], find:'two totals', ans:NaN, ansText:'19, 17.14', steps:['Manager: Y<sub>t</sub> = 41, 44, 47, 50, 53, 56, 59; deviations 1, 2, −2, 1, 2, −2, 1; squares add to 19', 'Least squares: a = 353/7 = 50.4286, b = 80/28 = 2.8571; Σ(Y − Y<sub>t</sub>)² = ΣY² − aΣY − bΣXY = 18047 − 17801.29 − 228.57 = 17.14', 'The eye-drawn line is close, but the least-squares line is the best possible', 'Answer: <b>19 and 17.14</b>']},
      'An eye-drawn line depends on who draws it; the least-squares line is the one every analyst gets from the same data, so targets based on it are not argued over.', SS8('shop', 50, 3)),
  ],
  xix:() => [
    XE8('r1', 'Ex 1: crude-oil price relatives'), XE8('r2', 'Ex 2: newspaper and TV indices', {v:'idx', m:'arel', noAvg:1, it:[I('Newspaper', 1.3, 2.9), I('Television', 1.8, 3)], cols:['1990', '2000'], note:'Each mode has its own index; they are not averaged.'}),
    XE8('r3', 'Q3: price relatives, base 1995'), XE8('r4', 'Q7: price index from value and volume (years slip)', {v:'idx', m:'arel', noAvg:1, it:[I('1995', 101, 105), I('1996', 113, 108), I('1997', 106, 124)], cols:['volume', 'value'], relLab:'value ÷ volume × 100', note:'Value = price × quantity, so the price index = value index ÷ volume index × 100.'}),
    XE8('x1', 'Ex 3: simple aggregative index'), XE8('x2', 'Ex 4: average of relatives'), XE8('x3', 'Ex 5: weighted aggregative index'), XE8('x4', 'Ex 6(i): Laspeyres (energy)'), XE8('x5', 'Ex 6(ii): Paasche (energy)'),
    XE8('x7', 'Ex 8: Fisher\'s index (book slip)'), XE8('x8', 'Ex 8: time-reversal test', {v:'idx', it:IX.ex8.it, m:'fis', tr:1}), XE8('x10', 'Q2: Laspeyres, Paasche, Fisher'), XE8('x15', 'Q9: which formulas pass time reversal?', {v:'idx', it:IX.q9.it, m:'fis', tr:1}),
    XE8('t5', '6.10 Q5: base-period weights (key slip)', {v:'idx', it:IX.ex8.it, m:'las'}),
    XO8('Between Laspeyres and Paasche', 'Exam', 'Which price index always lies between the Laspeyres and the Paasche index of the same data?', ['Fisher\'s index', 'the simple aggregative index', 'the average of price relatives', 'a quantity index'], 0,
      ['Fisher = √(Laspeyres × Paasche), the geometric mean of the two', 'A mean of two numbers always lies between them'], {v:'idx', it:IX.q2.it, m:'fis'}),
    XT8('Q2 data: Marshall–Edgeworth', 'Exam', 'Prices 2008, 2010 and quantities 2008, 2010: P 2, 4, 8, 5; Q 5, 6, 12, 10; R 4, 5, 15, 12; S 2, 4, 18, 20. Find the Marshall–Edgeworth price index.', T.idx, {it:IX.q2.it, m:'me', yr:IX.q2.yr}),
    XT8('Kirana basket: Laspeyres', 'Commerce', 'A kirana store\'s monthly basket (base-year quantity; price ₹ 2024 → 2025): rice 25 kg, 48 → 56; dal 8 kg, 110 → 132; oil 5 L, 150 → 165; sugar 6 kg, 42 → 46. Find the Laspeyres price index for 2025.', T.idx, {it:KIRANA, m:'las', yr:['2024', '2025']},
      'An index of about 115 means the same basket costs about 15% more; the store revises its price list and checks that its margins have kept up.'),
    XT8('Restaurant inputs: L, P and Fisher', 'Commerce', 'A restaurant\'s inputs (price ₹ 2024, 2025; quantity 2024, 2025): vegetables (kg) 40, 48; 60, 55 · paneer (kg) 320, 360; 12, 15 · gas cylinder 1100, 1050; 4, 4 · milk (L) 54, 58; 90, 100. Find the Laspeyres, Paasche and Fisher price indices.', T.idx, {it:RESTO, m:['las', 'paa', 'fis'], yr:['2024', '2025']},
      'The rise in input cost the owner should pass on lies near Fisher\'s index, which balances last year\'s and this year\'s buying pattern.'),
    XT8('Gas-cylinder price relatives', 'Commerce', 'The price (₹) of a commercial gas cylinder in a case study: 2019 — 600, 2021 — 750, 2023 — 900, 2025 — 840. Find the price relatives with 2019 as base.', T.rel, {p:[600, 750, 900, 840], lab:['2019', '2021', '2023', '2025']},
      'Relatives of 125, 150 and 140 show at a glance how much fuel cost has risen since 2019 — the figure a caterer quotes when renegotiating contracts.'),
  ],
};
const GEN8 = {xcp:['comp'], xma:['ma', 'cma'], xls:['lso', 'lse'], xcv:['lso', 'lse', 'cma'], xix:['rel', 'idx', 'idq']};
function x8Gen(id){ const g = GEN[pick(GEN8[id])](), r = g.tpl(g.p), plain = g.q.replace(/<[a-zA-Z\/][^>]*>/g, '');
  const sc = id === 'xcv' && g.p.y ? {v:'cmp', y:g.p.y, y0:g.p.y0, k:g.tpl.name === 'maEven' ? 4 : 3, est:g.p.ask === 'est' ? g.p.est : null} : x8sc(g.tpl, g.p);
  return {t:plain.length > 56 ? plain.slice(0, 54) + '…' : plain, tag:'New', q:g.q, steps:r.steps, sc, tp:g.tpl.name, p:g.p}; }
const BIZ8 = {
  xcp:[['Planning for the season', 'Seasonal peaks (summer for coolers, Diwali for sweets, June for school bags) come back every year, so shops plan stock, staff and cash for them in advance instead of treating them as growth.'],
    ['Riding the business cycle', 'Cement, steel and housing move in waves of several years. Firms expand capacity in the upswing and keep costs flexible for the slump.'],
    ['Shock or trend?', 'A strike, flood or fire is irregular: it is explained and insured, not projected. Only the secular trend is extended into next year\'s plan.']],
  xma:[['Smoothing noisy sales', 'Monthly or yearly sales jump about; a moving average shows the underlying direction, so one good or bad year does not drive a big decision.'],
    ['Seeing through the season', 'A centred 4-quarter (or 12-month) moving average contains every season once, so it removes the seasonal pattern and shows true growth.'],
    ['Market watchers', 'Traders and analysts watch moving averages of share prices and of sales volumes to see whether the general direction has turned.']],
  xls:[['Sales forecasts and budgets', 'Y<sub>t</sub> = a + bX turns past sales into next year\'s estimate — the starting point of the sales budget, the purchase plan and the cash budget.'],
    ['Capacity planning', 'Warehouses, delivery fleets and hotel rooms take time to build; the trend line tells a firm how much capacity it will need two or three years ahead.'],
    ['Reading b', 'b is the growth per period (per year, or per half-year when n is even — then the yearly growth is 2b). Managers quote it as "we grow by about ₹b crore a year".']],
  xcv:[['Pick the method for the job', 'To see the direction and remove a known cycle: a moving average with period = cycle. To forecast or to get a value for every year: least squares.'],
    ['An objective line', 'Two analysts drawing by eye get two lines; least squares gives everyone the same line from the same data, so targets based on it are not argued over.'],
    ['Why squares?', 'Plain deviations always cancel to 0, so they cannot judge a line. Squared deviations are all positive; the line with the smallest total fits best.']],
  xix:[['Inflation and pay', 'Dearness allowance and many wage agreements are linked to the Consumer Price Index: when the index rises, pay is revised so that purchasing power is kept.'],
    ['Cost of a business basket', 'A restaurant or a kirana store can build its own Laspeyres index of input costs to decide how much to raise its own prices.'],
    ['Real growth', 'Sales up 12% while prices are up 8% is real growth of only about 4%. Dividing sales by a price index (deflating) shows the true change in volume.']],
};
const x8Panel = (id, title, lab) => `<section class="panel"><h2>${title}</h2>
  <p class="lede">Pick a worked example: it loads into the picture. Press ▶ Play (or drag the slider) to watch the working build up, then reveal the solution one step at a time.</p>
  ${player(id, lab)}<div class="scene" style="margin-top:10px"><div id="${id}G"></div><div id="${id}R"></div></div>
  <h3 style="margin-top:16px">Worked examples</h3>
  ${xbox(id, {items:X8I[id], gen:() => x8Gen(id), load:it => playLoop(id, x8Secs(it.sc), t => x8Scene(id, it.sc, t), 1), label:'Examples', preGen:3})}</section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${BIZ8[id].map(c => bizCard(c[0], c[1])).join('')}</div></section>`;
[['comp', 'xcp', 'Watch it: what kind of movement is it?', 'spotting the component'], ['ma', 'xma', 'Watch it: the moving window', 'sliding the window'], ['ls', 'xls', 'Watch it: fitting the least-squares line', 'code X, fill the table, draw the line'],
 ['compare', 'xcv', 'Watch it: two trends, one data set', 'moving average vs least squares'], ['extra', 'xix', `Watch it: pricing a basket ${NOT}`, 'base prices vs current prices']].forEach(([tab, id, title, lab]) => { const r0 = RD[tab]; RD[tab] = () => r0() + x8Panel(id, title, lab); });

LAB.examples = EX;
