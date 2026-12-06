/* ================= Foundation lab F4 · Counting & Chance Basics =================
   For Class 11 Ch 8 (permutations & combinations) and Ch 9 (probability); Class 12 Ch 6 (probability distributions,
   expectation) and Ch 7 (sampling). Commerce links: product codes and PINs, menu combos, committees and teams,
   quality-control sampling, defect rates, insurance premiums, lucky draws, surveys, credit scoring.
   Built on kit.js + fnd.js + xb.js. Every section has a scene (state ST[sec], controls, draw(st, t) for the player),
   a dropdown of worked examples XI(t, tag, q, steps, chk, {s, biz}) — s = the scene state it loads, chk = {e, v}:
   the problem as a Python expression (comb, perm, fact, F = Fraction) and its answer; tests/testF04.py evaluates e
   itself and checks that the last step prints v. Drill generators return kind + p (the numbers printed in the question);
   the test solves every kind from p independently. The scene engines (fcpCount, permCount, wordCount, caseCount,
   spaceCount, urnP, vennOf, treeP, condP, evX) are re-checked by the test against brute-force enumeration in Python. */
const mixQ = t => { const o = shuffle(t.opts.map((x, i) => [x, i])); return {...t, opts:o.map(x => x[0]), a:o.findIndex(x => x[1] === t.a)}; };
const tryM = t => tryIt(mixQ(t));
const RF = LAB.render, AF = LAB.after;
const stat = (label, val, cls = '') => `<div class="stat ${cls}"><span>${label}</span><b>${val}</b></div>`;
const strip = h => String(h).replace(/<[a-zA-Z\/][^>]*>/g, '');

/* ---------- counting arithmetic (exact for every number used here: all < 2^53) ---------- */
const fa = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const nP = (n, r) => { if (r < 0 || r > n) return 0; let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
const nC = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); };
const gcdI = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const N0 = x => fmt(x, 0);
const nn = x => x < 0 ? M + N0(-x) : N0(x);
/* a fraction p/q in lowest terms, e.g. Q(10, 36) = "5/18"; whole numbers print as integers */
const Q = (p, q) => { if (q < 0){ p = -p; q = -q; } const g = gcdI(p, q); p /= g; q /= g; return q === 1 ? nn(p) : `${p < 0 ? M : ''}${Math.abs(p)}/${q}`; };
const QD = (p, q, d = 4) => { const s = Q(p, q); return s.includes('/') ? `${s} ≈ ${fmt(p / q, d)}` : s; };
const Pn = (n, r) => `<sup>${n}</sup>P<sub>${r}</sub>`;
const Cn = (n, r) => `<sup>${n}</sup>C<sub>${r}</sub>`;
const d2 = x => fmt(x, 4);   // a decimal probability, e.g. 0.765
const XI = (t, tag, q, steps, chk, o = {}) => Object.assign({t, tag, q, steps, chk}, o);
/* accepts "6" or "n = 6" */
const chkN = n => v => { const t = String(v).trim().replace(/^n\s*=\s*/i, ''); return t ? checkNum(t, n) : 'blank'; };
/* seeded random numbers for the simulations (same picture for the same state; "New run" changes the seed) */
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* ---------- scenes: state ST[sec] + controls + draw(st, t); examples load a state into them ---------- */
const ST = {}, SC = {};
const gp = (o, k) => String(k).split('.').reduce((a, x) => a == null ? a : a[x], o);
function setP(o, k, v){ const ks = String(k).split('.'); let a = o; ks.slice(0, -1).forEach(x => { a = a[x]; }); a[ks[ks.length - 1]] = v; }
const rngC = (s, k, label, lo, hi, step = 1) => `<label>${label} <input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${step}" value="${gp(s, k)}"><span class="val" data-v="${k}">${gp(s, k)}</span></label>`;
const selC = (s, k, label, opts, num) => `<label>${label} <select data-k="${k}" ${num ? 'data-num="1"' : ''}>${opts.map(([v, t]) => `<option value="${v}" ${String(gp(s, k)) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
const numC = (s, k, label, lo, hi, w = 84) => `<label>${label} <input type="number" data-k="${k}" data-num="1" min="${lo}" max="${hi}" value="${gp(s, k)}" style="width:${w}px"></label>`;
const txtC = (s, k, label) => `<label>${label} <input class="inp" data-k="${k}" data-up="1" value="${gp(s, k)}" maxlength="13" style="width:150px;text-transform:uppercase" autocomplete="off" spellcheck="false" aria-label="${label}"></label>`;
const sceneHtml = (sec, label) => `${player(sec, label)}<div class="scene"><div id="${sec}G"></div><div style="display:flex;flex-direction:column;gap:10px;min-width:0"><div class="ctrl" id="${sec}C"></div><div id="${sec}R"></div></div></div>`;
function sceneMount(sec, s){
  const o = SC[sec];
  if (s) ST[sec] = Object.assign(o.def(), JSON.parse(JSON.stringify(s))); else if (!ST[sec]) ST[sec] = o.def();
  const st = ST[sec]; if (o.fix) o.fix(st);
  const c = document.getElementById(sec + 'C'); if (!c) return;
  c.innerHTML = o.ctl(st);
  $$('[data-k]', c).forEach(el => {
    const upd = ev => {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.type === 'range' || el.dataset.num) v = +v;
      if (el.dataset.up) v = String(v).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 13) || 'A';
      setP(st, el.dataset.k, v); if (o.fix) o.fix(st);
      if (ev.type === 'change' && o.reCtl){ sceneMount(sec); return; }
      $$('[data-v]', c).forEach(x => { x.textContent = gp(st, x.dataset.v); });
      const P = PLAY[sec]; if (P){ P.on = false; P.t = 1; }
      o.draw(st, 1); const box = document.getElementById('pl-' + sec);
      if (box){ $('[data-scrub]', box).value = 1000; $('[data-play]', box).textContent = '↺ Replay'; }
    };
    el.addEventListener('input', upd); el.addEventListener('change', upd);
  });
  playLoop(sec, o.secs || 4, t => o.draw(st, t), 1);
}
const loadS = sec => it => { if (it.s) sceneMount(sec, it.s); };
/* "+ 5 new examples" in a dropdown = items from that section's drill */
const genOf = k => () => { const g = drillNext(k), t = strip(g.q); return {t:t.length > 64 ? t.slice(0, 62) + '…' : t, tag:'New', q:g.q, steps:g.steps || [], s:g.s}; };
const exHead = '<h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>';
const bizPanel = (cards, title = 'Commerce in action') => `<section class="panel"><h3>${title}</h3><div class="bizgrid">${cards.map(([t, x]) => bizCard(t, x)).join('')}</div></section>`;
const SVG = (W, H, inner, aria) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}" style="width:100%;height:auto;font-family:var(--f-mono);font-size:12px">${inner}</svg>`;
const COL = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--accent)'];

/* =========================================================================================
   0 · START
   ========================================================================================= */
RF.start = () => `
<section class="panel">
 <div class="eyebrow">Foundation lab · Class 11 Ch 8–9 · Class 12 Ch 6–7 · Quality control · Insurance · Market surveys</div>
 <h2>How many ways? How likely?</h2>
 <p class="lede">Counting answers <b>"in how many ways?"</b> and probability answers <b>"how likely?"</b>. They are one subject: when every outcome is equally likely, a probability is just one count divided by another. Three real moments where this matters:</p>
 <div class="story">
  <div><span class="k">CLASS 11 · CH 8</span><b>3-digit numbers from 0, 1, 3, 5, 8, no digit repeated.</b><span> Meera writes 5 × 4 × 3 = 60. But a number cannot start with 0: the hundreds place has only <b>4</b> choices, then 4 and 3 for the others: <b>48</b>. Fill the most restricted box first.</span><span class="note">Tool: Section 3 (arrangements).</span></div>
  <div><span class="k">QUALITY CONTROL · CLASS 11 CH 9</span><b>A lot of 20 bulbs hides 3 faulty ones.</b><span> The buyer tests 2 and accepts the lot if both work. P(accept) = ${Cn(17, 2)}/${Cn(20, 2)} = 136/190 = <b>68/95 ≈ 0.716</b>: almost 3 bad lots in 4 slip through. A bigger sample catches more.</span><span class="note">Tool: Section 9 (probability by counting).</span></div>
  <div><span class="k">INSURANCE · CLASS 12 CH 6</span><b>Premium ₹2,000; a ₹1,00,000 loss hits 1 customer in 80.</b><span> The expected claim per policy is 1,00,000 × 1/80 = <b>₹1,250</b>, so ₹750 a policy is left for costs and profit. Every premium is an expected value.</span><span class="note">Tool: Section 13 (expected value).</span></div>
 </div>
 ${bigIdea('<b>AND multiplies, OR adds.</b> Arrangements (order matters) are <b>permutations</b> ⁿPᵣ = n!/(n − r)!; selections (order does not matter) are <b>combinations</b> ⁿCᵣ = n!/[r!(n − r)!]. With equally likely outcomes, <b>P(E) = n(E)/n(S)</b>: two counting questions. P(A ∪ B) = P(A) + P(B) − P(A ∩ B), P(A ∩ B) = P(A)·P(B | A), and the long-run average of a game or policy is its <b>expected value</b> Σ x·p.')}
</section>
<section class="panel"><h3>How this lab works</h3><ol class="clean" style="list-style:decimal">
 <li>Every section has a <b>picture that moves</b>: a tree that grows, slots that fill, a bag you draw from, dice you roll a thousand times. Press ▶ Play or drag the slider, and change the controls.</li>
 <li>Under it, an <b>example dropdown</b>: book examples, <b>commerce scenarios</b>, exam-style questions and new generated ones. Pick one: it loads into the picture and its solution opens one step at a time.</li>
 <li>Answer the <b>Try it</b> questions before you look, then do the endless <b>drill</b> (a streak of 5 puts a ★ in the menu).</li>
 <li>Finish with the <b>Exam questions</b> and the <b>Quiz</b>. Section 14 shows where each tool is used in your chapters.</li></ol></section>
<section class="panel"><h3>Readiness check: where should you start?</h3>${readyBox()}</section>
<section class="panel"><h3>Your progress</h3><p class="note">Saved in this browser. Click a card to open the section.</p>${progressCards()}</section>`;

/* =========================================================================================
   1 · COUNTING PRINCIPLE: AND multiplies, OR adds (tree diagram)
   ========================================================================================= */
const fcpCount = s => { const ks = s.k.slice(0, s.n); return s.mode === 'and' ? ks.reduce((a, b) => a * b, 1) : ks.reduce((a, b) => a + b, 0); };
function fcpDraw(s, t){
  const W = 520, H = 330, ks = s.k.slice(0, s.n), N = fcpCount(s), nm = i => s.names[i] || (s.mode === 'and' ? 'Stage ' : 'Group ') + (i + 1);
  let g = '';
  if (s.mode === 'and'){
    const lv = [1]; ks.forEach(k => lv.push(lv[lv.length - 1] * k));
    const X = i => 24 + i * (W - 64) / s.n, Y = (i, j) => 14 + (j + 0.5) * (H - 46) / lv[i], sh = t * (s.n + 0.35);
    for (let i = 1; i <= s.n; i++){
      const f = Math.max(0, Math.min(1, sh - (i - 1))), m = Math.ceil(f * lv[i] - 1e-9), small = lv[i] > 24;
      for (let j = 0; j < m; j++){ const p = Math.floor(j / ks[i - 1]);
        g += `<line x1="${X(i - 1)}" y1="${Y(i - 1, p).toFixed(1)}" x2="${X(i)}" y2="${Y(i, j).toFixed(1)}" style="stroke:${COL[i - 1]};stroke-width:${small ? 0.9 : 1.6};opacity:.75"/><circle cx="${X(i)}" cy="${Y(i, j).toFixed(1)}" r="${small ? 2.3 : 4.2}" style="fill:${COL[i - 1]}"/>`; }
      g += `<text x="${X(i)}" y="${H - 8}" text-anchor="${i === s.n ? 'end' : 'middle'}" style="fill:var(--muted)">${nm(i - 1)}: ${ks[i - 1]}</text>`;
    }
    g += `<circle cx="${X(0)}" cy="${Y(0, 0)}" r="6" style="fill:var(--ink)"/><text x="${X(0)}" y="${H - 8}" style="fill:var(--muted)">start</text>`;
    if (t >= 1 && lv[s.n] <= 24) for (let j = 0; j < lv[s.n]; j++) g += `<text x="${X(s.n) + 8}" y="${(Y(s.n, j) + 4).toFixed(1)}" style="fill:var(--ink);font-size:10px">${j + 1}</text>`;
  } else {
    const X0 = 40, X1 = W - 150, Y = j => 14 + (j + 0.5) * (H - 46) / N, sh = t * (s.n + 0.3); let j = 0;
    ks.forEach((k, i) => { const f = Math.max(0, Math.min(1, sh - i)), m = Math.ceil(f * k - 1e-9), j0 = j;
      for (let a = 0; a < k; a++, j++){ if (a >= m) continue;
        g += `<line x1="${X0}" y1="${(H - 32) / 2}" x2="${X1}" y2="${Y(j).toFixed(1)}" style="stroke:${COL[i]};stroke-width:${N > 24 ? 0.9 : 1.5};opacity:.75"/><circle cx="${X1}" cy="${Y(j).toFixed(1)}" r="${N > 24 ? 2.5 : 4.2}" style="fill:${COL[i]}"/>`; }
      if (m) g += `<text x="${X1 + 12}" y="${(Y(j0 + (k - 1) / 2) + 4).toFixed(1)}" style="fill:${COL[i]};font-weight:600">${nm(i)}: ${k}</text>`; });
    g += `<circle cx="${X0}" cy="${(H - 32) / 2}" r="6" style="fill:var(--ink)"/><text x="${X0}" y="${H - 8}" style="fill:var(--muted)">pick ONE choice from ONE group</text>`;
  }
  $('#fcpG').innerHTML = SVG(W, H, g, s.mode === 'and' ? 'tree diagram: choices multiply' : 'fan diagram: choices add');
  const parts = ks.map((k, i) => `<span class="tl ${['', 'b', 'c'][i]}">${k}</span>`).join(`<span class="op">${s.mode === 'and' ? '×' : '+'}</span>`);
  $('#fcpR').innerHTML = `<div class="tiles">${parts}<span class="op">=</span><span class="tl">${t >= 1 ? N0(N) : '?'}</span></div>
   <div class="stats-row">${stat(s.mode === 'and' ? 'ways (multiply)' : 'ways (add)', t >= 1 ? N0(N) : '…', 'a1')}${stat('ends of the picture', t >= 1 ? N0(N) : '…')}</div>
   <p class="note" style="margin:0">${s.mode === 'and' ? 'Every choice at one stage can be followed by every choice at the next stage, so the branches multiply.' : 'Only one group is used, and the groups do not overlap, so the choices are added.'}</p>`;
}
SC.fcp = {secs:5, reCtl:true,
  def:() => ({n:3, k:[3, 2, 2], mode:'and', names:['Bag', 'Lunch box', 'Bottle']}),
  fix:s => { s.n = +s.n === 2 ? 2 : 3; while (s.k.length < 3) s.k.push(1); while (s.names.length < 3) s.names.push('');
    const hi = s.mode === 'or' ? 15 : s.n === 3 ? 4 : 8; s.k = s.k.map(v => Math.max(1, Math.min(hi, Math.round(+v) || 1))); },
  ctl:s => selC(s, 'mode', 'Rule', [['and', 'AND: stage after stage'], ['or', 'OR: one of the groups']]) + selC(s, 'n', s.mode === 'and' ? 'Stages' : 'Groups', [[2, '2'], [3, '3']], true)
    + [0, 1, 2].slice(0, s.n).map(i => rngC(s, 'k.' + i, s.names[i] || (s.mode === 'and' ? 'Stage ' : 'Group ') + (i + 1), 1, s.mode === 'or' ? 15 : s.n === 3 ? 4 : 8)).join(''),
  draw:fcpDraw};
const FCP_ITEMS = () => [
  XI('Reema: 3 bags, 2 lunch boxes, 2 bottles', 'Book', 'Reema picks one of 3 school bags, one of 2 lunch boxes and one of 2 water bottles. In how many ways can she do it?',
    ['She needs a bag AND a lunch box AND a bottle: stages done one after another, so multiply.', '3 × 2 × 2 (the tree has 12 ends).', 'Answer: <b>12</b>'], {e:'3*2*2', v:12}, {s:{n:3, k:[3, 2, 2], mode:'and', names:['Bag', 'Lunch box', 'Bottle']}}),
  XI('Library: 13 Indian or 7 foreign books', 'Book', 'With one library ticket a student can borrow one book: there are 13 Indian and 7 foreign books on the shelf. How many choices?',
    ['One book only: an Indian book OR a foreign book (never both at once).', 'Alternatives that cannot happen together are added: 13 + 7.', 'Answer: <b>20</b>'], {e:'13+7', v:20}, {s:{n:2, k:[13, 7, 1], mode:'or', names:['Indian', 'Foreign', '']}}),
  XI('Drama club: a boy-girl lead pair', 'Book', 'A drama club has 6 boys and 5 girls. In how many ways can it choose a lead couple (one boy and one girl)?',
    ['Choose a boy (6 ways) AND then a girl (5 ways).', 'Rule of product: 6 × 5.', 'Answer: <b>30</b>'], {e:'6*5', v:30}, {s:{n:2, k:[6, 5, 1], mode:'and', names:['Boy', 'Girl', '']}}),
  XI('Surgery: 5 private, 3 government, or abroad', 'Book', 'A patient can have knee surgery at one of 5 private hospitals or one of 3 government hospitals, or go abroad with his son (1 way). How many choices?',
    ['Exactly one place is chosen: these are alternatives.', 'Rule of sum: 5 + 3 + 1.', 'Answer: <b>9</b>'], {e:'5+3+1', v:9}, {s:{n:3, k:[5, 3, 1], mode:'or', names:['Private', 'Government', 'Abroad']}}),
  XI('Chair labels: a letter and a number ≤ 10', 'Book', 'Chairs are labelled with a capital letter followed by a positive integer not more than 10 (like K7). How many different labels are possible?',
    ['Letter: 26 ways; then number: 10 ways (1 to 10).', 'Rule of product: 26 × 10.', 'Answer: <b>260</b>'], {e:'26*10', v:260}),
  XI('Numbers from 100 to 999 ending in 7', 'Book', 'How many numbers between 100 and 1000 have 7 in the units place?',
    ['They are 3-digit numbers. Box method, most restricted box first: units = 7 (1 way).', 'Hundreds: 1 to 9 (9 ways, not 0); tens: 0 to 9 (10 ways).', '9 × 10 × 1', 'Answer: <b>90</b>'], {e:'9*10*1', v:90}),
  XI('Licence plates D _ _ with 4 digits, not 0000', 'Book', 'A licence plate has 3 letters, the first always D, followed by 4 digits. The digit sequence 0000 is not allowed. How many plates are possible?',
    ['All plates: 1 × 26 × 26 × 10 × 10 × 10 × 10 = 67,60,000.', 'Plates ending 0000: 1 × 26 × 26 × 1 = 676.', 'Subtract: 67,60,000 − 676.', 'Answer: <b>67,59,324</b>'], {e:'26*26*10**4 - 26*26', v:6759324}),
  XI('Test: one question from each of 5 exercises', 'Book', 'A test has 5 questions, one from each of 5 exercises that have 7, 12, 6, 10 and 3 questions. How many different tests can be set?',
    ['One question from exercise 1 AND one from exercise 2 AND … : multiply.', '7 × 12 × 6 × 10 × 3', 'Answer: <b>15,120</b>'], {e:'7*12*6*10*3', v:15120}),
  XI('Café: main + drink + dessert combos', 'Commerce', 'A café sells 4 mains, 3 drinks and 2 desserts. A "meal combo" is one of each. How many different combos can it advertise?',
    ['Main AND drink AND dessert: multiply.', '4 × 3 × 2', 'Answer: <b>24</b> combos'], {e:'4*3*2', v:24},
    {s:{n:3, k:[4, 3, 2], mode:'and', names:['Main', 'Drink', 'Dessert']}, biz:'Adding just one more dessert gives 4 × 3 × 3 = 36 combos: the menu "looks" 50% bigger for one new item. Restaurants and online stores use this multiplication when they plan variety.'}),
  XI('Investment: one entity, or one of each type', 'Commerce', 'There are 3 private companies, 5 mutual-fund schemes and 2 banks. In how many ways can a person invest in (a) only one entity (b) one entity of each type?',
    ['(a) One entity: a company OR a scheme OR a bank: 3 + 5 + 2 = 10.', '(b) A company AND a scheme AND a bank: 3 × 5 × 2 = 30.', 'Answer: <b>(a) 10 (b) 30</b>'], {e:['3+5+2', '3*5*2'], v:[10, 30]},
    {s:{n:3, k:[3, 5, 2], mode:'or', names:['Companies', 'MF schemes', 'Banks']}, biz:'"OR" choices (pick one product) add; a portfolio with "one of each" multiplies. Financial planners count options this way before they compare them.'}),
  XI('Product codes: 2 letters + 3 digits', 'Commerce', 'A brand gives every product a code of 2 capital letters followed by 3 digits (repetition allowed), like KT-047. How many codes are possible?',
    ['Letter, letter, digit, digit, digit: 5 boxes filled one after another.', '26 × 26 × 10 × 10 × 10 = 676 × 1,000.', 'Answer: <b>6,76,000</b> codes'], {e:'26*26*10**3', v:676000},
    {biz:'Stock-keeping units (SKUs), PNR numbers and invoice series are designed with this rule: a company checks that its code format has more combinations than it will ever need.'}),
  XI('Delivery routes: via the hub or direct', 'Commerce', 'From the warehouse to a shop a van can go through the hub (3 roads warehouse → hub, then 4 roads hub → shop) or take one of 2 direct roads. How many routes are there?',
    ['Via the hub: 3 roads AND then 4 roads: 3 × 4 = 12.', 'Direct: 2 roads.', 'Via the hub OR direct: 12 + 2.', 'Answer: <b>14</b> routes'], {e:'3*4 + 2', v:14},
    {biz:'Route planners (and map apps) combine both rules: multiply along a path, add across alternative paths.'}),
  XI('3-digit even numbers from 1–6, repetition allowed', 'Exam', 'How many 3-digit even numbers can be formed from the digits 1, 2, 3, 4, 5, 6 if digits may repeat?',
    ['Most restricted box first: units must be even (2, 4 or 6): 3 ways.', 'Hundreds: 6 ways; tens: 6 ways (repetition allowed).', '6 × 6 × 3', 'Answer: <b>108</b>'], {e:'6*6*3', v:108}),
  XI('6 MCQs with 4 options each', 'Exam', 'A test has 6 multiple-choice questions, each with 4 options. In how many ways can a student answer all of them?',
    ['Each question: 4 ways, and the 6 answers are made one after another.', '4 × 4 × 4 × 4 × 4 × 4 = 4⁶.', 'Answer: <b>4,096</b>'], {e:'4**6', v:4096}),
  XI('Signals with at least 4 of 5 flags', 'Exam', 'How many signals can be made by arranging at least 4 of 5 different flags on a vertical staff (order of flags matters)?',
    ['4 flags: 5 × 4 × 3 × 2 = 120.', '5 flags: 5 × 4 × 3 × 2 × 1 = 120.', '"4 flags OR 5 flags": add.', 'Answer: <b>240</b>'], {e:'5*4*3*2 + 5*4*3*2*1', v:240})];
RF.fcp = () => `
<section class="panel">${secHead('fcp', 'Before any formula: two rules. Stages done one after another multiply; alternatives (one or the other) add.')}
 ${bigIdea('<b>Rule of product:</b> m ways AND THEN n ways = <b>m × n</b>. <b>Rule of sum:</b> m ways OR n ways (never both) = <b>m + n</b>. The <b>box method</b>: draw one box per place, fill the most restricted box first, then multiply.')}
 ${sceneHtml('fcp', 'the tree grows stage by stage')}
 ${exHead}${xbox('fcp', {items:FCP_ITEMS, gen:genOf('fcp'), load:loadS('fcp'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Menu and product variety', 'Sizes × colours × styles: a T-shirt in 4 sizes, 5 colours and 2 sleeve types is 40 different products to stock. Every new option multiplies the warehouse.'],
  ['Codes and passwords', 'An OTP of 6 digits has 10⁶ = 10,00,000 possibilities; a 4-digit PIN only 10,000. Security teams count before they choose a code length.'],
  ['Alternatives add', 'A customer who will buy ONE phone from 8 Samsung or 5 Apple models has 8 + 5 = 13 choices. Adding is right only when the groups do not overlap.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'A shop sells 5 shirts and 4 trousers. A customer buys one shirt and one trouser. The number of ways is', opts:['20', '9', '5', '1'], a:0, why:'Shirt AND trouser: 5 × 4 = 20.'})}
 ${tryM({q:'A customer buys ONE item: a shirt (5 designs) or a trouser (4 designs). The number of choices is', opts:['9', '20', '4', '5'], a:0, why:'One item, either kind: 5 + 4 = 9.'})}
 ${drillBox('fcp')}
 ${traps(['"And" in the story does not always mean multiply: ask whether both choices are really made. One book from Indian OR foreign shelves adds.', 'A number cannot start with 0: fill the first box first.', 'Do not multiply the alternatives of a rule-of-sum problem.'])}</section>`;
AF.fcp = () => sceneMount('fcp');

/* =========================================================================================
   2 · FACTORIALS
   ========================================================================================= */
function factDraw(s, t){
  const W = 520, H = 290, n = s.n, r = s.r, top = Math.log10(fa(13)), bw = (W - 40) / 14, t1 = Math.min(1, t * 1.8), t2 = Math.max(0, Math.min(1, (t - 0.5) * 2));
  let g = `<line x1="20" y1="${H - 34}" x2="${W - 10}" y2="${H - 34}" style="stroke:var(--muted)"/><text x="24" y="16" style="fill:var(--muted)">bar height = number of digits of k! (k! grows very fast)</text>`;
  for (let k = 0; k <= 13; k++){
    const x = 24 + k * bw, on = k <= n * t1 + 1e-9, h = on ? 4 + (Math.log10(fa(k)) / top) * (H - 80) : 0;
    const c = k === n ? 'var(--a1)' : k === n - r ? 'var(--a2)' : 'var(--line)';
    g += `<rect x="${x.toFixed(1)}" y="${(H - 34 - h).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${h.toFixed(1)}" rx="3" style="fill:${c}"/><text x="${(x + bw / 2 - 3).toFixed(1)}" y="${H - 18}" text-anchor="middle" style="fill:var(--muted)">${k}</text>`;
  }
  g += `<text x="${W - 12}" y="${H - 3}" text-anchor="end" style="fill:var(--muted)">k</text>`;
  $('#factG').innerHTML = SVG(W, H, g, 'factorials as bars');
  const tiles = n ? Array.from({length:n}, (_, i) => n - i).map(v => `<span class="tl ${v <= n - r ? (t2 > (n - r - v + 1) / (n - r + 1) ? 'b x' : 'b') : ''}">${v}</span>`).join('<span class="op">×</span>') : '<span class="note">0! = 1 by definition (there is one way to arrange nothing)</span>';
  $('#factR').innerHTML = `<div class="tiles">${n ? `<span class="op">${n}! =</span>` : ''}${tiles}</div>
   <div class="stats-row">${stat(`${n}!`, N0(fa(n)), 'a1')}${stat(`(n − r)! = ${n - r}!`, N0(fa(n - r)), 'a2')}${stat(`${n}!/${n - r}!`, t2 >= 1 ? N0(fa(n) / fa(n - r)) : '…', 'acc')}</div>
   <p class="note" style="margin:0">${t2 >= 1 ? `The crossed-out tiles are ${n - r}!: they cancel top and bottom, leaving the top ${r} factor${r === 1 ? '' : 's'}: ${n}!/${n - r}! = ${r ? Array.from({length:r}, (_, i) => n - i).join(' × ') : '1'} = ${N0(fa(n) / fa(n - r))} = ${Pn(n, r)}.` : 'Watch the bottom part of the product cancel…'}</p>`;
}
SC.fact = {secs:5, reCtl:true, def:() => ({n:7, r:2}), fix:s => { s.n = Math.max(0, Math.min(13, s.n)); s.r = Math.max(0, Math.min(s.n, s.r)); },
  ctl:s => rngC(s, 'n', 'n', 0, 13) + rngC(s, 'r', 'top factors kept r', 0, s.n), draw:factDraw};
const FACT_ITEMS = () => [
  XI('7! − 5!', 'Book', 'Evaluate 7! − 5!.', ['Write 7! with 5! inside it: 7! = 7 × 6 × 5! = 42 × 5!.', '7! − 5! = 42 × 5! − 5! = 41 × 5!.', '41 × 120', 'Answer: <b>4,920</b>'], {e:'fact(7)-fact(5)', v:4920}, {s:{n:7, r:2}}),
  XI('13!/(2! 11!)', 'Book', 'Evaluate 13!/(2! × 11!).', ['13! = 13 × 12 × 11!, so 11! cancels.', '(13 × 12)/2! = 156/2.', 'Answer: <b>78</b>'], {e:'F(fact(13), fact(2)*fact(11))', v:78}, {s:{n:13, r:2}}),
  XI('11!/9!', 'Book', 'Evaluate 11!/9!.', ['11! = 11 × 10 × 9!.', 'Cancel 9!: 11 × 10.', 'Answer: <b>110</b>'], {e:'F(fact(11), fact(9))', v:110}, {s:{n:11, r:2}}),
  XI('LCM of 5!, 6!, 7!', 'Book', 'Find the LCM of 5!, 6! and 7!.', ['6! = 6 × 5! and 7! = 7 × 6 × 5!: each one divides the next.', 'So 7! is a multiple of all three, and the smallest such number.', 'Answer: <b>7! = 5,040</b>'], {e:'fact(7)', v:5040}, {s:{n:7, r:2}}),
  XI('1/9! + 1/10! = x/11!', 'Book', 'If 1/9! + 1/10! = x/11!, find x.', ['Multiply every term by 11!: x = 11!/9! + 11!/10!.', '11!/9! = 11 × 10 = 110 and 11!/10! = 11.', 'x = 110 + 11', 'Answer: <b>x = 121</b>'], {e:'F(fact(11),fact(9)) + F(fact(11),fact(10))', v:121}, {s:{n:11, r:2}}),
  XI('1/6! + 1/7! = x/8!', 'Book', 'If 1/6! + 1/7! = x/8!, find x.', ['Multiply by 8!: x = 8!/6! + 8!/7!.', '8!/6! = 8 × 7 = 56 and 8!/7! = 8.', 'Answer: <b>x = 64</b>'], {e:'F(fact(8),fact(6)) + F(fact(8),fact(7))', v:64}, {s:{n:8, r:2}}),
  XI('(n + 1)! = 20 (n − 1)!', 'Book', 'Find n if (n + 1)! = 20 × (n − 1)!.', ['(n + 1)! = (n + 1) × n × (n − 1)!, so (n + 1)n = 20.', 'Write 20 as two consecutive numbers: 20 = 5 × 4.', 'n + 1 = 5.', 'Answer: <b>n = 4</b>'], {e:'[n for n in range(1, 20) if fact(n+1) == 20*fact(n-1)][0]', v:4}, {s:{n:5, r:2}}),
  XI('(n + 2)! = 12 × n!', 'Book', 'Find n if (n + 2)! = 12 × n!.', ['(n + 2)! = (n + 2)(n + 1) × n!, so (n + 2)(n + 1) = 12.', '12 = 4 × 3.', 'n + 2 = 4.', 'Answer: <b>n = 2</b>'], {e:'[n for n in range(0, 20) if fact(n+2) == 12*fact(n)][0]', v:2}, {s:{n:4, r:2}}),
  XI('6 × 7 × 8 × 9 in factorials', 'Book', 'Write 6 × 7 × 8 × 9 using factorials and find its value.', ['It is 9! with the part 5! = 1 × 2 × 3 × 4 × 5 removed.', '6 × 7 × 8 × 9 = 9!/5!.', 'Answer: <b>9!/5! = 3,024</b>'], {e:'F(fact(9), fact(5))', v:3024}, {s:{n:9, r:4}}),
  XI('Order of 6 client visits', 'Commerce', 'A sales executive must visit 6 clients today, one after another. In how many different orders can she plan the visits?',
    ['First visit: 6 choices, then 5, 4, 3, 2, 1.', '6 × 5 × 4 × 3 × 2 × 1 = 6!.', 'Answer: <b>720</b> orders'], {e:'fact(6)', v:720},
    {s:{n:6, r:6}, biz:'With 7 clients there are 7! = 5,040 orders and with 10 clients 36,28,800. That is why delivery firms use route-planning software instead of trying every order.'}),
  XI('A 10-symbol key from 10 different symbols', 'Commerce', 'A master key is any arrangement of 10 different symbols. How many keys are possible?',
    ['10 places, each filled by a symbol not used before: 10 × 9 × … × 1.', '= 10!', 'Answer: <b>36,28,800</b>'], {e:'fact(10)', v:3628800},
    {s:{n:10, r:10}, biz:'One more symbol multiplies the count by 11. Factorial growth is why longer keys are so much harder to guess.'}),
  XI('A van visits 4 of 9 shops in order', 'Commerce', 'A delivery van must visit 4 of 9 shops today, and the order matters. How many routes are possible?',
    ['First shop 9 ways, then 8, 7, 6.', '9 × 8 × 7 × 6 = 9!/5! (5! cancels).', 'Answer: <b>3,024</b> routes'], {e:'F(fact(9), fact(5))', v:3024},
    {s:{n:9, r:4}, biz:'n!/(n − r)! counts ordered routes. It is ⁹P₄, the formula of the next section.'}),
  XI('Find n from a ratio of factorials', 'Exam', 'If [n!/(2!(n − 2)!)] ÷ [n!/(4!(n − 4)!)] = 2, find n.', ['The ratio = 4!(n − 4)!/[2!(n − 2)!] = 12/[(n − 2)(n − 3)].', '12/[(n − 2)(n − 3)] = 2 ⇒ (n − 2)(n − 3) = 6 = 3 × 2.', 'n − 2 = 3.', 'Answer: <b>n = 5</b>'], {e:'[n for n in range(4, 30) if F(comb(n,2), comb(n,4)) == 2][0]', v:5}),
  XI('Is 4! + 5! = 9!?', 'Exam', 'Is 4! + 5! equal to 9!? Find 4! + 5!.', ['4! + 5! = 24 + 120 = 144.', '9! = 3,62,880.', 'So (a + b)! ≠ a! + b!.', 'Answer: <b>No; 4! + 5! = 144</b>'], {e:'fact(4)+fact(5)', v:144}),
  XI('7!/(3! 4!)', 'Exam', 'Evaluate 7!/(3! × 4!).', ['7!/4! = 7 × 6 × 5 = 210 (4! cancels).', '210/3! = 210/6.', 'Answer: <b>35</b> (this is ⁷C₃)'], {e:'F(fact(7), fact(3)*fact(4))', v:35}, {s:{n:7, r:3}})];
