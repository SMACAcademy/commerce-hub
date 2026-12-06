/* ================= Chapters 4–5 · Sets and Relations ================= */
const setS = arr => arr.length ? `{${arr.join(', ')}}` : '∅';
const sortV = arr => arr.slice().sort((a, b) => (isFinite(a) && isFinite(b)) ? a - b : String(a).localeCompare(String(b)));
const uni = (a, b) => sortV([...new Set(a.concat(b))]), inter = (a, b) => sortV(a.filter(x => b.includes(x))), diff = (a, b) => sortV(a.filter(x => !b.includes(x)));
const rng = (a, b) => Array.from({length:b - a + 1}, (_, i) => a + i);
const pairS = p => `(${p[0]}, ${p[1]})`;
const mm = x => typeof x === 'number' ? fr(x) : x;

/* ---------- templates ---------- */
const T4 = {
  custom(o){ return o; },
  setAns(o){ return Object.assign({ans:NaN, check:chkSet(o.set.map(String)), ansText:setS(o.set.map(mm)), ph:o.ph || '{a, b, …} or ∅'}, o); },
  count2({N, a, b, ab, ask}){ // 2-set counting
    const un = a + b - ab, oA = a - ab, oB = b - ab, ne = N != null ? N - un : null;
    const v = {both:ab, onlyA:oA, onlyB:oB, union:un, neither:ne, exactly:oA + oB}[ask];
    return {given:[`n(A) = ${a}`, `n(B) = ${b}`, `n(A ∩ B) = ${ab}`].concat(N != null ? [`n(U) = ${N}`] : []), find:{both:'n(A ∩ B)', onlyA:'only A', onlyB:'only B', union:'n(A ∪ B)', neither:'neither', exactly:'exactly one'}[ask],
      steps:[`Fill the Venn diagram from the middle: both = ${ab}`, `Only A = ${a} − ${ab} = ${oA}; only B = ${b} − ${ab} = ${oB}`, `n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = ${a} + ${b} − ${ab} = ${un}`].concat(N != null ? [`Neither = n(U) − n(A ∪ B) = ${N} − ${un} = ${ne}`] : []).concat([`Answer: <b>${v}</b>`]), ans:v, ansText:String(v)};
  },
  count3({N, a, b, c, ab, bc, ac, abc, ask}){
    const r = regions3({a, b, c, ab, bc, ac, abc}), un = a + b + c - ab - bc - ac + abc;
    const v = {union:un, none:N - un, onlyA:r.A, onlyB:r.B, onlyC:r.C, exactly1:r.A + r.B + r.C, exactly2:r.AB + r.BC + r.AC}[ask];
    return {given:[`n(A) = ${a}, n(B) = ${b}, n(C) = ${c}`, `n(A∩B) = ${ab}, n(B∩C) = ${bc}, n(A∩C) = ${ac}`, `n(A∩B∩C) = ${abc}`].concat(N ? [`n(U) = ${N}`] : []), find:{union:'at least one', none:'none', onlyA:'only A', onlyB:'only B', onlyC:'only C', exactly1:'exactly one', exactly2:'exactly two'}[ask],
      steps:[`Region method: fill from the centre outwards. All three = ${abc}`, `Exactly two: A∩B only = ${ab} − ${abc} = ${r.AB}; B∩C only = ${bc} − ${abc} = ${r.BC}; A∩C only = ${ac} − ${abc} = ${r.AC}`, `Only one: A only = ${a} − ${r.AB} − ${r.AC} − ${abc} = ${r.A}; B only = ${r.B}; C only = ${r.C}`, `At least one = ${a} + ${b} + ${c} − ${ab} − ${bc} − ${ac} + ${abc} = ${un}${N ? `; none = ${N} − ${un} = ${N - un}` : ''}`, `Answer: <b>${v}</b>`], ans:v, ansText:String(v)};
  },
  rel({A, B, rule, lab, ask}){
    const R = []; A.forEach(x => B.forEach(y => { if (rule(x, y)) R.push([x, y]); }));
    const dom = sortV([...new Set(R.map(p => p[0]))]), ran = sortV([...new Set(R.map(p => p[1]))]);
    const st = [`List A × B and keep the pairs with ${lab}`, `R = ${setS(R.map(pairS))} (${R.length} pairs)`, `Domain = first elements = ${setS(dom)}; Range = second elements = ${setS(ran)}; Co-domain = ${setS(B)}`];
    const base = {given:[`A = ${setS(A)}`, `B = ${setS(B)}`, `R = {(x, y) : ${lab}}`], steps:st};
    if (ask === 'n'){ st.push(`Answer: <b>${R.length}</b>`); return Object.assign(base, {find:'number of pairs in R', ans:R.length, ansText:String(R.length)}); }
    const tgt = ask === 'dom' ? dom : ask === 'ran' ? ran : R.map(pairS); st.push(`Answer: <b>${setS(ask === 'R' ? R.map(pairS) : tgt)}</b>`);
    return Object.assign(base, {find:ask === 'dom' ? 'domain' : ask === 'ran' ? 'range' : 'R in roster form', ans:NaN, check:chkSet(tgt.map(String)), ansText:setS(tgt), ph:ask === 'R' ? '{(1, 2), …}' : '{…}'});
  },
};
function regions3({a, b, c, ab, bc, ac, abc}){ const AB = ab - abc, BC = bc - abc, AC = ac - abc; return {ABC:abc, AB, BC, AC, A:a - AB - AC - abc, B:b - AB - BC - abc, C:c - AC - BC - abc}; }

const EX4 = [
 {id:'s1', topic:'rep', src:'Book Ex 2', q:'Write the set of letters of MATHEMATICS in roster form.', tpl:T4.setAns, p:{set:['M', 'A', 'T', 'H', 'E', 'I', 'C', 'S'], given:['MATHEMATICS'], find:'roster form', steps:['List each letter once (no repetition); order does not matter', 'M, A, T, H, E, M, A, T, I, C, S → drop the repeats', 'Answer: <b>{M, A, T, H, E, I, C, S}</b>']}},
 {id:'s2', topic:'rep', src:'Book Ex 2', q:'Two-digit numbers whose digits have product 12, in roster form.', tpl:T4.setAns, p:{set:[26, 34, 43, 62], given:['digit product 12'], find:'roster form', steps:['12 = 2 × 6 = 3 × 4 = 4 × 3 = 6 × 2 (1 × 12 is not two single digits)', 'Answer: <b>{26, 34, 43, 62}</b>']}},
 {id:'s3', topic:'rep', src:'Book', q:'Write {x : x is an integer, −4 < x ≤ 6} in roster form.', tpl:T4.setAns, p:{set:rng(-3, 6), given:['−4 < x ≤ 6, x ∈ Z'], find:'roster form', steps:['−4 is excluded (<), 6 is included (≤)', 'Answer: <b>{−3, −2, −1, 0, 1, 2, 3, 4, 5, 6}</b>']}},
 {id:'s4', topic:'rep', src:'Self-check', q:'Write {x : x ∈ Z, x² ≤ 4} in roster form.', tpl:T4.setAns, p:{set:[-2, -1, 0, 1, 2], given:['x ∈ Z, x² ≤ 4'], find:'roster form', steps:['x² ≤ 4 ⇒ −2 ≤ x ≤ 2', 'Integers only', 'Answer: <b>{−2, −1, 0, 1, 2}</b>']}},
 {id:'s5', topic:'rep', src:'Book Ex 3', q:'Write the solution set of x³ − 4x = 0 in roster form.', tpl:T4.setAns, p:{set:[-2, 0, 2], given:['x³ − 4x = 0'], find:'roster form', steps:['x(x − 2)(x + 2) = 0', 'Answer: <b>{−2, 0, 2}</b>']}},
 {id:'s6', topic:'rep', src:'Book', q:'{x ∈ N : x + 10 = 0}: list its elements (it may be empty).', tpl:T4.setAns, p:{set:[], given:['x ∈ N', 'x + 10 = 0'], find:'the set', ph:'∅ or {…}', steps:['x = −10, but −10 ∉ N', 'Answer: <b>∅</b> (the empty set; it is finite with n = 0)']}},
 {id:'s7', topic:'rep', src:'Book', q:'Y = {x ∈ Z : −1 ≤ x ≤ 4}. Find n(Y).', tpl:T4.custom, p:{given:['−1 ≤ x ≤ 4'], find:'n(Y)', ans:6, ansText:'6', steps:['Y = {−1, 0, 1, 2, 3, 4}', 'Answer: <b>6</b>']}},
 {id:'p1', topic:'sub', src:'Book', q:'How many subsets does {a, b, c, d} have?', tpl:T4.custom, p:{given:['n(A) = 4'], find:'number of subsets', ans:16, ansText:'16', steps:['Each element is either in or out of a subset: 2 choices each', 'n(P(A)) = 2⁴', 'Answer: <b>16</b>']}},
 {id:'p2', topic:'sub', src:'Book', q:'A set has 5 elements. How many proper subsets does it have?', tpl:T4.custom, p:{given:['n(A) = 5'], find:'proper subsets', ans:31, ansText:'31', steps:['Subsets = 2⁵ = 32', 'Proper subsets exclude A itself: 32 − 1', 'Answer: <b>31</b>']}},
 {id:'p3', topic:'sub', src:'Book', q:'Two sets have m and n elements, and the first has 56 more subsets than the second. Find m.', tpl:T4.custom, p:{given:['2ᵐ − 2ⁿ = 56'], find:'m', ph:'m', ans:6, ansText:'6 (n = 3)', steps:['2ᵐ − 2ⁿ = 56', 'Try powers of 2: 64 − 8 = 56', 'm = 6, n = 3', 'Answer: <b>m = 6</b>']}},
 {id:'p4', topic:'sub', src:'Book', q:'A = ∅. How many elements does P(P(A)) have?', tpl:T4.custom, p:{given:['A = ∅'], find:'n(P(P(A)))', ans:2, ansText:'2', steps:['P(∅) = {∅}: one element (2⁰ = 1)', 'P({∅}) = {∅, {∅}}: 2¹ = 2 elements', 'Answer: <b>2</b> (the book\'s MCQ key "0" for n(P(∅)) is wrong: it is 1)']}},
 {id:'p5', topic:'sub', src:'Book Ex 8', q:'A = {1, 2, 3, {4}, 5}. How many of these are correct: 1 ∈ A; {1, 2} ⊆ A; {1, 2, 4} ⊆ A; {4} ∈ A; ∅ ⊆ A; {4} ⊆ A?', tpl:T4.custom, p:{given:['A = {1, 2, 3, {4}, 5}'], find:'number of correct statements', ans:4, ansText:'4', steps:['4 itself is NOT an element; {4} is', '1 ∈ A ✓; {1, 2} ⊆ A ✓; {4} ∈ A ✓; ∅ ⊆ A ✓', '{1, 2, 4} ⊆ A ✗ (4 ∉ A); {4} ⊆ A ✗ (that needs 4 ∈ A; correct is {{4}} ⊆ A)', 'Answer: <b>4</b> correct']}},
 {id:'p6', topic:'sub', src:'Book', q:'Find the length of the interval [−3, 4).', tpl:T4.custom, p:{given:['[−3, 4)'], find:'length', ans:7, ansText:'7', steps:['Length = b − a for any of (a, b), [a, b), (a, b], [a, b]', '4 − (−3)', 'Answer: <b>7</b>']}},
 {id:'p7', topic:'sub', src:'Book', q:'A = [0, 3], B = [2, 6). Find A ∪ B as an interval.', tpl:T4.custom, p:{given:['[0, 3]', '[2, 6)'], find:'A ∪ B', ph:'[a, b)', ans:NaN, check:chkInt(0, 6, true, false), ansText:'[0, 6)', steps:['Draw both on the number line; they overlap from 2 to 3', 'The union runs from 0 (included) to 6 (excluded)', 'Answer: <b>[0, 6)</b> (and A ∩ B = [2, 3])']}},
 {id:'p8', topic:'sub', src:'Self-check', q:'Find [1, 4] ∩ (3, 7).', tpl:T4.custom, p:{given:['[1, 4]', '(3, 7)'], find:'intersection', ph:'(a, b]', ans:NaN, check:chkInt(3, 4, false, true), ansText:'(3, 4]', steps:['Common part starts after 3 (3 is excluded from (3, 7))', 'and ends at 4 (included in [1, 4])', 'Answer: <b>(3, 4]</b>']}},
 {id:'p9', topic:'sub', src:'Book', q:'Write {x ∈ R : −3 < x ≤ 4} as an interval.', tpl:T4.custom, p:{given:['−3 < x ≤ 4'], find:'interval', ph:'(a, b]', ans:NaN, check:chkInt(-3, 4, false, true), ansText:'(−3, 4]', steps:['< ⇒ round bracket (excluded); ≤ ⇒ square bracket (included)', 'Answer: <b>(−3, 4]</b>']}},
 {id:'o1', topic:'ops', src:'Book', q:'A = letters of MATHEMATICS, B = letters of TRIGONOMETRY. Find A ∩ B.', tpl:T4.setAns, p:{set:['M', 'T', 'E', 'I'], given:['A = {M, A, T, H, E, I, C, S}', 'B = {T, R, I, G, O, N, M, E, Y}'], find:'A ∩ B', steps:['Common letters only', 'Answer: <b>{M, T, E, I}</b>']}},
 {id:'o2', topic:'ops', src:'Book', q:'Same sets (MATHEMATICS, TRIGONOMETRY): find n(A ∪ B).', tpl:T4.custom, p:{given:['n(A) = 8, n(B) = 9, n(A ∩ B) = 4'], find:'n(A ∪ B)', ans:13, ansText:'13', steps:['n(A ∪ B) = n(A) + n(B) − n(A ∩ B)', '8 + 9 − 4', 'Answer: <b>13</b>']}},
 {id:'o3', topic:'ops', src:'Book', q:'U = {1, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find A − (B ∪ C).', tpl:T4.setAns, p:{set:[1, 2], given:['U, A, B, C as given'], find:'A − (B ∪ C)', steps:['B ∪ C = {3, 4, 5, 6, 7, 8}', 'Remove these from A', 'Answer: <b>{1, 2}</b>']}},
 {id:'o4', topic:'ops', src:'Book', q:'Same sets: find B′ ∪ A′.', tpl:T4.setAns, p:{set:[1, 2, 5, 6, 7, 8], given:['U = {1, …, 8}'], find:'B′ ∪ A′', steps:['B′ = {1, 2, 5, 7, 8}; A′ = {5, 6, 7, 8}', 'Union', 'Answer: <b>{1, 2, 5, 6, 7, 8}</b> (= (A ∩ B)′ by De Morgan)']}},
 {id:'o5', topic:'ops', src:'Book', q:'Same sets: find A − (B ∪ C)′.', tpl:T4.setAns, p:{set:[3, 4], given:['U = {1, …, 8}'], find:'A − (B ∪ C)′', steps:['(B ∪ C)′ = U − {3, 4, 5, 6, 7, 8} = {1, 2}', 'A − {1, 2}', 'Answer: <b>{3, 4}</b>']}},
 {id:'o6', topic:'ops', src:'Book', q:'U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8}. Find (A ∪ B)′ (and check it equals A′ ∩ B′).', tpl:T4.setAns, p:{set:[7, 9, 10], given:['U = {1, …, 10}'], find:'(A ∪ B)′', steps:['A ∪ B = {1, 2, 3, 4, 5, 6, 8}', '(A ∪ B)′ = {7, 9, 10}', 'A′ ∩ B′ = {6, 7, 8, 9, 10} ∩ {1, 3, 5, 7, 9, 10} = {7, 9, 10} ✓ (De Morgan)', 'Answer: <b>{7, 9, 10}</b>']}},
 {id:'o7', topic:'ops', src:'Book', q:'A = {x : x² − 5x + 6 = 0}, B = {x : x² − 3x + 2 = 0}. Find A − B.', tpl:T4.setAns, p:{set:[3], given:['A = {2, 3}', 'B = {1, 2}'], find:'A − B', steps:['A = {2, 3}, B = {1, 2}', 'A − B = elements of A not in B', 'Answer: <b>{3}</b> (B − A = {1}, so A − B ≠ B − A)']}},
 {id:'o8', topic:'ops', src:'Book', q:'A = primes less than 20, B = even numbers less than 15. Find A ∩ B.', tpl:T4.setAns, p:{set:[2], given:['A = {2, 3, 5, 7, 11, 13, 17, 19}', 'B = {2, 4, …, 14}'], find:'A ∩ B', steps:['The only even prime is 2', 'Answer: <b>{2}</b>']}},
 {id:'o9', topic:'ops', src:'Self-check', q:'U = {1, …, 6}, A = {1, 2, 3}, B = {3, 4}. Find A ∩ B′.', tpl:T4.setAns, p:{set:[1, 2], given:['U = {1, …, 6}'], find:'A ∩ B′', steps:['B′ = {1, 2, 5, 6}', 'A ∩ B′ = {1, 2} (same as A − B)', 'Answer: <b>{1, 2}</b>']}},
 {id:'o10', topic:'ops', src:'A–R', q:'Find {primes less than 10} − {odd numbers less than 10}.', tpl:T4.setAns, p:{set:[2], given:['{2, 3, 5, 7}', '{1, 3, 5, 7, 9}'], find:'difference', steps:['Remove 3, 5, 7', 'Answer: <b>{2}</b>']}},
 {id:'c1', topic:'count', src:'Book Ex 15', q:'20 family members; 12 like tea, 15 like coffee; everyone likes at least one. How many like both?', tpl:T4.count2, p:{a:12, b:15, ab:7, ask:'both'}},
 {id:'c2', topic:'count', src:'Book Ex 16', q:'400 people speak Hindi or English or both; 230 speak Hindi only and 70 speak both. How many speak English only?', tpl:T4.custom, p:{given:['total 400', 'Hindi only 230', 'both 70'], find:'English only', ans:100, ansText:'100', steps:['Regions: Hindi only + both + English only = 400', '230 + 70 + x = 400', 'Answer: <b>100</b>']}},
 {id:'c3', topic:'count', src:'Book Ex 17', q:'Of 70 people, 45 speak Hindi, 33 English, and 10 neither. How many speak both?', tpl:T4.custom, p:{given:['n(U) = 70, n(H) = 45, n(E) = 33, neither 10'], find:'both', ans:18, ansText:'18', steps:['n(H ∪ E) = 70 − 10 = 60', 'n(H ∩ E) = 45 + 33 − 60', 'Answer: <b>18</b> (English only = 33 − 18 = 15)']}},
 {id:'c4', topic:'count', src:'Book Ex 18', q:'25% of families own a phone, 15% a car, 65% neither; 2000 families own both. How many families are there?', tpl:T4.custom, p:{given:['phone 25%, car 15%, neither 65%', 'both = 2000'], find:'total families', ans:40000, ansText:'40,000', steps:['Car or phone = 100 − 65 = 35%', 'Both = 25 + 15 − 35 = 5%', '5% of x = 2000 ⇒ x = 2000 × 20', 'Answer: <b>40,000</b>']}},
 {id:'c5', topic:'count', src:'Book Ex 19', q:'500 car owners: 400 own car A, 200 own car B, 50 own both. Find n(A ∪ B) and decide whether the data are correct.', tpl:T4.count2, p:{a:400, b:200, ab:50, ask:'union'}},
 {id:'c6', topic:'count', src:'Book Ex 20', q:'n(A) = 200, n(B) = 300, n(A ∩ B) = 100. For what n(U) is n(A′ ∩ B′) = 300?', tpl:T4.custom, p:{given:['n(A′ ∩ B′) = 300'], find:'n(U)', ans:700, ansText:'700', steps:['n(A ∪ B) = 200 + 300 − 100 = 400', 'n(U) = n(A ∪ B) + n(neither) = 400 + 300', 'Answer: <b>700</b>']}},
 {id:'c7', topic:'count', src:'Book Ex 21', q:'1000 consumers: 720 like product A, 450 like B. What is the least number who like both?', tpl:T4.custom, p:{given:['n(U) = 1000, n(A) = 720, n(B) = 450'], find:'least n(A ∩ B)', ans:170, ansText:'170', steps:['n(A ∪ B) = 720 + 450 − n(A ∩ B) ≤ 1000', '1170 − n(A ∩ B) ≤ 1000 ⇒ n(A ∩ B) ≥ 170', 'Answer: <b>170</b>']}},
 {id:'c8', topic:'count', src:'Book Ex 22', q:'60 people: 25 read H, 26 read T, 26 read I; 9 read H & I, 11 H & T, 8 T & I, 3 all three. How many read exactly one?', tpl:T4.count3, p:{N:60, a:25, b:26, c:26, ab:11, bc:8, ac:9, abc:3, ask:'exactly1'}},
 {id:'c9', topic:'count', src:'Book Ex 22', q:'Same newspapers: how many read at least one?', tpl:T4.count3, p:{N:60, a:25, b:26, c:26, ab:11, bc:8, ac:9, abc:3, ask:'union'}},
 {id:'c10', topic:'count', src:'Book Ex 24', q:'25 people, each took at least one measure: 15 masks (M), 14 distancing (S), 5 M & W, 9 S & M, 3 all three, 4 S & W, 4 only S. How many used only hand-washing (W)?', tpl:T4.custom, p:{given:['region method'], find:'only W', ans:5, ansText:'5', steps:['Centre (all three) e = 3; only S a = 4', 'S & W only: b + 3 = 4 ⇒ b = 1; S & M only: d + 3 = 9 ⇒ d = 6; M & W only: f + 3 = 5 ⇒ f = 2', 'Only M: g = 15 − (6 + 3 + 2) = 4', 'Total 25: only W = 25 − (4 + 1 + 6 + 3 + 2 + 4) = 5', 'Answer: <b>5</b>']}},
 {id:'c11', topic:'count', src:'Book', q:'100 students: 72 like Maths, 65 Science, 58 both. How many like neither? (The book key prints 79.)', tpl:T4.count2, p:{N:100, a:72, b:65, ab:58, ask:'neither'}},
 {id:'c12', topic:'count', src:'Book', q:'50 students: Cricket 30, Football 25, Basketball 20; C&F 10, F&B 12, C&B 8, all three 5. How many play exactly two?', tpl:T4.count3, p:{N:50, a:30, b:25, c:20, ab:10, bc:12, ac:8, abc:5, ask:'exactly2'}},
 {id:'c13', topic:'count', src:'Case (RBI)', q:'1000 adults: UPI 650, Wallets 520, Cards 480; UPI&W 350, UPI&C 280, W&C 240, all three 150. How many use only cards?', tpl:T4.count3, p:{N:1000, a:650, b:520, c:480, ab:350, bc:240, ac:280, abc:150, ask:'onlyC'}},
 {id:'c14', topic:'count', src:'Case (RBI)', q:'Same data: how many use exactly two methods?', tpl:T4.count3, p:{N:1000, a:650, b:520, c:480, ab:350, bc:240, ac:280, abc:150, ask:'exactly2'}},
 {id:'c15', topic:'count', src:'Case (NEP)', q:'600 students: AI 280, Financial Literacy 240, Env. Science 200; AI&FL 110, AI&ES 90, FL&ES 70, all 40. How many take only Financial Literacy?', tpl:T4.count3, p:{N:600, a:280, b:240, c:200, ab:110, bc:70, ac:90, abc:40, ask:'onlyB'}},
 {id:'c16', topic:'count', src:'Book', q:'n(A) = 15, n(B) = 20, n(A ∪ B) = 28. Find n(A − B).', tpl:T4.custom, p:{given:['n(A) = 15, n(B) = 20, n(A ∪ B) = 28'], find:'n(A − B)', ans:8, ansText:'8', steps:['n(A ∩ B) = 15 + 20 − 28 = 7 (≠ 0 ⇒ not disjoint)', 'n(A − B) = n(A) − n(A ∩ B) = 15 − 7', 'Answer: <b>8</b>']}},
 {id:'c17', topic:'count', src:'MCQ', q:'70 students: 50% failed Test I, 40% failed Test II, 21 failed both. How many passed both?', tpl:T4.custom, p:{given:['N = 70', 'failed I = 35, failed II = 28, both 21'], find:'passed both', ans:28, ansText:'28', steps:['Failed at least one = 35 + 28 − 21 = 42', 'Passed both = 70 − 42', 'Answer: <b>28</b>']}},
 {id:'r1', topic:'rel', src:'Book Ex 1', q:'(2x, y − 3) = (2, 1). Find (x, y).', tpl:T4.custom, p:{given:['(2x, y − 3) = (2, 1)'], find:'(x, y)', ph:'(x, y)', ans:NaN, check:chkPt(1, 4), ansText:'(1, 4)', steps:['Equal ordered pairs ⇒ first = first and second = second', '2x = 2 ⇒ x = 1; y − 3 = 1 ⇒ y = 4', 'Answer: <b>(1, 4)</b>']}},
 {id:'r2', topic:'rel', src:'Book Ex 2', q:'(x² − 4x, y² − y) = (−4, 6). Find x.', tpl:T4.custom, p:{given:['x² − 4x = −4', 'y² − y = 6'], find:'x', ph:'x', ans:2, ansText:'2 (y = 3 or −2)', steps:['x² − 4x + 4 = 0 ⇒ (x − 2)² = 0 ⇒ x = 2', 'y² − y − 6 = 0 ⇒ y = 3 or −2', 'Answer: <b>x = 2</b>']}},
 {id:'r3', topic:'rel', src:'Book Ex 4', q:'A = {2, 3}, B = {4, 5}. How many subsets does A × B have?', tpl:T4.custom, p:{given:['n(A) = 2, n(B) = 2'], find:'subsets of A × B', ans:16, ansText:'16', steps:['n(A × B) = 2 × 2 = 4', 'Subsets = 2⁴', 'Answer: <b>16</b> (each subset is a relation from A to B)']}},
 {id:'r4', topic:'rel', src:'Book Ex 8', q:'n(A) = 3. How many relations are there from A to itself?', tpl:T4.custom, p:{given:['n(A) = 3'], find:'relations on A', ans:512, ansText:'512', steps:['n(A × A) = 9', 'Every subset of A × A is a relation: 2⁹', 'Answer: <b>512</b>']}},
 {id:'r5', topic:'rel', src:'MCQ', q:'A = {1, 2}, B = {3, 4, 5}. How many relations from A to B?', tpl:T4.custom, p:{given:['n(A) = 2, n(B) = 3'], find:'relations', ans:64, ansText:'64', steps:['n(A × B) = 6', '2⁶', 'Answer: <b>64</b> (not 6, not 2⁵)']}},
 {id:'r6', topic:'rel', src:'Book Ex 6', q:'(−1, 1), (2, 3), (1, 0), (2, 1) are some elements of A × B. Find A.', tpl:T4.setAns, p:{set:[-1, 1, 2], given:['some pairs of A × B'], find:'A', steps:['A = all first entries = {−1, 2, 1}', 'B = all second entries = {1, 3, 0}', 'n(A × B) = 9, so 5 pairs are missing: (−1, 0), (−1, 3), (1, 1), (1, 3), (2, 0)', 'Answer: <b>A = {−1, 1, 2}</b>']}},
 {id:'r7', topic:'rel', src:'Book', q:'A = {1, 2, 3}, B = {2, 3, 4}. Find (A × B) ∩ (B × A).', tpl:T4.setAns, p:{set:['(2,2)', '(2,3)', '(3,2)', '(3,3)'], given:['A = {1, 2, 3}', 'B = {2, 3, 4}'], find:'(A × B) ∩ (B × A)', ph:'{(2, 2), …}', steps:['A pair is in both only if both entries lie in A ∩ B = {2, 3}', '(A ∩ B) × (A ∩ B)', 'Answer: <b>{(2, 2), (2, 3), (3, 2), (3, 3)}</b>']}},
 {id:'r8', topic:'rel', src:'Book Ex 7', q:'A = {1, …, 6}, R = {(x, y) : x > y} on A. How many pairs does R have?', tpl:T4.rel, p:{A:rng(1, 6), B:rng(1, 6), rule:(x, y) => x > y, lab:'x > y', ask:'n'}},
 {id:'r9', topic:'rel', src:'Book Ex 7', q:'Same relation (x > y on {1, …, 6}): find its range.', tpl:T4.rel, p:{A:rng(1, 6), B:rng(1, 6), rule:(x, y) => x > y, lab:'x > y', ask:'ran'}},
 {id:'r10', topic:'rel', src:'Book', q:'A = {1, 2, 3, 4, 5, 8}; R = {(x, y) : x divides y} on A. How many pairs?', tpl:T4.rel, p:{A:[1, 2, 3, 4, 5, 8], B:[1, 2, 3, 4, 5, 8], rule:(x, y) => y % x === 0, lab:'x divides y', ask:'n'}},
 {id:'r11', topic:'rel', src:'Book', q:'A = {1, 2, 3, 4}; R = {(a, b) : a − b is even}. How many elements?', tpl:T4.rel, p:{A:[1, 2, 3, 4], B:[1, 2, 3, 4], rule:(x, y) => (x - y) % 2 === 0, lab:'a − b even', ask:'n'}},
 {id:'r12', topic:'rel', src:'Book', q:'A = {1, …, 16}; R = {(x, y) : 4x − y = 0}. Find the range.', tpl:T4.rel, p:{A:rng(1, 16), B:rng(1, 16), rule:(x, y) => 4 * x === y, lab:'4x − y = 0', ask:'ran'}},
 {id:'r13', topic:'rel', src:'Book', q:'A = {1, 2, 3, 6}, B = {2, 4, 8}; R = {(x, y) : x − y is odd}. Write R in roster form.', tpl:T4.rel, p:{A:[1, 2, 3, 6], B:[2, 4, 8], rule:(x, y) => Math.abs(x - y) % 2 === 1, lab:'x − y odd', ask:'R'}},
 {id:'r14', topic:'rel', src:'Book', q:'R = {(x, y) : y = x + 7, x ∈ N, x < 5}. Write R in roster form.', tpl:T4.setAns, p:{set:['(1,8)', '(2,9)', '(3,10)', '(4,11)'], given:['y = x + 7, x = 1, 2, 3, 4'], find:'R', ph:'{(1, 8), …}', steps:['x ∈ {1, 2, 3, 4}', 'Answer: <b>{(1, 8), (2, 9), (3, 10), (4, 11)}</b>']}},
 {id:'r15', topic:'rel', src:'Self-check', q:'n(A × A) = 9 and (−1, 0), (0, 1) ∈ A × A. Find A.', tpl:T4.setAns, p:{set:[-1, 0, 1], given:['n(A × A) = 9'], find:'A', steps:['n(A)² = 9 ⇒ n(A) = 3', 'The pairs show −1, 0, 1 ∈ A', 'Answer: <b>{−1, 0, 1}</b>']}},
 {id:'r16', topic:'rel', src:'Case 10', q:'Smart city: B = {R, A, S}, C = {H, U}; existing routes include (A, H), (S, H), (S, U). How many routes of B × C still need to be built?', tpl:T4.custom, p:{given:['n(B × C) = 6', '3 already exist'], find:'missing routes', ans:3, ansText:'3: (R, H), (R, U), (A, U)', steps:['B × C = {(R, H), (R, U), (A, H), (A, U), (S, H), (S, U)}', 'Already routes: (A, H), (S, H), (S, U)', 'Answer: <b>3</b>: (R, H), (R, U), (A, U)']}},
];
const TOPICS4 = {rep:'Representation & types', sub:'Subsets, power set, intervals', ops:'Operations', count:'Counting (Venn)', rel:'Cartesian product & relations'};

