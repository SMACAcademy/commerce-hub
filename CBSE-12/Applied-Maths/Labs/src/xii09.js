/* ================= Class XII · Chapter 9 · Financial Mathematics ================= */
const NOT = '<span class="badge warn">Not in 2026-27 exam</span>';
const EXTRA = {eff:1, stock:1, dep2:1};
const sF = (n, i) => (Math.pow(1 + i, n) - 1) / i;          // s(n, i): amount of n payments of ₹1
const aF = (n, i) => (1 - Math.pow(1 + i, -n)) / i;         // a(n, i): present value of n payments of ₹1
const r2 = x => Math.round(x * 100) / 100;
const d6 = x => fmt(x, 6);
const mny = x => Math.abs(x - Math.round(x)) < 0.005 ? fix(x, 0) : fix(x, 2);   // 4,000 · 368.54 (Indian grouping)
const Rs = x => (x < 0 ? M : '') + '₹' + mny(Math.abs(x));
const per = m => ({1:'year', 2:'half-year', 4:'quarter', 12:'month'})[m] || 'period';
const freq = m => ({1:'annually', 2:'semi-annually', 4:'quarterly', 12:'monthly'})[m] || `${m} times a year`;
const iTxt = (r, m) => m === 1 ? `i = ${fmt(r, 4)}% = ${d6(r / 100)} per year` : `i = ${fmt(r, 4)}% ÷ ${m} = ${d6(r / 100 / m)} per ${per(m)}`;
const sup = e => `<sup>${String(e).replace('-', M)}</sup>`;
const pwr = (b, e) => `(${d6(b)})${sup(e)}`;
const rateW = (r, m) => m === 1 ? `${r}% p.a. (effective)` : `${r}% p.a. compounded ${freq(m)}`;

/* ---------- answer checkers ---------- */
// one number; takes ₹, Rs., INR, /-, Indian commas, %, "years", "p.a.", "approx", lakh / crore, and a/b or a calculation
function num(v){
  let s = String(v).trim().toLowerCase().replace(/[−–—]/g, '-'), k = 1;
  if (/\blakhs?\b/.test(s)) k = 1e5; if (/\bcrores?\b/.test(s)) k = 1e7;
  s = s.replace(/₹|\binr\b|\brs\.?/g, ' ').replace(/\/-/g, ' ').replace(/≈|~|=/g, ' ')
    .replace(/\b(rupees|only|approx(imately)?|about|nearly|p\.\s?a\.?|pa|per annum|per cent|percent|years?|yrs?|months?|lakhs?|crores?|each|every|per|quarter|half-year|year)\b/g, ' ')
    .replace(/%/g, ' ').replace(/,/g, '').replace(/\s+/g, '').replace(/\.$/, '');
  if (!s) return NaN; return parseAns(s) * k;
}
// money: exact to the paisa (±1 p); a whole-rupee answer that rounds the exact value is fine; `also` = other accepted figures (book table rounding)
const chkRs = (t, o = {}) => v => { if (!String(v).trim()) return 'blank'; const u = num(v); if (!isFinite(u)) return 'no';
  const d = Math.abs(u - t);
  if (d <= (o.tol ?? 0.011) + 1e-9 || (Number.isInteger(+u.toFixed(6)) && d < 0.5 + 1e-9 && Math.abs(t) >= 10) || (o.also || []).some(x => Math.abs(u - x) <= 0.011)) return 'ok';
  return d <= 3e-4 * Math.abs(t) ? 'close' : 'no'; };
// percentage: "4.5", "4.5%", or the decimal 0.045
const chkPc = (t, o = {}) => v => { const s = String(v).trim(); if (!s) return 'blank'; let u = num(s); if (!isFinite(u)) return 'no';
  if (!s.includes('%') && Math.abs(u) < 1 && Math.abs(t) >= 1.5) u *= 100;
  const d = Math.abs(u - t); if (d <= (o.tol ?? 0.011) + 1e-9 || (o.also || []).some(x => Math.abs(u - x) <= 0.006)) return 'ok'; return d <= (o.close ?? 0.05) ? 'close' : 'no'; };
const chkN = (t, tol = 0.05) => v => { if (!String(v).trim()) return 'blank'; const u = num(v); return isFinite(u) && Math.abs(u - t) <= tol + 1e-9 ? 'ok' : 'no'; };
const near = (u, t) => Math.abs(u - t) <= Math.max(0.002 * Math.abs(t), 0.011) + 1e-12;
// an ordered list of numbers: "4000, 3000, 2000, 1000" · "₹3,600 and ₹4,200" · "165, 6.2%"
function nums(v){ const s = String(v).replace(/[−–]/g, '-').replace(/₹|\bRs\.?/gi, ' ').replace(/%/g, ' ').replace(/\b(and|p\.?a\.?|years?)\b/gi, ' ');
  const tok = s.split(/[;\s]+/).map(x => x.replace(/^,+|,+$/g, '')).filter(x => x && /\d/.test(x)).map(x => parseAns(x.replace(/,/g, '')));
  const raw = (s.match(/-?\d*\.?\d+(?:\/\d+)?/g) || []).map(parseAns);
  return [tok, raw]; }
const chkNums = list => v => { if (!String(v).trim()) return 'blank'; const [a, b] = nums(v); const ok = u => u.length === list.length && list.every((t, i) => isFinite(u[i]) && near(u[i], t)); return ok(a) || ok(b) ? 'ok' : 'no'; };
// option letters: "a", "(b)", "option B"
const optList = v => String(v).toLowerCase().replace(/option|and/g, ' ').split(/[\s,;&()\/.]+/).filter(x => /^[a-d]$/.test(x));
const chkOpt = want => v => { if (!String(v).trim()) return 'blank'; const u = [...new Set(optList(v))].sort(), w = [].concat(want).sort(); return u.length === w.length && w.every((x, i) => u[i] === x) ? 'ok' : 'no'; };

/* ---------- templates ---------- */
const T = {
  custom(o){ return o; },
  perp({R, P, r, m = 1, due = false, ask = 'P'}){
    if (ask === 'r'){ const ii = R / P, rr = ii * m * 100;
      return {given:[`R = ${Rs(R)} at the end of each ${per(m)}, for ever`, `present value P = ${Rs(P)}`], find:`the rate p.a. compounded ${freq(m)}`, unit:'%', ph:'e.g. 4.5', ans:rr, ansText:`${fmt(rr, 4)}% p.a.`, check:chkPc(rr),
        steps:[`Payments at the end ⇒ P = R/i, so i = R/P`, `i = ${mny(R)} ÷ ${mny(P)} = ${d6(ii)} per ${per(m)}`, m > 1 ? `That is per ${per(m)}; the yearly rate r = ${m} × ${d6(ii)} = ${d6(ii * m)}` : `Payments are yearly, so this is the yearly rate`, `Answer: <b>${fmt(rr, 4)}% p.a. compounded ${freq(m)}</b>`]}; }
    const i = r / 100 / m;
    if (ask === 'R'){ const x = P * i;
      return {given:[`P = ${Rs(P)}`, `money worth ${rateW(r, m)}`, `payment at the end of each ${per(m)}`], find:`the payment x each ${per(m)}`, unit:'₹', ans:x, ansText:Rs(x), check:chkRs(x),
        steps:[iTxt(r, m), `End of each period ⇒ P = x/i ⇒ x = P × i`, `x = ${mny(P)} × ${d6(i)} = ${mny(x)}`, `Answer: <b>x = ${Rs(x)}</b> every ${per(m)}`]}; }
    const base = R / i, v = due ? R + base : base;
    return {given:[`R = ${Rs(R)} at the ${due ? 'beginning' : 'end'} of each ${per(m)}, for ever`, `money worth ${rateW(r, m)}`], find:'present value P', unit:'₹', ans:v, ansText:Rs(r2(v)), check:chkRs(v),
      steps:[due ? 'First payment now (at the beginning) ⇒ type (ii): P = R + R/i' : 'Payments at the end of each period ⇒ type (i): P = R/i', iTxt(r, m), `R/i = ${mny(R)} ÷ ${d6(i)} = ${mny(base)}`]
        .concat(due ? [`Add the payment made today: P = ${mny(R)} + ${mny(base)} = ${mny(v)}`] : [], [`Check: interest on ${Rs(base)} for one ${per(m)} = ${mny(base)} × ${d6(i)} = ${Rs(base * i)} — exactly one payment, so the money never runs out`, `Answer: <b>P = ${Rs(r2(v))}</b>`])}; },
  sink({A, newCost, scrap = 0, r, m = 1, t, due = false, also, note}){
    const AA = A != null ? A : newCost - scrap, i = r / 100 / m, n = m * t, p = Math.pow(1 + i, n), s = (p - 1) / i, f = due ? s * (1 + i) : s, R = AA / f;
    return {given:[A == null ? `replacement cost ${Rs(newCost)}, scrap (salvage) ${Rs(scrap)}` : `amount needed A = ${Rs(AA)}`, `${rateW(r, m)}, for ${t} years`, `deposits at the ${due ? 'beginning' : 'end'} of each ${per(m)}`], find:'each deposit R', unit:'₹', ans:R, ansText:Rs(r2(R)), check:chkRs(R, {also}),
      steps:[].concat(A == null ? [`Fund needed A = replacement cost − scrap value = ${mny(newCost)} − ${mny(scrap)} = ${mny(AA)}`] : [],
        [`${iTxt(r, m)}; n = ${m === 1 ? t : `${m} × ${t} = ${n}`} deposits`, `(1 + i)${sup('n')} = ${pwr(1 + i, n)} = ${d6(p)} ⇒ s(${n}, ${d6(i)}) = (${d6(p)} − 1) ÷ ${d6(i)} = ${d6(s)}`],
        due ? [`Deposits at the BEGINNING (annuity due) earn one period more: factor = s(n, i) × (1 + i) = ${d6(s)} × ${d6(1 + i)} = ${d6(f)}`] : [],
        [`A = R × ${due ? 's(n, i)(1 + i)' : 's(n, i)'} ⇒ R = ${mny(AA)} ÷ ${d6(f)} = ${fix(R, 4)}`, `Check: ${n} deposits of ${Rs(r2(R))} = ${Rs(n * r2(R))}; the remaining ${Rs(AA - n * r2(R))} is interest earned by the fund`],
        note ? [note] : [], [`Answer: <b>R = ${Rs(r2(R))}</b> at the ${due ? 'beginning' : 'end'} of every ${per(m)}`])}; },
  sinkA({R, r, m = 1, t, due = false}){
    const i = r / 100 / m, n = m * t, s = sF(n, i), A = R * s * (due ? 1 + i : 1);
    return {given:[`deposit R = ${Rs(R)} at the ${due ? 'beginning' : 'end'} of each ${per(m)}`, `${rateW(r, m)}, ${t} years`], find:'the amount in the fund', unit:'₹', ans:A, ansText:Rs(r2(A)), check:chkRs(A),
      steps:[`${iTxt(r, m)}; n = ${n}`, `s(${n}, i) = [(1 + i)${sup('n')} − 1] ÷ i = (${d6(Math.pow(1 + i, n))} − 1) ÷ ${d6(i)} = ${d6(s)}`, `A = R × s(n, i)${due ? ' × (1 + i)' : ''} = ${mny(R)} × ${d6(s)}${due ? ` × ${d6(1 + i)}` : ''} = ${fix(A, 2)}`, `Deposited ${Rs(n * R)}; interest ${Rs(A - n * R)}`, `Answer: <b>${Rs(r2(A))}</b>`]}; },
  bond({F, c, m = 1, t, red = 100, y, also, note}){
    const R = F * c / 100 / m, C = F * red / 100, i = y / 100 / m, n = m * t, v = Math.pow(1 + i, -n), a = (1 - v) / i, V = R * a + C * v, Vd = r2(r2(R * a) + r2(C * v));   // shown as the textbook adds it: each part to paise, then the sum
    const kind = Math.abs(V - F) < 0.005 ? 'at par' : V > F ? 'at a premium' : 'at a discount';
    return {given:[`face value F = ${Rs(F)}, coupon ${c}% p.a. paid ${m === 1 ? 'annually' : freq(m)}`, `redeemed ${red === 100 ? 'at par' : `at ${red} (C = ${red}% of F)`} after ${t} years`, `yield ${m === 1 ? `${y}% p.a. effective` : `${y}% p.a. compounded ${freq(m)}`}`], find:'the value (fair price) V of the bond', unit:'₹', ans:V, ansText:Rs(Vd), check:chkRs(V, {also}),
      steps:[`Coupon per ${per(m)}: R = F × coupon rate per period = ${mny(F)} × ${fmt(c / m, 4)}% = ${mny(R)} (always on the FACE value)`, `Redemption price C = ${red === 100 ? `F = ${mny(C)}` : `${red}% of ${mny(F)} = ${mny(C)}`}`,
        `Yield per period: ${iTxt(y, m)}; n = ${m === 1 ? t : `${m} × ${t} = ${n}`} coupons`, `(1 + i)${sup('−n')} = ${pwr(1 + i, -n)} = ${d6(v)} ⇒ a(${n}, i) = (1 − ${d6(v)}) ÷ ${d6(i)} = ${d6(a)}`,
        `V = R·a(n, i) + C(1 + i)${sup('−n')} = ${mny(R)} × ${d6(a)} + ${mny(C)} × ${d6(v)} = ${fix(R * a, 2)} + ${fix(C * v, 2)} = ${fix(Vd, 2)}`,
        `Sense check: yield ${y}% ${y < c ? '&lt;' : y > c ? '>' : '='} coupon ${c}% ⇒ ${y < c ? 'price above face value' : y > c ? 'price below face value' : 'price = face value'}; here V ${V > F + 0.005 ? '>' : V < F - 0.005 ? '&lt;' : '='} F ✓`]
        .concat(note ? [note] : [], [`Answer: <b>V = ${Rs(Vd)}</b> (${kind})`])}; },
  ytm({F, c, m = 1, t, P}){
    const R = F * c / 100 / m, n = m * t, V = i => R * aF(n, i) + F * Math.pow(1 + i, -n);
    let lo = 1e-7, hi = 2; for (let k = 0; k < 200; k++){ const md = (lo + hi) / 2; if (V(md) > P) lo = md; else hi = md; }
    const ie = (lo + hi) / 2, Y = ie * m * 100, h = 0.001 / m, i1 = Math.max(Math.floor(ie / h + 1e-9) * h, 1e-9), i2 = i1 + h, V1 = V(i1), V2 = V(i2), ip = i1 + (V1 - P) / (V1 - V2) * h, est = (R + (F - P) / n) / ((F + P) / 2);
    return {given:[`face value ${Rs(F)}, coupon ${c}% p.a. paid ${m === 1 ? 'annually' : freq(m)}, ${t} years to maturity`, `market price P = ${Rs(P)}`], find:'the yield to maturity (YTM)', unit:'%', ph:'e.g. 5.66', ans:Y, ansText:`${fmt(Y, 2)}% p.a.`, check:chkPc(Y, {tol:0.015, close:0.06}),
      steps:[`YTM = the rate i that makes the value of the bond equal to its price: ${mny(P)} = ${mny(R)}·a(${n}, i) + ${mny(F)}(1 + i)${sup(-n)}`,
        `The price is ${P < F ? 'below' : P > F ? 'above' : 'equal to'} the face value ⇒ the yield is ${P < F ? 'above' : P > F ? 'below' : 'equal to'} the coupon rate ${fmt(c / m, 4)}% per ${per(m)}`,
        `Quick estimate: [R + (F − P)/n] ÷ [(F + P)/2] = [${mny(R)} + ${fmt((F - P) / n, 4)}] ÷ ${mny((F + P) / 2)} = ${fmt(est * 100, 3)}% per ${per(m)}`,
        `Trial values: i = ${fmt(i1, 5)} gives V = ${Rs(V1)}; i = ${fmt(i2, 5)} gives V = ${Rs(V2)} — the price ${Rs(P)} lies between`,
        `Interpolate: i ≈ ${fmt(i1, 5)} + (${fix(V1, 2)} − ${mny(P)}) ÷ (${fix(V1, 2)} − ${fix(V2, 2)}) × ${fmt(h, 5)} = ${fmt(ip, 6)} per ${per(m)}`,
        m > 1 ? `YTM (annual, compounded ${freq(m)}) = ${m} × ${fmt(ip * 100, 4)}% = ${fmt(ip * m * 100, 3)}% (solving exactly: ${fmt(Y, 3)}%)` : `YTM = ${fmt(ip * 100, 3)}% (solving exactly: ${fmt(Y, 3)}%)`,
        `Answer: <b>YTM ≈ ${fmt(Y, 2)}% p.a.</b>`]}; },
  cy({F, c, P}){ const cp = F * c / 100, y = cp / P * 100, ord = P < F ? `discount: YTM > current yield (${fmt(y, 2)}%) > coupon rate (${c}%)` : P > F ? `premium: coupon rate (${c}%) > current yield (${fmt(y, 2)}%) > YTM` : 'par: YTM = current yield = coupon rate';
    return {given:[`face value ${Rs(F)}, coupon ${c}% p.a.`, `market price ${Rs(P)}`], find:'the current yield', unit:'%', ph:'e.g. 10', ans:y, ansText:`${fmt(y, 2)}%`, check:chkPc(y),
      steps:[`Annual coupon = ${c}% of ${mny(F)} = ${mny(cp)}`, `Current yield = annual coupon ÷ current price × 100 = ${mny(cp)} ÷ ${mny(P)} × 100 = ${fmt(y, 4)}%`, `The bond sells at a ${ord}`, `Answer: <b>current yield = ${fmt(y, 2)}%</b>`]}; },
  flat({P, down = 0, r, t}){ const L = P - down, I = L * r * t / 100, n = 12 * t, E = (L + I) / n;
    return {given:[down ? `price ${Rs(P)}, down payment ${Rs(down)}` : `loan P = ${Rs(L)}`, `${r}% p.a. flat, ${t} years`], find:'EMI (flat-rate method)', unit:'₹', ans:E, ansText:Rs(r2(E)), check:chkRs(E),
      steps:[].concat(down ? [`Loan = ${mny(P)} − ${mny(down)} = ${mny(L)}`] : [], [`Flat rate: interest on the WHOLE loan for the whole term: I = P × r × t = ${mny(L)} × ${r}/100 × ${t} = ${mny(I)}`, `Number of EMIs n = 12 × ${t} = ${n} months`, `EMI = (P + I) ÷ n = (${mny(L)} + ${mny(I)}) ÷ ${n} = ${mny(L + I)} ÷ ${n} = ${fix(E, 4)}`, `Answer: <b>EMI = ${Rs(r2(E))}</b>`])}; },
  emi({P, down = 0, r, t, ask = 'emi', k, also, note}){
    const L = P - down, i = r / 1200, n = 12 * t, p = Math.pow(1 + i, n), R = L * i * p / (p - 1), Rr = r2(R);
    const base = [].concat(down ? [`Only the balance is borrowed: P = ${mny(P)} − ${mny(down)} = ${mny(L)}`] : [], [`i = ${r}% ÷ 12 = ${d6(i)} per month (keep it unrounded); n = 12 × ${t} = ${n} months`, `(1 + i)${sup('n')} = ${pwr(1 + i, n)} = ${d6(p)}`, `EMI R = P·i(1 + i)${sup('n')} ÷ [(1 + i)${sup('n')} − 1] = ${mny(L)} × ${d6(i)} × ${d6(p)} ÷ ${d6(p - 1)} = ${fix(R, 4)} ≈ ${Rs(Rr)}`]);
    const giv = [down ? `price ${Rs(P)}, down payment ${Rs(down)}` : `loan ${Rs(L)}`, `${r}% p.a. compounded monthly (reducing balance), ${t} years`];
    if (ask === 'int'){ const I = n * Rr - L;
      return {given:giv, find:'total interest paid', unit:'₹', ans:I, ansText:Rs(r2(I)), check:chkRs(I, {tol:n * 0.005 + 0.011, also}),
        steps:base.concat([`Total paid = n × R = ${n} × ${mny(Rr)} = ${mny(n * Rr)}`, `Total interest = nR − P = ${mny(n * Rr)} − ${mny(L)} = ${mny(I)}`], note ? [note] : [], [`Answer: <b>total interest = ${Rs(r2(I))}</b>`])}; }
    if (ask === 'bal'){ const a = aF(n - k, i), B = Rr * a;
      return {given:giv.concat([`after ${k} EMIs`]), find:`the loan outstanding after ${k} EMIs`, unit:'₹', ans:B, ansText:Rs(r2(B)), check:chkRs(B, {tol:0.005 * a + 0.011}),
        steps:base.concat([`Outstanding loan = present value of the ${n - k} EMIs still to come = R·a(${n - k}, i)`, `a(${n - k}, ${d6(i)}) = [1 − (1 + i)${sup(-(n - k))}] ÷ i = ${d6(a)}`, `Outstanding = ${mny(Rr)} × ${d6(a)} = ${fix(B, 2)}`, `So far repaid: principal ${Rs(L - B)}, interest ${Rs(k * Rr - (L - B))}`, `Answer: <b>${Rs(r2(B))}</b>`])}; }
    if (ask === 'intk'){ const B0 = R * aF(n - k + 1, i), I = B0 * i;
      return {given:giv, find:`the interest part of EMI number ${k}`, unit:'₹', ans:I, ansText:Rs(r2(I)), check:chkRs(I, {tol:0.011}),
        steps:base.concat([`Loan outstanding just before EMI ${k} = R·a(${n - k + 1}, i) = ${fix(B0, 2)}`, `Interest part = i × outstanding = ${d6(i)} × ${fix(B0, 2)} = ${fix(I, 4)}`, `Principal part = R − interest = ${fix(R - I, 2)}`, `Answer: <b>${Rs(r2(I))}</b>`])}; }
    return {given:giv, find:'EMI (reducing-balance method)', unit:'₹', ans:R, ansText:Rs(Rr), check:chkRs(R, {also}),
      steps:base.concat([`Check: the loan = PV of all EMIs = R·a(${n}, i) = ${mny(Rr)} × ${d6(aF(n, i))} ≈ ${mny(Rr * aF(n, i))}`], note ? [note] : [], [`Answer: <b>EMI = ${Rs(Rr)}</b>`])}; },
  emiYear({L, R, r, n, k, ask, also}){
    const i = r / 1200, a = aF(n - k, i), B = R * a, pr = L - B, in_ = k * R - pr, v = ask === 'prin' ? pr : in_;
    return {given:[`loan ${Rs(L)}, ${n / 12} years, ${r}% compounded monthly`, `EMI ${Rs(R)}`], find:ask === 'prin' ? `principal repaid in the first ${k} EMIs` : `interest paid in the first ${k} EMIs`, unit:'₹', ans:v, ansText:Rs(r2(v)), check:chkRs(v, {also}),
      steps:[`After ${k} payments, ${n - k} remain. Loan outstanding = PV of the remaining EMIs = R·a(${n - k}, i), i = ${d6(i)}`, `a(${n - k}, ${d6(i)}) = ${d6(a)} ⇒ outstanding = ${mny(R)} × ${d6(a)} = ${fix(B, 2)}`, `Principal repaid = ${mny(L)} − ${fix(B, 2)} = ${fix(pr, 2)}`, `Interest paid = total paid − principal = ${k} × ${mny(R)} − ${fix(pr, 2)} = ${mny(k * R)} − ${fix(pr, 2)} = ${fix(in_, 2)}`,
        'The book uses a(108, 0.0075) = 73.83916 (true value 73.83938) and prints ₹9,35,395, ₹64,605 and ₹87,411 — the method is right; both sets of figures are accepted', `Answer: <b>${Rs(r2(v))}</b>`]}; },
  cagr({SV, EV, n, y0, y1, also, note}){ const nn = n != null ? n : y1 - y0, q = EV / SV, rt = Math.pow(q, 1 / nn), g = (rt - 1) * 100;
    return {given:[`starting value SV = ${mny(SV)}${y0 != null ? ` (${y0})` : ''}`, `ending value EV = ${mny(EV)}${y1 != null ? ` (${y1})` : ''}`].concat(n != null ? [`n = ${n} years`] : []), find:'CAGR', unit:'%', ph:'e.g. 14.47', ans:g, ansText:`${fmt(g, 2)}%`, check:chkPc(g, {also}),
      steps:[].concat(y0 != null ? [`Only the first and last values count; n = gaps between them = ${y1} − ${y0} = ${nn} (not ${nn + 1}, the number of years listed)`] : [], [`EV/SV = ${mny(EV)} ÷ ${mny(SV)} = ${d6(q)}`, `(EV/SV)${sup(`1/${nn}`)} = (${d6(q)})${sup(`1/${nn}`)} = ${d6(rt)}`, `CAGR = [${d6(rt)} − 1] × 100 = ${fmt(g, 4)}%`], note ? [note] : [], [`Answer: <b>CAGR = ${fmt(g, 2)}%</b>`])}; },
  cagrEV({SV, g, n, also, note}){ const f = Math.pow(1 + g / 100, n), E = SV * f;
    return {given:[`SV = ${Rs(SV)}`, `CAGR ${g}%`, `${n} years`], find:'the ending value EV', unit:'₹', ans:E, ansText:Rs(r2(E)), check:chkRs(E, {also}),
      steps:[`CAGR rearranged: EV = SV(1 + CAGR)${sup('n')}`, `(1 + ${fmt(g / 100, 6)})${sup(n)} = ${d6(f)}`, `EV = ${mny(SV)} × ${d6(f)} = ${fix(E, 2)}`].concat(note ? [note] : [], [`Answer: <b>${Rs(r2(E))}</b>`])}; },
  cagrN({SV, EV, g}){ const q = EV / SV, ne = Math.log10(q) / Math.log10(1 + g / 100), k = Math.round(ne);
    return {given:[`SV = ${Rs(SV)}, EV = ${Rs(EV)}`, `CAGR = ${g}%`], find:'the number of years n', unit:'years', ph:'e.g. 6', ans:k, ansText:`${k} years`, check:chkN(k, 0.05),
      steps:[`EV = SV(1 + CAGR)${sup('n')} ⇒ (1 + ${fmt(g / 100, 6)})${sup('n')} = ${mny(EV)} ÷ ${mny(SV)} = ${d6(q)}`, `Take logs: n × log ${fmt(1 + g / 100, 6)} = log ${d6(q)}`, `n = ${fmt(Math.log10(q), 5)} ÷ ${fmt(Math.log10(1 + g / 100), 5)} = ${fmt(ne, 4)} ≈ ${k} (the CAGR was rounded, so n is not exactly whole)`, `Answer: <b>${k} years</b>`]}; },
  slm({C, add = [], S, n, ask = 'D', k, months, note}){
    const cost = C + add.reduce((s, x) => s + x[1], 0), D = (cost - S) / n, rate = D / cost * 100;
    const st = [add.length ? `Cost C = price + all costs to make it ready = ${mny(C)} + ${add.map(x => `${mny(x[1])} (${x[0]})`).join(' + ')} = ${mny(cost)}` : `Cost C = ${mny(cost)}`, `Annual depreciation D = (C − S) ÷ n = (${mny(cost)} − ${mny(S)}) ÷ ${n} = ${mny(cost - S)} ÷ ${n} = ${mny(D)}`];
    const g = [`asset ${Rs(C)}${add.length ? ' + ' + add.map(x => `${x[0]} ${Rs(x[1])}`).join(' + ') : ''}`, `scrap value ${Rs(S)}, useful life ${n} years`];
    if (ask === 'rate') return {given:g, find:'rate of depreciation (on cost)', unit:'%', ph:'e.g. 19', ans:rate, ansText:`${fmt(rate, 2)}% p.a.`, check:chkPc(rate), steps:st.concat([`Rate = D ÷ C × 100 = ${mny(D)} ÷ ${mny(cost)} × 100 = ${fmt(rate, 4)}%`, `Answer: <b>${fmt(rate, 2)}% p.a.</b>`])};
    if (ask === 'bv'){ const B = cost - k * D;
      return {given:g, find:`book value after ${k} years`, unit:'₹', ans:B, ansText:Rs(B), check:chkRs(B), steps:st.concat([`Accumulated depreciation after ${k} years = ${k} × ${mny(D)} = ${mny(k * D)}`, `Book value = C − kD = ${mny(cost)} − ${mny(k * D)} = ${mny(B)}`].concat(k === n ? ['At the end of its life the book value equals the scrap value S — not the cost'] : [], note ? [note] : []), [`Answer: <b>${Rs(B)}</b>`])}; }
    if (ask === 'part'){ const ch = D * months / 12;
      return {given:g.concat([`held ${months} months in the first accounting year`]), find:'depreciation for the first accounting year', unit:'₹', ans:ch, ansText:Rs(r2(ch)), check:chkRs(ch), steps:st.concat([`Date of purchase given and D is per annum ⇒ charge only for the ${months} months held`, `${mny(D)} × ${months}/12 = ${mny(ch)}`, `Answer: <b>${Rs(r2(ch))}</b> (book value at the year end ${Rs(cost - ch)})`])}; }
    return {given:g, find:'annual depreciation (straight-line)', unit:'₹', ans:D, ansText:Rs(r2(D)), check:chkRs(D), steps:st.concat([`Check: after ${n} years the book value is ${mny(cost)} − ${n} × ${mny(D)} = ${mny(cost - n * D)} = S ✓`, `Answer: <b>D = ${Rs(r2(D))} p.a.</b>`])}; },
  slmInv({cost, S, D, rate, n, ask}){
    if (ask === 'n'){ const v = (cost - S) / D;
      return {given:[`cost ${Rs(cost)}, scrap ${Rs(S)}`, `depreciation ${Rs(D)} a year`], find:'useful life n', unit:'years', ph:'e.g. 12', ans:v, ansText:`${fmt(v, 2)} years`, check:chkN(v, 0.01), steps:[`D = (C − S) ÷ n ⇒ n = (C − S) ÷ D`, `n = (${mny(cost)} − ${mny(S)}) ÷ ${mny(D)} = ${mny(cost - S)} ÷ ${mny(D)} = ${fmt(v, 4)}`, `Answer: <b>${fmt(v, 2)} years</b>`]}; }
    const d = cost * rate / 100, v = cost - n * d;
    return {given:[`cost ${Rs(cost)}, life ${n} years`, `depreciation ${rate}% of cost every year`], find:'scrap value S', unit:'₹', ans:v, ansText:Rs(r2(v)), check:chkRs(v), steps:[`D = ${rate}% of ${mny(cost)} = ${mny(d)} a year`, `Total depreciation in ${n} years = ${n} × ${mny(d)} = ${mny(n * d)}`, `S = C − nD = ${mny(cost)} − ${mny(n * d)} = ${mny(v)}`, `Answer: <b>${Rs(r2(v))}</b>`]}; },
  eff({r, m, cont = false}){ const e = cont ? Math.exp(r / 100) - 1 : Math.pow(1 + r / 100 / m, m) - 1, E = e * 100;
    return {given:[cont ? `${r}% p.a. compounded continuously` : `nominal ${r}% p.a. converted ${freq(m)}`], find:'the effective rate', unit:'%', ph:'e.g. 8.24', ans:E, ansText:`${fmt(E, 2)}%`, check:chkPc(E),
      steps:cont ? [`Continuous compounding: r<sub>eff</sub> = e${sup('r')} − 1`, `e${sup(fmt(r / 100, 4))} = ${d6(1 + e)}`, `r<sub>eff</sub> = ${d6(e)} = ${fmt(E, 4)}%`, `Answer: <b>${fmt(E, 2)}%</b>`]
        : [`r<sub>eff</sub> = (1 + r/m)${sup('m')} − 1 with r = ${fmt(r / 100, 4)}, m = ${m}`, `(1 + ${fmt(r / 100 / m, 6)})${sup(m)} = ${d6(1 + e)}`, `r<sub>eff</sub> = ${d6(e)} = ${fmt(E, 4)}%`, `Answer: <b>${fmt(E, 2)}%</b>`]}; },
  stock({F, q, brk = 0, sell = false, also, note}){ const u = sell ? q - brk : q + brk, v = u / 100 * F;
    return {given:[`stock of face value ${Rs(F)}`, `market price ${mny(q)} per ₹100${brk ? `, brokerage ${fmt(brk, 3)}%` : ''}`], find:sell ? 'cash realised on selling' : 'cash needed to buy', unit:'₹', ans:v, ansText:Rs(r2(v)), check:chkRs(v, {also}),
      steps:[brk ? `${sell ? 'Selling: brokerage is SUBTRACTED' : 'Buying: brokerage is ADDED'}: ₹100 of stock ${sell ? 'gives' : 'costs'} ${mny(q)} ${sell ? '−' : '+'} ${fmt(brk, 3)} = ${fmt(u, 3)}` : `₹100 of stock costs ₹${mny(q)}`, `${sell ? 'Cash' : 'Cost'} for ${Rs(F)} of stock = ${fmt(u, 3)}/100 × ${mny(F)} = ${mny(v)}`].concat(note ? [note] : [], [`Answer: <b>${Rs(r2(v))}</b>`])}; },
  syd({C, S = 0, n, note}){ const sum = n * (n + 1) / 2, W = C - S, d = Array.from({length:n}, (_, k) => W * (n - k) / sum); let acc = 0;
    return {given:[`cost ${Rs(C)}, scrap ${Rs(S)}, life ${n} years`], find:'depreciation for each year (sum-of-years-digits)', ph:'e.g. 4000, 3000, 2000, 1000', ans:NaN, check:chkNums(d), ansText:d.map(Rs).join(', '),
      steps:[`Sum of the digits 1 + 2 + … + ${n} = ${sum}; total depreciation C − S = ${mny(W)}`, ...d.map((x, k) => { acc += x; return `Year ${k + 1}: ${n - k}/${sum} × ${mny(W)} = ${mny(x)} (accumulated ${mny(acc)}, book value ${mny(C - acc)})`; }), ...(note ? [note] : []), `Answer: <b>${d.map(Rs).join(', ')}</b>`]}; },
  wdv({C, r, k, ask = 'bv', also, note}){ const f = 1 - r / 100, b1 = C * Math.pow(f, k - 1), b = C * Math.pow(f, k), v = ask === 'dep' ? b1 - b : b;
    return {given:[`cost ${Rs(C)}`, `depreciation ${r}% a year on the reducing (written-down) balance`], find:ask === 'dep' ? `depreciation for year ${k}` : `book (scrap) value after ${k} years`, unit:'₹', ans:v, ansText:Rs(r2(v)), check:chkRs(v, {also}),
      steps:(ask === 'dep' ? [`Book value after ${k - 1} years = C(1 − r)${sup(k - 1)} = ${mny(C)} × ${pwr(f, k - 1)} = ${mny(C)} × ${d6(Math.pow(f, k - 1))} = ${fix(b1, 2)}`, `Book value after ${k} years = ${mny(C)} × ${d6(Math.pow(f, k))} = ${fix(b, 2)}`, `Depreciation for year ${k} = ${fix(b1, 2)} − ${fix(b, 2)} = ${fix(v, 2)} (= ${r}% of ${fix(b1, 2)})`]
        : [`S = C(1 − r)${sup('n')} = ${mny(C)} × ${pwr(f, k)}`, `${pwr(f, k)} = ${d6(Math.pow(f, k))}`, `S = ${fix(v, 2)}`]).concat(note ? [note] : [], [`Answer: <b>${Rs(r2(v))}</b>`])}; },
};