RF.fact = () => `
<section class="panel">${secHead('fact', 'n! is the number of ways to arrange n different things in a row. It grows faster than anything else you know, and most of it cancels.')}
 ${bigIdea('n! = n(n − 1)(n − 2) … 2 · 1, and <b>0! = 1</b>. The key move: <b>n! = n × (n − 1)!</b>, so 7! = 7 × 6 × 5!. In a fraction like n!/(n − r)! the whole of (n − r)! cancels and only the top r factors are left.')}
 ${sceneHtml('fact', 'bars rise, then the bottom part cancels')}
 ${exHead}${xbox('fact', {items:FACT_ITEMS, gen:genOf('fact'), load:loadS('fact'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Orders of tasks', 'n jobs on one machine, n stops on a route, n speakers at a meeting: n! orders. 8 stops already give 40,320 routes.'],
  ['Why brute force fails', '15! ≈ 1.3 lakh crore. A planner cannot try every order; it uses rules (nearest stop next, deadlines first).'],
  ['Cancel first', 'Exam and spreadsheet both: 100!/98! is not "too big"; it is 100 × 99 = 9,900. Cancel before you multiply.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'0! equals', opts:['1', '0', 'not defined', '∞'], a:0, why:'By definition 0! = 1 (one way to arrange nothing); it also keeps n! = n × (n − 1)! true for n = 1.'})}
 ${tryM({q:'10!/8! =', opts:['90', '2', '2!', '80'], a:0, why:'10! = 10 × 9 × 8!, so the answer is 10 × 9 = 90.'})}
 ${drillBox('fact')}
 ${traps(['(a + b)! ≠ a! + b! and (ab)! ≠ a! × b!: 4! + 5! = 144, not 9!.', '0! = 1, not 0. Negative numbers and fractions have no factorial.', 'Solve (n + 1)n = 20 by writing 20 = 5 × 4 (two consecutive numbers), not by guessing.'])}</section>`;
AF.fact = () => sceneMount('fact');

/* =========================================================================================
   3 · PERMUTATIONS: fill the places one by one
   ========================================================================================= */
const permPool = s => s.kind === 'letters' ? 'ABCDEFGHIJ'.slice(0, s.n) : s.kind === 'digits' ? '0123456789'.slice(0, s.n) : s.set;
/* choices for each place; z = "first place cannot be 0" */
const permSlots = s => { const P = permPool(s), n = P.length, z = !!s.noz && P.includes('0');
  return Array.from({length:s.r}, (_, i) => s.rep ? (i === 0 && z ? n - 1 : n) : (z ? (i === 0 ? n - 1 : n - i) : n - i)); };
const permCount = s => permSlots(s).reduce((a, b) => a * Math.max(0, b), 1);
function permList(s, cap = 120){
  const P = permPool(s).split(''), out = [], z = !!s.noz && P.includes('0'), used = [];
  const rec = cur => { if (out.length >= cap) return; if (cur.length === s.r){ out.push(cur); return; }
    P.forEach((c, i) => { if ((!s.rep && used[i]) || (!cur.length && z && c === '0')) return; used[i] = 1; rec(cur + c); used[i] = 0; }); };
  rec(''); return out; }
function permDraw(s, t){
  const P = permPool(s), sl = permSlots(s), N = permCount(s), L = N ? permList(s, Math.min(N, 120)) : [], smp = L.length ? L[Math.floor(L.length * 0.37)] : '';
  const W = 520, H = 210, r = s.r, f = Math.min(r, Math.floor(t * (r + 0.6) + 1e-9)), cw = Math.min(40, (W - 20) / P.length - 6), bw = Math.min(58, (W - 20) / r - 10);
  let g = `<text x="10" y="18" style="fill:var(--muted)">pool: ${P.length} symbols, ${s.rep ? 'each can be used again' : 'each used at most once'}</text>`;
  P.split('').forEach((c, i) => { const used = !s.rep && smp.slice(0, f).includes(c), x = 10 + i * (cw + 6);
    g += `<rect x="${x.toFixed(1)}" y="28" width="${cw.toFixed(1)}" height="34" rx="8" style="fill:${used ? 'var(--line)' : 'var(--a2)'};opacity:${used ? 0.55 : 0.9}"/><text x="${(x + cw / 2).toFixed(1)}" y="51" text-anchor="middle" style="fill:${used ? 'var(--muted)' : '#fff'};font-size:15px;font-weight:700">${c}</text>`; });
  for (let i = 0; i < r; i++){ const x = 10 + i * (bw + 10), on = i < f;
    g += `<rect x="${x.toFixed(1)}" y="92" width="${bw.toFixed(1)}" height="56" rx="10" style="fill:${on ? 'var(--a1)' : 'none'};stroke:var(--a1);stroke-width:2"/>`
      + (on ? `<text x="${(x + bw / 2).toFixed(1)}" y="128" text-anchor="middle" style="fill:#fff;font-size:20px;font-weight:700">${smp[i]}</text>` : '')
      + `<text x="${(x + bw / 2).toFixed(1)}" y="168" text-anchor="middle" style="fill:var(--ink);font-weight:600">${on ? sl[i] + ' ways' : ''}</text><text x="${(x + bw / 2).toFixed(1)}" y="186" text-anchor="middle" style="fill:var(--muted);font-size:10px">place ${i + 1}</text>`; }
  $('#permG').innerHTML = SVG(W, H, g, 'places filled one by one from a pool');
  const n = P.length, z = !!s.noz && P.includes('0');
  const form = s.rep ? (z ? `(n − 1) × n<sup>r − 1</sup> = ${n - 1} × ${n}<sup>${r - 1}</sup>` : `n<sup>r</sup> = ${n}<sup>${r}</sup>`) : (z ? `(n − 1) × ${Pn(n - 1, r - 1)} = ${n - 1} × ${N0(nP(n - 1, r - 1))}` : `${Pn(n, r)} = ${n}!/${n - r}!`);
  $('#permR').innerHTML = `<div class="tiles">${sl.map((k, i) => `<span class="tl ${i < f ? '' : 'b'}">${k}</span>`).join('<span class="op">×</span>')}<span class="op">=</span><span class="tl c">${t >= 1 ? N0(N) : '?'}</span></div>
   <div class="stats-row">${stat('arrangements', t >= 1 ? N0(N) : '…', 'a1')}${stat('formula', form)}</div>
   ${t >= 1 && N <= 120 ? `<div class="note" style="max-height:110px;overflow:auto;font-family:var(--f-mono);word-break:break-word">All ${N}: ${L.join(' · ')}</div>` : `<p class="note" style="margin:0">${N > 120 ? 'Too many to list: this is why we multiply instead of listing.' : 'One sample arrangement is being built above.'}</p>`}`;
}
SC.perm = {secs:4, reCtl:true,
  def:() => ({kind:'custom', set:'01358', n:5, r:3, rep:0, noz:1}),
  fix:s => { if (s.kind === 'custom' && !s.set) s.kind = 'letters'; s.rep = +s.rep ? 1 : 0; s.noz = +s.noz ? 1 : 0;
    s.n = s.kind === 'custom' ? s.set.length : Math.max(s.kind === 'digits' && s.noz ? 2 : 1, Math.min(10, +s.n || 1));
    s.r = Math.max(1, Math.min(s.rep ? 6 : Math.min(8, s.n), +s.r || 1)); },
  ctl:s => selC(s, 'kind', 'Symbols', [['letters', 'letters A, B, C …'], ['digits', 'digits 0, 1, 2 …'], ...(s.set ? [['custom', 'the set ' + s.set.split('').join(', ')]] : [])])
    + (s.kind !== 'custom' ? rngC(s, 'n', 'how many symbols n', 1, 10) : '') + rngC(s, 'r', 'places r', 1, s.rep ? 6 : Math.min(8, s.n))
    + selC(s, 'rep', 'Repetition', [[0, 'not allowed'], [1, 'allowed']], true)
    + (permPool(s).includes('0') ? selC(s, 'noz', 'First place', [[1, 'cannot be 0 (a number)'], [0, '0 allowed (a code)']], true) : ''),
  draw:permDraw};
const PERM_ITEMS = () => [
  XI('4-letter arrangements of 9 letters', 'Book', 'How many 4-letter arrangements (with or without meaning) can be made from 9 different letters if no letter is repeated?',
    ['Order matters and no repeats: ' + Pn(9, 4) + ' = 9!/5!.', '9 × 8 × 7 × 6', 'Answer: <b>3,024</b>'], {e:'perm(9,4)', v:3024}, {s:{kind:'letters', n:9, r:4, rep:0}}),
  XI('All arrangements of EQUATION', 'Book', 'In how many ways can the letters of the word EQUATION be arranged (all letters, no repetition)?',
    ['EQUATION has 8 different letters: arrange all 8.', Pn(8, 8) + ' = 8!', 'Answer: <b>40,320</b>'], {e:'fact(8)', v:40320}, {s:{kind:'custom', set:'EQUATION', r:8, rep:0}}),
  XI('3-digit numbers from 0, 1, 3, 5, 8 (no repeats)', 'Book', 'How many 3-digit numbers can be formed from the digits 0, 1, 3, 5, 8 if no digit is repeated?',
    ['Hundreds place first: it cannot be 0, so 4 ways.', 'Tens: any of the 4 digits left (0 is now allowed): 4 ways. Units: 3 ways.', '4 × 4 × 3', 'Answer: <b>48</b> (not 5 × 4 × 3 = 60)'], {e:'4*4*3', v:48}, {s:{kind:'custom', set:'01358', r:3, rep:0, noz:1}}),
  XI('3-digit numbers from 0, 1, 3, 5, 8 (repeats allowed)', 'Book', 'How many 3-digit numbers can be formed from 0, 1, 3, 5, 8 if digits may be repeated?',
    ['Hundreds: 4 ways (not 0).', 'Tens: 5 ways; units: 5 ways (repetition allowed).', '4 × 5 × 5', 'Answer: <b>100</b>'], {e:'4*5*5', v:100}, {s:{kind:'custom', set:'01358', r:3, rep:1, noz:1}}),
  XI('4-digit numbers from 0, 1, 2, 3, 4 (no repeats)', 'Book', 'How many 4-digit numbers can be made from 0, 1, 2, 3, 4 without repeating a digit?',
    ['Thousands place: 4 ways (not 0).', 'Then 4, 3, 2 ways for the other places.', '4 × 4 × 3 × 2', 'Answer: <b>96</b>'], {e:'4*4*3*2', v:96}, {s:{kind:'digits', n:5, r:4, rep:0, noz:1}}),
  XI('4-digit numbers from 0, 1, 3, 5, 8 (repeats allowed)', 'Book', 'How many 4-digit numbers can be formed from 0, 1, 3, 5, 8 if repetition is allowed?',
    ['First place: 4 ways (not 0).', 'Each of the other 3 places: 5 ways.', '4 × 5 × 5 × 5 = 4 × 125', 'Answer: <b>500</b>'], {e:'4*5**3', v:500}, {s:{kind:'custom', set:'01358', r:4, rep:1, noz:1}}),
  XI('Find n: ⁿP₄ = 20 × ⁿP₂', 'Book', 'Find n if ⁿP₄ = 20 × ⁿP₂.',
    ['ⁿP₄ = n(n − 1)(n − 2)(n − 3) and ⁿP₂ = n(n − 1).', 'Cancel n(n − 1): (n − 2)(n − 3) = 20.', '20 = 5 × 4, so n − 2 = 5.', 'Answer: <b>n = 7</b>'], {e:'[n for n in range(4, 40) if perm(n,4) == 20*perm(n,2)][0]', v:7}),
  XI('Find r: ⁵Pᵣ = ⁶Pᵣ₋₁', 'Book', 'Find r if ⁵Pᵣ = ⁶Pᵣ₋₁.',
    ['5!/(5 − r)! = 6!/(7 − r)!.', 'Multiply out: (7 − r)(6 − r) = 6!/5! = 6.', '6 = 3 × 2, so 7 − r = 3.', 'Answer: <b>r = 4</b>'], {e:'[r for r in range(1, 6) if perm(5,r) == perm(6,r-1)][0]', v:4}),
  XI('Find n: ⁿP₂ = 90', 'Exam', 'If ⁿP₂ = 90, find n.', ['ⁿP₂ = n(n − 1) = 90.', '90 = 10 × 9.', 'Answer: <b>n = 10</b>'], {e:'[n for n in range(2, 40) if perm(n,2) == 90][0]', v:10}),
  XI('4 different posts from 10 applicants', 'Commerce', 'A firm has 4 different vacancies (manager, accountant, clerk, cashier) and 10 applicants, each fit for any post. In how many ways can the posts be filled, one person per post?',
    ['The posts are different, so order matters: ' + Pn(10, 4) + '.', '10 × 9 × 8 × 7', 'Answer: <b>5,040</b>'], {e:'perm(10,4)', v:5040},
    {s:{kind:'letters', n:10, r:4, rep:0}, biz:'If the 4 posts were identical ("4 trainees") the order would not matter and the answer would be ¹⁰C₄ = 210: 24 times fewer, because each group of 4 can be arranged in 4! = 24 ways.'}),
  XI('ATM PIN (repeats allowed)', 'Commerce', 'An ATM PIN has 4 digits (0–9) and digits may repeat, so 0000 is allowed. How many PINs are possible?',
    ['Each of the 4 places: 10 ways.', '10<sup>4</sup>', 'Answer: <b>10,000</b>'], {e:'10**4', v:10000},
    {s:{kind:'digits', n:10, r:4, rep:1, noz:0}, biz:'A thief who guesses blindly has a 1 in 10,000 chance; that is why the card is blocked after 3 wrong tries. A 6-digit OTP raises the count to 10,00,000.'}),
  XI('PIN with all digits different', 'Commerce', 'A bank asks for a 4-digit PIN with no digit repeated. How many such PINs exist?',
    ['No repeats and 0 is allowed anywhere (a code, not a number): ' + Pn(10, 4) + '.', '10 × 9 × 8 × 7', 'Answer: <b>5,040</b>'], {e:'perm(10,4)', v:5040},
    {s:{kind:'digits', n:10, r:4, rep:0, noz:0}, biz:'Forbidding repeats removes 10,000 − 5,040 = 4,960 PINs: a rule meant to make PINs "stronger" almost halves the choices.'}),
  XI('Shop window: 5 spots, 8 products', 'Commerce', 'A shop window has 5 display spots in a row and the shop has 8 different products. In how many ways can it fill the window?',
    ['Spots are in order (left to right), products are different, no repeats: ' + Pn(8, 5) + '.', '8 × 7 × 6 × 5 × 4', 'Answer: <b>6,720</b>'], {e:'perm(8,5)', v:6720},
    {s:{kind:'letters', n:8, r:5, rep:0}, biz:'Visual merchandisers test a few of these layouts, not all 6,720: counting shows why a rule ("best-seller at eye level") is needed.'}),
  XI('Prizes: 1st, 2nd, 3rd among 12 stalls', 'Exam', 'A trade fair gives a 1st, 2nd and 3rd prize to 3 of its 12 stalls. In how many ways can the prizes be given?',
    ['The prizes are different, so order matters: ' + Pn(12, 3) + '.', '12 × 11 × 10', 'Answer: <b>1,320</b>'], {e:'perm(12,3)', v:1320}),
  XI('4-letter words from HONEST', 'Exam', 'How many 4-letter words (with or without meaning) can be formed from the letters of HONEST, no letter repeated?',
    ['HONEST has 6 different letters; fill 4 places: ' + Pn(6, 4) + '.', '6 × 5 × 4 × 3', 'Answer: <b>360</b>'], {e:'perm(6,4)', v:360}, {s:{kind:'custom', set:'HONEST', r:4, rep:0}}),
  XI('Numbers between 6000 and 7000 from 1, 3, 5, 6, 8', 'Exam', 'How many numbers between 6000 and 7000 can be formed from the digits 1, 3, 5, 6, 8 with no digit repeated?',
    ['The number must start with 6: 1 way.', 'The other 3 places come from the 4 digits left (1, 3, 5, 8): ' + Pn(4, 3) + ' = 4 × 3 × 2.', 'Answer: <b>24</b>'], {e:'perm(4,3)', v:24}, {s:{kind:'custom', set:'1358', r:3, rep:0}})];
RF.perm = () => `
<section class="panel">${secHead('perm', 'A permutation is an arrangement: order matters. Fill the places one at a time; the pool shrinks if repeats are not allowed.')}
 ${bigIdea('r places from n different things, <b>no repetition</b>: ' + Pn('n', 'r') + ' = n(n − 1)(n − 2)… (r factors) = <b>n!/(n − r)!</b>. <b>With repetition</b>: every place has n choices, so <b>n<sup>r</sup></b>. A <b>number</b> cannot start with 0: fill that place first with n − 1 choices.')}
 ${sceneHtml('perm', 'places fill from the pool')}
 ${exHead}${xbox('perm', {items:PERM_ITEMS, gen:genOf('perm'), load:loadS('perm'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Different posts, different prizes', 'Manager, accountant, cashier: each post is different, so who gets which matters: use ⁿPᵣ. Identical posts are a selection (Section 5).'],
  ['PINs, OTPs, codes', 'Codes allow repeats (n<sup>r</sup>); "all digits different" uses ⁿPᵣ. A 4-digit PIN: 10,000 or 5,040.'],
  ['Shelves, windows, schedules', 'Which product goes in which spot, which ad in which slot, which speaker at which time: all arrangements.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'⁷P₃ =', opts:['210', '35', '343', '5,040'], a:0, why:'7 × 6 × 5 = 210 (three factors starting from 7).'})}
 ${tryM({q:'How many 2-digit numbers have two different digits?', opts:['81', '90', '72', '100'], a:0, why:'Tens: 9 ways (1–9); units: 9 ways (any digit except the tens digit, 0 allowed). 9 × 9 = 81.'})}
 ${drillBox('perm')}
 ${traps(['A number cannot start with 0, a code can. Read which one is asked.', 'ⁿPᵣ is for no repetition; with repetition it is n<sup>r</sup>.', 'Start with the restricted place, not the first place on the page.'])}</section>`;
AF.perm = () => sceneMount('perm');

/* =========================================================================================
   4 · IDENTICAL LETTERS & RESTRICTIONS (word arrangements)
   ========================================================================================= */
const VOW = 'AEIOU';
const cntOf = a => { const m = {}; for (const c of a) m[c] = (m[c] || 0) + 1; return m; };
const multi = a => fa(a.length) / Object.values(cntOf(a)).reduce((p, k) => p * fa(k), 1);   // arrangements of a multiset
const repTxt = a => Object.entries(cntOf(a)).filter(([, k]) => k > 1).map(([c, k]) => `${c}×${k}`).join(', ') || 'none';
const denTxt = a => Object.values(cntOf(a)).filter(k => k > 1).map(k => k + '!').join(' ') || '1';
const ovr = (n, a) => denTxt(a) === '1' ? `${n}!` : `${n}!/(${denTxt(a)})`;   // n!/(p! q! …), or just n! when nothing repeats
const splitW = w => { const a = w.split(''); return {a, v:a.filter(c => VOW.includes(c)), c:a.filter(c => !VOW.includes(c))}; };
function wordCount(s){
  const {a, v, c} = splitW(s.w), tog = v.length ? multi([...c, '#']) * multi(v) : multi(a);
  if (s.mode === 'begin'){ const i = a.indexOf(s.x); if (i < 0) return 0; const rest = a.slice(); rest.splice(i, 1); return multi(rest); }
  if (s.mode === 'together') return tog;
  if (s.mode === 'nottog') return multi(a) - tog;
  if (s.mode === 'apart') return v.length > c.length + 1 ? 0 : multi(c) * nC(c.length + 1, v.length) * multi(v);
  return multi(a); }
const BRUTE = {};
function wordBrute(s){
  const key = s.w + '|' + s.mode + '|' + s.x; if (key in BRUTE) return BRUTE[key];
  const a = s.w.split(''); if (a.length > 8) return (BRUTE[key] = null);
  let n = 0;
  const test = str => { if (s.mode === 'begin') return str[0] === s.x; if (s.mode === 'all') return true;
    const idx = [...str].map((ch, i) => VOW.includes(ch) ? i : -1).filter(i => i >= 0);
    const tog = !idx.length || idx[idx.length - 1] - idx[0] === idx.length - 1, apart = idx.every((x, k) => !k || x - idx[k - 1] > 1);
    return s.mode === 'together' ? tog : s.mode === 'nottog' ? !tog : apart; };
  const rec = (cur, rest) => { if (!rest.length){ if (test(cur)) n++; return; }
    const u = new Set(); rest.forEach((ch, i) => { if (u.has(ch)) return; u.add(ch); rec(cur + ch, rest.slice(0, i).concat(rest.slice(i + 1))); }); };
  rec('', a); return (BRUTE[key] = n); }
function restrDraw(s, t){
  const {a, v, c} = splitW(s.w), n = a.length, W = 520, H = 170, e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  /* final cell of each letter (index into the original word) */
  const ids = a.map((_, i) => i), isV = i => VOW.includes(a[i]); let fin = [], K = n;
  if (s.mode === 'all'){ const ord = []; ids.forEach(i => { if (!ord.includes(a[i])) ord.push(a[i]); }); fin = ord.flatMap(ch => ids.filter(i => a[i] === ch)); }
  else if (s.mode === 'begin'){ const j = a.indexOf(s.x); fin = j < 0 ? ids : [j, ...ids.filter(i => i !== j)]; }
  else if (s.mode === 'apart'){ K = 2 * c.length + 1; const cs = ids.filter(i => !isV(i)), vs = ids.filter(isV); fin = Array(K).fill(-1);
    cs.forEach((i, k) => { fin[2 * k + 1] = i; }); vs.forEach((i, k) => { if (2 * k < K) fin[2 * k] = i; }); }
  else fin = [...ids.filter(i => !isV(i)), ...ids.filter(isV)];
  const cell = {}; fin.forEach((i, k) => { if (i >= 0) cell[i] = k; });
  const st0 = Math.min(40, (W - 20) / n), st1 = Math.min(40, (W - 20) / K), w = Math.min(34, st0 - 4, st1 - 4);
  let g = '';
  if (s.mode === 'apart' && t > 0.7) for (let k = 0; k < K; k += 2) g += `<rect x="${(10 + k * st1).toFixed(1)}" y="${116}" width="${(st1 - 4).toFixed(1)}" height="4" rx="2" style="fill:var(--a3);opacity:.6"/>`;
  if ((s.mode === 'together' || s.mode === 'nottog') && v.length && t > 0.8){ const x0 = 10 + c.length * st1 - 3;
    g += `<rect x="${x0.toFixed(1)}" y="52" width="${(v.length * st1 + 2).toFixed(1)}" height="58" rx="10" style="fill:none;stroke:var(--a1);stroke-width:2;stroke-dasharray:5 3"/><text x="${(x0 + v.length * st1 / 2).toFixed(1)}" y="46" text-anchor="middle" style="fill:var(--a1)">1 block</text>`; }
  ids.forEach(i => { if (cell[i] == null) return; const x = (10 + i * st0) * (1 - e) + (10 + cell[i] * st1) * e;
    g += `<rect x="${x.toFixed(1)}" y="62" width="${w.toFixed(1)}" height="40" rx="8" style="fill:${isV(i) ? 'var(--a1)' : 'var(--a2)'}"/><text x="${(x + w / 2).toFixed(1)}" y="88" text-anchor="middle" style="fill:#fff;font-size:${w < 26 ? 13 : 16}px;font-weight:700">${a[i]}</text>`; });
  if (s.mode === 'all' && t > 0.8){ let k = 0; Object.entries(cntOf(a)).forEach(([ch, m]) => { if (m > 1) g += `<text x="${(10 + (k + m / 2) * st1 - 2).toFixed(1)}" y="${132}" text-anchor="middle" style="fill:var(--a3);font-weight:700">${ch}×${m}</text>`; k += m; }); }
  g += `<text x="10" y="22" style="fill:var(--muted)">orange = vowel, green = consonant</text>`;
  if (s.mode === 'apart' && t > 0.7) g += `<text x="10" y="${H - 14}" style="fill:var(--a3)">purple bars = the ${c.length + 1} gaps around the consonants</text>`;
  $('#restrG').innerHTML = SVG(W, H, g, 'letters moving into the pattern');
  const N = wordCount(s), all = multi(a), br = wordBrute(s), tg = v.length ? multi([...c, '#']) * multi(v) : all;
  let how = '';
  if (s.mode === 'all') how = `${n} letters, repeats: ${repTxt(a)}. ${ovr(n, a)} = ${fa(n) === all ? '' : `${N0(fa(n))}/${N0(fa(n) / all)} = `}<b>${N0(N)}</b>`;
  else if (s.mode === 'begin'){ const r = a.slice(); r.splice(a.indexOf(s.x), 1); how = `Fix ${s.x} in the first place, arrange the other ${n - 1} (repeats: ${repTxt(r)}): ${ovr(n - 1, r)} = <b>${N0(N)}</b>`; }
  else if (s.mode === 'together') how = v.length ? `Tie the ${v.length} vowel${v.length > 1 ? 's' : ''} into one block: ${c.length + 1} units → ${ovr(c.length + 1, c)} = ${N0(multi([...c, '#']))}; inside the block ${ovr(v.length, v)} = ${N0(multi(v))}; multiply: <b>${N0(N)}</b>` : 'No vowels: nothing to tie.';
  else if (s.mode === 'nottog') how = `All arrangements − vowels together = ${N0(all)} − ${N0(tg)} = <b>${N0(N)}</b>`;
  else how = v.length > c.length + 1 ? `${v.length} vowels but only ${c.length + 1} gaps: impossible, <b>0</b>` : `Consonants first: ${ovr(c.length, c)} = ${N0(multi(c))}; choose ${v.length} of the ${c.length + 1} gaps: ${Cn(c.length + 1, v.length)} = ${N0(nC(c.length + 1, v.length))}; vowels in them: ${ovr(v.length, v)} = ${N0(multi(v))}; multiply: <b>${N0(N)}</b>`;
  $('#restrR').innerHTML = `<div class="stats-row">${stat('arrangements', t >= 1 ? N0(N) : '…', 'a1')}${stat('all, no rule', N0(all))}${stat('checked by listing', br == null ? 'word too long' : t >= 1 ? N0(br) + (br === N ? ' ✓' : ' ✗') : '…', 'a2')}</div>
   <p style="margin:0">${how}</p>`;
}
SC.restr = {secs:4, reCtl:true,
  def:() => ({w:'COMMERCE', mode:'all', x:'C'}),
  fix:s => { s.w = String(s.w || 'A').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 13) || 'A'; if (!s.w.includes(s.x)) s.x = s.w[0]; },
  ctl:s => txtC(s, 'w', 'Word') + selC(s, 'mode', 'Rule', [['all', 'all arrangements'], ['begin', 'begins with a letter'], ['together', 'vowels together'], ['nottog', 'vowels NOT all together'], ['apart', 'no two vowels together']])
    + (s.mode === 'begin' ? selC(s, 'x', 'First letter', [...new Set(s.w.split(''))].map(ch => [ch, ch])) : ''),
  draw:restrDraw};
const RESTR_ITEMS = () => [
  XI('SUNDAY, beginning with S', 'Book', 'How many arrangements of the letters of SUNDAY begin with S?',
    ['Put S in the first place: 1 way.', 'Arrange the other 5 different letters: 5!.', 'Answer: <b>120</b>'], {e:'fact(5)', v:120}, {s:{w:'SUNDAY', mode:'begin', x:'S'}}),
  XI('COMMERCE: all arrangements', 'Book', 'Find the number of arrangements of the letters of COMMERCE.',
    ['8 letters; C, M and E each appear twice.', '8!/(2! 2! 2!) = 40,320/8', 'Answer: <b>5,040</b>'], {e:'F(fact(8), fact(2)**3)', v:5040}, {s:{w:'COMMERCE', mode:'all'}}),
  XI('MATHEMATICS: all arrangements', 'Book', 'Find the number of arrangements of the letters of MATHEMATICS.',
    ['11 letters: M, A and T each appear twice.', '11!/(2! 2! 2!) = 3,99,16,800/8', 'Answer: <b>49,89,600</b>'], {e:'F(fact(11), fact(2)**3)', v:4989600}, {s:{w:'MATHEMATICS', mode:'all'}}),
  XI('AGAIN: all arrangements', 'Book', 'How many arrangements of the letters of AGAIN are there?',
    ['5 letters, A twice.', '5!/2! = 120/2', 'Answer: <b>60</b>'], {e:'F(fact(5), fact(2))', v:60}, {s:{w:'AGAIN', mode:'all'}}),
  XI('FRAGILE: vowels together', 'Book', 'In how many arrangements of FRAGILE do the vowels come together?',
    ['Vowels A, I, E form one block; with F, R, G, L that is 5 units: 5!.', 'Inside the block the 3 vowels can be arranged in 3! ways.', '120 × 6', 'Answer: <b>720</b>'], {e:'fact(5)*fact(3)', v:720}, {s:{w:'FRAGILE', mode:'together'}}),
  XI('FRAGILE: vowels not all together', 'Book', 'In how many arrangements of FRAGILE are the vowels NOT all together?',
    ['All arrangements: 7! = 5,040.', 'Vowels together: 5! × 3! = 720.', 'Not together = all − together = 5,040 − 720.', 'Answer: <b>4,320</b>'], {e:'fact(7) - fact(5)*fact(3)', v:4320}, {s:{w:'FRAGILE', mode:'nottog'}}),
  XI('LAUGHTER: no two vowels together', 'Book', 'In how many arrangements of LAUGHTER are no two vowels together?',
    ['Consonants L, G, H, T, R first: 5! = 120 ways.', 'They leave 6 gaps ( _ L _ G _ H _ T _ R _ ). Choose 3 gaps: ' + Cn(6, 3) + ' = 20.', 'Arrange A, U, E in them: 3! = 6.', '120 × 20 × 6', 'Answer: <b>14,400</b>'], {e:'fact(5)*comb(6,3)*fact(3)', v:14400}, {s:{w:'LAUGHTER', mode:'apart'}}),
  XI('ASSASSINATION: all arrangements', 'Book', 'Find the number of arrangements of the letters of ASSASSINATION.',
    ['13 letters: A×3, S×4, I×2, N×2, T, O.', '13!/(3! 4! 2! 2!) = 6,22,70,20,800/576', 'Answer: <b>1,08,10,800</b>'], {e:'F(fact(13), fact(3)*fact(4)*fact(2)*fact(2))', v:10810800}, {s:{w:'ASSASSINATION', mode:'all'}}),
  XI('8 people around a round table', 'Book', 'In how many ways can 8 people sit around a round table?',
    ['In a circle there is no first seat: fix one person and arrange the other 7.', '(8 − 1)! = 7!', 'Answer: <b>5,040</b>'], {e:'fact(7)', v:5040}),
  XI('Necklace of 6 different beads', 'Exam', 'How many different necklaces can be made from 6 different beads?',
    ['Around a circle: (6 − 1)! = 120.', 'A necklace can be turned over, so clockwise and anticlockwise are the same: divide by 2.', 'Answer: <b>60</b>'], {e:'F(fact(5), 2)', v:60}),
  XI('Brand name: SUCCESS', 'Commerce', 'A start-up tests every arrangement of the letters of SUCCESS as a possible app name. How many arrangements are there?',
    ['7 letters: S×3, C×2, U, E.', '7!/(3! 2!) = 5,040/12', 'Answer: <b>420</b>'], {e:'F(fact(7), fact(3)*fact(2))', v:420},
    {s:{w:'SUCCESS', mode:'all'}, biz:'Repeated letters cut the count: SUCCESS has 420 arrangements, a 7-letter name with all letters different has 5,040.'}),
  XI('Shelf: 4 red, 3 blue, 2 green tins', 'Commerce', 'A grocer lines up 4 identical red tins, 3 identical blue tins and 2 identical green tins on a shelf. How many different-looking rows are possible?',
    ['9 tins; identical tins swapped give the same row.', '9!/(4! 3! 2!) = 3,62,880/288', 'Answer: <b>1,260</b>'], {e:'F(fact(9), fact(4)*fact(3)*fact(2))', v:1260},
    {s:{w:'RRRRBBBGG', mode:'all'}, biz:'R, B and G stand for the tins. Identical items divide out: what a shopper sees is a pattern of colours, not individual tins.'}),
  XI('5 speakers: CEO and CFO side by side, or apart', 'Commerce', 'Five speakers sit in a row on a stage, including the CEO and the CFO. In how many ways can they sit if (a) the CEO and CFO sit together (b) they do not sit together?',
    ['(a) Tie CEO + CFO into one unit: 4 units → 4! = 24; inside the unit 2! = 2: 24 × 2 = 48.', '(b) All 5! = 120 minus together: 120 − 48 = 72.', 'Answer: <b>(a) 48 (b) 72</b>'], {e:['fact(4)*fact(2)', 'fact(5)-fact(4)*fact(2)'], v:[48, 72]},
    {biz:'"Together" = tie them into one block; "not together" = everything minus together. The same two moves solve seating at meetings, product bundles kept side by side, and ads that must not run back to back.'}),
  XI('BAZAAR: all arrangements', 'Exam', 'How many arrangements of the letters of BAZAAR are there?',
    ['6 letters, A three times.', '6!/3! = 720/6', 'Answer: <b>120</b>'], {e:'F(fact(6), fact(3))', v:120}, {s:{w:'BAZAAR', mode:'all'}}),
  XI('Grid paths: 5 steps right, 6 steps up', 'Exam', 'On a street grid a courier goes 5 blocks east and 6 blocks north, always moving east or north. How many shortest routes are there?',
    ['Every route is a word of 5 R\'s and 6 U\'s, like RRUURUURUUR.', '11!/(5! 6!)', 'Answer: <b>462</b>'], {e:'F(fact(11), fact(5)*fact(6))', v:462}, {s:{w:'RRRRRUUUUUU', mode:'all'}}),
  XI('Numbers above 20,00,000 from 1, 2, 0, 2, 4, 2, 4', 'Exam', 'How many 7-digit numbers greater than 20,00,000 can be formed using all the digits 1, 2, 0, 2, 4, 2, 4?',
    ['The number must start with 2 or 4.', 'Start with 2: the rest 1, 0, 2, 2, 4, 4 → 6!/(2! 2!) = 180.', 'Start with 4: the rest 1, 2, 0, 2, 2, 4 → 6!/3! = 120.', '180 + 120', 'Answer: <b>300</b>'], {e:'F(fact(6), fact(2)*fact(2)) + F(fact(6), fact(3))', v:300})];