/* ---------- generators ---------- */
const rs4 = (n, lo, hi) => sortV([...new Set(Array.from({length:n}, () => rnd(lo, hi)))]);
const GEN4 = {
  ops(){ const U = rng(1, 10), A = rs4(5, 1, 10), B = rs4(5, 1, 10), Ac = diff(U, A), Bc = diff(U, B);
    const o = pick([['A ∪ B', uni(A, B), `Take every element of A or B once`], ['A ∩ B', inter(A, B), 'Common elements only'], ['A − B', diff(A, B), 'Elements of A not in B'], ['B − A', diff(B, A), 'Elements of B not in A'], ['A′', Ac, 'U minus A'], ['(A ∪ B)′', diff(U, uni(A, B)), `A ∪ B = ${setS(uni(A, B))}; take what is left in U (= A′ ∩ B′)`], ['A′ ∪ B′', uni(Ac, Bc), `A′ = ${setS(Ac)}, B′ = ${setS(Bc)} (= (A ∩ B)′)`], ['A ∩ B′', inter(A, Bc), `B′ = ${setS(Bc)} (= A − B)`]]);
    return {q:`U = {1, …, 10}, A = ${setS(A)}, B = ${setS(B)}. Find ${o[0]}.`, tpl:T4.setAns, p:{set:o[1], given:[`A = ${setS(A)}`, `B = ${setS(B)}`], find:o[0], steps:[o[2], `Answer: <b>${setS(o[1])}</b>`]}}; },
  sub(){ return pick([() => { const n = rnd(2, 7); return {q:`A set has ${n} elements. How many proper subsets?`, tpl:T4.custom, p:{given:[`n(A) = ${n}`], find:'proper subsets', ans:2 ** n - 1, ansText:String(2 ** n - 1), steps:[`Subsets = 2${sup0(n)} = ${2 ** n}`, `Proper = ${2 ** n} − 1`, `Answer: <b>${2 ** n - 1}</b>`]}}; },
    () => { const a = rnd(-6, 3), b = a + rnd(1, 8), lc = Math.random() < 0.5, hc = Math.random() < 0.5; const s = `${lc ? '[' : '('}${a}, ${b}${hc ? ']' : ')'}`; return {q:`Write {x ∈ R : ${a} ${lc ? '≤' : '<'} x ${hc ? '≤' : '<'} ${b}} as an interval.`, tpl:T4.custom, p:{given:['set-builder'], find:'interval', ph:'[a, b)', ans:NaN, check:chkInt(a, b, lc, hc), ansText:s, steps:['≤ ⇒ [ ] (included); < ⇒ ( ) (excluded)', `Answer: <b>${s.replace(/-/g, '−')}</b> (length ${b - a})`]}}; }])(); },
  count(){ return Math.random() < 0.5 ? (() => { const N = rnd(40, 120), ab = rnd(5, 20), a = ab + rnd(5, 30), b = ab + rnd(5, 30), ask = pick(['both', 'onlyA', 'neither', 'exactly']); const NN = Math.max(N, a + b - ab + rnd(0, 15));
      return {q:`Of ${NN} students, ${a} like music (A), ${b} like dance (B) and ${ab} like both. How many like ${({both:'both', onlyA:'only music', neither:'neither', exactly:'exactly one'})[ask]}?`, tpl:T4.count2, p:{N:NN, a, b, ab, ask}}; })()
    : (() => { const abc = rnd(2, 6), AB = rnd(2, 8), BC = rnd(2, 8), AC = rnd(2, 8), A = rnd(5, 15), B = rnd(5, 15), C = rnd(5, 15), a = A + AB + AC + abc, b = B + AB + BC + abc, c = C + AC + BC + abc, N = a + b + c - AB - BC - AC - 2 * abc - (AB + BC + AC) + rnd(0, 10) + (AB + BC + AC + abc) - abc, ask = pick(['union', 'exactly1', 'exactly2', 'onlyA']);
      const NN = A + B + C + AB + BC + AC + abc + rnd(0, 10);
      return {q:`${NN} people: ${a} use A, ${b} use B, ${c} use C; ${AB + abc} use A & B, ${BC + abc} B & C, ${AC + abc} A & C, ${abc} all three. How many use ${({union:'at least one', exactly1:'exactly one', exactly2:'exactly two', onlyA:'only A'})[ask]}?`, tpl:T4.count3, p:{N:NN, a, b, c, ab:AB + abc, bc:BC + abc, ac:AC + abc, abc, ask}}; })(); },
  rel(){ return pick([() => { const p = rnd(1, 4), q = rnd(1, 4); return {q:`n(A) = ${p}, n(B) = ${q}. How many relations are there from A to B?`, tpl:T4.custom, p:{given:[`n(A) = ${p}, n(B) = ${q}`], find:'relations', ans:2 ** (p * q), ansText:String(2 ** (p * q)), steps:[`n(A × B) = ${p} × ${q} = ${p * q}`, `Relations = 2${sup0(p * q)}`, `Answer: <b>${2 ** (p * q)}</b>`]}}; },
    () => { const A = rs4(4, 1, 9), B = rs4(4, 1, 12), r = pick([[(x, y) => x < y, 'x < y'], [(x, y) => (x + y) % 2 === 0, 'x + y is even'], [(x, y) => y % x === 0, 'x divides y'], [(x, y) => y === 2 * x, 'y = 2x'], [(x, y) => Math.abs(x - y) % 2 === 1, 'x − y is odd']]), ask = pick(['R', 'dom', 'ran', 'n']);
      return {q:`A = ${setS(A)}, B = ${setS(B)}, R = {(x, y) : ${r[1]}, x ∈ A, y ∈ B}. Find ${({R:'R in roster form', dom:'the domain', ran:'the range', n:'the number of pairs'})[ask]}.`, tpl:T4.rel, p:{A, B, rule:r[0], lab:r[1], ask}}; }])(); },
};
const sup0 = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
function genEx4(topic){ const g = GEN4[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS4[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR4 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Which is NOT a set?', opts:['The most talented singers of India', 'Rivers in Delhi and U.P.', 'Solutions of x² − 6x + 8 = 0', 'Boys of your class'], a:0, why:'"Most talented" is a matter of opinion, so not well-defined.'},
 {q:'{0} is:', opts:['a singleton set', 'the empty set', 'not a set', 'infinite'], a:0, why:'It has one element, 0. The empty set is { } or ∅.'},
 {q:'The empty set is:', opts:['finite', 'infinite', 'not a set', 'a singleton'], a:0, why:'n(∅) = 0.'},
 {q:'n(A) = 4. Number of subsets:', opts:['16', '15', '8', '4'], a:0, why:'2⁴.'},
 {q:'n(P(∅)) =', opts:['1', '0', '2', 'undefined'], a:0, why:'P(∅) = {∅}. (The book key prints 0: wrong.)'},
 {q:'Which is NOT correct?', opts:['Z ⊂ N', 'N ⊂ R', 'N ⊂ Q', 'Q ⊂ R'], a:0, why:'−1 ∈ Z but −1 ∉ N.'},
 {q:'A = {1, 2, 3, 5, 9}. Which is false?', opts:['{3} ∈ A', '0 ∉ A', '3 ∈ A', '{3} ⊂ A'], a:0, why:'{3} is a subset, not an element.'},
 {q:'(A ∪ B)′ =', opts:['A′ ∩ B′', 'A′ ∪ B′', 'A ∩ B', 'A − B'], a:0, why:'De Morgan: break the bar, change the sign.'},
 {q:'A − B equals:', opts:['A ∩ B′', 'A′ ∩ B', 'A ∪ B′', 'B − A'], a:0, why:'In A and not in B.'},
 {q:'If B ⊂ A, then A ∩ B =', opts:['B', 'A', '∅', 'U'], a:0, why:'And A ∪ B = A.'},
 {q:'n(A) + n(B) equals:', opts:['n(A ∪ B) + n(A ∩ B)', 'n(A ∪ B)', 'n(A ∩ B)', 'n(U)'], a:0, why:'Rearranged inclusion–exclusion.'},
 {q:'A = even naturals, B = primes. A − B is:', opts:['an infinite set {4, 6, 8, …}', 'the null set', '{2}', 'finite'], a:0, why:'Only 2 is removed. (The book key prints "null set": wrong.)'},
 {q:'100 know Hindi, 50 English, 25 both; each knows at least one. Group size:', opts:['125', '150', '175', '100'], a:0, why:'100 + 50 − 25.'},
 {q:'n(U) = 50, n(A ∪ B) = 42. Neither:', opts:['8', '42', '92', '0'], a:0, why:'50 − 42.'},
 {q:'Length of (2, 7):', opts:['5', '7', '9', '4'], a:0, why:'b − a, whether or not ends are included.'},
 {q:'{x ∈ R : x ≥ 0} as an interval:', opts:['[0, ∞)', '[0, ∞]', '(0, ∞)', '(−∞, 0]'], a:0, why:'∞ is never included.'},
 {q:'y% voted for A, (y + 30)% for B, 20% did not vote. y =', opts:['25', '30', '35', '50'], a:0, why:'2y + 30 = 80.'},
 {q:'(x + 1, 3) = (5, y − 2). Then (x, y) =', opts:['(4, 5)', '(5, 3)', '(4, 1)', '(6, 5)'], a:0, why:'x + 1 = 5, y − 2 = 3.'},
 {q:'n(A) = 4, n(B) = 3. Number of relations from A to B:', opts:['2¹²', '12', '2⁷', '7'], a:0, why:'2^(pq).'},
 {q:'A × B = ∅ when:', opts:['A = ∅ or B = ∅', 'A = B', 'A ∩ B = ∅', 'never'], a:0, why:'No pairs can be formed.'},
 {q:'Domain of a relation is the set of:', opts:['first elements of its pairs', 'second elements', 'all of B', 'all of A always'], a:0, why:'Range = seconds; co-domain = whole B.'},
 {q:'R = {(x, y) : x/y < 0} on N is:', opts:['the empty relation', 'the universal relation', 'infinite', 'reflexive'], a:0, why:'Naturals are positive, so x/y is never negative.'},
 {q:'R = {(x, y) : x + y ∈ N} on {1, …, 5} is:', opts:['the universal relation', 'empty', 'one pair', 'not a relation'], a:0, why:'Every sum of naturals is natural ⇒ all 25 pairs.'},
 {q:'B × A = {(a, 1), (a, 5), (b, 1), (b, 5)}. Then:', opts:['A = {1, 5}, B = {a, b}', 'A = {a, b}, B = {1, 5}', 'A = {a, 1}', 'A = B'], a:0, why:'First entries come from B (the order is B × A).'},
 {type:'Assertion–Reason', q:'<b>A:</b> A ⊆ B, B ⊆ C ⇒ A ⊆ B ∩ C. <b>R:</b> B ⊆ C ⇒ B ∩ C = B.', opts:AR4, a:0, why:'B ∩ C = B, which contains A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> A ∩ B = A ∪ B ⇒ A = B. <b>R:</b> A ∩ B ⊆ A ∪ B always.', opts:AR4, a:1, why:'Both true; R alone does not prove A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> A = {1, 2, {3, 4}} ⇒ {3, 4} ⊂ A. <b>R:</b> If x ∈ A then {x} ⊂ A.', opts:AR4, a:3, why:'{3, 4} ∈ A, not ⊂ (3 ∉ A).'},
 {type:'Assertion–Reason', q:'<b>A:</b> A ⊆ B ⊆ C ⇒ A ∪ B = B. <b>R:</b> A ⊆ B ⇒ A ∪ B = A.', opts:AR4, a:2, why:'R is false: A ∪ B = B.'},
 {type:'Assertion–Reason', q:'<b>A:</b> A = {1, 2}, B = {3, 4} ⇒ 16 relations from A to B. <b>R:</b> Number of relations = 2ⁿ, n = n(A × B).', opts:AR4, a:0, why:'2⁴ = 16.'},
 {type:'Assertion–Reason', q:'<b>A:</b> n(A × B) = n(B × A) for finite non-empty A, B. <b>R:</b> A × B = B × A for any A, B.', opts:AR4, a:2, why:'pq = qp, but the sets of pairs differ.'},
 {type:'Assertion–Reason', q:'<b>A:</b> R = {(1, 2), (2, 3)} on {1, 2, 3} has range {1, 2, 3}. <b>R:</b> Range = set of second elements.', opts:AR4, a:3, why:'Range is {2, 3}.'},
];

/* ---------- trainers ---------- */
const TR4 = {
  elsub:{opts:['∈', '⊂', 'neither'], items:[
   ['{3, 4} _ {1, 2, {3, 4}, 5}', 0, '{3, 4} is listed as one element.'], ['{1} _ {1, 2, {3, 4}, 5}', 1, '1 ∈ A ⇒ {1} ⊂ A.'], ['{3} _ {1, 2, {3, 4}, 5}', 2, '3 is not an element, and {3} is not listed.'], ['{{3, 4}} _ {1, 2, {3, 4}, 5}', 1, 'Its only element {3, 4} is in A.'],
   ['∅ _ {1, 2}', 1, 'The empty set is a subset of every set.'], ['2 _ {1, 2}', 0, 'A number belongs to a set.'], ['{1, 5} _ {1, 2, {3, 4}, 5}', 1, 'Both 1 and 5 are elements.'], ['{1, 3} _ {1, 2, {3, 4}, 5}', 2, '3 ∉ A.'], ['{4} _ {1, 2, 3, {4}, 5}', 0, '{4} is listed as an element.']]},
  type:{opts:['Empty', 'Singleton', 'Finite (2 or more)', 'Infinite'], items:[
   ['Even primes', 1, '{2}.'], ['{x ∈ N : −1 < x < 1}', 0, '0 ∉ N.'], ['{x ∈ Z : −1 < x < 1}', 1, '{0}.'], ['Months beginning with J', 2, 'January, June, July.'], ['Lines parallel to a given line', 3, 'Infinitely many.'], ['{x ∈ R : 0 < x < 1}', 3, 'An interval of reals.'],
   ['Real solutions of x² + 2 = 0', 0, 'x² = −2 has no real root.'], ['Vowels in "EYE"', 1, '{E}.'], ['Primes less than 50', 2, '15 elements.'], ['{x : cos²x + sin²x = 1}', 3, 'True for every real x.']]},
};
let T4D = 'elsub', T4I = 0, T4S = {right:0, done:0, streak:0}, T4O = [];

/* ---------- Venn drawing ---------- */
const VX = {2:{W:360, H:240, C:[[140, 120, 80, 'A'], [220, 120, 80, 'B']]}, 3:{W:360, H:280, C:[[140, 115, 78, 'A'], [220, 115, 78, 'B'], [180, 180, 78, 'C']]}};
const EXPR2 = [['A ∪ B', (a, b) => a || b], ['A ∩ B', (a, b) => a && b], ['A − B', (a, b) => a && !b], ['B − A', (a, b) => b && !a], ['A′', a => !a], ['B′', (a, b) => !b], ['(A ∪ B)′', (a, b) => !(a || b)], ['A′ ∩ B′', (a, b) => !a && !b], ['(A ∩ B)′', (a, b) => !(a && b)], ['A′ ∪ B′', (a, b) => !a || !b], ['(A − B) ∪ (B − A)', (a, b) => a !== b], ['A ∩ B′', (a, b) => a && !b]];
const EXPR3 = [['A ∩ B ∩ C', (a, b, c) => a && b && c], ['A ∪ B ∪ C', (a, b, c) => a || b || c], ['A ∩ (B ∪ C)', (a, b, c) => a && (b || c)], ['(A ∩ B) ∪ (A ∩ C)', (a, b, c) => (a && b) || (a && c)], ['A ∪ (B ∩ C)', (a, b, c) => a || (b && c)], ['(A ∪ B) ∩ (A ∪ C)', (a, b, c) => (a || b) && (a || c)], ['A − (B ∪ C)', (a, b, c) => a && !b && !c], ['(A ∩ B) − C', (a, b, c) => a && b && !c], ['exactly one of A, B, C', (a, b, c) => a + b + c === 1], ['exactly two of A, B, C', (a, b, c) => a + b + c === 2], ['(A ∪ B ∪ C)′', (a, b, c) => !(a || b || c)], ['(A ∪ B) − C', (a, b, c) => (a || b) && !c]];
function vennSVG(k, shade, opts = {}){
  const V = VX[k], keys = k === 2 ? ['00', '10', '01', '11'] : ['000', '100', '010', '001', '110', '101', '011', '111'], id = opts.id || 'v';
  let defs = V.C.map((c, i) => `<clipPath id="${id}c${i}"><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/></clipPath><mask id="${id}m${i}"><rect width="${V.W}" height="${V.H}" fill="#fff"/><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#000"/></mask>`).join('');
  let g = '';
  keys.forEach(key => { if (!shade(key)) return; let inner = `<rect x="4" y="4" width="${V.W - 8}" height="${V.H - 8}" style="fill:${opts.color || 'var(--accent)'};fill-opacity:.38"/>`;
    key.split('').forEach((bit, i) => { inner = bit === '1' ? `<g clip-path="url(#${id}c${i})">${inner}</g>` : `<g mask="url(#${id}m${i})">${inner}</g>`; }); g += inner; });
  g += `<rect x="4" y="4" width="${V.W - 8}" height="${V.H - 8}" rx="8" fill="none" style="stroke:var(--ink)"/><text x="14" y="22" style="font-weight:700;fill:var(--ink)">U</text>`;
  V.C.forEach(c => g += `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="none" style="stroke:var(--ink);stroke-width:1.6"/><text x="${c[0] + (c[3] === 'A' ? -c[2] + 6 : c[3] === 'B' ? c[2] - 16 : -5)}" y="${c[3] === 'C' ? c[1] + c[2] - 8 : c[1] - c[2] + 18}" style="font-weight:700;fill:var(--ink);font-size:14px">${c[3]}</text>`);
  if (opts.labels) Object.entries(opts.labels).forEach(([key, t]) => { const p = regionPt(k, key); g += `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" style="font-size:${opts.small ? 11 : 14}px;font-weight:600;fill:var(--ink)">${t}</text>`; });
  return `<svg class="chart venn" data-k="${k}" viewBox="0 0 ${V.W} ${V.H}" width="${V.W}" height="${V.H}" style="max-width:${V.W}px;cursor:${opts.click ? 'pointer' : 'default'}" role="img" aria-label="Venn diagram"><defs>${defs}</defs>${g}</svg>`;
}
function regionPt(k, key){ const P2 = {'00':[40, 215], '10':[105, 120], '01':[255, 120], '11':[180, 120]}, P3 = {'000':[40, 260], '100':[105, 90], '010':[255, 90], '001':[180, 225], '110':[180, 78], '101':[140, 165], '011':[220, 165], '111':[180, 140]}; return (k === 2 ? P2 : P3)[key]; }
function regionAt(k, x, y){ return VX[k].C.map(c => (x - c[0]) ** 2 + (y - c[1]) ** 2 <= c[2] ** 2 ? '1' : '0').join(''); }
const evalKey = (f, key) => f(...key.split('').map(b => b === '1'));

/* ================= renderers ================= */
const RS = LAB.render, AS = LAB.after;
RS.start = () => `
 <section class="panel"><div class="eyebrow">Chapters 4–5 · Unit II Algebra · 18 marks (with Sequences, Logic)</div>
  <h2>Sets and relations: the language under all of maths</h2>
  <p class="big-idea"><b>The big idea:</b> a <b>set</b> is a well-defined collection of distinct objects. Union = "or", intersection = "and", complement = "not", and a Venn diagram turns every question into regions you can see and count. A <b>relation</b> is just a chosen subset of the Cartesian product A × B: pairs (first, second) that obey a rule.</p>
  <div class="map">
   <button class="mapcard" data-go="venn"><span class="q">Venn shader</span><span class="t">See any expression shaded; then shade it yourself. De Morgan, distributive laws, 3 sets.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="calc"><span class="q">Set calculator</span><span class="t">Type U, A, B (and C): every operation, with elements placed on the Venn diagram.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="count"><span class="q">Counting with regions</span><span class="t">Survey problems: fill the regions from the centre out; catch impossible data.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="sub"><span class="q">Subsets &amp; intervals</span><span class="t">List the power set; draw intervals; union and intersection on the number line.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="rel"><span class="q">Relations lab</span><span class="t">A × B as a grid and arrow diagram; pick a rule; domain, range, co-domain, 2^pq.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX4.length} book questions + random practice. Answers like {1, 2} are accepted in any order.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise for full marks</h3>
  <ol class="steps"><li><b>Try first</b>, then <b>Check</b>. Sets can be typed in any order: <code>{3, 1, 2}</code>; empty set: <code>∅</code> or <code>{}</code>; pairs: <code>{(1, 2), (3, 4)}</code>; intervals: <code>[0, 6)</code>.</li><li>Counting: always draw the Venn diagram and fill from the centre outwards (region method). It earns method marks even if you forget a formula.</li><li>Relations: write (1) A × B or the rule, (2) roster form, (3) domain, range and co-domain on separate lines.</li></ol></section>`;

let VK = 2, VI = 0;
RS.venn = () => `
 <section class="panel"><h2>Venn shader</h2>
  <p class="big-idea"><b>Big idea:</b> with 2 sets there are 4 regions; with 3 sets, 8. Every set expression is just a choice of regions. Two expressions are equal exactly when they shade the same regions: that is how De Morgan's and the distributive laws are "seen".</p>
  <div class="actions"><button class="btn small ${VK === 2 ? 'sel' : ''}" data-vk="2">2 sets</button><button class="btn small ${VK === 3 ? 'sel' : ''}" data-vk="3">3 sets</button></div>
  <div class="actions" id="vExprs"></div>
  <div class="grid2"><div id="vShow"></div><div id="vCmp"></div></div></section>
 <section class="panel"><h2>Your turn: shade it</h2>
  <p class="lede">Click regions to shade or unshade them, then press Check.</p>
  <div class="actions"><button class="btn small" id="sNew">New expression</button><span class="badge big" id="sExpr"></span><button class="btn primary small" id="sChk">Check</button><span class="fb" id="sFb"></span></div>
  <div id="sBox"></div></section>
 <section class="panel"><h3>Laws (Table 4.2)</h3>
  ${table(['Law', 'Union form', 'Intersection form'], [['Commutative', 'A ∪ B = B ∪ A', 'A ∩ B = B ∩ A'], ['Associative', '(A ∪ B) ∪ C = A ∪ (B ∪ C)', '(A ∩ B) ∩ C = A ∩ (B ∩ C)'], ['Distributive', 'A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)', 'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)'], ['Identity', 'A ∪ ∅ = A', 'A ∩ U = A'], ['Idempotent', 'A ∪ A = A', 'A ∩ A = A'], ['Complement', 'A ∪ A′ = U', 'A ∩ A′ = ∅'], ['De Morgan', '(A ∪ B)′ = A′ ∩ B′', '(A ∩ B)′ = A′ ∪ B′']], {txt:true})}
  <p class="note">The book's table misprints the second distributive law as A ∩ (B ∩ C) = …; the correct law is A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C).</p></section>`;
let SH = {k:2, e:0, sel:new Set()};
AS.venn = () => {
  const draw = () => { const L = VK === 2 ? EXPR2 : EXPR3; if (VI >= L.length) VI = 0;
    $('#vExprs').innerHTML = L.map(([n], i) => `<button class="btn small ${i === VI ? 'sel' : ''}" data-vi="${i}">${n}</button>`).join('');
    $('#vShow').innerHTML = vennSVG(VK, key => evalKey(L[VI][1], key), {id:'vs'}) + `<p class="note"><b>${L[VI][0]}</b> shaded.</p>`;
    const twins = L.filter((e, i) => i !== VI && (VK === 2 ? ['00', '10', '01', '11'] : ['000', '100', '010', '001', '110', '101', '011', '111']).every(key => evalKey(e[1], key) === evalKey(L[VI][1], key))).map(e => e[0]);
    $('#vCmp').innerHTML = `<div class="calc"><div class="lbl">Same shading as</div><p>${twins.length ? twins.map(t => `<b>${t}</b>`).join(', ') + ` ⇒ <b>${L[VI][0]} = ${twins[0]}</b>` : 'no other expression in this list'}</p><p class="note">${VK === 2 ? 'Try (A ∪ B)′ and A′ ∩ B′, or (A ∩ B)′ and A′ ∪ B′: De Morgan\'s laws.' : 'Try A ∩ (B ∪ C) and (A ∩ B) ∪ (A ∩ C): the distributive law.'}</p></div>`;
    $$('[data-vi]').forEach(b => b.onclick = () => { VI = +b.dataset.vi; draw(); }); };
  $$('[data-vk]').forEach(b => b.onclick = () => { VK = +b.dataset.vk; VI = 0; $$('[data-vk]').forEach(x => x.classList.toggle('sel', x === b)); draw(); });
  draw();
  const sDraw = () => { const L = SH.k === 2 ? EXPR2 : EXPR3; $('#sExpr').textContent = L[SH.e][0];
    $('#sBox').innerHTML = vennSVG(SH.k, key => SH.sel.has(key), {id:'sh', click:true, color:'var(--a1)'});
    $('#sBox svg').onclick = e => { const r = e.currentTarget.getBoundingClientRect(), V = VX[SH.k], x = (e.clientX - r.left) * V.W / r.width, y = (e.clientY - r.top) * V.H / r.height; const key = regionAt(SH.k, x, y); SH.sel.has(key) ? SH.sel.delete(key) : SH.sel.add(key); $('#sFb').textContent = ''; sDraw(); }; };
  $('#sNew').onclick = () => { SH.k = pick([2, 3]); SH.e = rnd(0, (SH.k === 2 ? EXPR2 : EXPR3).length - 1); SH.sel = new Set(); $('#sFb').textContent = ''; sDraw(); };
  $('#sChk').onclick = () => { const L = SH.k === 2 ? EXPR2 : EXPR3, keys = SH.k === 2 ? ['00', '10', '01', '11'] : ['000', '100', '010', '001', '110', '101', '011', '111'], ok = keys.every(key => evalKey(L[SH.e][1], key) === SH.sel.has(key));
    $('#sFb').className = 'fb ' + (ok ? 'ok' : 'no'); $('#sFb').textContent = ok ? '✓ Correct shading!' : 'Not yet: compare with the answer below.'; if (!ok) $('#sBox').insertAdjacentHTML('beforeend', vennSVG(SH.k, key => evalKey(L[SH.e][1], key), {id:'sa', color:'var(--pos)'})); };
  $('#sNew').click();
};

RS.calc = () => `
 <section class="panel"><h2>Set calculator</h2>
  <p class="big-idea"><b>Big idea:</b> place each element of U in exactly one region of the Venn diagram; then every operation is read off by choosing regions.</p>
  <div class="ctrl"><label>U <input class="inp" id="cU" value="1,2,3,4,5,6,7,8,9,10" style="width:min(320px,90vw)"></label></div>
  <div class="ctrl"><label>A <input class="inp" id="cA" value="1,2,3,4,5" style="width:200px"></label><label>B <input class="inp" id="cB" value="2,4,6,8" style="width:200px"></label><label>C (optional) <input class="inp" id="cC" value="" style="width:160px"></label></div>
  <div class="actions">${[['De Morgan (book)', '1,2,3,4,5,6,7,8,9,10|1,2,3,4,5|2,4,6,8|'], ['U = 1…8 (book)', '1,2,3,4,5,6,7,8|1,2,3,4|3,4,6|5,6,7,8'], ['MATHEMATICS / TRIGONOMETRY', 'M,A,T,H,E,I,C,S,R,G,O,N,Y|M,A,T,H,E,I,C,S|T,R,I,G,O,N,M,E,Y|'], ['Self-check U = 1…6', '1,2,3,4,5,6|1,2,3|3,4|']].map(([n, v]) => `<button class="btn small" data-cp="${v}">${n}</button>`).join('')}</div>
  <div class="grid2"><div id="cV"></div><div id="cT"></div></div></section>`;
AS.calc = () => {
  const P = s => [...new Set(s.split(/[,\s]+/).filter(Boolean).map(x => isFinite(+x) ? +x : x))];
  const run = () => { const U = P($('#cU').value), A = P($('#cA').value).filter(x => U.includes(x)), B = P($('#cB').value).filter(x => U.includes(x)), Cs = P($('#cC').value).filter(x => U.includes(x)), three = Cs.length > 0;
    const k = three ? 3 : 2, reg = {}; U.forEach(x => { const key = [A, B].concat(three ? [Cs] : []).map(S => S.includes(x) ? '1' : '0').join(''); (reg[key] = reg[key] || []).push(x); });
    const labels = {}; Object.entries(reg).forEach(([key, v]) => labels[key] = v.length > 4 ? v.slice(0, 3).join(',') + ',…' : v.join(','));
    $('#cV').innerHTML = vennSVG(k, () => false, {id:'cv', labels, small:true}) + `<p class="note">Each element sits in exactly one region.</p>`;
    const Ac = diff(U, A), Bc = diff(U, B);
    const rows = [['A ∪ B', setS(uni(A, B))], ['A ∩ B', setS(inter(A, B))], ['A − B', setS(diff(A, B))], ['B − A', setS(diff(B, A))], ['A′', setS(Ac)], ['B′', setS(Bc)], ['(A ∪ B)′ = A′ ∩ B′', `${setS(diff(U, uni(A, B)))} = ${setS(inter(Ac, Bc))}`], ['(A ∩ B)′ = A′ ∪ B′', `${setS(diff(U, inter(A, B)))} = ${setS(uni(Ac, Bc))}`], ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B)', `${uni(A, B).length} = ${A.length} + ${B.length} − ${inter(A, B).length}`], ['Disjoint?', inter(A, B).length ? 'No' : 'Yes (A ∩ B = ∅)']];
    if (three) rows.push(['A ∩ (B ∪ C)', setS(inter(A, uni(B, Cs)))], ['(A ∩ B) ∪ (A ∩ C)', setS(uni(inter(A, B), inter(A, Cs)))], ['A − (B ∪ C)', setS(diff(A, uni(B, Cs)))], ['A ∩ B ∩ C', setS(inter(inter(A, B), Cs))]);
    $('#cT').innerHTML = table(['Operation', 'Result'], rows.map(r => [r[0], `<span style="font-family:var(--f-mono)">${r[1]}</span>`]), {txt:true}); };
  ['#cU', '#cA', '#cB', '#cC'].forEach(s => $(s).oninput = run);
  $$('[data-cp]').forEach(b => b.onclick = () => { const [u, a, bb, c] = b.dataset.cp.split('|'); $('#cU').value = u; $('#cA').value = a; $('#cB').value = bb; $('#cC').value = c; run(); });
  run();
};

RS.count = () => `
 <section class="panel"><h2>Counting with regions</h2>
  <p class="big-idea"><b>Big idea:</b> "both A and B" in the data includes those in all three. So fill the centre first, then the "exactly two" regions, then the "only" regions, then "none". A negative region means the data are impossible.</p>
  <div class="ctrl"><label>n(U) <input type="number" id="nU" value="60" style="width:80px"></label><label>n(A) <input type="number" id="nA" value="25" style="width:70px"></label><label>n(B) <input type="number" id="nB" value="26" style="width:70px"></label><label>n(C) <input type="number" id="nC" value="26" style="width:70px"></label></div>
  <div class="ctrl"><label>n(A∩B) <input type="number" id="nAB" value="11" style="width:70px"></label><label>n(B∩C) <input type="number" id="nBC" value="8" style="width:70px"></label><label>n(A∩C) <input type="number" id="nAC" value="9" style="width:70px"></label><label>n(A∩B∩C) <input type="number" id="nABC" value="3" style="width:70px"></label></div>
  <div class="actions">${[['Newspapers (Ex 22)', '60 25 26 26 11 8 9 3'], ['Sports (50)', '50 30 25 20 10 12 8 5'], ['RBI payments', '1000 650 520 480 350 240 280 150'], ['NEP electives', '600 280 240 200 110 70 90 40'], ['2 sets: tea/coffee', '20 12 15 0 7 0 0 0'], ['Ex 19 (bad data)', '500 400 200 0 50 0 0 0']].map(([n, v]) => `<button class="btn small" data-np="${v}">${n}</button>`).join('')}</div>
  <div class="grid2"><div id="nV"></div><div id="nT"></div></div></section>`;
AS.count = () => {
  const ids = ['nU', 'nA', 'nB', 'nC', 'nAB', 'nBC', 'nAC', 'nABC'];
  const run = () => { const [N, a, b, c, ab, bc, ac, abc] = ids.map(i => +$('#' + i).value || 0), three = c > 0 || bc > 0 || ac > 0;
    if (!three){ const oA = a - ab, oB = b - ab, un = a + b - ab, ne = N - un;
      $('#nV').innerHTML = vennSVG(2, () => false, {id:'nv', labels:{'10':oA, '01':oB, '11':ab, '00':ne}});
      $('#nT').innerHTML = table(['Asked', 'Working', 'Value'], [['Only A', `${a} − ${ab}`, oA], ['Only B', `${b} − ${ab}`, oB], ['At least one', `${a} + ${b} − ${ab}`, un], ['Exactly one', `${oA} + ${oB}`, oA + oB], ['Neither', `${N} − ${un}`, ne], ['Least possible overlap', `n(A) + n(B) − n(U) = ${a + b - N}`, Math.max(0, a + b - N)]], {firstTxt:true}) + ([oA, oB, ne].some(v => v < 0) ? `<p class="trap"><b>Impossible data:</b> a region is negative (n(A ∪ B) = ${un} ${un > N ? '> n(U) = ' + N : ''}). The book's Ex 19 is exactly this.</p>` : ''); return; }
    const r = regions3({a, b, c, ab, bc, ac, abc}), un = a + b + c - ab - bc - ac + abc, none = N - un;
    $('#nV').innerHTML = vennSVG(3, () => false, {id:'nv', labels:{'100':r.A, '010':r.B, '001':r.C, '110':r.AB, '011':r.BC, '101':r.AC, '111':abc, '000':'none ' + none}});
    $('#nT').innerHTML = `<ol class="steps"><li>Centre (all three) = ${abc}</li><li>Exactly two: A∩B only ${ab} − ${abc} = ${r.AB}; B∩C only ${bc} − ${abc} = ${r.BC}; A∩C only ${ac} − ${abc} = ${r.AC}</li><li>Only one: A ${a} − ${r.AB} − ${r.AC} − ${abc} = ${r.A}; B ${r.B}; C ${r.C}</li><li>At least one = ${un}; none = ${N} − ${un} = ${none}</li></ol>` +
      table(['Asked', 'Value'], [['Exactly one', r.A + r.B + r.C], ['Exactly two', r.AB + r.BC + r.AC], ['All three', abc], ['At least one', un], ['None', none], ['A or B but not C', r.A + r.B + r.AB], ['Not A but at least one other', r.B + r.C + r.BC]], {firstTxt:true}) + (Object.values(r).some(v => v < 0) || none < 0 ? '<p class="trap"><b>Impossible data:</b> some region is negative.</p>' : ''); };
  ids.forEach(i => $('#' + i).oninput = run);
  $$('[data-np]').forEach(b => b.onclick = () => { b.dataset.np.split(' ').forEach((v, i) => $('#' + ids[i]).value = v); run(); });
  run();
};

RS.sub = () => `
 <section class="panel"><h2>Power set lister</h2>
  <p class="big-idea"><b>Big idea:</b> each element is either in a subset or not: 2 choices each, so n elements give 2ⁿ subsets (including ∅ and the set itself) and 2ⁿ − 1 proper subsets.</p>
  <div class="ctrl"><label>Set <input class="inp" id="psIn" value="1, 2, 3" style="width:200px"></label></div><div id="psOut"></div></section>
 <section class="panel"><h2>Intervals on the number line</h2>
  <div class="ctrl"><label>First <input class="inp" id="i1" value="[0, 3]" style="width:110px"></label><label>Second <input class="inp" id="i2" value="[2, 6)" style="width:110px"></label></div>
  <div id="iOut"></div>
  ${table(['Interval', 'Set-builder', 'End points'], [['[a, b]', 'a ≤ x ≤ b', 'both included ●●'], ['(a, b)', 'a < x < b', 'both excluded ○○'], ['[a, b)', 'a ≤ x < b', '●○'], ['(a, b]', 'a < x ≤ b', '○●'], ['[a, ∞)', 'x ≥ a', '∞ never included']], {txt:true})}</section>
 <section class="panel"><h2>∈ or ⊂? Which type of set?</h2><div class="actions"><button class="btn small sel" data-t4="elsub">∈ or ⊂</button><button class="btn small" data-t4="type">Empty / singleton / finite / infinite</button></div><div id="t4"></div></section>`;
AS.sub = () => {
  const ps = () => { const S = $('#psIn').value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 6), n = S.length, subs = [];
    for (let m = 0; m < 1 << n; m++) subs.push(S.filter((_, i) => m >> i & 1));
    subs.sort((a, b) => a.length - b.length);
    $('#psOut').innerHTML = `<div class="stats-row"><div class="stat acc"><span>n(A)</span><b>${n}</b></div><div class="stat"><span>Subsets 2ⁿ</span><b>${2 ** n}</b></div><div class="stat"><span>Proper 2ⁿ − 1</span><b>${2 ** n - 1}</b></div></div><p style="font-family:var(--f-mono);line-height:2">${subs.map(s => `<span class="badge ghost">${s.length ? '{' + s.join(', ') + '}' : '∅'}</span>`).join(' ')}</p>${n >= 6 ? '<p class="note">Only the first 6 elements are used.</p>' : ''}`; };
  $('#psIn').oninput = ps; ps();
  const iv = () => { const a = parseInt_($('#i1').value), b = parseInt_($('#i2').value);
    if (!a || !b){ $('#iOut').innerHTML = '<p class="trap">Type intervals like [0, 3] or (2, 6) or [1, ∞).</p>'; return; }
    const fin = v => isFinite(v) ? v : null, vals = [a.lo, a.hi, b.lo, b.hi].filter(isFinite), lo = Math.min(...vals) - 2, hi = Math.max(...vals) + 2, W = Math.max(300, Math.min(700, $('#main').clientWidth - 44)), X = v => 20 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (W - 40);
    const bar = (I, y, col) => `<line x1="${X(I.lo)}" x2="${X(I.hi)}" y1="${y}" y2="${y}" style="stroke:${col};stroke-width:6;stroke-linecap:butt"/>${isFinite(I.lo) ? `<circle cx="${X(I.lo)}" cy="${y}" r="6" style="fill:${I.lc ? col : 'var(--paper)'};stroke:${col};stroke-width:2"/>` : ''}${isFinite(I.hi) ? `<circle cx="${X(I.hi)}" cy="${y}" r="6" style="fill:${I.hc ? col : 'var(--paper)'};stroke:${col};stroke-width:2"/>` : ''}`;
    const ilo = Math.max(a.lo, b.lo), ihi = Math.min(a.hi, b.hi), ilc = a.lo === b.lo ? a.lc && b.lc : a.lo > b.lo ? a.lc : b.lc, ihc = a.hi === b.hi ? a.hc && b.hc : a.hi < b.hi ? a.hc : b.hc;
    const empty = ilo > ihi || (ilo === ihi && !(ilc && ihc)), I = {lo:ilo, hi:ihi, lc:ilc, hc:ihc};
    const overlap = !(a.hi < b.lo || b.hi < a.lo || (a.hi === b.lo && !(a.hc || b.lc)) || (b.hi === a.lo && !(b.hc || a.lc)));
    const ulo = Math.min(a.lo, b.lo), uhi = Math.max(a.hi, b.hi), ulc = a.lo === b.lo ? a.lc || b.lc : a.lo < b.lo ? a.lc : b.lc, uhc = a.hi === b.hi ? a.hc || b.hc : a.hi > b.hi ? a.hc : b.hc;
    const show = J => `${J.lc ? '[' : '('}${isFinite(J.lo) ? fr(J.lo) : '−∞'}, ${isFinite(J.hi) ? fr(J.hi) : '∞'}${J.hc ? ']' : ')'}`;
    let g = ''; for (let t = Math.ceil(lo); t <= hi; t++) g += `<line x1="${X(t)}" x2="${X(t)}" y1="128" y2="134" class="axis"/><text x="${X(t)}" y="148" text-anchor="middle">${t}</text>`;
    g += `<line class="axis" x1="20" x2="${W - 20}" y1="131" y2="131"/>` + bar(a, 30, 'var(--a2)') + bar(b, 60, 'var(--a1)') + (empty ? '' : bar(I, 100, 'var(--accent)'));
    $('#iOut').innerHTML = `<svg class="chart" viewBox="0 0 ${W} 156" width="${W}" height="156" style="max-width:${W}px" role="img" aria-label="intervals">${g}</svg><div class="stats-row"><div class="stat a2"><span>First, length</span><b>${show(a)} · ${isFinite(a.hi - a.lo) ? fr(a.hi - a.lo) : '∞'}</b></div><div class="stat a1"><span>Second, length</span><b>${show(b)} · ${isFinite(b.hi - b.lo) ? fr(b.hi - b.lo) : '∞'}</b></div><div class="stat acc"><span>Intersection</span><b>${empty ? '∅' : show(I)}</b></div><div class="stat"><span>Union</span><b>${overlap ? show({lo:ulo, hi:uhi, lc:ulc, hc:uhc}) : show(a) + ' ∪ ' + show(b)}</b></div></div>`; };
  $('#i1').oninput = iv; $('#i2').oninput = iv; iv();
  $$('[data-t4]').forEach(b => b.onclick = () => { T4D = b.dataset.t4; $$('[data-t4]').forEach(x => x.classList.toggle('sel', x === b)); t4Start(); }); t4Start();
};
function t4Start(){ T4O = shuffle(TR4[T4D].items.map((_, k) => k)); T4I = 0; T4S = {right:0, done:0, streak:0}; t4Render(); }
function t4Render(){
  const box = $('#t4'); if (!box) return; const D = TR4[T4D];
  if (T4I >= T4O.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${T4S.right}/${T4S.done}.</b></div><div class="actions"><button class="btn primary" id="t4Again">Play again</button></div>`; $('#t4Again').onclick = t4Start; return; }
  const [q] = D.items[T4O[T4I]];
  box.innerHTML = `<div class="actions"><span class="badge">${T4I + 1} / ${D.items.length}</span><span class="badge ok">Correct: ${T4S.right}</span><span class="badge big">Streak: ${T4S.streak}</span></div><p style="font-size:19px;font-family:var(--f-mono)">${q}</p><div class="actions">${D.opts.map((o, k) => `<button class="btn t4o" data-k="${k}">${o}</button>`).join('')}</div><div id="t4Why"></div>`;
  $$('.t4o', box).forEach(b => b.onclick = () => { if ($('#t4Why').innerHTML) return; const [, a, why] = D.items[T4O[T4I]], k = +b.dataset.k; T4S.done++;
    if (k === a){ T4S.right++; T4S.streak++; b.classList.add('sel'); } else { T4S.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.t4o[data-k="${a}"]`, box).classList.add('sel'); }
    $('#t4Why').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${D.opts[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="t4Next">Next</button></div>`;
    $('#t4Next').onclick = () => { T4I++; t4Render(); }; });
}

const RULES = [['x > y', (x, y) => x > y], ['x < y', (x, y) => x < y], ['x divides y', (x, y) => y % x === 0], ['y = x + 3', (x, y) => y === x + 3], ['y = 2x', (x, y) => y === 2 * x], ['x − y is odd', (x, y) => Math.abs(x - y) % 2 === 1], ['x − y is even', (x, y) => (x - y) % 2 === 0], ['x + y ∈ N (universal)', () => true], ['x/y < 0 (empty)', (x, y) => x / y < 0], ['x² = y', (x, y) => x * x === y]];
RS.rel = () => `
 <section class="panel"><h2>Relations lab</h2>
  <p class="big-idea"><b>Big idea:</b> A × B is every possible pair (a grid of n(A) × n(B) points). A relation is the set of pairs you keep by a rule. Domain = firsts used, range = seconds used, co-domain = all of B. Since every subset of A × B is a relation, there are 2^(pq) of them.</p>
  <div class="ctrl"><label>A <input class="inp" id="rA" value="1,2,3,4,5,6" style="width:180px"></label><label>B <input class="inp" id="rB" value="1,2,3,4,5,6" style="width:180px"></label><label>Rule <select id="rR">${RULES.map((r, i) => `<option value="${i}">${r[0]}</option>`).join('')}</select></label></div>
  <div class="grid2"><div id="rG"></div><div id="rArr"></div></div><div id="rInfo"></div></section>
 <section class="panel"><h3>Ordered pairs &amp; Cartesian product</h3><ul class="clean"><li>(a, b) = (c, d) ⇔ a = c and b = d; (a, b) ≠ (b, a) unless a = b.</li><li>n(A × B) = n(A) · n(B); A × B ≠ B × A in general, but n(A × B) = n(B × A).</li><li>To recover A and B from A × B: A = all first entries, B = all second entries.</li><li>(A × B) ∩ (B × A) = (A ∩ B) × (A ∩ B).</li></ul></section>`;
AS.rel = () => {
  const P = s => [...new Set(s.split(/[,\s]+/).filter(Boolean).map(Number).filter(isFinite))].slice(0, 9);
  const run = () => { const A = P($('#rA').value), B = P($('#rB').value), [lab, f] = RULES[+$('#rR').value]; const R = []; A.forEach(x => B.forEach(y => { if (f(x, y)) R.push([x, y]); }));
    const cs = 34, W = 40 + cs * A.length, H = 30 + cs * B.length; let g = '';
    A.forEach((x, i) => g += `<text x="${40 + cs * i + cs / 2}" y="${H - 6}" text-anchor="middle">${x}</text>`); B.forEach((y, j) => g += `<text x="30" y="${H - 30 - cs * j - cs / 2 + 4}" text-anchor="end">${y}</text>`);
    A.forEach((x, i) => B.forEach((y, j) => { const on = f(x, y); g += `<circle cx="${40 + cs * i + cs / 2}" cy="${H - 30 - cs * j - cs / 2}" r="${on ? 8 : 4}" style="fill:${on ? 'var(--accent)' : 'var(--line)'}"><title>(${x}, ${y})${on ? ' ∈ R' : ''}</title></circle>`; }));
    $('#rG').innerHTML = `<div class="lbl">A × B grid (A across, B up); big dots = R</div><svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="A × B grid">${g}</svg>`;
    const AH = 30 + 30 * Math.max(A.length, B.length), yA = i => 30 + i * 30, yB = j => 30 + j * 30; let a = '';
    R.forEach(([x, y]) => a += `<line x1="70" y1="${yA(A.indexOf(x))}" x2="210" y2="${yB(B.indexOf(y))}" style="stroke:var(--a1);stroke-width:1.4" marker-end="url(#arw)"/>`);
    A.forEach((x, i) => a += `<circle cx="60" cy="${yA(i)}" r="12" style="fill:var(--accent-soft);stroke:var(--accent)"/><text x="60" y="${yA(i) + 4}" text-anchor="middle" style="fill:var(--ink)">${x}</text>`); B.forEach((y, j) => a += `<circle cx="222" cy="${yB(j)}" r="12" style="fill:var(--accent-soft);stroke:var(--accent)"/><text x="222" y="${yB(j) + 4}" text-anchor="middle" style="fill:var(--ink)">${y}</text>`);
    $('#rArr').innerHTML = `<div class="lbl">Arrow diagram</div><svg class="chart" viewBox="0 0 280 ${AH}" width="280" height="${AH}" style="max-width:280px" role="img" aria-label="arrow diagram"><defs><marker id="arw" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--a1)"/></marker></defs><text x="60" y="14" text-anchor="middle" style="font-weight:700;fill:var(--ink)">A</text><text x="222" y="14" text-anchor="middle" style="font-weight:700;fill:var(--ink)">B</text>${a}</svg>`;
    const dom = sortV([...new Set(R.map(p => p[0]))]), ran = sortV([...new Set(R.map(p => p[1]))]), p = A.length, q = B.length;
    $('#rInfo').innerHTML = table(['', ''], [['R (roster)', `<span style="font-family:var(--f-mono)">${setS(R.map(pairS))}</span>`], ['Number of pairs in R', R.length], ['Domain', setS(dom)], ['Range', setS(ran)], ['Co-domain', setS(B)], ['Type', R.length === 0 ? 'empty relation' : R.length === p * q ? 'universal relation (R = A × B)' : '—'], ['n(A × B)', `${p} × ${q} = ${p * q}`], ['Number of possible relations A → B', `2^${p * q}${p * q <= 20 ? ' = ' + fmt(2 ** (p * q), 0) : ''}`]], {txt:true}); };
  ['#rA', '#rB', '#rR'].forEach(s => $(s).oninput = $(s).onchange = run); run();
};