/* ---------- examples: every book example and exercise question (+ a few from the Notes) ---------- */
const C = (find, ans, steps, o = {}) => ({tpl:T.custom, p:Object.assign({given:o.given || [], find, ans, ansText:o.ansText || String(ans), steps}, o)});
const NP = 'Notes practice';
const EX = [
 {id:'pe1', topic:'perp', src:'Book Ex 1', q:'₹60 is paid at the end of every 6 months for ever. Money is worth 4% compounded semi-annually. Find the present value.', tpl:T.perp, p:{R:60, r:4, m:2}},
 {id:'pe2', topic:'perp', src:'Book Ex 2', q:'At 6% converted quarterly, find the present value of a perpetuity of ₹600 paid at the end of each quarter.', tpl:T.perp, p:{R:600, r:6, m:4}},
 {id:'pe3', topic:'perp', src:'Book Ex 3', q:'At what rate converted semi-annually is the present value of a perpetuity of ₹450 (end of every 6 months) equal to ₹20,000?', tpl:T.perp, p:{R:450, P:20000, m:2, ask:'r'}},
 {id:'pe4', topic:'perp', src:'Book Ex 4', q:'How much money is needed to endow a lecture series costing ₹2,500 at the beginning of each year for ever, if money is worth 3% compounded annually?', tpl:T.perp, p:{R:2500, r:3, m:1, due:true}},
 {id:'pe5', topic:'perp', src:'Book Ex 5', q:'The present value of a perpetual income of ₹x at the end of every 6 months is ₹40,000. Find x if money is worth 6% compounded semi-annually.', tpl:T.perp, p:{P:40000, r:6, m:2, ask:'R'}},
 {id:'pe6', topic:'perp', src:'Exercise 7.1 Q1', q:'₹80 at the end of every 6 months for ever; money worth 4% compounded semi-annually. Present value?', tpl:T.perp, p:{R:80, r:4, m:2}},
 {id:'pe7', topic:'perp', src:'Exercise 7.1 Q2', q:'₹1,800 at the end of every quarter for ever; money worth 5% compounded quarterly. Present value?', tpl:T.perp, p:{R:1800, r:5, m:4}},
 {id:'pe8', topic:'perp', src:'Exercise 7.1 Q3', q:'The cash equivalent of a perpetuity of ₹300 at the end of each quarter is ₹24,000. Find the rate of interest compounded quarterly.', tpl:T.perp, p:{R:300, P:24000, m:4, ask:'r'}},
 {id:'pe9', topic:'perp', src:'Exercise 7.1 Q4', q:'Present value of a perpetuity of ₹780 paid at the beginning of each year, money worth 6% effective?', tpl:T.perp, p:{R:780, r:6, m:1, due:true}},
 {id:'pe10', topic:'perp', src:'Exercise 7.1 Q5', q:'The present value of a perpetual income of ₹x at the end of every 6 months is ₹36,000. Find x at 6% compounded semi-annually.', tpl:T.perp, p:{P:36000, r:6, m:2, ask:'R'}},
 {id:'pe11', topic:'perp', src:NP, q:'Alumni want to give a ₹12,000 scholarship every year for ever, the first one TODAY. Money earns 6% p.a. How much must they deposit?', tpl:T.perp, p:{R:12000, r:6, m:1, due:true}},
 {id:'pe12', topic:'perp', src:NP, q:'Which is worth more today: ₹1,00,000 cash, or ₹4,500 at the end of every half-year for ever (money worth 8% compounded semi-annually)? Find the present value of the perpetuity.', tpl:T.perp, p:{R:4500, r:8, m:2}},

 {id:'sf1', topic:'sink', src:'Book Ex 6', q:'A company needs ₹1,00,000 to repay a debt in 4 years. Deposits at the end of every year earn 18% p.a. Find each annual deposit.', tpl:T.sink, p:{A:100000, r:18, m:1, t:4, also:[19173.25], note:'The book rounds s(4, 0.18) to 5.2156 and prints ₹19,173.25 — only rounding, so it is accepted too'}},
 {id:'sf2', topic:'sink', src:'Book Ex 7', q:'A ₹40,000 machine will have a salvage value of ₹4,000 after 10 years; a new one will then cost ₹52,000. Equal deposits at the end of each year earn 7% compounded annually. Find each deposit.', tpl:T.sink, p:{newCost:52000, scrap:4000, r:7, m:1, t:10}},
 {id:'sf3', topic:'sink', src:'Book Ex 8', q:'₹1,00,000 is needed after 10 years for a son\'s studies. How much should be saved at the BEGINNING of each year at 12% compounded annually?', tpl:T.sink, p:{A:100000, r:12, m:1, t:10, due:true}},
 {id:'sf4', topic:'sink', src:'Exercise 7.1 Q6', q:'You need ₹20,000 for your daughter\'s education in 10 years. How much must you set aside each quarter at 6% compounded quarterly?', tpl:T.sink, p:{A:20000, r:6, m:4, t:10, note:'📕 The book key prints ₹373.60, which needs (1.015)<sup>40</sup> ≈ 1.8030; the true value is 1.814018. Even beginning-of-quarter deposits give ₹363.10. Correct: ₹368.54'}},
 {id:'sf5', topic:'sink', src:'Exercise 7.1 Q7', q:'A sinking fund must hold ₹1,00,000 at the end of 25 years. How much should be kept aside each year if it earns 4% p.a.?', tpl:T.sink, p:{A:100000, r:4, m:1, t:25, note:'📕 The book key prints ₹2,408.19, from (1.04)<sup>25</sup> taken as about 2.6610 (true 2.665836). Correct: ₹2,401.20'}},
 {id:'sf6', topic:'sink', src:'Exercise 7.1 Q8', q:'A machine costs ₹1,00,000, life 12 years, scrap ₹5,000. A sinking fund (deposits at the end of each year, 5% effective) is to replace it by a new one of the same cost. Find each deposit.', tpl:T.sink, p:{newCost:100000, scrap:5000, r:5, m:1, t:12, also:[5968.8], note:'The book key prints ₹5,968.8 from a shortened table value of s(12, 0.05) — only rounding, so it is accepted too'}},
 {id:'sf7', topic:'sink', src:'Exercise 7.1 Q9', q:'A ₹50,000 machine is replaced after 10 years; salvage ₹5,000; the new one costs the same. Equal deposits at the end of each quarter earn 8% compounded quarterly. Find each deposit.', tpl:T.sink, p:{newCost:50000, scrap:5000, r:8, m:4, t:10}},
 {id:'sf8', topic:'sink', src:NP, q:'A company must repay ₹10,00,000 of debentures after 5 years. Deposits at the end of every half-year earn 8% p.a. compounded half-yearly. Find each deposit.', tpl:T.sink, p:{A:1000000, r:8, m:2, t:5}},
 {id:'sf9', topic:'sink', src:NP, q:'₹2,000 is put into a sinking fund at the end of every quarter for 2 years at 8% p.a. compounded quarterly. How much does the fund hold at the end?', tpl:T.sinkA, p:{R:2000, r:8, m:4, t:2}},

 {id:'bo1', topic:'bond', src:'Book Ex 9', q:'Find the purchase price of a ₹600, 8% bond, coupons paid semi-annually, redeemable at par in 5 years, to yield 8% compounded semi-annually.', tpl:T.bond, p:{F:600, c:8, m:2, t:5, y:8}},
 {id:'bo2', topic:'bond', src:'Book Ex 10', q:'A ₹2,000, 8% bond (annual coupons) is redeemable after 10 years at 105. Find the purchase price to yield 10% effective.', tpl:T.bond, p:{F:2000, c:8, m:1, t:10, red:105, y:10, also:[1792], note:'The book\'s working prints (1.01)<sup>−10</sup> for (1.1)<sup>−10</sup> and cuts a(10, 0.1) to 6.14, giving ₹1,792 — rounding only, accepted too'}},
 {id:'bo3', topic:'bond', src:'Book Ex 11', q:'A bond has a 10% annual coupon, par value ₹2,000 and 5 years to maturity. The YTM is 11%. Find the value of the bond.', tpl:T.bond, p:{F:2000, c:10, m:1, t:5, y:11, note:'📕 The book\'s working reaches ₹1,926.08, then its last line says ₹1,927 — a slip; the value is ₹1,926.08'}},
 {id:'bo4', topic:'bond', src:'Exercise 7.2 Q1', q:'Face value ₹1,000, redeemable at par in 15 years, nominal (coupon) rate 10% p.a. Find the price to yield 8% effective.', tpl:T.bond, p:{F:1000, c:10, m:1, t:15, y:8}},
 {id:'bo5', topic:'bond', src:'Exercise 7.2 Q2', q:'Face value ₹1,000, redeemable after 12 years at a 15% premium, annual interest 8%. Find the purchase price to yield 10% p.a. effective.', tpl:T.bond, p:{F:1000, c:8, m:1, t:12, red:115, y:10}},
 {id:'bo6', topic:'bond', src:'Exercise 7.2 Q3', q:'A 5-year bond of ₹1,00,000 at par has a 12% p.a. coupon paid semi-annually. The investor\'s minimum yield is 6.75%. Find the fair value.', tpl:T.bond, p:{F:100000, c:12, m:2, t:5, y:6.75, note:'📕 The book key prints ₹94,671: it used 6.75% as the rate per HALF-year (13.5% a year). A yield below the 12% coupon cannot give a price below par. Correct: ₹1,21,969.29'}},
 {id:'bo7', topic:'bond', src:'Exercise 7.2 Q4', q:'A bond of face value ₹1,000 matures in 10 years; coupon 5% p.a. paid semi-annually. Its price is ₹950. Find its YTM.', tpl:T.ytm, p:{F:1000, c:5, m:2, t:10, P:950}},
 {id:'bo8', topic:'bond', src:'Exercise 7.2 Q5', q:'Face value ₹1,000, matures in 10 years, nominal rate 11% p.a. paid annually. Find the price to yield 8% effective.', tpl:T.bond, p:{F:1000, c:11, m:1, t:10, y:8, also:[1201.2], note:'The book key prints ₹1,201.20 — a rounding slip in the last figure, accepted too'}},
 {id:'bo9', topic:'bond', src:'Exercise 7.2 Q6', q:'Coupon 10% paid annually, par value ₹1,000, 5 years to maturity, YTM 11%. Find the value of the bond.', tpl:T.bond, p:{F:1000, c:10, m:1, t:5, y:11, note:'📕 The key has no line 6; the "₹963" printed on its line 5 is this answer'}},
 {id:'bo10', topic:'bond', src:NP, q:'A ₹5,000 bond pays a 6% p.a. coupon half-yearly and is redeemable at par in 4 years. Find its value to yield 8% p.a. compounded half-yearly.', tpl:T.bond, p:{F:5000, c:6, m:2, t:4, y:8}},
 {id:'bo11', topic:'bond', src:NP, q:'A ₹1,000 bond with a 9% coupon sells for ₹900. Find its current yield.', tpl:T.cy, p:{F:1000, c:9, P:900}},
 {id:'bo12', topic:'bond', src:NP, q:'A ₹1,000 bond, 8% annual coupon, 3 years to maturity, sells for ₹950. Find its YTM by trial.', tpl:T.ytm, p:{F:1000, c:8, m:1, t:3, P:950}},

 {id:'em1', topic:'emi', src:'Book Ex 12', q:'Mr X takes a loan of ₹2,00,000 at 10% p.a. for 5 years. Find the EMI by the flat-rate method.', tpl:T.flat, p:{P:200000, r:10, t:5}},
 {id:'em2', topic:'emi', src:'Book Ex 13 (i)', q:'A house costs ₹10,00,000; down payment ₹2,00,000. The balance is amortized at 9% p.a. compounded monthly for 25 years. Find the monthly payment.', tpl:T.emi, p:{P:1000000, down:200000, r:9, t:25}},
 {id:'em3', topic:'emi', src:'Book Ex 13 (ii)', q:'For the house loan above (₹8,00,000 at 9% compounded monthly, 25 years), find the total interest paid.', tpl:T.emi, p:{P:1000000, down:200000, r:9, t:25, ask:'int'}},
 {id:'em4', topic:'emi', src:'Book Ex 14 (i)', q:'Mr M borrows ₹10,00,000 for 10 years at 9% compounded monthly; the bank\'s EMI is ₹12,668. How much principal does he repay in the first year?', tpl:T.emiYear, p:{L:1000000, R:12668, r:9, n:120, k:12, ask:'prin', also:[64605, 64605.52]}},
 {id:'em5', topic:'emi', src:'Book Ex 14 (ii)', q:'Same loan (₹10,00,000, 10 years, 9% monthly, EMI ₹12,668). How much interest does he pay in the first year?', tpl:T.emiYear, p:{L:1000000, R:12668, r:9, n:120, k:12, ask:'int', also:[87411, 87410.48]}},
 {id:'em6', topic:'emi', src:'Exercise 7.3 Q1', q:'Mohan borrows ₹5,00,000 at 8% p.a. for 6 years. Find the EMI by the flat-rate method.', tpl:T.flat, p:{P:500000, r:8, t:6}},
 {id:'em7', topic:'emi', src:'Exercise 7.3 Q2', q:'XYZ company borrows ₹3,00,000 at 7% p.a. for 4 years. Find the EMI by the reducing-balance method.', tpl:T.emi, p:{P:300000, r:7, t:4, note:'📕 The book key prints ₹7,179 — what you get by cutting 0.07/12 to 0.0058 (₹7,178.31). Keep i unrounded: ₹7,183.87'}},
 {id:'em8', topic:'emi', src:'Exercise 7.3 Q3', q:'Rajesh borrows ₹6,00,000 at 9% p.a. for 5 years. Find the EMI by the reducing-balance method.', tpl:T.emi, p:{P:600000, r:9, t:5}},
 {id:'em9', topic:'emi', src:'Exercise 7.3 Q4 (i)', q:'A home loan of ₹1,50,000 is amortized over 10 years at 12% compounded monthly. Find the monthly payment.', tpl:T.emi, p:{P:150000, r:12, t:10, also:[2152.42], note:'The book key prints ₹2,152.42 from a rounded table factor — accepted too'}},
 {id:'em10', topic:'emi', src:'Exercise 7.3 Q4 (ii)', q:'Same loan (₹1,50,000, 10 years, 12% compounded monthly). Find the total interest paid.', tpl:T.emi, p:{P:150000, r:12, t:10, ask:'int', note:'📕 The book key prints ₹1,08,290.4 (= 120 × 2,152.42 − 1,50,000); with the correct EMI ₹2,152.06 the interest is ₹1,08,247.20'}},
 {id:'em11', topic:'emi', src:'Exercise 7.3 Q5 (i)', q:'A house costs ₹12,00,000; down payment ₹2,50,000; the balance is amortized at 9% p.a. compounded monthly for 20 years. Find the monthly payment.', tpl:T.emi, p:{P:1200000, down:250000, r:9, t:20, note:'📕 The book key prints ₹8,547.20, which does not fit its own interest figure (240 × 8,547.20 − 9,50,000 = 11,01,328). Correct: ₹8,547.40'}},
 {id:'em12', topic:'emi', src:'Exercise 7.3 Q5 (ii)', q:'Same house loan (₹9,50,000 at 9% compounded monthly, 20 years). Find the total interest paid.', tpl:T.emi, p:{P:1200000, down:250000, r:9, t:20, ask:'int'}},
 {id:'em13', topic:'emi', src:NP, q:'₹5,00,000 is borrowed at 9% compounded monthly for 10 years. How much of the loan is still outstanding after 3 years (36 EMIs)?', tpl:T.emi, p:{P:500000, r:9, t:10, ask:'bal', k:36}},
 {id:'em14', topic:'emi', src:NP, q:'₹30,000 is borrowed at 12% p.a. compounded monthly and repaid in 6 EMIs (half a year). How much of the 2nd EMI is interest?', tpl:T.emi, p:{P:30000, r:12, t:0.5, ask:'intk', k:2}},

 {id:'cg1', topic:'cagr', src:'Book Ex 19', q:'An investment of ₹10,000 grows to ₹60,000 in 4 years. Find the CAGR.', tpl:T.cagr, p:{SV:10000, EV:60000, n:4, also:[56.5], note:'The book cuts 56.508% to 56.50% — accepted too'}},
 {id:'cg2', topic:'cagr', src:'Book Ex 20', q:'Unit sales: 2012 – 53,000; 2013 – 60,786; 2014 – 73,450; 2015 – 86,000; 2016 – 1,05,000. Find the CAGR.', tpl:T.cagr, p:{SV:53000, EV:105000, y0:2012, y1:2016, also:[18.63], note:'The middle years do not enter the formula. The book cuts 18.639% to 18.63% — accepted too'}},
 {id:'cg3', topic:'cagr', src:'Book Ex 21', q:'₹15,000 put in a mutual fund became ₹25,000 at a CAGR of 8.88%. For how many years was it invested?', tpl:T.cagrN, p:{SV:15000, EV:25000, g:8.88}},
 {id:'cg4', topic:'cagr', src:'Exercise 7.5 Q1', q:'An investment grows from ₹5,000 to ₹25,000 in 4 years. Find the CAGR.', tpl:T.cagr, p:{SV:5000, EV:25000, n:4}},
 {id:'cg5', topic:'cagr', src:'Exercise 7.5 Q2', q:'An investment grows from ₹2,000 to ₹18,000 in 3 years. Find the CAGR.', tpl:T.cagr, p:{SV:2000, EV:18000, n:3}},
 {id:'cg6', topic:'cagr', src:'Exercise 7.5 Q3', q:'Revenue (₹): 2015 – 3,00,000; 2016 – 3,50,000; 2017 – 4,00,000; 2018 – 4,50,000. Find the CAGR.', tpl:T.cagr, p:{SV:300000, EV:450000, y0:2015, y1:2018, note:'With n = 4 (counting the years listed) you would get a wrong 10.67%'}},
 {id:'cg7', topic:'cagr', src:'Exercise 7.5 Q4', q:'Mr Kumar invested ₹20,000 in 2014 for 5 years at a CAGR of 11.84%. Find the end balance.', tpl:T.cagrEV, p:{SV:20000, g:11.84, n:5, also:[35000], note:'The book key rounds this to ₹35,000 — accepted too'}},
 {id:'cg8', topic:'cagr', src:'Exercise 7.5 Q5', q:'Mr Naresh bought 200 shares at ₹100 each in 2015 and sold them for ₹30,000, a CAGR of 22.47%. For how many years did he hold them?', tpl:T.cagrN, p:{SV:20000, EV:30000, g:22.47}},
 {id:'cg9', topic:'cagr', src:NP, q:'₹10,000 rises 50% in year 1 and falls 50% in year 2. The average annual growth rate is 0%. Find the CAGR (it may be negative).', ...C('CAGR', -13.397459621556135, ['Values: 10,000 → 15,000 → 7,500 (the fall is 50% of the BIGGER amount)', 'AAGR = (50 + (−50)) ÷ 2 = 0% — it ignores compounding', 'CAGR = [(7,500 ÷ 10,000)<sup>1/2</sup> − 1] × 100 = [0.866025 − 1] × 100 = −13.3975%', 'The investor really lost ₹2,500, so the CAGR tells the truth; the AAGR overstates growth', 'Answer: <b>CAGR = −13.40%</b>'], {unit:'%', ph:'e.g. -13.4', ansText:'−13.40%', check:chkPc(-13.397459621556135)})},
 {id:'cg10', topic:'cagr', src:NP, q:'A shop\'s sales are ₹40,00,000 and are expected to grow at a CAGR of 12%. Expected sales after 3 years?', tpl:T.cagrEV, p:{SV:4000000, g:12, n:3}},

 {id:'dp1', topic:'dep', src:'Book Ex 26', q:'On 1 April 2020 Ram bought machinery for ₹40,000 and spent ₹5,000 on its erection. Life 10 years, scrap ₹5,000. Find the depreciation for the year ending 31 March 2021 (straight-line).', tpl:T.slm, p:{C:40000, add:[['erection', 5000]], S:5000, n:10}},
 {id:'dp2', topic:'dep', src:'Book Ex 27', q:'A machine costing ₹30,000 has a useful life of 4 years and a scrap value of ₹4,000. Find the annual depreciation (straight-line).', tpl:T.slm, p:{C:30000, S:4000, n:4}},
 {id:'dp3', topic:'dep', src:'Book Ex 27 (schedule)', q:'For the same machine (₹30,000, 4 years, scrap ₹4,000), what is the book value at the end of year 3?', tpl:T.slm, p:{C:30000, S:4000, n:4, ask:'bv', k:3}},
 {id:'dp4', topic:'dep', src:'Exercise 7.7 Q1', q:'A machine costing ₹30,000 has a useful life of 13 years and a final scrap value of ₹4,000. Annual depreciation by the straight-line method?', tpl:T.slm, p:{C:30000, S:4000, n:13}},
 {id:'dp5', topic:'dep', src:'Exercise 7.7 Q2', q:'An asset costing ₹15,000 has a useful life of 5 years and a scrap value of ₹3,000. Annual depreciation by the straight-line method?', tpl:T.slm, p:{C:15000, S:3000, n:5}},
 {id:'dp6', topic:'dep', src:'Exercise 7.7 Q6 (i)', q:'A firm bought machinery for ₹7,40,000 on 1 April 2018 and spent ₹60,000 on installation. Life 5 years, scrap ₹40,000. Find the annual depreciation.', tpl:T.slm, p:{C:740000, add:[['installation', 60000]], S:40000, n:5}},
 {id:'dp7', topic:'dep', src:'Exercise 7.7 Q6 (ii)', q:'Same machinery (₹7,40,000 + installation ₹60,000, scrap ₹40,000, 5 years). Find the rate of depreciation.', tpl:T.slm, p:{C:740000, add:[['installation', 60000]], S:40000, n:5, ask:'rate'}},
 {id:'dp8', topic:'dep', src:'Exercise 7.7 Q7', q:'Shiv &amp; Co. bought a mobile phone for ₹21,000 on 1 April 2019. Life 10 years, residual value ₹1,000. Annual depreciation by the linear method?', tpl:T.slm, p:{C:21000, S:1000, n:10}},
 {id:'dp9', topic:'dep', src:'Exercise 7.7 Q8 (i)', q:'On 1 April 2015 Dreams Ltd bought an AC for ₹3,00,000, paying ₹21,000 freight, ₹3,000 carriage and ₹6,000 installation. Scrap ₹30,000 after 4 years. Annual depreciation (linear)?', tpl:T.slm, p:{C:300000, add:[['freight', 21000], ['carriage', 3000], ['installation', 6000]], S:30000, n:4}},
 {id:'dp10', topic:'dep', src:'Exercise 7.7 Q8 (ii)', q:'Same AC (total cost ₹3,30,000, scrap ₹30,000, 4 years). What is its value after four years?', tpl:T.slm, p:{C:300000, add:[['freight', 21000], ['carriage', 3000], ['installation', 6000]], S:30000, n:4, ask:'bv', k:4, note:'📕 The book key prints ₹3,30,000 — that is the total cost, not the value after four years'}},
 {id:'dp11', topic:'dep', src:NP, q:'A machine is bought on 1 October 2024 for ₹1,80,000 with ₹20,000 installation; life 8 years, scrap ₹8,000; accounts close on 31 March. Depreciation for 2024-25?', tpl:T.slm, p:{C:180000, add:[['installation', 20000]], S:8000, n:8, ask:'part', months:6}},
 {id:'dp12', topic:'dep', src:NP, q:'An asset costs ₹60,000; scrap ₹6,000; straight-line depreciation is ₹4,500 a year. Find its useful life.', tpl:T.slmInv, p:{cost:60000, S:6000, D:4500, ask:'n'}},

 {id:'ef1', topic:'eff', src:'Book Ex 15', q:'A lender deducts ₹200 as interest when lending ₹2,000 for 6 months. Find the effective rate of interest.', ...C('effective rate', 23.456790123456805, ['The borrower really gets ₹1,800, and pays ₹200 interest on it for 6 months', 'i = 200 ÷ 1,800 = 1/9 per half-year', 'r<sub>eff</sub> = (1 + 1/9)<sup>2</sup> − 1 = (10/9)<sup>2</sup> − 1 = 19/81 = 0.234568', 'The book cuts this to 23.45%', 'Answer: <b>23.46%</b>'], {unit:'%', ph:'e.g. 23.46', ansText:'23.46%', check:chkPc(23.456790123456805)})},
 {id:'ef2', topic:'eff', src:'Book Ex 16', q:'What effective rate is equivalent to a nominal 8% converted quarterly?', tpl:T.eff, p:{r:8, m:4}},
 {id:'ef3', topic:'eff', src:'Book Ex 17', q:'Which is better: (a) 10% p.a. compounded semi-annually or (b) 9.5% p.a. compounded continuously?', ...C('better option', NaN, ['(a) r<sub>eff</sub> = (1.05)<sup>2</sup> − 1 = 10.25%', '(b) r<sub>eff</sub> = e<sup>0.095</sup> − 1 = 0.099659 = 9.97% (the book prints 9.96%)', '10.25% > 9.97%', 'Answer: <b>(a) 10% compounded semi-annually</b>'], {check:chkOpt('a'), ph:'a or b', ansText:'(a)'})},
 {id:'ef4', topic:'eff', src:'Book Ex 18 (i)', q:'Effective rate for a nominal 6% compounded semi-annually?', tpl:T.eff, p:{r:6, m:2}},
 {id:'ef5', topic:'eff', src:'Book Ex 18 (ii)', q:'Effective rate for a nominal 6% compounded quarterly?', tpl:T.eff, p:{r:6, m:4}},
 {id:'ef6', topic:'eff', src:'Book Ex 18 (iii)', q:'Effective rate for a nominal 6% compounded continuously?', tpl:T.eff, p:{r:6, cont:true}},
 {id:'ef7', topic:'eff', src:'Exercise 7.4 Q1', q:'Effective annual rate equivalent to 5% p.a. compounded quarterly?', tpl:T.eff, p:{r:5, m:4}},
 {id:'ef8', topic:'eff', src:'Exercise 7.4 Q2', q:'Which is the better investment: (a) 3% p.a. compounded monthly or (b) 3.1% p.a. compounded quarterly?', ...C('better option', NaN, ['(a) (1 + 0.03/12)<sup>12</sup> − 1 = (1.0025)<sup>12</sup> − 1 = 3.04%', '(b) (1 + 0.031/4)<sup>4</sup> − 1 = (1.00775)<sup>4</sup> − 1 = 3.14%', 'Compare the effective rates: 3.14% > 3.04%', 'Answer: <b>(b) 3.1% compounded quarterly</b>'], {check:chkOpt('b'), ph:'a or b', ansText:'(b)'})},
 {id:'ef9', topic:'eff', src:'Exercise 7.4 Q3', q:'What effective rate is equivalent to a nominal 8% converted quarterly?', tpl:T.eff, p:{r:8, m:4}},
 {id:'ef10', topic:'eff', src:'Exercise 7.4 Q4', q:'To what amount will ₹12,000 grow in 12 years at an effective rate of 5%?', ...C('amount', 21550.275912265563, ['"Effective" = compounded once a year: A = P(1 + i)<sup>n</sup>', '(1.05)<sup>12</sup> = 1.795856', 'A = 12,000 × 1.795856 = 21,550.28', '📕 The book key prints "₹21,560 approximately"; the amount is ₹21,550.28', 'Answer: <b>₹21,550.28</b>'], {unit:'₹', ansText:'₹21,550.28', check:chkRs(21550.275912265563)})},
 {id:'ef11', topic:'eff', src:'Exercise 7.4 Q5', q:'Which yields more: (a) 8% effective or (b) 7.8% compounded semi-annually?', ...C('better option', NaN, ['(b) (1.039)<sup>2</sup> − 1 = 7.95%', '(a) is 8% already', '8% > 7.95%', 'Answer: <b>(a) 8% effective</b>'], {check:chkOpt('a'), ph:'a or b', ansText:'(a)'})},

 {id:'st1', topic:'stock', src:'Book Ex 22 (i)', q:'Find the cost of ₹7,200 of 8% stock at 90.', tpl:T.stock, p:{F:7200, q:90}},
 {id:'st2', topic:'stock', src:'Book Ex 22 (ii)', q:'Find the cost of ₹4,500 of 8.5% stock at 4 premium.', tpl:T.stock, p:{F:4500, q:104}},
 {id:'st3', topic:'stock', src:'Book Ex 22 (iii)', q:'Find the cost of ₹6,400 of 10% stock at 15 discount.', tpl:T.stock, p:{F:6400, q:85}},
 {id:'st4', topic:'stock', src:'Book Ex 23', q:'Which is the better investment: (a) 7.5% stock at 105 or (b) 6.5% stock at 94?', ...C('better option', NaN, ['Invest the same sum in each: ₹105 × 94 = ₹9,870', '(a) income = 7.5/105 × 9,870 = ₹705', '(b) income = 6.5/94 × 9,870 = ₹682.50', 'Answer: <b>(a) 7.5% stock at 105</b>'], {check:chkOpt('a'), ph:'a or b', ansText:'(a)'})},
 {id:'st5', topic:'stock', src:'Book Ex 24', q:'Find the cost of 96 shares of ₹10 each at ¾ discount, brokerage ¼ per share.', ...C('cost', 912, ['Cost of one share = 10 − ¾ + ¼ = ₹9.50 (brokerage added when buying)', 'Cost of 96 shares = 96 × 9.50', 'Answer: <b>₹912</b>'], {unit:'₹', ansText:'₹912', check:chkRs(912)})},
 {id:'st6', topic:'stock', src:'Book Ex 25', q:'A man sells ₹5,000 of 12% stock at 156 and invests the money partly in 8% stock at 90 and partly in 9% stock at 108. His income rises by ₹70. How much went into each stock?', ...C('the two investments', NaN, ['Sale proceeds = 156/100 × 5,000 = ₹7,800; old income = 12% of 5,000 = ₹600', 'Invest s in 8% at 90 and 7,800 − s in 9% at 108: income = 8s/90 + 9(7,800 − s)/108 = 600 + 70', 's(8/90 − 1/12) = 670 − 650 = 20 ⇒ s/180 = 20 ⇒ s = 3,600', 'Answer: <b>₹3,600 in the 8% stock and ₹4,200 in the 9% stock</b>'], {check:chkNums([3600, 4200]), ph:'e.g. 3600, 4200', ansText:'₹3,600, ₹4,200'})},
 {id:'st7', topic:'stock', src:'Exercise 7.6 Q1', q:'Find the cash required to buy ₹3,200 of 7½% stock at 107 (brokerage ½%).', tpl:T.stock, p:{F:3200, q:107, brk:0.5}},
 {id:'st8', topic:'stock', src:'Exercise 7.6 Q2', q:'Find the cash realised by selling ₹2,440 of 9.5% stock at 4 discount (brokerage ¼%).', tpl:T.stock, p:{F:2440, q:96, brk:0.25, sell:true, note:'📕 The book key prints ₹2,298 = 95.75% of ₹2,400: it used ₹2,400 of stock, not the ₹2,440 in the question'}},
 {id:'st9', topic:'stock', src:'Exercise 7.6 Q3', q:'Which is the better investment: (a) 11% stock at 143 or (b) 9¾% stock at 117?', ...C('better option', NaN, ['Return on money invested: (a) 11/143 = 7.69%; (b) 9.75/117 = 8.33%', 'Or invest 143 × 117 = ₹16,731 in each: incomes ₹1,287 and ₹1,394.25', 'Answer: <b>(b) 9¾% stock at 117</b>'], {check:chkOpt('b'), ph:'a or b', ansText:'(b)'})},
 {id:'st10', topic:'stock', src:'Exercise 7.6 Q4', q:'88 shares of ₹25 each are bought at ₹5 premium, brokerage ¼ per share, dividend 7½% p.a. Find the income and the rate of return on the investment.', ...C('income, rate of return', NaN, ['Dividend is on the face value: 88 × 25 × 7.5% = ₹165', 'Cost of one share = 25 + 5 + ¼ = ₹30.25; investment = 88 × 30.25 = ₹2,662', 'Rate of return = 165 ÷ 2,662 × 100 = 6.198%', 'Answer: <b>income ₹165; return 6.2%</b>'], {check:chkNums([165, 6.198347107438017]), ph:'e.g. 165, 6.2', ansText:'₹165, 6.2%'})},
 {id:'st11', topic:'stock', src:'Exercise 7.6 Q5', q:'A man buys ₹25 shares paying a 9% dividend; his money earns 10% on the investment. At what price did he buy each share?', ...C('price per share', 22.5, ['Dividend per share = 9% of ₹25 = ₹2.25', 'This is 10% of the price paid: price = 2.25 ÷ 0.10', 'Answer: <b>₹22.50</b>'], {unit:'₹', ansText:'₹22.50', check:chkRs(22.5)})},

 {id:'dd1', topic:'dep2', src:'Book Ex 28', q:'An asset costing ₹10,000 has a life of 4 years and no scrap value. Find each year\'s depreciation by the sum-of-years-digits method.', tpl:T.syd, p:{C:10000, S:0, n:4, note:'📕 The table in the book prints 3,000 for year 3; 2/10 × 10,000 = 2,000 (its accumulated column, 9,000, agrees)'}},
 {id:'dd2', topic:'dep2', src:'Book Ex 29 (i)', q:'A machine costing ₹50,000 depreciates at a constant 8% (reducing balance). Find the depreciation for the 8th year.', tpl:T.wdv, p:{C:50000, r:8, k:8, ask:'dep'}},
 {id:'dd3', topic:'dep2', src:'Book Ex 29 (ii)', q:'Same machine (₹50,000, 8% reducing balance), life 10 years. Find its scrap value.', tpl:T.wdv, p:{C:50000, r:8, k:10}},
 {id:'dd4', topic:'dep2', src:'Exercise 7.7 Q3', q:'Machinery costing ₹10,000, life 4 years, scrap nil. Annual depreciation by the sum-of-years-digits method?', tpl:T.syd, p:{C:10000, S:0, n:4}},
 {id:'dd5', topic:'dep2', src:'Exercise 7.7 Q4', q:'A machine with a life of 15 years costs ₹40,000. Find its scrap value if it is depreciated at a constant 10% p.a.', tpl:T.wdv, p:{C:40000, r:10, k:15, note:'📕 The book key prints ₹8,224; (0.9)<sup>15</sup> = 0.205891 gives ₹8,235.65'}},
 {id:'dd6', topic:'dep2', src:'Exercise 7.7 Q5', q:'A machine costing ₹5,000 depreciates at a constant 5%. Find the depreciation for the 5th year.', tpl:T.wdv, p:{C:5000, r:5, k:5, ask:'dep', also:[203.5], note:'The book key prints ₹203.50 from a rounded power of 0.95 — accepted too'}},
];
const TOPICS = {perp:'Perpetuity', sink:'Sinking fund', bond:'Bonds & YTM', emi:'EMI', cagr:'CAGR', dep:'Linear depreciation', eff:'Effective rate (extra)', stock:'Stocks & shares (extra)', dep2:'Other depreciation methods (extra)'};

