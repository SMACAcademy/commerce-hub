/* ================= Chapter 13 · Interests and Annuities ================= */
const d5 = x => (+x.toFixed(6)).toString();          // show powers to ≤6 dp
const ann = (i, n) => (Math.pow(1 + i, n) - 1) / i;   // FV factor s(n,i)
const anp = (i, n) => (1 - Math.pow(1 + i, -n)) / i;  // PV factor a(n,i)
const freqName = m => ({1:'annually', 2:'half-yearly', 4:'quarterly', 12:'monthly', 52:'weekly', 365:'daily'})[m] || `${m} times a year`;
const perName = m => ({1:'year', 2:'half-year', 4:'quarter', 12:'month', 52:'week', 365:'day'})[m] || 'period';
const iStep = (r, m, t) => m === 1 ? `Annual compounding: i = ${F(r, '100')} = ${d5(r / 100)}${t != null ? `, n = ${t} years` : ''}` : `Rate per ${perName(m)}: i = ${F(r, `100 × ${m}`)} = ${d5(r / 100 / m)}${t != null ? `; number of ${perName(m)}s: n = ${m} × ${t} = ${m * t}` : ''}`;

/* ---------- templates: each returns {given, find, steps, ans, unit, ansText} ---------- */
const T13 = {
  si({P, R, T, ask = 'A'}){
    const I = P * R * T / 100, A = P + I;
    const steps = [`Simple interest is charged on the <b>original principal only</b>, so use SI = ${F('P × R × T', '100')}.`,
      `SI = ${F(`${fmt(P)} × ${fmt(R)} × ${fmt(T)}`, '100')} = <b>${rs(I)}</b>`];
    if (ask === 'A') steps.push(`Amount A = P + SI = ${rs(P)} + ${rs(I)} = <b>${rs(A)}</b>`);
    steps.push(`Answer: ${ask === 'A' ? `amount to be repaid = <b>${rs(A)}</b>` : `simple interest = <b>${rs(I)}</b>`}`);
    return {given:[`P = ${rs(P, 0)}`, `R = ${fmt(R)}% p.a. (simple)`, `T = ${fmt(T)} years`], find: ask === 'A' ? 'Amount A' : 'Simple interest SI', steps, ans: ask === 'A' ? A : I, unit:'₹', ansText: rs(ask === 'A' ? A : I)};
  },
  siRate({P, A, T}){
    const I = A - P, R = I * 100 / (P * T);
    return {given:[`P = ${rs(P, 0)}`, `A = ${rs(A, 0)}`, `T = ${fmt(T)} years`], find:'Rate R% p.a.',
      steps:[`First find the interest: SI = A − P = ${rs(A, 0)} − ${rs(P, 0)} = ${rs(I)}`, `Rearrange SI = PRT/100 to get R = ${F('100 × SI', 'P × T')}`, `R = ${F(`100 × ${fmt(I)}`, `${fmt(P)} × ${fmt(T)}`)} = <b>${fmt(R, 4)}%</b>`, `Answer: rate = <b>${fmt(R)}% p.a.</b>`],
      ans:R, unit:'%', ansText: pc(R)};
  },
  siMultiple({k, T}){
    const R = (k - 1) * 100 / T;
    return {given:[`Sum becomes ${k} times in ${T} years (SI)`], find:'Rate R% p.a.',
      steps:[`Let the principal be P = x. Then amount A = ${k}x.`, `SI = A − P = ${k}x − x = ${k - 1}x`, `R = ${F('100 × SI', 'P × T')} = ${F(`100 × ${k - 1}x`, `x × ${T}`)} — the x cancels.`, `R = ${F(100 * (k - 1), T)} = <b>${fmt(R)}%</b>`, `Answer: <b>${fmt(R)}% p.a.</b> (the principal does not matter!)`],
      ans:R, unit:'%', ansText: pc(R)};
  },
  siSplit({S, r1, t1, r2, t2}){
    const x = S * r2 * t2 / (r1 * t1 + r2 * t2);
    return {given:[`Total = ${rs(S, 0)}`, `Part 1: ${r1}% for ${t1} yr`, `Part 2: ${r2}% for ${t2} yr`, 'SI on both parts equal'], find:'The two parts (enter the first part)',
      steps:[`Let part 1 = x, so part 2 = ${fmt(S)} − x.`, `SI₁ = ${F(`x × ${r1} × ${t1}`, '100')}, SI₂ = ${F(`(${fmt(S)} − x) × ${r2} × ${t2}`, '100')}`, `Set SI₁ = SI₂: ${r1 * t1}x = ${r2 * t2}(${fmt(S)} − x)`, `${r1 * t1}x + ${r2 * t2}x = ${fmt(r2 * t2 * S)} ⇒ ${r1 * t1 + r2 * t2}x = ${fmt(r2 * t2 * S)}`, `x = ${rs(x)}; part 2 = ${rs(S - x)}`, `Answer: <b>${rs(x, 0)} at ${r1}%</b> and <b>${rs(S - x, 0)} at ${r2}%</b>`],
      ans:x, unit:'₹', ansText: rs(x, 0)};
  },
  siTwoAmounts({A1, t1, A2, t2}){
    const perYr = (A2 - A1) / (t2 - t1), P = A1 - perYr * t1, R = perYr * 100 / P;
    return {given:[`Amount after ${t1} yr = ${rs(A1, 0)}`, `Amount after ${t2} yr = ${rs(A2, 0)}`], find:'The sum P (and rate R)',
      steps:[`Quick method: the extra ${t2 - t1} years add interest only. SI for ${t2 - t1} years = ${rs(A2, 0)} − ${rs(A1, 0)} = ${rs(A2 - A1, 0)}`, `SI per year = ${F(fmt(A2 - A1), t2 - t1)} = ${rs(perYr)}`, `P = A after ${t1} yr − ${t1} year(s) of SI = ${rs(A1, 0)} − ${rs(perYr * t1)} = <b>${rs(P)}</b>`, `R = ${F('100 × SI per year', 'P')} = ${F(`100 × ${fmt(perYr)}`, fmt(P))} = <b>${fmt(R)}%</b>`, `Answer: sum = <b>${rs(P, 0)}</b>, rate = <b>${fmt(R)}% p.a.</b>`],
      ans:P, unit:'₹', ansText: rs(P, 0)};
  },
  ci({P, r, t, m = 1, ask = 'A'}){
    const i = r / 100 / m, n = m * t, f = Math.pow(1 + i, n), A = P * f, C = A - P;
    const steps = [`${m === 1 ? '' : `Compounding ${freqName(m)} ⇒ convert to periods. `}${iStep(r, m, t)}`, `Formula: A = P(1 + i)<sup>n</sup>`, `(1 + i)<sup>n</sup> = ${pw(d5(1 + i), n)} = ${d5(f)}`, `A = ${fmt(P)} × ${d5(f)} = <b>${rs(A)}</b>`];
    if (ask === 'CI') steps.push(`CI = A − P = ${rs(A)} − ${rs(P, 0)} = <b>${rs(C)}</b>`);
    steps.push(`Answer: ${ask === 'CI' ? `compound interest = <b>${rs(C)}</b>` : `maturity amount = <b>${rs(A)}</b>`}`);
    return {given:[`P = ${rs(P, 0)}`, `r = ${fmt(r)}% p.a., compounded ${freqName(m)}`, `t = ${fmt(t)} years`], find: ask === 'CI' ? 'Compound interest' : 'Amount A', steps, ans: ask === 'CI' ? C : A, unit:'₹', ansText: rs(ask === 'CI' ? C : A)};
  },
  ciFindP({C, r, t}){
    const f = Math.pow(1 + r / 100, t), P = C / (f - 1);
    return {given:[`CI = ${rs(C, 0)}`, `r = ${r}% p.a. (annual)`, `t = ${t} years`], find:'Principal P',
      steps:[`CI = A − P = P(1 + i)<sup>n</sup> − P = P[(1 + i)<sup>n</sup> − 1]`, `(1 + i)<sup>n</sup> = ${pw(d5(1 + r / 100), t)} = ${d5(f)}`, `So CI = P × ${d5(f - 1)}`, `P = ${F(fmt(C), d5(f - 1))} = <b>${rs(P)}</b>`, `Answer: principal = <b>${rs(P, 0)}</b>`],
      ans:P, unit:'₹', ansText: rs(P, 0)};
  },
  siVsCi({P, rs: R1, rc, t, who}){
    const S = P * R1 * t / 100, f = Math.pow(1 + rc / 100, t), C = P * (f - 1), d = S - C;
    return {given:[`${who[0]}: ${rs(P, 0)} at ${R1}% SI for ${t} yr`, `${who[1]}: ${rs(P, 0)} at ${rc}% CI (annual) for ${t} yr`], find:'Who pays more interest, and by how much',
      steps:[`${who[0]}: SI = ${F(`${fmt(P)} × ${R1} × ${t}`, '100')} = ${rs(S)}`, `${who[1]}: (1.${String(rc).padStart(2, '0')})<sup>${t}</sup> = ${d5(f)} ⇒ A = ${rs(P * f)}, CI = ${rs(C)}`, `Difference = ${rs(Math.abs(d))}`, `Answer: <b>${d > 0 ? who[0] : who[1]}</b> pays more, by <b>${rs(Math.abs(d))}</b>. (A lower rate with compounding can still beat a higher simple rate, or not — always compute!)`],
      ans:Math.abs(d), unit:'₹', ansText: rs(Math.abs(d))};
  },
  twoPhase({P, r1, m1, t1, r2, m2, t2}){
    const i1 = r1 / 100 / m1, n1 = m1 * t1, i2 = r2 / 100 / m2, n2 = m2 * t2, f1 = Math.pow(1 + i1, n1), f2 = Math.pow(1 + i2, n2), A = P * f1 * f2;
    return {given:[`P = ${rs(P, 0)}`, `First ${t1} yr: ${r1}% compounded ${freqName(m1)}`, `Next ${t2} yr: ${r2}% compounded ${freqName(m2)}`], find:'Amount after the whole period',
      steps:[`Phase 1: i₁ = ${d5(i1)}, n₁ = ${n1}. Phase 2: i₂ = ${d5(i2)}, n₂ = ${n2}.`, `The amount at the end of phase 1 becomes the principal of phase 2, so A = P(1 + i₁)<sup>n₁</sup>(1 + i₂)<sup>n₂</sup>`, `${pw(d5(1 + i1), n1)} = ${d5(f1)}; ${pw(d5(1 + i2), n2)} = ${d5(f2)}`, `A = ${fmt(P)} × ${d5(f1)} × ${d5(f2)} = <b>${rs(A)}</b>`, `Answer: <b>${rs(A)}</b> (book, using the bracket values 1.3727 and 1.4320: ₹39,314.13)`],
      ans:A, unit:'₹', ansText: rs(A)};
  },
  diffFindP({D, r}){
    const P = D / Math.pow(r / 100, 2);
    return {given:[`CI − SI for 2 years = ${rs(D, 0)}`, `r = ${r}% p.a. (annual)`], find:'The sum P',
      steps:[`For 2 years (annual compounding): CI − SI = P${pw(`${F('R', '100')}`, 2)} — the "interest on the first year's interest".`, `${fmt(D)} = P × ${pw(F(r, 100), 2)} = P × ${d5(Math.pow(r / 100, 2))}`, `P = ${F(fmt(D), d5(Math.pow(r / 100, 2)))} = <b>${rs(P)}</b>`, `Check: CI = P(1.${String(r).padStart(2, '0')}² − 1), SI = P × ${2 * r}/100 — their difference is ${rs(D, 0)} ✓`, `Answer: sum = <b>${rs(P, 0)}</b>`],
      ans:P, unit:'₹', ansText: rs(P, 0)};
  },
  ciTime({P, A, r, m}){
    const i = r / 100 / m, n = Math.log(A / P) / Math.log(1 + i), yrs = n / m;
    return {given:[`P = ${rs(P, 0)}`, `A = ${rs(A, 0)}`, `r = ${r}% p.a., compounded ${freqName(m)}`], find:'Time in years',
      steps:[`i = ${F(r, m === 1 ? 100 : `100 × ${m}`)} = ${d5(i)} per ${perName(m)}`, `${fmt(A)} = ${fmt(P)}(1 + ${d5(i)})<sup>n</sup> ⇒ (${d5(1 + i)})<sup>n</sup> = ${F(fmt(A), fmt(P))} = ${d5(A / P)}`, `Take logs: n = ${F(`log ${d5(A / P)}`, `log ${d5(1 + i)}`)} = ${F(d5(Math.log10(A / P)), d5(Math.log10(1 + i)))} = ${fmt(n, 2)} ${perName(m)}s`, m > 1 ? `n counts ${perName(m)}s, so time = ${F(fmt(n, 2), m)} = <b>${fmt(yrs, 2)} years</b>` : `Time = <b>${fmt(yrs, 2)} years</b>`, `Answer: about <b>${fmt(yrs, 2)} years</b>${m === 2 ? ' (≈ 3½ years)' : ''}`],
      ans:yrs, unit:'years', ansText: fmt(yrs, 2) + ' years', tol:0.01};
  },
  eff({r, m}){
    const i = r / 100, e = Math.pow(1 + i / m, m) - 1;
    return {given:[`Nominal rate = ${fmt(r)}% p.a.`, `Compounded ${freqName(m)} (n = ${m})`], find:'Effective rate r<sub>eff</sub>',
      steps:[`Formula: r<sub>eff</sub> = ${pw(`1 + ${F('i', 'n')}`, 'n')} − 1, with i as a decimal.`, `= ${pw(`1 + ${F(d5(i), m)}`, m)} − 1 = ${pw(d5(1 + i / m), m)} − 1`, `= ${d5(Math.pow(1 + i / m, m))} − 1 = ${d5(e)}`, `Answer: r<sub>eff</sub> = <b>${fmt(e * 100, 2)}%</b> (higher than the nominal ${fmt(r)}% because of compounding)`],
      ans:e * 100, unit:'%', ansText: pc(e * 100)};
  },
  nominal({e, m}){
    const x = Math.pow(1 + e / 100, 1 / m), i = m * (x - 1);
    return {given:[`Effective rate = ${fmt(e)}% p.a.`, `Compounded ${freqName(m)}`], find:'Nominal rate',
      steps:[`${d5(e / 100)} = ${pw(`1 + ${F('i', m)}`, m)} − 1 ⇒ ${pw(`1 + ${F('i', m)}`, m)} = ${d5(1 + e / 100)}`, `Take the ${m === 2 ? 'square' : m + 'th'} root: 1 + ${F('i', m)} = ${m === 2 ? `√${d5(1 + e / 100)}` : `${pw(d5(1 + e / 100), `1/${m}`)}`} = ${d5(x)}`, `${F('i', m)} = ${d5(x - 1)} ⇒ i = ${d5(i)}`, `Answer: nominal rate = <b>${fmt(i * 100, 2)}% p.a.</b>`],
      ans:i * 100, unit:'%', ansText: pc(i * 100)};
  },
  compare({A, B, purpose, names = ['A', 'B']}){
    const ea = Math.pow(1 + A.r / 100 / A.m, A.m) - 1, eb = Math.pow(1 + B.r / 100 / B.m, B.m) - 1;
    const pickA = purpose === 'invest' ? ea >= eb : ea <= eb, best = pickA ? ea : eb, tie = Math.abs(ea - eb) < 1e-9;
    return {given:[`${names[0]}: ${A.r}% p.a. compounded ${freqName(A.m)}`, `${names[1]}: ${B.r}% p.a. compounded ${freqName(B.m)}`, `Purpose: ${purpose === 'invest' ? 'investing (want the HIGHER effective rate)' : 'borrowing (want the LOWER effective rate)'}`], find:'The better option (enter its effective rate)',
      steps:[`Different compounding ⇒ compare <b>effective</b> rates, never the stated ones.`, `${names[0]}: ${pw(`1 + ${F(d5(A.r / 100), A.m)}`, A.m)} − 1 = ${pw(d5(1 + A.r / 100 / A.m), A.m)} − 1 = ${fmt(ea * 100, 2)}%`, `${names[1]}: ${pw(`1 + ${F(d5(B.r / 100), B.m)}`, B.m)} − 1 = ${pw(d5(1 + B.r / 100 / B.m), B.m)} − 1 = ${fmt(eb * 100, 2)}%`, tie ? `Answer: <b>no difference</b>: both have the same effective rate, ${fmt(best * 100, 2)}%.` : `Answer: choose <b>${pickA ? names[0] : names[1]}</b> (effective ${fmt(best * 100, 2)}%) — ${purpose === 'invest' ? 'it earns more' : 'it costs less'}.`],
      ans:best * 100, unit:'%', ansText: pc(best * 100)};
  },
  fv({R, r, m = 1, n, due = false, ask = 'FV'}){
    const i = r / 100 / m, s = ann(i, n), V = R * s * (due ? 1 + i : 1);
    const steps = [`Payments at the <b>${due ? 'beginning' : 'end'}</b> of each ${perName(m)} ⇒ <b>${due ? 'annuity due' : 'ordinary annuity'}</b>; "amount at the end" ⇒ <b>future value</b>.`,
      `i = ${F(r, m === 1 ? 100 : `100 × ${m}`)} = ${d5(i)}; n = ${n} payments`,
      `FV = R × ${F('(1 + i)<sup>n</sup> − 1', 'i')}${due ? ' × (1 + i)' : ''}`,
      `${pw(d5(1 + i), n)} = ${d5(Math.pow(1 + i, n))}, so ${F(`${d5(Math.pow(1 + i, n))} − 1`, d5(i))} = ${d5(s)}`,
      `FV = ${fmt(R)} × ${d5(s)}${due ? ` × ${d5(1 + i)}` : ''} = <b>${rs(V)}</b>`];
    if (ask === 'interest') steps.push(`Money actually deposited = R × n = ${fmt(R)} × ${n} = ${rs(R * n)}; interest earned = FV − deposits = <b>${rs(V - R * n)}</b>`);
    steps.push(`Answer: <b>${ask === 'interest' ? rs(V - R * n) : rs(V)}</b>`);
    return {given:[`R = ${rs(R, 0)} every ${perName(m)} (${due ? 'beginning' : 'end'})`, `r = ${fmt(r)}% p.a.${m > 1 ? `, compounded ${freqName(m)}` : ''}`, `n = ${n} payments`], find: ask === 'interest' ? 'Interest earned' : 'Future value (amount)', steps, ans: ask === 'interest' ? V - R * n : V, unit:'₹', ansText: rs(ask === 'interest' ? V - R * n : V)};
  },
  pv({R, r, m = 1, n, due = false}){
    const i = r / 100 / m, a = anp(i, n), V = R * a * (due ? 1 + i : 1);
    return {given:[`R = ${rs(R, 0)} every ${perName(m)} (${due ? 'beginning' : 'end'})`, `r = ${fmt(r)}% p.a.${m > 1 ? `, compounded ${freqName(m)}` : ''}`, `n = ${n} payments`], find:'Present value (worth today)',
      steps:[`"How much is it worth today / loan amount / invest now" ⇒ <b>present value</b>. Payments at the <b>${due ? 'beginning' : 'end'}</b> ⇒ <b>${due ? 'annuity due' : 'ordinary annuity'}</b>.`,
        `i = ${d5(i)}; n = ${n}`, `PV = R × ${F('1 − (1 + i)<sup>−n</sup>', 'i')}${due ? ' × (1 + i)' : ''}`,
        `${pw(d5(1 + i), M + n)} = ${d5(Math.pow(1 + i, -n))}, so ${F(`1 − ${d5(Math.pow(1 + i, -n))}`, d5(i))} = ${d5(a)}`,
        `PV = ${fmt(R)} × ${d5(a)}${due ? ` × ${d5(1 + i)}` : ''} = <b>${rs(V)}</b>`, `Answer: <b>${rs(V)}</b>`],
      ans:V, unit:'₹', ansText: rs(V)};
  },
  sinking({FV, r, m, t}){
    const i = r / 100 / m, n = m * t, s = ann(i, n), R = FV / s;
    return {given:[`Required fund = ${rs(FV, 0)} after ${t} years`, `r = ${r}% p.a. compounded ${freqName(m)}`, `Deposits at the end of each ${perName(m)}`], find:`Deposit per ${perName(m)}`,
      steps:[`A sinking fund is an <b>ordinary annuity</b> whose <b>FV</b> is known — solve for R.`, `${iStep(r, m, t)}`, `${fmt(FV)} = R × ${F(`${pw(d5(1 + i), n)} − 1`, d5(i))}`, `${pw(d5(1 + i), n)} = ${d5(Math.pow(1 + i, n))} ⇒ factor = ${d5(s)}`, `R = ${F(fmt(FV), d5(s))} = <b>${rs(R)}</b>`, `Answer: deposit <b>${rs(R)}</b> every ${perName(m)}`],
      ans:R, unit:'₹', ansText: rs(R)};
  },
  annuityR({FV, r, n}){
    const i = r / 100, s = ann(i, n), R = FV / s;
    return {given:[`Target = ${rs(FV, 0)} after ${n} years`, `r = ${r}% p.a.`, 'Deposits at the end of each year'], find:'Yearly deposit R',
      steps:[`Target is a future amount reached by regular year-end deposits ⇒ FV of an ordinary annuity; solve for R.`, `${fmt(FV)} = R × ${F(`${pw(d5(1 + i), n)} − 1`, d5(i))}`, `${pw(d5(1 + i), n)} = ${d5(Math.pow(1 + i, n))} ⇒ factor = ${d5(s)}`, `R = ${F(fmt(FV), d5(s))} = <b>${rs(R)}</b>`, `Answer: about <b>${rs(R, 0)}</b> per year`],
      ans:R, unit:'₹', ansText: rs(R)};
  },
  leastN({R, r, FV}){
    const i = r / 100, x = 1 + FV * i / R, n = Math.log(x) / Math.log(1 + i), N = Math.ceil(n);
    return {given:[`R = ${rs(R, 0)} at the end of each year`, `r = ${r}% p.a.`, `Amount must exceed ${rs(FV, 0)}`], find:'Least number of years',
      steps:[`${fmt(FV)} = ${fmt(R)} × ${F(`(${d5(1 + i)})<sup>n</sup> − 1`, d5(i))}`, `(${d5(1 + i)})<sup>n</sup> − 1 = ${F(`${fmt(FV)} × ${d5(i)}`, fmt(R))} = ${d5(x - 1)} ⇒ (${d5(1 + i)})<sup>n</sup> = ${d5(x)}`, `n = ${F(`log ${d5(x)}`, `log ${d5(1 + i)}`)} = ${fmt(n, 2)}`, `n must be a whole number of payments and the amount must <i>exceed</i> the target ⇒ round <b>up</b>: n = ${N}`, `Check: ${N - 1} yr → ${rs(R * ann(i, N - 1), 0)} (short); ${N} yr → ${rs(R * ann(i, N), 0)} ✓`, `Answer: <b>${N} years</b>`],
      ans:N, unit:'years', ansText: N + ' years', tol:0.0001};
  },
  emi({L, r, months}){
    const i = r / 1200, a = anp(i, months), E = L / a;
    return {given:[`Loan L = ${rs(L, 0)}`, `r = ${r}% p.a., compounded monthly`, `${months} monthly EMIs (end of month)`], find:'EMI',
      steps:[`The loan is the <b>present value</b> of all EMIs (ordinary annuity). Solve PV = EMI × a(n, i) for EMI.`, `i = ${F(r, 1200)} = ${d5(i)}; n = ${months}`, `EMI = ${F('L × i', '1 − (1 + i)<sup>−n</sup>')}`, `${pw(d5(1 + i), M + months)} = ${d5(Math.pow(1 + i, -months))} ⇒ 1 − that = ${d5(1 - Math.pow(1 + i, -months))}`, `EMI = ${F(`${fmt(L)} × ${d5(i)}`, d5(1 - Math.pow(1 + i, -months)))} = <b>${rs(E)}</b>`, `Total paid = ${rs(E * months)}; total interest = ${rs(E * months - L)}`, `Answer: EMI = <b>${rs(E)}</b>`],
      ans:E, unit:'₹', ansText: rs(E)};
  },
  deferred({R, r, n, d}){
    const i = r / 100, a = anp(i, n), v = Math.pow(1 + i, -d), V = R * a * v;
    return {given:[`R = ${rs(R, 0)} per year for ${n} years`, `First payment at the end of year ${d + 1} (deferred ${d} years)`, `r = ${r}% p.a.`], find:'Present value today',
      steps:[`Value the ${n} payments as an ordinary annuity <b>at the end of year ${d}</b>: R × a(n, i) = ${fmt(R)} × ${d5(a)} = ${rs(R * a)}`, `Bring that back ${d} more years: × ${pw(d5(1 + i), M + d)} = × ${d5(v)}`, `PV = ${rs(R * a)} × ${d5(v)} = <b>${rs(V)}</b>`, `Answer: <b>${rs(V)}</b>`],
      ans:V, unit:'₹', ansText: rs(V)};
  },
  cashVsInst({cash, R, r, n}){
    const i = r / 100, a = anp(i, n), V = R * a;
    return {given:[`Cash price = ${rs(cash, 0)}`, `Or ${n} instalments of ${rs(R, 0)} at the end of each year`, `Money is worth ${r}% p.a.`], find:'Which is cheaper (enter the PV of the instalments)',
      steps:[`Compare like with like: bring the instalments to <b>today's value</b> (PV of an ordinary annuity).`, `PV = ${fmt(R)} × ${F(`1 − ${pw(d5(1 + i), M + n)}`, d5(i))} = ${fmt(R)} × ${d5(a)}`, `PV of instalments = <b>${rs(V)}</b>`, `Answer: ${V < cash ? `instalments are cheaper by about <b>${rs(cash - V, 0)}</b>` : `cash is cheaper by about <b>${rs(V - cash, 0)}</b>`}`],
      ans:V, unit:'₹', ansText: rs(V)};
  },
  /* added with the example dropdowns (2026-12) */
  siTime({P, R, SI}){
    const T = 100 * SI / (P * R);
    return {given:[`P = ${rs(P, 0)}`, `R = ${fmt(R)}% p.a. (simple)`, `SI = ${rs(SI)}`], find:'Time T',
      steps:[`Rearrange SI = ${F('P × R × T', '100')} to get T = ${F('100 × SI', 'P × R')}.`, `T = ${F(`100 × ${fmt(SI)}`, `${fmt(P)} × ${fmt(R)}`)} = ${F(fmt(100 * SI), fmt(P * R))}`, `Answer: time = <b>${fmt(T, 2)} years</b>`],
      ans:T, unit:'years', ansText: fmt(T, 2) + ' years'};
  },
  siP({SI, R, T}){
    const P = 100 * SI / (R * T);
    return {given:[`SI = ${rs(SI)}`, `R = ${fmt(R)}% p.a. (simple)`, `T = ${fmt(T)} years`], find:'Principal P',
      steps:[`Rearrange SI = ${F('P × R × T', '100')} to get P = ${F('100 × SI', 'R × T')}.`, `P = ${F(`100 × ${fmt(SI)}`, `${fmt(R)} × ${fmt(T)}`)} = ${F(fmt(100 * SI), fmt(R * T))}`, `Check: ${F(`${fmt(P)} × ${fmt(R)} × ${fmt(T)}`, '100')} = ${rs(P * R * T / 100)} ✓`, `Answer: principal = <b>${rs(P)}</b>`],
      ans:P, unit:'₹', ansText: rs(P)};
  },
  ciDiff({P, r}){
    const C = P * (Math.pow(1 + r / 100, 2) - 1), S = P * r * 2 / 100, D = C - S;
    return {given:[`P = ${rs(P, 0)}`, `r = ${fmt(r)}% p.a. (annual compounding)`, 't = 2 years'], find:'CI − SI',
      steps:[`CI = P[(1 + i)<sup>2</sup> − 1] = ${fmt(P)} × (${d5(Math.pow(1 + r / 100, 2))} − 1) = ${rs(C)}`, `SI = ${F(`${fmt(P)} × ${fmt(r)} × 2`, '100')} = ${rs(S)}`, `CI − SI = ${rs(C)} − ${rs(S)} = ${rs(D)}`, `Shortcut check: P${pw(F('R', '100'), 2)} = ${fmt(P)} × ${d5(Math.pow(r / 100, 2))} = ${rs(D)} ✓ (interest on the first year's interest)`, `Answer: CI − SI = <b>${rs(D)}</b>`],
      ans:D, unit:'₹', ansText: rs(D)};
  },
  twoCI({P, t, A, B, names}){
    const fa = Math.pow(1 + A.r / 100 / A.m, A.m * t), fb = Math.pow(1 + B.r / 100 / B.m, B.m * t), VA = P * fa, VB = P * fb, d = VA - VB;
    return {given:[`P = ${rs(P, 0)} for ${t} years`, `${names[0]}: ${A.r}% p.a. compounded ${freqName(A.m)}`, `${names[1]}: ${B.r}% p.a. compounded ${freqName(B.m)}`], find:'Which gives more, and by how much',
      steps:[`${names[0]}: i = ${d5(A.r / 100 / A.m)}, n = ${A.m * t}; A = ${fmt(P)} × ${pw(d5(1 + A.r / 100 / A.m), A.m * t)} = ${fmt(P)} × ${d5(fa)} = ${rs(VA)}`,
        `${names[1]}: i = ${d5(B.r / 100 / B.m)}, n = ${B.m * t}; A = ${fmt(P)} × ${pw(d5(1 + B.r / 100 / B.m), B.m * t)} = ${fmt(P)} × ${d5(fb)} = ${rs(VB)}`,
        `Difference = ${rs(Math.abs(d))}`, `Answer: <b>${d > 0 ? names[0] : names[1]}</b> gives more, by <b>${rs(Math.abs(d))}</b>`],
      ans:Math.abs(d), unit:'₹', ansText: rs(Math.abs(d))};
  },
  emiInt({L, r, months}){
    const i = r / 1200, E = L / anp(i, months), tot = E * months;
    return {given:[`Loan L = ${rs(L, 0)}`, `r = ${r}% p.a., compounded monthly`, `${months} monthly EMIs`], find:'Total interest paid',
      steps:[`First find the EMI: the loan is the PV of the EMIs. i = ${F(r, 1200)} = ${d5(i)}, n = ${months}.`, `EMI = ${F(`${fmt(L)} × ${d5(i)}`, `1 − ${pw(d5(1 + i), M + months)}`)} = ${F(fmt(L * i, 4), d5(1 - Math.pow(1 + i, -months)))} = ${rs(E)}`, `Total paid = EMI × n = ${rs(E)} × ${months} = ${rs(tot)}`, `Interest = total paid − loan = ${rs(tot)} − ${rs(L, 0)}`, `Answer: total interest = <b>${rs(tot - L)}</b>`],
      ans:tot - L, unit:'₹', ansText: rs(tot - L)};
  },
  emiBal({L, r, months, k}){
    const i = r / 1200, E = L / anp(i, months), B = E * anp(i, months - k);
    return {given:[`Loan L = ${rs(L, 0)}`, `r = ${r}% p.a., compounded monthly`, `${months} monthly EMIs; ${k} already paid`], find:`Outstanding balance after ${k} EMIs`,
      steps:[`EMI = ${F('L × i', '1 − (1 + i)<sup>−n</sup>')} with i = ${d5(i)}, n = ${months}: EMI = ${rs(E)}`, `What is still owed = the PV of the EMIs still to come: n − k = ${months} − ${k} = ${months - k} EMIs.`, `Balance = EMI × ${F('1 − (1 + i)<sup>−(n − k)</sup>', 'i')} = ${fmt(E, 2)} × ${F(`1 − ${pw(d5(1 + i), M + (months - k))}`, d5(i))} = ${fmt(E, 2)} × ${d5(anp(i, months - k))}`, `Answer: balance after ${k} EMIs = <b>${rs(B)}</b>`],
      ans:B, unit:'₹', ansText: rs(B)};
  },
  emiFirst({L, r, months}){
    const i = r / 1200, E = L / anp(i, months), I1 = L * i;
    return {given:[`Loan L = ${rs(L, 0)}`, `r = ${r}% p.a., compounded monthly`, `${months} monthly EMIs`], find:'Interest and principal in the first EMI',
      steps:[`EMI = ${F('L × i', '1 − (1 + i)<sup>−n</sup>')} with i = ${d5(i)}, n = ${months}: EMI = ${rs(E)}`, `Month 1 interest is charged on the whole loan: L × i = ${fmt(L)} × ${d5(i)} = ${rs(I1)}`, `The rest of the EMI repays principal: ${rs(E)} − ${rs(I1)} = ${rs(E - I1)}`, `Answer: interest <b>${rs(I1)}</b>, principal <b>${rs(E - I1)}</b>`],
      ans:I1, unit:'₹', ansText: rs(I1)};
  },
};

