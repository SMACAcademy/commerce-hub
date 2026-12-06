/* ================= Chapter 6 · Sequences and Series ================= */
const n2 = x => fmt(x, 4);
const sgn = x => x < 0 ? `(${fr(x)})` : fr(x);
const apT = (a, d, n) => a + (n - 1) * d;
const apS = (a, d, n) => n / 2 * (2 * a + (n - 1) * d);
const gpT = (a, r, n) => a * Math.pow(r, n - 1);
const gpS = (a, r, n) => r === 1 ? a * n : a * (Math.pow(r, n) - 1) / (r - 1);
const listSeq = arr => arr.map(x => fr(x)).join(', ');
const ord = n => n + (([, 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10]) || 'th');

/* ---------- templates ---------- */
const T6 = {
  apTerm({a, d, n, ctx}){
    const v = apT(a, d, n);
    return {given:[`a = ${fr(a)}`, `d = ${fr(d)}`, `n = ${n}`], find:`a<sub>${n}</sub>`,
      steps:[ctx || `Check it is an A.P.: the difference between consecutive terms is constant, d = ${fr(d)}.`, `Formula: a<sub>n</sub> = a + (n − 1)d`, `a<sub>${n}</sub> = ${fr(a)} + (${n} − 1)${sgn(d)} = ${fr(a)} + ${sgn((n - 1) * d)}`, `Answer: a<sub>${n}</sub> = <b>${fr(v)}</b>`],
      ans:v, ansText:fr(v)};
  },
  apSum({a, d, n, unit = ''}){
    const v = apS(a, d, n), l = apT(a, d, n);
    return {given:[`a = ${fr(a)}`, `d = ${fr(d)}`, `n = ${n}`], find:`S<sub>${n}</sub>`,
      steps:[`Formula: S<sub>n</sub> = ${F('n', '2')}[2a + (n − 1)d]`, `S<sub>${n}</sub> = ${F(n, 2)}[2(${fr(a)}) + ${n - 1}${sgn(d)}] = ${fr(n / 2)} × ${fr(2 * a + (n - 1) * d)}`, `Check with S = ${F('n', '2')}(a + l): last term l = ${fr(l)}, so ${fr(n / 2)} × (${fr(a)} + ${fr(l)}) = ${fr(v)} ✓`, `Answer: <b>${fr(v)}${unit}</b>`],
      ans:v, ansText:fr(v) + unit};
  },
  apInsert({a, b, k, ask}){
    const d = (b - a) / (k + 1), means = Array.from({length:k}, (_, j) => a + (j + 1) * d);
    return {given:[`First term a = ${fr(a)}`, `Last term b = ${fr(b)}`, `${k} A.M.s in between`], find: ask ? `the ${ord(ask)} A.M.` : 'the common difference and the means',
      steps:[`Inserting ${k} means gives ${k + 2} terms in all, so b is the ${ord(k + 2)} term: b = a + (${k} + 1)d.`, `d = ${F('b − a', 'n + 1')} = ${F(`${fr(b)} − ${sgn(a)}`, k + 1)} = <b>${fr(d)}</b>`, `Means: A<sub>j</sub> = a + jd ⇒ ${listSeq(means)}`, ask ? `Answer: A<sub>${ask}</sub> = ${fr(a)} + ${ask} × ${sgn(d)} = <b>${fr(means[ask - 1])}</b>` : `Answer: <b>${listSeq(means)}</b> (d = ${fr(d)})`],
      ans: ask ? means[ask - 1] : d, ansText: ask ? fr(means[ask - 1]) : fr(d), ph: ask ? 'the mean' : 'd'};
  },
  apThree({S, Q}){
    const a = S / 3, d = Math.sqrt((Q - 3 * a * a) / 2);
    return {given:[`Three numbers in A.P.`, `Sum = ${S}`, `Sum of squares = ${Q}`], find:'The numbers (enter the smallest)',
      steps:[`Take the terms as <b>a − d, a, a + d</b> (the d's cancel when you add).`, `Sum: 3a = ${S} ⇒ a = ${fr(a)}`, `Squares: (a − d)² + a² + (a + d)² = 3a² + 2d² = ${Q}`, `3(${fr(a * a)}) + 2d² = ${Q} ⇒ 2d² = ${fr(Q - 3 * a * a)} ⇒ d = ±${fr(d)}`, `Answer: <b>${fr(a - d)}, ${fr(a)}, ${fr(a + d)}</b> (d = −${fr(d)} gives the same numbers in reverse)`],
      ans:a - d, ansText:fr(a - d)};
  },
  gpTerm({a, r, n, ctx}){
    const v = gpT(a, r, n);
    return {given:[`a = ${fr(a)}`, `r = ${fr(r)}`, `n = ${n}`], find:`a<sub>${n}</sub>`,
      steps:[ctx || `Check it is a G.P.: r = ${F('a<sub>2</sub>', 'a<sub>1</sub>')} = ${fr(r)} (the same for every pair).`, `Formula: a<sub>n</sub> = a r<sup>n−1</sup>`, `a<sub>${n}</sub> = ${fr(a)} × ${pw(fr(r), n - 1)} = ${fr(a)} × ${fr(Math.pow(r, n - 1))}`, `Answer: a<sub>${n}</sub> = <b>${frBoth(v)}</b>`],
      ans:v, ansText:fr(v)};
  },
  gpPos({a, r, t}){
    const n = Math.round(Math.log(Math.abs(t / a)) / Math.log(Math.abs(r))) + 1;
    return {given:[`a = ${fr(a)}`, `r = ${fr(r)}`, `Term = ${fr(t)}`], find:'Its position n',
      steps:[`a r<sup>n−1</sup> = ${fr(t)} ⇒ ${fr(a)} × ${fr(r)}<sup>n−1</sup> = ${fr(t)}`, `${fr(r)}<sup>n−1</sup> = ${F(fr(t), fr(a))} = ${fr(t / a)}`, `Write ${fr(t / a)} as a power of ${fr(r)}: ${fr(t / a)} = ${fr(r)}<sup>${n - 1}</sup>`, `So n − 1 = ${n - 1} ⇒ n = ${n}`, `Answer: ${fr(t)} is the <b>${ord(n)}</b> term`],
      ans:n, ansText:String(n), ph:'n'};
  },
  gpSum({a, r, n}){
    const v = gpS(a, r, n), big = Math.abs(r) > 1;
    return {given:[`a = ${fr(a)}`, `r = ${fr(r)}`, `n = ${n}`], find:`S<sub>${n}</sub>`,
      steps:[`r = ${fr(r)} ${r > 1 ? '> 1, so use the form without negative signs' : '< 1, so use'}: S<sub>n</sub> = ${r > 1 ? F('a(r<sup>n</sup> − 1)', 'r − 1') : F('a(1 − r<sup>n</sup>)', '1 − r')}`,
        `${pw(fr(r), n)} = ${fr(Math.pow(r, n))}`,
        r > 1 ? `S<sub>${n}</sub> = ${F(`${fr(a)}(${fr(Math.pow(r, n))} − 1)`, `${fr(r)} − 1`)} = ${F(fr(a * (Math.pow(r, n) - 1)), fr(r - 1))}` : `S<sub>${n}</sub> = ${F(`${fr(a)}(1 − ${sgn(Math.pow(r, n))})`, `1 − ${sgn(r)}`)} = ${F(fr(a * (1 - Math.pow(r, n))), fr(1 - r))}`,
        `Answer: S<sub>${n}</sub> = <b>${frBoth(v)}</b>`],
      ans:v, ansText:fr(v)};
  },
  gpSumN({a, r, S}){
    const n = Math.round(Math.log(1 - S * (1 - r) / a) / Math.log(r));
    return {given:[`a = ${fr(a)}`, `r = ${fr(r)}`, `S<sub>n</sub> = ${fr(S)}`], find:'n (number of terms)',
      steps:[`S<sub>n</sub> = ${F('a(1 − r<sup>n</sup>)', '1 − r')} ⇒ ${fr(S)} = ${F(`${fr(a)}(1 − ${fr(r)}<sup>n</sup>)`, fr(1 - r))}`, `1 − ${fr(r)}<sup>n</sup> = ${F(`${fr(S)} × ${fr(1 - r)}`, fr(a))} = ${fr(S * (1 - r) / a)}`, `${fr(r)}<sup>n</sup> = ${fr(1 - S * (1 - r) / a)} = ${fr(r)}<sup>${n}</sup>`, `Answer: n = <b>${n}</b>`],
      ans:n, ansText:String(n), ph:'n'};
  },
  gm({a, b}){
    const g = Math.sqrt(a * b);
    return {given:[`a = ${fr(a)}`, `b = ${fr(b)}`], find:'Geometric mean G',
      steps:[`a, G, b in G.P. ⇒ ${F('G', 'a')} = ${F('b', 'G')} ⇒ G² = ab`, `G = √(${fr(a)} × ${fr(b)}) = √${fr(a * b)}`, `Answer: G = <b>${frBoth(g)}</b> (check: ${fr(a)}, ${fr(g)}, ${fr(b)} has ratio ${fr(g / a)})`],
      ans:g, ansText:fr(g)};
  },
  gpInsert({a, b, k}){
    const r = Math.pow(b / a, 1 / (k + 1)), gms = Array.from({length:k}, (_, j) => a * Math.pow(r, j + 1));
    return {given:[`First term ${fr(a)}`, `Last term ${fr(b)}`, `${k} G.M.s in between`], find:'The common ratio and the means (enter r)',
      steps:[`${k + 2} terms in all ⇒ b = a r<sup>${k + 1}</sup>`, `r<sup>${k + 1}</sup> = ${F(fr(b), fr(a))} = ${fr(b / a)} = ${pw(fr(r), k + 1)} ⇒ r = <b>${fr(r)}</b>${(k + 1) % 2 === 0 ? ` (or r = ${M}${fr(r)}, since the power is even)` : ''}`, `G.M.s: ar, ar², … ⇒ <b>${listSeq(gms)}</b>`, `Answer: r = ${fr(r)}; the means are ${listSeq(gms)}${(k + 1) % 2 === 0 ? ` (or ${listSeq(gms.map((x, j) => j % 2 === 0 ? -x : x))})` : ''}`],
      ans:r, ansText:fr(r), ph:'r'};
  },
  amgm({A, G}){
    const s = Math.sqrt(A * A - G * G), x = A + s, y = A - s;
    return {given:[`A.M. = ${fr(A)}`, `G.M. = ${fr(G)}`], find:'The two numbers (enter the larger)',
      steps:[`A.M. = ${fr(A)} ⇒ a + b = ${fr(2 * A)}; G.M. = ${fr(G)} ⇒ ab = ${fr(G * G)}`, `a and b are the roots of x² − ${fr(2 * A)}x + ${fr(G * G)} = 0`, `Shortcut: a, b = A ± √(A² − G²) = ${fr(A)} ± √(${fr(A * A)} − ${fr(G * G)}) = ${fr(A)} ± ${fr(s)}`, `Answer: the numbers are <b>${fr(x)} and ${fr(y)}</b> (check: ${fr(x)} + ${fr(y)} = ${fr(2 * A)}, ${fr(x)} × ${fr(y)} = ${fr(G * G)})`],
      ans:x, ansText:fr(x)};
  },
  threeGP({S, P}){
    const a = Math.cbrt(P), disc = Math.pow(S / a - 1, 2) - 4, r1 = ((S / a - 1) + Math.sqrt(disc)) / 2, r2 = 1 / r1;
    return {given:[`Three terms in G.P.`, `Sum = ${fr(S)}`, `Product = ${fr(P)}`], find:'r and the terms (enter the larger r)',
      steps:[`Product given ⇒ take the terms as <b>a/r, a, ar</b> (the r's cancel when you multiply).`, `Product: a³ = ${fr(P)} ⇒ a = ${fr(a)}`, `Sum: ${fr(a)}(1/r + 1 + r) = ${fr(S)} ⇒ multiply by r: ${fr(a)}r² + ${fr(a - S)}r + ${fr(a)} = 0`, `Solve: r = ${fr(r1)} or r = ${fr(r2)} (they are reciprocals)`, `Answer: r = ${fr(r1)} gives <b>${listSeq([a / r1, a, a * r1])}</b>; r = ${fr(r2)} gives the same terms in reverse`],
      ans:r1, ansText:fr(r1), ph:'r'};
  },
  sinf({a, r}){
    const ok = Math.abs(r) < 1, v = a / (1 - r);
    return {given:[`a = ${fr(a)}`, `r = ${fr(r)}`], find:'Sum to infinity',
      steps:[`First check |r| < 1: |${fr(r)}| = ${fr(Math.abs(r))} ${ok ? '< 1, so the sum exists ✓' : '≥ 1, so the sum to infinity does NOT exist'}`].concat(ok ? [`S<sub>∞</sub> = ${F('a', '1 − r')} = ${F(fr(a), `1 − ${sgn(r)}`)} = ${F(fr(a), fr(1 - r))}`, `Answer: S<sub>∞</sub> = <b>${frBoth(v)}</b>`] : ['Answer: <b>no finite sum</b>']),
      ans:ok ? v : NaN, ansText:ok ? fr(v) : 'does not exist'};
  },
  recur({lead, rep}){
    // lead: non-repeating digits after point (string), rep: repeating block (string)
    const L = lead.length, K = rep.length, leadVal = L ? +('0.' + lead) : 0, first = +rep / Math.pow(10, L + K), ratio = 1 / Math.pow(10, K);
    const v = leadVal + first / (1 - ratio), f = toFrac(v, 1e7);
    return {given:[`0.${lead}<span style="text-decoration:overline">${rep}</span> = 0.${lead}${rep}${rep}${rep}…`], find:'Rational form p/q',
      steps:[`Split the decimal: ${L ? `the non-repeating part ${fr(leadVal)} stays outside; ` : ''}the repeating part is ${fmt(first, L + K)} + ${fmt(first * ratio, L + 2 * K)} + …`, `The repeating part is an infinite G.P. with a = ${F(rep, Math.pow(10, L + K))}, r = ${F(1, Math.pow(10, K))}`, `Its sum = ${F('a', '1 − r')} = ${F(F(rep, Math.pow(10, L + K)), fr(1 - ratio))} = ${fr(first / (1 - ratio))}`, `${L ? `Total = ${fr(leadVal)} + ${fr(first / (1 - ratio))} = ` : 'Value = '}<b>${f.n}/${f.d}</b>`, `Answer: <b>${f.n}/${f.d}</b>`],
      ans:v, ansText:`${f.n}/${f.d}`, ph:'p/q'};
  },
  growth({P, R, n, dep, item, unit = '₹'}){
    const r = dep ? 1 - R / 100 : 1 + R / 100, v = P * Math.pow(r, n);
    return {given:[`Starting value = ${unit === '₹' ? rs(P, 0) : fmt(P)}`, `${dep ? 'Depreciation' : 'Growth'} = ${R}% per year`, `n = ${n} years`], find:`Value after ${n} years`,
      steps:[`Each year the value is multiplied by ${dep ? `(1 − ${R}/100)` : `(1 + ${R}/100)`} = ${fr(r)}: a G.P. with r = ${fr(r)}.`, `"After ${n} years" means ${n} multiplications: value = ${unit === '₹' ? fmt(P) : fmt(P)} × ${pw(fr(r), n)}`, `${pw(fr(r), n)} = ${fmt(Math.pow(r, n), 6)}`, `Answer: <b>${unit === '₹' ? rs(v) : fmt(v, 2)}</b>`],
      ans:v, unit:unit === '₹' ? '₹' : '', ansText:unit === '₹' ? rs(v) : fmt(v, 2)};
  },
  bounce({h, f, ask}){
    const tot = h * (1 + f) / (1 - f), hit3 = h + 2 * h * f + 2 * h * f * f;
    return {given:[`Dropped from ${fr(h)}`, `Rebounds ${fr(f)} of its height each time`], find: ask === 'hit3' ? 'Distance travelled when it hits the ground the 3rd time' : 'Total distance before it comes to rest',
      steps: ask === 'hit3' ? [`Hit 1: falls ${fr(h)}.`, `Then it goes up and comes down ${fr(h * f)} (twice), and ${fr(h * f * f)} (twice).`, `Distance = ${fr(h)} + 2(${fr(h * f)}) + 2(${fr(h * f * f)}) = <b>${fr(hit3)}</b>`, `Answer: <b>${fr(hit3)}</b>`] :
       [`Every rebound height is travelled twice (up and down); the first drop only once.`, `Rebound heights ${fr(h * f)}, ${fr(h * f * f)}, … form an infinite G.P. with r = ${fr(f)}`, `Sum of rebound heights = ${F(fr(h * f), `1 − ${fr(f)}`)} = ${fr(h * f / (1 - f))}`, `Total = ${fr(h)} + 2 × ${fr(h * f / (1 - f))} = <b>${fr(tot)}</b> (shortcut: h × ${F('1 + r', '1 − r')})`, `Answer: <b>${fr(tot)}</b>`],
      ans: ask === 'hit3' ? hit3 : tot, ansText: fr(ask === 'hit3' ? hit3 : tot)};
  },
  repDigit({dg, n}){
    const terms = Array.from({length:n}, (_, k) => dg * (Math.pow(10, k + 1) - 1) / 9), v = terms.reduce((s, x) => s + x, 0);
    const formula = (dg * 10 / 81) * (Math.pow(10, n) - 1) - dg * n / 9;
    return {given:[`${terms.slice(0, 3).map(x => fmt(x, 0)).join(' + ')} + … (${n} terms)`], find:`S<sub>${n}</sub>`,
      steps:[`Not a G.P. (no constant ratio). Take ${dg} out and make 9s: S = ${F(dg, 9)}[9 + 99 + 999 + …]`, `Write each as a power of 10 minus 1: 9 = 10 − 1, 99 = 10² − 1, … ⇒ S = ${F(dg, 9)}[(10 + 10² + … + 10<sup>n</sup>) − n]`, `The bracket's G.P. sum: 10 + … + 10<sup>n</sup> = ${F('10(10<sup>n</sup> − 1)', '9')} ⇒ S<sub>n</sub> = ${F(`${10 * dg}`, '81')}(10<sup>n</sup> − 1) − ${F(`${dg}n`, '9')}`, `Put n = ${n}: ${F(10 * dg, 81)}(${fmt(Math.pow(10, n) - 1, 0)}) − ${F(dg * n, 9)} = ${fmt(formula, 2)}`, `Answer: S<sub>${n}</sub> = <b>${fmt(v, 0)}</b> (check by adding: ${terms.map(x => fmt(x, 0)).join(' + ')})`],
      ans:v, ansText:fmt(v, 0)};
  },
  custom(o){ return o; },
};

