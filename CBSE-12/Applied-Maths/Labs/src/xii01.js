/* ================= Class XII · Chapter 1 · Numbers, Quantification and Numerical Applications ================= */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
const md = (a, m) => ((a % m) + m) % m;                       // a mod m, always 0 … m − 1
const pad2 = n => String(n).padStart(2, '0');
const ftime = (h, m = 0) => `${((h + 11) % 12) + 1}:${pad2(m)} ${h < 12 ? 'am' : 'pm'}`;
const mixS = (n, d) => { const g = gcd(Math.abs(n), d); n /= g; d /= g; if (d === 1) return String(n); const w = Math.trunc(n / d), r = Math.abs(n % d); return w ? `${w} ${r}/${d}` : `${n}/${d}`; };
const mixX = x => { const f = toFrac(x, 1000); return f ? mixS(f.n, f.d) : fmt(x, 3); };
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {arith:1, part:1, sched:1};

/* ---------- answer checkers ---------- */
// one number; also takes mixed numbers "6 5/6" and "3 h 25 min"
function numX(v){ let s = String(v).trim().toLowerCase().replace(/−/g, '-').replace(/[₹,]/g, ''); if (!s) return NaN;
  let m = s.match(/^(\d+(?:\.\d+)?)\s*h(?:rs?|ours?)?\s*(\d+(?:\.\d+)?)\s*m(?:in(?:utes?)?)?\s*(?:(\d+(?:\.\d+)?)\s*s(?:ec)?)?/); if (m) return +m[1] + m[2] / 60 + (m[3] ? m[3] / 3600 : 0);
  m = s.match(/^(\d+(?:\.\d+)?)\s*min(?:utes?)?\s*(\d+(?:\.\d+)?)\s*s/); if (m) return +m[1] + m[2] / 60;
  m = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)/); if (m) return +m[1] + (m[1].startsWith('-') ? -1 : 1) * m[2] / m[3];
  s = s.replace(/\s*(%|kg|g|gm|litres?|l|km\/h(r)?|km\/hr|kmph|km|m\/s(ec)?|metres?|meters?|m|hours?|hrs?|h|minutes?|mins?|min|seconds?|secs?|s|units?|lakhs?|rs\.?|rupees)\s*$/, '');
  return parseAns(s); }
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.006) + 1e-12;
const chkX = t => v => { if (!String(v).trim()) return 'blank'; const u = numX(v); return isFinite(u) && near(u, t) ? 'ok' : 'no'; };
// an ordered list of numbers: "40, 60" · "7872; 4416; 1536" · "₹6,000 ₹7,000 ₹8,000"
function nums(v){ const s = String(v).replace(/−/g, '-').replace(/₹/g, ' ').replace(/\b(and|lakhs?|units?|kg|km\/hr?|hours?|hrs?|litres?)\b/gi, ' ');
  const tok = s.split(/[;\s]+/).map(x => x.replace(/^,+|,+$/g, '')).filter(x => x && /\d/.test(x)).map(x => parseAns(x.replace(/,/g, '')));
  const raw = (s.match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns);
  return [tok, raw]; }
const chkNums = list => v => { if (!String(v).trim()) return 'blank'; const [a, b] = nums(v); const ok = u => u.length === list.length && list.every((t, i) => isFinite(u[i]) && near(u[i], t)); return ok(a) || ok(b) ? 'ok' : 'no'; };
const chkRatio = t => v => { const p = String(v).replace(/−/g, '-').split(/\s*(?::|∶|\bto\b)\s*/).map(x => parseAns(x.replace(/,/g, ''))).filter(isFinite); if (!String(v).trim()) return 'blank';
  return p.length === t.length && p[0] > 0 && t.every((x, i) => Math.abs(p[i] / p[0] - x / t[0]) < 1e-6) ? 'ok' : 'no'; };
function parseTime(v){ const m = String(v).trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/); if (!m) return null; let h = +m[1]; const mi = +(m[2] || 0), ap = m[3] ? m[3][0] : null;
  if (ap === 'p' && h < 12) h += 12; if (ap === 'a' && h === 12) h = 0; return {h, mi, ap}; }
const chkTime = (h24, mi) => v => { if (!String(v).trim()) return 'blank'; const t = parseTime(v); if (!t || t.mi !== mi) return 'no'; return (t.ap || t.h > 12 || t.h === 0 ? t.h === h24 : t.h % 12 === h24 % 12) ? 'ok' : 'no'; };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const y = /^(y|yes|true|holds|congruent|possible)/.test(s) && !/\b(not|no)\b/.test(s); return y === yes ? 'ok' : 'no'; };
// option letters / roman numerals: "d", "(d)", "option D", "b, c", "ii"
const optList = v => String(v).toLowerCase().replace(/option|and|statements?/g, ' ').split(/[\s,;&()\/]+/).filter(x => /^([a-d]|i{1,3}|iv)$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))].sort(), w = [].concat(want).sort(); return u.length === w.length && w.every((x, i) => u[i] === x) ? 'ok' : 'no'; };
const chkSign = s => v => { const u = String(v).trim().replace('&lt;', '<').replace('&gt;', '>'); if (!u) return 'blank'; return u === s || u.toLowerCase() === {'<':'less', '>':'greater'}[s] ? 'ok' : 'no'; };
const chkWord = list => v => { const s = String(v).trim().toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' '); if (!s) return 'blank'; return list.includes(s) ? 'ok' : 'no'; };
// a relation between two numbers, either way round: "1.93 > -0.22" or "-0.22 < 1.93"
const chkRel = (a, op, b) => v => { const s = String(v).replace(/−/g, '-').replace(/\s/g, ''); if (!s) return 'blank'; const m = s.match(/^(-?\d*\.?\d+)(<|>)(-?\d*\.?\d+)$/); if (!m) return 'no';
  const x = +m[1], y = +m[3]; return (near(x, a) && near(y, b) && m[2] === op) || (near(x, b) && near(y, a) && m[2] !== op) ? 'ok' : 'no'; };
// inequality answers: "z > -8", "-6 <= a < -4", "y < -50", or an interval "(-inf, -50)", "[-6, -4)"
function parseIneq(v){ let s = String(v).replace(/−/g, '-').replace(/≤|=<|<=/g, '≤').replace(/≥|=>|>=/g, '≥').replace(/\s/g, '').replace(/^[a-z]∈/i, '');
  const iv = parseInt_(s); if (iv) return iv;
  const N = '(-?\\d*\\.?\\d+(?:\\/\\d+)?)';
  let m = s.match(new RegExp(`^${N}(<|≤)[a-z](<|≤)${N}$`, 'i')); if (m) return {lo:parseAns(m[1]), lc:m[2] === '≤', hi:parseAns(m[4]), hc:m[3] === '≤'};
  m = s.match(new RegExp(`^[a-z](<|≤|>|≥)${N}$`, 'i')) || (s.match(new RegExp(`^${N}(<|≤|>|≥)[a-z]$`, 'i')) || []).slice(0);
  if (m && m.length){ let op, val; if (/^[a-z]/i.test(s)){ op = m[1]; val = parseAns(m[2]); } else { op = {'<':'>', '≤':'≥', '>':'<', '≥':'≤'}[m[2]]; val = parseAns(m[1]); }
    return op === '<' || op === '≤' ? {lo:-Infinity, lc:false, hi:val, hc:op === '≤'} : {lo:val, lc:op === '≥', hi:Infinity, hc:false}; }
  return null; }
const chkIneq = (lo, hi, lc, hc) => v => { if (!String(v).trim()) return 'blank'; const u = parseIneq(v); return u && u.lo === lo && u.hi === hi && (!isFinite(lo) || u.lc === lc) && (!isFinite(hi) || u.hc === hc) ? 'ok' : 'no'; };
// integer solutions below a bound: "x <= 2", "x < 2.5", "x < 3", "{..., 1, 2}"
const chkIneqZ = top => v => { const s = String(v).trim(); if (!s) return 'blank'; if (/\.\.\.|…/.test(s)){ const n = (s.replace(/−/g, '-').match(/-?\d+/g) || []).map(Number); return n.length && Math.max(...n) === top ? 'ok' : 'no'; }
  const u = parseIneq(s); if (!u || isFinite(u.lo)) return 'no'; const big = u.hc ? Math.floor(u.hi) : Math.ceil(u.hi) - 1; return big === top ? 'ok' : 'no'; };

/* ---------- number theory ---------- */
const divisors = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
function factor(n){ const f = []; for (let p = 2; p * p <= n; p++){ let k = 0; while (n % p === 0){ n /= p; k++; } if (k) f.push([p, k]); } if (n > 1) f.push([n, 1]); return f; }
const fStr = n => factor(n).map(([p, k]) => k > 1 ? `${p}<sup>${k}</sup>` : p).join(' × ') || '1';
const phi = n => { let c = 0; for (let i = 1; i <= n; i++) if (gcd(i, n) === 1) c++; return c; };
const tau = n => divisors(n).length, sigma = n => divisors(n).reduce((a, b) => a + b, 0);
const mu = n => { if (n === 1) return 1; const f = factor(n); return f.some(([, k]) => k > 1) ? 0 : (f.length % 2 ? -1 : 1); };
const powMod = (a, k, m) => { let r = 1 % m, b = md(a, m); while (k > 0){ if (k & 1) r = r * b % m; b = b * b % m; k >>= 1; } return r; };

/* ---------- CPU scheduling (non-pre-emptive FCFS / SJF) ---------- */
function schedule(P, alg){
  let t = 0; const left = P.map((p, i) => Object.assign({i}, p)), rows = [], gantt = [];
  while (left.length){
    const ready = left.filter(p => p.at <= t);
    if (!ready.length){ const nx = Math.min(...left.map(p => p.at)); gantt.push({n:'idle', s:t, e:nx}); t = nx; continue; }
    ready.sort((a, b) => alg === 'SJF' ? (a.bt - b.bt) || (a.at - b.at) || (a.i - b.i) : (a.at - b.at) || (a.i - b.i));
    const p = ready[0]; left.splice(left.indexOf(p), 1);
    gantt.push({n:p.n, s:t, e:t + p.bt}); t += p.bt; rows[p.i] = {n:p.n, at:p.at, bt:p.bt, ct:t, tat:t - p.at, wt:t - p.at - p.bt};
  }
  const avg = k => rows.reduce((s, r) => s + r[k], 0) / rows.length;
  return {rows, gantt, end:t, awt:avg('wt'), atat:avg('tat')};
}
function ganttHTML(g){ const tot = g[g.length - 1].e - g[0].s || 1;
  return `<div style="display:flex;border:1px solid var(--line);border-radius:8px;overflow:hidden;margin:8px 0 2px">${g.map((x, k) => `<div style="flex:${x.e - x.s};min-width:30px;padding:8px 2px;text-align:center;font:600 13px var(--f-mono);${x.n === 'idle' ? 'background:repeating-linear-gradient(45deg,var(--paper),var(--paper) 5px,var(--line) 5px,var(--line) 7px);color:var(--muted)' : `background:color-mix(in srgb,var(--a${k % 3 + 1}) 22%,var(--paper))`};border-right:1px solid var(--line)">${x.n === 'idle' ? 'idle' : x.n}</div>`).join('')}</div>
  <div style="display:flex;font:12px var(--f-mono);color:var(--muted)">${g.map((x, k) => `<div style="flex:${x.e - x.s};min-width:30px">${x.s}${k === g.length - 1 ? `<span style="float:right">${x.e}</span>` : ''}</div>`).join('')}</div>`; }

