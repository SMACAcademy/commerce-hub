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

/* =====================================================================================================
   UPGRADE 2026-12-06 · every concept tab gets (1) a ▶ Play scene that builds the working, (2) an example
   dropdown (xbox) whose items load into that scene, (3) "Commerce in action" cards.
   Items are made by the SAME T8 templates as the Worked examples tab: X8(kind, p, {t, tag, q, s, biz}) keeps
   kind + p on the item, so tests/test08.py recomputes every answer from p (and every fixed item by title).
   Scenes (id = xbox id): ct count · pm arrangements · cb selections · sp sample space · vn Venn · tr tree.
   SC8[id].draw(s, t) draws frame t ∈ [0, 1] and returns the value the picture ends on; the test checks it
   equals the item's answer unless s.eq === false (the picture shows a step, e.g. 5!/3! = 20 for "find n").
   ===================================================================================================== */
const ph8 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const svg8 = (W, H, inner, aria) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}" style="width:100%;height:auto;font-family:var(--f-mono);font-size:13px">${inner}</svg>`;
const st8 = (l, v, c = '') => `<div class="stat ${c}"><span>${l}</span><b${String(v).length > 10 ? ' style="font-size:15px;overflow-wrap:anywhere"' : ''}>${v}</b></div>`;
const strip8 = h => String(h).replace(/<[a-zA-Z\/][^>]*>/g, '');
const num8 = v => Number.isInteger(v) ? I(v) : fmt(v, 4);
const sup8 = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), sub8 = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const Cu8 = (n, r) => `${sup8(n)}C${sub8(r)}`, Pu8 = (n, r) => `${sup8(n)}P${sub8(r)}`;
const KIND8 = f => Object.keys(T8).find(k => T8[k] === f);
const COL8 = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--accent)', 'var(--neg)', 'var(--pos)'];
const tile8 = (x, y, w, txt, col, a = 1) => { const fs = Math.max(9, Math.min(16, w * .45)); return `<g opacity="${a.toFixed(2)}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" rx="${Math.min(7, w / 5).toFixed(1)}" style="fill:${col};fill-opacity:.16;stroke:${col};stroke-width:1.5"/><text x="${(x + w / 2).toFixed(1)}" y="${(y + w / 2 + fs * .36).toFixed(1)}" text-anchor="middle" style="font-weight:700;fill:var(--ink);font-size:${fs.toFixed(1)}px">${txt}</text></g>`; };
const SC8 = {}, ST8 = {};
const scene8 = (sec, label) => `${player(sec, label)}<div class="scene"><div id="${sec}G"></div><div id="${sec}R" style="display:flex;flex-direction:column;gap:8px;min-width:0"></div></div>`;
function mount8(sec, s){
  if (s) ST8[sec] = JSON.parse(JSON.stringify(s)); else if (!ST8[sec]) ST8[sec] = SC8[sec].def();
  if (!document.getElementById(sec + 'G')) return;
  if (PLAY[sec]) PLAY[sec].on = false;
  const st = ST8[sec]; playLoop(sec, SC8[sec].secs || 5, t => { SC8[sec].val = SC8[sec].draw(st, t); }, 1);
}
const load8 = sec => it => { if (it.s) mount8(sec, it.s); };
const X8 = (kind, p, o) => { const r = T8[kind](p); return Object.assign({tag:'Book', kind, p, steps:r.steps, ans:r.ans, ansText:r.ansText}, o); };
const XE8 = (id, o) => { const e = EX8.find(x => x.id === id); return X8(KIND8(e.tpl), e.p, Object.assign({q:e.q, ex:id}, o)); };
const XG8 = (g, sOf) => { const kind = KIND8(g.tpl), r = g.tpl(g.p), t = strip8(g.q); return {t:t.length > 62 ? t.slice(0, 60) + '…' : t, tag:'New', q:g.q, kind, p:g.p, steps:r.steps, ans:r.ans, ansText:r.ansText, s:sOf(kind, g.p)}; };
const biz8 = cards => `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${cards.map(([t, h]) => bizCard(t, h)).join('')}</div></section>`;
const exh8 = '<h3 style="margin-top:14px">Examples: pick one and it loads into the picture above</h3>';

/* ---------- ledger: the working of a "cases / complement / stages" solution, one line at a time ---------- */
function ledger8(rows, t){
  const W = 520, n = rows.length, rh = 34, H = 34 + rh * n + 40, runs = []; let run = 0;
  rows.forEach(([, v, op], i) => { run = !i || !op ? v : op === '+' ? run + v : op === '−' ? run - v : op === '×' ? run * v : run / v; runs.push(run); });
  const ml = Math.max(...rows.map(r => r[0].length)), mv = Math.max(...rows.map(r => num8(r[1]).length)) + 2, fs = Math.min(14, 488 / ((ml + mv + 2) * 0.62));
  let g = `<text x="10" y="18" style="fill:var(--muted);font-size:12px">the working, one line at a time</text>`, last = -1;
  rows.forEach(([lab, v, op], i) => { const a = ph8(t, i / n * 0.85, (i + 0.7) / n * 0.85); if (a <= 0) return; last = i; const y = 28 + rh * i;
    g += `<g opacity="${a.toFixed(2)}"><rect x="4" y="${y}" width="${W - 8}" height="${rh - 6}" rx="7" style="fill:${COL8[i % 4]};fill-opacity:.12"/><text x="12" y="${y + rh / 2 + 2}" style="font-size:${fs.toFixed(1)}px;fill:var(--ink)">${lab}</text><text x="${W - 12}" y="${y + rh / 2 + 2}" text-anchor="end" style="font-size:${fs.toFixed(1)}px;font-weight:700;fill:var(--ink)">${i && op ? op + ' ' : ''}${num8(v)}</text></g>`; });
  const yT = 28 + rh * n + 4, done = t >= 0.9;
  g += `<line x1="4" x2="${W - 4}" y1="${yT}" y2="${yT}" style="stroke:var(--ink);stroke-width:1.2"/><text x="12" y="${yT + 24}" style="font-weight:700;fill:var(--ink)">${done ? 'Result' : 'Running value'}</text><text x="${W - 12}" y="${yT + 24}" text-anchor="end" style="font-weight:700;font-size:17px;fill:var(--accent)">${last < 0 ? '…' : num8(runs[last]) + (done ? '' : ' …')}</text>`;
  return {svg:svg8(W, H, g, 'calculation building up'), val:runs[n - 1]};
}

