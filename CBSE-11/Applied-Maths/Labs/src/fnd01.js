/* ================= Foundation lab F1 · Algebra & Exponents Toolkit =================
   For Class 11 Ch 1 (logs), 6 (G.P.), 7 (limits, derivatives), 13 (compound interest), 15–16 (lines, circles)
   and Class 12 Ch 2 (matrices), 3–5 (calculus). Built on kit.js + fnd.js. Every expected answer is recomputed
   independently in tests/testF01.py. */
const RF = LAB.render, AF = LAB.after;
const SUPU = {'0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹', '-':'⁻', '−':'⁻'};
const su = e => String(e).replace(/[0-9\-−]/g, c => SUPU[c]);
const sup = e => `<sup>${String(e).replace('-', M)}</sup>`;
const sg = x => x < 0 ? M + fr(-x) : fr(x);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const nz = (a, b) => { let v; do v = rnd(a, b); while (v === 0); return v; };
/* polynomial text, coefficients high → low degree: pTxt([2, −3, 1]) = "2x² − 3x + 1" */
function pTxt(cs, v = 'x'){
  const n = cs.length - 1; let s = '';
  cs.forEach((c, i) => { const d = n - i; if (Math.abs(c) < 1e-12) return;
    const neg = c < 0, ab = Math.abs(c), coef = (ab === 1 && d > 0) ? '' : fr(ab), vv = d === 0 ? '' : d === 1 ? v : v + su(d);
    s += s ? ` ${neg ? M : '+'} ` : (neg ? M : ''); s += coef + vv; });
  return s || '0';
}
const lin = (a, b, v = 'x') => pTxt([a, b], v);                       // ax + b
const par = (a, b, v = 'x') => `(${lin(a, b, v)})`;
const lin2 = (a, b, c) => `${pTxt([a, 0], 'x')}${b < 0 ? ` ${M} ` : ' + '}${Math.abs(b) === 1 ? '' : fr(Math.abs(b))}y = ${sg(c)}`; // ax + by = c (a, b ≠ 0)
function bigN(x){ if (!isFinite(x)) return '—'; if (Math.abs(x) >= 1e15) return x.toExponential(3).replace('e+', ' × 10^'); return Number.isInteger(x) ? x.toLocaleString('en-IN') : fr(x); }
const exprPow = (b, e) => `${b}${sup(e)}`;
const mi = v => v < 0 ? `(${sg(v)})` : sg(v);                               // bracket a negative after an operator
const ml = (a, b) => `${sg(a)} × ${b < 0 ? `(${sg(b)})` : b}`;          // 3 × (−2)

/* =========================================================================================
   0 · START
   ========================================================================================= */
RF.start = () => `
<section class="panel">
 <div class="eyebrow">Foundation lab · Class 11 Ch 1, 6, 7, 13, 15–16 · Class 12 Ch 2–5</div>
 <h2>One toolkit, every chapter</h2>
 <p class="lede">Most "I'm stuck" moments in Applied Maths are not about the chapter. They are one algebra step from Class 9–10 that has gone rusty. Here are three real ones:</p>
 <div class="story">
  <div><span class="k">CLASS 11 · CH 13</span><b>Riya knows A = P(1 + r)ⁿ.</b> She needs the number of years for ₹10,000 to become ₹20,000 at 8%. She reaches 2 = 1.08ⁿ and stops: n is stuck in the power.<span class="note">Tool: Section 3 (logs bring the power down).</span></div>
  <div><span class="k">CLASS 11 · CH 7</span><b>Arjun puts x = 3 into (x² − 9)/(x − 3)</b> and gets 0/0. He writes "not defined" and loses the marks. One factorisation turns it into x + 3, which gives 6.<span class="note">Tool: Section 5 (factorising).</span></div>
  <div><span class="k">CLASS 11 · CH 15</span><b>Meena must find the centre of x² + y² − 6x + 8y = 0.</b> The formula has slipped her mind. Completing the square turns it into (x − 3)² + (y + 4)² = 25, so the centre is (3, −4) and the radius is 5.<span class="note">Tool: Section 10 (completing the square).</span></div>
 </div>
 ${bigIdea('About ten algebra tools do most of the work in Applied Maths: <b>index laws, roots, exponential equations, expanding, factorising, rearranging a formula, linear, simultaneous and quadratic equations, and completing the square</b>. Each section below teaches one tool. Fix a tool once here and it works in every chapter.')}
</section>
<section class="panel"><h3>Readiness check: where should you start?</h3>${readyBox()}</section>
<section class="panel"><h3>How to use this lab</h3><ol class="clean" style="list-style:decimal">
 <li>Take the <b>readiness check</b> above. Do the sections marked <b>Revise</b> first, then go through the rest in order.</li>
 <li>In every section, play with the <b>playground</b> until the rule feels obvious. Then answer the <b>Try it</b> question before you look.</li>
 <li>Each section ends with an endless <b>drill</b>. A streak of 5 puts a ★ next to the section in the menu.</li>
 <li><b>Section 11</b> shows where each tool turns up in your chapters, with links to the Notes and the chapter labs.</li>
 <li>Finish with the <b>Exam questions</b> (steps revealed one at a time) and the <b>Quiz</b>. Aim for 9/10.</li></ol></section>
<section class="panel"><h3>Your progress</h3><p class="note">Saved in this browser. Click a card to open the section.</p>${progressCards()}</section>`;

/* =========================================================================================
   1 · INDEX LAWS
   ========================================================================================= */
RF.idx = () => `
<section class="panel">${secHead('idx', 'Powers are repeated multiplication. Every index law is just counting how many copies of the base you have.')}
 ${bigIdea('a' + sup('n') + ' means <b>n copies of a multiplied together</b>. When the base is the same, count the copies: multiplying <b>adds</b> the indices, dividing <b>subtracts</b> them, and a power of a power <b>multiplies</b> them.')}
 <div class="ctrl" id="ixC">
  <label>Law <select id="ixL"><option value="prod">a^m × a^n</option><option value="quot">a^m ÷ a^n</option><option value="pow">(a^m)^n</option><option value="pp">(a × b)^n</option></select></label>
  <label>a = <input type="range" id="ixA" min="2" max="5" value="2"><span class="val" id="ixAv"></span></label>
  <label>m = <input type="range" id="ixM" min="1" max="6" value="3"><span class="val" id="ixMv"></span></label>
  <label>n = <input type="range" id="ixN" min="1" max="5" value="2"><span class="val" id="ixNv"></span></label></div>
 <div id="ixOut" style="display:flex;flex-direction:column;gap:10px"></div></section>
<section class="panel"><h3>Why a${sup(0)} = 1 and a${sup('−n')} = 1/a${sup('n')}: walk down the ladder</h3>
 <p class="lede">Each step down the ladder divides by the base once. Keep going below a${sup(1)} and the pattern has no choice: you get 1, then fractions.</p>
 <div class="ctrl"><label>Base <select id="ldB"><option>2</option><option selected>3</option><option>5</option><option>10</option></select></label></div><div id="ldOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'What is 5' + sup(0) + ' + 2' + sup('−1') + '?', opts:['1/2', '3/2', '5/2', '0'], a:1, why:'5⁰ = 1 (any non-zero base to the power 0) and 2⁻¹ = 1/2, so the total is 1 + 1/2 = 3/2.'})}
 ${tryIt({q:'What is −2' + sup(4) + '?', opts:['16', '−16', '8', '−8'], a:1, why:'The power acts on 2 only: −2⁴ = −(2⁴) = −16. With brackets, (−2)⁴ = +16. Calculators and examiners both read it this way.'})}
 ${drillBox('idx')}
 ${traps(['(a + b)' + sup(2) + ' is <b>not</b> a' + sup(2) + ' + b' + sup(2) + '. Index laws work for products, not sums.', '2' + sup(3) + ' × 2' + sup(4) + ' = 2' + sup(7) + ', <b>not</b> 4' + sup(7) + ' and not 2' + sup(12) + '. The base stays the same and the indices are added.', 'a' + sup('m') + ' × b' + sup('n') + ' cannot be combined unless the bases match (or the indices match: a' + sup('n') + 'b' + sup('n') + ' = (ab)' + sup('n') + ').', 'A negative index means a fraction, not a negative number: 2' + sup('−3') + ' = 1/8, not −8.'])}</section>`;
function tiles(k, base, cls = '', crossed = 0){ let s = ''; for (let i = 0; i < k; i++) s += `<span class="tl ${cls}${i < crossed ? ' x' : ''}">${base}</span>`; return s; }
AF.idx = () => {
  const draw = () => {
    const L = $('#ixL').value, a = +$('#ixA').value, m = +$('#ixM').value, n = +$('#ixN').value, b = a + 1;
    $('#ixAv').textContent = a; $('#ixMv').textContent = m; $('#ixNv').textContent = n;
    $('#ixM').parentElement.hidden = L === 'pp';
    let html = '';
    if (L === 'prod'){
      html = `<div class="tiles">${tiles(m, a)}<span class="op">×</span>${tiles(n, a, 'b')}</div>
       <p>${a}${sup(m)} × ${a}${sup(n)} is ${m} copies of ${a} followed by ${n} more copies: <b>${m + n} copies</b> in all.</p>
       <div class="formula"><span class="f">a${sup('m')} × a${sup('n')} = a${sup('m + n')}</span><span class="f">${a}${sup(m)} × ${a}${sup(n)} = ${a}${sup(m + n)}</span><span class="f">check: ${bigN(a ** m)} × ${bigN(a ** n)} = ${bigN(a ** (m + n))} ✓</span></div>`;
    } else if (L === 'quot'){
      const c = Math.min(m, n), r = m - n;
      html = `<div class="fracbox"><div class="tiles">${tiles(m, a, '', c)}</div><div class="bar"></div><div class="tiles">${tiles(n, a, 'b', c)}</div></div>
       <p>${c} copies cancel from the top and the bottom (crossed out). ${r > 0 ? `${r} cop${r > 1 ? 'ies are' : 'y is'} left on top.` : r === 0 ? 'Nothing is left except 1. That is why a⁰ = 1.' : `${-r} cop${-r > 1 ? 'ies are' : 'y is'} left on the <b>bottom</b>. That is why a negative index means a fraction.`}</p>
       <div class="formula"><span class="f">a${sup('m')} ÷ a${sup('n')} = a${sup('m − n')}</span><span class="f">${a}${sup(m)} ÷ ${a}${sup(n)} = ${a}${sup(r)}${r < 0 ? ` = 1/${a}${sup(-r)}` : ''}</span><span class="f">check: ${bigN(a ** m)} ÷ ${bigN(a ** n)} = ${fr(a ** r)} ✓</span></div>`;
    } else if (L === 'pow'){
      html = `<div class="tiles">${Array.from({length:n}, () => `<span class="tgrp">${tiles(m, a)}</span>`).join('<span class="op">×</span>')}</div>
       <p>(${a}${sup(m)})${sup(n)} is ${n} groups, each with ${m} copies of ${a}: <b>${n} × ${m} = ${m * n} copies</b>.</p>
       <div class="formula"><span class="f">(a${sup('m')})${sup('n')} = a${sup('mn')}</span><span class="f">(${a}${sup(m)})${sup(n)} = ${a}${sup(m * n)}</span><span class="f">check: ${bigN(a ** m)}${sup(n)} = ${bigN(a ** (m * n))} ✓</span></div>`;
    } else {
      html = `<div class="tiles">${Array.from({length:n}, () => `<span class="tgrp"><span class="tl">${a}</span><span class="tl c">${b}</span></span>`).join('<span class="op">×</span>')}</div>
       <div class="tiles"><span class="op">regroup →</span>${tiles(n, a)}<span class="op">×</span>${tiles(n, b, 'c')}</div>
       <p>(${a} × ${b})${sup(n)} has ${n} copies of ${a} and ${n} copies of ${b}. Multiplication can be done in any order, so regroup them.</p>
       <div class="formula"><span class="f">(ab)${sup('n')} = a${sup('n')}b${sup('n')}</span><span class="f">(${a} × ${b})${sup(n)} = ${a}${sup(n)} × ${b}${sup(n)}</span><span class="f">check: ${bigN((a * b) ** n)} = ${bigN(a ** n)} × ${bigN(b ** n)} ✓</span></div>
       <div class="trap">The same trick does <b>not</b> work for a sum: (${a} + ${b})${sup(2)} = ${(a + b) ** 2}, but ${a}${sup(2)} + ${b}${sup(2)} = ${a * a + b * b}.</div>`;
    }
    $('#ixOut').innerHTML = html;
  };
  $$('#ixC input, #ixC select').forEach(e => e.oninput = draw); draw();
  const lad = () => { const B = +$('#ldB').value;
    $('#ldOut').innerHTML = table(['Power', 'Value', 'How you get it'], [4, 3, 2, 1, 0, -1, -2, -3].map(k => [`${B}${sup(k)}`, k >= 0 ? bigN(B ** k) : `1/${bigN(B ** -k)} = ${fmt(B ** k, 5)}`, k === 4 ? 'start here' : `${k === 0 ? `<b>${bigN(B)} ÷ ${B} = 1</b>` : k < 0 ? `<b>${fr(B ** (k + 1))} ÷ ${B} = ${fr(B ** k)}</b>` : `${bigN(B ** (k + 1))} ÷ ${B}`}`]), {txt:true, rowCls:i => i >= 4 ? 'hl' : ''}); };
  $('#ldB').oninput = lad; lad();
};

/* =========================================================================================
   2 · ROOTS, FRACTIONAL POWERS & SURDS
   ========================================================================================= */
RF.root = () => `
<section class="panel">${secHead('root', 'A fractional index is a root. Read a' + sup('m/n') + ' as "the n-th root of a, raised to the power m".')}
 ${bigIdea('a' + sup('1/n') + ' is the number that gives a when it is multiplied n times, so a' + sup('1/n') + ' = ⁿ√a. Then a' + sup('m/n') + ' = (ⁿ√a)' + sup('m') + '. <b>Take the root first</b>: the numbers stay small.')}
 <div class="ctrl" id="rtC"><label>n (root) <input type="range" id="rtN" min="2" max="5" value="3"><span class="val" id="rtNv"></span></label>
  <label>root value <input type="range" id="rtR" min="2" max="5" value="2"><span class="val" id="rtRv"></span></label>
  <label>m (power) <input type="range" id="rtM" min="-3" max="3" value="2"><span class="val" id="rtMv"></span></label></div>
 <div id="rtOut"></div></section>
<section class="panel"><h3>Surd simplifier: pull the largest square out of the root</h3>
 <div class="ctrl"><label>√ <input type="number" id="sdN" value="72" min="2" max="100000"></label></div><div id="sdOut"></div>
 <h3 style="margin-top:6px">Rationalising: no root left in the denominator</h3>
 <div class="ctrl" id="raC"><label>numerator c <input type="range" id="raC0" min="1" max="12" value="6"><span class="val" id="raCv"></span></label>
  <label>a <input type="range" id="raA" min="2" max="12" value="5"><span class="val" id="raAv"></span></label>
  <label>b <input type="range" id="raB" min="2" max="12" value="3"><span class="val" id="raBv"></span></label>
  <label>sign <select id="raS"><option value="-">√a − √b</option><option value="+">√a + √b</option></select></label></div><div id="raOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'Is √9 + √16 equal to √25?', opts:['Yes, both are 5', 'No: 7 ≠ 5', 'Only for positive numbers', 'It depends on the calculator'], a:1, why:'√9 + √16 = 3 + 4 = 7, but √25 = 5. Roots, like powers, do not split over a sum. They do split over a product: √(9 × 16) = √9 × √16 = 12.'})}
 ${tryIt({q:'8' + sup('2/3') + ' = ?', opts:['4', '16/3', '64/3', '512'], a:0, why:'Root first: ∛8 = 2. Then square it: 2² = 4. (The other route also works: 8² = 64 and ∛64 = 4.)'})}
 ${drillBox('root')}
 ${traps(['√(a + b) ≠ √a + √b. Roots split over products and quotients only.', '√50 + √18 is <b>not</b> √68. Simplify each one first: 5√2 + 3√2 = 8√2.', 'a' + sup('−1/2') + ' = 1/√a. The minus sign means "one over", the ½ means "square root".', 'To rationalise √a − √b, multiply the top and the bottom by √a + √b. Multiplying only the bottom changes the value.'])}</section>`;
AF.root = () => {
  const draw = () => {
    const n = +$('#rtN').value, r = +$('#rtR').value; let m = +$('#rtM').value; if (m === 0){ m = 1; $('#rtM').value = 1; }
    $('#rtNv').textContent = n; $('#rtRv').textContent = r; $('#rtMv').textContent = sg(m);
    const B = r ** n, v = r ** m, big = B ** Math.abs(m);
    $('#rtOut').innerHTML = `<div class="formula"><span class="f" style="font-size:20px">${B}${sup(`${m}/${n}`)}</span><span class="f">where ${B} = ${r}${sup(n)}</span></div>
     <div class="grid2"><div class="calc"><span class="lbl">Route 1 · root first (small numbers)</span><div>${n === 2 ? '√' : `<sup>${n}</sup>√`}${B} = <b>${r}</b> because ${r}${sup(n)} = ${B}</div><div>${r}${sup(m)} = <b>${fr(v)}</b></div></div>
      <div class="calc"><span class="lbl">Route 2 · power first (big numbers)</span><div>${B}${sup(Math.abs(m))} = ${bigN(big)}</div><div>${n === 2 ? '√' : `<sup>${n}</sup>√`}${bigN(big)} = ${bigN(r ** Math.abs(m))}${m < 0 ? `, and the minus sign gives 1/${bigN(r ** -m)}` : ''} = <b>${fr(v)}</b></div></div></div>
     <p class="note">Both routes give ${fr(v)}. Route 1 never needs a number bigger than ${B}.${m < 0 ? ' The negative index only puts the answer under 1.' : ''}</p>`;
  };
  $$('#rtC input').forEach(e => e.oninput = draw); draw();
  const sd = () => {
    const N = Math.max(2, Math.min(100000, Math.round(+$('#sdN').value || 2))), [k, m] = surd(N);
    const sq = []; for (let f = 2; f * f <= N; f++) if (N % (f * f) === 0) sq.push(f * f);
    $('#sdOut').innerHTML = `<div class="hist"><div>Square factors of ${N}: ${sq.length ? sq.join(', ') : 'none'}${sq.length ? ` → the largest is <b>${k * k}</b>` : ''}</div>
     ${m === 1 ? `<div>√${N} = <b>${k}</b> (a perfect square)</div>` : k === 1 ? `<div>√${N} is already in simplest form: no square number divides ${N}.</div>` : `<div>√${N} = √(${k * k} × ${m}) = √${k * k} × √${m} = <b>${k}√${m}</b></div>`}
     <div class="why">Check: ${k}√${m} ≈ ${fmt(k * Math.sqrt(m), 5)} and √${N} ≈ ${fmt(Math.sqrt(N), 5)} ✓</div></div>`;
  };
  $('#sdN').oninput = sd; sd();
  const ra = () => {
    const c = +$('#raC0').value, a = +$('#raA').value; let b = +$('#raB').value; const s = $('#raS').value;
    $('#raCv').textContent = c; $('#raAv').textContent = a; $('#raBv').textContent = b;
    if (a === b){ $('#raOut').innerHTML = '<p class="note">Pick a ≠ b (otherwise √a − √b = 0).</p>'; return; }
    const conj = s === '-' ? '+' : M, den = a - b, G = gcd(c, den), n1 = c / G, d1 = Math.abs(den) / G, neg = den < 0;
    const val = c / (Math.sqrt(a) + (s === '+' ? 1 : -1) * Math.sqrt(b));
    $('#raOut').innerHTML = `<div class="hist">
      <div>${F(c, `√${a} ${s === '-' ? M : '+'} √${b}`)} × ${F(`√${a} ${conj} √${b}`, `√${a} ${conj} √${b}`)} <span class="why">multiply by 1, written cleverly</span></div>
      <div>= ${F(`${c}(√${a} ${conj} √${b})`, `(√${a})² − (√${b})²`)} = ${F(`${c}(√${a} ${conj} √${b})`, `${a} − ${b}`)} <span class="why">(p + q)(p − q) = p² − q² removes the roots</span></div>
      <div>= <b>${neg ? M : ''}${d1 === 1 ? `${n1 === 1 ? '' : n1}(√${a} ${conj} √${b})` : F(`${n1 === 1 ? '' : n1}(√${a} ${conj} √${b})`, d1)}</b></div>
      <div class="why">Check: both sides ≈ ${fmt(val, 5)} ✓</div></div>`;
  };
  $$('#raC input, #raC select').forEach(e => e.oninput = ra); ra();
};

/* =========================================================================================
   3 · EXPONENTIAL EQUATIONS & THE LOG BRIDGE
   ========================================================================================= */
RF.expeq = () => `
<section class="panel">${secHead('expeq', 'When the unknown sits in the power, there are two moves: make the bases equal, or take logs.')}
 ${bigIdea('If a' + sup('p') + ' = a' + sup('q') + ', then p = q (for a > 0, a ≠ 1). So <b>write both sides as powers of the same base</b> and compare the indices. If no common base exists, <b>take logs</b>: a' + sup('x') + ' = b gives x = log b ÷ log a.')}
 <div class="actions"><button class="btn primary small" id="seNew">New equation</button><span class="note">Each one is solved by the same three steps.</span></div><div id="seOut"></div></section>
<section class="panel"><h3>Growth: how long until money doubles? (Class 11 Ch 13, Ch 6 G.P.)</h3>
 <div class="ctrl" id="grC"><label>P (₹) <input type="range" id="grP" min="1000" max="100000" step="1000" value="10000"><span class="val" id="grPv"></span></label>
  <label>rate r % <input type="range" id="grR" min="1" max="20" step="0.5" value="8"><span class="val" id="grRv"></span></label>
  <label>target × P <input type="range" id="grK" min="1.5" max="5" step="0.5" value="2"><span class="val" id="grKv"></span></label></div><div id="grOut"></div></section>
<section class="panel"><h3>Logs are index laws in disguise (Class 11 Ch 1)</h3>
 <p class="lede">log<sub>b</sub> x answers one question: <b>"b to what power gives x?"</b> So every log law is an index law read backwards.</p>
 ${table(['Index law', 'Log law (same fact)'], [['b' + sup('m') + ' × b' + sup('n') + ' = b' + sup('m + n'), 'log(xy) = log x + log y'], ['b' + sup('m') + ' ÷ b' + sup('n') + ' = b' + sup('m − n'), 'log(x/y) = log x − log y'], ['(b' + sup('m') + ')' + sup('n') + ' = b' + sup('mn'), 'log(x' + sup('n') + ') = n log x  ← this brings a power down'], ['b' + sup('0') + ' = 1', 'log 1 = 0'], ['b' + sup('1') + ' = b', 'log<sub>b</sub> b = 1']], {txt:true})}
 <div class="ctrl" id="lgC"><label>base b <select id="lgB"><option>2</option><option>3</option><option>4</option><option>5</option><option selected>10</option></select></label><label>x <input type="number" id="lgX" value="1000" min="0.0001" step="any"></label></div><div id="lgOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'If 3' + sup('x') + ' = 81, then 3' + sup('x − 2') + ' = ?', opts:['79', '9', '27', '4'], a:1, why:'3^(x − 2) = 3^x ÷ 3² = 81 ÷ 9 = 9. You never needed x itself (x = 4, so 3² = 9 checks).'})}
 ${tryIt({q:'Solve 2' + sup('x') + ' = 10.', opts:['x = 5', 'x = log 10 ÷ log 2 ≈ 3.32', 'x = log 2 ÷ log 10 ≈ 0.30', 'no solution'], a:1, why:'10 is not a power of 2, so take logs: x log 2 = log 10, x = 1 ÷ 0.30103 ≈ 3.32. Check: 2^3.32 ≈ 9.99.'})}
 ${drillBox('expeq')}
 ${traps(['4' + sup('x') + ' = 8 does <b>not</b> give x = 2. Write 2' + sup('2x') + ' = 2' + sup('3') + ', so x = 3/2.', 'log(a + b) ≠ log a + log b. The log of a <b>product</b> splits, not the log of a sum.', 'Before you take logs of P(1 + r)' + sup('n') + ', divide by P first: (1 + r)' + sup('n') + ' = A/P.', 'An answer such as n = 9.006 years means "after 10 complete years" if interest is added only once a year. Read the question.'])}</section>`;