/* ---------- templates ---------- */
const T = {
  custom(o){ return o; },
  mod({a, m}){ const q = Math.floor(a / m), r = md(a, m);
    return {given:[`a = ${a}`, `m = ${m}`], find:`${a} mod ${m}`, ph:'remainder',
      steps:[`Write a = m × q + r with 0 ≤ r < m (the remainder is never negative)`, a < 0 ? `${a} = ${m} × (${q}) + ${r} — go DOWN to the multiple ${m * q} below ${a}, then add ${r}` : `${a} = ${m} × ${q} + ${r}`, `Answer: <b>${r}</b>`], ans:r, ansText:String(r)}; },
  modOp({a, b, m, op}){ const raw = op === '+' ? a + b : op === '−' ? a - b : a * b, r = md(raw, m), sym = op === '×' ? '×' : op;
    return {given:[`a = ${a}, b = ${b}, m = ${m}`], find:`a ${sym}<sub>${m}</sub> b`, ph:'remainder',
      steps:[`a ${sym}<sub>m</sub> b = (a ${sym} b) mod m — work out a ${sym} b first`, `a ${sym} b = ${a} ${sym} ${b} = ${raw}`, raw >= 0 && raw < m ? `${raw} is already between 0 and ${m - 1}, so it stays ${raw}` : `${raw} = ${m} × (${Math.floor(raw / m)}) + ${r}`, `Answer: <b>${r}</b>`], ans:r, ansText:String(r)}; },
  modProd({xs, m}){ const rs = xs.map(x => md(x, m)); let acc = 1; const chain = rs.map(r => { acc = acc * r % m; return acc; });
    return {given:[xs.join(' × '), `divisor ${m}`], find:'remainder', ph:'remainder',
      steps:[`Use (A × B) mod C = (A mod C × B mod C) mod C: replace every factor by its remainder`, xs.map((x, i) => `${x} mod ${m} = ${rs[i]}`).join(' · '), `Product of remainders = ${rs.join(' × ')} = ${rs.reduce((a, b) => a * b, 1)}`, `Reduce step by step: ${chain.join(' → ')} (each mod ${m})`, `Answer: <b>${acc}</b>`], ans:acc, ansText:String(acc)}; },
  modPow({a, k, m}){ const r = md(a, m), seq = []; let x = 1; for (let i = 1; i <= Math.min(k, 12); i++){ x = x * r % m; seq.push(x); }
    const c = seq.indexOf(1) + 1, ans = powMod(a, k, m);
    return {given:[`${a}<sup>${k}</sup>`, `mod ${m}`], find:`${a}^${k} mod ${m}`, ph:'remainder',
      steps:[`Reduce the base first: ${a} mod ${m} = ${r}, so ${a}<sup>${k}</sup> ≡ ${r}<sup>${k}</sup> (mod ${m})`].concat(r <= 1 ? [`${r} to any power is ${r}`] :
        c ? [`Powers of ${r} mod ${m}: ${seq.slice(0, c).map((v, i) => `${r}<sup>${i + 1}</sup> ≡ ${v}`).join(', ')} — the cycle length is ${c}`, `${k} = ${c} × ${Math.floor(k / c)} + ${k % c}, so ${r}<sup>${k}</sup> ≡ ${k % c ? `${r}<sup>${k % c}</sup>` : '1'} ≡ ${ans}`] :
        [`Powers of ${r} mod ${m}: ${seq.map((v, i) => `${r}<sup>${i + 1}</sup> ≡ ${v}`).join(', ')}`]).concat([`Answer: <b>${ans}</b>`]), ans, ansText:String(ans)}; },
  hours({h0, n}){ const r = n % 24, h = (h0 + r) % 24;
    return {given:[`now ${ftime(h0)}`, `${n} hours later`], find:'time then', ph:'e.g. 1:00 pm', ans:NaN, check:chkTime(h, 0), ansText:ftime(h),
      steps:[`A day has 24 hours, so only n mod 24 matters`, `${n} = 24 × ${Math.floor(n / 24)} + ${r} ⇒ ${Math.floor(n / 24)} whole days + ${r} hours`, `${ftime(h0)} + ${r} h`, `Answer: <b>${ftime(h)}</b>`]}; },
  cls({r, m, lo, hi, strict}){ const xs = []; for (let x = lo; x <= hi; x++) if (md(x, m) === md(r, m) && (!strict || (x > lo && x < hi))) xs.push(x);
    return {given:[`remainder ${md(r, m)} for modulo ${m}`, `${strict ? `${lo} < x < ${hi}` : `${lo} ≤ x ≤ ${hi}`}`], find:'all such numbers', ph:'e.g. 4, 10, 16', ans:NaN, check:chkSet(xs), ansText:`{${xs.join(', ')}}`,
      steps:[`The class [${md(r, m)}] mod ${m} = numbers of the form ${m}k + ${md(r, m)}`, `Start at the smallest one in range: ${xs[0]}; keep adding ${m}`, xs.join(', '), `Answer: <b>{${xs.join(', ')}}</b> (${xs.length} numbers)`]}; },
  congr({a, b, m}){ const d = a - b, y = d % m === 0;
    return {given:[`a = ${a}, b = ${b}, m = ${m}`], find:`is ${a} ≡ ${b} (mod ${m})?`, ph:'yes / no', ans:NaN, check:chkYN(y), ansText:y ? 'Yes' : 'No',
      steps:[`a ≡ b (mod m) ⇔ m divides a − b ⇔ a mod m = b mod m`, `a − b = ${a} − ${b} = ${d}; ${d} ÷ ${m} = ${fmt(d / m, 3)} ${y ? '(a whole number)' : '(not whole)'}`, `Check: ${a} mod ${m} = ${md(a, m)}, ${b} mod ${m} = ${md(b, m)}`, `Answer: <b>${y ? 'Yes' : 'No'}</b>, ${a} ${y ? '≡' : '≢'} ${b} (mod ${m})`]}; },
  allig({c, d, mn, names = ['cheaper', 'dearer'], unit = '₹'}){ const p = d - mn, q = mn - c, g = gcd(Math.round(p * 1000), Math.round(q * 1000)) / 1000;
    return {given:[`${names[0]}: c = ${unit}${c}`, `${names[1]}: d = ${unit}${d}`, `mean m = ${unit}${mn}`], find:`${names[0]} : ${names[1]}`, ph:'e.g. 20:11', ans:NaN, check:chkRatio([p, q]), ansText:`${fmt(p / g, 3)} : ${fmt(q / g, 3)}`,
      steps:[`Rule of alligation: cheaper : dearer = (d − m) : (m − c)`, `d − m = ${d} − ${mn} = ${fmt(p, 3)}; m − c = ${mn} − ${c} = ${fmt(q, 3)}`, `Ratio = ${fmt(p, 3)} : ${fmt(q, 3)}`, `Answer: <b>${fmt(p / g, 3)} : ${fmt(q / g, 3)}</b>`]}; },
  meanP({c, d, r1, r2}){ const v = (c * r1 + d * r2) / (r1 + r2);
    return {given:[`₹${c} and ₹${d} per kg`, `mixed ${r1} : ${r2}`], find:'price of the mixture per kg', unit:'₹', ans:v, ansText:`₹${fmt(v, 2)}`,
      steps:[`Mean price = total cost ÷ total quantity (a weighted average)`, `= (${c} × ${r1} + ${d} × ${r2}) / (${r1} + ${r2}) = ${c * r1 + d * r2} / ${r1 + r2}`, `Check with alligation: (${d} − m) : (m − ${c}) should be ${r1} : ${r2}`, `Answer: <b>₹${fmt(v, 2)} per kg</b>`]}; },
  replace({x, y, n, what = 'milk', u = 'litres'}){ const f = 1 - y / x, v = x * f ** n;
    return {given:[`x = ${x} ${u} of ${what}`, `y = ${y} ${u} taken out and replaced by water`, `n = ${n} times`], find:`${what} left`, unit:u, ans:v, ansText:`${fmt(v, 4)} ${u}`,
      steps:[`Each time, the fraction (1 − y/x) of the ${what} stays: ${what} left = x(1 − y/x)<sup>n</sup>`, `1 − y/x = 1 − ${y}/${x} = ${fr(f)}`, `${x} × (${fr(f)})<sup>${n}</sup> = ${x} × ${fmt(f ** n, 6)}`, `Answer: <b>${fmt(v, 4)} ${u}</b>${Number.isInteger(+(v * 100).toFixed(6)) ? '' : ` ≈ ${fmt(v, 2)}`}`]}; },
  gainMix({tot, g1, g2, gm, ask, u = 'kg'}){ const p = g2 - gm, q = gm - g1, a = tot * p / (p + q), b = tot - a, want = ask === 2 ? b : ask === 1 ? a : null;
    return {given:[`total ${tot} ${u}`, `part at ${g1}% , rest at ${g2}%`, `overall ${gm}%`], find:ask ? `quantity at ${ask === 1 ? g1 : g2}%` : `quantities at ${g1}% and ${g2}%`, unit:u,
      steps:[`Treat the profit % as the "price": c = ${g1}, d = ${g2}, m = ${gm}`, `(${g1}% part) : (${g2}% part) = (d − m) : (m − c) = ${p} : ${q}`, `${g1}% part = ${tot} × ${p}/${p + q} = ${fmt(a, 3)} ${u}; ${g2}% part = ${fmt(b, 3)} ${u}`, `Answer: <b>${want != null ? `${fmt(want, 3)} ${u}` : `${fmt(a, 3)} ${u} and ${fmt(b, 3)} ${u}`}</b>`],
      ans:want != null ? want : NaN, check:want != null ? undefined : chkNums([a, b]), ph:want != null ? undefined : 'e.g. 40, 60', ansText:want != null ? `${fmt(want, 3)} ${u}` : `${fmt(a, 3)}, ${fmt(b, 3)}`}; },
  boatBS({dn, up}){ const b = (dn + up) / 2, s = (dn - up) / 2;
    return {given:[`downstream a = ${dn} km/h`, `upstream b = ${up} km/h`], find:'speed of the boat and of the stream', ph:'boat, stream', ans:NaN, check:chkNums([b, s]), ansText:`${fmt(b, 2)} km/h, ${fmt(s, 2)} km/h`,
      steps:[`Downstream x + y = ${dn}; upstream x − y = ${up}`, `Add: 2x = ${dn + up} ⇒ boat x = ½(a + b) = ${fmt(b, 2)}`, `Subtract: 2y = ${dn - up} ⇒ stream y = ½(a − b) = ${fmt(s, 2)}`, `Answer: <b>boat ${fmt(b, 2)} km/h, stream ${fmt(s, 2)} km/h</b>`]}; },
  boatRound({x, y, T}){ const d = T / (1 / (x + y) + 1 / (x - y));
    return {given:[`boat ${x} km/h in still water`, `stream ${y} km/h`, `there and back in ${mixX(T)} h`], find:'distance to the place', unit:'km', ans:d, ansText:`${fr(d)} km`,
      steps:[`Downstream ${x} + ${y} = ${x + y} km/h; upstream ${x} − ${y} = ${x - y} km/h`, `d/${x + y} + d/${x - y} = ${mixX(T)}`, `d × (${x - y} + ${x + y})/(${(x + y) * (x - y)}) = ${mixX(T)} ⇒ d = ${mixX(T)} × ${(x + y) * (x - y)}/${2 * x}`, `Answer: <b>${fr(d)} km</b>`]}; },
  pipes({w, unit = 'hours'}){ const L = w.reduce((a, x) => lcm(a, x.d), 1), rates = w.map(x => x.s * L / x.d), net = rates.reduce((a, b) => a + b, 0), t = L / net, u1 = unit.replace(/s$/, '');
    return {given:w.map(x => `${x.n}: ${x.s > 0 ? 'fills' : 'empties'} in ${x.d} ${unit}`), find:'time to fill with all open', unit, ans:t, ansText:`${fr(t)} ${unit}`, check:chkX(t), ph:'e.g. 24/7',
      steps:[`Take the tank = LCM(${w.map(x => x.d).join(', ')}) = ${L} units`, ...w.map((x, i) => `${x.n}: ${L} ÷ ${x.d} = ${Math.abs(rates[i])} units per ${u1}${x.s < 0 ? ' — an outlet, so subtract' : ''}`), `Net = ${rates.map((r, i) => i ? (r > 0 ? '+ ' + r : '− ' + -r) : r).join(' ')} = ${net} units per ${u1}`, `Time = ${L}/${net}${fr(t) !== L + '/' + net ? ' = ' + fr(t) : ''} ≈ ${fmt(t, 3)} ${unit}`, `Answer: <b>${fr(t)} ${unit}</b>${Number.isInteger(t) ? '' : unit === 'hours' ? ` = ${Math.floor(t)} h ${mixX((t % 1) * 60)} min` : ` = ${Math.floor(t)} min ${fmt((t % 1) * 60, 1)} s`}`]}; },
  leak({a, b, unit = 'hours'}){ const t = a * b / (b - a);
    return {given:[`fills alone in ${a} ${unit}`, `with the leak in ${b} ${unit}`], find:'time for the leak to empty a full tank', unit, ans:t, ansText:`${fr(t)} ${unit}`,
      steps:[`Leak's rate = (pipe's rate) − (net rate) = 1/${a} − 1/${b}`, `= (${b} − ${a})/${a * b} = ${fr((b - a) / (a * b))} of the tank per ${unit.replace(/s$/, '')}`, `Leak alone empties it in ${a * b}/${b - a} = ${fr(t)} ${unit}`, `Answer: <b>${fr(t)} ${unit}</b>`]}; },
  raceChain({L, ab, bc}){ const b = L - ab, c = (L - bc) / L * b, beat = L - c;
    return {given:[`race of ${L} m`, `A beats B by ${ab} m`, `B beats C by ${bc} m`], find:'A beats C by', unit:'m', ans:beat, ansText:`${fr(beat)} m`,
      steps:[`While A runs ${L}, B runs ${L} − ${ab} = ${b}: A : B = ${L} : ${b}`, `While B runs ${L}, C runs ${L - bc}: B : C = ${L} : ${L - bc}`, `So while B runs ${b}, C runs ${b} × ${L - bc}/${L} = ${fr(c)}`, `When A finishes ${L} m, C has run ${fr(c)} m`, `Answer: <b>A beats C by ${fr(beat)} m</b>`]}; },
  raceTime({L, ta, tb}){ const d = L / tb * (tb - ta);
    return {given:[`race of ${L} m`, `A takes ${ta} s, B takes ${tb} s`], find:'A beats B by (metres)', unit:'m', ans:d, ansText:`${fr(d)} m`,
      steps:[`When A finishes, B still has ${tb} − ${ta} = ${tb - ta} s to run`, `B's speed = ${L}/${tb} = ${fr(L / tb)} m/s`, `Distance B is short = ${fr(L / tb)} × ${tb - ta}`, `Answer: <b>${fr(d)} m</b>`]}; },
  raceBy({L, x, t}){ const v = x / t, tb = L / v, ta = tb - t;
    return {given:[`race of ${L} m`, `A beats B by ${x} m or ${t} s`], find:"A's time", unit:'s', ans:ta, ansText:`${fr(ta)} s`,
      steps:[`"by ${x} m or ${t} s" means B runs the last ${x} m in ${t} s`, `B's speed = ${x}/${t} = ${fr(v)} m/s`, `In A's time B ran ${L} − ${x} = ${L - x} m ⇒ A's time = ${L - x}/${fr(v)}`, `Answer: <b>${fr(ta)} s</b>`]}; },
  ineqLin({a, b, op, c, v = 'x'}){ const k = (c - b) / a, flip = a < 0, op2 = flip ? {'<':'>', '≤':'≥', '>':'<', '≥':'≤'}[op] : op, lo = op2 === '>' || op2 === '≥';
    return {given:[`${a}${v} ${b < 0 ? '− ' + -b : '+ ' + b} ${op} ${c}`], find:`all real ${v}`, ph:`e.g. ${v} > 2`, ans:NaN, check:lo ? chkIneq(k, Infinity, op2 === '≥', false) : chkIneq(-Infinity, k, false, op2 === '≤'), ansText:`${v} ${op2} ${fr(k)}`,
      steps:[`Move the constant: ${a}${v} ${op} ${c} ${b < 0 ? '+ ' + -b : '− ' + b} = ${c - b}`, `Divide by ${a}${flip ? ' — a NEGATIVE number, so the sign turns round' : ' (positive, the sign stays)'}`, `${v} ${op2} ${fr(k)}`, `Answer: <b>${v} ${op2} ${fr(k)}</b>, i.e. ${lo ? `${op2 === '≥' ? '[' : '('}${fr(k)}, ∞)` : `(−∞, ${fr(k)}${op2 === '≤' ? ']' : ')'}`}`]}; },
  amgm({a, b}){ const A = (a + b) / 2, G = Math.sqrt(a * b);
    return {given:[`a = ${a}, b = ${b}`], find:'AM and GM', ph:'AM, GM', ans:NaN, check:chkNums([A, G]), ansText:`${fmt(A, 3)}, ${fmt(G, 3)}`,
      steps:[`AM = (a + b)/2 = ${a + b}/2 = ${fmt(A, 3)}`, `GM = √(ab) = √${a * b} = ${fmt(G, 3)}`, `AM − GM = (√a − √b)²/2 = ${fmt(A - G, 3)} ≥ 0`, `Answer: <b>AM ${fmt(A, 3)} ≥ GM ${fmt(G, 3)}</b>${a === b ? ' (equal because a = b)' : ''}`]}; },
  fn({n, f}){ const D = divisors(n), co = D.length && Array.from({length:n}, (_, i) => i + 1).filter(i => gcd(i, n) === 1), F = factor(n);
    const v = {phi:phi(n), tau:tau(n), sigma:sigma(n), mu:mu(n)}[f], sym = {phi:'φ', tau:'τ', sigma:'σ', mu:'μ'}[f];
    const st = f === 'phi' ? [`n = ${fStr(n)}`, `φ(n) = n × Π(1 − 1/p) = ${n}${F.map(([p]) => ` × (1 − 1/${p})`).join('')}`, n <= 40 ? `Check by listing numbers ≤ ${n} coprime to ${n}: ${co.join(', ')}` : `φ is multiplicative: ${F.map(([p, k]) => `φ(${p ** k}) = ${p ** k - p ** (k - 1)}`).join(', ')}`]
      : f === 'tau' ? [`n = ${fStr(n)}`, `Divisors: ${D.join(', ')}`, `Count them (or Π(k + 1) = ${F.map(([, k]) => k + 1).join(' × ')})`]
      : f === 'sigma' ? [`Divisors of ${n}: ${D.join(', ')}`, `Add them: ${D.join(' + ')}`]
      : [`n = ${fStr(n)}`, F.some(([, k]) => k > 1) ? `A prime appears more than once (a square divides n) ⇒ μ = 0` : `Square-free with ${F.length} prime factor(s) ⇒ μ = (−1)<sup>${F.length}</sup>`];
    return {given:[`n = ${n}`], find:`${sym}(${n})`, ans:v, ansText:String(v), steps:st.concat([`Answer: <b>${sym}(${n}) = ${v}</b>`])}; },
  share({who, cap, P, ask}){ const w = cap.map(c => c.reduce((s, [a, t]) => s + a * t, 0)), g = w.reduce(gcd), S = w.reduce((a, b) => a + b, 0), sh = w.map(x => P * x / S);
    return {given:[...who.map((n, i) => `${n}: ${cap[i].map(([a, t]) => `₹${a.toLocaleString('en-IN')} × ${t} months`).join(' + ')}`), `profit ₹${P.toLocaleString('en-IN')}`], find:ask != null ? `${who[ask]}'s share` : 'each share', unit:ask != null ? '₹' : '',
      steps:[`Profit is shared in the ratio capital × time`, ...who.map((n, i) => `${n}: ${cap[i].map(([a, t]) => `${a} × ${t}`).join(' + ')} = ${w[i].toLocaleString('en-IN')}`), `Ratio = ${w.map(x => x / g).join(' : ')} (total ${S / g} parts)`, ...who.map((n, i) => `${n} = ${P} × ${w[i] / g}/${S / g} = ₹${fmt(sh[i], 2)}`), `Answer: <b>${ask != null ? `₹${fmt(sh[ask], 2)}` : sh.map(x => '₹' + fmt(x, 2)).join(', ')}</b>`],
      ans:ask != null ? sh[ask] : NaN, check:ask != null ? undefined : chkNums(sh), ph:ask != null ? undefined : 'e.g. 4000, 3200, 3000', ansText:ask != null ? `₹${fmt(sh[ask], 2)}` : sh.map(x => fmt(x, 2)).join(', ')}; },
  sched({P, alg, ask = ['awt']}){ const r = schedule(P, alg), val = {end:r.end, awt:r.awt, atat:r.atat}, lab = {end:'all done at', awt:'average waiting time', atat:'average turnaround time'};
    return {given:[`${alg}, non-pre-emptive`, P.map(p => `${p.n}: AT ${p.at}, BT ${p.bt}`).join(' · ')], find:ask.map(k => lab[k]).join(', '), ph:ask.length > 1 ? ask.map(k => k === 'end' ? 'end' : k.toUpperCase()).join(', ') : 'units',
      steps:[alg === 'SJF' ? 'SJF: whenever the CPU is free, run the waiting job with the SHORTEST burst (tie: earlier arrival)' : 'FCFS: run the jobs in order of arrival; each runs to the end', `Gantt chart: ${r.gantt.map(g => `${g.n === 'idle' ? 'idle' : g.n} ${g.s}–${g.e}`).join(' | ')}`,
        `CT: ${r.rows.map(x => `${x.n} ${x.ct}`).join(', ')}; TAT = CT − AT: ${r.rows.map(x => x.tat).join(', ')}; WT = TAT − BT: ${r.rows.map(x => x.wt).join(', ')}`,
        `Average WT = ${r.rows.map(x => x.wt).join(' + ')} ÷ ${P.length} = ${fmt(r.awt, 3)}; average TAT = ${r.rows.map(x => x.tat).join(' + ')} ÷ ${P.length} = ${fmt(r.atat, 3)}`,
        `Answer: <b>${ask.map(k => `${lab[k]} ${fmt(val[k], 3)}`).join('; ')}</b>`],
      ans:ask.length === 1 ? val[ask[0]] : NaN, check:ask.length === 1 ? undefined : chkNums(ask.map(k => val[k])), ansText:ask.map(k => fmt(val[k], 3)).join(', ')}; },
};