/* =========================== COUNT tab · scene ct: boxes fill, factorials cancel, cases add =========================== */
function ctDraw(s, t){
  const W = 520; let svg, val, side;
  if (s.m === 'calc'){ const L = ledger8(s.rows, t); svg = L.svg; val = L.val;
    side = `<div class="stats-row">${st8('Result', t >= 0.9 ? num8(val) : '…', 'acc')}</div><p class="note" style="margin:0">${s.cap || '"+" joins alternatives (OR, add); "×" joins stages (AND, multiply); "−" removes cases that are not allowed.'}</p>`; }
  else if (s.m === 'fact'){
    const n = s.n, r = s.r, tw = Math.min(36, (W - 20) / n - 4), x0 = (W - n * (tw + 4) + 4) / 2, c = ph8(t, 0.5, 0.85); let g = '';
    for (let i = 0; i < n; i++){ const a = ph8(t, i / n * 0.45, (i + 1) / n * 0.45), x = x0 + i * (tw + 4), cut = i >= r; if (a <= 0) continue;
      g += tile8(x, 40, tw, n - i, cut && c > 0 ? 'var(--a2)' : 'var(--a1)', a);
      if (cut && c > 0) g += `<line x1="${(x + 3).toFixed(1)}" y1="${(40 + tw - 3).toFixed(1)}" x2="${(x + 3 + (tw - 6) * c).toFixed(1)}" y2="${(40 + tw - 3 - (tw - 6) * c).toFixed(1)}" style="stroke:var(--neg);stroke-width:2.2"/>`; }
    g += `<text x="${W / 2}" y="22" text-anchor="middle" style="fill:var(--muted);font-size:12px">${n}! written as a product: ${n} × ${n - 1 > 0 ? (n - 1) + ' × … × 1' : '1'}</text>`;
    val = nPr(n, r);
    if (t >= 0.46) g += `<text x="${W / 2}" y="${40 + tw + 30}" text-anchor="middle" style="fill:var(--ink)">${n}! = ${I(fact(n))}</text>`;
    if (c >= 1 && r < n) g += `<text x="${W / 2}" y="${40 + tw + 56}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${n}!/${n - r}! = ${Array.from({length:r}, (_, i) => n - i).join(' × ')} = ${I(val)}</text>`;
    svg = svg8(W, 40 + tw + 72, g, 'factorial tiles cancelling');
    side = `<div class="stats-row">${r < n ? st8(`${n}!`, t >= 0.46 ? I(fact(n)) : '…', 'a1') : ''}${r < n ? st8(`÷ ${n - r}!`, c >= 1 ? I(fact(n - r)) : '…', 'a2') : ''}${st8(r < n ? `${n}!/${n - r}!` : `${n}!`, t >= 0.9 ? I(val) : '…', 'acc')}</div><p class="note" style="margin:0">${s.cap || (r < n ? `The green tiles are ${n - r}!: they cancel top and bottom, leaving the top ${r} factor${r > 1 ? 's' : ''}.` : `${n}! multiplies every whole number from ${n} down to 1.`)}</p>`; }
  else { const k = s.bx.length, bw = Math.min(70, (W - 20) / k - 8), x0 = (W - k * (bw + 8) + 8) / 2, tot = s.bx.reduce((p, b) => p * b[1], 1), T = s.minus ? 0.72 : 0.88, shown = []; let g = '';
    val = s.minus ? tot - s.minus[1] : tot;
    s.bx.forEach(([, n], i) => { const a = ph8(t, i / k * T, (i + 0.75) / k * T), x = x0 + i * (bw + 8);
      g += `<rect x="${x.toFixed(1)}" y="34" width="${bw.toFixed(1)}" height="${bw.toFixed(1)}" rx="8" style="fill:${a > 0 ? 'var(--accent-soft)' : 'none'};stroke:var(--accent);stroke-width:1.5"/><text x="${(x + bw / 2).toFixed(1)}" y="${(34 + bw + 16).toFixed(1)}" text-anchor="middle" style="fill:var(--muted);font-size:11px">${i + 1}</text>`;
      if (a > 0){ shown.push(n); g += `<text x="${(x + bw / 2).toFixed(1)}" y="${(34 + bw / 2 + 7).toFixed(1)}" text-anchor="middle" style="font-size:${(12 + 8 * a).toFixed(1)}px;font-weight:700;fill:var(--ink);opacity:${a.toFixed(2)}">${n}</text>`; }
      if (i < k - 1) g += `<text x="${(x + bw + 4).toFixed(1)}" y="${(34 + bw / 2 + 5).toFixed(1)}" text-anchor="middle" style="fill:var(--muted);font-size:12px">×</text>`; });
    g += `<text x="${W / 2}" y="18" text-anchor="middle" style="fill:var(--muted);font-size:12px">one box per place · most restricted box first</text>`;
    const pl = `${shown.length ? shown.join(' × ') : '…'}${shown.length === k && t >= T ? ' = ' + I(tot) : ' …'}`;
    g += `<text x="${W / 2}" y="${(34 + bw + 44).toFixed(1)}" text-anchor="middle" style="font-weight:700;fill:var(--ink);font-size:${pl.length > 52 ? 11 : 14}px">${pl}</text>`;
    if (s.minus && t >= 0.8) g += `<text x="${W / 2}" y="${(34 + bw + 70).toFixed(1)}" text-anchor="middle" style="font-weight:700;fill:var(--neg)">− ${I(s.minus[1])} not allowed = ${I(val)}</text>`;
    svg = svg8(W, 34 + bw + (s.minus ? 84 : 58), g, 'box method');
    side = `<div style="display:flex;flex-direction:column;gap:3px">${s.bx.map(([l, n], i) => `<div class="note" style="margin:0;opacity:${ph8(t, i / k * T, (i + 0.75) / k * T) > 0 ? 1 : .35}">Box ${i + 1} · ${l}: <b>${n}</b></div>`).join('')}</div>${s.minus ? `<p class="note" style="margin:0">Then remove: ${s.minus[0]} = ${I(s.minus[1])}</p>` : ''}<div class="stats-row">${st8('Ways', t >= 0.95 ? I(val) : '…', 'acc')}</div>`; }
  $('#ctG').innerHTML = svg; $('#ctR').innerHTML = side; return val;
}
SC8.ct = {secs:5, def:() => ({m:'box', bx:[['hundreds (not 0)', 4], ['tens', 4], ['units', 3]]}), draw:ctDraw};
const sCt8 = (k, p) => k === 'boxes' ? {m:'box', bx:p.bx, minus:p.minus || null} : k === 'cases' ? {m:'calc', rows:p.cs.map((c, i) => [`${c[0]}: ${c[1]}`, c[2], i ? '+' : ''])} : {m:'box', bx:Array.from({length:p.r}, (_, i) => [`place ${i + 1}`, p.n - i])};
const CT_ITEMS = () => [
  XE8('b2', {t:'3-digit numbers from 0, 1, 3, 5, 8 (no repeat)', s:{m:'box', bx:[['hundreds (not 0)', 4], ['tens', 4], ['units', 3]]}}),
  XE8('b3', {t:'3-digit numbers from 0, 1, 3, 5, 8 (repeats allowed)', s:{m:'box', bx:[['hundreds (not 0)', 4], ['tens', 5], ['units', 5]]}}),
  XE8('b1', {t:'Licence plates D _ _ + 4 digits, not 0000', s:{m:'box', bx:EX8.find(e => e.id === 'b1').p.bx, minus:['plates ending 0000', 676]}}),
  XE8('b6', {t:'Numbers 100–999 with 7 in the units place', s:{m:'box', bx:[['hundreds (1–9)', 9], ['tens (0–9)', 10], ['units = 7', 1]]}}),
  XE8('b8', {t:'4-digit numbers, all digits even, no repeat', s:{m:'box', bx:[['thousands (2, 4, 6, 8)', 4], ['hundreds', 4], ['tens', 3], ['units', 2]]}}),
  XE8('b4', {t:'Signals with at least 4 of 5 flags', s:{m:'calc', rows:[['4 flags: 5 × 4 × 3 × 2', 120, ''], ['5 flags: 5 × 4 × 3 × 2 × 1', 120, '+']]}}),
  XE8('b5', {t:'5-digit numbers from 0, 2, 3, 4, 5 divisible by 5', s:{m:'calc', rows:[['ending in 0: the other 4 in 4! ways', 24, ''], ['ending in 5: first box 3 ways × 3!', 18, '+']]}}),
  XE8('p13', {t:'Numbers above 20,00,000 from 1, 3, 0, 3, 2, 3, 2', s:{m:'calc', rows:[['begin with 2: 6!/3!', 120, ''], ['begin with 3: 6!/(2! 2!)', 180, '+']]}}),
  XE8('f1', {t:'7! − 5!', s:{m:'calc', rows:[['7! = 7 × 6 × 5!', 5040, ''], ['take away 5!', 120, '−']]}}),
  XE8('f2', {t:'13!/(2! 11!)', s:{m:'calc', rows:[['13!/11! = 13 × 12', 156, ''], ['divide by 2!', 2, '÷']]}}),
  XE8('f3', {t:'1/9! + 1/10! = x/11!', s:{m:'calc', rows:[['11!/9! = 11 × 10', 110, ''], ['11!/10! = 11', 11, '+']]}}),
  XE8('f4', {t:'(n + 1)! = 20 (n − 1)!', s:{m:'fact', n:5, r:2, eq:false, cap:'(n + 1)!/(n − 1)! = (n + 1) × n must be 20. The tiles show 5!/3! = 5 × 4 = 20, so n + 1 = 5 and n = 4.'}}),
  XE8('f5', {t:'LCM of 5!, 6! and 7!', s:{m:'fact', n:7, r:7, cap:'7! = 7 × 6 × 5!: it contains 5! and 6!, so it is their LCM.'}}),
  XE8('f6', {t:'ⁿP₄ = 20 · ⁿP₂', s:{m:'fact', n:5, r:2, eq:false, cap:'The equation becomes (n − 2)(n − 3) = 20. The tiles show 5!/3! = 5 × 4 = 20, so n − 2 = 5 and n = 7.'}}),
  XE8('f7', {t:'⁵Pᵣ = 2 · ⁶Pᵣ₋₁', s:{m:'fact', n:4, r:2, eq:false, cap:'(7 − r)(6 − r) = 12 = 4!/2! = 4 × 3, so 7 − r = 4 and r = 3.'}}),
  XE8('f8', {t:'n · ¹⁹C₄ = ¹⁹P₄', s:{m:'fact', n:4, r:4, cap:'ⁿPᵣ = ⁿCᵣ × r!, so n = 4! = 24.'}}),
  XE8('b7', {t:'Invest in two entities of different types', tag:'Commerce', s:{m:'calc', rows:[['company and MF: 3 × 5', 15, ''], ['MF and bank: 5 × 2', 10, '+'], ['company and bank: 3 × 2', 6, '+']]},
    biz:'A financial planner counts the possible two-type portfolios before comparing them: inside a pair the choices multiply, across different pairs they add.'}),
  X8('boxes', {ctx:'Main AND drink AND dessert: stages one after another ⇒ multiply.', bx:[['main', 4], ['drink', 3], ['dessert', 2]], find:'number of combos'}, {t:'Café meal combos', tag:'Commerce',
    q:'A café sells 4 mains, 3 drinks and 2 desserts. A "meal combo" is one of each. How many different combos can it advertise?', s:{m:'box', bx:[['main', 4], ['drink', 3], ['dessert', 2]]},
    biz:'One extra dessert makes 4 × 3 × 3 = 36 combos: the menu looks 50% bigger for one new item. Restaurants and online stores plan variety with this multiplication.'}),
  X8('boxes', {ctx:'Letter, letter, digit, digit, digit: 5 boxes, repeats allowed ⇒ multiply.', bx:[['letter', 26], ['letter', 26], ['digit', 10], ['digit', 10], ['digit', 10]], find:'number of codes'}, {t:'Product codes: 2 letters + 3 digits', tag:'Commerce',
    q:'A brand gives every product a code of 2 capital letters followed by 3 digits (repeats allowed), like KT-047. How many codes are possible?', s:{m:'box', bx:[['letter', 26], ['letter', 26], ['digit', 10], ['digit', 10], ['digit', 10]]},
    biz:'SKU codes, invoice series and PNR numbers are designed this way: the firm checks that its format gives more codes than it will ever need.'}),
  X8('cases', {ctx:'A route either goes through the hub OR is direct ⇒ add the two cases; inside the hub case, road AND road ⇒ multiply.', cs:[['Via the hub', '3 × 4', 12], ['Direct', '2', 2]], find:'number of routes'}, {t:'Delivery routes: via the hub or direct', tag:'Commerce',
    q:'From a warehouse to a shop a van can go through a hub (3 roads warehouse → hub, then 4 roads hub → shop) or take one of 2 direct roads. How many routes are there?', s:{m:'calc', rows:[['warehouse → hub roads', 3, ''], ['then hub → shop roads', 4, '×'], ['or a direct road', 2, '+']]},
    biz:'Route planners combine both rules: multiply along a path, add across alternative paths.'}),
  X8('boxes', {ctx:'Size AND colour AND sleeve ⇒ multiply.', bx:[['size', 4], ['colour', 5], ['sleeve', 2]], find:'number of variants'}, {t:'T-shirt variants to stock', tag:'Commerce',
    q:'A T-shirt comes in 4 sizes, 5 colours and 2 sleeve types. How many different variants must a shop stock to have one of each?', s:{m:'box', bx:[['size', 4], ['colour', 5], ['sleeve', 2]]},
    biz:'Every new option multiplies the warehouse: this is why retailers limit colours and sizes for slow-moving items.'}),
  X8('boxes', {ctx:'A PIN may start with 0; no digit repeats ⇒ one fewer choice in each next box.', bx:[['1st digit', 10], ['2nd digit', 9], ['3rd digit', 8], ['4th digit', 7]], find:'number of PINs'}, {t:'Locker PIN: 4 different digits', tag:'Commerce',
    q:'A shop locker PIN has 4 digits (0–9), may start with 0, and no digit may repeat. How many PINs are possible?', s:{m:'box', bx:[['1st digit', 10], ['2nd digit', 9], ['3rd digit', 8], ['4th digit', 7]]},
    biz:'Banning repeats cuts the PINs from 10,000 to 5,040: security teams count before they choose such a rule.'}),
  X8('boxes', {ctx:'Even ⇒ the units box is the most restricted (2, 4 or 6): fill it first. Repeats allowed.', bx:[['units (2, 4, 6)', 3], ['hundreds', 6], ['tens', 6]], find:'number of even numbers'}, {t:'3-digit even numbers from 1–6, repeats allowed', tag:'Exam',
    q:'How many 3-digit even numbers can be formed from the digits 1, 2, 3, 4, 5, 6 if digits may repeat?', s:{m:'box', bx:[['units (2, 4, 6)', 3], ['hundreds', 6], ['tens', 6]]}}),
  X8('boxes', {ctx:'The first digit cannot be 0 (9 ways); after that 0 is allowed but each digit is used once.', bx:[['thousands (1–9)', 9], ['hundreds', 9], ['tens', 8], ['units', 7]], find:'number of numbers'}, {t:'4-digit numbers with all digits different', tag:'Exam',
    q:'How many 4-digit numbers have all their digits different?', s:{m:'box', bx:[['thousands (1–9)', 9], ['hundreds', 9], ['tens', 8], ['units', 7]]}}),
  X8('boxes', {ctx:'Each of the 10 questions is answered T or F, one after another ⇒ multiply 2 ten times.', bx:Array.from({length:10}, (_, i) => [`Q${i + 1}`, 2]), find:'number of answer sheets'}, {t:'Answer sheets for 10 true/false questions', tag:'Exam',
    q:'In how many ways can a student answer 10 true/false questions (every question answered)?', s:{m:'box', bx:Array.from({length:10}, (_, i) => [`Q${i + 1}`, 2])}})];