/* ---------- examples (book + practice) ---------- */
const EX6 = [
 {id:'q1', topic:'ap', src:'Book', q:'A TV maker produces 1200 TVs in year 1, and production rises by 200 every year. Find production in year 5.', tpl:T6.apTerm, p:{a:1200, d:200, n:5, ctx:'1200, 1400, 1600, … : a fixed 200 is added every year ⇒ A.P. with a = 1200, d = 200.'}},
 {id:'q2', topic:'ap', src:'Case study 32 (ii)', q:'Terrace 1 is 20 m long, and each higher terrace is 1.5 m shorter. How long is the 12th (topmost) terrace?', tpl:T6.apTerm, p:{a:20, d:-1.5, n:12}},
 {id:'q3', topic:'ap', src:'Case study 32 (iii)', q:'For the same 12 terraces (20 m, 18.5 m, …), find the total length of all edges. (At ₹500/m, the cost is 500 × this.)', tpl:T6.apSum, p:{a:20, d:-1.5, n:12, unit:' m'}},
 {id:'q4', topic:'ap', src:'Book Ex 1', q:'Insert 6 numbers between 3 and 24 so that the sequence is an A.P. Enter the common difference.', tpl:T6.apInsert, p:{a:3, b:24, k:6}},
 {id:'q5', topic:'ap', src:'Book MCQ', q:'If 7 A.M.s are inserted between 2 and 34, find the 4th A.M.', tpl:T6.apInsert, p:{a:2, b:34, k:7, ask:4}},
 {id:'q6', topic:'ap', src:'CYP 6.1 Q3', q:'Three numbers in A.P. have sum 27 and the sum of their squares is 293. Find them.', tpl:T6.apThree, p:{S:27, Q:293}},
 {id:'q7', topic:'ap', src:'CYP 6.1 Q1', q:'n A.M.s are inserted between 1 and 31 so that (7th mean) : ((n − 1)th mean) = 5 : 9. Find n.', tpl:T6.custom, p:{given:['A.M.s between 1 and 31', 'A₇ : A₍ₙ₋₁₎ = 5 : 9'], find:'n', ans:14, ansText:'14', ph:'n', steps:[`n means ⇒ n + 2 terms ⇒ d = ${F('31 − 1', 'n + 1')} = ${F(30, 'n + 1')}`, 'A₇ = 1 + 7d and A₍ₙ₋₁₎ = 1 + (n − 1)d', '9(1 + 7d) = 5(1 + (n − 1)d) ⇒ 4 + 63d = 5(n − 1)d', 'Put d = 30/(n + 1) and multiply by (n + 1): 4(n + 1) + 1890 = 150(n − 1)', '4n + 1894 = 150n − 150 ⇒ 146n = 2044 ⇒ n = 14, so d = 30/15 = 2', 'Answer: <b>n = 14</b>; the A.P. is 1, 3, 5, …, 29, 31']}},
 {id:'q8', topic:'ap', src:'Book Q16', q:'The sums of n terms of two A.P.s are in the ratio (5n + 4) : (9n + 6). Find the ratio of their 18th terms (enter as a/b).', tpl:T6.custom, p:{given:['Sₙ : S′ₙ = (5n + 4) : (9n + 6)'], find:'a₁₈ : a′₁₈', ans:179 / 321, ansText:'179/321', ph:'a/b', steps:[`S<sub>n</sub>/S′<sub>n</sub> = ${F('(n/2)[2a + (n − 1)d]', '(n/2)[2a′ + (n − 1)d′]')} = ${F('a + ((n − 1)/2)d', 'a′ + ((n − 1)/2)d′')}`, 'The 18th term is a + 17d, so we need (n − 1)/2 = 17 ⇒ n = 35', 'Trick: for the mth terms, put n = 2m − 1 in the ratio of sums.', 'Ratio = (5 × 35 + 4) : (9 × 35 + 6) = 179 : 321', 'Answer: <b>179 : 321</b>']}},
 {id:'q9', topic:'gp', src:'Book Ex 3', q:'Find the 10th term of 2, 4, 8, 16, …', tpl:T6.gpTerm, p:{a:2, r:2, n:10}},
 {id:'q10', topic:'gp', src:'CYP 6.2 Q1(i)', q:'Find the 5th term of 4, 12, 36, …', tpl:T6.gpTerm, p:{a:4, r:3, n:5}},
 {id:'q11', topic:'gp', src:'CYP 6.2 Q1(ii)', q:'Find the 4th term of 3, −1, 1/3, …', tpl:T6.gpTerm, p:{a:3, r:-1 / 3, n:4}},
 {id:'q12', topic:'gp', src:'CYP 6.2 Q2(i)', q:'Which term of 5, 10, 20, … is 5120?', tpl:T6.gpPos, p:{a:5, r:2, t:5120}},
 {id:'q13', topic:'gp', src:'CYP 6.2 Q2(iii)', q:'Which term of 2, 1, 1/2, 1/4, … is 1/128?', tpl:T6.gpPos, p:{a:2, r:0.5, t:1 / 128}},
 {id:'q14', topic:'gp', src:'Book MCQ Q4', q:'Which term of the G.P. 2, 8, 32, … is 131072?', tpl:T6.gpPos, p:{a:2, r:4, t:131072}},
 {id:'q15', topic:'gp', src:'Book Q14', q:'Which number must be added to 3, 7, 15 to make them a G.P.?', tpl:T6.custom, p:{given:['3 + x, 7 + x, 15 + x in G.P.'], find:'x', ans:1, ansText:'1', steps:['Middle-term test for a G.P.: b² = ac', '(7 + x)² = (3 + x)(15 + x)', '49 + 14x + x² = 45 + 18x + x² ⇒ 4 = 4x', 'x = 1 (check: 4, 8, 16, ratio 2 ✓)', 'Answer: <b>1</b>']}},
 {id:'q16', topic:'gp', src:'Book Ex 4', q:'The 3rd term of a G.P. is 12. Find the product of its first five terms.', tpl:T6.custom, p:{given:['t₃ = ar² = 12'], find:'t₁t₂t₃t₄t₅', ans:248832, ansText:'248832', steps:['t₁t₂t₃t₄t₅ = a · ar · ar² · ar³ · ar⁴ = a⁵r¹⁰', '= (ar²)⁵: the middle term to the power 5', '= 12⁵', 'Answer: <b>2,48,832</b>']}},
 {id:'q17', topic:'gp', src:'Book Ex 8', q:'The sum of three consecutive terms of a G.P. is 26 and their product is 216. Find the common ratio.', tpl:T6.threeGP, p:{S:26, P:216}},
 {id:'q18', topic:'gp', src:'Book Q19', q:'The sum of the first three terms of a G.P. is 39/10 and their product is 1. Find the common ratio.', tpl:T6.threeGP, p:{S:3.9, P:1}},
 {id:'q19', topic:'gp', src:'Book Ex 6(i)', q:'Find the sum of the first 10 terms of 3, 6, 12, …', tpl:T6.gpSum, p:{a:3, r:2, n:10}},
 {id:'q20', topic:'gp', src:'Book Ex 6(ii)', q:'Find the sum of the first 8 terms of 1, −3, 9, −27, …', tpl:T6.gpSum, p:{a:1, r:-3, n:8}},
 {id:'q21', topic:'gp', src:'Book Ex 7', q:'How many terms of 32, 16, 8, … give the sum 63¾?', tpl:T6.gpSumN, p:{a:32, r:0.5, S:63.75}},
 {id:'q22', topic:'gp', src:'Book MCQ Q6', q:'Find 1 + 1/3 + 1/9 + 1/27 + … up to 6 terms.', tpl:T6.gpSum, p:{a:1, r:1 / 3, n:6}},
 {id:'q23', topic:'gp', src:'Book Q17', q:'The sum of the first two terms of a G.P. is 36, and the product of the 1st and 3rd terms is 9 times the 2nd term. Find S₈.', tpl:T6.custom, p:{given:['a + ar = 36', 'a · ar² = 9 · ar'], find:'S₈', ans:3280 / 81, ansText:'3280/81', ph:'a/b', steps:['a · ar² = 9ar ⇒ ar = 9 (divide by ar)', 'a + ar = 36 ⇒ a = 27, so r = 9/27 = 1/3', `S₈ = ${F('27(1 − (1/3)⁸)', '1 − 1/3')} = ${F(81, 2)} × ${F(6560, 6561)}`, 'Answer: S₈ = <b>3280/81</b> (≈ 40.49)']}},
 {id:'q24', topic:'gp', src:'Book Ex 9', q:'Find the sum of 4 + 44 + 444 + … to 5 terms (and see the general formula).', tpl:T6.repDigit, p:{dg:4, n:5}},
 {id:'q25', topic:'gp', src:'Book Q18', q:'Find the sum of 7 + 77 + 777 + … to 4 terms (and see the general formula).', tpl:T6.repDigit, p:{dg:7, n:4}},
 {id:'q26', topic:'mean', src:'Book MCQ Q15', q:'Find the G.M. between 3 and 12.', tpl:T6.gm, p:{a:3, b:12}},
 {id:'q27', topic:'mean', src:'Book Ex 14', q:'Insert 3 numbers between 1 and 256 so that the sequence is a G.P.', tpl:T6.gpInsert, p:{a:1, b:256, k:3}},
 {id:'q28', topic:'mean', src:'CYP 6.2 Q5', q:'Insert 6 G.M.s between 27 and 1/81.', tpl:T6.gpInsert, p:{a:27, b:1 / 81, k:6}},
 {id:'q29', topic:'mean', src:'Book Ex 15', q:'The A.M. and G.M. of two numbers are 13 and 12. Find the numbers.', tpl:T6.amgm, p:{A:13, G:12}},
 {id:'q30', topic:'mean', src:'Case study 35', q:'The A.M. of a and b is 25 and their G.M. is 20. Find a and b.', tpl:T6.amgm, p:{A:25, G:20}},
 {id:'q31', topic:'mean', src:'CYP 6.1 Q2', q:'The A.M. of two numbers is 34 and their difference is 8. Find the larger number.', tpl:T6.custom, p:{given:['(x + y)/2 = 34', 'x − y = 8'], find:'x and y', ans:38, ansText:'38', steps:['x + y = 68', 'x − y = 8', 'Add: 2x = 76 ⇒ x = 38; y = 30', 'Answer: <b>38 and 30</b>']}},
 {id:'q32', topic:'inf', src:'Book Ex 17(i)', q:'Find the sum to infinity of 10, −8, 6.4, …', tpl:T6.sinf, p:{a:10, r:-0.8}},
 {id:'q33', topic:'inf', src:'Book', q:'Find 1 + 1/3 + 1/3² + … to infinity.', tpl:T6.sinf, p:{a:1, r:1 / 3}},
 {id:'q34', topic:'inf', src:'Book Ex 18', q:'Express 0.3444… (0.3 with 4 repeating) as a rational number.', tpl:T6.recur, p:{lead:'3', rep:'4'}},
 {id:'q35', topic:'inf', src:'CYP 6.2 Q6', q:'Express 0.47373… (0.4 with 73 repeating) as a rational number.', tpl:T6.recur, p:{lead:'4', rep:'73'}},
 {id:'q36', topic:'inf', src:'Book Q9 MCQ', q:'The sum of an infinite G.P. is 3, and the sum of the squares of its terms is also 3. Find r.', tpl:T6.custom, p:{given:['a/(1 − r) = 3', 'a²/(1 − r²) = 3'], find:'a and r (enter r)', ans:0.5, ansText:'1/2', ph:'r', steps:['The squares a², a²r², a²r⁴, … form a G.P. with ratio r², so their sum is a²/(1 − r²)', 'Square the first equation: a²/(1 − r)² = 9', `Divide by the second: ${F('a²/(1 − r)²', 'a²/(1 − r²)')} = ${F('1 + r', '1 − r')} = ${F(9, 3)} = 3`, '1 + r = 3 − 3r ⇒ r = 1/2, and a = 3(1 − 1/2) = 3/2', 'Answer: <b>a = 3/2, r = 1/2</b>']}},
 {id:'q37', topic:'app', src:'Book Ex 10', q:'Each generation of insects is 2.5 times the previous one. Generation 1 has 10,000. How many are in generation 5?', tpl:T6.gpTerm, p:{a:10000, r:2.5, n:5, ctx:'Each generation = previous × 2.5 ⇒ G.P. with a = 10000, r = 2.5; "generation 5" is the 5th term.'}},
 {id:'q38', topic:'app', src:'Book Ex 12', q:'A machine costs ₹56,200 and depreciates by 20% p.a. Find its value at the end of 3 years.', tpl:T6.growth, p:{P:56200, R:20, n:3, dep:true}},
 {id:'q39', topic:'app', src:'Case study 36 (iii)', q:'A crane costing ₹50,00,000 depreciates 20% p.a. on diminishing value. Find its value at the end of the 4th year.', tpl:T6.growth, p:{P:5000000, R:20, n:4, dep:true}},
 {id:'q40', topic:'app', src:'Book Ex 13', q:'A man saves ₹500 in month 1 and doubles his saving each month for 6 months. From month 7 he saves ₹500 less than the previous month. Find his total saving for the year.', tpl:T6.custom, p:{given:['Months 1–6: G.P., a = 500, r = 2', 'Months 7–12: A.P., d = −500'], find:'Total savings', ans:117000, unit:'₹', ansText:'₹1,17,000', steps:['Months 1–6: S₆ = 500(2⁶ − 1)/(2 − 1) = 500 × 63 = ₹31,500', 'Month 6 saving = 500 × 2⁵ = ₹16,000, so month 7 = ₹15,500', 'Months 7–12: A.P. with a = 15,500, d = −500, n = 6: S = 3[31,000 − 2,500] = ₹85,500', 'Total = 31,500 + 85,500', 'Answer: <b>₹1,17,000</b>']}},
 {id:'q41', topic:'app', src:'Case study 33', q:'An app gets 10 downloads on day 1, and new downloads triple every day. How many downloads in total by day 6?', tpl:T6.gpSum, p:{a:10, r:3, n:6}},
 {id:'q42', topic:'app', src:'Book Ex 22', q:'A ball is dropped from 90 ft and rebounds 1/3 of its height each time. Find the total distance before it comes to rest.', tpl:T6.bounce, p:{h:90, f:1 / 3}},
 {id:'q43', topic:'app', src:'Book Ex 22', q:'Same ball (90 ft, rebound 1/3): distance travelled when it hits the ground the 3rd time?', tpl:T6.bounce, p:{h:90, f:1 / 3, ask:'hit3'}},
 {id:'q44', topic:'app', src:'Case study 34', q:'A superball dropped from 80 m rebounds 3/4 of its height. Total distance before it rests?', tpl:T6.bounce, p:{h:80, f:0.75}},
 {id:'q45', topic:'app', src:'Book Ex 20', q:'A pendulum swings 25 cm, and each swing is 90% of the previous. Total distance before it rests?', tpl:T6.sinf, p:{a:25, r:0.9}},
 {id:'q46', topic:'app', src:'Book Ex 21', q:'Squares are formed by joining mid-points repeatedly, starting with side 8 cm. Find the sum of the areas of all the squares.', tpl:T6.custom, p:{given:['First square side 8 cm', 'Each new side = old side/√2'], find:'Sum of all areas', ans:128, ansText:'128 cm²', steps:['Areas: 64, 32, 16, … (each new square has half the area)', 'G.P. with a = 64, r = 1/2, |r| < 1', 'S∞ = 64/(1 − 1/2) = 128', 'Answer: <b>128 cm²</b>']}},
 {id:'q47', topic:'app', src:'Book Q30', q:'An extra ₹30,000 enters the economy and 70% of each round is spent again. Find the total extra spending generated (multiplier effect, from the first ₹21,000 re-spent).', tpl:T6.sinf, p:{a:21000, r:0.7}},
 {id:'p1', topic:'proof', src:'Derivation', q:'Derive the formula for the sum of n terms of a G.P.', tpl:T6.custom, p:{proof:true, given:['a, ar, ar², …, arⁿ⁻¹; r ≠ 1'], find:'Sₙ', ans:0, steps:['Sₙ = a + ar + ar² + … + arⁿ⁻¹ …(1)', 'Multiply by r: rSₙ = ar + ar² + … + arⁿ⁻¹ + arⁿ …(2)', '(1) − (2): all middle terms cancel, so Sₙ − rSₙ = a − arⁿ', '(1 − r)Sₙ = a(1 − rⁿ) ⇒ Sₙ = a(1 − rⁿ)/(1 − r), r ≠ 1', 'Multiplying the top and bottom by −1 gives Sₙ = a(rⁿ − 1)/(r − 1) (neater when r > 1). If r = 1, Sₙ = na. ∎']}},
 {id:'p2', topic:'proof', src:'Book Ex 16', q:'For positive a, b, prove that a/b + b/a ≥ 2.', tpl:T6.custom, p:{proof:true, given:['a, b > 0'], find:'a/b + b/a ≥ 2', ans:0, steps:['Let x = a/b and y = b/a. Both are positive and xy = 1.', 'A.M. ≥ G.M.: (x + y)/2 ≥ √(xy)', '(a/b + b/a)/2 ≥ √1 = 1', 'Multiply by 2: a/b + b/a ≥ 2 ∎ (equality when a = b)']}},
 {id:'p3', topic:'proof', src:'Theorem 6.4', q:'Prove that the A.M. of two positive numbers is never less than their G.M.', tpl:T6.custom, p:{proof:true, given:['a, b > 0; A = (a + b)/2, G = √ab'], find:'A ≥ G', ans:0, steps:['A − G = (a + b)/2 − √ab', '= (a + b − 2√ab)/2', '= (√a − √b)²/2', 'A square is never negative, so A − G ≥ 0 ⇒ A ≥ G ∎', 'Equality holds only when √a = √b, i.e. a = b.']}},
 {id:'p4', topic:'proof', src:'Book Q24', q:'The first term of a G.P. is a and its nth term is b. If P is the product of the n terms, prove that P² = (ab)ⁿ.', tpl:T6.custom, p:{proof:true, given:['t₁ = a, tₙ = arⁿ⁻¹ = b'], find:'P² = (ab)ⁿ', ans:0, steps:['P = a · ar · ar² · … · arⁿ⁻¹ = aⁿ r^(0 + 1 + … + (n − 1))', '0 + 1 + … + (n − 1) = n(n − 1)/2 (an A.P. sum!) ⇒ P = aⁿ r^(n(n−1)/2)', 'P² = a²ⁿ r^(n(n−1)) = [a · a rⁿ⁻¹]ⁿ', '= (a · b)ⁿ ∎']}},
];
const TOPICS6 = {ap:'A.P. & A.M.', gp:'G.P. terms & sums', mean:'G.M. & A.M.–G.M.', inf:'Infinite G.P.', app:'Real-life applications', proof:'Proofs'};