/* ---------- book & practice examples ---------- */
const EX13 = [
 {id:'s1', topic:'si', src:'Book Ex 1', q:'A loan of ₹10,000 is issued for 6 years at 5% p.a. simple interest. Find the amount to be repaid.', tpl:T13.si, p:{P:10000, R:5, T:6}},
 {id:'s2', topic:'si', src:'Book Ex 2', q:'Find the simple interest on ₹15,000 at 8% p.a. for 4 years.', tpl:T13.si, p:{P:15000, R:8, T:4, ask:'SI'}},
 {id:'s3', topic:'si', src:'Book Ex 3', q:'Divide ₹43,500 into two parts so that the SI on the first part for 1 year at 9% equals the SI on the second part for 2 years at 10%. Enter the first part.', tpl:T13.siSplit, p:{S:43500, r1:9, t1:1, r2:10, t2:2}},
 {id:'s4', topic:'si', src:'Book Ex 4', q:'At what rate % p.a. will a sum of money triple itself in 16 years at simple interest?', tpl:T13.siMultiple, p:{k:3, T:16}},
 {id:'s5', topic:'si', src:'Book Ex 5', q:'A sum at simple interest amounts to ₹2,200 in 1 year and ₹2,800 in 4 years. Find the sum (and the rate).', tpl:T13.siTwoAmounts, p:{A1:2200, t1:1, A2:2800, t2:4}},
 {id:'s6', topic:'si', src:'Book MCQ', q:'A sum doubles itself in 8 years at simple interest. Find the rate.', tpl:T13.siMultiple, p:{k:2, T:8}},
 {id:'s7', topic:'si', src:'Book MCQ', q:'Simple interest on ₹5,000 at 6% p.a. for 3 years?', tpl:T13.si, p:{P:5000, R:6, T:3, ask:'SI'}},
 {id:'s8', topic:'si', src:'Practice', q:'A sum of ₹8,000 amounts to ₹10,400 in 3 years at simple interest. Find the rate.', tpl:T13.siRate, p:{P:8000, A:10400, T:3}},
 {id:'c1', topic:'ci', src:'Book Ex 6', q:'A loan of ₹1,000 is taken for 5 years at 5% p.a. compounded annually. Find the compound interest.', tpl:T13.ci, p:{P:1000, r:5, t:5, ask:'CI'}},
 {id:'c2', topic:'ci', src:'Book Ex 7', q:'Sneha deposits ₹15,000 for 2 years at 12% p.a. compounded half-yearly. Find the maturity amount.', tpl:T13.ci, p:{P:15000, r:12, t:2, m:2}},
 {id:'c3', topic:'ci', src:'Book Ex 8', q:'The compound interest for 3 years at 10% p.a. (compounded annually) is ₹3,310. Find the principal.', tpl:T13.ciFindP, p:{C:3310, r:10, t:3}},
 {id:'c4', topic:'ci', src:'Book Ex 9', q:'Arjun borrows ₹50,000 at 8% SI for 4 years. Meera borrows ₹50,000 at 7% CI (annual) for 4 years. Who pays more interest, and by how much? Enter the difference.', tpl:T13.siVsCi, p:{P:50000, rs:8, rc:7, t:4, who:['Arjun', 'Meera']}},
 {id:'c5', topic:'ci', src:'Book Ex 10', q:'₹20,000 is invested for 10 years: 8% p.a. compounded quarterly for the first 4 years, then 6% p.a. compounded monthly for the remaining 6 years. Find the amount. [Use (1.02)<sup>16</sup> = 1.3727, (1.005)<sup>72</sup> = 1.4320]', tpl:T13.twoPhase, p:{P:20000, r1:8, m1:4, t1:4, r2:6, m2:12, t2:6}},
 {id:'c6', topic:'ci', src:'Book Ex 11', q:'The difference between CI and SI on a sum at 10% p.a. for 2 years is ₹500. Find the sum.', tpl:T13.diffFindP, p:{D:500, r:10}},
 {id:'c7', topic:'ci', src:'Book Ex 12', q:'In how many years will ₹5,000 amount to ₹9,680 at 20% p.a. compound interest payable half-yearly?', tpl:T13.ciTime, p:{P:5000, A:9680, r:20, m:2}},
 {id:'c8', topic:'ci', src:'Book MCQ', q:'Compound interest on ₹1,000 for 1 year at 10% p.a. compounded half-yearly?', tpl:T13.ci, p:{P:1000, r:10, t:1, m:2, ask:'CI'}},
 {id:'c9', topic:'ci', src:'Practice Q11', q:'Aditya needs ₹50,000 for 2 years. Bank P charges 10% SI; Bank Q charges 10% CI (annual). How much does he save by choosing the better bank?', tpl:T13.siVsCi, p:{P:50000, rs:10, rc:10, t:2, who:['Bank P (SI)', 'Bank Q (CI)']}},
 {id:'c10', topic:'ci', src:'Case study Q17', q:'Rohan borrows ₹10,00,000 for 4 years. Lender A: 10% SI. Lender B: 9% CI (annual). [(1.09)<sup>4</sup> = 1.4116] How much more interest does the costlier lender charge?', tpl:T13.siVsCi, p:{P:1000000, rs:10, rc:9, t:4, who:['Lender A (SI)', 'Lender B (CI)']}},
 {id:'e1', topic:'eff', src:'Book Ex 13', q:'The nominal rate is 8% p.a. compounded semi-annually. Find the effective rate.', tpl:T13.eff, p:{r:8, m:2}},
 {id:'e2', topic:'eff', src:'Book Ex 14', q:'The effective rate is 10.25% p.a. with semi-annual compounding. Find the nominal rate.', tpl:T13.nominal, p:{e:10.25, m:2}},
 {id:'e3', topic:'eff', src:'Book Ex 15', q:'Which is the better investment: 8% p.a. compounded annually, or 7.8% p.a. compounded monthly? [(1.0065)<sup>12</sup> = 1.0808]', tpl:T13.compare, p:{A:{r:8, m:1}, B:{r:7.8, m:12}, purpose:'invest', names:['8% annually', '7.8% monthly']}},
 {id:'e4', topic:'eff', src:'Book', q:'Investment A pays 10% p.a. compounded monthly; investment B pays 10.1% p.a. compounded semi-annually. Which is better?', tpl:T13.compare, p:{A:{r:10, m:12}, B:{r:10.1, m:2}, purpose:'invest', names:['A', 'B']}},
 {id:'e5', topic:'eff', src:'CYP 13.1 Q5', q:'Which is better for a saver: 10% p.a. compounded semi-annually or 9.8% p.a. compounded quarterly? [(1.0245)<sup>4</sup> = 1.1017]', tpl:T13.compare, p:{A:{r:10, m:2}, B:{r:9.8, m:4}, purpose:'invest', names:['10% half-yearly', '9.8% quarterly']}},
 {id:'e6', topic:'eff', src:'Practice Q13', q:'Meera takes a loan at 18% p.a. compounded monthly. Find the effective annual rate (EAR).', tpl:T13.eff, p:{r:18, m:12}},
 {id:'e7', topic:'eff', src:'Case study Q16', q:'Loan A: 12% p.a. compounded quarterly. Loan B: 12.2% p.a. compounded semi-annually. Which loan is cheaper?', tpl:T13.compare, p:{A:{r:12, m:4}, B:{r:12.2, m:2}, purpose:'loan', names:['Loan A', 'Loan B']}},
 {id:'e8', topic:'ci', src:'Case study Q15', q:'₹5,00,000 is invested for 15 years in an FD at 7% p.a. compounded quarterly. Find the maturity amount.', tpl:T13.ci, p:{P:500000, r:7, t:15, m:4}},
 {id:'a1', topic:'fv', src:'Book illustration', q:'₹1,000 is invested at the end of every year for 5 years at 5% p.a. Find the amount at the end of 5 years.', tpl:T13.fv, p:{R:1000, r:5, n:5}},
 {id:'a2', topic:'fv', src:'Book illustration', q:'Same as before, but ₹1,000 is invested at the <b>beginning</b> of every year for 5 years at 5% p.a. Find the amount.', tpl:T13.fv, p:{R:1000, r:5, n:5, due:true}},
 {id:'a3', topic:'fv', src:'Book Ex 16', q:'A man deposits ₹16,000 at the end of each year for 8 years at 10% p.a. compounded annually. Find the amount at the end of 8 years.', tpl:T13.fv, p:{R:16000, r:10, n:8}},
 {id:'a4', topic:'fv', src:'Book Ex 17', q:'Find the least number of years for which an ordinary annuity of ₹1,500 p.a. must run so that its amount just exceeds ₹30,000 at 9% compounded annually.', tpl:T13.leastN, p:{R:1500, r:9, FV:30000}},
 {id:'a5', topic:'fv', src:'Book Ex 18', q:'A firm needs ₹1,00,000 for new equipment in 5 years. How much should it deposit at the end of every quarter in a sinking fund at 12% p.a. compounded quarterly?', tpl:T13.sinking, p:{FV:100000, r:12, m:4, t:5}},
 {id:'a6', topic:'fv', src:'Book Ex 19', q:'₹10,000 is saved at the beginning of every year for 3 years at 10% p.a. Find the total after 3 years.', tpl:T13.fv, p:{R:10000, r:10, n:3, due:true}},
 {id:'a7', topic:'fv', src:'CYP 13.2 Q1', q:'₹10,000 is invested at the end of every year for 3 years at 10% p.a. Find the future value.', tpl:T13.fv, p:{R:10000, r:10, n:3}},
 {id:'a8', topic:'fv', src:'CYP 13.2 Q2', q:'₹5,000 is invested at the beginning of every 6 months for 1 year at 8% p.a. compounded semi-annually. Find the amount.', tpl:T13.fv, p:{R:5000, r:8, m:2, n:2, due:true}},
 {id:'a9', topic:'fv', src:'Practice Q14(i)', q:'Arjun invests ₹50,000 at the end of every year at 10% p.a. How much <b>interest</b> has he earned after 3 years?', tpl:T13.fv, p:{R:50000, r:10, n:3, ask:'interest'}},
 {id:'a10', topic:'fv', src:'Practice Q14(ii)', q:'How much must Arjun invest at the end of every year at 10% p.a. to have ₹50,00,000 after 20 years? [(1.1)<sup>20</sup> = 6.7275]', tpl:T13.annuityR, p:{FV:5000000, r:10, n:20}},
 {id:'p1', topic:'pv', src:'Book Ex 20', q:'Find the present value of ₹15,000 received at the end of every year for 3 years at 8% p.a. [(1.08)<sup>−3</sup> = 0.7938]', tpl:T13.pv, p:{R:15000, r:8, n:3}},
 {id:'p2', topic:'pv', src:'Book Ex 21', q:'Rent of ₹12,000 is paid at the beginning of every year for 3 years. Find its present value at 6% p.a. [(1.06)<sup>−3</sup> = 0.8396]', tpl:T13.pv, p:{R:12000, r:6, n:3, due:true}},
 {id:'p3', topic:'pv', src:'CYP 13.2 Q3', q:'A loan is repaid by ₹6,000 at the end of every 6 months for 1½ years at 10% p.a. compounded semi-annually. Find the original loan.', tpl:T13.pv, p:{R:6000, r:10, m:2, n:3}},
 {id:'p4', topic:'pv', src:'CYP 13.2 Q4', q:'An appliance costs ₹25,000 cash, or 3 annual instalments of ₹9,000 at the end of each year. Money is worth 6% p.a. Which is cheaper?', tpl:T13.cashVsInst, p:{cash:25000, R:9000, r:6, n:3}},
 {id:'p5', topic:'pv', src:'CYP 13.2 Q5', q:'A father wants to give his son ₹50,000 at the start of each year for 2 years. Money is worth 5% p.a. How much must he invest today?', tpl:T13.pv, p:{R:50000, r:5, n:2, due:true}},
 {id:'p6', topic:'pv', src:'Practice Q10', q:'Find the present value of an annuity due of ₹8,000 p.a. for 4 years at 5% p.a. [(1.05)<sup>−4</sup> = 0.8227]', tpl:T13.pv, p:{R:8000, r:5, n:4, due:true}},
 {id:'p7', topic:'pv', src:'Extra', q:'A loan of ₹1,00,000 at 12% p.a. (monthly compounding) is repaid in 12 equal monthly instalments. Find the EMI.', tpl:T13.emi, p:{L:100000, r:12, months:12}},
 {id:'p8', topic:'pv', src:'Extra', q:'₹5,000 per year for 3 years, with the first payment at the end of year 3 (deferred 2 years), at 10% p.a. Find the present value.', tpl:T13.deferred, p:{R:5000, r:10, n:3, d:2}},
];
const TOPICS13 = {si:'Simple interest', ci:'Compound interest', eff:'Effective rate', fv:'Annuity: future value', pv:'Annuity: present value & EMI'};