/* =========================== PERM tab · scene pm: letters slide, glue, fill gaps, sit round a table =========================== */
const toks8 = s => Array.isArray(s.w) ? s.w.slice() : [...s.w];
const isSp8 = (s, x) => (s.sp || VOW).includes(x[0]);
function rank8(w){ let rem = [...w], tot = 0; const rows = []; [...w].forEach(ch => { const sm = [...new Set(rem)].filter(c => c < ch).sort(); let sub = 0; sm.forEach(c => { const r2 = rem.slice(); r2.splice(r2.indexOf(c), 1); sub += multi(r2); }); rows.push({ch, sm, sub}); tot += sub; rem.splice(rem.indexOf(ch), 1); }); return {rows, tot}; }
function pmCount(s){
  if (s.m === 'npr') return nPr(s.n, s.r); if (s.m === 'paths') return nCr(s.R + s.U, s.R);
  const a = toks8(s), sp = a.filter(x => isSp8(s, x)), co = a.filter(x => !isSp8(s, x)), tg = () => multi(co.concat(['■'])) * multi(sp);
  if (s.m === 'word') return multi(a);
  if (s.m === 'begin'){ const rest = a.slice(); rest.splice(rest.indexOf(s.L), 1); let v = multi(rest); if (s.notEnd){ const r2 = rest.slice(); r2.splice(r2.indexOf(s.notEnd), 1); v -= multi(r2); } return v; }
  if (s.m === 'together') return tg();
  if (s.m === 'never') return multi(a) - tg();
  if (s.m === 'noTwo') return multi(co) * nCr(co.length + 1, sp.length) * multi(sp);
  if (s.m === 'even') return nCr(Math.floor(a.length / 2), sp.length) * multi(sp) * multi(co);
  if (s.m === 'circle') return fact(a.length - 1);
  if (s.m === 'rank') return rank8(a.join('')).tot + 1;
}
const PM_NOTE = {word:'Identical letters (same colour) can swap places without making a new word: divide by their factorials.', begin:'The first place is locked; only the rest are arranged.', together:'Glue the special items into ONE block, arrange the units, then arrange inside the block.', never:'"Not all together" = all arrangements − arrangements with the block.', noTwo:'Gap method: place the others first; every gap takes at most one special item.', even:'The special items may use only the shaded even places; the rest fill what is left.', circle:'A round table has no first seat: fix one person, arrange the others ⇒ (n − 1)!.', npr:'Each slot takes one of the items still left: n, n − 1, n − 2, …', rank:'Count the words that come before it in the dictionary, place by place; rank = that count + 1.', paths:'Every shortest path is an arrangement of → and ↑ steps.'};
function pmDraw(s, t){
  const W = 520; let g = '', H = 170; const val = pmCount(s), a = s.w ? toks8(s) : [], n = a.length;
  const col = x => s.m === 'word' ? 'var(--accent)' : isSp8(s, x) ? 'var(--a1)' : 'var(--accent)';
  const rowX = (P, tw, gap) => i => (W - (P * tw + (P - 1) * gap)) / 2 + i * (tw + gap);
  if (s.m === 'word' || s.m === 'begin'){
    let order = a.slice(), rep = Object.entries(cnt(a)).filter(([, c]) => c > 1).map(([k]) => k);
    if (s.m === 'begin'){ const rest = a.slice(); rest.splice(rest.indexOf(s.L), 1); if (s.notEnd && rest[rest.length - 1] === s.notEnd) rest.unshift(rest.pop()); order = [s.L].concat(rest); }
    const tw = Math.min(42, (W - 20) / n - 4), X = rowX(n, tw, 4);
    order.forEach((x, i) => { const aa = ph8(t, i / n * 0.75, (i + 1) / n * 0.75), c = s.m === 'begin' ? (i === 0 ? 'var(--a1)' : 'var(--accent)') : rep.includes(x) ? COL8[rep.indexOf(x) % 6] : 'var(--muted)';
      if (aa > 0) g += tile8(X(i), 60 - 18 * (1 - aa), tw, x, c, aa); });
    if (s.m === 'begin'){ g += `<text x="${X(0) + tw / 2}" y="46" text-anchor="middle" style="fill:var(--a1);font-size:11px">fixed</text>`; if (s.notEnd && t >= 0.85) g += `<text x="${X(n - 1) + tw / 2}" y="46" text-anchor="middle" style="fill:var(--neg);font-size:11px;font-weight:700">≠ ${s.notEnd}</text>`; }
    if (s.m === 'word' && t >= 0.8) g += `<text x="${W / 2}" y="${60 + tw + 34}" text-anchor="middle" style="fill:var(--ink)">${rep.length ? `${n}! ÷ (${rep.map(k => cnt(a)[k] + '!').join(' ')}) = ${I(val)}` : `${n}! = ${I(val)} (all different)`}</text>`;
    if (s.m === 'begin' && t >= 0.9) g += `<text x="${W / 2}" y="${60 + tw + 34}" text-anchor="middle" style="fill:var(--ink)">${I(val)} arrangements</text>`;
    H = 60 + tw + 50; }
  else if (s.m === 'together' || s.m === 'never'){
    const fi = a.findIndex(x => isSp8(s, x)), coB = a.slice(0, fi).filter(x => !isSp8(s, x)).length, co = a.filter(x => !isSp8(s, x)), sp = a.filter(x => isSp8(s, x)), fin = co.slice(0, coB).concat(sp, co.slice(coB));
    const used = fin.map(() => false), pos = a.map(x => { const j = fin.findIndex((y, k) => y === x && !used[k]); used[j] = true; return j; });
    const tw = Math.min(42, (W - 20) / n - 4), X = rowX(n, tw, 4), m = ph8(t, 0.22, 0.65), ap = ph8(t, 0, 0.18);
    a.forEach((x, i) => { const xx = X(i) + (X(pos[i]) - X(i)) * m; g += tile8(xx, 60, tw, x, col(x), ap); });
    if (t >= 0.68){ const bx = X(coB) - 4, bw = sp.length * (tw + 4) + 4; g += `<rect x="${bx}" y="54" width="${bw}" height="${tw + 12}" rx="9" style="fill:none;stroke:var(--a1);stroke-width:2;stroke-dasharray:5 4"/><text x="${bx + bw / 2}" y="46" text-anchor="middle" style="fill:var(--a1);font-size:11px;font-weight:700">1 block</text>`; }
    if (t >= 0.85){ const tot = multi(a), tg = multi(co.concat(['■'])) * multi(sp); g += `<text x="${W / 2}" y="${60 + tw + 36}" text-anchor="middle" style="fill:var(--ink)">${co.length + 1} units: ${I(multi(co.concat(['■'])))} × inside ${I(multi(sp))} = ${I(tg)}</text>`;
      if (s.m === 'never') g += `<text x="${W / 2}" y="${60 + tw + 60}" text-anchor="middle" style="fill:var(--neg);font-weight:700">not all together = ${I(tot)} − ${I(tg)} = ${I(val)}</text>`; }
    H = 60 + tw + (s.m === 'never' ? 74 : 50); }
  else if (s.m === 'noTwo'){
    const co = a.filter(x => !isSp8(s, x)), sp = a.filter(x => isSp8(s, x)), c = co.length, v = sp.length, gaps = c + 1, P = 2 * c + 1, tw = Math.min(40, (W - 20) / P - 3), X = rowX(P, tw, 3), Y = 74;
    const pick = Array.from({length:v}, (_, i) => v === 1 ? 0 : Math.round(i * (gaps - 1) / (v - 1)));
    co.forEach((x, j) => { const aa = ph8(t, j / c * 0.35, (j + 1) / c * 0.35); if (aa > 0) g += tile8(X(2 * j + 1), Y, tw, x, 'var(--accent)', aa); });
    if (t >= 0.38) for (let k = 0; k < gaps; k++) g += `<line x1="${X(2 * k) + 3}" x2="${X(2 * k) + tw - 3}" y1="${Y + tw + 4}" y2="${Y + tw + 4}" style="stroke:var(--a1);stroke-width:2"/><text x="${X(2 * k) + tw / 2}" y="${Y + tw + 18}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${k + 1}</text>`;
    sp.forEach((x, i) => { const d = ph8(t, 0.45 + i / v * 0.4, 0.45 + (i + 0.8) / v * 0.4); if (d > 0) g += tile8(X(2 * pick[i]), 8 + (Y - 8) * d, tw, x, 'var(--a1)', Math.min(1, d * 2)); });
    if (t >= 0.9) g += `<text x="${W / 2}" y="${Y + tw + 44}" text-anchor="middle" style="fill:var(--ink)">${I(multi(co))} × ${Cu8(gaps, v)} (${I(nCr(gaps, v))}) × ${I(multi(sp))} = ${I(val)}</text>`;
    H = Y + tw + 58; }
  else if (s.m === 'even'){
    const sp = a.filter(x => isSp8(s, x)), co = a.filter(x => !isSp8(s, x)), tw = Math.min(42, (W - 20) / n - 4), X = rowX(n, tw, 4), Y = 70;
    const ev = []; for (let i = 1; i < n; i += 2) ev.push(i); const spPos = ev.slice(0, sp.length), coPos = [...Array(n).keys()].filter(i => !spPos.includes(i));
    for (let i = 0; i < n; i++) g += `<rect x="${X(i)}" y="${Y}" width="${tw}" height="${tw}" rx="6" style="fill:${i % 2 ? 'var(--hl)' : 'none'};stroke:var(--line)"/><text x="${X(i) + tw / 2}" y="${Y - 8}" text-anchor="middle" style="fill:var(--muted);font-size:11px">${i + 1}</text>`;
    sp.concat(co).forEach((x, k) => { const p = k < sp.length ? spPos[k] : coPos[k - sp.length], d = ph8(t, 0.05 + k / n * 0.8, 0.05 + (k + 0.8) / n * 0.8); if (d > 0) g += tile8(X(p), 6 + (Y - 6) * d, tw, x, col(x), Math.min(1, d * 2)); });
    if (t >= 0.9) g += `<text x="${W / 2}" y="${Y + tw + 30}" text-anchor="middle" style="fill:var(--ink)">${sp.length}! × ${co.length}! = ${I(val)}</text>`;
    H = Y + tw + 44; }
  else if (s.m === 'circle'){
    const cx = 260, cy = 160, R = 112, tw = Math.min(34, 2 * Math.PI * R / n - 6); g += `<circle cx="${cx}" cy="${cy}" r="${R - tw / 2 - 8}" style="fill:var(--accent-soft);stroke:var(--line)"/>`;
    a.forEach((x, i) => { const an = -Math.PI / 2 + 2 * Math.PI * i / n, aa = i === 0 ? ph8(t, 0, 0.1) : ph8(t, 0.12 + (i - 1) / (n - 1) * 0.75, 0.12 + i / (n - 1) * 0.75); if (aa > 0) g += tile8(cx + R * Math.cos(an) - tw / 2, cy + R * Math.sin(an) - tw / 2, tw, x, i === 0 ? 'var(--a1)' : 'var(--accent)', aa); });
    g += `<text x="${cx}" y="${cy - R - tw / 2 - 6}" text-anchor="middle" style="fill:var(--a1);font-size:11px">fixed</text>`;
    if (t >= 0.9) g += `<text x="${cx}" y="${cy + R + tw / 2 + 26}" text-anchor="middle" style="fill:var(--ink);font-weight:700">(${n} − 1)! = ${I(val)}</text>`;
    H = cy + R + tw / 2 + 40; }
  else if (s.m === 'npr'){
    const nn = s.n, r = s.r, tw = Math.min(40, (W - 20) / nn - 4), X = rowX(nn, tw, 4), sw = Math.min(48, (W - 20) / r - 12), XS = rowX(r, sw, 12), lab = i => (s.lab && s.lab[i]) || String(i + 1);
    g += `<text x="10" y="18" style="fill:var(--muted);font-size:12px">${nn} items</text><text x="10" y="112" style="fill:var(--muted);font-size:12px">${r} places (order matters)</text>`;
    for (let j = 0; j < r; j++) g += `<rect x="${XS(j)}" y="122" width="${sw}" height="${sw}" rx="8" style="fill:none;stroke:var(--accent);stroke-dasharray:4 3"/>`;
    for (let i = 0; i < nn; i++){ const m = i < r ? ph8(t, i / r * 0.85, (i + 0.8) / r * 0.85) : 0, x = X(i) + (XS(i) + (sw - tw) / 2 - X(i)) * m, y = 28 + (122 + (sw - tw) / 2 - 28) * m; g += tile8(x, y, tw, lab(i), i < r && m > 0 ? 'var(--a1)' : 'var(--accent)'); }
    for (let j = 0; j < r; j++) if (ph8(t, j / r * 0.85, (j + 0.8) / r * 0.85) >= 1) g += `<text x="${XS(j) + sw / 2}" y="${122 + sw + 16}" text-anchor="middle" style="fill:var(--muted);font-size:11px">${nn - j} ways</text>`;
    if (t >= 0.9) g += `<text x="${W / 2}" y="${122 + sw + 42}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${Array.from({length:r}, (_, j) => nn - j).join(' × ')} = ${I(val)}</text>`;
    H = 122 + sw + 56; }
  else if (s.m === 'rank'){
    const R8k = rank8(a.join('')), mx = Math.max(1, ...R8k.rows.map(r => r.sub)), Y0 = 36, rh = 30;
    g += `<text x="10" y="18" style="fill:var(--muted);font-size:12px">words that come before ${a.join('')}, place by place</text>`;
    let run = 0; R8k.rows.forEach((r, i) => { const aa = ph8(t, i / n * 0.85, (i + 0.8) / n * 0.85), y = Y0 + i * rh; g += tile8(10, y, 24, r.ch, 'var(--accent)', 1);
      if (aa > 0){ run += r.sub * (aa >= 1 ? 1 : 0); const bw = 280 * r.sub / mx * aa; g += `<rect x="46" y="${y + 4}" width="${bw.toFixed(1)}" height="16" rx="4" style="fill:var(--a2);fill-opacity:.6"/><text x="${(52 + bw).toFixed(1)}" y="${y + 17}" style="fill:var(--ink);font-size:12px">${r.sm.length ? `${r.sm.join('/')} first: ${I(r.sub)}` : '0 (no smaller letter left)'}</text>`; } });
    if (t >= 0.9) g += `<text x="10" y="${Y0 + n * rh + 20}" style="fill:var(--ink);font-weight:700">before: ${I(R8k.tot)} ⇒ rank = ${I(R8k.tot)} + 1 = ${I(val)}</text>`;
    H = Y0 + n * rh + 34; }
  else if (s.m === 'paths'){
    const R = s.R, U = s.U, c = Math.min(44, 440 / R, 200 / U), x0 = 40, y0 = 20 + U * c; let d = `M${x0},${y0}`, x = x0, y = y0, rc = 0, uc = 0; const st = [];
    for (let i = 0; i < R; i++) g += ''; for (let i = 0; i <= R; i++) g += `<line x1="${x0 + i * c}" y1="20" x2="${x0 + i * c}" y2="${y0}" style="stroke:var(--grid)"/>`; for (let j = 0; j <= U; j++) g += `<line x1="${x0}" y1="${20 + j * c}" x2="${x0 + R * c}" y2="${20 + j * c}" style="stroke:var(--grid)"/>`;
    for (let k = 0; k < R + U; k++){ if (rc < R && (uc >= U || rc * U <= uc * R)){ rc++; st.push('→'); } else { uc++; st.push('↑'); } }
    const L = st.length, sh = t * L; st.forEach((m, k) => { if (k >= sh) return; const f = Math.min(1, sh - k); if (m === '→') x += c * f; else y -= c * f; d += ` L${x.toFixed(1)},${y.toFixed(1)}`; });
    g += `<path d="${d}" fill="none" style="stroke:var(--a1);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round"/><circle cx="${x0}" cy="${y0}" r="5" style="fill:var(--ink)"/><circle cx="${x0 + R * c}" cy="20" r="5" style="fill:var(--ink)"/><text x="${x0 - 14}" y="${y0 + 4}" style="fill:var(--ink)">P</text><text x="${x0 + R * c + 8}" y="24" style="fill:var(--ink)">Q</text>`;
    g += `<text x="${x0}" y="${y0 + 22}" style="fill:var(--muted);font-size:12px">${st.slice(0, Math.ceil(sh)).join('')}</text>`;
    if (t >= 0.95) g += `<text x="${x0}" y="${y0 + 44}" style="fill:var(--ink);font-weight:700">${R + U}!/(${R}! ${U}!) = ${I(val)} paths</text>`;
    H = y0 + 56; }
  $('#pmG').innerHTML = svg8(W, H, g, 'arrangement animation');
  $('#pmR').innerHTML = `<div class="stats-row">${st8(s.m === 'npr' ? 'items · places' : s.m === 'paths' ? 'steps → · ↑' : 'items', s.m === 'npr' ? `${s.n} · ${s.r}` : s.m === 'paths' ? `${s.R} · ${s.U}` : n)}${st8(s.m === 'rank' ? 'Rank' : 'Arrangements', t >= 0.9 ? I(val) : '…', 'acc')}</div><p class="note" style="margin:0">${PM_NOTE[s.m]}</p>`;
  return val;
}
SC8.pm = {secs:6, def:() => ({m:'together', w:'FRAGILE'}), draw:pmDraw};
const sPm8 = (k, p) => k === 'npr' ? {m:'npr', n:p.n, r:p.r} : k === 'paths' ? {m:'paths', R:p.R, U:p.U} : k === 'begin' ? {m:'begin', w:p.w, L:p.L, notEnd:p.notEnd} : {m:k, w:p.w};
const subs8 = (L, k) => Array.from({length:k}, (_, i) => L + sub8(i + 1));
const PM_ITEMS = () => [
  XE8('p1', {t:'4-digit numbers from 1–9, no repeat', s:{m:'npr', n:9, r:4}}),
  XE8('p2', {t:'Words from all letters of EQUATION', s:{m:'word', w:'EQUATION'}}),
  XE8('p3', {t:'SUNDAY: begin with S, not end with Y', s:{m:'begin', w:'SUNDAY', L:'S', notEnd:'Y'}}),
  XE8('p4', {t:'FRAGILE: vowels together', s:{m:'together', w:'FRAGILE'}}),
  XE8('p5', {t:'FRAGILE: vowels never all together', s:{m:'never', w:'FRAGILE'}}),
  XE8('p6', {t:'FRAGILE: vowels only in even places', s:{m:'even', w:'FRAGILE'}}),
  XE8('p7', {t:'6 brothers, 4 sisters: no two sisters together', s:{m:'noTwo', w:subs8('B', 6).concat(subs8('S', 4)), sp:'S'}}),
  XE8('p8', {t:'LAUGHTER: no two vowels together', s:{m:'noTwo', w:'LAUGHTER'}}),
  XE8('p9', {t:'Arrangements of MATHEMATICS', s:{m:'word', w:'MATHEMATICS'}}),
  XE8('p10', {t:'Arrangements of ASSASSINATION', s:{m:'word', w:'ASSASSINATION'}}),
  XE8('p11', {t:'ASSASSINATION: four S together', s:{m:'together', w:'ASSASSINATION', sp:'S'}}),
  XE8('p12', {t:'Grid paths: 6 right, 5 up', s:{m:'paths', R:6, U:5}}),
  XE8('p14', {t:'Dictionary rank of GANIT', s:{m:'rank', w:'GANIT'}}),
  XE8('p15', {t:'15 children on a merry-go-round', s:{m:'circle', w:Array.from({length:15}, (_, i) => String(i + 1))}}),
  XE8('p16', {t:'President, VP, secretary, treasurer from 10', s:{m:'npr', n:10, r:4}}),
  XE8('k16', {t:'7 plus and 5 minus signs, no two minus together', s:{m:'noTwo', w:'+++++++−−−−−', sp:'−'}}),
  X8('npr', {n:8, r:5, what:'displays', ctx:'The 5 spots are different (left to right), so order matters ⇒ permutation.'}, {t:'Window display: 5 of 8 products', tag:'Commerce',
    q:'A shop has 8 different new products and 5 spots in its window, from left to right. In how many ways can it fill the window?', s:{m:'npr', n:8, r:5},
    biz:'Which product sits where changes what a passer-by sees first; merchandisers test a few of these 6,720 layouts rather than all of them.'}),
  X8('custom', {given:['8 directors', 'round table: only relative positions matter'], find:'seatings', ans:5040, ansText:'5,040', steps:['A round table has no first seat: fix one director and arrange the other 7 around.', 'Circular arrangements of n people = (n − 1)!', '(8 − 1)! = 7! = 5,040', 'Answer: <b>5,040</b>']},
    {t:'Board meeting at a round table', tag:'Commerce', q:'8 directors sit around a round table for a board meeting. Only their positions relative to one another matter. In how many ways can they sit?', s:{m:'circle', w:subs8('D', 8)},
     biz:'Seating plans at meetings and conferences are circular permutations: rotating everyone one seat gives the same meeting.'}),
  X8('custom', {given:['7 talks, 2 by CEOs', 'CEOs back to back'], find:'orders', ans:1440, ansText:'1,440', steps:['Glue the 2 CEOs into ONE block: units = 5 other speakers + 1 block = 6.', 'Arrange the 6 units: 6! = 720.', 'Inside the block the two CEOs can swap: 2! = 2.', '720 × 2 = 1,440', 'Answer: <b>1,440</b>']},
    {t:'Conference: 2 CEOs speak back to back', tag:'Commerce', q:'A conference has 7 speakers, 2 of whom are CEOs. In how many orders can the 7 talks be scheduled if the two CEOs must speak one after the other?', s:{m:'together', w:['S₁', 'C₁', 'S₂', 'S₃', 'C₂', 'S₄', 'S₅'], sp:'C'},
     biz:'Event planners keep related sessions together; the glue-and-arrange count shows how many agendas are still possible.'}),
  X8('custom', {given:['5 biscuit brands, 3 soap brands', 'no two soaps next to each other'], find:'arrangements', ans:14400, ansText:'14,400', steps:['Gap method: place the 5 biscuit brands first: 5! = 120.', 'They make 6 gaps: _ B _ B _ B _ B _ B _', 'Put the 3 soaps in 3 different gaps (order matters): ⁶P₃ = 6 × 5 × 4 = 120.', '120 × 120 = 14,400', 'Answer: <b>14,400</b>']},
    {t:'Shelf: no two soap brands side by side', tag:'Commerce', q:'A shelf has 8 places in a row. 5 different biscuit brands and 3 different soap brands are placed so that no two soap brands are next to each other. How many arrangements?', s:{m:'noTwo', w:subs8('B', 5).concat(subs8('S', 3)), sp:'S'},
     biz:'Retailers spread look-alike products apart so each gets attention; the gap method counts the layouts that obey such a rule.'}),
  X8('custom', {given:['5 different ads', "sponsor's ad first"], find:'orders', ans:24, ansText:'24', steps:["Fix the sponsor's ad in slot 1.", 'Arrange the other 4 ads in slots 2 to 5: 4! = 24.', 'Answer: <b>24</b>']},
    {t:"Ad break: sponsor's ad first", tag:'Commerce', q:"A TV ad break has 5 different ads. The sponsor's ad must be shown first. In how many orders can the break run?", s:{m:'begin', w:['S', 'A₁', 'A₂', 'A₃', 'A₄'], L:'S', sp:'S'},
     biz:'Sponsors pay for the first slot; fixing it leaves 4! orders for the rest of the break.'}),
  X8('word', {w:'INDEPENDENCE'}, {t:'Arrangements of INDEPENDENCE', tag:'Exam', q:'In how many ways can the letters of the word INDEPENDENCE be arranged?', s:{m:'word', w:'INDEPENDENCE'}}),
  X8('rank', {w:'SCHOOL'}, {t:'Dictionary rank of SCHOOL', tag:'Exam', q:'If all the arrangements of the letters of SCHOOL are listed as in a dictionary, what is the rank of SCHOOL?', s:{m:'rank', w:'SCHOOL'}})];