let EXF4 = 'all';
RS.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX4.length} questions from the CBSE book. Sets in any order (<code>{3, 1, 2}</code>), <code>∅</code> for the empty set, pairs as <code>{(1, 2), (3, 4)}</code>, intervals as <code>[0, 6)</code>.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS4)].map(([k, v]) => `<button class="btn small ${EXF4 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS4).filter(([k]) => GEN4[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX4.filter(e => EXF4 === 'all' || e.topic === EXF4).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS4[e.topic]}, e)))).join('')}</div>`;
AS.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF4 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx4(b.dataset.gen), {fresh:true})));
};
RS.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AS.quiz = () => quizStart();
RS.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  <div class="formula"><span class="f">A ⊂ B ⇔ (a ∈ A ⇒ a ∈ B)</span><span class="f">A = B ⇔ A ⊆ B and B ⊆ A</span><span class="f">n(P(A)) = 2ⁿ; proper subsets 2ⁿ − 1</span><span class="f">P(∅) = {∅}</span><span class="f">A − B = A ∩ B′</span><span class="f">(A ∪ B)′ = A′ ∩ B′</span><span class="f">(A ∩ B)′ = A′ ∪ B′</span><span class="f">n(A ∪ B) = n(A) + n(B) − n(A ∩ B)</span><span class="f">n(A − B) = n(A) − n(A ∩ B)</span><span class="f">n(A′ ∩ B′) = n(U) − n(A ∪ B)</span><span class="f">n(A∪B∪C) = ΣA − Σpairs + n(A∩B∩C)</span><span class="f">least overlap = n(A) + n(B) − n(U)</span><span class="f">length of (a, b) = b − a</span></div>
  <div class="formula"><span class="f">(a, b) = (c, d) ⇔ a = c, b = d</span><span class="f">n(A × B) = pq</span><span class="f">relations A → B = 2^(pq)</span><span class="f">Domain = firsts · Range = seconds ⊆ Co-domain = B</span><span class="f">empty relation ∅ · universal relation A × A</span></div></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>{0} and {∅} are singletons, not empty. The empty set is finite.</li><li>∈ is element → set; ⊂ is set → set. In {1, 2, {3, 4}}, {3, 4} ∈ A but 3 ∉ A.</li><li>∞ is never included: [a, ∞), never [a, ∞].</li>
  <li>"Only A" ≠ n(A); in 3-set problems fill the centre first.</li><li>Number of relations is 2^(pq), not pq. Range ≠ co-domain.</li>
  <li>Book slips: distributive law misprint; n(P(∅)) = 1 (key says 0); A − B for evens minus primes is infinite (key says null); {3} ∈ A is the false one; 100 students "neither" = 21 (key says 79); RBI case "none" should be 70; R = {(x, y) : x² = y²} on {−2, …, 2} has 9 pairs, (x, x) as well as (x, −x) (the key lists only (x, −x)).</li></ul></section>`;

LAB.examples = EX4;

/* =====================================================================================
   UPGRADE 2026-12-06 · every concept animated (▶ Play / scrub), a dropdown of worked examples on
   every concept tab (Book · Commerce · Exam · New) and "Commerce in action" cards.
   Item = {t, tag, q, d (data), steps, a (answer text), biz}. ONE builder per tab turns d into the
   steps, the answer and the animation, so no number is typed twice. tests/test4.py recomputes
   every answer (fixed and generated) in Python from d.
   ===================================================================================== */
const m4 = x => typeof x === 'number' && x < 0 ? M + (-x) : String(x);
const set4 = arr => arr.length ? `{${arr.map(m4).join(', ')}}` : '∅';
const prs4 = P => P.length ? `{${P.map(r => `(${m4(r[0])}, ${m4(r[1])})`).join(', ')}}` : '∅';
const sg4 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const fin4 = (txt, done) => `<p class="note" style="margin-top:8px">${done ? `Answer: <b data-final>${txt}</b>` : 'Answer: <b>…</b> (press ▶ Play or drag the slider)'}</p>`;
const it4 = (t, tag, q, d, mk, biz) => Object.assign({t, tag, q, d, biz}, mk(d));
const biz4 = cards => `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${cards.map(c => bizCard(c[0], c[1])).join('')}</div></section>`;
const watch4 = (id, title, idea, label, items, gen, load) => `<section class="panel"><h2>${title}</h2><p class="big-idea">${idea}</p>${player(id, label)}
  <div class="scene" style="margin-top:10px"><div id="${id}G"></div><div id="${id}R"></div></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>${xbox(id, {items, gen, load, label:'Examples', preGen:3})}</section>`;
const fire4 = (sel, v) => { const el = $(sel); if (!el) return; el.value = v; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); };
const tbl4 = (head, rows, hot) => `<div class="atw"><table class="atab"><tr>${head.map(h => `<th style="text-align:left">${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr class="${i === hot ? 'hot' : ''}">${r.map(c => `<td style="text-align:left;white-space:normal;font-family:var(--f-body)">${c}</td>`).join('')}</tr>`).join('')}</table></div>`;

/* ---------- set-expression parser: ∪ ∩ − ′ and brackets over A, B, C, U, ∅ (left to right) ---------- */
function sxParse(src){
  const s = src.replace(/\s+/g, '').replace(/'/g, '′').replace(/-/g, '−'); let i = 0;
  const atom = () => { const st = i; let n;
    if (s[i] === '('){ i++; n = expr(); if (s[i] !== ')') throw new Error('bracket in ' + src); i++; }
    else if ('ABCU∅'.includes(s[i] || '#')){ n = {op:'atom', v:s[i], src:s[i]}; i++; }
    else throw new Error('bad set expression ' + src);
    while (s[i] === '′'){ i++; n = {op:'c', a:n, src:s.slice(st, i)}; }
    return n; };
  const expr = () => { const st = i; let n = atom(); while (i < s.length && '∪∩−'.includes(s[i])){ const o = s[i++]; n = {op:o, a:n, b:atom(), src:s.slice(st, i)}; } return n; };
  const n = expr(); if (i !== s.length) throw new Error('trailing ' + src); return n;
}
function sxEval(n, E){
  if (n.op === 'atom') return n.v === '∅' ? new Set() : new Set(E[n.v]);
  const a = sxEval(n.a, E); if (n.op === 'c') return new Set([...E.U].filter(x => !a.has(x)));
  const b = sxEval(n.b, E);
  if (n.op === '∪') return new Set([...a, ...b]);
  if (n.op === '∩') return new Set([...a].filter(x => b.has(x)));
  return new Set([...a].filter(x => !b.has(x)));
}
function sxSubs(n){ const out = [], walk = m => { if (m.op === 'atom') return; walk(m.a); if (m.b) walk(m.b); if (!out.some(o => o.src === m.src)) out.push(m); }; walk(n); return out.length ? out : [n]; }
const sxP = s => s.replace(/([∪∩−])/g, ' $1 ');
const K2 = ['10', '11', '01', '00'], K3 = ['100', '010', '001', '110', '101', '011', '111', '000'], keys4 = k => k === 2 ? K2 : K3;
const RN4 = {'10':'only A', '01':'only B', '11':'A ∩ B', '00':'outside both', '100':'only A', '010':'only B', '001':'only C', '110':'A ∩ B only', '101':'A ∩ C only', '011':'B ∩ C only', '111':'A ∩ B ∩ C', '000':'outside all'};
function regEnv(k){ const K = keys4(k), S = j => new Set(K.filter(x => x[j] === '1')); return {U:new Set(K), A:S(0), B:S(1), C:k === 3 ? S(2) : new Set()}; }
const regL = (k, S) => { const r = keys4(k).filter(x => S.has(x)); return r.length ? r.map(x => RN4[x]).join(', ') : 'no region (∅)'; };
const OPW4 = {'∪':'Union (in either)', '∩':'Intersection (in both)', '−':'Difference (in the first, not in the second)', c:'Complement (everything outside it)', atom:'The set itself'};

/* ---------- Venn drawing for the animations (own geometry: room for elements and counts) ---------- */
const G4 = {2:{W:400, H:270, C:[[150, 135, 95, 'A'], [250, 135, 95, 'B']], P:{'10':[100, 135], '11':[200, 135], '01':[300, 135], '00':[22, 252]}},
  3:{W:420, H:330, C:[[165, 125, 88, 'A'], [255, 125, 88, 'B'], [210, 203, 88, 'C']], P:{'100':[120, 100], '010':[300, 100], '001':[210, 262], '110':[210, 82], '101':[160, 185], '011':[260, 185], '111':[210, 150], '000':[22, 316]}}};
function ePos4(k, key, i, list){
  const p = G4[k].P[key], L = Math.max(...list.map(x => m4(x).length)), dx = Math.max(24, L * 7.4 + 8);
  if (/^0+$/.test(key)) return [p[0] + dx / 2 + i * dx, p[1]];
  const n = list.length, cols = Math.min(n, L > 3 ? 2 : 3), rows = Math.ceil(n / cols), r = Math.floor(i / cols), c = i % cols, inRow = r === rows - 1 ? n - r * cols : cols;
  return [p[0] + (c - (inRow - 1) / 2) * dx, p[1] + (r - (rows - 1) / 2) * 17 + 4];
}
function v4SVG(k, o = {}){
  const G = G4[k], id = o.id || 'v4';
  const defs = G.C.map((c, i) => `<clipPath id="${id}c${i}"><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/></clipPath><mask id="${id}m${i}"><rect width="${G.W}" height="${G.H}" fill="#fff"/><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#000"/></mask>`).join('');
  const fill = (key, col, op) => { let inner = `<rect x="4" y="4" width="${G.W - 8}" height="${G.H - 8}" style="fill:${col};fill-opacity:${op}"/>`; key.split('').forEach((bit, i) => { inner = bit === '1' ? `<g clip-path="url(#${id}c${i})">${inner}</g>` : `<g mask="url(#${id}m${i})">${inner}</g>`; }); return inner; };
  let g = '';
  keys4(k).forEach(key => { if (o.shade && o.shade.has(key)) g += fill(key, 'var(--accent)', .45); else if (o.light && o.light.has(key)) g += fill(key, 'var(--a2)', .3); else if (o.hl && o.hl.has(key)) g += fill(key, 'var(--a3)', .32); });
  g += `<rect x="4" y="4" width="${G.W - 8}" height="${G.H - 8}" rx="8" fill="none" style="stroke:var(--ink)"/><text x="14" y="24" style="font-weight:700;fill:var(--ink)">U</text>`;
  G.C.forEach((c, i) => { const lx = i === 0 ? c[0] - c[2] * .74 : i === 1 ? c[0] + c[2] * .74 : c[0] + c[2] * .8, ly = i < 2 ? c[1] - c[2] * .74 : c[1] + c[2] * .74;
    g += `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="none" style="stroke:var(--ink);stroke-width:1.6"/><text x="${lx}" y="${ly}" text-anchor="middle" style="font-weight:700;fill:var(--ink);font-size:15px">${c[3]}</text>`; });
  if (o.labels) Object.entries(o.labels).forEach(([key, txt]) => { const p = G.P[key], out = /^0+$/.test(key); g += `<text x="${p[0]}" y="${p[1] + 5}" text-anchor="${out ? 'start' : 'middle'}" style="font-size:15px;font-weight:700;fill:${String(txt).startsWith(M) || / −/.test(txt) ? 'var(--neg)' : 'var(--ink)'}">${txt}</text>`; });
  if (o.elems) Object.entries(o.elems).forEach(([key, list]) => list.forEach((x, i) => { if (o.vis && !o.vis.has(x)) return; const p = ePos4(k, key, i, list), hot = o.hot && o.hot.has(x);
    g += `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" style="font-size:12.5px;font-family:var(--f-mono);fill:${hot ? 'var(--accent)' : 'var(--ink)'};font-weight:${hot ? 700 : 400}">${m4(x)}</text>`; }));
  return `<svg class="chart" viewBox="0 0 ${G.W} ${G.H}" width="${G.W}" height="${G.H}" style="max-width:min(100%,${G.W + 40}px);height:auto" role="img" aria-label="${o.aria || 'Venn diagram'}"><defs>${defs}</defs>${g}</svg>`;
}

