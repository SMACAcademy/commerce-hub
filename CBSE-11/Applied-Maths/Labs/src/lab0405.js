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
  <li>Book slips: distributive law misprint; n(P(∅)) = 1 (key says 0); A − B for evens minus primes is infinite (key says null); {3} ∈ A is the false one; 100 students "neither" = 21 (key says 79); RBI case "none" should be 70.</li></ul></section>`;

LAB.examples = EX4;
