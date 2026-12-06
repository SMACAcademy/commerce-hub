/* ================= Class XII · Chapter 7 · Inferential Statistics ================= */
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {dirx:1, two:1};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sum = a => a.reduce((s, x) => s + x, 0), mean = a => sum(a) / a.length;
const ssq = a => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0); };
const sdS = a => Math.sqrt(ssq(a) / (a.length - 1));            // sample SD (divide by n − 1)
const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const p2 = n => String(n).padStart(2, '0');
const OPTS = a => '<br>' + a.map((o, i) => `(${'abcd'[i]}) ${o}`).join('<br>');
const AR4 = OPTS(['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true']);
const SLIP = s => `<span class="badge warn">Book slip</span> ${s}`;

/* ---------- the t-table (critical values; same rows and columns as the book's table, recomputed) ---------- */
const TROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 36, 38, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100, 200, 300, 400, 500, 750, 1000, 2000];
const TT = {1:[63.657, 31.821, 12.706, 6.314, 3.078], 2:[9.925, 6.965, 4.303, 2.920, 1.886], 3:[5.841, 4.541, 3.182, 2.353, 1.638], 4:[4.604, 3.747, 2.776, 2.132, 1.533], 5:[4.032, 3.365, 2.571, 2.015, 1.476], 6:[3.707, 3.143, 2.447, 1.943, 1.440], 7:[3.499, 2.998, 2.365, 1.895, 1.415], 8:[3.355, 2.896, 2.306, 1.860, 1.397], 9:[3.250, 2.821, 2.262, 1.833, 1.383], 10:[3.169, 2.764, 2.228, 1.812, 1.372], 11:[3.106, 2.718, 2.201, 1.796, 1.363], 12:[3.055, 2.681, 2.179, 1.782, 1.356], 13:[3.012, 2.650, 2.160, 1.771, 1.350], 14:[2.977, 2.624, 2.145, 1.761, 1.345], 15:[2.947, 2.602, 2.131, 1.753, 1.341], 16:[2.921, 2.583, 2.120, 1.746, 1.337], 17:[2.898, 2.567, 2.110, 1.740, 1.333], 18:[2.878, 2.552, 2.101, 1.734, 1.330], 19:[2.861, 2.539, 2.093, 1.729, 1.328], 20:[2.845, 2.528, 2.086, 1.725, 1.325], 21:[2.831, 2.518, 2.080, 1.721, 1.323], 22:[2.819, 2.508, 2.074, 1.717, 1.321], 23:[2.807, 2.500, 2.069, 1.714, 1.319], 24:[2.797, 2.492, 2.064, 1.711, 1.318], 25:[2.787, 2.485, 2.060, 1.708, 1.316], 26:[2.779, 2.479, 2.056, 1.706, 1.315], 27:[2.771, 2.473, 2.052, 1.703, 1.314], 28:[2.763, 2.467, 2.048, 1.701, 1.313], 29:[2.756, 2.462, 2.045, 1.699, 1.311], 30:[2.750, 2.457, 2.042, 1.697, 1.310], 31:[2.744, 2.453, 2.040, 1.696, 1.309], 32:[2.738, 2.449, 2.037, 1.694, 1.309], 34:[2.728, 2.441, 2.032, 1.691, 1.307], 36:[2.719, 2.434, 2.028, 1.688, 1.306], 38:[2.712, 2.429, 2.024, 1.686, 1.304], 40:[2.704, 2.423, 2.021, 1.684, 1.303], 45:[2.690, 2.412, 2.014, 1.679, 1.301], 50:[2.678, 2.403, 2.009, 1.676, 1.299], 55:[2.668, 2.396, 2.004, 1.673, 1.297], 60:[2.660, 2.390, 2.000, 1.671, 1.296], 65:[2.654, 2.385, 1.997, 1.669, 1.295], 70:[2.648, 2.381, 1.994, 1.667, 1.294], 75:[2.643, 2.377, 1.992, 1.665, 1.293], 80:[2.639, 2.374, 1.990, 1.664, 1.292], 90:[2.632, 2.368, 1.987, 1.662, 1.291], 100:[2.626, 2.364, 1.984, 1.660, 1.290], 200:[2.601, 2.345, 1.972, 1.653, 1.286], 300:[2.592, 2.339, 1.968, 1.650, 1.284], 400:[2.588, 2.336, 1.966, 1.649, 1.284], 500:[2.586, 2.334, 1.965, 1.648, 1.283], 750:[2.582, 2.331, 1.963, 1.647, 1.283], 1000:[2.581, 2.330, 1.962, 1.646, 1.282], 2000:[2.578, 2.328, 1.961, 1.646, 1.282], inf:[2.576, 2.326, 1.960, 1.645, 1.282]};
const ONE = [0.005, 0.01, 0.025, 0.05, 0.10], TWO = [0.01, 0.02, 0.05, 0.10, 0.20];
function tRow(df){ let r = TROWS[0]; for (const x of TROWS) if (x <= df) r = x; return r; }        // df not listed → nearest smaller row
function tcrit(df, a, tails = 2){ return TT[tRow(df)][(tails === 2 ? TWO : ONE).indexOf(a)]; }
function tTest(xb, mu, S, n, a = 0.05){ const se = S / Math.sqrt(n), t = (xb - mu) / se, df = n - 1; const c = tcrit(df, a, 2); return {se, t, df, row:tRow(df), c, rej:Math.abs(t) > c}; }
function lgam(x){ const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgam(1 - x);
  x -= 1; let a = c[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); }
const tpdf = (t, v) => Math.exp(lgam((v + 1) / 2) - lgam(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + t * t / v));
const npdf = (x, m = 0, s = 1) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const t2s = t => fix(t, 2);

/* ---------- answer checkers ---------- */
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.006) + 1e-12;
function nums(v){ const s = String(v).replace(/−/g, '-').replace(/₹/g, ' ').replace(/\b(and|to|hours?|inches|kg|ml|g|months?)\b/gi, ' ');
  const tok = s.split(/[;\s]+/).map(x => x.replace(/^[,(]+|[,)]+$/g, '').replace(/%$/, '')).filter(x => x && /\d/.test(x)).map(x => parseAns(x.replace(/,/g, '')));
  const raw = (s.match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns);
  return [tok, raw]; }
const chkNums = list => v => { if (!String(v).trim()) return 'blank'; const [a, b] = nums(v); const ok = u => u.length === list.length && list.every((t, i) => isFinite(u[i]) && near(u[i], t)); return ok(a) || ok(b) ? 'ok' : 'no'; };
// a list of members in any order: "2, 5, 8, 11" or "{05, 23, 47}"
const chkNumSet = list => v => { if (!String(v).trim()) return 'blank'; const u = (String(v).match(/\d+/g) || []).map(Number).sort((a, b) => a - b), w = list.slice().sort((a, b) => a - b);
  return u.length === w.length && w.every((x, i) => u[i] === x) ? 'ok' : 'no'; };
const optList = v => String(v).toLowerCase().replace(/option|and|statements?/g, ' ').split(/[\s,;&()\/]+/).filter(x => /^([a-d]|i{1,3}|iv)$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))].sort(), w = [].concat(want).sort(); return u.length === w.length && w.every((x, i) => u[i] === x) ? 'ok' : 'no'; };
// t to 2 decimals: within 0.011 of the exact t (or of the book's value t2, made with a rounded S)
const num1 = v => { const m = String(v).replace(/−/g, '-').replace(/,/g, '').match(/-?\d*\.?\d+/); return m ? +m[0] : NaN; };
const chkT = (t, t2) => v => { if (!String(v).trim()) return 'blank'; const u = num1(v); if (!isFinite(u)) return 'no'; return Math.abs(u - t) <= 0.011 || (t2 != null && Math.abs(u - t2) <= 0.011) ? 'ok' : 'no'; };
// two-tailed critical values: "±2.776", "+-2.776", "2.776 and -2.776" (a single positive value is not enough)
const chkPM = c => v => { const s = String(v).replace(/−/g, '-').replace(/\+\s*\/\s*-|\+-|-\+/g, '±'); if (!s.trim()) return 'blank';
  const pm = s.includes('±'), ns = (s.replace(/±/g, ' ').match(/-?\d*\.?\d+/g) || []).map(Number); if (!ns.length || !ns.every(x => Math.abs(Math.abs(x) - c) <= 0.0015)) return 'no';
  return pm || (ns.some(x => x < 0) && ns.some(x => x > 0)) ? 'ok' : 'no'; };
// decisions: "reject", "H0 rejected", "reject H0" ⇔ "do not reject", "not rejected", "fail to reject", "accept", "retain"
function isRej(v){ const s = String(v).toLowerCase().replace(/[₀]/g, '0').replace(/[₁]/g, '1').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); if (!s) return null;
  if (/\baccept\w*\b.*\b(h1|alternat\w*)\b|\b(h1|alternat\w*)\b.*\baccept/.test(s) && !/\bnot\b/.test(s)) return true;
  if (/reject/.test(s)) return !/\b(not|don t|dont|fail\w*|cannot|can t|never)\b/.test(s);
  if (/\b(accept\w*|retain\w*|keep)\b/.test(s)) return false; return null; }
const chkDec = rej => v => { if (!String(v).trim()) return 'blank'; const r = isRej(v); return r === null ? 'no' : r === rej ? 'ok' : 'no'; };
const chkDecs = list => v => { if (!String(v).trim()) return 'blank'; const parts = String(v).split(/[,;\/|]|\band\b|\bbut\b/i).filter(x => x.trim());
  return parts.length === list.length && parts.every((p, i) => isRej(p) === list[i]) ? 'ok' : 'no'; };
// biased / unbiased (also "representative" / "unrepresentative")
const chkBias = biased => v => { let s = String(v).toLowerCase().trim(); if (!s) return 'blank'; s = s.replace(/un-?\s?representative|non-?\s?representative/g, ' biased ').replace(/\brepresentative/g, ' unbiased ');
  const un = /un-?\s?biased|not biased|no bias/.test(s), bi = /\bbias(ed)?\b/.test(s.replace(/un-?\s?biased|not biased|no bias/g, ' ')); if (un === bi) return 'no'; return bi === biased ? 'ok' : 'no'; };
// ordered words: "parameter, statistic" (also P, S) · "census, sample"
const TERMS = [[/^param/, 'parameter'], [/^stat/, 'statistic'], [/^p$/, 'parameter'], [/^s$/, 'statistic'], [/^census/, 'census'], [/^(sample|survey)/, 'sample']];
const chkTerms = list => v => { if (!String(v).trim()) return 'blank'; const u = String(v).toLowerCase().replace(/sample\s+survey/g, 'sample').split(/[\s,;()]+|\band\b/).map(w => { const m = TERMS.find(([r]) => r.test(w)); return m ? m[1] : null; }).filter(Boolean);
  return u.length === list.length && list.every((x, i) => u[i] === x) ? 'ok' : 'no'; };

/* ---------- a bank of sampling plans (for the bias trainer and generator) ---------- */
const BIAS = [
 ['Thirty names are drawn by lottery from the full list of 600 students.', false, 'simple random sampling: every student has the same chance'],
 ['The first 25 shoppers entering a mall at 11 a.m. on a weekday are asked about their income.', true, 'convenience sampling: office-goers and people who never visit the mall have no chance'],
 ['Every 8th house on the voters\' list is visited, after a random start between 1 and 8.', false, 'systematic random sampling: the random start gives every house the same chance'],
 ['A website poll lets anyone who wishes click to vote on a new law.', true, 'voluntary response: only people with strong views take part'],
 ['Numbers from a landline telephone directory are phoned to study internet use at home.', true, 'undercoverage: homes with no landline or an unlisted number can never be chosen'],
 ['15 bulbs are picked from the day\'s output using random numbers.', false, 'simple random sampling from the whole output'],
 ['A teacher asks only the front-bench students how much homework the class gets.', true, 'convenience: the other students have no chance'],
 ['Students are asked: "Don\'t you agree that the canteen is far too costly?"', true, 'response bias: the leading question pushes the answer'],
 ['80 workers are numbered and 10 numbers are drawn from a hat.', false, 'simple random sampling (lottery method)'],
 ['Only students whose roll numbers end in 5 are chosen for a survey.', true, 'the other students have no chance at all — not simple random sampling'],
 ['Every 10th patient leaving a clinic (start chosen at random from 1–10) is asked about waiting time.', false, 'systematic random sampling'],
 ['A city\'s exercise habits are studied by surveying gym members.', true, 'undercoverage: people who do not go to a gym are left out'],
 ['50 households are chosen at random from the municipal list of all households.', false, 'simple random sampling from a complete list'],
];

/* ---------- templates ---------- */
const T = {
  custom(o){ return o; },
  comb({N, n}){ const c = comb(N, n); const pairs = N <= 6 && n === 2 ? (() => { const L = 'ABCDEF'.slice(0, N).split(''), o = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) o.push(L[i] + L[j]); return o; })() : null;
    return {given:[`population size N = ${N}`, `sample size n = ${n}`], find:'number of possible simple random samples', ans:c, ansText:c.toLocaleString('en-IN'),
      steps:[`In simple random sampling every one of the <sup>N</sup>C<sub>n</sub> possible samples is equally likely`, `<sup>${N}</sup>C<sub>${n}</sub> = ${N}! ÷ (${n}! × ${N - n}!)`, pairs ? `List: ${pairs.join(', ')} — each with chance 1/${c}` : `= ${c.toLocaleString('en-IN')}`, `Answer: <b>${c.toLocaleString('en-IN')}</b>`]}; },
  chance({N, n, one, note}){ const v = one ? 1 / N : n / N;
    return {given:[`N = ${N}`, `n = ${n}`], find:one ? 'chance on one draw' : 'chance a given member is in the sample', ans:v, ansText:fr(v) + ` = ${fmt(v, 4)}`,
      steps:one ? [`On a single draw each of the ${N} members is equally likely`, `P = 1/${N}`, `Answer: <b>1/${N} = ${fmt(v, 4)}</b>`]
        : [`A member is in the sample if it is one of the ${n} chosen out of ${N}`, `Samples containing that member: <sup>${N - 1}</sup>C<sub>${n - 1}</sub>; all samples: <sup>${N}</sup>C<sub>${n}</sub>; the ratio is n/N`, `P = ${n}/${N} = ${fr(v)}`].concat(note ? [SLIP('the book says "the probability of every selection is 1/50" — that is the chance on ONE draw; the chance of being among the 10 chosen is 10/50 = 1/5.')] : [], [`Answer: <b>${fr(v)} = ${fmt(v, 4)}</b>`])}; },
  sys({N, n, r}){ const k = N / n, xs = Array.from({length:n}, (_, i) => r + k * i);
    return {given:[`N = ${N} listed in order`, `n = ${n}`, `random start ${r}`], find:'the systematic sample', ph:'e.g. 2, 5, 8, 11', ans:NaN, check:chkNumSet(xs), ansText:xs.join(', '),
      steps:[`Sampling interval k = N/n = ${N}/${n} = ${k}`, `The random start ${r} lies between 1 and k = ${k} ✓`, `Keep adding k: ${r}, ${r} + ${k} = ${r + k}, ${r + 2 * k}, … up to the ${n}th member ${r} + ${k} × ${n - 1} = ${xs[n - 1]}`, `Answer: <b>${xs.join(', ')}</b>`]}; },
  rnt({N, n, seq}){ const ch = [], log = []; for (const x of seq){ if (ch.length >= n) break; if (x < 1 || x > N) log.push(`${p2(x)} ✗ (${x ? 'above ' + N : '00 not used'})`); else if (ch.includes(x)) log.push(`${p2(x)} ✗ (repeat)`); else { ch.push(x); log.push(`${p2(x)} ✓`); } }
    return {given:[`members numbered 01 to ${N}`, `n = ${n}`, `random numbers: ${seq.map(p2).join(' ')}`], find:'the simple random sample', ph:'e.g. 23, 5, 61', ans:NaN, check:chkNumSet(ch), ansText:ch.map(p2).join(', '),
      steps:[`Keep the numbers from 01 to ${N}; skip numbers out of range and repeats; stop when ${n} are chosen`, log.join(', '), `${n} members chosen`, `Answer: <b>${ch.map(p2).join(', ')}</b>`]}; },
  bias(p){ const [txt, b, why] = p.i != null ? BIAS[p.i] : [p.txt || '', p.b, p.why];
    return {given:[txt || 'the sampling plan in the question'], find:'biased or unbiased?', ph:'biased / unbiased', ans:NaN, check:chkBias(b), ansText:b ? 'Biased' : 'Unbiased',
      steps:[`Ask: does EVERY member of the population have an equal chance of being chosen?`, b ? `No — ${why}` : `Yes — ${why}`, b ? 'A method that systematically favours some outcomes is biased; the sample is unrepresentative' : 'Probability sampling (simple random, systematic random) is unbiased', `Answer: <b>${b ? 'Biased' : 'Unbiased'}</b>`]}; },
  serr({pop, smp}){ const mu = mean(pop), xb = mean(smp), e = xb - mu;
    return {given:[`population: ${pop.join(', ')}`, `sample: ${smp.join(', ')}`], find:'sampling error x̄ − μ', ans:e, ansText:fr(e),
      steps:[`μ = ΣX/N = ${sum(pop)}/${pop.length} = ${fr(mu)}`, `x̄ = Σx/n = ${sum(smp)}/${smp.length} = ${fr(xb)}`, `Sampling error = x̄ − μ = ${fr(xb)} − ${fr(mu)} = ${fr(e)} (${e > 0 ? 'the sample over-estimates' : e < 0 ? 'the sample under-estimates' : 'no error this time'})`, `Answer: <b>${fr(e)}</b>${Number.isInteger(e * 1000) ? '' : ` ≈ ${fmt(e, 3)}`}`]}; },
  se({sigma, n}){ const v = sigma / Math.sqrt(n);
    return {given:[`σ = ${sigma}`, `n = ${n}`], find:'standard error of the mean', ans:v, ansText:fmt(v, 4),
      steps:[`Standard error σ<sub>M</sub> = σ/√n — the SD of the sampling distribution of x̄`, `√${n} = ${fmt(Math.sqrt(n), 4)}`, `σ/√n = ${sigma}/${fmt(Math.sqrt(n), 4)} = ${fmt(v, 4)}`, `Answer: <b>${fmt(v, 4)}</b>`]}; },
  seN({sigma, e}){ const n = (sigma / e) ** 2;
    return {given:[`σ = ${sigma}`, `wanted standard error ${e}`], find:'sample size n', ans:n, ansText:fmt(n, 2),
      steps:[`σ/√n = ${e} ⇒ √n = σ/${e} = ${sigma}/${e} = ${fmt(sigma / e, 4)}`, `n = (${fmt(sigma / e, 4)})² = ${fmt(n, 2)}`, `Answer: <b>n = ${fmt(n, 2)}</b>`]}; },
  ci({est, m, lvl = 95, u = ''}){ const lo = est - m, hi = est + m;
    return {given:[`estimate (statistic) ${est}${u}`, `margin of error ${m}${u}`, `confidence level ${lvl}%`], find:'the confidence interval', ph:'lower, upper', ans:NaN, check:chkNums([lo, hi]), ansText:`${fmt(lo, 4)}${u} to ${fmt(hi, 4)}${u}`,
      steps:[`CI = statistic ± margin of error`, `Lower = ${est} − ${m} = ${fmt(lo, 4)}; upper = ${est} + ${m} = ${fmt(hi, 4)}`, `Meaning: we are ${lvl}% confident the population value lies between ${fmt(lo, 4)}${u} and ${fmt(hi, 4)}${u} (about ${lvl} of every 100 intervals made this way contain it)`, `Answer: <b>${fmt(lo, 4)}${u} to ${fmt(hi, 4)}${u}</b>`]}; },
  ciBack({lo, hi, lvl = 95, u = ''}){ const est = (lo + hi) / 2, m = (hi - lo) / 2;
    return {given:[`${lvl}% CI: ${lo}${u} to ${hi}${u}`], find:'the point estimate and the margin of error', ph:'estimate, margin', ans:NaN, check:chkNums([est, m]), ansText:`${fmt(est, 4)}, ${fmt(m, 4)}`,
      steps:[`The interval is centred on the estimate: estimate = (lower + upper)/2 = (${lo} + ${hi})/2 = ${fmt(est, 4)}`, `Margin of error = (upper − lower)/2 = (${hi} − ${lo})/2 = ${fmt(m, 4)}`, `So the CI is ${fmt(est, 4)} ± ${fmt(m, 4)}: we are ${lvl}% confident μ lies between ${lo}${u} and ${hi}${u}`, `Answer: <b>estimate ${fmt(est, 4)}, margin ${fmt(m, 4)}</b>`]}; },
  df({n, what = 'observations'}){ return {given:[`n = ${n} ${what}`], find:'degrees of freedom', ans:n - 1, ansText:String(n - 1),
      steps:[`For the one-sample t-test df = n − 1: once x̄ is fixed, only n − 1 values are free to vary`, `df = ${n} − 1`, `Answer: <b>${n - 1}</b>`]}; },
  dfLast({xs, m}){ const n = xs.length + 1, last = n * m - sum(xs);
    return {given:[`${n} numbers with mean ${m}`, `${xs.length} of them: ${xs.join(', ')}`], find:'the last number', ans:last, ansText:fmt(last, 4),
      steps:[`Mean ${m} with ${n} numbers ⇒ total = ${n} × ${m} = ${n * m}`, `The chosen ones add to ${xs.join(' + ')} = ${sum(xs)}`, `Last = ${n * m} − ${sum(xs)} = ${fmt(last, 4)}: it is NOT free — so df = n − 1 = ${n - 1}`, `Answer: <b>${fmt(last, 4)}</b>`]}; },
  tcrit({df, n, a}){ if (n) df = n - 1; const r = tRow(df), c = tcrit(df, a, 2);
    return {given:[n ? `n = ${n}` : `df = ${df}`, `α = ${a}, two-tailed`], find:'the critical values', ph:'e.g. ±2.776', ans:NaN, check:chkPM(c), ansText:`±${c.toFixed(3)}`,
      steps:[n ? `df = n − 1 = ${n} − 1 = ${df}` : `df = ${df}`, `Two tails ⇒ read the column "Area in Two Tails" = ${a} (the same column as one tail ${fr(a / 2)})`, r !== df ? `There is no row ${df}: use the nearest smaller row, ${r}` : `Row ${df} of the table`, `The table gives ${c.toFixed(3)}; with two tails there is one critical value on each side (α/2 = ${fr(a / 2)} in each tail)`, `Answer: <b>±${c.toFixed(3)}</b>`]}; },
  tone({df, a, side}){ const c = tcrit(df, a, 1), v = side === 'left' ? -c : c;
    return {given:[`df = ${df}`, `α = ${a}`, `${side}-tailed`], find:'the critical value', ans:v, ansText:(v < 0 ? '−' : '+') + c.toFixed(3),
      steps:[`One tail ⇒ read the top row "Area in One Tail" = ${a}`, `Row df = ${tRow(df)}${tRow(df) !== df ? ` (nearest smaller to ${df})` : ''}: the table gives ${c.toFixed(3)}`, side === 'left' ? 'The rejection region is in the LEFT tail, so the critical value is negative' : 'The rejection region is in the RIGHT tail, so the critical value is positive', `Answer: <b>${v < 0 ? '−' : '+'}${c.toFixed(3)}</b>`]}; },
  ttest({xb, mu, S, n, a = 0.05, ask = 't', t2, pre = [], notes = [], concl, u = '', what = 'mean', sdn = 'S'}){ const r = tTest(xb, mu, S, n, a), U = u ? ' ' + u : '';
    const st = [`Step 1 · H₀: μ = ${mu}${U} (no difference) · H₁: μ ≠ ${mu}${U} (non-directional ⇒ two-tailed test)`, ...pre.map((x, i) => i ? x : 'Step 2 · ' + x),
      `${pre.length ? '' : 'Step 2 · '}Standard error = ${sdn}/√n = ${fmt(S, 4)}/√${n} = ${fmt(S, 4)}/${fmt(Math.sqrt(n), 4)} = ${fmt(r.se, 4)}`,
      `t = (x̄ − μ₀) ÷ SE = (${fmt(xb, 4)} − ${mu}) ÷ ${fmt(r.se, 4)} = <b>${t2s(r.t)}</b>`];
    const given = [`x̄ = ${fmt(xb, 4)}${U}`, `μ₀ = ${mu}${U}`, `${sdn} = ${fmt(S, 4)}${U}`, `n = ${n}`].concat(ask === 'dec' ? [`α = ${a}`] : []);
    if (ask === 't') return {given, find:'the t statistic', ph:'t to 2 decimals', ans:r.t, check:chkT(r.t, t2), ansText:`t = ${t2s(r.t)}${t2 != null ? ` (book: ${t2s(t2)})` : ''}`, steps:st.concat(notes, [`Answer: <b>t = ${t2s(r.t)}</b>${t2 != null ? ` (${t2s(t2)} with S rounded first)` : ''}`])};
    st.push(`Step 3 · df = n − 1 = ${n} − 1 = ${r.df}; two tails, α = ${a} ⇒ table value ±${r.c.toFixed(3)}${r.row !== r.df ? ` (no row ${r.df} in the table: nearest smaller row ${r.row})` : ''}`,
      `Step 4 · |t| = ${t2s(Math.abs(r.t))} ${r.rej ? '>' : '<'} ${r.c.toFixed(3)} ⇒ ${r.rej ? 't lies in a rejection tail: <b>reject H₀</b>' : 't lies in the middle region: <b>do not reject H₀</b>'}`, ...notes,
      `Step 5 · ${concl && concl[r.rej ? 0 : 1] ? concl[r.rej ? 0 : 1] : r.rej ? `The ${what} differs significantly from ${mu}${U}; the difference is not just sampling error.` : `The difference from ${mu}${U} may be due to chance (sampling error).`}`,
      `Answer: <b>${r.rej ? 'Reject H₀' : 'Do not reject H₀'}</b> (t = ${t2s(r.t)}, df = ${r.df}, table ±${r.c.toFixed(3)})`);
    return {given, find:`the decision at α = ${a}`, ph:'reject / do not reject', ans:NaN, check:chkDec(r.rej), ansText:r.rej ? 'Reject H₀' : 'Do not reject H₀', steps:st}; },
  traw({xs, mu, a = 0.05, ask = 't', t2, notes = [], concl, u = '', what}){ const n = xs.length, sx = sum(xs), xb = sx / n, d = xs.map(x => x - xb), ss = sum(d.map(x => x * x)), S = Math.sqrt(ss / (n - 1));
    const pre = [`x̄ = Σx/n = ${fmt(sx, 4)}/${n} = ${fmt(xb, 4)}`, `Deviations x − x̄: ${d.map(x => fmt(x, 3)).join(', ')}; their squares add to Σ(x − x̄)² = ${fmt(ss, 4)}`, `S = √[Σ(x − x̄)²/(n − 1)] = √(${fmt(ss, 4)}/${n - 1}) = ${fmt(S, 4)}`];
    const given = [`data (n = ${n}): ${xs.join(', ')}`, `μ₀ = ${mu}`];
    if (ask === 'xs') return {given, find:'x̄ and S', ph:'x̄, S', ans:NaN, check:chkNums([xb, S]), ansText:`x̄ = ${fmt(xb, 4)}, S = ${fmt(S, 4)}`, steps:pre.concat([`Answer: <b>x̄ = ${fmt(xb, 4)}, S = ${fmt(S, 4)}</b>`])};
    const r = T.ttest({xb, mu, S, n, a, ask, t2, pre, notes, concl, u, what}); r.given = given.concat(ask === 'dec' ? [`α = ${a}`] : []); return r; },
  tdir({xb, mu, S, n, a = 0.05, side, ask = 'dec', notes = []}){ const se = S / Math.sqrt(n), t = (xb - mu) / se, df = n - 1, c = tcrit(df, a, 1), rej = side === 'left' ? t < -c : t > c, cv = side === 'left' ? -c : c;
    return {given:[`x̄ = ${xb}, μ₀ = ${mu}, S = ${fmt(S, 4)}, n = ${n}`, `α = ${a}, ${side}-tailed`], find:'the one-tailed decision', ph:'reject / do not reject', ans:NaN, check:chkDec(rej), ansText:rej ? 'Reject H₀' : 'Do not reject H₀',
      steps:[`H₀: μ = ${mu} · H₁: μ ${side === 'left' ? '&lt;' : '>'} ${mu} (directional ⇒ one-tailed, ${side} tail)`, `t = (${xb} − ${mu}) ÷ (${fmt(S, 4)}/√${n}) = ${fmt(xb - mu, 4)} ÷ ${fmt(se, 4)} = ${t2s(t)}`,
        `df = ${df}; one tail α = ${a}${tRow(df) !== df ? ` (row ${tRow(df)})` : ''} ⇒ critical value ${cv < 0 ? '−' : '+'}${c.toFixed(3)}`, `${t2s(t)} ${side === 'left' ? (rej ? '&lt;' : '>') : (rej ? '>' : '&lt;')} ${cv < 0 ? '−' : ''}${c.toFixed(3)} ⇒ ${rej ? 'reject H₀' : 'do not reject H₀'}`, ...notes,
        `Answer: <b>${rej ? 'Reject H₀' : 'Do not reject H₀'}</b>`]}; },
  two({x1, s1, n1, x2, s2, n2, a = 0.05, ask = 't', notes = []}){ const se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2), t = (x1 - x2) / se, df = Math.min(n1, n2) - 1, c = tcrit(df, a, 2), rej = Math.abs(t) > c;
    const st = [`H₀: μ₁ = μ₂ · H₁: μ₁ ≠ μ₂ (two-tailed); variances unequal`, `SE of the difference = √(s₁²/n₁ + s₂²/n₂) = √(${s1}²/${n1} + ${s2}²/${n2}) = √(${fmt(s1 * s1 / n1, 4)} + ${fmt(s2 * s2 / n2, 4)}) = ${fmt(se, 4)}`, `t = (x̄₁ − x̄₂)/SE = (${x1} − ${x2})/${fmt(se, 4)} = <b>${t2s(t)}</b>`];
    if (ask === 't') return {given:[`x̄₁ = ${x1}, s₁ = ${s1}, n₁ = ${n1}`, `x̄₂ = ${x2}, s₂ = ${s2}, n₂ = ${n2}`], find:'t', ph:'t to 2 decimals', ans:t, check:chkT(t), ansText:`t = ${t2s(t)}`, steps:st.concat(notes, [`Answer: <b>t = ${t2s(t)}</b>`])};
    return {given:[`x̄₁ = ${x1}, s₁ = ${s1}, n₁ = ${n1}`, `x̄₂ = ${x2}, s₂ = ${s2}, n₂ = ${n2}`, `α = ${a}`], find:'decision', ph:'reject / do not reject', ans:NaN, check:chkDec(rej), ansText:rej ? 'Reject H₀' : 'Do not reject H₀',
      steps:st.concat([`df = smaller of n₁ − 1 and n₂ − 1 = ${df} (the book's safe choice) ⇒ two tails α = ${a}: ±${c.toFixed(3)}`, `|t| = ${t2s(Math.abs(t))} ${rej ? '>' : '&lt;'} ${c.toFixed(3)} ⇒ ${rej ? 'reject H₀' : 'do not reject H₀'}`], notes, [`Answer: <b>${rej ? 'Reject H₀' : 'Do not reject H₀'}</b>`])}; },
  twoP({xs1, xs2, a = 0.05, ask = 't'}){ const n1 = xs1.length, n2 = xs2.length, m1 = mean(xs1), m2 = mean(xs2), q1 = ssq(xs1), q2 = ssq(xs2), sp = Math.sqrt((q1 + q2) / (n1 + n2 - 2)), t = (m1 - m2) / (sp * Math.sqrt(1 / n1 + 1 / n2)), df = n1 + n2 - 2, c = tcrit(df, a, 2), rej = Math.abs(t) > c;
    const st = [`x̄₁ = ${sum(xs1)}/${n1} = ${fmt(m1, 4)}; x̄₂ = ${sum(xs2)}/${n2} = ${fmt(m2, 4)}`, `Σ(x − x̄₁)² = ${fmt(q1, 4)}, Σ(x − x̄₂)² = ${fmt(q2, 4)}`, `Pooled S<sub>p</sub> = √[(${fmt(q1, 4)} + ${fmt(q2, 4)})/(${n1} + ${n2} − 2)] = ${fmt(sp, 4)}`, `t = (x̄₁ − x̄₂) ÷ [S<sub>p</sub>√(1/n₁ + 1/n₂)] = ${fmt(m1 - m2, 4)} ÷ ${fmt(sp * Math.sqrt(1 / n1 + 1 / n2), 4)} = <b>${t2s(t)}</b>`];
    if (ask === 't') return {given:[`group 1: ${xs1.join(', ')}`, `group 2: ${xs2.join(', ')}`, 'equal variances'], find:'t', ph:'t to 2 decimals', ans:t, check:chkT(t), ansText:`t = ${t2s(t)}`, steps:st.concat([`Answer: <b>t = ${t2s(t)}</b>`])};
    return {given:[`group 1: ${xs1.join(', ')}`, `group 2: ${xs2.join(', ')}`, `α = ${a}`], find:'decision', ph:'reject / do not reject', ans:NaN, check:chkDec(rej), ansText:rej ? 'Reject H₀' : 'Do not reject H₀',
      steps:st.concat([`df = n₁ + n₂ − 2 = ${df}; two tails α = ${a} ⇒ ±${c.toFixed(3)}`, `|t| = ${t2s(Math.abs(t))} ${rej ? '>' : '&lt;'} ${c.toFixed(3)} ⇒ ${rej ? 'reject H₀: the means differ' : 'do not reject H₀'}`, `Answer: <b>${rej ? 'Reject H₀' : 'Do not reject H₀'}</b>`])}; },
};

