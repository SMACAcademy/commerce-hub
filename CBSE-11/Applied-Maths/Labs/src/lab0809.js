/* ================= Chapters 8–9 · Combinatorics & Probability ================= */
const fact = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
const nPr = (n, r) => r < 0 || r > n ? 0 : fact(n) / fact(n - r);
const nCr = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let c = 1; for (let i = 1; i <= r; i++) c = c * (n - r + i) / i; return Math.round(c); };
const I = x => fmt(x, 0);
const P_ = (n, r) => `<sup>${n}</sup>P<sub>${r}</sub>`;
const C_ = (n, r) => `<sup>${n}</sup>C<sub>${r}</sub>`;
const prodStr = (a, b) => { const t = []; for (let i = a; i >= b; i--) t.push(i); return t.join(' × '); };
const VOW = 'AEIOU';
const cnt = w => { const m = {}; for (const ch of w) m[ch] = (m[ch] || 0) + 1; return m; };
const multi = arr => { const m = cnt(arr); return fact(arr.length) / Object.values(m).reduce((p, c) => p * fact(c), 1); };
const repStr = arr => { const r = Object.entries(cnt(arr)).filter(([, c]) => c > 1); return r.length ? r.map(([k, c]) => `${k}×${c}`).join(', ') : 'none'; };
const divStr = arr => { const r = Object.entries(cnt(arr)).filter(([, c]) => c > 1); return r.length ? r.map(([, c]) => c + '!').join(' ') : ''; };
const mStr = arr => divStr(arr) ? F(arr.length + '!', divStr(arr)) : arr.length + '!';
const pf = (x, dec) => dec ? fmt(x, 4) : frBoth(x);
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const frac = (a, b) => { const g = gcd(a, b) || 1; return b / g === 1 ? I(a / g) : `${I(a / g)}/${I(b / g)}`; };
const boxRow = bx => `<span class="boxes">${bx.map(([lab, n]) => `<span class="bx"><b>${n}</b><small>${lab}</small></span>`).join('<i>×</i>')}</span>`;