/* ---------- random practice generators (same templates ⇒ same step quality) ---------- */
const GEN13 = {
  si(){ const P = pick([5000, 8000, 12000, 15000, 20000, 25000, 40000]), R = pick([4, 5, 6, 7.5, 8, 9, 10, 12]), Tt = pick([2, 3, 4, 5, 6]);
    return pick([
      {q:`Find the amount on ${rs(P, 0)} at ${R}% p.a. simple interest for ${Tt} years.`, tpl:T13.si, p:{P, R, T:Tt}},
      {q:`A sum of ${rs(P, 0)} amounts to ${rs(P * (1 + R * Tt / 100), 0)} in ${Tt} years at simple interest. Find the rate.`, tpl:T13.siRate, p:{P, A:P * (1 + R * Tt / 100), T:Tt}},
      {q:`At what rate % p.a. will a sum become ${pick([2, 3])} times itself in ${pick([5, 8, 10, 16, 20])} years at SI?`, tpl:T13.siMultiple, p:null}]); },
  ci(){ const P = pick([5000, 10000, 15000, 20000, 25000, 50000]), r = pick([6, 8, 10, 12, 16]), t = pick([1, 2, 3]), m = pick([1, 2, 4]);
    return pick([
      {q:`Find the compound interest on ${rs(P, 0)} at ${r}% p.a. compounded ${freqName(m)} for ${t} year${t > 1 ? 's' : ''}.`, tpl:T13.ci, p:{P, r, t, m, ask:'CI'}},
      {q:`Find the amount of ${rs(P, 0)} after ${t} year${t > 1 ? 's' : ''} at ${r}% p.a. compounded ${freqName(m)}.`, tpl:T13.ci, p:{P, r, t, m}},
      {q:`The difference between CI and SI on a sum for 2 years at ${r}% p.a. is ${rs(P * (r / 100) ** 2, 0)}. Find the sum.`, tpl:T13.diffFindP, p:{D:+(P * (r / 100) ** 2).toFixed(2), r}}]); },
  eff(){ const r = pick([6, 8, 9, 10, 12, 15, 18]), m = pick([2, 4, 12]), r2 = +(r + pick([-0.3, -0.2, 0.1, 0.2])).toFixed(1), m2 = pick([1, 2, 4].filter(x => x !== m));
    return pick([
      {q:`Find the effective rate equivalent to ${r}% p.a. compounded ${freqName(m)}.`, tpl:T13.eff, p:{r, m}},
      {q:`For ${pick(['investing', 'borrowing'])}: Option A is ${r}% p.a. compounded ${freqName(m)}; Option B is ${r2}% p.a. compounded ${freqName(m2)}. Which is better?`, tpl:T13.compare, p:{A:{r, m}, B:{r:r2, m:m2}, purpose:null}}]); },
  fv(){ const R = pick([2000, 5000, 8000, 10000, 12000]), r = pick([6, 8, 10, 12]), n = pick([3, 4, 5, 6]), due = Math.random() < 0.5;
    return pick([
      {q:`${rs(R, 0)} is deposited at the ${due ? 'beginning' : 'end'} of every year for ${n} years at ${r}% p.a. compounded annually. Find the amount at the end of ${n} years.`, tpl:T13.fv, p:{R, r, n, due}},
      {q:`A company needs ${rs(R * 20, 0)} in ${n} years. How much should it deposit at the end of every half-year in a sinking fund at ${r}% p.a. compounded half-yearly?`, tpl:T13.sinking, p:{FV:R * 20, r, m:2, t:n}}]); },
  pv(){ const R = pick([3000, 5000, 8000, 10000, 15000]), r = pick([5, 6, 8, 10]), n = pick([3, 4, 5]), due = Math.random() < 0.5;
    return pick([
      {q:`Find the present value of ${rs(R, 0)} paid at the ${due ? 'beginning' : 'end'} of every year for ${n} years, if money is worth ${r}% p.a.`, tpl:T13.pv, p:{R, r, n, due}},
      {q:`A loan of ${rs(R * 20, 0)} at ${pick([9, 10, 12])}% p.a. (compounded monthly) is repaid in ${pick([12, 24, 36])} equal monthly EMIs. Find the EMI.`, tpl:T13.emi, p:null}]); },
};
function genEx13(topic){
  let g = GEN13[topic]();
  if (g.tpl === T13.siMultiple){ const m = g.q.match(/become (\d) times itself in (\d+)/); g.p = {k:+m[1], T:+m[2]}; }
  if (g.tpl === T13.emi && !g.p){ const m = g.q.match(/loan of ₹([\d,.]+) at (\d+)% .* in (\d+) equal/); g.p = {L:+m[1].replace(/,/g, ''), r:+m[2], months:+m[3]}; }
  if (g.tpl === T13.compare && !g.p.purpose) g.p.purpose = g.q.startsWith('For investing') ? 'invest' : 'loan';
  return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS13[topic], src:'Random practice'}, g));
}

/* ---------- "Which formula?" trainer ---------- */
const WF_OPTS = ['Simple interest', 'Compound interest', 'Effective rate', 'FV · ordinary', 'FV · due', 'PV · ordinary', 'PV · due'];
const WF = [
 ['Find the interest on a loan where interest is charged on the original principal only.', 0, 'Interest on the original principal only is the definition of simple interest.'],
 ['A fixed deposit of ₹50,000 earns 7% p.a. compounded quarterly. Find the maturity amount.', 1, 'A single lump sum growing with compounding: A = P(1 + i)ⁿ.'],
 ['Bank A offers 9% compounded monthly; Bank B offers 9.2% compounded annually. Which is better?', 2, 'Different compounding frequencies: compare effective rates.'],
 ['₹3,000 is put into a recurring deposit at the end of every month for 2 years. Find the maturity value.', 3, 'Equal deposits at the end of each period and an amount at the end: FV of an ordinary annuity.'],
 ['A life-insurance premium of ₹20,000 is paid at the start of every year for 10 years. Find the accumulated value.', 4, 'Payments at the beginning and the value at the end: FV of an annuity due.'],
 ['A car loan is repaid by 36 monthly EMIs of ₹15,000 (end of month). What was the loan amount?', 5, 'The loan amount is today\'s value of all the EMIs: PV of an ordinary annuity.'],
 ['Rent of ₹2,00,000 is payable at the beginning of each year for 5 years. What is it worth today?', 6, 'Payments at the beginning and the value today: PV of an annuity due.'],
 ['A company needs ₹10 lakh in 6 years. How much should it set aside at the end of every quarter?', 3, 'A sinking fund is an ordinary annuity with a known FV; solve for R.'],
 ['Find the EMI on a home loan of ₹30 lakh for 20 years.', 5, 'The loan equals the PV of the EMIs (ordinary annuity); solve for the payment.'],
 ['What is the true annual cost of a credit card charging 3% per month?', 2, '3% per month = 36% nominal compounded monthly; the true annual cost is the effective rate.'],
 ['In how many years will ₹10,000 become ₹20,000 at 10% p.a. compounded annually?', 1, 'One lump sum and compound growth: solve P(1 + i)ⁿ = A for n with logs.'],
 ['A sum doubles in 10 years at simple interest. Find the rate.', 0, 'SI = P when the sum doubles; R = 100 × SI / (P × T).'],
 ['A pension pays ₹1,00,000 at the end of each year for 15 years. How much should be invested today to fund it?', 5, 'Invest today to fund future end-of-year payments: PV of an ordinary annuity.'],
 ['A student saves ₹500 at the beginning of every month for 3 years. How much will she have at the end?', 4, 'Beginning-of-period payments and the value at the end: FV of an annuity due.'],
 ['A TV costs ₹40,000 cash or 4 yearly instalments of ₹11,500 starting today. Which is cheaper?', 6, '"Starting today" means at the beginning of each period, so compare the cash price with the PV of an annuity due.'],
 ['An SIP of ₹5,000 is invested at the end of every month for 10 years at 12% p.a. Find the corpus.', 3, 'An SIP is an ordinary annuity; the corpus is its FV.'],
 ['Find the amount when ₹25,000 is invested for 3 years at 8% p.a. compounded half-yearly.', 1, 'A single sum with half-yearly compounding: i = 4%, n = 6.'],
 ['A nominal rate of 12% is compounded quarterly. What is the annual equivalent rate?', 2, 'Annual equivalent rate is another name for the effective rate: (1 + 0.03)⁴ − 1.'],
 ['Divide ₹10,000 into two parts so that the simple interest on both parts is equal.', 0, 'Both parts earn interest on their own principal only: simple interest.'],
 ['A scholarship of ₹12,000 is to be paid at the beginning of each year for 4 years. What should be deposited now?', 6, 'Payments at the beginning and the money needed now: PV of an annuity due.'],
];