/* =========================== COMB tab · scene cb: pick a group, draw lines/triangles/diagonals, stars and bars =========================== */
function cbDraw(s, t){
  const W = 520; let g = '', H = 260, val, note = '';
  if (s.m === 'calc'){ const L = ledger8(s.rows, t); $('#cbG').innerHTML = L.svg; $('#cbR').innerHTML = `<div class="stats-row">${st8('Result', t >= 0.9 ? num8(L.val) : '…', 'acc')}</div><p class="note" style="margin:0">${s.cap || 'Split into cases (add) or use total − unwanted (complement); inside a case, select from each group and multiply.'}</p>`; return L.val; }
  if (s.m === 'ncr'){
    const n = s.n, r = s.r, per = Math.min(13, n), rows = Math.ceil(n / per), d = Math.min(34, (W - 20) / per - 4), lab = i => String.fromCharCode(65 + i), sel = Array.from({length:r}, (_, i) => Math.floor(i * n / r));
    val = nCr(n, r);
    for (let i = 0; i < n; i++){ const k = sel.indexOf(i), on = k >= 0 && ph8(t, k / r * 0.5, (k + 0.8) / r * 0.5) > 0, x = (W - per * (d + 4)) / 2 + (i % per) * (d + 4), y = 20 + Math.floor(i / per) * (d + 8);
      g += `<circle cx="${x + d / 2}" cy="${y + d / 2}" r="${d / 2}" style="fill:${on ? 'var(--a1)' : 'var(--accent-soft)'};stroke:var(--accent)"/><text x="${x + d / 2}" y="${y + d / 2 + 5}" text-anchor="middle" style="fill:${on ? '#fff' : 'var(--ink)'};font-weight:700;font-size:${Math.min(14, d * .45)}px">${lab(i)}</text>`; }
    const y2 = 20 + rows * (d + 8) + 20, grp = sel.map(lab), perms = r <= 4 ? (function pp(a){ return a.length <= 1 ? [a] : a.flatMap((x, i) => pp(a.filter((_, j) => j !== i)).map(q => [x].concat(q))); })(grp).map(q => q.join('')) : [];
    if (t >= 0.55) g += `<text x="10" y="${y2}" style="fill:var(--ink)">the group {${grp.join(', ')}} is ONE selection</text>`;
    if (t >= 0.7) g += `<text x="10" y="${y2 + 24}" style="fill:var(--muted);font-size:12px">as ordered lists it appears ${r}! = ${I(fact(r))} times${perms.length ? ': ' + perms.slice(0, 6).join(' ') + (perms.length > 6 ? ' …' : '') : ''}</text>`;
    if (t >= 0.88) g += `<text x="10" y="${y2 + 50}" style="fill:var(--ink);font-weight:700">${Cu8(n, r)} = ${Pu8(n, r)} ÷ ${r}! = ${I(nPr(n, r))} ÷ ${I(fact(r))} = ${I(val)}</text>`;
    H = y2 + 64; note = 'An arrangement cares about order, a selection does not: each selection of r things is counted r! times among the arrangements.'; }
  else if (s.m === 'groups'){
    const parts = s.parts, K = parts.reduce((a, p) => a + p[1], 0); let y = 24, k = 0; val = parts.reduce((p, [n, r]) => p * nCr(n, r), 1) * (s.arrange ? fact(K) : 1);
    const chosen = [];
    parts.forEach(([n, r, l], pi) => { const d = Math.min(28, (W - 20) / n - 5), sel = Array.from({length:r}, (_, i) => Math.floor(i * n / r));
      g += `<text x="10" y="${y}" style="fill:${COL8[pi]};font-weight:700;font-size:12px">choose ${r} of ${n} ${l}</text>`;
      for (let i = 0; i < n; i++){ const j = sel.indexOf(i), on = j >= 0 && ph8(t, (k + j) / K * 0.55, (k + j + 0.8) / K * 0.55) > 0, x = 10 + i * (d + 5);
        g += `<circle cx="${x + d / 2}" cy="${y + 10 + d / 2}" r="${d / 2}" style="fill:${COL8[pi]};fill-opacity:${on ? .85 : .12};stroke:${COL8[pi]}"/><text x="${x + d / 2}" y="${y + 14 + d / 2}" text-anchor="middle" style="fill:${on ? '#fff' : 'var(--ink)'};font-size:11px">${i + 1}</text>`;
        if (j >= 0) chosen.push([pi, i + 1]); }
      k += r; y += d + 34; });
    if (s.arrange){ const sw = Math.min(40, (W - 20) / K - 6), m = ph8(t, 0.62, 0.85); g += `<text x="10" y="${y + 4}" style="fill:var(--muted);font-size:12px">then arrange the ${K} chosen in a row: ${K}! = ${I(fact(K))}</text>`;
      chosen.forEach(([pi, lab], i) => { g += `<rect x="${10 + i * (sw + 6)}" y="${y + 14}" width="${sw}" height="${sw}" rx="7" style="fill:none;stroke:var(--line)"/>`; if (m > 0) g += tile8(10 + i * (sw + 6), y + 14, sw, lab, COL8[pi], m); }); y += sw + 30; }
    if (t >= 0.88) g += `<text x="10" y="${y + 8}" style="fill:var(--ink);font-weight:700">${parts.map(([n, r]) => Cu8(n, r)).join(' × ')}${s.arrange ? ` × ${K}!` : ''} = ${parts.map(([n, r]) => I(nCr(n, r))).join(' × ')}${s.arrange ? ' × ' + I(fact(K)) : ''} = ${I(val)}</text>`;
    H = y + 22; note = 'Select from each group (AND ⇒ multiply). Only if the chosen people or letters are then put in order do you multiply by k!.'; }
  else if (s.m === 'geo' || s.m === 'diag'){
    const n = s.n, mm = s.m === 'geo' ? (s.mm || 0) : 0, pts = []; H = 270;
    if (s.m === 'diag' || !mm) for (let i = 0; i < n; i++){ const an = -Math.PI / 2 + 2 * Math.PI * i / n; pts.push([260 + 110 * Math.cos(an), 135 + 110 * Math.sin(an)]); }
    else { for (let i = 0; i < mm; i++) pts.push([70 + i * 380 / (mm - 1), 240]); const o = n - mm; for (let i = 0; i < o; i++){ const an = Math.PI * (1.12 + 0.76 * (o === 1 ? 0.5 : i / (o - 1))); pts.push([260 + 220 * Math.cos(an), 225 + 200 * Math.sin(an)]); } }
    const segs = []; let colLine = null;
    if (s.m === 'diag'){ for (let i = 0; i < n; i++) segs.push([i, (i + 1) % n, 1]); for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) segs.push([i, j, 0]); val = n * (n - 3) / 2; }
    else if (s.ask === 'lines'){ if (mm >= 2) colLine = [0, mm - 1]; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!(i < mm && j < mm)) segs.push([i, j, 0]); val = segs.length + (colLine ? 1 : 0); }
    if (s.m === 'diag' || s.ask === 'lines'){
      const tot = segs.length, sh = ph8(t, 0.05, 0.9) * tot; let drawn = 0, dg = 0;
      if (colLine && t > 0.02) g += `<line x1="${pts[0][0] - 30}" y1="${pts[0][1]}" x2="${pts[mm - 1][0] + 30}" y2="${pts[mm - 1][1]}" style="stroke:var(--a2);stroke-width:3"/>`;
      segs.forEach(([i, j, side], k) => { if (k >= sh) return; drawn++; if (!side) dg++; g += `<line x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${pts[j][0].toFixed(1)}" y2="${pts[j][1].toFixed(1)}" style="stroke:${side ? 'var(--a2)' : 'var(--a1)'};stroke-width:${side ? 2.2 : 1.1};opacity:${side ? 1 : .6}"/>`; });
      g += `<text x="10" y="18" style="fill:var(--ink);font-weight:700">${s.m === 'diag' ? `diagonals drawn: ${dg}` : `lines drawn: ${drawn + (colLine && t > 0.02 ? 1 : 0)}`}</text>`; }
    else { const tri = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) if (!(k < mm)) tri.push([i, j, k]); val = tri.length; const sh = ph8(t, 0.05, 0.9) * tri.length; let c = 0;
      tri.forEach(([i, j, k], q) => { if (q >= sh) return; c++; g += `<polygon points="${[i, j, k].map(v => pts[v].map(z => z.toFixed(1)).join(',')).join(' ')}" style="fill:var(--a1);fill-opacity:.04;stroke:var(--a1);stroke-opacity:.35;stroke-width:.8"/>`; });
      if (mm >= 3) g += `<line x1="${pts[0][0] - 30}" y1="${pts[0][1]}" x2="${pts[mm - 1][0] + 30}" y2="${pts[mm - 1][1]}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/>`;
      g += `<text x="10" y="18" style="fill:var(--ink);font-weight:700">triangles drawn: ${c}</text>`; }
    pts.forEach((p, i) => g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" style="fill:${i < mm ? 'var(--a2)' : 'var(--ink)'}"/>`);
    note = s.m === 'diag' ? `Any 2 of the ${n} corners give a segment: ${Cu8(n, 2)} = ${nCr(n, 2)}; ${n} of them are sides, the other ${I(val)} are diagonals.` : mm ? `The ${mm} green points are collinear: ${s.ask === 'lines' ? `they give ONE line, not ${Cu8(mm, 2)} = ${nCr(mm, 2)}` : `3 of them make no triangle, so ${Cu8(mm, 3)} = ${nCr(mm, 3)} are removed`}.` : `Every ${s.ask === 'lines' ? 'pair' : 'three'} of the ${n} points ${s.ask === 'lines' ? 'gives one line' : 'gives one triangle'}.`; }
  else if (s.m === 'crep'){
    const n = s.n, r = s.r, L = n + r - 1, sw = Math.min(40, (W - 20) / L), x0 = (W - L * sw) / 2, cts = Array.from({length:n}, (_, i) => Math.floor(r / n) + (i < r % n ? 1 : 0)), seq = []; cts.forEach((c, i) => { for (let k = 0; k < c; k++) seq.push(['★', i]); if (i < n - 1) seq.push(['|', i]); });
    val = nCr(L, r); let si = 0, bi = 0;
    seq.forEach(([c, ty], k) => { const x = x0 + k * sw + sw / 2; if (c === '★'){ const a = ph8(t, si / r * 0.4, (si + 0.8) / r * 0.4); si++; if (a > 0) g += `<text x="${x}" y="80" text-anchor="middle" style="font-size:${Math.min(26, sw * .8)}px;fill:${COL8[ty % 6]};opacity:${a.toFixed(2)}">★</text>`; }
      else { const a = ph8(t, 0.45 + bi / Math.max(1, n - 1) * 0.3, 0.45 + (bi + 0.8) / Math.max(1, n - 1) * 0.3); bi++; if (a > 0) g += `<line x1="${x}" x2="${x}" y1="${20 + 34 * a}" y2="${60 + 34 * a}" style="stroke:var(--ink);stroke-width:3"/>`; } });
    if (t >= 0.8){ let k0 = 0; cts.forEach((c, i) => { const mid = x0 + (k0 + c / 2) * sw; g += `<text x="${mid.toFixed(1)}" y="120" text-anchor="middle" style="fill:${COL8[i % 6]};font-weight:700;font-size:12px">${c}</text>`; k0 += c + 1; }); }
    g += `<text x="10" y="18" style="fill:var(--muted);font-size:12px">${r} stars (items) and ${n - 1} bars (dividers between ${n} types)</text>`;
    if (t >= 0.9) g += `<text x="10" y="152" style="fill:var(--ink);font-weight:700">${L} symbols, choose where the ${r} stars go: ${Cu8(L, r)} = ${I(val)}</text>`;
    H = 166; note = `This picture is one selection: ${cts.map((c, i) => `type ${i + 1} × ${c}`).join(', ')}. Moving the bars gives every other selection.`; }
  $('#cbG').innerHTML = svg8(W, H, g, 'selection animation');
  $('#cbR').innerHTML = `<div class="stats-row">${st8('Count', t >= 0.9 ? I(val) : '…', 'acc')}</div><p class="note" style="margin:0">${note}</p>`;
  return val;
}
SC8.cb = {secs:6, def:() => ({m:'ncr', n:8, r:3}), draw:cbDraw};
const sCb8 = (k, p) => k === 'ncr' ? {m:'ncr', n:p.n, r:p.r} : k === 'groups' ? {m:'groups', parts:p.parts, arrange:!!p.arrange} : k === 'geo' ? {m:'geo', n:p.n, mm:p.m || 0, ask:p.ask} : k === 'diag' ? {m:'diag', n:p.n} : {m:'crep', n:p.n, r:p.r};
const CB_ITEMS = () => [
  XE8('k14', {t:'Sub-committee of 3 from 8', s:{m:'ncr', n:8, r:3}}),
  XE8('k1', {t:'Team of 11 with exactly 5 bowlers', s:{m:'groups', parts:[[7, 5, 'bowlers'], [10, 6, 'others']]}}),
  XE8('k13', {t:'DAUGHTER: words with 2 vowels, 3 consonants', s:{m:'groups', parts:[[3, 2, 'vowels (A, U, E)'], [5, 3, 'consonants (D, G, H, T, R)']], arrange:true}}),
  XE8('k2', {t:'Committee of 5 with at least 1 man and 1 woman', s:{m:'calc', rows:[['all committees ¹¹C₅', 462, ''], ['all gentlemen ⁶C₅', 6, '−'], ['all ladies ⁵C₅', 1, '−']]}}),
  XE8('k3', {t:'Tour: 3 friends all go or none goes', s:{m:'calc', rows:[['none of the 3: ¹⁷C₉', 24310, ''], ['all 3 go, choose 6 more: ¹⁷C₆', 12376, '+']]}}),
  XE8('k4', {t:'4 cards all from the same suit', s:{m:'calc', rows:[['choose the suit', 4, ''], ['4 cards of that suit ¹³C₄', 715, '×']]}}),
  XE8('k5', {t:'Attempt 8 of 12 with Q1 compulsory', s:{m:'calc', rows:[['(3, 5): ⁶C₂ × ⁵C₅', 15, ''], ['(4, 4): ⁶C₃ × ⁵C₄', 100, '+'], ['(5, 3): ⁶C₄ × ⁵C₃', 150, '+']]}}),
  XE8('k6', {t:'Lines through 9 points, 5 collinear', s:{m:'geo', n:9, mm:5, ask:'lines'}}),
  XE8('k7', {t:'Triangles from 9 points, 5 collinear', s:{m:'geo', n:9, mm:5, ask:'tri'}}),
  XE8('k8', {t:'Diagonals of a hexagon', s:{m:'diag', n:6}}),
  XE8('k9', {t:'Polygon with twice as many diagonals as sides', s:{m:'diag', n:7, eq:false}}),
  XE8('k10', {t:'Parallelograms from 4 × 5 parallel lines', s:{m:'calc', rows:[['pairs of vertical lines ⁴C₂', 6, ''], ['pairs of horizontal lines ⁵C₂', 10, '×']]}}),
  XE8('k11', {t:'5 friends, 3 dishes: only counts matter', s:{m:'crep', n:3, r:5}}),
  XE8('k12', {t:'3 vouchers from 4 types', s:{m:'crep', n:4, r:3}}),
  XE8('k15', {t:'ACCOUNTANCY: 4-letter permutations', s:{m:'calc', rows:[['3 alike + 1 other: 6 × 4', 24, ''], ['2 alike + 2 alike: 3 × 6', 18, '+'], ['2 alike + 2 different: 45 × 12', 540, '+'], ['all 4 different: 35 × 24', 840, '+']]}}),
  XE8('k17', {t:'Divisors of 1,00,00,000', s:{m:'calc', rows:[['powers of 2: a = 0 … 7', 8, ''], ['powers of 5: b = 0 … 7', 8, '×']]}}),
  XE8('k18', {t:'8-character passwords with at least one digit', s:{m:'calc', rows:[['all passwords: 36⁸', Math.pow(36, 8), ''], ['with no digit: 26⁸', Math.pow(26, 8), '−']]}}),
  XE8('k19', {t:'XI: 5 batsmen, ≥ 3 bowlers, ≥ 2 all-rounders', s:{m:'calc', rows:[['batsmen ⁸C₅', 56, ''], ['bowlers/AR: 80 + 90', 170, '×']]}}),
  XE8('f9', {t:'ⁿC₄ = ⁿC₇', s:{m:'calc', rows:[['lower index 4', 4, ''], ['lower index 7', 7, '+']], cap:'ⁿCₐ = ⁿC_b with a ≠ b means a + b = n.'}}),
  X8('ncr', {n:12, r:3, what:'samples', ctx:'Only WHICH bulbs are tested matters, not the order ⇒ combination.'}, {t:'Quality check: test 3 of 12 bulbs', tag:'Commerce',
    q:'A quality inspector picks 3 bulbs out of a box of 12 for testing. How many different samples can she pick?', s:{m:'ncr', n:12, r:3},
    biz:'Every sample is equally likely to be picked; counting the samples is the first step of acceptance sampling in quality control.'}),
  X8('groups', {parts:[[8, 3, 'IT stocks'], [6, 2, 'pharma stocks']], ctx:'IT choice AND pharma choice ⇒ multiply the two selections.'}, {t:'Portfolio: 3 IT and 2 pharma stocks', tag:'Commerce',
    q:'An investor wants 3 of 8 shortlisted IT stocks and 2 of 6 shortlisted pharma stocks. How many different portfolios can she form?', s:{m:'groups', parts:[[8, 3, 'IT stocks'], [6, 2, 'pharma stocks']]},
    biz:'Fund managers count candidate portfolios before testing them; 840 is small enough to compare on a spreadsheet.'}),
  X8('groups', {parts:[[4, 2, 'auditors'], [7, 3, 'directors']], ctx:'Exactly 2 auditors AND 3 directors ⇒ multiply.'}, {t:'Audit committee: 2 auditors, 3 directors', tag:'Commerce',
    q:'An audit committee of 5 must have exactly 2 of the 4 available auditors and 3 of the 7 independent directors. How many committees are possible?', s:{m:'groups', parts:[[4, 2, 'auditors'], [7, 3, 'directors']]},
    biz:'Company law asks for a mix of members on committees; combinations count the valid boards.'}),
  X8('crep', {n:4, r:6, ctx:'Only how many of each kind matters, and kinds can repeat ⇒ combination with repetition.'}, {t:'Gift hampers: 6 sweets from 4 kinds', tag:'Commerce',
    q:'A sweet shop packs hampers of 6 sweets chosen from 4 kinds (any number of each kind). How many different hampers are possible?', s:{m:'crep', n:4, r:6},
    biz:'Build-your-own boxes and bundle offers are selections with repetition: 84 hampers from only 4 kinds.'}),
  X8('geo', {n:10, m:0, ask:'lines'}, {t:'Branch network: a link for every pair', tag:'Commerce',
    q:'A bank has 10 branches and wants a direct data link between every pair of branches. How many links are needed?', s:{m:'geo', n:10, mm:0, ask:'lines'},
    biz:'Direct links grow like ⁿC₂: 10 branches need 45 links but 50 would need 1,225. That is why networks use a central hub.'}),
  X8('diag', {n:12}, {t:'Diagonals of a 12-sided polygon', tag:'Exam', q:'How many diagonals does a polygon with 12 sides have?', s:{m:'diag', n:12}}),
  X8('geo', {n:10, m:4, ask:'tri'}, {t:'Triangles from 10 points, 4 collinear', tag:'Exam', q:'10 points lie in a plane and exactly 4 of them are collinear. How many triangles can be formed?', s:{m:'geo', n:10, mm:4, ask:'tri'}})];