/* ---------- counting templates ---------- */
const T8 = {
  custom(o){ return o; },
  npr({n, r, ctx, what = 'arrangements'}){
    const v = nPr(n, r);
    return {given:[`n = ${n} different objects`, `r = ${r} places`, 'Order matters, no repetition'], find:`number of ${what}`,
      steps:[ctx || `Order matters (each arrangement is different) and nothing repeats ⇒ permutation.`, `${P_(n, r)} = ${F(n + '!', `(${n} − ${r})!`)} = ${prodStr(n, n - r + 1)}${r === n ? ' = ' + n + '!' : ''}`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  ncr({n, r, ctx, what = 'selections'}){
    const v = nCr(n, r), rr = Math.min(r, n - r);
    return {given:[`n = ${n}`, `choose r = ${r}`, 'Order does not matter'], find:`number of ${what}`,
      steps:[ctx || `Only the group matters, not the order ⇒ combination.`, `${C_(n, r)} = ${F(n + '!', `${r}! (${n - r})!`)}${rr !== r ? ` = ${C_(n, rr)} (since ${C_(n, r)} = ${C_(n, n - r)})` : ''}`, rr ? `= ${F(prodStr(n, n - rr + 1), prodStr(rr, 1))} = ${I(v)}` : `= 1`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  boxes({bx, ctx, minus, find}){
    const tot = bx.reduce((p, [, n]) => p * n, 1), v = minus ? tot - minus[1] : tot;
    return {given:bx.map(([l, n]) => `${l}: ${n} choices`), find:find || 'number of ways',
      steps:[ctx, `Box method (fill the most restricted box first): ${boxRow(bx)}`, `Rule of product: ${bx.map(b => b[1]).join(' × ')} = ${I(tot)}`].concat(minus ? [`Remove the forbidden case(s): ${minus[0]} = ${I(minus[1])} ⇒ ${I(tot)} − ${I(minus[1])} = ${I(v)}`] : []).concat([`Answer: <b>${I(v)}</b>`]),
      ans:v, ansText:I(v)};
  },
  cases({cs, ctx, find}){
    const v = cs.reduce((s, c) => s + c[2], 0);
    return {given:['Split into cases that cannot happen together (OR ⇒ add)'], find:find || 'total',
      steps:[ctx].concat(cs.map(([lab, w, val]) => `${lab}: ${w} = ${I(val)}`)).concat([`Rule of sum: ${cs.map(c => I(c[2])).join(' + ')} = ${I(v)}`, `Answer: <b>${I(v)}</b>`]),
      ans:v, ansText:I(v)};
  },
  word({w}){
    const a = [...w], v = multi(a);
    return {given:[`Word ${w}: ${a.length} letters`, `Repeated: ${repStr(a)}`], find:'number of arrangements of all the letters',
      steps:[`Count the letters: ${Object.entries(cnt(a)).map(([k, c]) => `${k}${c > 1 ? `×${c}` : ''}`).join(', ')} ⇒ n = ${a.length}`, divStr(a) ? `Identical letters: swapping them gives no new word ⇒ divide by ${divStr(a)}` : 'All letters are different ⇒ n!', `${mStr(a)} = ${F(I(fact(a.length)), divStr(a) ? I(fact(a.length) / v) : '1')}`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  together({w}){
    const a = [...w], vo = a.filter(c => VOW.includes(c)), co = a.filter(c => !VOW.includes(c)), units = co.length + 1;
    const out = multi(co.concat(['■'])), inn = multi(vo), v = out * inn;
    return {given:[`Word ${w}`, `Vowels: ${vo.join(', ')}`, `Consonants: ${co.join(', ')}`], find:'arrangements with all vowels together',
      steps:[`Glue the vowels into ONE block [${vo.join('')}]. Units to arrange: block + ${co.length} consonants = ${units}`, `Arrange the units: ${mStr(co.concat(['■']))} = ${I(out)}`, `Arrange inside the block: ${mStr(vo)} = ${I(inn)}`, `Product: ${I(out)} × ${I(inn)} = ${I(v)}`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  never({w}){
    const a = [...w], vo = a.filter(c => VOW.includes(c)), co = a.filter(c => !VOW.includes(c)), tot = multi(a), tg = multi(co.concat(['■'])) * multi(vo), v = tot - tg;
    return {given:[`Word ${w}`, `Vowels: ${vo.join(', ')}`], find:'arrangements in which the vowels are NOT all together',
      steps:[`"Not all together" = total − all together (complement).`, `Total = ${mStr(a)} = ${I(tot)}`, `All vowels together (block method) = ${I(tg)}`, `${I(tot)} − ${I(tg)} = ${I(v)}`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  noTwo({w}){
    const a = [...w], vo = a.filter(c => VOW.includes(c)), co = a.filter(c => !VOW.includes(c)), g = co.length + 1;
    const ca = multi(co), pick = nCr(g, vo.length), va = multi(vo), v = ca * pick * va;
    return {given:[`Word ${w}`, `Vowels: ${vo.join(', ')} (${vo.length})`, `Consonants: ${co.join(', ')} (${co.length})`], find:'arrangements with no two vowels together',
      steps:[`Gap method: arrange the consonants first: ${mStr(co)} = ${I(ca)}`, `They create ${g} gaps: _ ${co.map(() => 'C').join(' _ ')} _`, `Choose ${vo.length} of the ${g} gaps: ${C_(g, vo.length)} = ${I(pick)}; arrange the vowels in them: ${mStr(vo)} = ${I(va)}`, `${I(ca)} × ${I(pick)} × ${I(va)} = ${I(v)}`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  begin({w, L, notEnd}){
    const a = [...w], rest = a.slice(); rest.splice(rest.indexOf(L), 1); const b = multi(rest);
    let v = b, st = [`Fix ${L} in the first place; arrange the other ${rest.length} letters: ${mStr(rest)} = ${I(b)}`];
    if (notEnd){ const r2 = rest.slice(); r2.splice(r2.indexOf(notEnd), 1); const e = multi(r2); v = b - e; st.push(`Begin with ${L} AND end with ${notEnd}: fix both, arrange ${r2.length}: ${mStr(r2)} = ${I(e)}`, `Begin with ${L} but not end with ${notEnd} = ${I(b)} − ${I(e)} = ${I(v)}`); }
    return {given:[`Word ${w}`], find:`arrangements beginning with ${L}${notEnd ? ` but not ending with ${notEnd}` : ''}`, steps:st.concat([`Answer: <b>${I(v)}</b>`]), ans:v, ansText:I(v)};
  },
  rank({w}){
    let rem = [...w], tot = 0; const st = [`Letters in alphabetical order: ${[...w].sort().join(', ')}. Count the words that come BEFORE ${w}.`];
    [...w].forEach((ch, i) => {
      const smaller = [...new Set(rem)].filter(c => c < ch).sort();
      if (smaller.length){ const parts = smaller.map(s => { const r2 = rem.slice(); r2.splice(r2.indexOf(s), 1); return [s, multi(r2)]; }); const sub = parts.reduce((s, p) => s + p[1], 0); tot += sub;
        st.push(`Place ${i + 1}: ${w.slice(0, i)}<b>${smaller.join('/')}</b>… (smaller than ${ch}): ${parts.map(p => `${w.slice(0, i)}${p[0]}… ${I(p[1])}`).join(' + ')} = ${I(sub)}`); }
      rem.splice(rem.indexOf(ch), 1);
    });
    st.push(`Words before ${w} = ${I(tot)} ⇒ rank = ${I(tot)} + 1 = ${I(tot + 1)}`, `Answer: <b>${I(tot + 1)}</b>`);
    return {given:[`Word ${w}`, 'All arrangements listed as in a dictionary'], find:`rank of ${w}`, steps:st, ans:tot + 1, ansText:I(tot + 1), ph:'rank'};
  },
  paths({R, U}){
    const v = nCr(R + U, R);
    return {given:[`${R} steps right (→)`, `${U} steps up (↑)`], find:'number of shortest paths',
      steps:[`Every path is an arrangement of ${R} identical → and ${U} identical ↑ (e.g. ${'→'.repeat(Math.min(R, 3))}↑${'→'.repeat(Math.max(0, R - 3))}${'↑'.repeat(U - 1)}).`, `${R + U} symbols with ${R} alike and ${U} alike: ${F(`${R + U}!`, `${R}! ${U}!`)}`, `= ${C_(R + U, U)} = ${I(v)}`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  geo({n, m = 0, ask}){
    if (ask === 'lines'){ const v = nCr(n, 2) - (m ? nCr(m, 2) - 1 : 0);
      return {given:[`${n} points`, m ? `${m} of them collinear` : 'no 3 collinear'], find:'number of straight lines',
        steps:[`Each pair of points gives a line: ${C_(n, 2)} = ${I(nCr(n, 2))}`].concat(m ? [`But the ${m} collinear points give only ONE line, not ${C_(m, 2)} = ${nCr(m, 2)}: subtract ${nCr(m, 2)}, add 1`, `${I(nCr(n, 2))} − ${nCr(m, 2)} + 1 = ${I(v)}`] : []).concat([`Answer: <b>${I(v)}</b>`]), ans:v, ansText:I(v)}; }
    const v = nCr(n, 3) - nCr(m, 3);
    return {given:[`${n} points`, m ? `${m} of them collinear` : 'no 3 collinear'], find:'number of triangles',
      steps:[`Any 3 non-collinear points form a triangle: ${C_(n, 3)} = ${I(nCr(n, 3))}`].concat(m ? [`3 points chosen from the ${m} collinear ones make NO triangle: subtract ${C_(m, 3)} = ${nCr(m, 3)}`, `${I(nCr(n, 3))} − ${nCr(m, 3)} = ${I(v)}`] : []).concat([`Answer: <b>${I(v)}</b>`]), ans:v, ansText:I(v)};
  },
  diag({n}){ const v = n * (n - 3) / 2;
    return {given:[`Polygon with ${n} sides (${n} vertices)`], find:'number of diagonals', steps:[`Joining any 2 vertices: ${C_(n, 2)} = ${nCr(n, 2)} segments`, `${n} of these are sides, not diagonals`, `Diagonals = ${nCr(n, 2)} − ${n} = ${F('n(n − 3)', 2)} = ${I(v)}`, `Answer: <b>${I(v)}</b>`], ans:v, ansText:I(v)}; },
  crep({n, r, ctx}){ const v = nCr(n + r - 1, r);
    return {given:[`n = ${n} types (unlimited supply)`, `r = ${r} items chosen`], find:'number of different selections',
      steps:[ctx || 'Only HOW MANY of each type matters, and types can repeat ⇒ combination with repetition.', `Formula: ${C_('n + r − 1', 'r')} = ${C_(n + r - 1, r)}`, `Picture it as ${r} stars and ${n - 1} bars: arrange ${n + r - 1} symbols ⇒ ${C_(n + r - 1, r)} = ${I(v)}`, `Answer: <b>${I(v)}</b>`],
      ans:v, ansText:I(v)};
  },
  groups({parts, arrange, ctx}){
    const sel = parts.reduce((p, [n, r]) => p * nCr(n, r), 1), k = parts.reduce((s, p) => s + p[1], 0), v = sel * (arrange ? fact(k) : 1);
    return {given:parts.map(([n, r, l]) => `${r} from ${n} ${l}`), find:arrange ? 'number of arrangements' : 'number of selections',
      steps:[ctx || 'Select from each group (AND ⇒ multiply).', `Select: ${parts.map(([n, r]) => C_(n, r)).join(' × ')} = ${parts.map(([n, r]) => I(nCr(n, r))).join(' × ')} = ${I(sel)}`].concat(arrange ? [`Then ARRANGE the ${k} chosen objects: ${k}! = ${I(fact(k))} each ⇒ ${I(sel)} × ${I(fact(k))} = ${I(v)}`] : []).concat([`Answer: <b>${I(v)}</b>`]),
      ans:v, ansText:I(v)};
  },
  /* ---------- probability templates ---------- */
  prob({fav, tot, S, E, ctx, list}){
    const v = fav / tot;
    return {given:[`Sample space: ${S}`, `Event: ${E}`], find:'P(E)',
      steps:[ctx || 'All outcomes are equally likely ⇒ classical probability.', `n(S) = ${I(tot)}`, `n(E) = ${I(fav)}${list ? ': ' + list : ''}`, `P(E) = ${F('n(E)', 'n(S)')} = ${F(I(fav), I(tot))} = ${frac(fav, tot)}`, `Answer: <b>${frac(fav, tot)}</b>`],
      ans:v, ansText:frac(fav, tot), ph:'a/b'};
  },
  venn({a, b, ab, un, dec, N, ask, A = 'A', B = 'B'}){
    const cnts = N != null, P = x => cnts ? x / N : x, sh = x => cnts ? I(x) : (dec ? fmt(x, 4) : fr(x));
    const st = [];
    if (ab == null){ ab = a + b - un; st.push(`Addition rule: n(${A} ∩ ${B}) = n(${A}) + n(${B}) − n(${A} ∪ ${B}) = ${sh(a)} + ${sh(b)} − ${sh(un)} = ${sh(ab)}`.replace(/n\(/g, cnts ? 'n(' : 'P(')); }
    if (un == null) un = a + b - ab;
    const nn = (cnts ? N : 1) - un, oA = a - ab, oB = b - ab, Pn = cnts ? 'n' : 'P';
    st.push(`Fill the Venn diagram: both = ${sh(ab)}; only ${A} = ${sh(a)} − ${sh(ab)} = ${sh(oA)}; only ${B} = ${sh(b)} − ${sh(ab)} = ${sh(oB)}`);
    let v, f, line;
    const fin = x => cnts && ask !== 'AgB' && ask !== 'BgA' ? `${F(I(x), I(N))} = ${dec ? fmt(x / N, 4) : frac(x, N)}` : null;
    if (ask === 'union'){ v = P(un); line = `${Pn}(${A} ∪ ${B}) = ${sh(a)} + ${sh(b)} − ${sh(ab)} = ${sh(un)}`; f = `P(${A} ∪ ${B})`; }
    if (ask === 'both'){ v = P(ab); line = `${Pn}(${A} ∩ ${B}) = ${sh(ab)}`; f = `P(${A} ∩ ${B})`; }
    if (ask === 'onlyA'){ v = P(oA); line = `Only ${A} = ${sh(a)} − ${sh(ab)} = ${sh(oA)}`; f = `P(only ${A})`; }
    if (ask === 'exactly'){ v = P(oA + oB); line = `Exactly one = only ${A} + only ${B} = ${sh(oA)} + ${sh(oB)} = ${sh(oA + oB)}`; f = 'P(exactly one)'; }
    if (ask === 'neither'){ v = P(nn); line = `Neither = ${cnts ? N : 1} − ${Pn}(${A} ∪ ${B}) = ${cnts ? N : 1} − ${sh(un)} = ${sh(nn)}`; f = 'P(neither)'; }
    if (ask === 'AgB'){ v = ab / b; line = `P(${A}|${B}) = ${F(`${Pn}(${A} ∩ ${B})`, `${Pn}(${B})`)} = ${F(sh(ab), sh(b))} = ${dec ? fmt(v, 4) : fr(v)}`; f = `P(${A}|${B})`; }
    if (ask === 'BgA'){ v = ab / a; line = `P(${B}|${A}) = ${F(`${Pn}(${A} ∩ ${B})`, `${Pn}(${A})`)} = ${F(sh(ab), sh(a))} = ${dec ? fmt(v, 4) : fr(v)}`; f = `P(${B}|${A})`; }
    st.push(line); const fn = fin(ask === 'union' ? un : ask === 'both' ? ab : ask === 'onlyA' ? oA : ask === 'exactly' ? oA + oB : nn); if (fn) st.push(`Divide by the total: ${fn}`);
    const at = dec ? fmt(v, 4) : fr(v); st.push(`Answer: <b>${at}</b>`);
    return {given:[`${Pn}(${A}) = ${sh(a)}`, `${Pn}(${B}) = ${sh(b)}`, ab != null ? `${Pn}(${A} ∩ ${B}) = ${sh(ab)}` : '', cnts ? `Total = ${N}` : ''].filter(Boolean), find:f, steps:st, ans:v, ansText:at};
  },
  indep({pa, pb, ask, A = 'A', B = 'B'}){
    const both = pa * pb, none = (1 - pa) * (1 - pb), v = ask === 'both' ? both : ask === 'none' ? none : 1 - none;
    const st = [`${A} and ${B} are independent ⇒ multiply: P(${A} ∩ ${B}) = P(${A})·P(${B})`];
    if (ask === 'both') st.push(`P(both) = ${fmt(pa, 4)} × ${fmt(pb, 4)} = ${fmt(both, 4)}`);
    else { st.push(`Complements are independent too: P(${A}′) = ${fmt(1 - pa, 4)}, P(${B}′) = ${fmt(1 - pb, 4)}`, `P(neither) = ${fmt(1 - pa, 4)} × ${fmt(1 - pb, 4)} = ${fmt(none, 4)}`); if (ask === 'atleast') st.push(`P(at least one) = 1 − P(neither) = 1 − ${fmt(none, 4)} = ${fmt(v, 4)}`); }
    st.push(`Answer: <b>${fmt(v, 4)}</b>`);
    return {given:[`P(${A}) = ${fmt(pa, 4)}`, `P(${B}) = ${fmt(pb, 4)}`, 'independent'], find:ask === 'both' ? 'P(both)' : ask === 'none' ? 'P(neither)' : 'P(at least one)', steps:st, ans:v, ansText:fmt(v, 4)};
  },
  draw2({r, b, rl = 'red', bl = 'blue', rep, ask}){
    const n = r + b, n2 = rep ? n : n - 1, st = [`${rep ? 'WITH replacement: the bag is the same for the 2nd draw (independent).' : 'WITHOUT replacement: after the 1st draw one ball is gone, so the 2nd draw has ' + n2 + ' balls (dependent).'}`];
    let v;
    if (ask === 'rr'){ const r2 = rep ? r : r - 1; v = r / n * r2 / n2; st.push(`P(1st ${rl}) = ${F(r, n)}; P(2nd ${rl} | 1st ${rl}) = ${F(r2, n2)}`, `P(both ${rl}) = ${F(r, n)} × ${F(r2, n2)} = ${frac(r * r2, n * n2)}`); if (!rep) st.push(`Check with combinations: ${C_(r, 2)}/${C_(n, 2)} = ${nCr(r, 2)}/${nCr(n, 2)} = ${frac(nCr(r, 2), nCr(n, 2))} ✓`); }
    if (ask === 'rb'){ v = r / n * b / n2 + b / n * r / n2; st.push(`Two orders: ${rl} then ${bl} OR ${bl} then ${rl}`, `${F(r, n)} × ${F(b, n2)} + ${F(b, n)} × ${F(r, n2)} = ${frac(2 * r * b, n * n2)}`); }
    if (ask === 'atleast'){ const b2 = rep ? b : b - 1; v = 1 - b / n * b2 / n2; st.push(`"At least one ${rl}" = 1 − P(no ${rl}) = 1 − P(both ${bl})`, `P(both ${bl}) = ${F(b, n)} × ${F(b2, n2)} = ${frac(b * b2, n * n2)}`, `1 − ${frac(b * b2, n * n2)} = ${frac(n * n2 - b * b2, n * n2)}`); }
    const at = ask === 'rr' ? frac(r * (rep ? r : r - 1), n * n2) : ask === 'rb' ? frac(2 * r * b, n * n2) : frac(n * n2 - b * (rep ? b : b - 1), n * n2);
    st.push(`Answer: <b>${at}</b>`);
    return {given:[`${r} ${rl}, ${b} ${bl}`, `2 drawn ${rep ? 'with' : 'without'} replacement`], find:ask === 'rr' ? `P(both ${rl})` : ask === 'rb' ? `P(one of each)` : `P(at least one ${rl})`, steps:st, ans:v, ansText:at, ph:'a/b'};
  },
};

/* ---------- worked examples ---------- */
const EX8 = [
 {id:'f1', topic:'fact', src:'Book', q:'Evaluate 7! − 5!.', tpl:T8.custom, p:{given:['7! − 5!'], find:'value', ans:4920, ansText:'4920', steps:['Write 7! in terms of 5!: 7! = 7 × 6 × 5!', '7! − 5! = 42 × 5! − 5! = (42 − 1) × 5!', '= 41 × 120', 'Answer: <b>4920</b> (trap: it is NOT 2!)']}},
 {id:'f2', topic:'fact', src:'Book', q:'Evaluate 13!/(2! 11!).', tpl:T8.custom, p:{given:['13!/(2! 11!)'], find:'value', ans:78, ansText:'78', steps:['Cancel the bigger factorial first: 13! = 13 × 12 × 11!', '13!/(2! 11!) = (13 × 12)/2', 'Answer: <b>78</b> (this is ¹³C₂)']}},
 {id:'f3', topic:'fact', src:'Book', q:'If 1/9! + 1/10! = x/11!, find x.', tpl:T8.custom, p:{given:['1/9! + 1/10! = x/11!'], find:'x', ph:'x', ans:121, ansText:'121', steps:['Multiply both sides by 11!', 'x = 11!/9! + 11!/10!', '= 11 × 10 + 11 = 110 + 11', 'Answer: <b>x = 121</b>']}},
 {id:'f4', topic:'fact', src:'Book', q:'Find n if (n + 1)! = 20 (n − 1)!.', tpl:T8.custom, p:{given:['(n + 1)! = 20(n − 1)!'], find:'n', ph:'n', ans:4, ansText:'4', steps:['(n + 1)! = (n + 1) · n · (n − 1)!', 'Cancel (n − 1)!: (n + 1)n = 20', '20 = 5 × 4 (two consecutive numbers) ⇒ n + 1 = 5', 'Answer: <b>n = 4</b> (n = −5 is rejected: factorials need n ≥ 0)']}},
 {id:'f5', topic:'fact', src:'Book', q:'Find the LCM of 5!, 6! and 7!.', tpl:T8.custom, p:{given:['5!, 6!, 7!'], find:'LCM', ans:5040, ansText:'5040', steps:['6! = 6 × 5! and 7! = 7 × 6!: each one divides the next', 'So 7! is a multiple of all three, and the smallest such', 'Answer: <b>7! = 5040</b>']}},
 {id:'f6', topic:'fact', src:'Book', q:'Find n if ⁿP₄ = 20 · ⁿP₂ (n > 4).', tpl:T8.custom, p:{given:['ⁿP₄ = 20 ⁿP₂'], find:'n', ph:'n', ans:7, ansText:'7', steps:[`${F('n!', '(n − 4)!')} = 20 · ${F('n!', '(n − 2)!')}`, '(n − 2)! / (n − 4)! = 20 ⇒ (n − 2)(n − 3) = 20', '20 = 5 × 4 ⇒ n − 2 = 5', 'Answer: <b>n = 7</b>']}},
 {id:'f7', topic:'fact', src:'Book', q:'Find r if ⁵Pᵣ = 2 · ⁶Pᵣ₋₁.', tpl:T8.custom, p:{given:['⁵Pᵣ = 2 · ⁶Pᵣ₋₁'], find:'r', ph:'r', ans:3, ansText:'3', steps:[`${F('5!', '(5 − r)!')} = 2 · ${F('6!', '(7 − r)!')}`, '(7 − r)! / (5 − r)! = 2 × 6 = 12 ⇒ (7 − r)(6 − r) = 12', 'r² − 13r + 30 = 0 ⇒ (r − 10)(r − 3) = 0', 'r = 10 is rejected because r ≤ 5', 'Answer: <b>r = 3</b>']}},
 {id:'f8', topic:'fact', src:'Book', q:'If n × ¹⁹C₄ = ¹⁹P₄, find n.', tpl:T8.custom, p:{given:['n · ¹⁹C₄ = ¹⁹P₄'], find:'n', ph:'n', ans:24, ansText:'24', steps:['Key link: ⁿPᵣ = ⁿCᵣ × r!', '¹⁹P₄ = ¹⁹C₄ × 4!', 'So n = 4!', 'Answer: <b>n = 24</b>']}},
 {id:'f9', topic:'fact', src:'Book', q:'ⁿC₄ = ⁿC₇. Find n. (Also: ¹⁸Cᵣ = ¹⁸Cᵣ₊₂ ⇒ find ʳC₅ — try it.)', tpl:T8.custom, p:{given:['ⁿC₄ = ⁿC₇'], find:'n', ph:'n', ans:11, ansText:'11', steps:['ⁿCₐ = ⁿC_b ⇒ a = b or a + b = n', '4 ≠ 7 ⇒ n = 4 + 7', 'n = 11', 'Bonus: r + r + 2 = 18 ⇒ r = 8 ⇒ ⁸C₅ = ⁸C₃ = 56', 'Answer: <b>n = 11</b>']}},
 {id:'b1', topic:'fpc', src:'Book', q:'Licence plates: 3 letters (first letter fixed as D) then 4 digits; the digit block 0000 is not allowed. How many plates?', tpl:T8.boxes, p:{ctx:'Stages one after another (letter AND letter AND digits) ⇒ multiply.', bx:[['D', 1], ['letter', 26], ['letter', 26], ['digit', 10], ['digit', 10], ['digit', 10], ['digit', 10]], minus:['plates ending 0000: 1 × 26 × 26 × 1', 676], find:'number of plates'}},
 {id:'b2', topic:'fpc', src:'Book', q:'How many 3-digit numbers can be made from 0, 1, 3, 5, 8 without repetition?', tpl:T8.boxes, p:{ctx:'Hundreds place cannot be 0 ⇒ fill it first (4 ways). Then 0 is allowed, but one digit is used up.', bx:[['hundreds (not 0)', 4], ['tens', 4], ['units', 3]]}},
 {id:'b3', topic:'fpc', src:'Book', q:'Same digits 0, 1, 3, 5, 8 with repetition allowed: how many 3-digit numbers?', tpl:T8.boxes, p:{ctx:'Repetition allowed ⇒ every place except the first has all 5 digits.', bx:[['hundreds (not 0)', 4], ['tens', 5], ['units', 5]]}},
 {id:'b4', topic:'fpc', src:'Book', q:'How many signals can be made by arranging at least 4 of 5 different flags on a vertical staff?', tpl:T8.cases, p:{ctx:'"At least 4" ⇒ 4 flags OR 5 flags: add the cases.', cs:[['4 flags', '5 × 4 × 3 × 2', 120], ['5 flags', '5 × 4 × 3 × 2 × 1', 120]]}},
 {id:'b5', topic:'fpc', src:'Book', q:'5-digit numbers from 0, 2, 3, 4, 5 (no repetition). How many are divisible by 5?', tpl:T8.cases, p:{ctx:'Divisible by 5 ⇒ last digit 0 or 5. Fill the LAST box first, then the first box (not 0).', cs:[['Ending in 0', 'the other 4 digits in 4! ways', 24], ['Ending in 5', 'first box 3 ways (not 0, not 5) × 3!', 18]]}},
 {id:'b6', topic:'fpc', src:'Book', q:'How many numbers between 100 and 1000 have 7 in the units place?', tpl:T8.boxes, p:{ctx:'3-digit numbers; repetition allowed; units fixed as 7.', bx:[['hundreds (1–9)', 9], ['tens (0–9)', 10], ['units = 7', 1]]}},
 {id:'b7', topic:'fpc', src:'Case study', q:'An investor can choose from 3 private companies, 5 mutual-fund schemes and 2 banks. In how many ways can she invest in TWO entities of DIFFERENT types?', tpl:T8.cases, p:{ctx:'Pick the pair of types first (each is AND inside, then OR between pairs).', cs:[['Company & MF', '3 × 5', 15], ['MF & Bank', '5 × 2', 10], ['Company & Bank', '3 × 2', 6]]}},
 {id:'b8', topic:'fpc', src:'Book', q:'How many 4-digit numbers have every digit even, with no repetition?', tpl:T8.boxes, p:{ctx:'Even digits: 0, 2, 4, 6, 8. Thousands place cannot be 0.', bx:[['thousands (2,4,6,8)', 4], ['hundreds', 4], ['tens', 3], ['units', 2]]}},
 {id:'p1', topic:'perm', src:'Book', q:'How many 4-digit numbers can be formed using the digits 1 to 9 without repetition?', tpl:T8.npr, p:{n:9, r:4, what:'numbers', ctx:'Digits in different places make different numbers (order matters); no 0 to worry about.'}},
 {id:'p2', topic:'perm', src:'Book', q:'How many words (with or without meaning) can be made from all the letters of EQUATION?', tpl:T8.word, p:{w:'EQUATION'}},
 {id:'p3', topic:'perm', src:'Book', q:'SUNDAY: how many arrangements begin with S but do not end with Y?', tpl:T8.begin, p:{w:'SUNDAY', L:'S', notEnd:'Y'}},
 {id:'p4', topic:'perm', src:'Book', q:'FRAGILE: in how many arrangements are all the vowels together?', tpl:T8.together, p:{w:'FRAGILE'}},
 {id:'p5', topic:'perm', src:'Book', q:'FRAGILE: in how many arrangements are the vowels never all together?', tpl:T8.never, p:{w:'FRAGILE'}},
 {id:'p6', topic:'perm', src:'Book', q:'FRAGILE: in how many arrangements do the vowels occupy only the even places?', tpl:T8.custom, p:{given:['7 places; even places 2, 4, 6', 'Vowels A, I, E; consonants F, R, G, L'], find:'arrangements', ans:144, ansText:'144', steps:['There are exactly 3 even places for the 3 vowels: 3! = 6 ways', 'The 4 consonants fill the 4 odd places: 4! = 24 ways', '6 × 24 = 144', 'Answer: <b>144</b> (odd places instead: ⁴P₃ × 4! = 576)']}},
 {id:'p7', topic:'perm', src:'Book', q:'6 brothers and 4 sisters stand in a row for a photo. In how many ways can no two sisters stand together?', tpl:T8.custom, p:{given:['6 brothers, 4 sisters', 'no two sisters adjacent'], find:'arrangements', ans:604800, ansText:'6,04,800', steps:['Gap method: arrange the brothers first: 6! = 720', 'They create 7 gaps: _ B _ B _ B _ B _ B _ B _', 'Put the 4 sisters in 4 different gaps (order matters): ⁷P₄ = 7 × 6 × 5 × 4 = 840', '720 × 840 = 6,04,800', 'Answer: <b>6,04,800</b> (all sisters together would be 7! × 4! = 1,20,960)']}},
 {id:'p8', topic:'perm', src:'Book', q:'LAUGHTER: in how many arrangements are no two vowels together?', tpl:T8.noTwo, p:{w:'LAUGHTER'}},
 {id:'p9', topic:'perm', src:'Book', q:'How many arrangements of the letters of MATHEMATICS are there?', tpl:T8.word, p:{w:'MATHEMATICS'}},
 {id:'p10', topic:'perm', src:'Book', q:'How many arrangements of ASSASSINATION are there?', tpl:T8.word, p:{w:'ASSASSINATION'}},
 {id:'p11', topic:'perm', src:'Book', q:'ASSASSINATION: in how many arrangements are all four S\'s together?', tpl:T8.custom, p:{given:['A×3, S×4, I×2, N×2, T, O (13 letters)'], find:'arrangements with SSSS together', ans:151200, ansText:'1,51,200', steps:['Treat SSSS as ONE letter (its inside order gives nothing new: all S\'s are identical)', 'Units: 13 − 4 + 1 = 10, with A×3, I×2, N×2 repeated', `${F('10!', '3! 2! 2!')} = ${F('36,28,800', 24)}`, 'Answer: <b>1,51,200</b> (not together: 1,08,10,800 − 1,51,200 = 1,06,59,600)']}},
 {id:'p12', topic:'perm', src:'Book', q:'A boy walks from P to Q on a grid taking 6 steps right and 5 steps up (shortest paths only). How many paths?', tpl:T8.paths, p:{R:6, U:5}},
 {id:'p13', topic:'perm', src:'Book', q:'How many numbers greater than 20,00,000 can be formed using all of 1, 3, 0, 3, 2, 3, 2?', tpl:T8.cases, p:{ctx:'7-digit numbers, so the first digit must be 2 or 3 (not 0 or 1). Count each case with identical digits.', cs:[['Begin with 2', 'rest 1,3,0,3,3,2 ⇒ 6!/3!', 120], ['Begin with 3', 'rest 1,0,3,2,3,2 ⇒ 6!/(2!2!)', 180]]}},
 {id:'p14', topic:'perm', src:'Book', q:'If all arrangements of GANIT are listed as in a dictionary, what is the rank of GANIT?', tpl:T8.rank, p:{w:'GANIT'}},
 {id:'p15', topic:'perm', src:'Book MCQ', q:'In how many ways can 15 children sit on a merry-go-round (only relative positions matter)?', tpl:T8.custom, p:{given:['15 children in a circle'], find:'arrangements', ans:fact(14), ansText:'14!', steps:['In a circle there is no first seat: fix one child and arrange the rest', 'Circular permutations of n objects = (n − 1)!', '(15 − 1)! = 14! = 87,17,82,91,200', 'Answer: <b>14!</b>']}},
 {id:'p16', topic:'perm', src:'Self-check', q:'A board of 10 members elects a president, vice-president, secretary and treasurer. In how many ways?', tpl:T8.npr, p:{n:10, r:4, what:'ways', ctx:'Posts are different, so who gets which post matters ⇒ permutation.'}},
 {id:'k1', topic:'comb', src:'Book', q:'A team of 11 is chosen from 17 players, of whom 7 can bowl. How many teams have exactly 5 bowlers?', tpl:T8.groups, p:{parts:[[7, 5, 'bowlers'], [10, 6, 'others']], ctx:'Exactly 5 bowlers AND 6 non-bowlers ⇒ multiply the two selections.'}},
 {id:'k2', topic:'comb', src:'Book', q:'A committee of 5 is chosen from 6 gentlemen and 5 ladies with at least 1 gentleman and 1 lady. How many committees?', tpl:T8.custom, p:{given:['6 gentlemen, 5 ladies', 'committee of 5', 'at least 1 of each'], find:'committees', ans:455, ansText:'455', steps:['Easier by complement: total − (all gentlemen) − (all ladies)', `Total: ${C_(11, 5)} = 462`, `All gentlemen: ${C_(6, 5)} = 6; all ladies: ${C_(5, 5)} = 1`, '462 − 6 − 1 = 455', 'Answer: <b>455</b>']}},
 {id:'k3', topic:'comb', src:'Book', q:'9 of 20 students go on a tour. Three friends will go all together or not at all. How many ways?', tpl:T8.cases, p:{ctx:'Two separate cases (OR ⇒ add).', cs:[['None of the 3', '¹⁷C₉', nCr(17, 9)], ['All 3 go (choose 6 more)', '¹⁷C₆', nCr(17, 6)]]}},
 {id:'k4', topic:'comb', src:'Book', q:'4 cards are drawn from a pack of 52. In how many ways are all four from the same suit?', tpl:T8.custom, p:{given:['52 cards, 4 suits of 13', '4 cards drawn'], find:'number of ways', ans:2860, ansText:'2860', steps:['Choose the suit: 4 ways', `Choose 4 cards of that suit: ${C_(13, 4)} = 715`, '4 × 715 = 2860', 'Answer: <b>2860</b> (one from each suit: 13⁴ = 28,561)']}},
 {id:'k5', topic:'comb', src:'Book', q:'12 questions: section A has 7, B has 5. Attempt 8 with Q1 of A compulsory and at least 3 from each section. How many ways?', tpl:T8.custom, p:{given:['A: 7 (Q1 compulsory), B: 5', 'attempt 8, ≥ 3 from each'], find:'ways', ans:265, ansText:'265', steps:['Possible splits (A, B): (3, 5), (4, 4), (5, 3)', 'Q1 is fixed, so choose the rest of A from the other 6', `(3, 5): ${C_(6, 2)} × ${C_(5, 5)} = 15; (4, 4): ${C_(6, 3)} × ${C_(5, 4)} = 100; (5, 3): ${C_(6, 4)} × ${C_(5, 3)} = 150`, '15 + 100 + 150 = 265', 'Answer: <b>265</b>']}},
 {id:'k6', topic:'comb', src:'Book', q:'9 points lie in a plane, and only 5 of them are collinear. How many straight lines?', tpl:T8.geo, p:{n:9, m:5, ask:'lines'}},
 {id:'k7', topic:'comb', src:'Book', q:'Same 9 points (5 collinear): how many triangles?', tpl:T8.geo, p:{n:9, m:5, ask:'tri'}},
 {id:'k8', topic:'comb', src:'Book', q:'How many diagonals does a hexagon have?', tpl:T8.diag, p:{n:6}},
 {id:'k9', topic:'comb', src:'Book', q:'A polygon has twice as many diagonals as sides. How many sides?', tpl:T8.custom, p:{given:['diagonals = 2 × sides'], find:'n', ph:'n', ans:7, ansText:'7', steps:['Diagonals = n(n − 3)/2', 'n(n − 3)/2 = 2n ⇒ n − 3 = 4 (n ≠ 0)', 'Answer: <b>n = 7</b>']}},
 {id:'k10', topic:'comb', src:'Book', q:'4 vertical and 5 horizontal parallel lines cross. How many parallelograms are formed?', tpl:T8.custom, p:{given:['4 parallel lines × 5 parallel lines'], find:'parallelograms', ans:60, ansText:'60', steps:['A parallelogram needs 2 lines from each family', `${C_(4, 2)} × ${C_(5, 2)} = 6 × 10`, 'Answer: <b>60</b>']}},
 {id:'k11', topic:'comb', src:'Book', q:'5 friends each buy one of: burger, cold coffee, noodles. How many different purchases (only the counts of each item matter)?', tpl:T8.crep, p:{n:3, r:5}},
 {id:'k12', topic:'comb', src:'Book', q:'Select 3 gift vouchers from 4 types (₹100, ₹500, ₹1000, ₹2000), identical within a type. How many selections?', tpl:T8.crep, p:{n:4, r:3}},
 {id:'k13', topic:'comb', src:'Book', q:'How many words with 2 vowels and 3 consonants can be formed from the letters of DAUGHTER?', tpl:T8.groups, p:{parts:[[3, 2, 'vowels (A, U, E)'], [5, 3, 'consonants (D, G, H, T, R)']], arrange:true, ctx:'Select first (C), then arrange (P).'}},
 {id:'k14', topic:'comb', src:'Book', q:'8-member committee: in how many ways can a sub-committee of 3 be chosen? (Then compare with choosing chair, secretary, treasurer.)', tpl:T8.ncr, p:{n:8, r:3, what:'sub-committees', ctx:'A sub-committee is just a group ⇒ combination. (Three DIFFERENT posts would be ⁸P₃ = 336.)'}},
 {id:'k15', topic:'comb', src:'Book', q:'ACCOUNTANCY: how many permutations of its letters taken 4 at a time? (C×3, A×2, N×2, O, U, T, Y)', tpl:T8.custom, p:{given:['C×3, A×2, N×2, O, U, T, Y (7 kinds)'], find:'4-letter permutations', ans:1422, ansText:'1422', steps:['Split by the pattern of repeats (a table gets full marks):', '3 alike + 1 different: 1 × ⁶C₁ = 6 selections × 4!/3! = 4 ⇒ 24', '2 alike + 2 alike: ³C₂ = 3 × 4!/(2!2!) = 6 ⇒ 18', '2 alike + 2 different: ³C₁ × ⁶C₂ = 45 × 4!/2! = 12 ⇒ 540', 'All 4 different: ⁷C₄ = 35 × 4! = 24 ⇒ 840', 'Total = 24 + 18 + 540 + 840 = 1422 (selections: 6 + 3 + 45 + 35 = 89)', 'Answer: <b>1422</b>']}},
 {id:'k16', topic:'comb', src:'Practice', q:'7 \'+\' signs and 5 \'−\' signs are placed in a row so that no two \'−\' signs are together. How many ways?', tpl:T8.custom, p:{given:['7 identical +, 5 identical −'], find:'arrangements', ans:56, ansText:'56', steps:['Place the 7 + signs first: 1 way (identical)', 'They make 8 gaps: _ + _ + _ + _ + _ + _ + _ + _', 'Choose 5 gaps for the identical − signs: ⁸C₅ (not ⁸P₅, since − signs are identical)', '⁸C₅ = ⁸C₃ = 56', 'Answer: <b>56</b>']}},
 {id:'k17', topic:'comb', src:'Practice', q:'How many divisors does 1,00,00,000 have?', tpl:T8.custom, p:{given:['10⁷ = 2⁷ × 5⁷'], find:'number of divisors', ans:64, ansText:'64', steps:['Any divisor is 2ᵃ × 5ᵇ with a, b ∈ {0, 1, …, 7}', 'a: 8 choices AND b: 8 choices', '8 × 8 = 64', 'Answer: <b>64</b>']}},
 {id:'k18', topic:'comb', src:'Practice', q:'8-character passwords use capital letters or digits and must contain at least one digit. How many?', tpl:T8.custom, p:{given:['36 symbols (26 letters + 10 digits)', '8 places, repetition allowed'], find:'passwords', ans:Math.pow(36, 8) - Math.pow(26, 8), ansText:I(Math.pow(36, 8) - Math.pow(26, 8)), steps:['"At least one" ⇒ total − none (complement)', 'All passwords: 36⁸', 'With no digit: 26⁸', `36⁸ − 26⁸ = ${I(Math.pow(36, 8))} − ${I(Math.pow(26, 8))}`, `Answer: <b>${I(Math.pow(36, 8) - Math.pow(26, 8))}</b>`]}},
 {id:'k19', topic:'comb', src:'Case study', q:'Squad: 8 batsmen, 6 bowlers, 4 all-rounders. Pick an XI with exactly 5 batsmen, at least 3 bowlers and at least 2 all-rounders.', tpl:T8.custom, p:{given:['8 bat, 6 bowl, 4 AR', 'XI: 5 bat, ≥ 3 bowl, ≥ 2 AR'], find:'teams', ans:9520, ansText:'9520', steps:['5 batsmen ⇒ 6 places left for bowlers + AR: (3, 3) or (4, 2)', `Batsmen: ${C_(8, 5)} = 56`, `(3, 3): ${C_(6, 3)} × ${C_(4, 3)} = 20 × 4 = 80; (4, 2): ${C_(6, 4)} × ${C_(4, 2)} = 15 × 6 = 90`, '56 × (80 + 90) = 56 × 170', 'Answer: <b>9520</b>']}},
 {id:'k20', topic:'comb', src:'Proof', q:'Prove Pascal\'s rule: ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ.', tpl:T8.custom, p:{proof:true, given:['1 ≤ r ≤ n'], find:'ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ', ans:0, steps:[`LHS = ${F('n!', 'r! (n − r)!')} + ${F('n!', '(r − 1)! (n − r + 1)!')}`, `Take out ${F('n!', '(r − 1)! (n − r)!')}: = ${F('n!', '(r − 1)! (n − r)!')} [${F(1, 'r')} + ${F(1, 'n − r + 1')}]`, `The bracket = ${F('n − r + 1 + r', 'r(n − r + 1)')} = ${F('n + 1', 'r(n − r + 1)')}`, `LHS = ${F('(n + 1)!', 'r! (n − r + 1)!')} = ⁿ⁺¹Cᵣ = RHS ∎`]}},
 /* probability */
 {id:'r1', topic:'prob', src:'Book', q:'A card is drawn from ten cards numbered 1 to 10. A = {2, 4, 6, 8}. Find P(A′).', tpl:T8.custom, p:{given:['S = {1, …, 10}', 'A = {2, 4, 6, 8}'], find:'P(A′)', ph:'a/b', ans:0.6, ansText:'3/5', steps:['P(A) = 4/10 = 2/5', 'Complement rule: P(A′) = 1 − P(A)', '= 1 − 2/5 = 3/5 (check: A′ = {1, 3, 5, 7, 9, 10}, 6 of 10 ✓)', 'Answer: <b>3/5</b>']}},
 {id:'r2', topic:'prob', src:'Book MCQ', q:'Two dice are thrown. Find P(sum is a prime OR a multiple of 4).', tpl:T8.prob, p:{fav:24, tot:36, S:'36 ordered pairs', E:'sum ∈ {2, 3, 5, 7, 11} or {4, 8, 12}', list:'primes 1 + 2 + 4 + 6 + 2 = 15; multiples of 4: 3 + 5 + 1 = 9; no overlap ⇒ 24'}},
 {id:'r3', topic:'prob', src:'Book Q16', q:'Three dice are thrown. Find P(total ≥ 6).', tpl:T8.custom, p:{given:['n(S) = 6³ = 216'], find:'P(total ≥ 6)', ph:'a/b', ans:206 / 216, ansText:'103/108', steps:['Complement is smaller: total ≤ 5', 'Total 3: (1,1,1) = 1 way; total 4: 3 ways; total 5: 6 ways (1,1,3 ×3 and 1,2,2 ×3) ⇒ 10', 'P(total ≤ 5) = 10/216', 'P(total ≥ 6) = 1 − 10/216 = 206/216', 'Answer: <b>103/108</b>']}},
 {id:'r4', topic:'prob', src:'Book Q17', q:'A number is chosen from 1, 2, …, 30. Find P(it is prime).', tpl:T8.prob, p:{fav:10, tot:30, S:'{1, 2, …, 30}', E:'prime number', list:'2, 3, 5, 7, 11, 13, 17, 19, 23, 29'}},
 {id:'r5', topic:'prob', src:'Book MCQ', q:'A card is drawn from a well-shuffled deck. Find P(neither a king nor a heart).', tpl:T8.custom, p:{given:['52 cards'], find:'P(neither K nor ♥)', ph:'a/b', ans:36 / 52, ansText:'9/13', steps:['Kings or hearts = 4 + 13 − 1 (the king of hearts is counted twice) = 16', 'Neither = 52 − 16 = 36', 'P = 36/52', 'Answer: <b>9/13</b>']}},
 {id:'r6', topic:'prob', src:'Book Q20', q:'Two cards are drawn from 52. Find P(both black or both kings).', tpl:T8.custom, p:{given:['n(S) = ⁵²C₂ = 1326'], find:'P(both black ∪ both kings)', ph:'a/b', ans:330 / 1326, ansText:'55/221', steps:['Both black: ²⁶C₂ = 325; both kings: ⁴C₂ = 6', 'Overlap: both black kings (♠K, ♣K) = 1', 'Addition rule: 325 + 6 − 1 = 330', 'P = 330/1326 = 55/221 (the book prints 331/1326: it added the overlap instead of subtracting)', 'Answer: <b>55/221</b>']}},
 {id:'r7', topic:'prob', src:'Book Q18', q:'Two children are selected from 2 boys and 5 girls. Find P(at least one boy).', tpl:T8.custom, p:{given:['n(S) = ⁷C₂ = 21'], find:'P(at least one boy)', ph:'a/b', ans:11 / 21, ansText:'11/21', steps:['"At least one" ⇒ complement: 1 − P(both girls)', 'Both girls: ⁵C₂ = 10 ⇒ P = 10/21', '1 − 10/21 = 11/21', 'Answer: <b>11/21</b>']}},
 {id:'r8', topic:'prob', src:'Book Q19', q:'A, B, C are mutually exclusive and exhaustive with P(B) = (3/2) P(A) and P(C) = ½ P(B). Find P(A).', tpl:T8.custom, p:{given:['ME and exhaustive', 'P(B) = 1.5 P(A), P(C) = 0.5 P(B)'], find:'P(A)', ph:'a/b', ans:4 / 13, ansText:'4/13', steps:['ME + exhaustive ⇒ P(A) + P(B) + P(C) = 1', 'P(C) = ½ × (3/2)P(A) = (3/4)P(A)', 'P(A)[1 + 3/2 + 3/4] = 1 ⇒ (13/4)P(A) = 1', 'Answer: <b>P(A) = 4/13</b>']}},
 {id:'r9', topic:'prob', src:'Book MCQ', q:'A coin is tossed 3 times. Find P(at least one head).', tpl:T8.prob, p:{fav:7, tot:8, S:'8 sequences HHH … TTT', E:'at least one head', list:'all except TTT', ctx:'Complement: only TTT has no head.'}},
 {id:'v1', topic:'venn', src:'Book MCQ', q:'Of 40 students, 28 play cricket, 16 football, 10 both. Find P(a student plays at least one game).', tpl:T8.venn, p:{N:40, a:28, b:16, ab:10, ask:'union', A:'C', B:'F'}},
 {id:'v2', topic:'venn', src:'Book Q21', q:'P(cleaning) = 0.44, P(filling) = 0.24, P(cleaning or filling) = 0.60. Find P(both).', tpl:T8.venn, p:{a:0.44, b:0.24, un:0.6, dec:true, ask:'both', A:'C', B:'F'}},
 {id:'v3', topic:'venn', src:'Book MCQ', q:'70% like Maths, 40% like Science, 25% like both. Find P(likes only Maths).', tpl:T8.venn, p:{a:0.7, b:0.4, ab:0.25, dec:true, ask:'onlyA', A:'M', B:'S'}},
 {id:'v4', topic:'venn', src:'Case 1', q:'100 students: Music 55, Dance 40, both 25. Find P(neither club).', tpl:T8.venn, p:{N:100, a:55, b:40, ab:25, dec:true, ask:'neither', A:'M', B:'D'}},
 {id:'v5', topic:'venn', src:'Case 1', q:'Same clubs (M 55, D 40, both 25 of 100): find P(M | D).', tpl:T8.venn, p:{N:100, a:55, b:40, ab:25, dec:true, ask:'AgB', A:'M', B:'D'}},
 {id:'v6', topic:'venn', src:'Case 2', q:'200 patients: diabetes 80, high BP 65, both 35. Find P(neither).', tpl:T8.venn, p:{N:200, a:80, b:65, ab:35, dec:true, ask:'neither', A:'D', B:'B'}},
 {id:'v7', topic:'venn', src:'Case 3', q:'P(C) = 0.6, P(F) = 0.5, P(C ∩ F) = 0.3. Find P(exactly one sport).', tpl:T8.venn, p:{a:0.6, b:0.5, ab:0.3, dec:true, ask:'exactly', A:'C', B:'F'}},
 {id:'c1', topic:'cond', src:'Book', q:'A family has two children. Find P(both boys | at least one boy).', tpl:T8.custom, p:{given:['S = {bb, bg, gb, gg}', 'E: both boys, F: at least one boy'], find:'P(E|F)', ph:'a/b', ans:1 / 3, ansText:'1/3', steps:['The condition F becomes the new sample space: F = {bb, bg, gb}, n(F) = 3', 'E ∩ F = {bb}, n = 1', `P(E|F) = ${F('n(E ∩ F)', 'n(F)')} = 1/3`, 'Answer: <b>1/3</b> (not 1/4: "given" shrinks the sample space)']}},
 {id:'c2', topic:'cond', src:'Book', q:'Three fair coins are tossed. E = at least two heads, F = first coin shows tail. Find P(E|F).', tpl:T8.custom, p:{given:['8 outcomes', 'E = {HHH, HHT, HTH, THH}', 'F = {THH, THT, TTH, TTT}'], find:'P(E|F)', ph:'a/b', ans:0.25, ansText:'1/4', steps:['Given F, only its 4 outcomes are possible', 'E ∩ F = {THH}', 'P(E|F) = 1/4 (whereas P(E) = 1/2)', 'Answer: <b>1/4</b>']}},
 {id:'c3', topic:'cond', src:'CYP 9.3', q:'Of 100 car buyers, 40 bought alarms, 30 bucket seats and 20 both. Find P(bucket seats | alarm).', tpl:T8.venn, p:{N:100, a:40, b:30, ab:20, dec:true, ask:'BgA', A:'A', B:'S'}},
 {id:'c4', topic:'cond', src:'CYP 9.3', q:'Two-way table: P(Male ∩ Pet) = 0.41, P(Pet) = 0.86. Find P(Male | owns a pet).', tpl:T8.custom, p:{given:['P(M ∩ Pet) = 0.41', 'P(Pet) = 0.86 (column total)'], find:'P(M | Pet)', ans:0.41 / 0.86, ansText:'≈ 0.4767', steps:['"Given pet" ⇒ divide by the Pet column total', `P(M|Pet) = ${F('P(M ∩ Pet)', 'P(Pet)')} = ${F('0.41', '0.86')}`, 'Answer: <b>≈ 0.477</b> (47.7%)']}},
 {id:'c5', topic:'cond', src:'Practice Q8', q:'30% of drivers are young; P(accident | young) = 0.4. Find P(accident and young).', tpl:T8.custom, p:{given:['P(Y) = 0.3', 'P(A|Y) = 0.4'], find:'P(A ∩ Y)', ans:0.12, ansText:'0.12', steps:['Multiplication rule: P(A ∩ Y) = P(Y) · P(A|Y)', '= 0.3 × 0.4', 'Answer: <b>0.12</b>']}},
 {id:'c6', topic:'cond', src:'Book', q:'A bag has 5 red and 4 yellow marbles; two are drawn without replacement. Find P(both red).', tpl:T8.draw2, p:{r:5, b:4, rl:'red', bl:'yellow', rep:false, ask:'rr'}},
 {id:'c7', topic:'cond', src:'Book MCQ', q:'5 red, 4 blue and 3 green balls; two are drawn without replacement. Find P(both blue).', tpl:T8.draw2, p:{r:4, b:8, rl:'blue', bl:'non-blue', rep:false, ask:'rr'}},
 {id:'c8', topic:'cond', src:'Book MCQ', q:'Two cards are drawn without replacement. Find P(both aces).', tpl:T8.draw2, p:{r:4, b:48, rl:'ace', bl:'non-ace', rep:false, ask:'rr'}},
 {id:'c9', topic:'cond', src:'Case 4', q:'Two cards are drawn without replacement. Find P(at least one spade).', tpl:T8.draw2, p:{r:13, b:39, rl:'spade', bl:'non-spade', rep:false, ask:'atleast'}},
 {id:'i1', topic:'indep', src:'Book', q:'Two radars detect a missile independently with probabilities 0.9 and 0.85. Find P(at least one detects).', tpl:T8.indep, p:{pa:0.9, pb:0.85, ask:'atleast', A:'E', B:'F'}},
 {id:'i2', topic:'indep', src:'Book MCQ', q:'P(success) = 0.35 in each trial. Find P(no success in two independent trials).', tpl:T8.indep, p:{pa:0.35, pb:0.35, ask:'none', A:'S₁', B:'S₂'}},
 {id:'i3', topic:'indep', src:'Practice Q7', q:'A die is thrown. A = even, B = prime. Find P(A ∩ B), then decide: are A and B independent? mutually exclusive?', tpl:T8.custom, p:{given:['A = {2, 4, 6}', 'B = {2, 3, 5}'], find:'P(A ∩ B) and the verdicts', ph:'a/b', ans:1 / 6, ansText:'1/6', steps:['A ∩ B = {2} ⇒ P(A ∩ B) = 1/6', 'P(A) · P(B) = ½ × ½ = ¼ ≠ 1/6 ⇒ NOT independent', 'A ∩ B ≠ ∅ (2 is in both) ⇒ NOT mutually exclusive', 'Answer: <b>P(A ∩ B) = 1/6</b>; neither independent nor ME']}},
 {id:'i4', topic:'indep', src:'Case 3', q:'P(C) = 0.6, P(F) = 0.5, P(C ∩ F) = 0.3. Are C and F independent? Enter P(C|F).', tpl:T8.custom, p:{given:['P(C) = 0.6, P(F) = 0.5, P(C ∩ F) = 0.3'], find:'P(C|F) and the verdict', ans:0.6, ansText:'0.6', steps:['P(C) × P(F) = 0.6 × 0.5 = 0.30 = P(C ∩ F) ⇒ independent', 'Check another way: P(C|F) = 0.3/0.5 = 0.6 = P(C): knowing F changes nothing', 'Answer: <b>P(C|F) = 0.6</b>; independent']}},
];
const TOPICS8 = {fact:'Factorials & equations', fpc:'Counting principle', perm:'Permutations', comb:'Combinations', prob:'Basic probability', venn:'Addition rule & Venn', cond:'Conditional probability', indep:'Independent events'};

/* ---------- random generators ---------- */
const WORDS = ['PENCIL', 'MOTHER', 'ORANGE', 'TRIANGLE', 'MONDAY', 'DELHI', 'NUMBER', 'EQUAL', 'FATHER', 'GARDEN', 'SCHOLAR', 'PLANET', 'COMPUTER'];
const WORDS_REP = ['BANANA', 'COMMITTEE', 'STATISTICS', 'ALLAHABAD', 'INDIA', 'APPLE', 'COLLEGE', 'SUCCESS', 'PEPPER', 'ARRANGE', 'MISSISSIPPI', 'BALLOON'];
const GEN8 = {
  fpc(){ return pick([
    (() => { const k = rnd(3, 5), has0 = Math.random() < 0.6, ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, rnd(k, 7) - (has0 ? 1 : 0)).concat(has0 ? [0] : []).sort(), rep = Math.random() < 0.4, n = ds.length;
      const bx = Array.from({length:k}, (_, i) => [i === 0 ? 'first (not 0)' : `place ${i + 1}`, rep ? (i === 0 ? n - (has0 ? 1 : 0) : n) : (i === 0 ? n - (has0 ? 1 : 0) : n - i)]);
      return {q:`How many ${k}-digit numbers can be formed from ${ds.join(', ')} ${rep ? 'with repetition allowed' : 'without repetition'}?`, tpl:T8.boxes, p:{ctx:`${has0 ? 'The first place cannot be 0, so fill it first.' : 'No 0 here, so every digit can lead.'} ${rep ? 'Repetition allowed ⇒ the other boxes have all ' + n + ' digits.' : 'No repetition ⇒ one fewer choice in each next box' + (has0 ? ' (0 becomes allowed after the first box).' : '.')}`, bx}}; })(),
    (() => { const a = rnd(2, 6), b = rnd(2, 5), c = rnd(2, 4); return Math.random() < 0.5 ? {q:`A student owns ${a} shirts, ${b} trousers and ${c} pairs of shoes. In how many ways can she choose an outfit (one of each)?`, tpl:T8.boxes, p:{ctx:'Shirt AND trouser AND shoes ⇒ multiply.', bx:[['shirt', a], ['trouser', b], ['shoes', c]]}} : {q:`A reader can borrow ONE book: ${a + 5} novels, ${b + 3} comics or ${c} biographies are available. How many choices?`, tpl:T8.cases, p:{ctx:'Only one book (either … or …) ⇒ add.', cs:[['Novel', a + 5 + '', a + 5], ['Comic', b + 3 + '', b + 3], ['Biography', c + '', c]]}}; })()]); },
  perm(){ return pick([
    (() => { const n = rnd(5, 10), r = rnd(2, Math.min(5, n)); return {q:`In how many ways can ${r} different prizes be given to ${r} of ${n} students (one prize each)?`, tpl:T8.npr, p:{n, r, what:'ways'}}; })(),
    (() => { const w = pick(WORDS_REP); return {q:`How many arrangements of the letters of ${w} are there?`, tpl:T8.word, p:{w}}; })(),
    (() => { const w = pick(WORDS); return pick([{q:`${w}: in how many arrangements are all the vowels together?`, tpl:T8.together, p:{w}}, {q:`${w}: in how many arrangements are no two vowels together?`, tpl:T8.noTwo, p:{w}}, {q:`${w}: in how many arrangements are the vowels NOT all together?`, tpl:T8.never, p:{w}}]); })(),
    (() => { const w = pick(['RANK', 'TIGER', 'MOTHER', 'CHAIR', 'PLANT', 'NUMBER', 'BOOK', 'AGAIN', 'DELHI']); return {q:`If the arrangements of ${w} are listed as in a dictionary, what is the rank of ${w}?`, tpl:T8.rank, p:{w}}; })(),
    (() => { const R = rnd(3, 7), U = rnd(2, 6); return {q:`How many shortest grid paths go ${R} steps right and ${U} steps up?`, tpl:T8.paths, p:{R, U}}; })()]); },
  comb(){ return pick([
    (() => { const n = rnd(6, 15), r = rnd(2, 5); return {q:`In how many ways can a team of ${r} be chosen from ${n} players?`, tpl:T8.ncr, p:{n, r, what:'teams'}}; })(),
    (() => { const g = rnd(4, 8), b = rnd(4, 8), x = rnd(1, 3), y = rnd(1, 3); return {q:`A committee has ${x} men and ${y} women chosen from ${g} men and ${b} women. How many committees?`, tpl:T8.groups, p:{parts:[[g, x, 'men'], [b, y, 'women']]}}; })(),
    (() => { const n = rnd(8, 15), m = rnd(3, 5), ask = pick(['lines', 'tri']); return {q:`${n} points lie in a plane, ${m} of them collinear (no other 3 collinear). How many ${ask === 'lines' ? 'straight lines' : 'triangles'} can be formed?`, tpl:T8.geo, p:{n, m, ask}}; })(),
    (() => { const n = rnd(5, 15); return {q:`How many diagonals does a polygon with ${n} sides have?`, tpl:T8.diag, p:{n}}; })(),
    (() => { const n = rnd(3, 6), r = rnd(3, 8); return {q:`${r} identical-looking sweets are chosen from ${n} varieties (any number of each). How many selections?`, tpl:T8.crep, p:{n, r}}; })()]); },
  prob(){ const ev = pick(DICE_EV.filter(e => e.g)); const fav = DICE.filter(ev.f); return {q:`Two dice are thrown. Find P(${ev.l}).`, tpl:T8.prob, p:{fav:fav.length, tot:36, S:'36 ordered pairs (a, b)', E:ev.l, list:fav.length <= 12 ? fav.map(o => `(${o[0]},${o[1]})`).join(' ') : `${fav.length} cells`}}; },
  venn(){ const N = pick([50, 60, 80, 100, 120, 200]), a = rnd(Math.round(N * .3), Math.round(N * .6)), b = rnd(Math.round(N * .2), Math.round(N * .5)), ab = rnd(Math.max(1, a + b - N + 1), Math.min(a, b) - 1), ask = pick(['union', 'onlyA', 'exactly', 'neither']);
    return {q:`Of ${N} people, ${a} read newspaper A, ${b} read B and ${ab} read both. One person is picked at random. Find P(${({union:'reads at least one', onlyA:'reads only A', exactly:'reads exactly one', neither:'reads neither'})[ask]}).`, tpl:T8.venn, p:{N, a, b, ab, ask}}; },
  cond(){ return Math.random() < 0.5 ? (() => { const N = pick([40, 60, 100]), a = rnd(15, 30), b = rnd(12, 25), ab = rnd(4, Math.min(a, b) - 2); return {q:`In a class of ${N}, ${a} take Maths, ${b} take Economics and ${ab} take both. A student takes Economics. Find P(Maths | Economics).`, tpl:T8.venn, p:{N, a, b, ab, ask:'AgB', A:'M', B:'E'}}; })()
     : (() => { const r = rnd(3, 7), b = rnd(3, 7), rep = Math.random() < 0.4, ask = pick(['rr', 'rb', 'atleast']); return {q:`A bag has ${r} red and ${b} black balls. Two are drawn ${rep ? 'with' : 'without'} replacement. Find P(${({rr:'both red', rb:'one red and one black', atleast:'at least one red'})[ask]}).`, tpl:T8.draw2, p:{r, b, bl:'black', rep, ask}}; })(); },
  indep(){ const pa = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), pb = pick([0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), ask = pick(['both', 'none', 'atleast']);
    return {q:`A and B solve a problem independently with probabilities ${pa} and ${pb}. Find P(${({both:'both solve it', none:'neither solves it', atleast:'the problem is solved'})[ask]}).`, tpl:T8.indep, p:{pa, pb, ask}}; },
};
function genEx8(topic){ const g = GEN8[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS8[topic], src:'Random practice'}, g)); }

/* ---------- sample-space data ---------- */
const DICE = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) DICE.push([a, b]);
const isPrime = n => n > 1 && [...Array(n).keys()].slice(2).every(d => n % d);
const DICE_EV = [
 {l:'sum is 7', f:o => o[0] + o[1] === 7, g:1}, {l:'a doublet', f:o => o[0] === o[1], g:1}, {l:'sum ≥ 10', f:o => o[0] + o[1] >= 10, g:1}, {l:'sum is 8', f:o => o[0] + o[1] === 8, g:1},
 {l:'sum is prime', f:o => isPrime(o[0] + o[1]), g:1}, {l:'sum is a multiple of 4', f:o => (o[0] + o[1]) % 4 === 0, g:1}, {l:'sum is 9', f:o => o[0] + o[1] === 9, g:1},
 {l:'first die shows 6', f:o => o[0] === 6}, {l:'first die is even', f:o => o[0] % 2 === 0}, {l:'second die is even', f:o => o[1] % 2 === 0}, {l:'sum is even', f:o => (o[0] + o[1]) % 2 === 0, g:1},
 {l:'product is 12', f:o => o[0] * o[1] === 12, g:1}, {l:'at least one 6', f:o => o[0] === 6 || o[1] === 6, g:1}, {l:'sum ≤ 12 (sure)', f:() => true}, {l:'sum is 13 (impossible)', f:() => false},
];
const SUITS = [['♥', 'red', 'hearts'], ['♦', 'red', 'diamonds'], ['♠', 'black', 'spades'], ['♣', 'black', 'clubs']], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const CARDS = []; SUITS.forEach(s => RANKS.forEach(r => CARDS.push({r, s:s[0], col:s[1], suit:s[2]})));
const CARD_EV = [
 {l:'a king', f:c => c.r === 'K'}, {l:'a heart', f:c => c.suit === 'hearts'}, {l:'a face card (J, Q, K)', f:c => 'JQK'.includes(c.r) && c.r.length === 1}, {l:'a red card', f:c => c.col === 'red'},
 {l:'a black card', f:c => c.col === 'black'}, {l:'a spade', f:c => c.suit === 'spades'}, {l:'an ace', f:c => c.r === 'A'}, {l:'a queen', f:c => c.r === 'Q'}, {l:'a number card (2–10)', f:c => !'AJQK'.includes(c.r) || c.r === '10'},
];
const COINS = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
const COIN_EV = [
 {l:'at least two heads', f:o => o.split('H').length - 1 >= 2}, {l:'first coin is a tail', f:o => o[0] === 'T'}, {l:'exactly one head', f:o => o.split('H').length - 1 === 1}, {l:'all the same', f:o => o === 'HHH' || o === 'TTT'},
 {l:'at least one head', f:o => o.includes('H')}, {l:'last coin is a head', f:o => o[2] === 'H'}, {l:'no head', f:o => o === 'TTT'},
];
const KIDS = ['bb', 'bg', 'gb', 'gg'];
const KID_EV = [{l:'both boys', f:o => o === 'bb'}, {l:'at least one boy', f:o => o.includes('b')}, {l:'elder child is a boy', f:o => o[0] === 'b'}, {l:'one of each', f:o => o === 'bg' || o === 'gb'}, {l:'both girls', f:o => o === 'gg'}];
const DIE1 = [1, 2, 3, 4, 5, 6];
const DIE1_EV = [{l:'even', f:o => o % 2 === 0}, {l:'odd', f:o => o % 2 === 1}, {l:'prime', f:o => isPrime(o)}, {l:'greater than 4', f:o => o > 4}, {l:'less than 4', f:o => o < 4}, {l:'a multiple of 3', f:o => o % 3 === 0}, {l:'a 6', f:o => o === 6}, {l:'7 (impossible)', f:o => o === 7}, {l:'≤ 6 (sure)', f:o => o <= 6}];
const EXPTS = {
  die:{name:'One die', S:DIE1, ev:DIE1_EV, lab:o => o, cols:6},
  dice:{name:'Two dice', S:DICE, ev:DICE_EV, lab:o => `${o[0]},${o[1]}`, cols:6},
  coins:{name:'Three coins', S:COINS, ev:COIN_EV, lab:o => o, cols:4},
  kids:{name:'Two children', S:KIDS, ev:KID_EV, lab:o => o, cols:4},
  cards:{name:'One card', S:CARDS, ev:CARD_EV, lab:c => `<span style="color:${c.col === 'red' ? 'var(--neg)' : 'var(--ink)'}">${c.r}${c.s}</span>`, cols:13},
};

/* ---------- quiz ---------- */
const AR8 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'4! + 5! equals:', opts:['144', '9!', '20!', '120'], a:0, why:'24 + 120 = 144. Factorials do not add like that: 4! + 5! ≠ 9!.'},
 {q:'0! equals:', opts:['1', '0', 'not defined', '∞'], a:0, why:'By definition 0! = 1 (there is exactly one way to arrange nothing).'},
 {q:'¹⁹P₄ = n × ¹⁹C₄ ⇒ n =', opts:['24', '4', '19', '15'], a:0, why:'ⁿPᵣ = ⁿCᵣ × r!, so n = 4! = 24.'},
 {q:'ⁿC₄ = ⁿC₇ ⇒ n =', opts:['11', '3', '28', '7'], a:0, why:'Different lower indices ⇒ they add to n: 4 + 7 = 11.'},
 {q:'Choosing a captain AND a vice-captain from 11 players:', opts:['¹¹P₂ = 110', '¹¹C₂ = 55', '11²', '22'], a:0, why:'Two different posts ⇒ order matters ⇒ permutation.'},
 {q:'Handshakes when each of 25 people shakes hands with every other once:', opts:['300', '600', '625', '50'], a:0, why:'A handshake is a pair (XY = YX) ⇒ ²⁵C₂ = 300.'},
 {q:'Arrangements of the letters of AGAIN:', opts:['60', '120', '24', '30'], a:0, why:'5 letters with A twice: 5!/2! = 60.'},
 {q:'15 children on a merry-go-round (only relative order matters):', opts:['14!', '15!', '15!/2', '14!/2'], a:0, why:'Circular permutations: (n − 1)! = 14!.'},
 {q:'Diagonals of a decagon (10 sides):', opts:['35', '45', '90', '70'], a:0, why:'n(n − 3)/2 = 10 × 7/2 = 35.'},
 {q:'Lines through 12 points of which 3 are collinear:', opts:['64', '66', '63', '65'], a:0, why:'¹²C₂ − ³C₂ + 1 = 66 − 3 + 1 = 64.'},
 {q:'Triangles from 12 points of which 3 are collinear:', opts:['219', '220', '217', '216'], a:0, why:'¹²C₃ − ³C₃ = 220 − 1 = 219.'},
 {q:'5 friends each pick one of 3 dishes. Different combined orders (only counts matter):', opts:['21', '3⁵ = 243', '⁵C₃ = 10', '15'], a:0, why:'Combination with repetition: ⁿ⁺ʳ⁻¹Cᵣ = ⁷C₅ = 21.'},
 {q:'"No two vowels together" is solved by:', opts:['the gap method', 'gluing the vowels', 'total − together', 'circular permutation'], a:0, why:'Arrange the consonants, then put the vowels in different gaps. "Not ALL together" is the one that uses total − together.'},
 {q:'Book key says one-way tickets among 21 towns = 210. The correct count is:', opts:['420', '210', '441', '21'], a:0, why:'A→B and B→A are different tickets ⇒ ²¹P₂ = 420.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The number of 3-digit numbers from 0, 1, 3, 5, 8 without repetition is 48. <b>R:</b> The hundreds place cannot be 0.', opts:AR8, a:0, why:'4 × 4 × 3 = 48. R is exactly why the first box has 4 choices.'},
 {type:'Assertion–Reason', q:'<b>A:</b> ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ. <b>R:</b> ⁿCᵣ = ⁿCₙ₋ᵣ.', opts:AR8, a:1, why:'Both are true identities, but symmetry (R) is not what proves Pascal\'s rule.'},
 {q:'Two dice: P(sum is prime or a multiple of 4) =', opts:['2/3', '5/12', '7/12', '1/3'], a:0, why:'15 prime-sum cells + 9 multiple-of-4 cells, no overlap ⇒ 24/36 = 2/3.'},
 {q:'A card is drawn. P(neither a king nor a heart) =', opts:['9/13', '4/13', '3/4', '35/52'], a:0, why:'Kings or hearts = 4 + 13 − 1 = 16 ⇒ 36/52 = 9/13.'},
 {q:'5 red, 4 blue, 3 green; two drawn without replacement. P(both blue) =', opts:['1/11', '1/9', '4/33', '2/11'], a:0, why:'4/12 × 3/11 = 1/11.'},
 {q:'Two cards without replacement. P(both aces) =', opts:['1/221', '1/169', '1/26', '4/221'], a:0, why:'4/52 × 3/51 = 1/221.'},
 {q:'P(A) = 2/5 and P(B|A) = 1/2. P(A ∩ B) =', opts:['1/5', '4/5', '9/10', '1/10'], a:0, why:'Multiplication rule: 2/5 × 1/2 = 1/5.'},
 {q:'A drawn card is black. P(it is a spade) =', opts:['1/2', '1/4', '13/52', '1/13'], a:0, why:'Given black: 26 cards, 13 spades ⇒ 1/2.'},
 {q:'Die: A = even, B = multiple of 3. P(A|B) =', opts:['1/2', '1/3', '1/6', '2/3'], a:0, why:'B = {3, 6}, A ∩ B = {6} ⇒ 1/2.'},
 {q:'P(A ∩ B) = P(A)·P(B) means A and B are:', opts:['independent', 'mutually exclusive', 'exhaustive', 'complementary'], a:0, why:'That is the definition of independence.'},
 {q:'40 students: 28 cricket, 16 football, 10 both. P(at least one game) =', opts:['17/20', '11/20', '7/10', '3/4'], a:0, why:'28 + 16 − 10 = 34 ⇒ 34/40 = 17/20.'},
 {q:'70% like Maths, 40% Science, 25% both. P(only Maths) =', opts:['45%', '30%', '25%', '15%'], a:0, why:'70 − 25 = 45%. (The book key prints 30%: a misprint.)'},
 {q:'P(success) = 0.35. P(no success in 2 independent trials) =', opts:['0.4225', '0.1225', '0.65', '0.30'], a:0, why:'0.65² = 0.4225.'},
 {q:'Can P(A) = 0.6 and P(B) = 0.5 be mutually exclusive?', opts:['No', 'Yes', 'Only if independent', 'Only if exhaustive'], a:0, why:'ME would give P(A ∪ B) = 1.1 > 1: impossible.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Two mutually exclusive events with non-zero probabilities are independent. <b>R:</b> For ME events P(A ∩ B) = 0.', opts:AR8, a:3, why:'R is true, and it shows A is false: 0 ≠ P(A)P(B) > 0, so ME events are dependent.'},
 {type:'Assertion–Reason', q:'<b>A:</b> "Sum < 12 with two dice" is a sure event. <b>R:</b> The largest sum with two dice is 12.', opts:AR8, a:3, why:'Sum 12 (6, 6) is possible, so "sum < 12" is not sure (the book slips here). The sure event is "sum ≤ 12".'},
 {type:'Case-based', q:'Clubs: 100 students, Music 55, Dance 40, both 25. P(Music | Dance) =', opts:['0.625', '0.25', '0.455', '0.55'], a:0, why:'25/40 = 0.625.'},
 {type:'Case-based', q:'Same clubs: are Music and Dance independent?', opts:['No: 0.55 × 0.40 = 0.22 ≠ 0.25', 'Yes: they overlap', 'Yes: P(M|D) > P(M)', 'Cannot tell'], a:0, why:'Compare P(M ∩ D) with P(M)P(D).'},
];

/* ---------- "which formula?" trainer ---------- */
const WT_OPTS = ['ⁿPᵣ (order, no repeat)', 'ⁿCᵣ (selection)', 'nʳ (repetition allowed)', 'n!/(p! q! …) (identical items)', 'ⁿ⁺ʳ⁻¹Cᵣ (choose with repetition)'];
const WT = [
 ['Choose a team of 5 from 12 players.', 1, 'A team is a group: order does not matter.'], ['Award gold, silver and bronze among 10 runners.', 0, 'Different medals ⇒ order matters.'],
 ['4-digit ATM PINs using 0–9.', 2, 'Digits can repeat ⇒ 10⁴.'], ['Arrange the letters of BANANA.', 3, 'Identical A\'s and N\'s ⇒ 6!/(3! 2!).'],
 ['Buy 6 ice-creams from 4 flavours (only counts matter).', 4, 'Types repeat and order does not matter ⇒ ⁹C₆.'], ['Number of handshakes among 20 people.', 1, 'A handshake is a pair ⇒ ²⁰C₂.'],
 ['Seat 4 of 7 guests on 4 numbered chairs.', 0, 'Numbered chairs ⇒ order matters ⇒ ⁷P₄.'], ['Answer sheets for 6 true/false questions.', 2, 'Each question has 2 options, repeats allowed ⇒ 2⁶.'],
 ['Paths of 4 rights and 3 ups on a grid.', 3, '7 steps, 4 alike and 3 alike ⇒ 7!/(4! 3!).'], ['Number of triangles from 10 points (no 3 collinear).', 1, 'A triangle is a set of 3 points.'],
 ['Form 3-letter "words" from 26 letters, letters may repeat.', 2, '26³.'], ['Elect a president and a secretary from 15 members.', 0, 'Two different posts ⇒ ¹⁵P₂.'],
 ['Place 3 identical rings on 4 fingers (any number per finger, order on a finger ignored).', 4, 'Choosing fingers with repetition ⇒ ⁶C₃.'], ['Select 4 cards from a pack of 52.', 1, 'A hand is a set ⇒ ⁵²C₄.'],
 ['Arrange 3 red, 2 blue, 2 green identical-within-colour flags in a row.', 3, '7!/(3! 2! 2!).'], ['Number of 5-letter arrangements of the distinct letters of COMPUTER.', 0, '⁸P₅.'],
 ['Distribute 8 identical chocolates among 3 children.', 4, 'Each child is a "type": ¹⁰C₈ = ¹⁰C₂.'], ['Car number plates: 2 letters then 3 digits (repeats allowed).', 2, '26² × 10³.'],
];

/* ================= renderers ================= */
const R8 = LAB.render, A8 = LAB.after;
R8.start = () => `
 <section class="panel"><div class="eyebrow">Chapters 8–9 · Unit IV Combinatorics &amp; Probability</div>
  <h2>Counting and chance: count the ways, then compare</h2>
  <p class="big-idea"><b>The two big ideas:</b> (1) <b>Arrangement or selection?</b> If order matters it is a <b>permutation</b> (AB ≠ AB); if only the group matters it is a <b>combination</b> (AB = BA). (2) <b>Probability = favourable ÷ total</b>, and both counts come from Chapter 8. "Given" shrinks the total; "independent" means multiply.</p>
  <div class="map">
   <button class="mapcard" data-go="count"><span class="q">OR adds, AND multiplies</span><span class="t">Tree diagrams and a number builder with the box method.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="perm"><span class="q">Word lab</span><span class="t">Type any word: arrangements, vowels together, no two vowels together, dictionary rank.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="comb"><span class="q">P vs C, Pascal &amp; geometry</span><span class="t">See ⁿPᵣ = ⁿCᵣ × r! listed; Pascal's triangle; chords and triangles.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="which"><span class="q">Which formula?</span><span class="t">18 one-line situations: P, C, nʳ, identical or repetition?</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="space"><span class="q">Sample-space explorer</span><span class="t">Dice grid, card deck, coins: pick events A and B and see every probability.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="venn"><span class="q">Venn &amp; tree calculator</span><span class="t">Fill a Venn diagram from any data; draw-two-balls tree with or without replacement.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX8.length} book questions + unlimited random practice, with steps.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="quiz"><span class="q">Quiz</span><span class="t">10 random MCQ / Assertion–Reason / case questions.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise for full marks</h3>
  <ol class="steps"><li><b>Try first</b> on paper, then <b>Check</b>. Probabilities can be typed as fractions (e.g. 55/221) or decimals.</li><li><b>Stuck?</b> Reveal one step at a time.</li><li>Always ask first: <b>does order matter?</b> Then: <b>can things repeat?</b></li><li>For "at least one" use the <b>complement</b>. For "given", divide by the <b>given</b> event.</li></ol>
  <p class="tip"><b>Board weight:</b> Unit IV (Combinatorics + Probability) carries 10 marks. The book has a few misprints; this lab flags them where they appear (one-way tickets, MCQ 14, Q20).</p></section>`;

/* --- counting principle --- */
R8.count = () => `
 <section class="panel"><h2>OR adds, AND multiplies</h2>
  <p class="big-idea"><b>Big idea:</b> if you do stage 1 <b>and then</b> stage 2, every choice of stage 1 pairs with every choice of stage 2, so <b>multiply</b>. If you do <b>either</b> one <b>or</b> the other (never both), <b>add</b>.</p>
  <div class="ctrl"><label>Stage sizes <input class="inp" id="tsz" value="3, 2, 2" style="width:120px"></label><label>Stage names <input class="inp" id="tnm" value="Bag, Lunch box, Bottle" style="width:220px"></label>
   <span class="actions"><button class="btn small" data-tp="3, 2, 2|Bag, Lunch box, Bottle">Reema (book)</button><button class="btn small" data-tp="3, 2|Entry gate, Exit gate">Stadium gates</button><button class="btn small" data-tp="6, 5|Boy, Girl">Drama lead pair</button></span></div>
  <div id="tOut"></div></section>
 <section class="panel"><h2>Number builder: the box method</h2>
  <p class="lede">Tick the digits you may use, choose the number of places and the rules. The lab counts every number by brute force and shows the box working.</p>
  <div class="ctrl" id="digs">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<label style="gap:3px"><input type="checkbox" value="${d}" ${[0, 1, 3, 5, 8].includes(d) ? 'checked' : ''}>${d}</label>`).join('')}</div>
  <div class="ctrl"><label>Places <input type="range" id="nk" min="1" max="5" value="3"><span class="val" id="nkv"></span></label><label><input type="checkbox" id="nrep"> repetition allowed</label>
   <label>Condition <select id="ncond"><option value="none">none</option><option value="even">even</option><option value="odd">odd</option><option value="d5">divisible by 5</option></select></label></div>
  <div id="nOut"></div>
  <p class="trap"><b>Trap:</b> a number cannot start with 0. With a condition on the last digit (even, divisible by 5), fill the <b>last box first</b>, and split into "last digit 0" and "last digit not 0" when there is no repetition.</p></section>`;
A8.count = () => {
  const tree = () => {
    const sz = $('#tsz').value.split(/[,\s]+/).map(Number).filter(n => n > 0 && n < 10).slice(0, 4), nm = $('#tnm').value.split(',').map(s => s.trim());
    const prod = sz.reduce((p, n) => p * n, 1), sum = sz.reduce((p, n) => p + n, 0);
    let svg = '';
    if (prod <= 36 && sz.length){
      const W = Math.max(300, Math.min(900, $('#main').clientWidth - 44)), rowH = 18, H = prod * rowH + 30, colW = (W - 160) / sz.length;
      const draw = (lvl, y0, y1, px, py, path) => {
        if (lvl === sz.length){ svg += `<text x="${px + 8}" y="${py + 4}">${path.join('·')}</text>`; return; }
        const k = sz[lvl], h = (y1 - y0) / k;
        for (let i = 0; i < k; i++){ const y = y0 + h * (i + .5), x = 20 + colW * (lvl + 1), lab = (nm[lvl] || 'S' + (lvl + 1)).slice(0, 2) + (i + 1);
          svg += `<line x1="${px}" y1="${py}" x2="${x}" y2="${y}" style="stroke:var(--a${lvl % 3 + 1});stroke-width:1.4"/><circle cx="${x}" cy="${y}" r="3" style="fill:var(--a${lvl % 3 + 1})"/>`;
          if (lvl < sz.length - 1 || prod <= 36) svg += `<text x="${x - 4}" y="${y - 5}" text-anchor="end" style="font-size:10px">${lab}</text>`;
          draw(lvl + 1, y0 + h * i, y0 + h * (i + 1), x, y, path.concat([lab])); }
      };
      draw(0, 20, H - 10, 20, H / 2, []);
      svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="tree diagram">${sz.map((n, i) => `<text x="${20 + colW * (i + 1)}" y="12" text-anchor="middle" style="font-weight:600">${nm[i] || 'Stage ' + (i + 1)}</text>`).join('')}${svg}</svg>`;
    } else svg = '<p class="note">Tree hidden: too many branches to draw (keep the product ≤ 36). The counts below still work.</p>';
    $('#tOut').innerHTML = svg + `<div class="stats-row"><div class="stat acc"><span>AND: one of each, in stages</span><b>${sz.join(' × ')} = ${prod}</b></div><div class="stat a2"><span>OR: just ONE item from any stage</span><b>${sz.join(' + ')} = ${sum}</b></div></div><p class="note">Every leaf of the tree is one complete choice: count the leaves = ${prod}.</p>`;
  };
  $('#tsz').oninput = tree; $('#tnm').oninput = tree; $$('[data-tp]').forEach(b => b.onclick = () => { const [a, c] = b.dataset.tp.split('|'); $('#tsz').value = a; $('#tnm').value = c; tree(); }); tree();
  const nb = () => {
    const D = $$('#digs input:checked').map(i => +i.value), k = +$('#nk').value, rep = $('#nrep').checked, cond = $('#ncond').value; $('#nkv').textContent = k;
    const okLast = d => cond === 'none' || (cond === 'even' && d % 2 === 0) || (cond === 'odd' && d % 2 === 1) || (cond === 'd5' && d % 5 === 0);
    const res = [], byLast = {}; let guard = 0;
    const rec = (pre, used) => { if (guard > 200000) return; if (pre.length === k){ guard++; const last = pre[k - 1]; if (okLast(last)){ res.push(pre.join('')); byLast[last] = (byLast[last] || 0) + 1; } return; }
      for (const d of D){ if (pre.length === 0 && d === 0 && k > 1) continue; if (!rep && used.has(d)) continue; used.add(d); rec(pre.concat([d]), rep ? new Set() : used); if (!rep) used.delete(d); } };
    rec([], new Set());
    const z = D.includes(0) ? 1 : 0, n = D.length;
    let expl = '';
    if (cond === 'none'){ const bx = Array.from({length:k}, (_, i) => [i === 0 ? (k > 1 && z ? 'first (no 0)' : 'first') : `place ${i + 1}`, rep ? (i === 0 && k > 1 ? n - z : n) : (i === 0 ? n - (k > 1 ? z : 0) : n - i)]);
      expl = `<p>Box method: ${boxRow(bx)} = <b>${I(bx.reduce((p, b) => p * b[1], 1))}</b></p>`; }
    else expl = `<p>Fill the last box first. Split by the last digit:</p>${table(['Last digit', 'Numbers'], Object.entries(byLast).map(([d, c]) => [d, I(c)]), {})}<p>${Object.values(byLast).map(I).join(' + ') || '0'} = <b>${I(res.length)}</b>${!rep && z && byLast[0] != null ? ` · notice "ends in 0" gives more numbers, because 0 is then not competing for the first place.` : ''}</p>`;
    $('#nOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>Numbers you can make</span><b>${I(res.length)}</b></div><div class="stat"><span>Digits</span><b>${D.join(', ') || '—'}</b></div></div>${expl}<p class="note">${res.length ? 'First few: ' + res.slice(0, 24).join(', ') + (res.length > 24 ? ' …' : '') : 'No number possible: check the digits.'}</p>`;
  };
  $$('#digs input').forEach(i => i.onchange = nb); $('#nk').oninput = nb; $('#nrep').onchange = nb; $('#ncond').onchange = nb; nb();
};

/* --- word lab --- */
R8.perm = () => `
 <section class="panel"><h2>Word lab: arrangements with conditions</h2>
  <p class="big-idea"><b>Big idea:</b> n different letters can be arranged in n! ways. Identical letters swap without making a new word, so divide by their factorials. "Together" ⇒ glue into one block. "No two together" ⇒ gap method.</p>
  <div class="ctrl"><label>Word <input class="inp" id="wIn" value="FRAGILE" style="width:180px;text-transform:uppercase"></label>
   <span class="actions">${['FRAGILE', 'SUNDAY', 'LAUGHTER', 'AGAIN', 'GANIT', 'MATHEMATICS', 'ASSASSINATION', 'BANANA', 'COMMERCE'].map(w => `<button class="btn small" data-w="${w}">${w}</button>`).join('')}</span></div>
  <div id="wOut"></div></section>
 <section class="panel"><h2>Grid paths = arrangements of → and ↑</h2>
  <div class="ctrl"><label>→ steps <input type="range" id="gR" min="1" max="8" value="6"><span class="val" id="gRv"></span></label><label>↑ steps <input type="range" id="gU" min="1" max="6" value="5"><span class="val" id="gUv"></span></label><button class="btn small" id="gNew">Show another path</button></div>
  <div id="gOut"></div></section>
 <section class="panel"><h3>Restricted permutations: the toolkit</h3>
  ${table(['Condition', 'Method', 'Formula (n distinct)'], [['A given object in a fixed place', 'Fix it; arrange the rest', '(n − 1)!'], ['Begins with S, not ending with Y', '(begin S) − (begin S and end Y)', '(n − 1)! − (n − 2)!'], ['k objects together', 'Glue into a block; × inside arrangements', '(n − k + 1)! × k!'], ['k objects never all together', 'Total − together', 'n! − (n − k + 1)! k!'], ['No two of k together', 'Gap method', '(n − k)! × ⁿ⁻ᵏ⁺¹Pₖ'], ['In a circle', 'Fix one, arrange the rest', '(n − 1)!; necklace (n − 1)!/2']], {txt:true})}
  <p class="trap"><b>Trap:</b> "never all together" (total − together) is NOT the same as "no two together" (gap method).</p></section>`;
A8.perm = () => {
  const run = () => {
    const w = $('#wIn').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 14);
    if (w.length < 2){ $('#wOut').innerHTML = '<p class="trap">Type a word with at least 2 letters.</p>'; return; }
    const a = [...w], vo = a.filter(c => VOW.includes(c)), co = a.filter(c => !VOW.includes(c));
    const card = (t, ex) => `<details class="calc"><summary><b>${t}</b>: ${ex.ansText}</summary><ol class="steps">${ex.steps.map((s, i) => `<li class="${i === ex.steps.length - 1 ? 'final' : ''}">${s}</li>`).join('')}</ol></details>`;
    let h = `<div class="stats-row"><div class="stat acc"><span>All arrangements</span><b>${I(multi(a))}</b></div><div class="stat"><span>Letters</span><b>${a.length}</b></div><div class="stat"><span>Repeated</span><b>${repStr(a)}</b></div><div class="stat"><span>Vowels / consonants</span><b>${vo.length} / ${co.length}</b></div></div><div style="display:flex;flex-direction:column;gap:8px">`;
    h += card('All arrangements', buildEx({tpl:T8.word, p:{w}}));
    h += card(`Begin with ${a[0]}`, buildEx({tpl:T8.begin, p:{w, L:a[0]}}));
    if (vo.length >= 2 && co.length){ h += card('All vowels together', buildEx({tpl:T8.together, p:{w}})); h += card('Vowels not all together', buildEx({tpl:T8.never, p:{w}})); }
    if (vo.length >= 2 && vo.length <= co.length + 1) h += card('No two vowels together', buildEx({tpl:T8.noTwo, p:{w}}));
    if (a.length <= 10) h += card(`Dictionary rank of ${w}`, buildEx({tpl:T8.rank, p:{w}}));
    h += '</div><p class="note">Click any line to open its full working.</p>';
    $('#wOut').innerHTML = h;
  };
  $('#wIn').oninput = run; $$('[data-w]').forEach(b => b.onclick = () => { $('#wIn').value = b.dataset.w; run(); }); run();
  const gp = () => {
    const R = +$('#gR').value, U = +$('#gU').value; $('#gRv').textContent = R; $('#gUv').textContent = U;
    const steps = shuffle(Array(R).fill('→').concat(Array(U).fill('↑'))), s = Math.min(44, (Math.min(560, $('#main').clientWidth - 60)) / (R + 1)), W = s * R + 50, H = s * U + 40;
    let g = ''; for (let i = 0; i <= R; i++) g += `<line x1="${20 + i * s}" y1="20" x2="${20 + i * s}" y2="${20 + U * s}" class="gridl"/>`; for (let j = 0; j <= U; j++) g += `<line x1="20" y1="${20 + j * s}" x2="${20 + R * s}" y2="${20 + j * s}" class="gridl"/>`;
    let x = 20, y = 20 + U * s, d = `M${x},${y}`; steps.forEach(t => { if (t === '→') x += s; else y -= s; d += ` L${x},${y}`; });
    g += `<path d="${d}" fill="none" style="stroke:var(--accent);stroke-width:3"/><circle cx="20" cy="${20 + U * s}" r="5" style="fill:var(--ink)"/><circle cx="${20 + R * s}" cy="20" r="5" style="fill:var(--ink)"/><text x="10" y="${34 + U * s}">P</text><text x="${26 + R * s}" y="16">Q</text>`;
    $('#gOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="grid path">${g}</svg><p>This path: <span style="font-family:var(--f-mono)">${steps.join('')}</span>. Every path is an arrangement of ${R} → and ${U} ↑, so paths = ${F(`${R + U}!`, `${R}! ${U}!`)} = <b>${I(nCr(R + U, R))}</b>.</p>`;
  };
  $('#gR').oninput = gp; $('#gU').oninput = gp; $('#gNew').onclick = gp; gp();
};

/* --- combinations --- */
R8.comb = () => `
 <section class="panel"><h2>See it: ⁿPᵣ = ⁿCᵣ × r!</h2>
  <p class="big-idea"><b>Big idea:</b> list every arrangement and group the ones that use the same objects. Each group is ONE combination, and it contains r! arrangements. So arrangements = selections × r!.</p>
  <div class="ctrl"><label>n objects <input type="range" id="pn" min="2" max="5" value="4"><span class="val" id="pnv"></span></label><label>r chosen <input type="range" id="pr" min="1" max="4" value="2"><span class="val" id="prv"></span></label></div>
  <div id="pcOut"></div></section>
 <section class="panel"><h2>Pascal's triangle</h2>
  <p class="lede">Each entry is ⁿCᵣ. Click a number: its two "parents" above add up to it (Pascal's rule), and its mirror twin is equal (ⁿCᵣ = ⁿCₙ₋ᵣ). Row n adds up to 2ⁿ.</p>
  <div id="pasc"></div><div id="pascInfo"></div></section>
 <section class="panel"><h2>Points on a circle: lines, triangles, quadrilaterals</h2>
  <div class="ctrl"><label>Points <input type="range" id="cp" min="3" max="12" value="7"><span class="val" id="cpv"></span></label></div>
  <div id="cpOut"></div>
  <p class="trap"><b>Collinear trap:</b> if m of the n points are collinear, lines = ⁿC₂ − ᵐC₂ <b>+ 1</b> (they still make one line) but triangles = ⁿC₃ − ᵐC₃ (no +1).</p></section>
 <section class="panel"><h3>Combinations with repetition: stars and bars</h3>
  <div class="ctrl"><label>Types n <input type="range" id="sn" min="2" max="6" value="3"><span class="val" id="snv"></span></label><label>Items r <input type="range" id="sr" min="1" max="9" value="5"><span class="val" id="srv"></span></label><button class="btn small" id="sNew">Another selection</button></div>
  <div id="sbOut"></div></section>`;
A8.comb = () => {
  const pc = () => {
    const n = +$('#pn').value; $('#pr').max = n; const r = Math.min(+$('#pr').value, n); $('#pnv').textContent = n; $('#prv').textContent = r;
    const L = 'ABCDE'.slice(0, n).split(''), combs = [];
    const rc = (st, cur) => { if (cur.length === r){ combs.push(cur); return; } for (let i = st; i < n; i++) rc(i + 1, cur.concat(L[i])); }; rc(0, []);
    const perms = arr => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms(arr.filter((_, j) => j !== i)).map(p => [x].concat(p)));
    $('#pcOut').innerHTML = `<div class="tablewrap"><table><thead><tr><th class="txt">Combination (selection)</th><th class="txt">Its arrangements (${r}! = ${fact(r)} each)</th></tr></thead><tbody>${combs.map(c => `<tr><td class="txt"><b>{${c.join(', ')}}</b></td><td class="txt" style="font-family:var(--f-mono)">${perms(c).map(p => p.join('')).join('  ')}</td></tr>`).join('')}</tbody></table></div>
     <div class="stats-row"><div class="stat a2"><span>${C_(n, r)} rows</span><b>${nCr(n, r)}</b></div><div class="stat"><span>× r!</span><b>${fact(r)}</b></div><div class="stat acc"><span>${P_(n, r)} arrangements</span><b>${nPr(n, r)}</b></div></div>`;
  };
  $('#pn').oninput = pc; $('#pr').oninput = pc; pc();
  const N = 10; let sel = [6, 2];
  const pas = () => {
    const [sn, sr] = sel; let h = '<div class="pasc">';
    for (let n = 0; n <= N; n++){ h += '<div class="prow">'; for (let r = 0; r <= n; r++){ const cls = n === sn && r === sr ? 'sel' : (n === sn - 1 && (r === sr || r === sr - 1)) ? 'par' : (n === sn && r === sn - sr) ? 'twin' : ''; h += `<button class="pc ${cls}" data-n="${n}" data-r="${r}" title="${n}C${r}">${nCr(n, r)}</button>`; } h += '</div>'; }
    $('#pasc').innerHTML = h + '</div>';
    $('#pascInfo').innerHTML = `<div class="calc"><p><b>${C_(sn, sr)} = ${nCr(sn, sr)}</b> = ${F(sn + '!', `${sr}! ${sn - sr}!`)}</p>${sn && sr && sr < sn ? `<p>Pascal: ${C_(sn - 1, sr)} + ${C_(sn - 1, sr - 1)} = ${nCr(sn - 1, sr)} + ${nCr(sn - 1, sr - 1)} = ${nCr(sn, sr)} <span class="badge">parents</span></p>` : ''}<p>Symmetry: ${C_(sn, sr)} = ${C_(sn, sn - sr)} <span class="badge ok">twin</span>; row ${sn} total = 2<sup>${sn}</sup> = ${Math.pow(2, sn)}</p></div>`;
    $$('#pasc .pc').forEach(b => b.onclick = () => { sel = [+b.dataset.n, +b.dataset.r]; pas(); });
  };
  pas();
  const cp = () => {
    const n = +$('#cp').value; $('#cpv').textContent = n; const S = 240, c = S / 2, R = 100, pts = Array.from({length:n}, (_, i) => [c + R * Math.cos(2 * Math.PI * i / n - Math.PI / 2), c + R * Math.sin(2 * Math.PI * i / n - Math.PI / 2)]);
    let g = `<circle cx="${c}" cy="${c}" r="${R}" fill="none" style="stroke:var(--line)"/>`;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){ const side = j === i + 1 || (i === 0 && j === n - 1); g += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" style="stroke:${side ? 'var(--a2)' : 'var(--a1)'};stroke-width:${side ? 2 : 1};opacity:${side ? 1 : .55}"/>`; }
    pts.forEach(p => g += `<circle cx="${p[0]}" cy="${p[1]}" r="4" style="fill:var(--ink)"/>`);
    $('#cpOut').innerHTML = `<div class="grid2"><svg class="chart" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" style="max-width:260px" role="img" aria-label="points on a circle">${g}</svg>
     <div>${table(['Count', 'Formula', 'Value'], [['Chords (lines)', C_(n, 2), nCr(n, 2)], ['Triangles', C_(n, 3), nCr(n, 3)], ['Quadrilaterals', C_(n, 4), nCr(n, 4)], [`Diagonals of the ${n}-gon`, `${C_(n, 2)} − ${n} = n(n − 3)/2`, n * (n - 3) / 2]], {firstTxt:true})}<p class="note"><span style="color:var(--a2)">■ sides</span> · <span style="color:var(--a1)">■ diagonals</span></p></div></div>`;
  };
  $('#cp').oninput = cp; cp();
  const sb = () => {
    const n = +$('#sn').value, r = +$('#sr').value; $('#snv').textContent = n; $('#srv').textContent = r;
    const bars = shuffle([...Array(n + r - 1).keys()]).slice(0, n - 1).sort((x, y) => x - y), seq = [...Array(n + r - 1).keys()].map(i => bars.includes(i) ? '|' : '★');
    const counts = seq.join('').split('|').map(s => s.length);
    $('#sbOut').innerHTML = `<p style="font-size:26px;letter-spacing:6px;font-family:var(--f-mono)">${seq.map(s => s === '|' ? '<b style="color:var(--a1)">|</b>' : '<span style="color:var(--accent)">★</span>').join('')}</p>
     <p>${counts.map((k, i) => `Type ${i + 1}: <b>${k}</b>`).join(' · ')}</p><p>Each selection = an arrangement of ${r} stars and ${n - 1} bars ⇒ ${C_(n + r - 1, r)} = <b>${I(nCr(n + r - 1, r))}</b> selections.</p>`;
  };
  $('#sn').oninput = sb; $('#sr').oninput = sb; $('#sNew').onclick = sb; sb();
};

/* --- which formula trainer --- */
let WTI = 0, WTS = {right:0, done:0, streak:0}, WTO = [];
R8.which = () => `<section class="panel"><h2>Which formula?</h2><p class="big-idea"><b>Ask two questions:</b> Does ORDER matter? Can things REPEAT (or are some identical)? The answer picks the formula.</p><div id="wt"></div></section>`;
A8.which = () => { WTO = shuffle(WT.map((_, k) => k)); WTI = 0; WTS = {right:0, done:0, streak:0}; wtRender(); };
function wtRender(){
  const box = $('#wt'); if (!box) return;
  if (WTI >= WTO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${WTS.right}/${WTS.done}.</b></div><div class="actions"><button class="btn primary" onclick="A8.which()">Play again</button></div>`; return; }
  const [q] = WT[WTO[WTI]];
  box.innerHTML = `<div class="actions"><span class="badge">${WTI + 1} / ${WT.length}</span><span class="badge ok">Correct: ${WTS.right}</span><span class="badge big">Streak: ${WTS.streak}</span></div><p style="font-size:18px">${q}</p><div class="actions">${WT_OPTS.map((o, k) => `<button class="btn wto" data-k="${k}">${o}</button>`).join('')}</div><div id="wtWhy"></div>`;
  $$('.wto', box).forEach(b => b.onclick = () => { if ($('#wtWhy').innerHTML) return; const [, a, why] = WT[WTO[WTI]], k = +b.dataset.k; WTS.done++;
    if (k === a){ WTS.right++; WTS.streak++; b.classList.add('sel'); } else { WTS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.wto[data-k="${a}"]`, box).classList.add('sel'); }
    $('#wtWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${WT_OPTS[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="wtNext">Next</button></div>`;
    $('#wtNext').onclick = () => { WTI++; wtRender(); }; });
}

/* --- sample space explorer --- */
let SPX = 'dice', SPA = 0, SPB = 7;
R8.space = () => `
 <section class="panel"><h2>Sample-space explorer</h2>
  <p class="big-idea"><b>Big idea:</b> an event is a <b>set of outcomes</b>. Count the cells: P(A) = n(A)/n(S). "Given B" means B becomes the new sample space: P(A|B) = n(A ∩ B)/n(B).</p>
  <div class="ctrl"><label>Experiment <select id="spx">${Object.entries(EXPTS).map(([k, v]) => `<option value="${k}" ${k === SPX ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
   <label><span class="badge" style="background:var(--a1);color:#fff">A</span><select id="spa"></select></label><label><span class="badge" style="background:var(--a2);color:#fff">B</span><select id="spb"></select></label>
   <label><input type="checkbox" id="spg"> show "given B" only</label></div>
  <div id="spOut"></div></section>
 <section class="panel"><h2>Relative frequency → probability</h2>
  <p class="lede">Roll two dice many times and track how often the sum is 7. The fraction settles near 1/6 ≈ 0.1667 as the number of trials grows.</p>
  <div class="actions"><button class="btn small" data-sim="10">+10 rolls</button><button class="btn small" data-sim="100">+100</button><button class="btn small" data-sim="1000">+1000</button><button class="btn small" data-sim="0">Reset</button></div><div id="simOut"></div></section>`;
let SIM = {n:0, hit:0, pts:[]};
A8.space = () => {
  const fillSel = () => { const E = EXPTS[SPX]; if (SPA >= E.ev.length) SPA = 0; if (SPB >= E.ev.length) SPB = 1; $('#spa').innerHTML = E.ev.map((e, i) => `<option value="${i}" ${i === SPA ? 'selected' : ''}>${e.l}</option>`).join(''); $('#spb').innerHTML = E.ev.map((e, i) => `<option value="${i}" ${i === SPB ? 'selected' : ''}>${e.l}</option>`).join(''); };
  const run = () => {
    const E = EXPTS[SPX], A = E.ev[SPA], B = E.ev[SPB], g = $('#spg').checked, S = E.S, N = S.length;
    const inA = S.map(A.f), inB = S.map(B.f), nA = inA.filter(Boolean).length, nB = inB.filter(Boolean).length, nAB = S.filter((_, i) => inA[i] && inB[i]).length, nU = nA + nB - nAB;
    const cells = S.map((o, i) => `<div class="sc ${inA[i] ? 'inA' : ''} ${inB[i] ? 'inB' : ''} ${g && !inB[i] ? 'out' : ''}">${E.lab(o)}</div>`).join('');
    const ind = nAB * N === nA * nB, me = nAB === 0, ex = nU === N;
    $('#spOut').innerHTML = `<div class="sgrid" style="grid-template-columns:repeat(${E.cols},minmax(0,1fr))">${cells}</div>
     <p class="note"><span class="sw inA"></span> in A &nbsp; <span class="sw inB"></span> in B (outlined) &nbsp; both = filled and outlined</p>
     ${table(['Quantity', 'Count', 'Probability'], [['n(S)', N, '1'], [`A: ${A.l}`, nA, frac(nA, N)], [`B: ${B.l}`, nB, frac(nB, N)], ['A ∩ B (both)', nAB, frac(nAB, N)], ['A ∪ B (at least one)', `${nA} + ${nB} − ${nAB} = ${nU}`, frac(nU, N)], ["A′ (not A)", N - nA, frac(N - nA, N)], ['Neither', N - nU, frac(N - nU, N)], ['A | B (A given B)', `${nAB} of ${nB}`, nB ? frac(nAB, nB) : 'undefined'], ['B | A', `${nAB} of ${nA}`, nA ? frac(nAB, nA) : 'undefined']], {firstTxt:true})}
     <div class="grid2"><div class="${ind ? 'tip' : 'trap'}"><b>Independent? ${ind ? 'Yes' : 'No'}.</b> P(A)·P(B) = ${frac(nA, N)} × ${frac(nB, N)} = ${frac(nA * nB, N * N)} ${ind ? '=' : '≠'} P(A ∩ B) = ${frac(nAB, N)}.</div>
     <div class="${me ? 'tip' : 'trap'}"><b>Mutually exclusive? ${me ? 'Yes' : 'No'}.</b> ${me ? 'A ∩ B = ∅: they never happen together.' : `They share ${nAB} outcome${nAB > 1 ? 's' : ''}.`} <b>Exhaustive? ${ex ? 'Yes' : 'No'}.</b> ${ex ? 'A ∪ B = S.' : `${N - nU} outcome(s) lie outside both.`}</div></div>`;
  };
  $('#spx').onchange = e => { SPX = e.target.value; SPA = 0; SPB = 1; fillSel(); run(); };
  $('#spa').onchange = e => { SPA = +e.target.value; run(); }; $('#spb').onchange = e => { SPB = +e.target.value; run(); }; $('#spg').onchange = run;
  fillSel(); run();
  const simDraw = () => { $('#simOut').innerHTML = SIM.n ? lineChart([{pts:SIM.pts, color:'var(--accent)'}, {pts:[[SIM.pts[0][0], 1 / 6], [SIM.n, 1 / 6]], color:'var(--a3)', dash:'5 4'}], {xl:'number of rolls', y0:0, y1:0.5, yfmt:t => fmt(t, 2), aria:'relative frequency'}) + `<p>Rolls: <b>${I(SIM.n)}</b> · sum 7: <b>${I(SIM.hit)}</b> · relative frequency = <b>${fmt(SIM.hit / SIM.n, 4)}</b> (theory 0.1667)</p>` : '<p class="note">Press a button to start rolling.</p>'; };
  $$('[data-sim]').forEach(b => b.onclick = () => { const k = +b.dataset.sim; if (!k){ SIM = {n:0, hit:0, pts:[]}; } else for (let i = 0; i < k; i++){ SIM.n++; if (rnd(1, 6) + rnd(1, 6) === 7) SIM.hit++; if (SIM.n < 50 || SIM.n % Math.ceil(SIM.n / 60) === 0) SIM.pts.push([SIM.n, SIM.hit / SIM.n]); } simDraw(); });
  simDraw();
};

/* --- Venn & tree calculator --- */
R8.venn = () => `
 <section class="panel"><h2>Venn calculator</h2>
  <p class="big-idea"><b>Big idea:</b> fill the <b>middle (A ∩ B) first</b>, then "only A" = A − both, "only B" = B − both, and "neither" = total − (A ∪ B). Every question about two events is one of these regions or a ratio of them.</p>
  <div class="ctrl"><label>Mode <select id="vm"><option value="n">counts</option><option value="p">probabilities</option></select></label><label id="vNl">Total <input type="number" id="vN" value="100"></label>
   <label>A <input type="number" id="vA" value="55" step="any"></label><label>B <input type="number" id="vB" value="40" step="any"></label>
   <label><select id="vt"><option value="ab">A ∩ B</option><option value="un">A ∪ B</option></select><input type="number" id="vX" value="25" step="any"></label></div>
  <div class="actions"><button class="btn small" data-vp="n|100|55|40|ab|25">Clubs (Case 1)</button><button class="btn small" data-vp="n|200|80|65|ab|35">Hospital (Case 2)</button><button class="btn small" data-vp="p|1|0.6|0.5|ab|0.3">Sports (Case 3)</button><button class="btn small" data-vp="p|1|0.44|0.24|un|0.6">Dentist (Q21)</button><button class="btn small" data-vp="n|40|28|16|ab|10">Cricket/football</button></div>
  <div id="vOut"></div></section>
 <section class="panel"><h2>Drawing two balls: the tree</h2>
  <p class="lede">Multiply along a branch, add across branches. Without replacement, the second-level fractions change (dependent events).</p>
  <div class="ctrl"><label>Red <input type="range" id="tr" min="1" max="10" value="5"><span class="val" id="trv"></span></label><label>Blue <input type="range" id="tb" min="1" max="10" value="4"><span class="val" id="tbv"></span></label><label><input type="checkbox" id="trep"> with replacement</label></div>
  <div id="trOut"></div></section>`;
A8.venn = () => {
  const run = () => {
    const pm = $('#vm').value === 'p'; $('#vNl').style.display = pm ? 'none' : '';
    const N = pm ? 1 : +$('#vN').value, a = +$('#vA').value, b = +$('#vB').value, x = +$('#vX').value, t = $('#vt').value;
    const ab = t === 'ab' ? x : a + b - x, un = a + b - ab, oA = a - ab, oB = b - ab, ne = N - un, sh = v => pm ? fmt(v, 4) : I(v), pr = v => pm ? fmt(v, 4) : frac(v, N);
    const bad = ab < -1e-9 || oA < -1e-9 || oB < -1e-9 || ne < -1e-9;
    if (bad){ $('#vOut').innerHTML = `<p class="trap"><b>Impossible data.</b> Check: A ∩ B can't exceed A or B, and A ∪ B can't exceed the total. (This is how "can P(A) = 0.6 and P(B) = 0.5 be mutually exclusive?" is answered: 0.6 + 0.5 > 1.)</p>`; return; }
    const W = Math.min(440, $('#main').clientWidth - 44), H = 220;
    const svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="Venn diagram"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="10" fill="none" style="stroke:var(--line)"/>
     <circle cx="${W * .38}" cy="${H / 2}" r="${H * .36}" style="fill:var(--a1);fill-opacity:.18;stroke:var(--a1)"/><circle cx="${W * .62}" cy="${H / 2}" r="${H * .36}" style="fill:var(--a2);fill-opacity:.18;stroke:var(--a2)"/>
     <text x="${W * .26}" y="${H / 2 + 5}" text-anchor="middle" style="font-size:15px;font-weight:700;fill:var(--ink)">${sh(oA)}</text><text x="${W * .5}" y="${H / 2 + 5}" text-anchor="middle" style="font-size:15px;font-weight:700;fill:var(--ink)">${sh(ab)}</text><text x="${W * .74}" y="${H / 2 + 5}" text-anchor="middle" style="font-size:15px;font-weight:700;fill:var(--ink)">${sh(oB)}</text>
     <text x="${W * .2}" y="28" style="fill:var(--a1);font-weight:700">A</text><text x="${W * .78}" y="28" style="fill:var(--a2);font-weight:700">B</text><text x="${W - 14}" y="${H - 12}" text-anchor="end">neither: ${sh(ne)}</text></svg>`;
    const ind = Math.abs(ab * N - a * b) < 1e-9 * Math.max(1, N * N);
    $('#vOut').innerHTML = `<div class="grid2">${svg}<div>${table(['Asked', 'Working', 'Answer'], [
      ['P(A ∪ B), at least one', `${sh(a)} + ${sh(b)} − ${sh(ab)}`, pr(un)], ['P(A ∩ B), both', t === 'un' ? `${sh(a)} + ${sh(b)} − ${sh(x)}` : 'given', pr(ab)], ['Only A', `${sh(a)} − ${sh(ab)}`, pr(oA)], ['Only B', `${sh(b)} − ${sh(ab)}`, pr(oB)],
      ['Exactly one', `${sh(oA)} + ${sh(oB)}`, pr(oA + oB)], ['Neither', `${pm ? 1 : N} − ${sh(un)}`, pr(ne)], ['P(A | B)', `${sh(ab)} ÷ ${sh(b)}`, b ? (pm ? fmt(ab / b, 4) : frac(ab, b)) : '—'], ['P(B | A)', `${sh(ab)} ÷ ${sh(a)}`, a ? (pm ? fmt(ab / a, 4) : frac(ab, a)) : '—']], {firstTxt:true})}</div></div>
     <div class="${ind ? 'tip' : 'trap'}"><b>Independent? ${ind ? 'Yes' : 'No'}.</b> P(A)·P(B) = ${fmt(a / N, 4)} × ${fmt(b / N, 4)} = ${fmt(a * b / N / N, 4)} ${ind ? '=' : '≠'} P(A ∩ B) = ${fmt(ab / N, 4)}. <b>Mutually exclusive? ${ab === 0 ? 'Yes' : 'No'}</b> (A ∩ B ${ab === 0 ? '= ∅' : '≠ ∅'}).</div>`;
  };
  ['#vm', '#vN', '#vA', '#vB', '#vt', '#vX'].forEach(s => $(s).oninput = $(s).onchange = run);
  $$('[data-vp]').forEach(b => b.onclick = () => { const [m, N, a, bb, t, x] = b.dataset.vp.split('|'); $('#vm').value = m; $('#vN').value = N; $('#vA').value = a; $('#vB').value = bb; $('#vt').value = t; $('#vX').value = x; run(); });
  run();
  const tr = () => {
    const r = +$('#tr').value, b = +$('#tb').value, rep = $('#trep').checked, n = r + b, n2 = rep ? n : n - 1; $('#trv').textContent = r; $('#tbv').textContent = b;
    const leaves = [['R', 'R', r, rep ? r : r - 1], ['R', 'B', r, b], ['B', 'R', b, r], ['B', 'B', b, rep ? b : b - 1]];
    const W = Math.min(620, $('#main').clientWidth - 44), H = 250, x0 = 20, x1 = W * .32, x2 = W * .6, ys = [40, 95, 155, 210], y1 = [67, 182];
    let g = `<circle cx="${x0}" cy="${H / 2}" r="4" style="fill:var(--ink)"/>`;
    [[0, 'R', r], [1, 'B', b]].forEach(([i, c, k]) => { g += `<line x1="${x0}" y1="${H / 2}" x2="${x1}" y2="${y1[i]}" style="stroke:var(--${c === 'R' ? 'neg' : 'a2'});stroke-width:2"/><text x="${(x0 + x1) / 2}" y="${(H / 2 + y1[i]) / 2 - 6}" text-anchor="middle">${k}/${n}</text><text x="${x1 + 6}" y="${y1[i] + 4}" style="font-weight:700">${c}</text>`; });
    leaves.forEach(([c1, c2, k1, k2], j) => { const py = y1[j < 2 ? 0 : 1]; g += `<line x1="${x1 + 18}" y1="${py}" x2="${x2}" y2="${ys[j]}" style="stroke:var(--${c2 === 'R' ? 'neg' : 'a2'});stroke-width:2"/><text x="${(x1 + x2) / 2 + 8}" y="${(py + ys[j]) / 2 - 5}" text-anchor="middle">${k2}/${n2}</text><text x="${x2 + 6}" y="${ys[j] + 4}" style="font-weight:700">${c1}${c2}: ${frac(k1 * k2, n * n2)}</text>`; });
    const P = (k1, k2) => k1 * k2 / (n * n2);
    $('#trOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="probability tree">${g}</svg>
     <div class="stats-row"><div class="stat"><span>Both red</span><b>${frac(r * (rep ? r : r - 1), n * n2)}</b></div><div class="stat"><span>One of each (RB + BR)</span><b>${frac(2 * r * b, n * n2)}</b></div><div class="stat"><span>At least one red = 1 − P(BB)</span><b>${frac(n * n2 - b * (rep ? b : b - 1), n * n2)}</b></div><div class="stat acc"><span>Check: all leaves add to</span><b>${fmt(leaves.reduce((s, l) => s + P(l[2], l[3]), 0), 4)}</b></div></div>
     <p class="note">${rep ? 'With replacement the 2nd-draw fractions are the same as the 1st: the draws are independent.' : `Without replacement: P(2nd red | 1st red) = ${r - 1}/${n - 1} but P(2nd red | 1st blue) = ${r}/${n - 1}. Different ⇒ dependent.`}</p>`;
  };
  ['#tr', '#tb'].forEach(s => $(s).oninput = tr); $('#trep').onchange = tr; tr();
};

/* --- examples, quiz, sheet --- */
let EXF8 = 'all';
R8.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX8.length} questions from the CBSE book (examples, Check Your Progress, practice, MCQs, case studies) plus unlimited random practice. Probabilities: type a fraction like 55/221 or a decimal.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS8)].map(([k, v]) => `<button class="btn small ${EXF8 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS8).filter(([k]) => GEN8[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX8.filter(e => EXF8 === 'all' || e.topic === EXF8).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS8[e.topic]}, e)))).join('')}</div>`;
A8.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF8 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx8(b.dataset.gen), {fresh:true})));
};
R8.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
A8.quiz = () => quizStart();
R8.sheet = () => `
 <section class="panel"><h2>Formula sheet: Combinatorics</h2>
  ${table(['', 'Repetition NOT allowed', 'Repetition allowed'], [['Arrange (order matters)', 'ⁿPᵣ = n!/(n − r)!', 'nʳ'], ['Select (order does not matter)', 'ⁿCᵣ = n!/[r!(n − r)!]', 'ⁿ⁺ʳ⁻¹Cᵣ'], ['Identical objects (p, q alike)', 'n!/(p! q! …)', ''], ['Circle', '(n − 1)!; necklace (n − 1)!/2', '']], {txt:true})}
  <div class="formula"><span class="f">n! = n(n − 1)!, 0! = 1</span><span class="f">ⁿPᵣ = ⁿCᵣ × r!</span><span class="f">ⁿCᵣ = ⁿCₙ₋ᵣ</span><span class="f">ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ</span><span class="f">ⁿCₐ = ⁿC_b ⇒ a = b or a + b = n</span><span class="f">diagonals n(n − 3)/2</span><span class="f">lines ⁿC₂ − ᵐC₂ + 1</span><span class="f">triangles ⁿC₃ − ᵐC₃</span><span class="f">parallelograms ᵐC₂ × ⁿC₂</span></div></section>
 <section class="panel"><h2>Formula sheet: Probability</h2>
  <div class="formula"><span class="f">P(E) = n(E)/n(S)</span><span class="f">P(A′) = 1 − P(A)</span><span class="f">P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</span><span class="f">ME: P(A ∪ B) = P(A) + P(B)</span><span class="f">P(A|B) = P(A ∩ B)/P(B)</span><span class="f">P(A ∩ B) = P(B)·P(A|B)</span><span class="f">Independent: P(A ∩ B) = P(A)P(B)</span><span class="f">At least one = 1 − P(none)</span><span class="f">Exactly one = P(A) + P(B) − 2P(A ∩ B)</span></div>
  ${table(['Type', 'Test', 'Example'], [['Mutually exclusive', 'A ∩ B = ∅', 'even and odd on one die'], ['Exhaustive', 'A ∪ B ∪ … = S', '≤ 4 and ≥ 3 on a die'], ['Independent', 'P(A ∩ B) = P(A)P(B)', 'head on a coin and 6 on a die'], ['Dependent', 'P(A ∩ B) ≠ P(A)P(B)', 'two cards without replacement'], ['Impossible / sure', 'P = 0 / P = 1', '7 on a die / ≤ 6 on a die']], {txt:true})}
  <p class="note">Must-know counts: n coins → 2ⁿ outcomes; two dice → 36 (sum s has 6 − |s − 7| ways); deck 52 = 4 suits × 13; 26 red; 12 face cards; 4 of each rank.</p></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Using P for a committee, team, handshake, chord or hand of cards (should be C), or C for posts, digits, words or seats (should be P).</li>
  <li>Letting 0 lead a number. With conditions on the last digit, split "ends in 0" and "does not end in 0".</li>
  <li>"Not all together" (total − together) vs "no two together" (gap method).</li>
  <li>Forgetting × k! inside a glued block, or the +1 for collinear points in lines.</li>
  <li>Thinking mutually exclusive means independent: ME events with non-zero probabilities are dependent.</li>
  <li>P(A|B): divide by the GIVEN event (B), not by A or by the total.</li>
  <li>Without replacement: reduce both the favourable count and the total for the second draw.</li>
  <li>Book slips to know: one-way tickets for 21 towns = 420 (not 210); MCQ 14 = 45% (not 30%); Q20 = 55/221 (not 331/1326); "sum &lt; 12" is not a sure event.</li></ul></section>`;

LAB.examples = EX8;