function sameBaseEq(){
  for (;;){
    const p = pick([2, 3, 5]), u = rnd(1, p === 5 ? 2 : 3), v = rnd(1, p === 5 ? 2 : 3), a = rnd(1, 3), b = rnd(-3, 3), numRHS = Math.random() < 0.35;
    const c = numRHS ? 0 : rnd(1, 3), d = numRHS ? rnd(1, 3) : rnd(-3, 3);
    const den = u * a - v * c, num = v * d - u * b; if (den === 0) continue;
    const x = num / den; if (!Number.isInteger(x * 2) || Math.abs(x) > 12 || Math.abs(a * x + b) > 8) continue;
    const L = p ** u, Rb = p ** v; if (numRHS && Rb ** d > 5000) continue;
    const ex = (aa, bb) => aa === 0 ? sg(bb) : pTxt([aa, bb]);
    const lhs = exprPow(L, ex(a, b)), rhs = numRHS ? `${Rb ** d}` : exprPow(Rb, ex(c, d));
    const steps = [`Write both sides as powers of ${p}: ${L === p ? `${p}` : `${L} = ${p}${sup(u)}`}${numRHS ? `, and ${Rb ** d} = ${p}${sup(v * d)}` : Rb === p ? '' : `, and ${Rb} = ${p}${sup(v)}`}.`,
      `${numRHS ? `${p}${sup(u === 1 ? ex(a, b) : `${u}(${ex(a, b)})`)} = ${p}${sup(v * d)}` : `${p}${sup(u === 1 ? ex(a, b) : `${u}(${ex(a, b)})`)} = ${p}${sup(v === 1 ? ex(c, d) : `${v}(${ex(c, d)})`)}`}  (power of a power: multiply the indices)`,
      `Same base, so the indices are equal: ${ex(u * a, u * b)} = ${numRHS ? v * d : ex(v * c, v * d)}`,
      `${ex(den, 0)} = ${sg(num)} ⇒ x = ${fr(x)}`, `Check: put x = ${fr(x)} back: both sides = ${fr(L ** (a * x + b))}.`, `Answer: x = <b>${fr(x)}</b>`];
    return {q:`Solve ${lhs} = ${rhs}.`, given:[`${lhs} = ${rhs}`], find:'x', steps, ans:x, ansText:fr(x), ph:'x'};
  }
}
AF.expeq = () => {
  const se = () => { const g = sameBaseEq(); $('#seOut').innerHTML = `<p class="eqline">${g.q}</p><ol class="steps">${g.steps.map((s, i) => `<li ${i === g.steps.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`; };
  $('#seNew').onclick = se; se();
  const gr = () => {
    const P = +$('#grP').value, r = +$('#grR').value, k = +$('#grK').value, g = 1 + r / 100, n = Math.log(k) / Math.log(g), N = Math.max(10, Math.ceil(n) + 2);
    $('#grPv').textContent = '₹' + P.toLocaleString('en-IN'); $('#grRv').textContent = r + '%'; $('#grKv').textContent = k + '×';
    const pts = Array.from({length:N + 1}, (_, t) => [t, P * g ** t]);
    $('#grOut').innerHTML = `<div class="hist"><div>Amount after n years: A = P(1 + r)${sup('n')} = ${P.toLocaleString('en-IN')} × ${fmt(g, 3)}${sup('n')}</div>
      <div>Target A = ${k} × P ⇒ ${fmt(g, 3)}${sup('n')} = ${k} <span class="why">(divide by P first)</span></div>
      <div>Take logs: n × log ${fmt(g, 3)} = log ${k} ⇒ n = ${F('log ' + k, 'log ' + fmt(g, 3))} = ${F(fmt(Math.log10(k), 5), fmt(Math.log10(g), 5))} = <b>${fmt(n, 3)} years</b></div>
      <div class="why">With interest added once a year, the amount first reaches ${k} × P after <b>${Math.ceil(n - 1e-9)} complete years</b>.${k === 2 ? ` Rule of 72 shortcut: 72 ÷ ${r} ≈ ${fmt(72 / r, 1)} years.` : ''}</div></div>
     ${lineChart([{pts, color:'var(--a1)', dots:true, label:'A'}, {pts:[[0, k * P], [N, k * P]], color:'var(--muted)', dash:'5 4', label:`${k} × P`}], {h:240, xint:true, xl:'years', yfmt:t => '₹' + fmt(t, 0), aria:'growth of the amount'})}`;
  };
  $$('#grC input').forEach(e => e.oninput = gr); gr();
  const lg = () => {
    const b = +$('#lgB').value, x = +$('#lgX').value;
    if (!(x > 0)){ $('#lgOut').innerHTML = '<p class="trap">Logs exist only for x > 0: no power of a positive base is zero or negative.</p>'; return; }
    const v = Math.log(x) / Math.log(b), f = toFrac(Math.round(v * 1e9) / 1e9, 12), exact = f && Math.abs(b ** (f.n / f.d) - x) < 1e-9 * Math.max(1, x);
    $('#lgOut').innerHTML = `<div class="hist"><div>log<sub>${b}</sub> ${fmt(x, 6)} = "${b} to what power gives ${fmt(x, 6)}?"</div><div>= <b>${exact ? fr(f.n / f.d) : fmt(v, 5)}</b>${exact ? `, because ${b}${sup(fr(f.n / f.d))} = ${fmt(x, 6)} exactly` : ` (not a neat power, so use log ${fmt(x, 6)} ÷ log ${b})`}</div></div>`;
  };
  $('#lgB').oninput = lg; $('#lgX').oninput = lg; lg();
};

/* =========================================================================================
   4 · EXPANDING & IDENTITIES
   ========================================================================================= */
RF.expand = () => `
<section class="panel">${secHead('expand', 'Expanding means every term in the first bracket multiplies every term in the second. The area picture shows you every piece.')}
 ${bigIdea('(a + b)(c + d) is the area of a rectangle with sides a + b and c + d. Cut it into four pieces: <b>ac + ad + bc + bd</b>. For (a + b)' + sup(2) + ', two of the pieces are the same ab, which is where the <b>2ab</b> comes from.')}
 <div class="ctrl" id="arC"><label>a <input type="range" id="arA" min="1" max="9" value="5"><span class="val" id="arAv"></span></label>
  <label>b <input type="range" id="arB" min="1" max="9" value="3"><span class="val" id="arBv"></span></label>
  <label>c <input type="range" id="arCc" min="1" max="9" value="4"><span class="val" id="arCv"></span></label>
  <label>d <input type="range" id="arD" min="1" max="9" value="2"><span class="val" id="arDv"></span></label>
  <label><input type="checkbox" id="arSq"> square: (a + b)²</label></div>
 <div class="grid2" style="align-items:center"><div id="arSvg"></div><div id="arOut"></div></div></section>
<section class="panel"><h3>The identities, tested with your a and b</h3><div id="idOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'(x + 3)' + sup(2) + ' = ?', opts:['x² + 9', 'x² + 6x + 9', 'x² + 3x + 9', '2x + 6'], a:1, why:'(x + 3)(x + 3) = x² + 3x + 3x + 9. The two middle pieces give 6x. Put x = 1 to check: 4² = 16 and 1 + 6 + 9 = 16 ✓.'})}
 ${tryIt({q:'Use an identity to find 99' + sup(2) + ' in your head.', opts:['9801', '9881', '9999', '8901'], a:0, why:'(100 − 1)² = 10000 − 200 + 1 = 9801.'})}
 ${drillBox('expand')}
 ${traps(['(a + b)' + sup(2) + ' = a' + sup(2) + ' + 2ab + b' + sup(2) + '. Forgetting the 2ab is the most common algebra slip of all.', '(a − b)' + sup(2) + ' ends in <b>+ b' + sup(2) + '</b>: (−b)' + sup(2) + ' is positive.', '−(x − 3) = −x + 3. A minus sign in front of a bracket changes every sign inside it.', 'Check any expansion by putting x = 1 (or 2) into both sides. It takes 10 seconds.'])}</section>`;
AF.expand = () => {
  const draw = () => {
    const sq = $('#arSq').checked; if (sq){ $('#arCc').value = $('#arA').value; $('#arD').value = $('#arB').value; }
    $('#arCc').disabled = $('#arD').disabled = sq;
    const a = +$('#arA').value, b = +$('#arB').value, c = +$('#arCc').value, d = +$('#arD').value;
    $('#arAv').textContent = a; $('#arBv').textContent = b; $('#arCv').textContent = c; $('#arDv').textContent = d;
    const k = Math.min(300 / (a + b), 220 / (c + d)), W = (a + b) * k, H = (c + d) * k, o = 30;
    const rect = (x, y, w, h, col, t) => `<rect x="${o + x}" y="${o + y}" width="${w}" height="${h}" style="fill:color-mix(in srgb,${col} 22%,var(--paper));stroke:${col};stroke-width:2"/><text x="${o + x + w / 2}" y="${o + y + h / 2 + 5}" text-anchor="middle">${t}</text>`;
    $('#arSvg').innerHTML = `<svg class="area" viewBox="0 0 ${W + o + 10} ${H + o + 10}" role="img" aria-label="area model">
      ${rect(0, 0, a * k, c * k, 'var(--a1)', `ac=${a * c}`)}${rect(a * k, 0, b * k, c * k, 'var(--a2)', `bc=${b * c}`)}${rect(0, c * k, a * k, d * k, sq ? 'var(--a2)' : 'var(--a3)', `ad=${a * d}`)}${rect(a * k, c * k, b * k, d * k, 'var(--accent)', `bd=${b * d}`)}
      <text x="${o + a * k / 2}" y="${o - 10}" text-anchor="middle">a=${a}</text><text x="${o + a * k + b * k / 2}" y="${o - 10}" text-anchor="middle">b=${b}</text>
      <text x="${o - 8}" y="${o + c * k / 2 + 4}" text-anchor="end">c=${c}</text><text x="${o - 8}" y="${o + c * k + d * k / 2 + 4}" text-anchor="end">d=${d}</text></svg>`;
    $('#arOut').innerHTML = `<div class="hist"><div>(${a} + ${b})(${c} + ${d}) = ${a + b} × ${c + d} = <b>${(a + b) * (c + d)}</b></div>
      <div>ac + ad + bc + bd = ${a * c} + ${a * d} + ${b * c} + ${b * d} = <b>${a * c + a * d + b * c + b * d}</b> ✓</div>
      ${sq ? `<div class="tip" style="margin-top:6px">Square mode: the two pieces ad and bc are both ab = ${a * b} (same colour). Together they make <b>2ab = ${2 * a * b}</b>. a² + b² alone gives only ${a * a + b * b}, which is ${2 * a * b} short of ${(a + b) ** 2}.</div>` : '<div class="why">Every term of the first bracket meets every term of the second: 2 × 2 = 4 pieces.</div>'}</div>`;
    const A = a, B = b;
    $('#idOut').innerHTML = table(['Identity', 'Left side', 'Right side', ''], [
      ['(a + b)² = a² + 2ab + b²', (A + B) ** 2, A * A + 2 * A * B + B * B], ['(a − b)² = a² − 2ab + b²', (A - B) ** 2, A * A - 2 * A * B + B * B],
      ['(a + b)(a − b) = a² − b²', (A + B) * (A - B), A * A - B * B], ['(a + b)³ = a³ + b³ + 3ab(a + b)', (A + B) ** 3, A ** 3 + B ** 3 + 3 * A * B * (A + B)],
      ['(a − b)³ = a³ − b³ − 3ab(a − b)', (A - B) ** 3, A ** 3 - B ** 3 - 3 * A * B * (A - B)], ['a³ + b³ = (a + b)(a² − ab + b²)', A ** 3 + B ** 3, (A + B) * (A * A - A * B + B * B)],
      ['a³ − b³ = (a − b)(a² + ab + b²)', A ** 3 - B ** 3, (A - B) * (A * A + A * B + B * B)], ['<span style="color:var(--neg)">wrong: (a + b)² = a² + b²</span>', (A + B) ** 2, A * A + B * B]
    ].map(([t, l, r]) => [t, sg(l), sg(r), l === r ? '<span class="badge ok">✓ equal</span>' : '<span class="badge warn">✗ differ</span>']), {firstTxt:true}) + `<p class="note">Using a = ${A}, b = ${B} from the sliders above. Change them: the true identities stay equal for every value.</p>`;
  };
  $$('#arC input').forEach(e => e.oninput = draw); draw();
};

/* =========================================================================================
   5 · FACTORISING
   ========================================================================================= */
RF.factor = () => `
<section class="panel">${secHead('factor', 'Factorising is expanding run backwards: you are handed the area and must find the sides.')}
 ${bigIdea('Try the methods in this order: <b>(1) take out a common factor</b>, <b>(2) spot an identity</b> (a² − b², a perfect square), <b>(3) split the middle term</b>, <b>(4) group</b>. Always check by expanding back.')}
 <div class="ctrl" id="fcC"><label>a <input type="number" id="fcA" value="6"></label><label>b <input type="number" id="fcB" value="7"></label><label>c <input type="number" id="fcCc" value="-3"></label></div>
 <div class="actions"><span class="lbl">Try:</span>${[[6, 7, -3], [1, -5, 6], [2, 0, -8], [3, 12, 12], [1, 1, 1], [4, 0, -9], [2, -7, 0], [-1, 2, 15]].map(([a, b, c]) => `<button class="btn small" data-fc="${a},${b},${c}">${pTxt([a, b, c])}</button>`).join('')}</div>
 <div id="fcOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'What should you do first with 3x' + sup(2) + ' − 12?', opts:['Split the middle term', 'Take out the common factor 3', 'Use the quadratic formula', 'It cannot be factorised'], a:1, why:'3x² − 12 = 3(x² − 4) = 3(x − 2)(x + 2). The common factor first makes the identity a² − b² easy to see.'})}
 ${tryIt({q:'Which one does <b>not</b> factorise over the integers?', opts:['x² − 9', 'x² + 9', 'x² + 6x + 9', 'x² + 9x'], a:1, why:'x² + 9 is a <b>sum</b> of squares. There is no a² + b² identity, and its D = 0 − 36 < 0. The others are (x − 3)(x + 3), (x + 3)² and x(x + 9).'})}
 ${drillBox('factor')}
 ${traps(['Take out the common factor first. 2x² − 8 = 2(x − 2)(x + 2), not (2x − 4)(x + 2) left half-finished.', 'For ax² + bx + c the two numbers must multiply to <b>a × c</b> (not just c) and add to b.', 'A limit such as (x² − 9)/(x − 3) at x = 3 is never "0/0, so not defined". Factorise, cancel (x − 3), then put x = 3.', 'Check the signs: (x − 3)(x + 2) = x² − x − 6, but (x + 3)(x − 2) = x² + x − 6.'])}</section>`;
/* factorise ax² + bx + c over the integers; returns {steps, ans text, factored?} */
function factorQ(a, b, c){
  const steps = []; let g = gcd(gcd(a, b), c) || 1; if (a < 0) g = -g;
  const A = a / g, B = b / g, C = c / g, pre = g === 1 ? '' : g === -1 ? M : fr(g);
  steps.push(g === 1 ? `No common factor in ${sg(a)}, ${sg(b)}, ${sg(c)}.` : `Common factor ${sg(g)}: ${pTxt([a, b, c])} = ${pre}(${pTxt([A, B, C])})${g < 0 ? '  (take out a minus too, so the x² term is positive)' : ''}.`);
  if (C === 0){ const ans = `${pre}x(${lin(A, B)})`; steps.push(`No constant term, so x is a factor: ${pTxt([A, B, 0])} = x(${lin(A, B)}).`, `Answer: <b>${ans}</b>`); return {steps, ans, ok:true}; }
  const P = A * C, pairs = [];
  for (let p = -Math.abs(P); p <= Math.abs(P); p++){ if (p === 0 || P % p) continue; const q = P / p; if (p <= q) pairs.push([p, q]); }
  const hit = pairs.find(([p, q]) => p + q === B);
  steps.push(`Look for two numbers with product a × c = ${A} × ${mi(C)} = ${sg(P)} and sum b = ${sg(B)}.`);
  if (!hit){ const D = B * B - 4 * A * C; steps.push(`No pair of integers works (D = b² − 4ac = ${sg(D)}${D >= 0 ? ', not a perfect square' : ', negative'}).`, `Answer: <b>${pTxt([A, B, C])} does not factorise over the integers</b>${D >= 0 ? '. Use the quadratic formula (Section 9) to find its roots.' : ': it has no real roots.'}`); return {steps, ans:null, ok:false, pairs, P, B}; }
  const [p, q] = hit, g1 = gcd(A, p) * Math.sign(A), F1 = A / g1, F2 = p / g1, g2 = q / F1;
  steps.push(`${sg(p)} × ${mi(q)} = ${sg(P)} and ${sg(p)} + ${mi(q)} = ${sg(B)} ✓. Split the middle term: ${pTxt([A, p, 0]).replace(/ [+−] 0$/, '')}${q < 0 ? ` ${M} ` : ' + '}${Math.abs(q) === 1 ? '' : Math.abs(q)}x${C < 0 ? ` ${M} ` : ' + '}${Math.abs(C)}`);
  const grp1 = `${g1 === 1 ? '' : g1 === -1 ? M : fr(g1)}x${par(F1, F2)}`, grp2 = `${g2 < 0 ? ` ${M} ` : ' + '}${Math.abs(g2) === 1 ? '' : Math.abs(g2)}${par(F1, F2)}`;
  steps.push(`Group in pairs and take out common factors: ${grp1}${grp2.replace(/(\d)\(/, '$1(')}`);
  let f1 = par(F1, F2), f2 = par(g1, g2); if (f1 === f2) f1 = f2 = f1;
  const ans = `${pre}${f1 === f2 ? `${f1}²` : f1 + f2}`;
  steps.push(`The bracket ${par(F1, F2)} is common: ${pTxt([A, B, C])} = ${f1 === f2 ? f1 + '²' : f1 + f2}`, `Check by expanding: ${f1 === f2 ? f1 + '²' : f1 + f2} = ${pTxt([F1 * g1, F1 * g2 + F2 * g1, F2 * g2])} ✓`, `Answer: <b>${ans}</b>`);
  return {steps, ans, ok:true, pairs, P, B, hit};
}
AF.factor = () => {
  const draw = () => {
    const a = Math.round(+$('#fcA').value), b = Math.round(+$('#fcB').value), c = Math.round(+$('#fcCc').value);
    if (!a || Math.abs(a) > 50 || Math.abs(b) > 99 || Math.abs(c) > 99){ $('#fcOut').innerHTML = '<p class="note">Use a whole number a ≠ 0 (up to 50), and b and c up to 99.</p>'; return; }
    const r = factorQ(a, b, c);
    $('#fcOut').innerHTML = `<p class="eqline">Factorise ${pTxt([a, b, c])}</p>${r.pairs && r.pairs.length ? `<details class="calc" ${r.pairs.length <= 12 ? 'open' : ''}><summary>All factor pairs of ${sg(r.P)} and their sums (we need ${sg(r.B)})</summary>${table(['p', 'q', 'p × q', 'p + q'], r.pairs.map(([p, q]) => [sg(p), sg(q), sg(p * q), sg(p + q)]), {rowCls:i => r.hit && r.pairs[i] === r.hit ? 'hl' : ''})}</details>` : ''}
      <ol class="steps">${r.steps.map((s, i) => `<li ${i === r.steps.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol>`;
  };
  $$('#fcC input').forEach(e => e.oninput = draw);
  $$('[data-fc]').forEach(b => b.onclick = () => { const [x, y, z] = b.dataset.fc.split(','); $('#fcA').value = x; $('#fcB').value = y; $('#fcCc').value = z; draw(); });
  draw();
};

/* =========================================================================================
   6 · REARRANGING FORMULAS
   ========================================================================================= */
const FORMS = [
  {f:'F = 9C/5 + 32', t:'C', ctx:'Celsius → Fahrenheit', v0:35, lhs:'F', build:[['× 9', v => v * 9], ['÷ 5', v => v / 5], ['+ 32', v => v + 32]], undo:[['− 32', v => v - 32], ['× 5', v => v * 5], ['÷ 9', v => v / 9]], res:'C = 5(F − 32)/9'},
  {f:'SP = CP(1 + p/100), with CP = ₹800', t:'p', ctx:'profit per cent (Class 11 Ch 2)', v0:15, lhs:'SP', build:[['÷ 100', v => v / 100], ['+ 1', v => v + 1], ['× 800', v => v * 800]], undo:[['÷ 800', v => v / 800], ['− 1', v => v - 1], ['× 100', v => v * 100]], res:'p = 100(SP/CP − 1)'},
  {f:'aₙ = a + (n − 1)d, with a = 7, d = 4', t:'n', ctx:'A.P. term (Class 11 Ch 6)', v0:21, lhs:'aₙ', build:[['− 1', v => v - 1], ['× 4', v => v * 4], ['+ 7', v => v + 7]], undo:[['− 7', v => v - 7], ['÷ 4', v => v / 4], ['+ 1', v => v + 1]], res:'n = (aₙ − a)/d + 1'},
  {f:'I = PRT/100, with P = ₹5,000, T = 3', t:'R', ctx:'simple interest (Class 11 Ch 13)', v0:8, lhs:'I', build:[['× 5000', v => v * 5000], ['× 3', v => v * 3], ['÷ 100', v => v / 100]], undo:[['× 100', v => v * 100], ['÷ 5000', v => v / 5000], ['÷ 3', v => v / 3]], res:'R = 100I/(PT)'},
  {f:'A = P(1 + r)ⁿ, with P = ₹10,000, n = 3', t:'r', ctx:'compound interest (Class 11 Ch 13)', v0:0.08, lhs:'A', build:[['+ 1', v => v + 1], ['power 3', v => v ** 3], ['× 10000', v => v * 10000]], undo:[['÷ 10000', v => v / 10000], ['cube root', v => Math.cbrt(v)], ['− 1', v => v - 1]], res:'r = (A/P)^(1/n) − 1'},
  {f:'A = P(1 + r)ⁿ, with P = ₹10,000, r = 0.08', t:'n', ctx:'years needed (Class 11 Ch 13)', v0:9, lhs:'A', build:[['1.08 to this power', v => 1.08 ** v], ['× 10000', v => v * 10000]], undo:[['÷ 10000', v => v / 10000], ['log, then ÷ log 1.08', v => Math.log(v) / Math.log(1.08)]], res:'n = log(A/P) ÷ log(1 + r)'},
  {f:'y = mx + c, with m = 2, c = 5', t:'x', ctx:'straight line (Class 11 Ch 15)', v0:3, lhs:'y', build:[['× 2', v => v * 2], ['+ 5', v => v + 5]], undo:[['− 5', v => v - 5], ['÷ 2', v => v / 2]], res:'x = (y − c)/m'},
  {f:'S = n(a + l)/2, with n = 10, a = 3', t:'l', ctx:'A.P. sum (Class 11 Ch 6)', v0:21, lhs:'S', build:[['+ 3', v => v + 3], ['× 10', v => v * 10], ['÷ 2', v => v / 2]], undo:[['× 2', v => v * 2], ['÷ 10', v => v / 10], ['− 3', v => v - 3]], res:'l = 2S/n − a'}];
RF.rearr = () => `
<section class="panel">${secHead('rearr', 'Changing the subject of a formula is just running its machine backwards.')}
 ${bigIdea('Build the formula step by step, starting from the letter you want. Then <b>undo the steps in reverse order, doing the opposite operation each time</b>, like taking off your shoes before your socks.')}
 <div class="ctrl" id="raF"><label>Formula <select id="fmS">${FORMS.map((f, i) => `<option value="${i}">${f.f}  →  make ${f.t} the subject</option>`).join('')}</select></label>
  <label>value of the letter <input type="number" id="fmV" step="any"></label></div><div id="fmOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'Make x the subject of y = (x − 4)/3.', opts:['x = 3y + 4', 'x = 3y − 4', 'x = y/3 + 4', 'x = (y + 4)/3'], a:0, why:'Built as x → −4 → ÷3 → y. Undo in reverse order: y → ×3 → +4 → x. So x = 3y + 4. Check with x = 10: y = 2, and 3(2) + 4 = 10 ✓.'})}
 ${tryIt({q:'From A = P(1 + r)' + sup('n') + ', what is the <b>first</b> step to find n?', opts:['Take logs of both sides straight away', 'Divide both sides by P', 'Take the n-th root', 'Subtract 1'], a:1, why:'P multiplies the power, so remove it first: (1 + r)ⁿ = A/P. Then take logs: n = log(A/P) ÷ log(1 + r).'})}
 ${drillBox('rearr')}
 ${traps(['Undo in <b>reverse</b> order. In y = 3x + 5, subtract 5 first, then divide by 3. Dividing first gives the wrong (y/3 − 5).', 'Whatever you do, do it to the <b>whole</b> side: from 2S = n(a + l), dividing by n gives 2S/n = a + l.', 'Check your rearranged formula with one set of numbers: it catches almost every slip.'])}</section>`;
AF.rearr = () => {
  const draw = keep => {
    const f = FORMS[+$('#fmS').value]; if (!keep) $('#fmV').value = f.v0;
    let v = +$('#fmV').value; if (!isFinite(v)) v = f.v0;
    const fw = [v]; f.build.forEach(([, fn]) => fw.push(fn(fw[fw.length - 1])));
    const bw = [fw[fw.length - 1]]; f.undo.forEach(([, fn]) => bw.push(fn(bw[bw.length - 1])));
    const val = x => fmt(x, Math.abs(x) < 1 ? 5 : 3);
    $('#fmOut').innerHTML = `<p class="note">${f.ctx}</p>
     <span class="lbl">Build it: start from ${f.t}</span><div class="mach"><span class="st v">${f.t} = ${val(v)}</span>${f.build.map(([l], i) => `<span class="ar">→ ${l} →</span><span class="st">${val(fw[i + 1])}</span>`).join('')}<span class="ar">= ${f.lhs}</span></div>
     <span class="lbl">Undo it: start from ${f.lhs}, reverse order, opposite operations</span><div class="mach undo"><span class="st v">${f.lhs} = ${val(bw[0])}</span>${f.undo.map(([l], i) => `<span class="ar">→ ${l} →</span><span class="st">${val(bw[i + 1])}</span>`).join('')}<span class="ar">= ${f.t}</span></div>
     <div class="formula"><span class="f"><b>${f.res}</b></span><span class="f">back to ${f.t} = ${val(bw[bw.length - 1])} ✓</span></div>`;
  };
  $('#fmS').oninput = () => draw(false); $('#fmV').oninput = () => draw(true); draw(false);
};

/* =========================================================================================
   7 · LINEAR EQUATIONS
   ========================================================================================= */
RF.lin = () => `
<section class="panel">${secHead('lin', 'An equation is a balance. Whatever you do to one side, do to the other, and it stays level.')}
 ${bigIdea('Aim for "x = number". Use three moves: <b>get all the x terms on one side</b>, <b>get all the numbers on the other</b>, then <b>divide by the coefficient of x</b>. Clear fractions first by multiplying by the LCM.')}
 <div class="actions"><button class="btn small" id="blNew">New equation</button><button class="btn small" data-bl="x">Remove the x term from the right</button><button class="btn small" data-bl="c">Remove the number from the left</button><button class="btn small" data-bl="d">Divide by the x coefficient</button></div>
 <div id="blOut"></div></section>
<section class="panel"><h3>Recipe for equations with brackets and fractions</h3>
 <ol class="steps"><li>Multiply every term by the LCM of the denominators.</li><li>Expand the brackets (watch the minus signs).</li><li>Collect the x terms on one side and the numbers on the other.</li><li>Divide by the coefficient of x, then check by substituting.</li></ol>
 <div class="calc"><span class="lbl">Example</span><div class="hist"><div>x/2 + (x − 1)/3 = 3</div><div>× 6: 3x + 2(x − 1) = 18 <span class="why">(LCM of 2 and 3 is 6)</span></div><div>3x + 2x − 2 = 18 ⇒ 5x = 20 ⇒ <b>x = 4</b></div><div class="why">Check: 4/2 + 3/3 = 2 + 1 = 3 ✓</div></div></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'x/2 + x/3 = 10. Then x = ?', opts:['12', '2', '60', '6'], a:0, why:'Multiply by 6: 3x + 2x = 60, so 5x = 60 and x = 12. Check: 6 + 4 = 10 ✓.'})}
 ${tryIt({q:'Which move keeps 2x + 5 = 11 balanced?', opts:['2x = 11 + 5', '2x = 11 − 5', 'x + 5 = 11/2', 'x = 11/2 − 5'], a:1, why:'Subtract 5 from both sides: 2x = 6, x = 3. "Move it across and change the sign" is just this rule, said quickly.'})}
 ${drillBox('lin')}
 ${traps(['3(x − 2) = 3x − 6, not 3x − 2. The number outside multiplies every term inside.', 'Divide the <b>whole</b> side: from 4x = 2x + 10, first get 2x = 10, then x = 5. Do not divide only some of the terms.', 'When you clear fractions, multiply <b>every</b> term, including the number on the other side.'])}</section>`;
let BL = null;
function blNew(){ for (;;){ const x0 = rnd(-6, 9), a = rnd(1, 9), c = rnd(0, 9), b = nz(-15, 15); if (a === c) continue; BL = {A:a, B:b, C:c, D:(a - c) * x0 + b, x0, hist:[], a0:[a, b, c, (a - c) * x0 + b]}; return; } }
const side = (x, k) => x === 0 ? sg(k) : k === 0 ? pTxt([x, 0]) : lin(x, k);
function blDraw(){
  const s = BL, done = s.C === 0 && s.B === 0 && s.A === 1;
  const L = side(s.A, s.B), R = s.C ? side(s.C, s.D) : sg(s.D);
  $('#blOut').innerHTML = `<svg class="area" viewBox="0 0 440 150" role="img" aria-label="balance" style="max-width:440px">
     <polygon points="220,95 205,140 235,140" style="fill:var(--muted)"/><line x1="40" y1="95" x2="400" y2="95" style="stroke:var(--ink);stroke-width:4"/>
     <rect x="30" y="45" width="150" height="46" rx="8" style="fill:color-mix(in srgb,var(--a1) 15%,var(--paper));stroke:var(--a1);stroke-width:2"/><text x="105" y="74" text-anchor="middle" style="font-size:16px">${L}</text>
     <rect x="260" y="45" width="150" height="46" rx="8" style="fill:color-mix(in srgb,var(--a2) 15%,var(--paper));stroke:var(--a2);stroke-width:2"/><text x="335" y="74" text-anchor="middle" style="font-size:16px">${R}</text></svg>
   <div class="hist"><div><b>${side(s.a0[0], s.a0[1])} = ${side(s.a0[2], s.a0[3])}</b></div>${s.hist.map(h => `<div>${h[0]} <span class="why">${h[1]}</span></div>`).join('')}</div>
   ${done ? `<div class="tip"><b>Solved: x = ${sg(s.x0)}.</b> Check: left = ${s.a0[0]}(${sg(s.x0)}) ${s.a0[1] < 0 ? M : '+'} ${Math.abs(s.a0[1])} = ${sg(s.a0[0] * s.x0 + s.a0[1])}, right = ${s.a0[2] ? `${s.a0[2]}(${sg(s.x0)}) ${s.a0[3] < 0 ? M : '+'} ${Math.abs(s.a0[3])}` : sg(s.a0[3])} = ${sg(s.a0[2] * s.x0 + s.a0[3])} ✓</div>` : '<p class="note">Pick the next move. A move that does not help yet is greyed out.</p>'}`;
  $('[data-bl="x"]').disabled = !s.C; $('[data-bl="c"]').disabled = !s.B || !!s.C; $('[data-bl="d"]').disabled = !!s.C || !!s.B || s.A === 1;
}
AF.lin = () => {
  if (!BL) blNew();
  $('#blNew').onclick = () => { blNew(); blDraw(); };
  $$('[data-bl]').forEach(b => b.onclick = () => { const s = BL, m = b.dataset.bl;
    if (m === 'x'){ const c = s.C; s.A -= c; s.C = 0; s.hist.push([`${side(s.A, s.B)} = ${sg(s.D)}`, `${c > 0 ? 'subtract' : 'add'} ${Math.abs(c)}x on both sides`]); }
    if (m === 'c'){ const c = s.B; s.D -= c; s.B = 0; s.hist.push([`${pTxt([s.A, 0])} = ${sg(s.D)}`, `${c > 0 ? 'subtract' : 'add'} ${Math.abs(c)} on both sides`]); }
    if (m === 'd'){ const c = s.A; s.A = 1; s.D = s.D / c; s.hist.push([`x = ${sg(s.D)}`, `divide both sides by ${sg(c)}`]); }
    blDraw(); });
  blDraw();
};

/* =========================================================================================
   8 · SIMULTANEOUS EQUATIONS
   ========================================================================================= */
RF.sim = () => `
<section class="panel">${secHead('sim', 'Two unknowns need two equations. Each equation is a straight line, and the answer is the point where the two lines cross.')}
 ${bigIdea('<b>Elimination</b>: scale the equations so one unknown has the same coefficient, then subtract. <b>Substitution</b>: make one unknown the subject, then put it into the other equation. Both give the crossing point. If the lines are parallel there is no solution; if they are the same line there are infinitely many.')}
 <div class="ctrl" id="smC">${['a₁', 'b₁', 'c₁', 'a₂', 'b₂', 'c₂'].map((l, i) => `<label>${l} <input type="range" id="sm${i}" min="-6" max="6" value="${[1, 1, 5, 1, -1, 1][i]}"><span class="val" id="sm${i}v"></span></label>`).join('')}</div>
 <div class="grid2" style="align-items:start"><div id="smG"></div><div id="smOut"></div></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'2x + 3y = 6 and 4x + 6y = 12 have:', opts:['exactly one solution', 'no solution', 'infinitely many solutions', 'two solutions'], a:2, why:'The second equation is just 2 × the first, so it is the same line. Every point on it works: a₁/a₂ = b₁/b₂ = c₁/c₂ = 1/2.'})}
 ${drillBox('sim')}
 ${traps(['When you multiply an equation to match coefficients, multiply <b>every</b> term, including the number on the right.', 'Subtracting a negative: (3x − 2y) − (x − 5y) = 2x + 3y.', 'Find both unknowns, then check them in the equation you did <b>not</b> use last.'])}</section>`;
AF.sim = () => {
  const draw = () => {
    const [a1, b1, c1, a2, b2, c2] = [0, 1, 2, 3, 4, 5].map(i => { const v = +$('#sm' + i).value; $(`#sm${i}v`).textContent = sg(v); return v; });
    const D = a1 * b2 - a2 * b1, Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1;
    const P = plane({x0:-10, x1:10, y0:-10, y1:10, step:2, id:'sm'});
    const line = (a, b, c, col) => { if (b) P.fn(x => (c - a * x) / b, col); else if (a) P.seg(c / a, -10, c / a, 10, col); };
    line(a1, b1, c1, 'var(--a1)'); line(a2, b2, c2, 'var(--a2)');
    const eq = (a, b, c) => (a || b) ? `${a ? pTxt([a, 0]) : ''}${b ? `${a ? (b < 0 ? ` ${M} ` : ' + ') : (b < 0 ? M : '')}${Math.abs(b) === 1 ? '' : Math.abs(b)}y` : ''} = ${sg(c)}` : `0 = ${sg(c)}`;
    let verdict, steps = '';
    if ((!a1 && !b1) || (!a2 && !b2)) verdict = '<p class="trap">One equation has no x and no y. Change a slider.</p>';
    else if (D){
      const x = Dx / D, y = Dy / D; P.pt(x, y, 'var(--accent)', `(${fr(x)}, ${fr(y)})`);
      verdict = `<div class="tip"><b>One solution: x = ${fr(x)}, y = ${fr(y)}</b>. The lines cross once.</div>`;
      steps = `<ol class="steps"><li>Eliminate y: multiply (1) by ${sg(b2)} and (2) by ${sg(b1)}, then subtract.</li><li>(${ml(a1, b2)} − ${ml(a2, b1)})x = ${ml(c1, b2)} − ${ml(c2, b1)} ⇒ ${sg(D)}x = ${sg(Dx)} ⇒ x = ${fr(x)}</li><li>In the same way, ${sg(D)}y = ${sg(Dy)} ⇒ y = ${fr(y)}</li><li class="final">Check in (1): ${a1}(${fr(x)}) + ${mi(b1)}(${fr(y)}) = ${fr(a1 * x + b1 * y)} = ${sg(c1)} ✓</li></ol>
       <p class="note"><b>Class 12 preview:</b> Δ = a₁b₂ − a₂b₁ = ${sg(D)}, Δx = ${sg(Dx)}, Δy = ${sg(Dy)}, so x = Δx/Δ and y = Δy/Δ. That is Cramer's rule. The same numbers appear in the determinants of the Matrices chapter.</p>`;
    } else if (!Dx && !Dy) verdict = '<div class="big-idea"><b>Infinitely many solutions.</b> Both equations describe the same line (a₁/a₂ = b₁/b₂ = c₁/c₂).</div>';
    else verdict = '<div class="trap"><b>No solution.</b> The lines are parallel (a₁/a₂ = b₁/b₂ ≠ c₁/c₂), so they never meet. Δ = a₁b₂ − a₂b₁ = 0.</div>';
    $('#smG').innerHTML = P.svg('two straight lines');
    $('#smOut').innerHTML = `<div class="hist"><div style="color:var(--a1)">(1) ${eq(a1, b1, c1)}</div><div style="color:var(--a2)">(2) ${eq(a2, b2, c2)}</div></div>${verdict}${steps}`;
  };
  $$('#smC input').forEach(e => e.oninput = draw); draw();
};

/* =========================================================================================
   9 · QUADRATIC EQUATIONS
   ========================================================================================= */
RF.quad = () => `
<section class="panel">${secHead('quad', 'ax² + bx + c = 0 has at most two answers. They are the x-values where the parabola meets the x-axis.')}
 ${bigIdea('Factorise if you can. If you cannot, the formula always works: <b>x = (−b ± √D)/2a, where D = b² − 4ac</b>. D decides the case: D > 0 gives two roots, D = 0 one repeated root, D < 0 no real roots. Also, the roots always add to −b/a and multiply to c/a.')}
 <div class="ctrl" id="qdC"><label>a <input type="range" id="qdA" min="-3" max="3" value="1"><span class="val" id="qdAv"></span></label>
  <label>b <input type="range" id="qdB" min="-10" max="10" value="-2"><span class="val" id="qdBv"></span></label>
  <label>c <input type="range" id="qdCc" min="-12" max="12" value="-8"><span class="val" id="qdCv"></span></label></div>
 <div class="grid2" style="align-items:start"><div id="qdG"></div><div id="qdOut"></div></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'x' + sup(2) + ' + 4x + 5 = 0 has:', opts:['two real roots', 'one repeated root', 'no real roots', 'roots −1 and −5'], a:2, why:'D = 16 − 20 = −4 < 0. The parabola stays above the x-axis (its lowest value is 1, at x = −2). (x + 1)(x + 5) would be x² + 6x + 5.'})}
 ${drillBox('quad')}
 ${traps(['Make one side 0 first. x² = 5x does <b>not</b> give x = 5 only: x² − 5x = 0 ⇒ x(x − 5) = 0 ⇒ x = 0 or 5. Never divide by x.', 'In D = b² − 4ac, square the whole of b: b = −6 gives b² = 36, not −36.', 'The formula divides <b>everything</b> by 2a: x = (−b ± √D)/(2a), not −b ± √D/2a.', 'In word problems, reject a root that makes no sense (a negative length or a negative number of items) and say why.'])}</section>`;
AF.quad = () => {
  const draw = () => {
    let a = +$('#qdA').value; if (!a){ a = 1; $('#qdA').value = 1; } const b = +$('#qdB').value, c = +$('#qdCc').value;
    $('#qdAv').textContent = sg(a); $('#qdBv').textContent = sg(b); $('#qdCv').textContent = sg(c);
    const D = b * b - 4 * a * c, h = -b / (2 * a), k = c - b * b / (4 * a), f = x => a * x * x + b * x + c;
    const P = plane({x0:-10, x1:10, y0:-20, y1:20, step:2, stepY:5, id:'qd'}); P.fn(f, 'var(--a1)');
    let roots = '', kind;
    const sD = Math.sqrt(Math.abs(D)), sq = Number.isInteger(sD);
    if (D > 0){ const r1 = (-b - sD) / (2 * a), r2 = (-b + sD) / (2 * a); [r1, r2].forEach(r => P.pt(r, 0, 'var(--accent)', fr(r), 6, 16));
      kind = sq ? 'D > 0 and a perfect square: <b>two rational roots</b>, so it factorises.' : 'D > 0 but not a perfect square: <b>two irrational roots</b>. Use the formula.';
      roots = `x = ${F(`${sg(-b)} ± √${D}`, sg(2 * a))} ⇒ x = <b>${sq ? fr(Math.min(r1, r2)) : fmt(Math.min(r1, r2), 4)}</b> or <b>${sq ? fr(Math.max(r1, r2)) : fmt(Math.max(r1, r2), 4)}</b>`;
      roots += `<div class="why">Sum = ${fmt(r1 + r2, 4)} = −b/a = ${fr(-b / a)} ✓ · Product = ${fmt(r1 * r2, 4)} = c/a = ${fr(c / a)} ✓</div>`;
    } else if (D === 0){ P.pt(h, 0, 'var(--accent)', fr(h), 6, 16); kind = 'D = 0: <b>one repeated root</b>. The parabola just touches the x-axis.'; roots = `x = −b/2a = <b>${fr(h)}</b> (twice)`; }
    else kind = 'D < 0: <b>no real roots</b>. The parabola never meets the x-axis.';
    P.pt(h, k, 'var(--a3)', 'vertex', 8, a > 0 ? 16 : -8);
    $('#qdG').innerHTML = P.svg('parabola');
    $('#qdOut').innerHTML = `<p class="eqline">${pTxt([a, b, c])} = 0</p><div class="hist"><div>D = b² − 4ac = (${sg(b)})² − 4(${sg(a)})(${sg(c)}) = <b>${sg(D)}</b></div><div>${kind}</div>${roots ? `<div>${roots}</div>` : ''}
      <div class="why">Vertex (${fr(h)}, ${fr(k)}): the ${a > 0 ? 'lowest' : 'highest'} point. You meet it again in Section 10 and in Class 12 maxima and minima.</div></div>`;
  };
  $$('#qdC input').forEach(e => e.oninput = draw); draw();
};

/* =========================================================================================
   10 · COMPLETING THE SQUARE
   ========================================================================================= */
RF.csq = () => `
<section class="panel">${secHead('csq', 'x² + bx is a square with one corner missing. Add the corner and you have a perfect square.')}
 ${bigIdea('x² + bx + c = <b>(x + b/2)² + c − (b/2)²</b>. Halve the x-coefficient, square it, add it and take it away again. This one move gives the vertex of a parabola, the minimum cost, and the centre of a circle.')}
 <div class="ctrl" id="cqC"><label>b <input type="range" id="cqB" min="-12" max="12" value="6"><span class="val" id="cqBv"></span></label>
  <label>c <input type="range" id="cqCc" min="-20" max="20" value="2"><span class="val" id="cqCv"></span></label></div>
 <div class="grid2" style="align-items:center"><div id="cqSvg"></div><div id="cqOut"></div></div></section>
<section class="panel"><h3>Circles: complete the square twice (Class 11 Ch 15)</h3>
 <div class="ctrl" id="ciC"><label>coefficient of x <input type="range" id="ciD" min="-12" max="12" step="2" value="-6"><span class="val" id="ciDv"></span></label>
  <label>coefficient of y <input type="range" id="ciE" min="-12" max="12" step="2" value="8"><span class="val" id="ciEv"></span></label>
  <label>constant <input type="range" id="ciF" min="-30" max="30" value="0"><span class="val" id="ciFv"></span></label></div>
 <div class="grid2" style="align-items:start"><div id="ciG"></div><div id="ciOut"></div></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryIt({q:'x' + sup(2) + ' − 8x + 3 = (x − 4)' + sup(2) + ' + k. What is k?', opts:['3', '−13', '19', '−5'], a:1, why:'(x − 4)² = x² − 8x + 16, so we added 16 that was not there. Take it away again: k = 3 − 16 = −13.'})}
 ${drillBox('csq')}
 ${traps(['Halve b <b>with its sign</b>: x² − 10x needs (x − 5)², not (x + 5)².', 'Add (b/2)² <b>and</b> subtract it, so the value of the expression does not change.', 'If x² has a coefficient, take it out first: 2x² + 12x + 5 = 2(x² + 6x) + 5 = 2(x + 3)² − 13.', 'Circle: x² + y² + 2gx + 2fy + c = 0 has centre (−g, −f). The signs flip.'])}</section>`;
AF.csq = () => {
  const draw = () => {
    const b = +$('#cqB').value, c = +$('#cqCc').value, h = b / 2, q = c - h * h;
    $('#cqBv').textContent = sg(b); $('#cqCv').textContent = sg(c);
    const X = 150, u = 12, s = Math.abs(h) * u, o = 20;
    $('#cqSvg').innerHTML = b === 0 ? '<p class="note">b = 0: x² + c is already "a square plus a number".</p>' : `<svg class="area" viewBox="0 0 ${X + s + o + 30} ${X + s + o + 30}" role="img" aria-label="completing the square picture">
      <rect x="${o}" y="${o}" width="${X}" height="${X}" style="fill:color-mix(in srgb,var(--a1) 18%,var(--paper));stroke:var(--a1);stroke-width:2"/><text x="${o + X / 2}" y="${o + X / 2 + 5}" text-anchor="middle">x²</text>
      <rect x="${o + X}" y="${o}" width="${s}" height="${X}" style="fill:color-mix(in srgb,var(--a2) 18%,var(--paper));stroke:var(--a2);stroke-width:2"/>
      <rect x="${o}" y="${o + X}" width="${X}" height="${s}" style="fill:color-mix(in srgb,var(--a2) 18%,var(--paper));stroke:var(--a2);stroke-width:2"/>
      <text x="${o + X / 2}" y="${o + X + s / 2 + 5}" text-anchor="middle">${fr(Math.abs(h))}x</text><text x="${o + X + s / 2}" y="${o + X / 2}" text-anchor="middle" transform="rotate(-90 ${o + X + s / 2} ${o + X / 2})">${fr(Math.abs(h))}x</text>
      <rect x="${o + X}" y="${o + X}" width="${s}" height="${s}" style="fill:var(--hl);stroke:var(--hl-ink);stroke-width:2" stroke-dasharray="5 4"/>
      <text x="${o + X + s / 2}" y="${o + X + s + 18}" text-anchor="middle" style="fill:var(--hl-ink)">${fr(h * h)}</text></svg>
      <p class="note">${b > 0 ? `The two strips are each ${fr(h)}x, so together they make ${b}x. The dashed corner (${fr(h)})² = ${fr(h * h)} is what is missing from the full square (x + ${fr(h)})².` : `With b < 0 the strips are <b>taken away</b> from the square: (x − ${fr(-h)})² = x² − ${-b}x + ${fr(h * h)}. The corner is still +${fr(h * h)}.`}</p>`;
    $('#cqOut').innerHTML = `<div class="hist"><div>${pTxt([1, b, c])}</div><div>= x² ${b < 0 ? M : '+'} ${Math.abs(b)}x <b>+ ${fr(h * h)} − ${fr(h * h)}</b> ${c < 0 ? M : '+'} ${Math.abs(c)} <span class="why">add and take away (b/2)² = ${fr(h * h)}</span></div>
      <div>= <b>(${lin(1, h)})² ${q < 0 ? M : '+'} ${fr(Math.abs(q))}</b></div>
      <div class="why">So the smallest value is ${fr(q)}, reached at x = ${fr(-h)}. The vertex of y = ${pTxt([1, b, c])} is (${fr(-h)}, ${fr(q)}).${q > 0 ? ' The value is always positive, so the equation = 0 has no real roots.' : ''}</div></div>`;
  };
  $$('#cqC input').forEach(e => e.oninput = draw); draw();
  const ci = () => {
    const D = +$('#ciD').value, E = +$('#ciE').value, Fc = +$('#ciF').value, g = D / 2, f = E / 2, r2 = g * g + f * f - Fc;
    $('#ciDv').textContent = sg(D); $('#ciEv').textContent = sg(E); $('#ciFv').textContent = sg(Fc);
    const eq = `x² + y²${D ? ` ${D < 0 ? M : '+'} ${Math.abs(D)}x` : ''}${E ? ` ${E < 0 ? M : '+'} ${Math.abs(E)}y` : ''}${Fc ? ` ${Fc < 0 ? M : '+'} ${Math.abs(Fc)}` : ''} = 0`;
    const P = plane({x0:-14, x1:14, y0:-14, y1:14, step:2, id:'ci'});
    if (r2 > 0) P.circle(-g, -f, Math.sqrt(r2), 'var(--a1)'); P.pt(-g, -f, 'var(--accent)', `(${fr(-g)}, ${fr(-f)})`);
    $('#ciG').innerHTML = P.svg('circle');
    $('#ciOut').innerHTML = `<p class="eqline">${eq}</p><div class="hist"><div>Group: (x² ${D < 0 ? M : '+'} ${Math.abs(D)}x) + (y² ${E < 0 ? M : '+'} ${Math.abs(E)}y) = ${sg(-Fc)}</div>
      <div>Complete each square: add ${fr(g * g)} and ${fr(f * f)} to both sides</div><div>(${lin(1, g)})² + (${lin(1, f, 'y')})² = ${sg(-Fc)} + ${fr(g * g)} + ${fr(f * f)} = <b>${sg(r2)}</b></div>
      ${r2 > 0 ? `<div>Centre <b>(${fr(-g)}, ${fr(-f)})</b>, radius <b>${Number.isInteger(Math.sqrt(r2)) ? Math.sqrt(r2) : `√${r2} ≈ ${fmt(Math.sqrt(r2), 3)}`}</b></div>` : r2 === 0 ? '<div>Radius 0: just the single point (the centre).</div>' : '<div class="trap">r² is negative: no real circle has this equation.</div>'}
      <div class="why">Formula check: centre (−g, −f) with g = ${fr(g)}, f = ${fr(f)}; r = √(g² + f² − c).</div></div>`;
  };
  $$('#ciC input').forEach(e => e.oninput = ci); ci();
};

/* =========================================================================================
   11 · BRIDGE TO THE CHAPTERS
   ========================================================================================= */
const BRIDGE = [
  {cls:11, ch:'1', t:'Numbers, logarithms', notes:'site/read/maths/ch01-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Numbers_Binary_Logs_Lab.html', uses:['idx', 'expeq'],
   ex:'log<sub>2</sub> 32 = 5 because 2⁵ = 32. The log law log(xy) = log x + log y is the index law a<sup>m</sup>a<sup>n</sup> = a<sup>m+n</sup> read backwards.'},
  {cls:11, ch:'6', t:'Sequences & series (G.P.)', notes:'site/read/maths/ch06-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Sequences_Series_Lab.html', uses:['idx', 'expeq', 'rearr'],
   ex:'Which term of 3, 6, 12, … is 768? 3 × 2<sup>n−1</sup> = 768 ⇒ 2<sup>n−1</sup> = 256 = 2⁸ ⇒ n − 1 = 8 ⇒ <b>n = 9</b>.'},
  {cls:11, ch:'7', t:'Limits & derivatives', notes:'site/read/maths/ch07-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Calculus_Limits_Derivatives_Lab.html', uses:['factor', 'root', 'idx'],
   ex:'lim<sub>x→3</sub> (x² − 9)/(x − 3) = lim (x − 3)(x + 3)/(x − 3) = 3 + 3 = <b>6</b>. And d/dx (1/√x): write it as x<sup>−1/2</sup>, so the answer is −½x<sup>−3/2</sup>.'},
  {cls:11, ch:'13', t:'Compound interest & annuities', notes:'site/read/maths/ch13-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Interest_Annuities_Lab.html', uses:['expeq', 'rearr', 'idx'],
   ex:'₹10,000 becomes ₹20,000 at 8% p.a. compound: 1.08ⁿ = 2 ⇒ n = log 2 ÷ log 1.08 = <b>9.006 years</b> (so after 10 complete years).'},
  {cls:11, ch:'15–16', t:'Straight lines, circles, parabola', notes:'site/read/maths/ch15-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Lines_Circles_Parabola_Lab.html', uses:['sim', 'csq', 'rearr'],
   ex:'x² + y² − 6x + 8y = 0 ⇒ (x − 3)² + (y + 4)² = 25 ⇒ centre <b>(3, −4)</b>, radius <b>5</b>. Where two lines meet = a pair of simultaneous equations.'},
  {cls:12, ch:'2', t:'Matrices & determinants', notes:'site/read/maths12/ch02-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Matrices_Determinants_Lab.html', uses:['sim'],
   ex:'3x + 2y = 12, 5x − 3y = 1: Δ = 3(−3) − 5(2) = −19, Δx = 12(−3) − 2(1) = −38, Δy = 3(1) − 5(12) = −57 ⇒ <b>x = 2, y = 3</b> (Cramer\'s rule = elimination in a neat layout).'},
  {cls:12, ch:'3', t:'Differentiation & applications', notes:'site/read/maths12/ch03-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Differentiation_Applications_Lab.html', uses:['idx', 'root', 'csq', 'quad'],
   ex:'Cost C(x) = x² − 12x + 50: completing the square gives (x − 6)² + 14, so the minimum cost is <b>14 at x = 6</b>. Calculus gives the same: C′(x) = 2x − 12 = 0.'},
  {cls:12, ch:'4', t:'Integration & applications', notes:'site/read/maths12/ch04-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Integration_Applications_Lab.html', uses:['idx', 'factor'],
   ex:'∫ 1/x³ dx: write x<sup>−3</sup>, so the answer is x<sup>−2</sup>/(−2) + C = <b>−1/(2x²) + C</b>. Partial fractions start by factorising the denominator: x² − 1 = (x − 1)(x + 1).'},
  {cls:12, ch:'5', t:'Differential equations', notes:'site/read/maths12/ch05-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Differential_Equations_Lab.html', uses:['expeq', 'rearr'],
   ex:'dy/dt = 0.05y gives y = y₀e<sup>0.05t</sup>. Doubling: e<sup>0.05t</sup> = 2 ⇒ t = ln 2 ÷ 0.05 = <b>13.86 years</b>.'}];
RF.bridge = () => `
<section class="panel">${secHead('bridge', 'Where each tool turns up in your chapters, with a worked line from each one.')}
 ${bigIdea('The chapter teaches the new idea, and these tools carry out the steps. If a chapter step feels hard, check which tool it uses and practise that section here first.')}
 ${['11', '12'].map(k => `<h3>Class ${k}</h3><div class="bridge">${BRIDGE.filter(b => String(b.cls) === k).map(b => `<div><h3>Ch ${b.ch} · ${b.t}</h3><div class="ex">${b.ex}</div>
   <div class="uses"><span class="lbl">Tools:</span>${b.uses.map(u => `<button class="btn small" data-go="${u}">${FND.num[u]}. ${FND.title[u]}</button>`).join('')}</div>
   <div class="actions">${hubLink(b.notes, '📘 Notes')}${hubLink(b.lab, '🧪 Chapter lab')}</div></div>`).join('')}</div>`).join('')}
 <p class="note">The links open the Study Hub notes and labs. Inside the combined lab hub they open in the whole window.</p></section>`;

/* =========================================================================================
   12 · EXAM QUESTIONS (try first, then reveal one step at a time)
   ========================================================================================= */
const TOPF = {idx:'Index laws', root:'Roots & surds', expeq:'Exponential eq. & logs', expand:'Expanding', factor:'Factorising', rearr:'Rearranging', lin:'Linear eq.', sim:'Simultaneous eq.', quad:'Quadratics', csq:'Completing the square', mix:'Chapter bridge'};
const AR = '(a) Both A and R are true, and R is the correct explanation of A. (b) Both are true, but R is not the correct explanation of A. (c) A is true, R is false. (d) A is false, R is true.';
const S = (given, find, steps, ans, ansText, more = {}) => () => Object.assign({given, find, steps, ans, ansText}, more);
const EXF = [
  {id:'e1', topic:'idx', src:'Exam style', q:'Simplify (2³ × 2⁵) ÷ 2⁶ and find its value.', tpl:S(['(2³ × 2⁵) ÷ 2⁶'], 'the value', ['Same base 2, so work with the indices.', 'Multiply: 2³ × 2⁵ = 2<sup>3+5</sup> = 2⁸', 'Divide: 2⁸ ÷ 2⁶ = 2<sup>8−6</sup> = 2²', 'Answer: <b>4</b>'], 4, '4')},
  {id:'e2', topic:'idx', src:'Exam style', q:'Evaluate (3⁻¹ + 6⁻¹)⁻¹.', tpl:S(['(3⁻¹ + 6⁻¹)⁻¹'], 'the value', ['A negative index means "one over": 3⁻¹ = 1/3 and 6⁻¹ = 1/6.', 'Inside the bracket: 1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2.', '(1/2)⁻¹ = 2/1 (turn the fraction over).', 'Answer: <b>2</b>'], 2, '2')},
  {id:'e3', topic:'idx', src:'Exam style', q:'If 2ˣ = 16 and 3ʸ = 1/27, find x + y.', tpl:S(['2ˣ = 16', '3ʸ = 1/27'], 'x + y', ['16 = 2⁴, so x = 4.', '1/27 = 1/3³ = 3⁻³, so y = −3.', 'x + y = 4 + (−3)', 'Answer: <b>1</b>'], 1, '1')},
  {id:'e4', topic:'idx', src:'Exam style', q:'Write (x⁵y⁻²) ÷ (x²y³) in the form xᵃyᵇ. Enter a and b.', tpl:S(['(x⁵y⁻²) ÷ (x²y³)'], 'a and b', ['Divide powers of the same base: subtract the indices.', 'x: 5 − 2 = 3', 'y: −2 − 3 = −5', 'Answer: x³y⁻⁵, so <b>a = 3, b = −5</b>'], NaN, '3, −5', {check:chkNums([3, -5], true), ph:'a, b'})},
  {id:'e5', topic:'root', src:'Exam style', q:'Evaluate 125<sup>−2/3</sup>.', tpl:S(['125<sup>−2/3</sup>'], 'the value', ['Root first: ∛125 = 5.', 'Power 2: 5² = 25.', 'The minus sign means "one over": 1/25.', 'Answer: <b>1/25 = 0.04</b>'], 0.04, '1/25')},
  {id:'e6', topic:'root', src:'Exam style', q:'Simplify √50 + √18 − √8.', tpl:S(['√50 + √18 − √8'], 'the simplest form', ['Pull out the largest square from each: √50 = √(25 × 2) = 5√2', '√18 = √(9 × 2) = 3√2 and √8 = √(4 × 2) = 2√2', 'Now they are like terms: 5√2 + 3√2 − 2√2 = 6√2', 'Answer: <b>6√2 ≈ 8.485</b>'], 6 * Math.SQRT2, '6√2', {ph:'e.g. 6√2'})},
  {id:'e7', topic:'root', src:'Exam style', q:'Rationalise the denominator of 6/(√5 − √3) and give its value correct to 2 decimal places.', tpl:S(['6/(√5 − √3)'], 'the value with a rational denominator', ['Multiply the top and the bottom by √5 + √3.', 'Bottom: (√5)² − (√3)² = 5 − 3 = 2', '6(√5 + √3)/2 = 3(√5 + √3) = 3(2.2361 + 1.7321)', 'Answer: <b>3(√5 + √3) ≈ 11.90</b>'], 3 * (Math.sqrt(5) + Math.sqrt(3)), '3(√5 + √3) ≈ 11.90')},
  {id:'e8', topic:'root', src:'Assertion–Reason', q:`Assertion (A): 8<sup>2/3</sup> = 4.<br>Reason (R): a<sup>m/n</sup> = (ⁿ√a)<sup>m</sup>.<br><span class="note">${AR}</span>`, tpl:S(['A: 8^(2/3) = 4', 'R: a^(m/n) = (ⁿ√a)^m'], 'the correct option', ['Test R: it is the definition of a fractional index, so R is true.', 'Use R on A: ∛8 = 2 and 2² = 4, so A is true.', 'A follows directly from R, so R explains A.', 'Answer: <b>(a)</b>'], NaN, '(a)', {check:chkLetter('a'), ph:'a, b, c or d'})},
  {id:'e9', topic:'expeq', src:'Exam style', q:'Solve 4<sup>x+1</sup> = 8<sup>x−1</sup>.', tpl:S(['4^(x+1) = 8^(x−1)'], 'x', ['Write both as powers of 2: 4 = 2², 8 = 2³.', '2<sup>2(x+1)</sup> = 2<sup>3(x−1)</sup>', 'Equate the indices: 2x + 2 = 3x − 3 ⇒ x = 5', 'Check: 4⁶ = 4096 and 8⁴ = 4096 ✓', 'Answer: <b>x = 5</b>'], 5, '5')},
  {id:'e10', topic:'expeq', src:'Exam style', q:'Solve 3<sup>2x</sup> − 4·3<sup>x</sup> + 3 = 0. Enter both values of x.', tpl:S(['3^(2x) − 4·3^x + 3 = 0'], 'x', ['3<sup>2x</sup> = (3<sup>x</sup>)². Put t = 3<sup>x</sup>: t² − 4t + 3 = 0.', 'Factorise: (t − 1)(t − 3) = 0 ⇒ t = 1 or t = 3.', '3ˣ = 1 ⇒ x = 0; 3ˣ = 3 ⇒ x = 1.', 'Answer: <b>x = 0 or x = 1</b>'], NaN, '0, 1', {check:chkNums([0, 1]), ph:'both values'})},
  {id:'e11', topic:'expeq', src:'Case study', q:'Asha invests ₹50,000 at 10% p.a. compounded annually. After how many complete years will the amount first exceed ₹1,00,000?', tpl:S(['P = ₹50,000', 'r = 10% p.a., compounded yearly', 'target: more than ₹1,00,000'], 'the number of complete years', ['50,000 × 1.1ⁿ > 1,00,000 ⇒ 1.1ⁿ > 2 (divide by P first).', 'Take logs: n > log 2 ÷ log 1.1 = 0.30103 ÷ 0.04139 = 7.27', 'n must be a whole number of years, so n = 8.', 'Check: 1.1⁷ = 1.9487 (not yet), 1.1⁸ = 2.1436 ✓', 'Answer: <b>8 years</b>'], 8, '8 years')},
  {id:'e12', topic:'expeq', src:'Exam style', q:'Evaluate log₂ 64 − log₃ 81 + log₅ (1/25).', tpl:S(['log₂ 64 − log₃ 81 + log₅(1/25)'], 'the value', ['log₂ 64 = 6, because 2⁶ = 64.', 'log₃ 81 = 4, because 3⁴ = 81.', 'log₅(1/25) = −2, because 5⁻² = 1/25.', '6 − 4 + (−2)', 'Answer: <b>0</b>'], 0, '0')},
  {id:'e13', topic:'expand', src:'Exam style', q:'Expand (2x − 3)².', tpl:S(['(2x − 3)²'], 'the expansion', ['(a − b)² = a² − 2ab + b² with a = 2x, b = 3', '(2x)² − 2(2x)(3) + 3²', 'Check with x = 1: (−1)² = 1 and 4 − 12 + 9 = 1 ✓', 'Answer: <b>4x² − 12x + 9</b>'], NaN, '4x² − 12x + 9', {check:chkAlg(x => (2 * x.x - 3) ** 2, 'expanded'), ph:'e.g. 4x^2 - 12x + 9'})},
  {id:'e14', topic:'expand', src:'Exam style', q:'If x + 1/x = 5, find x² + 1/x².', tpl:S(['x + 1/x = 5'], 'x² + 1/x²', ['Square both sides: (x + 1/x)² = x² + 2·x·(1/x) + 1/x² = x² + 2 + 1/x²', 'So x² + 1/x² = (x + 1/x)² − 2', '= 25 − 2', 'Answer: <b>23</b>'], 23, '23')},
  {id:'e15', topic:'expand', src:'Exam style', q:'Using an identity, find 103 × 97.', tpl:S(['103 × 97'], 'the product', ['103 = 100 + 3 and 97 = 100 − 3', '(a + b)(a − b) = a² − b²', '100² − 3² = 10000 − 9', 'Answer: <b>9991</b>'], 9991, '9991')},
  {id:'e16', topic:'expand', src:'Exam style', q:'If a + b = 7 and ab = 10, find a³ + b³.', tpl:S(['a + b = 7', 'ab = 10'], 'a³ + b³', ['(a + b)³ = a³ + b³ + 3ab(a + b) ⇒ a³ + b³ = (a + b)³ − 3ab(a + b)', '= 343 − 3(10)(7) = 343 − 210', 'Check: a, b = 2, 5 gives 8 + 125 = 133 ✓', 'Answer: <b>133</b>'], 133, '133')},
  {id:'e17', topic:'factor', src:'Exam style', q:'Factorise 6x² + 7x − 3.', tpl:S(['6x² + 7x − 3'], 'the factors', ['a × c = 6 × (−3) = −18; we need two numbers with product −18 and sum 7: 9 and −2.', '6x² + 9x − 2x − 3', '3x(2x + 3) − 1(2x + 3)', 'Answer: <b>(2x + 3)(3x − 1)</b>'], NaN, '(2x + 3)(3x − 1)', {check:chkAlg(x => 6 * x.x ** 2 + 7 * x.x - 3, 'factored'), ph:'e.g. (2x+3)(3x-1)'})},
  {id:'e18', topic:'factor', src:'Exam style', q:'Factorise completely: x³ − 16x.', tpl:S(['x³ − 16x'], 'the factors', ['Common factor first: x(x² − 16)', 'x² − 16 = x² − 4², a difference of squares', 'x² − 4² = (x − 4)(x + 4)', 'Answer: <b>x(x − 4)(x + 4)</b>'], NaN, 'x(x − 4)(x + 4)', {check:chkAlg(x => x.x ** 3 - 16 * x.x, 'factored'), ph:'e.g. x(x-4)(x+4)'})},
  {id:'e19', topic:'factor', src:'Bridge to Ch 7', q:'Evaluate lim<sub>x→2</sub> (x² − 5x + 6)/(x − 2).', tpl:S(['(x² − 5x + 6)/(x − 2)', 'x → 2'], 'the limit', ['Putting x = 2 gives 0/0, so simplify first.', 'x² − 5x + 6 = (x − 2)(x − 3)', 'Cancel (x − 2) (allowed because x ≠ 2 while x → 2): the expression is x − 3.', 'Put x = 2: 2 − 3 = −1', 'Answer: <b>−1</b>'], -1, '−1')},
  {id:'e20', topic:'factor', src:'Assertion–Reason', q:`Assertion (A): x² + 4 = (x + 2)(x + 2).<br>Reason (R): (a + b)² = a² + 2ab + b².<br><span class="note">${AR}</span>`, tpl:S(['A: x² + 4 = (x + 2)(x + 2)', 'R: (a + b)² = a² + 2ab + b²'], 'the correct option', ['R is a standard identity: true.', 'By R, (x + 2)(x + 2) = x² + 4x + 4, not x² + 4. So A is false.', 'In fact x² + 4 does not factorise over the real numbers.', 'Answer: <b>(d)</b>'], NaN, '(d)', {check:chkLetter('d'), ph:'a, b, c or d'})},
  {id:'e21', topic:'rearr', src:'Competency based', q:'SP = CP(1 + p/100). A shop buys a lamp for ₹800 and sells it for ₹920. Find the profit per cent p.', tpl:S(['CP = ₹800', 'SP = ₹920', 'SP = CP(1 + p/100)'], 'p', ['Divide by CP: 920/800 = 1 + p/100 ⇒ 1.15 = 1 + p/100', 'Subtract 1: p/100 = 0.15', 'Multiply by 100: p = 15', 'Answer: <b>15%</b>'], 15, '15%')},
  {id:'e22', topic:'rearr', src:'Bridge to Ch 6', q:'Which term of the A.P. 7, 11, 15, … is 87?', tpl:S(['a = 7, d = 4', 'aₙ = 87'], 'n', ['aₙ = a + (n − 1)d ⇒ n = (aₙ − a)/d + 1', 'n = (87 − 7)/4 + 1 = 80/4 + 1', '= 20 + 1', 'Answer: <b>the 21st term</b>'], 21, '21')},
  {id:'e23', topic:'rearr', src:'Exam style', q:'Make C the subject of F = 9C/5 + 32, and find C when F = 98.6.', tpl:S(['F = 9C/5 + 32', 'F = 98.6'], 'C', ['Undo + 32: F − 32 = 9C/5', 'Undo ÷ 5 and × 9: C = 5(F − 32)/9', 'C = 5(98.6 − 32)/9 = 5 × 66.6/9 = 333/9', 'Answer: <b>C = 37</b>'], 37, '37')},
  {id:'e24', topic:'rearr', src:'Exam style', q:'Make n the subject of s = n(a + l)/2.', tpl:S(['s = n(a + l)/2'], 'n', ['Undo ÷ 2: 2s = n(a + l)', 'Undo × (a + l): divide both sides by (a + l)', 'Answer: <b>n = 2s/(a + l)</b>'], NaN, 'n = 2s/(a + l)', {check:chkAlg(v => 2 * v.s / (v.a + v.l), null, 'sal'), ph:'n = …'})},
  {id:'e25', topic:'lin', src:'Exam style', q:'Solve (x − 1)/3 + (x + 2)/4 = 5.', tpl:S(['(x − 1)/3 + (x + 2)/4 = 5'], 'x', ['Multiply every term by 12: 4(x − 1) + 3(x + 2) = 60', '4x − 4 + 3x + 6 = 60 ⇒ 7x + 2 = 60', '7x = 58', 'Answer: <b>x = 58/7 ≈ 8.29</b>'], 58 / 7, '58/7')},
  {id:'e26', topic:'lin', src:'Case study', q:'A taxi charges a fixed ₹50 plus ₹14 per km. A ride cost ₹470. How many km was the ride?', tpl:S(['fare = 50 + 14k', 'fare = ₹470'], 'k (km)', ['50 + 14k = 470', '14k = 420', 'k = 30', 'Check: 50 + 14 × 30 = 470 ✓', 'Answer: <b>30 km</b>'], 30, '30 km')},
  {id:'e27', topic:'sim', src:'Exam style', q:'Solve 3x + 2y = 12 and 5x − 3y = 1. Enter x, y.', tpl:S(['3x + 2y = 12 … (1)', '5x − 3y = 1 … (2)'], 'x and y', ['(1) × 3: 9x + 6y = 36; (2) × 2: 10x − 6y = 2', 'Add: 19x = 38 ⇒ x = 2', 'In (1): 6 + 2y = 12 ⇒ y = 3', 'Check in (2): 10 − 9 = 1 ✓', 'Answer: <b>x = 2, y = 3</b>'], NaN, '2, 3', {check:chkNums([2, 3], true), ph:'x, y'})},
  {id:'e28', topic:'sim', src:'Case study', q:'3 pens and 2 notebooks cost ₹110; 2 pens and 5 notebooks cost ₹220. Find the price of one notebook.', tpl:S(['3p + 2n = 110', '2p + 5n = 220'], 'n (₹)', ['Eliminate p: (1) × 2 gives 6p + 4n = 220; (2) × 3 gives 6p + 15n = 660', 'Subtract: 11n = 440 ⇒ n = 40', 'Then 3p = 110 − 80 = 30 ⇒ p = 10. Check: 20 + 200 = 220 ✓', 'Answer: <b>₹40</b>'], 40, '₹40')},
  {id:'e29', topic:'sim', src:'Assertion–Reason', q:`Assertion (A): 2x + 3y = 5 and 4x + 6y = 9 have no solution.<br>Reason (R): if a₁/a₂ = b₁/b₂ ≠ c₁/c₂, the lines are parallel.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['a₁/a₂ = 2/4 = 1/2, b₁/b₂ = 3/6 = 1/2, c₁/c₂ = 5/9.', '1/2 = 1/2 ≠ 5/9, so the lines are parallel: no solution. A is true.', 'R is true, and it is exactly the reason for A.', 'Answer: <b>(a)</b>'], NaN, '(a)', {check:chkLetter('a'), ph:'a, b, c or d'})},
  {id:'e30', topic:'sim', src:'Exam style', q:'For what value of k do kx + 3y = 5 and 6x + 9y = 7 have no solution?', tpl:S(['kx + 3y = 5', '6x + 9y = 7'], 'k', ['No solution needs a₁/a₂ = b₁/b₂ ≠ c₁/c₂.', 'k/6 = 3/9 = 1/3 ⇒ k = 2', 'Check c₁/c₂ = 5/7 ≠ 1/3 ✓, so the lines really are parallel.', 'Answer: <b>k = 2</b>'], 2, '2')},
  {id:'e31', topic:'quad', src:'Exam style', q:'Solve 2x² − 7x + 3 = 0. Enter both roots.', tpl:S(['2x² − 7x + 3 = 0'], 'x', ['a × c = 6: we need numbers with product 6 and sum −7: −6 and −1.', '2x² − 6x − x + 3 = 2x(x − 3) − 1(x − 3) = (2x − 1)(x − 3)', '2x − 1 = 0 or x − 3 = 0', 'Answer: <b>x = 1/2 or x = 3</b>'], NaN, '1/2, 3', {check:chkNums([0.5, 3]), ph:'both roots'})},
  {id:'e32', topic:'quad', src:'Exam style', q:'Solve x² − 4x − 1 = 0. Give the larger root correct to 2 decimal places.', tpl:S(['a = 1, b = −4, c = −1'], 'the larger root', ['D = b² − 4ac = 16 + 4 = 20 (not a perfect square, so use the formula)', 'x = (4 ± √20)/2 = (4 ± 2√5)/2 = 2 ± √5', 'Larger root: 2 + √5 = 2 + 2.2361', 'Answer: <b>2 + √5 ≈ 4.24</b>'], 2 + Math.sqrt(5), '2 + √5 ≈ 4.24')},
  {id:'e33', topic:'quad', src:'Exam style', q:'For what values of k does x² + kx + 9 = 0 have equal roots?', tpl:S(['x² + kx + 9 = 0', 'equal roots'], 'k', ['Equal roots ⇔ D = 0.', 'k² − 4(1)(9) = 0 ⇒ k² = 36', 'k = 6 or k = −6 (both work: (x + 3)² and (x − 3)²)', 'Answer: <b>k = ±6</b>'], NaN, '6, −6', {check:chkNums([6, -6]), ph:'both values'})},
  {id:'e34', topic:'quad', src:'Case study', q:'A firm\'s profit (₹ thousand) from x hundred units is P(x) = −x² + 40x − 300. At what outputs does it break even (P = 0)? Enter both.', tpl:S(['P(x) = −x² + 40x − 300', 'break-even: P(x) = 0'], 'x', ['−x² + 40x − 300 = 0 ⇒ x² − 40x + 300 = 0 (multiply by −1)', 'Product 300, sum −40: −10 and −30 ⇒ (x − 10)(x − 30) = 0', 'x = 10 or 30 (1,000 or 3,000 units). Between them the profit is positive.', 'Answer: <b>x = 10 and x = 30</b>'], NaN, '10, 30', {check:chkNums([10, 30]), ph:'both outputs'})},
  {id:'e35', topic:'csq', src:'Exam style', q:'Write x² + 10x + 18 in the form (x + p)² + q. Enter p, q.', tpl:S(['x² + 10x + 18'], 'p and q', ['Half of 10 is 5, and 5² = 25.', 'x² + 10x + 25 − 25 + 18', '(x + 5)² − 7', 'Answer: <b>p = 5, q = −7</b>'], NaN, '5, −7', {check:chkNums([5, -7], true), ph:'p, q'})},
  {id:'e36', topic:'csq', src:'Bridge to Ch 15', q:'Find the radius of the circle x² + y² − 6x + 8y = 0.', tpl:S(['x² + y² − 6x + 8y = 0'], 'the radius', ['(x² − 6x + 9) + (y² + 8y + 16) = 0 + 9 + 16', '(x − 3)² + (y + 4)² = 25', 'Centre (3, −4), r² = 25', 'Answer: <b>r = 5</b>'], 5, '5')},
  {id:'e37', topic:'csq', src:'Bridge to Ch 15', q:'Find the centre of the circle x² + y² + 4x − 2y − 4 = 0. Enter it as x, y.', tpl:S(['x² + y² + 4x − 2y − 4 = 0'], 'the centre', ['(x² + 4x + 4) + (y² − 2y + 1) = 4 + 4 + 1', '(x + 2)² + (y − 1)² = 9', 'Centre (−2, 1), radius 3', 'Answer: <b>(−2, 1)</b>'], NaN, '(−2, 1)', {check:chkNums([-2, 1], true), ph:'x, y'})},
  {id:'e38', topic:'csq', src:'Case study', q:'The cost of making x units is C(x) = x² − 12x + 50 (₹ hundred). Find the minimum cost.', tpl:S(['C(x) = x² − 12x + 50'], 'the minimum value of C', ['Complete the square: x² − 12x + 36 − 36 + 50', '= (x − 6)² + 14', '(x − 6)² ≥ 0, so C is smallest when x = 6', 'Answer: <b>minimum C = 14 (₹1,400), at x = 6</b>'], 14, '14')},
  {id:'e39', topic:'mix', src:'Bridge to Ch 6', q:'The first term of a G.P. is 5 and the common ratio is 3. Which term is 1215?', tpl:S(['a = 5, r = 3', 'aₙ = 1215'], 'n', ['aₙ = a rⁿ⁻¹ ⇒ 5 × 3ⁿ⁻¹ = 1215', '3ⁿ⁻¹ = 243 = 3⁵', 'n − 1 = 5 ⇒ n = 6', 'Answer: <b>the 6th term</b>'], 6, '6')},
  {id:'e40', topic:'mix', src:'Bridge to Ch 7', q:'To differentiate (x² + 1)/√x, first write it as xᵖ + x<sup>q</sup>. Enter p, q.', tpl:S(['(x² + 1)/√x'], 'p and q', ['√x = x<sup>1/2</sup>; split the fraction: x²/x<sup>1/2</sup> + 1/x<sup>1/2</sup>', 'x²/x<sup>1/2</sup> = x<sup>2 − 1/2</sup> = x<sup>3/2</sup>', '1/x<sup>1/2</sup> = x<sup>−1/2</sup>', 'Answer: <b>p = 3/2, q = −1/2</b> (now the power rule works term by term)'], NaN, '3/2, −1/2', {check:chkNums([1.5, -0.5], true), ph:'p, q'})}
];
LAB.examples = EXF;
let EXFIL = 'all';
RF.ex = () => `
<section class="panel">${secHead('ex', `${EXF.length} exam-style questions: MCQ-type, assertion–reason, case study and chapter-bridge questions. Write your answer first, then reveal one step at a time.`)}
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
   13 · QUIZ · 14 · FORMULA SHEET
   ========================================================================================= */
RF.quiz = () => `<section class="panel">${secHead('quiz', 'Ten random questions from a bank of ' + QZ.bank.length + '. Each answer comes with its reason, and your best score is saved.')}<div id="quiz"></div></section>`;
AF.quiz = () => quizStart();
RF.sheet = () => `
<section class="panel">${secHead('sheet', 'Everything from this lab on one page. Read it the night before a test.')}
 ${table(['Tool', 'Rule', 'Example'], [
  ['Index laws', 'a<sup>m</sup>a<sup>n</sup> = a<sup>m+n</sup> · a<sup>m</sup>/a<sup>n</sup> = a<sup>m−n</sup> · (a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup> · (ab)<sup>n</sup> = a<sup>n</sup>b<sup>n</sup>', '2³ × 2⁴ = 2⁷ = 128'],
  ['Zero and negative', 'a⁰ = 1 (a ≠ 0) · a<sup>−n</sup> = 1/a<sup>n</sup>', '5⁰ = 1, 2⁻³ = 1/8'],
  ['Fractional index', 'a<sup>1/n</sup> = ⁿ√a · a<sup>m/n</sup> = (ⁿ√a)<sup>m</sup> (root first)', '27<sup>2/3</sup> = 3² = 9'],
  ['Surds', '√(ab) = √a√b · simplify by the largest square factor · rationalise with the conjugate', '√72 = 6√2; 1/(√5 − √3) = (√5 + √3)/2'],
  ['Exponential equations', 'a<sup>p</sup> = a<sup>q</sup> ⇒ p = q · otherwise a<sup>x</sup> = b ⇒ x = log b / log a', '4<sup>x+1</sup> = 8<sup>x−1</sup> ⇒ x = 5'],
  ['Logs', 'log(xy) = log x + log y · log(x/y) = log x − log y · log xⁿ = n log x', 'log₂ 32 = 5'],
  ['Identities', '(a ± b)² = a² ± 2ab + b² · (a + b)(a − b) = a² − b² · (a ± b)³ = a³ ± b³ ± 3ab(a ± b)', '103 × 97 = 9991'],
  ['Factorising', 'common factor → identity → split the middle term (product ac, sum b) → group', '6x² + 7x − 3 = (2x + 3)(3x − 1)'],
  ['Rearranging', 'build from the letter you want, undo in reverse order', 'F = 9C/5 + 32 ⇒ C = 5(F − 32)/9'],
  ['Linear equation', 'clear fractions → expand → collect → divide → check', 'x/2 + (x − 1)/3 = 3 ⇒ x = 4'],
  ['Simultaneous', 'eliminate or substitute · Δ = a₁b₂ − a₂b₁ · x = Δx/Δ, y = Δy/Δ · Δ = 0: parallel or the same line', '3x + 2y = 12, 5x − 3y = 1 ⇒ (2, 3)'],
  ['Quadratic', 'x = (−b ± √D)/2a, D = b² − 4ac · α + β = −b/a, αβ = c/a', '2x² − 7x + 3 = 0 ⇒ 1/2, 3'],
  ['Completing the square', 'x² + bx + c = (x + b/2)² + c − b²/4 · minimum c − b²/4 at x = −b/2', 'x² + 10x + 18 = (x + 5)² − 7'],
  ['Circle', 'x² + y² + 2gx + 2fy + c = 0: centre (−g, −f), r = √(g² + f² − c)', 'x² + y² − 6x + 8y = 0: (3, −4), r = 5']].map(r => r), {txt:true})}</section>
<section class="panel"><h3>Where marks are lost</h3><ul class="clean">
 <li>(a + b)² written as a² + b², and √(a + b) written as √a + √b.</li>
 <li>−3² = −9 but (−3)² = 9. A negative index is a fraction, not a negative number.</li>
 <li>4ˣ = 8 needs a common base: 2<sup>2x</sup> = 2³ ⇒ x = 3/2.</li>
 <li>The common factor left out when factorising, or wrong signs inside the brackets. Expand back to check.</li>
 <li>Dividing by x and losing the root x = 0 (x² = 5x ⇒ x = 0 or 5).</li>
 <li>Undoing the steps of a formula in the wrong order.</li>
 <li>Halving b without its sign when completing the square; the circle centre is (−g, −f), with the signs flipped.</li>
 <li>Not checking: put your answer back into the original equation. It takes ten seconds.</li></ul>
 <p class="note"><b>Book slips:</b> none. This foundation lab uses only standard Class 9–10 algebra. Every example and answer key here was recomputed independently before it was published.</p></section>`;

/* =========================================================================================
   DRILLS (also used by "+ random problem" in the Exam questions section)
   ========================================================================================= */
defDrill('idx', {sec:'idx', title:'Index laws', gens:[
  () => { const b = pick(['a', 'x', '2', '3', '5', '7']), m = rnd(-3, 7), n = rnd(-3, 6), k = rnd(-3, 6), r = m + n - k;
    return {q:`Simplify ${b}${sup(m)} × ${b}${sup(n)} ÷ ${b}${sup(k)} = ${b}<sup>?</sup>. Enter the index.`, steps:[`Same base ${b}: multiplying adds the indices and dividing subtracts them.`, `${sg(m)} + ${mi(n)} − ${mi(k)} = ${sg(r)}`, `Answer: ${b}${sup(r)}, so the index is <b>${sg(r)}</b>`], ans:r, ansText:sg(r), ph:'the index'}; },
  () => { const b = pick(['a', 'y', '2', '3']), m = rnd(2, 5), n = pick([-3, -2, -1, 2, 3, 4]), k = rnd(-4, 8), r = m * n - k;
    return {q:`Simplify (${b}${sup(m)})${sup(n)} ÷ ${b}${sup(k)} = ${b}<sup>?</sup>. Enter the index.`, steps:[`Power of a power: multiply, ${m} × ${mi(n)} = ${sg(m * n)}.`, `Divide: ${sg(m * n)} − ${mi(k)} = ${sg(r)}`, `Answer: <b>${sg(r)}</b>`], ans:r, ansText:sg(r), ph:'the index'}; },
  () => { const p = pick([2, 3, 4, 5, 6, 10]); let q = pick([2, 3, 4, 5, 6, 10]); while (q === p) q = pick([3, 6, 12]); const v = p * q / (p + q);
    return {q:`Evaluate (${p}${sup(-1)} + ${q}${sup(-1)})${sup(-1)}. Fractions are fine, e.g. 12/7.`, steps:[`${p}${sup(-1)} = 1/${p} and ${q}${sup(-1)} = 1/${q}.`, `1/${p} + 1/${q} = ${F(q + ' + ' + p, p * q)} = ${fr((p + q) / (p * q))}`, `Turn it over (power −1): ${fr(p * q / (p + q))}`, `Answer: <b>${fr(v)}</b>`], ans:v, ansText:fr(v)}; },
  () => { const a = rnd(2, 5), b = rnd(-3, 3), c = rnd(2, 3), d = rnd(-2, 5), f = rnd(-3, 4);
    return {q:`Write (x${sup(a)}y${sup(b)})${sup(c)} ÷ (x${sup(d)}y${sup(f)}) as x<sup>p</sup>y<sup>q</sup>. Enter p, q.`, steps:[`Power of a product: (x${sup(a)}y${sup(b)})${sup(c)} = x${sup(a * c)}y${sup(b * c)}`, `x: ${a * c} − ${mi(d)} = ${sg(a * c - d)};  y: ${sg(b * c)} − ${mi(f)} = ${sg(b * c - f)}`, `Answer: <b>${sg(a * c - d)}, ${sg(b * c - f)}</b>`], ans:NaN, ansText:`${sg(a * c - d)}, ${sg(b * c - f)}`, check:chkNums([a * c - d, b * c - f], true), ph:'p, q'}; }]});
defDrill('root', {sec:'root', title:'Roots & surds', gens:[
  () => { const n = pick([2, 2, 3, 3, 4, 5]), r = n <= 3 ? rnd(2, 5) : rnd(2, 3), m = pick([-3, -2, -1, 1, 2, 3]), B = r ** n, v = r ** m;
    return {q:`Evaluate ${B}${sup(`${m}/${n}`)}. Fractions are fine.`, steps:[`Root first: the ${['', '', 'square', 'cube', '4th', '5th'][n]} root of ${B} = ${r} (because ${r}${sup(n)} = ${B}).`, `Power ${sg(m)}: ${r}${sup(m)} = ${fr(v)}`, `Answer: <b>${fr(v)}</b>`], ans:v, ansText:fr(v)}; },
  () => { const k = rnd(2, 9), m = pick([2, 3, 5, 6, 7, 10, 11]), N = k * k * m;
    return {q:`Write √${N} in its simplest form k√m (type it like 6√2).`, steps:[`Largest square factor of ${N}: ${k * k} (${N} = ${k * k} × ${m}).`, `√${N} = √${k * k} × √${m} = ${k}√${m}`, `Answer: <b>${k}√${m}</b>`], ans:NaN, ansText:`${k}√${m}`, check:chkSurd(N), ph:'e.g. 6√2'}; },
  () => { const m = pick([2, 3, 5]), ks = [rnd(2, 6), rnd(1, 5), rnd(1, 4)], t = ks[0] + ks[1] - ks[2], N = ks.map(k => k * k * m);
    return {q:`Simplify √${N[0]} + √${N[1]} − √${N[2]} (type it like 4√3, or a decimal).`, steps:[`√${N[0]} = ${surdTxt(ks[0], m)}, √${N[1]} = ${surdTxt(ks[1], m)}, √${N[2]} = ${surdTxt(ks[2], m)}`, `Like surds: (${ks[0]} + ${ks[1]} − ${ks[2]})√${m} = ${sg(t)}√${m}`, `Answer: <b>${t === 0 ? '0' : (t < 0 ? M : '') + surdTxt(Math.abs(t), m)}</b> ≈ ${fmt(t * Math.sqrt(m), 3)}`], ans:t * Math.sqrt(m), ansText:t === 0 ? '0' : `${t < 0 ? M : ''}${surdTxt(Math.abs(t), m)} ≈ ${fmt(t * Math.sqrt(m), 3)}`, ph:'e.g. 4√3'}; },
  () => { let a, b; do { a = rnd(2, 11); b = rnd(2, 10); } while (a <= b || surd(a)[1] === 1 || surd(b)[1] === 1); const c = a - b, v = (Math.sqrt(a) + Math.sqrt(b));
    return {q:`Rationalise ${c}/(√${a} − √${b}). Give the value to 2 decimal places (or type the exact form).`, steps:[`Multiply the top and the bottom by √${a} + √${b}.`, `Bottom: ${a} − ${b} = ${c}`, `${c}(√${a} + √${b})/${c} = √${a} + √${b}`, `Answer: <b>√${a} + √${b} ≈ ${fmt(v, 2)}</b>`], ans:v, ansText:`√${a} + √${b} ≈ ${fmt(v, 2)}`, ph:'e.g. 4.97'}; }]});
defDrill('expeq', {sec:'expeq', title:'Exponential eq. & logs', gens:[
  sameBaseEq,
  () => { const p = pick([2, 3, 5]), u = rnd(1, 2), v = rnd(-3, 5), b = p ** u, x = p ** v, ans = v / u;
    return {q:`Evaluate log<sub>${b}</sub> ${fr(x)}.`, steps:[`Ask: "${b} to what power gives ${fr(x)}?"`, `${b} = ${p}${sup(u)} and ${fr(x)} = ${p}${sup(v)}, so (${p}${sup(u)})${sup('k')} = ${p}${sup(v)} ⇒ ${u}k = ${sg(v)}`, `Answer: <b>${fr(ans)}</b>`], ans, ansText:fr(ans)}; },
  () => { const r = pick([4, 5, 6, 8, 10, 12, 15]), k = pick([2, 3]), n = Math.log(k) / Math.log(1 + r / 100);
    return {q:`At ${r}% p.a. compound interest, how many years does money take to become ${k === 2 ? 'double' : 'three times'} itself? Give the answer to 2 decimal places.`, steps:[`(1 + ${r}/100)ⁿ = ${k} ⇒ ${fmt(1 + r / 100, 2)}ⁿ = ${k}`, `n = log ${k} ÷ log ${fmt(1 + r / 100, 2)} = ${fmt(Math.log10(k), 5)} ÷ ${fmt(Math.log10(1 + r / 100), 5)}`, `Answer: <b>${fmt(n, 2)} years</b>`], ans:n, ansText:fmt(n, 2) + ' years', ph:'years'}; },
  () => { const p = pick([2, 3]); let a = rnd(0, 3), b = rnd(0, 3); while (a === b) b = rnd(0, 3); const Sm = p ** a + p ** b, Pr = p ** (a + b);
    return {q:`Solve ${p}${sup('2x')} − ${Sm}·${p}${sup('x')} + ${Pr} = 0. Enter both values of x.`, steps:[`Put t = ${p}${sup('x')}: t² − ${Sm}t + ${Pr} = 0`, `(t − ${p ** a})(t − ${p ** b}) = 0 ⇒ t = ${p ** a} or ${p ** b}`, `${p}${sup('x')} = ${p ** a} ⇒ x = ${a}; ${p}${sup('x')} = ${p ** b} ⇒ x = ${b}`, `Answer: <b>x = ${a} or ${b}</b>`], ans:NaN, ansText:`${a}, ${b}`, check:chkNums([a, b]), ph:'both values'}; }]});
defDrill('expand', {sec:'expand', title:'Expanding', gens:[
  () => { const p = rnd(1, 3), q = nz(-7, 7), r = rnd(1, 3), s = nz(-7, 7), cs = [p * r, p * s + q * r, q * s];
    return {q:`Expand and simplify ${par(p, q)}${par(r, s)}. Type it like 2x^2 + 5x - 3.`, steps:[`First × each: ${pTxt([p * r, 0, 0])} ${p * s < 0 ? M : '+'} ${Math.abs(p * s)}x`, `Second × each: ${q * r < 0 ? M : '+'} ${Math.abs(q * r)}x ${q * s < 0 ? M : '+'} ${Math.abs(q * s)}`, `Collect the x terms: ${sg(p * s)} + ${mi(q * r)} = ${sg(p * s + q * r)}`, `Answer: <b>${pTxt(cs)}</b>`], ans:NaN, ansText:pTxt(cs), check:chkAlg(v => cs[0] * v.x ** 2 + cs[1] * v.x + cs[2], 'expanded'), ph:'e.g. 2x^2 + 5x - 3'}; },
  () => { const p = rnd(1, 4), q = nz(-6, 6), cs = [p * p, 2 * p * q, q * q];
    return {q:`Expand ${par(p, q)}². Type it like 4x^2 - 12x + 9.`, steps:[`(a ${q < 0 ? M : '+'} b)² = a² ${q < 0 ? M : '+'} 2ab + b² with a = ${p === 1 ? '' : p}x, b = ${Math.abs(q)}`, `a² = ${pTxt([p * p, 0, 0])}, 2ab = ${Math.abs(2 * p * q)}x, b² = ${q * q}`, `Answer: <b>${pTxt(cs)}</b>`], ans:NaN, ansText:pTxt(cs), check:chkAlg(v => cs[0] * v.x ** 2 + cs[1] * v.x + cs[2], 'expanded'), ph:'e.g. x^2 + 6x + 9'}; },
  () => { const t = rnd(0, 2), k = rnd(2, 7), pp = rnd(1, Math.floor((k + 2) ** 2 / 4));
    if (t === 0) return {q:`If x + 1/x = ${k}, find x² + 1/x².`, steps:[`(x + 1/x)² = x² + 2 + 1/x²`, `x² + 1/x² = ${k}² − 2 = ${k * k} − 2`, `Answer: <b>${k * k - 2}</b>`], ans:k * k - 2, ansText:String(k * k - 2)};
    if (t === 1) return {q:`If x − 1/x = ${k}, find x² + 1/x².`, steps:[`(x − 1/x)² = x² − 2 + 1/x²`, `x² + 1/x² = ${k}² + 2 = ${k * k} + 2`, `Answer: <b>${k * k + 2}</b>`], ans:k * k + 2, ansText:String(k * k + 2)};
    const s = k + 2; return {q:`If a + b = ${s} and ab = ${pp}, find a² + b².`, steps:[`(a + b)² = a² + 2ab + b² ⇒ a² + b² = (a + b)² − 2ab`, `= ${s * s} − ${2 * pp}`, `Answer: <b>${s * s - 2 * pp}</b>`], ans:s * s - 2 * pp, ansText:String(s * s - 2 * pp)}; },
  () => { const base = pick([20, 30, 40, 50, 100, 200]), k = rnd(1, base === 20 ? 4 : 9), t = rnd(0, 1);
    if (t === 0) return {q:`Use an identity: ${base + k} × ${base - k} = ?`, steps:[`(a + b)(a − b) = a² − b² with a = ${base}, b = ${k}`, `${base}² − ${k}² = ${base * base} − ${k * k}`, `Answer: <b>${base * base - k * k}</b>`], ans:base * base - k * k, ansText:String(base * base - k * k)};
    return {q:`Use an identity: ${base - k}² = ?`, steps:[`(a − b)² = a² − 2ab + b² with a = ${base}, b = ${k}`, `${base * base} − ${2 * base * k} + ${k * k}`, `Answer: <b>${(base - k) ** 2}</b>`], ans:(base - k) ** 2, ansText:String((base - k) ** 2)}; }]});
defDrill('factor', {sec:'factor', title:'Factorising', gens:[
  () => { const p = rnd(1, 3), q = nz(-7, 7), r = rnd(1, 3), s = nz(-7, 7); if (gcd(p, q) > 1 || gcd(r, s) > 1) return FND.drills.factor.gens[0]();
    const a = p * r, b = p * s + q * r, c = q * s, R = factorQ(a, b, c);
    return {q:`Factorise ${pTxt([a, b, c])}. Type it like (2x+3)(x-1).`, steps:R.steps, ans:NaN, ansText:R.ans.replace(/<[^>]+>/g, ''), check:chkAlg(v => a * v.x ** 2 + b * v.x + c, 'factored'), ph:'e.g. (x+2)(x-5)'}; },
  () => { const k = rnd(1, 5), p = rnd(1, 4), q = rnd(1, 7); if (gcd(p, q) > 1) return FND.drills.factor.gens[1]();
    const A = k * p * p, C = k * q * q, pre = k === 1 ? '' : k;
    return {q:`Factorise ${pTxt([A, 0, -C])}. Type it like 3(x-2)(x+2).`, steps:[k > 1 ? `Common factor ${k}: ${k}(${pTxt([p * p, 0, -q * q])})` : 'No common factor.', `${pTxt([p * p, 0, -q * q])} = (${p === 1 ? '' : p}x)² − ${q}²: a difference of squares`, `Answer: <b>${pre}${par(p, -q)}${par(p, q)}</b>`], ans:NaN, ansText:`${pre}${par(p, -q)}${par(p, q)}`, check:chkAlg(v => A * v.x ** 2 - C, 'factored'), ph:'e.g. 2(x-3)(x+3)'}; },
  () => { const q = rnd(1, 9);
    return {q:`Factorise completely: x³ − ${q * q}x.`, steps:[`Common factor x: x(x² − ${q * q})`, `x² − ${q * q} = x² − ${q}² = (x − ${q})(x + ${q})`, `Answer: <b>x(x − ${q})(x + ${q})</b>`], ans:NaN, ansText:`x(x − ${q})(x + ${q})`, check:chkAlg(v => v.x ** 3 - q * q * v.x, 'factored'), ph:'e.g. x(x-3)(x+3)'}; },
  () => { const a = nz(-5, 6); let b = nz(-6, 6); while (b === a) b = nz(-6, 6);
    return {q:`Evaluate lim<sub>x→${sg(a)}</sub> (${pTxt([1, -(a + b), a * b])})/(${lin(1, -a)}).`, steps:[`x = ${sg(a)} gives 0/0, so factorise the top.`, `${pTxt([1, -(a + b), a * b])} = (${lin(1, -a)})(${lin(1, -b)})`, `Cancel (${lin(1, -a)}): the expression is ${lin(1, -b)}`, `Put x = ${sg(a)}: ${sg(a)} − ${mi(b)} = ${sg(a - b)}`, `Answer: <b>${sg(a - b)}</b>`], ans:a - b, ansText:sg(a - b)}; }]});
const REARR = [
  ['y = 3x − 7', 'x', 'x = (y + 7)/3', v => (v.y + 7) / 3, 'y', ['Undo − 7: y + 7 = 3x', 'Undo × 3: divide by 3']],
  ['y = (2x + 5)/3', 'x', 'x = (3y − 5)/2', v => (3 * v.y - 5) / 2, 'y', ['Undo ÷ 3: 3y = 2x + 5', 'Undo + 5: 3y − 5 = 2x', 'Undo × 2: divide by 2']],
  ['y = ax + b', 'x', 'x = (y − b)/a', v => (v.y - v.b) / v.a, 'yab', ['Undo + b: y − b = ax', 'Undo × a: divide by a']],
  ['v = u + at', 't', 't = (v − u)/a', v => (v.v - v.u) / v.a, 'vua', ['Undo + u: v − u = at', 'Undo × a: divide by a']],
  ['s = n(a + l)/2', 'l', 'l = 2s/n − a', v => 2 * v.s / v.n - v.a, 'sna', ['Undo ÷ 2: 2s = n(a + l)', 'Undo × n: 2s/n = a + l', 'Undo + a: subtract a']],
  ['k = mv²/2', 'v', 'v = √(2k/m)', v => Math.sqrt(2 * v.k / v.m), 'km', ['Undo ÷ 2: 2k = mv²', 'Undo × m: 2k/m = v²', 'Undo the square: take the square root (v > 0)']],
  ['t = (x − m)/s', 'x', 'x = m + st', v => v.m + v.s * v.t, 'tms', ['Undo ÷ s: st = x − m', 'Undo − m: add m']],
  ['a = p(1 + rt)', 't', 't = (a/p − 1)/r', v => (v.a / v.p - 1) / v.r, 'apr', ['Undo × p: a/p = 1 + rt', 'Undo + 1: a/p − 1 = rt', 'Undo × r: divide by r']],
  ['y = k/x', 'x', 'x = k/y', v => v.k / v.y, 'ky', ['Multiply both sides by x: xy = k', 'Divide by y']],
  ['s = a/(1 − r)', 'r', 'r = 1 − a/s', v => 1 - v.a / v.s, 'as', ['Multiply by (1 − r): s(1 − r) = a', 'Divide by s: 1 − r = a/s', 'So r = 1 − a/s']],
  ['l = a + (n − 1)d', 'n', 'n = (l − a)/d + 1', v => (v.l - v.a) / v.d + 1, 'lad', ['Undo + a: l − a = (n − 1)d', 'Undo × d: (l − a)/d = n − 1', 'Undo − 1: add 1']],
  ['i = prt/100', 'r', 'r = 100i/(pt)', v => 100 * v.i / (v.p * v.t), 'ipt', ['Undo ÷ 100: 100i = prt', 'Undo × p and × t: divide by pt']]];
defDrill('rearr', {sec:'rearr', title:'Rearranging', gens:[() => { const [f, t, res, fn, vars, st] = pick(REARR);
  return {q:`Make <b>${t}</b> the subject of ${f}. Type it like ${t} = …`, steps:[...st, `Answer: <b>${res}</b>`], ans:NaN, ansText:res, check:chkAlg(fn, null, vars), ph:`${t} = …`}; }]});
defDrill('lin', {sec:'lin', title:'Linear eq.', gens:[
  () => { for (;;){ const a = rnd(2, 6), b = nz(-6, 6), c = rnd(1, 9), x = rnd(-6, 9); if (a === c) continue; const d = a * (x + b) - c * x;
    return {q:`Solve ${a}(${lin(1, b)}) = ${lin(c, d)}.`, steps:[`Expand: ${lin(a, a * b)} = ${lin(c, d)}`, `x terms left, numbers right: ${sg(a - c)}x = ${sg(d - a * b)}`, `Divide by ${sg(a - c)}: x = ${sg(x)}`, `Answer: <b>x = ${sg(x)}</b>`], ans:x, ansText:sg(x), ph:'x'}; } },
  () => { const p = pick([2, 3, 4, 5]); let q = pick([3, 4, 6]); while (q === p) q = pick([3, 6, 10]); const L = p * q / gcd(p, q), x = L * rnd(1, 4), r = x / p + x / q;
    return {q:`Solve x/${p} + x/${q} = ${fr(r)}.`, steps:[`Multiply by the LCM ${L}: ${L / p}x + ${L / q}x = ${fr(r * L)}`, `${L / p + L / q}x = ${fr(r * L)}`, `x = ${x}`, `Answer: <b>x = ${x}</b>`], ans:x, ansText:String(x), ph:'x'}; },
  () => { const F0 = pick([30, 40, 50, 60, 99, 149]), R = pick([5, 8, 12, 14, 18, 25]), u = rnd(6, 40), T = F0 + R * u;
    return {q:`A plan charges a fixed ₹${F0} plus ₹${R} per unit. A bill is ₹${T}. How many units were used?`, steps:[`${F0} + ${R}u = ${T}`, `${R}u = ${T - F0}`, `u = ${u}`, `Answer: <b>${u} units</b>`], ans:u, ansText:`${u} units`, ph:'units'}; }]});
defDrill('sim', {sec:'sim', title:'Simultaneous eq.', gens:[
  () => { for (;;){ const x = rnd(-5, 6), y = rnd(-5, 6), a1 = nz(-5, 5), b1 = nz(-5, 5), a2 = nz(-5, 5), b2 = nz(-5, 5), D = a1 * b2 - a2 * b1; if (!D) continue;
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    return {q:`Solve ${lin2(a1, b1, c1)} and ${lin2(a2, b2, c2)}. Enter x, y.`, steps:[`Eliminate y: multiply (1) by ${sg(b2)} and (2) by ${sg(b1)}, then subtract.`, `(${sg(a1 * b2)} − ${mi(a2 * b1)})x = ${sg(c1 * b2)} − ${mi(c2 * b1)} ⇒ ${sg(D)}x = ${sg(c1 * b2 - c2 * b1)} ⇒ x = ${sg(x)}`, `Put x = ${sg(x)} into (1): ${sg(b1)}y = ${sg(c1)} − ${mi(a1 * x)} ⇒ y = ${sg(y)}`, `Answer: <b>x = ${sg(x)}, y = ${sg(y)}</b>`], ans:NaN, ansText:`${sg(x)}, ${sg(y)}`, check:chkNums([x, y], true), ph:'x, y'}; } },
  () => { for (;;){ const P = rnd(5, 30), N = rnd(10, 60), a1 = rnd(1, 5), b1 = rnd(1, 5), a2 = rnd(1, 5), b2 = rnd(1, 5), D = a1 * b2 - a2 * b1; if (!D) continue;
    const c1 = a1 * P + b1 * N, c2 = a2 * P + b2 * N, askN = Math.random() < 0.5;
    return {q:`${a1} pen${a1 > 1 ? 's' : ''} and ${b1} notebook${b1 > 1 ? 's' : ''} cost ₹${c1}; ${a2} pen${a2 > 1 ? 's' : ''} and ${b2} notebook${b2 > 1 ? 's' : ''} cost ₹${c2}. Find the price of one ${askN ? 'notebook' : 'pen'}.`,
      steps:[`${a1}p + ${b1}n = ${c1} … (1);  ${a2}p + ${b2}n = ${c2} … (2)`, `Δ = ${a1}·${b2} − ${a2}·${b1} = ${D}`, `p = (${c1}·${b2} − ${c2}·${b1})/${D} = ${P};  n = (${a1}·${c2} − ${a2}·${c1})/${D} = ${N}`, `Answer: <b>₹${askN ? N : P}</b>`], ans:askN ? N : P, ansText:'₹' + (askN ? N : P), ph:'₹'}; } },
  () => { for (;;){ const a2 = rnd(2, 9), b2 = rnd(2, 9), m = pick([2, 3]), b1 = b2 * m, k = a2 * m; const c2 = rnd(1, 9), c1 = rnd(1, 20); if (c1 === c2 * m) continue;
    return {q:`For what value of k do kx + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2} have <b>no</b> solution?`, steps:[`No solution: a₁/a₂ = b₁/b₂ ≠ c₁/c₂`, `k/${a2} = ${b1}/${b2} = ${m} ⇒ k = ${k}`, `Check: c₁/c₂ = ${fr(c1 / c2)} ≠ ${m} ✓`, `Answer: <b>k = ${k}</b>`], ans:k, ansText:String(k), ph:'k'}; } }]});
defDrill('quad', {sec:'quad', title:'Quadratics', gens:[
  () => { const p = rnd(1, 3), q = nz(-7, 7), r = 1, s = nz(-7, 7); if (gcd(p, q) > 1) return FND.drills.quad.gens[0](); const a = p * r, b = -(p * s + q * r), c = q * s;
    const R = factorQ(a, b, c), r1 = q / p, r2 = s;
    return {q:`Solve ${pTxt([a, b, c])} = 0. Enter both roots.`, steps:[...R.steps.slice(0, -1), `Each bracket = 0 ⇒ x = ${fr(r1)} or x = ${fr(r2)}`, `Answer: <b>${fr(r1)}, ${fr(r2)}</b>`], ans:NaN, ansText:`${fr(r1)}, ${fr(r2)}`, check:chkNums([r1, r2]), ph:'both roots'}; },
  () => { const a = nz(-4, 5), b = rnd(-9, 9), c = rnd(-9, 9), D = b * b - 4 * a * c;
    return {q:`Find the discriminant of ${pTxt([a, b, c])} = 0 and say what it tells you.`, steps:[`D = b² − 4ac = (${sg(b)})² − 4(${sg(a)})(${sg(c)})`, `= ${b * b} − ${mi(4 * a * c)}`, `${D > 0 ? 'D > 0: two real roots' : D === 0 ? 'D = 0: one repeated root' : 'D < 0: no real roots'}`, `Answer: <b>D = ${sg(D)}</b>`], ans:D, ansText:sg(D), ph:'D'}; },
  () => { const m = rnd(1, 9), sq = Math.random() < 0.5, c = sq ? m * m : 4 * m * m;
    return {q:`For what values of k does ${sq ? `x² + kx + ${c}` : `x² + kx + ${c}`} = 0 have equal roots? Enter both.`, steps:[`Equal roots ⇔ D = 0: k² − 4(${c}) = 0`, `k² = ${4 * c}`, `Answer: <b>k = ±${2 * Math.sqrt(c)}</b>`], ans:NaN, ansText:`±${2 * Math.sqrt(c)}`, check:chkNums([2 * Math.sqrt(c), -2 * Math.sqrt(c)]), ph:'both values'}; },
  () => { const a = nz(-4, 5), b = rnd(-9, 9), c = nz(-9, 9);
    return {q:`For ${pTxt([a, b, c])} = 0, find the sum and the product of the roots. Enter sum, product.`, steps:[`Sum of roots = −b/a = ${fr(-b / a)}`, `Product of roots = c/a = ${fr(c / a)}`, `Answer: <b>${fr(-b / a)}, ${fr(c / a)}</b>`], ans:NaN, ansText:`${fr(-b / a)}, ${fr(c / a)}`, check:chkNums([-b / a, c / a], true), ph:'sum, product'}; }]});
defDrill('csq', {sec:'csq', title:'Completing the square', gens:[
  () => { const b = nz(-12, 12), c = rnd(-15, 20), p = b / 2, q = c - p * p;
    return {q:`Write ${pTxt([1, b, c])} as (x + p)² + q. Enter p, q.`, steps:[`Half of ${sg(b)} is ${fr(p)}; its square is ${fr(p * p)}.`, `${pTxt([1, b, 0])} + ${fr(p * p)} − ${fr(p * p)} ${c < 0 ? M : '+'} ${Math.abs(c)}`, `(${lin(1, p)})² ${q < 0 ? M : '+'} ${fr(Math.abs(q))}`, `Answer: <b>p = ${fr(p)}, q = ${fr(q)}</b>`], ans:NaN, ansText:`${fr(p)}, ${fr(q)}`, check:chkNums([p, q], true), ph:'p, q'}; },
  () => { const h = rnd(-6, 6), k = rnd(-6, 6), r = rnd(1, 7), D = -2 * h, E = -2 * k, Fc = h * h + k * k - r * r;
    const eq = `x² + y²${D ? ` ${D < 0 ? M : '+'} ${Math.abs(D)}x` : ''}${E ? ` ${E < 0 ? M : '+'} ${Math.abs(E)}y` : ''}${Fc ? ` ${Fc < 0 ? M : '+'} ${Math.abs(Fc)}` : ''} = 0`;
    return {q:`Find the centre of the circle ${eq}. Enter x, y.`, steps:[`2g = ${sg(D)} ⇒ g = ${sg(-h)}; 2f = ${sg(E)} ⇒ f = ${sg(-k)}`, `Centre (−g, −f) = (${sg(h)}, ${sg(k)})`, `(Radius = √(g² + f² − c) = √(${h * h} + ${k * k} − ${mi(Fc)}) = ${r})`, `Answer: <b>(${sg(h)}, ${sg(k)})</b>`], ans:NaN, ansText:`(${sg(h)}, ${sg(k)})`, check:chkNums([h, k], true), ph:'x, y'}; },
  () => { const h = rnd(-6, 6), k = rnd(-6, 6), r = rnd(1, 9), D = -2 * h, E = -2 * k, Fc = h * h + k * k - r * r;
    const eq = `x² + y²${D ? ` ${D < 0 ? M : '+'} ${Math.abs(D)}x` : ''}${E ? ` ${E < 0 ? M : '+'} ${Math.abs(E)}y` : ''}${Fc ? ` ${Fc < 0 ? M : '+'} ${Math.abs(Fc)}` : ''} = 0`;
    return {q:`Find the radius of the circle ${eq}.`, steps:[`Complete both squares: (x ${h < 0 ? '+' : M} ${Math.abs(h)})² + (y ${k < 0 ? '+' : M} ${Math.abs(k)})² = ${sg(-Fc)} + ${h * h} + ${k * k}`, `r² = ${r * r}`, `Answer: <b>r = ${r}</b>`], ans:r, ansText:String(r), ph:'r'}; },
  () => { const b = nz(-10, 10) * 2, c = rnd(b * b / 4 - 10, b * b / 4 + 20), m = c - b * b / 4;
    return {q:`Find the minimum value of ${pTxt([1, b, c])}.`, steps:[`Complete the square: (${lin(1, b / 2)})² ${m < 0 ? M : '+'} ${fr(Math.abs(m))}`, `A square is never negative, so the least value comes when x = ${sg(-b / 2)}.`, `Answer: <b>${sg(m)}</b>`], ans:m, ansText:sg(m), ph:'minimum'}; }]});

/* =========================================================================================
   QUIZ BANK (47) and READINESS CHECK (13)
   ========================================================================================= */
const ARO = ['Both A and R are true, and R explains A', 'Both are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'];
QZ.bank = [
  {q:'(a³)⁴ ÷ a⁵ = ?', opts:['a⁷', 'a²', 'a¹²', 'a^(12/5)'], a:0, why:'(a³)⁴ = a¹² (multiply), then ÷ a⁵ gives a⁷ (subtract).'},
  {q:'(−2)⁴ − 2⁴ = ?', opts:['0', '32', '−32', '16'], a:0, why:'(−2)⁴ = +16 (even power of a negative), and 2⁴ = 16. 16 − 16 = 0.'},
  {q:'−3² = ?', opts:['−9', '9', '−6', '6'], a:0, why:'The power acts first, then the minus: −(3²) = −9. Only (−3)² = 9.'},
  {q:'16^(−3/4) = ?', opts:['1/8', '−8', '−12', '8'], a:0, why:'⁴√16 = 2, then 2³ = 8; the minus sign in the index gives 1/8.'},
  {q:'Which of these equals 1?', opts:['7⁰', '0⁷', '7¹', '7⁻⁷'], a:0, why:'Any non-zero number to the power 0 is 1. 0⁷ = 0, 7¹ = 7 and 7⁻⁷ is a tiny fraction.'},
  {q:'(ab)³ equals', opts:['a³b³', 'a³ + b³', 'ab³', '3ab'], a:0, why:'A power of a product: each factor gets the power. Sums do not work this way.'},
  {q:'√12 + √27 = ?', opts:['5√3', '√39', '6√3', '13√3'], a:0, why:'√12 = 2√3 and √27 = 3√3, so the total is 5√3. Roots of a sum do not add.'},
  {q:'1/√2, with a rational denominator, is', opts:['√2/2', '2/√2', '√2', '1/2'], a:0, why:'Multiply the top and the bottom by √2: √2/(√2 × √2) = √2/2.'},
  {q:'(√5 + √3)(√5 − √3) = ?', opts:['2', '8', '√2', '2√15'], a:0, why:'(a + b)(a − b) = a² − b² = 5 − 3 = 2. This is why the conjugate removes roots.'},
  {q:'A: (a + b)² = a² + b² for all a and b.<br>R: (a + b)² = a² + 2ab + b².', type:'Assertion–Reason', opts:ARO, a:3, why:'R is the true identity, and it shows that A is missing 2ab. Take a = b = 1: 4 ≠ 2. So A is false and R is true.'},
  {q:'If 3ˣ = 1/81, then x = ?', opts:['−4', '4', '−1/4', '1/4'], a:0, why:'1/81 = 1/3⁴ = 3⁻⁴.'},
  {q:'If 4ˣ = 8, then x = ?', opts:['3/2', '2', '2/3', '1/2'], a:0, why:'2^(2x) = 2³ ⇒ 2x = 3 ⇒ x = 3/2.'},
  {q:'log₂ 64 = ?', opts:['6', '32', '8', '5'], a:0, why:'2⁶ = 64. A log answers "which power?".'},
  {q:'₹10,000 at 10% p.a. compounded yearly for 2 years amounts to', type:'Case', opts:['₹12,100', '₹12,000', '₹11,000', '₹12,200'], a:0, why:'10,000 × 1.1² = 10,000 × 1.21 = ₹12,100. (Simple interest would give ₹12,000.)'},
  {q:'Using logs, money doubles at 6% p.a. compound in about', opts:['12 years', '6 years', '17 years', '10 years'], a:0, why:'n = log 2 ÷ log 1.06 = 0.30103 ÷ 0.02531 ≈ 11.9, so about 12 years (the Rule of 72 gives 72 ÷ 6 = 12 too).'},
  {q:'(x + 4)(x − 4) = ?', opts:['x² − 16', 'x² + 16', 'x² − 8x − 16', 'x² − 8'], a:0, why:'(a + b)(a − b) = a² − b².'},
  {q:'(2x + 1)² = ?', opts:['4x² + 4x + 1', '4x² + 1', '2x² + 4x + 1', '4x² + 2x + 1'], a:0, why:'(2x)² + 2(2x)(1) + 1² = 4x² + 4x + 1.'},
  {q:'If a + b = 5 and ab = 6, then a² + b² = ?', opts:['13', '25', '19', '37'], a:0, why:'a² + b² = (a + b)² − 2ab = 25 − 12 = 13 (check: a, b = 2, 3).'},
  {q:'98 × 102 = ?', opts:['9996', '10004', '9994', '9604'], a:0, why:'(100 − 2)(100 + 2) = 10000 − 4 = 9996.'},
  {q:'x² + 5x − 14 factorises as', opts:['(x + 7)(x − 2)', '(x − 7)(x + 2)', '(x + 14)(x − 1)', '(x + 7)(x + 2)'], a:0, why:'Product −14 and sum +5: 7 and −2.'},
  {q:'3x² − 27 factorises completely as', opts:['3(x − 3)(x + 3)', '(3x − 9)(x + 3)', '3(x − 9)(x + 1)', '3(x − 3)²'], a:0, why:'Common factor 3: 3(x² − 9) = 3(x − 3)(x + 3). The second option is equal, but it is not complete (3x − 9 still has a factor 3).'},
  {q:'Which <b>cannot</b> be factorised over the integers?', opts:['x² + 4', 'x² − 4', 'x² + 4x', 'x² + 4x + 4'], a:0, why:'x² + 4 is a sum of squares (D = −16). The others are (x − 2)(x + 2), x(x + 4) and (x + 2)².'},
  {q:'lim<sub>x→4</sub> (x² − 16)/(x − 4) = ?', type:'Bridge to Ch 7', opts:['8', '0', '4', 'does not exist'], a:0, why:'(x − 4)(x + 4)/(x − 4) = x + 4 → 8. "0/0" is a signal to simplify, not the answer.'},
  {q:'A: 2x² + 5x + 3 = (2x + 3)(x + 1).<br>R: we need two numbers with product 2 × 3 = 6 and sum 5.', type:'Assertion–Reason', opts:ARO, a:0, why:'2 and 3 work: 2x² + 2x + 3x + 3 = 2x(x + 1) + 3(x + 1). R is the method that gives A.'},
  {q:'Make r the subject of A = πr² (r > 0).', opts:['r = √(A/π)', 'r = A/(πr)', 'r = A/(2π)', 'r = √A/π'], a:0, why:'Undo × π: A/π = r². Undo the square: r = √(A/π).'},
  {q:'From I = PRT/100, T = ?', opts:['100I/(PR)', 'IPR/100', '100PR/I', 'I/(100PR)'], a:0, why:'Multiply by 100, then divide by P and R.'},
  {q:'Which term of 5, 8, 11, … is 50?', opts:['16th', '15th', '17th', '45th'], a:0, why:'n = (50 − 5)/3 + 1 = 15 + 1 = 16.'},
  {q:'Make x the subject of y = (x + 3)/2.', opts:['x = 2y − 3', 'x = 2y + 3', 'x = y/2 − 3', 'x = (y − 3)/2'], a:0, why:'Undo ÷ 2 first (× 2), then undo + 3 (− 3): x = 2y − 3.'},
  {q:'Solve 5x − 7 = 3x + 9.', opts:['x = 8', 'x = 1', 'x = −8', 'x = 2'], a:0, why:'2x = 16 ⇒ x = 8. Check: 33 = 33.'},
  {q:'Solve x/3 + x/6 = 5.', opts:['x = 10', 'x = 15', 'x = 30', 'x = 5'], a:0, why:'× 6: 2x + x = 30 ⇒ x = 10.'},
  {q:'A plan costs ₹199 a month plus ₹2 per extra MB. A bill of ₹279 means how many extra MB?', type:'Case', opts:['40', '80', '139', '50'], a:0, why:'199 + 2m = 279 ⇒ 2m = 80 ⇒ m = 40.'},
  {q:'2x + y = 7 and x − y = 2. Then x = ?', opts:['3', '2', '5', '1'], a:0, why:'Add the equations: 3x = 9 ⇒ x = 3 (and y = 1).'},
  {q:'x + 2y = 4 and 2x + 4y = 9 have', opts:['no solution', 'exactly one solution', 'infinitely many solutions', 'two solutions'], a:0, why:'1/2 = 2/4 ≠ 4/9: parallel lines.'},
  {q:'x + 2y = 4 and 3x + 6y = 12 have', opts:['infinitely many solutions', 'no solution', 'exactly one solution', 'the solution (0, 2) only'], a:0, why:'The second equation is 3 × the first: the same line. (0, 2) is just one of its points.'},
  {q:'2 adult and 3 child tickets cost ₹700; 1 adult and 2 child tickets cost ₹400. An adult ticket costs', type:'Case', opts:['₹200', '₹100', '₹150', '₹250'], a:0, why:'A = 400 − 2C; 2(400 − 2C) + 3C = 700 ⇒ C = 100, A = 200.'},
  {q:'For a₁x + b₁y = c₁ and a₂x + b₂y = c₂, Class 12 writes x = Δx/Δ. Here Δ = ?', type:'Bridge to Class 12', opts:['a₁b₂ − a₂b₁', 'a₁a₂ − b₁b₂', 'a₁b₁ − a₂b₂', 'c₁b₂ − c₂b₁'], a:0, why:'Δ is the determinant of the coefficients. c₁b₂ − c₂b₁ is Δx.'},
  {q:'The roots of 2x² − 5x + 2 = 0 are', opts:['2 and 1/2', '−2 and −1/2', '1 and 2', '5 and 2'], a:0, why:'(2x − 1)(x − 2) = 0. Check: sum 5/2 = −b/a, product 1 = c/a.'},
  {q:'The discriminant of 3x² − 4x + 2 is', opts:['−8', '40', '8', '−16'], a:0, why:'D = 16 − 24 = −8, so there are no real roots.'},
  {q:'x² + kx + 16 = 0 has equal roots when k = ', opts:['±8', '±4', '16', '±16'], a:0, why:'D = k² − 64 = 0 ⇒ k = ±8.'},
  {q:'For 2x² − 6x + 5 = 0, the sum and the product of the roots are', opts:['3 and 5/2', '−3 and 5/2', '3 and 5', '6 and 5'], a:0, why:'Sum = −b/a = 6/2 = 3; product = c/a = 5/2.'},
  {q:'A: x² + 1 = 0 has no real roots.<br>R: its discriminant is negative.', type:'Assertion–Reason', opts:ARO, a:0, why:'D = 0 − 4 = −4 < 0, which is exactly why there are no real roots.'},
  {q:'x² − 10x + 7 = (x − 5)² + k. Then k = ?', opts:['−18', '32', '7', '−25'], a:0, why:'(x − 5)² = x² − 10x + 25, so k = 7 − 25 = −18.'},
  {q:'The minimum value of x² − 6x + 11 is', opts:['2 (at x = 3)', '11 (at x = 0)', '3 (at x = 2)', '−9 (at x = 3)'], a:0, why:'(x − 3)² + 2: the smallest value of a square is 0, at x = 3.'},
  {q:'The centre of x² + y² − 4x + 10y + 4 = 0 is', opts:['(2, −5)', '(−2, 5)', '(4, −10)', '(−4, 10)'], a:0, why:'g = −2, f = 5, so the centre (−g, −f) = (2, −5). Radius = √(4 + 25 − 4) = 5.'},
  {q:'The radius of x² + y² + 6x − 8y = 0 is', opts:['5', '25', '10', '7'], a:0, why:'(x + 3)² + (y − 4)² = 9 + 16 = 25, so r = 5.'},
  {q:'Cost C(x) = x² − 20x + 150. The output with the least cost is', type:'Case', opts:['x = 10', 'x = 20', 'x = 150', 'x = 5'], a:0, why:'C = (x − 10)² + 50: least at x = 10, where the cost is 50.'},
  {q:'To differentiate 1/x² with the power rule, first write it as', type:'Bridge to Ch 7', opts:['x⁻²', 'x^(1/2)', '−x²', '2x'], a:0, why:'1/x² = x⁻². Then d/dx = −2x⁻³.'}];
const READY = [
  {s:'idx', q:'2³ × 2⁴ = ?', opts:['2⁷', '2¹²', '4⁷', '4¹²'], a:0, why:'Same base: add the indices, 3 + 4 = 7. The base stays 2.'},
  {s:'idx', q:'5⁰ + 3⁻¹ = ?', opts:['1/3', '4/3', '5/3', '0'], a:1, why:'5⁰ = 1 and 3⁻¹ = 1/3, so the total is 4/3.'},
  {s:'root', q:'27^(2/3) = ?', opts:['9', '18', '6', '1/9'], a:0, why:'∛27 = 3, then 3² = 9.'},
  {s:'root', q:'√72 in simplest form is', opts:['6√2', '2√18', '3√8', '36√2'], a:0, why:'72 = 36 × 2, so √72 = 6√2. The others still have a square inside the root.'},
  {s:'expeq', q:'If 2^(x+1) = 32, then x = ?', opts:['4', '5', '16', '31'], a:0, why:'32 = 2⁵, so x + 1 = 5.'},
  {s:'expand', q:'(x − 5)² = ?', opts:['x² − 25', 'x² + 25', 'x² − 10x + 25', 'x² − 10x − 25'], a:2, why:'a² − 2ab + b² = x² − 10x + 25.'},
  {s:'factor', q:'x² − 7x + 12 = ?', opts:['(x − 3)(x − 4)', '(x + 3)(x + 4)', '(x − 2)(x − 6)', '(x − 12)(x + 1)'], a:0, why:'Product 12 and sum −7: −3 and −4.'},
  {s:'rearr', q:'Make t the subject of v = u + at.', opts:['t = (v − u)/a', 't = v − u − a', 't = (v + u)/a', 't = a(v − u)'], a:0, why:'Subtract u, then divide by a.'},
  {s:'lin', q:'Solve 3(x − 2) = x + 8.', opts:['x = 7', 'x = 5', 'x = 3', 'x = 1'], a:0, why:'3x − 6 = x + 8 ⇒ 2x = 14 ⇒ x = 7.'},
  {s:'sim', q:'x + y = 10 and x − y = 4. Then (x, y) = ?', opts:['(7, 3)', '(3, 7)', '(6, 4)', '(8, 2)'], a:0, why:'Add: 2x = 14 ⇒ x = 7, then y = 3.'},
  {s:'quad', q:'The roots of x² − x − 6 = 0 are', opts:['3 and −2', '−3 and 2', '6 and −1', '1 and −6'], a:0, why:'(x − 3)(x + 2) = 0.'},
  {s:'quad', q:'x² + 2x + 5 = 0 has', opts:['two real roots', 'one repeated root', 'no real roots', 'roots 1 and 5'], a:2, why:'D = 4 − 20 = −16 < 0.'},
  {s:'csq', q:'x² + 6x + 2 = (x + 3)² + k. Then k = ?', opts:['−7', '11', '2', '−9'], a:0, why:'(x + 3)² = x² + 6x + 9, so k = 2 − 9 = −7.'}];

/* ==== F1 UPGRADE: worked-example dropdowns + commerce cards (2026-12-06) ====
   Every tool section gets (1) a dropdown of worked examples under its playground: core skills, commerce, exam style and
   endless new ones from the drill; picking one loads it into the playground and reveals the steps one at a time;
   (2) a "Commerce in action" panel. Each example carries `chk` = the problem written for Python/SymPy, so
   tests/verifyF01.py recomputes every answer independently: {n, v} number · {e, s} same expression (f: factored form)
   · {r, v} real roots · {sys, v} two equations ('none' / 'many') · {circ, v} centre and radius. */
XBTAG.Core = 'Core skills';
const XI = (t, tag, q, steps, chk, o = {}) => Object.assign({t, tag, q, steps, chk}, o);
const F1X = {};

F1X.idx = [
  XI('2³ × 2⁴', 'Core', 'Simplify 2³ × 2⁴ and find its value.', ['Same base (2), multiplying: <b>add</b> the indices.', '2³ × 2⁴ = 2³⁺⁴ = 2⁷.', '2⁷ = 128. Check: 8 × 16 = 128 ✓', 'Answer: <b>2⁷ = 128</b>'], {n:'2**3*2**4', v:128}, {set:{ixL:'prod', ixA:2, ixM:3, ixN:4}}),
  XI('3⁵ ÷ 3²', 'Core', 'Simplify 3⁵ ÷ 3² and find its value.', ['Same base, dividing: <b>subtract</b> the indices.', '3⁵ ÷ 3² = 3⁵⁻² = 3³.', '3³ = 27. Check: 243 ÷ 9 = 27 ✓', 'Answer: <b>3³ = 27</b>'], {n:'Rational(3**5, 3**2)', v:27}, {set:{ixL:'quot', ixA:3, ixM:5, ixN:2}}),
  XI('(5²)³', 'Core', 'Simplify (5²)³ and find its value.', ['A power of a power: <b>multiply</b> the indices.', '(5²)³ = 5²ˣ³ = 5⁶.', '5⁶ = 15,625. Check: 25³ = 15,625 ✓', 'Answer: <b>5⁶ = 15,625</b>'], {n:'(5**2)**3', v:15625}, {set:{ixL:'pow', ixA:5, ixM:2, ixN:3}}),
  XI('(2 × 3)⁴', 'Core', 'Write (2 × 3)⁴ as a product of powers and find its value.', ['A power of a product: each factor gets the power.', '(2 × 3)⁴ = 2⁴ × 3⁴ = 16 × 81.', '16 × 81 = 1,296. Check: 6⁴ = 1,296 ✓', 'Answer: <b>2⁴ × 3⁴ = 1,296</b>'], {n:'2**4*3**4', v:1296}, {set:{ixL:'pp', ixA:2, ixN:4}}),
  XI('2⁻³: a negative index', 'Core', 'Evaluate 2⁻³.', ['A negative index means "one over": 2⁻³ = 1/2³.', 'The tiles show why: 2¹ ÷ 2⁴ leaves three 2s on the <b>bottom</b>.', '2³ = 8.', 'Answer: <b>1/8</b>'], {n:'Rational(1, 2**3)', v:0.125}, {set:{ixL:'quot', ixA:2, ixM:1, ixN:4}}),
  XI('7⁰ + 3⁻²', 'Core', 'Evaluate 7⁰ + 3⁻².', ['7⁰ = 1 (any non-zero base to the power 0).', '3⁻² = 1/3² = 1/9.', '1 + 1/9 = 10/9.', 'Answer: <b>10/9</b>'], {n:'7**0 + Rational(1, 3**2)', v:10 / 9}),
  XI('(a³)⁴ ÷ a⁵ at a = 2', 'Core', 'Simplify (a³)⁴ ÷ a⁵, then find its value when a = 2.', ['(a³)⁴ = a¹² (multiply the indices).', 'a¹² ÷ a⁵ = a⁷ (subtract).', 'At a = 2: 2⁷ = 128.', 'Answer: <b>a⁷ = 128</b>'], {n:'Rational((2**3)**4, 2**5)', v:128}),
  XI('(−2)⁴ − 2⁴', 'Core', 'Evaluate (−2)⁴ − 2⁴.', ['(−2)⁴: an even power of a negative is positive: +16.', '2⁴ = 16.', '16 − 16 = 0. (Without brackets, −2⁴ would be −16.)', 'Answer: <b>0</b>'], {n:'(-2)**4 - 2**4', v:0}),
  XI('(2⁵ × 2⁻²) ÷ 2⁴', 'Exam', 'Simplify (2⁵ × 2⁻²) ÷ 2⁴. (1 mark)', ['Add for the product: 2⁵⁺⁽⁻²⁾ = 2³.', 'Subtract for the division: 2³⁻⁴ = 2⁻¹.', '2⁻¹ = 1/2.', 'Answer: <b>1/2</b>'], {n:'Rational(2**5 * 2**-2) / 2**4', v:0.5}),
  XI('Find x: 2ˣ × 2³ = 2¹⁰', 'Exam', 'If 2ˣ × 2³ = 2¹⁰, find x.', ['Left side: 2ˣ⁺³.', 'Same base, so the indices are equal: x + 3 = 10.', 'x = 7.', 'Answer: <b>x = 7</b>'], {n:'log(Rational(2**10, 2**3), 2)', v:7}),
  XI('6³ ÷ (2³ × 3²)', 'Exam', 'Simplify 6³ ÷ (2³ × 3²) without a calculator.', ['6³ = (2 × 3)³ = 2³ × 3³.', '(2³ × 3³) ÷ (2³ × 3²) = 2⁰ × 3¹.', '= 1 × 3 = 3.', 'Answer: <b>3</b>'], {n:'Rational(6**3, 2**3 * 3**2)', v:3}),
  XI('(x⁻²y³)² × x⁵y⁻⁴', 'Exam', 'Simplify (x⁻²y³)² × x⁵y⁻⁴, writing the answer with positive indices.', ['(x⁻²y³)² = x⁻⁴y⁶.', 'x⁻⁴ × x⁵ = x¹ and y⁶ × y⁻⁴ = y².', 'Each base is handled on its own.', 'Answer: <b>xy²</b>'], {e:'(x**-2*y**3)**2*x**5*y**-4', s:'xy²'}),
  XI('Money doubling every 6 years', 'Commerce', '₹5,000 is invested in a fund that doubles its value every 6 years. What is it worth after 18 years?', ['18 years = 18 ÷ 6 = 3 doublings.', 'Value = 5,000 × 2 × 2 × 2 = 5,000 × 2³.', '2³ = 8, so 5,000 × 8 = 40,000.', 'Answer: <b>₹40,000</b>'], {n:'5000*2**3', v:40000}, {biz:'Investment brochures quote "doubles in about 6 years". Each doubling multiplies by 2, so n doublings multiply by 2ⁿ: the index counts the doublings.'}),
  XI('Data: KB in 4 GB', 'Commerce', 'An online store\'s backup is 4 GB. With 1 GB = 2¹⁰ MB and 1 MB = 2¹⁰ KB, how many KB is that?', ['4 GB = 4 × 2¹⁰ MB = 4 × 2¹⁰ × 2¹⁰ KB.', '4 = 2², so this is 2² × 2¹⁰ × 2¹⁰ = 2²².', '2²² = 4,194,304.', 'Answer: <b>2²² = 4,194,304 KB</b>'], {n:'4*2**10*2**10', v:4194304}, {biz:'IT and cloud bills are priced per GB or TB. Converting units is an index law: multiply powers of 2 by adding the indices.'}),
  XI('Prices: 10% a year for 2 + 3 years', 'Commerce', 'A product costing ₹1,000 rises 10% a year for 2 years and then 10% a year for 3 more years. Find the final price.', ['Each year multiplies the price by 1.1.', '1.1² × 1.1³ = 1.1⁵ (add the indices).', '1.1⁵ = 1.61051, so 1,000 × 1.61051 = 1,610.51.', 'Answer: <b>₹1,610.51</b>'], {n:'1000*Rational(11,10)**5', v:1610.51}, {biz:'Inflation and price escalation clauses in contracts compound year after year. Two periods joined together = indices added.'}),
  XI('Depreciation: 20% a year for 3 years', 'Commerce', 'A delivery van bought for ₹50,000 loses 20% of its value each year (written-down value). What is it worth after 3 years?', ['Each year keeps 80%: multiply by 0.8.', 'Value = 50,000 × 0.8³.', '0.8³ = 0.512, and 50,000 × 0.512 = 25,600.', 'Answer: <b>₹25,600</b>'], {n:'50000*Rational(4,5)**3', v:25600}, {biz:'The written-down-value method of depreciation (Accountancy Ch 15) is a power: cost × (1 − rate)ⁿ.'}),
  XI('Referral scheme: round 5', 'Commerce', 'In a referral scheme every new customer brings 3 more in the next round. Starting from one customer, how many new customers join in round 5?', ['Round 1: 3, round 2: 3 × 3 = 3², round 3: 3³, …', 'Round 5: 3⁵.', '3⁵ = 243. (All five rounds together: 3 + 9 + 27 + 81 + 243 = 363.)', 'Answer: <b>3⁵ = 243</b>'], {n:'3**5', v:243}, {biz:'Viral growth is a power of the referral rate. It is why marketers watch that one number so closely.'})];

F1X.root = [
  XI('27^(2/3)', 'Core', 'Evaluate 27<sup>2/3</sup>.', ['Root first: ∛27 = 3, because 3³ = 27.', 'Then the power: 3² = 9.', 'Check the other route: 27² = 729 and ∛729 = 9 ✓', 'Answer: <b>9</b>'], {n:'27**Rational(2,3)', v:9}, {set:{rtN:3, rtR:3, rtM:2}}),
  XI('16^(3/4)', 'Core', 'Evaluate 16<sup>3/4</sup>.', ['Root first: ⁴√16 = 2.', 'Then the power: 2³ = 8.', 'Route 2 needs 16³ = 4,096 and ⁴√4096 = 8: much bigger numbers.', 'Answer: <b>8</b>'], {n:'16**Rational(3,4)', v:8}, {set:{rtN:4, rtR:2, rtM:3}}),
  XI('32^(−2/5)', 'Core', 'Evaluate 32<sup>−2/5</sup>.', ['⁵√32 = 2.', '2² = 4.', 'The minus sign means "one over": 1/4.', 'Answer: <b>1/4</b>'], {n:'32**Rational(-2,5)', v:0.25}, {set:{rtN:5, rtR:2, rtM:-2}}),
  XI('125^(−2/3)', 'Core', 'Evaluate 125<sup>−2/3</sup>.', ['∛125 = 5.', '5² = 25.', 'Negative index: 1/25.', 'Answer: <b>1/25</b>'], {n:'125**Rational(-2,3)', v:0.04}, {set:{rtN:3, rtR:5, rtM:-2}}),
  XI('Simplify √72', 'Core', 'Simplify √72.', ['Largest square factor of 72: 36 (72 = 36 × 2).', '√72 = √36 × √2.', '= 6√2. Check: 6 × 1.41421 = 8.485 and √72 = 8.485 ✓', 'Answer: <b>6√2</b>'], {e:'sqrt(72)', s:'6√2'}, {set:{sdN:72}}),
  XI('√50 + √18', 'Core', 'Simplify √50 + √18.', ['√50 = √(25 × 2) = 5√2.', '√18 = √(9 × 2) = 3√2.', 'Like surds add: 5√2 + 3√2 = 8√2. (Not √68!)', 'Answer: <b>8√2</b>'], {e:'sqrt(50)+sqrt(18)', s:'8√2'}, {set:{sdN:50}}),
  XI('6/(√5 − √3)', 'Core', 'Rationalise the denominator of 6/(√5 − √3).', ['Multiply the top and the bottom by the conjugate √5 + √3.', 'Bottom: (√5)² − (√3)² = 5 − 3 = 2.', 'Top: 6(√5 + √3). Divide by 2: 3(√5 + √3).', 'Answer: <b>3(√5 + √3)</b>'], {e:'6/(sqrt(5)-sqrt(3))', s:'3(√5 + √3)'}, {set:{raC0:6, raA:5, raB:3, raS:'-'}}),
  XI('1/(√3 + √2)', 'Core', 'Rationalise 1/(√3 + √2).', ['Multiply by (√3 − √2)/(√3 − √2).', 'Bottom: 3 − 2 = 1.', 'So the answer is just the conjugate.', 'Answer: <b>√3 − √2</b>'], {e:'1/(sqrt(3)+sqrt(2))', s:'√3 − √2'}, {set:{raC0:1, raA:3, raB:2, raS:'+'}}),
  XI('(√7 + √2)(√7 − √2)', 'Core', 'Evaluate (√7 + √2)(√7 − √2).', ['This is (a + b)(a − b) = a² − b².', '= (√7)² − (√2)² = 7 − 2.', 'The roots disappear: that is why conjugates rationalise.', 'Answer: <b>5</b>'], {n:'(sqrt(7)+sqrt(2))*(sqrt(7)-sqrt(2))', v:5}),
  XI('(8^(1/3) × 16^(1/4)) ÷ 4^(1/2)', 'Exam', 'Simplify (8<sup>1/3</sup> × 16<sup>1/4</sup>) ÷ 4<sup>1/2</sup>.', ['8<sup>1/3</sup> = ∛8 = 2.', '16<sup>1/4</sup> = 2 and 4<sup>1/2</sup> = 2.', '(2 × 2) ÷ 2 = 2.', 'Answer: <b>2</b>'], {n:'8**Rational(1,3)*16**Rational(1,4)/4**Rational(1,2)', v:2}),
  XI('x = 3 + 2√2: find x + 1/x', 'Exam', 'If x = 3 + 2√2, find x + 1/x. (2 marks)', ['1/x = 1/(3 + 2√2). Multiply by (3 − 2√2)/(3 − 2√2).', 'Bottom: 9 − (2√2)² = 9 − 8 = 1, so 1/x = 3 − 2√2.', 'x + 1/x = (3 + 2√2) + (3 − 2√2): the surds cancel.', 'Answer: <b>6</b>'], {n:'(3+2*sqrt(2)) + 1/(3+2*sqrt(2))', v:6}),
  XI('√3 × √12', 'Exam', 'Evaluate √3 × √12.', ['Roots split over products: √3 × √12 = √(3 × 12).', '= √36.', '= 6.', 'Answer: <b>6</b>'], {n:'sqrt(3)*sqrt(12)', v:6}),
  XI('CAGR: ₹10,000 → ₹14,641 in 4 years', 'Commerce', 'An investment grew from ₹10,000 to ₹14,641 in 4 years. Find the average yearly growth rate (CAGR).', ['Growth factor over 4 years: 14,641 ÷ 10,000 = 1.4641.', 'Yearly factor = (1.4641)<sup>1/4</sup> = ⁴√1.4641.', '1.1⁴ = 1.4641, so the fourth root is 1.1: growth 10% a year.', 'Answer: <b>10% a year</b>'], {n:'Rational(14641,10000)**Rational(1,4) - 1', v:0.1}, {biz:'Mutual-fund factsheets quote CAGR = (end ÷ start)<sup>1/n</sup> − 1. The fractional power turns total growth into a fair yearly rate.'}),
  XI('Inventory: EOQ = √(2DS/H)', 'Commerce', 'A shop sells D = 1,800 units a year. Each order costs S = ₹100 to place and holding one unit for a year costs H = ₹4. Find the economic order quantity EOQ = √(2DS/H).', ['2DS/H = 2 × 1,800 × 100 ÷ 4 = 90,000.', 'EOQ = √90,000.', '√90,000 = √(9 × 10,000) = 3 × 100 = 300.', 'Answer: <b>300 units per order</b>'], {n:'sqrt(Rational(2*1800*100, 4))', v:300}, {set:{sdN:90000}, biz:'Ordering too often wastes order costs; ordering too much wastes storage. The square-root formula balances the two, and retailers use it to set order sizes.'}),
  XI('Average growth of 20% and 35%', 'Commerce', 'Sales grew 20% in year 1 and 35% in year 2. What single yearly rate gives the same total growth?', ['Total factor: 1.2 × 1.35 = 1.62.', 'Same factor each year: r = √1.62 − 1.', '√1.62 ≈ 1.2728, so about 27.28% a year (not the simple average 27.5%).', 'Answer: <b>about 27.28% a year</b>'], {n:'sqrt(Rational(162,100)) - 1', v:0.27279}, {biz:'Growth rates multiply, so their fair average is a root (the geometric mean). Using the ordinary average overstates growth.'}),
  XI('Warehouse plot of 2,025 m²', 'Commerce', 'A square warehouse plot has an area of 2,025 m². Fencing costs ₹250 per metre. Find the cost of fencing it.', ['Side = √2,025 = 45 m (45² = 2,025).', 'Perimeter = 4 × 45 = 180 m.', 'Cost = 180 × 250 = 45,000.', 'Answer: <b>₹45,000</b>'], {n:'4*sqrt(2025)*250', v:45000}, {set:{sdN:2025}, biz:'Land is sold by area but fenced by length. A square root converts one into the other.'})];

F1X.expeq = [
  XI('2ˣ = 32', 'Core', 'Solve 2ˣ = 32.', ['Write 32 as a power of 2: 32 = 2⁵.', '2ˣ = 2⁵, same base.', 'So the indices are equal: x = 5.', 'Answer: <b>x = 5</b>'], {n:'log(32, 2)', v:5}),
  XI('3ˣ⁺¹ = 81', 'Core', 'Solve 3ˣ⁺¹ = 81.', ['81 = 3⁴.', '3ˣ⁺¹ = 3⁴ ⇒ x + 1 = 4.', 'x = 3. Check: 3⁴ = 81 ✓', 'Answer: <b>x = 3</b>'], {n:'log(81, 3) - 1', v:3}),
  XI('4ˣ = 8', 'Core', 'Solve 4ˣ = 8.', ['No common base yet: write both as powers of 2.', '4ˣ = (2²)ˣ = 2²ˣ and 8 = 2³.', '2x = 3 ⇒ x = 3/2.', 'Answer: <b>x = 3/2</b>'], {n:'log(8, 4)', v:1.5}),
  XI('4ˣ⁺¹ = 8ˣ⁻¹', 'Core', 'Solve 4ˣ⁺¹ = 8ˣ⁻¹.', ['Base 2: 2²⁽ˣ⁺¹⁾ = 2³⁽ˣ⁻¹⁾.', '2(x + 1) = 3(x − 1) ⇒ 2x + 2 = 3x − 3.', 'x = 5. Check: 4⁶ = 4,096 and 8⁴ = 4,096 ✓', 'Answer: <b>x = 5</b>'], {n:'solve(Eq(4**(x+1), 8**(x-1)), x)[0]', v:5}),
  XI('9ˣ = 1/27', 'Core', 'Solve 9ˣ = 1/27.', ['Base 3: 9ˣ = 3²ˣ and 1/27 = 3⁻³.', '2x = −3.', 'x = −3/2.', 'Answer: <b>x = −3/2</b>'], {n:'log(Rational(1,27), 9)', v:-1.5}),
  XI('5²ˣ⁻¹ = 125', 'Core', 'Solve 5²ˣ⁻¹ = 125.', ['125 = 5³.', '2x − 1 = 3.', '2x = 4 ⇒ x = 2.', 'Answer: <b>x = 2</b>'], {n:'(log(125, 5) + 1)/2', v:2}),
  XI('log₂ 32', 'Core', 'Find log₂ 32.', ['Ask: "2 to what power gives 32?"', '2⁵ = 32.', 'So log₂ 32 = 5.', 'Answer: <b>5</b>'], {n:'log(32, 2)', v:5}, {set:{lgB:2, lgX:32}}),
  XI('log₁₀ 0.001', 'Core', 'Find log₁₀ 0.001.', ['0.001 = 1/1000 = 10⁻³.', '"10 to what power gives 0.001?" −3.', 'Logs of numbers below 1 are negative.', 'Answer: <b>−3</b>'], {n:'log(Rational(1,1000), 10)', v:-3}, {set:{lgB:10, lgX:0.001}}),
  XI('2ˣ = 10 (take logs)', 'Core', 'Solve 2ˣ = 10.', ['10 is not a power of 2: take logs.', 'x log 2 = log 10 ⇒ x = log 10 ÷ log 2.', '= 1 ÷ 0.30103 ≈ 3.3219. Check: 2³·³²¹⁹ ≈ 10 ✓', 'Answer: <b>x ≈ 3.3219</b>'], {n:'log(10)/log(2)', v:3.321928}, {set:{lgB:2, lgX:10}}),
  XI('Which term of 3, 6, 12, … is 768?', 'Exam', 'Which term of the G.P. 3, 6, 12, … is 768? (Class 11 Ch 6)', ['aₙ = arⁿ⁻¹ with a = 3, r = 2: 3 × 2ⁿ⁻¹ = 768.', '2ⁿ⁻¹ = 256 = 2⁸.', 'n − 1 = 8 ⇒ n = 9.', 'Answer: <b>the 9th term</b>'], {n:'log(Rational(768,3), 2) + 1', v:9}),
  XI('2ˣ⁺² − 2ˣ = 24', 'Exam', 'Solve 2ˣ⁺² − 2ˣ = 24.', ['2ˣ⁺² = 4 × 2ˣ. Take 2ˣ out: 2ˣ(4 − 1) = 24.', '3 × 2ˣ = 24 ⇒ 2ˣ = 8 = 2³.', 'x = 3. Check: 32 − 8 = 24 ✓', 'Answer: <b>x = 3</b>'], {n:'solve(2**(x+2) - 2**x - 24, x)[0]', v:3}),
  XI('3ˣ = 81, so 3ˣ⁻² = ?', 'Exam', 'If 3ˣ = 81, find 3ˣ⁻².', ['3ˣ⁻² = 3ˣ ÷ 3².', '= 81 ÷ 9.', '= 9 (you never needed x itself).', 'Answer: <b>9</b>'], {n:'3**(log(81, 3) - 2)', v:9}),
  XI('₹10,000 doubling at 8%', 'Commerce', '₹10,000 is invested at 8% p.a. compound interest. After how many years does it first double?', ['10,000 × 1.08ⁿ = 20,000 ⇒ 1.08ⁿ = 2 (divide by P first).', 'Take logs: n = log 2 ÷ log 1.08 = 0.30103 ÷ 0.03342.', 'n ≈ 9.006 years. With interest added yearly it doubles after 10 complete years.', 'Answer: <b>n ≈ 9.006 years (10 complete years)</b>'], {n:'log(2)/log(Rational(108,100))', v:9.006468}, {set:{grP:10000, grR:8, grK:2}, biz:'Banks and planners use "how many years to reach a goal" every day. The unknown is in the power, so logs are the only way to get it.'}),
  XI('₹50,000 tripling at 12%', 'Commerce', 'How long does ₹50,000 take to become ₹1,50,000 at 12% p.a. compound?', ['1.12ⁿ = 150,000 ÷ 50,000 = 3.', 'n = log 3 ÷ log 1.12 = 0.47712 ÷ 0.04922.', 'n ≈ 9.694, so 10 complete years.', 'Answer: <b>n ≈ 9.694 years (10 complete years)</b>'], {n:'log(3)/log(Rational(112,100))', v:9.69405}, {set:{grP:50000, grR:12, grK:3}, biz:'Goal planning: a child\'s education fund or a business expansion reserve is planned backwards from the target amount.'}),
  XI('Machine value below ₹50,000', 'Commerce', 'A machine bought for ₹2,00,000 loses 20% of its value every year. After how many years is it worth less than ₹50,000?', ['2,00,000 × 0.8ⁿ < 50,000 ⇒ 0.8ⁿ < 0.25.', 'Logs: n > log 0.25 ÷ log 0.8 (both logs are negative, so the sign flips).', 'log 0.25 ÷ log 0.8 ≈ 6.2126, so after 7 years.', 'Answer: <b>after 7 years</b>'], {n:'ceiling(log(Rational(1,4))/log(Rational(4,5)))', v:7}, {biz:'Companies plan when to replace equipment by asking when its written-down value falls below a set level.'}),
  XI('Customers up 5% a month: 1.5 times', 'Commerce', 'An app\'s customer base grows 5% a month. How many months until it is 1.5 times its present size?', ['1.05ⁿ = 1.5.', 'n = log 1.5 ÷ log 1.05 = 0.17609 ÷ 0.02119.', 'n ≈ 8.31, so in the 9th month.', 'Answer: <b>n ≈ 8.31 months (9 months)</b>'], {n:'log(Rational(3,2))/log(Rational(105,100))', v:8.31039}, {set:{grP:10000, grR:5, grK:1.5}, biz:'Start-ups set growth targets this way: a target multiple and a monthly growth rate give the time needed.'}),
  XI('Rule of 72 at 6%', 'Commerce', 'Money grows at 6% p.a. compound. Compare the exact doubling time with the Rule of 72.', ['Exact: n = log 2 ÷ log 1.06 ≈ 11.896 years.', 'Rule of 72: 72 ÷ 6 = 12 years.', 'The shortcut is within about 0.1 year.', 'Answer: <b>exact ≈ 11.896 years; Rule of 72 gives 12</b>'], {n:'log(2)/log(Rational(106,100))', v:11.8957}, {set:{grP:10000, grR:6, grK:2}, biz:'Bankers quote the Rule of 72 in conversation; the log calculation is what the shortcut approximates.'})];

F1X.expand = [
  XI('(x + 3)²', 'Core', 'Expand (x + 3)².', ['(x + 3)(x + 3): four pieces x², 3x, 3x and 9.', 'The two 3x pieces add to 6x (that is the "2ab").', 'Check with x = 1: 4² = 16 and 1 + 6 + 9 = 16 ✓ (the picture uses x = 5).', 'Answer: <b>x² + 6x + 9</b>'], {e:'(x+3)**2', s:'x² + 6x + 9'}, {set:{arSq:true, arA:5, arB:3}}),
  XI('(2x − 5)²', 'Core', 'Expand (2x − 5)².', ['(a − b)² = a² − 2ab + b² with a = 2x, b = 5.', 'a² = 4x², 2ab = 2 × 2x × 5 = 20x, b² = 25.', '(−5)² is +25.', 'Answer: <b>4x² − 20x + 25</b>'], {e:'(2*x-5)**2', s:'4x² − 20x + 25'}),
  XI('(x + 4)(x − 4)', 'Core', 'Expand (x + 4)(x − 4).', ['(a + b)(a − b) = a² − b².', 'The middle pieces +4x and −4x cancel.', '= x² − 16.', 'Answer: <b>x² − 16</b>'], {e:'(x+4)*(x-4)', s:'x² − 16'}),
  XI('(2x + 3)(x + 5)', 'Core', 'Expand (2x + 3)(x + 5).', ['Every term meets every term: 2x × x, 2x × 5, 3 × x, 3 × 5.', '= 2x² + 10x + 3x + 15.', '= 2x² + 13x + 15. (The picture uses x = 3: 9 × 8 = 72 and 18 + 39 + 15 = 72 ✓)', 'Answer: <b>2x² + 13x + 15</b>'], {e:'(2*x+3)*(x+5)', s:'2x² + 13x + 15'}, {set:{arSq:false, arA:6, arB:3, arCc:3, arD:5}}),
  XI('(x + 2)³', 'Core', 'Expand (x + 2)³.', ['(a + b)³ = a³ + 3a²b + 3ab² + b³.', '= x³ + 3(x²)(2) + 3(x)(4) + 8.', '= x³ + 6x² + 12x + 8.', 'Answer: <b>x³ + 6x² + 12x + 8</b>'], {e:'(x+2)**3', s:'x³ + 6x² + 12x + 8'}),
  XI('(x − 1)(x² + x + 1)', 'Core', 'Expand (x − 1)(x² + x + 1).', ['x(x² + x + 1) = x³ + x² + x.', '−1(x² + x + 1) = −x² − x − 1.', 'Add: everything cancels except x³ − 1 (the identity a³ − b³).', 'Answer: <b>x³ − 1</b>'], {e:'(x-1)*(x**2+x+1)', s:'x³ − 1'}),
  XI('103 × 97 in your head', 'Core', 'Find 103 × 97 without a calculator.', ['103 × 97 = (100 + 3)(100 − 3).', '= 100² − 3² = 10,000 − 9.', '= 9,991.', 'Answer: <b>9,991</b>'], {n:'103*97', v:9991}),
  XI('99²', 'Core', 'Find 99² using an identity.', ['99 = 100 − 1.', '(100 − 1)² = 10,000 − 200 + 1.', '= 9,801.', 'Answer: <b>9,801</b>'], {n:'99**2', v:9801}),
  XI('105²', 'Core', 'Find 105² using an identity.', ['(100 + 5)² = 100² + 2 × 100 × 5 + 5².', '= 10,000 + 1,000 + 25.', '= 11,025.', 'Answer: <b>11,025</b>'], {n:'105**2', v:11025}, {set:{arSq:true, arA:9, arB:5}}),
  XI('x + 1/x = 5 ⇒ x² + 1/x² = ?', 'Exam', 'If x + 1/x = 5, find x² + 1/x².', ['Square both sides: (x + 1/x)² = x² + 2 + 1/x².', '25 = x² + 2 + 1/x².', 'x² + 1/x² = 23.', 'Answer: <b>23</b>'], {n:'((5+sqrt(21))/2)**2 + ((5+sqrt(21))/2)**-2', v:23}),
  XI('a + b = 7, ab = 10 ⇒ a² + b²', 'Exam', 'If a + b = 7 and ab = 10, find a² + b².', ['(a + b)² = a² + 2ab + b².', '49 = a² + b² + 20.', 'a² + b² = 29. (Check: a = 5, b = 2 gives 25 + 4 = 29 ✓)', 'Answer: <b>29</b>'], {n:'5**2 + 2**2', v:29}),
  XI('a − b = 3, ab = 10 ⇒ a³ − b³', 'Exam', 'If a − b = 3 and ab = 10, find a³ − b³.', ['(a − b)³ = a³ − b³ − 3ab(a − b).', 'So a³ − b³ = (a − b)³ + 3ab(a − b) = 27 + 3 × 10 × 3.', '= 27 + 90 = 117. (Check: a = 5, b = 2: 125 − 8 = 117 ✓)', 'Answer: <b>117</b>'], {n:'5**3 - 2**3', v:117}),
  XI('Revenue (50 + x)(200 − 2x)', 'Commerce', 'A café sells 200 cups a day at ₹50. Each ₹1 rise in price loses 2 cups. Write the revenue R = (50 + x)(200 − 2x) as a polynomial in x.', ['50 × 200 = 10,000; 50 × (−2x) = −100x.', 'x × 200 = 200x; x × (−2x) = −2x².', 'Collect: 10,000 + 100x − 2x².', 'Answer: <b>10000 + 100x − 2x²</b>'], {e:'(50+x)*(200-2*x)', s:'10000 + 100x − 2x²'}, {biz:'Revenue = price × quantity. When both change with x, expanding gives a quadratic, and its peak (Section 10) is the best price.'}),
  XI('Shop floor extended by x', 'Commerce', 'A 20 m by 15 m shop is extended by x m on both sides. Write the new floor area.', ['Area = (20 + x)(15 + x).', '= 300 + 20x + 15x + x².', '= x² + 35x + 300.', 'Answer: <b>x² + 35x + 300</b>'], {e:'(20+x)*(15+x)', s:'x² + 35x + 300'}, {biz:'Rent, flooring and air-conditioning are all priced per square metre. The 35x is the extra area from the two strips, and x² is the corner.'}),
  XI('Cashier: 48 × 52', 'Commerce', 'A cashier needs 48 boxes at ₹52 each. Find the bill mentally.', ['48 × 52 = (50 − 2)(50 + 2).', '= 50² − 2² = 2,500 − 4.', '= 2,496.', 'Answer: <b>₹2,496</b>'], {n:'48*52', v:2496}, {biz:'(a − b)(a + b) = a² − b² turns many counter calculations into one easy square.'}),
  XI('Profit (p − 30)(200 − p)', 'Commerce', 'Each item costs ₹30 to make and 200 − p items sell at price p. Expand the profit P = (p − 30)(200 − p).', ['p × 200 = 200p; p × (−p) = −p².', '−30 × 200 = −6,000; −30 × (−p) = +30p.', 'Collect: −p² + 230p − 6,000.', 'Answer: <b>−p² + 230p − 6000</b>'], {e:'(p-30)*(200-p)', s:'−p² + 230p − 6000'}, {biz:'Profit per item × number sold. The expanded form is ready for completing the square or for Class 12 calculus.'})];

F1X.factor = [
  XI('6x² + 7x − 3', 'Core', 'Factorise 6x² + 7x − 3.', ['No common factor. Product ac = 6 × (−3) = −18, sum b = 7.', '9 and −2 work: 9 × (−2) = −18, 9 + (−2) = 7.', 'Split: 6x² + 9x − 2x − 3 = 3x(2x + 3) − 1(2x + 3).', 'Answer: <b>(2x + 3)(3x − 1)</b>'], {e:'6*x**2+7*x-3', s:'(2x + 3)(3x − 1)', f:1}, {set:{fcA:6, fcB:7, fcCc:-3}}),
  XI('x² − 5x + 6', 'Core', 'Factorise x² − 5x + 6.', ['Two numbers with product 6 and sum −5.', '−2 and −3.', 'Check: (x − 2)(x − 3) = x² − 5x + 6 ✓', 'Answer: <b>(x − 2)(x − 3)</b>'], {e:'x**2-5*x+6', s:'(x − 2)(x − 3)', f:1}, {set:{fcA:1, fcB:-5, fcCc:6}}),
  XI('2x² − 8', 'Core', 'Factorise 2x² − 8 completely.', ['Common factor first: 2(x² − 4).', 'x² − 4 = x² − 2² is a difference of squares.', '= 2(x − 2)(x + 2).', 'Answer: <b>2(x − 2)(x + 2)</b>'], {e:'2*x**2-8', s:'2(x − 2)(x + 2)', f:1}, {set:{fcA:2, fcB:0, fcCc:-8}}),
  XI('3x² + 12x + 12', 'Core', 'Factorise 3x² + 12x + 12.', ['Common factor 3: 3(x² + 4x + 4).', 'x² + 4x + 4 = (x + 2)², a perfect square.', '= 3(x + 2)².', 'Answer: <b>3(x + 2)²</b>'], {e:'3*x**2+12*x+12', s:'3(x + 2)²', f:1}, {set:{fcA:3, fcB:12, fcCc:12}}),
  XI('4x² − 9', 'Core', 'Factorise 4x² − 9.', ['4x² = (2x)² and 9 = 3².', 'a² − b² = (a − b)(a + b).', '= (2x − 3)(2x + 3).', 'Answer: <b>(2x − 3)(2x + 3)</b>'], {e:'4*x**2-9', s:'(2x − 3)(2x + 3)', f:1}, {set:{fcA:4, fcB:0, fcCc:-9}}),
  XI('2x² − 7x', 'Core', 'Factorise 2x² − 7x.', ['No constant term, so x is a common factor.', '2x² − 7x = x(2x − 7).', 'Setting it to 0 gives x = 0 or x = 7/2.', 'Answer: <b>x(2x − 7)</b>'], {e:'2*x**2-7*x', s:'x(2x − 7)', f:1}, {set:{fcA:2, fcB:-7, fcCc:0}}),
  XI('x² + x − 12', 'Core', 'Factorise x² + x − 12.', ['Product −12, sum +1.', '4 and −3.', '(x + 4)(x − 3). Check: x² − 3x + 4x − 12 ✓', 'Answer: <b>(x + 4)(x − 3)</b>'], {e:'x**2+x-12', s:'(x + 4)(x − 3)', f:1}, {set:{fcA:1, fcB:1, fcCc:-12}}),
  XI('x³ − 8', 'Core', 'Factorise x³ − 8.', ['x³ − 8 = x³ − 2³, a difference of cubes.', 'a³ − b³ = (a − b)(a² + ab + b²).', '= (x − 2)(x² + 2x + 4).', 'Answer: <b>(x − 2)(x² + 2x + 4)</b>'], {e:'x**3-8', s:'(x − 2)(x² + 2x + 4)', f:1}),
  XI('x² + 9: does it factorise?', 'Core', 'Does x² + 9 factorise over the integers?', ['It is a <b>sum</b> of squares: there is no a² + b² identity.', 'Product 9, sum 0: no pair of integers works.', 'D = 0 − 36 < 0: it has no real roots at all.', 'Answer: <b>no, x² + 9 does not factorise</b>'], {nf:'x**2+9'}, {set:{fcA:1, fcB:0, fcCc:9}}),
  XI('lim (x² − 9)/(x − 3) as x → 3', 'Exam', 'Find lim<sub>x→3</sub> (x² − 9)/(x − 3). (Class 11 Ch 7)', ['Putting x = 3 gives 0/0: factorise first.', '(x² − 9)/(x − 3) = (x − 3)(x + 3)/(x − 3) = x + 3 (x ≠ 3).', 'Now put x = 3: 3 + 3 = 6.', 'Answer: <b>6</b>'], {n:'limit((x**2-9)/(x-3), x, 3)', v:6}),
  XI('Simplify (x² − 4)/(x² + x − 6)', 'Exam', 'Simplify (x² − 4)/(x² + x − 6).', ['Top: (x − 2)(x + 2).', 'Bottom: (x + 3)(x − 2).', 'Cancel (x − 2), for x ≠ 2.', 'Answer: <b>(x + 2)/(x + 3)</b>'], {e:'(x**2-4)/(x**2+x-6)', s:'(x + 2)/(x + 3)'}),
  XI('−x² + 2x + 15', 'Exam', 'Factorise −x² + 2x + 15.', ['Take out −1 so the x² term is positive: −(x² − 2x − 15).', 'Product −15, sum −2: −5 and 3.', '= −(x − 5)(x + 3).', 'Answer: <b>−(x − 5)(x + 3)</b>'], {e:'-x**2+2*x+15', s:'−(x − 5)(x + 3)', f:1}, {set:{fcA:-1, fcB:2, fcCc:15}}),
  XI('Break-even from profit −q² + 40q − 300', 'Commerce', 'Monthly profit (₹ thousand) is P = −q² + 40q − 300, where q is output in hundreds. Factorise P and find the break-even outputs.', ['Take out −1: −(q² − 40q + 300).', 'Product 300, sum −40: −10 and −30. So P = −(q − 10)(q − 30).', 'P = 0 when q = 10 or q = 30: 1,000 and 3,000 units.', 'Answer: <b>−(q − 10)(q − 30); break-even at 1,000 and 3,000 units</b>'], {e:'-q**2+40*q-300', s:'−(q − 10)(q − 30)', f:1}, {biz:'Break-even points are the roots of the profit function. Factorising finds them exactly; between them the firm makes a profit.'}),
  XI('Average cost from C = 2q² + 10q', 'Commerce', 'Total cost is C = 2q² + 10q. Factorise C and write the average cost C/q.', ['Common factor 2q: C = 2q(q + 5).', 'Average cost = C ÷ q = 2(q + 5).', '= 2q + 10.', 'Answer: <b>2q(q + 5); average cost 2q + 10</b>'], {e:'2*q**2+10*q', s:'2q(q + 5)', f:1}, {biz:'Average cost per unit = total cost ÷ units. With q factored out the division is immediate.'}),
  XI('Revenue 120p − 2p²', 'Commerce', 'Revenue at price p is R = 120p − 2p². Factorise R and find the prices that give zero revenue.', ['Common factor 2p: R = 2p(60 − p).', 'R = 0 when p = 0 (free) or p = 60 (nobody buys).', 'The best price lies halfway, at p = 30.', 'Answer: <b>2p(60 − p); zero at p = 0 and p = 60</b>'], {e:'120*p-2*p**2', s:'2p(60 − p)', f:1}, {biz:'Knowing where revenue falls to zero brackets the sensible price range. The peak is in the middle (Section 10).'}),
  XI('5x² − 20x + 15', 'Core', 'Factorise 5x² − 20x + 15.', ['Common factor 5: 5(x² − 4x + 3).', 'Product 3, sum −4: −1 and −3.', '= 5(x − 1)(x − 3).', 'Answer: <b>5(x − 1)(x − 3)</b>'], {e:'5*x**2-20*x+15', s:'5(x − 1)(x − 3)', f:1}, {set:{fcA:5, fcB:-20, fcCc:15}})];

F1X.rearr = [
  XI('F = 9C/5 + 32: C when F = 95', 'Core', 'Make C the subject of F = 9C/5 + 32, then find C when F = 95.', ['Built: C → × 9 → ÷ 5 → + 32 → F.', 'Undo in reverse: − 32, × 5, ÷ 9. So C = 5(F − 32)/9.', 'C = 5(95 − 32)/9 = 5 × 63 ÷ 9 = 35.', 'Answer: <b>C = 5(F − 32)/9 = 35</b>'], {n:'Rational(5*(95-32), 9)', v:35}, {set:{fmS:0, fmV:35}}),
  XI('Profit %: SP = 800(1 + p/100) = 920', 'Core', 'SP = CP(1 + p/100) with CP = ₹800. Find p when SP = ₹920.', ['Undo × 800: SP/800 = 1 + p/100.', 'Undo + 1, then × 100: p = 100(SP/CP − 1).', 'p = 100(920/800 − 1) = 100 × 0.15 = 15.', 'Answer: <b>p = 15%</b>'], {n:'100*(Rational(920,800) - 1)', v:15}, {set:{fmS:1, fmV:15}}),
  XI('A.P.: which term is 83?', 'Core', 'aₙ = a + (n − 1)d with a = 7, d = 4. Which term equals 83?', ['n = (aₙ − a)/d + 1.', '(83 − 7)/4 = 76/4 = 19.', 'n = 19 + 1 = 20.', 'Answer: <b>n = 20</b>'], {n:'Rational(83-7, 4) + 1', v:20}, {set:{fmS:2, fmV:20}}),
  XI('SI: find R', 'Core', 'I = PRT/100 with P = ₹5,000 and T = 3 years. Find R when I = ₹1,200.', ['R = 100I/(PT).', '= 100 × 1,200 ÷ (5,000 × 3).', '= 1,20,000 ÷ 15,000 = 8.', 'Answer: <b>R = 8% p.a.</b>'], {n:'Rational(100*1200, 5000*3)', v:8}, {set:{fmS:3, fmV:8}}),
  XI('CI: find r', 'Core', 'A = P(1 + r)ⁿ with P = ₹10,000 and n = 3. Find r when A = ₹12,597.12.', ['Divide by P: (1 + r)³ = 1.259712.', 'Cube root: 1 + r = 1.08.', 'r = 0.08 = 8%.', 'Answer: <b>r = 0.08 (8% p.a.)</b>'], {n:'(Rational(1259712, 1000000))**Rational(1,3) - 1', v:0.08}, {set:{fmS:4, fmV:0.08}}),
  XI('CI: find n', 'Core', 'A = P(1 + r)ⁿ with P = ₹10,000 and r = 0.08. Find n when A = ₹20,000.', ['Divide by P: 1.08ⁿ = 2.', 'Take logs: n = log 2 ÷ log 1.08.', 'n ≈ 9.006.', 'Answer: <b>n ≈ 9.006 years</b>'], {n:'log(2)/log(Rational(108,100))', v:9.006468}, {set:{fmS:5, fmV:9.006}}),
  XI('y = 2x + 5: x when y = 11', 'Core', 'Make x the subject of y = 2x + 5 and find x when y = 11.', ['Built: x → × 2 → + 5 → y.', 'Undo: − 5 first, then ÷ 2: x = (y − 5)/2.', 'x = (11 − 5)/2 = 3.', 'Answer: <b>x = (y − 5)/2 = 3</b>'], {n:'Rational(11-5, 2)', v:3}, {set:{fmS:6, fmV:3}}),
  XI('A.P. sum: find the last term', 'Core', 'S = n(a + l)/2 with n = 10 and a = 3. Find l when S = 120.', ['Undo ÷ 2: 2S = n(a + l). Undo × n: 2S/n = a + l.', 'l = 2S/n − a.', 'l = 240/10 − 3 = 21.', 'Answer: <b>l = 21</b>'], {n:'Rational(2*120, 10) - 3', v:21}, {set:{fmS:7, fmV:21}}),
  XI('Units for a target profit', 'Commerce', 'Profit P = (p − v)q − F. Make q the subject and find the units needed for a profit of ₹20,000 when F = ₹60,000, p = ₹50 and v = ₹30.', ['Undo − F: P + F = (p − v)q.', 'Undo × (p − v): q = (P + F)/(p − v).', 'q = (20,000 + 60,000) ÷ (50 − 30) = 80,000 ÷ 20 = 4,000.', 'Answer: <b>q = (P + F)/(p − v) = 4,000 units</b>'], {n:'Rational(20000+60000, 50-30)', v:4000}, {biz:'Managers set a profit target and ask how much they must sell. Rearranging the profit formula answers it directly.'}),
  XI('Remove 18% GST from a bill', 'Commerce', 'A bill of ₹2,360 includes 18% GST. Find the price before GST.', ['Bill = 1.18 × price.', 'Undo × 1.18: price = bill ÷ 1.18.', '2,360 ÷ 1.18 = 2,000. (Subtracting 18% of 2,360 would wrongly give ₹1,935.20.)', 'Answer: <b>₹2,000</b>'], {n:'Rational(2360*100, 118)', v:2000}, {biz:'Accountants split every GST-inclusive bill into price and tax. Dividing by 1.18 is the correct undo; subtracting 18% is not.'}),
  XI('Markup from CP and SP', 'Commerce', 'SP = CP(1 + m). Make m the subject and find the markup when CP = ₹400 and SP = ₹500.', ['Undo × CP: SP/CP = 1 + m.', 'm = SP/CP − 1.', 'm = 500/400 − 1 = 0.25 = 25%.', 'Answer: <b>m = SP/CP − 1 = 25%</b>'], {n:'Rational(500,400) - 1', v:0.25}, {biz:'Retailers price by markup on cost. The rearranged formula tells them the markup any shelf price implies.'}),
  XI('SI: find the time', 'Commerce', 'A loan of ₹6,000 at 10% p.a. simple interest costs ₹1,800 in interest. For how long was it taken?', ['I = PRT/100 ⇒ T = 100I/(PR).', 'T = 100 × 1,800 ÷ (6,000 × 10).', '= 1,80,000 ÷ 60,000 = 3.', 'Answer: <b>3 years</b>'], {n:'Rational(100*1800, 6000*10)', v:3}, {biz:'One formula answers four questions (I, P, R or T) once you can make any letter the subject.'}),
  XI('Discount % from MP and SP', 'Commerce', 'SP = MP(1 − d/100). Find d when MP = ₹1,250 and SP = ₹1,000.', ['SP/MP = 1 − d/100.', 'd = 100(1 − SP/MP).', 'd = 100(1 − 1,000/1,250) = 100 × 0.2 = 20.', 'Answer: <b>20% discount</b>'], {n:'100*(1 - Rational(1000,1250))', v:20}, {biz:'Sale tags show only the old and new price. The discount rate the shop is really giving comes from rearranging.'}),
  XI('V = πr²h: find r', 'Exam', 'Make r the subject of V = πr²h and find r when V = 1,540 cm³, h = 10 cm (π = 22/7).', ['Undo × πh: r² = V/(πh).', 'Undo the square: r = √(V/(πh)).', 'V/(πh) = 1,540 ÷ (22/7 × 10) = 1,540 × 7 ÷ 220 = 49, so r = 7.', 'Answer: <b>r = √(V/(πh)) = 7 cm</b>'], {n:'sqrt(1540/(Rational(22,7)*10))', v:7}),
  XI('y = (x − 4)/3: make x the subject', 'Exam', 'Make x the subject of y = (x − 4)/3.', ['Built: x → − 4 → ÷ 3 → y.', 'Undo in reverse: × 3, then + 4.', 'x = 3y + 4. Check: y = 2 gives x = 10, and (10 − 4)/3 = 2 ✓', 'Answer: <b>x = 3y + 4</b>'], {e:'solve(Eq(y, (x-4)/3), x)[0]', s:'3y + 4'})];

const BLQ = (A, B, C, D, x0) => ({bl:[A, B, C, D, x0]});
F1X.lin = [
  XI('2x + 5 = 11', 'Core', 'Solve 2x + 5 = 11.', ['Subtract 5 from both sides: 2x = 6.', 'Divide both sides by 2: x = 3.', 'Check: 2(3) + 5 = 11 ✓', 'Answer: <b>x = 3</b>'], {n:'solve(2*x+5-11, x)[0]', v:3}, BLQ(2, 5, 0, 11, 3)),
  XI('5x − 7 = 2x + 8', 'Core', 'Solve 5x − 7 = 2x + 8.', ['Subtract 2x: 3x − 7 = 8.', 'Add 7: 3x = 15.', 'Divide by 3: x = 5. Check: 18 = 18 ✓', 'Answer: <b>x = 5</b>'], {n:'solve(5*x-7-(2*x+8), x)[0]', v:5}, BLQ(5, -7, 2, 8, 5)),
  XI('3(x − 2) = 2x + 1', 'Core', 'Solve 3(x − 2) = 2x + 1.', ['Expand: 3x − 6 = 2x + 1 (the 3 multiplies both terms).', 'Subtract 2x: x − 6 = 1.', 'Add 6: x = 7. Check: 3(5) = 15 and 14 + 1 = 15 ✓', 'Answer: <b>x = 7</b>'], {n:'solve(3*(x-2)-(2*x+1), x)[0]', v:7}, BLQ(3, -6, 2, 1, 7)),
  XI('x/2 + (x − 1)/3 = 3', 'Core', 'Solve x/2 + (x − 1)/3 = 3.', ['Multiply every term by 6: 3x + 2(x − 1) = 18.', '3x + 2x − 2 = 18 ⇒ 5x − 2 = 18.', '5x = 20 ⇒ x = 4. Check: 2 + 1 = 3 ✓', 'Answer: <b>x = 4</b>'], {n:'solve(x/2+(x-1)/3-3, x)[0]', v:4}, BLQ(5, -2, 0, 18, 4)),
  XI('x/2 + x/3 = 10', 'Core', 'Solve x/2 + x/3 = 10.', ['Multiply every term by 6: 3x + 2x = 60.', '5x = 60.', 'x = 12. Check: 6 + 4 = 10 ✓', 'Answer: <b>x = 12</b>'], {n:'solve(x/2+x/3-10, x)[0]', v:12}, BLQ(5, 0, 0, 60, 12)),
  XI('4x + 9 = x − 3', 'Core', 'Solve 4x + 9 = x − 3.', ['Subtract x: 3x + 9 = −3.', 'Subtract 9: 3x = −12.', 'x = −4. Check: −16 + 9 = −7 and −4 − 3 = −7 ✓', 'Answer: <b>x = −4</b>'], {n:'solve(4*x+9-(x-3), x)[0]', v:-4}, BLQ(4, 9, 1, -3, -4)),
  XI('(2x + 1)/3 = (x + 4)/2', 'Core', 'Solve (2x + 1)/3 = (x + 4)/2.', ['Multiply both sides by 6: 2(2x + 1) = 3(x + 4).', '4x + 2 = 3x + 12.', 'x = 10. Check: 21/3 = 7 and 14/2 = 7 ✓', 'Answer: <b>x = 10</b>'], {n:'solve((2*x+1)/3-(x+4)/2, x)[0]', v:10}, BLQ(4, 2, 3, 12, 10)),
  XI('Taxi fare: how many km?', 'Commerce', 'A taxi charges ₹50 plus ₹12 per km. A ride cost ₹290. How long was it?', ['Let x = km: 12x + 50 = 290.', 'Subtract 50: 12x = 240.', 'Divide by 12: x = 20.', 'Answer: <b>20 km</b>'], {n:'solve(12*x+50-290, x)[0]', v:20}, Object.assign(BLQ(12, 50, 0, 290, 20), {biz:'Fixed charge + rate × usage describes taxis, electricity, phone plans and courier bills. Working backwards from a bill is a linear equation.'})),
  XI('Break-even units', 'Commerce', 'Each unit sells for ₹45 and costs ₹30 to make; fixed costs are ₹9,000. How many units must be sold to break even?', ['Revenue = cost: 45x = 30x + 9,000.', 'Subtract 30x: 15x = 9,000.', 'x = 600.', 'Answer: <b>600 units</b>'], {n:'solve(45*x-(30*x+9000), x)[0]', v:600}, Object.assign(BLQ(45, 0, 30, 9000, 600), {biz:'Break-even = fixed cost ÷ contribution per unit (₹45 − ₹30 = ₹15). It is the first number any business plan asks for.'})),
  XI('Which mobile plan is cheaper?', 'Commerce', 'Plan A: ₹199 + ₹2 a minute. Plan B: ₹99 + ₹4 a minute. At how many minutes do they cost the same?', ['2x + 199 = 4x + 99.', 'Subtract 4x: −2x + 199 = 99. Subtract 199: −2x = −100.', 'x = 50. Below 50 minutes B is cheaper; above it A is.', 'Answer: <b>50 minutes</b>'], {n:'solve(2*x+199-(4*x+99), x)[0]', v:50}, Object.assign(BLQ(2, 199, 4, 99, 50), {biz:'Comparing tariffs, leases or suppliers: set the two costs equal to find the switch-over point.'})),
  XI('Basic salary from the total', 'Commerce', 'A salary is basic pay x, plus HRA of x/5, plus ₹2,000. The total is ₹38,000. Find the basic pay.', ['x + x/5 + 2,000 = 38,000. Multiply by 5: 6x + 10,000 = 1,90,000.', 'Subtract 10,000: 6x = 1,80,000.', 'x = 30,000. Check: 30,000 + 6,000 + 2,000 = 38,000 ✓', 'Answer: <b>₹30,000</b>'], {n:'solve(x+x/5+2000-38000, x)[0]', v:30000}, Object.assign(BLQ(6, 10000, 0, 190000, 30000), {biz:'Payroll works backwards from the cost to the company (CTC) to the basic pay that everything else is built on.'})),
  XI('Price before a 20% discount', 'Commerce', 'After a 20% discount a jacket costs ₹1,600. Find the marked price.', ['0.8x = 1,600. Multiply by 5: 4x = 8,000.', 'x = 2,000.', 'Not 1,600 × 1.2 = 1,920: the 20% was taken off the marked price, not the sale price.', 'Answer: <b>₹2,000</b>'], {n:'solve(Rational(4,5)*x-1600, x)[0]', v:2000}, Object.assign(BLQ(4, 0, 0, 8000, 2000), {biz:'Reversing a percentage is a division, never an addition of the same percentage.'})),
  XI('Three consecutive integers add to 96', 'Exam', 'The sum of three consecutive integers is 96. Find them.', ['x + (x + 1) + (x + 2) = 96 ⇒ 3x + 3 = 96.', '3x = 93 ⇒ x = 31.', 'The integers are 31, 32 and 33. Check: 96 ✓', 'Answer: <b>31, 32, 33</b>'], {n:'solve(3*x+3-96, x)[0]', v:31}, BLQ(3, 3, 0, 96, 31)),
  XI('Ages: three times now, twice in 10 years', 'Exam', 'A is three times as old as B. In 10 years A will be twice as old as B. Find their ages.', ['Let B = x, A = 3x. In 10 years: 3x + 10 = 2(x + 10).', '3x + 10 = 2x + 20 ⇒ x = 10.', 'B = 10, A = 30. Check: 40 = 2 × 20 ✓', 'Answer: <b>B = 10 years, A = 30 years</b>'], {n:'solve(3*x+10-2*(x+10), x)[0]', v:10}, BLQ(3, 10, 2, 20, 10))];

const SMQ = (...v) => ({set:{sm0:v[0], sm1:v[1], sm2:v[2], sm3:v[3], sm4:v[4], sm5:v[5]}});
F1X.sim = [
  XI('x + y = 5, x − y = 1', 'Core', 'Solve x + y = 5 and x − y = 1.', ['Add the equations: 2x = 6, so x = 3.', 'Put x = 3 into x + y = 5: y = 2.', 'Check in x − y = 1: 3 − 2 = 1 ✓', 'Answer: <b>x = 3, y = 2</b>'], {sys:['x+y-5', 'x-y-1'], v:[3, 2]}, SMQ(1, 1, 5, 1, -1, 1)),
  XI('2x + y = 5, x − y = 1', 'Core', 'Solve 2x + y = 5 and x − y = 1.', ['Add: 3x = 6, so x = 2.', 'x − y = 1 ⇒ y = 1.', 'Check: 2(2) + 1 = 5 ✓', 'Answer: <b>x = 2, y = 1</b>'], {sys:['2*x+y-5', 'x-y-1'], v:[2, 1]}, SMQ(2, 1, 5, 1, -1, 1)),
  XI('x − 2y = −4, 3x + y = 2', 'Core', 'Solve x − 2y = −4 and 3x + y = 2 by substitution.', ['From the first: x = 2y − 4.', 'Substitute: 3(2y − 4) + y = 2 ⇒ 7y − 12 = 2 ⇒ y = 2.', 'x = 2(2) − 4 = 0.', 'Answer: <b>x = 0, y = 2</b>'], {sys:['x-2*y+4', '3*x+y-2'], v:[0, 2]}, SMQ(1, -2, -4, 3, 1, 2)),
  XI('4x − 3y = 1, 2x + y = 3', 'Core', 'Solve 4x − 3y = 1 and 2x + y = 3.', ['From the second: y = 3 − 2x.', '4x − 3(3 − 2x) = 1 ⇒ 10x − 9 = 1 ⇒ x = 1.', 'y = 3 − 2 = 1.', 'Answer: <b>x = 1, y = 1</b>'], {sys:['4*x-3*y-1', '2*x+y-3'], v:[1, 1]}, SMQ(4, -3, 1, 2, 1, 3)),
  XI('Same line: infinitely many', 'Core', 'How many solutions do x + 2y = 3 and 2x + 4y = 6 have?', ['The second equation is 2 × the first.', 'a₁/a₂ = b₁/b₂ = c₁/c₂ = 1/2: the same line.', 'Every point on the line is a solution.', 'Answer: <b>infinitely many solutions</b>'], {sys:['x+2*y-3', '2*x+4*y-6'], v:'many'}, SMQ(1, 2, 3, 2, 4, 6)),
  XI('Parallel lines: no solution', 'Core', 'How many solutions do x + 2y = 3 and 2x + 4y = 5 have?', ['a₁/a₂ = b₁/b₂ = 1/2, but c₁/c₂ = 3/5.', 'Same slope, different lines: parallel.', 'Parallel lines never meet.', 'Answer: <b>no solution</b>'], {sys:['x+2*y-3', '2*x+4*y-5'], v:'none'}, SMQ(1, 2, 3, 2, 4, 5)),
  XI('Cramer: 3x + 2y = 12, 5x − 3y = 1', 'Exam', 'Solve 3x + 2y = 12 and 5x − 3y = 1 using Δ, Δx and Δy (Class 12 Ch 2 preview).', ['Δ = 3(−3) − 5(2) = −19.', 'Δx = 12(−3) − 2(1) = −38; Δy = 3(1) − 5(12) = −57.', 'x = −38/−19 = 2; y = −57/−19 = 3.', 'Answer: <b>x = 2, y = 3</b>'], {sys:['3*x+2*y-12', '5*x-3*y-1'], v:[2, 3]}),
  XI('k for no solution', 'Exam', 'For what value of k do kx + 2y = 5 and 3x + y = 1 have no solution?', ['No solution needs a₁/a₂ = b₁/b₂ ≠ c₁/c₂.', 'k/3 = 2/1 ⇒ k = 6.', 'Then c₁/c₂ = 5/1 = 5 ≠ 2 ✓', 'Answer: <b>k = 6</b>'], {n:'solve(Matrix([[x, 2], [3, 1]]).det(), x)[0]', v:6}),
  XI('Find the fraction', 'Exam', 'The numerator and denominator of a fraction add to 12. If 1 is added to both, the fraction becomes 3/4. Find it.', ['n + d = 12 and (n + 1)/(d + 1) = 3/4 ⇒ 4n + 4 = 3d + 3 ⇒ 4n − 3d = −1.', 'd = 12 − n: 4n − 36 + 3n = −1 ⇒ 7n = 35 ⇒ n = 5, d = 7.', 'Check: 6/8 = 3/4 ✓', 'Answer: <b>5/7</b>'], {sys:['x+y-12', '4*(x+1)-3*(y+1)'], v:[5, 7]}),
  XI('Pens and notebooks from two bills', 'Commerce', '2 pens and 3 notebooks cost ₹130; 3 pens and 2 notebooks cost ₹120. Find the price of each.', ['2p + 3n = 130 and 3p + 2n = 120.', 'Multiply by 3 and 2: 6p + 9n = 390, 6p + 4n = 240. Subtract: 5n = 150 ⇒ n = 30.', '2p + 90 = 130 ⇒ p = 20.', 'Answer: <b>pen ₹20, notebook ₹30</b>'], {sys:['2*x+3*y-130', '3*x+2*y-120'], v:[20, 30]}, {biz:'Two invoices with the same items in different quantities let you find each item\'s price. Auditors and buyers use this to check rates.'}),
  XI('Break-even: cost line meets revenue line', 'Commerce', 'Cost C = 20,000 + 30q and revenue R = 50q. Where do the lines meet?', ['At break-even R = C: 50q = 20,000 + 30q.', '20q = 20,000 ⇒ q = 1,000.', 'R = C = 50 × 1,000 = ₹50,000.', 'Answer: <b>q = 1,000 units, ₹50,000</b>'], {sys:['y-20000-30*x', 'y-50*x'], v:[1000, 50000]}, {biz:'The break-even chart is two straight lines; their crossing point is a pair of simultaneous equations.'}),
  XI('Blending tea to ₹240 a kg', 'Commerce', 'A merchant mixes tea at ₹200/kg and ₹300/kg to make 100 kg worth ₹240/kg. How much of each?', ['x + y = 100 and 200x + 300y = 24,000.', '200x + 300(100 − x) = 24,000 ⇒ −100x = −6,000 ⇒ x = 60.', 'y = 40. Check: 12,000 + 12,000 = 24,000 ✓', 'Answer: <b>60 kg at ₹200, 40 kg at ₹300</b>'], {sys:['x+y-100', '200*x+300*y-24000'], v:[60, 40]}, {biz:'Blending tea, fuel, feed or portfolios to hit a target average price is a pair of simultaneous equations.'}),
  XI('Market equilibrium', 'Commerce', 'Demand Qd = 100 − 2p and supply Qs = 20 + 3p. Find the equilibrium price and quantity.', ['Equilibrium: Qd = Qs ⇒ 100 − 2p = 20 + 3p.', '80 = 5p ⇒ p = 16.', 'Q = 100 − 32 = 68.', 'Answer: <b>p = ₹16, Q = 68</b>'], {sys:['y-(100-2*x)', 'y-(20+3*x)'], v:[16, 68]}, {biz:'Economics (Class 11 and 12): the market price is where the demand line meets the supply line.'}),
  XI('Splitting ₹50,000 between two deposits', 'Commerce', '₹50,000 is split between deposits paying 8% and 10% a year, earning ₹4,600 in total. Find each part.', ['x + y = 50,000 and 0.08x + 0.10y = 4,600.', '0.08x + 0.10(50,000 − x) = 4,600 ⇒ 5,000 − 0.02x = 4,600 ⇒ x = 20,000.', 'y = 30,000. Check: 1,600 + 3,000 = 4,600 ✓', 'Answer: <b>₹20,000 at 8%, ₹30,000 at 10%</b>'], {sys:['x+y-50000', 'Rational(8,100)*x+Rational(10,100)*y-4600'], v:[20000, 30000]}, {biz:'Allocation problems (funds, budgets, staff hours) give one equation for the total and one for the result.'})];

const QDQ = (a, b, c) => ({set:{qdA:a, qdB:b, qdCc:c}});
F1X.quad = [
  XI('x² − 5x + 6 = 0', 'Core', 'Solve x² − 5x + 6 = 0.', ['Factorise: product 6, sum −5 ⇒ (x − 2)(x − 3) = 0.', 'Either x − 2 = 0 or x − 3 = 0.', 'Check: sum 5 = −b/a ✓, product 6 = c/a ✓', 'Answer: <b>x = 2 or x = 3</b>'], {r:'x**2-5*x+6', v:[2, 3]}, QDQ(1, -5, 6)),
  XI('2x² − 7x + 3 = 0', 'Core', 'Solve 2x² − 7x + 3 = 0.', ['Product ac = 6, sum −7: −1 and −6.', '2x² − x − 6x + 3 = x(2x − 1) − 3(2x − 1) = (2x − 1)(x − 3).', 'x = 1/2 or x = 3.', 'Answer: <b>x = 1/2 or x = 3</b>'], {r:'2*x**2-7*x+3', v:[0.5, 3]}, QDQ(2, -7, 3)),
  XI('x² − 2x − 8 = 0', 'Core', 'Solve x² − 2x − 8 = 0.', ['Product −8, sum −2: −4 and 2.', '(x − 4)(x + 2) = 0.', 'x = 4 or x = −2.', 'Answer: <b>x = −2 or x = 4</b>'], {r:'x**2-2*x-8', v:[-2, 4]}, QDQ(1, -2, -8)),
  XI('x² − 6x + 9 = 0 (equal roots)', 'Core', 'Solve x² − 6x + 9 = 0.', ['D = 36 − 36 = 0: one repeated root.', '(x − 3)² = 0.', 'The parabola just touches the x-axis at 3.', 'Answer: <b>x = 3 (twice)</b>'], {r:'x**2-6*x+9', v:[3]}, QDQ(1, -6, 9)),
  XI('x² + 4x + 5 = 0 (no real roots)', 'Core', 'Solve x² + 4x + 5 = 0.', ['D = 16 − 20 = −4 < 0.', 'No real number squares to a negative.', 'The parabola stays above the x-axis (its lowest point is (−2, 1)).', 'Answer: <b>no real roots</b>'], {r:'x**2+4*x+5', v:[]}, QDQ(1, 4, 5)),
  XI('x² − 4x − 1 = 0 (formula)', 'Core', 'Solve x² − 4x − 1 = 0.', ['D = 16 + 4 = 20, not a perfect square: use the formula.', 'x = (4 ± √20)/2 = (4 ± 2√5)/2 = 2 ± √5.', '≈ −0.236 and 4.236.', 'Answer: <b>x = 2 ± √5 (≈ −0.236, 4.236)</b>'], {r:'x**2-4*x-1', v:[2 - Math.sqrt(5), 2 + Math.sqrt(5)]}, QDQ(1, -4, -1)),
  XI('x² = 5x (do not divide by x)', 'Core', 'Solve x² = 5x.', ['Make one side 0: x² − 5x = 0.', 'x(x − 5) = 0.', 'x = 0 or x = 5. Dividing by x would lose x = 0.', 'Answer: <b>x = 0 or x = 5</b>'], {r:'x**2-5*x', v:[0, 5]}, QDQ(1, -5, 0)),
  XI('3x² − 5x + 2 = 0: sum and product', 'Core', 'For 3x² − 5x + 2 = 0, find the sum and product of the roots, then the roots.', ['Sum = −b/a = 5/3; product = c/a = 2/3.', 'Factorise: (3x − 2)(x − 1) = 0.', 'Roots 2/3 and 1: sum 5/3 ✓, product 2/3 ✓', 'Answer: <b>x = 2/3 or x = 1</b>'], {r:'3*x**2-5*x+2', v:[2 / 3, 1]}, QDQ(3, -5, 2)),
  XI('Break-even outputs of a quadratic profit', 'Commerce', 'Profit P = −q² + 40q − 300 (q in hundreds of units). Find the outputs where P = 0.', ['−q² + 40q − 300 = 0 ⇒ q² − 40q + 300 = 0.', '(q − 10)(q − 30) = 0.', 'q = 10 or 30: 1,000 and 3,000 units.', 'Answer: <b>q = 10 or q = 30 (1,000 and 3,000 units)</b>'], {r:'x**2-40*x+300', v:[10, 30]}, {biz:'With a quadratic profit there are two break-even points: too little output does not cover fixed costs, too much floods the market.'}),
  XI('Stall: area 96 m², length 4 m more', 'Commerce', 'A rectangular stall has an area of 96 m² and its length is 4 m more than its width. Find its size.', ['w(w + 4) = 96 ⇒ w² + 4w − 96 = 0.', '(w + 12)(w − 8) = 0 ⇒ w = 8 or w = −12.', 'A width cannot be negative: w = 8, length 12.', 'Answer: <b>8 m by 12 m</b>'], {n:'Max(*solve(x**2+4*x-96, x))', v:8}, {biz:'Space planning: the area is fixed by the budget, and the shape by the plot. Always reject the root that makes no sense.'}),
  XI('Rate from a two-year compound amount', 'Commerce', '₹10,000 becomes ₹11,025 in 2 years at compound interest. Find the rate.', ['(1 + r)² = 11,025 ÷ 10,000 = 1.1025.', '1 + r = ±1.05.', 'r = 0.05 (reject −2.05): 5% a year.', 'Answer: <b>5% p.a.</b>'], {n:'sqrt(Rational(11025,10000)) - 1', v:0.05}, {biz:'Bank and loan comparisons often give only the start and end amounts. A two-year period gives a quadratic in (1 + r).'}),
  XI('Price for a revenue of ₹1,600', 'Commerce', 'At price p, 120 − 2p items sell. At what prices is the revenue ₹1,600?', ['p(120 − 2p) = 1,600 ⇒ 2p² − 120p + 1,600 = 0 ⇒ p² − 60p + 800 = 0.', '(p − 20)(p − 40) = 0.', 'p = ₹20 or ₹40. Both work; ₹40 sells fewer items for the same revenue.', 'Answer: <b>₹20 or ₹40</b>'], {r:'x**2-60*x+800', v:[20, 40]}, {biz:'Two prices can give the same revenue. The higher one is usually better because fewer items mean lower costs.'}),
  XI('Equal roots: find k', 'Exam', 'For what values of k does x² + kx + 9 = 0 have equal roots?', ['Equal roots ⇔ D = 0.', 'k² − 4 × 1 × 9 = 0 ⇒ k² = 36.', 'k = 6 or k = −6.', 'Answer: <b>k = ±6</b>'], {r:'x**2-36', v:[-6, 6]}),
  XI('Form the equation with roots 2 and −3', 'Exam', 'Form the quadratic equation whose roots are 2 and −3.', ['x² − (sum)x + product = 0.', 'Sum = −1, product = −6.', 'x² + x − 6 = 0.', 'Answer: <b>x² + x − 6 = 0</b>'], {e:'expand((x-2)*(x+3))', s:'x² + x − 6'}),
  XI('Nature of roots of 2x² + 3x + 4 = 0', 'Exam', 'State the nature of the roots of 2x² + 3x + 4 = 0.', ['D = b² − 4ac = 9 − 32.', 'D = −23 < 0.', 'So there are no real roots.', 'Answer: <b>no real roots (D = −23)</b>'], {r:'2*x**2+3*x+4', v:[]}, QDQ(2, 3, 4))];

const CQQ = (b, c) => ({set:{cqB:b, cqCc:c}}), CIQ = (d, e, f) => ({set:{ciD:d, ciE:e, ciF:f}});
F1X.csq = [
  XI('x² + 6x + 2', 'Core', 'Write x² + 6x + 2 in the form (x + p)² + q and state its minimum.', ['Half of 6 is 3; 3² = 9. Add and take away 9.', 'x² + 6x + 9 − 9 + 2 = (x + 3)² − 7.', 'A square is never negative: the minimum is −7, at x = −3.', 'Answer: <b>(x + 3)² − 7</b>; minimum −7 at x = −3'], {e:'x**2+6*x+2', s:'(x + 3)² − 7'}, CQQ(6, 2)),
  XI('x² − 8x + 3', 'Core', 'Complete the square for x² − 8x + 3.', ['Half of −8 is −4 (keep the sign); (−4)² = 16.', 'x² − 8x + 16 − 16 + 3 = (x − 4)² − 13.', 'Minimum −13 at x = 4.', 'Answer: <b>(x − 4)² − 13</b>'], {e:'x**2-8*x+3', s:'(x − 4)² − 13'}, CQQ(-8, 3)),
  XI('x² + 10x + 18', 'Core', 'Complete the square for x² + 10x + 18.', ['Half of 10 is 5; 5² = 25.', 'x² + 10x + 25 − 25 + 18 = (x + 5)² − 7.', 'Minimum −7 at x = −5.', 'Answer: <b>(x + 5)² − 7</b>'], {e:'x**2+10*x+18', s:'(x + 5)² − 7'}, CQQ(10, 18)),
  XI('x² − 5x + 4 (odd b)', 'Core', 'Complete the square for x² − 5x + 4.', ['Half of −5 is −5/2; (5/2)² = 25/4.', 'x² − 5x + 25/4 − 25/4 + 4 = (x − 5/2)² − 9/4.', 'Minimum −9/4 at x = 5/2.', 'Answer: <b>(x − 5/2)² − 9/4</b>'], {e:'x**2-5*x+4', s:'(x − 5/2)² − 9/4'}, CQQ(-5, 4)),
  XI('2x² + 12x + 5 (a ≠ 1)', 'Core', 'Complete the square for 2x² + 12x + 5.', ['Take out 2 from the x terms: 2(x² + 6x) + 5.', 'x² + 6x = (x + 3)² − 9, so 2[(x + 3)² − 9] + 5.', '= 2(x + 3)² − 18 + 5 = 2(x + 3)² − 13.', 'Answer: <b>2(x + 3)² − 13</b>'], {e:'2*x**2+12*x+5', s:'2(x + 3)² − 13'}),
  XI('Solve x² + 4x − 1 = 0 by completing the square', 'Core', 'Solve x² + 4x − 1 = 0 by completing the square.', ['x² + 4x = 1 ⇒ x² + 4x + 4 = 5.', '(x + 2)² = 5 ⇒ x + 2 = ±√5.', 'x = −2 ± √5 ≈ 0.236 or −4.236.', 'Answer: <b>x = −2 ± √5 (≈ 0.236 or −4.236)</b>'], {r:'x**2+4*x-1', v:[-2 - Math.sqrt(5), -2 + Math.sqrt(5)]}, CQQ(4, -1)),
  XI('Circle x² + y² − 6x + 8y = 0', 'Core', 'Find the centre and radius of x² + y² − 6x + 8y = 0.', ['Group: (x² − 6x) + (y² + 8y) = 0.', 'Add 9 and 16 to both sides: (x − 3)² + (y + 4)² = 25.', 'Centre (3, −4), radius √25 = 5.', 'Answer: <b>centre (3, −4), radius 5</b>'], {circ:[-6, 8, 0], v:[3, -4, 5]}, CIQ(-6, 8, 0)),
  XI('Circle x² + y² + 4x − 2y − 4 = 0', 'Core', 'Find the centre and radius of x² + y² + 4x − 2y − 4 = 0.', ['(x² + 4x) + (y² − 2y) = 4.', 'Add 4 and 1: (x + 2)² + (y − 1)² = 9.', 'Centre (−2, 1), radius 3.', 'Answer: <b>centre (−2, 1), radius 3</b>'], {circ:[4, -2, -4], v:[-2, 1, 3]}, CIQ(4, -2, -4)),
  XI('Lowest cost of C = x² − 12x + 50', 'Commerce', 'Cost (₹ thousand) of producing x hundred units is C = x² − 12x + 50. Find the lowest cost and the output that gives it.', ['Half of −12 is −6; 36. C = (x − 6)² − 36 + 50.', 'C = (x − 6)² + 14.', 'The square is 0 at x = 6: lowest cost ₹14 thousand at 600 units.', 'Answer: <b>(x − 6)² + 14</b>; lowest cost ₹14,000 at 600 units'], {e:'x**2-12*x+50', s:'(x − 6)² + 14'}, {set:{cqB:-12, cqCc:20}, biz:'The best output without calculus. Class 12 Ch 3 gets the same answer from C′(x) = 2x − 12 = 0. (The picture shows the same square with c = 20.)'}),
  XI('Highest profit of P = −x² + 20x − 64', 'Commerce', 'Profit (₹ thousand) at output x is P = −x² + 20x − 64. Find the highest profit.', ['Take out −1: −(x² − 20x) − 64.', 'x² − 20x = (x − 10)² − 100, so P = −(x − 10)² + 100 − 64.', 'P = −(x − 10)² + 36: highest ₹36 thousand at x = 10.', 'Answer: <b>−(x − 10)² + 36</b>; highest profit ₹36,000 at x = 10'], {e:'-x**2+20*x-64', s:'−(x − 10)² + 36'}, {biz:'Profit rises, peaks and falls as output grows. The completed square shows the peak and where it happens.'}),
  XI('Best price: R = 100q − 2q²', 'Commerce', 'Revenue is R = 100q − 2q² (q units, demand p = 100 − 2q). Find the maximum revenue.', ['R = −2(q² − 50q).', 'q² − 50q = (q − 25)² − 625, so R = −2(q − 25)² + 1,250.', 'Maximum ₹1,250 at q = 25 (price ₹50).', 'Answer: <b>−2(q − 25)² + 1250</b>; maximum ₹1,250 at q = 25'], {e:'100*q-2*q**2', s:'−2(q − 25)² + 1250'}, {biz:'Revenue = price × quantity with a falling demand line peaks halfway along it. The same result appears in Class 12 Ch 3.'}),
  XI('Lowest unit cost x² − 8x + 20', 'Commerce', 'Cost per unit (₹ hundred) at output x thousand is c = x² − 8x + 20. Find the lowest unit cost.', ['Half of −8 is −4; 16.', 'c = (x − 4)² + 4.', 'Lowest ₹4 hundred = ₹400 at 4,000 units.', 'Answer: <b>(x − 4)² + 4</b>; ₹400 at 4,000 units'], {e:'x**2-8*x+20', s:'(x − 4)² + 4'}, Object.assign(CQQ(-8, 20), {biz:'Unit cost falls with scale and then rises when the factory is crowded. The vertex is the efficient size.'})),
  XI('Vertex of y = x² − 4x + 7', 'Exam', 'Find the vertex of the parabola y = x² − 4x + 7.', ['Half of −4 is −2; 4.', 'y = (x − 2)² + 3.', 'The vertex is where the square is 0: (2, 3).', 'Answer: <b>(x − 2)² + 3</b>; vertex (2, 3)'], {e:'x**2-4*x+7', s:'(x − 2)² + 3'}, CQQ(-4, 7)),
  XI('Show x² − 6x + 10 > 0 for all x', 'Exam', 'Show that x² − 6x + 10 is positive for every real x.', ['Complete the square: (x − 3)² − 9 + 10.', '= (x − 3)² + 1.', 'A square is at least 0, so the expression is at least 1 > 0.', 'Answer: <b>(x − 3)² + 1</b> ≥ 1, so always positive'], {e:'x**2-6*x+10', s:'(x − 3)² + 1'}, CQQ(-6, 10))];

const F1BIZ = {
  idx:[['Compounding is repeated multiplication', 'Money at r% for n years becomes P(1 + r)ⁿ. Three years and then two more is (1 + r)³ × (1 + r)² = (1 + r)⁵: the index law simply adds the years.'],
       ['Depreciation and negative indices', 'Written-down value after n years at 20% is V × 0.8ⁿ. "What was it worth 2 years ago?" is V × 0.8⁻² = V ÷ 0.64: a negative index runs time backwards.'],
       ['Big numbers in reports', '1 crore = 10⁷ and 1 lakh = 10⁵, so a crore is 10⁷ ÷ 10⁵ = 10² = 100 lakh. Data and storage bills use powers of 2 the same way.']],
  root:[['Average yearly growth (CAGR)', 'Total growth over n years is a single factor; the fair yearly rate is its n-th root: (end ÷ start)<sup>1/n</sup> − 1.'],
        ['Order size: EOQ = √(2DS/H)', 'The economic order quantity balances ordering costs against storage costs. The square root makes it grow slowly: 4 times the demand only doubles the order size.'],
        ['Risk is a square root', 'Standard deviation (Statistics, Class 11) is √variance. Investors compare funds by it: the root brings the risk back to rupees.']],
  expeq:[['How long to reach a goal?', 'n = log(A/P) ÷ log(1 + r): years to double savings, to pay off a loan or to reach a sales target. The unknown is in the power, so logs bring it down.'],
         ['Rule of 72', 'Doubling time ≈ 72 ÷ rate. At 8% that gives 9 years, against the exact 9.006. It works because log 2 ÷ log(1 + r) ≈ 0.72 ÷ r.'],
         ['When to replace a machine', 'Value V(0.8)ⁿ falls below a set level after n > log(level/V) ÷ log 0.8 years. Plant managers plan replacements this way.']],
  expand:[['Revenue = price × quantity', 'If the price is (50 + x) and sales are (200 − 2x), expanding gives 10,000 + 100x − 2x²: a quadratic whose peak is the best price.'],
          ['Extending premises', '(20 + x)(15 + x) = 300 + 35x + x². The 35x is the two strips and x² the corner: each is a separate rent or flooring cost.'],
          ['Mental maths at the counter', '(a − b)(a + b) = a² − b² gives 48 × ₹52 = 2,500 − 4 = ₹2,496 in seconds.']],
  factor:[['Break-even points are roots', 'Profit −(q − 10)(q − 30) is zero at q = 10 and 30. Factorising finds both break-even outputs; profit is positive between them.'],
          ['Average cost', 'C = 2q² + 10q = 2q(q + 5), so the cost per unit is C ÷ q = 2q + 10. Taking out the common factor does the division.'],
          ['Limits in Chapter 7', 'Marginal cost and growth rates are limits that start as 0/0. Factorise, cancel, then substitute.']],
  rearr:[['One formula, four questions', 'I = PRT/100 answers "how much interest?", "what rate?", "how long?" and "how much to invest?" once you can make each letter the subject.'],
         ['Removing GST', 'Bill = 1.18 × price, so price = bill ÷ 1.18. Taking 18% off the bill is the classic wrong undo.'],
         ['Target-profit sales', 'q = (Target profit + Fixed cost) ÷ (Price − Variable cost): the rearranged profit formula every sales plan uses.']],
  lin:[['Break-even point', 'Revenue = cost gives one linear equation: px = vx + F ⇒ x = F ÷ (p − v).'],
       ['Comparing plans and suppliers', 'Fixed charge + rate × usage for two options: set them equal to find the switch-over point, then choose by expected usage.'],
       ['Reversing percentages', 'After a 20% discount ₹1,600 remains: 0.8x = 1,600 ⇒ x = ₹2,000. Payroll, GST and discounts all need this undo.']],
  sim:[['Market equilibrium', 'Demand and supply lines cross at the market price and quantity: two equations, two unknowns (Economics Ch 11–12).'],
       ['Prices from two invoices', 'Two bills with the same items in different quantities fix both unit prices. Useful for checking a supplier\'s rates.'],
       ['Blending and allocation', 'Mixing two grades to a target price, or splitting a fund between two rates: one equation for the total, one for the value.']],
  quad:[['Two break-even points', 'A quadratic profit has two roots: produce between them to make a profit. Outside them, too little covers no fixed cost and too much floods the market.'],
        ['Rate from two years of growth', '(1 + r)² = A/P gives the compound rate; reject the negative root because a growth factor cannot be negative.'],
        ['Two prices, one revenue', 'p(120 − 2p) = 1,600 has two answers, ₹20 and ₹40. The higher price sells fewer items for the same money.']],
  csq:[['Best output without calculus', 'C = (x − 6)² + 14: the lowest cost is 14, at x = 6. Completing the square finds the optimum that Class 12 finds with derivatives.'],
       ['Best price', 'Revenue −2(q − 25)² + 1,250 peaks at ₹1,250 when q = 25. The vertex is the decision.'],
       ['Delivery coverage', 'A store at (3, −4) serving everything within 5 km is the circle (x − 3)² + (y + 4)² = 25. Expanded, it hides the centre; completing the square brings it back.']]};

/* drill → one more dropdown example ('New'), with its own steps */
const f1Gen = k => () => { const g = pick(FND.drills[k].gens)(), t = g.q.replace(/<[a-zA-Z\/][^>]*>/g, ''); return {t:t.length > 64 ? t.slice(0, 62) + '…' : t, tag:'New', q:g.q, steps:g.steps || []}; };
/* load an example into the playground: set each control in order and fire its input handler */
function f1Load(it){
  if (it.bl){ const [A, B, C, D, x0] = it.bl; BL = {A, B, C, D, x0, hist:[], a0:[A, B, C, D]}; blDraw(); }
  if (it.set) Object.entries(it.set).forEach(([id, v]) => { const e = document.getElementById(id); if (!e) return; if (e.type === 'checkbox') e.checked = !!v; else e.value = v; e.dispatchEvent(new Event('input')); });
}
['idx', 'root', 'expeq', 'expand', 'factor', 'rearr', 'lin', 'sim', 'quad', 'csq'].forEach(k => {
  const r0 = RF[k];
  RF[k] = () => {
    let h = r0(); const i = h.indexOf('</section>');
    h = h.slice(0, i) + `<h3 style="margin-top:16px">Worked examples: pick one and it loads into the playground above</h3>${xbox('f1' + k, {items:F1X[k], gen:f1Gen(k), load:f1Load, label:'Examples', preGen:3})}` + h.slice(i);
    const p = h.indexOf('<section class="panel"><h3>Practise</h3>');
    return h.slice(0, p) + `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${F1BIZ[k].map(([t, x]) => bizCard(t, x)).join('')}</div></section>` + h.slice(p);
  };
});
/* ==== end F1 UPGRADE ==== */

setupFoundation({id:'fnd01', ready:READY, groups:[
  ['Begin', [['start', 'Start here']]],
  ['Powers', [['idx', 'Index laws'], ['root', 'Roots, fractional powers & surds'], ['expeq', 'Exponential equations & logs']]],
  ['Algebra', [['expand', 'Expanding & identities'], ['factor', 'Factorising'], ['rearr', 'Rearranging formulas']]],
  ['Equations', [['lin', 'Linear equations'], ['sim', 'Simultaneous equations'], ['quad', 'Quadratic equations'], ['csq', 'Completing the square']]],
  ['Bridge', [['bridge', 'Where the tools are used']]],
  ['Practice', [['ex', 'Exam questions'], ['quiz', 'Quiz'], ['sheet', 'Formula sheet & traps']]]]});