/* =========================== SPACE tab · scene sp: scan the sample space cell by cell =========================== */
const DICE3 = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) DICE3.push([a, b, c]);
const SP8 = {
  die:{d:'one die, S = {1, 2, 3, 4, 5, 6}', q:'A die is thrown', S:DIE1, cols:6, lab:o => String(o)},
  dice:{d:'two dice, 6 × 6 = 36 ordered pairs', q:'Two dice are thrown', S:DICE, cols:6, lab:o => o.join(',')},
  dice3:{d:'three dice, 6 × 6 × 6 = 216 ordered triples', q:'Three dice are thrown', S:DICE3, cols:18, lab:o => o.join('')},
  coins:{d:'three coins, 2 × 2 × 2 = 8 sequences', q:'Three coins are tossed', S:COINS, cols:4, lab:o => o},
  kids:{d:'two children, elder first: S = {bb, bg, gb, gg}', q:'A family has two children', S:KIDS, cols:4, lab:o => o},
  cards:{d:'a pack of 52 cards', q:'A card is drawn from a well-shuffled pack of 52 cards', S:CARDS, cols:13, lab:c => c.r + c.s},
  num10:{d:'S = {1, 2, …, 10}', q:'A card is drawn from ten cards numbered 1 to 10', S:[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], cols:10, lab:String},
  num30:{d:'S = {1, 2, …, 30}', q:'A number is chosen at random from 1 to 30', S:Array.from({length:30}, (_, i) => i + 1), cols:10, lab:String}};
const nH8 = o => o.split('H').length - 1;
const EV8 = {
  even:{l:'an even number', f:o => o % 2 === 0}, odd:{l:'an odd number', f:o => o % 2 === 1}, prime:{l:'a prime number', f:o => isPrime(o)}, gt4:{l:'a number greater than 4', f:o => o > 4}, m3:{l:'a multiple of 3', f:o => o % 3 === 0}, six:{l:'a 6', f:o => o === 6}, ev8:{l:'an even number below 10', f:o => o % 2 === 0 && o < 10},
  s7:{l:'the sum is 7', f:o => o[0] + o[1] === 7}, dbl:{l:'a doublet', f:o => o[0] === o[1]}, s10p:{l:'the sum is at least 10', f:o => o[0] + o[1] >= 10}, s8:{l:'the sum is 8', f:o => o[0] + o[1] === 8}, sprime:{l:'the sum is prime', f:o => isPrime(o[0] + o[1])},
  s4m:{l:'the sum is a multiple of 4', f:o => (o[0] + o[1]) % 4 === 0}, s9:{l:'the sum is 9', f:o => o[0] + o[1] === 9}, sev:{l:'the sum is even', f:o => (o[0] + o[1]) % 2 === 0}, p12:{l:'the product is 12', f:o => o[0] * o[1] === 12}, six1:{l:'at least one die shows 6', f:o => o[0] === 6 || o[1] === 6}, f6:{l:'the first die shows 6', f:o => o[0] === 6},
  t6p:{l:'the total is at least 6', f:o => o[0] + o[1] + o[2] >= 6},
  h2p:{l:'at least two heads', f:o => nH8(o) >= 2}, t1:{l:'the first coin shows a tail', f:o => o[0] === 'T'}, h1:{l:'exactly one head', f:o => nH8(o) === 1}, h1p:{l:'at least one head', f:o => nH8(o) >= 1}, same:{l:'all three coins show the same face', f:o => o === 'HHH' || o === 'TTT'}, l3h:{l:'the last coin shows a head', f:o => o[2] === 'H'},
  bb:{l:'both are boys', f:o => o === 'bb'}, b1p:{l:'at least one is a boy', f:o => o.includes('b')}, eb:{l:'the elder child is a boy', f:o => o[0] === 'b'}, mix:{l:'one boy and one girl', f:o => o === 'bg' || o === 'gb'},
  K:{l:'a king', f:c => c.r === 'K'}, H:{l:'a heart', f:c => c.suit === 'hearts'}, face:{l:'a face card (J, Q, K)', f:c => ['J', 'Q', 'K'].includes(c.r)}, red:{l:'a red card', f:c => c.col === 'red'}, black:{l:'a black card', f:c => c.col === 'black'}, sp:{l:'a spade', f:c => c.suit === 'spades'}, ace:{l:'an ace', f:c => c.r === 'A'}, Q:{l:'a queen', f:c => c.r === 'Q'}};