/* =============== 1 · Venn shader: build an expression region by region =============== */
function vnMk(d){
  const k = d.k, E = regEnv(k), n1 = sxParse(d.e), v1 = sxEval(n1, E);
  const st = [`Name the ${k === 2 ? 4 : 8} regions: ${keys4(k).map(x => RN4[x]).join(' · ')}.`];
  const add = n => sxSubs(n).forEach(m => st.push(`${OPW4[m.op]}: <b>${sxP(m.src)}</b> → ${regL(k, sxEval(m, E))}`));
  add(n1); let a;
  if (d.e2){ const n2 = sxParse(d.e2), v2 = sxEval(n2, E); add(n2); const dif = keys4(k).filter(x => v1.has(x) !== v2.has(x)); a = dif.length ? 'Not equal' : 'Equal';
    st.push(dif.length ? `They differ in: ${dif.map(x => RN4[x]).join(', ')}. So ${sxP(d.e)} ≠ ${sxP(d.e2)} in general.` : `Same regions, so ${sxP(d.e)} = ${sxP(d.e2)} for every choice of sets.`); }
  else a = regL(k, v1);
  if (d.note) st.push(d.note);
  st.push(`Answer: <b>${a}</b>`); return {steps:st, a};
}
function vnStages(d){ const roots = [d.e].concat(d.e2 ? [d.e2] : []).map(sxParse), S = []; roots.forEach((r, i) => sxSubs(r).forEach(m => S.push([i, m, m.src === r.src]))); return {roots, S}; }
function vnScene(it, t){
  const d = it.d, k = d.k, E = regEnv(k), {roots, S} = vnStages(d), done = Math.min(S.length, Math.floor(t * S.length + 1e-9));
  const pics = roots.map((r, i) => { const mine = S.slice(0, done).filter(s => s[0] === i), last = mine[mine.length - 1], val = last ? sxEval(last[1], E) : null, fin = last && last[2];
    return `<div>${v4SVG(k, {id:'vn' + i, shade:fin ? val : null, light:fin ? null : val, aria:'Venn diagram of ' + r.src})}<p class="note" style="text-align:center;margin:2px 0 0">${last ? (fin ? `<b>${sxP(r.src)}</b>` : `step: ${sxP(last[1].src)}`) : `${sxP(r.src)}: press ▶`}</p></div>`; });
  $('#l4vnG').innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px">${pics.join('')}</div>`;
  $('#l4vnR').innerHTML = tbl4(['building up', 'regions'], S.map((s, j) => [sxP(s[1].src), j < done ? regL(k, sxEval(s[1], E)) : '…']), done - 1) + `<p class="note">Light colour = a part on the way; dark = the finished expression.</p>` + fin4(it.a, done === S.length);
}
const vnLoad = it => playLoop('l4vn', 1 + 0.9 * vnStages(it.d).S.length, t => vnScene(it, t), 1);
const VN_ITEMS = () => [
  it4('De Morgan: (A ∪ B)′ = A′ ∩ B′', 'Book', 'Show with Venn diagrams that (A ∪ B)′ = A′ ∩ B′ (De Morgan\'s first law).', {k:2, e:'(A∪B)′', e2:'A′∩B′'}, vnMk),
  it4('De Morgan: (A ∩ B)′ = A′ ∪ B′', 'Book', 'Show with Venn diagrams that (A ∩ B)′ = A′ ∪ B′ (De Morgan\'s second law).', {k:2, e:'(A∩B)′', e2:'A′∪B′'}, vnMk),
  it4('Distributive: A ∩ (B ∪ C)', 'Book', 'Verify A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C) with Venn diagrams.', {k:3, e:'A∩(B∪C)', e2:'(A∩B)∪(A∩C)', note:'Table 4.2 of the book misprints the left side as A ∩ (B ∩ C); the law is A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C).'}, vnMk),
  it4('Distributive: A ∪ (B ∩ C)', 'Book', 'Verify A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C) with Venn diagrams.', {k:3, e:'A∪(B∩C)', e2:'(A∪B)∩(A∪C)'}, vnMk),
  it4('The misprinted law in Table 4.2', 'Book', 'The book\'s Table 4.2 prints A ∩ (B ∩ C) = (A ∩ B) ∪ (A ∩ C). Test it with Venn diagrams.', {k:3, e:'A∩(B∩C)', e2:'(A∩B)∪(A∩C)', note:'So the printed version is false: the correct distributive law has B ∪ C on the left.'}, vnMk),
  it4('A − B = A ∩ B′', 'Book', 'Show that A − B = A ∩ B′.', {k:2, e:'A−B', e2:'A∩B′'}, vnMk),
  it4('Shade (A − B) ∪ (B − A)', 'Book', 'Shade (A − B) ∪ (B − A) on a Venn diagram of two sets.', {k:2, e:'(A−B)∪(B−A)'}, vnMk),
  it4('Shade A − (B ∪ C)', 'Book', 'Shade A − (B ∪ C) on a Venn diagram of three sets.', {k:3, e:'A−(B∪C)'}, vnMk),
  it4('Associative law: (A ∪ B) ∪ C', 'Book', 'Verify (A ∪ B) ∪ C = A ∪ (B ∪ C).', {k:3, e:'(A∪B)∪C', e2:'A∪(B∪C)'}, vnMk),
  it4('Complement law: A ∪ A′', 'Book', 'Shade A ∪ A′. What do you get?', {k:2, e:'A∪A′', note:'Every region is shaded: A ∪ A′ = U (and A ∩ A′ = ∅).'}, vnMk),
  it4('Café coupon: (A ∪ B) − C', 'Commerce', 'A café records who bought tea (A), coffee (B) and a snack (C). A snack coupon goes to everyone who bought a drink but no snack: (A ∪ B) − C. Which regions get the coupon?', {k:3, e:'(A∪B)−C'}, vnMk, 'This is a cross-selling list: people who already buy drinks but not food are the easiest snack sales. Point-of-sale software builds such lists with OR, AND and NOT filters.'),
  it4('Two loyalty plans, not on the app', 'Commerce', 'A = members of loyalty plan 1, B = plan 2, C = customers using the shop\'s app. Marketing wants people in both plans who do not use the app: (A ∩ B) − C. Which region?', {k:3, e:'(A∩B)−C'}, vnMk, 'Loyal customers who are not on the app are the best targets for an "install and get ₹50" offer.'),
  it4('Exactly one of two schemes', 'Commerce', 'A = customers who took scheme 1, B = scheme 2. The accountant needs those in exactly one scheme. Show (A ∪ B) − (A ∩ B) = (A − B) ∪ (B − A).', {k:2, e:'(A∪B)−(A∩B)', e2:'(A−B)∪(B−A)'}, vnMk, 'Customers in exactly one scheme are counted once in each scheme\'s report; those in both need a combined statement.'),
  it4('No-claim bonus: A′ ∩ B′', 'Commerce', 'An insurer gives a no-claim bonus to policy holders with no accident claim (A) and no theft claim (B): A′ ∩ B′. Which region?', {k:2, e:'A′∩B′', e2:'(A∪B)′'}, vnMk, '"Not A and not B" is the same as "not (A or B)": De Morgan\'s law is how insurance and bank rules are written in software.'),
  it4('Registered online sellers who do not export', 'Commerce', 'A = GST-registered sellers, B = sellers on a marketplace, C = exporters. Shade A ∩ B ∩ C′.', {k:3, e:'A∩B∩C′'}, vnMk, 'Registered marketplace sellers who do not export file only domestic GST returns: one region, one set of rules.'),
  it4('Absorption: A ∩ (A ∪ B) = A', 'Exam', 'Assertion: A ∩ (A ∪ B) = A for all sets A and B. Check with a Venn diagram.', {k:2, e:'A∩(A∪B)', e2:'A'}, vnMk),
  it4('Is A − (B − C) = (A − B) − C?', 'Exam', 'Is A − (B − C) = (A − B) − C for all sets? Use Venn diagrams.', {k:3, e:'A−(B−C)', e2:'(A−B)−C'}, vnMk),
  it4('(A ∪ B) ∩ (A ∪ B′) = A', 'Exam', 'Show (A ∪ B) ∩ (A ∪ B′) = A.', {k:2, e:'(A∪B)∩(A∪B′)', e2:'A'}, vnMk),
  it4('Exactly two of A, B, C', 'Exam', 'Shade ((A ∩ B) ∪ (A ∩ C) ∪ (B ∩ C)) − (A ∩ B ∩ C). In words, what is it?', {k:3, e:'((A∩B)∪(A∩C)∪(B∩C))−(A∩B∩C)', note:'In words: the people in exactly two of the three sets.'}, vnMk),
];
function vnGen(){
  for (let tries = 0; tries < 200; tries++){
    const k = pick([2, 3]), L = k === 2 ? ['A', 'B'] : ['A', 'B', 'C'], ops = ['∪', '∩', '−'];
    const atom = () => pick(L) + (Math.random() < .3 ? '′' : '');
    const grp = () => { const x = pick(L), y = pick(L.filter(z => z !== x)); return `(${x}${pick(ops)}${y})${Math.random() < .25 ? '′' : ''}`; };
    const X = Math.random() < .5 ? grp() : atom(), Y = Math.random() < .6 ? grp() : atom(), e = X + pick(ops) + Y;
    if ((k === 3) !== e.includes('C') || X.replace(/′/g, '') === Y.replace(/′/g, '')) continue;
    const v = sxEval(sxParse(e), regEnv(k)); if (v.size === 0 || v.size === keys4(k).length) continue;
    if (Math.random() < .35){ const pool = k === 2 ? ['A∩B′', 'A′∪B', '(A∪B)′', 'A′∩B′', 'A−B', '(A∩B)′', 'B−A', 'A∪B′'] : ['A∩(B∪C)', '(A∩B)∪C', 'A−(B∩C)', '(A−B)∪(A−C)', '(A∪B)∩C′', 'A∪(B−C)'];
      const e2 = pick(pool); if (e2 === e) continue;
      return it4(`Is ${sxP(e)} = ${sxP(e2)}?`, 'New', `Is <b>${sxP(e)}</b> equal to <b>${sxP(e2)}</b> for all sets? Use Venn diagrams of ${k} sets.`, {k, e, e2}, vnMk); }
    return it4(`Shade ${sxP(e)}`, 'New', `Shade <b>${sxP(e)}</b> on a Venn diagram of ${k} sets. Which regions are shaded?`, {k, e}, vnMk);
  }
  return it4('Shade A ∩ B′', 'New', 'Shade <b>A ∩ B′</b> on a Venn diagram of 2 sets.', {k:2, e:'A∩B′'}, vnMk);
}