/* ---------- examples: every book example and exercise question ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || String(ans), steps}, o)});
const EX = [
 {id:'m1', topic:'mod', src:'Book Ex 1(i)', q:'Find 21 mod 8.', tpl:T.mod, p:{a:21, m:8}},
 {id:'m2', topic:'mod', src:'Book Ex 1(ii)', q:'Find −31 mod 7.', tpl:T.mod, p:{a:-31, m:7}},
 {id:'m3', topic:'mod', src:'Book Ex 1(iii)', q:'Find 18 mod 18.', tpl:T.mod, p:{a:18, m:18}},
 {id:'m4', topic:'mod', src:'Book Ex 1(iv)', q:'Find 7 mod 12.', tpl:T.mod, p:{a:7, m:12}},
 {id:'m5', topic:'mod', src:'Book Ex 2', q:'X = 7, Y = 3, k = 6. Find (X + kY) mod Y and compare it with X mod Y.', tpl:T.mod, p:{a:25, m:3}},
 {id:'m6', topic:'mod', src:'Illustration 2', q:'X = 18, Y = 5, k = 8. Find (X + kY) mod Y.', tpl:T.mod, p:{a:58, m:5}},
 {id:'m7', topic:'mod', src:'Book Ex 3', q:'Verify (14 + 8) mod 5 = (14 mod 5 + 8 mod 5) mod 5: find the common value.', tpl:T.modOp, p:{a:14, b:8, m:5, op:'+'}},
 {id:'m8', topic:'mod', src:'Illustration 3', q:'Find (84 + 37) mod 9.', tpl:T.modOp, p:{a:84, b:37, m:9, op:'+'}},
 {id:'m9', topic:'mod', src:'Illustration 4', q:'Find (245 − 171) mod 3.', tpl:T.modOp, p:{a:245, b:171, m:3, op:'−'}},
 {id:'m10', topic:'mod', src:'Book Ex 4', q:'Verify (14 × 8) mod 5 = (14 mod 5 × 8 mod 5) mod 5: find the common value.', tpl:T.modOp, p:{a:14, b:8, m:5, op:'×'}},
 {id:'m11', topic:'mod', src:'Illustration 5', q:'Find (39 × 34) mod 17.', tpl:T.modOp, p:{a:39, b:34, m:17, op:'×'}},
 {id:'m12', topic:'mod', src:'Book Ex 5', q:'Find the remainder when 127 × 137 × 23 × 50 × 235 × 15 is divided by 7.', tpl:T.modProd, p:{xs:[127, 137, 23, 50, 235, 15], m:7}},
 {id:'m13', topic:'mod', src:'Book Ex 6(i)', q:'Find 3 +<sub>8</sub> 11 (addition modulo 8).', tpl:T.modOp, p:{a:3, b:11, m:8, op:'+'}},
 {id:'m14', topic:'mod', src:'Book Ex 6(ii)', q:'Find 15 +<sub>25</sub> 6.', tpl:T.modOp, p:{a:15, b:6, m:25, op:'+'}},
 {id:'m15', topic:'mod', src:'Book Ex 6(iii)', q:'Find 17 +<sub>30</sub> 13.', tpl:T.modOp, p:{a:17, b:13, m:30, op:'+'}},
 {id:'m16', topic:'mod', src:'Book Ex 7(i)', q:'Find 11 −<sub>8</sub> 3 (subtraction modulo 8).', tpl:T.modOp, p:{a:11, b:3, m:8, op:'−'}},
 {id:'m17', topic:'mod', src:'Book Ex 7(ii)', q:'Find 15 −<sub>25</sub> 6.', tpl:T.modOp, p:{a:15, b:6, m:25, op:'−'}},
 {id:'m18', topic:'mod', src:'Book Ex 7(iii)', q:'Find 17 −<sub>3</sub> 13.', tpl:T.modOp, p:{a:17, b:13, m:3, op:'−'}},
 {id:'m19', topic:'mod', src:'Book Ex 7(iv)', q:'Find 11 −<sub>7</sub> 43.', tpl:T.modOp, p:{a:11, b:43, m:7, op:'−'}},
 {id:'m20', topic:'mod', src:'Book Ex 8(i)', q:'Find 3 ×<sub>8</sub> 11 (multiplication modulo 8).', tpl:T.modOp, p:{a:3, b:11, m:8, op:'×'}},
 {id:'m21', topic:'mod', src:'Book Ex 8(ii)', q:'Find 5 ×<sub>25</sub> 3.', tpl:T.modOp, p:{a:5, b:3, m:25, op:'×'}},
 {id:'m22', topic:'mod', src:'Book Ex 9', q:'The time now is 9:00 pm. What time will it be after 1250 hours?', tpl:T.hours, p:{h0:21, n:1250}},
 {id:'m23', topic:'mod', src:'Clock arithmetic', q:'Five hours after 10 o\'clock on a 12-hour clock is what o\'clock? (Use mod 12.)', tpl:T.mod, p:{a:15, m:12}},
 {id:'e1', topic:'mod', src:'Exercise 1 Q1', q:'Find the sum of 132 and 121 mod 23.', tpl:T.modOp, p:{a:132, b:121, m:23, op:'+'}},
 {id:'e2', topic:'mod', src:'Exercise 1 Q2', q:'Find 7<sup>6</sup> (mod 3).', tpl:T.modPow, p:{a:7, k:6, m:3}},
 {id:'e4', topic:'mod', src:'Exercise 1 Q4', q:'Find the remainder when 226 × 369 × 122 × 461 × 1025 is divided by 8.', tpl:T.modProd, p:{xs:[226, 369, 122, 461, 1025], m:8}},
 {id:'e5', topic:'mod', src:'Exercise 1 Q5', q:'Evaluate (16 × 29) (mod 7).', tpl:T.modOp, p:{a:16, b:29, m:7, op:'×'}},
 {id:'e8', topic:'mod', src:'Exercise 1 Q8', q:'The time now is 5:00 am. What time will it be after 200 hours?', tpl:T.hours, p:{h0:5, n:200}},
 {id:'e9', topic:'mod', src:'Exercise 1 Q9', q:'81 boxes hold 21 articles each. The articles are repacked 5 to a box. How many are left without a box?', tpl:T.modProd, p:{xs:[81, 21], m:5}},
 {id:'e10', topic:'mod', src:'Exercise 1 Q10', q:'Find 3<sup>128</sup> mod 7.', tpl:T.modPow, p:{a:3, k:128, m:7}},
 {id:'k1', topic:'cong', src:'Book Ex 10', q:'Verify: is 41 ≡ 21 (mod 5)? (yes / no)', tpl:T.congr, p:{a:41, b:21, m:5}},
 {id:'k2', topic:'cong', src:'Book Ex 11', q:'If a = 31, b = 21, m = 5, is a ≡ b (mod m)? (yes / no)', tpl:T.congr, p:{a:31, b:21, m:5}},
 {id:'k3', topic:'cong', src:'Self-check', q:'Is 47 ≡ 12 (mod 6)? (yes / no)', tpl:T.congr, p:{a:47, b:12, m:6}},
 {id:'k4', topic:'cong', src:'Book Ex 12', q:'Find 5<sup>6</sup> (mod 4).', tpl:T.modPow, p:{a:5, k:6, m:4}},
 {id:'k5', topic:'cong', src:'Illustration 7', q:'5 ≡ 2 (mod 3). Find 5<sup>5</sup> mod 3.', tpl:T.modPow, p:{a:5, k:5, m:3}},
 {id:'k6', topic:'cong', src:'Illustration 7', q:'18 ≡ 32 (mod 7). Find 18<sup>4</sup> mod 7.', tpl:T.modPow, p:{a:18, k:4, m:7}},
 {id:'k7', topic:'cong', src:'Illustration 7', q:'17 ≡ 32 (mod 5). Find 17<sup>3</sup> mod 5.', tpl:T.modPow, p:{a:17, k:3, m:5}},
 {id:'k8', topic:'cong', src:'Book Ex 13', q:'Find all positive integers less than 30 in the equivalence class of 5 for modulo 7.', tpl:T.cls, p:{r:5, m:7, lo:1, hi:29}},
 {id:'e3', topic:'cong', src:'Exercise 1 Q3 (key slip)', q:'Find x, given x ≡ 23 (mod 7) and 21 ≤ x &lt; 31. (Give every value.)', tpl:T.cls, p:{r:23, m:7, lo:21, hi:30}},
 {id:'e6', topic:'cong', src:'Exercise 1 Q6 (key slip)', q:'If x (mod 9) = 2, find all possible x with 0 &lt; x &lt; 47.', tpl:T.cls, p:{r:2, m:9, lo:0, hi:47, strict:true}},
 {id:'e7', topic:'cong', src:'Exercise 1 Q7', q:'Find the positive integers less than 50 forming the equivalence class 4 for modulo 6.', tpl:T.cls, p:{r:4, m:6, lo:1, hi:49}},
 {id:'a1', topic:'arith', src:'Book Ex 14', q:'Find φ(3).', tpl:T.fn, p:{n:3, f:'phi'}},
 {id:'a2', topic:'arith', src:'Book Ex 15', q:'Find φ(12).', tpl:T.fn, p:{n:12, f:'phi'}},
 {id:'a3', topic:'arith', src:'Juggle your brain', q:'Find φ(15).', tpl:T.fn, p:{n:15, f:'phi'}},
 {id:'a4', topic:'arith', src:'Juggle your brain', q:'Find φ(19).', tpl:T.fn, p:{n:19, f:'phi'}},
 {id:'a5', topic:'arith', src:'Book Ex 16', q:'Find τ(12), the number of divisors.', tpl:T.fn, p:{n:12, f:'tau'}},
 {id:'a6', topic:'arith', src:'Book Ex 17', q:'Find σ(12), the sum of divisors.', tpl:T.fn, p:{n:12, f:'sigma'}},
 {id:'a7', topic:'arith', src:'Book Ex 18', q:'Find μ(12) and μ(35).', ...C('μ(12), μ(35)', NaN, ['12 = 2² × 3: the square 4 divides 12 ⇒ μ(12) = 0', '35 = 5 × 7: square-free, two primes ⇒ μ(35) = (−1)² = 1', 'Answer: <b>0 and 1</b>'], {check:chkNums([0, 1]), ph:'μ(12), μ(35)', ansText:'0, 1'})},
 {id:'a8', topic:'arith', src:'Exercise 2 Q1', q:'Find φ(35).', tpl:T.fn, p:{n:35, f:'phi'}},
 {id:'a9', topic:'arith', src:'Exercise 2 Q2', q:'Find μ(75) + μ(85).', ...C('μ(75) + μ(85)', 1, ['75 = 3 × 5²: 25 divides it ⇒ μ(75) = 0', '85 = 5 × 17: square-free, two primes ⇒ μ(85) = 1', 'Answer: <b>0 + 1 = 1</b>'])},
 {id:'a10', topic:'arith', src:'Exercise 2 Q3', q:'Calculate φ(90) + τ(42) + σ(72) + μ(70).', ...C('the sum', 226, ['φ(90) = 90 × ½ × ⅔ × ⅘ = 24', 'τ(42): 42 = 2 × 3 × 7 ⇒ 2 × 2 × 2 = 8 divisors', 'σ(72): 72 = 2³ × 3² ⇒ (1 + 2 + 4 + 8)(1 + 3 + 9) = 15 × 13 = 195', 'μ(70): 70 = 2 × 5 × 7, three primes ⇒ −1', 'Answer: <b>24 + 8 + 195 − 1 = 226</b>'])},
 {id:'a11', topic:'arith', src:'Exercise 2 Q4 (no key)', q:'Test φ(p) + τ(p) = σ(p) for p = 24: give φ(24) + τ(24) and σ(24).', ...C('both sides', NaN, ['φ(24) = 24 × ½ × ⅔ = 8; τ(24) = 8 (1, 2, 3, 4, 6, 8, 12, 24)', 'Left side = 8 + 8 = 16', 'σ(24) = 1 + 2 + 3 + 4 + 6 + 8 + 12 + 24 = 60', 'Answer: <b>16 ≠ 60</b> — the relation does NOT hold for 24. It holds for primes: (p − 1) + 2 = p + 1. The book asks to "verify" it and prints no answer.'], {check:chkNums([16, 60]), ph:'left, right', ansText:'16, 60 (does not hold)'})},
 {id:'a12', topic:'arith', src:'Exercise 2 Q5', q:'For the prime p = 11, find φ(p), τ(p), σ(p) and check φ(p) + τ(p) = σ(p).', ...C('φ, τ, σ', NaN, ['φ(11) = 11 − 1 = 10 (prime)', 'τ(11) = 2 (1 and 11)', 'σ(11) = 1 + 11 = 12', 'Answer: <b>10, 2, 12</b> — and 10 + 2 = 12 ✓'], {check:chkNums([10, 2, 12]), ph:'φ, τ, σ', ansText:'10, 2, 12'})},
 {id:'a13', topic:'arith', src:'Exercise 2 Q6', q:'n = 2p with p = 13. Find φ(n), τ(n), σ(n) and check n + φ(n) + τ(n) = σ(n).', ...C('φ, τ, σ of 26', NaN, ['26 = 2 × 13 (coprime parts, all three functions multiply)', 'φ(26) = 1 × 12 = 12; τ(26) = 2 × 2 = 4; σ(26) = 3 × 14 = 42', 'n + φ + τ = 26 + 12 + 4 = 42 = σ ✓', 'Answer: <b>12, 4, 42</b>'], {check:chkNums([12, 4, 42]), ph:'φ, τ, σ', ansText:'12, 4, 42'})},
 {id:'a14', topic:'arith', src:'Exercise 2 Q7', q:'Show τ and σ are multiplicative for n = 24 = 8 × 3: give τ(24) and σ(24).', ...C('τ(24), σ(24)', NaN, ['24 = 8 × 3 with gcd(8, 3) = 1', 'τ(8) × τ(3) = 4 × 2 = 8 = τ(24)', 'σ(8) × σ(3) = 15 × 4 = 60 = σ(24)', 'Answer: <b>τ(24) = 8, σ(24) = 60</b>'], {check:chkNums([8, 60]), ph:'τ, σ', ansText:'8, 60'})},
 {id:'x1', topic:'mix', src:'Book Ex 19', q:'A retailer has 250 kg of rice. Part is sold at 10% profit and the rest at 5% loss; overall profit 7%. Find the quantity sold at 5% loss.', tpl:T.gainMix, p:{tot:250, g1:-5, g2:10, gm:7, ask:1}},
 {id:'x2', topic:'mix', src:'Book Ex 20', q:'A container holds 40 L of milk. 4 L is taken out and replaced by water; this is done 3 times in all. How much milk is left?', tpl:T.replace, p:{x:40, y:4, n:3}},
 {id:'x3', topic:'mix', src:'Exercise 3 Q1', q:'In what ratio must rice at ₹69/kg be mixed with rice at ₹100/kg so that the mixture is worth ₹80/kg?', tpl:T.allig, p:{c:69, d:100, mn:80}},
 {id:'x4', topic:'mix', src:'Exercise 3 Q2', q:'Average salary of all staff is ₹5750; supervisors average ₹20,000, labourers ₹5000. There are 4 supervisors. How many labourers?', ...C('number of labourers', 76, ['Alligation on salaries: labourers : supervisors = (20000 − 5750) : (5750 − 5000)', '= 14250 : 750 = 19 : 1', '1 part = 4 supervisors ⇒ 19 parts = 76', 'Answer: <b>76 labourers</b>'], {given:['mean ₹5750', 'c = ₹5000, d = ₹20,000', '4 supervisors']})},
 {id:'x5', topic:'mix', src:'Exercise 3 Q3', q:'70 L of orange squash: 7 L is taken out and replaced by water, 3 times in all. How much squash is left?', tpl:T.replace, p:{x:70, y:7, n:3, what:'squash'}},
 {id:'x6', topic:'mix', src:'Exercise 3 Q4', q:'Pulses at ₹55/kg and ₹90/kg are mixed 2 : 3. Price of the mixture per kg?', tpl:T.meanP, p:{c:55, d:90, r1:2, r2:3}},
 {id:'x7', topic:'mix', src:'Exercise 3 Q5 (key slip)', q:'1 quintal of wheat: part sold at 18% gain, the rest at 28% gain; overall gain 24%. Quantities at 18% and at 28%?', tpl:T.gainMix, p:{tot:100, g1:18, g2:28, gm:24}},
 {id:'x8', topic:'mix', src:'Exercise 3 Q6', q:'600 g of syrup is 40% jaggery. How much jaggery must be added to make it 50%?', ...C('jaggery to add', 120, ['Jaggery now = 40% of 600 = 240 g; water = 360 g (it does not change)', 'After adding x g: (240 + x)/(600 + x) = ½', '480 + 2x = 600 + x ⇒ x = 120', 'Answer: <b>120 g</b>'], {unit:'g', given:['600 g syrup, 40% jaggery'], ansText:'120 g'})},
 {id:'x9', topic:'mix', src:'Exercise 3 Q7', q:'In what ratio must water be added to honey at ₹240 per litre so that the syrup is worth ₹200 per litre? (water : honey)', tpl:T.allig, p:{c:0, d:240, mn:200, names:['water', 'honey']}},
 {id:'x10', topic:'mix', src:'Exercise 3 Q8', q:'A container has 50 L of juice. 5 L is taken out and replaced by water; this is repeated 4 more times. Juice left?', tpl:T.replace, p:{x:50, y:5, n:5, what:'juice'}},
 {id:'b1', topic:'boat', src:'Book Ex 21', q:'A man rows 15 km upstream and 25 km downstream, taking 5 hours each time. Speed of the current?', ...C('speed of the current', 1, ['Downstream: x + y = 25/5 = 5', 'Upstream: x − y = 15/5 = 3', 'Subtract: 2y = 2 ⇒ y = 1 (and x = 4)', 'Answer: <b>1 km/h</b>'], {unit:'km/h', ansText:'1 km/h'})},
 {id:'b2', topic:'boat', src:'Book Ex 22', q:'A boat goes 5 km/h in still water. Rowing upstream takes thrice as long as downstream. Speed of the stream?', ...C('speed of the stream', 2.5, ['Same distance d: d/(5 − x) = 3 × d/(5 + x)', '5 + x = 3(5 − x) = 15 − 3x', '4x = 10', 'Answer: <b>2.5 km/h</b>'], {unit:'km/h', ansText:'2.5 km/h'})},
 {id:'b3', topic:'boat', src:'Exercise 4 Q1', q:'Downstream 16 km/h, upstream 10 km/h. Speed of the boat?', ...C('boat speed', 13, ['Boat = ½(down + up)', '= ½(16 + 10)', 'Answer: <b>13 km/h</b> (stream = 3 km/h)'], {unit:'km/h', ansText:'13 km/h'})},
 {id:'b4', topic:'boat', src:'Exercise 4 Q2', q:'Boat in still water 14 km/h; downstream 24 km/h. Speed against the stream?', ...C('upstream speed', 4, ['Stream = 24 − 14 = 10 km/h', 'Upstream = 14 − 10', 'Answer: <b>4 km/h</b>'], {unit:'km/h', ansText:'4 km/h'})},
 {id:'b5', topic:'boat', src:'Exercise 4 Q3', q:'A boat goes 8 km upstream and back in 4 h 16 min. The current is 1 km/h. Speed of the boat?', ...C('boat speed', 4, ['4 h 16 min = 64/15 h', '8/(x − 1) + 8/(x + 1) = 64/15 ⇒ 16x/(x² − 1) = 64/15', '64x² − 240x − 64 = 0 ⇒ 4x² − 15x − 4 = 0 ⇒ (x − 4)(4x + 1) = 0', 'Answer: <b>4 km/h</b>'], {unit:'km/h', ansText:'4 km/h'})},
 {id:'b6', topic:'boat', src:'Exercise 4 Q4', q:'A man rows 7 km/h in still water; the stream flows at 5 km/h. Going to a place and back takes 7 hours. How far is the place?', tpl:T.boatRound, p:{x:7, y:5, T:7}},
 {id:'b7', topic:'boat', src:'Exercise 4 Q5', q:'A boat covers 32 km upstream and 36 km downstream in 7 h, and 40 km upstream and 48 km downstream in 9 h. Speeds of the boat and the stream?', ...C('boat, stream', NaN, ['Let u = 1/(x − y), v = 1/(x + y): 32u + 36v = 7 and 40u + 48v = 9', '×4 and ×3: 128u + 144v = 28, 120u + 144v = 27 ⇒ 8u = 1, u = 1/8', '36v = 7 − 4 = 3 ⇒ v = 1/12; so x − y = 8, x + y = 12', 'Answer: <b>boat 10 km/h, stream 2 km/h</b>'], {check:chkNums([10, 2]), ph:'boat, stream', ansText:'10, 2 km/h'})},
 {id:'b8', topic:'boat', src:'Exercise 4 Q6', q:'A man rows 7½ km/h in still water; the river runs at 1.5 km/h. To a place and back takes 50 minutes. How far is the place?', tpl:T.boatRound, p:{x:7.5, y:1.5, T:5 / 6}},
 {id:'b9', topic:'boat', src:'Exercise 4 Q7', q:'Boat : current = 36 : 5. Downstream takes 5 h 10 min. How long to come back?', ...C('time upstream', 41 / 6, ['Speeds: down 36k + 5k = 41k, up 36k − 5k = 31k', 'Same distance ⇒ time ∝ 1/speed: t<sub>up</sub> = 5 1/6 × 41/31', '= 31/6 × 41/31 = 41/6 h', 'Answer: <b>6 5/6 h = 6 h 50 min</b>'], {unit:'h', ph:'e.g. 6 5/6', check:chkX(41 / 6), ansText:'6 5/6 h'})},
 {id:'p1', topic:'pipe', src:'Book Ex 23', q:'Two pipes fill a cistern in 8 h and 12 h. With a leak it takes 12 minutes longer. How long would the leak take to empty the full cistern?', ...C('leak time', 120, ['Pipes together: 1/8 + 1/12 = 5/24 ⇒ 24/5 h = 4 h 48 min', 'With the leak: 4 h 48 min + 12 min = 5 h ⇒ net rate 1/5', 'Leak = 5/24 − 1/5 = 1/120 per hour', 'Answer: <b>120 hours</b>'], {unit:'hours', ansText:'120 h'})},
 {id:'p2', topic:'pipe', src:'Book Ex 24', q:'Pipes A and B fill a cistern in 12 and 15 min; tap C empties it in 20 min. C is opened 5 minutes after A and B. When is the cistern full?', ...C('total time', 7.5, ['A + B for 5 min: 5 × (1/12 + 1/15) = 5 × 9/60 = 3/4', 'Left: 1/4. All three: 1/12 + 1/15 − 1/20 = 6/60 = 1/10 per min', '1/4 ÷ 1/10 = 2.5 min more', 'Answer: <b>7.5 min = 7 min 30 s</b>'], {unit:'min', check:chkX(7.5), ph:'minutes', ansText:'7 min 30 s'})},
 {id:'p3', topic:'pipe', src:'Exercise 5 Q1', q:'Pipe A fills a tank in 30 h and pipe B in 45 h. Both open: time to fill?', tpl:T.pipes, p:{w:[{n:'A', d:30, s:1}, {n:'B', d:45, s:1}]}},
 {id:'p4', topic:'pipe', src:'Exercise 5 Q2', q:'A pipe fills a cistern in 6 h; with a leak it takes 9 h. How long would the leak take to empty it?', tpl:T.leak, p:{a:6, b:9}},
 {id:'p5', topic:'pipe', src:'Exercise 5 Q3 (key rounded)', q:'Pipes A and B fill a cistern in 4 h and 6 h; pipe C empties it in 8 h. All on together: time to fill?', tpl:T.pipes, p:{w:[{n:'A', d:4, s:1}, {n:'B', d:6, s:1}, {n:'C', d:8, s:-1}]}},
 {id:'p6', topic:'pipe', src:'Exercise 5 Q4', q:'A cistern fills in 8 h, but a leak makes it take 2 h more. How long would the leak take to empty it?', tpl:T.leak, p:{a:8, b:10}},
 {id:'p7', topic:'pipe', src:'Exercise 5 Q5', q:'An inlet fills a cistern in 20 h, an outlet empties it in 25 h. Both open; after 10 h the outlet is closed. Total time to fill?', ...C('total time', 28, ['Both open: 1/20 − 1/25 = 1/100 per hour', 'In 10 h: 10/100 = 1/10 filled; 9/10 left', 'Inlet alone: 9/10 ÷ 1/20 = 18 h', 'Answer: <b>10 + 18 = 28 hours</b>'], {unit:'hours', ansText:'28 h'})},
 {id:'p8', topic:'pipe', src:'Exercise 5 Q6', q:'Pipes A and B fill a tank in 24 and 32 min. Both start together. After how many minutes must B be closed so the tank is full in 18 min?', ...C('B open for', 8, ['A works all 18 min: 18/24 = 3/4', 'B must do the remaining 1/4', 'B\'s time = 1/4 × 32', 'Answer: <b>8 minutes</b>'], {unit:'min', ansText:'8 min'})},
 {id:'p9', topic:'pipe', src:'Exercise 5 Q7', q:'Taps A, B, C together drain a tank in 1½ min; B and C in 2 min; A and C in 2 4/13 min. How long do A and B together take?', ...C('A + B time', 2.5, ['Rates (tank per min): A + B + C = 2/3, B + C = 1/2, A + C = 13/30', 'A = 2/3 − 1/2 = 1/6; B = 2/3 − 13/30 = 7/30', 'A + B = 5/30 + 7/30 = 2/5', 'Answer: <b>5/2 = 2½ minutes</b>'], {unit:'min', check:chkX(2.5), ph:'minutes', ansText:'2½ min'})},
 {id:'r1', topic:'race', src:'Book Ex 25', q:'In a 1000 m race A beats B by 100 m and B beats C by 100 m. By how much does A beat C?', tpl:T.raceChain, p:{L:1000, ab:100, bc:100}},
 {id:'r2', topic:'race', src:'Book Ex 26', q:'Priya runs 1 km in 3 min 10 s, Preeti in 3 min 20 s. By what distance does Priya win?', tpl:T.raceTime, p:{L:1000, ta:190, tb:200}},
 {id:'r3', topic:'race', src:'Book Ex 27', q:'A and B run 100 m in 36 s and 48 s. By how many metres does A beat B?', tpl:T.raceTime, p:{L:100, ta:36, tb:48}},
 {id:'r4', topic:'race', src:'Exercise 6 Q1', q:'In a 1000 m race A beats B by 300 m and B beats C by 200 m. By how much does A beat C?', tpl:T.raceChain, p:{L:1000, ab:300, bc:200}},
 {id:'r5', topic:'race', src:'Exercise 6 Q2', q:'In a 1000 m race A can give B a start of 100 m and C a start of 280 m. How much start can B give C?', ...C('B\'s start to C', 200, ['When A runs 1000, B runs 900 and C runs 720', 'So B : C = 900 : 720 = 5 : 4', 'When B runs 1000, C runs 800', 'Answer: <b>200 m</b>'], {unit:'m', ansText:'200 m'})},
 {id:'r6', topic:'race', src:'Exercise 6 Q3', q:'In a 500 m race A beats B by 60 m or 12 s. Time taken by A?', tpl:T.raceBy, p:{L:500, x:60, t:12}},
 {id:'r7', topic:'race', src:'Exercise 6 Q4', q:'In a 900 m race A gives B a 150 m start and beats him by 50 s. A runs at 4.5 m/s. Speed of B?', ...C('B\'s speed', 3, ['A\'s time = 900/4.5 = 200 s', 'B runs 900 − 150 = 750 m in 200 + 50 = 250 s', 'Speed = 750/250', 'Answer: <b>3 m/s</b>'], {unit:'m/s', ansText:'3 m/s'})},
 {id:'r8', topic:'race', src:'Exercise 6 Q5', q:'A runs 3 times as fast as B and gives B a 40 m start. How long must the course be for a dead heat?', ...C('length of the course', 60, ['In the same time A runs 3 m for every 1 m of B', 'A runs x, B runs x − 40: x = 3(x − 40)', '2x = 120', 'Answer: <b>60 m</b>'], {unit:'m', ansText:'60 m'})},
 {id:'r9', topic:'race', src:'Exercise 6 Q6', q:'A team played 40 games and lost 16. What percent did it win?', ...C('win %', 60, ['Won = 40 − 16 = 24', '24/40 × 100', 'Answer: <b>60%</b>'], {unit:'%', ansText:'60%'})},
 {id:'r10', topic:'race', src:'Exercise 6 Q7', q:'In a 200 m race Prateek beats Samarth by 35 m or 7 s. Prateek\'s time?', tpl:T.raceBy, p:{L:200, x:35, t:7}},
 {id:'s1', topic:'part', src:'Book Ex 28', q:'P, Q, R invest ₹64,000 in all; P puts ₹6000 more than Q, and Q ₹5000 more than R. Ratio of capitals?', ...C('P : Q : R', NaN, ['R = x, Q = x + 5000, P = x + 11000', '3x + 16000 = 64000 ⇒ x = 16000', 'P 27000, Q 21000, R 16000', 'Answer: <b>27 : 21 : 16</b>'], {check:chkRatio([27, 21, 16]), ph:'e.g. 3:2:1', ansText:'27 : 21 : 16'})},
 {id:'s2', topic:'part', src:'Book Ex 29', q:'Divide ₹21,000 profit among A, B, C who invested ₹36,000, ₹42,000 and ₹48,000 for the year.', tpl:T.share, p:{who:['A', 'B', 'C'], cap:[[[36000, 12]], [[42000, 12]], [[48000, 12]]], P:21000}},
 {id:'s3', topic:'part', src:'Book Ex 30', q:'A puts in ₹5000 a month all year; B ₹3000 a month, raised to ₹4500 after 4 months; C ₹4000 a month, reduced by ₹1000 after 9 months. Share a profit of ₹10,200.', tpl:T.share, p:{who:['A', 'B', 'C'], cap:[[[5000, 12]], [[3000, 4], [4500, 8]], [[4000, 9], [3000, 3]]], P:10200}},
 {id:'s4', topic:'part', src:'Exercise 7 Q1', q:'B puts in 1/3 of the capital; A puts in as much as B and C together. Ratio A : B : C?', ...C('A : B : C', NaN, ['B = 1/3; A = B + C and A + B + C = 1 ⇒ 2A = 1, A = 1/2', 'C = 1 − 1/2 − 1/3 = 1/6', '1/2 : 1/3 : 1/6 = 3 : 2 : 1', 'Answer: <b>3 : 2 : 1</b>'], {check:chkRatio([3, 2, 1]), ph:'e.g. 3:2:1', ansText:'3 : 2 : 1'})},
 {id:'s5', topic:'part', src:'Exercise 7 Q2', q:'Rahul got ₹5000 of a ₹9000 profit. Ramesh invested ₹3000 for 6 months; Rahul invested for the whole year. Rahul\'s investment?', ...C('Rahul\'s capital', 1875, ['Ramesh\'s share = 9000 − 5000 = 4000', '(3000 × 6) : (R × 12) = 4000 : 5000', '18000 × 5 = 12R × 4 ⇒ R = 90000/48', 'Answer: <b>₹1875</b>'], {unit:'₹', ansText:'₹1875'})},
 {id:'s6', topic:'part', src:'Exercise 7 Q3', q:'Priya invests ₹40,000; after 4 months Rekha joins with ₹50,000. Rekha\'s share of a ₹2,20,000 yearly profit?', tpl:T.share, p:{who:['Priya', 'Rekha'], cap:[[[40000, 12]], [[50000, 8]]], P:220000, ask:1}},
 {id:'s7', topic:'part', src:'Exercise 7 Q4', q:'Profit ratio 6 : 7 : 8, time ratio 2 : 3 : 4. Investment ratio?', ...C('investment ratio', NaN, ['Profit ∝ capital × time ⇒ capital ∝ profit ÷ time', '6/2 : 7/3 : 8/4 = 3 : 7/3 : 2', '× 3: 9 : 7 : 6', 'Answer: <b>9 : 7 : 6</b>'], {check:chkRatio([9, 7, 6]), ph:'e.g. 3:2:1', ansText:'9 : 7 : 6'})},
 {id:'s8', topic:'part', src:'Exercise 7 Q5 (key slip)', q:'A and B invest ₹30,000 and ₹60,000. Of the year\'s ₹18,000 profit, A gets ₹8500 as profit share plus salary for managing. A\'s salary?', ...C('A\'s salary', 3750, ['Salary s comes out of the profit first; the rest 18000 − s is shared 1 : 2', 'A gets s + (18000 − s)/3 = 8500', '3s + 18000 − s = 25500 ⇒ 2s = 7500', 'Answer: <b>₹3750</b> (the book prints ₹2500: it shares all ₹18,000 and then adds the salary, paying out more than the profit)'], {unit:'₹', ansText:'₹3750'})},
 {id:'s9', topic:'part', src:'Exercise 7 Q6', q:'Prakash, Sachin and Anil invest ₹11 lakh, ₹16.5 lakh and ₹8.25 lakh. Profit after 3 years ₹19.5 lakh. 50% of Anil\'s share (in lakh)?', ...C('half of Anil\'s share', 2.25, ['11 : 16.5 : 8.25 = 4 : 6 : 3 (divide by 2.75)', 'Anil = 3/13 × 19.5 = 4.5 lakh', 'Half of it', 'Answer: <b>₹2.25 lakh</b>'], {unit:'lakh', ansText:'₹2.25 lakh'})},
 {id:'s10', topic:'part', src:'Exercise 7 Q7', q:'Nikhil, Priyesh and Ritik rent a house for ₹13,824 a year. Ritik leaves after 4 months, Priyesh 5 months later. How much should each pay?', ...C('each one\'s rent', NaN, ['₹13,824 ÷ 12 = ₹1152 a month, shared by whoever lives there that month', 'Months 1–4: 3 people ⇒ 4 × 1152 ÷ 3 = 1536 each', 'Months 5–9: 2 people ⇒ 5 × 1152 ÷ 2 = 2880 each; months 10–12: Nikhil alone 3456', 'Answer: <b>Nikhil ₹7872, Priyesh ₹4416, Ritik ₹1536</b>'], {check:chkNums([7872, 4416, 1536]), ph:'Nikhil, Priyesh, Ritik', ansText:'7872, 4416, 1536'})},
 {id:'s11', topic:'part', src:'Exercise 7 Q8', q:'Arun invests ₹38,000; after 5 months Bakul joins with ₹55,000. Year-end profit ₹22,000. Difference between their shares?', ...C('difference', 22000 * 71 / 841, ['Arun 38000 × 12 = 4,56,000; Bakul 55000 × 7 = 3,85,000', 'Ratio 456 : 385 (total 841)', 'Difference = 22000 × 71/841', 'Answer: <b>≈ ₹1857</b>'], {unit:'₹', ansText:'≈ ₹1857'})},
 {id:'c1', topic:'sched', src:'Book Ex 31', q:'P1–P4 arrive at time 0 with bursts 25, 4, 7, 3. Average waiting time by FCFS?', tpl:T.sched, p:{alg:'FCFS', P:[{n:'P1', at:0, bt:25}, {n:'P2', at:0, bt:4}, {n:'P3', at:0, bt:7}, {n:'P4', at:0, bt:3}]}},
 {id:'c2', topic:'sched', src:'Book Ex 32', q:'FCFS with (AT, BT): P1 (0, 2), P2 (1, 2), P3 (5, 3), P4 (6, 4). Finish time, average WT and average TAT?', tpl:T.sched, p:{alg:'FCFS', ask:['end', 'awt', 'atat'], P:[{n:'P1', at:0, bt:2}, {n:'P2', at:1, bt:2}, {n:'P3', at:5, bt:3}, {n:'P4', at:6, bt:4}]}},
 {id:'c3', topic:'sched', src:'Book Ex 33', q:'Same jobs as Ex 31 (bursts 25, 4, 7, 3, all at 0). Average waiting time by SJF?', tpl:T.sched, p:{alg:'SJF', P:[{n:'P1', at:0, bt:25}, {n:'P2', at:0, bt:4}, {n:'P3', at:0, bt:7}, {n:'P4', at:0, bt:3}]}},
 {id:'c4', topic:'sched', src:'Book Ex 34', q:'SJF with (AT, BT): P1 (1, 3), P2 (2, 4), P3 (1, 2), P4 (4, 4). Finish time, average WT and average TAT?', tpl:T.sched, p:{alg:'SJF', ask:['end', 'awt', 'atat'], P:[{n:'P1', at:1, bt:3}, {n:'P2', at:2, bt:4}, {n:'P3', at:1, bt:2}, {n:'P4', at:4, bt:4}]}},
 {id:'c5', topic:'sched', src:'Exercise 8 Q1', q:'Which is false about SJF? S1: it gives the minimum average waiting time. S2: it can cause starvation. (A) only S1 (B) only S2 (C) both (D) neither', ...C('option', NaN, ['S1 is true: shortest jobs first minimises the average wait', 'S2 is true: a long job can wait for ever if short jobs keep coming', 'So neither statement is false', 'Answer: <b>(D)</b>'], {check:chkOpt('d'), ph:'a, b, c or d', ansText:'(D)'})},
 {id:'c6', topic:'sched', src:'Exercise 8 Q2', q:'Write waiting time in terms of arrival time, burst time and completion time.', ...C('the relation', NaN, ['TAT = CT − AT', 'WT = TAT − BT', 'Answer: <b>WT = CT − AT − BT</b>'], {ph:'WT = …', ansText:'WT = CT − AT − BT', check:v => { const s = String(v).toLowerCase().replace(/−/g, '-').replace(/\s/g, '').replace(/^wt=/, ''); if (!s) return 'blank'; return ['ct-at-bt', 'ct-bt-at', 'tat-bt'].includes(s) ? 'ok' : 'no'; }})},
 {id:'c7', topic:'sched', src:'Exercise 8 Q3', q:'P1–P4 at time 0 with bursts 20, 5, 8, 44. Average waiting time by FCFS?', tpl:T.sched, p:{alg:'FCFS', P:[{n:'P1', at:0, bt:20}, {n:'P2', at:0, bt:5}, {n:'P3', at:0, bt:8}, {n:'P4', at:0, bt:44}]}},
 {id:'c8', topic:'sched', src:'Exercise 8 Q4', q:'P1–P4 at time 0 with bursts 20, 5, 9, 4. Average waiting time by SJF?', tpl:T.sched, p:{alg:'SJF', P:[{n:'P1', at:0, bt:20}, {n:'P2', at:0, bt:5}, {n:'P3', at:0, bt:9}, {n:'P4', at:0, bt:4}]}},
 {id:'c9', topic:'sched', src:'Exercise 8 Q5', q:'FCFS with (AT, BT): P1 (1, 3), P2 (2, 4), P3 (3, 2), P4 (4, 4). Finish time and average turnaround time?', tpl:T.sched, p:{alg:'FCFS', ask:['end', 'atat'], P:[{n:'P1', at:1, bt:3}, {n:'P2', at:2, bt:4}, {n:'P3', at:3, bt:2}, {n:'P4', at:4, bt:4}]}},
 {id:'c10', topic:'sched', src:'Exercise 8 Q6', q:'SJF with (AT, BT): P1 (0, 2), P2 (1, 3), P3 (5, 3), P4 (6, 4). Finish time, average WT and average TAT?', tpl:T.sched, p:{alg:'SJF', ask:['end', 'awt', 'atat'], P:[{n:'P1', at:0, bt:2}, {n:'P2', at:1, bt:3}, {n:'P3', at:5, bt:3}, {n:'P4', at:6, bt:4}]}},
 {id:'i1', topic:'ineq', src:'Book Ex 35', q:'A, B positive integers with B > A. Which is highest? (a) A − B (b) A × B (c) A + B (d) can\'t say', ...C('option', NaN, ['A − B &lt; 0, so (a) is out', 'A = 1, B = 4: AB = 4 &lt; A + B = 5', 'A = 2, B = 4: AB = 8 > A + B = 6 — the order changes', 'Answer: <b>(d) can\'t say</b>'], {check:chkOpt('d'), ph:'a, b, c or d', ansText:'(d)'})},
 {id:'i2', topic:'ineq', src:'Book Ex 36', q:'If 0 &lt; x &lt; 1, which is greatest? (a) x (b) x² (c) 1/x (d) 1/x²', ...C('option', NaN, ['For 0 &lt; x &lt; 1: x² &lt; x &lt; 1', 'Taking reciprocals reverses the order: 1/x² > 1/x > 1', 'Try x = ½: ½, ¼, 2, 4', 'Answer: <b>(d) 1/x²</b>'], {check:chkOpt('d'), ph:'a, b, c or d', ansText:'(d)'})},
 {id:'i3', topic:'ineq', src:'Let\'s check', q:'Can a triangle have sides 4 cm, 11 cm and 15 cm? (yes / no)', ...C('possible?', NaN, ['Triangle inequality: each side must be LESS than the sum of the other two', '4 + 11 = 15, which is not greater than 15', 'The three points would lie on one straight line', 'Answer: <b>No</b>'], {check:chkYN(false), ph:'yes / no', ansText:'No'})},
 {id:'i4', topic:'ineq', src:'Exercise 9 Q1', q:'Mr X has a net worth of ₹1.93 crore and Mr Y of −₹0.22 crore. Write this as an inequality.', ...C('inequality', NaN, ['A negative net worth (debts more than assets) is below zero', '1.93 > 0 > −0.22', 'Answer: <b>1.93 > −0.22</b>'], {check:chkRel(1.93, '>', -0.22), ph:'e.g. 3 > 2', ansText:'1.93 > −0.22'})},
 {id:'i5', topic:'ineq', src:'Exercise 9 Q2(a)', q:'Dice game, three rolls each: A gets 2, 5, 1; B gets 1, 4, 6. Higher total wins. Who wins? (A or B)', ...C('winner', NaN, ['A: 2 + 5 + 1 = 8', 'B: 1 + 4 + 6 = 11', 'Answer: <b>Player B</b>'], {check:chkWord(['b', 'player b']), ph:'A or B', ansText:'Player B'})},
 {id:'i6', topic:'ineq', src:'Exercise 9 Q2(b)', q:'Write the dice totals (A 8, B 11) as a numerical inequality.', ...C('inequality', NaN, ['A\'s total 8, B\'s total 11', 'Answer: <b>8 &lt; 11</b>'], {check:chkRel(8, '<', 11), ph:'e.g. 3 > 2', ansText:'8 < 11'})},
 {id:'i7', topic:'ineq', src:'Exercise 9 Q3', q:'Solve 4x − 2 &lt; 8 for x ∈ Z.', ...C('integer solutions', NaN, ['4x &lt; 10 ⇒ x &lt; 2.5', 'x must be an integer', 'Answer: <b>x ∈ {…, −1, 0, 1, 2}</b>'], {check:chkIneqZ(2), ph:'e.g. x <= 2', ansText:'{…, 0, 1, 2}'})},
 {id:'i8', topic:'ineq', src:'Exercise 9 Q4', q:'Show that 16 and 4 satisfy AM ≥ GM: find AM and GM.', tpl:T.amgm, p:{a:16, b:4}},
 {id:'i9', topic:'ineq', src:'Exercise 9 Q5(i)', q:'Solve −2z − 6 &lt; 10.', tpl:T.ineqLin, p:{a:-2, b:-6, op:'<', c:10, v:'z'}},
 {id:'i10', topic:'ineq', src:'Exercise 9 Q5(ii)', q:'Solve 2a &lt; a − 4 ≤ 3a + 8.', ...C('all a', NaN, ['Left part: 2a &lt; a − 4 ⇒ a &lt; −4', 'Right part: a − 4 ≤ 3a + 8 ⇒ −12 ≤ 2a ⇒ a ≥ −6', 'Both together', 'Answer: <b>−6 ≤ a &lt; −4</b>, i.e. [−6, −4)'], {check:chkIneq(-6, -4, true, false), ph:'e.g. -6 <= a < -4', ansText:'−6 ≤ a < −4'})},
 {id:'i11', topic:'ineq', src:'Exercise 9 Q5(iii)', q:'Solve (y − 1)/3 + 4 &lt; (y − 5)/5 − 2.', ...C('all y', NaN, ['Multiply by 15 (positive, sign stays): 5(y − 1) + 60 &lt; 3(y − 5) − 30', '5y + 55 &lt; 3y − 45', '2y &lt; −100', 'Answer: <b>y &lt; −50</b>, i.e. (−∞, −50)'], {check:chkIneq(-Infinity, -50, false, false), ph:'e.g. y < 3', ansText:'y < −50'})},
 {id:'i12', topic:'ineq', src:'Exercise 9 Q6', q:'Which sign is right: √5 + √3 ? √6 + √2 (type &lt; or >)', ...C('sign', NaN, ['Both sides are positive, so compare the squares', '(√5 + √3)² = 8 + 2√15 = 8 + √60; (√6 + √2)² = 8 + 2√12 = 8 + √48', '√60 > √48', 'Answer: <b>></b> (≈ 3.968 > 3.864)'], {check:chkSign('>'), ph:'< or >', ansText:'>'})},
 {id:'i13', topic:'ineq', src:'Exercise 9 Q7 (misprint)', q:'Satyarth owns a ₹3 crore house but owes ₹55 lakh; Swarit owns a ₹2.75 crore farmhouse. Which are true? (a) Satyarth\'s net worth is more (b) Swarit\'s net worth is more (c) 2.55 &lt; 2.75', ...C('true statements', NaN, ['Satyarth = 3 − 0.55 = ₹2.45 crore; Swarit = ₹2.75 crore', 'So (b) is true and (a) is false', '(c) should read 2.45 &lt; 2.75 — the book prints 2.55, a misprint; the inequality still holds', 'Answer: <b>(b) and (c)</b>'], {check:chkOpt(['b', 'c']), ph:'e.g. b, c', ansText:'(b), (c)'})},
 {id:'i14', topic:'ineq', src:'Exercise 9 Q8', q:'Insert the sign: √3(√50 − √32) ___ 3√54 + 2√24 (type &lt; or >)', ...C('sign', NaN, ['√50 − √32 = 5√2 − 4√2 = √2, so the left side = √3 × √2 = √6', '3√54 + 2√24 = 9√6 + 4√6 = 13√6', '√6 &lt; 13√6', 'Answer: <b>&lt;</b>'], {check:chkSign('<'), ph:'< or >', ansText:'<'})},
 {id:'i15', topic:'ineq', src:'Exercise 9 Q9', q:'a, b positive integers with (a − b)/6.25 = 8/2.5. Then (i) b > a (ii) b &lt; a (iii) b = a (iv) b ≥ a', ...C('option', NaN, ['a − b = 6.25 × 8/2.5 = 6.25 × 3.2 = 20', 'a − b > 0 ⇒ a > b', 'Answer: <b>(ii) b &lt; a</b>'], {check:chkOpt('ii'), ph:'i, ii, iii or iv', ansText:'(ii)'})},
 {id:'i16', topic:'ineq', src:'Exercise 9 Q10', q:'If p > q and r &lt; 0, which is true? (i) pr &lt; qr (ii) p − r &lt; q − r (iii) p + r &lt; q + r (iv) none', ...C('option', NaN, ['Multiplying by a negative r turns the sign: pr &lt; qr', 'Adding or subtracting r keeps the sign: p − r > q − r, p + r > q + r', 'Answer: <b>(i) pr &lt; qr</b>'], {check:chkOpt('i'), ph:'i, ii, iii or iv', ansText:'(i)'})},
];
const TOPICS = {mod:'Modulo arithmetic', cong:'Congruence & classes', mix:'Alligation & mixture', boat:'Boats & streams', pipe:'Pipes & cisterns', race:'Races & games', ineq:'Inequalities', arith:'Arithmetic functions (extra)', part:'Partnership (extra)', sched:'Scheduling (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const GEN = {
  mod(){ const r = Math.random();
    if (r < 0.2){ const m = rnd(3, 13), a = -rnd(m + 1, 99); return {q:`Find ${a} mod ${m}.`, tpl:T.mod, p:{a, m}}; }
    if (r < 0.45){ const m = rnd(4, 30), a = rnd(2, 60), b = rnd(2, 60), op = pick(['+', '−', '×']); return {q:`Find ${a} ${op}<sub>${m}</sub> ${b}.`, tpl:T.modOp, p:{a, b, m, op}}; }
    if (r < 0.65){ const m = rnd(3, 11), xs = Array.from({length:rnd(3, 5)}, () => rnd(11, 999)); return {q:`Find the remainder when ${xs.join(' × ')} is divided by ${m}.`, tpl:T.modProd, p:{xs, m}}; }
    if (r < 0.85){ const m = pick([3, 4, 5, 6, 7, 9, 10, 11, 13]), a = rnd(2, 40), k = rnd(5, 200); return {q:`Find ${a}<sup>${k}</sup> mod ${m}.`, tpl:T.modPow, p:{a, k, m}}; }
    const h0 = rnd(0, 23), n = rnd(30, 3000); return {q:`The time now is ${ftime(h0)}. What time will it be after ${n} hours?`, tpl:T.hours, p:{h0, n}}; },
  cong(){ if (Math.random() < 0.5){ const m = rnd(3, 12), a = rnd(30, 99), b = Math.random() < 0.5 ? a - m * rnd(1, 2) : rnd(1, 99); return {q:`Is ${a} ≡ ${b} (mod ${m})? (yes / no)`, tpl:T.congr, p:{a, b, m}}; }
    const m = rnd(4, 11), r = rnd(0, m - 1), hi = rnd(30, 70); return {q:`List the positive integers less than ${hi} in the equivalence class [${r}] for modulo ${m}.`, tpl:T.cls, p:{r, m, lo:1, hi:hi - 1}}; },
  mix(){ const r = Math.random();
    if (r < 0.3){ const c = rnd(20, 60), d = c + rnd(10, 50), mn = rnd(c + 1, d - 1); return {q:`Rice at ₹${c}/kg is mixed with rice at ₹${d}/kg to make a mixture worth ₹${mn}/kg. Ratio cheaper : dearer?`, tpl:T.allig, p:{c, d, mn}}; }
    if (r < 0.5){ const c = rnd(30, 80), d = c + rnd(10, 60), r1 = rnd(1, 5), r2 = rnd(1, 5); return {q:`Tea at ₹${c}/kg and ₹${d}/kg is mixed ${r1} : ${r2}. Price of the mixture per kg?`, tpl:T.meanP, p:{c, d, r1, r2}}; }
    if (r < 0.75){ const x = pick([20, 30, 40, 50, 60, 80, 100]), y = pick([2, 4, 5, 10].filter(v => v < x / 2)), n = rnd(2, 4); return {q:`A can holds ${x} L of milk. ${y} L is taken out and replaced by water, ${n} times in all. How much milk is left?`, tpl:T.replace, p:{x, y, n}}; }
    const g1 = rnd(2, 12), g2 = g1 + rnd(6, 20), gm = rnd(g1 + 1, g2 - 1), tot = (g2 - g1) * pick([5, 10, 20]); return {q:`${tot} kg of sugar: part sold at ${g1}% gain, the rest at ${g2}% gain; overall gain ${gm}%. How much was sold at each rate?`, tpl:T.gainMix, p:{tot, g1, g2, gm}}; },
  boat(){ if (Math.random() < 0.5){ const b = rnd(5, 20), s = rnd(1, b - 2); return {q:`A boat goes ${b + s} km/h downstream and ${b - s} km/h upstream. Find the speeds of the boat and the stream.`, tpl:T.boatBS, p:{dn:b + s, up:b - s}}; }
    const y = rnd(1, 4), x = y + rnd(2, 8), d = (x * x - y * y) / gcd(2 * x, x * x - y * y) * rnd(1, 2), T0 = d / (x + y) + d / (x - y);
    return {q:`A man rows ${x} km/h in still water; the stream flows at ${y} km/h. Going to a place and back takes ${mixX(T0)} h. How far is the place?`, tpl:T.boatRound, p:{x, y, T:T0}}; },
  pipe(){ if (Math.random() < 0.4){ const a = rnd(3, 15), b = a + rnd(1, 8); return {q:`A pipe fills a tank in ${a} h, but with a leak it takes ${b} h. How long would the leak take to empty the full tank?`, tpl:T.leak, p:{a, b}}; }
    for (;;){ const ds = shuffle([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24]), out = Math.random() < 0.6, w = [{n:'A', d:ds[0], s:1}, {n:'B', d:ds[1], s:1}].concat(out ? [{n:'C', d:ds[2], s:-1}] : []);
      if (w.reduce((a, x) => a + x.s / x.d, 0) > 0.001) return {q:`Pipes A and B fill a tank in ${ds[0]} h and ${ds[1]} h${out ? `; pipe C empties it in ${ds[2]} h` : ''}. All open together: time to fill?`, tpl:T.pipes, p:{w}}; } },
  race(){ const r = Math.random();
    if (r < 0.4){ const L = pick([100, 200, 400, 500, 1000]), ab = L / pick([5, 10, 20, 25]), bc = L / pick([5, 10, 20, 25, 50]); return {q:`In a ${L} m race A beats B by ${ab} m and B beats C by ${bc} m. By how much does A beat C?`, tpl:T.raceChain, p:{L, ab, bc}}; }
    if (r < 0.7){ const L = pick([100, 200, 400, 1000]), ta = rnd(10, 60) * (L / 100), tb = ta + rnd(2, 15); return {q:`A runs ${L} m in ${ta} s and B in ${tb} s. By how many metres does A beat B?`, tpl:T.raceTime, p:{L, ta, tb}}; }
    const v = rnd(3, 8), t = rnd(3, 12), x = v * t, L = x + v * rnd(20, 60); return {q:`In a ${L} m race A beats B by ${x} m or ${t} s. Find A's time.`, tpl:T.raceBy, p:{L, x, t}}; },
  ineq(){ if (Math.random() < 0.7){ const a = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]), b = rnd(-12, 12) || 3, c = rnd(-20, 30), op = pick(['<', '≤', '>', '≥']), v = pick(['x', 'y', 'z']);
      return {q:`Solve ${a}${v} ${b < 0 ? '− ' + -b : '+ ' + b} ${op === '<' ? '&lt;' : op} ${c} for real ${v}.`, tpl:T.ineqLin, p:{a, b, op, c, v}}; }
    const p = rnd(1, 9), q = rnd(1, 9), k = rnd(1, 3); return {q:`Find the AM and GM of ${k * p * p} and ${k * q * q} and check AM ≥ GM.`, tpl:T.amgm, p:{a:k * p * p, b:k * q * q}}; },
  arith(){ const n = rnd(2, 120), f = pick(['phi', 'tau', 'sigma', 'mu']); return {q:`Find ${{phi:'φ', tau:'τ', sigma:'σ', mu:'μ'}[f]}(${n}).`, tpl:T.fn, p:{n, f}}; },
  part(){ const who = pick([['A', 'B'], ['A', 'B', 'C'], ['Ravi', 'Sita'], ['Kiran', 'Meena', 'Arjun']]), cap = who.map((_, i) => [[rnd(2, 12) * 5000, i === 0 ? 12 : rnd(3, 12)]]), P = rnd(3, 40) * 3000;
    return {q:`${who.map((n, i) => `${n} invests ₹${cap[i][0][0].toLocaleString('en-IN')} for ${cap[i][0][1]} months`).join('; ')}. Share a profit of ₹${P.toLocaleString('en-IN')}.`, tpl:T.share, p:{who, cap, P}}; },
  sched(){ const alg = pick(['FCFS', 'SJF']), arr = Math.random() < 0.5, P = ['P1', 'P2', 'P3', 'P4'].map((n, i) => ({n, at:arr ? (i ? rnd(0, 6) : 0) : 0, bt:rnd(1, 12)}));
    return {q:`${alg} (non-pre-emptive), (AT, BT): ${P.map(p => `${p.n} (${p.at}, ${p.bt})`).join(', ')}. Find the average waiting time.`, tpl:T.sched, p:{alg, P}}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'−17 mod 5 =', opts:['3', '2', '−2', '−3'], a:0, why:'−17 = 5 × (−4) + 3. The remainder is never negative.'},
 {q:'(A × B) mod C equals:', opts:['(A mod C × B mod C) mod C', 'A mod C × B mod C', '(A × B) mod (C × C)', 'A mod (B × C)'], a:0, why:'Reduce each factor, multiply, reduce again.'},
 {q:'17 +<sub>30</sub> 13 =', opts:['0', '30', '1', '13'], a:0, why:'30 mod 30 = 0.'},
 {q:'11 −<sub>7</sub> 43 =', opts:['3', '4', '−32', '−4'], a:0, why:'−32 = 7 × (−5) + 3.'},
 {q:'Remainder of 127 × 137 × 23 × 50 × 235 × 15 on division by 7:', opts:['4', '1', '2', '0'], a:0, why:'Remainders 1, 4, 2, 1, 4, 1 multiply to 32 ≡ 4.'},
 {q:'3<sup>128</sup> mod 7 =', opts:['2', '3', '1', '6'], a:0, why:'3⁶ ≡ 1 (mod 7); 128 = 6 × 21 + 2 ⇒ 3² = 9 ≡ 2.'},
 {q:'It is 9:00 pm. After 1250 hours it will be:', opts:['11:00 pm', '9:00 pm', '11:00 am', '2:00 am'], a:0, why:'1250 mod 24 = 2.'},
 {q:'a ≡ b (mod m) means:', opts:['m divides a − b', 'm divides a + b', 'a divides b', 'a − b = m'], a:0, why:'Equivalently a mod m = b mod m.'},
 {q:'How many equivalence classes are there for modulo 6?', opts:['6', '5', '7', 'infinitely many'], a:0, why:'[0], [1], …, [5].'},
 {q:'The equivalence class [5] mod 7 below 30 is:', opts:['{5, 12, 19, 26}', '{5, 10, 15, 20, 25}', '{7, 14, 21, 28}', '{12, 19, 26}'], a:0, why:'Start at 5, add 7.'},
 {type:'Assertion–Reason', q:'<b>A:</b> 41 ≡ 21 (mod 5). <b>R:</b> 41 − 21 = 20 is divisible by 5.', opts:AR, a:0, why:'That is the definition.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Congruence modulo m is an equivalence relation. <b>R:</b> It is reflexive, symmetric and transitive.', opts:AR, a:0, why:'Those three properties are what "equivalence relation" means.'},
 {q:'Rule of alligation: cheaper : dearer =', opts:['(d − m) : (m − c)', '(m − c) : (d − m)', 'c : d', '(d − c) : m'], a:0, why:'Each quantity is proportional to the OTHER one\'s distance from the mean.'},
 {q:'Rice at ₹69 and ₹100 per kg gives a mixture at ₹80. Ratio:', opts:['20 : 11', '11 : 20', '69 : 100', '31 : 11'], a:0, why:'(100 − 80) : (80 − 69).'},
 {q:'Water (cost ₹0) is added to honey at ₹240/L to get ₹200/L. Water : honey =', opts:['1 : 5', '5 : 1', '1 : 6', '1 : 4'], a:0, why:'(240 − 200) : (200 − 0) = 40 : 200.'},
 {q:'40 L of milk; 4 L replaced by water 3 times. Milk left:', opts:['29.16 L', '28 L', '30 L', '36 L'], a:0, why:'40 × (9/10)³.'},
 {type:'Assertion–Reason', q:'<b>A:</b> After replacing 10% of a liquid with water twice, 80% of the liquid remains. <b>R:</b> Each replacement keeps (1 − y/x) of what is there.', opts:AR, a:3, why:'0.9² = 0.81, so 81% remains — the reduction compounds.'},
 {q:'Downstream 16 km/h, upstream 10 km/h. Speed of the stream:', opts:['3 km/h', '13 km/h', '6 km/h', '26 km/h'], a:0, why:'½(16 − 10).'},
 {q:'Boat 14 km/h in still water, 24 km/h downstream. Upstream speed:', opts:['4 km/h', '10 km/h', '38 km/h', '19 km/h'], a:0, why:'Stream 10 ⇒ 14 − 10.'},
 {type:'Case study', q:'A boat at 7 km/h in still water, stream 5 km/h, takes 7 h to a place and back. The distance is:', opts:['12 km', '24 km', '14 km', '7 km'], a:0, why:'d/12 + d/2 = 7 ⇒ 7d/12 = 7.'},
 {q:'A fills a tank in 30 h, B in 45 h. Together:', opts:['18 h', '37.5 h', '15 h', '75 h'], a:0, why:'30 × 45/75.'},
 {q:'A pipe fills in 6 h; with a leak in 9 h. The leak alone empties it in:', opts:['18 h', '3 h', '15 h', '54 h'], a:0, why:'1/6 − 1/9 = 1/18.'},
 {q:'Pipes 4 h and 6 h fill, pipe 8 h empties. All open:', opts:['24/7 h', '3 h 25 min exactly', '18 h', '2.4 h'], a:0, why:'1/4 + 1/6 − 1/8 = 7/24. 24/7 h = 3 h 25 5/7 min (the book rounds).'},
 {type:'Assertion–Reason', q:'<b>A:</b> A leak makes a tank take longer to fill. <b>R:</b> The leak\'s rate is subtracted from the inlet\'s rate.', opts:AR, a:0, why:'Net rate = inlet − leak.'},
 {q:'1000 m race: A beats B by 100 m, B beats C by 100 m. A beats C by:', opts:['190 m', '200 m', '180 m', '100 m'], a:0, why:'C runs 0.9 × 900 = 810 when A finishes.'},
 {q:'"A beats B by 60 m or 12 s" in a 500 m race gives B\'s speed:', opts:['5 m/s', '12 m/s', '60 m/s', '4.2 m/s'], a:0, why:'B runs the last 60 m in 12 s.'},
 {q:'A dead heat means:', opts:['all finish together', 'A wins by a whisker', 'nobody finishes', 'the race is restarted'], a:0, why:'Everyone reaches the finish at the same instant.'},
 {q:'If a > b and c &lt; 0, then:', opts:['ac &lt; bc', 'ac > bc', 'a + c &lt; b + c', 'a − c &lt; b − c'], a:0, why:'Multiplying by a negative number turns the sign.'},
 {q:'For positive a and b:', opts:['(a + b)/2 ≥ √(ab)', '(a + b)/2 ≤ √(ab)', '(a + b)/2 = √(ab) always', 'no rule'], a:0, why:'AM − GM = (√a − √b)²/2 ≥ 0.'},
 {q:'Solve −2z − 6 &lt; 10:', opts:['z > −8', 'z &lt; −8', 'z > 8', 'z &lt; 8'], a:0, why:'−2z &lt; 16; divide by −2 and turn the sign.'},
 {q:'If 0 &lt; x &lt; 1, the greatest of x, x², 1/x, 1/x² is:', opts:['1/x²', '1/x', 'x', 'x²'], a:0, why:'x = ½ gives ½, ¼, 2, 4.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Sides 4, 11 and 15 cm form a triangle. <b>R:</b> In a triangle the sum of any two sides is greater than the third.', opts:AR, a:3, why:'4 + 11 = 15 is not greater than 15.'},
 {q:'(Book extra) φ(12) =', opts:['4', '6', '11', '2'], a:0, why:'12 × ½ × ⅔. Not in the 2026-27 exam.'},
 {q:'(Book extra) In SJF scheduling the average waiting time is:', opts:['the minimum possible', 'the maximum', 'the same as FCFS', 'always zero'], a:0, why:'Short jobs first. Not in the 2026-27 exam.'},
];

/* ---------- which-method trainer ---------- */
const WOPTS = ['a mod m / remainders', 'Congruence & classes', 'Alligation (d − m) : (m − c)', 'Replacement x(1 − y/x)ⁿ', 'Boats: x ± y', 'Pipes: add / subtract rates', 'Races: same-time distances', 'Inequality rules / AM ≥ GM'];
const WITEMS = [
 ['Find the remainder when 226 × 369 × 122 is divided by 8.', 0, 'Reduce each factor mod 8, then multiply.'], ['What time will it be 500 hours after 7 am?', 0, '500 mod 24.'], ['List all x below 50 with x ≡ 4 (mod 6).', 1, 'An equivalence class: 4, 10, 16, …'],
 ['Is 83 ≡ 13 (mod 7)?', 1, '83 − 13 = 70, divisible by 7.'], ['Tea at ₹120 and ₹150 is mixed to sell at ₹130. Ratio?', 2, 'Two prices, one mean.'], ['Part of the goods sold at 8% gain, the rest at 14%; overall 12%.', 2, 'Treat the % as prices.'],
 ['10 L of a 50 L drum of oil is replaced by kerosene 3 times.', 3, 'Repeated take-out-and-replace.'], ['A swimmer goes 3 km/h with the current and 1 km/h against it.', 4, 'Down = x + y, up = x − y.'], ['A ship takes 3 times as long upstream as downstream.', 4, 'Equal distances: x + y = 3(x − y).'],
 ['Two taps fill a bath in 10 and 15 min; the drain empties it in 12.', 5, 'Fill rates +, drain −.'], ['A cistern takes 2 h longer to fill because of a leak.', 5, 'Leak rate = 1/a − 1/b.'], ['In a 400 m race A beats B by 40 m and B beats C by 20 m.', 6, 'Chain the distance ratios.'],
 ['A beats B by 30 m or 6 s.', 6, 'B runs 30 m in 6 s.'], ['If a > b, compare −3a and −3b.', 7, 'Multiplying by a negative turns the sign.'], ['Show that 9 and 4 satisfy AM ≥ GM.', 7, '6.5 ≥ 6.'], ['Find the units digit of 7¹⁰⁰.', 0, 'That is 7¹⁰⁰ mod 10: powers cycle 7, 9, 3, 1.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 1 · Unit I Numbers, Quantification &amp; Numerical Applications · 11 marks</div>
  <h2>Numbers, quantification and numerical applications</h2>
  <p class="big-idea"><b>The big idea:</b> two tools run the whole chapter. <b>Remainders</b> — a mod m keeps only what is left after whole groups of m, which is why clocks, calendars and check-digits repeat. <b>Rates and ratios</b> — mixtures, boats, pipes and races are all "how much per unit": find each rate, add or subtract, and compare in the same time. Inequalities finish the unit: know which operations keep the sign and which turn it round.</p>
  <div class="map">
   <button class="mapcard" data-go="mod"><span class="q">Modulo &amp; congruence</span><span class="t">a mod m on a clock face, +m −m ×m, power cycles, equivalence classes.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="mix"><span class="q">Alligation &amp; mixture</span><span class="t">The alligation cross, mean price and the repeated-replacement tank.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="boat"><span class="q">Boats &amp; streams</span><span class="t">Slide the boat and stream speeds; see down, up and round-trip times.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="tank"><span class="q">Pipes &amp; cisterns</span><span class="t">Open inlets and outlets, watch the tank fill, read the LCM working.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="race"><span class="q">Races &amp; games</span><span class="t">Three runners on one track: who beats whom, by how much.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ineq"><span class="q">Inequalities</span><span class="t">Which operations turn the sign; AM ≥ GM; solve on a number line.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">φ τ σ μ, partnership, FCFS/SJF scheduling — in the book, not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} book examples and exercise questions + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Press <b>+ random problem</b> until you get five in a row right.</li><li>Take the quiz; read every reason, even for the ones you got right.</li><li>Answer formats: sets <code>5, 12, 19</code>; ratios <code>20:11</code>; times <code>11:00 pm</code>; two answers <code>10, 2</code>; inequalities <code>z > -8</code> or <code>[-6, -4)</code>; mixed numbers <code>6 5/6</code>.</li></ol>
  <p class="note">2026-27 syllabus, Unit I: modulo arithmetic, congruence modulo, alligation and mixture, boats and streams, pipes and cisterns, races and games, numerical inequalities. Arithmetic functions, partnership and scheduling are in the book only ${NOT}.</p></section>`;

/* ----- modulo ----- */
function modWheel(m, hi){ const sz = 240, c = sz / 2, R = 92, P = k => [c + R * Math.sin(2 * Math.PI * k / m), c - R * Math.cos(2 * Math.PI * k / m)];
  let g = `<circle cx="${c}" cy="${c}" r="${R}" style="fill:none;stroke:var(--line);stroke-width:2"/>`;
  for (let k = 0; k < m; k++){ const [x, y] = P(k), on = k === hi; g += `<circle cx="${x}" cy="${y}" r="${on ? 15 : 11}" style="fill:${on ? 'var(--accent)' : 'var(--paper)'};stroke:${on ? 'var(--accent)' : 'var(--muted)'}"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="font:600 ${m > 16 ? 10 : 12}px var(--f-mono);fill:${on ? '#fff' : 'var(--ink)'}">${k}</text>`; }
  return `<svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" style="max-width:100%" role="img" aria-label="modulo ${m} wheel, ${hi} marked">${g}</svg>`; }
RD.mod = () => `
 <section class="panel"><h2>a mod m: the remainder clock</h2>
  <p class="big-idea"><b>Big idea:</b> write a = m × q + r with <b>0 ≤ r &lt; m</b>; then a mod m = r. Going round a clock with m marks, a steps (backwards if a is negative) always lands on r.</p>
  <div class="grid2"><div style="text-align:center" id="mdWheel"></div><div><div class="ctrl"><label>a ${nIn('mdA', -31, 100)}</label><label>m ${nIn('mdM', 7, 70, 'min="2" max="24"')}</label></div>
   <div class="actions"><span class="lbl">Book:</span>${[[21, 8], [-31, 7], [18, 18], [7, 12], [1250, 24], [15, 12]].map(([a, m]) => `<button class="btn small" data-md="${a},${m}">${a} mod ${m}</button>`).join('')}</div><div id="mdOut"></div></div></div></section>
 <section class="panel"><h2>+<sub>m</sub>, −<sub>m</sub>, ×<sub>m</sub> and the three properties</h2>
  <div class="ctrl"><label>A ${nIn('opA', 84)}</label><label>B ${nIn('opB', 37)}</label><label>C ${nIn('opC', 9, 70, 'min="2"')}</label><label>operation <select id="opO"><option>+</option><option>−</option><option>×</option></select></label></div>
  <div id="opOut"></div><p class="note">The property lets you shrink big numbers BEFORE you add, subtract or multiply — that is how 127 × 137 × 23 × 50 × 235 × 15 mod 7 becomes 1 × 4 × 2 × 1 × 4 × 1.</p></section>
 <section class="panel"><h2>Powers go round in cycles</h2>
  <div class="ctrl"><label>a ${nIn('pwA', 3)}</label><label>power k ${nIn('pwK', 128, 90)}</label><label>mod m ${nIn('pwM', 7, 70, 'min="2"')}</label></div><div id="pwOut"></div></section>
 <section class="panel"><h2>Congruence and equivalence classes</h2>
  <p class="big-idea"><b>a ≡ b (mod m)</b> ⇔ m divides a − b ⇔ same remainder. The numbers with the same remainder form one <b>equivalence class</b> [r]; there are exactly m classes [0], [1], …, [m − 1] and every integer is in exactly one.</p>
  <div class="ctrl"><label>m ${nIn('clM', 6, 70, 'min="2" max="12"')}</label><label>show numbers up to ${nIn('clN', 50, 80)}</label></div><div id="clOut"></div>
  <div class="ctrl" style="margin-top:12px"><label>Is a ${nIn('cgA', 41)}</label><label>≡ b ${nIn('cgB', 21)}</label><label>(mod ${nIn('cgM', 5, 70, 'min="2"')})?</label></div><div id="cgOut"></div>
  <p class="trap"><b>Traps:</b> −31 mod 7 is 4, not −3; list EVERY member of a class in the range (the book's key misses 23 in Ex 1 Q3 and 2 in Q6); a −<sub>m</sub> b with a &lt; b still gives a non-negative answer.</p></section>`;
AD.mod = () => {
  const md1 = () => { const m = Math.max(2, Math.min(24, Math.round(val('mdM', 7)))), a = Math.round(val('mdA')), q = Math.floor(a / m), r = md(a, m);
    $('#mdWheel').innerHTML = modWheel(m, r);
    $('#mdOut').innerHTML = steps([`a = m × q + r with 0 ≤ r &lt; ${m}`, `${a} ÷ ${m}: q = ⌊${a}/${m}⌋ = ${q}${a < 0 ? ' (round DOWN for negatives)' : ''}`, `r = ${a} − ${m} × (${q}) = ${r}`, `<b>${a} mod ${m} = ${r}</b>${m === 24 ? ` — ${a} hours after midnight it is ${ftime(r)}` : ''}`]); };
  $('#mdA').oninput = md1; $('#mdM').oninput = md1; $$('[data-md]').forEach(b => b.onclick = () => { const [a, m] = b.dataset.md.split(','); $('#mdA').value = a; $('#mdM').value = m; md1(); }); md1();
  const op = () => { const A = Math.round(val('opA')), B = Math.round(val('opB')), Cc = Math.max(2, Math.round(val('opC', 2))), o = $('#opO').value, f = (x, y) => o === '+' ? x + y : o === '−' ? x - y : x * y,
      L = md(f(A, B), Cc), a = md(A, Cc), b = md(B, Cc), Z = f(a, b);
    $('#opOut').innerHTML = `<div class="grid2"><div><div class="lbl">Left side</div>${steps([`A ${o} B = ${f(A, B)}`, `(A ${o} B) mod ${Cc} = <b>${L}</b>`], false)}</div><div><div class="lbl">Right side</div>${steps([`A mod C = ${a}, B mod C = ${b}`, `Z = ${a} ${o} ${b} = ${Z}`, `Z mod ${Cc} = <b>${md(Z, Cc)}</b>`], false)}</div></div><p class="tip"><b>${L === md(Z, Cc) ? '✓ Equal' : '✗'}</b> — (A ${o} B) mod C = (A mod C ${o} B mod C) mod C. In the book's notation this value is A ${o}<sub>${Cc}</sub> B.</p>`; };
  ['#opA', '#opB', '#opC', '#opO'].forEach(s => $(s).oninput = op); op();
  const pw = () => { const a = Math.round(val('pwA')), k = Math.max(1, Math.round(val('pwK', 1))), m = Math.max(2, Math.round(val('pwM', 2))), r = md(a, m), seq = []; let x = 1;
    for (let i = 1; i <= Math.min(k, 40); i++){ x = x * r % m; seq.push(x); if (x === 1) break; }
    const c = seq[seq.length - 1] === 1 ? seq.length : 0, ans = powMod(a, k, m);
    $('#pwOut').innerHTML = `${table(['power', ...seq.map((_, i) => i + 1)], [[`${r}<sup>n</sup> mod ${m}`, ...seq]], {firstTxt:true})}${steps([`${a} ≡ ${r} (mod ${m})`, c ? `The cycle repeats every ${c} power(s) (it hits 1 at power ${c})` : 'No return to 1 in the first powers — just multiply on, reducing each time', c ? `${k} = ${c} × ${Math.floor(k / c)} + ${k % c} ⇒ ${a}<sup>${k}</sup> ≡ ${r}<sup>${k % c}</sup>` : `Keep multiplying by ${r} and reducing`, `<b>${a}<sup>${k}</sup> mod ${m} = ${ans}</b>`])}`; };
  ['#pwA', '#pwK', '#pwM'].forEach(s => $(s).oninput = pw); pw();
  const cl = () => { const m = Math.max(2, Math.min(12, Math.round(val('clM', 6)))), N = Math.max(m, Math.min(150, Math.round(val('clN', 50))));
    $('#clOut').innerHTML = table(['class', 'members 1 … ' + N, 'count'], Array.from({length:m}, (_, r) => { const xs = []; for (let x = 1; x <= N; x++) if (x % m === r) xs.push(x); return [`[${r}]`, `<span style="color:var(--a${r % 3 + 1})">${xs.join(', ')}</span> …`, xs.length]; }), {firstTxt:true}); };
  $('#clM').oninput = cl; $('#clN').oninput = cl; cl();
  const cg = () => { const a = Math.round(val('cgA')), b = Math.round(val('cgB')), m = Math.max(2, Math.round(val('cgM', 2))), y = (a - b) % m === 0;
    $('#cgOut').innerHTML = steps([`a − b = ${a - b}; ${a - b} ÷ ${m} = ${fmt((a - b) / m, 3)}`, `${a} mod ${m} = ${md(a, m)}, ${b} mod ${m} = ${md(b, m)}`, `<b>${y ? `Yes: ${a} ≡ ${b} (mod ${m}), both in class [${md(a, m)}]` : `No: ${a} ≢ ${b} (mod ${m})`}</b>`]); };
  ['#cgA', '#cgB', '#cgM'].forEach(s => $(s).oninput = cg); cg();
};

/* ----- mixtures ----- */
function crossSVG(c, d, m){ const ok = c < m && m < d, W = 300, H = 190;
  const t = (x, y, s, st = '') => `<text x="${x}" y="${y}" text-anchor="middle" style="font:600 14px var(--f-mono);fill:var(--ink);${st}">${s}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%" role="img" aria-label="alligation cross">
   ${t(55, 24, 'cheaper c')}${t(55, 46, c, 'font-size:18px')}${t(245, 24, 'dearer d')}${t(245, 46, d, 'font-size:18px')}
   <line x1="70" y1="56" x2="230" y2="150" style="stroke:var(--a2);stroke-width:2"/><line x1="230" y1="56" x2="70" y2="150" style="stroke:var(--a1);stroke-width:2"/>
   <rect x="110" y="78" width="80" height="34" rx="8" style="fill:var(--accent-soft);stroke:var(--accent)"/>${t(150, 101, 'm = ' + m)}
   ${t(55, 172, ok ? fmt(d - m, 3) : '?', 'fill:var(--a1)')}${t(245, 172, ok ? fmt(m - c, 3) : '?', 'fill:var(--a2)')}${t(55, 188, 'd − m', 'font-size:11px;fill:var(--muted)')}${t(245, 188, 'm − c', 'font-size:11px;fill:var(--muted)')}</svg>`; }
RD.mix = () => `
 <section class="panel"><h2>The alligation cross</h2>
  <p class="big-idea"><b>Rule of alligation:</b> cheaper : dearer = <b>(d − m) : (m − c)</b>, where m is the mean price. Cross the differences over: each ingredient's share is the OTHER one's distance from the mean. The same rule works for profit %, salaries, concentrations or speeds — any weighted average.</p>
  <div class="grid2"><div style="text-align:center" id="alSvg"></div><div><div class="ctrl"><label>c ${nIn('alC', 69)}</label><label>d ${nIn('alD', 100)}</label><label>mean m ${nIn('alM', 80)}</label><label>total qty ${nIn('alQ', 0, 80)}</label></div>
   <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-al="69,100,80,0">rice 69/100 → 80</button><button class="btn small" data-al="0,240,200,0">water + honey</button><button class="btn small" data-al="-5,10,7,250">rice −5%/10% → 7%</button><button class="btn small" data-al="18,28,24,100">wheat 18/28 → 24%</button><button class="btn small" data-al="5000,20000,5750,0">salaries</button></div><div id="alOut"></div></div></div></section>
 <section class="panel"><h2>Repeated replacement</h2>
  <p class="big-idea">From x units of pure liquid take out y and fill up with water, n times. Each time the fraction (1 − y/x) of the liquid stays, so <b>liquid left = x(1 − y/x)<sup>n</sup></b> — it shrinks like compound depreciation, not by a fixed amount.</p>
  <div class="ctrl"><label>x ${nIn('rpX', 40)}</label><label>y ${nIn('rpY', 4)}</label><label>n ${nIn('rpN', 3, 70, 'min="1" max="12"')}</label></div><div id="rpOut"></div>
  <p class="trap"><b>Traps:</b> "repeated 4 more times" means n = 5; "repeated thrice" in the book means 3 operations in all; 1 quintal = 100 kg; the cheaper item goes on the LEFT of the ratio.</p></section>`;
AD.mix = () => {
  const al = () => { const c = val('alC'), d = val('alD'), m = val('alM'), Q = val('alQ'), ok = c < m && m < d;
    $('#alSvg').innerHTML = crossSVG(c, d, m);
    if (!ok){ $('#alOut').innerHTML = '<p class="trap">The mean must lie strictly between c and d.</p>'; return; }
    const p = d - m, q = m - c, k = toFrac(p / q, 1000);
    $('#alOut').innerHTML = steps([`d − m = ${fmt(p, 3)}, m − c = ${fmt(q, 3)}`, `cheaper : dearer = ${fmt(p, 3)} : ${fmt(q, 3)}${k && (k.n !== p || k.d !== q) ? ` = ${k.n} : ${k.d}` : ''}`, `Check: (${c} × ${fmt(p, 3)} + ${d} × ${fmt(q, 3)}) / ${fmt(p + q, 3)} = ${fmt((c * p + d * q) / (p + q), 3)} = m ✓`].concat(Q > 0 ? [`Of ${Q}: cheaper ${fmt(Q * p / (p + q), 3)}, dearer ${fmt(Q * q / (p + q), 3)}`] : [`Ratio <b>${k ? `${k.n} : ${k.d}` : `${fmt(p, 3)} : ${fmt(q, 3)}`}</b>`])); };
  ['#alC', '#alD', '#alM', '#alQ'].forEach(s => $(s).oninput = al); $$('[data-al]').forEach(b => b.onclick = () => { const v = b.dataset.al.split(','); ['alC', 'alD', 'alM', 'alQ'].forEach((id, i) => $('#' + id).value = v[i]); al(); }); al();
  const rp = () => { const x = Math.max(0.01, val('rpX', 1)), y = Math.max(0, Math.min(x, val('rpY'))), n = Math.max(1, Math.min(12, Math.round(val('rpN', 1)))), f = 1 - y / x, rows = [];
    for (let k = 0; k <= n; k++){ const L = x * f ** k; rows.push([k, fmt(L, 4), fmt(x - L, 4), `<div style="display:flex;height:14px;width:160px;border:1px solid var(--line);border-radius:4px;overflow:hidden"><div style="width:${100 * L / x}%;background:var(--a1)"></div><div style="flex:1;background:color-mix(in srgb,var(--a2) 25%,var(--paper))"></div></div>`]); }
    $('#rpOut').innerHTML = table(['after n', 'liquid', 'water', 'liquid | water'], rows, {firstTxt:true}) + steps([`1 − y/x = ${fr(f)}`, `<b>x(1 − y/x)<sup>n</sup> = ${x} × (${fr(f)})<sup>${n}</sup> = ${fmt(x * f ** n, 4)}</b> (${fmt(100 * f ** n, 2)}% of the start)`]); };
  ['#rpX', '#rpY', '#rpN'].forEach(s => $(s).oninput = rp); rp();
};

/* ----- boats ----- */
RD.boat = () => `
 <section class="panel"><h2>Boats and streams</h2>
  <p class="big-idea"><b>Big idea:</b> the stream helps one way and hinders the other. Downstream speed = <b>x + y</b>, upstream = <b>x − y</b> (x = boat in still water, y = stream). Going back: boat = ½(down + up), stream = ½(down − up).</p>
  <div class="grid2"><div><div class="ctrl"><label>boat x ${nIn('btX', 7, 80, 'step="0.5"')} km/h</label><label>stream y ${nIn('btY', 5, 80, 'step="0.5"')} km/h</label><label>distance ${nIn('btD', 12, 80)} km</label></div>
   <input type="range" id="btR" min="0" max="15" step="0.5" value="5" style="width:100%" aria-label="stream speed"><div id="btOut"></div></div><div id="btSvg" style="text-align:center"></div></div></section>
 <section class="panel"><h2>From down and up speeds back to x and y</h2>
  <div class="ctrl"><label>downstream a ${nIn('btA', 16)}</label><label>upstream b ${nIn('btB', 10)}</label></div><div id="btRev"></div>
  <p class="trap"><b>Traps:</b> average speed for a round trip is NOT x; minutes must become hours (50 min = 5/6 h); if y ≥ x the boat cannot go upstream at all.</p></section>`;
AD.boat = () => {
  const run = () => { const x = val('btX'), y = val('btY'), d = val('btD'), dn = x + y, up = x - y; $('#btR').value = y;
    const arrow = (yy, len, col, lab) => `<line x1="20" y1="${yy}" x2="${20 + len}" y2="${yy}" style="stroke:${col};stroke-width:8;stroke-linecap:round"/><text x="${28 + len}" y="${yy + 5}" style="font:13px var(--f-mono);fill:var(--ink)">${lab}</text>`, s = 9;
    $('#btSvg').innerHTML = `<svg viewBox="0 0 320 150" width="320" height="150" style="max-width:100%" role="img" aria-label="speeds"><rect x="0" y="0" width="320" height="150" rx="10" style="fill:color-mix(in srgb,var(--a2) 10%,var(--paper))"/>${arrow(30, x * s, 'var(--ink)', `boat ${x}`)}${arrow(60, y * s, 'var(--a2)', `stream ${y}`)}${arrow(95, Math.max(dn, 0) * s, 'var(--pos)', `down ${dn}`)}${up > 0 ? arrow(128, up * s, 'var(--neg)', `up ${up}`) : `<text x="20" y="132" style="font:13px var(--f-mono);fill:var(--neg)">cannot go upstream</text>`}</svg>`;
    $('#btOut').innerHTML = steps([`Downstream = ${x} + ${y} = ${dn} km/h ⇒ ${d} km takes ${up > -1e9 ? frBoth(d / dn, 3) : ''} h`, up > 0 ? `Upstream = ${x} − ${y} = ${up} km/h ⇒ ${d} km takes ${frBoth(d / up, 3)} h` : `Upstream = ${x} − ${y} = ${up} ≤ 0: the boat is swept back`, up > 0 ? `<b>Round trip ${frBoth(d / dn + d / up, 3)} h</b>; average speed ${fmt(2 * d / (d / dn + d / up), 3)} km/h = (x² − y²)/x, less than x` : 'No round trip possible']); };
  $('#btX').oninput = run; $('#btY').oninput = run; $('#btD').oninput = run; $('#btR').oninput = () => { $('#btY').value = $('#btR').value; run(); }; run();
  const rev = () => { const a = val('btA'), b = val('btB'); $('#btRev').innerHTML = steps([`x + y = ${a}, x − y = ${b}`, `boat x = ½(${a} + ${b}) = ${fmt((a + b) / 2, 3)}`, `<b>stream y = ½(${a} − ${b}) = ${fmt((a - b) / 2, 3)} km/h</b>`]); };
  $('#btA').oninput = rev; $('#btB').oninput = rev; rev();
};

/* ----- pipes ----- */
RD.tank = () => `
 <section class="panel"><h2>Pipes and cisterns</h2>
  <p class="big-idea"><b>Big idea:</b> a pipe that fills in x hours does <b>1/x</b> of the tank per hour; an outlet that empties in y hours does <b>−1/y</b>. Add the rates; time = 1 ÷ (net rate). The LCM trick: call the tank LCM units so every rate is a whole number.</p>
  <div class="grid2"><div><div class="ctrl"><label>A fills in ${nIn('tkA', 4, 70)} h</label><label>B fills in ${nIn('tkB', 6, 70)} h</label><label>C empties in ${nIn('tkC', 8, 70)} h</label></div><p class="note">Type 0 to switch a pipe off.</p>
   <div class="actions"><span class="lbl">Book:</span><button class="btn small" data-tk="30,45,0">Ex 5 Q1</button><button class="btn small" data-tk="4,6,8">Ex 5 Q3</button><button class="btn small" data-tk="12,15,20">Ex 24</button><button class="btn small" data-tk="6,0,18">pipe + leak</button></div>
   <div id="tkOut"></div><label class="lbl">time t = <span id="tkTl"></span> h</label><input type="range" id="tkT" min="0" max="100" value="50" style="width:100%" aria-label="time"></div><div id="tkSvg" style="text-align:center"></div></div></section>
 <section class="panel"><h2>Leak problems</h2>
  <div class="ctrl"><label>fills alone in ${nIn('lkA', 6, 70)} h</label><label>with the leak in ${nIn('lkB', 9, 70)} h</label></div><div id="lkOut"></div>
  <p class="trap"><b>Traps:</b> add rates, never times; an outlet is subtracted; "12 minutes more" must be turned into hours; if the outlet is faster than the inlets the tank never fills.</p></section>`;
AD.tank = () => {
  let T0 = 0;
  const draw = () => { const ds = ['tkA', 'tkB', 'tkC'].map(id => Math.max(0, Math.round(val(id)))), w = [['A', ds[0], 1], ['B', ds[1], 1], ['C', ds[2], -1]].filter(p => p[1] > 0);
    if (!w.length){ $('#tkOut').innerHTML = '<p class="note">Open at least one pipe.</p>'; return; }
    const L = w.reduce((a, p) => lcm(a, p[1]), 1), rates = w.map(p => p[2] * L / p[1]), net = rates.reduce((a, b) => a + b, 0);
    T0 = net > 0 ? L / net : 0;
    $('#tkOut').innerHTML = steps([`Tank = LCM(${w.map(p => p[1]).join(', ')}) = ${L} units`, w.map((p, i) => `${p[0]}: ${rates[i] > 0 ? '+' : '−'}${Math.abs(rates[i])}`).join(' · ') + ' units per hour', `Net = ${net} units per hour`, net > 0 ? `<b>Full in ${L}/${net}${fr(T0) !== L + '/' + net ? ' = ' + fr(T0) : ''} h</b> ≈ ${fmt(T0, 3)} h${Number.isInteger(T0) ? '' : ` = ${Math.floor(T0)} h ${mixX((T0 % 1) * 60)} min`}` : '<b>Net rate ≤ 0: the tank never fills</b>']);
    tank(); };
  const tank = () => { const f = +$('#tkT').value / 100, t = T0 * f, lvl = T0 ? f : 0; $('#tkTl').textContent = fmt(t, 2);
    $('#tkSvg').innerHTML = `<svg viewBox="0 0 180 220" width="180" height="220" role="img" aria-label="tank ${Math.round(lvl * 100)}% full"><rect x="30" y="20" width="120" height="180" rx="6" style="fill:var(--paper);stroke:var(--ink);stroke-width:2"/><rect x="32" y="${22 + 176 * (1 - lvl)}" width="116" height="${176 * lvl}" style="fill:color-mix(in srgb,var(--a2) 45%,var(--paper))"/><text x="90" y="115" text-anchor="middle" style="font:700 20px var(--f-mono);fill:var(--ink)">${Math.round(lvl * 100)}%</text></svg>`; };
  ['#tkA', '#tkB', '#tkC'].forEach(s => $(s).oninput = draw); $('#tkT').oninput = tank;
  $$('[data-tk]').forEach(b => b.onclick = () => { const v = b.dataset.tk.split(','); ['tkA', 'tkB', 'tkC'].forEach((id, i) => $('#' + id).value = v[i]); draw(); }); draw();
  const lk = () => { const a = val('lkA'), b = val('lkB'); $('#lkOut').innerHTML = b > a && a > 0 ? steps([`Leak rate = 1/${a} − 1/${b} = ${fr((b - a) / (a * b))}`, `<b>Leak alone empties the full tank in ${a * b}/${b - a} = ${frBoth(a * b / (b - a), 3)} h</b>`]) : '<p class="trap">With a leak the time must be LONGER than without.</p>'; };
  $('#lkA').oninput = lk; $('#lkB').oninput = lk; lk();
};

/* ----- races ----- */
RD.race = () => `
 <section class="panel"><h2>Races and games</h2>
  <p class="big-idea"><b>Big idea:</b> compare runners <b>in the same time</b>. "A beats B by x m" — when A finishes L, B has run L − x. "by t s" — B needs t more seconds. "A gives B a start of x m" — B starts x m ahead. Chain ratios: A : B and B : C give A : C.</p>
  <div class="ctrl"><label>race ${nIn('rcL', 1000, 90)} m</label><label>A's time ${nIn('rcA', 180, 80)} s</label><label>B's time ${nIn('rcB', 200, 80)} s</label><label>C's time ${nIn('rcC', 222.22, 80, 'step="0.01"')} s</label></div>
  <div id="rcSvg"></div><div id="rcOut"></div></section>
 <section class="panel"><h2>Chain: A beats B, B beats C</h2>
  <div class="ctrl"><label>race ${nIn('chL', 1000, 90)} m</label><label>A beats B by ${nIn('chAB', 100)} m</label><label>B beats C by ${nIn('chBC', 100)} m</label></div><div id="chOut"></div>
  <p class="trap"><b>Traps:</b> A beats C by 190 m, not 200 m — B's 100 m lead over C is measured over a full race, but B has only run 900 m; "by 60 m or 12 s" gives B's speed, not A's.</p></section>`;
AD.race = () => {
  const run = () => { const L = Math.max(1, val('rcL', 1)), t = ['rcA', 'rcB', 'rcC'].map(id => Math.max(0.1, val(id, 1))), tA = Math.min(...t), pos = t.map(x => L * tA / x);
    $('#rcSvg').innerHTML = `<svg viewBox="0 0 340 110" width="100%" height="110" role="img" aria-label="positions when the winner finishes"><line x1="20" y1="100" x2="320" y2="100" style="stroke:var(--line)"/><line x1="320" y1="10" x2="320" y2="100" style="stroke:var(--ink);stroke-dasharray:4 3"/>${['A', 'B', 'C'].map((n, i) => `<line x1="20" y1="${25 + i * 28}" x2="320" y2="${25 + i * 28}" style="stroke:var(--line)"/><circle cx="${20 + 300 * pos[i] / L}" cy="${25 + i * 28}" r="9" style="fill:var(--a${i + 1})"/><text x="${20 + 300 * pos[i] / L}" y="${29 + i * 28}" text-anchor="middle" style="font:700 11px var(--f-mono);fill:#fff">${n}</text>`).join('')}</svg>`;
    $('#rcOut').innerHTML = steps([`Speeds: ${['A', 'B', 'C'].map((n, i) => `${n} ${fmt(L / t[i], 3)} m/s`).join(', ')}`, `When the winner finishes (${fmt(tA, 2)} s): ${['A', 'B', 'C'].map((n, i) => `${n} at ${fmt(pos[i], 2)} m`).join(', ')}`, `A beats B by ${fmt(pos[0] - pos[1], 2)} m or ${fmt(t[1] - t[0], 2)} s; B beats C by ${fmt(L - L * t[1] / t[2], 2)} m (in B's own race)`, `<b>A beats C by ${fmt(pos[0] - pos[2], 2)} m or ${fmt(t[2] - t[0], 2)} s</b>`]); };
  ['#rcL', '#rcA', '#rcB', '#rcC'].forEach(s => $(s).oninput = run); run();
  const ch = () => { const L = val('chL', 1), ab = val('chAB'), bc = val('chBC'), b = L - ab, c = b * (L - bc) / L;
    $('#chOut').innerHTML = steps([`A : B = ${L} : ${b}; B : C = ${L} : ${L - bc}`, `When A runs ${L}, B runs ${b}, and C runs ${b} × ${L - bc}/${L} = ${fmt(c, 3)}`, `<b>A beats C by ${fmt(L - c, 3)} m</b> (not ${ab + bc})`]); };
  ['#chL', '#chAB', '#chBC'].forEach(s => $(s).oninput = ch); ch();
};

/* ----- inequalities ----- */
function numLine(k, op){ const W = 340, lo = k - 10, X = v => 20 + (v - lo) / 20 * (W - 40), right = op === '>' || op === '≥', closed = op === '≤' || op === '≥';
  let g = `<line x1="10" y1="40" x2="${W - 10}" y2="40" style="stroke:var(--ink)"/>`;
  for (let v = Math.ceil(lo); v <= lo + 20; v += 2) g += `<line x1="${X(v)}" y1="35" x2="${X(v)}" y2="45" style="stroke:var(--muted)"/><text x="${X(v)}" y="62" text-anchor="middle" style="font:11px var(--f-mono);fill:var(--muted)">${v}</text>`;
  g += `<line x1="${X(k)}" y1="40" x2="${right ? W - 12 : 12}" y2="40" style="stroke:var(--accent);stroke-width:5"/><circle cx="${X(k)}" cy="40" r="7" style="fill:${closed ? 'var(--accent)' : 'var(--paper)'};stroke:var(--accent);stroke-width:3"/>`;
  return `<svg viewBox="0 0 ${W} 72" width="100%" height="72" role="img" aria-label="solution on a number line">${g}</svg>`; }
RD.ineq = () => `
 <section class="panel"><h2>Which operations turn the sign?</h2>
  <p class="big-idea"><b>Rule:</b> adding or subtracting any number, and multiplying or dividing by a <b>positive</b> number, keep the sign. Multiplying or dividing by a <b>negative</b> number <b>turns it round</b>. Taking reciprocals of two positives also turns it round.</p>
  <div class="ctrl"><label>a ${nIn('rlA', 5)}</label><label>b ${nIn('rlB', 7)}</label><label>operation <select id="rlO"><option>+</option><option>−</option><option>×</option><option>÷</option></select></label><label>c ${nIn('rlC', -2)}</label></div><div id="rlOut"></div></section>
 <section class="panel"><h2>Solve a linear inequality</h2>
  <div class="ctrl"><label>${nIn('lnA', -2, 60)} x +</label><label>${nIn('lnB', -6, 60)}</label><label><select id="lnO"><option>&lt;</option><option>≤</option><option>&gt;</option><option>≥</option></select></label><label>${nIn('lnC', 10, 60)}</label></div><div id="lnOut"></div></section>
 <section class="panel"><h2>AM ≥ GM</h2>
  <p class="note">For positive a, b: A − G = ((a + b) − 2√(ab))/2 = (√a − √b)²/2 ≥ 0, equal only when a = b.</p>
  <div class="ctrl"><label>a ${nIn('agA', 16)}</label><label>b ${nIn('agB', 4)}</label></div><input type="range" id="agR" min="1" max="64" value="4" style="width:100%" aria-label="b"><div id="agOut"></div>
  <p class="trap"><b>Traps:</b> −2z &lt; 16 gives z > −8 (turn the sign); a "double" inequality needs both parts solved; for integer answers list the integers; the triangle rule needs strictly greater (4 + 11 = 15 fails).</p></section>`;
AD.ineq = () => {
  const rl = () => { const a = val('rlA'), b = val('rlB'), c = val('rlC'), o = $('#rlO').value, f = x => o === '+' ? x + c : o === '−' ? x - c : o === '×' ? x * c : x / c;
    if (o === '÷' && c === 0){ $('#rlOut').innerHTML = '<p class="trap">Cannot divide by 0.</p>'; return; }
    const s0 = a < b ? '<' : a > b ? '>' : '=', A = f(a), B = f(b), s1 = A < B ? '<' : A > B ? '>' : '=', flip = s0 !== s1 && s0 !== '=';
    $('#rlOut').innerHTML = steps([`Start: ${a} ${s0 === '<' ? '&lt;' : s0} ${b}`, `${o} ${c}: ${fmt(A, 3)} ${s1 === '<' ? '&lt;' : s1} ${fmt(B, 3)}`, `<b>${flip ? 'The sign TURNED' : 'The sign stayed'}</b> — ${(o === '×' || o === '÷') && c < 0 ? 'you multiplied/divided by a negative number' : (o === '×' || o === '÷') && c === 0 ? 'multiplying by 0 makes both sides equal' : 'adding, subtracting or a positive factor keeps it'}`]); };
  ['#rlA', '#rlB', '#rlC', '#rlO'].forEach(s => $(s).oninput = rl); rl();
  const ln = () => { const a = val('lnA'), b = val('lnB'), c = val('lnC'), op = $('#lnO').value;
    if (!a){ $('#lnOut').innerHTML = '<p class="trap">The x term must not be 0.</p>'; return; }
    const k = (c - b) / a, op2 = a < 0 ? {'<':'>', '≤':'≥', '>':'<', '≥':'≤'}[op] : op, e = s => s.replace('<', '&lt;');
    $('#lnOut').innerHTML = steps([`${a}x ${e(op)} ${c} − (${b}) = ${c - b}`, `Divide by ${a}${a < 0 ? ' — negative: turn the sign' : ''}`, `<b>x ${e(op2)} ${fr(k)}</b>`]) + numLine(k, op2); };
  ['#lnA', '#lnB', '#lnC', '#lnO'].forEach(s => $(s).oninput = ln); ln();
  const ag = () => { const a = Math.max(0, val('agA')), b = Math.max(0, val('agB')), A = (a + b) / 2, G = Math.sqrt(a * b), mx = Math.max(A, 1); $('#agR').value = b;
    const bar = (v, col, lab) => `<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:44px;font:600 13px var(--f-mono)">${lab}</span><div style="height:16px;width:${70 * v / mx}%;background:${col};border-radius:4px"></div><span style="font:13px var(--f-mono)">${fmt(v, 3)}</span></div>`;
    $('#agOut').innerHTML = bar(A, 'var(--a1)', 'AM') + bar(G, 'var(--a2)', 'GM') + steps([`AM = (${a} + ${b})/2 = ${fmt(A, 3)}; GM = √${fmt(a * b, 3)} = ${fmt(G, 3)}`, `<b>AM − GM = (√${a} − √${b})²/2 = ${fmt(A - G, 4)} ${A - G < 1e-9 ? '= 0 (a = b)' : '> 0'}</b>`]); };
  $('#agA').oninput = ag; $('#agB').oninput = ag; $('#agR').oninput = () => { $('#agB').value = $('#agR').value; ag(); }; ag();
};

/* ----- book extras ----- */
RD.extra = () => `
 <section class="panel"><h2>Simple arithmetic functions ${NOT}</h2>
  <p class="note">φ(n) counts 1 … n coprime to n; τ(n) counts divisors; σ(n) adds them; μ(n) = 0 if a square divides n, else (−1)<sup>k</sup> with k = the number of prime factors. φ, τ, σ and μ are multiplicative: f(ab) = f(a)f(b) when gcd(a, b) = 1.</p>
  <div class="ctrl"><label>n ${nIn('fnN', 24, 90, 'min="1" max="2000"')}</label></div><div id="fnOut"></div></section>
 <section class="panel"><h2>Partnership ${NOT}</h2>
  <p class="note">Profit is shared in the ratio <b>capital × time</b>. Changed capital: add up capital × months for each piece.</p>
  <div class="ctrl">${['A', 'B', 'C'].map((n, i) => `<label>${n} ₹ ${nIn('ptC' + i, [36000, 42000, 48000][i], 100)} for ${nIn('ptT' + i, 12, 60)} months</label>`).join('')}<label>profit ₹ ${nIn('ptP', 21000, 100)}</label></div><div id="ptOut"></div></section>
 <section class="panel"><h2>CPU scheduling: FCFS and SJF ${NOT}</h2>
  <p class="note">Non-pre-emptive: a job runs to the end once started. TAT = CT − AT; WT = TAT − BT. SJF picks the shortest waiting burst (ties by arrival) and gives the least average waiting time, but long jobs can starve.</p>
  <div class="ctrl">${[0, 1, 2, 3].map(i => `<label>P${i + 1} AT ${nIn('scA' + i, [0, 1, 5, 6][i], 55)} BT ${nIn('scB' + i, [2, 2, 3, 4][i], 55)}</label>`).join('')}<label>rule <select id="scR"><option>FCFS</option><option>SJF</option></select></label></div><div id="scOut"></div></section>`;
AD.extra = () => {
  const fn = () => { const n = Math.max(1, Math.min(2000, Math.round(val('fnN', 1)))), D = divisors(n);
    $('#fnOut').innerHTML = table(['n', 'prime factors', 'divisors', 'φ(n)', 'τ(n)', 'σ(n)', 'μ(n)'], [[n, fStr(n), D.length > 24 ? D.slice(0, 24).join(', ') + ' …' : D.join(', '), phi(n), tau(n), sigma(n), mu(n)]], {firstTxt:true}) + (n <= 60 ? `<p class="note">Coprime to ${n}: ${Array.from({length:n}, (_, i) => i + 1).filter(i => gcd(i, n) === 1).join(', ')}</p>` : ''); };
  $('#fnN').oninput = fn; fn();
  const pt = () => { const w = [0, 1, 2].map(i => val('ptC' + i) * val('ptT' + i)), S = w.reduce((a, b) => a + b, 0), P = val('ptP');
    $('#ptOut').innerHTML = S > 0 ? table(['Partner', 'capital × months', 'share'], ['A', 'B', 'C'].map((n, i) => [n, w[i].toLocaleString('en-IN'), rs(P * w[i] / S)]), {firstTxt:true}) : ''; };
  [0, 1, 2].forEach(i => { $('#ptC' + i).oninput = pt; $('#ptT' + i).oninput = pt; }); $('#ptP').oninput = pt; pt();
  const sc = () => { const P = [0, 1, 2, 3].map(i => ({n:'P' + (i + 1), at:Math.max(0, Math.round(val('scA' + i))), bt:Math.max(1, Math.round(val('scB' + i, 1)))})), r = schedule(P, $('#scR').value);
    $('#scOut').innerHTML = ganttHTML(r.gantt) + table(['Process', 'AT', 'BT', 'CT', 'TAT', 'WT'], r.rows.map(x => [x.n, x.at, x.bt, x.ct, x.tat, x.wt]), {firstTxt:true}) + `<p class="tip">All done at <b>${r.end}</b>; average WT <b>${fmt(r.awt, 3)}</b>; average TAT <b>${fmt(r.atat, 3)}</b>.</p>`; };
  [0, 1, 2, 3].forEach(i => { $('#scA' + i).oninput = sc; $('#scB' + i).oninput = sc; }); $('#scR').oninput = sc; sc();
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which method? Recognise the question type</h2>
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
  <p class="lede">${EX.length} questions: every worked example and every exercise question of the book's Unit 1. Topics marked "(extra)" are in the book but not in the 2026-27 exam.</p>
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
    ['a mod m', 'a = mq + r, 0 ≤ r &lt; m · negative a: go down to the multiple below · a mod m = a if 0 ≤ a &lt; m'],
    ['Properties', '(a + km) mod m = a mod m · (A ± B) mod C = (A mod C ± B mod C) mod C · (A × B) mod C = (A mod C × B mod C) mod C'],
    ['+<sub>m</sub> −<sub>m</sub> ×<sub>m</sub>', 'a +<sub>m</sub> b = (a + b) mod m, a −<sub>m</sub> b = (a − b) mod m, a ×<sub>m</sub> b = (ab) mod m'],
    ['Powers', 'reduce the base; find the cycle (power that gives 1); k mod cycle'],
    ['Congruence', 'a ≡ b (mod m) ⇔ m | (a − b) ⇔ same remainder · a ≡ b ⇒ a<sup>k</sup> ≡ b<sup>k</sup> · reflexive, symmetric, transitive'],
    ['Classes', '[r] = {…, r − m, r, r + m, r + 2m, …} · exactly m classes [0] … [m − 1]'],
    ['Alligation', 'cheaper : dearer = (d − m) : (m − c) · mean price = Σ(price × qty)/Σ qty · water costs 0'],
    ['Replacement', 'liquid left = x(1 − y/x)<sup>n</sup> · water = x − that'],
    ['Boats', 'down = x + y · up = x − y · x = ½(a + b) · y = ½(a − b) · round-trip average = (x² − y²)/x'],
    ['Pipes', 'rate = 1/time · outlet negative · together 1/T = Σ ± 1/tᵢ · two pipes ab/(a + b) · leak ab/(b − a)'],
    ['Races', 'beat by x m: B runs L − x while A runs L · by t s: B runs x m in t s · chain A:B × B:C · start x m: B runs L − x'],
    ['Inequalities', '+, −, × or ÷ by positive keep the sign · × or ÷ by negative turns it · a > b > 0 ⇒ 1/a &lt; 1/b · AM ≥ GM · triangle: sum of two sides > third'],
    ['Extras (not examined)', 'φ(n) = nΠ(1 − 1/p) · τ = Π(k + 1) · σ = sum of divisors · μ · profit ∝ capital × time · TAT = CT − AT, WT = TAT − BT']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Negative remainders (−31 mod 7 is 4); forgetting to reduce at the end of a product or power.</li><li>Listing only some members of a class or set: read "≤" and "&lt;" carefully.</li><li>Alligation ratio written the wrong way round; using simple subtraction for repeated replacement.</li>
  <li>Adding times instead of rates; minutes not changed to hours; outlet added instead of subtracted.</li><li>Race chains done by adding the leads (A beats C by 190, not 200).</li><li>Not turning the inequality sign when multiplying or dividing by a negative number.</li>
  <li>Book slips: the subtraction-modulo box says a −<sub>m</sub> b = a − b when a − b &lt; m, which fails for negative a − b (its own Ex 7(iv) uses (a − b) mod m); Ex 1 Q3 key gives only 30 (23 also fits); Ex 1 Q6 key leaves out 2; Ex 2 Q4 relation does not hold for 24 (16 ≠ 60) and has no key; Ex 3 Q5 key prints 400 kg and 600 kg (1 quintal = 100 kg ⇒ 40 kg and 60 kg); Ex 3 Q8 key rounds 29.52 L to 29.5 L; Ex 5 Q3 is 3 h 25 5/7 min (key "3 hrs 25 minutes"); Ex 7 Q5 salary is ₹3750 (key ₹2500); Ex 9 Q7 option (c) should read 2.45 &lt; 2.75.</li></ul></section>`;

LAB.examples = EX;