const EVS8 = {die:['even', 'odd', 'prime', 'gt4', 'm3', 'six'], dice:['s7', 'dbl', 's10p', 's8', 'sprime', 's4m', 's9', 'sev', 'p12', 'six1', 'f6'], coins:['h2p', 't1', 'h1', 'h1p', 'same', 'l3h'], kids:['bb', 'b1p', 'eb', 'mix'], cards:['K', 'H', 'face', 'red', 'black', 'sp', 'ace', 'Q']};
function spCount8(ex, a, b, m){
  const S = SP8[ex].S, A = EV8[a].f, B = b ? EV8[b].f : () => false;
  const inA = S.filter(A), inB = S.filter(B), AB = S.filter(o => A(o) && B(o)), tg = o => m === 'p' ? A(o) : m === 'not' ? !A(o) : m === 'or' ? A(o) || B(o) : m === 'and' || m === 'given' ? A(o) && B(o) : !A(o) && !B(o);
  return {N:S.length, na:inA.length, nb:inB.length, nab:AB.length, inA, inB, AB, fav:S.filter(tg).length, den:m === 'given' ? inB.length : S.length, tg};
}
T8.space = function({ex, a, b, m = 'p'}){
  const X = SP8[ex], c = spCount8(ex, a, b, m), A = EV8[a], B = b ? EV8[b] : null, ls = arr => arr.length && arr.length <= 12 ? ` = {${arr.map(X.lab).join(', ')}}` : '';
  const st = [`Sample space: ${X.d} ⇒ n(S) = ${c.N}`];
  if (m === 'p') st.push(`A: ${A.l}${ls(c.inA)} ⇒ n(A) = ${c.na}`, `P(A) = ${F('n(A)', 'n(S)')} = ${F(c.na, c.N)} = ${frac(c.na, c.N)}`);
  if (m === 'not') st.push(`A: ${A.l}${ls(c.inA)} ⇒ n(A) = ${c.na}, P(A) = ${frac(c.na, c.N)}`, `Complement rule: P(A′) = 1 − P(A) = 1 − ${frac(c.na, c.N)} = ${frac(c.N - c.na, c.N)}`);
  if (m === 'or' || m === 'nor') st.push(`n(A) = ${c.na} (${A.l}), n(B) = ${c.nb} (${B.l})`, `Both: A ∩ B${ls(c.AB)} ⇒ n(A ∩ B) = ${c.nab}`, `n(A ∪ B) = ${c.na} + ${c.nb} − ${c.nab} = ${c.na + c.nb - c.nab}`);
  if (m === 'or') st.push(`P(A ∪ B) = ${F(c.na + c.nb - c.nab, c.N)} = ${frac(c.fav, c.N)}`);
  if (m === 'nor') st.push(`Neither = ${c.N} − ${c.na + c.nb - c.nab} = ${c.fav} ⇒ P = ${F(c.fav, c.N)} = ${frac(c.fav, c.N)}`);
  if (m === 'and') st.push(`A: ${A.l}; B: ${B.l}`, `Both happen: A ∩ B${ls(c.AB)} ⇒ n(A ∩ B) = ${c.nab}`, `P(A ∩ B) = ${F(c.nab, c.N)} = ${frac(c.nab, c.N)}`);
  if (m === 'given') st.push(`"Given B" (${B.l}): B becomes the new sample space${ls(c.inB)} ⇒ n(B) = ${c.nb}`, `Inside B, A (${A.l}) happens in A ∩ B${ls(c.AB)} ⇒ ${c.nab} outcome${c.nab === 1 ? '' : 's'}`, `P(A | B) = ${F('n(A ∩ B)', 'n(B)')} = ${F(c.nab, c.nb)} = ${frac(c.nab, c.nb)}`);
  st.push(`Answer: <b>${frac(c.fav, c.den)}</b>`);
  return {given:[X.d, `A: ${A.l}`].concat(B ? [`B: ${B.l}`] : []), find:{p:'P(A)', not:'P(A′)', or:'P(A ∪ B)', and:'P(A ∩ B)', nor:'P(neither)', given:'P(A | B)'}[m], steps:st, ans:c.fav / c.den, ansText:frac(c.fav, c.den), ph:'a/b'};
};
function spDraw(s, t){
  const X = SP8[s.ex], S = X.S, N = S.length, c = spCount8(s.ex, s.a, s.b, s.m), A = EV8[s.a].f, B = s.b ? EV8[s.b].f : null;
  const cols = X.cols, W = 520, cs = Math.min(38, (W - 10) / cols), rows = Math.ceil(N / cols), gx = (W - cols * cs) / 2, gy = 34, H = gy + rows * cs + 46;
  const order = s.m === 'given' ? S.map((o, i) => i).filter(i => B(S[i])) : S.map((o, i) => i), t0 = s.m === 'given' ? 0.3 : 0, fade = s.m === 'given' ? ph8(t, 0, 0.25) : 0, L = order.length, rank = {};
  order.forEach((i, k) => rank[i] = k);
  let g = '', seen = 0, got = 0;
  S.forEach((o, i) => { const x = gx + (i % cols) * cs, y = gy + Math.floor(i / cols) * cs, inB = B ? B(o) : false, out = s.m === 'given' && !inB, k = rank[i], scanned = k != null && t >= t0 + (k + 1) / L * (0.85 - t0), hit = scanned && c.tg(o);
    if (scanned){ seen++; if (hit) got++; }
    const op = out ? 1 - 0.8 * fade : 1;
    g += `<g opacity="${op.toFixed(2)}"><rect x="${(x + 1).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${(cs - 2).toFixed(1)}" height="${(cs - 2).toFixed(1)}" rx="4" style="fill:${hit ? 'var(--accent)' : scanned ? 'var(--grid)' : 'var(--paper)'};fill-opacity:${hit ? .45 : 1};stroke:${A(o) && s.m !== 'p' && s.m !== 'not' ? 'var(--a1)' : 'var(--line)'};stroke-width:${A(o) && s.m !== 'p' && s.m !== 'not' ? 2 : 1}"/>`;
    if (inB && s.m !== 'given') g += `<rect x="${(x + 4).toFixed(1)}" y="${(y + 4).toFixed(1)}" width="${(cs - 8).toFixed(1)}" height="${(cs - 8).toFixed(1)}" rx="3" style="fill:none;stroke:var(--a2);stroke-width:1.6;stroke-dasharray:3 2"/>`;
    const lb = X.lab(o); if (cs >= 30 && lb.length * 6.6 <= cs - 2) g += `<text x="${(x + cs / 2).toFixed(1)}" y="${(y + cs / 2 + 4).toFixed(1)}" text-anchor="middle" style="font-size:11px;fill:${s.ex === 'cards' && o.col === 'red' ? 'var(--neg)' : 'var(--ink)'}">${lb}</text>`;
    g += '</g>'; });
  g += `<text x="${gx}" y="20" style="fill:var(--muted);font-size:12px">${s.m === 'given' ? (t < 0.28 ? 'outcomes outside B fade away…' : `inside B: checked ${seen} of ${L}`) : `checked ${seen} of ${N} outcomes`} · favourable ${got}</text>`;
  if (t >= 0.9) g += `<text x="${gx}" y="${gy + rows * cs + 30}" style="fill:var(--ink);font-weight:700;font-size:15px">P = ${c.fav}/${c.den} = ${frac(c.fav, c.den)}</text>`;
  $('#spG').innerHTML = svg8(W, H, g, 'sample space scan');
  const mt = {p:'A', not:'not A (A′)', or:'A or B (A ∪ B)', and:'A and B (A ∩ B)', nor:'neither A nor B', given:'A given B'}[s.m];
  $('#spR').innerHTML = `<div class="stats-row">${st8(s.m === 'given' ? 'n(B), new total' : 'n(S)', c.den)}${st8('favourable', t >= 0.88 ? c.fav : '…')}${st8('P', t >= 0.9 ? frac(c.fav, c.den) : '…', 'acc')}</div>
   <p class="note" style="margin:0"><b>A:</b> ${EV8[s.a].l}${s.b ? ` · <b>B:</b> ${EV8[s.b].l}` : ''} · asked: <b>${mt}</b>.${s.m !== 'p' && s.m !== 'not' ? ' Orange border = in A; green dashed = in B.' : ''} Filled cells are favourable.</p>`;
  return c.fav / c.den;
}
SC8.sp = {secs:6, def:() => ({ex:'dice', a:'s7', m:'p'}), draw:spDraw};
const XS8 = (t, tag, q, s, o = {}) => X8('space', s, Object.assign({t, tag, q, s}, o));
const SP_ITEMS = () => [
  XS8('Ten cards 1–10: P(A′) for A = {2, 4, 6, 8}', 'Book', EX8.find(e => e.id === 'r1').q, {ex:'num10', a:'ev8', m:'not'}, {ex:'r1'}),
  XS8('Two dice: sum prime or a multiple of 4', 'Book', EX8.find(e => e.id === 'r2').q, {ex:'dice', a:'sprime', b:'s4m', m:'or'}, {ex:'r2'}),
  XS8('Three dice: total at least 6', 'Book', EX8.find(e => e.id === 'r3').q, {ex:'dice3', a:'t6p', m:'p'}, {ex:'r3'}),
  XS8('A number 1–30 is prime', 'Book', EX8.find(e => e.id === 'r4').q, {ex:'num30', a:'prime', m:'p'}, {ex:'r4'}),
  XS8('A card: neither a king nor a heart', 'Book', EX8.find(e => e.id === 'r5').q, {ex:'cards', a:'K', b:'H', m:'nor'}, {ex:'r5'}),
  XS8('Three coins: at least one head', 'Book', EX8.find(e => e.id === 'r9').q, {ex:'coins', a:'h1p', m:'p'}, {ex:'r9'}),
  XS8('Two children: both boys, given at least one boy', 'Book', EX8.find(e => e.id === 'c1').q, {ex:'kids', a:'bb', b:'b1p', m:'given'}, {ex:'c1'}),
  XS8('Three coins: two heads given first is a tail', 'Book', EX8.find(e => e.id === 'c2').q, {ex:'coins', a:'h2p', b:'t1', m:'given'}, {ex:'c2'}),
  XS8('A die: even AND prime', 'Book', 'A die is thrown. A: an even number, B: a prime number. Find P(A ∩ B).', {ex:'die', a:'even', b:'prime', m:'and'}, {ex:'i3'}),
  XS8('A black card is drawn: P(spade)', 'Exam', 'A card drawn from a pack of 52 is black. Find the probability that it is a spade.', {ex:'cards', a:'sp', b:'black', m:'given'}),
  XS8('A die: even, given a multiple of 3', 'Exam', 'A die is thrown. Given that the number is a multiple of 3, find the probability that it is even.', {ex:'die', a:'even', b:'m3', m:'given'}),
  XS8('Two dice: the product is 12', 'Exam', 'Two dice are thrown. Find the probability that the product of the numbers is 12.', {ex:'dice', a:'p12', m:'p'}),
  XS8('Two dice: sum 8, given a doublet', 'Exam', 'Two dice are thrown and show a doublet. Find the probability that the sum is 8.', {ex:'dice', a:'s8', b:'dbl', m:'given'}),
  XS8('Fair-stall game: win on a sum of 10 or more', 'Commerce', 'At a school fair a stall charges ₹10 a game: you throw two dice and win a prize if the sum is at least 10. Find the probability of winning.', {ex:'dice', a:'s10p', m:'p'},
    {biz:'Only 1 player in 6 wins, so a prize worth up to ₹60 still leaves the stall without a loss on average (6 games bring ₹60). Prices of games, lotteries and insurance start from such a count.'}),
  XS8('Promotion: a face card wins a coupon', 'Commerce', 'A shop lets each customer draw one card from a full pack; a face card (J, Q or K) wins a discount coupon. Find the probability of winning.', {ex:'cards', a:'face', m:'p'},
    {biz:'12 of 52 cards win, about 23%. If 500 customers play, the shop should print about 115 coupons: probability turns into a stock plan.'}),
  XS8('Three customers: at least two buy', 'Commerce', 'Three customers walk in; each buys (H) or does not buy (T), all 8 patterns equally likely. Find the probability that at least two of them buy.', {ex:'coins', a:'h2p', m:'p'},
    {biz:'Listing the 8 patterns (HHT, HTH, …) is how a small shop can estimate how often a busy hour gives at least 2 sales.'}),
  XS8('Dice discount: a doublet gives a free item', 'Commerce', 'A café offers a free dessert if a customer rolls a doublet with two dice. Find the probability of a free dessert.', {ex:'dice', a:'dbl', m:'p'},
    {biz:'6 doublets in 36 rolls: about 1 customer in 6 gets the dessert, so the café can price the offer into the bill.'})];
function genSp8(){
  for (let k = 0; k < 50; k++){
    const ex = pick(['die', 'dice', 'dice', 'coins', 'kids', 'cards']), m = pick(['p', 'not', 'or', 'and', 'given', 'nor']), ids = shuffle(EVS8[ex]), a = ids[0], b = ['p', 'not'].includes(m) ? undefined : ids[1];
    const c = spCount8(ex, a, b, m); if (!c.den || c.fav === 0 || c.fav === c.den || (b && (c.nb === 0 || c.nb === c.N))) continue;
    const ask = {p:'P(A)', not:'P(A′), the probability that A does not happen', or:'P(A ∪ B)', and:'P(A ∩ B)', nor:'P(neither A nor B)', given:'P(A | B)'}[m];
    const q = `${SP8[ex].q}. A: ${EV8[a].l}${b ? `; B: ${EV8[b].l}` : ''}. Find ${ask}.`, s = {ex, a, b, m}, r = T8.space(s);
    return {t:`${SP8[ex].q.split(' ').slice(0, 3).join(' ')}…: ${({p:'P(A)', not:'P(A′)', or:'P(A ∪ B)', and:'P(A ∩ B)', nor:'neither', given:'P(A|B)'})[m]}, ${EV8[a].l}`.slice(0, 62), tag:'New', q, kind:'space', p:s, steps:r.steps, ans:r.ans, ansText:r.ansText, s};
  }
  return XG8(GEN8.prob(), () => ({ex:'dice', a:'s7', m:'p'}));
}