/* =============== 2 · Set calculator: drop the elements into regions, then build the answer =============== */
const k4 = d => d.C && d.C.length ? 3 : 2;
const env4 = d => ({U:new Set(d.U), A:new Set(d.A), B:new Set(d.B), C:new Set(d.C || [])});
const keyOf4 = (d, x) => [d.A, d.B].concat(k4(d) === 3 ? [d.C] : []).map(S => S.includes(x) ? '1' : '0').join('');
function regs4(d){ const R = {}; d.U.forEach(x => { const key = keyOf4(d, x); (R[key] = R[key] || []).push(x); }); return R; }
function scMk(d){
  const k = k4(d), E = env4(d), R = regs4(d), n = sxParse(d.e);
  const st = [`Place every element of U in exactly one region: ${keys4(k).filter(x => R[x]).map(x => `${RN4[x]} ${set4(R[x])}`).join('; ')}.`];
  sxSubs(n).forEach(m => st.push(`${OPW4[m.op]}: <b>${sxP(m.src)}</b> = ${set4(sortV([...sxEval(m, E)]))}`));
  if (d.note) st.push(d.note);
  const a = set4(sortV([...sxEval(n, E)])); st.push(`Answer: <b>${a}</b>`); return {steps:st, a};
}
function scScene(it, t){
  const d = it.d, k = k4(d), E = env4(d), R = regs4(d), subs = sxSubs(sxParse(d.e)), S = subs.length;
  const shown = Math.ceil(sg4(t, 0, .45) * d.U.length), done = Math.min(S, Math.floor(sg4(t, .45, 1) * S + 1e-9));
  const last = done ? subs[done - 1] : null, fin = done === S, val = last ? sxEval(last, E) : new Set(), rg = last ? sxEval(last, regEnv(k)) : null;
  $('#l4scG').innerHTML = v4SVG(k, {id:'sc', shade:fin ? rg : null, light:fin ? null : rg, elems:R, vis:new Set(d.U.slice(0, shown)), hot:val, aria:'elements placed in a Venn diagram'});
  $('#l4scR').innerHTML = `<p class="note">${shown < d.U.length ? `Placing the elements of U: ${shown} of ${d.U.length}…` : 'Every element sits in exactly one region.'}</p>` +
    tbl4(['building up', 'elements'], subs.map((m, j) => [sxP(m.src), j < done ? set4(sortV([...sxEval(m, E)])) : '…']), done - 1) + fin4(it.a, fin && shown === d.U.length);
}
const scLoad = it => { const d = it.d; ['#cU', '#cA', '#cB', '#cC'].forEach((s, i) => { const el = $(s); if (el) el.value = [d.U, d.A, d.B, d.C || []][i].join(','); }); fire4('#cU', $('#cU') ? $('#cU').value : ''); playLoop('l4sc', 2.5 + 0.8 * sxSubs(sxParse(d.e)).length, t => scScene(it, t), 1); };
const LTR = w => [...new Set(w.split(''))];
const P20 = [2, 3, 5, 7, 11, 13, 17, 19], U8 = rng(1, 8), U10 = rng(1, 10);
const SC_ITEMS = () => [
  it4('MATHEMATICS ∩ TRIGONOMETRY', 'Book', 'A = letters of MATHEMATICS, B = letters of TRIGONOMETRY, U = all letters used. Find A ∩ B.', {U:LTR('MATHEICSRGONY'), A:LTR('MATHEMATICS'), B:LTR('TRIGONOMETRY'), e:'A∩B'}, scMk),
  it4('A − (B ∪ C), U = {1, …, 8}', 'Book', 'U = {1, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find A − (B ∪ C).', {U:U8, A:[1, 2, 3, 4], B:[3, 4, 6], C:[5, 6, 7, 8], e:'A−(B∪C)'}, scMk),
  it4('B′ ∪ A′, U = {1, …, 8}', 'Book', 'Same sets: find B′ ∪ A′.', {U:U8, A:[1, 2, 3, 4], B:[3, 4, 6], C:[5, 6, 7, 8], e:'B′∪A′', note:'By De Morgan this equals (A ∩ B)′ = U − {3, 4}.'}, scMk),
  it4('A − (B ∪ C)′, U = {1, …, 8}', 'Book', 'Same sets: find A − (B ∪ C)′.', {U:U8, A:[1, 2, 3, 4], B:[3, 4, 6], C:[5, 6, 7, 8], e:'A−(B∪C)′'}, scMk),
  it4('(A ∪ B)′, U = {1, …, 10}', 'Book', 'U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8}. Find (A ∪ B)′.', {U:U10, A:[1, 2, 3, 4, 5], B:[2, 4, 6, 8], e:'(A∪B)′'}, scMk),
  it4('A′ ∩ B′ (De Morgan check)', 'Book', 'Same sets: find A′ ∩ B′ and compare it with (A ∪ B)′.', {U:U10, A:[1, 2, 3, 4, 5], B:[2, 4, 6, 8], e:'A′∩B′', note:'Same answer as (A ∪ B)′: De Morgan\'s law in numbers.'}, scMk),
  it4('A − B for two quadratics', 'Book', 'A = {x : x² − 5x + 6 = 0} = {2, 3}, B = {x : x² − 3x + 2 = 0} = {1, 2}, U = {1, 2, 3}. Find A − B.', {U:[1, 2, 3], A:[2, 3], B:[1, 2], e:'A−B', note:'B − A = {1}, so A − B ≠ B − A.'}, scMk),
  it4('Primes < 20 ∩ evens < 15', 'Book', 'U = {1, …, 19}, A = primes less than 20, B = even numbers less than 15. Find A ∩ B.', {U:rng(1, 19), A:P20, B:[2, 4, 6, 8, 10, 12, 14], e:'A∩B'}, scMk),
  it4('(A ∪ B)′ for primes and evens', 'Book', 'Same sets: find (A ∪ B)′.', {U:rng(1, 19), A:P20, B:[2, 4, 6, 8, 10, 12, 14], e:'(A∪B)′'}, scMk),
  it4('A ∩ B′, U = {1, …, 6}', 'Book', 'U = {1, …, 6}, A = {1, 2, 3}, B = {3, 4}. Find A ∩ B′.', {U:rng(1, 6), A:[1, 2, 3], B:[3, 4], e:'A∩B′'}, scMk),
  it4('Primes − odd numbers (< 10)', 'Book', 'U = {1, …, 9}. Find {primes less than 10} − {odd numbers less than 10}.', {U:rng(1, 9), A:[2, 3, 5, 7], B:[1, 3, 5, 7, 9], e:'A−B'}, scMk),
  it4('Combined catalogue of two shops', 'Commerce', 'Shop 1 sells A = {Rice, Dal, Oil, Salt}; shop 2 sells B = {Oil, Salt, Soap, Tea}; U also has Milk. The owner merges both catalogues: find A ∪ B.', {U:['Rice', 'Dal', 'Oil', 'Salt', 'Soap', 'Tea', 'Milk'], A:['Rice', 'Dal', 'Oil', 'Salt'], B:['Oil', 'Salt', 'Soap', 'Tea'], e:'A∪B'}, scMk, 'A union lists each product once, so the merged price list has no duplicate rows (6 items, not 8).'),
  it4('Subscribers who did not buy', 'Commerce', 'Customer IDs U = {101, …, 110}. A = newsletter subscribers {101, 102, 104, 106, 109}; B = bought this month {102, 103, 104, 108, 109, 110}. Find A − B.', {U:rng(101, 110), A:[101, 102, 104, 106, 109], B:[102, 103, 104, 108, 109, 110], e:'A−B'}, scMk, 'These subscribers read the mails but did not buy: they get a reminder with a discount code.'),
  it4('Safe suppliers: registered, local, top-rated', 'Commerce', 'Suppliers U = {S1, …, S8}. A = GST-registered {S1, S2, S3, S5, S7}, B = local {S2, S4, S5, S6}, C = rated 5★ {S1, S5, S6, S8}. Find (A ∩ B) ∩ C.', {U:['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'], A:['S1', 'S2', 'S3', 'S5', 'S7'], B:['S2', 'S4', 'S5', 'S6'], C:['S1', 'S5', 'S6', 'S8'], e:'(A∩B)∩C'}, scMk, 'Buying from a registered supplier lets the firm claim input tax credit; local cuts transport; 5★ cuts returns. Only the intersection meets all three tests.'),
  it4('New customers this year', 'Commerce', 'U = {Anu, Bala, Chen, Dev, Esha, Farid}. A = last year\'s buyers {Anu, Bala, Chen}, B = this year\'s buyers {Bala, Dev, Esha}. Find B − A.', {U:['Anu', 'Bala', 'Chen', 'Dev', 'Esha', 'Farid'], A:['Anu', 'Bala', 'Chen'], B:['Bala', 'Dev', 'Esha'], e:'B−A'}, scMk, 'B − A = new customers; A − B = customers lost; A ∩ B = repeat customers. The repeat share is a key retention figure.'),
  it4('Symmetric difference', 'Exam', 'U = {1, …, 10}, A = {2, 4, 6, 8, 10}, B = {1, 2, 3, 4, 5}. Find (A − B) ∪ (B − A).', {U:U10, A:[2, 4, 6, 8, 10], B:[1, 2, 3, 4, 5], e:'(A−B)∪(B−A)'}, scMk),
  it4('A ∩ (B ∪ C) in numbers', 'Exam', 'U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {4, 5, 6, 7}, C = {1, 5, 7, 9}. Find A ∩ (B ∪ C).', {U:U10, A:[1, 2, 3, 4, 5], B:[4, 5, 6, 7], C:[1, 5, 7, 9], e:'A∩(B∪C)'}, scMk),
  it4('(A ∩ B) ∪ (A ∩ C) in numbers', 'Exam', 'Same sets: find (A ∩ B) ∪ (A ∩ C). Compare with A ∩ (B ∪ C).', {U:U10, A:[1, 2, 3, 4, 5], B:[4, 5, 6, 7], C:[1, 5, 7, 9], e:'(A∩B)∪(A∩C)', note:'Same as A ∩ (B ∪ C): the distributive law.'}, scMk),
];
function scGen(){
  const three = Math.random() < .4, U = rng(1, 10), sub = (lo, hi) => rs4(rnd(lo, hi), 1, 10);
  const A = sub(3, 6), B = sub(3, 6), C = three ? sub(3, 5) : [];
  const e = pick(three ? ['A∩(B∪C)', 'A−(B∪C)', '(A∪B)∩C′', '(A∩B)∪C', 'A∩B∩C', '(A∪B∪C)′', '(A∪B)−C'] : ['A∪B', 'A∩B', 'A−B', 'B−A', 'A′', '(A∪B)′', 'A′∪B′', 'A∩B′', '(A−B)∪(B−A)']);
  return it4(`Find ${sxP(e)}`, 'New', `U = {1, …, 10}, A = ${set4(A)}, B = ${set4(B)}${three ? `, C = ${set4(C)}` : ''}. Find <b>${sxP(e)}</b>.`, three ? {U, A, B, C, e} : {U, A, B, e}, scMk);
}

/* =============== 3 · Counting with regions: fill from the centre outwards =============== */
function ctFull(d){
  switch (d.kind){
    case 'three': return {k:3, N:d.N ?? null, a:d.a, b:d.b, c:d.c, ab:d.ab, bc:d.bc, ac:d.ac, abc:d.abc};
    case 'two': return {k:2, N:d.N ?? null, a:d.a, b:d.b, ab:d.ab};
    case 'findBoth': return {k:2, N:d.N, a:d.a, b:d.b, ab:d.a + d.b - (d.N - d.ne)};
    case 'onlyGiven': return {k:2, N:d.N, a:d.oA + d.ab, b:d.N - d.oA, ab:d.ab};
    case 'findN': return {k:2, N:d.a + d.b - d.ab + d.ne, a:d.a, b:d.b, ab:d.ab};
    case 'least': return {k:2, N:d.N, a:d.a, b:d.b, ab:d.a + d.b - d.N};
    case 'pct': return {k:2, N:100, a:d.pa, b:d.pb, ab:d.pa + d.pb - (100 - d.pn), pct:true};
    case 'fromUnion': return {k:2, N:null, a:d.a, b:d.b, ab:d.a + d.b - d.un};
  }
}
function ctRegs(f){
  if (f.k === 2){ const r = {'11':f.ab, '10':f.a - f.ab, '01':f.b - f.ab}; r['00'] = f.N == null ? null : f.N - (f.a + f.b - f.ab); return r; }
  const AB = f.ab - f.abc, BC = f.bc - f.abc, AC = f.ac - f.abc, r = {'111':f.abc, '110':AB, '011':BC, '101':AC, '100':f.a - AB - AC - f.abc, '010':f.b - AB - BC - f.abc, '001':f.c - AC - BC - f.abc};
  r['000'] = f.N == null ? null : f.N - Object.values(r).reduce((s, v) => s + v, 0); return r;
}
const CTASK = {2:{both:['11'], onlyA:['10'], onlyB:['01'], union:['10', '11', '01'], neither:['00'], exactly:['10', '01'], N:K2, total:['11']},
  3:{union:K3.slice(0, 7), none:['000'], onlyA:['100'], onlyB:['010'], onlyC:['001'], exactly1:['100', '010', '001'], exactly2:['110', '101', '011'], all:['111'], aOrBnotC:['100', '010', '110'], notA:['010', '001', '011']}};