/* ---------- generators: "+ random problem" for every topic ---------- */
const RATES = [[4, 2], [5, 4], [6, 2], [6, 4], [8, 2], [8, 4], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [9, 12], [12, 12], [10, 1], [12, 4]];
const GEN = {
  perp(){ const [r, m] = pick(RATES), i = r / 100 / m, x = Math.random();
    if (x < 0.15){ const P = rnd(2, 60) * 5000, R = r2(P * i); return {q:`A perpetuity of ₹${mny(R)} at the end of each ${per(m)} has a present value of ₹${mny(P)}. Find the rate p.a. compounded ${freq(m)}.`, tpl:T.perp, p:{R, P, m, ask:'r'}}; }
    if (x < 0.3){ const P = rnd(2, 80) * 2500; return {q:`The present value of a perpetual income of ₹x at the end of each ${per(m)} is ₹${mny(P)}. Find x if money is worth ${rateW(r, m)}.`, tpl:T.perp, p:{P, r, m, ask:'R'}}; }
    const R = rnd(1, 60) * 50, due = Math.random() < 0.35;
    return {q:`Find the present value of ₹${mny(R)} paid at the ${due ? 'beginning' : 'end'} of every ${per(m)} for ever, money worth ${rateW(r, m)}.`, tpl:T.perp, p:{R, r, m, due}}; },
  sink(){ const [r, m] = pick(RATES.filter(x => x[1] <= 4)), t = rnd(3, 15), due = Math.random() < 0.25;
    if (Math.random() < 0.15){ const R = rnd(4, 60) * 500; return {q:`₹${mny(R)} is put into a sinking fund at the ${due ? 'beginning' : 'end'} of every ${per(m)} for ${t} years at ${rateW(r, m)}. What does the fund hold at the end?`, tpl:T.sinkA, p:{R, r, m, t, due}}; }
    if (Math.random() < 0.4){ const newCost = rnd(10, 200) * 5000, scrap = Math.round(newCost * rnd(3, 15) / 100 / 500) * 500;
      return {q:`A machine must be replaced after ${t} years by a new one costing ₹${mny(newCost)}; the old one will fetch ₹${mny(scrap)} as scrap. Deposits at the ${due ? 'beginning' : 'end'} of every ${per(m)} earn ${rateW(r, m)}. Find each deposit.`, tpl:T.sink, p:{newCost, scrap, r, m, t, due}}; }
    const A = rnd(2, 100) * 10000; return {q:`₹${mny(A)} is needed after ${t} years. How much must be deposited at the ${due ? 'beginning' : 'end'} of every ${per(m)} at ${rateW(r, m)}?`, tpl:T.sink, p:{A, r, m, t, due}}; },
  bond(){ const F = pick([500, 1000, 1000, 2000, 5000, 10000, 100000]), c = rnd(5, 13), m = pick([1, 1, 2]), t = rnd(3, 15), x = Math.random();
    if (x < 0.15){ const P = Math.round(F * rnd(85, 115) / 100); return {q:`A ₹${mny(F)} bond with a ${c}% coupon sells for ₹${mny(P)}. Find its current yield.`, tpl:T.cy, p:{F, c, P}}; }
    if (x < 0.3){ let P; do { const y0 = c + pick([-3, -2, -1.5, -1, 1, 1.5, 2, 3]); P = Math.round(T.bond({F, c, m, t, y:y0}).ans / 10) * 10; } while (Math.abs(P - F) < 5);
      return {q:`A bond of face value ₹${mny(F)} has a ${c}% coupon paid ${m === 1 ? 'annually' : 'semi-annually'} and ${t} years to maturity. Its price is ₹${mny(P)}. Find its YTM.`, tpl:T.ytm, p:{F, c, m, t, P}}; }
    const red = pick([100, 100, 100, 105, 110]), y = Math.max(2, c + pick([-4, -3, -2, -1, 0, 1, 2, 3, 4]));
    return {q:`A ₹${mny(F)}, ${c}% bond (coupons ${m === 1 ? 'annual' : 'half-yearly'}) is redeemable ${red === 100 ? 'at par' : 'at ' + red} after ${t} years. Find its price to yield ${m === 1 ? `${y}% effective` : `${y}% p.a. compounded half-yearly`}.`, tpl:T.bond, p:{F, c, m, t, red, y}}; },
  emi(){ const P = rnd(2, 200) * 10000, r = pick([7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]), t = rnd(1, 20), x = Math.random();
    if (x < 0.25) return {q:`A loan of ₹${mny(P)} is taken at ${r}% p.a. for ${t} years. Find the EMI by the flat-rate method.`, tpl:T.flat, p:{P, r, t}};
    if (x < 0.55){ const down = Math.random() < 0.3 ? Math.round(P * pick([10, 15, 20, 25]) / 100) : 0;
      return {q:down ? `An item costs ₹${mny(P)}; ₹${mny(down)} is paid down and the rest is amortized at ${r}% p.a. compounded monthly for ${t} years. Find the EMI.` : `₹${mny(P)} is borrowed at ${r}% p.a. compounded monthly for ${t} years. Find the EMI (reducing balance).`, tpl:T.emi, p:{P, down, r, t}}; }
    if (x < 0.8) return {q:`₹${mny(P)} is borrowed at ${r}% p.a. compounded monthly for ${t} years (reducing balance). Find the total interest paid.`, tpl:T.emi, p:{P, r, t, ask:'int'}};
    const tt = Math.max(2, t), k = rnd(1, tt - 1) * 12; return {q:`₹${mny(P)} is borrowed at ${r}% p.a. compounded monthly for ${tt} years. How much is still owed after ${k} EMIs?`, tpl:T.emi, p:{P, r, t:tt, ask:'bal', k}}; },
  cagr(){ const x = Math.random(), SV = rnd(1, 100) * 1000, n = rnd(2, 10);
    if (x < 0.5){ const EV = Math.round(SV * Math.pow(1 + rnd(3, 40) / 100 + Math.random() / 20, n) / 100) * 100; return {q:`An investment grows from ₹${mny(SV)} to ₹${mny(EV)} in ${n} years. Find the CAGR.`, tpl:T.cagr, p:{SV, EV, n}}; }
    if (x < 0.75){ const g = rnd(300, 3000) / 100; return {q:`₹${mny(SV)} is invested for ${n} years at a CAGR of ${g}%. Find the end value.`, tpl:T.cagrEV, p:{SV, g, n}}; }
    const g0 = rnd(5, 30), EV = Math.round(SV * Math.pow(1 + g0 / 100, n) / 100) * 100, g = r2((Math.pow(EV / SV, 1 / n) - 1) * 100);
    return {q:`₹${mny(SV)} became ₹${mny(EV)}, a CAGR of ${g}%. For how many years was it invested?`, tpl:T.cagrN, p:{SV, EV, g}}; },
  dep(){ const C0 = rnd(4, 400) * 1000, add = Math.random() < 0.5 ? [[pick(['installation', 'freight', 'carriage', 'erection']), rnd(1, 20) * 500]] : [], n = rnd(3, 15), cost = C0 + add.reduce((s, x) => s + x[1], 0), S = Math.round(cost * rnd(0, 15) / 100 / 100) * 100, x = Math.random();
    const what = `An asset is bought for ₹${mny(C0)}${add.length ? ` plus ₹${mny(add[0][1])} ${add[0][0]}` : ''}; useful life ${n} years, scrap value ₹${mny(S)}.`;
    if (x < 0.3) return {q:`${what} Find the annual depreciation (straight-line).`, tpl:T.slm, p:{C:C0, add, S, n}};
    if (x < 0.45) return {q:`${what} Find the rate of depreciation on cost.`, tpl:T.slm, p:{C:C0, add, S, n, ask:'rate'}};
    if (x < 0.7){ const k = rnd(1, n); return {q:`${what} Find its book value after ${k} years.`, tpl:T.slm, p:{C:C0, add, S, n, ask:'bv', k}}; }
    if (x < 0.85){ const months = rnd(2, 11); return {q:`${what} It was bought ${months} months before the accounts close. Find the depreciation for that first year.`, tpl:T.slm, p:{C:C0, add, S, n, ask:'part', months}}; }
    const D = Math.round((cost - S) / n); return {q:`An asset costs ₹${mny(cost)}, scrap ₹${mny(S)}, straight-line depreciation ₹${mny(D)} a year. Find its useful life.`, tpl:T.slmInv, p:{cost, S, D, ask:'n'}}; },
  eff(){ const r = pick([4, 5, 6, 7, 8, 9, 10, 12, 15]); if (Math.random() < 0.2) return {q:`Find the effective rate for ${r}% p.a. compounded continuously.`, tpl:T.eff, p:{r, cont:true}};
    const m = pick([2, 4, 12]); return {q:`Find the effective rate equivalent to ${r}% p.a. compounded ${freq(m)}.`, tpl:T.eff, p:{r, m}}; },
  stock(){ const F = rnd(10, 200) * 100, q = pick([85, 90, 95, 96, 104, 105, 107, 110, 115, 120]), brk = pick([0, 0.25, 0.5]), sell = Math.random() < 0.4;
    return {q:`Find the cash ${sell ? 'realised by selling' : 'needed to buy'} ₹${mny(F)} of ${pick([6, 7.5, 8, 9, 10, 12])}% stock at ${q}${brk ? ` (brokerage ${brk}%)` : ''}.`, tpl:T.stock, p:{F, q, brk, sell}}; },
  dep2(){ if (Math.random() < 0.4){ const n = rnd(3, 6), sum = n * (n + 1) / 2, k1 = rnd(2, 40), C0 = sum * k1 * 100, S = sum * 100 * rnd(0, Math.min(3, k1 - 1)); return {q:`An asset costs ₹${mny(C0)}, life ${n} years, scrap ₹${mny(S)}. Find each year's depreciation by the sum-of-years-digits method.`, tpl:T.syd, p:{C:C0, S, n}}; }
    const C0 = rnd(2, 100) * 1000, r = pick([5, 8, 10, 12, 15, 20]), k = rnd(2, 12), dep = Math.random() < 0.5;
    return {q:dep ? `A machine costing ₹${mny(C0)} depreciates at ${r}% a year on the reducing balance. Find the depreciation for year ${k}.` : `A machine costing ₹${mny(C0)} depreciates at ${r}% a year on the reducing balance. Find its value after ${k} years.`, tpl:T.wdv, p:{C:C0, r, k, ask:dep ? 'dep' : 'bv'}}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'The present value of ₹500 at the end of every quarter for ever, at 8% p.a. compounded quarterly, is', opts:['₹25,000', '₹6,250', '₹25,500', '₹40,000'], a:0, why:'i = 0.02 per quarter ⇒ 500/0.02. ₹6,250 uses the annual rate; ₹25,500 is the "beginning" value.'},
 {q:'A perpetuity of R paid at the BEGINNING of each period is worth', opts:['R + R/i', 'R/i', 'R/(1 + i)', 'R·i'], a:0, why:'One payment now plus an ordinary perpetuity.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The amount (future value) of a perpetuity is not defined. <b>R:</b> Its payments never stop, so their accumulated total grows without limit.', opts:AR, a:0, why:'Only the present value of a perpetuity is finite.'},
 {q:'A perpetuity of ₹1,000 every quarter is worth ₹50,000. The rate is', opts:['8% p.a. compounded quarterly', '2% p.a.', '5% p.a.', '20% p.a.'], a:0, why:'i = 1,000/50,000 = 0.02 per quarter; × 4 = 8%.'},
 {type:'Case study', q:'Alumni want a ₹12,000 scholarship every year for ever at 6% p.a., the first award one year from now. The deposit needed is', opts:['₹2,00,000', '₹2,12,000', '₹72,000', '₹1,88,679'], a:0, why:'12,000/0.06. (₹2,12,000 if the first award were today.)'},
 {q:'A sinking fund is built to', opts:['have a known sum ready on a known future date', 'repay a loan by EMIs', 'value a bond', 'measure growth'], a:0, why:'Equal deposits earning compound interest accumulate to the target A.'},
 {q:'Sinking fund deposit (end of each period):', opts:['R = A·i/[(1 + i)ⁿ − 1]', 'R = A·i/[1 − (1 + i)⁻ⁿ]', 'R = A/n', 'R = A(1 + i)⁻ⁿ'], a:0, why:'A = R·s(n, i). The second formula (with a(n, i)) is the EMI formula.'},
 {q:'A machine costs ₹1,00,000; its scrap will fetch ₹5,000; a new one will cost the same. The sinking fund must accumulate', opts:['₹95,000', '₹1,00,000', '₹1,05,000', '₹5,000'], a:0, why:'Replacement cost − scrap value.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For the same target, rate and term, the deposit is smaller if made at the beginning of each period. <b>R:</b> A beginning-of-period deposit earns interest for one period more.', opts:AR, a:0, why:'The factor becomes s(n, i)(1 + i).'},
 {q:'The main difference between a sinking fund and a savings account is that a sinking fund', opts:['is for a particular purpose at a particular time', 'earns no interest', 'can be withdrawn any time', 'is only for individuals'], a:0, why:'A savings account serves any purpose, any time.'},
 {q:'₹2,000 at the end of every quarter for 2 years at 8% compounded quarterly amounts to', opts:['₹17,165.94', '₹16,000', '₹17,509.26', '₹17,320'], a:0, why:'s(8, 0.02) = 8.582969. ₹17,509.26 is the beginning-of-quarter value.'},
 {q:'Value of a bond:', opts:['V = R·a(n, i) + C(1 + i)⁻ⁿ', 'V = R·s(n, i) + C', 'V = C(1 + i)ⁿ', 'V = R/i'], a:0, why:'Present value of the coupons plus present value of the redemption price.'},
 {q:'A ₹2,000, 8% bond redeemable at 105. The yearly coupon is', opts:['₹160', '₹168', '₹105', '₹210'], a:0, why:'Coupons are on the FACE value: 8% of 2,000. Only C = 2,100.'},
 {q:'A ₹1,000 bond with a 10% coupon is quoted at ₹1,050. Then', opts:['its YTM is less than 10%', 'its YTM is more than 10%', 'its YTM is 10%', 'it sells at a discount'], a:0, why:'Premium ⇒ coupon rate > current yield (9.52%) > YTM.'},
 {q:'When a bond sells at a discount,', opts:['YTM > current yield > coupon rate', 'coupon rate > current yield > YTM', 'all three are equal', 'current yield > YTM > coupon rate'], a:0, why:'The buyer also gains the discount at maturity.'},
 {type:'Assertion–Reason', q:'<b>A:</b> When market interest rates rise, the price of an existing bond falls. <b>R:</b> A bond\'s value is the present value of fixed payments, and a higher discount rate gives a smaller present value.', opts:AR, a:0, why:'Price and yield move in opposite directions.'},
 {q:'Current yield of a ₹1,000, 9% bond priced at ₹1,125:', opts:['8%', '9%', '10.125%', '11.25%'], a:0, why:'90/1,125 × 100.'},
 {q:'A 12% bond pays coupons half-yearly and the yield is 6.75% p.a. compounded half-yearly. The rate i used for discounting is', opts:['0.03375', '0.0675', '0.06', '0.135'], a:0, why:'Halve the yearly yield. Using 0.0675 per half-year is the book key\'s mistake in Ex 7.2 Q3.'},
 {type:'Assertion–Reason', q:'<b>A:</b> A bond with a 12% coupon valued at a yield of 6.75% must be worth more than its face value. <b>R:</b> A yield below the coupon rate gives a premium price.', opts:AR, a:0, why:'So the key\'s ₹94,671 (below par) in Ex 7.2 Q3 cannot be right.'},
 {q:'Flat-rate EMI on ₹60,000 at 10% p.a. for 2 years is', opts:['₹3,000', '₹2,500', '₹2,768.69', '₹3,600'], a:0, why:'Interest 12,000 on the whole loan; (60,000 + 12,000)/24.'},
 {q:'Reducing-balance EMI:', opts:['R = P·i/[1 − (1 + i)⁻ⁿ]', 'R = (P + Prt)/n', 'R = P·i/[(1 + i)ⁿ − 1]', 'R = P/n'], a:0, why:'The loan is the present value of the EMIs: P = R·a(n, i).'},
 {q:'Under the reducing-balance method, as EMIs are paid, the interest part of each EMI', opts:['decreases', 'increases', 'stays the same', 'first increases, then decreases'], a:0, why:'Interest = i × outstanding loan, and the loan keeps falling.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For the same loan, rate and term, the flat-rate EMI is higher than the reducing-balance EMI. <b>R:</b> In the flat method interest is charged on the full original loan for the whole term.', opts:AR, a:0, why:'₹1,20,000 at 10% for 2 years: flat EMI ₹6,000, reducing ₹5,537.39.'},
 {q:'The loan outstanding just after k of the n EMIs have been paid is', opts:['R·a(n − k, i)', 'P − kR', 'R·s(k, i)', 'P(1 + i)ᵏ'], a:0, why:'The present value of the EMIs still to come. P − kR ignores interest.'},
 {type:'Case study', q:'A ₹8,00,000 car, 20% paid down, the rest at 9% compounded monthly. The loan amount is', opts:['₹6,40,000', '₹8,00,000', '₹1,60,000', '₹7,20,000'], a:0, why:'Only the balance after the down payment is borrowed.'},
 {q:'Total interest on an amortized loan of P by n EMIs of R:', opts:['nR − P', 'P·i·n', 'nR', 'R − P/n'], a:0, why:'Everything paid minus the loan itself.'},
 {q:'Revenue was ₹3 crore in 2018 and ₹4.5 crore in 2023. In the CAGR formula n =', opts:['5', '6', '4', '2023'], a:0, why:'Count the gaps: 2023 − 2018.'},
 {q:'CAGR =', opts:['[(EV/SV)^(1/n) − 1] × 100', '(EV − SV)/(n·SV) × 100', '(EV/SV − 1)/n × 100', 'average of the yearly growth rates'], a:0, why:'The constant compound rate that turns SV into EV in n years.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For yearly returns of +9%, −3% and +5%, the average annual growth rate (3.67%) is more than the CAGR (3.55%). <b>R:</b> The average annual growth rate ignores compounding.', opts:AR, a:0, why:'1.09 × 0.97 × 1.05 = 1.110165 ⇒ CAGR 3.55%.'},
 {q:'₹10,000 rises 50% then falls 50%. The CAGR is about', opts:['−13.4%', '0%', '−25%', '+13.4%'], a:0, why:'(7,500/10,000)^½ − 1. The AAGR (0%) hides the loss.'},
 {q:'An investment doubles in 6 years. Its CAGR is about', opts:['12.25%', '16.67%', '12%', '6%'], a:0, why:'2^(1/6) − 1 = 0.1225.'},
 {q:'Straight-line depreciation D =', opts:['(C − S)/n', 'C/n', '(C + S)/n', 'C(1 − r)ⁿ'], a:0, why:'The same amount every year, writing C down to S. C(1 − r)ⁿ is the reducing-balance book value.'},
 {q:'Cost of an asset for depreciation includes', opts:['price + freight + carriage + installation', 'price only', 'price − scrap', 'price + yearly repairs'], a:0, why:'Every cost of making it ready for use.'},
 {q:'Cost ₹50,000, scrap ₹5,000, life 9 years. Book value after 3 years (linear):', opts:['₹35,000', '₹15,000', '₹33,333', '₹40,000'], a:0, why:'D = 5,000; 50,000 − 15,000. ₹33,333 wrongly ignores the scrap value.'},
 {type:'Assertion–Reason', q:'<b>A:</b> At the end of its useful life, an asset\'s book value under the linear method equals its cost. <b>R:</b> Depreciation of (C − S)/n is charged every year.', opts:AR, a:3, why:'After n years the book value is C − (C − S) = S, the scrap value (Ex 7.7 Q8: ₹30,000, not ₹3,30,000).'},
 {q:'The rate of depreciation under the linear method is', opts:['D/C × 100', 'D/(C − S) × 100', 'S/C × 100', '1/n × 100 always'], a:0, why:'Rate on cost: ₹1,52,000/₹8,00,000 = 19% in Ex 7.7 Q6.'},
 {q:'(Book extra) The effective rate for 8% converted quarterly is', opts:['8.24%', '8%', '2%', '8.16%'], a:0, why:'(1.02)⁴ − 1. Not in the 2026-27 exam.'},
 {q:'(Book extra) Cost of ₹3,200 of stock at 107, brokerage ½%:', opts:['₹3,440', '₹3,424', '₹3,408', '₹3,200'], a:0, why:'Buying: 107 + ½ = 107.50 per ₹100. Not in the 2026-27 exam.'},
];