RF.restr = () => `
<section class="panel">${secHead('restr', 'Real problems come with rules: repeated letters, a fixed first letter, people who must sit together or apart.')}
 ${bigIdea('<b>Repeated items:</b> n!/(p! q! r! …), where p, q, r count each repeat. <b>Fixed place:</b> fix it, arrange the rest. <b>Together:</b> tie them into one block, arrange the blocks, then arrange inside the block. <b>Not together</b> = all − together. <b>No two together:</b> place the others first, then use the gaps. <b>Circle:</b> (n − 1)!.')}
 ${sceneHtml('restr', 'letters slide into the pattern')}
 ${exHead}${xbox('restr', {items:RESTR_ITEMS, gen:genOf('restr'), load:loadS('restr'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Seating and stage plans', 'Board members together, rivals apart, the chair at the head: the block and gap methods give the count before anyone draws a plan.'],
  ['Identical stock', 'Ten identical cola cans and five identical juice packs on a shelf give 15!/(10! 5!) = 3,003 colour patterns, not 15!.'],
  ['Round tables', 'At a round meeting table only the order around the table matters: 8 people sit in 7! ways, not 8!.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The number of arrangements of the letters of LEVEL is', opts:['30', '120', '60', '20'], a:0, why:'5 letters, L×2 and E×2: 5!/(2! 2!) = 120/4 = 30.'})}
 ${tryM({q:'"Vowels not together" is found by', opts:['all arrangements − vowels together', 'the gap method', 'vowels together × 2', 'all arrangements ÷ vowels together'], a:0, why:'"Not all together" = everything minus the together ones. The gap method answers a different question: no two vowels side by side.'})}
 ${drillBox('restr')}
 ${traps(['"Vowels not together" (all − together) and "no two vowels together" (gap method) are different questions with different answers.', 'Arrange inside the block too: forgetting × v! is the most common slip.', 'Divide only by the factorials of the letters that repeat, and use the counts of the letters that are left after you fix one.'])}</section>`;
AF.restr = () => sceneMount('restr');

/* =========================================================================================
   5 · COMBINATIONS (selections) with Pascal's triangle
   ========================================================================================= */
function subsets(n, r, cap = 60){ const L = 'ABCDEFGHIJKL'.slice(0, n).split(''), out = [];
  const rec = (st, cur) => { if (out.length >= cap) return; if (cur.length === r){ out.push(cur.join('')); return; } for (let i = st; i < n; i++) rec(i + 1, [...cur, L[i]]); };
  rec(0, []); return out; }
function combDraw(s, t){
  const n = s.n, r = s.r, W = 520, H = 312, dx = 38, X = (k, j) => 260 + (j - k / 2) * dx, Y = k => 22 + k * 22, vis = Math.floor(t * 13.5);
  let g = '';
  if (vis > n && n > 0){ [[n - 1, r - 1], [n - 1, r]].forEach(([k, j]) => { if (j >= 0 && j <= k) g += `<line x1="${X(k, j)}" y1="${Y(k) + 4}" x2="${X(n, r)}" y2="${Y(n) - 10}" style="stroke:var(--a2);stroke-width:2"/>`; }); }
  for (let k = 0; k <= 12 && k <= vis; k++) for (let j = 0; j <= k; j++){
    const tgt = k === n && j === r && vis > n, par = vis > n && k === n - 1 && (j === r - 1 || j === r);
    if (tgt || par) g += `<circle cx="${X(k, j)}" cy="${Y(k) - 4}" r="14" style="fill:${tgt ? 'var(--a1)' : 'var(--a2)'};opacity:.9"/>`;
    g += `<text x="${X(k, j)}" y="${Y(k)}" text-anchor="middle" style="fill:${tgt || par ? '#fff' : k === n ? 'var(--ink)' : 'var(--muted)'};font-size:${nC(k, j) > 99 ? 10 : 11}px;font-weight:${tgt ? 700 : 400}">${nC(k, j)}</text>`; }
  g += `<text x="8" y="${Y(n)}" style="fill:var(--accent);font-size:11px">${vis >= n ? 'row ' + n : ''}</text>`;
  $('#combG').innerHTML = SVG(W, H, g, "Pascal's triangle");
  const N = nC(n, r), L = N <= 60 ? subsets(n, r) : [];
  $('#combR').innerHTML = `<div class="stats-row">${stat(Cn(n, r), t >= 1 ? N0(N) : '…', 'a1')}${stat(`${Pn(n, r)} = ${Cn(n, r)} × ${r}!`, N0(nP(n, r)), 'acc')}${stat(`${Cn(n, n - r)} (same)`, N0(nC(n, n - r)), 'a3')}</div>
   <p class="note" style="margin:0">${n ? `Each number is the sum of the two above it: ${Cn(n - 1, r - 1)} + ${Cn(n - 1, r)} = ${N0(nC(n - 1, r - 1))} + ${N0(nC(n - 1, r))} = ${N0(N)}.` : 'Row 0 is just 1.'} Choosing the ${r} to take is the same as choosing the ${n - r} to leave.</p>
   ${t >= 1 && L.length ? `<div class="note" style="max-height:100px;overflow:auto;font-family:var(--f-mono)">The ${N} selections of ${r} from ${'ABCDEFGHIJKL'.slice(0, n).split('').join(', ')}: ${L.join(' · ') || '(the empty selection)'}</div>` : ''}`;
}
SC.comb = {secs:4, reCtl:true, def:() => ({n:5, r:2}), fix:s => { s.n = Math.max(1, Math.min(12, s.n)); s.r = Math.max(0, Math.min(s.n, s.r)); },
  ctl:s => rngC(s, 'n', 'n (row)', 1, 12) + rngC(s, 'r', 'r (choose)', 0, s.n), draw:combDraw};
const COMB_ITEMS = () => [
  XI('Choose 3 of 5 books', 'Book', 'In how many ways can a student choose 3 books out of 5 different books to take home?',
    ['Only which books, not their order: a selection.', Cn(5, 3) + ' = 5!/(3! 2!) = (5 × 4)/(2 × 1)', 'Answer: <b>10</b>'], {e:'comb(5,3)', v:10}, {s:{n:5, r:3}}),
  XI('Evaluate ¹⁷C₆', 'Book', 'Evaluate ¹⁷C₆.',
    [Cn(17, 6) + ' = (17 × 16 × 15 × 14 × 13 × 12)/(6 × 5 × 4 × 3 × 2 × 1)', '= 88,91,712/720', 'Answer: <b>12,376</b>'], {e:'comb(17,6)', v:12376}),
  XI('ⁿC₉ = ⁿC₁₅: find n', 'Book', 'If ⁿC₉ = ⁿC₁₅, find n.',
    ['ⁿCₓ = ⁿCᵧ with x ≠ y means x + y = n (taking x = leaving y).', 'n = 9 + 15', 'Answer: <b>n = 24</b>'], {e:'[n for n in range(15, 60) if comb(n,9) == comb(n,15)][0]', v:24}),
  XI('Chords and triangles from 7 points', 'Book', '7 points lie on a circle. How many (a) chords (b) triangles can be drawn using them?',
    ['A chord needs 2 points: ' + Cn(7, 2) + ' = 21.', 'A triangle needs 3 points (no 3 on a circle are in a line): ' + Cn(7, 3) + ' = 35.', 'Answer: <b>(a) 21 (b) 35</b>'], {e:['comb(7,2)', 'comb(7,3)'], v:[21, 35]}, {s:{n:7, r:2}}),
  XI('Diagonals of a hexagon', 'Book', 'How many diagonals does a hexagon have?',
    ['Any 2 of the 6 corners give a line: ' + Cn(6, 2) + ' = 15.', '6 of those lines are sides, not diagonals.', '15 − 6', 'Answer: <b>9</b>'], {e:'comb(6,2) - 6', v:9}, {s:{n:6, r:2}}),
  XI('⁸C₅ = ⁸C₃', 'Book', 'Show that ⁸C₅ = ⁸C₃ and find the value.',
    ['Choosing 5 to take = choosing the 3 to leave.', Cn(8, 3) + ' = (8 × 7 × 6)/(3 × 2 × 1)', 'Answer: <b>56</b>'], {e:'comb(8,5)', v:56}, {s:{n:8, r:5}}),
  XI("Pascal's rule: ¹⁰C₄ + ¹⁰C₃", 'Book', 'Find ¹⁰C₄ + ¹⁰C₃ using one combination.',
    ["ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ (Pascal's rule).", '¹⁰C₄ + ¹⁰C₃ = ¹¹C₄ = 210 + 120.', 'Answer: <b>330</b>'], {e:'comb(10,4) + comb(10,3)', v:330}, {s:{n:11, r:4}}),
  XI('3-member task force from 8 employees', 'Commerce', 'A manager picks a 3-member task force from 8 employees. How many task forces are possible?',
    ['Members have no ranks: a selection.', Cn(8, 3) + ' = (8 × 7 × 6)/6', 'Answer: <b>56</b>'], {e:'comb(8,3)', v:56},
    {s:{n:8, r:3}, biz:'With ranks (leader, deputy, member) it would be ⁸P₃ = 336: each team of 3 can be ranked in 3! = 6 ways.'}),
  XI('Buyer chooses 3 of 10 shirts', 'Commerce', 'An online buyer may pick any 3 of 10 shirts in a "3 for ₹999" offer. How many different baskets can she make?',
    ['A basket is a selection (the order of clicking does not matter).', Cn(10, 3) + ' = (10 × 9 × 8)/6', 'Answer: <b>120</b>'], {e:'comb(10,3)', v:120},
    {s:{n:10, r:3}, biz:'The shop cares how often each shirt is chosen, not the order of clicks: selection counts drive stock planning for bundle offers.'}),
  XI('Portfolio: 4 shares out of 12', 'Commerce', 'An investor will put equal money into 4 of 12 shortlisted shares. How many portfolios are possible?',
    ['Equal money, no ranking: a selection.', Cn(12, 4) + ' = (12 × 11 × 10 × 9)/24', 'Answer: <b>495</b>'], {e:'comb(12,4)', v:495},
    {s:{n:12, r:4}, biz:'Fund managers compare hundreds of possible portfolios; with 50 shares the count of 4-share portfolios is already 2,30,300.'}),
  XI('Inspector samples 5 items of 20', 'Commerce', 'A quality inspector tests 5 items picked from a crate of 20. How many different samples can she take?',
    ['A sample is a selection.', Cn(20, 5) + ' = (20 × 19 × 18 × 17 × 16)/120', 'Answer: <b>15,504</b>'], {e:'comb(20,5)', v:15504},
    {biz:'Every sample is equally likely when picked at random. That is what makes probability by counting (Section 9) work in quality control.'}),
  XI('ⁿC₂ = 55: find n', 'Exam', 'If ⁿC₂ = 55, find n.', ['n(n − 1)/2 = 55 ⇒ n(n − 1) = 110.', '110 = 11 × 10.', 'Answer: <b>n = 11</b>'], {e:'[n for n in range(2, 60) if comb(n,2) == 55][0]', v:11}),
  XI('¹²C₁₀', 'Exam', 'Evaluate ¹²C₁₀.', ['Use ⁿCᵣ = ⁿCₙ₋ᵣ: ¹²C₁₀ = ¹²C₂.', '(12 × 11)/2', 'Answer: <b>66</b>'], {e:'comb(12,10)', v:66}, {s:{n:12, r:10}}),
  XI('10 points, 4 in a line: lines and triangles', 'Exam', 'Of 10 points in a plane, 4 lie on one line and no other 3 are in a line. How many (a) straight lines (b) triangles do they give?',
    ['(a) ' + Cn(10, 2) + ' = 45 lines, but the ' + Cn(4, 2) + ' = 6 from the 4 collinear points are all one line: 45 − 6 + 1 = 40.', '(b) ' + Cn(10, 3) + ' = 120, minus the ' + Cn(4, 3) + ' = 4 "triangles" that are flat: 116.', 'Answer: <b>(a) 40 (b) 116</b>'], {e:['comb(10,2) - comb(4,2) + 1', 'comb(10,3) - comb(4,3)'], v:[40, 116]}),
  XI('4 cards, all from one suit', 'Exam', 'In how many ways can 4 cards all of the same suit be chosen from a pack of 52?',
    ['Choose the suit: 4 ways. Then 4 of its 13 cards: ' + Cn(13, 4) + ' = 715.', '4 × 715', 'Answer: <b>2,860</b>'], {e:'4*comb(13,4)', v:2860})];
RF.comb = () => `
<section class="panel">${secHead('comb', 'A combination is a selection: only WHO is chosen matters, not the order. Every selection of r can be arranged in r! ways, so ⁿCᵣ = ⁿPᵣ / r!.')}
 ${bigIdea(Cn('n', 'r') + ' = <b>n!/[r!(n − r)!]</b> = ' + Pn('n', 'r') + '/r!. Useful facts: ' + Cn('n', 'r') + ' = ' + Cn('n', 'n − r') + ' (taking r = leaving n − r), ' + Cn('n', '0') + ' = ' + Cn('n', 'n') + ' = 1, and Pascal\'s rule ' + Cn('n', 'r') + ' + ' + Cn('n', 'r − 1') + ' = ' + Cn('n + 1', 'r') + ': each number in the triangle is the sum of the two above it.')}
 ${sceneHtml('comb', "Pascal's triangle builds row by row")}
 ${exHead}${xbox('comb', {items:COMB_ITEMS, gen:genOf('comb'), load:loadS('comb'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Committees and teams', 'A board picks 3 of 8 directors for an audit committee: ⁸C₃ = 56 possible committees. No ranks, so no arrangement.'],
  ['Bundles and baskets', '"Any 3 for ₹999": ¹⁰C₃ = 120 baskets. The shop plans stock from selections, not orders.'],
  ['Samples for testing', 'A sample of 5 from a lot of 20 is one of ²⁰C₅ = 15,504 equally likely samples: the base of acceptance sampling.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'¹⁰C₈ =', opts:['45', '90', '1,80,000', '10'], a:0, why:'¹⁰C₈ = ¹⁰C₂ = (10 × 9)/2 = 45.'})}
 ${tryM({q:'In a meeting of 10 people everyone shakes hands with everyone once. The number of handshakes is', opts:['45', '90', '100', '20'], a:0, why:'A handshake is a pair (no order): ¹⁰C₂ = 45. 90 counts each handshake twice.'})}
 ${drillBox('comb')}
 ${traps(['Use ⁿCᵣ = ⁿCₙ₋ᵣ to keep numbers small: ²⁰C₁₈ = ²⁰C₂ = 190.', 'Handshakes, chords, teams, hands of cards: no order, so C, not P.', 'Diagonals = ⁿC₂ − n (take away the sides).'])}</section>`;
AF.comb = () => sceneMount('comb');

/* =========================================================================================
   6 · P OR C? Mixed problems: case tables + a sorting trainer
   ========================================================================================= */
const caseIn = (s, i) => s.cond === 'exactly' ? i === s.j : s.cond === 'atleast' ? i >= s.j : s.cond === 'atmost' ? i <= s.j : s.cond === 'both' ? i >= s.j && s.k - i >= s.j : true;
const caseRows = s => { const out = []; for (let i = Math.max(0, s.k - s.a); i <= Math.min(s.b, s.k); i++) out.push({i, v:nC(s.a, s.k - i) * nC(s.b, i), on:caseIn(s, i)}); return out; };
const caseCount = s => caseRows(s).filter(x => x.on).reduce((p, x) => p + x.v, 0);
function porcDraw(s, t){
  const R = caseRows(s), mx = Math.max(1, ...R.map(x => x.v)), W = 520, rh = 34, H = 30 + R.length * rh, f = Math.floor(t * (R.length + 0.5) + 1e-9);
  let g = `<text x="8" y="16" style="fill:var(--muted)">${s.lb} | ${s.la} | ways</text>`, run = 0;
  R.forEach((x, k) => { const y = 26 + k * rh, on = k < f, w = (x.v / mx) * 220;
    if (on && x.on) run += x.v;
    g += `<text x="8" y="${y + 20}" style="fill:${x.on ? 'var(--ink)' : 'var(--muted)'}">${x.i} ${s.lb}, ${s.k - x.i} ${s.la}</text>`
      + `<rect x="200" y="${y + 6}" width="${on ? Math.max(2, w).toFixed(1) : 0}" height="20" rx="4" style="fill:${x.on ? 'var(--a1)' : 'var(--line)'}"/>`
      + (on ? `<text x="${206 + Math.max(2, w)}" y="${y + 21}" style="fill:${x.on ? 'var(--ink)' : 'var(--muted)'};font-size:11px">${N0(x.v)}${x.on ? ' ✓' : ''}</text>` : ''); });
  $('#porcG').innerHTML = SVG(W, H, g, 'case table: one row per split');
  const used = R.filter(x => x.on), tot = caseCount(s), all = nC(s.a + s.b, s.k);
  const cw = {exactly:`exactly ${s.j}`, atleast:`at least ${s.j}`, atmost:`at most ${s.j}`, both:`at least ${s.j} from EACH group`, any:'any'}[s.cond];
  $('#porcR').innerHTML = `<p style="margin:0 0 6px">Choose <b>${s.k}</b> from ${s.a} ${s.la} and ${s.b} ${s.lb}, with <b>${cw}</b>${s.cond === 'both' ? '' : ' ' + s.lb}.</p>
   <div class="tablewrap"><table><thead><tr><th>${s.lb}</th><th>${s.la}</th><th>ways</th></tr></thead><tbody>${R.map((x, k) => `<tr style="${x.on ? '' : 'opacity:.45'}"><td>${x.i}</td><td>${s.k - x.i}</td><td>${Cn(s.b, x.i)} × ${Cn(s.a, s.k - x.i)} = ${k < f ? N0(x.v) : '…'}</td></tr>`).join('')}</tbody></table></div>
   <div class="stats-row">${stat('total', t >= 1 ? N0(tot) : '…', 'a1')}${stat('no condition: ' + Cn(s.a + s.b, s.k), N0(all))}</div>
   ${s.cond === 'atleast' && s.j === 1 ? `<p class="note" style="margin:0">Shortcut for "at least 1": all − none = ${N0(all)} − ${N0(nC(s.a, s.k))} = ${N0(all - nC(s.a, s.k))}.</p>` : ''}
   ${used.length ? '' : '<p class="note" style="margin:0">No split meets this condition: 0 ways.</p>'}`;
}
SC.porc = {secs:4, reCtl:true,
  def:() => ({a:9, b:4, k:7, cond:'exactly', j:3, la:'boys', lb:'girls'}),
  fix:s => { s.a = Math.max(1, Math.min(12, s.a)); s.b = Math.max(1, Math.min(12, s.b)); s.k = Math.max(1, Math.min(s.a + s.b, 12, s.k)); s.j = Math.max(0, Math.min(s.cond === 'both' ? Math.floor(s.k / 2) : Math.min(s.b, s.k), s.j)); },
  ctl:s => rngC(s, 'a', `${s.la} (group A)`, 1, 12) + rngC(s, 'b', `${s.lb} (group B)`, 1, 12) + rngC(s, 'k', 'choose k', 1, Math.min(12, s.a + s.b))
    + selC(s, 'cond', 'Condition on ' + s.lb, [['exactly', 'exactly j'], ['atleast', 'at least j'], ['atmost', 'at most j'], ['both', 'at least j from each group'], ['any', 'no condition']])
    + (s.cond === 'any' ? '' : rngC(s, 'j', 'j', 0, s.cond === 'both' ? Math.floor(s.k / 2) : Math.min(s.b, s.k))),
  draw:porcDraw};
const PORC_ITEMS = () => [
  XI('Committee of 7: exactly 3 girls', 'Book', 'A committee of 7 is formed from 9 boys and 4 girls. In how many ways if it has exactly 3 girls?',
    ['3 girls from 4: ' + Cn(4, 3) + ' = 4. 4 boys from 9: ' + Cn(9, 4) + ' = 126.', 'Girls AND boys: 4 × 126.', 'Answer: <b>504</b>'], {e:'comb(4,3)*comb(9,4)', v:504}, {s:{a:9, b:4, k:7, cond:'exactly', j:3, la:'boys', lb:'girls'}}),
  XI('Committee of 7: at least 3 girls', 'Book', 'From 9 boys and 4 girls, how many committees of 7 have at least 3 girls?',
    ['Split into cases: 3 girls or 4 girls.', '3 girls: ' + Cn(4, 3) + ' × ' + Cn(9, 4) + ' = 504. 4 girls: ' + Cn(4, 4) + ' × ' + Cn(9, 3) + ' = 84.', 'Cases are alternatives: add. 504 + 84', 'Answer: <b>588</b>'], {e:'comb(4,3)*comb(9,4) + comb(4,4)*comb(9,3)', v:588}, {s:{a:9, b:4, k:7, cond:'atleast', j:3, la:'boys', lb:'girls'}}),
  XI('Committee of 7: at most 3 girls', 'Book', 'From 9 boys and 4 girls, how many committees of 7 have at most 3 girls?',
    ['Cases 0, 1, 2, 3 girls.', '0: ' + Cn(9, 7) + ' = 36; 1: 4 × ' + Cn(9, 6) + ' = 336; 2: 6 × ' + Cn(9, 5) + ' = 756; 3: 4 × ' + Cn(9, 4) + ' = 504.', '36 + 336 + 756 + 504', 'Answer: <b>1,632</b>'], {e:'sum(comb(4,i)*comb(9,7-i) for i in range(0,4))', v:1632}, {s:{a:9, b:4, k:7, cond:'atmost', j:3, la:'boys', lb:'girls'}}),
  XI('DAUGHTER: words with 2 vowels and 3 consonants', 'Book', 'How many words (with or without meaning) of 2 vowels and 3 consonants can be made from the letters of DAUGHTER?',
    ['Vowels A, U, E: choose 2 → ' + Cn(3, 2) + ' = 3. Consonants D, G, H, T, R: choose 3 → ' + Cn(5, 3) + ' = 10.', 'Each choice of 5 letters can be arranged in 5! = 120 ways.', '3 × 10 × 120', 'Answer: <b>3,600</b>'], {e:'comb(3,2)*comb(5,3)*fact(5)', v:3600}, {s:{a:5, b:3, k:5, cond:'exactly', j:2, la:'consonants', lb:'vowels'}}),
  XI('Team of 4 that must include the manager', 'Book', 'From 10 employees a team of 4 is chosen. How many teams (a) always include the manager (b) never include the trainee?',
    ['(a) The manager is in: choose the other 3 from the remaining 9: ' + Cn(9, 3) + ' = 84.', '(b) Leave the trainee out: choose all 4 from the other 9: ' + Cn(9, 4) + ' = 126.', 'Answer: <b>(a) 84 (b) 126</b>'], {e:['comb(9,3)', 'comb(9,4)'], v:[84, 126]}, {s:{a:9, b:1, k:4, cond:'exactly', j:1, la:'others', lb:'manager'}}),
  XI('Committee or office-bearers?', 'Commerce', 'A club of 8 members chooses (a) a committee of 3 (b) a president, a secretary and a treasurer. How many ways for each?',
    ['(a) A committee is a selection: ' + Cn(8, 3) + ' = 56.', '(b) Different posts: an arrangement, ' + Pn(8, 3) + ' = 8 × 7 × 6 = 336.', 'Check: 56 × 3! = 336 (each committee can share out the 3 posts in 3! ways).', 'Answer: <b>(a) 56 (b) 336</b>'], {e:['comb(8,3)', 'perm(8,3)'], v:[56, 336]},
    {biz:'Same people, different question: if the roles differ, multiply the selection by r!. Read "committee" as C and "posts/positions/ranks" as P.'}),
  XI('Audit committee: at least 2 accountants', 'Commerce', 'An audit committee of 4 is chosen from 7 managers and 5 accountants. How many committees have at least 2 accountants?',
    ['Cases: 2, 3 or 4 accountants.', '2: ' + Cn(5, 2) + ' × ' + Cn(7, 2) + ' = 10 × 21 = 210; 3: ' + Cn(5, 3) + ' × ' + Cn(7, 1) + ' = 70; 4: ' + Cn(5, 4) + ' = 5.', '210 + 70 + 5', 'Answer: <b>285</b>'], {e:'sum(comb(5,i)*comb(7,4-i) for i in range(2,5))', v:285},
    {s:{a:7, b:5, k:4, cond:'atleast', j:2, la:'managers', lb:'accountants'}, biz:'Company rules often say "at least two members must be finance experts". The case table counts exactly the committees that follow the rule.'}),
  XI('QC sample with at most 1 defective', 'Commerce', 'A box has 9 good and 2 defective items. A sample of 5 is drawn. In how many samples is at most 1 item defective?',
    ['0 defective: ' + Cn(9, 5) + ' = 126.', '1 defective: ' + Cn(2, 1) + ' × ' + Cn(9, 4) + ' = 2 × 126 = 252.', '126 + 252', 'Answer: <b>378</b> (out of ' + Cn(11, 5) + ' = 462 samples)'], {e:'comb(9,5) + comb(2,1)*comb(9,4)', v:378},
    {s:{a:9, b:2, k:5, cond:'atmost', j:1, la:'good', lb:'defective'}, biz:'378/462 ≈ 0.82 of all samples show at most one defect. Divide a count by the total and you have a probability: Section 9 does exactly this.'}),
  XI('Sales team: 2 men and 2 women', 'Commerce', 'A sales team of 4 must have 2 men and 2 women, chosen from 6 men and 4 women. How many teams are possible?',
    ['Men: ' + Cn(6, 2) + ' = 15. Women: ' + Cn(4, 2) + ' = 6.', '15 × 6', 'Answer: <b>90</b>'], {e:'comb(6,2)*comb(4,2)', v:90}, {s:{a:6, b:4, k:4, cond:'exactly', j:2, la:'men', lb:'women'}, biz:'Balanced teams are counted group by group and multiplied: the same move as "2 vowels and 3 consonants".'}),
  XI('Shortlist with at least one trainee', 'Commerce', 'From 6 senior and 4 trainee auditors, 3 are sent to a client. In how many ways can at least one trainee be included?',
    ['Shortcut: all selections − selections with no trainee.', Cn(10, 3) + ' − ' + Cn(6, 3) + ' = 120 − 20.', 'Answer: <b>100</b>'], {e:'comb(10,3) - comb(6,3)', v:100}, {s:{a:6, b:4, k:3, cond:'atleast', j:1, la:'seniors', lb:'trainees'}, biz:'Firms often require a trainee on every client visit so juniors learn on the job. "All − none" counts the allowed teams in one line.'}),
  XI('Question paper: at least 3 from each part', 'Exam', 'A paper has Part A with 5 questions and Part B with 6. A student must answer 7, with at least 3 from each part. In how many ways?',
    ['Possible splits (B, A): (3, 4) and (4, 3).', '(3, 4): ' + Cn(6, 3) + ' × ' + Cn(5, 4) + ' = 20 × 5 = 100. (4, 3): ' + Cn(6, 4) + ' × ' + Cn(5, 3) + ' = 15 × 10 = 150.', '100 + 150', 'Answer: <b>250</b>'], {e:'comb(6,3)*comb(5,4) + comb(6,4)*comb(5,3)', v:250}, {s:{a:5, b:6, k:7, cond:'both', j:3, la:'Part A', lb:'Part B'}}),
  XI('Basketball: team of 5, then positions', 'Exam', 'From 9 players, (a) how many teams of 5 can be chosen? (b) In how many ways can 5 different positions be filled?',
    ['(a) ' + Cn(9, 5) + ' = 126 (selection).', '(b) ' + Pn(9, 5) + ' = 9 × 8 × 7 × 6 × 5 = 15,120 (arrangement).', 'Answer: <b>(a) 126 (b) 15,120</b>'], {e:['comb(9,5)', 'perm(9,5)'], v:[126, 15120]}),
  XI('Captain and vice-captain from 11', 'Exam', 'In how many ways can a captain and a vice-captain be chosen from 11 players?',
    ['Two different roles: order matters.', Pn(11, 2) + ' = 11 × 10', 'Answer: <b>110</b>'], {e:'perm(11,2)', v:110})];
const PORC_SORT = [
  ['A president, a secretary and a treasurer are chosen from 12 members.', 0, 'Three different posts: who gets which matters.'],
  ['A committee of 3 is chosen from 12 members.', 1, 'A committee has no ranks: only who is in it.'],
  ['How many 4-digit ATM PINs are possible?', 3, 'A digit can repeat: 10 × 10 × 10 × 10.'],
  ['Handshakes when 10 people meet.', 1, 'A handshake is a pair: A–B is the same as B–A.'],
  ['Gold, silver and bronze among 8 runners.', 0, 'The medals are different.'],
  ['A hand of 5 cards from a pack of 52.', 1, 'The order in which you receive cards does not change the hand.'],
  ['3-letter codes from A–Z where letters may repeat.', 3, '26 × 26 × 26.'],
  ['Diagonals of an octagon.', 1, 'Pairs of corners (minus the sides).'],
  ['Seating 6 guests on 6 chairs in a row.', 0, 'Each seat is a different place: 6!.'],
  ['Choosing 4 shares out of 15 for an equal-money portfolio.', 1, 'Equal money: no order.'],
  ['Each of 5 customers gives a shop 1 to 5 stars: how many lists of ratings?', 3, 'Each customer independently has 5 choices: 5⁵.'],
  ['4-letter words with 2 vowels and 2 consonants from 5 vowels and 6 consonants.', 2, '⁵C₂ × ⁶C₂, then arrange the 4 letters: × 4!.'],
  ['Choose 3 men and 2 women and seat them in a row.', 2, 'Select from each group, then arrange the 5 chosen people: × 5!.'],
  ['Ranking 4 of 10 products as 1st to 4th in a survey.', 0, 'Ranks are positions.'],
  ['Selecting 11 players from a squad of 15.', 1, 'Only who plays.'],
  ['Outcomes of rolling 3 dice (first, second, third).', 3, 'Each die: 6 faces, repeats allowed: 6³.'],
  ['Choose 2 of 6 analysts and 2 of 5 clerks, then give the 4 of them 4 different desks.', 2, 'Select from groups, then arrange.'],
  ['Number of different 6-digit OTPs.', 3, 'Digits repeat: 10⁶.']];
const PCO = ['Arrange: ⁿPᵣ (order matters)', 'Select: ⁿCᵣ (order does not matter)', 'Select from groups, then arrange', 'Repetition allowed: nʳ'];
function sortMount(){
  const box = $('#porcSort'); if (!box) return;
  let sc = 0, tot = 0, st = 0, k = 0; const ord = shuffle(PORC_SORT.slice());
  const show = () => { const [q, a, why] = ord[k % ord.length];
    box.innerHTML = `<div class="tq"><b>${q}</b></div><div>${PCO.map((o, i) => `<button class="btn qopt" data-so="${i}">${o}</button>`).join('')}</div><div class="sfb" aria-live="polite"></div>
     <div class="stats-row">${stat('score', sc + ' / ' + tot)}${stat('streak', st, 'a2')}</div>`;
    $$('[data-so]', box).forEach(b => b.onclick = () => { if (box.dataset.done === '1') return; box.dataset.done = '1'; const i = +b.dataset.so; tot++;
      if (i === a){ sc++; st++; b.classList.add('right'); } else { st = 0; b.classList.add('wrong'); $(`[data-so="${a}"]`, box).classList.add('right'); }
      $('.sfb', box).innerHTML = `<div class="${i === a ? 'tip' : 'trap'}"><b>${i === a ? 'Yes!' : 'Not quite: ' + PCO[a] + '.'}</b> ${why} <button class="btn small primary" data-snext>Next situation →</button></div>`;
      $$('.stat b', box)[0].textContent = sc + ' / ' + tot; $$('.stat b', box)[1].textContent = st;
      $('[data-snext]', box).onclick = () => { k++; box.dataset.done = '0'; show(); }; }); };
  box.dataset.done = '0'; show(); }
RF.porc = () => `
<section class="panel">${secHead('porc', 'Most exam questions mix the tools: split into cases, select from each group, then arrange if order matters.')}
 ${bigIdea('Ask two questions. <b>1. Does order matter?</b> Posts, ranks, seats, words, numbers → P. Teams, committees, samples, hands → C. <b>2. Is there a condition?</b> "Exactly" = one case. "At least / at most" = add the cases (or use <b>all − the opposite</b>). Inside a case: select from each group and <b>multiply</b>.')}
 ${sceneHtml('porc', 'the case table fills row by row')}
 ${exHead}${xbox('porc', {items:PORC_ITEMS, gen:genOf('porc'), load:loadS('porc'), label:'Examples', preGen:3})}
</section>
<section class="panel"><h3>Which tool? Sorting trainer</h3><p class="note">Read the situation and pick the counting tool. Explanation after each.</p><div id="porcSort"></div></section>
${bizPanel([['Board and committee rules', '"At least 2 independent directors" or "at most 1 family member": a case table counts the allowed boards.'],
  ['Hiring with roles', 'Selecting 3 of 8 candidates is C; giving them 3 different jobs multiplies by 3!.'],
  ['Acceptance sampling', '"At most 1 defective in a sample of 5": add the 0-defective and 1-defective cases. Divide by all samples to get the chance of accepting.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'A committee of 3 from 5 men and 4 women with exactly 1 woman can be chosen in', opts:['40', '84', '10', '60'], a:0, why:'⁴C₁ × ⁵C₂ = 4 × 10 = 40.'})}
 ${tryM({q:'"At least one woman" in a committee of 3 from 5 men and 4 women:', opts:['⁹C₃ − ⁵C₃ = 74', '⁴C₁ × ⁸C₂ = 112', '⁹C₃ = 84', '⁴C₃ = 4'], a:0, why:'All − none: 84 − 10 = 74. ⁴C₁ × ⁸C₂ counts some committees more than once.'})}
 ${drillBox('porc')}
 ${traps(['"At least one": never write ⁴C₁ × ⁸C₂ (it double counts). Use all − none.', 'Cases are alternatives: add them. Inside a case the groups are stages: multiply.', 'After choosing letters/people, arrange them only if the question is about words, numbers, seats or posts.'])}</section>`;
AF.porc = () => { sceneMount('porc'); sortMount(); };

/* =========================================================================================
   7 · SAMPLE SPACE & EVENTS
   ========================================================================================= */
const coinsOut = m => Array.from({length:2 ** m}, (_, i) => Array.from({length:m}, (_, k) => (i >> (m - 1 - k)) & 1 ? 'T' : 'H').join(''));
const CARDS = [].concat(...[0, 1, 2, 3].map(s => Array.from({length:13}, (_, r) => ({r:r + 1, s}))));
const SUIT = ['♠', '♥', '♦', '♣'], RANK = r => ({1:'A', 11:'J', 12:'Q', 13:'K'})[r] || String(r);
const coinM = s => ({coin1:1, coins2:2, coins3:3})[s.x] || 0;
const SPE = {
  coin:[['heads', 'exactly v heads', 1], ['atleast', 'at least v heads', 1], ['atmost', 'at most v heads', 1], ['first', 'first coin shows a head', 0]],
  die:[['even', 'an even number', 0], ['prime', 'a prime number', 0], ['gt', 'a number greater than v', 1], ['eq', 'the number v', 1], ['mult', 'a multiple of v', 1]],
  dice2:[['sum', 'sum = v', 1], ['sumge', 'sum ≥ v', 1], ['sumle', 'sum ≤ v', 1], ['double', 'a doublet (both dice the same)', 0], ['prime', 'the sum is prime', 0], ['pm', 'product is a multiple of v', 1], ['first', 'first die shows v', 1], ['diff', 'difference of the numbers = v', 1]],
  card:[['king', 'a king', 0], ['heart', 'a heart', 0], ['face', 'a face card (J, Q, K)', 0], ['red', 'a red card', 0], ['kingheart', 'a king or a heart', 0], ['neither', 'neither a king nor a heart', 0], ['ace', 'an ace', 0], ['number', 'a number card 2–10', 0], ['redface', 'a red face card', 0], ['blackface', 'a black face card', 0]]};