/* ---------- quiz bank ---------- */
QZ.bank = [
 {q:'A sum doubles itself in 8 years at simple interest. The rate is:', opts:['12.5%', '8%', '10%', '25%'], a:0, why:'SI = P, so R = 100P/(P × 8) = 12.5%.'},
 {q:'As compounding becomes more frequent (same nominal rate), the effective rate:', opts:['increases', 'decreases', 'stays the same', 'becomes zero'], a:0, why:'Interest is added and starts earning interest sooner, so the effective rate rises, though it approaches a ceiling (continuous compounding).'},
 {q:'In an annuity due, the first payment is made:', opts:['at the beginning of the first period', 'at the end of the first period', 'after a deferred period', 'at the end of the term'], a:0, why:'"Due" means paid in advance, at the start of each period (rent, insurance premium).'},
 {q:'CI on ₹1,000 for 1 year at 10% p.a. compounded half-yearly is:', opts:['₹102.50', '₹100', '₹105', '₹110.25'], a:0, why:'i = 0.05, n = 2: 1000(1.05)² − 1000 = 1102.50 − 1000 = ₹102.50.'},
 {q:'The effective rate equivalent to 6% p.a. compounded semi-annually is:', opts:['6.09%', '6%', '6.18%', '12%'], a:0, why:'(1.03)² − 1 = 1.0609 − 1 = 6.09%.'},
 {q:'Simple interest on ₹5,000 at 6% p.a. for 3 years is:', opts:['₹900', '₹300', '₹955.08', '₹1,800'], a:0, why:'5000 × 6 × 3 / 100 = ₹900.'},
 {q:'Nominal rate = effective rate when interest is compounded:', opts:['annually', 'half-yearly', 'monthly', 'daily'], a:0, why:'With one compounding per year, (1 + i)¹ − 1 = i.'},
 {q:'For the first year (annual compounding), CI and SI on the same sum at the same rate are:', opts:['equal', 'CI larger', 'SI larger', 'cannot say'], a:0, why:'In year 1 both are charged on the original principal only.'},
 {q:'CI − SI for 2 years at R% (annual compounding) equals:', opts:['P(R/100)²', 'PR²/100', '2PR/100', 'P(1 + R/100)²'], a:0, why:'The extra is the interest earned on the first year\'s interest: P × (R/100) × (R/100).'},
 {q:'To find the EMI on a loan, you use the formula for:', opts:['PV of an ordinary annuity', 'FV of an ordinary annuity', 'PV of an annuity due', 'compound amount'], a:0, why:'The loan amount is today\'s value of all the end-of-month EMIs.'},
 {q:'A sinking fund deposit is found using:', opts:['FV of an ordinary annuity', 'PV of an ordinary annuity', 'simple interest', 'effective rate'], a:0, why:'The target amount is in the future and deposits are periodic: solve FV = R·s(n, i) for R.'},
 {q:'FV of an annuity due = FV of an ordinary annuity ×', opts:['(1 + i)', '(1 + i)ⁿ', 'n', '(1 + i)⁻¹'], a:0, why:'Each payment is made one period earlier, so it earns one extra period of interest.'},
 {q:'12% p.a. compounded monthly gives i and n (for 2 years) as:', opts:['0.01 and 24', '0.12 and 2', '0.12 and 24', '0.01 and 2'], a:0, why:'i = 12/(100 × 12) = 0.01 per month; n = 12 × 2 = 24 months.'},
 {q:'Which is an example of an ordinary annuity?', opts:['Home-loan EMIs', 'Rent paid in advance', 'Insurance premium at the start of the year', 'A one-time FD'], a:0, why:'EMIs are paid at the end of each month: ordinary (immediate) annuity.'},
 {q:'A pension that starts paying after 10 years is a:', opts:['deferred annuity', 'annuity due', 'perpetuity', 'sinking fund'], a:0, why:'Payments begin only after a waiting (deferment) period.'},
 {q:'Interest earned on an annuity equals:', opts:['FV − (R × n)', 'FV', 'R × n', 'PV − R'], a:0, why:'Subtract the money you actually deposited (R × n) from the final amount.'},
 {q:'Real rate of interest is used to account for:', opts:['inflation', 'compounding', 'taxes', 'bank charges'], a:0, why:'Real rate ≈ nominal rate − inflation rate.'},
 {q:'If CI is 3310 at 10% for 3 years (annual), the principal is:', opts:['₹10,000', '₹11,000', '₹3,310', '₹9,000'], a:0, why:'CI = P[(1.1)³ − 1] = 0.331P = 3310 ⇒ P = 10,000.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The effective rate is always ≥ the nominal rate. <b>R:</b> More frequent compounding increases the total interest earned in a year.', opts:['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], a:0, why:'Both statements are true, and compounding is exactly why the effective rate exceeds the nominal rate.'},
 {type:'Assertion–Reason', q:'<b>A:</b> SI for the first year equals CI (annual) for the first year. <b>R:</b> SI is always calculated on the original principal.', opts:['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], a:1, why:'Both are true, but the equality happens because CI in year 1 is also on the original principal. R talks only about SI, so it does not explain A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Doubling the time always exactly doubles the compound interest. <b>R:</b> Compound interest follows exponential growth.', opts:['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], a:3, why:'With exponential growth, CI more than doubles when time doubles, so A is false and R is true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The FV of an annuity increases with the number of payment periods. <b>R:</b> More payments mean more money deposited and more interest earned.', opts:['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], a:0, why:'Both true, and R gives the reason.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For a borrower, a loan at 12% compounded monthly is cheaper than 12% compounded annually. <b>R:</b> The effective rate increases with the compounding frequency.', opts:['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], a:3, why:'Monthly compounding has a higher effective rate (12.68% vs 12%), so it is costlier. A is false; R is true.'},
 {type:'Case-based', q:'A PPF pays 7.1% compounded annually. Its effective annual rate is:', opts:['7.1%', '7.35%', '7.19%', '7.0%'], a:0, why:'With annual compounding, the effective rate equals the nominal rate.'},
 {type:'Case-based', q:'An FD pays 7% p.a. compounded quarterly. Its effective annual rate is about:', opts:['7.19%', '7.00%', '7.12%', '7.24%'], a:0, why:'(1 + 0.0175)⁴ − 1 = 0.0719 ⇒ 7.19%.'},
 {q:'₹10,000 at 10% p.a. compounded half-yearly for 1 year amounts to:', opts:['₹11,025', '₹11,000', '₹11,100', '₹10,500'], a:0, why:'10000(1.05)² = ₹11,025.'},
 {q:'PV of ₹1,000 at the end of each year for 2 years at 10% is about:', opts:['₹1,735.54', '₹2,000', '₹1,909.09', '₹2,100'], a:0, why:'1000/1.1 + 1000/1.1² = 909.09 + 826.45 = ₹1,735.54.'},
 {q:'Which one is NOT needed to find the FV of an annuity?', opts:['The cash price of the item', 'Periodic payment R', 'Rate per period i', 'Number of payments n'], a:0, why:'FV depends only on R, i and n (and whether payments are at the beginning or end).'},
 {q:'At 5% compounded annually, the factor (1.05)³ equals:', opts:['1.157625', '1.15', '1.1025', '1.2155'], a:0, why:'1.05 × 1.05 × 1.05 = 1.157625.'},
 {q:'A loan of ₹50,000 at 10% SI for 2 years versus 10% CI annually: the saving with SI is:', opts:['₹500', '₹1,000', '₹0', '₹10,500'], a:0, why:'SI = 10,000; CI = 50000(1.21 − 1) = 10,500. Difference = ₹500.'},
];

/* ================= tab renderers ================= */
const R13 = LAB.render, A13 = LAB.after;
R13.start = () => `
 <section class="panel"><div class="eyebrow">Chapter 13 · Unit VI Basics of Financial Mathematics · 15 marks (with Ch 14)</div>
  <h2>Interests and Annuities: learn it by playing with money</h2>
  <p class="big-idea"><b>The one big idea:</b> money has a time value. ₹1,000 today is worth more than ₹1,000 next year, because today's money can earn interest. Every formula in this chapter moves money forward in time (multiply by (1 + i)) or backward in time (divide by (1 + i)).</p>
  <div class="map">
   <button class="mapcard" data-go="si"><span class="q">Simple interest</span><span class="t">Interest only on the principal. Find the missing P, R, T or SI.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ci"><span class="q">SI vs CI race</span><span class="t">Watch "interest on interest" grow year by year.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="eff"><span class="q">Effective rate</span><span class="t">Why 10% monthly beats 10% yearly, and how to compare offers.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ann"><span class="q">Annuity time machine</span><span class="t">See every payment travel to the future (FV) or back to today (PV).</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="emi"><span class="q">Loans &amp; EMI</span><span class="t">Where your EMI goes: interest first, principal later.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which formula?</span><span class="t">20 real situations. The skill that decides half the marks.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX13.length} book questions + unlimited random practice, solved step by step.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="quiz"><span class="q">Quiz</span><span class="t">10 random MCQ / Assertion–Reason questions with explanations.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to use the worked examples (the secret to full marks)</h3>
  <ol class="steps"><li><b>Try first.</b> Read the question and solve it on paper. Don't peek.</li>
   <li><b>Check.</b> Type your answer. The lab tells you if it is right, nearly right (rounding) or not yet.</li>
   <li><b>Stuck?</b> Reveal <i>one</i> step at a time. Each step is a hint. Stop as soon as you can finish yourself.</li>
   <li><b>Compare.</b> Open the full solution and compare it with your written method. In the exam, the formula and the substitution earn marks even if the arithmetic slips.</li>
   <li><b>Watch and pick.</b> Every topic tab has a ▶ Play animation and a dropdown of worked examples (from the book, from business and in exam style, plus "+ 5 new"). Picking one loads its numbers into the picture.</li></ol>
  <p class="tip"><b>What the board expects:</b> distinguish SI and CI; compute amount, interest, P, R, T; nominal vs effective vs real rate; effective rate for any compounding; ordinary annuity, annuity due, deferred annuity; FV and PV of annuities; uses in loans, RD, SIP, EMI, sinking funds.</p></section>`;

/* --- Simple interest --- */
R13.si = () => `
 <section class="panel"><h2>Simple interest: the same slice every year</h2>
  <p class="big-idea"><b>Big idea:</b> with SI the bank pays interest only on your original money, so every year adds exactly the same amount. The balance grows in a straight line (an A.P.!).</p>
  <div class="ctrl"><label>P ₹ <input type="range" id="siP" min="1000" max="500000" step="1000" value="10000"><span class="val" id="siPv"></span></label>
   <label>R % <input type="range" id="siR" min="1" max="25" step="0.5" value="5"><span class="val" id="siRv"></span></label>
   <label>T years <input type="range" id="siT" min="1" max="25" step="1" value="6"><span class="val" id="siTv"></span></label></div>
  ${player('si', 'year by year: one equal block of interest each year')}
  <div id="siOut"></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
  ${xbox('si', {items:() => X13.si, gen:G13X.si, load:siLoad, label:'Examples', preGen:3})}</section>
 <section class="panel"><h2>Find the missing quantity</h2>
  <p class="lede">Questions hide one of P, R, T, SI (or A). Choose what's missing, fill the rest, and see the rearranged formula with every step.</p>
  <div class="ctrl"><label>Missing <select id="mfFind"><option value="SI">SI</option><option value="A">Amount A</option><option value="P">Principal P</option><option value="R">Rate R</option><option value="T">Time T</option></select></label></div>
  <div class="ctrl" id="mfIn"></div><div id="mfOut"></div>
  <div class="formula"><span class="f">SI = ${F('P × R × T', '100')}</span><span class="f">P = ${F('100 × SI', 'R × T')}</span><span class="f">R = ${F('100 × SI', 'P × T')}</span><span class="f">T = ${F('100 × SI', 'P × R')}</span><span class="f">A = P + SI</span></div>
  <p class="trap"><b>Trap:</b> if the question gives the <i>amount</i>, first find SI = A − P. And if T is in months, convert: 9 months = 9/12 year.</p></section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
  ${bizCard('Bonds and debentures', 'A ₹1,000 debenture with a 9% coupon pays ₹90 every year on the face value. The yearly interest never changes: that is simple interest, and it is how a company budgets its interest cost.')}
  ${bizCard('Overdue bills and trade credit', 'Suppliers often charge interest on overdue invoices at a flat yearly rate for the days late. SI = P × R × T/100 with T = days/365 gives the charge.')}
  ${bizCard('"Flat-rate" loans', 'Some consumer and microfinance loans quote a flat rate on the original amount for the whole term. It looks cheap, but you keep paying interest on money you have already repaid, so the true (effective) cost is much higher.')}</div></section>`;
A13.si = () => {
  const fromSliders = () => { SIS = {P:+$('#siP').value, R:+$('#siR').value, T:+$('#siT').value, cap:''}; siShow(); };
  ['#siP', '#siR', '#siT'].forEach(s => $(s).oninput = fromSliders); fromSliders();
  const fields = {P:['Principal P (₹)', 10000], R:['Rate R (%)', 5], T:['Time T (years)', 6], SI:['SI (₹)', 3000], A:['Amount A (₹)', 13000]};
  const need = {SI:['P', 'R', 'T'], A:['P', 'R', 'T'], P:['SI', 'R', 'T'], R:['P', 'SI', 'T'], T:['P', 'SI', 'R']};
  const solve = () => {
    const f = $('#mfFind').value, v = {}; need[f].forEach(k => v[k] = +$('#mf' + k).value);
    let st = [], ans = '';
    if (f === 'SI' || f === 'A'){ const I = v.P * v.R * v.T / 100; st = [`SI = ${F(`${fmt(v.P)} × ${fmt(v.R)} × ${fmt(v.T)}`, '100')} = ${rs(I)}`]; if (f === 'A') st.push(`A = P + SI = ${rs(v.P, 0)} + ${rs(I)} = ${rs(v.P + I)}`); ans = f === 'A' ? rs(v.P + I) : rs(I); }
    if (f === 'P'){ const x = 100 * v.SI / (v.R * v.T); st = [`P = ${F('100 × SI', 'R × T')} = ${F(`100 × ${fmt(v.SI)}`, `${fmt(v.R)} × ${fmt(v.T)}`)} = ${rs(x)}`]; ans = rs(x); }
    if (f === 'R'){ const x = 100 * v.SI / (v.P * v.T); st = [`R = ${F('100 × SI', 'P × T')} = ${F(`100 × ${fmt(v.SI)}`, `${fmt(v.P)} × ${fmt(v.T)}`)} = ${fmt(x, 4)}%`]; ans = pc(x); }
    if (f === 'T'){ const x = 100 * v.SI / (v.P * v.R); st = [`T = ${F('100 × SI', 'P × R')} = ${F(`100 × ${fmt(v.SI)}`, `${fmt(v.P)} × ${fmt(v.R)}`)} = ${fmt(x, 4)} years`]; ans = fmt(x, 2) + ' years' + (x % 1 ? ` (= ${Math.floor(x)} yr ${fmt((x % 1) * 12, 1)} months)` : ''); }
    $('#mfOut').innerHTML = `<ol class="steps">${st.map(s => `<li>${s}</li>`).join('')}<li class="final">${f === 'A' ? 'Amount' : f} = ${ans}</li></ol>`;
  };
  const build = () => { const f = $('#mfFind').value; $('#mfIn').innerHTML = need[f].map(k => `<label>${fields[k][0]} <input type="number" id="mf${k}" value="${fields[k][1]}" step="any"></label>`).join(''); $$('#mfIn input').forEach(i => i.oninput = solve); solve(); };
  $('#mfFind').onchange = build; build();
};

/* --- SI vs CI --- */
R13.ci = () => `
 <section class="panel"><h2>The race: simple vs compound interest</h2>
  <p class="big-idea"><b>Big idea:</b> with CI, each period's interest is added to the principal and then <i>earns interest itself</i>. Year 1 is identical; after that CI pulls ahead faster and faster (exponential growth, a G.P.).</p>
  <div class="ctrl"><label>P ₹ <input type="range" id="cP" min="1000" max="100000" step="1000" value="10000"><span class="val" id="cPv"></span></label>
   <label>Rate % p.a. <input type="range" id="cR" min="1" max="25" step="0.5" value="10"><span class="val" id="cRv"></span></label>
   <label>Years <input type="range" id="cT" min="1" max="30" step="1" value="10"><span class="val" id="cTv"></span></label>
   <label>Compounded <select id="cM"><option value="1">annually</option><option value="2">half-yearly</option><option value="4">quarterly</option><option value="12">monthly</option></select></label></div>
  ${player('ci', 'the race: both balances grow side by side')}
  <div id="cOut"></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the race above</h3>
  ${xbox('ci', {items:() => X13.ci, gen:G13X.ci, load:ciLoad, label:'Examples', preGen:3})}</section>
 <section class="panel"><h3>Shortcut you must know: CI − SI (annual compounding)</h3>
  <div class="formula"><span class="f">2 years: CI − SI = P${pw(F('R', '100'), 2)}</span><span class="f">3 years: CI − SI = P${pw(F('R', '100'), 2)}${pw(`3 + ${F('R', '100')}`, '')}</span></div>
  <p class="note">Why? In year 2, CI also pays interest on year 1's interest (P × R/100), and that extra interest is P × (R/100) × (R/100). Book Ex 11 uses this: CI − SI = 500 at 10% ⇒ P/100 = 500 ⇒ P = ₹50,000.</p>
  <p class="trap"><b>Trap:</b> with half-yearly or quarterly compounding, convert first: i = r/(100 × m) and n = m × t. Writing (1 + 12)² instead of (1.06)⁴ is the most common lost mark.</p></section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
  ${bizCard('Fixed deposits and PPF', 'Bank FDs usually compound quarterly and PPF compounds yearly. A business parking surplus cash compares the maturity amounts, not the headline rates.')}
  ${bizCard('Growth targets', 'Sales, prices and population grow like compound interest: each year\'s growth is on the bigger base. "10% growth for 3 years" means × 1.1³ = 1.331, not 30%.')}
  ${bizCard('Unpaid card dues snowball', 'A credit card charging 3% a month adds interest to the unpaid interest every month. In a year ₹20,000 becomes about ₹28,515, which is why card debt is the costliest borrowing for a small trader.')}</div></section>`;
A13.ci = () => {
  const fromSliders = () => { const r = +$('#cR').value; CIS = {P:+$('#cP').value, A:[{r, m:+$('#cM').value, t:+$('#cT').value}], B:{si:r}, cap:''}; ciShow(); };
  ['#cP', '#cR', '#cT'].forEach(s => $(s).oninput = fromSliders); $('#cM').onchange = fromSliders; fromSliders();
};

/* --- Effective rate --- */
R13.eff = () => `
 <section class="panel"><h2>Nominal vs effective rate</h2>
  <p class="big-idea"><b>Big idea:</b> the <b>nominal</b> rate is the advertised yearly rate. The <b>effective</b> rate is what you <i>really</i> earn (or pay) in a year once compounding is counted. More frequent compounding ⇒ higher effective rate, but with a ceiling (continuous compounding).</p>
  <div class="formula"><span class="f">r<sub>eff</sub> = ${pw(`1 + ${F('i', 'n')}`, 'n')} − 1</span><span class="note">i = nominal rate as a decimal, n = compoundings per year</span></div>
  <div class="ctrl"><label>Nominal rate % <input type="range" id="eR" min="1" max="36" step="0.5" value="10"><span class="val" id="eRv"></span></label></div>
  <div id="eOut"></div></section>
 <section class="panel"><h2>Compare two offers (the exam favourite)</h2>
  <div class="ctrl"><label>Purpose <select id="cpP"><option value="invest">Investing / saving (higher is better)</option><option value="loan">Borrowing / loan (lower is better)</option></select></label></div>
  <div class="grid2"><div class="ctrl"><b>Offer A</b><label>rate % <input type="number" id="cpAr" value="10" step="0.1"></label><label><select id="cpAm"><option value="1">annually</option><option value="2">half-yearly</option><option value="4">quarterly</option><option value="12" selected>monthly</option><option value="365">daily</option></select></label></div>
  <div class="ctrl"><b>Offer B</b><label>rate % <input type="number" id="cpBr" value="10.1" step="0.1"></label><label><select id="cpBm"><option value="1">annually</option><option value="2" selected>half-yearly</option><option value="4">quarterly</option><option value="12">monthly</option><option value="365">daily</option></select></label></div></div>
  ${player('ef', '₹100 through one year: each step is one compounding')}
  <div id="efA"></div>
  <div id="cpOut"></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the two offers above</h3>
  ${xbox('eff', {items:() => X13.eff, gen:G13X.eff, load:effLoad, label:'Examples', preGen:3})}
  <p class="trap"><b>Trap:</b> never compare the stated rates when the compounding differs. And remember the purpose: an investor wants the higher effective rate, a borrower the lower one.</p></section>
 <section class="panel"><h3>Three kinds of rate</h3>
  ${table(['Rate', 'What it means', 'Example'], [['Nominal', 'The stated (advertised) annual rate', '"8% p.a. compounded quarterly"'], ['Effective', 'True annual rate including compounding (Annual Equivalent Rate)', '(1.02)⁴ − 1 = 8.24%'], ['Real', 'Adjusted for inflation: real ≈ nominal − inflation', '8% FD, 6% inflation ⇒ about 2% real']], {txt:true})}</section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
  ${bizCard('Choosing between loan offers', 'Two lenders quote 15% monthly and 15.5% yearly. The effective rates (16.08% and 15.5%) show the second is cheaper, even though its headline rate is higher.')}
  ${bizCard('Card and app lenders', '"Only 2.5% a month" sounds small. As a yearly cost it is (1.025)¹² − 1 = 34.49%. Finance managers always convert to the effective annual rate before signing.')}
  ${bizCard('Real return after inflation', 'An FD with an effective 7.19% while prices rise 5% gives a real return of only about 2%. Businesses judge investments by the real rate, not the printed one.')}</div></section>`;
A13.eff = () => {
  const draw = () => {
    const r = +$('#eR').value; $('#eRv').textContent = r + '%';
    const fq = [[1, 'Annually'], [2, 'Half-yearly'], [4, 'Quarterly'], [12, 'Monthly'], [52, 'Weekly'], [365, 'Daily']];
    const vals = fq.map(([m, n]) => [n, m, (Math.pow(1 + r / 100 / m, m) - 1) * 100]); const cont = (Math.exp(r / 100) - 1) * 100;
    const W = Math.max(300, Math.min(1080, $('#main').clientWidth - 44)), rowH = 30, H = (vals.length + 1) * rowH + 10, L = 110, Rr = 80, lo = r * 0.98, hi = cont * 1.002;
    const X = v => L + (v - lo) / (hi - lo) * (W - L - Rr);
    let g = '';
    vals.concat([['Continuous (limit)', '∞', cont]]).forEach(([n, m, e], k) => { const y = 6 + k * rowH;
      g += `<text x="${L - 8}" y="${y + 18}" text-anchor="end" style="fill:var(--ink)">${n}</text><rect x="${L}" y="${y + 5}" width="${Math.max(2, X(e) - L)}" height="18" rx="3" style="fill:${m === '∞' ? 'var(--a3)' : 'var(--accent)'};opacity:${m === '∞' ? 0.5 : 0.35 + 0.1 * k}"/><text x="${X(e) + 6}" y="${y + 18}" style="fill:var(--ink)">${fmt(e, 3)}%</text>`; });
    $('#eOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Effective rate by compounding frequency">${g}</svg>
     <p class="note">Bars start at ${fmt(lo, 2)}% so the differences are visible. Going from annual to monthly adds ${fmt(vals[3][2] - r, 3)} points; going from daily to continuous adds only ${fmt(cont - vals[5][2], 4)}. That is the ceiling: e<sup>${r / 100}</sup> − 1 = ${fmt(cont, 3)}%.</p>`;
  };
  $('#eR').oninput = draw; draw();
  ['#cpAr', '#cpBr'].forEach(s => $(s).oninput = () => effCmp()); ['#cpAm', '#cpBm', '#cpP'].forEach(s => $(s).onchange = () => effCmp()); effCmp();
};
function effCmp(labs){   // compare widget → steps + the two-offer animation
  const A = {r:+$('#cpAr').value || 0, m:+$('#cpAm').value}, B = {r:+$('#cpBr').value || 0, m:+$('#cpBm').value}, names = labs || ['Offer A', 'Offer B'];
  if (A.r <= 0 || B.r <= 0){ $('#cpOut').innerHTML = '<p class="note">Enter two positive rates.</p>'; return; }
  const ex = buildEx({id:'cmpLive', topic:'eff', tpl:T13.compare, p:{A, B, purpose:$('#cpP').value, names}});
  $('#cpOut').innerHTML = `<ol class="steps">${ex.steps.map((s, i) => `<li class="${i === ex.steps.length - 1 ? 'final' : ''}">${s}</li>`).join('')}</ol>`;
  EFS = {offers:[Object.assign({lab:names[0]}, A), Object.assign({lab:names[1]}, B)]}; pl13('ef', 4, effDraw);
}

/* --- Annuity time machine --- */
R13.ann = () => `
 <section class="panel"><h2>Annuity time machine</h2>
  <p class="big-idea"><b>Big idea:</b> an annuity is just many single payments. To find the <b>FV</b>, push every payment forward to the end (× (1 + i) for each period it waits). To find the <b>PV</b>, pull every payment back to today (÷ (1 + i) for each period). The formula is simply the sum of that G.P.</p>
  <div class="ctrl"><label>Payment R ₹ <input type="number" id="anR" value="1000" step="100"></label>
   <label>Rate % p.a. <input type="number" id="anr" value="5" step="0.5"></label>
   <label>Payments/yr <select id="anm"><option value="1">1 (yearly)</option><option value="2">2 (half-yearly)</option><option value="4">4 (quarterly)</option><option value="12">12 (monthly)</option></select></label>
   <label>Number of payments n <input type="range" id="ann" min="2" max="24" value="5"><span class="val" id="annv"></span></label></div>
  <div class="ctrl"><label>Type <select id="anT"><option value="ord">Ordinary (end of each period)</option><option value="due">Due (beginning of each period)</option><option value="def">Deferred (ordinary, starts later)</option></select></label>
   <label id="andL">Deferred by <input type="number" id="and" value="2" min="1" max="6" style="width:60px"> periods</label>
   <label>Find <select id="anF"><option value="FV">Future value (at the end)</option><option value="PV">Present value (today)</option></select></label></div>
  ${player('an', 'each payment travels to the valuation date')}
  <div id="anOut"></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the time machine above</h3>
  ${xbox('ann', {items:() => X13.ann, gen:G13X.ann, load:annLoad, label:'Examples', preGen:3})}</section>
 <section class="panel"><h3>Spot the type from the words</h3>
  ${table(['The question says…', 'Type', 'Formula'], [['"at the end of every…", EMI, loan, RD, SIP, sinking fund', 'Ordinary annuity', 'FV = R[(1+i)ⁿ − 1]/i · PV = R[1 − (1+i)⁻ⁿ]/i'], ['"at the beginning of every…", "in advance", rent, insurance premium', 'Annuity due', 'Ordinary value × (1 + i)'], ['"first payment after m periods", pension, education-loan repayment', 'Deferred annuity', 'PV = R·a(n,i) × (1+i)⁻ᵐ'], ['"amount / accumulated / corpus / will have"', 'Future value', '(1 + i)ⁿ − 1 on top'], ['"worth today / invest now / loan amount / cash price"', 'Present value', '1 − (1 + i)⁻ⁿ on top']], {txt:true})}</section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
  ${bizCard('Sinking fund for a machine', 'A firm that must replace a ₹10 lakh machine in 5 years sets aside equal sums every quarter. The deposit is found from the FV of an ordinary annuity, and the fund appears as an investment on the balance sheet.')}
  ${bizCard('Leases and rent in today\'s money', 'Rent paid at the start of each year is an annuity due. Under the lease accounting standard (Ind AS 116) a company records the present value of its future lease payments as a liability.')}
  ${bizCard('SIPs and recurring deposits', 'An SIP or RD is an ordinary annuity: equal deposits at the end of each month. Fund houses quote the "corpus", which is just the FV of the annuity.')}</div></section>`;
function anDraw(t){
  const R = +$('#anR').value || 0, r = +$('#anr').value || 0, m = +$('#anm').value, n = Math.max(1, +$('#ann').value || 1), type = $('#anT').value, mode = $('#anF').value, dfr = type === 'def' ? Math.max(1, +$('#and').value || 1) : 0;
  $('#annv').textContent = n; $('#andL').style.display = type === 'def' ? '' : 'none';
  const i = r / 100 / m, due = type === 'due';
  if (!(i > 0)){ $('#anOut').innerHTML = '<p class="note">Enter a rate above 0%.</p>'; return; }
  const times = Array.from({length:n}, (_, k) => (due ? k : k + 1) + dfr);
  const end = n + dfr, W = Math.max(320, Math.min(1080, $('#main').clientWidth - 44)), L = 40, Rr = 40, H = 250, base = 150;
  const X = tt => L + tt / end * (W - L - Rr), sp = X(1) - X(0), every = sp < 14 ? 4 : sp < 26 ? 2 : 1;
  const vals = times.map(tt => mode === 'FV' ? R * Math.pow(1 + i, end - tt) : R * Math.pow(1 + i, -tt));
  const total = vals.reduce((a, b) => a + b, 0), target = mode === 'FV' ? end : 0, tx = X(target);
  let g = `<line class="axis" x1="${L}" x2="${W - Rr}" y1="${base}" y2="${base}"/>`;
  for (let tt = 0; tt <= end; tt++) g += `<line class="axis" x1="${X(tt)}" x2="${X(tt)}" y1="${base - 5}" y2="${base + 5}"/>${tt % every === 0 || tt === end ? `<text x="${X(tt)}" y="${base + 20}" text-anchor="middle">${tt}</text>` : ''}`;
  if (dfr) g += `<rect x="${X(0)}" y="${base - 8}" width="${X(dfr) - X(0)}" height="16" style="fill:var(--a3);opacity:.15"/><text x="${(X(0) + X(dfr)) / 2}" y="${base + 36}" text-anchor="middle" style="fill:var(--a3)">deferment</text>`;
  g += `<rect x="${tx - 5}" y="${base - 10}" width="10" height="20" rx="3" style="fill:var(--a1);opacity:.25"/>`;
  let run = 0, got = 0;
  times.forEach((tt, k) => {
    const s = Math.max(0, Math.min(1, t * n - k)); if (s <= 0) return;
    const x = X(tt), h = 46 * Math.min(1, s / 0.3), q = Math.max(0, Math.min(1, (s - 0.3) / 0.7));
    g += `<line x1="${x}" x2="${x}" y1="${base}" y2="${base - h}" style="stroke:var(--a2);stroke-width:3"/>`;
    if (s >= 0.3){ g += `<circle cx="${x}" cy="${base - 46}" r="4" style="fill:var(--a2)"/>`; if (sp >= 44 || k === 0 || k === n - 1) g += `<text x="${x}" y="${base - 54}" text-anchor="middle" style="fill:var(--a2)">${fmt(R, 0)}</text>`; }
    if (tt !== target && q > 0){
      const mid = (x + tx) / 2, lift = 60 + (Math.abs(tt - target) / end) * 40, y0 = base + 8, y1 = base + lift;
      g += `<path d="M${x},${y0} Q${mid},${y1} ${tx},${y0}" fill="none" style="stroke:var(--a1);stroke-width:${q >= 1 ? 1.2 : 2};opacity:${q >= 1 ? 0.55 : 0.9}"/>`;
      if (q < 1){ const u = 1 - q, bx = u * u * x + 2 * u * q * mid + q * q * tx, by = u * u * y0 + 2 * u * q * y1 + q * q * y0; g += `<circle cx="${bx}" cy="${by}" r="5" style="fill:var(--a1)"/>`; }
    }
    if (s >= 1){ run += vals[k]; got++; }
  });
  g += `<text x="${Math.min(W - 70, Math.max(70, tx))}" y="${H - 6}" text-anchor="middle" style="fill:var(--a1);font-weight:600">${t >= 1 ? `${mode} = ${rs(total)}` : `${got} of ${n} arrived: ${rs(run)}`}</text>`;
  g += `<text x="${X(0)}" y="18" style="fill:var(--ink)">today</text><text x="${X(end)}" y="18" text-anchor="end" style="fill:var(--ink)">end of period ${end}</text>`;
  const rows = times.map((tt, k) => { const p = mode === 'FV' ? end - tt : -tt; return [k + 1, `${tt}`, `${p}`.replace('-', M), `${fmt(R, 0)} × (${d5(1 + i)})<sup>${String(p).replace('-', M)}</sup>`, rs(vals[k])]; });
  const fac = mode === 'FV' ? ann(i, n) : anp(i, n), formula = R * fac * (due ? 1 + i : 1) * (dfr && mode === 'PV' ? Math.pow(1 + i, -dfr) : 1);
  const ftxt = mode === 'FV' ? `R × ${F('(1+i)<sup>n</sup> − 1', 'i')}${due ? ' × (1+i)' : ''}` : `R × ${F('1 − (1+i)<sup>−n</sup>', 'i')}${due ? ' × (1+i)' : ''}${dfr ? ` × (1+i)<sup>−${dfr}</sup>` : ''}`;
  $('#anOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Annuity timeline">${g}</svg>
   <div class="grid2"><div>${table(['#', 'Paid at', mode === 'FV' ? 'Periods it grows' : 'Periods discounted', 'Value at ' + (mode === 'FV' ? 'end' : 'today'), '₹'], rows, {total:['', '', '', 'Sum of all', rs(total)]})}</div>
   <div class="calc" style="display:flex;flex-direction:column;gap:8px"><div class="lbl">Formula gives the same answer</div><div class="formula"><span class="f">${mode} = ${ftxt}</span></div>
   <p>i = ${d5(i)} per ${perName(m)}, n = ${n}${dfr ? `, deferred ${dfr}` : ''}</p><p style="font-size:20px;font-family:var(--f-mono);color:var(--a1)">${rs(formula)}</p>
   <p class="note">${mode === 'FV' && dfr ? 'For FV, a deferment does not matter: the payments end at the same place, so FV = ordinary FV.' : due ? 'Due: every payment moves one period earlier, so it gets one extra (1 + i). That is why we multiply by (1 + i).' : 'The column of values is a G.P. with ratio (1 + i). Its sum is exactly the formula.'}</p>
   <p class="note">Money actually paid: ${fmt(R, 0)} × ${n} = ${rs(R * n, 0)}. ${mode === 'FV' ? `Interest earned = ${rs(total - R * n)}.` : `PV is less than the payments because future money is worth less today.`}</p></div></div>`;
}
const annShow = () => pl13('an', 1.2 + 0.45 * Math.max(1, +$('#ann').value || 1), anDraw);
A13.ann = () => { ['#anR', '#anr', '#ann', '#and'].forEach(s => $(s).oninput = annShow); ['#anm', '#anT', '#anF'].forEach(s => $(s).onchange = annShow); annShow(); };

/* --- Loans & EMI --- */
R13.emi = () => `
 <section class="panel"><h2>Loans &amp; EMI: where does each EMI go?</h2>
  <p class="big-idea"><b>Big idea:</b> a loan is the <b>present value</b> of all its EMIs. Each EMI first pays that month's interest on the outstanding balance; the rest reduces the principal. Early EMIs are mostly interest, later ones mostly principal.</p>
  <div class="formula"><span class="f">EMI = ${F('L × i', '1 − (1 + i)<sup>−n</sup>')}</span><span class="f">L = EMI × ${F('1 − (1 + i)<sup>−n</sup>', 'i')}</span><span class="note">i = monthly rate = r/1200, n = number of months</span></div>
  <div class="ctrl"><label>Loan ₹ <input type="number" id="eL" value="500000" step="10000"></label>
   <label>Rate % p.a. <input type="range" id="er" min="5" max="20" step="0.25" value="9"><span class="val" id="erv"></span></label>
   <label>Years <input type="range" id="ey" min="1" max="30" step="1" value="5"><span class="val" id="eyv"></span></label></div>
  ${player('emi', 'month by month: interest first, then principal')}
  <div id="emiOut"></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the loan above</h3>
  ${xbox('emi', {items:() => X13.emi, gen:G13X.emi, load:emiLoad, label:'Examples', preGen:3})}</section>
 <section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
  ${bizCard('Only the interest is an expense', 'In the books, the interest part of each EMI goes to the Profit &amp; Loss Account as an expense. The principal part only reduces the loan liability on the balance sheet. The amortisation table gives the split.')}
  ${bizCard('Term loans for a business', 'Banks lend for vans, machines and shops as EMI loans. The firm checks that its monthly cash inflow comfortably covers the EMI before it borrows.')}
  ${bizCard('Tenure trade-off', 'A longer tenure lowers the EMI but raises the total interest sharply. On ₹5 lakh at 9%, 5 years costs about ₹1.23 lakh of interest and 20 years about ₹5.80 lakh.')}</div></section>`;
function emiDraw(t){
  const {L, r, n, k:mark} = EMS, i = r / 1200;
  if (!(L > 0) || !(i > 0) || !(n > 0)){ $('#emiOut').innerHTML = '<p class="note">Enter a loan amount and a rate above 0%.</p>'; return; }
  const E = L * i / (1 - Math.pow(1 + i, -n)), kk = Math.round(t * n);
  let bal = L; const rows = [], bals = [[0, L]], ints = [];
  for (let k = 1; k <= n; k++){ const it = bal * i, pr = E - it; bal -= pr; ints.push(it); bals.push([k, Math.max(0, bal)]); if (k <= 6 || k > n - 3) rows.push([k, rs(E), rs(it), rs(pr), rs(Math.max(0, bal))]); else if (k === 7) rows.push(['…', '', '', '', '']); }
  const tot = E * n, ti = tot - L, intSo = ints.slice(0, kk).reduce((a, b) => a + b, 0), balK = bals[kk][1];
  const ser = [{pts:bals.slice(0, kk + 1), color:'var(--accent)', }];
  if (mark && kk >= mark) ser.push({pts:[[mark, bals[mark][1]]], color:'var(--a3)', dots:true});
  const w = 600 / n;
  $('#emiOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>Monthly EMI</span><b>${rs(E)}</b></div><div class="stat"><span>Total paid (${n} EMIs)</span><b>${rs(tot, 0)}</b></div><div class="stat a1"><span>Total interest</span><b>${rs(ti, 0)}</b></div><div class="stat a2"><span>Interest share of 1st EMI</span><b>${fmt(ints[0] / E * 100, 1)}%</b></div></div>
   <div class="stats-row"><div class="stat"><span>EMIs paid so far</span><b>${kk} of ${n}</b></div><div class="stat a1"><span>Interest paid so far</span><b>${rs(intSo, 0)}</b></div><div class="stat a2"><span>Principal repaid so far</span><b>${rs(L - balK, 0)}</b></div><div class="stat acc"><span>Still owed</span><b>${rs(balK, 0)}</b></div></div>
   ${lineChart(ser, {x0:0, x1:n, y0:0, y1:L * 1.06, xl:'Month', yfmt:v => fmt(v / 1000, 0) + 'k', aria:'Outstanding loan balance'})}
   <p class="note">The line shows the outstanding balance after each EMI.</p>
   ${mark ? `<p class="note">Purple dot: the balance after ${mark} EMIs = ${rs(bals[mark][1])}.</p>` : ''}
   <div class="lbl">Each EMI split (interest = orange, principal = green)</div>
   <svg class="chart" viewBox="0 0 600 60" width="600" height="60" preserveAspectRatio="none"><rect x="0" y="5" width="600" height="50" style="fill:var(--grid);opacity:.5"/>${ints.slice(0, kk).map((it, k) => `<rect x="${k * w}" y="5" width="${w}" height="${50 * it / E}" style="fill:var(--a1);opacity:.7"/><rect x="${k * w}" y="${5 + 50 * it / E}" width="${w}" height="${50 * (1 - it / E)}" style="fill:var(--a2);opacity:.7"/>`).join('')}</svg>
   <details><summary>Amortisation table (first 6 and last 3 months)</summary>${table(['Month', 'EMI', 'Interest', 'Principal', 'Balance'], rows)}</details>
   <p class="tip"><b>Exam link:</b> "EMI" and "loan amount" questions always use the PV of an ordinary annuity. A longer tenure means a smaller EMI but much more total interest. Try 5 vs 20 years!</p>`;
}
const emiShow = () => { $('#erv').textContent = fmt(EMS.r) + '%'; $('#eyv').textContent = fmt(EMS.n / 12, 2); pl13('emi', Math.min(6, 2 + EMS.n / 30), emiDraw); };
A13.emi = () => {
  const fromSliders = () => { EMS = {L:+$('#eL').value || 0, r:+$('#er').value, n:12 * +$('#ey').value}; emiShow(); };
  ['#eL', '#er', '#ey'].forEach(s => $(s).oninput = fromSliders); fromSliders();
};

/* --- Which formula trainer --- */
let WFI = null, WFS = {right:0, done:0, streak:0}, WForder = [];
R13.which = () => `
 <section class="panel"><h2>Which formula? Train your eye</h2>
  <p class="big-idea"><b>Big idea:</b> half the marks in this chapter are lost by choosing the wrong formula, not by bad arithmetic. Read each situation and pick the tool. The two questions to ask: <b>one lump sum or many payments?</b> and <b>value at the end or value today?</b></p>
  <div id="wf"></div></section>`;
A13.which = () => { WForder = shuffle(WF.map((_, k) => k)); WFI = 0; WFS = {right:0, done:0, streak:0}; wfRender(); };
function wfRender(){
  const box = $('#wf'); if (!box) return;
  if (WFI >= WForder.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${WFS.right}/${WFS.done} correct.</b> ${WFS.right >= 18 ? 'Excellent: you can read questions like an examiner.' : 'Replay to fix the ones you missed.'}</div><div class="actions"><button class="btn primary" onclick="A13.which()">Play again</button></div>`; return; }
  const [q] = WF[WForder[WFI]];
  box.innerHTML = `<div class="actions"><span class="badge">${WFI + 1} / ${WF.length}</span><span class="badge ok">Correct: ${WFS.right}</span><span class="badge big">Streak: ${WFS.streak}</span></div>
   <p style="font-size:17px">${q}</p><div class="actions">${WF_OPTS.map((o, k) => `<button class="btn wfo" data-k="${k}">${o}</button>`).join('')}</div><div id="wfWhy"></div>`;
  $$('.wfo', box).forEach(b => b.onclick = () => {
    if ($('#wfWhy').innerHTML) return; const [, a, why] = WF[WForder[WFI]], k = +b.dataset.k; WFS.done++;
    if (k === a){ WFS.right++; WFS.streak++; b.classList.add('sel'); } else { WFS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.wfo[data-k="${a}"]`, box).classList.add('sel'); }
    $('#wfWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${WF_OPTS[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="wfNext">Next</button></div>`;
    $('#wfNext').onclick = () => { WFI++; wfRender(); };
  });
}

/* --- Worked examples --- */
let EXF = 'all';
R13.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX13.length} questions from the CBSE book (examples, Check Your Progress, practice and case studies), plus unlimited random practice built the same way. Answers that differ only by log-table rounding are marked "very close".</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS13)].map(([k, v]) => `<button class="btn small ${EXF === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS13).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2" id="exList">${EX13.filter(e => EXF === 'all' || e.topic === EXF).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS13[e.topic]}, e)))).join('')}</div>`;
A13.ex = main => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => { const ex = genEx13(b.dataset.gen); $('#genBox').insertAdjacentHTML('afterbegin', exCard(ex, {fresh:true})); });
};

/* --- Quiz --- */
R13.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">MCQ, Assertion–Reason and case-based questions in the board's style. Every answer comes with the reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
A13.quiz = () => quizStart();

/* --- Formula sheet --- */
R13.sheet = () => `
 <section class="panel"><h2>Formula sheet &amp; exam checklist</h2>
  <div class="grid3">
   <div class="calc"><div class="lbl">Simple interest</div><div class="formula"><span class="f">SI = ${F('PRT', '100')}</span><span class="f">A = P + SI</span></div><p class="note">Doubles when SI = P ⇒ T = 100/R.</p></div>
   <div class="calc"><div class="lbl">Compound interest</div><div class="formula"><span class="f">A = P(1 + i)<sup>n</sup></span><span class="f">CI = A − P</span></div><p class="note">i = r/(100m), n = m·t. m = 1, 2, 4, 12.</p></div>
   <div class="calc"><div class="lbl">CI − SI shortcut</div><div class="formula"><span class="f">2 yr: P(R/100)²</span><span class="f">3 yr: P(R/100)²(3 + R/100)</span></div></div>
   <div class="calc"><div class="lbl">Effective rate</div><div class="formula"><span class="f">r<sub>eff</sub> = (1 + i/n)<sup>n</sup> − 1</span></div><p class="note">≥ nominal; equal only when compounded annually.</p></div>
   <div class="calc"><div class="lbl">Future value</div><div class="formula"><span class="f">FV<sub>ord</sub> = R${F('(1+i)<sup>n</sup> − 1', 'i')}</span><span class="f">FV<sub>due</sub> = FV<sub>ord</sub>(1 + i)</span></div></div>
   <div class="calc"><div class="lbl">Present value</div><div class="formula"><span class="f">PV<sub>ord</sub> = R${F('1 − (1+i)<sup>−n</sup>', 'i')}</span><span class="f">PV<sub>due</sub> = PV<sub>ord</sub>(1 + i)</span></div></div>
   <div class="calc"><div class="lbl">Sinking fund &amp; EMI</div><div class="formula"><span class="f">R = ${F('FV · i', '(1+i)<sup>n</sup> − 1')}</span><span class="f">EMI = ${F('L · i', '1 − (1+i)<sup>−n</sup>')}</span></div></div>
   <div class="calc"><div class="lbl">Deferred annuity (m periods)</div><div class="formula"><span class="f">PV = R·${F('1 − (1+i)<sup>−n</sup>', 'i')}·(1+i)<sup>−m</sup></span></div><p class="note">FV = ordinary FV.</p></div>
   <div class="calc"><div class="lbl">Memory hook</div><p><b>Future → power +n, (…)ⁿ − 1.</b> <b>Present ← power −n, 1 − (…)⁻ⁿ.</b> <b>Due? × (1 + i).</b></p></div>
  </div></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Using the yearly rate and years when compounding is half-yearly/quarterly/monthly. Always convert to i per period and n periods.</li>
  <li>Giving the amount when the question asks for interest (or the other way round).</li>
  <li>For "time" questions, n comes out in periods: divide by m to get years.</li>
  <li>Writing i = 8 instead of 0.08 inside (1 + i)ⁿ.</li>
  <li>Missing "beginning of each period" ⇒ forgetting × (1 + i).</li>
  <li>FV vs PV mix-up: "today / now / loan amount" means PV.</li>
  <li>"Least number of years": round <b>up</b> to the next whole period and check both sides.</li>
  <li>"Interest earned on an annuity" = FV − R × n, not FV.</li>
  <li>Book slips: Ex 3 second part is ₹13,500 (printed 1350); Ex 14 uses √1.1025 (printed √1.0125); Ex 18 rate is 3% per quarter (printed 30%), exact deposit ₹3,721.57; Practice Q10 hint is (1.05)<sup>−4</sup>; Practice Q13 needs (1.015)<sup>24</sup> = 1.4295 (printed 1.4258), so the amount is ₹2,85,900.56, not ₹2,85,160; Practice Q14 is ₹87,298.12 (printed ₹87,302); Case Q15 FD beats PPF by ≈ ₹16,926 (printed ₹13,400). Other book answers differ only by log-table rounding (Ex 9 exact ₹460.20, Ex 16 exact ₹1,82,974.21).</li></ul></section>
 <section class="panel"><h3>How to write the answer for full marks</h3>
  <ol class="steps"><li>Write <b>Given:</b> R (or P), i per period, n.</li><li>Name the type: SI / CI / ordinary annuity / annuity due / deferred.</li><li>Write the <b>formula</b> (it carries marks on its own).</li><li>Substitute, using the value given in brackets (e.g. [Use (1.08)⁻³ = 0.7938]).</li><li>Finish with ₹, round as asked, and write "approx." if you rounded. If logs are needed, show the log and antilog lines as the book does.</li></ol></section>`;

/* ==== LAB13 UPGRADE (2026-12): animations, example dropdowns, commerce cards ====
   Every dropdown item is built by the SAME templates as the Worked examples tab (T13), so steps and answers are never typed twice.
   item = {t, tag, k (template name), p (its parameters), q, steps, ans, biz}; tests recompute every answer from (k, p) in Python. */
let SIS = null, CIS = null, EFS = null, EMS = null;
function pl13(id, secs, frame){ const o = PLAY[id]; if (o) o.on = false; const P = playLoop(id, secs, frame, 1); const b = document.querySelector(`[data-play="${id}"]`); if (b) b.textContent = '▶ Play'; return P; }
const cl13 = x => Math.max(0, Math.min(1, x));
const short13 = q => { const s = q.replace(/<[^>]+>/g, '').replace(/\s*\[[^\]]*\]/g, '').trim(); return s.length > 62 ? s.slice(0, 60) + '…' : s; };
const K13 = tpl => Object.keys(T13).find(k => T13[k] === tpl);
function x13(t, tag, k, p, q, o = {}){
  const r = T13[k](p), steps = r.steps.slice();
  if (o.note) steps.splice(steps.length - 1, 0, `<b>Book check:</b> ${o.note}`);
  return {t, tag, k, p, q, steps, ans:r.ans, biz:o.biz};
}
const xEx = (id, o = {}) => { const e = EX13.find(x => x.id === id); return x13(`${e.src}: ${short13(e.q)}`, o.tag || (/^(Book|CYP|Practice|Case)/.test(e.src) ? 'Book' : 'Exam'), K13(e.tpl), e.p, e.q, o); };
const setV13 = (sel, v) => { const e = $(sel); if (e) e.value = v; };