/* =========================== VENN tab · scenes vn (Venn regions fill in) and tr (tree branches grow) =========================== */
function vnVals(s){ const cnts = s.N != null, N = cnts ? s.N : 1, ab = s.ab != null ? s.ab : s.a + s.b - s.un, un = s.a + s.b - ab, oA = s.a - ab, oB = s.b - ab, ne = N - un;
  const v = {union:un / N, both:ab / N, onlyA:oA / N, exactly:(oA + oB) / N, neither:ne / N, AgB:ab / s.b, BgA:ab / s.a}[s.ask]; return {cnts, N, ab, un, oA, oB, ne, v}; }
function vnDraw(s, t){
  const V = vnVals(s), sh = x => V.cnts ? I(x) : fmt(x, 4), W = 440, H = 250, A = s.A || 'A', B = s.B || 'B', ca = [165, 125], cb = [275, 125], R = 88, hi = ph8(t, 0.85, 1);
  const cir = (c, st) => `<circle cx="${c[0]}" cy="${c[1]}" r="${R}" style="${st}"/>`;
  let g = `<defs><clipPath id="vnClA">${cir(ca, '')}</clipPath><clipPath id="vnClB">${cir(cb, '')}</clipPath><mask id="vnNoB"><rect x="0" y="0" width="${W}" height="${H}" fill="white"/>${cir(cb, 'fill:black')}</mask><mask id="vnNoA"><rect x="0" y="0" width="${W}" height="${H}" fill="white"/>${cir(ca, 'fill:black')}</mask><mask id="vnNone"><rect x="0" y="0" width="${W}" height="${H}" fill="white"/>${cir(ca, 'fill:black')}${cir(cb, 'fill:black')}</mask></defs>`;
  g += `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="10" style="fill:none;stroke:var(--line)"/>`;
  const HF = `fill:var(--accent);fill-opacity:${(0.4 * hi).toFixed(2)}`;
  if (hi > 0){
    if (s.ask === 'union') g += cir(ca, HF) + `<g mask="url(#vnNoA)">${cir(cb, HF)}</g>`;
    if (s.ask === 'both' || s.ask === 'AgB' || s.ask === 'BgA') g += `<g clip-path="url(#vnClB)">${cir(ca, HF)}</g>`;
    if (s.ask === 'onlyA') g += `<g mask="url(#vnNoB)">${cir(ca, HF)}</g>`;
    if (s.ask === 'exactly') g += `<g mask="url(#vnNoB)">${cir(ca, HF)}</g><g mask="url(#vnNoA)">${cir(cb, HF)}</g>`;
    if (s.ask === 'neither') g += `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="9" mask="url(#vnNone)" style="${HF}"/>`; }
  g += cir(ca, 'fill:var(--a1);fill-opacity:.12;stroke:var(--a1);stroke-width:' + (s.ask === 'BgA' && hi > 0 ? 4 : 1.6)) + cir(cb, 'fill:var(--a2);fill-opacity:.12;stroke:var(--a2);stroke-width:' + (s.ask === 'AgB' && hi > 0 ? 4 : 1.6));
  const txt = (x, y, v, a) => a > 0 ? `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:16px;font-weight:700;fill:var(--ink);opacity:${a.toFixed(2)}">${sh(v)}</text>` : '';
  g += txt(220, 131, V.ab, ph8(t, 0.08, 0.25)) + txt(122, 131, V.oA, ph8(t, 0.3, 0.47)) + txt(318, 131, V.oB, ph8(t, 0.52, 0.68));
  if (ph8(t, 0.7, 0.82) > 0) g += `<text x="${W - 14}" y="${H - 14}" text-anchor="end" style="fill:var(--ink);opacity:${ph8(t, 0.7, 0.82).toFixed(2)}">neither: <tspan style="font-weight:700">${sh(V.ne)}</tspan></text>`;
  g += `<text x="96" y="30" style="fill:var(--a1);font-weight:700">${A}</text><text x="${W - 96}" y="30" text-anchor="end" style="fill:var(--a2);font-weight:700">${B}</text>`;
  $('#vnG').innerHTML = svg8(W, H, g, 'Venn diagram filling in');
  const fin = {union:`${A} ∪ ${B} = ${sh(s.a)} + ${sh(s.b)} − ${sh(V.ab)} = ${sh(V.un)}`, both:`${A} ∩ ${B} = ${sh(V.ab)}`, onlyA:`only ${A} = ${sh(s.a)} − ${sh(V.ab)} = ${sh(V.oA)}`, exactly:`exactly one = ${sh(V.oA)} + ${sh(V.oB)} = ${sh(V.oA + V.oB)}`, neither:`neither = ${V.cnts ? V.N : 1} − ${sh(V.un)} = ${sh(V.ne)}`, AgB:`P(${A}|${B}) = ${sh(V.ab)} ÷ ${sh(s.b)}`, BgA:`P(${B}|${A}) = ${sh(V.ab)} ÷ ${sh(s.a)}`}[s.ask];
  $('#vnR').innerHTML = `<p class="note" style="margin:0">Order: middle first (both) → only ${A} → only ${B} → neither. ${V.cnts ? `Total = ${V.N}.` : 'Probabilities: the box is 1.'}</p><div class="calc" style="margin:0">${t >= 0.85 ? fin : '…'}</div><div class="stats-row">${st8('Answer', t >= 0.9 ? fmt(V.v, 4) : '…', 'acc')}</div>`;
  return V.v;
}
SC8.vn = {secs:5, def:() => ({N:100, a:55, b:40, ab:25, ask:'neither', A:'M', B:'D'}), draw:vnDraw};
const abbr8 = (x, y) => { const X = x[0].toUpperCase(); let Y = y[0].toUpperCase(); if (X === Y) Y = y.slice(0, 2).replace(/^./, c => c.toUpperCase()); return [X, Y]; };
function treeSpec8(s){
  if (s.k === 'draw2'){ const n = s.r + s.b, n2 = s.rep ? n : n - 1, rl = s.rl || 'red', bl = s.bl || 'blue', ab = abbr8(rl, bl);
    return {l1:[[ab[0], s.r, n], [ab[1], s.b, n]], l2:[[[ab[0], s.rep ? s.r : s.r - 1, n2], [ab[1], s.b, n2]], [[ab[0], s.r, n2], [ab[1], s.rep ? s.b : s.b - 1, n2]]], hi:s.ask === 'rr' ? [[0, 0]] : s.ask === 'rb' ? [[0, 1], [1, 0]] : [[1, 1]], comp:s.ask === 'atleast', leg:`${ab[0]} = ${rl}, ${ab[1]} = ${bl}; ${s.rep ? 'with replacement: 2nd-draw fractions stay the same' : 'without replacement: the 2nd draw has one ball fewer'}`, fr:true}; }
  if (s.k === 'indep'){ const A = s.A || 'A', B = s.B || 'B'; return {l1:[[A, s.pa, 1], [A + '′', 1 - s.pa, 1]], l2:[[[B, s.pb, 1], [B + '′', 1 - s.pb, 1]], [[B, s.pb, 1], [B + '′', 1 - s.pb, 1]]], hi:s.ask === 'both' ? [[0, 0]] : [[1, 1]], comp:s.ask === 'atleast', leg:'′ means "not". Independent: the second-level branches are the same on both sides.', fr:false}; }
  return s; }