const CTW = {both:'both', onlyA:'only A', onlyB:'only B', union:'at least one', neither:'neither', exactly:'exactly one', N:'n(U)', total:'the total', none:'none', onlyC:'only C', exactly1:'exactly one', exactly2:'exactly two', all:'all three', aOrBnotC:'A or B but not C', notA:'not A but at least one other'};
const n4 = (v, f) => fmt(v, 0) + (f && f.pct ? '%' : '');
function ctVal(d){ const f = ctFull(d), r = ctRegs(f); if (d.ask === 'N') return f.N; if (d.ask === 'total') return d.both * 100 / f.ab; return CTASK[f.k][d.ask].reduce((s, x) => s + r[x], 0); }
function ctMk(d){
  const f = ctFull(d), r = ctRegs(f), v = ctVal(d), st = [], N = f.N, un = f.k === 2 ? f.a + f.b - f.ab : null, q = x => n4(x, f);
  if (d.kind === 'findBoth') st.push(`At least one = n(U) − neither = ${q(d.N)} − ${q(d.ne)} = ${q(un)}`, `n(A ∩ B) = n(A) + n(B) − n(A ∪ B) = ${q(f.a)} + ${q(f.b)} − ${q(un)} = ${q(f.ab)}`, `Check the regions: only A = ${q(r['10'])}, only B = ${q(r['01'])}`);
  else if (d.kind === 'onlyGiven') st.push(`Everyone is in at least one set: only A + both + only B = ${q(N)}`, `${q(d.oA)} + ${q(d.ab)} + x = ${q(N)}`, `x = ${q(N)} − ${q(d.oA + d.ab)} = ${q(r['01'])}`);
  else if (d.kind === 'findN') st.push(`n(A ∪ B) = ${q(f.a)} + ${q(f.b)} − ${q(f.ab)} = ${q(un)}`, `n(U) = n(A ∪ B) + n(neither) = ${q(un)} + ${q(d.ne)} = ${q(N)}`);
  else if (d.kind === 'least') st.push(`n(A ∪ B) = n(A) + n(B) − n(A ∩ B), and n(A ∪ B) can be at most n(U) = ${q(N)}`, `${q(f.a + f.b)} − n(A ∩ B) ≤ ${q(N)} ⇒ n(A ∩ B) ≥ ${q(f.a + f.b)} − ${q(N)} = ${q(f.ab)}`, `The least value happens when nobody is outside both sets`);
  else if (d.kind === 'pct') st.push(`Work per 100: at least one = 100 − ${d.pn} = ${100 - d.pn}%`, `Both = ${d.pa} + ${d.pb} − ${100 - d.pn} = ${f.ab}%`, `${f.ab}% of the total = ${fmt(d.both, 0)} ⇒ total = ${fmt(d.both, 0)} × 100 ÷ ${f.ab} = ${fmt(v, 0)}`);
  else if (d.kind === 'fromUnion') st.push(`n(A ∩ B) = n(A) + n(B) − n(A ∪ B) = ${q(f.a)} + ${q(f.b)} − ${q(d.un)} = ${q(f.ab)}`, `n(A − B) = n(A) − n(A ∩ B) = ${q(f.a)} − ${q(f.ab)} = ${q(r['10'])}`);
  else if (f.k === 2){ st.push(`Fill the middle first: both = ${q(f.ab)}`, `Only A = ${q(f.a)} − ${q(f.ab)} = ${q(r['10'])}; only B = ${q(f.b)} − ${q(f.ab)} = ${q(r['01'])}`, `n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = ${q(f.a)} + ${q(f.b)} − ${q(f.ab)} = ${q(un)}`);
    if (N != null) st.push(`Neither = n(U) − n(A ∪ B) = ${q(N)} − ${q(un)} = ${q(r['00'])}`);
    if (d.ask === 'exactly') st.push(`Exactly one = only A + only B = ${q(r['10'])} + ${q(r['01'])}`); }
  else { const U = Object.entries(r).filter(([x]) => x !== '000').reduce((s, [, y]) => s + y, 0);
    st.push(`Region method: fill from the centre. All three = ${q(f.abc)}`, `Exactly two: A∩B only = ${q(f.ab)} − ${q(f.abc)} = ${q(r['110'])}; B∩C only = ${q(f.bc)} − ${q(f.abc)} = ${q(r['011'])}; A∩C only = ${q(f.ac)} − ${q(f.abc)} = ${q(r['101'])}`,
      `Only one: A only = ${q(f.a)} − ${q(r['110'])} − ${q(r['101'])} − ${q(f.abc)} = ${q(r['100'])}; B only = ${q(r['010'])}; C only = ${q(r['001'])}`,
      `At least one = ${q(f.a)} + ${q(f.b)} + ${q(f.c)} − ${q(f.ab)} − ${q(f.bc)} − ${q(f.ac)} + ${q(f.abc)} = ${q(U)}${N != null ? `; none = ${q(N)} − ${q(U)} = ${q(r['000'])}` : ''}`);
    if (!['union', 'none', 'onlyA', 'onlyB', 'onlyC', 'all'].includes(d.ask)) st.push(`${CTW[d.ask][0].toUpperCase() + CTW[d.ask].slice(1)} = ${CTASK[3][d.ask].map(x => q(r[x])).join(' + ')}`); }
  if (Object.values(r).some(x => x != null && x < 0)) st.push(`A region is negative (${q(Math.min(...Object.values(r).filter(x => x != null)))}), so these data are impossible: n(A ∪ B) cannot exceed n(U).`);
  if (d.note) st.push(d.note);
  const a = fmt(v, 0); st.push(`Answer: <b>${a}</b>`); return {steps:st, a};
}
function ctScene(it, t){
  const d = it.d, f = ctFull(d), r = ctRegs(f), k = f.k, order = k === 2 ? [['11'], ['10', '01'], ['00']] : [['111'], ['110', '011', '101'], ['100', '010', '001'], ['000']];
  const S = order.length + 1, done = Math.min(S, Math.floor(t * S + 1e-9)), labels = {};
  order.forEach((grp, j) => grp.forEach(x => { if (r[x] == null) return; labels[x] = j < done ? (/^0+$/.test(x) ? (k === 2 ? 'neither ' : 'none ') : '') + n4(r[x], f) : '?'; }));
  $('#l4ctG').innerHTML = v4SVG(k, {id:'ct', labels, hl:done === S ? new Set(CTASK[k][d.ask]) : null, aria:'region counts filled from the centre'});
  const lines = k === 2 ? [`both (centre) = ${n4(f.ab, f)}`, `only A = ${n4(r['10'], f)}, only B = ${n4(r['01'], f)}`, r['00'] == null ? 'n(U) not given' : `neither = ${n4(r['00'], f)}`, `asked: ${CTW[d.ask]} (shaded)`]
    : [`all three (centre) = ${n4(f.abc, f)}`, `exactly two: ${n4(r['110'], f)}, ${n4(r['011'], f)}, ${n4(r['101'], f)}`, `only one: ${n4(r['100'], f)}, ${n4(r['010'], f)}, ${n4(r['001'], f)}`, r['000'] == null ? 'n(U) not given' : `none = ${n4(r['000'], f)}`, `asked: ${CTW[d.ask]} (shaded)`];
  $('#l4ctR').innerHTML = `<ol class="steps">${lines.map((x, j) => `<li ${j < done ? '' : 'style="opacity:.25"'}>${x}</li>`).join('')}</ol>` + fin4(it.a, done === S);
}
const ctLoad = it => { const f = ctFull(it.d), N = f.N == null ? (f.k === 2 ? f.a + f.b - f.ab : f.a + f.b + f.c - f.ab - f.bc - f.ac + f.abc) : f.N;
  const vals = [N, f.a, f.b, f.c || 0, f.ab, f.bc || 0, f.ac || 0, f.abc || 0]; ['nU', 'nA', 'nB', 'nC', 'nAB', 'nBC', 'nAC', 'nABC'].forEach((id, i) => { const el = $('#' + id); if (el) el.value = vals[i]; }); fire4('#nU', N);
  playLoop('l4ct', 4, t => ctScene(it, t), 1); };
const NEWS = {N:60, a:25, b:26, c:26, ab:11, bc:8, ac:9, abc:3}, RBI = {N:1000, a:650, b:520, c:480, ab:350, bc:240, ac:280, abc:150};
const CT_ITEMS = () => [
  it4('Ex 15: tea and coffee', 'Book', '20 family members; 12 like tea (A), 15 like coffee (B); everyone likes at least one. How many like both?', {kind:'findBoth', N:20, a:12, b:15, ne:0, ask:'both'}, ctMk),
  it4('Ex 16: Hindi or English', 'Book', '400 people speak Hindi (A) or English (B) or both; 230 speak only Hindi and 70 speak both. How many speak only English?', {kind:'onlyGiven', N:400, oA:230, ab:70, ask:'onlyB'}, ctMk),
  it4('Ex 17: 10 speak neither', 'Book', 'Of 70 people, 45 speak Hindi (A), 33 English (B) and 10 neither. How many speak both?', {kind:'findBoth', N:70, a:45, b:33, ne:10, ask:'both'}, ctMk),
  it4('Ex 18: phone and car owners', 'Book', '25% of families own a phone (A), 15% a car (B), 65% neither; 2000 families own both. How many families are there?', {kind:'pct', pa:25, pb:15, pn:65, both:2000, ask:'total'}, ctMk),
  it4('Ex 19: are the data correct?', 'Book', '500 car owners: 400 own car A, 200 own car B, 50 own both. Find n(A ∪ B) and decide whether the data are correct.', {kind:'two', N:500, a:400, b:200, ab:50, ask:'union'}, ctMk),
  it4('Ex 20: find n(U)', 'Book', 'n(A) = 200, n(B) = 300, n(A ∩ B) = 100. For what n(U) is n(A′ ∩ B′) = 300?', {kind:'findN', a:200, b:300, ab:100, ne:300, ask:'N'}, ctMk),
  it4('Ex 21: least number who like both', 'Book', '1000 consumers: 720 like product A, 450 like product B. What is the least number who like both?', {kind:'least', N:1000, a:720, b:450, ask:'both'}, ctMk),
  it4('Ex 22: exactly one newspaper', 'Book', '60 people: 25 read H (A), 26 read T (B), 26 read I (C); 11 read H & T, 8 read T & I, 9 read H & I, 3 read all three. How many read exactly one?', Object.assign({kind:'three', ask:'exactly1'}, NEWS), ctMk),
  it4('Ex 22: at least one newspaper', 'Book', 'Same newspapers: how many read at least one?', Object.assign({kind:'three', ask:'union'}, NEWS), ctMk),
  it4('Maths and Science: neither', 'Book', '100 students: 72 like Maths (A), 65 Science (B), 58 both. How many like neither?', {kind:'two', N:100, a:72, b:65, ab:58, ask:'neither', note:'The book key prints 79; that is n(A ∪ B), the number who like at least one.'}, ctMk),
  it4('Three sports: exactly two', 'Book', '50 students: Cricket 30 (A), Football 25 (B), Basketball 20 (C); C&F 10, F&B 12, C&B 8, all three 5. How many play exactly two?', {kind:'three', N:50, a:30, b:25, c:20, ab:10, bc:12, ac:8, abc:5, ask:'exactly2'}, ctMk),
  it4('RBI case: only cards', 'Book', '1000 young adults: UPI 650 (A), wallets 520 (B), cards 480 (C); UPI & wallets 350, wallets & cards 240, UPI & cards 280, all three 150. How many use only cards?', Object.assign({kind:'three', ask:'onlyC'}, RBI), ctMk),
  it4('RBI case: exactly two methods', 'Book', 'Same RBI data: how many use exactly two methods?', Object.assign({kind:'three', ask:'exactly2'}, RBI), ctMk),
  it4('RBI case: UPI or wallets but not cards', 'Book', 'Same RBI data: how many use UPI or wallets but not cards?', Object.assign({kind:'three', ask:'aOrBnotC'}, RBI), ctMk),
  it4('RBI case: not UPI, at least one other', 'Book', 'Same RBI data: how many do not use UPI but use at least one other method?', Object.assign({kind:'three', ask:'notA'}, RBI), ctMk),
  it4('RBI case: how many use none?', 'Book', 'Same RBI data: how many of the 1000 use none of the three?', Object.assign({kind:'three', ask:'none', note:'The book says 80 use none, but its own figures give n(A ∪ B ∪ C) = 930, so none = 70.'}, RBI), ctMk),
  it4('NEP electives: only Financial Literacy', 'Book', '600 students: AI 280 (A), Financial Literacy 240 (B), Env. Science 200 (C); AI & FL 110, FL & ES 70, AI & ES 90, all three 40. How many take only Financial Literacy?', {kind:'three', N:600, a:280, b:240, c:200, ab:110, bc:70, ac:90, abc:40, ask:'onlyB'}, ctMk),
  it4('n(A − B) from n(A ∪ B)', 'Book', 'n(A) = 15, n(B) = 20, n(A ∪ B) = 28. Find n(A − B).', {kind:'fromUnion', a:15, b:20, un:28, ask:'onlyA'}, ctMk),
  it4('Passed both tests', 'Book', '70 students: 35 failed Test I (A), 28 failed Test II (B), 21 failed both. How many passed both (failed neither)?', {kind:'two', N:70, a:35, b:28, ab:21, ask:'neither'}, ctMk),
  it4('Shoppers paying by UPI and card', 'Commerce', 'Of 200 shoppers, 120 paid by UPI (A), 90 by card (B) and 40 used both on different days. How many used neither (paid only cash)?', {kind:'two', N:200, a:120, b:90, ab:40, ask:'neither'}, ctMk, 'The cash-only share tells the shop how much cash to keep for change and how many people a card-reader offer could convert.'),
  it4('Total reach of two ad campaigns', 'Commerce', 'A TV ad reached 5,000 people (A), an Instagram ad 3,500 (B); 1,200 saw both. How many people did the campaign reach in all?', {kind:'two', a:5000, b:3500, ab:1200, ask:'union'}, ctMk, 'Adding 5,000 + 3,500 double-counts the 1,200 who saw both. Media planners pay for reach, so they subtract the overlap.'),
  it4('Accounting software survey', 'Commerce', '300 small firms: 180 use Tally (A), 150 use Excel (B) for accounts and 20 use neither. How many use both?', {kind:'findBoth', N:300, a:180, b:150, ne:20, ask:'both'}, ctMk, 'Firms using both tools are the market for a Tally-to-Excel export feature.'),
  it4('Three products: bought exactly one', 'Commerce', '500 customers: product A 220, B 180, C 160; A & B 60, B & C 50, A & C 40, all three 20. How many bought exactly one product?', {kind:'three', N:500, a:220, b:180, c:160, ab:60, bc:50, ac:40, abc:20, ask:'exactly1'}, ctMk, 'Single-product buyers are the target for bundle offers ("add B for ₹99").'),
  it4('Three products: bought none', 'Commerce', 'Same 500 customers: how many bought none of the three products?', {kind:'three', N:500, a:220, b:180, c:160, ab:60, bc:50, ac:40, abc:20, ask:'none'}, ctMk, 'Visitors who bought nothing measure how well the store converts footfall into sales.'),
  it4('Bank: least with both accounts', 'Commerce', 'A bank branch has 800 customers: 600 have a savings account (A), 350 have a fixed deposit (B). At least how many have both?', {kind:'least', N:800, a:600, b:350, ask:'both'}, ctMk, 'A guaranteed minimum overlap is useful when planning a joint offer: at least this many customers qualify.'),
  it4('Readers in percent: find the total', 'Exam', 'In a survey 60% read paper A, 45% read paper B and 15% read neither. If 300 people read both, how many were surveyed?', {kind:'pct', pa:60, pb:45, pn:15, both:300, ask:'total'}, ctMk),
];
function ctGen(){
  const ctx = pick([['students', 'like', 'music', 'dance', 'art'], ['customers', 'use', 'UPI', 'cards', 'wallets'], ['shoppers', 'bought', 'tea', 'coffee', 'juice'], ['firms', 'advertise on', 'TV', 'radio', 'social media'], ['employees', 'opted for', 'health cover', 'a pension plan', 'meal cards']]);
  if (Math.random() < .5){ const oA = rnd(5, 40), oB = rnd(5, 40), ab = rnd(3, 25), ne = rnd(1, 20), a = oA + ab, b = oB + ab, N = a + b - ab + ne;
    const kind = pick(['two', 'two', 'findBoth', 'findN']);
    if (kind === 'findBoth') return it4(`Find both (${ctx[2]} & ${ctx[3]})`, 'New', `Of ${N} ${ctx[0]}, ${a} ${ctx[1]} ${ctx[2]} (A), ${b} ${ctx[1]} ${ctx[3]} (B) and ${ne} ${ctx[1]} neither. How many ${ctx[1]} both?`, {kind, N, a, b, ne, ask:'both'}, ctMk);
    if (kind === 'findN') return it4('Find n(U)', 'New', `n(A) = ${a}, n(B) = ${b}, n(A ∩ B) = ${ab} and ${ne} are in neither set. Find n(U).`, {kind, a, b, ab, ne, ask:'N'}, ctMk);
    const ask = pick(['onlyA', 'onlyB', 'union', 'neither', 'exactly']);
    return it4(`${CTW[ask]} (${ctx[2]} / ${ctx[3]})`, 'New', `Of ${N} ${ctx[0]}, ${a} ${ctx[1]} ${ctx[2]} (A), ${b} ${ctx[1]} ${ctx[3]} (B) and ${ab} ${ctx[1]} both. How many ${ctx[1]} ${({onlyA:'only ' + ctx[2], onlyB:'only ' + ctx[3], union:'at least one', neither:'neither', exactly:'exactly one of the two'})[ask]}?`, {kind:'two', N, a, b, ab, ask}, ctMk); }
  const abc = rnd(2, 8), AB = rnd(2, 10), BC = rnd(2, 10), AC = rnd(2, 10), A = rnd(5, 20), B = rnd(5, 20), C = rnd(5, 20), ne = rnd(0, 12);
  const a = A + AB + AC + abc, b = B + AB + BC + abc, c = C + AC + BC + abc, N = A + B + C + AB + BC + AC + abc + ne, ask = pick(['union', 'none', 'exactly1', 'exactly2', 'onlyA', 'onlyB', 'onlyC', 'aOrBnotC', 'notA']);
  return it4(`${CTW[ask]} (three sets)`, 'New', `${N} ${ctx[0]}: ${a} ${ctx[1]} ${ctx[2]} (A), ${b} ${ctx[3]} (B), ${c} ${ctx[4]} (C); ${AB + abc} A & B, ${BC + abc} B & C, ${AC + abc} A & C, ${abc} all three. How many ${ctx[1]} ${({union:'at least one', none:'none', exactly1:'exactly one', exactly2:'exactly two', onlyA:'only ' + ctx[2], onlyB:'only ' + ctx[3], onlyC:'only ' + ctx[4], aOrBnotC:`${ctx[2]} or ${ctx[3]} but not ${ctx[4]}`, notA:`not ${ctx[2]} but at least one other`})[ask]}?`,
    {kind:'three', N, a, b, c, ab:AB + abc, bc:BC + abc, ac:AC + abc, abc, ask}, ctMk);
}

/* =============== 4 · Power set: every new element doubles the list =============== */
const PSL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'];
function psSet(d){ if (d.kind === 'ppe') return ['∅']; if (d.kind === 'pe') return []; if (d.S) return d.S; const n = d.kind === 'inv' ? Math.round(Math.log2(d.N)) : d.kind === 'invP' ? Math.round(Math.log2(d.P + 1)) : d.kind === 'diff' ? psDiff(d.D).m : d.n; return PSL.slice(0, n); }
function psDiff(D){ let n = 0, q = D; while (q % 2 === 0){ q /= 2; n++; } return {n, m:n + Math.round(Math.log2(q + 1)), q}; }
function psVal(d){ const n = psSet(d).length;
  return {sub:2 ** n, proper:2 ** n - 1, nonempty:2 ** n - 1, withEl:2 ** (n - 1), ppe:2, pe:1, inv:n, invP:n, diff:d.kind === 'diff' ? psDiff(d.D).m : n}[d.kind]; }