/* ---------- which-method trainer ---------- */
const WOPTS = ['Perpetuity P = R/i', 'Perpetuity due P = R + R/i', 'Sinking fund R = A/s(n, i)', 'Bond V = R·a(n, i) + C(1+i)⁻ⁿ', 'Flat-rate EMI (P + Prt)/n', 'Reducing EMI P·i/[1 − (1+i)⁻ⁿ]', 'CAGR [(EV/SV)^(1/n) − 1]', 'Linear depreciation (C − S)/n'];
const WITEMS = [
 ['A trust pays a prize of ₹5,000 at the end of every year for ever. How much must it hold now?', 0, 'Payments for ever, first one after a year.'], ['Rent of ₹2,000 is received at the start of every month for ever. What is it worth today?', 1, 'For ever, and the first payment is now.'],
 ['A company must repay ₹10 lakh of debentures in 5 years and saves equal sums every half-year.', 2, 'A target amount on a future date.'], ['A machine will need replacing in 8 years; save for it out of yearly profits.', 2, 'Replacement cost − scrap, built up by deposits.'],
 ['How much should you pay today for a ₹1,000, 9% bond maturing in 6 years to earn 11%?', 3, 'Coupons + redemption, discounted at the yield.'], ['A ₹5,000 bond is redeemable at 110; find its fair price to yield 8%.', 3, 'C = 110% of F in the redemption term.'],
 ['A dealer charges 9% on the whole loan for the whole 3 years and divides by 36.', 4, 'That is the flat-rate method.'], ['A bank charges interest only on the loan still outstanding each month.', 5, 'Reducing balance (amortization).'],
 ['Find the monthly instalment on a ₹20 lakh home loan at 8.5% compounded monthly for 20 years.', 5, 'The loan = PV of the EMIs.'], ['A fund grew from ₹2 lakh to ₹3.5 lakh in 4 years; compare it with another fund.', 6, 'A single yearly rate for uneven growth.'],
 ['Sales were 53,000 units in 2012 and 1,05,000 in 2016; find the average compound growth.', 6, 'Only the first and last values, n = 4.'], ['₹20,000 grows at 11.84% a year for 5 years: find the end value.', 6, 'EV = SV(1 + CAGR)ⁿ.'],
 ['A ₹30,000 machine lasts 4 years and fetches ₹4,000 as scrap; write off the same amount each year.', 7, 'Same amount every year = straight line.'], ['An AC costs ₹3 lakh plus ₹30,000 freight and installation; scrap ₹30,000 after 4 years.', 7, 'C includes every cost to make it ready.'],
 ['At what rate is ₹450 every half-year for ever worth ₹20,000?', 0, 'i = R/P, then × 2.'], ['Save at the beginning of each year to have ₹1 lakh in 10 years.', 2, 'Sinking fund as an annuity due: factor × (1 + i).'],
 ['A loan of ₹5 lakh at 9% compounded monthly: how much is still owed after 3 years?', 5, 'Outstanding = R·a(n − k, i), from the reducing-balance EMI.'], ['A bond priced ₹950 against face ₹1,000: find the return if held to maturity.', 3, 'YTM: the rate at which V = price (trial and error).'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
const nIn = (id, v, w = 80, attrs = '') => `<input type="number" id="${id}" value="${v}" style="width:${w}px" ${attrs}>`;
const val = (id, d = 0) => { const v = +$('#' + id).value; return isFinite(v) ? v : d; };
const steps = (arr, fin = true) => `<ol class="steps">${arr.map((s, i) => `<li ${fin && i === arr.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
const tplSteps = o => steps(o.steps.map(s => s.replace(/^Answer: /, '')));
const selM = (id, v, opts = [1, 2, 4, 12]) => `<select id="${id}">${opts.map(m => `<option value="${m}" ${m === v ? 'selected' : ''}>${({1:'annually', 2:'half-yearly', 4:'quarterly', 12:'monthly'})[m]}</option>`).join('')}</select>`;
const yR = t => { const a = Math.abs(t); return (t < 0 ? M : '') + (a >= 1e7 ? fmt(a / 1e7, 2) + ' Cr' : fmt(a, 0)); };
const legend = items => `<div class="actions" style="gap:14px;font-size:13px;color:var(--muted)">${items.map(([c, t, d]) => `<span style="display:inline-flex;align-items:center;gap:6px"><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" style="stroke:${c};stroke-width:2.5" ${d ? 'stroke-dasharray="5 3"' : ''}/></svg>${t}</span>`).join('')}</div>`;
const W0 = () => Math.max(300, Math.min(1080, ($('#main') ? $('#main').clientWidth : 760) - 44));
const bind = (ids, f, ev = 'oninput') => ids.forEach(s => { const el = $('#' + s); if (el){ el.oninput = f; el.onchange = f; } });
const books = (attr, list) => `<div class="actions"><span class="lbl">Book:</span>${list.map(([lab, v]) => `<button class="btn small" data-${attr}="${v}">${lab}</button>`).join('')}</div>`;
const loadBook = (attr, ids, f) => $$(`[data-${attr}]`).forEach(b => b.onclick = () => { const v = b.dataset[attr].split(','); ids.forEach((id, k) => { if (v[k] != null) $('#' + id).value = v[k]; }); f(); });

RD.start = () => `
 <section class="panel"><div class="eyebrow">Class 12 · Chapter 9 · Unit VII Financial Mathematics · 15 marks</div>
  <h2>Financial mathematics</h2>
  <p class="big-idea"><b>The big idea:</b> money has a time value. ₹100 today is worth more than ₹100 next year, because it can earn interest. So every payment is moved to ONE date before we add: <b>forward</b> with (1 + i)<sup>n</sup> (sinking fund: what will the deposits amount to?) or <b>back</b> with (1 + i)<sup>−n</sup> (perpetuity, bond, loan: what are the payments worth today?). Two factors do the work: s(n, i) = [(1 + i)<sup>n</sup> − 1]/i and a(n, i) = [1 − (1 + i)<sup>−n</sup>]/i. CAGR and depreciation finish the unit: one smooth growth rate, and one equal yearly write-off.</p>
  <div class="map">
   <button class="mapcard" data-go="perp"><span class="q">Perpetuity</span><span class="t">Payments for ever, a finite price: watch the present values add up to R/i.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="sink"><span class="q">Sinking fund</span><span class="t">Equal deposits + interest = a target on a date. Fund-growth table and chart.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="bond"><span class="q">Bonds &amp; YTM</span><span class="t">Price from coupon, yield and years; premium or discount; the price–yield curve; YTM by trial.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="emi"><span class="q">EMI</span><span class="t">Flat rate vs reducing balance, the amortization schedule and where each EMI goes.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="cagr"><span class="q">CAGR</span><span class="t">One smooth growth rate from uneven data; CAGR vs average growth; find EV or n.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="dep"><span class="q">Linear depreciation</span><span class="t">Cost, scrap, life: the straight-line schedule and graph, part years, rate on cost.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="extra"><span class="q">Book extras</span><span class="t">Effective rate, stocks &amp; shares, sum-of-years-digits and reducing balance — not in the 2026-27 exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} questions: every book example and exercise + random practice for every topic.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3>
  <ol class="steps"><li>Draw a time-line for every question: where do the payments sit (end, beginning, for ever, plus a lump sum)? That decides the formula.</li><li>Play with one interactive tab, then do that topic's examples: try first, reveal one step at a time only when stuck.</li><li>Every topic tab has a <b>Watch it</b> animation (▶ Play or drag the slider), an <b>Examples</b> dropdown that loads book, commerce and exam-style questions into the picture with a step-by-step solution, and <b>Commerce in action</b> cards.</li><li>Press <b>+ random problem</b> until you get five in a row right; then take the quiz and read every reason.</li><li>Answer formats: money <code>368.54</code>, <code>₹1,21,969.29</code> or <code>Rs 745</code> (paise, or the nearest rupee); rates <code>4.5</code> or <code>4.5%</code>; years <code>6</code>; lists <code>4000, 3000, 2000, 1000</code>; options <code>a</code>.</li><li>Rounding: keep powers and factors to 6 decimals and round money to paise only at the end. Where the book's table rounding gives a slightly different figure, that figure is accepted too.</li></ol>
  <p class="note">2026-27 syllabus, Unit VII: perpetuity, sinking fund, valuation of bonds, EMI (flat-rate and reducing-balance), CAGR, linear method of depreciation. Nominal and effective rates, stocks and shares, and the sum-of-years-digits and reducing-balance methods are in the book only ${NOT}.</p></section>`;

/* ----- perpetuity ----- */
RD.perp = () => `
 <section class="panel"><h2>Perpetuity: payments for ever, a finite price today</h2>
  <p class="big-idea"><b>Big idea:</b> a payment n periods away is worth R(1 + i)<sup>−n</sup> today — less and less. Their sum is an infinite G.P. with ratio 1/(1 + i), so it settles at <b>P = R/i</b> (end of each period). Or think: put P = R/i in the bank and its interest every period is exactly R — the money never runs out. First payment now? Add one R: <b>P = R + R/i</b>.</p>
  <div class="ctrl"><label>R ₹ ${nIn('ppR', 600, 100)}</label><label>rate % p.a. ${nIn('ppr', 6, 70, 'step="0.25" min="0.25"')}</label><label>compounded ${selM('ppm', 4)}</label><label>paid at <select id="ppT"><option value="0">end of each period</option><option value="1">beginning</option></select></label></div>
  ${books('pp', [['Ex 1', '60,4,2,0'], ['Ex 2', '600,6,4,0'], ['Ex 4', '2500,3,1,1'], ['7.1 Q1', '80,4,2,0'], ['7.1 Q2', '1800,5,4,0'], ['7.1 Q4', '780,6,1,1']])}
  <div id="ppOut"></div></section>
 <section class="panel"><h2>Find the missing quantity</h2>
  <div class="ctrl"><label>find <select id="pmU"><option value="P">present value P</option><option value="R">payment R</option><option value="r">rate</option></select></label><label>P ₹ ${nIn('pmP', 20000, 100)}</label><label>R ₹ ${nIn('pmR', 450, 90)}</label><label>rate % p.a. ${nIn('pmr', 6, 70, 'step="0.25" min="0.25"')}</label><label>compounded ${selM('pmm', 2)}</label></div>
  <div id="pmOut"></div>
  <p class="trap"><b>Traps:</b> use the rate PER PERIOD (600/0.015, not 600/0.06); "at the beginning" adds one R; when the rate is asked, i = R/P is per period — multiply by m for the annual rate (2.25% per half-year = 4.5% p.a.).</p></section>`;
AD.perp = () => {
  const run = () => { const R = Math.max(1, val('ppR', 1)), r = Math.max(0.05, val('ppr', 6)), m = +$('#ppm').value, due = $('#ppT').value === '1', i = r / 100 / m, P = R / i + (due ? R : 0), o = T.perp({R, r, m, due});
    const N = Math.min(600, Math.ceil(Math.log(0.01) / Math.log(1 / (1 + i)))), pts = [];
    for (let k = 0; k <= N; k += Math.max(1, Math.floor(N / 120))) pts.push([k, (due ? R : 0) + R * aF(k, i)]);
    const n90 = Math.ceil(Math.log(0.1) / Math.log(1 / (1 + i))), n99 = Math.ceil(Math.log(0.01) / Math.log(1 / (1 + i)));
    $('#ppOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>Present value P</span><b>${Rs(r2(P))}</b></div><div class="stat"><span>i per ${per(m)}</span><b>${d6(i)}</b></div><div class="stat a2"><span>Interest on ${Rs(r2(R / i))}</span><b>${Rs(R)} / ${per(m)}</b></div><div class="stat a3"><span>90% of P from the first</span><b>${n90} payments</b></div></div>
     ${legend([['var(--a1)', 'present value of the first N payments'], ['var(--a2)', `the limit P = ${Rs(r2(P))}`, 1]])}${lineChart([{pts, color:'var(--a1)'}, {pts:[[0, P], [N, P]], color:'var(--a2)', dash:'6 4'}], {xl:`number of payments N (${per(m)}s)`, yfmt:yR, y1:P * 1.12, aria:'present value of a perpetuity converging'})}
     <div class="grid2"><div>${table(['Payment', 'paid at', 'factor (1 + i)⁻ᵗ', 'PV ₹'], Array.from({length:6}, (_, k) => { const tt = due ? k : k + 1; return [k + 1, `t = ${tt}`, d6(Math.pow(1 + i, -tt)), fix(R * Math.pow(1 + i, -tt), 2)]; }).concat([['…', '…', '…', '…']]), {firstTxt:true})}</div>
     <div>${tplSteps(o)}<p class="note">Payments far away hardly count: the first ${n99} payments already give 99% of P. That is why "for ever" has a finite price.</p></div></div>`; };
  bind(['ppR', 'ppr', 'ppm', 'ppT'], run); loadBook('pp', ['ppR', 'ppr', 'ppm', 'ppT'], run); run();
  const pm = () => { const u = $('#pmU').value, m = +$('#pmm').value, P = Math.max(1, val('pmP', 1)), R = Math.max(0.01, val('pmR', 1)), r = Math.max(0.05, val('pmr', 1));
    const o = u === 'P' ? T.perp({R, r, m}) : u === 'R' ? T.perp({P, r, m, ask:'R'}) : T.perp({R, P, m, ask:'r'}); $('#pmOut').innerHTML = tplSteps(o); };
  bind(['pmU', 'pmP', 'pmR', 'pmr', 'pmm'], pm); pm();
};

/* ----- sinking fund ----- */
RD.sink = () => `
 <section class="panel"><h2>Sinking fund: equal deposits that grow to a target</h2>
  <p class="big-idea"><b>Big idea:</b> deposits R at the end of every period form an ordinary annuity; its <b>amount</b> must reach the target: A = R·s(n, i) ⇒ <b>R = A·i / [(1 + i)<sup>n</sup> − 1]</b>. Deposits at the beginning earn one more period: A = R·s(n, i)(1 + i). To replace an asset, A = new cost − scrap value of the old one. The fund's interest does part of the work, so n deposits add up to LESS than A.</p>
  <div class="ctrl"><label>amount / new cost ₹ ${nIn('sfA', 100000, 110)}</label><label>less scrap ₹ ${nIn('sfS', 0, 90)}</label><label>rate % p.a. ${nIn('sfr', 18, 70, 'step="0.25" min="0.25"')}</label><label>compounded ${selM('sfm', 1, [1, 2, 4])}</label><label>years ${nIn('sft', 4, 60, 'min="1" max="40"')}</label><label>deposits at <select id="sfT"><option value="0">end</option><option value="1">beginning</option></select></label></div>
  ${books('sf', [['Ex 6', '100000,0,18,1,4,0'], ['Ex 7', '52000,4000,7,1,10,0'], ['Ex 8', '100000,0,12,1,10,1'], ['7.1 Q6', '20000,0,6,4,10,0'], ['7.1 Q7', '100000,0,4,1,25,0'], ['7.1 Q8', '100000,5000,5,1,12,0'], ['7.1 Q9', '50000,5000,8,4,10,0']])}
  <div id="sfOut"></div></section>
 <section class="panel"><h2>Sinking fund or savings account?</h2>
  ${table(['', 'Sinking fund', 'Savings account'], [['Purpose', 'one particular purpose (repay a debt, replace an asset)', 'any purpose'], ['Target and date', 'a fixed amount on a fixed date', 'no fixed target or date'], ['Deposits', 'equal, regular, calculated', 'any amount, any time'], ['Withdrawal', 'only when the purpose falls due', 'whenever needed'], ['Used by', 'mostly companies', 'individuals']], {txt:true})}
  <p class="tip"><b>Why companies like it:</b> the money is ready on the due date; a big payment becomes many small planned ones out of profits; the deposits earn interest; lenders see less risk, so the company can borrow more cheaply.</p>
  <p class="trap"><b>Traps:</b> a sinking fund is about the AMOUNT at the end — use s(n, i), not a(n, i); subtract the scrap value; quarterly deposits ⇒ i = r/4 and n = 4 × years.</p></section>`;
AD.sink = () => {
  const run = () => { const A0 = Math.max(1, val('sfA', 1)), S = Math.max(0, Math.min(A0 - 1, val('sfS'))), r = Math.max(0.05, val('sfr', 1)), m = +$('#sfm').value, t = Math.max(1, Math.min(40, Math.round(val('sft', 1)))), due = $('#sfT').value === '1';
    const o = S > 0 ? T.sink({newCost:A0, scrap:S, r, m, t, due}) : T.sink({A:A0, r, m, t, due}), A = A0 - S, R = o.ans, i = r / 100 / m, n = m * t;
    let f = 0; const rows = [], pts = [[0, 0]], dep = [[0, 0]];
    for (let k = 1; k <= n; k++){ const open = f, base = due ? open + R : open, int = base * i; f = base + int + (due ? 0 : R);
      if (n <= 48 || k % m === 0 || k === n) rows.push([k, fix(open, 2), fix(int, 2), fix(R, 2), fix(f, 2)]); pts.push([k / m, f]); dep.push([k / m, R * k]); }
    $('#sfOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>Each deposit R</span><b>${Rs(r2(R))}</b></div><div class="stat"><span>Target A</span><b>${Rs(A)}</b></div><div class="stat a2"><span>You deposit (n × R)</span><b>${Rs(n * r2(R))}</b></div><div class="stat a1"><span>Interest does</span><b>${Rs(A - n * r2(R))}</b></div></div>
     ${legend([['var(--a1)', 'fund value'], ['var(--a2)', 'deposits so far (no interest)', 1]])}${lineChart([{pts, color:'var(--a1)'}, {pts:dep, color:'var(--a2)', dash:'6 4'}], {xl:'years', yfmt:yR, aria:'growth of the sinking fund'})}
     <div class="grid2"><div>${tplSteps(o)}</div><div>${table([per(m) + ' no.', 'opening ₹', `interest ${fmt(i * 100, 3)}% ₹`, 'deposit ₹', 'closing ₹'], rows, {firstTxt:true})}<p class="note">${due ? 'Beginning: the deposit goes in first, then the whole balance earns interest.' : 'End: the balance earns interest, then the deposit is added — the last deposit earns nothing.'} The last closing balance is the target ${Rs(A)}${n > 48 ? ' (one row per year shown)' : ''}.</p></div></div>`; };
  bind(['sfA', 'sfS', 'sfr', 'sfm', 'sft', 'sfT'], run); loadBook('sf', ['sfA', 'sfS', 'sfr', 'sfm', 'sft', 'sfT'], run); run();
};

/* ----- bonds ----- */
RD.bond = () => `
 <section class="panel"><h2>Value of a bond: coupons + redemption, discounted</h2>
  <p class="big-idea"><b>Big idea:</b> a bond pays a coupon R every period (R = face value × coupon rate per period — always on the FACE value) and the redemption price C at maturity. Its fair price is the present value of all of it at the investor's yield i: <b>V = R·a(n, i) + C(1 + i)<sup>−n</sup></b>. Yield below the coupon rate ⇒ <b>premium</b> (V > F); above ⇒ <b>discount</b>; equal ⇒ <b>par</b>.</p>
  <div class="ctrl"><label>face value F ₹ ${nIn('bdF', 2000, 100)}</label><label>coupon % p.a. ${nIn('bdc', 10, 70, 'step="0.25" min="0"')}</label><label>coupons ${selM('bdm', 1, [1, 2, 4])}</label><label>years ${nIn('bdt', 5, 60, 'min="1" max="40"')}</label><label>redeemed at (% of F) ${nIn('bdC', 100, 70)}</label><label>yield % p.a. <input type="range" id="bdy" min="0.5" max="20" step="0.25" value="11"><span class="val" id="bdyv"></span></label></div>
  ${books('bd', [['Ex 9', '600,8,2,5,100,8'], ['Ex 10', '2000,8,1,10,105,10'], ['Ex 11', '2000,10,1,5,100,11'], ['7.2 Q1', '1000,10,1,15,100,8'], ['7.2 Q2', '1000,8,1,12,115,10'], ['7.2 Q3', '100000,12,2,5,100,6.75'], ['7.2 Q5', '1000,11,1,10,100,8'], ['7.2 Q6', '1000,10,1,5,100,11']])}
  <div id="bdOut"></div></section>
 <section class="panel"><h2>Yield to maturity (YTM) by trial, and current yield</h2>
  <p class="big-idea"><b>YTM</b> = the rate that makes V equal to the market price — the yearly return of a buyer who pays that price and holds to maturity. There is no formula for it: try rates, see which side of the price V falls, then interpolate. <b>Current yield</b> = annual coupon ÷ price. Order: discount ⇒ YTM > current yield > coupon rate; premium ⇒ the reverse; par ⇒ all equal.</p>
  <div class="ctrl"><label>face ₹ ${nIn('ytF', 1000, 100)}</label><label>coupon % p.a. ${nIn('ytc', 5, 70, 'step="0.25"')}</label><label>coupons ${selM('ytm', 2, [1, 2])}</label><label>years ${nIn('ytt', 10, 60, 'min="1" max="40"')}</label><label>market price ₹ ${nIn('ytP', 950, 100)}</label></div>
  ${books('yt', [['7.2 Q4', '1000,5,2,10,950'], ['Notes', '1000,8,1,3,950'], ['premium', '1000,10,1,5,1050']])}
  <div id="ytOut"></div>
  <p class="trap"><b>Traps:</b> coupon on the face value, not on the redemption price (Ex 10: 8% of 2,000 = 160, not of 2,100); half-yearly coupons ⇒ halve BOTH rates and double n; a yield like 6.75% is per year (the key of Ex 7.2 Q3 used it per half-year); never forget the C(1 + i)<sup>−n</sup> term.</p></section>`;
AD.bond = () => {
  const run = () => { const F = Math.max(1, val('bdF', 1)), c = Math.max(0, val('bdc')), m = +$('#bdm').value, t = Math.max(1, Math.min(40, Math.round(val('bdt', 1)))), red = Math.max(1, val('bdC', 100)), y = val('bdy', 8);
    $('#bdyv').textContent = y + '%'; const o = T.bond({F, c, m, t, red, y}), V = o.ans, Rc = F * c / 100 / m, Cc = F * red / 100, i = y / 100 / m, n = m * t;
    const kind = Math.abs(V - F) < 0.005 ? ['par', 'ok'] : V > F ? ['premium', 'big'] : ['discount', 'warn'];
    const Wd = W0(), H = 210, L = 40, Rr = 14, B = 40, X = k => L + (k - 0.5) / n * (Wd - L - Rr), mx = Rc + Cc, Y = v => (H - B) - v / mx * (H - B - 26), bw = Math.max(2, (Wd - L - Rr) / n * 0.7);
    let g = `<line class="axis" x1="${L}" x2="${Wd - Rr}" y1="${H - B}" y2="${H - B}"/>`;
    for (let k = 1; k <= n; k++){ const cf = Rc + (k === n ? Cc : 0), pv = cf * Math.pow(1 + i, -k);
      g += `<rect x="${X(k) - bw / 2}" y="${Y(cf)}" width="${bw}" height="${H - B - Y(cf)}" style="fill:var(--a2);opacity:.25"><title>t = ${k}: pays ${Rs(r2(cf))}</title></rect><rect x="${X(k) - bw / 2}" y="${Y(pv)}" width="${bw}" height="${H - B - Y(pv)}" style="fill:var(--a1);opacity:.85"><title>worth today ${Rs(r2(pv))}</title></rect>`;
      if (n <= 12 || k % Math.ceil(n / 10) === 0 || k === n) g += `<text x="${X(k)}" y="${H - B + 16}" text-anchor="middle">${k}</text>`; }
    g += `<text class="axlbl" x="${(L + Wd) / 2}" y="${H - 6}" text-anchor="middle">${per(m)}s</text>`;
    const ys = [], lo = Math.max(0.5, Math.min(c, y) - 6), hi = Math.max(c, y) + 6; for (let q = lo; q <= hi + 1e-9; q += 0.25) ys.push([q, T.bond({F, c, m, t, red, y:q}).ans]);
    $('#bdOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>Value V</span><b>${o.ansText}</b></div><div class="stat"><span>Coupon R per ${per(m)}</span><b>${Rs(Rc)}</b></div><div class="stat a2"><span>Redemption C</span><b>${Rs(Cc)}</b></div><div class="stat a1"><span>Sells at</span><b>${kind[0]}</b></div></div>
     <p class="note" style="margin:8px 0 0">Each bar: the cash paid at that time (light) and its value today (dark). The dark bars add up to V = ${o.ansText}.</p><svg class="chart" viewBox="0 0 ${Wd} ${H}" width="${Wd}" height="${H}" role="img" aria-label="bond cash flows and present values">${g}</svg>
     <div class="grid2"><div>${tplSteps(o)}</div><div><div class="lbl">Price–yield curve: price falls as the yield rises</div>${legend([['var(--a1)', 'value V'], ['var(--muted)', 'face value F', 1]])}${lineChart([{pts:ys, color:'var(--a1)'}, {pts:[[lo, F], [hi, F]], color:'var(--muted)', dash:'5 4'}, {pts:[[y, V]], color:'var(--accent)', dots:true}], {w:Math.min(520, W0()), h:240, xl:'yield % p.a.', yfmt:yR, y0:Math.min(...ys.map(p => p[1]), F) * 0.9, aria:'price yield curve'})}<p class="note">Coupon rate ${c}%: at a yield of exactly ${c}% a bond redeemed at par sells at par. <span class="badge ${kind[1]}">${kind[0]}</span></p></div></div>`; };
  bind(['bdF', 'bdc', 'bdm', 'bdt', 'bdC', 'bdy'], run); loadBook('bd', ['bdF', 'bdc', 'bdm', 'bdt', 'bdC', 'bdy'], run); run();
  const yt = () => { const F = Math.max(1, val('ytF', 1)), c = Math.max(0, val('ytc')), m = +$('#ytm').value, t = Math.max(1, Math.min(40, Math.round(val('ytt', 1)))), P = Math.max(1, val('ytP', 1)), o = T.ytm({F, c, m, t, P}), cy = T.cy({F, c, P});
    const Rc = F * c / 100 / m, n = m * t, V = q => Rc * aF(n, q / 100 / m) + F * Math.pow(1 + q / 100 / m, -n), Y = o.ans, base = Math.round(Y * 2) / 2;
    const rows = [-2, -1, -0.5, 0, 0.5, 1, 2].map(d => base + d).filter(q => q > 0).map(q => { const v = V(q); return [fmt(q, 2) + '%', fmt(q / m, 4) + '%', fix(v, 2), v > P ? 'too high ⇒ raise i' : 'too low ⇒ lower i']; });
    $('#ytOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>YTM</span><b>${fmt(Y, 2)}%</b></div><div class="stat a2"><span>Current yield</span><b>${fmt(cy.ans, 2)}%</b></div><div class="stat"><span>Coupon rate</span><b>${c}%</b></div><div class="stat a1"><span>Bond sells at</span><b>${P < F ? 'discount' : P > F ? 'premium' : 'par'}</b></div></div>
     <div class="grid2"><div>${tplSteps(o)}</div><div>${table(['yield p.a.', `per ${per(m)}`, 'V ₹', 'V vs ' + Rs(P)], rows, {firstTxt:true})}<p class="tip">${cy.steps[2]}.</p></div></div>`; };
  bind(['ytF', 'ytc', 'ytm', 'ytt', 'ytP'], yt); loadBook('yt', ['ytF', 'ytc', 'ytm', 'ytt', 'ytP'], yt); yt();
};

/* ----- EMI ----- */
RD.emi = () => `
 <section class="panel"><h2>EMI: flat rate vs reducing balance</h2>
  <p class="big-idea"><b>Flat rate:</b> interest on the ORIGINAL loan for the whole term, I = Prt, then EMI = (P + I)/n. <b>Reducing balance:</b> each month's interest is only on the loan still owed; the loan is the present value of the EMIs, P = R·a(n, i), so <b>R = P·i / [1 − (1 + i)<sup>−n</sup>]</b> with i = annual rate ÷ 12 and n = months. The same "10%" costs far more on a flat rate.</p>
  <div class="ctrl"><label>price / loan ₹ ${nIn('emP', 1000000, 110)}</label><label>down payment ₹ ${nIn('emD', 200000, 100)}</label><label>rate % p.a. ${nIn('emr', 9, 70, 'step="0.25" min="0.25"')}</label><label>years ${nIn('emt', 25, 60, 'min="1" max="30"')}</label></div>
  ${books('em', [['Ex 12', '200000,0,10,5'], ['Ex 13', '1000000,200000,9,25'], ['7.3 Q1', '500000,0,8,6'], ['7.3 Q2', '300000,0,7,4'], ['7.3 Q3', '600000,0,9,5'], ['7.3 Q4', '150000,0,12,10'], ['7.3 Q5', '1200000,250000,9,20']])}
  <div id="emOut"></div></section>
 <section class="panel"><h2>Amortization schedule: where does each EMI go?</h2>
  <div class="ctrl"><label>show <select id="emV"><option value="y">one row per year</option><option value="m">first 24 months</option><option value="a">every month</option></select></label><label>loan still owed after k EMIs: k = ${nIn('emK', 12, 70, 'min="0"')}</label></div>
  <div id="emSch"></div>
  <p class="trap"><b>Traps:</b> the down payment is not borrowed; i = 9% ÷ 12 = 0.0075 and n in MONTHS; do not cut 0.07/12 to 0.0058 (that moves the EMI by ₹5); flat interest is P × r × t for all the years; total interest = nR − P.</p></section>`;
AD.emi = () => {
  const run = () => { const P = Math.max(1, val('emP', 1)), down = Math.max(0, Math.min(P - 1, val('emD'))), r = Math.max(0.05, val('emr', 1)), t = Math.max(1, Math.min(30, Math.round(val('emt', 1)))), L = P - down, n = 12 * t, i = r / 1200;
    const fo = T.flat({P, down, r, t}), ro = T.emi({P, down, r, t}), R = ro.ans, If = fo.ans * n - L, Ir = n * r2(R) - L;
    $('#emOut').innerHTML = `<div class="stats-row"><div class="stat"><span>Loan</span><b>${Rs(L)}</b></div><div class="stat a1"><span>Flat EMI</span><b>${Rs(r2(fo.ans))}</b></div><div class="stat a2"><span>Reducing EMI</span><b>${Rs(r2(R))}</b></div><div class="stat a1"><span>Flat interest</span><b>${Rs(r2(If))}</b></div><div class="stat a2"><span>Reducing interest</span><b>${Rs(r2(Ir))}</b></div></div>
     <p class="tip">Same ${r}% on paper, but the flat method costs ${Rs(r2(If - Ir))} more (${fmt(If / Ir, 2)} times the interest): it keeps charging interest on money already paid back.</p>
     <div class="grid2"><div><div class="lbl">Flat-rate method</div>${tplSteps(fo)}</div><div><div class="lbl">Reducing-balance method</div>${tplSteps(ro)}</div></div>`;
    sch(); };
  const sch = () => { const P = Math.max(1, val('emP', 1)), down = Math.max(0, Math.min(P - 1, val('emD'))), r = Math.max(0.05, val('emr', 1)), t = Math.max(1, Math.min(30, Math.round(val('emt', 1)))), L = P - down, n = 12 * t, i = r / 1200, R = T.emi({P, down, r, t}).ans, v = $('#emV').value;
    let b = L; const M_ = [], Y_ = [];
    for (let k = 1; k <= n; k++){ const int = b * i, pr = R - int; M_.push([k, b, int, pr, b - pr]); b -= pr; if (k % 12 === 0){ const ys = M_.slice(k - 12); Y_.push([k / 12, ys[0][1], ys.reduce((s, x) => s + x[2], 0), ys.reduce((s, x) => s + x[3], 0), Math.max(0, b)]); } }
    const rows = (v === 'y' ? Y_ : v === 'm' ? M_.slice(0, 24) : M_).map(x => [x[0], fix(x[1], 2), fix(x[2], 2), fix(x[3], 2), fix(Math.max(0, x[4]), 2)]);
    const cross = Y_.find(x => x[3] > x[2]), K = Math.max(0, Math.min(n, Math.round(val('emK')))), bal = R * aF(n - K, i);
    $('#emSch').innerHTML = `${legend([['var(--a1)', 'interest part'], ['var(--a2)', 'principal part']])}${lineChart([{pts:Y_.map(x => [x[0], x[2]]), color:'var(--a1)', dots:t <= 12}, {pts:Y_.map(x => [x[0], x[3]]), color:'var(--a2)', dots:t <= 12}], {xl:`year of the loan (12 EMIs = ${Rs(r2(12 * R))} a year)`, yfmt:yR, xint:true, aria:'interest and principal per year'})}
     <p class="note">${cross ? `Early EMIs are mostly interest; the principal part grows every month and overtakes the interest in year ${cross[0]}.` : 'Here the principal part is larger from the start (short loan or low rate).'} Each EMI = interest on the balance + repayment of principal.</p>
     <p class="tip">After ${K} EMIs the loan still owed = R·a(${n - K}, i) = ${Rs(r2(R))} × ${d6(aF(n - K, i))} = <b>${Rs(r2(bal))}</b>${K > 0 && K <= n ? ` (schedule: ${Rs(r2(Math.max(0, M_[K - 1][4])))})` : ''}. Principal repaid so far ${Rs(r2(L - bal))}, interest paid ${Rs(r2(K * R - (L - bal)))}.</p>
     ${table([v === 'y' ? 'year' : 'month', 'opening loan ₹', 'interest ₹', 'principal ₹', 'closing loan ₹'], rows, {firstTxt:true})}`; };
  bind(['emP', 'emD', 'emr', 'emt'], run); bind(['emV', 'emK'], sch); loadBook('em', ['emP', 'emD', 'emr', 'emt'], run); run();
};

/* ----- CAGR ----- */
RD.cagr = () => `
 <section class="panel"><h2>CAGR: one smooth rate for uneven growth</h2>
  <p class="big-idea"><b>Big idea:</b> CAGR is the constant yearly compound rate that would take the starting value SV to the ending value EV in n years: <b>CAGR = [(EV/SV)<sup>1/n</sup> − 1] × 100</b>. It uses only the first and the last values, and n counts the GAPS (2012 → 2016 is n = 4). The average annual growth rate (AAGR) just averages the yearly % changes and ignores compounding — it usually overstates growth.</p>
  <div class="ctrl"><label style="flex:1 1 100%">year : value pairs, separated by ; <input id="cgD" style="width:100%" value="2012: 53000; 2013: 60786; 2014: 73450; 2015: 86000; 2016: 105000"></label></div>
  ${books('cg', [['Ex 20', '2012: 53000; 2013: 60786; 2014: 73450; 2015: 86000; 2016: 105000'], ['7.5 Q3', '2015: 300000; 2016: 350000; 2017: 400000; 2018: 450000'], ['Ex 19', '0: 10000; 4: 60000'], ['+50% then −50%', '2021: 10000; 2022: 15000; 2023: 7500'], ['+9%, −3%, +5%', '1: 100; 2: 109; 3: 105.73; 4: 111.0165']].map(([a, b]) => [a, b.replace(/,/g, '')]))}
  <div id="cgOut"></div></section>
 <section class="panel"><h2>Use the formula backwards</h2>
  <div class="ctrl"><label>find <select id="csU"><option value="g">CAGR</option><option value="EV">ending value EV</option><option value="n">number of years n</option></select></label><label>SV ₹ ${nIn('csS', 15000, 100)}</label><label>EV ₹ ${nIn('csE', 25000, 100)}</label><label>CAGR % ${nIn('csg', 8.88, 80, 'step="0.01"')}</label><label>n ${nIn('csn', 6, 60, 'min="1"')}</label></div>
  ${books('cs', [['Ex 21', 'n,15000,25000,8.88,6'], ['7.5 Q4', 'EV,20000,0,11.84,5'], ['7.5 Q5', 'n,20000,30000,22.47,2'], ['7.5 Q1', 'g,5000,25000,0,4']])}
  <div id="csOut"></div>
  <p class="trap"><b>Traps:</b> n = number of gaps, not of years listed (Ex 7.5 Q3: n = 3 gives 14.47%; n = 4 gives a wrong 10.67%); use only the first and last values; keep the "− 1" and the "× 100"; inside log(1 + CAGR) write 0.0888, not 8.88.</p></section>`;
AD.cagr = () => {
  const run = () => { const pr = [...String($('#cgD').value).matchAll(/(-?\d+(?:\.\d+)?)\s*[:=]\s*(\d[\d,]*(?:\.\d+)?)/g)].map(m => [+m[1], +m[2].replace(/,/g, '')]).filter(p => p[1] > 0).sort((a, b) => a[0] - b[0]);
    if (pr.length < 2 || pr[pr.length - 1][0] === pr[0][0]){ $('#cgOut').innerHTML = '<p class="trap">Type at least two pairs like <code>2015: 300000; 2018: 450000</code> with different years.</p>'; return; }
    const [y0, SV] = pr[0], [y1, EV] = pr[pr.length - 1], n = y1 - y0, o = T.cagr({SV, EV, n}), g = o.ans / 100;
    const gr = pr.slice(1).map((p, k) => ({y:p[0], g:(p[1] / pr[k][1] - 1) * 100, gap:p[0] - pr[k][0]})), yearly = gr.every(x => x.gap === 1), aagr = yearly && gr.length ? gr.reduce((s, x) => s + x.g, 0) / gr.length : null;
    const smooth = Array.from({length:n + 1}, (_, k) => [k, SV * Math.pow(1 + g, k)]), act = pr.map(p => [p[0] - y0, p[1]]);
    $('#cgOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>CAGR</span><b>${fmt(o.ans, 2)}%</b></div><div class="stat"><span>n (gaps)</span><b>${n}</b></div>${aagr != null ? `<div class="stat a1"><span>AAGR (average of yearly %)</span><b>${fmt(aagr, 2)}%</b></div>` : ''}<div class="stat a2"><span>EV/SV</span><b>${d6(EV / SV)}</b></div></div>
     ${legend([['var(--a1)', 'actual values'], ['var(--a2)', `smooth compound path at ${fmt(o.ans, 2)}% a year`, 1]])}${lineChart([{pts:act, color:'var(--a1)', dots:true}, {pts:smooth, color:'var(--a2)', dash:'6 4'}], {xl:`years after ${y0}`, yfmt:yR, xint:true, y0:0, aria:'actual values and the smooth CAGR path'})}
     <div class="grid2"><div>${tplSteps(T.cagr(pr.length > 2 || y0 > 100 ? {SV, EV, y0, y1} : {SV, EV, n}))}</div><div>${gr.length ? table(['year', 'value', 'growth that year'], pr.map((p, k) => [p[0], fmt(p[1], 2), k ? fmt(gr[k - 1].g, 2) + '%' : '—']), {firstTxt:true}) : ''}
     ${aagr != null ? `<p class="${Math.abs(aagr - o.ans) > 0.005 ? 'trap' : 'tip'}">AAGR = (${gr.map(x => fmt(x.g, 2)).join(' + ')}) ÷ ${gr.length} = ${fmt(aagr, 2)}% against CAGR ${fmt(o.ans, 2)}%. ${aagr > o.ans + 0.005 ? 'The simple average overstates the growth: ups and downs do not cancel when they compound.' : 'Here the two are close because the growth is steady.'} The middle values do not change the CAGR at all.</p>` : '<p class="note">The years are not one apart, so only the CAGR is shown.</p>'}</div></div>`; };
  $('#cgD').oninput = run; $$('[data-cg]').forEach(b => b.onclick = () => { $('#cgD').value = b.dataset.cg; run(); }); run();
  const cs = () => { const u = $('#csU').value, SV = Math.max(1, val('csS', 1)), EV = Math.max(1, val('csE', 1)), g = val('csg', 1), n = Math.max(1, val('csn', 1));
    let o; if (u === 'g') o = T.cagr({SV, EV, n}); else if (u === 'EV') o = T.cagrEV({SV, g, n}); else if (g > 0 && EV !== SV) o = T.cagrN({SV, EV, g}); else { $('#csOut').innerHTML = '<p class="trap">Need a positive CAGR and EV ≠ SV.</p>'; return; }
    $('#csOut').innerHTML = tplSteps(o); };
  bind(['csU', 'csS', 'csE', 'csg', 'csn'], cs); loadBook('cs', ['csU', 'csS', 'csE', 'csg', 'csn'], cs); cs();
};

/* ----- depreciation ----- */
RD.dep = () => `
 <section class="panel"><h2>Linear (straight-line) depreciation</h2>
  <p class="big-idea"><b>Big idea:</b> the asset loses the same amount every year: <b>D = (C − S)/n</b>, where C = cost <i>including</i> freight, carriage and installation, S = scrap (residual) value, n = useful life. The book value C − kD falls along a straight line from C to S; book value + accumulated depreciation is always C. Rate of depreciation = D/C × 100 (on cost).</p>
  <div class="ctrl"><label>price ₹ ${nIn('dpC', 30000, 100)}</label><label>freight + carriage ₹ ${nIn('dpF', 0, 90)}</label><label>installation / erection ₹ ${nIn('dpI', 0, 90)}</label><label>scrap S ₹ ${nIn('dpS', 4000, 90)}</label><label>life n ${nIn('dpn', 4, 60, 'min="1" max="40"')}</label><label>months used in year 1 ${nIn('dpM', 12, 60, 'min="1" max="12"')}</label></div>
  ${books('dp', [['Ex 26', '40000,0,5000,5000,10,12'], ['Ex 27', '30000,0,0,4000,4,12'], ['7.7 Q1', '30000,0,0,4000,13,12'], ['7.7 Q2', '15000,0,0,3000,5,12'], ['7.7 Q6', '740000,0,60000,40000,5,12'], ['7.7 Q7', '21000,0,0,1000,10,12'], ['7.7 Q8', '300000,24000,6000,30000,4,12'], ['part year', '180000,0,20000,8000,8,6']])}
  <div id="dpOut"></div>
  <p class="note"><b>Part of a year:</b> rate given "p.a." and the date of purchase given ⇒ charge only for the months held; date not given, or rate without "p.a." ⇒ a full year.</p>
  <div class="grid2"><p class="tip"><b>Advantages:</b> simple; the same charge every year, so profits compare easily; writes the asset down exactly to its scrap value; suits assets that give equal service every year.</p><p class="trap"><b>Limits:</b> repairs grow with age, so the total burden rises; assets like cars and computers lose more value early; life and scrap value are only estimates.</p></div>
  <p class="trap"><b>Traps:</b> include freight, carriage and installation in C; never ignore S (D = C/n is wrong when S ≠ 0); "value after the whole life" is S, not the cost (Ex 7.7 Q8 key prints ₹3,30,000; the answer is ₹30,000); the rate is on C, not on C − S.</p></section>`;
AD.dep = () => {
  const run = () => { const C0 = Math.max(1, val('dpC', 1)), Fr = Math.max(0, val('dpF')), In = Math.max(0, val('dpI')), cost = C0 + Fr + In, S = Math.max(0, Math.min(cost, val('dpS'))), n = Math.max(1, Math.min(40, Math.round(val('dpn', 1)))), mo = Math.max(1, Math.min(12, Math.round(val('dpM', 12))));
    const add = [].concat(Fr ? [['freight + carriage', Fr]] : [], In ? [['installation', In]] : []), o = T.slm({C:C0, add, S, n}), D = o.ans, rate = D / cost * 100;
    const rows = [[0, '—', '0', mny(cost)]], bv = [[0, cost]], ac = [[0, 0]]; let acc = 0, y = 0;
    while (acc < cost - S - 1e-6 && y < 60){ y++; const ch = Math.min(y === 1 ? D * mo / 12 : D, cost - S - acc); acc += ch; rows.push([y, mny(ch), mny(acc), mny(cost - acc)]); bv.push([y, cost - acc]); ac.push([y, acc]); }
    $('#dpOut').innerHTML = `<div class="stats-row"><div class="stat"><span>Cost C</span><b>${Rs(cost)}</b></div><div class="stat acc"><span>D per year</span><b>${Rs(r2(D))}</b></div><div class="stat a2"><span>Rate on cost</span><b>${fmt(rate, 2)}%</b></div><div class="stat a1"><span>Total depreciation C − S</span><b>${Rs(cost - S)}</b></div>${mo < 12 ? `<div class="stat a3"><span>Year 1 (${mo} months)</span><b>${Rs(r2(D * mo / 12))}</b></div>` : ''}</div>
     ${legend([['var(--a1)', 'book value C − kD'], ['var(--a2)', 'accumulated depreciation kD', 1], ['var(--muted)', 'scrap value S', 1]])}${lineChart([{pts:bv, color:'var(--a1)', dots:true}, {pts:ac, color:'var(--a2)', dash:'6 4', dots:true}, {pts:[[0, S], [y, S]], color:'var(--muted)', dash:'3 4'}], {xl:'years used', yfmt:yR, xint:true, aria:'book value falling in a straight line'})}
     <div class="grid2"><div>${steps(o.steps.slice(0, -1).concat([`Rate = D ÷ C × 100 = ${mny(D)} ÷ ${mny(cost)} × 100 = ${fmt(rate, 4)}%`], mo < 12 ? [`Bought part-way through year 1: ${mny(D)} × ${mo}/12 = ${mny(D * mo / 12)} in year 1; the asset then reaches S in year ${y}`] : [], [`<b>D = ${Rs(r2(D))} p.a.; rate ${fmt(rate, 2)}% on cost</b>`]))}</div><div>${table(['year', 'depreciation ₹', 'accumulated ₹', 'book value ₹'], rows, {firstTxt:true})}</div></div>`; };
  bind(['dpC', 'dpF', 'dpI', 'dpS', 'dpn', 'dpM'], run); loadBook('dp', ['dpC', 'dpF', 'dpI', 'dpS', 'dpn', 'dpM'], run); run();
};

/* ----- book extras ----- */
RD.extra = () => `
 <section class="panel"><h2>Nominal and effective rate ${NOT}</h2>
  <p class="note">A nominal rate r converted m times a year grows money like the effective rate r<sub>eff</sub> = (1 + r/m)<sup>m</sup> − 1; continuously, r<sub>eff</sub> = e<sup>r</sup> − 1. To compare offers, compare effective rates. (Revision of Class XI.)</p>
  <div class="ctrl"><label>offer A: ${nIn('erA', 10, 70, 'step="0.05"')}% <select id="erAm"><option value="1">annually</option><option value="2" selected>half-yearly</option><option value="4">quarterly</option><option value="12">monthly</option><option value="365">daily</option><option value="0">continuously</option></select></label><label>offer B: ${nIn('erB', 9.5, 70, 'step="0.05"')}% <select id="erBm"><option value="1">annually</option><option value="2">half-yearly</option><option value="4">quarterly</option><option value="12">monthly</option><option value="365">daily</option><option value="0" selected>continuously</option></select></label></div>
  <div id="erOut"></div></section>
 <section class="panel"><h2>Stocks and shares ${NOT}</h2>
  <p class="note">"₹3,200 of 7½% stock at 107" = stock of face value ₹3,200, dividend 7½% of the FACE value, price ₹107 per ₹100 of stock. Brokerage is added when buying and subtracted when selling. Return on investment = income ÷ money actually paid. Equity shareholders are owners (dividend may vary, voting rights, highest risk); debenture holders are creditors (fixed interest even in a loss, no votes).</p>
  <div class="ctrl"><label>stock (face) ₹ ${nIn('skF', 3200, 90)}</label><label>dividend % ${nIn('skc', 7.5, 70, 'step="0.25"')}</label><label>price per ₹100 ${nIn('skq', 107, 70, 'step="0.25"')}</label><label>brokerage % ${nIn('skb', 0.5, 60, 'step="0.125"')}</label><label><select id="skT"><option value="0">buy</option><option value="1">sell</option></select></label></div>
  <div id="skOut"></div></section>
 <section class="panel"><h2>Other depreciation methods ${NOT}</h2>
  <p class="note"><b>Sum-of-years-digits:</b> year k's charge = (C − S) × (years left, counted backwards) ÷ (1 + 2 + … + n). <b>Reducing balance:</b> a fixed r% of the previous book value each year; book value after n years S = C(1 − r)<sup>n</sup>. Both charge more in the early years than the straight line.</p>
  <div class="ctrl"><label>cost ₹ ${nIn('omC', 10000, 90)}</label><label>scrap ₹ ${nIn('omS', 0, 80)}</label><label>life ${nIn('omn', 4, 60, 'min="1" max="20"')}</label><label>reducing-balance rate % ${nIn('omr', 40, 60, 'step="1"')}</label></div>
  <div id="omOut"></div></section>`;
AD.extra = () => {
  const er = () => { const f = (r, m) => m === 0 ? Math.exp(r / 100) - 1 : Math.pow(1 + r / 100 / m, m) - 1, A = val('erA'), B = val('erB'), am = +$('#erAm').value, bm = +$('#erBm').value, ea = f(A, am) * 100, eb = f(B, bm) * 100;
    const w = m => m === 0 ? 'continuously: e<sup>r</sup> − 1' : `(1 + r/${m})<sup>${m}</sup> − 1`;
    $('#erOut').innerHTML = `<div class="stats-row"><div class="stat a1"><span>A effective</span><b>${fmt(ea, 4)}%</b></div><div class="stat a2"><span>B effective</span><b>${fmt(eb, 4)}%</b></div></div>${steps([`A: ${w(am)} with r = ${fmt(A / 100, 4)} ⇒ ${fmt(ea, 4)}%`, `B: ${w(bm)} with r = ${fmt(B / 100, 4)} ⇒ ${fmt(eb, 4)}%`, `<b>${Math.abs(ea - eb) < 1e-9 ? 'Equal' : `${ea > eb ? 'A' : 'B'} grows money faster`}</b> — better to invest at; worse to borrow at.`])}`; };
  bind(['erA', 'erAm', 'erB', 'erBm'], er); er();
  const sk = () => { const F = Math.max(0, val('skF')), c = val('skc'), q = val('skq'), b = val('skb'), sell = $('#skT').value === '1', o = T.stock({F, q, brk:b, sell}), inc = F * c / 100;
    $('#skOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>${sell ? 'Cash realised' : 'Cash needed'}</span><b>${Rs(r2(o.ans))}</b></div><div class="stat a2"><span>Yearly income (on face)</span><b>${Rs(r2(inc))}</b></div>${sell ? '' : `<div class="stat a1"><span>Return on investment</span><b>${fmt(inc / o.ans * 100, 2)}%</b></div>`}<div class="stat"><span>Quoted at</span><b>${q > 100 ? 'premium' : q < 100 ? 'discount' : 'par'}</b></div></div>${tplSteps(o)}`; };
  bind(['skF', 'skc', 'skq', 'skb', 'skT'], sk); sk();
  const om = () => { const Cc = Math.max(1, val('omC', 1)), S = Math.max(0, Math.min(Cc, val('omS'))), n = Math.max(1, Math.min(20, Math.round(val('omn', 1)))), r = Math.max(0, Math.min(99, val('omr'))), sum = n * (n + 1) / 2;
    const sl = [], sy = [], wd = [], rows = []; let a = 0;
    for (let k = 0; k <= n; k++){ if (k) a += (Cc - S) * (n - k + 1) / sum; sl.push([k, Cc - k * (Cc - S) / n]); sy.push([k, Cc - a]); wd.push([k, Cc * Math.pow(1 - r / 100, k)]);
      if (k) rows.push([k, mny((Cc - S) / n), mny((Cc - S) * (n - k + 1) / sum), fix(wd[k - 1][1] - wd[k][1], 2), mny(sl[k][1]), mny(sy[k][1]), fix(wd[k][1], 2)]); }
    $('#omOut').innerHTML = `${legend([['var(--a1)', 'straight line'], ['var(--a2)', 'sum of years digits'], ['var(--a3)', `reducing balance ${r}%`]])}${lineChart([{pts:sl, color:'var(--a1)', dots:true}, {pts:sy, color:'var(--a2)', dots:true}, {pts:wd, color:'var(--a3)', dots:true}], {xl:'year', yfmt:yR, xint:true, y0:0, aria:'book value under three methods'})}
     ${table(['year', 'dep. SLM', 'dep. SYD', `dep. WDV ${r}%`, 'BV SLM', 'BV SYD', 'BV WDV'], rows, {firstTxt:true})}<p class="note">The reducing-balance rate that ends exactly at the scrap value is r = 1 − (S/C)<sup>1/n</sup>${S > 0 ? ` = ${fmt((1 - Math.pow(S / Cc, 1 / n)) * 100, 2)}%` : ' (with S = 0 it never quite reaches 0)'}.</p>`; };
  bind(['omC', 'omS', 'omn', 'omr'], om); om();
};

/* ----- trainer, examples, quiz, sheet ----- */
RD.which = () => `
 <section class="panel"><h2>Which formula? Recognise the question type</h2>
  <p class="lede">Half the marks are in spotting the right tool. Picture the time-line, then pick one.</p><div id="wq"></div></section>`;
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
  <p class="lede">${EX.length} questions: every worked example and every exercise question of the book's Unit 7 (${EX.filter(e => e.src !== NP).length}), plus ${EX.filter(e => e.src === NP).length} from the Notes. Topics marked "(extra)" are in the book but not in the 2026-27 exam. Where the book's key is wrong, the step marked 📕 says why.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS)].map(([k, v]) => `<button class="btn small ${EXF === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS).filter(([k]) => GEN[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX.filter(e => EXF === 'all' || e.topic === EXF).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS[e.topic] + (EXTRA[e.topic] ? ' · not examined' : '')}, e)))).join('')}</div>`;
AD.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx(b.dataset.gen), {fresh:true})));
};
RD.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">MCQ, Assertion–Reason and case questions. Every answer comes with its reason; your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AD.quiz = () => quizStart();
RD.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [
    ['Rate & periods', 'i = r ÷ (100 m), n = m × years · s(n, i) = [(1 + i)<sup>n</sup> − 1]/i (amount) · a(n, i) = [1 − (1 + i)<sup>−n</sup>]/i (present value)'],
    ['Perpetuity', 'end of each period: P = R/i · beginning: P = R + R/i · unknown R = P·i · unknown rate i = R/P, then × m · the amount is not defined'],
    ['Sinking fund', 'end: A = R·s(n, i) ⇒ R = A·i/[(1 + i)<sup>n</sup> − 1] · beginning: A = R·s(n, i)(1 + i) · replacement: A = new cost − scrap'],
    ['Bond', 'V = R·a(n, i) + C(1 + i)<sup>−n</sup> · R = F × coupon rate per period · C = F at par, 1.05F "at 105" · i = yield per period'],
    ['Yields', 'coupon rate = annual coupon/F · current yield = annual coupon/price · YTM: rate making V = price (trial + interpolation) · discount: YTM > CY > coupon; premium: reverse'],
    ['EMI', 'flat: I = Prt, EMI = (P + I)/n · reducing: R = P·i/[1 − (1 + i)<sup>−n</sup>] = P·i(1 + i)<sup>n</sup>/[(1 + i)<sup>n</sup> − 1], i = r/1200, n = months'],
    ['Amortization', 'balance after k EMIs = R·a(n − k, i) · interest in EMI k = i × balance before it · total interest = nR − P'],
    ['CAGR', 'CAGR = [(EV/SV)<sup>1/n</sup> − 1] × 100 · EV = SV(1 + CAGR)<sup>n</sup> · n = log(EV/SV)/log(1 + CAGR) · n = gaps between years'],
    ['Linear depreciation', 'D = (C − S)/n · rate = D/C × 100 · book value = C − kD · C includes freight, carriage, installation · part year: D × months/12'],
    ['Extras (not examined)', 'r<sub>eff</sub> = (1 + r/m)<sup>m</sup> − 1, e<sup>r</sup> − 1 · stock cost = (price ± brokerage)/100 × face · SYD: (C − S) × digit/Σdigits · WDV: S = C(1 − r)<sup>n</sup>']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Using the yearly rate with half-yearly, quarterly or monthly payments; n in years instead of periods.</li><li>Perpetuity "at the beginning" without the extra R; giving the rate per period when the annual rate is asked.</li><li>Sinking fund with a(n, i) instead of s(n, i); forgetting to subtract the scrap value.</li>
  <li>Bond coupon worked on the redemption price; forgetting C(1 + i)<sup>−n</sup>; not halving both rates for half-yearly coupons.</li><li>Including the down payment in the loan; cutting i = 0.07/12 to 0.0058; flat interest for one year only.</li>
  <li>CAGR with n = number of years listed instead of gaps; using middle values; missing "− 1" or "× 100".</li><li>Leaving freight or installation out of the cost; ignoring the scrap value; "value after the whole life" given as the cost.</li>
  <li>Book slips (recomputed): Ex 6 ₹19,173.87 (book ₹19,173.25, rounded s); Ex 10 ₹1,792.77 (book ₹1,792, a(10, 0.1) cut to 6.14, and (1.01)<sup>−10</sup> printed for (1.1)<sup>−10</sup>); Ex 11 ₹1,926.08 (last line says ₹1,927); Ex 14 a(108, 0.0075) = 73.83938, not 73.83916; Ex 19, 20: 56.51%, 18.64% (book cuts to 56.50%, 18.63%); the bond formula box writes R = C × i<sub>d</sub> with C the redemption price — the coupon is on the face value. Keys: 7.1 Q6 ₹368.54 (key ₹373.60), Q7 ₹2,401.20 (key ₹2,408.19), Q8 ₹5,968.41 (key ₹5,968.8, rounding); 7.2 Q3 ₹1,21,969.29 (key ₹94,671 uses 6.75% per half-year), Q5 ₹1,201.30 (key ₹1,201.20), Q6 ₹963.04 (printed on line 5); 7.3 Q2 ₹7,183.87 (key ₹7,179, i cut to 0.0058), Q4 ₹2,152.06 and ₹1,08,247.20 (key ₹2,152.42 and ₹1,08,290.4), Q5 ₹8,547.40 (key ₹8,547.20); 7.7 Q8 value after four years ₹30,000 (key prints the cost ₹3,30,000). Extras: 7.4 Q4 ₹21,550.28 (key ₹21,560); 7.6 Q2 ₹2,336.30 (key ₹2,298 uses ₹2,400 of stock); 7.7 Q4 ₹8,235.65 (key ₹8,224), Q5 ₹203.63 (key ₹203.50); Ex 28 table prints 3,000 for year 3 (it is 2,000); Ex 15, 17, 18(ii) 23.46%, 9.97%, 6.14% (book cuts the decimals).</li></ul></section>`;

/* ================= XII09 UPGRADE (2026-12-06): an animation, an example dropdown and commerce cards on every concept tab =================
   Every dropdown item is built by the SAME templates (T.*) as the Worked examples tab; its scene data comes from the same p.
   Scene ids = xbox ids: zpp perpetuity · zsf sinking fund · zbd bonds · zem EMI · zcg CAGR · zdp depreciation · zxt extras. */
const zSeg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const zW = id => { const el = document.getElementById(id); return Math.max(280, Math.min(720, el && el.clientWidth ? el.clientWidth : 560)); };
const zSvg = (w, h, g, aria) => `<svg class="chart" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${aria}">${g}</svg>`;
const zSt = (l, v, c = '') => `<div class="stat ${c}"><span>${l}</span><b>${v}</b></div>`;
const zFin = (l, v, done) => `<p class="${done ? 'tip' : 'note'}" style="margin:8px 0 0">${l} <b class="zfin">${done ? v : '… press ▶ Play or drag the slider to the end'}</b></p>`;
const zPut = (id, svg, side) => { const g = document.getElementById(id + 'G'), r = document.getElementById(id + 'R'); if (g) g.innerHTML = svg; if (r) r.innerHTML = side; };
const zTick = (x, y, s, st = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${st}>${s}</text>`;
const zYax = (L, w, h, B, top, Y) => niceTicks(0, top, 4).filter(v => v <= top).map(v => `<line class="gridl" x1="${L}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 5}" y="${Y(v) + 4}" text-anchor="end">${yR(v)}</text>`).join('');

/* ----- perpetuity: each payment shrinks to its value today; the pot fills up to R/i ----- */
function zPerp(d, t){
  const w = zW('zppG'), h = 250, L = 12, PW = 64, B = 30, T0 = 24, K = 16, {R, i} = d, P = R / i + (d.due ? R : 0);
  const x1 = w - PW - 30, bw = (x1 - L) / K, Yb = v => h - B - v / R * (h - B - T0), shown = zSeg(t, 0, 0.72) * K, s2 = zSeg(t, 0.78, 1);
  let g = `<line class="axis" x1="${L}" x2="${x1}" y1="${h - B}" y2="${h - B}"/>`, sum = 0, sumK = 0, cnt = 0;
  for (let j = 0; j < K; j++){ const tt = d.due ? j : j + 1, v = R * Math.pow(1 + i, -tt), f = Math.max(0, Math.min(1, shown - j)), x = L + j * bw + bw * 0.14, ww = bw * 0.72; sumK += v;
    if (j % (bw < 26 ? 3 : 1) === 0) g += zTick(x + ww / 2, h - B + 15, 't=' + tt);
    if (f <= 0) continue; sum += v * f; if (f >= 1) cnt++;
    const hv = R + (v - R) * f;
    g += `<rect x="${x}" y="${Yb(R)}" width="${ww}" height="${h - B - Yb(R)}" style="fill:var(--a2);opacity:.22"/><rect x="${x}" y="${Yb(hv)}" width="${ww}" height="${h - B - Yb(hv)}" style="fill:var(--a1);opacity:.85"/>`; }
  const pot = sum + s2 * (P - sumK), px = w - PW - 8, Yp = v => h - B - v / P * (h - B - T0);
  g += `<rect x="${px}" y="${T0}" width="${PW}" height="${h - B - T0}" style="fill:none;stroke:var(--line);stroke-width:1.5"/><rect x="${px}" y="${Yp(pot)}" width="${PW}" height="${h - B - Yp(pot)}" style="fill:var(--accent);opacity:.75"/>
    <line x1="${px - 6}" x2="${px + PW + 6}" y1="${T0}" y2="${T0}" style="stroke:var(--accent);stroke-width:2" stroke-dasharray="5 3"/>${zTick(px + PW / 2, T0 - 7, 'P = R/i' + (d.due ? ' + R' : ''), 'style="fill:var(--accent);font-weight:600"')}${zTick(px + PW / 2, h - B + 15, 'today')}
    <text x="${L + 2}" y="${T0 - 8}" style="fill:var(--ink)">R = ${Rs(R)} a ${per(d.m)}</text>`;
  const fin = d.ask === 'r' ? `${fmt(i * d.m * 100, 4)}% p.a.` : d.ask === 'R' ? Rs(R) : Rs(r2(P)), lab = d.ask === 'r' ? `i = R ÷ P = ${d6(i)} per ${per(d.m)}; yearly rate =` : d.ask === 'R' ? `R = P × i =` : 'Present value P =';
  zPut('zpp', zSvg(w, h, g, 'present values of perpetuity payments filling up to R over i'),
    `<div class="stats-row">${zSt('payments counted', t >= 1 ? 'all (∞)' : cnt, 'a1')}${zSt('their value today', Rs(r2(pot)), 'acc')}${zSt('share of P', fmt(pot / P * 100, 1) + '%', 'a2')}</div>
     <p class="note">${t < 0.78 ? `Payment t is worth R(1 + i)<sup>−t</sup> today, i = ${d6(i)} per ${per(d.m)}. Far-off payments shrink, so the pot fills more and more slowly.` : `All the payments after the first ${K} add the last ${Rs(r2(P - sumK))}: an infinite G.P. with a finite sum.`}</p>
     <p class="note">Check: interest on ${Rs(r2(R / i))} for one ${per(d.m)} = ${Rs(r2(R))}, exactly one payment${d.due ? ' (plus the payment made today)' : ''}.</p>${zFin(lab, fin, t >= 1)}`);
}

/* ----- sinking fund: deposits stack up, interest grows on top, the fund reaches the target ----- */
function zSink(d, t){
  const w = zW('zsfG'), h = 250, L = 58, Rg = 10, B = 34, T0 = 22, {R, i, n, due, m} = d; let f = 0; const cl = [];
  for (let k = 1; k <= n; k++){ const base = due ? f + R : f; f = base * (1 + i) + (due ? 0 : R); cl.push(f); }
  const A = d.A != null ? d.A : f, top = Math.max(A, f) * 1.08, Y = v => h - B - v / top * (h - B - T0), bw = (w - L - Rg) / n, kk = Math.round(t * n), step = Math.max(1, Math.ceil(n / Math.floor((w - L) / 34)));
  let g = zYax(L, w - Rg, h, B, top, Y) + `<line class="axis" x1="${L}" x2="${w - Rg}" y1="${h - B}" y2="${h - B}"/>`;
  for (let k = 1; k <= kk; k++){ const x = L + (k - 1) * bw + bw * 0.12, ww = Math.max(1, bw * 0.76), dep = R * k;
    g += `<rect x="${x}" y="${Y(dep)}" width="${ww}" height="${h - B - Y(dep)}" style="fill:var(--a2);opacity:.8"/><rect x="${x}" y="${Y(cl[k - 1])}" width="${ww}" height="${Math.max(0, Y(dep) - Y(cl[k - 1]))}" style="fill:var(--a1);opacity:.85"/>`; }
  for (let k = step; k <= n; k += step) g += zTick(L + (k - 0.5) * bw, h - B + 15, m > 1 ? fmt(k / m, 2) : k);
  g += `<line x1="${L}" x2="${w - Rg}" y1="${Y(A)}" y2="${Y(A)}" style="stroke:var(--accent);stroke-width:2" stroke-dasharray="6 4"/><text x="${L + 4}" y="${Y(A) - 6}" style="fill:var(--accent);font-weight:600">target A = ${Rs(r2(A))}</text>
    <text class="axlbl" x="${(L + w) / 2}" y="${h - 4}" text-anchor="middle">years (green = deposits so far, orange = interest earned)</text>`;
  const now = kk ? cl[kk - 1] : 0;
  zPut('zsf', zSvg(w, h, g, 'sinking fund deposits and interest building up to the target'),
    `<div class="stats-row">${zSt('deposits made', `${kk} of ${n}`)}${zSt('you put in', Rs(r2(R * kk)), 'a2')}${zSt('interest earned', Rs(r2(now - R * kk)), 'a1')}${zSt('fund now', Rs(r2(now)), 'acc')}</div>
     <p class="note">Each ${per(m)}: ${due ? 'deposit first, then the whole fund earns' : 'the fund earns'} ${fmt(i * 100, 4)}%${due ? '' : ', then the deposit is added'}. The interest bar grows faster and faster: interest earns interest.</p>
     ${zFin(d.ask === 'A' ? 'Fund at the end =' : `Each deposit R = A ÷ ${due ? 's(n, i)(1 + i)' : 's(n, i)'} =`, d.ask === 'A' ? Rs(r2(f)) : Rs(r2(R)), t >= 1)}`);
}

/* ----- bonds: every coupon and the redemption price discounted back to today; the pot is the price ----- */
function zBond(d, t){
  const w = zW('zbdG'), h = 250;
  if (d.mode === 'cy'){ const cp = d.F * d.c / 100, y = cp / d.P * 100, s = zSeg(t, 0, 0.5), s2 = zSeg(t, 0.5, 1), L = 150, X = v => L + v / d.P * (w - L - 20);
    const g = `<text x="8" y="70">market price</text><rect x="${L}" y="54" width="${(w - L - 20) * s}" height="26" style="fill:var(--a2);opacity:.8"/><text x="8" y="140">yearly coupon (${d.c}% of F)</text><rect x="${L}" y="124" width="${(X(cp) - L) * s2}" height="26" style="fill:var(--a1);opacity:.85"/>
      ${s >= 1 ? `<text x="${L + 6}" y="72" style="fill:var(--paper);font-weight:600">${Rs(d.P)}</text>` : ''}${s2 >= 1 ? `<text x="${X(cp) + 6}" y="142" style="fill:var(--a1);font-weight:600">${Rs(cp)}</text>` : ''}
      <text x="8" y="200" style="fill:var(--ink)">current yield = coupon ÷ price = ${fmt(s2 * y, 2)}%</text>`;
    return zPut('zbd', zSvg(w, h, g, 'current yield: coupon as a share of the price'), `<div class="stats-row">${zSt('face value', Rs(d.F))}${zSt('price', Rs(d.P), 'a2')}${zSt('coupon a year', Rs(cp), 'a1')}</div><p class="note">The current yield ignores the gain or loss at maturity; the YTM includes it.</p>${zFin('Current yield =', fmt(y, 2) + '%', t >= 1)}`); }
  const L = 12, PW = 64, B = 30, T0 = 24, {Rc, C, i, n, F, m} = d, x1 = w - PW - 30, bw = (x1 - L) / n, mx = Rc + C, Yb = v => h - B - Math.max(2, v / mx * (h - B - T0));
  const shown = zSeg(t, 0, 0.8) * n, aV = Rc * aF(n, i), cV = C * Math.pow(1 + i, -n), V = r2(r2(aV) + r2(cV));
  let g = `<line class="axis" x1="${L}" x2="${x1}" y1="${h - B}" y2="${h - B}"/>`, sum = 0, cs = 0, cr = 0;
  for (let k = 1; k <= n; k++){ const cash = Rc + (k === n ? C : 0), pv = cash * Math.pow(1 + i, -k), f = Math.max(0, Math.min(1, shown - k + 1)), x = L + (k - 1) * bw + bw * 0.14, ww = Math.max(1.5, bw * 0.72);
    if (n <= 12 || k % Math.ceil(n / 10) === 0 || k === n) g += zTick(x + ww / 2, h - B + 15, k);
    if (f <= 0) continue; sum += pv * f; cs += Rc * Math.pow(1 + i, -k) * f; if (k === n) cr = cV * f;
    const hv = cash + (pv - cash) * f;
    g += `<rect x="${x}" y="${Yb(cash)}" width="${ww}" height="${h - B - Yb(cash)}" style="fill:var(--a2);opacity:.22"/><rect x="${x}" y="${Yb(hv)}" width="${ww}" height="${h - B - Yb(hv)}" style="fill:${k === n ? 'var(--a3)' : 'var(--a1)'};opacity:.85"/>`; }
  const top = Math.max(V, F, C) * 1.05, px = w - PW - 8, Yp = v => h - B - v / top * (h - B - T0);
  g += `<rect x="${px}" y="${Yp(top)}" width="${PW}" height="${h - B - Yp(top)}" style="fill:none;stroke:var(--line);stroke-width:1.5"/><rect x="${px}" y="${Yp(sum)}" width="${PW}" height="${h - B - Yp(sum)}" style="fill:var(--accent);opacity:.75"/>
    <line x1="${px - 6}" x2="${px + PW + 6}" y1="${Yp(F)}" y2="${Yp(F)}" style="stroke:var(--ink);stroke-width:1.5" stroke-dasharray="4 3"/><text x="${px - 8}" y="${Yp(F) + 4}" text-anchor="end" style="fill:var(--ink)">F</text>${zTick(px + PW / 2, h - B + 15, 'today')}`;
  const kind = Math.abs(V - F) < 0.005 ? 'at par' : V > F ? 'at a premium (V > F)' : 'at a discount (V < F)';
  zPut('zbd', zSvg(w, h, g, 'bond cash flows discounted to today and added up'),
    `<div class="stats-row">${zSt('coupons valued', Rs(r2(cs)), 'a1')}${zSt('redemption valued', Rs(r2(cr)), 'a3')}${zSt('price so far', Rs(r2(sum)), 'acc')}</div>
     <p class="note">${d.mode === 'ytm' ? `Discounted at the YTM (${fmt(d.Y, 3)}% p.a., i = ${d6(i)} per ${per(m)}) the pieces add up to the market price ${Rs(d.P)}.` : `R = ${Rs(Rc)} per ${per(m)}, C = ${Rs(C)}, i = ${d6(i)}. V = R·a(n, i) + C(1 + i)<sup>−n</sup> = ${fix(aV, 2)} + ${fix(cV, 2)}.`} ${t >= 1 ? `The bond sells ${kind}.` : ''}</p>
     ${d.mode === 'ytm' ? zFin('YTM ≈', fmt(d.Y, 2) + '% p.a.', t >= 1) : zFin('Value V =', Rs(V), t >= 1)}`);
}

/* ----- EMI: each instalment split into interest and principal; the loan still owed drains away ----- */
function zEmi(d, t){
  const w = zW('zemG'), h = 250, L = 58, PW = 54, B = 34, T0 = 22, {Ln, i, n, flat} = d, R = d.R, stop = d.stop || n; let b = Ln; const S = [];
  for (let k = 1; k <= n; k++){ const it = flat ? d.If / n : b * i, pr = flat ? Ln / n : R - it; b -= pr; S.push([it, pr, Math.max(0, b)]); }
  const per1 = n <= 36 ? 1 : 12, G = Math.ceil(n / per1), kk = Math.round(t * stop), x1 = w - PW - 34, bw = (x1 - L) / G, emiM = S[0][0] + S[0][1], top = emiM * per1 * 1.12, Y = v => h - B - v / top * (h - B - T0);
  let g = zYax(L, x1, h, B, top, Y) + `<line class="axis" x1="${L}" x2="${x1}" y1="${h - B}" y2="${h - B}"/>`, Is = 0, Ps = 0;
  for (let q = 0; q < G; q++){ let a = 0, c = 0; for (let k = q * per1 + 1; k <= Math.min(n, (q + 1) * per1); k++) if (k <= kk){ a += S[k - 1][0]; c += S[k - 1][1]; }
    Is += a; Ps += c; const x = L + q * bw + bw * 0.12, ww = Math.max(1, bw * 0.76);
    if (G <= 12 || (q + 1) % Math.ceil(G / 10) === 0) g += zTick(x + ww / 2, h - B + 15, q + 1);
    if (a + c <= 0) continue;
    g += `<rect x="${x}" y="${Y(a)}" width="${ww}" height="${h - B - Y(a)}" style="fill:var(--a1);opacity:.85"/><rect x="${x}" y="${Y(a + c)}" width="${ww}" height="${Y(a) - Y(a + c)}" style="fill:var(--a2);opacity:.8"/>`;
    if (d.hi && per1 === 1 && q + 1 === d.hi) g += `<rect x="${x - 2}" y="${Y(a + c) - 2}" width="${ww + 4}" height="${h - B - Y(a + c) + 2}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`; }
  const owed = kk ? S[kk - 1][2] : Ln, px = w - PW - 8, Yp = v => h - B - v / Ln * (h - B - T0);
  g += `<rect x="${px}" y="${T0}" width="${PW}" height="${h - B - T0}" style="fill:none;stroke:var(--line);stroke-width:1.5"/><rect x="${px}" y="${Yp(owed)}" width="${PW}" height="${h - B - Yp(owed)}" style="fill:var(--accent);opacity:.7"/>${zTick(px + PW / 2, T0 - 7, 'owed', 'style="fill:var(--accent);font-weight:600"')}
    <text class="axlbl" x="${(L + x1) / 2}" y="${h - 4}" text-anchor="middle">${per1 === 1 ? 'month' : 'year'} (orange = interest, green = principal)</text>`;
  const ask = d.ask, fin = ask === 'flat' ? ['Flat EMI = (P + I) ÷ n =', Rs(r2((Ln + d.If) / n))] : ask === 'int' ? ['Total interest = nR − P =', Rs(r2(n * r2(R) - Ln))] : ask === 'bal' ? [`Still owed after ${d.k} EMIs = R·a(${n - d.k}, i) =`, Rs(r2(r2(R) * aF(n - d.k, i)))]
    : ask === 'intk' ? [`Interest part of EMI ${d.k} = i × loan before it =`, Rs(r2(i * R * aF(n - d.k + 1, i)))] : ask === 'prin' ? [`Principal repaid in ${d.k} EMIs = P − R·a(${n - d.k}, i) =`, Rs(r2(Ln - R * aF(n - d.k, i)))]
    : ask === 'yint' ? [`Interest paid in ${d.k} EMIs = kR − principal =`, Rs(r2(d.k * R - (Ln - R * aF(n - d.k, i))))] : ['EMI R = P·i ÷ [1 − (1 + i)<sup>−n</sup>] =', Rs(r2(R))];
  zPut('zem', zSvg(w, h, g, 'EMIs split into interest and principal while the loan is paid off'),
    `<div class="stats-row">${zSt('EMIs paid', `${kk} of ${n}`)}${zSt('interest so far', Rs(r2(Is)), 'a1')}${zSt('principal so far', Rs(r2(Ps)), 'a2')}${zSt('still owed', Rs(r2(owed)), 'acc')}</div>
     <p class="note">${flat ? `Flat rate: interest is charged on the whole ${Rs(Ln)} for the whole term, so the orange part never shrinks.` : `Reducing balance: interest = ${d6(i)} × the loan still owed, so the orange part shrinks and the green part grows every month.`}</p>${zFin(fin[0], fin[1], t >= 1)}`);
}

/* ----- CAGR: the smooth compound path from SV to EV against the actual values ----- */
function zCagr(d, t){
  const w = zW('zcgG'), {SV, g, n} = d, xs = t * n, smooth = [], N = 60;
  for (let q = 0; q <= N; q++){ const x = xs * q / N; smooth.push([x, SV * Math.pow(1 + g, x)]); }
  const act = (d.pts || []).filter(p => p[0] <= xs + 1e-9), cur = SV * Math.pow(1 + g, xs), y1 = Math.max(SV * Math.pow(1 + g, n), ...(d.pts || []).map(p => p[1]), SV) * 1.12;
  const ch = lineChart([{pts:smooth, color:'var(--a2)'}].concat(act.length > 2 ? [{pts:act, color:'var(--a1)', dots:true}] : act.map(q => ({pts:[q], color:'var(--a1)', dots:true})), [{pts:[[xs, cur]], color:'var(--accent)', dots:true}]), {w, h:250, x0:0, x1:n, y0:0, y1, xl:d.y0 != null ? `years after ${d.y0}` : 'years', yfmt:yR, aria:'smooth compound growth path from the starting to the ending value'});
  const fin = d.ask === 'EV' ? ['Ending value EV = SV(1 + CAGR)<sup>n</sup> =', Rs(r2(SV * Math.pow(1 + g, n)))] : d.ask === 'n' ? ['Number of years n =', `${Math.round(n)} years`] : ['CAGR = [(EV/SV)<sup>1/n</sup> − 1] × 100 =', fmt(g * 100, 2) + '%'];
  zPut('zcg', ch, `<div class="stats-row">${zSt('years gone', fmt(xs, 2))}${zSt('growth factor', '× ' + fmt(Math.pow(1 + g, xs), 4), 'a2')}${zSt('value on the smooth path', yR(cur), 'acc')}</div>
    <p class="note">Green: the same rate ${fmt(g * 100, 2)}% every year, compounding. ${(d.pts || []).length > 2 ? 'Orange: the actual values — they wander, but only the first and last decide the CAGR.' : ''} After ${fmt(n, 2)} years the path reaches ${yR(SV * Math.pow(1 + g, n))}.</p>${zFin(fin[0], fin[1], t >= 1)}`);
}

/* ----- depreciation: book value falls year by year; book value + accumulated depreciation = cost ----- */
function zDep(d, t){
  const id = d.el || 'zdp', w = zW(id + 'G'), h = 250, L = 58, Rg = 24, B = 34, T0 = 22, {cost, S, ch} = d, N = ch.length, stop = d.stop || N, kk = t * stop;
  const top = cost * 1.08, Y = v => h - B - v / top * (h - B - T0), bw = (w - L - Rg) / (N + 1);
  let g = zYax(L, w - Rg, h, B, top, Y) + `<line class="axis" x1="${L}" x2="${w - Rg}" y1="${h - B}" y2="${h - B}"/>`, acc = 0, lastC = 0, yr = 0;
  g += `<rect x="${L + bw * 0.14}" y="${Y(cost)}" width="${bw * 0.72}" height="${h - B - Y(cost)}" style="fill:var(--a1);opacity:.85"/>` + zTick(L + bw / 2, h - B + 15, 0);
  for (let k = 1; k <= N; k++){ const f = Math.max(0, Math.min(1, kk - k + 1)), x = L + k * bw + bw * 0.14, ww = bw * 0.72;
    if (N <= 14 || k % Math.ceil(N / 12) === 0) g += zTick(x + ww / 2, h - B + 15, k);
    if (f <= 0) continue; acc += ch[k - 1] * f; if (f >= 1){ yr = k; lastC = ch[k - 1]; }
    g += `<rect x="${x}" y="${Y(cost - acc)}" width="${ww}" height="${h - B - Y(cost - acc)}" style="fill:var(--a1);opacity:.85"/><rect x="${x}" y="${Y(cost)}" width="${ww}" height="${Y(cost - acc) - Y(cost)}" style="fill:var(--a2);opacity:.3"/>`; }
  if (S > 0) g += `<line x1="${L}" x2="${w - Rg}" y1="${Y(S)}" y2="${Y(S)}" style="stroke:var(--muted);stroke-width:1.5" stroke-dasharray="4 4"/><text x="${w - Rg + 3}" y="${Y(S) + 4}">S</text>`;
  g += `<text class="axlbl" x="${(L + w) / 2}" y="${h - 4}" text-anchor="middle">${d.unit || 'end of year'}</text>`;
  zPut(id, zSvg(w, h, g, 'book value falling year by year'),
    `<div class="stats-row">${zSt('year', yr)}${zSt('charge that year', Rs(r2(lastC)), 'a2')}${zSt('accumulated', Rs(r2(acc)), 'a2')}${zSt('book value', Rs(r2(cost - acc)), 'a1')}</div>
     <p class="note">Cost C = ${Rs(cost)}${S > 0 ? `, scrap S = ${Rs(S)} (dashed line)` : ''}. ${d.note || ''}</p>${zFin(d.fin[0], d.fin[1], t >= 1)}`);
}

/* ----- extras: compounding ladder (effective rate) and growing bars (stocks) ----- */
function zLad(d, t){
  const w = zW('zxtG'), yrs = d.years || 1, xs = t * yrs, cols = ['var(--a1)', 'var(--a2)'], ser = [];
  const val = (o, x) => o.m === 0 ? d.base * Math.exp(o.r * x) : d.base * Math.pow(1 + o.r / o.m, Math.floor(o.m * x + 1e-9));
  d.offers.forEach((o, j) => { const pts = []; if (o.m === 0) for (let q = 0; q <= 60; q++) pts.push([xs * q / 60, val(o, xs * q / 60)]);
    else { let v = d.base; pts.push([0, v]); for (let k = 1; k <= Math.floor(o.m * xs + 1e-9); k++){ pts.push([k / o.m, v]); v = val(o, k / o.m); pts.push([k / o.m, v]); } pts.push([xs, val(o, xs)]); }
    ser.push({pts, color:cols[j]}); });
  ser.push({pts:[[0, d.base], [xs, d.base * (1 + d.offers[0].r * xs)]], color:'var(--muted)', dash:'5 4'});
  const ymax = Math.max(...d.offers.map(o => val(o, yrs))) * 1.04, ch = lineChart(ser, {w, h:250, x0:0, x1:yrs, y0:d.base * 0.96, y1:ymax, xl:yrs === 1 ? 'part of the year' : 'years', yfmt:v => fmt(v, v < 1000 ? 2 : 0), aria:'compounding ladder'});
  zPut('zxt', ch, `<div class="stats-row">${d.offers.map((o, j) => zSt(o.lab, fmt(val(o, xs), 2), j ? 'a2' : 'a1')).join('')}</div>
    <p class="note">Each step is one conversion: the money is multiplied by (1 + r/m). The dashed line is simple interest at the first nominal rate — compounding ends above it.</p>${zFin(d.fin[0], d.fin[1], t >= 1)}`);
}
function zBars(d, t){
  const w = zW('zxtG'), rows = d.bars.length, h = 60 + rows * 52, L = 12, mx = Math.max(...d.bars.map(b => b[1])) * 1.05, X = v => v / mx * (w - L - 90);
  let g = ''; d.bars.forEach(([lab, v], j) => { const f = zSeg(t, j / rows * 0.9, (j + 1) / rows * 0.9), y = 30 + j * 52;
    g += `<text x="${L}" y="${y}" style="fill:var(--ink)">${lab}</text><rect x="${L}" y="${y + 6}" width="${Math.max(0, X(v) * f)}" height="22" style="fill:${['var(--a2)', 'var(--a1)', 'var(--a3)', 'var(--accent)'][j % 4]};opacity:.8"/>${f >= 1 ? `<text x="${L + X(v) + 6}" y="${y + 22}" style="fill:var(--ink);font-weight:600">${d.f ? d.f(v) : Rs(r2(v))}</text>` : ''}`; });
  zPut('zxt', zSvg(w, h, g, 'bars growing to each amount'), `<p class="note">${d.note || ''}</p>${zFin(d.fin[0], d.fin[1], t >= 1)}`);
}

/* ----- scene data from an item (same p as the template) ----- */
const slmCost = p => p.C + (p.add || []).reduce((s, x) => s + x[1], 0);
function zSlm(p, el){ const cost = slmCost(p), D = (cost - p.S) / p.n, mo = p.ask === 'part' ? p.months : 12, ch = []; let left = cost - p.S, y = 0;
  while (left > 1e-6 && y < 60){ const c = Math.min(y === 0 ? D * mo / 12 : D, left); ch.push(c); left -= c; y++; }
  const ask = p.ask || 'D', fin = ask === 'rate' ? ['Rate = D ÷ C × 100 =', `${fmt(D / cost * 100, 2)}% p.a.`] : ask === 'bv' ? [`Book value after ${p.k} years = C − kD =`, Rs(cost - p.k * D)] : ask === 'part' ? [`First year (${mo} months) = D × ${mo}/12 =`, Rs(r2(D * mo / 12))] : ['D = (C − S) ÷ n =', Rs(r2(D))];
  return {el, cost, S:p.S, ch, stop:ask === 'bv' ? p.k : ask === 'part' ? 1 : ch.length, fin, note:`D = (${mny(cost)} − ${mny(p.S)}) ÷ ${p.n} = ${mny(D)} a year: the same bite every year, so the book value falls in a straight line to S.`}; }
function zData(it){
  const p = it.p;
  switch (it.tpl){
    case 'perp': { const ask = p.ask || 'P', m = p.m || 1; let R = p.R, i; if (ask === 'r') i = p.R / p.P; else { i = p.r / 100 / m; if (ask === 'R') R = p.P * i; } return {k:'zpp', R, i, m, due:!!p.due, ask}; }
    case 'sink': { const m = p.m || 1, i = p.r / 100 / m, n = m * p.t, A = p.A != null ? p.A : p.newCost - (p.scrap || 0), R = A / (sF(n, i) * (p.due ? 1 + i : 1)); return {k:'zsf', R, i, n, m, due:!!p.due, A, ask:'R'}; }
    case 'sinkA': { const m = p.m || 1; return {k:'zsf', R:p.R, i:p.r / 100 / m, n:m * p.t, m, due:!!p.due, ask:'A'}; }
    case 'bond': { const m = p.m || 1; return {k:'zbd', Rc:p.F * p.c / 100 / m, C:p.F * (p.red || 100) / 100, i:p.y / 100 / m, n:m * p.t, F:p.F, m, mode:'bond'}; }
    case 'ytm': { const m = p.m || 1, Y = T.ytm(p).ans; return {k:'zbd', Rc:p.F * p.c / 100 / m, C:p.F, i:Y / 100 / m, n:m * p.t, F:p.F, m, mode:'ytm', Y, P:p.P}; }
    case 'cy': return {k:'zbd', mode:'cy', F:p.F, c:p.c, P:p.P};
    case 'flat': { const Ln = p.P - (p.down || 0); return {k:'zem', Ln, n:12 * p.t, flat:true, If:Ln * p.r * p.t / 100, ask:'flat'}; }
    case 'emi': { const Ln = p.P - (p.down || 0), i = p.r / 1200, n = Math.round(12 * p.t), R = Ln * i / (1 - Math.pow(1 + i, -n)), ask = p.ask || 'emi';
      return {k:'zem', Ln, i, n, R, ask, k:p.k, stop:ask === 'bal' ? p.k : ask === 'intk' ? p.k : n, hi:ask === 'intk' ? p.k : 0}; }
    case 'emiYear': return {k:'zem', Ln:p.L, R:p.R, i:p.r / 1200, n:p.n, k:p.k, stop:p.k, ask:p.ask === 'prin' ? 'prin' : 'yint'};
    case 'cagr': { const n = p.n != null ? p.n : p.y1 - p.y0; return {k:'zcg', SV:p.SV, n, g:Math.pow(p.EV / p.SV, 1 / n) - 1, y0:p.y0, pts:it.pts || [[0, p.SV], [n, p.EV]], ask:'g'}; }
    case 'cagrEV': return {k:'zcg', SV:p.SV, n:p.n, g:p.g / 100, pts:[[0, p.SV]], ask:'EV'};
    case 'cagrN': { const g = p.g / 100; return {k:'zcg', SV:p.SV, n:Math.log(p.EV / p.SV) / Math.log(1 + g), g, pts:[[0, p.SV]], ask:'n'}; }
    case 'slm': return Object.assign({k:'zdp'}, zSlm(p, 'zdp'));
    case 'slmInv': { const nn = (p.cost - p.S) / p.D, ch = []; let left = p.cost - p.S; while (left > 1e-6 && ch.length < 60){ const c = Math.min(p.D, left); ch.push(c); left -= c; }
      return {k:'zdp', el:'zdp', cost:p.cost, S:p.S, ch, fin:['Useful life n = (C − S) ÷ D =', `${fmt(nn, 2)} years`], note:`Each year takes ${Rs(p.D)} off; ${Rs(p.cost - p.S)} has to go, so it takes ${fmt(nn, 2)} years.`}; }
    case 'eff': return {k:'zxt', sc:'lad', base:100, offers:[{lab:p.cont ? `${p.r}% continuously` : `${p.r}% ${freq(p.m)}`, r:p.r / 100, m:p.cont ? 0 : p.m}], fin:['Effective rate =', `${fmt((p.cont ? Math.exp(p.r / 100) - 1 : Math.pow(1 + p.r / 100 / p.m, p.m) - 1) * 100, 2)}%`]};
    case 'stock': { const u = p.sell ? p.q - (p.brk || 0) : p.q + (p.brk || 0), v = u / 100 * p.F;
      return {k:'zxt', sc:'bars', bars:[['face value of the stock', p.F], [`market value at ${p.q}`, p.q / 100 * p.F], [p.sell ? 'cash after brokerage is taken off' : 'cash with brokerage added', v]], fin:[p.sell ? 'Cash realised =' : 'Cash needed =', Rs(r2(v))], note:'Price and brokerage are per ₹100 of stock; scale by face value ÷ 100.'}; }
    case 'syd': { const sum = p.n * (p.n + 1) / 2, W = p.C - (p.S || 0), ch = Array.from({length:p.n}, (_, k) => W * (p.n - k) / sum);
      return {k:'zxt', el:'zxt', cost:p.C, S:p.S || 0, ch, fin:['Charges:', ch.map(Rs).join(', ')], note:`Sum of the digits = ${sum}: year 1 takes ${p.n}/${sum}, the last year 1/${sum} of ${Rs(W)}.`}; }
    case 'wdv': { const f = 1 - p.r / 100, ch = Array.from({length:p.k}, (_, k) => p.C * Math.pow(f, k) * p.r / 100), b = p.C * Math.pow(f, p.k), b1 = p.C * Math.pow(f, p.k - 1);
      return {k:'zxt', el:'zxt', cost:p.C, S:0, ch, fin:p.ask === 'dep' ? [`Depreciation for year ${p.k} =`, Rs(r2(b1 - b))] : [`Book value after ${p.k} years =`, Rs(r2(b))], note:`Each year takes ${p.r}% of what is left, so the bites get smaller.`}; }
  }
  return null;
}
const ZS = {zpp:zPerp, zsf:zSink, zbd:zBond, zem:zEmi, zcg:zCagr, zdp:zDep, zxt:(d, t) => d.sc === 'lad' ? zLad(d, t) : d.sc === 'bars' ? zBars(d, t) : zDep(d, t)};

/* ----- load an example into the tab's widget (same controls as the "Book:" buttons) ----- */
function zCtl(it){
  const p = it.p, s = {};
  switch (it.tpl){
    case 'perp': if ((p.ask || 'P') === 'P') Object.assign(s, {ppT:p.due ? 1 : 0, ppm:p.m || 1, ppR:p.R, ppr:p.r}); else Object.assign(s, {pmU:p.ask, pmm:p.m || 1, pmP:p.P != null ? p.P : 20000, pmR:p.R != null ? p.R : 450, pmr:p.r != null ? p.r : 6}); break;
    case 'sink': Object.assign(s, {sfT:p.due ? 1 : 0, sfm:p.m || 1, sfA:p.A != null ? p.A : p.newCost, sfS:p.A != null ? 0 : p.scrap || 0, sfr:p.r, sft:p.t}); break;
    case 'bond': Object.assign(s, {bdm:p.m || 1, bdF:p.F, bdc:p.c, bdt:p.t, bdC:p.red || 100, bdy:p.y}); break;
    case 'ytm': Object.assign(s, {ytm:p.m || 1, ytF:p.F, ytc:p.c, ytt:p.t, ytP:p.P}); break;
    case 'flat': case 'emi': if (p.t >= 1 && Number.isInteger(p.t)) Object.assign(s, {emP:p.P, emD:p.down || 0, emr:p.r, emt:p.t, emK:p.k != null ? p.k : 12}); break;
    case 'emiYear': Object.assign(s, {emP:p.L, emD:0, emr:p.r, emt:p.n / 12, emK:p.k}); break;
    case 'cagr': Object.assign(s, {cgD:it.pts ? it.pts.map(q => `${(p.y0 || 0) + q[0]}: ${q[1]}`).join('; ') : p.y0 != null ? `${p.y0}: ${p.SV}; ${p.y1}: ${p.EV}` : `0: ${p.SV}; ${p.n}: ${p.EV}`, csU:'g', csS:p.SV, csE:p.EV, csn:p.n != null ? p.n : p.y1 - p.y0}); break;
    case 'cagrEV': Object.assign(s, {csU:'EV', csS:p.SV, csg:p.g, csn:p.n}); break;
    case 'cagrN': Object.assign(s, {csU:'n', csS:p.SV, csE:p.EV, csg:p.g}); break;
    case 'slm': { const fr_ = (p.add || []).filter(x => /freight|carriage/.test(x[0])).reduce((a, x) => a + x[1], 0), ins = (p.add || []).filter(x => !/freight|carriage/.test(x[0])).reduce((a, x) => a + x[1], 0);
      Object.assign(s, {dpC:p.C, dpF:fr_, dpI:ins, dpS:p.S, dpn:p.n, dpM:p.ask === 'part' ? p.months : 12}); break; }
    case 'eff': Object.assign(s, {erAm:p.cont ? 0 : p.m, erA:p.r}); break;
    case 'stock': Object.assign(s, {skT:p.sell ? 1 : 0, skF:p.F, skq:p.q, skb:p.brk || 0}); break;
    case 'syd': Object.assign(s, {omC:p.C, omS:p.S || 0, omn:p.n}); break;
    case 'wdv': Object.assign(s, {omC:p.C, omS:0, omn:Math.min(20, p.k), omr:p.r}); break;
  }
  Object.entries(s).forEach(([id, v]) => { const e = document.getElementById(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input')); });
}
const zLoad = k => it => { zCtl(it); const d = it.z || (it.z = zData(it)); if (d) playLoop(k, k === 'zcg' || k === 'zdp' ? 4 : 5, t => ZS[k](d, t), 1); };

/* ----- dropdown items ----- */
const zClean = s => String(s).replace(/<[a-zA-Z\/][^>]*>/g, '').replace(/&amp;/g, '&');
const zShort = (s, n = 56) => { const x = zClean(s); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
function zItem(e, tag, biz, extra = {}){ const b = buildEx(Object.assign({topicLabel:''}, e)); return Object.assign({id:e.id, t:e.t || ((e.src && e.src !== NP ? e.src + ' · ' : '') + zShort(e.q)), tag, q:e.q, steps:b.steps, biz, tpl:e.tpl.name, p:e.p, ans:b.ans}, extra); }
const zN = (id, t, tag, q, tpl, p, biz, extra) => zItem({id, t, q, tpl, p}, tag, biz, extra);
const zBook = (topic, tags = {}) => EX.filter(e => e.topic === topic).map(e => { const o = tags[e.id] || []; return zItem(e, o[0] || (e.src === NP ? 'Exam' : 'Book'), o[1] || '', o[2] || {}); });
const ZI = {
 zpp:() => zBook('perp', {pe11:['Commerce', 'Endowments, scholarships and prize funds are perpetuities: the trust spends only the interest, so the capital stays intact for ever.'], pe12:['Exam']}).concat([
  zN('pc1', 'Preference share paying ₹8 a year for ever, 10% return', 'Commerce', 'A company\'s preference share pays a fixed dividend of ₹8 at the end of every year for ever. An investor wants a 10% p.a. return. What is the most the share is worth to her?', T.perp, {R:8, r:10, m:1}, 'A fixed dividend for ever is valued like a perpetuity: price = dividend ÷ required return. If the market\'s required return rises, the price falls.'),
  zN('pc2', 'Perpetual lease: ₹25,000 a quarter at 10% quarterly', 'Commerce', 'A shop is let on a perpetual lease for ₹25,000 at the end of every quarter. Money is worth 10% p.a. compounded quarterly. What is the lease worth today?', T.perp, {R:25000, r:10, m:4}, 'Landlords and valuers price a never-ending rent as a perpetuity; this is the "capitalised value" of the rent.'),
  zN('pc3', 'Trust of ₹5,00,000: what prize every half-year?', 'Commerce', 'A trust has ₹5,00,000 invested at 6% p.a. compounded half-yearly. What prize can it pay at the end of every half-year for ever?', T.perp, {P:500000, r:6, m:2, ask:'R'}, 'The sustainable payout of any endowment is its interest: P × i. Paying more would eat the capital.'),
  zN('pc4', 'Temple upkeep ₹6,000 at the start of each month, 9% monthly', 'Commerce', 'A temple trust must pay ₹6,000 for upkeep at the BEGINNING of every month for ever. Money is worth 9% p.a. compounded monthly. How much must it set aside now?', T.perp, {R:6000, r:9, m:12, due:true}, 'When the first payment is due today, the fund must also cover that payment: R + R/i.'),
  zN('px1', 'Rate: ₹1,200 a quarter costs ₹80,000', 'Exam', 'A perpetuity of ₹1,200 at the end of every quarter costs ₹80,000. Find the rate of interest p.a. compounded quarterly.', T.perp, {R:1200, P:80000, m:4, ask:'r'}),
  zN('px2', '₹2,000 at the start of each half-year, 8% half-yearly', 'Exam', 'Find the present value of ₹2,000 paid at the beginning of every half-year for ever, money worth 8% p.a. compounded half-yearly.', T.perp, {R:2000, r:8, m:2, due:true})]),
 zsf:() => zBook('sink', {sf8:['Commerce', 'Companies set up a debenture redemption fund so that the cash to repay debenture holders is ready on the due date without a sudden strain on working capital.'], sf9:['Exam']}).concat([
  zN('sc1', 'Bus replacement: ₹12,00,000 new, ₹2,00,000 scrap, 6 years', 'Commerce', 'A transport company must replace a bus in 6 years. A new bus will cost ₹12,00,000 and the old one will sell for ₹2,00,000. Deposits at the end of every half-year earn 8% p.a. compounded half-yearly. Find each deposit.', T.sink, {newCost:1200000, scrap:200000, r:8, m:2, t:6}, 'An asset replacement fund turns one big future purchase into small planned amounts set aside from profits.'),
  zN('sc2', 'Computer lab ₹5,00,000 in 4 years, start of each quarter', 'Commerce', 'A school needs ₹5,00,000 in 4 years to upgrade its computer lab. It deposits at the BEGINNING of every quarter at 6% p.a. compounded quarterly. Find each deposit.', T.sink, {A:500000, r:6, m:4, t:4, due:true}, 'Depositing at the start of each period earns one extra period of interest, so each deposit can be a little smaller.'),
  zN('sc3', 'Redemption fund: ₹50,000 a year for 5 years at 7%', 'Commerce', 'A firm transfers ₹50,000 at the end of every year to a debenture redemption fund earning 7% p.a. How much will the fund hold after 5 years?', T.sinkA, {R:50000, r:7, m:1, t:5}, 'Auditors and lenders check that the fund will be large enough by the redemption date.'),
  zN('sx1', '₹2,50,000 in 5 years at 10% p.a.', 'Exam', 'How much must be deposited at the end of every year to accumulate ₹2,50,000 in 5 years at 10% p.a. compounded annually?', T.sink, {A:250000, r:10, m:1, t:5}),
  zN('sx2', 'Machine ₹80,000 new, scrap ₹8,000, 8 years at 6%', 'Exam', 'A machine will need replacing in 8 years by one costing ₹80,000; the old machine will fetch ₹8,000. Find the yearly deposit (end of year) at 6% p.a.', T.sink, {newCost:80000, scrap:8000, r:6, m:1, t:8})]),
 zbd:() => zBook('bond', {bo10:['Exam'], bo11:['Exam'], bo12:['Exam']}).concat([
  zN('bc1', 'Debenture issue: ₹1,000, 9% half-yearly, redeemed at 105', 'Commerce', 'A company issues ₹1,000 debentures with a 9% p.a. coupon paid half-yearly, redeemable at 105 after 6 years. Investors want 10% p.a. compounded half-yearly. At what price can it issue them?', T.bond, {F:1000, c:9, m:2, t:6, red:105, y:10}, 'If the coupon is below what investors want, the company must issue at a discount; the gap is a cost of borrowing.'),
  zN('bc2', 'Government bond ₹100, 7.5% half-yearly, yield falls to 6.5%', 'Commerce', 'A government bond has face value ₹100, a 7.5% p.a. coupon paid half-yearly and 10 years to maturity. Market yields have fallen to 6.5% p.a. compounded half-yearly. Find its value.', T.bond, {F:100, c:7.5, m:2, t:10, y:6.5}, 'When the RBI cuts rates and yields fall, existing bonds with higher coupons rise in price: banks holding them book a gain.'),
  zN('bc3', 'Current yield: ₹1,000, 6% coupon, price ₹960', 'Commerce', 'A ₹1,000 bond with a 6% coupon trades at ₹960. Find its current yield.', T.cy, {F:1000, c:6, P:960}, 'Brokers quote the current yield as the cash return on the price paid; it ignores the ₹40 gain at maturity.'),
  zN('bx1', '₹5,000, 10% annual, 3 years, yield 12%', 'Exam', 'Find the value of a ₹5,000 bond with a 10% annual coupon, redeemable at par in 3 years, to yield 12% p.a. effective.', T.bond, {F:5000, c:10, m:1, t:3, y:12}),
  zN('bx2', 'YTM: ₹1,000, 10% annual, 4 years, price ₹1,040', 'Exam', 'A ₹1,000 bond with a 10% annual coupon matures in 4 years and is priced at ₹1,040. Find its YTM.', T.ytm, {F:1000, c:10, m:1, t:4, P:1040})]),
 zem:() => zBook('emi', {em13:['Exam'], em14:['Exam']}).concat([
  zN('ec1', 'Car loan ₹6,00,000 at 8% flat, 3 years', 'Commerce', 'A car dealer offers a ₹6,00,000 loan at "only 8% flat" for 3 years. Find the EMI.', T.flat, {P:600000, r:8, t:3}, 'Dealers advertise flat rates because the number looks small; the real (reducing-balance) cost is almost double.'),
  zN('ec2', 'Same ₹6,00,000 at 8% reducing balance, 3 years', 'Commerce', 'A bank lends the same ₹6,00,000 at 8% p.a. compounded monthly (reducing balance) for 3 years. Find the EMI.', T.emi, {P:600000, r:8, t:3}, 'Compare with the flat-rate EMI: the bank\'s EMI is lower because interest is charged only on what is still owed.'),
  zN('ec3', 'Business loan ₹2,00,000 at 12%, 2 years: total interest', 'Commerce', 'A shopkeeper takes a ₹2,00,000 working-capital loan at 12% p.a. compounded monthly for 2 years. Find the total interest paid.', T.emi, {P:200000, r:12, t:2, ask:'int'}, 'The interest part of each EMI is a business expense in the profit and loss account; the principal part only reduces the loan.'),
  zN('ec4', 'Home loan ₹20,00,000 at 8.5%, 20 years: owed after 5 years', 'Commerce', 'A ₹20,00,000 home loan at 8.5% p.a. compounded monthly runs for 20 years. How much is still owed after 5 years (60 EMIs)?', T.emi, {P:2000000, r:8.5, t:20, ask:'bal', k:60}, 'Banks quote this "outstanding principal" when you prepay or move the loan to another bank.'),
  zN('ex1', 'Interest in EMI 1: ₹1,00,000 at 12% for 1 year', 'Exam', 'A loan of ₹1,00,000 at 12% p.a. compounded monthly is repaid in 12 EMIs. How much of the first EMI is interest?', T.emi, {P:100000, r:12, t:1, ask:'intk', k:1})]),
 zcg:() => zBook('cagr', {cg9:['Exam', '', {z:{k:'zcg', SV:10000, n:2, g:Math.sqrt(0.75) - 1, pts:[[0, 10000], [1, 15000], [2, 7500]], ask:'g'}}], cg10:['Commerce', 'Sales plans and budgets are built by compounding this year\'s figure at a target CAGR.']}).map(x => x.id === 'cg2' ? Object.assign(x, {pts:[[0, 53000], [1, 60786], [2, 73450], [3, 86000], [4, 105000]]}) : x.id === 'cg6' ? Object.assign(x, {pts:[[0, 300000], [1, 350000], [2, 400000], [3, 450000]]}) : x).concat([
  zN('gc1', 'Start-up revenue ₹40 lakh (2021) to ₹1.2 crore (2025)', 'Commerce', 'A start-up\'s revenue was ₹40,00,000 in 2021 and ₹1,20,00,000 in 2025. Find its CAGR.', T.cagr, {SV:4000000, EV:12000000, y0:2021, y1:2025}, 'Investors read revenue CAGR in pitch decks and annual reports to compare businesses of different sizes.'),
  zN('gc2', 'Mutual fund NAV ₹25 → ₹50 in 6 years', 'Commerce', 'A mutual fund\'s NAV rose from ₹25 to ₹50 in 6 years. Find its CAGR.', T.cagr, {SV:25, EV:50, n:6}, 'Fund fact sheets show returns as CAGR, so a 6-year doubling becomes one comparable yearly rate.'),
  zN('gc3', 'Sales ₹80 lakh growing at 15% CAGR: in 4 years?', 'Commerce', 'A firm\'s sales are ₹80,00,000 and the plan is to grow at a CAGR of 15%. What should sales be after 4 years?', T.cagrEV, {SV:8000000, g:15, n:4}, 'Management sets yearly targets by compounding: each year must deliver 15% on the previous year.'),
  zN('gx1', '₹50,000 doubled at 14.87%: how many years?', 'Exam', '₹50,000 grew to ₹1,00,000 at a CAGR of 14.87%. For how many years was it invested?', T.cagrN, {SV:50000, EV:100000, g:14.87})]),
 zdp:() => zBook('dep', {dp11:['Commerce', 'Accounts close on 31 March; an asset bought in October is used for only 6 months of that year, so only half a year\'s depreciation is charged.'], dp12:['Exam']}).concat([
  zN('dc1', 'Delivery van ₹9,00,000 + ₹50,000 registration, 5 years', 'Commerce', 'A delivery van costs ₹9,00,000 plus ₹50,000 registration (needed before it can be used). Life 5 years, scrap ₹1,50,000. Find the annual depreciation (straight-line).', T.slm, {C:900000, add:[['registration', 50000]], S:150000, n:5}, 'Every cost needed to bring the asset into use is capitalised; the yearly depreciation is an expense that spreads that cost over the years it earns.'),
  zN('dc2', 'Espresso machine bought 1 July, accounts close 31 March', 'Commerce', 'A café buys an espresso machine for ₹2,40,000 on 1 July; life 6 years, scrap ₹24,000; accounts close on 31 March. Find the depreciation for the first year.', T.slm, {C:240000, S:24000, n:6, ask:'part', months:9}, 'Depreciation is charged only for the months the asset was used in that accounting year.'),
  zN('dc3', 'Office furniture ₹1,20,000: book value after 6 years', 'Commerce', 'Office furniture costs ₹1,20,000, life 10 years, scrap ₹10,000. Find its book value after 6 years (straight-line).', T.slm, {C:120000, S:10000, n:10, ask:'bv', k:6}, 'The balance sheet shows fixed assets at book value: cost less accumulated depreciation.'),
  zN('dx1', 'Rate: ₹5,00,000 machine, scrap ₹50,000, 9 years', 'Exam', 'A machine costs ₹5,00,000, its scrap value is ₹50,000 and its life 9 years. Find the rate of depreciation on cost (straight-line).', T.slm, {C:500000, S:50000, n:9, ask:'rate'})]),
 zxt:() => {
  const s25 = (670 - 7800 * 9 / 108) / (8 / 90 - 9 / 108), lad = (base, offers, fin, years) => ({k:'zxt', sc:'lad', base, offers, fin, years});
  const Z = {ef1:lad(1800, [{lab:'₹1,800 at 1/9 per half-year', r:2 / 9, m:2}], ['Effective rate =', `${fmt((Math.pow(10 / 9, 2) - 1) * 100, 2)}%`]),
    ef3:lad(100, [{lab:'(a) 10% half-yearly', r:0.1, m:2}, {lab:'(b) 9.5% continuously', r:0.095, m:0}], ['Better:', '(a)']),
    ef8:lad(100, [{lab:'(a) 3% monthly', r:0.03, m:12}, {lab:'(b) 3.1% quarterly', r:0.031, m:4}], ['Better:', '(b)']),
    ef10:lad(12000, [{lab:'₹12,000 at 5% effective', r:0.05, m:1}], ['Amount =', Rs(r2(12000 * Math.pow(1.05, 12)))], 12),
    ef11:lad(100, [{lab:'(a) 8% effective', r:0.08, m:1}, {lab:'(b) 7.8% half-yearly', r:0.078, m:2}], ['Better:', '(a)']),
    st4:{k:'zxt', sc:'bars', bars:[['(a) 7.5% stock at 105: income on ₹9,870', 7.5 / 105 * 9870], ['(b) 6.5% stock at 94: income on ₹9,870', 6.5 / 94 * 9870]], fin:['Better:', '(a)'], note:'Invest the same sum (105 × 94 = ₹9,870) in each and compare the incomes.'},
    st5:{k:'zxt', sc:'bars', bars:[['face value 96 × ₹10', 960], ['at ¾ discount: 96 × ₹9.25', 96 * 9.25], ['+ ¼ brokerage: 96 × ₹9.50', 96 * 9.5]], fin:['Cost =', Rs(96 * 9.5)], note:'Brokerage is added when buying.'},
    st6:{k:'zxt', sc:'bars', bars:[['into 8% stock at 90', s25], ['into 9% stock at 108', 7800 - s25]], fin:['Split:', `${Rs(r2(s25))} and ${Rs(r2(7800 - s25))}`], note:'The two parts add up to the ₹7,800 from the sale, and the new income is ₹670.'},
    st9:{k:'zxt', sc:'bars', bars:[['(a) 11% stock at 143: return %', 11 / 143 * 100], ['(b) 9¾% stock at 117: return %', 9.75 / 117 * 100]], f:v => fmt(v, 2) + '%', fin:['Better:', '(b)'], note:'Return on money invested = dividend rate ÷ price × 100.'},
    st10:{k:'zxt', sc:'bars', bars:[['money invested: 88 × ₹30.25', 88 * 30.25], ['yearly income: 88 × ₹25 × 7.5%', 88 * 25 * 0.075]], fin:['Income and return:', `${Rs(165)}, ${fmt(165 / 2662 * 100, 2)}%`], note:'Dividend is on the face value; the return is on the money actually paid.'},
    st11:{k:'zxt', sc:'bars', bars:[['dividend per share: 9% of ₹25', 2.25], ['price paid = 2.25 ÷ 10%', 22.5]], f:v => Rs(v), fin:['Price per share =', Rs(22.5)], note:'The dividend is 10% of the price paid.'}};
  return zBook('eff').concat(zBook('stock'), zBook('dep2')).map(x => Z[x.id] ? Object.assign(x, {z:Z[x.id]}) : x).concat([
  zN('xc1', 'Credit card: 3% a month → effective yearly rate', 'Commerce', 'A credit card charges 3% a month on unpaid balances, i.e. 36% p.a. compounded monthly. Find the effective annual rate.', T.eff, {r:36, m:12}, 'Card issuers quote monthly rates; compounding makes the true yearly cost far higher than 12 × 3%.'),
  zN('xc2', 'Laptop ₹90,000 at 40% WDV: value after 3 years', 'Commerce', 'Under the income-tax rules a laptop costing ₹90,000 is depreciated at 40% a year on the written-down value. Find its value after 3 years.', T.wdv, {C:90000, r:40, k:3}, 'Tax law uses the written-down value method with fixed block rates; computers lose value fast, so the rate is high.')]); }};

const ZG = {zpp:'perp', zsf:'sink', zbd:'bond', zem:'emi', zcg:'cagr', zdp:'dep', zxt:['eff', 'stock', 'dep2']};
const zGen = k => () => { const tp = Array.isArray(ZG[k]) ? pick(ZG[k]) : ZG[k], g = GEN[tp](), b = buildEx(Object.assign({id:'n' + Math.random().toString(36).slice(2, 8), topic:tp}, g));
  return {id:b.id, t:'New · ' + zShort(g.q, 52), tag:'New', q:g.q, steps:b.steps, tpl:g.tpl.name, p:g.p, ans:b.ans}; };

/* ----- commerce cards ----- */
const ZB = {
 zpp:[['Preference shares and consols', 'A fixed dividend that never stops is a perpetuity: price = dividend ÷ required return. A ₹9 dividend at 12% is worth ₹75.'],
      ['Endowments and trusts', 'Scholarships, prizes and temple or school trusts spend only the interest. The capital needed is payment ÷ rate per period.'],
      ['Valuing steady rent or profit', 'Property valuers "capitalise" a steady rent: ₹3 lakh a year at 8% ⇒ ₹37.5 lakh. The same idea values a business with steady profits.']],
 zsf:[['Debenture redemption fund', 'Companies set aside equal amounts from profits so the money to repay debentures is ready on the due date.'],
      ['Replacing machines and vehicles', 'Fund needed = new cost − scrap value. Planning it as a sinking fund avoids a sudden loan when the machine wears out.'],
      ['Planned expansion', 'A shop saving for a new branch in 3 years works out the monthly transfer with R = A·i/[(1 + i)<sup>n</sup> − 1].']],
 zbd:[['Raising money with bonds', 'Companies and governments borrow by issuing bonds and debentures. The coupon is fixed; the price adjusts to what investors want to earn.'],
      ['Interest rates and bond prices', 'When market rates rise, existing bond prices fall (and vice versa). Banks and mutual funds track this every day.'],
      ['Choosing between bonds', 'Investors compare YTMs, not coupons: a 6% bond bought at a discount can earn more than an 8% bond bought at a premium.']],
 zem:[['Home, car and education loans', 'Banks use the reducing-balance EMI. Early EMIs are mostly interest, so prepaying early saves the most.'],
      ['Flat-rate offers', 'A "9% flat" dealer loan costs roughly as much as 16–17% on a reducing balance. Always convert before you sign.'],
      ['Loans in the accounts', 'Each EMI is split: the interest part is an expense in the profit and loss account; the principal part reduces the loan in the balance sheet.']],
 zcg:[['Comparing investments', 'Fund houses and brokers report CAGR so that a 3-year and a 7-year investment can be compared on one yearly rate.'],
      ['Company growth', 'Annual reports and analysts quote 5-year CAGRs of sales and profits; middle years with a dip do not change it.'],
      ['Setting targets', 'A target of doubling sales in 5 years needs a CAGR of 2<sup>1/5</sup> − 1 ≈ 14.87% a year.']],
 zdp:[['Matching cost with use', 'Depreciation spreads an asset\'s cost over the years it earns income, so each year\'s profit carries a fair share of it.'],
      ['Book value in the balance sheet', 'Fixed assets appear at cost less accumulated depreciation; at the end of the life this equals the scrap value.'],
      ['Planning replacement', 'The straight-line schedule shows when an asset will be fully written down, so a replacement (and a sinking fund) can be planned.']],
 zxt:[['Comparing loan and deposit offers', 'Banks must state an annual rate, but monthly or quarterly compounding changes the true cost; compare effective rates.'],
      ['Buying and selling shares', 'A broker\'s commission is added to the cost when you buy and taken off the proceeds when you sell; returns are on the money actually paid.'],
      ['Tax depreciation', 'The Income-tax Act uses the written-down value method with block rates (for example 15% for plant, 40% for computers).']]};

const ZT = {zpp:['perp', 'Watch it: payments for ever fill a finite pot', 'Each light bar is one payment; it shrinks to its value today (dark). The pot on the right adds them up and settles at P.', 'payments shrink to today\'s value'],
 zsf:['sink', 'Watch it: the fund grows to the target', 'Each bar is the fund after one more deposit: green = what you deposited, orange = interest earned. The last bar touches the target.', 'deposit after deposit'],
 zbd:['bond', 'Watch it: a bond\'s price is its cash flows brought to today', 'Light bars are the coupons and the redemption price; dark bars are their values today. The pot on the right is the fair price, with the face value F marked.', 'coupons discounted one by one'],
 zem:['emi', 'Watch it: where each EMI goes', 'Every EMI = interest (orange) + principal (green). The bar on the right is the loan still owed.', 'EMIs paid one by one'],
 zcg:['cagr', 'Watch it: one smooth compound path', 'The green path grows at the CAGR every year and joins the first and last values; the orange points are the actual values.', 'year by year'],
 zdp:['dep', 'Watch it: the book value falls in equal steps', 'Each bar is the cost: book value (orange) + depreciation so far (light green). The orange part falls by D every year down to the scrap value.', 'year by year'],
 zxt:['extra', `Watch it: book extras ${NOT}`, 'Effective-rate examples show the compounding ladder; stock examples build up the cash; depreciation examples show the book value falling.', 'step by step']};
Object.entries(ZT).forEach(([k, [tab, title, lead, plab]]) => {
  const r0 = RD[tab];
  RD[tab] = () => { const h = r0(), i = h.indexOf('</section>') + '</section>'.length;
    return h.slice(0, i) + `
 <section class="panel"><h2>${title}</h2><p class="note">${lead}</p>${player(k, plab)}<div class="scene"><div id="${k}G"></div><div id="${k}R"></div></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture${k === 'zxt' ? ' and the widgets' : ' and the widget'}</h3>${xbox(k, {items:ZI[k], gen:zGen(k), load:zLoad(k), label:'Examples', preGen:3})}</section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${ZB[k].map(([a, b]) => bizCard(a, b)).join('')}</div></section>` + h.slice(i); };
});
/* ==== end XII09 UPGRADE ==== */

LAB.examples = EX;