/* ---------- random generators ---------- */
const GEN6 = {
  ap(){ const a = rnd(-10, 30), d = pick([-4, -3, -2, 2, 3, 4, 5, 7, 1.5]), n = rnd(8, 30);
    return pick([{q:`Find the ${ord(n)} term of the A.P. ${listSeq([a, a + d, a + 2 * d])}, …`, tpl:T6.apTerm, p:{a, d, n}},
                 {q:`Find the sum of the first ${n} terms of ${listSeq([a, a + d, a + 2 * d])}, …`, tpl:T6.apSum, p:{a, d, n}},
                 (() => { const k = rnd(3, 8), dd = rnd(2, 6), b = a + (k + 1) * dd; return {q:`Insert ${k} arithmetic means between ${fr(a)} and ${fr(b)}. Enter the common difference.`, tpl:T6.apInsert, p:{a, b, k}}; })()]); },
  gp(){ const a = pick([1, 2, 3, 4, 5, 6, 64, 81]), r = pick([2, 3, -2, 0.5, 1 / 3, -1 / 2, 4]), n = rnd(5, 9);
    return pick([{q:`Find the ${ord(n)} term of the G.P. ${listSeq([a, a * r, a * r * r])}, …`, tpl:T6.gpTerm, p:{a, r, n}},
                 {q:`Find the sum of the first ${n} terms of ${listSeq([a, a * r, a * r * r])}, …`, tpl:T6.gpSum, p:{a, r, n}},
                 {q:`Which term of the G.P. ${listSeq([a, a * r, a * r * r])}, … is ${fr(gpT(a, r, n))}?`, tpl:T6.gpPos, p:{a, r, t:gpT(a, r, n)}}]); },
  mean(){ const g = pick([[4, 9], [2, 32], [3, 27], [5, 20], [8, 18], [1, 16]]), [x, y] = pick([[18, 8], [16, 4], [9, 1], [25, 9], [32, 2], [40, 10]]);
    return pick([{q:`Find the G.M. of ${g[0]} and ${g[1]}.`, tpl:T6.gm, p:{a:g[0], b:g[1]}},
                 {q:`The A.M. of two numbers is ${(x + y) / 2} and their G.M. is ${Math.sqrt(x * y)}. Find the numbers.`, tpl:T6.amgm, p:{A:(x + y) / 2, G:Math.sqrt(x * y)}},
                 (() => { const a = pick([1, 2, 3]), r = pick([2, 3]), k = pick([2, 3]); return {q:`Insert ${k} geometric means between ${a} and ${a * Math.pow(r, k + 1)}.`, tpl:T6.gpInsert, p:{a, b:a * Math.pow(r, k + 1), k}}; })()]); },
  inf(){ const a = pick([4, 6, 9, 10, 12, 18, 27]), r = pick([0.5, 1 / 3, -0.5, -1 / 3, 0.25, 0.2, 2 / 3]);
    return pick([{q:`Find the sum to infinity of ${listSeq([a, a * r, a * r * r])}, …`, tpl:T6.sinf, p:{a, r}},
                 (() => { const lead = pick(['', '1', '2', '5']), rep = pick(['3', '6', '7', '12', '45', '27']); return {q:`Express 0.${lead}${rep}${rep}${rep}… (0.${lead} with ${rep} repeating) as a fraction.`, tpl:T6.recur, p:{lead, rep}}; })()]); },
  app(){ return pick([
    (() => { const P = pick([200000, 450000, 800000, 56000]), R = pick([10, 15, 20]), n = rnd(2, 5); return {q:`A vehicle worth ${rs(P, 0)} depreciates ${R}% every year on its reduced value. Find its value after ${n} years.`, tpl:T6.growth, p:{P, R, n, dep:true}}; })(),
    (() => { const P = pick([10000, 25000, 50000]), R = pick([5, 8, 10, 12]), n = rnd(2, 6); return {q:`The population of a town is ${fmt(P, 0)} and grows ${R}% every year. Find the population after ${n} years.`, tpl:T6.growth, p:{P, R, n, unit:''}}; })(),
    (() => { const h = pick([60, 100, 120, 160, 240]), f = pick([0.5, 0.25, 0.6, 0.75, 0.8]); return {q:`A ball is dropped from ${h} m and rebounds ${fr(f)} of its height each time. Find the total distance before it rests.`, tpl:T6.bounce, p:{h, f}}; })()]); },
};
function genEx6(topic){ const g = GEN6[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS6[topic], src:'Random practice'}, g)); }

/* ---------- quiz bank ---------- */
const AR = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'The A.M. of two numbers is 17 and one of them is 12. The other is:', opts:['22', '5', '29', '24'], a:0, why:'a + b = 34 ⇒ b = 34 − 12 = 22.'},
 {q:'If 7 A.M.s are inserted between 2 and 34, the 4th A.M. is:', opts:['18', '14', '16', '20'], a:0, why:'d = 32/8 = 4; A₄ = 2 + 16 = 18. It is also the middle mean, (2 + 34)/2.'},
 {q:'The 5th term of 3, 6, 12, … is:', opts:['48', '24', '96', '15'], a:0, why:'3 × 2⁴ = 48.'},
 {q:'Which term of 2, 8, 32, … is 131072?', opts:['9th', '8th', '10th', '7th'], a:0, why:'2 × 4ⁿ⁻¹ = 131072 ⇒ 4ⁿ⁻¹ = 65536 = 4⁸ ⇒ n = 9.'},
 {q:'If the 3rd term of a G.P. is 6, the product of its first five terms is:', opts:['6⁵', '6³', '5⁶', '30'], a:0, why:'Product = a⁵r¹⁰ = (ar²)⁵ = 6⁵.'},
 {q:'1 + 1/3 + 1/9 + … to 6 terms equals:', opts:['364/243', '3/2', '121/81', '1093/729'], a:0, why:'(1 − 1/729)/(2/3) = 364/243.'},
 {q:'How many terms of 3, 3², 3³, … make the sum 120?', opts:['4', '3', '5', '6'], a:0, why:'3(3ⁿ − 1)/2 = 120 ⇒ 3ⁿ = 81 ⇒ n = 4.'},
 {q:'Three G.M.s between 1 and 256 are:', opts:['4, 16, 64', '2, 8, 32', '8, 32, 128', '16, 64, 128'], a:0, why:'r⁴ = 256 ⇒ r = 4 (or −4): 4, 16, 64.'},
 {q:'An infinite G.P. has sum 3 and the sum of the squares of its terms is 3. Then (a, r) is:', opts:['(3/2, 1/2)', '(1, 2/3)', '(2, 1/3)', '(3/4, 3/4)'], a:0, why:'Squaring and dividing gives (1 + r)/(1 − r) = 3 ⇒ r = 1/2, a = 3/2.'},
 {q:'For two unequal positive numbers, A.M. and G.M. satisfy:', opts:['A > G', 'A < G', 'A = G', 'no fixed relation'], a:0, why:'A − G = (√a − √b)²/2 > 0 when a ≠ b.'},
 {q:'₹9,000 appreciating at 10% p.a. for 3 years becomes:', opts:['₹11,979', '₹11,700', '₹12,000', '₹10,890'], a:0, why:'9000 × 1.1³ = 9000 × 1.331 = ₹11,979.'},
 {q:'If a, b, c are in both A.P. and G.P., then:', opts:['a = b = c', 'a = c only', 'b = 0', 'a + c = 0'], a:0, why:'2b = a + c and b² = ac together force a = b = c (non-zero): a constant sequence.'},
 {q:'Which number added to 3, 7, 15 makes a G.P.?', opts:['1', '2', '3', '4'], a:0, why:'(7 + x)² = (3 + x)(15 + x) ⇒ x = 1 ⇒ 4, 8, 16.'},
 {q:'The G.M. between 3 and 12 is:', opts:['6', '7.5', '9', '4'], a:0, why:'√36 = 6.'},
 {q:'S∞ of 10, −8, 6.4, … is:', opts:['50/9', '50', '10/9', 'does not exist'], a:0, why:'r = −4/5, |r| < 1: 10/(1 + 4/5) = 50/9.'},
 {q:'0.777… as a fraction is:', opts:['7/9', '7/10', '77/100', '7/99'], a:0, why:'0.7/(1 − 0.1) = 7/9.'},
 {q:'Inserting n A.M.s between a and b gives d =', opts:['(b − a)/(n + 1)', '(b − a)/n', '(b − a)/(n − 1)', '(a + b)/2'], a:0, why:'There are n + 2 terms, so b = a + (n + 1)d.'},
 {q:'Three numbers in G.P. whose product is given are best taken as:', opts:['a/r, a, ar', 'a, ar, ar²', 'a − d, a, a + d', 'a/r³, a/r, ar'], a:0, why:'Then the product is a³: the r\'s cancel.'},
 {q:'The sum of the first n odd numbers is:', opts:['n²', 'n(n + 1)', '2n − 1', 'n(n + 1)/2'], a:0, why:'1 + 3 + … + (2n − 1) = n/2 [1 + 2n − 1] = n².'},
 {q:'A machine depreciating 20% p.a. on diminishing value is modelled by a G.P. with r =', opts:['0.8', '1.2', '0.2', '−0.2'], a:0, why:'Each year it keeps 80% of its value: r = 1 − 0.2.'},
 {q:'A ball dropped from 80 m rebounds 3/4 of its height. Total distance =', opts:['560 m', '320 m', '480 m', '640 m'], a:0, why:'80(1 + 3/4)/(1 − 3/4) = 80 × 7 = 560 m.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If x, y, z are in G.P., then 2 log y = log x + log z. <b>R:</b> If a, b, c are in G.P., then 2b = a + c.', opts:AR, a:2, why:'A is true (y² = xz). R is false: 2b = a + c is the A.P. condition.'},
 {type:'Assertion–Reason', q:'<b>A:</b> 1 + 3/2 + 9/4 + 27/8 + … = −2. <b>R:</b> The sum to infinity of a G.P. exists only if |r| < 1.', opts:AR, a:3, why:'r = 3/2 > 1, so there is no sum; A is false. R is true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> For the A.P. with a = 5, d = 2, S₁₀ = 140. <b>R:</b> The sum of the first n odd numbers is n².', opts:AR, a:1, why:'S₁₀ = 5[10 + 18] = 140, true. R is also true but has nothing to do with A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If a, b, c are in G.P., then a², b², c² are in G.P. <b>R:</b> Equal powers of the terms of a G.P. are in G.P.', opts:AR, a:0, why:'Both true; R is exactly the reason.'},
 {type:'Assertion–Reason', q:'<b>A:</b> 5 + 55 + 555 + … cannot be summed directly with the G.P. formula. <b>R:</b> 5, 55, 555 have no constant ratio.', opts:AR, a:0, why:'Both true; R explains A. Convert using 9, 99, 999 first.'},
 {type:'Case-based', q:'An app gets 10 downloads on day 1 and the daily number triples. Downloads on day 5:', opts:['810', '270', '2430', '150'], a:0, why:'10 × 3⁴ = 810.'},
 {type:'Case-based', q:'A crane worth ₹50 lakh depreciates 20% p.a. Its value after 4 years is:', opts:['₹20,48,000', '₹10,00,000', '₹25,60,000', '₹16,38,400'], a:0, why:'50,00,000 × 0.8⁴ = 50,00,000 × 0.4096 = ₹20,48,000.'},
 {q:'"Population after 5 years" with growth 10% p.a. from P is:', opts:['P(1.1)⁵', 'P(1.1)⁴', 'P(1.5)', '5P × 1.1'], a:0, why:'"After n years" = n multiplications by 1.1.'},
 {q:'If the terms of an A.P. are a − d, a, a + d and their sum is 27, then a =', opts:['9', '27', '3', 'cannot be found'], a:0, why:'3a = 27 ⇒ a = 9: that is why we choose symmetric terms.'},
];

/* ---------- "AP, GP or neither?" trainer ---------- */
const SQ = [
 ['3, 7, 11, 15, …', 0, 'Difference is always 4.'], ['2, 6, 18, 54, …', 1, 'Ratio is always 3.'], ['1, 4, 9, 16, …', 2, 'Differences 3, 5, 7 change; ratios 4, 2.25 change: these are squares.'],
 ['5, 5, 5, 5, …', 3, 'Constant sequence: d = 0 AND r = 1, so it is both.'], ['64, 32, 16, 8, …', 1, 'Ratio 1/2.'], ['10, 7, 4, 1, …', 0, 'd = −3 (a decreasing A.P.).'],
 ['1, 1, 2, 3, 5, 8, …', 2, 'Fibonacci: each term is the sum of the previous two.'], ['3, −6, 12, −24, …', 1, 'Ratio −2: the signs alternate.'], ['√2, 2, 2√2, 4, …', 1, 'Ratio √2.'],
 ['1/2, 1/4, 1/6, 1/8, …', 2, 'Reciprocals 2, 4, 6, 8 form an A.P. (a harmonic progression), but the terms themselves have neither a constant d nor r.'], ['log 2, log 4, log 8, …', 0, 'log 2, 2 log 2, 3 log 2: d = log 2. Logs of a G.P. form an A.P.!'],
 ['4, 44, 444, …', 2, 'Neither: convert using 9, 99, 999 to sum it.'], ['0.3, 0.03, 0.003, …', 1, 'Ratio 1/10.'], ['2, 4, 8, 14, …', 2, 'Differences 2, 4, 6: not constant.'],
 ['a, a + b, a + 2b, …', 0, 'd = b.'], ['x, x², x³, … (x ≠ 0)', 1, 'r = x.'], ['₹1000, ₹1100, ₹1210, ₹1331 (CI)', 1, 'Compound interest: r = 1.1.'], ['₹1000, ₹1100, ₹1200, ₹1300 (SI)', 0, 'Simple interest: d = 100.'],
];
const SQ_OPTS = ['A.P.', 'G.P.', 'Neither', 'Both'];