const spKind = s => coinM(s) ? 'coin' : s.x;
const spRange = s => { const m = coinM(s); if (m) return [0, m];
  return s.x === 'die' ? (s.e === 'gt' ? [0, 6] : [1, 6]) : s.x === 'dice2' ? ({sum:[2, 12], sumge:[2, 12], sumle:[2, 12], pm:[1, 12], first:[1, 6], diff:[0, 5]})[s.e] || [1, 6] : [0, 0]; };
const spOut = s => s.x === 'die' ? [1, 2, 3, 4, 5, 6] : s.x === 'dice2' ? [].concat(...[1, 2, 3, 4, 5, 6].map(a => [1, 2, 3, 4, 5, 6].map(b => [a, b]))) : s.x === 'card' ? CARDS : coinsOut(coinM(s));
function spPred(s){ const v = +s.v;
  if (coinM(s)){ const h = o => o.split('').filter(c => c === 'H').length; return {heads:o => h(o) === v, atleast:o => h(o) >= v, atmost:o => h(o) <= v, first:o => o[0] === 'H'}[s.e]; }
  if (s.x === 'die') return {even:o => o % 2 === 0, prime:o => [2, 3, 5].includes(o), gt:o => o > v, eq:o => o === v, mult:o => o % v === 0}[s.e];
  if (s.x === 'dice2'){ const P = [2, 3, 5, 7, 11]; return {sum:([a, b]) => a + b === v, sumge:([a, b]) => a + b >= v, sumle:([a, b]) => a + b <= v, double:([a, b]) => a === b, prime:([a, b]) => P.includes(a + b), pm:([a, b]) => (a * b) % v === 0, first:([a]) => a === v, diff:([a, b]) => Math.abs(a - b) === v}[s.e]; }
  const red = c => c.s === 1 || c.s === 2, face = c => c.r >= 11;
  return {king:c => c.r === 13, heart:c => c.s === 1, face, red, kingheart:c => c.r === 13 || c.s === 1, neither:c => c.r !== 13 && c.s !== 1, ace:c => c.r === 1, number:c => c.r >= 2 && c.r <= 10, redface:c => red(c) && face(c), blackface:c => !red(c) && face(c)}[s.e]; }