function psMk(d){
  const S = psSet(d), n = S.length, v = psVal(d), two = `${n} element${n === 1 ? '' : 's'}: each is either in a subset or out (2 choices each)`, st = [];
  if (d.kind === 'sub') st.push(two, `Number of subsets = 2${sup0(n)} = ${fmt(2 ** n, 0)}`);
  if (d.kind === 'proper') st.push(two, `Subsets = 2${sup0(n)} = ${2 ** n}`, `Proper subsets leave out the set itself: ${2 ** n} − 1 = ${v}`);
  if (d.kind === 'nonempty') st.push(two, `Subsets = 2${sup0(n)} = ${2 ** n}`, `Leave out the empty choice ∅: ${2 ** n} − 1 = ${v}`);
  if (d.kind === 'withEl') st.push(`Put ${d.x} in every subset; the other ${n - 1} elements are still free (in or out)`, `2${sup0(n - 1)} = ${v}`, `Check: exactly half of the 2${sup0(n)} = ${2 ** n} subsets contain ${d.x}`);
  if (d.kind === 'ppe') st.push('P(∅) = {∅}: one element (2⁰ = 1)', 'P(P(∅)) = P({∅}) = {∅, {∅}}: 2¹ = 2 elements', 'The book\'s MCQ key prints 0 for n(P(∅)); the correct value is 1, so this answer is 2.');
  if (d.kind === 'pe') st.push('∅ has no elements: n = 0', 'Its only subset is ∅ itself, so P(∅) = {∅} and n(P(∅)) = 2⁰ = 1', 'The book\'s MCQ key prints 0: that is wrong.');
  if (d.kind === 'inv') st.push(`n(P(A)) = 2ⁿ = ${d.N}`, `${d.N} = 2${sup0(n)}`, `So n = ${n}`);
  if (d.kind === 'invP') st.push(`Proper subsets = 2ⁿ − 1 = ${d.P}`, `2ⁿ = ${d.P + 1} = 2${sup0(n)}`, `So n = ${n}`);
  if (d.kind === 'diff'){ const r = psDiff(d.D); st.push(`2ᵐ − 2ⁿ = ${d.D}. Take out the common factor: 2ⁿ(2ᵐ⁻ⁿ − 1) = ${d.D}`, `${d.D} = ${2 ** r.n} × ${r.q}, and ${r.q} is odd, so 2ⁿ = ${2 ** r.n} ⇒ n = ${r.n}`, `2ᵐ⁻ⁿ − 1 = ${r.q} ⇒ 2ᵐ⁻ⁿ = ${r.q + 1} ⇒ m − n = ${r.m - r.n}`, `m = ${r.m}, n = ${r.n}. Check: ${2 ** r.m} − ${2 ** r.n} = ${d.D}`); }
  const a = fmt(v, 0); st.push(`Answer: <b>${a}</b>`); return {steps:st, a};
}
function psList(S){ let L = [[]]; S.forEach(e => { L = L.concat(L.map(s => s.concat([e]))); }); return L; }
function psScene(it, t){
  const d = it.d, S = psSet(d), n = S.length, total = 2 ** n, prog = t * n, j = Math.min(n, Math.floor(prog + 1e-9)), end = t >= 1 - 1e-9;
  const shownN = j >= n ? total : 2 ** j + Math.floor((prog - j) * 2 ** j);
  if (n <= 4){ const L = psList(S).slice(0, shownN), fresh = j < n ? 2 ** j : -1;
    const dim = s => end && ((d.kind === 'proper' && s.length === n) || (d.kind === 'nonempty' && s.length === 0) || (d.kind === 'withEl' && !s.includes(d.x)));
    $('#l4psG').innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;font-family:var(--f-mono);min-height:90px;align-content:flex-start">${L.map((s, i) => `<span class="badge ${i >= fresh && fresh > 0 && !end ? 'big' : dim(s) ? 'ghost' : ''}" style="${dim(s) ? 'text-decoration:line-through' : ''}">${s.length ? '{' + s.join(', ') + '}' : '∅'}</span>`).join('')}</div>
      <p class="note">${end ? `All 2${sup0(n)} = ${total} subsets.${d.kind === 'proper' ? ' Crossed out: the set itself (not proper).' : d.kind === 'nonempty' ? ' Crossed out: ∅ (no choice made).' : d.kind === 'withEl' ? ` Kept: the ${total / 2} that contain ${d.x}.` : ''}` : j < n ? `Adding <b>${S[j]}</b>: copy every subset so far and put ${S[j]} in the copy (yellow).` : ''}</p>`; }
  else { const W = 420, H = 210, bw = (W - 40) / (n + 1), sc = (H - 50) / total; let g = `<line class="axis" x1="20" x2="${W - 10}" y1="${H - 26}" y2="${H - 26}"/>`;
    for (let i = 0; i <= n; i++){ const h = (i <= j ? 2 ** i : 0) * sc; const x = 26 + i * bw;
      if (i <= j) g += `<rect x="${x.toFixed(1)}" y="${(H - 26 - h).toFixed(1)}" width="${(bw * .7).toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" style="fill:${i === j ? 'var(--accent)' : 'var(--a2)'};opacity:.85"/><text x="${(x + bw * .35).toFixed(1)}" y="${(H - 30 - h).toFixed(1)}" text-anchor="middle" style="font-size:11px;fill:var(--ink)">${2 ** i}</text>`;
      g += `<text x="${(x + bw * .35).toFixed(1)}" y="${H - 10}" text-anchor="middle" style="font-size:11px;fill:var(--muted)">${i === 0 ? 'start' : '+' + S[i - 1]}</text>`; }
    $('#l4psG').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="number of subsets doubling">${g}</svg><p class="note">Too many to list (${fmt(total, 0)}), so the bars show the count doubling with each new element.</p>`; }
  $('#l4psR').innerHTML = tbl4(['step', 'subsets so far'], [['start', '1 (just ∅)']].concat(S.map((e, i) => [`add ${e}`, i < j ? `${2 ** i} × 2 = ${2 ** (i + 1)}` : '…'])), j) + fin4(it.a, end);
}
const psLoad = it => { const S = psSet(it.d); if (S.length && S.length <= 6 && S.join(', ').length <= 24 && it.d.kind !== 'ppe') fire4('#psIn', S.join(', ')); playLoop('l4ps', 1.2 + 0.8 * Math.max(1, S.length), t => psScene(it, t), 1); };
const PS_ITEMS = () => [
  it4('Subsets of {a, b, c, d}', 'Book', 'How many subsets does {a, b, c, d} have?', {kind:'sub', S:['a', 'b', 'c', 'd']}, psMk),
  it4('List P({1, 2, 3})', 'Book', 'Write the power set of A = {1, 2, 3}. How many elements does P(A) have?', {kind:'sub', S:[1, 2, 3]}, psMk),
  it4('5 elements: subsets', 'Book', 'A set has 5 elements. How many subsets does it have?', {kind:'sub', n:5}, psMk),
  it4('5 elements: proper subsets', 'Book', 'A set has 5 elements. How many proper subsets does it have?', {kind:'proper', n:5}, psMk),
  it4('n(A) = 4: proper subsets', 'Book', 'n(A) = 4. How many proper subsets does A have?', {kind:'proper', S:['p', 'q', 'r', 's']}, psMk),
  it4('2ᵐ − 2ⁿ = 56', 'Book', 'Two sets have m and n elements; the first has 56 more subsets than the second. Find m.', {kind:'diff', D:56}, psMk),
  it4('n(P(∅))', 'Book', 'A = ∅. Find n(P(A)).', {kind:'pe'}, psMk),
  it4('n(P(P(∅)))', 'Book', 'A = ∅. How many elements does P(P(A)) have?', {kind:'ppe'}, psMk),
  it4('Subsets of {1, 2, 3} containing 1', 'Book', 'How many subsets of {1, 2, 3} contain the element 1?', {kind:'withEl', S:[1, 2, 3], x:1}, psMk),
  it4('Coffee add-ons', 'Commerce', 'A café offers 4 add-ons: shot, syrup, cream, ice. A customer may choose any of them (or none). How many different orders of add-ons are possible?', {kind:'sub', S:['shot', 'syrup', 'cream', 'ice']}, psMk, 'Every subset is a different product the till must price. 4 add-ons already give 16 variants; that is why menus limit add-ons.'),
  it4('Bank alerts (at least one)', 'Commerce', 'A bank lets a customer pick alerts by SMS, Email, App, WhatsApp and IVR; at least one must be chosen. How many choices are possible?', {kind:'nonempty', S:['SMS', 'Email', 'App', 'WhatsApp', 'IVR']}, psMk, 'Leaving out ∅ is a business rule: the bank must be able to reach every customer.'),
  it4('Pizza toppings', 'Commerce', 'A pizza shop has 6 toppings and allows any combination (even a plain pizza). How many different pizzas can it sell?', {kind:'sub', n:6}, psMk, '64 combinations from just 6 toppings: "build your own" menus feel huge without stocking more items.'),
  it4('Bundles that include delivery', 'Commerce', 'A store sells 5 services: Delivery, Gift wrap, Warranty, Install, Insurance. How many bundles include Delivery?', {kind:'withEl', S:['Delivery', 'Gift wrap', 'Warranty', 'Install', 'Insurance'], x:'Delivery'}, psMk, 'Half of all bundles contain any one service: useful to estimate how often a service is chosen when bundles are equally likely.'),
  it4('Branch expansion plans', 'Commerce', 'A firm may open a branch in any of Pune, Kochi and Agra (or none this year). How many expansion plans are there?', {kind:'sub', S:['Pune', 'Kochi', 'Agra']}, psMk, 'Listing all 8 plans before choosing is how a board compares options: none, single cities, pairs and all three.'),
  it4('n(P(A)) = 64: find n(A)', 'Exam', 'n(P(A)) = 64. Find n(A).', {kind:'inv', N:64}, psMk),
  it4('127 proper subsets: find n', 'Exam', 'A set has 127 proper subsets. How many elements does it have?', {kind:'invP', P:127}, psMk),
  it4('2ᵐ − 2ⁿ = 112', 'Exam', 'Two sets have m and n elements; the first has 112 more subsets than the second. Find m.', {kind:'diff', D:112}, psMk),
];
function psGen(){
  const kind = pick(['sub', 'proper', 'nonempty', 'withEl', 'inv', 'invP', 'diff']), n = rnd(2, 7);
  if (kind === 'inv') return it4(`n(P(A)) = ${2 ** n}`, 'New', `n(P(A)) = ${2 ** n}. Find n(A).`, {kind, N:2 ** n}, psMk);
  if (kind === 'invP') return it4(`${2 ** n - 1} proper subsets`, 'New', `A set has ${2 ** n - 1} proper subsets. How many elements does it have?`, {kind, P:2 ** n - 1}, psMk);
  if (kind === 'diff'){ const nn = rnd(1, 5), mm = nn + rnd(1, 4), D = 2 ** mm - 2 ** nn; return it4(`2ᵐ − 2ⁿ = ${D}`, 'New', `Two sets have m and n elements; the first has ${D} more subsets than the second. Find m.`, {kind, D}, psMk); }
  const S = PSL.slice(0, n);
  if (kind === 'withEl') return it4(`Subsets containing a (n = ${n})`, 'New', `How many subsets of ${set4(S)} contain a?`, {kind, S, x:'a'}, psMk);
  return it4(`${({sub:'Subsets', proper:'Proper subsets', nonempty:'Non-empty subsets'})[kind]}, n = ${n}`, 'New', `How many ${({sub:'subsets', proper:'proper subsets', nonempty:'non-empty subsets'})[kind]} does ${set4(S)} have?`, {kind, S}, psMk);
}

/* =============== 5 · Intervals on the number line =============== */
const ivI = a => ({lo:a[0] === '-∞' ? -Infinity : a[0], hi:a[1] === '∞' ? Infinity : a[1], lc:a[2], hc:a[3]});
const ivS = J => `${J.lc ? '[' : '('}${isFinite(J.lo) ? m4(J.lo) : M + '∞'}, ${isFinite(J.hi) ? m4(J.hi) : '∞'}${J.hc ? ']' : ')'}`;
const ivSB = J => isFinite(J.lo) && isFinite(J.hi) ? `${m4(J.lo)} ${J.lc ? '≤' : '<'} x ${J.hc ? '≤' : '<'} ${m4(J.hi)}` : isFinite(J.lo) ? `x ${J.lc ? '≥' : '>'} ${m4(J.lo)}` : `x ${J.hc ? '≤' : '<'} ${m4(J.hi)}`;
function ivInter(a, b){ const lo = Math.max(a.lo, b.lo), hi = Math.min(a.hi, b.hi), lc = a.lo === b.lo ? a.lc && b.lc : a.lo > b.lo ? a.lc : b.lc, hc = a.hi === b.hi ? a.hc && b.hc : a.hi < b.hi ? a.hc : b.hc;
  return lo > hi || (lo === hi && !(lc && hc)) ? null : {lo, hi, lc, hc}; }
function ivUnion(a, b){ return {lo:Math.min(a.lo, b.lo), hi:Math.max(a.hi, b.hi), lc:a.lo === b.lo ? a.lc || b.lc : a.lo < b.lo ? a.lc : b.lc, hc:a.hi === b.hi ? a.hc || b.hc : a.hi > b.hi ? a.hc : b.hc}; }
function ivRes(d){ const A = ivI(d.I1), B = d.I2 ? ivI(d.I2) : null;
  if (d.kind === 'len') return {J:A, a:fmt(A.hi - A.lo, 0)};
  if (d.kind === 'write') return {J:A, a:ivS(A)};
  if (d.kind === 'inter'){ const J = ivInter(A, B); return {J, a:J ? ivS(J) : '∅'}; }
  const J = ivUnion(A, B); return {J, a:ivS(J)}; }
const endW = (J, left) => left ? (isFinite(J.lo) ? `${m4(J.lo)} ${J.lc ? 'included ⇒ [' : 'excluded ⇒ ('}` : `no left end (−∞) ⇒ (`) : (isFinite(J.hi) ? `${m4(J.hi)} ${J.hc ? 'included ⇒ ]' : 'excluded ⇒ )'}` : `no right end (∞) ⇒ ) (∞ is never included)`);
function ivMk(d){
  const A = ivI(d.I1), B = d.I2 ? ivI(d.I2) : null, R = ivRes(d), st = [];
  if (d.kind === 'write') st.push(`≤ or ≥ means the end point is included: square bracket. < or > means excluded: round bracket`, `Left end: ${endW(A, true)}`, `Right end: ${endW(A, false)}`);
  if (d.kind === 'len') st.push(`The length of (a, b), [a, b), (a, b] or [a, b] is b − a: brackets do not change it`, `${m4(A.hi)} − (${m4(A.lo)}) = ${fmt(A.hi - A.lo, 0)}`);
  if (d.kind === 'inter'){ st.push(`Draw ${ivS(A)} and ${ivS(B)} on one number line`); if (R.J) st.push(`The common part starts at the larger left end: ${endW(R.J, true)}`, `and stops at the smaller right end: ${endW(R.J, false)}`); else st.push(`They have no point in common${A.hi === B.lo || B.hi === A.lo ? ' (the shared end point is excluded from one of them)' : ''}`); }
  if (d.kind === 'union') st.push(`Draw ${ivS(A)} and ${ivS(B)}; they overlap, so the union is one interval`, `It starts at the smaller left end: ${endW(R.J, true)}`, `and ends at the larger right end: ${endW(R.J, false)}`);
  if (d.note) st.push(d.note);
  st.push(`Answer: <b>${R.a}</b>`); return {steps:st, a:R.a};
}
function ivScene(it, t){
  const d = it.d, A = ivI(d.I1), B = d.I2 ? ivI(d.I2) : null, R = ivRes(d), fins = [A.lo, A.hi].concat(B ? [B.lo, B.hi] : []).filter(isFinite);
  let lo = Math.min(...fins), hi = Math.max(...fins); if (lo === hi){ lo -= 4; hi += 4; } const pad = (hi - lo) * .18; lo -= pad; hi += pad;
  const W = 560, H = 190, X = v => 20 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (W - 40);
  const bar = (I, y, col, u, lab) => { if (!I || u <= 0) return ''; const x0 = X(I.lo), x1 = x0 + (X(I.hi) - x0) * u;
    return `<line x1="${x0.toFixed(1)}" x2="${x1.toFixed(1)}" y1="${y}" y2="${y}" style="stroke:${col};stroke-width:6"/>${isFinite(I.lo) ? `<circle cx="${x0.toFixed(1)}" cy="${y}" r="6" style="fill:${I.lc ? col : 'var(--paper)'};stroke:${col};stroke-width:2"/>` : `<path d="M${x0 + 8},${y - 7} L${x0},${y} L${x0 + 8},${y + 7}" fill="none" style="stroke:${col};stroke-width:2"/>`}${u >= 1 ? (isFinite(I.hi) ? `<circle cx="${x1.toFixed(1)}" cy="${y}" r="6" style="fill:${I.hc ? col : 'var(--paper)'};stroke:${col};stroke-width:2"/>` : `<path d="M${x1 - 8},${y - 7} L${x1},${y} L${x1 - 8},${y + 7}" fill="none" style="stroke:${col};stroke-width:2"/>`) : ''}<text x="${(x0 + 2).toFixed(1)}" y="${y - 11}" style="font-size:12px;fill:${col};font-weight:700">${lab}</text>`; };
  const u1 = sg4(t, 0, B ? .33 : .5), u2 = B ? sg4(t, .33, .66) : 0, u3 = sg4(t, B ? .66 : .5, 1);
  let g = ''; niceTicks(lo, hi, 7).forEach(v => g += `<line x1="${X(v)}" x2="${X(v)}" y1="150" y2="156" class="axis"/><text x="${X(v)}" y="172" text-anchor="middle" style="font-size:11px">${fmt(v, 2)}</text>`);
  g += `<line class="axis" x1="16" x2="${W - 16}" y1="153" y2="153"/>` + bar(A, 34, 'var(--a2)', u1, B ? 'first ' + ivS(A) : (d.kind === 'write' ? ivSB(A) : ivS(A))) + bar(B, 72, 'var(--a1)', u2, B ? 'second ' + ivS(B) : '');
  if (u3 > 0){ if (d.kind === 'len'){ const y = 112; g += `<line x1="${X(A.lo)}" x2="${X(A.lo) + (X(A.hi) - X(A.lo)) * u3}" y1="${y}" y2="${y}" style="stroke:var(--accent);stroke-width:2" marker-end="url(#ivar)"/><text x="${(X(A.lo) + X(A.hi)) / 2}" y="${y - 8}" text-anchor="middle" style="font-size:12px;font-weight:700;fill:var(--accent)">${u3 >= 1 ? 'length ' + R.a : ''}</text>`; }
    else if (R.J) g += bar(R.J, B ? 112 : 80, 'var(--accent)', u3, ({inter:'∩ ', union:'∪ ', write:'interval '})[d.kind] + (u3 >= 1 ? R.a : ''));
    else if (u3 >= 1) g += `<text x="${W / 2}" y="112" text-anchor="middle" style="font-weight:700;fill:var(--neg)">no common point: ∅</text>`; }
  $('#l4ivG').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="intervals on the number line"><defs><marker id="ivar" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--accent)"/></marker></defs>${g}</svg>`;
  $('#l4ivR').innerHTML = `<ul class="clean"><li>● filled dot = end point included ([ or ])</li><li>○ open dot = excluded (( or ))</li><li>an arrow = the interval runs on to ∞</li></ul>` + fin4(it.a, t >= 1 - 1e-9);
}
const ivLoad = it => { const A = ivI(it.d.I1), B = it.d.I2 ? ivI(it.d.I2) : A, plain = J => ivS(J).replace(/−/g, '-'); fire4('#i1', plain(A)); fire4('#i2', plain(B)); playLoop('l4iv', 3.5, t => ivScene(it, t), 1); };
const IV_ITEMS = () => [
  it4('Length of (2, 7)', 'Book', 'Find the length of the interval (2, 7).', {kind:'len', I1:[2, 7, false, false]}, ivMk),
  it4('Length of [−3, 4)', 'Book', 'Find the length of the interval [−3, 4).', {kind:'len', I1:[-3, 4, true, false]}, ivMk),
  it4('[0, 3] ∪ [2, 6)', 'Book', 'On the real line A = [0, 3] and B = [2, 6). Find A ∪ B.', {kind:'union', I1:[0, 3, true, true], I2:[2, 6, true, false]}, ivMk),
  it4('[0, 3] ∩ [2, 6)', 'Book', 'Same A and B: find A ∩ B.', {kind:'inter', I1:[0, 3, true, true], I2:[2, 6, true, false]}, ivMk),
  it4('[1, 4] ∩ (3, 7)', 'Book', 'Find [1, 4] ∩ (3, 7).', {kind:'inter', I1:[1, 4, true, true], I2:[3, 7, false, false]}, ivMk),
  it4('−3 < x ≤ 4 as an interval', 'Book', 'Write {x ∈ R : −3 < x ≤ 4} as an interval.', {kind:'write', I1:[-3, 4, false, true]}, ivMk),
  it4('−5 < x < 0 as an interval', 'Book', 'Write {x ∈ R : −5 < x < 0} as an interval.', {kind:'write', I1:[-5, 0, false, false]}, ivMk),
  it4('4 ≤ x ≤ 9 as an interval', 'Book', 'Write {x ∈ R : 4 ≤ x ≤ 9} as an interval.', {kind:'write', I1:[4, 9, true, true]}, ivMk),
  it4('x ≥ 0 as an interval', 'Book', 'Write {x ∈ R : x ≥ 0} as an interval.', {kind:'write', I1:[0, '∞', true, false]}, ivMk),
  it4('−2 ≤ x < 5 as an interval', 'Book', 'Write {x ∈ R : −2 ≤ x < 5} as an interval (self-check).', {kind:'write', I1:[-2, 5, true, false]}, ivMk),
  it4('Free delivery from ₹499', 'Commerce', 'An app gives free delivery on orders of ₹499 or more. Write the order values (in ₹) that get free delivery as an interval.', {kind:'write', I1:[499, '∞', true, false]}, ivMk, 'Every "minimum order" rule is an interval [a, ∞). Pricing teams move a to change average order value.'),
  it4('Vaccine cold chain', 'Commerce', 'Vaccines must be stored between 2 °C and 8 °C, both included. How wide (in °C) is the safe band?', {kind:'len', I1:[2, 8, true, true]}, ivMk, 'A 6-degree band is the whole margin a cold-storage firm works within; its sensors raise an alarm outside [2, 8].'),
  it4('Tax slab as an interval', 'Commerce', 'A tax slab covers income more than ₹3,00,000 and up to ₹7,00,000. Write it as an interval (in ₹).', {kind:'write', I1:[300000, 700000, false, true]}, ivMk, 'Slabs are half-open intervals so that every income falls in exactly one slab: no gaps and no double taxing at 3,00,000.'),
  it4('Two offers: both apply', 'Commerce', 'Offer 1 is valid on bills in [1000, 5000]; offer 2 on bills in (3000, 8000). For which bill values (₹) do both offers apply?', {kind:'inter', I1:[1000, 5000, true, true], I2:[3000, 8000, false, false]}, ivMk, 'The intersection is where the shop loses most margin; finance checks it before approving stacked offers.'),
  it4('Two offers: at least one applies', 'Commerce', 'Same offers: for which bill values does at least one offer apply?', {kind:'union', I1:[1000, 5000, true, true], I2:[3000, 8000, false, false]}, ivMk, 'The union is the total range of bills that see some discount.'),
  it4('Loan age limit', 'Commerce', 'A bank lends to applicants aged 21 or more and below 60. Write the eligible ages as an interval.', {kind:'write', I1:[21, 60, true, false]}, ivMk, 'Eligibility rules are intervals; written with brackets they leave no doubt about the boundary ages 21 and 60.'),
  it4('(−∞, 2] ∩ [−1, ∞)', 'Exam', 'Find (−∞, 2] ∩ [−1, ∞).', {kind:'inter', I1:['-∞', 2, false, true], I2:[-1, '∞', true, false]}, ivMk),
  it4('(1, 5) ∪ [5, 9]', 'Exam', 'Find (1, 5) ∪ [5, 9].', {kind:'union', I1:[1, 5, false, false], I2:[5, 9, true, true]}, ivMk),
  it4('[2, 5) ∩ [5, 8]', 'Exam', 'Find [2, 5) ∩ [5, 8].', {kind:'inter', I1:[2, 5, true, false], I2:[5, 8, true, true]}, ivMk),
];
function ivGen(){
  const kind = pick(['write', 'len', 'inter', 'union']), br = () => Math.random() < .5;
  if (kind === 'write' || kind === 'len'){ const a = rnd(-8, 6), b = a + rnd(1, 9), inf = kind === 'write' && Math.random() < .25, I1 = inf ? (br() ? [a, '∞', br(), false] : ['-∞', b, false, br()]) : [a, b, br(), br()];
    const J = ivI(I1); return it4(kind === 'len' ? `Length of ${ivS(J)}` : `Write ${ivSB(J)}`, 'New', kind === 'len' ? `Find the length of the interval ${ivS(J)}.` : `Write {x ∈ R : ${ivSB(J)}} as an interval.`, {kind, I1}, ivMk); }
  const a = rnd(-6, 4), c = a + rnd(1, 4), b = c + rnd(1, 4), dd = b + rnd(1, 4), nested = Math.random() < .3;
  const I1 = [a, nested ? dd : b, br(), br()], I2 = nested ? [c, b, br(), br()] : [c, dd, br(), br()];
  return it4(`${ivS(ivI(I1))} ${kind === 'inter' ? '∩' : '∪'} ${ivS(ivI(I2))}`, 'New', `Find ${ivS(ivI(I1))} ${kind === 'inter' ? '∩' : '∪'} ${ivS(ivI(I2))}.`, {kind, I1, I2}, ivMk);
}