/* ================= renderers ================= */
const R6 = LAB.render, A6 = LAB.after;
R6.start = () => `
 <section class="panel"><div class="eyebrow">Chapter 6 · Unit II Algebra · 18 marks (with Sets, Relations, Logic)</div>
  <h2>Sequences &amp; Series: patterns that add and patterns that multiply</h2>
  <p class="big-idea"><b>The one big idea:</b> an <b>A.P.</b> grows by <i>adding</i> the same number d each time (a straight line). A <b>G.P.</b> grows by <i>multiplying</i> by the same number r each time (an explosion, or a fade to zero when |r| &lt; 1). Simple interest is an A.P.; compound interest, depreciation and population are G.P.s.</p>
  <div class="map">
   <button class="mapcard" data-go="detect"><span class="q">Pattern detector</span><span class="t">Type any sequence: is it an A.P., a G.P. or neither? What comes next?</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ap"><span class="q">A.P. builder</span><span class="t">Sliders for a, d, n. See Gauss's pairing trick prove the sum formula.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="gp"><span class="q">G.P. builder</span><span class="t">Watch r &gt; 1 explode, |r| &lt; 1 fade, negative r zig-zag.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="means"><span class="q">Means &amp; A.M. ≥ G.M.</span><span class="t">Insert A.M.s/G.M.s on a number line; see why A ≥ G with a semicircle.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="inf"><span class="q">Infinite G.P.</span><span class="t">Squares that halve, bouncing balls, recurring decimals.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">A.P., G.P. or neither?</span><span class="t">18 quick sequences: train your eye.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX6.length} book questions and proofs + unlimited random practice.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="quiz"><span class="q">Quiz</span><span class="t">10 random MCQ / Assertion–Reason / case questions.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise for full marks</h3>
  <ol class="steps"><li><b>Try first</b> on paper. <b>Check</b> your answer: fractions like 364/243 are accepted.</li><li><b>Stuck?</b> Reveal one step at a time. Each step is a hint.</li><li>For proofs, write the whole proof yourself, then reveal line by line and compare.</li><li>Make up new questions with the <b>random practice</b> buttons until you never need a hint.</li></ol>
  <p class="tip"><b>What the board expects:</b> tell sequence, series and progression apart; identify A.P. vs G.P.; nth term and sum of A.P./G.P.; insert A.M.s and G.M.s; A.M. ≥ G.M.; infinite G.P.; real-life uses (CI, depreciation, population, EMI, multiplier effect).</p></section>`;

R6.detect = () => `
 <section class="panel"><h2>Pattern detector</h2>
  <p class="big-idea"><b>Big idea:</b> to test for an A.P., <b>subtract</b> neighbours (d = a₂ − a₁). To test for a G.P., <b>divide</b> neighbours (r = a₂ ÷ a₁). Constant d ⇒ A.P.; constant r ⇒ G.P.</p>
  <div class="ctrl"><label style="flex-wrap:wrap;max-width:100%">Sequence <input class="inp" id="dIn" style="width:min(420px,100%);flex:1 1 220px" value="3, 6, 12, 24, 48"></label>
   <span class="actions">${['2, 5, 8, 11, 14', '3, 6, 12, 24, 48', '64, -32, 16, -8', '1, 4, 9, 16, 25', '1200, 1400, 1600, 1800', '5, 5, 5, 5', '0.3, 0.03, 0.003'].map(s => `<button class="btn small" data-ds="${s}">${s}</button>`).join('')}</span></div>
  <div id="dOut"></div></section>`;
A6.detect = () => {
  const run = () => {
    const v = $('#dIn').value.split(/[,\s]+/).filter(Boolean).map(parseAns).filter(isFinite);
    if (v.length < 3){ $('#dOut').innerHTML = '<p class="trap">Enter at least 3 numbers (fractions like 1/3 are fine).</p>'; return; }
    const d = v.slice(1).map((x, i) => x - v[i]), r = v.slice(1).map((x, i) => v[i] ? x / v[i] : NaN);
    const isAP = d.every(x => Math.abs(x - d[0]) < 1e-9), isGP = v.every(x => x !== 0) && r.every(x => Math.abs(x - r[0]) < 1e-9);
    const verdict = isAP && isGP ? 'Both (a constant sequence)' : isAP ? 'A.P.' : isGP ? 'G.P.' : 'Neither A.P. nor G.P.';
    const n = v.length, next = isAP ? [apT(v[0], d[0], n + 1), apT(v[0], d[0], n + 2)] : isGP ? [gpT(v[0], r[0], n + 1), gpT(v[0], r[0], n + 2)] : null;
    const W = Math.max(300, Math.min(1080, $('#main').clientWidth - 44)), H = 200, pts = (next ? v.concat(next) : v).map((y, i) => [i + 1, y]);
    $('#dOut').innerHTML = `${table(['Term', ...v.map((_, i) => 'a' + (i + 1))], [['Value', ...v.map(x => fr(x))], ['Difference aₖ₊₁ − aₖ', '', ...d.map(x => `<span style="color:${isAP ? 'var(--pos)' : 'var(--muted)'}">${fr(x)}</span>`)], ['Ratio aₖ₊₁ ÷ aₖ', '', ...r.map(x => `<span style="color:${isGP ? 'var(--pos)' : 'var(--muted)'}">${isFinite(x) ? fr(x) : '—'}</span>`)]], {firstTxt:true})}
     <div class="big-idea"><b>Verdict: ${verdict.replace(/\.$/, '')}.</b> ${isAP ? `a = ${fr(v[0])}, d = ${fr(d[0])} ⇒ a<sub>n</sub> = ${fr(v[0])} + (n − 1)${sgn(d[0])}.` : ''} ${isGP && !isAP ? `a = ${fr(v[0])}, r = ${fr(r[0])} ⇒ a<sub>n</sub> = ${fr(v[0])}·${sgn(r[0])}<sup>n−1</sup>.` : ''} ${next ? `Next two terms: <b>${listSeq(next)}</b>.` : 'The differences and the ratios both change, so there is no single d or r. Look for another rule (squares, Fibonacci…).'}</div>
     ${lineChart([{pts, color:isGP && !isAP ? 'var(--a1)' : 'var(--a2)', dots:true}], {xl:'term number n', xint:true, aria:'sequence plot'})}
     <p class="note">${isAP ? 'An A.P. lies on a straight line (constant step).' : isGP ? (Math.abs(r[0]) < 1 ? 'A G.P. with |r| < 1 shrinks towards 0: that is why its infinite sum exists.' : 'A G.P. with |r| > 1 curves away faster and faster.') : ''}</p>`;
  };
  $('#dIn').oninput = run; $$('[data-ds]').forEach(b => b.onclick = () => { $('#dIn').value = b.dataset.ds; run(); }); run();
};

R6.ap = () => `
 <section class="panel"><h2>A.P. builder &amp; Gauss's trick</h2>
  <p class="big-idea"><b>Big idea:</b> write the A.P. forwards and backwards and add: every pair sums to (first + last). There are n pairs, so 2S = n(a + l) ⇒ <b>S = n/2 (a + l) = n/2 [2a + (n − 1)d]</b>.</p>
  <div class="ctrl"><label>a <input type="range" id="aa" min="1" max="12" value="2"><span class="val" id="aav"></span></label><label>d <input type="range" id="ad" min="0" max="6" value="3"><span class="val" id="adv"></span></label><label>n <input type="range" id="an" min="2" max="14" value="6"><span class="val" id="anv"></span></label></div>
  <div id="apOut"></div></section>
 <section class="panel"><h3>Must-know A.P. facts</h3><div class="formula"><span class="f">a<sub>n</sub> = a + (n − 1)d</span><span class="f">S<sub>n</sub> = ${F('n', '2')}[2a + (n − 1)d] = ${F('n', '2')}(a + l)</span><span class="f">a<sub>n</sub> = S<sub>n</sub> − S<sub>n−1</sub></span><span class="f">a, b, c in A.P. ⇔ 2b = a + c</span><span class="f">3 terms: a − d, a, a + d</span></div>
  <p class="trap"><b>Trap:</b> "d" is (later term − earlier term). For 20, 18.5, 17 it is −1.5, not 1.5. A negative d makes the terms decrease.</p></section>`;