/* ---------- SI: bars build year by year ---------- */
function siDraw(t){
  const {P, R, T} = SIS, I = P * R / 100, u = t * T, W = Math.max(300, Math.min(1080, $('#main').clientWidth - 44)), H = 240, L = 66, B = 34, top = 22, maxV = P + I * T;
  const bw = (W - L - 20) / (T + 1), every = bw < 12 ? 5 : bw < 22 ? 2 : 1, Y = v => H - B - v / maxV * (H - B - top);
  let g = `<line class="axis" x1="${L}" x2="${W - 10}" y1="${H - B}" y2="${H - B}"/>`;
  niceTicks(0, maxV, 4).forEach(v => g += `<line class="gridl" x1="${L}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v, 0)}</text>`);
  for (let y = 0; y <= T; y++){
    const x = L + 4 + y * bw, w = Math.max(2, bw - 6);
    if (y % every === 0 || y === T) g += `<text x="${x + w / 2}" y="${H - B + 16}" text-anchor="middle">${y}</text>`;
    if (y > 0 && u <= y - 1 + 1e-9) continue;
    g += `<rect x="${x}" y="${Y(P)}" width="${w}" height="${H - B - Y(P)}" rx="2" style="fill:var(--grid);stroke:var(--line)"/>`;
    for (let k = 0; k < y; k++){ const f = k < y - 1 ? 1 : cl13(u - (y - 1)); if (f <= 0) continue;
      const lo = P + I * k, hi = P + I * (k + f); g += `<rect x="${x}" y="${Y(hi)}" width="${w}" height="${Math.max(0.5, Y(lo) - Y(hi) - 1)}" rx="2" style="fill:var(--a2);opacity:${0.45 + 0.5 * (k + 1) / T}"><title>Year ${k + 1} interest: ${rs(I)}</title></rect>`; }
  }
  g += `<text class="axlbl" x="${(L + W) / 2}" y="${H - 2}" text-anchor="middle">Year (grey = principal, green blocks = one year's interest each)</text>`;
  const cy = Math.min(T, Math.floor(u + 1e-9));
  $('#siOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Simple interest growing year by year">${g}</svg>
   <div class="stats-row"><div class="stat"><span>Interest each year</span><b>${rs(I)}</b></div><div class="stat a2"><span>SI after ${cy} yr</span><b>${rs(I * cy)}</b></div><div class="stat acc"><span>Amount after ${cy} yr</span><b>${rs(P + I * cy)}</b></div><div class="stat"><span>Doubles in (SI)</span><b>${fmt(100 / R, 2)} yr</b></div></div>
   <p class="note">${SIS.cap ? SIS.cap + ' ' : ''}Every green block is the same size because interest is always ${fmt(R)}% of the <b>original</b> ${rs(P, 0)}. A sum doubles when SI = P, i.e. T = 100/R.</p>`;
}
function siShow(){ $('#siPv').textContent = rs(SIS.P, 0); $('#siRv').textContent = fmt(SIS.R) + '%'; $('#siTv').textContent = SIS.T; pl13('si', 1.2 + 0.3 * SIS.T, siDraw); }
function siAnim(k, p){
  if (k === 'si') return {P:p.P, R:p.R, T:p.T};
  if (k === 'siRate') return {P:p.P, R:(p.A - p.P) * 100 / (p.P * p.T), T:p.T};
  if (k === 'siMultiple') return {P:10000, R:(p.k - 1) * 100 / p.T, T:p.T, cap:`Any principal works; ₹10,000 is shown. It becomes ${p.k} × ₹10,000 after ${p.T} years.`};
  if (k === 'siSplit'){ const x = p.S * p.r2 * p.t2 / (p.r1 * p.t1 + p.r2 * p.t2); return {P:x, R:p.r1, T:p.t1, cap:`Part 1 is shown (${rs(x, 0)} at ${p.r1}% for ${p.t1} yr). Part 2 (${rs(p.S - x, 0)} at ${p.r2}% for ${p.t2} yr) earns the same SI, ${rs(x * p.r1 * p.t1 / 100, 0)}.`}; }
  if (k === 'siTwoAmounts'){ const per = (p.A2 - p.A1) / (p.t2 - p.t1), P = p.A1 - per * p.t1; return {P, R:per * 100 / P, T:p.t2, cap:`The bars for years ${p.t1} and ${p.t2} reach ${rs(p.A1, 0)} and ${rs(p.A2, 0)}.`}; }
  if (k === 'siTime') return {P:p.P, R:p.R, T:Math.max(1, Math.round(100 * p.SI / (p.P * p.R)))};
  if (k === 'siP') return {P:100 * p.SI / (p.R * p.T), R:p.R, T:p.T};
  return {P:10000, R:5, T:6};
}
function siLoad(it){ SIS = Object.assign({cap:''}, siAnim(it.k, it.p)); setV13('#siP', SIS.P); setV13('#siR', SIS.R); setV13('#siT', SIS.T); siShow(); }

/* ---------- SI vs CI race ---------- */
function ciAmt(segs, P, y){ let A = P, left = y; for (const s of segs){ const d = Math.min(left, s.t); if (d <= 0) break; A *= Math.pow(1 + s.r / 100 / s.m, s.m * d); left -= d; } return A; }
function ciDraw(t){
  const {P, A, B} = CIS, T = A.reduce((a, s) => a + s.t, 0), u = Math.max(1e-6, t * T), N = 120;
  const fB = y => B ? (B.si != null ? P * (1 + B.si * y / 100) : ciAmt(B.segs, P, y)) : null;
  const CA = [], CB = [];
  for (let j = 0; j <= N; j++){ const y = T * j / N; if (y > u + 1e-12) break; CA.push([y, ciAmt(A, P, y)]); if (B) CB.push([y, fB(y)]); }
  if (CA[CA.length - 1][0] < u){ CA.push([u, ciAmt(A, P, u)]); if (B) CB.push([u, fB(u)]); }
  const endA = ciAmt(A, P, T), endB = B ? fB(T) : endA, nowA = ciAmt(A, P, u), nowB = B ? fB(u) : null;
  const ser = []; if (B) ser.push({pts:CB, color:'var(--a2)'}); ser.push({pts:CA, color:'var(--a1)'});
  const labA = CIS.labA || 'CI', labB = CIS.labB || 'SI', single = A.length === 1;
  const dbl = single ? Math.log(2) / Math.log(1 + A[0].r / 100 / A[0].m) / A[0].m : null;
  let rows = [];
  if (single && B && B.si === A[0].r && Number.isInteger(T) && T >= 1 && T <= 30){ const m = A[0].m, i = A[0].r / 100 / m;
    for (let y = 1; y <= T; y++){ const c1 = P * Math.pow(1 + i, m * y), c0 = P * Math.pow(1 + i, m * (y - 1)), si = P * B.si / 100; rows.push([y, rs(P + si * y), rs(c1), rs(si), rs(c1 - c0), `<b>${rs(c1 - c0 - si)}</b>`]); } }
  $('#cOut').innerHTML = lineChart(ser, {x0:0, x1:T, y0:Math.max(0, P - (Math.max(endA, endB) - P) * 0.15), y1:Math.max(endA, endB) + (Math.max(endA, endB) - P) * 0.08, areas:B ? [{top:CA, bot:CB, color:'var(--a1)'}] : [], xl:'Years', yfmt:v => fmt(v, 0), aria:'Two balances growing'}) +
   `<p class="note"><b style="color:var(--a1)">━ ${labA}</b>${B ? ` &nbsp; <b style="color:var(--a2)">━ ${labB}</b> &nbsp; shaded = the gap between them` : ''}</p>
   <div class="stats-row">${B ? `<div class="stat a2"><span>${labB} after ${fmt(u, 2)} yr</span><b>${rs(nowB, 0)}</b></div>` : ''}<div class="stat a1"><span>${labA} after ${fmt(u, 2)} yr</span><b>${rs(nowA, 0)}</b></div>${B ? `<div class="stat"><span>Gap</span><b>${rs(Math.abs(nowA - nowB), 0)}</b></div>` : ''}${dbl ? `<div class="stat acc"><span>Doubling time (${labA})</span><b>${fmt(dbl, 2)} yr</b></div>` : ''}</div>
   <p class="note">${CIS.cap ? CIS.cap + ' ' : ''}${single && B && B.si != null ? `Rule of 72 check: 72 ÷ ${fmt(A[0].r)} ≈ ${fmt(72 / A[0].r, 1)} years to double, close to the exact ${fmt(dbl, 2)} years (compounded ${freqName(A[0].m)}).` : ''}</p>
   ${rows.length ? `<details><summary>Year-by-year table (see the "interest on interest" grow)</summary>${table(['Year', 'SI amount', 'CI amount', 'SI that year', 'CI that year', 'Interest on interest'], rows)}</details>` : ''}`;
}
function ciShow(){ const T = CIS.A.reduce((a, s) => a + s.t, 0); $('#cPv').textContent = rs(CIS.P, 0); $('#cRv').textContent = fmt(CIS.A[0].r) + '%'; $('#cTv').textContent = fmt(T, 2); pl13('ci', Math.min(6, 2 + 0.25 * T), ciDraw); }
function ciAnim(k, p){
  const seg = (r, m, t) => [{r, m, t}];
  if (k === 'ci') return {P:p.P, A:seg(p.r, p.m || 1, p.t), B:{si:p.r}};
  if (k === 'ciFindP'){ const P = p.C / (Math.pow(1 + p.r / 100, p.t) - 1); return {P, A:seg(p.r, 1, p.t), B:{si:p.r}}; }
  if (k === 'siVsCi') return {P:p.P, A:seg(p.rc, 1, p.t), B:{si:p.rs}, labA:p.who[1], labB:p.who[0]};
  if (k === 'twoPhase') return {P:p.P, A:[{r:p.r1, m:p.m1, t:p.t1}, {r:p.r2, m:p.m2, t:p.t2}], B:null, labA:'Two-phase amount', cap:`The curve bends at year ${p.t1}, where the rate changes from ${p.r1}% to ${p.r2}%.`};
  if (k === 'diffFindP') return {P:p.D / Math.pow(p.r / 100, 2), A:seg(p.r, 1, 2), B:{si:p.r}, cap:'After 2 years the gap is exactly the CI − SI given.'};
  if (k === 'ciDiff') return {P:p.P, A:seg(p.r, 1, 2), B:{si:p.r}, cap:'After 2 years the gap is CI − SI.'};
  if (k === 'twoCI') return {P:p.P, A:seg(p.A.r, p.A.m, p.t), B:{segs:seg(p.B.r, p.B.m, p.t)}, labA:p.names[0], labB:p.names[1]};
  if (k === 'ciTime'){ const n = Math.log(p.A / p.P) / Math.log(1 + p.r / 100 / p.m); return {P:p.P, A:seg(p.r, p.m, n / p.m), B:null, cap:`The curve stops when it reaches ${rs(p.A, 0)}.`}; }
  return {P:10000, A:seg(10, 1, 10), B:{si:10}};
}
function ciLoad(it){ CIS = Object.assign({cap:''}, ciAnim(it.k, it.p)); const a = CIS.A[0]; setV13('#cP', CIS.P); setV13('#cR', a.r); setV13('#cT', Math.round(CIS.A.reduce((s, x) => s + x.t, 0))); setV13('#cM', a.m); ciShow(); }

/* ---------- Effective rate: ₹100 through one year, one step per compounding ---------- */
function effDraw(t){
  const O = EFS.offers, cols = ['var(--a1)', 'var(--a2)'], fin = O.map(o => 100 * Math.pow(1 + o.r / 100 / o.m, o.m)), hi = Math.max(...fin);
  const ser = O.map((o, j) => { const i = o.r / 100 / o.m, pts = [[0, 100]];
    for (let k = 1; k <= o.m; k++){ const x = k / o.m; if (x > t + 1e-12) break; pts.push([x, 100 * Math.pow(1 + i, k - 1)], [x, 100 * Math.pow(1 + i, k)]); }
    const last = pts[pts.length - 1]; if (last[0] < t) pts.push([t, last[1]]); return {pts, color:cols[j]}; });
  const now = O.map((o, j) => ser[j].pts[ser[j].pts.length - 1][1]);
  $('#efA').innerHTML = lineChart(ser, {x0:0, x1:1, y0:100, y1:hi + (hi - 100) * 0.12, xl:'Part of the year (1 = one full year)', yfmt:v => '₹' + fmt(v, 2), aria:'Balance of ₹100 through one year', L:74}) +
   `<div class="stats-row">${O.map((o, j) => `<div class="stat ${j ? 'a2' : 'a1'}"><span>${/%/.test(o.lab) ? o.lab : `${o.lab}: ${fmt(o.r, 4)}% ${freqName(o.m)}`}</span><b>₹100 → ₹${fmt(now[j], 4)}</b></div>`).join('')}${t >= 1 ? O.map((o, j) => `<div class="stat ${j ? 'a2' : 'a1'}"><span>Effective rate (${o.lab})</span><b>${fmt(fin[j] - 100, 3)}%</b></div>`).join('') : ''}</div>
   <p class="note">Each step up is one compounding: interest is added and starts earning interest. ${O.some(o => o.m > 52) ? 'Daily steps are too small to see, so the line looks smooth. ' : ''}At the end of the year, the rise above ₹100 is the effective rate.</p>`;
}
function effLoad(it){
  const p = it.p; let A, B, names, purpose = 'invest';
  if (it.k === 'eff'){ A = {r:p.r, m:1}; B = {r:p.r, m:p.m}; names = [`${fmt(p.r)}% yearly`, `${fmt(p.r)}% ${freqName(p.m)}`]; }
  else if (it.k === 'nominal'){ const i = p.m * (Math.pow(1 + p.e / 100, 1 / p.m) - 1) * 100; A = {r:p.e, m:1}; B = {r:+i.toFixed(10), m:p.m}; names = ['effective (yearly)', `nominal, ${freqName(p.m)}`]; }
  else { A = p.A; B = p.B; names = p.names || ['A', 'B']; purpose = p.purpose; }
  setV13('#cpAr', A.r); setV13('#cpAm', A.m); setV13('#cpBr', B.r); setV13('#cpBm', B.m); setV13('#cpP', purpose); effCmp(names);
}

/* ---------- Annuity time machine ---------- */
function annLoad(it){
  const p = it.p, i1 = (r, m) => r / 100 / m; let R = p.R, r = p.r, m = p.m || 1, n = p.n, type = p.due ? 'due' : 'ord', mode = 'FV', d = 2;
  if (it.k === 'pv') mode = 'PV';
  if (it.k === 'sinking'){ m = p.m; n = p.m * p.t; R = p.FV / ann(i1(p.r, p.m), n); }
  if (it.k === 'annuityR'){ m = 1; R = p.FV / ann(p.r / 100, p.n); }
  if (it.k === 'leastN'){ m = 1; n = Math.ceil(Math.log(1 + p.FV * p.r / 100 / p.R) / Math.log(1 + p.r / 100)); }
  if (it.k === 'deferred'){ m = 1; type = 'def'; mode = 'PV'; d = p.d; }
  if (it.k === 'cashVsInst'){ m = 1; mode = 'PV'; }
  setV13('#anR', +R.toFixed(2)); setV13('#anr', r); setV13('#anm', m); setV13('#ann', n); setV13('#anT', type); setV13('#and', d); setV13('#anF', mode); annShow();
}

/* ---------- Loans & EMI ---------- */
function emiLoad(it){
  const p = it.p;
  EMS = it.k === 'pv' ? {L:p.R * anp(p.r / 1200, p.n), r:p.r, n:p.n} : {L:p.L, r:p.r, n:p.months, k:it.k === 'emiBal' ? p.k : null};
  setV13('#eL', +EMS.L.toFixed(2)); setV13('#er', EMS.r); setV13('#ey', Math.max(1, Math.round(EMS.n / 12))); emiShow();
}

/* ---------- the dropdown lists ---------- */
const X13 = {
 si:[xEx('s1'), xEx('s2'), xEx('s3', {note:'the book prints the second part as "1350"; it is ₹43,500 − ₹30,000 = ₹13,500.'}), xEx('s4'), xEx('s5'), xEx('s6'), xEx('s7'), xEx('s8'),
  x13('Self-check: a sum doubles in 10 years', 'Book', 'siMultiple', {k:2, T:10}, 'At what rate of simple interest does a sum double itself in 10 years?'),
  x13('Van loan from a co-operative bank', 'Commerce', 'si', {P:60000, R:9, T:3}, 'A trader borrows ₹60,000 at 9% p.a. simple interest for 3 years to buy a delivery van. How much must be repaid?', {biz:'The ₹16,200 of interest is a finance cost in the trader\'s Profit &amp; Loss Account: ₹5,400 every year.'}),
  x13('Debenture coupons on surplus cash', 'Commerce', 'si', {P:250000, R:7.5, T:2, ask:'SI'}, 'A firm invests surplus cash of ₹2,50,000 in debentures paying 7.5% p.a. simple interest, paid out every year. Find the total interest for 2 years.', {biz:'Coupons are paid out, not reinvested, so the interest is the same every year: simple interest. The firm books ₹18,750 of interest income each year.'}),
  x13('Microfinance loan for a tailoring unit', 'Commerce', 'si', {P:20000, R:24, T:2}, 'A self-help-group member borrows ₹20,000 at 24% p.a. simple interest for 2 years to buy sewing machines. Find the amount to be repaid.', {biz:'Small loans often carry high rates. Knowing the total repayment (₹29,600) lets the borrower check that the extra income from the machines covers it.'}),
  x13('Find the time (SI)', 'Exam', 'siTime', {P:6000, R:6, SI:1800}, 'In how many years will ₹6,000 earn ₹1,800 as simple interest at 6% p.a.?'),
  x13('Find the principal (SI)', 'Exam', 'siP', {SI:2400, R:5, T:4}, 'What sum of money earns ₹2,400 simple interest in 4 years at 5% p.a.?'),
  x13('A sum becomes 4 times in 15 years', 'Exam', 'siMultiple', {k:4, T:15}, 'At what rate % p.a. simple interest will a sum become four times itself in 15 years?')],
 ci:[xEx('c1'), xEx('c2', {note:'the book rounds (1.06)<sup>4</sup> to 1.2625 and gets ₹18,937.50 (approx.); the exact value is ₹18,937.15.'}), xEx('c3'),
  xEx('c4', {note:'the book uses log tables and gets a difference of ₹450; the exact difference is ₹460.20.'}), xEx('c5'), xEx('c6'), xEx('c7'), xEx('c8'), xEx('c9'), xEx('c10'),
  xEx('e8', {note:'the book key prints ₹14,16,350 from rounded tables; the exact maturity amount is ₹14,15,908.14.'}),
  x13('Practice Q13 (ii): Meera repays a monthly-compounded loan', 'Book', 'ci', {P:200000, r:18, t:2, m:12}, 'Meera borrows ₹2,00,000 at 18% p.a. compounded monthly for 2 years. Find the amount she repays.', {note:'the book uses (1.015)<sup>24</sup> = 1.4258 and gets ₹2,85,160. In fact (1.015)<sup>24</sup> = 1.4295, so the amount is ₹2,85,900.56 and the interest ₹85,900.56.'}),
  x13('Case Q15: FD at 7% quarterly vs PPF at 7.1% yearly', 'Book', 'twoCI', {P:500000, t:15, A:{r:7, m:4}, B:{r:7.1, m:1}, names:['the FD', 'the PPF']}, 'Mrs Sharma invests ₹5,00,000 for 15 years. Option A: an FD at 7% p.a. compounded quarterly. Option B: PPF at 7.1% p.a. compounded annually. Which gives more, and by how much?', {note:'the book key prints a difference of ₹13,400 from rounded tables; the exact difference is ₹16,926.33. The FD is better either way.'}),
  x13('Self-check: ₹12,000 for 1 year at 10% half-yearly', 'Book', 'ci', {P:12000, r:10, t:1, m:2}, 'Find the amount on ₹12,000 for 1 year at 10% p.a. compounded half-yearly.'),
  x13('Self-check: CI − SI on ₹50,000 at 4% for 2 years', 'Book', 'ciDiff', {P:50000, r:4}, 'Find the difference between CI and SI on ₹50,000 for 2 years at 4% p.a. (annual compounding).'),
  x13('Business FD for surplus cash', 'Commerce', 'ci', {P:300000, r:7.2, t:2, m:4}, 'A shop parks surplus cash of ₹3,00,000 in a bank FD at 7.2% p.a. compounded quarterly for 2 years. Find the maturity amount.', {biz:'The ₹46,021.81 of interest is "other income" for the shop. Quarterly compounding earns more than the same rate compounded yearly.'}),
  x13('Unpaid credit-card dues', 'Commerce', 'ci', {P:20000, r:36, t:0.5, m:12}, 'A trader leaves ₹20,000 unpaid on a credit card charging 3% per month (36% p.a. compounded monthly). How much is owed after 6 months?', {biz:'In just 6 months the dues grow by about ₹3,881. Paying the card in full and using cheaper working-capital finance saves this cost.'}),
  x13('Sales growing 10% a year', 'Commerce', 'ci', {P:5000000, r:10, t:3}, 'A company\'s sales are ₹50 lakh this year and are expected to grow by 10% every year. Find the sales after 3 years.', {biz:'Growth compounds like interest: 10% a year for 3 years is a 33.1% rise, not 30%. Sales budgets and targets are built this way.'}),
  x13('Time: ₹8,000 grows to ₹9,261 at 5%', 'Exam', 'ciTime', {P:8000, A:9261, r:5, m:1}, 'In how many years will ₹8,000 amount to ₹9,261 at 5% p.a. compounded annually?'),
  x13('CI − SI = ₹128 at 8% for 2 years', 'Exam', 'diffFindP', {D:128, r:8}, 'The difference between the compound interest and the simple interest on a sum for 2 years at 8% p.a. is ₹128. Find the sum.'),
  x13('CI for 1½ years, half-yearly', 'Exam', 'ci', {P:16000, r:10, t:1.5, m:2, ask:'CI'}, 'Find the compound interest on ₹16,000 for 1½ years at 10% p.a. compounded half-yearly.')],
 eff:[xEx('e1'), xEx('e2', {note:'the book misprints √1.1025 as √1.0125; the working must use 1.1025.'}), xEx('e3'),
  xEx('e4', {note:'the book prints the exponent for A as 1 and B\'s rate as 10%/12 (misprints); the effective rates 10.47% and 10.36% are right.'}), xEx('e5'), xEx('e6'), xEx('e7'),
  x13('Case Q15 (iv): EAR of an FD at 7% quarterly', 'Book', 'eff', {r:7, m:4}, 'Find the effective annual rate of an FD paying 7% p.a. compounded quarterly.'),
  x13('Self-check: 12% compounded quarterly', 'Book', 'eff', {r:12, m:4}, 'Find the effective rate equivalent to 12% p.a. compounded quarterly.'),
  x13('Self-check: 10% half-yearly vs 10.25% yearly', 'Book', 'compare', {A:{r:10, m:2}, B:{r:10.25, m:1}, purpose:'invest', names:['Bank A', 'Bank B']}, 'Bank A pays 10% p.a. compounded half-yearly; Bank B pays 10.25% p.a. compounded annually. Which is better for a saver?'),
  x13('App lender: "only 2.5% a month"', 'Commerce', 'eff', {r:30, m:12}, 'An app lender charges "only 2.5% per month" (30% p.a. compounded monthly). Find the true annual cost.', {biz:'The effective cost, 34.49% a year, is what a business should compare with a bank overdraft at 12% to 14%.'}),
  x13('Supplier finance: 15% monthly vs 15.5% yearly', 'Commerce', 'compare', {A:{r:15, m:12}, B:{r:15.5, m:1}, purpose:'loan', names:['15% monthly', '15.5% yearly']}, 'A wholesaler can borrow at 15% p.a. compounded monthly or at 15.5% p.a. compounded annually. Which is cheaper?', {biz:'The higher headline rate is the cheaper loan here, because monthly compounding pushes the first offer to 16.08%.'}),
  x13('Where to park a reserve fund', 'Commerce', 'compare', {A:{r:6.9, m:4}, B:{r:7, m:1}, purpose:'invest', names:['6.9% quarterly', '7% yearly']}, 'A firm can place its reserve fund at 6.9% p.a. compounded quarterly or at 7% p.a. compounded annually. Which earns more?', {biz:'Quarterly compounding lifts 6.9% to 7.07%, which beats a plain 7%. Treasury teams compare effective yields to two decimals.'}),
  x13('Nominal rate from 12.36% effective', 'Exam', 'nominal', {e:12.36, m:2}, 'The effective rate is 12.36% p.a. with half-yearly compounding. Find the nominal rate.'),
  x13('Effective rate of 6% half-yearly', 'Exam', 'eff', {r:6, m:2}, 'Find the effective rate equivalent to 6% p.a. compounded semi-annually.')],
 ann:[xEx('a1'), xEx('a2'), xEx('a3', {note:'the book uses log tables, (1.1)<sup>8</sup> ≈ 2.144, and gets ₹1,83,040; the exact value is ₹1,82,974.21.'}), xEx('a4'),
  xEx('a5', {note:'the book misprints the rate as 30%; it is 3% per quarter. With log tables the book gets ₹3,736; the exact deposit is ₹3,721.57.'}), xEx('a6'), xEx('a7'), xEx('a8'), xEx('a9'),
  xEx('a10', {note:'the book key prints ₹87,302; the exact value is ₹87,298.12.'}),
  xEx('p1', {note:'the book rounds the factor to 2.5775 and gets ₹38,662.50 (approx.).'}), xEx('p2', {note:'the book gets ₹34,000.56 from the rounded value 0.8396.'}), xEx('p3', {note:'the book key prints ₹16,339.20 (rounding).'}), xEx('p4'),
  xEx('p5', {note:'the book key prints ₹97,618.50 (rounding).'}), xEx('p6', {note:'the book misprints the power as −12; the hint is (1.05)<sup>−4</sup> = 0.8227. The book gets ₹29,785.56 from rounded factors.'}), xEx('p8'),
  x13('Self-check: ₹5,000 a year for 3 years at 10%', 'Book', 'fv', {R:5000, r:10, n:3}, 'Find the future value of an ordinary annuity of ₹5,000 p.a. for 3 years at 10% p.a.'),
  x13('Sinking fund to replace a machine', 'Commerce', 'fv', {R:25000, r:8, m:4, n:12}, 'A business sets aside ₹25,000 at the end of every quarter for 3 years at 8% p.a. compounded quarterly to replace a machine. How much will the fund hold?', {biz:'Deposits of ₹3,00,000 grow to ₹3,35,302.24. The fund sits on the balance sheet as an investment until the machine is bought.'}),
  x13('Shop rent paid in advance', 'Commerce', 'pv', {R:120000, r:9, n:5, due:true}, 'A shop\'s rent of ₹1,20,000 is paid at the beginning of each year for 5 years. Money is worth 9% p.a. What is the rent worth today?', {biz:'This present value is how a lease is measured in the books: the tenant records it as a lease liability.'}),
  x13('Monthly SIP for one year', 'Commerce', 'fv', {R:2000, r:12, m:12, n:12}, 'An employee invests ₹2,000 at the end of every month for 1 year in an SIP earning 12% p.a. compounded monthly. Find the corpus.', {biz:'Deposits total ₹24,000; the extra ₹1,365.01 is the return. Fund houses call this FV the "corpus".'}),
  x13('Interest earned on a quarterly RD', 'Exam', 'fv', {R:1000, r:8, m:4, n:8, ask:'interest'}, '₹1,000 is deposited at the end of every quarter for 2 years at 8% p.a. compounded quarterly. Find the interest earned.'),
  x13('Instalments or cash for a TV?', 'Exam', 'cashVsInst', {cash:40000, R:11500, r:8, n:4}, 'A TV costs ₹40,000 cash, or 4 yearly instalments of ₹11,500 at the end of each year. Money is worth 8% p.a. Which is cheaper?')],
 emi:[xEx('p7'),
  x13('Home-loan EMI', 'Commerce', 'emi', {L:3000000, r:8.5, months:240}, 'A shop owner takes a home loan of ₹30,00,000 at 8.5% p.a. for 20 years (monthly EMIs). Find the EMI.', {biz:'Over 240 EMIs the borrower repays about ₹62.5 lakh, more than double the loan. Prepaying early cuts this sharply.'}),
  x13('Delivery-van loan', 'Commerce', 'emi', {L:600000, r:9, months:60}, 'A courier firm buys a van with a loan of ₹6,00,000 at 9% p.a. for 5 years. Find the monthly EMI.', {biz:'The firm checks that each van brings in well above ₹12,455 a month before buying more vans on credit.'}),
  x13('Term loan: total interest', 'Commerce', 'emiInt', {L:1000000, r:12, months:36}, 'A small manufacturer borrows ₹10,00,000 at 12% p.a. for 3 years, repaid by monthly EMIs. Find the total interest paid.', {biz:'This interest is spread over the 3 years as a finance cost in the Profit &amp; Loss Account; the ₹10 lakh principal itself is not an expense.'}),
  x13('Two-wheeler loan: what was borrowed?', 'Commerce', 'pv', {R:3500, r:12, m:12, n:24}, 'A delivery rider pays an EMI of ₹3,500 for 24 months on a loan at 12% p.a. compounded monthly. How much was the loan?', {biz:'The loan is the present value of the EMIs: ₹74,351.86 borrowed, ₹84,000 repaid in all.'}),
  x13('Education loan: balance after 2 years', 'Commerce', 'emiBal', {L:400000, r:10, months:48, k:24}, 'An education loan of ₹4,00,000 at 10% p.a. is repaid in 48 monthly EMIs. How much is still owed after 24 EMIs?', {biz:'After half the EMIs, more than half the loan is still owed, because early EMIs are mostly interest. Banks quote this figure when you close a loan early.'}),
  x13('Long tenure: interest over 20 years', 'Commerce', 'emiInt', {L:500000, r:9, months:240}, 'A shop loan of ₹5,00,000 at 9% p.a. is repaid over 20 years by monthly EMIs. Find the total interest.', {biz:'Over 5 years the same loan costs only about ₹1.23 lakh of interest. The lower EMI of a long tenure is paid for with much more interest.'}),
  x13('EMI on ₹2,00,000 at 9% for 2 years', 'Exam', 'emi', {L:200000, r:9, months:24}, 'Find the EMI on a loan of ₹2,00,000 at 9% p.a. (compounded monthly) repaid in 24 monthly instalments.'),
  x13('Interest and principal in the first EMI', 'Exam', 'emiFirst', {L:500000, r:12, months:60}, 'A loan of ₹5,00,000 at 12% p.a. is repaid in 60 monthly EMIs. How much of the first EMI is interest, and how much is principal?'),
  x13('Total interest on ₹1,50,000 at 10% for 3 years', 'Exam', 'emiInt', {L:150000, r:10, months:36}, 'A loan of ₹1,50,000 at 10% p.a. is repaid in 36 monthly EMIs. Find the total interest paid.'),
  x13('Loan amount from a ₹10,000 EMI', 'Exam', 'pv', {R:10000, r:12, m:12, n:36}, 'What loan can be repaid by 36 monthly EMIs of ₹10,000 at 12% p.a. compounded monthly?'),
  x13('Balance after 6 of 12 EMIs', 'Exam', 'emiBal', {L:100000, r:12, months:12, k:6}, 'A loan of ₹1,00,000 at 12% p.a. is repaid in 12 monthly EMIs. Find the balance still owed after 6 EMIs.')],
};

/* ---------- generators (tag New): each returns [template, params, question] ---------- */
const g13 = f => () => { const [k, p, q] = f(); return x13(short13(q), 'New', k, p, q); };
const yrs13 = (n, w = 'year') => `${n} ${w}${n === 1 ? '' : 's'}`;
const G13X = {
 si:g13(() => { const P = pick([5000, 8000, 12000, 15000, 20000, 25000, 40000, 60000]), R = pick([4, 5, 6, 7.5, 8, 9, 10, 12]), T = pick([2, 3, 4, 5, 6, 8]), I = P * R * T / 100;
  return pick([
   () => ['si', {P, R, T}, `Find the amount on ${rs(P, 0)} at ${R}% p.a. simple interest for ${T} years.`],
   () => ['si', {P, R, T, ask:'SI'}, `Find the simple interest on ${rs(P, 0)} at ${R}% p.a. for ${T} years.`],
   () => ['siRate', {P, A:P + I, T}, `A sum of ${rs(P, 0)} amounts to ${rs(P + I, 0)} in ${T} years at simple interest. Find the rate.`],
   () => ['siTime', {P, R, SI:I}, `In how many years will ${rs(P, 0)} earn ${rs(I)} simple interest at ${R}% p.a.?`],
   () => ['siP', {SI:I, R, T}, `What sum earns ${rs(I)} simple interest in ${T} years at ${R}% p.a.?`],
   () => { const k = pick([2, 3, 4]), Tm = pick(k === 2 ? [5, 8, 10, 16, 20, 25] : [8, 10, 16, 20, 25]); return ['siMultiple', {k, T:Tm}, `At what rate % p.a. simple interest will a sum become ${k === 2 ? 'double' : k + ' times'} itself in ${Tm} years?`]; }])(); }),
 ci:g13(() => { const P = pick([5000, 10000, 15000, 20000, 25000, 50000]), r = pick([6, 8, 10, 12, 16]), t = pick([1, 2, 3]), m = pick([1, 2, 4]);
  return pick([
   () => ['ci', {P, r, t, m, ask:'CI'}, `Find the compound interest on ${rs(P, 0)} at ${r}% p.a. compounded ${freqName(m)} for ${yrs13(t)}.`],
   () => ['ci', {P, r, t, m}, `Find the amount of ${rs(P, 0)} after ${yrs13(t)} at ${r}% p.a. compounded ${freqName(m)}.`],
   () => { const D = +(P * (r / 100) ** 2).toFixed(2); return ['diffFindP', {D, r}, `The difference between CI and SI on a sum for 2 years at ${r}% p.a. (annual compounding) is ${rs(D)}. Find the sum.`]; },
   () => ['ciDiff', {P, r}, `Find the difference between CI and SI on ${rs(P, 0)} for 2 years at ${r}% p.a. (annual compounding).`],
   () => { const t2 = pick([2, 3]), C = +(P * (Math.pow(1 + r / 100, t2) - 1)).toFixed(2); return ['ciFindP', {C, r, t:t2}, `The compound interest on a sum for ${t2} years at ${r}% p.a. (compounded annually) is ${rs(C)}. Find the sum.`]; },
   () => { let rsi, tt, d; do { rsi = r + pick([1, 2]); tt = pick([2, 3, 4]); d = P * rsi * tt / 100 - P * (Math.pow(1 + r / 100, tt) - 1); } while (Math.abs(d) < 1);
     return ['siVsCi', {P, rs:rsi, rc:r, t:tt, who:['Loan X (SI)', 'Loan Y (CI)']}, `Loan X: ${rs(P, 0)} at ${rsi}% simple interest for ${tt} years. Loan Y: the same sum at ${r}% compound interest (annual) for ${tt} years. Which costs more interest, and by how much?`]; },
   () => { const A = Math.round(P * Math.pow(1 + r / 100 / m, m * t)); return ['ciTime', {P, A, r, m}, `In how many years will ${rs(P, 0)} amount to ${rs(A, 0)} at ${r}% p.a. compounded ${freqName(m)}?`]; }])(); }),
 eff:g13(() => { const r = pick([6, 8, 9, 10, 12, 15, 18]), m = pick([2, 4, 12]);
  return pick([
   () => ['eff', {r, m}, `Find the effective rate equivalent to ${r}% p.a. compounded ${freqName(m)}.`],
   () => { const e = +((Math.pow(1 + r / 100 / m, m) - 1) * 100).toFixed(2); return ['nominal', {e, m}, `The effective rate is ${fmt(e, 2)}% p.a. with ${freqName(m)} compounding. Find the nominal rate.`]; },
   () => { let r2, m2, ea, eb; do { r2 = +(r + pick([-0.4, -0.3, -0.2, 0.1, 0.2, 0.3])).toFixed(1); m2 = pick([1, 2, 4, 12].filter(x => x !== m)); ea = Math.pow(1 + r / 100 / m, m); eb = Math.pow(1 + r2 / 100 / m2, m2); } while (Math.abs(ea - eb) < 0.0002);
     const purpose = pick(['invest', 'loan']); return ['compare', {A:{r, m}, B:{r:r2, m:m2}, purpose, names:['Option A', 'Option B']}, `For ${purpose === 'invest' ? 'investing' : 'borrowing'}: Option A is ${r}% p.a. compounded ${freqName(m)}; Option B is ${r2}% p.a. compounded ${freqName(m2)}. Which is better?`]; }])(); }),
 ann:g13(() => { const R = pick([2000, 5000, 8000, 10000, 12000, 15000]), r = pick([6, 8, 10, 12]), m = pick([1, 1, 2, 4]), n = pick([3, 4, 5, 6, 8]), due = Math.random() < 0.5, per = perName(m), when = due ? 'beginning' : 'end';
  const rate = m === 1 ? `${r}% p.a.` : `${r}% p.a. compounded ${freqName(m)}`;
  return pick([
   () => ['fv', {R, r, m, n, due}, `${rs(R, 0)} is deposited at the ${when} of every ${per} for ${yrs13(n, per)} at ${rate}. Find the amount at the end.`],
   () => ['fv', {R, r, m, n, due, ask:'interest'}, `${rs(R, 0)} is deposited at the ${when} of every ${per} for ${yrs13(n, per)} at ${rate}. Find the interest earned.`],
   () => ['pv', {R, r, m, n, due}, `Find the present value of ${rs(R, 0)} paid at the ${when} of every ${per} for ${yrs13(n, per)}, if money is worth ${rate}.`],
   () => { const mm = pick([1, 2, 4]), tt = pick([2, 3, 4, 5]); return ['sinking', {FV:R * 20, r, m:mm, t:tt}, `A company needs ${rs(R * 20, 0)} in ${tt} years. How much should it deposit at the end of every ${perName(mm)} in a sinking fund at ${r}% p.a. compounded ${freqName(mm)}?`]; },
   () => { const nn = pick([3, 4, 5]), d = pick([1, 2, 3]); return ['deferred', {R, r, n:nn, d}, `${rs(R, 0)} is received at the end of each year for ${nn} years, the first payment coming at the end of year ${d + 1}. Find its present value at ${r}% p.a.`]; },
   () => { const nn = pick([3, 4, 5]), V = R * anp(r / 100, nn); let cash; do { cash = Math.round(V * pick([0.95, 0.97, 1.03, 1.05]) / 100) * 100; } while (Math.abs(cash - V) < 50);
     return ['cashVsInst', {cash, R, r, n:nn}, `An item costs ${rs(cash, 0)} cash, or ${nn} yearly instalments of ${rs(R, 0)} at the end of each year. Money is worth ${r}% p.a. Which is cheaper?`]; },
   () => { let K, x; do { K = pick([6, 8, 10, 12, 15]); x = Math.log(1 + K * r / 100) / Math.log(1 + r / 100); } while (Math.abs(x - Math.round(x)) < 1e-6);
     return ['leastN', {R, r, FV:R * K}, `Find the least number of years for which an annuity of ${rs(R, 0)} at the end of each year must run so that its amount exceeds ${rs(R * K, 0)} at ${r}% p.a. compounded annually.`]; }])(); }),
 emi:g13(() => { const L = pick([50000, 100000, 200000, 300000, 500000, 800000, 1000000]), r = pick([8, 8.5, 9, 10, 10.5, 12]), y = pick([1, 2, 3, 4, 5]), n = 12 * y, txt = `a loan of ${rs(L, 0)} at ${r}% p.a. (compounded monthly) repaid in ${n} monthly EMIs`;
  return pick([
   () => ['emi', {L, r, months:n}, `Find the EMI on ${txt}.`],
   () => ['emiInt', {L, r, months:n}, `Find the total interest paid on ${txt}.`],
   () => ['emiFirst', {L, r, months:n}, `For ${txt}, how much of the first EMI is interest and how much is principal?`],
   () => { const k = 6 * rnd(1, n / 6 - 1); return ['emiBal', {L, r, months:n, k}, `For ${txt}, find the balance still owed after ${k} EMIs.`]; },
   () => { const E = pick([2500, 5000, 8000, 12000]); return ['pv', {R:E, r, m:12, n}, `What loan can be repaid by ${n} monthly EMIs of ${rs(E, 0)} at ${r}% p.a. compounded monthly?`]; }])(); }),
};
/* ==== end LAB13 UPGRADE ==== */

LAB.examples = EX13;