/* ---------- examples: every book example, activity and exercise question (+ the Notes' worked examples) ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || String(ans), steps}, o)});
const O = (find, letter, steps, o = {}) => C(find, NaN, steps.concat([`Answer: <b>(${letter})${o.tail || ''}</b>`]), Object.assign({check:chkOpt(letter), ph:'a, b, c or d', ansText:`(${letter})`}, o));
const RAIN = [8, 5, 7, 5, 6], RAIN_T2 = (6.2 - 8) / (1.3 / Math.sqrt(5));
const Q5S = Math.sqrt(9694.6 / 63), Q5PRE = ['The book gives no n. 127808 = 64 × 1997, so n = 64 (the only size giving a whole-number mean near 2000)', 'x̄ = Σx/n = 127808/64 = 1997 hours', 'S² = Σ(x − x̄)²/(n − 1) = 9694.6/63 = 153.88 ⇒ S = 12.40 hours'];
const EX = [
 // ----- population and sample
 {id:'p1', topic:'pop', src:'Book §5.1 (fitness)', q:`You want to know what proportion of your school's students exercise regularly. What is the population?${OPTS(['the students who exercise', 'all the students enrolled in the school', 'the students you actually ask', 'the PE teachers'])}`,
  ...O('the population', 'b', ['The population is the WHOLE group about which we want to draw a conclusion', 'The question is about all the students of the school — exercisers or not', 'The students you actually ask are the sample (a part of the population)'], {tail:' all the students enrolled in the school'})},
 {id:'p2', topic:'pop', src:'Book §5.1 (chips)', q:`A quality expert wants the percentage of good computer chips made by the unit in a week. The population is${OPTS(['the good chips', 'the chips the expert tests', 'all the chips the unit makes in that week', 'the defective chips'])}`,
  ...O('the population', 'c', ['Population = every chip we want a conclusion about: the whole week\'s output', 'Out of it we will see what proportion is good', 'The chips actually tested are the sample'], {tail:' all chips made in the week'})},
 {id:'p3', topic:'pop', src:'Book §5.1 (vaccine)', q:`A company tests a new COVID-19 vaccine on groups chosen from each age group, not on the whole country. Why?${OPTS(['a census is always more accurate', 'a sample has no sampling error', 'the vaccine works only on samples', 'testing every person is practically impossible; a sample lets us estimate for all'])}`,
  ...O('reason', 'd', ['A trial on the whole population is impossible (time, cost, risk)', 'Sampling: study a well-chosen part and extend the result to the population'])},
 {id:'p4', topic:'pop', src:'Notes', q:'Census or sample survey? (i) the Census of India counts every person (ii) testing the life of light bulbs, which destroys them (iii) an exit poll of 5,000 voters.',
  ...C('census / sample', NaN, ['A census covers EVERY member; a sample survey studies a selected part', '(i) every person ⇒ census', '(ii) testing destroys the bulb ⇒ only a sample can be tested', '(iii) 5,000 out of crores of voters ⇒ sample', 'Answer: <b>census, sample, sample</b>'], {check:chkTerms(['census', 'sample', 'sample']), ph:'e.g. census, sample, sample', ansText:'census, sample, sample'})},
 {id:'p5', topic:'pop', src:'Notes', q:'A population has 4 members A, B, C, D. How many simple random samples of size 2 (without replacement) are possible?', tpl:T.comb, p:{N:4, n:2}},
 {id:'p6', topic:'pop', src:'Book §5.1', q:'From a class of 50, 10 students are chosen at random. What is the chance that a particular student is picked on any one draw?', tpl:T.chance, p:{N:50, n:10, one:true}},
 {id:'p7', topic:'pop', src:'Book §5.1 (slip)', q:'Same class of 50, sample of 10. What is the chance that a particular student ends up among the 10 chosen?', tpl:T.chance, p:{N:50, n:10, one:false, note:true}},
 {id:'p8', topic:'pop', src:'Book §5.1', q:'From a population of N = 50 a sample of n = 10 is taken. How many different samples are possible?', tpl:T.comb, p:{N:50, n:10}},
 // ----- simple random and systematic sampling
 {id:'s1', topic:'samp', src:'Book §5.1', q:'12 students are listed by roll number. With random start 2, every 3rd student is selected. Write the sample.', tpl:T.sys, p:{N:12, n:4, r:2}},
 {id:'s2', topic:'samp', src:'Notes', q:'80 students are numbered 01 to 80. Draw a simple random sample of 5 using the random numbers 23 87 05 61 23 94 47 80 12 66.', tpl:T.rnt, p:{N:80, n:5, seq:[23, 87, 5, 61, 23, 94, 47, 80, 12, 66]}},
 {id:'s3', topic:'samp', src:'Notes', q:'Draw a systematic random sample of 15 from a list of 90 households if the random start is 4.', tpl:T.sys, p:{N:90, n:15, r:4}},
 {id:'s4', topic:'samp', src:'Notes (case study)', q:'A school of 600 students plans a systematic sample of 30 for a canteen survey. Find the sampling interval k.', ...C('k', 20, ['k = N/n', '= 600/30', 'Pick a random start from 1 to 20, then take every 20th student', 'Answer: <b>k = 20</b>'])},
 {id:'s5', topic:'samp', src:'Notes (case study)', q:'Same school (N = 600, n = 30): write the systematic sample if the random start is 13.', tpl:T.sys, p:{N:600, n:30, r:13}},
 {id:'s6', topic:'samp', src:'Self-check', q:'A population of 120 and a systematic sample of 8: find the sampling interval.', ...C('k', 15, ['k = N/n = 120/8', 'Random start 1 to 15, then add 15 each time', 'Answer: <b>15</b>'])},
 {id:'s7', topic:'samp', src:'Notes (MCQ)', q:`500 employees are listed by ID. After a random start between 1 and 25, every 25th employee is chosen. The method is${OPTS(['simple random', 'systematic random', 'convenience', 'voluntary response'])}`,
  ...O('method', 'b', ['A fixed interval after a random start is systematic random sampling', 'k = 25 ⇒ sample size n = 500/25 = 20'], {tail:' systematic random (n = 20)'})},
 {id:'s8', topic:'samp', src:'Book Activity', q:`What is a suitable sample to study how people use smartphones these days?${OPTS(['only your own classmates', 'the first 50 customers at a mobile shop', 'a simple random sample of people of all ages, professions and places', 'people who answer a poll on a phone-review website'])}`,
  ...O('sample', 'c', ['Smartphone users of every age, job and place make up the population', '(a) and (b) are convenience samples; (d) is voluntary response — all biased', 'Random selection across all groups gives a representative sample'])},
 {id:'s9', topic:'samp', src:'Book Activity', q:`You want a simple random sample to study dress codes among women. Which plan fits?${OPTS(['list women of all ages, professions and family backgrounds, number them and draw numbers at random', 'ask the women of your own family', 'ask the first 40 women outside one college', 'post a survey on a fashion page'])}`,
  ...O('plan', 'a', ['Simple random sampling needs a list of the whole population and a chance draw', 'The list must cover age, profession and family background so no group is left out', 'The other plans favour one group (convenience or voluntary response)'])},
 // ----- representative and biased samples
 {id:'b1', topic:'bias', src:'Book §5.1', q:'Each week a teacher picks one student at random to review the homework with the class. Biased or unbiased?', tpl:T.bias, p:{b:false, why:'simple random sampling: every student has the same chance each week'}},
 {id:'b2', topic:'bias', src:'Book §5.1', q:'To find students\' favourite sport, every fifth student entering the school is asked. Biased or unbiased?', tpl:T.bias, p:{b:false, why:'systematic sampling: students arrive in no particular order, so each has the same chance'}},
 {id:'b3', topic:'bias', src:'Book §5.1', q:'For a competition, a teacher selects the students whose roll numbers end in the digit 2. Biased or unbiased?', tpl:T.bias, p:{b:true, why:'students whose roll numbers end in other digits have no chance at all'}},
 {id:'b4', topic:'bias', src:'Book §5.1', q:'A TV-rating service dials numbers picked at random from telephone directories to sample households. Biased or unbiased?', tpl:T.bias, p:{b:true, why:'households with unlisted numbers (or no phone) can never be chosen — undercoverage, an unrepresentative sample'}},
 {id:'b5', topic:'bias', src:'Book §5.1', q:'In a representative sample of Indian cricket fans, 75% are male. What percentage of all Indian cricket fans do we expect to be male?', ...C('percentage', 75, ['A representative sample matches the features of its population', 'So the sample percentage carries over to the population', 'Answer: <b>about 75%</b>'], {unit:'%'})},
 {id:'b6', topic:'bias', src:'Exercise 5.1 Q1', q:'"For a survey about daily mobile use by students, twenty students of a school are selected at random." Biased or unbiased? Justify.', tpl:T.bias, p:{b:false, why:'random selection gives every student of the school an equal chance (simple random sampling); a small sample is a question of precision, not of bias'}},
 {id:'b7', topic:'bias', src:'Notes', q:`To find a city's favourite TV show, a channel asks viewers to SMS their vote. Which bias?${OPTS(['voluntary response', 'undercoverage', 'convenience', 'response bias'])}`, ...O('bias', 'a', ['People choose themselves to take part', 'Only keen viewers of that channel reply'], {tail:' voluntary response'})},
 {id:'b8', topic:'bias', src:'Notes', q:`To study students' sleep, a teacher asks only her own tuition batch. Which bias?${OPTS(['voluntary response', 'undercoverage', 'convenience', 'response bias'])}`, ...O('bias', 'c', ['The group was chosen because it was easy to reach', 'Other students have no chance'], {tail:' convenience'})},
 {id:'b9', topic:'bias', src:'Notes (case study)', q:`For a canteen survey the manager asks the first 30 students in the queue. Which bias?${OPTS(['voluntary response', 'response bias', 'convenience', 'none — it is random'])}`, ...O('bias', 'c', ['The first 30 in the queue are simply the easiest to ask', 'Students who skip the canteen are never asked (also undercoverage)'], {tail:' convenience'})},
 {id:'b10', topic:'bias', src:'Notes (A–R)', q:`<b>A:</b> A survey of shoppers at a mall at 11 a.m. on a weekday is a representative sample of a city's adults. <b>R:</b> A representative sample must involve random selection from the whole population.${AR4}`,
  ...O('A–R option', 'd', ['A is false: office-goers, students and those who never visit the mall are left out (convenience + undercoverage)', 'R is true: random selection is the first condition for a representative sample'], {tail:' A false, R true'})},
 {id:'b11', topic:'bias', src:'Book §5.1 (types)', q:`A survey asks: "Don't you agree that homework should be banned?" Which type of bias is this?${OPTS(['voluntary response', 'undercoverage', 'convenience', 'response bias'])}`, ...O('bias', 'd', ['Something in the survey itself (a leading question) pushes the answer', 'That is response bias'], {tail:' response bias'})},
 {id:'b12', topic:'bias', src:'Book §5.1 (types, slip)', q:`An online-only survey is used to study the farmers of a village. Which bias?${OPTS(['voluntary response', 'undercoverage', 'convenience', 'response bias'])}`,
  ...O('bias', 'b', ['Farmers without internet can never be reached: part of the population is left out', SLIP('the book prints "Undercover: if sample gives less representation of the sample"; it means <b>undercoverage</b> — some groups of the POPULATION are left out or under-represented.')], {tail:' undercoverage'})},
 // ----- parameter, statistic and sampling error
 {id:'r1', topic:'par', src:'Book §5.2', q:'Parameter or statistic? (i) the mean income of all the people of a region (ii) the mean income of 1000 residents of South Delhi.', ...C('parameter / statistic', NaN, ['Parameter ↔ population; statistic ↔ sample', '(i) all the people of the region ⇒ population ⇒ parameter (μ)', '(ii) 1000 residents taken from the city ⇒ sample ⇒ statistic (x̄)', 'Answer: <b>parameter, statistic</b>'], {check:chkTerms(['parameter', 'statistic']), ph:'parameter, statistic', ansText:'parameter, statistic'})},
 {id:'r2', topic:'par', src:'Book §5.2', q:'Parameter or statistic? (i) the average height of all adults in India (ii) the mean and SD of the heights of 50 Indian adults.', ...C('parameter / statistic', NaN, ['(i) every adult in India ⇒ parameter — nearly impossible to calculate exactly', '(ii) 50 adults ⇒ sample ⇒ statistics x̄ and S', 'Answer: <b>parameter, statistic</b>'], {check:chkTerms(['parameter', 'statistic']), ph:'parameter, statistic', ansText:'parameter, statistic'})},
 {id:'r3', topic:'par', src:'Notes', q:'Parameter or statistic? (i) mean age of all 1,200 employees of a bank, from its records (ii) SD of the marks of 40 students picked from a board\'s 3 lakh candidates (iii) average rainfall of 5 years taken as a sample of the past century.',
  ...C('three words', NaN, ['(i) all 1,200 employees ⇒ the whole population ⇒ parameter', '(ii) 40 of 3 lakh ⇒ sample ⇒ statistic (S)', '(iii) 5 of 100 years ⇒ sample ⇒ statistic (x̄)', 'Answer: <b>parameter, statistic, statistic</b>'], {check:chkTerms(['parameter', 'statistic', 'statistic']), ph:'parameter, statistic, …', ansText:'parameter, statistic, statistic'})},
 {id:'r4', topic:'par', src:'Notes (MCQ)', q:`Which of these is a statistic?${OPTS(['μ', 'σ', 'x̄', 'σ²'])}`, ...O('symbol', 'c', ['Greek letters (μ, σ, σ²) stand for population parameters', 'English letters (x̄, S, S²) stand for sample statistics'], {tail:' x̄'})},
 {id:'r5', topic:'par', src:'Book §5.2', q:`Which symbols are used for the population mean and the population SD?${OPTS(['x̄ and S', 'μ and S', 'x̄ and σ', 'μ and σ'])}`, ...O('symbols', 'd', ['Parameters use Greek letters: mean μ, SD σ, variance σ²', 'Statistics use English letters: x̄, S, S²'], {tail:' μ and σ'})},
 {id:'r6', topic:'par', src:'Notes', q:'The mean mark of a class of 40 is μ = 64. One random sample of 5 has mean 66.4 and another 61.8. Find the two sampling errors.', ...C('errors', NaN, ['Sampling error = x̄ − μ', 'First: 66.4 − 64 = +2.4', 'Second: 61.8 − 64 = −2.2 (an error can be negative)', 'Answer: <b>+2.4 and −2.2</b>'], {check:chkNums([2.4, -2.2]), ph:'first, second', ansText:'2.4, −2.2'})},
 {id:'r7', topic:'par', src:'Self-check', q:'μ = 50 and a sample gives x̄ = 47.5. Find the sampling error.', ...C('x̄ − μ', -2.5, ['Sampling error = x̄ − μ', '= 47.5 − 50', 'Answer: <b>−2.5</b>'])},
 {id:'r8', topic:'par', src:'Notes', q:'Population {2, 4, 6, 8}. Samples (2, 4), (6, 8) and (4, 8) are drawn. Find the three sampling errors.', ...C('errors', NaN, ['μ = (2 + 4 + 6 + 8)/4 = 5', 'x̄ = 3, 7, 6', 'Errors x̄ − μ = −2, +2, +1: three samples, three different estimates of the same μ', 'Answer: <b>−2, 2, 1</b>'], {check:chkNums([-2, 2, 1]), ph:'e.g. -2, 2, 1', ansText:'−2, 2, 1'})},
 // ----- sampling distribution, standard error, CLT
 {id:'d1', topic:'dist', src:'Notes (simulation)', q:'Population {2, 4, 6, 8}. All samples of size 2 are drawn WITH replacement. How many samples are there, and what is the mean of all the sample means?', ...C('count, mean', NaN, ['4 choices for the 1st value × 4 for the 2nd = 16 samples', 'Their means 2, 3, 4, 5, 6, 7, 8 occur 1, 2, 3, 4, 3, 2, 1 times', 'Sum of all 16 means = 80 ⇒ mean of the means = 80/16 = 5 = μ', 'Answer: <b>16 samples, mean 5</b>'], {check:chkNums([16, 5]), ph:'count, mean', ansText:'16, 5'})},
 {id:'d2', topic:'dist', src:'Notes (simulation)', q:'Same 16 sample means (n = 2). Find their standard deviation, the standard error.', ...C('SE', Math.sqrt(5 / 2), ['Population σ² = [(2 − 5)² + (4 − 5)² + (6 − 5)² + (8 − 5)²]/4 = 20/4 = 5 ⇒ σ = 2.236', 'Directly: Σ f(x̄ − 5)² = 1·9 + 2·4 + 3·1 + 0 + 3·1 + 2·4 + 1·9 = 40; 40/16 = 2.5', 'SD = √2.5 = 1.581 = σ/√2 ✓', 'Answer: <b>1.581</b>'], {ansText:'1.581'})},
 {id:'d3', topic:'dist', src:'Notes (simulation)', q:'Same population {2, 4, 6, 8}, samples of size 3 with replacement. How many samples are there, and what is the standard error?', ...C('count, SE', NaN, ['4³ = 64 samples', 'SE = σ/√3 = 2.236/1.732', 'The histogram is narrower and more bell-like than for n = 2', 'Answer: <b>64 samples, SE = 1.291</b>'], {check:chkNums([64, Math.sqrt(5 / 3)]), ph:'count, SE', ansText:'64, 1.291'})},
 {id:'d4', topic:'dist', src:'Notes', q:'A population has σ = 12. Find the standard error of the mean for n = 9, 36 and 144.', ...C('three SEs', NaN, ['SE = σ/√n', '12/√9 = 12/3 = 4; 12/√36 = 12/6 = 2; 12/√144 = 12/12 = 1', 'Four times the sample ⇒ the SE halves (√4 = 2)', 'Answer: <b>4, 2, 1</b>'], {check:chkNums([4, 2, 1]), ph:'e.g. 4, 2, 1', ansText:'4, 2, 1'})},
 {id:'d5', topic:'dist', src:'Self-check', q:'σ = 20 and n = 25. Find the standard error of the mean.', tpl:T.se, p:{sigma:20, n:25}},
 {id:'d6', topic:'dist', src:'Self-check', q:'To halve the standard error, the sample size must be multiplied by what?', ...C('factor', 4, ['SE = σ/√n', 'σ/√(kn) = (σ/√n)/√k; we want √k = 2', 'Answer: <b>4</b>'])},
 {id:'d7', topic:'dist', src:'Notes (MCQ)', q:`By the Central Limit Theorem, for large n the sampling distribution of x̄ is${OPTS(['the same shape as the population', 'always uniform', 'skewed to the right', 'approximately normal'])}`, ...O('CLT', 'd', ['CLT: whatever the population\'s shape, the distribution of sample means becomes approximately normal (bell-shaped) as n grows'], {tail:' approximately normal'})},
 {id:'d8', topic:'dist', src:'Notes (A–R)', q:`<b>A:</b> The standard error of the mean decreases when the sample size increases. <b>R:</b> SE = σ/√n.${AR4}`, ...O('A–R option', 'a', ['Both are true', 'n sits in the denominator, so a larger n gives a smaller SE: R explains A'], {tail:' both true, R explains A'})},
 {id:'d9', topic:'dist', src:'Notes (A–R)', q:`<b>A:</b> The mean of the sampling distribution of x̄ equals the population mean μ. <b>R:</b> Every sample mean equals μ.${AR4}`, ...O('A–R option', 'c', ['A is true: the sample means average out to μ (5 in the {2, 4, 6, 8} simulation)', 'R is false: single sample means vary (from 2 to 8 there)'], {tail:' A true, R false'})},
 {id:'d10', topic:'dist', src:'Book §5.2 (CLT)', q:'What sample size is usually considered sufficient for the Central Limit Theorem to hold?', ...C('n', 30, ['The book: a sample size of 30 or more is considered sufficient', 'Larger n ⇒ x̄ closer to μ, a more accurate prediction', 'Answer: <b>30 or more</b>'], {ph:'n'})},
 // ----- estimation and confidence intervals
 {id:'c1', topic:'ci', src:'Book §5.2 (pre-poll)', q:'A news channel predicts candidate A will get 30% of the vote, with a margin of error of 5% at 95% confidence. Give the interval.', tpl:T.ci, p:{est:30, m:5, lvl:95, u:'%'}},
 {id:'c2', topic:'ci', src:'Exercise 5.1 Q3', q:`A 95% confidence interval says the population mean is greater than 100 and less than 300. Which reading is right?${OPTS(['95% of the population values lie between 100 and 300', 'the population mean is exactly 200', 'we are 95% confident that the population mean lies between 100 and 300', 'the sample mean has a 95% chance of being 200'])}`,
  ...O('meaning', 'c', ['A CI is about the population MEAN, not about individual values', 'If many samples were taken by the same method, about 95 of every 100 intervals would contain the true μ', 'So we are 95% confident 100 &lt; μ &lt; 300 (a 5% chance the method misses μ)'], {tail:' 95% confident 100 &lt; μ &lt; 300'})},
 {id:'c3', topic:'ci', src:'Exercise 5.1 Q3', q:'For the same 95% interval (100, 300), find the point estimate and the margin of error.', tpl:T.ciBack, p:{lo:100, hi:300, lvl:95}},
 {id:'c4', topic:'ci', src:'Notes', q:'A 95% CI for students\' mean daily screen time is 3.2 h ± 0.4 h. Write the interval.', tpl:T.ci, p:{est:3.2, m:0.4, lvl:95, u:' h'}},
 {id:'c5', topic:'ci', src:'Self-check', q:'A 95% CI is 40 ± 6. Write it as an interval.', tpl:T.ci, p:{est:40, m:6, lvl:95}},
 {id:'c6', topic:'ci', src:'Book §5.2', q:`The three components of a confidence interval are${OPTS(['a parameter, a sample and a census', 'a statistic, a margin of error and a confidence level', 'the mean, the median and the mode', 'H₀, H₁ and α'])}`,
  ...O('components', 'b', ['Book: a confidence level, a statistic and a margin of error', 'The margin of error describes the accuracy; the confidence level the uncertainty'])},
 // ----- hypotheses and degrees of freedom
 {id:'h1', topic:'hyp', src:'Book §5.3 Case 1 (cake)', q:`Cakes baked the usual way last μ₀ days on average; a new baking process is tried. The null hypothesis is${OPTS(['the new method is better', 'the new method is inferior', 'there is no difference: H₀: μ = μ₀', 'H₀: μ ≠ μ₀'])}`,
  ...O('H₀', 'c', ['"Better" or "worse" shows a preference — a biased starting point', 'The safe, neutral (null) statement is "no difference"', 'If μ is the mean life by the new process, H₀: μ = μ₀'], {tail:' H₀: μ = μ₀'})},
 {id:'h2', topic:'hyp', src:'Notes', q:`Claim: the mean height of Class XII students is 160 cm. The hypotheses are${OPTS(['H₀: x̄ = 160, H₁: x̄ ≠ 160', 'H₀: μ ≠ 160, H₁: μ = 160', 'H₀: μ = 160, H₁: μ = 165', 'H₀: μ = 160, H₁: μ ≠ 160'])}`,
  ...O('H₀ and H₁', 'd', ['H₀ always has the "=" sign and is about the parameter μ', 'Non-directional H₁: μ ≠ 160 (a difference either way) ⇒ two-tailed test', '(a) uses the statistic x̄; (b) is upside down; (c) does not cover all other values'])},
 {id:'h3', topic:'hyp', src:'Self-check', q:`A company claims its bulbs last 1200 hours on average. The (non-directional) hypotheses are${OPTS(['H₀: μ = 1200, H₁: μ ≠ 1200', 'H₀: μ = 1200, H₁: μ > 1200', 'H₀: μ ≠ 1200, H₁: μ = 1200', 'H₀: x̄ = 1200, H₁: x̄ ≠ 1200'])}`, ...O('H₀ and H₁', 'a', ['H₀: μ = 1200 (the claim, no difference)', 'Non-directional alternative: μ ≠ 1200'])},
 {id:'h4', topic:'hyp', src:'Notes (A–R)', q:`<b>A:</b> "H₀: x̄ = 50" is a correctly framed null hypothesis. <b>R:</b> A hypothesis is a statement about a population parameter.${AR4}`, ...O('A–R option', 'd', ['x̄ is a sample statistic — its value is known, there is nothing to test', 'R is true, and it is exactly why A is false (write H₀: μ = 50)'], {tail:' A false, R true'})},
 {id:'h5', topic:'hyp', src:'Book §5.3.2 (slip)', q:`Rainfall example: long-run mean 8 inches; a meteorologist says 2016–2020 was different. Which hypotheses match a two-tailed test?${OPTS(['H₀: μ = 8, H₁: μ > 8', 'H₀: μ ≠ 8, H₁: μ = 8', 'H₀: μ = 8, H₁: μ ≠ 8', 'H₀: x̄ = 6.2, H₁: x̄ ≠ 6.2'])}`,
  ...O('H₀ and H₁', 'c', ['"Different" means a difference either way: H₁: μ ≠ 8', SLIP('the book words H₁ as "significantly higher", yet x̄ = 6.2 is BELOW 8, the test uses the two-tailed value t<sub>.025</sub> = ±2.776 and the conclusion is "less-than-average rainfall". The consistent H₁ is μ ≠ 8.')])},
 {id:'h6', topic:'hyp', src:'Book §5.3.1 (df Ex 1)', q:'A classroom has exactly 30 seats for 30 students. The first 29 choose freely; the 30th must take the last seat. Degrees of freedom?', ...C('df', 29, ['Only the values that are free to vary count', '29 students choose; the 30th has no choice', 'Answer: <b>29</b>'])},
 {id:'h7', topic:'hyp', src:'Book §5.3.1 (df Ex 2)', q:'Three one-hour tasks (read, eat, nap) must fit between 5 p.m. and 8 p.m. How many degrees of freedom?', ...C('df', 2, ['Any two tasks can be placed at will', 'The third then goes into the one slot left — it is decided by default', 'Answer: <b>2</b>'])},
 {id:'h8', topic:'hyp', src:'Notes', q:'Five numbers have mean 10. Four of them are chosen freely as 8, 12, 9, 15. What must the fifth be?', tpl:T.dfLast, p:{xs:[8, 12, 9, 15], m:10}},
 {id:'h9', topic:'hyp', src:'Notes (MCQ)', q:'A one-sample t-test is done on 15 observations. Find the degrees of freedom.', tpl:T.df, p:{n:15}},
 {id:'h10', topic:'hyp', src:'Self-check', q:'Find the degrees of freedom for a one-sample t-test with n = 26.', tpl:T.df, p:{n:26}},
 // ----- the t-table, two-tailed
 {id:'k1', topic:'ttab', src:'Exercise 5.1 Q2(ii)', q:'Find the critical t values for α = 0.10 with df = 18 for a two-tailed test.', tpl:T.tcrit, p:{df:18, a:0.10}},
 {id:'k2', topic:'ttab', src:'Book rainfall example', q:'Two-tailed test at α = 0.05 with n = 5 (the rainfall data). Find the critical values.', tpl:T.tcrit, p:{n:5, a:0.05}},
 {id:'k3', topic:'ttab', src:'Notes', q:'Two-tailed test, α = 0.05, n = 12. Find the critical values.', tpl:T.tcrit, p:{n:12, a:0.05}},
 {id:'k4', topic:'ttab', src:'Notes', q:'Two-tailed test, α = 0.01, df = 20. Find the critical values.', tpl:T.tcrit, p:{df:20, a:0.01}},
 {id:'k5', topic:'ttab', src:'Self-check', q:'Two-tailed test, α = 0.05, df = 20. Find the critical values.', tpl:T.tcrit, p:{df:20, a:0.05}},
 {id:'k6', topic:'ttab', src:'Notes (MCQ)', q:`Two-tailed t-test at α = 0.05 with n = 11: H₀ is rejected if${OPTS(['|t| > 1.812', '|t| > 2.201', '|t| > 2.228', '|t| > 3.169'])}`, ...O('rule', 'c', ['df = 11 − 1 = 10; two tails 0.05 ⇒ 2.228', '1.812 is the one-tail 0.05 value; 2.201 is the row df 11; 3.169 is the 1% value'], {tail:' |t| > 2.228'})},
 {id:'k7', topic:'ttab', src:'Exercise 5.1 Q6', q:'The bag test has n = 60. Find the two-tailed 5% critical values (the table has no row 59).', tpl:T.tcrit, p:{n:60, a:0.05}},
 {id:'k8', topic:'ttab', src:'Book §5.3.1 (two-tailed form)', q:'The book reads the table at df = 16. Find the two-tailed critical values for α = 0.05 at df = 16.', tpl:T.tcrit, p:{df:16, a:0.05}},
 // ----- the one-sample t-test
 {id:'t1', topic:'ttest', src:'Book §5.3.2 (rainfall)', q:'Rainfall (inches) 2016–2020: 8, 5, 7, 5, 6. Find the sample mean x̄ and the sample SD S.', tpl:T.traw, p:{xs:RAIN, mu:8, ask:'xs'}},
 {id:'t2', topic:'ttest', src:'Book §5.3.2 (rainfall)', q:'Same data, long-run mean 8 inches. Find the t statistic.', tpl:T.traw, p:{xs:RAIN, mu:8, ask:'t', t2:RAIN_T2, u:'inches'}},
 {id:'t3', topic:'ttest', src:'Book §5.3.2 (rainfall)', q:'Same data. Test at the 5% level whether 2016–2020 rainfall differed from 8 inches: reject or do not reject H₀?', tpl:T.traw, p:{xs:RAIN, mu:8, ask:'dec', u:'inches', concl:['Rainfall in 2016–20 was significantly BELOW the average of 8 inches; the difference is not just random error.', ''],
   notes:[SLIP('the book\'s decision rule says "reject if the measured t is greater than the critical t"; compare |t| — its own t = −3.10 is rejected. (It prints −3.10 using S rounded to 1.30; unrounded S gives −3.09.)')]}},
 {id:'t4', topic:'ttest', src:'Exercise 5.1 Q4', q:'Old shoes last 15 months on average. A new design worn by 30 people lasted 17 months on average, S = 5.5 months. Find t.', tpl:T.ttest, p:{xb:17, mu:15, S:5.5, n:30, ask:'t', u:'months'}},
 {id:'t5', topic:'ttest', src:'Exercise 5.1 Q4 (key slip)', q:'Same shoes. Is the claim of a better shoe supported? Two-tailed test at p &lt; .05: reject or do not reject H₀?', tpl:T.ttest, p:{xb:17, mu:15, S:5.5, n:30, ask:'dec', u:'months',
   concl:['', 'No — at the 5% level the trial does not show the new shoe lasts longer; the 2-month gain may be chance.'], notes:[SLIP('the key prints "Yes. Null hypothesis accepted." — the two parts contradict. H₀ is not rejected, so the answer is <b>No</b>. (A one-tailed test would use 1.699 and reject, but the question fixes two tails.)')]}},
 {id:'t6', topic:'ttest', src:'Exercise 5.1 Q5 (n missing)', q:'Bulbs: claimed mean 2000 hours. A sample gives Σx = 127808 and Σ(x − x̄)² = 9694.6. Find x̄ and S. (The book omits n.)',
  ...C('x̄ and S', NaN, Q5PRE.concat([SLIP('the question does not give the sample size; n = 64 is the only size that makes the mean a whole number near 2000. The book also writes Σ(x̄ − x)², which is the same after squaring.'), 'Answer: <b>x̄ = 1997, S = 12.40</b>']), {check:chkNums([1997, Q5S]), ph:'x̄, S', ansText:'x̄ = 1997, S = 12.40'})},
 {id:'t7', topic:'ttest', src:'Exercise 5.1 Q5', q:'Same bulbs (n = 64, x̄ = 1997, S = 12.40). Find t.', tpl:T.ttest, p:{xb:1997, mu:2000, S:Q5S, n:64, ask:'t', u:'hours', pre:Q5PRE.slice(0, 1)}},
 {id:'t8', topic:'ttest', src:'Exercise 5.1 Q5', q:'Same bulbs. At the 1% level, is there evidence that the maker over-estimates the life? Two-tailed test: reject or do not reject H₀?', tpl:T.ttest, p:{xb:1997, mu:2000, S:Q5S, n:64, a:0.01, ask:'dec', u:'hours',
   concl:['', 'There is not sufficient evidence at the 1% level that the maker over-estimates the bulb life (the 3-hour shortfall can be sampling error).'], notes:['The book frames "over-estimating" one-tailed (H₁: μ &lt; 2000): left-tail 1% value at row 60 is −2.390; t = −1.93 > −2.390 — the same decision, matching the key.']}},
 {id:'t9', topic:'ttest', src:'Exercise 5.1 Q6', q:'Bags labelled 50 kg, SD 1 kg. An inspector weighs 60 bags: mean 49.6 kg. Find t.', tpl:T.ttest, p:{xb:49.6, mu:50, S:1, n:60, ask:'t', u:'kg', sdn:'SD'}},
 {id:'t10', topic:'ttest', src:'Exercise 5.1 Q6 (key slip)', q:'Same bags. No level is given, so use 5%. Is the inspector right to suspect the weight: reject or do not reject H₀?', tpl:T.ttest, p:{xb:49.6, mu:50, S:1, n:60, ask:'dec', u:'kg', sdn:'SD',
   concl:['Yes — the inspector is right: the mean mass is significantly less than 50 kg.', ''], notes:[SLIP('the key prints "Yes. Null hypothesis is accepted." The "Yes" is right but H₀ is REJECTED (|t| = 3.10 > 2.004, and even > 2.668 at 1%) — that is why the inspector is right.')]}},
 {id:'t11', topic:'ttest', src:'Exercise 5.1 Q7', q:'Mean heart rate is 72 beats/min. After six months of aerobics, 25 people have mean 69, S = 6.5. Find t.', tpl:T.ttest, p:{xb:69, mu:72, S:6.5, n:25, ask:'t', u:'beats/min'}},
 {id:'t12', topic:'ttest', src:'Exercise 5.1 Q7', q:'Same group. At 5%, did the heart rate change? Two-tailed test: reject or do not reject H₀?', tpl:T.ttest, p:{xb:69, mu:72, S:6.5, n:25, ask:'dec', u:'beats/min',
   concl:['Yes — the aerobics programme significantly lowered the heart rate (the key agrees).', ''], notes:['The book frames it one-tailed (H₁: μ &lt; 72): left-tail 5% value −1.711; t = −2.31 &lt; −1.711 — the same decision.']}},
 {id:'t13', topic:'ttest', src:'Notes', q:'A machine should fill 500 ml. 16 bottles give x̄ = 497 ml, S = 6 ml. Find t.', tpl:T.ttest, p:{xb:497, mu:500, S:6, n:16, ask:'t', u:'ml'}},
 {id:'t14', topic:'ttest', src:'Notes', q:'Same bottles. Is the machine working properly (5%)? Reject or do not reject H₀?', tpl:T.ttest, p:{xb:497, mu:500, S:6, n:16, ask:'dec', u:'ml', concl:['', 'Yes — the 3 ml shortfall can be due to chance; no evidence that the machine is wrong.']}},
 {id:'t15', topic:'ttest', src:'Notes (long answer)', q:'A survey claims Class XII students study 5 hours a day. Daily hours of 8 students: 4.5, 6, 5.5, 7, 6.5, 5, 6, 7.5. Find t.', tpl:T.traw, p:{xs:[4.5, 6, 5.5, 7, 6.5, 5, 6, 7.5], mu:5, ask:'t', u:'hours'}},
 {id:'t16', topic:'ttest', src:'Notes (long answer)', q:'Same data. Test the claim at 5%: reject or do not reject H₀?', tpl:T.traw, p:{xs:[4.5, 6, 5.5, 7, 6.5, 5, 6, 7.5], mu:5, ask:'dec', u:'hours', notes:['At 1% (table 3.499) H₀ would NOT be rejected — always state the level.']}},
 {id:'t17', topic:'ttest', src:'Notes (case study)', q:'A coaching centre says its students average 70 in mock tests. Scores of 10 students: 72, 68, 75, 80, 66, 74, 78, 71, 69, 77. Find t.', tpl:T.traw, p:{xs:[72, 68, 75, 80, 66, 74, 78, 71, 69, 77], mu:70, ask:'t'}},
 {id:'t18', topic:'ttest', src:'Notes (case study)', q:'Same scores. Decision at 5%: reject or do not reject H₀?', tpl:T.traw, p:{xs:[72, 68, 75, 80, 66, 74, 78, 71, 69, 77], mu:70, ask:'dec', concl:['', 'The mean 73 is consistent with the claim of 70.']}},
 {id:'t19', topic:'ttest', src:'Notes (competency)', q:'Tea packets should weigh 250 g. 25 packets: x̄ = 247.5 g, S = 5 g. Give the decision at 5% and at 1%.',
  ...C('two decisions', NaN, ['t = (247.5 − 250)/(5/√25) = −2.5/1 = −2.50; df = 24', '5%: table ±2.064; |t| = 2.50 > 2.064 ⇒ reject H₀', '1%: table ±2.797; |t| = 2.50 &lt; 2.797 ⇒ do not reject H₀', 'A 1% test demands stronger evidence (smaller tails, larger critical value)', 'Answer: <b>reject at 5%, do not reject at 1%</b>'], {check:chkDecs([true, false]), ph:'5%: …, 1%: …', ansText:'reject, do not reject'})},
 {id:'t20', topic:'ttest', src:'Notes (competency)', q:'A researcher gets t = 1.9 with df = 20 and says "not significant at 5%". Give the decision at 5% and at 10% (two-tailed).',
  ...C('two decisions', NaN, ['5%: table 2.086; 1.9 &lt; 2.086 ⇒ do not reject (the researcher is right)', '10%: two tails 0.10 ⇒ 1.725; 1.9 > 1.725 ⇒ reject', 'Answer: <b>do not reject at 5%, reject at 10%</b>'], {check:chkDecs([false, true]), ph:'5%: …, 10%: …', ansText:'do not reject, reject'})},
 {id:'t21', topic:'ttest', src:'Self-check', q:'x̄ = 52, μ₀ = 50, S = 4, n = 16. Find t.', tpl:T.ttest, p:{xb:52, mu:50, S:4, n:16, ask:'t'}},
 {id:'t22', topic:'ttest', src:'Self-check', q:'Same data (x̄ = 52, μ₀ = 50, S = 4, n = 16). Decision at 5%?', tpl:T.ttest, p:{xb:52, mu:50, S:4, n:16, ask:'dec'}},
 {id:'t23', topic:'ttest', src:'Self-check', q:'x̄ = 46, μ₀ = 50, S = 6, n = 9. Find t.', tpl:T.ttest, p:{xb:46, mu:50, S:6, n:9, ask:'t'}},
 {id:'t24', topic:'ttest', src:'Self-check', q:'Same data (x̄ = 46, μ₀ = 50, S = 6, n = 9). Decision at 5%?', tpl:T.ttest, p:{xb:46, mu:50, S:6, n:9, ask:'dec'}},
 {id:'t25', topic:'ttest', src:'Self-check', q:'x̄ = 108, μ₀ = 100, S = 10, n = 25. Find t.', tpl:T.ttest, p:{xb:108, mu:100, S:10, n:25, ask:'t'}},
 {id:'t26', topic:'ttest', src:'Self-check', q:'Same data (x̄ = 108, μ₀ = 100, S = 10, n = 25). Decision at 5%?', tpl:T.ttest, p:{xb:108, mu:100, S:10, n:25, ask:'dec'}},
 {id:'t27', topic:'ttest', src:'Notes (A–R)', q:`<b>A:</b> For H₀: μ = 40, a sample gives t = −2.9 with df = 12; H₀ is rejected at 5% (two-tailed). <b>R:</b> H₀ is rejected only when the calculated t is greater than the table value.${AR4}`,
  ...O('A–R option', 'c', ['df 12, two tails 0.05 ⇒ 2.179; |−2.9| = 2.9 > 2.179 ⇒ reject: A is true', 'R is false as stated: we compare |t|, so a large NEGATIVE t also rejects'], {tail:' A true, R false'})},
 // ----- book extras: directional hypotheses and one-tailed tests
 {id:'x1', topic:'dirx', src:'Book §5.3 Example 1', q:`Test whether college students take less than five years on average to complete their education.${OPTS(['H₀: μ &lt; 5, H₁: μ ≥ 5', 'H₀: μ ≥ 5, H₁: μ &lt; 5', 'H₀: μ = 5, H₁: μ ≠ 5', 'H₀: μ ≤ 5, H₁: μ > 5'])}`, ...O('H₀ and H₁', 'b', ['The claim "less than 5" has no equality, so it is H₁: μ &lt; 5', 'H₀ is its opposite and contains equality: μ ≥ 5', 'Directional ⇒ one-tailed (left) test — not in the 2026-27 syllabus'])},
 {id:'x2', topic:'dirx', src:'Book §5.3 Case 2 (app)', q:`A store will launch an app only if more than 60% of its customers shop online.${OPTS(['H₀: p > 0.60, H₁: p ≤ 0.60', 'H₀: p = 0.60, H₁: p ≠ 0.60', 'H₀: p ≤ 0.60, H₁: p > 0.60', 'H₀: p ≥ 0.60, H₁: p &lt; 0.60'])}`, ...O('H₀ and H₁', 'c', ['The condition to act ("more than 60%") is H₁: p > 0.60', 'H₀: p ≤ 0.60; if H₀ is rejected the app is launched'])},
 {id:'x3', topic:'dirx', src:'Book Activity (i)', q:`"During COVID-19 the chance of a school student getting infected is under 25%." In terms of p:${OPTS(['H₀: p &lt; 0.25, H₁: p ≥ 0.25', 'H₀: p = 0.25, H₁: p > 0.25', 'H₀: μ ≥ 25, H₁: μ &lt; 25', 'H₀: p ≥ 0.25, H₁: p &lt; 0.25'])}`, ...O('H₀ and H₁', 'd', ['"Under 25%" ⇒ H₁: p &lt; 0.25', 'H₀ holds the equality: p ≥ 0.25 (the book\'s key)'])},
 {id:'x4', topic:'dirx', src:'Book Activity (ii)', q:`"Fewer than 7% of students ride a two-wheeler to reach school on time." In terms of p:${OPTS(['H₀: p &lt; 0.07, H₁: p = 0.07', 'H₀: p = 0.07, H₁: p &lt; 0.07', 'H₀: p = 0.07, H₁: p ≠ 0.07', 'H₀: p > 0.07, H₁: p = 0.07'])}`, ...O('H₀ and H₁', 'b', ['"Fewer than 7%" ⇒ H₁: p &lt; 0.07', 'The book writes H₀: p = 0.07 here (p ≥ 0.07 is the same test)'])},
 {id:'x5', topic:'dirx', src:'Book Activity (iii)', q:`"The average salary package of Delhi University graduates is at least ₹10,00,000 a year." In terms of μ:${OPTS(['H₀: μ ≥ 10,00,000, H₁: μ &lt; 10,00,000', 'H₀: μ &lt; 10,00,000, H₁: μ ≥ 10,00,000', 'H₀: μ = 10,00,000, H₁: μ > 10,00,000', 'H₀: p ≥ 0.10, H₁: p &lt; 0.10'])}`, ...O('H₀ and H₁', 'a', ['"At least" contains equality ⇒ it is H₀: μ ≥ 10,00,000', 'H₁ is the opposite: μ &lt; 10,00,000'])},
 {id:'x6', topic:'dirx', src:'Book §5.3.1 (t-table)', q:'Find the critical t value for α = 0.05 with df = 16 for a right-tailed test.', tpl:T.tone, p:{df:16, a:0.05, side:'right'}},
 {id:'x7', topic:'dirx', src:'Exercise 5.1 Q2(i)', q:'Find the critical t value for α = 0.01 with df = 22 for a left-tailed test.', tpl:T.tone, p:{df:22, a:0.01, side:'left'}},
 {id:'x8', topic:'dirx', src:'Exercise 5.1 Q7 (book framing)', q:'Heart rate: x̄ = 69, μ₀ = 72, S = 6.5, n = 25. Left-tailed test at 5% (H₁: μ &lt; 72): reject or do not reject?', tpl:T.tdir, p:{xb:69, mu:72, S:6.5, n:25, a:0.05, side:'left'}},
 {id:'x9', topic:'dirx', src:'Exercise 5.1 Q5 (book framing)', q:'Bulbs: x̄ = 1997, μ₀ = 2000, S = 12.40, n = 64. Left-tailed test at 1%: reject or do not reject?', tpl:T.tdir, p:{xb:1997, mu:2000, S:Q5S, n:64, a:0.01, side:'left', notes:['No row 63 in the table: the nearest smaller row 60 is used (df 63 exactly gives −2.387)']}},
 {id:'x10', topic:'dirx', src:'Exercise 5.1 Q4 (one-tailed)', q:'Shoes: x̄ = 17, μ₀ = 15, S = 5.5, n = 30. IF the test were right-tailed at 5% (H₁: μ > 15), what would the decision be?', tpl:T.tdir, p:{xb:17, mu:15, S:5.5, n:30, a:0.05, side:'right', notes:['The question fixes a TWO-tailed test, where H₀ is not rejected — the choice of tails can change the decision.']}},
 // ----- book extras: t-test for two independent groups
 {id:'w1', topic:'two', src:'Book §5.3.3 (farms)', q:'Country A: mean farm 191 acres (s = 38, n = 8); country B: 199 acres (s = 12, n = 10). Unequal variances. Find t.', tpl:T.two, p:{x1:191, s1:38, n1:8, x2:199, s2:12, n2:10, ask:'t',
   notes:[SLIP('the Step 3 formula prints s₁/n₁ + s₂/n₂ without the squares, though the numbers use 38²/8 + 12²/10.')]}},
 {id:'w2', topic:'two', src:'Book §5.3.3 (farms, slip)', q:'Same farms. Are the mean farm sizes different at α = 0.05? Reject or do not reject H₀?', tpl:T.two, p:{x1:191, s1:38, n1:8, x2:199, s2:12, n2:10, ask:'dec',
   notes:[SLIP('the book prints the critical values as "−2.365 and −2.365"; they are ±2.365. (The long Welch formula gives df ≈ 8.1; the smaller-df rule is on the safe side.)')]}},
 {id:'w3', topic:'two', src:'Notes', q:'Group A: 12, 15, 14, 10, 13, 14; group B: 9, 11, 10, 12, 8, 10. Equal variances. Find the pooled t.', tpl:T.twoP, p:{xs1:[12, 15, 14, 10, 13, 14], xs2:[9, 11, 10, 12, 8, 10], ask:'t'}},
 {id:'w4', topic:'two', src:'Notes', q:'Same groups. Decision at 5%?', tpl:T.twoP, p:{xs1:[12, 15, 14, 10, 13, 14], xs2:[9, 11, 10, 12, 8, 10], ask:'dec'}},
 {id:'w5', topic:'two', src:'Book §5.3.3', q:`"Boys will have higher Mathematics scores than girls." Using the book's two-group form, the hypotheses are${OPTS(['H₀: μ₁ ≠ μ₂, H₁: μ₁ = μ₂', 'H₀: μ₁ = μ₂, H₁: μ₁ ≠ μ₂', 'H₀: x̄₁ = x̄₂, H₁: x̄₁ ≠ x̄₂', 'H₀: μ₁ > μ₂, H₁: μ₁ = μ₂'])}`, ...O('H₀ and H₁', 'b', ['H₀: the two population means are equal (no difference)', 'H₁: they are not equal (the book\'s form; "higher" would make it one-tailed)'])},
];
const TOPICS = {pop:'Population & sample', samp:'Random & systematic sampling', bias:'Representative & biased', par:'Parameter, statistic, error', dist:'Sampling distribution & CLT', ci:'Confidence intervals', hyp:'Hypotheses & df', ttab:'t-table (two-tailed)', ttest:'One-sample t-test', dirx:'One-tailed tests (extra)', two:'Two-group t-test (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const CTX = [{w:'A machine should fill bottles with', mu:500, u:'ml', d:1}, {w:'Biscuit packets should weigh', mu:200, u:'g', d:1}, {w:'A brand claims its bulbs last', mu:1200, u:'hours', d:0},
  {w:'A survey claims students sleep', mu:8, u:'hours', d:2}, {w:'The long-run rainfall of a town is', mu:40, u:'inches', d:1}, {w:'The average score in a mock test is', mu:60, u:'marks', d:1}, {w:'A courier claims a mean delivery time of', mu:48, u:'hours', d:1}];
const CTXR = [{w:'Hours of sleep of', mu:8, lo:5, hi:10}, {w:'Marks (out of 20) of', mu:12, lo:6, hi:19}, {w:'Minutes taken to reach school by', mu:25, lo:12, hi:40}, {w:'Daily study hours of', mu:5, lo:2, hi:9}];
const GEN = {
  pop(){ if (Math.random() < 0.5){ const N = rnd(5, 14), n = rnd(2, Math.min(4, N - 2)); return {q:`How many different simple random samples of size ${n} can be drawn (without replacement) from a population of ${N}?`, tpl:T.comb, p:{N, n}}; }
    const N = pick([20, 25, 40, 50, 60, 80, 100, 120]), n = pick([2, 4, 5, 8, 10].filter(x => x < N / 2)), one = Math.random() < 0.4;
    return {q:one ? `${n} of ${N} members are chosen at random, one draw at a time. What is the chance that a particular member is picked on one draw?` : `A simple random sample of ${n} is taken from ${N} members. What is the chance that a particular member is in the sample?`, tpl:T.chance, p:{N, n, one}}; },
  samp(){ if (Math.random() < 0.55){ const n = rnd(4, 12), k = rnd(2, 12), N = n * k, r = rnd(1, k); return {q:`${N} members are listed in order. Draw a systematic random sample of ${n} if the random start is ${r}.`, tpl:T.sys, p:{N, n, r}}; }
    const N = rnd(30, 95), n = rnd(4, 6), seq = shuffle(Array.from({length:N}, (_, i) => i + 1)).slice(0, n);   // n different members …
    seq.splice(2, 0, seq[0]); seq.splice(rnd(1, seq.length - 1), 0, rnd(N + 1, 99)); seq.push(rnd(1, 99), rnd(1, 99));   // … with a repeat and an out-of-range number before the last one, and two unused at the end
    return {q:`Members are numbered 01 to ${N}. Draw a simple random sample of ${n} using the random numbers ${seq.map(p2).join(' ')}.`, tpl:T.rnt, p:{N, n, seq}}; },
  bias(){ const i = rnd(0, BIAS.length - 1); return {q:`${BIAS[i][0]} Biased or unbiased?`, tpl:T.bias, p:{i}}; },
  par(){ const N = rnd(5, 8), pop = Array.from({length:N}, () => rnd(10, 60)), k = rnd(2, 4), smp = shuffle(pop).slice(0, k);
    return {q:`A population: ${pop.join(', ')}. A sample: ${smp.join(', ')}. Find the sampling error x̄ − μ.`, tpl:T.serr, p:{pop, smp}}; },
  dist(){ if (Math.random() < 0.6){ const n = pick([4, 9, 16, 25, 36, 49, 64, 81, 100, 144]), sigma = rnd(2, 40); return {q:`A population has σ = ${sigma}. Find the standard error of the mean for samples of size ${n}.`, tpl:T.se, p:{sigma, n}}; }
    const e = pick([0.5, 1, 1.5, 2, 2.5, 4]), sigma = e * rnd(2, 12); return {q:`σ = ${sigma}. How large a sample gives a standard error of ${e}?`, tpl:T.seN, p:{sigma, e}}; },
  ci(){ if (Math.random() < 0.55){ const pct = Math.random() < 0.5, est = pct ? rnd(20, 70) : rnd(20, 900) / 10, m = pct ? rnd(2, 6) : rnd(2, 40) / 10, lvl = pick([90, 95, 99]);
      return {q:`A ${lvl}% confidence interval is ${est}${pct ? '%' : ''} ± ${m}${pct ? '%' : ''}. Write the interval.`, tpl:T.ci, p:{est, m, lvl, u:pct ? '%' : ''}}; }
    const lo = rnd(10, 400), hi = lo + 2 * rnd(2, 60), lvl = pick([90, 95, 99]); return {q:`A ${lvl}% confidence interval for μ is ${lo} to ${hi}. Find the point estimate and the margin of error.`, tpl:T.ciBack, p:{lo, hi, lvl}}; },
  hyp(){ if (Math.random() < 0.45){ const n = rnd(5, 60); return {q:`A one-sample t-test uses ${n} observations. Find the degrees of freedom.`, tpl:T.df, p:{n}}; }
    const n = rnd(4, 7), m = rnd(5, 40), xs = Array.from({length:n - 1}, () => m + rnd(-6, 6)); return {q:`${n} numbers have mean ${m}. ${n - 1} of them are ${xs.join(', ')}. Find the last number (it is not free to vary).`, tpl:T.dfLast, p:{xs, m}}; },
  ttab(){ const a = pick([0.10, 0.05, 0.05, 0.02, 0.01]), useN = Math.random() < 0.4, df = Math.random() < 0.7 ? rnd(1, 30) : pick([34, 40, 45, 50, 63, 75, 99, 150]);
    return useN ? {q:`Two-tailed t-test with n = ${df + 1} at α = ${a}. Find the critical values.`, tpl:T.tcrit, p:{n:df + 1, a}} : {q:`Find the critical t values for a two-tailed test with df = ${df} at α = ${a}.`, tpl:T.tcrit, p:{df, a}}; },
  ttest(){ if (Math.random() < 0.3){ const C0 = pick(CTXR);
      for (;;){ const n = rnd(5, 10), sh = rnd(-4, 4), xs = Array.from({length:n}, () => clamp(C0.mu + sh + rnd(-3, 3), C0.lo, C0.hi)), ask = pick(['t', 'dec']), a = 0.05;
        if (ssq(xs) === 0) continue; const S = sdS(xs), q = tTest(mean(xs), C0.mu, S, n, a); if (!isFinite(q.t) || Math.abs(Math.abs(q.t) - q.c) < 0.06) continue;
        return {q:`${C0.w} ${n} students: ${xs.join(', ')}. The claimed mean is ${C0.mu}. ${ask === 't' ? 'Find t.' : `Test H₀: μ = ${C0.mu} against H₁: μ ≠ ${C0.mu} at 5%: reject or do not reject?`}`, tpl:T.traw, p:{xs, mu:C0.mu, ask, a}}; } }
    const C0 = pick(CTX);
    for (;;){ const n = rnd(6, 40), S = +(C0.mu * rnd(2, 10) / 100).toFixed(C0.d), xb = +(C0.mu + (Math.random() * 8 - 4) * S / Math.sqrt(n)).toFixed(C0.d), a = pick([0.05, 0.05, 0.01]), ask = pick(['t', 't', 'dec']);
      if (!(S > 0) || xb === C0.mu) continue; const q = tTest(xb, C0.mu, S, n, a); if (Math.abs(Math.abs(q.t) - q.c) < 0.06) continue;
      return {q:`${C0.w} ${C0.mu} ${C0.u}. A sample of ${n} gives x̄ = ${xb} ${C0.u} and S = ${S} ${C0.u}. ${ask === 't' ? 'Find t.' : `Test H₀: μ = ${C0.mu} against H₁: μ ≠ ${C0.mu} at α = ${a}: reject or do not reject?`}`, tpl:T.ttest, p:{xb, mu:C0.mu, S, n, a, ask, u:C0.u}}; } },
  dirx(){ const side = pick(['left', 'right']), df = Math.random() < 0.75 ? rnd(1, 30) : pick([40, 60, 120]), a = pick(ONE);
    return {q:`Find the critical t value for a ${side}-tailed test with df = ${df} at α = ${a}.`, tpl:T.tone, p:{df, a, side}}; },
  two(){ const n1 = rnd(6, 20), n2 = rnd(6, 20), x1 = rnd(40, 90), x2 = x1 + rnd(1, 12) * pick([-1, 1]), s1 = rnd(3, 15), s2 = rnd(3, 15);
    return {q:`Group 1: x̄₁ = ${x1}, s₁ = ${s1}, n₁ = ${n1}. Group 2: x̄₂ = ${x2}, s₂ = ${s2}, n₂ = ${n2}. Variances unequal. Find t.`, tpl:T.two, p:{x1, s1, n1, x2, s2, n2, ask:'t'}}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, EXTRA[topic] ? {title:NOT} : {}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'The population in a study is', opts:['the whole group we want to draw conclusions about', 'the part of the group actually studied', 'the people who agree to answer', 'any group of 30 or more'], a:0, why:'The part actually studied is the sample.'},
 {q:'A census differs from a sample survey because a census', opts:['covers every member of the population', 'is always cheaper', 'uses random numbers', 'has a margin of error'], a:0, why:'A sample survey studies only a selected part.'},
 {q:'N = 120, systematic sample of n = 8. The sampling interval is', opts:['15', '8', '120', '960'], a:0, why:'k = N/n = 120/8.'},
 {q:'12 students by roll number, random start 2, every 3rd student. The sample is', opts:['2, 5, 8, 11', '3, 6, 9, 12', '2, 4, 6, 8', '1, 4, 7, 10'], a:0, why:'Start at 2 and keep adding 3 (the book\'s example).'},
 {q:'Which is a probability (unbiased) sampling method?', opts:['systematic random sampling', 'convenience sampling', 'voluntary response', 'choosing your friends'], a:0, why:'Randomisation gives every member an equal chance.'},
 {q:'A radio phone-in poll suffers mainly from', opts:['voluntary response bias', 'undercoverage only', 'no bias', 'sampling error only'], a:0, why:'Listeners choose themselves; strong views dominate.'},
 {q:'Dialling numbers from a landline directory leaves out homes without a listed landline. This is', opts:['undercoverage', 'response bias', 'voluntary response', 'a census'], a:0, why:'Part of the population can never be chosen.'},
 {q:'"Don\'t you agree the fees are too high?" in a survey causes', opts:['response bias', 'undercoverage', 'convenience bias', 'no bias'], a:0, why:'A leading question pushes the answer.'},
 {type:'Assertion–Reason', q:'<b>A:</b> An online poll with 10,000 replies can still be biased. <b>R:</b> Voluntary response samples over-represent people with strong views.', opts:AR, a:0, why:'Size does not cure bias; R is the reason.'},
 {q:'Which pair of symbols stands for population parameters?', opts:['μ and σ', 'x̄ and S', 'x̄ and σ', 'μ and S'], a:0, why:'Greek letters for the population, English letters for the sample.'},
 {q:'The SD of the marks of 40 students picked from 3 lakh candidates is a', opts:['statistic', 'parameter', 'census value', 'hypothesis'], a:0, why:'It is computed from a sample.'},
 {q:'μ = 64 and a sample mean is 61.8. The sampling error is', opts:['−2.2', '2.2', '61.8', '−64'], a:0, why:'Sampling error = x̄ − μ, and it can be negative.'},
 {q:'σ = 20, n = 25. The standard error of the mean is', opts:['4', '0.8', '20', '100'], a:0, why:'σ/√n = 20/5.'},
 {q:'To halve the standard error, the sample size must be', opts:['multiplied by 4', 'doubled', 'halved', 'multiplied by √2'], a:0, why:'SE ∝ 1/√n; √4 = 2.'},
 {q:'The Central Limit Theorem says that for large n the sampling distribution of x̄', opts:['is approximately normal, whatever the population shape', 'has the same shape as the population', 'is always flat', 'has SD σ'], a:0, why:'Its mean is μ and its SD is σ/√n.'},
 {q:'The book considers a sample size sufficient for the CLT when n is at least', opts:['30', '5', '100', '1000'], a:0, why:'n ≥ 30 is the usual rule.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The standard error decreases as the sample size increases. <b>R:</b> SE = σ/√n.', opts:AR, a:0, why:'n in the denominator explains A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The mean of all possible sample means equals μ. <b>R:</b> Every sample mean equals μ.', opts:AR, a:2, why:'Sample means vary; only their average is μ.'},
 {q:'A poll: candidate A will get 30% of the vote, margin of error 5%, 95% confidence. This means', opts:['we are 95% confident A gets 25% to 35%', 'A gets exactly 30%', '95% of voters chose A', 'A gets 25% or 35%'], a:0, why:'CI = statistic ± margin.'},
 {q:'A 95% CI for μ is 100 to 300. The point estimate and margin of error are', opts:['200 and 100', '100 and 300', '200 and 200', '95 and 5'], a:0, why:'Midpoint 200; half-width 100.'},
 {q:'A 95% confidence interval means that', opts:['about 95 of every 100 intervals made this way contain μ', '95% of the data lie inside it', 'μ changes 95% of the time', 'the sample mean is 95% right'], a:0, why:'It is about the method and the mean μ, not single values.'},
 {q:'The null hypothesis always contains', opts:['an equality (=)', 'the sign ≠', 'the sample mean x̄', 'the word "better"'], a:0, why:'H₀ is the "no difference" statement.'},
 {q:'A non-directional alternative hypothesis is written', opts:['H₁: μ ≠ μ₀', 'H₁: μ > μ₀', 'H₁: μ < μ₀', 'H₁: μ = μ₀'], a:0, why:'≠ ⇒ a two-tailed test (the syllabus form).'},
 {q:'Which pair is correctly framed?', opts:['H₀: μ = 50, H₁: μ ≠ 50', 'H₀: x̄ = 50, H₁: x̄ ≠ 50', 'H₀: μ ≠ 50, H₁: μ = 50', 'H₀: μ = 50, H₁: μ = 55'], a:0, why:'Hypotheses are about μ; H₀ has "="; H₁ covers all other values.'},
 {q:'A one-sample t-test on 15 observations has degrees of freedom', opts:['14', '15', '16', '13'], a:0, why:'df = n − 1.'},
 {q:'30 seats, 30 students: the degrees of freedom are', opts:['29', '30', '31', '1'], a:0, why:'The last student has no choice (the book\'s example).'},
 {q:'Two-tailed test, α = 0.05, df = 4. The critical values are', opts:['±2.776', '±2.132', '±4.604', '±1.960'], a:0, why:'Row 4, "Area in Two Tails" 0.05.'},
 {q:'Two-tailed test, α = 0.10, df = 18. The critical values are', opts:['±1.734', '±1.330', '±2.101', '±2.552'], a:0, why:'Two tails 0.10 = one tail 0.05 column. 1.330 is the one-tail 0.10 value.'},
 {q:'The one-sample t statistic is', opts:['(x̄ − μ₀) ÷ (S/√n)', '(x̄ − μ₀) ÷ S', '(x̄ − μ₀) × √n', 'S/√n'], a:0, why:'Difference ÷ standard error.'},
 {type:'Case study', q:'Rainfall 8, 5, 7, 5, 6 inches against 8 inches: t = −3.09, df = 4, two-tailed 5% value ±2.776. The decision is', opts:['reject H₀', 'do not reject H₀', 'accept H₁ only if t > 0', 'cannot decide'], a:0, why:'|t| = 3.09 > 2.776.'},
 {type:'Case study', q:'Shoes: t = 1.99 with df = 29, two-tailed 5% value ±2.045. The decision is', opts:['do not reject H₀ — the claim is not supported', 'reject H₀ — the claim is supported', 'reject H₀ because t > 0', 'accept H₁'], a:0, why:'1.99 < 2.045. (The book key says "Yes" — a slip.)'},
 {type:'Case study', q:'x̄ = 52, μ₀ = 50, S = 4, n = 16 at 5%. Then', opts:['t = 2.00 < 2.131 ⇒ do not reject H₀', 't = 2.00 > 2.131 ⇒ reject H₀', 't = 0.5 ⇒ do not reject', 't = 8 ⇒ reject'], a:0, why:'SE = 4/4 = 1; df 15 ⇒ 2.131.'},
 {type:'Assertion–Reason', q:'<b>A:</b> t = −2.9 with df = 12 rejects H₀ at 5% (two-tailed). <b>R:</b> H₀ is rejected only when t is greater than the table value.', opts:AR, a:2, why:'Compare |t| = 2.9 with 2.179; a large negative t also rejects.'},
 {q:'The t-test is used when', opts:['σ is unknown and the population is roughly normal', 'σ is known and n is huge', 'there is no sample', 'the data are names'], a:0, why:'S estimates σ; the t-distribution allows for that.'},
 {q:'Compared with the normal curve, the t-curve', opts:['has heavier tails and approaches the normal as df grows', 'is skewed', 'is taller in the middle', 'is the same for every df'], a:0, why:'So its critical values are larger (2.776 at df 4 against 1.96).'},
 {q:'A level of significance α = 0.05 means', opts:['a 5% risk of rejecting a true H₀', 'a 95% chance H₀ is false', 'that 5% of the sample is wrong', 'df = 5'], a:0, why:'α is the size of the rejection region.'},
 {q:'(Book extra) The right-tailed critical value for α = 0.05, df = 16 is', opts:['+1.746', '+2.120', '−1.746', '+2.583'], a:0, why:'One tail 0.05, row 16. Not in the 2026-27 exam.'},
 {q:'(Book extra) A t-test for two independent groups compares', opts:['the means of two groups', 'a sample mean with a fixed value', 'two variances only', 'two medians'], a:0, why:'H₀: μ₁ = μ₂. Not in the 2026-27 exam.'},
];

/* ---------- which-idea trainer ---------- */
const WOPTS = ['Simple random sampling', 'Systematic sampling (k = N/n)', 'Biased sample — name the bias', 'Parameter or statistic', 'Standard error σ/√n · CLT', 'Confidence interval', 'Frame H₀, H₁ · df', 'One-sample t-test'];
const WITEMS = [
 ['Pick 10 of 50 students by drawing names from a box.', 0, 'Lottery method: every sample equally likely.'], ['From a list of 600 students, every 20th after a random start.', 1, 'Fixed interval k after a random start.'],
 ['A TV channel asks viewers to SMS their vote.', 2, 'Voluntary response bias.'], ['"Mean age of all 1,200 employees, from the bank\'s records."', 3, 'Whole population ⇒ parameter.'],
 ['How much do means of samples of 36 scatter if σ = 12?', 4, 'SE = 12/√36 = 2.'], ['"30% ± 5% at 95% confidence" — explain.', 5, 'Statistic ± margin at a confidence level.'],
 ['A claim says bulbs last 2000 hours on average. Write the hypotheses.', 6, 'H₀: μ = 2000, H₁: μ ≠ 2000.'], ['25 people after aerobics: mean 69, S = 6.5. Different from 72?', 7, 't = (69 − 72)/(6.5/5).'],
 ['Number students 01–80; read a random-number table, skip numbers above 80 and repeats.', 0, 'Random-number method of simple random sampling.'], ['Every 5th student entering the gate is asked about a favourite sport.', 1, 'A regular interval.'],
 ['Only students whose roll numbers end in 2 are chosen.', 2, 'Others have no chance: biased.'], ['Why do sample means look bell-shaped for n ≥ 30, even for a skewed population?', 4, 'The Central Limit Theorem.'],
 ['5 numbers have mean 10: how many can be chosen freely?', 6, 'df = n − 1 = 4.'], ['Rainfall 8, 5, 7, 5, 6 inches against a long-run 8 inches.', 7, 'Raw data ⇒ x̄, S, then t with df 4.'],
 ['SD of the marks of 40 students picked from 3 lakh candidates.', 3, 'From a sample ⇒ statistic.'], ['Estimate 3.2 h, margin 0.4 h: write the interval.', 5, '2.8 h to 3.6 h.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) && $('#' + id).value !== '' ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
const stat = (lbl, v, c = '') => `<div class="stat ${c}"><span>${lbl}</span><b>${v}</b></div>`;

/* ----- SVG helpers ----- */
function tCurve({df, c = null, tails = 'two', t = null, W = 500, H = 240, normal = true}){
  const X0 = -4.5, X1 = 4.5, L = 14, R = 14, T0 = 28, B = 48, ym = 0.42, f = x => tpdf(x, df);
  const X = v => L + (clamp(v, X0, X1) - X0) / (X1 - X0) * (W - L - R), Y = v => H - B - v / ym * (H - B - T0);
  const pts = (a, b) => { const p = []; for (let i = 0; i <= 80; i++){ const x = a + (b - a) * i / 80; p.push(`${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`); } return p.join(' '); };
  const area = (a, b, col, op) => b > a ? `<polygon points="${X(a).toFixed(1)},${Y(0)} ${pts(a, b)} ${X(b).toFixed(1)},${Y(0)}" style="fill:${col};opacity:${op}"/>` : '';
  let g = '';
  if (c != null){ const cc = Math.min(c, X1);
    if (tails === 'two'){ g += area(-cc, cc, 'var(--pos)', 0.12) + area(X0, -cc, 'var(--neg)', 0.35) + area(cc, X1, 'var(--neg)', 0.35); }
    else if (tails === 'left'){ g += area(-cc, X1, 'var(--pos)', 0.12) + area(X0, -cc, 'var(--neg)', 0.35); }
    else { g += area(X0, cc, 'var(--pos)', 0.12) + area(cc, X1, 'var(--neg)', 0.35); } }
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/>`;
  [-4, -3, -2, -1, 0, 1, 2, 3, 4].forEach(v => g += `<line x1="${X(v)}" x2="${X(v)}" y1="${Y(0)}" y2="${Y(0) + 4}" style="stroke:var(--ink)"/><text x="${X(v)}" y="${Y(0) + 16}" text-anchor="middle" style="font-size:12px">${v < 0 ? '−' + -v : v}</text>`);
  if (normal){ const np = []; for (let i = 0; i <= 80; i++){ const x = X0 + (X1 - X0) * i / 80; np.push(`${X(x).toFixed(1)},${Y(npdf(x)).toFixed(1)}`); } g += `<path d="M${np.join(' L')}" fill="none" style="stroke:var(--muted);stroke-width:1.3" stroke-dasharray="5 4"/>`; }
  g += `<path d="M${pts(X0, X1).split(' ').join(' L')}" fill="none" style="stroke:var(--accent);stroke-width:2.2"/>`;
  if (c != null){ const cs = tails === 'two' ? [-c, c] : tails === 'left' ? [-c] : [c];
    cs.forEach(v => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${Y(0)}" y2="${Y(0.3)}" style="stroke:var(--neg);stroke-width:1.4" stroke-dasharray="4 3"/><text x="${X(v)}" y="${Y(0) + 33}" text-anchor="${(v < 0) !== (Math.abs(v) > X1) ? 'end' : 'start'}" style="fill:var(--neg);font-weight:600;font-size:13px">${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(3)}${Math.abs(v) > X1 ? ' (off the chart)' : ''}</text>`; });
    if (tails !== 'right') g += `<text x="${X(-4.1)}" y="${Y(0.13)}" text-anchor="start" style="fill:var(--neg);font-family:var(--f-body);font-size:13px">reject</text>`;
    if (tails !== 'left') g += `<text x="${X(4.1)}" y="${Y(0.13)}" text-anchor="end" style="fill:var(--neg);font-family:var(--f-body);font-size:13px">reject</text>`;
    g += `<text x="${X(tails === 'two' ? 0 : tails === 'left' ? 0.9 : -0.9)}" y="${Y(0.16)}" text-anchor="middle" style="fill:var(--pos);font-family:var(--f-body);font-weight:600;font-size:13px">do not reject H₀</text>`; }
  if (t != null && isFinite(t)){ const x = X(t), off = Math.abs(t) > X1, anc = t < -3 ? 'start' : t > 3 ? 'end' : 'middle';
    g += `<line x1="${x}" x2="${x}" y1="${Y(0)}" y2="${T0 - 6}" style="stroke:var(--a1);stroke-width:2.4"/><circle cx="${x}" cy="${Y(0)}" r="4.5" style="fill:var(--a1)"/><text x="${x + (anc === 'start' ? 4 : anc === 'end' ? -4 : 0)}" y="${T0 - 11}" text-anchor="${anc}" style="fill:var(--a1);font-weight:600;font-size:14px">t = ${t2s(t)}${off ? (t < 0 ? ' ◂ off the chart' : ' off the chart ▸') : ''}</text>`; }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="t distribution, df ${df}">${g}</svg>`;
}
function barsSVG(bars, o){ const W = o.W || 540, H = o.H || 210, L = 44, R = 14, T0 = 16, B = 38, X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - v / o.ymax * (H - B - T0);
  let g = ''; niceTicks(0, o.ymax, 4).filter(t => t <= o.ymax).forEach(t => g += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${o.yfmt ? o.yfmt(t) : fmt(t, 2)}</text>`);
  bars.forEach(b => g += `<rect x="${(X(b.a) + 0.5).toFixed(1)}" y="${Y(b.h).toFixed(1)}" width="${Math.max(0.8, X(b.b) - X(b.a) - 1).toFixed(1)}" height="${Math.max(0, Y(0) - Y(b.h)).toFixed(1)}" style="fill:${b.col || 'var(--accent)'};opacity:.72"><title>${b.tip || ''}</title></rect>`);
  niceTicks(o.x0, o.x1, 7).filter(t => t >= o.x0 && t <= o.x1).forEach(t => g += `<text x="${X(t)}" y="${H - B + 16}" text-anchor="middle">${fmt(t, 2)}</text>`);
  g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${L}" x2="${L}" y1="${T0}" y2="${Y(0)}"/>`;
  if (o.curve) g += `<path d="${o.curve.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(Math.min(p[1], o.ymax)).toFixed(1)}`).join('')}" fill="none" style="stroke:var(--a1);stroke-width:2"/>`;
  if (o.vline != null) g += `<line x1="${X(o.vline)}" x2="${X(o.vline)}" y1="${T0}" y2="${Y(0)}" style="stroke:var(--neg);stroke-width:1.6" stroke-dasharray="5 4"/><text x="${X(o.vline) + 4}" y="${T0 + 10}" style="fill:var(--neg);font-weight:600">μ = ${fmt(o.vline, 3)}</text>`;
  if (o.xl) g += `<text class="axlbl" x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">${o.xl}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="${o.aria || 'histogram'}">${g}</svg>`; }

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 7 · Unit V Inferential Statistics · 5 marks</div>
  <h2>Inferential statistics: from a sample to the whole population</h2>
  <p class="big-idea"><b>The big idea:</b> we can rarely measure everyone, so we study a <b>sample</b> and draw conclusions about the <b>population</b>. That works only if the sample is <b>random</b> (no bias). Sample means wobble from sample to sample — the <b>sampling distribution</b> shows how much (standard error σ/√n) and the <b>Central Limit Theorem</b> says the wobble is bell-shaped. The <b>t-test</b> then asks: is the gap between x̄ and a claimed μ₀ bigger than that wobble? If |t| is beyond the table value, <b>reject H₀</b>.</p>
  <div class="map">
   <button class="mapcard" data-go="sample"><span class="q">Sampling</span><span class="t">Draw simple random and systematic samples from numbered answer sheets; see biased plans fail.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="dist"><span class="q">Sampling distribution</span><span class="t">Draw thousands of samples; watch the histogram of x̄ turn into a bell (CLT), with SE = σ/√n.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ci"><span class="q">Confidence intervals</span><span class="t">Estimate ± margin; watch how often 95% intervals catch the true mean.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="hyp"><span class="q">Hypotheses &amp; df</span><span class="t">Frame H₀ and a non-directional H₁; spot wrong ones; see why df = n − 1.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ttest"><span class="q">t-test stepper</span><span class="t">Data or summary → hypotheses, t, df, table value, decision, sentence — one step at a time.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ttable"><span class="q">t-table reader</span><span class="t">The full table; pick df and α, see the row, the column and the shaded tails.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">One-tailed tests and the two-group t-test — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} questions: every book example, activity and Exercise 5.1 question + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right.</li><li>Take the quiz; read every reason, even for the ones you got right.</li><li>Answer formats: t to 2 decimals <code>-3.09</code>; decisions <code>reject</code> or <code>do not reject</code> (also <code>accept</code>, <code>not rejected</code>); critical values <code>±2.776</code>; lists <code>2, 5, 8, 11</code>; two answers <code>6.2, 1.30</code>; words <code>parameter, statistic</code> or <code>biased</code>; options <code>b</code>.</li></ol>
  <p class="note">2026-27 syllabus, Unit V (5 marks): population and sample, simple random and systematic random sampling, representative and biased samples, parameter and statistic, statistical significance and inference, sampling distribution (by simulation), Central Limit Theorem, hypotheses (non-directional only), degrees of freedom, the one-sample t-test. Directional (one-tailed) hypotheses and the t-test for two groups are in the book only ${NOT}.</p></section>`;

/* ----- sampling ----- */
function rng(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const popMarks = N => { const r = rng(7 + N); return Array.from({length:N}, (_, i) => Math.max(15, Math.min(99, Math.round(82 - 32 * i / (N - 1) + (r() + r() + r() - 1.5) * 16)))); };
const SPM = {srs:'Simple random (lottery)', rnt:'Simple random (random-number table)', sys:'Systematic random', conv:'Convenience: top n sheets of the pile', end2:'Only roll numbers ending in 2'};
let SPH = [];
RD.sample = () => `
 <section class="panel"><h2>Population, sample, census</h2>
  <p class="big-idea"><b>Population</b> = the whole group we want to know about (size N). <b>Sample</b> = the part we actually study (size n &lt; N). A <b>census</b> covers everyone; a <b>sample survey</b> a part. We sample because the population is too big, testing destroys the item, or we need the answer quickly and cheaply.</p>
  ${table(['', 'Census', 'Sample survey'], [['Covers', 'every member', 'a selected part'], ['Example', 'Census of India (every 10 years)', 'NSSO surveys, exit polls, TV ratings'], ['Cost and time', 'very high', 'low, quick'], ['Use when', 'small population, full detail needed', 'large population, destructive tests']], {txt:true})}</section>
 <section class="panel"><h2>Draw a sample from N answer sheets</h2>
  <p class="lede">The sheets are numbered 1 to N in the order they were handed in — the quickest (often the strongest) students finish first, so the marks drift down the pile. Choose a method, draw, and compare x̄ with the population mean μ.</p>
  <div class="ctrl"><label>N <input type="range" id="spN" min="20" max="99" value="60"><span class="val" id="spNv">60</span></label><label>n <input type="range" id="spn" min="2" max="30" value="6"><span class="val" id="spnv">6</span></label>
   <label style="min-width:0;max-width:100%">method <select id="spM" style="min-width:0;max-width:100%">${Object.entries(SPM).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><label>systematic start ${nIn('spR', '', 60, 'min="1" placeholder="auto"')}</label></div>
  <div class="actions"><button class="btn primary" id="spGo">Draw a sample</button><button class="btn" id="spClr">Clear history</button></div>
  <div id="spGrid"></div><div id="spOut"></div></section>
 <section class="panel"><h2>More than one sample from the same population</h2>
  <p class="note">Every new sample gives a different x̄ — that is <b>sampling error</b> (x̄ − μ). Random methods scatter around μ; a biased method misses in the same direction again and again.</p><div id="spHist"></div></section>`;
function spGrid(N, sel){ return `<div class="sgrid" style="grid-template-columns:repeat(10,minmax(0,1fr))">${Array.from({length:N}, (_, i) => `<div class="sc ${sel.includes(i + 1) ? 'inA' : ''}">${i + 1}</div>`).join('')}</div>`; }
function spDraw(save){
  const N = clamp(Math.round(val('spN', 60)), 20, 99), n = clamp(Math.round(val('spn', 6)), 2, Math.min(30, N - 1)), m = $('#spM').value, X = popMarks(N), mu = mean(X);
  $('#spNv').textContent = N; $('#spnv').textContent = n;
  let ch = [], st = [];
  if (m === 'srs'){ ch = shuffle(Array.from({length:N}, (_, i) => i + 1)).slice(0, n); st = [`Write 1 to ${N} on ${N} identical slips, mix well and draw ${n} without looking (lottery method)`, `Drawn: ${ch.join(', ')}`, `Every one of the <sup>${N}</sup>C<sub>${n}</sub> possible samples was equally likely ⇒ <b>unbiased</b>`]; }
  if (m === 'rnt'){ const seq = [], log = []; let g = 0; while (ch.length < n && g++ < 400){ const x = rnd(0, 99); seq.push(x); if (x >= 1 && x <= N && !ch.includes(x)){ ch.push(x); log.push(`<b>${p2(x)}</b>✓`); } else log.push(`<s>${p2(x)}</s>`); }
    st = [`Number the sheets 01 to ${N}. Read two-digit random numbers in order; keep 01–${N}; skip 00, numbers above ${N} and repeats`, `Random numbers: ${log.join(' ')}`, `Chosen: ${ch.join(', ')} ⇒ simple random sample, <b>unbiased</b>`]; }
  if (m === 'sys'){ const k = Math.floor(N / n), r0 = Math.round(val('spR', 0)), r = r0 >= 1 && r0 <= k ? r0 : rnd(1, k); ch = Array.from({length:n}, (_, i) => r + k * i);
    st = [`Sampling interval k = N/n = ${N}/${n}${N % n ? ` = ${fmt(N / n, 2)}, not whole ⇒ take k = ${k}` : ` = ${k}`}`, `Random start r = ${r} (between 1 and ${k})${r0 && r0 !== r ? ` — your start ${r0} is outside 1…${k}, so a random one was used` : ''}`, `Every ${k}th sheet: ${ch.join(', ')} ⇒ systematic random sample, <b>unbiased</b>`]; }
  if (m === 'conv'){ ch = Array.from({length:n}, (_, i) => i + 1); st = [`Take the top ${n} sheets of the pile — the easiest to reach`, `Chosen: ${ch.join(', ')}`, `Sheets lower in the pile had NO chance ⇒ <b>biased</b> (convenience); here the early, stronger finishers push x̄ up`]; }
  if (m === 'end2'){ ch = Array.from({length:N}, (_, i) => i + 1).filter(i => i % 10 === 2); st = [`Choose only the roll numbers ending in 2 (the book's example)`, `Chosen: ${ch.join(', ')} (n = ${ch.length})`, `Students with other roll numbers had no chance ⇒ <b>not</b> simple random sampling, <b>biased</b>`]; }
  const xs = ch.map(i => X[i - 1]), xb = mean(xs), biased = m === 'conv' || m === 'end2';
  $('#spGrid').innerHTML = spGrid(N, ch);
  $('#spOut').innerHTML = `<div class="grid2"><div>${steps(st, false)}</div><div>${table(['sheet', ...ch.slice(0, 12)], [['marks', ...xs.slice(0, 12)]], {firstTxt:true})}${ch.length > 12 ? '<p class="note">(first 12 shown)</p>' : ''}
   <div class="stats-row" style="margin-top:8px">${stat('population mean μ (all ' + N + ')', fmt(mu, 2), 'acc')}${stat('sample mean x̄ (' + ch.length + ')', fmt(xb, 2), 'a1')}${stat('sampling error x̄ − μ', (xb - mu > 0 ? '+' : '') + fmt(xb - mu, 2), biased ? 'a3' : 'a2')}</div></div></div>`;
  if (save){ SPH.push({m, N, n:ch.length, xb, mu, biased}); if (SPH.length > 60) SPH.shift(); }
  spHist(N, mu);
}
function spHist(N, mu){ const H = SPH.filter(h => h.N === N); if (!H.length){ $('#spHist').innerHTML = '<p class="note">Draw a few samples (try each method several times) to fill this strip.</p>'; return; }
  const W = 540, Hh = 120, lo = 30, hi = 90, X = v => 30 + (clamp(v, lo, hi) - lo) / (hi - lo) * (W - 60);
  let g = `<line class="axis" x1="30" x2="${W - 30}" y1="${Hh - 30}" y2="${Hh - 30}"/>`; niceTicks(lo, hi, 6).forEach(t => g += `<text x="${X(t)}" y="${Hh - 14}" text-anchor="middle">${t}</text>`);
  g += `<line x1="${X(mu)}" x2="${X(mu)}" y1="10" y2="${Hh - 30}" style="stroke:var(--ink);stroke-width:1.5" stroke-dasharray="4 3"/><text x="${X(mu) + 4}" y="18" style="fill:var(--ink)">μ = ${fmt(mu, 2)}</text>`;
  H.forEach((h, i) => g += `<circle cx="${X(h.xb)}" cy="${Hh - 40 - (i % 5) * 11}" r="5" style="fill:${h.biased ? 'var(--a3)' : 'var(--a2)'};opacity:.85"><title>${SPM[h.m]}: x̄ = ${fmt(h.xb, 2)}</title></circle>`);
  const avg = b => { const a = H.filter(h => h.biased === b); return a.length ? `${a.length} sample(s), average x̄ ${fmt(mean(a.map(h => h.xb)), 2)} (error ${fmt(mean(a.map(h => h.xb)) - mu, 2)})` : 'none yet'; };
  $('#spHist').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" style="width:100%;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="sample means">${g}</svg>
   <p class="note"><span class="sw" style="background:var(--a2)"></span> random methods: ${avg(false)} · <span class="sw" style="background:var(--a3)"></span> biased methods: ${avg(true)}</p>`; }
AD.sample = () => { $('#spGo').onclick = () => spDraw(true); $('#spClr').onclick = () => { SPH = []; spDraw(false); }; ['#spN', '#spn', '#spM'].forEach(s => $(s).oninput = () => spDraw(false)); spDraw(false); };

/* ----- sampling distribution ----- */
const POPS = {right:{name:'Skewed right (like incomes)', v:[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], w:[30, 24, 18, 13, 9, 6, 4, 3, 2, 1, 1]}, flat:{name:'Flat (uniform)', v:[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], w:[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]},
  u:{name:'U-shaped (two humps)', v:[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], w:[12, 8, 4, 2, 1, 1, 1, 2, 4, 8, 12]}, bell:{name:'Bell-shaped', v:[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], w:[1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1]}, book:{name:'The Notes\' {2, 4, 6, 8}', v:[2, 4, 6, 8], w:[1, 1, 1, 1]}};
Object.values(POPS).forEach(P => { P.W = sum(P.w); P.mu = sum(P.v.map((v, i) => v * P.w[i])) / P.W; P.sd = Math.sqrt(sum(P.v.map((v, i) => (v - P.mu) ** 2 * P.w[i])) / P.W); P.step = P.v[1] - P.v[0]; });
const draw1 = P => { let u = Math.random() * P.W; for (let i = 0; i < P.v.length; i++){ u -= P.w[i]; if (u < 0) return P.v[i]; } return P.v[P.v.length - 1]; };
let DS = {p:'right', n:5, means:[], last:null};
RD.dist = () => `
 <section class="panel"><h2>Sampling distribution of x̄ — by simulation</h2>
  <p class="big-idea"><b>Sampling distribution</b> = the distribution of x̄ over all samples of the same size n. Its centre is <b>μ</b>; its spread is the <b>standard error σ/√n</b>; and by the <b>Central Limit Theorem</b> its shape becomes a bell (normal) as n grows — <i>whatever</i> the population looks like.</p>
  <div class="ctrl"><label>population <select id="dsP">${Object.entries(POPS).map(([k, P]) => `<option value="${k}" ${k === DS.p ? 'selected' : ''}>${P.name}</option>`).join('')}</select></label><label>sample size n <input type="range" id="dsN" min="1" max="50" value="${DS.n}"><span class="val" id="dsNv">${DS.n}</span></label></div>
  <div class="actions"><button class="btn primary" id="ds1">+1 sample</button><button class="btn" id="ds100">+100 samples</button><button class="btn" id="ds1000">+1000 samples</button><button class="btn" id="dsR">Reset</button></div>
  <div class="grid2"><div><div class="lbl">Population (each value's share)</div><div id="dsPop"></div></div><div><div class="lbl">Histogram of the sample means x̄ · orange = normal curve with mean μ, SD σ/√n</div><div id="dsHist"></div></div></div>
  <div id="dsLast"></div><div id="dsStats"></div>
  <p class="trap"><b>Traps:</b> the CLT is about the distribution of <b>sample means</b>, not the population turning normal. σ (spread of single values) is not σ/√n (spread of sample means). A larger n gives a narrower histogram: n × 4 ⇒ SE ÷ 2.</p></section>
 <section class="panel"><h2>Every sample listed: population {2, 4, 6, 8}</h2>
  <div class="ctrl"><label>n <select id="dsEn"><option value="2">2 (16 samples)</option><option value="3">3 (64 samples)</option></select></label></div><div id="dsEx"></div></section>`;
function dsRender(){
  const P = POPS[DS.p], n = DS.n, se = P.sd / Math.sqrt(n), x0 = P.v[0] - P.step / 2, x1 = P.v[P.v.length - 1] + P.step / 2;
  $('#dsPop').innerHTML = barsSVG(P.v.map((v, i) => ({a:v - P.step * 0.4, b:v + P.step * 0.4, h:P.w[i] / P.W, col:'var(--a2)', tip:`${v}: ${fmt(P.w[i] / P.W * 100, 1)}%`})), {x0, x1, ymax:Math.max(...P.w) / P.W * 1.12, vline:P.mu, yfmt:t => fmt(t * 100, 0) + '%', aria:'population'});
  const K = DS.means.length, J = Math.round(n * (P.v[P.v.length - 1] - P.v[0]) / P.step), w = Math.max(1, Math.ceil((J + 1) / 34)), nb = Math.ceil((J + 1) / w), cnt = Array(nb).fill(0), h = P.step / n;
  DS.means.forEach(m => { const j = Math.round((m - P.v[0]) / h); cnt[clamp(Math.floor(j / w), 0, nb - 1)]++; });
  const bars = cnt.map((c, b) => ({a:P.v[0] + (b * w - 0.5) * h, b:P.v[0] + (b * w + w - 0.5) * h, h:c, tip:`${c} sample means`}));
  const curve = K ? Array.from({length:121}, (_, i) => { const x = x0 + (x1 - x0) * i / 120; return [x, K * w * h * npdf(x, P.mu, se)]; }) : null;
  const ymax = Math.max(1, ...cnt, ...(curve ? curve.map(p => p[1]) : [0])) * 1.1;
  $('#dsHist').innerHTML = K ? barsSVG(bars, {x0, x1, ymax, curve, vline:P.mu, yfmt:t => fmt(t, 0), aria:'histogram of sample means'}) : '<p class="note" style="padding:40px 0;text-align:center">Press +1, +100 or +1000 to start drawing samples.</p>';
  const ms = K ? mean(DS.means) : NaN, sd = K > 1 ? Math.sqrt(sum(DS.means.map(m => (m - ms) ** 2)) / K) : NaN;
  $('#dsLast').innerHTML = DS.last ? `<p class="note">Last sample (n = ${n}): ${DS.last.slice(0, 25).join(', ')}${DS.last.length > 25 ? ' …' : ''} ⇒ x̄ = ${fmt(mean(DS.last), 3)}</p>` : '';
  $('#dsStats').innerHTML = `<div class="stats-row">${stat('samples drawn', K)}${stat('population μ', fmt(P.mu, 3), 'acc')}${stat('mean of the x̄\'s', K ? fmt(ms, 3) : '—', 'a1')}${stat('population σ', fmt(P.sd, 3))}${stat('SD of the x̄\'s', K > 1 ? fmt(sd, 3) : '—', 'a2')}${stat('σ/√n (theory)', fmt(se, 3), 'a3')}</div>
   ${K >= 100 ? `<p class="tip">After ${K} samples: the x̄'s centre on μ (${fmt(ms, 2)} vs ${fmt(P.mu, 2)}) and spread about σ/√n (${fmt(sd, 3)} vs ${fmt(se, 3)}).${n >= 30 ? ' With n ≥ 30 the histogram is close to the bell, as the CLT says.' : n === 1 ? ' With n = 1 the "means" are just single values: the histogram copies the population.' : ' Increase n and see the shape turn into a bell.'}</p>` : ''}`;
}
function dsAdd(k){ const P = POPS[DS.p]; for (let i = 0; i < k; i++){ const s = Array.from({length:DS.n}, () => draw1(P)); DS.means.push(mean(s)); DS.last = s; } dsRender(); }
function dsExact(n){ const v = [2, 4, 6, 8], all = []; const rec = (pre) => { if (pre.length === n){ all.push(pre); return; } v.forEach(x => rec(pre.concat([x]))); }; rec([]);
  const ms = all.map(mean), f = {}; ms.forEach(m => f[m] = (f[m] || 0) + 1); const keys = Object.keys(f).map(Number).sort((a, b) => a - b), mm = mean(ms), sd = Math.sqrt(sum(ms.map(m => (m - mm) ** 2)) / ms.length);
  const grid = n === 2 ? table(['x̄ of (1st, 2nd)', ...v], v.map(a => [a, ...v.map(b => fmt((a + b) / 2, 2))]), {firstTxt:true}) : '';
  return `${grid}${table(['x̄', ...keys.map(k => fmt(k, 3))], [['how many samples', ...keys.map(k => f[k])]], {firstTxt:true})}
   ${barsSVG(keys.map(k => ({a:k - 1 / n * 0.8, b:k + 1 / n * 0.8, h:f[k]})), {x0:1.5, x1:8.5, ymax:Math.max(...Object.values(f)) * 1.15, vline:5, yfmt:t => fmt(t, 0), H:170, aria:'exact sampling distribution'})}
   ${steps([`${all.length} samples of size ${n} (with replacement): 4<sup>${n}</sup> = ${all.length}`, `Mean of all the sample means = ${fmt(sum(ms), 3)}/${all.length} = ${fmt(mm, 3)} = μ`, `SD of the sample means = ${fmt(sd, 4)} = σ/√${n} = ${fmt(Math.sqrt(5), 4)}/${fmt(Math.sqrt(n), 4)} (σ = √5)`, `<b>Flat population, peaked sampling distribution — narrower and more bell-like as n grows</b>`])}`; }
AD.dist = () => { const reset = () => { DS.means = []; DS.last = null; dsRender(); };
  $('#dsP').oninput = () => { DS.p = $('#dsP').value; reset(); }; $('#dsN').oninput = () => { DS.n = +$('#dsN').value; $('#dsNv').textContent = DS.n; reset(); };
  $('#ds1').onclick = () => dsAdd(1); $('#ds100').onclick = () => dsAdd(100); $('#ds1000').onclick = () => dsAdd(1000); $('#dsR').onclick = reset;
  const ex = () => $('#dsEx').innerHTML = dsExact(+$('#dsEn').value); $('#dsEn').oninput = ex; ex(); dsRender(); };

/* ----- confidence intervals ----- */
let CS = {n:25, lvl:95, iv:[]};
const ZL = {90:1.645, 95:1.96, 99:2.576};
RD.ci = () => `
 <section class="panel"><h2>Reading a confidence interval</h2>
  <p class="big-idea"><b>CI = statistic ± margin of error</b>, at a confidence level. "95% confident" means: if we used the same method on many samples, about 95 of every 100 intervals would contain the true parameter. It is about the <b>mean μ</b>, not about single values.</p>
  <div class="grid2"><div class="calc"><div class="lbl">Estimate ± margin → interval</div><div class="ctrl"><label>estimate ${nIn('ciE', 30)}</label><label>margin ${nIn('ciM', 5)}</label><label>level <select id="ciL"><option>90</option><option selected>95</option><option>99</option></select>%</label></div><div id="ciOut"></div></div>
   <div class="calc"><div class="lbl">Interval → estimate and margin</div><div class="ctrl"><label>lower ${nIn('ciLo', 100)}</label><label>upper ${nIn('ciHi', 300)}</label></div><div id="ciBk"></div></div></div>
  <p class="trap"><b>Trap:</b> a 95% CI does NOT say that 95% of the data lie inside it, and the true μ does not "move"; it is the interval that changes from sample to sample.</p></section>
 <section class="panel"><h2>How often does the interval catch μ? (simulation)</h2>
  <p class="lede">Population: normal with μ = 50, σ = 10. Each sample of size n gives x̄ and the interval x̄ ± z·σ/√n (z = 1.645, 1.96, 2.576 for 90%, 95%, 99% — shown only to make the picture; the formula is not in the syllabus).</p>
  <div class="ctrl"><label>n <input type="range" id="csN" min="4" max="100" value="${CS.n}"><span class="val" id="csNv">${CS.n}</span></label><label>level <select id="csL">${[90, 95, 99].map(l => `<option ${l === CS.lvl ? 'selected' : ''}>${l}</option>`).join('')}</select>%</label></div>
  <div class="actions"><button class="btn primary" id="cs20">+20 samples</button><button class="btn" id="cs100">+100 samples</button><button class="btn" id="csR">Reset</button></div><div id="csPlot"></div><div id="csStat"></div></section>`;
function ciLine(lo, hi, est){ const W = 520, H = 92, span = Math.max(hi - lo, 1e-9), a = lo - span * 0.45, b = hi + span * 0.45, X = v => 20 + (v - a) / (b - a) * (W - 40);
  let g = `<line class="axis" x1="20" x2="${W - 20}" y1="58" y2="58"/>`; niceTicks(a, b, 6).filter(t => t >= a && t <= b).forEach(t => g += `<line x1="${X(t)}" x2="${X(t)}" y1="58" y2="62" style="stroke:var(--ink)"/><text x="${X(t)}" y="76" text-anchor="middle">${fmt(t, 2)}</text>`);
  g += `<rect x="${X(lo)}" y="40" width="${X(hi) - X(lo)}" height="12" rx="6" style="fill:var(--accent);opacity:.25"/><line x1="${X(lo)}" x2="${X(hi)}" y1="46" y2="46" style="stroke:var(--accent);stroke-width:3"/>
   <circle cx="${X(est)}" cy="46" r="5" style="fill:var(--a1)"/><text x="${X(est)}" y="30" text-anchor="middle" style="fill:var(--a1);font-weight:600">estimate ${fmt(est, 3)}</text>
   <text x="${X(lo)}" y="14" text-anchor="middle" style="fill:var(--accent)">${fmt(lo, 3)}</text><text x="${X(hi)}" y="14" text-anchor="middle" style="fill:var(--accent)">${fmt(hi, 3)}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="confidence interval">${g}</svg>`; }
function csRender(){ const se = 10 / Math.sqrt(CS.n), z = ZL[CS.lvl], show = CS.iv.slice(-40), W = 540, rowH = 8, Hh = 30 + show.length * rowH + 10, a = 50 - 6 * se, b = 50 + 6 * se, X = v => 20 + (clamp(v, a, b) - a) / (b - a) * (W - 40);
  let g = `<line x1="${X(50)}" x2="${X(50)}" y1="6" y2="${Hh - 24}" style="stroke:var(--ink);stroke-width:1.5" stroke-dasharray="4 3"/><text x="${X(50) + 4}" y="14" style="fill:var(--ink)">μ = 50</text><line class="axis" x1="20" x2="${W - 20}" y1="${Hh - 24}" y2="${Hh - 24}"/>`;
  niceTicks(a, b, 6).filter(t => t >= a && t <= b).forEach(t => g += `<text x="${X(t)}" y="${Hh - 8}" text-anchor="middle">${fmt(t, 1)}</text>`);
  show.forEach((m, i) => { const lo = m - z * se, hi = m + z * se, ok = lo <= 50 && 50 <= hi, y = 22 + i * rowH; g += `<line x1="${X(lo)}" x2="${X(hi)}" y1="${y}" y2="${y}" style="stroke:${ok ? 'var(--pos)' : 'var(--neg)'};stroke-width:${ok ? 2 : 3}"/><circle cx="${X(m)}" cy="${y}" r="2.2" style="fill:${ok ? 'var(--pos)' : 'var(--neg)'}"/>`; });
  const K = CS.iv.length, hit = CS.iv.filter(m => Math.abs(m - 50) <= z * se).length;
  $('#csPlot').innerHTML = K ? `<svg class="chart" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" style="width:100%;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="confidence intervals">${g}</svg><p class="note">Latest ${show.length} intervals shown; red ones miss μ.</p>` : '<p class="note">Press +20 to draw samples.</p>';
  $('#csStat').innerHTML = `<div class="stats-row">${stat('samples', K)}${stat('margin z·σ/√n', fmt(z * se, 3), 'acc')}${stat('intervals containing μ', K ? `${hit} (${fmt(hit / K * 100, 1)}%)` : '—', 'a2')}${stat('target', CS.lvl + '%', 'a1')}</div>${K >= 100 ? `<p class="tip">About ${CS.lvl}% of the intervals catch μ — that is exactly what "${CS.lvl}% confidence" promises. Larger n ⇒ narrower intervals (more precise), same ${CS.lvl}%.</p>` : ''}`; }
AD.ci = () => {
  const c1 = () => { const e = val('ciE'), m = Math.abs(val('ciM')), L = $('#ciL').value; $('#ciOut').innerHTML = ciLine(e - m, e + m, e) + steps([`Lower = ${fmt(e, 4)} − ${fmt(m, 4)} = ${fmt(e - m, 4)}`, `Upper = ${fmt(e, 4)} + ${fmt(m, 4)} = ${fmt(e + m, 4)}`, `<b>We are ${L}% confident the population value lies between ${fmt(e - m, 4)} and ${fmt(e + m, 4)}</b>`]); };
  const c2 = () => { let lo = val('ciLo'), hi = val('ciHi'); if (hi < lo) [lo, hi] = [hi, lo]; const e = (lo + hi) / 2, m = (hi - lo) / 2; $('#ciBk').innerHTML = ciLine(lo, hi, e) + steps([`Estimate = (${fmt(lo, 4)} + ${fmt(hi, 4)})/2 = ${fmt(e, 4)}`, `Margin = (${fmt(hi, 4)} − ${fmt(lo, 4)})/2 = ${fmt(m, 4)}`, `<b>CI = ${fmt(e, 4)} ± ${fmt(m, 4)}</b>`]); };
  ['#ciE', '#ciM', '#ciL'].forEach(s => $(s).oninput = c1); ['#ciLo', '#ciHi'].forEach(s => $(s).oninput = c2); c1(); c2();
  const add = k => { const se = 10 / Math.sqrt(CS.n); for (let i = 0; i < k; i++) CS.iv.push(50 + se * gauss()); csRender(); };
  $('#cs20').onclick = () => add(20); $('#cs100').onclick = () => add(100); $('#csR').onclick = () => { CS.iv = []; csRender(); };
  $('#csN').oninput = () => { CS.n = +$('#csN').value; $('#csNv').textContent = CS.n; CS.iv = []; csRender(); }; $('#csL').oninput = () => { CS.lvl = +$('#csL').value; csRender(); }; csRender(); };

/* ----- hypotheses and df ----- */
const HYPS = [
 ['The mean height of Class XII students is 160 cm.', '160', 'cm', 'the mean height is 160 cm', 'the mean height is not 160 cm'],
 ['Rainfall: the long-run mean is 8 inches; was 2016–2020 different?', '8', 'inches', '2016–20 rainfall averaged the same 8 inches (any difference is random error)', 'the 2016–20 mean was not 8 inches'],
 ['Bags are labelled 50 kg — is the label right?', '50', 'kg', 'the mean mass of the bags is 50 kg', 'the mean mass is not 50 kg'],
 ['Old shoes last 15 months; does the new design last a different time?', '15', 'months', 'the new shoe lasts 15 months on average, like the old', 'its mean life differs from 15 months'],
 ['Indians average 72 heartbeats a minute; is the aerobics group different?', '72', 'beats/min', 'the group\'s mean heart rate is 72', 'the group\'s mean heart rate is not 72'],
 ['A bulb maker claims a mean life of 2000 hours.', '2000', 'hours', 'the mean life is 2000 hours', 'the mean life is not 2000 hours'],
 ['Cakes by a new process vs the usual mean life μ₀ days.', 'μ₀', 'days', 'there is no difference between the two methods', 'the mean life by the new process differs from μ₀'],
];
const HD = [['H₀: μ = 160', 0, 'Equality, about the parameter μ.'], ['H₁: μ ≠ 160', 1, 'Non-directional: a difference either way.'], ['H₀: x̄ = 160', 2, 'x̄ is a sample statistic; hypotheses are about μ.'], ['H₀: μ ≠ 160', 2, 'The null hypothesis always contains equality.'],
  ['H₁: μ = 160', 2, 'The alternative states a difference.'], ['H₀: μ = 50 kg (bags)', 0, 'No difference from the label.'], ['H₁: μ ≠ 72 beats/min', 1, 'Two-tailed alternative.'], ['"Students are tall."', 2, 'No parameter and no value: not testable.'],
  ['H₁: μ = 165 (when H₀: μ = 160)', 2, 'H₁ must cover every value other than 160.'], ['H₁: μ ≠ 2000 hours', 1, 'Non-directional alternative for the bulb claim.'], ['H₀: μ₁ = μ₂ (two groups)', 0, 'No difference between two means (book extra).'], ['H₀: x̄ ≠ μ', 2, 'Two mistakes: a statistic, and no equality.']];
let HDS = {};
RD.hyp = () => `
 <section class="panel"><h2>Frame H₀ and H₁</h2>
  <p class="big-idea"><b>Null hypothesis H₀</b>: no difference — the parameter equals the stated value (always "="). <b>Alternative H₁</b>: there is a difference. The syllabus uses only the <b>non-directional</b> form H₁: μ ≠ μ₀, which leads to a <b>two-tailed</b> test. Hypotheses are about the <b>parameter μ</b>, never the sample mean x̄.</p>
  <div class="ctrl"><label style="flex:1 1 100%;min-width:0">claim <select id="hyS" style="flex:1;min-width:0;max-width:100%">${HYPS.map((h, i) => `<option value="${i}">${h[0]}</option>`).join('')}</select></label></div><div id="hyOut"></div></section>
 <section class="panel"><h2>Examples and non-examples</h2><p class="lede">Is each one a correct H₀, a correct H₁, or wrongly framed?</p><div id="hdBox"></div></section>
 <section class="panel"><h2>Degrees of freedom: why n − 1?</h2>
  <p class="big-idea"><b>df</b> = the number of values free to vary. Fix the mean of n numbers and only n − 1 can be chosen; the last one is forced. Book: 30 seats, 30 students ⇒ 29; three one-hour tasks between 5 and 8 p.m. ⇒ 2. For the one-sample t-test <b>df = n − 1</b>.</p>
  <div class="ctrl"><label>n <select id="dfN">${[3, 4, 5, 6, 7, 8].map(k => `<option ${k === 5 ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label>mean ${nIn('dfM', 10, 70)}</label></div><div id="dfIn" class="ctrl"></div><div id="dfOut"></div></section>`;
function dfIns(){ const n = +$('#dfN').value, d = [8, 12, 9, 15, 11, 7, 10]; $('#dfIn').innerHTML = Array.from({length:n - 1}, (_, i) => `<label>x${i + 1} ${nIn('dfV' + i, d[i], 64)}</label>`).join('') + `<label>x${n} <b class="val" id="dfLast"></b></label>`; $$('#dfIn input').forEach(e => e.oninput = dfCalc); dfCalc(); }
function dfCalc(){ const n = +$('#dfN').value, m = val('dfM'), xs = Array.from({length:n - 1}, (_, i) => val('dfV' + i)), last = n * m - sum(xs); $('#dfLast').textContent = fmt(last, 3);
  $('#dfOut').innerHTML = steps([`Total must be n × mean = ${n} × ${fmt(m, 3)} = ${fmt(n * m, 3)}`, `You chose ${n - 1} values freely: ${xs.map(x => fmt(x, 3)).join(' + ')} = ${fmt(sum(xs), 3)}`, `The last is forced: ${fmt(n * m, 3)} − ${fmt(sum(xs), 3)} = ${fmt(last, 3)}`, `<b>df = n − 1 = ${n - 1}</b>`]); }
function hdRender(){ const right = Object.values(HDS).filter(x => x).length;
  $('#hdBox').innerHTML = `<div class="actions"><span class="badge ok">Correct: ${right} / ${HD.length}</span></div>` + HD.map(([s, k, why], i) => `<div class="calc"><div style="font-size:16px">${s}</div><div class="actions">${['correct H₀', 'correct H₁', 'wrongly framed'].map((o, j) => `<button class="btn small ${i in HDS && j === k ? 'sel' : ''}" data-hd="${i},${j}">${o}</button>`).join('')}</div>${i in HDS ? `<div class="${HDS[i] ? 'tip' : 'trap'}">${HDS[i] ? 'Right.' : `It is "${['a correct H₀', 'a correct H₁', 'wrongly framed'][k]}".`} ${why}</div>` : ''}</div>`).join('');
  $$('[data-hd]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.hd.split(',').map(Number); if (i in HDS) return; HDS[i] = j === HD[i][1]; hdRender(); }); }
AD.hyp = () => {
  const hy = () => { const [c, v, u, w0, w1] = HYPS[+$('#hyS').value]; $('#hyOut').innerHTML = steps([`Parameter: the population mean μ (in ${u})`, `<b>H₀: μ = ${v}</b> — ${w0}`, `<b>H₁: μ ≠ ${v}</b> — ${w1}`, `H₁ has "≠" ⇒ non-directional ⇒ two-tailed test: reject H₀ if t is far out in EITHER tail`]); };
  $('#hyS').oninput = hy; hy(); hdRender(); $('#dfN').oninput = dfIns; $('#dfM').oninput = dfCalc; dfIns(); };

/* ----- t-test stepper ----- */
const TPRE = [['Rainfall (book)', {raw:'8, 5, 7, 5, 6', mu:8, a:0.05}], ['Q4 shoes', {xb:17, S:5.5, n:30, mu:15, a:0.05}], ['Q5 bulbs (n = 64)', {xb:1997, S:12.4, n:64, mu:2000, a:0.01}], ['Q6 bags', {xb:49.6, S:1, n:60, mu:50, a:0.05}],
  ['Q7 heart rate', {xb:69, S:6.5, n:25, mu:72, a:0.05}], ['Machine 500 ml', {xb:497, S:6, n:16, mu:500, a:0.05}], ['Study hours (raw)', {raw:'4.5, 6, 5.5, 7, 6.5, 5, 6, 7.5', mu:5, a:0.05}], ['Coaching (raw)', {raw:'72, 68, 75, 80, 66, 74, 78, 71, 69, 77', mu:70, a:0.05}], ['Tea packets', {xb:247.5, S:5, n:25, mu:250, a:0.05}]];
let TTN = 0;
RD.ttest = () => `
 <section class="panel"><h2>One-sample t-test, step by step</h2>
  <p class="big-idea"><b>t = (x̄ − μ₀) ÷ (S/√n)</b>, df = n − 1. Use it when the population is roughly normal and σ is unknown (S estimates it). Two-tailed: <b>|t| > table value ⇒ reject H₀</b>; otherwise do not reject (accept) H₀.</p>
  <div class="actions"><span class="lbl">Load:</span>${TPRE.map(([n], i) => `<button class="btn small" data-tp="${i}">${n}</button>`).join('')}</div>
  <div class="ctrl"><label>data <select id="ttMode"><option value="sum">summary (x̄, S, n)</option><option value="raw">raw data</option></select></label><label>μ₀ ${nIn('ttMu', 8, 90)}</label><label>α (two-tailed) <select id="ttA"><option value="0.1">0.10</option><option value="0.05" selected>0.05</option><option value="0.02">0.02</option><option value="0.01">0.01</option></select></label></div>
  <div class="ctrl" id="ttSum"><label>x̄ ${nIn('ttX', 6.2, 90)}</label><label>S ${nIn('ttS', 1.3, 80, 'min="0"')}</label><label>n ${nIn('ttn', 5, 70, 'min="2"')}</label></div>
  <div class="ctrl" id="ttRaw" hidden><label style="flex:1 1 100%;min-width:0">values <input class="inp" id="ttD" style="flex:1;min-width:0;width:100%" value="8, 5, 7, 5, 6"></label></div>
  <div class="actions"><button class="btn primary" id="ttNext">Reveal next step</button><button class="btn" id="ttAll">Show all steps</button><button class="btn" id="ttHide">Hide steps</button><span class="stepcount" id="ttCount"></span></div>
  <div id="ttSteps"></div><div id="ttCurve"></div>
  <p class="trap"><b>Marks are lost for:</b> df = n instead of n − 1 · the one-tail column in a two-tailed test · dividing by S instead of S/√n · comparing t (not |t|) when t is negative · S with n instead of n − 1 · "H₀ proved true" (say "not rejected").</p></section>`;
function ttCalc(){ const raw = $('#ttMode').value === 'raw', mu = val('ttMu'), a = +$('#ttA').value; let xs = null, xb, S, n;
  if (raw){ xs = (String($('#ttD').value).replace(/−/g, '-').match(/-?\d*\.?\d+/g) || []).map(Number); n = xs.length; if (n < 2) return {err:'Enter at least two values.'}; xb = mean(xs); S = sdS(xs); }
  else { xb = val('ttX'); S = val('ttS'); n = Math.round(val('ttn')); }
  if (!(n >= 2) || !(S > 0)) return {err:'Need n ≥ 2 and S > 0.'};
  return Object.assign({xs, xb, S, n, mu, a}, tTest(xb, mu, S, n, a)); }
function ttRender(){ const r = ttCalc(); if (r.err){ $('#ttSteps').innerHTML = `<p class="trap">${r.err}</p>`; $('#ttCurve').innerHTML = ''; return; }
  const {xs, xb, S, n, mu, a, se, t, df, row, c, rej} = r, d = xs ? xs.map(x => x - xb) : null;
  const ST = [`<b>Hypotheses.</b> H₀: μ = ${fmt(mu, 4)} (no difference; any gap is sampling error) · H₁: μ ≠ ${fmt(mu, 4)} (non-directional ⇒ two-tailed)`,
    (xs ? `<b>Sample mean and SD.</b> x̄ = ${fmt(sum(xs), 4)}/${n} = ${fmt(xb, 4)}; deviations ${d.map(x => fmt(x, 3)).join(', ')}; Σ(x − x̄)² = ${fmt(ssq(xs), 4)}; S = √(${fmt(ssq(xs), 4)}/${n - 1}) = ${fmt(S, 4)}<br>` : '') +
    `<b>Test statistic.</b> SE = S/√n = ${fmt(S, 4)}/√${n} = ${fmt(se, 4)}; t = (${fmt(xb, 4)} − ${fmt(mu, 4)}) ÷ ${fmt(se, 4)} = <b>${t2s(t)}</b>`,
    `<b>Table value.</b> df = n − 1 = ${df}; "Area in Two Tails" α = ${a}${row !== df ? `; no row ${df}, so use row ${row}` : ''} ⇒ critical values ±${c.toFixed(3)}`,
    `<b>Decision.</b> |t| = ${t2s(Math.abs(t))} ${rej ? '>' : '≤'} ${c.toFixed(3)} ⇒ ${rej ? '<b>reject H₀</b> (t is in a rejection tail)' : '<b>do not reject H₀</b> (t is in the middle region)'}`,
    `<b>Conclusion.</b> ${rej ? `The mean differs significantly from ${fmt(mu, 4)} at the ${fmt(a * 100, 0)}% level; the gap of ${fmt(xb - mu, 4)} is too big to be sampling error.` : `At the ${fmt(a * 100, 0)}% level there is not enough evidence that the mean differs from ${fmt(mu, 4)}; the gap of ${fmt(xb - mu, 4)} can be sampling error.`}`];
  TTN = clamp(TTN, 0, ST.length);
  $('#ttSteps').innerHTML = `<ol class="steps">${ST.map((s, i) => `<li ${i === ST.length - 1 ? 'class="final"' : ''} ${i >= TTN ? 'hidden' : ''}>${s}</li>`).join('')}</ol>`;
  $('#ttCount').textContent = `${TTN} / ${ST.length} steps shown`;
  $('#ttCurve').innerHTML = tCurve({df, c:TTN >= 3 ? c : null, tails:'two', t:TTN >= 2 ? t : null}) + `<p class="note">Blue: t-curve with df = ${df}; dashed grey: the normal curve. ${TTN >= 3 ? 'Red tails: rejection regions (α/2 each).' : 'Reveal the steps to see t and the rejection regions.'}</p>`; }
AD.ttest = () => { TTN = 0;
  const mode = () => { const raw = $('#ttMode').value === 'raw'; $('#ttSum').hidden = raw; $('#ttRaw').hidden = !raw; };
  $('#ttMode').oninput = () => { mode(); ttRender(); }; ['#ttMu', '#ttA', '#ttX', '#ttS', '#ttn', '#ttD'].forEach(s => $(s).oninput = ttRender);
  $('#ttNext').onclick = () => { TTN++; ttRender(); }; $('#ttAll').onclick = () => { TTN = 9; ttRender(); }; $('#ttHide').onclick = () => { TTN = 0; ttRender(); };
  $$('[data-tp]').forEach(b => b.onclick = () => { const p = TPRE[+b.dataset.tp][1]; $('#ttMode').value = p.raw ? 'raw' : 'sum'; if (p.raw) $('#ttD').value = p.raw; else { $('#ttX').value = p.xb; $('#ttS').value = p.S; $('#ttn').value = p.n; } $('#ttMu').value = p.mu; $('#ttA').value = String(p.a); mode(); TTN = 0; ttRender(); });
  $('#ttMode').value = 'raw'; mode(); ttRender(); };

/* ----- t-table reader ----- */
RD.ttable = () => `
 <section class="panel"><h2>Reading the t-table</h2>
  <p class="big-idea">Rows = <b>degrees of freedom</b>; columns = α. Two-tailed (syllabus): read the row <b>"Area in Two Tails"</b> = α; there are two critical values ±t. The same column is "Area in One Tail" = α/2. df not listed? Use the <b>nearest smaller</b> row (safe side).</p>
  <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-tb="18,0.1,two">Ex Q2(ii) df 18, 0.10, two-tailed</button><button class="btn small" data-tb="4,0.05,two">Rainfall df 4, 0.05</button><button class="btn small" data-tb="59,0.05,two">Q6 df 59</button><button class="btn small" data-tb="22,0.01,left">Ex Q2(i) left-tailed (extra)</button><button class="btn small" data-tb="16,0.05,right">Book example right-tailed (extra)</button></div>
  <div class="ctrl"><label>df ${nIn('tbDf', 18, 80, 'min="1"')}</label><label>test <select id="tbTails"><option value="two">two-tailed (syllabus)</option><option value="left">left-tailed (extra)</option><option value="right">right-tailed (extra)</option></select></label><label>α <select id="tbA"></select></label></div>
  <div class="grid2"><div id="tbOut"></div><div id="tbCurve"></div></div></section>
 <section class="panel"><h3>t Distribution: critical t values (same layout as the book)</h3><div id="tbTable"></div>
  <p class="note">Every value recomputed and matches the book's table. "Large" = the normal curve (1.960 at two tails 0.05). The t-curve has heavier tails than the normal, so its values are larger for small df.</p></section>`;
function tbOpts(keep){ const two = $('#tbTails').value === 'two', L = two ? TWO : ONE, j = keep != null ? keep : 2; $('#tbA').innerHTML = L.map((a, k) => `<option value="${k}" ${k === j ? 'selected' : ''}>${a}</option>`).join(''); }
function tbRender(){ const df = Math.max(1, Math.round(val('tbDf', 1))), tails = $('#tbTails').value, j = +$('#tbA').value, row = tRow(df), c = TT[row][j], a = (tails === 'two' ? TWO : ONE)[j];
  const cv = tails === 'two' ? `±${c.toFixed(3)}` : tails === 'left' ? `−${c.toFixed(3)}` : `+${c.toFixed(3)}`;
  $('#tbOut').innerHTML = (tails !== 'two' ? `<p>${NOT}</p>` : '') + steps([`Row: df = ${df}${row !== df ? ` is not in the table ⇒ nearest smaller row <b>${row}</b>` : ''}`, tails === 'two' ? `Column: "Area in Two Tails" = ${a} (= one tail ${ONE[j]}; α/2 in each tail)` : `Column: "Area in One Tail" = ${a} (all of α in the ${tails} tail)`, `Table value = ${c.toFixed(3)}`, `<b>Critical value${tails === 'two' ? 's' : ''}: ${cv}</b> — reject H₀ if ${tails === 'two' ? `|t| > ${c.toFixed(3)}` : tails === 'left' ? `t &lt; −${c.toFixed(3)}` : `t > ${c.toFixed(3)}`}`]);
  $('#tbCurve').innerHTML = tCurve({df:Math.min(df, 2000), c, tails});
  const rows = TROWS.concat(['inf']);
  $('#tbTable').innerHTML = `<div class="tablewrap" id="tbWrap" style="max-height:440px;overflow:auto"><table><thead><tr><th class="txt">df</th>${ONE.map((o, k) => `<th style="${k === j ? 'background:var(--hl);color:var(--hl-ink)' : ''}">one tail ${o}<br>two tails ${TWO[k]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr id="tbr-${r}" class="${r === row ? 'hl' : ''}"><td class="txt">${r === 'inf' ? 'Large' : r}</td>${TT[r].map((x, k) => `<td style="${k === j && r === row ? 'background:var(--a1);color:#fff;font-weight:600' : k === j ? 'background:color-mix(in srgb,var(--hl) 70%,transparent)' : k === 2 ? 'font-weight:600' : ''}">${x.toFixed(3)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const w = $('#tbWrap'), tr = $('#tbr-' + row); if (w && tr) w.scrollTop = Math.max(0, tr.offsetTop - 120); }
AD.ttable = () => { tbOpts(); $('#tbTails').oninput = () => { tbOpts(+$('#tbA').value); tbRender(); }; $('#tbA').oninput = tbRender; $('#tbDf').oninput = tbRender;
  $$('[data-tb]').forEach(b => b.onclick = () => { const [df, a, tails] = b.dataset.tb.split(','); $('#tbDf').value = df; $('#tbTails').value = tails; tbOpts((tails === 'two' ? TWO : ONE).indexOf(+a)); tbRender(); }); tbRender(); };

/* ----- book extras ----- */
RD.extra = () => `
 <section class="panel"><h2>Directional hypotheses and one-tailed tests ${NOT}</h2>
  <p class="note">The syllabus asks only for non-directional H₁ (two-tailed). The book also shows directional ones: "less than", "more than", "at least" make a <b>one-tailed</b> test, read in the "Area in One Tail" row, with all of α in one tail.</p>
  ${table(['H₀', 'H₁', 'test', 'reject H₀ if'], [['μ = μ₀', 'μ ≠ μ₀', 'two-tailed (syllabus)', '|t| > t(two tails α)'], ['μ ≥ μ₀ (or =)', 'μ &lt; μ₀', 'left-tailed', 't &lt; −t(one tail α)'], ['μ ≤ μ₀ (or =)', 'μ > μ₀', 'right-tailed', 't > +t(one tail α)']], {txt:true})}
  <div class="actions"><span class="lbl">Load:</span><button class="btn small" data-d1="69,6.5,25,72,left,0.05">Q7 heart rate (left, 5%)</button><button class="btn small" data-d1="1997,12.4,64,2000,left,0.01">Q5 bulbs (left, 1%)</button><button class="btn small" data-d1="17,5.5,30,15,right,0.05">Q4 shoes (right, 5%)</button></div>
  <div class="ctrl"><label>x̄ ${nIn('d1X', 69, 80)}</label><label>S ${nIn('d1S', 6.5, 70)}</label><label>n ${nIn('d1n', 25, 60)}</label><label>μ₀ ${nIn('d1Mu', 72, 80)}</label><label>H₁ <select id="d1Side"><option value="left">μ &lt; μ₀ (left tail)</option><option value="right">μ > μ₀ (right tail)</option></select></label><label>α <select id="d1A">${ONE.map(a => `<option ${a === 0.05 ? 'selected' : ''}>${a}</option>`).join('')}</select></label></div>
  <div class="grid2"><div id="d1Out"></div><div id="d1Curve"></div></div></section>
 <section class="panel"><h2>t-test for two independent groups ${NOT}</h2>
  <p class="note">Compares two group means (e.g. experimental vs control). H₀: μ₁ = μ₂, H₁: μ₁ ≠ μ₂. Equal variances: t = (x̄₁ − x̄₂)/[S<sub>p</sub>√(1/n₁ + 1/n₂)], S<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²]/(n₁ + n₂ − 2), df = n₁ + n₂ − 2. Unequal: t = (x̄₁ − x̄₂)/√(s₁²/n₁ + s₂²/n₂), df = the smaller of n₁ − 1, n₂ − 1 (book).</p>
  <div class="actions"><span class="lbl">Load:</span><button class="btn small" data-tg="191,38,8,199,12,10,u">Book: farm sizes</button><button class="btn small" data-tg="13,1.78885,6,10,1.41421,6,e">Notes: groups A and B</button></div>
  <div class="ctrl"><label>x̄₁ ${nIn('tgX1', 191, 70)}</label><label>s₁ ${nIn('tgS1', 38, 70)}</label><label>n₁ ${nIn('tgN1', 8, 55)}</label><label>x̄₂ ${nIn('tgX2', 199, 70)}</label><label>s₂ ${nIn('tgS2', 12, 70)}</label><label>n₂ ${nIn('tgN2', 10, 55)}</label>
   <label>variances <select id="tgV"><option value="u">unequal</option><option value="e">equal (pooled)</option></select></label></div><div id="tgOut"></div></section>`;
AD.extra = () => {
  const d1 = () => { const xb = val('d1X'), S = val('d1S'), n = Math.max(2, Math.round(val('d1n', 2))), mu = val('d1Mu'), side = $('#d1Side').value, a = +$('#d1A').value; if (!(S > 0)){ $('#d1Out').innerHTML = '<p class="trap">S must be positive.</p>'; return; }
    const se = S / Math.sqrt(n), t = (xb - mu) / se, df = n - 1, c = tcrit(df, a, 1), rej = side === 'left' ? t < -c : t > c, a2 = TWO.includes(a) ? a : 2 * a, c2 = tcrit(df, a2, 2), rej2 = Math.abs(t) > c2;
    $('#d1Out').innerHTML = steps([`H₀: μ = ${fmt(mu, 4)} · H₁: μ ${side === 'left' ? '&lt;' : '>'} ${fmt(mu, 4)} (one-tailed, ${side})`, `t = (${fmt(xb, 4)} − ${fmt(mu, 4)}) ÷ (${fmt(S, 4)}/√${n}) = ${t2s(t)}`, `df = ${df}${tRow(df) !== df ? ` (row ${tRow(df)})` : ''}; one tail α = ${a} ⇒ ${side === 'left' ? '−' : '+'}${c.toFixed(3)}`,
      `${t2s(t)} ${side === 'left' ? (rej ? '&lt;' : '≥') : (rej ? '>' : '≤')} ${side === 'left' ? '−' : '+'}${c.toFixed(3)} ⇒ <b>${rej ? 'reject H₀' : 'do not reject H₀'}</b>`, `Syllabus two-tailed check at α = ${a2}: ±${c2.toFixed(3)} ⇒ ${rej2 ? 'reject' : 'do not reject'} — ${rej === rej2 ? 'the same decision' : '<b>a different decision</b>: the tails matter'}`]);
    $('#d1Curve').innerHTML = tCurve({df, c, tails:side, t}); };
  ['#d1X', '#d1S', '#d1n', '#d1Mu', '#d1Side', '#d1A'].forEach(s => $(s).oninput = d1);
  $$('[data-d1]').forEach(b => b.onclick = () => { const [x, S, n, mu, side, a] = b.dataset.d1.split(','); $('#d1X').value = x; $('#d1S').value = S; $('#d1n').value = n; $('#d1Mu').value = mu; $('#d1Side').value = side; $('#d1A').value = a; d1(); }); d1();
  const tg = () => { const x1 = val('tgX1'), s1 = val('tgS1'), n1 = Math.max(2, Math.round(val('tgN1', 2))), x2 = val('tgX2'), s2 = val('tgS2'), n2 = Math.max(2, Math.round(val('tgN2', 2))), eq = $('#tgV').value === 'e';
    let se, df, st;
    if (eq){ const sp = Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2)); se = sp * Math.sqrt(1 / n1 + 1 / n2); df = n1 + n2 - 2; st = [`S<sub>p</sub> = √{[(${n1} − 1)(${fmt(s1, 4)})² + (${n2} − 1)(${fmt(s2, 4)})²]/(${n1} + ${n2} − 2)} = ${fmt(sp, 4)}`, `SE = S<sub>p</sub>√(1/${n1} + 1/${n2}) = ${fmt(se, 4)}; df = ${df}`]; }
    else { se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2); df = Math.min(n1, n2) - 1; st = [`SE = √(${fmt(s1, 4)}²/${n1} + ${fmt(s2, 4)}²/${n2}) = ${fmt(se, 4)}`, `df = smaller of ${n1 - 1} and ${n2 - 1} = ${df}`]; }
    const t = (x1 - x2) / se, c = tcrit(df, 0.05, 2), rej = Math.abs(t) > c;
    $('#tgOut').innerHTML = `<div class="grid2"><div>${steps([`H₀: μ₁ = μ₂ · H₁: μ₁ ≠ μ₂`, ...st, `t = (${fmt(x1, 4)} − ${fmt(x2, 4)})/${fmt(se, 4)} = ${t2s(t)}`, `Two tails α = 0.05 ⇒ ±${c.toFixed(3)}; |t| ${rej ? '>' : '≤'} ${c.toFixed(3)} ⇒ <b>${rej ? 'reject H₀: the means differ' : 'do not reject H₀'}</b>`])}</div><div>${tCurve({df, c, tails:'two', t})}</div></div>`; };
  ['#tgX1', '#tgS1', '#tgN1', '#tgX2', '#tgS2', '#tgN2', '#tgV'].forEach(s => $(s).oninput = tg);
  $$('[data-tg]').forEach(b => b.onclick = () => { const v = b.dataset.tg.split(','); ['tgX1', 'tgS1', 'tgN1', 'tgX2', 'tgS2', 'tgN2'].forEach((id, i) => $('#' + id).value = v[i]); $('#tgV').value = v[6]; tg(); }); tg();
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which idea? Recognise the question type</h2>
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
  <p class="lede">${EX.length} questions: every worked example, activity and Exercise 5.1 question of the book's Unit 5, plus the Notes' examples. Topics marked "(extra)" are in the book but not in the 2026-27 exam.</p>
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
    ['Population, sample', 'population = whole group (size N) · sample = the part studied (n &lt; N) · census = every member · sample survey = a part'],
    ['Simple random', 'every member equally likely; <sup>N</sup>C<sub>n</sub> equally likely samples · lottery or random numbers (skip out-of-range numbers and repeats) · P(a member is in the sample) = n/N'],
    ['Systematic random', 'k = N/n · random start r from 1 to k · r, r + k, r + 2k, …'],
    ['Bias', 'unbiased = equal chance (probability sampling) · biased: voluntary response, undercoverage, convenience, response bias · representative = random + large enough'],
    ['Parameter vs statistic', 'parameter: population, Greek (μ, σ, σ²), fixed · statistic: sample, English (x̄, S, S²), varies · sampling error = x̄ − μ'],
    ['Sampling distribution', 'distribution of x̄ over all samples of size n · mean μ · SD = standard error σ/√n (estimate S/√n)'],
    ['CLT', 'for large n (≥ 30) x̄ is approximately normal, whatever the population shape'],
    ['Confidence interval', 'statistic ± margin of error, at a confidence level · "95%": about 95 of 100 such intervals contain μ'],
    ['Hypotheses', 'H₀: μ = μ₀ (no difference, always "=") · H₁: μ ≠ μ₀ (non-directional ⇒ two-tailed) · about μ, never x̄'],
    ['Degrees of freedom', 'df = n − 1 (values free to vary)'],
    ['One-sample t-test', 't = (x̄ − μ₀)/(S/√n) · S = √[Σ(x − x̄)²/(n − 1)] · σ unknown, population ≈ normal, small n'],
    ['Decision', 'two tails: |t| > t(Area in Two Tails α, df) ⇒ reject H₀ (significant); else do not reject · 5%: df 4 → 2.776, 9 → 2.262, 15 → 2.131, 24 → 2.064, 29 → 2.045, ∞ → 1.960'],
    ['Five steps', 'hypotheses → t → df and table value → decision → conclusion in words'],
    ['Extras (not examined)', 'one-tailed: all of α in one tail (Area in One Tail) · two groups: t = (x̄₁ − x̄₂)/SE of the difference; pooled S<sub>p</sub> (df n₁ + n₂ − 2) or √(s₁²/n₁ + s₂²/n₂) (df smaller of n₁ − 1, n₂ − 1)']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>"Biased or unbiased?" without naming the method and saying who has no chance of being chosen.</li><li>Treating a large sample as automatically unbiased (an online poll of 10,000 is still voluntary response).</li><li>Systematic start bigger than k; k written as n/N.</li>
  <li>Writing hypotheses with x̄, or H₀ with "≠".</li><li>Confusing σ with the standard error σ/√n; saying a 95% CI contains 95% of the data.</li>
  <li>df = n instead of n − 1; S computed with n instead of n − 1; dividing by S instead of S/√n.</li><li>Using the one-tail column for a two-tailed test (1.734 instead of 2.101 at df 18, α = 0.05); comparing t instead of |t| when t is negative.</li><li>Writing "H₀ is proved" — say "do not reject" (or "accept"); not ending with a sentence in the words of the question.</li>
  <li>Book slips: rainfall example — H₁ is worded "significantly higher" but x̄ = 6.2 &lt; 8, the test is two-tailed (±2.776) and the conclusion is "less than average", so H₁: μ ≠ 8 (t = −3.10 with S rounded to 1.30; −3.09 unrounded); the rule "reject if t is greater than the critical t" should compare |t|; Ex 5.1 Q4 key "Yes. Null hypothesis accepted" contradicts itself — H₀ is not rejected, so No; Q5 gives no n (Σx = 127808 = 64 × 1997 ⇒ n = 64); Q6 key "Null hypothesis is accepted" — t = −3.10, H₀ is rejected (the inspector is right); "Undercover" should be undercoverage; "probability of every selection is 1/50" is one draw — being among the 10 is 1/5; two-group example prints critical values "−2.365 and −2.365" (±2.365) and drops the squares in s₁²/n₁ + s₂²/n₂; "Interferences" = inferences, "degrees of independence" = degrees of freedom.</li></ul></section>`;

/* ================= UPGRADE (2026-12-06): an animation, an example dropdown and commerce cards on every concept tab =================
   x7Scene(id, sc, t) draws scene sc (kind sc.k) at time t ∈ [0, 1] into #<id>G (picture) and #<id>R (working).
   Dropdown items {t, tag, q, steps, sc, biz?, id? (EX id) | tp + p (template name + parameters) | key (option letter)};
   every item's steps come from the same templates T as the Examples tab (numbers are never typed twice). */
const sg01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), ease = u => u * u * (3 - 2 * u);
const nShown = (t, n, a = 0.08, b = 0.92) => t <= a ? 0 : Math.min(n, Math.floor(sg01(t, a, b) * n) + 1);
const svgBox = (W, H, g, aria) => `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="${aria}">${g}</svg>`;
const seeded = (N, seed) => { const r = rng(seed), a = Array.from({length:N}, (_, i) => i + 1); for (let i = N - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const FILL7 = {pick:'var(--a1)', cur:'var(--a3)', ok:'color-mix(in srgb,var(--a2) 26%,var(--paper))', mine:'var(--a2)'};
function x7Grid(N, st, aria){
  if (N > 150) return x7Strip(N, st, aria);
  const C = 10, R = Math.ceil(N / C), cw = 44, ch = R > 8 ? 24 : 30, W = C * cw + 8, H = R * ch + 8; let g = '';
  for (let i = 1; i <= N; i++){ const s = st(i) || '', x = 4 + (i - 1) % C * cw, y = 4 + Math.floor((i - 1) / C) * ch, dark = s === 'pick' || s === 'cur' || s === 'mine';
    g += `<g ${s === 'no' ? 'opacity=".2"' : ''}><rect x="${x + 1.5}" y="${y + 1.5}" width="${cw - 3}" height="${ch - 3}" rx="5" style="fill:${FILL7[s] || 'var(--paper)'};stroke:${s === 'cur' ? 'var(--ink)' : 'var(--line)'};stroke-width:${s === 'cur' ? 2.5 : 1}"/><text x="${x + cw / 2}" y="${y + ch / 2 + 4}" text-anchor="middle" style="font-size:12px;fill:${dark ? '#fff' : 'var(--ink)'}">${i}</text></g>`; }
  return svgBox(W, H, g, aria || 'population, one box per member');
}
function x7Strip(N, st, aria){ const W = 460, H = 84, X = i => 20 + (i - 1) / (N - 1) * (W - 40);
  let g = `<line class="axis" x1="20" x2="${W - 20}" y1="50" y2="50"/><text x="20" y="70" text-anchor="middle">1</text>`;
  niceTicks(1, N, 6).filter(v => v > N * 0.06).forEach(v => g += `<line x1="${X(v)}" x2="${X(v)}" y1="50" y2="55" style="stroke:var(--ink)"/><text x="${X(v)}" y="70" text-anchor="middle">${v}</text>`);
  for (let i = 1; i <= N; i++){ const s = st(i); if (s === 'pick') g += `<circle cx="${X(i)}" cy="42" r="4" style="fill:var(--a1)"/>`; if (s === 'ok') g += `<rect x="${X(i) - 1.5}" y="38" width="3" height="10" style="fill:var(--a2);opacity:.5"/>`; }
  for (let i = 1; i <= N; i++) if (st(i) === 'cur') g += `<circle cx="${X(i)}" cy="36" r="6" style="fill:var(--a3)"/><text x="${clamp(X(i), 30, W - 30)}" y="22" text-anchor="middle" style="fill:var(--ink);font-weight:600;font-size:12px">${i}</text>`;
  return svgBox(W, H, g, aria || `members 1 to ${N}`); }
const lst = (a, k = 18) => a.length > k ? a.slice(0, k).join(', ') + ', …' : a.join(', ');
const BIASK = ['all', 'first', 'sys', 'vol', 'under', 'all', 'first', 'lead', 'all', 'end5', 'sys', 'under', 'all'];   // the picture for each plan of the BIAS bank
const BIASW = {all:['Everyone can be chosen and every member has the same chance: simple random sampling.', false], sys:['A random start, then every k-th member: before the start is drawn, every member has the same chance.', false],
  first:['Only the easiest-to-reach members (the first few) can ever be chosen: convenience sampling.', true], vol:['Only the members who choose to answer are in the sample: voluntary response.', true],
  under:['The faded part of the population can never be reached: undercoverage.', true], lead:['Everyone can be chosen, but the leading question pushes every answer one way: response bias.', true]};
function biasOf(pat){ if (/^end/.test(pat)){ const d = +pat.slice(3); return [`Only roll numbers ending in ${d} can be chosen; everyone else has no chance at all.`, true, i => i % 10 === d % 10]; }
  const V = new Set(seeded(40, 5).slice(0, 9)), reach = {all:() => true, sys:() => true, lead:() => true, first:i => i <= 8, vol:i => V.has(i), under:i => i <= 28}[pat];
  return [BIASW[pat][0], BIASW[pat][1], reach]; }
const POPS2 = {right:POPS.right, book:POPS.book};
const CONV = {};
function meanDist(key, n){ const id = key + n; if (CONV[id]) return CONV[id]; const P = POPS2[key], p = P.w.map(w => w / P.W); let d = [1];
  for (let k = 0; k < n; k++){ const e = Array(d.length + p.length - 1).fill(0); d.forEach((a, i) => p.forEach((b, j) => e[i + j] += a * b)); d = e; }
  return CONV[id] = d.map((q, i) => [P.v[0] + i * P.step / n, q / (P.step / n)]); }
const Z20 = [0.3, -1.2, 0.8, -0.4, 2.3, 0.1, -0.9, 1.4, -0.2, 0.6, -1.7, 0.9, -0.6, 1.1, -0.1, 0.4, -1.3, 1.8, -0.8, 0.2];   // 20 fixed sample results (in SE units) for the "how often does it catch μ" picture
const SC7 = {
  ps(s, t){ const smp = new Set(seeded(s.N, s.N * 7 + s.n).slice(0, s.n)), all = nShown(t, s.N, 0, 0.35), m = nShown(t, s.n, 0.4, 0.92), order = [...smp];
    const lit = new Set(order.slice(0, m));
    return {g:x7Grid(s.N, i => lit.has(i) ? (t < 1 && i === order[m - 1] ? 'cur' : 'pick') : i <= all ? 'ok' : ''),
      r:`<div class="stats-row">${stat('population N', s.N, 'acc')}${stat('sample n', `${m} / ${s.n}`, 'a1')}</div><p class="note"><span class="sw" style="background:var(--a2)"></span> ${s.lab ? s.lab[0] : 'the population: the whole group'} · <span class="sw" style="background:var(--a1)"></span> ${s.lab ? s.lab[1] : 'the sample: the part we study'}</p>${s.sym ? `<p class="note">Measured on all N ⇒ <b>parameter</b> (${s.sym[0]}); measured on the n chosen ⇒ <b>statistic</b> (${s.sym[1]}).</p>` : ''}`}; },
  sys(s, t){ const k = s.N / s.n, picks = Array.from({length:s.n}, (_, i) => s.r + k * i), m = nShown(t, s.n, 0.15), P = new Set(picks.slice(0, m));
    const st = i => P.has(i) ? (t < 1 && i === picks[m - 1] ? 'cur' : 'pick') : m === 0 && i <= k ? (t > 0.06 && i === s.r ? 'cur' : 'ok') : '';
    return {g:x7Grid(s.N, st, 'systematic sample'), r:`<div class="stats-row">${stat('k = N/n', `${s.N}/${s.n} = ${fmt(k, 2)}`, 'acc')}${stat('random start', t > 0.06 ? s.r : '…', 'a3')}${stat('chosen', `${m} / ${s.n}`, 'a1')}</div>
      <p class="note">${m ? 'Chosen: ' + lst(picks.slice(0, m)) + (m === s.n ? ` — every ${k}${[11, 12, 13].includes(k % 100) ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th'} member after ${s.r}.` : ' …') : `Draw a random start between 1 and k = ${fmt(k, 2)} (shaded), then keep adding ${fmt(k, 2)}.`}</p>`}; },
  rnt(s, t){ const ev = [], ch = []; for (const x of s.seq){ if (ch.length >= s.n) break; const ok = x >= 1 && x <= s.N && !ch.includes(x); ev.push([x, ok ? '✓ chosen' : x < 1 || x > s.N ? (x ? `✗ above ${s.N}` : '✗ 00 not used') : '✗ repeat']); if (ok) ch.push(x); }
    const m = nShown(t, ev.length, 0.06), got = new Set(ev.slice(0, m).filter(e => e[1][0] === '✓').map(e => e[0])), cur = m ? ev[m - 1][0] : null;
    return {g:x7Grid(s.N, i => i === cur && t < 1 && got.has(i) ? 'cur' : got.has(i) ? 'pick' : ''), r:`<div class="atw"><table class="atab"><tr><th>random number</th><th style="text-align:left">what to do</th></tr>${ev.slice(0, m).map((e, i) => `<tr class="${i === m - 1 ? 'hot' : ''}"><td>${p2(e[0])}</td><td style="text-align:left">${e[1]}</td></tr>`).join('')}</table></div>
      <p class="note">Sample so far (${got.size} of ${s.n}): ${[...got].map(p2).join(', ') || '—'}</p>`}; },
  comb(s, t){ const {N, n} = s, C = comb(N, n);
    if (N <= 6 && n === 2){ const L = 'ABCDEF'.slice(0, N).split(''), pr = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) pr.push(L[i] + L[j]); const m = nShown(t, pr.length);
      return {g:`<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:18px 0">${pr.map((p, i) => `<span class="badge ${i < m ? 'big' : 'ghost'}" style="font-size:20px;padding:8px 14px;opacity:${i < m ? 1 : 0.25}">${p}</span>`).join('')}</div>`,
        r:`<div class="stats-row">${stat('samples listed', `${m} / ${C}`, 'a1')}${stat(`<sup>${N}</sup>C<sub>2</sub>`, C, 'acc')}</div><p class="note">Each of the ${C} samples is equally likely: chance 1/${C} each.</p>`}; }
    const m = nShown(t, n), smp = new Set(seeded(N, N * 3 + n).slice(0, m)), rows = []; let c = 1;
    for (let j = 1; j <= n; j++){ c = c * (N - j + 1) / j; rows.push([j, `× ${N - j + 1} ÷ ${j}`, Math.round(c).toLocaleString('en-IN')]); }
    return {g:x7Grid(N, i => smp.has(i) ? 'pick' : ''), r:`<div class="atw"><table class="atab"><tr><th>size j</th><th>step</th><th><sup>${N}</sup>C<sub>j</sub></th></tr>${rows.map((x, i) => `<tr class="${i === m - 1 ? 'hot' : ''}"><td>${x[0]}</td><td>${i < m ? x[1] : ''}</td><td>${i < m ? x[2] : '…'}</td></tr>`).join('')}</table></div><p class="note"><sup>${N}</sup>C<sub>j</sub> = <sup>${N}</sup>C<sub>j−1</sub> × (${N} − j + 1) ÷ j. ${m === n ? `<b>${C.toLocaleString('en-IN')}</b> possible samples of ${n}.` : ''}</p>`}; },
  chance(s, t){ const {N, n, one} = s, me = Math.max(1, Math.round(N / 3));
    if (one){ const seq = seeded(N, N + 11).slice(0, 14), m = Math.min(13, Math.floor(t * 14)), cur = seq[m];
      return {g:x7Grid(N, i => i === cur ? 'cur' : i === me ? 'mine' : ''), r:`<div class="stats-row">${stat('members N', N, 'acc')}${stat('your chance on one draw', `1/${N}`, 'a1')}</div><p class="note"><span class="sw" style="background:var(--a2)"></span> member ${me} (you). On a single draw the pointer can stop on any of the ${N} boxes with the same chance: 1/${N} = ${fmt(1 / N, 4)}.</p>`}; }
    const smp = seeded(N, N * 5 + n).filter(i => i !== me).slice(0, n), m = nShown(t, n), S = new Set(smp.slice(0, m));
    return {g:x7Grid(N, i => S.has(i) ? 'pick' : i === me ? 'mine' : ''), r:`<div class="stats-row">${stat('chosen', `${m} / ${N}`, 'a1')}${stat('chance of being chosen', `${n}/${N} = ${fmt(n / N, 4)}`, 'acc')}</div><div style="height:12px;border-radius:6px;background:var(--line);overflow:hidden"><div style="height:100%;width:${(m / N * 100).toFixed(1)}%;background:var(--a1)"></div></div><p class="note">${n} of the ${N} boxes end up chosen, so any one member (like box ${me}) is in the sample with chance ${n}/${N}.</p>`}; },
  bias(s, t){ const [why, biased, reach] = biasOf(s.pat), N = 40, sh = seeded(N, 23), first = s.pat === 'first', sys = s.pat === 'sys';
    const picks = (sys ? [3, 8, 13, 18, 23, 28, 33, 38] : first ? [1, 2, 3, 4, 5, 6, 7, 8] : sh.filter(reach)).slice(0, 8), a = nShown(t, N, 0, 0.42), m = nShown(t, picks.length, 0.48, 0.9), P = new Set(picks.slice(0, m));
    const st = i => P.has(i) ? 'pick' : i <= a ? (reach(i) ? 'ok' : 'no') : '';
    return {g:x7Grid(N, st, 'who can be chosen'), r:`<p class="note"><span class="sw" style="background:color-mix(in srgb,var(--a2) 26%,var(--paper))"></span> can be chosen · faded = no chance · <span class="sw" style="background:var(--a1)"></span> chosen</p>
      ${s.pat === 'lead' && m ? `<p class="note">Each chosen person hears: <i>"Don't you agree…?"</i> → answers pushed to "yes".</p>` : ''}
      <div class="lights"><div><i class="${t >= 0.94 ? (biased ? 'off' : 'on') : ''}"></i>${t >= 0.94 ? `<b>${biased ? 'Biased' : 'Unbiased'}.</b> ${why}` : 'Who has a chance of being chosen?'}</div></div>`}; },
  rep(s, t){ const N = 40, A = Math.round(s.pct * N / 100), inA = sh => sh.filter(i => i <= A), sh = seeded(N, 41), k = Math.round(s.pct * 8 / 100), picks = inA(sh).slice(0, k).concat(sh.filter(i => i > A).slice(0, 8 - k)).sort((x, y) => sh.indexOf(x) - sh.indexOf(y));
    const m = nShown(t, 8, 0.3), P = picks.slice(0, m), hit = P.filter(i => i <= A).length;
    return {g:x7Grid(N, i => P.includes(i) ? 'pick' : t > 0.05 && i <= A ? 'ok' : ''), r:`<div class="stats-row">${stat('share in the population', s.pct + '%', 'acc')}${stat('share in the sample', m ? `${hit}/${m} = ${fmt(hit / m * 100, 1)}%` : '…', 'a1')}</div><p class="note"><span class="sw" style="background:color-mix(in srgb,var(--a2) 26%,var(--paper))"></span> members with the feature. A representative sample mirrors the population: its share carries over.</p>`}; },
  exact(s, t){ const v = [2, 4, 6, 8], n = s.n, all = []; const rec = p => { if (p.length === n){ all.push(p); return; } v.forEach(x => rec(p.concat([x]))); }; rec([]);
    const m = nShown(t, all.length, 0.02, 0.9), cnt = {}, W = 460, H = 220, X = x => 30 + (x - 1.5) / 7 * (W - 60), r = n === 2 ? 7 : 5;
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="190" y2="190"/>`; [2, 3, 4, 5, 6, 7, 8].forEach(x => g += `<text x="${X(x)}" y="206" text-anchor="middle">${x}</text>`);
    g += `<line x1="${X(5)}" x2="${X(5)}" y1="20" y2="190" style="stroke:var(--neg);stroke-width:1.4" stroke-dasharray="5 4"/><text x="${X(5) + 5}" y="30" style="fill:var(--neg);font-weight:600">μ = 5</text>`;
    all.slice(0, m).forEach((p, i) => { const x = mean(p), k = cnt[x] = (cnt[x] || 0) + 1; g += `<circle cx="${X(x)}" cy="${190 - r - (k - 1) * (2 * r + 1)}" r="${r}" style="fill:${i === m - 1 && t < 1 ? 'var(--a3)' : 'var(--accent)'};opacity:.85"/>`; });
    const ms = all.slice(0, m).map(mean), mm = m ? mean(ms) : NaN, sd = m ? Math.sqrt(sum(ms.map(x => (x - mm) ** 2)) / m) : NaN, last = all[m - 1];
    return {g:svgBox(W, H, g, 'sample means stacking up'), r:`<div class="stats-row">${stat('samples', `${m} / ${all.length}`, 'a1')}${stat('mean of the x̄\'s', m ? fmt(mm, 3) : '…', 'acc')}${stat('SD of the x̄\'s', m ? fmt(sd, 4) : '…', 'a2')}</div><p class="note">${last ? `Latest sample (${last.join(', ')}) ⇒ x̄ = ${fmt(mean(last), 3)}. ` : ''}${m === all.length ? `All ${all.length} samples: mean of the means = μ = 5; SD = σ/√${n} = ${fmt(Math.sqrt(5 / n), 4)}.` : 'Each dot is one sample mean.'}</p>`}; },
  se(s, t){ const ses = s.ns.map(n => s.sigma / Math.sqrt(n)), K = ses.length, m = nShown(t, K, 0.05, 0.9), smax = Math.max(...ses), smin = Math.min(...ses), W = 460, H = 210, X = v => 20 + (v + 3.6 * smax) / (7.2 * smax) * (W - 40), pk = npdf(0, 0, smin), Y = v => 175 - v / pk * 145;
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="175" y2="175"/><text x="${X(0)}" y="193" text-anchor="middle">μ</text>`;
    niceTicks(-3.4 * smax, 3.4 * smax, 6).filter(v => v).forEach(v => g += `<line x1="${X(v)}" x2="${X(v)}" y1="175" y2="179" style="stroke:var(--ink)"/><text x="${X(v)}" y="193" text-anchor="middle">${v > 0 ? '+' : ''}${fmt(v, 2)}</text>`);
    const COL = ['var(--a2)', 'var(--a1)', 'var(--accent)', 'var(--a3)'];
    ses.slice(0, m).forEach((se, j) => { const pts = Array.from({length:121}, (_, i) => { const x = -3.6 * smax + 7.2 * smax * i / 120; return `${X(x).toFixed(1)},${Y(npdf(x, 0, se)).toFixed(1)}`; });
      g += `<path d="M${pts.join(' L')}" fill="none" style="stroke:${COL[j % 4]};stroke-width:${j === m - 1 ? 2.6 : 1.4}"/>`; });
    if (m){ const se = ses[m - 1]; g += `<line x1="${X(-se)}" x2="${X(se)}" y1="${Y(npdf(se, 0, se))}" y2="${Y(npdf(se, 0, se))}" style="stroke:var(--ink);stroke-width:1.5"/><text x="${X(se) + 4}" y="${Y(npdf(se, 0, se)) + 4}" style="fill:var(--ink);font-size:12px">±SE</text>`; }
    return {g:svgBox(W, H, g, 'sampling distributions of the mean'), r:`<div class="atw"><table class="atab"><tr><th>n</th><th>√n</th><th>SE = ${s.sigma}/√n</th></tr>${s.ns.map((n, j) => `<tr class="${j === m - 1 ? 'hot' : ''}"><td>${n}</td><td>${j < m ? fmt(Math.sqrt(n), 4) : '…'}</td><td>${j < m ? fmt(ses[j], 4) : '…'}</td></tr>`).join('')}</table></div><p class="note">σ = ${s.sigma}. A bigger sample ⇒ a narrower curve of x̄: four times the sample halves the SE.</p>`}; },
  err(s, t){ const xs = s.xbs, lo0 = Math.min(s.mu, ...xs), hi0 = Math.max(s.mu, ...xs), pad = Math.max(1, (hi0 - lo0) * 0.25), lo = lo0 - pad, hi = hi0 + pad, W = 460, H = 60 + 26 * xs.length, X = v => 30 + (v - lo) / (hi - lo) * (W - 60), m = nShown(t, xs.length, 0.18, 0.9);
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="${H - 30}" y2="${H - 30}"/>`; niceTicks(lo, hi, 6).filter(v => v >= lo && v <= hi).forEach(v => g += `<text x="${X(v)}" y="${H - 12}" text-anchor="middle">${fmt(v, 2)}</text>`);
    g += `<line x1="${X(s.mu)}" x2="${X(s.mu)}" y1="12" y2="${H - 30}" style="stroke:var(--ink);stroke-width:1.5;opacity:${ease(sg01(t, 0, 0.15))}" stroke-dasharray="4 3"/><text x="${X(s.mu) + 4}" y="14" style="fill:var(--ink);font-weight:600">μ = ${fmt(s.mu, 3)}</text>`;
    xs.slice(0, m).forEach((x, i) => { const y = 34 + i * 26, u = i === m - 1 ? ease(sg01(t, 0.18 + 0.72 * i / xs.length, 0.18 + 0.72 * (i + 1) / xs.length)) : 1, xe = s.mu + (x - s.mu) * (t >= 1 ? 1 : u), col = x >= s.mu ? 'var(--pos)' : 'var(--neg)';
      g += `<line x1="${X(s.mu)}" x2="${X(xe)}" y1="${y}" y2="${y}" style="stroke:${col};stroke-width:3"/><circle cx="${X(xe)}" cy="${y}" r="5" style="fill:var(--a1)"/><text x="${X(x) + (x >= s.mu ? 9 : -9)}" y="${y + 4}" text-anchor="${x >= s.mu ? 'start' : 'end'}" style="fill:var(--ink);font-size:12px">x̄ = ${fmt(x, 3)}</text>`; });
    return {g:svgBox(W, H, g, 'sampling errors'), r:`<div class="atw"><table class="atab"><tr><th>sample</th><th>x̄</th><th>error x̄ − μ</th></tr>${xs.map((x, i) => `<tr class="${i === m - 1 ? 'hot' : ''}"><td>${i + 1}</td><td>${i < m ? fmt(x, 3) : '…'}</td><td>${i < m ? (x - s.mu > 0 ? '+' : '') + fmt(x - s.mu, 3) : '…'}</td></tr>`).join('')}</table></div><p class="note">Green arrows: the sample over-estimates; red: it under-estimates. Different samples, different errors — that is sampling error.</p>`}; },
  clt(s, t){ const key = s.pop || 'right', P = POPS2[key], n = 1 + Math.round(ease(t) * (s.nMax - 1)), d = meanDist(key, n), se = P.sd / Math.sqrt(n), W = 460, H = 210, x0 = P.v[0] - 0.5, x1 = P.v[P.v.length - 1] + 0.5, X = x => 30 + (x - x0) / (x1 - x0) * (W - 50);
    const ym = Math.max(...d.map(p => p[1]), npdf(0, 0, se)) * 1.12, Y = v => 180 - v / ym * 160;
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="180" y2="180"/>`; P.v.forEach(v => g += `<text x="${X(v)}" y="196" text-anchor="middle">${v}</text>`);
    g += n <= 2 ? d.map(p => `<rect x="${X(p[0] - 0.4 * P.step / n).toFixed(1)}" y="${Y(p[1]).toFixed(1)}" width="${(X(0.8 * P.step / n) - X(0)).toFixed(1)}" height="${(180 - Y(p[1])).toFixed(1)}" style="fill:var(--accent);opacity:.6"/>`).join('')
      : `<path d="M${X(d[0][0]).toFixed(1)},180 ${d.map(p => `L${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')} L${X(d[d.length - 1][0]).toFixed(1)},180 Z" style="fill:var(--accent);opacity:.45;stroke:var(--accent)"/>`;
    const nc = Array.from({length:121}, (_, i) => { const x = x0 + (x1 - x0) * i / 120; return `${X(x).toFixed(1)},${Y(npdf(x, P.mu, se)).toFixed(1)}`; });
    g += `<path d="M${nc.join(' L')}" fill="none" style="stroke:var(--a1);stroke-width:1.8" stroke-dasharray="5 4"/><line x1="${X(P.mu)}" x2="${X(P.mu)}" y1="16" y2="180" style="stroke:var(--neg)" stroke-dasharray="3 3"/><text x="${X(P.mu) + 4}" y="22" style="fill:var(--neg);font-weight:600">μ = ${fmt(P.mu, 2)}</text>`;
    return {g:svgBox(W, H, g, 'distribution of the sample mean as n grows'), r:`<div class="stats-row">${stat('sample size n', n, 'a1')}${stat('mean of x̄', fmt(P.mu, 3), 'acc')}${stat('SE = σ/√n', fmt(se, 3), 'a2')}</div><p class="note">${P.name} population (n = 1 shows the population itself). Exact distribution of x̄ for samples of ${n}; dashed orange = normal curve. ${n >= 30 ? '<b>n ≥ 30: practically a bell — the Central Limit Theorem.</b>' : n > 1 ? 'The lopsided shape is melting into a bell…' : ''}</p>`}; },
  ci(s, t){ const {est, m} = s, u = s.u || '', a = est - 2.3 * m, b = est + 2.3 * m, W = 460, H = 110, X = v => 20 + (v - a) / (b - a) * (W - 40), k = ease(sg01(t, 0.25, 0.85)), lo = est - m * k, hi = est + m * k;
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="72" y2="72"/>`; niceTicks(a, b, 6).filter(v => v >= a && v <= b).forEach(v => g += `<line x1="${X(v)}" x2="${X(v)}" y1="72" y2="76" style="stroke:var(--ink)"/><text x="${X(v)}" y="92" text-anchor="middle">${fmt(v, 3)}</text>`);
    if (k > 0) g += `<rect x="${X(lo)}" y="48" width="${Math.max(0, X(hi) - X(lo))}" height="14" rx="7" style="fill:var(--accent);opacity:.25"/><line x1="${X(lo)}" x2="${X(hi)}" y1="55" y2="55" style="stroke:var(--accent);stroke-width:3"/>`;
    g += `<circle cx="${X(est)}" cy="55" r="${6 * ease(sg01(t, 0, 0.2))}" style="fill:var(--a1)"/>`;
    if (t >= 0.85) g += `<text x="${X(est - m)}" y="38" text-anchor="middle" style="fill:var(--accent);font-weight:600">${fmt(est - m, 4)}</text><text x="${X(est + m)}" y="38" text-anchor="middle" style="fill:var(--accent);font-weight:600">${fmt(est + m, 4)}</text>`;
    return {g:svgBox(W, H, g, 'confidence interval'), r:`<div class="stats-row">${stat('estimate', fmt(est, 4) + u, 'a1')}${stat('margin', '± ' + fmt(m, 4), 'acc')}${stat('interval', t >= 0.85 ? `${fmt(est - m, 4)} to ${fmt(est + m, 4)}${u}` : '…', 'a2')}</div><p class="note">Start at the estimate, then go one margin of error each way.${s.lvl ? ` We are ${s.lvl}% confident the population value is inside.` : ''}</p>`}; },
  ciBack(s, t){ const {lo, hi} = s, u = s.u || '', est = (lo + hi) / 2, m = (hi - lo) / 2, a = lo - 1.2 * m, b = hi + 1.2 * m, W = 460, H = 110, X = v => 20 + (v - a) / (b - a) * (W - 40), k = ease(sg01(t, 0.3, 0.7)), pos = lo + (est - lo) * k;
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="72" y2="72"/>`; niceTicks(a, b, 6).filter(v => v >= a && v <= b).forEach(v => g += `<text x="${X(v)}" y="92" text-anchor="middle">${fmt(v, 3)}</text>`);
    g += `<g opacity="${ease(sg01(t, 0, 0.25))}"><rect x="${X(lo)}" y="48" width="${X(hi) - X(lo)}" height="14" rx="7" style="fill:var(--accent);opacity:.25"/><line x1="${X(lo)}" x2="${X(hi)}" y1="55" y2="55" style="stroke:var(--accent);stroke-width:3"/><text x="${X(lo)}" y="38" text-anchor="middle" style="fill:var(--accent);font-weight:600">${fmt(lo, 4)}</text><text x="${X(hi)}" y="38" text-anchor="middle" style="fill:var(--accent);font-weight:600">${fmt(hi, 4)}</text></g>`;
    if (t > 0.3) g += `<circle cx="${X(pos)}" cy="55" r="6" style="fill:var(--a1)"/>`;
    if (t >= 0.75) g += `<text x="${X(est)}" y="22" text-anchor="middle" style="fill:var(--a1);font-weight:600">estimate ${fmt(est, 4)}</text>`;
    return {g:svgBox(W, H, g, 'interval back to estimate and margin'), r:`<div class="stats-row">${stat('estimate = midpoint', t >= 0.7 ? fmt(est, 4) + u : '…', 'a1')}${stat('margin = half-width', t >= 0.85 ? fmt(m, 4) + u : '…', 'acc')}</div><p class="note">The interval is centred on the estimate: estimate = (lower + upper)/2, margin = (upper − lower)/2.</p>`}; },
  catch(s, t){ const z = ZL[s.lvl], m = nShown(t, 20, 0.05, 0.92), W = 460, H = 240, X = v => 30 + (clamp(v, -5.2, 5.2) + 5.2) / 10.4 * (W - 60);
    let g = `<line x1="${X(0)}" x2="${X(0)}" y1="10" y2="${H - 28}" style="stroke:var(--ink);stroke-width:1.5" stroke-dasharray="4 3"/><text x="${X(0) + 4}" y="12" style="fill:var(--ink)">μ</text><line class="axis" x1="20" x2="${W - 20}" y1="${H - 28}" y2="${H - 28}"/>`;
    let hit = 0; Z20.slice(0, m).forEach((v, i) => { const ok = Math.abs(v) <= z, y = 22 + i * 9.6; hit += ok; g += `<line x1="${X(v - z)}" x2="${X(v + z)}" y1="${y}" y2="${y}" style="stroke:${ok ? 'var(--pos)' : 'var(--neg)'};stroke-width:${ok ? 2.2 : 3.2}"/><circle cx="${X(v)}" cy="${y}" r="2.6" style="fill:${ok ? 'var(--pos)' : 'var(--neg)'}"/>`; });
    return {g:svgBox(W, H, g, 'twenty confidence intervals'), r:`<div class="stats-row">${stat('intervals', `${m} / 20`, 'a1')}${stat('contain μ', m ? `${hit} (${fmt(hit / m * 100, 0)}%)` : '…', 'a2')}${stat('level', s.lvl + '%', 'acc')}</div><p class="note">Each line is the interval from one sample (estimate ± ${fmt(z, 3)} SE). Red ones miss μ. "${s.lvl}% confident" means about ${s.lvl} of every 100 such intervals catch μ — μ itself never moves.</p>`}; },
  hyp(s, t){ const W = 460, H = 130, cx = 230, y = 66, par = s.par || 'μ', tails = s.tails || 'two', u1 = ease(sg01(t, 0, 0.3)), u2 = ease(sg01(t, 0.35, 0.9)), L = 180 * u2;
    const h0 = s.h0 || `H₀: ${par} = ${s.mu}`, h1 = s.h1 || `H₁: ${par} ${tails === 'two' ? '≠' : tails === 'left' ? '&lt;' : '>'} ${s.mu}`;
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="${y}" y2="${y}"/><text x="${cx}" y="${y + 20}" text-anchor="middle" style="fill:var(--ink);font-size:12px">${s.mu}${s.u ? ' ' + s.u : ''}</text>`;
    if (tails !== 'right' && L > 1) g += `<line x1="${cx - 10}" x2="${cx - 10 - L}" y1="${y - 16}" y2="${y - 16}" style="stroke:var(--neg);stroke-width:5;opacity:.7"/><path d="M${cx - 18 - L},${y - 16} l10,-7 v14 z" style="fill:var(--neg)"/>`;
    if (tails !== 'left' && L > 1) g += `<line x1="${cx + 10}" x2="${cx + 10 + L}" y1="${y - 16}" y2="${y - 16}" style="stroke:var(--neg);stroke-width:5;opacity:.7"/><path d="M${cx + 18 + L},${y - 16} l-10,-7 v14 z" style="fill:var(--neg)"/>`;
    if (u2 > 0.5) g += `<text x="${tails === 'two' ? cx : tails === 'left' ? cx - 100 : cx + 100}" y="${y - 34}" text-anchor="middle" style="fill:var(--neg);font-weight:600;font-size:14px">${h1}</text>`;
    g += `<circle cx="${cx}" cy="${y}" r="${7 * u1}" style="fill:var(--pos)"/>` + (u1 > 0.5 ? `<text x="${cx}" y="${y + 44}" text-anchor="middle" style="fill:var(--pos);font-weight:600;font-size:14px">${h0}</text>` : '');
    return {g:svgBox(W, H, g, 'null and alternative hypotheses'), r:`<div class="lights"><div><i style="background:var(--pos)"></i><b>H₀</b>: no difference — always holds the "=" (green dot).</div><div><i style="background:var(--neg)"></i><b>H₁</b>: the values H₀ leaves out (red arrows).</div></div><p class="note">${tails === 'two' ? 'H₁ points BOTH ways ⇒ non-directional ⇒ two-tailed test: reject H₀ if t is far out in either tail.' : `H₁ points one way ⇒ directional ⇒ one-tailed (${tails}) test — book extra, not in the 2026-27 exam.`}</p>`}; },
  df(s, t){ const n = s.n, C = Math.min(10, n), R = Math.ceil(n / C), bw = 44, bh = 30, W = C * bw + 8, H = R * bh + 8, m = nShown(t, n - 1, 0.05, 0.78), last = t >= 0.86;
    const lastV = s.xs ? n * s.m - sum(s.xs) : null; let g = '';
    for (let i = 0; i < n; i++){ const x = 4 + i % C * bw, y = 4 + Math.floor(i / C) * bh, isL = i === n - 1, on = isL ? last : i < m;
      g += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="5" style="fill:${on ? (isL ? 'var(--a3)' : 'color-mix(in srgb,var(--a2) 30%,var(--paper))') : 'var(--paper)'};stroke:var(--line)"/><text x="${x + bw / 2}" y="${y + bh / 2 + 4}" text-anchor="middle" style="font-size:${s.xs ? 12 : 11}px;fill:${on && isL ? '#fff' : 'var(--ink)'}">${on ? (isL ? (s.xs ? fmt(lastV, 3) : 'fixed') : s.xs ? fmt(s.xs[i], 3) : '✓') : ''}</text>`; }
    return {g:svgBox(W, H, g, 'values free to vary'), r:`<div class="stats-row">${stat('free choices', `${m} / ${n - 1}`, 'a2')}${s.xs ? stat('total must be', `${n} × ${s.m} = ${n * s.m}`, 'acc') : ''}${stat('df = n − 1', last ? n - 1 : '…', 'a1')}</div><p class="note">${last ? (s.xs ? `The last value is forced: ${n * s.m} − ${sum(s.xs)} = <b>${fmt(lastV, 3)}</b>. Only ${n - 1} values were free.` : `The last ${s.lab || 'one'} has no choice left, so only ${n - 1} were free.`) : `Choosing freely… (${s.lab || 'values'})`}</p>`}; },
  tt(s, t){ let xb = s.xb, S = s.S, n = s.n, df, tv, se = null;
    if (s.xs){ n = s.xs.length; xb = mean(s.xs); S = sdS(s.xs); }
    if (s.t != null){ tv = s.t; df = s.df; } else { se = S / Math.sqrt(n); tv = (xb - s.mu) / se; df = n - 1; }
    const tails = s.tails || 'two', a = s.a || 0.05, c = tcrit(df, a, tails === 'two' ? 2 : 1), u = ease(sg01(t, 0.25, 0.65)), rej = tails === 'two' ? Math.abs(tv) > c : tails === 'left' ? tv < -c : tv > c, sgn = tails === 'two' ? '±' : tails === 'left' ? '−' : '+';
    const g = tCurve({df:Math.min(df, 2000), c:t >= 0.65 ? c : null, tails, t:t >= 0.25 ? tv * u : null, W:480, H:230});
    return {g, r:`<div class="stats-row">${se != null ? stat('x̄ − μ₀', fmt(xb - s.mu, 4), 'acc') + stat('SE = S/√n', t >= 0.12 ? fmt(se, 4) : '…', 'a2') : ''}${stat('t', t >= 0.25 ? t2s(tv * u) : '…', 'a1')}${stat('df', df)}${stat(`table (α = ${a})`, t >= 0.65 ? sgn + c.toFixed(3) : '…', 'a3')}</div>
      <div class="lights"><div><i class="${t >= 0.88 ? (rej ? 'off' : 'on') : ''}"></i>${t >= 0.88 ? (rej ? '<b>Reject H₀</b>: t lies in a rejection tail.' : '<b>Do not reject H₀</b>: t lies in the middle region.') : 't slides out from 0; then the table value marks the tails.'}</div></div>${s.xs ? `<p class="note">Data: ${s.xs.join(', ')} ⇒ x̄ = ${fmt(xb, 4)}, S = ${fmt(S, 4)}.</p>` : ''}`}; },
  tab(s, t){ const tails = s.tails || 'two', L = tails === 'two' ? TWO : ONE, j = L.indexOf(s.a), row = tRow(s.df), ri = TROWS.indexOf(row), st0 = clamp(ri - 4, 0, TROWS.length - 6), win = TROWS.slice(st0, st0 + 6);
    const cr = st0 + Math.round(ease(sg01(t, 0, 0.4)) * (ri - st0)), cc = Math.round(ease(sg01(t, 0.42, 0.7)) * j), done = t >= 0.72, c = TT[row][j];
    const tab = `<div class="atw"><table class="atab"><tr><th>df</th>${L.map((x, k) => `<th style="${k === cc && t > 0.4 ? 'background:var(--hl);color:var(--hl-ink)' : ''}">${x}</th>`).join('')}</tr>${win.map(r => `<tr class="${TROWS.indexOf(r) === cr ? 'hot' : ''}"><td><b>${r}</b></td>${TT[r].map((x, k) => `<td style="${r === row && k === j && done ? 'background:var(--a1);color:#fff;font-weight:700' : k === cc && t > 0.4 ? 'background:color-mix(in srgb,var(--hl) 60%,transparent)' : ''}">${x.toFixed(3)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    return {g:tCurve({df:Math.min(s.df, 2000), c:t >= 0.8 ? c : null, tails, W:480, H:220}), r:`<p class="note">Row = df ${s.df}${row !== s.df ? ` (not listed ⇒ nearest smaller row <b>${row}</b>)` : ''}; column = "Area in ${tails === 'two' ? 'Two Tails' : 'One Tail'}" ${s.a}.</p>${tab}<p class="note">${done ? `Critical value${tails === 'two' ? 's' : ''}: <b>${tails === 'two' ? '±' : tails === 'left' ? '−' : '+'}${c.toFixed(3)}</b>` : 'Run down to the row, then across to the column…'}</p>`}; },
  two(s, t){ let x1, s1, n1, x2, s2, n2, se, df; const pooled = !!s.xs1;
    if (pooled){ n1 = s.xs1.length; n2 = s.xs2.length; x1 = mean(s.xs1); x2 = mean(s.xs2); s1 = sdS(s.xs1); s2 = sdS(s.xs2); se = Math.sqrt((ssq(s.xs1) + ssq(s.xs2)) / (n1 + n2 - 2)) * Math.sqrt(1 / n1 + 1 / n2); df = n1 + n2 - 2; }
    else { ({x1, s1, n1, x2, s2, n2} = s); se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2); df = Math.min(n1, n2) - 1; }
    const tv = (x1 - x2) / se, c = tcrit(df, 0.05, 2), rej = Math.abs(tv) > c, av = (x1 + x2) / 2, u = ease(sg01(t, 0.05, 0.55)), m1 = av + (x1 - av) * u, m2 = av + (x2 - av) * u;
    const sm = Math.max(s1, s2), lo = Math.min(x1, x2) - 3.2 * sm, hi = Math.max(x1, x2) + 3.2 * sm, W = 460, H = 200, X = v => 20 + (v - lo) / (hi - lo) * (W - 40), pk = Math.max(npdf(0, 0, s1), npdf(0, 0, s2)), Y = v => 160 - v / pk * 130;
    let g = `<line class="axis" x1="20" x2="${W - 20}" y1="160" y2="160"/>`; niceTicks(lo, hi, 6).filter(v => v >= lo && v <= hi).forEach(v => g += `<text x="${X(v)}" y="194" text-anchor="middle">${fmt(v, 2)}</text>`);
    [[m1, s1, 'var(--a2)', '1', -8], [m2, s2, 'var(--a1)', '2', 8]].forEach(([m, sd, col, lab, dx]) => { const pts = Array.from({length:101}, (_, i) => { const x = lo + (hi - lo) * i / 100; return `${X(x).toFixed(1)},${Y(npdf(x, m, sd)).toFixed(1)}`; });
      g += `<path d="M${pts.join(' L')}" fill="none" style="stroke:${col};stroke-width:2.4"/><line x1="${X(m)}" x2="${X(m)}" y1="${Y(npdf(m, m, sd))}" y2="160" style="stroke:${col}" stroke-dasharray="3 3"/><text x="${X(m) + dx}" y="${Y(npdf(m, m, sd)) - 6}" text-anchor="middle" style="fill:${col};font-weight:700;font-size:13px">${lab}</text>`; });
    if (pooled) [[s.xs1, 'var(--a2)', 170], [s.xs2, 'var(--a1)', 178]].forEach(([xs, col, y]) => xs.forEach(x => g += `<circle cx="${X(x)}" cy="${y}" r="3" style="fill:${col};opacity:.8"/>`));
    return {g:svgBox(W, H, g, 'two groups'), r:`<div class="stats-row">${stat('x̄₁', fmt(x1, 4), 'a2')}${stat('x̄₂', fmt(x2, 4), 'a1')}${stat('SE of the difference', t >= 0.55 ? fmt(se, 4) : '…', 'acc')}${stat('t', t >= 0.7 ? t2s(tv) : '…', 'a3')}${stat('df', df)}</div>
      <div class="lights"><div><i class="${t >= 0.88 ? (rej ? 'off' : 'on') : ''}"></i>${t >= 0.88 ? `|t| = ${t2s(Math.abs(tv))} ${rej ? '>' : '≤'} ${c.toFixed(3)} (two tails, 5%) ⇒ <b>${rej ? 'reject H₀: the means differ' : 'do not reject H₀'}</b>` : 'The two group curves move apart to their own means…'}</div></div><p class="note">${pooled ? 'Equal variances: pooled S<sub>p</sub>, df = n₁ + n₂ − 2.' : 'Unequal variances: SE = √(s₁²/n₁ + s₂²/n₂), df = smaller of n₁ − 1, n₂ − 1 (book).'} Book extra — not in the 2026-27 exam.</p>`}; },
};
function x7Scene(id, sc, t){ const G = document.getElementById(id + 'G'), R = document.getElementById(id + 'R'); if (!G || !R || !sc) return; const o = SC7[sc.k](sc, t); G.innerHTML = o.g; R.innerHTML = o.r;
  $$('.lights > div', R).forEach(d => { const w = document.createElement('span'); while (d.childNodes.length > 1) w.appendChild(d.childNodes[1]); d.appendChild(w); }); }   // light + one text block (keeps the sentence together on phones)
const x7Secs = sc => ({sys:2 + 0.25 * (sc.n || 0), rnt:2 + 0.45 * (sc.seq ? sc.seq.length : 0), exact:sc.n === 3 ? 7 : 4, clt:6, catch:6, df:2 + 0.12 * (sc.n || 0)}[sc.k] || 4);

/* ---------- item builders: the same templates T as the Examples tab ---------- */
const EXI = Object.fromEntries(EX.map(e => [e.id, e]));
function x7sc(tpl, p){ switch (tpl.name){
  case 'comb': return {k:'comb', N:p.N, n:p.n};
  case 'chance': return {k:'chance', N:p.N, n:p.n, one:!!p.one};
  case 'sys': return {k:'sys', N:p.N, n:p.n, r:p.r};
  case 'rnt': return {k:'rnt', N:p.N, n:p.n, seq:p.seq};
  case 'bias': return {k:'bias', pat:p.i != null ? BIASK[p.i] : p.pat};
  case 'serr': return {k:'err', mu:mean(p.pop), xbs:[mean(p.smp)]};
  case 'se': return {k:'se', sigma:p.sigma, ns:[p.n]};
  case 'seN': return {k:'se', sigma:p.sigma, ns:[Math.round((p.sigma / p.e) ** 2)]};
  case 'ci': return {k:'ci', est:p.est, m:p.m, u:p.u || '', lvl:p.lvl};
  case 'ciBack': return {k:'ciBack', lo:p.lo, hi:p.hi, u:p.u || ''};
  case 'df': return {k:'df', n:p.n};
  case 'dfLast': return {k:'df', n:p.xs.length + 1, m:p.m, xs:p.xs};
  case 'tcrit': return {k:'tab', df:p.n ? p.n - 1 : p.df, a:p.a, tails:'two'};
  case 'tone': return {k:'tab', df:p.df, a:p.a, tails:p.side};
  case 'ttest': return {k:'tt', xb:p.xb, mu:p.mu, S:p.S, n:p.n, a:p.a || 0.05, tails:'two'};
  case 'traw': return {k:'tt', xs:p.xs, mu:p.mu, a:p.a || 0.05, tails:'two'};
  case 'tdir': return {k:'tt', xb:p.xb, mu:p.mu, S:p.S, n:p.n, a:p.a || 0.05, tails:p.side};
  case 'two': return {k:'two', x1:p.x1, s1:p.s1, n1:p.n1, x2:p.x2, s2:p.s2, n2:p.n2};
  case 'twoP': return {k:'two', xs1:p.xs1, xs2:p.xs2};
} return {k:'ps', N:40, n:6}; }
const x7tag = e => /^(Book|Exercise)/.test(e.src) ? 'Book' : 'Exam';
const XE = (id, t, sc, biz) => { const e = EXI[id], r = e.tpl(e.p); return Object.assign({t, tag:x7tag(e), q:e.q, steps:r.steps, sc:sc || x7sc(e.tpl, e.p), id}, biz ? {biz} : {}); };
const XT = (t, tag, q, tpl, p, biz, sc) => { const r = tpl(p); return Object.assign({t, tag, q, steps:r.steps, sc:sc || x7sc(tpl, p), tp:tpl.name, p}, biz ? {biz} : {}); };
const XO = (t, tag, q, opts, k, steps, sc, biz) => Object.assign({t, tag, q:q + OPTS(opts), steps:steps.concat([`Answer: <b>(${'abcd'[k]}) ${opts[k]}</b>`]), sc, key:'abcd'[k]}, biz ? {biz} : {});
const PS = (N, n, lab, sym) => ({k:'ps', N, n, lab, sym}), BI = pat => ({k:'bias', pat}), HY = (mu, u, tails, o = {}) => Object.assign({k:'hyp', mu, u, tails}, o);

const X7I = {
  xsp:() => [
    XE('p1', 'Population: students who exercise', PS(60, 8, ['all students of the school (population)', 'the students you ask (sample)'])),
    XE('p2', 'Population: a week of computer chips', PS(80, 10, ['every chip made in the week', 'the chips the expert tests'])),
    XE('p4', 'Census or sample survey?', PS(40, 6, ['census: every member is counted', 'sample survey: only a part is studied'])),
    XE('p5', '4 members, samples of 2'), XE('p8', 'How many samples of 10 from 50?'), XE('p6', 'Chance on one draw (10 of 50)'), XE('p7', 'Chance of being among the 10 (book slip)'),
    XE('s1', 'Every 3rd of 12 roll numbers'), XE('s2', 'Random-number table: 5 of 80'), XE('s3', 'Systematic: 15 of 90 households'), XE('s5', 'Canteen survey: 30 of 600, start 13'),
    XE('b1', 'Teacher picks one student at random', BI('all')), XE('b2', 'Every fifth student at the gate', BI('sys')), XE('b3', 'Only roll numbers ending in 2', BI('end2')),
    XE('b4', 'TV ratings from phone directories', BI('under')), XE('b5', 'Representative sample: 75% male', {k:'rep', pct:75}), XE('b7', 'SMS vote for a TV show', BI('vol')),
    XE('b11', 'A leading survey question', BI('lead')), XE('b12', 'Online-only survey of farmers (book slip)', BI('under')),
    XT('Audit: every 20th of 400 vouchers', 'Commerce', 'An auditor checks a systematic sample of 20 vouchers out of 400 numbered vouchers. The random start is 7. Which vouchers are checked?', T.sys, {N:400, n:20, r:7}, 'Auditors cannot check every voucher. A systematic sample spreads the checks evenly over the year, and the random start means nobody can guess in advance which vouchers will be checked.'),
    XT('Mystery shopper: 5 of 60 stores', 'Commerce', 'A retail chain numbers its 60 stores 01 to 60 and picks 5 for a mystery-shopper visit using the random numbers 47 08 75 33 08 61 19 52 26. Which stores are visited?', T.rnt, {N:60, n:5, seq:[47, 8, 75, 33, 8, 61, 19, 52, 26]}, 'Random numbers stop managers from sending the shopper only to their best (or worst) stores, so the visit scores are fair across the chain.'),
    XT('Feedback cards at a restaurant', 'Commerce', 'A restaurant judges customer satisfaction only from the feedback cards that diners choose to fill in. Biased or unbiased?', T.bias, {b:true, pat:'vol', why:'voluntary response: only diners with strong feelings (very happy or very angry) bother to fill in the card'}, 'Self-selected feedback over-represents extreme views. A chain that wants a fair score asks a random sample of bills instead.'),
    XT('Packet testing: chance of being picked', 'Commerce', 'A packing unit fills 200 packets an hour and tests a simple random sample of 10 of them. What is the chance that a particular packet is tested?', T.chance, {N:200, n:10, one:false}, 'Every packet has the same 1-in-20 chance of being tested, so a worker cannot predict which packets escape the check — a cheap way to keep the whole batch honest.'),
    XT('Inspect 3 of 12 bank branches', 'Commerce', 'A bank will inspect 3 of its 12 branches, chosen at random. How many different samples of 3 branches are possible?', T.comb, {N:12, n:3}, 'With 220 equally likely sets of branches, no branch manager can assume they will be skipped.'),
  ],
  xds:() => [
    XE('d1', 'All samples of 2 from {2, 4, 6, 8}', {k:'exact', n:2}), XE('d2', 'Standard error of the 16 sample means', {k:'exact', n:2}), XE('d3', 'Samples of 3: 64 of them', {k:'exact', n:3}),
    XE('d9', 'A–R: mean of the sample means', {k:'exact', n:2}), XE('d4', 'SE for n = 9, 36, 144', {k:'se', sigma:12, ns:[9, 36, 144]}), XE('d5', 'SE: σ = 20, n = 25'),
    XE('d6', 'Halve the SE: multiply n by?', {k:'se', sigma:10, ns:[25, 100]}), XE('d8', 'A–R: SE falls as n grows', {k:'se', sigma:12, ns:[9, 36, 144]}),
    XE('d7', 'CLT: shape of the sampling distribution', {k:'clt', pop:'right', nMax:30}), XE('d10', 'CLT: how large a sample?', {k:'clt', pop:'right', nMax:30}),
    XE('r1', 'Parameter or statistic? (incomes)', PS(60, 10, ['all the people of the region', '1000 residents chosen'], ['μ', 'x̄'])), XE('r5', 'Symbols for population mean and SD', PS(60, 10, null, ['μ, σ', 'x̄, S'])),
    XE('r6', 'Two sampling errors (μ = 64)', {k:'err', mu:64, xbs:[66.4, 61.8]}), XE('r7', 'Sampling error: μ = 50, x̄ = 47.5', {k:'err', mu:50, xbs:[47.5]}), XE('r8', 'Three samples from {2, 4, 6, 8}', {k:'err', mu:5, xbs:[3, 7, 6]}),
    XT('Supermarket bills: standard error', 'Commerce', 'A supermarket\'s bills have σ = ₹400. For random samples of 64 bills, find the standard error of the mean bill (₹).', T.se, {sigma:400, n:64}, 'A single bill can be ₹400 away from the average, but the average of 64 bills is typically only ₹50 away — that is why chains plan on averages.'),
    XT('Survey size for a target SE', 'Commerce', 'Monthly spending of a city\'s households has σ = ₹200. How many households must be sampled so that the standard error of the mean is ₹20?', T.seN, {sigma:200, e:20}, 'Each interview costs money. Knowing that SE = σ/√n lets a research agency quote the smallest sample that gives the accuracy the client wants.'),
    XT('Outlet orders: sampling error', 'Commerce', 'Daily orders at a chain\'s 8 outlets are 42, 55, 38, 61, 47, 50, 44, 63. A manager visits only three of them: 55, 61, 44. Find the sampling error x̄ − μ.', T.serr, {pop:[42, 55, 38, 61, 47, 50, 44, 63], smp:[55, 61, 44]}, 'Judging the chain from three outlets over-states orders by about 3 a day. A random (not hand-picked) sample keeps such errors small on average.'),
    XT('Bakery loaves: standard error', 'Commerce', 'Loaf weights at a bakery have σ = 15 g. A checker weighs random samples of 25 loaves. Find the standard error of the mean weight (g).', T.se, {sigma:15, n:25}, 'The average of 25 loaves wobbles by only about 3 g, so a sample average far from the target weight is a real warning, not chance.'),
    XO('Insurance claims and the CLT', 'Commerce', 'Claim amounts at an insurer are heavily skewed to the right. The mean claim of random samples of 50 claims has a distribution that is', ['skewed to the right, like single claims', 'approximately normal, centred on the mean claim μ', 'uniform (flat)', 'centred well above μ'], 1,
      ['The Central Limit Theorem: for a large sample (n ≥ 30) the distribution of x̄ is approximately normal, whatever the shape of the population', 'Its centre is μ and its spread is σ/√n'], {k:'clt', pop:'right', nMax:50}, 'Insurers price premiums from the average claim of a large pool. The CLT says that average behaves like a bell curve, so the risk of a bad year can be estimated.'),
  ],
  xci:() => [
    XE('c1', 'Pre-poll: 30% ± 5%'), XE('c2', 'What does a 95% CI mean?', {k:'catch', lvl:95}), XE('c3', 'Interval 100 to 300: estimate and margin'), XE('c4', 'Screen time: 3.2 h ± 0.4 h'), XE('c5', 'CI 40 ± 6'),
    XE('c6', 'The three parts of a CI', {k:'ci', est:30, m:5, u:'%', lvl:95}),
    XT('Average order value ₹850 ± ₹40', 'Commerce', 'An online store estimates its average order value as ₹850 with a margin of error of ₹40 at 95% confidence. Write the interval (₹).', T.ci, {est:850, m:40, lvl:95}, 'Planning with a range: revenue = orders × ₹810 in a bad case and × ₹890 in a good case, instead of betting on one number.'),
    XT('Market share 22% ± 3%', 'Commerce', 'A survey estimates a brand\'s market share at 22% with a margin of error of 3% (95% confidence). Write the interval.', T.ci, {est:22, m:3, lvl:95, u:'%'}, 'If a rival\'s share is 26%, the whole interval 19%–25% lies below it: the brand can be fairly sure it is behind.'),
    XT('Delivery time 3.5 ± 0.25 days', 'Commerce', 'A logistics firm estimates its mean delivery time as 3.5 days ± 0.25 days at 90% confidence. Write the interval.', T.ci, {est:3.5, m:0.25, lvl:90, u:' days'}, 'Promising "delivery in 4 days" is safe: the whole interval is below 4 days.'),
    XT('Wage interval ₹1,200 to ₹1,500', 'Commerce', 'A 95% confidence interval for the mean daily wage in a cluster of factories is ₹1,200 to ₹1,500. Find the point estimate and the margin of error (₹).', T.ciBack, {lo:1200, hi:1500, lvl:95}, 'A new factory offering ₹1,350 a day pays about the local average; the ±₹150 tells HR how uncertain that average is.'),
    XT('Customer satisfaction 64% ± 4%', 'Commerce', 'A bank finds that 64% of sampled customers are satisfied, with a margin of error of 4% at 99% confidence. Write the interval.', T.ci, {est:64, m:4, lvl:99, u:'%'}, 'If the target is "at least 60% satisfied", the interval 60%–68% just touches it: management should not relax yet.'),
    XT('Defect rate 2.4% to 3.8%', 'Commerce', 'An auditor\'s 95% interval for the error rate in invoices is 2.4% to 3.8%. Find the point estimate and the margin of error.', T.ciBack, {lo:2.4, hi:3.8, lvl:95, u:'%'}, 'If the tolerable error rate is 5%, the whole interval is below it, so the auditor can accept the invoicing system.'),
    XO('99% vs 95% interval', 'Exam', 'From the same sample, a 99% confidence interval compared with a 95% interval is', ['narrower', 'wider', 'the same width', 'centred at a different point'], 1,
      ['More confidence needs a wider net: the margin of error grows', 'The centre (the statistic) stays the same'], {k:'catch', lvl:99}),
    XO('A larger sample', 'Exam', 'If the sample size is increased (same confidence level), the margin of error', ['increases', 'decreases', 'stays the same', 'becomes zero'], 1,
      ['The margin depends on the standard error σ/√n', 'A larger n ⇒ a smaller SE ⇒ a narrower interval (more precise)'], {k:'se', sigma:10, ns:[25, 100]}),
    XT('Interval 46.5 to 53.5', 'Exam', 'A 95% confidence interval for μ is 46.5 to 53.5. Find the point estimate and the margin of error.', T.ciBack, {lo:46.5, hi:53.5, lvl:95}),
  ],
  xhy:() => [
    XE('h1', 'Cake baking: the null hypothesis', HY('μ₀', 'days', 'two')), XE('h2', 'Mean height 160 cm', HY(160, 'cm', 'two')), XE('h3', 'Bulbs last 1200 hours', HY(1200, 'hours', 'two')),
    XE('h4', 'A–R: H₀: x̄ = 50?', HY(50, '', 'two')), XE('h5', 'Rainfall: two-tailed hypotheses (book slip)', HY(8, 'inches', 'two')),
    XE('h6', '30 seats, 30 students', {k:'df', n:30, lab:'student'}), XE('h7', 'Three one-hour tasks', {k:'df', n:3, lab:'task'}), XE('h8', 'Five numbers with mean 10'), XE('h9', 't-test on 15 observations'), XE('h10', 'df for n = 26'),
    XO('Courier: delivery-time claim', 'Commerce', 'A courier company claims its mean delivery time is 48 hours. A rival wants to test whether the true mean is different. The hypotheses are', ['H₀: μ = 48, H₁: μ ≠ 48', 'H₀: μ ≠ 48, H₁: μ = 48', 'H₀: x̄ = 48, H₁: x̄ ≠ 48', 'H₀: μ = 48, H₁: μ = 50'], 0,
      ['H₀ is the claim with "=": μ = 48 hours', '"Different" ⇒ non-directional H₁: μ ≠ 48 ⇒ two-tailed test', '(b) is upside down; (c) uses the statistic x̄; (d) leaves out every other value'], HY(48, 'hours', 'two'), 'Rivals, consumer courts and regulators test advertised claims this way: assume the claim is true (H₀) and look for strong evidence against it.'),
    XO('Bank: waiting-time promise', 'Commerce', 'A bank says its customers wait 10 minutes on average. Which is the correctly framed null hypothesis?', ['H₀: x̄ = 10', 'H₀: μ = 10', 'H₀: μ ≠ 10', 'H₀: μ > 10'], 1,
      ['A hypothesis is about the population parameter μ, never the sample mean x̄', 'H₀ always carries the "=" sign'], HY(10, 'min', 'two'), 'Service-level agreements quote a mean time. Testing H₀: μ = 10 against the branch\'s own data shows whether the promise holds.'),
    XT('Weekly sales: the forced last day', 'Commerce', 'A shop\'s average daily sales over a 7-day week were ₹54 thousand. Sales on six days were 52, 47, 60, 55, 49 and 58 (₹ thousand). What were the sales on the seventh day?', T.dfLast, {xs:[52, 47, 60, 55, 49, 58], m:54}, 'Once the weekly total (7 × 54 = 378) is fixed, only six days are free — the seventh is forced. Budgets work the same way: fix the total and one line is no longer a free choice.'),
    XT('Price check on 18 stores: df', 'Commerce', 'A retailer runs a one-sample t-test on the mean shelf price charged by 18 stores. Find the degrees of freedom.', T.df, {n:18, what:'stores'}, 'The df decides which row of the t-table the analyst reads, and so how big a gap counts as "significant".'),
    XT('Four numbers with mean 12', 'Exam', 'Four numbers have mean 12. Three of them are 14, 9 and 11. Find the fourth.', T.dfLast, {xs:[14, 9, 11], m:12}),
    XO('df = 24: the sample size', 'Exam', 'For a one-sample t-test with df = 24, the sample size is', ['23', '24', '25', '26'], 2, ['df = n − 1', 'n = df + 1 = 24 + 1'], {k:'df', n:25}),
  ],
  xtt:() => [
    XE('t2', 'Rainfall: t statistic (book)'), XE('t3', 'Rainfall: decision at 5% (book slip)'), XE('t4', 'Ex 5.1 Q4 shoes: t'), XE('t5', 'Ex 5.1 Q4 shoes: decision (key slip)'),
    XE('t7', 'Ex 5.1 Q5 bulbs: t'), XE('t8', 'Ex 5.1 Q5 bulbs: decision at 1%'), XE('t9', 'Ex 5.1 Q6 bags: t'), XE('t10', 'Ex 5.1 Q6 bags: decision (key slip)'),
    XE('t11', 'Ex 5.1 Q7 heart rate: t'), XE('t12', 'Ex 5.1 Q7 heart rate: decision'), XE('t13', 'Machine fills 500 ml: t'), XE('t14', 'Machine fills 500 ml: decision'),
    XE('t16', 'Study hours (raw data): decision'), XE('t18', 'Coaching mock tests: decision'), XE('t19', 'Tea packets at 5% and 1%', {k:'tt', xb:247.5, mu:250, S:5, n:25, a:0.05}), XE('t24', 'x̄ = 46, μ₀ = 50, S = 6, n = 9'),
    XT('Courier: 48-hour claim', 'Commerce', 'A courier claims a mean delivery time of 48 hours. 16 parcels took x̄ = 51 hours with S = 4 hours. Test the claim at 5% (two-tailed): reject or do not reject H₀?', T.ttest, {xb:51, mu:48, S:4, n:16, ask:'dec', u:'hours'}, 'A 3-hour gap on 16 parcels is too big to be chance: the claim is not supported, and a business customer can negotiate penalties for late delivery.'),
    XT('ATM withdrawals', 'Commerce', 'A bank plans cash for its ATMs assuming a mean withdrawal of ₹2,500. 25 withdrawals give x̄ = ₹2,380, S = ₹300. Test at 5% (two-tailed): reject or do not reject H₀?', T.ttest, {xb:2380, mu:2500, S:300, n:25, ask:'dec'}, 'The ₹120 shortfall can be sampling error, so the bank keeps its cash plan of ₹2,500 per withdrawal for now.'),
    XT('Sugar packets labelled 1 kg', 'Commerce', 'Packets are labelled 1 kg. 20 packets give x̄ = 0.985 kg, S = 0.02 kg. Find t.', T.ttest, {xb:0.985, mu:1, S:0.02, n:20, ask:'t', u:'kg'}, 't ≈ −3.35 is far beyond ±2.093 (df 19): the packets are short-filled. Under legal metrology rules the packer must reset the machine before inspectors find it.'),
    XT('Call-centre waiting time (raw)', 'Commerce', 'A call centre promises a mean wait of 5.5 minutes. Ten calls waited 6.2, 5.8, 7.1, 5.5, 6.4, 6.9, 5.2, 6.0, 6.6 and 5.9 minutes. Test at 5%: reject or do not reject H₀?', T.traw, {xs:[6.2, 5.8, 7.1, 5.5, 6.4, 6.9, 5.2, 6.0, 6.6, 5.9], mu:5.5, ask:'dec', u:'min'}, 'The mean wait (6.16 min) is significantly above the promise: the centre needs more staff at peak hours.'),
    XT('Café: mean bill ₹450?', 'Commerce', 'A café\'s mean bill used to be ₹450. After a menu change, 36 bills give x̄ = ₹468, S = ₹60. Find t.', T.ttest, {xb:468, mu:450, S:60, n:36, ask:'t'}, 't = 1.8 is below the 5% table value 2.032 (row 34): the ₹18 rise may still be chance, so the owner should collect more bills before celebrating.'),
    XT('x̄ = 23.4, μ₀ = 25, S = 2.4, n = 9', 'Exam', 'x̄ = 23.4, μ₀ = 25, S = 2.4, n = 9. Two-tailed test at 5%: reject or do not reject H₀?', T.ttest, {xb:23.4, mu:25, S:2.4, n:9, ask:'dec'}),
  ],
  xtb:() => [
    XE('k1', 'Ex 5.1 Q2(ii): df 18, α = 0.10'), XE('k2', 'Rainfall: n = 5, α = 0.05'), XE('k3', 'n = 12, α = 0.05'), XE('k4', 'df 20, α = 0.01'), XE('k5', 'df 20, α = 0.05'),
    XE('k6', 'MCQ: n = 11, reject if |t| > ?', {k:'tab', df:10, a:0.05, tails:'two'}), XE('k7', 'Ex 5.1 Q6: n = 60 (no row 59)'), XE('k8', 'df 16, α = 0.05'),
    XT('Bank: 21 branches at 1%', 'Commerce', 'A bank compares the mean service time of 21 randomly chosen branches with its target (two-tailed, α = 0.01). Find the critical values.', T.tcrit, {n:21, a:0.01}, 'A 1% level is used when a wrong "significant" result would be costly — here, reorganising every branch.'),
    XT('Retail survey: 41 stores at 10%', 'Commerce', 'A retailer tests whether the mean daily footfall of 41 stores differs from 500 (two-tailed, α = 0.10). Find the critical values.', T.tcrit, {n:41, a:0.10}, 'A 10% level suits early screening: the firm only decides whether a closer study is worth it.'),
    XT('Pharma: 8 tablets at 2%', 'Commerce', 'A quality lab weighs 8 tablets to test whether the mean weight differs from 500 mg (two-tailed, α = 0.02). Find the critical values.', T.tcrit, {n:8, a:0.02}, 'With only 8 tablets (df 7) the gap must be large (|t| > 2.998) before the lab rejects a whole batch.'),
    XT('Ad test: 76 customers at 5%', 'Commerce', 'A marketing team tests whether 76 customers\' mean rating of a new advert differs from 7 (two-tailed, α = 0.05). Find the critical values.', T.tcrit, {n:76, a:0.05}, 'With a large sample (df 75) the critical value is close to the normal value 1.96: big samples need smaller gaps to be significant.'),
    XT('df 33: not in the table', 'Exam', 'Find the two-tailed critical values for df = 33 at α = 0.05.', T.tcrit, {df:33, a:0.05}),
    XT('df 120 at 1%', 'Exam', 'Find the two-tailed critical values for df = 120 at α = 0.01.', T.tcrit, {df:120, a:0.01}),
  ],
  xex:() => [
    XE('x1', 'Less than five years in college', HY(5, 'years', 'left', {h0:'H₀: μ ≥ 5', h1:'H₁: μ &lt; 5'})), XE('x2', 'Launch an app if more than 60% shop online', HY('0.60', '', 'right', {par:'p', h0:'H₀: p ≤ 0.60', h1:'H₁: p > 0.60'})),
    XE('x3', 'Infection chance under 25%', HY('0.25', '', 'left', {par:'p', h0:'H₀: p ≥ 0.25', h1:'H₁: p &lt; 0.25'})), XE('x4', 'Fewer than 7% ride two-wheelers', HY('0.07', '', 'left', {par:'p', h0:'H₀: p = 0.07', h1:'H₁: p &lt; 0.07'})),
    XE('x5', 'Salary package at least ₹10 lakh', HY('₹10,00,000', '', 'left', {h0:'H₀: μ ≥ 10,00,000', h1:'H₁: μ &lt; 10,00,000'})),
    XE('x6', 'Right-tailed: df 16, α = 0.05'), XE('x7', 'Ex 5.1 Q2(i): left-tailed, df 22, α = 0.01'), XE('x8', 'Heart rate: left-tailed test'), XE('x9', 'Bulbs: left-tailed at 1%'), XE('x10', 'Shoes: right-tailed at 5%'),
    XE('w1', 'Farm sizes: t (book slip)'), XE('w2', 'Farm sizes: decision (book slip)'), XE('w3', 'Groups A and B: pooled t'), XE('w4', 'Groups A and B: decision'),
    XE('w5', 'Boys vs girls: two-group hypotheses', HY('μ₂', '', 'two', {par:'μ₁', h0:'H₀: μ₁ = μ₂', h1:'H₁: μ₁ ≠ μ₂'})),
    XT('New pack: more than 120 a day?', 'Commerce', 'A brand\'s old pack sold 120 units a day on average. Over 25 days with a new pack, mean sales were 128 units, S = 16. Right-tailed test at 5% (H₁: μ > 120): reject or do not reject H₀?', T.tdir, {xb:128, mu:120, S:16, n:25, a:0.05, side:'right'}, 'The question is one-sided — "does the new pack sell MORE?" — so all 5% goes in the right tail. t = 2.5 > 1.711: roll out the new pack.'),
    XT('Two branches: mean bill', 'Commerce', 'Branch 1: 15 bills, x̄₁ = ₹620, s₁ = ₹90. Branch 2: 12 bills, x̄₂ = ₹560, s₂ = ₹70. Variances unequal. Do the mean bills differ at 5%? Reject or do not reject H₀?', T.two, {x1:620, s1:90, n1:15, x2:560, s2:70, n2:12, ask:'dec'}, 'A ₹60 gap looks big, but with such small, spread-out samples it may be chance. The chain should not copy Branch 1\'s menu just yet.'),
    XT('A/B test: machine A vs B (pooled)', 'Commerce', 'Hourly output of machine A: 48, 52, 50, 47, 53; machine B: 44, 46, 45, 47, 43. Equal variances. Find the pooled t.', T.twoP, {xs1:[48, 52, 50, 47, 53], xs2:[44, 46, 45, 47, 43], ask:'t'}, 't ≈ 3.73 > 2.306 (df 8): machine A really is faster — useful evidence before buying more of it.'),
  ],
};
const GEN7 = {xsp:['pop', 'samp', 'bias'], xds:['dist', 'par'], xci:['ci'], xhy:['hyp'], xtt:['ttest'], xtb:['ttab'], xex:['dirx', 'two']};
function x7Gen(id){ const g = GEN[pick(GEN7[id])](), r = g.tpl(g.p), plain = g.q.replace(/<[a-zA-Z\/][^>]*>/g, '');
  return {t:plain.length > 56 ? plain.slice(0, 54) + '…' : plain, tag:'New', q:g.q, steps:r.steps, sc:x7sc(g.tpl, g.p), tp:g.tpl.name, p:g.p}; }
const BIZ7 = {
  xsp:[['Market research', 'A soap company cannot ask 140 crore people which brand they prefer. A random sample of a few thousand homes, from villages and cities alike, gives a fair picture; asking only mall visitors would mislead the launch.'],
    ['Audit sampling', 'Auditors test a sample of vouchers and invoices — often every k-th voucher after a random start — and judge the whole year\'s books from it.'],
    ['Quality control', 'Testing a bulb\'s life or a car\'s crash safety destroys it, so factories inspect a random sample from each batch and accept or reject the whole batch.']],
  xds:[['Averages are steadier than single values', 'One store\'s daily sales swing a lot; the average of 36 stores swings six times less (σ/√36). Chains plan stock and staff on averages.'],
    ['Insurance and the CLT', 'Single claims are lopsided (many small, a few huge), but the average claim of a large pool is nearly normal — so insurers can price premiums with confidence.'],
    ['Accuracy costs money', 'To halve the standard error a survey needs four times the sample. Research agencies balance the accuracy a client wants against the cost of each interview.']],
  xci:[['Polls and forecasts', 'Pre-poll surveys and sales forecasts are quoted as "estimate ± margin": 30% ± 5% means somewhere between 25% and 35%, with 95% confidence.'],
    ['Budgeting with a range', 'A firm that estimates average spend as ₹850 ± ₹40 plans revenue for both ends of the range, so a bad month does not catch it unprepared.'],
    ['Audit decisions', 'If the whole 95% interval for an error rate lies below the tolerable limit, the auditor accepts the system; if the interval crosses the limit, more testing is needed.']],
  xhy:[['Checking a supplier\'s claim', 'A buyer starts from the supplier\'s claim (H₀: μ = 50 kg a bag) and switches suppliers only if the data give strong evidence against it.'],
    ['Innocent until proven guilty', 'H₀ works like the presumption of innocence: a company keeps its current process unless the evidence of a difference is strong. "Not rejected" is not "proved".'],
    ['Degrees of freedom in a budget', 'If a 12-month budget total is fixed, only 11 months can be set freely; the 12th is whatever is left. That is df = n − 1 in everyday money.']],
  xtt:[['Is the machine filling short?', 'Packers test a sample of packets against the printed weight. A significant shortfall means fines under legal metrology rules, so the machine is reset at once.'],
    ['Did the change work?', 'After a training programme or a new menu, managers test whether the mean output or mean bill really moved, or whether the change is just day-to-day noise.'],
    ['Service promises', 'Couriers, banks and call centres advertise mean times. A one-sample t-test on recent cases shows whether the promise is being kept.']],
  xtb:[['Rules fixed in advance', 'The critical value is chosen before the data arrive, so nobody can move the goalposts after seeing a result they dislike.'],
    ['Small samples need bigger gaps', 'With df 4 the gap must reach |t| > 2.776; with df 60 only 2.000. A small pilot study must show a large effect to convince.'],
    ['Choosing α', '1% for costly decisions (recalling a medicine), 5% for routine checks, 10% for early screening of new ideas.']],
  xex:[['A/B testing', 'Online shops show two versions of a page to two groups of visitors; a two-group t-test tells whether the mean spend really differs.'],
    ['One-sided business questions', '"Does the new pack sell MORE?" is directional, so all of α goes into one tail — a one-tailed test (book extra).'],
    ['Comparing branches or machines', 'Two branches\' mean bills, or two machines\' hourly output, are compared before copying a practice or buying more equipment.']],
};
const x7Panel = (id, title, lab) => `<section class="panel"><h2>${title}</h2>
  <p class="lede">Pick a worked example: it loads into the picture. Press ▶ Play (or drag the slider) to watch the working build up, then reveal the solution one step at a time.</p>
  ${player(id, lab)}<div class="scene" style="margin-top:10px"><div id="${id}G"></div><div id="${id}R"></div></div>
  <h3 style="margin-top:16px">Worked examples</h3>
  ${xbox(id, {items:X7I[id], gen:() => x7Gen(id), load:it => playLoop(id, x7Secs(it.sc), t => x7Scene(id, it.sc, t), 1), label:'Examples', preGen:3})}</section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${BIZ7[id].map(c => bizCard(c[0], c[1])).join('')}</div></section>`;
[['sample', 'xsp', 'Watch it: drawing a sample', 'drawing the sample'], ['dist', 'xds', 'Watch it: sample means and the standard error', 'building the sampling distribution'], ['ci', 'xci', 'Watch it: building an interval', 'estimate, then ± margin'],
 ['hyp', 'xhy', 'Watch it: H₀, H₁ and degrees of freedom', 'framing the hypotheses'], ['ttest', 'xtt', 'Watch it: where does t land?', 't slides out, then the tails'], ['ttable', 'xtb', 'Watch it: reading the t-table', 'row, column, value'],
 ['extra', 'xex', 'Watch it: one-tailed and two-group tests', 'the extra tests']].forEach(([tab, id, title, lab]) => { const r0 = RD[tab]; RD[tab] = () => r0() + x7Panel(id, title, lab); });

LAB.examples = EX;