A6.ap = () => {
  const draw = () => {
    const a = +$('#aa').value, d = +$('#ad').value, n = +$('#an').value; $('#aav').textContent = a; $('#adv').textContent = d; $('#anv').textContent = n;
    const t = Array.from({length:n}, (_, k) => a + k * d), l = t[n - 1], S = apS(a, d, n);
    const W = Math.max(300, Math.min(1080, $('#main').clientWidth - 44)), cell = Math.min(64, (W - 160) / n), u = 240 / (a + l), H = (a + l) * u + 50;
    let g = '';
    t.forEach((v, k) => { const x = 30 + k * cell, back = t[n - 1 - k];
      g += `<rect x="${x}" y="${H - 30 - v * u}" width="${cell - 3}" height="${v * u}" style="fill:var(--a2);opacity:.75"><title>a${k + 1} = ${v}</title></rect>`;
      g += `<rect x="${x}" y="${H - 30 - (v + back) * u}" width="${cell - 3}" height="${back * u}" style="fill:var(--a1);opacity:.45"><title>reversed: ${back}</title></rect>`;
      g += `<text x="${x + cell / 2 - 1}" y="${H - 14}" text-anchor="middle">${v}</text>`; });
    g += `<line x1="26" x2="${30 + n * cell}" y1="${H - 30 - (a + l) * u}" y2="${H - 30 - (a + l) * u}" style="stroke:var(--ink);stroke-dasharray:4 3"/><text x="${32 + n * cell}" y="${H - 26 - (a + l) * u}">a + l = ${a + l}</text>`;
    $('#apOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%" role="img" aria-label="Gauss pairing">${g}</svg>
     <p class="note">Green = the A.P. ${listSeq(t)}. Orange = the same terms in reverse. Every column reaches the same height a + l = ${a + l}, so the two copies make a rectangle of ${n} × ${a + l} = ${n * (a + l)}, and one copy is half of it.</p>
     <div class="stats-row"><div class="stat a2"><span>Last term l = a + (n−1)d</span><b>${l}</b></div><div class="stat acc"><span>Sₙ = n/2 (a + l)</span><b>${fmt(S)}</b></div><div class="stat"><span>Check: n/2[2a + (n−1)d]</span><b>${fr(n / 2)} × ${2 * a + (n - 1) * d} = ${fmt(S)}</b></div></div>`;
  };
  ['#aa', '#ad', '#an'].forEach(s => $(s).oninput = draw); draw();
};

R6.gp = () => `
 <section class="panel"><h2>G.P. builder: explode, fade or zig-zag</h2>
  <p class="big-idea"><b>Big idea:</b> every term is the previous × r. If r &gt; 1 the terms explode; if 0 &lt; r &lt; 1 they fade towards 0; if r is negative the signs alternate. When |r| &lt; 1 the running total S<sub>n</sub> settles at a ceiling, a/(1 − r).</p>
  <div class="ctrl"><label>a <input type="number" id="ga" value="8" step="any"></label><label>r <select id="gr">${['3', '2', '1.5', '1', '0.5', '1/3', '0.9', '-0.5', '-2', '-1/3'].map(x => `<option ${x === '0.5' ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label>n <input type="range" id="gn" min="3" max="15" value="10"><span class="val" id="gnv"></span></label></div>
  <div id="gpOut"></div></section>
 <section class="panel"><h3>Selection of terms (when the product is given)</h3>
  ${table(['Terms', 'Take them as', 'Common ratio', 'Product'], [['3', 'a/r, a, ar', 'r', 'a³'], ['4', 'a/r³, a/r, ar, ar³', 'r²', 'a⁴'], ['5', 'a/r², a/r, a, ar, ar²', 'r', 'a⁵']], {txt:true})}
  <p class="tip"><b>Use the product first:</b> it gives a directly (a³ = product). Then the sum gives a quadratic in r. Compare with the A.P. choice a − d, a, a + d, which you use when the <i>sum</i> is given.</p></section>`;
A6.gp = () => {
  const draw = () => {
    const a = +$('#ga').value || 1, r = parseAns($('#gr').value), n = +$('#gn').value; $('#gnv').textContent = n;
    const t = Array.from({length:n}, (_, k) => gpT(a, r, k + 1)), S = t.map((_, k) => gpS(a, r, k + 1));
    const series = [{pts:t.map((v, k) => [k + 1, v]), color:'var(--a1)', dots:true}, {pts:S.map((v, k) => [k + 1, v]), color:'var(--accent)', dots:true}];
    const lim = Math.abs(r) < 1 ? a / (1 - r) : null;
    if (lim != null) series.push({pts:[[1, lim], [n, lim]], color:'var(--a3)', dash:'5 4'});
    $('#gpOut').innerHTML = lineChart(series, {xl:'n', xint:true, y0:Math.min(0, ...t, ...S), aria:'G.P. terms and partial sums'}) + `<p class="note"><span style="color:var(--a1)">● terms aₙ</span> · <span style="color:var(--accent)">● running total Sₙ</span>${lim != null ? ` · <span style="color:var(--a3)">- - ceiling a/(1 − r) = ${fr(lim)}</span>` : ''}</p>` +
     `<div class="stats-row"><div class="stat a1"><span>a<sub>${n}</sub> = a r<sup>${n - 1}</sup></span><b>${fr(t[n - 1])}</b></div><div class="stat acc"><span>S<sub>${n}</sub></span><b>${frBoth(S[n - 1], 3)}</b></div><div class="stat a3"><span>S<sub>∞</sub></span><b>${lim != null ? fr(lim) : 'does not exist'}</b></div></div>
     <p class="note">${r === 1 ? 'r = 1: every term equals a, so Sₙ = na (the G.P. formula would divide by 0).' : Math.abs(r) < 1 ? `|r| < 1: the terms shrink, and Sₙ creeps up to (or zig-zags around) ${fr(lim)} but never passes it.` : `|r| ≥ 1: the terms never shrink, so the infinite sum does not exist. Using a/(1 − r) here would give the nonsense value ${fr(a / (1 - r))}.`}</p>`;
  };
  $('#ga').oninput = draw; $('#gr').onchange = draw; $('#gn').oninput = draw; draw();
};

R6.means = () => `
 <section class="panel"><h2>Inserting means on a number line</h2>
  <p class="big-idea"><b>Big idea:</b> inserting n means between a and b makes <b>n + 2</b> terms. A.M.s split the gap into n + 1 <i>equal steps</i>: d = (b − a)/(n + 1). G.M.s split it into n + 1 <i>equal ratios</i>: r = (b/a)<sup>1/(n+1)</sup>.</p>
  <div class="ctrl"><label>a <input type="number" id="ma" value="2" step="any"></label><label>b <input type="number" id="mb" value="162" step="any"></label><label>n means <input type="range" id="mn" min="1" max="6" value="3"><span class="val" id="mnv"></span></label></div>
  <div id="mOut"></div></section>
 <section class="panel"><h2>Why A.M. ≥ G.M.: the semicircle picture</h2>
  <p class="lede">Put lengths a and b side by side on a diameter. The <b>radius</b> is (a + b)/2 = A.M. The perpendicular from the joining point up to the circle has length √ab = G.M. (similar triangles). A perpendicular can never be longer than the radius.</p>
  <div class="ctrl"><label>a <input type="range" id="sa" min="1" max="20" value="4"><span class="val" id="sav"></span></label><label>b <input type="range" id="sb" min="1" max="20" value="16"><span class="val" id="sbv"></span></label></div>
  <div id="sOut"></div>
  <div class="formula"><span class="f">A − G = ${F('(√a − √b)²', '2')} ≥ 0</span><span class="f">a, b = A ± √(A² − G²)</span><span class="f">for 3 numbers: ${F('a + b + c', '3')} ≥ ∛(abc)</span></div></section>`;
A6.means = () => {
  const drawM = () => {
    const a = +$('#ma').value, b = +$('#mb').value, n = +$('#mn').value; $('#mnv').textContent = n;
    const d = (b - a) / (n + 1), r = a > 0 && b > 0 ? Math.pow(b / a, 1 / (n + 1)) : NaN;
    const A = Array.from({length:n}, (_, k) => a + (k + 1) * d), G = isFinite(r) ? Array.from({length:n}, (_, k) => a * Math.pow(r, k + 1)) : [];
    const W = Math.max(300, Math.min(1080, $('#main').clientWidth - 44)), L = 30, R = 30, lo = Math.min(a, b), hi = Math.max(a, b), X = v => L + (v - lo) / ((hi - lo) || 1) * (W - L - R);
    const line = (vals, y, col, lab) => `<line class="axis" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text x="${L}" y="${y - 22}" style="fill:${col};font-weight:600">${lab}</text>` + [a, ...vals, b].map((v, k) => `<circle cx="${X(v)}" cy="${y}" r="${k === 0 || k === vals.length + 1 ? 6 : 5}" style="fill:${k === 0 || k === vals.length + 1 ? 'var(--ink)' : col}"/><text x="${X(v)}" y="${y + 18}" text-anchor="middle">${fr(v, 2)}</text>`).join('');
    $('#mOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} 170" width="${W}" height="170" role="img" aria-label="means on number lines">${line(A, 60, 'var(--a2)', `A.M.s: d = ${fr(d, 3)} (equal gaps)`)}${G.length ? line(G, 140, 'var(--a1)', `G.M.s: r = ${fr(r, 3)} (equal ratios: gaps grow)`) : ''}</svg>
     <div class="grid2"><div class="calc"><div class="lbl">A.M.s</div><p>d = ${F(`${fr(b)} − ${sgn(a)}`, n + 1)} = ${fr(d, 4)}</p><p><b>${listSeq(A)}</b></p><p class="note">Sum of the n A.M.s = n × (a + b)/2 = ${fmt(n * (a + b) / 2)}</p></div>
     <div class="calc"><div class="lbl">G.M.s</div>${G.length ? `<p>r = ${pw(F(fr(b), fr(a)), `1/${n + 1}`)} = ${fr(r, 4)}</p><p><b>${G.map(x => fr(x, 3)).join(', ')}</b></p><p class="note">Product of the n G.M.s = (√ab)<sup>n</sup> = ${fmt(Math.pow(Math.sqrt(a * b), n), 3)}</p>` : '<p class="note">G.M.s need a and b of the same sign (both positive here).</p>'}</div></div>`;
  };
  ['#ma', '#mb', '#mn'].forEach(s => $(s).oninput = drawM); drawM();
  const drawS = () => {
    const a = +$('#sa').value, b = +$('#sb').value; $('#sav').textContent = a; $('#sbv').textContent = b;
    const W = Math.max(300, Math.min(460, $('#main').clientWidth - 44)), sc = (W - 60) / (a + b), cx = 30 + (a + b) * sc / 2, base = 30 + (a + b) * sc / 2 + 10, Rr = (a + b) * sc / 2, px = 30 + a * sc, g = Math.sqrt(a * b) * sc;
    let s = `<path d="M30,${base} A${Rr},${Rr} 0 0 1 ${30 + (a + b) * sc},${base}" fill="none" style="stroke:var(--muted)"/>`;
    s += `<line x1="30" x2="${30 + (a + b) * sc}" y1="${base}" y2="${base}" class="axis"/><line x1="${px}" x2="${px}" y1="${base}" y2="${base - g}" style="stroke:var(--a1);stroke-width:3"/><line x1="${cx}" x2="${cx}" y1="${base}" y2="${base - Rr}" style="stroke:var(--a2);stroke-width:3"/>`;
    s += `<text x="${(30 + px) / 2}" y="${base + 16}" text-anchor="middle">a = ${a}</text><text x="${(px + 30 + (a + b) * sc) / 2}" y="${base + 16}" text-anchor="middle">b = ${b}</text>`;
    s += `<text x="${px + 6}" y="${base - g / 2}" style="fill:var(--a1);font-weight:600">G = √ab = ${fmt(Math.sqrt(a * b), 2)}</text><text x="${cx + 6}" y="${base - Rr + 14}" style="fill:var(--a2);font-weight:600">A = ${fmt((a + b) / 2, 2)}</text>`;
    $('#sOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${base + 26}" width="${W}" height="${base + 26}" style="max-width:460px" role="img" aria-label="semicircle proof">${s}</svg><p class="note">A − G = ${fmt((a + b) / 2 - Math.sqrt(a * b), 3)} = (√${a} − √${b})²/2. Slide a and b to be equal: the two lines coincide and A = G.</p>`;
  };
  ['#sa', '#sb'].forEach(s => $(s).oninput = drawS); drawS();
};

R6.inf = () => `
 <section class="panel"><h2>Infinite G.P.: adding forever and still getting a finite answer</h2>
  <p class="big-idea"><b>Big idea:</b> if |r| &lt; 1 the terms shrink so fast that the total stops growing: S<sub>∞</sub> = a/(1 − r). Halving squares, bouncing balls, pendulums, recurring decimals and the economic multiplier all use this one formula.</p>
  <div class="grid2"><div><h3>Halving squares (Book Ex 21)</h3><div class="ctrl"><label>Steps <input type="range" id="hs" min="1" max="8" value="4"><span class="val" id="hsv"></span></label></div><div id="hsOut"></div></div>
  <div><h3>Bouncing ball</h3><div class="ctrl"><label>Height <input type="number" id="bh" value="90" style="width:80px"></label><label>Rebound <select id="bf"><option value="1/3">1/3</option><option value="0.5">1/2</option><option value="0.75">3/4</option><option value="0.8">4/5</option></select></label></div><div id="bOut"></div></div></div></section>
 <section class="panel"><h2>Recurring decimal → fraction</h2>
  <div class="ctrl"><label>0. <input class="inp" id="rl" value="3" style="width:70px" aria-label="non-repeating digits"></label><label>repeating block <input class="inp" id="rr" value="4" style="width:70px"></label></div>
  <div id="rOut"></div>
  <p class="trap"><b>Trap:</b> keep the non-repeating digits <i>outside</i> the G.P. In 0.3444…, only the 4s repeat, so it is 3/10 + (4/100 + 4/1000 + …).</p></section>`;
A6.inf = () => {
  const hs = () => { const k = +$('#hs').value; $('#hsv').textContent = k; const S = 220, c = S / 2 + 10; let g = '', s = S / 2, tot = 0;
    for (let i = 0; i < k; i++){ const area = Math.pow(8 / Math.pow(Math.SQRT2, i), 2); tot += area; const ang = (i % 2) * 45, half = s;
      g += `<rect x="${c - half}" y="${c - half}" width="${2 * half}" height="${2 * half}" transform="rotate(${ang} ${c} ${c})" style="fill:var(--accent);fill-opacity:${0.08 + i * 0.04};stroke:var(--accent)"/>`; s = s / Math.SQRT2; }
    $('#hsOut').innerHTML = `<svg class="chart" viewBox="0 0 ${S + 20} ${S + 20}" width="${S + 20}" height="${S + 20}" style="max-width:260px" role="img" aria-label="nested squares">${g}</svg><p>Areas 64 + 32 + 16 + … (${k} squares) = <b>${fmt(tot, 3)}</b> cm². Limit: 64/(1 − ½) = <b>128</b> cm².</p>`; };
  $('#hs').oninput = hs; hs();
  const bb = () => { const h = +$('#bh').value || 90, f = parseAns($('#bf').value), W = 300, H = 160; let x = 10, d = 'M10,10', hh = h, tot = h;
    const Y = v => H - 20 - v / h * (H - 40); d = `M10,${Y(h)} L30,${Y(0)}`; x = 30;
    for (let i = 0; i < 8; i++){ hh *= f; const w = 26 * Math.pow(0.85, i); d += ` Q${x + w / 2},${Y(hh) - (Y(0) - Y(hh))} ${x + w},${Y(0)}`; x += w; tot += 2 * hh; }
    $('#bOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:320px" role="img" aria-label="bouncing ball"><path d="${d}" fill="none" style="stroke:var(--a1);stroke-width:2"/><line class="axis" x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/></svg>
     <p>Total = h + 2(hr + hr² + …) = h × ${F('1 + r', '1 − r')} = ${fmt(h)} × ${fr((1 + f) / (1 - f))} = <b>${fmt(h * (1 + f) / (1 - f), 2)}</b></p>`; };
  $('#bh').oninput = bb; $('#bf').onchange = bb; bb();
  const rc = () => { const lead = $('#rl').value.replace(/\D/g, ''), rep = $('#rr').value.replace(/\D/g, ''); if (!rep){ $('#rOut').innerHTML = '<p class="trap">Enter the repeating digits.</p>'; return; }
    const ex = buildEx({id:'rcLive', tpl:T6.recur, p:{lead, rep}}); $('#rOut').innerHTML = `<ol class="steps">${ex.steps.map((s, i) => `<li class="${i === ex.steps.length - 1 ? 'final' : ''}">${s}</li>`).join('')}</ol>`; };
  $('#rl').oninput = rc; $('#rr').oninput = rc; rc();
};

let SQI = 0, SQS = {right:0, done:0, streak:0}, SQO = [];
R6.which = () => `<section class="panel"><h2>A.P., G.P., neither, or both?</h2><p class="big-idea"><b>Big idea:</b> subtract neighbours for d; divide neighbours for r. Check at least two pairs, because one pair can fool you.</p><div id="sq"></div></section>`;
A6.which = () => { SQO = shuffle(SQ.map((_, k) => k)); SQI = 0; SQS = {right:0, done:0, streak:0}; sqRender(); };
function sqRender(){
  const box = $('#sq'); if (!box) return;
  if (SQI >= SQO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${SQS.right}/${SQS.done}.</b></div><div class="actions"><button class="btn primary" onclick="A6.which()">Play again</button></div>`; return; }
  const [q] = SQ[SQO[SQI]];
  box.innerHTML = `<div class="actions"><span class="badge">${SQI + 1} / ${SQ.length}</span><span class="badge ok">Correct: ${SQS.right}</span><span class="badge big">Streak: ${SQS.streak}</span></div><p style="font-size:20px;font-family:var(--f-mono)">${q}</p><div class="actions">${SQ_OPTS.map((o, k) => `<button class="btn sqo" data-k="${k}">${o}</button>`).join('')}</div><div id="sqWhy"></div>`;
  $$('.sqo', box).forEach(b => b.onclick = () => { if ($('#sqWhy').innerHTML) return; const [, a, why] = SQ[SQO[SQI]], k = +b.dataset.k; SQS.done++;
    if (k === a){ SQS.right++; SQS.streak++; b.classList.add('sel'); } else { SQS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.sqo[data-k="${a}"]`, box).classList.add('sel'); }
    $('#sqWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${SQ_OPTS[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="sqNext">Next</button></div>`;
    $('#sqNext').onclick = () => { SQI++; sqRender(); }; });
}

let EXF6 = 'all';
R6.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX6.length} questions from the CBSE book (examples, Check Your Progress, MCQs, case studies) and the key proofs, plus unlimited random practice. Fraction answers like 50/9 are accepted.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS6)].map(([k, v]) => `<button class="btn small ${EXF6 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS6).filter(([k]) => GEN6[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX6.filter(e => EXF6 === 'all' || e.topic === EXF6).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS6[e.topic]}, e)))).join('')}</div>`;
A6.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF6 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx6(b.dataset.gen), {fresh:true})));
};
R6.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
A6.quiz = () => quizStart();

R6.sheet = () => `
 <section class="panel"><h2>Formula sheet &amp; exam checklist</h2>
  ${table(['', 'A.P.', 'G.P.'], [['Rule', 'add d', 'multiply by r (r ≠ 0)'], ['Find the constant', 'd = a₂ − a₁', 'r = a₂ ÷ a₁'], ['nth term', 'a + (n − 1)d', 'a rⁿ⁻¹'], ['Sum of n terms', 'n/2 [2a + (n − 1)d] = n/2 (a + l)', 'a(rⁿ − 1)/(r − 1), r > 1 · a(1 − rⁿ)/(1 − r), r < 1 · na if r = 1'], ['Sum to infinity', 'does not exist (d ≠ 0)', 'a/(1 − r), only if |r| < 1'], ['Mean of a, b', 'A = (a + b)/2', 'G = √ab'], ['n means between a, b', 'd = (b − a)/(n + 1)', 'r = (b/a)^(1/(n+1))'], ['Three terms', 'a − d, a, a + d (sum given)', 'a/r, a, ar (product given)'], ['Middle-term test', '2b = a + c', 'b² = ac'], ['Real life', 'SI, fixed increments, EMI schedules', 'CI, depreciation, population, multiplier']], {txt:true})}
  <div class="formula"><span class="f">A ≥ G; A − G = (√a − √b)²/2</span><span class="f">a, b = A ± √(A² − G²)</span><span class="f">Growth: P(1 + R/100)<sup>n</sup></span><span class="f">Depreciation: P(1 − R/100)<sup>n</sup></span><span class="f">Ball: h(1 + r)/(1 − r)</span><span class="f">a·aa·aaa…: (a/9)[10(10ⁿ − 1)/9 − n]</span></div></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Using S∞ when |r| ≥ 1 (e.g. 1 + 3/2 + 9/4 + … has no sum).</li><li>Taking r = a₁/a₂ instead of a₂/a₁, or losing the sign (10, −8 ⇒ r = −4/5).</li>
  <li>n means between a and b give n + 2 terms: use n + 1 in d or r.</li><li>Recurring decimals: keep the non-repeating digits outside the G.P.</li>
  <li>"After n years" = n multiplications (P·rⁿ); "the nth generation/day" = a·rⁿ⁻¹. State your reading.</li>
  <li>A quadratic gives two values: reject the one that is not a natural number (n) or makes terms invalid, and say why.</li>
  <li>For "insert means", list the final numbers clearly as your answer.</li></ul></section>`;

LAB.examples = EX6;

/* =====================================================================================
   UPGRADE 2026-12-06 · every concept animated (▶ Play / scrub), a dropdown of worked examples on
   every concept tab (Book · Commerce · Exam · New) and "Commerce in action" cards.
   Item = {t, tag, q, d (data: tp = template name in T6, or 'detect'), steps, a (answer text), biz}.
   The steps come from the SAME T6 templates as the Worked examples tab (same verified numbers);
   tests/test06.py recomputes every answer in Python from d.
   ===================================================================================== */
const sg6 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const fin6 = (txt, done) => `<p class="note" style="margin-top:8px">${done ? `Answer: <b data-final>${txt}</b>` : 'Answer: <b>…</b> (press ▶ Play or drag the slider)'}</p>`;
const tbl6 = (head, rows, hot) => `<div class="atw"><table class="atab"><tr>${head.map(h => `<th style="text-align:left">${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr class="${i === hot ? 'hot' : ''}">${r.map(c => `<td style="text-align:left;white-space:normal;font-family:var(--f-body)">${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const fire6 = (sel, v) => { const el = $(sel); if (!el) return; el.value = v; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); };
const biz6 = cards => `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${cards.map(c => bizCard(c[0], c[1])).join('')}</div></section>`;
const watch6 = (id, title, idea, label, items, gen, load) => `<section class="panel"><h2>${title}</h2><p class="big-idea">${idea}</p>${player(id, label)}
  <div class="scene" style="margin-top:10px"><div id="${id}G"></div><div id="${id}R"></div></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>${xbox(id, {items, gen, load, label:'Examples', preGen:3})}</section>`;
const svg6 = (W, H, g, aria) => `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:min(100%,${Math.round(W * 1.15)}px);height:auto" role="img" aria-label="${aria}">${g}</svg>`;
const money6 = v => '₹' + fmt(v, 2);

/* ---------- answers: one text per template (the test parses the numbers back out) ---------- */
function ans6(D, r){
  switch (D.tp){
    case 'apTerm': { const v = apT(D.a, D.d, D.n); return D.money ? money6(v) : fr(v); }
    case 'apSum': { const v = apS(D.a, D.d, D.n); return D.money ? money6(v) : fr(v) + (D.unit || ''); }
    case 'apInsert': { const d = (D.b - D.a) / (D.k + 1), m = Array.from({length:D.k}, (_, j) => D.a + (j + 1) * d); return D.ask ? fr(m[D.ask - 1]) : `d = ${fr(d)}; means ${listSeq(m)}`; }
    case 'apThree': { const a = D.S / 3, d = Math.sqrt((D.Q - 3 * a * a) / 2); return listSeq([a - d, a, a + d]); }
    case 'gpInsert': { const q = Math.pow(D.b / D.a, 1 / (D.k + 1)); return `r = ${fr(q)}; means ${listSeq(Array.from({length:D.k}, (_, j) => D.a * Math.pow(q, j + 1)))}`; }
    case 'amgm': { const s = Math.sqrt(D.A * D.A - D.G * D.G); return `${fr(D.A + s)} and ${fr(D.A - s)}`; }
    case 'threeGP': { const a = Math.cbrt(D.P), e = D.S / a - 1, q = (e + Math.sqrt(e * e - 4)) / 2; return `r = ${fr(q)}; terms ${listSeq([a / q, a, a * q])}`; }
    case 'sinf': return Math.abs(D.r) < 1 ? fr(D.a / (1 - D.r)) : 'no finite sum';
    case 'recur': case 'growth': return r.ansText;
    case 'gpPos': case 'gpSumN': return String(r.ans);
    case 'repDigit': return fmt(r.ans, 0);
    default: return fr(r.ans);
  }
}
/* ---------- the detector (subtract and divide neighbours) ---------- */
function dtInfo(D){ const v = D.seq, dif = v.slice(1).map((x, i) => x - v[i]), rat = v.every(x => x !== 0) ? v.slice(1).map((x, i) => x / v[i]) : null;
  const same = a => a.every(x => Math.abs(x - a[0]) < 1e-9 * Math.max(1, Math.abs(a[0]))), isAP = same(dif), isGP = !!rat && same(rat);
  return {v, dif, rat, isAP, isGP, verdict:isAP && isGP ? 'Both' : isAP ? 'A.P.' : isGP ? 'G.P.' : 'Neither'}; }
function dtMk(D){
  const I = dtInfo(D), v = I.v, last = v[v.length - 1], nf = x => D.dec ? fmt(x, 6) : fr(x), st = [`Subtract neighbours (a₂ − a₁, …): ${I.dif.map(fr).join(', ')} → ${I.isAP ? `constant, so d = ${fr(I.dif[0])}` : 'not constant'}`,
    `Divide neighbours (a₂ ÷ a₁, …): ${I.rat ? I.rat.map(x => fr(x)).join(', ') : 'a term is 0, so there is no ratio'} → ${I.isGP ? `constant, so r = ${fr(I.rat[0])}` : 'not constant'}`,
    `Verdict: ${({Both:'both an A.P. (d = 0) and a G.P. (r = 1): a constant sequence', 'A.P.':'an A.P.', 'G.P.':'a G.P.', Neither:'neither an A.P. nor a G.P.'})[I.verdict]}${I.verdict === 'Neither' && D.why ? ` (${D.why})` : ''}`];
  let a = I.verdict;
  if (D.ask === 'next'){ const nx = I.isAP ? last + I.dif[0] : last * I.rat[0]; st.push(`Next term = ${nf(last)} ${I.isAP ? '+ ' + sgn(I.dif[0]) : '× ' + sgn(I.rat[0])} = ${nf(nx)}`); a = D.money ? money6(nx) : nf(nx); }
  if (D.ask === 'nth'){ const val = I.isAP ? apT(v[0], I.dif[0], D.n) : gpT(v[0], I.rat[0], D.n);
    st.push(I.isAP ? `a<sub>${D.n}</sub> = a + (n − 1)d = ${fr(v[0])} + ${D.n - 1} × ${sgn(I.dif[0])} = ${fr(val)}` : `a<sub>${D.n}</sub> = a r<sup>n−1</sup> = ${fr(v[0])} × ${pw(fr(I.rat[0]), D.n - 1)} = ${fr(val)}`); a = D.money ? money6(val) : fr(val); }
  st.push(`Answer: <b>${a}</b>`); return {steps:st, a};
}
function mk6(D){ if (D.tp === 'detect') return dtMk(D); const r = T6[D.tp](D), a = ans6(D, r); return {steps:r.steps.slice(0, -1).concat([`Answer: <b>${a}</b>`]), a}; }
const it6 = (t, tag, q, d, biz) => Object.assign({t, tag, q, d, biz}, mk6(d));
const tpOf6 = f => Object.keys(T6).find(k => T6[k] === f);
const fromGen6 = g => it6(strip6(g.q).slice(0, 60), 'New', g.q, Object.assign({tp:tpOf6(g.tpl)}, g.p));
const strip6 = s => String(s).replace(/<[a-zA-Z\/][^>]*>/g, '');

/* =============== 1 · Pattern detector animation =============== */
function dtScene(it, t){
  const D = it.d, I = dtInfo(D), v = I.v, n = v.length, lab = x => D.money ? fmt(x, 0) : D.dec ? fmt(x, 6) : fr(x), wd = x => Math.max(44, lab(x).length * 8.4 + 18), gap = 40;
  const xs = []; let x = 16; v.forEach(y => { xs.push(x); x += wd(y) + gap; });
  const extra = D.ask === 'next' || D.ask === 'nth', exV = D.ask === 'next' ? (I.isAP ? v[n - 1] + I.dif[0] : v[n - 1] * I.rat[0]) : D.ask === 'nth' ? (I.isAP ? apT(v[0], I.dif[0], D.n) : gpT(v[0], I.rat[0], D.n)) : null;
  const W = x + (extra ? wd(exV) + 70 : 0), H = 150, cy = 75, shown = Math.ceil(sg6(t, 0, .3) * n), nd = Math.floor(sg6(t, .3, .6) * (n - 1) + 1e-9), nr = Math.floor(sg6(t, .6, .85) * (n - 1) + 1e-9), end = t >= 1 - 1e-9;
  let g = '';
  v.forEach((y, i) => { if (i >= shown) return; g += `<rect x="${xs[i]}" y="${cy - 16}" width="${wd(y)}" height="32" rx="8" style="fill:var(--accent-soft);stroke:var(--accent)"/><text x="${xs[i] + wd(y) / 2}" y="${cy + 5}" text-anchor="middle" style="font-family:var(--f-mono);font-size:14px;fill:var(--ink)">${lab(y)}</text>`; });
  for (let i = 0; i < n - 1; i++){ const x1 = xs[i] + wd(v[i]) / 2, x2 = xs[i + 1] + wd(v[i + 1]) / 2, mx = (x1 + x2) / 2;
    if (i < nd) g += `<path d="M${x1},${cy - 18} Q${mx},${cy - 52} ${x2},${cy - 18}" fill="none" style="stroke:${I.isAP ? 'var(--a2)' : 'var(--muted)'};stroke-width:1.6"/><text x="${mx}" y="${cy - 44}" text-anchor="middle" style="font-size:12px;fill:${I.isAP ? 'var(--a2)' : 'var(--muted)'}">${I.dif[i] >= 0 ? '+' : ''}${fr(I.dif[i])}</text>`;
    if (i < nr && I.rat) g += `<path d="M${x1},${cy + 18} Q${mx},${cy + 52} ${x2},${cy + 18}" fill="none" style="stroke:${I.isGP ? 'var(--a1)' : 'var(--muted)'};stroke-width:1.6"/><text x="${mx}" y="${cy + 52}" text-anchor="middle" style="font-size:12px;fill:${I.isGP ? 'var(--a1)' : 'var(--muted)'}">×${fr(I.rat[i])}</text>`; }
  if (extra && end){ const xe = x + 40; g += `<text x="${x + 6}" y="${cy + 5}" style="font-size:16px;fill:var(--muted)">${D.ask === 'nth' ? '…' : '→'}</text><rect x="${xe}" y="${cy - 16}" width="${wd(exV)}" height="32" rx="8" style="fill:var(--accent);stroke:var(--accent)"/><text x="${xe + wd(exV) / 2}" y="${cy + 5}" text-anchor="middle" style="font-family:var(--f-mono);font-size:14px;fill:var(--paper)">${lab(exV)}</text>${D.ask === 'nth' ? `<text x="${xe + wd(exV) / 2}" y="${cy - 24}" text-anchor="middle" style="font-size:12px;fill:var(--accent)">a${D.n}</text>` : ''}`; }
  $('#l6dtG').innerHTML = svg6(W, H, g, 'differences above, ratios below');
  $('#l6dtR').innerHTML = `<ul class="clean"><li><span style="color:var(--a2)">arcs above</span>: differences (subtract)</li><li><span style="color:var(--a1)">arcs below</span>: ratios (divide)</li><li>${end ? `<b>Verdict: ${I.verdict}</b>` : 'Verdict: …'}</li></ul>` + fin6(it.a, end);
}
const dtLoad = it => { fire6('#dIn', it.d.seq.map(x => fr(x).replace(/−/g, '-').replace(/,/g, '')).join(', ')); playLoop('l6dt', 4, t => dtScene(it, t), 1); };
const DT = (t, tag, q, seq, ask, extra = {}, biz) => it6(t, tag, q, Object.assign({tp:'detect', seq, ask}, extra), biz);
const DT_ITEMS = () => [
  DT('2, 6, 18, 54, … next term', 'Book', 'Is 2, 6, 18, 54, … an A.P. or a G.P.? Find the next term.', [2, 6, 18, 54], 'next'),
  DT('1, 4, 9, 16, …', 'Book', 'Is 1, 4, 9, 16, … an A.P., a G.P. or neither?', [1, 4, 9, 16], 'verdict', {why:'these are the squares 1², 2², 3², 4²'}),
  DT('5, 5, 5, 5, …', 'Book', 'Is 5, 5, 5, 5, … an A.P., a G.P., both or neither?', [5, 5, 5, 5], 'verdict'),
  DT('64, 32, 16, 8, … next term', 'Book', 'Find the next term of 64, 32, 16, 8, …', [64, 32, 16, 8], 'next'),
  DT('3, −6, 12, −24, … next term', 'Book', 'Find the next term of 3, −6, 12, −24, …', [3, -6, 12, -24], 'next'),
  DT('10, 7, 4, 1, … next term', 'Book', 'Find the next term of 10, 7, 4, 1, …', [10, 7, 4, 1], 'next'),
  DT('1, 1, 2, 3, 5, 8, …', 'Book', 'Is the Fibonacci sequence 1, 1, 2, 3, 5, 8, … an A.P. or a G.P.?', [1, 1, 2, 3, 5, 8], 'verdict', {why:'each term is the sum of the two before it'}),
  DT('0.3, 0.03, 0.003, … next term', 'Book', 'Find the next term of 0.3, 0.03, 0.003, …', [0.3, 0.03, 0.003], 'next', {dec:true}),
  DT('TV production in year 5', 'Book', 'A TV maker produces 1200, 1400, 1600, … TVs in years 1, 2, 3, … Find the production in year 5.', [1200, 1400, 1600], 'nth', {n:5}),
  DT('Simple-interest amounts', 'Commerce', '₹1,000 is invested at 10% simple interest. The amounts after 1, 2, 3 years are ₹1,100, ₹1,200, ₹1,300. With ₹1,000 at the start, is 1000, 1100, 1200, 1300 an A.P. or a G.P.?', [1000, 1100, 1200, 1300], 'verdict', {}, 'Simple interest adds the same ₹100 every year (an A.P.): the interest is always on the original ₹1,000.'),
  DT('Compound-interest amounts', 'Commerce', 'At 10% compound interest the amounts are ₹1,000, ₹1,100, ₹1,210, ₹1,331. A.P. or G.P.?', [1000, 1100, 1210, 1331], 'verdict', {}, 'Compound interest multiplies by 1.1 every year (a G.P.): interest is also earned on past interest.'),
  DT('Salary with fixed increments', 'Commerce', 'A salary is ₹30,000, ₹32,500, ₹35,000, … a month in years 1, 2, 3, … What is it in year 10?', [30000, 32500, 35000], 'nth', {n:10, money:true}, 'A fixed yearly increment makes salaries an A.P.; HR uses a + (n − 1)d to budget future pay.'),
  DT('Machine value at 20% depreciation', 'Commerce', 'A machine is worth ₹80,000, ₹64,000, ₹51,200 at the start of years 1, 2, 3. What will it be worth at the start of year 4?', [80000, 64000, 51200], 'next', {money:true}, 'Written-down-value depreciation removes the same percentage each year, so book values form a G.P. with r = 0.8.'),
  DT('2, 4, 8, 14, …', 'Exam', 'Is 2, 4, 8, 14, … an A.P., a G.P. or neither?', [2, 4, 8, 14], 'verdict', {why:'the differences 2, 4, 6 grow by 2 each time'}),
  DT('1/2, 1/4, 1/6, 1/8, …', 'Exam', 'Is 1/2, 1/4, 1/6, 1/8, … an A.P., a G.P. or neither?', [1 / 2, 1 / 4, 1 / 6, 1 / 8], 'verdict', {why:'the reciprocals 2, 4, 6, 8 form an A.P., not the terms'}),
];
function dtGen(){
  const kind = pick(['ap', 'gp', 'no']), ask = kind === 'no' ? 'verdict' : pick(['next', 'nth', 'verdict']), a = rnd(1, 12);
  let seq;
  if (kind === 'ap'){ const d = pick([-5, -3, -2, 2, 3, 4, 6, 7]); seq = [0, 1, 2, 3].map(k => a + k * d); }
  else if (kind === 'gp'){ const r = pick([2, 3, -2, 1 / 2, -3]), a0 = r === 0.5 ? pick([16, 32, 48, 64]) : a; seq = [0, 1, 2, 3].map(k => a0 * Math.pow(r, k)); }
  else { const s = pick([[1, 4, 9, 16], [1, 3, 6, 10], [2, 3, 5, 8], [1, 2, 4, 7], [2, 6, 12, 20], [1, 8, 27, 64]]); seq = s.map(x => x * pick([1, 2])); }
  const n = rnd(7, 12), q = ask === 'verdict' ? `Is ${listSeq(seq)}, … an A.P., a G.P. or neither?` : ask === 'next' ? `Find the next term of ${listSeq(seq)}, …` : `Find the ${ord(n)} term of ${listSeq(seq)}, …`;
  return it6(`${listSeq(seq)}, …`, 'New', q, {tp:'detect', seq, ask, n});
}

/* =============== 2 · A.P.: terms build up, then Gauss's pairing =============== */
function apTerms6(D){ if (D.tp === 'apThree'){ const a = D.S / 3, d = Math.sqrt((D.Q - 3 * a * a) / 2); return [a - d, a, a + d]; } return Array.from({length:D.n}, (_, k) => D.a + k * D.d); }
function apScene(it, t){
  const D = it.d, end = t >= 1 - 1e-9, W = 560;
  if (D.tp === 'apInsert'){ const d = (D.b - D.a) / (D.k + 1), pts = Array.from({length:D.k + 2}, (_, j) => D.a + j * d), lo = Math.min(D.a, D.b), hi = Math.max(D.a, D.b), X = v => 30 + (v - lo) / ((hi - lo) || 1) * (W - 60);
    const shown = Math.floor(sg6(t, .2, 1) * D.k + 1e-9); let g = `<line class="axis" x1="20" x2="${W - 20}" y1="90" y2="90"/>`;
    pts.forEach((v, j) => { const isEnd = j === 0 || j === pts.length - 1; if (!isEnd && j > shown) return; g += `<circle cx="${X(v)}" cy="90" r="${isEnd ? 7 : 5}" style="fill:${isEnd ? 'var(--ink)' : D.ask === j ? 'var(--accent)' : 'var(--a2)'}"/><text x="${X(v)}" y="${j % 2 ? 118 : 112}" text-anchor="middle" style="font-size:11px">${fr(v)}</text>`;
      if (j > 0 && j <= shown + 1 && (j <= shown || j === pts.length - 1) && t > .2) g += `<path d="M${X(pts[j - 1])},84 Q${(X(pts[j - 1]) + X(v)) / 2},${60} ${X(v)},84" fill="none" style="stroke:var(--a2)"/><text x="${(X(pts[j - 1]) + X(v)) / 2}" y="62" text-anchor="middle" style="font-size:10px;fill:var(--a2)">+${fr(d)}</text>`; });
    $('#l6apG').innerHTML = svg6(W, 135, g, 'arithmetic means on a number line');
    $('#l6apR').innerHTML = `<p>${D.k} means ⇒ ${D.k + 2} terms ⇒ ${D.k + 1} equal steps.</p><p>d = (${fr(D.b)} − ${sgn(D.a)}) ÷ ${D.k + 1} = <b>${fr(d)}</b></p>` + fin6(it.a, end); return; }
  const T = apTerms6(D), n = T.length, sum = D.tp === 'apSum', l = T[n - 1], pos = T.every(x => x >= 0), top = sum && pos ? T[0] + l : Math.max(...T.map(Math.abs)), neg = !pos;
  const H = 230, base = neg ? H / 2 + 10 : H - 30, u = (neg ? H / 2 - 30 : H - 60) / (top || 1), cw = Math.min(70, (W - 110) / n);
  const shown = Math.ceil(sg6(t, 0, sum ? .5 : .85) * n), rev = sum ? Math.ceil(sg6(t, .5, .85) * n) : 0;
  let g = `<line class="axis" x1="20" x2="${30 + n * cw + 10}" y1="${base}" y2="${base}"/>`;
  T.forEach((v, k) => { if (k >= shown) return; const x = 30 + k * cw, h = v * u, last = !sum && k === n - 1 && end;
    g += `<rect x="${x}" y="${h >= 0 ? base - h : base}" width="${cw - 3}" height="${Math.max(1, Math.abs(h))}" style="fill:${last ? 'var(--accent)' : 'var(--a2)'};opacity:.8"><title>a${k + 1} = ${fr(v)}</title></rect>`;
    if (n <= 14) g += `<text x="${x + cw / 2 - 1}" y="${h >= 0 ? base - h - 4 : base - h + 12}" text-anchor="middle" style="font-size:10px">${fmt(v, 2)}</text>`;
    if (k < rev && pos){ const b = T[n - 1 - k]; g += `<rect x="${x}" y="${base - (v + b) * u}" width="${cw - 3}" height="${b * u}" style="fill:var(--a1);opacity:.45"/>`; } });
  if (sum && end && pos) g += `<line x1="26" x2="${30 + n * cw}" y1="${base - (T[0] + l) * u}" y2="${base - (T[0] + l) * u}" style="stroke:var(--ink);stroke-dasharray:4 3"/><text x="${32 + n * cw}" y="${base - (T[0] + l) * u + 4}" style="font-size:11px">a + l = ${fmt(T[0] + l, 2)}</text>`;
  $('#l6apG').innerHTML = svg6(W, H, g, 'A.P. terms as bars');
  const S = apS(T[0], n > 1 ? T[1] - T[0] : 0, n);
  $('#l6apR').innerHTML = `<div class="stats-row"><div class="stat a2"><span>first a</span><b>${fmt(T[0], 2)}</b></div><div class="stat"><span>d</span><b>${n > 1 ? fmt(T[1] - T[0], 2) : '—'}</b></div><div class="stat acc"><span>${sum ? 'Sₙ' : 'last term'}</span><b>${end ? fmt(sum ? S : l, 2) : '…'}</b></div></div>
    <p class="note">${sum ? (pos ? 'Darker bars = the terms; lighter bars on top = the same terms reversed. Every column reaches a + l, so 2S = n(a + l).' : 'Pair the first with the last, the second with the second-last…: each pair adds to a + l.') : D.tp === 'apThree' ? 'Taking a − d, a, a + d makes the d\'s cancel in the sum.' : 'Each bar is d more than the one before; the last bar is aₙ = a + (n − 1)d.'}</p>` + fin6(it.a, end);
}
const apLoad = it => { const D = it.d; if (D.tp !== 'apInsert' && D.tp !== 'apThree' && Number.isInteger(D.a) && D.a >= 1 && D.a <= 12 && Number.isInteger(D.d) && D.d >= 0 && D.d <= 6 && D.n >= 2 && D.n <= 14){ fire6('#aa', D.a); fire6('#ad', D.d); fire6('#an', D.n); }
  playLoop('l6ap', 4, t => apScene(it, t), 1); };
const AP_ITEMS = () => [
  it6('TV production in year 5', 'Book', EX6[0].q, Object.assign({tp:'apTerm'}, EX6[0].p)),
  it6('Case study: the 12th terrace', 'Book', EX6[1].q, Object.assign({tp:'apTerm'}, EX6[1].p)),
  it6('Case study: total edge length', 'Book', EX6[2].q, Object.assign({tp:'apSum'}, EX6[2].p)),
  it6('Insert 6 A.M.s between 3 and 24', 'Book', EX6[3].q, Object.assign({tp:'apInsert'}, EX6[3].p)),
  it6('7 A.M.s between 2 and 34: the 4th', 'Book', EX6[4].q, Object.assign({tp:'apInsert'}, EX6[4].p)),
  it6('Three numbers: sum 27, squares 293', 'Book', EX6[5].q, Object.assign({tp:'apThree'}, EX6[5].p)),
  it6('Salary in year 8', 'Commerce', 'A clerk starts at ₹30,000 a month with a fixed increment of ₹2,500 every year. What is the monthly salary in year 8?', {tp:'apTerm', a:30000, d:2500, n:8, money:true}, 'Pay scales with fixed increments are A.P.s. The 8th term tells the firm its salary cost for that post in year 8.'),
  it6('Total of 8 years\' monthly salaries', 'Commerce', 'Same clerk: add the monthly salaries of years 1 to 8 (₹30,000 + ₹32,500 + … ).', {tp:'apSum', a:30000, d:2500, n:8, money:true}, 'Multiplying by 12 gives the 8-year salary bill: S = n/2 (first + last) saves adding 8 numbers.'),
  it6('Rising instalments', 'Commerce', 'A loan is repaid in 12 monthly instalments: ₹500, ₹600, ₹700, … Find the total repaid.', {tp:'apSum', a:500, d:100, n:12, money:true}, 'Step-up repayment plans start small (for a new business) and rise by a fixed amount: an A.P. sum gives the total repaid.'),
  it6('Simple-interest amount after 5 years', 'Commerce', '₹10,000 at 8% simple interest grows to ₹10,800, ₹11,600, … at the ends of years 1, 2, … Find the amount at the end of year 5.', {tp:'apTerm', a:10800, d:800, n:5, money:true}, 'Simple interest adds P × R/100 = ₹800 every year, so the amounts are an A.P. with d = 800.'),
  it6('Straight-line depreciation', 'Commerce', 'A machine bought for ₹1,00,000 loses ₹8,000 of value every year (straight-line method). Its values at the ends of years 1, 2, … are ₹92,000, ₹84,000, … Find the value at the end of year 6.', {tp:'apTerm', a:92000, d:-8000, n:6, money:true}, 'Straight-line depreciation (Accountancy Ch 15) takes the same amount each year: book values form an A.P. with negative d.'),
  it6('Interest on a reducing loan', 'Commerce', 'A ₹12,000 loan is repaid at ₹1,000 a month plus 1% interest on the balance. The interest payments are ₹120, ₹110, ₹100, … for 12 months. Find the total interest.', {tp:'apSum', a:120, d:-10, n:12, money:true}, 'Interest on a reducing balance falls by a fixed amount each month here, so the total interest is an A.P. sum.'),
  it6('Seats in 25 rows', 'Exam', 'A hall has 20 seats in the first row and 2 more in each row after it. How many seats are there in 25 rows?', {tp:'apSum', a:20, d:2, n:25}),
  it6('Insert 4 A.M.s between 5 and 30', 'Exam', 'Insert 4 arithmetic means between 5 and 30.', {tp:'apInsert', a:5, b:30, k:4}),
];

/* =============== 3 · G.P.: multiply, multiply, multiply (and the running total) =============== */
function gpTerms6(D){
  switch (D.tp){
    case 'gpTerm': case 'gpSum': return Array.from({length:D.n}, (_, k) => gpT(D.a, D.r, k + 1));
    case 'gpPos': { const n = Math.round(Math.log(Math.abs(D.t / D.a)) / Math.log(Math.abs(D.r))) + 1; return Array.from({length:n}, (_, k) => gpT(D.a, D.r, k + 1)); }
    case 'gpSumN': { const n = Math.round(Math.log(1 - D.S * (1 - D.r) / D.a) / Math.log(D.r)); return Array.from({length:n}, (_, k) => gpT(D.a, D.r, k + 1)); }
    case 'growth': { const r = D.dep ? 1 - D.R / 100 : 1 + D.R / 100; return Array.from({length:D.n + 1}, (_, k) => D.P * Math.pow(r, k)); }
    case 'repDigit': return Array.from({length:D.n}, (_, k) => D.dg * (Math.pow(10, k + 1) - 1) / 9);
    case 'threeGP': { const a = Math.cbrt(D.P), e = D.S / a - 1, q = (e + Math.sqrt(e * e - 4)) / 2; return [a / q, a, a * q]; }
  }
}
function gpScene(it, t){
  const D = it.d, T = gpTerms6(D), n = T.length, run = ['gpSum', 'gpSumN', 'repDigit'].includes(D.tp), S = T.map((_, k) => T.slice(0, k + 1).reduce((s, x) => s + x, 0)), end = t >= 1 - 1e-9;
  const vals = T.concat(run ? S : []), mx = Math.max(...vals.map(Math.abs)) || 1, neg = vals.some(x => x < 0), W = 560, H = 240, base = neg ? H / 2 + 8 : H - 34, u = (neg ? H / 2 - 30 : H - 64) / mx, cw = Math.min(80, (W - 80) / n);
  const shown = Math.ceil(sg6(t, 0, 1) * n);
  let g = `<line class="axis" x1="20" x2="${34 + n * cw}" y1="${base}" y2="${base}"/>`;
  T.forEach((v, k) => { if (k >= shown) return; const x = 30 + k * cw, h = v * u, hot = end && (k === n - 1) && D.tp !== 'growth' || (end && D.tp === 'growth' && k === n - 1);
    g += `<rect x="${x}" y="${h >= 0 ? base - h : base}" width="${cw - 4}" height="${Math.max(1, Math.abs(h))}" style="fill:${hot ? 'var(--accent)' : 'var(--a1)'};opacity:.8"><title>${D.tp === 'growth' ? 'year ' + k : 'a' + (k + 1)} = ${fmt(v, 2)}</title></rect>`;
    g += `<text x="${x + cw / 2 - 2}" y="${base + (neg && h < 0 ? -6 : 14)}" text-anchor="middle" style="font-size:10px;fill:var(--muted)">${D.tp === 'growth' ? k : k + 1}</text>`;
    if (k > 0 && n <= 12) g += `<text x="${x + cw / 2 - 2}" y="${h >= 0 ? base - h - 5 : base - h + 13}" text-anchor="middle" style="font-size:10px;fill:var(--a1)">${D.tp === 'repDigit' ? '' : '×' + fr(T[1] / T[0])}</text>`; });
  if (run){ const p = S.slice(0, shown).map((s, k) => `${k ? 'L' : 'M'}${30 + k * cw + cw / 2 - 2},${base - s * u}`).join(''); if (p) g += `<path d="${p}" fill="none" style="stroke:var(--accent);stroke-width:2.2"/>` + S.slice(0, shown).map((s, k) => `<circle cx="${30 + k * cw + cw / 2 - 2}" cy="${base - s * u}" r="3.5" style="fill:var(--accent)"/>`).join(''); }
  $('#l6gpG').innerHTML = svg6(W, H, g, 'G.P. terms as bars' + (run ? ' and running total' : ''));
  const rows = T.slice(0, Math.max(1, shown)).map((v, k) => [D.tp === 'growth' ? `year ${k}` : `a${k + 1}`, fmt(v, 2)].concat(run ? [fmt(S[k], 2)] : []));
  $('#l6gpR').innerHTML = tbl6([D.tp === 'growth' ? 'year' : 'term', 'value'].concat(run ? ['running total'] : []), rows.slice(-8), Math.min(rows.length, 8) - 1) + `<p class="note">${D.tp === 'repDigit' ? 'Not a G.P. itself: each term is a G.P. term minus a constant, which is how the formula is found.' : run ? 'Bars = terms; the line with dots = running total Sₙ.' : D.tp === 'growth' ? 'Each year the value is multiplied by the same factor.' : 'Each bar is r times the one before.'}</p>` + fin6(it.a, end);
}
const GRS = ['3', '2', '1.5', '1', '0.5', '1/3', '0.9', '-0.5', '-2', '-1/3'];
const gpLoad = it => { const D = it.d; if (['gpTerm', 'gpSum'].includes(D.tp)){ const rr = GRS.find(s => Math.abs(parseAns(s) - D.r) < 1e-12); if (rr && D.n >= 3 && D.n <= 15){ fire6('#ga', D.a); fire6('#gr', rr); fire6('#gn', D.n); } }
  playLoop('l6gp', 1.5 + 0.35 * gpTerms6(D).length, t => gpScene(it, t), 1); };
const ex6 = id => EX6.find(e => e.id === id), bk6 = (id, t) => { const e = ex6(id); return it6(t, 'Book', e.q, Object.assign({tp:tpOf6(e.tpl)}, e.p)); };
const GP_ITEMS = () => [
  bk6('q9', '10th term of 2, 4, 8, …'), bk6('q10', '5th term of 4, 12, 36, …'), bk6('q11', '4th term of 3, −1, 1/3, …'), bk6('q12', 'Which term of 5, 10, 20, … is 5120?'),
  bk6('q13', 'Which term of 2, 1, 1/2, … is 1/128?'), bk6('q14', 'Which term of 2, 8, 32, … is 131072?'), bk6('q19', 'Sum of 10 terms of 3, 6, 12, …'), bk6('q20', 'Sum of 8 terms of 1, −3, 9, …'),
  bk6('q21', 'How many terms of 32, 16, 8, … give 63¾?'), bk6('q22', '1 + 1/3 + 1/9 + … (6 terms)'), bk6('q24', '4 + 44 + 444 + … (5 terms)'), bk6('q37', 'Insects: generation 5'), bk6('q17', 'Three terms: sum 26, product 216'),
  bk6('q38', 'Machine at 20% depreciation, 3 years'),
  it6('Compound interest for 3 years', 'Commerce', '₹50,000 is deposited at 10% p.a. compound interest. Find the amount after 3 years.', {tp:'growth', P:50000, R:10, n:3}, 'Compound interest multiplies by (1 + R/100) each year: the amounts form a G.P. This is the formula banks use (Ch 13).'),
  it6('Written-down value of a van', 'Commerce', 'A delivery van costs ₹2,00,000 and is depreciated at 15% p.a. on the reduced balance. Find its book value after 3 years.', {tp:'growth', P:200000, R:15, n:3, dep:true}, 'The written-down-value method (Accountancy Ch 15) is a G.P. with r = 1 − 15/100 = 0.85.'),
  it6('Referral scheme: new customers on day 6', 'Commerce', '5 customers join on day 1 and each new customer brings 3 more the next day. How many new customers join on day 6?', {tp:'gpTerm', a:5, r:3, n:6}, 'Referral and viral marketing grow like a G.P. until the market runs out; the daily number is a rⁿ⁻¹.'),
  it6('Referral scheme: total by day 6', 'Commerce', 'Same scheme: how many customers have joined in total by day 6?', {tp:'gpSum', a:5, r:3, n:6}, 'The total is the G.P. sum; companies use it to plan stock and server capacity for a campaign.'),
  bk6('q41', 'App downloads: total by day 6'),
  it6('7th term of 81, 27, 9, …', 'Exam', 'Find the 7th term of the G.P. 81, 27, 9, …', {tp:'gpTerm', a:81, r:1 / 3, n:7}),
  it6('Which term of 6, −12, 24, … is −768?', 'Exam', 'Which term of the G.P. 6, −12, 24, … is −768?', {tp:'gpPos', a:6, r:-2, t:-768}),
  it6('Sum of 6 terms of 1, 2, 4, …', 'Exam', 'Find the sum of the first 6 terms of 1, 2, 4, …', {tp:'gpSum', a:1, r:2, n:6}),
];
function gpGen(){ return fromGen6(Math.random() < .75 ? GEN6.gp() : (() => { const P = pick([50000, 80000, 120000, 200000]), R = pick([5, 10, 15, 20]), n = rnd(2, 5), dep = Math.random() < .5; return {q:`${dep ? `A machine worth ${rs(P, 0)} depreciates ${R}% a year on its reduced value` : `${rs(P, 0)} is invested at ${R}% p.a. compound interest`}. Find its ${dep ? 'value' : 'amount'} after ${n} years.`, tpl:T6.growth, p:{P, R, n, dep}}; })()); }

/* =============== 4 · Means: equal steps vs equal ratios; A.M. ≥ G.M. =============== */
function mnScene(it, t){
  const D = it.d, end = t >= 1 - 1e-9, W = 560;
  if (D.tp === 'amgm'){ const s = Math.sqrt(D.A * D.A - D.G * D.G), x = D.A + s, y = D.A - s, sc = (W - 80) / (x + y), base = (x + y) * sc / 2 + 30, R = (x + y) * sc / 2, cx = 40 + R, px = 40 + x * sc, gh = Math.sqrt(x * y) * sc;
    const u1 = sg6(t, 0, .3), u2 = sg6(t, .3, .6), u3 = sg6(t, .6, .9);
    let g = `<path d="M40,${base} A${R},${R} 0 0 1 ${40 + 2 * R},${base}" fill="none" style="stroke:var(--muted)"/><line class="axis" x1="40" x2="${40 + 2 * R}" y1="${base}" y2="${base}"/>`;
    if (u1 > 0) g += `<line x1="40" x2="${40 + (px - 40) * u1}" y1="${base + 8}" y2="${base + 8}" style="stroke:var(--a3);stroke-width:4"/>` + (u1 >= 1 ? `<text x="${(40 + px) / 2}" y="${base + 24}" text-anchor="middle" style="font-size:12px">${end ? fr(x) : 'x'}</text><text x="${(px + 40 + 2 * R) / 2}" y="${base + 24}" text-anchor="middle" style="font-size:12px">${end ? fr(y) : 'y'}</text>` : '');
    if (u2 > 0) g += `<line x1="${cx}" x2="${cx}" y1="${base}" y2="${base - R * u2}" style="stroke:var(--a2);stroke-width:3"/>` + (u2 >= 1 ? `<text x="${cx + 6}" y="${base - R + 16}" style="font-size:12px;fill:var(--a2);font-weight:700">A = ${fr(D.A)}</text>` : '');
    if (u3 > 0) g += `<line x1="${px}" x2="${px}" y1="${base}" y2="${base - gh * u3}" style="stroke:var(--a1);stroke-width:3"/>` + (u3 >= 1 ? `<text x="${px + 6}" y="${base - gh / 2}" style="font-size:12px;fill:var(--a1);font-weight:700">G = ${fr(D.G)}</text>` : '');
    $('#l6mnG').innerHTML = svg6(W, base + 34, g, 'semicircle: radius is the A.M., the half-chord is the G.M.');
    $('#l6mnR').innerHTML = `<p>Radius = (x + y)/2 = A.M. = ${fr(D.A)}; half-chord = √(xy) = G.M. = ${fr(D.G)}.</p><p>x, y = A ± √(A² − G²) = ${fr(D.A)} ± ${fr(s)}</p>` + fin6(it.a, end); return; }
  const isAP = D.tp === 'apInsert', k = D.tp === 'gm' ? 1 : D.k, a = D.a, b = D.b, q = isAP ? (b - a) / (k + 1) : Math.pow(b / a, 1 / (k + 1)), pts = Array.from({length:k + 2}, (_, j) => isAP ? a + j * q : a * Math.pow(q, j));
  const lo = Math.min(a, b), hi = Math.max(a, b), X = v => 30 + (v - lo) / ((hi - lo) || 1) * (W - 60), shown = Math.floor(sg6(t, .15, 1) * k + 1e-9);
  let g = `<line class="axis" x1="20" x2="${W - 20}" y1="90" y2="90"/>`;
  pts.forEach((v, j) => { const isEnd = j === 0 || j === k + 1; if (!isEnd && j > shown) return;
    g += `<circle cx="${X(v)}" cy="90" r="${isEnd ? 7 : 5}" style="fill:${isEnd ? 'var(--ink)' : isAP ? 'var(--a2)' : 'var(--a1)'}"/><text x="${X(v)}" y="${j % 2 ? 122 : 110}" text-anchor="middle" style="font-size:11px">${fr(v)}</text>`;
    if (j > 0 && (j <= shown || (j === k + 1 && shown === k)) && t > .15) g += `<path d="M${X(pts[j - 1])},84 Q${(X(pts[j - 1]) + X(v)) / 2},${58} ${X(v)},84" fill="none" style="stroke:${isAP ? 'var(--a2)' : 'var(--a1)'}"/><text x="${(X(pts[j - 1]) + X(v)) / 2}" y="${j % 2 ? 56 : 46}" text-anchor="middle" style="font-size:10px;fill:${isAP ? 'var(--a2)' : 'var(--a1)'}">${isAP ? '+' : '×'}${fr(q)}</text>`; });
  $('#l6mnG').innerHTML = svg6(W, 135, g, isAP ? 'arithmetic means: equal steps' : 'geometric means: equal ratios');
  $('#l6mnR').innerHTML = `<p>${k} mean${k > 1 ? 's' : ''} ⇒ ${k + 2} terms ⇒ ${k + 1} ${isAP ? 'equal steps' : 'equal ratios'}.</p><p>${isAP ? `d = (b − a)/(n + 1) = ${fr(q)}` : `r = (b/a)<sup>1/(n+1)</sup> = (${fr(b / a)})<sup>1/${k + 1}</sup> = ${fr(q)}`}</p><p class="note">${isAP ? 'Equal gaps on the line.' : 'Equal ratios: on an ordinary number line the gaps grow (or shrink).'}</p>` + fin6(it.a, end);
}
const mnLoad = it => { const D = it.d;
  if (D.tp === 'amgm'){ const s = Math.sqrt(D.A * D.A - D.G * D.G), x = D.A + s, y = D.A - s; if (x <= 20 && y >= 1 && Number.isInteger(x) && Number.isInteger(y)){ fire6('#sa', y); fire6('#sb', x); } }
  else { const k = D.tp === 'gm' ? 1 : D.k; if (k <= 6){ fire6('#ma', D.a); fire6('#mb', D.b); fire6('#mn', k); } }
  playLoop('l6mn', 3.5, t => mnScene(it, t), 1); };
const MN_ITEMS = () => [
  bk6('q26', 'G.M. between 3 and 12'), bk6('q27', 'Insert 3 G.M.s between 1 and 256'), bk6('q28', 'Insert 6 G.M.s between 27 and 1/81'), bk6('q29', 'A.M. 13, G.M. 12: the numbers'), bk6('q30', 'Case study: A.M. 25, G.M. 20'),
  it6('Insert 3 A.M.s between 2 and 162', 'Book', 'Insert 3 arithmetic means between 2 and 162 (compare with 3 G.M.s in the next example).', {tp:'apInsert', a:2, b:162, k:3}),
  it6('Insert 3 G.M.s between 2 and 162', 'Book', 'Insert 3 geometric means between 2 and 162.', {tp:'gpInsert', a:2, b:162, k:3}),
  it6('Sales in the middle year', 'Commerce', 'A shop\'s sales were ₹16 lakh in 2022 and ₹25 lakh in 2024, growing at the same rate each year. What were the sales (₹ lakh) in 2023?', {tp:'gm', a:16, b:25}, 'Steady percentage growth makes a G.P., so the middle year is the G.M. (20), not the A.M. (20.5). Analysts use the G.M. for average growth.'),
  it6('Price in the middle year', 'Commerce', 'A product\'s price rose from ₹100 to ₹144 over two years by the same percentage each year. What was the price after one year?', {tp:'gm', a:100, b:144}, '₹120 means a 20% rise each year. The A.M. ₹122 would wrongly assume equal rupee steps.'),
  it6('Rent in equal steps', 'Commerce', 'A shop\'s rent rises from ₹12,000 to ₹15,000 in 4 equal yearly steps. Find the rents in between (insert 3 A.M.s).', {tp:'apInsert', a:12000, b:15000, k:3}, 'Lease agreements often fix equal rupee increases: the in-between rents are arithmetic means.'),
  it6('Customers growing 4 times a year', 'Commerce', 'A start-up grew from 1,000 to 64,000 customers in 3 years, multiplying by the same factor each year. Find the customer counts at the ends of years 1 and 2 (insert 2 G.M.s).', {tp:'gpInsert', a:1000, b:64000, k:2}, 'A constant growth factor (here ×4) is the G.P. picture investors use; the CAGR is r − 1 = 300%.'),
  it6('Two returns from their A.M. and G.M.', 'Commerce', 'Two projects return amounts (₹ thousand) whose A.M. is 15 and G.M. is 12. Find the two amounts.', {tp:'amgm', A:15, G:12}, 'A.M. ≥ G.M. always; the bigger the gap, the more unequal the two figures. Portfolio analysts watch this gap.'),
  it6('G.M. of 4 and 9', 'Exam', 'Find the geometric mean of 4 and 9.', {tp:'gm', a:4, b:9}),
  it6('A.M. 5, G.M. 4: the numbers', 'Exam', 'The A.M. of two positive numbers is 5 and their G.M. is 4. Find the numbers.', {tp:'amgm', A:5, G:4}),
  it6('Insert 4 G.M.s between 3 and 96', 'Exam', 'Insert 4 geometric means between 3 and 96.', {tp:'gpInsert', a:3, b:96, k:4}),
];
function mnGen(){ if (Math.random() < .25){ const a = rnd(1, 20), k = rnd(2, 5), d = rnd(2, 9); return it6(`Insert ${k} A.M.s between ${a} and ${a + (k + 1) * d}`, 'New', `Insert ${k} arithmetic means between ${a} and ${a + (k + 1) * d}.`, {tp:'apInsert', a, b:a + (k + 1) * d, k}); } return fromGen6(GEN6.mean()); }

/* =============== 5 · Infinite G.P.: running totals climb to a ceiling =============== */
function inSeries(D){ // partial sums and the limit
  if (D.tp === 'recur'){ const L = D.lead.length, K = D.rep.length, base = L ? +('0.' + D.lead) : 0, a = +D.rep / Math.pow(10, L + K), r = 1 / Math.pow(10, K); return {base, a, r, lim:base + a / (1 - r), k:6}; }
  if (D.tp === 'bounce') return {base:D.h, a:2 * D.h * D.f, r:D.f, lim:D.h * (1 + D.f) / (1 - D.f), k:D.ask === 'hit3' ? 3 : 10, hit3:D.ask === 'hit3'};
  return {base:0, a:D.a, r:D.r, lim:Math.abs(D.r) < 1 ? D.a / (1 - D.r) : null, k:10};
}
function inScene(it, t){
  const D = it.d, Q = inSeries(D), end = t >= 1 - 1e-9, N = Q.k, S = [];
  let s = Q.base; for (let j = 0; j < N; j++){ s += Q.a * Math.pow(Q.r, j); S.push(D.tp === 'bounce' && j === 0 ? Q.base : s); }
  if (D.tp === 'bounce'){ S.length = 0; let tot = D.h; S.push(tot); for (let j = 1; j < N; j++){ tot += 2 * D.h * Math.pow(D.f, j); S.push(tot); } }
  const shown = Math.ceil(sg6(t, 0, 1) * N), W = 560, H = 240, top = Math.max(...S.map(Math.abs), Q.lim != null && !Q.hit3 ? Math.abs(Q.lim) : 0) * 1.12, lo = Math.min(0, ...S), Y = v => H - 30 - (v - lo) / ((top - lo) || 1) * (H - 50), X = j => 40 + j * (W - 70) / Math.max(1, N - 1);
  let g = `<line class="axis" x1="34" x2="${W - 20}" y1="${Y(0)}" y2="${Y(0)}"/>`;
  if (Q.lim != null && !Q.hit3) g += `<line x1="34" x2="${W - 20}" y1="${Y(Q.lim)}" y2="${Y(Q.lim)}" style="stroke:var(--a3);stroke-dasharray:6 4;stroke-width:1.6"/><text x="${W - 22}" y="${Y(Q.lim) - 6}" text-anchor="end" style="font-size:12px;fill:var(--a3);font-weight:700">ceiling ${fr(Q.lim)}</text>`;
  const P = S.slice(0, shown).map((v, j) => `${j ? 'L' : 'M'}${X(j)},${Y(v)}`).join(''); if (P) g += `<path d="${P}" fill="none" style="stroke:var(--accent);stroke-width:2.2"/>`;
  S.slice(0, shown).forEach((v, j) => g += `<circle cx="${X(j)}" cy="${Y(v)}" r="4" style="fill:var(--accent)"><title>S${j + 1} = ${fmt(v, 4)}</title></circle><text x="${X(j)}" y="${H - 12}" text-anchor="middle" style="font-size:10px;fill:var(--muted)">${j + 1}</text>`);
  $('#l6inG').innerHTML = svg6(W, H, g, 'running totals approaching the sum to infinity');
  $('#l6inR').innerHTML = tbl6([D.tp === 'bounce' ? 'landing' : 'terms added', 'running total'], S.slice(0, Math.max(1, shown)).map((v, j) => [String(j + 1), fmt(v, 5)]).slice(-6), Math.min(6, Math.max(1, shown)) - 1) +
    `<p class="note">${Q.lim == null ? '|r| ≥ 1: the totals never settle, so there is no sum to infinity.' : Q.hit3 ? 'Distance travelled up to the 3rd landing.' : `|r| = ${fr(Math.abs(Q.r))} < 1: each new term is smaller, so the totals settle at the ceiling.`}</p>` + fin6(it.a, end);
}
const BFS = ['1/3', '0.5', '0.75', '0.8'];
const inLoad = it => { const D = it.d;
  if (D.tp === 'recur'){ fire6('#rl', D.lead); fire6('#rr', D.rep); }
  if (D.tp === 'bounce'){ const f = BFS.find(s => Math.abs(parseAns(s) - D.f) < 1e-12); if (f){ fire6('#bh', D.h); fire6('#bf', f); } }
  playLoop('l6in', 4, t => inScene(it, t), 1); };
const IN_ITEMS = () => [
  bk6('q32', 'Sum to infinity of 10, −8, 6.4, …'), bk6('q33', '1 + 1/3 + 1/9 + … to infinity'), bk6('q34', '0.3444… as a fraction'), bk6('q35', '0.47373… as a fraction'),
  bk6('q42', 'Ball from 90 ft: total distance'), bk6('q43', 'Ball from 90 ft: up to the 3rd landing'), bk6('q44', 'Superball from 80 m'), bk6('q45', 'Pendulum: total distance'), bk6('q47', 'Multiplier effect (Book Q30)'),
  it6('Bank deposits multiplier', 'Commerce', 'A bank keeps 20% of each deposit and lends out 80%, which comes back as new deposits again and again. Starting with a ₹10,000 deposit, find the total deposits created.', {tp:'sinf', a:10000, r:0.8}, 'This is the money multiplier (Economics): total deposits = first deposit ÷ reserve ratio = 10,000 ÷ 0.2.'),
  it6('Government spending multiplier', 'Commerce', 'The government spends ₹1,000 crore; people spend 75% of every extra rupee they receive. Find the total spending generated (₹ crore), counting the first ₹1,000 crore.', {tp:'sinf', a:1000, r:0.75}, 'Income multiplier = 1/(1 − MPC) = 4: every rupee of new spending creates ₹4 of total spending.'),
  it6('A film\'s total box-office', 'Commerce', 'A film earns ₹40 crore in week 1, and each week it earns 60% of the week before. If it ran forever, what would it earn in total (₹ crore)?', {tp:'sinf', a:40, r:0.6}, 'Distributors use the infinite-G.P. ceiling (₹100 crore here) to judge whether to keep screens running.'),
  it6('0.2727… as a price fraction', 'Commerce', 'A unit price works out to ₹0.2727… per gram (27 repeating). Write it as a fraction.', {tp:'recur', lead:'', rep:'27'}, 'Exact fractions avoid rounding errors when the price is multiplied by large quantities.'),
  it6('1 + 3/2 + 9/4 + … to infinity?', 'Exam', 'Find the sum to infinity of 1 + 3/2 + 9/4 + …, if it exists.', {tp:'sinf', a:1, r:1.5}),
];
function inGen(){ return fromGen6(Math.random() < .75 ? GEN6.inf() : (() => { const h = pick([60, 100, 120, 160, 240]), f = pick([0.5, 0.25, 0.6, 0.75, 0.8]); return {q:`A ball is dropped from ${h} m and rebounds ${fr(f)} of its height each time. Find the total distance before it rests.`, tpl:T6.bounce, p:{h, f}}; })()); }

/* =============== wire the new panels into the existing tabs (add, never remove) =============== */
function up6(tab, nth, html){ const r0 = R6[tab]; R6[tab] = () => { const h = r0(); let i = -1; for (let k = 0; k <= nth; k++){ i = h.indexOf('</section>', i + 1); if (i < 0) return h + html(); } i += 10; return h.slice(0, i) + html() + h.slice(i); }; }
up6('detect', 0, () => watch6('l6dt', 'Watch it: subtract above, divide below', 'The terms appear, then the differences (arcs above) and the ratios (arcs below). Whichever row is constant names the sequence; then the next term follows.', 'differences, then ratios', DT_ITEMS, dtGen, dtLoad) + biz6([
  ['Simple vs compound interest', 'SI amounts go up by the same rupees (A.P.); CI amounts go up by the same percentage (G.P.). Spotting which one a bank uses tells you how fast money grows.'],
  ['Reading business data', 'Sales up by ₹5,000 every month is linear (A.P.); sales up 5% every month is exponential (G.P.). The two forecasts split apart fast.'],
  ['Depreciation methods', 'Straight-line depreciation gives an A.P. of book values; written-down value gives a G.P. (Accountancy Ch 15).']]));
up6('ap', 0, () => watch6('l6ap', 'Watch it: the A.P. builds up, then pairs up', 'Each bar is d more than the last. For a sum, the reversed copy is stacked on top: every column reaches a + l, so two copies make a rectangle n × (a + l).', 'terms, then Gauss\'s pairing', AP_ITEMS, () => fromGen6(GEN6.ap()), apLoad) + biz6([
  ['Salary scales', 'A fixed annual increment makes pay an A.P.: aₙ gives the salary in year n and Sₙ the total pay bill.'],
  ['Instalments and EMIs', 'Step-up instalments and the interest part of a loan with equal principal repayments change by a fixed amount: their totals are A.P. sums.'],
  ['Straight-line depreciation', 'Book value falls by the same amount every year: an A.P. with negative d.']]));
up6('gp', 0, () => watch6('l6gp', 'Watch it: multiply, multiply, multiply', 'Each bar is r times the previous one. For sums the orange line is the running total. r > 1 explodes, 0 < r < 1 fades, negative r flips the sign each time.', 'terms grow by ×r', GP_ITEMS, gpGen, gpLoad) + biz6([
  ['Compound interest', 'P(1 + R/100)ⁿ is the nth step of a G.P.; every bank deposit, loan and SIP projection uses it (Ch 13).'],
  ['Depreciation (WDV)', 'A fixed percentage written off each year gives book values in G.P. with r = 1 − R/100.'],
  ['Viral growth', 'Referrals, app downloads and chain marketing grow geometrically; the G.P. sum is the total reach.']]));
up6('means', 0, () => watch6('l6mn', 'Watch it: equal steps or equal ratios', 'A.M.s split the gap into equal steps (+d). G.M.s split it into equal ratios (×r). For two numbers, the semicircle shows why the A.M. (radius) is never less than the G.M. (half-chord).', 'means appear one by one', MN_ITEMS, mnGen, mnLoad) + biz6([
  ['Average growth rate', 'Sales up 10% one year and 40% the next: the average growth factor is the G.M. √(1.1 × 1.4), not the A.M. This is how CAGR works.'],
  ['Equal-step plans', 'Rent, fees or targets that rise by equal rupee steps between two values are arithmetic means.'],
  ['A.M. ≥ G.M. in finance', 'The average of returns (A.M.) always overstates the steady growth rate (G.M.) when returns vary. Fund reports show both.']]));
up6('inf', 0, () => watch6('l6in', 'Watch it: running totals climb to a ceiling', 'Each point is the total so far. When |r| < 1 the points rise (or zig-zag) and settle at the dashed ceiling a/(1 − r). When |r| ≥ 1 they never settle.', 'running totals', IN_ITEMS, inGen, inLoad) + biz6([
  ['The multiplier effect', 'New spending is re-spent again and again (MPC each round): total = first amount ÷ (1 − MPC). Used in Economics and budget speeches.'],
  ['Money creation by banks', 'Deposits re-lent at 80% create total deposits of 1/0.2 = 5 times the first deposit.'],
  ['Perpetual income', 'A payment that shrinks by a fixed fraction each period (or is discounted each year) has a finite total value: the infinite G.P. sum.']]));