function trDraw(s, t){
  const T = treeSpec8(s), W = 520, H = 272, root = [24, 136], n1 = [[190, 74], [190, 198]], lv = [[372, 38], [372, 108], [372, 164], [372, 234]];
  const bd = ([l, n, d]) => n == null ? '?' : T.fr ? `${n}/${d}` : fmt(n, 4), pv = ([, n, d]) => n == null ? null : n / d;
  const isHi = (i, j) => T.hi.some(h => h[0] === i && h[1] === j);
  let g = '';
  const seg = (p, q, a, hiL) => a > 0 ? `<line x1="${p[0]}" y1="${p[1]}" x2="${(p[0] + (q[0] - p[0]) * a).toFixed(1)}" y2="${(p[1] + (q[1] - p[1]) * a).toFixed(1)}" style="stroke:${hiL ? 'var(--accent)' : 'var(--muted)'};stroke-width:${hiL ? 3.4 : 1.6}"/>` : '';
  const a1 = ph8(t, 0, 0.32), a2 = ph8(t, 0.38, 0.7), a3 = ph8(t, 0.74, 0.86);
  T.l1.forEach((b, i) => { const hl = t >= 0.88 && T.hi.some(h => h[0] === i); g += seg(root, n1[i], a1, hl);
    if (a1 >= 1){ g += `<text x="${n1[i][0]}" y="${n1[i][1] + (i ? 24 : -12)}" text-anchor="middle" style="font-weight:700;fill:var(--ink)">${b[0]}</text><text x="${(root[0] + n1[i][0]) / 2}" y="${(root[1] + n1[i][1]) / 2 + (i ? 20 : -10)}" text-anchor="middle" style="fill:var(--a3);font-size:12px">${bd(b)}</text>`; }
    T.l2[i].forEach((c, j) => { const L = lv[2 * i + j], hl2 = t >= 0.88 && isHi(i, j); g += seg([n1[i][0] + 18, n1[i][1]], L, a2, hl2);
      if (a2 >= 1) g += `<text x="${(n1[i][0] + 18 + L[0]) / 2}" y="${(n1[i][1] + L[1]) / 2 + (j ? 18 : -8)}" text-anchor="middle" style="fill:var(--a3);font-size:12px">${bd(c)}</text>`;
      if (a3 > 0){ const p1 = pv(b), p2 = pv(c), prod = p1 == null || p2 == null ? '?' : T.fr ? frac(b[1] * c[1], b[2] * c[2]) : fmt(p1 * p2, 4);
        g += `<text x="${L[0] + 8}" y="${L[1] + 5}" style="opacity:${a3.toFixed(2)};fill:${hl2 ? 'var(--accent)' : 'var(--ink)'};font-weight:${hl2 ? 700 : 400}">${b[0]}${c[0]}: ${prod}</text>`; } }); });
  g += `<circle cx="${root[0]}" cy="${root[1]}" r="5" style="fill:var(--ink)"/>` + (a1 >= 1 ? n1.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="4" style="fill:var(--ink)"/>`).join('') : '');
  let num = 0, den = 1, v = 0; T.hi.forEach(([i, j]) => { const b = T.l1[i], c = T.l2[i][j]; v += pv(b) * pv(c); if (T.fr){ den = b[2] * c[2]; num += b[1] * c[1]; } });
  const val = T.comp ? 1 - v : v, disp = T.fr ? frac(T.comp ? den - num : num, den) : fmt(val, 4);
  $('#trG').innerHTML = svg8(W, H, g, 'probability tree growing');
  $('#trR').innerHTML = `<p class="note" style="margin:0">${T.leg}</p><div class="calc" style="margin:0">${t >= 0.88 ? `${T.comp ? '1 − ' : ''}${T.hi.map(([i, j]) => `P(${T.l1[i][0]}${T.l2[i][j][0]})`).join(' + ')} = ${disp}` : 'Multiply along a branch, add across branches…'}</div><div class="stats-row">${st8('Answer', t >= 0.9 ? disp : '…', 'acc')}</div>`;
  return val;
}
SC8.tr = {secs:5, def:() => ({k:'draw2', r:5, b:4, rl:'red', bl:'yellow', rep:false, ask:'rr'}), draw:trDraw};
const VN_ITEMS = () => [
  XE8('v1', {t:'40 students: cricket or football', s:EX8.find(e => e.id === 'v1').p}),
  XE8('v2', {t:'Dentist: cleaning and filling (both)', s:EX8.find(e => e.id === 'v2').p}),
  XE8('v3', {t:'Likes only Maths (70%, 40%, 25%)', s:EX8.find(e => e.id === 'v3').p}),
  XE8('v4', {t:'Clubs: neither Music nor Dance', s:EX8.find(e => e.id === 'v4').p}),
  XE8('v5', {t:'Clubs: P(Music | Dance)', s:EX8.find(e => e.id === 'v5').p}),
  XE8('v6', {t:'Hospital: neither diabetes nor high BP', s:EX8.find(e => e.id === 'v6').p}),
  XE8('v7', {t:'Sports: exactly one sport', s:EX8.find(e => e.id === 'v7').p}),
  XE8('c3', {t:'Car buyers: bucket seats given alarm', s:EX8.find(e => e.id === 'c3').p}),
  X8('custom', EX8.find(e => e.id === 'i4').p, {t:'Are C and F independent? P(C | F)', q:EX8.find(e => e.id === 'i4').q, ex:'i4', s:{a:0.6, b:0.5, ab:0.3, dec:true, ask:'AgB', A:'C', B:'F'}}),
  X8('venn', {N:500, a:220, b:180, ab:70, dec:true, ask:'neither', A:'T', B:'C'}, {t:'Market basket: neither tea nor coffee', tag:'Commerce', q:'Of 500 shoppers at a supermarket, 220 bought tea, 180 bought coffee and 70 bought both. A shopper is picked at random. Find P(bought neither).', s:{N:500, a:220, b:180, ab:70, dec:true, ask:'neither', A:'T', B:'C'},
    biz:'Market-basket analysis: 34% of shoppers bought neither, so a combined tea-coffee offer near the billing counter could reach them.'}),
  X8('venn', {a:0.6, b:0.35, ab:0.2, dec:true, ask:'BgA', A:'S', B:'C'}, {t:'Bank: credit card, given a savings account', tag:'Commerce', q:'In a bank, 60% of customers have a savings account (S), 35% have a credit card (C) and 20% have both. A customer has a savings account. Find P(she also has a credit card).', s:{a:0.6, b:0.35, ab:0.2, dec:true, ask:'BgA', A:'S', B:'C'},
    biz:'Banks cross-sell: one saver in three already has a card. Conditional probability tells the bank how big the untapped group is.'}),
  X8('venn', {a:0.45, b:0.5, ab:0.2, dec:true, ask:'union', A:'TV', B:'D'}, {t:'Ad campaign: reached by TV or digital', tag:'Commerce', q:'An ad campaign reaches 45% of a city by TV, 50% by digital ads and 20% by both. Find the probability that a person is reached by at least one of them.', s:{a:0.45, b:0.5, ab:0.2, dec:true, ask:'union', A:'TV', B:'D'},
    biz:'Reach is not 45% + 50% = 95%: the 20% who saw both are counted once. Media planners subtract the overlap before quoting reach.'}),
  X8('venn', {a:0.5, b:0.4, un:0.7, dec:true, ask:'exactly'}, {t:'P(A ∪ B) = 0.7: exactly one', tag:'Exam', q:'P(A) = 0.5, P(B) = 0.4 and P(A ∪ B) = 0.7. Find the probability that exactly one of A and B happens.', s:{a:0.5, b:0.4, un:0.7, dec:true, ask:'exactly'}}),
  X8('venn', {N:60, a:25, b:30, ab:10, ask:'onlyA', A:'X', B:'Y'}, {t:'Survey of 60: reads only magazine X', tag:'Exam', q:'In a survey of 60 people, 25 read magazine X, 30 read magazine Y and 10 read both. Find the probability that a person picked at random reads only X.', s:{N:60, a:25, b:30, ab:10, ask:'onlyA', A:'X', B:'Y'}})];
const TR_ITEMS = () => [
  XE8('c6', {t:'5 red, 4 yellow: both red (no replacement)', s:Object.assign({k:'draw2'}, EX8.find(e => e.id === 'c6').p)}),
  XE8('c7', {t:'5 red, 4 blue, 3 green: both blue', s:Object.assign({k:'draw2'}, EX8.find(e => e.id === 'c7').p)}),
  XE8('c8', {t:'Two cards: both aces', s:Object.assign({k:'draw2'}, EX8.find(e => e.id === 'c8').p)}),
  XE8('c9', {t:'Two cards: at least one spade', s:Object.assign({k:'draw2'}, EX8.find(e => e.id === 'c9').p)}),
  X8('draw2', {r:2, b:5, rl:'boy', bl:'girl', rep:false, ask:'atleast'}, {t:'2 of 2 boys and 5 girls: at least one boy', q:EX8.find(e => e.id === 'r7').q, ex:'r7', s:{k:'draw2', r:2, b:5, rl:'boy', bl:'girl', rep:false, ask:'atleast'}}),
  XE8('i1', {t:'Two radars: at least one detects', s:Object.assign({k:'indep'}, EX8.find(e => e.id === 'i1').p)}),
  XE8('i2', {t:'No success in two trials (p = 0.35)', s:Object.assign({k:'indep'}, EX8.find(e => e.id === 'i2').p)}),
  XE8('c5', {t:'Young drivers: accident and young', s:{l1:[['Y', 0.3, 1], ['Y′', 0.7, 1]], l2:[[['A', 0.4, 1], ['A′', 0.6, 1]], [['A', null, 1], ['A′', null, 1]]], hi:[[0, 0]], comp:false, leg:'Y = young, A = accident; ? = not given (not needed).', fr:false}}),
  X8('draw2', {r:3, b:7, rl:'defective', bl:'good', rep:false, ask:'rr'}, {t:'Quality sampling: both items defective', tag:'Commerce', q:'A lot of 10 items has 3 defective ones. An inspector picks 2 items without replacement. Find the probability that both are defective.', s:{k:'draw2', r:3, b:7, rl:'defective', bl:'good', rep:false, ask:'rr'},
    biz:'Acceptance sampling: if the lot is rejected only when both tested items are bad, a lot with 30% defects still passes most of the time (14 in 15).'}),
  X8('draw2', {r:6, b:4, rl:'regular', bl:'new', rep:false, ask:'rb'}, {t:'Feedback call: one regular and one new customer', tag:'Commerce', q:'A shop picks 2 of its 10 customers of the day for a feedback call: 6 are regular and 4 are new. Find the probability that it picks one regular and one new customer.', s:{k:'draw2', r:6, b:4, rl:'regular', bl:'new', rep:false, ask:'rb'},
    biz:'Survey teams use such trees to check that a small sample is likely to hear from both kinds of customers.'}),
  X8('indep', {pa:0.1, pb:0.05, ask:'atleast', A:'M₁', B:'M₂'}, {t:'Two machines: at least one breaks down', tag:'Commerce', q:'Two machines work independently. On a given day machine 1 breaks down with probability 0.1 and machine 2 with probability 0.05. Find P(at least one breaks down).', s:{k:'indep', pa:0.1, pb:0.05, ask:'atleast', A:'M₁', B:'M₂'},
    biz:'1 − P(neither) = 0.145: a factory with two machines should expect some breakdown on about 1 day in 7 and plan spare capacity.'}),
  X8('indep', {pa:0.7, pb:0.6, ask:'both', A:'X', B:'Y'}, {t:'Loans: both banks approve', tag:'Commerce', q:'A business applies to two banks, X and Y, which decide independently. X approves with probability 0.7 and Y with 0.6. Find P(both approve).', s:{k:'indep', pa:0.7, pb:0.6, ask:'both', A:'X', B:'Y'},
    biz:'For independent decisions the chances multiply: 0.42. A firm that needs both loans should have a backup plan.'}),
  X8('draw2', {r:4, b:6, rl:'red', bl:'black', rep:true, ask:'atleast'}, {t:'With replacement: at least one red (4 red, 6 black)', tag:'Exam', q:'A bag has 4 red and 6 black balls. Two balls are drawn one by one WITH replacement. Find P(at least one red).', s:{k:'draw2', r:4, b:6, rl:'red', bl:'black', rep:true, ask:'atleast'}}),
  X8('indep', {pa:0.4, pb:0.3, ask:'none'}, {t:'Independent A, B: P(neither)', tag:'Exam', q:'A and B are independent with P(A) = 0.4 and P(B) = 0.3. Find P(neither A nor B).', s:{k:'indep', pa:0.4, pb:0.3, ask:'none'}})];
function genVn8(){ if (Math.random() < 0.5) return XG8(GEN8.venn(), (k, p) => Object.assign({}, p));
  const N = pick([40, 60, 100]), a = rnd(15, 30), b = rnd(12, 25), ab = rnd(4, Math.min(a, b) - 2);
  return XG8({q:`In a class of ${N}, ${a} take Maths, ${b} take Economics and ${ab} take both. A student takes Economics. Find P(Maths | Economics).`, tpl:T8.venn, p:{N, a, b, ab, ask:'AgB', A:'M', B:'E'}}, (k, p) => Object.assign({}, p)); }
function genTr8(){ if (Math.random() < 0.55){ const r = rnd(3, 7), b = rnd(3, 7), rep = Math.random() < 0.4, ask = pick(['rr', 'rb', 'atleast']);
    return XG8({q:`A bag has ${r} red and ${b} black balls. Two are drawn ${rep ? 'with' : 'without'} replacement. Find P(${({rr:'both red', rb:'one red and one black', atleast:'at least one red'})[ask]}).`, tpl:T8.draw2, p:{r, b, bl:'black', rep, ask}}, (k, p) => Object.assign({k}, p)); }
  return XG8(GEN8.indep(), (k, p) => Object.assign({k}, p)); }

/* =========================== wire the scenes + dropdowns + commerce cards into the tabs =========================== */
const R8old = Object.assign({}, R8), A8old = Object.assign({}, A8);
R8.start = () => R8old.start().replace('</ol>', '<li><b>New:</b> every topic tab opens with a picture you can <b>▶ Play</b> or scrub, an <b>Examples</b> dropdown (book, commerce and exam questions, plus "+ 5 new") that loads into the picture, and <b>Commerce in action</b> cards.</li></ol>');
R8.count = () => `<section class="panel"><h2>Watch the count build</h2><p class="big-idea"><b>Big idea:</b> one box per place, most restricted box first, then multiply (AND). Separate cases are added (OR). Factorials cancel before you multiply.</p>
  ${scene8('ct', 'boxes fill one at a time')}${exh8}${xbox('ct', {items:CT_ITEMS, gen:() => XG8(GEN8.fpc(), sCt8), load:load8('ct'), label:'Examples', preGen:3})}</section>${R8old.count()}
 ${biz8([['Menus, sizes and SKUs', 'A T-shirt in 4 sizes, 5 colours and 2 sleeve types is 40 products to stock. Every new option multiplies the warehouse, so retailers count before they add one.'], ['Codes, PINs and OTPs', 'A 6-digit OTP has 10⁶ = 10,00,000 values, a 4-digit PIN only 10,000. Banks choose the code length from this count.'], ['Alternatives add', 'A customer buying ONE phone from 8 Samsung or 5 Apple models has 8 + 5 = 13 choices. Add only when the groups do not overlap.']])}`;
A8.count = () => { A8old.count(); mount8('ct'); };
R8.perm = () => `<section class="panel"><h2>Watch the letters move</h2><p class="big-idea"><b>Big idea:</b> arrange first, then fix the rules: lock a place, glue a block, or drop items into gaps. Identical items divide by their factorials.</p>
  ${scene8('pm', 'letters slide into place')}${exh8}${xbox('pm', {items:PM_ITEMS, gen:() => XG8(GEN8.perm(), sPm8), load:load8('pm'), label:'Examples', preGen:3})}</section>${R8old.perm()}
 ${biz8([['Schedules and rosters', 'The order of 6 client visits, 5 delivery stops or 7 conference talks is a permutation: 6! = 720 plans before any rule is added.'], ['Shelves and seating', '"Keep these together" (glue) and "keep these apart" (gap method) are everyday rules in shop displays, board meetings and exam halls.'], ['Names and codes', 'Product names, coupon codes and passwords are arrangements of letters; repeated letters reduce the count, which matters when a firm needs many unique codes.']])}`;
A8.perm = () => { A8old.perm(); mount8('pm'); };
R8.comb = () => `<section class="panel"><h2>Watch a selection being made</h2><p class="big-idea"><b>Big idea:</b> a selection is a group, so order does not matter: ⁿCᵣ = ⁿPᵣ ÷ r!. From several groups, select from each and multiply; "at least" problems split into cases or use the complement.</p>
  ${scene8('cb', 'the group is picked, then counted')}${exh8}${xbox('cb', {items:CB_ITEMS, gen:() => XG8(GEN8.comb(), sCb8), load:load8('cb'), label:'Examples', preGen:3})}</section>${R8old.comb()}
 ${biz8([['Committees and teams', 'Audit committees, project teams and interview panels are selections with rules ("exactly 2 auditors", "at least one woman"): combinations count the valid ones.'], ['Portfolios and bundles', 'Choosing 3 of 8 stocks or 4 of 12 products for a combo pack is ⁿCᵣ; build-your-own boxes with repeats use ⁿ⁺ʳ⁻¹Cᵣ.'], ['Quality sampling', 'An inspector testing 3 bulbs out of 12 can pick ¹²C₃ = 220 samples. Probability in Chapter 9 compares the "bad" samples with all of them.']])}`;
A8.comb = () => { A8old.comb(); mount8('cb'); };
R8.space = () => `<section class="panel"><h2>Watch the favourable outcomes light up</h2><p class="big-idea"><b>Big idea:</b> list the sample space, scan it, count the favourable outcomes: P = favourable ÷ total. For "given B", B becomes the new total.</p>
  ${scene8('sp', 'scan the sample space')}${exh8}${xbox('sp', {items:SP_ITEMS, gen:genSp8, load:load8('sp'), label:'Examples', preGen:3})}</section>${R8old.space()}
 ${biz8([['Games, lotteries and fair prices', 'A game that pays when the sum of two dice is at least 10 wins 1 time in 6. Organisers set the prize below 6 × the ticket price so they do not lose on average.'], ['Promotions and coupons', 'If 12 of 52 cards win a coupon, about 23% of players win: the shop prints coupons for that share of customers, not for everyone.'], ['Risk = favourable ÷ total', 'Insurers and banks start from the same idea: out of all policies or loans, how many lead to a claim or a default? The relative frequency becomes the probability.']])}`;
A8.space = () => { A8old.space(); mount8('sp'); };
R8.venn = () => `<section class="panel"><h2>Watch the Venn diagram fill in</h2><p class="big-idea"><b>Big idea:</b> fill the middle first, then "only A", "only B" and "neither". Every two-event question is one region, or a region divided by the given event.</p>
  ${scene8('vn', 'regions fill in, middle first')}${exh8}${xbox('vn', {items:VN_ITEMS, gen:genVn8, load:load8('vn'), label:'Examples', preGen:3})}</section>
 <section class="panel"><h2>Watch the tree grow</h2><p class="big-idea"><b>Big idea:</b> multiply along a branch (AND), add across branches (OR). "At least one" = 1 − P(none).</p>
  ${scene8('tr', 'branches grow, then multiply')}${exh8}${xbox('tr', {items:TR_ITEMS, gen:genTr8, load:load8('tr'), label:'Examples', preGen:3})}</section>${R8old.venn()}
 ${biz8([['Market-basket analysis', 'Supermarkets count shoppers who bought tea, coffee, both or neither. The Venn regions tell them which combo offers to run.'], ['Cross-selling with P(B | A)', 'If 60% of customers save and 20% both save and hold a card, P(card | saver) = 1/3. Banks target the other two-thirds.'], ['Reliability and sampling', 'Independent machines: P(at least one fails) = 1 − P(none fails). Without replacement (quality checks) the second branch changes: that is why the tree matters.']])}`;
A8.venn = () => { A8old.venn(); mount8('vn'); mount8('tr'); };