/* =============== 6 · Relations: A × B grid, test each pair, read domain and range =============== */
const RL4 = {gt:['x > y', (x, y) => x > y], lt:['x < y', (x, y) => x < y], div:['x divides y', (x, y) => y % x === 0], even:['x − y is even', (x, y) => (x - y) % 2 === 0], odd:['x − y is odd', (x, y) => Math.abs(x - y) % 2 === 1],
  x4:['4x − y = 0', (x, y) => 4 * x === y], p7:['y = x + 7', (x, y) => y === x + 7], m3:['y = x − 3', (x, y) => y === x - 3], dbl:['y = 2x', (x, y) => y === 2 * x], sqeq:['x² = y²', (x, y) => x * x === y * y],
  univ:['x + y ∈ N (every pair)', () => true], empty:['x/y < 0', (x, y) => x / y < 0], list:['the given pairs', (x, y, d) => d.pairs.some(p => p[0] === x && p[1] === y)], cap:['(x, y) also in B × A', (x, y, d) => d.B.includes(x) && d.A.includes(y)]};
RULES.push(['y = x + 7', (x, y) => y === x + 7], ['y = x − 3', (x, y) => y === x - 3], ['4x − y = 0', (x, y) => 4 * x === y], ['x² = y²', (x, y) => x * x === y * y]);
const RLW = {gt:0, lt:1, div:2, dbl:4, odd:5, even:6, univ:7, empty:8, p7:10, m3:11, x4:12, sqeq:13};
function rlPairs(d){ const f = RL4[d.rule][1], R = []; d.A.forEach(x => d.B.forEach(y => { if (f(x, y, d)) R.push([x, y]); })); return R; }
function rlMk(d){
  const R = rlPairs(d), p = d.A.length, q = d.B.length, pq = p * q, dom = sortV([...new Set(R.map(r => r[0]))]), ran = sortV([...new Set(R.map(r => r[1]))]), st = [];
  let a;
  if (['R', 'n', 'dom', 'ran'].includes(d.ask)){ st.push(`A × B has ${p} × ${q} = ${pq} pairs; keep the pairs with ${RL4[d.rule][0]}`, `R = ${prs4(R)} (${R.length} pair${R.length === 1 ? '' : 's'})`, `Domain = first elements = ${set4(dom)}; range = second elements = ${set4(ran)}; co-domain = B = ${set4(d.B)}`);
    a = d.ask === 'R' ? prs4(R) : d.ask === 'n' ? String(R.length) : set4(d.ask === 'dom' ? dom : ran); }
  if (d.ask === 'nrel'){ st.push(`n(A × B) = ${p} × ${q} = ${pq}`, 'Every subset of A × B (including ∅ and A × B itself) is a relation', `Number of relations = 2${sup0(pq)} = ${fmt(2 ** pq, 0)}`); a = fmt(2 ** pq, 0); }
  if (d.ask === 'nAxB'){ st.push(`n(A × B) = n(A) × n(B) = ${p} × ${q} = ${pq}`, `Check: the number of relations is 2${sup0(pq)} = ${fmt(2 ** pq, 0)}`); a = String(pq); }
  if (d.ask === 'cap'){ st.push(`A pair is in both A × B and B × A only if both entries lie in A ∩ B = ${set4(sortV(d.A.filter(x => d.B.includes(x))))}`, '(A × B) ∩ (B × A) = (A ∩ B) × (A ∩ B)'); a = prs4(R); }
  if (d.ask === 'missing'){ const all = []; d.A.forEach(x => d.B.forEach(y => all.push([x, y]))); const miss = all.filter(([x, y]) => !d.pairs.some(r => r[0] === x && r[1] === y));
    st.push(`${d.names || 'A × B'} = ${prs4(all)} (${pq} pairs)`, `Already there: ${prs4(R)}`, `Still missing: ${prs4(miss)}`); a = String(miss.length); }
  if (d.note) st.push(d.note);
  st.push(`Answer: <b>${a}</b>`); return {steps:st, a};
}
function rlScene(it, t){
  const d = it.d, A = d.A, B = d.B, p = A.length, q = B.length, f = RL4[d.rule][1], all = [];
  A.forEach(x => B.forEach(y => all.push([x, y, !!f(x, y, d)])));
  const nShow = Math.ceil(sg4(t, 0, .3) * all.length), nTest = Math.floor(sg4(t, .3, .85) * all.length + 1e-9), end = t >= 1 - 1e-9, kept = all.slice(0, nTest).filter(r => r[2]);
  const long = A.concat(B).some(x => m4(x).length > 2), cs = Math.max(20, Math.min(32, 300 / Math.max(p, q))), gx = 40, gyTop = 16, Hg = gyTop + cs * q, W1 = gx + cs * p + 10;
  const sp = Math.min(28, 430 / Math.max(p, q)), Ha = 34 + sp * Math.max(p, q), H = Math.max(Hg + (long ? 70 : 46), Ha + 10), xa = W1 + 50, xb = W1 + 220, W = xb + 60;
  let g = '';
  A.forEach((x, i) => g += long ? `<text transform="translate(${gx + cs * i + cs / 2},${Hg + 10}) rotate(40)" style="font-size:11px">${m4(x)}</text>` : `<text x="${gx + cs * i + cs / 2}" y="${Hg + 16}" text-anchor="middle" style="font-size:11px">${m4(x)}</text>`);
  B.forEach((y, j) => g += `<text x="${gx - 6}" y="${Hg - cs * j - cs / 2 + 4}" text-anchor="end" style="font-size:11px">${m4(y)}</text>`);
  all.forEach(([x, y, on], k) => { if (k >= nShow) return; const cx = gx + cs * A.indexOf(x) + cs / 2, cy = Hg - cs * B.indexOf(y) - cs / 2, tested = k < nTest, cur = k === nTest && nTest < all.length && t > .3;
    g += `<circle cx="${cx}" cy="${cy}" r="${tested && on ? 7 : 3.5}" style="fill:${tested ? (on ? 'var(--accent)' : 'var(--line)') : 'var(--muted)'};${cur ? 'stroke:var(--a1);stroke-width:3' : ''}"><title>(${m4(x)}, ${m4(y)})</title></circle>`; });
  const yA = i => 34 + sp * i + sp / 2, yB = j => 34 + sp * j + sp / 2, inDom = new Set(kept.map(r => r[0])), inRan = new Set(kept.map(r => r[1]));
  kept.forEach(([x, y]) => g += `<line x1="${xa + 26}" y1="${yA(A.indexOf(x))}" x2="${xb - 26}" y2="${yB(B.indexOf(y))}" style="stroke:var(--a1);stroke-width:1.4" marker-end="url(#rlar)"/>`);
  const pill = (x, cx, cy, hot) => { const w = Math.max(24, m4(x).length * 7 + 12); return `<rect x="${cx - w / 2}" y="${cy - 10}" width="${w}" height="20" rx="10" style="fill:${hot ? 'var(--accent)' : 'var(--accent-soft)'};stroke:var(--accent)"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" style="font-size:11px;fill:${hot ? 'var(--paper)' : 'var(--ink)'}">${m4(x)}</text>`; };
  A.forEach((x, i) => g += pill(x, xa, yA(i), end && inDom.has(x))); B.forEach((y, j) => g += pill(y, xb, yB(j), end && inRan.has(y)));
  g += `<text x="${xa}" y="20" text-anchor="middle" style="font-weight:700;fill:var(--ink)">A</text><text x="${xb}" y="20" text-anchor="middle" style="font-weight:700;fill:var(--ink)">B</text><text x="${gx - 30}" y="${H - 6}" style="font-size:11px;fill:var(--muted)">grid: A across, B up</text>`;
  $('#l4rlG').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:min(100%,${Math.round(W * 1.2)}px);height:auto" role="img" aria-label="A × B grid and arrow diagram"><defs><marker id="rlar" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--a1)"/></marker></defs>${g}</svg>`;
  const cur = all[Math.min(nTest, all.length - 1)];
  $('#l4rlR').innerHTML = `<div class="stats-row"><div class="stat"><span>pairs in A × B</span><b>${nShow} / ${p * q}</b></div><div class="stat acc"><span>kept so far</span><b>${kept.length}</b></div></div>
    <p class="note">${t <= .3 ? 'Listing every pair of A × B (the grid).' : !end && cur ? `Testing (${m4(cur[0])}, ${m4(cur[1])}): ${RL4[d.rule][0]}? <b>${cur[2] ? 'yes, keep it' : 'no'}</b>` : `Domain (dark, left) = ${set4(sortV([...inDom]))}; range (dark, right) = ${set4(sortV([...inRan]))}; co-domain = all of B.`}</p>` + fin4(it.a, end);
}
const rlLoad = it => { const d = it.d; if (RLW[d.rule] != null && d.A.concat(d.B).every(x => typeof x === 'number')){ ['#rA', '#rB'].forEach((s, i) => { const el = $(s); if (el) el.value = [d.A, d.B][i].join(','); }); fire4('#rR', String(RLW[d.rule])); }
  playLoop('l4rl', 2 + Math.min(6, 0.12 * d.A.length * d.B.length), t => rlScene(it, t), 1); };
const R6 = rng(1, 6);
const RL_ITEMS = () => [
  it4('Ex 7: x > y, number of pairs', 'Book', 'A = {1, 2, 3, 4, 5, 6}, R = {(x, y) : x > y} on A. How many pairs does R have?', {A:R6, B:R6, rule:'gt', ask:'n'}, rlMk),
  it4('Ex 7: domain of x > y', 'Book', 'Same relation (x > y on {1, …, 6}): find its domain.', {A:R6, B:R6, rule:'gt', ask:'dom'}, rlMk),
  it4('Ex 7: range of x > y', 'Book', 'Same relation: find its range.', {A:R6, B:R6, rule:'gt', ask:'ran'}, rlMk),
  it4('x divides y on {1, 2, 3, 4, 5, 8}', 'Book', 'A = {1, 2, 3, 4, 5, 8}; R = {(x, y) : x divides y} on A. How many pairs?', {A:[1, 2, 3, 4, 5, 8], B:[1, 2, 3, 4, 5, 8], rule:'div', ask:'n'}, rlMk),
  it4('a − b even on {1, 2, 3, 4}', 'Book', 'R on A = {1, 2, 3, 4}: R = {(a, b) : a − b is even}. How many elements does R have?', {A:[1, 2, 3, 4], B:[1, 2, 3, 4], rule:'even', ask:'n'}, rlMk),
  it4('4x − y = 0: range', 'Book', 'A = {1, 2, …, 16}; R = {(x, y) : 4x − y = 0} from A to A. Find the range.', {A:rng(1, 16), B:rng(1, 16), rule:'x4', ask:'ran'}, rlMk),
  it4('x − y odd: roster form', 'Book', 'A = {1, 2, 3, 6}, B = {2, 4, 8}; R = {(x, y) : x − y is odd}. Write R in roster form.', {A:[1, 2, 3, 6], B:[2, 4, 8], rule:'odd', ask:'R'}, rlMk),
  it4('y = x + 7, x < 5', 'Book', 'R = {(x, y) : y = x + 7, x ∈ N, x < 5}. Write R in roster form (take B = {8, …, 12}).', {A:[1, 2, 3, 4], B:[8, 9, 10, 11, 12], rule:'p7', ask:'R'}, rlMk),
  it4('Arrow diagram: y = x − 3', 'Book', 'Arrows go 7 → 4, 8 → 5, 9 → 6 from A = {7, 8, 9} to B = {4, 5, 6, 7}. Write R in roster form.', {A:[7, 8, 9], B:[4, 5, 6, 7], rule:'m3', ask:'R'}, rlMk),
  it4('Ex 4: subsets of A × B', 'Book', 'A = {2, 3}, B = {4, 5}. How many subsets (relations) does A × B have?', {A:[2, 3], B:[4, 5], rule:'univ', ask:'nrel'}, rlMk),
  it4('Ex 8: relations on a 3-element set', 'Book', 'n(A) = 3. How many relations are there from A to itself?', {A:[1, 2, 3], B:[1, 2, 3], rule:'univ', ask:'nrel'}, rlMk),
  it4('MCQ: relations from {1, 2} to {3, 4, 5}', 'Book', 'A = {1, 2}, B = {3, 4, 5}. How many relations from A to B?', {A:[1, 2], B:[3, 4, 5], rule:'univ', ask:'nrel'}, rlMk),
  it4('MCQ: (A × B) ∩ (B × A)', 'Book', 'A = {1, 2, 3}, B = {2, 3, 4}. Find (A × B) ∩ (B × A).', {A:[1, 2, 3], B:[2, 3, 4], rule:'cap', ask:'cap'}, rlMk),
  it4('Universal relation x + y ∈ N', 'Book', 'R = {(x, y) : x + y ∈ N} on A = {1, 2, 3, 4, 5}. How many pairs?', {A:rng(1, 5), B:rng(1, 5), rule:'univ', ask:'n', note:'Every pair qualifies: R = A × A, the universal relation.'}, rlMk),
  it4('Self-check: y = 2x on {1, 2, 3}', 'Book', 'A = {1, 2, 3}, R = {(x, y) : y = 2x} on A. Write R.', {A:[1, 2, 3], B:[1, 2, 3], rule:'dbl', ask:'R'}, rlMk),
  it4('x² = y² on {−2, …, 2}', 'Book', 'R = {(x, y) : x² = y²} on A = {−2, −1, 0, 1, 2}. How many pairs?', {A:rng(-2, 2), B:rng(-2, 2), rule:'sqeq', ask:'n', note:'x² = y² means y = x or y = −x. The book\'s key for this relation on Z lists only the pairs (x, −x); the pairs (x, x) belong to R too.'}, rlMk),
  it4('Case 10: routes still to build', 'Book', 'Smart city: B = {R, A, S}, C = {H, U}. Routes (A, H), (S, H), (S, U) already exist. How many routes of B × C still need to be built?', {A:['R', 'A', 'S'], B:['H', 'U'], rule:'list', pairs:[['A', 'H'], ['S', 'H'], ['S', 'U']], ask:'missing', names:'B × C'}, rlMk),
  it4('Q5: n(A × B)', 'Book', 'n(A) = 3, n(B) = 4. Find n(A × B).', {A:[1, 2, 3], B:['a', 'b', 'c', 'd'], rule:'univ', ask:'nAxB'}, rlMk),
  it4('Who bought something?', 'Commerce', 'Customers A = {Asha, Ravi, Meena}, products B = {Tea, Milk, Bread}. Today\'s sales: (Asha, Tea), (Asha, Bread), (Ravi, Milk). Find the domain of this relation.', {A:['Asha', 'Ravi', 'Meena'], B:['Tea', 'Milk', 'Bread'], rule:'list', pairs:[['Asha', 'Tea'], ['Asha', 'Bread'], ['Ravi', 'Milk']], ask:'dom'}, rlMk, 'Domain = customers who bought today. Meena is in A but not in the domain: a customer to follow up.'),
  it4('Price list: range vs co-domain', 'Commerce', 'Items A = {Pen, Book, Bag}, price points B = {10, 50, 400, 500} (₹). Price list: (Pen, 10), (Book, 50), (Bag, 500). Find the range.', {A:['Pen', 'Book', 'Bag'], B:[10, 50, 400, 500], rule:'list', pairs:[['Pen', 10], ['Book', 50], ['Bag', 500]], ask:'ran'}, rlMk, 'Range = prices actually used. ₹400 is in the co-domain but no item has that price: range ≠ co-domain.'),
  it4('Delivery plans: warehouses → stores', 'Commerce', 'Warehouses A = {W1, W2} may each supply any of the stores B = {S1, S2, S3}. A delivery plan is any set of (warehouse, store) links. How many plans are possible?', {A:['W1', 'W2'], B:['S1', 'S2', 'S3'], rule:'univ', ask:'nrel'}, rlMk, 'Each plan is a relation from A to B. 64 plans from 6 possible links: planners use software to search them.'),
  it4('Catalogue: products × sizes', 'Commerce', 'A brand sells products A = {Tee, Polo, Hood} in sizes B = {S, M, L, XL}. Each (product, size) pair is one SKU (stock item). How many SKUs?', {A:['Tee', 'Polo', 'Hood'], B:['S', 'M', 'L', 'XL'], rule:'univ', ask:'nAxB'}, rlMk, 'The Cartesian product is the full catalogue; every pair needs its own barcode and stock count.'),
  it4('Empty relation', 'Exam', 'R = {(x, y) : x/y < 0} on A = {1, 2, 3}. How many pairs does R have?', {A:[1, 2, 3], B:[1, 2, 3], rule:'empty', ask:'n', note:'Natural numbers are positive, so x/y is never negative: R = ∅, the empty relation.'}, rlMk),
];
function rlGen(){
  for (let tries = 0; tries < 200; tries++){
    if (Math.random() < .25){ const p = rnd(1, 4), q = rnd(1, 4), A = rng(1, p), B = rng(1, q).map(x => x + p); if (p * q > 12) continue;
      return it4(`Relations: n(A) = ${p}, n(B) = ${q}`, 'New', `A = ${set4(A)}, B = ${set4(B)}. How many relations are there from A to B?`, {A, B, rule:'univ', ask:'nrel'}, rlMk); }
    const A = rs4(rnd(3, 5), 1, 9), B = rs4(rnd(3, 5), 1, 12), rule = pick(['gt', 'lt', 'div', 'even', 'odd', 'dbl']), ask = pick(['R', 'n', 'dom', 'ran']), R = rlPairs({A, B, rule});
    if (A.length < 2 || B.length < 2 || !R.length || R.length > 12) continue;
    return it4(`${RL4[rule][0]}: ${({R:'roster form', n:'number of pairs', dom:'domain', ran:'range'})[ask]}`, 'New', `A = ${set4(A)}, B = ${set4(B)}, R = {(x, y) : ${RL4[rule][0]}, x ∈ A, y ∈ B}. Find ${({R:'R in roster form', n:'the number of pairs in R', dom:'the domain of R', ran:'the range of R'})[ask]}.`, {A, B, rule, ask}, rlMk);
  }
  return it4('y = 2x on {1, 2, 3}', 'New', 'A = {1, 2, 3}, R = {(x, y) : y = 2x} on A. Write R.', {A:[1, 2, 3], B:[1, 2, 3], rule:'dbl', ask:'R'}, rlMk);
}

/* =============== wire the new panels into the existing tabs (add, never remove) =============== */
function up4(tab, nth, html){ const r0 = RS[tab]; RS[tab] = () => { const h = r0(); let i = -1; for (let k = 0; k <= nth; k++){ i = h.indexOf('</section>', i + 1); if (i < 0) return h + html(); } i += 10; return h.slice(0, i) + html() + h.slice(i); }; }
up4('venn', 0, () => watch4('l4vn', 'Watch it: build an expression region by region', 'Work from the inside out. Each step shades one part (light), and the last step shades the whole expression (dark). Two expressions are equal exactly when their final pictures match.', 'expression builds up', VN_ITEMS, vnGen, vnLoad) + biz4([
  ['Customer segments', 'Marketing splits customers into Venn regions: bought A only, B only, both. A − B is the list for a "try B" offer; A ∩ B are the loyal ones.'],
  ['AND, OR, NOT filters', 'Excel filters, database queries and online-shop search all use ∩ (AND), ∪ (OR) and ′ (NOT). Getting the brackets wrong sends an offer to the wrong people.'],
  ['De Morgan in policies', '"Not (late or absent)" = "not late and not absent". HR and bank rules are written both ways; De Morgan shows they mean the same thing.']]));
up4('calc', 0, () => watch4('l4sc', 'Watch it: elements drop into regions, then the answer lights up', 'Every element of U goes into exactly one region. Once they are placed, any operation is just "which regions?" and the elements in those regions are the answer.', 'elements placed, then the operation', SC_ITEMS, scGen, scLoad) + biz4([
  ['Merging lists without duplicates', 'Two customer lists, two price lists, two supplier lists: the union keeps each entry once. n(A ∪ B) = n(A) + n(B) − n(A ∩ B) is the de-duplication count.'],
  ['Who is new, who left?', 'B − A = new customers this year, A − B = customers lost, A ∩ B = repeat customers. Retention rate = n(A ∩ B) ÷ n(A).'],
  ['Choosing suppliers', 'Registered ∩ local ∩ well-rated narrows a long supplier list to the safe ones: each ∩ is one more test passed.']]));
up4('count', 0, () => watch4('l4ct', 'Watch it: fill the regions from the centre outwards', 'Survey data give totals like n(A) and n(A ∩ B), which overlap. The region method turns them into separate counts: centre first, then the "exactly two" regions, then the "only" regions, then "none".', 'regions fill from the centre', CT_ITEMS, ctGen, ctLoad) + biz4([
  ['Market surveys', 'How many use our brand and the rival? How many use neither (the untapped market)? Every survey report is a Venn count.'],
  ['Reach without double counting', 'Ad reach = TV + online − both. Paying for 8,500 "views" when only 7,300 different people saw the ad is a costly mistake.'],
  ['Catching bad data', 'If a region comes out negative, the survey figures cannot all be true (book Ex 19). Auditors use this check on reported numbers.']]));
up4('sub', 0, () => watch4('l4ps', 'Watch it: each new element doubles the list of subsets', 'Start with ∅. Add an element: keep every old subset and make a copy with the new element in it. The list doubles each time, so n elements give 2ⁿ subsets.', 'subsets double', PS_ITEMS, psGen, psLoad) + biz4([
  ['Product options', 'n optional extras give 2ⁿ versions of a product (coffee add-ons, car features, pizza toppings). Firms limit extras to keep stock and pricing simple.'],
  ['Bundles and plans', 'Any subset of services can be a bundle; "at least one" rules remove ∅ (2ⁿ − 1 bundles).']]));
up4('sub', 3, () => watch4('l4iv', 'Watch it: intervals on the number line', 'Draw each interval: filled dot = included, open dot = excluded, arrow = goes on to infinity. The intersection is where the bars overlap; the union is everything covered.', 'intervals drawn, then combined', IV_ITEMS, ivGen, ivLoad) + biz4([
  ['Tax slabs', 'Income-tax slabs are half-open intervals like (3,00,000, 7,00,000]: every income falls in exactly one slab.'],
  ['Price bands and offers', '"Orders of ₹499 or more" = [499, ∞). When two offers overlap, the intersection is where both discounts stack.'],
  ['Safe ranges', 'Cold storage [2, 8] °C, loan age [21, 60): quality and eligibility rules are intervals with clear end points.']]));
up4('rel', 0, () => watch4('l4rl', 'Watch it: build A × B, test every pair, read domain and range', 'First list every pair of A × B (the grid). Then test each pair against the rule: kept pairs become big dots and arrows. Domain = arrows leaving A, range = arrows arriving in B.', 'pairs listed, then tested', RL_ITEMS, rlGen, rlLoad) + biz4([
  ['Databases', 'A sales table is a relation from customers to products. Joining two tables starts from their Cartesian product.'],
  ['Price lists', 'Item → price is a relation. Range = prices actually used; co-domain = all allowed price points.'],
  ['Catalogues and routes', 'Products × sizes = the SKU catalogue; cities × cities = possible routes. The missing pairs show what is still to be built or stocked.']]));
