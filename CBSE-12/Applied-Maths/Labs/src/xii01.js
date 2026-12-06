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

/* ==================== XII01 UPGRADE (2026-12-06): on every concept tab an animation you can play or scrub, a dropdown of
   worked examples (book · commerce · exam · new) that loads into the animation, and "Commerce in action" cards.
   Items are built by the SAME templates as the Worked examples tab (T.*), so every number is computed once. ==================== */
const useg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ulerp = (a, b, s) => a + (b - a) * s;
const uStrip = s => String(s).replace(/<[a-zA-Z\/][^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const uShort = (s, n = 58) => { s = uStrip(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const uSet = (id, v) => { const e = document.getElementById(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input')); };
const uTxt = (x, y, s, st = '', anc = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anc}" style="font:600 12px var(--f-mono);fill:var(--ink);${st}">${s}</text>`;
const uSvg = (w, h, g, aria) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${aria}" style="display:block;margin:0 auto;max-width:min(100%, ${Math.round(w * 1.3)}px);height:auto">${g}</svg>`;
const uLines = arr => `<ol class="steps">${arr.filter(Boolean).map(s => `<li>${s}</li>`).join('')}</ol>`;
// one dropdown item from a template example {q, tpl, p} (+ id/src for book items, t/biz for new ones)
function uIt(e, tag){ const b = buildEx(Object.assign({}, e));
  return {t:e.t || `${e.src} · ${uShort(e.q, 44)}`, tag, q:e.q, steps:b.steps, ans:b.ans, ansText:b.ansText, tpl:(e.tpl || {}).name, p:e.p, id:e.id, biz:e.biz}; }

/* ---------- scene 1: the remainder clock (walk a steps, or hop through a list of values) ---------- */
function uWheel(m, pos, hot, lab){
  const c = 130, R = 100, P = (k, r = R) => [c + r * Math.sin(2 * Math.PI * k / m), c - r * Math.cos(2 * Math.PI * k / m)], big = m > 30;
  const rr = m <= 12 ? 13 : m <= 24 ? 10 : 8, fs = m <= 12 ? 12 : m <= 24 ? 10 : 9;
  let g = `<circle cx="${c}" cy="${c}" r="${R}" style="fill:none;stroke:var(--line);stroke-width:2"/>`;
  for (let k = 0; k < m; k++){ const [x, y] = P(k), on = hot.includes(k);
    if (big){ const [x2, y2] = P(k, R - 7); g += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" style="stroke:${on ? 'var(--accent)' : 'var(--muted)'};stroke-width:${on ? 3 : 1}"/>`;
      if (k % 10 === 0){ const [lx, ly] = P(k, R - 20); g += uTxt(lx, ly + 4, k, 'font-size:10px;fill:var(--muted)'); } }
    else g += `<circle cx="${x}" cy="${y}" r="${rr}" style="fill:${on ? 'var(--accent-soft)' : 'var(--paper)'};stroke:${on ? 'var(--accent)' : 'var(--muted)'}"/>${uTxt(x, y + fs / 2 - 1, k, `font-size:${fs}px`)}`; }
  const [mx, my] = P(pos); g += `<circle cx="${mx}" cy="${my}" r="${big ? 8 : rr + 4}" style="fill:none;stroke:var(--a1);stroke-width:3.5"/>`;
  g += uTxt(c, c - 4, lab[0], 'font-size:13px') + uTxt(c, c + 14, lab[1] || '', 'font-size:11px;fill:var(--muted)');
  return uSvg(260, 260, g, `modulo ${m} clock`);
}
function uModScene(sc, t, k){
  const m = sc.m; let svg, side, res;
  if (sc.kind === 'walk'){
    const n = Math.abs(sc.a), dir = sc.a < 0 ? -1 : 1, st = sc.start || 0, done = Math.floor(n * t + 1e-9), turns = Math.floor(done / m), r = md(st + sc.a, m), fin = t >= 1;
    const pos = st + dir * n * t, q = Math.floor((st + sc.a) / m);
    svg = uWheel(m, ((pos % m) + m) % m, fin ? [r] : [], [`${done} step${done === 1 ? '' : 's'}`, `${turns} full turn${turns === 1 ? '' : 's'}`]);
    side = uLines([sc.lab || `Walk a = ${sc.a} steps round a clock with m = ${m} marks${sc.a < 0 ? ' (negative: walk backwards)' : ''}`, sc.clock ? `Start at ${ftime(st)} (mark ${st}); every step is one hour` : 'Start at 0',
      `Steps walked: ${done} of ${n} · full turns so far: ${turns} (${turns} × ${m} = ${turns * m})`,
      fin ? (sc.clock ? `Lands on mark <b>${r}</b> ⇒ ${n} = 24 × ${Math.floor(n / 24)} + ${n % 24}, so the time is <b>${ftime(r)}</b>` : `Lands on <b>${r}</b>: ${st + sc.a} = ${m} × (${q}) + ${r}, so ${st + sc.a} mod ${m} = <b>${r}</b>`) : 'Only where you STOP matters — the full turns are thrown away.']);
    res = {r};
  } else {
    const L = sc.list, n = L.length, i = Math.max(0, Math.min(n - 1, Math.floor(t * n - 1e-9))), s = useg(t * n - i, 0, 0.7), prev = i ? md(L[i - 1][1], m) : 0, cur = md(L[Math.max(0, i)][1], m);
    let a = prev, b = cur; if (b < a) b += m; const pos = t <= 0 ? 0 : ulerp(a, b, s) % m, shown = L.slice(0, t <= 0 ? 0 : (s >= 1 ? i + 1 : i));
    svg = uWheel(m, pos, shown.map(x => md(x[1], m)), [sc.center || `mod ${m}`, `${shown.length} / ${n}`]);
    side = `<div class="atw"><table class="atab"><tr><th>${sc.head || 'value'}</th><th>value</th><th>mod ${m}</th></tr>${shown.map(([l, v]) => `<tr><td>${l}</td><td>${v}</td><td><b>${md(v, m)}</b></td></tr>`).join('')}</table></div>${t >= 1 && sc.end ? `<p class="tip">${sc.end}</p>` : ''}`;
    res = {last:md(L[n - 1][1], m)};
  }
  $('#sv-' + k).innerHTML = svg; $('#sp-' + k).innerHTML = side; $('#sc-' + k).dataset.res = JSON.stringify(res);
}
function uModSc(it){ const p = it.p;
  switch (it.tpl){
    case 'mod': return {kind:'walk', m:p.m, a:p.a, key:'r'};
    case 'modOp': { const raw = p.op === '+' ? p.a + p.b : p.op === '−' ? p.a - p.b : p.a * p.b; return {kind:'walk', m:p.m, a:raw, key:'r', lab:`First work out a ${p.op} b = ${p.a} ${p.op} ${p.b} = ${raw}; then walk ${raw} steps on the mod ${p.m} clock`}; }
    case 'modProd': { let acc = 1; return {kind:'hops', m:p.m, head:'multiply by', center:'running product', key:'last', list:p.xs.map((x, i) => { acc = acc * md(x, p.m) % p.m; return [i ? `× ${x} (≡ ${md(x, p.m)})` : `${x}`, acc]; }), end:'Each hop multiplies by the next REMAINDER and reduces at once — the numbers never get big.'}; }
    case 'modPow': { const r = md(p.a, p.m), L = []; let x = 1; for (let i = 1; i <= 12; i++){ x = x * r % p.m; L.push([`${r}<sup>${i}</sup>`, x]); if (x === 1 || x === 0 || i >= p.k) break; }
      return {kind:'hops', m:p.m, head:'power', center:`powers of ${r}`, key:'last', list:L.concat([[`${p.a}<sup>${p.k}</sup>`, powMod(p.a, p.k, p.m)]]), end:`The powers of ${r} repeat in a cycle of ${L.length}; ${p.k} mod ${L.length} = ${p.k % L.length} picks the answer.`}; }
    case 'hours': return {kind:'walk', m:24, a:p.n, start:p.h0, clock:true};
    case 'cls': { const xs = []; for (let x = p.lo; x <= p.hi; x++) if (md(x, p.m) === md(p.r, p.m) && (!p.strict || (x > p.lo && x < p.hi))) xs.push(x);
      return {kind:'hops', m:p.m, head:'member', center:`class [${md(p.r, p.m)}]`, list:xs.map(x => [x, x]), end:`Every member lands on the SAME mark ${md(p.r, p.m)}: that is what one equivalence class means.`}; }
    case 'congr': return {kind:'hops', m:p.m, head:'number', center:'same mark?', list:[['a', p.a], ['b', p.b]], end:md(p.a, p.m) === md(p.b, p.m) ? `Both land on ${md(p.a, p.m)}: ${p.a} ≡ ${p.b} (mod ${p.m}).` : `Different marks (${md(p.a, p.m)} and ${md(p.b, p.m)}): not congruent.`};
  } return null; }
function uModSet(it){ const p = it.p;
  if (it.tpl === 'mod'){ uSet('mdA', p.a); uSet('mdM', p.m); }
  if (it.tpl === 'modOp'){ uSet('opA', p.a); uSet('opB', p.b); uSet('opC', p.m); uSet('opO', p.op); }
  if (it.tpl === 'modPow'){ uSet('pwA', p.a); uSet('pwK', p.k); uSet('pwM', p.m); }
  if (it.tpl === 'congr'){ uSet('cgA', p.a); uSet('cgB', p.b); uSet('cgM', p.m); }
  if (it.tpl === 'cls' && p.m <= 12){ uSet('clM', p.m); uSet('clN', Math.min(150, p.hi)); } }

/* ---------- scene 2: mixtures (alligation number line + jars; repeated replacement tank) ---------- */
function uJar(x, y, w, h, f, col, lab, sub){ const hh = Math.max(0, Math.min(1, f)) * (h - 4);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.5"/><rect x="${x + 2}" y="${y + h - 2 - hh}" width="${w - 4}" height="${hh}" rx="4" style="fill:${col}"/>${uTxt(x + w / 2, y + h + 15, lab, 'font-size:11px')}${sub ? uTxt(x + w / 2, y + h + 29, sub, 'font-size:11px;fill:var(--muted)') : ''}`; }
function uMixScene(sc, t, k){ let svg, side, res;
  if (sc.kind === 'allig'){
    const c = sc.c, d = sc.d, m = sc.m != null ? sc.m : (c * sc.r1 + d * sc.r2) / (sc.r1 + sc.r2), p = d - m, q = m - c, u = sc.unit || '₹', W = 360;
    const X = v => 40 + (v - c) / (d - c) * (W - 80), s1 = useg(t, 0, 0.25), s2 = useg(t, 0.25, 0.6), s3 = useg(t, 0.6, 1);
    const nm = sc.names || ['cheaper', 'dearer'];
    let g = `<line x1="30" y1="40" x2="${W - 30}" y2="40" style="stroke:var(--ink)"/>`;
    g += `<circle cx="${X(c)}" cy="40" r="6" style="fill:var(--a2);opacity:${s1}"/>${uTxt(X(c), 26, `c = ${fmt(c, 2)}`, `opacity:${s1}`)}<circle cx="${X(d)}" cy="40" r="6" style="fill:var(--a1);opacity:${s1}"/>${uTxt(X(d), 26, `d = ${fmt(d, 2)}`, `opacity:${s1}`)}`;
    const mx = ulerp(X(c), X(m), s1); g += `<line x1="${mx}" y1="32" x2="${mx}" y2="62" style="stroke:var(--accent);stroke-width:2.5"/>${uTxt(mx, 76, `m = ${fmt(m, 2)}`, 'fill:var(--accent)')}`;
    if (s2 > 0){ g += `<line x1="${X(m)}" y1="48" x2="${ulerp(X(m), X(d), s2)}" y2="48" style="stroke:var(--a1);stroke-width:5;opacity:.7"/><line x1="${X(m)}" y1="52" x2="${ulerp(X(m), X(c), s2)}" y2="52" style="stroke:var(--a2);stroke-width:5;opacity:.7"/>`;
      if (s2 >= 1) g += uTxt((X(m) + X(d)) / 2, 96, `d − m = ${fmt(p, 2)}`, 'fill:var(--a1);font-size:11px') + uTxt((X(m) + X(c)) / 2, 96, `m − c = ${fmt(q, 2)}`, 'fill:var(--a2);font-size:11px');
      g += `<path d="M${(X(m) + X(d)) / 2},104 Q${W / 2},${ulerp(104, 130, s2)} 70,${ulerp(104, 138, s2)}" style="fill:none;stroke:var(--a1);stroke-dasharray:4 3;opacity:${s2}"/><path d="M${(X(m) + X(c)) / 2},104 Q${W / 2},${ulerp(104, 130, s2)} ${W - 70},${ulerp(104, 138, s2)}" style="fill:none;stroke:var(--a2);stroke-dasharray:4 3;opacity:${s2}"/>`; }
    const mxF = Math.max(p, q); g += uJar(40, 140, 60, 70, s3 * p / mxF, 'color-mix(in srgb,var(--a2) 55%,var(--paper))', nm[0], s3 >= 1 ? `${fmt(p, 2)} parts` : '') + uJar(W - 100, 140, 60, 70, s3 * q / mxF, 'color-mix(in srgb,var(--a1) 55%,var(--paper))', nm[1], s3 >= 1 ? `${fmt(q, 2)} parts` : '');
    g += uJar(W / 2 - 35, 130, 70, 80, s3 * 0.85, 'color-mix(in srgb,var(--accent) 45%,var(--paper))', 'mixture', s3 >= 1 ? `at ${u === '%' ? fmt(m, 2) + '%' : u + fmt(m, 2)}` : '');
    svg = uSvg(W, 245, g, 'alligation: the differences cross over');
    const tot = sc.tot, qa = tot ? tot * p / (p + q) : sc.qd != null ? sc.qd * p / q : null, qb = tot ? tot * q / (p + q) : sc.qc != null ? sc.qc * q / p : null, fr2 = toFrac(p / q, 1000);
    side = uLines([`${nm[0]} c = ${u === '%' ? fmt(c, 2) + '%' : u + fmt(c, 2)}, ${nm[1]} d = ${u === '%' ? fmt(d, 2) + '%' : u + fmt(d, 2)}`, sc.m != null ? `mean m = ${fmt(m, 2)}` : `mixed ${sc.r1} : ${sc.r2} ⇒ m = (${c} × ${sc.r1} + ${d} × ${sc.r2}) ÷ ${sc.r1 + sc.r2} = <b>${fmt(m, 2)}</b>`,
      s2 > 0 ? `Distances from the mean: d − m = ${fmt(p, 3)}, m − c = ${fmt(q, 3)}` : '', s3 > 0 ? `They CROSS: ${nm[0]} : ${nm[1]} = (d − m) : (m − c) = <b>${fr2 ? `${fr2.n} : ${fr2.d}` : fmt(p / q, 3) + ' : 1'}</b>` : '',
      s3 >= 1 && qa != null ? `Quantities: ${nm[0]} <b>${fmt(qa, 3)}</b>, ${nm[1]} <b>${fmt(qb, 3)}</b>${sc.qu ? ' ' + sc.qu : ''}` : '']);
    res = {ratio:p / q, mean:m, qa, qb};
  } else {
    const {x, y, n} = sc, f = 1 - y / x, i = Math.max(0, Math.min(n - 1, Math.floor(t * n - 1e-9))), s = t <= 0 ? 0 : t * n - i, L0 = x * f ** i;
    const out = useg(s, 0, 0.45), back = useg(s, 0.55, 1), tot = t <= 0 ? x : x - y * out + y * back, liq = t <= 0 ? x : L0 * (1 - (y / x) * out), H = 170;
    let g = `<rect x="40" y="30" width="120" height="${H}" rx="8" style="fill:var(--paper);stroke:var(--ink);stroke-width:2"/>`;
    const hl = H * liq / x, ht = H * tot / x; g += `<rect x="42" y="${30 + H - ht}" width="116" height="${ht - hl}" style="fill:color-mix(in srgb,var(--a2) 30%,var(--paper))"/><rect x="42" y="${30 + H - hl}" width="116" height="${hl}" style="fill:color-mix(in srgb,var(--a1) 55%,var(--paper))"/>`;
    g += uTxt(100, 30 + H - hl / 2 + 4, `${fmt(liq, 2)}`, 'font-size:13px') + uTxt(100, 222, `${sc.what || 'liquid'} (orange) · water (green)`, 'font-size:10px;fill:var(--muted)');
    if (out > 0 && out < 1) g += `<path d="M160,${40} q30,-10 40,10" style="fill:none;stroke:var(--a1);stroke-width:3"/>${uTxt(225, 56, `− ${y}`, 'fill:var(--a1)')}`;
    if (back > 0 && back < 1) g += `<path d="M230,20 q-50,0 -80,25" style="fill:none;stroke:var(--a2);stroke-width:3"/>${uTxt(240, 18, `+ ${y} water`, 'fill:var(--a2)', 'start')}`;
    const rows = []; for (let r = 1; r <= n; r++) if (t >= 1 || (r <= i && t > 0)) rows.push([r, fmt(x * f ** r, 4)]);
    g += uTxt(260, 120, `round ${Math.max(1, i + 1)} of ${n}`, 'font-size:13px');
    svg = uSvg(330, 230, g, 'repeated replacement tank');
    side = `<div class="atw"><table class="atab"><tr><th>after round</th><th>${sc.what || 'liquid'} left</th></tr><tr><td>0</td><td>${fmt(x, 4)}</td></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div><p class="note">Each round keeps the fraction 1 − y/x = ${fr(f)} of the ${sc.what || 'liquid'}.${t >= 1 ? ` Left: ${x} × (${fr(f)})<sup>${n}</sup> = <b>${fmt(x * f ** n, 4)}</b>` : ''}</p>`;
    res = {left:x * f ** n};
  }
  $('#sv-' + k).innerHTML = svg; $('#sp-' + k).innerHTML = side; $('#sc-' + k).dataset.res = JSON.stringify(res);
}
const USC = {  // scene data for book questions solved by hand (custom steps); every key is checked against the answer by the test
  x4:{kind:'allig', c:5000, d:20000, m:5750, qd:4, key:'qa', names:['labourers', 'supervisors'], qu:'people'},
  x8:{kind:'allig', c:40, d:100, m:50, qc:600, key:'qb', unit:'%', names:['syrup (40%)', 'jaggery (100%)'], qu:'g'},
  b1:{x:4, y:1, d:20, key:'y'}, b2:{x:5, y:2.5, d:15, key:'y'}, b3:{x:13, y:3, d:16, key:'x'}, b4:{x:14, y:10, d:24, key:'up'}, b5:{x:4, y:1, d:8, key:'T', want:64 / 15}, b7:{x:10, y:2, d:24}, b9:{x:36, y:5, d:41 * 31 / 6, key:'tUp', lab:'Only the ratio 36 : 5 is given, so take 36 km/h and 5 km/h (any multiple gives the same times)'},
  p1:{pipes:[{n:'A', d:8, s:1}, {n:'B', d:12, s:1}, {n:'Leak', d:120, s:-1}], key:'T', want:5}, p2:{pipes:[{n:'A', d:12, s:1}, {n:'B', d:15, s:1}, {n:'C', d:20, s:-1}], ph:[[5, ['A', 'B']], [Infinity, ['A', 'B', 'C']]], key:'T', unit:'min'},
  p7:{pipes:[{n:'In', d:20, s:1}, {n:'Out', d:25, s:-1}], ph:[[10, ['In', 'Out']], [Infinity, ['In']]], key:'T'}, p8:{pipes:[{n:'A', d:24, s:1}, {n:'B', d:32, s:1}], ph:[[8, ['A', 'B']], [Infinity, ['A']]], unit:'min', key:'T', want:18},
  p9:{pipes:[{n:'A', d:6, s:1}, {n:'B', d:30 / 7, s:1}], key:'T', unit:'min'},
  r5:{L:1000, r:[{n:'A', v:1000, s:0}, {n:'B', v:900, s:0}, {n:'C', v:720, s:0}], key:'gBC', noclock:true}, r7:{L:900, r:[{n:'A', v:4.5, s:0}, {n:'B', v:3, s:150}], key:'vB'},
  r8:{L:60, r:[{n:'A', v:3, s:0}, {n:'B', v:1, s:40}], key:'L'}, r9:{games:40, lost:16, key:'pct'},
  i1:{kind:'pts', pts:[['A − B', -2], ['A × B', 8], ['A + B', 6]], note:'With A = 2, B = 4: A × B is highest — but with A = 1, B = 4 it is A + B. The order changes, so "can\'t say".'},
  i2:{kind:'pts', pts:[['x', 0.5], ['x²', 0.25], ['1/x', 2], ['1/x²', 4]], note:'Try x = ½: 1/x² is the greatest.'}, i3:{kind:'pts', pts:[['4 + 11', 15], ['third side', 15]], note:'4 + 11 is NOT greater than 15: no triangle.'},
  i4:{kind:'pts', pts:[['Mr Y', -0.22], ['Mr X', 1.93]]}, i5:{kind:'pts', pts:[['A', 8], ['B', 11]]}, i6:{kind:'pts', pts:[['A', 8], ['B', 11]]}, i7:{kind:'lin', a:4, b:-2, op:'<', c:8, v:'x', Z:true},
  i10:{kind:'iv', lo:-6, hi:-4, lc:true, hc:false, v:'a'}, i11:{kind:'lin', a:2, b:0, op:'<', c:-100, v:'y', lab:'Clear the fractions first (× 15) and collect terms: 2y &lt; −100'}, i12:{kind:'pts', pts:[['√6 + √2', Math.sqrt(6) + Math.sqrt(2)], ['√5 + √3', Math.sqrt(5) + Math.sqrt(3)]]},
  i13:{kind:'pts', pts:[['Satyarth', 2.45], ['Swarit', 2.75]]}, i14:{kind:'pts', pts:[['√6', Math.sqrt(6)], ['13√6', 13 * Math.sqrt(6)]]}, i15:{kind:'pts', pts:[['b', 5], ['a = b + 20', 25]], note:'a − b = 20 > 0 whatever b is.'},
  i16:{kind:'pts', pts:[['qr', -2], ['pr', -6], ['q', 1], ['p', 3]], note:'Try p = 3, q = 1, r = −2: p > q but pr = −6 < qr = −2.'},
  a7:{kind:'fn', n:12, f:'mu'}, a9:{kind:'fn', n:75, f:'mu'}, a10:{kind:'fn', n:90, f:'phi'}, a11:{kind:'fn', n:24, f:'sigma'}, a12:{kind:'fn', n:11, f:'phi'}, a13:{kind:'fn', n:26, f:'sigma'}, a14:{kind:'fn', n:24, f:'tau'},
  s1:{kind:'share', who:['P', 'Q', 'R'], cap:[[[27000, 12]], [[21000, 12]], [[16000, 12]]]}, s4:{kind:'share', who:['A', 'B', 'C'], cap:[[[3, 12]], [[2, 12]], [[1, 12]]]},
  s5:{kind:'share', who:['Ramesh', 'Rahul'], cap:[[[3000, 6]], [[1875, 12]]], P:9000, key:'s1', want:5000}, s7:{kind:'share', who:['A', 'B', 'C'], cap:[[[9, 2]], [[7, 3]], [[6, 4]]], P:21},
  s9:{kind:'share', who:['Prakash', 'Sachin', 'Anil'], cap:[[[11, 36]], [[16.5, 36]], [[8.25, 36]]], P:19.5, key:'s2', want:4.5}, s11:{kind:'share', who:['Arun', 'Bakul'], cap:[[[38000, 12]], [[55000, 7]]], P:22000, key:'diff'},
};

/* ---------- scene 3: boats (there with the stream, back against it) ---------- */
function uBoatScene(sc, t, k){
  const {x, y} = sc, dn = x + y, up = x - y, d = sc.d != null ? sc.d : sc.T / (1 / dn + 1 / up), tD = d / dn, tU = up > 0 ? d / up : Infinity, TT = tD + tU, W = 360;
  if (!(up > 0)){ $('#sv-' + k).innerHTML = '<p class="trap">The stream is as fast as the boat: it cannot go upstream.</p>'; $('#sp-' + k).innerHTML = ''; $('#sc-' + k).dataset.res = '{}'; return; }
  const tau = t * TT, leg = tau <= tD ? 0 : 1, X = v => 40 + v / d * (W - 80), pos = leg === 0 ? dn * tau : d - up * (tau - tD);
  let g = `<rect x="0" y="40" width="${W}" height="80" style="fill:color-mix(in srgb,var(--a2) 14%,var(--paper))"/>`;
  for (let i = 0; i < 9; i++){ const ax = ((i * 46 + t * 260) % (W + 40)) - 20; g += `<path d="M${ax},${60 + (i % 3) * 22} l16,0 m-5,-4 l5,4 l-5,4" style="fill:none;stroke:var(--a2);stroke-width:1.5;opacity:.6"/>`; }
  g += `<rect x="28" y="30" width="12" height="100" style="fill:var(--muted)"/><rect x="${W - 40}" y="30" width="12" height="100" style="fill:var(--muted)"/>${uTxt(34, 22, 'P')}${uTxt(W - 34, 22, 'Q')}`;
  const bx = X(pos), dir = leg === 0 ? 1 : -1; g += `<path d="M${bx - 16 * dir},72 L${bx + 16 * dir},80 L${bx - 16 * dir},88 Z" style="fill:var(--a1)"/>`;
  g += uTxt(W / 2, 145, `${fmt(d, 3)} km · stream ${y} km/h →`, 'font-size:11px;fill:var(--muted)') + uTxt(W / 2, 165, `time ${fmt(tau, 3)} h`, 'font-size:13px');
  $('#sv-' + k).innerHTML = uSvg(W, 175, g, 'boat going downstream and back');
  $('#sp-' + k).innerHTML = uLines([sc.lab || '', `Downstream speed = x + y = ${x} + ${y} = <b>${fmt(dn, 3)}</b> km/h ⇒ ${fmt(d, 3)} km takes ${frBoth(tD, 3)} h`, tau > tD || t >= 1 ? `Upstream speed = x − y = ${x} − ${y} = <b>${fmt(up, 3)}</b> km/h ⇒ back in ${frBoth(tU, 3)} h` : 'Going down: the stream pushes the boat along.',
    t >= 1 ? `Round trip ${frBoth(TT, 3)} h; average speed ${fmt(2 * d / TT, 3)} km/h — less than x = ${x}` : '', t >= 1 ? `Back from the speeds: x = ½(${fmt(dn, 3)} + ${fmt(up, 3)}) = ${fmt(x, 3)}, y = ½(${fmt(dn, 3)} − ${fmt(up, 3)}) = ${fmt(y, 3)}` : '']);
  $('#sc-' + k).dataset.res = JSON.stringify({x, y, up, down:dn, d, tUp:tU, T:TT});
}
function uBoatSc(it){ const p = it.p;
  if (it.tpl === 'boatBS'){ const x = (p.dn + p.up) / 2, y = (p.dn - p.up) / 2, L = lcm(p.dn, p.up); return {x, y, d:Number.isInteger(p.dn) && Number.isInteger(p.up) && L <= 240 ? L : p.dn}; }
  if (it.tpl === 'boatRound') return {x:p.x, y:p.y, T:p.T, key:'d'};
  return null; }
function uBoatSet(it, sc){ if (!sc) return; uSet('btX', sc.x); uSet('btY', sc.y); uSet('btD', +fmt(sc.d != null ? sc.d : sc.T / (1 / (sc.x + sc.y) + 1 / (sc.x - sc.y)), 3).replace(/,/g, '')); if (it.tpl === 'boatBS'){ uSet('btA', it.p.dn); uSet('btB', it.p.up); } }

/* ---------- scene 4: pipes and cisterns (level over time, phase by phase) ---------- */
function uTankSim(sc){ const ph = sc.ph || [[Infinity, sc.pipes.map(p => p.n)]]; let t0 = 0, lv = 0; const seg = [];
  for (const [until, open] of ph){ const r = sc.pipes.filter(p => open.includes(p.n)).reduce((a, p) => a + p.s / p.d, 0);
    if (r > 0 && lv + r * (until - t0) >= 1 - 1e-12){ const T1 = t0 + (1 - lv) / r; seg.push({t0, t1:T1, r, open, lv0:lv}); return {T:T1, seg}; }
    if (!isFinite(until)){ seg.push({t0, t1:Infinity, r, open, lv0:lv}); return {T:null, seg}; }
    seg.push({t0, t1:until, r, open, lv0:lv}); lv = Math.max(0, lv + r * (until - t0)); t0 = until; }
  return {T:null, seg}; }
function uTankScene(sc, t, k){
  const S = uTankSim(sc), u = sc.unit || 'h', TT = S.T || 3 * Math.max(...sc.pipes.map(p => p.d)), tau = t * TT;
  const sg = S.seg.find(s => tau <= s.t1 + 1e-12) || S.seg[S.seg.length - 1], lev = Math.max(0, Math.min(1, sg.lv0 + sg.r * (tau - sg.t0)));
  const lvAt = z => { const s = S.seg.find(q => z <= q.t1 + 1e-12) || S.seg[S.seg.length - 1]; return Math.max(0, Math.min(1, s.lv0 + s.r * (z - s.t0))); };
  let g = `<rect x="30" y="40" width="110" height="160" rx="6" style="fill:var(--paper);stroke:var(--ink);stroke-width:2"/><rect x="32" y="${42 + 156 * (1 - lev)}" width="106" height="${156 * lev}" style="fill:color-mix(in srgb,var(--a2) 45%,var(--paper))"/>${uTxt(85, 125, Math.round(lev * 100) + '%', 'font-size:18px')}`;
  const ins = sc.pipes.filter(p => p.s > 0), outs = sc.pipes.filter(p => p.s < 0);
  ins.forEach((p, i) => { const xx = 45 + i * 40, on = sg.open.includes(p.n) && lev < 1; g += `<rect x="${xx}" y="14" width="22" height="18" style="fill:${on ? 'var(--accent)' : 'var(--line)'}"/>${uTxt(xx + 11, 10, p.n, 'font-size:10px')}${on ? `<line x1="${xx + 11}" y1="32" x2="${xx + 11}" y2="${42 + 156 * (1 - lev)}" style="stroke:var(--accent);stroke-width:3;stroke-dasharray:5 4;stroke-dashoffset:${-t * 200}"/>` : ''}`; });
  outs.forEach((p, i) => { const xx = 60 + i * 40, on = sg.open.includes(p.n); g += `<rect x="${xx}" y="200" width="22" height="16" style="fill:${on ? 'var(--neg)' : 'var(--line)'}"/>${uTxt(xx + 11, 230, p.n, 'font-size:10px')}`; });
  const GX = v => 175 + v / TT * 165, GY = v => 200 - v * 150; g += `<line x1="175" y1="200" x2="345" y2="200" style="stroke:var(--ink)"/><line x1="175" y1="50" x2="175" y2="200" style="stroke:var(--ink)"/>${uTxt(170, 54, '100%', 'font-size:10px', 'end')}${uTxt(345, 216, fmt(TT, 2) + ' ' + u, 'font-size:10px', 'end')}`;
  let d = ''; for (let i = 0; i <= 60; i++){ const z = tau * i / 60; d += `${i ? 'L' : 'M'}${GX(z).toFixed(1)},${GY(lvAt(z)).toFixed(1)}`; } g += `<path d="${d}" style="fill:none;stroke:var(--a2);stroke-width:2.5"/>`;
  S.seg.filter(s => s.t0 > 0 && s.t0 < TT).forEach(s => g += `<line x1="${GX(s.t0)}" y1="50" x2="${GX(s.t0)}" y2="200" style="stroke:var(--muted);stroke-dasharray:3 3"/>`);
  g += uTxt(260, 236, `time ${fmt(tau, 2)} ${u}`, 'font-size:12px');
  $('#sv-' + k).innerHTML = uSvg(360, 244, g, 'tank level over time');
  const rt = p => `${p.n}: ${p.s > 0 ? '+' : '−'}${fr(1 / p.d)} of the tank per ${u}`;
  $('#sp-' + k).innerHTML = uLines([sc.pipes.map(rt).join('<br>'), ...S.seg.filter(s => s.t0 <= tau + 1e-9).map(s => `From ${fmt(s.t0, 3)} ${u}: ${s.open.join(' + ')} open ⇒ net ${s.r >= 0 ? '+' : '−'}${fr(Math.abs(s.r))} per ${u}`),
    t >= 1 ? (S.T ? `Full at <b>${frBoth(S.T, 3)} ${u}</b>${sc.leakOf ? ` ⇒ leak rate = 1/${sc.leakOf} − 1/${fr(S.T)}, leak alone empties it in <b>${frBoth(1 / (1 / sc.leakOf - 1 / S.T), 3)} ${u}</b>` : ''}` : '<b>The net rate is not positive: the tank never fills.</b>') : '']);
  $('#sc-' + k).dataset.res = JSON.stringify({T:S.T, leak:sc.leakOf && S.T ? 1 / (1 / sc.leakOf - 1 / S.T) : null});
}
function uTankSc(it){ const p = it.p;
  if (it.tpl === 'pipes') return {pipes:p.w, unit:p.unit === 'minutes' ? 'min' : p.unit === 'days' ? 'days' : 'h', key:'T'};
  if (it.tpl === 'leak') return {pipes:[{n:'Pipe', d:p.a, s:1}, {n:'Leak', d:p.a * p.b / (p.b - p.a), s:-1}], leakOf:p.a, unit:p.unit === 'minutes' ? 'min' : 'h', key:'leak'};
  return null; }
function uTankSet(it){ const p = it.p;
  if (it.tpl === 'pipes'){ const ins = p.w.filter(w => w.s > 0), out = p.w.filter(w => w.s < 0); if (ins.length <= 2 && out.length <= 1 && p.w.every(w => Number.isInteger(w.d))){ uSet('tkA', ins[0] ? ins[0].d : 0); uSet('tkB', ins[1] ? ins[1].d : 0); uSet('tkC', out[0] ? out[0].d : 0); } }
  if (it.tpl === 'leak'){ uSet('lkA', p.a); uSet('lkB', p.b); } }

/* ---------- scene 5: races (runners on lanes; the gap when the winner finishes) ---------- */
function uRaceScene(sc, t, k){
  if (sc.games){ const won = sc.games - sc.lost, n = Math.round(t * sc.games); let g = '';
    for (let i = 0; i < sc.games; i++){ const cx = 20 + (i % 10) * 32, cy = 20 + Math.floor(i / 10) * 32; g += `<rect x="${cx}" y="${cy}" width="26" height="26" rx="5" style="fill:${i >= n ? 'var(--paper)' : i < won ? 'color-mix(in srgb,var(--pos) 45%,var(--paper))' : 'color-mix(in srgb,var(--neg) 40%,var(--paper))'};stroke:var(--line)"/>`; }
    $('#sv-' + k).innerHTML = uSvg(340, 160, g, 'games won and lost');
    $('#sp-' + k).innerHTML = uLines([`${sc.games} games: green = won, red = lost`, `Won so far: ${Math.min(n, won)}; lost: ${Math.max(0, n - won)}`, t >= 1 ? `Win % = ${won}/${sc.games} × 100 = <b>${fmt(won / sc.games * 100, 2)}%</b>` : '']);
    $('#sc-' + k).dataset.res = JSON.stringify({pct:won / sc.games * 100}); return; }
  const {L, r} = sc, fin = r.map(q => (L - q.s) / q.v), Tw = Math.min(...fin), Tl = Math.max(...fin), tau = t <= 0.75 ? t / 0.75 * Tw : Tw + (t - 0.75) / 0.25 * (Tl - Tw);
  const W = 360, X = v => 30 + v / L * (W - 60), posAt = (q, z) => Math.min(L, q.s + q.v * z);
  let g = `<line x1="${X(L)}" y1="8" x2="${X(L)}" y2="${20 + r.length * 30}" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3"/>${uTxt(X(L), 6 + r.length * 30 + 24, 'finish', 'font-size:10px')}${uTxt(X(0), 6 + r.length * 30 + 24, 'start', 'font-size:10px')}`;
  r.forEach((q, i) => { const y = 22 + i * 30, px = X(posAt(q, tau)); g += `<line x1="${X(0)}" y1="${y}" x2="${X(L)}" y2="${y}" style="stroke:var(--line)"/>`;
    if (t >= 0.75 && fin[i] > Tw + 1e-9) g += `<line x1="${X(posAt(q, Tw))}" y1="${y - 11}" x2="${X(posAt(q, Tw))}" y2="${y + 11}" style="stroke:var(--neg);stroke-width:2"/>`;
    g += `<circle cx="${px}" cy="${y}" r="10" style="fill:var(--a${i + 1})"/>${uTxt(px, y + 4, q.n, 'fill:#fff;font-size:11px')}`; });
  $('#sv-' + k).innerHTML = uSvg(W, 50 + r.length * 30, g, 'runners on a track');
  const at = r.map(q => posAt(q, Tw)), lead = r.findIndex((q, i) => fin[i] === Tw), clk = sc.noclock ? '' : ` (${fmt(tau, 2)} s)`;
  const res = {tA:fin[0], tB:fin[1], gapAB:L - at[1], vB:r[1].v, L:sc.L};
  if (r[2]){ res.gapAC = L - at[2]; res.gBC = L * (1 - r[2].v / r[1].v); }
  $('#sp-' + k).innerHTML = uLines([`Track ${L} m${r.some(q => q.s) ? '; head starts: ' + r.filter(q => q.s).map(q => `${q.n} ${q.s} m`).join(', ') : ''}`, `Positions now${clk}: ${r.map(q => `${q.n} ${fmt(posAt(q, tau), 2)} m`).join(', ')}`,
    t >= 0.75 ? `When ${r[lead].n} finishes${sc.noclock ? '' : ` (${fmt(Tw, 3)} s)`}: ${r.map((q, i) => `${q.n} at ${fmt(at[i], 2)} m`).join(', ')}` : 'Compare the runners IN THE SAME TIME.',
    t >= 0.75 && Math.abs(Tl - Tw) > 1e-9 ? `${r[1].n} is ${fmt(L - at[1], 3)} m short${sc.noclock ? '' : ` and needs ${fmt(fin[1] - Tw, 3)} s more`}${r[2] ? `; ${r[2].n} is ${fmt(L - at[2], 3)} m short` : ''}` : t >= 0.75 ? 'All finish together: a dead heat.' : '',
    t >= 1 && r[2] ? `In B's own race B beats C by ${fmt(res.gBC, 3)} m` : '']);
  $('#sc-' + k).dataset.res = JSON.stringify(res);
}
function uRaceSc(it){ const p = it.p;
  if (it.tpl === 'raceChain') return {L:p.L, noclock:true, key:'gapAC', r:[{n:'A', v:p.L, s:0}, {n:'B', v:p.L - p.ab, s:0}, {n:'C', v:(p.L - p.ab) * (p.L - p.bc) / p.L, s:0}]};
  if (it.tpl === 'raceTime') return {L:p.L, key:'gapAB', r:[{n:'A', v:p.L / p.ta, s:0}, {n:'B', v:p.L / p.tb, s:0}]};
  if (it.tpl === 'raceBy'){ const vB = p.x / p.t, tA = (p.L - p.x) / vB; return {L:p.L, key:'tA', r:[{n:'A', v:p.L / tA, s:0}, {n:'B', v:vB, s:0}]}; }
  return null; }
function uRaceSet(it){ const p = it.p;
  if (it.tpl === 'raceChain'){ uSet('chL', p.L); uSet('chAB', p.ab); uSet('chBC', p.bc); }
  if (it.tpl === 'raceTime'){ uSet('rcL', p.L); uSet('rcA', p.ta); uSet('rcB', p.tb); uSet('rcC', p.tb + 10); } }

/* ---------- scene 6: inequalities (sweep a number line; points in order; AM ≥ GM squares) ---------- */
const uLhs = (a, b, v) => `${fmt(a, 4)}${v}${b ? (b < 0 ? ' − ' + fmt(-b, 4) : ' + ' + fmt(b, 4)) : ''}`;
function uIneqScene(sc, t, k){ const W = 360; let g = '', side = [], res = {};
  if (sc.kind === 'lin' || sc.kind === 'iv'){
    const kk = sc.kind === 'lin' ? (sc.c - sc.b) / sc.a : null, op2 = sc.kind === 'lin' ? (sc.a < 0 ? {'<':'>', '≤':'≥', '>':'<', '≥':'≤'}[sc.op] : sc.op) : null;
    const ctr = sc.kind === 'lin' ? kk : (sc.lo + sc.hi) / 2, half = sc.kind === 'lin' ? Math.max(6, Math.abs(kk) * 0.6) : Math.max(4, (sc.hi - sc.lo) * 1.5), lo = ctr - half, hi = ctr + half, X = v => 20 + (v - lo) / (hi - lo) * (W - 40);
    const holds = v => sc.kind === 'lin' ? ({'<':(a, b) => a < b, '≤':(a, b) => a <= b + 1e-12, '>':(a, b) => a > b, '≥':(a, b) => a >= b - 1e-12})[sc.op](sc.a * v + sc.b, sc.c) : (sc.lc ? v >= sc.lo : v > sc.lo) && (sc.hc ? v <= sc.hi : v < sc.hi);
    if (sc.kind === 'lin'){ const f = v => sc.a * v + sc.b, ys = [f(lo), f(hi), sc.c], y0 = Math.min(...ys), y1 = Math.max(...ys), Y = v => 110 - (v - y0) / ((y1 - y0) || 1) * 90;
      g += `<line x1="20" y1="${Y(sc.c)}" x2="${W - 20}" y2="${Y(sc.c)}" style="stroke:var(--a3);stroke-dasharray:5 4"/>${uTxt(W - 22, Y(sc.c) - 5, `right side ${fmt(sc.c, 2)}`, 'fill:var(--a3);font-size:10px', 'end')}<line x1="${X(lo)}" y1="${Y(f(lo))}" x2="${X(hi)}" y2="${Y(f(hi))}" style="stroke:var(--a1);stroke-width:2.5"/>${uTxt(26, 16, `left side ${uLhs(sc.a, sc.b, sc.v)}`, 'fill:var(--a1);font-size:11px', 'start')}`;
      const sx = lo + (hi - lo) * Math.min(1, t / 0.8); if (t > 0 && t < 0.8) g += `<line x1="${X(sx)}" y1="14" x2="${X(sx)}" y2="150" style="stroke:var(--accent);stroke-width:1.5"/><circle cx="${X(sx)}" cy="${Y(f(sx))}" r="5" style="fill:${holds(sx) ? 'var(--pos)' : 'var(--neg)'}"/>`; }
    g += `<line x1="10" y1="150" x2="${W - 10}" y2="150" style="stroke:var(--ink)"/>`; niceTicks(lo, hi, 6).filter(v => v >= lo && v <= hi).forEach(v => g += `<line x1="${X(v)}" y1="146" x2="${X(v)}" y2="154" style="stroke:var(--muted)"/>${uTxt(X(v), 170, fmt(v, Math.abs(v) >= 100 ? 0 : 2), 'font-size:10px;fill:var(--muted)')}`);
    const N = 48, lim = Math.min(1, t / 0.8); for (let i = 0; i <= N; i++){ const v = lo + (hi - lo) * i / N; if (i / N > lim + 1e-9) break; g += `<circle cx="${X(v)}" cy="150" r="3.2" style="fill:${holds(v) ? 'var(--pos)' : 'var(--neg)'}"/>`; }
    const ends = sc.kind === 'lin' ? [[kk, op2 === '≤' || op2 === '≥']] : [[sc.lo, sc.lc], [sc.hi, sc.hc]];
    if (t >= 0.8){ const s = useg(t, 0.8, 1); if (sc.kind === 'lin'){ const right = op2 === '>' || op2 === '≥'; g += `<line x1="${X(kk)}" y1="150" x2="${ulerp(X(kk), right ? W - 12 : 12, s)}" y2="150" style="stroke:var(--accent);stroke-width:5;opacity:.75"/>`; } else g += `<line x1="${X(sc.lo)}" y1="150" x2="${ulerp(X(sc.lo), X(sc.hi), s)}" y2="150" style="stroke:var(--accent);stroke-width:5;opacity:.75"/>`;
      ends.forEach(([v, cl]) => g += `<circle cx="${X(v)}" cy="150" r="7" style="fill:${cl ? 'var(--accent)' : 'var(--paper)'};stroke:var(--accent);stroke-width:3"/>${uTxt(X(v), 135, fr(v), 'fill:var(--accent)')}`); }
    if (sc.kind === 'lin' && sc.Z && t >= 1) for (let z = Math.ceil(lo); z <= hi; z++) if (holds(z)) g += `<rect x="${X(z) - 3}" y="176" width="6" height="6" style="fill:var(--a3)"/>`;
    side = sc.kind === 'lin' ? [sc.lab || '', `Solve ${uLhs(sc.a, sc.b, sc.v)} ${sc.op} ${fmt(sc.c, 4)}: the scanner tests every ${sc.v} — green where it holds, red where it fails`,
      sc.b ? `Move the constant: ${fmt(sc.a, 4)}${sc.v} ${sc.op} ${fmt(sc.c - sc.b, 4)}` : '', t >= 0.8 ? `Divide by ${fmt(sc.a, 4)}${sc.a < 0 ? ': NEGATIVE, so the sign turns — the line slopes DOWN, the green part is on the other side' : ' (positive: the sign stays)'}` : '',
      t >= 1 ? `<b>${sc.v} ${op2} ${fr(kk)}</b>${sc.Z ? ` — integers: …, ${[2, 1, 0].map(j => (op2 === '<' ? Math.ceil(kk) - 1 : Math.floor(kk)) - j).join(', ')}` : ''}` : ''] : [`${sc.lo} ${sc.lc ? '≤' : '<'} ${sc.v} ${sc.hc ? '≤' : '<'} ${sc.hi}: both parts must hold`, t >= 1 ? `<b>${sc.v} ∈ ${sc.lc ? '[' : '('}${sc.lo}, ${sc.hi}${sc.hc ? ']' : ')'}</b> — filled dot = included, hollow = not included` : ''];
    res = {k:kk};
  } else if (sc.kind === 'pts'){ const vs = sc.pts.map(p => p[1]), lo0 = Math.min(...vs), hi0 = Math.max(...vs), pad = (hi0 - lo0) * 0.15 || 1, lo = lo0 - pad, hi = hi0 + pad, X = v => 20 + (v - lo) / (hi - lo) * (W - 40), n = sc.pts.length;
    g += `<line x1="10" y1="80" x2="${W - 10}" y2="80" style="stroke:var(--ink)"/>`; if (lo < 0 && hi > 0) g += `<line x1="${X(0)}" y1="72" x2="${X(0)}" y2="88" style="stroke:var(--ink)"/>${uTxt(X(0), 104, '0', 'font-size:10px')}`;
    sc.pts.forEach(([l, v], i) => { const s = useg(t, i / n * 0.85, (i + 1) / n * 0.85); if (s <= 0) return; const yy = ulerp(20, 80, s), up = i % 2 === 0; g += `<circle cx="${X(v)}" cy="${yy}" r="6" style="fill:var(--a${i % 3 + 1})"/>${s >= 1 ? uTxt(X(v), up ? 62 : 120, `${l} = ${fmt(v, 3)}`, `font-size:10px;fill:var(--a${i % 3 + 1})`) : ''}`; });
    const ord = sc.pts.slice().sort((a, b) => a[1] - b[1]); side = [sc.pts.map(([l, v]) => `${l} = ${fmt(v, 4)}`).join(' · '), t >= 1 ? `Order on the line (left → right): <b>${ord.map(p => p[0]).join(' &lt; ')}</b>` : 'Further right = bigger.', t >= 1 && sc.note ? sc.note : ''];
    g = uSvg(W, 130, g, 'numbers on a number line'); $('#sv-' + k).innerHTML = g; $('#sp-' + k).innerHTML = uLines(side); $('#sc-' + k).dataset.res = '{}'; return;
  } else if (sc.kind === 'amgm'){ const {a, b} = sc, A = (a + b) / 2, G = Math.sqrt(a * b), mx = Math.max(a, b, A), S = 150 / mx, s1 = useg(t, 0, 0.5), s2 = useg(t, 0.5, 1);
    const w = ulerp(a, A, s1) * S, h = ulerp(b, A, s1) * S; g += `<rect x="20" y="${180 - h}" width="${w}" height="${h}" style="fill:color-mix(in srgb,var(--a1) 22%,var(--paper));stroke:var(--a1);stroke-width:2"/>`;
    if (s2 > 0) g += `<rect x="20" y="${180 - G * S * s2}" width="${G * S * s2}" height="${G * S * s2}" style="fill:color-mix(in srgb,var(--a2) 35%,var(--paper));stroke:var(--a2);stroke-width:2"/>`;
    g += uTxt(250, 60, s1 < 1 ? `${fmt(w / S, 2)} × ${fmt(h / S, 2)}` : `square of side AM = ${fmt(A, 3)}`, 'fill:var(--a1);font-size:11px') + (s2 > 0 ? uTxt(250, 84, `square of side GM = ${fmt(G, 3)}`, 'fill:var(--a2);font-size:11px') : '');
    side = [`Rectangle ${a} × ${b}: perimeter ${2 * (a + b)}, area ${a * b}`, `Same perimeter as a square ⇒ side = (a + b)/2 = AM = <b>${fmt(A, 3)}</b>`, s2 > 0 ? `Same area as a square ⇒ side = √(ab) = GM = <b>${fmt(G, 3)}</b>` : '', t >= 1 ? `The GM square fits inside the AM square: <b>AM ≥ GM</b> (equal only when a = b)` : ''];
    res = {AM:A, GM:G};
  }
  $('#sv-' + k).innerHTML = uSvg(W, 190, g, 'inequality picture'); $('#sp-' + k).innerHTML = uLines(side); $('#sc-' + k).dataset.res = JSON.stringify(res);
}
function uIneqSc(it){ const p = it.p;
  if (it.tpl === 'ineqLin') return {kind:'lin', a:p.a, b:p.b, op:p.op, c:p.c, v:p.v || 'x'};
  if (it.tpl === 'amgm') return {kind:'amgm', a:p.a, b:p.b};
  return null; }
function uIneqSet(it, sc){ if (!sc) return; if (sc.kind === 'lin' && it.tpl === 'ineqLin'){ uSet('lnA', sc.a); uSet('lnB', sc.b); uSet('lnC', sc.c); uSet('lnO', sc.op); } if (sc.kind === 'amgm'){ uSet('agA', sc.a); uSet('agB', sc.b); } }

/* ---------- scene 7: book extras (numbers 1…n; capital × months; the Gantt chart) ---------- */
function uExtraScene(sc, t, k){ let g = '', side = [], res = {}, W = 360, H = 200;
  if (sc.kind === 'fn'){ const n = sc.n, D = divisors(n), show = n <= 120, upto = Math.round(t * n), sym = {phi:'φ', tau:'τ', sigma:'σ', mu:'μ'}[sc.f];
    const good = i => sc.f === 'phi' ? gcd(i, n) === 1 : n % i === 0, cnt = [...Array(upto)].map((_, i) => i + 1).filter(good);
    if (show){ const cols = n <= 30 ? 10 : 15, cw = W / cols, rows = Math.ceil(n / cols); H = rows * cw + 10;
      for (let i = 1; i <= n; i++){ const x = ((i - 1) % cols) * cw, y = Math.floor((i - 1) / cols) * cw, lit = i <= upto && good(i); g += `<rect x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${cw - 4}" rx="4" style="fill:${lit ? 'color-mix(in srgb,var(--a2) 40%,var(--paper))' : i <= upto ? 'var(--grid)' : 'var(--paper)'};stroke:var(--line)"/>${uTxt(x + cw / 2, y + cw / 2 + 4, i, `font-size:${cw > 30 ? 11 : 9}px`)}`; } }
    const val = {phi:phi(n), tau:tau(n), sigma:sigma(n), mu:mu(n)};
    side = [`n = ${n} = ${fStr(n)}`, sc.f === 'phi' ? `Light up every number ≤ ${n} that shares no factor with ${n}: ${cnt.length} so far` : sc.f === 'mu' ? `Look for a square among the prime factors: ${factor(n).map(([p, e]) => `${p}<sup>${e}</sup>`).join(', ')}` : `Light up the divisors: ${cnt.join(', ')}${sc.f === 'sigma' ? ` (sum so far ${cnt.reduce((a, b) => a + b, 0)})` : ''}`,
      t >= 1 ? `<b>${sym}(${n}) = ${val[sc.f]}</b>${sc.f === 'mu' ? (val.mu === 0 ? ' — a square divides n' : ` — square-free with ${factor(n).length} prime(s)`) : ''}` : ''];
    res = val;
  } else if (sc.kind === 'share'){ const w = sc.cap.map(c => c.reduce((s, [a, tm]) => s + a * tm, 0)), S = w.reduce((a, b) => a + b, 0), mxw = Math.max(...w);
    const tot = sc.cap.map(c => c.reduce((a, [, tm]) => a + tm, 0)), mon = Math.max(...tot), mm = Math.min(mon, t / 0.7 * mon);
    const done = sc.cap.map(c => { let left = mm, s = 0; for (const [a, tm] of c){ const u = Math.min(tm, Math.max(0, left)); s += a * u; left -= tm; } return s; });
    sc.who.forEach((n, i) => { const y = 14 + i * 40; g += uTxt(4, y + 16, n, 'font-size:11px', 'start') + `<rect x="70" y="${y}" width="${260 * done[i] / mxw}" height="24" rx="4" style="fill:color-mix(in srgb,var(--a${i % 3 + 1}) 45%,var(--paper))"/>${uTxt(74 + 260 * done[i] / mxw, y + 16, done[i].toLocaleString('en-IN'), 'font-size:10px', 'start')}`; });
    H = 30 + sc.who.length * 40; const sh = sc.P != null ? w.map(x => sc.P * x / S) : null;
    side = [`Each partner's bar grows by capital × 1 for every month the money is in the business (month ${fmt(mm, 1)} of ${mon})`, sc.who.map((n, i) => `${n}: ${sc.cap[i].map(([a, tm]) => `${a.toLocaleString('en-IN')} × ${tm}`).join(' + ')} = ${w[i].toLocaleString('en-IN')}`).join('<br>'),
      t >= 0.7 ? `Ratio of the bars = ${w.map(x => fmt(x / w.reduce(gcd), 3)).join(' : ')}` : '', t >= 1 && sh ? `Profit ${sc.P.toLocaleString('en-IN')} shared: <b>${sc.who.map((n, i) => `${n} ${fmt(sh[i], 2)}`).join(', ')}</b>` : ''];
    res = sh ? Object.fromEntries(sh.map((x, i) => ['s' + i, x]).concat([['diff', sh[0] - sh[1]]])) : {};
  } else if (sc.kind === 'sched'){ const r = schedule(sc.P, sc.alg), end = r.end, now = t * end, X = v => 10 + v / end * (W - 20);
    r.gantt.forEach((x, i) => { if (x.s >= now) return; const e = Math.min(x.e, now); g += `<rect x="${X(x.s)}" y="20" width="${Math.max(0, X(e) - X(x.s))}" height="34" style="fill:${x.n === 'idle' ? 'var(--grid)' : `color-mix(in srgb,var(--a${i % 3 + 1}) 35%,var(--paper))`};stroke:var(--line)"/>${X(e) - X(x.s) > 18 ? uTxt((X(x.s) + X(e)) / 2, 42, x.n, 'font-size:11px') : ''}${uTxt(X(x.s), 70, x.s, 'font-size:10px;fill:var(--muted)')}`; });
    g += `<line x1="${X(now)}" y1="12" x2="${X(now)}" y2="60" style="stroke:var(--neg);stroke-width:2"/>${uTxt(X(now), 88, `t = ${fmt(now, 1)}`, 'font-size:11px;fill:var(--neg)', X(now) > W - 40 ? 'end' : X(now) < 40 ? 'start' : 'middle')}`; H = 100;
    const doneRows = r.rows.filter(x => x.ct <= now + 1e-9);
    side = [`${sc.alg}: ${sc.alg === 'SJF' ? 'when the CPU is free, the SHORTEST waiting job runs' : 'jobs run in order of arrival'}`, `<div class="atw"><table class="atab"><tr><th>job</th><th>AT</th><th>BT</th><th>CT</th><th>TAT</th><th>WT</th></tr>${doneRows.map(x => `<tr><td>${x.n}</td><td>${x.at}</td><td>${x.bt}</td><td>${x.ct}</td><td>${x.tat}</td><td>${x.wt}</td></tr>`).join('')}</table></div>`,
      t >= 1 ? `All done at ${end}; average WT = <b>${fmt(r.awt, 3)}</b>, average TAT = <b>${fmt(r.atat, 3)}</b>` : ''];
    res = {awt:r.awt, atat:r.atat, end};
  } else { side = ['This one is a reasoning question: reveal the steps below one at a time.']; }
  $('#sv-' + k).innerHTML = g ? uSvg(W, H, g, 'book extras picture') : ''; $('#sp-' + k).innerHTML = uLines(side); $('#sc-' + k).dataset.res = JSON.stringify(res);
}
function uExtraSc(it){ const p = it.p;
  if (it.tpl === 'fn') return {kind:'fn', n:p.n, f:p.f, key:p.f};
  if (it.tpl === 'share') return {kind:'share', who:p.who, cap:p.cap, P:p.P, key:p.ask != null ? 's' + p.ask : null};
  if (it.tpl === 'sched') return {kind:'sched', P:p.P, alg:p.alg, key:(p.ask || ['awt']).length === 1 ? (p.ask || ['awt'])[0] : null};
  return {kind:'none'}; }
function uExtraSet(it, sc){ if (sc.kind === 'fn') uSet('fnN', sc.n);
  if (sc.kind === 'sched' && sc.P.length === 4){ sc.P.forEach((q, i) => { uSet('scA' + i, q.at); uSet('scB' + i, q.bt); }); uSet('scR', sc.alg); }
  if (sc.kind === 'share' && sc.cap.length <= 3 && sc.cap.every(c => c.length === 1)){ [0, 1, 2].forEach(i => { uSet('ptC' + i, sc.cap[i] ? sc.cap[i][0][0] : 0); uSet('ptT' + i, sc.cap[i] ? sc.cap[i][0][1] : 0); }); if (sc.P != null) uSet('ptP', sc.P); } }

/* ---------- commerce + exam items (same templates as the book items) ---------- */
const UX = {
 mod:{com:[
  {t:'Bottles left after packing crates', q:'A warehouse has 1,000 bottles and packs them in crates of 24. How many bottles are left over?', tpl:T.mod, p:{a:1000, m:24}, biz:'Leftover stock after packing = total mod pack size. Warehouses use it to plan part-filled cartons.'},
  {t:'Repacking pens into packets', q:'A factory has 127 boxes of 46 pens. It repacks all the pens into packets of 9. How many pens are left without a packet?', tpl:T.modProd, p:{xs:[127, 46], m:9}, biz:'No need to multiply 127 × 46 first: reduce each factor mod 9 and multiply the remainders.'},
  {t:'When does a 100-hour job finish?', q:'A server backup starts at 10:00 am and runs for 100 hours. At what time of day does it finish?', tpl:T.hours, p:{h0:10, n:100}, biz:'Shift planners, delivery schedules and server jobs all use "hours mod 24" to find the clock time.'},
  {t:'Delivery van visit dates', q:'A delivery van visits a shop on 3 March and then every 7 days. List all its visit dates in March (days 1 to 31): the days with remainder 3 for modulo 7.', tpl:T.cls, p:{r:3, m:7, lo:1, hi:31}, biz:'Every weekly event falls on one equivalence class mod 7 — the same weekday each week.'},
  {t:'Invoices into 100 trays', q:'Invoices are filed in 100 trays by "invoice number mod 100". Do invoices 2347 and 1047 go into the same tray? (yes / no)', tpl:T.congr, p:{a:2347, b:1047, m:100}, biz:'Hashing records into buckets by "number mod m" is how filing systems and databases spread work evenly.'},
  {t:'Rota day 10 days ago', q:'A shop numbers its weekly rota days 0 (Monday) to 6 (Sunday). Today is day 0. Which rota day was it 10 days ago? (find −10 mod 7)', tpl:T.mod, p:{a:-10, m:7}, biz:'Going back in time is a negative number of steps: −10 mod 7 = 4, a Friday.'},
  {t:'A check digit for an item code', q:'A billing system multiplies item number 47 by 23 and keeps the remainder mod 11 as a check digit. Find it.', tpl:T.modOp, p:{a:47, b:23, m:11, op:'×'}, biz:'Check digits (ISBN uses mod 11, bank cards mod 10) catch typing errors before money moves.'}],
  exam:[
  {t:'Units digit of 7^2026', q:'Find the units digit of 7<sup>2026</sup> (that is, 7<sup>2026</sup> mod 10).', tpl:T.modPow, p:{a:7, k:2026, m:10}},
  {t:'2^100 mod 5', q:'Find 2<sup>100</sup> mod 5.', tpl:T.modPow, p:{a:2, k:100, m:5}},
  {t:'(−23) +₆ 9', q:'Find (−23) +<sub>6</sub> 9.', tpl:T.modOp, p:{a:-23, b:9, m:6, op:'+'}},
  {t:'Class [−1] mod 5 below 30', q:'List the positive integers less than 30 that are congruent to −1 (mod 5).', tpl:T.cls, p:{r:-1, m:5, lo:1, hi:29}}]},
 mix:{com:[
  {t:'Blending two teas', q:'A tea trader blends tea costing ₹420/kg with tea costing ₹560/kg so that the blend costs ₹500/kg. In what ratio?', tpl:T.allig, p:{c:420, d:560, mn:500}, biz:'Blenders of tea, coffee, spices and fuel fix the mixing ratio from the target cost price.'},
  {t:'Cost price of a coffee blend', q:'Coffee beans at ₹180/kg and ₹240/kg are mixed in the ratio 3 : 2. Find the cost price of the blend per kg.', tpl:T.meanP, p:{c:180, d:240, r1:3, r2:2}, biz:'This is the weighted average cost — the same idea as valuing inventory at weighted average cost in accounting.'},
  {t:'Rice sold at two profit rates', q:'A wholesaler sells 200 kg of rice, part at 8% profit and the rest at 18% profit, making 14% overall. How much was sold at 8%?', tpl:T.gainMix, p:{tot:200, g1:8, g2:18, gm:14, ask:1}, biz:'A shop with two margin rates can work back how much was sold at each from the overall margin.'},
  {t:'Diluted juice at a juice bar', q:'A juice bar has 60 L of pure juice. 6 L is taken out and replaced by water, twice in all. How much pure juice is left?', tpl:T.replace, p:{x:60, y:6, n:2, what:'pure juice'}, biz:'Quality inspectors use x(1 − y/x)ⁿ to detect repeated dilution of milk, oil or fuel.'}],
  exam:[
  {t:'Water and milk to a target price', q:'Milk costs ₹30 per litre. In what ratio should water be mixed with milk so that the mixture is worth ₹25 per litre? (water : milk)', tpl:T.allig, p:{c:0, d:30, mn:25, names:['water', 'milk']}},
  {t:'Part sold at a loss', q:'50 kg of sugar: part sold at 10% loss and the rest at 20% profit; overall profit 8%. How much was sold at 20% profit?', tpl:T.gainMix, p:{tot:50, g1:-10, g2:20, gm:8, ask:2}}]},
 boat:{com:[
  {t:'A cargo barge and the current', q:'A cargo barge travels at 22 km/h downstream and 14 km/h upstream. Find its speed in still water and the speed of the current.', tpl:T.boatBS, p:{dn:22, up:14}, biz:'River freight firms quote delivery times from the down- and up-river speeds, not the still-water speed.'},
  {t:'Distance between two jetties', q:'A ferry runs at 15 km/h in still water on a river flowing at 3 km/h. A return trip (no stops) takes 5 hours. How far apart are the jetties?', tpl:T.boatRound, p:{x:15, y:3, T:5}, biz:'A ferry timetable must allow for the slower upstream leg: the round trip takes longer than 2d ÷ x.'},
  {t:'A delivery boat on a 6-hour shift', q:'A delivery boat goes 12 km/h in still water; the stream flows at 4 km/h. It goes to a market and back in 6 hours. How far is the market?', tpl:T.boatRound, p:{x:12, y:4, T:6}, biz:'Fuel and wages are paid by the hour, so the planner works out how far the boat can serve in one shift.'}],
  exam:[
  {t:'Boat and stream from 9 and 5', q:'A boat goes 9 km/h downstream and 5 km/h upstream. Find the speed of the boat and of the stream.', tpl:T.boatBS, p:{dn:9, up:5}},
  {t:'Round trip of 3 hours', q:'A man rows at 6 km/h in still water; the stream flows at 2 km/h. He rows to a place and back in 3 hours. How far is the place?', tpl:T.boatRound, p:{x:6, y:2, T:3}}]},
 tank:{com:[
  {t:'Two packing machines together', q:'Two packing machines can pack a day\'s order alone in 6 hours and 10 hours. How long do they take working together? (Treat each machine as a pipe filling the "order tank".)', tpl:T.pipes, p:{w:[{n:'A', d:6, s:1}, {n:'B', d:10, s:1}]}, biz:'Capacity planning: machine rates add, so a factory quotes a lead time from its combined rate.'},
  {t:'Stock in and stock out', q:'Deliveries alone would fill a warehouse in 4 days; sales alone would empty it in 6 days. Starting empty, with both going on, when is the warehouse full?', tpl:T.pipes, p:{w:[{n:'In', d:4, s:1}, {n:'Out', d:6, s:-1}], unit:'days'}, biz:'Inventory is a tank with an inlet (purchases) and an outlet (sales): the net rate decides when it fills or runs out.'},
  {t:'Cost of a leaking valve', q:'A company\'s water tank fills in 5 hours, but a leaking valve makes it take 6 hours. How long would the leak alone take to waste a full tank?', tpl:T.leak, p:{a:5, b:6}, biz:'A small leak looks harmless but wastes a whole tank every 30 hours: that is the cost of not repairing it.'}],
  exam:[
  {t:'Two inlets and an outlet (minutes)', q:'Pipes A and B fill a tank in 12 and 15 minutes; pipe C empties it in 20 minutes. All three open: time to fill?', tpl:T.pipes, p:{w:[{n:'A', d:12, s:1}, {n:'B', d:15, s:1}, {n:'C', d:20, s:-1}], unit:'minutes'}},
  {t:'Leak: 3 h becomes 4 h', q:'A pipe fills a tank in 3 hours; because of a leak it takes 4 hours. How long would the leak take to empty the full tank?', tpl:T.leak, p:{a:3, b:4}},
  {t:'Two pipes: 10 h and 15 h', q:'Two pipes fill a tank in 10 hours and 15 hours. Both open: time to fill?', tpl:T.pipes, p:{w:[{n:'A', d:10, s:1}, {n:'B', d:15, s:1}]}}]},
 race:{com:[
  {t:'Comparing three delivery riders', q:'On a 1,000 m test track rider A beats B by 50 m and B beats C by 40 m. By how much does A beat C?', tpl:T.raceChain, p:{L:1000, ab:50, bc:40}, biz:'Benchmarking: firms compare suppliers or delivery partners in the same time, and chain the comparisons.'},
  {t:'Warehouse picking trial', q:'In a 400 m warehouse picking route, picker A takes 50 s and picker B 64 s. When A finishes, how far behind is B?', tpl:T.raceTime, p:{L:400, ta:50, tb:64}, biz:'Time-and-motion studies turn a time gap into a distance (or output) gap to compare workers fairly.'},
  {t:'Winning by 100 m or 20 s', q:'In a 1,000 m charity run A beats B by 100 m or 20 s. Find A\'s time.', tpl:T.raceBy, p:{L:1000, x:100, t:20}, biz:'"Ahead by 100 units or 20 days" gives the follower\'s rate: the same logic compares two firms\' sales growth.'}],
  exam:[
  {t:'100 m chain: 10 m and 10 m', q:'In a 100 m race A beats B by 10 m and B beats C by 10 m. By how much does A beat C?', tpl:T.raceChain, p:{L:100, ab:10, bc:10}},
  {t:'200 m in 25 s and 40 s', q:'A runs 200 m in 25 s and B in 40 s. By how many metres does A beat B?', tpl:T.raceTime, p:{L:200, ta:25, tb:40}},
  {t:'400 m: by 40 m or 8 s', q:'In a 400 m race A beats B by 40 m or 8 s. Find A\'s time.', tpl:T.raceBy, p:{L:400, x:40, t:8}}]},
 ineq:{com:[
  {t:'Break-even: how many units?', q:'A stall\'s fixed cost is ₹2,000 a day and each item sold earns a margin of ₹25. Profit is 25x − 2000. For how many items x is there a profit (25x − 2000 > 0)?', tpl:T.ineqLin, p:{a:25, b:-2000, op:'>', c:0}, biz:'Break-even analysis: sell MORE than the break-even quantity to make a profit.'},
  {t:'Budget limit on pens', q:'A trader has ₹5,000. Pens cost ₹40 each plus a ₹200 delivery charge. How many pens x can he buy (40x + 200 ≤ 5000)?', tpl:T.ineqLin, p:{a:40, b:200, op:'≤', c:5000}, biz:'Every budget is an inequality: spending ≤ money available. Linear programming (Ch 10) is built on these.'},
  {t:'Sales target for a bonus', q:'A salesperson earns ₹12,000 plus 5% commission on sales x. What sales give pay of at least ₹20,000 (0.05x + 12000 ≥ 20000)?', tpl:T.ineqLin, p:{a:0.05, b:12000, op:'≥', c:20000}, biz:'Targets are inequalities: "at least" is ≥, "at most" is ≤, "more than" is >.'},
  {t:'AM vs GM of two growth figures', q:'A shop\'s two quarterly sales indices are 9 and 25. Find their AM and GM and check AM ≥ GM.', tpl:T.amgm, p:{a:9, b:25}, biz:'Average growth over several periods is a GM; the simple average (AM) always overstates it.'}],
  exam:[
  {t:'−3x + 7 ≥ −8', q:'Solve −3x + 7 ≥ −8 for real x.', tpl:T.ineqLin, p:{a:-3, b:7, op:'≥', c:-8}},
  {t:'−4y − 1 > 11', q:'Solve −4y − 1 > 11 for real y.', tpl:T.ineqLin, p:{a:-4, b:-1, op:'>', c:11, v:'y'}}]},
 extra:{com:[
  {t:'Sharing a shop\'s profit', q:'Asha invests ₹50,000 for 12 months and Bala ₹30,000 for 8 months in a shop. Share a profit of ₹42,000.', tpl:T.share, p:{who:['Asha', 'Bala'], cap:[[[50000, 12]], [[30000, 8]]], P:42000}, biz:'Partnership deeds without a fixed ratio share profit by capital × time — Accountancy Class 12 builds on this.'},
  {t:'Capital raised half-way', q:'P invests ₹40,000 and raises it to ₹60,000 after 6 months; Q invests ₹50,000 for the year. Share a profit of ₹44,000.', tpl:T.share, p:{who:['P', 'Q'], cap:[[[40000, 6], [60000, 6]], [[50000, 12]]], P:44000}, biz:'When capital changes, add capital × months for each period: the "product method" used for interest on drawings too.'}],
  exam:[
  {t:'σ(36)', q:'Find σ(36), the sum of the divisors of 36.', tpl:T.fn, p:{n:36, f:'sigma'}}]},
};
const UBIZ = {
 mod:[['Stock and packing', 'Items left over after packing = total mod pack size. Reduce big products factor by factor.'], ['Calendars and shifts', 'Weekly rotas repeat mod 7, the clock mod 24, months mod 12: "how many days later" questions are mod questions.'], ['Check digits and IDs', 'ISBN (mod 11), bank cards and GSTIN check characters use remainders to catch typing errors.']],
 mix:[['Blending to a target cost', 'Tea, coffee, grain and fuel are blended in the alligation ratio to hit a target cost price.'], ['Two profit rates', 'Treat each profit % as a "price": alligation shows how much was sold at each rate.'], ['Weighted average cost', 'Mean price = total cost ÷ total quantity — the weighted average method of valuing inventory.']],
 boat:[['River and sea freight', 'Cargo is faster with the current and slower against it; timetables use both speeds.'], ['Fuel and time costing', 'A round trip takes longer than 2d ÷ x, so costs per trip are higher than a still-water estimate.'], ['Headwinds and tailwinds', 'Flights and delivery drones face the same x ± y effect from the wind.']],
 tank:[['Capacity planning', 'Machine rates add; outlets (breakdowns, returns) subtract. Time = work ÷ net rate.'], ['Inventory flow', 'Purchases fill stock, sales empty it: the net rate tells when stock runs out or overflows.'], ['Cash flow', 'Income is an inlet, expenses an outlet; a business "fills" its cash target at the net rate.']],
 race:[['Benchmarking', 'Firms compare workers, machines and suppliers in the same time, like runners.'], ['Market share races', '"Ahead by 10% or 2 months" converts between a lead in output and a lead in time.'], ['Chain comparisons', 'If A outsells B and B outsells C, chain the ratios — never add the leads.']],
 ineq:[['Break-even', 'Profit > 0 ⇔ quantity > break-even quantity: a linear inequality.'], ['Budgets and constraints', 'Spending ≤ budget, hours ≤ capacity: the language of linear programming (Ch 10).'], ['Net worth and debts', 'A negative net worth is below zero: compare people or firms on one number line.']],
 extra:[['Partnership profit', 'Profit shared by capital × time: the basis of Class 12 partnership accounts.'], ['Job scheduling', 'Shops and banks serve the shortest job first to cut average waiting — at the risk of starving long jobs.'], ['Counting coprimes', 'φ(n) is used in RSA encryption, which keeps online payments safe.']],
};
const UTAB = {
 mod:{topics:['mod', 'cong'], title:'Watch it: walk round the remainder clock', note:'Pick an example below: the clock walks the steps (or hops through the values) and lands on the answer.', pl:'walk the steps', scene:uModScene, sc:uModSc, set:uModSet, secs:sc => sc.kind === 'walk' ? 5 : Math.min(10, 1.2 * sc.list.length + 1)},
 mix:{topics:['mix'], title:'Watch it: the alligation cross and the replacement tank', note:'Pick an example: the prices go on a number line, the distances cross over, and the jars fill in that ratio (or the tank is emptied and topped up round by round).', pl:'mix it', scene:uMixScene, sc:it => USC[it.id] || (it.tpl === 'replace' ? {kind:'replace', x:it.p.x, y:it.p.y, n:it.p.n, what:it.p.what, key:'left'} : it.tpl === 'meanP' ? {kind:'allig', c:it.p.c, d:it.p.d, r1:it.p.r1, r2:it.p.r2, key:'mean'} : it.tpl === 'gainMix' ? {kind:'allig', c:it.p.g1, d:it.p.g2, m:it.p.gm, tot:it.p.tot, unit:'%', qu:it.p.u || 'kg', names:[`at ${it.p.g1}%`, `at ${it.p.g2}%`], key:it.p.ask === 1 ? 'qa' : it.p.ask === 2 ? 'qb' : null} : {kind:'allig', c:it.p.c, d:it.p.d, m:it.p.mn, names:it.p.names}),
   set:(it, sc) => { if (sc.kind === 'replace'){ uSet('rpX', sc.x); uSet('rpY', sc.y); uSet('rpN', sc.n); } else if (sc.m != null){ uSet('alC', sc.c); uSet('alD', sc.d); uSet('alM', sc.m); uSet('alQ', sc.tot || 0); } }, secs:sc => sc.kind === 'replace' ? 2 + 1.2 * sc.n : 5},
 boat:{topics:['boat'], title:'Watch it: down with the stream, back against it', note:'Pick an example: the boat goes downstream and back; the clock shows why the upstream leg takes longer.', pl:'sail', scene:uBoatScene, sc:it => USC[it.id] || uBoatSc(it), set:uBoatSet, secs:() => 6},
 tank:{topics:['pipe'], title:'Watch it: the tank fills at the net rate', note:'Pick an example: open pipes add their rates, outlets subtract, and the graph shows the level over time.', pl:'fill the tank', scene:uTankScene, sc:it => USC[it.id] || uTankSc(it), set:uTankSet, secs:() => 6},
 race:{topics:['race'], title:'Watch it: compare the runners in the same time', note:'Pick an example: the red marks show where the others are when the winner crosses the line.', pl:'run the race', scene:uRaceScene, sc:it => USC[it.id] || uRaceSc(it), set:uRaceSet, secs:() => 6},
 ineq:{topics:['ineq'], title:'Watch it: test every x, then shade the answer', note:'Pick an example: a scanner checks each value — green where the inequality holds, red where it fails.', pl:'scan the line', scene:uIneqScene, sc:it => USC[it.id] || uIneqSc(it), set:uIneqSet, secs:() => 5},
 extra:{topics:['arith', 'part', 'sched'], title:'Watch it: divisors, capital × months and the Gantt chart', note:'Pick an example: the picture builds the count, the capital bars or the schedule step by step.', pl:'build it', scene:uExtraScene, sc:it => USC[it.id] || uExtraSc(it), set:uExtraSet, secs:() => 6},
};
const uItems = k => EX.filter(e => UTAB[k].topics.includes(e.topic)).map(e => uIt(e, 'Book')).concat(UX[k].com.map(e => uIt(e, 'Commerce')), UX[k].exam.map(e => uIt(e, 'Exam')));
const uGen = k => () => { const tp = pick(UTAB[k].topics), g = GEN[tp](); return uIt(Object.assign({t:'New · ' + uShort(g.q, 48)}, g), 'New'); };
function uLoad(k, it){ const c = UTAB[k], sc = c.sc(it); it.sc = sc;
  if (!sc){ $('#sv-' + k).innerHTML = ''; $('#sp-' + k).innerHTML = uLines(['This one is a reasoning question: reveal the steps below one at a time.']); $('#sc-' + k).dataset.res = '{}'; playLoop(k, 1, () => {}, 1); return; }
  try { c.set(it, sc); } catch (e) { /* the widget above keeps its own values */ }
  playLoop(k, c.secs(sc), t => c.scene(sc, t, k), 1); }
Object.keys(UTAB).forEach(k => { const r0 = RD[k], c = UTAB[k];
  RD[k] = () => { const h = r0(), i = h.indexOf('</section>') + 10;
    return h.slice(0, i) + `<section class="panel"><h2>${c.title}</h2><p class="note">${c.note}</p>${player(k, c.pl)}<div class="scene" id="sc-${k}"><div id="sv-${k}"></div><div id="sp-${k}"></div></div>
     <h3 style="margin-top:16px">Worked examples: pick one and it plays in the picture above</h3>${xbox('u' + k, {items:() => uItems(k), gen:uGen(k), load:it => uLoad(k, it), label:'Examples', preGen:3})}</section>` + h.slice(i)
     + `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${UBIZ[k].map(([a, b]) => bizCard(a, b)).join('')}</div></section>`; };
});
/* ==================== end XII01 UPGRADE ==================== */

LAB.examples = EX;