const spaceCount = s => { const O = spOut(s), f = spPred(s); return {n:O.length, m:O.filter(f).length}; };
const spLabel = s => (SPE[spKind(s)].find(x => x[0] === s.e) || ['', ''])[1].replace(/\bv\b/, s.v);
const SPX = [['coin1', 'Toss 1 coin'], ['coins2', 'Toss 2 coins'], ['coins3', 'Toss 3 coins'], ['die', 'Throw 1 die'], ['dice2', 'Throw 2 dice'], ['card', 'Draw 1 card (52)']];
function spaceDraw(s, t){
  const O = spOut(s), f = spPred(s), n = O.length, seen = Math.floor(t * (n + 1) + 1e-9), W = 520; let g = '', H, hit = 0;
  const cellAt = (x, y, w, h, txt, k, col) => { const chk = k < seen, ok = chk && f(O[k]); if (ok) hit++;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" style="fill:${ok ? 'var(--a1)' : chk ? 'var(--paper)' : 'none'};stroke:${ok ? 'var(--a1)' : 'var(--line)'}"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" style="fill:${ok ? '#fff' : col || 'var(--ink)'};font-size:${w < 40 ? 10 : 12}px">${txt}</text>`; };
  if (s.x === 'dice2'){ H = 300; const cw = 62, ch = 38, x0 = 100, y0 = 40;
    g += `<text x="${x0 + 3 * cw}" y="16" text-anchor="middle" style="fill:var(--muted)">second die →</text><text x="8" y="${y0 + 3 * ch}" style="fill:var(--muted)">first die ↓</text>`;
    for (let k = 1; k <= 6; k++) g += `<text x="${x0 + (k - 0.5) * cw}" y="34" text-anchor="middle" style="fill:var(--muted)">${k}</text><text x="${x0 - 12}" y="${y0 + (k - 0.5) * ch + 4}" text-anchor="middle" style="fill:var(--muted)">${k}</text>`;
    O.forEach(([a, b], k) => { g += cellAt(x0 + (b - 1) * cw + 2, y0 + (a - 1) * ch + 2, cw - 4, ch - 4, `(${a}, ${b})`, k); }); }
  else if (s.x === 'card'){ H = 200; const cw = 38, ch = 40;
    O.forEach((c, k) => { g += cellAt(8 + (c.r - 1) * cw + 1, 14 + c.s * (ch + 4), cw - 3, ch, RANK(c.r) + SUIT[c.s], k, c.s === 1 || c.s === 2 ? 'var(--neg)' : 'var(--ink)'); }); }
  else { H = 120; const cw = Math.min(70, (W - 16) / n - 6);
    O.forEach((o, k) => { g += cellAt(8 + k * (cw + 6), 30, cw, 50, o, k); }); }
  $('#spaceG').innerHTML = SVG(W, H, g, 'sample space: favourable outcomes light up');
  const {m} = spaceCount(s), done = t >= 1;
  $('#spaceR').innerHTML = `<p style="margin:0 0 6px">Event E: <b>${spLabel(s)}</b></p>
   <div class="stats-row">${stat('n(S) outcomes', n)}${stat('n(E) favourable', done ? m : hit + '…', 'a1')}${stat('P(E) = n(E)/n(S)', done ? `${m}/${n} = ${Q(m, n)}` : '…', 'acc')}</div>
   <div class="stats-row">${stat("P(not E)", done ? Q(n - m, n) : '…', 'a3')}${stat('odds in favour', done ? `${m} : ${n - m}` : '…', 'a2')}</div>`;
}
SC.space = {secs:5, reCtl:true,
  def:() => ({x:'dice2', e:'sum', v:7}),
  fix:s => { const L = SPE[spKind(s)]; if (!L.some(x => x[0] === s.e)) s.e = L[0][0]; const [lo, hi] = spRange(s); s.v = Math.max(lo, Math.min(hi, +s.v || lo)); },
  ctl:s => { const L = SPE[spKind(s)], ev = L.find(x => x[0] === s.e), [lo, hi] = spRange(s);
    return selC(s, 'x', 'Experiment', SPX) + selC(s, 'e', 'Event', L.map(([k, l]) => [k, l])) + (ev && ev[2] ? rngC(s, 'v', 'v', lo, hi) : ''); },
  draw:spaceDraw};
const SPACE_ITEMS = () => [
  XI('Die: a prime number', 'Book', 'A die is thrown. Find the probability of getting a prime number.',
    ['S = {1, 2, 3, 4, 5, 6}, n(S) = 6.', 'E = {2, 3, 5}, n(E) = 3 (1 is not prime).', 'P(E) = 3/6', 'Answer: <b>1/2</b>'], {e:'F(3,6)', v:'1/2'}, {s:{x:'die', e:'prime'}}),
  XI('Two dice: sum 7', 'Book', 'Two dice are thrown. Find the probability that the sum is 7.',
    ['n(S) = 6 × 6 = 36 ordered pairs.', 'E = {(1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1)}, n(E) = 6.', 'P = 6/36', 'Answer: <b>1/6</b>'], {e:'F(6,36)', v:'1/6'}, {s:{x:'dice2', e:'sum', v:7}}),
  XI('Two dice: a doublet', 'Book', 'Two dice are thrown. Find the probability of a doublet (both show the same number).',
    ['n(S) = 36.', 'Doublets: (1, 1), (2, 2), …, (6, 6): 6 outcomes.', 'P = 6/36', 'Answer: <b>1/6</b>'], {e:'F(6,36)', v:'1/6'}, {s:{x:'dice2', e:'double'}}),
  XI('Card: neither a king nor a heart', 'Book', 'A card is drawn from a well-shuffled pack of 52. Find the probability that it is neither a king nor a heart.',
    ['Kings or hearts: 4 + 13 − 1 = 16 (the king of hearts is counted once).', 'Neither: 52 − 16 = 36.', 'P = 36/52', 'Answer: <b>9/13</b>'], {e:'F(52-16, 52)', v:'9/13'}, {s:{x:'card', e:'neither'}}),
  XI('Card: a face card', 'Book', 'A card is drawn from a pack of 52. Find the probability of a face card (J, Q, K).',
    ['Face cards: 3 in each of 4 suits = 12.', 'P = 12/52', 'Answer: <b>3/13</b>'], {e:'F(12,52)', v:'3/13'}, {s:{x:'card', e:'face'}}),
  XI('Three coins: at least 2 heads', 'Book', 'Three coins are tossed. Find the probability of at least 2 heads.',
    ['S = {HHH, HHT, HTH, HTT, THH, THT, TTH, TTT}, n(S) = 8.', 'At least 2 heads: HHH, HHT, HTH, THH → 4.', 'P = 4/8', 'Answer: <b>1/2</b>'], {e:'F(4,8)', v:'1/2'}, {s:{x:'coins3', e:'atleast', v:2}}),
  XI('Three coins: exactly 1 head', 'Book', 'Three coins are tossed. Find the probability of exactly one head.',
    ['n(S) = 2 × 2 × 2 = 8.', 'Exactly one head: HTT, THT, TTH → 3.', 'Answer: <b>3/8</b>'], {e:'F(3,8)', v:'3/8'}, {s:{x:'coins3', e:'heads', v:1}}),
  XI('Die: a multiple of 3', 'Book', 'A die is thrown. Find the probability of a multiple of 3.',
    ['E = {3, 6}, n(E) = 2; n(S) = 6.', 'P = 2/6', 'Answer: <b>1/3</b>'], {e:'F(2,6)', v:'1/3'}, {s:{x:'die', e:'mult', v:3}}),
  XI('Two dice: the sum is prime', 'Exam', 'Two dice are thrown. Find the probability that the sum is a prime number.',
    ['Prime sums: 2, 3, 5, 7, 11.', 'Ways: sum 2 → 1, sum 3 → 2, sum 5 → 4, sum 7 → 6, sum 11 → 2; total 15.', 'P = 15/36', 'Answer: <b>5/12</b>'], {e:'F(1+2+4+6+2, 36)', v:'5/12'}, {s:{x:'dice2', e:'prime'}}),
  XI('Two dice: difference 2', 'Exam', 'Two dice are thrown. Find the probability that the numbers differ by 2.',
    ['Pairs: (1, 3), (2, 4), (3, 5), (4, 6) and the reverses (3, 1), (4, 2), (5, 3), (6, 4): 8.', 'P = 8/36', 'Answer: <b>2/9</b>'], {e:'F(8,36)', v:'2/9'}, {s:{x:'dice2', e:'diff', v:2}}),
  XI('Card: a red face card', 'Exam', 'A card is drawn from a pack of 52. Find the probability of a red face card.',
    ['Red suits: hearts and diamonds; each has J, Q, K: 6 cards.', 'P = 6/52', 'Answer: <b>3/26</b>'], {e:'F(6,52)', v:'3/26'}, {s:{x:'card', e:'redface'}}),
  XI('A sure event with two dice', 'Exam', 'Two dice are thrown. Which is a sure event: "sum < 12" or "sum ≤ 12"? Find P(sum ≤ 12).',
    ['Every sum is between 2 and 12, so all 36 outcomes have sum ≤ 12: P = 36/36 = 1, a sure event.', '"Sum < 12" leaves out (6, 6): P = 35/36, NOT sure. (Book slip: the check-your-progress set in Ch 9 calls "sum less than 12" a sure event; it should read "sum ≤ 12".)', 'Answer: <b>1</b>'], {e:'F(36,36)', v:'1'}, {s:{x:'dice2', e:'sumle', v:12}}),
  XI('Survey of 3 customers: exactly 2 say yes', 'Commerce', 'Three customers are asked "Would you buy again?" and each is equally likely to say yes or no. What is the probability that exactly 2 say yes?',
    ['Write each answer as H (yes) or T (no): 8 equally likely lists.', 'Exactly 2 yes: HHT, HTH, THH → 3.', 'Answer: <b>3/8</b>'], {e:'F(3,8)', v:'3/8'},
    {s:{x:'coins3', e:'heads', v:2}, biz:'Real customers are not 50–50; Section 11 handles any probability p. But listing the sample space is always the first step of a survey model.'}),
  XI('Festival offer: dice product a multiple of 4', 'Commerce', 'At a festival sale a customer rolls two dice and gets a free gift if the product of the numbers is a multiple of 4. What is the chance of a gift?',
    ['If either die shows 4: 6 + 6 − 1 = 11 outcomes.', 'Otherwise both must be even from {2, 6}: (2, 2), (2, 6), (6, 2), (6, 6) → 4.', 'n(E) = 15, P = 15/36', 'Answer: <b>5/12</b>'], {e:'F(15,36)', v:'5/12'},
    {s:{x:'dice2', e:'pm', v:4}, biz:'Shops price such offers from the probability: with 5/12 of customers winning, a ₹120 gift costs about ₹50 per customer who plays.'}),
  XI('Card draw: gift for a king or a heart', 'Commerce', 'A store lets each customer draw one card from a full pack; a king or a heart wins a voucher. Find the probability of winning.',
    ['Hearts 13 + kings 4 − king of hearts 1 = 16.', 'P = 16/52', 'Answer: <b>4/13</b>'], {e:'F(16,52)', v:'4/13'},
    {s:{x:'card', e:'kingheart'}, biz:'"King or heart" overlaps at one card. Adding 13 + 4 = 17 would overstate the cost of the offer: the addition rule in Section 10 fixes it.'}),
  XI('Discount slab by a die: 5 or 6', 'Commerce', 'A shop rolls a die at the billing counter: 5 or 6 gives 20% off. What fraction of customers get the discount in the long run?',
    ['E = {5, 6}: a number greater than 4.', 'P = 2/6', 'Answer: <b>1/3</b>'], {e:'F(2,6)', v:'1/3'}, {s:{x:'die', e:'gt', v:4}, biz:'About one bill in three gets 20% off, so the average discount is 20% × 1/3 ≈ 6.7% of sales: an expected value (Section 13).'})];
RF.space = () => `
<section class="panel">${secHead('space', 'Probability starts with a list: the sample space S of all outcomes. An event is a part of that list.')}
 ${bigIdea('When all outcomes are <b>equally likely</b>, <b>P(E) = n(E)/n(S)</b>. So 0 ≤ P(E) ≤ 1, P(sure event) = 1, P(impossible event) = 0, and <b>P(not E) = 1 − P(E)</b>. Two dice give 6 × 6 = 36 <b>ordered</b> pairs: (1, 2) and (2, 1) are different outcomes.')}
 ${sceneHtml('space', 'the outcomes are checked one by one')}
 ${exHead}${xbox('space', {items:SPACE_ITEMS, gen:genOf('space'), load:loadS('space'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Lucky draws and offers', 'A shop that knows P(win) knows the cost of an offer before it starts: 1,000 players × 5/12 × ₹120 gift ≈ ₹50,000.'],
  ['Survey outcomes', 'Yes/No answers from 3 customers make 8 lists. Listing S first stops you from missing cases like "THH".'],
  ['Cards as categories', 'A pack is a small population with categories (suits, face cards). Customers by city and by age work the same way: count the overlap once.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Two coins are tossed. P(at least one head) =', opts:['3/4', '1/2', '1/4', '2/3'], a:0, why:'S = {HH, HT, TH, TT}; at least one head in 3 of the 4.'})}
 ${tryM({q:'Two dice are thrown. P(sum = 13) =', opts:['0', '1/36', '1/12', '1'], a:0, why:'The largest sum is 12: an impossible event.'})}
 ${drillBox('space')}
 ${traps(['Two dice give 36 outcomes, not 21 or 11: the dice are different (first and second).', 'A pack has 52 cards: 26 red, 26 black, 12 face cards, 4 aces. Ace is not a face card.', 'P(E) can never be above 1 or below 0: if it is, a count is wrong.'])}</section>`;
AF.space = () => sceneMount('space');

/* =========================================================================================
   8 · EXPERIMENTS & RELATIVE FREQUENCY (simulation)
   ========================================================================================= */
const FRX = [['coinH', 'coin: head'], ['die6', 'die: a six'], ['sum7', 'two dice: sum 7'], ['dbl', 'two dice: doublet'], ['custom', 'item defective (rate p%)']];
const frP = s => ({coinH:1 / 2, die6:1 / 6, sum7:1 / 6, dbl:1 / 6})[s.x] ?? s.p / 100;
const frPt = s => ({coinH:'1/2', die6:'1/6', sum7:'1/6', dbl:'1/6'})[s.x] || fmt(s.p / 100, 4);
const SIMC = {};
function frSim(s){
  const key = [s.x, s.p, s.N, s.seed].join('|'); if (SIMC[key]) return SIMC[key];
  const r = rng(1000 + 7919 * s.seed + s.N), hit = [], d = () => 1 + Math.floor(r() * 6); let c = 0;
  for (let i = 0; i < s.N; i++){ let ok;
    if (s.x === 'coinH') ok = r() < 0.5; else if (s.x === 'die6') ok = d() === 6; else if (s.x === 'sum7') ok = d() + d() === 7;
    else if (s.x === 'dbl') ok = d() === d(); else ok = r() < s.p / 100;
    if (ok) c++; hit.push(c); }
  return (SIMC[key] = hit); }
function freqDraw(s, t){
  const hit = frSim(s), N = s.N, k = Math.max(1, Math.round(t * N)), p = frP(s), W = 520, H = 250, L = 46, R = 508, T = 16, B = 214;
  const ymax = Math.min(1, Math.max(0.6, p * 2.4)), X = i => L + (i / N) * (R - L), Y = v => B - (v / ymax) * (B - T);
  let g = `<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" style="stroke:var(--muted)"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" style="stroke:var(--muted)"/>`;
  [0, 0.25, 0.5, 0.75, 1].map(f => f * ymax).forEach(v => { g += `<text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" style="fill:var(--muted);font-size:10px">${fmt(v, 2)}</text><line x1="${L}" y1="${Y(v)}" x2="${R}" y2="${Y(v)}" style="stroke:var(--line);stroke-width:.6"/>`; });
  g += `<line x1="${L}" y1="${Y(p)}" x2="${R}" y2="${Y(p)}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/><text x="${R}" y="${Y(p) - 6}" text-anchor="end" style="fill:var(--a2)">theory ${frPt(s)}</text>`;
  const step = Math.max(1, Math.floor(k / 400)); let pts = [];
  for (let i = 1; i <= k; i += step) pts.push(`${X(i).toFixed(1)},${Y(hit[i - 1] / i).toFixed(1)}`);
  pts.push(`${X(k).toFixed(1)},${Y(hit[k - 1] / k).toFixed(1)}`);
  g += `<polyline points="${pts.join(' ')}" style="fill:none;stroke:var(--a1);stroke-width:2"/><circle cx="${X(k).toFixed(1)}" cy="${Y(hit[k - 1] / k).toFixed(1)}" r="4" style="fill:var(--a1)"/>`;
  g += `<text x="${R}" y="${H - 8}" text-anchor="end" style="fill:var(--muted)">number of trials →  ${N0(N)}</text><text x="${L}" y="${H - 8}" style="fill:var(--muted)">0</text>`;
  $('#freqG').innerHTML = SVG(W, H, g, 'running relative frequency settles near the theoretical probability');
  const f = hit[k - 1] / k;
  $('#freqR').innerHTML = `<div class="stats-row">${stat('trials so far', N0(k))}${stat('event happened', N0(hit[k - 1]), 'a1')}${stat('relative frequency', fmt(f, 4), 'acc')}</div>
   <div class="stats-row">${stat('theoretical P', frPt(s), 'a2')}${stat('gap', fmt(Math.abs(f - p), 4), 'a3')}</div>
   <p class="note" style="margin:0">Relative frequency = (times the event happened)/(number of trials). With few trials it jumps around; with many it settles near the theoretical probability. Try 20 trials, then 5,000.</p>`;
}
SC.freq = {secs:6, reCtl:true,
  def:() => ({x:'coinH', p:4, N:1000, seed:1}),
  fix:s => { s.N = Math.max(10, Math.min(5000, Math.round(+s.N) || 10)); s.p = Math.max(0.1, Math.min(90, +s.p || 4)); s.seed = Math.max(1, Math.min(20, s.seed)); },
  ctl:s => selC(s, 'x', 'Experiment', FRX) + (s.x === 'custom' ? numC(s, 'p', 'defect rate p %', 0.1, 90) : '') + rngC(s, 'N', 'trials', 10, 5000, 10) + rngC(s, 'seed', 'run number', 1, 20),
  draw:freqDraw};
const FREQ_ITEMS = () => [
  XI('Coin tossed 500 times: 260 heads', 'Book', 'A coin is tossed 500 times and shows a head 260 times. Find the empirical probability of a head.',
    ['Empirical (experimental) P = number of heads / number of tosses.', '260/500', 'Answer: <b>0.52</b> (theory says 0.5; more tosses bring it closer)'], {e:'F(260,500)', v:'0.52'}, {s:{x:'coinH', N:500, seed:3}}),
  XI('Boundaries: 19 in 120 balls', 'Book', 'A batsman hit 19 boundaries in the last 120 balls he faced. Estimate the probability that he hits a boundary off the next ball.',
    ['Estimate from past data: 19 out of 120.', 'P ≈ 19/120 ≈ 0.1583', 'Answer: <b>19/120</b>'], {e:'F(19,120)', v:'19/120'}),
  XI('Die thrown 600 times: 103 sixes', 'Exam', 'A die is thrown 600 times and a six appears 103 times. Find the relative frequency of a six and compare it with the theoretical probability.',
    ['Relative frequency = 103/600 ≈ 0.1717.', 'Theoretical P(six) = 1/6 ≈ 0.1667.', 'They are close; with more throws the gap usually shrinks.', 'Answer: <b>103/600 ≈ 0.1717</b>'], {e:'F(103,600)', v:'103/600'}, {s:{x:'die6', N:600, seed:5}}),
  XI('Rain on 9 of the last 30 days', 'Exam', 'It rained on 9 of the last 30 days. Estimate the probability of rain tomorrow.',
    ['Relative frequency = 9/30.', 'Answer: <b>0.3</b>'], {e:'F(9,30)', v:'0.3'}),
  XI('Visitors who bought: 20 of 50', 'Exam', 'Of 50 visitors to a stall, 20 bought something. Estimate the probability that the next visitor buys.',
    ['20/50', 'Answer: <b>0.4</b>'], {e:'F(20,50)', v:'0.4'}),
  XI('Empirical P of not defective', 'Exam', 'A factory\'s records show that 4% of its items are defective. Find the probability that an item picked at random is not defective.',
    ['P(defective) = 0.04.', 'P(not defective) = 1 − 0.04', 'Answer: <b>0.96</b>'], {e:'1 - F(4,100)', v:'0.96'}, {s:{x:'custom', p:4, N:2000, seed:2}}),
  XI('Defect rate: 17 bulbs in 2,000', 'Commerce', 'A factory finds 17 defective bulbs in a sample of 2,000. (a) Estimate P(defective). (b) How many defectives should it expect in a lot of 6,000?',
    ['(a) 17/2,000 = 0.0085.', '(b) Expected defectives = 6,000 × 0.0085 = 51.', 'Answer: <b>(a) 0.0085 (b) 51</b>'], {e:['F(17,2000)', '6000*F(17,2000)'], v:['0.0085', 51]},
    {s:{x:'custom', p:0.85, N:2000, seed:4}, biz:'Quality teams quote defects "per million" (here 8,500 ppm) and plan replacements and warranty costs from this rate.'}),
  XI('Survey: 300 of 500 like the product', 'Commerce', 'In a survey, 300 of 500 shoppers said they like a new biscuit. Estimate the probability that a shopper picked at random likes it.',
    ['300/500', 'Answer: <b>0.6</b>'], {e:'F(300,500)', v:'0.6'}, {biz:'Marketing teams turn survey counts into probabilities to forecast demand; the bigger the sample, the more they trust the number.'}),
  XI('UPI payments: 60 of 200 customers', 'Commerce', 'At a store, 60 of the last 200 customers paid by UPI. (a) Estimate P(UPI). (b) Out of 5,000 customers next month, how many are expected to pay by UPI?',
    ['(a) 60/200 = 0.3.', '(b) 5,000 × 0.3 = 1,500.', 'Answer: <b>(a) 0.3 (b) 1,500</b>'], {e:['F(60,200)', '5000*F(60,200)'], v:['0.3', 1500]}, {s:{x:'custom', p:30, N:200, seed:6}, biz:'The store uses this to decide how many UPI scanners and card machines to keep at the counters.'}),
  XI('Call centre: 120 complaints in 600 calls', 'Commerce', 'A call centre logged 120 complaints in 600 calls. (a) Estimate P(a call is a complaint). (b) How many complaints are expected in 3,000 calls?',
    ['(a) 120/600 = 0.2.', '(b) 3,000 × 0.2 = 600.', 'Answer: <b>(a) 0.2 (b) 600</b>'], {e:['F(120,600)', '3000*F(120,600)'], v:['0.2', 600]}, {s:{x:'custom', p:20, N:600, seed:7}, biz:'Staffing plans (how many agents per shift) are built from these rates.'})];
RF.freq = () => `
<section class="panel">${secHead('freq', 'When outcomes are not equally likely (will a customer buy? is a bulb faulty?) we estimate P from data: the relative frequency.')}
 ${bigIdea('<b>Empirical probability</b> = (number of trials in which the event happened)/(total number of trials). As the number of trials grows, it settles near the <b>theoretical</b> probability (the law of large numbers). <b>Expected count</b> in a new batch = batch size × probability.')}
 ${sceneHtml('freq', 'thousands of trials, run live')}
 ${exHead}${xbox('freq', {items:FREQ_ITEMS, gen:genOf('freq'), load:loadS('freq'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Defect rates', '17 faulty bulbs in 2,000 is a rate of 0.0085. In 6,000 bulbs expect about 51: the warranty budget is set from that.'],
  ['Conversion rates', 'If 3 of every 100 website visitors buy, 20,000 visitors bring about 600 orders. Every online business tracks this relative frequency.'],
  ['Insurance tables', 'Insurers estimate P(claim) from years of past policies. Bigger data gives steadier rates, so premiums are fairer.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'A coin is tossed 10 times and shows 7 heads. Which statement is right?', opts:['The relative frequency is 0.7; with many more tosses it should come close to 0.5', 'The coin must be biased', 'P(head) is now 0.7 for ever', 'The next toss is more likely to be a tail'], a:0, why:'10 tosses is a small sample; relative frequencies wander. The coin has no memory.'})}
 ${tryM({q:'4% of calls are complaints. In 2,500 calls, the expected number of complaints is', opts:['100', '40', '25', '96'], a:0, why:'2,500 × 0.04 = 100.'})}
 ${drillBox('freq')}
 ${traps(['Relative frequency ÷ by the number of TRIALS, not by the number of failures.', 'A small sample can be far from the true probability; do not call a coin "biased" from 10 tosses.', 'Expected count = n × p is an average, not a promise.'])}</section>`;
AF.freq = () => sceneMount('freq');

/* =========================================================================================
   9 · PROBABILITY BY COUNTING: drawing from a bag (lots, samples, committees)
   ========================================================================================= */
const urnIn = (s, j) => s.mode === 'atleast' ? j >= s.j : s.mode === 'atmost' ? j <= s.j : j === s.j;
const urnRows = s => { const out = []; for (let j = Math.max(0, s.k - s.B); j <= Math.min(s.R, s.k); j++) out.push({j, w:nC(s.R, j) * nC(s.B, s.k - j), on:urnIn(s, j)}); return out; };
const urnP = s => { const den = nC(s.R + s.B, s.k), num = urnRows(s).filter(x => x.on).reduce((p, x) => p + x.w, 0); return {num, den}; };
function urnDraw(s, t){
  const W = 520, H = 290, T = s.R + s.B, cols = 8, br = 11, rows = urnRows(s), den = nC(T, s.k);
  const jj = rows.some(x => x.j === s.j) ? s.j : rows[0].j;      // the sample shown has jj of colour A
  const pick = new Set([...Array.from({length:jj}, (_, i) => i), ...Array.from({length:s.k - jj}, (_, i) => s.R + i)]);
  let g = `<rect x="10" y="30" width="${cols * 26 + 16}" height="${Math.ceil(T / cols) * 26 + 18}" rx="22" style="fill:none;stroke:var(--muted);stroke-width:2"/><text x="14" y="20" style="fill:var(--muted)">bag: ${s.R} ${s.la}, ${s.B} ${s.lb}</text>`;
  let m = 0;
  for (let i = 0; i < T; i++){ const x0 = 28 + (i % cols) * 26, y0 = 50 + Math.floor(i / cols) * 26, isA = i < s.R;
    let x = x0, y = y0;
    if (pick.has(i)){ const e = Math.max(0, Math.min(1, t * 1.6 - m * 0.12)), tx = 280 + m * 28, ty = 60; x = x0 + (tx - x0) * e; y = y0 + (ty - y0) * e; m++; }
    g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${br}" style="fill:${isA ? 'var(--a1)' : 'var(--accent)'};opacity:.9"/>`; }
  g += `<text x="280" y="30" style="fill:var(--muted)">hand: ${s.k} drawn together</text>`;
  /* bar chart of P(j of colour A) */
  const bx = 270, bw = Math.min(40, 230 / rows.length - 6), mx = Math.max(...rows.map(x => x.w)) || 1, base = 268;
  rows.forEach((x, k) => { const h = (x.w / mx) * 150 * Math.min(1, t * 1.3), xx = bx + k * (bw + 6);
    g += `<rect x="${xx}" y="${(base - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" style="fill:${x.on ? 'var(--a1)' : 'var(--line)'}"/><text x="${xx + bw / 2}" y="${base + 14}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${x.j}</text>`; });
  g += `<text x="${bx}" y="104" style="fill:var(--muted);font-size:11px">P(number of ${s.la} in the hand)</text>`;
  $('#urnG').innerHTML = SVG(W, H + 10, g, 'balls drawn from a bag and the chance of each count');
  const {num} = urnP(s), used = rows.filter(x => x.on), cw = {exactly:'exactly', atleast:'at least', atmost:'at most'}[s.mode];
  $('#urnR').innerHTML = `<p style="margin:0 0 6px">Draw <b>${s.k}</b> together from ${s.R} ${s.la} + ${s.B} ${s.lb}. Event: <b>${cw} ${s.j} ${s.la}</b>.</p>
   <div class="tablewrap"><table><thead><tr><th>${s.la}</th><th>favourable hands</th><th>P</th></tr></thead><tbody>${rows.map(x => `<tr style="${x.on ? 'font-weight:600' : 'opacity:.45'}"><td>${x.j}</td><td>${Cn(s.R, x.j)} × ${Cn(s.B, s.k - x.j)} = ${N0(x.w)}</td><td>${Q(x.w, den)}</td></tr>`).join('')}</tbody></table></div>
   <div class="stats-row">${stat('all hands ' + Cn(T, s.k), N0(den))}${stat('favourable', N0(num), 'a1')}${stat('P(event)', t >= 1 ? QD(num, den) : '…', 'acc')}</div>
   ${used.length > 1 && s.mode === 'atleast' && s.j === 1 ? `<p class="note" style="margin:0">Shortcut: 1 − P(none) = 1 − ${Q(nC(s.B, s.k), den)} = ${Q(num, den)}.</p>` : ''}`;
}
SC.urn = {secs:4, reCtl:true,
  def:() => ({R:3, B:17, k:2, mode:'exactly', j:0, la:'defective', lb:'good'}),
  fix:s => { s.R = Math.max(1, Math.min(20, s.R)); s.B = Math.max(1, Math.min(20, s.B)); s.k = Math.max(1, Math.min(5, s.R + s.B, s.k)); s.j = Math.max(Math.max(0, s.k - s.B), Math.min(Math.min(s.R, s.k), s.j)); },
  ctl:s => rngC(s, 'R', s.la, 1, 20) + rngC(s, 'B', s.lb, 1, 20) + rngC(s, 'k', 'drawn k', 1, Math.min(5, s.R + s.B))
    + selC(s, 'mode', 'Event', [['exactly', 'exactly j'], ['atleast', 'at least j'], ['atmost', 'at most j']]) + rngC(s, 'j', 'j ' + s.la, Math.max(0, s.k - s.B), Math.min(s.R, s.k)),
  draw:urnDraw};
const URN_ITEMS = () => [
  XI('Bag: 4 red, 8 blue, draw 2: both red', 'Book', 'A bag has 4 red and 8 blue balls. Two balls are drawn together. Find the probability that both are red.',
    ['All hands: ' + Cn(12, 2) + ' = 66.', 'Both red: ' + Cn(4, 2) + ' = 6.', 'P = 6/66', 'Answer: <b>1/11</b>'], {e:'F(comb(4,2), comb(12,2))', v:'1/11'}, {s:{R:4, B:8, k:2, mode:'exactly', j:2, la:'red', lb:'blue'}}),
  XI('Two cards: both aces', 'Book', 'Two cards are drawn together from a pack of 52. Find the probability that both are aces.',
    ['All hands: ' + Cn(52, 2) + ' = 1,326.', 'Two of the 4 aces: ' + Cn(4, 2) + ' = 6.', 'P = 6/1,326', 'Answer: <b>1/221</b>'], {e:'F(comb(4,2), comb(52,2))', v:'1/221'}),
  XI('5 white, 2 black: both white', 'Book', 'A box has 5 white and 2 black balls. Two are drawn at random. Find P(both white).',
    [Cn(5, 2) + '/' + Cn(7, 2) + ' = 10/21', 'Answer: <b>10/21</b>'], {e:'F(comb(5,2), comb(7,2))', v:'10/21'}, {s:{R:5, B:2, k:2, mode:'exactly', j:2, la:'white', lb:'black'}}),
  XI('Committee of 2 from 4 men, 6 women: exactly 1 man', 'Book', 'Two people are chosen at random from 4 men and 6 women. Find the probability that exactly one is a man.',
    ['All pairs: ' + Cn(10, 2) + ' = 45.', 'One man and one woman: 4 × 6 = 24.', 'P = 24/45', 'Answer: <b>8/15</b>'], {e:'F(4*6, comb(10,2))', v:'8/15'}, {s:{R:4, B:6, k:2, mode:'exactly', j:1, la:'men', lb:'women'}}),
  XI('Lottery: 6 numbers from 1–20', 'Book', 'In a lottery a person picks 6 different numbers from 1 to 20. The prize goes to whoever matches the 6 numbers drawn. What is the probability of winning?',
    ['All possible draws: ' + Cn(20, 6) + ' = 38,760; only one matches.', 'Answer: <b>1/38760</b>'], {e:'F(1, comb(20,6))', v:'1/38760'}),
  XI('4 red, 5 green, draw 3: exactly 2 red', 'Exam', 'From 4 red and 5 green balls, 3 are drawn at random. Find P(exactly 2 red).',
    ['All hands: ' + Cn(9, 3) + ' = 84.', '2 red and 1 green: ' + Cn(4, 2) + ' × ' + Cn(5, 1) + ' = 30.', 'P = 30/84', 'Answer: <b>5/14</b>'], {e:'F(comb(4,2)*comb(5,1), comb(9,3))', v:'5/14'}, {s:{R:4, B:5, k:3, mode:'exactly', j:2, la:'red', lb:'green'}}),
  XI('3 red, 5 black: two of different colours', 'Exam', 'Two balls are drawn together from 3 red and 5 black. Find the probability that they are of different colours.',
    ['All pairs: ' + Cn(8, 2) + ' = 28.', 'One of each: 3 × 5 = 15.', 'Answer: <b>15/28</b>'], {e:'F(3*5, comb(8,2))', v:'15/28'}, {s:{R:3, B:5, k:2, mode:'exactly', j:1, la:'red', lb:'black'}}),
  XI('4 cards, all of one suit', 'Exam', 'Four cards are drawn together from a pack of 52. Find the probability that all four are of the same suit.',
    ['Favourable: 4 suits × ' + Cn(13, 4) + ' = 4 × 715 = 2,860.', 'All: ' + Cn(52, 4) + ' = 2,70,725.', 'P = 2,860/2,70,725', 'Answer: <b>44/4165</b>'], {e:'F(4*comb(13,4), comb(52,4))', v:'44/4165'}),
  XI('Lot of 20 bulbs, 3 defective: test 2, accept if both good', 'Commerce', 'A lot of 20 bulbs has 3 defective ones. The buyer tests 2 bulbs picked at random and accepts the lot if both work. Find P(accept).',
    ['All samples: ' + Cn(20, 2) + ' = 190.', 'Both good: ' + Cn(17, 2) + ' = 136.', 'P = 136/190', 'Answer: <b>68/95</b> ≈ 0.716'], {e:'F(comb(17,2), comb(20,2))', v:'68/95'},
    {s:{R:3, B:17, k:2, mode:'exactly', j:0, la:'defective', lb:'good'}, biz:'This is acceptance sampling. A bad lot passes 72% of the time with a sample of 2; raise the sample to 5 and it passes only ' + QD(nC(17, 5), nC(20, 5), 3) + '.'}),
  XI('Same lot: at least one defective found', 'Commerce', 'For the lot of 20 bulbs with 3 defective, 2 are tested. Find the probability that at least one defective bulb is found.',
    ['At least one = 1 − none.', '1 − 136/190 = 54/190.', 'Answer: <b>27/95</b>'], {e:'1 - F(comb(17,2), comb(20,2))', v:'27/95'}, {s:{R:3, B:17, k:2, mode:'atleast', j:1, la:'defective', lb:'good'}, biz:'This is the power of the test: only 27/95 ≈ 0.28 of such bad lots are caught. Buyers raise the sample size until this number is high enough.'}),
  XI('Lot of 15 with 5 defective, sample of 3', 'Commerce', 'An inspector takes 3 items from a lot of 15 that has 5 defective items. Find P(at least one defective in the sample).',
    ['P(none defective) = ' + Cn(10, 3) + '/' + Cn(15, 3) + ' = 120/455 = 24/91.', 'P(at least one) = 1 − 24/91', 'Answer: <b>67/91</b>'], {e:'1 - F(comb(10,3), comb(15,3))', v:'67/91'}, {s:{R:5, B:10, k:3, mode:'atleast', j:1, la:'defective', lb:'good'}, biz:'With a third of the lot defective, a sample of 3 still misses every defect 24/91 ≈ 26% of the time.'}),
  XI('Auditor checks 5 of 20 loan files, 4 have errors', 'Commerce', 'Of 20 loan files, 4 contain errors. An auditor checks 5 files picked at random. Find the probability that she finds no error.',
    ['All samples: ' + Cn(20, 5) + ' = 15,504.', 'No error: all 5 from the 16 clean files: ' + Cn(16, 5) + ' = 4,368.', 'P = 4,368/15,504', 'Answer: <b>91/323</b> ≈ 0.28'], {e:'F(comb(16,5), comb(20,5))', v:'91/323'},
    {s:{R:4, B:16, k:5, mode:'exactly', j:0, la:'with errors', lb:'clean'}, biz:'Audit sampling: even checking a quarter of the files misses every error 28% of the time. Auditors choose sample sizes from such probabilities.'}),
  XI('Lucky coupons: 3 winners in 10, pick 3', 'Commerce', 'A box has 10 coupons, 3 of them winners. A customer picks 3. Find the probability of exactly one winning coupon.',
    ['All: ' + Cn(10, 3) + ' = 120.', 'One winner, two others: ' + Cn(3, 1) + ' × ' + Cn(7, 2) + ' = 3 × 21 = 63.', 'P = 63/120', 'Answer: <b>21/40</b>'], {e:'F(3*comb(7,2), comb(10,3))', v:'21/40'}, {s:{R:3, B:7, k:3, mode:'exactly', j:1, la:'winners', lb:'blanks'}, biz:'Shops design scratch-card offers from these odds: the chance of at least one win here is 1 − ⁷C₃/¹⁰C₃ = 17/24, so most customers feel lucky.'})];
RF.urn = () => `
<section class="panel">${secHead('urn', 'When things are drawn together at random, every hand is equally likely, so probability = (favourable hands)/(all hands), both counted with combinations.')}
 ${bigIdea('From R of one kind and B of another, draw k together: <b>P(exactly j of the first kind) = ' + Cn('R', 'j') + ' × ' + Cn('B', 'k − j') + ' / ' + Cn('R + B', 'k') + '</b>. "At least one" = 1 − P(none). This is the model of every quality-control sample, audit sample and lucky draw.')}
 ${sceneHtml('urn', 'a hand is drawn from the bag')}
 ${exHead}${xbox('urn', {items:URN_ITEMS, gen:genOf('urn'), load:loadS('urn'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Acceptance sampling', 'A buyer tests a few items and accepts or rejects the whole lot. The combination formula gives P(a bad lot slips through) for any sample size.'],
  ['Audit sampling', 'An auditor checks 5 of 20 files. P(missing every error) is ¹⁶C₅/²⁰C₅ ≈ 0.28: enough to justify a bigger sample for risky clients.'],
  ['Draws and coupons', 'Lotteries and scratch coupons are bags of winners and blanks. Their odds are counts of hands.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'From 3 defective and 7 good items, 2 are picked. P(both defective) =', opts:['1/15', '9/100', '3/10', '1/5'], a:0, why:'³C₂/¹⁰C₂ = 3/45 = 1/15. 9/100 would be "with replacement".'})}
 ${tryM({q:'P(at least one defective) is easiest as', opts:['1 − P(no defective)', 'P(one) × P(two)', 'P(exactly one)', '1 − P(all defective)'], a:0, why:'"At least one" is the complement of "none".'})}
 ${drillBox('urn')}
 ${traps(['Drawn "together" or "without replacement": use combinations, not (3/10) × (3/10).', 'Count the favourable hands with the same r as the total: both are hands of k.', '"At least one" via cases is long and error-prone: use 1 − P(none).'])}</section>`;
AF.urn = () => sceneMount('urn');

/* =========================================================================================
   10 · COMPLEMENT, ADDITION RULE & ODDS (Venn)
   ========================================================================================= */
const vennOf = s => { const a = s.a / 100, b = s.b / 100, ab = s.ab / 100, u = a + b - ab;
  return {a, b, ab, u, onlyA:a - ab, onlyB:b - ab, one:a + b - 2 * ab, none:1 - u, me:s.ab === 0, ex:s.a + s.b - s.ab === 100, ind:s.a * s.b === 100 * s.ab}; };
const pc2 = x => fmt(Math.round(x * 10000) / 10000, 4);
function rulesDraw(s, t){
  const V = vennOf(s), W = 520, H = 260, sh = k => t > k ? 0.35 : 0;
  const rA = 40 + s.a * 0.6, rB = 40 + s.b * 0.6, d = Math.max(20, (rA + rB) * (1 - s.ab / Math.max(1, Math.min(s.a, s.b)) * 0.75)), cA = 250 - d / 2, cB = 250 + d / 2;
  let g = `<defs><clipPath id="vclipA"><circle cx="${cA}" cy="130" r="${rA}"/></clipPath></defs><rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="12" style="fill:none;stroke:var(--muted)"/><text x="16" y="26" style="fill:var(--muted)">S (everyone = 100%)</text>`;
  g += `<circle cx="${cA}" cy="130" r="${rA}" style="fill:var(--a1);fill-opacity:${sh(0.05)};stroke:var(--a1);stroke-width:2"/><circle cx="${cB}" cy="130" r="${rB}" style="fill:var(--accent);fill-opacity:${sh(0.3)};stroke:var(--accent);stroke-width:2"/>`;
  if (t > 0.55) g += `<circle cx="${cB}" cy="130" r="${rB}" clip-path="url(#vclipA)" style="fill:var(--a3);fill-opacity:.55"/>`;
  g += `<text x="${cA - rA * 0.55}" y="134" text-anchor="middle" style="fill:var(--ink);font-weight:700">${pc2(V.onlyA)}</text><text x="${cB + rB * 0.55}" y="134" text-anchor="middle" style="fill:var(--ink);font-weight:700">${pc2(V.onlyB)}</text>`;
  if (s.ab > 0) g += `<text x="${(cA + rA + cB - rB) / 2}" y="134" text-anchor="middle" style="fill:var(--ink);font-weight:700">${pc2(V.ab)}</text>`;
  g += `<text x="${cA}" y="${130 - rA - 8}" text-anchor="middle" style="fill:var(--a1)">A ${pc2(V.a)}</text><text x="${cB}" y="${130 - rB - 8}" text-anchor="middle" style="fill:var(--accent)">B ${pc2(V.b)}</text><text x="${W - 18}" y="${H - 16}" text-anchor="end" style="fill:var(--muted)">neither ${pc2(V.none)}</text>`;
  $('#rulesG').innerHTML = SVG(W, H, g, 'Venn diagram of two events');
  const bd = (on, txt) => `<span class="badge ${on ? 'ok' : 'ghost'}">${on ? '✓' : '✗'} ${txt}</span>`;
  $('#rulesR').innerHTML = `<div class="stats-row">${stat('P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', t >= 0.8 ? `${pc2(V.a)} + ${pc2(V.b)} − ${pc2(V.ab)} = ${pc2(V.u)}` : '…', 'a1')}</div>
   <div class="stats-row">${stat('only A', pc2(V.onlyA))}${stat('exactly one', pc2(V.one), 'a3')}${stat("neither = 1 − P(A ∪ B)", pc2(V.none), 'a2')}</div>
   <div class="stats-row">${stat("P(A′) = 1 − P(A)", pc2(1 - V.a))}${stat('odds in favour of A', `${s.a} : ${100 - s.a}`)}</div>
   <p style="margin:4px 0 0;display:flex;flex-wrap:wrap;gap:6px">${bd(V.me, 'mutually exclusive (no overlap)')}${bd(V.ex, 'exhaustive (A ∪ B = S)')}${bd(V.ind, `independent: P(A)P(B) = ${pc2(V.a * V.b)} ${V.ind ? '=' : '≠'} P(A ∩ B)`)}</p>`;
}
SC.rules = {secs:4, reCtl:true,
  def:() => ({a:50, b:40, ab:10}),
  fix:s => { s.a = Math.max(0, Math.min(100, s.a)); s.b = Math.max(0, Math.min(100, s.b)); s.ab = Math.min(s.ab, s.a, s.b); s.ab = Math.max(s.ab, s.a + s.b - 100, 0); },
  ctl:s => rngC(s, 'a', 'P(A) %', 0, 100) + rngC(s, 'b', 'P(B) %', 0, 100) + rngC(s, 'ab', 'P(A ∩ B) %', 0, 100), draw:rulesDraw};
const RULES_ITEMS = () => [
  XI('P(A) = 0.5, P(B) = 0.4, P(A ∩ B) = 0.1: find P(A ∪ B)', 'Book', 'If P(A) = 0.5, P(B) = 0.4 and P(A ∩ B) = 0.1, find P(A ∪ B).',
    ['Addition rule: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).', '0.5 + 0.4 − 0.1', 'Answer: <b>0.8</b>'], {e:'F(5,10)+F(4,10)-F(1,10)', v:'0.8'}, {s:{a:50, b:40, ab:10}}),
  XI('Find P(A ∩ B) from the union', 'Book', 'P(A) = 0.42, P(B) = 0.48 and P(A ∪ B) = 0.82. Find P(A ∩ B).',
    ['P(A ∩ B) = P(A) + P(B) − P(A ∪ B).', '0.42 + 0.48 − 0.82', 'Answer: <b>0.08</b>'], {e:'F(42,100)+F(48,100)-F(82,100)', v:'0.08'}, {s:{a:42, b:48, ab:8}}),
  XI('Mutually exclusive: P(A) = 3/5, P(B) = 1/4', 'Book', 'A and B are mutually exclusive with P(A) = 3/5 and P(B) = 1/4. Find P(A or B).',
    ['Mutually exclusive: P(A ∩ B) = 0, so just add.', '3/5 + 1/4 = 12/20 + 5/20', 'Answer: <b>17/20</b>'], {e:'F(3,5)+F(1,4)', v:'17/20'}, {s:{a:60, b:25, ab:0}}),
  XI('Maths 60%, Economics 40%, both 15%: only Maths', 'Book', 'In a class, 60% study Maths, 40% study Economics and 15% study both. A student is picked at random. Find P(studies only Maths).',
    ['Only Maths = P(M) − P(M ∩ E).', '0.60 − 0.15', 'Answer: <b>0.45</b>'], {e:'F(60,100)-F(15,100)', v:'0.45'}, {s:{a:60, b:40, ab:15}}),
  XI('Neither: P(A) = 0.5, P(B) = 0.35, both 0.15', 'Book', 'P(A) = 0.5, P(B) = 0.35 and P(A ∩ B) = 0.15. Find P(neither A nor B).',
    ['P(A ∪ B) = 0.5 + 0.35 − 0.15 = 0.70.', 'Neither = 1 − P(A ∪ B) = 1 − 0.70.', 'Answer: <b>0.3</b>'], {e:'1-(F(50,100)+F(35,100)-F(15,100))', v:'0.3'}, {s:{a:50, b:35, ab:15}}),
  XI('Two cards: both red or both kings', 'Book', 'Two cards are drawn together from a pack of 52. Find the probability that both are red or both are kings.',
    ['Both red: ' + Cn(26, 2) + ' = 325. Both kings: ' + Cn(4, 2) + ' = 6. Both red AND both kings (the 2 red kings): ' + Cn(2, 2) + ' = 1.', 'Addition rule: 325 + 6 − 1 = 330 out of ' + Cn(52, 2) + ' = 1,326.', '330/1,326 (book slip: the key prints 331/1326, which forgets to subtract the pair of red kings counted twice).', 'Answer: <b>55/221</b>'], {e:'F(comb(26,2)+comb(4,2)-comb(2,2), comb(52,2))', v:'55/221'}),
  XI('Find P(A ∩ B): union 0.5, P(A) = P(B) = 0.3', 'Exam', 'P(A) = 0.3, P(B) = 0.3 and P(A ∪ B) = 0.5. Find P(A ∩ B).',
    ['0.3 + 0.3 − 0.5', 'Answer: <b>0.1</b>'], {e:'F(3,10)+F(3,10)-F(5,10)', v:'0.1'}, {s:{a:30, b:30, ab:10}}),
  XI('Exactly one of two events', 'Exam', 'P(A) = P(B) = 0.5 and P(A ∩ B) = 0.25. Find P(exactly one of A, B). Are A and B independent?',
    ['Exactly one = P(A) + P(B) − 2P(A ∩ B) = 0.5 + 0.5 − 0.5 = 0.5.', 'P(A) × P(B) = 0.25 = P(A ∩ B): independent.', 'Answer: <b>0.5; yes, independent</b>'], {e:'F(1,2)+F(1,2)-2*F(1,4)', v:'0.5'}, {s:{a:50, b:50, ab:25}}),
  XI('Independent: P(A) = 0.5, P(B) = 0.4', 'Exam', 'A and B are independent with P(A) = 0.5 and P(B) = 0.4. Find P(A ∪ B).',
    ['Independent: P(A ∩ B) = 0.5 × 0.4 = 0.2.', 'P(A ∪ B) = 0.5 + 0.4 − 0.2', 'Answer: <b>0.7</b>'], {e:'F(1,2)+F(2,5)-F(1,2)*F(2,5)', v:'0.7'}, {s:{a:50, b:40, ab:20}}),
  XI('Odds in favour 3 : 5', 'Exam', 'The odds in favour of an event are 3 : 5. Find its probability.',
    ['Odds a : b in favour ⇒ P = a/(a + b).', '3/(3 + 5)', 'Answer: <b>3/8</b>'], {e:'F(3,8)', v:'3/8'}),
  XI('Odds against 7 : 2', 'Exam', 'The odds against an event are 7 : 2. Find the probability that it happens.',
    ['Odds against 7 : 2 means 7 ways against, 2 ways for.', 'P = 2/(7 + 2)', 'Answer: <b>2/9</b>'], {e:'F(2,9)', v:'2/9'}),
  XI('UPI 55%, loyalty card 40%, at least one 75%', 'Commerce', 'At a supermarket 55% of customers pay by UPI, 40% use a loyalty card and 75% do at least one of the two. Find the probability that a customer does both.',
    ['P(both) = P(U) + P(L) − P(at least one).', '0.55 + 0.40 − 0.75', 'Answer: <b>0.2</b>'], {e:'F(55,100)+F(40,100)-F(75,100)', v:'0.2'},
    {s:{a:55, b:40, ab:20}, biz:'Marketing teams target the 20% who do both with "pay by UPI, earn double points" offers: the overlap is the most valuable segment.'}),
  XI('Home loan 40%, car loan 50%, both 24%', 'Commerce', 'Of a bank\'s customers, 40% have a home loan, 50% a car loan and 24% both. Find P(at least one loan). Are the two independent?',
    ['P(H ∪ C) = 0.40 + 0.50 − 0.24 = 0.66.', 'P(H) × P(C) = 0.20 ≠ 0.24: not independent (home-loan customers take car loans more often).', 'Answer: <b>0.66; not independent</b>'], {e:'F(40,100)+F(50,100)-F(24,100)', v:'0.66'},
    {s:{a:40, b:50, ab:24}, biz:'Cross-selling works because the events are not independent: a home-loan customer is more likely (0.24/0.40 = 0.6) to want a car loan than an average customer (0.5).'}),
  XI('Claim probability 0.005: odds against', 'Commerce', 'An insurer estimates that a policy has a 0.005 chance of a claim this year. Find the odds against a claim.',
    ['P(no claim) = 0.995.', 'Odds against = 0.995 : 0.005 = 995 : 5.', 'Answer: <b>199 : 1</b>'], {e:'F(995,5)', v:199},
    {biz:'Odds of 199 : 1 mean one claim in 200 policies. If a claim costs ₹2,00,000 the "pure premium" is ₹1,000 a policy.'})];
RF.rules = () => `
<section class="panel">${secHead('rules', 'Three rules do most of the work: the complement, the addition rule, and odds. A Venn diagram shows all of them at once.')}
 ${bigIdea('<b>P(A′) = 1 − P(A)</b>. <b>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</b>: subtract the overlap once, because it was counted twice. <b>Mutually exclusive</b>: P(A ∩ B) = 0. <b>Independent</b>: P(A ∩ B) = P(A) × P(B). <b>Odds in favour</b> a : b ⇔ P = a/(a + b); odds against = b : a.')}
 ${sceneHtml('rules', 'A, then B, then the overlap')}
 ${exHead}${xbox('rules', {items:RULES_ITEMS, gen:genOf('rules'), load:loadS('rules'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Customer segments', '55% UPI, 40% loyalty card, 20% both: only UPI 35%, only card 20%, neither 25%. Every campaign starts with this Venn split.'],
  ['Cross-selling', 'If P(A ∩ B) is bigger than P(A)P(B), the products are bought together more than by chance: bundle them.'],
  ['Odds in insurance and betting', 'Odds of 199 : 1 against a claim = probability 1/200. Odds and probabilities are the same information in two forms.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'P(A) = 0.6, P(B) = 0.5, P(A ∩ B) = 0.3. P(A ∪ B) =', opts:['0.8', '1.1', '0.3', '0.9'], a:0, why:'0.6 + 0.5 − 0.3 = 0.8. Adding without subtracting gives 1.1, which is impossible.'})}
 ${tryM({q:'If A and B are mutually exclusive and both have positive probability, they are', opts:['never independent', 'always independent', 'always exhaustive', 'complements'], a:0, why:'Mutually exclusive: P(A ∩ B) = 0, but P(A)P(B) > 0, so they are dependent.'})}
 ${drillBox('rules')}
 ${traps(['Adding P(A) + P(B) without subtracting the overlap can give more than 1.', 'Mutually exclusive ≠ independent: they are opposites when both events are possible.', 'Odds 3 : 5 means P = 3/8, not 3/5.'])}</section>`;
AF.rules = () => sceneMount('rules');

/* =========================================================================================
   11 · INDEPENDENT EVENTS & TREE DIAGRAMS (multiplication rule)
   ========================================================================================= */
/* four path weights over a common denominator: [AA, AA′, A′A, A′A′] (first stage, second stage) */
function treePaths(s){
  if (s.mode === 'ind') return {w:[s.a * s.b, s.a * (100 - s.b), (100 - s.a) * s.b, (100 - s.a) * (100 - s.b)], den:10000};
  const R = s.R, B = s.B, T = R + B;
  return s.rep ? {w:[R * R, R * B, B * R, B * B], den:T * T} : {w:[R * (R - 1), R * B, B * R, B * (B - 1)], den:T * (T - 1)}; }
const TREE_EV = {both:[0], none:[3], one:[1, 2], atl:[0, 1, 2], sec:[0, 2]};
const treeP = s => { const {w, den} = treePaths(s); return {num:TREE_EV[s.ev].reduce((p, i) => p + w[i], 0), den}; };
function treeLabels(s){
  const R = s.R, B = s.B, T = R + B;
  if (s.mode === 'ind'){ const d = x => fmt(x / 100, 2); return {n1:[s.la, 'not ' + s.la], n2:[s.lb, 'not ' + s.lb], p1:[d(s.a), d(100 - s.a)], p2:[[d(s.b), d(100 - s.b)], [d(s.b), d(100 - s.b)]]}; }
  return {n1:[s.la, s.lb], n2:[s.la, s.lb], p1:[`${R}/${T}`, `${B}/${T}`],
    p2:s.rep ? [[`${R}/${T}`, `${B}/${T}`], [`${R}/${T}`, `${B}/${T}`]] : [[`${R - 1}/${T - 1}`, `${B}/${T - 1}`], [`${R}/${T - 1}`, `${B - 1}/${T - 1}`]]}; }
const TREE_EVN = s => ({both:s.mode === 'ind' ? `both ${s.la} and ${s.lb}` : `both ${s.la}`, none:s.mode === 'ind' ? `neither` : `both ${s.lb}`, one:'exactly one ' + (s.mode === 'ind' ? 'of the two' : s.la), atl:'at least one ' + (s.mode === 'ind' ? 'of the two' : s.la), sec:'second is ' + (s.mode === 'ind' ? s.lb : s.la)})[s.ev];
function treeDraw(s, t){
  const L = treeLabels(s), {w, den} = treePaths(s), on = TREE_EV[s.ev], W = 520, H = 270, X0 = 20, X1 = 190, X2 = 360, Y0 = 135, Y1 = [70, 200], Y2 = [35, 105, 165, 235];
  const e1 = Math.min(1, t / 0.35), e2 = Math.max(0, Math.min(1, (t - 0.35) / 0.35)), hl = t > 0.75;
  let g = `<circle cx="${X0}" cy="${Y0}" r="5" style="fill:var(--ink)"/>`;
  [0, 1].forEach(i => { const x = X0 + (X1 - X0) * e1, y = Y0 + (Y1[i] - Y0) * e1, lit = hl && on.some(k => Math.floor(k / 2) === i);
    g += `<line x1="${X0}" y1="${Y0}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:${lit ? 'var(--a1)' : 'var(--muted)'};stroke-width:${lit ? 3 : 1.5}"/>`;
    if (e1 >= 1) g += `<text x="${(X0 + X1) / 2}" y="${(Y0 + Y1[i]) / 2 + (i ? 16 : -6)}" text-anchor="middle" style="fill:var(--accent);font-weight:700">${L.p1[i]}</text><text x="${X1 + 8}" y="${Y1[i] + 4}" style="fill:var(--ink)">${L.n1[i]}</text>`; });
  if (e2 > 0) [0, 1, 2, 3].forEach(k => { const i = Math.floor(k / 2), j = k % 2, xs = X1 + 70, x = xs + (X2 - xs) * e2, y = Y1[i] + (Y2[k] - Y1[i]) * e2, lit = hl && on.includes(k);
    g += `<line x1="${xs}" y1="${Y1[i]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:${lit ? 'var(--a1)' : 'var(--muted)'};stroke-width:${lit ? 3 : 1.5}"/>`;
    if (e2 >= 1) g += `<text x="${(xs + X2) / 2}" y="${(Y1[i] + Y2[k]) / 2 + (j ? 16 : -6)}" text-anchor="middle" style="fill:var(--accent);font-weight:700">${L.p2[i][j]}</text><text x="${X2 + 8}" y="${Y2[k] + 4}" style="fill:${lit ? 'var(--a1)' : 'var(--ink)'};font-weight:${lit ? 700 : 400}">${L.n2[j]}: ${Q(w[k], den)}</text>`; });
  $('#treeG').innerHTML = SVG(W, H, g, 'two-stage tree diagram');
  const {num} = treeP(s);
  $('#treeR').innerHTML = `<p style="margin:0 0 6px">Event: <b>${TREE_EVN(s)}</b>. ${s.mode === 'bag' ? `Two draws ${s.rep ? 'WITH' : 'WITHOUT'} replacement from ${s.R} ${s.la} + ${s.B} ${s.lb}.` : 'Two independent events.'}</p>
   <div class="stats-row">${stat('multiply along a path, add the paths', on.map(k => Q(w[k], den)).join(' + '), 'a1')}${stat('P(event)', t >= 1 ? QD(num, den) : '…', 'acc')}</div>
   <p class="note" style="margin:0">${s.mode === 'bag' && !s.rep ? 'Without replacement the second-stage fractions change: one ball is already out of the bag, so the denominators become ' + (s.R + s.B - 1) + '.' : 'The second-stage branches are the same whatever happened first: that is what independent means.'}</p>`;
}
SC.tree = {secs:4, reCtl:true,
  def:() => ({mode:'bag', R:5, B:4, rep:0, a:85, b:90, ev:'both', la:'red', lb:'black'}),
  fix:s => { s.R = Math.max(1, Math.min(60, s.R)); s.B = Math.max(1, Math.min(60, s.B)); s.rep = +s.rep ? 1 : 0; if (s.mode === 'bag' && !s.rep && s.R + s.B < 2) s.B = 1; s.a = Math.max(0, Math.min(100, s.a)); s.b = Math.max(0, Math.min(100, s.b)); if (!TREE_EV[s.ev]) s.ev = 'both'; },
  ctl:s => selC(s, 'mode', 'Model', [['bag', 'two draws from a bag'], ['ind', 'two independent events']])
    + (s.mode === 'bag' ? rngC(s, 'R', s.la, 1, 60) + rngC(s, 'B', s.lb, 1, 60) + selC(s, 'rep', 'Replacement', [[0, 'without'], [1, 'with']], true) : rngC(s, 'a', `P(${s.la}) %`, 0, 100) + rngC(s, 'b', `P(${s.lb}) %`, 0, 100))
    + selC(s, 'ev', 'Event', [['both', 'both'], ['none', s.mode === 'ind' ? 'neither' : 'both ' + s.lb], ['one', 'exactly one'], ['atl', 'at least one'], ['sec', 'second stage']]),
  draw:treeDraw};
const TREE_ITEMS = () => [
  XI('Bag 5 red, 4 black: two red without replacement', 'Book', 'A bag has 5 red and 4 black balls. Two balls are drawn one after the other without replacement. Find P(both red).',
    ['First red: 5/9. Then 4 red are left among 8: 4/8.', 'Multiply along the path: 5/9 × 4/8 = 20/72.', 'Answer: <b>5/18</b>'], {e:'F(5,9)*F(4,8)', v:'5/18'}, {s:{mode:'bag', R:5, B:4, rep:0, ev:'both', la:'red', lb:'black'}}),
  XI('Same bag, with replacement', 'Book', 'Same bag (5 red, 4 black), but the first ball is put back before the second draw. Find P(both red).',
    ['With replacement the bag is the same both times: 5/9 × 5/9.', 'Answer: <b>25/81</b>'], {e:'F(5,9)**2', v:'25/81'}, {s:{mode:'bag', R:5, B:4, rep:1, ev:'both', la:'red', lb:'black'}}),
  XI('Two kings without replacement', 'Book', 'Two cards are drawn one after another without replacement. Find the probability that both are kings.',
    ['4/52 × 3/51 = 12/2,652.', 'Answer: <b>1/221</b> (the same as ⁴C₂/⁵²C₂ in Section 9)'], {e:'F(4,52)*F(3,51)', v:'1/221'}, {s:{mode:'bag', R:4, B:48, rep:0, ev:'both', la:'king', lb:'other'}}),
  XI('Two shooters: at least one hit', 'Book', 'A hits a target with probability 1/2 and B with probability 3/4, independently. Find P(the target is hit).',
    ['Hit = at least one hits = 1 − P(both miss).', 'P(both miss) = 1/2 × 1/4 = 1/8.', '1 − 1/8', 'Answer: <b>7/8</b>'], {e:'1 - F(1,2)*F(1,4)', v:'7/8'}, {s:{mode:'ind', a:50, b:75, ev:'atl', la:'A hits', lb:'B hits'}}),
  XI('Coin and die: a head and a 6', 'Book', 'A coin is tossed and a die is thrown. Find P(head and 6).',
    ['The two results are independent: multiply.', '1/2 × 1/6', 'Answer: <b>1/12</b>'], {e:'F(1,2)*F(1,6)', v:'1/12'}),
  XI('Bag 5 red, 4 black: second ball red', 'Exam', 'From 5 red and 4 black balls, two are drawn without replacement. Find the probability that the second ball is red.',
    ['Two paths end in "second red": red–red and black–red.', '5/9 × 4/8 + 4/9 × 5/8 = 20/72 + 20/72 = 40/72.', 'Answer: <b>5/9</b> (the same as the first draw)'], {e:'F(5,9)*F(4,8) + F(4,9)*F(5,8)', v:'5/9'}, {s:{mode:'bag', R:5, B:4, rep:0, ev:'sec', la:'red', lb:'black'}}),
  XI('Two hearts without replacement', 'Exam', 'Two cards are drawn without replacement. Find P(both hearts).',
    ['13/52 × 12/51 = 156/2,652.', 'Answer: <b>1/17</b>'], {e:'F(13,52)*F(12,51)', v:'1/17'}, {s:{mode:'bag', R:13, B:39, rep:0, ev:'both', la:'heart', lb:'other'}}),
  XI('Two cards: exactly one heart', 'Exam', 'Two cards are drawn without replacement. Find P(exactly one heart).',
    ['Heart then other: 13/52 × 39/51. Other then heart: 39/52 × 13/51.', 'Sum = 2 × 507/2,652 = 1,014/2,652.', 'Answer: <b>13/34</b>'], {e:'2*F(13,52)*F(39,51)', v:'13/34'}, {s:{mode:'bag', R:13, B:39, rep:0, ev:'one', la:'heart', lb:'other'}}),
  XI('No rain on two days (P(rain) = 0.35)', 'Exam', 'The chance of rain on any day is 0.35, independently. Find P(no rain on two given days).',
    ['P(no rain) = 0.65 each day.', '0.65 × 0.65', 'Answer: <b>0.4225</b>'], {e:'F(65,100)**2', v:'0.4225'}, {s:{mode:'ind', a:35, b:35, ev:'none', la:'rain day 1', lb:'rain day 2'}}),
  XI('Two machines 85% and 90% reliable: both work', 'Exam', 'Two machines work independently with probabilities 0.85 and 0.9. Find P(both work).',
    ['0.85 × 0.9', 'Answer: <b>0.765</b>'], {e:'F(85,100)*F(90,100)', v:'0.765'}, {s:{mode:'ind', a:85, b:90, ev:'both', la:'M1 works', lb:'M2 works'}}),
  XI('Backup machines: 0.95 and 0.9', 'Commerce', 'A factory line runs if at least one of two independent machines works. They work with probabilities 0.95 and 0.9. Find (a) P(both work) (b) P(the line runs).',
    ['(a) 0.95 × 0.9 = 0.855.', '(b) 1 − P(both fail) = 1 − 0.05 × 0.1 = 1 − 0.005 = 0.995.', 'Answer: <b>(a) 0.855 (b) 0.995</b>'], {e:['F(95,100)*F(90,100)', '1 - F(5,100)*F(10,100)'], v:['0.855', '0.995']},
    {s:{mode:'ind', a:95, b:90, ev:'atl', la:'M1 works', lb:'M2 works'}, biz:'A backup machine raises uptime from 95% to 99.5%: downtime falls ten-fold. Banks, data centres and airlines build in redundancy for this reason.'}),
  XI('Box of 10 chargers, 3 faulty: both faulty', 'Commerce', 'A shop has 10 chargers, 3 of them faulty. Two are sold one after the other. Find P(both are faulty).',
    ['3/10 × 2/9 = 6/90.', 'Answer: <b>1/15</b>'], {e:'F(3,10)*F(2,9)', v:'1/15'}, {s:{mode:'bag', R:3, B:7, rep:0, ev:'both', la:'faulty', lb:'good'}, biz:'Without replacement the second chance drops from 3/10 to 2/9: every faulty unit sold makes the next sale safer.'}),
  XI('Two suppliers: exactly one on time', 'Commerce', 'Supplier P delivers on time with probability 0.8 and supplier Q with 0.7, independently. Find the probability that exactly one delivers on time.',
    ['P on time, Q late: 0.8 × 0.3 = 0.24.', 'P late, Q on time: 0.2 × 0.7 = 0.14.', '0.24 + 0.14', 'Answer: <b>0.38</b>'], {e:'F(8,10)*F(3,10) + F(2,10)*F(7,10)', v:'0.38'},
    {s:{mode:'ind', a:80, b:70, ev:'one', la:'P on time', lb:'Q on time'}, biz:'Purchase managers use such trees to decide whether to keep two suppliers: P(at least one on time) = 1 − 0.2 × 0.3 = 0.94.'}),
  XI('Two cards with replacement: both kings', 'Exam', 'A card is drawn, replaced, and a second card is drawn. Find P(both kings).',
    ['With replacement: 4/52 × 4/52 = 1/13 × 1/13.', 'Answer: <b>1/169</b>'], {e:'F(4,52)**2', v:'1/169'}, {s:{mode:'bag', R:4, B:48, rep:1, ev:'both', la:'king', lb:'other'}})];
RF.tree = () => `
<section class="panel">${secHead('tree', 'Things that happen one after another: draw a tree. Multiply along each branch, add the branches you want.')}
 ${bigIdea('<b>Multiplication rule:</b> P(A ∩ B) = P(A) × P(B | A). If A and B are <b>independent</b>, P(B | A) = P(B), so P(A ∩ B) = P(A) × P(B). <b>With replacement</b> the draws are independent; <b>without replacement</b> the second-stage fractions change. "At least one" = 1 − P(none).')}
 ${sceneHtml('tree', 'the tree grows, then the event lights up')}
 ${exHead}${xbox('tree', {items:TREE_ITEMS, gen:genOf('tree'), load:loadS('tree'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Redundancy and uptime', 'Two independent machines at 95% and 90%: the line stops only if both fail, P = 0.05 × 0.1 = 0.005.'],
  ['Two suppliers', 'Exactly one on time, both late, at least one on time: one tree, four paths, every question answered.'],
  ['Stock without replacement', 'Faulty units sold one after another change the odds for the next customer. The tree shows it branch by branch.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'P(A) = 0.6, P(B) = 0.5, A and B independent. P(A ∩ B) =', opts:['0.3', '1.1', '0.1', '0.5'], a:0, why:'Independent: 0.6 × 0.5 = 0.3.'})}
 ${tryM({q:'Two balls are drawn WITHOUT replacement from 3 red and 2 blue. P(both blue) =', opts:['1/10', '4/25', '2/5', '1/5'], a:0, why:'2/5 × 1/4 = 2/20 = 1/10. 4/25 would be with replacement.'})}
 ${drillBox('tree')}
 ${traps(['Without replacement: the second denominator is one less (and the numerator too, if the same colour).', '"Exactly one" has two paths (A then not B, not A then B): add both.', 'Multiply along a path, add across paths; never add along a path.'])}</section>`;
AF.tree = () => sceneMount('tree');

/* =========================================================================================
   12 · CONDITIONAL PROBABILITY (two-way tables)
   ========================================================================================= */
const condG = (s, i, j) => ({r0:i === 0, r1:i === 1, c0:j === 0, c1:j === 1})[s.giv];
const condE = (s, i, j) => ({r0:i === 0, r1:i === 1, c0:j === 0, c1:j === 1})[s.ev];
const condP = s => { let g = 0, e = 0; [0, 1].forEach(i => [0, 1].forEach(j => { const v = s.n[2 * i + j]; if (condG(s, i, j)){ g += v; if (condE(s, i, j)) e += v; } })); return {num:e, den:g}; };
const condName = (s, k) => ({r0:s.lab[0], r1:s.lab[1], c0:s.lab[2], c1:s.lab[3]})[k];
function condDraw(s, t){
  const f1 = t > 0.35, f2 = t > 0.7, n = s.n, tot = n[0] + n[1] + n[2] + n[3], rs = [n[0] + n[1], n[2] + n[3]], cs = [n[0] + n[2], n[1] + n[3]];
  const cell = (i, j) => { const gv = condG(s, i, j), ev = condE(s, i, j), hit = f2 && gv && ev;
    return `<td style="font-size:1.15em;${f1 && !gv ? 'opacity:.25;' : ''}${hit ? 'background:var(--a1);color:#fff;font-weight:700;' : f1 && gv ? 'background:var(--paper);font-weight:600;' : ''}">${n[2 * i + j]}</td>`; };
  $('#condG').innerHTML = `<div class="tablewrap"><table><thead><tr><th class="txt"></th><th>${s.lab[2]}</th><th>${s.lab[3]}</th><th>Total</th></tr></thead><tbody>
   ${[0, 1].map(i => `<tr><td class="txt"><b>${s.lab[i]}</b></td>${cell(i, 0)}${cell(i, 1)}<td style="${f1 && s.giv === 'r' + i ? 'color:var(--a3);font-weight:700' : ''}">${rs[i]}</td></tr>`).join('')}
   <tr class="total"><td class="txt">Total</td><td style="${f1 && s.giv === 'c0' ? 'color:var(--a3);font-weight:700' : ''}">${cs[0]}</td><td style="${f1 && s.giv === 'c1' ? 'color:var(--a3);font-weight:700' : ''}">${cs[1]}</td><td>${tot}</td></tr></tbody></table></div>
   <p class="note">${!f1 ? 'The whole table is the sample space…' : !f2 ? `Given <b>${condName(s, s.giv)}</b>: everything else fades out. This row/column is the new sample space.` : `Inside it, the event <b>${condName(s, s.ev)}</b> is the orange cell.`}</p>`;
  const {num, den} = condP(s);
  $('#condR').innerHTML = `<div class="stats-row">${stat(`P(${condName(s, s.ev)} | ${condName(s, s.giv)})`, f2 ? `${num}/${den} = ${den ? QD(num, den) : '—'}` : '…', 'a1')}</div>
   <div class="stats-row">${stat('P(E ∩ G) = n(E ∩ G)/total', `${num}/${tot}`)}${stat('P(G)', `${den}/${tot}`, 'a3')}</div>
   <p class="note" style="margin:0">Same answer by the formula: P(E | G) = P(E ∩ G)/P(G) = (${num}/${tot}) ÷ (${den}/${tot}) = ${num}/${den}. The totals cancel: just count inside the given row or column.</p>`;
}
SC.cond = {secs:4, reCtl:true,
  def:() => ({lab:['Used coupon', 'No coupon', 'Bought', 'Did not buy'], n:[240, 60, 160, 540], giv:'r0', ev:'c0'}),
  fix:s => { s.n = s.n.map(v => Math.max(0, Math.min(9999, Math.round(+v) || 0))); if (!['r0', 'r1', 'c0', 'c1'].includes(s.giv)) s.giv = 'r0';
    const rowG = s.giv[0] === 'r'; if (!s.ev || (s.ev[0] === 'r') === rowG) s.ev = rowG ? 'c0' : 'r0';
    if (!condP(s).den){ const k = [0, 1, 2, 3].find(q => condG(s, q >> 1, q & 1)); s.n[k] = 1; } },
  ctl:s => [0, 1, 2, 3].map(k => numC(s, 'n.' + k, `${s.lab[k >> 1]} · ${s.lab[2 + (k & 1)]}`, 0, 9999, 76)).join('')
    + selC(s, 'giv', 'Given', [['r0', s.lab[0]], ['r1', s.lab[1]], ['c0', s.lab[2]], ['c1', s.lab[3]]])
    + selC(s, 'ev', 'Event', s.giv[0] === 'r' ? [['c0', s.lab[2]], ['c1', s.lab[3]]] : [['r0', s.lab[0]], ['r1', s.lab[1]]]),
  draw:condDraw};
const CT = (lab, n, giv, ev) => ({lab, n, giv, ev});
const COND_ITEMS = () => [
  XI('Two coins: both heads, given at least one head', 'Book', 'Two coins are tossed. Given that at least one shows a head, find the probability that both are heads.',
    ['Given "at least one head": the new sample space is {HH, HT, TH}, 3 outcomes.', 'Both heads: HH, 1 outcome.', 'Answer: <b>1/3</b> (not 1/4: the given information removed TT)'], {e:'F(1,3)', v:'1/3'}),
  XI('Two coins: both heads, given the first is a head', 'Book', 'Two coins are tossed. Given that the first coin shows a head, find P(both heads).',
    ['New sample space {HH, HT}.', 'Both heads: 1 of 2.', 'Answer: <b>1/2</b>'], {e:'F(1,2)', v:'1/2'}),
  XI('Boys who like Maths', 'Book', 'In a class, 10 boys like Maths and 15 do not; 8 girls like Maths and 7 do not. A boy is picked at random. Find P(he likes Maths).',
    ['Given "boy": 10 + 15 = 25 boys.', 'Of them, 10 like Maths.', '10/25', 'Answer: <b>0.4</b>'], {e:'F(10,25)', v:'0.4'}, {s:CT(['Boys', 'Girls', 'Like Maths', 'Do not'], [10, 15, 8, 7], 'r0', 'c0')}),
  XI('Pet owners: given a dog, P(owner is a girl)', 'Book', '41 girls and 45 boys own a dog; 8 girls and 6 boys own a cat. A dog owner is picked at random. Find P(the owner is a girl).',
    ['Given "dog": 41 + 45 = 86 dog owners.', 'Girls among them: 41.', 'Answer: <b>41/86</b>'], {e:'F(41,86)', v:'41/86'}, {s:CT(['Girls', 'Boys', 'Dog', 'Cat'], [41, 8, 45, 6], 'c0', 'r0')}),
  XI('Music and dance', 'Book', 'Of students who learn music, 25 also learn dance and 30 do not; of those who do not learn music, 15 learn dance and 30 do not. A dancer is picked. Find P(the dancer learns music).',
    ['Given "dance": 25 + 15 = 40.', 'Music among them: 25.', '25/40', 'Answer: <b>5/8</b>'], {e:'F(25,40)', v:'5/8'}, {s:CT(['Music', 'No music', 'Dance', 'No dance'], [25, 30, 15, 30], 'c0', 'r0')}),
  XI('P(B | A) from the formula', 'Book', 'P(A) = 0.6 and P(A ∩ B) = 0.3. Find P(B | A).',
    ['P(B | A) = P(A ∩ B)/P(A).', '0.3/0.6', 'Answer: <b>0.5</b>'], {e:'F(3,10)/F(6,10)', v:'0.5'}),
  XI('P(A ∩ B) from P(A) and P(B | A)', 'Book', 'P(A) = 0.3 and P(B | A) = 0.4. Find P(A ∩ B).',
    ['Multiplication rule: P(A ∩ B) = P(A) × P(B | A).', '0.3 × 0.4', 'Answer: <b>0.12</b>'], {e:'F(3,10)*F(4,10)', v:'0.12'}),
  XI('Patients with high BP: P(diabetic)', 'Exam', 'A clinic records: diabetic with high BP 35, diabetic with normal BP 45, not diabetic with high BP 30, not diabetic with normal BP 90. Given a diabetic patient, find P(high BP).',
    ['Given "diabetic": 35 + 45 = 80.', 'High BP among them: 35.', '35/80', 'Answer: <b>7/16</b>'], {e:'F(35,80)', v:'7/16'}, {s:CT(['Diabetic', 'Not diabetic', 'High BP', 'Normal BP'], [35, 45, 30, 90], 'r0', 'c0')}),
  XI('Sports: given a footballer, P(boy)', 'Exam', '30 boys and 20 girls play football; 30 boys and 20 girls play cricket. A football player is picked. Find P(it is a boy).',
    ['Given "football": 30 + 20 = 50.', 'Boys: 30.', 'Answer: <b>0.6</b>'], {e:'F(30,50)', v:'0.6'}, {s:CT(['Boys', 'Girls', 'Football', 'Cricket'], [30, 30, 20, 20], 'c0', 'r0')}),
  XI('Alarm system: given an alarm, P(real fire)', 'Exam', 'Records of 100 alarms: real fire with alarm 20, real fire without alarm 20, no fire with alarm 10, no fire without alarm 50. Given that there was a fire, find P(the alarm rang).',
    ['Given "fire": 20 + 20 = 40.', 'Alarm rang: 20.', 'Answer: <b>0.5</b>'], {e:'F(20,40)', v:'0.5'}, {s:CT(['Fire', 'No fire', 'Alarm', 'No alarm'], [20, 20, 10, 50], 'r0', 'c0')}),
  XI('P(A ∩ B) = P(A) × P(B | A): 0.15 and 0.3', 'Exam', '15% of a firm\'s invoices are overdue, and 30% of overdue invoices go to legal notice. Find P(an invoice is overdue AND goes to notice).',
    ['P(O ∩ N) = P(O) × P(N | O).', '0.15 × 0.3', 'Answer: <b>0.045</b>'], {e:'F(15,100)*F(3,10)', v:'0.045'}),
  XI('Coupon users who buy', 'Commerce', 'Of 1,000 shoppers: 240 used a coupon and bought, 60 used a coupon and did not buy, 160 had no coupon and bought, 540 had no coupon and did not buy. Find P(buys | used a coupon).',
    ['Given "used a coupon": 240 + 60 = 300.', 'Bought: 240.', '240/300', 'Answer: <b>0.8</b> (versus 160/700 ≈ 0.23 without a coupon)'], {e:'F(240,300)', v:'0.8'},
    {s:CT(['Used coupon', 'No coupon', 'Bought', 'Did not buy'], [240, 60, 160, 540], 'r0', 'c0'), biz:'P(buy | coupon) = 0.8 against P(buy | no coupon) ≈ 0.23: conditional probabilities are how marketers measure whether a campaign works.'}),
  XI('Defective item: which machine?', 'Commerce', 'Machine A made 600 items (12 defective) and machine B made 400 (16 defective). A defective item is found. Find P(it came from machine B).',
    ['Given "defective": 12 + 16 = 28 items.', 'From machine B: 16.', '16/28', 'Answer: <b>4/7</b>'], {e:'F(16,28)', v:'4/7'},
    {s:CT(['Machine A', 'Machine B', 'Defective', 'Good'], [12, 588, 16, 384], 'c0', 'r1'), biz:'B makes only 40% of output but 4/7 ≈ 57% of the defects: the quality team inspects B first. (In Class 12 this reverse question is Bayes\' theorem.)'}),
  XI('Loans repaid on time by salaried customers', 'Commerce', 'A bank: salaried customers 150 repaid on time, 50 late; self-employed 180 on time, 120 late. Find P(on time | salaried) and compare it with self-employed.',
    ['Given "salaried": 150 + 50 = 200; on time 150 → 150/200 = 3/4.', 'Self-employed: 180/300 = 3/5.', 'Answer: <b>3/4</b> (higher than 3/5 for self-employed)'], {e:'F(150,200)', v:'3/4'},
    {s:CT(['Salaried', 'Self-employed', 'On time', 'Late'], [150, 50, 180, 120], 'r0', 'c0'), biz:'Credit scoring is built from conditional probabilities like these: P(repays | profile).'})];
RF.cond = () => `
<section class="panel">${secHead('cond', 'Extra information shrinks the sample space. P(E | G) asks: among the outcomes where G happened, how many have E?')}
 ${bigIdea('<b>P(E | G) = P(E ∩ G)/P(G)</b> (G ≠ impossible). From a table: <b>count E inside the given row or column, divide by that row or column total</b>. Turned around it is the multiplication rule: P(E ∩ G) = P(G) × P(E | G). E and G are independent exactly when P(E | G) = P(E).')}
 ${sceneHtml('cond', 'the given row or column becomes the new sample space')}
 ${exHead}${xbox('cond', {items:COND_ITEMS, gen:genOf('cond'), load:loadS('cond'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Campaign results', 'P(buy | coupon) vs P(buy | no coupon) is the honest test of a coupon: compare within rows, not raw counts.'],
  ['Credit scoring', 'Banks estimate P(default | income type, history). Each number is a count inside a row of a huge table.'],
  ['Tracing defects', 'P(machine B | defective) tells the quality team where to look first. Class 12 extends this to Bayes\' theorem.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'A die shows an even number. P(it is a 6) =', opts:['1/3', '1/6', '1/2', '2/3'], a:0, why:'Given even: {2, 4, 6}; one of them is 6.'})}
 ${tryM({q:'P(A) = 0.5, P(A ∩ B) = 0.2. P(B | A) =', opts:['0.4', '0.1', '0.7', '2.5'], a:0, why:'0.2/0.5 = 0.4.'})}
 ${drillBox('cond')}
 ${traps(['P(E | G) ≠ P(G | E): "boys who like Maths" and "Maths-lovers who are boys" have different denominators.', 'Divide by the GIVEN total, not the grand total.', 'P(E | G) = P(E) only when E and G are independent.'])}</section>`;
AF.cond = () => sceneMount('cond');

/* =========================================================================================
   13 · EXPECTED VALUE (long-run average)
   ========================================================================================= */
const evX = s => { const den = s.f.reduce((a, b) => a + b, 0), num = s.x.reduce((a, x, i) => a + x * s.f[i], 0); return {num, den}; };
const EVC = {};
function evSim(s){
  const key = JSON.stringify([s.x, s.f, s.N, s.seed]); if (EVC[key]) return EVC[key];
  const r = rng(31 + 7919 * s.seed + s.N), den = s.f.reduce((a, b) => a + b, 0), out = []; let sum = 0;
  for (let i = 0; i < s.N; i++){ let u = r() * den, k = 0; while (k < s.f.length - 1 && u >= s.f[k]){ u -= s.f[k]; k++; } sum += s.x[k]; out.push(sum / (i + 1)); }
  return (EVC[key] = out); }
function evDraw(s, t){
  const {num, den} = evX(s), E = num / den, av = evSim(s), N = s.N, k = Math.max(1, Math.round(t * N)), W = 520, H = 250, L = 64, R = 508, T = 16, B = 214;
  let lo = Math.min(...s.x, E), hi = Math.max(...s.x, E); if (hi - lo < 1e-9){ lo -= 1; hi += 1; }
  const X = i => L + (i / N) * (R - L), Y = v => B - ((v - lo) / (hi - lo)) * (B - T);
  let g = `<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" style="stroke:var(--muted)"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" style="stroke:var(--muted)"/>`;
  [lo, (lo + hi) / 2, hi].forEach(v => { g += `<text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" style="fill:var(--muted);font-size:10px">${fmt(v, Math.abs(v) >= 100 ? 0 : 2)}</text>`; });
  if (lo < 0 && hi > 0) g += `<line x1="${L}" y1="${Y(0)}" x2="${R}" y2="${Y(0)}" style="stroke:var(--line)"/>`;
  g += `<line x1="${L}" y1="${Y(E)}" x2="${R}" y2="${Y(E)}" style="stroke:var(--a2);stroke-width:2;stroke-dasharray:6 4"/><text x="${R}" y="${Y(E) - 6}" text-anchor="end" style="fill:var(--a2)">E(X) = ${Q(num, den)}</text>`;
  const step = Math.max(1, Math.floor(k / 400)), pts = [];
  for (let i = 1; i <= k; i += step) pts.push(`${X(i).toFixed(1)},${Y(av[i - 1]).toFixed(1)}`);
  pts.push(`${X(k).toFixed(1)},${Y(av[k - 1]).toFixed(1)}`);
  g += `<polyline points="${pts.join(' ')}" style="fill:none;stroke:var(--a1);stroke-width:2"/><circle cx="${X(k).toFixed(1)}" cy="${Y(av[k - 1]).toFixed(1)}" r="4" style="fill:var(--a1)"/><text x="${R}" y="${H - 8}" text-anchor="end" style="fill:var(--muted)">plays →  ${N0(N)}</text>`;
  $('#evG').innerHTML = SVG(W, H, g, 'running average settles at the expected value');
  $('#evR').innerHTML = `<div class="tablewrap"><table><thead><tr><th>x</th><th>p</th><th>x · p</th></tr></thead><tbody>${s.x.map((x, i) => `<tr><td>${nn(x)}</td><td>${Q(s.f[i], den)}</td><td>${Q(x * s.f[i], den)}</td></tr>`).join('')}</tbody></table></div>
   <div class="stats-row">${stat('E(X) = Σ x · p', `${Q(num, den)}${Number.isInteger(E) ? '' : ' ≈ ' + fmt(E, 4)}`, 'a1')}${stat(`average of ${N0(k)} plays`, fmt(av[k - 1], 3), 'acc')}</div>`;
}
SC.ev = {secs:6, reCtl:true,
  def:() => ({x:[-98000, 2000], f:[1, 79], N:2000, seed:1}),
  fix:s => { s.x = s.x.map(v => Math.round(+v) || 0); s.f = s.f.map(v => Math.max(0, Math.round(+v) || 0)); if (!s.f.some(v => v > 0)) s.f[0] = 1; s.N = Math.max(10, Math.min(5000, s.N)); s.seed = Math.max(1, Math.min(20, s.seed)); },
  ctl:s => s.x.map((_, i) => numC(s, 'x.' + i, `x${i + 1}`, -999999, 999999, 92) + numC(s, 'f.' + i, `weight`, 0, 9999, 64)).join('') + rngC(s, 'N', 'plays', 10, 5000, 10) + rngC(s, 'seed', 'run number', 1, 20),
  draw:evDraw};
const EV_ITEMS = () => [
  XI('Heads in 2 coins', 'Book', 'Two coins are tossed. X = number of heads. Find E(X).',
    ['X = 0, 1, 2 with P = 1/4, 2/4, 1/4.', 'E(X) = 0 × 1/4 + 1 × 2/4 + 2 × 1/4 = 4/4.', 'Answer: <b>1</b>'], {e:'0*F(1,4) + 1*F(2,4) + 2*F(1,4)', v:'1'}, {s:{x:[0, 1, 2], f:[1, 2, 1]}}),
  XI('Heads in 3 coins', 'Book', 'Three coins are tossed. Find the expected number of heads.',
    ['X = 0, 1, 2, 3 with P = 1/8, 3/8, 3/8, 1/8.', 'E(X) = (0 + 3 + 6 + 3)/8 = 12/8.', 'Answer: <b>1.5</b>'], {e:'F(0*1+1*3+2*3+3*1, 8)', v:'1.5'}, {s:{x:[0, 1, 2, 3], f:[1, 3, 3, 1]}}),
  XI('Sum of two dice', 'Book', 'Two dice are thrown. Find the expected value of the sum.',
    ['Sums 2 to 12 occur 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 times out of 36.', 'Σ x · (count) = 252, so E = 252/36.', 'Answer: <b>7</b>'], {e:'F(sum(x*c for x, c in zip(range(2,13), [1,2,3,4,5,6,5,4,3,2,1])), 36)', v:'7'}, {s:{x:[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], f:[1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], N:3000}}),
  XI('Die game: win ₹28 on a 6, lose ₹8 otherwise', 'Book', 'A player wins ₹28 if a die shows 6 and loses ₹8 otherwise. Find the expected gain.',
    ['X = 28 with P = 1/6; X = −8 with P = 5/6.', 'E = 28/6 − 40/6 = −12/6.', 'Answer: <b>−2</b> (a loss of ₹2 a game on average)'], {e:'28*F(1,6) - 8*F(5,6)', v:'-2'}, {s:{x:[28, -8], f:[1, 5]}}),
  XI('P(X = x) = kx: find k and E(X)', 'Exam', 'X takes the values 1, 2, 3, 4 with P(X = x) = kx. Find k and E(X).',
    ['Probabilities add to 1: k(1 + 2 + 3 + 4) = 10k = 1 ⇒ k = 1/10.', 'E(X) = Σ x · kx = (1 + 4 + 9 + 16)/10 = 30/10.', 'Answer: <b>k = 1/10, E(X) = 3</b>'], {e:'F(1+4+9+16, 10)', v:'3'}, {s:{x:[1, 2, 3, 4], f:[1, 2, 3, 4]}}),
  XI('Fair prize for a ₹8 die game', 'Exam', 'A player pays ₹8 to roll a die and wins a prize if it shows 6. What prize makes the game fair (expected gain 0)?',
    ['Fair: expected prize = cost: Prize × 1/6 = 8.', 'Prize = 48. Check: net +40 with P 1/6, −8 with P 5/6: E = 40/6 − 40/6 = 0.', 'Answer: <b>₹48</b>'], {e:'8*6', v:48}, {s:{x:[40, -8], f:[1, 5]}}),
  XI('Cars per family (25 families)', 'Exam', 'In 25 families, 4 have no car, 6 have 1, 9 have 2, 4 have 3 and 2 have 4. Find the expected number of cars of a family picked at random.',
    ['E = (0 × 4 + 1 × 6 + 2 × 9 + 3 × 4 + 4 × 2)/25 = 44/25.', 'Answer: <b>44/25</b> = 1.76'], {e:'F(0*4+1*6+2*9+3*4+4*2, 25)', v:'44/25'}, {s:{x:[0, 1, 2, 3, 4], f:[4, 6, 9, 4, 2]}}),
  XI('Defectives in 2-item packs', 'Exam', 'Of 380 two-item packs, 182 have no defective item, 168 have one and 30 have two. Find the expected number of defectives per pack.',
    ['E = (0 × 182 + 1 × 168 + 2 × 30)/380 = 228/380.', 'Answer: <b>0.6</b>'], {e:'F(168+60, 380)', v:'0.6'}, {s:{x:[0, 1, 2], f:[182, 168, 30]}}),
  XI('Insurance: premium ₹2,000, claim ₹1,00,000 with P = 1/80', 'Commerce', 'An insurer charges ₹2,000. With probability 1/80 it pays a claim of ₹1,00,000. Find the insurer\'s expected profit per policy.',
    ['No claim: profit +2,000 (P = 79/80). Claim: 2,000 − 1,00,000 = −98,000 (P = 1/80).', 'E = (79 × 2,000 − 98,000)/80 = 60,000/80.', 'Answer: <b>₹750</b> per policy'], {e:'F(79*2000 - 98000, 80)', v:'750'},
    {s:{x:[-98000, 2000], f:[1, 79]}, biz:'One policy is a gamble for the insurer, but over thousands of policies the average profit settles near ₹750: watch the running average. That is why insurers need many customers.'}),
  XI('Raffle: 1,000 tickets at ₹50', 'Commerce', 'A charity sells 1,000 tickets at ₹50. Prizes: one of ₹10,000 and five of ₹2,000. Find a ticket buyer\'s expected gain.',
    ['Net gains: 9,950 (1 ticket), 1,950 (5 tickets), −50 (994 tickets).', 'E = (9,950 + 5 × 1,950 − 994 × 50)/1,000 = −30,000/1,000.', 'Answer: <b>−₹30</b> per ticket'], {e:'F(9950 + 5*1950 - 994*50, 1000)', v:'-30'},
    {s:{x:[9950, 1950, -50], f:[1, 5, 994]}, biz:'The buyer loses ₹30 a ticket on average: that ₹30 × 1,000 = ₹30,000 is what the charity raises.'}),
  XI('Extended warranty', 'Commerce', 'A shop sells a ₹1,500 extended warranty. One in five buyers makes a repair claim costing the shop ₹6,000. Find the shop\'s expected profit per warranty.',
    ['No claim: +1,500 (P = 4/5). Claim: 1,500 − 6,000 = −4,500 (P = 1/5).', 'E = (4 × 1,500 − 4,500)/5 = 1,500/5.', 'Answer: <b>₹300</b>'], {e:'F(4*1500 - 4500, 5)', v:'300'},
    {s:{x:[-4500, 1500], f:[1, 4]}, biz:'If the claim rate rises to 1 in 4, E = (3 × 1,500 − 4,500)/4 = 0: the warranty stops earning. Pricing depends on the probability.'}),
  XI('Daily demand for a product', 'Commerce', 'A shop sells 0, 1, 2 or 3 units of a costly item a day with probabilities 0.1, 0.3, 0.4, 0.2. Find the expected daily demand.',
    ['E = 0 × 0.1 + 1 × 0.3 + 2 × 0.4 + 3 × 0.2.', '= 0 + 0.3 + 0.8 + 0.6', 'Answer: <b>1.7</b> units a day'], {e:'F(0*1+1*3+2*4+3*2, 10)', v:'1.7'},
    {s:{x:[0, 1, 2, 3], f:[1, 3, 4, 2]}, biz:'Expected demand × 30 days ≈ 51 units a month: the starting point for the reorder quantity.'})];
RF.ev = () => `
<section class="panel">${secHead('ev', 'What do you get on average if the game, policy or day is repeated many times? Weight every outcome by its probability and add.')}
 ${bigIdea('<b>E(X) = Σ x · P(X = x)</b>: the long-run average. A game is <b>fair</b> when the expected gain is 0. Insurance premiums, warranty prices, raffle prizes and stock levels are all set from expected values. In Class 12 Ch 6 this becomes the mean of a probability distribution.')}
 ${sceneHtml('ev', 'thousands of plays: the running average settles')}
 ${exHead}${xbox('ev', {items:EV_ITEMS, gen:genOf('ev'), load:loadS('ev'), label:'Examples', preGen:3})}
</section>
${bizPanel([['Insurance premiums', 'Premium = expected claim + costs + margin. ₹1,00,000 × 1/80 = ₹1,250 expected claim, so a ₹2,000 premium leaves ₹750.'],
  ['Warranties and returns', 'Expected repair cost per unit decides the price of an extended warranty and the reserve for returns.'],
  ['Forecasting demand', 'Expected daily demand × lead time gives the stock to keep. Expected value turns uncertainty into one planning number.']])}
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'X = 10 with P = 0.3 and X = 0 with P = 0.7. E(X) =', opts:['3', '5', '10', '0.3'], a:0, why:'10 × 0.3 + 0 × 0.7 = 3.'})}
 ${tryM({q:'A game is fair when', opts:['the expected gain is 0', 'P(win) = 1/2', 'the prize equals the fee', 'every outcome is equally likely'], a:0, why:'Fair means no gain or loss on average: E(gain) = 0.'})}
 ${drillBox('ev')}
 ${traps(['Use NET gain (prize − fee) for every outcome, including losing ones.', 'Check that the probabilities add to 1 before you multiply.', 'E(X) need not be a possible value (1.7 units a day is fine).'])}</section>`;
AF.ev = () => sceneMount('ev');

/* =========================================================================================
   14 · WHERE IT IS USED
   ========================================================================================= */
const BRIDGE = [
  {g:'Applied Maths · Class 11', ch:'Ch 8', t:'Permutations & combinations', notes:'site/read/maths/ch08-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Counting_Probability_Lab.html', uses:['fcp', 'fact', 'perm', 'restr', 'comb', 'porc'],
   ex:'Words of 2 vowels and 3 consonants from DAUGHTER: ³C₂ × ⁵C₃ × 5! = <b>3,600</b>; committees of 7 from 9 boys and 4 girls with at least 3 girls: 504 + 84 = <b>588</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 9', t:'Probability', notes:'site/read/maths/ch09-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Counting_Probability_Lab.html', uses:['space', 'freq', 'urn', 'rules', 'tree', 'cond'],
   ex:'Two cards: P(both red or both kings) = (325 + 6 − 1)/1,326 = <b>55/221</b>; P(A) = 0.5, P(B) = 0.4, P(A ∩ B) = 0.1 give P(A ∪ B) = <b>0.8</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 4', t:'Sets (Venn diagrams)', notes:'site/read/maths/ch04-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Sets_Relations_Lab.html', uses:['rules', 'space'],
   ex:'n(A ∪ B) = n(A) + n(B) − n(A ∩ B): 60 + 40 − 15 = <b>85</b> students study Maths or Economics. The addition rule of probability is this formula divided by n(S).'},
  {g:'Applied Maths · Class 12', ch:'Ch 6', t:'Probability distributions', notes:'site/read/maths12/ch06-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Probability_Distributions_Lab.html', uses:['ev', 'tree', 'comb', 'cond'],
   ex:'Binomial: a machine makes 10% defectives; P(exactly 1 defective in 5) = ⁵C₁(0.1)(0.9)⁴ = <b>0.32805</b>. The mean of a distribution is E(X) = Σ x·p (Section 13).'},
  {g:'Applied Maths · Class 12', ch:'Ch 7', t:'Inferential statistics (sampling)', notes:'site/read/maths12/ch07-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Inferential_Statistics_Lab.html', uses:['comb', 'urn', 'freq'],
   ex:'Samples of size 2 drawn without replacement from a population of 5: ⁵C₂ = <b>10</b> equally likely samples. Their means form the sampling distribution.'}];
RF.bridge = () => `
<section class="panel">${secHead('bridge', 'Where each idea turns up in your chapters, with a worked line from each one.')}
 ${bigIdea('Counting is the engine of probability: whenever outcomes are equally likely, a probability is a count divided by a count. In Class 12 the same ideas grow into probability distributions (binomial, Poisson, normal) and sampling.')}
 ${[...new Set(BRIDGE.map(b => b.g))].map(k => `<h3>${k}</h3><div class="bridge">${BRIDGE.filter(b => b.g === k).map(b => `<div><h3>${b.ch} · ${b.t}</h3><div class="ex">${b.ex}</div>
   <div class="uses"><span class="lbl">Tools:</span>${b.uses.map(u => `<button class="btn small" data-go="${u}">${FND.num[u]}. ${FND.title[u]}</button>`).join('')}</div>
   <div class="actions">${hubLink(b.notes, '📘 Notes')}${b.lab ? hubLink(b.lab, '🧪 Chapter lab') : ''}</div></div>`).join('')}</div>`).join('')}
 <p class="note">The links open the Study Hub notes and labs. Inside the combined lab hub they open in the whole window.</p></section>`;

/* =========================================================================================
   15 · EXAM QUESTIONS (try first, then reveal one step at a time)
   e = the question as a Python expression (comb, perm, fact, F = Fraction), re-evaluated by tests/testF04.py
   ========================================================================================= */
const TOPF = {fcp:'Counting principle', fact:'Factorials', perm:'Permutations', restr:'Restrictions', comb:'Combinations', porc:'P or C', space:'Sample space', freq:'Relative frequency', urn:'Counting probability', rules:'Addition rule & odds', tree:'Independence & trees', cond:'Conditional', ev:'Expected value'};
const AR = '(a) Both A and R are true, and R is the correct explanation of A. (b) Both are true, but R is not the correct explanation of A. (c) A is true, R is false. (d) A is false, R is true.';
const S = (given, find, steps, ans, ansText, more = {}) => () => Object.assign({given, find, steps, ans, ansText}, more);
const SF = (given, find, steps, p, q, more = {}) => S(given, find, steps, p / q, Q(p, q), Object.assign({ph:'a fraction like 3/8, or a decimal'}, more));
const LET = L => ({check:chkLetter(L), ph:'a, b, c or d'});
const EXF = [
  {id:'e1', topic:'fcp', src:'Exam style', e:'perm(8,3)', q:'How many 5-digit telephone numbers can be made that start with 67, if no digit is repeated?', tpl:S(['digits 0–9', 'first two digits 6 and 7', 'no repetition'], 'how many numbers', ['6 and 7 are used: 8 digits are left for the last 3 places.', '8 × 7 × 6', 'Answer: <b>336</b>'], 336, '336')},
  {id:'e2', topic:'fcp', src:'Exam style', e:'5**3', q:'How many 3-digit numbers can be formed from the digits 1, 2, 3, 4, 5 if repetition is allowed?', tpl:S(['5 digits, none of them 0', 'repetition allowed'], 'how many numbers', ['Each of the 3 places: 5 ways.', '5 × 5 × 5', 'Answer: <b>125</b>'], 125, '125')},
  {id:'e3', topic:'fcp', src:'Case study', e:'3*2*2 + 2*3', q:'A customer will buy ONE device: a phone (3 brands, each in 2 colours and 2 storage sizes) or a tablet (2 brands, each with 3 models). How many choices does she have?', tpl:S(['phone: 3 × 2 × 2', 'tablet: 2 × 3'], 'number of choices', ['Phone: brand AND colour AND storage: 3 × 2 × 2 = 12.', 'Tablet: 2 × 3 = 6.', 'Phone OR tablet: 12 + 6.', 'Answer: <b>18</b>'], 18, '18')},
  {id:'e4', topic:'fact', src:'Exam style', e:'[n for n in range(2, 30) if F(fact(n), fact(n-2)) == 6][0]', q:'Find n if n!/(n − 2)! = 6.', tpl:S(['n!/(n − 2)! = n(n − 1)'], 'n', ['n(n − 1) = 6 = 3 × 2.', 'Answer: <b>n = 3</b>'], 3, 'n = 3', {check:chkN(3), ph:'n'})},
  {id:'e5', topic:'fact', src:'Exam style', e:'perm(7,2)', q:'Evaluate ⁷P₂ using factorials.', tpl:S(['ⁿPᵣ = n!/(n − r)!'], 'the value', ['⁷P₂ = 7!/5! = 7 × 6.', 'Answer: <b>42</b>'], 42, '42')},
  {id:'e6', topic:'fact', src:'Assertion–Reason', e:'1', q:`Assertion (A): 0! = 1.<br>Reason (R): n! = n × (n − 1)! for every n ≥ 1, and with n = 1 this gives 1! = 1 × 0!.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R is true for all n ≥ 1.', 'With n = 1: 1 = 1 × 0!, so 0! = 1: A is true and follows from R.', 'Answer: <b>(a)</b>'], NaN, '(a)', LET('a'))},
  {id:'e7', topic:'perm', src:'Exam style', e:'5*25*24', q:'How many 3-letter codes with all letters different can be made from A–Z if the code must start with a vowel?', tpl:S(['26 letters, 5 vowels', 'no repetition'], 'number of codes', ['First place: 5 vowels.', 'Then 25 and 24 letters for the other places.', '5 × 25 × 24', 'Answer: <b>3,000</b>'], 3000, '3,000')},
  {id:'e8', topic:'perm', src:'Exam style', e:'[n for n in range(3, 40) if perm(n,3) == 720][0]', q:'If ⁿP₃ = 720, find n.', tpl:S(['ⁿP₃ = n(n − 1)(n − 2)'], 'n', ['n(n − 1)(n − 2) = 720 = 10 × 9 × 8.', 'Answer: <b>n = 10</b>'], 10, 'n = 10', {check:chkN(10), ph:'n'})},
  {id:'e9', topic:'perm', src:'Exam style', e:'perm(26,4)', q:'How many 4-letter codes with all letters different can be formed from the 26 letters?', tpl:S(['26 letters', 'no repetition'], 'number of codes', ['²⁶P₄ = 26 × 25 × 24 × 23', 'Answer: <b>3,58,800</b>'], 358800, '3,58,800')},
  {id:'e10', topic:'perm', src:'Exam style', e:'9*8 + 4*8*8', q:'How many 3-digit even numbers have all their digits different?', tpl:S(['digits 0–9', 'last digit even', 'first digit not 0'], 'how many numbers', ['Case units = 0: hundreds 9 ways, tens 8 ways → 72.', 'Case units = 2, 4, 6 or 8 (4 ways): hundreds 8 ways (not 0, not the units digit), tens 8 ways → 4 × 64 = 256.', '72 + 256', 'Answer: <b>328</b>'], 328, '328')},
  {id:'e11', topic:'restr', src:'Exam style', e:'F(fact(11), fact(4)*fact(4)*fact(2))', q:'Find the number of arrangements of the letters of MISSISSIPPI.', tpl:S(['11 letters: I×4, S×4, P×2, M'], 'number of arrangements', ['11!/(4! 4! 2!)', '= 3,99,16,800/1,152', 'Answer: <b>34,650</b>'], 34650, '34,650')},
  {id:'e12', topic:'restr', src:'Exam style', e:'fact(4)*fact(3)', q:'4 boys and 3 girls stand in a row so that the girls are in the even places (2nd, 4th, 6th). In how many ways?', tpl:S(['7 places', 'girls in places 2, 4, 6'], 'number of ways', ['Girls in the 3 even places: 3! = 6.', 'Boys in the 4 odd places: 4! = 24.', '6 × 24', 'Answer: <b>144</b>'], 144, '144')},
  {id:'e13', topic:'restr', src:'Exam style', e:'fact(4)*fact(5)', q:'In how many arrangements of EQUATION do all the vowels come together?', tpl:S(['vowels E, U, A, I, O', 'consonants Q, T, N'], 'number of arrangements', ['Vowel block + 3 consonants = 4 units: 4! = 24.', 'Inside the block: 5! = 120.', '24 × 120', 'Answer: <b>2,880</b>'], 2880, '2,880')},
  {id:'e14', topic:'restr', src:'Exam style', e:'fact(3)*comb(4,3)*fact(3)', q:'In how many arrangements of ORANGE are no two vowels together?', tpl:S(['vowels O, A, E', 'consonants R, N, G'], 'number of arrangements', ['Consonants: 3! = 6 ways; they leave 4 gaps.', 'Choose 3 gaps: ⁴C₃ = 4; arrange the vowels: 3! = 6.', '6 × 4 × 6', 'Answer: <b>144</b>'], 144, '144')},
  {id:'e15', topic:'restr', src:'Exam style', e:'fact(4)', q:'In how many ways can 5 people sit around a round table?', tpl:S(['5 people', 'circular'], 'number of ways', ['Fix one person; arrange the other 4.', '(5 − 1)! = 4!', 'Answer: <b>24</b>'], 24, '24')},
  {id:'e16', topic:'comb', src:'Exam style', e:'comb(12,5)', q:'In how many ways can a team of 5 be chosen from 12 players?', tpl:S(['12 players', 'team of 5'], 'number of teams', ['¹²C₅ = (12 × 11 × 10 × 9 × 8)/120', 'Answer: <b>792</b>'], 792, '792')},
  {id:'e17', topic:'comb', src:'Exam style', e:'comb(20,3)', q:'Evaluate ²⁰C₃.', tpl:S(['ⁿCᵣ = n!/[r!(n − r)!]'], 'the value', ['(20 × 19 × 18)/(3 × 2 × 1) = 6,840/6', 'Answer: <b>1,140</b>'], 1140, '1,140')},
  {id:'e18', topic:'comb', src:'Exam style', e:'[n for n in range(2, 60) if comb(n,2) == 45][0]', q:'If ⁿC₂ = 45, find n.', tpl:S(['ⁿC₂ = n(n − 1)/2'], 'n', ['n(n − 1) = 90 = 10 × 9.', 'Answer: <b>n = 10</b>'], 10, 'n = 10', {check:chkN(10), ph:'n'})},
  {id:'e19', topic:'comb', src:'Case study', e:'comb(14,2)', q:'At a trade meeting each of 14 delegates shakes hands once with every other delegate. How many handshakes take place?', tpl:S(['14 delegates', 'one handshake per pair'], 'number of handshakes', ['A handshake is a pair: ¹⁴C₂.', '(14 × 13)/2', 'Answer: <b>91</b>'], 91, '91')},
  {id:'e20', topic:'comb', src:'Exam style', e:'comb(11,5)', q:'A shopkeeper chooses 5 of 11 new products to stock this month. How many choices does he have?', tpl:S(['11 products', 'choose 5'], 'number of choices', ['¹¹C₅ = (11 × 10 × 9 × 8 × 7)/120', 'Answer: <b>462</b>'], 462, '462')},
  {id:'e21', topic:'porc', src:'Exam style', e:'3**4', q:'In how many ways can 4 letters be posted in 3 letter boxes (any box can take any number of letters)?', tpl:S(['4 letters', '3 boxes', 'boxes can repeat'], 'number of ways', ['Each letter independently: 3 choices.', '3 × 3 × 3 × 3 = 3⁴', 'Answer: <b>81</b>'], 81, '81')},
  {id:'e22', topic:'porc', src:'Exam style', e:'comb(5,3)*comb(4,2)*fact(5)', q:'How many 5-letter words, each with 3 different consonants and 2 different vowels, can be made from 5 consonants and 4 vowels?', tpl:S(['5 consonants, 4 vowels'], 'number of words', ['Consonants: ⁵C₃ = 10. Vowels: ⁴C₂ = 6.', 'Arrange the 5 chosen letters: 5! = 120.', '10 × 6 × 120', 'Answer: <b>7,200</b>'], 7200, '7,200')},
  {id:'e23', topic:'porc', src:'Assertion–Reason', e:'4', q:`Assertion (A): a committee of 3 can be chosen from 10 people in 720 ways.<br>Reason (R): a committee is a selection, so order does not matter.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R is true.', 'A: ¹⁰C₃ = 120, not 720 (720 = ¹⁰P₃ treats the committee as ordered). A is false.', 'Answer: <b>(d)</b>'], NaN, '(d)', LET('d'))},
  {id:'e24', topic:'porc', src:'Case study', e:'comb(7,4)*comb(5,2)', q:'A board of 6 is formed with 4 of 7 shareholders and 2 of 5 independent experts. How many boards are possible?', tpl:S(['4 of 7', '2 of 5'], 'number of boards', ['Shareholders: ⁷C₄ = 35. Experts: ⁵C₂ = 10.', '35 × 10', 'Answer: <b>350</b>'], 350, '350')},
  {id:'e25', topic:'space', src:'Exam style', e:'F(4,36)', q:'Two dice are thrown. Find the probability that the sum is 9.', tpl:SF(['n(S) = 36'], 'P(sum 9)', ['Sum 9: (3, 6), (4, 5), (5, 4), (6, 3): 4 outcomes.', 'P = 4/36', 'Answer: <b>1/9</b>'], 1, 9)},
  {id:'e26', topic:'space', src:'Exam style', e:'F(13+4-1, 52)', q:'A card is drawn from a pack of 52. Find the probability that it is a spade or an ace.', tpl:SF(['13 spades, 4 aces, 1 ace of spades'], 'P(spade or ace)', ['13 + 4 − 1 = 16 cards.', 'P = 16/52', 'Answer: <b>4/13</b>'], 4, 13)},
  {id:'e27', topic:'space', src:'Exam style', e:'F(3,8)', q:'Three coins are tossed. Find P(exactly 2 heads).', tpl:SF(['n(S) = 8'], 'P(exactly 2 heads)', ['HHT, HTH, THH: 3 outcomes.', 'Answer: <b>3/8</b>'], 3, 8)},
  {id:'e28', topic:'space', src:'Exam style', e:'1 - F(comb(5,2), 216)', q:'Three dice are thrown. Find the probability that the sum is NOT 6.', tpl:SF(['n(S) = 6 × 6 × 6 = 216'], 'P(sum ≠ 6)', ['Sum 6: (1, 1, 4) in 3 orders, (1, 2, 3) in 6 orders, (2, 2, 2) once: 10 outcomes.', 'P(sum = 6) = 10/216.', 'P(sum ≠ 6) = 1 − 10/216 = 206/216', 'Answer: <b>103/108</b>'], 103, 108)},
  {id:'e29', topic:'freq', src:'Exam style', e:'450*F(1,6)', q:'A fair die is thrown 450 times. How many sixes should we expect?', tpl:S(['P(six) = 1/6', '450 throws'], 'expected number of sixes', ['Expected count = n × p.', '450 × 1/6', 'Answer: <b>75</b>'], 75, '75')},
  {id:'e30', topic:'urn', src:'Exam style', e:'F(comb(3,2), comb(10,2))', q:'A box of 10 bulbs has 3 defective. Two are picked at random. Find P(both defective).', tpl:SF(['3 defective, 7 good', 'draw 2 together'], 'P(both defective)', ['³C₂/¹⁰C₂ = 3/45', 'Answer: <b>1/15</b>'], 1, 15)},
  {id:'e31', topic:'urn', src:'Case study', e:'F(comb(11,3), comb(15,3))', q:'A lot of 15 items has 4 defective items. An inspector picks 3. Find the probability that none of them is defective.', tpl:SF(['4 defective, 11 good', 'sample of 3'], 'P(none defective)', ['¹¹C₃/¹⁵C₃ = 165/455', 'Answer: <b>33/91</b>'], 33, 91)},
  {id:'e32', topic:'urn', src:'Exam style', e:'1 - F(comb(5,2), comb(7,2))', q:'From 5 good and 2 defective items, 2 are picked. Find P(at least one defective).', tpl:SF(['5 good, 2 defective'], 'P(at least one defective)', ['P(none) = ⁵C₂/⁷C₂ = 10/21.', '1 − 10/21', 'Answer: <b>11/21</b>'], 11, 21)},
  {id:'e33', topic:'rules', src:'Exam style', e:'F(3,10)+F(2,10)-2*F(12,100)', q:'P(A) = 0.3, P(B) = 0.2 and P(A ∩ B) = 0.12. Find the probability that exactly one of A, B happens.', tpl:S(['P(A) = 0.3, P(B) = 0.2, P(A ∩ B) = 0.12'], 'P(exactly one)', ['Exactly one = P(A) + P(B) − 2P(A ∩ B).', '0.3 + 0.2 − 0.24', 'Answer: <b>0.26</b>'], 0.26, '0.26')},
  {id:'e34', topic:'rules', src:'Exam style', e:'F(4,13)', q:'The odds in favour of an event are 4 : 9. Find its probability.', tpl:SF(['odds in favour 4 : 9'], 'P(event)', ['P = 4/(4 + 9)', 'Answer: <b>4/13</b>'], 4, 13)},
  {id:'e35', topic:'tree', src:'Exam style', e:'F(5,10)*F(8,10)', q:'A and B are independent, P(A) = 0.5 and P(B) = 0.8. Find P(A ∩ B).', tpl:S(['independent'], 'P(A ∩ B)', ['P(A ∩ B) = P(A) × P(B) = 0.5 × 0.8', 'Answer: <b>0.4</b>'], 0.4, '0.4')},
  {id:'e36', topic:'tree', src:'Exam style', e:'F(13,52)**2', q:'A card is drawn, replaced, and another is drawn. Find P(both hearts).', tpl:SF(['with replacement'], 'P(both hearts)', ['Independent draws: 13/52 × 13/52 = 1/4 × 1/4.', 'Answer: <b>1/16</b>'], 1, 16)},
  {id:'e37', topic:'tree', src:'Case study', e:'F(6,10)*F(9,10)', q:'Two salespersons work independently. One closes a deal with probability 0.6, the other with 0.9. Find the probability that both close their deals.', tpl:S(['independent', '0.6 and 0.9'], 'P(both close)', ['0.6 × 0.9', 'Answer: <b>0.54</b>'], 0.54, '0.54')},
  {id:'e38', topic:'cond', src:'Exam style', e:'F(13,26)', q:'A card drawn from a pack is red. Find the probability that it is a heart.', tpl:SF(['given: red (26 cards)'], 'P(heart | red)', ['Red cards: 26; hearts among them: 13.', '13/26', 'Answer: <b>1/2</b>'], 1, 2)},
  {id:'e39', topic:'cond', src:'Case study', e:'F(8,10)*F(8,10)', q:'80% of a shop\'s visitors pick up a product, and 80% of those who pick it up buy it. Find the probability that a visitor buys the product.', tpl:S(['P(pick) = 0.8', 'P(buy | pick) = 0.8'], 'P(pick and buy)', ['P(pick ∩ buy) = P(pick) × P(buy | pick).', '0.8 × 0.8', 'Answer: <b>0.64</b>'], 0.64, '0.64')},
  {id:'e40', topic:'cond', src:'Exam style', e:'F(1,6)', q:'Two dice are thrown. Given that the first die shows 4, find P(sum = 9).', tpl:SF(['given: first die = 4'], 'P(sum 9 | first is 4)', ['The second die must show 5: 1 of its 6 faces.', 'Answer: <b>1/6</b>'], 1, 6)},
  {id:'e41', topic:'cond', src:'Assertion–Reason', e:'1', q:`Assertion (A): if P(B | A) = P(B), then A and B are independent.<br>Reason (R): A and B are independent when P(A ∩ B) = P(A) × P(B).<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R is the definition of independence.', 'If P(B | A) = P(B), then P(A ∩ B) = P(A)P(B | A) = P(A)P(B): A follows from R.', 'Answer: <b>(a)</b>'], NaN, '(a)', LET('a'))},
  {id:'e42', topic:'ev', src:'Exam style', e:'30*F(1,6) - 10', q:'A player pays ₹10 to roll a die and receives ₹30 if it shows 6. Find the expected gain per game.', tpl:S(['fee ₹10', 'prize ₹30 with P = 1/6'], 'expected gain', ['Expected prize = 30 × 1/6 = 5.', 'Expected gain = 5 − 10.', 'Answer: <b>−₹5</b> per game'], -5, '−5')},
  {id:'e43', topic:'ev', src:'Case study', e:'1500 - 40000*F(5,1000)', q:'An insurer charges a premium of ₹1,500 and pays ₹40,000 if a claim happens; P(claim) = 0.005. Find the expected profit per policy.', tpl:S(['premium ₹1,500', 'claim ₹40,000, P = 0.005'], 'expected profit', ['Expected claim = 40,000 × 0.005 = 200.', 'Expected profit = 1,500 − 200.', 'Answer: <b>₹1,300</b>'], 1300, '₹1,300')},
  {id:'e44', topic:'ev', src:'Exam style', e:'1*F(2,10)+2*F(6,10)+3*F(2,10)', q:'X takes the values 1, 2, 3 with probabilities 0.2, 0.6, 0.2. Find E(X).', tpl:S(['x: 1, 2, 3', 'p: 0.2, 0.6, 0.2'], 'E(X)', ['E(X) = 1(0.2) + 2(0.6) + 3(0.2) = 0.2 + 1.2 + 0.6', 'Answer: <b>2</b>'], 2, '2')}];
LAB.examples = EXF;
let EXFIL = 'all';
RF.ex = () => `
<section class="panel">${secHead('ex', `${EXF.length} exam-style questions: short answer, assertion–reason and case study. Write your answer first, then reveal one step at a time.`)}
 <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPF)].map(([k, v]) => `<button class="btn small ${EXFIL === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
 <div class="actions"><span class="lbl">New random problem:</span>${Object.keys(FND.drills).map(k => `<button class="btn small" data-gen="${k}">+ ${FND.drills[k].title}</button>`).join('')}</div></section>
<div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
<div class="grid2">${EXF.filter(e => EXFIL === 'all' || e.topic === EXFIL).map(e => exCard(buildEx(Object.assign({topicLabel:TOPF[e.topic]}, e)))).join('')}</div>`;
AF.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXFIL = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => { const k = b.dataset.gen, g = drillNext(k);
    $('#genBox').insertAdjacentHTML('afterbegin', exCard(buildEx({id:'g' + Date.now().toString(36) + rnd(10, 99), topic:k, topicLabel:FND.drills[k].title, src:'Random practice', q:g.q, tpl:() => Object.assign({given:[], find:'the answer'}, g)}), {fresh:true})); });
};

/* =========================================================================================
   16 · QUIZ · 17 · FORMULA SHEET
   ========================================================================================= */
RF.quiz = () => `<section class="panel">${secHead('quiz', 'Ten random questions from a bank of ' + QZ.bank.length + '. Each answer comes with its reason, and your best score is saved.')}<div id="quiz"></div></section>`;
AF.quiz = () => quizStart();
RF.sheet = () => `
<section class="panel">${secHead('sheet', 'Everything from this lab on one page. Read it the night before a test.')}
 ${table(['Idea', 'Rule', 'Example'], [
  ['Counting principle', 'AND (one stage after another) → multiply · OR (alternatives that cannot both happen) → add', '3 bags × 2 boxes × 2 bottles = 12; 13 or 7 books = 20'],
  ['Factorial', 'n! = n(n − 1)…1 · 0! = 1 · n! = n × (n − 1)!', '7! − 5! = 41 × 5! = 4,920'],
  ['Permutations', 'ⁿPᵣ = n!/(n − r)! (no repetition) · n<sup>r</sup> (repetition) · numbers: first place ≠ 0', '3-digit numbers from 0, 1, 3, 5, 8: 4 × 4 × 3 = 48'],
  ['Identical items', 'n!/(p! q! r! …)', 'COMMERCE: 8!/(2! 2! 2!) = 5,040'],
  ['Restrictions', 'together: tie into a block × arrange inside · not together = all − together · no two together: gaps · circle (n − 1)!', 'LAUGHTER, no two vowels together: 5! × ⁶C₃ × 3! = 14,400'],
  ['Combinations', 'ⁿCᵣ = n!/[r!(n − r)!] = ⁿPᵣ/r! · ⁿCᵣ = ⁿCₙ₋ᵣ · ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ', '⁸C₃ = 56; diagonals of a hexagon ⁶C₂ − 6 = 9'],
  ['Mixed problems', 'cases → add · inside a case select from each group → multiply · arrange only if order matters · at least one = all − none', 'at least 3 girls of 7 from 9 boys, 4 girls: 504 + 84 = 588'],
  ['Classical probability', 'P(E) = n(E)/n(S) (equally likely) · 0 ≤ P ≤ 1 · P(E′) = 1 − P(E)', 'two dice, sum 7: 6/36 = 1/6'],
  ['Empirical probability', 'times it happened ÷ number of trials · expected count = n × p', '17 defective in 2,000: 0.0085'],
  ['Drawing together', 'P(j of R) = ᴿCⱼ × ᴮCₖ₋ⱼ / ᴿ⁺ᴮCₖ', 'lot 20, 3 bad, test 2, accept: ¹⁷C₂/²⁰C₂ = 68/95'],
  ['Addition rule, odds', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B) · mutually exclusive: P(A ∩ B) = 0 · odds a : b in favour ⇔ P = a/(a + b)', '0.5 + 0.4 − 0.1 = 0.8'],
  ['Multiplication rule', 'P(A ∩ B) = P(A) × P(B | A) · independent: P(A) × P(B) · tree: multiply along, add across', '5 red, 4 black, two red without replacement: 5/9 × 4/8 = 5/18'],
  ['Conditional probability', 'P(E | G) = P(E ∩ G)/P(G) · in a table: count E inside the given row or column', 'coupon users who buy: 240/300 = 0.8'],
  ['Expected value', 'E(X) = Σ x·p · fair game: E(gain) = 0', 'premium ₹2,000, claim ₹1,00,000 with P 1/80: profit ₹750']], {txt:true})}</section>
<section class="panel"><h3>Where marks are lost</h3><ul class="clean">
 <li>Multiplying alternatives that should be added (one book from Indian OR foreign shelves).</li>
 <li>Letting a number start with 0; forgetting that a code (PIN) may start with 0.</li>
 <li>Using P where the question is a committee, team or sample (C), or C where posts or ranks differ (P).</li>
 <li>"Vowels not together" solved with the gap method (that answers "no two vowels together").</li>
 <li>"At least one" by ¹C₁ × the rest: it double counts. Use all − none.</li>
 <li>Two dice taken as 21 or 11 outcomes instead of 36 ordered pairs.</li>
 <li>P(A ∪ B) = P(A) + P(B) for events that overlap; calling mutually exclusive events independent.</li>
 <li>Drawing without replacement but keeping the same denominator for the second draw.</li>
 <li>Dividing by the grand total in a conditional probability instead of the given row or column total.</li>
 <li>Using the prize instead of the NET gain (prize − fee) in an expected value.</li></ul>
 <p class="note"><b>Book slips</b> (Class 11 Applied Maths): <b>Ch 8, Check Your Progress 8.2 Q4</b>: the key prints 210; recomputing gives <b>420</b>. <b>Ch 9, MCQ Q14</b>: the key prints 30%; the correct answer is <b>45%</b> (only Maths = P(M) − P(M ∩ E)). <b>Ch 9, MCQ Q20</b>: the key prints 331/1326 for "both red or both kings"; subtracting the pair of red kings counted twice gives 330/1326 = <b>55/221</b>. <b>Ch 9, Check Your Progress 9.2</b>: "sum less than 12" with two dice is called a sure event; it is "sum ≤ 12" (P(sum < 12) = 35/36). Every other example here was recomputed independently.</p></section>`;

/* =========================================================================================
   DRILLS (also the dropdowns' "+ 5 new examples" and the "+ random problem" buttons in Section 15)
   Every generator returns kind + p (the numbers printed in the question); tests/testF04.py solves each kind from p
   on its own (math.comb, itertools, fractions) and compares with ans.
   ========================================================================================= */
const G = (q, steps, ans, ansText, kind, p, more = {}) => Object.assign({q, steps, ans, ansText, kind, p}, more);
const GF = (q, steps, num, den, kind, p, more = {}) => G(q, steps, num / den, Q(num, den), kind, p, Object.assign({ph:'a fraction like 3/8, or a decimal'}, more));
const A = x => `Answer: <b>${x}</b>`;
const dd = x => fmt(x / 100, 2);          // a whole percent printed as a decimal: 35 → 0.35
const WORDS = ['COMMERCE', 'BALLOON', 'PEPPER', 'LEDGER', 'RUPEE', 'ASSETS', 'BALANCE', 'CHEQUE', 'SALES', 'TAXES', 'INDIA', 'BANANA', 'DEBTOR', 'PROFIT', 'MARKET', 'BUDGET', 'AUDIT', 'EQUITY', 'CREDIT', 'TRADE', 'STOCK', 'BONUS', 'RETAIL', 'LOSSES', 'ACCOUNT', 'DEPOSIT', 'INCOME', 'GOODS'];
const distinctW = WORDS.filter(w => new Set(w).size === w.length);
const vowelsOf = w => w.split('').filter(c => VOW.includes(c));

defDrill('fcp', {sec:'fcp', title:'Counting principle', gens:[
  () => { const n = pick([2, 3]), k = Array.from({length:n}, () => rnd(2, n === 3 ? 4 : 8)), it = pick([['shirts', 'trousers', 'caps'], ['starters', 'main courses', 'desserts'], ['routes to the hub', 'routes from the hub to the shop', 'delivery slots']]), N = k.reduce((a, b) => a * b, 1);
    return G(`A customer picks ${k.map((x, i) => `one of ${x} ${it[i]}`).join(n === 3 ? ', ' : ' and ').replace(/, (one of [^,]*)$/, ' and $1')}. In how many ways can the choice be made?`, ['Each choice follows the other: AND → multiply.', k.join(' × '), A(N0(N))], N, N0(N), 'and', {k}, {s:{n, k:[...k, 1, 1].slice(0, 3), mode:'and', names:it.map(x => x.split(' ')[0])}}); },
  () => { const k = [rnd(2, 15), rnd(2, 15)], N = k[0] + k[1];
    return G(`A buyer will take exactly ONE gift: one of ${k[0]} gift cards or one of ${k[1]} hampers. How many choices are there?`, ['Only one item, from one group or the other: OR → add.', `${k[0]} + ${k[1]}`, A(N)], N, String(N), 'or', {k}, {s:{n:2, k:[k[0], k[1], 1], mode:'or', names:['Gift cards', 'Hampers', '']}}); },
  () => { const n = rnd(3, 8), o = pick([2, 3, 4, 5]), N = o ** n;
    return G(`A test has ${n} questions, each with ${o} options. In how many ways can all ${n} be answered?`, [`Each question: ${o} ways, one after another.`, `${o}<sup>${n}</sup>`, A(N0(N))], N, N0(N), 'mcq', {n, o}); },
  () => { const L = rnd(1, 2), D = rnd(1, 3), N = 26 ** L * 10 ** D;
    return G(`A product code is ${L} letter${L > 1 ? 's' : ''} (A–Z) followed by ${D} digit${D > 1 ? 's' : ''} (0–9); repeats are allowed. How many codes are possible?`, [`Letters: 26<sup>${L}</sup>; digits: 10<sup>${D}</sup>.`, `26<sup>${L}</sup> × 10<sup>${D}</sup>`, A(N0(N))], N, N0(N), 'code', {L, D}); }]});

defDrill('fact', {sec:'fact', title:'Factorials', gens:[
  () => { const n = rnd(5, 12), m = rnd(n - 4, n - 1), N = fa(n) / fa(m);
    return G(`Evaluate ${n}!/${m}!.`, [`${n}! = ${Array.from({length:n - m}, (_, i) => n - i).join(' × ')} × ${m}!: cancel ${m}!.`, Array.from({length:n - m}, (_, i) => n - i).join(' × '), A(N0(N))], N, N0(N), 'ratio', {n, m}, {s:{n, r:n - m}}); },
  () => { const n = rnd(5, 12), r = rnd(2, n - 2), N = nC(n, r);
    return G(`Evaluate ${n}!/(${r}! × ${n - r}!).`, [`Cancel ${Math.max(r, n - r)}! from the top.`, `This is ${Cn(n, r)}.`, A(N0(N))], N, N0(N), 'ncr', {n, r}, {s:{n, r}}); },
  () => { const n = rnd(2, 9), k = n * (n + 1);
    return G(`Find n if (n + 1)! = ${k} × (n − 1)!.`, ['(n + 1)! = (n + 1) × n × (n − 1)!, so n(n + 1) = ' + k + '.', `${k} = ${n} × ${n + 1}.`, A('n = ' + n)], n, 'n = ' + n, 'solve', {k}, {ph:'n', check:chkN(n)}); },
  () => { const a = rnd(2, 6), b = rnd(2, 6), N = fa(a) + fa(b);
    return G(`Find ${a}! + ${b}!.`, [`${a}! = ${fa(a)}, ${b}! = ${fa(b)}.`, `${fa(a)} + ${fa(b)}`, A(N0(N))], N, N0(N), 'sum', {a, b}); }]});

defDrill('perm', {sec:'perm', title:'Permutations', gens:[
  () => { const n = rnd(4, 12), r = rnd(2, Math.min(5, n)), N = nP(n, r);
    return G(`Evaluate ${Pn(n, r)}.`, [`${r} factors, starting from ${n}.`, Array.from({length:r}, (_, i) => n - i).join(' × '), A(N0(N))], N, N0(N), 'npr', {n, r}, n <= 10 ? {s:{kind:'letters', n, r, rep:0}} : {}); },
  () => { const w = pick(distinctW), N = fa(w.length);
    return G(`In how many ways can all the letters of ${w} be arranged?`, [`${w} has ${w.length} different letters.`, `${w.length}!`, A(N0(N))], N, N0(N), 'all', {w}, w.length <= 8 ? {s:{kind:'custom', set:w, r:w.length, rep:0}} : {}); },
  () => { const d = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, rnd(4, 6)).sort((a, b) => a - b), r = rnd(2, Math.min(4, d.length)), z = d.includes(0), n = d.length, N = z ? (n - 1) * nP(n - 1, r - 1) : nP(n, r);
    return G(`How many ${r}-digit numbers can be formed from the digits ${d.join(', ')} if no digit is repeated?`, [z ? `First place: ${n - 1} ways (not 0).` : `First place: ${n} ways (there is no 0).`, z ? `Then ${Array.from({length:r - 1}, (_, i) => n - 1 - i).join(', ')} ways: ${n - 1} × ${Array.from({length:r - 1}, (_, i) => n - 1 - i).join(' × ')}.` : Array.from({length:r}, (_, i) => n - i).join(' × '), A(N0(N))], N, N0(N), 'digits', {d, r}, {s:{kind:'custom', set:d.join(''), r, rep:0, noz:1}}); },
  () => { const d = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, rnd(3, 6)).sort((a, b) => a - b), r = rnd(2, 4), z = d.includes(0), n = d.length, N = z ? (n - 1) * n ** (r - 1) : n ** r;
    return G(`How many ${r}-digit numbers can be formed from the digits ${d.join(', ')} if digits may be repeated?`, [z ? `First place: ${n - 1} ways (not 0); every other place: ${n} ways.` : `Every place: ${n} ways.`, z ? `${n - 1} × ${n}<sup>${r - 1}</sup>` : `${n}<sup>${r}</sup>`, A(N0(N))], N, N0(N), 'digitsR', {d, r}, {s:{kind:'custom', set:d.join(''), r, rep:1, noz:1}}); },
  () => { const L = rnd(3, 6), N = 10 ** L;
    return G(`How many ${L}-digit PINs (0–9, repeats allowed, may start with 0) are possible?`, [`10 choices for each of ${L} places.`, `10<sup>${L}</sup>`, A(N0(N))], N, N0(N), 'pin', {L}, L <= 6 ? {s:{kind:'digits', n:10, r:L, rep:1, noz:0}} : {}); },
  () => { const L = rnd(3, 6), N = nP(10, L);
    return G(`How many ${L}-digit PINs have all digits different (0 allowed anywhere)?`, [`${Pn(10, L)}`, Array.from({length:L}, (_, i) => 10 - i).join(' × '), A(N0(N))], N, N0(N), 'pinN', {L}, {s:{kind:'digits', n:10, r:L, rep:0, noz:0}}); }]});

defDrill('restr', {sec:'restr', title:'Restrictions', gens:[
  () => { const w = pick(WORDS.filter(x => x.length <= 8)), s = {w, mode:'all'}, N = wordCount(s);
    return G(`How many arrangements of the letters of ${w} are there?`, [`${w.length} letters; repeats: ${repTxt(w.split(''))}.`, `${w.length}!/(${denTxt(w.split(''))})`, A(N0(N))], N, N0(N), 'word', {w}, {s}); },
  () => { const w = pick(WORDS.filter(x => x.length <= 8)), x = pick([...new Set(w)]), s = {w, mode:'begin', x}, N = wordCount(s), r = w.split(''); r.splice(r.indexOf(x), 1);
    return G(`How many arrangements of the letters of ${w} begin with ${x}?`, [`Fix ${x} first; arrange the other ${w.length - 1} letters (repeats: ${repTxt(r)}).`, `${ovr(w.length - 1, r)}`, A(N0(N))], N, N0(N), 'begin', {w, x}, {s}); },
  () => { const w = pick(WORDS.filter(x => x.length <= 8 && vowelsOf(x).length >= 2)), s = {w, mode:'together'}, N = wordCount(s), {v, c} = splitW(w);
    return G(`In how many arrangements of ${w} do all the vowels come together?`, [`Vowel block + ${c.length} consonants = ${c.length + 1} units: ${ovr(c.length + 1, c)}.`, `Inside the block: ${ovr(v.length, v)}.`, A(N0(N))], N, N0(N), 'tog', {w}, {s}); },
  () => { const w = pick(WORDS.filter(x => { const t = splitW(x); return x.length <= 8 && t.v.length >= 2 && t.v.length <= t.c.length + 1; })), s = {w, mode:'apart'}, N = wordCount(s), {v, c} = splitW(w);
    return G(`In how many arrangements of ${w} are no two vowels together?`, [`Consonants first: ${ovr(c.length, c)}; they leave ${c.length + 1} gaps.`, `Choose ${v.length} gaps (${Cn(c.length + 1, v.length)}) and arrange the vowels in them (${ovr(v.length, v)}).`, A(N0(N))], N, N0(N), 'apart', {w}, {s}); },
  () => { const n = rnd(4, 10), N = fa(n - 1);
    return G(`In how many ways can ${n} people sit around a round table?`, ['Fix one person; arrange the rest.', `(${n} − 1)! = ${n - 1}!`, A(N0(N))], N, N0(N), 'circle', {n}); },
  () => { const n = rnd(4, 8), k = rnd(2, Math.min(3, n - 1)), N = fa(n - k + 1) * fa(k);
    return G(`${n} people stand in a row. In how many ways can they stand if ${k} particular people must be together?`, [`Tie the ${k} into one block: ${n - k + 1} units → ${n - k + 1}!.`, `Inside the block: ${k}!.`, A(N0(N))], N, N0(N), 'block', {n, k}); }]});

defDrill('comb', {sec:'comb', title:'Combinations', gens:[
  () => { const n = rnd(5, 20), r = rnd(2, Math.min(5, n - 1)), N = nC(n, r);
    return G(`Evaluate ${Cn(n, r)}.`, [`(${Array.from({length:r}, (_, i) => n - i).join(' × ')})/${r}!`, `= ${N0(nP(n, r))}/${fa(r)}`, A(N0(N))], N, N0(N), 'ncr', {n, r}, n <= 12 ? {s:{n, r}} : {}); },
  () => { const n = rnd(5, 30), N = nC(n, 2);
    return G(`At a meeting each of ${n} people shakes hands once with every other person. How many handshakes?`, [`A handshake is a pair: ${Cn(n, 2)}.`, `(${n} × ${n - 1})/2`, A(N0(N))], N, N0(N), 'hand', {n}, n <= 12 ? {s:{n, r:2}} : {}); },
  () => { const n = rnd(5, 15), N = nC(n, 3);
    return G(`${n} points lie on a circle. How many triangles have their corners at these points?`, [`Any 3 points make a triangle: ${Cn(n, 3)}.`, `(${n} × ${n - 1} × ${n - 2})/6`, A(N0(N))], N, N0(N), 'tri', {n}, n <= 12 ? {s:{n, r:3}} : {}); },
  () => { const n = rnd(5, 15), N = nC(n, 2) - n;
    return G(`How many diagonals does a polygon with ${n} sides have?`, [`Pairs of corners: ${Cn(n, 2)} = ${nC(n, 2)}.`, `Take away the ${n} sides.`, A(N0(N))], N, N0(N), 'diag', {n}); },
  () => { const a = rnd(4, 9), b = rnd(3, 8), x = rnd(1, Math.min(3, a)), y = rnd(1, Math.min(3, b)), N = nC(a, x) * nC(b, y);
    return G(`Choose ${x} of ${a} managers and ${y} of ${b} clerks for a project. In how many ways?`, [`${Cn(a, x)} = ${nC(a, x)} and ${Cn(b, y)} = ${nC(b, y)}.`, 'Managers AND clerks: multiply.', A(N0(N))], N, N0(N), 'two', {a, b, x, y}); }]});

defDrill('porc', {sec:'porc', title:'P or C', gens:[
  () => { const n = rnd(5, 15), r = rnd(2, 4), N = nP(n, r), posts = ['president', 'secretary', 'treasurer', 'auditor'].slice(0, r);
    return G(`In how many ways can a club of ${n} members choose a ${posts.slice(0, -1).join(', ')} and ${posts[posts.length - 1]} (${r} different posts, one person per post)?`, [`Different posts: order matters → ${Pn(n, r)}.`, Array.from({length:r}, (_, i) => n - i).join(' × '), A(N0(N))], N, N0(N), 'posts', {n, r}); },
  () => { const n = rnd(5, 15), r = rnd(2, 4), N = nC(n, r);
    return G(`In how many ways can a committee of ${r} be chosen from ${n} members?`, [`A committee is a selection → ${Cn(n, r)}.`, `${N0(nP(n, r))}/${r}!`, A(N0(N))], N, N0(N), 'team', {n, r}); },
  () => { const a = rnd(4, 8), b = rnd(2, 5), k = rnd(3, 4), N = nC(a + b, k) - nC(a, k);
    return G(`A committee of ${k} is chosen from ${a} men and ${b} women. In how many ways can it include at least one woman?`, [`All committees: ${Cn(a + b, k)} = ${nC(a + b, k)}.`, `With no woman: ${Cn(a, k)} = ${nC(a, k)}.`, `${nC(a + b, k)} − ${nC(a, k)}`, A(N0(N))], N, N0(N), 'atl', {a, b, k}, {s:{a, b, k, cond:'atleast', j:1, la:'men', lb:'women'}}); },
  () => { const c = rnd(4, 7), v = rnd(3, 5), x = rnd(2, 3), y = rnd(1, 2), N = nC(c, x) * nC(v, y) * fa(x + y);
    return G(`How many ${x + y}-letter words with ${x} different consonants and ${y} different vowel${y > 1 ? 's' : ''} can be formed from ${c} consonants and ${v} vowels?`, [`Select: ${Cn(c, x)} × ${Cn(v, y)} = ${nC(c, x)} × ${nC(v, y)}.`, `Arrange the ${x + y} letters: ${x + y}!.`, A(N0(N))], N, N0(N), 'selarr', {c, v, x, y}, {s:{a:c, b:v, k:x + y, cond:'exactly', j:y, la:'consonants', lb:'vowels'}}); }]});

const CARDEV = [['king', 'a king'], ['heart', 'a heart'], ['face', 'a face card (J, Q or K)'], ['red', 'a red card'], ['ace', 'an ace'], ['number', 'a number card (2 to 10)'], ['redface', 'a red face card'], ['blackface', 'a black face card'], ['kingheart', 'a king or a heart'], ['neither', 'neither a king nor a heart']];
defDrill('space', {sec:'space', title:'Sample space', gens:[
  () => { const v = rnd(2, 12), s = {x:'dice2', e:'sum', v}, {m} = spaceCount(s);
    return GF(`Two dice are thrown. Find the probability that the sum is ${v}.`, ['n(S) = 36.', `Pairs with sum ${v}: ${m}.`, A(Q(m, 36))], m, 36, 'dsum', {v}, {s}); },
  () => { const v = rnd(3, 12), s = {x:'dice2', e:'sumge', v}, {m} = spaceCount(s);
    return GF(`Two dice are thrown. Find P(sum ≥ ${v}).`, ['n(S) = 36.', `Pairs with sum ${v} or more: ${m}.`, A(Q(m, 36))], m, 36, 'dge', {v}, {s}); },
  () => { const v = rnd(2, 11), s = {x:'dice2', e:'sumle', v}, {m} = spaceCount(s);
    return GF(`Two dice are thrown. Find P(sum ≤ ${v}).`, ['n(S) = 36.', `Pairs with sum ${v} or less: ${m}.`, A(Q(m, 36))], m, 36, 'dle', {v}, {s}); },
  () => { const [e, t] = pick(CARDEV), s = {x:'card', e}, {m} = spaceCount(s);
    return GF(`A card is drawn from a well-shuffled pack of 52. Find the probability that it is ${t}.`, ['n(S) = 52.', `Cards that are ${t}: ${m}.`, A(Q(m, 52))], m, 52, 'card', {e}, {s}); },
  () => { const m = rnd(2, 4), h = rnd(0, m), f = nC(m, h);
    return GF(`${m} coins are tossed. Find P(exactly ${h} head${h === 1 ? '' : 's'}).`, [`n(S) = 2<sup>${m}</sup> = ${2 ** m}.`, `Choose which ${h} coin${h === 1 ? '' : 's'} show heads: ${Cn(m, h)} = ${f}.`, A(Q(f, 2 ** m))], f, 2 ** m, 'coins', {m, h}, m <= 3 ? {s:{x:['', 'coin1', 'coins2', 'coins3'][m], e:'heads', v:h}} : {}); },
  () => { const m = rnd(2, 4), h = rnd(1, m), f = Array.from({length:m - h + 1}, (_, i) => nC(m, h + i)).reduce((a, b) => a + b, 0);
    return GF(`${m} coins are tossed. Find P(at least ${h} head${h === 1 ? '' : 's'}).`, [`n(S) = ${2 ** m}.`, `Outcomes with ${h} or more heads: ${f}.`, A(Q(f, 2 ** m))], f, 2 ** m, 'coinsA', {m, h}, m <= 3 ? {s:{x:['', 'coin1', 'coins2', 'coins3'][m], e:'atleast', v:h}} : {}); },
  () => { const v = rnd(1, 5);
    return GF(`A die is thrown. Find P(a number greater than ${v}).`, [`Numbers ${v + 1} to 6: ${6 - v} of 6.`, A(Q(6 - v, 6))], 6 - v, 6, 'die', {v}, {s:{x:'die', e:'gt', v}}); }]});

defDrill('freq', {sec:'freq', title:'Relative frequency', gens:[
  () => { const n = pick([50, 80, 100, 120, 200, 250, 400, 500]), k = rnd(1, n - 1), what = pick(['a customer paid by card', 'a parcel arrived late', 'a call was a complaint', 'an item was defective']);
    return GF(`In ${n} trials, ${what} ${k} times. Estimate the probability.`, ['Relative frequency = times it happened ÷ trials.', `${k}/${n}`, A(QD(k, n))], k, n, 'rel', {k, n}); },
  () => { const n = pick([50, 100, 200, 250, 400, 500]), k = rnd(1, Math.floor(n / 4)), m = rnd(2, 20), N = n * m;
    return G(`${k} of ${n} sampled items were defective. How many defective items should be expected in a lot of ${N0(N)}?`, [`P(defective) ≈ ${k}/${n}.`, `${N0(N)} × ${k}/${n}`, A(N0(k * m))], k * m, N0(k * m), 'exp', {k, n, N}); },
  () => { const n = pick([20, 25, 40, 50, 100, 200]), k = rnd(1, n - 1);
    return GF(`A machine produced ${k} faulty items in ${n}. Estimate the probability that the next item is NOT faulty.`, [`P(faulty) ≈ ${k}/${n}.`, `1 − ${k}/${n} = ${n - k}/${n}`, A(QD(n - k, n))], n - k, n, 'comp', {k, n}); }]});

defDrill('urn', {sec:'urn', title:'Probability by counting', gens:[
  () => { const R = rnd(2, 8), B = rnd(2, 10), k = rnd(2, 3), j = rnd(Math.max(0, k - B), Math.min(R, k)), num = nC(R, j) * nC(B, k - j), den = nC(R + B, k);
    return GF(`A bag has ${R} red and ${B} blue balls. ${k} balls are drawn together. Find P(exactly ${j} red).`, [`All hands: ${Cn(R + B, k)} = ${den}.`, `${j} red and ${k - j} blue: ${Cn(R, j)} × ${Cn(B, k - j)} = ${num}.`, A(Q(num, den))], num, den, 'exact', {R, B, k, j}, {s:{R, B, k, mode:'exactly', j, la:'red', lb:'blue'}}); },
  () => { const D = rnd(1, 5), Gd = rnd(8, 20), k = rnd(2, 4), num = nC(Gd, k), den = nC(D + Gd, k);
    return GF(`A lot has ${D} defective and ${Gd} good items. A buyer tests ${k} at random and accepts the lot if all ${k} are good. Find P(accept).`, [`All samples: ${Cn(D + Gd, k)} = ${N0(den)}.`, `All good: ${Cn(Gd, k)} = ${N0(num)}.`, A(Q(num, den))], num, den, 'qc', {D, G:Gd, k}, {s:{R:D, B:Gd, k, mode:'exactly', j:0, la:'defective', lb:'good'}}); },
  () => { const D = rnd(2, 5), Gd = rnd(5, 15), k = rnd(2, 3), den = nC(D + Gd, k), num = den - nC(Gd, k);
    return GF(`A box has ${D} defective and ${Gd} good items. ${k} are drawn. Find P(at least one defective).`, [`P(none defective) = ${Cn(Gd, k)}/${Cn(D + Gd, k)} = ${Q(nC(Gd, k), den)}.`, `1 − ${Q(nC(Gd, k), den)}`, A(Q(num, den))], num, den, 'atl', {D, G:Gd, k}, {s:{R:D, B:Gd, k, mode:'atleast', j:1, la:'defective', lb:'good'}}); }]});

defDrill('rules', {sec:'rules', title:'Addition rule & odds', gens:[
  () => { const a = rnd(2, 8) * 5, b = rnd(2, 8) * 5, ab = rnd(Math.max(0, a + b - 100) / 5, Math.min(a, b) / 5) * 5, u = a + b - ab;
    return GF(`P(A) = ${dd(a)}, P(B) = ${dd(b)} and P(A ∩ B) = ${dd(ab)}. Find P(A ∪ B).`, ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B).', `${dd(a)} + ${dd(b)} − ${dd(ab)}`, A(dd(u))], u, 100, 'union', {a:a / 100, b:b / 100, ab:ab / 100}, {s:{a, b, ab}, ansText:dd(u)}); },
  () => { const a = rnd(2, 8) * 5, b = rnd(2, 8) * 5, ab = rnd(Math.max(1, (a + b - 100) / 5), Math.min(a, b) / 5) * 5, u = a + b - ab;
    return GF(`P(A) = ${dd(a)}, P(B) = ${dd(b)} and P(A ∪ B) = ${dd(u)}. Find P(A ∩ B).`, ['P(A ∩ B) = P(A) + P(B) − P(A ∪ B).', `${dd(a)} + ${dd(b)} − ${dd(u)}`, A(dd(ab))], ab, 100, 'inter', {a:a / 100, b:b / 100, u:u / 100}, {s:{a, b, ab}, ansText:dd(ab)}); },
  () => { const a = rnd(2, 8) * 5, b = rnd(2, 8) * 5, ab = rnd(Math.max(0, a + b - 100) / 5, Math.min(a, b) / 5) * 5, nn2 = 100 - (a + b - ab);
    return GF(`P(A) = ${dd(a)}, P(B) = ${dd(b)}, P(A ∩ B) = ${dd(ab)}. Find P(neither A nor B).`, [`P(A ∪ B) = ${dd(a + b - ab)}.`, `1 − ${dd(a + b - ab)}`, A(dd(nn2))], nn2, 100, 'neither', {a:a / 100, b:b / 100, ab:ab / 100}, {s:{a, b, ab}, ansText:dd(nn2)}); },
  () => { const a = rnd(4, 18) * 5, ab = rnd(1, a / 5 - 1) * 5;
    return GF(`P(A) = ${dd(a)} and P(A ∩ B) = ${dd(ab)}. Find P(A but not B).`, ['Only A = P(A) − P(A ∩ B).', `${dd(a)} − ${dd(ab)}`, A(dd(a - ab))], a - ab, 100, 'only', {a:a / 100, ab:ab / 100}, {ansText:dd(a - ab)}); },
  () => { const m = rnd(1, 9), n = rnd(1, 12), fav = Math.random() < 0.5;
    return fav ? GF(`The odds in favour of an event are ${m} : ${n}. Find its probability.`, [`P = ${m}/(${m} + ${n})`, A(Q(m, m + n))], m, m + n, 'odds', {m, n, fav:1})
      : GF(`The odds against an event are ${m} : ${n}. Find the probability that it happens.`, [`Odds against ${m} : ${n} → ${n} for, ${m} against.`, `P = ${n}/(${m} + ${n})`, A(Q(n, m + n))], n, m + n, 'odds', {m, n, fav:0}); }]});

defDrill('tree', {sec:'tree', title:'Independence & trees', gens:[
  () => { const R = rnd(2, 8), B = rnd(2, 8), T = R + B, num = R * (R - 1), den = T * (T - 1);
    return GF(`A bag has ${R} red and ${B} blue balls. Two are drawn one after another WITHOUT replacement. Find P(both red).`, [`${R}/${T} × ${R - 1}/${T - 1}`, `= ${num}/${den}`, A(Q(num, den))], num, den, 'wor', {R, B}, {s:{mode:'bag', R, B, rep:0, ev:'both', la:'red', lb:'blue'}}); },
  () => { const R = rnd(2, 8), B = rnd(2, 8), T = R + B;
    return GF(`A bag has ${R} red and ${B} blue balls. A ball is drawn, put back, and a second is drawn. Find P(both red).`, [`${R}/${T} × ${R}/${T}`, A(Q(R * R, T * T))], R * R, T * T, 'wr', {R, B}, {s:{mode:'bag', R, B, rep:1, ev:'both', la:'red', lb:'blue'}}); },
  () => { const a = rnd(2, 19) * 5, b = rnd(2, 19) * 5;
    return GF(`A and B are independent with P(A) = ${dd(a)} and P(B) = ${dd(b)}. Find P(A ∩ B).`, [`${dd(a)} × ${dd(b)}`, A(fmt(a * b / 10000, 4))], a * b, 10000, 'ind', {a:a / 100, b:b / 100}, {s:{mode:'ind', a, b, ev:'both', la:'A', lb:'B'}, ansText:fmt(a * b / 10000, 4)}); },
  () => { const a = rnd(2, 19) * 5, b = rnd(2, 19) * 5, num = 10000 - (100 - a) * (100 - b);
    return GF(`Two independent machines work with probabilities ${dd(a)} and ${dd(b)}. Find P(at least one works).`, [`P(both fail) = ${dd(100 - a)} × ${dd(100 - b)} = ${fmt((100 - a) * (100 - b) / 10000, 4)}.`, `1 − ${fmt((100 - a) * (100 - b) / 10000, 4)}`, A(fmt(num / 10000, 4))], num, 10000, 'atl', {a:a / 100, b:b / 100}, {s:{mode:'ind', a, b, ev:'atl', la:'M1 works', lb:'M2 works'}, ansText:fmt(num / 10000, 4)}); },
  () => { const a = rnd(2, 19) * 5, b = rnd(2, 19) * 5, num = a * (100 - b) + (100 - a) * b;
    return GF(`Two suppliers deliver on time with probabilities ${dd(a)} and ${dd(b)}, independently. Find P(exactly one is on time).`, [`${dd(a)} × ${dd(100 - b)} + ${dd(100 - a)} × ${dd(b)}`, A(fmt(num / 10000, 4))], num, 10000, 'one', {a:a / 100, b:b / 100}, {s:{mode:'ind', a, b, ev:'one', la:'S1 on time', lb:'S2 on time'}, ansText:fmt(num / 10000, 4)}); },
  () => { const a = rnd(2, 19) * 5, b = rnd(2, 19) * 5, num = (100 - a) * (100 - b);
    return GF(`P(rain on Monday) = ${dd(a)} and P(rain on Tuesday) = ${dd(b)}, independently. Find P(no rain on either day).`, [`${dd(100 - a)} × ${dd(100 - b)}`, A(fmt(num / 10000, 4))], num, 10000, 'none', {a:a / 100, b:b / 100}, {s:{mode:'ind', a, b, ev:'none', la:'rain Mon', lb:'rain Tue'}, ansText:fmt(num / 10000, 4)}); }]});

const CONDCTX = [[['Men', 'Women', 'Bought', 'Did not buy'], 'shoppers'], [['Salaried', 'Self-employed', 'Repaid on time', 'Late'], 'borrowers'], [['Machine A', 'Machine B', 'Defective', 'Good'], 'items'], [['Online', 'In store', 'Returned', 'Kept'], 'orders'], [['Urban', 'Rural', 'Uses UPI', 'Does not'], 'customers']];
defDrill('cond', {sec:'cond', title:'Conditional probability', gens:[
  () => { const [lab, who] = pick(CONDCTX), n = Array.from({length:4}, () => rnd(5, 120)), giv = pick(['r0', 'r1', 'c0', 'c1']), ev = giv[0] === 'r' ? pick(['c0', 'c1']) : pick(['r0', 'r1']), s = {lab, n, giv, ev}, {num, den} = condP(s);
    return GF(`Of some ${who}: ${lab[0]} & ${lab[2]}: ${n[0]}, ${lab[0]} & ${lab[3]}: ${n[1]}, ${lab[1]} & ${lab[2]}: ${n[2]}, ${lab[1]} & ${lab[3]}: ${n[3]}. One of the <b>${condName(s, giv)}</b> group is picked. Find P(${condName(s, ev)}).`, [`Given total (${condName(s, giv)}): ${den}.`, `${condName(s, ev)} inside it: ${num}.`, A(Q(num, den))], num, den, 'tab', {n, giv, ev}, {s}); },
  () => { const pa = pick([20, 40, 50, 60, 80]), pab = rnd(1, pa / 5 - 1) * 5;
    return GF(`P(A) = ${dd(pa)} and P(A ∩ B) = ${dd(pab)}. Find P(B | A).`, ['P(B | A) = P(A ∩ B)/P(A).', `${dd(pab)}/${dd(pa)}`, A(QD(pab, pa))], pab, pa, 'form', {pa:pa / 100, pab:pab / 100}); },
  () => { const pa = rnd(2, 19) * 5, pba = rnd(2, 19) * 5;
    return GF(`P(A) = ${dd(pa)} and P(B | A) = ${dd(pba)}. Find P(A ∩ B).`, ['P(A ∩ B) = P(A) × P(B | A).', `${dd(pa)} × ${dd(pba)}`, A(fmt(pa * pba / 10000, 4))], pa * pba, 10000, 'mult', {pa:pa / 100, pba:pba / 100}, {ansText:fmt(pa * pba / 10000, 4)}); },
  () => { const s2 = pick([4, 6, 8, 10]), c = 6 - Math.abs(7 - s2);
    return GF(`Two dice are thrown and the sum is ${s2}. Find the probability that both dice show the same number.`, [`Pairs with sum ${s2}: ${c}.`, `Only (${s2 / 2}, ${s2 / 2}) is a doublet.`, A(Q(1, c))], 1, c, 'dcond', {s:s2}); }]});

defDrill('ev', {sec:'ev', title:'Expected value', gens:[
  () => { const c = rnd(2, 10) * 5, k = rnd(2, 5), w = rnd(2, 12) * 10, num = w * (6 - k) - 6 * c;
    return GF(`A player pays ₹${c} to roll a die and wins ₹${w} if it shows a number greater than ${k}. Find the expected gain per game.`, [`P(win) = ${6 - k}/6.`, `Expected gain = ${w} × ${6 - k}/6 − ${c}`, A(Q(num, 6))], num, 6, 'game', {c, k, w}, {s:{x:[w - c, -c], f:[6 - k, k]}, ph:'₹ (negative for a loss)'}); },
  () => { const x = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b); let f; do { f = [rnd(1, 7), rnd(1, 7)]; f.push(10 - f[0] - f[1]); } while (f[2] < 1);
    const num = x.reduce((a, v, i) => a + v * f[i], 0);
    return GF(`X takes the values ${x.join(', ')} with probabilities ${f.map(v => dd(v * 10)).join(', ')}. Find E(X).`, ['E(X) = Σ x · p', x.map((v, i) => `${v}(${dd(f[i] * 10)})`).join(' + '), A(fmt(num / 10, 2))], num, 10, 'dist', {x, f:f.map(v => v / 10)}, {s:{x, f}, ansText:fmt(num / 10, 2)}); },
  () => { const q = pick([50, 100, 200, 250, 500]), P = rnd(2, 10) * 500, C = q * rnd(2, 20) * 50, E = P - C / q;
    return G(`An insurer charges ₹${N0(P)} a year and pays ₹${N0(C)} on a claim; 1 policy in ${q} claims. Find the expected profit per policy.`, [`Expected claim = ${N0(C)} × 1/${q} = ${N0(C / q)}.`, `${N0(P)} − ${N0(C / q)}`, A('₹' + nn(E))], E, '₹' + nn(E), 'ins', {P, C, q}, {s:{x:[P - C, P], f:[1, q - 1]}, ph:'₹'}); },
  () => { const m = rnd(1, 3), faces = [[6], [5, 6], [2, 4, 6]][m - 1], c = m * rnd(2, 10), prize = 6 * c / m;
    return G(`A game costs ₹${c} to play. A die is rolled and a prize is paid if it shows ${faces.join(' or ')}. What prize makes the game fair?`, [`P(win) = ${m}/6.`, `Fair: prize × ${m}/6 = ${c} ⇒ prize = ${c} × 6/${m}.`, A('₹' + prize)], prize, '₹' + prize, 'fair', {c, faces}, {s:{x:[prize - c, -c], f:[m, 6 - m]}, ph:'₹'}); }]});

/* =========================================================================================
   QUIZ BANK and READINESS CHECK
   ========================================================================================= */
const ARO = ['Both A and R are true, and R explains A', 'Both are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'];
QZ.bank = [
  {q:'A shop has 4 shirts and 3 trousers. A customer buys one shirt and one trouser in', opts:['12 ways', '7 ways', '4 ways', '3 ways'], a:0, why:'AND: 4 × 3 = 12.'},
  {q:'One item: a shirt (4) or a trouser (3). Choices:', opts:['7', '12', '1', '3'], a:0, why:'OR: 4 + 3 = 7.'},
  {q:'0! =', opts:['1', '0', 'undefined', '−1'], a:0, why:'By definition.'},
  {q:'8!/6! =', opts:['56', '2', '48', '1.33'], a:0, why:'8 × 7 = 56.'},
  {q:'⁶P₂ =', opts:['30', '15', '12', '36'], a:0, why:'6 × 5 = 30.'},
  {q:'⁶C₂ =', opts:['15', '30', '12', '36'], a:0, why:'30/2! = 15.'},
  {q:'¹⁰⁰C₉₈ =', opts:['4,950', '9,900', '100', '98'], a:0, why:'= ¹⁰⁰C₂ = (100 × 99)/2.'},
  {q:'If ⁿC₇ = ⁿC₅, then n =', opts:['12', '2', '35', '7'], a:0, why:'7 + 5 = 12.'},
  {q:'The number of 3-digit numbers with distinct digits from 0, 1, 2, 3 is', opts:['18', '24', '27', '64'], a:0, why:'3 × 3 × 2 = 18 (first digit not 0).'},
  {q:'Arrangements of the letters of BOOK:', opts:['12', '24', '6', '4'], a:0, why:'4!/2! = 12.'},
  {q:'Arrangements of the letters of PAPER:', opts:['60', '120', '30', '20'], a:0, why:'5!/2! = 60 (P twice).'},
  {q:'5 people around a round table can sit in', opts:['24 ways', '120 ways', '60 ways', '5 ways'], a:0, why:'(5 − 1)! = 24.'},
  {q:'A committee of 3 from 7 people:', opts:['35', '210', '21', '343'], a:0, why:'⁷C₃ = 35.'},
  {q:'A president and a secretary from 7 people:', opts:['42', '21', '49', '14'], a:0, why:'⁷P₂ = 42 (two different posts).'},
  {q:'Diagonals of a pentagon:', opts:['5', '10', '20', '3'], a:0, why:'⁵C₂ − 5 = 5.'},
  {q:'Handshakes among 8 people (each pair once):', opts:['28', '56', '64', '16'], a:0, why:'⁸C₂ = 28.'},
  {q:'4-digit PINs, repeats allowed:', opts:['10,000', '5,040', '9,000', '40'], a:0, why:'10⁴.'},
  {q:'Two dice: number of outcomes in the sample space', opts:['36', '12', '21', '11'], a:0, why:'6 × 6 ordered pairs.'},
  {q:'Two dice: P(sum = 7)', opts:['1/6', '7/36', '1/12', '1/7'], a:0, why:'6 favourable pairs out of 36.'},
  {q:'A card from 52: P(king)', opts:['1/13', '1/52', '1/4', '4/13'], a:0, why:'4/52.'},
  {q:'A card from 52: P(face card)', opts:['3/13', '1/13', '4/13', '3/52'], a:0, why:'12/52 (J, Q, K in 4 suits).'},
  {q:'Three coins: P(at least one head)', opts:['7/8', '3/8', '1/2', '1/8'], a:0, why:'1 − P(TTT) = 1 − 1/8.'},
  {q:'If P(E) = 0.35, P(not E) =', opts:['0.65', '0.35', '1.35', '0'], a:0, why:'1 − 0.35.'},
  {q:'Which can be a probability?', opts:['0.7', '1.2', '−0.1', '7/5'], a:0, why:'0 ≤ P ≤ 1.'},
  {q:'A coin is tossed 200 times and shows 116 heads. The relative frequency of heads is', opts:['0.58', '0.5', '0.42', '116'], a:0, why:'116/200.'},
  {q:'P(defective) = 0.02. Expected defectives in 3,000 items:', opts:['60', '6', '600', '20'], a:0, why:'3,000 × 0.02.'},
  {q:'From 3 red and 5 blue balls, 2 are drawn together. P(both red) =', opts:['3/28', '9/64', '3/8', '6/28'], a:0, why:'³C₂/⁸C₂ = 3/28.'},
  {q:'"At least one defective" is found most easily as', opts:['1 − P(none defective)', 'P(one) + P(one)', 'P(all defective)', '1 − P(all defective)'], a:0, why:'Complement of "none".'},
  {q:'P(A) = 0.4, P(B) = 0.5, P(A ∩ B) = 0.2. P(A ∪ B) =', opts:['0.7', '0.9', '0.2', '1.1'], a:0, why:'0.4 + 0.5 − 0.2.'},
  {q:'A and B are mutually exclusive, P(A) = 0.3, P(B) = 0.4. P(A ∪ B) =', opts:['0.7', '0.12', '0.58', '0.1'], a:0, why:'No overlap: just add.'},
  {q:'Odds in favour 2 : 3 means P =', opts:['2/5', '2/3', '3/5', '1/2'], a:0, why:'2/(2 + 3).'},
  {q:'A, B independent, P(A) = 0.3, P(B) = 0.6. P(A ∩ B) =', opts:['0.18', '0.9', '0.3', '0.72'], a:0, why:'0.3 × 0.6.'},
  {q:'Two balls without replacement from 4 red, 2 blue. P(both blue) =', opts:['1/15', '1/9', '1/3', '2/15'], a:0, why:'2/6 × 1/5 = 1/15.'},
  {q:'P(B | A) =', opts:['P(A ∩ B)/P(A)', 'P(A ∩ B)/P(B)', 'P(A) × P(B)', 'P(A)/P(B)'], a:0, why:'Divide by the probability of the GIVEN event.'},
  {q:'A die shows an odd number. P(it is prime) =', opts:['2/3', '1/2', '1/3', '1/6'], a:0, why:'Odd: {1, 3, 5}; prime among them: 3 and 5.'},
  {q:'X = 0, 1, 2 with P = 0.5, 0.3, 0.2. E(X) =', opts:['0.7', '1', '0.5', '1.5'], a:0, why:'0 + 0.3 + 0.4.'},
  {q:'A game costs ₹5; you win ₹20 with probability 1/5. Expected gain:', opts:['−₹1', '₹4', '₹0', '₹15'], a:0, why:'20 × 1/5 − 5 = −1.'},
  {q:'A: The number of ways to choose 2 of 5 books is 10.<br>R: ⁿCᵣ = n!/[r!(n − r)!].', type:'Assertion–Reason', opts:ARO, a:0, why:'⁵C₂ = 10, computed with R.'},
  {q:'A: P(A ∪ B) = P(A) + P(B) for any two events.<br>R: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).', type:'Assertion–Reason', opts:ARO, a:3, why:'A holds only for mutually exclusive events; R is the general rule.'},
  {q:'A: Two dice give 36 equally likely outcomes.<br>R: Each die has 6 faces and the dice are thrown one after the other or together.', type:'Assertion–Reason', opts:ARO, a:0, why:'6 × 6 by the counting principle; R explains A.'},
  {q:'A: An insurer charging ₹2,000 with a 1/80 chance of paying ₹1,00,000 expects ₹750 profit per policy.<br>R: A single policy always earns ₹750.', type:'Assertion–Reason', opts:ARO, a:2, why:'A is true (2,000 − 1,250). R is false: a single policy earns ₹2,000 or loses ₹98,000; ₹750 is the long-run average.'},
  {q:'A: Arrangements of COMMERCE = 8!/(2! 2! 2!).<br>R: Swapping two identical letters gives the same word.', type:'Assertion–Reason', opts:ARO, a:0, why:'Each repeated pair is divided out because swaps look the same.'},
  {q:'Case: a lot of 20 bulbs has 3 defective. A buyer tests 2 and accepts if both work. P(accept) ≈', opts:['0.716', '0.85', '0.15', '0.284'], a:0, type:'Case study', why:'¹⁷C₂/²⁰C₂ = 136/190 ≈ 0.716.'},
  {q:'Case: 240 of 300 coupon users bought, 160 of 700 non-users bought. P(buy | coupon) =', opts:['0.8', '0.4', '0.24', '0.6'], a:0, type:'Case study', why:'240/300.'},
  {q:'Case: two independent machines work with 0.9 each. P(at least one works) =', opts:['0.99', '0.81', '0.9', '1.8'], a:0, type:'Case study', why:'1 − 0.1 × 0.1.'}];
const READY = [
  {s:'fcp', q:'3 pens and 2 notebooks: one pen AND one notebook can be chosen in', opts:['6 ways', '5 ways', '3 ways', '2 ways'], a:0, why:'3 × 2.'},
  {s:'fact', q:'4! =', opts:['24', '10', '16', '4'], a:0, why:'4 × 3 × 2 × 1.'},
  {s:'fact', q:'6!/5! =', opts:['6', '1', '30', '120'], a:0, why:'6! = 6 × 5!.'},
  {s:'perm', q:'In how many orders can 3 different books stand on a shelf?', opts:['6', '3', '9', '27'], a:0, why:'3! = 6.'},
  {s:'restr', q:'The word NOON has how many different arrangements?', opts:['6', '24', '12', '4'], a:0, why:'4!/(2! 2!) = 6.'},
  {s:'comb', q:'Number of ways to choose 2 of 4 friends:', opts:['6', '12', '8', '4'], a:0, why:'⁴C₂ = 6: AB, AC, AD, BC, BD, CD.'},
  {s:'porc', q:'Choosing a captain and a vice-captain is a', opts:['permutation (order matters)', 'combination', 'neither', 'both'], a:0, why:'The two posts are different.'},
  {s:'space', q:'A die is thrown. P(4) =', opts:['1/6', '4/6', '1/4', '1/2'], a:0, why:'One face of six.'},
  {s:'space', q:'Two coins can land in how many ways?', opts:['4', '3', '2', '6'], a:0, why:'HH, HT, TH, TT.'},
  {s:'freq', q:'A team won 12 of its 20 matches. Estimated P(win) =', opts:['0.6', '0.4', '12', '0.12'], a:0, why:'12/20.'},
  {s:'urn', q:'A bag has 2 red and 3 blue balls. One is drawn. P(red) =', opts:['2/5', '2/3', '1/2', '3/5'], a:0, why:'2 of 5.'},
  {s:'rules', q:'P(rain) = 0.3. P(no rain) =', opts:['0.7', '0.3', '1.3', '0'], a:0, why:'1 − 0.3.'},
  {s:'tree', q:'A coin is tossed twice. P(head both times) =', opts:['1/4', '1/2', '1', '1/3'], a:0, why:'1/2 × 1/2.'},
  {s:'cond', q:'A die shows an even number. P(it is 4) =', opts:['1/3', '1/6', '1/2', '2/3'], a:0, why:'Even: {2, 4, 6}.'},
  {s:'ev', q:'You win ₹10 with probability 1/2 and nothing otherwise. On average you win', opts:['₹5', '₹10', '₹0', '₹2'], a:0, why:'10 × 1/2.'}].map(mixQ);

setupFoundation({id:'fnd04', ready:READY, groups:[
  ['Begin', [['start', 'Start here']]],
  ['Counting', [['fcp', 'Counting principle: AND × OR +'], ['fact', 'Factorials'], ['perm', 'Permutations (arrangements)'], ['restr', 'Identical letters & restrictions'], ['comb', 'Combinations (selections)'], ['porc', 'P or C? Mixed problems']]],
  ['Probability', [['space', 'Sample space & events'], ['freq', 'Experiments & relative frequency'], ['urn', 'Probability by counting'], ['rules', 'Complement, addition & odds'], ['tree', 'Independent events & trees'], ['cond', 'Conditional probability'], ['ev', 'Expected value']]],
  ['Bridge', [['bridge', 'Where it is used']]],
  ['Practice', [['ex', 'Exam questions'], ['quiz', 'Quiz'], ['sheet', 'Formula sheet & traps']]]]});
